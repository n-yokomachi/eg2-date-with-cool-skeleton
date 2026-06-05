import { sendImage } from './assets'
import { setBarFill } from './hud'

type AnimBridge = Parameters<typeof setBarFill>[0] & Parameters<typeof sendImage>[0]

// 動かす画像メーター（egg・曜日・weather は静止）。
const IMG = [
  { id: 12, name: 'radar', count: 8, file: (i: number) => `radar_${i}.png` },
  { id: 13, name: 'popimg', count: 6, file: (i: number) => `pop_${i}.png` },
  { id: 14, name: 'crimeimg', count: 6, file: (i: number) => `crime_${i}.png` },
]

let timer: ReturnType<typeof setInterval> | null = null

// バーは毎 tick 細かく更新して滑らかに（テキスト＝軽量）。
// 画像は BLE 帯域を食うので 2 tick に1枚ずつローテーション（スタッガー）。
// tickMs / STEP は実機で調整可。
export function startAnim(bridge: AnimBridge, tickMs = 160): void {
  stopAnim()
  const phase = IMG.map(() => 0)
  let level = 0.5
  let dir = 1
  let imgCur = 0
  let tick = 0
  const STEP = 0.05
  const MIN = 0.2 // 最小は20%まで（空にはしない）
  timer = setInterval(() => {
    // 進捗バー: 滑らかに上下（MIN..1.0 の範囲で往復）
    level += dir * STEP
    if (level >= 1) { level = 1; dir = -1 } else if (level <= MIN) { level = MIN; dir = 1 }
    setBarFill(bridge, level)
    // 画像メーター: 2 tick ごとに1枚進める（ローテーション）
    if (tick % 2 === 0) {
      const f = IMG[imgCur]
      phase[imgCur] = (phase[imgCur] + 1) % f.count
      void sendImage(bridge, f.id, f.name, f.file(phase[imgCur]))
      imgCur = (imgCur + 1) % IMG.length
    }
    tick++
  }, tickMs)
}

export function stopAnim(): void {
  if (timer) { clearInterval(timer); timer = null }
}
