(function () {
  "use strict";

  const MANIFEST_URL = "assets/audio/poems/manifest.json";
  const STORAGE_KEY = "siyahi_book_audio_v1";
  const SPEEDS = [0.85, 1, 1.15, 1.3];
  const PAUSE_BETWEEN_MS = 1500;

  // Build ordered playlist directly from book.html DOM order:
  // Opening Note -> Parts I–VII (the 107 recorded poems; blocks marked data-no-audio are skipped) -> Sukhanvad -> Closing Note.
  const tracks = [];
  let currentPart = "Siyahi";

  const BOOKEND_META = {
    "book-note": { title: "A Note", part: "Opening · Author's Note" },
    "book-sukhanvad": { title: "Words That Stayed", part: "Closing · Sukhanvad" },
    "book-closing": { title: "The Ink Remains", part: "Closing · Final Note" },
  };

  document
    .querySelectorAll(".chapter-header, .poem-block[id]:not([data-no-audio]), #book-note, #book-sukhanvad, #book-closing")
    .forEach((el) => {
      if (el.classList.contains("chapter-header")) {
        const part = el.querySelector(".ch-part")?.textContent.trim() || "";
        const title = el.querySelector(".ch-title-en")?.textContent.trim() || "";
        currentPart = [part, title].filter(Boolean).join(" · ") || currentPart;
        return;
      }
      const id = el.id;
      if (!id) return;
      if (BOOKEND_META[id]) {
        tracks.push({
          id,
          title: BOOKEND_META[id].title,
          num: "",
          part: BOOKEND_META[id].part,
          el,
          src: `assets/audio/poems/${id}.mp3`,
          duration: 0,
          voice: "",
        });
        return;
      }
      if (!id.startsWith("poem-")) return;
      const title = el.querySelector(".poem-title")?.textContent.trim() || id;
      const num = el.querySelector(".poem-num")?.textContent.trim() || "";
      tracks.push({
        id,
        title,
        num,
        part: currentPart,
        el,
        src: `assets/audio/poems/${id}.mp3`,
        duration: 0,
        voice: "",
      });
    });

  if (!tracks.length) return;

  const trackIndexById = new Map(tracks.map((t, i) => [t.id, i]));

  // Restore saved progress
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch (_) {}

  let currentIndex =
    typeof saved.id === "string" && trackIndexById.has(saved.id)
      ? trackIndexById.get(saved.id)
      : 0;
  let speedIndex =
    typeof saved.speedIndex === "number" && saved.speedIndex >= 0 && saved.speedIndex < SPEEDS.length
      ? saved.speedIndex
      : 1;
  let autoFollow = saved.follow !== false;
  let isBarOpen = false;
  let advanceTimer = null;
  let totalBookSeconds = 0;

  const audio = new Audio();
  audio.preload = "metadata";

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, "0")}`;
  }

  function saveState() {
    try {
      const t = tracks[currentIndex];
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          id: t ? t.id : null,
          time: Number.isFinite(audio.currentTime) ? Math.floor(audio.currentTime) : 0,
          speedIndex,
          follow: autoFollow,
        })
      );
    } catch (_) {}
  }

  function clearAdvanceTimer() {
    if (advanceTimer) {
      window.clearTimeout(advanceTimer);
      advanceTimer = null;
    }
  }

  // Inject "▶ Listen from here" button into every poem block's .poem-actions
  const poemButtons = new Map();
  tracks.forEach((track, idx) => {
    let nav = track.el.querySelector(".poem-actions");
    if (!nav) {
      nav = document.createElement("nav");
      nav.className = "poem-actions";
      nav.setAttribute("aria-label", "Poem navigation");
      track.el.appendChild(nav);
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "poem-listen-btn";
    btn.textContent = "▶ Listen";
    btn.setAttribute("aria-label", `Listen to ${track.title} and continue audiobook`);
    btn.addEventListener("click", () => {
      if (currentIndex === idx && !audio.paused && !audio.ended) {
        audio.pause();
      } else {
        openBar();
        loadTrack(idx, { autoplay: true, scroll: false });
      }
    });
    nav.prepend(btn);
    poemButtons.set(track.id, btn);
  });

  // Build floating audiobook bar
  const bar = document.createElement("aside");
  bar.className = "book-audio-bar";
  bar.setAttribute("aria-label", "Siyahi Audiobook Player");
  bar.hidden = true;
  bar.innerHTML = `
    <div class="bab-inner">
      <div class="bab-controls">
        <button class="bab-icon bab-prev" type="button" aria-label="Previous poem" title="Previous poem">⏮</button>
        <button class="bab-play" type="button" aria-label="Play audiobook">▶</button>
        <button class="bab-icon bab-next" type="button" aria-label="Next poem" title="Next poem">⏭</button>
      </div>
      <div class="bab-main">
        <div class="bab-meta">
          <button class="bab-title-btn" type="button" title="Jump to current poem">
            <span class="bab-part"></span>
            <strong class="bab-title"></strong>
          </button>
          <span class="bab-counter"></span>
        </div>
        <div class="bab-scrub">
          <span class="bab-time bab-cur">0:00</span>
          <input class="bab-range" type="range" min="0" max="100" step="0.1" value="0" aria-label="Seek poem audio">
          <span class="bab-time bab-dur">0:00</span>
        </div>
      </div>
      <div class="bab-right">
        <button class="bab-pill bab-speed" type="button" aria-label="Playback speed" title="Playback speed">${SPEEDS[speedIndex]}×</button>
        <button class="bab-pill bab-follow" type="button" aria-pressed="${autoFollow}" title="Auto-scroll to active poem">Follow</button>
        <button class="bab-close" type="button" aria-label="Close audiobook player" title="Close player">×</button>
      </div>
    </div>
  `;
  document.body.appendChild(bar);

  const ui = {
    prev: bar.querySelector(".bab-prev"),
    play: bar.querySelector(".bab-play"),
    next: bar.querySelector(".bab-next"),
    titleBtn: bar.querySelector(".bab-title-btn"),
    part: bar.querySelector(".bab-part"),
    title: bar.querySelector(".bab-title"),
    counter: bar.querySelector(".bab-counter"),
    cur: bar.querySelector(".bab-cur"),
    dur: bar.querySelector(".bab-dur"),
    range: bar.querySelector(".bab-range"),
    speed: bar.querySelector(".bab-speed"),
    follow: bar.querySelector(".bab-follow"),
    close: bar.querySelector(".bab-close"),
  };

  function updateMediaSession(track) {
    if (!("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.voice || "Siyahi Poetry",
        album: `Siyahi · ${track.part}`,
      });
      navigator.mediaSession.setActionHandler("play", () => audio.play().catch(() => {}));
      navigator.mediaSession.setActionHandler("pause", () => audio.pause());
      navigator.mediaSession.setActionHandler("previoustrack", () => prevTrack());
      navigator.mediaSession.setActionHandler("nexttrack", () => nextTrack());
    } catch (_) {}
  }

  function highlightActivePoem(scroll) {
    const active = tracks[currentIndex];
    tracks.forEach((t, i) => {
      const isActive = isBarOpen && i === currentIndex;
      t.el.classList.toggle("is-listening", isActive);
      const btn = poemButtons.get(t.id);
      if (btn) {
        const isPlayingThis = isActive && !audio.paused && !audio.ended;
        btn.textContent = isPlayingThis ? "⏸ Listening" : "▶ Listen";
        btn.classList.toggle("is-playing", isPlayingThis);
      }
    });
    if (scroll && active) {
      active.el.classList.add("ink-visible");
      active.el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function syncUI() {
    const track = tracks[currentIndex];
    if (!track) return;
    const playing = !audio.paused && !audio.ended;
    const dur =
      Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : track.duration || 0;
    const cur = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;

    bar.classList.toggle("is-playing", playing);
    ui.play.textContent = playing ? "⏸" : "▶";
    ui.play.setAttribute("aria-label", playing ? "Pause audiobook" : "Play audiobook");
    ui.prev.disabled = currentIndex === 0;
    ui.next.disabled = currentIndex >= tracks.length - 1;

    ui.part.textContent = track.voice ? `${track.part} · ${track.voice}` : track.part;
    ui.title.textContent = track.title;
    ui.counter.textContent = `${currentIndex + 1} / ${tracks.length}`;
    ui.cur.textContent = formatTime(cur);
    ui.dur.textContent = formatTime(dur);
    ui.range.value = String(pct);
    ui.range.style.setProperty("--bab-pct", `${pct}%`);
    ui.speed.textContent = `${SPEEDS[speedIndex]}×`;
    ui.follow.setAttribute("aria-pressed", String(autoFollow));
    ui.follow.classList.toggle("is-on", autoFollow);

    highlightActivePoem(false);
  }

  function loadTrack(idx, { autoplay = false, scroll = autoFollow, startTime = 0 } = {}) {
    if (idx < 0 || idx >= tracks.length) return;
    clearAdvanceTimer();
    currentIndex = idx;
    const track = tracks[currentIndex];
    const targetSrc = new URL(track.src, location.href).href;
    if (audio.src !== targetSrc) {
      audio.src = track.src;
    }
    audio.playbackRate = SPEEDS[speedIndex];
    if (startTime > 0) {
      const seekOnce = () => {
        if (Number.isFinite(audio.duration) && startTime < audio.duration - 1) {
          audio.currentTime = startTime;
        }
        audio.removeEventListener("loadedmetadata", seekOnce);
      };
      audio.addEventListener("loadedmetadata", seekOnce);
    } else {
      audio.currentTime = 0;
    }
    updateMediaSession(track);
    highlightActivePoem(scroll);
    syncUI();
    saveState();
    if (autoplay) {
      audio.play().catch(() => {});
    }
  }

  function prevTrack() {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      syncUI();
      return;
    }
    if (currentIndex > 0) {
      loadTrack(currentIndex - 1, { autoplay: true, scroll: autoFollow });
    }
  }

  function nextTrack() {
    if (currentIndex < tracks.length - 1) {
      loadTrack(currentIndex + 1, { autoplay: true, scroll: autoFollow });
    }
  }

  function openBar() {
    if (!isBarOpen) {
      isBarOpen = true;
      bar.hidden = false;
      document.body.classList.add("audiobook-open");
    }
  }

  function closeBar() {
    clearAdvanceTimer();
    audio.pause();
    isBarOpen = false;
    bar.hidden = true;
    document.body.classList.remove("audiobook-open");
    highlightActivePoem(false);
    saveState();
  }

  function startOrToggleAudiobook() {
    if (!isBarOpen) {
      openBar();
      const resumeTime =
        saved && saved.id === tracks[currentIndex]?.id && typeof saved.time === "number"
          ? saved.time
          : 0;
      saved = {};
      loadTrack(currentIndex, { autoplay: true, scroll: autoFollow, startTime: resumeTime });
    } else if (audio.paused || audio.ended) {
      audio.playbackRate = SPEEDS[speedIndex];
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }

  // Wire player controls
  ui.play.addEventListener("click", () => {
    clearAdvanceTimer();
    if (!audio.src) {
      loadTrack(currentIndex, { autoplay: true, scroll: autoFollow });
      return;
    }
    if (audio.paused || audio.ended) {
      audio.playbackRate = SPEEDS[speedIndex];
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  });

  ui.prev.addEventListener("click", prevTrack);
  ui.next.addEventListener("click", nextTrack);

  ui.titleBtn.addEventListener("click", () => {
    const track = tracks[currentIndex];
    if (track) {
      track.el.classList.add("ink-visible");
      track.el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  ui.range.addEventListener("input", () => {
    const track = tracks[currentIndex];
    const dur =
      Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : track?.duration || 0;
    if (dur > 0) {
      audio.currentTime = (Number(ui.range.value) / 100) * dur;
      syncUI();
    }
  });

  ui.speed.addEventListener("click", () => {
    speedIndex = (speedIndex + 1) % SPEEDS.length;
    audio.playbackRate = SPEEDS[speedIndex];
    syncUI();
    saveState();
  });

  ui.follow.addEventListener("click", () => {
    autoFollow = !autoFollow;
    syncUI();
    saveState();
  });

  ui.close.addEventListener("click", closeBar);

  // Audio lifecycle
  audio.addEventListener("play", syncUI);
  audio.addEventListener("pause", () => {
    syncUI();
    saveState();
  });
  audio.addEventListener("loadedmetadata", syncUI);

  let lastSavedSec = -1;
  audio.addEventListener("timeupdate", () => {
    syncUI();
    const s = Math.floor(audio.currentTime);
    if (s !== lastSavedSec && s % 5 === 0) {
      lastSavedSec = s;
      saveState();
    }
  });

  audio.addEventListener("ended", () => {
    syncUI();
    if (currentIndex < tracks.length - 1) {
      ui.part.textContent = `Up next · ${tracks[currentIndex + 1].title}`;
      advanceTimer = window.setTimeout(() => {
        loadTrack(currentIndex + 1, { autoplay: true, scroll: autoFollow });
      }, PAUSE_BETWEEN_MS);
    } else {
      saveState();
    }
  });

  audio.addEventListener("error", () => {
    if (currentIndex < tracks.length - 1) {
      advanceTimer = window.setTimeout(() => {
        loadTrack(currentIndex + 1, { autoplay: true, scroll: autoFollow });
      }, 600);
    }
  });

  // Wire page-level triggers (header button + reader-tools button + cover CTA if present)
  document.querySelectorAll("[data-audiobook-trigger]").forEach((btn) => {
    btn.addEventListener("click", startOrToggleAudiobook);
  });

  // Auto-open the audiobook when arrived via the homepage CTA (book.html#listen)
  if (location.hash === "#listen") startOrToggleAudiobook();

  // Load manifest for exact durations & narrator names
  fetch(MANIFEST_URL)
    .then((r) => (r.ok ? r.json() : null))
    .then((manifest) => {
      if (!manifest) return;
      totalBookSeconds = 0;
      tracks.forEach((t) => {
        const entry = manifest[t.id];
        if (entry) {
          t.src = entry.src || t.src;
          t.duration = Number(entry.duration) || 0;
          t.voice = entry.voice || "";
          totalBookSeconds += t.duration;
        }
      });
      const mins = Math.round(totalBookSeconds / 60);
      if (mins > 0) {
        document.querySelectorAll("[data-audiobook-duration]").forEach((el) => {
          el.textContent = `${mins} min`;
        });
      }
      if (isBarOpen) syncUI();
    })
    .catch(() => {});
})();
