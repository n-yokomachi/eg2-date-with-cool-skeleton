import { CreateStartUpPageContainer, TextContainerUpgrade } from '@evenrealities/even_hub_sdk'
import { MAIN_PAYLOAD } from './layout'
import { STRINGS, dayLabel, weatherIsNight } from '../i18n'
import { sendImage } from './assets'
import type { Settings } from '../settings'

type Bridge = {
  createStartUpPageContainer(p: CreateStartUpPageContainer): Promise<unknown>
  textContainerUpgrade(u: TextContainerUpgrade): Promise<unknown>
  updateImageRawData: Parameters<typeof sendImage>[0]['updateImageRawData']
}

const txt = (bridge: Bridge, id: number, name: string, content: string) =>
  void bridge
    .textContainerUpgrade(new TextContainerUpgrade({ containerID: id, containerName: name, content: content || ' ' }))
    .catch(() => {})

// 進捗バー: 枠付きコンテナ(barBox id8)の中を部分ブロックで塗る。
// 1セルを8段階(▏▎▍▌▋▊▉█)で塗れるので level(0..1)を滑らかに表現できる。
export const BAR_CELLS = 8
const PARTIALS = [' ', '▏', '▎', '▍', '▌', '▋', '▊', '▉']
function barFill(level: number): string {
  const cells = Math.max(0, Math.min(1, level)) * BAR_CELLS
  const full = Math.floor(cells)
  if (full >= BAR_CELLS) return '█'.repeat(BAR_CELLS)
  const partial = PARTIALS[Math.floor((cells - full) * 8)]
  return '█'.repeat(full) + partial + ' '.repeat(Math.max(0, BAR_CELLS - full - 1))
}
// barBox(id8) を level(0..1)で塗る。anim から滑らかに呼ぶ。
export function setBarFill(bridge: Bridge, level: number): void {
  txt(bridge, 8, 'bar', barFill(level))
}

export async function startHud(bridge: Bridge, s: Settings): Promise<void> {
  await bridge.createStartUpPageContainer(new CreateStartUpPageContainer(MAIN_PAYLOAD))
  const L = STRINGS[s.language]
  const now = new Date()
  // テキスト要素
  txt(bridge, 1, 'reel', L.reelItIn) // ラベル（静的）
  setBarFill(bridge, 0.5) // 進捗バー初期値
  txt(bridge, 3, 'pop', L.population)
  txt(bridge, 4, 'egg', `${L.egg} ●`) // egg はテキストのドット
  txt(bridge, 5, 'crime', L.crime)
  txt(bridge, 2, 'day', dayLabel(s.language, now))
  // 画像(4枚): weather(回転の初期フレーム) + radar/pop/crime(初期フレーム)
  await sendImage(bridge, 11, 'weather', weatherIsNight(s.weather, now) ? 'moon_0.png' : 'sun_0.png')
  await sendImage(bridge, 12, 'radar', 'radar_0.png')
  await sendImage(bridge, 13, 'popimg', 'pop_0.png')
  await sendImage(bridge, 14, 'crimeimg', 'crime_0.png')
  // 起動シーケンス：下部枠に導入文をタイプ表示 → 完了後にクリア（原作の空テキスト枠に戻す）
  await typeIntro(bridge, L.intro)
  setBottom(bridge, ' ')
}

async function typeIntro(bridge: Bridge, lines: string[]): Promise<void> {
  const full = lines.join('\n')
  for (let i = 1; i <= full.length; i++) {
    txt(bridge, 7, 'bottom', full.slice(0, i))
    await delay(40)
  }
  await delay(1200)
}
export function delay(ms: number) { return new Promise<void>((r) => setTimeout(r, ms)) }

export function setBubble(bridge: Bridge, text: string) { txt(bridge, 6, 'bubble', text ? `◀ ${text}` : ' ') }
export function setBottom(bridge: Bridge, text: string) { txt(bridge, 7, 'bottom', text) }
