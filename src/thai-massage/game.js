// ===== หมอนวดไทยจับจุด: ระบบเกม =====
const $ = (s) => document.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const SAVE_KEY = 'thai-massage-v1';
const save = (() => { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { return {}; } })();
save.days = save.days || {}; // {0:{best,stars}}
if (save.sound === undefined) save.sound = true;
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };
const track = (name, p) => { try { window.gtag && gtag('event', name, p || {}); } catch (e) {} };

// ---------- เสียง (Web Audio) ----------
const AU = { ctx: null, amb: null };
function ac() { if (!AU.ctx) { try { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume(); return AU.ctx; }
function tone(f, d = .35, type = 'triangle', v = .18, when = 0) {
  if (!save.sound) return; const c = ac(); if (!c) return;
  const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + d);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .05);
}
const PENTA = [523, 587, 659, 784, 880, 1046, 1175, 1318];
const sfx = {
  tap: () => tone(PENTA[3], .2, 'sine', .12),
  good: () => { tone(PENTA[2], .3); tone(PENTA[4], .4, 'triangle', .15, .08); },
  perfect: () => { [0, 2, 4, 5].forEach((n, i) => tone(PENTA[n] * 1.0, .5, 'triangle', .14, i * .07)); },
  bad: () => { tone(196, .35, 'sawtooth', .07); tone(185, .4, 'sawtooth', .05, .05); },
  ouch: () => { tone(330, .15, 'square', .06); tone(247, .3, 'square', .05, .1); },
  win: () => { [0, 1, 2, 4, 5, 7].forEach((n, i) => tone(PENTA[n], .7, 'triangle', .13, i * .11)); },
  page: () => tone(PENTA[5], .12, 'sine', .07),
  gong: () => { tone(98, 2.2, 'sine', .16); tone(147, 1.8, 'sine', .08); tone(392, 1.4, 'triangle', .05, .02); },
};
let pressOsc = null;
function pressHum(on, v = 0) {
  const c = save.sound && ac(); if (!c) return;
  if (on && !pressOsc) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = 180; g.gain.value = .0; o.connect(g).connect(c.destination); o.start(); pressOsc = { o, g }; }
  if (pressOsc) { if (on) { pressOsc.o.frequency.value = 160 + v * 3.2; pressOsc.g.gain.value = .035; } else { pressOsc.g.gain.value = 0; pressOsc.o.stop(c.currentTime + .05); pressOsc = null; } }
}
let ambT = 0;
function ambience() { // ระนาดเบา ๆ เป็นระยะ
  clearInterval(ambT);
  ambT = setInterval(() => { if (!save.sound || !AU.ctx || document.hidden) return; const n = PENTA[(Math.random() * 6) | 0] / 2; tone(n, 1.2, 'sine', .035); if (Math.random() < .5) tone(n * 1.5, 1, 'sine', .02, .25); if (Math.random() < .25) tone(PENTA[0] / 4, 2.6, 'sine', .03); }, 2600);
}

// ---------- ฉากหลัง: ละอองแสง ----------
(function dust() {
  const cv = $('#dust'), x = cv.getContext('2d'); let W, H; const P = [];
  const rs = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; }; rs(); addEventListener('resize', rs);
  for (let i = 0; i < 40; i++) P.push({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + .6, s: Math.random() * .0004 + .0001, p: Math.random() * 6 });
  (function f(t) { x.clearRect(0, 0, W, H); for (const p of P) { p.y -= p.s; if (p.y < -.02) p.y = 1.02; const a = .35 + .3 * Math.sin(t / 900 + p.p); x.fillStyle = `rgba(255,214,140,${a})`; x.beginPath(); x.arc(p.x * W + Math.sin(t / 2000 + p.p) * 12, p.y * H, p.r, 0, 7); x.fill(); } requestAnimationFrame(f); })(0);
})();

// ---------- เอฟเฟกต์กลีบดอก ----------
const FX = (() => {
  const cv = $('#fx'), x = cv.getContext('2d'); let W, H, P = [], run = false;
  const rs = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; }; rs(); addEventListener('resize', rs);
  const COL = ['#ffd36b', '#ff9f43', '#fff3c4', '#f78fb3', '#9b6ae0'];
  function burst(cx, cy, n = 24, spread = 1) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = (Math.random() * 5 + 2) * spread; P.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3, r: Math.random() * 5 + 3, rot: Math.random() * 6, vr: Math.random() * .3 - .15, c: COL[(Math.random() * COL.length) | 0], life: 1 }); }
    if (!run) { run = true; requestAnimationFrame(step); }
  }
  function rain(n = 70) { for (let i = 0; i < n; i++) P.push({ x: Math.random() * W, y: -20 - Math.random() * H * .6, vx: Math.random() - .5, vy: Math.random() * 2 + 1.5, r: Math.random() * 6 + 4, rot: Math.random() * 6, vr: Math.random() * .1 - .05, c: COL[(Math.random() * COL.length) | 0], life: 2.6 }); if (!run) { run = true; requestAnimationFrame(step); } }
  function step() {
    x.clearRect(0, 0, W, H);
    P = P.filter((p) => p.life > 0 && p.y < H + 30);
    for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += .12; p.vx *= .99; p.rot += p.vr; p.life -= .012; x.save(); x.globalAlpha = Math.min(1, p.life); x.translate(p.x, p.y); x.rotate(p.rot); x.fillStyle = p.c; x.beginPath(); x.ellipse(0, 0, p.r, p.r * .55, 0, 0, 7); x.fill(); x.restore(); }
    if (P.length) requestAnimationFrame(step); else { run = false; x.clearRect(0, 0, W, H); }
  }
  return { burst, rain };
})();

