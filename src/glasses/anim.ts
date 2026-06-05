import { sendImage } from './assets'
import { setBarFill } from './hud'

type AnimBridge = Parameters<typeof setBarFill>[0] & Parameters<typeof sendImage>[0]

// 画像メーター。interval=何 tick ごとに更新 / step=1回で進めるフレーム数。
// 滑らかさ重視で更新頻度を上げている（実機 BLE では interval を上げて調整）。
const IMG = [
  // radar: 16frame/周 × 計48フレーム。interval2 × step2 で適度な回転速度。
  { id: 12, name: 'radar', count: 48, step: 2, interval: 2, file: (i: number) => `radar_${i}.png` },
  { id: 13, name: 'popimg', count: 6, step: 1, interval: 2, file: (i: number) => `pop_${i}.png` },
  // crime: 毎 tick 更新で拡大縮小を速く＆滑らかに。
  { id: 14, name: 'crimeimg', count: 12, step: 1, interval: 1, file: (i: number) => `crime_${i}.png` },
]
const WEATHER_FRAMES = 24
const WEATHER_EVERY = 4 // 何 tick ごとに 1 frame 回すか（大きいほど遅い）

let timer: ReturnType<typeof setInterval> | null = null

// バーは毎 tick 細かく更新（33 frame・0.025 刻み）で滑らかに。
export function startAnim(bridge: AnimBridge, night: boolean, tickMs = 120): void {
  stopAnim()
  const phase = IMG.map(() => 0)
  let level = 0.5
  let dir = 1
  let weatherFrame = 0
  let tick = 0
  const STEP = 0.025
  const MIN = 0.2 // 最小は20%まで（空にはしない）
  const set = night ? (i: number) => `moon_${i}.png` : (i: number) => `sun_${i}.png`
  timer = setInterval(() => {
    // 進捗バー: 滑らかに上下（MIN..1.0 の範囲で往復）
    level += dir * STEP
    if (level >= 1) { level = 1; dir = -1 } else if (level <= MIN) { level = MIN; dir = 1 }
    setBarFill(bridge, level)
    // メーター類: それぞれの interval で更新
    IMG.forEach((f, j) => {
      if (tick % f.interval !== 0) return
      phase[j] = (phase[j] + f.step) % f.count
      void sendImage(bridge, f.id, f.name, f.file(phase[j]))
    })
    // 天気アイコン: 遅め
    if (tick % WEATHER_EVERY === 0) {
      weatherFrame = (weatherFrame + 1) % WEATHER_FRAMES
      void sendImage(bridge, 11, 'weather', set(weatherFrame))
    }
    tick++
  }, tickMs)
}

export function stopAnim(): void {
  if (timer) { clearInterval(timer); timer = null }
}
