# NadaKita — Panduan Pemula

NadaKita adalah aplikasi musik PWA dengan identitas dan logo sendiri. Aplikasi ini memakai **HTML, CSS, dan JavaScript biasa**, tanpa framework dan tanpa proses build. Semua kode utama dapat dibaca di `SEMUA-KODE.md` atau langsung di setiap file.

## Isi proyek

```text
index.html           Struktur halaman dan pemutar
style.css            Tema gelap/terang, glassmorphism, dan layout responsif
app.js               Seluruh logika musik, playlist, YouTube, Audius, dan offline
manifest.json        Nama, ikon, dan konfigurasi instalasi PWA
service-worker.js    Cache aset aplikasi agar cangkang aplikasi bisa dibuka offline
PANDUAN.md           Panduan ini
SEMUA-KODE.md        Semua kode teks lengkap, disusun per file
icons/               Logo, artwork playlist, dan gambar latar
```

## 1. Menjalankan di komputer

PWA dan service worker membutuhkan **localhost atau HTTPS**. Jangan membuka `index.html` dengan doble-klik/`file://`.

1. Pasang Python dari <https://www.python.org/downloads/> jika belum ada.
2. Buka Terminal/Command Prompt di folder NadaKita.
3. Jalankan:

   ```bash
   python -m http.server 8080
   ```

   Di Windows, jika perintah di atas tidak dikenali:

   ```bash
   py -m http.server 8080
   ```

4. Buka <http://localhost:8080> di Chrome, Edge, atau browser modern lain.
5. Untuk berhenti, tekan `Ctrl+C` di terminal.

Tidak ada `npm install`, build command, atau database server.

## 2. Mengatur pencarian YouTube

Mode **Bebas/Audius dapat langsung dicoba tanpa API key**. Pencarian YouTube memerlukan YouTube Data API v3.

1. Buka <https://console.cloud.google.com/>.
2. Buat atau pilih project.
3. Buka **APIs & Services → Library**, lalu aktifkan **YouTube Data API v3**.
4. Buka **APIs & Services → Credentials → Create Credentials → API key**.
5. Salin key. Buka `app.js`, lalu ganti baris paling atas berikut:

   ```js
   YOUTUBE_API_KEY: "ISI_API_KEY_YOUTUBE_DI_SINI",
   ```

   menjadi:

   ```js
   YOUTUBE_API_KEY: "API_KEY_ANDA",
   ```

6. Simpan file dan muat ulang aplikasi.

### Wajib: batasi API key

API key di JavaScript browser dapat dilihat orang. Karena itu:

- Pada **Application restrictions**, pilih **Websites/HTTP referrers**.
- Pada **API restrictions**, pilih hanya **YouTube Data API v3**.
- Tambahkan alamat lokal dan domain hosting Anda, contoh:

  ```text
  http://localhost:8080/*
  https://USERNAME.github.io/*
  https://NAMA-SITUS.netlify.app/*
  ```

Pencarian memakai `search.list` dengan `type=video` dan `videoCategoryId=10`. Satu pencarian memakai sekitar **100 unit** dari kuota standar 10.000 unit/hari. Hasil pencarian disimpan 24 jam di `localStorage` untuk menghemat kuota. Tombol **Muat ulang** memaksa permintaan baru.

## 3. Cara membuat playlist offline

Fitur ini menyimpan **audio, judul, artis, durasi, dan cover** di IndexedDB browser, bukan di `localStorage` dan bukan di server.

1. Sambungkan perangkat ke internet.
2. Cari lagu Audius melalui mode **Bebas**.
3. Tekan tombol **+** pada lagu, lalu pilih atau buat playlist.
4. Buka **Library → Playlist kamu**, kemudian buka playlist tersebut.
5. Tekan **Jadikan offline**.
6. Tetap buka aplikasi sampai muncul pesan bahwa lagu siap diputar offline.

Keterangan tombol:

- **Jadikan offline**: mulai menyimpan lagu yang memenuhi syarat.
- **Mengunduh x/y**: proses sedang berjalan.
- **Lengkapi offline**: ada lagu baru/gagal yang perlu diproses.
- **Hapus offline**: playlist sudah tersedia offline; tekan untuk menghapus unduhannya.
- **Khusus Audius**: playlist tidak memiliki lagu Audius yang dapat disimpan.

Playlist yang tersedia offline mendapat tanda **● offline**. Lagu yang berhasil disimpan mendapat tanda **• offline**. Pemutar penuh juga menampilkan **● Tersedia offline**.

### Batasan penting

- **YouTube tidak pernah diunduh atau diekstrak audionya.** Video tetap diputar melalui YouTube IFrame Player API dan player tetap terlihat.
- Offline hanya memakai lagu Audius yang izin unduhnya aktif (`access.download`). Jika artis tidak mengizinkan, lagu tersebut dilewati dan dijelaskan di ringkasan.
- Cache offline adalah untuk pemutaran pribadi di aplikasi ini, bukan tombol ekspor MP3.
- Jika cover gagal diunduh, audio tetap disimpan dan aplikasi memakai gambar cadangan.

## 4. Mendengarkan saat internet mati

1. Setelah unduhan selesai, aktifkan mode pesawat atau matikan Wi-Fi/data.
2. Buka kembali NadaKita.
3. Pilih **Library → Musik offline**, atau buka playlist yang bertanda offline.
4. Tekan lagu untuk memutar. Pemutar akan memakai `blob:` dari IndexedDB, bukan stream internet.
5. Saat offline, **Home** juga menampilkan koleksi yang tersedia offline. Tombol Next/Previous hanya memakai antrian yang memiliki salinan lokal.

