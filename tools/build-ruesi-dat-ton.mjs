// เกมแยก "ฤๅษีดัดตน ท้ากล้อง": src/ruesi-dat-ton/ -> dist/ruesi-dat-ton/index.html (เว็บ) + offline.html (เล่นออฟไลน์ ไฟล์เดียว)
// ไม่แตะเกมอื่นใน repo; GA4 ติดทั้งเว็บและไฟล์ออฟไลน์
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const config = JSON.parse(read('src/config.json'));
const rs = config.ruesiDatTon || {};
const when = new Date(rs.updated || Date.now()).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const versionText = `เวอร์ชัน ${rs.version || '1.0'} · อัปเดต ${when} น.`;
const ga4 = /^G-[A-Z0-9]{4,}$/.test(config.ga4 || '') ? config.ga4 : '';
const analytics = () => !ga4 ? '' :
  `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4}');</script>\n`;

// หุ่น 3 มิติ: เว็บโหลด three.js จาก CDN และ models/ruesi.bin ทีหลัง (เล่นได้ทันทีด้วยภาพวาดสำรอง)
// ไฟล์ออฟไลน์ฝัง three.js และโมเดลไว้ในไฟล์เดียว
const modelPath = join(root, 'src/ruesi-dat-ton/models/ruesi.bin');
const model = readFileSync(modelPath);
const modelV = createHash('sha1').update(model).digest('hex').slice(0, 8);
const page = (offline) => read('src/ruesi-dat-ton/index.html')
  .replace(/<!-- @inline-css (\S+) -->\n?/, (_, f) => read(f))
  .replace(/<!-- @inline-js (\S+) -->\n?/g, (_, f) => read(f))
  .replace(/<!-- @three-offline -->\n?/, () => offline ? `<script>${read('vendor/three/three.min.js')}</script>\n<script>window.RS_MODEL_B64='${model.toString('base64')}';</script>\n` : '')
  .replace(/<!-- @analytics -->\n?/, analytics)
  .replace(/<!-- @model-v -->/g, modelV)
  .replace(/<!-- @version -->/g, () => versionText);
mkdirSync(join(root, 'dist', 'ruesi-dat-ton', 'models'), { recursive: true });
copyFileSync(modelPath, join(root, 'dist', 'ruesi-dat-ton', 'models', 'ruesi.bin'));
copyFileSync(join(root, 'src/ruesi-dat-ton/models/LICENSE-Rocketbox.txt'), join(root, 'dist', 'ruesi-dat-ton', 'models', 'LICENSE-Rocketbox.txt'));
for (const name of ['index.html', 'offline.html']) {
  const html = page(name === 'offline.html');
  if (html.includes('<!-- @')) throw new Error('ยังมี placeholder ค้างใน ruesi-dat-ton');
  writeFileSync(join(root, 'dist', 'ruesi-dat-ton', name), html);
  console.log(`dist/ruesi-dat-ton/${name}  ${(html.length / 1024).toFixed(1)} KB  (${versionText})`);
}
