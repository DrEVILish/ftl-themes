/* Interactive Winamp 2.x Classic Emulator engine
 * Dual playback: built-in offline Web Audio API procedural synth tracks +
 * local audio file loading via File / URL.createObjectURL, routed through
 * Preamp -> 10-band Peaking EQ -> Volume -> Stereo Panner -> AnalyserNode.
 * Exported on window.osWinamp for programmatic control & Node vm tests. */
(function () {
  "use strict";

  var BAND_FREQS = [60, 170, 310, 600, 1000, 3000, 6000, 12000, 14000, 16000];

  var PRESETS = {
    Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    Rock: [5, 3, -3, -5, -2, 2, 5, 7, 7, 7],
    Classical: [0, 0, 0, 0, 0, 0, -4, -4, -4, -6],
    Club: [0, 0, 5, 3.5, 3.5, 3.5, 2, 0, 0, 0],
    Dance: [6, 4.5, 1.5, 0, 0, -3.5, -4.5, -4.5, 0, 0],
    "Full Bass": [6, 6, 6, 3.5, 1, -2.5, -5, -6.5, -7, -7],
    "Full Bass & Treble": [4.5, 3.5, 0, -4.5, -3, 1, 5, 7, 7.5, 7.5],
    "Full Treble": [-6, -6, -6, -2.5, 1.5, 7, 10, 10, 10, 10.5],
    Headphones: [3, 7, 3.5, -2, -1.5, 1, 3, 6, 8, 9],
    Live: [-3, 0, 2.5, 3.5, 3.5, 3.5, 2.5, 1.5, 1.5, 1.5],
    Pop: [-1, 3, 4.5, 5, 3, -1, -1.5, -1.5, -1, -1],
    Techno: [5, 3.5, 0, -3.5, -3, 0, 5, 6, 6, 5.5]
  };

  var DEMO_TRACKS = [
    {
      title: "DJ Mike Llama \u2014 Llama Whippin' Intro",
      duration: 6,
      kbps: 128,
      khz: 44,
      bpm: 132,
      root: 220,
      pattern: [0, 4, 7, 12, 7, 4, 12, 16],
      wave: "sawtooth"
    },
    {
      title: "Winamp SynthLab \u2014 Nullsoft Neon Drive",
      duration: 24,
      kbps: 192,
      khz: 44,
      bpm: 120,
      root: 146.83,
      pattern: [0, 3, 7, 10, 12, 10, 7, 3],
      wave: "square"
    },
    {
      title: "Impulse Tracker \u2014 Indigo Mod Matrix",
      duration: 28,
      kbps: 160,
      khz: 44,
      bpm: 138,
      root: 164.81,
      pattern: [0, 7, 12, 15, 7, 12, 19, 12],
      wave: "triangle"
    },
    {
      title: "Llamabeat 2.95 \u2014 Phosphor Rain",
      duration: 32,
      kbps: 256,
      khz: 48,
      bpm: 96,
      root: 130.81,
      pattern: [0, 4, 7, 11, 14, 11, 7, 4],
      wave: "sine"
    }
  ];

  function cloneDemoTracks() {
    return DEMO_TRACKS.map(function (t, i) {
      return {
        id: "demo-" + (i + 1),
        title: t.title,
        duration: t.duration,
        kbps: t.kbps,
        khz: t.khz,
        bpm: t.bpm,
        root: t.root,
        pattern: t.pattern.slice(),
        wave: t.wave,
        url: null
      };
    });
  }

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function formatTime(seconds, remaining, duration) {
    var sec = Math.max(0, Number(seconds) || 0);
    var prefix = "";
    if (remaining && Number(duration) > 0) {
      sec = Math.max(0, Number(duration) - sec);
      prefix = "-";
    }
    var whole = Math.floor(sec);
    var mins = Math.floor(whole / 60);
    var rem = whole % 60;
    return prefix + String(mins).padStart(2, "0") + ":" + String(rem).padStart(2, "0");
  }

  function eqSplinePath(gains, width, height) {
    var w = width || 114;
    var h = height || 34;
    var padY = 4;
    var span = h - padY * 2;
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var db = clamp(Number(gains && gains[i]) || 0, -12, 12);
      var x = (i / 9) * (w - 4) + 2;
      var y = padY + ((12 - db) / 24) * span;
      pts.push([Number(x.toFixed(1)), Number(y.toFixed(1))]);
    }
    if (!pts.length) return { line: "", area: "" };
    var line = "M " + pts[0][0] + " " + pts[0][1];
    for (var j = 0; j < pts.length - 1; j++) {
      var cx = Number(((pts[j][0] + pts[j + 1][0]) / 2).toFixed(1));
      line += " C " + cx + " " + pts[j][1] + ", " + cx + " " + pts[j + 1][1] + ", " + pts[j + 1][0] + " " + pts[j + 1][1];
    }
    var area = line + " L " + pts[pts.length - 1][0] + " " + h + " L " + pts[0][0] + " " + h + " Z";
    return { line: line, area: area };
  }

  var state = {
    tracks: cloneDemoTracks(),
    currentIndex: 0,
    selectedIndex: 0,
    status: "stopped", // "playing" | "paused" | "stopped"
    position: 0,
    volume: 75,
    balance: 0,
    remainingMode: false,
    visMode: "bars", // "bars" | "scope"
    eqEnabled: true,
    eqAuto: false,
    preamp: 0,
    eqGains: PRESETS.Flat.slice(),
    preset: "Flat",
    shuffle: false,
    repeat: true
  };

  // Web Audio / media plumbing
  var audioCtx = null;
  var preampNode = null;
  var eqNodes = [];
  var masterGain = null;
  var pannerNode = null;
  var analyserNode = null;
  var mediaEl = null;
  var mediaSrc = null;
  var synthTimer = null;
  var clockTimer = null;
  var rafId = 0;
  var synthStep = 0;
  var peakCaps = new Array(18).fill(0);
  var objectUrls = [];

  var els = {};

  function hasDom() {
    return typeof document !== "undefined" && !!document.getElementById;
  }

  function ensureAudioGraph() {
    if (audioCtx || typeof window === "undefined") return !!audioCtx;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    try {
      audioCtx = new Ctx();
      preampNode = audioCtx.createGain();
      eqNodes = BAND_FREQS.map(function (freq) {
        var f = audioCtx.createBiquadFilter();
        f.type = "peaking";
        f.frequency.value = freq;
        f.Q.value = 1.4;
        f.gain.value = 0;
        return f;
      });
      masterGain = audioCtx.createGain();
      pannerNode = typeof audioCtx.createStereoPanner === "function" ? audioCtx.createStereoPanner() : null;
      analyserNode = audioCtx.createAnalyser();
      analyserNode.fftSize = 64;
      analyserNode.smoothingTimeConstant = 0.72;

      var chain = preampNode;
      eqNodes.forEach(function (node) {
        chain.connect(node);
        chain = node;
      });
      chain.connect(masterGain);
      if (pannerNode) {
        masterGain.connect(pannerNode);
        pannerNode.connect(analyserNode);
      } else {
        masterGain.connect(analyserNode);
      }
      analyserNode.connect(audioCtx.destination);
      syncAudioParams();
      return true;
    } catch (_e) {
      audioCtx = null;
      return false;
    }
  }

  function dbToGain(db) {
    return Math.pow(10, clamp(db, -12, 12) / 20);
  }

  function syncAudioParams() {
    if (!audioCtx) return;
    if (preampNode) {
      preampNode.gain.value = state.eqEnabled ? dbToGain(state.preamp) : 1;
    }
    eqNodes.forEach(function (node, i) {
      node.gain.value = state.eqEnabled ? clamp(state.eqGains[i], -12, 12) : 0;
    });
    if (masterGain) masterGain.gain.value = clamp(state.volume / 100, 0, 1);
    if (pannerNode) pannerNode.pan.value = clamp(state.balance / 100, -1, 1);
  }

  function stopSynthLoop() {
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
  }

  function stopClock() {
    if (clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  }

  function stopAudioFile() {
    if (mediaEl) {
      try { mediaEl.pause(); } catch (_e) {}
    }
  }

  function revokeUrl(url) {
    if (url && String(url).indexOf("blob:") === 0) {
      var idx = objectUrls.indexOf(url);
      if (idx >= 0) objectUrls.splice(idx, 1);
      if (typeof URL !== "undefined" && URL.revokeObjectURL) {
        try { URL.revokeObjectURL(url); } catch (_e) {}
      }
    }
  }

  function revokeAllObjectUrls() {
    while (objectUrls.length) {
      revokeUrl(objectUrls.pop());
    }
  }

  function resumeAudio() {
    if (audioCtx && audioCtx.state === "suspended" && typeof audioCtx.resume === "function") {
      try {
        var rp = audioCtx.resume();
        if (rp && rp.catch) rp.catch(function () {});
      } catch (_e) {}
    }
  }

  function triggerSynthNote(track) {
    if (!audioCtx || !preampNode || state.status !== "playing") return;
    resumeAudio();
    var step = track.pattern[synthStep % track.pattern.length];
    synthStep++;
    var freq = (track.root || 220) * Math.pow(2, step / 12);
    var now = audioCtx.currentTime;
    var osc = audioCtx.createOscillator();
    var env = audioCtx.createGain();
    osc.type = track.wave || "sawtooth";
    osc.frequency.setValueAtTime(freq, now);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(env);
    env.connect(preampNode);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  function startTrackAudio(track) {
    stopSynthLoop();
    stopAudioFile();
    if (!track) return;

    if (track.url && typeof Audio !== "undefined") {
      if (!mediaEl) {
        mediaEl = new Audio();
        mediaEl.crossOrigin = "anonymous";
        mediaEl.addEventListener("ended", function () {
          if (state.status === "playing") nextTrack(true);
        });
        mediaEl.addEventListener("loadedmetadata", function () {
          var active = currentTrack();
          if (active && active.url && (active.url === mediaEl.src || active.url === mediaEl.currentSrc) && isFinite(mediaEl.duration) && mediaEl.duration > 0) {
            active.duration = mediaEl.duration;
            render();
          }
        });
      }
      if (mediaEl.src !== track.url) {
        mediaEl.src = track.url;
      }
      try { mediaEl.currentTime = state.position || 0; } catch (_e) {}
      if (ensureAudioGraph() && !mediaSrc) {
        try {
          mediaSrc = audioCtx.createMediaElementSource(mediaEl);
          mediaSrc.connect(preampNode);
        } catch (_e) {}
      }
      resumeAudio();
      var p = mediaEl.play && mediaEl.play();
      if (p && p.catch) p.catch(function (err) {
        // Skipping tracks or pausing aborts the old play(); only a real failure stops the deck.
        if ((err && err.name === "AbortError") || state.status !== "playing" || currentTrack() !== track) return;
        pause();
        if (els.statusNote) els.statusNote.textContent = "Playback blocked or unsupported audio";
      });
    } else if (ensureAudioGraph()) {
      var stepMs = Math.max(110, Math.round(60000 / ((track.bpm || 120) * 2)));
      triggerSynthNote(track);
      synthTimer = setInterval(function () { triggerSynthNote(track); }, stepMs);
    }
  }

  function startClock() {
    stopClock();
    clockTimer = setInterval(function () {
      if (state.status !== "playing") return;
      var track = currentTrack();
      if (!track) return;
      if (track.url && mediaEl && isFinite(mediaEl.currentTime)) {
        state.position = mediaEl.currentTime;
      } else {
        state.position += 0.25;
      }
      // A real file ends itself ("ended" above); its listed length can be a guess.
      if (!track.url && track.duration > 0 && state.position >= track.duration) {
        nextTrack(true);
        return;
      }
      renderTransportTime();
    }, 250);
  }

  function currentTrack() {
    return state.tracks[state.currentIndex] || null;
  }

  function playTrack(index) {
    if (!state.tracks.length) return;
    if (typeof index === "number" && index >= 0 && index < state.tracks.length) {
      state.currentIndex = index;
      state.selectedIndex = index;
      state.position = 0;
    }
    state.status = "playing";
    var tr = currentTrack();
    startTrackAudio(tr);
    startClock();
    startVisualizer();
    render();
  }

  function play() {
    if (state.status === "playing") {
      playTrack(state.currentIndex);
      return;
    }
    if (state.status === "paused") {
      state.status = "playing";
      var tr = currentTrack();
      startTrackAudio(tr);
      startClock();
      startVisualizer();
      render();
      return;
    }
    playTrack(state.currentIndex);
  }

  function pause() {
    if (state.status === "playing") {
      state.status = "paused";
      stopSynthLoop();
      stopAudioFile();
      stopClock();
      render();
    } else if (state.status === "paused") {
      play();
    }
  }

  function stop() {
    state.status = "stopped";
    state.position = 0;
    stopSynthLoop();
    stopClock();
    stopAudioFile();
    if (mediaEl) {
      try { mediaEl.currentTime = 0; } catch (_e) {}
    }
    render();
    drawVisualizerFrame();
  }

  function nextTrack(autoAdvance) {
    if (!state.tracks.length) return;
    var n = state.tracks.length;
    var target = state.currentIndex;
    if (state.shuffle && n > 1) {
      target = (state.currentIndex + 1 + Math.floor(Math.random() * (n - 1))) % n;
    } else {
      target = state.currentIndex + 1;
      if (target >= n) {
        if (autoAdvance && !state.repeat) {
          stop();
          return;
        }
        target = 0;
      }
    }
    playTrack(target);
  }

  function prevTrack() {
    if (!state.tracks.length) return;
    if (state.position > 3) {
      seekTo(0);
      return;
    }
    var n = state.tracks.length;
    var target = (state.currentIndex - 1 + n) % n;
    playTrack(target);
  }

  function seekTo(sec) {
    var tr = currentTrack();
    var maxDur = tr && tr.duration ? tr.duration : 100;
    state.position = clamp(Number(sec) || 0, 0, maxDur);
    if (tr && tr.url && mediaEl) {
      try { mediaEl.currentTime = state.position; } catch (_e) {}
    }
    renderTransportTime();
  }

  function applyPreset(name) {
    if (!Object.prototype.hasOwnProperty.call(PRESETS, name)) return false;
    var gains = PRESETS[name];
    if (!gains) return false;
    state.preset = name;
    state.eqGains = gains.slice();
    syncAudioParams();
    renderEq();
    return true;
  }

  function setEqGain(index, db) {
    if (index < 0 || index >= BAND_FREQS.length) return;
    state.eqGains[index] = clamp(Number(db) || 0, -12, 12);
    state.preset = "Custom";
    syncAudioParams();
    renderEq();
  }

  function setPreamp(db) {
    state.preamp = clamp(Number(db) || 0, -12, 12);
    syncAudioParams();
    renderEq();
  }

  function addTracks(items) {
    if (!Array.isArray(items) || !items.length) return state.tracks.length;
    items.forEach(function (item, idx) {
      if (!item || !item.title) return;
      if (item.url && String(item.url).indexOf("blob:") === 0) {
        objectUrls.push(item.url);
      }
      state.tracks.push({
        id: item.id || ("user-" + Date.now() + "-" + idx),
        title: String(item.title),
        duration: Number(item.duration) || 30,
        kbps: Number(item.kbps) || 192,
        khz: Number(item.khz) || 44,
        bpm: Number(item.bpm) || 120,
        root: Number(item.root) || 196,
        pattern: Array.isArray(item.pattern) ? item.pattern.slice() : [0, 4, 7, 12],
        wave: item.wave || "sawtooth",
        url: item.url || null
      });
    });
    renderPlaylist();
    return state.tracks.length;
  }

  function removeTrack(index) {
    if (state.tracks.length <= 1) return false;
    var i = clamp(typeof index === "number" ? index : state.selectedIndex, 0, state.tracks.length - 1);
    var curTrack = currentTrack();
    var selTrack = state.tracks[state.selectedIndex];
    var wasCurrent = i === state.currentIndex;
    var removed = state.tracks.splice(i, 1)[0];
    revokeUrl(removed && removed.url);
    state.currentIndex = wasCurrent
      ? clamp(i, 0, state.tracks.length - 1)
      : Math.max(0, state.tracks.indexOf(curTrack));
    state.selectedIndex = removed === selTrack
      ? clamp(i, 0, state.tracks.length - 1)
      : Math.max(0, state.tracks.indexOf(selTrack));
    if (wasCurrent) {
      state.position = 0;
      if (state.status === "playing") playTrack(state.currentIndex);
      else {
        stopSynthLoop();
        stopAudioFile();
        if (mediaEl && removed && removed.url && (mediaEl.src === removed.url || mediaEl.currentSrc === removed.url)) {
          mediaEl.removeAttribute("src");
          try { mediaEl.load && mediaEl.load(); } catch (_e) {}
        }
        render();
      }
      return true;
    }
    render();
    return true;
  }

  function resetPlaylist() {
    revokeAllObjectUrls();
    state.tracks = cloneDemoTracks();
    state.currentIndex = 0;
    state.selectedIndex = 0;
    state.position = 0;
    if (state.status === "playing") playTrack(0);
    else render();
  }

  function renderTransportTime() {
    if (!hasDom()) return;
    var tr = currentTrack();
    var dur = tr ? tr.duration : 0;
    var txt = formatTime(state.position, state.remainingMode, dur);
    if (els.timeBtn) els.timeBtn.textContent = txt;
    if (els.shadeTime) els.shadeTime.textContent = txt;
    if (els.seek) {
      els.seek.max = String(Math.max(1, dur));
      els.seek.value = String(Math.min(dur || 0, Math.round(state.position)));
      els.seek.setAttribute("aria-valuetext", txt + " of " + formatTime(dur, false, dur));
    }
  }

  function renderEq() {
    if (!hasDom()) return;
    if (els.eqPreamp) els.eqPreamp.value = String(state.preamp);
    if (els.eqInputs && els.eqInputs.length) {
      els.eqInputs.forEach(function (inp, i) {
        inp.value = String(state.eqGains[i]);
      });
    }
    if (els.eqPreset) {
      els.eqPreset.value = PRESETS[state.preset] ? state.preset : "Custom";
    }
    var path = eqSplinePath(state.eqGains, 114, 34);
    if (els.eqLine) els.eqLine.setAttribute("d", path.line);
    if (els.eqFill) els.eqFill.setAttribute("d", path.area);
    if (els.eqOnToggle) els.eqOnToggle.checked = state.eqEnabled;
    if (els.eqAutoToggle) els.eqAutoToggle.checked = state.eqAuto;
  }

  function renderPlaylist() {
    if (!hasDom() || !els.plList) return;
    els.plList.innerHTML = "";
    var totalSec = 0;
    state.tracks.forEach(function (tr, i) {
      totalSec += Number(tr.duration) || 0;
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wa-pl-row";
      if (i === state.currentIndex) btn.classList.add("is-current");
      if (i === state.selectedIndex) btn.classList.add("is-selected");
      if (i === state.currentIndex) btn.setAttribute("aria-current", "true");
      btn.dataset.index = String(i);

      var nameSpan = document.createElement("span");
      nameSpan.className = "wa-pl-name";
      nameSpan.textContent = (i + 1) + ". " + tr.title;

      var durSpan = document.createElement("span");
      durSpan.className = "wa-pl-dur";
      durSpan.textContent = formatTime(tr.duration, false, tr.duration);

      btn.appendChild(nameSpan);
      btn.appendChild(durSpan);
      li.appendChild(btn);
      els.plList.appendChild(li);
    });
    if (els.plSummary) {
      els.plSummary.textContent = formatTime(totalSec, false, totalSec) + " / " + state.tracks.length + " trk";
    }
  }

  function renderMixReadouts() {
    if (!hasDom()) return;
    if (els.volReadout) els.volReadout.textContent = state.volume + "%";
    if (els.balReadout) {
      els.balReadout.textContent = state.balance === 0 ? "CTR" : (state.balance < 0 ? "L" + Math.abs(state.balance) : "R" + state.balance);
    }
  }

  function render() {
    if (!hasDom()) return;
    var tr = currentTrack();
    var num = state.currentIndex + 1;
    var durTxt = tr ? formatTime(tr.duration, false, tr.duration) : "00:00";
    var label = tr ? num + ". " + tr.title + " (" + durTxt + ")" : "No tracks loaded";

    if (els.tickerText) els.tickerText.textContent = label;
    if (els.shadeTrack) els.shadeTrack.textContent = label;
    if (els.playGlyph) {
      els.playGlyph.textContent = state.status === "playing" ? "\u25B6" : (state.status === "paused" ? "\u275A\u275A" : "\u25A0");
    }
    if (els.kbps) els.kbps.textContent = String(tr ? tr.kbps : 128);
    if (els.khz) els.khz.textContent = String(tr ? tr.khz : 44);
    renderMixReadouts();
    if (els.shuffleToggle) els.shuffleToggle.checked = state.shuffle;
    if (els.repeatToggle) els.repeatToggle.checked = state.repeat;

    renderTransportTime();
    renderEq();
    renderPlaylist();
  }

  function prefersReducedMotion() {
    if (typeof document !== "undefined" && document.documentElement) {
      var dm = document.documentElement.getAttribute("data-motion");
      if (dm === "reduced" || dm === "none") return true;
    }
    return typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function drawVisualizerFrame() {
    if (!els.vis || !els.vis.getContext) return;
    var canvas = els.vis;
    var ctx2d = canvas.getContext("2d");
    if (!ctx2d) return;
    var w = canvas.width;
    var h = canvas.height;
    ctx2d.fillStyle = "#020307";
    ctx2d.fillRect(0, 0, w, h);

    var nBars = 18;
    var samples = new Uint8Array(nBars);
    if (analyserNode && state.status === "playing") {
      var raw = new Uint8Array(analyserNode.frequencyBinCount);
      if (state.visMode === "scope") {
        analyserNode.getByteTimeDomainData(raw);
        ctx2d.strokeStyle = "#00ff3c";
        ctx2d.lineWidth = 1.5;
        ctx2d.beginPath();
        for (var k = 0; k < raw.length; k++) {
          var sx = (k / (raw.length - 1)) * w;
          var sy = (raw[k] / 255) * h;
          if (k === 0) ctx2d.moveTo(sx, sy);
          else ctx2d.lineTo(sx, sy);
        }
        ctx2d.stroke();
        return;
      }
      analyserNode.getByteFrequencyData(raw);
      for (var b = 0; b < nBars; b++) {
        samples[b] = raw[Math.min(raw.length - 1, Math.floor((b * raw.length) / nBars))] || 0;
      }
    } else if (state.status === "playing") {
      var phase = state.position * 6;
      for (var s = 0; s < nBars; s++) {
        samples[s] = Math.round(90 + 110 * Math.abs(Math.sin(phase + s * 0.6)));
      }
    }

    if (state.visMode === "scope") {
      ctx2d.strokeStyle = state.status === "playing" ? "#00ff3c" : "#1d5c28";
      ctx2d.lineWidth = 1.5;
      ctx2d.beginPath();
      ctx2d.moveTo(0, h / 2);
      for (var x = 0; x <= w; x += 6) {
        var amp = state.status === "playing" ? Math.sin(x * 0.14 + state.position * 8) * (h * 0.34) : 0;
        ctx2d.lineTo(x, h / 2 + amp);
      }
      ctx2d.stroke();
      return;
    }

    var barW = Math.floor((w - 6) / nBars);
    for (var i = 0; i < nBars; i++) {
      var norm = samples[i] / 255;
      var barH = Math.round(norm * (h - 4));
      if (barH > peakCaps[i]) peakCaps[i] = barH;
      else if (state.status !== "paused") peakCaps[i] = Math.max(0, peakCaps[i] - 0.8);

      var bx = 3 + i * barW;
      for (var seg = 2; seg < barH; seg += 3) {
        var frac = seg / (h - 4);
        ctx2d.fillStyle = frac > 0.78 ? "#ff4030" : (frac > 0.45 ? "#e8e820" : "#00e830");
        ctx2d.fillRect(bx, h - seg - 1, Math.max(2, barW - 2), 2);
      }
      if (peakCaps[i] > 1) {
        ctx2d.fillStyle = "#ffefa6";
        ctx2d.fillRect(bx, h - peakCaps[i] - 2, Math.max(2, barW - 2), 1);
      }
    }
  }

  function startVisualizer() {
    if (rafId || prefersReducedMotion() || typeof requestAnimationFrame !== "function") {
      drawVisualizerFrame();
      return;
    }
    var tick = function () {
      drawVisualizerFrame();
      if (state.status === "playing" && !prefersReducedMotion()) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  function bindUi() {
    if (!hasDom()) return;
    var root = document.getElementById("wa-root");
    if (!root || root.dataset.bound === "1") return;
    root.dataset.bound = "1";

    els.playGlyph = document.getElementById("wa-play-glyph");
    els.timeBtn = document.getElementById("wa-time");
    els.shadeTime = document.getElementById("wa-shade-time");
    els.shadeTrack = document.getElementById("wa-shade-track");
    els.tickerText = document.getElementById("wa-ticker");
    els.kbps = document.getElementById("wa-kbps");
    els.khz = document.getElementById("wa-khz");
    els.vis = document.getElementById("wa-vis");
    els.vol = document.getElementById("wa-vol");
    els.bal = document.getElementById("wa-bal");
    els.volReadout = document.getElementById("wa-vol-readout");
    els.balReadout = document.getElementById("wa-bal-readout");
    els.seek = document.getElementById("wa-seek");
    els.fileInput = document.getElementById("wa-file");
    els.shuffleToggle = document.getElementById("wa-shuffle");
    els.repeatToggle = document.getElementById("wa-repeat");
    els.eqOnToggle = document.getElementById("wa-eq-on");
    els.eqAutoToggle = document.getElementById("wa-eq-auto");
    els.eqPreset = document.getElementById("wa-eq-preset");
    els.eqPreamp = document.getElementById("wa-eq-preamp");
    els.eqLine = document.getElementById("wa-eq-line");
    els.eqFill = document.getElementById("wa-eq-fill");
    els.eqInputs = Array.prototype.slice.call(document.querySelectorAll("[data-eq-band]"));
    els.plList = document.getElementById("wa-pl-list");
    els.plSummary = document.getElementById("wa-pl-summary");
    els.statusNote = document.getElementById("wa-status-note");

    root.addEventListener("click", function (e) {
      var actEl = e.target.closest("[data-wa-action]");
      if (!actEl) return;
      var action = actEl.getAttribute("data-wa-action");
      if (action === "prev") prevTrack();
      else if (action === "play") play();
      else if (action === "pause") pause();
      else if (action === "stop") stop();
      else if (action === "next") nextTrack(false);
      else if (action === "open" && els.fileInput) els.fileInput.click();
      else if (action === "time") { state.remainingMode = !state.remainingMode; renderTransportTime(); }
      else if (action === "vis") { state.visMode = state.visMode === "bars" ? "scope" : "bars"; drawVisualizerFrame(); }
      else if (action === "rem") removeTrack(state.selectedIndex);
      else if (action === "sel") {
        state.selectedIndex = (state.selectedIndex + 1) % Math.max(1, state.tracks.length);
        renderPlaylist();
      } else if (action === "misc") {
        var cur = currentTrack();
        var sel = state.tracks[state.selectedIndex];
        state.tracks.reverse();
        state.currentIndex = Math.max(0, state.tracks.indexOf(cur));
        state.selectedIndex = Math.max(0, state.tracks.indexOf(sel));
        render();
      } else if (action === "reset-list") resetPlaylist();
      else if (action === "clutter") {
        var lit = actEl.classList.toggle("is-lit");
        actEl.setAttribute("aria-pressed", lit ? "true" : "false");
        if (els.statusNote) {
          els.statusNote.textContent = "Clutter switch " + actEl.textContent.trim() + (lit ? " active" : " off");
        }
      }
    });

    if (els.plList) {
      els.plList.addEventListener("click", function (e) {
        var row = e.target.closest(".wa-pl-row");
        if (!row) return;
        var idx = Number(row.dataset.index);
        if (!isFinite(idx)) return;
        state.selectedIndex = idx;
        playTrack(idx);
      });
    }

    if (els.vol) {
      els.vol.addEventListener("input", function () {
        state.volume = clamp(Number(els.vol.value) || 0, 0, 100);
        syncAudioParams();
        renderMixReadouts();
      });
    }
    if (els.bal) {
      els.bal.addEventListener("input", function () {
        state.balance = clamp(Number(els.bal.value) || 0, -100, 100);
        syncAudioParams();
        renderMixReadouts();
      });
    }
    if (els.seek) {
      els.seek.addEventListener("input", function () {
        seekTo(Number(els.seek.value) || 0);
      });
    }
    if (els.shuffleToggle) {
      els.shuffleToggle.addEventListener("change", function () { state.shuffle = els.shuffleToggle.checked; });
    }
    if (els.repeatToggle) {
      els.repeatToggle.addEventListener("change", function () { state.repeat = els.repeatToggle.checked; });
    }
    if (els.eqOnToggle) {
      els.eqOnToggle.addEventListener("change", function () {
        state.eqEnabled = els.eqOnToggle.checked;
        syncAudioParams();
      });
    }
    if (els.eqAutoToggle) {
      els.eqAutoToggle.addEventListener("change", function () { state.eqAuto = els.eqAutoToggle.checked; });
    }
    if (els.eqPreset) {
      els.eqPreset.addEventListener("change", function () {
        applyPreset(els.eqPreset.value);
      });
    }
    if (els.eqPreamp) {
      els.eqPreamp.addEventListener("input", function () {
        setPreamp(els.eqPreamp.value);
      });
    }
    els.eqInputs.forEach(function (inp) {
      inp.addEventListener("input", function () {
        setEqGain(Number(inp.dataset.eqBand), inp.value);
      });
    });

    if (els.fileInput) {
      els.fileInput.addEventListener("change", function () {
        var files = Array.prototype.slice.call(els.fileInput.files || []);
        if (!files.length || typeof URL === "undefined" || !URL.createObjectURL) return;
        var addedStart = state.tracks.length;
        addTracks(files.map(function (f) {
          return {
            title: f.name.replace(/\.[^.]+$/, "") || f.name,
            duration: 180,
            kbps: 320,
            khz: 44,
            url: URL.createObjectURL(f)
          };
        }));
        playTrack(addedStart);
        els.fileInput.value = "";
      });
    }

    document.addEventListener("keydown", function (e) {
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
      var k = (e.key || "").toUpperCase();
      if (k === "Z") prevTrack();
      else if (k === "X") play();
      else if (k === "C") pause();
      else if (k === "V") stop();
      else if (k === "B") nextTrack(false);
    });

    window.addEventListener("pagehide", function (e) { cleanup(Boolean(e && e.persisted)); });
    render();
    drawVisualizerFrame();
  }

  function cleanup(persisted) {
    stop();
    if (rafId && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (persisted) return;
    if (mediaEl) {
      mediaEl.removeAttribute("src");
      try { mediaEl.load && mediaEl.load(); } catch (_e) {}
      mediaEl = null;
    }
    revokeAllObjectUrls();
    if (audioCtx) {
      try {
        if (typeof audioCtx.close === "function") {
          var cp = audioCtx.close();
          if (cp && cp.catch) cp.catch(function () {});
        }
      } catch (_e) {}
      audioCtx = null;
      preampNode = null;
      masterGain = null;
      pannerNode = null;
      analyserNode = null;
      mediaSrc = null;
      eqNodes = [];
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindUi);
    else bindUi();
  }

  window.osWinamp = {
    BAND_FREQS: BAND_FREQS,
    PRESETS: PRESETS,
    formatTime: formatTime,
    eqSplinePath: eqSplinePath,
    applyPreset: applyPreset,
    setEqGain: setEqGain,
    setPreamp: setPreamp,
    addTracks: addTracks,
    removeTrack: removeTrack,
    resetPlaylist: resetPlaylist,
    playTrack: playTrack,
    play: play,
    pause: pause,
    stop: stop,
    next: function () { nextTrack(false); },
    prev: prevTrack,
    seekTo: seekTo,
    cleanup: cleanup,
    getState: function () {
      return {
        currentIndex: state.currentIndex,
        selectedIndex: state.selectedIndex,
        status: state.status,
        position: state.position,
        volume: state.volume,
        balance: state.balance,
        remainingMode: state.remainingMode,
        visMode: state.visMode,
        eqEnabled: state.eqEnabled,
        preamp: state.preamp,
        eqGains: state.eqGains.slice(),
        preset: state.preset,
        trackCount: state.tracks.length,
        currentTrack: currentTrack()
      };
    }
  };
})();
