// ร้าน "เรือนบัวหอม" แบบโมเดลจิ๋ว 3 มิติ ผ่าห้องให้เห็นทุกห้อง (three.js r128 กล้องมุมเฉียงแบบ isometric)
// ตัวละครยังเป็นภาพ SVG วางทับตามตำแหน่งที่ฉายจากฉาก 3 มิติ
const S3 = (() => {
  const W = 420, H = 760;
  const RW = 5, RD = 4.2, ROWS = 4, LD = 5; // ขนาดห้อง (กว้าง x ลึก) จำนวนแถว และความลึกโถงรอ
  const Z0 = -ROWS * RD; // ผนังหลัง
  let R, scene, cam, ok = false, t0 = performance.now();
  const rooms = []; const anim = []; const decorG = []; let sunL;
  const T = window.THREE;

  // ---------- วัสดุและพื้นผิว ----------
  const tex = (w, h, draw, rep = [1, 1]) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 4; return t;
  };
  const noise = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1); } };
  const planks = (c1, c2, rep) => tex(256, 256, (g, w, h) => {
    for (let i = 0; i < 8; i++) {
      const y = i * 32; g.fillStyle = i % 2 ? c1 : c2; g.fillRect(0, y, w, 32);
      g.globalAlpha = .18; for (let k = 0; k < 6; k++) { g.strokeStyle = '#3a1a08'; g.beginPath(); g.moveTo(0, y + 5 + k * 4 + Math.random() * 3); g.bezierCurveTo(80, y + Math.random() * 30, 170, y + Math.random() * 30, w, y + 5 + k * 4); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = 'rgba(40,15,0,.45)'; g.fillRect(0, y + 31, w, 1.5); const sx = (i * 97) % w; g.fillRect(sx, y, 1.5, 32);
    }
    noise(g, w, h, 900, .08);
  }, rep);
  const tiles = (c1, c2, rep) => tex(256, 256, (g, w, h) => {
    g.fillStyle = c1; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? c1 : c2; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); }
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
    noise(g, w, h, 1400, .1);
  }, rep);
  const weave = (c1, c2, rep) => tex(128, 128, (g, w, h) => {
    g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x + y) % 2) g.fillRect(x * 8, y * 8 + 1, 8, 6); else g.fillRect(x * 8 + 1, y * 8, 6, 8);
    noise(g, w, h, 500, .12);
  }, rep);
  const grass = () => tex(256, 256, (g, w, h) => {
    g.fillStyle = '#4e6b3a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `hsl(${85 + Math.random() * 30},${30 + Math.random() * 25}%,${22 + Math.random() * 22}%)`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 3 + Math.random() * 3); }
  }, [10, 10]);
  const plaster = () => tex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6e4c6'); gr.addColorStop(1, '#e6c79c'); g.fillStyle = gr; g.fillRect(0, 0, w, h); noise(g, w, h, 2500, .05);
    g.fillStyle = '#c9963c'; g.fillRect(0, h * .62, w, 4); g.fillStyle = '#8a4a24'; g.fillRect(0, h * .66, w, h * .34);
    g.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 0; x < w; x += 32) g.fillRect(x, h * .66, 2, h * .34);
  }, [3, 1]);
  const dusk = () => tex(128, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a4a8a'); gr.addColorStop(.55, '#ef8f6a'); gr.addColorStop(1, '#ffd08a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,60,45,.9)'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * .78 - Math.sin(x * .09) * 8 - Math.random() * 6); g.lineTo(w, h); g.fill();
    g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(w * .7, h * .35, 7, 0, 7); g.fill();
  });
  const soft = () => tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });

  const lin = (c) => new T.Color(c).convertSRGBToLinear();
  const M = (c, o = {}) => { if (o.emissive) o.emissive = lin(o.emissive); return new T.MeshStandardMaterial(Object.assign({ roughness: .8, metalness: 0 }, o, { color: lin(c) })); };
  const add = (m, p, sh = true) => { m.castShadow = sh; m.receiveShadow = true; p.add(m); return m; };
  const box = (p, w, h, d, mat, x, y, z) => { const m = add(new T.Mesh(new T.BoxGeometry(w, h, d), mat), p); m.position.set(x, y + h / 2, z); return m; };
  const cyl = (p, rt, rb, h, mat, x, y, z, seg = 24) => { const m = add(new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), mat), p); m.position.set(x, y + h / 2, z); return m; };
  const sph = (p, r, mat, x, y, z, s = [1, 1, 1]) => { const m = add(new T.Mesh(new T.SphereGeometry(r, 24, 16), mat), p); m.position.set(x, y, z); m.scale.set(...s); return m; };
  // กล่องขอบมน (ฟูก เบาะ เคาน์เตอร์)
  function rbox(p, w, h, d, r, mat, x, y, z) {
    const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r;
    s.moveTo(-a, -d / 2); s.lineTo(a, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -b); s.lineTo(w / 2, b); s.quadraticCurveTo(w / 2, d / 2, a, d / 2);
    s.lineTo(-a, d / 2); s.quadraticCurveTo(-w / 2, d / 2, -w / 2, b); s.lineTo(-w / 2, -b); s.quadraticCurveTo(-w / 2, -d / 2, -a, -d / 2);
    const bv = Math.min(r * .6, h * .4);
    const g = new T.ExtrudeGeometry(s, { depth: h - bv * 2, bevelEnabled: true, bevelThickness: bv, bevelSize: bv * .8, bevelSegments: 3, curveSegments: 6 });
    g.rotateX(-Math.PI / 2); g.translate(0, bv, 0);
    const m = add(new T.Mesh(g, mat), p); m.position.set(x, y, z); return m;
  }
  function plant(p, x, z, s = 1, leaf = '#3f9a5a', pot = '#b8643a') {
    const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
    cyl(g, .28, .2, .4, M(pot, { roughness: .6 }), 0, 0, 0); cyl(g, .3, .3, .06, M('#8a4424'), 0, .38, 0);
    const lm = M(leaf, { roughness: .55 });
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const l = sph(g, .22, lm, Math.cos(a) * .2, .75 + (i % 3) * .12, Math.sin(a) * .2, [.55, 1.6, .55]); l.rotation.set(Math.sin(a) * .6, 0, -Math.cos(a) * .6); }
    sph(g, .2, lm, 0, 1.05, 0, [.6, 1.4, .6]);
    return g;
  }
  function steamAt(p, x, y, z, n = 3, size = .55) {
    const mat = new T.SpriteMaterial({ map: SOFT, color: 0xffffff, transparent: true, opacity: .5, depthWrite: false });
    for (let i = 0; i < n; i++) { const s = new T.Sprite(mat.clone()); s.position.set(x, y, z); s.scale.setScalar(size); p.add(s); anim.push({ k: 'steam', o: s, x, y, z, ph: i / n, size }); }
  }
  function flame(p, x, y, z) {
    const f = new T.Mesh(new T.ConeGeometry(.05, .16, 10), new T.MeshBasicMaterial({ color: 0xffc04a })); f.position.set(x, y + .08, z); p.add(f);
    const gl = new T.Sprite(new T.SpriteMaterial({ map: SOFT, color: 0xffb347, transparent: true, opacity: .7, depthWrite: false, blending: T.AdditiveBlending })); gl.position.set(x, y + .1, z); gl.scale.setScalar(.6); p.add(gl);
    anim.push({ k: 'flame', o: f, g: gl, ph: Math.random() * 6 });
  }
  function mattress(p, col, dark, x, z) {
    rbox(p, 2.9, .22, 1.35, .12, M(dark), x, 0, z);
    rbox(p, 2.8, .2, 1.25, .14, M(col, { roughness: .9 }), x, .2, z);
    box(p, 2.62, .02, 1.07, M('#e7b75a', { roughness: .4, metalness: .3 }), x, .39, z).material.transparent = false;
    rbox(p, 2.55, .04, 1.02, .1, M(col, { roughness: .95 }), x, .4, z);
    // หมอนขวาน
    const pr = new T.Mesh(new T.CylinderGeometry(.3, .3, 1, 3), M('#f2e3c2', { roughness: .9 })); pr.rotation.z = Math.PI / 2; pr.rotation.x = Math.PI / 6; pr.position.set(x - 1.15, .62, z); add(pr, p);
  }
  function towels(p, x, z, c = '#fff8ec') { for (let i = 0; i < 3; i++) rbox(p, .55, .1, .38, .05, M(i % 2 ? '#f0e2cc' : c), x, .05 + i * .1, z); }

  // ---------- ห้องแต่ละแบบ (พิกัดในห้อง: x -2.5..2.5, z -2.1..2.1, หลังห้อง = -z) ----------
  const FLOOR = {};
  const BUILD = {
    massage(g, A) {
      mattress(g, '#9c3550', '#5e1a30', -.2, -.2);
      towels(g, 1.9, -1.5); plant(g, 2.05, 1.6, .9);
      cyl(g, .06, .1, 1.3, M('#6a3e1e'), -2.05, 0, -1.7); const l = sph(g, .22, M('#ffcf7a', { emissive: '#ffb347', emissiveIntensity: 1.2 }), -2.05, 1.45, -1.7);
      sph(g, .42, new T.MeshBasicMaterial({ color: 0xffcf7a, transparent: true, opacity: .15, depthWrite: false }), -2.05, 1.45, -1.7); l.castShadow = false;
      A.lie = [-.2, .5, -.2]; A.staff = [.3, .2, -1.25];
    },
    compress(g, A) {
      mattress(g, '#3f7a58', '#234a34', -.4, -.2);
      box(g, .9, .5, .7, M('#6a3e1e'), 1.75, 0, -1.3);
      cyl(g, .32, .26, .45, M('#c9ced6', { metalness: .7, roughness: .3 }), 1.75, .5, -1.3); cyl(g, .34, .34, .05, M('#e6e8ec', { metalness: .7, roughness: .3 }), 1.75, .95, -1.3);
      const cm = M('#e6d6a6', { roughness: 1 }); sph(g, .18, cm, 1.62, 1.1, -1.3); sph(g, .18, cm, 1.9, 1.1, -1.25);
      cyl(g, .03, .03, .35, M('#8a5a2b'), 1.62, 1.18, -1.3); cyl(g, .03, .03, .35, M('#8a5a2b'), 1.9, 1.18, -1.25);
      steamAt(g, 1.75, 1.3, -1.3, 4); plant(g, -2.1, 1.6, .8);
      A.lie = [-.4, .5, -.2]; A.staff = [.1, .2, -1.25];
    },
    aroma(g, A) {
      const rug = new T.Mesh(new T.CircleGeometry(1.9, 40), M('#b89ad8', { roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-.2, .015, -.1); add(rug, g, false);
      mattress(g, '#7b5ca8', '#4a3270', -.2, -.2);
      box(g, .7, .45, .55, M('#efe6f6'), 1.9, 0, -1.5); const df = cyl(g, .12, .2, .35, M('#f6f0fa', { roughness: .3 }), 1.9, .45, -1.5); df.castShadow = false;
      steamAt(g, 1.9, 1, -1.5, 3, .7);
      for (const [x, z] of [[-2.1, -1.6], [-1.85, -1.75], [-2.15, -1.3]]) { cyl(g, .07, .07, .22, M('#fff4dc'), x, 0, z); flame(g, x, .22, z); }
      plant(g, 2.05, 1.55, .85, '#7aa86a', '#d8c8e8');
      A.lie = [-.2, .5, -.2]; A.staff = [.3, .2, -1.25];
    },
    ginger(g, A) { teaBar(g, A, '#c8703e', 'ginger'); },
    chrys(g, A) { teaBar(g, A, '#f3d96a', 'chrys'); },
    sauna(g, A) {
      const wood = planks('#c98f58', '#b77d48', [2, 1]); const wm = M('#ffffff', { map: wood, roughness: .7 });
      box(g, 3.2, 2.1, 2.4, wm, -.2, 0, -.7); box(g, 3.4, .14, 2.6, M('#8a5430'), -.2, 2.1, -.7);
      box(g, .9, 1.6, .06, M('#8a5430'), -.2, 0, .52); const win = box(g, .5, .4, .03, M('#ffd38a', { emissive: '#ffb35a', emissiveIntensity: .7 }), -.2, 1.05, .56); win.castShadow = false;
      sph(g, .05, M('#f0bf4f', { metalness: .8, roughness: .3 }), .1, .8, .57);
      steamAt(g, -1.3, 2.3, -.7, 3, .8); steamAt(g, .9, 2.3, -.7, 3, .8);
      const bk = cyl(g, .45, .35, .3, M('#a0703a'), 1.95, 0, 1.3); bk.castShadow = true; sph(g, .3, M('#6ab04c'), 1.95, .35, 1.3, [1, .5, 1]);
      plant(g, -2.1, 1.5, .8); A.win = win;
      A.hide = [-.2, .9, .9]; A.staff = null;
    },
    foot(g, A) {
      const rat = M('#ffffff', { map: weave('#c99a5a', '#a87a3e', [3, 3]), roughness: .9 });
      rbox(g, 1.3, .5, 1, .12, rat, -.8, 0, -.6); rbox(g, 1.3, .9, .2, .1, rat, -.8, .5, -1.05); rbox(g, 1.1, .14, .8, .08, M('#f3ead8'), -.8, .5, -.55);
      cyl(g, .55, .45, .35, M('#b8643a', { roughness: .5 }), -.8, 0, .55); const wt = cyl(g, .5, .5, .02, M('#7cc6dc', { roughness: .1, metalness: .2, transparent: true, opacity: .9 }), -.8, .33, .55); wt.castShadow = false;
      for (let i = 0; i < 4; i++) sph(g, .06, M(i % 2 ? '#ff8fb1' : '#fff4dc'), -.8 + Math.cos(i * 1.7) * .3, .36, .55 + Math.sin(i * 1.7) * .3, [1, .3, 1]);
      steamAt(g, -.8, .6, .55, 2, .5);
      box(g, .8, .7, .5, M('#e6d6b6'), 1.6, 0, -1.6); towels(g, 1.6, -1.6, '#dff0ea'); plant(g, 2.05, 1.5, .85);
      A.sit = [-.8, .6, -.45]; A.staff = null;
    },
  };
  function teaBar(g, A, tea, kind) {
    const top = M('#d9a066', { roughness: .45 });
    rbox(g, 3.6, .95, .8, .08, M('#7a4424'), 0, 0, -1.2); rbox(g, 3.8, .1, .95, .06, top, 0, .95, -1.2);
    box(g, 4.4, 1.2, .3, M('#5a3018'), 0, 1.0, -1.95); box(g, 4.4, .06, .4, M('#8a5430'), 0, 1.6, -1.95);
    for (let i = 0; i < 6; i++) cyl(g, .12, .1, .22, M(['#e0574c', '#f2a541', '#4fb38a', '#5b8def', '#d17fc0', '#79b04a'][i]), -1.8 + i * .7, 1.66, -1.95);
    if (kind === 'ginger') {
      sph(g, .3, M('#b8582a', { roughness: .4 }), .3, 1.3, -1.2, [1, .8, 1]); const sp = cyl(g, .04, .06, .4, M('#b8582a'), .65, 1.2, -1.2); sp.rotation.z = -.9;
      sph(g, .12, M('#e2b36a'), -.9, 1.1, -1.1, [1.6, .6, .8]); sph(g, .1, M('#e2b36a'), -.7, 1.1, -1.25, [1.4, .6, .8]);
    } else {
      const gl = sph(g, .3, M('#f6dc6a', { roughness: .05, metalness: .1, transparent: true, opacity: .75 }), .3, 1.32, -1.2, [1, .9, 1]); gl.castShadow = false;
      cyl(g, .16, .16, .3, M('#cfe8f6', { transparent: true, opacity: .6, roughness: .1 }), -.8, 1.05, -1.15);
      for (let i = 0; i < 3; i++) sph(g, .09, M('#ffd23f', { emissive: '#ffb000', emissiveIntensity: .25 }), -.85 + i * .06, 1.42 + (i % 2) * .05, -1.15 + (i - 1) * .06);
    }
    for (const x of [-.5, -.2]) { cyl(g, .1, .08, .16, M('#ffffff', { roughness: .3 }), x, 1.05, -.95); cyl(g, .09, .09, .01, M(tea), x, 1.2, -.95); }
    steamAt(g, .3, 1.7, -1.2, 3, .45);
    for (const x of [-1.1, 1.1]) { cyl(g, .26, .2, .6, M('#8a5430'), x, 0, .1); cyl(g, .3, .3, .08, M('#c9653c'), x, .6, .1); }
    plant(g, 2.1, 1.6, .8);
    A.sit = [-1.1, .65, .25]; A.staff = null;
  }

  // ---------- โถงรอ ----------
  const LOUNGE = { seats: [], door: null };
  function lounge(root) {
    const g = new T.Group(); g.position.set(0, 0, LD / 2); root.add(g);
    const fl = new T.Mesh(new T.PlaneGeometry(RW * 2, LD), M('#ffffff', { map: tiles('#f1e2c6', '#e5cfa8', [5, 2.5]), roughness: .6 })); fl.rotation.x = -Math.PI / 2; add(fl, g, false);
    const rug = new T.Mesh(new T.PlaneGeometry(7, 2.2), M('#ffffff', { map: weave('#b84466', '#8a2a4a', [6, 2]), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-.6, .012, .6); add(rug, g, false);
    // ม้านั่งยาว
    const wd = M('#a85a30', { roughness: .55 });
    rbox(g, 8.2, .16, .8, .08, wd, -.7, .45, -.9); for (const x of [-4.4, -.7, 3]) box(g, .14, .45, .6, M('#5a3018'), x, 0, -.9);
    rbox(g, 8.2, .7, .14, .07, wd, -.7, .55, -1.3);
    for (let i = 0; i < 5; i++) rbox(g, 1.3, .12, .65, .06, M(['#f3c06a', '#e9a2b8', '#f3c06a', '#e9a2b8', '#f3c06a'][i]), -4 + i * 1.65, .61, -.88);
    for (let i = 0; i < 5; i++) LOUNGE.seats.push([-4 + i * 1.65, .72, -.75 + LD / 2]);
    // ประตูไม้ด้านขวา
    const dg = new T.Group(); dg.position.set(4.75, 0, 1.2); g.add(dg);
    box(dg, .3, 2.6, .3, M('#3a1c0e'), 0, 0, -.9); box(dg, .3, 2.6, .3, M('#3a1c0e'), 0, 0, .9); box(dg, .4, .3, 2.2, M('#3a1c0e'), 0, 2.6, 0);
    box(dg, .1, 2.4, .85, M('#9a5a30', { roughness: .5 }), -.05, 0, -.43).rotation.y = .5; box(dg, .1, 2.4, .85, M('#9a5a30', { roughness: .5 }), -.05, 0, .43).rotation.y = -.5;
    box(dg, .42, .08, 2.25, M('#f0bf4f', { metalness: .7, roughness: .3 }), 0, 2.9, 0);
    LOUNGE.door = [4.4, .9, 1.2 + LD / 2];
    // โต๊ะต้อนรับ
    rbox(g, 1.6, .9, .7, .1, M('#7a4424'), -3.9, 0, 1.5); rbox(g, 1.8, .08, .85, .05, M('#d9a066', { roughness: .4 }), -3.9, .9, 1.5);
    sph(g, .12, M('#ff8fb1'), -4.3, 1.05, 1.5); sph(g, .1, M('#fff4dc'), -4.15, 1.05, 1.6); cyl(g, .12, .1, .2, M('#f0bf4f', { metalness: .6, roughness: .3 }), -3.5, .98, 1.45);
    plant(g, 4.4, -1.8, 1.1); plant(g, -4.6, -.2, 1.05);
  }

  // ---------- โครงร้านทั้งหลัง ----------
  function shell(root) {
    const ground = new T.Mesh(new T.PlaneGeometry(60, 60), M('#ffffff', { map: grass(), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.02; add(ground, root, false);
    // ฐานเรือน
    box(root, RW * 2 + .6, .25, -Z0 + LD + .6, M('#8a5a3a'), 0, -.25, (Z0 + LD) / 2);
    // ทางเดินหิน
    for (let i = 0; i < 6; i++) { const s = cyl(root, .45, .45, .05, M('#d8cdb8', { roughness: 1 }), 6.2 + (i % 2) * .3, -.02, 3.6 + i * 1.1, 10); s.castShadow = false; }
    const wallM = M('#ffffff', { map: plaster(), roughness: .9 });
    const trim = M('#e0ad4a', { metalness: .4, roughness: .35 });
    box(root, RW * 2 + .4, 2.6, .25, wallM, 0, 0, Z0 - .12);
    box(root, .25, 2.6, -Z0 + .2, M('#ffffff', { map: plaster(), roughness: .9 }), -RW - .12, 0, Z0 / 2);
    box(root, RW * 2 + .5, .12, .35, trim, 0, 2.6, Z0 - .12); box(root, .35, .12, -Z0 + .3, trim, -RW - .12, 2.6, Z0 / 2);
    // หน้าต่างโค้ง
    const dm = new T.MeshBasicMaterial({ map: dusk() });
    for (const x of [-2.6, 2.4]) {
      const w = new T.Mesh(new T.PlaneGeometry(1.5, 1.1), dm); w.position.set(x, 1.75, Z0 + .02); root.add(w);
      box(root, 1.7, .1, .1, trim, x, 1.15, Z0 + .05); box(root, 1.7, .1, .1, trim, x, 2.3, Z0 + .05); box(root, .08, 1.1, .08, M('#6a3e1e'), x, 1.2, Z0 + .06);
    }
    for (const z of [-12.5, -6]) { const w = new T.Mesh(new T.PlaneGeometry(1.4, 1.1), dm); w.rotation.y = Math.PI / 2; w.position.set(-RW + .02, 1.75, z); root.add(w); box(root, .1, .1, 1.6, trim, -RW + .05, 1.15, z); box(root, .1, .1, 1.6, trim, -RW + .05, 2.3, z); }
    // ผนังกั้นห้องเตี้ย + เสา
    const pm = M('#f3dcb8', { roughness: .85 }), post = M('#6a3418', { roughness: .6 });
    for (let r = 1; r < ROWS; r++) { box(root, RW * 2, .55, .14, pm, 0, 0, Z0 + r * RD); box(root, RW * 2, .05, .2, trim, 0, .55, Z0 + r * RD); }
    box(root, .14, .55, -Z0, pm, 0, 0, Z0 / 2); box(root, .2, .05, -Z0, trim, 0, .55, Z0 / 2);
    box(root, RW * 2, .55, .14, pm, 0, 0, 0); box(root, RW * 2, .05, .2, trim, 0, .55, 0);
    for (let r = 0; r <= ROWS; r++) for (const x of [-RW, 0, RW]) { if (r === 0 && x !== RW) continue; box(root, .22, r === 0 ? 2.6 : .9, .22, post, x, 0, Z0 + r * RD); }
    box(root, .22, .9, .22, post, RW, 0, LD); box(root, .22, .9, .22, post, -RW, 0, LD);
  }

  // ---------- ของตกแต่งตามระดับอัปเกรด ----------
  function decor(root) {
    const g1 = new T.Group(), g2 = new T.Group(), g3 = new T.Group(); root.add(g1, g2, g3); decorG.push(g1, g2, g3);
    const cols = ['#fff4dc', '#ffd23f', '#ff8fb1'];
    for (let i = 0; i < 30; i++) { const x = -RW + .2 + i * (RW * 2 - .4) / 29; sph(g1, .07, M(cols[i % 3], { emissive: cols[i % 3], emissiveIntensity: .15 }), x, 2.35 - Math.sin(i / 29 * Math.PI * 3) ** 2 * .25, Z0 + .1); }
    for (let i = 0; i < 20; i++) { const z = Z0 + .2 + i * (-Z0 - .4) / 19; sph(g1, .07, M(cols[i % 3], { emissive: cols[i % 3], emissiveIntensity: .15 }), -RW + .1, 2.35 - Math.sin(i / 19 * Math.PI * 3) ** 2 * .25, z); }
    for (let r = 0; r < ROWS; r++) for (const x of [-RW / 2, RW / 2]) {
      const z = Z0 + r * RD + .5; cyl(g2, .01, .01, .5, M('#8a6232'), x + 1.6, 1.9, z);
      const l = sph(g2, .17, M('#ffcf7a', { emissive: '#ff9a3a', emissiveIntensity: 1.3 }), x + 1.6, 1.85, z, [1, 1.25, 1]); l.castShadow = false;
      const s = new T.Sprite(new T.SpriteMaterial({ map: SOFT, color: 0xffb347, transparent: true, opacity: .45, depthWrite: false, blending: T.AdditiveBlending })); s.position.set(x + 1.6, 1.85, z); s.scale.setScalar(1.1); g2.add(s);
    }
    for (const [x, z] of [[-4.6, 4.4], [3.4, 4.6], [-.4, 4.5]]) {
      const p = new T.Group(); p.position.set(x, 0, z); g3.add(p); cyl(p, .25, .2, .35, M('#f0ebe0', { roughness: .3 }), 0, 0, 0);
      for (let i = 0; i < 5; i++) sph(p, .09, M('#d872c8', { emissive: '#a03a9a', emissiveIntensity: .15 }), Math.sin(i) * .15, .6 + i * .1, Math.cos(i) * .12, [1, .7, 1]);
      cyl(p, .015, .015, .9, M('#3c8d4a'), 0, .3, 0);
    }
    plant(g3, 6.2, -4, 1.4, '#2f7a4a'); plant(g3, 6.4, -10, 1.6, '#2f7a4a');
  }

  // ---------- สร้างฉาก ----------
  let SOFT;
  function init(canvas) {
    if (!T) return false;
    try {
      R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { return false; }
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    SOFT = soft();
    scene = new T.Scene();
    scene.add(new T.HemisphereLight(0xfff1dc, 0x6a4a3a, .75));
    sunL = new T.DirectionalLight(0xffd9a8, 1.25); sunL.position.set(-9, 16, 8); sunL.target.position.set(0, 0, -6); scene.add(sunL, sunL.target);
    sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); const sc = sunL.shadow.camera; sc.left = -14; sc.right = 14; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 50; sunL.shadow.bias = -.0006; sunL.shadow.radius = 3;
    const fill = new T.DirectionalLight(0xc8b0ff, .3); fill.position.set(10, 6, 10); scene.add(fill);
    const root = new T.Group(); scene.add(root);
    shell(root); lounge(root); decor(root);
    STATIONS.forEach((st, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const cx = (col ? RW / 2 : -RW / 2), cz = Z0 + row * RD + RD / 2;
      const g = new T.Group(); g.position.set(cx, 0, cz); root.add(g);
      const fm = { massage: planks('#c48a5a', '#b67c4e', [1.5, 1.2]), compress: planks('#b98654', '#a87646', [1.5, 1.2]), aroma: planks('#b9967e', '#a88870', [1.5, 1.2]), ginger: tiles('#f2dfbf', '#e2c99c', [2, 1.6]), chrys: tiles('#f6eac6', '#e9d79e', [2, 1.6]), sauna: planks('#a67a54', '#966a46', [1.5, 1.2]), foot: tiles('#e2efe6', '#cfe2d6', [2, 1.6]) }[st.s];
      const fl = new T.Mesh(new T.PlaneGeometry(RW - .14, RD - .14), M('#ffffff', { map: fm, roughness: .7 })); fl.rotation.x = -Math.PI / 2; fl.position.y = .005; add(fl, g, false);
      const A = { i, g };
      BUILD[st.s](g, A);
      // แสงเรืองบนพื้นเมื่อเลือกได้
      const glow = new T.Mesh(new T.PlaneGeometry(RW - .3, RD - .3), new T.MeshBasicMaterial({ color: 0xfff2a0, transparent: true, opacity: 0, depthWrite: false })); glow.rotation.x = -Math.PI / 2; glow.position.y = .03; g.add(glow);
      const edge = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(RW - .25, .02, RD - .25)), new T.LineBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0 })); edge.position.y = .05; g.add(edge);
      // ม่านทึบห้องที่ยังไม่เปิด
      const cur = new T.Mesh(new T.BoxGeometry(RW - .1, 2.2, RD - .1), new T.MeshBasicMaterial({ color: 0x2a1430, transparent: true, opacity: .62, depthWrite: false })); cur.position.y = 1.1; g.add(cur);
      const hit = new T.Mesh(new T.BoxGeometry(RW, .3, RD), new T.MeshBasicMaterial({ visible: false })); hit.position.y = .15; hit.userData.i = i; g.add(hit);
      Object.assign(A, { glow, edge, cur, hit, can: false, cx, cz });
      rooms.push(A);
    });
    frame(); ok = true; return true;
  }

  // ---------- กล้อง: จัดให้ร้านทั้งหลังพอดีพื้นที่บนจอ ----------
  let pxScale = 1;
  function frame() {
    cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 200);
    const yaw = 11 * Math.PI / 180, pitch = 50 * Math.PI / 180, tg = new T.Vector3(0, 0, (Z0 + LD) / 2);
    cam.position.set(tg.x + Math.sin(yaw) * Math.cos(pitch) * 60, Math.sin(pitch) * 60, tg.z + Math.cos(yaw) * Math.cos(pitch) * 60); cam.lookAt(tg); cam.updateMatrixWorld();
    const inv = cam.matrixWorldInverse; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const x of [-RW - .3, RW + .3]) for (const y of [0, 2.7]) for (const z of [Z0 - .3, LD + .3]) { const v = new T.Vector3(x, y, z).applyMatrix4(inv); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    const box = { l: 4, r: 416, t: 76, b: 640 };
    const s = pxScale = Math.min((box.r - box.l) / (x1 - x0), (box.b - box.t) / (y1 - y0));
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, sx = (box.l + box.r) / 2, sy = (box.t + box.b) / 2;
    cam.left = cx - sx / s; cam.right = cam.left + W / s; cam.top = cy + sy / s; cam.bottom = cam.top - H / s; cam.updateProjectionMatrix();
  }
  function resize(dpr) { if (!ok) return; R.setPixelRatio(Math.min(2.2, dpr)); R.setSize(W, H, false); }

  // ฉายพิกัด 3 มิติ -> พิกัดบนฉาก 420x760
  const pj = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; };
  function anchors() {
    const out = { rooms: [], seats: LOUNGE.seats.map(([x, y, z]) => pj(x, y, z)), door: pj(...LOUNGE.door), scale: pxScale };
    for (const A of rooms) {
      const w = (p) => p && pj(A.cx + p[0], p[1], A.cz + p[2]);
      const head = pj(A.cx - 1.3, .5, A.cz - .2), foot = pj(A.cx + .9, .5, A.cz - .2);
      out.rooms.push({ lie: w(A.lie), sit: w(A.sit), hide: w(A.hide), staff: w(A.staff), label: pj(A.cx - RW / 2 + .35, .75, A.cz - RD / 2 + .45), prog: pj(A.cx, 2.4, A.cz), center: pj(A.cx, .2, A.cz), lieRot: Math.atan2(foot.y - head.y, foot.x - head.x) * 180 / Math.PI });
    }
    return out;
  }
  function setRooms(open) { rooms.forEach((A, i) => { A.cur.visible = !open[i]; }); }
  function setCan(i, on) { rooms[i].can = on; }
  function setBusy(i, on) { const A = rooms[i]; if (A.win) A.win.material.emissiveIntensity = on ? 1.8 : .7; A.busy = on; }
  function setDecor(lv) { decorG.forEach((g, i) => { g.visible = lv > i; }); }
  let ray;
  function pick(x, y) {
    ray = ray || new T.Raycaster(); ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam);
    const h = ray.intersectObjects(rooms.map((A) => A.hit)); return h.length ? h[0].object.userData.i : -1;
  }
  let last = 0;
  function render(now) {
    if (!ok) return;
    if (now - last < 30) return; last = now; const t = (now - t0) / 1000;
    for (const a of anim) {
      if (a.k === 'steam') { const p = (t * .35 + a.ph) % 1; a.o.position.set(a.x + Math.sin(t + a.ph * 6) * .1, a.y + p * 1.1, a.z); a.o.material.opacity = Math.sin(p * Math.PI) * .45; a.o.scale.setScalar(a.size * (.6 + p)); }
      else if (a.k === 'flame') { const f = 1 + Math.sin(t * 13 + a.ph) * .12 + Math.sin(t * 7.3 + a.ph) * .08; a.o.scale.set(1, f, 1); a.g.material.opacity = .55 + (f - 1) * 1.5; }
    }
    for (const A of rooms) { const v = A.can ? .18 + Math.sin(t * 6) * .1 : 0; A.glow.material.opacity = v; A.edge.material.opacity = A.can ? .9 : 0; }
    R.render(scene, cam);
  }
  return { init, resize, anchors, setRooms, setCan, setBusy, setDecor, pick, render, get ok() { return ok; } };
})();
