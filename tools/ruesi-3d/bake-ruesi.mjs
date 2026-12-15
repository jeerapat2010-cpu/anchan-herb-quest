// สร้างหุ่นฤๅษี 3 มิติ: Rocketbox Sports_Male_01 (MIT) + ชุดฤๅษี (ผ้านุ่ง สไบ เครา ชฎา) + ท่าทั้งหมด -> ruesi.bin (RSB1)
import { readFileSync, writeFileSync } from 'node:fs';
globalThis.document = { createElementNS: () => ({ addEventListener(){}, removeEventListener(){}, style:{} }) };
globalThis.window = globalThis; globalThis.self = globalThis;
const THREE = await import((process.env.THREE_DIR || './node_modules/three') + '/build/three.module.js');
const { FBXLoader } = await import((process.env.THREE_DIR || './node_modules/three') + '/examples/jsm/loaders/FBXLoader.js');
const [fbx, texDir, out] = process.argv.slice(2);
const ow = console.warn; console.warn = () => {};
const fb = readFileSync(fbx);
const obj = new FBXLoader().parse(fb.buffer.slice(fb.byteOffset, fb.byteOffset + fb.byteLength), ''); console.warn = ow;
obj.updateMatrixWorld(true);
let mesh; obj.traverse((o) => { if (o.isSkinnedMesh) mesh = o; });
const root = obj.getObjectByName('Bip01');
const bones = [root, ...mesh.skeleton.bones];
const BI = Object.fromEntries(bones.map((b, i) => [b.name, i]));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wp = (n) => { const v = V(); bones[BI[n]].getWorldPosition(v); return v; };
// ---------- ท่าพัก ----------
const rest = bones.map((b) => ({ p: b.position.clone(), q: b.quaternion.clone() }));
function resetPose() { bones.forEach((b, i) => { b.position.copy(rest[i].p); b.quaternion.copy(rest[i].q); }); obj.updateMatrixWorld(true); }
function rotWorld(bone, q) {
  const pw = new THREE.Quaternion(); bone.parent.getWorldQuaternion(pw);
  const bw = new THREE.Quaternion(); bone.getWorldQuaternion(bw);
  bone.quaternion.copy(pw.invert().multiply(q.clone().multiply(bw))); obj.updateMatrixWorld(true);
}
function aim(b, c, d) { const B = bones[BI[b]]; const d0 = wp(c).sub(wp(b)).normalize(); rotWorld(B, new THREE.Quaternion().setFromUnitVectors(d0, V(...d).normalize())); }
const axisRot = (b, ax, deg) => rotWorld(bones[BI[b]], new THREE.Quaternion().setFromAxisAngle(V(...ax).normalize(), deg * Math.PI / 180));

