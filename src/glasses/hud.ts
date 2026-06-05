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
  void bridge.textContainerUpgrade(new TextContainerUpgrade({ containerID: id, containerName: name, content: content || ' ' })).catch(() => {})

export async function startHud(bridge: Bridge, s: Settings): Promise<void> {
  await bridge.createStartUpPageContainer(new CreateStartUpPageContainer(MAIN_PAYLOAD))
  const L = STRINGS[s.language]
  const now = new Date()
  // ラベル（静的）
  txt(bridge, 1, 'reel', L.reelItIn)
  txt(bridge, 3, 'pop', L.population)
  txt(bridge, 4, 'egg', L.egg)
  txt(bridge, 5, 'crime', L.crime)
  txt(bridge, 2, 'day', dayLabel(s.language, now))
  // 静止画像（egg・天気）＋ 動く画像の初期フレーム
  await sendImage(bridge, 16, 'eggimg', 'egg.png')
  await sendImage(bridge, 12, 'weather', isNight(now) ? 'moon.png' : 'sun.png')
  await sendImage(bridge, 11, 'bar', 'bar_0.png')
  await sendImage(bridge, 13, 'radar', 'radar_0.png')
  await sendImage(bridge, 14, 'popimg', 'pop_0.png')
  await sendImage(bridge, 15, 'crimeimg', 'crime_0.png')
  // 起動シーケンス：下部枠に導入文をタイプ表示 → 完了後に通常へ
  await typeIntro(bridge, L.intro)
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
