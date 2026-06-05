import { waitForEvenAppBridge } from '@evenrealities/even_hub_sdk'
import { startHud, setBubble } from './glasses/hud'
import { startAnim } from './glasses/anim'
import { DEFAULT_SETTINGS } from './settings'
import { STRINGS } from './i18n'

window.addEventListener('error', (e) => e.preventDefault())
window.addEventListener('unhandledrejection', (e) => e.preventDefault())

const bridge = await waitForEvenAppBridge()
await startHud(bridge as unknown as Parameters<typeof startHud>[0], DEFAULT_SETTINGS)
setBubble(bridge as unknown as Parameters<typeof setBubble>[0], STRINGS[DEFAULT_SETTINGS.language].comments[0])
startAnim(bridge as unknown as Parameters<typeof startAnim>[0], 300)
