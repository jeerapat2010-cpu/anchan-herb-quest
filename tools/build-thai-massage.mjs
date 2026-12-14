// เกมแยก "หมอนวดไทยจับจุด": src/thai-massage/ -> dist/thai-massage/index.html (เว็บ) + offline.html (เล่นออฟไลน์)
// ไม่แตะเกมอื่นใน repo; GA4 ติดทั้งเว็บและไฟล์ออฟไลน์
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const config = JSON.parse(read('src/config.json'));
const sg = config.thaiMassage || {};
const when = new Date(sg.updated || Date.now()).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const versionText = `เวอร์ชัน ${sg.version || '1.0'} · อัปเดต ${when} น.`;
const ga4 = /^G-[A-Z0-9]{4,}$/.test(config.ga4 || '') ? config.ga4 : '';
const analytics = (offline) => !ga4 ? '' :
  `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4}');</script>\n`;

// หุ่น 3 มิติ: เว็บโหลด three.js จาก CDN และไฟล์ models/*.bin ทีหลัง (เกมเริ่มเล่นได้ทันที)
// ไฟล์ออฟไลน์ฝัง three.js และโมเดลไว้ในไฟล์เดียว
const MODELS = ['m', 'f'];
// ใส่รหัสไฟล์โมเดลท้าย URL ให้เบราว์เซอร์โหลดใหม่ทุกครั้งที่โมเดลเปลี่ยน
const modelV = createHash('sha1').update(Buffer.concat(MODELS.map((m) => readFileSync(join(root, 'src/thai-massage/models', m + '.bin'))))).digest('hex').slice(0, 10);
const threeOffline = () => `<script>${read('vendor/three/three.min.js')}</script>\n<script>window.TM_MODELS={${MODELS.map((m) => `${m}:'${readFileSync(join(root, 'src/thai-massage/models', m + '.bin')).toString('base64')}'`).join(',')}};</script>\n`;

function build(offline) {
  return read('src/thai-massage/index.html')
    .replace(/<!-- @inline-css (\S+) -->\n?/, (_, f) => read(f))
    .replace(/<!-- @inline-js (\S+) -->\n?/g, (_, f) => read(f))
    .replace(/<!-- @three-offline -->\n?/, () => offline ? threeOffline() : '')
    .replace(/<!-- @analytics -->\n?/, () => analytics(offline))
    .replace(/<!-- @model-v -->/g, () => modelV)
    .replace(/<!-- @version -->/g, () => versionText);
}

mkdirSync(join(root, 'dist', 'thai-massage', 'models'), { recursive: true });
for (const f of [...MODELS.map((m) => m + '.bin'), 'LICENSE-Rocketbox.txt']) copyFileSync(join(root, 'src/thai-massage/models', f), join(root, 'dist/thai-massage/models', f));
for (const [name, offline] of [['index.html', false], ['offline.html', true]]) {
  const html = build(offline);
  if (html.includes('<!-- @')) throw new Error(`ยังมี placeholder ค้างใน thai-massage/${name}`);
  writeFileSync(join(root, 'dist', 'thai-massage', name), html);
  console.log(`dist/thai-massage/${name}  ${(html.length / 1024).toFixed(1)} KB  (${versionText})`);
}
