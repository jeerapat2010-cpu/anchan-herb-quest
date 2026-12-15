// ตัวเกม "สปาในฝัน" — time-management: แตะลูกค้า > อ่านอาการ > แตะบริการที่เหมาะ หรือ งดบริการเมื่อมีข้อห้าม
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const stage = $('#stage');
  const SAVE_KEY = 'dream-spa-v1';
  const track = (name, p) => { try { if (window.gtag) window.gtag('event', name, p); } catch (e) { /* ไม่มี GA ก็เล่นได้ */ } };

  // ---------- บันทึก ----------
  const fresh = () => ({ v: 1, day: 0, stars: [], wallet: 0, up: {}, sound: true, seen: {} });
  let save = (() => { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 1) return Object.assign(fresh(), s); } catch (e) { /* ไฟล์เสีย เริ่มใหม่ */ } return fresh(); })();
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* โหมดส่วนตัว */ } };
  const lv = (id) => save.up[id] || 0;
  const totalStars = () => save.stars.reduce((a, b) => a + (b || 0), 0);
  const rankOf = (n) => RANKS.filter(([k]) => n >= k).pop()[1];

  // ---------- ขยายฉากให้พอดีจอ ----------
  // ฉาก 3 มิติ (ถ้าเครื่องไม่รองรับ WebGL จะใช้ฉาก 2 มิติแทนอัตโนมัติ)
  const TD = typeof S3 !== 'undefined' && !/[?#&]2d/.test(location.href) && S3.init($('#c3d'));
  const ANC = TD ? S3.anchors() : null;
  if (TD) stage.classList.add('td');
  function fit() { const k = Math.min(innerWidth / 420, innerHeight / 760); stage.style.setProperty('--s', k); document.documentElement.style.setProperty('--s', k); if (TD) S3.resize(k * (window.devicePixelRatio || 1)); }
  addEventListener('resize', fit); fit();

  // ---------- เสียง (สังเคราะห์สด ไม่ต้องโหลดไฟล์) ----------
  const AU = {
    ctx: null, out: null, timer: null, step: 0,
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      try {
        const C = window.AudioContext || window.webkitAudioContext; const c = this.ctx = new C();
        this.out = c.createGain(); this.out.gain.value = save.sound ? .55 : 0; this.out.connect(c.destination);
        const d = c.createDelay(); d.delayTime.value = .26; const fb = c.createGain(); fb.gain.value = .32; const wet = c.createGain(); wet.gain.value = .3;
        this.out.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(c.destination); this.wet = wet;
      } catch (e) { this.ctx = null; }
    },
    set(on) { save.sound = on; persist(); if (this.out) this.out.gain.value = on ? .55 : 0; if (this.wet) this.wet.gain.value = on ? .3 : 0; },
    note(f, t = 0, dur = .5, type = 'triangle', vol = .18) {
      const c = this.ctx; if (!c || !save.sound) return;
      const o = c.createOscillator(), g = c.createGain(), at = c.currentTime + t;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .008); g.gain.exponentialRampToValueAtTime(.0008, at + dur);
      o.connect(g); g.connect(this.out); o.start(at); o.stop(at + dur + .05);
    },
    ranat(f, t = 0, vol = .14) { this.note(f, t, .55, 'triangle', vol); this.note(f * 2.01, t, .25, 'sine', vol * .35); },
    coin() { this.ranat(1318, 0, .12); this.ranat(1760, .07, .12); },
    good() { [784, 988, 1175].forEach((f, i) => this.ranat(f, i * .08, .12)); },
    bad() { this.note(220, 0, .3, 'sawtooth', .07); this.note(207, .12, .35, 'sawtooth', .07); },
    bell() { this.note(1568, 0, 1.1, 'sine', .08); this.note(2350, 0, .7, 'sine', .04); },
    tap() { this.note(880, 0, .08, 'sine', .08); },
    gong() { this.note(98, 0, 2.2, 'sine', .3); this.note(196, 0, 1.4, 'sine', .1); this.note(147, 0, 1.8, 'triangle', .06); },
    star(i) { this.ranat([1047, 1319, 1568][i] || 1568, 0, .16); this.ranat(([1047, 1319, 1568][i] || 1568) * 1.5, .1, .1); },
    // เพลงคลอเบา ๆ บันไดเสียงห้าเสียงแบบไทย
    music(on) {
      clearInterval(this.timer); if (!on) return;
      const sc = [392, 440, 523, 587, 659, 784, 880], bass = [196, 220, 262, 196];
      const pat = [0, 2, 4, 3, 2, -1, 1, 2, 4, 5, 4, -1, 3, 2, 1, -1];
      this.timer = setInterval(() => {
        if (!this.ctx || !save.sound || !G || G.paused || G.over) return;
        const s = this.step++; const k = pat[s % pat.length];
        if (k >= 0 && Math.random() < .85) this.ranat(sc[(k + (s >> 4) % 2) % sc.length], 0, .045);
        if (s % 8 === 0) this.note(bass[(s >> 3) % 4], 0, 1.6, 'sine', .07);
      }, 300);
    },
  };

  // ---------- ตัวช่วย UI ----------
  const toastEl = $('#toast'); let toastT = 0;
  function toast(html, ms = 2600) { toastEl.innerHTML = html; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), ms); }
  const fx = $('#fx');
  function floatText(x, y, html, cls = '') {
    const e = document.createElement('div'); e.className = 'float ' + cls; e.innerHTML = html; e.style.left = x + 'px'; e.style.top = y + 'px';
    fx.appendChild(e); setTimeout(() => e.remove(), 1400);
  }
  function sparks(x, y, n = 10) {
    for (let i = 0; i < n; i++) {
      const e = document.createElement('div'); e.className = 'spark'; const a = Math.random() * 6.28, r = rnd(20, 50);
      e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.setProperty('--dx', Math.cos(a) * r + 'px'); e.style.setProperty('--dy', Math.sin(a) * r + 'px');
      fx.appendChild(e); setTimeout(() => e.remove(), 900);
    }
  }
  function petals(n = 24) {
    for (let i = 0; i < n; i++) {
      const e = document.createElement('div'); e.className = 'petal'; e.style.left = rnd(0, 420) + 'px'; e.style.animationDuration = rnd(3, 6) + 's'; e.style.animationDelay = rnd(0, 1.5) + 's';
      e.style.setProperty('--dx', rnd(-80, 80) + 'px'); fx.appendChild(e); setTimeout(() => e.remove(), 8000);
    }
  }
  const overlay = (id, on) => $(id).classList.toggle('on', on);
  function modal(html, bind) { $('#mcard').innerHTML = html; overlay('#modal', true); $('#mcard').scrollTop = 0; if (bind) bind($('#mcard')); }
  const closeModal = () => overlay('#modal', false);
  const coinTxt = (n) => `${icon('coin')}${n}`;

  // ---------- ฉาก ----------
  const SEATS = [46, 114, 182, 250, 318];
  const SEAT_Y = 482;
  const DOOR = TD ? { x: ANC.door.x, y: ANC.door.y - 25 } : { x: 361, y: 540 };
  const seatXY = (i) => TD ? { x: ANC.seats[i].x - 25, y: ANC.seats[i].y - 60 } : { x: SEATS[i] - 25, y: SEAT_Y };
  const stPos = (i) => ({ x: i % 2 ? 216 : 8, y: 90 + Math.floor(i / 2) * 98 });
  const roomC = (i) => TD ? { x: ANC.rooms[i].center.x, y: ANC.rooms[i].center.y - 40 } : { x: stPos(i).x + 98, y: stPos(i).y + 40 };
  const seatCount = () => 4 + lv('seat');
  const stOpen = (st, d) => d + 1 >= st.day && (!st.buy || lv(st.buy) > 0);
  const serviceOpen = (s, d) => STATIONS.some((st) => st.s === s && stOpen(st, d));

  const FRONT = {
    lie: (c) => `<g class="cover"><path d="M88 41h72a8 8 0 018 8v16a8 8 0 01-8 8H88z" fill="${c}"/><path d="M88 41h72a8 8 0 018 8v16a8 8 0 01-8 8H88z" fill="url(#gShade)"/><path d="M88 41v32" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M100 46h56M100 68h56" stroke="#fff" opacity=".35"/></g>`,
    counter: () => `<rect x="18" y="58" width="160" height="26" rx="6" fill="#7a4424"/><rect x="18" y="58" width="160" height="26" rx="6" fill="url(#gShade)"/><rect x="14" y="52" width="168" height="10" rx="4" fill="#d9a066"/><path d="M14 56h168" stroke="#fff" opacity=".25"/>`,
    foot: () => `<g transform="translate(46 22)"><rect x="0" y="30" width="62" height="16" rx="6" fill="#b8844a"/><rect x="4" y="26" width="54" height="10" rx="5" fill="#f3ead8"/></g>`,
  };
  const COVER = { massage: '#f6efe2', compress: '#e8f2e6', aroma: '#efe6fa' };
  let lastDecor = -1;
  function drawBackground() { if (TD) return; if (lastDecor === lv('decor')) return; lastDecor = lv('decor'); $('#bgArt').innerHTML = backgroundSVG(lastDecor); }

  function buildStations(d) {
    if (TD) return buildRooms3D(d);
    const box = $('#stations'), fr = $('#fronts'); box.innerHTML = ''; fr.innerHTML = '';
    STATIONS.forEach((st, i) => {
      const p = stPos(i), open = stOpen(st, d), sv = SERV[st.s];
      const el = document.createElement('div'); el.className = 'st' + (open ? '' : ' lock'); el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; el.dataset.i = i;
      let lockMsg = '';
      if (!open) lockMsg = d + 1 < st.day ? `🔒 เปิดบริการวันที่ ${st.day}` : '🛒 ซื้อได้ในร้านค้าหลังปิดร้าน';
      el.innerHTML = `<svg class="art" viewBox="0 0 196 92">${open ? STATION_ART[st.s] : STATION_ART[st.s] + LOCKED_ART}</svg>${sv.staff ? STAFF : ''}<div class="lbl">${icon(st.s)}${st.label}</div>${lockMsg ? `<div class="lockmsg">${lockMsg}</div>` : ''}`;
      if (!open) el.querySelector('.art').style.filter = 'grayscale(.7) brightness(.8)';
      el.addEventListener('click', () => tapStation(i));
      box.appendChild(el);
      const f = document.createElement('div'); f.className = 'fr'; f.style.left = p.x + 'px'; f.style.top = p.y + 'px';
      const front = !open ? '' : sv.pose === 'lie' ? FRONT.lie(COVER[st.s]) : st.s === 'foot' ? FRONT.foot() : sv.pose === 'sit' ? FRONT.counter() : '';
      f.innerHTML = `<svg viewBox="0 0 196 92">${front}</svg><div class="prog"><i></i></div>`;
      fr.appendChild(f);
    });
  }

  // ห้องในฉาก 3 มิติ: ป้ายชื่อ หมอนวด แถบเวลา วางตามตำแหน่งที่ฉายจากฉาก
  function buildRooms3D(d) {
    const box = $('#stations'), fr = $('#fronts'); box.innerHTML = ''; fr.innerHTML = '';
    S3.setRooms(STATIONS.map((st) => stOpen(st, d))); S3.setDecor(lv('decor'));
    STATIONS.forEach((st, i) => {
      const a = ANC.rooms[i], open = stOpen(st, d), sv = SERV[st.s];
      const el = document.createElement('div'); el.className = 'st' + (open ? '' : ' lock');
      const lock = open ? '' : `<small>${d + 1 < st.day ? `🔒 เปิดวันที่ ${st.day}` : '🛒 ซื้อได้ในร้านค้า'}</small>`;
      el.innerHTML = `<div class="lbl" style="left:${a.label.x}px;top:${a.label.y}px">${icon(st.s)}<span>${st.label}${lock}</span></div>${sv.staff && a.staff ? `<div class="stf" style="left:${a.staff.x - 22}px;top:${a.staff.y - 50}px">${STAFF}</div>` : ''}`;
      box.appendChild(el);
      const f = document.createElement('div'); f.className = 'fr'; f.style.left = (a.label.x + 50 - 98) + 'px'; f.style.top = (a.label.y + 18) + 'px';
      f.innerHTML = '<div class="prog"><i></i></div>'; fr.appendChild(f);
    });
  }
  if (TD) {
    const cv = $('#c3d');
    cv.addEventListener('click', (e) => {
      const r = cv.getBoundingClientRect(); const i = S3.pick((e.clientX - r.left) / r.width * 420, (e.clientY - r.top) / r.height * 760);
      if (i >= 0) tapStation(i); else if (G && G.sel) select(null);
    });
  }
  function sync3d() {
    if (!TD) return;
    document.querySelectorAll('.st').forEach((e, i) => { S3.setCan(i, e.classList.contains('can') && !e.classList.contains('busy')); S3.setBusy(i, e.classList.contains('srv')); });
  }

  // ---------- สถานะวัน ----------
  let G = null;
  function newDay(d) {
    const cfg = DAYS[d];
    G = { d, cfg, t: 0, coins: 0, tips: 0, served: 0, left: 0, saves: 0, mistakes: 0, wrong: 0, combo: 0, bestCombo: 0, people: [], nextSpawn: 1, sel: null,
      paused: false, over: false, closing: false, busy: STATIONS.map(() => null), tut: 0, hold: false, forced: [], id: 0 };
    if (d === 0 && !save.seen.tut) { G.tut = 1; G.hold = true; G.forced = ['ache', 'belly']; G.nextSpawn = .6; }
    $('#people').innerHTML = ''; fx.innerHTML = '';
    drawBackground(); buildStations(d);
    $('#hDay').textContent = d + 1; $('#hGoal').textContent = cfg.goal;
    const max = cfg.goal * 1.85;[1, 1.35, 1.7].forEach((k, i) => { const m = $('.gbar .m' + (i + 1)); m.style.left = (k * cfg.goal / max * 100) + '%'; m.classList.remove('on'); });
    renderPanel(); hud();
  }

  // ---------- สร้างลูกค้า ----------
  function makeCustomer() {
    const d = G.d, cfg = G.cfg, day = d + 1;
    const avail = Object.keys(SYM).filter((k) => SYM[k].day <= day && SYM[k].ok.some((s) => serviceOpen(s, d)));
    let syms, flag = null, q;
    if (G.forced.length) syms = [G.forced.shift()];
    else if (Math.random() < cfg.flag) {
      const fl = Object.keys(FLAGS).filter((k) => FLAGS[k].day <= day && avail.includes(FLAGS[k].sym));
      if (fl.length) { flag = pick(fl); syms = [FLAGS[flag].sym]; }
    }
    if (!syms) {
      syms = [pick(avail)];
      if (Math.random() < cfg.combo && avail.length > 1) { let b = pick(avail); while (b === syms[0]) b = pick(avail); syms.push(b); }
    }
    q = flag ? FLAGS[flag].q : syms.map((k) => pick(SYM[k].lines)).join(' แล้วก็');
    const fd = flag && FLAGS[flag];
    const female = fd && fd.female ? true : Math.random() < .55;
    const elder = !(fd && fd.female) && Math.random() < .25;
    const style = elder ? (female ? pick(['bun', 'elder', 'bob']) : pick(['elder', 'bald'])) : female ? pick(['bob', 'long', 'pony', 'bun']) : pick(['short', 'short', 'elder']);
    const look = { skin: pick(SKIN), hair: elder ? '#d9d6dc' : pick(HAIR), shirt: pick(SHIRT), style, glasses: Math.random() < (elder ? .5 : .18), vip: !flag && Math.random() < cfg.vip, pregnant: flag === 'pregnant' };
    const name = flag === 'pregnant' ? pick(NAMES_F) : elder ? pick(female ? NAMES_FE : NAMES_ME) : pick(female ? NAMES_F : NAMES_M);
    const vit = { t: (fd && fd.vit && fd.vit.t) || +rnd(36.2, 37.2).toFixed(1), bp: (fd && fd.vit && fd.vit.bp) || `${Math.round(rnd(108, 136))}/${Math.round(rnd(68, 86))}` };
    return { id: ++G.id, name, elder, look, syms, done: [], flag, q, vit, vip: look.vip, pat: 1, seat: -1, state: 'enter', st: -1, svc: null, sT: 0, sLen: 1 };
  }

  function spawn() {
    const used = G.people.filter((p) => p.seat >= 0).map((p) => p.seat);
    const free = SEATS.slice(0, seatCount()).map((_, i) => i).filter((i) => !used.includes(i));
    if (!free.length) return false;
    const p = makeCustomer(); p.seat = pick(free);
    const el = p.el = document.createElement('div'); el.className = 'person m-happy walk' + (p.vip ? ' vip' : '');
    el.innerHTML = `<div class="bob">${avatar(p.look)}</div><div class="bub"></div><div class="pat"><i></i></div>`;
    el.addEventListener('click', (e) => { e.stopPropagation(); select(p); });
    if (TD) el.insertAdjacentHTML('beforeend', '<div class="blanket"></div>');
    $('#people').appendChild(el); G.people.push(p); renderBubble(p);
    place(p, DOOR.x - 25, DOOR.y - 35, { dur: 0 });
    requestAnimationFrame(() => requestAnimationFrame(() => toSeat(p, () => { p.state = 'wait'; setWaiting(p, true); if (G.tut) tutor(); })));
    AU.bell();
    return true;
  }

  function renderBubble(p) { p.el.querySelector('.bub').innerHTML = p.syms.map((k, i) => icon(k, p.done.includes(i) ? 'done' : '')).join(''); }
  function setWaiting(p, on) { p.el.classList.toggle('waiting', on); p.el.classList.toggle('tap', on); }
  function place(p, x, y, o = {}) {
    const el = p.el, dur = o.dur ?? Math.min(.9, Math.max(.35, Math.hypot(x - (p.x || x), y - (p.y || y)) / 380));
    el.style.transitionDuration = dur + 's'; el.style.transform = `translate(${x}px,${y}px) rotate(${o.rot || 0}deg) scale(${o.sc || 1})`;
    p.x = x; p.y = y; return dur;
  }
  function moveThen(p, x, y, o, cb) {
    const g = G; p.el.classList.add('walk'); const dur = place(p, x, y, o);
    setTimeout(() => { if (G !== g) return; p.el.classList.remove('walk'); cb && cb(); }, dur * 1000 + 30);
  }
  const toSeat = (p, cb) => { p.el.classList.remove('lie', 'hide'); p.el.style.zIndex = 5; const q = seatXY(p.seat); moveThen(p, q.x, q.y, {}, cb); };
  function mood(p) { const m = p.pat > .6 ? 'm-happy' : p.pat > .3 ? 'm-ok' : 'm-sad'; if (!p.el.classList.contains(m)) { p.el.classList.remove('m-happy', 'm-ok', 'm-sad'); p.el.classList.add(m); } }
  function setMood(p, m) { p.el.classList.remove('m-happy', 'm-ok', 'm-sad'); p.el.classList.add(m); }

  function leave(p, m = 'm-happy') {
    if (G.sel === p) select(null);
    p.state = 'leave'; setWaiting(p, false); setMood(p, m); p.seat = -1; p.el.classList.remove('lie', 'hide'); p.el.style.zIndex = 6;
    moveThen(p, DOOR.x - 25, DOOR.y - 35, {}, () => { p.el.style.transition = 'opacity .3s'; p.el.style.opacity = 0; setTimeout(() => p.el.remove(), 320); G.people = G.people.filter((q) => q !== p); });
  }

  // ---------- การเลือกและส่งบริการ ----------
  function select(p) {
    if (!G || G.over) return;
    if (p && p.state !== 'wait') return;
    if (G.sel) G.sel.el.classList.remove('sel');
    G.sel = p && G.sel !== p ? p : null;
    if (G.sel) { G.sel.el.classList.add('sel'); AU.tap(); }
    document.querySelectorAll('.st').forEach((e, i) => e.classList.toggle('can', !!G.sel && stOpen(STATIONS[i], G.d) && !G.busy[i]));
    renderPanel(); if (G.tut) tutor();
  }

  function tapStation(i) {
    if (!G || G.over || G.paused) return;
    const st = STATIONS[i], el = document.querySelectorAll('.st')[i];
    if (!stOpen(st, G.d)) { toast(G.d + 1 < st.day ? `${st.label} จะเปิดในวันที่ ${st.day}` : `ซื้อ${st.label}ได้ในร้านค้าหลังปิดร้านวันนี้`); return; }
    const p = G.sel;
    if (!p) { toast('แตะลูกค้าที่นั่งรอก่อน แล้วค่อยแตะบริการนะ'); return; }
    if (G.busy[i]) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); toast(`${st.label} ไม่ว่าง รอสักครู่`); return; }
    if (G.tut === 2 || G.tut === 4) { const ok = SYM[p.syms[0]].ok; if (!ok.includes(st.s)) { toast(`ลองแตะ <b>${SERV[ok[0]].n}</b> ดูนะ`); return; } }
    assign(p, i);
  }

  function assign(p, i) {
    const st = STATIONS[i], sv = SERV[st.s];
    if (p.flag) { danger(p, st.s); return; }
    const tutStep = G.tut; G.tut = 0; select(null); G.tut = tutStep; setWaiting(p, false); p.state = 'go'; p.st = i; G.busy[i] = p; p.svc = st.s;
    document.querySelectorAll('.st')[i].classList.add('busy');
    const pos = stPos(i); p.el.style.zIndex = 3;
    let x, y, o = {};
    if (TD) {
      const a = ANC.rooms[i];
      if (sv.pose === 'lie') { x = a.lie.x - 25; y = a.lie.y - 35; o = { rot: -90 + a.lieRot, sc: 1.05 }; }
      else if (sv.pose === 'sit') { x = a.sit.x - 25; y = a.sit.y - 58; o = { sc: .95 }; }
      else { x = a.hide.x - 25; y = a.hide.y - 35; o = { sc: .8 }; }
    } else if (sv.pose === 'lie') { x = pos.x + 98 - 25; y = pos.y + 54 - 35; o = { rot: -90, sc: 1.02 }; }
    else if (st.s === 'foot') { x = pos.x + 77 - 25; y = pos.y + 4; o = { sc: .9 }; }
    else if (sv.pose === 'sit') { x = pos.x + 52 - 25; y = pos.y + 4; o = { sc: .9 }; }
    else { x = pos.x + 98 - 25; y = pos.y + 40 - 35; o = { sc: .8 }; }
    AU.tap();
    moveThen(p, x, y, o, () => {
      p.state = 'serve'; p.sT = 0; p.sLen = sv.t * (1 - .12 * lv('speed')) * ((st.s === 'ginger' || st.s === 'chrys') && lv('kettle') ? .5 : 1);
      if (sv.pose === 'lie') p.el.classList.add('lie');
      if (sv.pose === 'hide') p.el.classList.add('hide');
      document.querySelectorAll('.st')[i].classList.add('srv'); $('#fronts').children[i].classList.add('on');
    });
    if (tutStep === 2 || tutStep === 4) { G.tut = tutStep === 2 ? 3 : 5; tutor(); }
  }

  function freeStation(i) {
    G.busy[i] = null; const el = document.querySelectorAll('.st')[i]; el.classList.remove('busy', 'srv');
    const f = $('#fronts').children[i]; f.classList.remove('on'); f.querySelector('.prog i').style.width = '0';
    if (G.sel) el.classList.toggle('can', true);
  }

  function finish(p) {
    const i = p.st, s = p.svc, pos = roomC(i); freeStation(i); p.st = -1;
    const k = p.syms.findIndex((sym, j) => !p.done.includes(j) && SYM[sym].ok.includes(s));
    const cx = pos.x, cy = pos.y - 10;
    if (k >= 0) {
      p.done.push(k); renderBubble(p);
      G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo);
      const pay = SERV[s].pay * (p.vip ? 2 : 1);
      const tip = Math.round(pay * (.05 + .3 * p.pat) * (1 + .15 * lv('decor')) * (1 + .05 * Math.min(G.combo - 1, 6)));
      gain(pay + tip, tip); floatText(cx, cy, `+${coinTxt(pay + tip)}`); sparks(cx, cy + 10); AU.coin();
      if (G.combo >= 3) floatText(cx, cy + 22, `คอมโบ ×${G.combo}`, 'good');
      if (p.done.length >= p.syms.length) { G.served++; setMood(p, 'm-happy'); leave(p); }
      else { p.pat = Math.min(1, p.pat + .25); p.state = 'back'; toSeat(p, () => { p.state = 'wait'; setWaiting(p, true); mood(p); }); }
    } else {
      const pay = Math.round(SERV[s].pay * .3); gain(pay, 0); G.combo = 0; G.wrong++;
      floatText(cx, cy, 'ไม่ตรงอาการ…', 'bad'); AU.bad();
      const sym = p.syms.find((x, j) => !p.done.includes(j));
      note(`❌ <b>${SYM[sym].n}</b> ควรใช้ <b>${SYM[sym].ok.map((x) => SERV[x].n).join(' หรือ ')}</b>`);
      p.pat = Math.max(.05, p.pat - .25); p.state = 'back'; setMood(p, 'm-sad');
      toSeat(p, () => { p.state = 'wait'; setWaiting(p, true); mood(p); });
    }
  }

  function gain(n, tip) {
    G.coins += n; G.tips += tip; const c = $('#hCoin'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); hud();
  }

  // ส่งลูกค้าที่มีข้อห้ามเข้ารับบริการ -> ครูแม่บัวเบรกไว้
  function danger(p, s) {
    const f = FLAGS[p.flag]; G.mistakes++; G.combo = 0; AU.bad();
    floatText(p.x + 25, p.y - 10, '⚠ ข้อห้าม!', 'bad');
    const key = 'f_' + p.flag;
    leave(p, 'm-sad');
    if (!save.seen[key]) {
      save.seen[key] = 1; persist(); G.paused = true;
      modal(`<h2>หยุดก่อน!</h2><div class="mentor">${MENTOR}<div><b>ครูแม่บัว</b> เบรกไว้ทัน<br>ลูกค้าคนนี้มีข้อห้าม <b style="color:#c0392b">${f.tag}</b> ห้ามส่งไป${SERV[s].n}</div></div>
        <div class="svc warn">${icon('refer')}<div><div class="t">${f.tag}</div><div class="u">${f.why}</div></div></div>
        <p class="small">ครั้งหน้าอ่านอาการและสัญญาณชีพให้ดี ถ้าพบข้อห้ามให้กด <b>งดบริการ</b> แล้วให้คำแนะนำแทน</p>
        <div class="btns"><button class="btn pri" id="mOk">เข้าใจแล้ว</button></div>`, (m) => m.querySelector('#mOk').onclick = () => { closeModal(); G.paused = false; });
    } else note(`⚠ <b style="color:#c0392b">${f.tag}</b> ห้ามให้บริการ! ${f.why}`, 7000);
  }

  function refer() {
    const p = G && G.sel; if (!p) return;
    if (p.flag) {
      const f = FLAGS[p.flag]; G.saves++; gain(30, 0); AU.good();
      floatText(p.x + 25, p.y - 14, `ปลอดภัยไว้ก่อน +${coinTxt(30)}`, 'good');
      note(`✅ <b style="color:#2a7a4a">${f.tag}</b> งดบริการถูกต้อง! ${f.why}`, 7000);
      leave(p, 'm-ok');
    } else {
      G.combo = 0; G.left++; AU.bad();
      floatText(p.x + 25, p.y - 14, 'ไม่มีข้อห้ามนี่นา!', 'bad');
      note(`🙁 ${p.name} ไม่มีข้อห้าม ไข้และความดันปกติ ให้บริการได้เลย`);
      leave(p, 'm-sad');
    }
  }

  // ---------- แผงข้อมูลด้านล่าง ----------
  // ข้อความความรู้หลังตัดสินใจ แสดงในแผงล่างแทนป๊อปอัปบังจอ
  function note(html, ms = 4500) { G.msg = html; G.msgReal = Date.now() + ms; renderPanel(); }
  function renderPanel() {
    const box = $('#panel'), p = G && G.sel;
    if (!p && G && G.msg && Date.now() < G.msgReal) { box.innerHTML = `<div class="pempty pmsg"><div>${G.msg}</div></div>`; return; }
    if (!p) {
      const tut = G && G.tut ? '<div><b>วันแรก:</b> ทำตามนิ้วชี้ได้เลย ลูกค้าจะรอเราเสมอในช่วงสอน</div>' : '';
      box.innerHTML = `<div class="pempty">${tut || `<div><b>แตะลูกค้าที่นั่งรอ</b> เพื่ออ่านอาการ แล้วแตะบริการที่เหมาะ</div><div class="tipx">💡 ${pick(TIPS)}</div>`}</div>`;
      return;
    }
    const left = p.syms.filter((k, j) => !p.done.includes(j));
    box.innerHTML = `<div class="pav">${avatar(p.look)}</div>
      <div class="pinfo"><div class="pname">${p.name}${p.vip ? `<small class="vipt">${G.d === 9 ? 'ผู้ตรวจมาตรฐาน' : 'VIP จ่าย 2 เท่า'}</small>` : p.elder ? '<small>ผู้สูงอายุ</small>' : ''}</div>
      <div class="pq">“${p.q}”</div>
      <div class="pvit"><span>🌡 ${p.vit.t.toFixed(1)} °C</span><span>💓 ความดัน ${p.vit.bp}</span></div></div>
      <div class="pact"><div class="small" style="text-align:center">${left.map((k) => SYM[k].n).join(' + ')}<br>แตะบริการ ↑</div><button class="refer" id="referBtn">✋ งดบริการ<br><small>มีข้อห้าม</small></button></div>`;
    box.querySelector('#referBtn').onclick = refer;
  }

  // ---------- สอนเล่นวันแรก ----------
  const coach = $('#coach'), hand = coach.querySelector('.hand');
  function pointAt(x, y) { coach.classList.add('on'); hand.style.left = (x - 12) + 'px'; hand.style.top = y + 'px'; }
  function tutor() {
    if (G.tut === 1 && G.sel) G.tut = 2;
    else if (G.tut === 2 && !G.sel) G.tut = 1;
    const waiting = G.people.find((p) => p.state === 'wait');
    if (G.tut === 3 && waiting) G.tut = 4;
    if (G.tut === 1 || (G.tut === 4 && !G.sel)) {
      if (waiting) { pointAt(waiting.x + 25, waiting.y - 6); toast(G.tut === 1 ? 'แตะลูกค้าเพื่ออ่านอาการ' : 'ลูกค้าคนที่สองมาแล้ว แตะเลือกได้เลย', 2200); } else coach.classList.remove('on');
    } else if (G.tut === 2 || G.tut === 4) {
      const want = SYM[G.sel.syms[0]].ok[0]; const i = STATIONS.findIndex((s) => s.s === want); const q = roomC(i);
      pointAt(q.x, q.y); toast(`<b>${SYM[G.sel.syms[0]].n}</b> → แตะ <b>${SERV[want].n}</b>`, 3000);
    } else if (G.tut === 3) { coach.classList.remove('on'); if (G.hold) { G.hold = false; toast('เยี่ยมมาก! เวลาเปิดร้านเริ่มเดินแล้ว ✨', 2400); } }
    else if (G.tut === 5) { coach.classList.remove('on'); G.tut = 0; save.seen.tut = 1; persist(); toast('เก่งมาก! ทำแบบนี้ไปเรื่อย ๆ ให้ได้เหรียญถึงเป้า 🌸', 2800); }
    renderPanel();
  }

  // ---------- วนรอบเกม ----------
  const ring = $('#hRing');
  function hud() {
    if (!G) return;
    $('#hCoin').textContent = G.coins;
    const max = G.cfg.goal * 1.85; $('#hFill').style.width = Math.min(100, G.coins / max * 100) + '%';
    [1, 1.35, 1.7].forEach((k, i) => $('.gbar .m' + (i + 1)).classList.toggle('on', G.coins >= k * G.cfg.goal));
    const f = Math.min(1, G.t / G.cfg.len); ring.style.strokeDashoffset = (100.5 * f).toFixed(1); ring.style.stroke = f > .85 ? '#ff8a7a' : f > .6 ? '#ffd76a' : '#8fe0b0';
    const mins = Math.floor(f * 600 / 10) * 10; $('#hTime').textContent = `${10 + Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`;
    $('#hCombo').textContent = G.combo >= 2 ? `คอมโบ ×${G.combo}` : '';
  }

  function update(dt) {
    if (!G.hold) G.t += dt;
    const decay = (1 / (G.cfg.pat * (1 + .18 * lv('music'))));
    if (!G.closing) {
      G.nextSpawn -= dt;
      // วันแรก: คนแรกมาทันที คนที่สองมาหลังส่งคนแรกเข้าบริการ จากนั้นมาตามปกติ
      const can = G.tut ? (G.forced.length === 2 && !G.people.length) || (G.forced.length === 1 && G.tut >= 3) : !G.hold;
      if (G.nextSpawn <= 0 && can) {
        if (spawn()) { const [a, b] = G.cfg.gap; G.nextSpawn = G.tut ? 1 : rnd(a, b) * (seatCount() === 5 ? .88 : 1); } else G.nextSpawn = .8;
      }
    }
    for (const p of G.people) {
      if (p.state === 'wait' && !G.tut) {
        p.pat -= dt * decay * (p.vip ? 1.25 : 1);
        const bar = p.el.querySelector('.pat i'); bar.style.width = Math.max(0, p.pat * 100) + '%'; bar.style.background = p.pat > .6 ? '#7ee08a' : p.pat > .3 ? '#ffd24a' : '#ff6a5a';
        mood(p);
        if (p.pat <= 0) { G.left++; G.combo = 0; floatText(p.x + 25, p.y - 10, 'รอนานเกินไป…', 'bad'); AU.bad(); leave(p, 'm-sad'); }
      } else if (p.state === 'serve') {
        p.sT += dt; $('#fronts').children[p.st].querySelector('.prog i').style.width = Math.min(100, p.sT / p.sLen * 100) + '%';
        if (p.sT >= p.sLen) finish(p);
      }
    }
    if (G.t >= G.cfg.len && !G.closing) closeShop();
    if (G.msg && Date.now() >= G.msgReal && !G.sel) { G.msg = null; renderPanel(); }
    if (G.closing && !G.over && !G.people.some((p) => p.state === 'serve' || p.state === 'go')) { G.over = true; setTimeout(results, 900); }
    hud();
  }

  function closeShop() {
    G.closing = true; select(null); AU.gong(); toast('🌙 ร้านปิดแล้ว ปิดยอดวันนี้กัน', 2000);
    for (const p of G.people) {
      if (p.state === 'serve') p.sT = p.sLen; // ทำให้เสร็จทันที
      else if (p.state === 'wait' || p.state === 'enter' || p.state === 'back') leave(p, 'm-ok');
    }
  }

  let last = 0, SPEED = 1;
  function frame(ts) { requestAnimationFrame(frame); if (TD) { sync3d(); S3.render(ts); } const dt = Math.min(.05, (ts - last) / 1000 || 0) * SPEED; last = ts; if (G && !G.paused && !G.over && !$('#title').classList.contains('on')) update(dt); }
  requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => { if (document.hidden && G && !G.over && !G.paused && !$('#title').classList.contains('on')) pause(); });

  // ---------- หน้าจอต่าง ๆ ----------
  function svcCard(s) {
    const sv = SERV[s]; const syms = Object.keys(SYM).filter((k) => SYM[k].ok.includes(s));
    return `<div class="svc">${icon(s)}<div><div class="t">${sv.n}</div><div class="u">ใช้เมื่อ: ${sv.use}</div><div class="sy">อาการที่เหมาะ: ${syms.map((k) => `${icon(k)}${SYM[k].n}`).join(' · ')}</div><div class="c">ระวัง: ${sv.care}</div></div></div>`;
  }
  const referCard = () => `<div class="svc warn">${icon('refer')}<div><div class="t">งดบริการเมื่อมีข้อห้าม</div><div class="u">ก่อนให้บริการให้อ่านอาการ อุณหภูมิ และความดันเสมอ ถ้าพบข้อห้าม เช่น ไข้เกิน 38.5 °C บวมแดงร้อนที่เพิ่งเกิด ให้กดปุ่ม <b>งดบริการ</b> แล้วแนะนำลูกค้าแทน ได้โบนัสความปลอดภัย</div><div class="c">ถ้าส่งลูกค้าที่มีข้อห้ามเข้ารับบริการ จะเสียโอกาสได้ 3 ดอกบัว</div></div></div>`;

  function startDay(d) {
    AU.init(); overlay('#title', false); closeModal(); newDay(d); G.paused = true;
    const cfg = DAYS[d];
    let body = `<h2>วันที่ ${d + 1} · ${cfg.t}</h2><p style="text-align:center">${cfg.sub}</p>`;
    if (d === 0) body += `<div class="mentor">${MENTOR}<div><b>ครูแม่บัว</b><br>หลานจ๋า คุณยายฝาก “เรือนบัวหอม” ไว้ให้ดูแลแล้วนะ มาช่วยกันทำให้เป็นสปาในฝันกัน! แตะลูกค้า อ่านอาการ แล้วแตะบริการที่ตรงอาการ</div></div>` + svcCard('massage') + svcCard('ginger');
    else if (cfg.intro) body += `<div class="mentor">${MENTOR}<div><b>ครูแม่บัว</b><br>${cfg.intro.includes('refer') ? 'วันนี้เริ่มมีลูกค้าที่ <b>ไม่ควรรับบริการ</b> ปนมาด้วย ต้องคัดกรองให้ดีนะ' : 'วันนี้ร้านเรามีบริการใหม่ จำไว้ว่าอาการไหนเหมาะกับอะไร'}</div></div>` + cfg.intro.map((s) => s === 'refer' ? referCard() : svcCard(s)).join('');
    body += `<div class="res" style="margin-top:10px"><span>เป้าหมายวันนี้</span><b>${coinTxt(cfg.goal)}</b><span>เวลาเปิดร้าน</span><b>10:00 – 20:00 (${cfg.len} วินาที)</b></div>`;
    body += `<div class="btns"><button class="btn pri" id="go">เปิดร้าน!</button></div>`;
    modal(body, (m) => m.querySelector('#go').onclick = () => { closeModal(); G.paused = false; AU.gong(); AU.music(true); track('spa_day_start', { day: d + 1 }); });
  }

  function results() {
    const d = G.d, cfg = G.cfg; let stars = G.coins >= cfg.goal * 1.7 ? 3 : G.coins >= cfg.goal * 1.35 ? 2 : G.coins >= cfg.goal ? 1 : 0;
    const capped = G.mistakes > 0 && stars === 3; if (G.mistakes > 0) stars = Math.min(stars, 2);
    save.wallet += G.coins; save.stars[d] = Math.max(save.stars[d] || 0, stars);
    if (stars > 0) save.day = Math.max(save.day, Math.min(d + 1, DAYS.length));
    persist(); AU.music(false); track('spa_day_end', { day: d + 1, stars, coins: G.coins });
    const pass = stars > 0;
    modal(`<h2>${pass ? 'ปิดร้านอย่างสวยงาม!' : 'ยังไม่ถึงเป้า'}</h2>
      <div class="stars">${[0, 1, 2].map(() => icon('lotus')).join('')}</div>
      <div class="res"><span>รายได้วันนี้</span><b>${coinTxt(G.coins)} / ${cfg.goal}</b><span>ในนั้นเป็นทิป</span><b>${G.tips}</b>
      <span>ลูกค้าพึงพอใจ</span><b>${G.served} คน</b><span>คัดกรองข้อห้ามถูกต้อง</span><b>${G.saves} คน</b>
      <span>ให้บริการผิดอาการ</span><b>${G.wrong} ครั้ง</b><span>ลูกค้ารอจนกลับ</span><b>${G.left} คน</b>
      <span>ส่งลูกค้าที่มีข้อห้ามไปรับบริการ</span><b style="color:${G.mistakes ? '#c0392b' : 'inherit'}">${G.mistakes} ครั้ง</b><span>คอมโบสูงสุด</span><b>×${G.bestCombo}</b></div>
      ${capped ? '<p class="small" style="color:#c0392b">เกือบได้ 3 ดอกบัวแล้ว แต่มีการให้บริการลูกค้าที่มีข้อห้าม</p>' : ''}
      ${pass ? '' : '<p class="small">ลองอัปเกรดร้าน แล้วรับลูกค้าให้ไวขึ้น เหรียญที่ได้วันนี้เก็บไว้ใช้ได้นะ</p>'}
      <div class="tipbox">💡 รู้หรือไม่: ${TIPS[(d * 3 + G.served) % TIPS.length]}</div>
      <div class="btns"><button class="btn" id="again">เล่นวันนี้อีกครั้ง</button><button class="btn pri" id="shopB">ร้านค้า ›</button></div>`, (m) => {
      const ics = m.querySelectorAll('.stars .ic');
      for (let i = 0; i < stars; i++) setTimeout(() => { ics[i].classList.add('on'); AU.star(i); }, 350 + i * 380);
      if (stars >= 2) setTimeout(() => petals(), 300);
      m.querySelector('#again').onclick = () => startDay(d);
      m.querySelector('#shopB').onclick = () => (pass && d === DAYS.length - 1 ? ending() : shop());
    });
  }

  function shop() {
    const nextD = G ? (save.stars[G.d] ? Math.min(G.d + 1, DAYS.length - 1) : G.d) : Math.min(save.day, DAYS.length - 1);
    const items = SHOP.map((it) => {
      const l = lv(it.id), max = it.cost.length, cost = it.cost[l], locked = nextD + 1 < it.day;
      return `<div class="item${l >= max ? ' max' : ''}">${icon(it.icon)}<div><div class="t">${it.n}</div><div class="d">${it.d}</div>${max > 1 ? `<div class="lv">ระดับ ${l}/${max}</div>` : ''}</div>
        <button class="btn gold" data-id="${it.id}" ${l >= max || locked || save.wallet < cost ? 'disabled' : ''}>${l >= max ? 'ครบแล้ว' : locked ? `วันที่ ${it.day}` : coinTxt(cost)}</button></div>`;
    }).join('');
    modal(`<h2>ร้านค้าเรือนบัว</h2><div class="wallet">กระเป๋า ${coinTxt(save.wallet)}</div><div class="shop">${items}</div>
      <div class="btns"><button class="btn" id="home">หน้าแรก</button><button class="btn pri" id="next">${G && !save.stars[G.d] ? 'ลองวันที่ ' + (nextD + 1) + ' ใหม่' : 'เปิดร้านวันที่ ' + (nextD + 1)}</button></div>`, (m) => {
      m.querySelectorAll('[data-id]').forEach((b) => b.onclick = () => {
        const it = SHOP.find((x) => x.id === b.dataset.id), cost = it.cost[lv(it.id)];
        if (save.wallet < cost) return; save.wallet -= cost; save.up[it.id] = lv(it.id) + 1; persist(); AU.coin(); AU.good();
        track('spa_buy', { item: it.id, level: save.up[it.id] }); shop();
      });
      m.querySelector('#home').onclick = () => { closeModal(); showTitle(); };
      m.querySelector('#next').onclick = () => startDay(nextD);
    });
  }

  function ending() {
    petals(40); AU.good();
    modal(`<h2>เรือนบัวหอมเป็นสปาในฝันแล้ว!</h2><div class="mentor">${MENTOR}<div><b>ครูแม่บัว</b><br>ผ่านวันตรวจมาตรฐานได้สำเร็จ ทั้งบริการดีและปลอดภัย คุณยายคงภูมิใจมาก ๆ เลยจ้ะ</div></div>
      <div class="res"><span>ดอกบัวสะสม</span><b>${totalStars()} / ${DAYS.length * 3}</b><span>ระดับร้าน</span><b>${rankOf(totalStars())}</b></div>
      <p class="small">กลับไปเล่นวันเดิมเพื่อเก็บดอกบัวให้ครบ 30 ดอกได้ที่ “เลือกวัน”</p>
      <div class="btns"><button class="btn" id="shopE">ร้านค้า</button><button class="btn pri" id="homeE">หน้าแรก</button></div>`, (m) => {
      m.querySelector('#shopE').onclick = shop; m.querySelector('#homeE').onclick = () => { closeModal(); showTitle(); };
    });
  }

  function handbook(back, tab = 0) {
    const t0 = Object.keys(SERV).map(svcCard).join('');
    const t1 = `<div class="safety">${SAFETY.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('')}</div>
      <p class="small">ตัวอย่างลูกค้าที่ต้องงดบริการในเกม: ${Object.values(FLAGS).map((f) => f.tag).join(' · ')}</p>`;
    const t2 = `<p>เนื้อหาในเกมเรียบเรียงจากแนวทางทั่วไปของการนวดไทย การประคบ และการอบไอน้ำสมุนไพรตามการแพทย์แผนไทย เขียนแบบไม่อ้างสรรพคุณเกินจริง</p>
      <p>บริการสปาและเครื่องดื่มสมุนไพรช่วยให้ผ่อนคลาย ไม่ใช่การรักษาโรค ผู้มีโรคประจำตัวควรปรึกษาแพทย์ แพทย์แผนไทย หรือเภสัชกรก่อน</p>
      <p class="small">เกมนี้เป็นสื่อการเรียนรู้เบื้องต้น ตัวละครและร้านในเกมเป็นเรื่องสมมติ</p>`;
    modal(`<h2>ตำราสปา</h2><div class="tabs">${['บริการ', 'ข้อห้าม', 'เกี่ยวกับเนื้อหา'].map((x, i) => `<button data-t="${i}" class="${i === tab ? 'on' : ''}">${x}</button>`).join('')}</div>
      ${[t0, t1, t2][tab]}<div class="btns"><button class="btn pri" id="bk">กลับ</button></div>`, (m) => {
      m.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => handbook(back, +b.dataset.t));
      m.querySelector('#bk').onclick = back;
    });
  }

  function pause() {
    if (!G || G.over) return; G.paused = true;
    modal(`<h2>พักสักครู่</h2><p style="text-align:center">วันที่ ${G.d + 1} · ${G.cfg.t}</p>
      <div class="btns" style="flex-direction:column"><button class="btn pri" id="res">เล่นต่อ</button><button class="btn" id="bk">📖 ตำราสปา</button><button class="btn" id="snd">${save.sound ? '🔊 เสียง: เปิด' : '🔇 เสียง: ปิด'}</button><button class="btn" id="rs">เริ่มวันนี้ใหม่</button><button class="btn" id="hm">ออกไปหน้าแรก</button></div>`, (m) => {
      m.querySelector('#res').onclick = () => { closeModal(); G.paused = false; };
      m.querySelector('#bk').onclick = () => handbook(pause);
      m.querySelector('#snd').onclick = () => { AU.set(!save.sound); pause(); };
      m.querySelector('#rs').onclick = () => startDay(G.d);
      m.querySelector('#hm').onclick = () => { closeModal(); AU.music(false); showTitle(); };
    });
  }
  $('#pauseBtn').onclick = pause;

  function dayPicker() {
    modal(`<h2>เลือกวัน</h2><div class="daygrid">${DAYS.map((c, i) => `<button class="dcell" data-d="${i}" ${i > Math.min(save.day, DAYS.length - 1) ? 'disabled' : ''}><b>วันที่ ${i + 1}</b><small>${c.t}</small><div class="ds">${[0, 1, 2].map((k) => (save.stars[i] || 0) > k ? '🪷' : '·').join(' ')}</div></button>`).join('')}</div>
      <div class="btns"><button class="btn" id="bk">กลับ</button></div>`, (m) => {
      m.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => startDay(+b.dataset.d));
      m.querySelector('#bk').onclick = () => { closeModal(); showTitle(); };
    });
  }

  function showTitle() {
    G = null; overlay('#title', true); coach.classList.remove('on');
    drawBackground(); buildStations(Math.min(save.day, DAYS.length - 1)); $('#people').innerHTML = ''; renderPanel();
    const n = totalStars(), d = Math.min(save.day, DAYS.length - 1);
    $('#rankLine').innerHTML = save.day || n ? `ระดับร้าน: <b>${rankOf(n)}</b> · 🪷 ${n}/${DAYS.length * 3} · ${coinTxt(save.wallet)}`.replace('<svg class="ic ', '<svg style="width:15px;height:15px;vertical-align:-2px" class="ic ') : 'คุณยายฝากเรือนบัวหอมไว้ให้แล้ว…';
    $('#playBtn').textContent = save.day || save.stars[0] !== undefined ? `เล่นต่อ · วันที่ ${d + 1}` : 'เริ่มเปิดร้าน';
    $('#sndBtn').textContent = save.sound ? '🔊 เสียง: เปิด' : '🔇 เสียง: ปิด';
  }

  $('#playBtn').onclick = () => { AU.init(); const d = Math.min(save.day, DAYS.length - 1); if (d > 0 && !save.stars[d] && save.wallet >= 100) { G = { d: d - 1 }; overlay('#title', false); shop(); G = null; } else startDay(d); };
  $('#daysBtn').onclick = () => { AU.init(); overlay('#title', false); dayPicker(); };
  $('#bookBtn').onclick = () => { overlay('#title', false); handbook(() => { closeModal(); showTitle(); }); };
  $('#sndBtn').onclick = () => { AU.init(); AU.set(!save.sound); showTitle(); };
  $('#resetBtn').onclick = () => {
    overlay('#title', false);
    modal(`<h2>เริ่มใหม่ทั้งหมด?</h2><p style="text-align:center">ดอกบัว เหรียญ และของที่ซื้อไว้จะหายทั้งหมด</p><div class="btns"><button class="btn" id="no">ไม่ใช่</button><button class="btn pri" id="yes">เริ่มใหม่</button></div>`, (m) => {
      m.querySelector('#no').onclick = () => { closeModal(); showTitle(); };
      m.querySelector('#yes').onclick = () => { const snd = save.sound; save = fresh(); save.sound = snd; persist(); lastDecor = -1; closeModal(); showTitle(); };
    });
  };

  showTitle();
  // สำหรับทดสอบอัตโนมัติ
  window.SPA = { get G() { return G; }, get save() { return save; }, startDay, select, assign, refer, tapStation, shop, STATIONS, skip(sec) { if (G) G.t += sec; }, speed(x) { SPEED = x; } };
})();
