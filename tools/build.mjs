// รวมไฟล์ใน src/ เป็นเกม HTML ไฟล์เดียว
//   node tools/build.mjs            -> dist/index.html (โหลด three.js จาก CDN) + dist/anchan-offline.html (ฝัง three.js เล่นได้ไม่ต้องต่อเน็ต)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';

const herbs = JSON.parse(read('src/data/herbs.json'));
const quests = JSON.parse(read('src/data/quests.json'));
const lessons = JSON.parse(read('src/data/lessons.json'));
const story = JSON.parse(read('src/data/story.json'));
const config = JSON.parse(read('src/config.json'));
// เวอร์ชันและเวลาอัปเดต (แก้ที่ src/config.json ทุกครั้งที่ปล่อยเวอร์ชันใหม่) แสดงในเมนูหน้าปกและเครดิต
const versionText = `เวอร์ชัน ${config.version} · อัปเดต ${new Date(config.updated).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })} น.`;
const ga4 = /^G-[A-Z0-9]{4,}$/.test(config.ga4 || '') ? config.ga4 : '';
// GA4 ใส่เฉพาะไฟล์เว็บ (ไฟล์ออฟไลน์ไม่ส่งข้อมูลออก)
const analytics = (offline) => !ga4 || offline ? '' :
  `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4}');</script>\n`;
// ข้อมูลส่วนตรวจทาน (review) ใช้สำหรับผู้เชี่ยวชาญเท่านั้น ไม่ต้องใส่ในเกม
const gameHerbs = Object.fromEntries(Object.entries(herbs).map(([k, { review, ...h }]) => [k, h]));
const gameData = `const GAME_DATA=${JSON.stringify({ herbs: gameHerbs, quests, lessons, story })};`;

function build(offline) {
  const three = offline
    ? `<script>${read('vendor/three/three.min.js')}</script>`
    : `<script src="${THREE_CDN}"></script>`;
  return read('src/index.html')
    .replace(/<!-- @inline-css (\S+) -->\n?/, (_, f) => read(f))
    .replace(/<!-- @inline-js (\S+) -->\n?/g, (_, f) => read(f))
    .replace('<!-- @game-data -->', () => gameData)
    .replace('<!-- @three -->', () => three)
    .replace(/<!-- @analytics -->\n?/, () => analytics(offline))
    .replace(/<!-- @version -->/g, () => versionText);
}

mkdirSync(join(root, 'dist'), { recursive: true });
for (const [name, offline] of [['index.html', false], ['anchan-offline.html', true]]) {
  const html = build(offline);
  if (html.includes('<!-- @')) throw new Error(`ยังมี placeholder ค้างใน ${name}`);
  writeFileSync(join(root, 'dist', name), html);
  if (!offline) console.log(ga4 ? `GA4: ${ga4}` : 'GA4: ยังไม่ได้ตั้งค่า (src/config.json)');
  console.log(`dist/${name}  ${(html.length / 1024).toFixed(1)} KB`);
}

// ฉากทดลองแยก (ไม่กระทบเกมหลัก): src/preview-iso/index.html -> dist/preview-iso/index.html
const pv = config.preview || {};
const pvText = `ฉากทดลอง ${pv.version || '0.1'} · อัปเดต ${new Date(pv.updated || Date.now()).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })} น.`;
const pvHerbs = JSON.stringify(Object.fromEntries(['fa', 'kamin', 'takrai', 'aloe', 'plai'].map((k) => [k, gameHerbs[k]])));
mkdirSync(join(root, 'dist', 'preview-iso'), { recursive: true });
for (const [name, offline] of [['index.html', false], ['offline.html', true]]) {
  const three = offline ? `<script>${read('vendor/three/three.min.js')}</script>` : `<script src="${THREE_CDN}"></script>`;
  const html = read('src/preview-iso/index.html')
    .replace('<!-- @herbs -->', () => pvHerbs)
    .replace('<!-- @three -->', () => three)
    .replace(/<!-- @analytics -->\n?/, () => analytics(offline))
    .replace(/<!-- @version -->/g, () => pvText);
  if (html.includes('<!-- @')) throw new Error(`ยังมี placeholder ค้างใน preview-iso/${name}`);
  writeFileSync(join(root, 'dist', 'preview-iso', name), html);
  console.log(`dist/preview-iso/${name}  ${(html.length / 1024).toFixed(1)} KB`);
}
