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
def draw_sun(angle_deg):
    # くっきりした太陽: 中心の丸 + 8 本の三角光線（原作風のベタ塗り）。
    # フレームごとに角度を変えて直接描画する（ラスター回転だとボケ量が角度で変わり拡縮して見えるため）。
    im, d = new(34, 34)
    cx, cy = 17, 17
    core = 6.5    # 中心円の半径
    tip = 15.5    # 光線の先端半径
    base_r = 8.0  # 光線の根本半径
    half = 3.0    # 光線根本の半幅
    for k in range(8):
        a = math.radians(k * 45 + angle_deg)
        pa = a + math.pi / 2
        t = (cx + tip * math.cos(a), cy + tip * math.sin(a))
        bx, by = cx + base_r * math.cos(a), cy + base_r * math.sin(a)
        b1 = (bx + half * math.cos(pa), by + half * math.sin(pa))
        b2 = (bx - half * math.cos(pa), by - half * math.sin(pa))
        d.polygon([t, b1, b2], fill=230)
    d.ellipse([cx - core, cy - core, cx + core, cy + core], fill=230)
    return im

def base_moon():
    # くっきりした三日月: 大きな円から少し右にずらした円をくり抜く
    im, d = new(34, 34)
    d.ellipse([5, 5, 29, 29], fill=230)           # 中心の満月
    d.ellipse([11, 2, 35, 26], fill=0)            # 右上をくり抜いて三日月
    return im

# 太陽: 光線は 8 本=周期 45°。WEATHER_FRAMES で 45° 直接描画して回せば滑らかに回り継ぎ目なくループ。
for i in range(WEATHER_FRAMES):
    fr = draw_sun(i * (45.0 / WEATHER_FRAMES))
    fr.filename = f'sun_{i}.png'; W(fr)
# 三日月: WEATHER_FRAMES で 360° 一周。
moon = base_moon()
for i in range(WEATHER_FRAMES):
    fr = moon.rotate(i * (360.0 / WEATHER_FRAMES), resample=Image.BILINEAR, fillcolor=0)
    fr.filename = f'moon_{i}.png'; W(fr)
# 初期表示用の静止フレーム別名（frame 0）。
draw_sun(0).save(os.path.join(OUT, 'sun.png'))
base_moon().save(os.path.join(OUT, 'moon.png'))

# --- EGG ドット (静止・小) ---
im, d = new(20, 20)
d.ellipse([6, 6, 14, 14], fill=230)
im.filename = 'egg.png'; W(im)

print('assets generated in', os.path.abspath(OUT))
