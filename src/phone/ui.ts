import type { Settings, Lang, WeatherMode } from '../settings'
import { UI } from '../i18n'

export interface PhoneHandlers {
  onLanguage: (lang: Lang) => void
  onDialogue: (on: boolean) => void
  onWeather: (mode: WeatherMode) => void
}

export function mountPhoneUi(initial: Settings, h: PhoneHandlers): void {
  const app = document.querySelector<HTMLDivElement>('#app')!
  const t = UI[initial.language] // スマホUIも選択言語に追従
  app.innerHTML = `
    <div class="dcs-root">
      <header class="dcs-head">
        <h1 class="dcs-title">${t.title}</h1>
        <p class="dcs-status">${t.status}</p>
      </header>
      <div class="dcs-card">
        <div class="dcs-row">
          <span class="dcs-label">${t.language}</span>
          <div class="dcs-seg" id="dcs-lang">
            <button data-v="ja">日本語</button><button data-v="en">English</button>
          </div>
        </div>
        <div class="dcs-row">
          <span class="dcs-label">${t.dialogue}</span>
          <div class="dcs-seg" id="dcs-dlg">
            <button data-v="on">ON</button><button data-v="off">OFF</button>
          </div>
        </div>
        <div class="dcs-row">
          <span class="dcs-label">${t.weather}</span>
          <div class="dcs-seg" id="dcs-wx">
            <button data-v="auto">${t.weatherAuto}</button><button data-v="day">${t.weatherDay}</button><button data-v="night">${t.weatherNight}</button>
          </div>
        </div>
      </div>
    </div>`
  injectStyles()
  const langSeg = app.querySelector<HTMLDivElement>('#dcs-lang')!
  const dlgSeg = app.querySelector<HTMLDivElement>('#dcs-dlg')!
  const wxSeg = app.querySelector<HTMLDivElement>('#dcs-wx')!
  const mark = (seg: HTMLDivElement, v: string) =>
    seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === v))
  mark(langSeg, initial.language)
  mark(dlgSeg, initial.dialogue ? 'on' : 'off')
  mark(wxSeg, initial.weather)
  langSeg.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button'); if (!b) return
    const v = b.dataset.v as Lang; mark(langSeg, v); h.onLanguage(v)
  })
  dlgSeg.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button'); if (!b) return
    const on = b.dataset.v === 'on'; mark(dlgSeg, on ? 'on' : 'off'); h.onDialogue(on)
  })
  wxSeg.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button'); if (!b) return
    const v = b.dataset.v as WeatherMode; mark(wxSeg, v); h.onWeather(v)
  })
}

// Even Hub のデザインシステム（公式カラートークン / タイポ）に準拠。
// グラス緑(#3CFA44)は phone-side では使わない。アクセントはブランドイエロー #FEF991。
// 角丸カード＋柔らかい影＋iOS風セグメント（トラック＋アクセントのピル）で程よい立体感。
function injectStyles() {
  if (document.getElementById('dcs-style')) return // 再描画時に重複注入しない
  const css = `
  :root{
    --color-text:#232323; --color-text-dim:#7B7B7B; --color-bg:#F5F5F7;
    --color-surface:#FFFFFF; --color-track:rgba(35,35,35,0.06); --color-accent:#FEF991;
    --card-shadow:0 1px 3px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.04);
    --card-border:1px solid rgba(0,0,0,0.04);
    color-scheme: light dark;
  }
  @media (prefers-color-scheme: dark){
    :root{
      --color-text:#FFFFFF; --color-text-dim:#8A8A8A; --color-bg:#0E0E0E;
      --color-surface:#1C1C1E; --color-track:rgba(255,255,255,0.10); --color-accent:#FEF991;
      --card-shadow:none; --card-border:1px solid rgba(255,255,255,0.07);
    }
  }
  html,body{margin:0;height:100%;background:var(--color-bg);color:var(--color-text);
    font:400 16px/1.5 'Noto Sans JP','Source Han Sans',-apple-system,system-ui,'Hiragino Kaku Gothic ProN',sans-serif;
    letter-spacing:-0.01em; -webkit-text-size-adjust:100%; touch-action:manipulation;}
  #app{display:block;height:100%}
  .dcs-root{max-width:560px;margin:0 auto;padding:36px 20px;box-sizing:border-box}
  .dcs-head{padding:0 4px;margin-bottom:24px}
  .dcs-title{margin:0 0 6px;font-size:26px;font-weight:700;letter-spacing:-0.02em;line-height:1.2}
  .dcs-status{margin:0;font-size:14px;color:var(--color-text-dim)}
  /* 角丸カード（柔らかい影/枠で程よい立体感） */
  .dcs-card{background:var(--color-surface);border-radius:18px;padding:0 18px;
    box-shadow:var(--card-shadow);border:var(--card-border)}
  .dcs-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px}
  .dcs-row + .dcs-row{border-top:1px solid var(--color-track)}
  .dcs-label{font-size:16px;font-weight:500}
  /* iOS風セグメント: トラック＋選択ピル */
  .dcs-seg{display:inline-flex;background:var(--color-track);border-radius:11px;padding:3px}
  .dcs-seg button{font:inherit;font-size:15px;color:var(--color-text);background:transparent;border:0;
    padding:7px 16px;border-radius:9px;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s}
  .dcs-seg button.on{background:var(--color-accent);color:#232323;font-weight:600;
    box-shadow:0 1px 2px rgba(0,0,0,0.12)}
  `
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s)
}
