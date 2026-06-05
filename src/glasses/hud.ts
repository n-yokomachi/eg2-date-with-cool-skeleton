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

// 進捗バー: 枠＋フィルを画像(barImg id8)で表示。テキストの█だとフォントのベアリングで
// 枠との間に上下の隙間が出るため、画像にして内側いっぱいに塗る（原作準拠）。
// barfill_0..16.png = level 0.20..1.00 を 0.05 刻み。アニメの level 刻みと一致。
export const BAR_MIN = 0.2
const BAR_STEP = 0.05
const BAR_FRAMES = 17
function barFrame(level: number): number {
  const idx = Math.round((level - BAR_MIN) / BAR_STEP)
  return Math.max(0, Math.min(BAR_FRAMES - 1, idx))
}
// barImg(id8) を level(0.2..1.0)で塗る。anim から呼ぶ。
export function setBarFill(bridge: Bridge, level: number): void {
  void sendImage(bridge, 8, 'bar', `barfill_${barFrame(level)}.png`)
}

export async function startHud(bridge: Bridge, s: Settings): Promise<void> {
  await bridge.createStartUpPageContainer(new CreateStartUpPageContainer(MAIN_PAYLOAD))
  const L = STRINGS[s.language]
  const now = new Date()
  // テキスト要素
  txt(bridge, 1, 'reel', L.reelItIn) // ラベル（静的）
  setBarFill(bridge, 0.5) // 進捗バー初期値
  txt(bridge, 3, 'pop', L.population)
  txt(bridge, 5, 'crime', L.crime)
  txt(bridge, 2, 'day', dayLabel(s.language, now))
  // 画像: weather(回転の初期フレーム) + radar/pop/crime(初期フレーム) + egg(小文字+卵)
  await sendImage(bridge, 11, 'weather', weatherIsNight(s.weather, now) ? 'moon_0.png' : 'sun_0.png')
  await sendImage(bridge, 12, 'radar', 'radar_0.png')
  await sendImage(bridge, 13, 'popimg', 'pop_0.png')
  await sendImage(bridge, 14, 'crimeimg', 'crime_0.png')
  await sendImage(bridge, 4, 'egg', 'egg.png')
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
