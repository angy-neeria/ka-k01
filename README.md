# CloudFest Kampus 2027 — Website Acara Kampus Fiktif

Website statis untuk **Tugas Besar Komputasi Awan**. Isinya acara kampus **fiktif**,
dikelola dengan Git dan GitHub, lalu diterbitkan di Cloudflare Pages.

| Data proyek | Isi |
|---|---|
| Kode kelompok | K01 |
| Repositori GitHub | https://github.com/PEMILIK/ka-k01 *(ganti setelah repo dibuat)* |
| URL produksi | https://NAMA-PROYEK.pages.dev *(ganti setelah deployment sukses)* |
| Nama proyek Cloudflare | NAMA-PROYEK *(ganti)* |

> Jangan menulis NIM, nomor telepon, sandi, atau token di file ini. Repo ini publik.

---

## Tujuan proyek

Melatih alur publikasi website: edit di laptop → commit → push ke GitHub →
Cloudflare Pages menerbitkan otomatis → uji → satu pembaruan → satu pemulihan.

## Struktur folder

```
ka-k01/
├── public/                     ← semua file website (yang diterbitkan Cloudflare)
│   ├── index.html              ← SEMUA teks website ada di sini
│   ├── css/style.css           ← warna, font, tata letak
│   ├── js/script.js            ← fungsi dasar: menu ponsel, menu aktif, muncul saat scroll
│   ├── js/animasi.js           ← semua efek animasi (opsional, bisa dimatikan)
│   └── images/
│       ├── favicon.svg
│       ├── tentang-pita-cahaya.jpg
│       └── penyelenggara-jaringan-awan.jpg
├── docs/
│   ├── hasil-uji.csv           ← hasil pengujian U01–U08
│   ├── kontribusi.csv          ← bukti kontribusi tiap anggota
│   └── sumber-gambar/buat-gambar.py   ← skrip asal-usul gambar
├── README.md
└── .gitignore
```

## Menjalankan di laptop (uji lokal)

Dari akar proyek (folder `ka-k01`):

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Buka http://localhost:8000. Tekan `Ctrl+C` untuk berhenti.

## Cara mengedit isi website

Semua teks ada di `public/index.html`. Cari komentar bertuliskan **`EDIT`**.

| Yang mau diubah | Cari di `index.html` |
|---|---|
| Nama acara | `<h1 class="hero__title">` |
| Deskripsi singkat | `<p class="hero__desc">` |
| Tanggal & lokasi | `<ul class="hero__meta">` |
| Dua paragraf Tentang | `<div class="about-text">` |
| Daftar topik | `<div class="chips">` |
| Agenda jadwal | `<ol class="schedule">` (satu agenda = satu `<li>`) |
| Nama penyelenggara & kode kelompok | `<section ... id="penyelenggara">` |
| Gambar | atribut `src="images/..."` dan `alt="..."` |

**Aturan penting**

1. Jam pembukaan **harus** tetap ditulis `<span id="jam-pembukaan">09.00</span>`.
   Elemen ini dipakai untuk latihan pembaruan (09.00 → 10.00) dan pemulihan.
   Agenda kedua sengaja dimulai **10.30** agar jadwal tetap masuk akal saat pembukaan menjadi 10.00.
2. Jangan mengubah `id="beranda"`, `id="tentang"`, `id="jadwal"`, `id="penyelenggara"`.
   Menu memakai id ini.
3. Nama file gambar memakai huruf kecil tanpa spasi. Cloudflare membedakan huruf besar/kecil:
   `Foto.JPG` ≠ `foto.jpg`.
4. Mengganti gambar: simpan file baru di `public/images/`, ubah `src`, dan tulis `alt` yang menjelaskan isi gambar.

**Mengganti warna:** buka `public/css/style.css`, ubah variabel `--accent-1`, `--accent-2`,
`--accent-3` di bagian paling atas. Warna garis animasi ada di `public/js/script.js`
(`COLOR_A`, `COLOR_B`, `COLOR_C`).

## Efek animasi (`public/js/animasi.js`)

Website ini tetap **statis** (HTML/CSS/JS biasa, tanpa build, tanpa database).
"Bergerak" dan "interaktif" berasal dari JavaScript yang berjalan di browser pengunjung.

