// เกมแยก "หมอนวดไทยจับจุด": src/thai-massage/ -> dist/thai-massage/index.html (เว็บ) + offline.html (เล่นออฟไลน์)
// ไม่แตะเกมอื่นใน repo; GA4 ติดทั้งเว็บและไฟล์ออฟไลน์
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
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

function build(offline) {
  return read('src/thai-massage/index.html')
    .replace(/<!-- @inline-css (\S+) -->\n?/, (_, f) => read(f))
    .replace(/<!-- @inline-js (\S+) -->\n?/g, (_, f) => read(f))
    .replace(/<!-- @analytics -->\n?/, () => analytics(offline))
    .replace(/<!-- @version -->/g, () => versionText);
}

mkdirSync(join(root, 'dist', 'thai-massage'), { recursive: true });
for (const [name, offline] of [['index.html', false], ['offline.html', true]]) {
  const html = build(offline);
  if (html.includes('<!-- @')) throw new Error(`ยังมี placeholder ค้างใน thai-massage/${name}`);
  writeFileSync(join(root, 'dist', 'thai-massage', name), html);
  console.log(`dist/thai-massage/${name}  ${(html.length / 1024).toFixed(1)} KB  (${versionText})`);
}
