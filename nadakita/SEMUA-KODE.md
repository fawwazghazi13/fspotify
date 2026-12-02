# NadaKita — Semua Kode Lengkap per File

Dokumen ini dibuat dari file sumber terbaru, termasuk playlist offline. Salin setiap bagian ke nama file yang sama. File gambar biner (`PNG`/`JPG`) tidak bisa ditulis sebagai kode teks, tetapi tersedia utuh di dalam `nadakita-source-code.zip` dan folder `icons/`.

## Struktur

~~~text
index.html
style.css
app.js
manifest.json
service-worker.js
PANDUAN.md
icons/icon.svg
icons/icon-maskable.svg
icons/cover-favorites.svg
icons/cover-history.svg
icons/cover-new.svg
icons/cover-playlist.svg
icons/icon-192.png  (biner)
icons/icon-512.png  (biner)
icons/icon-maskable-512.png  (biner)
icons/ambient.jpg  (biner)
SEMUA-KODE.md
~~~

## `index.html`

~~~html
<!doctype html>
<html lang="id" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0b0d12">
  <meta name="description" content="NadaKita — dengarkan musik bebas dan YouTube dalam satu PWA.">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="NadaKita">
  <link rel="manifest" href="manifest.json">
  <link rel="icon" href="icons/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="icons/icon-192.png">
  <link rel="stylesheet" href="style.css">
  <script>
    try {
      const savedTheme = localStorage.getItem("nadakita_theme");
      if (savedTheme) document.documentElement.dataset.theme = savedTheme;
    } catch (_) {}
  </script>
  <script src="app.js" defer></script>
  <title>NadaKita — Musik untuk harimu</title>
</head>
<body>
  <div id="ambientTrack" class="ambient-track" aria-hidden="true"></div>
  <svg class="svg-sprite" aria-hidden="true">
    <symbol id="i-home" viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/></symbol>
    <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></symbol>
    <symbol id="i-library" viewBox="0 0 24 24"><path d="M4 3v18M9 3v18M14 4l5-1 3 17-5 1Z"/></symbol>
    <symbol id="i-play" viewBox="0 0 24 24"><path d="m8 5 11 7-11 7Z" fill="currentColor" stroke="none"/></symbol>
    <symbol id="i-pause" viewBox="0 0 24 24"><path d="M7 5h4v14H7zM14 5h4v14h-4z" fill="currentColor" stroke="none"/></symbol>
    <symbol id="i-next" viewBox="0 0 24 24"><path d="m6 5 10 7L6 19ZM18 5h2v14h-2z" fill="currentColor" stroke="none"/></symbol>
    <symbol id="i-prev" viewBox="0 0 24 24"><path d="m18 5-10 7 10 7ZM5 5h2v14H5z" fill="currentColor" stroke="none"/></symbol>
    <symbol id="i-heart" viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></symbol>
    <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
    <symbol id="i-shuffle" viewBox="0 0 24 24"><path d="M16 3h5v5M4 6h3c5 0 6 12 11 12h6M16 21h5v-5M4 18h3c2.2 0 3.4-1.8 4.5-3.8M14.5 8.5C15.7 6.7 17 6 19 6h2"/></symbol>
    <symbol id="i-repeat" viewBox="0 0 24 24"><path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/></symbol>
    <symbol id="i-volume" viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4ZM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/></symbol>
    <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
    <symbol id="i-queue" viewBox="0 0 24 24"><path d="M4 6h16M4 11h16M4 16h10M4 21h10"/></symbol>
    <symbol id="i-download" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 21h16"/></symbol>
    <symbol id="i-close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
    <symbol id="i-chevron-down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
    <symbol id="i-more" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="20" cy="12" r="1.5" fill="currentColor" stroke="none"/></symbol>
    <symbol id="i-trash" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6"/></symbol>
    <symbol id="i-edit" viewBox="0 0 24 24"><path d="m4 20 4-1 11-11-3-3L5 16ZM14 6l3 3"/></symbol>
  </svg>

  <div class="app-shell">
    <aside class="desktop-sidebar" aria-label="Navigasi desktop">
      <button class="brand sidebar-brand" type="button" data-go="home">
        <span class="sidebar-logo-mark" aria-hidden="true"><img src="icons/icon.svg" alt=""></span>
        <span>NadaKita</span>
      </button>
      <nav class="sidebar-nav">
        <button type="button" class="active" data-go="home"><svg class="icon"><use href="#i-home"/></svg><span>Home</span></button>
        <button type="button" data-go="search"><svg class="icon"><use href="#i-search"/></svg><span>Search</span></button>
        <button type="button" data-go="library"><svg class="icon"><use href="#i-library"/></svg><span>Library</span></button>
      </nav>
      <div class="sidebar-collection">
        <p>KOLEKSI</p>
        <button type="button" data-go="library"><svg class="icon"><use href="#i-heart"/></svg><span>Lagu favorit</span></button>
        <button type="button" data-go="library"><svg class="icon"><use href="#i-plus"/></svg><span>Playlist saya</span></button>
      </div>
      <div class="sidebar-profile">
        <span class="profile-avatar">NK</span>
        <span><strong>Tamu NadaKita</strong><small>Musik tersimpan lokal</small></span>
      </div>
    </aside>

    <header class="topbar">
      <button class="brand" type="button" data-go="home" aria-label="NadaKita, ke Beranda">
        <img class="brand-logo" src="icons/icon.svg" alt="">
        <span>NadaKita</span>
      </button>
      <strong id="desktopTopTitle" class="desktop-top-title">Home</strong>

      <div class="topbar-actions">
        <span id="connectionBadge" class="connection-badge" hidden>● Offline</span>
        <div class="mode-switch" aria-label="Pilih sumber musik">
          <button type="button" data-mode="free" class="active" aria-pressed="true">Bebas</button>
          <button type="button" data-mode="youtube" aria-pressed="false">YouTube</button>
        </div>
        <button id="themeToggle" class="icon-button" type="button" aria-label="Ganti ke mode terang" title="Ganti tema">
          <span id="themeIcon" aria-hidden="true">☀</span>
        </button>
      </div>
    </header>

    <div class="desktop-content-wrap">
    <main id="mainContent">
      <section id="view-home" class="view active" aria-labelledby="homeHeading">
        <div id="offlineNotice" class="notice" hidden>
          <strong>Kamu sedang offline.</strong>
          Lagu yang sudah diunduh tetap bisa diputar dari
          <button class="inline-link" type="button" data-go="library">Library → Musik offline</button>.
        </div>
        <div id="youtubeNotice" class="notice" hidden>
          <strong>Mode YouTube:</strong> pemutaran berhenti saat layar dikunci atau aplikasi berjalan di latar belakang.
        </div>

        <!-- Tata letak khusus HP -->
        <div class="mobile-home">
          <div class="mobile-welcome">
            <div>
              <p>Selamat datang di NadaKita</p>
              <h1 id="homeHeading">For You</h1>
            </div>
            <button class="profile-avatar mobile-avatar" type="button" data-go="library" aria-label="Buka Library">NK</button>
          </div>

          <section class="mobile-section" aria-labelledby="mobileRecommendationTitle">
            <div class="section-heading">
              <h2 id="mobileRecommendationTitle">Rekomendasi</h2>
              <button class="text-button" type="button" data-go="search">Lainnya</button>
            </div>
            <div id="mobileForYou" class="recommendation-carousel" aria-live="polite"></div>
          </section>

          <section class="mobile-section" aria-labelledby="mobilePlaylistTitle">
            <div class="section-heading">
              <h2 id="mobilePlaylistTitle">Playlist</h2>
              <button class="text-button" type="button" data-go="library">Lihat semua</button>
            </div>
            <div id="mobileHomePlaylists" class="album-carousel"></div>
          </section>

          <section class="mobile-section" aria-labelledby="homeSectionTitle">
            <div class="section-heading">
              <h2 id="homeSectionTitle">Explore</h2>
              <button id="refreshHome" class="text-button" type="button">Muat ulang</button>
            </div>
            <div class="explore-slider-shell">
              <div id="homeTracks" class="track-list explore-slider" aria-live="polite"></div>
              <button id="explorePrev" class="slider-arrow slider-prev" type="button" aria-label="Geser Explore ke kanan">‹</button>
              <button id="exploreNext" class="slider-arrow slider-next" type="button" aria-label="Geser Explore ke kiri">›</button>
            </div>
          </section>
        </div>

        <!-- Tata letak khusus laptop/PC -->
        <div class="desktop-home">
          <div class="hero">
            <div class="hero-copy">
              <p class="eyebrow">PILIHAN UNTUKMU</p>
              <h1 class="desktop-hero-title">Dengarkan lagu<br><span>trending</span> setiap saat.</h1>
              <p>Rekomendasi musik bebas dan YouTube, langsung dari browser.</p>
              <div class="hero-actions">
                <button id="heroPlayButton" class="primary-button" type="button" disabled>
                  <svg class="icon" aria-hidden="true"><use href="#i-play"/></svg>
                  Mulai dengarkan
                </button>
                <span id="heroModeLabel" class="hero-chip">Audius • tanpa API key</span>
              </div>
            </div>
            <div class="hero-disc" aria-hidden="true"><span></span></div>
          </div>

          <section class="content-section desktop-playlist-section" aria-labelledby="desktopPlaylistHeading">
            <div class="section-heading">
              <h2 id="desktopPlaylistHeading">Playlist</h2>
              <button class="text-button" type="button" data-go="library">Lihat semua</button>
            </div>
            <div id="desktopHomePlaylists" class="desktop-collection-grid"></div>
          </section>

          <section class="content-section" aria-labelledby="desktopHomeSectionTitle">
            <div class="section-heading">
              <h2 id="desktopHomeSectionTitle">Trending</h2>
              <button id="refreshHomeDesktop" class="text-button" type="button">Muat ulang</button>
            </div>
            <div id="desktopHomeTracks" class="track-list" aria-live="polite"></div>
          </section>
        </div>

        <section id="recentSection" class="content-section" hidden>
          <div class="section-heading"><h2>Baru diputar</h2></div>
          <div id="recentTracks" class="horizontal-list"></div>
        </section>
      </section>

      <section id="view-search" class="view" aria-labelledby="searchHeading" hidden>
        <div class="page-heading">
          <p class="eyebrow">JELAJAHI</p>
          <h1 id="searchHeading">Cari musik</h1>
        </div>
        <form id="searchForm" class="search-form" role="search">
          <svg class="icon" aria-hidden="true"><use href="#i-search"/></svg>
          <input id="searchInput" type="search" enterkeyhint="search" autocomplete="off" placeholder="Judul lagu atau nama artis…" aria-label="Kata kunci pencarian">
          <button type="submit">Cari</button>
        </form>
        <p id="searchHint" class="helper-text">Cari lagu dari Audius. Tanpa API key.</p>
        <div id="searchResults" class="track-list" aria-live="polite"></div>
      </section>

      <section id="view-library" class="view" aria-labelledby="libraryHeading" hidden>
        <div class="page-heading library-heading">
          <div>
            <p class="eyebrow">KOLEKSI KAMU</p>
            <h1 id="libraryHeading">Library</h1>
          </div>
          <button id="newPlaylistButton" class="primary-button compact" type="button">
            <svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg> Playlist
          </button>
        </div>

        <div class="stats-grid">
          <div class="stat-card"><strong id="favoriteCount">0</strong><span>Favorit</span></div>
          <div class="stat-card"><strong id="playlistCount">0</strong><span>Playlist</span></div>
          <div class="stat-card"><strong id="historyCount">0</strong><span>Riwayat</span></div>
        </div>

        <section class="content-section" aria-labelledby="offlineHeading">
          <div class="section-heading">
            <div>
              <p class="eyebrow">PENYIMPANAN PERANGKAT</p>
              <h2 id="offlineHeading">Musik offline</h2>
            </div>
            <button id="clearOfflineButton" class="text-button" type="button">Hapus semua</button>
          </div>
          <p id="offlineSummary" class="helper-text">Belum ada lagu yang diunduh.</p>
          <p id="offlineStorageHint" class="helper-text"></p>
          <div id="offlineTracks" class="track-list"></div>
        </section>

        <section class="content-section">
          <div class="section-heading"><h2>Playlist kamu</h2></div>
          <div id="playlistList" class="playlist-grid"></div>
        </section>

        <section class="content-section">
          <div class="section-heading"><h2>Lagu favorit</h2></div>
          <div id="favoriteTracks" class="track-list"></div>
        </section>

        <section class="content-section">
          <div class="section-heading">
            <h2>Riwayat putar</h2>
            <button id="clearHistoryButton" class="text-button" type="button">Hapus</button>
          </div>
          <div id="historyTracks" class="track-list"></div>
        </section>
      </section>
    </main>

    <aside class="desktop-right" aria-label="Rekomendasi artis">
      <div class="desktop-right-inner">
        <section class="glass-side-card">
          <div class="section-heading"><h2>Top Artis</h2></div>
          <div id="topArtistList" class="artist-list"></div>
        </section>
        <section class="glass-side-card now-playing-card">
          <p class="eyebrow">NOW PLAYING</p>
          <img id="desktopNowCover" src="icons/icon-192.png" alt="">
          <strong id="desktopNowTitle">Belum ada lagu</strong>
          <span id="desktopNowArtist">Pilih musik untuk mulai</span>
          <button id="desktopNowButton" class="secondary-button full-width" type="button" disabled>Buka pemutar</button>
        </section>
      </div>
    </aside>
    </div>

    <nav class="bottom-nav" aria-label="Navigasi utama">
      <button type="button" class="active" data-go="home" aria-current="page">
        <svg class="icon" aria-hidden="true"><use href="#i-home"/></svg><span>Home</span>
      </button>
      <button type="button" data-go="search">
        <svg class="icon" aria-hidden="true"><use href="#i-search"/></svg><span>Search</span>
      </button>
      <button type="button" data-go="library">
        <svg class="icon" aria-hidden="true"><use href="#i-library"/></svg><span>Library</span>
      </button>
    </nav>
  </div>

  <audio id="audioPlayer" preload="metadata"></audio>

  <section id="playerSheet" class="player-sheet is-mini source-free" aria-label="Pemutar musik" hidden>
    <div class="mini-content">
      <div class="mini-media-spacer" aria-hidden="true"></div>
      <button id="expandPlayerButton" class="mini-info" type="button" aria-label="Buka pemutar penuh">
        <strong id="miniTitle">Pilih lagu</strong>
        <span id="miniArtist">NadaKita</span>
      </button>
      <div class="mini-controls">
        <button id="miniPrev" class="icon-button" type="button" aria-label="Lagu sebelumnya"><svg class="icon"><use href="#i-prev"/></svg></button>
        <button id="miniPlay" class="mini-play" type="button" aria-label="Putar"><svg class="icon"><use href="#i-play"/></svg></button>
        <button id="miniNext" class="icon-button" type="button" aria-label="Lagu berikutnya"><svg class="icon"><use href="#i-next"/></svg></button>
      </div>
      <div id="miniProgress" class="mini-progress"></div>
    </div>

    <div class="full-content">
      <div class="full-header">
        <button id="collapsePlayerButton" class="icon-button" type="button" aria-label="Kecilkan pemutar">
          <svg class="icon"><use href="#i-chevron-down"/></svg>
        </button>
        <div><span>SEDANG DIPUTAR</span><strong id="playerSourceLabel">Musik Bebas</strong></div>
        <button id="queueButton" class="icon-button" type="button" aria-label="Lihat antrian">
          <svg class="icon"><use href="#i-queue"/></svg>
        </button>
      </div>

      <div id="persistentMedia" class="persistent-media">
        <img id="playerCover" alt="Cover lagu">
        <div id="youtubeWrap" class="youtube-wrap">
          <div id="youtubePlayer"></div>
        </div>
      </div>

      <div class="full-rest">
      <div class="full-info">
        <div>
          <h2 id="fullTitle">Pilih lagu</h2>
          <p id="fullArtist">NadaKita</p>
          <span id="playerOfflineBadge" class="offline-badge" hidden>● Tersedia offline</span>
        </div>
        <button id="fullLikeButton" class="icon-button like-button" type="button" aria-label="Tambah ke favorit">
          <svg class="icon"><use href="#i-heart"/></svg>
        </button>
      </div>

      <div class="timeline">
        <input id="seekBar" type="range" min="0" max="1000" value="0" step="1" aria-label="Posisi lagu">
        <div class="time-labels"><span id="currentTime">0:00</span><span id="duration">0:00</span></div>
      </div>

      <div class="main-controls">
        <button id="shuffleButton" class="icon-button toggle-button" type="button" aria-label="Shuffle" aria-pressed="false"><svg class="icon"><use href="#i-shuffle"/></svg></button>
        <button id="prevButton" class="icon-button big-control" type="button" aria-label="Lagu sebelumnya"><svg class="icon"><use href="#i-prev"/></svg></button>
        <button id="playButton" class="play-button" type="button" aria-label="Putar"><svg class="icon"><use href="#i-play"/></svg></button>
        <button id="nextButton" class="icon-button big-control" type="button" aria-label="Lagu berikutnya"><svg class="icon"><use href="#i-next"/></svg></button>
        <button id="repeatButton" class="icon-button toggle-button" type="button" aria-label="Ulangi: mati" aria-pressed="false"><svg class="icon"><use href="#i-repeat"/></svg><span id="repeatOneBadge" class="repeat-badge" hidden>1</span></button>
      </div>

      <div class="volume-row">
        <svg class="icon" aria-hidden="true"><use href="#i-volume"/></svg>
        <input id="volumeBar" type="range" min="0" max="1" value="1" step="0.01" aria-label="Volume">
      </div>

      <div class="player-actions">
        <button id="addToPlaylistButton" class="secondary-button" type="button"><svg class="icon"><use href="#i-plus"/></svg> Playlist</button>
        <button id="sleepTimerButton" class="secondary-button" type="button"><svg class="icon"><use href="#i-clock"/></svg><span id="sleepTimerLabel">Sleep timer</span></button>
      </div>
      <p id="playerYoutubeWarning" class="player-warning" hidden>Mode YouTube berhenti saat layar dikunci.</p>
      </div>
    </div>
  </section>

  <dialog id="playlistDialog" class="app-dialog">
    <form id="playlistForm">
      <div class="dialog-heading"><h2 id="playlistDialogTitle">Playlist baru</h2><button type="button" class="icon-button" data-close="playlistDialog" aria-label="Tutup"><svg class="icon"><use href="#i-close"/></svg></button></div>
      <input type="hidden" id="playlistId">
      <label class="field-label" for="playlistName">Nama playlist</label>
      <input id="playlistName" class="text-field" maxlength="60" required placeholder="Contoh: Teman belajar">
      <div class="dialog-actions"><button type="button" class="secondary-button" data-close="playlistDialog">Batal</button><button class="primary-button" type="submit">Simpan</button></div>
    </form>
  </dialog>

  <dialog id="addToPlaylistDialog" class="app-dialog">
    <div class="dialog-heading"><h2>Tambah ke playlist</h2><button type="button" class="icon-button" data-close="addToPlaylistDialog" aria-label="Tutup"><svg class="icon"><use href="#i-close"/></svg></button></div>
    <div id="playlistChoices" class="playlist-choices"></div>
    <button id="createAndAddButton" class="primary-button full-width" type="button"><svg class="icon"><use href="#i-plus"/></svg> Buat playlist baru</button>
  </dialog>

  <dialog id="playlistDetailDialog" class="app-dialog detail-dialog">
    <div class="dialog-heading"><div><p class="eyebrow">PLAYLIST</p><h2 id="detailPlaylistName"></h2></div><button type="button" class="icon-button" data-close="playlistDetailDialog" aria-label="Tutup"><svg class="icon"><use href="#i-close"/></svg></button></div>
    <p id="detailPlaylistMeta" class="helper-text"></p>
    <p class="helper-text">Offline hanya untuk lagu Audius yang diizinkan untuk diunduh oleh artisnya. YouTube tidak bisa disimpan offline.</p>
    <div class="dialog-actions detail-actions">
      <button id="playPlaylistButton" class="primary-button" type="button">Putar semua</button>
      <button id="offlinePlaylistButton" class="secondary-button" type="button"><svg class="icon"><use href="#i-download"/></svg><span id="offlinePlaylistLabel">Offline</span></button>
      <button id="removeOfflineButton" class="icon-button danger" type="button" aria-label="Hapus unduhan offline" title="Hapus unduhan offline" hidden><svg class="icon"><use href="#i-trash"/></svg></button>
      <button id="editPlaylistButton" class="icon-button" type="button" aria-label="Edit nama playlist"><svg class="icon"><use href="#i-edit"/></svg></button>
      <button id="deletePlaylistButton" class="icon-button danger" type="button" aria-label="Hapus playlist"><svg class="icon"><use href="#i-trash"/></svg></button>
    </div>
    <div id="detailPlaylistTracks" class="track-list"></div>
  </dialog>

  <dialog id="queueDialog" class="app-dialog">
    <div class="dialog-heading"><h2>Antrian putar</h2><button type="button" class="icon-button" data-close="queueDialog" aria-label="Tutup"><svg class="icon"><use href="#i-close"/></svg></button></div>
    <div id="queueTracks" class="track-list"></div>
  </dialog>

  <dialog id="sleepDialog" class="app-dialog">
    <div class="dialog-heading"><div><p class="eyebrow">WAKTU TIDUR</p><h2>Sleep timer</h2></div><button type="button" class="icon-button" data-close="sleepDialog" aria-label="Tutup"><svg class="icon"><use href="#i-close"/></svg></button></div>
    <p class="helper-text">Musik akan berhenti otomatis saat waktu habis.</p>
    <div class="timer-options">
      <button type="button" data-minutes="15">15 menit</button><button type="button" data-minutes="30">30 menit</button><button type="button" data-minutes="45">45 menit</button><button type="button" data-minutes="60">60 menit</button>
    </div>
    <label class="field-label" for="customMinutes">Atau masukkan menit</label>
    <div class="custom-timer"><input id="customMinutes" class="text-field" type="number" min="1" max="180" placeholder="Contoh: 20"><button id="setCustomTimer" class="primary-button" type="button">Mulai</button></div>
    <button id="cancelSleepTimer" class="text-button danger-text full-width" type="button">Matikan timer</button>
  </dialog>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>
