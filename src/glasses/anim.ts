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

// tick=30ms。バーとCRIMEは速く（修正前の速度）、レーダーも高速、天気は遅め。
// pop+egg は合成のため負荷を考え控えめ。実機 BLE で重い場合は tickMs / interval を上げて調整。
export function startAnim(bridge: AnimBridge, night: boolean, tickMs = 30): void {
  stopAnim()
  const weatherPng = (i: number) => (night ? `moon_${i}` : `sun_${i}`) + '.png'
  let tick = 0
  let level = 0.5, dir = 1
  let radar = 0, weather = 0, pop = 0, crime = 0
  const STEP = 0.025, MIN = 0.2
  timer = setInterval(() => {
    // バー（テキスト・毎 tick で滑らか）
    level += dir * STEP
    if (level >= 1) { level = 1; dir = -1 } else if (level <= MIN) { level = MIN; dir = 1 }
    setBarFill(bridge, level)
    // CRIME（毎 tick・2 frame ずつ＝拡大縮小を速く, 4倍）
    crime = (crime + 2) % CRIME_N; void sendImage(bridge, 14, 'crimeimg', `crime_${crime}.png`)
    // レーダー（2 tick ごと・1 frame ＝滑らかに高速回転）
    if (tick % 2 === 0) { radar = (radar + 1) % RADAR_N; void sendImage(bridge, 12, 'radar', `radar_${radar}.png`) }
    // じんこうグラフ（pop+egg 合成・4 tick ごと）
    if (tick % 4 === 0) { pop = (pop + 1) % POP_N; void renderPopEgg(bridge, pop) }
    // 天気（8 tick ごと＝遅め）
    if (tick % 8 === 4) { weather = (weather + 1) % WEATHER_N; void sendImage(bridge, 11, 'weather', weatherPng(weather)) }
    tick++
  }, tickMs)
}

export function stopAnim(): void {
  if (timer) { clearInterval(timer); timer = null }
}
