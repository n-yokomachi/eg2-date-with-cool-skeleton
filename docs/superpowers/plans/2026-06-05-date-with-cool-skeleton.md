# Date with a Cool Skeleton 実装プラン

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** メガネ越しの相手と勝手にデートモードが始まる、UNDERTALE パピルス風デート HUD のジョークアプリ（表示専用）を Even G2 上に実装する。

**Architecture:** 1つの Even Hub WebView アプリ。スマホ側 WebView 画面で設定（言語・セリフ ON/OFF）、グラス側に SDK のテキスト/画像コンテナでデート HUD を描画。設定は localStorage 永続化、変更で HUD 即再描画。ロジックは純関数に切り出して vitest で TDD、見た目はエミュレータのスクショで検証。

**Tech Stack:** Vite + TypeScript, `@evenrealities/even_hub_sdk`, evenhub-cli/simulator, vitest（ロジックテスト）, Python+Pillow（グレースケール PNG アセット生成）。

---

## ファイル構成

```
src/
  settings.ts        設定モデル / country→既定言語 / parse・serialize（純関数）
  settings.test.ts
  i18n.ts            ja/en 文字列・曜日・isNight（純関数）
  i18n.test.ts
  dialogue.ts        コメント循環（重複回避）純関数
  dialogue.test.ts
  storage.ts         bridge.get/setLocalStorage の薄いラッパ（設定の load/save）
  glasses/
    layout.ts        HUD コンテナ定義（位置・ID）＋ MAIN_PAYLOAD
    assets.ts        PNG を fetch→updateImageRawData で送る（フレーム管理）
    hud.ts           起動シーケンス / ラベル・曜日・吹き出し・下部枠の描画
    anim.ts          アニメループ（要素を1つずつ低レート更新＝スタッガー）
  phone/
    ui.ts            スマホ側 設定 WebView（言語セレクタ・セリフトグル・即反映）
  main.ts            起動・配線（設定読込→HUD起動→アニメ→phone UI）
public/
  assets/            生成した PNG（bar_*.png, radar_*.png, pop_*.png, crime_*.png, sun.png, moon.png, egg.png）
scripts/
  gen_assets.py      Pillow でグレースケール PNG を生成
```

---

## Task 1: テストランナー(vitest)導入

**Files:**
- Modify: `package.json`
- Create: `src/smoke.test.ts`

- [ ] **Step 1: vitest を devDependency に追加**

Run: `npm i -D vitest`
Expected: `vitest` が devDependencies に入る。

- [ ] **Step 2: test スクリプトを追加**

`package.json` の `scripts` に追記：
```json
"test": "vitest run"
```

- [ ] **Step 3: スモークテストを書く**

`src/smoke.test.ts`:
```ts
import { test, expect } from 'vitest'
test('vitest works', () => { expect(1 + 1).toBe(2) })
```

- [ ] **Step 4: 実行して通る**

Run: `npx vitest run`
Expected: 1 passed.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json src/smoke.test.ts
git commit -m "chore: vitest を導入(ロジックTDD用)"
```

---

## Task 2: settings.ts（設定モデル・country→既定言語）TDD

**Files:**
- Create: `src/settings.ts`, `src/settings.test.ts`

- [ ] **Step 1: 失敗するテストを書く**

`src/settings.test.ts`:
```ts
import { test, expect } from 'vitest'
import { defaultLanguageFromCountry, parseSettings, serializeSettings, DEFAULT_SETTINGS } from './settings'

test('JP系の country は ja', () => {
  expect(defaultLanguageFromCountry('JP')).toBe('ja')
  expect(defaultLanguageFromCountry('Japan')).toBe('ja')
  expect(defaultLanguageFromCountry('日本')).toBe('ja')
})
test('それ以外は en', () => {
  expect(defaultLanguageFromCountry('US')).toBe('en')
  expect(defaultLanguageFromCountry('')).toBe('en')
  expect(defaultLanguageFromCountry(undefined)).toBe('en')
})
test('parse/serialize の往復', () => {
  const s = { language: 'ja' as const, dialogue: false }
  expect(parseSettings(serializeSettings(s), DEFAULT_SETTINGS)).toEqual(s)
})
test('壊れた入力は fallback', () => {
  expect(parseSettings('not json', DEFAULT_SETTINGS)).toEqual(DEFAULT_SETTINGS)
  expect(parseSettings('', DEFAULT_SETTINGS)).toEqual(DEFAULT_SETTINGS)
  expect(parseSettings('{"language":"xx"}', DEFAULT_SETTINGS).language).toBe(DEFAULT_SETTINGS.language)
})
```

- [ ] **Step 2: 実行して失敗を確認**

Run: `npx vitest run src/settings.test.ts`
Expected: FAIL（モジュール未定義）。

- [ ] **Step 3: 実装**

`src/settings.ts`:
```ts
export type Lang = 'ja' | 'en'
export interface Settings { language: Lang; dialogue: boolean }
export const DEFAULT_SETTINGS: Settings = { language: 'en', dialogue: true }

