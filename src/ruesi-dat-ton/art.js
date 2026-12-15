// ===== วาดฤๅษีผู้สอน (เวกเตอร์บนแคนวาส ไม่ใช้รูปภาพภายนอก) =====
const RuesiArt = (() => {
  let leopard = null;
  function leopardPattern(ctx) {
    if (leopard) return leopard;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 64, 64); bg.addColorStop(0, '#f2b450'); bg.addColorStop(1, '#d98a2b');
    g.fillStyle = bg; g.fillRect(0, 0, 64, 64);
    const spots = [[10, 12], [38, 8], [26, 30], [54, 34], [12, 48], [42, 54], [58, 4], [2, 30]];
    for (const [x, y] of spots) {
      g.fillStyle = '#5a2e10'; g.beginPath(); g.ellipse(x, y, 6.5, 5, 0.6, 0, 7); g.fill();
      g.fillStyle = '#c0701e'; g.beginPath(); g.ellipse(x, y, 3.6, 2.6, 0.6, 0, 7); g.fill();
    }
    leopard = ctx.createPattern(c, 'repeat');
    return leopard;
  }
  // ท่อนแขนขาแบบปลายเรียว
  function limb(ctx, a, b, r1, r2, fill, line) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const an = Math.atan2(dy, dx);
    ctx.beginPath();
    ctx.moveTo(a[0] + nx * r1, a[1] + ny * r1);
    ctx.lineTo(b[0] + nx * r2, b[1] + ny * r2);
    ctx.arc(b[0], b[1], r2, an + Math.PI / 2, an - Math.PI / 2, true);
    ctx.lineTo(a[0] - nx * r1, a[1] - ny * r1);
    ctx.arc(a[0], a[1], r1, an - Math.PI / 2, an + Math.PI / 2, true);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (line) { ctx.strokeStyle = line; ctx.lineWidth = 1.4; ctx.stroke(); }
  }
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // วาดทั้งตัว: j = พิกัดข้อต่อ, box = {x,y,w,h} พื้นที่บนแคนวาส, t = เวลา (วินาที) ใช้ทำแสงและหายใจ
  function draw(ctx, j, box, t = 0, opts = {}) {
    const s = Math.min(box.w / 210, box.h / 250);
    ctx.save();
    ctx.translate(box.x + box.w / 2, box.y + (box.h - 230 * s) / 2 + 24 * s);
    ctx.scale(s, s);
    const breathe = Math.sin(t * 1.6) * 0.8;
    // ออร่าทอง
    const cy = (j.neck[1] + j.hipL[1]) / 2;
    const aura = ctx.createRadialGradient(0, cy, 10, 0, cy, 130);
    aura.addColorStop(0, `rgba(255,214,120,${0.42 + 0.08 * Math.sin(t * 2)})`); aura.addColorStop(0.55, 'rgba(255,170,80,.12)'); aura.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, cy, 130, 0, 7); ctx.fill();
    // เงาพื้น
    ctx.fillStyle = 'rgba(30,10,30,.28)'; ctx.beginPath(); ctx.ellipse(0, 201, 46, 7, 0, 0, 7); ctx.fill();

    const skin = ctx.createLinearGradient(-60, 0, 60, 0); skin.addColorStop(0, '#d8915f'); skin.addColorStop(0.45, '#f3c193'); skin.addColorStop(1, '#c97f4d');
    const line = 'rgba(90,40,20,.55)';
    const pat = leopardPattern(ctx);

    // ขา
    for (const s2 of ['L', 'R']) {
      limb(ctx, j['hip' + s2], j['kn' + s2], 9.5, 7.5, skin, line);
      limb(ctx, j['kn' + s2], j['an' + s2], 7.5, 5, skin, line);
      ctx.fillStyle = '#c98557'; ctx.beginPath(); ctx.ellipse(j['an' + s2][0] + (s2 === 'L' ? -4 : 4), j['an' + s2][1] + 3, 8, 4, 0, 0, 7); ctx.fill();
    }
    // ผ้านุ่งหนังเสือ (ถึงกลางต้นขา)
    const tL = lerp(j.hipL, j.knL, 0.55), tR = lerp(j.hipR, j.knR, 0.55);
    ctx.beginPath();
    ctx.moveTo(j.hipL[0] - 6, j.hipL[1] - 10);
    ctx.lineTo(j.hipR[0] + 6, j.hipR[1] - 10);
    ctx.quadraticCurveTo(j.hipR[0] + 13, j.hipR[1] + 6, tR[0] + 10, tR[1]);
    ctx.lineTo(tR[0] - 6, tR[1] + 6);
    ctx.quadraticCurveTo((tL[0] + tR[0]) / 2, Math.max(tL[1], tR[1]) - 6, tL[0] + 6, tL[1] + 6);
    ctx.lineTo(tL[0] - 10, tL[1]);
    ctx.quadraticCurveTo(j.hipL[0] - 13, j.hipL[1] + 6, j.hipL[0] - 6, j.hipL[1] - 10);
    ctx.closePath();
    ctx.fillStyle = pat; ctx.fill(); ctx.strokeStyle = '#7a3e12'; ctx.lineWidth = 1.6; ctx.stroke();

    // ลำตัว
    const n = j.neck, sL = j.shL, sR = j.shR, hL = j.hipL, hR = j.hipR;
    ctx.beginPath();
    ctx.moveTo(sL[0] - 3, sL[1] + 2);
    ctx.quadraticCurveTo(n[0], n[1] + 1 - breathe, sR[0] + 3, sR[1] + 2);
    ctx.quadraticCurveTo(sR[0] + 4 + breathe, (sR[1] + hR[1]) / 2, hR[0] + 3, hR[1] - 6);
    ctx.lineTo(hL[0] - 3, hL[1] - 6);
    ctx.quadraticCurveTo(sL[0] - 4 - breathe, (sL[1] + hL[1]) / 2, sL[0] - 3, sL[1] + 2);
    ctx.closePath();
    ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 1.4; ctx.stroke();
    // แถบหนังเสือพาดไหล่
    ctx.beginPath();
    ctx.moveTo(sL[0] + 2, sL[1] - 1); ctx.lineTo(sL[0] + 13, sL[1] - 2);
    ctx.lineTo(hR[0] + 2, hR[1] - 12); ctx.lineTo(hR[0] - 10, hR[1] - 6);
    ctx.closePath(); ctx.fillStyle = pat; ctx.fill(); ctx.strokeStyle = '#7a3e12'; ctx.lineWidth = 1.2; ctx.stroke();
    // ประคำ
    ctx.strokeStyle = '#6b3b1c'; ctx.lineWidth = 1.2;
    for (let i = 0; i <= 10; i++) {
      const p = lerp([sR[0] - 6, sR[1]], [n[0] - 2, (n[1] + hL[1]) / 2 - 6], i / 10);
      const q = [p[0] - Math.sin(i / 10 * Math.PI) * 6, p[1]];
      ctx.fillStyle = i % 5 === 0 ? '#e8b24a' : '#7b4320'; ctx.beginPath(); ctx.arc(q[0], q[1], 1.9, 0, 7); ctx.fill();
    }

    // ศีรษะ
    const [hx, hy] = j.head, tilt = (j.tilt || 0) * Math.PI / 180;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
    // คอ
    ctx.fillStyle = '#e2a676'; ctx.fillRect(-5, 8, 10, Math.max(10, n[1] - hy - 4));
    // หน้า
    const face = ctx.createRadialGradient(-4, -4, 2, 0, 0, 16); face.addColorStop(0, '#ffd9b0'); face.addColorStop(1, '#dc9a68');
    ctx.fillStyle = face; ctx.beginPath(); ctx.ellipse(0, 0, 12.5, 14, 0, 0, 7); ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 1.2; ctx.stroke();
    // หูยาว
    for (const sx of [-1, 1]) { ctx.fillStyle = '#e8a878'; ctx.beginPath(); ctx.ellipse(sx * 12.5, 1, 3, 6.5, 0, 0, 7); ctx.fill(); }
    // คิ้วและตาหลับ
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 2.5, -5); ctx.quadraticCurveTo(sx * 7, -8, sx * 11, -4); ctx.stroke(); }
    ctx.strokeStyle = '#5a2c18'; ctx.lineWidth = 1.4;
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 5.5, -1.5, 3, 0.2, Math.PI - 0.2); ctx.stroke(); }
    ctx.fillStyle = 'rgba(240,110,100,.35)'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 7.5, 4, 2.6, 1.6, 0, 0, 7); ctx.fill(); }
    // หนวดเคราขาวยาว
    const beard = ctx.createLinearGradient(0, 4, 0, 44); beard.addColorStop(0, '#ffffff'); beard.addColorStop(1, '#d9dde6');
    ctx.fillStyle = beard; ctx.beginPath();
    ctx.moveTo(-10, 4); ctx.quadraticCurveTo(-13, 22, -4, 34 + breathe); ctx.quadraticCurveTo(0, 44 + breathe, 3, 36 + breathe);
    ctx.quadraticCurveTo(13, 22, 10, 4); ctx.quadraticCurveTo(0, 12, -10, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(150,150,170,.6)'; ctx.lineWidth = 0.8;
    for (const x of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(x, 9); ctx.quadraticCurveTo(x * 1.2, 22, x * 0.4, 33); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-4, 5.5, 5, 2, -0.3, 0, 7); ctx.ellipse(4, 5.5, 5, 2, 0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#a0503a'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(0, 6.5, 2.6, 0.3, Math.PI - 0.3); ctx.stroke();
    // ชฎาฤๅษี (ลอมพอกหนังเสือ)
    ctx.beginPath(); ctx.moveTo(-13, -8); ctx.quadraticCurveTo(-11, -30, 0, -46); ctx.quadraticCurveTo(11, -30, 13, -8); ctx.closePath();
    ctx.fillStyle = pat; ctx.fill(); ctx.strokeStyle = '#7a3e12'; ctx.lineWidth = 1.4; ctx.stroke();
    const gold = ctx.createLinearGradient(0, -14, 0, -6); gold.addColorStop(0, '#fff0b0'); gold.addColorStop(1, '#c88a22');
    ctx.fillStyle = gold; ctx.beginPath(); ctx.ellipse(0, -9, 14, 3.6, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -26, 9, 2.2, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -47, 2.6, 0, 7); ctx.fill();
    ctx.restore();

    // แขน
    for (const s2 of ['L', 'R']) {
      limb(ctx, j['sh' + s2], j['el' + s2], 7.5, 6, skin, line);
      limb(ctx, j['el' + s2], j['wr' + s2], 6, 4.6, skin, line);
      ctx.fillStyle = '#eeb487'; ctx.beginPath(); ctx.arc(j['wr' + s2][0], j['wr' + s2][1], 5.4, 0, 7); ctx.fill();
      ctx.strokeStyle = line; ctx.lineWidth = 1.2; ctx.stroke();
      // กำไลทอง
      const b = lerp(j['el' + s2], j['wr' + s2], 0.82);
      ctx.strokeStyle = '#f2c45a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(b[0], b[1], 4.8, 0, 7); ctx.stroke();
    }

    // ประกายระยิบ
    if (opts.sparkle) for (let i = 0; i < 7; i++) {
      const a = t * 0.8 + i * 0.9, r = 70 + 18 * Math.sin(t * 1.3 + i);
      const x = Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.9, k = 1.5 + Math.sin(t * 4 + i) * 1.2;
      ctx.fillStyle = 'rgba(255,240,190,.9)'; ctx.beginPath(); ctx.moveTo(x, y - k * 2); ctx.lineTo(x + k * 0.6, y); ctx.lineTo(x, y + k * 2); ctx.lineTo(x - k * 0.6, y); ctx.fill();
    }
    ctx.restore();
  }
  // ท่าระหว่างกลาง (ใช้ทำแอนิเมชันเคลื่อนจากท่ายืนตรงไปท่าเป้าหมาย)
  function mix(a, b, t) {
    const o = {};
    for (const k in a) o[k] = Array.isArray(a[k]) ? lerp(a[k], b[k], t) : (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * t;
    return o;
  }
  return { draw, mix };
})();
