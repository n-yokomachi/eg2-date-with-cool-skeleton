import { waitForEvenAppBridge, OsEventTypeList } from '@evenrealities/even_hub_sdk'
import { loadSettings, saveSettings } from './storage'
import { startHud, startIntro, setBubble } from './glasses/hud'
import { startAnim, stopAnim } from './glasses/anim'
import { mountPhoneUi } from './phone/ui'
import { STRINGS, weatherIsNight } from './i18n'
import { nextIndex } from './dialogue'
import type { Settings, Lang, WeatherMode } from './settings'

window.addEventListener('error', (e) => e.preventDefault())
window.addEventListener('unhandledrejection', (e) => e.preventDefault())

const bridge = await waitForEvenAppBridge()

// 各モジュールが独立定義する Bridge 型へのキャスト（unknown 経由で安全に変換）
const hudB = bridge as unknown as Parameters<typeof startHud>[0]
const stgB = bridge as unknown as Parameters<typeof loadSettings>[0]
const animB = bridge as unknown as Parameters<typeof startAnim>[0]

let settings: Settings = await loadSettings(stgB)

const nightNow = () => weatherIsNight(settings.weather, new Date())

await startIntro(hudB, settings) // 起動アニメ（再描画時は startHud を使用）
startAnim(animB, nightNow())

// ── セリフ自動表示（ON のとき一定間隔でランダム）──
let commentIdx = 0
let commentTimer: ReturnType<typeof setInterval> | null = null
function refreshComments() {
  if (commentTimer) { clearInterval(commentTimer); commentTimer = null }
  if (!settings.dialogue) { setBubble(hudB, ''); return }
  const pool = STRINGS[settings.language].comments
  const show = () => {
    commentIdx = nextIndex(pool.length, commentIdx, Math.random)
    setBubble(hudB, pool[commentIdx])
  }
  show()
  commentTimer = setInterval(show, 7000)
}
refreshComments()

// ── スマホ設定画面（変更で即反映。言語切替でスマホUI自体も再描画）──
const handlers = {
  onLanguage: (lang: Lang) => {
    settings = { ...settings, language: lang }
    void saveSettings(stgB, settings)
    void startHud(hudB, settings).then(() => {
      startAnim(animB, nightNow())
      refreshComments()
    })
    renderPhone()
  },
  onDialogue: (on: boolean) => {
    settings = { ...settings, dialogue: on }
    void saveSettings(stgB, settings)
    refreshComments()
  },
  onWeather: (mode: WeatherMode) => {
    settings = { ...settings, weather: mode }
    void saveSettings(stgB, settings)
    // HUD を再構築して天気アイコンと回転セット(太陽/三日月)を切り替え
    void startHud(hudB, settings).then(() => {
      startAnim(animB, nightNow())
      refreshComments()
    })
    renderPhone()
  },
}
function renderPhone() { mountPhoneUi(settings, handlers) }
renderPhone()

// ── 退出（ダブルタップ）/ 早送り（タップ）。起動直後の終了イベントは無視 ──
const listenerStart = performance.now()
bridge.onEvenHubEvent((ev) => {
  if (!ev.sysEvent) return
  const t = ev.sysEvent.eventType ?? 0
  if (t === OsEventTypeList.DOUBLE_CLICK_EVENT) {
    stopAnim()
    void bridge.shutDownPageContainer(1)
  } else if (t === OsEventTypeList.SYSTEM_EXIT_EVENT || t === OsEventTypeList.ABNORMAL_EXIT_EVENT) {
    if (performance.now() - listenerStart < 3000) return
    stopAnim()
  } else if (t === OsEventTypeList.CLICK_EVENT) {
    if (settings.dialogue) {
      const pool = STRINGS[settings.language].comments
      commentIdx = nextIndex(pool.length, commentIdx, Math.random)
      setBubble(hudB, pool[commentIdx])
    }
  }
})