</body>
</html>
~~~

## `style.css`

~~~css
:root {
  color-scheme: dark;
  --bg: #0b0d12;
  --surface: #131720;
  --surface-2: #1b202b;
  --surface-3: #252c38;
  --text: #f5f7f2;
  --muted: #9ba4b2;
  --line: rgba(255, 255, 255, .09);
  --primary: #c6ff78;
  --primary-strong: #a9ed52;
  --on-primary: #12170d;
  --accent: #a78bfa;
  --danger: #ff7b8a;
  --shadow: 0 18px 50px rgba(0, 0, 0, .42);
  --nav-height: 68px;
  --radius: 20px;
}

html[data-theme="light"] {
  color-scheme: light;
  --bg: #f5f6f0;
  --surface: #ffffff;
  --surface-2: #ecefe5;
  --surface-3: #dfe4d7;
  --text: #171a16;
  --muted: #656d63;
  --line: rgba(20, 28, 18, .11);
  --primary: #78bd32;
  --primary-strong: #68a82a;
  --on-primary: #ffffff;
  --accent: #7652cf;
  --danger: #c93f55;
  --shadow: 0 18px 50px rgba(32, 40, 28, .16);
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  min-height: 100dvh;
  background:
    radial-gradient(circle at 85% -5%, rgba(139, 92, 246, .15), transparent 32rem),
    radial-gradient(circle at -10% 25%, rgba(198, 255, 120, .07), transparent 28rem),
    var(--bg);
  color: var(--text);
  font-family: Inter, ui-rounded, "SF Pro Rounded", "Segoe UI", system-ui, -apple-system, sans-serif;
  line-height: 1.5;
  -webkit-tap-highlight-color: transparent;
}

button, input { font: inherit; }
button { color: inherit; }
button, a, input { -webkit-tap-highlight-color: transparent; }
button { cursor: pointer; }
button:disabled { cursor: not-allowed; opacity: .45; }
img { display: block; max-width: 100%; }
[hidden] { display: none !important; }
.svg-sprite { position: absolute; width: 0; height: 0; overflow: hidden; }
.icon {
  width: 23px;
  height: 23px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex: 0 0 auto;
}

:focus-visible {
  outline: 3px solid var(--primary);
  outline-offset: 3px;
}

.topbar {
  position: sticky;
  z-index: 30;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 72px;
  padding: calc(10px + env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) 10px max(16px, env(safe-area-inset-left));
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 86%, transparent);
  backdrop-filter: blur(18px);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 3px;
  border: 0;
  background: none;
  font-size: 1.2rem;
  font-weight: 850;
  letter-spacing: -.04em;
}
.brand-logo { width: 39px; height: 39px; filter: drop-shadow(0 5px 14px rgba(167, 139, 250, .2)); }
.topbar-actions, .mode-switch { display: flex; align-items: center; }
.topbar-actions { gap: 8px; }
.mode-switch {
  gap: 3px;
  padding: 4px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
}
.mode-switch button {
  min-height: 36px;
  padding: 6px 12px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-size: .78rem;
  font-weight: 750;
  transition: background .2s, color .2s, transform .2s;
}
.mode-switch button.active {
  background: var(--primary);
  color: var(--on-primary);
  box-shadow: 0 4px 16px rgba(198, 255, 120, .14);
}
.mode-switch button:active { transform: scale(.95); }

.icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  transition: background .2s, color .2s, transform .15s;
}
.icon-button:hover { background: var(--surface-2); }
.icon-button:active { transform: scale(.9); }
#themeToggle { border: 1px solid var(--line); background: var(--surface); font-size: 1.1rem; }

main {
  width: 100%;
  max-width: 900px;
  min-height: 70vh;
  margin: 0 auto;
  padding: 24px 16px calc(180px + env(safe-area-inset-bottom));
}
.view { animation: view-in .3s ease both; }
.hero { padding: 22px 2px 30px; }
.eyebrow {
  margin: 0 0 7px;
  color: var(--primary);
  font-size: .68rem;
  font-weight: 850;
  letter-spacing: .15em;
}
.hero h1, .page-heading h1 {
  margin: 0;
  font-size: clamp(2.15rem, 9vw, 4.2rem);
  line-height: 1.02;
  letter-spacing: -.065em;
}
.hero h1 span { color: var(--primary); }
.hero > p:last-child { max-width: 480px; margin: 18px 0 0; color: var(--muted); }
.page-heading { padding: 20px 2px 24px; }
.page-heading h1 { font-size: clamp(2rem, 8vw, 3.4rem); }
.library-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }

.notice, .player-warning {
  padding: 12px 14px;
  border: 1px solid color-mix(in srgb, var(--primary) 28%, var(--line));
  border-radius: 14px;
  background: color-mix(in srgb, var(--primary) 8%, var(--surface));
  color: var(--muted);
  font-size: .82rem;
}
.notice { margin-bottom: 24px; }
.notice strong { color: var(--text); }
.content-section { margin-top: 28px; }
.section-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; margin-bottom: 13px; }
.section-heading h2 { margin: 0; font-size: 1.25rem; letter-spacing: -.025em; }
.section-heading .eyebrow { margin-bottom: 4px; }

.primary-button, .secondary-button, .text-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 46px;
  border-radius: 999px;
  font-weight: 800;
  transition: transform .15s, background .2s;
}
.primary-button {
  padding: 11px 20px;
  border: 0;
  background: var(--primary);
  color: var(--on-primary);
}
.primary-button:hover { background: var(--primary-strong); }
.primary-button .icon { width: 19px; }
.primary-button.compact { min-height: 42px; padding: 8px 14px; font-size: .83rem; }
.secondary-button {
  padding: 10px 16px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--text);
}
.secondary-button .icon { width: 19px; }
.text-button { min-height: 40px; padding: 7px 4px; border: 0; background: none; color: var(--primary); font-size: .82rem; }
.primary-button:active, .secondary-button:active { transform: scale(.96); }
.full-width { width: 100%; }
.danger { color: var(--danger); }
.danger-text { color: var(--danger); }

.track-list { display: grid; gap: 8px; }
.track-item {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 5px;
  padding: 7px;
  border: 1px solid transparent;
  border-radius: 17px;
  background: color-mix(in srgb, var(--surface) 76%, transparent);
  transition: border-color .2s, background .2s, transform .2s;
}
.track-item:hover { border-color: var(--line); background: var(--surface); }
.track-item.is-current { border-color: color-mix(in srgb, var(--primary) 45%, transparent); background: color-mix(in srgb, var(--primary) 7%, var(--surface)); }
.track-play {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  gap: 12px;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
}
.track-cover-wrap { position: relative; flex: 0 0 auto; }
.track-cover {
  width: 57px;
  height: 57px;
  border-radius: 13px;
  object-fit: cover;
  background: var(--surface-3);
}
.track-play-indicator {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  border-radius: 13px;
  background: rgba(0, 0, 0, .42);
  color: white;
  opacity: 0;
  transition: opacity .2s;
}
.track-play:hover .track-play-indicator, .is-current .track-play-indicator { opacity: 1; }
.track-play-indicator .icon { width: 25px; height: 25px; }
.track-copy { min-width: 0; flex: 1; }
.track-title, .track-artist { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.track-title { display: block; font-size: .92rem; font-weight: 750; }
.track-artist { display: block; margin-top: 3px; color: var(--muted); font-size: .77rem; }
.track-duration { color: var(--muted); font-size: .7rem; font-variant-numeric: tabular-nums; }
.track-item > .icon-button { width: 40px; height: 44px; flex: 0 0 40px; }
.track-item > .icon-button .icon { width: 20px; }
.like-button.active { color: var(--danger); }
.like-button.active .icon { fill: currentColor; }
.empty-state { padding: 28px 18px; border: 1px dashed var(--line); border-radius: var(--radius); color: var(--muted); text-align: center; }
.empty-state strong { display: block; margin-bottom: 5px; color: var(--text); }
.loading { padding: 24px; color: var(--muted); text-align: center; }
.spinner {
  display: inline-block;
  width: 22px;
  height: 22px;
  margin-right: 8px;
  border: 2px solid var(--line);
  border-top-color: var(--primary);
  border-radius: 50%;
  vertical-align: middle;
  animation: spin .8s linear infinite;
}

.horizontal-list { display: grid; grid-auto-columns: 142px; grid-auto-flow: column; gap: 12px; overflow-x: auto; padding: 2px 2px 12px; scroll-snap-type: x mandatory; scrollbar-width: none; }
.horizontal-list::-webkit-scrollbar { display: none; }
.recent-card { min-width: 0; padding: 0; border: 0; background: none; text-align: left; scroll-snap-align: start; }
.recent-card img { width: 142px; height: 142px; border-radius: 19px; object-fit: cover; background: var(--surface-2); transition: transform .2s; }
.recent-card:active img { transform: scale(.96); }
.recent-card strong, .recent-card span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.recent-card strong { margin-top: 9px; font-size: .85rem; }
.recent-card span { color: var(--muted); font-size: .74rem; }

.search-form {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 56px;
  padding: 5px 6px 5px 16px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--surface);
}
.search-form:focus-within { border-color: var(--primary); }
.search-form > .icon { color: var(--muted); }
.search-form input { flex: 1; min-width: 0; height: 44px; border: 0; outline: 0; background: transparent; color: var(--text); }
.search-form input::placeholder { color: var(--muted); }
.search-form button { min-height: 44px; padding: 8px 16px; border: 0; border-radius: 13px; background: var(--primary); color: var(--on-primary); font-weight: 800; }
.helper-text { color: var(--muted); font-size: .8rem; }
#searchHint { margin: 10px 3px 22px; }
.stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin-bottom: 28px; }
.stat-card { padding: 16px 12px; border: 1px solid var(--line); border-radius: 17px; background: var(--surface); }
.stat-card strong, .stat-card span { display: block; }
.stat-card strong { color: var(--primary); font-size: 1.5rem; }
.stat-card span { color: var(--muted); font-size: .72rem; }
.playlist-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.playlist-card { min-width: 0; padding: 16px; border: 1px solid var(--line); border-radius: 18px; background: linear-gradient(145deg, var(--surface-2), var(--surface)); text-align: left; }
.playlist-card-icon { display: grid; place-items: center; width: 44px; height: 44px; margin-bottom: 18px; border-radius: 13px; background: color-mix(in srgb, var(--accent) 20%, var(--surface)); color: var(--accent); font-size: 1.35rem; }
.playlist-card strong, .playlist-card span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.playlist-card span { margin-top: 4px; color: var(--muted); font-size: .75rem; }

.bottom-nav {
  position: fixed;
  z-index: 40;
  right: 0;
  bottom: 0;
  left: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  height: calc(var(--nav-height) + env(safe-area-inset-bottom));
  padding: 5px max(12px, env(safe-area-inset-right)) env(safe-area-inset-bottom) max(12px, env(safe-area-inset-left));
  border-top: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 92%, transparent);
  backdrop-filter: blur(20px);
}
.bottom-nav button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; min-height: 56px; border: 0; background: none; color: var(--muted); font-size: .67rem; font-weight: 700; }
.bottom-nav button.active { color: var(--primary); }
.bottom-nav .icon { width: 24px; height: 24px; transition: transform .2s; }
.bottom-nav button.active .icon { transform: translateY(-2px); }

.player-sheet {
  position: fixed;
  z-index: 60;
  background: var(--surface);
  box-shadow: var(--shadow);
  transition: border-radius .25s, background .2s;
}
.player-sheet.is-mini {
  right: 10px;
  bottom: calc(var(--nav-height) + env(safe-area-inset-bottom) + 8px);
  left: 10px;
  height: 76px;
  max-width: 860px;
  margin: 0 auto;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 20px;
  animation: mini-in .25s ease both;
}
.mini-content { position: absolute; inset: 0; display: flex; align-items: center; gap: 6px; padding: 8px 7px 8px 0; }
.mini-media-spacer { flex: 0 0 110px; height: 58px; }
.mini-info { flex: 1; min-width: 0; align-self: stretch; padding: 6px 0; border: 0; background: none; text-align: left; }
.mini-info strong, .mini-info span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mini-info strong { font-size: .84rem; }
.mini-info span { margin-top: 5px; color: var(--muted); font-size: .7rem; }
.mini-controls { display: flex; align-items: center; flex: 0 0 auto; }
.mini-controls .icon-button { width: 39px; height: 46px; }
.mini-controls .icon { width: 21px; }
.mini-play { display: grid; place-items: center; width: 43px; height: 46px; padding: 0; border: 0; background: none; color: var(--primary); }
.mini-progress { position: absolute; right: 12px; bottom: 0; left: 12px; height: 2px; background: var(--line); }
.mini-progress::after { content: ""; display: block; width: var(--progress, 0%); height: 100%; background: var(--primary); }
.full-content { height: 100%; }
.is-mini .full-content { overflow: hidden; }
.is-mini .full-header, .is-mini .full-rest { display: none; }
.is-mini .persistent-media { width: 96px; height: 58px; margin: 9px 0 0 8px; border-radius: 13px; }

.player-sheet.is-full { inset: 0; overflow: hidden; border-radius: 0; background: var(--bg); }
.is-full .mini-content { display: none; }
.is-full .full-content {
  width: 100%;
  max-width: 620px;
  margin: 0 auto;
  padding: 0 22px calc(30px + env(safe-area-inset-bottom));
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.full-header { display: flex; align-items: center; justify-content: space-between; min-height: calc(66px + env(safe-area-inset-top)); padding-top: env(safe-area-inset-top); }
.full-header > div { display: flex; flex-direction: column; align-items: center; }
.full-header span { color: var(--muted); font-size: .58rem; font-weight: 800; letter-spacing: .14em; }
.full-header strong { margin-top: 2px; font-size: .8rem; }
.persistent-media { position: relative; overflow: hidden; flex: 0 0 auto; background: var(--surface-3); box-shadow: 0 16px 40px rgba(0, 0, 0, .28); }
.is-full.source-free .persistent-media { width: min(calc(100vw - 44px), 390px); height: min(calc(100vw - 44px), 390px); margin: 10px auto 25px; border-radius: 27px; }
.is-full.source-youtube .persistent-media { width: min(calc(100vw - 44px), 620px); height: auto; aspect-ratio: 16 / 9; margin: 12px auto 24px; border-radius: 20px; background: #000; }
.persistent-media > img { width: 100%; height: 100%; object-fit: cover; }
.youtube-wrap, .youtube-wrap iframe { width: 100%; height: 100%; }
.youtube-wrap { background: #000; }
.youtube-wrap iframe { display: block; border: 0; }
.source-free .youtube-wrap { display: none; }
.source-youtube .persistent-media > img { display: none; }
.full-info { display: flex; align-items: center; gap: 12px; }
.full-info > div { flex: 1; min-width: 0; }
.full-info h2 { margin: 0; overflow: hidden; font-size: 1.45rem; letter-spacing: -.035em; text-overflow: ellipsis; white-space: nowrap; }
.full-info p { margin: 5px 0 0; overflow: hidden; color: var(--muted); font-size: .9rem; text-overflow: ellipsis; white-space: nowrap; }
.full-info .like-button { width: 48px; height: 48px; }
.timeline { margin-top: 20px; }
input[type="range"] { width: 100%; height: 24px; margin: 0; accent-color: var(--primary); cursor: pointer; }
.time-labels { display: flex; justify-content: space-between; margin-top: -2px; color: var(--muted); font-size: .69rem; font-variant-numeric: tabular-nums; }
.main-controls { display: flex; align-items: center; justify-content: space-between; gap: 4px; margin-top: 12px; }
.main-controls .icon-button { width: 48px; height: 52px; }
.main-controls .big-control .icon { width: 30px; height: 30px; }
.play-button { display: grid; place-items: center; width: 68px; height: 68px; padding: 0; border: 0; border-radius: 50%; background: var(--primary); color: var(--on-primary); box-shadow: 0 10px 28px color-mix(in srgb, var(--primary) 22%, transparent); transition: transform .15s; }
.play-button:active { transform: scale(.92); }
.play-button .icon { width: 31px; height: 31px; }
.toggle-button { position: relative; color: var(--muted); }
.toggle-button.active { color: var(--primary); background: color-mix(in srgb, var(--primary) 10%, transparent); }
.repeat-badge { position: absolute; top: 4px; right: 3px; display: grid; place-items: center; width: 15px; height: 15px; border-radius: 50%; background: var(--primary); color: var(--on-primary); font-size: .58rem; font-weight: 900; }
.volume-row { display: flex; align-items: center; gap: 11px; max-width: 340px; margin: 14px auto 0; color: var(--muted); }
.volume-row .icon { width: 20px; }
.player-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 17px; }
.player-actions .secondary-button { min-width: 0; padding-inline: 10px; font-size: .8rem; }
.player-warning { margin: 15px 0 0; text-align: center; }

.app-dialog {
  width: min(calc(100% - 28px), 520px);
  max-height: min(82dvh, 720px);
  padding: 21px;
  overflow-y: auto;
  border: 1px solid var(--line);
  border-radius: 24px;
  background: var(--surface);
  color: var(--text);
  box-shadow: var(--shadow);
}
.app-dialog::backdrop { background: rgba(0, 0, 0, .67); backdrop-filter: blur(5px); }
.app-dialog[open] { animation: dialog-in .2s ease both; }
.dialog-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 19px; }
.dialog-heading h2 { margin: 0; font-size: 1.35rem; letter-spacing: -.03em; }
.dialog-heading .eyebrow { margin-bottom: 4px; }
.dialog-heading > .icon-button { margin: -7px -7px 0 0; }
.field-label { display: block; margin: 14px 0 7px; color: var(--muted); font-size: .8rem; font-weight: 700; }
.text-field { width: 100%; min-height: 49px; padding: 11px 13px; border: 1px solid var(--line); border-radius: 13px; outline: 0; background: var(--surface-2); color: var(--text); }
.text-field:focus { border-color: var(--primary); }
.dialog-actions { display: flex; align-items: center; justify-content: flex-end; gap: 9px; margin-top: 20px; }
.playlist-choices { display: grid; gap: 8px; margin-bottom: 15px; }
.playlist-choice { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; min-height: 52px; padding: 11px 14px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface-2); text-align: left; }
.playlist-choice span { color: var(--muted); font-size: .75rem; }
.detail-dialog { width: min(calc(100% - 20px), 650px); }
.detail-actions { justify-content: flex-start; margin: 12px 0 20px; }
.detail-actions .icon-button { border: 1px solid var(--line); }
.timer-options { display: grid; grid-template-columns: repeat(2, 1fr); gap: 9px; margin: 18px 0; }
.timer-options button { min-height: 50px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface-2); font-weight: 750; }
.timer-options button:hover { border-color: var(--primary); color: var(--primary); }
.custom-timer { display: flex; gap: 8px; }
.custom-timer .primary-button { flex: 0 0 auto; }
#cancelSleepTimer { margin-top: 13px; }
.toast {
  position: fixed;
  z-index: 120;
  right: 16px;
  bottom: calc(var(--nav-height) + env(safe-area-inset-bottom) + 96px);
  left: 16px;
  max-width: 520px;
  margin: 0 auto;
  padding: 13px 17px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--text);
  color: var(--bg);
  box-shadow: var(--shadow);
  font-size: .84rem;
  font-weight: 700;
  text-align: center;
  opacity: 0;
  pointer-events: none;
  transform: translateY(12px);
  transition: opacity .2s, transform .2s;
}
.toast.show { opacity: 1; transform: translateY(0); }

