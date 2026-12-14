// ===== ห้องตำราจุด: ดูจุดทั่วตัวบนหุ่น 3 มิติ พร้อมแหล่งอ้างอิง + โหมดทดสอบ =====
// ใช้เฉพาะจุดใน atlas-data.js ซึ่งยืนยันตำแหน่งกับ WHO (2008) แล้ว
const ATL = (() => {
  const A = { on: false, sex: 'm', reg: 'all', view: 'front', sel: null, quiz: null };
  save.atlas = save.atlas || { best: 0, stars: 0 };
  const sx = (p, v) => { const [x, y] = atlasXY(p, A.sex); return [200 + (v === 'back' ? -x : x) * 4.6, 872 - y * 4.6]; };
  const list = () => ATLAS.filter((p) => p.v === A.view && (A.reg === 'all' || p.reg === A.reg));
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const pseudo = () => ({ sex: A.sex, hair: A.sex === 'f' ? '#2a1b14' : '#241810', age: 30 });

  function boxOf(ps) {
    if (!ps.length) return FULL;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    ps.forEach((p) => { const [x, y] = sx(p, A.view); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    const w = Math.max(150, (x1 - x0) * 1.5), h = Math.max(150, (y1 - y0) * 1.5), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const s = Math.max(w, h * .5); // เผื่อสัดส่วนเวที
    return fitBox([cx - s / 2, cy - Math.max(h, s * 1.1) / 2, s, Math.max(h, s * 1.1)]);
  }
  function draw(ps, box, opts = {}) {
    const r = Math.max(5, box[2] * .034), labs = !opts.blind && box[2] <= 250;
    gPts.innerHTML = ps.map((p) => { const [x, y] = sx(p, A.view); return `<g class="pt" data-id="${p.id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="hit" r="${r * 1.8}"/><circle class="halo" r="${r}"/><circle class="core" r="${r * .62}" style="--sw:${r * .14}"/>${labs ? `<text class="plab" y="${-r * 1.5}" font-size="${r * 1.25}" text-anchor="middle">${p.id}</text>` : ''}</g>`; }).join('');
    gPts.querySelectorAll('.pt').forEach((g) => g.addEventListener('pointerdown', (e) => { e.preventDefault(); (opts.onTap || pick)(nearest(e) || g, e); }));
  }
  function ripple(g) {
    const c = document.createElementNS(NS, 'circle'), r = +g.querySelector('.halo').getAttribute('r'), t = g.getAttribute('transform').match(/[-\d.]+/g);
    c.setAttribute('class', 'ripple'); c.setAttribute('r', r); c.setAttribute('stroke-width', r * .14); c.setAttribute('cx', t[0]); c.setAttribute('cy', t[1]); gFx.appendChild(c); setTimeout(() => c.remove(), 900);
  }
  function chime(p) { const i = ATLAS.indexOf(p); tone(PENTA[i % 6] * 1, .5, 'triangle', .13); tone(PENTA[(i % 6) + 2] || 1568, .7, 'sine', .07, .09); }

  // ---------- เข้า-ออก ----------
  function enter() {
    if (!BODY.ok) { toast(BODY.state === 'ready' || BODY.state === 'off' || /error|no WebGL/.test(BODY.state || '') ? 'ห้องตำราจุดต้องใช้หุ่น 3 มิติ (เครื่องนี้ใช้ไม่ได้ หรือปิดไว้)' : 'กำลังโหลดหุ่น 3 มิติ… ลองอีกครั้งใน 2-3 วินาทีนะ'); return; }
    ac(); ambience(); sfx.page(); A.on = true; A.reg = 'all'; A.view = 'front'; A.sel = null; A.quiz = null;
    $('#game').classList.add('atl'); show('game'); $('#hDay').textContent = 'ห้องตำราจุด'; $('#pcard').classList.add('hide'); gPain.innerHTML = '';
    G.case = null; BODY.use(pseudo()); BODY.mood('calm'); setView('front'); BODY.view('front', true); track('massage_atlas_open');
    browse();
  }
  function exit() { A.on = false; A.quiz = null; $('#game').classList.remove('atl'); gPts.innerHTML = ''; gFx.innerHTML = ''; zoomTo(FULL, 10); $('#modal').classList.remove('on'); sfx.page(); show('title'); }

  // ---------- โหมดดูตำรา ----------
  function browse() {
    A.quiz = null; A.sel = null;
    let ps = list(); if (!ps.length && A.reg !== 'all') { A.view = A.view === 'front' ? 'back' : 'front'; setView(A.view); ps = list(); }
    const box = boxOf(ps); zoomTo(box, 650); draw(ps, box); gFx.innerHTML = '';
    const cnt = ATLAS.filter((p) => p.v === A.view).length;
    setPanel(`<div class="atl-bar"><div class="seg">${['m', 'f'].map((s) => `<button data-sex="${s}" class="${A.sex === s ? 'on' : ''}">${s === 'm' ? 'ชาย' : 'หญิง'}</button>`).join('')}</div>
      <button class="flip" id="atlFlip">↻ ${A.view === 'front' ? 'ดูด้านหลัง' : 'ดูด้านหน้า'}</button></div>
      <div class="atl-chips"><button data-reg="all" class="${A.reg === 'all' ? 'on' : ''}">ทั้งตัว</button>${Object.entries(ATLAS_REG).map(([k, [n, e]]) => `<button data-reg="${k}" class="${A.reg === k ? 'on' : ''}">${e} ${n}</button>`).join('')}</div>
      <div class="atl-info" id="atlInfo"><p class="hintp">แตะจุดเรืองแสงบนตัวผู้ป่วยเพื่ออ่านตำแหน่ง · ด้าน${A.view === 'front' ? 'หน้า' : 'หลัง'}มี ${cnt} จุด</p></div>
      <div class="atl-foot"><button class="btn pri" id="atlQuiz">🎯 ทดสอบจุด</button><button class="btn" id="atlRef">📚 แหล่งอ้างอิง</button></div>`);
    panel.querySelectorAll('[data-sex]').forEach((b) => b.onclick = () => { A.sex = b.dataset.sex; sfx.page(); BODY.use(pseudo()); BODY.view(A.view, true); browse(); });
    panel.querySelectorAll('[data-reg]').forEach((b) => b.onclick = () => { A.reg = b.dataset.reg; sfx.page(); browse(); });
    $('#atlFlip').onclick = () => { A.view = A.view === 'front' ? 'back' : 'front'; whoosh(); setView(A.view); browse(); };
    $('#atlQuiz').onclick = startQuiz; $('#atlRef').onclick = () => openModal(INFO.ref());
  }
  function pick(g) {
    const p = ATLAS.find((q) => q.id === g.dataset.id); A.sel = p;
    gPts.querySelectorAll('.pt').forEach((e) => e.classList.toggle('sel', e === g)); ripple(g); chime(p);
    const r = g.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, 10, .6);
    $('#atlInfo').innerHTML = `<div class="atl-card"><div class="code">${p.id}</div><div class="nm"><b>${esc(p.th)}</b><small>${esc(p.py)} · ${ATLAS_REG[p.reg][0]}</small></div></div>
      <p class="desc">📍 ${esc(p.loc)}</p>${p.warn ? `<p class="warn">⚠ ${esc(p.warn)}</p>` : ''}
      <div class="refchip">อ้างอิง: ${ATLAS_SRC.who.short} <a href="${ATLAS_SRC.who.url}" target="_blank" rel="noopener">ดูต้นฉบับ</a></div>`;
  }
  function whoosh() { const c = save.sound && ac(); if (!c) return; [330, 440, 587].forEach((f, i) => tone(f, .25, 'sine', .05, i * .05)); }

  // ---------- โหมดทดสอบ ----------
  function startQuiz() {
    const pool = ATLAS.filter((p) => !p.warn).sort(() => Math.random() - .5).slice(0, 8);
    A.quiz = { q: pool, i: 0, score: 0, ok: 0, combo: 0, miss: [] }; track('massage_atlas_quiz'); nextQ();
  }
  function nextQ() {
    const Q = A.quiz; if (Q.i >= Q.q.length) return endQuiz();
    const p = Q.q[Q.i]; Q.tries = 0; A.view = p.v; setView(p.v); BODY.view(p.v);
    let cand = ATLAS.filter((x) => x.v === p.v && x.reg === p.reg); if (cand.length < 3) cand = ATLAS.filter((x) => x.v === p.v);
    A.reg = 'all'; const box = boxOf(cand); zoomTo(box, 650); draw(cand, box, { blind: true, onTap: answer });
    setPanel(`<div class="step"><span>ข้อ ${Q.i + 1} / ${Q.q.length}</span><span>คะแนน ${Q.score}${Q.combo >= 2 ? ` · คอมโบ x${Q.combo}` : ''}</span></div>
      <div class="atl-card"><div class="code q">${p.id}</div><div class="nm"><b>${esc(p.th)}</b><small>${esc(p.py)}</small></div></div>
      <p class="desc">📍 ${esc(p.loc)}</p><div class="gnote" id="qNote">แตะจุดที่ตรงกับคำบอกตำแหน่งบนตัวผู้ป่วย</div>
      <div class="atl-foot"><button class="btn" id="qStop">เลิกทดสอบ</button></div>`);
    $('#qStop').onclick = () => { sfx.page(); browse(); };
  }
  function answer(g) {
    const Q = A.quiz, p = Q.q[Q.i]; if (Q.lock) return; ripple(g);
    if (g.dataset.id === p.id) {
      Q.lock = 1; const pts = Q.tries === 0 ? 100 + Math.min(Q.combo, 5) * 20 : 40; Q.score += pts; Q.ok++; Q.combo = Q.tries === 0 ? Q.combo + 1 : 0;
      g.classList.add('done'); chime(p); sfx.good(); const r = g.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, 22);
      toast(`ถูกต้อง! ${p.id} ${p.th} +${pts}`, 1100); setTimeout(() => { Q.lock = 0; Q.i++; nextQ(); }, 1250);
    } else {
      Q.tries++; Q.combo = 0; g.classList.add('bad'); sfx.bad(); const o = ATLAS.find((x) => x.id === g.dataset.id);
      if (Q.tries >= 2) { Q.lock = 1; Q.miss.push(p); gPts.querySelector(`[data-id="${p.id}"]`).classList.add('hint'); toast(`จุดที่ถูกคือ ${p.id} ${p.th}`, 1800); setTimeout(() => { Q.lock = 0; Q.i++; nextQ(); }, 2100); }
      else { toast(`ยังไม่ใช่ นั่นคือ ${o ? o.th : 'จุดอื่น'} ลองอีกครั้ง`, 1400); setTimeout(() => g.classList.remove('bad'), 600); }
    }
  }
  function endQuiz() {
    const Q = A.quiz, st = Q.ok >= 7 ? 3 : Q.ok >= 5 ? 2 : 1, nb = Q.score > save.atlas.best;
    save.atlas = { best: Math.max(save.atlas.best, Q.score), stars: Math.max(save.atlas.stars, st) }; persist(); track('massage_atlas_quiz_end', { ok: Q.ok, score: Q.score });
    gPts.innerHTML = ''; zoomTo(FULL, 600); sfx.win(); FX.rain(st * 25);
    setPanel(`<h3>จบการทดสอบ · ถูก ${Q.ok}/${Q.q.length} ข้อ</h3><div class="stars" style="font-size:26px">${starStr(st)}</div>
      <p class="desc">คะแนน <b>${Q.score}</b>${nb ? ' · สถิติใหม่!' : ` · สถิติสูงสุด ${save.atlas.best}`}</p>
      ${Q.miss.length ? `<p class="desc">ลองทบทวน: ${Q.miss.map((p) => `${p.id} ${esc(p.th)}`).join(', ')}</p>` : '<p class="desc">แม่นทุกจุดเลย 🎉</p>'}
      <div class="refchip">ตำแหน่งจุดอ้างอิง ${ATLAS_SRC.who.short}</div>
      <div class="atl-foot"><button class="btn pri" id="qAgain">ทดสอบอีกครั้ง</button><button class="btn" id="qBack">กลับห้องตำรา</button></div>`);
    $('#qAgain').onclick = startQuiz; $('#qBack').onclick = () => { sfx.page(); browse(); };
  }

  A.enter = enter; A.exit = exit; A.draw = draw;
  return A;
})();
window.ATL = ATL;
$('#atlasBtn').onclick = ATL.enter;
