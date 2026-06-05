import { sendImage } from './assets'
import { renderPopEgg } from './panels'
import { setBarFill } from './hud'

type AnimBridge = Parameters<typeof sendImage>[0] & Parameters<typeof setBarFill>[0]

// フレーム数（gen_assets と一致）
const RADAR_N = 96
const WEATHER_N = 48
const POP_N = 6
const CRIME_N = 12

let timer: ReturnType<typeof setInterval> | null = null

// 画像4枚(weather/radar/pop+egg/crime)＋テキストのバーを、控えめなレートで更新（実機 BLE 配慮）。
export function startAnim(bridge: AnimBridge, night: boolean, tickMs = 160): void {
  stopAnim()
  const weatherPng = (i: number) => (night ? `moon_${i}` : `sun_${i}`) + '.png'
  let tick = 0
  let level = 0.5, dir = 1
  let radar = 0, weather = 0, pop = 0, crime = 0
  const STEP = 0.06, MIN = 0.2
  timer = setInterval(() => {
    // バー（テキスト・2 tick ごと）
    if (tick % 2 === 0) {
      level += dir * STEP
      if (level >= 1) { level = 1; dir = -1 } else if (level <= MIN) { level = MIN; dir = 1 }
      setBarFill(bridge, level)
    }
    // レーダー（2 tick ごと）
    if (tick % 2 === 0) { radar = (radar + 1) % RADAR_N; void sendImage(bridge, 12, 'radar', `radar_${radar}.png`) }
    // じんこうグラフ（4 tick ごと・pop+egg 合成を再送）
    if (tick % 4 === 0) { pop = (pop + 1) % POP_N; void renderPopEgg(bridge, pop) }
    // 天気（4 tick ごと＝遅め）
    if (tick % 4 === 2) { weather = (weather + 1) % WEATHER_N; void sendImage(bridge, 11, 'weather', weatherPng(weather)) }
    // CRIME（3 tick ごと）
    if (tick % 3 === 0) { crime = (crime + 1) % CRIME_N; void sendImage(bridge, 14, 'crimeimg', `crime_${crime}.png`) }
    tick++
  }, tickMs)
}

export function stopAnim(): void {
  if (timer) { clearInterval(timer); timer = null }
}
