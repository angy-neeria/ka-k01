# Malam Ulasan Ekspedisi 2027 — Hub Review Game (Acara Fiktif)

Website statis untuk **Tugas Besar Komputasi Awan**. Isinya acara kampus **fiktif**
"Malam Ulasan Ekspedisi". Websitenya berfungsi sebagai hub review game: pengunjung memilih
game, lalu membaca ulasan, melihat galeri, dan mengikuti alur ceritanya. Game pertama yang
diulas adalah *Clair Obscur: Expedition 33*. Lokasi fiktif acara, "Pelabuhan Lumière",
diambil dari dunia fantasi game tersebut.

## Kelompok GBC

| Data proyek | Isi |
|---|---|
| Kode kelompok | K01 |
| Repositori | https://github.com/angy-neeria/ka-k01 |
| URL produksi | https://NAMA-PROYEK.pages.dev *(isi setelah deployment sukses)* |

Anggota:
- Alfanin Rahadian Ihza Radjendra
- Hary Khartiko Setiawan
- Nur Akbar Sulaiman
- Rafi Andrufaly
- Agung Hendra Purnama
- Jonathan Gracio
- Jason Allen Cheung
- Muhammad Ramadhan Aldicky

> Sesuai panduan, NIM, nomor telepon, sandi, dan token **tidak** ditulis di repo publik ini.
> Identitas akademik lengkap cukup di pengumpulan LMS.

## Struktur folder

```
ka-k01/
├── public/                       ← file website (yang diterbitkan Cloudflare)
│   ├── index.html                ← SEMUA teks website ada di sini (cari kata EDIT)
│   ├── css/style.css             ← warna, font, tata letak (variabel di :root)
│   ├── js/script.js              ← fungsi dasar: menu, pilih game, tab, lightbox galeri
│   ├── js/animasi.js             ← efek (intro, kelopak, kursor, dll.) — opsional
│   └── images/
│       ├── favicon.svg
│       ├── clair-obscur-logo.png
│       ├── galeri/01-…06-*.png   ← screenshot game Clair Obscur: Expedition 33
│       ├── elden-ring-sampul.jpg
│       └── galeri-elden-ring/01-…06-*.jpg   ← screenshot resmi Elden Ring (Steam)
├── docs/
│   ├── hasil-uji.csv
│   ├── kontribusi.csv
│   └── sumber-gambar/buat-gambar.py   ← skrip pembuat gambar ilustrasi lama (tidak dipakai lagi)
├── README.md
└── .gitignore
```

## Menjalankan di laptop

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Buka http://localhost:8000, tekan `Ctrl+C` untuk berhenti.

## Isi website

| Bagian | Isi |
|---|---|
| Beranda | Nama acara, tanggal, lokasi fiktif, deskripsi, tombol Lihat Jadwal (wajib) |
| Game | Kartu pilih game → detail dengan tab **Ulasan**, **Galeri**, **Alur Cerita** |
| Tentang | Dua paragraf tujuan & kegiatan acara (wajib) |
| Jadwal | Empat agenda; jam pembukaan di `<span id="jam-pembukaan">09.00</span>` (wajib) |
| Penyelenggara | Nama fiktif, kode kelompok, penjelasan latihan + disclaimer (wajib) |

Menu memuat empat bagian wajib ditambah menu **Game**.

## Cara mengedit

Buka `public/index.html`, tekan `Ctrl+F`, cari **EDIT**.

- **Ulasan:** teks ulasan saat ini masih **contoh**. Tulis ulang dengan pendapat kelompok,
  lalu hapus baris "Contoh ulasan — ganti dengan pendapat kelompok".
- **Nilai:** ubah angka di `<span class="nilai__angka">` **dan** `style="--nilai: 9.0"`.
- **Alur cerita:** satu bab = satu `<li class="alur__item">`. Bab spoiler disimpan di dalam `<details>`.
- **Galeri:** satu gambar = satu `<figure class="galeri__item">`. Isi `href` dan `src` dengan file yang sama.

### Menambah game baru

1. Salin satu `<button class="kartu-game">`, lalu ganti `data-game="nama-game"`, judul, genre, dan sampul.
   Hapus atribut `disabled` dan ubah label "Segera".
2. Salin satu blok `<article class="detail-game">`, lalu ganti `id="detail-nama-game"`
   (harus `detail-` + isi `data-game`) dan `data-lightbox="nama-game"` di galerinya.