// ---------- เรขาคณิตของร่างกาย (world ในท่าพัก) ----------
const g = mesh.geometry, P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
const sk = mesh.skeleton, bm = mesh.bindMatrix, bmi = mesh.bindMatrixInverse;
function skinned() { // ตำแหน่งจุดยอดหลังจัดท่า (world)
  sk.update();
  const boneM = sk.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, sk.boneInverses[i]));
  const n = P.count, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
  const M = new THREE.Matrix4(), v = V(), nv = V(), nm = new THREE.Matrix3();
  for (let i = 0; i < n; i++) {
    M.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);
    for (let k = 0; k < 4; k++) { const w = SW.array[i * 4 + k]; if (!w) continue; const e = boneM[SI.array[i * 4 + k]].elements; for (let j = 0; j < 16; j++) M.elements[j] += e[j] * w; }
    const F = new THREE.Matrix4().multiplyMatrices(mesh.matrixWorld, bmi).multiply(M).multiply(bm);
    v.fromBufferAttribute(P, i).applyMatrix4(F); pos.set([v.x, v.y, v.z], i * 3);
    nm.getNormalMatrix(F); nv.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.set([nv.x, nv.y, nv.z], i * 3);
  }
  return { pos, nor };
}
resetPose();
const R0 = skinned();
const nB = P.count;
const triMat = new Uint8Array(nB / 3); for (const gr of g.groups) for (let t = gr.start / 3; t < (gr.start + gr.count) / 3; t++) triMat[t] = gr.materialIndex;
// skin index -> ดัชนีใน bones ของเรา (skeleton index + 1)
const sIdx = new Uint8Array(nB * 4), sW = new Uint8Array(nB * 4);
for (let i = 0; i < nB; i++) {
  let ws = [0, 1, 2, 3].map((k) => SW.array[i * 4 + k]); const t = ws.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  for (let k = 0; k < 4; k++) { sIdx[i * 4 + k] = SI.array[i * 4 + k] + 1; const q = Math.round(ws[k] / t * 255); sW[i * 4 + k] = q; acc += q; }
  sW[i * 4] += 255 - acc;
}
// ขนาดศีรษะ
const headV = []; for (let t = 0; t < nB / 3; t++) if (triMat[t] === 1) for (let k = 0; k < 3; k++) headV.push(t * 3 + k);
let top = -1e9; for (const i of headV) top = Math.max(top, R0.pos[i * 3 + 1]);
const ring = (y0, y1) => { let xs = [], zs = []; for (const i of headV) { const y = R0.pos[i * 3 + 1]; if (y > y0 && y < y1) { xs.push(R0.pos[i * 3]); zs.push(R0.pos[i * 3 + 2]); } } return { minx: Math.min(...xs), maxx: Math.max(...xs), minz: Math.min(...zs), maxz: Math.max(...zs) }; };
const hb = ring(top - 9, top - 7);
const hc = { x: (hb.minx + hb.maxx) / 2, z: (hb.minz + hb.maxz) / 2, rx: (hb.maxx - hb.minx) / 2, rz: (hb.maxz - hb.minz) / 2 };
const bodyRing = (y0, y1) => { let xs = [], zs = []; for (let i = 0; i < nB; i++) { if (triMat[Math.floor(i / 3)] !== 0) continue; const y = R0.pos[i * 3 + 1], x = R0.pos[i * 3]; if (y > y0 && y < y1 && Math.abs(x) < 26) { xs.push(x); zs.push(R0.pos[i * 3 + 2]); } } return { minx: Math.min(...xs), maxx: Math.max(...xs), minz: Math.min(...zs), maxz: Math.max(...zs) }; };
console.log('head top', top.toFixed(1), hc, 'jaw', wp('Bip01_MJaw').toArray().map((x) => x.toFixed(1)), 'lip', wp('Bip01_MBottomLip').toArray().map((x) => x.toFixed(1)));