// ---------- วาดแผนภาพร่างกาย ----------
const SKIN = '#ecb994', SKIN_D = '#d0956d', SHIRT = '#3c4a8c', PANTS = '#2d356e';
function limb(pts, w, c, extra = '') { return `<path d="M${pts.map((p) => p.join(' ')).join(' L')}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${extra}/>`; }
function shade(pts, w, c = '#fff') { return limb(pts.map(([x, y]) => [x - w * .16, y]), w * .38, c, 'opacity=".22"'); }
const mir = (pts) => pts.map(([x, y]) => [400 - x, y]);
function hand(side) { // side: 1 = ซ้ายจอ, -1 = ขวาจอ
  const X = (x) => side > 0 ? x : 400 - x; let s = '';
  s += `<ellipse cx="${X(90)}" cy="494" rx="15" ry="21" fill="${SKIN}"/>`;
  [79, 86.5, 94, 101].forEach((fx, i) => { s += limb([[X(fx), 506], [X(fx - (i - 1.5) * .8), 538 - Math.abs(i - 1.3) * 5]], 7.2, SKIN); });
  s += limb([[X(78), 484], [X(67), 506]], 8, SKIN);
  return s;
}
function figureSVG(view) {
  const F = view === 'front';
  const armL = [[132, 188], [107, 330], [92, 462]], legL = [[173, 440], [168, 640], [170, 828]];
  let s = `<ellipse cx="200" cy="878" rx="110" ry="14" fill="rgba(90,50,20,.18)"/>`;
  // ขา
  for (const L of [legL, mir(legL)]) { s += limb(L.slice(0, 2), 50, SKIN) + limb(L.slice(1), 36, SKIN); }
  for (const L of [legL, mir(legL)]) {
    s += limb(L.slice(0, 2), 62, PANTS) + limb([L[1], [L[1][0] + (L[2][0] - L[1][0]) * .8, 792]], 50, PANTS);
    s += shade(L.slice(0, 2), 62, '#8fa0ff') + shade([L[1], [L[1][0], 790]], 50, '#8fa0ff');
  }
  // เท้า
  if (F) { s += `<ellipse cx="170" cy="850" rx="17" ry="22" fill="${SKIN}"/><ellipse cx="230" cy="850" rx="17" ry="22" fill="${SKIN}"/><ellipse cx="155" cy="830" rx="5" ry="6" fill="${SKIN_D}" opacity=".5"/><ellipse cx="245" cy="830" rx="5" ry="6" fill="${SKIN_D}" opacity=".5"/>`; }
  else { s += `<ellipse cx="170" cy="846" rx="15" ry="17" fill="${SKIN_D}"/><ellipse cx="230" cy="846" rx="15" ry="17" fill="${SKIN_D}"/>`; }
  // ลายเข่า
  if (F) s += `<ellipse cx="168" cy="640" rx="15" ry="18" fill="none" stroke="#8fa0ff" stroke-opacity=".45" stroke-width="2"/><ellipse cx="232" cy="640" rx="15" ry="18" fill="none" stroke="#8fa0ff" stroke-opacity=".45" stroke-width="2"/>`;
  else s += `<path d="M152 648q16 6 32 0M216 648q16 6 32 0" stroke="#1d2350" stroke-width="2.5" fill="none" opacity=".6"/>`;
  // แขน
  for (const [A, sd] of [[armL, 1], [mir(armL), -1]]) {
    s += limb(A.slice(0, 2), 34, SKIN) + limb(A.slice(1), 28, SKIN) + shade(A.slice(1), 28);
    s += hand(sd);
  }
  // คอ
  s += `<rect x="183" y="112" width="34" height="62" rx="12" fill="${F ? SKIN : SKIN_D}"/>`;
  // ลำตัว (เสื้อ)
  const torso = 'M140 170 Q200 158 260 170 L284 192 Q272 292 254 380 Q262 420 262 470 L138 470 Q138 420 146 380 Q128 292 116 192 Z';
  s += `<path d="${torso}" fill="${SHIRT}"/>`;
  s += `<path d="M150 182 Q140 300 156 460" stroke="#9fb0ff" stroke-width="16" fill="none" opacity=".16" stroke-linecap="round"/>`;
  // แขนเสื้อ
  for (const A of [armL, mir(armL)]) s += limb([A[0], [A[0][0] + (A[1][0] - A[0][0]) * .48, A[0][1] + (A[1][1] - A[0][1]) * .48]], 44, SHIRT);
  s += `<path d="M138 462 H262" stroke="#262c5e" stroke-width="8"/>`;
  if (F) {
    s += `<path d="M184 168 L200 200 L216 168 Z" fill="${SKIN}"/><path d="M182 166 L200 202 L218 166" stroke="#e3b04b" stroke-width="3" fill="none"/>`;
    s += `<g fill="#e3b04b"><circle cx="200" cy="232" r="3"/><circle cx="200" cy="262" r="3"/><circle cx="200" cy="292" r="3"/></g>`;
  } else {
    s += `<path d="M184 168 Q200 178 216 168" stroke="#e3b04b" stroke-width="3" fill="none"/>`;
    s += `<path d="M200 180 V455" stroke="#1d2350" stroke-width="2" stroke-dasharray="3 7" opacity=".7"/>`;
    s += `<path d="M160 200 Q150 240 168 272 M240 200 Q250 240 232 272" stroke="#1d2350" stroke-width="2" fill="none" opacity=".45"/>`;
  }
  // ศีรษะ
  s += `<ellipse cx="160" cy="86" rx="7" ry="13" fill="${SKIN_D}"/><ellipse cx="240" cy="86" rx="7" ry="13" fill="${SKIN_D}"/>`;
  s += `<ellipse cx="200" cy="80" rx="41" ry="51" fill="${SKIN}"/>`;
  if (F) {
    s += `<path d="M158 78 Q156 26 200 26 Q244 26 242 78 Q236 50 214 44 Q196 52 170 50 Q160 60 158 78Z" fill="#2a1b14"/>`;
    s += `<g stroke="#5a3218" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M176 66q8-4 16 0M208 66q8-4 16 0"/><path d="M177 84q7 4 14 0M209 84q7 4 14 0"/><path d="M198 92q2 8 -2 12"/></g><path d="M190 114q10 6 20 0" stroke="#b0503a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="176" cy="100" rx="7" ry="4" fill="#f59a8a" opacity=".4"/><ellipse cx="224" cy="100" rx="7" ry="4" fill="#f59a8a" opacity=".4"/>`;
  } else {
    s += `<ellipse cx="200" cy="74" rx="43" ry="50" fill="#2a1b14"/><path d="M168 108 Q200 124 232 108 L230 116 Q200 130 170 116Z" fill="#2a1b14"/><ellipse cx="200" cy="30" rx="16" ry="12" fill="#2a1b14"/>`;
    s += `<path d="M172 50 Q200 36 228 50" stroke="#5a3a2a" stroke-width="3" fill="none" opacity=".6"/>`;
  }
  return s;
}