3. Simpan gambar di `public/images/` dengan nama huruf kecil tanpa spasi.

### Jangan diubah

- `<span id="jam-pembukaan">09.00</span>` (latihan pembaruan & pemulihan).
- `id` section: `beranda`, `game`, `tentang`, `jadwal`, `penyelenggara`.

## Efek animasi (`public/js/animasi.js`)

Semua efek bisa dimatikan lewat `PENGATURAN` di baris atas file (`true` → `false`).

| Efek | Kunci |
|---|---|
| Intro pembuka + tombol SKIP (sekali per kunjungan, bisa diputar ulang dari footer) | `intro` |
| Kelopak & debu emas melayang di beranda, menjauh dari mouse | `kelopak` |
| Judul tersusun huruf demi huruf | `hurufAcak` |
| Panel diagonal menyapu layar saat pindah menu | `transisiSapu` |
| Tombol keyboard 1–5 untuk pindah bagian | `pintasanAngka` |
| Kursor cahaya, efek miring 3D, tombol magnet, parallax | `kursorCahaya`, `efekMiring`, `tombolMagnet`, `parallax` |
| Bar progres, HUD jam & hitung mundur, suara klik | `barProgres`, `hud`, `suara` |

Pilih game, tab, dan lightbox galeri ada di `script.js` (fungsi dasar). Tanpa JavaScript,
semua isi tetap tampil berurutan.

## Pengaturan Cloudflare Pages

| Pengaturan | Nilai |
|---|---|
| Production branch | `main` |
| Framework preset | None |
| Build command | `exit 0` |
| Build output directory | `public` |
| Root directory | *(kosong)* |

## Sumber, lisensi, dan disclaimer

| Aset | Sumber | Izin |
|---|---|---|
| HTML/CSS/JS | Dibuat untuk kelompok ini dengan bantuan AI (Claude), lalu disesuaikan kelompok | Bebas dipakai & diubah kelompok |
| Favicon | Dibuat sendiri (SVG) | Karya sendiri |
| Sampul (`clair-obscur-logo.png`) dan galeri (`galeri/01–06-*.png`) | Screenshot / gambar promosi game Clair Obscur: Expedition 33 | © Sandfall Interactive / Kepler Interactive — dipakai untuk keperluan ulasan |
| Sampul (`elden-ring-sampul.jpg`) dan galeri (`galeri-elden-ring/01–06-*.jpg`) | Gambar resmi dari halaman Steam Elden Ring (store.steampowered.com/app/1245620) | © FromSoftware / Bandai Namco Entertainment — dipakai untuk keperluan ulasan |
| Font Cormorant Garamond, Manrope, JetBrains Mono | Google Fonts | SIL Open Font License 1.1 |
| Inspirasi tata letak (intro SKIP, label No.01, lightbox bernomor, pita berjalan) | Website portofolio sun.youpaspace.com | Hanya ide; tidak ada kode/aset yang disalin |
| Inspirasi efek (transisi sapu, huruf acak, parallax) | github.com/Numal400/Persona_style_portfolio | Hanya ide; tidak ada kode/aset yang disalin |
| Fakta game (pengembang, rilis, platform, penghargaan, premis cerita) | Wikipedia, Giant Bomb, Engadget, Epic Games Store News | Diringkas dengan kata-kata sendiri |

*Clair Obscur: Expedition 33* adalah milik Sandfall Interactive dan Kepler Interactive.
*Elden Ring* adalah milik FromSoftware dan Bandai Namco Entertainment.
Situs ini tidak resmi dan tidak berafiliasi dengan mereka. Jika kelompok menambahkan
screenshot game, tulis sumbernya di tabel ini dan di keterangan gambar.

## Penggunaan bantuan AI

Kerangka website, gambar, ringkasan awal, dan contoh ulasan disusun dengan bantuan AI (Claude).
Kelompok bertanggung jawab memeriksa, menulis ulang ulasan dengan pendapat sendiri, menguji,
dan menjelaskan hasilnya.

## Riwayat latihan (diisi kelompok)

| Tahap | Kode commit | Keterangan |
|---|---|---|
| Pembaruan 09.00 → 10.00 | `.......` | |
| Pemulihan (git revert) | `.......` | |
| Commit akhir | `.......` | |
