// ===== ตรวจท่าจากจุดร่างกาย 33 จุดของ MediaPipe (ประมวลผลในเครื่องเท่านั้น) =====
// ดัชนี: 0 จมูก 7/8 หู 11/12 ไหล่ 13/14 ศอก 15/16 ข้อมือ 23/24 สะโพก 25/26 เข่า 27/28 ข้อเท้า (เลขคี่ = ซีกซ้ายของผู้เล่น)
const PoseCheck = (() => {
  const P = (lm, i, asp) => ({ x: lm[i].x * asp, y: lm[i].y, v: lm[i].visibility == null ? 1 : lm[i].visibility });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const ang = (a, b, c) => { // มุมที่จุด b (องศา)
    const v1 = Math.atan2(a.y - b.y, a.x - b.x), v2 = Math.atan2(c.y - b.y, c.x - b.x);
    let d = Math.abs(v1 - v2) * 180 / Math.PI; return d > 180 ? 360 - d : d;
  };
  // 1 เมื่ออยู่ในช่วง [lo,hi] ลดลงเป็น 0 เมื่อเลยออกไป soft
  const band = (v, lo, hi, soft) => v >= lo && v <= hi ? 1 : Math.max(0, 1 - (v < lo ? lo - v : v - hi) / soft);
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  function features(lm, asp = 1) {
    const g = (i) => P(lm, i, asp);
    const f = {
      nose: g(0), earL: g(7), earR: g(8),
      sh: [g(11), g(12)], el: [g(13), g(14)], wr: [g(15), g(16)],
      hip: [g(23), g(24)], kn: [g(25), g(26)], an: [g(27), g(28)],
    };
    f.sw = Math.max(dist(f.sh[0], f.sh[1]), 1e-3);
    f.shMid = mid(f.sh[0], f.sh[1]); f.hipMid = mid(f.hip[0], f.hip[1]); f.anMid = mid(f.an[0], f.an[1]);
    f.torso = Math.max(dist(f.shMid, f.hipMid), 1e-3);
    f.unit = Math.max(f.sw, f.torso * 0.6); // หน่วยวัดที่ยังใช้ได้แม้หันข้าง
    for (const s of [0, 1]) {
      f['elAng' + s] = ang(f.sh[s], f.el[s], f.wr[s]);
      f['abd' + s] = ang(f.hip[s], f.sh[s], f.el[s]); // แขนกางจากลำตัว
      f['knAng' + s] = ang(f.hip[s], f.kn[s], f.an[s]);
    }
    f.upperVis = Math.min(...[11, 12, 13, 14, 15, 16].map((i) => g(i).v));
    f.fullVis = Math.min(f.upperVis, ...[23, 24, 25, 26, 27, 28].map((i) => g(i).v));
    return f;
  }

  // ===== เกณฑ์ของแต่ละท่า: คืนค่า [{k: ชื่อส่วน, s: 0..1, hint: คำแนะนำเมื่อยังไม่ตรง}] =====
  const RULES = {
    thepphanom(f) {
      const u = f.unit;
      return [
        { s: band(dist(f.wr[0], f.wr[1]) / u, 0, 0.32, 0.35), hint: 'ประกบฝ่ามือเข้าหากัน' },
        { s: band((f.wr[0].y + f.wr[1].y) / 2 - f.shMid.y, -0.1 * u, 0.85 * u, 0.5 * u), hint: 'พนมมือไว้ระดับอก' },
        { s: Math.min(band(f.elAng0, 25, 125, 40), band(f.elAng1, 25, 125, 40)), hint: 'งอศอกสบายๆ' },
      ];
    },
    chuhat(f) {
      const u = f.unit, top = Math.min(f.nose.y, f.earL.y, f.earR.y);
      return [
        { s: Math.min(clamp01((top - f.wr[0].y) / (0.35 * u) + 0.3), clamp01((top - f.wr[1].y) / (0.35 * u) + 0.3)), hint: 'ชูแขนทั้งสองข้างให้สูงเหนือศีรษะ' },
        { s: Math.min(band(f.elAng0, 140, 180, 45), band(f.elAng1, 140, 180, 45)), hint: 'เหยียดแขนให้ตรงขึ้น' },
      ];
    },
    kaekiatSide(f) {
      return [
        { s: Math.min(band(f.abd0, 70, 115, 35), band(f.abd1, 70, 115, 35)), hint: 'กางแขนออกระดับไหล่' },
        { s: Math.min(band(f.elAng0, 145, 180, 45), band(f.elAng1, 145, 180, 45)), hint: 'เหยียดแขนให้ตึง' },
        { s: band(Math.abs(f.wr[0].y - f.sh[0].y) / f.unit + Math.abs(f.wr[1].y - f.sh[1].y) / f.unit, 0, 0.7, 0.8), hint: 'ข้อมืออยู่ระดับเดียวกับไหล่' },
      ];
    },
    kaekiatUp(f) {
      const u = f.unit, top = Math.min(f.nose.y, f.earL.y, f.earR.y);
      return [
        { s: clamp01((top - (f.wr[0].y + f.wr[1].y) / 2) / (0.35 * u) + 0.3), hint: 'ชูมือขึ้นเหนือศีรษะ' },
        { s: band(dist(f.wr[0], f.wr[1]) / u, 0, 0.45, 0.5), hint: 'ประสานมือเข้าหากัน' },
        { s: Math.min(band(f.elAng0, 120, 180, 45), band(f.elAng1, 120, 180, 45)), hint: 'ยืดแขนขึ้นอีกนิด' },
      ];
    },
    duengSok(f) {
      const u = f.unit;
      const side = (s) => { // s = แขนที่พาดผ่านอก
        const o = 1 - s, ax = { x: f.sh[o].x - f.sh[s].x, y: f.sh[o].y - f.sh[s].y }, n = Math.hypot(ax.x, ax.y) || 1;
        const t = ((f.wr[s].x - f.shMid.x) * ax.x + (f.wr[s].y - f.shMid.y) * ax.y) / n / (f.sw / 2);
        return [
          { s: clamp01((t + 0.1) / 0.6), hint: 'พาดแขนผ่านหน้าอกไปทางไหล่อีกข้าง' },
          { s: band(Math.abs(f.wr[s].y - f.shMid.y) / u, 0, 0.55, 0.5), hint: 'ยกแขนที่พาดให้สูงระดับไหล่' },
          { s: band(Math.min(dist(f.wr[o], f.el[s]), dist(f.wr[o], mid(f.el[s], f.wr[s]))) / u, 0, 0.55, 0.5), hint: 'ใช้มืออีกข้างประคองศอกไว้' },
        ];
      };
      return best(side(0), side(1));
    },
    yingthanu(f) {
      const side = (s) => { // s = แขนที่เหยียดจับคันธนู
        const o = 1 - s;
        return [
          { s: Math.min(band(f['abd' + s], 65, 120, 35), band(f['elAng' + s], 140, 180, 45)), hint: 'เหยียดแขนข้างหนึ่งออกด้านข้างให้ตรง' },
          { s: band(f['elAng' + o], 0, 75, 45), hint: 'งอศอกอีกข้างเหมือนน้าวสาย' },
          { s: band(f['abd' + o], 55, 125, 35), hint: 'ยกศอกที่น้าวสายให้สูงระดับไหล่' },
        ];
      };
      return best(side(0), side(1));
    },
    damrong(f) {
      const ratio = (s) => (f.kn[s].y - f.hip[s].y) / Math.max(f.an[s].y - f.kn[s].y, 1e-3);
      const squat = Math.max(
        clamp01((1.0 - (ratio(0) + ratio(1)) / 2) / 0.28), // ต้นขาดูสั้นลงเมื่อย่อหันหน้าเข้ากล้อง
        clamp01((172 - (f.knAng0 + f.knAng1) / 2) / 35)); // หรือเข่างอเมื่อหันข้าง
      return [
        { s: squat, hint: 'ย่อเข่าลงอีกนิด (เท่าที่ไหว)' },
        { s: band(dist(f.wr[0], f.wr[1]) / f.unit, 0, 0.4, 0.45), hint: 'ประสานกำมือไว้ด้านหน้า' },
        { s: band((f.wr[0].y + f.wr[1].y) / 2 - f.shMid.y, 0.1 * f.unit, 2.2 * f.unit, 0.5 * f.unit), hint: 'วางมือที่ประสานไว้ระดับท้อง' },
      ];
    },
    nangbaep(f) {
      const u = f.unit;
      const earA = Math.atan2(f.earR.y - f.earL.y, f.earR.x - f.earL.x), shA = Math.atan2(f.sh[1].y - f.sh[0].y, f.sh[1].x - f.sh[0].x);
      let tilt = Math.abs((earA - shA) * 180 / Math.PI); if (tilt > 180) tilt = 360 - tilt;
      const side = (s) => { // s = มือที่วางบนต้นขา
        const o = 1 - s;
        return [
          { s: Math.min(band(f.wr[s].y - f.hip[s].y, -0.1 * u, (f.kn[s].y - f.hip[s].y) * 0.95, 0.35 * u), band(Math.abs(f.wr[s].x - f.hip[s].x) / u, 0, 0.6, 0.5)), hint: 'วางมือข้างหนึ่งบนต้นขา' },
          { s: Math.min(band(Math.abs(f.wr[o].y - f.hipMid.y) / u, 0, 0.75, 0.5), band(Math.abs(f.wr[o].x - f.hipMid.x) / u, 0, 0.7, 0.5)), hint: 'ไพล่มืออีกข้างไว้ด้านหลัง' },
        ];
      };
      return [{ s: clamp01((tilt - 4) / 10), hint: 'เอียงศีรษะไปด้านข้างช้าๆ' }, ...best(side(0), side(1))];
    },
    tenkhon(f) {
      const lift = (s) => { const o = 1 - s, leg = Math.max(f.an[o].y - f.hip[o].y, 1e-3);
        return Math.max(clamp01(((f.kn[o].y - f.kn[s].y) / Math.max(f.kn[o].y - f.hipMid.y, 1e-3)) / 0.35), clamp01(((f.an[o].y - f.an[s].y) / leg) / 0.22)); };
      const handsLow = Math.min(...[0, 1].map((s) => band(f.wr[s].y - f.hipMid.y, -0.35 * f.unit, 1.8 * f.unit, 0.4 * f.unit)));
      return [
        { s: Math.max(lift(0), lift(1)), hint: 'ยกขาข้างหนึ่งขึ้นจากพื้น' },
        { s: handsLow, hint: 'วางมือไว้ที่ต้นขา' },
      ];
    },
    yuenNuat(f) {
      const lean = Math.abs(Math.atan2(f.shMid.x - f.hipMid.x, f.hipMid.y - f.shMid.y) * 180 / Math.PI);
      const fold = (f.hipMid.y - f.shMid.y) / Math.max(dist(f.hipMid, f.anMid), 1e-3);
      return [
        { s: Math.max(clamp01((lean - 10) / 28), clamp01((0.5 - fold) / 0.18)), hint: 'ค่อยๆ ก้มตัวไปข้างหน้า' },
        { s: Math.min(...[0, 1].map((s) => clamp01((f.wr[s].y - f.hipMid.y) / (0.35 * f.unit) + 0.4))), hint: 'ไล้มือลงตามต้นขา' },
      ];
    },
  };
  function best(a, b) { const m = (r) => r.reduce((t, c) => t + c.s, 0); return m(a) >= m(b) ? a : b; }

  // ประเมินท่า: score เฉลี่ย 0..1, ok = ผ่านเกณฑ์, hint = จุดที่ควรปรับมากที่สุด
  function evaluate(id, lm, asp = 1) {
    const f = features(lm, asp);
    const need = POSES[id].full ? f.fullVis : f.upperVis;
    if (need < 0.45) return { score: 0, ok: false, vis: false, hint: POSES[id].full ? 'ถอยห่างกล้องให้เห็นทั้งตัวตั้งแต่ศีรษะถึงเท้า' : 'ถอยห่างกล้องให้เห็นศีรษะ ไหล่ และแขนทั้งสองข้าง', parts: [] };
    const parts = RULES[id](f);
    const score = parts.reduce((t, p) => t + p.s, 0) / parts.length;
    const worst = parts.reduce((a, b) => (b.s < a.s ? b : a));
    const ok = score >= 0.72 && worst.s >= 0.45;
    return { score, ok, vis: true, hint: worst.s < 0.8 ? worst.hint : '', parts };
  }
  return { evaluate, features, RULES };
})();

