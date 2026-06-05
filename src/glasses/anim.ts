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

// 実機 BLE は画像を高頻度に流せない（詰まると固まり→切断）。
// 画像は「1 tick に1枚だけ」ラウンドロビンで更新し、全体で毎秒4枚程度に抑える。
// バーはテキスト＝軽いので少し滑らかに更新する。tickMs を上げるほど安定（重ければ増やす）。
export function startAnim(bridge: AnimBridge, night: boolean, tickMs = 280): void {
  stopAnim()
  const weatherPng = (i: number) => (night ? `moon_${i}` : `sun_${i}`) + '.png'
  let tick = 0
  let level = 0.5, dir = 1
  let radar = 0, weather = 0, pop = 0, crime = 0
  const STEP = 0.08, MIN = 0.2
  timer = setInterval(() => {
    // バー（テキスト・2 tick ごと）
    if (tick % 2 === 0) {
      level += dir * STEP
      if (level >= 1) { level = 1; dir = -1 } else if (level <= MIN) { level = MIN; dir = 1 }
      setBarFill(bridge, level)
    }
    // 画像は 1 tick に1枚だけ（4種をラウンドロビン）＝毎秒約4枚に抑える
    switch (tick % 4) {
      case 0: radar = (radar + 2) % RADAR_N; void sendImage(bridge, 12, 'radar', `radar_${radar}.png`); break
      case 1: crime = (crime + 1) % CRIME_N; void sendImage(bridge, 14, 'crimeimg', `crime_${crime}.png`); break
      case 2: pop = (pop + 1) % POP_N; void renderPopEgg(bridge, pop); break
      case 3: weather = (weather + 1) % WEATHER_N; void sendImage(bridge, 11, 'weather', weatherPng(weather)); break
    }
    tick++
  }, tickMs)
}

export function stopAnim(): void {
  if (timer) { clearInterval(timer); timer = null }
}
