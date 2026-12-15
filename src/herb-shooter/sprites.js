// สไปรต์แบบเวกเตอร์ละเอียด วาดครั้งเดียวตอนโหลดลงแคนวาสความละเอียดสูง แล้วนำไปวาดซ้ำทุกเฟรม
// ไล่เฉด แสงขอบ เงา ลายพื้นผิว ไม่ใช้ภาพพิกเซล
(function () {
  'use strict';
  const R = 3; // วาดละเอียด 3 เท่าของหน่วยในเกม
  let seed = 7;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const TAU = Math.PI * 2;

  function mk(w, h, fn) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * R); c.height = Math.ceil(h * R);
    const g = c.getContext('2d');
    g.scale(R, R); g.translate(w / 2, h / 2);
    fn(g, w, h);
    c.w = w; c.h = h;
    return c;
  }
  const lg = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => gr.addColorStop(Array.isArray(s) ? s[0] : i / (stops.length - 1), Array.isArray(s) ? s[1] : s)); return gr; };
  const rg = (g, x0, y0, r0, x1, y1, r1, stops) => { const gr = g.createRadialGradient(x0, y0, r0, x1, y1, r1); stops.forEach((s, i) => gr.addColorStop(Array.isArray(s) ? s[0] : i / (stops.length - 1), Array.isArray(s) ? s[1] : s)); return gr; };

  // ลายพื้นผิวจุด ๆ ในรูปทรงที่ clip ไว้
  function speckle(g, rr, n, cols, sz) {
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * rr;
      g.fillStyle = cols[(rnd() * cols.length) | 0];
      g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, sz * (0.4 + rnd()), 0, TAU); g.fill();
    }
  }
  function eye(g, x, y, r, iris, angry, dir) {
    g.save();
    g.fillStyle = rg(g, x, y, 0, x, y, r * 2.2, [[0, iris + 'aa'], [1, iris + '00']]);
    g.beginPath(); g.arc(x, y, r * 2.2, 0, TAU); g.fill();
    g.fillStyle = rg(g, x - r * .3, y - r * .3, 0, x, y, r, [[0, '#fffbe8'], [0.45, iris], [1, '#3a0508']]);
    g.beginPath(); g.ellipse(x, y, r, r * .78, 0, 0, TAU); g.fill();
    g.fillStyle = '#120204'; g.beginPath(); g.ellipse(x, y + r * .05, r * .28, r * .6, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x - r * .35, y - r * .3, r * .22, 0, TAU); g.fill();
    if (angry) { // คิ้วโกรธ
      g.strokeStyle = 'rgba(20,0,10,.85)'; g.lineWidth = r * .45; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - r * 1.1 * dir, y - r * 1.2); g.lineTo(x + r * 0.9 * dir, y - r * 0.55); g.stroke();
    }
    g.restore();
  }
  function rim(g, path, col, w) { g.save(); g.clip(path); g.strokeStyle = col; g.lineWidth = w; g.stroke(path); g.restore(); }

  // ---------- ยานผู้เล่น โอสถ-01 ----------
  function ship() {
    return mk(56, 62, (g) => {
      g.translate(0, 2);
      // เงาใต้ยาน
      g.save(); g.filter = 'blur(3px)'; g.fillStyle = 'rgba(0,0,0,.45)';
      g.beginPath(); g.ellipse(3, 8, 22, 22, 0, 0, TAU); g.fill(); g.restore();
      // ปีกใบไม้ซ้ายขวา
      for (const s of [-1, 1]) {
        g.save(); g.scale(s, 1);
        const wing = new Path2D('M5 -2 C14 -6 24 0 27 12 C28 18 26 22 24 24 C18 18 12 16 5 16 Z');
        g.fillStyle = lg(g, 4, -4, 26, 24, ['#d8ffd0', '#58c46a', '#1f7a3c', '#0d3d22']);
        g.fill(wing);
        g.save(); g.clip(wing);
        g.strokeStyle = 'rgba(255,226,140,.85)'; g.lineWidth = .7;
        g.beginPath(); g.moveTo(6, 6); g.quadraticCurveTo(16, 6, 25, 20); g.stroke();
        g.lineWidth = .45; g.strokeStyle = 'rgba(255,230,160,.6)';
        for (let i = 0; i < 4; i++) { const t = 9 + i * 4; g.beginPath(); g.moveTo(t, 6 + i * 2.2); g.lineTo(t + 3, -1 + i * 3.4); g.moveTo(t, 6 + i * 2.2); g.lineTo(t - 1, 12 + i * 2); g.stroke(); }
        g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(13, 1, 8, 2.5, .35, 0, TAU); g.fill();
        g.restore();
        rim(g, wing, 'rgba(230,255,220,.9)', 1.2);
        g.strokeStyle = 'rgba(6,40,20,.8)'; g.lineWidth = .6; g.stroke(wing);
        // ปลายปีกทอง + ไฟนำทาง
        g.fillStyle = lg(g, 22, 10, 28, 24, ['#fff0b0', '#d39a2a', '#6b4210']);
        g.beginPath(); g.moveTo(24.5, 12); g.lineTo(28.5, 13); g.lineTo(27, 26); g.lineTo(23.5, 24); g.closePath(); g.fill();
        g.fillStyle = s < 0 ? '#ff5050' : '#50ff9a';
        g.beginPath(); g.arc(26.6, 25, 1.1, 0, TAU); g.fill();
        // ห้องเครื่องยนต์
        g.fillStyle = lg(g, 6, 0, 14, 0, ['#3a434c', '#c9d3dc', '#5b6670', '#1c2228']);
        g.beginPath(); g.roundRect(7, 8, 7, 18, 3); g.fill();
        g.fillStyle = '#1a1f24'; g.beginPath(); g.roundRect(7.6, 23, 5.8, 4, 1.5); g.fill();
        g.fillStyle = rg(g, 10.5, 26, 0, 10.5, 26, 4, ['#fff6d0', '#ffb040', 'rgba(255,90,20,0)']);
        g.beginPath(); g.arc(10.5, 26, 4, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,220,150,.7)'; g.lineWidth = .5; g.beginPath(); g.moveTo(8, 12); g.lineTo(13, 12); g.moveTo(8, 16); g.lineTo(13, 16); g.stroke();
        // ปืนใบไม้
        g.fillStyle = lg(g, 14, -8, 17, -8, ['#5c666f', '#e8eef3', '#3a434b']);
        g.beginPath(); g.roundRect(14.2, -6, 2.6, 12, 1); g.fill();
        g.fillStyle = '#9dffb0'; g.beginPath(); g.arc(15.5, -6.2, 1, 0, TAU); g.fill();
        g.restore();
      }
      // ลำตัวหลัก
      const hull = new Path2D('M0 -29 C4 -22 7 -10 7.5 2 C8 12 7 20 4.5 26 L-4.5 26 C-7 20 -8 12 -7.5 2 C-7 -10 -4 -22 0 -29 Z');
      g.fillStyle = lg(g, -8, 0, 8, 0, ['#4b5661', '#cfd9e2', '#ffffff', '#aab6c1', '#56616c', '#2b333b']);
      g.fill(hull);
      g.save(); g.clip(hull);
      g.fillStyle = lg(g, 0, -30, 0, 26, ['rgba(255,255,255,.35)', 'rgba(255,255,255,0)', 'rgba(0,0,0,.35)']); g.fillRect(-9, -30, 18, 57);
      g.strokeStyle = 'rgba(30,40,50,.55)'; g.lineWidth = .45;
      for (const y of [-14, 8, 16]) { g.beginPath(); g.moveTo(-8, y); g.quadraticCurveTo(0, y + 2, 8, y); g.stroke(); }
      g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 24); g.stroke();
      // แถบทอง
      g.fillStyle = lg(g, -6, 0, 6, 0, ['#7a4c12', '#ffe39a', '#c98a24', '#6b3f0c']);
      g.beginPath(); g.moveTo(-7.5, 3); g.lineTo(7.5, 3); g.lineTo(7.2, 6); g.lineTo(-7.2, 6); g.fill();
      g.restore();
      rim(g, hull, 'rgba(255,255,255,.8)', 1);
      g.strokeStyle = 'rgba(10,16,24,.85)'; g.lineWidth = .6; g.stroke(hull);
      // ห้องนักบินทรงหยดน้ำ
      const can = new Path2D('M0 -21 C3.4 -16 4.4 -10 4 -5 C3.4 -1 -3.4 -1 -4 -5 C-4.4 -10 -3.4 -16 0 -21 Z');
      g.fillStyle = lg(g, -4, -20, 4, -2, ['#d8fffb', '#38d6d0', '#0b5a74', '#042436']); g.fill(can);
      g.save(); g.clip(can);
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-1.4, -14, 1.1, 4.5, .2, 0, TAU); g.fill();
      g.fillStyle = 'rgba(120,255,240,.35)'; g.beginPath(); g.ellipse(1.5, -5, 2.5, 1.5, 0, 0, TAU); g.fill();
      g.restore();
      g.strokeStyle = '#0d1820'; g.lineWidth = .7; g.stroke(can);
      // สัญลักษณ์ใบไม้หัวยาน
      g.fillStyle = '#7dffa0'; g.beginPath(); g.moveTo(0, -27); g.quadraticCurveTo(1.6, -25, 0, -23); g.quadraticCurveTo(-1.6, -25, 0, -27); g.fill();
      // หัวฉีดกลาง
      g.fillStyle = lg(g, -4, 0, 4, 0, ['#20262c', '#8d98a2', '#1a1f24']); g.beginPath(); g.roundRect(-4, 24, 8, 4, 1.5); g.fill();
    });
  }

  // ---------- ศัตรู: ไวรัส ----------
  function virus(r, cols, spikes, eyeCol, mean) {
    const sz = r * 2 + 22;
    return mk(sz, sz, (g) => {
      // หนามโปรตีน
      for (let i = 0; i < spikes; i++) {
        const a = i / spikes * TAU + (i % 2) * .08, L = r + 5 + (i % 2 ? 1.5 : 4);
        g.save(); g.rotate(a);
        g.strokeStyle = lg(g, r - 2, 0, L, 0, [cols[2], cols[1]]); g.lineWidth = 2.2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(r - 2, 0); g.quadraticCurveTo(r + 2, 1.2, L - 2, 0); g.stroke();
        g.fillStyle = rg(g, L - 2.6, -1, 0, L - 2, 0, 3.4, [cols[3], cols[0], cols[2]]);
        g.beginPath(); g.ellipse(L - 2, 0, 3.2, 2.5, 0, 0, TAU); g.fill();
        g.restore();
      }
      const body = new Path2D(); body.arc(0, 0, r, 0, TAU);
      g.fillStyle = rg(g, -r * .35, -r * .4, r * .1, 0, 0, r, [cols[3], cols[0], cols[1], cols[2]]);
      g.fill(body);
      g.save(); g.clip(body);
      speckle(g, r, r * 3, ['rgba(0,0,0,.18)', 'rgba(255,255,255,.12)', 'rgba(0,30,10,.15)'], r * .12);
      for (let i = 0; i < 6; i++) { // หลุมเซลล์
        const a = rnd() * TAU, d = rnd() * r * .8;
        g.fillStyle = rg(g, Math.cos(a) * d, Math.sin(a) * d, 0, Math.cos(a) * d, Math.sin(a) * d, r * .22, ['rgba(0,0,0,.35)', 'rgba(0,0,0,0)']);
        g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * .22, 0, TAU); g.fill();
      }
      g.fillStyle = rg(g, 0, r * .6, 0, 0, r * .6, r * 1.1, ['rgba(0,0,0,0)', 'rgba(0,0,0,.45)']); g.fillRect(-r, -r, r * 2, r * 2);
      g.restore();
      rim(g, body, 'rgba(255,255,255,.55)', 1.4);
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-r * .38, -r * .5, r * .3, r * .14, -.6, 0, TAU); g.fill();
      // ใบหน้า
      eye(g, -r * .33, -r * .02, r * .22, eyeCol, mean, 1);
      eye(g, r * .33, -r * .02, r * .22, eyeCol, mean, -1);
      g.strokeStyle = 'rgba(20,0,8,.8)'; g.lineWidth = r * .09; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-r * .3, r * .42); g.quadraticCurveTo(0, r * (mean ? .3 : .55), r * .3, r * .42); g.stroke();
      if (mean) { g.fillStyle = '#fff6e0'; for (const x of [-.18, .12]) { g.beginPath(); g.moveTo(r * x, r * .37); g.lineTo(r * (x + .06), r * .5); g.lineTo(r * (x + .12), r * .36); g.fill(); } }
    });
  }

  // ---------- แบคทีเรียแท่ง ----------
  function bacteria(L, W, cols) {
    return mk(L + 26, W + 30, (g) => {
      // หนวดแส้
      g.strokeStyle = 'rgba(255,190,230,.55)'; g.lineWidth = 1; g.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const sx = -L / 2 + rnd() * L, sy = (i % 2 ? 1 : -1) * W / 2;
        g.beginPath(); g.moveTo(sx, sy);
        for (let k = 1; k <= 4; k++) g.quadraticCurveTo(sx + (k % 2 ? 5 : -5), sy + Math.sign(sy) * (k * 3 - 1.5), sx + (rnd() - .5) * 3, sy + Math.sign(sy) * k * 3.2);
        g.stroke();
      }
      const body = new Path2D(); body.roundRect(-L / 2, -W / 2, L, W, W / 2);
      g.fillStyle = lg(g, 0, -W / 2, 0, W / 2, [cols[3], cols[0], cols[1], cols[2]]); g.fill(body);
      g.save(); g.clip(body);
      for (let i = 0; i < 16; i++) { // ไรโบโซม/เม็ดในเซลล์
        const x = -L / 2 + 3 + rnd() * (L - 6), y = (rnd() - .5) * (W - 5);
        g.fillStyle = rg(g, x, y, 0, x, y, 1.8, ['rgba(255,240,255,.75)', 'rgba(120,20,90,.5)', 'rgba(0,0,0,0)']);
        g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill();
      }
      g.strokeStyle = 'rgba(80,0,60,.35)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-L / 2 + 6, 1); g.bezierCurveTo(-L / 6, -4, L / 6, 5, L / 2 - 6, 0); g.stroke();
      g.restore();
      g.strokeStyle = 'rgba(255,220,250,.75)'; g.lineWidth = 1.6; g.stroke(body);
      rim(g, body, 'rgba(255,255,255,.5)', 2.4);
      g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.roundRect(-L / 2 + 5, -W / 2 + 2, L - 14, 2.2, 1.1); g.fill();
      eye(g, L / 2 - 9, -1.5, 2.6, '#ffe14a', true, -1); eye(g, L / 2 - 15, -1.5, 2.3, '#ffe14a', true, 1);
    });
  }

  // ---------- ฟองลมท้องอืด ----------
  function bubble(r, mini) {
    return mk(r * 2 + 8, r * 2 + 8, (g) => {
      const b = new Path2D(); b.arc(0, 0, r, 0, TAU);
      g.fillStyle = rg(g, 0, 0, r * .2, 0, 0, r, ['rgba(220,255,140,.12)', 'rgba(170,220,60,.28)', 'rgba(120,170,30,.7)']); g.fill(b);
      g.save(); g.clip(b);
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = 'rgba(255,120,220,.35)'; g.lineWidth = r * .14; g.beginPath(); g.arc(r * .1, r * .15, r * .85, .2, 1.9); g.stroke();
      g.strokeStyle = 'rgba(90,220,255,.35)'; g.beginPath(); g.arc(-r * .1, r * .05, r * .9, 2.2, 3.6); g.stroke();
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = 'rgba(255,255,200,.3)'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, r * .45, .5, 4.5); g.stroke();
      g.restore();
      g.strokeStyle = 'rgba(240,255,200,.85)'; g.lineWidth = 1.1; g.stroke(b);
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-r * .42, -r * .45, r * .24, r * .12, -.7, 0, TAU); g.fill();
      g.beginPath(); g.arc(-r * .15, -r * .68, r * .06, 0, TAU); g.fill();
      if (!mini) {
        g.fillStyle = '#2a3a08';
        g.beginPath(); g.ellipse(-r * .28, 0, r * .1, r * .15, 0, 0, TAU); g.ellipse(r * .28, 0, r * .1, r * .15, 0, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,140,160,.5)'; g.beginPath(); g.ellipse(-r * .45, r * .25, r * .14, r * .08, 0, 0, TAU); g.ellipse(r * .45, r * .25, r * .14, r * .08, 0, 0, TAU); g.fill();
        g.strokeStyle = '#2a3a08'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, r * .2, r * .18, .3, Math.PI - .3); g.stroke();
      }
    });
  }

  // ---------- ยุงลาย (ลำตัว ปีกวาดสดในเกม) ----------
  function mosquito(s) {
    return mk(46 * s, 50 * s, (g) => {
      g.scale(s, s);
      g.lineCap = 'round';
      // ขา 6 ขาลายขาวดำ
      const legs = [[-3, -2, -16, -12, -20, -20], [-3, 1, -19, 0, -24, 6], [-3, 3, -14, 12, -18, 22], [3, -2, 16, -12, 20, -20], [3, 1, 19, 0, 24, 6], [3, 3, 14, 12, 18, 22]];
      for (const L of legs) {
        g.strokeStyle = '#141018'; g.lineWidth = 1.3;
        g.beginPath(); g.moveTo(L[0], L[1]); g.quadraticCurveTo(L[2], L[3], L[4], L[5]); g.stroke();
        g.strokeStyle = '#f4f4f4'; g.lineWidth = 1.4; g.setLineDash([1.2, 2.6]);
        g.beginPath(); g.moveTo(L[0], L[1]); g.quadraticCurveTo(L[2], L[3], L[4], L[5]); g.stroke(); g.setLineDash([]);
      }
      // ท้องเป็นปล้อง
      for (let i = 0; i < 6; i++) {
        const y = 5 + i * 3.1, w = 4.2 - i * .45;
        g.fillStyle = lg(g, -w, 0, w, 0, ['#0b0910', '#3c3646', '#0b0910']);
        g.beginPath(); g.ellipse(0, y, w, 2.1, 0, 0, TAU); g.fill();
        g.fillStyle = 'rgba(245,245,250,.9)'; g.beginPath(); g.ellipse(0, y + 1.3, w * .9, .55, 0, 0, TAU); g.fill();
      }
      // อก ลายพิณขาว (ลักษณะยุงลาย)
      g.fillStyle = rg(g, -1, -2, 0, 0, 0, 6, ['#4a4252', '#17131c', '#050407']);
      g.beginPath(); g.ellipse(0, 0, 5.2, 5.8, 0, 0, TAU); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = .8;
      g.beginPath(); g.moveTo(-2.2, -3.5); g.quadraticCurveTo(-3.4, 0, -1.2, 3); g.moveTo(2.2, -3.5); g.quadraticCurveTo(3.4, 0, 1.2, 3); g.moveTo(0, -4); g.lineTo(0, 3); g.stroke();
      // หัว ตาแดง งวง
      g.fillStyle = rg(g, -1, -9, 0, 0, -8, 3.4, ['#3a3440', '#060508']); g.beginPath(); g.arc(0, -8, 3.2, 0, TAU); g.fill();
      for (const sx of [-1, 1]) { g.fillStyle = rg(g, sx * 1.6, -8.8, 0, sx * 1.8, -8.4, 1.9, ['#ffd0d0', '#ff2a3a', '#5a0010']); g.beginPath(); g.arc(sx * 1.8, -8.4, 1.8, 0, TAU); g.fill(); }
      g.strokeStyle = '#1a1520'; g.lineWidth = .9; g.beginPath(); g.moveTo(0, -11); g.lineTo(0, -21); g.stroke();
      g.strokeStyle = '#4a4050'; g.lineWidth = .5; g.beginPath(); g.moveTo(-1, -11); g.quadraticCurveTo(-5, -15, -4, -19); g.moveTo(1, -11); g.quadraticCurveTo(5, -15, 4, -19); g.stroke();
    });
  }
  function wing() {
    return mk(24, 10, (g) => {
      const p = new Path2D('M-12 0 C-6 -5 6 -5 12 0 C6 4 -6 4 -12 0 Z');
      g.fillStyle = lg(g, -12, 0, 12, 0, ['rgba(200,230,255,.55)', 'rgba(255,200,255,.25)', 'rgba(180,255,240,.4)']); g.fill(p);
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .4; g.stroke(p);
      g.beginPath(); g.moveTo(-12, 0); g.lineTo(11, -.5); g.moveTo(-6, -.3); g.lineTo(2, -3.4); g.moveTo(-2, 0); g.lineTo(6, 2.6); g.stroke();
    });
  }

  // ---------- ฝุ่นจิ๋ว PM2.5 ----------
  function pm(r) {
    return mk(r * 2 + 8, r * 2 + 8, (g) => {
      for (let i = 0; i < 7; i++) {
        const a = rnd() * TAU, d = rnd() * r * .5, rr = r * (.4 + rnd() * .35);
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        const p = new Path2D(); const n = 7;
        for (let k = 0; k < n; k++) { const aa = k / n * TAU, q = rr * (.7 + rnd() * .45); k ? p.lineTo(x + Math.cos(aa) * q, y + Math.sin(aa) * q) : p.moveTo(x + Math.cos(aa) * q, y + Math.sin(aa) * q); }
        p.closePath();
        g.fillStyle = rg(g, x - rr * .3, y - rr * .3, 0, x, y, rr, ['#8a8075', '#3e3832', '#141110']); g.fill(p);
        g.strokeStyle = 'rgba(255,120,40,.5)'; g.lineWidth = .5; g.stroke(p);
      }
      g.fillStyle = rg(g, 0, 0, 0, 0, 0, r * .5, ['rgba(255,150,60,.7)', 'rgba(255,80,20,0)']); g.beginPath(); g.arc(0, 0, r * .5, 0, TAU); g.fill();
      eye(g, -r * .25, 0, r * .16, '#ff7020', true, 1); eye(g, r * .25, 0, r * .16, '#ff7020', true, -1);
    });
  }

  // ---------- หมอกควันปีศาจ ----------
  function smog(r) {
    return mk(r * 2.6, r * 2.2, (g) => {
      const puffs = [[0, 0, 1], [-.6, .15, .62], [.6, .15, .62], [-.35, -.45, .55], [.38, -.42, .5], [0, .5, .55], [-.85, -.2, .4], [.85, -.25, .4]];
      for (const [x, y, s] of puffs) {
        g.fillStyle = rg(g, (x - .15 * s) * r, (y - .25 * s) * r, 0, x * r, y * r, s * r * .75, ['#a49a94', '#5a5250', '#24201f']);
        g.beginPath(); g.arc(x * r, y * r, s * r * .75, 0, TAU); g.fill();
      }
      g.globalCompositeOperation = 'source-atop';
      speckle(g, r, 60, ['rgba(0,0,0,.2)', 'rgba(255,255,255,.08)'], r * .07);
      g.globalCompositeOperation = 'source-over';
      eye(g, -r * .3, -r * .05, r * .14, '#ff2020', true, 1); eye(g, r * .3, -r * .05, r * .14, '#ff2020', true, -1);
      g.fillStyle = rg(g, 0, r * .32, 0, 0, r * .32, r * .3, ['#ffb040', '#c02010', 'rgba(60,0,0,0)']);
      g.beginPath(); g.ellipse(0, r * .32, r * .26, r * .12, 0, 0, TAU); g.fill();
    });
  }

  // ---------- ซูเปอร์บั๊ก เชื้อดื้อยา เกราะหกเหลี่ยม ----------
  function superbug(r) {
    return mk(r * 2 + 16, r * 2 + 16, (g) => {
      for (let i = 0; i < 6; i++) { // หนามเกราะ
        g.save(); g.rotate(i / 6 * TAU + TAU / 12);
        g.fillStyle = lg(g, r * .8, 0, r + 7, 0, ['#3a2060', '#b48cff', '#2a1648']);
        g.beginPath(); g.moveTo(r * .8, -3.5); g.lineTo(r + 7, 0); g.lineTo(r * .8, 3.5); g.fill(); g.restore();
      }
      const hex = new Path2D(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; i ? hex.lineTo(Math.cos(a) * r, Math.sin(a) * r) : hex.moveTo(Math.cos(a) * r, Math.sin(a) * r); } hex.closePath();
      g.fillStyle = rg(g, -r * .3, -r * .4, 0, 0, 0, r * 1.1, ['#c8a8ff', '#6a3ec0', '#2a1058', '#100420']); g.fill(hex);
      g.save(); g.clip(hex);
      g.strokeStyle = 'rgba(20,0,40,.6)'; g.lineWidth = 1;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * r * .45, Math.sin(a) * r * .45); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); }
      g.strokeStyle = 'rgba(220,200,255,.35)'; g.lineWidth = .7;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .08; g.beginPath(); g.moveTo(Math.cos(a) * r * .5, Math.sin(a) * r * .5); g.lineTo(Math.cos(a) * r * .95, Math.sin(a) * r * .95); g.stroke(); }
      g.restore();
      g.strokeStyle = 'rgba(230,210,255,.8)'; g.lineWidth = 1.2; g.stroke(hex);
      const core = r * .45;
      g.fillStyle = rg(g, 0, 0, 0, 0, 0, core * 1.6, ['rgba(150,255,120,.9)', 'rgba(60,200,60,.4)', 'rgba(0,80,0,0)']); g.beginPath(); g.arc(0, 0, core * 1.6, 0, TAU); g.fill();
      g.fillStyle = rg(g, -core * .3, -core * .3, 0, 0, 0, core, ['#f0ffe0', '#6cff5a', '#0a6a1a']); g.beginPath(); g.arc(0, 0, core, 0, TAU); g.fill();
      g.fillStyle = '#062a0a'; g.beginPath(); g.ellipse(0, 0, core * .25, core * .7, 0, 0, TAU); g.fill();
    });
  }

  // ---------- โอ่งน้ำขัง แหล่งเพาะพันธุ์ยุง ----------
  function jar() {
    return mk(46, 50, (g) => {
      const body = new Path2D('M-12 -16 C-22 -10 -22 12 -12 20 L12 20 C22 12 22 -10 12 -16 Z');
      g.fillStyle = lg(g, -20, 0, 20, 0, ['#3a1c0c', '#9a5a2a', '#e0a060', '#8a4a20', '#2a1206']); g.fill(body);
      g.save(); g.clip(body);
      g.strokeStyle = 'rgba(255,220,150,.5)'; g.lineWidth = .8;
      for (const y of [-6, 2, 10]) { g.beginPath(); g.moveTo(-20, y); g.quadraticCurveTo(0, y + 3, 20, y); g.stroke(); }
      g.strokeStyle = 'rgba(30,10,0,.6)'; g.lineWidth = .7; g.beginPath(); g.moveTo(8, -14); g.lineTo(5, -4); g.lineTo(9, 4); g.stroke();
      g.restore();
      g.fillStyle = lg(g, -13, -20, 13, -20, ['#4a2610', '#c27a3a', '#5a2c10']); g.beginPath(); g.ellipse(0, -17, 13, 4.2, 0, 0, TAU); g.fill();
      g.fillStyle = rg(g, -3, -18, 0, 0, -17, 10, ['#9ff0ff', '#2a8aa8', '#0a3040']); g.beginPath(); g.ellipse(0, -17, 10.5, 3, 0, 0, TAU); g.fill();
      g.strokeStyle = '#1a1010'; g.lineWidth = .7;
      for (const [x, y] of [[-4, -17], [2, -18], [5, -16.4]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1, y - 1, x + 2, y); g.stroke(); }
      eye(g, -5, 4, 2.6, '#ff4040', true, 1); eye(g, 5, 4, 2.6, '#ff4040', true, -1);
    });
  }

  // ---------- กระสุน / แสง ----------
  function glow(col, r, core) {
    return mk(r * 2, r * 2, (g) => {
      g.fillStyle = rg(g, 0, 0, 0, 0, 0, r, [[0, core || '#ffffff'], [.25, col], [1, 'rgba(0,0,0,0)']]);
      g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    });
  }
  function bolt(col, w, h) { // กระสุนยาวเรือง ชี้ขึ้น
    return mk(w * 3, h + w * 2, (g) => {
      g.fillStyle = rg(g, 0, 0, 0, 0, 0, w * 1.5, [[0, col + 'aa'], [1, col + '00']]);
      g.save(); g.scale(1, (h / 2 + w) / (w * 1.5)); g.beginPath(); g.arc(0, 0, w * 1.5, 0, TAU); g.fill(); g.restore();
      g.fillStyle = lg(g, 0, -h / 2, 0, h / 2, ['#ffffff', col, col + '00']);
      g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, -h * .15, w / 4, h / 3, 0, 0, TAU); g.fill();
    });
  }
  function leafShot() {
    return mk(10, 20, (g) => {
      g.fillStyle = rg(g, 0, 0, 0, 0, 0, 9, ['rgba(160,255,140,.7)', 'rgba(60,220,90,0)']); g.beginPath(); g.ellipse(0, 0, 5, 10, 0, 0, TAU); g.fill();
      g.fillStyle = lg(g, -2, -7, 2, 7, ['#ffffff', '#b8ff9a', '#2fc85a']);
      g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(3.2, -1, 0, 7); g.quadraticCurveTo(-3.2, -1, 0, -8); g.fill();
      g.strokeStyle = 'rgba(255,255,220,.8)'; g.lineWidth = .4; g.beginPath(); g.moveTo(0, -7); g.lineTo(0, 6); g.stroke();
    });
  }
  function enemyShot(col, core) { // กระสุนศัตรูแดงยาวเรือง
    return mk(14, 26, (g) => {
      g.fillStyle = rg(g, 0, 0, 0, 0, 0, 7, [[0, col + 'cc'], [1, col + '00']]);
      g.save(); g.scale(1, 1.8); g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); g.restore();
      g.fillStyle = lg(g, 0, -8, 0, 8, [core, col, col]);
      g.beginPath(); g.ellipse(0, 0, 2.2, 7, 0, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 2, 1, 3.4, 0, 0, TAU); g.fill();
    });
  }
  function orb(col, r) {
    return mk(r * 3.2, r * 3.2, (g) => {
      g.fillStyle = rg(g, 0, 0, 0, 0, 0, r * 1.6, [[0, col + 'bb'], [1, col + '00']]); g.beginPath(); g.arc(0, 0, r * 1.6, 0, TAU); g.fill();
      g.fillStyle = rg(g, -r * .3, -r * .3, 0, 0, 0, r, ['#ffffff', col, col]); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    });
  }
  function soft(col, r) { // ควัน/ไฟนุ่ม ๆ
    return mk(r * 2, r * 2, (g) => {
      g.fillStyle = rg(g, 0, 0, 0, 0, 0, r, [[0, col], [.5, col.replace(/[\d.]+\)$/, '0.35)')], [1, col.replace(/[\d.]+\)$/, '0)')]]);
      g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    });
  }

  // ---------- ไอเท็มสมุนไพร (แคปซูลแก้วเรืองแสง ภายในเป็นภาพสมุนไพร) ----------
  const herbArt = {
    fa(g) { // ใบฟ้าทะลายโจรเรียวยาวคู่กัน
      g.strokeStyle = '#2e6a20'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 9); g.lineTo(0, -8); g.stroke();
      for (const [y, s] of [[-2, -1], [-2, 1], [4, -1], [4, 1]]) { g.save(); g.translate(0, y); g.scale(s, 1); g.rotate(-.9); g.fillStyle = lg(g, 0, 0, 9, 0, ['#2f8f2f', '#8fe070']); g.beginPath(); g.ellipse(5, 0, 6, 1.8, 0, 0, TAU); g.fill(); g.restore(); }
      g.fillStyle = '#9fe07a'; g.beginPath(); g.ellipse(0, -8, 1.6, 3, 0, 0, TAU); g.fill();
    },
    khamin(g) { // เหง้าขมิ้น หน้าตัดสีส้ม
      g.fillStyle = lg(g, -8, 0, 8, 0, ['#8a5a2a', '#c8904a', '#7a4a1a']); g.beginPath(); g.ellipse(-2, 2, 8, 4, .3, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(4, -3, 5, 2.6, -.6, 0, TAU); g.fill();
      g.fillStyle = rg(g, 6, -4, 0, 6, -4, 3, ['#ffe070', '#ff9a00', '#c05a00']); g.beginPath(); g.ellipse(7, -5, 2.6, 2.2, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(60,30,0,.6)'; g.lineWidth = .5; for (const x of [-6, -2, 2]) { g.beginPath(); g.moveTo(x, -1); g.lineTo(x + 1, 5); g.stroke(); }
    },
    khing(g) { // แง่งขิง
      g.fillStyle = lg(g, -8, -6, 8, 6, ['#fff0c0', '#e2b86a', '#a8783a']);
      for (const [x, y, rx, ry, a] of [[-2, 3, 7, 3.6, 0], [-5, -3, 2.6, 4, -.4], [3, -3, 2.6, 4.4, .3], [6, 3, 3, 2.4, 0]]) { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(120,70,20,.6)'; g.lineWidth = .5; for (const x of [-6, -2, 2]) { g.beginPath(); g.arc(x, 3, 2, 0, Math.PI); g.stroke(); }
    },
    krachai(g) { // รากกระชายเป็นกระจุกนิ้ว
      for (let i = 0; i < 5; i++) { g.save(); g.rotate(-.6 + i * .3); g.fillStyle = lg(g, 0, -2, 0, 10, ['#e8b070', '#c0703a', '#8a4818']); g.beginPath(); g.ellipse(0, 4, 1.8, 6.5, 0, 0, TAU); g.fill(); g.restore(); }
      g.fillStyle = '#7a4a20'; g.beginPath(); g.ellipse(0, -3, 4.5, 2.6, 0, 0, TAU); g.fill();
      g.fillStyle = '#5aa040'; g.beginPath(); g.ellipse(0, -7, 1.4, 3, 0, 0, TAU); g.fill();
    },
    plai(g) { // หน้าตัดเหง้าไพลสีเหลืองอมเขียว
      g.fillStyle = lg(g, -8, 0, 8, 0, ['#8a7040', '#c8a860', '#7a6030']); g.beginPath(); g.ellipse(0, 1, 8.5, 5, 0, 0, TAU); g.fill();
      g.fillStyle = rg(g, -1, -1, 0, 0, 0, 5, ['#fff8b0', '#e8d040', '#b09a20']); g.beginPath(); g.ellipse(0, 0, 5.4, 3.6, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(140,120,20,.6)'; g.lineWidth = .4; g.beginPath(); g.ellipse(0, 0, 3, 2, 0, 0, TAU); g.stroke();
    },
    aloe(g) { // ใบว่านหางจระเข้อวบ มีหนามขอบ
      for (const [a, l] of [[-.5, 10], [0, 12], [.5, 10]]) {
        g.save(); g.rotate(a); g.fillStyle = lg(g, -3, 0, 3, 0, ['#2a8a5a', '#8fe8b8', '#2a7a4a']);
        g.beginPath(); g.moveTo(-2.6, 8); g.quadraticCurveTo(-2.8, 0, 0, -l); g.quadraticCurveTo(2.8, 0, 2.6, 8); g.fill();
        g.fillStyle = '#e8ffe8'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(2.4 - k * .25, 5 - k * 3.2, .45, 0, TAU); g.fill(); }
        g.restore();
      }
    },
    takrai(g) { // กอตะไคร้หอม ใบยาวเรียว
      for (let i = -3; i <= 3; i++) { g.strokeStyle = i % 2 ? '#7ad040' : '#b8f070'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(i * .6, 9); g.quadraticCurveTo(i * 2.5, -2, i * 3.2, -10 + Math.abs(i)); g.stroke(); }
      g.fillStyle = lg(g, -3, 4, 3, 4, ['#d8e8b0', '#f8f8e0', '#c0d098']); g.beginPath(); g.roundRect(-3, 3, 6, 7, 2); g.fill();
    }
  };
  function herbPickup(h) {
    return mk(34, 34, (g) => {
      g.fillStyle = rg(g, 0, 0, 0, 0, 0, 17, [[0, h.glow + 'aa'], [.6, h.color + '33'], [1, h.color + '00']]); g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fill();
      const b = new Path2D(); b.arc(0, 0, 12, 0, TAU);
      g.fillStyle = rg(g, -4, -5, 0, 0, 0, 12, ['rgba(255,255,255,.35)', 'rgba(20,40,40,.55)', 'rgba(5,15,20,.85)']); g.fill(b);
      g.save(); g.clip(b); herbArt[h.id](g); g.restore();
      g.strokeStyle = h.glow; g.lineWidth = 1.4; g.stroke(b);
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = .8; g.beginPath(); g.arc(0, 0, 10.5, 3.6, 4.8); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-4.5, -6, 2.6, 1.2, -.6, 0, TAU); g.fill();
    });
  }
  function powerPickup() { // ใบไม้พลัง P
    return mk(30, 30, (g) => {
      g.fillStyle = rg(g, 0, 0, 0, 0, 0, 15, ['rgba(140,255,160,.8)', 'rgba(60,200,120,0)']); g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill();
      const leaf = new Path2D('M0 -11 C8 -6 9 5 0 11 C-9 5 -8 -6 0 -11 Z');
      g.fillStyle = lg(g, -6, -10, 6, 10, ['#e8ffe0', '#4ad46a', '#137a34']); g.fill(leaf);
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1; g.stroke(leaf);
      g.fillStyle = '#073a18'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', 0, 1);
    });
  }
  function herbIcon(h) { return mk(28, 28, (g) => { g.save(); g.scale(1.1, 1.1); herbArt[h.id](g); g.restore(); }); }

  // ---------- ฉากหลัง ----------
  function planet(cols, r, ringed) {
    return mk(r * 2.6, r * 2.6, (g) => {
      g.fillStyle = rg(g, 0, 0, r * .9, 0, 0, r * 1.3, [[0, cols[0] + '55'], [1, cols[0] + '00']]); g.beginPath(); g.arc(0, 0, r * 1.3, 0, TAU); g.fill();
      const p = new Path2D(); p.arc(0, 0, r, 0, TAU);
      g.fillStyle = rg(g, -r * .4, -r * .4, r * .1, 0, 0, r, [cols[0], cols[1], cols[2]]); g.fill(p);
      g.save(); g.clip(p);
      g.globalAlpha = .22;
      for (let i = 0; i < 14; i++) { // แถบเมฆบนดาว
        const y = -r + rnd() * r * 2; g.fillStyle = rnd() < .5 ? '#ffffff' : '#000000';
        g.beginPath(); g.ellipse((rnd() - .5) * r * .6, y, r * (1 + rnd()), r * (.03 + rnd() * .06), (rnd() - .5) * .15, 0, TAU); g.fill();
      }
      for (let i = 0; i < 12; i++) { // หลุม
        const a = rnd() * TAU, d = rnd() * r * .85, cr = r * (.04 + rnd() * .1), x = Math.cos(a) * d, y = Math.sin(a) * d;
        g.fillStyle = rg(g, x + cr * .3, y + cr * .3, 0, x, y, cr, ['rgba(0,0,0,.6)', 'rgba(0,0,0,0)']); g.beginPath(); g.arc(x, y, cr, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
      g.fillStyle = rg(g, r * .55, r * .55, r * .2, r * .2, r * .2, r * 1.5, ['rgba(0,0,0,0)', 'rgba(0,0,0,.25)', 'rgba(0,0,0,.92)']); g.fillRect(-r, -r, r * 2, r * 2);
      g.restore();
      g.strokeStyle = cols[0] + 'cc'; g.lineWidth = r * .035; g.beginPath(); g.arc(0, 0, r * .985, 3.3, 5.2); g.stroke();
      if (ringed) {
        g.save(); g.rotate(-.35); g.scale(1, .22);
        g.strokeStyle = cols[0] + '66'; g.lineWidth = r * .12; g.beginPath(); g.arc(0, 0, r * 1.45, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
        g.restore();
      }
    });
  }
  function fog(col) { // ก้อนหมอกเนบิวลานุ่ม ๆ ขอบจางหมด ไม่มีรอยต่อ
    return mk(200, 200, (g) => {
      for (let i = 0; i < 9; i++) {
        const x = (rnd() - .5) * 70, y = (rnd() - .5) * 70, r = 40 + rnd() * 50;
        g.fillStyle = rg(g, x, y, 0, x, y, r, [[0, col + '38'], [.6, col + '14'], [1, col + '00']]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      }
    });
  }
  // เถาเส้นเลือดอินทรีย์ เกาะเป็นแนวทแยง (ฉากหลัง)
  function vine(cols, h) {
    return mk(160, h, (g) => {
      const path = (off, amp, wd, col) => {
        g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-70 + off, h / 2 + 10);
        g.bezierCurveTo(-30 + off + amp, h / 6, 30 + off - amp, -h / 6, 70 + off, -h / 2 - 10); g.stroke();
      };
      path(0, 20, 13, 'rgba(10,6,8,.85)');
      path(0, 20, 11, cols[1]);
      path(-2, 20, 4, cols[0]);
      path(6, 26, 4, 'rgba(10,6,8,.7)');
      path(6, 26, 2.4, cols[1]);
      for (let i = 0; i < 18; i++) { // ปุ่มตุ่ม
        const t = i / 18; const x = -70 + t * 140 + Math.sin(t * 6) * 18, y = h / 2 - t * h;
        g.fillStyle = rg(g, x - 1, y - 1, 0, x, y, 3.4, [cols[0], cols[1], 'rgba(0,0,0,.8)']); g.beginPath(); g.arc(x + (rnd() - .5) * 8, y, 2 + rnd() * 2, 0, TAU); g.fill();
      }
      g.strokeStyle = cols[1]; g.lineWidth = 1.4;
      for (let i = 0; i < 9; i++) { const t = rnd(), x = -70 + t * 140, y = h / 2 - t * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - .5) * 50, y + (rnd() - .5) * 40, x + (rnd() - .5) * 70, y + (rnd() - .5) * 60); g.stroke(); }
    });
  }
  function rock(cols, r) { // หินอินทรีย์ลอย
    return mk(r * 2.4, r * 2.4, (g) => {
      const p = new Path2D(); const n = 11;
      for (let k = 0; k < n; k++) { const a = k / n * TAU, q = r * (.75 + rnd() * .3); k ? p.lineTo(Math.cos(a) * q, Math.sin(a) * q) : p.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
      p.closePath();
      g.fillStyle = rg(g, -r * .4, -r * .4, 0, 0, 0, r, ['#6a5a58', '#3a2e30', '#0e0a0c']); g.fill(p);
      g.save(); g.clip(p);
      speckle(g, r, 70, ['rgba(0,0,0,.35)', 'rgba(255,220,200,.12)', cols[0] + '55'], r * .06);
      g.strokeStyle = cols[0] + '88'; g.lineWidth = 1.4;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo((rnd() - .5) * r, (rnd() - .5) * r); g.quadraticCurveTo((rnd() - .5) * r, (rnd() - .5) * r, (rnd() - .5) * r * 1.4, (rnd() - .5) * r * 1.4); g.stroke(); }
      g.restore();
      g.strokeStyle = 'rgba(255,230,210,.25)'; g.lineWidth = 1.2; g.stroke(p);
    });
  }

  function build() {
    const D = window.HS_DATA;
    const S = {
      R,
      ship: ship(),
      virus: virus(12, ['#6fdc6a', '#2c8a3c', '#0e3a1a', '#e8ffd0'], 12, '#ffd23a', true),
      virus2: virus(10, ['#5fd0e0', '#2a7a9a', '#0c2a40', '#e0fbff'], 10, '#ff6a3a', true),
      bigvirus: virus(20, ['#ff7a90', '#b02c50', '#3a0618', '#ffe0e8'], 18, '#ffe23a', true),
      bacteria: bacteria(30, 13, ['#e070c0', '#a02c80', '#4a0a3a', '#ffd8f4']),
      bigbact: bacteria(46, 20, ['#c0e060', '#6a9a20', '#2a3a08', '#f4ffd0']),
      bubble: bubble(14), bubbleS: bubble(8, true),
      mosquito: mosquito(1), mqueen: mosquito(3.2), wing: wing(),
      pm: pm(8), smog: smog(22), superbug: superbug(15), jar: jar(),
      leaf: leafShot(),
      eRed: enemyShot('#ff2a3a', '#ffd0d0'), ePink: enemyShot('#ff3aa8', '#ffe0f4'), eAmber: enemyShot('#ff8a1a', '#fff0c0'),
      oRed: orb('#ff3050', 5), oViolet: orb('#b06aff', 5), oGreen: orb('#9aff3a', 5), oGray: orb('#c8c0b8', 6),
      gGreen: glow('rgba(120,255,140,.9)', 16), gGold: glow('rgba(255,200,80,.9)', 12, '#fffbe0'), gCyan: glow('rgba(80,220,255,.9)', 20),
      gOrange: glow('rgba(255,140,40,.9)', 20, '#fff4d0'), gWhite: glow('rgba(255,255,255,.9)', 16),
      fire: soft('rgba(255,170,60,1)', 20), smoke: soft('rgba(70,64,70,.8)', 22), spark: glow('rgba(255,230,160,.95)', 4),
      gold: orb('#ffc23a', 3.4),
      power: powerPickup(),
      herb: {}, herbIcon: {},
      planets: [], fogs: [], vines: [], rocks: []
    };
    D.herbs.forEach((h) => { S.herb[h.id] = herbPickup(h); S.herbIcon[h.id] = herbIcon(h); });
    D.stages.forEach((st, i) => {
      S.planets.push(planet(st.planet, 110, i === 1 || i === 4));
      S.fogs.push([fog(st.fog[0]), fog(st.fog[1]), fog(st.planet[1])]);
      S.vines.push(vine([st.planet[0], st.planet[1]], 520));
      S.rocks.push([rock(st.planet, 26), rock(st.planet, 16)]);
    });
    return S;
  }
  window.HS_SPRITES = { build };
})();
