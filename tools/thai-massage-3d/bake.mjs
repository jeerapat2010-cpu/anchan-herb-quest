// อบท่า (bake pose) ของหุ่น Rocketbox (MIT) เป็นเมชนิ่ง สำหรับเกมหมอนวดไทยจับจุด
import { readFileSync, writeFileSync } from 'node:fs';
globalThis.document = { createElementNS: () => ({ addEventListener(){}, removeEventListener(){}, style:{} }) };
globalThis.window = globalThis; globalThis.self = globalThis;
const THREE = await import('/home/claude/conv/node_modules/three/build/three.module.js');
const { FBXLoader } = await import('/home/claude/conv/node_modules/three/examples/jsm/loaders/FBXLoader.js');
const [file, out, armDeg = '13', twistU = '0', twistF = '0'] = process.argv.slice(2);
const origWarn = console.warn; console.warn = () => {};
const buf = readFileSync(file); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
const obj = new FBXLoader().parse(ab, ''); console.warn = origWarn;
obj.updateMatrixWorld(true);
const B = {}; obj.traverse((o) => { if (o.isBone) B[o.name] = o; });
const wp = (n) => { const v = new THREE.Vector3(); B[n].getWorldPosition(v); return v; };
function rotWorld(bone, q) { // หมุนกระดูกด้วย quaternion ในพิกัดโลก
  const pw = new THREE.Quaternion(); bone.parent.getWorldQuaternion(pw);
  const bw = new THREE.Quaternion(); bone.getWorldQuaternion(bw);
  const nw = q.clone().multiply(bw);
  bone.quaternion.copy(pw.invert().multiply(nw)); obj.updateMatrixWorld(true);
}
for (const [S, sx] of [['L', 1], ['R', -1]]) {
  const u = `Bip01_${S}_UpperArm`, f = `Bip01_${S}_Forearm`, h = `Bip01_${S}_Hand`;
  const d0 = wp(f).sub(wp(u)).normalize();
  const a = (+armDeg) * Math.PI / 180, dt = new THREE.Vector3(sx * Math.sin(a), -Math.cos(a), 0.02).normalize();
  rotWorld(B[u], new THREE.Quaternion().setFromUnitVectors(d0, dt));
  rotWorld(B[u], new THREE.Quaternion().setFromAxisAngle(dt, sx * (+twistU) * Math.PI / 180));
  // แขนท่อนล่าง: ให้ตรงลงเกือบดิ่ง แล้วหมุนหงายมือ
  const fd0 = wp(h).sub(wp(f)).normalize();
  const fdt = new THREE.Vector3(sx * Math.sin(a * 0.8), -Math.cos(a * 0.8), 0.06).normalize();
  rotWorld(B[f], new THREE.Quaternion().setFromUnitVectors(fd0, fdt));
  rotWorld(B[f], new THREE.Quaternion().setFromAxisAngle(fdt, sx * (+twistF) * Math.PI / 180));
}
obj.updateMatrixWorld(true);
let mesh; obj.traverse((o) => { if (o.isSkinnedMesh) mesh = o; });
mesh.skeleton.update();
const g = mesh.geometry, P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
const sk = mesh.skeleton, bm = mesh.bindMatrix, bmi = mesh.bindMatrixInverse;
const boneM = sk.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, sk.boneInverses[i]));
const n = P.count, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
const M = new THREE.Matrix4(), tmp = new THREE.Matrix4(), v = new THREE.Vector3(), nv = new THREE.Vector3(), nm = new THREE.Matrix3();
const world = mesh.matrixWorld;
for (let i = 0; i < n; i++) {
  M.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);
  for (let k = 0; k < 4; k++) { const w = SW.array[i * 4 + k]; if (!w) continue; tmp.copy(boneM[SI.array[i * 4 + k]]); for (let e = 0; e < 16; e++) M.elements[e] += tmp.elements[e] * w; }
  // bindMatrix: ตำแหน่ง skinned = bmi * Σ(w*boneM) * bm * v แล้วคูณ matrixWorld
  const F = new THREE.Matrix4().multiplyMatrices(world, bmi).multiply(M).multiply(bm);
  v.fromBufferAttribute(P, i).applyMatrix4(F); pos.set([v.x, v.y, v.z], i * 3);
  nm.getNormalMatrix(F); nv.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.set([nv.x, nv.y, nv.z], i * 3);
  uv.set([UV.getX(i), UV.getY(i)], i * 2);
}
// กลุ่มวัสดุต่อสามเหลี่ยม
const triMat = new Uint8Array(n / 3);
for (const gr of g.groups) for (let t = gr.start / 3; t < (gr.start + gr.count) / 3; t++) triMat[t] = gr.materialIndex;
const mats = [].concat(mesh.material).map((m) => m.name);
writeFileSync(out + '.pos', Buffer.from(pos.buffer)); writeFileSync(out + '.nor', Buffer.from(nor.buffer));
writeFileSync(out + '.uv', Buffer.from(uv.buffer)); writeFileSync(out + '.tri', Buffer.from(triMat.buffer));
const land = {}; for (const k of ['Bip01_Head','Bip01_Neck','Bip01_L_UpperArm','Bip01_L_Forearm','Bip01_L_Hand','Bip01_L_Finger0','Bip01_L_Finger2','Bip01_L_Finger4','Bip01_L_Thigh','Bip01_L_Calf','Bip01_L_Foot','Bip01_L_Toe0','Bip01_R_Hand','Bip01_R_Calf','Bip01_R_Foot','Bip01_Spine','Bip01_Spine1','Bip01_Spine2','Bip01_Pelvis','Bip01_REye','Bip01_LEye','Bip01_MNose','Bip01_MJaw','Bip01_R_Clavicle','Bip01_L_Clavicle','Bip01_R_UpperArm','Bip01_R_Forearm','Bip01_R_Thigh']) land[k] = wp(k).toArray().map((x) => +x.toFixed(2));
writeFileSync(out + '.json', JSON.stringify({ mats, n, land }, null, 1));
console.log(out, n, mats, 'hand L', land.Bip01_L_Hand, 'thumb', land.Bip01_L_Finger0, 'pinky', land.Bip01_L_Finger4);
