/* 生而为谁 — 引擎层
 * 无依赖、无构建。内容全部来自 data.js。
 * 抽签三层 → 出生卡 → [阶段 → 场景 → 存活判定] ×5 → 结局
 */

(() => {
  'use strict';

  const D = window.DATA;
  if (!D) return;

  /* ── 种子随机 ─────────────────────────────── */
  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rnd = {
    rng: Math.random,
    next() { return this.rng(); },
    int(min, max) { return Math.floor(this.rng() * (max - min + 1)) + min; },
    range(min, max) { return this.rng() * (max - min) + min; },
    pick(arr) { return arr[Math.floor(this.rng() * arr.length)]; },
    chance(p) { return this.rng() < p; },
    weighted(arr, weightOf) {
      const total = arr.reduce((s, it) => s + weightOf(it), 0);
      let r = this.rng() * total;
      for (const it of arr) {
        r -= weightOf(it);
        if (r <= 0) return it;
      }
      return arr[arr.length - 1];
    },
    /* 无放回加权抽 n 个 */
    weightedMany(arr, n, weightOf) {
      const pool = arr.slice();
      const out = [];
      while (out.length < n && pool.length) {
        const it = this.weighted(pool, weightOf);
        out.push(it);
        pool.splice(pool.indexOf(it), 1);
      }
      return out;
    },
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(this.rng() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
  };

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* ── DOM ──────────────────────────────────── */
  const $ = (sel) => document.querySelector(sel);
  const screens = {
    cover: $('#screen-cover'),
    birth: $('#screen-birth'),
    scene: $('#screen-scene'),
    ending: $('#screen-ending'),
  };

  const el = {
    enterMain: $('#enter-main'),
    enterA: $('#enter-case-a'),
    enterB: $('#enter-case-b'),
    specstrip: $('#specstrip'),
    seednote: $('#seednote'),
    birth: $('#birth-content'),
    hud: $('#hud'),
    stageArea: $('#stage-area'),
    ending: $('#ending'),
  };

  /* ── 运行态 ───────────────────────────────── */
  let S = null;

  function show(name) {
    Object.entries(screens).forEach(([k, node]) => {
      if (!node) return;
      node.classList.toggle('is-active', k === name);
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ── 文案工具 ─────────────────────────────── */
  function bandOf(wealth) {
    return (D.wealthBands.find((b) => wealth < b.max) || D.wealthBands[D.wealthBands.length - 1]).text;
  }

  function money(v) {
    if (v >= 10000) return (v / 10000).toFixed(1) + '万';
    return Math.round(v).toLocaleString('en-US');
  }

  function incomeOf() {
    const gdp = S && S.region && S.region.gdp;
    if (!gdp) return null;
    const v = gdp * (0.16 + (S.stats.wealth / 100) * 1.15);
    return money(v) + '/年';
  }

  /* 正态近似：综合分 → 前 X% */
  function percentileOf(score) {
    const z = (score - 47) / 15;
    const x = Math.abs(z) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * x);
    const poly =
      ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
    const erf = 1 - poly * Math.exp(-x * x);
    const cdf = 0.5 * (1 + (z >= 0 ? erf : -erf));
    return clamp(Math.round((1 - cdf) * 100), 1, 99);
  }

  /* ── 抽签 ─────────────────────────────────── */
  function drawBirth(seed) {
    rnd.rng = mulberry32(hashSeed(seed + '|birth'));

    const region = rnd.weighted(D.regions, (r) => r.share);
    const cls = rnd.weighted(D.classes, (c) => c.weight);
    const structure = rnd.pick(D.structures);
    const urban = rnd.chance(region.urban);
    const gender = rnd.chance(0.5) ? '女' : '男';
    const secret = rnd.chance(0.55) ? rnd.pick(D.secrets) : null;

    const place = urban ? rnd.pick(region.place.city) : rnd.pick(region.place.town);
    const name = gender === '女' ? rnd.pick(region.names.f) : rnd.pick(region.names.m);

    const stats = {
      int: 40 + cls.mod.int + rnd.int(-5, 5),
      con: 40 + cls.mod.con + (urban ? 0 : 5) + rnd.int(-5, 5),
      cha: 40 + cls.mod.cha + rnd.int(-5, 5),
      wealth: 12 + cls.mod.wealth + (urban ? 0 : -5) + rnd.int(-5, 5),
      health: 58 + cls.mod.health + rnd.int(-6, 6),
      bond: 46 + cls.mod.bond + (secret ? secret.e.bond || 0 : 0) + rnd.int(-6, 6),
    };
    if (secret && secret.e.wealth) stats.wealth += secret.e.wealth;
    Object.keys(stats).forEach((k) => (stats[k] = clamp(Math.round(stats[k]), 0, 100)));

    return {
      mode: 'main',
      seed,
      region,
      place,
      cls,
      structure,
      urban,
      gender,
      secret,
      name,
      stats,
      flags: new Set(),
      unchosen: [],
      age: 0,
      stages: D.stages,
      stageIdx: 0,
      stageQueue: [],
      total: 12,
      seen: 0,
      dead: false,
      deathAge: null,
      deathCause: null,
    };
  }

  /* ── 阶段：组场景 ─────────────────────────── */
  function buildStage(i) {
    const st = S.stages[i];
    const pool = D.scenes.filter((s) => s.stage === st.id);
    const weightOf = (s) => {
      let w = s.key ? 2.5 : 1;
      /* 家庭结构影响少年阶段的事件池 */
      if (s.id === 'a_sick' && (S.structure.id === 'single' || S.structure.id === 'grand')) w += 3;
      return w;
    };
    const picked = st.id === 'late' ? pool.slice() : rnd.weightedMany(pool, st.draw, weightOf);

    const to = st.id === 'late' ? S.deathAge || 72 : st.to;
    const withT = picked
      .map((s, idx) => ({ scene: s, t: s.at != null ? s.at : (idx + 0.5) / picked.length }))
      .sort((a, b) => a.t - b.t);

    let last = st.from - 1;
    return withT.map((it, idx) => {
      let age = Math.round(st.from + (to - st.from) * it.t);
      if (age <= last) age = last + 1;
      last = age;
      return {
        scene: it.scene,
        age,
        stageName: st.name,
        stageId: st.id,
        quote: idx === 0 ? st.quote : null,
        firstOfStage: idx === 0,
      };
    });
  }

  /* ── 存活判定 ─────────────────────────────── */
  function survivalCheck(stage) {
    const le = S.region.le[S.gender === '女' ? 'f' : 'm'];
    const mid = (stage.from + stage.to) / 2;
    /* 指数由文档的 5 校准为 4.2，以复现 §10.1 的校验表 */
    let p = Math.pow(mid / le, 4.2) * 0.55 + ((55 - S.stats.health) / 100) * 0.18;
    p = clamp(p, 0.003, 0.4);
    return rnd.chance(p);
  }

  function computeDeathAge() {
    const le = S.region.le[S.gender === '女' ? 'f' : 'm'];
    const v =
      le +
      (S.stats.health - 50) * 0.45 +
      (S.cls.idx - 1) * 1.2 +
      rnd.int(-5, 5);
    return clamp(Math.round(v), 48, 104);
  }

  function pickDeathCause(age) {
    if (age >= 82 && S.stats.health >= 58) return '老去';
    const weighted = [
      { w: Math.max(1, 60 - S.stats.health), t: '病' },
      { w: Math.max(1, 80 - S.stats.health), t: '一场没能挺过去的病' },
      { w: 12, t: '一场急病' },
      { w: 10, t: '一次身体先撑不住了' },
    ];
    return rnd.weighted(weighted, (x) => x.w).t;
  }

  /* ── 应用效果 ─────────────────────────────── */
  const STAT_LABEL = { int: '智力', con: '体质', cha: '魅力', wealth: '经济', health: '健康', bond: '羁绊' };

  function applyEffects(e, deltas) {
    if (!e) return;
    Object.entries(e).forEach(([k, v]) => {
      if (!(k in S.stats) || !v) return;
      S.stats[k] = clamp(S.stats[k] + v, 0, 100);
      deltas[k] = (deltas[k] || 0) + v;
    });
  }

  function isLocked(opt) {
    return typeof opt.lock === 'function' ? opt.lock(S) : false;
  }

  /* ── 场景渲染 ─────────────────────────────── */
  function renderHud(item) {
    const stageLabel = item ? item.stageName : '';
    el.hud.innerHTML = `<div class="hud-inner">${hudInner(stageLabel)}</div>`;
  }

  function hudInner(stageLabel) {
    return `
      <div class="hud-row">
        <span class="hud-age">${S.age}<span style="font-size:11px;letter-spacing:.1em"> 岁</span></span>
        <span class="hud-name">${esc(S.name)}</span>
        <span class="hud-where">${esc(S.where)}</span>
        <span class="hud-stage">
          ${S.mode === 'main' ? `<span class="chip">${esc(stageLabel)}</span>` : `<span class="chip">${esc(S.mode === 'A' ? '案例 A' : '案例 B')}</span>`}
          ${S.mode === 'main' ? `<span class="chip">${String(Math.min(S.seen, S.total)).padStart(2, '0')} / ${S.total}</span>` : ''}
          ${audioBtnHtml()}
        </span>
      </div>
      <div class="hud-bars">
        ${D.attrs.map((a) => barItem(a.k, a.label, S.stats[a.k])).join('')}
      </div>
      <div class="hud-res">
        ${D.resources
          .map((r) => `<span>${r.label} <b data-res="${r.k}">${S.stats[r.k]}</b></span>`)
          .join('<span class="sep">·</span>')}
        ${incomeOf() ? `<span class="sep">·</span><span class="income">${incomeOf()}</span>` : ''}
      </div>
    `;
  }

  function barItem(k, label, v) {
    return `<span class="bar-item">
      <span class="lbl">${label}</span>
      <span class="bar-track"><span class="bar-fill" data-bar="${k}" style="width:${v}%"></span></span>
      <span class="val" data-val="${k}">${v}</span>
    </span>`;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderScene(item) {
    S.item = item;
    S.age = item.age;
    S.seen += 1;
    S.awaiting = true;
    renderHud(item);

    const sc = item.scene;
    const locked = sc.opts.filter(isLocked).length === sc.opts.length;

    el.stageArea.innerHTML = `
      <div class="scene-body">
        ${item.quote ? `<div class="quote fade-up">${esc(item.quote)}</div>` : ''}
        <div class="scene-label fade-up">
          <span class="mono">${esc(item.stageName)}</span>
          ${sc.key ? '<span class="chip key">关键节点</span>' : ''}
        </div>
        <p class="scene-text fade-up" aria-live="polite">${esc(sc.text)}</p>
        <div class="opts" role="group" aria-label="选择">
          ${sc.opts
            .map((o, i) => {
              const lk = isLocked(o);
              return `<button class="opt" data-opt="${i}" ${lk ? 'disabled aria-disabled="true"' : ''}>
                <span class="idx">${String(i + 1).padStart(2, '0')}</span>
                <span class="txt">${esc(o.t)}</span>
                ${lk ? `<span class="lockwhy">${esc(o.lockReason || '')}</span>` : ''}
              </button>`;
            })
            .join('')}
          <div class="hint">按 1 – ${sc.opts.filter((o) => !isLocked(o)).length} 或点击选择</div>
        </div>
      </div>
    `;
    void locked;
    paintSceneFoot(item);

    el.stageArea.querySelectorAll('.opt:not(:disabled)').forEach((btn) => {
      btn.addEventListener('click', () => choose(Number(btn.dataset.opt)));
    });
  }

  function paintSceneFoot(item) {
    const foot = document.getElementById('scene-foot');
    if (!foot) return;
    if (S.mode === 'main') {
      foot.innerHTML = `<span>场景 ${String(S.seen).padStart(2, '0')} / ${S.total} · ${esc(item.stageName)}</span><span>种子 #${esc(S.seed)}</span>`;
    } else {
      foot.innerHTML = `<span>${esc(S.caseData.name)} · 第 ${String(S.seen).padStart(2, '0')} 幕 / ${S.total}</span><span>${esc(S.caseData.tag)}</span>`;
    }
  }

  function choose(i) {
    if (!S || !S.awaiting || !S.item) return;
    const sc = S.item.scene;
    const opt = sc.opts[i];
    if (!opt || isLocked(opt)) return;
    S.awaiting = false;

    const deltas = {};
    let resultText = opt.r;

    if (opt.roll) {
      if (rnd.chance(opt.roll.p)) {
        applyEffects(opt.roll.win.e, deltas);
        resultText = opt.roll.win.r;
      } else {
        applyEffects(opt.roll.lose.e, deltas);
        resultText = opt.roll.lose.r;
      }
    } else {
      applyEffects(opt.e, deltas);
    }
    (opt.f || []).forEach((f) => S.flags.add(f));

    /* 记录「你没选的那几条路」——锁定项不算你放弃的 */
    if (sc.key || S.mode !== 'main') {
      sc.opts.forEach((o, idx) => {
        if (idx === i || isLocked(o) || !o.not) return;
        S.unchosen.push({ age: S.item.age, what: o.t, you: o.not });
      });
    }

    renderResult(resultText, deltas);
  }

  function renderResult(text, deltas) {
    const chips = Object.entries(deltas)
      .filter(([, v]) => v !== 0)
      .map(([k, v]) => `<span class="delta ${v < 0 ? 'neg' : ''}">${STAT_LABEL[k]} ${v > 0 ? '+' : '−'}${Math.abs(v)}</span>`)
      .join('');

    el.stageArea.querySelector('.opts').outerHTML = `
      <div class="result-wrap">
        <div class="result">
          <div class="rlbl">后果</div>
          <p class="rtext" aria-live="polite">${esc(text)}</p>
          ${chips ? `<div class="deltas">${chips}</div>` : ''}
        </div>
        <div class="continue-row">
          <button class="btn" id="btn-continue">继续 <span aria-hidden="true">→</span></button>
        </div>
      </div>
    `;
    $('#btn-continue').addEventListener('click', step);
    $('#btn-continue').focus({ preventScroll: true });

    /* 数值过渡 */
    requestAnimationFrame(() => {
      D.attrs.forEach((a) => {
        const bar = el.hud.querySelector(`[data-bar="${a.k}"]`);
        const val = el.hud.querySelector(`[data-val="${a.k}"]`);
        if (bar) {
          bar.style.width = S.stats[a.k] + '%';
          bar.classList.toggle('down', (deltas[a.k] || 0) < 0);
          bar.classList.toggle('up', (deltas[a.k] || 0) > 0);
        }
        if (val) val.textContent = S.stats[a.k];
      });
      D.resources.forEach((r) => {
        const node = el.hud.querySelector(`[data-res="${r.k}"]`);
        if (node) node.textContent = S.stats[r.k];
      });
    });
  }

  /* ── 推进 ─────────────────────────────────── */
  function step() {
    if (!S) return;

    if (S.mode !== 'main') return stepCase();

    let guard = 0;
    while (guard++ < 20) {
      if (S.stageQueue.length > 0) {
        const item = S.stageQueue.shift();
        return renderScene(item);
      }

      /* 一个阶段结束了 */
      const stage = S.stages[S.stageIdx];
      if (stage && stage.id !== 'late') {
        if (survivalCheck(stage)) return die(stage.to);
      }
      if (S.stageIdx >= S.stages.length - 1) return finishMain();

      S.stageIdx += 1;
      const next = S.stages[S.stageIdx];
      if (next.id === 'late') {
        S.deathAge = computeDeathAge();
        S.deathCause = pickDeathCause(S.deathAge);
        if (S.deathAge < 56) return die(S.deathAge);
      }
      S.stageQueue = buildStage(S.stageIdx);
    }
  }

  function die(age) {
    S.dead = true;
    S.age = age;
    S.deathAge = age;
    S.deathCause = pickDeathCause(age);
    finishMain();
  }

  function stepCase() {
    if (S.caseIdx >= S.scenes.length) return finishCase();
    const item = S.scenes[S.caseIdx++];
    renderCaseScene(item);
  }

  function renderCaseScene(item) {
    S.item = { scene: item, age: item.age, stageName: item.stage, quote: null };
    S.age = item.age;
    S.seen += 1;
    S.awaiting = true;
    renderHud(S.item);
    const sc = item;
    el.stageArea.innerHTML = `
      <div class="scene-body">
        <div class="scene-label fade-up"><span class="mono">${esc(item.stage)} · ${item.age} 岁${item.where ? ' · ' + esc(item.where) : ''}</span></div>
        <p class="scene-text fade-up" aria-live="polite">${esc(sc.text)}</p>
        <div class="opts" role="group" aria-label="选择">
          ${sc.opts
            .map((o, i) => {
              const lk = isLocked(o);
              return `<button class="opt" data-opt="${i}" ${lk ? 'disabled aria-disabled="true"' : ''}>
                <span class="idx">${String(i + 1).padStart(2, '0')}</span>
                <span class="txt">${esc(o.t)}</span>
                ${lk ? `<span class="lockwhy">${esc(o.lockReason || '')}</span>` : ''}
              </button>`;
            })
            .join('')}
          <div class="hint">按 1 – ${sc.opts.filter((o) => !isLocked(o)).length} 或点击选择</div>
        </div>
      </div>
    `;
    paintSceneFoot(S.item);
    el.stageArea.querySelectorAll('.opt').forEach((btn) => {
      btn.addEventListener('click', () => choose(Number(btn.dataset.opt)));
    });
  }

  /* ── 结局 ─────────────────────────────────── */
  function finishMain() {
    const shape = D.shapes.find((s) => s.test(S)) || D.shapes[D.shapes.length - 1];
    S.shape = shape.id;

    const epitaph = (D.epitaphs.find((e) => e.test(S)) || D.epitaphs[D.epitaphs.length - 1]).text;

    const ageFactor = clamp((S.deathAge - 30) / 55, 0, 1) * 100;
    const score = Math.round(
      ageFactor * 0.2 +
        S.stats.health * 0.15 +
        S.stats.wealth * 0.3 +
        S.stats.bond * 0.2 +
        ((S.stats.int + S.stats.con + S.stats.cha) / 3) * 0.15
    );
    const pct = percentileOf(score);

    rememberLife({ name: S.name, age: S.deathAge, shape: shape.name, seed: S.seed, mode: 'main' });

    renderEnding(
      `
      <div class="end-head">
        <div class="end-person">
          ${esc(S.name)} · ${esc(S.region.name)} · ${esc(S.place)}<br>
          <span class="mono">${esc(S.cls.name)} · ${esc(S.gender)} · ${S.urban ? '城市' : '乡镇'}</span>
        </div>
        <span class="mono">结局 · ${String(S.seen).padStart(2, '0')} 场 / ${D.meta.version}</span>
      </div>

      <div class="bigage">
        <span class="num">${S.deathAge}</span>
        <span class="unit">岁</span>
        <span class="cause">${esc(S.deathCause)}</span>
      </div>

      <div class="shape">
        <div class="mono" style="margin-bottom:10px">人生形状</div>
        <div class="name">${esc(shape.name)}</div>
        <div class="line">${esc(shape.line)}</div>
      </div>

      ${statsBlock()}

      ${roadsBlock()}

      <p class="epitaph">${esc(epitaph)}</p>

      <div class="endmeta">
        <span class="seed">综合分 <b>${score}</b> · 前 <b>${pct}%</b> <span style="color:var(--ink-4)">（${D.ui.percentileNote}）</span></span>
        <span class="seed">${D.ui.seedLabel} <b id="seedval">#${S.seed}</b></span>
      </div>

      <div class="end-actions">
        <button class="btn solid" id="btn-again">${D.ui.reroll}</button>
        <button class="btn ghost" id="btn-copy">${D.ui.copy}</button>
        <button class="btn ghost" id="btn-home">${D.ui.againCase}</button>
      </div>
      `
    );

    bindEndActions(() => {
      location.hash = '';
      startMain();
    });
  }

  function finishCase() {
    const c = S.caseData;
    if (c.id === 'A') {
      renderEnding(`
        <div class="end-head">
          <div class="end-person">
            ${esc(c.name)} · ${esc(c.birth.region)} · ${esc(c.birth.place)}<br>
            <span class="mono">${esc(c.birth.cls)} · ${esc(c.birth.gender)}</span>
          </div>
          <span class="mono">${esc(c.tag)}</span>
        </div>

        <div class="shape" style="border-top:0;padding-top:34px">
          <div class="mono" style="margin-bottom:12px">${esc(c.end.heading)}</div>
          <div class="name" style="font-size:clamp(23px,3.1vw,33px);line-height:1.75">${esc(c.end.title).split('\n').join('<br>')}</div>
        </div>

        ${statsBlock()}

        <p class="epitaph">${esc(c.end.closing)}</p>

        <div class="end-actions">
          <button class="btn solid" id="btn-home">${D.ui.againCase}</button>
          <button class="btn ghost" id="btn-again-main">${D.ui.enterMain}</button>
        </div>
      `);
      bindEndActions(() => startMain(), { mainAgain: true });
      return;
    }

    const ending = (c.ends.find((e) => e.test(S)) || c.ends[c.ends.length - 1]);
    renderEnding(`
      <div class="end-head">
        <div class="end-person">
          ${esc(c.name)} · ${esc(c.birth.region)}<br>
          <span class="mono">${esc(c.birth.place)}</span>
        </div>
        <span class="mono">${esc(c.tag)}</span>
      </div>

      <div class="shape" style="border-top:0;padding-top:34px">
        <div class="mono" style="margin-bottom:10px">最终位份</div>
        <div class="name" style="font-size:clamp(34px,6vw,52px)">${esc(ending.title)}</div>
        <div class="line" style="margin-top:18px">${esc(ending.verdict)}</div>
      </div>

      ${statsBlock()}
      ${roadsBlock()}

      <div class="end-actions">
        <button class="btn solid" id="btn-home">${D.ui.againCase}</button>
        <button class="btn ghost" id="btn-again-main">${D.ui.enterMain}</button>
      </div>
    `);
    bindEndActions(() => startMain(), { mainAgain: true });
  }

  function statsBlock() {
    const rows = [
      ...D.attrs.map((a) => ({ label: a.label, v: S.stats[a.k] })),
      ...D.resources.map((r) => ({ label: r.label, v: S.stats[r.k] })),
    ];
    return `<div class="end-section">
      <div class="h"><span>六项数值</span><span>${S.mode === 'main' ? '经济 · ' + bandOf(S.stats.wealth) : ''}</span></div>
      <div class="statrows">
        ${rows
          .map(
            (r) => `<div class="statrow">
              <span class="n">${r.label}</span>
              <span class="t"><span class="f" style="width:${r.v}%"></span></span>
              <span class="v">${r.v}</span>
            </div>`
          )
          .join('')}
      </div>
    </div>`;
  }

  function roadsBlock() {
    const all = S.unchosen;
    if (!all.length) return '';
    let roads = all;
    if (all.length > 5) {
      /* 超过五条时，均匀取样，让早期和晚期的路口都露一面 */
      roads = [];
      for (let i = 0; i < 5; i++) roads.push(all[Math.round((i * (all.length - 1)) / 4)]);
    }
    return `<div class="end-section">
      <div class="h"><span>${D.ui.unchosenTitle}</span><span>${String(roads.length).padStart(2, '0')}</span></div>
      <div class="roads">
        ${roads
          .map(
            (r) => `<div class="road">
              <span class="age">${r.age} 岁</span>
              <span class="what">${esc(r.what)}</span>
              <span class="you">${esc(r.you)}</span>
            </div>`
          )
          .join('')}
      </div>
    </div>`;
  }

  function renderEnding(html) {
    el.ending.innerHTML = html;
    show('ending');
    document.body.dataset.mode = S.mode === 'B' ? 'ink' : '';
  }

  function bindEndActions(onAgain, opts = {}) {
    $('#btn-again')?.addEventListener('click', onAgain);
    $('#btn-home')?.addEventListener('click', goHome);
    $('#btn-again-main')?.addEventListener('click', () => {
      location.hash = '';
      startMain();
    });
    $('#btn-copy')?.addEventListener('click', async (ev) => {
      const link = location.origin + location.pathname + '#seed=' + S.seed;
      try {
        await navigator.clipboard.writeText(link);
        ev.currentTarget.textContent = D.ui.copied;
      } catch (_) {
        window.prompt('复制这个链接', link);
      }
    });
    void opts;
  }

  /* ── 本机记录 ─────────────────────────────── */
  const STORE = 'sheng-er-wei-shui:lives';

  function rememberLife(rec) {
    try {
      const list = JSON.parse(localStorage.getItem(STORE) || '[]');
      list.unshift({ ...rec, ts: Date.now() });
      localStorage.setItem(STORE, JSON.stringify(list.slice(0, 30)));
    } catch (_) {
      /* 隐私模式下静默失败 */
    }
  }

  function readLives() {
    try {
      return JSON.parse(localStorage.getItem(STORE) || '[]');
    } catch (_) {
      return [];
    }
  }

  /* ── 出生卡 ───────────────────────────────── */
  function renderBirth() {
    const isCase = S.mode !== 'main';
    const b = isCase
      ? S.caseData.birth
      : {
          region: S.region.name,
          place: S.place,
          cls: S.cls.name,
          urban: S.urban ? '城市' : '乡镇',
          gender: S.gender,
          desc: S.cls.desc,
          structure: S.structure.name,
          secret: S.secret,
        };

    const no = String(1000 + (hashSeed(String(S.seed)) % 9000));
    el.birth.innerHTML = `
      <div class="birth-head">
        <span class="doc">出生记录</span>
        <span class="no">${isCase ? '案例记录' : 'NO. ' + no}</span>
      </div>
      <div class="birth-name">${esc(isCase ? S.caseData.name : S.name)}</div>
      <div class="birth-row"><span class="k">出生地</span><span class="v">${esc(b.region)} · ${esc(b.place)}</span></div>
      <div class="birth-row"><span class="k">性别</span><span class="v">${esc(b.gender)}</span></div>
      <div class="birth-row"><span class="k">家庭</span><span class="v">${esc(b.cls)}${b.desc ? '<br><span style="color:var(--ink-3);font-size:15px">' + esc(b.desc) + '</span>' : ''}</span></div>
      ${b.urban ? `<div class="birth-row"><span class="k">城乡</span><span class="v">${esc(b.urban)}</span></div>` : ''}
      ${b.structure ? `<div class="birth-row"><span class="k">结构</span><span class="v">${esc(b.structure)}</span></div>` : ''}
      ${
        b.secret
          ? `<div class="birth-secret"><span class="k">家里的秘密</span><span class="v">${esc(b.secret.line)}</span></div>`
          : ''
      }
    `;
    const top = document.getElementById('birth-top');
    if (top) top.textContent = isCase ? `${S.mode === 'A' ? '案例 A' : '案例 B'} · 不计入统计` : '抽签结果';
    $('#birth-note').textContent = isCase ? '这是一份写好的记录。你只决定它怎么被读。' : D.ui.birthNoChoice;
    document.body.dataset.mode = S.mode === 'B' ? 'ink' : '';
    show('birth');
  }

  /* ── 开局 ─────────────────────────────────── */
  function newSeed() {
    return String(Math.floor(100000000 + Math.random() * 899999999));
  }

  function seedFromHash() {
    const m = location.hash.match(/seed=(\w+)/);
    return m ? m[1] : null;
  }

  function startMain(seed) {
    const sd = seed || seedFromHash() || newSeed();
    S = drawBirth(sd);
    S.where = S.region.name + ' · ' + S.place;
    S.seen = 0;
    S.stageIdx = 0;
    S.stageQueue = buildStage(0);
    history.replaceState(null, '', '#seed=' + sd);
    startAudio('main');
    renderBirth();
  }

  function startCase(id) {
    const c = id === 'A' ? D.caseA : D.caseB;
    rnd.rng = mulberry32(hashSeed('case-' + id));
    S = {
      mode: id,
      seed: 'case-' + id,
      caseData: c,
      stats: { ...c.stats },
      flags: new Set(),
      unchosen: [],
      age: 0,
      scenes: c.scenes,
      caseIdx: 0,
      total: c.scenes.length,
      seen: 0,
      name: c.name,
      where: c.birth.region + ' · ' + c.birth.place,
    };
    history.replaceState(null, '', location.pathname + location.search);
    startAudio(id);
    renderBirth();
  }

  function beginRun() {
    if (!S) return;
    document.body.dataset.mode = S.mode === 'B' ? 'ink' : '';
    show('scene');
    if (S.mode === 'main') {
      el.stageArea.innerHTML = '';
      step();
    } else {
      el.stageArea.innerHTML = '';
      stepCase();
    }
  }

  function goHome() {
    S = null;
    document.body.dataset.mode = '';
    el.stageArea.innerHTML = '';
    el.ending.innerHTML = '';
    history.replaceState(null, '', location.pathname + location.search);
    show('cover');
    paintCover();
  }

  /* ── 封面 ─────────────────────────────────── */
  function paintCover() {
    const lives = readLives();
    if (el.specstrip && !el.specstrip.dataset.done) {
      el.specstrip.innerHTML = D.ui.coverSpec
        .map((s) => `<span>${esc(s)}</span>`)
        .join('<i></i>');
      el.specstrip.dataset.done = '1';
    }
    if (el.seednote) {
      const m = location.hash.match(/seed=(\w+)/);
      const livesLine = lives.length
        ? `本机已活过 ${lives.length} 个人生 · 最近一个 ${lives[0].age} 岁 · ${lives[0].shape}`
        : '';
      el.seednote.innerHTML = m
        ? `<span class="mono">已载入种子 #${esc(m[1])}</span> <span class="mono" style="color:var(--ink-4)">· 点「抽一次出生」开始</span>${livesLine ? ' <span class="mono" style="color:var(--ink-4)">· ' + esc(livesLine) + '</span>' : ''}`
        : livesLine
        ? `<span class="mono" style="color:var(--ink-4)">${esc(livesLine)}</span>`
        : '';
    }
  }

  /* ── 事件绑定 ─────────────────────────────── */
  el.enterMain?.addEventListener('click', () => startMain());
  el.enterA?.addEventListener('click', () => startCase('A'));
  el.enterB?.addEventListener('click', () => startCase('B'));
  $('#btn-begin')?.addEventListener('click', beginRun);

  /* 任意页面上的音乐开关 */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest ? e.target.closest('.audio-btn') : null;
    if (!btn) return;
    if (window.BGM) window.BGM.toggle();
    syncAudio();
  });

  document.addEventListener('keydown', (e) => {
    const sc = screens.scene.classList.contains('is-active');
    if (!sc) return;
    if (e.key === 'Enter' || e.key === ' ') {
      const cont = document.getElementById('btn-continue');
      if (cont) {
        e.preventDefault();
        cont.click();
      }
      return;
    }
    if (/^[1-9]$/.test(e.key)) {
      const btn = el.stageArea.querySelector(`.opt[data-opt="${Number(e.key) - 1}"]`);
      if (btn && !btn.disabled) {
        e.preventDefault();
        btn.click();
      }
    }
  });

  /* ── 背景音乐开关 ─────────────────────────── */
  function audioOn() {
    return window.BGM ? window.BGM.enabled : true;
  }

  function audioBtnHtml() {
    const on = audioOn();
    return `<button class="audio-btn" type="button" aria-pressed="${on}" title="背景音乐：${on ? '开' : '关'}"><span class="adot"></span><span class="alabel">音乐 ${on ? '开' : '关'}</span></button>`;
  }

  function syncAudio() {
    const on = audioOn();
    document.querySelectorAll('.audio-btn').forEach((b) => {
      b.setAttribute('aria-pressed', String(on));
      b.title = '背景音乐：' + (on ? '开' : '关');
      const label = b.querySelector('.alabel');
      if (label) label.textContent = '音乐 ' + (on ? '开' : '关');
    });
  }

  function startAudio(modeId) {
    if (!window.BGM) return;
    window.BGM.setMode(modeId || 'main');
    window.BGM.start();
  }

  /* ── 启动 ─────────────────────────────────── */
  paintCover();
  syncAudio();

  /* 调试入口：复现某个种子、或做批量检查时用。正常游玩不需要它。 */
  window.__sew = {
    get state() {
      return S;
    },
    startMain,
    startCase,
    begin: beginRun,
    step,
    choose,
    goHome,
  };
})();
