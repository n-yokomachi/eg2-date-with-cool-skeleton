import { waitForEvenAppBridge, OsEventTypeList } from '@evenrealities/even_hub_sdk'
import { loadSettings, saveSettings } from './storage'
import { startHud, startIntro } from './glasses/hud'
import { startAnim, stopAnim } from './glasses/anim'
import { mountPhoneUi } from './phone/ui'
import { weatherIsNight } from './i18n'
import type { Settings, Lang } from './settings'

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

// ── スマホ設定画面（変更で即反映。言語切替でスマホUI自体も再描画）──
const handlers = {
  onLanguage: (lang: Lang) => {
    settings = { ...settings, language: lang }
    void saveSettings(stgB, settings)
    void startHud(hudB, settings).then(() => startAnim(animB, nightNow()))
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
  }
})