// ---------- ชุดฤๅษี ----------
const acc = { pos: [], nor: [], uv: [], si: [], sw: [], idx: [] };
function addLathe(prof, segs, cx, cz, sx, sz, uvf, weightf) { // prof: [[r, y], ...]
  const base = acc.pos.length / 3, rows = prof.length;
  for (let r = 0; r < rows; r++) for (let s = 0; s <= segs; s++) {
    const a = s / segs * Math.PI * 2 + Math.PI, [rad, y] = typeof prof[r] === 'function' ? prof[r](a) : prof[r];
    const x = cx + Math.sin(a) * rad * sx, z = cz + Math.cos(a) * rad * sz;
    acc.pos.push(x, y, z);
    const dn = V(Math.sin(a) / sx, 0, Math.cos(a) / sz).normalize(); acc.nor.push(dn.x, dn.y, dn.z);
    acc.uv.push(...uvf(s / segs, r / (rows - 1)));
    const w = weightf(x, y, z, a); acc.si.push(...w.i); acc.sw.push(...w.w);
  }
  for (let r = 0; r < rows - 1; r++) for (let s = 0; s < segs; s++) {
    const a = base + r * (segs + 1) + s, b = a + segs + 1;
    acc.idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
}
const W1 = (name) => () => ({ i: [BI[name], 0, 0, 0], w: [255, 0, 0, 0] });
const leoUV = (k) => (u, v) => [u * 0.5 * k % 0.5, 1 - v];
// ชฎาฤๅษี (ลอมพอก) ทรงกรวยยอดแหลม
const hatY = top - 8.5, hatH = 30;
addLathe(Array.from({ length: 14 }, (_, i) => { const t = i / 13; return [(1 - Math.pow(t, 0.85)) * (hc.rx + 1.2) + 0.3, hatY + t * hatH]; }), 40, hc.x, hc.z, 1, (hc.rz + 1.2) / (hc.rx + 1.2), (u, v) => [u * 0.5, 1 - v * 0.8], W1('Bip01_Head'));
// แถบทองรอบฐานชฎา + แหวนกลางชฎา + ยอด
addLathe([[hc.rx + 1.6, hatY - 1.2], [hc.rx + 2.3, hatY + 0.6], [hc.rx + 1.6, hatY + 2.6]], 40, hc.x, hc.z, 1, (hc.rz + 1.6) / (hc.rx + 1.6), (u, v) => [0.52 + v * 0.2, u], W1('Bip01_Head'));
addLathe([[(hc.rx + 1) * 0.52 + 0.4, hatY + hatH * 0.42], [(hc.rx + 1) * 0.55 + 0.9, hatY + hatH * 0.46], [(hc.rx + 1) * 0.49 + 0.4, hatY + hatH * 0.5]], 32, hc.x, hc.z, 1, (hc.rz + 1) / (hc.rx + 1), (u, v) => [0.52 + v * 0.2, u], W1('Bip01_Head'));
addLathe([[0, hatY + hatH - 0.5], [1.3, hatY + hatH + 1], [0, hatY + hatH + 2.6]], 16, hc.x, hc.z, 1, 1, (u, v) => [0.6, u], W1('Bip01_Head'));
// เคราขาวยาว
const lip = wp('Bip01_MBottomLip'), jaw = wp('Bip01_MJaw');
const bY = lip.y + 0.8, bz = lip.z - 7.6;
addLathe(Array.from({ length: 18 }, (_, i) => { const t = i / 17; const w = t < 0.16 ? 3.5 + (t / 0.16) * 4.1 : 7.6 * Math.pow((1 - t) / 0.84, 0.7); return (a) => [(w + 0.2) * (1 + 0.05 * Math.sin(a * 9 + t * 5)), bY - t * 34 - (t > 0.9 ? 1.5 * Math.cos(a * 3) : 0)]; }), 36, lip.x, bz, 1.0, 0.64, (u, v) => [0.76 + u * 0.23, v], W1('Bip01_Head'));
// หนวด
addLathe([[0.2, lip.y + 2.4], [3.4, lip.y + 1.6], [0.2, lip.y + 0.5]], 20, lip.x, lip.z - 1.6, 1.25, 0.5, (u, v) => [0.8 + u * 0.15, v], W1('Bip01_Head'));
// ผ้านุ่งหนังเสือ (กระโปรงสั้นชายหยัก) ถ่วงน้ำหนักตามต้นขา
const pelv = wp('Bip01_Pelvis'), hip = bodyRing(96, 100), hipLow = bodyRing(78, 82);
const sc = { x: 0, z: (hip.minz + hip.maxz) / 2 }, srx = (hip.maxx - hip.minx) / 2 + 1.6, srz = (hip.maxz - hip.minz) / 2 + 1.6;
const yTop = 101, yHem = 76;
const skirtW = (x, y, z) => {
  const t = Math.min(1, Math.max(0, (yTop - 6 - y) / (yTop - 6 - yHem)));
  const side = Math.min(1, Math.abs(x) / srx * 1.3), w = Math.round(255 * t * t * (0.35 + 0.65 * side));
  return { i: [BI['Bip01_Pelvis'], BI[x < 0 ? 'Bip01_R_Thigh' : 'Bip01_L_Thigh'], 0, 0], w: [255 - w, w, 0, 0] };
};
addLathe(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return (a) => [1 + Math.pow(t, 1.4) * 0.32, t < 1 ? yTop - t * (yTop - yHem) : yHem + 5 * Math.abs(Math.sin(a * 6))]; }).map((f) => (a) => { const [k, y] = f(a); return [k, y]; }), 56, sc.x, sc.z, srx, srz,
  (u, v) => [u * 0.5, 1 - v * 0.26], skirtW);