@keyframes spin { to { transform: rotate(360deg); } }
@keyframes view-in { from { opacity: 0; transform: translateY(7px); } }
@keyframes mini-in { from { opacity: 0; transform: translateY(12px); } }
@keyframes dialog-in { from { opacity: 0; transform: translateY(10px) scale(.98); } }

@media (min-width: 650px) {
  main { padding-inline: 24px; }
  .track-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .track-list .empty-state, .track-list .loading { grid-column: 1 / -1; }
  .playlist-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .hero { padding-top: 42px; }
}

@media (max-width: 420px) {
  .brand > span { display: none; }
  .topbar { gap: 7px; padding-right: 10px; padding-left: 10px; }
  .mode-switch button { padding-inline: 10px; }
  .topbar-actions { gap: 5px; }
  main { padding-right: 12px; padding-left: 12px; }
  .track-item { gap: 2px; padding-right: 4px; }
  .track-item > .icon-button { width: 36px; flex-basis: 36px; }
  .track-duration { display: none; }
  .mini-controls .icon-button:first-child { display: none; }
  .mini-info { padding-left: 2px; }
  .is-full .full-content { padding-right: 18px; padding-left: 18px; }
  .is-full.source-free .persistent-media { width: min(calc(100vw - 36px), 390px); height: min(calc(100vw - 36px), 390px); }
  .is-full.source-youtube .persistent-media { width: calc(100vw - 36px); height: auto; aspect-ratio: 16 / 9; }
}

@media (max-height: 700px) and (min-width: 421px) {
  .is-full.source-free .persistent-media { width: 270px; height: 270px; margin-bottom: 15px; }
  .full-info h2 { font-size: 1.25rem; }
  .timeline { margin-top: 10px; }
  .main-controls { margin-top: 5px; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
/* ==========================================================
   GLASS UI — lapisan glassmorphism di atas tema yang sudah ada
   ========================================================= */
:root {
  --glass-bg: rgba(19, 23, 32, .58);
  --glass-bg-strong: rgba(14, 17, 24, .8);
  --glass-soft: rgba(255, 255, 255, .065);
  --glass-border: rgba(255, 255, 255, .14);
  --glass-highlight: rgba(255, 255, 255, .11);
  --glass-shadow: 0 20px 55px rgba(0, 0, 0, .3);
  --glass-blur: 24px;
}

html[data-theme="light"] {
  --glass-bg: rgba(255, 255, 255, .58);
  --glass-bg-strong: rgba(250, 252, 247, .82);
  --glass-soft: rgba(255, 255, 255, .34);
  --glass-border: rgba(255, 255, 255, .72);
  --glass-highlight: rgba(255, 255, 255, .72);
  --glass-shadow: 0 20px 55px rgba(47, 53, 39, .14);
}

body {
  isolation: isolate;
  background: #0b0d12;
}

html[data-theme="light"] body { background: #e9ede3; }

body::before {
  content: "";
  position: fixed;
  z-index: 0;
  inset: -24px;
  pointer-events: none;
  background:
    linear-gradient(180deg, rgba(7, 9, 13, .28), rgba(7, 9, 13, .78)),
    url("icons/ambient.jpg") center / cover no-repeat;
  transform: scale(1.035);
  opacity: .8;
}

html[data-theme="light"] body::before {
  background:
    linear-gradient(180deg, rgba(245, 247, 240, .25), rgba(239, 243, 233, .82)),
    url("icons/ambient.jpg") center / cover no-repeat;
  opacity: .5;
}

body::after {
  content: "";
  position: fixed;
  z-index: 0;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(circle at 12% 16%, rgba(198, 255, 120, .12), transparent 27rem),
    radial-gradient(circle at 90% 42%, rgba(167, 139, 250, .15), transparent 30rem);
}

.ambient-track {
  position: fixed;
  z-index: 0;
  inset: -90px;
  pointer-events: none;
  background-position: center;
  background-size: cover;
  filter: blur(65px) saturate(1.45);
  opacity: 0;
  transform: scale(1.12);
  transition: opacity 1s ease, background-image 1s ease;
}

body.has-track .ambient-track { opacity: .28; }
html[data-theme="light"] body.has-track .ambient-track { opacity: .17; }
.app-shell { position: relative; z-index: 1; }

/* Panel kaca utama */
.topbar,
.mode-switch,
.search-form,
.track-item,
.stat-card,
.playlist-card,
.app-dialog,
.secondary-button,
.bottom-nav,
.player-sheet.is-mini,
.toast {
  border-color: var(--glass-border);
  background: var(--glass-bg);
  box-shadow: inset 0 1px 0 var(--glass-highlight), var(--glass-shadow);
  backdrop-filter: blur(var(--glass-blur)) saturate(145%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(145%);
}

.topbar {
  background: color-mix(in srgb, var(--bg) 52%, transparent);
  box-shadow: 0 8px 30px rgba(0, 0, 0, .1);
}

.mode-switch {
  box-shadow: inset 0 1px 0 var(--glass-highlight), 0 8px 24px rgba(0, 0, 0, .12);
}

.mode-switch button.active {
  box-shadow: 0 5px 18px rgba(198, 255, 120, .2), inset 0 1px 0 rgba(255, 255, 255, .35);
}

/* Hero seperti kartu kaca pada referensi */
.hero {
  position: relative;
  min-height: 258px;
  margin-top: 8px;
  padding: 29px 26px;
  overflow: hidden;
  border: 1px solid var(--glass-border);
  border-radius: 31px;
  background:
    linear-gradient(125deg, rgba(255, 255, 255, .15), rgba(255, 255, 255, .035) 52%, rgba(167, 139, 250, .09)),
    color-mix(in srgb, var(--surface) 28%, transparent);
  box-shadow: inset 0 1px 0 var(--glass-highlight), var(--glass-shadow);
  backdrop-filter: blur(28px) saturate(150%);
  -webkit-backdrop-filter: blur(28px) saturate(150%);
}

html[data-theme="light"] .hero {
  background: linear-gradient(125deg, rgba(255, 255, 255, .68), rgba(255, 255, 255, .25));
}

.hero::before {
  content: "";
  position: absolute;
  top: -100px;
  left: -75px;
  width: 240px;
  height: 240px;
  border-radius: 50%;
  pointer-events: none;
  background: rgba(198, 255, 120, .13);
  filter: blur(20px);
}

.hero::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(110deg, rgba(255, 255, 255, .09), transparent 32%);
}

.hero-copy { position: relative; z-index: 2; max-width: 78%; }
.hero h1 { font-size: clamp(2.05rem, 8.2vw, 3.7rem); }
.hero > .hero-copy > p:not(.eyebrow) { max-width: 350px; margin-top: 14px; font-size: .88rem; }
.hero-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 21px; }
.hero-actions .primary-button { min-height: 46px; padding-inline: 17px; box-shadow: 0 10px 26px rgba(198, 255, 120, .17); }
.hero-actions .icon { width: 19px; height: 19px; }
.hero-chip {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 6px 10px;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass-soft);
  color: var(--muted);
  font-size: .64rem;
  font-weight: 750;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.hero-disc {
  position: absolute;
  z-index: 1;
  right: -47px;
  bottom: -51px;
  display: grid;
  place-items: center;
  width: 202px;
  height: 202px;
  border: 1px solid rgba(255, 255, 255, .2);
  border-radius: 50%;
  background: repeating-radial-gradient(circle, rgba(255, 255, 255, .055) 0 2px, transparent 3px 9px), rgba(10, 12, 17, .55);
  box-shadow: 0 20px 45px rgba(0, 0, 0, .3), inset 0 0 30px rgba(255, 255, 255, .04);
  opacity: .8;
  animation: disc-float 7s ease-in-out infinite;
}

.hero-disc::before {
  content: "";
  position: absolute;
  inset: 23px;
  border: 1px solid rgba(255, 255, 255, .09);
  border-radius: 50%;
}

.hero-disc span {
  display: grid;
  place-items: center;
  width: 70px;
  height: 70px;
  border: 13px solid rgba(255, 255, 255, .12);
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary), var(--accent));
  box-shadow: 0 0 35px rgba(198, 255, 120, .22);
}

.hero-disc span::after {
  content: "";
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: var(--bg);
}

@keyframes disc-float {
  0%, 100% { transform: translateY(0) rotate(-5deg); }
  50% { transform: translateY(-8px) rotate(2deg); }
}

/* Daftar lagu dan kartu dibuat seperti kaca buram */
.track-item {
  border-color: var(--glass-border);
  box-shadow: inset 0 1px 0 var(--glass-highlight), 0 8px 24px rgba(0, 0, 0, .1);
}

.track-item:hover,
.track-item.is-current {
  border-color: color-mix(in srgb, var(--primary) 45%, var(--glass-border));
  background: color-mix(in srgb, var(--primary) 8%, var(--glass-bg));
  box-shadow: inset 0 1px 0 var(--glass-highlight), 0 12px 30px rgba(0, 0, 0, .15);
}

.track-cover {
  border: 1px solid rgba(255, 255, 255, .15);
  box-shadow: 0 7px 18px rgba(0, 0, 0, .2);
}

.recent-card img {
  border: 1px solid var(--glass-border);
  box-shadow: 0 13px 28px rgba(0, 0, 0, .22), inset 0 1px 0 var(--glass-highlight);
}

.search-form {
  border-color: var(--glass-border);
  box-shadow: inset 0 1px 0 var(--glass-highlight), 0 12px 35px rgba(0, 0, 0, .14);
}

.search-form:focus-within {
  border-color: color-mix(in srgb, var(--primary) 70%, white);
  box-shadow: inset 0 1px 0 var(--glass-highlight), 0 0 0 4px color-mix(in srgb, var(--primary) 12%, transparent);
}

.stat-card,
.playlist-card {
  box-shadow: inset 0 1px 0 var(--glass-highlight), 0 10px 28px rgba(0, 0, 0, .12);
}

.playlist-card {
  background: linear-gradient(145deg, var(--glass-soft), var(--glass-bg));
}

.notice,
.player-warning {
  border-color: var(--glass-border);
  background: var(--glass-bg);
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
}

/* Bottom navigation mengambang */
.bottom-nav {
  right: 12px;
  bottom: calc(9px + env(safe-area-inset-bottom));
  left: 12px;
  width: auto;
  max-width: 520px;
  height: 65px;
  margin: 0 auto;
  padding: 5px 11px;
  border: 1px solid var(--glass-border);
  border-radius: 23px;
  background: var(--glass-bg-strong);
  box-shadow: inset 0 1px 0 var(--glass-highlight), 0 16px 42px rgba(0, 0, 0, .32);
}

.bottom-nav button {
  min-height: 53px;
  border-radius: 17px;
  transition: color .2s, background .2s, transform .2s;
}

.bottom-nav button.active {
  background: color-mix(in srgb, var(--primary) 11%, transparent);
  box-shadow: inset 0 1px 0 var(--glass-highlight);
}

/* Mini player dan full player */
.player-sheet.is-mini {
  bottom: calc(var(--nav-height) + env(safe-area-inset-bottom) + 17px);
  border-color: var(--glass-border);
  background: var(--glass-bg-strong);
}

.player-sheet.is-full {
  border: 0;
  background: color-mix(in srgb, var(--bg) 70%, transparent);
  box-shadow: none;
  backdrop-filter: blur(35px) saturate(145%);
  -webkit-backdrop-filter: blur(35px) saturate(145%);
}

.is-full .persistent-media {
  border: 1px solid rgba(255, 255, 255, .2);
  box-shadow: 0 25px 65px rgba(0, 0, 0, .38), inset 0 1px 0 rgba(255, 255, 255, .25);
}

.full-header > div,
.volume-row,
.timeline,
.full-info {
  text-shadow: 0 2px 14px rgba(0, 0, 0, .18);
}

.play-button {
  border: 1px solid rgba(255, 255, 255, .25);
  box-shadow: 0 12px 32px rgba(198, 255, 120, .25), inset 0 1px 0 rgba(255, 255, 255, .4);
}

.secondary-button {
  box-shadow: inset 0 1px 0 var(--glass-highlight), 0 7px 20px rgba(0, 0, 0, .1);
}

.app-dialog {
  background: var(--glass-bg-strong);
  box-shadow: inset 0 1px 0 var(--glass-highlight), var(--glass-shadow);
}

.app-dialog::backdrop {
  background: rgba(4, 6, 10, .62);
  backdrop-filter: blur(9px);
  -webkit-backdrop-filter: blur(9px);
}

.toast {
  color: var(--text);
  background: var(--glass-bg-strong);
}

/* Fallback untuk browser tanpa backdrop-filter */
@supports not ((backdrop-filter: blur(2px)) or (-webkit-backdrop-filter: blur(2px))) {
  .topbar,
  .mode-switch,
  .search-form,
  .track-item,
  .stat-card,
  .playlist-card,
  .app-dialog,
  .bottom-nav,
  .player-sheet.is-mini {
    background: var(--surface);
  }
  .hero { background: var(--surface-2); }
}

@media (max-width: 420px) {
  .hero { min-height: 254px; padding: 25px 21px; border-radius: 27px; }
  .hero-copy { max-width: 86%; }
  .hero h1 { font-size: clamp(2rem, 10vw, 2.65rem); }
  .hero-disc { right: -75px; bottom: -54px; width: 185px; height: 185px; opacity: .62; }
  .hero-chip { font-size: .59rem; }
  .hero-actions { gap: 8px; }
  .hero-actions .primary-button { padding-inline: 14px; font-size: .8rem; }
  .bottom-nav { right: 9px; left: 9px; }
}

@media (prefers-reduced-motion: reduce) {
  .hero-disc { animation: none; }
  .ambient-track { transition: none; }
}

/* Penyesuaian akhir agar judul hero tetap ringkas di layar kecil */
@media (max-width: 649px) {
  .hero-copy { max-width: 100%; }
  .hero h1 { font-size: clamp(2rem, 9vw, 2.55rem); }
  .hero-disc { right: -88px; opacity: .38; }
}

@media (max-width: 420px) {
  .hero-chip { display: none; }
  .hero-actions { margin-top: 18px; }
}

/* Cover rekomendasi pertama menjadi latar hero, tetap dengan lapisan kaca */
.hero {
  background-color: color-mix(in srgb, var(--surface) 28%, transparent);
  background-image:
    linear-gradient(100deg,
      color-mix(in srgb, var(--bg) 93%, transparent) 0%,
      color-mix(in srgb, var(--bg) 70%, transparent) 53%,
      color-mix(in srgb, var(--bg) 24%, transparent) 100%),
    var(--hero-image, none);
  background-position: center;
  background-size: cover;
}

/* ==========================================================
   TATA LETAK RESPONSIF: HP dan LAPTOP/PC
   Mengikuti struktur referensi, tetap memakai tema glass NadaKita
   ========================================================= */
.desktop-sidebar,
.desktop-right,
.desktop-home,
.desktop-top-title { display: none; }

.desktop-content-wrap { display: block; }
.mobile-home { display: block; }
.mobile-section { margin-top: 26px; }
.mobile-welcome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 2px 4px;
}
.mobile-welcome p {
  margin: 0 0 4px;
  color: var(--muted);
  font-size: .76rem;
}
.mobile-welcome h1 {
  margin: 0;
  font-size: 2.35rem;
  line-height: 1;
  letter-spacing: -.055em;
}
.profile-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border: 1px solid var(--glass-border);
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary), var(--accent));
  color: #13170f;
  font-weight: 900;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .4), 0 8px 22px rgba(0, 0, 0, .18);
}
.mobile-avatar { width: 46px; height: 46px; font-size: .76rem; }