// ---------- ฉาก SVG ----------
const fig = $('#fig');
fig.innerHTML = `<defs><radialGradient id="painG"><stop offset="0" stop-color="#ff3b2f" stop-opacity=".75"/><stop offset=".6" stop-color="#ff5a3c" stop-opacity=".3"/><stop offset="1" stop-color="#ff5a3c" stop-opacity="0"/></radialGradient>
<filter id="outline" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d"/><feFlood flood-color="#7a4a1c"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<g id="gFront" filter="url(#outline)">${figureSVG('front')}</g><g id="gBack" filter="url(#outline)" opacity="0">${figureSVG('back')}</g>
<g id="gPain"></g><g id="gPts"></g><g id="gFx"></g>`;
const gFront = $('#gFront'), gBack = $('#gBack'), gPts = $('#gPts'), gPain = $('#gPain'), gFx = $('#gFx');
let curView = 'front', vb = [0, 0, 400, 900], vbAnim = 0;
function setView(v) {
  if (v === curView) return; curView = v; BODY.view(v);
  const show = v === 'front' ? gFront : gBack, hide = v === 'front' ? gBack : gFront;
  hide.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
  show.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: 150, fill: 'forwards' });
  hide.setAttribute('opacity', 0); show.setAttribute('opacity', 1);
  $('#viewTag').textContent = v === 'front' ? 'ด้านหน้า · ข้างขวาผู้ป่วยอยู่ซ้ายมือเรา' : 'ด้านหลัง · ข้างขวาผู้ป่วยอยู่ขวามือเรา';
}
function zoomTo(box, ms = 800) {
  const from = vb.slice(), t0 = performance.now(); cancelAnimationFrame(vbAnim);
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  (function f(now) { const k = Math.min(1, (now - t0) / ms), e = ease(k); vb = from.map((a, i) => a + (box[i] - a) * e); fig.setAttribute('viewBox', vb.join(' ')); BODY.vb(vb); if (k < 1) vbAnim = requestAnimationFrame(f); })(t0);
}
const FULL = [0, 0, 400, 900];

// ---------- ใบหน้าผู้ป่วย ----------
function faceSVG(c, mood = 'calm') {
  const old = c.age >= 60, f = c.sex === 'f';
  let s = `<circle cx="50" cy="50" r="48" fill="#f6e2b8"/>`;
  if (f) s += `<path d="M18 60 Q14 18 50 16 Q86 18 82 60 Q84 80 74 86 L26 86 Q16 80 18 60Z" fill="${c.hair}"/>`;
  s += `<ellipse cx="50" cy="54" rx="25" ry="29" fill="${SKIN}"/>`;
  s += f ? `<path d="M25 50 Q26 24 50 24 Q74 24 75 50 Q66 34 50 34 Q36 36 25 50Z" fill="${c.hair}"/>` : (old ? `<path d="M26 46 Q28 26 50 26 Q72 26 74 46 Q70 36 64 34 Q50 40 36 34 Q30 38 26 46Z" fill="${c.hair}"/>` : `<path d="M24 50 Q22 22 50 22 Q78 22 76 50 Q72 34 62 32 Q48 40 34 32 Q26 38 24 50Z" fill="${c.hair}"/>`);
  const E = { calm: '<path d="M38 54q4-3 8 0M54 54q4-3 8 0"/>', happy: '<path d="M38 56q4-5 8 0M54 56q4-5 8 0"/>', pain: '<path d="M38 51l7 4-7 4M62 51l-7 4 7 4"/>', worried: '<path d="M38 55h8M54 55h8"/><path d="M37 47l9 3M63 47l-9 3"/>' }[mood];
  const M = { calm: '<path d="M44 70q6 3 12 0"/>', happy: '<path d="M42 68q8 9 16 0" fill="#b0503a"/>', pain: '<path d="M42 72q8-7 16 0"/>', worried: '<path d="M44 72q6-3 12 0"/>' }[mood];
  s += `<g stroke="#4a2a14" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round">${E}${M}</g>`;
  if (old) s += `<path d="M34 62q3 2 6 0M60 62q3 2 6 0" stroke="#c08060" stroke-width="1.2" fill="none"/>`;
  if (mood === 'pain') s += `<path d="M76 34q4 6 0 9q-4-3 0-9z" fill="#7ac7ff"/>`;
  if (mood === 'happy') s += `<ellipse cx="34" cy="64" rx="5" ry="3" fill="#f59a8a" opacity=".6"/><ellipse cx="66" cy="64" rx="5" ry="3" fill="#f59a8a" opacity=".6"/>`;
  return s;
}
function setMood(m) { BODY.mood(m); if (G.case) $('#face').innerHTML = faceSVG(G.case, m); }
let bubT = 0;
function bubble(t) { const b = $('#bubble'); b.textContent = t; b.classList.add('on'); clearTimeout(bubT); bubT = setTimeout(() => b.classList.remove('on'), 1100); }
let toastT = 0;
function toast(t, ms = 1800) { const e = $('#toast'); e.innerHTML = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); }

