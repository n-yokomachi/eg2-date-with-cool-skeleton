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

// ── 複数PNGを1枚に合成して送る（画像コンテナ上限4個に収めるため、隣接要素をまとめる）──
const imgCache = new Map<string, HTMLImageElement>()
function loadImg(name: string): Promise<HTMLImageElement> {
  const hit = imgCache.get(name)
  if (hit) return Promise.resolve(hit)
  return new Promise((resolve, reject) => {
    const el = new Image()
    el.onload = () => { imgCache.set(name, el); resolve(el) }
    el.onerror = reject
    el.src = `assets/${name}`
  })
}

export type CompositePart = { png: string; x: number; y: number }

// w×h のキャンバスに parts を相対座標で重ねて1枚のPNGとして containerID へ送る。
// パネルごとに同時呼び出しされるため、キャンバスは毎回ローカルに生成（共有するとレースで混線する）。
export async function sendComposite(
  bridge: Bridge, containerID: number, containerName: string, w: number, h: number, parts: CompositePart[],
): Promise<void> {
  try {
    const els = await Promise.all(parts.map((p) => loadImg(p.png)))
    const canvas = document.createElement('canvas')
    canvas.width = w; canvas.height = h
    const ctx = canvas.getContext('2d')!
    els.forEach((el, i) => ctx.drawImage(el, parts[i].x, parts[i].y))
    // 元PNGはグレースケール(黒背景)。drawImage だと黒が不透明になり、グラスは
    // アルファで点灯判定するため全点灯(緑一色)になる。→ 輝度をアルファに変換（黒=透明・白=点灯）。
    const id = ctx.getImageData(0, 0, w, h)
    const d = id.data
    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.max(d[i], d[i + 1], d[i + 2])
      d[i] = d[i + 1] = d[i + 2] = 255
      d[i + 3] = lum
    }
    ctx.putImageData(id, 0, 0)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
    if (!blob) return
    const buf = await blob.arrayBuffer()
    await bridge.updateImageRawData(new ImageRawDataUpdate({ containerID, containerName, imageData: buf }))
  } catch { /* best-effort */ }
}