/* Kartu besar horizontal pada tampilan HP */
.recommendation-carousel {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: min(31vw, 150px);
  gap: 13px;
  margin: 0 -12px;
  padding: 2px 12px 14px;
  overflow-x: auto;
  overscroll-behavior-inline: contain;
  scroll-padding-inline: 12px;
  scroll-snap-type: inline mandatory;
  scrollbar-width: none;
}
.recommendation-carousel::-webkit-scrollbar,
.album-carousel::-webkit-scrollbar { display: none; }
.recommendation-card {
  min-width: 0;
  padding: 8px;
  border: 1px solid var(--glass-border);
  border-radius: 23px;
  background: var(--glass-bg);
  box-shadow: inset 0 1px 0 var(--glass-highlight), 0 12px 28px rgba(0, 0, 0, .16);
  backdrop-filter: blur(20px) saturate(145%);
  -webkit-backdrop-filter: blur(20px) saturate(145%);
  scroll-snap-align: start;
}
.recommendation-card .recommendation-cover {
  position: relative;
  display: block;
  overflow: hidden;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 17px;
  background: var(--surface-3);
}
.recommendation-card .recommendation-cover img {
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: 0;
  object-fit: cover;
  box-shadow: none;
}
.recommendation-play {
  position: absolute;
  right: 9px;
  bottom: 9px;
  display: grid;
  place-items: center;
  width: 39px;
  height: 39px;
  border: 1px solid rgba(255, 255, 255, .35);
  border-radius: 50%;
  background: var(--primary);
  color: var(--on-primary);
  box-shadow: 0 8px 20px rgba(0, 0, 0, .25);
}
.recommendation-play .icon { width: 19px; height: 19px; }
.recommendation-card > strong,
.recommendation-card > span,
.recommendation-card > small {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.recommendation-card > strong { margin: 10px 4px 0; font-size: .84rem; }
.recommendation-card > span { margin: 3px 4px 0; color: var(--muted); font-size: .71rem; }
.recommendation-card > small { margin: 7px 4px 3px; color: var(--primary); font-size: .59rem; font-weight: 800; letter-spacing: .04em; }
.recommendation-carousel > .empty-state,
.recommendation-carousel > .loading { min-width: min(80vw, 340px); }

/* Kartu playlist/album untuk HP dan desktop */
.album-carousel {
  display: flex;
  gap: 12px;
  margin: 0 -12px;
  padding: 2px 12px 12px;
  overflow-x: auto;
  scroll-snap-type: inline mandatory;
  scrollbar-width: none;
}
.collection-card {
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  color: var(--text);
  text-align: left;
  scroll-snap-align: start;
}
.album-carousel .collection-card { flex: 0 0 122px; }
.collection-cover {
  position: relative;
  display: grid;
  place-items: center;
  width: 122px;
  height: 122px;
  margin-bottom: 9px;
  overflow: hidden;
  border: 1px solid var(--glass-border);
  border-radius: 21px;
  background: linear-gradient(145deg, var(--glass-highlight), var(--glass-bg));
  color: var(--primary);
  box-shadow: inset 0 1px 0 var(--glass-highlight), 0 10px 25px rgba(0, 0, 0, .15);
  backdrop-filter: blur(18px) saturate(145%);
  -webkit-backdrop-filter: blur(18px) saturate(145%);
}
.collection-cover .icon { width: 32px; height: 32px; }
.collection-cover img { width: 100%; height: 100%; object-fit: cover; }
.collection-cover.favorite { color: #ff8c9d; background: linear-gradient(145deg, rgba(255, 110, 140, .25), var(--glass-bg)); }
.collection-cover.history { color: #a995ff; background: linear-gradient(145deg, rgba(139, 92, 246, .28), var(--glass-bg)); }
.collection-cover.new { color: var(--primary); border-style: dashed; }
.collection-card > strong,
.collection-card > span {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.collection-card > strong { font-size: .79rem; }
.collection-card > span { margin-top: 3px; color: var(--muted); font-size: .68rem; }
.collection-card:active .collection-cover { transform: scale(.96); }
.collection-cover { transition: transform .18s; }

/* Sidebar laptop/PC */
.desktop-sidebar {
  position: fixed;
  z-index: 45;
  inset: 0 auto 0 0;
  width: 224px;
  flex-direction: column;
  padding: 25px 16px 20px;
  border-right: 1px solid var(--glass-border);
  background: var(--glass-bg-strong);
  box-shadow: inset -1px 0 0 var(--glass-highlight), 12px 0 38px rgba(0, 0, 0, .1);
  backdrop-filter: blur(28px) saturate(145%);
  -webkit-backdrop-filter: blur(28px) saturate(145%);
}
.sidebar-brand { justify-content: flex-start; margin: 0 7px 33px; font-size: 1.28rem; }
.sidebar-logo-mark {
  display: grid;
  place-items: center;
  width: 41px;
  height: 41px;
  border-radius: 13px;
  background: linear-gradient(135deg, var(--primary), var(--accent));
  color: #11150f;
  font-size: 1.45rem;
  font-weight: 900;
}
.sidebar-nav,
.sidebar-collection { display: grid; gap: 7px; }
.sidebar-nav button,
.sidebar-collection button {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 46px;
  padding: 10px 13px;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: var(--muted);
  font-size: .82rem;
  font-weight: 750;
  text-align: left;
  transition: background .2s, color .2s, transform .2s;
}
.sidebar-nav button:hover,
.sidebar-collection button:hover { background: var(--glass-soft); color: var(--text); }
.sidebar-nav button:active,
.sidebar-collection button:active { transform: scale(.97); }
.sidebar-nav button.active {
  background: var(--primary);
  color: var(--on-primary);
  box-shadow: 0 8px 24px rgba(198, 255, 120, .16);
}
.sidebar-nav .icon,
.sidebar-collection .icon { width: 21px; height: 21px; }
.sidebar-collection { margin-top: 27px; }
.sidebar-collection p {
  margin: 0 12px 5px;
  color: var(--muted);
  font-size: .59rem;
  font-weight: 850;
  letter-spacing: .15em;
}
.sidebar-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: auto;
  padding: 13px 9px;
  border: 1px solid var(--glass-border);
  border-radius: 17px;
  background: var(--glass-soft);
}
.sidebar-profile .profile-avatar { width: 37px; height: 37px; font-size: .64rem; }
.sidebar-profile strong,
.sidebar-profile small { display: block; }
.sidebar-profile strong { font-size: .7rem; }
.sidebar-profile small { margin-top: 2px; color: var(--muted); font-size: .57rem; }

/* Panel kanan desktop */
.desktop-right-inner { display: grid; gap: 16px; }
.glass-side-card {
  padding: 18px;
  border: 1px solid var(--glass-border);
  border-radius: 23px;
  background: var(--glass-bg);
  box-shadow: inset 0 1px 0 var(--glass-highlight), var(--glass-shadow);
  backdrop-filter: blur(var(--glass-blur)) saturate(145%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(145%);
}
.glass-side-card .section-heading { margin-bottom: 10px; }
.glass-side-card h2 { font-size: 1rem; }
.artist-list { display: grid; gap: 4px; }
.artist-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-width: 0;
  padding: 8px 4px;
  border: 0;
  border-radius: 13px;
  background: transparent;
  text-align: left;
}
.artist-row:hover { background: var(--glass-soft); }
.artist-rank { width: 14px; color: var(--muted); font-size: .66rem; font-weight: 800; }
.artist-row img { width: 41px; height: 41px; flex: 0 0 auto; border-radius: 50%; object-fit: cover; background: var(--surface-3); }
.artist-row > span:last-child { min-width: 0; }
.artist-row strong,
.artist-row small { display: block; overflow: hidden; text-overflow: ellipsis; white-break: nowrap; white-space: nowrap; }
.artist-row strong { font-size: .74rem; }
.artist-row small { margin-top: 2px; color: var(--muted); font-size: .61rem; }
.side-empty { margin: 0; color: var(--muted); font-size: .75rem; }
.now-playing-card { text-align: center; }
.now-playing-card .eyebrow { margin-bottom: 11px; }
.now-playing-card > img { width: 126px; height: 126px; margin: 0 auto 13px; border: 1px solid var(--glass-border); border-radius: 22px; object-fit: cover; box-shadow: 0 13px 30px rgba(0, 0, 0, .22); }
.now-playing-card > strong,
.now-playing-card > span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.now-playing-card > strong { font-size: .85rem; }
.now-playing-card > span { margin-top: 4px; color: var(--muted); font-size: .69rem; }
.now-playing-card .secondary-button { min-height: 40px; margin-top: 14px; font-size: .72rem; }

@media (min-width: 1024px) {
  .desktop-sidebar { display: flex; }
  .desktop-right { display: block; padding-top: 26px; }
  .desktop-home { display: block; }
  .mobile-home { display: none; }
  .desktop-top-title { display: block; font-size: 1.05rem; letter-spacing: -.02em; }
  .topbar { margin-left: 224px; padding-right: 30px; padding-left: 30px; }
  .topbar > .brand { display: none; }
  .topbar-actions { margin-left: auto; }
  .desktop-content-wrap {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 280px;
    gap: 24px;
    width: auto;
    max-width: 1500px;
    margin-left: 224px;
    padding: 0 26px;
  }
  main {
    width: auto;
    max-width: none;
    min-width: 0;
    margin: 0;
    padding: 22px 0 125px;
  }
  .bottom-nav { display: none; }
  .desktop-right-inner { position: sticky; top: 98px; }
  .desktop-home .hero { min-height: 300px; margin-top: 0; padding: 37px; }
  .desktop-home .hero-copy { max-width: 78%; }
  .desktop-home .hero h1 { font-size: clamp(2.5rem, 4.2vw, 3.6rem); }
  .desktop-home .hero-disc { right: -25px; bottom: -48px; opacity: .62; }
  .desktop-home .content-section { margin-top: 26px; }
  .desktop-collection-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 13px; }
  .desktop-collection-grid .collection-cover { width: 100%; height: auto; aspect-ratio: 1; }
  .desktop-home .track-list { grid-template-columns: minmax(0, 1fr); }
  .desktop-home .track-item { padding: 8px 10px; }
  .player-sheet.is-mini {
    right: 18px;
    bottom: 20px;
    left: 242px;
    width: auto;
    max-width: 880px;
  }
  .toast { bottom: 28px; }
}

@media (min-width: 1280px) {
  .desktop-content-wrap { grid-template-columns: minmax(0, 1fr) 300px; gap: 28px; padding-right: 32px; }
  .desktop-collection-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

@media (max-width: 420px) {
  .recommendation-carousel { grid-auto-columns: 31vw; }
  .mobile-welcome h1 { font-size: 2.15rem; }
  .album-carousel .collection-card { flex-basis: 112px; }
  .collection-cover { width: 112px; height: 112px; border-radius: 19px; }
}

@media (min-width: 1440px) {
  .desktop-collection-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
}

/* Explore: slider horizontal, digeser dari kanan ke kiri */
.explore-slider-shell { position: relative; }
.explore-slider {
  display: flex;
  gap: 12px;
  margin: 0 -2px;
  padding: 2px 2px 14px;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-inline: contain;
  scroll-padding-inline: 2px;
  scroll-snap-type: inline mandatory;
  scrollbar-width: none;
}
.explore-slider::-webkit-scrollbar { display: none; }
.explore-slider .track-item {
  flex: 0 0 min(82vw, 320px);
  min-width: 0;
  min-height: 86px;
  padding: 10px;
  gap: 4px;
  border-color: var(--glass-border);
  border-radius: 20px;
  scroll-snap-align: start;
}
.explore-slider .track-play { gap: 10px; }
.explore-slider .track-cover { width: 62px; height: 62px; border-radius: 15px; }
.explore-slider .track-title { font-size: .86rem; }
.explore-slider .track-artist { font-size: .7rem; }
.explore-slider .track-duration { font-size: .65rem; }
.explore-slider .track-item > .icon-button { width: 36px; height: 44px; flex-basis: 36px; }
.explore-slider .empty-state,
.explore-slider .loading { flex: 1 0 100%; min-height: 100px; }
.slider-arrow {
  position: absolute;
  z-index: 3;
  top: 50%;
  display: grid;
  place-items: center;
  width: 35px;
  height: 46px;
  padding: 0 0 3px;
  border: 1px solid var(--glass-border);
  border-radius: 14px;
  background: var(--glass-bg-strong);
  color: var(--text);
  box-shadow: inset 0 1px 0 var(--glass-highlight), 0 8px 22px rgba(0, 0, 0, .25);
  backdrop-filter: blur(15px) saturate(145%);
  -webkit-backdrop-filter: blur(15px) saturate(145%);
  font-size: 1.7rem;
  line-height: 1;
  transform: translateY(-60%);
  transition: opacity .2s, background .2s;
}
.slider-arrow:hover { background: var(--primary); color: var(--on-primary); }
.slider-arrow:disabled { opacity: 0; pointer-events: none; }
.slider-prev { left: -4px; }
.slider-next { right: -4px; }

@media (min-width: 650px) and (max-width: 1023px) {
  .explore-slider .track-item { flex-basis: 340px; }
}

@media (max-width: 420px) {
  .explore-slider .track-item { flex-basis: 82vw; }
  .explore-slider .track-duration { display: none; }
}

/* Logo baru NadaKita */
.brand-logo { object-fit: cover; }
.sidebar-logo-mark { overflow: hidden; padding: 0; background: none; }
.sidebar-logo-mark img { width: 100%; height: 100%; display: block; border-radius: 13px; }

/* Musik offline */
.offline-badge {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  margin-top: 7px;
  padding: 4px 9px;
  border: 1px solid color-mix(in srgb, var(--primary) 32%, var(--glass-border));
  border-radius: 999px;
  background: color-mix(in srgb, var(--primary) 11%, transparent);
  color: var(--primary);
  font-size: .63rem;
  font-weight: 800;
}
.offline-inline { color: var(--primary); font-size: .67rem; font-weight: 750; }
#offlineSummary { margin: -3px 0 13px; }
#clearOfflineButton:disabled { opacity: .4; }
.detail-actions { flex-wrap: wrap; }
#offlinePlaylistButton { min-height: 43px; padding-inline: 14px; font-size: .76rem; }
#offlinePlaylistButton .icon { width: 18px; height: 18px; }
#offlinePlaylistButton.is-offline {
  border-color: color-mix(in srgb, var(--primary) 40%, var(--glass-border));
  color: var(--primary);
}
#offlinePlaylistButton:disabled { cursor: wait; }

/* Status koneksi dan penyimpanan offline */
.connection-badge {
  display: inline-flex;
  align-items: center;
  min-height: 30px;
  padding: 4px 9px;
  border: 1px solid color-mix(in srgb, var(--primary) 34%, var(--glass-border));
  border-radius: 999px;
  background: color-mix(in srgb, var(--primary) 10%, var(--glass-bg));
  color: var(--primary);
  font-size: .67rem;
  font-weight: 850;
  white-space: nowrap;
}
.inline-link {
  display: inline;
  min-height: 32px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--primary);
  font-weight: 800;
  text-decoration: underline;
  text-underline-offset: 3px;
}
#offlineStorageHint { margin: -5px 0 14px; font-size: .72rem; }
.playlist-card .offline-inline { display: inline; font-size: inherit; white-space: normal; }
#removeOfflineButton { border: 1px solid var(--line); }
@media (max-width: 420px) {
  .connection-badge { padding-inline: 7px; font-size: .6rem; }
  .topbar { gap: 7px; }
  .topbar-actions { gap: 5px; }
  .mode-switch button { padding-inline: 9px; }
}

/* Status koneksi dan penyimpanan offline */
.connection-badge {
  display: inline-flex;
  align-items: center;
  min-height: 30px;
  padding: 4px 9px;
  border: 1px solid color-mix(in srgb, var(--primary) 34%, var(--glass-border));
  border-radius: 999px;
  background: color-mix(in srgb, var(--primary) 10%, var(--glass-bg));
  color: var(--primary);
  font-size: .67rem;
  font-weight: 850;
  white-space: nowrap;
}
.inline-link {
  display: inline;
  min-height: 32px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--primary);
  font-weight: 800;
  text-decoration: underline;
  text-underline-offset: 3px;
}
#offlineStorageHint { margin: -5px 0 14px; font-size: .72rem; }
.playlist-card .offline-inline { display: inline; font-size: inherit; white-space: normal; }
#removeOfflineButton { border: 1px solid var(--line); }
@media (max-width: 420px) {
  .connection-badge { padding-inline: 7px; font-size: .6rem; }
  .topbar { gap: 7px; }
  .topbar-actions { gap: 5px; }
  .mode-switch button { padding-inline: 9px; }
}
~~~

## `app.js`

~~~javascript
"use strict";

// ============================================================
// KONFIGURASI UTAMA — letakkan API key YouTube Anda di sini.
// Key ini akan terlihat di browser. Batasi dengan HTTP referrer!
// ============================================================
const CONFIG = {
  YOUTUBE_API_KEY: "ISI_API_KEY_YOUTUBE_DI_SINI",
  YOUTUBE_CACHE_HOURS: 24,
  AUDIUS_APP_NAME: "NadaKita",
  AUDIUS_HOSTS: [
    "https://discoveryprovider.audius.co",
    "https://discoveryprovider2.audius.co",
    "https://discoveryprovider3.audius.co"
  ],
  MAX_HISTORY: 50,
  MAX_YOUTUBE_CACHE: 25
};

const STORAGE_KEYS = {
  mode: "nadakita_mode",
  theme: "nadakita_theme",
  favorites: "nadakita_favorites",
  history: "nadakita_history",
  playlists: "nadakita_playlists",
  volume: "nadakita_volume",
  youtubeCache: "nadakita_youtube_cache_v1",
  audiusHost: "nadakita_audius_host",
  offlinePlaylists: "nadakita_offline_playlists"
};

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const audio = $("#audioPlayer");
const trackRegistry = new Map();

let homeRequestNumber = 0;
let searchRequestNumber = 0;
let youtubeApiPromise = null;
let youtubePlayer = null;
let toastTimeout = null;
let sleepInterval = null;
let offlineDBPromise = null;
const offlineObjectUrls = new Map();
const offlineCoverUrls = new Map();

function readJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.warn("Gagal membaca penyimpanan:", key, error);
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn("Gagal menyimpan data:", key, error);
    showToast("Penyimpanan browser penuh atau tidak tersedia.");
    return false;
  }
}

function readText(key, fallback = null) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch (_) {
    return fallback;
  }
}

function writeText(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch (_) {
    // Aplikasi tetap berjalan walau penyimpanan diblokir browser.
  }
}

// Penyimpanan audio offline memakai IndexedDB, bukan localStorage,
// karena Blob audio terlalu besar untuk localStorage.
function openOfflineDB() {
  if (offlineDBPromise) return offlineDBPromise;
  offlineDBPromise = new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("Browser ini tidak mendukung penyimpanan offline."));
      return;
    }
    const request = indexedDB.open("nadakita_offline_db", 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("tracks")) {
        db.createObjectStore("tracks", { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Database offline gagal dibuka."));
  });
  return offlineDBPromise;
}

function idbRequest(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Operasi penyimpanan offline gagal."));
  });
}

async function getOfflineRecord(key) {
  const db = await openOfflineDB();
  return idbRequest(db.transaction("tracks", "readonly").objectStore("tracks").get(key));
}

function offlineWrite(operation) {
  return openOfflineDB().then((db) => new Promise((resolve, reject) => {
    const transaction = db.transaction("tracks", "readwrite");
    let result;
    try {
      const request = operation(transaction.objectStore("tracks"));
      request.onsuccess = () => { result = request.result; };
    } catch (error) {
      reject(error);
      return;
    }
    transaction.oncomplete = () => resolve(result);
    transaction.onabort = () => reject(transaction.error || new Error("Penyimpanan offline dibatalkan, mungkin kuota habis."));
    transaction.onerror = () => reject(transaction.error || new Error("Penyimpanan offline gagal."));
  }));
}

function putOfflineRecord(record) {
  return offlineWrite((store) => store.put(record));
}

function deleteOfflineRecord(key) {
  return offlineWrite((store) => store.delete(key));
}

async function getAllOfflineRecords() {
  const db = await openOfflineDB();
  const records = await idbRequest(db.transaction("tracks", "readonly").objectStore("tracks").getAll());
  return Array.isArray(records) ? records : [];
}

function clearOfflineRecords() {
  return offlineWrite((store) => store.clear());
}

const savedFavorites = readJSON(STORAGE_KEYS.favorites, []);
const savedHistory = readJSON(STORAGE_KEYS.history, []);
const savedPlaylists = readJSON(STORAGE_KEYS.playlists, []);
const savedOfflinePlaylists = readJSON(STORAGE_KEYS.offlinePlaylists, {});
const storedVolume = readText(STORAGE_KEYS.volume);
const savedVolume = storedVolume === null ? 1 : Number(storedVolume);

const state = {
  mode: readText(STORAGE_KEYS.mode) === "youtube" ? "youtube" : "free",
  view: "home",
  current: null,
  queue: [],
  queueIndex: -1,
  isPlaying: false,
  shuffle: false,
  repeat: "off",
  seeking: false,
  favorites: Array.isArray(savedFavorites) ? savedFavorites : [],
  history: Array.isArray(savedHistory) ? savedHistory : [],
  playlists: Array.isArray(savedPlaylists) ? savedPlaylists : [],
  offlinePlaylists: savedOfflinePlaylists && typeof savedOfflinePlaylists === "object" && !Array.isArray(savedOfflinePlaylists) ? savedOfflinePlaylists : {},
  offlineRecords: [],
  offlineTracks: [],
  offlineKeys: new Set(),
  offlineCovers: new Map(),
  offlineError: "",
  offlineBusy: null,
  homeDisplayTracks: [],
  homeFree: [],
  homeYouTube: [],
  searchTracks: [],
  searchSource: null,
  volume: Number.isFinite(savedVolume) && savedVolume >= 0 && savedVolume <= 1 ? savedVolume : 1,
  audiusBase: readText(STORAGE_KEYS.audiusHost, ""),
  activePlaylistId: null,
  trackToAdd: null,
  pendingTrackAfterCreate: null,
  sleepEnd: null,
  sleepTimeout: null
};

audio.volume = state.volume;
audio.preload = "metadata";
$("#volumeBar").value = state.volume;

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

function fallbackCover() {
  return new URL("icons/icon-512.png", document.baseURI).href;
}

function safeUrl(value) {
  if (!value) return fallbackCover();
  try {
    const url = new URL(value, document.baseURI);
    if (["https:", "http:"].includes(url.protocol)) return url.href;
  } catch (_) {}
  return fallbackCover();
}

// Cover yang sudah disimpan di IndexedDB memakai object URL agar tetap
// terlihat saat perangkat benar-benar offline.
function trackCover(track) {
  if (!track) return fallbackCover();
  const cached = state.offlineCovers.get(trackKey(track));
  if (cached) return cached;
  // Jangan meminta cover internet saat offline. Lagu yang belum diunduh
  // memakai ikon aplikasi agar tidak muncul gambar rusak.
  if (!navigator.onLine) return fallbackCover();
  return safeUrl(track.cover);
}

function formatTime(seconds) {
  const number = Number(seconds);
  if (!Number.isFinite(number) || number < 0) return "0:00";
  const total = Math.floor(number);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainingSeconds = String(total % 60).padStart(2, "0");
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${remainingSeconds}`
    : `${minutes}:${remainingSeconds}`;
}

function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  return `${(value / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function trackKey(track) {
  return `${track.source}:${track.id}`;
}

function isTrackAvailableOffline(track) {
  return Boolean(track && track.source === "free" && state.offlineKeys.has(trackKey(track)));
}

function registerTracks(tracks) {
  tracks.forEach((track) => trackRegistry.set(trackKey(track), track));
}

function normalizeAudiusTrack(raw, base) {
  const artwork = raw.artwork || {};
  return {
    id: String(raw.id),
    source: "free",
    title: raw.title || "Tanpa judul",
    artist: raw.user?.name || raw.user?.handle || "Artis Audius",
    cover: safeUrl(artwork["480x480"] || artwork["1000x1000"] || artwork["150x150"]),
    duration: Number(raw.duration) || 0,
    downloadAllowed: raw.access?.download === true,
    streamUrl: `${base}/v1/tracks/${encodeURIComponent(raw.id)}/stream?app_name=${encodeURIComponent(CONFIG.AUDIUS_APP_NAME)}`,
    downloadUrl: `${base}/v1/tracks/${encodeURIComponent(raw.id)}/download?app_name=${encodeURIComponent(CONFIG.AUDIUS_APP_NAME)}`
  };
}

function decodeHTML(value) {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = value || "";
  return textarea.value;
}

function normalizeYouTubeTrack(raw) {
  const id = typeof raw.id === "string" ? raw.id : raw.id?.videoId;
  const snippet = raw.snippet || {};
  return {
    id: String(id || ""),
    source: "youtube",
    title: decodeHTML(snippet.title || "Video YouTube"),
    artist: decodeHTML(snippet.channelTitle || "YouTube"),
    cover: safeUrl(snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url),
    duration: 0,
    videoId: String(id || "")
  };
}

function isFavorite(track) {
  if (!track) return false;
  const key = trackKey(track);
  return state.favorites.some((item) => trackKey(item) === key);
}

function emptyState(title, message, showRetry = false) {
  return `<div class="empty-state"><strong>${escapeHTML(title)}</strong>${escapeHTML(message)}${showRetry ? '<br><button class="text-button" type="button" data-action="retry-home">Coba lagi</button>' : ""}</div>`;
}

function loadingState(message = "Memuat musik…") {
  return `<div class="loading"><span class="spinner"></span>${escapeHTML(message)}</div>`;
}

function showToast(message, duration = 3200) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), duration);
}

