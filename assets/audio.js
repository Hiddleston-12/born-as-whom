/* 生而为谁 — 背景音乐
 *
 * 三条线各放一首，切换时会淡出淡入，不会硬切。
 * 想换曲子：只改下面 TRACKS 里的路径就行，别的地方都不用动。
 */

(() => {
  'use strict';

  /* ── 配置：三条线各用哪首 ──────────────────────
   *   main  抽一次出生（抽签模式）
   *   A     案例・我
   *   B     案例・甄嬛
   * 留空 = 借用 main 那首。文件放在 assets/audio/ 下。 */
  const TRACKS = {
    main: 'assets/audio/video_20261204_221234.mp3',
    A: 'assets/audio/video_20261204_221234.mp3',
    B: 'assets/audio/video_20261204_230339.mp3',
  };

  const ORDER = ['main', 'A', 'B'];
  const VOLUME = 0.45; // 0–1，觉得吵就调小
  const DEFAULT_ON = true; // 想默认静音改成 false
  const STORE = 'sheng-er-wei-shui:audio';

  let el = null;
  let currentPath = '';
  let mode = 'main';
  let started = false;
  let enabled = readPref();
  let rampTimer = null;
  const checked = new Map(); // 路径 → 是否存在
  const failed = new Set(); // 已经确认加载失败的路径

  function readPref() {
    try {
      const v = localStorage.getItem(STORE);
      if (v === 'off') return false;
      if (v === 'on') return true;
    } catch (_) {
      /* 隐私模式 */
    }
    return DEFAULT_ON;
  }

  function savePref() {
    try {
      localStorage.setItem(STORE, enabled ? 'on' : 'off');
    } catch (_) {}
  }

  function trackFor(m) {
    return TRACKS[m] || TRACKS.main || '';
  }

  /* http 下用 HEAD 先确认文件在不在；file:// 没法探测，直接试 */
  function exists(path) {
    if (!path) return Promise.resolve(false);
    if (!checked.has(path)) {
      checked.set(
        path,
        /^https?:$/.test(location.protocol)
          ? fetch(path, { method: 'HEAD' })
              .then((r) => r.ok)
              .catch(() => false)
          : Promise.resolve(true)
      );
    }
    return checked.get(path);
  }

  /* 当前这条线没有文件时，按 main → A → B 找一首能用的 */
  async function pick(preferred) {
    const seen = new Set();
    for (const m of [preferred, ...ORDER]) {
      const p = trackFor(m);
      if (!p || seen.has(p)) continue;
      seen.add(p);
      if (await exists(p)) return p;
    }
    return null;
  }

  function noTrack() {
    document.body.classList.add('no-audio');
    console.info(
      '[生而为谁] 没找到背景音乐。把 mp3 放到 assets/audio/，' +
        '并在 assets/audio.js 顶部的 TRACKS 里填上文件名。'
    );
  }

  /* 音量渐变，ending 时会回调 */
  function ramp(to, ms, done) {
    if (!el) return;
    clearInterval(rampTimer);
    const from = el.volume;
    const t0 = performance.now();
    rampTimer = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k >= 1) {
        clearInterval(rampTimer);
        if (done) done();
      }
    }, 40);
  }

  function onError() {
    failed.add(currentPath);
    const next = ORDER.map(trackFor).find((p) => p && !failed.has(p));
    if (!next) return noTrack();
    currentPath = next;
    el.src = next;
    if (started && enabled) el.play().catch(() => {});
  }

  /* 换曲：先淡出，换 src，再淡入 */
  function switchTrack(path) {
    if (!el || !path || path === currentPath) return;
    const swap = () => {
      currentPath = path;
      el.src = path;
      if (started && enabled) {
        el.play().catch(() => {});
        ramp(VOLUME, 900);
      }
    };
    if (el.volume > 0.02) ramp(0, 320, swap);
    else swap();
  }

  const ready = pick(mode).then((path) => {
    if (!path) {
      noTrack();
      return false;
    }
    el = new Audio();
    el.loop = true; // 循环播放
    el.preload = 'auto';
    el.volume = 0;
    el.addEventListener('error', onError);
    el.addEventListener('playing', () => {
      document.body.classList.remove('no-audio');
      if (enabled) ramp(VOLUME, 700);
    });
    el.src = path;
    currentPath = path;
    return true;
  });

  /* ── 对外接口 ─────────────────────────────── */

  /* 进入某条线时调用：会按 TRACKS 换曲（同一条线不会重新开始） */
  function setMode(m) {
    mode = m || 'main';
    ready.then((ok) => {
      if (!ok) return;
      const want = trackFor(mode);
      if (want && want !== currentPath) switchTrack(want);
    });
  }

  function start() {
    if (!enabled) return;
    ready.then((ok) => {
      if (!ok || !el) return;
      started = true;
      el.play().catch(() => {});
    });
  }

  function toggle() {
    enabled = !enabled;
    savePref();
    if (!enabled) {
      ramp(0, 500, () => el && el.pause());
    } else {
      start();
      if (el && !el.paused) ramp(VOLUME, 500);
    }
    return enabled;
  }

  /* 标签页切走时暂停，回来接着放 */
  document.addEventListener('visibilitychange', () => {
    if (!el || !started) return;
    if (document.hidden) el.pause();
    else if (enabled) el.play().catch(() => {});
  });

  window.BGM = {
    start,
    setMode,
    toggle,
    get enabled() {
      return enabled;
    },
    get ready() {
      return Boolean(el) && !el.paused && el.currentTime > 0;
    },
    get level() {
      return el ? el.volume : 0;
    },
    get track() {
      return currentPath;
    },
  };
})();
