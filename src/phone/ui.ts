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
      <p class="dcs-status">The date is showing on your glasses.</p>
      <section class="dcs-card">
        <div class="dcs-row">
          <span class="dcs-label">Language</span>
          <div class="dcs-seg" id="dcs-lang">
            <button data-v="ja">日本語</button><button data-v="en">English</button>
          </div>
        </div>
        <div class="dcs-sep"></div>
        <div class="dcs-row">
          <span class="dcs-label">Dialogue</span>
          <div class="dcs-seg" id="dcs-dlg">
            <button data-v="on">ON</button><button data-v="off">OFF</button>
          </div>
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

// Even Hub のデザインシステム（公式カラートークン / タイポ）に準拠。
// グラス緑(#3CFA44)は phone-side では使わない。アクセントはブランドイエロー #FEF991 のみ。
function injectStyles() {
  const css = `
  :root{
    --color-text:#232323; --color-text-dim:#7B7B7B; --color-bg:#FFFFFF;
    --color-surface:#EEEEEE; --color-input-bg:rgba(35,35,35,0.08); --color-accent:#FEF991;
    color-scheme: light dark;
  }
  @media (prefers-color-scheme: dark){
    :root{
      --color-text:#FFFFFF; --color-text-dim:#8A8A8A; --color-bg:#111111;
      --color-surface:#1A1A1A; --color-input-bg:rgba(255,255,255,0.08); --color-accent:#FEF991;
    }
  }
  html,body{margin:0;height:100%;background:var(--color-bg);color:var(--color-text);
    font:400 16px/1.5 'FK Grotesk Neue','Source Han Sans',-apple-system,system-ui,'Hiragino Kaku Gothic ProN',sans-serif;
    letter-spacing:-0.01em; -webkit-text-size-adjust:100%; touch-action:manipulation;}
  #app{display:block;height:100%}
  .dcs-root{max-width:640px;margin:0 auto;padding:20px;box-sizing:border-box}
  .dcs-title{margin:8px 0 4px;font-size:24px;font-weight:600;letter-spacing:-0.02em}
  .dcs-status{margin:0 0 24px;font-size:13px;color:var(--color-text-dim)}
  .dcs-card{background:var(--color-surface);border-radius:14px;padding:4px 16px}
  .dcs-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px}
  .dcs-sep{height:1px;background:var(--color-input-bg)}
  .dcs-label{font-size:16px}
  .dcs-seg{display:flex;background:var(--color-input-bg);border-radius:10px;padding:3px}
  .dcs-seg button{font:inherit;font-size:15px;color:var(--color-text);background:transparent;border:0;
    padding:7px 16px;border-radius:8px;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .dcs-seg button.on{background:var(--color-accent);color:#232323;font-weight:600}
  `
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s)
}