| Efek | Keterangan | Kunci di `PENGATURAN` |
|---|---|---|
| Garis cahaya beranda | Pita garis berputar dan tertarik ke arah mouse | `garisCahaya` |
| Huruf acak | Judul tersusun huruf demi huruf; huruf bergoyang saat disentuh mouse. Pasang atribut `data-huruf` pada judul lain untuk memakainya | `hurufAcak` |
| Transisi sapu | Tiga panel diagonal menyapu layar saat menu diklik, nama bagian muncul di tengah | `transisiSapu` |
| Pintasan angka | Tombol keyboard 1–4 pindah ke Beranda/Tentang/Jadwal/Penyelenggara | `pintasanAngka` |
| Kursor cahaya | Lingkaran cahaya mengikuti mouse, membesar di atas tautan | `kursorCahaya` |
| Miring 3D | Elemen ber-atribut `data-miring` miring dan berkilau mengikuti mouse | `efekMiring` |
| Tombol magnet | Tombol sedikit tertarik ke arah mouse | `tombolMagnet` |
| Parallax latar | Cahaya & pola titik latar bergerak pelan; warnanya berganti per bagian | `parallax` |
| Bar progres | Garis gradasi di atas layar menunjukkan posisi scroll | `barProgres` |
| HUD | Jam langsung + hitung mundur ke hari acara (atribut `data-tanggal`) | `hud` |
| Suara | Bunyi klik dibuat oleh kode (Web Audio API), default mati | `suara` |
| Pita berjalan | Teks besar bergerak di antara Tentang dan Jadwal (CSS saja; hapus blok `.pita` di HTML jika tidak mau) | — |

Mematikan efek: buka `public/js/animasi.js`, ubah `true` menjadi `false` pada `PENGATURAN`.
Semua efek gerak otomatis mati bagi pengunjung yang memilih "kurangi gerakan" di sistemnya,
dan efek mouse tidak aktif di ponsel. Jika `animasi.js` dihapus seluruhnya, website tetap berfungsi.

## Pengaturan Cloudflare Pages

| Pengaturan | Nilai |
|---|---|
| Production branch | `main` |
| Framework preset | None |
| Build command | `exit 0` |
| Build output directory | `public` |
| Root directory | *(kosong / default)* |
| Environment variables | tidak ada |

## Sumber template, gambar, dan lisensi

| Aset | Sumber | Izin / lisensi |
|---|---|---|
| Template HTML/CSS/JS | Dibuat khusus untuk kelompok ini dengan bantuan AI (Claude, Anthropic), lalu disesuaikan kelompok. Gaya visual terinspirasi contoh desain website gelap; tidak menyalin kode atau aset dari template lain. | Bebas dipakai dan diubah oleh kelompok. |
| `tentang-pita-cahaya.jpg` | Dibuat lewat kode (`docs/sumber-gambar/buat-gambar.py`). | Karya sendiri. |
| `penyelenggara-jaringan-awan.jpg` | Dibuat lewat kode (`docs/sumber-gambar/buat-gambar.py`). | Karya sendiri. |
| `favicon.svg` | Digambar langsung dalam kode SVG. | Karya sendiri. |
| Font Manrope & JetBrains Mono | Google Fonts | SIL Open Font License 1.1 |
| Ide efek (transisi sapu, huruf acak, parallax, kursor, HUD, suara menu) | Terinspirasi dari teknik di repo publik github.com/Numal400/Persona_style_portfolio. Repo tersebut tidak mencantumkan lisensi, jadi **tidak ada kode, gambar, kursor, atau audio yang disalin**; semua efek ditulis ulang dari nol dengan gaya sendiri. | Kode sendiri. |

*Jika kelompok mengganti gambar dengan foto/render sendiri atau aset berlisensi, perbarui tabel ini.*

## Penggunaan bantuan AI

Kerangka website, dua gambar, dan dokumen awal disusun dengan bantuan AI (Claude).
Kelompok bertanggung jawab memeriksa, mengedit isi, menguji, dan menjelaskan hasilnya.

## Riwayat latihan (diisi kelompok)

| Tahap | Kode commit | Keterangan |
|---|---|---|
| Pembaruan 09.00 → 10.00 | `.......` | |
| Pemulihan (git revert) | `.......` | |
| Commit akhir | `.......` | |