function renderTrackList(container, tracks, options = {}) {
  if (!container) return;
  const list = Array.isArray(tracks) ? tracks.filter((track) => track && track.id) : [];
  container._tracks = list;
  registerTracks(list);

  if (!list.length) {
    container.innerHTML = emptyState(options.emptyTitle || "Belum ada lagu", options.emptyMessage || "Lagu yang kamu pilih akan muncul di sini.");
    return;
  }

  const currentKey = state.current ? trackKey(state.current) : "";
  container.innerHTML = list.map((track, index) => {
    const key = trackKey(track);
    const active = key === currentKey;
    const liked = isFavorite(track);
    const offline = state.offlineKeys.has(key);
    const duration = track.source === "youtube" ? "YouTube" : formatTime(track.duration);
    return `<article class="track-item${active ? " is-current" : ""}" data-key="${escapeHTML(key)}" data-index="${index}">
      <button class="track-play" type="button" data-action="play-track" data-key="${escapeHTML(key)}" aria-label="Putar ${escapeHTML(track.title)}">
        <span class="track-cover-wrap">
          <img class="track-cover" src="${escapeHTML(trackCover(track))}" alt="" loading="lazy">
          <span class="track-play-indicator">${icon(active && state.isPlaying ? "pause" : "play")}</span>
        </span>
        <span class="track-copy">
          <strong class="track-title">${escapeHTML(track.title)}</strong>
          <span class="track-artist">${escapeHTML(track.artist)}${offline ? ' <span class="offline-inline">• offline</span>' : ""}</span>
        </span>
      </button>
      <span class="track-duration">${duration}</span>
      <button class="icon-button like-button${liked ? " active" : ""}" type="button" data-action="toggle-like" data-key="${escapeHTML(key)}" aria-label="${liked ? "Hapus dari" : "Tambah ke"} favorit">${icon("heart")}</button>
      ${options.offline ? `<button class="icon-button" type="button" data-action="remove-offline" data-key="${escapeHTML(key)}" aria-label="Hapus unduhan offline">${icon("trash")}</button>` : options.playlistId ? `<button class="icon-button" type="button" data-action="remove-from-playlist" data-playlist-id="${escapeHTML(options.playlistId)}" data-key="${escapeHTML(key)}" aria-label="Hapus dari playlist">${icon("trash")}</button>` : `<button class="icon-button" type="button" data-action="add-playlist" data-key="${escapeHTML(key)}" aria-label="Tambah ke playlist">${icon("plus")}</button>`}
    </article>`;
  }).join("");
}

function renderMobileForYou(tracks) {
  const container = $("#mobileForYou");
  const list = tracks.slice(0, 10);
  container._tracks = list;
  registerTracks(list);

  if (!list.length) {
    container.innerHTML = emptyState("Belum ada rekomendasi", "Tarik data dengan tombol Muat ulang.");
    return;
  }

  container.innerHTML = list.map((track, index) => `<button class="recent-card recommendation-card" type="button" data-action="play-track" data-key="${escapeHTML(trackKey(track))}" data-index="${index}">
    <span class="recommendation-cover">
      <img src="${escapeHTML(trackCover(track))}" alt="" loading="lazy">
      <span class="recommendation-play">${icon("play")}</span>
    </span>
    <strong>${escapeHTML(track.title)}</strong>
    <span>${escapeHTML(track.artist)}</span>
    <small>${track.source === "youtube" ? "YouTube" : "Musik Bebas"}</small>
  </button>`).join("");
}

function playlistOfflineStatus(playlist) {
  const info = playlist ? state.offlinePlaylists[playlist.id] : null;
  if (!playlist || !info || !(info.trackKeys || []).length) {
    return { saved: false, downloadedCount: 0, total: 0, unavailableCount: 0, needsUpdate: false };
  }

  const freeKeys = playlist.tracks.filter((track) => track.source === "free").map(trackKey);
  const downloadedKeys = new Set(info.trackKeys || []);
  const unavailableKeys = new Set((info.unavailableKeys || []).filter((key) => freeKeys.includes(key)));
  const failedKeys = new Set((info.failedKeys || []).filter((key) => freeKeys.includes(key)));
  const downloadedCount = freeKeys.filter((key) => downloadedKeys.has(key)).length;
  const pendingKeys = freeKeys.filter((key) => !downloadedKeys.has(key) && !unavailableKeys.has(key));
  const needsUpdate = pendingKeys.length > 0 || [...failedKeys].some((key) => !downloadedKeys.has(key));

  return {
    saved: true,
    info,
    downloadedCount,
    total: freeKeys.length,
    unavailableCount: unavailableKeys.size,
    needsUpdate
  };
}

function collectionCardsHTML() {
  const cards = [
    { action: "show-favorites", icon: "heart", title: "Lagu Favorit", meta: `${state.favorites.length} lagu`, tone: "favorite", cover: "icons/cover-favorites.svg" },
    { action: "show-history", icon: "clock", title: "Riwayat", meta: `${state.history.length} lagu`, tone: "history", cover: "icons/cover-history.svg" }
  ];

  state.playlists.forEach((playlist) => {
    const offline = playlistOfflineStatus(playlist);
    cards.push({
      action: "open-playlist",
      id: playlist.id,
      icon: "queue",
      title: playlist.name,
      meta: `${playlist.tracks.length} lagu${offline.saved ? " • ● offline" : ""}`,
      cover: playlist.tracks[0] ? trackCover(playlist.tracks[0]) : "icons/cover-playlist.svg",
      tone: "playlist"
    });
  });

  cards.push({ action: "new-playlist", icon: "plus", title: "Playlist Baru", meta: "Buat koleksi", tone: "new", cover: "icons/cover-new.svg" });

  return cards.map((card) => `<button class="collection-card" type="button" data-action="${card.action}"${card.id ? ` data-playlist-id="${escapeHTML(card.id)}"` : ""}>
    <span class="collection-cover ${card.tone}">
      ${card.cover ? `<img src="${escapeHTML(card.cover)}" alt="" loading="lazy">` : icon(card.icon)}
    </span>
    <strong>${escapeHTML(card.title)}</strong>
    <span>${escapeHTML(card.meta)}</span>
  </button>`).join("");
}

function renderHomePlaylists() {
  const html = collectionCardsHTML();
  $("#mobileHomePlaylists").innerHTML = html;
  $("#desktopHomePlaylists").innerHTML = html;
}

function renderTopArtists(tracks) {
  const container = $("#topArtistList");
  const artists = new Map();

  tracks.forEach((track) => {
    const name = track.artist || "Artis tidak dikenal";
    if (!artists.has(name)) artists.set(name, { name, cover: trackCover(track), count: 0 });
    artists.get(name).count += 1;
  });

  const list = [...artists.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).slice(0, 5);
  if (!list.length) {
    container.innerHTML = '<p class="side-empty">Artis akan muncul setelah rekomendasi dimuat.</p>';
    return;
  }

  container.innerHTML = list.map((artist, index) => `<button class="artist-row" type="button" data-artist="${escapeHTML(artist.name)}">
    <span class="artist-rank">${index + 1}</span>
    <img src="${escapeHTML(artist.cover)}" alt="" loading="lazy">
    <span><strong>${escapeHTML(artist.name)}</strong><small>${artist.count} rekomendasi</small></span>
  </button>`).join("");
}

function renderCurrentHome() {
  const tracks = state.mode === "youtube" ? state.homeYouTube : state.homeFree;
  state.homeDisplayTracks = tracks;
  $("#heroPlayButton").disabled = tracks.length === 0;
  const hero = $(".hero");
  if (tracks[0]?.cover) {
    hero.style.setProperty("--hero-image", `url(${JSON.stringify(trackCover(tracks[0]))})`);
  } else {
    hero.style.removeProperty("--hero-image");
  }

  const options = {
    emptyTitle: "Belum ada rekomendasi",
    emptyMessage: "Tekan Muat ulang untuk mencoba lagi."
  };
  renderTrackList($("#homeTracks"), tracks, options);
  renderTrackList($("#desktopHomeTracks"), tracks, options);
  renderMobileForYou(tracks);
  renderHomePlaylists();
  renderTopArtists(tracks);
  requestAnimationFrame(updateExploreArrows);
}

function renderRecent() {
  const section = $("#recentSection");
  const container = $("#recentTracks");
  const seen = new Set();
  const tracks = [];

  state.history.forEach((entry) => {
    if (!entry?.track) return;
    const key = trackKey(entry.track);
    if (!seen.has(key)) {
      seen.add(key);
      tracks.push(entry.track);
    }
  });

  const recent = tracks.slice(0, 10);
  section.hidden = recent.length === 0;
  container._tracks = recent;
  registerTracks(recent);
  container.innerHTML = recent.map((track, index) => `<button class="recent-card" type="button" data-action="play-track" data-key="${escapeHTML(trackKey(track))}" data-index="${index}">
    <img src="${escapeHTML(trackCover(track))}" alt="" loading="lazy">
    <strong>${escapeHTML(track.title)}</strong>
    <span>${escapeHTML(track.artist)}</span>
  </button>`).join("");
}

function renderOfflineLibrary() {
  const records = state.offlineRecords;
  const totalBytes = records.reduce((sum, record) => sum + (Number(record.size) || record.blob?.size || 0), 0);
  $("#offlineSummary").textContent = state.offlineError
    ? state.offlineError
    : records.length
      ? `${records.length} lagu • ${formatBytes(totalBytes)} • dapat diputar tanpa internet`
      : "Belum ada lagu yang diunduh. Buka playlist, lalu pilih Jadikan offline.";
  $("#clearOfflineButton").disabled = records.length === 0 || Boolean(state.offlineBusy);
  renderTrackList($("#offlineTracks"), state.offlineTracks, {
    offline: true,
    emptyTitle: "Belum ada musik offline",
    emptyMessage: "Unduh playlist Musik Bebas untuk mendengarkan tanpa internet."
  });
  updateOfflineStorageEstimate();
}

async function updateOfflineStorageEstimate() {
  const target = $("#offlineStorageHint");
  if (!target) return;
  if (!navigator.storage?.estimate) {
    target.textContent = "Simpanan offline berada di browser ini dan tidak dikirim ke server.";
    return;
  }
  try {
    const estimate = await navigator.storage.estimate();
    const used = formatBytes(estimate.usage || 0);
    const quota = estimate.quota ? ` dari kuota sekitar ${formatBytes(estimate.quota)}` : "";
    target.textContent = `Browser memakai sekitar ${used}${quota}. Data offline tidak dikirim ke server.`;
  } catch (_) {
    target.textContent = "Simpanan offline berada di browser ini dan tidak dikirim ke server.";
  }
}

function renderLibrary() {
  renderOfflineLibrary();
  renderHomePlaylists();
  $("#favoriteCount").textContent = state.favorites.length;
  $("#playlistCount").textContent = state.playlists.length;
  $("#historyCount").textContent = state.history.length;
  $("#clearHistoryButton").disabled = state.history.length === 0;

  const playlistContainer = $("#playlistList");
  playlistContainer.innerHTML = state.playlists.length ? state.playlists.map((playlist) => {
    const offline = playlistOfflineStatus(playlist);
    return `<button class="playlist-card" type="button" data-action="open-playlist" data-playlist-id="${escapeHTML(playlist.id)}">
      <span class="playlist-card-icon">${icon("queue")}</span>
      <strong>${escapeHTML(playlist.name)}</strong>
      <span>${playlist.tracks.length} lagu${offline.saved ? ' • <b class="offline-inline">● offline</b>' : ""}</span>
    </button>`;
  }).join("") : emptyState("Belum ada playlist", "Buat playlist untuk mengumpulkan lagu favoritmu.");

  renderTrackList($("#favoriteTracks"), state.favorites, {
    emptyTitle: "Belum ada lagu favorit",
    emptyMessage: "Tekan ikon hati pada lagu yang kamu suka."
  });

  const historyTracks = state.history.map((entry) => entry.track).filter(Boolean);
  renderTrackList($("#historyTracks"), historyTracks, {
    emptyTitle: "Riwayat masih kosong",
    emptyMessage: "Lagu yang kamu putar akan tercatat di sini."
  });
}

function saveOfflinePlaylists() {
  return saveJSON(STORAGE_KEYS.offlinePlaylists, state.offlinePlaylists);
}

