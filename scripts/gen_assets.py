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

# --- 天気アイコン: 太陽 / 三日月 (回転アニメ) ---
# 原作のように回転させる。ベース画像を作って各フレームで回転させる。フレーム数を増やして滑らかに。
WEATHER_FRAMES = 24
def base_sun():
    im, d = new(34, 34)
    d.ellipse([11, 11, 23, 23], fill=230)         # 中心の円
    for a in range(0, 360, 45):                    # 8 本の光線（長短交互で回転が見えるように）
        ln = 15 if (a // 45) % 2 == 0 else 11
        x = 17 + int(ln * math.cos(math.radians(a))); y = 17 + int(ln * math.sin(math.radians(a)))
        d.line([17, 17, x, y], fill=230, width=2)
    return im

def base_moon():
    im, d = new(34, 34)
    d.ellipse([6, 4, 30, 28], fill=230)
    d.ellipse([12, 2, 34, 26], fill=0)            # 欠けで三日月
    return im

# 太陽: 長短光線の周期は 90°。WEATHER_FRAMES で 90° 回せば滑らかに回り continuous にループ。
sun = base_sun()
for i in range(WEATHER_FRAMES):
    fr = sun.rotate(i * (90.0 / WEATHER_FRAMES), resample=Image.BILINEAR, fillcolor=0)
    fr.filename = f'sun_{i}.png'; W(fr)
# 三日月: WEATHER_FRAMES で 360° 一周。
moon = base_moon()
for i in range(WEATHER_FRAMES):
    fr = moon.rotate(i * (360.0 / WEATHER_FRAMES), resample=Image.BILINEAR, fillcolor=0)
    fr.filename = f'moon_{i}.png'; W(fr)
# 初期表示用の静止フレーム別名（frame 0）。
base_sun().save(os.path.join(OUT, 'sun.png'))
base_moon().save(os.path.join(OUT, 'moon.png'))

# --- EGG ドット (静止・小) ---
im, d = new(20, 20)
d.ellipse([6, 6, 14, 14], fill=230)
im.filename = 'egg.png'; W(im)

print('assets generated in', os.path.abspath(OUT))
