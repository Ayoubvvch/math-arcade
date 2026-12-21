/**
 * Math Arcade Global Music Engine & Metadata Player
 * - Persists extracted ID3 metadata, album cover thumbnails, active track & timestamp in localStorage
 * - Caches full MP3 audio blobs locally in Cache API + IndexedDB so tracks are downloaded only once
 * - Continues seamless playback across the Math Arcade Hub and all 7 games
 * - Renders an isolated Shadow DOM PS5-style Now Playing toast, compact floating pill, and full Music Deck
 */

(function() {
  if (typeof window === 'undefined' || window.MathArcadeMusic) return;

  const STORAGE_KEY = 'math_arcade_music_state_v1';
  const CACHE_NAME = 'math-arcade-music-v1';
  const IDB_NAME = 'math_arcade_music_db';
  const IDB_STORE = 'tracks';
  const SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
  const SHARED_BASE = SCRIPT_SRC ? SCRIPT_SRC.slice(0, SCRIPT_SRC.lastIndexOf('/') + 1) : '';

  const PLAYLIST = [
    {
      id: 'meghan-no-untouchable',
      title: 'Meghan Trainor - No (Lyrics) Untouchable',
      artist: '7clouds Rock',
      year: '2023',
      genre: 'Rock / Pop',
      duration: 213.62,
      accent: '#f43f5e',
      url: 'https://archive.org/download/meghan-trainor-no-lyrics-untouchable-7clouds-rock-20261221223321-43cc/Meghan%20Trainor%20-%20No%20%28Lyrics%29%20Untouchable_%F0%9F%91%A4%207clouds%20Rock.mp3'
    },
    {
      id: 'chris-grey-wrong',
      title: 'chris grey - wrong (extended) // slowed + reverb',
      artist: 'Sun Bee',
      year: '2026',
      genre: 'Slowed + Reverb',
      duration: 272.11,
      accent: '#94a3b8',
      url: 'https://archive.org/download/chris-grey-wrong-extended-slowed-reverb-w-lyrics-s-20261221223455-a749/chris%20grey%20-%20wrong%20%28extended%29%20_%20slowed%20%2B%20reverb%20w_lyrics_%F0%9F%91%A4%20Sun%20Bee.mp3'
    },
    {
      id: 'anitta-downtown',
      title: 'Anitta & J Balvin - Downtown (slowed + reverb)',
      artist: 'ty wazowski',
      year: '2020',
      genre: 'Slowed + Reverb',
      duration: 233.50,
      accent: '#38bdf8',
      url: 'https://archive.org/download/anitta-j-balvin-downtown-slowed-reverb-ty-wazowski-20261221223842-d8cb/Anitta%20%26%20J%20Balvin%20-%20Downtown%20%28slowed%20%2B%20reverb%29_%F0%9F%91%A4%20ty%20wazowski.mp3'
    },
    {
      id: 'cardigan-wanna-be-yours',
      title: 'Cardigan x Wanna be yours Mashup (slowed + reverb)',
      artist: 'PureMusic',
      year: '2024',
      genre: 'Mashup • Slowed',
      duration: 253.37,
      accent: '#f59e0b',
      url: 'https://archive.org/download/cardigan-x-wanna-be-yours-mashup-slowed-reverb-pur-20261221224023-d58d/Cardigan%20x%20Wanna%20be%20yours%20Mashup%20%28%20slowed%20%2B%20reverb%20%29_%F0%9F%91%A4%20PureMusic.mp3'
    },
    {
      id: 'tory-lanez-color-violet',
      title: 'Tory Lanez - The Color Violet (slowed + reverb)',
      artist: 'slowed vibes 𑣲⋆',
      year: '2026',
      genre: 'R&B • Slowed',
      duration: 259.61,
      accent: '#a855f7',
      url: 'https://archive.org/download/tory-lanez-the-color-violet-slowed-reverb-slowed-v-20261221224356-5eb2/Tory%20Lanez%20-%20The%20Color%20Violet%20%28slowed%20%2B%20reverb%29_%F0%9F%91%A4%20slowed%20vibes%20%F0%91%A3%B2%E2%8B%86.mp3'
    }
  ];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createFallbackSvg(track) {
    const c = track.accent || '#38bdf8';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="${c}"/></linearGradient></defs><rect width="180" height="180" rx="22" fill="url(#g)"/><circle cx="90" cy="90" r="56" fill="rgba(5,9,20,0.68)" stroke="rgba(255,255,255,0.28)" stroke-width="3"/><circle cx="90" cy="90" r="16" fill="${c}"/><text x="90" y="96" text-anchor="middle" fill="#fff" font-size="18" font-family="sans-serif" font-weight="900">♪</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function loadState() {
    const base = {
      activeIndex: 0,
      currentTime: 0,
      isPlaying: true,
      userPaused: false,
      muted: false,
      volume: 0.45,
      shuffle: false,
      repeatMode: 'all', // 'all' | 'one'
      lastTickAt: 0,
      metaById: {}
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (Number.isInteger(parsed.activeIndex) && parsed.activeIndex >= 0 && parsed.activeIndex < PLAYLIST.length) {
            base.activeIndex = parsed.activeIndex;
          }
          if (typeof parsed.currentTime === 'number' && Number.isFinite(parsed.currentTime) && parsed.currentTime >= 0) {
            base.currentTime = parsed.currentTime;
          }
          if (typeof parsed.userPaused === 'boolean') base.userPaused = parsed.userPaused;
          if (typeof parsed.isPlaying === 'boolean') base.isPlaying = parsed.isPlaying;
          if (typeof parsed.muted === 'boolean') base.muted = parsed.muted;
          if (typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)) {
            base.volume = Math.max(0, Math.min(1, parsed.volume));
          }
          if (typeof parsed.shuffle === 'boolean') base.shuffle = parsed.shuffle;
          if (parsed.repeatMode === 'one' || parsed.repeatMode === 'all') base.repeatMode = parsed.repeatMode;
          if (typeof parsed.lastTickAt === 'number') base.lastTickAt = parsed.lastTickAt;
          if (parsed.metaById && typeof parsed.metaById === 'object') base.metaById = parsed.metaById;
        }
      }
    } catch (e) {}
    return base;
  }

  let state = loadState();
  let ducked = false;
  let externalOverride = false;
  let autoplayBlocked = false;
  let drawerOpen = false;
  let toastVisible = false;
  let toastTimer = null;
  let audioEl = null;
  let activeBlobUrl = null;
  let activeTrackLoadToken = 0;
  let pendingSeekTime = null;
  let cachingInFlight = new Set();
  let metaInFlight = new Set();
  let bgPreloadStarted = false;
  let ui = null;
  let progressSaveStamp = 0;
  let inlineBindings = [];

  function saveState() {
    try {
      state.lastTickAt = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // If localStorage hits capacity due to covers, trim oldest cover and retry
      try {
        const ids = Object.keys(state.metaById);
        for (const id of ids) {
          if (state.metaById[id] && state.metaById[id].coverDataUrl) {
            delete state.metaById[id].coverDataUrl;
          }
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (_) {}
    }
  }

  function getStaticCoverUrl(track) {
    return SHARED_BASE ? `${SHARED_BASE}music-covers/${track.id}.jpg` : createFallbackSvg(track);
  }

  function getTrackMeta(track) {
    const stored = state.metaById[track.id] || {};
    const staticCover = getStaticCoverUrl(track);
    return {
      id: track.id,
      title: stored.title || track.title,
      artist: stored.artist || track.artist,
      year: stored.year || track.year || '',
      genre: stored.genre || track.genre || '',
      duration: stored.duration || track.duration || 0,
      accent: track.accent,
      cover: stored.coverDataUrl || staticCover,
      hasRealCover: !!(stored.coverDataUrl || SHARED_BASE),
      cached: !!stored.cached,
      sizeBytes: stored.sizeBytes || 0
    };
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  }

  // =========================================================================
  // INDEXEDDB + CACHE API PERSISTENT BINARY AUDIO STORE
  // =========================================================================
  let idbPromise = null;
  function openIdb() {
    if (idbPromise) return idbPromise;
    idbPromise = new Promise((resolve) => {
      if (!window.indexedDB) return resolve(null);
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
    return idbPromise;
  }

  async function idbGetBlob(id) {
    const db = await openIdb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
  }

  async function idbPutBlob(id, blob) {
    const db = await openIdb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(blob, id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  async function getCachedAudioBlob(track) {
    if (window.caches) {
      try {
        const cache = await caches.open(CACHE_NAME);
        const match = await cache.match(track.url);
        if (match) {
          const blob = await match.blob();
          if (blob && blob.size > 10000) return blob;
        }
      } catch (e) {}
    }
    const idbBlob = await idbGetBlob(track.id);
    if (idbBlob && idbBlob.size > 10000) return idbBlob;
    return null;
  }

  async function storeAudioBlob(track, blob) {
    if (!blob || blob.size < 10000) return false;
    let stored = false;
    if (window.caches) {
      try {
        const cache = await caches.open(CACHE_NAME);
        const resp = new Response(blob, {
          status: 200,
          headers: { 'Content-Type': blob.type || 'audio/mpeg' }
        });
        await cache.put(track.url, resp);
        stored = true;
      } catch (e) {}
    }
    const idbOk = await idbPutBlob(track.id, blob);
    return stored || idbOk;
  }

  // =========================================================================
  // PURE-JS ID3v2 TAG & EMBEDDED COVER ARTWORK PARSER
  // =========================================================================
  function decodeId3Text(bytes) {
    if (!bytes || bytes.length < 2) return '';
    const enc = bytes[0];
    const body = bytes.subarray(1);
    try {
      let str = '';
      if (enc === 0) {
        str = new TextDecoder('iso-8859-1').decode(body);
      } else if (enc === 1) {
        if (body.length >= 2 && body[0] === 0xfe && body[1] === 0xff) {
          str = new TextDecoder('utf-16be').decode(body.subarray(2));
        } else if (body.length >= 2 && body[0] === 0xff && body[1] === 0xfe) {
          str = new TextDecoder('utf-16le').decode(body.subarray(2));
        } else {
          str = new TextDecoder('utf-16le').decode(body);
        }
      } else if (enc === 2) {
        str = new TextDecoder('utf-16be').decode(body);
      } else {
        str = new TextDecoder('utf-8').decode(body);
      }
      return str.replace(/\0+$/g, '').trim();
    } catch (e) {
      return '';
    }
  }

  function compressCoverBlobToDataUrl(imgBlob) {
    return new Promise((resolve) => {
      const objUrl = URL.createObjectURL(imgBlob);
      const img = new Image();
      img.onload = () => {
        try {
          const size = 200;
          const cvs = document.createElement('canvas');
          cvs.width = size;
          cvs.height = size;
          const c = cvs.getContext('2d');
          // Blurred fill background + aspect-preserved foreground so text is never cropped
          const coverScale = Math.max(size / img.width, size / img.height);
          const cw = img.width * coverScale;
          const ch = img.height * coverScale;
          c.save();
          c.filter = 'blur(10px) brightness(0.7)';
          c.drawImage(img, (size - cw) / 2, (size - ch) / 2, cw, ch);
          c.restore();
          const containScale = Math.min(size / img.width, size / img.height);
          const fw = img.width * containScale;
          const fh = img.height * containScale;
          c.drawImage(img, (size - fw) / 2, (size - fh) / 2, fw, fh);
          const dataUrl = cvs.toDataURL('image/jpeg', 0.84);
          URL.revokeObjectURL(objUrl);
          resolve(dataUrl);
        } catch (e) {
          URL.revokeObjectURL(objUrl);
          resolve(null);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(null);
      };
      img.src = objUrl;
    });
  }

  async function parseId3FromBuffer(buf) {
    const u8 = new Uint8Array(buf);
    if (u8.length < 16 || u8[0] !== 0x49 || u8[1] !== 0x44 || u8[2] !== 0x33) return null;
    const ver = u8[3];
    const tagSize = ((u8[6] & 0x7f) << 21) | ((u8[7] & 0x7f) << 14) | ((u8[8] & 0x7f) << 7) | (u8[9] & 0x7f);
    const limit = Math.min(u8.length, 10 + tagSize);

    let pos = 10;
    if ((u8[5] & 0x40) && pos + 4 <= limit) {
      const extSize = ver === 4
        ? (((u8[pos] & 0x7f) << 21) | ((u8[pos + 1] & 0x7f) << 14) | ((u8[pos + 2] & 0x7f) << 7) | (u8[pos + 3] & 0x7f))
        : ((u8[pos] << 24) | (u8[pos + 1] << 16) | (u8[pos + 2] << 8) | u8[pos + 3]);
      pos += extSize;
    }

    const out = {};
    while (pos + 10 <= limit) {
      if (u8[pos] === 0) break;
      const fid = String.fromCharCode(u8[pos], u8[pos + 1], u8[pos + 2], u8[pos + 3]);
      if (!/^[A-Z0-9]{4}$/.test(fid)) break;

      const fsize = ver === 4
        ? (((u8[pos + 4] & 0x7f) << 21) | ((u8[pos + 5] & 0x7f) << 14) | ((u8[pos + 6] & 0x7f) << 7) | (u8[pos + 7] & 0x7f))
        : (((u8[pos + 4] << 24) >>> 0) + (u8[pos + 5] << 16) + (u8[pos + 6] << 8) + u8[pos + 7]);
      if (fsize <= 0 || pos + 10 + fsize > u8.length) break;

      const payload = u8.subarray(pos + 10, pos + 10 + fsize);
      if (fid === 'TIT2') {
        const t = decodeId3Text(payload);
        if (t) out.title = t;
      } else if (fid === 'TPE1') {
        const a = decodeId3Text(payload);
        if (a) out.artist = a;
      } else if (fid === 'TYER' || fid === 'TDRC') {
        const y = decodeId3Text(payload);
        if (y) out.year = y.slice(0, 4);
      } else if (fid === 'TCON') {
        const g = decodeId3Text(payload);
        if (g) out.genre = g;
      } else if (fid === 'APIC' && payload.length > 16 && !out.coverDataUrl) {
        const enc = payload[0];
        let p = 1;
        while (p < payload.length && payload[p] !== 0) p++;
        const mime = new TextDecoder('iso-8859-1').decode(payload.subarray(1, p)) || 'image/jpeg';
        p += 2; // skip null + picture type byte
        if (enc === 1 || enc === 2) {
          while (p + 1 < payload.length && !(payload[p] === 0 && payload[p + 1] === 0)) p += 2;
          p += 2;
        } else {
          while (p < payload.length && payload[p] !== 0) p++;
          p += 1;
        }
        // Fallback scan for JPEG (FFD8) or PNG (89504E47) magic bytes if offset differs
        let imgStart = p;
        for (let k = Math.max(1, p - 4); k < Math.min(payload.length - 4, p + 64); k++) {
          if ((payload[k] === 0xff && payload[k + 1] === 0xd8) ||
              (payload[k] === 0x89 && payload[k + 1] === 0x50 && payload[k + 2] === 0x4e && payload[k + 3] === 0x47)) {
            imgStart = k;
            break;
          }
        }
        if (imgStart < payload.length - 8) {
          const imgBlob = new Blob([payload.subarray(imgStart)], { type: mime.includes('png') ? 'image/png' : 'image/jpeg' });
          const dataUrl = await compressCoverBlobToDataUrl(imgBlob);
          if (dataUrl) out.coverDataUrl = dataUrl;
        }
      }
      pos += 10 + fsize;
    }
    return out;
  }

  async function extractAndSaveMeta(track, arrayBuffer, markCached = false, sizeBytes = 0) {
    const parsed = await parseId3FromBuffer(arrayBuffer);
    const prev = state.metaById[track.id] || {};
    state.metaById[track.id] = {
      title: (parsed && parsed.title) || prev.title || track.title,
      artist: (parsed && parsed.artist) || prev.artist || track.artist,
      year: (parsed && parsed.year) || prev.year || track.year,
      genre: (parsed && parsed.genre) || prev.genre || track.genre,
      duration: prev.duration || track.duration,
      coverDataUrl: (parsed && parsed.coverDataUrl) || prev.coverDataUrl || null,
      cached: markCached ? true : !!prev.cached,
      sizeBytes: sizeBytes || prev.sizeBytes || 0,
      updatedAt: Date.now()
    };
    saveState();
    renderUI();
  }

  async function hydrateTrackMetadataFast(track) {
    if (state.metaById[track.id]?.coverDataUrl || metaInFlight.has(track.id)) return;
    metaInFlight.add(track.id);
    try {
      const resp = await fetch(track.url, { headers: { Range: 'bytes=0-81919' } });
      if (resp.ok || resp.status === 206) {
        const buf = await resp.arrayBuffer();
        await extractAndSaveMeta(track, buf, false, 0);
      }
    } catch (e) {
      // Non-fatal; full download will still extract metadata
    } finally {
      metaInFlight.delete(track.id);
    }
  }

  async function cacheFullTrack(track) {
    if (cachingInFlight.has(track.id)) return null;
    const existing = await getCachedAudioBlob(track);
    if (existing) {
      if (!state.metaById[track.id]?.cached || !state.metaById[track.id]?.coverDataUrl) {
        const headBuf = await existing.slice(0, 131072).arrayBuffer();
        await extractAndSaveMeta(track, headBuf, true, existing.size);
      }
      return existing;
    }

    cachingInFlight.add(track.id);
    renderUI();
    try {
      const resp = await fetch(track.url);
      if (!resp.ok) throw new Error('Fetch failed');
      const blob = await resp.blob();
      await storeAudioBlob(track, blob);
      const headBuf = await blob.slice(0, 131072).arrayBuffer();
      await extractAndSaveMeta(track, headBuf, true, blob.size);
      return blob;
    } catch (e) {
      return null;
    } finally {
      cachingInFlight.delete(track.id);
      renderUI();
    }
  }

  async function backgroundPreloadAll() {
    if (bgPreloadStarted) return;
    bgPreloadStarted = true;
    // Cache full MP3 binaries sequentially one-by-one so active playback never stutters
    for (let i = 0; i < PLAYLIST.length; i++) {
      const idx = (state.activeIndex + i) % PLAYLIST.length;
      const track = PLAYLIST[idx];
      const already = await getCachedAudioBlob(track);
      if (already) {
        if (!state.metaById[track.id]?.cached || !state.metaById[track.id]?.coverDataUrl) {
          const head = await already.slice(0, 131072).arrayBuffer();
          await extractAndSaveMeta(track, head, true, already.size);
        }
        continue;
      }
      await cacheFullTrack(track);
    }
  }

  // =========================================================================
  // AUDIO PLAYBACK ENGINE
  // =========================================================================
  function targetVolume() {
    if (state.muted || externalOverride) return 0;
    const base = Math.max(0, Math.min(1, state.volume));
    return ducked ? Math.min(base, 0.16) : base;
  }

  function syncAudioVolume() {
    if (!audioEl) return;
    audioEl.muted = state.muted || externalOverride;
    audioEl.volume = targetVolume();
  }

  function ensureAudioElement() {
    if (audioEl) return audioEl;
    audioEl = document.createElement('audio');
    audioEl.preload = 'auto';
    audioEl.setAttribute('playsinline', '');
    syncAudioVolume();

    audioEl.addEventListener('loadedmetadata', () => {
      const track = PLAYLIST[state.activeIndex];
      if (track && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        const prev = state.metaById[track.id] || {};
        state.metaById[track.id] = {
          ...prev,
          title: prev.title || track.title,
          artist: prev.artist || track.artist,
          duration: audioEl.duration
        };
      }
      if (pendingSeekTime !== null && Number.isFinite(pendingSeekTime)) {
        const maxDur = Number.isFinite(audioEl.duration) && audioEl.duration > 2 ? audioEl.duration - 1 : pendingSeekTime;
        try {
          audioEl.currentTime = Math.max(0, Math.min(maxDur, pendingSeekTime));
        } catch (e) {}
        pendingSeekTime = null;
      }
      renderUI();
    });

    audioEl.addEventListener('timeupdate', () => {
      if (!audioEl) return;
      state.currentTime = audioEl.currentTime || 0;
      const now = performance.now();
      if (now - progressSaveStamp > 650) {
        progressSaveStamp = now;
        saveState();
      }
      updateProgressBarsOnly();
    });

    audioEl.addEventListener('play', () => {
      autoplayBlocked = false;
      state.isPlaying = true;
      updateMediaSession();
      renderUI();
    });

    audioEl.addEventListener('pause', () => {
      if (!document.hidden && !externalOverride) {
        state.isPlaying = !audioEl.paused;
      }
      renderUI();
    });

    audioEl.addEventListener('ended', () => {
      if (state.repeatMode === 'one') {
        audioEl.currentTime = 0;
        safePlay(false);
      } else {
        nextTrack(true);
      }
    });

    return audioEl;
  }

  function updateMediaSession() {
    if (!('mediaSession' in navigator)) return;
    try {
      const meta = getTrackMeta(PLAYLIST[state.activeIndex]);
      navigator.mediaSession.metadata = new MediaMetadata({
        title: meta.title,
        artist: meta.artist,
        album: 'Math Arcade Soundtrack',
        artwork: [{ src: meta.cover, sizes: '180x180', type: 'image/jpeg' }]
      });
      navigator.mediaSession.setActionHandler('play', () => play());
      navigator.mediaSession.setActionHandler('pause', () => pause());
      navigator.mediaSession.setActionHandler('previoustrack', () => prevTrack());
      navigator.mediaSession.setActionHandler('nexttrack', () => nextTrack(true));
    } catch (e) {}
  }

  async function safePlay(showBanner = false) {
    const el = ensureAudioElement();
    syncAudioVolume();
    if (state.userPaused || externalOverride || document.hidden) return false;
    try {
      const p = el.play();
      if (p && typeof p.then === 'function') await p;
      autoplayBlocked = false;
      state.isPlaying = true;
      saveState();
      updateMediaSession();
      if (showBanner) showNowPlayingToast();
      renderUI();
      return true;
    } catch (err) {
      autoplayBlocked = true;
      state.isPlaying = false;
      if (showBanner) showNowPlayingToast();
      renderUI();
      return false;
    }
  }

  async function loadAndPlayIndex(idx, resumeTime = 0, showBanner = true) {
    const token = ++activeTrackLoadToken;
    const safeIdx = ((idx % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
    state.activeIndex = safeIdx;
    state.currentTime = Math.max(0, resumeTime || 0);
    pendingSeekTime = state.currentTime > 0.35 ? state.currentTime : null;
    saveState();

    const track = PLAYLIST[safeIdx];
    const el = ensureAudioElement();

    if (activeBlobUrl) {
      URL.revokeObjectURL(activeBlobUrl);
      activeBlobUrl = null;
    }

    const cachedBlob = await getCachedAudioBlob(track);
    if (token !== activeTrackLoadToken) return;

    if (cachedBlob) {
      activeBlobUrl = URL.createObjectURL(cachedBlob);
      el.src = activeBlobUrl;
      if (!state.metaById[track.id]?.coverDataUrl || !state.metaById[track.id]?.cached) {
        cachedBlob.slice(0, 131072).arrayBuffer().then((buf) => extractAndSaveMeta(track, buf, true, cachedBlob.size));
      }
    } else {
      el.src = track.url;
    }

    if (!state.userPaused && !externalOverride && !document.hidden) {
      if (showBanner) showNowPlayingToast();
      await safePlay(showBanner);
    } else {
      if (showBanner) showNowPlayingToast();
      renderUI();
    }

    // Start sequential background caching cleanly after current stream has begun buffering
    const kickBgCache = () => backgroundPreloadAll();
    if (cachedBlob) {
      setTimeout(kickBgCache, 600);
    } else {
      el.addEventListener('playing', kickBgCache, { once: true });
      setTimeout(kickBgCache, 4000);
    }
  }

  function play() {
    state.userPaused = false;
    saveState();
    if (!audioEl || !audioEl.src) {
      loadAndPlayIndex(state.activeIndex, state.currentTime, true);
    } else {
      safePlay(true);
    }
  }

  function pause() {
    state.userPaused = true;
    state.isPlaying = false;
    if (audioEl && !audioEl.paused) {
      state.currentTime = audioEl.currentTime || state.currentTime;
      audioEl.pause();
    }
    saveState();
    renderUI();
  }

  function togglePlay() {
    if (!state.userPaused && audioEl && !audioEl.paused) {
      pause();
    } else {
      play();
    }
  }

  function nextTrack(showBanner = true) {
    state.userPaused = false;
    let nextIdx = (state.activeIndex + 1) % PLAYLIST.length;
    if (state.shuffle && PLAYLIST.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * PLAYLIST.length);
      } while (nextIdx === state.activeIndex);
    }
    loadAndPlayIndex(nextIdx, 0, showBanner);
  }

  function prevTrack(showBanner = true) {
    state.userPaused = false;
    if (audioEl && audioEl.currentTime > 4) {
      audioEl.currentTime = 0;
      state.currentTime = 0;
      saveState();
      return;
    }
    const prevIdx = (state.activeIndex - 1 + PLAYLIST.length) % PLAYLIST.length;
    loadAndPlayIndex(prevIdx, 0, showBanner);
  }

  function selectTrack(idx) {
    state.userPaused = false;
    loadAndPlayIndex(idx, 0, true);
  }

  function toggleMute() {
    state.muted = !state.muted;
    syncAudioVolume();
    if (!state.muted && !state.userPaused) {
      safePlay(false);
    }
    saveState();
    renderUI();
    return state.muted;
  }

  function setMuted(val) {
    state.muted = !!val;
    syncAudioVolume();
    saveState();
    renderUI();
  }

  function setVolume(v) {
    state.volume = Math.max(0, Math.min(1, Number(v) || 0));
    if (state.volume > 0 && state.muted) state.muted = false;
    syncAudioVolume();
    saveState();
    renderUI();
  }

  function setDucked(val) {
    ducked = !!val;
    syncAudioVolume();
  }

  function setExternalOverride(active) {
    externalOverride = !!active;
    if (externalOverride) {
      if (audioEl && !audioEl.paused) audioEl.pause();
    } else if (!state.userPaused && !document.hidden) {
      safePlay(false);
    }
    syncAudioVolume();
    renderUI();
  }

  function toggleShuffle() {
    state.shuffle = !state.shuffle;
    saveState();
    renderUI();
  }

  function toggleRepeat() {
    state.repeatMode = state.repeatMode === 'all' ? 'one' : 'all';
    saveState();
    renderUI();
  }

  // =========================================================================
  // SHADOW DOM UI (PS5 NOW-PLAYING TOAST + FLOATING PILL + PLAYLIST DECK)
  // =========================================================================
  function showNowPlayingToast() {
    toastVisible = true;
    clearTimeout(toastTimer);
    renderUI();
    // Keep visible slightly longer if autoplay needs a click to start
    const dur = autoplayBlocked ? 7500 : 4600;
    toastTimer = setTimeout(() => {
      toastVisible = false;
      renderUI();
    }, dur);
  }

  function openDrawer() {
    drawerOpen = true;
    toastVisible = false;
    clearTimeout(toastTimer);
    renderUI();
  }

  function closeDrawer() {
    drawerOpen = false;
    renderUI();
  }

  function buildShadowUI() {
    if (ui) return ui;
    const host = document.createElement('div');
    host.id = 'math-arcade-music-host';
    host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2200;';
    const shadow = host.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host { all: initial; font-family: 'Inter', 'Cairo', 'Segoe UI', Tahoma, sans-serif; color: #f8fafc; }
        * { box-sizing: border-box; margin: 0; padding: 0; }

        @keyframes spinDisc { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes eqBar { 0%, 100% { transform: scaleY(0.28); } 50% { transform: scaleY(1); } }

        /* 1. Cinematic Now-Playing Toast */
        .ma-toast {
          position: fixed;
          top: 64px;
          right: 16px;
          width: min(360px, calc(100vw - 24px));
          pointer-events: auto;
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 10px 12px;
          border-radius: 16px;
          background: rgba(8, 14, 28, 0.92);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(255, 255, 255, 0.16);
          box-shadow: 0 18px 42px rgba(0, 0, 0, 0.58), 0 0 28px var(--ma-accent-glow, rgba(56,189,248,0.22));
          transform: translateX(120%);
          opacity: 0;
          transition: transform 0.36s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s ease;
          direction: rtl;
          z-index: 2210;
        }
        .ma-toast.visible {
          transform: translateX(0);
          opacity: 1;
        }
        .ma-toast-art {
          width: 48px;
          height: 48px;
          border-radius: 11px;
          object-fit: cover;
          flex-shrink: 0;
          border: 1.5px solid rgba(255, 255, 255, 0.22);
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
        }
        .ma-toast-body {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .ma-toast-eyebrow {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 10.5px;
          font-weight: 800;
          color: var(--ma-accent, #38bdf8);
          letter-spacing: 0.2px;
        }
        .ma-toast-title {
          font-size: 12.5px;
          font-weight: 800;
          color: #ffffff;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          direction: ltr;
          text-align: right;
        }
        .ma-toast-artist {
          font-size: 11px;
          color: #94a3b8;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          direction: ltr;
          text-align: right;
        }
        .ma-toast-actions {
          display: flex;
          align-items: center;
          gap: 4px;
          flex-shrink: 0;
        }
        .ma-ico-btn {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(255, 255, 255, 0.08);
          color: #f8fafc;
          font-size: 12px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.12s ease, background 0.14s ease, border-color 0.14s ease;
        }
        .ma-ico-btn:hover {
          background: rgba(255, 255, 255, 0.18);
          border-color: var(--ma-accent, #38bdf8);
          transform: translateY(-1px);
        }
        .ma-ico-btn.primary {
          background: var(--ma-accent, #38bdf8);
          color: #050914;
          border-color: transparent;
          font-weight: 900;
        }

        /* Animated EQ bars */
        .ma-eq {
          display: inline-flex;
          align-items: flex-end;
          gap: 2px;
          height: 11px;
        }
        .ma-eq i {
          display: block;
          width: 2.5px;
          height: 100%;
          border-radius: 2px;
          background: var(--ma-accent, #38bdf8);
          transform-origin: bottom;
          animation: eqBar 0.72s ease-in-out infinite;
        }
        .ma-eq i:nth-child(2) { animation-delay: 0.16s; }
        .ma-eq i:nth-child(3) { animation-delay: 0.34s; }
        .ma-eq.paused i { animation: none; transform: scaleY(0.32); opacity: 0.55; }

        /* 2. Compact Floating Disc Pill */
        .ma-pill {
          position: fixed;
          bottom: 50px;
          left: 14px;
          pointer-events: auto;
          display: flex;
          align-items: center;
          gap: 8px;
          max-width: 252px;
          padding: 5px 10px 5px 6px;
          border-radius: 999px;
          background: rgba(9, 15, 30, 0.86);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(255, 255, 255, 0.16);
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.52);
          cursor: pointer;
          transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
          z-index: 2205;
        }
        .ma-pill:hover {
          transform: translateY(-2px);
          border-color: var(--ma-accent, #38bdf8);
          background: rgba(14, 24, 46, 0.95);
        }
        .ma-pill-disc {
          width: 30px;
          height: 30px;
          border-radius: 999px;
          object-fit: cover;
          border: 1.5px solid var(--ma-accent, #38bdf8);
          flex-shrink: 0;
        }
        .ma-pill-disc.spinning {
          animation: spinDisc 9s linear infinite;
        }
        .ma-pill-info {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .ma-pill-title {
          font-size: 11px;
          font-weight: 800;
          color: #f8fafc;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 132px;
          direction: ltr;
          text-align: left;
        }
        .ma-pill-sub {
          font-size: 9.5px;
          color: #94a3b8;
          display: flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
        }
        .ma-pill-controls {
          display: flex;
          align-items: center;
          gap: 3px;
        }
        .ma-pill-mini {
          width: 24px;
          height: 24px;
          border-radius: 999px;
          border: none;
          background: rgba(255, 255, 255, 0.09);
          color: #f8fafc;
          font-size: 10.5px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .ma-pill-mini:hover {
          background: var(--ma-accent, #38bdf8);
          color: #050914;
        }

        /* 3. Full Glassmorphism Music Deck Modal */
        .ma-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(3, 7, 16, 0.72);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: none;
          align-items: center;
          justify-content: center;
          padding: 16px;
          pointer-events: auto;
          z-index: 2250;
          direction: rtl;
        }
        .ma-backdrop.open { display: flex; }

        .ma-deck {
          width: 100%;
          max-width: 520px;
          max-height: calc(100dvh - 32px);
          overflow-y: auto;
          border-radius: 22px;
          background: rgba(10, 17, 34, 0.96);
          border: 1.5px solid rgba(255, 255, 255, 0.16);
          box-shadow: 0 26px 70px rgba(0, 0, 0, 0.75);
          position: relative;
          overflow-x: hidden;
        }
        .ma-deck-hero {
          position: relative;
          padding: 18px 20px 16px;
          overflow: hidden;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        .ma-deck-blur {
          position: absolute;
          inset: -20px;
          background-size: cover;
          background-position: center;
          filter: blur(26px) saturate(1.4);
          opacity: 0.28;
          pointer-events: none;
        }
        .ma-deck-top {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 14px;
        }
        .ma-deck-brand {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 900;
          color: #e2e8f0;
        }
        .ma-cache-badge {
          font-size: 10.5px;
          font-weight: 800;
          padding: 3px 9px;
          border-radius: 999px;
          background: rgba(16, 185, 129, 0.18);
          border: 1px solid rgba(52, 211, 153, 0.45);
          color: #6ee7b7;
        }
        .ma-now-row {
          position: relative;
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .ma-now-cover {
          width: 84px;
          height: 84px;
          border-radius: 15px;
          object-fit: cover;
          flex-shrink: 0;
          border: 2px solid rgba(255, 255, 255, 0.24);
          box-shadow: 0 12px 26px rgba(0, 0, 0, 0.55);
        }
        .ma-now-info {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .ma-now-title {
          font-size: 15px;
          font-weight: 900;
          color: #ffffff;
          line-height: 1.3;
          direction: ltr;
          text-align: right;
        }
        .ma-now-artist {
          font-size: 12.5px;
          color: #cbd5e1;
          font-weight: 600;
          direction: ltr;
          text-align: right;
        }
        .ma-now-tags {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
          margin-top: 2px;
        }
        .ma-tag {
          font-size: 10px;
          font-weight: 800;
          padding: 2px 7px;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.1);
          color: #e2e8f0;
        }

        /* Progress Seek Bar */
        .ma-seek-wrap {
          position: relative;
          margin-top: 14px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          direction: ltr;
        }
        .ma-seek-bar {
          width: 100%;
          accent-color: var(--ma-accent, #38bdf8);
          cursor: pointer;
          height: 5px;
          direction: ltr;
        }
        .ma-time-row {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          font-family: 'JetBrains Mono', monospace;
          color: #94a3b8;
          direction: ltr;
        }

        /* Transport Row */
        .ma-transport {
          position: relative;
          margin-top: 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .ma-transport-main {
          display: flex;
          align-items: center;
          gap: 7px;
          direction: ltr;
        }
        .ma-ctrl-btn {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(255, 255, 255, 0.08);
          color: #f8fafc;
          font-size: 13px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.12s ease, background 0.14s ease, border-color 0.14s ease;
        }
        .ma-ctrl-btn:hover { background: rgba(255, 255, 255, 0.18); border-color: var(--ma-accent, #38bdf8); }
        .ma-ctrl-btn.active { background: rgba(56, 189, 248, 0.22); border-color: #38bdf8; color: #7dd3fc; }
        .ma-ctrl-btn.play-big {
          width: 42px;
          height: 42px;
          border-radius: 13px;
          background: var(--ma-accent, #38bdf8);
          color: #050914;
          border-color: transparent;
          font-size: 15px;
          font-weight: 900;
        }
        .ma-vol-wrap {
          display: flex;
          align-items: center;
          gap: 6px;
          direction: ltr;
        }
        .ma-vol-slider {
          width: 78px;
          accent-color: var(--ma-accent, #38bdf8);
          cursor: pointer;
        }

        /* Playlist */
        .ma-list {
          padding: 12px 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .ma-list-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 11.5px;
          font-weight: 800;
          color: #94a3b8;
          padding: 0 4px 4px;
        }
        .ma-track-row {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 10px;
          border-radius: 13px;
          background: rgba(255, 255, 255, 0.04);
          border: 1.5px solid rgba(255, 255, 255, 0.08);
          color: inherit;
          font-family: inherit;
          cursor: pointer;
          text-align: right;
          transition: transform 0.12s ease, border-color 0.14s ease, background 0.14s ease;
        }
        .ma-track-row:hover {
          transform: translateY(-1px);
          background: rgba(255, 255, 255, 0.09);
          border-color: rgba(255, 255, 255, 0.22);
        }
        .ma-track-row.active {
          background: rgba(56, 189, 248, 0.12);
          border-color: var(--row-accent, #38bdf8);
        }
        .ma-row-art {
          width: 44px;
          height: 44px;
          border-radius: 9px;
          object-fit: cover;
          flex-shrink: 0;
          border: 1px solid rgba(255, 255, 255, 0.18);
        }
        .ma-row-meta {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .ma-row-title {
          font-size: 12.5px;
          font-weight: 800;
          color: #ffffff;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          direction: ltr;
          text-align: right;
        }
        .ma-row-sub {
          font-size: 11px;
          color: #94a3b8;
          display: flex;
          align-items: center;
          gap: 8px;
          direction: ltr;
          justify-content: flex-end;
        }
        .ma-row-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
          flex-shrink: 0;
        }
        .ma-row-dur {
          font-size: 11px;
          font-family: 'JetBrains Mono', monospace;
          color: #cbd5e1;
        }
        .ma-row-status {
          font-size: 9.5px;
          font-weight: 800;
          padding: 2px 6px;
          border-radius: 999px;
          background: rgba(16, 185, 129, 0.16);
          color: #6ee7b7;
        }
        .ma-row-status.pending {
          background: rgba(148, 163, 184, 0.16);
          color: #cbd5e1;
        }

        @media (max-width: 860px) {
          .ma-pill {
            bottom: auto;
            top: 94px;
            left: 8px;
            max-width: 185px;
            padding: 4px 8px 4px 5px;
          }
          .ma-pill-title { max-width: 82px; font-size: 10.5px; }
          .ma-toast {
            top: 90px;
            right: 10px;
          }
        }
      </style>

      <!-- Now Playing Toast -->
      <div class="ma-toast" id="maToast" role="status" aria-live="polite">
        <img class="ma-toast-art" id="maToastArt" alt="Album Cover" />
        <div class="ma-toast-body">
          <div class="ma-toast-eyebrow">
            <span class="ma-eq" id="maToastEq"><i></i><i></i><i></i></span>
            <span id="maToastStatus">بدأت الموسيقى</span>
          </div>
          <div class="ma-toast-title" id="maToastTitle"></div>
          <div class="ma-toast-artist" id="maToastArtist"></div>
        </div>
        <div class="ma-toast-actions">
          <button type="button" class="ma-ico-btn primary" id="maToastPlay" title="تشغيل / إيقاف">▶</button>
          <button type="button" class="ma-ico-btn" id="maToastNext" title="الموسيقى التالية">⏭</button>
          <button type="button" class="ma-ico-btn" id="maToastOpen" title="تغيير الموسيقى">🎵</button>
        </div>
      </div>

      <!-- Compact Persistent Floating Pill -->
      <div class="ma-pill" id="maPill" title="فتح مشغّل ومبدّل الموسيقى [Shift+M]">
        <img class="ma-pill-disc" id="maPillDisc" alt="Disc" />
        <div class="ma-pill-info">
          <div class="ma-pill-title" id="maPillTitle"></div>
          <div class="ma-pill-sub">
            <span class="ma-eq" id="maPillEq"><i></i><i></i><i></i></span>
            <span id="maPillArtist"></span>
          </div>
        </div>
        <div class="ma-pill-controls">
          <button type="button" class="ma-pill-mini" id="maPillToggle" title="تشغيل / إيقاف">⏯</button>
          <button type="button" class="ma-pill-mini" id="maPillNext" title="الموسيقى التالية">⏭</button>
        </div>
      </div>

      <!-- Full Playlist Switcher Deck -->
      <div class="ma-backdrop" id="maBackdrop">
        <div class="ma-deck" id="maDeck">
          <div class="ma-deck-hero">
            <div class="ma-deck-blur" id="maDeckBlur"></div>
            <div class="ma-deck-top">
              <div class="ma-deck-brand">
                <span>🎧</span>
                <span>مكتبة موسيقى Math Arcade</span>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="ma-cache-badge" id="maCacheBadge">💾 0 / 5 محفوظة محلياً</span>
                <button type="button" class="ma-ico-btn" id="maDeckClose" title="إغلاق">✕</button>
              </div>
            </div>

            <div class="ma-now-row">
              <img class="ma-now-cover" id="maNowCover" alt="Cover Art" />
              <div class="ma-now-info">
                <div class="ma-now-title" id="maNowTitle"></div>
                <div class="ma-now-artist" id="maNowArtist"></div>
                <div class="ma-now-tags" id="maNowTags"></div>
              </div>
            </div>

            <div class="ma-seek-wrap">
              <input type="range" class="ma-seek-bar" id="maSeekBar" min="0" max="100" value="0" step="0.5" />
              <div class="ma-time-row">
                <span id="maTimeCur">0:00</span>
                <span id="maTimeDur">0:00</span>
              </div>
            </div>

            <div class="ma-transport">
              <div class="ma-transport-main">
                <button type="button" class="ma-ctrl-btn" id="maBtnShuffle" title="تشغيل عشوائي">🔀</button>
                <button type="button" class="ma-ctrl-btn" id="maBtnPrev" title="السابقة">⏮</button>
                <button type="button" class="ma-ctrl-btn play-big" id="maBtnPlay" title="تشغيل / إيقاف">▶</button>
                <button type="button" class="ma-ctrl-btn" id="maBtnNext" title="التالية">⏭</button>
                <button type="button" class="ma-ctrl-btn" id="maBtnRepeat" title="تكرار الكل / أغنية واحدة">🔁</button>
              </div>

              <div class="ma-vol-wrap">
                <button type="button" class="ma-ctrl-btn" id="maBtnMute" title="كتم الصوت">🔊</button>
                <input type="range" class="ma-vol-slider" id="maVolSlider" min="0" max="1" step="0.02" value="0.45" />
              </div>
            </div>
          </div>

          <div class="ma-list">
            <div class="ma-list-head">
              <span>اختر الموسيقى المفضلة لديك (تستمر في كل الألعاب)</span>
              <span id="maShortcutHint">اختصار: Shift+M</span>
            </div>
            <div id="maTrackList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </div>
      </div>
    `;

    const attach = () => {
      if (!document.body) return;
      if (!host.parentNode) document.body.appendChild(host);
    };
    if (document.body) attach();
    else document.addEventListener('DOMContentLoaded', attach, { once: true });

    const q = (id) => shadow.getElementById(id);
    ui = {
      host,
      shadow,
      toast: q('maToast'),
      toastArt: q('maToastArt'),
      toastEq: q('maToastEq'),
      toastStatus: q('maToastStatus'),
      toastTitle: q('maToastTitle'),
      toastArtist: q('maToastArtist'),
      toastPlay: q('maToastPlay'),
      toastNext: q('maToastNext'),
      toastOpen: q('maToastOpen'),
      pill: q('maPill'),
      pillDisc: q('maPillDisc'),
      pillTitle: q('maPillTitle'),
      pillArtist: q('maPillArtist'),
      pillEq: q('maPillEq'),
      pillToggle: q('maPillToggle'),
      pillNext: q('maPillNext'),
      backdrop: q('maBackdrop'),
      deck: q('maDeck'),
      deckBlur: q('maDeckBlur'),
      deckClose: q('maDeckClose'),
      cacheBadge: q('maCacheBadge'),
      nowCover: q('maNowCover'),
      nowTitle: q('maNowTitle'),
      nowArtist: q('maNowArtist'),
      nowTags: q('maNowTags'),
      seekBar: q('maSeekBar'),
      timeCur: q('maTimeCur'),
      timeDur: q('maTimeDur'),
      btnShuffle: q('maBtnShuffle'),
      btnPrev: q('maBtnPrev'),
      btnPlay: q('maBtnPlay'),
      btnNext: q('maBtnNext'),
      btnRepeat: q('maBtnRepeat'),
      btnMute: q('maBtnMute'),
      volSlider: q('maVolSlider'),
      trackList: q('maTrackList')
    };

    const stopEvt = (e) => e.stopPropagation();
    [ui.toast, ui.pill, ui.deck].forEach((el) => {
      el.addEventListener('keydown', stopEvt);
    });

    ui.toastPlay.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
    ui.toastNext.addEventListener('click', (e) => { e.stopPropagation(); nextTrack(true); });
    ui.toastOpen.addEventListener('click', (e) => { e.stopPropagation(); openDrawer(); });
    ui.toast.addEventListener('click', () => {
      if (autoplayBlocked && !state.userPaused) play();
      else openDrawer();
    });

    ui.pill.addEventListener('click', () => openDrawer());
    ui.pillToggle.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
    ui.pillNext.addEventListener('click', (e) => { e.stopPropagation(); nextTrack(true); });

    ui.deckClose.addEventListener('click', closeDrawer);
    ui.backdrop.addEventListener('click', (e) => { if (e.target === ui.backdrop) closeDrawer(); });
    ui.btnPlay.addEventListener('click', togglePlay);
    ui.btnNext.addEventListener('click', () => nextTrack(true));
    ui.btnPrev.addEventListener('click', () => prevTrack(true));
    ui.btnShuffle.addEventListener('click', toggleShuffle);
    ui.btnRepeat.addEventListener('click', toggleRepeat);
    ui.btnMute.addEventListener('click', toggleMute);
    ui.volSlider.addEventListener('input', (e) => setVolume(e.target.value));
    ui.seekBar.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value) || 0;
      if (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        audioEl.currentTime = val;
        state.currentTime = val;
        saveState();
        updateProgressBarsOnly();
      }
    });

    return ui;
  }

  function updateProgressBarsOnly() {
    if (!ui || !audioEl) return;
    const track = PLAYLIST[state.activeIndex];
    const meta = getTrackMeta(track);
    const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : meta.duration;
    const cur = audioEl.currentTime || state.currentTime || 0;
    if (ui.seekBar) {
      ui.seekBar.max = String(Math.max(1, Math.round(dur)));
      ui.seekBar.value = String(Math.min(dur, cur));
    }
    if (ui.timeCur) ui.timeCur.textContent = formatTime(cur);
    if (ui.timeDur) ui.timeDur.textContent = formatTime(dur);
  }

  function renderUI() {
    const dom = buildShadowUI();
    const track = PLAYLIST[state.activeIndex];
    const meta = getTrackMeta(track);
    const activelyPlaying = !!(audioEl && !audioEl.paused && !state.muted && !externalOverride);

    dom.host.style.setProperty('--ma-accent', meta.accent || '#38bdf8');
    dom.host.style.setProperty('--ma-accent-glow', (meta.accent || '#38bdf8') + '44');

    // Toast
    dom.toast.classList.toggle('visible', toastVisible && !drawerOpen);
    if (dom.toastArt.src !== meta.cover) dom.toastArt.src = meta.cover;
    dom.toastTitle.textContent = meta.title;
    dom.toastArtist.textContent = `${meta.artist} • ${state.activeIndex + 1}/${PLAYLIST.length}`;
    dom.toastEq.classList.toggle('paused', !activelyPlaying);
    dom.toastPlay.textContent = activelyPlaying ? '⏸' : '▶';
    if (autoplayBlocked && !state.userPaused) {
      dom.toastStatus.textContent = 'اضغط في أي مكان لبدء الموسيقى 🎵';
    } else if (state.muted) {
      dom.toastStatus.textContent = 'الموسيقى مكتومة 🔇';
    } else if (state.userPaused) {
      dom.toastStatus.textContent = 'متوقفة مؤقتاً ⏸';
    } else {
      dom.toastStatus.textContent = 'الآن قيد التشغيل • بدأت الموسيقى';
    }

    // Pill (hidden automatically when page supplies a native topbar music button)
    const hasInline = inlineBindings.length > 0;
    dom.pill.style.display = hasInline ? 'none' : 'flex';
    if (!hasInline) {
      if (dom.pillDisc.src !== meta.cover) dom.pillDisc.src = meta.cover;
      dom.pillDisc.classList.toggle('spinning', activelyPlaying);
      dom.pillTitle.textContent = meta.title;
      dom.pillArtist.textContent = meta.artist;
      dom.pillEq.classList.toggle('paused', !activelyPlaying);
      dom.pillToggle.textContent = activelyPlaying ? '⏸' : '▶';
    }

    // Sync any native inline Hub/game buttons
    for (const b of inlineBindings) {
      if (b.coverEl && b.coverEl.src !== meta.cover) b.coverEl.src = meta.cover;
      if (b.titleEl) {
        const shortTitle = meta.title.split('(')[0].trim();
        b.titleEl.textContent = shortTitle.length > 22 ? shortTitle.slice(0, 21) + '…' : shortTitle;
      }
      if (b.btnEl) b.btnEl.classList.toggle('playing', activelyPlaying);
    }

    // Drawer
    dom.backdrop.classList.toggle('open', drawerOpen);
    if (drawerOpen) {
      if (dom.nowCover.src !== meta.cover) dom.nowCover.src = meta.cover;
      dom.deckBlur.style.backgroundImage = `url("${meta.cover}")`;
      dom.nowTitle.textContent = meta.title;
      dom.nowArtist.textContent = meta.artist;

      const tags = [];
      if (meta.genre) tags.push(meta.genre);
      if (meta.year) tags.push(meta.year);
      tags.push(meta.cached ? '💾 محفوظ محلياً' : '☁️ جاري الحفظ...');
      dom.nowTags.innerHTML = tags.map((t) => `<span class="ma-tag">${escapeHtml(t)}</span>`).join('');

      const cachedCount = PLAYLIST.filter((t) => state.metaById[t.id]?.cached).length;
      dom.cacheBadge.textContent = cachedCount === PLAYLIST.length
        ? `💾 ${cachedCount} / ${PLAYLIST.length} محفوظة بالكامل`
        : `⬇ حفظ محلي: ${cachedCount} / ${PLAYLIST.length}`;

      dom.btnPlay.textContent = activelyPlaying ? '⏸' : '▶';
      dom.btnShuffle.classList.toggle('active', state.shuffle);
      dom.btnRepeat.classList.toggle('active', state.repeatMode === 'one');
      dom.btnRepeat.textContent = state.repeatMode === 'one' ? '🔂' : '🔁';
      dom.btnMute.textContent = state.muted ? '🔇' : '🔊';
      dom.volSlider.value = String(state.volume);

      updateProgressBarsOnly();

      dom.trackList.innerHTML = '';
      PLAYLIST.forEach((item, idx) => {
        const m = getTrackMeta(item);
        const row = document.createElement('button');
        row.type = 'button';
        row.className = `ma-track-row ${idx === state.activeIndex ? 'active' : ''}`;
        row.style.setProperty('--row-accent', item.accent);
        const isCaching = cachingInFlight.has(item.id);
        const badgeTxt = m.cached ? '💾 محفوظ' : isCaching ? '⬇ جاري الحفظ' : '☁️ جاهز';
        row.innerHTML = `
          <img class="ma-row-art" src="${escapeHtml(m.cover)}" alt="" />
          <div class="ma-row-meta">
            <div class="ma-row-title">${escapeHtml(m.title)}</div>
            <div class="ma-row-sub">${escapeHtml(m.artist)}${m.year ? ' • ' + escapeHtml(m.year) : ''}</div>
          </div>
          <div class="ma-row-right">
            <span class="ma-row-dur">${formatTime(m.duration)}</span>
            <span class="ma-row-status ${m.cached ? '' : 'pending'}">${badgeTxt}</span>
          </div>
        `;
        row.addEventListener('click', () => selectTrack(idx));
        dom.trackList.appendChild(row);
      });
    }
  }

  // =========================================================================
  // LIFECYCLE, GESTURE UNLOCK & CROSS-PAGE CONTINUITY
  // =========================================================================
  function persistCurrentSnapshot() {
    if (audioEl && Number.isFinite(audioEl.currentTime)) {
      state.currentTime = audioEl.currentTime;
    }
    saveState();
  }

  window.addEventListener('pagehide', persistCurrentSnapshot);
  window.addEventListener('beforeunload', persistCurrentSnapshot);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      persistCurrentSnapshot();
      if (audioEl && !audioEl.paused) audioEl.pause();
    } else if (!state.userPaused && !externalOverride) {
      safePlay(false);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && drawerOpen) {
      e.preventDefault();
      e.stopPropagation();
      closeDrawer();
      return;
    }
    if (e.shiftKey && e.code === 'KeyM') {
      e.preventDefault();
      e.stopPropagation();
      if (drawerOpen) closeDrawer();
      else openDrawer();
    }
  }, true);

  function unlockOnGesture() {
    if (autoplayBlocked && !state.userPaused && !externalOverride) {
      safePlay(true);
    }
  }
  window.addEventListener('pointerdown', unlockOnGesture, { capture: true, passive: true });
  window.addEventListener('keydown', unlockOnGesture, { capture: true, passive: true });

  function bootstrap() {
    buildShadowUI();
    // Smoothly compensate small transition gap across pages (< 4 seconds)
    let resumeAt = state.currentTime || 0;
    const elapsedMs = Date.now() - (state.lastTickAt || 0);
    if (!state.userPaused && elapsedMs > 0 && elapsedMs < 4000) {
      resumeAt += Math.min(2.0, elapsedMs / 1000);
    }
    loadAndPlayIndex(state.activeIndex, resumeAt, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }

  window.MathArcadeMusic = {
    play,
    pause,
    togglePlay,
    next: () => nextTrack(true),
    prev: () => prevTrack(true),
    selectTrack,
    toggleMute,
    setMuted,
    setVolume,
    setDucked,
    setExternalOverride,
    openDeck: openDrawer,
    closeDeck: closeDrawer,
    unlock: unlockOnGesture,
    bindInlineButton(btnEl, opts = {}) {
      if (!btnEl) return;
      inlineBindings.push({ btnEl, coverEl: opts.coverEl || null, titleEl: opts.titleEl || null });
      btnEl.addEventListener('click', () => openDrawer());
      renderUI();
    },
    isMuted: () => state.muted,
    isMusicEnabled: () => !state.userPaused && !state.muted,
    getPlaylist: () => PLAYLIST.map((t) => getTrackMeta(t)),
    getState: () => ({
      activeIndex: state.activeIndex,
      currentTime: audioEl ? audioEl.currentTime : state.currentTime,
      isPlaying: !!(audioEl && !audioEl.paused),
      userPaused: state.userPaused,
      muted: state.muted,
      volume: state.volume,
      cachedCount: PLAYLIST.filter((t) => state.metaById[t.id]?.cached).length,
      totalTracks: PLAYLIST.length
    })
  };
})();
