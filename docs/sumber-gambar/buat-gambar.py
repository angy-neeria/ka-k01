"""
buat-gambar.py — membuat semua gambar website lewat kode (karya sendiri).
Gaya: lukisan abstrak "terang-gelap" (chiaroscuro). TIDAK memuat karakter,
logo, atau aset dari game mana pun.

Tidak wajib dijalankan. Butuh Python 3 + numpy + Pillow. Dari akar repo:
    python3 docs/sumber-gambar/buat-gambar.py public/images
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/images"
os.makedirs(f"{OUT}/galeri", exist_ok=True)
W, H = 1600, 1000
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def rgb(h):  # "#rrggbb" -> array 0..1
    return np.array([int(h[i:i+2], 16) / 255 for i in (1, 3, 5)], dtype=np.float32)

def gradien(atas, bawah):
    t = (yy / H)[..., None]
    return rgb(atas) * (1 - t) + rgb(bawah) * t

def bulatan(img, cx, cy, r, warna, kuat=1.0, lunak=1.0):
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r
    a = np.clip(1 - d, 0, 1) ** (1.5 * lunak) * kuat
    return img * (1 - a[..., None]) + rgb(warna) * a[..., None]

def sapuan(img, rng, n, palet, panjang=(80, 380), tebal=(4, 18), alpha=(0.05, 0.25), area=None, sudut=None):
    """Goresan kuas: elips memanjang dengan tepi lembut, ditumpuk."""
    for _ in range(n):
        if area: cx = rng.uniform(*area[0]); cy = rng.uniform(*area[1])
        else: cx = rng.uniform(0, W); cy = rng.uniform(0, H)
        L = rng.uniform(*panjang); T = rng.uniform(*tebal)
        th = sudut(cx, cy, rng) if sudut else rng.uniform(0, np.pi)
        x0, x1 = int(max(cx - L, 0)), int(min(cx + L, W)); y0, y1 = int(max(cy - L, 0)), int(min(cy + L, H))
        if x1 <= x0 or y1 <= y0: continue
        X = xx[y0:y1, x0:x1] - cx; Y = yy[y0:y1, x0:x1] - cy
        u = X * np.cos(th) + Y * np.sin(th); v = -X * np.sin(th) + Y * np.cos(th)
        d = (u / L) ** 2 + (v / T) ** 2
        a = np.clip(1 - d, 0, 1) ** 0.8 * rng.uniform(*alpha)
        # tekstur bulu kuas
        a *= 0.75 + 0.25 * np.sin(v * rng.uniform(0.8, 2.2) + rng.uniform(0, 6))
        c = rgb(palet[rng.integers(len(palet))])
        img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - a[..., None]) + c * a[..., None]
    return img

def kelopak(img, rng, n, palet, ukuran=(6, 22), area=None, alpha=(0.4, 0.9)):
    for _ in range(n):
        if area: cx = rng.uniform(*area[0]); cy = rng.uniform(*area[1])
        else: cx = rng.uniform(0, W); cy = rng.uniform(0, H)
        L = rng.uniform(*ukuran); T = L * rng.uniform(0.35, 0.6); th = rng.uniform(0, np.pi)
        x0, x1 = int(max(cx - L, 0)), int(min(cx + L + 1, W)); y0, y1 = int(max(cy - L, 0)), int(min(cy + L + 1, H))
        if x1 <= x0 or y1 <= y0: continue
        X = xx[y0:y1, x0:x1] - cx; Y = yy[y0:y1, x0:x1] - cy
        u = X * np.cos(th) + Y * np.sin(th); v = -X * np.sin(th) + Y * np.cos(th)
        d = (u / L) ** 2 + (v / (T * (1 - 0.35 * u / L))) ** 2
        a = np.clip((1 - d) * 3, 0, 1) * rng.uniform(*alpha)
        c = rgb(palet[rng.integers(len(palet))])
        img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - a[..., None]) + c * a[..., None]
    return img

def selesai(img, nama, vignet=0.55, butir=0.025, cahaya=0.25, rng=None):
    rng = rng or np.random.default_rng(0)
    d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    img = img * np.clip(1.08 - vignet * d ** 1.6, 0, 1)[..., None]
    pil = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    glow = np.asarray(pil.filter(ImageFilter.GaussianBlur(28)), dtype=np.float32) / 255
    img = 1 - (1 - img) * (1 - glow * cahaya)                     # pendar lembut (screen)
    img += rng.normal(0, butir, img.shape[:2])[..., None]          # butir kanvas
    img = np.clip(img, 0, 1)
    Image.fromarray((img * 255).astype(np.uint8)).save(f"{OUT}/{nama}", quality=82, optimize=True, progressive=True)
    print("ok", nama)

EMAS = ["#d9b46a", "#f1d9a0", "#b98a3e"]
MERAH = ["#7a1d24", "#a8323a", "#4a0f16"]
GADING = ["#efe6d2", "#d8cbb0"]
BIRU = ["#1d2b44", "#2f4766", "#0e1626"]

# 1. Senja di pelabuhan — langit hangat, matahari rendah, laut goresan
r = np.random.default_rng(1)
img = gradien("#120b10", "#05060a")
img = bulatan(img, W * .62, H * .48, 900, "#5a2418", .55)
img = bulatan(img, W * .62, H * .5, 140, "#f1d9a0", 1, .6)
img = sapuan(img, r, 380, ["#2a1820", "#5a2418", "#8c4a2a"] + EMAS, area=((0, W), (0, H * .5)), sudut=lambda x, y, r: r.normal(0, .12), alpha=(.03, .12))
img = sapuan(img, r, 900, BIRU + ["#3a2a2e"] + EMAS[:1], panjang=(60, 260), tebal=(3, 9), area=((0, W), (H * .52, H)), sudut=lambda x, y, r: r.normal(0, .05), alpha=(.05, .3))
img = sapuan(img, r, 160, EMAS, panjang=(30, 140), tebal=(1.5, 4), area=((W * .4, W * .85), (H * .52, H * .8)), sudut=lambda x, y, r: r.normal(0, .03), alpha=(.2, .6))
selesai(img, "galeri/01-senja-pelabuhan.jpg", rng=r)

# 2. Kelopak gugur — pusaran kelopak merah & gading di atas gelap
r = np.random.default_rng(2)
img = gradien("#0b0709", "#140a0d")
img = bulatan(img, W * .3, H * .35, 700, "#3a1218", .7)
img = sapuan(img, r, 200, MERAH + ["#20090d"], panjang=(120, 420), tebal=(10, 30), alpha=(.03, .1))
for k in range(5):
    cx, cy = W * r.uniform(.2, .8), H * r.uniform(.2, .8)
    ang = r.uniform(0, 6.28, 260); rad = r.gamma(2, 90, 260)
    pts_x = cx + rad * np.cos(ang + rad / 160); pts_y = cy + rad * np.sin(ang + rad / 160) * .6
    for px, py in zip(pts_x, pts_y):
        img = kelopak(img, r, 1, MERAH + GADING + ["#c9545c"], area=((px, px + 1), (py, py + 1)), ukuran=(5, 16))
img = kelopak(img, r, 140, GADING + EMAS, ukuran=(3, 8), alpha=(.3, .8))
selesai(img, "galeri/02-kelopak-gugur.jpg", rng=r)

# 3. Kanvas retak — retakan emas bercabang di atas cat gelap
r = np.random.default_rng(3)
img = gradien("#0c0b10", "#0a0809")
img = sapuan(img, r, 500, ["#1a1620", "#241c22", "#14121a", "#2c2228"], panjang=(100, 400), tebal=(12, 40), alpha=(.1, .35))
retak = Image.new("L", (W, H), 0)
from PIL import ImageDraw
dr = ImageDraw.Draw(retak)
def cabang(x, y, a, panjang, lebar, depth):
    if depth == 0 or panjang < 8: return
    for _ in range(int(panjang / 14)):
        a += r.normal(0, .35); nx, ny = x + np.cos(a) * 14, y + np.sin(a) * 14
        dr.line([(x, y), (nx, ny)], fill=255, width=max(1, int(lebar))); x, y = nx, ny
        lebar *= .985
        if r.random() < .07: cabang(x, y, a + r.choice([-1, 1]) * r.uniform(.5, 1.2), panjang * .55, lebar * .7, depth - 1)
for _ in range(6):
    cabang(W * .5 + r.normal(0, 60), H * .5 + r.normal(0, 40), r.uniform(0, 6.28), r.uniform(500, 900), 5, 4)
m = np.asarray(retak, dtype=np.float32) / 255
mg = np.asarray(retak.filter(ImageFilter.GaussianBlur(10)), dtype=np.float32) / 255
img = img * (1 - m[..., None]) + rgb("#f1d9a0") * m[..., None]
img = img + rgb("#d9b46a") * (mg * 1.4)[..., None]
img = bulatan(img, W * .5, H * .5, 160, "#fff3d6", .5, .5)
selesai(img, "galeri/03-kanvas-retak.jpg", rng=r, cahaya=.35)

# 4. Terang dan gelap (chiaroscuro) — bola berbayang dengan cahaya samping keras
r = np.random.default_rng(4)
img = gradien("#08070a", "#040305")
img = sapuan(img, r, 250, ["#141018", "#1c1418"], panjang=(150, 500), tebal=(20, 60), alpha=(.05, .2))
cx, cy, R = W * .5, H * .52, 300
d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / R
inside = np.clip((1 - d) * 40, 0, 1)
nx, ny = (xx - cx) / R, (yy - cy) / R; nz = np.sqrt(np.clip(1 - nx ** 2 - ny ** 2, 0, 1))
L = np.array([-.75, -.45, .5]); L /= np.linalg.norm(L)
lam = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
shade = rgb("#2a1418") * .2 + rgb("#efe6d2") * (lam ** 1.4)[..., None] + rgb("#d9b46a") * (lam ** 12 * .5)[..., None]
img = img * (1 - inside[..., None]) + shade * inside[..., None]
img = bulatan(img, cx + 40, cy + R * 1.02, 420, "#000000", .7)
img = sapuan(img, r, 60, EMAS + GADING, panjang=(200, 700), tebal=(1, 3), area=((0, W * .45), (0, H * .5)), sudut=lambda x, y, r: .55 + r.normal(0, .05), alpha=(.03, .1))
selesai(img, "galeri/04-terang-gelap.jpg", rng=r, cahaya=.2)

# 5. Ombak cat — goresan bergelombang biru tua & emas
r = np.random.default_rng(5)
img = gradien("#070a12", "#0c1220")
for band in range(14):
    yb = H * (.15 + band * .06)
    img = sapuan(img, r, 120, BIRU + (EMAS if band % 4 == 0 else []) + GADING[:1], panjang=(60, 220), tebal=(4, 14),
                 area=((0, W), (yb - 30, yb + 30)), sudut=lambda x, y, r: .25 * np.sin(x / 180 + y / 90), alpha=(.08, .35))
img = bulatan(img, W * .8, H * .18, 120, "#efe6d2", .8, .7)
selesai(img, "galeri/05-ombak-cat.jpg", rng=r)

# 6. Debu emas — awan partikel emas berpusar
r = np.random.default_rng(6)
img = gradien("#06050a", "#0b0810")
img = bulatan(img, W * .5, H * .5, 650, "#2a1a10", .8)
acc = np.zeros((H, W), np.float32)
n = 90000
t = r.uniform(0, 1, n); ang = t * 9 + r.normal(0, .35, n); rad = 40 + t * 520 + r.normal(0, 30, n)
px = (W * .5 + rad * np.cos(ang)).astype(int); py = (H * .5 + rad * np.sin(ang) * .55).astype(int)
ok = (px >= 0) & (px < W) & (py >= 0) & (py < H)
np.add.at(acc, (py[ok], px[ok]), r.uniform(.2, 1, ok.sum()))
acc = np.asarray(Image.fromarray(np.clip(acc * 120, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
img = img + rgb("#f1d9a0") * (acc * 1.6)[..., None]
selesai(img, "galeri/06-debu-emas.jpg", rng=r, cahaya=.5)

# 7. Sampul kartu game — perpaduan terang-gelap + kelopak (rasio 3:4)
r = np.random.default_rng(7)
Ws, Hs = 900, 1200
W, H = Ws, Hs
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
img = gradien("#0d0809", "#050406")
img = bulatan(img, W * .5, H * .38, 520, "#4a1a18", .6)
img = sapuan(img, r, 300, ["#1c1216", "#2a1418"] + MERAH, panjang=(80, 300), tebal=(8, 24), alpha=(.05, .18))
img = bulatan(img, W * .5, H * .36, 150, "#f1d9a0", 1, .55)
img = kelopak(img, r, 260, MERAH + GADING + EMAS, ukuran=(5, 18), area=((0, W), (H * .3, H)))
img = sapuan(img, r, 40, EMAS, panjang=(200, 500), tebal=(1, 2.5), sudut=lambda x, y, r: 1.57 + r.normal(0, .05), alpha=(.05, .15))
selesai(img, "sampul-clair-obscur.jpg", rng=r, cahaya=.3)