// แปลงภาพฤๅษี (พิกัดเกม) เป็นจุด MediaPipe จำลอง — ใช้ทดสอบเกณฑ์ และใช้กับโหมดสาธิต
function guideToLandmarks(g) {
  const L = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 1 }));
  const put = (i, p) => { L[i] = { x: 0.5 - p[0] / 250, y: 0.08 + p[1] / 250, visibility: 1 }; }; // กลับซ้ายขวา = ภาพดิบจากกล้อง
  const t = (g.tilt || 0) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  const rot = (dx, dy) => [g.head[0] + dx * c - dy * s, g.head[1] + dx * s + dy * c];
  put(0, rot(0, 3)); put(7, rot(-11, 0)); put(8, rot(11, 0));
  [1, 2, 3].forEach((i) => put(i, rot(-4, -3))); [4, 5, 6].forEach((i) => put(i, rot(4, -3))); put(9, rot(-3, 8)); put(10, rot(3, 8));
  const map = { shL: 11, shR: 12, elL: 13, elR: 14, wrL: 15, wrR: 16, hipL: 23, hipR: 24, knL: 25, knR: 26, anL: 27, anR: 28 };
  for (const k in map) put(map[k], g[k]);
  [[17, 19, 21, 'wrL'], [18, 20, 22, 'wrR']].forEach(([a, b, d, k]) => [a, b, d].forEach((i) => put(i, g[k])));
  put(29, g.anL); put(31, [g.anL[0], g.anL[1] + 3]); put(30, g.anR); put(32, [g.anR[0], g.anR[1] + 3]);
  return L;
}