Agar penyimpanan tidak mudah dibersihkan browser:

- Pasang aplikasi sebagai PWA melalui **Install app/Add to Home Screen**.
- Jangan memilih **Clear site data** untuk NadaKita.
- Jaga ruang penyimpanan perangkat. Browser masih dapat menghapus data jika perangkat sangat kekurangan ruang atau pengguna membersihkannya manual.

### Menghapus unduhan

- **Satu lagu:** Library → Musik offline → ikon tempat sampah pada lagu.
- **Satu playlist:** buka playlist → **Hapus offline**. Jika tombol utama sedang bertuliskan **Lengkapi offline**, gunakan ikon tempat sampah di sampingnya.
- **Semua lagu:** Library → Musik offline → **Hapus semua**.
- Menghapus playlist juga membersihkan unduhan yang hanya terkait dengan playlist tersebut.

Browser menampilkan perkiraan pemakaian storage dan kuota di bagian **Musik offline**. Jika kuota penuh, hapus unduhan atau data aplikasi lain lalu coba lagi. Pesan CORS/koneksi berarti server audio tidak dapat dihubungi; aplikasi tidak akan menyimpan file setengah jadi sebagai lagu yang berhasil.

## 5. Cara deploy ke internet

Aplikasi ini statis. Pilih salah satu cara berikut.

### Cara termudah: Netlify

1. Pastikan semua file dan folder berada dalam satu folder, misalnya `nadakita`.
2. Buka <https://app.netlify.com/drop> dan masuk/daftar.
3. Seret folder `nadakita` ke halaman Netlify Drop.
4. Tunggu sampai mendapat alamat seperti `https://NAMA-SITUS.netlify.app`.
5. Buka alamat tersebut dan uji aplikasi.
6. Jika memakai YouTube, tambahkan `https://NAMA-SITUS.netlify.app/*` ke HTTP referrer API key.

Tidak ada build command dan tidak ada publish directory khusus; isi folder langsung menjadi situs.

### Alternatif: GitHub Pages

1. Buat repository baru di GitHub.
2. Upload **isi** folder NadaKita ke branch `main`. Pastikan `index.html` berada di root repository, bukan tersembunyi di dalam beberapa folder.
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/(root)`, lalu **Save**.
6. Tunggu alamat `https://USERNAME.github.io/NAMA-REPOSITORY/` aktif.
7. Tambahkan referrer berikut ke API key YouTube:

   ```text
   https://USERNAME.github.io/*
   ```

Jika repository berupa project page, path aplikasi sudah relatif sehingga tidak perlu mengubah `start_url`.

## 6. Memasang sebagai aplikasi

- **Android/Chrome:** buka menu **⋮ → Install app** atau **Add to Home screen**.
- **iPhone/Safari:** buka **Share → Add to Home Screen → Add**.
- **Desktop Chrome/Edge:** gunakan ikon instal di address bar atau menu browser.

Mode Audius memakai elemen `<audio>` dan Media Session API. Pada browser yang mendukung, kontrol play/pause, next, previous, dan seek dapat muncul di lock screen/notification. YouTube memakai IFrame Player dan **dapat berhenti saat layar dikunci atau browser masuk latar belakang**.

## 7. Jika ada masalah

| Masalah | Yang dilakukan |
|---|---|
| YouTube meminta API key | Isi `CONFIG.YOUTUBE_API_KEY` di bagian atas `app.js`. |
| YouTube error 403 | Periksa HTTP referrer, batasi hanya YouTube Data API v3, dan cek kuota Google Cloud. |
| Tombol offline nonaktif | Playlist harus memiliki lagu Audius. YouTube tidak dapat diunduh. |
| Lagu dilewati saat offline | Artis mungkin tidak mengaktifkan izin unduh. Cari lagu Audius lain yang mengizinkan unduhan. |
| Unduhan gagal/CORS | Ganti jaringan, coba lagi, atau tunggu host Audius tersedia. Jangan mematikan keamanan browser. |
| Penyimpanan penuh | Hapus unduhan dari **Musik offline** atau kosongkan ruang perangkat. |
| Tampilan masih versi lama | Tutup semua tab aplikasi, buka lagi, lalu reload. Saat mengubah kode, naikkan `CACHE_NAME` di `service-worker.js`. |
| Offline setelah deploy tidak jalan | Pastikan situs memakai HTTPS, service worker berhasil terdaftar, dan aplikasi pernah dibuka online sampai aset selesai di-cache. |

## 8. Peta kode singkat

- Konfigurasi API: bagian `CONFIG` paling atas di `app.js`.
- Penyimpanan playlist/favorit/riwayat: `localStorage`.
- Penyimpanan audio dan cover offline: IndexedDB `nadakita_offline_db`, object store `tracks`.
- Status playlist offline: `nadakita_offline_playlists`.
- Cache aplikasi/PWA: `service-worker.js`.
- Breakpoint desktop: `1024px`.
- Slider Explore: `#homeTracks`, `scroll-snap`, dan tombol `#explorePrev`/`#exploreNext`.

Logo NadaKita adalah monogram **N** bergaya gelombang suara dengan gradasi lime–ungu. Artwork playlist khusus berada di `icons/cover-*.svg`; playlist berisi lagu memakai cover lagu pertamanya.
