// เกมแยก "สปาในฝัน": src/dream-spa/ -> dist/dream-spa/index.html (เว็บ) + offline.html (เล่นออฟไลน์ ไฟล์เดียว)
// ไม่แตะเกมอื่นใน repo; GA4 ติดทั้งเว็บและไฟล์ออฟไลน์
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const config = JSON.parse(read('src/config.json'));
const ds = config.dreamSpa || {};
const when = new Date(ds.updated || Date.now()).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const versionText = `เวอร์ชัน ${ds.version || '1.0'} · อัปเดต ${when} น.`;
const ga4 = /^G-[A-Z0-9]{4,}$/.test(config.ga4 || '') ? config.ga4 : '';
const analytics = () => !ga4 ? '' :
  `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4}');</script>\n`;

// เว็บโหลด three.js r128 จาก CDN (แคชร่วมกับเว็บอื่น) ไฟล์ออฟไลน์ฝังไว้ในไฟล์เดียว
const three = (offline) => offline ? `<script>${read('vendor/three/three.min.js')}</script>\n` : '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n';
const build = (offline) => read('src/dream-spa/index.html')
  .replace(/<!-- @three -->\n?/, () => three(offline))
  .replace(/<!-- @inline-css (\S+) -->\n?/, (_, f) => read(f))
  .replace(/<!-- @inline-js (\S+) -->\n?/g, (_, f) => read(f))
  .replace(/<!-- @analytics -->\n?/, analytics)
  .replace(/<!-- @version -->/g, () => versionText);
mkdirSync(join(root, 'dist', 'dream-spa'), { recursive: true });
for (const [name, offline] of [['index.html', false], ['offline.html', true]]) {
  const html = build(offline);
  if (html.includes('<!-- @')) throw new Error('ยังมี placeholder ค้างใน dream-spa/' + name);
  writeFileSync(join(root, 'dist', 'dream-spa', name), html);
  console.log(`dist/dream-spa/${name}  ${(html.length / 1024).toFixed(1)} KB  (${versionText})`);
}
