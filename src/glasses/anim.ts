import { sendImage } from './assets'
import { setBarFill } from './hud'

type AnimBridge = Parameters<typeof setBarFill>[0] & Parameters<typeof sendImage>[0]

// ローテーションで動かす画像メーター（egg・曜日は静止）。weather は別枠で毎 image-tick 回転。
const IMG = [
  // radar: 16frame/周 × 計48フレーム(犬ポップ周期と整合)。step2 で速めに回す。
  { id: 12, name: 'radar', count: 48, step: 2, file: (i: number) => `radar_${i}.png` },
  { id: 13, name: 'popimg', count: 6, step: 1, file: (i: number) => `pop_${i}.png` },
  { id: 14, name: 'crimeimg', count: 8, step: 1, file: (i: number) => `crime_${i}.png` },
]
const WEATHER_FRAMES = 24

let timer: ReturnType<typeof setInterval> | null = null

// バーは毎 tick 細かく更新して滑らかに（テキスト＝軽量）。
// 画像は image-tick(2 tick ごと)で更新:
//   - radar/pop/crime は毎 image-tick まとめて 1 frame 進める（速め）
//   - weather(太陽/三日月) は WEATHER_EVERY image-tick ごとに 1 frame だけ回転（遅め維持）
// night: 天気アイコンが夜(三日月)か。tickMs/STEP は実機で調整可。
export function startAnim(bridge: AnimBridge, night: boolean, tickMs = 140): void {
  stopAnim()
  const phase = IMG.map(() => 0)
  let level = 0.5
  let dir = 1
  let weatherFrame = 0
  let imgTick = 0
  let tick = 0
  const STEP = 0.05
  const MIN = 0.2 // 最小は20%まで（空にはしない）
  const WEATHER_EVERY = 1 // image-tick ごとに 1 frame（24 frame・約6.7秒/周＝遅め）
  const set = night ? (i: number) => `moon_${i}.png` : (i: number) => `sun_${i}.png`
  timer = setInterval(() => {
    // 進捗バー: 滑らかに上下（MIN..1.0 の範囲で往復）
    level += dir * STEP
    if (level >= 1) { level = 1; dir = -1 } else if (level <= MIN) { level = MIN; dir = 1 }
    setBarFill(bridge, level)
    // 画像更新は 2 tick ごと（image-tick）
    if (tick % 2 === 0) {
      // メーター類(radar/pop/crime)は毎 image-tick まとめて進める（速め）
      IMG.forEach((f, j) => {
        phase[j] = (phase[j] + (f.step ?? 1)) % f.count
        void sendImage(bridge, f.id, f.name, f.file(phase[j]))
      })
      // 天気アイコンは遅め（WEATHER_EVERY image-tick ごと）
      if (imgTick % WEATHER_EVERY === 0) {
        weatherFrame = (weatherFrame + 1) % WEATHER_FRAMES
        void sendImage(bridge, 11, 'weather', set(weatherFrame))
      }
      imgTick++
    }
    tick++
  }, tickMs)
}

export function stopAnim(): void {
  if (timer) { clearInterval(timer); timer = null }
}