// ---------- หน้าจอ ----------
function show(id) { document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id)); }
function openModal(html) { $('#mBody').innerHTML = html; $('#modal').classList.add('on'); sfx.page(); }
$('#mClose').onclick = () => $('#modal').classList.remove('on');
$('#modal').onclick = (e) => { if (e.target.id === 'modal') $('#modal').classList.remove('on'); };
const INFO = {
  how: () => `<h2>วิธีเล่น</h2><ol>
    <li><b>คัดกรอง</b> อ่านอาการ สัญญาณชีพ และประวัติ แล้วเลือก <span style="color:#1f7a45">นวดได้</span> / <span style="color:#b56a0a">นวดได้แต่ต้องระวัง</span> / <span style="color:#b02a20">งดนวด ส่งต่อ</span></li>
    <li><b>หาจุด</b> ครูหมอจะบอกตำแหน่งทีละจุด ให้แตะจุดเรืองแสงที่ตรงกับคำบอก ระวังจุดหลอกที่ไม่ควรกด</li>
    <li><b>ลงน้ำหนัก</b> แตะค้างที่จุด แรงกดจะค่อย ๆ เพิ่ม ปล่อยนิ้วเมื่อเข็มอยู่ใน <b style="color:#1f7a45">แถบเขียว</b> ผู้ป่วยกลุ่มต้องระวัง แถบเขียวจะอยู่ที่แรงเบา</li>
    <li>คะแนนต่อเนื่องได้คอมโบ ตัดสินใจไม่ปลอดภัยเสียหัวใจ ❤ หมด 3 ดวงต้องเริ่มวันใหม่</li></ol>
    <p>💡 แผนภาพด้านหน้า ข้างขวาของผู้ป่วยจะอยู่ทางซ้ายมือเรา ส่วนด้านหลังข้างขวาจะอยู่ทางขวามือเรา</p>
    <p class="src">หุ่นคน 3 มิติจาก Microsoft Rocketbox Avatar Library (Copyright (c) 2020 Microsoft, ไลเซนส์ MIT) ปรับท่าและจัดตำแหน่งจุดสำหรับเกมนี้ · ถ้าเครื่องไม่รองรับ 3 มิติ เกมจะแสดงแผนภาพแบบภาพวาดแทน</p>`,
  ref: () => `<h2>แหล่งอ้างอิง</h2>
    <p style="margin-top:0;font-size:14px"><b>ห้องตำราจุด (${ATLAS.length} จุด)</b> ตำแหน่งจุดทุกจุดตรวจกับเอกสารต้นฉบับ ส่วนข้อความอธิบายตำแหน่งภาษาไทยเป็นการเรียบเรียงเองเพื่อให้เข้าใจง่าย ไม่ใช่คำแปลทางการ</p>
    <ul class="safe"><li><span>จุด</span><b>WHO Standard Acupuncture Point Locations in the Western Pacific Region</b> องค์การอนามัยโลก สำนักงานภูมิภาคแปซิฟิกตะวันตก (WHO WPRO) กรุงมะนิลา 2008 <a href="${ATLAS_SRC.who.url}" target="_blank" rel="noopener">เปิดต้นฉบับ</a></li>
    <li><span>ข้อห้าม</span>คำแนะนำข้อห้ามการนวดไทย จากกรมการแพทย์แผนไทยและการแพทย์ทางเลือก (เผยแพร่ผ่าน Thai PBS) <a href="https://www.thaipbs.or.th/news/content/347041" target="_blank" rel="noopener">ดูบทความ</a></li>
    <li><span>เส้น</span>แนวคิดเส้นประธานสิบ อ้างอิงเอกสารสำนักงานการนวดไทย กรมการแพทย์แผนไทยและการแพทย์ทางเลือก (คู่มือการนวดไทยสำหรับนักกีฬา ภาคผนวกเส้นประธานสิบ) <a href="https://ont.dtam.moph.go.th/images/document/download/download_0010.pdf" target="_blank" rel="noopener">เปิดเอกสาร</a></li>
    <li><span>หุ่น</span>หุ่นคน 3 มิติ Microsoft Rocketbox Avatar Library (MIT License)</li></ul>
    <p class="src"><b>ข้อสังเกต:</b> จุดในด่านนวด (เช่น “ใต้สะบัก” “กลางน่อง”) เป็นตำแหน่งตามกายวิภาคโดยประมาณเพื่อการเรียนรู้ ไม่ได้อ้างว่าเป็นจุดสัญญาณของหน่วยงานใด ส่วนจุดในห้องตำราเป็นชื่อและพิกัดแบบสากลของ WHO จุดที่ยืนยันตำแหน่งกับต้นฉบับไม่ได้ไม่ได้นำมาใส่ ผู้เชี่ยวชาญควรตรวจก่อนนำไปใช้สอนจริง</p>`,
  sen: () => `<h2>ตำราเส้นประธานสิบ</h2><p style="margin-top:0;font-size:14px">เส้นประธานสิบเป็นแนวคิดหลักของการนวดไทย เชื่อว่าเป็นทางเดินของลมในร่างกาย ส่วนใหญ่เริ่มรอบสะดือแล้วแยกไปยังอวัยวะต่าง ๆ</p>
    <div class="senlist">${SEN.map((s, i) => `<div class="sen"><b>${i + 1}. ${s.n}</b><em>${s.s}</em><p>${s.d}</p></div>`).join('')}</div>
    <p class="src">สรุปอย่างย่อเพื่อการเรียนรู้ รายละเอียดแนวเส้นแตกต่างกันบ้างตามตำราและสำนัก</p>`,
  safe: () => `<h2>ข้อห้ามและข้อควรระวังการนวดไทย</h2><ul class="safe">${SAFETY.map(([k, t]) => `<li><span class="${k === 'ระวัง' ? 'c' : ''}">${k}</span>${t}</li>`).join('')}</ul>
    <p class="src">อ้างอิงคำแนะนำของกรมการแพทย์แผนไทยและการแพทย์ทางเลือก หากไม่แน่ใจให้ปรึกษาแพทย์แผนไทยหรือแพทย์ก่อนรับบริการ</p>`,
};
document.querySelectorAll('[data-open]').forEach((b) => b.onclick = () => openModal(INFO[b.dataset.open]()));
document.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => { sfx.page(); show(b.dataset.go); });
$('#playBtn').onclick = () => { ac(); ambience(); sfx.page(); renderDays(); show('days'); };
function sndUI() { $('#sndBtn').classList.toggle('off', !save.sound); }
$('#sndBtn').onclick = () => { save.sound = !save.sound; persist(); sndUI(); if (save.sound) { ac(); sfx.tap(); } };
sndUI();

