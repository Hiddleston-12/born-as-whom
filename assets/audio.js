/* 生而为谁 — 背景音乐
 *
 * 只做一件事：循环播放你放在 assets 里的音乐文件。
 * 没有合成、没有音效、没有按剧情换曲——两条线是同一首。
 *
 * 用法：
 *   把文件放到 assets/audio/bgm.mp3（m4a / ogg / wav 也认），
 *   或者直接放 assets/bgm.mp3，会自动找到，不用改代码。
 *   文件名不是 bgm 的话，把下面的 TRACK 填上完整路径即可。
 */

(() => {
  'use strict';

  /* 留空 = 按下面的顺序自动找；填了就只用这个文件，例：'assets/audio/我的曲子.mp3' */
  const TRACK = '';

  /* 自动找的时候依次尝试（第一个存在的胜出） */
  const CANDIDATES = [
    'assets/audio/bgm.mp3',
    'assets/audio/bgm.m4a',
    'assets/audio/bgm.ogg',
    'assets/audio/bgm.wav',
    'assets/bgm.mp3',
    'assets/bgm.m4a',
    'assets/bgm.ogg',
    'assets/bgm.wav',
  ];

  const VOLUME = 0.45; // 0–1，觉得吵就调小
  const DEFAULT_ON = true; // 想默认静音改成 false
  const STORE = 'sheng-er-wei-shui:audio';

  let el = null;
  let queue = [];
  let cursor = 0;
  let started = false;
  let fadeTimer = null;
  let enabled = readPref();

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

  /* 打开页面时就确定到底放哪一个文件。
     http(s) 下用 HEAD 探测，一次并发就能确定，不依赖 <audio> 的报错时机；
     file:// 下 fetch 不可用，直接交给 <audio> 自己逐个试。 */
  async function pickTrack() {
    if (TRACK) return TRACK;
    if (!/^https?:$/.test(location.protocol)) return CANDIDATES[0];
    /* 并发探测：一次往返就知道是哪一首；缺文件时开关也能立刻收起来 */
    const checks = await Promise.all(
      CANDIDATES.map((p) =>
        fetch(p, { method: 'HEAD' })
          .then((r) => r.ok)
          .catch(() => false)
      )
    );
    const i = checks.indexOf(true);
    return i === -1 ? null : CANDIDATES[i];
  }

  function fadeTo(target) {
    if (!el) return;
    clearInterval(fadeTimer);
    const from = el.volume;
    const steps = 24;
    let i = 0;
    fadeTimer = setInterval(() => {
      i += 1;
      el.volume = Math.max(0, Math.min(1, from + (target - from) * (i / steps)));
      if (i >= steps) {
        clearInterval(fadeTimer);
        if (target === 0) el.pause();
      }
    }, 55);
  }

  function noTrack() {
    document.body.classList.add('no-audio');
    console.info(
      '[生而为谁] 没找到背景音乐。把音乐放到 assets/audio/bgm.mp3（m4a/ogg/wav 也可以），' +
        '或在 assets/audio.js 里把 TRACK 设成你的文件路径。'
    );
  }

  /* file:// 下的兜底：当前这个加载不了就换下一个 */
  function tryNext() {
    cursor += 1;
    if (cursor >= queue.length) return noTrack();
    el.src = queue[cursor];
    if (started && enabled) el.play().catch(() => {});
  }

  function createEl(src) {
    el = new Audio();
    el.loop = true; // 循环播放
    el.preload = 'auto';
    el.volume = 0;
    el.addEventListener('error', tryNext);
    el.addEventListener('playing', () => {
      document.body.classList.remove('no-audio');
      if (enabled) fadeTo(VOLUME);
    });
    queue = TRACK ? [TRACK] : CANDIDATES.slice();
    cursor = Math.max(0, queue.indexOf(src));
    el.src = src;
  }

  const resolved = pickTrack().then((src) => {
    if (!src) {
      noTrack();
      return false;
    }
    try {
      createEl(src);
    } catch (_) {
      noTrack();
      return false;
    }
    return true;
  });

  /* ── 对外接口 ─────────────────────────────── */

  function start() {
    if (!enabled) return;
    resolved.then((ok) => {
      if (!ok || !el) return;
      started = true;
      /* play() 失败分两种：文件有问题 → error 事件接管；被策略拦 → 等下一次点击 */
      el.play().catch(() => {});
    });
  }

  function toggle() {
    enabled = !enabled;
    savePref();
    if (!enabled) {
      fadeTo(0);
    } else {
      start();
      if (el && !el.paused) fadeTo(VOLUME);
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
    get source() {
      return el ? el.currentSrc || el.src : '';
    },
  };
})();
