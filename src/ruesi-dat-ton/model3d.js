// ===== หุ่นฤๅษี 3 มิติ (โมเดลคน Microsoft Rocketbox ไลเซนส์ MIT + ชุดฤๅษีที่สร้างเพิ่ม) =====
// โหลด three.js r128 และไฟล์ models/ruesi.bin (ไฟล์ออฟไลน์ฝังไว้ในหน้า) แล้ววาดลงแคนวาส 2 มิติที่ต้องการ
// ถ้าเครื่องไม่รองรับ WebGL หรือโหลดไม่สำเร็จ เกมจะใช้ภาพวาดเวกเตอร์เดิมแทน
const Ruesi3D = (() => {
  const M = { ok: false, failed: false };
  let T, renderer, scene, cam, mesh, bones = [], rest = [], poses = {}, qs = 32767;
  const qa = {}, qb = {};
  function webgl() { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } }
  function getThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; s.onload = () => (window.THREE ? ok(window.THREE) : no(new Error('three'))); s.onerror = () => no(new Error('three')); document.head.appendChild(s); });
  }
  function getPack() {
    if (window.RS_MODEL_B64) return fetch('data:application/octet-stream;base64,' + window.RS_MODEL_B64).then((r) => r.arrayBuffer());
    return fetch('models/ruesi.bin?v=<!-- @model-v -->').then((r) => { if (!r.ok) throw new Error('model ' + r.status); return r.arrayBuffer(); });
  }
  const tex = (bytes) => new Promise((ok, no) => {
    const u = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' })), im = new Image();
    im.onload = () => { const t = new T.Texture(im); t.encoding = T.sRGBEncoding; t.flipY = true; t.anisotropy = 4; t.needsUpdate = true; ok(t); setTimeout(() => URL.revokeObjectURL(u), 2000); };
    im.onerror = no; im.src = u;
  });
  async function build(buf) {
    if (String.fromCharCode(...new Uint8Array(buf, 0, 4)) !== 'RSB1') throw new Error('bad model');
    const hl = new DataView(buf).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl))), base = 8 + hl;
    const blob = (k) => { const [o, n] = h.blobs[k]; return buf.slice(base + o, base + o + n); };
    const qp = new Int16Array(blob('pos')), qn = new Int8Array(blob('nor')), qu = new Uint16Array(blob('uv'));
    const si = new Uint8Array(blob('si')), sw = new Uint8Array(blob('sw')), idx = new Uint16Array(blob('idx'));
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(Float32Array.from(qp, (x) => x / 100), 3));
    g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(qn, (x) => x / 127), 3));
    g.setAttribute('uv', new T.BufferAttribute(Float32Array.from(qu, (x) => x / 65535), 2));
    g.setAttribute('skinIndex', new T.BufferAttribute(Uint16Array.from(si), 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(Float32Array.from(sw, (x) => x / 255), 4));
    g.setIndex(new T.BufferAttribute(idx, 1));
    for (const [s, c, m] of h.groups) g.addGroup(s, c, m);
    const [tb, th, ta] = await Promise.all([tex(blob('body')), tex(blob('head')), tex(blob('acc'))]);
    const mat = (map, o = {}) => new T.MeshStandardMaterial(Object.assign({ map, skinning: true, roughness: 0.62, metalness: 0 }, o));
    const mats = [mat(tb, { roughness: 0.55 }), mat(th, { roughness: 0.5 }), mat(ta, { roughness: 0.8, side: T.DoubleSide })];
    mesh = new T.SkinnedMesh(g, mats);
    bones = h.bones.map((b) => { const B = new T.Bone(); B.name = b.n; B.position.fromArray(b.pos); B.quaternion.fromArray(b.q); return B; });
    h.bones.forEach((b, i) => { if (b.p >= 0) bones[b.p].add(bones[i]); });
    rest = h.bones.map((b) => b.pos);
    mesh.add(bones[0]); mesh.updateMatrixWorld(true);
    mesh.bind(new T.Skeleton(bones));
    mesh.frustumCulled = false;
    poses = h.poses; qs = h.qs;
    scene.add(mesh);
  }
  function setupScene() {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    scene = new T.Scene();
    cam = new T.PerspectiveCamera(24, 0.8, 10, 2000);
    scene.add(new T.HemisphereLight(0xfff1dc, 0x4a3050, 0.75));
    const key = new T.DirectionalLight(0xffe2b8, 1.25); key.position.set(160, 260, 320); scene.add(key);
    const rim = new T.DirectionalLight(0xffb070, 0.9); rim.position.set(-260, 180, -220); scene.add(rim);
    const fill = new T.DirectionalLight(0xb8c8ff, 0.35); fill.position.set(-200, 80, 260); scene.add(fill);
  }
  function load() {
    if (M.promise) return M.promise;
    M.promise = (async () => {
      if (!webgl()) throw new Error('no webgl');
      T = await getThree();
      setupScene();
      await build(await getPack());
      M.ok = true;
    })().catch((e) => { M.failed = true; console.warn('Ruesi3D', e); throw e; });
    return M.promise;
  }
  function slerpPose(a, b, t) {
    const A = poses[a] || poses.neutral, B = poses[b] || poses.neutral;
    for (let i = 0; i < bones.length; i++) {
      const x = A.q[i], y = B.q[i];
      bones[i].quaternion.set(x[0] / qs, x[1] / qs, x[2] / qs, x[3] / qs).normalize();
      if (t > 0) { const q2 = new T.Quaternion(y[0] / qs, y[1] / qs, y[2] / qs, y[3] / qs).normalize(); bones[i].quaternion.slerp(q2, t); }
    }
    bones[0].position.set(A.root[0] + (B.root[0] - A.root[0]) * t, A.root[1] + (B.root[1] - A.root[1]) * t, A.root[2] + (B.root[2] - A.root[2]) * t);
  }
  // วาดหุ่นลงแคนวาส 2 มิติ: from/to = ชื่อท่า, k = 0..1, time = วินาที (ใช้หายใจ/หมุนเล็กน้อย)
  function draw(ctx, from, to, k, box, time = 0, opts = {}) {
    if (!M.ok) return false;
    const w = Math.max(2, Math.round(box.w)), h = Math.max(2, Math.round(box.h));
    if (renderer.domElement.width !== w || renderer.domElement.height !== h) renderer.setSize(w, h, false);
    slerpPose(from, to, k);
    // หายใจ: อกขยับเบาๆ
    const sp = bones.find((b) => b.name === 'Bip01_Spine2');
    if (sp) sp.rotateX(Math.sin(time * 1.6) * 0.012);
    mesh.rotation.y = opts.yaw != null ? opts.yaw : Math.sin(time * 0.35) * 0.22;
    const height = opts.crop === 'upper' ? 120 : 214;
    cam.aspect = w / h;
    const fovR = cam.fov * Math.PI / 180, dist = (height / 2) / Math.tan(fovR / 2) / Math.min(1, cam.aspect / 0.8) * 1.04;
    const cy = opts.crop === 'upper' ? 140 : 104;
    cam.position.set(0, cy + 8, dist); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix();
    renderer.render(scene, cam);
    ctx.drawImage(renderer.domElement, box.x, box.y, box.w, box.h);
    return true;
  }
  return Object.assign(M, { load, draw });
})();
