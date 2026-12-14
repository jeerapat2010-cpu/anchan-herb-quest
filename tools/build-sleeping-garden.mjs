// เกมแยก "อัญชันกับสวนที่หลับใหล": src/sleeping-garden/ -> dist/sleeping-garden/index.html (เว็บ) + offline.html (เล่นออฟไลน์)
// ไม่แตะเกมหลัก (dist/index.html) เลย
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const config = JSON.parse(read('src/config.json'));
const sg = config.sleepingGarden || {};
const when = new Date(sg.updated || Date.now()).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const versionText = `เวอร์ชัน ${sg.version || '0.1'} · อัปเดต ${when} น.`;
const ga4 = /^G-[A-Z0-9]{4,}$/.test(config.ga4 || '') ? config.ga4 : '';
const analytics = (offline) => !ga4 || offline ? '' :
  `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4}');</script>\n`;
// ใช้ข้อมูลสมุนไพรชุดเดียวกับเกมหลัก (ตัดส่วนตรวจทานออก)
const herbs = Object.fromEntries(Object.entries(JSON.parse(read('src/data/herbs.json'))).map(([k, { review, ...h }]) => [k, h]));

function build(offline) {
  const three = offline ? `<script>${read('vendor/three/three.min.js')}</script>` : `<script src="${THREE_CDN}"></script>`;
  return read('src/sleeping-garden/index.html')
    .replace(/<!-- @inline-css (\S+) -->\n?/, (_, f) => read(f))
    .replace(/<!-- @inline-js (\S+) -->\n?/g, (_, f) => read(f))
    .replace('<!-- @herbs -->', () => JSON.stringify(herbs))
    .replace('<!-- @three -->', () => three)
    .replace(/<!-- @analytics -->\n?/, () => analytics(offline))
    .replace(/<!-- @version -->/g, () => versionText);
}

mkdirSync(join(root, 'dist', 'sleeping-garden'), { recursive: true });
for (const [name, offline] of [['index.html', false], ['offline.html', true]]) {
  const html = build(offline);
  if (html.includes('<!-- @')) throw new Error(`ยังมี placeholder ค้างใน sleeping-garden/${name}`);
  writeFileSync(join(root, 'dist', 'sleeping-garden', name), html);
  console.log(`dist/sleeping-garden/${name}  ${(html.length / 1024).toFixed(1)} KB  (${versionText})`);
}
