// Date with a Cool Skeleton — Even G2 ジョークアプリ（表示専用）。
// UNDERTALE のパピルス「デートモード」風 UI を G2 のモノクロ画面に再現するだけ。
// タップでセリフ送り、ダブルタップで終了。バックエンド/ネットワークは一切不要。

import {
  waitForEvenAppBridge,
  TextContainerProperty,
  CreateStartUpPageContainer,
  TextContainerUpgrade,
  OsEventTypeList,
} from '@evenrealities/even_hub_sdk'

// ── 画面要素（576×288 / 4bit グレースケール / 固定 LVGL フォント） ──────────
const TITLE = '* DATE WITH THE GREAT PAPYRUS *'
const MAX_TENSION = 10

const titleBar = new TextContainerProperty({
  xPosition: 0,
  yPosition: 6,
  width: 576,
  height: 30,
  borderWidth: 0,
  paddingLength: 0,
  containerID: 1,
  containerName: 'title',
  isEventCapture: 0,
  content: TITLE,
})

const tensionBar = new TextContainerProperty({
  xPosition: 0,
  yPosition: 42,
  width: 576,
  height: 30,
  borderWidth: 0,
  paddingLength: 0,
  containerID: 2,
  containerName: 'tension',
  isEventCapture: 0,
  content: '',
})

// セリフ枠（イベントキャプチャ＝タップ/スワイプを受ける）
const dialogueBox = new TextContainerProperty({
  xPosition: 8,
  yPosition: 80,
  width: 560,
  height: 200,
  borderWidth: 1,
  borderColor: 15,
  borderRadius: 0,
  paddingLength: 8,
  containerID: 3,
  containerName: 'dialogue',
  isEventCapture: 1,
  content: '',
})

const PAGE = {
  containerTotalNum: 3,
  textObject: [titleBar, tensionBar, dialogueBox],
}

// ── デート進行（タップで送る） ──────────────────────────────────────────────
// セリフはパピルス風のオリジナル文（原作の文章そのままは使わない）。
type Scene = { tension: number; line: string }
const SCENES: Scene[] = [
  { tension: 0, line: 'NYEH HEH HEH!!\nSO YOU WISH TO DATE\nTHE GREAT PAPYRUS?!' },
  { tension: 2, line: 'OF COURSE YOU DO.\nEVERYONE DOES.\nIT IS ONLY NATURAL.' },
  { tension: 4, line: 'A PROPER DATE BEGINS\nWITH A PROPER...\n\n* DATING START! *' },
  { tension: 7, line: 'YOUR TENSION IS RISING!\nTHAT MEANS THE DATE\nIS GOING WELL!!' },
  { tension: 9, line: "WOWIE!! IS THIS WHAT\n'HANGING OUT'\nFEELS LIKE?!" },
  { tension: 10, line: 'I, THE GREAT PAPYRUS,\nDECLARE THIS DATE...\nA TOTAL SUCCESS!' },
  { tension: 10, line: 'NYEH HEH HEH HEH HEH!\n\n(TAP: continue   2Tap: exit)' },
]

let idx = 0

function tensionGauge(t: number): string {
  const filled = '━'.repeat(t)
  const empty = '─'.repeat(MAX_TENSION - t)
  return `TENSION ${filled}${empty}`
}

let bridge: Awaited<ReturnType<typeof waitForEvenAppBridge>>

function render() {
  const s = SCENES[idx]
  void bridge
    .textContainerUpgrade(new TextContainerUpgrade({ containerID: 2, containerName: 'tension', content: tensionGauge(s.tension) }))
    .catch(() => {})
  void bridge
    .textContainerUpgrade(new TextContainerUpgrade({ containerID: 3, containerName: 'dialogue', content: s.line }))
    .catch(() => {})
}

// ── 起動 ────────────────────────────────────────────────────────────────────
// 未捕捉エラー/リジェクションで WebView がクラッシュ再読込しないよう既定動作を抑止。
window.addEventListener('error', (e) => e.preventDefault())
window.addEventListener('unhandledrejection', (e) => e.preventDefault())

bridge = await waitForEvenAppBridge()
await bridge.createStartUpPageContainer(new CreateStartUpPageContainer(PAGE))
render()

const listenerStart = performance.now()
let cleanedUp = false
let unsubscribe: (() => void) | null = null

function cleanup() {
  if (cleanedUp) return
  cleanedUp = true
  if (unsubscribe) unsubscribe()
}
window.addEventListener('beforeunload', cleanup)

unsubscribe = bridge.onEvenHubEvent((ev) => {
  if (!ev.sysEvent) return
  const t = ev.sysEvent.eventType ?? 0
  if (t === OsEventTypeList.DOUBLE_CLICK_EVENT) {
    // ダブルタップで終了
    bridge.shutDownPageContainer(1)
  } else if (t === OsEventTypeList.SYSTEM_EXIT_EVENT || t === OsEventTypeList.ABNORMAL_EXIT_EVENT) {
    if (performance.now() - listenerStart < 3000) return // 起動直後の残留/不正な終了は無視
    cleanup()
  } else if (t === OsEventTypeList.CLICK_EVENT) {
    // タップでセリフ送り（最後まで行ったら最初へ）
    idx = (idx + 1) % SCENES.length
    render()
  }
})