export function defaultLanguageFromCountry(country: string | null | undefined): Lang {
  const c = (country ?? '').trim().toUpperCase()
  return (c === 'JP' || c === 'JAPAN' || c === '日本'.toUpperCase()) ? 'ja' : 'en'
}

export function parseSettings(raw: string | null | undefined, fallback: Settings): Settings {
  if (!raw) return fallback
  try {
    const o = JSON.parse(raw) as Partial<Settings>
    const language: Lang = o.language === 'ja' ? 'ja' : o.language === 'en' ? 'en' : fallback.language
    const dialogue = typeof o.dialogue === 'boolean' ? o.dialogue : fallback.dialogue
    return { language, dialogue }
  } catch {
    return fallback
  }
}

export function serializeSettings(s: Settings): string {
  return JSON.stringify(s)
}
```

- [ ] **Step 4: 実行して通る**

Run: `npx vitest run src/settings.test.ts`
Expected: PASS。

- [ ] **Step 5: Commit**

```bash
git add src/settings.ts src/settings.test.ts
git commit -m "feat: 設定モデルと country→既定言語(TDD)"
```

---

## Task 3: i18n.ts（文字列・曜日・isNight）TDD

**Files:**
- Create: `src/i18n.ts`, `src/i18n.test.ts`

- [ ] **Step 1: 失敗するテスト**

`src/i18n.test.ts`:
```ts
import { test, expect } from 'vitest'
import { STRINGS, dayLabel, isNight } from './i18n'

test('ラベルが両言語にある', () => {
  expect(STRINGS.en.reelItIn).toBe('REEL IT IN!')
  expect(STRINGS.ja.reelItIn).toBe('つりあげろ！')
  expect(STRINGS.en.population).toBe('POPULATION')
  expect(STRINGS.ja.crime).toBe('はんざいりつ')
})
test('曜日ラベル(0=日)', () => {
  const sun = new Date(2026, 5, 7) // 2026-06-07 is Sunday
  expect(dayLabel('en', sun)).toBe('SUN')
  expect(dayLabel('ja', sun)).toBe('日')
})
test('コメントプールは10本以上', () => {
  expect(STRINGS.en.comments.length).toBeGreaterThanOrEqual(10)
  expect(STRINGS.ja.comments.length).toBeGreaterThanOrEqual(10)
})
test('isNight: 18時以降と6時前は夜', () => {
  expect(isNight(new Date(2026, 0, 1, 20))).toBe(true)
  expect(isNight(new Date(2026, 0, 1, 3))).toBe(true)
  expect(isNight(new Date(2026, 0, 1, 12))).toBe(false)
})
```

- [ ] **Step 2: 失敗確認** — Run: `npx vitest run src/i18n.test.ts` → FAIL。

- [ ] **Step 3: 実装**

`src/i18n.ts`:
```ts
import type { Lang } from './settings'

export interface Strings {
  reelItIn: string
  population: string
  egg: string
  crime: string
  dayNames: string[]  // index = Date.getDay() (0=Sun .. 6=Sat)
  intro: string[]     // 下部テキスト枠の導入文
  comments: string[]  // 吹き出しのコメントプール（パピルス風オリジナル）
}