async function fetchBinary(url, timeout, label) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      mode: "cors",
      credentials: "omit"
    });
    if (!response.ok) throw new Error(`${label} gagal: server merespons ${response.status}.`);
    const blob = await response.blob();
    if (!blob.size) throw new Error(`${label} gagal: file kosong.`);
    return blob;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(`${label} terlalu lama. Periksa koneksi lalu coba lagi.`);
    }
    if (error instanceof TypeError) {
      throw new Error(`${label} terhalang koneksi atau CORS. Coba host Audius lain.`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTrackBlob(url) {
  return fetchBinary(url, 90000, "Unduhan audio");
}

async function fetchArtworkBlob(url) {
  if (!/^https?:\/\//i.test(url || "")) return null;
  try {
    const blob = await fetchBinary(url, 25000, "Unduhan cover");
    if (!blob.type.startsWith("image/") || blob.size > 8 * 1024 * 1024) return null;
    return blob;
  } catch (error) {
    // Audio tetap boleh offline walaupun cover gagal diunduh.
    console.warn("Cover offline tidak dapat disimpan:", error);
    return null;
  }
}

async function getOfflineAudioUrl(track) {
  if (!track || track.source !== "free") return null;
  const key = trackKey(track);
  if (offlineObjectUrls.has(key)) return offlineObjectUrls.get(key);
  try {
    const record = await getOfflineRecord(key);
    if (!record?.blob) return null;
    const url = URL.createObjectURL(record.blob);
    offlineObjectUrls.set(key, url);
    return url;
  } catch (_) {
    return null;
  }
}

async function refreshOfflineState() {
  try {
    const records = await getAllOfflineRecords();
    records.sort((a, b) => (b.downloadedAt || 0) - (a.downloadedAt || 0));
    state.offlineRecords = records;
    state.offlineTracks = records.map((record) => record.track).filter(Boolean);
    state.offlineKeys = new Set(records.map((record) => record.key));
    state.offlineError = "";

    const activeCoverKeys = new Set();
    records.forEach((record) => {
      if (!record.coverBlob) return;
      activeCoverKeys.add(record.key);
      let url = offlineCoverUrls.get(record.key);
      if (!url) {
        url = URL.createObjectURL(record.coverBlob);
        offlineCoverUrls.set(record.key, url);
      }
      state.offlineCovers.set(record.key, url);
    });
    [...offlineCoverUrls.entries()].forEach(([key, url]) => {
      if (activeCoverKeys.has(key)) return;
      URL.revokeObjectURL(url);
      offlineCoverUrls.delete(key);
      state.offlineCovers.delete(key);
    });

    // Selaraskan tanda playlist dengan rekaman yang benar-benar masih ada.
    let offlineFlagsChanged = false;
    Object.entries(state.offlinePlaylists).forEach(([playlistId, info]) => {
      const existingKeys = (info.trackKeys || []).filter((key) => state.offlineKeys.has(key));
      if (!existingKeys.length) {
        delete state.offlinePlaylists[playlistId];
        offlineFlagsChanged = true;
      } else if (existingKeys.length !== (info.trackKeys || []).length) {
        info.trackKeys = existingKeys;
        offlineFlagsChanged = true;
      }
    });
    if (offlineFlagsChanged) saveOfflinePlaylists();
  } catch (error) {
    console.warn("Gagal membaca musik offline:", error);
    state.offlineRecords = [];
    state.offlineTracks = [];
    state.offlineKeys = new Set();
    state.offlineError = "Penyimpanan offline tidak dapat dibuka. Browser mungkin memblokir IndexedDB atau mode penyamaran.";
  }

  renderLibrary();
  renderCurrentHome();
  if (state.searchSource) {
    renderTrackList($("#searchResults"), state.searchTracks, {
      emptyTitle: "Tidak ada hasil",
      emptyMessage: "Coba kata kunci lain."
    });
  }
  if (state.current) syncPlayer();
  if ($("#playlistDetailDialog").open) renderPlaylistDetail();
  if (!navigator.onLine && state.view === "home") loadHome(false);
}

function updateOfflinePlaylistButton() {
  const button = $("#offlinePlaylistButton");
  const removeButton = $("#removeOfflineButton");
  const label = $("#offlinePlaylistLabel");
  if (!button || !label) return;
  const playlist = state.playlists.find((item) => item.id === state.activePlaylistId);
  if (!playlist) {
    button.disabled = true;
    if (removeButton) removeButton.hidden = true;
    return;
  }

  const freeCount = playlist.tracks.filter((track) => track.source === "free").length;
  const busy = state.offlineBusy?.playlistId === playlist.id;
  const offline = playlistOfflineStatus(playlist);
  button.classList.toggle("is-offline", offline.saved);
  if (removeButton) removeButton.hidden = !offline.saved || !offline.needsUpdate;

  if (busy) {
    button.disabled = true;
    label.textContent = `Mengunduh ${state.offlineBusy.current}/${state.offlineBusy.total}`;
    $("use", button).setAttribute("href", "#i-download");
  } else if (offline.saved && offline.needsUpdate) {
    button.disabled = false;
    label.textContent = "Lengkapi offline";
    $("use", button).setAttribute("href", "#i-download");
  } else if (offline.saved) {
    button.disabled = false;
    label.textContent = "Hapus offline";
    $("use", button).setAttribute("href", "#i-trash");
  } else {
    button.disabled = freeCount === 0;
    label.textContent = freeCount ? "Jadikan offline" : "Khusus Audius";
    $("use", button).setAttribute("href", "#i-download");
  }
}

async function getAudiusDownloadPermission(track) {
  const candidates = await getAudiusCandidates();
  let lastError = null;

  for (const base of candidates) {
    try {
      const url = `${base}/v1/tracks/${encodeURIComponent(track.id)}?app_name=${encodeURIComponent(CONFIG.AUDIUS_APP_NAME)}`;
      const response = await fetchJSON(url);
      if (!response.data || Array.isArray(response.data)) throw new Error("Data izin unduh Audius tidak dikenali.");
      state.audiusBase = base;
      writeText(STORAGE_KEYS.audiusHost, base);
      return {
        allowed: response.data.access?.download === true,
        track: normalizeAudiusTrack(response.data, base)
      };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Izin unduh lagu tidak dapat diperiksa.");
}

async function downloadPlaylistOffline(playlistId) {
  const playlist = state.playlists.find((item) => item.id === playlistId);
  if (!playlist) return;
  if (state.offlineBusy) {
    showToast("Tunggu unduhan playlist sebelumnya selesai.");
    return;
  }
  if (!navigator.onLine) {
    showToast("Kamu sedang offline. Sambungkan internet untuk mengunduh lagu.", 5000);
    return;
  }

  const freeTracks = playlist.tracks.filter((track) => track.source === "free");
  const skippedYouTube = playlist.tracks.length - freeTracks.length;
  if (!freeTracks.length) {
    showToast("Tidak ada lagu Audius di playlist ini. Video YouTube tidak bisa diunduh.", 5000);
    return;
  }

  if (navigator.storage?.persist) {
    try { await navigator.storage.persist(); } catch (_) {}
  }

  state.offlineBusy = { playlistId, current: 0, total: freeTracks.length };
  updateOfflinePlaylistButton();
  renderLibrary();

  const previous = state.offlinePlaylists[playlistId];
  const downloadedKeys = new Set(previous?.trackKeys || []);
  const failedKeys = new Set();
  const unavailableKeys = new Set();
  let success = 0;
  let failed = 0;
  let quotaProblem = false;

  try {
    for (let index = 0; index < freeTracks.length; index += 1) {
      const originalTrack = freeTracks[index];
      const key = trackKey(originalTrack);
      state.offlineBusy.current = index + 1;
      updateOfflinePlaylistButton();

      try {
        // Hormati izin unduh dari artis. Endpoint stream tidak dipakai
        // untuk mengakali lagu yang menonaktifkan unduhan.
        const permission = await getAudiusDownloadPermission(originalTrack);
        if (!permission.allowed) {
          unavailableKeys.add(key);
          downloadedKeys.delete(key);

          // Jika izin artis sudah berubah, lepaskan salinan lama dari
          // playlist ini. Salinan tetap ada bila dipakai playlist offline lain.
          const existing = await getOfflineRecord(key);
          if (existing) {
            const remaining = (existing.playlists || []).filter((id) => id !== playlistId);
            if (remaining.length) await putOfflineRecord({ ...existing, playlists: remaining });
            else await deleteOfflineRecord(key);
          }
          continue;
        }

        const freshCover = permission.track.cover;
        const hasFreshCover = freshCover && freshCover !== fallbackCover();
        const track = {
          ...originalTrack,
          ...permission.track,
          id: originalTrack.id,
          source: "free",
          cover: hasFreshCover ? freshCover : originalTrack.cover
        };
        const existing = await getOfflineRecord(key);
        const playlistIds = new Set(existing?.playlists || []);
        playlistIds.add(playlistId);

        let coverBlob = existing?.coverBlob || null;
        if (!coverBlob) coverBlob = await fetchArtworkBlob(track.cover);

        if (existing?.blob) {
          await putOfflineRecord({
            ...existing,
            track: { ...existing.track, ...track },
            coverBlob,
            playlists: [...playlistIds]
          });
        } else {
          const blob = await fetchTrackBlob(track.streamUrl);
          await putOfflineRecord({
            key,
            track,
            blob,
            type: blob.type || "audio/mpeg",
            size: blob.size,
            coverBlob,
            playlists: [...playlistIds],
            downloadedAt: Date.now()
          });
        }
        downloadedKeys.add(key);
        failedKeys.delete(key);
        unavailableKeys.delete(key);
        success += 1;
      } catch (error) {
        console.warn("Gagal mengunduh", originalTrack.title, error);
        failed += 1;
        failedKeys.add(key);
        if (error?.name === "QuotaExceededError" || /quota/i.test(error?.message || "")) {
          quotaProblem = true;
          break;
        }
      }
    }

    const currentFreeKeys = new Set(freeTracks.map(trackKey));
    const finalTrackKeys = [...downloadedKeys].filter((key) => currentFreeKeys.has(key));
    const finalFailedKeys = [...failedKeys].filter((key) => currentFreeKeys.has(key) && !downloadedKeys.has(key));
    const finalUnavailableKeys = [...unavailableKeys].filter((key) => currentFreeKeys.has(key));

    if (finalTrackKeys.length) {
      state.offlinePlaylists[playlistId] = {
        trackKeys: finalTrackKeys,
        failedKeys: finalFailedKeys,
        unavailableKeys: finalUnavailableKeys,
        failed: finalFailedKeys.length,
        updatedAt: Date.now()
      };
    } else {
      delete state.offlinePlaylists[playlistId];
    }
    saveOfflinePlaylists();
  } finally {
    state.offlineBusy = null;
    await refreshOfflineState();
    updateOfflinePlaylistButton();
  }

  if (quotaProblem) {
    showToast("Penyimpanan perangkat penuh. Hapus unduhan lain lalu coba lagi.", 6000);
  } else if (!success && unavailableKeys.size === freeTracks.length) {
    showToast("Artis belum mengizinkan lagu-lagu ini diunduh. Coba playlist lain.", 6000);
  } else if (failed && !success) {
    showToast(`Unduhan gagal untuk ${failed} lagu. Periksa koneksi/CORS lalu coba lagi.`, 6000);
  } else if (failed) {
    showToast(`${success} lagu tersimpan, ${failed} gagal. Periksa koneksi/CORS lalu coba lagi.`, 6000);
  } else if (unavailableKeys.size) {
    showToast(`${success} lagu siap offline. ${unavailableKeys.size} lagu tidak menyediakan izin unduh.${skippedYouTube ? ` ${skippedYouTube} video YouTube dilewati.` : ""}`, 6500);
  } else {
    showToast(`${success} lagu siap diputar offline.${skippedYouTube ? ` ${skippedYouTube} video YouTube dilewati.` : ""}`, 5000);
  }
}

async function removePlaylistOffline(playlistId, ask = true) {
  if (state.offlineBusy) {
    showToast("Tunggu proses unduhan selesai.");
    return;
  }
  if (ask && !confirm("Hapus unduhan offline untuk playlist ini?")) return;

  const info = state.offlinePlaylists[playlistId];
  const knownKeys = new Set(info?.trackKeys || []);
  let storageProblem = false;

  try {
    const records = await getAllOfflineRecords();
    for (const record of records) {
      if (!record.playlists?.includes(playlistId) && !knownKeys.has(record.key)) continue;
      const remaining = (record.playlists || []).filter((id) => id !== playlistId);
      if (remaining.length) {
        await putOfflineRecord({ ...record, playlists: remaining });
      } else {
        await deleteOfflineRecord(record.key);
        const url = offlineObjectUrls.get(record.key);
        if (url) URL.revokeObjectURL(url);
        offlineObjectUrls.delete(record.key);
      }
    }
  } catch (error) {
    console.warn("Gagal menghapus sebagian unduhan:", error);
    storageProblem = true;
  }

  delete state.offlinePlaylists[playlistId];
  saveOfflinePlaylists();
  await refreshOfflineState();
  updateOfflinePlaylistButton();
  showToast(storageProblem
    ? "Status offline dihapus, tetapi sebagian data browser gagal dibersihkan."
    : "Unduhan playlist dihapus dari perangkat.", 5000);
}

async function removeOfflineTrackByKey(key) {
  if (state.offlineBusy) {
    showToast("Tunggu proses unduhan selesai.");
    return;
  }
  try {
    await deleteOfflineRecord(key);
    const url = offlineObjectUrls.get(key);
    if (url) URL.revokeObjectURL(url);
    offlineObjectUrls.delete(key);
  } catch (error) {
    console.warn("Gagal menghapus lagu offline:", error);
  }

  Object.entries(state.offlinePlaylists).forEach(([playlistId, info]) => {
    info.trackKeys = (info.trackKeys || []).filter((trackKeyItem) => trackKeyItem !== key);
    info.failedKeys = (info.failedKeys || []).filter((trackKeyItem) => trackKeyItem !== key);
    info.unavailableKeys = (info.unavailableKeys || []).filter((trackKeyItem) => trackKeyItem !== key);
    if (!info.trackKeys.length) delete state.offlinePlaylists[playlistId];
  });
  saveOfflinePlaylists();
  await refreshOfflineState();
  showToast("Lagu dihapus dari musik offline.");
}

async function clearAllOffline() {
  if (state.offlineBusy) {
    showToast("Tunggu proses unduhan selesai.");
    return;
  }
  if (!state.offlineRecords.length) return;
  if (!confirm("Hapus semua lagu offline dari perangkat ini?")) return;
  let storageProblem = false;
  try {
    await clearOfflineRecords();
  } catch (error) {
    console.warn("Gagal membersihkan penyimpanan offline:", error);
    storageProblem = true;
  }
  offlineObjectUrls.forEach((url) => URL.revokeObjectURL(url));
  offlineObjectUrls.clear();
  offlineCoverUrls.forEach((url) => URL.revokeObjectURL(url));
  offlineCoverUrls.clear();
  state.offlineCovers.clear();
  state.offlinePlaylists = {};
  saveOfflinePlaylists();
  await refreshOfflineState();
  showToast(storageProblem ? "Status offline dihapus, tetapi penyimpanan browser gagal dibersihkan." : "Semua musik offline dihapus.", 5000);
}

function refreshTrackViews() {
  renderCurrentHome();
  if (state.searchSource) {
    renderTrackList($("#searchResults"), state.searchTracks, {
      emptyTitle: "Tidak ada hasil",
      emptyMessage: "Coba kata kunci lain."
    });
  }
  renderLibrary();
  renderRecent();
  if ($("#playlistDetailDialog").open && state.activePlaylistId) renderPlaylistDetail();
}

function hasYouTubeKey() {
  const key = CONFIG.YOUTUBE_API_KEY.trim();
  return key.length > 10 && !key.includes("ISI_API_KEY");
}

async function fetchJSON(url, timeout = 14000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data?.error?.message || `Permintaan gagal (${response.status})`);
      error.status = response.status;
      error.payload = data;
      throw error;
    }

    return data;
  } finally {
    clearTimeout(timer);
  }
}

async function getAudiusCandidates() {
  const candidates = [];
  if (state.audiusBase) candidates.push(state.audiusBase);

  try {
    const discovered = await fetchJSON("https://api.audius.co", 6000);
    if (Array.isArray(discovered?.data)) candidates.push(...discovered.data);
  } catch (_) {
    // Host cadangan di bawah tetap bisa digunakan.
  }

  candidates.push(...CONFIG.AUDIUS_HOSTS);
  return [...new Set(candidates.filter((host) => /^https:\/\//.test(host)))];
}

async function audiusRequest(path) {
  const candidates = await getAudiusCandidates();
  let lastError = null;

  for (const base of candidates) {
    try {
      const separator = path.includes("?") ? "&" : "?";
      const url = `${base}${path}${separator}app_name=${encodeURIComponent(CONFIG.AUDIUS_APP_NAME)}`;
      const response = await fetchJSON(url);
      if (!Array.isArray(response.data)) throw new Error("Format respons Audius tidak dikenali.");
      state.audiusBase = base;
      writeText(STORAGE_KEYS.audiusHost, base);
      return { tracks: response.data, base };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Tidak dapat menghubungi Audius.");
}

function getYouTubeCache() {
  const cache = readJSON(STORAGE_KEYS.youtubeCache, {});
  return cache && typeof cache === "object" && !Array.isArray(cache) ? cache : {};
}

function saveYouTubeCache(cache) {
  const entries = Object.entries(cache)
    .sort((a, b) => (b[1]?.timestamp || 0) - (a[1]?.timestamp || 0))
    .slice(0, CONFIG.MAX_YOUTUBE_CACHE);
  saveJSON(STORAGE_KEYS.youtubeCache, Object.fromEntries(entries));
}

async function searchYouTube(query, force = false) {
  if (!hasYouTubeKey()) {
    throw new Error("API key YouTube belum diisi. Buka app.js lalu isi CONFIG.YOUTUBE_API_KEY.");
  }

  const normalizedQuery = query.trim().toLowerCase();
  const cache = getYouTubeCache();
  const cached = cache[normalizedQuery];
  const maxAge = CONFIG.YOUTUBE_CACHE_HOURS * 60 * 60 * 1000;

  if (!force && cached && Date.now() - cached.timestamp < maxAge && Array.isArray(cached.tracks)) {
    registerTracks(cached.tracks);
    return { tracks: cached.tracks, fromCache: true };
  }

  const parameters = new URLSearchParams({
    part: "snippet",
    type: "video",
    videoCategoryId: "10",
    videoEmbeddable: "true",
    maxResults: "15",
    q: query.trim(),
    key: CONFIG.YOUTUBE_API_KEY.trim()
  });

  try {
    const data = await fetchJSON(`https://www.googleapis.com/youtube/v3/search?${parameters}`);
    const tracks = (data.items || []).map(normalizeYouTubeTrack).filter((track) => track.id);
    cache[normalizedQuery] = { timestamp: Date.now(), tracks };
    saveYouTubeCache(cache);
    registerTracks(tracks);
    return { tracks, fromCache: false };
  } catch (error) {
    if (cached?.tracks) {
      registerTracks(cached.tracks);
      showToast("Jaringan/API bermasalah. Menampilkan cache lama.");
      return { tracks: cached.tracks, fromCache: true };
    }
    if (error.status === 403) {
      throw new Error("Akses ditolak atau kuota YouTube habis. Periksa HTTP referrer, pembatasan API, dan kuota Google Cloud.");
    }
    if (error.name === "AbortError") throw new Error("Koneksi ke YouTube terlalu lama. Coba lagi.");
    throw error;
  }
}

function updateExploreArrows() {
  const slider = $("#homeTracks");
  const previous = $("#explorePrev");
  const next = $("#exploreNext");
  if (!slider || !previous || !next) return;
  const maxScroll = Math.max(0, slider.scrollWidth - slider.clientWidth);
  previous.disabled = slider.scrollLeft <= 4;
  next.disabled = maxScroll <= 4 || slider.scrollLeft >= maxScroll - 4;
}

function slideExplore(direction) {
  const slider = $("#homeTracks");
  const card = $(".track-item", slider);
  const distance = card ? card.getBoundingClientRect().width + 12 : slider.clientWidth * .8;
  slider.scrollBy({ left: direction * distance, behavior: "smooth" });
}

function setHomeContainers(html) {
  $("#homeTracks").innerHTML = html;
  $("#desktopHomeTracks").innerHTML = html;
  $("#mobileForYou").innerHTML = html;
  requestAnimationFrame(updateExploreArrows);
}

async function loadHome(force = false) {
  const requestMode = state.mode;
  const requestNumber = ++homeRequestNumber;

  // Saat benar-benar offline, Home langsung menjadi pintu masuk
  // ke lagu yang memang sudah tersimpan di perangkat.
  if (!navigator.onLine) {
    const tracks = state.offlineTracks;
    state.homeDisplayTracks = tracks;
    $("#homeSectionTitle").textContent = "Tersedia offline";
    $("#desktopHomeSectionTitle").textContent = "Musik offline";
    $("#heroModeLabel").textContent = "Tersimpan di perangkat";
    $("#heroPlayButton").disabled = tracks.length === 0;
    if (tracks.length) {
      renderTrackList($("#homeTracks"), tracks);
      renderTrackList($("#desktopHomeTracks"), tracks);
      renderMobileForYou(tracks);
      renderTopArtists(tracks);
    } else {
      setHomeContainers(emptyState(
        "Kamu sedang offline",
        "Belum ada lagu offline. Saat online, buka playlist Audius lalu pilih Jadikan offline."
      ));
      renderTopArtists([]);
    }
    renderHomePlaylists();
    requestAnimationFrame(updateExploreArrows);
    return;
  }

  $("#homeSectionTitle").textContent = "Explore";
  $("#desktopHomeSectionTitle").textContent = requestMode === "youtube" ? "Rekomendasi YouTube" : "Trending";
  $("#heroModeLabel").textContent = requestMode === "youtube"
    ? "YouTube • video tetap terlihat"
    : "Audius • tanpa API key";

  if (requestMode === "youtube" && !hasYouTubeKey()) {
    state.homeYouTube = [];
    $("#heroPlayButton").disabled = true;
    setHomeContainers(emptyState(
      "API key YouTube belum diisi",
      "Buka app.js, isi CONFIG.YOUTUBE_API_KEY, lalu muat ulang aplikasi. Mode Musik Bebas tetap bisa dipakai."
    ));
    renderTopArtists([]);
    renderHomePlaylists();
    return;
  }

  const existing = requestMode === "youtube" ? state.homeYouTube : state.homeFree;
  if (!force && existing.length) {
    renderCurrentHome();
    return;
  }

  $("#heroPlayButton").disabled = true;
  setHomeContainers(loadingState(requestMode === "youtube" ? "Mencari rekomendasi…" : "Memuat trending Audius…"));

  try {
    let tracks;
    if (requestMode === "free") {
      const result = await audiusRequest("/v1/tracks/trending?time=week");
      tracks = result.tracks.map((track) => normalizeAudiusTrack(track, result.base)).filter((track) => track.id);
      state.homeFree = tracks;
    } else {
      const result = await searchYouTube("musik trending Indonesia", force);
      tracks = result.tracks;
      state.homeYouTube = tracks;
    }

    if (requestNumber === homeRequestNumber && state.mode === requestMode) renderCurrentHome();
  } catch (error) {
    if (requestNumber !== homeRequestNumber || state.mode !== requestMode) return;
    $("#heroPlayButton").disabled = true;
    setHomeContainers(emptyState("Gagal memuat musik", error.message || "Periksa koneksi internet lalu coba lagi.", true));
    renderTopArtists([]);
  }
}

async function handleSearch(event) {
  event.preventDefault();
  const query = $("#searchInput").value.trim();
  if (!query) {
    showToast("Tulis judul lagu atau nama artis dahulu.");
    return;
  }

  const source = state.mode;
  const requestNumber = ++searchRequestNumber;
  const container = $("#searchResults");
  container.innerHTML = loadingState("Mencari lagu…");
  state.searchSource = source;

  try {
    let tracks;
    if (source === "free") {
      const result = await audiusRequest(`/v1/tracks/search?query=${encodeURIComponent(query)}`);
      tracks = result.tracks.map((track) => normalizeAudiusTrack(track, result.base));
    } else {
      const result = await searchYouTube(query);
      tracks = result.tracks;
      if (result.fromCache) $("#searchHint").textContent = "Hasil diambil dari cache lokal — kuota API hemat.";
    }

    if (requestNumber !== searchRequestNumber || state.mode !== source) return;
    state.searchTracks = tracks;
    renderTrackList(container, tracks, {
      emptyTitle: "Tidak ada hasil",
      emptyMessage: "Coba judul atau nama artis yang lain."
    });
  } catch (error) {
    if (requestNumber !== searchRequestNumber || state.mode !== source) return;
    state.searchTracks = [];
    container.innerHTML = emptyState("Pencarian gagal", error.message || "Periksa koneksi internet lalu coba lagi.");
  }
}

function setMode(mode, initial = false) {
  state.mode = mode === "youtube" ? "youtube" : "free";
  writeText(STORAGE_KEYS.mode, state.mode);

  $$("[data-mode]").forEach((button) => {
    const active = button.dataset.mode === state.mode;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  $("#youtubeNotice").hidden = state.mode !== "youtube";
  $("#searchHint").textContent = state.mode === "youtube"
    ? "Hasil pencarian disimpan 24 jam di perangkat untuk menghemat kuota. search.list memakai 100 unit."
    : "Cari lagu dari Audius. Tanpa API key.";
  $("#heroModeLabel").textContent = state.mode === "youtube"
    ? "YouTube • video tetap terlihat"
    : "Audius • tanpa API key";

  if (!initial) {
    $("#searchInput").value = "";
    $("#searchResults").innerHTML = "";
    $("#searchResults")._tracks = [];
    state.searchTracks = [];
    state.searchSource = null;
  }

  loadHome(false);
}

function switchView(view) {
  if (!["home", "search", "library"].includes(view)) return;
  state.view = view;
  const titles = { home: "Home", search: "Search", library: "Library" };
  $("#desktopTopTitle").textContent = titles[view];
  $$(".view").forEach((section) => {
    const active = section.id === `view-${view}`;
    section.hidden = !active;
    section.classList.toggle("active", active);
  });
  $$("[data-go]").forEach((button) => {
    if (button.classList.contains("brand")) return;
    const active = button.dataset.go === view;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (view === "library") renderLibrary();
  if (view === "home" && !navigator.onLine) loadHome(false);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function saveFavorites() {
  saveJSON(STORAGE_KEYS.favorites, state.favorites);
}

function toggleFavorite(track) {
  const key = trackKey(track);
  const index = state.favorites.findIndex((item) => trackKey(item) === key);
  if (index >= 0) {
    state.favorites.splice(index, 1);
    showToast("Dihapus dari lagu favorit.");
  } else {
    state.favorites.unshift(track);
    showToast("Disimpan ke lagu favorit.");
  }
  saveFavorites();
  refreshTrackViews();
  syncPlayer();
}

function addToHistory(track) {
  const key = trackKey(track);
  state.history = state.history.filter((entry) => entry?.track && trackKey(entry.track) !== key);
  state.history.unshift({ track, playedAt: Date.now() });
  state.history = state.history.slice(0, CONFIG.MAX_HISTORY);
  saveJSON(STORAGE_KEYS.history, state.history);
  renderRecent();
  if (state.view === "library") renderLibrary();
}

function updatePlayControls() {
  const playIcon = state.isPlaying ? "pause" : "play";
  const label = state.isPlaying ? "Jeda" : "Putar";
  ["#playButton", "#miniPlay"].forEach((selector) => {
    const button = $(selector);
    button.setAttribute("aria-label", label);
    $("use", button).setAttribute("href", `#i-${playIcon}`);
  });

  $$(".track-item").forEach((item) => {
    const active = state.current && item.dataset.key === trackKey(state.current);
    item.classList.toggle("is-current", Boolean(active));
    const use = $
(".track-play-indicator use", item);
    if (use) use.setAttribute("href", active && state.isPlaying ? "#i-pause" : "#i-play");
  });

  if ("mediaSession" in navigator) {
    try {
      navigator.mediaSession.playbackState = state.isPlaying ? "playing" : "paused";
    } catch (_) {}
  }
}

function updateMediaSessionMetadata() {
  if (!("mediaSession" in navigator) || !state.current) return;
  if (state.current.source !== "free") {
    try { navigator.mediaSession.metadata = null; } catch (_) {}
    return;
  }

  try {
    const cover = trackCover(state.current);
    navigator.mediaSession.metadata = new MediaMetadata({
      title: state.current.title,
      artist: state.current.artist,
      album: "NadaKita",
      artwork: [
        { src: cover, sizes: "96x96" },
        { src: cover, sizes: "192x192" },
        { src: cover, sizes: "512x512" }
      ]
    });
  } catch (error) {
    console.warn("Media Session metadata tidak tersedia:", error);
  }
}

function syncPlayer() {
  if (!state.current) return;
  const track = state.current;
  const sheet = $("#playerSheet");
  sheet.hidden = false;
  sheet.classList.toggle("source-free", track.source === "free");
  sheet.classList.toggle("source-youtube", track.source === "youtube");

  $("#miniTitle").textContent = track.title;
  $("#miniArtist").textContent = track.artist;
  $("#fullTitle").textContent = track.title;
  $("#fullArtist").textContent = track.artist;
  $("#playerSourceLabel").textContent = track.source === "free" ? "Musik Bebas" : "YouTube";
  const coverUrl = trackCover(track);
  $("#playerCover").src = coverUrl;
  $("#playerCover").alt = `Cover ${track.title}`;
  $("#ambientTrack").style.backgroundImage = `url(${JSON.stringify(coverUrl)})`;
  $("#desktopNowCover").src = coverUrl;
  $("#desktopNowTitle").textContent = track.title;
  $("#desktopNowArtist").textContent = track.artist;
  $("#desktopNowButton").disabled = false;
  document.body.classList.add("has-track");
  $("#playerYoutubeWarning").hidden = track.source !== "youtube";
  $("#playerOfflineBadge").hidden = track.source !== "free" || !state.offlineKeys.has(trackKey(track));

  const liked = isFavorite(track);
  $("#fullLikeButton").classList.toggle("active", liked);
  $("#fullLikeButton").setAttribute("aria-label", liked ? "Hapus dari favorit" : "Tambah ke favorit");
  $("#shuffleButton").classList.toggle("active", state.shuffle);
  $("#shuffleButton").setAttribute("aria-pressed", String(state.shuffle));
  $("#repeatButton").classList.toggle("active", state.repeat !== "off");
  $("#repeatButton").setAttribute("aria-pressed", String(state.repeat !== "off"));
  $("#repeatButton").setAttribute("aria-label", `Ulangi: ${state.repeat === "off" ? "mati" : state.repeat === "all" ? "semua" : "satu lagu"}`);
  $("#repeatOneBadge").hidden = state.repeat !== "one";
  $("#volumeBar").value = state.volume;

  updatePlayControls();
  updateMediaSessionMetadata();
  updateProgress();
  document.title = `${track.title} — ${track.artist} | NadaKita`;
}

function expandPlayer() {
  if (!state.current) return;
  const sheet = $("#playerSheet");
  sheet.classList.remove("is-mini");
  sheet.classList.add("is-full");
  document.body.style.overflow = "hidden";
}

function collapsePlayer() {
  const sheet = $("#playerSheet");
  sheet.classList.remove("is-full");
  sheet.classList.add("is-mini");
  document.body.style.overflow = "";
}

function ensureYouTubeAPI() {
  if (window.YT?.Player) return Promise.resolve();
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("YouTube Player API terlalu lama dimuat.")), 16000);
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timer);
      if (typeof previousCallback === "function") previousCallback();
      resolve();
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      clearTimeout(timer);
      reject(new Error("Gagal memuat pemutar YouTube. Periksa koneksi atau pemblokir iklan."));
    };
    document.head.appendChild(script);
  });

  return youtubeApiPromise;
}

async function loadYouTubeTrack(track) {
  try {
    await ensureYouTubeAPI();
    if (!state.current || trackKey(state.current) !== trackKey(track) || state.current.source !== "youtube") return;

    if (youtubePlayer?.loadVideoById) {
      youtubePlayer.loadVideoById(track.videoId);
      return;
    }

    const options = {
      width: "100%",
      height: "100%",
      videoId: track.videoId,
      playerVars: { playsinline: 1, rel: 0 },
      events: {
        onReady: (event) => {
          event.target.setVolume(state.volume * 100);
          if (state.current?.source === "youtube") event.target.playVideo();
        },
        onStateChange: (event) => {
          if (state.current?.source !== "youtube") return;
          if (event.data === window.YT.PlayerState.PLAYING) {
            state.isPlaying = true;
            updatePlayControls();
          } else if (event.data === window.YT.PlayerState.PAUSED) {
            state.isPlaying = false;
            updatePlayControls();
          } else if (event.data === window.YT.PlayerState.ENDED) {
            state.isPlaying = false;
            handleTrackEnded();
          }
        },
        onError: () => {
          state.isPlaying = false;
          updatePlayControls();
          showToast("Video tidak bisa diputar. Mungkin pemilik menonaktifkan sematan.");
        }
      }
    };

    if (location.protocol === "https:" || location.protocol === "http:") {
      options.playerVars.origin = location.origin;
    }
    youtubePlayer = new window.YT.Player("youtubePlayer", options);
  } catch (error) {
    state.isPlaying = false;
    updatePlayControls();
    showToast(error.message);
  }
}

async function playTrack(track, contextTracks = null, contextIndex = -1) {
  if (!track) return;
  registerTracks([track]);

  // Antrian offline hanya berisi lagu yang benar-benar punya salinan lokal.
  // Ini mencegah tombol Next berpindah ke YouTube/stream yang butuh internet.
  if (!navigator.onLine && !isTrackAvailableOffline(track)) {
    showToast(track.source === "youtube"
      ? "YouTube membutuhkan internet dan tidak dapat disimpan offline."
      : "Lagu ini belum tersedia offline. Unduh playlist saat online terlebih dahulu.", 5000);
    return;
  }
  const playableContext = !navigator.onLine && Array.isArray(contextTracks)
    ? contextTracks.filter(isTrackAvailableOffline)
    : contextTracks;

  if (Array.isArray(playableContext) && playableContext.length) {
    state.queue = [...playableContext];
    state.queueIndex = contextIndex >= 0 && playableContext[contextIndex] && trackKey(playableContext[contextIndex]) === trackKey(track)
      ? contextIndex
      : Math.max(0, playableContext.findIndex((item) => trackKey(item) === trackKey(track)));
  } else {
    const existingIndex = state.queue.findIndex((item) => trackKey(item) === trackKey(track));
    if (existingIndex >= 0) {
      state.queueIndex = existingIndex;
    } else {
      state.queue = [track];
      state.queueIndex = 0;
    }
  }

  state.current = track;
  state.isPlaying = false;
  addToHistory(track);
  syncPlayer();

  if (track.source === "free") {
    try { youtubePlayer?.pauseVideo?.(); } catch (_) {}
    try {
      const key = trackKey(track);
      const offlineUrl = await getOfflineAudioUrl(track);
      if (!state.current || trackKey(state.current) !== key) return;
      if (!offlineUrl && !navigator.onLine) {
        state.isPlaying = false;
        updatePlayControls();
        showToast("Salinan offline tidak ditemukan. Pilih lagu dari Musik offline.", 5000);
        return;
      }
      const sourceKind = offlineUrl ? "offline" : "stream";
      if (audio.dataset.trackKey !== key || !audio.getAttribute("src") || audio.dataset.offlineSource !== sourceKind) {
        audio.src = offlineUrl || track.streamUrl;
        audio.dataset.trackKey = key;
        audio.dataset.offlineSource = sourceKind;
        audio.load();
      }
      audio.volume = state.volume;
      await audio.play();
    } catch (error) {
      console.warn("Audio play gagal:", error);
      showToast("Browser menahan pemutaran. Tekan tombol play sekali lagi.");
    }
  } else {
    audio.pause();
    state.isPlaying = true;
    updatePlayControls();
    // Video langsung dibuka besar agar player YouTube selalu terlihat.
    expandPlayer();
    loadYouTubeTrack(track);
  }

  if ($("#queueDialog").open) renderQueue();
}

function togglePlay() {
  if (!state.current) return;
  if (state.current.source === "free") {
    if (!navigator.onLine && audio.dataset.offlineSource !== "offline") {
      showToast("Lagu ini tidak tersedia offline. Buka Library → Musik offline.", 5000);
      return;
    }
    if (audio.paused) audio.play().catch(() => showToast("Lagu tidak dapat diputar. Coba lagu lain."));
    else audio.pause();
  } else {
    try {
      if (!youtubePlayer?.playVideo) return;
      if (state.isPlaying) youtubePlayer.pauseVideo();
      else youtubePlayer.playVideo();
    } catch (_) {
      showToast("Pemutar YouTube belum siap.");
    }
  }
}

function nextTrack(automatic = false) {
  if (!state.queue.length) return;
  let nextIndex;

  if (state.shuffle && state.queue.length > 1) {
    do {
      nextIndex = Math.floor(Math.random() * state.queue.length);
    } while (nextIndex === state.queueIndex);
  } else if (state.queueIndex < state.queue.length - 1) {
    nextIndex = state.queueIndex + 1;
  } else if (state.repeat === "all" || !automatic) {
    nextIndex = 0;
  } else {
    state.isPlaying = false;
    updatePlayControls();
    return;
  }

  playTrack(state.queue[nextIndex], state.queue, nextIndex);
}

function previousTrack() {
  if (!state.current) return;
  let currentTime = 0;
  try {
    currentTime = state.current.source === "free" ? audio.currentTime : youtubePlayer?.getCurrentTime?.() || 0;
  } catch (_) {}

  if (currentTime > 3) {
    seekTo(0);
    return;
  }
  if (!state.queue.length) return;
  const previousIndex = state.queueIndex > 0 ? state.queueIndex - 1 : state.queue.length - 1;
  playTrack(state.queue[previousIndex], state.queue, previousIndex);
}

function handleTrackEnded() {
  if (state.repeat === "one") {
    seekTo(0);
    if (state.current?.source === "free") audio.play().catch(() => {});
    else youtubePlayer?.playVideo?.();
  } else {
    nextTrack(true);
  }
}

function currentDuration() {
  if (!state.current) return 0;
  if (state.current.source === "free") return Number.isFinite(audio.duration) ? audio.duration : 0;
  try { return youtubePlayer?.getDuration?.() || 0; } catch (_) { return 0; }
}

function currentPosition() {
  if (!state.current) return 0;
  if (state.current.source === "free") return audio.currentTime || 0;
  try { return youtubePlayer?.getCurrentTime?.() || 0; } catch (_) { return 0; }
}

function seekTo(seconds) {
  if (!state.current) return;
  if (state.current.source === "free") {
    if (Number.isFinite(audio.duration)) audio.currentTime = Math.max(0, Math.min(seconds, audio.duration));
  } else {
    try { youtubePlayer?.seekTo?.(Math.max(0, seconds), true); } catch (_) {}
  }
  updateProgress();
}

function updateProgress() {
  if (state.seeking) return;
  const duration = currentDuration();
  const position = Math.min(currentPosition(), duration || currentPosition());
  const progress = duration > 0 ? Math.min(1, position / duration) : 0;
  $("#seekBar").value = Math.round(progress * 1000);
  $("#currentTime").textContent = formatTime(position);
  $("#duration").textContent = formatTime(duration);
  $("#miniProgress").style.setProperty("--progress", `${progress * 100}%`);

  if (state.current?.source === "free" && "mediaSession" in navigator && "setPositionState" in navigator.mediaSession && duration > 0) {
    try {
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate: audio.playbackRate || 1,
        position: Math.max(0, Math.min(position, duration))
      });
    } catch (_) {}
  }
}

function setupMediaSession() {
  if (!("mediaSession" in navigator)) return;
  const handlers = {
    play: () => { if (state.current?.source === "free") audio.play().catch(() => {}); },
    pause: () => { if (state.current?.source === "free") audio.pause(); },
    nexttrack: () => nextTrack(false),
    previoustrack: () => previousTrack(),
    seekto: (details) => {
      if (details.seekTime != null) seekTo(details.seekTime);
    }
  };

  Object.entries(handlers).forEach(([action, handler]) => {
    try { navigator.mediaSession.setActionHandler(action, handler); } catch (_) {}
  });
}

function openNewPlaylist() {
  state.pendingTrackAfterCreate = null;
  openPlaylistEditor();
}

function openPlaylistEditor(playlist = null) {
  $("#playlistDialogTitle").textContent = playlist ? "Edit nama playlist" : "Playlist baru";
  $("#playlistId").value = playlist?.id || "";
  $("#playlistName").value = playlist?.name || "";
  openDialog($("#playlistDialog"));
  setTimeout(() => $("#playlistName").focus(), 100);
}

function savePlaylistFromForm(event) {
  event.preventDefault();
  const name = $("#playlistName").value.trim();
  if (!name) return;
  const id = $("#playlistId").value;

  if (id) {
    const playlist = state.playlists.find((item) => item.id === id);
    if (playlist) {
      playlist.name = name;
      playlist.updatedAt = Date.now();
    }
    showToast("Nama playlist diperbarui.");
  } else {
    const newPlaylist = {
      id: globalThis.crypto?.randomUUID?.() || `playlist-${Date.now()}`,
      name,
      tracks: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    state.playlists.unshift(newPlaylist);
    if (state.pendingTrackAfterCreate) {
      newPlaylist.tracks.push(state.pendingTrackAfterCreate);
      state.pendingTrackAfterCreate = null;
      showToast(`Playlist dibuat dan lagu ditambahkan.`);
    } else {
      showToast("Playlist baru dibuat.");
    }
  }

  saveJSON(STORAGE_KEYS.playlists, state.playlists);
  closeDialog($("#playlistDialog"));
  renderLibrary();
}

function openAddToPlaylist(track) {
  state.trackToAdd = track;
  const choices = $("#playlistChoices");
  choices.innerHTML = state.playlists.length ? state.playlists.map((playlist) => `<button class="playlist-choice" type="button" data-playlist-choice="${escapeHTML(playlist.id)}">
    <strong>${escapeHTML(playlist.name)}</strong><span>${playlist.tracks.length} lagu</span>
  </button>`).join("") : emptyState("Belum ada playlist", "Buat playlist baru untuk menyimpan lagu ini.");
  openDialog($("#addToPlaylistDialog"));
}

function addTrackToPlaylist(playlistId, track) {
  const playlist = state.playlists.find((item) => item.id === playlistId);
  if (!playlist || !track) return;
  if (playlist.tracks.some((item) => trackKey(item) === trackKey(track))) {
    showToast("Lagu sudah ada di playlist ini.");
    return;
  }
  playlist.tracks.push(track);
  playlist.updatedAt = Date.now();
  saveJSON(STORAGE_KEYS.playlists, state.playlists);
  renderLibrary();
  closeDialog($("#addToPlaylistDialog"));
  showToast(`Ditambahkan ke “${playlist.name}”.`);
}

function openPlaylistDetail(playlistId) {
  state.activePlaylistId = playlistId;
  renderPlaylistDetail();
  openDialog($("#playlistDetailDialog"));
}

function renderPlaylistDetail() {
  const playlist = state.playlists.find((item) => item.id === state.activePlaylistId);
  if (!playlist) {
    closeDialog($("#playlistDetailDialog"));
    return;
  }
  const offline = playlistOfflineStatus(playlist);
  let offlineMeta = "";
  if (offline.saved) {
    offlineMeta = ` • ${offline.downloadedCount}/${offline.total} Audius offline`;
    if (offline.unavailableCount) offlineMeta += ` • ${offline.unavailableCount} tanpa izin unduh`;
    if (offline.needsUpdate) offlineMeta += " • perlu dilengkapi";
  }
  $("#detailPlaylistName").textContent = playlist.name;
  $("#detailPlaylistMeta").textContent = `${playlist.tracks.length} lagu${offlineMeta}`;
  $("#playPlaylistButton").disabled = playlist.tracks.length === 0;
  renderTrackList($("#detailPlaylistTracks"), playlist.tracks, {
    playlistId: playlist.id,
    emptyTitle: "Playlist masih kosong",
    emptyMessage: "Tambahkan lagu melalui tombol + pada daftar lagu."
  });
  updateOfflinePlaylistButton();
}

function removeTrackFromPlaylist(playlistId, key) {
  const playlist = state.playlists.find((item) => item.id === playlistId);
  if (!playlist) return;
  playlist.tracks = playlist.tracks.filter((track) => trackKey(track) !== key);
  playlist.updatedAt = Date.now();
  saveJSON(STORAGE_KEYS.playlists, state.playlists);
  renderPlaylistDetail();
  renderLibrary();
  showToast("Lagu dihapus dari playlist.");
}

function renderQueue() {
  renderTrackList($("#queueTracks"), state.queue, {
    emptyTitle: "Antrian kosong",
    emptyMessage: "Pilih lagu untuk mulai mendengarkan."
  });
}

function openDialog(dialog) {
  if (!dialog || dialog.open) return;
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function closeDialog(dialog) {
  if (!dialog) return;
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

function startSleepTimer(minutes) {
  const value = Number(minutes);
  if (!Number.isFinite(value) || value < 1 || value > 180) {
    showToast("Masukkan durasi antara 1 sampai 180 menit.");
    return;
  }
  clearTimeout(state.sleepTimeout);
  state.sleepEnd = Date.now() + value * 60 * 1000;
  state.sleepTimeout = setTimeout(finishSleepTimer, value * 60 * 1000);
  updateSleepTimerUI();
  closeDialog($("#sleepDialog"));
  showToast(`Sleep timer disetel ${value} menit.`);
}

function cancelSleepTimer(showMessage = true) {
  clearTimeout(state.sleepTimeout);
  state.sleepTimeout = null;
  state.sleepEnd = null;
  updateSleepTimerUI();
  if (showMessage) showToast("Sleep timer dimatikan.");
}

function finishSleepTimer() {
  cancelSleepTimer(false);
  audio.pause();
  try { youtubePlayer?.pauseVideo?.(); } catch (_) {}
  closeDialog($("#sleepDialog"));
  showToast("Waktu tidur habis. Musik dijeda.", 5000);
}

function updateSleepTimerUI() {
  const label = $("#sleepTimerLabel");
  if (!state.sleepEnd) {
    label.textContent = "Sleep timer";
    return;
  }
  const remaining = Math.max(0, state.sleepEnd - Date.now());
  const minutes = Math.floor(remaining / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  label.textContent = `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function applyTheme(theme) {
  const selected = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = selected;
  writeText(STORAGE_KEYS.theme, selected);
  $("#themeIcon").textContent = selected === "dark" ? "☀" : "☾";
  $("#themeToggle").setAttribute("aria-label", `Ganti ke mode ${selected === "dark" ? "terang" : "gelap"}`);
  $('meta[name="theme-color"]').setAttribute("content", selected === "dark" ? "#0b0d12" : "#f5f6f0");
}

function getTrackContext(element) {
  const trackItem = element.closest(".track-item");
  if (trackItem) {
    const container = trackItem.parentElement;
    return {
      tracks: container?._tracks || null,
      index: Number(trackItem.dataset.index)
    };
  }
  const recentCard = element.closest(".recent-card");
  if (recentCard) {
    return {
      tracks: recentCard.parentElement?._tracks || null,
      index: Number(recentCard.dataset.index)
    };
  }
  return { tracks: null, index: -1 };
}

document.addEventListener("click", (event) => {
  const goButton = event.target.closest("[data-go]");
  if (goButton) {
    switchView(goButton.dataset.go);
    return;
  }

  const modeButton = event.target.closest("[data-mode]");
  if (modeButton) {
    setMode(modeButton.dataset.mode);
    return;
  }

  const artistButton = event.target.closest("[data-artist]");
  if (artistButton) {
    switchView("search");
    $("#searchInput").value = artistButton.dataset.artist;
    $("#searchForm").requestSubmit();
    return;
  }

  const closeButton = event.target.closest("[data-close]");
  if (closeButton) {
    closeDialog($(`#${closeButton.dataset.close}`));
    return;
  }

  const playlistChoice = event.target.closest("[data-playlist-choice]");
  if (playlistChoice) {
    addTrackToPlaylist(playlistChoice.dataset.playlistChoice, state.trackToAdd);
    return;
  }

  const actionElement = event.target.closest("[data-action]");
  if (!actionElement) return;
  const action = actionElement.dataset.action;

  if (action === "retry-home") {
    loadHome(true);
    return;
  }
  if (action === "open-playlist") {
    openPlaylistDetail(actionElement.dataset.playlistId);
    return;
  }
  if (action === "new-playlist") {
    openNewPlaylist();
    return;
  }
  if (action === "show-favorites" || action === "show-history") {
    switchView("library");
    const target = action === "show-favorites" ? $("#favoriteTracks") : $("#historyTracks");
    setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
    return;
  }
  if (action === "remove-offline") {
    removeOfflineTrackByKey(actionElement.dataset.key);
    return;
  }

  const key = actionElement.dataset.key;
  const track = key ? trackRegistry.get(key) : null;
  if (!track) return;

  if (action === "play-track") {
    const context = getTrackContext(actionElement);
    if (state.current && trackKey(state.current) === key && state.view !== "library") {
      togglePlay();
    } else {
      playTrack(track, context.tracks, context.index);
    }
  } else if (action === "toggle-like") {
    toggleFavorite(track);
  } else if (action === "add-playlist") {
    openAddToPlaylist(track);
  } else if (action === "remove-from-playlist") {
    removeTrackFromPlaylist(actionElement.dataset.playlistId, key);
  }
});

$("#searchForm").addEventListener("submit", handleSearch);
$("#refreshHome").addEventListener("click", () => loadHome(true));
$("#refreshHomeDesktop").addEventListener("click", () => loadHome(true));
$("#explorePrev").addEventListener("click", () => slideExplore(-1));
$("#exploreNext").addEventListener("click", () => slideExplore(1));
$("#homeTracks").addEventListener("scroll", () => requestAnimationFrame(updateExploreArrows), { passive: true });
window.addEventListener("resize", updateExploreArrows);
$("#heroPlayButton").addEventListener("click", () => {
  const tracks = state.homeDisplayTracks;
  if (tracks.length) playTrack(tracks[0], tracks, 0);
});
$("#themeToggle").addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

$("#expandPlayerButton").addEventListener("click", expandPlayer);
$("#desktopNowButton").addEventListener("click", expandPlayer);
$("#collapsePlayerButton").addEventListener("click", collapsePlayer);
$("#playButton").addEventListener("click", togglePlay);
$("#miniPlay").addEventListener("click", togglePlay);
$("#nextButton").addEventListener("click", () => nextTrack(false));
$("#miniNext").addEventListener("click", () => nextTrack(false));
$("#prevButton").addEventListener("click", previousTrack);
$("#miniPrev").addEventListener("click", previousTrack);
$("#fullLikeButton").addEventListener("click", () => state.current && toggleFavorite(state.current));
$("#addToPlaylistButton").addEventListener("click", () => state.current && openAddToPlaylist(state.current));

$("#shuffleButton").addEventListener("click", () => {
  state.shuffle = !state.shuffle;
  syncPlayer();
  showToast(state.shuffle ? "Shuffle aktif." : "Shuffle mati.");
});

$("#repeatButton").addEventListener("click", () => {
  state.repeat = state.repeat === "off" ? "all" : state.repeat === "all" ? "one" : "off";
  syncPlayer();
  showToast(state.repeat === "off" ? "Repeat mati." : state.repeat === "all" ? "Ulangi semua lagu." : "Ulangi satu lagu.");
});

$("#seekBar").addEventListener("input", (event) => {
  state.seeking = true;
  const duration = currentDuration();
  $("#currentTime").textContent = formatTime((Number(event.target.value) / 1000) * duration);
});
$("#seekBar").addEventListener("change", (event) => {
  const duration = currentDuration();
  seekTo((Number(event.target.value) / 1000) * duration);
  state.seeking = false;
  updateProgress();
});

$("#volumeBar").addEventListener("input", (event) => {
  state.volume = Number(event.target.value);
  audio.volume = state.volume;
  writeText(STORAGE_KEYS.volume, state.volume);
  try { youtubePlayer?.setVolume?.(state.volume * 100); } catch (_) {}
});

audio.addEventListener("play", () => {
  state.isPlaying = true;
  updatePlayControls();
});
audio.addEventListener("pause", () => {
  state.isPlaying = false;
  updatePlayControls();
});
audio.addEventListener("ended", handleTrackEnded);
audio.addEventListener("timeupdate", updateProgress);
audio.addEventListener("loadedmetadata", updateProgress);
audio.addEventListener("durationchange", updateProgress);
audio.addEventListener("error", () => {
  if (state.current?.source !== "free") return;
  state.isPlaying = false;
  updatePlayControls();
  showToast(audio.dataset.offlineSource === "offline"
    ? "File offline tidak dapat dibaca. Hapus lalu unduh ulang saat online."
    : "Stream lagu gagal dimuat. Coba lagu lain atau muat ulang.", 5000);
});

$("#queueButton").addEventListener("click", () => {
  renderQueue();
  openDialog($("#queueDialog"));
});
$("#newPlaylistButton").addEventListener("click", openNewPlaylist);
$("#playlistForm").addEventListener("submit", savePlaylistFromForm);
$("#createAndAddButton").addEventListener("click", () => {
  state.pendingTrackAfterCreate = state.trackToAdd;
  closeDialog($("#addToPlaylistDialog"));
  openPlaylistEditor();
});
$("#editPlaylistButton").addEventListener("click", () => {
  const playlist = state.playlists.find((item) => item.id === state.activePlaylistId);
  if (!playlist) return;
  closeDialog($("#playlistDetailDialog"));
  openPlaylistEditor(playlist);
});
$("#deletePlaylistButton").addEventListener("click", () => {
  const playlist = state.playlists.find((item) => item.id === state.activePlaylistId);
  if (!playlist) return;
  if (state.offlineBusy?.playlistId === playlist.id) {
    showToast("Tunggu unduhan playlist ini selesai sebelum menghapusnya.");
    return;
  }
  const hasOffline = Boolean(state.offlinePlaylists[playlist.id]);
  if (!confirm(`Hapus playlist “${playlist.name}”?${hasOffline ? " Unduhan offline khusus playlist ini juga dihapus." : ""}`)) return;
  state.playlists = state.playlists.filter((item) => item.id !== playlist.id);
  saveJSON(STORAGE_KEYS.playlists, state.playlists);
  closeDialog($("#playlistDetailDialog"));
  if (hasOffline) removePlaylistOffline(playlist.id, false);
  else renderLibrary();
  showToast("Playlist dihapus.");
});
$("#playPlaylistButton").addEventListener("click", () => {
  const playlist = state.playlists.find((item) => item.id === state.activePlaylistId);
  if (!playlist?.tracks.length) return;
  const tracks = navigator.onLine ? playlist.tracks : playlist.tracks.filter(isTrackAvailableOffline);
  if (!tracks.length) {
    showToast("Belum ada lagu playlist ini yang tersedia offline.", 5000);
    return;
  }
  closeDialog($("#playlistDetailDialog"));
  playTrack(tracks[0], tracks, 0);
});
$("#offlinePlaylistButton").addEventListener("click", () => {
  const playlistId = state.activePlaylistId;
  const playlist = state.playlists.find((item) => item.id === playlistId);
  if (!playlist) return;
  const offline = playlistOfflineStatus(playlist);
  if (offline.saved && !offline.needsUpdate) removePlaylistOffline(playlistId);
  else downloadPlaylistOffline(playlistId);
});
$("#removeOfflineButton").addEventListener("click", () => {
  if (state.activePlaylistId) removePlaylistOffline(state.activePlaylistId);
});
$("#clearOfflineButton").addEventListener("click", clearAllOffline);
$("#clearHistoryButton").addEventListener("click", () => {
  if (!state.history.length || !confirm("Hapus semua riwayat putar?")) return;
  state.history = [];
  saveJSON(STORAGE_KEYS.history, state.history);
  renderLibrary();
  renderRecent();
  showToast("Riwayat putar dihapus.");
});

$("#sleepTimerButton").addEventListener("click", () => openDialog($("#sleepDialog")));
$$("[data-minutes]").forEach((button) => button.addEventListener("click", () => startSleepTimer(button.dataset.minutes)));
$("#setCustomTimer").addEventListener("click", () => startSleepTimer($("#customMinutes").value));
$("#cancelSleepTimer").addEventListener("click", () => {
  cancelSleepTimer(true);
  closeDialog($("#sleepDialog"));
});

$$("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog(dialog);
  });
});

function updateConnectionUI() {
  const offline = !navigator.onLine;
  $("#connectionBadge").hidden = !offline;
  $("#offlineNotice").hidden = !offline;
}

window.addEventListener("online", () => {
  updateConnectionUI();
  showToast("Kembali online. Rekomendasi dapat dimuat lagi.");
  if (state.view === "home") loadHome(true);
});
window.addEventListener("offline", () => {
  updateConnectionUI();
  showToast("Kamu offline. Buka Musik offline untuk tetap mendengarkan.", 5000);
  if (state.view === "home") loadHome(false);
});

window.addEventListener("beforeunload", (event) => {
  if (!state.offlineBusy) return;
  event.preventDefault();
  event.returnValue = "";
});

setInterval(() => {
  if (state.current?.source === "youtube") updateProgress();
  if (state.sleepEnd) updateSleepTimerUI();
}, 1000);

const initialTheme = readText(STORAGE_KEYS.theme, "dark");
applyTheme(initialTheme);
updateConnectionUI();
setupMediaSession();
renderLibrary();
renderRecent();
setMode(state.mode, true);

const requestedView = new URLSearchParams(location.search).get("view");
if (["home", "search", "library"].includes(requestedView)) switchView(requestedView);

refreshOfflineState();

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.warn("Service worker gagal didaftarkan:", error);
    });
  });
}
~~~

