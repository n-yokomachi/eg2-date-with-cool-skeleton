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
