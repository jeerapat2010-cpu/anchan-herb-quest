// ---------- หุ่นคน 3 มิติ ----------
// โมเดล Microsoft Rocketbox (ไลเซนส์ MIT) วาดด้วย three.js ไว้หลังชั้น SVG ที่ใช้วาดจุดกด
// กล้องแบบ orthographic ตาม viewBox ของ SVG ทำให้จุดกดซ้อนตรงร่างกายพอดี
// ถ้าเครื่องไม่รองรับ WebGL หรือโหลดโมเดลไม่ได้ เกมจะใช้ภาพวาด 2 มิติแบบเดิมต่อไป
const BODY_DEFAULT = true; // เปิดหุ่น 3 มิติเป็นค่าเริ่มต้น
const BODY = (() => {
  const S = 4.6, Y0 = 872; // 1 ซม. = 4.6 หน่วย SVG, พื้น = y 872
  const B = { on: false, ok: false };
  const ORIG = { pts: {}, box: {} };
  for (const k in PTS) ORIG.pts[k] = [PTS[k].x, PTS[k].y];
  for (const k in VIEWS) ORIG.box[k] = VIEWS[k].box.slice();
  let T, renderer, scene, cam, cvs, shadow, av = {}, cur = null, dirty = true, vb = [0, 0, 400, 900];
  let rotY = 0, rotFrom = 0, rotTo = 0, rotT0 = 0, flinchT = 0, lastMood = '', raf = 0, W = 0, H = 0;
  const tint = { value: 0 }, hairCol = { value: null }, outC = { value: null }, outK = { value: 0 };
  const OUTFITS = ['#2f6fb8', '#1f9a86', '#b8344f', '#e0a020', '#8a60d0', '#3f8f48', '#d9622b', '#c2467f'];

  function webgl() { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } }
  function getThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; s.onload = () => window.THREE ? ok(window.THREE) : no(); s.onerror = no; document.head.appendChild(s); });
  }
  function getPack(sex) {
    const emb = window.TM_MODELS && window.TM_MODELS[sex];
    const url = emb ? 'data:application/octet-stream;base64,' + emb : `models/${sex}.bin?v=<!-- @model-v -->`;
    return fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
  }
  function img(bytes) {
    return new Promise((ok, no) => { const u = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' })), im = new Image(); im.onload = () => { ok(im); setTimeout(() => URL.revokeObjectURL(u), 1000); }; im.onerror = no; im.src = u; });
  }
  async function build(sex, buf) {
    const dv = new DataView(buf), hl = dv.getUint32(4, true);
    if (String.fromCharCode(...new Uint8Array(buf, 0, 4)) !== 'TMB1') throw new Error('bad model');
    const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl))), base = 8 + hl;
    const blob = (k) => { const [o, n] = h.blobs[k]; return buf.slice(base + o, base + o + n); };
    const qp = new Int16Array(blob('pos')), qn = new Int8Array(blob('nor')), qu = new Uint16Array(blob('uv'));
    const pos = new Float32Array(qp.length), nor = new Float32Array(qn.length), uv = new Float32Array(qu.length);
    for (let i = 0; i < qp.length; i++) { pos[i] = qp[i] / 100; nor[i] = qn[i] / 127; }
    for (let i = 0; i < qu.length; i++) uv[i] = qu[i] / 65535 * 1.1 - .05;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setAttribute('hair', new T.BufferAttribute(new Float32Array(new Uint8Array(blob('hair'))), 1));
    g.setIndex(new T.BufferAttribute(new Uint16Array(blob('idx')), 1));
    h.groups.forEach(([s, c, m]) => g.addGroup(s, c, m));
    const names = ['body', 'bodyN', 'head', 'headN', 'hairC', 'hairA'];
    const ims = await Promise.all(names.map((k) => img(blob(k))));
    const tx = {}; const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    names.forEach((k, i) => { const t = new T.Texture(ims[i]); t.anisotropy = aniso; if (k === 'body' || k === 'head' || k === 'hairC') t.encoding = T.sRGBEncoding; t.needsUpdate = true; tx[k] = t; });
    const hairShader = (m) => {
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uTint = tint; sh.uniforms.uHair = hairCol;
        sh.vertexShader = 'attribute float hair;\nvarying float vHair;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHair = hair;');
        // ผมสีเข้ม: ไม่ให้เงาวาว (roughness = 1) และย้อมสีผมหงอกตามผู้ป่วย
        sh.fragmentShader = 'uniform float uTint;\nuniform vec3 uHair;\nvarying float vHair;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  float hairL = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722)), hairK = vHair * smoothstep(.1, .025, hairL);
  diffuseColor.rgb = mix(diffuseColor.rgb, uHair * (.4 + 1.1 * hairL), uTint * hairK);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, 1., hairK);');
      };
    };
    const skin = { roughness: .62, metalness: 0, normalScale: new T.Vector2(.7, .7) };
    const mats = [
      new T.MeshStandardMaterial({ ...skin, map: tx.body, normalMap: tx.bodyN }),
      new T.MeshStandardMaterial({ ...skin, map: tx.head, normalMap: tx.headN, roughness: .55 }),
      new T.MeshLambertMaterial({ map: tx.hairC, alphaMap: tx.hairA, alphaTest: .42, side: T.DoubleSide, color: 0xb0b0b0 }),
    ];
    hairShader(mats[1]); hairShader(mats[2]);
    // แต่งตัว: ย้อมสีเสื้อผ้า (พิกเซลที่ไม่ใช่สีผิว) ตามผู้ป่วยแต่ละคน ผิวและหน้าไม่เปลี่ยน
    outC.value = new T.Color(0x1f9a86);
    mats[0].onBeforeCompile = (sh) => {
      sh.uniforms.uOut = outC; sh.uniforms.uOutK = outK;
      sh.fragmentShader = 'uniform vec3 uOut;\nuniform float uOutK;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  float oL = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
  float oSkin = smoothstep(1.1, 1.4, diffuseColor.r / (diffuseColor.g + .002)) * smoothstep(1.04, 1.3, diffuseColor.g / (diffuseColor.b + .002)) * step(.035, oL);
  diffuseColor.rgb = mix(diffuseColor.rgb, uOut * (.32 + 2.2 * sqrt(oL)), (1. - oSkin) * uOutK * .9);`);
    };
    const mesh = new T.Mesh(g, mats); mesh.visible = false; mesh.frustumCulled = false;
    scene.add(mesh); av[sex] = mesh;
    if (dbg) B.dbg = { T, scene, av, render: () => { dirty = true; } };
  }
  function setup() {
    const chart = document.querySelector('#chart'), fig = document.querySelector('#fig');
    cvs = document.createElement('canvas'); cvs.id = 'body3d'; cvs.setAttribute('aria-hidden', 'true');
    chart.insertBefore(cvs, fig);
    renderer = new T.WebGLRenderer({ canvas: cvs, antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding; renderer.setClearColor(0, 0);
    scene = new T.Scene();
    cam = new T.OrthographicCamera(-1, 1, 1, -1, -300, 300); cam.position.set(0, 0, 150);
    scene.add(new T.HemisphereLight(0xfff1dc, 0x5a4034, .85));
    const key = new T.DirectionalLight(0xffe4c4, .95); key.position.set(-60, 140, 110); scene.add(key);
    const fill = new T.DirectionalLight(0xd6e2ff, .3); fill.position.set(90, 50, 70); scene.add(fill);
    const rim = new T.DirectionalLight(0xffd29a, .55); rim.position.set(30, 90, -120); scene.add(rim);
    // เงาใต้เท้า
    const sc = document.createElement('canvas'); sc.width = 128; sc.height = 32; const x = sc.getContext('2d');
    const gr = x.createRadialGradient(64, 16, 2, 64, 16, 64); gr.addColorStop(0, 'rgba(60,30,10,.55)'); gr.addColorStop(1, 'rgba(60,30,10,0)');
    x.setTransform(1, 0, 0, .25, 0, 12); x.fillStyle = gr; x.fillRect(0, -64, 128, 128);
    shadow = new T.Mesh(new T.PlaneGeometry(76, 14), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }));
    shadow.position.set(0, 0, -40); shadow.visible = false; scene.add(shadow);
    addEventListener('resize', () => { dirty = true; });
  }
  function camFit() {
    const w = cvs.clientWidth, h = cvs.clientHeight; if (!w || !h) return false;
    if (w !== W || h !== H) { W = w; H = h; renderer.setSize(w, h, false); }
    const [x, y, bw, bh] = vb, s = Math.max(bw / w, bh / h), cx = x + bw / 2, cy = y + bh / 2, hw = w * s / 2, hh = h * s / 2;
    cam.left = (cx - hw - 200) / S; cam.right = (cx + hw - 200) / S; cam.top = (Y0 - (cy - hh)) / S; cam.bottom = (Y0 - (cy + hh)) / S;
    cam.updateProjectionMatrix(); return true;
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!B.on || !cur || !cvs.offsetParent) return;
    if (cvs.clientWidth !== W || cvs.clientHeight !== H) dirty = true;
    let anim = false;
    if (rotT0) { const k = Math.min(1, (now - rotT0) / 750), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; rotY = rotFrom + (rotTo - rotFrom) * e; if (k >= 1) rotT0 = 0; anim = true; }
    let fx = 0;
    if (flinchT) { const k = (now - flinchT) / 420; if (k >= 1) flinchT = 0; else { fx = Math.sin(k * 26) * (1 - k) * .5; anim = true; } }
    if (!dirty && !anim) return;
    dirty = false;
    cur.rotation.y = rotY; cur.position.x = fx;
    if (camFit()) renderer.render(scene, cam);
  }
  function applyCoords(sex) {
    const D = BODY3D[sex];
    for (const k in PTS) { const p = D ? D.pts[k] : ORIG.pts[k]; if (p) { PTS[k].x = p[0]; PTS[k].y = p[1]; } }
    for (const k in VIEWS) { const b = D ? D.box[k] : ORIG.box[k]; if (b) VIEWS[k].box = b.slice(); }
  }
  function lum(hex) { const c = parseInt(hex.slice(1), 16); return (.299 * (c >> 16 & 255) + .587 * (c >> 8 & 255) + .114 * (c & 255)) / 255; }

  // เรียกตอนเปลี่ยนผู้ป่วย: คืน true ถ้าใช้หุ่น 3 มิติ
  B.use = (c) => {
    if (!B.ok || !c) return B.on;
    const sex = c.sex === 'f' ? 'f' : 'm';
    if (!B.on) { B.on = true; document.querySelector('#chart').classList.add('real'); }
    if (cur !== av[sex]) { if (cur) cur.visible = false; cur = av[sex]; cur.visible = true; }
    shadow.visible = true;
    { let h = 0; const nm = String(c.name || c.sex || 'x'); for (let i = 0; i < nm.length; i++) h = (h * 31 + nm.charCodeAt(i)) >>> 0; outC.value.set(c.outfit || OUTFITS[h % OUTFITS.length]).convertSRGBToLinear(); outK.value = c.outfit === false ? 0 : 1; }
    const gray = c.hair && lum(c.hair) > .3;
    tint.value = gray ? Math.min(.9, .35 + lum(c.hair) * .55) : 0;
    hairCol.value = new T.Color(c.hair || '#222222').convertSRGBToLinear();
    const cards = cur.material[2], at = gray ? .8 : .42;
    if (cards.alphaTest !== at) { cards.alphaTest = at; cards.needsUpdate = true; }
    applyCoords(sex); dirty = true;
    return true;
  };
  B.glow = (k) => { const s = cur === av.f ? 'f' : 'm', g = BODY3D[s].glow[k]; return g === undefined ? undefined : g; };
  B.view = (v, instant) => {
    if (!B.on) return; const to = v === 'back' ? Math.PI : 0;
    if (instant) { rotY = rotTo = to; rotT0 = 0; dirty = true; return; }
    if (to === rotTo) return; rotFrom = rotY; rotTo = to; rotT0 = performance.now();
  };
  B.vb = (box) => { vb = box; dirty = true; };
  B.mood = (m) => { if (m === lastMood) return; if (B.on && m === 'pain' && lastMood !== 'pain') flinchT = performance.now(); lastMood = m; };

  // ?2d=1 = ใช้แผนภาพแบบภาพวาดเดิม, ?3d=1 = บังคับลองหุ่น 3 มิติ
  const q = location.search, dbg = /[?&]3d=debug/.test(q);
  const say = (t) => { B.state = t; if (dbg) { let d = document.querySelector('#b3dbg'); if (!d) { d = document.createElement('div'); d.id = 'b3dbg'; d.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:99;font:12px monospace;color:#fff;background:#000a;padding:2px 6px'; document.body.appendChild(d); } d.textContent = '3D: ' + t; } };
  const want = /[?&]2d=1/.test(q) ? false : /[?&]3d=(1|debug)/.test(q) ? true : BODY_DEFAULT;
  if (!want) say('off');
  else if (!webgl()) say('no WebGL');
  else {
    say('loading three');
    getThree().then((three) => { T = three; say('loading models'); setup(); return Promise.all(['m', 'f'].map((s) => getPack(s).then((b) => build(s, b)))); })
      .then(() => { B.ok = true; say('ready'); raf = requestAnimationFrame(loop); })
      .catch((e) => { B.ok = false; say('error ' + (e && e.message || e)); if (cvs) cvs.remove(); });
  }
  return B;
})();