export const STRINGS: Record<Lang, Strings> = {
  en: {
    reelItIn: 'REEL IT IN!',
    population: 'POPULATION',
    egg: 'EGG',
    crime: 'CRIME',
    dayNames: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
    intro: ['* DATING START!', '* HERE WE ARE!! ON OUR DATE!!'],
    comments: [
      'HERE WE ARE!! ON OUR DATE!!',
      'NYEH HEH HEH!! WHAT A FINE DATE!',
      'YOUR TENSION IS RISING!!',
      'IS THIS WHAT HANGING OUT FEELS LIKE?!',
      'THE GREAT PAPYRUS APPROVES OF THIS DATE!',
      'WOWIE!! YOU LOOK AT ME SO MUCH!',
      'DO NOT WORRY, I AM A GREAT DATE.',
      'THE CRIME RATE IS RISING. HOW ROMANTIC!',
      'THE POPULATION GRAPH IS... GOING WELL!',
      'A DATE REQUIRES MAXIMUM COOLNESS. I HAVE IT.',
      'NYEH HEH HEH HEH HEH!',
      'THIS IS GOING BETTER THAN EXPECTED!!',
    ],
  },
  ja: {
    reelItIn: 'つりあげろ！',
    population: 'じんこう',
    egg: 'EGG',
    crime: 'はんざいりつ',
    dayNames: ['日', '月', '火', '水', '木', '金', '土'],
    intro: ['＊ DATING START!', '＊ きさまとデートするぞッ！'],
    comments: [
      'きさまとデートするぞッ！',
      'フハハ！ なんといいデートだ！',
      'テンションが あがってきたな！',
      'これが「デート」というやつか！',
      'この グレートなパピルスが みとめるデートだ！',
      'ワーオ！ よく わたしを見ているな！',
      'あんしんしろ、わたしは デートが うまい。',
      'はんざいりつが あがってきた。ロマンチックだ！',
      'じんこうグラフも… いいかんじだ！',
      'デートには さいこうのクールさが ひつようだ。わたしにはある。',
      'フハハハハハ！',
      'よそうより うまく いっているぞッ！',
    ],
  },
}

export function dayLabel(lang: Lang, date: Date): string {
  return STRINGS[lang].dayNames[date.getDay()]
}

export function isNight(date: Date): boolean {
  const h = date.getHours()
  return h < 6 || h >= 18
}
```

- [ ] **Step 4: 通る** — Run: `npx vitest run src/i18n.test.ts` → PASS。

- [ ] **Step 5: Commit**

```bash
git add src/i18n.ts src/i18n.test.ts
git commit -m "feat: i18n(ja/en)文字列・曜日・isNight(TDD)"
```

---

## Task 4: dialogue.ts（コメント循環・連続重複回避）TDD

**Files:**
- Create: `src/dialogue.ts`, `src/dialogue.test.ts`

- [ ] **Step 1: 失敗するテスト**

`src/dialogue.test.ts`:
```ts
import { test, expect } from 'vitest'
import { nextIndex } from './dialogue'

