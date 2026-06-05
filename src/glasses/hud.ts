import {
  CreateStartUpPageContainer,
  RebuildPageContainer,
  TextContainerUpgrade,
  TextContainerProperty,
  ImageContainerProperty,
} from '@evenrealities/even_hub_sdk'
import {
  reelLabel, barImg, dayLabelC, popLabel, crimeLabel, bottomBox,
  weatherImg, radarImg, popImg, crimeImg, eggImg,
} from './layout'
import { STRINGS, dayLabel, weatherIsNight } from '../i18n'
import { sendImage } from './assets'
import type { Settings } from '../settings'

type Bridge = {
  createStartUpPageContainer(p: CreateStartUpPageContainer): Promise<unknown>
  rebuildPageContainer(p: RebuildPageContainer): Promise<unknown>
  textContainerUpgrade(u: TextContainerUpgrade): Promise<unknown>
  updateImageRawData: Parameters<typeof sendImage>[0]['updateImageRawData']
}

const txt = (bridge: Bridge, id: number, name: string, content: string) =>
  void bridge
    .textContainerUpgrade(new TextContainerUpgrade({ containerID: id, containerName: name, content: content || ' ' }))
    .catch(() => {})

// 進捗バー: 枠＋フィルを画像(barImg id8)で表示。barfill_0..16 = level 0.20..1.00。
export const BAR_MIN = 0.2
const BAR_STEP = 0.025
const BAR_FRAMES = 33
function barFrame(level: number): number {
  const idx = Math.round((level - BAR_MIN) / BAR_STEP)
  return Math.max(0, Math.min(BAR_FRAMES - 1, idx))
}
export function setBarFill(bridge: Bridge, level: number): void {
  void sendImage(bridge, 8, 'bar', `barfill_${barFrame(level)}.png`)
}

export function delay(ms: number) { return new Promise<void>((r) => setTimeout(r, ms)) }
export function setBubble(bridge: Bridge, text: string) { txt(bridge, 6, 'bubble', text ? `◀ ${text}` : ' ') }
export function setBottom(bridge: Bridge, text: string) { txt(bridge, 7, 'bottom', text) }

// ── レイアウトのグループ分け（起動アニメのスライド方向）──
const TOP = new Set([11, 2])               // 月/太陽・曜日 → 上から
const LEFT = new Set([1, 8, 3, 13, 4])     // つりあげろ/バー/じんこう/グラフ/egg → 左から
const RIGHT = new Set([12, 5, 14])         // レーダー/はんざいりつ/ヒートマップ → 右から

type Off = { top: number; left: number; right: number }
const ZERO: Off = { top: 0, left: 0, right: 0 }

function delta(id: number, off: Off): { dx: number; dy: number } {
  if (TOP.has(id)) return { dx: 0, dy: off.top }
  if (LEFT.has(id)) return { dx: off.left, dy: 0 }
  if (RIGHT.has(id)) return { dx: off.right, dy: 0 }
  return { dx: 0, dy: 0 }
}

function textContent(id: number, s: Settings, now: Date, bottomContent: string): string {
  const L = STRINGS[s.language]
  switch (id) {
    case 1: return L.reelItIn
    case 2: return dayLabel(s.language, now)
    case 3: return L.population
    case 5: return L.crime
    case 7: return bottomContent
    default: return ' '
  }
}

const TEXTS = [reelLabel, dayLabelC, popLabel, crimeLabel, bottomBox]
const IMAGES = [weatherImg, radarImg, popImg, crimeImg, barImg, eggImg]

function buildPayload(off: Off, s: Settings, now: Date, bottomContent: string) {
  const textObject = TEXTS.map((t) => {
    const d = delta(t.containerID!, off)
    return new TextContainerProperty({
      ...t,
      xPosition: t.xPosition! + d.dx,
      yPosition: t.yPosition! + d.dy,
      content: textContent(t.containerID!, s, now, bottomContent),
    })
  })
  const imageObject = IMAGES.map((im) => {
    const d = delta(im.containerID!, off)
    return new ImageContainerProperty({ ...im, xPosition: im.xPosition! + d.dx, yPosition: im.yPosition! + d.dy })
  })
  return { containerTotalNum: 11, textObject, imageObject }
}

// rebuild は画像データをクリアするので、毎回すべての画像を送り直す必要がある。
async function sendAllImages(bridge: Bridge, s: Settings, now: Date): Promise<void> {
  await sendImage(bridge, 11, 'weather', weatherIsNight(s.weather, now) ? 'moon_0.png' : 'sun_0.png')
  await sendImage(bridge, 12, 'radar', 'radar_0.png')
  await sendImage(bridge, 13, 'popimg', 'pop_0.png')
  await sendImage(bridge, 14, 'crimeimg', 'crime_0.png')
  await sendImage(bridge, 4, 'egg', 'egg.png')
  setBarFill(bridge, 0.5)
}

// 下部テキスト枠の中央にテキストを置く（左揃えのため先頭に空白を入れて中央寄せ）。
// 実測: 枠内左端≈x15, 枠中心≈x288, 空白幅≈5px, 文字幅≈9px。
function centerBottom(text: string): string {
  const leadingPx = 273 - (text.length * 9) / 2 // 288-15 - textWidth/2
  const pad = Math.max(0, Math.round(leadingPx / 5))
  return ' '.repeat(pad) + text
}

// 即時再描画（言語/天気切替用）。アニメ無し。
// 起動時に createStartUpPageContainer 済みなので、ここは rebuildPageContainer を使う
// （createStartUp の2回目は無効＝言語切替がグラスに反映されない原因だった）。
export async function startHud(bridge: Bridge, s: Settings): Promise<void> {
  const now = new Date()
  await bridge.rebuildPageContainer(new RebuildPageContainer(buildPayload(ZERO, s, now, ' ')))
  await sendAllImages(bridge, s, now)
}

// 起動アニメ：①下部枠のみ→②DATE START中央表示→③上から月/太陽/曜日→④左右UIが同時にスライド。
export async function startIntro(bridge: Bridge, s: Settings): Promise<void> {
  const now = new Date()
  const TOP0 = -72, LEFT0 = -620, RIGHT0 = 620
  const start = centerBottom(STRINGS[s.language].intro[0])
  // ① 各グループを画面外に置いて作成（下部枠だけ見える）
  await bridge.createStartUpPageContainer(
    new CreateStartUpPageContainer(buildPayload({ top: TOP0, left: LEFT0, right: RIGHT0 }, s, now, ' ')),
  )
  await sendAllImages(bridge, s, now)
  await delay(400)
  // ② DATE START を中央に表示
  setBottom(bridge, start)
  await delay(1300)
  // ③ 月/太陽/曜日が上からスライドイン
  for (const k of [0.6, 0.3, 0]) {
    await bridge.rebuildPageContainer(
      new RebuildPageContainer(buildPayload({ top: Math.round(TOP0 * k), left: LEFT0, right: RIGHT0 }, s, now, start)),
    )
    await sendAllImages(bridge, s, now)
    await delay(110)
  }
  // ④ 左右UIが左右から同時にスライドイン
  for (const k of [0.6, 0.3, 0]) {
    await bridge.rebuildPageContainer(
      new RebuildPageContainer(buildPayload({ top: 0, left: Math.round(LEFT0 * k), right: Math.round(RIGHT0 * k) }, s, now, start)),
    )
    await sendAllImages(bridge, s, now)
    await delay(110)
  }
  // ⑤ 下部枠をクリア
  setBottom(bridge, ' ')
}
