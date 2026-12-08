// ส่งออกฐานข้อมูลสมุนไพรเป็น CSV (เปิดด้วย Excel / Google Sheets ได้ภาษาไทยถูกต้อง) สำหรับผู้เชี่ยวชาญตรวจ
//   node tools/herbs-to-csv.mjs  -> docs/herbs-review.csv
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const herbs = JSON.parse(readFileSync(join(root, 'src/data/herbs.json'), 'utf8'));
const cols = [
  ['key', 'รหัส'], ['name', 'ชื่อไทย'], ['sci', 'ชื่อวิทยาศาสตร์'], ['part', 'ส่วนที่ใช้'],
  ['short', 'สรรพคุณย่อ (แสดงในเกม)'], ['use', 'สรรพคุณ'], ['warn', 'ข้อควรระวัง'], ['fact', 'เกร็ดความรู้'],
  ['review.status', 'สถานะตรวจ'], ['review.reviewer', 'ผู้ตรวจ'], ['review.date', 'วันที่ตรวจ'], ['review.note', 'ข้อเสนอแนะ'],
];
const get = (o, path) => path.split('.').reduce((v, k) => (v == null ? '' : v[k]), o) ?? '';
const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
const rows = [cols.map(([, th]) => esc(th)).join(',')];
for (const [key, h] of Object.entries(herbs)) rows.push(cols.map(([c]) => esc(c === 'key' ? key : get(h, c))).join(','));
writeFileSync(join(root, 'docs/herbs-review.csv'), '﻿' + rows.join('\r\n') + '\r\n');
console.log(`docs/herbs-review.csv  ${rows.length - 1} รายการ`);
