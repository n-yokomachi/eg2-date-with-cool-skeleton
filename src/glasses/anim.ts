import { sendImage } from './assets'
import { setBarFill } from './hud'

type AnimBridge = Parameters<typeof setBarFill>[0] & Parameters<typeof sendImage>[0]

// ローテーションで動かす画像メーター（egg・曜日は静止）。weather は別枠で毎 image-tick 回転。
const IMG = [
  { id: 12, name: 'radar', count: 8, file: (i: number) => `radar_${i}.png` },
  { id: 13, name: 'popimg', count: 6, file: (i: number) => `pop_${i}.png` },
  { id: 14, name: 'crimeimg', count: 6, file: (i: number) => `crime_${i}.png` },
]
const WEATHER_FRAMES = 24

let timer: ReturnType<typeof setInterval> | null = null

// バーは毎 tick 細かく更新して滑らかに（テキスト＝軽量）。
// 画像は BLE 帯域を食うので image-tick(2 tick ごと)で更新:
//   - weather(太陽/三日月) を 1 frame 回転（原作のように回す）
//   - radar/pop/crime は round-robin で 1 枚ずつ
// night: 天気アイコンが夜(三日月)か。tickMs/STEP は実機で調整可。
export function startAnim(bridge: AnimBridge, night: boolean, tickMs = 160): void {
  stopAnim()
  const phase = IMG.map(() => 0)
  let level = 0.5
  let dir = 1
  let imgCur = 0
  let weatherFrame = 0
  let imgTick = 0
  let tick = 0
  const STEP = 0.05
  const MIN = 0.2 // 最小は20%まで（空にはしない）
  const WEATHER_EVERY = 1 // image-tick ごとに 1 frame 進める（24 frame で滑らか・約7.7秒/周）
  const set = night ? (i: number) => `moon_${i}.png` : (i: number) => `sun_${i}.png`
  timer = setInterval(() => {
    // 進捗バー: 滑らかに上下（MIN..1.0 の範囲で往復）
    level += dir * STEP
    if (level >= 1) { level = 1; dir = -1 } else if (level <= MIN) { level = MIN; dir = 1 }
    setBarFill(bridge, level)
    // 画像更新は 2 tick ごと（image-tick）
    if (tick % 2 === 0) {
      // 天気アイコンは image-tick 数回に 1 度だけ回転（ゆっくり）
      if (imgTick % WEATHER_EVERY === 0) {
        weatherFrame = (weatherFrame + 1) % WEATHER_FRAMES
        void sendImage(bridge, 11, 'weather', set(weatherFrame))
      }
      // メーター類は round-robin で 1 枚ずつ
      const f = IMG[imgCur]
      phase[imgCur] = (phase[imgCur] + 1) % f.count
      void sendImage(bridge, f.id, f.name, f.file(phase[imgCur]))
      imgCur = (imgCur + 1) % IMG.length
      imgTick++
    }
    tick++
  }, tickMs)
}

export function stopAnim(): void {
  if (timer) { clearInterval(timer); timer = null }
}
