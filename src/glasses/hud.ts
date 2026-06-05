import { CreateStartUpPageContainer, TextContainerUpgrade } from '@evenrealities/even_hub_sdk'
import { MAIN_PAYLOAD } from './layout'
import { STRINGS, dayLabel, isNight } from '../i18n'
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

// REEL IT IN! バー: テキストのブロックゲージ（画像枠を使わず軽量にアニメ）。
// █(全角ブロック) で太く・短く。曜日(x250)に被らないよう reel 枠は狭め(layout参照)。
export const BAR_WIDTH = 8
let reelLabelText = ''
function barGauge(level: number): string {
  const n = Math.max(0, Math.min(BAR_WIDTH, level))
  return '█'.repeat(n) + '░'.repeat(BAR_WIDTH - n)
}
// reel コンテナ(id1)を「ラベル＋ゲージ」で更新。anim から level だけ変えて呼ぶ。
export function setBarLevel(bridge: Bridge, level: number): void {
  txt(bridge, 1, 'reel', `${reelLabelText}\n${barGauge(level)}`)
}

export async function startHud(bridge: Bridge, s: Settings): Promise<void> {
  await bridge.createStartUpPageContainer(new CreateStartUpPageContainer(MAIN_PAYLOAD))
  const L = STRINGS[s.language]
  const now = new Date()
  // テキスト要素
  reelLabelText = L.reelItIn
  setBarLevel(bridge, Math.floor(BAR_WIDTH / 2)) // reel = ラベル＋初期ゲージ
  txt(bridge, 3, 'pop', L.population)
  txt(bridge, 4, 'egg', `${L.egg} ●`) // egg はテキストのドット
  txt(bridge, 5, 'crime', L.crime)
  txt(bridge, 2, 'day', dayLabel(s.language, now))
  // 画像(4枚): weather(静止) + radar/pop/crime(初期フレーム)
  await sendImage(bridge, 11, 'weather', isNight(now) ? 'moon.png' : 'sun.png')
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