// สไบหนังเสือพาดจากไหล่ซ้ายจอ (ไหล่ขวาของหุ่น) ลงสะเอวอีกข้าง
{
  const seg = 64, base = acc.pos.length / 3, ch = bodyRing(118, 122), ccx = 0, ccz = (ch.minz + ch.maxz) / 2, crx = (ch.maxx - ch.minx) / 2, crz = (ch.maxz - ch.minz) / 2;
  const tilt = 0.62; // ความเอียงของแนวสไบ
  for (let s = 0; s <= seg; s++) {
    const a = s / seg * Math.PI * 2;
    for (const off of [-3.6, 3.6]) {
      const x0 = Math.sin(a), z0 = Math.cos(a);
      let y = 122 + (-x0) * tilt * 26 + off;
      const shrink = y > 132 ? 0.93 : y < 108 ? 0.95 : 1;
      const x = ccx + x0 * (crx + 1.3) * shrink, z = ccz + z0 * (crz + 1.4) * shrink;
      acc.pos.push(x, y, z); const dn = V(x0, 0, z0).normalize(); acc.nor.push(dn.x, dn.y, dn.z);
      acc.uv.push(s / seg * 3 % 0.5, off < 0 ? 0.9 : 0.75);
      const up = Math.min(1, Math.max(0, (y - 104) / 26)), w = Math.round(up * 255);
      acc.si.push(BI['Bip01_Spine2'], BI['Bip01_Spine'], 0, 0); acc.sw.push(w, 255 - w, 0, 0);
    }
  }
  for (let s = 0; s < seg; s++) { const a = base + s * 2; acc.idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
}

// ---------- ท่า (ทิศทางในพิกัดโลก: x ขวาจอ, y ขึ้น, z เข้าหากล้อง; แขน R ของหุ่นอยู่ซ้ายจอ) ----------
const mx = (d) => [-d[0], d[1], d[2]];
const arms = (ua, fa, hand) => ({ R: { ua, fa, hand }, L: { ua: mx(ua), fa: mx(fa), hand: hand && mx(hand) } });
const POSES = {
  neutral: { ...arms([-0.17, -1, 0.02], [-0.1, -1, 0.14]) },
  thepphanom: { ...arms([-0.25, -0.85, 0.45], [0.8, 0.4, 0.45], [0.22, 1, 0.12]) },
  chuhat: { ...arms([-0.22, 1, 0.03], [-0.12, 1, 0.05], [-0.06, 1, 0]) },
  kaekiatSide: { ...arms([-1, 0.02, 0], [-1, 0.03, 0], [-1, 0.02, 0]) },
  kaekiatUp: { ...arms([-0.3, 1, 0.05], [0.42, 1, 0.05], [0.7, 0.75, 0]) },
  duengSok: { R: { ua: [-0.12, -0.85, 0.5], fa: [0.8, 0.55, 0.27] }, L: { ua: [-0.45, -0.05, 0.9], fa: [-0.97, 0.12, -0.15], hand: [-1, 0.1, 0] } },
  yingthanu: { R: { ua: [-1, 0.03, 0], fa: [-1, 0.03, 0], hand: [-1, 0.05, 0] }, L: { ua: [1, 0.02, -0.15], fa: [-0.95, 0.05, 0.3], hand: [-0.6, 0, 0.8] } },
  damrong: { spine: 14, ...arms([-0.2, -0.9, 0.42], [0.55, -0.05, 0.85], [0.35, 0, 1]), legs: { R: { th: [-0.25, -0.62, 0.75], ca: [-0.05, -1, -0.28] }, L: { th: [0.25, -0.62, 0.75], ca: [0.05, -1, -0.28] } } },
  nangbaep: { head: -16, R: { ua: [-0.22, -1, 0.04], fa: [0.1, -1, 0.2] }, L: { ua: [0.22, -0.85, -0.45], fa: [-0.85, 0.15, -0.45] } },
  tenkhon: { R: { ua: [-0.26, -0.93, 0.36], fa: [0.42, -0.85, 0.32] }, L: { ua: [0.25, -1, 0.05], fa: [0.05, -1, 0.15] }, legs: { R: { th: [-0.12, -0.25, 0.96], ca: [-0.02, -1, 0.08], ft: [0, -0.35, 1] }, L: { th: [0.1, -1, 0.02], ca: [0.05, -1, 0] } } },
  yuenNuat: { spine: 62, headPitch: -12, ...arms([-0.08, -1, 0.15], [0, -1, 0.1]) },
};
const QS = 32767;
const poseOut = {};
for (const [id, p] of Object.entries(POSES)) {
  resetPose();
  if (p.spine) for (const b of ['Bip01_Spine', 'Bip01_Spine1', 'Bip01_Spine2']) axisRot(b, [1, 0, 0], p.spine / 3);
  if (p.head) axisRot('Bip01_Head', [0, 0, 1], p.head);
  if (p.headPitch) axisRot('Bip01_Neck', [1, 0, 0], p.headPitch);
  for (const S of ['R', 'L']) {
    const a = p[S]; if (!a) continue;
    aim(`Bip01_${S}_UpperArm`, `Bip01_${S}_Forearm`, a.ua);
    aim(`Bip01_${S}_Forearm`, `Bip01_${S}_Hand`, a.fa);
    if (a.hand) aim(`Bip01_${S}_Hand`, `Bip01_${S}_Finger2`, a.hand);
    const l = p.legs && p.legs[S];
    if (l) {
      aim(`Bip01_${S}_Thigh`, `Bip01_${S}_Calf`, l.th);
      aim(`Bip01_${S}_Calf`, `Bip01_${S}_Foot`, l.ca);
      aim(`Bip01_${S}_Foot`, `Bip01_${S}_Toe0`, l.ft || [0, -0.42, 1]);
    }
  }
  // ให้เท้าแตะพื้น
  const sp = skinned(); let minY = 1e9; for (let i = 1; i < sp.pos.length; i += 3) minY = Math.min(minY, sp.pos[i]);
  root.position.y -= minY - 0.0; obj.updateMatrixWorld(true);
  poseOut[id] = { root: root.position.toArray().map((x) => +x.toFixed(2)), q: bones.map((b) => b.quaternion.toArray().map((x) => Math.round(x * QS))) };
  console.log(id, 'minY', minY.toFixed(1));
}
// ---------- รวมและเขียนไฟล์ ----------
// ร่างกาย: รวมจุดซ้ำ (index)
const key = new Map(), pos = [], nor = [], uv = [], si = [], sw = [], idx = [], grp = [[], [], []];
for (let t = 0; t < nB / 3; t++) for (let k = 0; k < 3; k++) {
  const i = t * 3 + k, p3 = [0, 1, 2].map((c) => Math.round(R0.pos[i * 3 + c] * 50)), u2 = [UV.getX(i), UV.getY(i)].map((x) => Math.round(x * 4096));
  const kk = p3.join() + '|' + u2.join() + '|' + triMat[t];
  let id = key.get(kk);
  if (id == null) { id = pos.length / 3; key.set(kk, id); pos.push(...R0.pos.slice(i * 3, i * 3 + 3)); nor.push(...R0.nor.slice(i * 3, i * 3 + 3)); uv.push(UV.getX(i), UV.getY(i)); si.push(...sIdx.slice(i * 4, i * 4 + 4)); sw.push(...sW.slice(i * 4, i * 4 + 4)); }
  grp[triMat[t]].push(id);
}
const off = pos.length / 3;
pos.push(...acc.pos); nor.push(...acc.nor); uv.push(...acc.uv); si.push(...acc.si); sw.push(...acc.sw); grp[2] = acc.idx.map((i) => i + off);
for (const gi of grp) idx.push(...gi);
const groups = [[0, grp[0].length, 0], [grp[0].length, grp[1].length, 1], [grp[0].length + grp[1].length, grp[2].length, 2]];
const nv = pos.length / 3; if (nv >= 65536) throw new Error('too many verts ' + nv);
const qp = Int16Array.from(pos, (x) => Math.round(x * 100));
const qn = Int8Array.from(nor, (x) => Math.round(Math.max(-1, Math.min(1, x)) * 127));
const qu = Uint16Array.from(uv, (x) => Math.round(Math.max(0, Math.min(1, x)) * 65535));
const blobs = [['pos', Buffer.from(qp.buffer)], ['nor', Buffer.from(qn.buffer)], ['uv', Buffer.from(qu.buffer)], ['si', Buffer.from(Uint8Array.from(si))], ['sw', Buffer.from(Uint8Array.from(sw))], ['idx', Buffer.from(Uint16Array.from(idx).buffer)],
  ['body', readFileSync(texDir + '/body.jpg')], ['head', readFileSync(texDir + '/head.jpg')], ['acc', readFileSync(texDir + '/acc.jpg')]];
const head = { nv, ni: idx.length, groups, bones: bones.map((b, i) => ({ n: b.name, p: b === root ? -1 : BI[b.parent.name], pos: b.position.toArray().map((x) => +x.toFixed(3)), q: rest[i].q.toArray().map((x) => +x.toFixed(6)) })), poses: poseOut, qs: QS, blobs: {} };
let body = Buffer.alloc(0), o = 0;
for (const [k, b] of blobs) { head.blobs[k] = [o, b.length]; const pad = Buffer.alloc((4 - (b.length % 4)) % 4); body = Buffer.concat([body, b, pad]); o = body.length; }
let hj = Buffer.from(JSON.stringify(head)); hj = Buffer.concat([hj, Buffer.alloc((4 - hj.length % 4) % 4, 32)]);
const hdr = Buffer.alloc(8); hdr.write('RSB1', 0); hdr.writeUInt32LE(hj.length, 4);
writeFileSync(out, Buffer.concat([hdr, hj, body]));
console.log('verts', nv, 'tris', idx.length / 3, 'KB', ((8 + hj.length + body.length) / 1024).toFixed(0));