test('直前と同じindexは返さない', () => {
  // rand=0 のとき prev をスキップする
  for (let prev = 0; prev < 5; prev++) {
    const i = nextIndex(5, prev, () => 0)
    expect(i).not.toBe(prev)
    expect(i).toBeGreaterThanOrEqual(0)
    expect(i).toBeLessThan(5)
  }
})
test('len<=1 は 0', () => {
  expect(nextIndex(1, 0, () => 0.9)).toBe(0)
  expect(nextIndex(0, 0, () => 0.9)).toBe(0)
})
test('rand 上端でも範囲内', () => {
  const i = nextIndex(5, 2, () => 0.999999)
  expect(i).toBeGreaterThanOrEqual(0)
  expect(i).toBeLessThan(5)
  expect(i).not.toBe(2)
})
```

- [ ] **Step 2: 失敗確認** — `npx vitest run src/dialogue.test.ts` → FAIL。

- [ ] **Step 3: 実装**

`src/dialogue.ts`:
```ts
// 直前の index を避けてランダムに次を選ぶ（連続重複しない）。
export function nextIndex(len: number, prev: number, rand: () => number): number {
  if (len <= 1) return 0
  let i = Math.floor(rand() * (len - 1)) // 0..len-2
  if (i >= prev) i += 1                  // prev を1つ飛ばす → 0..len-1, prev以外
  return i
}
```

- [ ] **Step 4: 通る** — `npx vitest run src/dialogue.test.ts` → PASS。

- [ ] **Step 5: Commit**

```bash
git add src/dialogue.ts src/dialogue.test.ts
git commit -m "feat: コメント循環(連続重複回避)(TDD)"
```

---

## Task 5: グレースケール PNG アセット生成スクリプト

**Files:**
- Create: `scripts/gen_assets.py`
- Create: `public/assets/*.png`（スクリプト出力）

- [ ] **Step 1: 生成スクリプトを書く**

`scripts/gen_assets.py`（Pillow。緑単色化はしない＝白系グレースケールで描き、実機/シミュ側で緑表示される）:
```python
#!/usr/bin/env python3
"""Date with a Cool Skeleton 用のグレースケール PNG を生成する。
白(255)=点灯, 黒(0)=透明相当。各メーターは数フレームのアニメ用に複数枚出す。"""
import math, os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets')
os.makedirs(OUT, exist_ok=True)
W = lambda im: im.save(os.path.join(OUT, im.filename))

def new(w, h):
    im = Image.new('L', (w, h), 0)
    return im, ImageDraw.Draw(im)

# --- REEL IT IN! バー: 枠＋増減するフィル (8 frames) ---
for i in range(8):
    im, d = new(160, 16)
    d.rectangle([0, 0, 159, 15], outline=255)
    fill = int(20 + 120 * (0.5 + 0.5 * math.sin(i / 8 * 2 * math.pi)))  # 揺れる
    d.rectangle([2, 2, 2 + fill, 13], fill=200)
    im.filename = f'bar_{i}.png'; W(im)

# --- レーダー: 円＋回転する掃引ウェッジ (8 frames) ---
for i in range(8):
    im, d = new(68, 68)
    d.ellipse([2, 2, 65, 65], outline=255)
    d.line([34, 34, 34, 2], fill=120)  # 十字
    d.line([34, 34, 65, 34], fill=120)
    a = i / 8 * 360
    d.pieslice([2, 2, 65, 65], a, a + 45, fill=180)
    d.ellipse([2, 2, 65, 65], outline=255)
    im.filename = f'radar_{i}.png'; W(im)

# --- POPULATION 折れ線: 枠内をスクロールする波 (6 frames) ---
for i in range(6):
    im, d = new(120, 70)
    d.rectangle([0, 0, 119, 69], outline=255)
    pts = []
    for x in range(4, 116, 8):
        y = 35 + int(22 * math.sin((x + i * 14) / 18.0))
        pts.append((x, y))
    d.line(pts, fill=220, width=2)
    im.filename = f'pop_{i}.png'; W(im)

# --- CRIME ヒートマップ: 4つの拡散ブロブが脈動 (6 frames) ---
def blob(d, cx, cy, r, peak):
    for rr in range(r, 0, -1):
        v = int(peak * (rr / r))
        d.ellipse([cx - (r - rr), cy - (r - rr), cx + (r - rr), cy + (r - rr)], outline=max(v, 0))
for i in range(6):
    im, d = new(80, 60)
    d.rectangle([0, 0, 79, 59], outline=255)
    ph = 0.5 + 0.5 * math.sin(i / 6 * 2 * math.pi)
    blob(d, 26, 20, 12, int(80 + 120 * ph))
    blob(d, 56, 18, 10, int(120 + 100 * (1 - ph)))
    blob(d, 30, 44, 9,  int(100 + 100 * ph))
    blob(d, 58, 42, 13, int(140 + 110 * (1 - ph)))
    im.filename = f'crime_{i}.png'; W(im)

# --- 天気アイコン: 太陽 / 三日月 (静止) ---
im, d = new(34, 34)
d.ellipse([10, 10, 24, 24], fill=230)
for a in range(0, 360, 45):
    x = 17 + int(15 * math.cos(math.radians(a))); y = 17 + int(15 * math.sin(math.radians(a)))
    d.line([17, 17, x, y], fill=230, width=2)
im.filename = 'sun.png'; W(im)

im, d = new(34, 34)
d.ellipse([6, 4, 30, 28], fill=230)
d.ellipse([12, 2, 34, 26], fill=0)  # 欠けで三日月
im.filename = 'moon.png'; W(im)

# --- EGG ドット (静止・小) ---
im, d = new(20, 20)
d.ellipse([6, 6, 14, 14], fill=230)
im.filename = 'egg.png'; W(im)

print('assets generated in', os.path.abspath(OUT))
```

- [ ] **Step 2: 生成して画像を確認**

Run: `python3 scripts/gen_assets.py && ls public/assets`
Expected: `bar_0..7.png radar_0..7.png pop_0..5.png crime_0..5.png sun.png moon.png egg.png` が出力される。各 PNG を目視（macOS なら `open public/assets/radar_0.png`）して形が破綻していないか確認。

- [ ] **Step 3: Commit**

```bash
git add scripts/gen_assets.py public/assets
git commit -m "assets: HUD用グレースケールPNGと生成スクリプト"
```

---

## Task 6: glasses/layout.ts（HUD コンテナ定義）

**Files:**
- Create: `src/glasses/layout.ts`

> 位置は 576×288 の初期値。Task 8 でエミュレータ確認して微調整する。画像コンテナは ≤288×144。イベントキャプチャは下部枠のみ。

- [ ] **Step 1: コンテナ定義を書く**

`src/glasses/layout.ts`:
```ts
import {
  TextContainerProperty,
  ImageContainerProperty,
} from '@evenrealities/even_hub_sdk'

// テキスト（id: 1..7）
export const reelLabel = new TextContainerProperty({ xPosition: 6, yPosition: 4, width: 220, height: 28, borderWidth: 0, paddingLength: 0, containerID: 1, containerName: 'reel', isEventCapture: 0, content: '' })
export const dayLabelC = new TextContainerProperty({ xPosition: 250, yPosition: 6, width: 120, height: 28, borderWidth: 0, paddingLength: 0, containerID: 2, containerName: 'day', isEventCapture: 0, content: '' })
export const popLabel = new TextContainerProperty({ xPosition: 6, yPosition: 60, width: 180, height: 28, borderWidth: 0, paddingLength: 0, containerID: 3, containerName: 'pop', isEventCapture: 0, content: '' })
export const eggLabel = new TextContainerProperty({ xPosition: 36, yPosition: 176, width: 90, height: 28, borderWidth: 0, paddingLength: 0, containerID: 4, containerName: 'egg', isEventCapture: 0, content: '' })
export const crimeLabel = new TextContainerProperty({ xPosition: 372, yPosition: 172, width: 110, height: 28, borderWidth: 0, paddingLength: 0, containerID: 5, containerName: 'crime', isEventCapture: 0, content: '' })
export const bubble = new TextContainerProperty({ xPosition: 360, yPosition: 70, width: 208, height: 92, borderWidth: 1, borderColor: 15, borderRadius: 0, paddingLength: 6, containerID: 6, containerName: 'bubble', isEventCapture: 0, content: '' })
// 下部テキスト枠（導入/ナレーション）— イベントキャプチャはここだけ（退出用）
export const bottomBox = new TextContainerProperty({ xPosition: 6, yPosition: 232, width: 564, height: 52, borderWidth: 1, borderColor: 15, borderRadius: 0, paddingLength: 6, containerID: 7, containerName: 'bottom', isEventCapture: 1, content: '' })

// 画像（id: 11..16）
export const barImg = new ImageContainerProperty({ xPosition: 10, yPosition: 34, width: 160, height: 16, containerID: 11, containerName: 'bar' })
export const weatherImg = new ImageContainerProperty({ xPosition: 214, yPosition: 4, width: 34, height: 34, containerID: 12, containerName: 'weather' })
export const radarImg = new ImageContainerProperty({ xPosition: 500, yPosition: 4, width: 68, height: 68, containerID: 13, containerName: 'radar' })
export const popImg = new ImageContainerProperty({ xPosition: 10, yPosition: 90, width: 120, height: 70, containerID: 14, containerName: 'popimg' })
export const crimeImg = new ImageContainerProperty({ xPosition: 488, yPosition: 168, width: 80, height: 60, containerID: 15, containerName: 'crimeimg' })
export const eggImg = new ImageContainerProperty({ xPosition: 40, yPosition: 204, width: 20, height: 20, containerID: 16, containerName: 'eggimg' })

export const MAIN_PAYLOAD = {
  containerTotalNum: 13,
  textObject: [reelLabel, dayLabelC, popLabel, eggLabel, crimeLabel, bubble, bottomBox],
  imageObject: [barImg, weatherImg, radarImg, popImg, crimeImg, eggImg],
}
```

- [ ] **Step 2: 型チェック**

Run: `npx tsc --noEmit`
Expected: エラーなし。

- [ ] **Step 3: Commit**

```bash
git add src/glasses/layout.ts
git commit -m "feat: グラスHUDのコンテナ定義(レイアウト初期値)"
```

---

## Task 7: storage.ts と assets.ts（I/O ラッパ）

**Files:**
- Create: `src/storage.ts`, `src/glasses/assets.ts`

- [ ] **Step 1: storage.ts**

```ts
import type { Settings } from './settings'
import { DEFAULT_SETTINGS, defaultLanguageFromCountry, parseSettings, serializeSettings } from './settings'

type Bridge = {
  getLocalStorage(k: string): Promise<string>
  setLocalStorage(k: string, v: string): Promise<boolean>
  getUserInfo(): Promise<{ country: string }>
}
const KEY = 'dcs.settings.v1'

export async function loadSettings(bridge: Bridge): Promise<Settings> {
  let fallback = DEFAULT_SETTINGS
  try {
    const u = await bridge.getUserInfo()
    fallback = { ...DEFAULT_SETTINGS, language: defaultLanguageFromCountry(u?.country) }
  } catch { /* keep default */ }
  try {
    const raw = await bridge.getLocalStorage(KEY)
    return parseSettings(raw, fallback)
  } catch {
    return fallback
  }
}