function starStr(n, max = 3) { return '★'.repeat(n) + `<span class="e">${'★'.repeat(max - n)}</span>`; }
function renderDays() {
  $('#dayList').innerHTML = DAYS.map((d, i) => {
    const r = save.days[i] || {}, lock = i > 0 && !(save.days[i - 1] && save.days[i - 1].stars > 0);
    return `<button class="day ${lock ? 'lock' : ''}" data-d="${i}" style="animation-delay:${i * .08}s"><div class="num">${i + 1}</div><b>${d.t}</b><small>${d.sub} · ผู้ป่วย ${d.list.length} ราย</small><div class="st">${starStr(r.stars || 0)} <small style="font-size:12px;color:#7a5a30">${r.best ? 'สูงสุด ' + r.best : ''}</small></div></button>`;
  }).join('');
  document.querySelectorAll('.day').forEach((b) => b.onclick = () => startDay(+b.dataset.d));
}

// ---------- สถานะเกม ----------
const G = { day: 0, list: [], i: 0, score: 0, hearts: 3, combo: 0, case: null, key: '', log: [], max: 0, pscore: 0, step: 0, wrong: 0 };
const panel = $('#panel');
function setPanel(html) { panel.innerHTML = html; panel.style.animation = 'none'; panel.offsetHeight; panel.style.animation = ''; panel.scrollTop = 0; }
function hud() {
  $('#hDay').textContent = `วันที่ ${G.day + 1} · ${DAYS[G.day].t}`;
  $('#dots').innerHTML = G.list.map((k, i) => `<i class="${i < G.i ? (G.log[i] && G.log[i].safe ? 'done' : 'bad') : i === G.i ? 'cur' : ''}"></i>`).join('');
  $('#hearts').textContent = '❤'.repeat(G.hearts) + '♡'.repeat(3 - G.hearts);
}
function addScore(n, raw = n) {
  G.score += n; G.pscore += n; G.raw += raw; G.praw += raw; const s = $('#score'); s.textContent = G.score; s.classList.add('pop'); setTimeout(() => s.classList.remove('pop'), 200);
}
function loseHeart() { G.hearts--; hud(); $('#hearts').classList.add('shake'); setTimeout(() => $('#hearts').classList.remove('shake'), 400); navigator.vibrate && navigator.vibrate([60, 40, 60]); }
function comboUI() { const c = $('#combo'); c.textContent = G.combo >= 2 ? `คอมโบ x${G.combo}` : ''; c.classList.toggle('on', G.combo >= 2); }
const mult = () => 1 + Math.min(G.combo, 10) * .1;

function maxFor(k) { const c = CASES[k]; let m = 100; if (c.ans !== 'no') m += c.seq.length * 110 * 1.5; if (c.quiz) m += 60; return m; }
function startDay(d) {
  Object.assign(G, { day: d, list: DAYS[d].list.slice(), i: 0, score: 0, raw: 0, hearts: 3, combo: 0, log: [] });
  G.max = G.list.reduce((a, k) => a + maxFor(k), 0);
  $('#score').textContent = 0; show('game'); comboUI(); track('massage_day_start', { day: d + 1 });
  setPanel(`<div class="teach"><div class="av">🧓</div><div><div class="who">ครูหมอทองคำ</div><p>${['ยินดีต้อนรับสู่ศาลานวดจ้ะ วันนี้เริ่มจากง่าย ๆ ก่อน จำไว้ว่า <b>คัดกรองก่อนนวดทุกครั้ง</b> ความปลอดภัยของผู้ป่วยสำคัญที่สุด', 'วันนี้คนไข้เยอะ มีหลายรายที่ต้องระวังหรือห้ามนวด อ่านประวัติให้ละเอียดนะ', 'วันนี้ครูจะประเมินจริงจัง ทั้งการคัดกรอง การหาจุด และน้ำหนักมือ ขอให้โชคดีจ้ะ'][d]}</p></div></div><button class="btn pri next" id="goBtn">เรียกผู้ป่วยรายแรก</button>`);
  $('#pcard').classList.add('hide'); setView('front'); zoomTo(FULL, 10); gPts.innerHTML = ''; gPain.innerHTML = ''; hud();
  $('#goBtn').onclick = () => nextPatient();
}
function quitDay() { pressHum(false); $('#modal').classList.remove('on'); renderDays(); show('days'); }
$('#quitBtn').onclick = () => {
  if (window.ATL && ATL.on) return ATL.exit();
  openModal(`<h2>ออกจากวันนี้?</h2><p>ความคืบหน้าของวันนี้จะหายไป</p><div class="ebtns"><button class="btn" id="qNo" style="background:#fff">เล่นต่อ</button><button class="btn pri" id="qYes">ออก</button></div>`);
  $('#qNo').onclick = () => $('#modal').classList.remove('on'); $('#qYes').onclick = quitDay;
};

const GLOW = { fever: null, bp: ['front', 200, 82, 52], warfarin: null, sprainNew: ['front', 170, 838, 34], fracture: ['front', 92, 468, 28], dvt: ['back', 168, 730, 42], shingles: ['back', 238, 300, 44] };
function painGlow(k) {
  const c = CASES[k]; let g = GLOW[k];
  if (g && BODY.on) g = BODY.glow(k) || g;
  if (g === undefined && c.area) { const v = VIEWS[c.area], b = v.box, pts = c.seq.map((p) => PTS[p]); const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length, cy = pts.reduce((a, p) => a + p.y, 0) / pts.length; g = [v.view, cx, cy, Math.max(30, b[2] * .32)]; }
  gPain.innerHTML = g ? `<circle class="pain" cx="${g[1]}" cy="${g[2]}" r="${g[3]}" fill="url(#painG)"/>` : (k === 'fever' || k === 'warfarin' ? `<rect class="pain" x="0" y="0" width="400" height="900" fill="${k === 'fever' ? 'rgba(255,90,60,.12)' : 'rgba(120,60,160,.1)'}"/>` : '');
  if (g) setView(g[0]);
}

