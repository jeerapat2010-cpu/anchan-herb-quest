// เกมแยก "ยานโอสถ ปราบโรคา": src/herb-shooter/ -> dist/herb-shooter/index.html (เว็บ) + offline.html (เล่นออฟไลน์)
// ไฟล์เดียว ไม่พึ่งไลบรารีภายนอก; ไม่แตะเกมอื่นใน repo; GA4 ติดทั้งเว็บและไฟล์ออฟไลน์
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const config = JSON.parse(read('src/config.json'));
const hs = config.herbShooter || {};
const when = new Date(hs.updated || Date.now()).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const versionText = `เวอร์ชัน ${hs.version || '1.0'} · อัปเดต ${when} น.`;
const ga4 = /^G-[A-Z0-9]{4,}$/.test(config.ga4 || '') ? config.ga4 : '';
const analytics = !ga4 ? '' :
  `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4}');</script>\n`;

const html = read('src/herb-shooter/index.html')
  .replace(/<!-- @inline-css (\S+) -->\n?/, (_, f) => read(f))
  .replace(/<!-- @inline-js (\S+) -->\n?/g, (_, f) => read(f))
  .replace(/<!-- @analytics -->\n?/, () => analytics)
  .replace(/<!-- @version -->/g, () => versionText);
if (html.includes('<!-- @')) throw new Error('ยังมี placeholder ค้างใน herb-shooter');
mkdirSync(join(root, 'dist', 'herb-shooter'), { recursive: true });
for (const name of ['index.html', 'offline.html']) {
  writeFileSync(join(root, 'dist', 'herb-shooter', name), html);
  console.log(`dist/herb-shooter/${name}  ${(html.length / 1024).toFixed(1)} KB  (${versionText})`);
}