export async function saveSettings(bridge: Bridge, s: Settings): Promise<void> {
  try { await bridge.setLocalStorage(KEY, serializeSettings(s)) } catch { /* best-effort */ }
}
```

- [ ] **Step 2: assets.ts（PNG送信＋フレーム管理）**

```ts
import { ImageRawDataUpdate } from '@evenrealities/even_hub_sdk'

type Bridge = { updateImageRawData(u: ImageRawDataUpdate): Promise<unknown> }

const cache = new Map<string, ArrayBuffer>()
async function loadPng(name: string): Promise<ArrayBuffer> {
  const hit = cache.get(name)
  if (hit) return hit
  const r = await fetch(`assets/${name}`) // 相対パス（パッケージ配信対応）
  const buf = await r.arrayBuffer()
  cache.set(name, buf)
  return buf
}

// 指定コンテナへ PNG を送る。失敗は握りつぶす（postMessage 失敗で落とさない）。
export async function sendImage(bridge: Bridge, containerID: number, containerName: string, pngName: string): Promise<void> {
  try {
    const buf = await loadPng(pngName)
    await bridge.updateImageRawData(new ImageRawDataUpdate({ containerID, containerName, imageData: buf }))
  } catch { /* best-effort */ }
}
```

- [ ] **Step 3: 型チェック** — Run: `npx tsc --noEmit` → エラーなし。

- [ ] **Step 4: Commit**

```bash
git add src/storage.ts src/glasses/assets.ts
git commit -m "feat: 設定の永続化と画像送信ラッパ"
```

---

## Task 8: glasses/hud.ts（起動シーケンス・描画）＋ エミュ確認

**Files:**
- Create: `src/glasses/hud.ts`
- Modify: `src/main.ts`（暫定配線。Task 11 で本配線）

> このタスクは「テキスト要素＋静止画像が正しい位置に出る」「起動時に下部枠へ導入文がタイプ表示される」をエミュレータで確認するのが目的。

- [ ] **Step 1: hud.ts を書く**

```ts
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
```

- [ ] **Step 2: main.ts を暫定配線**

`src/main.ts`（既存の内容を置換）:
```ts
import { waitForEvenAppBridge } from '@evenrealities/even_hub_sdk'
import { startHud, setBubble } from './glasses/hud'
import { DEFAULT_SETTINGS } from './settings'

