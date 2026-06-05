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

# --- REEL IT IN! バー: 枠＋フィル(画像) ---
# 原作のようにフィルが枠の内側いっぱい(上下に隙間なし)になるよう画像で描く。
# level=0.20..1.00 を 0.05 刻みの17フレームで出す（アニメの level 刻みと一致）。
BAR_W, BAR_H = 146, 30
BAR_MIN, BAR_STEP, BAR_FRAMES = 0.20, 0.05, 17
for i in range(BAR_FRAMES):
    level = BAR_MIN + i * BAR_STEP
    im, d = new(BAR_W, BAR_H)
    d.rectangle([0, 0, BAR_W - 1, BAR_H - 1], outline=255)          # 枠
    inner_w = BAR_W - 2                                              # 内側の幅(枠の内側)
    fillw = max(1, round(level * inner_w))
    d.rectangle([1, 1, fillw, BAR_H - 2], fill=210)                 # フィル: 内側の高さいっぱい(隙間なし)
    im.filename = f'barfill_{i}.png'; W(im)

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

# --- POPULATION 折れ線: 四辺の枠＋角ばった折れ線(カクカク)を横スクロール (6 frames) ---
# 原作は曲線でない直線セグメントの山が連なるグラフ。コンテナ(120x56)に合わせる。
POP_W, POP_H = 120, 56
POP_HEIGHTS = [0.2, 0.9, 0.4, 0.15, 0.62, 0.3, 0.55, 0.25, 0.8, 0.45]  # 0=下,1=上 のジャグ山
POP_SP = 16       # 頂点間隔(px)
POP_SCROLL = 6    # 1フレームの横移動(px)
for i in range(6):
    im, d = new(POP_W, POP_H)
    shift = i * POP_SCROLL
    idx0 = shift // POP_SP
    x = -(shift % POP_SP) - POP_SP
    k = 0
    pts = []
    while x < POP_W + POP_SP:
        v = POP_HEIGHTS[(idx0 + k) % len(POP_HEIGHTS)]
        y = round(5 + (1 - v) * (POP_H - 10))      # 上下に少し余白
        pts.append((x, y))
        x += POP_SP; k += 1
    d.line(pts, fill=230, width=2)                  # 直線でつなぐ(角ばる)
    d.rectangle([0, 0, POP_W - 1, POP_H - 1], outline=255)  # 四辺の枠を線の上から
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
    core = 9.0    # 中心のベタ丸
    base_r = 11.0 # 光線の根本半径（丸の外側に少し間を空けて分離）
    tip = 15.5    # 光線の先端半径
    half = 2.4    # 光線根本の半幅（短く小さい三角光線）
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

def draw_moon(angle_deg):
    # 太い三日月: 大きな満月(rO)に少しずらした丸(rC)をくり抜く（満月に穴が空いた原作風）。
    # くり抜き円をフレームごとに中心まわりに回して回転させる（ラスター回転のボケ脈動を避ける）。
    im, d = new(34, 34)
    cx, cy = 17, 17
    # 満月(rO)に丸い穴(rC)をずらして開ける。穴が外周を突き破る量だけ開口（角の隙間）ができる。
    # off+rC>rO で開口が生まれ、belly=rO-(rC-off) が太さ。原作=太い横腹＋開いた角の三日月。
    rO, rC, off = 13.0, 9.0, 6.0
    d.ellipse([cx - rO, cy - rO, cx + rO, cy + rO], fill=230)
    a = math.radians(angle_deg)
    ccx, ccy = cx + off * math.cos(a), cy + off * math.sin(a)
    d.ellipse([ccx - rC, ccy - rC, ccx + rC, ccy + rC], fill=0)
    return im

# 太陽: 光線は 8 本=周期 45°。WEATHER_FRAMES で 45° 直接描画して回せば滑らかに回り継ぎ目なくループ。
for i in range(WEATHER_FRAMES):
    fr = draw_sun(i * (45.0 / WEATHER_FRAMES))
    fr.filename = f'sun_{i}.png'; W(fr)
# 三日月: WEATHER_FRAMES で 360° 一周（くり抜き円を回す）。
for i in range(WEATHER_FRAMES):
    fr = draw_moon(i * (360.0 / WEATHER_FRAMES))
    fr.filename = f'moon_{i}.png'; W(fr)
# 初期表示用の静止フレーム別名（frame 0）。
draw_sun(0).save(os.path.join(OUT, 'sun.png'))
draw_moon(0).save(os.path.join(OUT, 'moon.png'))

# --- EGG ドット (静止・小) ---
im, d = new(20, 20)
d.ellipse([6, 6, 14, 14], fill=230)
im.filename = 'egg.png'; W(im)

print('assets generated in', os.path.abspath(OUT))