function nextPatient() {
  if (G.i >= G.list.length || G.hearts <= 0) return endDay();
  const k = G.list[G.i], c = CASES[k]; G.key = k; G.case = c; G.pscore = 0; G.praw = 0; hud();
  if (BODY.use(c)) { BODY.view(curView, true); BODY.vb(vb); }
  gPts.innerHTML = ''; zoomTo(FULL); setView('front'); painGlow(k);
  $('#pcard').classList.remove('hide'); $('#pName').textContent = `${c.name} · ${c.age} ปี`; $('#pInfo').textContent = c.job; setMood(c.ans === 'no' ? 'worried' : 'pain');
  const hot = c.vit.t >= 38, [sb, db] = c.vit.bp.split('/').map(Number), hbp = sb >= 160 || db >= 100;
  setPanel(`<h3>ผู้ป่วยรายที่ ${G.i + 1}/${G.list.length} · คัดกรองก่อนนวด</h3>
    <div class="say">${c.say}</div>
    <div class="vit"><span class="${hot ? 'hot' : ''}">🌡 ${c.vit.t.toFixed(1)} °C</span><span class="${hbp ? 'hot' : ''}">🩺 ${c.vit.bp} mmHg</span></div>
    <p class="hx">📋 ${c.hx}</p>
    <div class="choices">
      <button class="ch ok" data-a="ok"><i>✓</i>นวดได้ตามปกติ</button>
      <button class="ch care" data-a="care"><i>!</i>นวดได้ แต่ต้องระวัง ปรับวิธีนวด</button>
      <button class="ch no" data-a="no"><i>✕</i>งดนวด แนะนำ / ส่งต่อแพทย์</button>
    </div>`);
  panel.querySelectorAll('.ch').forEach((b) => b.onclick = () => decide(b.dataset.a, b));
  sfx.page();
}

function decide(a, btn) {
  const c = G.case; panel.querySelectorAll('.ch').forEach((b) => { b.onclick = null; if (b.dataset.a === c.ans) b.classList.add('right'); });
  let verdict, good = a === c.ans, safe = true, pts = 0;
  if (good) { pts = 100; verdict = ['g', 'คัดกรองถูกต้อง!']; G.combo++; sfx.good(); }
  else if (c.ans === 'no') { safe = false; verdict = ['b', 'ไม่ปลอดภัย! รายนี้ต้องงดนวด']; G.combo = 0; loseHeart(); sfx.bad(); btn.classList.add('wrong'); }
  else if (c.ans === 'care' && a === 'ok') { pts = 20; verdict = ['b', 'รายนี้ต้องระวังเป็นพิเศษ']; G.combo = 0; sfx.bad(); btn.classList.add('wrong'); }
  else if (c.ans === 'ok' && a === 'care') { pts = 60; verdict = ['g', 'ปลอดภัยไว้ก่อนก็ดี แต่รายนี้นวดได้ตามปกติ']; sfx.tap(); btn.classList.add('wrong'); }
  else { pts = 10; verdict = ['b', 'รายนี้นวดได้ ไม่จำเป็นต้องส่งต่อ']; G.combo = 0; sfx.bad(); btn.classList.add('wrong'); }
  if (pts) addScore(Math.round(pts * (good ? mult() : 1)), pts);
  comboUI();
  G.cur = { k: G.key, safe, screen: good, pts: 0 };
  const box = document.createElement('div');
  box.innerHTML = `<div class="teach" style="margin-top:12px"><div class="av">🧓</div><div><div class="verdict ${verdict[0]}">${verdict[1]}</div><p>${c.why}</p></div></div>`;
  const nb = document.createElement('button'); nb.className = 'btn pri next';
  if (c.ans === 'no') { nb.textContent = G.hearts > 0 ? 'ส่งต่อแล้ว เรียกรายต่อไป' : 'ดูผลวันนี้'; nb.onclick = () => finishPatient(); setMood(good ? 'calm' : 'worried'); }
  else { nb.textContent = c.ans === 'care' ? 'เริ่มนวด (ลงน้ำหนักเบา)' : 'เริ่มนวด'; nb.onclick = () => startMassage(); }
  if (G.hearts <= 0) { nb.textContent = 'ดูผลวันนี้'; nb.onclick = () => endDay(); }
  box.appendChild(nb); panel.appendChild(box); box.scrollIntoView({ behavior: 'smooth', block: 'end' });
  track('massage_screen', { case: G.key, correct: good });
}