window.addEventListener('error', (e) => e.preventDefault())
window.addEventListener('unhandledrejection', (e) => e.preventDefault())

const bridge = await waitForEvenAppBridge()
await startHud(bridge as any, DEFAULT_SETTINGS) // 暫定: en・既定。Task 11 で設定読込に差し替え
setBubble(bridge as any, STRINGS_EN_FIRST_COMMENT())
function STRINGS_EN_FIRST_COMMENT() { return 'HERE WE ARE!! ON OUR DATE!!' }
```

- [ ] **Step 3: ビルド** — Run: `npm run build` → 成功。

- [ ] **Step 4: エミュレータで確認**

```bash
pkill -f evenhub-simulator 2>/dev/null; sleep 1
npx vite preview --host --port 5180 >/tmp/p.log 2>&1 &
sleep 4
node node_modules/@evenrealities/evenhub-simulator/bin/index.js "http://localhost:5180/" --automation-port 9898 >/tmp/s.log 2>&1 &
sleep 9
curl -s http://127.0.0.1:9898/api/screenshot/glasses -o /tmp/hud.png
```
`/tmp/hud.png` を確認し、各ラベル/画像/吹き出し/下部枠の**位置が崩れていないか**、起動時に下部枠へ導入文が出るかを目視。崩れていれば `layout.ts` の座標を調整して再ビルド・再確認（このループを許容）。中央が空いて要素が周辺に寄っているか確認。

- [ ] **Step 5: Commit**

```bash
git add src/glasses/hud.ts src/main.ts
git commit -m "feat: HUD描画と起動シーケンス(下部枠タイプ表示)+エミュ確認"
```

---

## Task 9: glasses/anim.ts（スタッガー・アニメループ）＋ エミュ確認

**Files:**
- Create: `src/glasses/anim.ts`

- [ ] **Step 1: anim.ts を書く**

```ts
import { sendImage } from './assets'

type Bridge = Parameters<typeof sendImage>[0]

