import { sendImage } from './assets'
import { setBarLevel, BAR_WIDTH } from './hud'

type AnimBridge = Parameters<typeof setBarLevel>[0]

// 動かす画像メーター（egg・曜日・weather は静止）。
const IMG = [
  { id: 12, name: 'radar', count: 8, file: (i: number) => `radar_${i}.png` },
  { id: 13, name: 'popimg', count: 6, file: (i: number) => `pop_${i}.png` },
  { id: 14, name: 'crimeimg', count: 6, file: (i: number) => `crime_${i}.png` },
]

let timer: ReturnType<typeof setInterval> | null = null

// 1 tick で1要素だけ更新（bar→radar→pop→crime のラウンドロビン＝BLE輻輳回避）。
// TICK は実機で調整。各要素は約 (要素数×tickMs) ごとに更新される。
export function startAnim(bridge: AnimBridge, tickMs = 300): void {
  stopAnim()
  const phase = IMG.map(() => 0)
  let barLevel = Math.floor(BAR_WIDTH / 2)
  let barDir = 1
  let cur = 0
  const TOTAL = 1 + IMG.length // bar(テキスト) + 画像3枚
  timer = setInterval(() => {
    if (cur === 0) {
      barLevel += barDir
      if (barLevel >= BAR_WIDTH) { barLevel = BAR_WIDTH; barDir = -1 }
      else if (barLevel <= 0) { barLevel = 0; barDir = 1 }
      setBarLevel(bridge, barLevel)
    } else {
      const f = IMG[cur - 1]
      phase[cur - 1] = (phase[cur - 1] + 1) % f.count
      void sendImage(bridge, f.id, f.name, f.file(phase[cur - 1]))
    }
    cur = (cur + 1) % TOTAL
  }, tickMs)
}

export function stopAnim(): void {
  if (timer) { clearInterval(timer); timer = null }
}