## `manifest.json`

~~~json
{
  "id": "./",
  "name": "NadaKita — Musik untuk harimu",
  "short_name": "NadaKita",
  "description": "Pemutar NadaKita dengan playlist offline, Audius, YouTube, favorit, antrian, dan sleep timer.",
  "lang": "id",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "orientation": "any",
  "background_color": "#0b0d12",
  "theme_color": "#0b0d12",
  "categories": [
    "music",
    "entertainment"
  ],
  "icons": [
    {
      "src": "icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "icons/icon-maskable-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "icons/icon.svg",
      "sizes": "any",
      "type": "image/svg+xml",
      "purpose": "any"
    }
  ],
  "shortcuts": [
    {
      "name": "Cari musik",
      "short_name": "Cari",
      "url": "./?view=search",
      "icons": [
        {
          "src": "icons/icon-192.png",
          "sizes": "192x192"
        }
      ]
    },
    {
      "name": "Library",
      "short_name": "Library",
      "url": "./?view=library",
      "icons": [
        {
          "src": "icons/icon-192.png",
          "sizes": "192x192"
        }
      ]
    },
    {
      "name": "Musik offline",
      "short_name": "Offline",
      "url": "./?view=library",
      "icons": [
        {
          "src": "icons/icon-192.png",
          "sizes": "192x192"
        }
      ]
    }
  ]
}
~~~

