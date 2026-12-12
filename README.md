# Kitsunime

Website anime bertema rubah kitsune, dibangun dengan [Vite](https://vite.dev) (JavaScript biasa,
modul ES, tanpa framework UI). Data dari [Omnify API](https://anime.omnifylabs.sbs) lewat
Cloudflare Worker.

## Struktur

```
index.html          kerangka halaman
src/main.js         titik masuk (memuat gaya dan app.js)
src/style.css       seluruh gaya
src/config.js       alamat Worker, daftar gambar, konstanta
src/util.js         helper DOM, kartu poster, panggilan API
src/store.js        simpanan lokal (tersimpan & riwayat)
src/detail.js       halaman detail anime
src/player.js       pemutar episode (sumber video, kualitas)
src/controls.js     kontrol di atas video (ketuk 2x, kecepatan, layar penuh)
src/profile.js      halaman profil
src/lists.js        daftar berhalaman (Movie, Cari, Lihat semua)
src/home.js         banner dan bagian beranda
src/movie.js        halaman Movie
src/jadwal.js       halaman jadwal
src/app.js          navigasi dan inisialisasi
public/img/         maskot dan logo
worker/worker.js    kode Worker (tanpa secret)
```

## Menjalankan

```
npm install
npm run dev      # server pengembangan
npm run build    # hasil di dist/
```

Butuh Node.js 20.19+ atau 22.12+.

## Deploy (Cloudflare Pages)

Hubungkan repo ini ke Cloudflare Pages dengan pengaturan:

- Build command: `npm run build`
- Build output directory: `dist`

Ubah `API` di `src/config.js` ke alamat Worker Anda sendiri.

## Worker

Salin `worker/worker.js` ke Worker Anda, lalu simpan API key Omnify sebagai **Secret** bernama
`OMNIFY_KEY`. Jangan menaruh key di repo.

## Lisensi

Kode: MIT (lihat `LICENSE`). Maskot dan logo di `public/img/` adalah aset Kitsunime milik pemilik
repo dan tidak otomatis tercakup lisensi kode. Data anime berasal dari Omnify API dan tunduk pada
ketentuan mereka.
