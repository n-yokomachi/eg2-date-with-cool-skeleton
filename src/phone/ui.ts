import type { Settings, Lang } from '../settings'

export interface PhoneHandlers {
  onLanguage: (lang: Lang) => void
  onDialogue: (on: boolean) => void
}

export function mountPhoneUi(initial: Settings, h: PhoneHandlers): void {
  const app = document.querySelector<HTMLDivElement>('#app')!
  app.innerHTML = `
    <div class="dcs-root">
      <h1 class="dcs-title">Date with a Cool Skeleton</h1>
      <p class="dcs-status">* The date is showing on your glasses.</p>
      <section class="dcs-row">
        <span class="dcs-label">Language / 言語</span>
        <div class="dcs-seg" id="dcs-lang">
          <button data-v="ja">日本語</button><button data-v="en">English</button>
        </div>
      </section>
      <section class="dcs-row">
        <span class="dcs-label">Dialogue / セリフ</span>
        <div class="dcs-seg" id="dcs-dlg">
          <button data-v="on">ON</button><button data-v="off">OFF</button>
        </div>
      </section>
    </div>`
  injectStyles()
  const langSeg = app.querySelector<HTMLDivElement>('#dcs-lang')!
  const dlgSeg = app.querySelector<HTMLDivElement>('#dcs-dlg')!
  const mark = (seg: HTMLDivElement, v: string) =>
    seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === v))
  mark(langSeg, initial.language)
  mark(dlgSeg, initial.dialogue ? 'on' : 'off')
  langSeg.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button'); if (!b) return
    const v = b.dataset.v as Lang; mark(langSeg, v); h.onLanguage(v)
  })
  dlgSeg.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button'); if (!b) return
    const on = b.dataset.v === 'on'; mark(dlgSeg, on ? 'on' : 'off'); h.onDialogue(on)
  })
}

function injectStyles() {
  const css = `
  :root{color-scheme:dark}
  html,body{margin:0;height:100%;background:#0a0f0a;color:#cfe;font:15px/1.5 ui-monospace,Menlo,monospace;touch-action:manipulation}
  #app{display:flex;height:100%}
  .dcs-root{width:100%;max-width:640px;margin:0 auto;padding:20px;box-sizing:border-box}
  .dcs-title{font-size:18px;color:#9fe6a0;letter-spacing:.04em}
  .dcs-status{color:#7a9}
  .dcs-row{display:flex;align-items:center;justify-content:space-between;margin:18px 0;gap:12px}
  .dcs-label{color:#bcd}
  .dcs-seg{display:flex;border:1px solid rgba(120,220,140,.4);border-radius:6px;overflow:hidden}
  .dcs-seg button{font:inherit;color:#9fe6a0;background:transparent;border:0;padding:8px 16px;cursor:pointer}
  .dcs-seg button.on{background:rgba(120,220,140,.22)}
  `
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s)
}