## `service-worker.js`

~~~javascript
const CACHE_NAME = "nadakita-static-v9";
const APP_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/icon-maskable.svg",
  "./icons/ambient.jpg",
  "./icons/cover-favorites.svg",
  "./icons/cover-history.svg",
  "./icons/cover-new.svg",
  "./icons/cover-playlist.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigasi: coba jaringan dahulu agar versi baru cepat terlihat,
  // lalu jatuh ke app shell saat offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          }
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Kode utama: jaringan dahulu agar API key dan fitur terbaru tidak
  // tertahan di cache. Jika offline, salinan cache tetap dipakai.
  const isAppCode = /\/(?:index\.html|style\.css|app\.js|manifest\.json)$/.test(url.pathname);
  if (isAppCode) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Ikon/gambar: cache dahulu, lalu perbarui di belakang layar.
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkUpdate = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkUpdate;
    })
  );
});
~~~

## `PANDUAN.md`

~~~markdown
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
~~~

## `icons/icon.svg`

~~~xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bg" cx="82%" cy="12%" r="115%">
      <stop offset="0" stop-color="#352650"/>
      <stop offset=".48" stop-color="#191b29"/>
      <stop offset="1" stop-color="#0b0e15"/>
    </radialGradient>
    <linearGradient id="n" x1="126" y1="142" x2="388" y2="376" gradientUnits="userSpaceOnUse">
      <stop stop-color="#d8ff91"/>
      <stop offset=".42" stop-color="#9af0bd"/>
      <stop offset="1" stop-color="#a78bfa"/>
    </linearGradient>
    <linearGradient id="edge" x1="70" y1="40" x2="450" y2="480" gradientUnits="userSpaceOnUse">
      <stop stop-color="#e2ffc2" stop-opacity=".65"/>
      <stop offset="1" stop-color="#a78bfa" stop-opacity=".18"/>
    </linearGradient>
    <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="10" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect width="512" height="512" rx="118" fill="url(#bg)"/>
  <circle cx="418" cy="88" r="142" fill="#a78bfa" opacity=".13"/>
  <circle cx="84" cy="442" r="154" fill="#c6ff78" opacity=".055"/>
  <rect x="7" y="7" width="498" height="498" rx="112" fill="none" stroke="url(#edge)" stroke-width="6"/>
  <path d="M132 358V154L380 358V154" fill="none" stroke="#05070b" stroke-opacity=".42" stroke-width="70" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 7)"/>
  <path d="M132 358V154L380 358V154" fill="none" stroke="url(#n)" stroke-width="58" stroke-linecap="round" stroke-linejoin="round" filter="url(#softGlow)"/>
  <circle cx="132" cy="358" r="12" fill="#c6a8ff"/>
  <circle cx="380" cy="154" r="12" fill="#e0ffad"/>
</svg>
~~~

## `icons/icon-maskable.svg`

~~~xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bg" cx="80%" cy="12%" r="120%">
      <stop offset="0" stop-color="#352650"/>
      <stop offset=".5" stop-color="#191b29"/>
      <stop offset="1" stop-color="#0b0e15"/>
    </radialGradient>
    <linearGradient id="n" x1="150" y1="156" x2="364" y2="360" gradientUnits="userSpaceOnUse">
      <stop stop-color="#d8ff91"/>
      <stop offset=".42" stop-color="#9af0bd"/>
      <stop offset="1" stop-color="#a78bfa"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <circle cx="414" cy="88" r="140" fill="#a78bfa" opacity=".12"/>
  <path d="M154 344V168L358 344V168" fill="none" stroke="#07090e" stroke-opacity=".4" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 6)"/>
  <path d="M154 344V168L358 344V168" fill="none" stroke="url(#n)" stroke-width="48" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="154" cy="344" r="9" fill="#c6a8ff"/>
  <circle cx="358" cy="168" r="9" fill="#e0ffad"/>
</svg>
~~~

## `icons/cover-favorites.svg`

~~~xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320">
  <defs>
    <linearGradient id="g" x1="35" y1="25" x2="285" y2="300" gradientUnits="userSpaceOnUse">
      <stop stop-color="#ff9a9e"/>
      <stop offset=".45" stop-color="#e46f9d"/>
      <stop offset="1" stop-color="#7157b8"/>
    </linearGradient>
    <radialGradient id="shine"><stop stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="320" height="320" rx="58" fill="url(#g)"/>
  <circle cx="268" cy="48" r="132" fill="url(#shine)"/>
  <circle cx="48" cy="290" r="120" fill="#401f68" opacity=".18"/>
  <path d="M48 116c42-8 59-35 67-67M216 286c8-43 34-63 72-75" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/>
  <path d="M160 244S73 194 73 127c0-53 61-65 87-26 26-39 87-27 87 26 0 67-87 117-87 117Z" fill="#fff" fill-opacity=".94"/>
  <path d="M111 118c8-19 27-23 41-11" fill="none" stroke="#e46f9d" stroke-opacity=".5" stroke-width="9" stroke-linecap="round"/>
  <circle cx="247" cy="79" r="7" fill="#fff" opacity=".72"/>
  <circle cx="72" cy="241" r="5" fill="#fff" opacity=".48"/>
</svg>
~~~

## `icons/cover-history.svg`

~~~xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320">
  <defs>
    <linearGradient id="g" x1="30" y1="25" x2="290" y2="300" gradientUnits="userSpaceOnUse">
      <stop stop-color="#6f8df6"/>
      <stop offset=".48" stop-color="#7264bd"/>
      <stop offset="1" stop-color="#322b68"/>
    </linearGradient>
  </defs>
  <rect width="320" height="320" rx="58" fill="url(#g)"/>
  <circle cx="268" cy="54" r="118" fill="#b8c8ff" opacity=".13"/>
  <circle cx="48" cy="290" r="120" fill="#1c2155" opacity=".2"/>
  <path d="M70 100a102 102 0 1 1-4 104" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 13"/>
  <circle cx="160" cy="163" r="78" fill="#fff" fill-opacity=".13" stroke="#fff" stroke-opacity=".82" stroke-width="9"/>
  <path d="M160 112v53l37 23" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="m67 80 3 19 19 3-19 4-3 19-4-19-19-4 19-3Z" fill="#d9e1ff" opacity=".9"/>
  <circle cx="251" cy="236" r="7" fill="#c8d3ff" opacity=".7"/>
</svg>
~~~

## `icons/cover-new.svg`

~~~xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320">
  <defs>
    <linearGradient id="g" x1="34" y1="24" x2="286" y2="300" gradientUnits="userSpaceOnUse">
      <stop stop-color="#b8ed71"/>
      <stop offset=".44" stop-color="#66c99a"/>
      <stop offset="1" stop-color="#497fa5"/>
    </linearGradient>
  </defs>
  <rect width="320" height="320" rx="58" fill="url(#g)"/>
  <circle cx="270" cy="48" r="125" fill="#efffd7" opacity=".17"/>
  <path d="M-10 245c84-70 147 43 240-25s125-18 125-18" fill="none" stroke="#173f42" stroke-opacity=".18" stroke-width="38" stroke-linecap="round"/>
  <rect x="79" y="79" width="162" height="162" rx="47" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-opacity=".65" stroke-width="5" stroke-dasharray="8 9"/>
  <path d="M160 111v98M111 160h98" stroke="#fff" stroke-width="19" stroke-linecap="round"/>
  <path d="m248 67 4 16 16 4-16 4-4 16-4-16-16-4 16-4Z" fill="#f4ffdF"/>
  <circle cx="67" cy="246" r="8" fill="#fff" opacity=".52"/>
</svg>
~~~

## `icons/cover-playlist.svg`

~~~xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320">
  <defs>
    <linearGradient id="g" x1="30" y1="25" x2="290" y2="300" gradientUnits="userSpaceOnUse">
      <stop stop-color="#7ce0cf"/>
      <stop offset=".45" stop-color="#668bc4"/>
      <stop offset="1" stop-color="#684b9d"/>
    </linearGradient>
  </defs>
  <rect width="320" height="320" rx="58" fill="url(#g)"/>
  <circle cx="266" cy="56" r="120" fill="#d5fff6" opacity=".14"/>
  <circle cx="56" cy="286" r="120" fill="#2c275f" opacity=".2"/>
  <rect x="75" y="78" width="170" height="166" rx="39" fill="#fff" fill-opacity=".15" stroke="#fff" stroke-opacity=".72" stroke-width="5"/>
  <path d="M111 126h98M111 161h98M111 196h60" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
  <circle cx="224" cy="218" r="38" fill="#d9fff7"/>
  <path d="M215 198v40l32-20Z" fill="#5987ae"/>
</svg>
~~~

## Aset biner

File berikut disertakan dalam ZIP dan harus tetap berada di folder `icons/`:

- `icons/icon-192.png`
- `icons/icon-512.png`
- `icons/icon-maskable-512.png`
- `icons/ambient.jpg

Dokumen `SEMUA-KODE.md` tidak menyertakan dirinya sendiri agar tidak berulang. Semua kode aplikasi dan SVG sudah lengkap di atas.
