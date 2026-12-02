"use strict";

// ============================================================
// KONFIGURASI UTAMA — letakkan API key YouTube Anda di sini.
// Key ini akan terlihat di browser. Batasi dengan HTTP referrer!
// ============================================================
const CONFIG = {
  YOUTUBE_API_KEY: "AIzaSyCOOtlMALfk1yHSQM9gMkq0njpC647AN20",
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