// 動かす要素のフレーム定義（egg・曜日は含めない＝静止）
const FRAMES = [
  { id: 11, name: 'bar', count: 8, file: (i: number) => `bar_${i}.png` },
  { id: 13, name: 'radar', count: 8, file: (i: number) => `radar_${i}.png` },
  { id: 14, name: 'popimg', count: 6, file: (i: number) => `pop_${i}.png` },
  { id: 15, name: 'crimeimg', count: 6, file: (i: number) => `crime_${i}.png` },
]

let timer: ReturnType<typeof setInterval> | null = null

// 1 tick で1要素だけ更新（ラウンドロビン＝BLE輻輳回避）。TICK は実機で調整。
export function startAnim(bridge: Bridge, tickMs = 300): void {
  stopAnim()
  const phase = FRAMES.map(() => 0)
  let cur = 0
  timer = setInterval(() => {
    const f = FRAMES[cur]
    phase[cur] = (phase[cur] + 1) % f.count
    void sendImage(bridge, f.id, f.name, f.file(phase[cur]))
    cur = (cur + 1) % FRAMES.length
  }, tickMs)
}
export function stopAnim(): void {
  if (timer) { clearInterval(timer); timer = null }
}
```

- [ ] **Step 2: main.ts に暫定でアニメ起動を追加**

`src/main.ts` の末尾に：
```ts
import { startAnim } from './glasses/anim'
startAnim(bridge as any, 300)
```

- [ ] **Step 3: ビルド＆エミュ確認**

Run: `npm run build` → 成功。Task 8 と同手順でエミュ起動し、数秒おきにスクショを2枚（数秒間隔）取り、レーダー/バー/折れ線/ヒートマップの**フレームが変化している**こと、egg・曜日が**静止**していることを確認。
```bash
curl -s http://127.0.0.1:9898/api/screenshot/glasses -o /tmp/a1.png; sleep 3
curl -s http://127.0.0.1:9898/api/screenshot/glasses -o /tmp/a2.png
```
（注：BLE 遅延はエミュでは出ない。実機での体感調整は Task 12 で。）

- [ ] **Step 4: Commit**

```bash
git add src/glasses/anim.ts src/main.ts
git commit -m "feat: HUDアニメ(要素スタッガー更新)+エミュ確認"
```

---

## Task 10: phone/ui.ts（スマホ設定画面）

**Files:**
- Create: `src/phone/ui.ts`

- [ ] **Step 1: ui.ts を書く**

```ts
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
```

- [ ] **Step 2: 型チェック** — `npx tsc --noEmit` → エラーなし。

- [ ] **Step 3: Commit**

```bash
git add src/phone/ui.ts
git commit -m "feat: スマホ設定画面(言語/セリフのセグメント)"
```

---

## Task 11: main.ts 本配線（設定読込→HUD→セリフ自動→phone連動）

**Files:**
- Modify: `src/main.ts`（全置換）

- [ ] **Step 1: main.ts を書く**

```ts
import { waitForEvenAppBridge, OsEventTypeList } from '@evenrealities/even_hub_sdk'
import { loadSettings, saveSettings } from './storage'
import { startHud, setBubble, delay } from './glasses/hud'
import { startAnim, stopAnim } from './glasses/anim'
import { mountPhoneUi } from './phone/ui'
import { STRINGS } from './i18n'
import { nextIndex } from './dialogue'
import type { Settings, Lang } from './settings'

window.addEventListener('error', (e) => e.preventDefault())
window.addEventListener('unhandledrejection', (e) => e.preventDefault())

const bridge = await waitForEvenAppBridge()
let settings: Settings = await loadSettings(bridge as any)

await startHud(bridge as any, settings)
startAnim(bridge as any, 300)

// ── セリフ自動表示（ON のとき一定間隔でランダム）──
let commentIdx = 0
let commentTimer: ReturnType<typeof setInterval> | null = null
function refreshComments() {
  if (commentTimer) { clearInterval(commentTimer); commentTimer = null }
  if (!settings.dialogue) { setBubble(bridge as any, ''); return }
  const pool = STRINGS[settings.language].comments
  const show = () => { commentIdx = nextIndex(pool.length, commentIdx, Math.random); setBubble(bridge as any, pool[commentIdx]) }
  show()
  commentTimer = setInterval(show, 7000)
}
refreshComments()

// ── スマホ設定画面（変更で即反映）──
mountPhoneUi(settings, {
  onLanguage: (lang: Lang) => { settings = { ...settings, language: lang }; void saveSettings(bridge as any, settings); void startHud(bridge as any, settings).then(() => { startAnim(bridge as any, 300); refreshComments() }) },
  onDialogue: (on: boolean) => { settings = { ...settings, dialogue: on }; void saveSettings(bridge as any, settings); refreshComments() },
})