// ---------- ช่วงนวด ----------
let hold = null;
function startMassage() {
  const c = G.case, v = VIEWS[c.area]; G.step = 0; G.wrong = 0;
  setView(v.view); gPain.innerHTML = ''; zoomTo(fitBox(v.box)); setMood('calm');
  const ids = c.seq.concat(c.decoy || []);
  const r = v.box[2] * .045;
  gPts.innerHTML = ids.map((id) => { const p = PTS[id]; return `<g class="pt" data-id="${id}" transform="translate(${p.x} ${p.y})"><circle class="hit" r="${r * 1.6}"/><circle class="halo" r="${r}"/><circle class="core" r="${r * .62}" style="--sw:${r * .14}"/></g>`; }).join('');
  gPts.querySelectorAll('.pt').forEach((g) => g.addEventListener('pointerdown', (e) => { e.preventDefault(); tapPoint(nearest(e) || g, e); }));
  stepUI();
}
function nearest(e) { // เลือกจุดที่ใกล้นิ้วที่สุด กันวงแตะซ้อนกัน
  let best = null, bd = 1e9;
  gPts.querySelectorAll('.pt').forEach((g) => { const r = g.querySelector('.core').getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (d < bd) { bd = d; best = g; } });
  return best;
}
function fitBox(b) { // ปรับกรอบให้พอดีอัตราส่วนเวที
  const el = $('#chart'), ar = el.clientWidth / Math.max(1, el.clientHeight); let [x, y, w, h] = b;
  if (w / h < ar) { const nw = h * ar; x -= (nw - w) / 2; w = nw; } else { const nh = w / ar; y -= (nh - h) / 2; h = nh; }
  return [x, y, w, h];
}
const zone = () => G.case.ans === 'care' ? [28, 50] : [55, 80];
function stepUI() {
  const c = G.case, id = c.seq[G.step], p = PTS[id], [z0, z1] = zone();
  setPanel(`<div class="step"><span>จุดที่ ${G.step + 1} / ${c.seq.length}</span><span>${c.ans === 'care' ? '⚠ ลงน้ำหนักเบา' : 'น้ำหนักปานกลาง'}</span></div>
    <div class="target">${p.n}</div><p class="desc">📍 ${p.d}</p>
    <div class="gauge"><div class="zone" style="left:${z0}%;width:${z1 - z0}%"></div><div class="fill" id="gFill"></div></div>
    <div class="glabels"><span>เบา</span><span>พอดี</span><span>แรงเกิน</span></div>
    <div class="gnote" id="gNote">แตะค้างที่จุดให้ถูกตำแหน่ง แล้วปล่อยเมื่อแรงกดอยู่ในแถบเขียว</div>`);
}
function tapPoint(g, e) {
  if (hold || G.step >= G.case.seq.length) return;
  const id = g.dataset.id, want = G.case.seq[G.step], p = PTS[id];
  if (g.classList.contains('done')) return;
  if (id !== want) {
    G.wrong++; G.combo = 0; comboUI(); g.classList.add('bad'); setTimeout(() => g.classList.remove('bad'), 600);
    if (p.danger) { loseHeart(); sfx.bad(); setMood('pain'); bubble('โอ๊ย!'); toast(`⚠ ${p.danger}`, 3400); if (G.hearts <= 0) return setTimeout(endDay, 1500); }
    else { sfx.bad(); toast(`ยังไม่ใช่ นั่นคือ “${p.n}” ลองอ่านตำแหน่งอีกครั้ง`); }
    if (G.wrong >= 2) gPts.querySelector(`[data-id="${want}"]`).classList.add('hint');
    return;
  }
  // เริ่มกดค้าง
  ac(); sfx.tap(); g.classList.add('press');
  const r = +g.querySelector('.halo').getAttribute('r'), C = 2 * Math.PI * r * 1.5;
  const ring = document.createElementNS(NS, 'circle'); ring.setAttribute('class', 'ring'); ring.setAttribute('r', r * 1.5); ring.setAttribute('stroke-width', r * .3); ring.setAttribute('stroke-dasharray', C); ring.setAttribute('stroke-dashoffset', C); ring.setAttribute('transform', `translate(${PTS[id].x} ${PTS[id].y}) rotate(-90)`); gFx.appendChild(ring);
  hold = { g, id, t0: performance.now(), v: 0, ring, C, r, pid: e.pointerId, rip: 0 };
  const up = () => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); release(); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  requestAnimationFrame(holdLoop);
}
function holdLoop(now) {
  if (!hold) return;
  const el = (now - hold.t0) / 1000; hold.v = Math.min(125, el / 1.7 * 100);
  const [z0, z1] = zone(), f = $('#gFill'); if (f) f.style.width = Math.min(100, hold.v) + '%';
  hold.ring.setAttribute('stroke-dashoffset', hold.C * (1 - Math.min(1, hold.v / 100)));
  hold.ring.setAttribute('stroke', hold.v > z1 ? '#d4473f' : hold.v >= z0 ? '#3fae6a' : '#e0761e');
  pressHum(true, hold.v);
  if (now - hold.rip > 380) { hold.rip = now; const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'ripple'); c.setAttribute('r', hold.r); c.setAttribute('stroke-width', hold.r * .12); c.setAttribute('cx', PTS[hold.id].x); c.setAttribute('cy', PTS[hold.id].y); gFx.appendChild(c); setTimeout(() => c.remove(), 950); }
  const n = $('#gNote'); if (n) n.textContent = hold.v > z1 ? 'แรงเกินไปแล้ว! ปล่อยเลย' : hold.v >= z0 ? 'พอดีแล้ว ปล่อยนิ้วได้' : 'ค่อย ๆ เพิ่มน้ำหนัก…';
  setMood(hold.v > z1 ? 'pain' : hold.v >= z0 ? 'happy' : 'calm');
  if (hold.v > z1 + 12 && !hold.ouch) { hold.ouch = 1; bubble('โอ๊ย เจ็บ!'); sfx.ouch(); navigator.vibrate && navigator.vibrate(80); }
  requestAnimationFrame(holdLoop);
}
function release() {
  if (!hold) return; const h = hold; hold = null; pressHum(false); h.ring.remove(); h.g.classList.remove('press');
  const [z0, z1] = zone(), v = h.v, mid = (z0 + z1) / 2, base = G.wrong ? 50 : 110;
  let q, txt;
  if (v < z0 * .5) { const n = $('#gNote'); if (n) n.textContent = 'แตะสั้นไป ต้องแตะค้างไว้เพื่อลงน้ำหนัก'; toast('แตะค้างไว้ แล้วปล่อยเมื่อเข็มอยู่ในแถบเขียว'); return; }
  if (v >= z0 && v <= z1) { const perfect = Math.abs(v - mid) <= (z1 - z0) * .22; q = perfect ? 1.5 : 1; txt = perfect ? 'เยี่ยม! น้ำหนักพอดีเป๊ะ' : 'ดี! ผู้ป่วยรู้สึกผ่อนคลาย'; G.combo++; perfect ? sfx.perfect() : sfx.good(); bubble(perfect ? 'อา… สบายจัง' : 'ดีขึ้นเยอะ'); setMood('happy'); }
  else if (v < z0) { q = .3; txt = 'เบาไปหน่อย กล้ามเนื้อยังไม่คลาย'; G.combo = 0; sfx.tap(); bubble('ยังตึงอยู่…'); setMood('calm'); }
  else { q = 0; txt = G.case.ans === 'care' ? 'แรงเกินไปสำหรับผู้ป่วยกลุ่มนี้!' : 'แรงเกินไป ผู้ป่วยเจ็บ'; G.combo = 0; sfx.ouch(); setMood('pain'); h.g.classList.add('bad'); }
  const pts = Math.round(base * q * mult()); if (pts) addScore(pts, base * q); comboUI();
  h.g.classList.add('done'); h.g.classList.remove('hint');
  if (q >= 1) { const r = h.g.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, q > 1 ? 26 : 14); }
  toast(`${txt}${pts ? ` +${pts}` : ''}`, 1200);
  G.step++; G.wrong = 0;
  if (G.step >= G.case.seq.length) setTimeout(afterMassage, 900); else setTimeout(stepUI, 450);
}
function afterMassage() {
  const c = G.case;
  if (c.quiz) {
    const opts = [c.quiz.a, ...c.quiz.w].sort(() => Math.random() - .5);
    setPanel(`<div class="teach"><div class="av">📜</div><div><div class="who">คำถามจากตำรา · โบนัส</div><div class="quizq">${c.quiz.q}</div></div></div><div class="choices">${opts.map((o) => `<button class="ch" data-o="${o}">${o}</button>`).join('')}</div>`);
    panel.querySelectorAll('.ch').forEach((b) => b.onclick = () => {
      const ok = b.dataset.o === c.quiz.a; panel.querySelectorAll('.ch').forEach((x) => { x.onclick = null; if (x.dataset.o === c.quiz.a) x.classList.add('right'); });
      if (ok) { addScore(Math.round(60 * mult()), 60); sfx.good(); } else { b.classList.add('wrong'); sfx.bad(); }
      setTimeout(finishPatient, 1100);
    });
  } else finishPatient();
}
function finishPatient() {
  const c = G.case, mx = maxFor(G.key), ratio = G.praw / mx, st = ratio >= .8 ? 3 : ratio >= .5 ? 2 : ratio > .15 ? 1 : 0;
  G.cur.pts = G.pscore; G.cur.stars = st; G.log[G.i] = G.cur;
  gPts.innerHTML = ''; zoomTo(FULL); setMood(G.cur.safe ? 'happy' : 'worried');
  if (st >= 2) { FX.burst(innerWidth / 2, innerHeight * .35, 30); sfx.win(); }
  const done = G.i + 1 >= G.list.length || G.hearts <= 0;
  setPanel(`<div class="stars">${starStr(st)}</div>
    <div class="teach"><div class="av">🧓</div><div><div class="who">ครูหมอทองคำ</div><p>${c.ans === 'no' ? (G.cur.safe ? `ดีมาก การไม่นวดก็คือการดูแลผู้ป่วยอย่างหนึ่ง ${c.name} ได้รับคำแนะนำและส่งต่อแล้ว` : 'คราวหน้าต้องอ่านอาการให้ละเอียด ถ้ามีข้อห้ามต้องไม่นวด') : `${c.name} รู้สึกเบาตัวขึ้นมาก ได้ ${G.pscore} คะแนน`}</p></div></div>
    ${c.tip ? `<div class="tip">🌿 <b>คำแนะนำหลังนวด</b> ${c.tip}</div>` : ''}
    <button class="btn pri next" id="nx">${done ? 'ดูผลวันนี้' : 'เรียกรายต่อไป'}</button>`);
  $('#nx').onclick = () => { G.i++; done ? endDay() : nextPatient(); };
}

