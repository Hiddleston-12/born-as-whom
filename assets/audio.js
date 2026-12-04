/* 生而为谁 — 背景音乐
 *
 * 默认不用任何音频文件：现场合成一层极安静的环境声（低频持续音 + 微弱气流 +
 * 十几秒一次的拨弦），所以仓库里没有一个字节的音频素材，也就没有版权问题。
 *
 * 想换成自己的曲子：
 *   1. 把文件放到 assets/audio/bgm.mp3（甄嬛线可以再放一个 bgm-ink.mp3）
 *   2. 把下面 FILES 里对应的路径填上，就会自动改用文件，合成声同时停掉。
 *
 * 想默认静音：把 DEFAULT_ON 改成 false（仍然可以在界面上手动打开）。
 */

(() => {
  'use strict';

  const FILES = { main: '', ink: '' }; // 例：'assets/audio/bgm.mp3'
  const DEFAULT_ON = true;
  const STORE = 'sheng-er-wei-shui:audio';

  /* 两条线的音高：主模式是小调五声的持续低音，甄嬛线换成宫调，略亮一点 */
  const SCALES = {
    main: {
      pad: [73.42, 110.0, 146.83], // D2 A2 D3
      notes: [293.66, 349.23, 392.0, 440.0, 523.25], // D4 F4 G4 A4 C5
      cutoff: 420,
    },
    ink: {
      pad: [65.41, 98.0, 130.81], // C2 G2 C3
      notes: [261.63, 293.66, 329.63, 392.0, 440.0], // C4 D4 E4 G4 A4
      cutoff: 520,
    },
  };

  let ctx = null;
  let master = null;
  let verbSend = null;
  let padOsc = [];
  let el = null;
  let pluckTimer = null;
  let mode = 'main';
  let started = false;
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

  /* 生成一段噪声衰减当作混响，比引入音频文件便宜得多 */
  function impulse(c) {
    const len = Math.floor(c.sampleRate * 3.4);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
      }
    }
    return buf;
  }

  function fadeTo(v, dur) {
    if (!ctx || !master) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(v, t + dur);
  }

  function buildSynth() {
    const sc = SCALES[mode];

    sc.pad.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? 'triangle' : 'sine';
      osc.frequency.value = f;

      const g = ctx.createGain();
      g.gain.value = i === 2 ? 0.014 : 0.03;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = sc.cutoff;
      lp.Q.value = 0.4;

      /* 极慢的滤波器抖动，让它不像一条死掉的正弦 */
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.03 + i * 0.017;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = sc.cutoff * 0.35;
      lfo.connect(lfoGain).connect(lp.frequency);
      lfo.start();

      osc.connect(g).connect(lp);
      lp.connect(master);
      lp.connect(verbSend);
      osc.start();
      padOsc.push({ osc, lp });
    });

    /* 气流：一轨循环噪声过带通，音量低到几乎只是“房间不是空的” */
    const len = Math.floor(ctx.sampleRate * 4);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.5;

    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 760;
    bp.Q.value = 0.6;

    const ng = ctx.createGain();
    ng.gain.value = 0.018;

    noise.connect(bp).connect(ng);
    ng.connect(master);
    ng.connect(verbSend);
    noise.start();
  }

  function useFile() {
    el = new Audio();
    el.src = FILES[mode];
    el.loop = true;
    el.preload = 'auto';
    el.crossOrigin = 'anonymous';
    el.addEventListener('error', () => {
      /* 路径写错或文件没上传：退回合成声，不要静默 */
      el = null;
      buildSynth();
      schedulePlucks();
    });
    const src = ctx.createMediaElementSource(el);
    src.connect(master);
  }

  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();

    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const conv = ctx.createConvolver();
    conv.buffer = impulse(ctx);
    verbSend = ctx.createGain();
    verbSend.gain.value = 0.5;
    verbSend.connect(conv);
    conv.connect(master);

    if (FILES[mode]) useFile();
    else buildSynth();

    return true;
  }

  function pluck() {
    if (!ctx || !enabled || ctx.state !== 'running') return;
    const notes = SCALES[mode].notes;
    const f = notes[Math.floor(Math.random() * notes.length)];
    const t = ctx.currentTime;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);

    const o1 = ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.value = f;

    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = f * 2.004;

    const g2 = ctx.createGain();
    g2.gain.value = 0.22;

    o1.connect(g);
    o2.connect(g2).connect(g);
    g.connect(master);
    g.connect(verbSend);

    o1.start(t);
    o2.start(t);
    o1.stop(t + 2.9);
    o2.stop(t + 2.9);
  }

  function schedulePlucks() {
    clearTimeout(pluckTimer);
    if (!enabled || el) return;
    const wait = 7000 + Math.random() * 11000;
    pluckTimer = setTimeout(() => {
      pluck();
      schedulePlucks();
    }, wait);
  }

  /* ── 对外接口 ─────────────────────────────── */

  function start() {
    if (!enabled) return;
    if (!ctx && !build()) return;
    if (ctx.state === 'suspended') ctx.resume();
    started = true;
    fadeTo(0.85, 3.2);
    if (el) el.play().catch(() => {});
    else schedulePlucks();
  }

  function stop() {
    clearTimeout(pluckTimer);
    fadeTo(0, 0.9);
    if (el) el.pause();
  }

  function toggle() {
    enabled = !enabled;
    savePref();
    if (!enabled) {
      stop();
    } else {
      if (!ctx && !build()) return enabled;
      ctx.resume();
      fadeTo(0.85, 1.2);
      if (el) el.play().catch(() => {});
      else schedulePlucks();
    }
    return enabled;
  }

  function setMode(next) {
    if (!next || next === mode) return;
    mode = next;
    if (!ctx) return;

    if (FILES[mode] && el) {
      el.src = FILES[mode];
      if (started && enabled) el.play().catch(() => {});
      return;
    }

    const sc = SCALES[mode];
    padOsc.forEach(({ osc, lp }, i) => {
      if (sc.pad[i] == null) return;
      osc.frequency.linearRampToValueAtTime(sc.pad[i], ctx.currentTime + 3);
      lp.frequency.linearRampToValueAtTime(sc.cutoff, ctx.currentTime + 3);
    });
  }

  /* 标签页切走时暂停，回来继续 */
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !started) return;
    if (document.hidden) {
      if (ctx.state === 'running') ctx.suspend();
    } else if (enabled) {
      ctx.resume();
    }
  });

  window.BGM = {
    start,
    stop,
    toggle,
    setMode,
    get enabled() {
      return enabled;
    },
    get ready() {
      return Boolean(ctx) && ctx.state === 'running';
    },
    get level() {
      return master ? master.gain.value : 0;
    },
  };
})();
