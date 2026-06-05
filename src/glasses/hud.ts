import {
  CreateStartUpPageContainer,
  RebuildPageContainer,
  TextContainerUpgrade,
  TextContainerProperty,
} from '@evenrealities/even_hub_sdk'
import { MAIN_PAYLOAD } from './layout'
import { STRINGS, dayLabel, weatherIsNight } from '../i18n'
import { sendImage } from './assets'
import { renderPopEgg } from './panels'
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

// 進捗バー: テキストの部分ブロックで再現（枠は barBox の border）。フォントのベアリングで
// 上下にわずかな隙間は出るが、画像枠数の都合でテキスト方式にしている。
export const BAR_MIN = 0.2
const BAR_CELLS = 5
const PARTIALS = [' ', '▏', '▎', '▍', '▌', '▋', '▊', '▉']
function barFill(level: number): string {
  const cells = Math.max(0, Math.min(1, level)) * BAR_CELLS
  const full = Math.floor(cells)
  if (full >= BAR_CELLS) return '█'.repeat(BAR_CELLS)
  const partial = PARTIALS[Math.floor((cells - full) * 8)]
  return '█'.repeat(full) + partial + ' '.repeat(Math.max(0, BAR_CELLS - full - 1))
}
export function setBarFill(bridge: Bridge, level: number): void { txt(bridge, 8, 'bar', barFill(level)) }

export function delay(ms: number) { return new Promise<void>((r) => setTimeout(r, ms)) }
export function setBottom(bridge: Bridge, text: string) { txt(bridge, 7, 'bottom', text) }

function textContent(id: number, s: Settings, now: Date, bottomContent: string): string {
  const L = STRINGS[s.language]
  switch (id) {
    case 1: return L.reelItIn
    case 8: return barFill(0.5) // バー初期値（以後 setBarFill で更新）
    case 2: return dayLabel(s.language, now)
    case 3: return L.population
    case 5: return L.crime
    case 7: return bottomContent
    default: return ' '
  }
}

function buildPayload(s: Settings, now: Date, bottomContent: string) {
  const textObject = MAIN_PAYLOAD.textObject.map((t) =>
    new TextContainerProperty({ ...t, content: textContent(t.containerID!, s, now, bottomContent) }),
  )
  return { containerTotalNum: MAIN_PAYLOAD.containerTotalNum, textObject, imageObject: MAIN_PAYLOAD.imageObject }
}

// 画像(4枚): weather / radar / crime は単体、pop+egg は合成。rebuild は画像を消すので毎回送り直す。
async function renderImages(bridge: Bridge, s: Settings, now: Date): Promise<void> {
  await sendImage(bridge, 11, 'weather', weatherIsNight(s.weather, now) ? 'moon_0.png' : 'sun_0.png')
  await sendImage(bridge, 12, 'radar', 'radar_0.png')
  await renderPopEgg(bridge, 0)
  await sendImage(bridge, 14, 'crimeimg', 'crime_0.png')
}

// 下部枠の中央寄せ（先頭に空白）。実測: 枠中心≈x288, 空白≈5px, 文字≈9px。
function centerBottom(text: string): string {
  const pad = Math.max(0, Math.round((273 - (text.length * 9) / 2) / 5))
  return ' '.repeat(pad) + text
}

// 即時再描画（言語/天気切替）。起動後なので rebuildPageContainer。
export async function startHud(bridge: Bridge, s: Settings): Promise<void> {
  const now = new Date()
  await bridge.rebuildPageContainer(new RebuildPageContainer(buildPayload(s, now, ' ')))
  await renderImages(bridge, s, now)
}

// 起動: ページ作成 → 画像描画 → 下部に DATE START 中央表示 → クリア。
export async function startIntro(bridge: Bridge, s: Settings): Promise<void> {
  const now = new Date()
  await bridge.createStartUpPageContainer(new CreateStartUpPageContainer(buildPayload(s, now, ' ')))
  await renderImages(bridge, s, now)
  setBottom(bridge, centerBottom(STRINGS[s.language].intro[0]))
  await delay(1500)
  setBottom(bridge, ' ')
}
