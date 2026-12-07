"""
buat-gambar.py — skrip pembuat dua gambar website (gambar buatan sendiri lewat kode).

Tidak wajib dijalankan. Disimpan sebagai bukti asal-usul gambar.
Butuh Python 3 + numpy + Pillow. Cara pakai dari akar repo:
    python3 docs/sumber-gambar/buat-gambar.py public/images
Menghasilkan:
    public/images/tentang-pita-cahaya.jpg
    public/images/penyelenggara-jaringan-awan.jpg
"""
import numpy as np, sys
from PIL import Image, ImageFilter
out = sys.argv[1]
W, H = 1600, 1000
rng = np.random.default_rng(7)

def splat(acc, xs, ys, col, w=1.0):
    xi = np.clip(xs.astype(int), 0, W-1); yi = np.clip(ys.astype(int), 0, H-1)
    m = (xs >= 0) & (xs < W) & (ys >= 0) & (ys < H)
    for c in range(3):
        np.add.at(acc[..., c], (yi[m], xi[m]), col[c] * w)

def finish(acc, bg, name, glow=6, k=0.9):
    img = 1 - np.exp(-acc * k)
    base = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    g1 = np.asarray(base.filter(ImageFilter.GaussianBlur(glow)), dtype=float) / 255
    g2 = np.asarray(base.filter(ImageFilter.GaussianBlur(glow * 5)), dtype=float) / 255
    final = bg + img + g1 * 1.2 + g2 * 1.6
    # vignette
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W/2) / (W/2))**2 + ((yy - H/2) / (H/2))**2)
    final *= np.clip(1.15 - 0.45 * d, 0, 1)[..., None]
    final = np.clip(final, 0, 1)
    rgb = Image.fromarray((final * 255).astype(np.uint8))
    rgb.save(f"{out}/{name}", quality=84, optimize=True, progressive=True)

# ---------- Gambar 1: pita cahaya (ungu-biru) ----------
acc = np.zeros((H, W, 3))
N = 90
xs = np.linspace(-50, W + 50, 5000)
cx, cy = W * 0.5, H * 0.5
u = np.abs(xs - cx) / (W / 2)
amp = H * (0.05 + 0.62 * u**1.7)
for i in range(N):
    ph = i / N * 2 * np.pi
    twist = (xs - cx) / W * 2.2
    ys = cy + amp * np.sin(ph + twist) + 18 * np.sin(xs / 210 + i)
    depth = 0.55 + 0.45 * np.cos(ph + twist)  # terang di depan
    t = i / N
    col = np.array([0.42 + 0.45 * t, 0.45 - 0.1 * t, 1.0]) * 0.11
    for c in range(3):
        xi = np.clip(xs.astype(int), 0, W-1); yi = ys.astype(int)
        m = (yi >= 0) & (yi < H) & (xs >= 0) & (xs < W)
        np.add.at(acc[..., c], (yi[m], xi[m]), col[c] * depth[m])
bg = np.zeros((H, W, 3)); bg[..., 0] = 0.02; bg[..., 1] = 0.015; bg[..., 2] = 0.05
finish(acc, bg, "tentang-pita-cahaya.jpg", glow=3, k=1.4)

# ---------- Gambar 2: jaringan simpul awan (merah-ungu) ----------
acc = np.zeros((H, W, 3))
P = 170
# titik membentuk awan besar: gabungan beberapa lingkaran
centers = [(0.36, 0.56, 0.20), (0.52, 0.42, 0.25), (0.68, 0.56, 0.19), (0.52, 0.62, 0.22)]
pts = []
while len(pts) < P:
    x, y = rng.random() * W, rng.random() * H
    for (a, b, r) in centers:
        if (x / W - a)**2 + ((y / H - b) * 0.62)**2 < (r * 0.62)**2:
            pts.append((x, y)); break
pts = np.array(pts)
for i in range(P):
    d = np.hypot(*(pts - pts[i]).T)
    for j in np.argsort(d)[1:4]:
        n = int(d[j] * 1.5) + 2
        t = np.linspace(0, 1, n)
        x = pts[i, 0] + (pts[j, 0] - pts[i, 0]) * t
        y = pts[i, 1] + (pts[j, 1] - pts[i, 1]) * t
        mix = rng.random()
        col = np.array([1.0, 0.22 + 0.2 * mix, 0.35 + 0.55 * mix]) * 0.35
        splat(acc, x, y, col)
# simpul
for (x, y) in pts:
    r = rng.uniform(1.5, 4)
    a = np.linspace(0, 2 * np.pi, 80)
    for rr in np.linspace(0, r, 6):
        splat(acc, x + rr * np.cos(a), y + rr * np.sin(a), np.array([1.0, 0.75, 0.85]) * 0.25)
# bintang latar
for _ in range(500):
    x, y = rng.random() * W, rng.random() * H
    splat(acc, np.array([x]), np.array([y]), np.array([0.7, 0.6, 0.9]) * rng.uniform(0.2, 1.2))
bg = np.zeros((H, W, 3))
yy, xx = np.mgrid[0:H, 0:W]
rad = np.exp(-(((xx - W*0.5)/(W*0.42))**2 + ((yy - H*0.55)/(H*0.5))**2))
bg[..., 0] = 0.03 + 0.28 * rad; bg[..., 1] = 0.01 + 0.02 * rad; bg[..., 2] = 0.03 + 0.08 * rad
finish(acc, bg, "penyelenggara-jaringan-awan.jpg", glow=4, k=1.1)
print("ok")
