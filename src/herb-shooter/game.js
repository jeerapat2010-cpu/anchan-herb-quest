// ยานโอสถ ปราบโรคา: เกมยิงยานอวกาศแนวตั้ง สมุนไพรปราบเชื้อโรค
(function () {
  'use strict';
  const D = window.HS_DATA;
  const $ = (s) => document.querySelector(s);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const HERB = Object.fromEntries(D.herbs.map((h) => [h.id, h]));

  // ---------- บันทึก ----------
  const SAVE_KEY = 'herb-shooter-v1';
  const save = Object.assign({ hi: 0, unlocked: 1, herbs: {}, sound: true, best: {} }, (() => { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { return {}; } })());
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };
  const track = (name, params) => { try { if (typeof gtag === 'function') gtag('event', name, params || {}); } catch (e) {} };

  // ---------- แคนวาส ----------
  const cv = $('#cv'), ctx = cv.getContext('2d');
  const wrap = $('#wrap');
  const W = 360; let H = 640, S = 1, DPR = 1, wide = false;
  let SPR = null;
  function resize() {
    const vw = innerWidth, vh = innerHeight;
    wide = vw >= 760 && vw > vh * 0.9;
    const panel = wide ? 250 : 0;
    const cw = Math.min(vw - panel, vh * (wide ? 0.72 : 0.75), 620);
    S = cw / W; H = vh / S;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(cw * DPR); cv.height = Math.round(vh * DPR);
    wrap.style.width = cw + 'px'; wrap.style.height = vh + 'px';
    document.body.classList.toggle('wide', wide);
    bgSky = null;
    if (P) { P.x = clamp(P.x, 14, W - 14); P.y = clamp(P.y, 40, H - 30); }
  }

  // ---------- เสียง (สังเคราะห์ด้วย Web Audio) ----------
  const AU = { c: null, m: null, sfx: null, mus: null, noise: null, step: 0, next: 0, timer: 0, song: 0, boss: false };
  function auInit() {
    if (AU.c) { if (AU.c.state === 'suspended') AU.c.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = AU.c = new C();
    AU.m = c.createGain(); AU.m.gain.value = save.sound ? 0.7 : 0; AU.m.connect(c.destination);
    const comp = c.createDynamicsCompressor(); comp.connect(AU.m);
    AU.sfx = c.createGain(); AU.sfx.gain.value = 0.55; AU.sfx.connect(comp);
    AU.mus = c.createGain(); AU.mus.gain.value = 0.22; AU.mus.connect(comp);
    // ห้องเสียงก้อง (delay feedback)
    const dl = c.createDelay(); dl.delayTime.value = 0.28; const fb = c.createGain(); fb.gain.value = 0.32; const lp = c.createBiquadFilter(); lp.frequency.value = 2200;
    dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(comp); AU.echo = c.createGain(); AU.echo.gain.value = 0.5; AU.echo.connect(dl);
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    AU.noise = b;
    AU.next = c.currentTime + 0.1;
    AU.timer = setInterval(musicTick, 30);
  }
  function setSound(on) { save.sound = on; persist(); if (AU.m) AU.m.gain.value = on ? 0.7 : 0; document.querySelectorAll('.sndBtn').forEach((b) => b.textContent = on ? '🔊 เสียง: เปิด' : '🔇 เสียง: ปิด'); }
  function tone(f, dur, type, vol, f2, dest, when) {
    if (!AU.c || !save.sound) return;
    const c = AU.c, t = when || c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || AU.sfx); o.start(t); o.stop(t + dur + 0.02);
    return g;
  }
  function noise(dur, vol, freq, q, f2) {
    if (!AU.c || !save.sound) return;
    const c = AU.c, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = AU.noise; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur); f.Q.value = q || 1;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(AU.sfx); s.start(t, Math.random() * 0.5); s.stop(t + dur);
  }
  let lastShot = 0;
  const sfx = {
    shoot() { const n = performance.now(); if (n - lastShot < 90) return; lastShot = n; tone(1400, 0.05, 'triangle', 0.035, 700); },
    hit() { tone(320, 0.04, 'square', 0.03, 180); },
    pop() { noise(0.25, 0.35, 2400, 1, 300); tone(240, 0.18, 'sine', 0.2, 60); },
    boom() { noise(0.9, 0.7, 1600, 1, 80); tone(110, 0.8, 'sine', 0.5, 30); },
    pickup() { [784, 988, 1318].forEach((f, i) => tone(f, 0.18, 'sine', 0.13, 0, AU.sfx, AU.c && AU.c.currentTime + i * 0.06)); },
    herb() { [659, 880, 1046, 1318].forEach((f, i) => { tone(f, 0.35, 'triangle', 0.12, 0, AU.echo || AU.sfx, AU.c && AU.c.currentTime + i * 0.07); }); },
    hurt() { tone(300, 0.5, 'sawtooth', 0.25, 50); noise(0.5, 0.5, 900, 1, 100); },
    bomb() { noise(1.4, 0.8, 4000, 0.7, 120); tone(80, 1.2, 'sine', 0.5, 30); [523, 659, 784].forEach((f, i) => tone(f, 0.8, 'triangle', 0.08, 0, AU.echo || AU.sfx, AU.c && AU.c.currentTime + i * 0.05)); },
    warn() { for (let i = 0; i < 4; i++) tone(i % 2 ? 440 : 330, 0.32, 'square', 0.07, 0, AU.sfx, AU.c && AU.c.currentTime + i * 0.36); },
    phase() { tone(90, 0.9, 'sawtooth', 0.25, 40); noise(0.7, 0.4, 600, 4, 100); },
    win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'triangle', 0.14, 0, AU.echo || AU.sfx, AU.c && AU.c.currentTime + i * 0.11)); },
    click() { tone(900, 0.06, 'sine', 0.08, 1200); },
    wrong() { tone(220, 0.3, 'square', 0.08, 160); }
  };
  // เพลงประกอบ: เบส + อาร์เปจโจ + กลองเบา ๆ สร้างสด
  const SONGS = [
    { root: 45, scale: [0, 3, 5, 7, 10], bass: [0, 0, 7, 0, 5, 0, 3, 5], tempo: 0.13 },
    { root: 43, scale: [0, 2, 3, 7, 8], bass: [0, 0, 3, 0, 7, 0, 8, 7], tempo: 0.125 },
    { root: 40, scale: [0, 3, 5, 6, 7, 10], bass: [0, 7, 0, 6, 0, 5, 3, 5], tempo: 0.12 },
    { root: 38, scale: [0, 1, 5, 7, 8], bass: [0, 0, 1, 0, 7, 0, 8, 1], tempo: 0.125 },
    { root: 41, scale: [0, 3, 5, 7, 10], bass: [0, 3, 5, 0, 7, 0, 10, 7], tempo: 0.115 }
  ];
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function musicTick() {
    if (!AU.c || !save.sound) return;
    const c = AU.c, playing = G.state === 'play' || G.state === 'title' || G.state === 'story';
    while (AU.next < c.currentTime + 0.12) {
      const s = SONGS[AU.song % SONGS.length], t = AU.next, k = AU.step;
      const tempo = AU.boss ? s.tempo * 0.85 : s.tempo;
      if (playing) {
        const calm = G.state !== 'play';
        if (k % 2 === 0) { const n = s.root + s.bass[(k >> 1) % 8] - 12; const g = tone(mtof(n), tempo * 1.8, 'sawtooth', calm ? 0.05 : 0.09, 0, AU.mus, t); }
        if (!calm || k % 4 === 0) {
          const deg = s.scale[(k * 3 + (k >> 3)) % s.scale.length] + ((k >> 2) % 2 ? 12 : 24);
          tone(mtof(s.root + deg), tempo * 1.6, 'triangle', calm ? 0.035 : 0.05, 0, AU.echo || AU.mus, t);
        }
        if (!calm) {
          if (k % 8 === 0 || (AU.boss && k % 8 === 6)) { // กลองใหญ่
            const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.2);
            g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); o.connect(g); g.connect(AU.mus); o.start(t); o.stop(t + 0.3);
          }
          if (k % 4 === 2) { const sr = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); sr.buffer = AU.noise; f.type = 'highpass'; f.frequency.value = 6000; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.06); sr.connect(f); f.connect(g); g.connect(AU.mus); sr.start(t); sr.stop(t + 0.07); }
          if (k % 16 === 8) { const sr = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); sr.buffer = AU.noise; f.type = 'bandpass'; f.frequency.value = 1800; g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); sr.connect(f); f.connect(g); g.connect(AU.mus); sr.start(t); sr.stop(t + 0.2); }
        }
      }
      AU.next += tempo; AU.step++;
    }
  }

  // ---------- สถานะเกม ----------
  const G = { state: 'title', stage: 0, loop: 0, t: 0, score: 0, shake: 0, flash: 0, flashCol: '#fff', bossOn: false, stageT: 0, waveT: 2, herbT: 9, kills: 0, queue: [], banner: null, clearT: -1, god: false, bgT: 0 };
  let P = null;
  const E = [], PB = [], EB = [], FX = [], IT = [], TXT = [];
  let boss = null;
  const diff = () => 1 + G.stage * 0.1 + G.loop * 0.35;

  function newPlayer() {
    return { x: W / 2, y: H - 90, tx: W / 2, ty: H - 90, r: 3.5, lives: 3, bombs: 2, power: 1, fireT: 0, inv: 2, bank: 0,
      fx: { fa: 0, khamin: 0, khing: 0, krachai: 0, plai: 0 }, homT: 0, dead: 0, trail: [] };
  }

  // ---------- ศัตรู ----------
  const KIND = {
    virus: { spr: 'virus', r: 11, hp: 3, score: 100, fire: 'aim1', rate: 2.8, spin: 0.7 },
    virus2: { spr: 'virus2', r: 9, hp: 2, score: 80, spin: -1 },
    bigvirus: { spr: 'bigvirus', r: 19, hp: 24, score: 600, fire: 'aim3', rate: 1.5, spin: 0.3, big: 1 },
    bacteria: { spr: 'bacteria', r: 10, hp: 4, score: 150, fire: 'aim1', rate: 3.2, orient: 1 },
    bigbact: { spr: 'bigbact', r: 17, hp: 28, score: 700, fire: 'ring', rate: 1.9, big: 1, orient: 1 },
    bubble: { spr: 'bubble', r: 13, hp: 3, score: 120, split: 1 },
    bubbleS: { spr: 'bubbleS', r: 7, hp: 1, score: 50 },
    mosquito: { spr: 'mosquito', r: 10, hp: 2, score: 130, wings: 1, fire: 'aim1', rate: 3.6 },
    nest: { spr: 'jar', r: 16, hp: 26, score: 700, spawn: 'mosquito', rate: 2.4, big: 1 },
    pm: { spr: 'pm', r: 7, hp: 1, score: 60, spin: 2 },
    smog: { spr: 'smog', r: 21, hp: 30, score: 800, fire: 'spray', rate: 1.3, big: 1 },
    superbug: { spr: 'superbug', r: 14, hp: 9, score: 300, fire: 'pair', rate: 2.2, spin: 0.9 }
  };
  function addEnemy(kind, x, y, mv) {
    const k = KIND[kind], d = diff();
    const e = { kind, k, x, y, r: k.r, hp: Math.ceil(k.hp * (1 + (d - 1) * 0.6)), max: 0, t: 0, rot: 0, flash: 0, fireT: rand(0.6, 1.6) * k.rate / d, mv: mv || { m: 'down', vy: 70 }, vx: 0, vy: 0, seed: Math.random() * 10 };
    e.max = e.hp;
    E.push(e); return e;
  }
  function moveEnemy(e, dt) {
    const m = e.mv, t = e.t; let px = e.x, py = e.y;
    switch (m.m) {
      case 'down': e.y += m.vy * dt; e.x += Math.sin(t * (m.f || 1.4) + e.seed) * (m.a || 20) * dt; break;
      case 'path': e.x = m.x0 + m.dir * t * m.sp; e.y = m.y0 + t * m.vy + Math.sin(t * 2.2) * 26; break;
      case 'sine': e.y += m.vy * dt; e.x = m.x0 + Math.sin(t * 2 + m.ph) * m.a; break;
      case 'stop': if (t < m.hold) { e.y += (m.ty - e.y) * Math.min(1, dt * 1.6); e.x += Math.sin(t * .8 + e.seed) * 18 * dt; } else e.y += 60 * dt; break;
      case 'zig': { e.y += m.vy * dt; const dir = Math.sign(P.x - e.x) || 1; e.vx += dir * 260 * dt; e.vx = clamp(e.vx, -130, 130); e.x += e.vx * dt + Math.sin(t * 9) * 40 * dt; break; }
      case 'swarm': e.y += m.vy * dt; e.x += Math.sin(t * 3 + e.seed) * 50 * dt; break;
      case 'fling': e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 30 * dt; break;
    }
    e.dx = e.x - px; e.dy = e.y - py;
  }

  // ---------- คลื่นศัตรู ----------
  function smallPool() { const st = D.stages[G.stage]; const p = st.pool.filter((k) => !KIND[k].big); return p.length ? p : ['virus']; }
  function bigPool() { const st = D.stages[G.stage]; const p = st.pool.filter((k) => KIND[k].big); return p.length ? p : ['bigvirus']; }
  const later = (dt, fn) => G.queue.push({ t: dt, fn });
  function spawnWave(type) {
    const d = diff(), sp = (55 + G.stage * 6) * (0.9 + d * 0.15);
    const kind = pick(smallPool());
    switch (type) {
      case 'line': { const n = 5, gap = W / (n + 1); for (let i = 0; i < n; i++) addEnemy(kind, gap * (i + 1), -20 - (i % 2) * 18, { m: 'down', vy: sp }); break; }
      case 'vee': { const cx = rand(90, W - 90); for (let i = 0; i < 7; i++) { const o = i - 3; addEnemy(kind, cx + o * 26, -20 - Math.abs(o) * 22, { m: 'down', vy: sp * 1.05, a: 8 }); } break; }
      case 'side': { const dir = Math.random() < .5 ? 1 : -1, y0 = rand(30, 140); for (let i = 0; i < 6; i++) later(i * 0.28, () => addEnemy(kind, dir > 0 ? -20 : W + 20, y0, { m: 'path', x0: dir > 0 ? -20 : W + 20, y0, dir, sp: 120 + G.stage * 8, vy: 34 })); break; }
      case 'column': { const x0 = rand(60, W - 60), ph = Math.random() * 6; for (let i = 0; i < 6; i++) later(i * 0.32, () => addEnemy(kind, x0, -20, { m: 'sine', x0, a: 50, ph, vy: sp * 1.1 })); break; }
      case 'swarm': { const n = kind === 'pm' ? 12 : 8; for (let i = 0; i < n; i++) later(i * 0.15, () => addEnemy(kind, rand(20, W - 20), -16, kind === 'mosquito' ? { m: 'zig', vy: sp * 1.2 } : { m: 'swarm', vy: sp * rand(1.1, 1.6) })); break; }
      case 'turret': { const n = G.stage >= 2 && Math.random() < .5 ? 2 : 1; for (let i = 0; i < n; i++) { const k = pick(bigPool()); addEnemy(k, n === 1 ? rand(80, W - 80) : (i ? W * .72 : W * .28), -30, { m: 'stop', ty: rand(90, 170), hold: 7 }); } break; }
    }
  }

  // ---------- กระสุนศัตรู ----------
  function eShot(x, y, ang, spd, spr, r) { EB.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, spr: spr || 'eRed', r: r || 3, ang, t: 0 }); }
  const aimAt = (x, y) => Math.atan2(P.y - y, P.x - x);
  function enemyFire(e) {
    const d = diff(), s = (120 + G.stage * 10) * (0.85 + d * 0.15), a = aimAt(e.x, e.y);
    switch (e.k.fire) {
      case 'aim1': eShot(e.x, e.y + 6, a, s); break;
      case 'aim3': for (let i = -1; i <= 1; i++) eShot(e.x, e.y + 10, a + i * 0.22, s); break;
      case 'pair': for (const o of [-6, 6]) eShot(e.x + o, e.y + 6, a, s * 1.1, 'oViolet', 3.5); break;
      case 'ring': { const n = 10 + G.stage * 2, off = Math.random(); for (let i = 0; i < n; i++) eShot(e.x, e.y, off + i / n * TAU, s * .8, 'oGreen', 3.5); break; }
      case 'spray': for (let i = 0; i < 5; i++) eShot(e.x + rand(-14, 14), e.y + 10, Math.PI / 2 + rand(-.5, .5), s * rand(.7, 1), 'oGray', 4); break;
    }
  }

  // ---------- บอส ----------
  const BOSS = {
    virus: { hp: 360, r: 42, phases: [['fan5', 'ringA', 'aimBurst'], ['spiral', 'fan7', 'minions'], ['spiral2', 'ringB', 'fan7', 'aimBurst']] },
    gas: { hp: 460, r: 44, phases: [['ringA', 'bubbles', 'fan5'], ['wave', 'minions', 'ringB'], ['spiral2', 'bubbles', 'ringB', 'wave']] },
    mosquito: { hp: 540, r: 38, phases: [['aimBurst', 'fan7', 'minions'], ['dash', 'spiral', 'fan7'], ['dash', 'spiral2', 'minions', 'aimBurst']] },
    smog: { hp: 620, r: 48, phases: [['rain', 'ringA', 'fan5'], ['rain', 'spiral', 'minions'], ['rain2', 'spiral2', 'ringB']] },
    king: { hp: 1000, r: 46, phases: [['fan7', 'ringA', 'minions', 'aimBurst'], ['spiral', 'ringB', 'wave', 'minions'], ['spiral2', 'rain2', 'fan7', 'ringB', 'dash']] }
  };
  const PAT = {
    fan5: { int: .75, f(b, k, s) { const a = aimAt(b.x, b.y); for (let i = -2; i <= 2; i++) eShot(b.x, b.y + 20, a + i * .2, s, 'eRed'); } },
    fan7: { int: .62, f(b, k, s) { const a = aimAt(b.x, b.y); for (let i = -3; i <= 3; i++) eShot(b.x, b.y + 20, a + i * .16, s * 1.05, 'ePink'); } },
    ringA: { int: .9, f(b, k, s) { const n = 16; for (let i = 0; i < n; i++) eShot(b.x, b.y, k * .17 + i / n * TAU, s * .8, 'oRed', 3.5); } },
    ringB: { int: .55, f(b, k, s) { const n = 20; for (let i = 0; i < n; i++) eShot(b.x, b.y, (k % 2) * (TAU / n / 2) + i / n * TAU, s * .85, 'oViolet', 3.5); } },
    spiral: { int: .085, f(b, k, s) { for (let j = 0; j < 2; j++) eShot(b.x, b.y, k * .23 + j * Math.PI, s * .85, 'eAmber'); } },
    spiral2: { int: .075, f(b, k, s) { for (let j = 0; j < 3; j++) eShot(b.x, b.y, -k * .19 + j * TAU / 3, s * .9, 'ePink'); } },
    aimBurst: { int: .09, f(b, k, s) { if (k % 8 < 5) eShot(b.x, b.y + 22, aimAt(b.x, b.y) + rand(-.05, .05), s * 1.55, 'eRed'); } },
    wave: { int: .13, f(b, k, s) { const o = Math.sin(k * .3) * .9; eShot(b.x, b.y + 16, Math.PI / 2 + o, s * .9, 'oGreen', 3.5); eShot(b.x, b.y + 16, Math.PI / 2 - o, s * .9, 'oGreen', 3.5); } },
    rain: { int: .14, f(b, k, s) { eShot(rand(10, W - 10), -6, Math.PI / 2 + rand(-.15, .15), s * rand(.6, .9), 'oGray', 4); } },
    rain2: { int: .09, f(b, k, s) { eShot(rand(10, W - 10), -6, Math.PI / 2 + rand(-.2, .2), s * rand(.7, 1), 'oGray', 4); } },
    bubbles: { int: .5, f(b, k, s) { for (let i = 0; i < 2; i++) { const e = addEnemy('bubbleS', b.x + rand(-30, 30), b.y + 30, { m: 'fling' }); e.vx = rand(-90, 90); e.vy = rand(30, 80); } } },
    minions: { int: 1.1, f(b, k) { const kind = b.type === 'mosquito' ? 'mosquito' : b.type === 'gas' ? 'bubble' : b.type === 'smog' ? 'pm' : b.type === 'king' ? 'superbug' : 'virus'; for (const o of [-1, 1]) addEnemy(kind, b.x + o * 40, b.y + 10, kind === 'mosquito' ? { m: 'zig', vy: 90 } : { m: 'down', vy: 85, a: 40 }); } },
    dash: { int: .45, f(b, k, s) { b.dash = 1.2; for (let i = 0; i < 9; i++) eShot(b.x, b.y, i / 9 * TAU + k, s * .7, 'eAmber'); } }
  };
  function spawnBoss() {
    const st = D.stages[G.stage], def = BOSS[st.boss];
    const hp = Math.round(def.hp * (1 + G.loop * .6));
    boss = { type: st.boss, name: st.bossName, def, x: W / 2, y: -90, r: def.r, hp, max: hp, t: 0, phase: 0, pi: 0, patT: 0, k: 0, emitT: 0, gap: 1.2, flash: 0, entering: true, dying: 0, dash: 0, baseY: 120 };
    G.bossOn = true;
    sfx.warn(); AU.boss = true;
    showBanner('⚠ คำเตือน ⚠', st.bossName, '#ff5a6a');
    $('#bossbar').classList.add('on'); $('#bossName').textContent = st.bossName;
  }
  function updateBoss(dt) {
    const b = boss; b.t += dt; b.flash = Math.max(0, b.flash - dt * 4);
    if (b.dying > 0) {
      b.dying -= dt; G.shake = 6;
      if (Math.random() < dt * 22) explode(b.x + rand(-b.r, b.r), b.y + rand(-b.r, b.r), rand(.6, 1.4), '#ffb050');
      if (b.dying <= 0) { explode(b.x, b.y, 3.2, '#ffffff'); sfx.boom(); G.flash = 1; G.flashCol = '#fff6d0'; boss = null; G.bossOn = false; AU.boss = false; $('#bossbar').classList.remove('on'); G.clearT = 2.2; }
      return;
    }
    if (b.entering) { b.y += (b.baseY - b.y) * Math.min(1, dt * 1.2); if (b.y > b.baseY - 4) { b.entering = false; b.patT = 0; } return; }
    // เคลื่อนไหว
    if (b.dash > 0) { b.dash -= dt; b.y += (P.y - 120 - b.y) * dt * 1.4; b.x += (P.x - b.x) * dt * 1.6; }
    else { b.x += (W / 2 + Math.sin(b.t * .55) * W * .27 - b.x) * Math.min(1, dt * 2); b.y += (b.baseY + Math.sin(b.t * 1.1) * 16 - b.y) * Math.min(1, dt * 2); }
    // เปลี่ยนเฟสตามพลังชีวิต
    const ph = b.hp > b.max * .66 ? 0 : b.hp > b.max * .33 ? 1 : 2;
    if (ph !== b.phase) { b.phase = ph; b.pi = 0; b.patT = -1; b.k = 0; sfx.phase(); clearBullets(true); G.flash = .6; G.flashCol = '#ff8090'; G.shake = 10; showBanner('', b.name + (ph === 1 ? ' โกรธจัด!' : ' ร่างสุดท้าย!'), '#ffb0c0', 1.6); }
    const list = b.def.phases[b.phase];
    b.patT += dt;
    if (b.patT < 0) return;
    const pat = PAT[list[b.pi % list.length]];
    const dur = 3.4;
    if (b.patT < dur) {
      b.emitT -= dt;
      const s = (125 + G.stage * 8) * (1 + G.loop * .18);
      while (b.emitT <= 0) { pat.f(b, b.k++, s); b.emitT += pat.int / (1 + G.loop * .12); }
    } else if (b.patT > dur + 0.7) { b.patT = 0; b.pi++; b.emitT = 0; b.k = 0; }
  }
  function hurtBoss(dmg) {
    const b = boss; if (!b || b.entering || b.dying > 0) return;
    G.score += Math.round(Math.min(dmg, b.hp) * 2); b.hp -= dmg; b.flash = 1;
    if (b.hp <= 0) { b.hp = 0; b.dying = 2.2; clearBullets(true); G.score += 10000 * (G.stage + 1); addText(b.x, b.y, '+' + (10000 * (G.stage + 1)).toLocaleString(), '#ffe680', 22); sfx.boom(); }
  }

  // ---------- เอฟเฟกต์ ----------
  function explode(x, y, size, col) {
    size = size || 1;
    for (let i = 0; i < 10 * size; i++) { const a = rand(0, TAU), s = rand(20, 120) * size; FX.push({ t: 'fire', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(.35, .7), age: 0, r: rand(5, 11) * size }); }
    for (let i = 0; i < 6 * size; i++) { const a = rand(0, TAU), s = rand(10, 50) * size; FX.push({ t: 'smoke', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, life: rand(.7, 1.3), age: 0, r: rand(6, 12) * size }); }
    for (let i = 0; i < 12 * size; i++) { const a = rand(0, TAU), s = rand(120, 320) * Math.sqrt(size); FX.push({ t: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(.25, .55), age: 0, col }); }
    FX.push({ t: 'ring', x, y, life: .45, age: 0, r: 30 * size, col: col || '#ffd080' });
    FX.push({ t: 'flash', x, y, life: .18, age: 0, r: 40 * size });
  }
  function puff(x, y, col, n) { for (let i = 0; i < (n || 6); i++) { const a = rand(0, TAU), s = rand(40, 140); FX.push({ t: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(.15, .35), age: 0, col }); } }
  function addText(x, y, s, col, size) { TXT.push({ x, y, s, col: col || '#fff', size: size || 12, age: 0, life: 1 }); }
  function clearBullets(toGold) {
    for (const b of EB) if (toGold && Math.random() < .5) IT.push({ type: 'gold', x: b.x, y: b.y, vx: rand(-30, 30), vy: rand(-40, 0), t: 0 });
    EB.length = 0;
  }
  let bannerEl = null, bannerT = 0;
  function showBanner(top, main, col, dur) {
    const el = $('#banner'); el.innerHTML = (top ? `<small>${top}</small>` : '') + `<b>${main}</b>`; el.style.setProperty('--c', col || '#6fe8ff');
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); bannerT = dur || 2.6;
  }

  // ---------- ไอเท็ม ----------
  function dropHerb(x, y, id) {
    const st = D.stages[G.stage];
    IT.push({ type: 'herb', id: id || pick(st.herbs), x, y, vx: 0, vy: 45, t: 0 });
  }
  let toastT = 0;
  function collectHerb(id) {
    const h = HERB[id]; sfx.herb();
    const first = !save.herbs[id]; save.herbs[id] = (save.herbs[id] || 0) + 1; persist();
    switch (id) {
      case 'fa': P.fx.fa = 10; break;
      case 'khamin': P.fx.khamin = 10; break;
      case 'khing': P.fx.khing = 10; break;
      case 'krachai': P.fx.krachai = 8; break;
      case 'plai': P.fx.plai = 12; break;
      case 'aloe': if (P.lives < 5) P.lives++; else G.score += 3000; break;
      case 'takrai': if (P.bombs < 5) P.bombs++; else G.score += 3000; break;
    }
    G.score += 500;
    const el = $('#toast');
    el.innerHTML = `<canvas class="ti"></canvas><div><b style="color:${h.glow}">${h.name}</b> <span class="pw">${h.power}</span><p>${h.short}${first ? ' · <em>บันทึกลงสมุดสมุนไพรแล้ว</em>' : ''}</p></div>`;
    const ti = el.querySelector('.ti'); ti.width = 64; ti.height = 64; ti.getContext('2d').drawImage(SPR.herb[id], 0, 0, 64, 64);
    el.classList.add('on'); toastT = 3.6;
    track('herb_collect', { herb: id });
  }

  // ---------- ผู้เล่น ----------
  function playerFire(dt) {
    P.fireT -= dt;
    const rate = P.fx.khing > 0 ? 0.065 : 0.11;
    if (P.fireT <= 0) {
      P.fireT += rate;
      const x = P.x, y = P.y - 18, v = -620, pw = P.power;
      const shot = (ox, ang, dmg) => PB.push({ x: x + ox, y, vx: Math.sin(ang) * -v, vy: Math.cos(ang) * v, dmg: dmg || 1, spr: 'leaf', ang });
      shot(-5, 0); shot(5, 0);
      if (pw >= 2) { shot(-11, -.08); shot(11, .08); }
      if (pw >= 3) shot(0, 0, 1.4);
      if (pw >= 4) { shot(-14, -.18); shot(14, .18); }
      if (pw >= 5) { shot(-16, -.3); shot(16, .3); }
      if (P.fx.fa > 0) for (const a of [-.55, -.35, .35, .55]) shot(0, a);
      sfx.shoot();
    }
    if (P.fx.khamin > 0) {
      P.homT -= dt;
      if (P.homT <= 0) { P.homT = 0.32; for (const s of [-1, 1]) PB.push({ x: P.x + s * 16, y: P.y, vx: s * 160, vy: -120, dmg: 2.2, spr: 'gold', home: 1, t: 0 }); }
    }
  }
  function hurtPlayer() {
    if (P.inv > 0 || P.dead > 0 || G.god) return;
    if (P.fx.plai > 0) { P.fx.plai = Math.max(0, P.fx.plai - 4); P.inv = 0.6; puff(P.x, P.y, '#fff0a0', 14); sfx.hit(); return; }
    P.lives--; sfx.hurt(); explode(P.x, P.y, 1.6, '#80ffb0'); G.shake = 12; G.flash = .5; G.flashCol = '#ff4050';
    try { navigator.vibrate && navigator.vibrate(120); } catch (e) {}
    P.power = Math.max(1, P.power - 1); clearBullets(false);
    if (P.lives <= 0) { P.dead = 1.6; return; }
    P.inv = 2.6; P.x = W / 2; P.y = H - 80; P.tx = P.x; P.ty = P.y;
  }
  function useBomb() {
    if (G.state !== 'play' || P.bombs <= 0 || P.dead > 0) return;
    P.bombs--; sfx.bomb(); G.flash = .9; G.flashCol = '#b8ff9a'; G.shake = 14; P.inv = Math.max(P.inv, 2);
    clearBullets(true);
    FX.push({ t: 'bomb', x: P.x, y: P.y, life: 1.2, age: 0 });
    for (const e of E) { e.hp -= 30; e.flash = 1; }
    if (boss) hurtBoss(boss.max * 0.06);
    track('bomb_use', { level: G.stage + 1 });
  }

  // ---------- ตัวควบคุม ----------
  const keys = {};
  let drag = null;
  addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (G.state === 'play' && (e.key === ' ' || e.key.toLowerCase() === 'x' || e.key.toLowerCase() === 'b')) { useBomb(); e.preventDefault(); }
    if (e.key === 'Escape' || e.key.toLowerCase() === 'p') { if (G.state === 'play') pause(); else if (G.state === 'pause') resume(); }
  });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  function toGame(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / S, y: (e.clientY - r.top) / S }; }
  cv.addEventListener('pointerdown', (e) => {
    auInit();
    if (G.state !== 'play') return;
    const p = toGame(e);
    drag = { id: e.pointerId, sx: p.x, sy: p.y, px: P.tx, py: P.ty, mouse: e.pointerType === 'mouse' };
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
  });
  cv.addEventListener('pointermove', (e) => {
    if (G.state !== 'play') return;
    const p = toGame(e);
    if (e.pointerType === 'mouse' && !drag) { P.tx = p.x; P.ty = p.y; return; }
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.mouse) { P.tx = p.x; P.ty = p.y; return; }
    const k = 1.35; P.tx = drag.px + (p.x - drag.sx) * k; P.ty = drag.py + (p.y - drag.sy) * k;
  });
  const endDrag = (e) => { if (drag && drag.id === e.pointerId) drag = null; };
  cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- อัปเดต ----------
  function update(dt) {
    G.t += dt; G.bgT += dt;
    if (G.state !== 'play') return;
    G.stageT += dt;
    // คิวเกิดศัตรูแบบหน่วงเวลา
    for (let i = G.queue.length - 1; i >= 0; i--) { const q = G.queue[i]; q.t -= dt; if (q.t <= 0) { G.queue.splice(i, 1); q.fn(); } }
    const st = D.stages[G.stage];
    const stageLen = 50 + G.stage * 6;
    if (!G.bossOn && G.clearT < 0) {
      if (G.stageT < stageLen) {
        G.waveT -= dt;
        if (G.waveT <= 0) { spawnWave(pick(st.waves)); G.waveT = Math.max(1.3, 2.9 - G.stage * .2 - G.loop * .3) + rand(-.3, .5); }
        G.herbT -= dt;
        if (G.herbT <= 0) { dropHerb(rand(40, W - 40), -16); G.herbT = rand(13, 17); }
      } else if (!E.some((e) => e.y > 0) && G.queue.length === 0) spawnBoss();
    }
    if (boss) updateBoss(dt);
    if (G.clearT >= 0) { G.clearT -= dt; if (G.clearT < 0) stageClear(); }

    // ผู้เล่น
    if (P.dead > 0) { P.dead -= dt; if (P.dead <= 0) gameOver(); }
    else {
      let kx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), ky = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
      if (kx || ky) { const sp = keys.shift ? 150 : 290; P.tx = P.x + kx * sp * dt * 4; P.ty = P.y + ky * sp * dt * 4; if (Math.abs(P.tx - P.x) > sp * dt) P.tx = P.x + Math.sign(kx) * sp * dt; if (Math.abs(P.ty - P.y) > sp * dt) P.ty = P.y + Math.sign(ky) * sp * dt; }
      P.tx = clamp(P.tx, 14, W - 14); P.ty = clamp(P.ty, 60, H - 24);
      const ox = P.x; const f = Math.min(1, dt * 22);
      P.x += (P.tx - P.x) * f; P.y += (P.ty - P.y) * f;
      P.bank += (clamp((P.x - ox) / (dt * 300 + 1e-6), -1, 1) - P.bank) * Math.min(1, dt * 10);
      P.inv = Math.max(0, P.inv - dt);
      for (const k in P.fx) P.fx[k] = Math.max(0, P.fx[k] - dt);
      playerFire(dt);
      // ลำแสงกระชาย
      if (P.fx.krachai > 0) {
        const dps = 48 * dt;
        for (const e of E) if (Math.abs(e.x - P.x) < e.r + 9 && e.y < P.y) { e.hp -= dps; e.flash = .6; if (Math.random() < dt * 20) puff(e.x, e.y + e.r, '#ffc070', 2); }
        if (boss && Math.abs(boss.x - P.x) < boss.r + 9) hurtBoss(dps);
      }
    }

    // กระสุนผู้เล่น
    for (let i = PB.length - 1; i >= 0; i--) {
      const b = PB[i];
      if (b.home) {
        b.t += dt; let tg = null, bd = 1e9;
        if (boss && !boss.entering) { tg = boss; bd = 0; }
        else for (const e of E) { const d = (e.x - b.x) ** 2 + (e.y - b.y) ** 2; if (d < bd && e.y > 0) { bd = d; tg = e; } }
        if (tg) { const a = Math.atan2(tg.y - b.y, tg.x - b.x); b.vx += Math.cos(a) * 1400 * dt; b.vy += Math.sin(a) * 1400 * dt; }
        else b.vy -= 600 * dt;
        const sp = Math.hypot(b.vx, b.vy), mx = 380; if (sp > mx) { b.vx *= mx / sp; b.vy *= mx / sp; }
        if (b.t > 2.4) { PB.splice(i, 1); continue; }
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < -20 || b.x < -20 || b.x > W + 20 || b.y > H + 20) { PB.splice(i, 1); continue; }
      let hit = false;
      if (boss && !boss.entering && boss.dying <= 0 && (b.x - boss.x) ** 2 + (b.y - boss.y) ** 2 < (boss.r + 3) ** 2) { hurtBoss(b.dmg); hit = true; }
      else for (const e of E) { if ((b.x - e.x) ** 2 + (b.y - e.y) ** 2 < (e.r + 3) ** 2) { e.hp -= b.dmg; e.flash = 1; hit = true; break; } }
      if (hit) { if (Math.random() < .35) puff(b.x, b.y, b.spr === 'gold' ? '#ffd060' : '#b0ffb0', 2); PB.splice(i, 1); }
    }

    // ศัตรู
    for (let i = E.length - 1; i >= 0; i--) {
      const e = E[i]; e.t += dt; e.flash = Math.max(0, e.flash - dt * 6);
      moveEnemy(e, dt);
      e.rot += (e.k.spin || 0) * dt;
      if (e.hp <= 0) { killEnemy(e); E.splice(i, 1); continue; }
      if (e.y > H + 40 || (e.t > 2 && (e.x < -50 || e.x > W + 50)) || (e.mv.m === 'stop' && e.y < -60 && e.t > 3)) { E.splice(i, 1); continue; }
      if ((e.k.fire || e.k.spawn) && e.y > 10 && e.y < H * .72 && P.dead <= 0) {
        e.fireT -= dt;
        if (e.fireT <= 0) {
          e.fireT = e.k.rate / diff() * rand(.8, 1.2);
          if (e.k.spawn) addEnemy(e.k.spawn, e.x, e.y + 10, { m: 'zig', vy: 80 }); else enemyFire(e);
        }
      }
      if (P.dead <= 0 && (e.x - P.x) ** 2 + (e.y - P.y) ** 2 < (e.r + 7) ** 2) { if (P.inv <= 0) { hurtPlayer(); e.hp -= 10; } }
    }

    // กระสุนศัตรู
    for (let i = EB.length - 1; i >= 0; i--) {
      const b = EB[i]; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y > H + 20 || b.y < -40 || b.x < -20 || b.x > W + 20) { EB.splice(i, 1); continue; }
      if (P.dead <= 0) {
        const d2 = (b.x - P.x) ** 2 + (b.y - P.y) ** 2;
        if (P.fx.plai > 0 && d2 < 22 * 22) { puff(b.x, b.y, '#fff0a0', 3); EB.splice(i, 1); continue; }
        if (d2 < (b.r + P.r) ** 2) { EB.splice(i, 1); hurtPlayer(); break; }
      }
    }

    // ไอเท็ม
    for (let i = IT.length - 1; i >= 0; i--) {
      const it = IT[i]; it.t += dt;
      const dx = P.x - it.x, dy = P.y - it.y, d = Math.hypot(dx, dy);
      if (it.type === 'gold') { if (it.t > .4 && P.dead <= 0) { it.vx += dx / d * 1600 * dt; it.vy += dy / d * 1600 * dt; it.vx *= .94; it.vy *= .94; } }
      else if (d < 70 && P.dead <= 0) { it.vx += dx / d * 900 * dt; it.vy += dy / d * 900 * dt; }
      else { it.vx *= .96; it.vy += (45 - it.vy) * dt * 2; it.x += Math.sin(it.t * 2) * 20 * dt; }
      it.x += it.vx * dt; it.y += it.vy * dt;
      if (P.dead <= 0 && d < 22) {
        if (it.type === 'gold') { G.score += 20; }
        else if (it.type === 'power') { if (P.power < 5) { P.power++; addText(P.x, P.y - 30, 'พลังใบไม้ ' + P.power, '#9dffb0'); } else { G.score += 1000; addText(P.x, P.y - 30, '+1000', '#9dffb0'); } sfx.pickup(); }
        else collectHerb(it.id);
        IT.splice(i, 1); continue;
      }
      if (it.y > H + 30) IT.splice(i, 1);
    }

    // เอฟเฟกต์
    for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i]; f.age += dt; if (f.age >= f.life) { FX.splice(i, 1); continue; } if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 1 - dt * 3; f.vy *= 1 - dt * 3; } }
    for (let i = TXT.length - 1; i >= 0; i--) { const t = TXT[i]; t.age += dt; t.y -= 26 * dt; if (t.age > t.life) TXT.splice(i, 1); }
    G.shake = Math.max(0, G.shake - dt * 30); G.flash = Math.max(0, G.flash - dt * 2.2);
    if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('#banner').classList.remove('on'); }
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('#toast').classList.remove('on'); }
  }
  function killEnemy(e) {
    G.kills++; G.score += e.k.score;
    const big = e.k.big;
    explode(e.x, e.y, big ? 1.5 : .7, e.kind === 'pm' || e.kind === 'smog' ? '#ffa050' : '#b8ffa0');
    big ? sfx.boom() : sfx.pop();
    if (big) { G.shake = Math.max(G.shake, 6); if (Math.random() < .6) dropHerb(e.x, e.y); else IT.push({ type: 'power', x: e.x, y: e.y, vx: 0, vy: 40, t: 0 }); }
    else if (G.kills % 14 === 0) IT.push({ type: 'power', x: e.x, y: e.y, vx: 0, vy: 40, t: 0 });
    if (e.k.split) for (const s of [-1, 1]) { const n = addEnemy('bubbleS', e.x + s * 6, e.y, { m: 'fling' }); n.vx = s * rand(60, 110); n.vy = rand(-30, 20); }
    if (big) addText(e.x, e.y, '+' + e.k.score, '#ffe08a', 14);
  }

  // ---------- วาด ----------
  let bgSky = null, vig = null;
  const stars = [];
  for (let L = 0; L < 3; L++) for (let i = 0; i < [70, 40, 18][L]; i++) stars.push({ L, x: Math.random() * W, y: Math.random() * 1200, s: [0.6, 1, 1.6][L] * rand(.7, 1.3), tw: Math.random() * 6 });
  const deco = [], fogs = [];
  function makeSky() {
    const st = D.stages[G.stage];
    bgSky = document.createElement('canvas'); bgSky.width = 8; bgSky.height = 256;
    const g = bgSky.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, st.sky[0]); gr.addColorStop(.55, st.sky[1]); gr.addColorStop(1, st.sky[2]);
    g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
    vig = document.createElement('canvas'); vig.width = 256; vig.height = 256;
    const v = vig.getContext('2d'), vr = v.createRadialGradient(128, 128, 60, 128, 128, 190);
    vr.addColorStop(0, 'rgba(0,0,0,0)'); vr.addColorStop(1, 'rgba(0,0,0,.6)'); v.fillStyle = vr; v.fillRect(0, 0, 256, 256);
  }
  function drawSpr(img, x, y, sc, rot, alpha) {
    const w = img.w * (sc || 1), h = img.h * (sc || 1);
    if (rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); if (alpha !== undefined) ctx.globalAlpha = alpha; ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore(); }
    else { if (alpha !== undefined) ctx.globalAlpha = alpha; ctx.drawImage(img, x - w / 2, y - h / 2, w, h); if (alpha !== undefined) ctx.globalAlpha = 1; }
  }
  function drawBg() {
    if (!bgSky) makeSky();
    const st = G.stage, t = G.bgT;
    ctx.drawImage(bgSky, 0, 0, W, H);
    // หมอกเนบิวลาเป็นก้อน ๆ ลอยลงช้า ๆ
    if (!fogs.length) for (let i = 0; i < 9; i++) fogs.push({ x: rand(-40, W + 40), y: rand(-200, H + 100), sc: rand(1.2, 2.4), v: i % 3, sp: rand(5, 16), a: rand(.5, .9) });
    for (const f of fogs) {
      f.y += f.sp / 60; if (f.y - 100 * f.sc > H) { f.y = -110 * f.sc; f.x = rand(-40, W + 40); }
      drawSpr(SPR.fogs[st][f.v], f.x, f.y, f.sc, 0, f.a);
    }
    ctx.globalAlpha = 1;
    // ดาว
    for (const s of stars) {
      const sp = [8, 20, 46][s.L]; const y = (s.y + t * sp) % (H + 20) - 10;
      const a = .5 + .5 * Math.sin(t * 2 + s.tw);
      ctx.globalAlpha = (s.L === 0 ? .5 : .85) * (.6 + .4 * a);
      if (s.L === 2) drawSpr(SPR.spark, s.x, y, s.s * .9); else { ctx.fillStyle = '#dff4ff'; ctx.fillRect(s.x, y, s.s, s.s); }
    }
    ctx.globalAlpha = 1;
    // ดาวเคราะห์ใหญ่เลื่อนช้า ๆ
    const pl = SPR.planets[st], cyc = H + 380, py = ((t * 7 + 120) % cyc) - 190;
    drawSpr(pl, W * (st % 2 ? .72 : .28), py, 0.62);
    // เถาอินทรีย์และหินลอย
    while (deco.length < 3) deco.push(newDeco(deco.length === 0 ? rand(-200, H) : -300));
    for (let i = deco.length - 1; i >= 0; i--) {
      const d = deco[i]; d.y += d.sp * (1 / 60);
      if (d.type === 'vine') { ctx.globalAlpha = .38; drawSpr(SPR.vines[st], d.x, d.y, d.sc); ctx.globalAlpha = 1; }
      else drawSpr(SPR.rocks[st][d.v], d.x, d.y, d.sc, d.rot += d.rs / 60, .9);
      if (d.y > H + 320) deco.splice(i, 1);
    }
  }
  function newDeco(y) { const vine = Math.random() < .4; return vine ? { type: 'vine', x: rand(40, W - 40), y: y - 100, sp: 34, sc: rand(1.3, 1.7) } : { type: 'rock', x: Math.random() < .5 ? rand(-10, 70) : rand(W - 70, W + 10), y, sp: rand(30, 60), sc: rand(.7, 1.3), v: Math.random() < .5 ? 0 : 1, rot: rand(0, 6), rs: rand(-.3, .3) }; }

  function drawShip(x, y, alpha) {
    if (P.inv > 0 && Math.floor(G.t * 16) % 2 && G.state === 'play') alpha = .35;
    // ไอพ่น
    ctx.globalCompositeOperation = 'lighter';
    const fl = 1 + Math.sin(G.t * 50) * .15 + Math.random() * .1;
    for (const ox of [-10.5, 10.5, 0]) {
      const len = (ox ? 16 : 11) * fl;
      ctx.save(); ctx.translate(x + ox * (1 - Math.abs(P.bank) * .15), y + (ox ? 26 : 27)); ctx.scale(ox ? .55 : .42, len / 16);
      drawSpr(SPR.gOrange, 0, 12, 1, 0, alpha); drawSpr(SPR.gCyan, 0, 4, .5, 0, alpha * .9); ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(x, y); ctx.scale(1 - Math.abs(P.bank) * .18, 1); ctx.globalAlpha = alpha;
    ctx.drawImage(SPR.ship, -SPR.ship.w / 2, -SPR.ship.h / 2 - 2, SPR.ship.w, SPR.ship.h);
    // แสงขอบตามทิศเอียง
    ctx.restore(); ctx.globalAlpha = 1;
    // จุดชน (แกนกลาง)
    if (G.state === 'play') { ctx.globalCompositeOperation = 'lighter'; drawSpr(SPR.gWhite, x, y, .35, 0, .8 + Math.sin(G.t * 10) * .2); ctx.globalCompositeOperation = 'source-over'; }
    // โล่ไพล
    if (P.fx.plai > 0) {
      const a = P.fx.plai < 2 ? (Math.floor(G.t * 10) % 2 ? .3 : .8) : .8;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
      const gr = ctx.createRadialGradient(x, y, 14, x, y, 26); gr.addColorStop(0, 'rgba(255,240,140,0)'); gr.addColorStop(.8, 'rgba(255,230,120,.25)'); gr.addColorStop(1, 'rgba(255,250,200,.7)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 26, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,250,210,.7)'; ctx.lineWidth = 1; for (let i = 0; i < 6; i++) { const a0 = G.t * 2 + i * TAU / 6; ctx.beginPath(); ctx.arc(x, y, 25, a0, a0 + .5); ctx.stroke(); }
      ctx.restore();
    }
  }
  function drawEnemy(e) {
    const img = SPR[e.k.spr];
    const rot = e.rot, va = Math.atan2(e.dy || 1, e.dx || 0);
    const pulse = 1 + Math.sin(e.t * 5 + e.seed) * .04;
    if (e.k.big) { ctx.globalCompositeOperation = 'lighter'; drawSpr(SPR.gOrange, e.x, e.y, e.r / 12, 0, .18 + Math.sin(e.t * 4) * .06); ctx.globalCompositeOperation = 'source-over'; }
    if (e.k.wings) { // ปีกยุงกระพือ
      const fl = Math.abs(Math.sin(e.t * 40));
      for (const s of [-1, 1]) { ctx.save(); ctx.translate(e.x + s * 5, e.y - 1); ctx.rotate(s * (.35 + fl * .4)); ctx.scale(s, .8 + fl * .4); ctx.globalAlpha = .8; ctx.drawImage(SPR.wing, 0, -5, 22, 9); ctx.restore(); }
      ctx.globalAlpha = 1;
    }
    if (e.k.orient) drawSpr(img, e.x, e.y, pulse * .8, va);
    else if (e.k.wings) drawSpr(img, e.x, e.y, .75, va + Math.PI / 2);
    else if (e.kind === 'nest') drawSpr(img, e.x, e.y, 1, Math.sin(e.t * 2) * .12);
    else drawSpr(img, e.x, e.y, pulse, rot);
    if (e.flash > 0) { ctx.globalCompositeOperation = 'lighter'; drawSpr(SPR.gWhite, e.x, e.y, e.r / 10, 0, e.flash * .6); ctx.globalCompositeOperation = 'source-over'; }
    if (e.k.big && e.hp < e.max) { const w = e.r * 2; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(e.x - w / 2, e.y - e.r - 9, w, 3); ctx.fillStyle = '#ff6a7a'; ctx.fillRect(e.x - w / 2, e.y - e.r - 9, w * Math.max(0, e.hp / e.max), 3); }
  }
  function crown(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const gr = ctx.createLinearGradient(0, -12, 0, 6); gr.addColorStop(0, '#fff6c0'); gr.addColorStop(.5, '#e8b030'); gr.addColorStop(1, '#7a4a08');
    ctx.fillStyle = gr; ctx.strokeStyle = '#3a2000'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(-14, 6); ctx.lineTo(-16, -8); ctx.lineTo(-8, -2); ctx.lineTo(0, -13); ctx.lineTo(8, -2); ctx.lineTo(16, -8); ctx.lineTo(14, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const [cx, cy, c] of [[0, -1, '#ff3050'], [-9, 2, '#40e0ff'], [9, 2, '#40e0ff']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, 2, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function drawBoss() {
    const b = boss, t = b.t, x = b.x, y = b.y;
    ctx.globalCompositeOperation = 'lighter';
    const auraC = { virus: SPR.gOrange, gas: SPR.gGreen, mosquito: SPR.gOrange, smog: SPR.gOrange, king: SPR.gCyan }[b.type];
    drawSpr(auraC, x, y, b.r / 9, 0, .28 + Math.sin(t * 3) * .08);
    ctx.globalCompositeOperation = 'source-over';
    switch (b.type) {
      case 'virus': drawSpr(SPR.bigvirus, x, y, 2.2 + Math.sin(t * 3) * .05, t * .25); crown(x, y - 46, 1.4); break;
      case 'gas': {
        for (let i = 0; i < 6; i++) { const a = t * .8 + i * TAU / 6; drawSpr(SPR.bubbleS, x + Math.cos(a) * 58, y + Math.sin(a) * 30, 1.1); }
        drawSpr(SPR.bubble, x, y, 3.4 + Math.sin(t * 2.4) * .12, Math.sin(t) * .1); crown(x, y - 50, 1.5); break;
      }
      case 'mosquito': {
        const fl = Math.abs(Math.sin(t * 34));
        for (const s of [-1, 1]) { ctx.save(); ctx.translate(x + s * 14, y - 4); ctx.rotate(s * (.3 + fl * .45)); ctx.scale(s * 3, 3 * (.8 + fl * .4)); ctx.globalAlpha = .75; ctx.drawImage(SPR.wing, 0, -5, 22, 9); ctx.restore(); }
        ctx.globalAlpha = 1; drawSpr(SPR.mqueen, x, y, .95, Math.PI); crown(x, y + 36, 1.2); break;
      }
      case 'smog': {
        ctx.globalAlpha = .7; for (let i = 0; i < 7; i++) { const a = t * .5 + i * TAU / 7; drawSpr(SPR.smoke, x + Math.cos(a) * 54, y + Math.sin(a) * 28, 2.2); }
        ctx.globalAlpha = 1; drawSpr(SPR.smog, x, y, 2.2 + Math.sin(t * 2) * .06); break;
      }
      case 'king': {
        ctx.globalAlpha = .55; for (let i = 0; i < 8; i++) { const a = -t * .4 + i * TAU / 8; drawSpr(SPR.smoke, x + Math.cos(a) * 60, y + Math.sin(a) * 40, 2.6); } ctx.globalAlpha = 1;
        const gr = ctx.createRadialGradient(x - 14, y - 16, 4, x, y, 44); gr.addColorStop(0, '#c8b8ff'); gr.addColorStop(.35, '#5a46a0'); gr.addColorStop(.8, '#1a1030'); gr.addColorStop(1, '#05030a');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 42, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(200,180,255,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 42, 3.4, 5.4); ctx.stroke();
        // ดวงตาเดียวกลาง
        const eg = ctx.createRadialGradient(x, y, 0, x, y, 16); eg.addColorStop(0, '#ffffff'); eg.addColorStop(.3, '#ff6aff'); eg.addColorStop(1, 'rgba(120,0,160,0)');
        ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(x, y, 18, 11, 0, 0, TAU); ctx.fill();
        const a = aimAt(x, y); ctx.fillStyle = '#12001a'; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 6, y + Math.sin(a) * 4, 3, 8, 0, 0, TAU); ctx.fill();
        for (let i = 0; i < 4; i++) { const a2 = t * 1.2 + i * TAU / 4; drawSpr(SPR.superbug, x + Math.cos(a2) * 66, y + Math.sin(a2) * 40, .9, a2); }
        crown(x, y - 46, 1.7); break;
      }
    }
    if (b.flash > 0) { ctx.globalCompositeOperation = 'lighter'; drawSpr(SPR.gWhite, x, y, b.r / 8, 0, b.flash * .35); ctx.globalCompositeOperation = 'source-over'; }
  }
  function drawFX() {
    for (const f of FX) {
      const k = f.age / f.life;
      switch (f.t) {
        case 'smoke': drawSpr(SPR.smoke, f.x, f.y, f.r / 14 * (1 + k * 1.5), 0, (1 - k) * .55); break;
      }
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const f of FX) {
      const k = f.age / f.life;
      switch (f.t) {
        case 'fire': drawSpr(SPR.fire, f.x, f.y, f.r / 16 * (1 + k), 0, (1 - k) * .9); break;
        case 'spark': { ctx.strokeStyle = f.col || '#ffe0a0'; ctx.globalAlpha = 1 - k; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * .04, f.y - f.vy * .04); ctx.stroke(); ctx.globalAlpha = 1; break; }
        case 'ring': ctx.strokeStyle = f.col; ctx.globalAlpha = (1 - k) * .8; ctx.lineWidth = 3 * (1 - k) + .5; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (.3 + k), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; break;
        case 'flash': drawSpr(SPR.gWhite, f.x, f.y, f.r / 16, 0, 1 - k); break;
        case 'bomb': {
          const r = 40 + k * 520;
          const gr = ctx.createRadialGradient(f.x, f.y, r * .6, f.x, f.y, r); gr.addColorStop(0, 'rgba(160,255,140,0)'); gr.addColorStop(.85, `rgba(190,255,150,${.5 * (1 - k)})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill();
          for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + k * 2; drawSpr(SPR.gGreen, f.x + Math.cos(a) * r * .9, f.y + Math.sin(a) * r * .9, 1.4, 0, 1 - k); }
          break;
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  function draw() {
    ctx.setTransform(S * DPR, 0, 0, S * DPR, 0, 0);
    ctx.save();
    if (G.shake > 0) ctx.translate(rand(-G.shake, G.shake) * .5, rand(-G.shake, G.shake) * .5);
    drawBg();
    // เงาหมอกดำระหว่างบอส
    if (G.bossOn) { ctx.fillStyle = 'rgba(10,0,10,.18)'; ctx.fillRect(0, 0, W, H); }
    for (const it of IT) {
      if (it.type === 'gold') { ctx.globalCompositeOperation = 'lighter'; drawSpr(SPR.gold, it.x, it.y, .9); ctx.globalCompositeOperation = 'source-over'; continue; }
      const img = it.type === 'power' ? SPR.power : SPR.herb[it.id];
      const s = 1 + Math.sin(it.t * 5) * .06;
      ctx.globalCompositeOperation = 'lighter'; drawSpr(SPR.gWhite, it.x, it.y, 1.3, 0, .15 + .1 * Math.sin(it.t * 6)); ctx.globalCompositeOperation = 'source-over';
      drawSpr(img, it.x, it.y, s);
    }
    for (const e of E) drawEnemy(e);
    if (boss) drawBoss();
    // กระสุนผู้เล่น
    ctx.globalCompositeOperation = 'lighter';
    for (const b of PB) drawSpr(SPR[b.spr], b.x, b.y, b.spr === 'gold' ? 1 : .95, b.ang || 0);
    // ลำแสงกระชาย
    if (P && P.fx.krachai > 0 && P.dead <= 0 && G.state !== 'title') {
      const w = 7 + Math.sin(G.t * 40) * 1.5;
      const gr = ctx.createLinearGradient(P.x - w * 2, 0, P.x + w * 2, 0);
      gr.addColorStop(0, 'rgba(255,120,30,0)'); gr.addColorStop(.3, 'rgba(255,140,40,.55)'); gr.addColorStop(.5, 'rgba(255,250,220,1)'); gr.addColorStop(.7, 'rgba(255,140,40,.55)'); gr.addColorStop(1, 'rgba(255,120,30,0)');
      ctx.fillStyle = gr; ctx.fillRect(P.x - w * 2, 0, w * 4, P.y - 22);
      drawSpr(SPR.gOrange, P.x, P.y - 24, 1.1, 0, .9);
    }
    ctx.globalCompositeOperation = 'source-over';
    if (P && P.dead <= 0 && G.state !== 'title' && G.state !== 'story') drawShip(P.x, P.y, 1);
    if ((G.state === 'title' && H > 640) || G.state === 'story') { P = P || newPlayer(); P.x = W / 2 + Math.sin(G.t * .7) * 40; P.y = (G.state === 'title' ? H * .13 + 20 : H * .8) + Math.sin(G.t * 1.3) * 8; P.bank = Math.cos(G.t * .7) * .4; drawShip(P.x, P.y, 1); }
    // กระสุนศัตรู
    ctx.globalCompositeOperation = 'lighter';
    for (const b of EB) drawSpr(SPR[b.spr], b.x, b.y, b.spr[0] === 'o' ? .8 : .85, b.spr[0] === 'e' ? b.ang - Math.PI / 2 : 0);
    ctx.globalCompositeOperation = 'source-over';
    drawFX();
    // ตัวเลขคะแนนลอย
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const t of TXT) { ctx.globalAlpha = 1 - t.age / t.life; ctx.font = `600 ${t.size}px Mitr, sans-serif`; ctx.fillStyle = '#000'; ctx.fillText(t.s, t.x + 1, t.y + 1); ctx.fillStyle = t.col; ctx.fillText(t.s, t.x, t.y); }
    ctx.globalAlpha = 1;
    ctx.restore();
    if (vig) ctx.drawImage(vig, 0, 0, W, H);
    if (G.flash > 0) { ctx.globalAlpha = G.flash * .45; ctx.fillStyle = G.flashCol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }

  // ---------- HUD ----------
  const hud = { score: -1, hi: -1, lives: -1, bombs: -1, power: -1, lv: -1, fx: '' };
  function updateHud() {
    if (!P) return;
    const sc = Math.floor(G.score);
    if (sc !== hud.score) { hud.score = sc; document.querySelectorAll('.hScore').forEach((e) => e.textContent = sc.toLocaleString()); }
    const hi = Math.max(save.hi, sc); if (hi !== hud.hi) { hud.hi = hi; document.querySelectorAll('.hHi').forEach((e) => e.textContent = hi.toLocaleString()); }
    const lv = G.stage + 1 + G.loop * 5; if (lv !== hud.lv) { hud.lv = lv; document.querySelectorAll('.hLv').forEach((e) => e.textContent = lv); }
    if (P.lives !== hud.lives) { hud.lives = P.lives; document.querySelectorAll('.hLives').forEach((e) => e.textContent = '×' + Math.max(0, P.lives)); }
    if (P.bombs !== hud.bombs) { hud.bombs = P.bombs; document.querySelectorAll('.hBombs').forEach((e) => e.textContent = '×' + P.bombs); $('#bombBtn').classList.toggle('empty', P.bombs <= 0); }
    if (P.power !== hud.power) { hud.power = P.power; document.querySelectorAll('.hPow').forEach((e) => e.innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < P.power ? 'on' : ''}"></i>`).join('')); }
    const act = Object.entries(P.fx).filter(([, v]) => v > 0);
    const key = act.map(([k, v]) => k + Math.ceil(v)).join(',');
    if (key !== hud.fx) { hud.fx = key; document.querySelectorAll('.hFx').forEach((el) => el.innerHTML = act.map(([k, v]) => `<span style="--c:${HERB[k].color}">${HERB[k].name} <b>${Math.ceil(v)}</b></span>`).join('')); }
    if (boss) $('#bossFill').style.width = (boss.hp / boss.max * 100) + '%';
  }

  // ---------- หน้าจอ ----------
  function show(id) { document.querySelectorAll('.scr').forEach((s) => s.classList.toggle('on', s.id === id)); document.body.dataset.state = id || 'play'; }
  function startStage(i, fresh) {
    G.stage = i; G.state = 'play'; G.stageT = 0; G.waveT = 2.2; G.herbT = 7; G.bossOn = false; G.clearT = -1; G.queue.length = 0;
    E.length = PB.length = EB.length = IT.length = FX.length = TXT.length = 0; boss = null; deco.length = 0;
    if (fresh || !P) { P = newPlayer(); G.score = fresh === 'keep' ? G.score : 0; }
    P.x = W / 2; P.y = H - 90; P.tx = P.x; P.ty = P.y; P.inv = 2; P.dead = 0;
    bgSky = null; fogs.length = 0; AU.song = i; AU.boss = false;
    $('#bossbar').classList.remove('on');
    show(null);
    const st = D.stages[i];
    showBanner(`ภารกิจที่ ${i + 1 + G.loop * 5} · ${st.disease}`, st.name, '#6fe8ff', 3.2);
    setTimeout(() => { if (G.state === 'play' && G.stageT < 4) { const el = $('#toast'); el.innerHTML = `<div><p>${st.intro}</p></div>`; el.classList.add('on'); toastT = 3.2; } }, 1500);
    track('level_start', { level: i + 1, loop: G.loop });
  }
  function stageClear() {
    G.state = 'clear'; sfx.win();
    const st = D.stages[G.stage];
    save.unlocked = Math.max(save.unlocked, Math.min(5, G.stage + 2));
    save.hi = Math.max(save.hi, Math.floor(G.score)); persist();
    track('level_complete', { level: G.stage + 1, score: Math.floor(G.score) });
    $('#clrTitle').textContent = `ภารกิจที่ ${G.stage + 1 + G.loop * 5} สำเร็จ!`;
    $('#clrSub').textContent = `ปราบ${st.bossName}ได้แล้ว · คะแนน ${Math.floor(G.score).toLocaleString()}`;
    $('#clrFact').innerHTML = `<h4>ความรู้เรื่อง${st.disease}</h4><p>${st.fact}</p>`;
    const q = st.quiz, qb = $('#quiz');
    qb.innerHTML = `<h4>คำถามโบนัส +2,000</h4><p class="q">${q.q}</p>` + q.choices.map((c, i) => `<button data-i="${i}">${c}</button>`).join('') + '<p class="ex"></p>';
    $('#clrNext').style.display = 'none';
    qb.querySelectorAll('button').forEach((btn) => btn.onclick = () => {
      if (qb.dataset.done) return; qb.dataset.done = 1;
      const ok = +btn.dataset.i === q.answer;
      btn.classList.add(ok ? 'ok' : 'no'); qb.querySelector(`[data-i="${q.answer}"]`).classList.add('ok');
      qb.querySelector('.ex').innerHTML = (ok ? '✅ ถูกต้อง! +2,000 · ' : '❌ ยังไม่ถูก · ') + q.explain;
      if (ok) { G.score += 2000; sfx.pickup(); } else sfx.wrong();
      track('quiz_answer', { level: G.stage + 1, correct: ok });
      $('#clrNext').style.display = '';
    });
    delete qb.dataset.done;
    $('#clrNext').textContent = G.stage < 4 ? 'ไปภารกิจต่อไป ›' : 'ไปดูตอนจบ ›';
    show('clear');
  }
  function nextStage() {
    sfx.click();
    if (G.stage < 4) startStage(G.stage + 1, false);
    else ending();
  }
  function ending() {
    G.state = 'ending'; save.hi = Math.max(save.hi, Math.floor(G.score)); save.cleared = (save.cleared || 0) + 1; persist();
    $('#endText').innerHTML = D.ending.map((p) => `<p>${p}</p>`).join('');
    $('#endScore').textContent = Math.floor(G.score).toLocaleString();
    track('game_complete', { score: Math.floor(G.score), loop: G.loop });
    show('ending');
  }
  function gameOver() {
    G.state = 'over'; save.hi = Math.max(save.hi, Math.floor(G.score)); persist();
    $('#ovScore').textContent = Math.floor(G.score).toLocaleString();
    $('#ovHi').textContent = save.hi.toLocaleString();
    const h = pick(D.herbs);
    $('#ovTip').innerHTML = `<b>เกร็ดสมุนไพร: ${h.name}</b><br>${h.fact}<br><small>ข้อควรระวัง: ${h.caution}</small>`;
    track('game_over', { level: G.stage + 1, score: Math.floor(G.score) });
    show('over');
  }
  function pause() { if (G.state !== 'play') return; G.state = 'pause'; show('pause'); }
  function resume() { if (G.state !== 'pause') return; G.state = 'play'; show(null); sfx.click(); }
  function toTitle() { G.state = 'title'; G.stage = 0; G.loop = 0; boss = null; E.length = EB.length = PB.length = IT.length = 0; bgSky = null; fogs.length = 0; AU.boss = false; AU.song = 0; $('#bossbar').classList.remove('on'); $('#hiTitle').textContent = save.hi.toLocaleString(); show('title'); }
  let storyI = 0;
  function story() { G.state = 'story'; storyI = 0; renderStory(); show('story'); }
  function renderStory() { $('#storyText').textContent = D.story[storyI]; $('#storyDots').innerHTML = D.story.map((_, i) => `<i class="${i === storyI ? 'on' : ''}"></i>`).join(''); $('#storyNext').textContent = storyI < D.story.length - 1 ? 'ต่อไป ›' : 'ออกบิน! 🚀'; }
  function renderSelect() {
    $('#stageList').innerHTML = D.stages.map((st, i) => {
      const lock = i + 1 > save.unlocked;
      return `<button class="stg${lock ? ' lock' : ''}" data-s="${i}" ${lock ? 'disabled' : ''}><span class="n">${i + 1}</span><span><b>${st.name}</b><small>${lock ? '🔒 ผ่านด่านก่อนหน้าเพื่อปลดล็อก' : 'โรค: ' + st.disease + ' · บอส: ' + st.bossName}</small></span></button>`;
    }).join('');
    $('#stageList').querySelectorAll('.stg:not(.lock)').forEach((b) => b.onclick = () => { auInit(); sfx.click(); G.loop = 0; startStage(+b.dataset.s, true); });
  }
  function renderBook() {
    $('#bookList').innerHTML = D.herbs.map((h) => {
      const got = save.herbs[h.id];
      return `<div class="hb${got ? '' : ' lock'}" style="--c:${h.color}"><canvas data-h="${h.id}" width="96" height="96"></canvas><div><b>${got ? h.name : '???'}</b><span class="pw">${got ? 'พลังในเกม: ' + h.power : 'เก็บสมุนไพรนี้ในเกมเพื่อเปิดอ่าน'}</span>${got ? `<p>${h.fact}</p><p class="cau">⚠️ ${h.caution}</p>` : ''}</div></div>`;
    }).join('');
    $('#bookList').querySelectorAll('canvas').forEach((c) => { const g = c.getContext('2d'); if (!save.herbs[c.dataset.h]) g.filter = 'grayscale(1) brightness(.4)'; g.drawImage(SPR.herb[c.dataset.h], 0, 0, 96, 96); });
    $('#bookCount').textContent = `${D.herbs.filter((h) => save.herbs[h.id]).length}/${D.herbs.length}`;
  }

  function bindUI() {
    const on = (sel, fn) => document.querySelectorAll(sel).forEach((el) => el.addEventListener('click', (e) => { auInit(); fn(e); }));
    on('#btnPlay', () => { sfx.click(); story(); });
    on('#storyNext', () => { sfx.click(); if (storyI < D.story.length - 1) { storyI++; renderStory(); } else { G.loop = 0; startStage(0, true); } });
    on('#storySkip', () => { sfx.click(); G.loop = 0; startStage(0, true); });
    on('#btnSelect', () => { sfx.click(); renderSelect(); show('select'); });
    on('#btnBook', () => { sfx.click(); renderBook(); show('book'); });
    on('#btnHow', () => { sfx.click(); show('how'); });
    on('.toTitle', () => { sfx.click(); toTitle(); });
    on('#pauseBtn', () => pause());
    on('#btnResume', () => resume());
    on('#btnRetry', () => { sfx.click(); G.score = 0; startStage(G.stage, true); });
    on('#clrNext', () => nextStage());
    on('#btnLoop', () => { sfx.click(); G.loop++; const keepScore = G.score; startStage(0, false); G.score = keepScore; P.lives = Math.max(P.lives, 3); });
    on('.sndBtn', () => setSound(!save.sound));
    $('#bombBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); auInit(); useBomb(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (AU.c) AU.c.suspend(); } else if (AU.c) AU.c.resume(); });
    setSound(save.sound);
    $('#hiTitle').textContent = save.hi.toLocaleString();
  }

  // ---------- วงรอบหลัก ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(1 / 30, (now - last) / 1000); last = now;
    if (G.state === 'play') update(dt); else { G.t += dt; G.bgT += dt * (G.state === 'pause' ? 0 : 1); }
    draw();
    updateHud();
    requestAnimationFrame(frame);
  }

  function boot() {
    SPR = window.HS_SPRITES.build();
    resize(); addEventListener('resize', resize);
    bindUI();
    P = newPlayer();
    show('title');
    requestAnimationFrame(frame);
    // ทางลัดสำหรับทดสอบ
    window.HS = { G, get P() { return P; }, get boss() { return boss; }, E, EB, start: (i) => { G.loop = 0; startStage(i || 0, true); }, toBoss: () => { G.stageT = 999; E.length = 0; G.queue.length = 0; }, killBoss: () => { if (boss) { boss.entering = false; hurtBoss(1e6); } }, god: (v) => { G.god = v !== false; }, herb: (id) => collectHerb(id), save };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