// ── 退出（ダブルタップ）/ 早送り（タップ）。起動直後の終了イベントは無視 ──
const listenerStart = performance.now()
bridge.onEvenHubEvent((ev) => {
  if (!ev.sysEvent) return
  const t = ev.sysEvent.eventType ?? 0
  if (t === OsEventTypeList.DOUBLE_CLICK_EVENT) { stopAnim(); bridge.shutDownPageContainer(1) }
  else if (t === OsEventTypeList.SYSTEM_EXIT_EVENT || t === OsEventTypeList.ABNORMAL_EXIT_EVENT) {
    if (performance.now() - listenerStart < 3000) return
    stopAnim()
  } else if (t === OsEventTypeList.CLICK_EVENT) {
    if (settings.dialogue) { const pool = STRINGS[settings.language].comments; commentIdx = nextIndex(pool.length, commentIdx, Math.random); setBubble(bridge as any, pool[commentIdx]) }
  }
})

void delay
```

- [ ] **Step 2: 型チェック＆ビルド** — `npx tsc --noEmit && npm run build` → 成功。

- [ ] **Step 3: 全テスト** — `npx vitest run` → 全 PASS。

- [ ] **Step 4: エミュで通し確認**

エミュ起動（Task 8 手順）→ webview スクショ（`/api/screenshot/webview`）で設定画面、glasses スクショで HUD を確認。webview の言語/セリフ切替が glasses に反映されるかは webview をブラウザ操作できないため、`?lang=ja` 等の暫定確認 or 実機で確認（次タスク）。少なくとも起動時 glasses HUD と設定画面が両方出ることを確認。

- [ ] **Step 5: Commit**

```bash
git add src/main.ts
git commit -m "feat: 本配線(設定読込→HUD→セリフ自動→設定即反映→退出)"
```

---

## Task 12: 実機(beta)確認・調整 と パッケージ

**Files:**
- Modify: 必要に応じて `src/glasses/layout.ts`（位置）、`src/glasses/anim.ts`（tick/フレーム数）

- [ ] **Step 1: ビルド＆パック**

Run: `npm run build && npm run pack`
Expected: `eg2-date-with-cool-skeleton.ehpk` 生成。

- [ ] **Step 2: 実機 beta で確認**（hub.evenrealities.com にアップロード→beta→自分をテストユーザー）

確認項目：
- HUD レイアウトが崩れていないか（中央が空いて相手が見えるか）
- アニメの体感（カクつき/遅延）。重ければ `anim.ts` の `tickMs` を上げる・フレーム数を減らす・最悪一部を静止に。
- 言語デフォルトが country 由来になっているか、スマホ画面で ja/en・セリフ ON/OFF 切替が即反映されるか
- ダブルタップで終了するか

- [ ] **Step 3: 調整を反映してコミット**

```bash
git add -A
git commit -m "tune: 実機に合わせてHUD位置/アニメ調整"
```

- [ ] **Step 4: README 追記（必要なら）＆ push**

```bash
git push origin main
```

---

## セルフレビュー結果（spec 対応確認）

- コンセプト/中央クリア → Task 6 レイアウト（要素を周辺配置）。
- HUD 要素（REEL IT IN!/曜日/レーダー/POPULATION/EGG/CRIME/吹き出し/下部枠）→ Task 5(画像)・6(配置)・8(描画)。
- 描画方式 B（PNG）→ Task 5・7。
- アニメ（egg・曜日以外）→ Task 5（フレーム生成）・9（スタッガー更新）。
- 起動シーケンス＝下部枠タイプ表示 → Task 8 `typeIntro`。
- 曜日（実日付）・天気アイコン（太陽/三日月）→ Task 3・8。
- セリフ ON/OFF 自動・言語追従 → Task 4・11 `refreshComments`。
- スマホ設定（言語 country既定＋手動／セリフ）即反映 → Task 2・10・11。
- i18n → Task 3。
- 防御（preventDefault・起動直後終了無視）→ Task 8・11。
- 終了（ダブルタップ）→ Task 11。
- 実機 BLE 調整 → Task 12。

未カバーなし。プレースホルダなし（位置/フレーム数は初期値を明示し、実機調整はループとして明記）。型整合：`sendImage(bridge, id, name, file)`、`setBubble`/`setBottom`、`nextIndex(len, prev, rand)`、`Settings{language,dialogue}` を全タスクで一貫使用。