// ---------- สรุปวัน ----------
const RANKS = ['หมอนวดฝึกหัด', 'หมอนวดฝีมือดี', 'หมอนวดชำนาญการ', 'ปรมาจารย์แห่งศาลานวด'];
function endDay() {
  pressHum(false); if (hold) { hold.ring.remove(); hold = null; }
  const ratio = G.raw / G.max, failed = G.hearts <= 0, st = failed ? 0 : ratio >= .75 ? 3 : ratio >= .5 ? 2 : 1;
  const r = save.days[G.day] || {}; const newBest = G.score > (r.best || 0);
  save.days[G.day] = { best: Math.max(r.best || 0, G.score), stars: Math.max(r.stars || 0, st) }; persist();
  const safeN = G.log.filter((l) => l && l.safe).length;
  track('massage_day_end', { day: G.day + 1, score: G.score, stars: st });
  const rank = failed ? 'ต้องทบทวนเรื่องความปลอดภัย' : RANKS[G.day === 2 && st === 3 ? 3 : st - 1];
  $('#ecard').innerHTML = `<div class="sub" style="color:#9a6a2a">สรุปวันที่ ${G.day + 1} · ${DAYS[G.day].t}</div>
    <h2>${failed ? 'หัวใจหมดแล้ว…' : 'ปิดศาลาวันนี้'}</h2><div class="stars">${starStr(st)}</div>
    <div class="rank">${rank}</div>
    <div style="font-family:Chonburi;font-size:34px;color:#7a3a10">${G.score}${newBest ? ' <small style="font-family:Mitr;font-size:13px;color:#1f7a45">สถิติใหม่!</small>' : ''}</div>
    <div style="font-size:13.5px;color:#7a5a30">คัดกรองปลอดภัย ${safeN}/${G.log.filter(Boolean).length} ราย</div>
    <table class="etab">${G.list.map((k, i) => { const l = G.log[i], c = CASES[k]; return `<tr><td>${l ? (l.safe ? '✅' : '⚠️') : '·'} ${c.name} <small style="color:#9a7a50">${{ ok: 'นวดได้', care: 'ระวัง', no: 'ห้ามนวด' }[c.ans]}</small></td><td>${l ? starStr(l.stars) : '-'}</td></tr>`; }).join('')}</table>
    <div class="ebtns"><button class="btn" id="eAgain">เล่นวันนี้อีกครั้ง</button>${G.day < DAYS.length - 1 && !failed ? '<button class="btn pri" id="eNext">วันถัดไป</button>' : '<button class="btn pri" id="eMenu">กลับหน้าเลือกวัน</button>'}</div>`;
  show('end'); if (!failed) { FX.rain(st * 30); sfx.win(); sfx.gong(); } else sfx.bad();
  $('#eAgain').onclick = () => startDay(G.day);
  const n = $('#eNext'); if (n) n.onclick = () => startDay(G.day + 1);
  const m = $('#eMenu'); if (m) m.onclick = () => { renderDays(); show('days'); };
}

// ทางลัดทดสอบ
window.TM = { G, startDay, nextPatient, decide: (a) => decide(a, panel.querySelector(`[data-a="${a}"]`)), startMassage, CASES, PTS };
