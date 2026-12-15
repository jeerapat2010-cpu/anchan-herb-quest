// ภาพทั้งหมดของเกมเป็น SVG เวกเตอร์ (คมทุกขนาดจอ) ใช้ gradient ร่วมจาก <svg id="defs"> ใน index.html

const ICON = {
  massage: `<path d="M9 27c-2-4-3-9-1-13l2-6c.5-1.5 2.6-1.1 2.5.5L12 14l1-9c.2-1.7 2.7-1.6 2.7.1V13l.8-9.2c.2-1.6 2.6-1.5 2.6.1L19 13l1.2-7c.3-1.6 2.6-1.2 2.5.4L22 15c1.5-2 3-3.6 4.2-3 1 .5.6 1.8 0 2.8L22 22c-1.2 2.2-2 4-2.4 5z" fill="url(#gSkinA)" stroke="#9a5a33" stroke-width="1"/><path d="M4 10q2 2 0 4M28 4q2 2 0 4" stroke="#e8a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  compress: `<path d="M16 3l-1.6 7" stroke="#8a5a2b" stroke-width="2.2" stroke-linecap="round"/><path d="M11 11q5-4 10 0l-1 2h-8z" fill="#cdb98a"/><circle cx="16" cy="20" r="9" fill="url(#gCloth)" stroke="#8a7a4a" stroke-width="1"/><path d="M9 18q7 4 14 0M10 23q6 3 12 0" stroke="#9c8c5a" stroke-width="1" fill="none"/><circle cx="13" cy="17" r="1.3" fill="#7fae4e"/><circle cx="19" cy="22" r="1.3" fill="#e0a52a"/><path d="M24 6q2 2 0 4M27 9q2 2 0 4" stroke="#fff" stroke-width="1.5" opacity=".9" fill="none" stroke-linecap="round"/>`,
  aroma: `<path d="M16 3C11 11 8 15 8 19a8 8 0 0016 0c0-4-3-8-8-16z" fill="url(#gLav)"/><path d="M12 18q0 4 4 5" stroke="#fff" stroke-width="2" opacity=".7" fill="none" stroke-linecap="round"/><path d="M25 5l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#ffe7a3"/>`,
  ginger: `<path d="M6 13h17v6a8 8 0 01-8 8h-1a8 8 0 01-8-8z" fill="url(#gCupG)" stroke="#8a4a1a" stroke-width="1"/><path d="M23 15h2a3 3 0 010 6h-2" stroke="#8a4a1a" stroke-width="1.8" fill="none"/><ellipse cx="14.5" cy="13.3" rx="8.4" ry="1.8" fill="#e8b44a"/><path d="M11 9q-2-3 0-5M16 9q-2-3 0-6" stroke="#fff" stroke-width="1.4" opacity=".8" fill="none" stroke-linecap="round"/><path d="M19 4q4-1 6 1t5 0q-1 3-4 2t-5 1z" fill="#e2b36a" stroke="#a0702a" stroke-width=".8"/>`,
  chrys: `<path d="M6 13h17v6a8 8 0 01-8 8h-1a8 8 0 01-8-8z" fill="url(#gCupC)" stroke="#9a7a1a" stroke-width="1"/><path d="M23 15h2a3 3 0 010 6h-2" stroke="#9a7a1a" stroke-width="1.8" fill="none"/><ellipse cx="14.5" cy="13.3" rx="8.4" ry="1.8" fill="#f3d96a"/><g transform="translate(24 7)"><g fill="#ffd23f">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse rx="1.6" ry="4" transform="rotate(${a}) translate(0 -3)"/>`).join('')}</g><circle r="2" fill="#e89a1a"/></g>`,
  sauna: `<path d="M5 22a5 5 0 015-5 7 7 0 0113-1 4.5 4.5 0 01.5 9H9a4 4 0 01-4-3z" fill="url(#gSteam)"/><path d="M11 12q-2-3 0-6t0-5M17 11q-2-3 0-6M23 12q-2-3 0-6" stroke="#cfe" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M14 27q4-6 10-5-3 5-10 5z" fill="#6ab04c"/>`,
  foot: `<path d="M12 4c3 0 5 3 5 8 0 4 2 6 2 10 0 4-3 6-6 6s-5-2-5-6c0-5-1-8-1-12 0-3 2-6 5-6z" fill="url(#gSkinA)" stroke="#9a5a33" stroke-width="1"/><g fill="url(#gSkinA)" stroke="#9a5a33" stroke-width=".8"><circle cx="20" cy="5" r="2"/><circle cx="23" cy="8" r="1.7"/><circle cx="24.6" cy="11.6" r="1.5"/></g><path d="M2 25q4-3 8 0t8 0 8 0 6 0v5H2z" fill="#58b6d8" opacity=".85"/>`,
  refer: `<circle cx="16" cy="16" r="13" fill="url(#gRed)"/><path d="M13 8h6v5h5v6h-5v5h-6v-5H8v-6h5z" fill="#fff"/>`,
  ache: `<circle cx="16" cy="9" r="5" fill="url(#gSkinA)"/><path d="M5 30q0-13 11-13t11 13z" fill="#7aa6d8"/><path d="M21 15l3 3-2 1 3 3" stroke="#ff4d4d" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 15l-3 3 2 1-3 3" stroke="#ff4d4d" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  stiff: `<path d="M11 3l3 12M21 29l-4-12" stroke="url(#gSkinA)" stroke-width="7" stroke-linecap="round"/><circle cx="15.5" cy="16" r="5" fill="#f6c99a" stroke="#c07a4a"/><circle cx="15.5" cy="16" r="8.5" fill="none" stroke="#ff8a3d" stroke-width="1.6" stroke-dasharray="3 2.4"/>`,
  stress: `<path d="M6 18a6 6 0 015-6 7 7 0 0113 1 5 5 0 011 10H10a4.5 4.5 0 01-4-5z" fill="#8c86b8"/><path d="M12 18q2-3 4 0t4 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M11 27l-1 3M16 27v4M21 27l1 3" stroke="#9fd0ff" stroke-width="1.6" stroke-linecap="round"/>`,
  belly: `<ellipse cx="16" cy="18" rx="11" ry="10" fill="url(#gSkinA)" stroke="#b07040"/><circle cx="16" cy="19" r="1.4" fill="#b07040"/><circle cx="8" cy="6" r="2.4" fill="none" stroke="#9fd0ff" stroke-width="1.4"/><circle cx="13" cy="3.5" r="1.6" fill="none" stroke="#9fd0ff" stroke-width="1.2"/><circle cx="24" cy="6" r="2" fill="none" stroke="#9fd0ff" stroke-width="1.3"/>`,
  heat: `<circle cx="13" cy="14" r="6" fill="#ffb02e"/><g stroke="#ffb02e" stroke-width="2" stroke-linecap="round"><path d="M13 3v2M13 23v2M2 14h2M22 14h2M5 6l1.5 1.5M19.5 20.5L21 22M5 22l1.5-1.5M19.5 7.5L21 6"/></g><path d="M24 15c-2 3-3 5-3 7a3 3 0 006 0c0-2-1-4-3-7z" fill="#5fb7ff"/>`,
  nose: `<path d="M14 4q-2 10-5 15 0 4 5 4h3" stroke="#b07040" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M18 15a4 4 0 014-4 5 5 0 019 1 3 3 0 010 6h-10a3 3 0 01-3-3z" fill="#b8d8f0"/><path d="M6 27h20" stroke="#9fd0ff" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 3"/>`,
  feet: `<path d="M10 5c3 0 5 3 5 8 0 3 2 5 2 9 0 4-3 6-6 6s-5-2-5-6c0-4-1-7-1-11 0-3 2-6 5-6z" fill="url(#gSkinA)" stroke="#9a5a33"/><path d="M21 8q3 3 0 6M24 6q4 5 0 10" stroke="#ff8a3d" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  coin: `<circle cx="16" cy="16" r="13" fill="url(#gGold)" stroke="#a86a12" stroke-width="1.4"/><circle cx="16" cy="16" r="9.5" fill="none" stroke="#fff3c2" stroke-width="1" opacity=".7"/><path d="M16 9q3 4 0 9-3-5 0-9zM16 18q-5 0-7-4 4 0 7 4zM16 18q5 0 7-4-4 0-7 4z" fill="#a86a12"/>`,
  lotus: `<path d="M16 6q5 7 0 16-5-9 0-16z" fill="url(#gPink)"/><path d="M16 22Q7 21 4 12q8 1 12 10zM16 22q9-1 12-10-8 1-12 10z" fill="url(#gPink)"/><path d="M16 22q-9 3-13-2 7-3 13 2zM16 22q9 3 13-2-7-3-13 2z" fill="#f48fb1"/>`,
  seat: `<rect x="3" y="12" width="26" height="7" rx="3" fill="#c9653c"/><rect x="3" y="18" width="26" height="4" rx="1.5" fill="#7a4a24"/><path d="M6 22v7M26 22v7" stroke="#5a3418" stroke-width="2.6" stroke-linecap="round"/><path d="M7 12q3-5 6 0M14 12q3-5 6 0M21 12q3-5 6 0" fill="#f3c06a"/>`,
  speed: `<circle cx="16" cy="16" r="12" fill="#5b8def"/><path d="M16 16l6-6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M8 18a8 8 0 0116 0" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><circle cx="16" cy="16" r="2.2" fill="#fff"/>`,
  music: `<rect x="3" y="18" width="26" height="6" rx="2" fill="#8a4a24"/><g fill="url(#gGold)">${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${5 + i * 4}" y="${11 + i * .6}" width="3" height="${7 - i * .4}" rx="1"/>`).join('')}</g><path d="M22 4v8" stroke="#3a2a6a" stroke-width="1.6"/><circle cx="20.5" cy="12" r="2.2" fill="#3a2a6a"/><path d="M22 4l5 2" stroke="#3a2a6a" stroke-width="1.6"/>`,
  decor: `<path d="M4 6q12 12 24 0" stroke="#3c8d4a" stroke-width="1.4" fill="none"/>${[[8, 10], [13, 13], [19, 13], [24, 10]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3" fill="${['#fff4dc', '#ffd23f', '#ff8fb1', '#fff4dc'][i]}"/>`).join('')}<path d="M16 14v8" stroke="#3c8d4a" stroke-width="1.4"/><circle cx="16" cy="25" r="3.4" fill="#ff6f91"/><path d="M14 27l-1 4M18 27l1 4" stroke="#ffd23f" stroke-width="1.2"/>`,
  kettle: `<path d="M8 13q8-6 16 0l1 11q-9 5-18 0z" fill="url(#gGold)" stroke="#8a5a12"/><path d="M24 15q5 0 5-5" stroke="#b88a2a" stroke-width="2.4" fill="none"/><path d="M8 16q-4-1-3 5" stroke="#8a5a12" stroke-width="2" fill="none"/><ellipse cx="16" cy="10" rx="3" ry="1.4" fill="#8a5a12"/>`,
  clock: `<circle cx="16" cy="16" r="12" fill="#fff8e8" stroke="#c98a2c" stroke-width="2"/><path d="M16 9v7l5 3" stroke="#6a3a1a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  crown: `<path d="M5 23l-2-13 7 6 6-9 6 9 7-6-2 13z" fill="url(#gGold)" stroke="#8a5a12"/><circle cx="16" cy="18" r="2" fill="#e0457b"/>`,
};
const icon = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 32 32" aria-hidden="true">${ICON[k] || ''}</svg>`;

// ---------- ลูกค้า (ตัวละครออริจินัล สไตล์น่ารัก มีแสงเงา) ----------
const SKIN = ['#f6d3b3', '#eec09a', '#e0a77e', '#c98b62', '#f3c7a5'];
const HAIR = ['#2b1b14', '#3d2618', '#5a3a22', '#1d1b26', '#6b3e26', '#3a2a40'];
const SHIRT = ['#5b8def', '#e86f8a', '#4fb38a', '#f2a541', '#8c6be0', '#3aa6c4', '#e0574c', '#6c7a89', '#d17fc0', '#79b04a'];

function avatar(c) {
  const sk = c.skin, hr = c.hair, sh = c.shirt;
  const back = {
    long: `<path d="M13 22q-2 22 4 30h26q6-8 4-30z" fill="${hr}"/>`,
    pony: `<path d="M44 20q10 6 6 22-3-6-7-8z" fill="${hr}"/>`,
    bun: `<circle cx="30" cy="8" r="7" fill="${hr}"/><circle cx="28" cy="6" r="2.5" fill="#fff" opacity=".15"/>`,
  }[c.style] || '';
  const front = {
    short: `<path d="M15 26q-2-17 15-17t15 17q-2-8-9-10-4 4-12 3-6 1-9 7z" fill="${hr}"/>`,
    bob: `<path d="M14 34q-4-25 16-25t16 25l-4-1q1-9-3-14-6 4-17 3-5 3-4 12z" fill="${hr}"/>`,
    long: `<path d="M15 28q-1-19 15-19t15 19q-3-8-8-11-9 5-16 3-4 3-6 8z" fill="${hr}"/>`,
    pony: `<path d="M15 26q-1-17 15-17t15 17q-4-9-15-9t-15 9z" fill="${hr}"/>`,
    bun: `<path d="M15 26q-1-16 15-16t15 16q-4-9-15-9t-15 9z" fill="${hr}"/>`,
    elder: `<path d="M15 27q-2-17 15-17t15 17q-1-7-6-8-5 2-9 1-6-1-10 2-4 1-5 5z" fill="${hr}"/>`,
    bald: `<path d="M15 29q-1-6 2-8M45 29q1-6-2-8" stroke="${hr}" stroke-width="4" stroke-linecap="round"/>`,
  }[c.style] || '';
  const glasses = c.glasses ? `<g fill="none" stroke="#3a2a2a" stroke-width="1.3"><circle cx="24" cy="28" r="4"/><circle cx="36" cy="28" r="4"/><path d="M28 28h4"/></g>` : '';
  const crown = c.vip ? `<g transform="translate(19 -6) scale(.7)">${ICON.crown}</g>` : '';
  const belly = c.pregnant ? `<ellipse cx="30" cy="62" rx="12" ry="9" fill="${sh}"/><ellipse cx="30" cy="62" rx="12" ry="9" fill="url(#gShade)"/>` : '';
  return `<svg class="av" viewBox="0 -8 60 84" aria-hidden="true">
  <ellipse cx="30" cy="74" rx="17" ry="4" fill="#000" opacity=".18"/>
  ${back}
  <path d="M10 76q0-26 20-28t20 28z" fill="${sh}"/><path d="M10 76q0-26 20-28t20 28z" fill="url(#gShade)"/>
  <path d="M24 48q6 6 12 0" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/>
  ${belly}
  <rect x="26" y="40" width="8" height="9" rx="3" fill="${sk}"/>
  <circle cx="30" cy="28" r="15" fill="${sk}"/><circle cx="30" cy="28" r="15" fill="url(#gFace)"/>
  <ellipse cx="22" cy="33" rx="3" ry="1.8" fill="#ff8f8f" opacity=".45"/><ellipse cx="38" cy="33" rx="3" ry="1.8" fill="#ff8f8f" opacity=".45"/>
  <g class="eyes" fill="#2a1a14"><ellipse cx="24.5" cy="28.5" rx="1.9" ry="2.4"/><ellipse cx="35.5" cy="28.5" rx="1.9" ry="2.4"/></g>
  <g fill="#fff"><circle cx="25.2" cy="27.6" r=".7"/><circle cx="36.2" cy="27.6" r=".7"/></g>
  <g class="brow" stroke="${hr === '#d9d6dc' ? '#9a9aa2' : '#2a1a14'}" stroke-width="1.2" stroke-linecap="round" fill="none"><path class="b1" d="M22 23.5q2.5-1.2 5 0"/><path class="b2" d="M33 23.5q2.5-1.2 5 0"/></g>
  <path class="mo m-happy" d="M26.5 34q3.5 3.5 7 0" stroke="#8a3a2a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <path class="mo m-ok" d="M27 35h6" stroke="#8a3a2a" stroke-width="1.5" stroke-linecap="round"/>
  <path class="mo m-sad" d="M26.5 36q3.5-3 7 0" stroke="#8a3a2a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  ${front}${glasses}${crown}
</svg>`;
}

// ---------- หมอนวด/พนักงาน ----------
const STAFF = `<svg class="staff" viewBox="0 -4 60 70" aria-hidden="true">
  <circle cx="30" cy="2" r="6" fill="#2b1b14"/>
  <path d="M8 66q0-24 22-26t22 26z" fill="#6b3f8e"/><path d="M8 66q0-24 22-26t22 26z" fill="url(#gShade)"/>
  <path d="M22 41l8 9 8-9" fill="none" stroke="url(#gGold)" stroke-width="2.4"/>
  <g class="arm l"><path d="M14 50q-6 8 2 14" stroke="#6b3f8e" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="17" cy="64" r="3.6" fill="#eec09a"/></g>
  <g class="arm r"><path d="M46 50q6 8-2 14" stroke="#6b3f8e" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="43" cy="64" r="3.6" fill="#eec09a"/></g>
  <rect x="26" y="32" width="8" height="9" rx="3" fill="#eec09a"/>
  <circle cx="30" cy="21" r="13" fill="#eec09a"/><circle cx="30" cy="21" r="13" fill="url(#gFace)"/>
  <path d="M17 21q-1-15 13-15t13 15q-3-8-13-8t-13 8z" fill="#2b1b14"/>
  <path d="M25 23q1.5 1.2 3 0M32 23q1.5 1.2 3 0" stroke="#2a1a14" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <path d="M27.5 27q2.5 2 5 0" stroke="#8a3a2a" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <circle cx="40" cy="12" r="2.6" fill="#ff8fb1"/><circle cx="42.5" cy="10" r="1.8" fill="#fff4dc"/>
</svg>`;

// ครูแม่บัว (ผู้สอน) ภาพใหญ่ในการ์ด
const MENTOR = `<svg viewBox="0 0 80 90" aria-hidden="true">
  <circle cx="40" cy="12" r="9" fill="#d9d6dc"/><circle cx="40" cy="12" r="9" fill="url(#gShade)"/>
  <path d="M8 90q0-34 32-36t32 36z" fill="#2f7d6d"/><path d="M8 90q0-34 32-36t32 36z" fill="url(#gShade)"/>
  <path d="M28 56l12 14 12-14" fill="none" stroke="url(#gGold)" stroke-width="3"/>
  <rect x="35" y="44" width="10" height="11" rx="4" fill="#eec09a"/>
  <circle cx="40" cy="32" r="17" fill="#eec09a"/><circle cx="40" cy="32" r="17" fill="url(#gFace)"/>
  <path d="M23 32q-2-19 17-19t17 19q-4-10-17-10t-17 10z" fill="#d9d6dc"/>
  <g fill="none" stroke="#5a4a3a" stroke-width="1.3"><circle cx="33" cy="33" r="4.4"/><circle cx="47" cy="33" r="4.4"/><path d="M37.4 33h5.2"/></g>
  <path d="M31 34q2 1.5 4 0M45 34q2 1.5 4 0" stroke="#2a1a14" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <path d="M35 40q5 4 10 0" stroke="#8a3a2a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="29" cy="39" rx="3.4" ry="2" fill="#ff8f8f" opacity=".4"/><ellipse cx="51" cy="39" rx="3.4" ry="2" fill="#ff8f8f" opacity=".4"/>
  <circle cx="54" cy="16" r="3.4" fill="#ff8fb1"/><circle cx="57" cy="13" r="2.4" fill="#fff4dc"/>
</svg>`;

// ---------- ฉากของแต่ละสถานี (viewBox 196x92) ----------
const room = (wall, floor) => `<rect width="196" height="92" rx="14" fill="${floor}"/><rect width="196" height="92" rx="14" fill="url(#gPlank)" opacity=".5"/>
  <path d="M14 0h168a14 14 0 0114 14v10H0V14A14 14 0 0114 0z" fill="${wall}"/><path d="M0 24h196" stroke="url(#gGold)" stroke-width="2"/>
  <path d="M0 27h196" stroke="#000" stroke-width="3" opacity=".08"/>
  <g fill="url(#gGold)" opacity=".55">${[20, 50, 80, 110, 140, 170].map((x) => `<path d="M${x} 17l4-6 4 6-4 4z"/>`).join('')}</g>`;
const mat = (c1, c2) => `<ellipse cx="98" cy="76" rx="72" ry="8" fill="#000" opacity=".16"/>
  <rect x="28" y="40" width="140" height="34" rx="8" fill="${c2}"/><rect x="28" y="38" width="140" height="32" rx="8" fill="${c1}"/>
  <rect x="32" y="41" width="132" height="26" rx="6" fill="none" stroke="url(#gGold)" stroke-width="1.6"/>
  <rect x="28" y="38" width="140" height="32" rx="8" fill="url(#gShade)" opacity=".6"/>
  <path d="M34 44l10-4 6 10-10 6z" fill="#f2e3c2" stroke="#c9a46a" stroke-width=".8"/>`;
const plant = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0h14l-2 12h-10z" fill="#b8643a"/><path d="M-7 0h14" stroke="#8a4424" stroke-width="2"/>
  <path d="M0 0q-14-8-12-22 8 6 12 22zM0 0q12-10 14-24-10 6-14 24zM0 0q-3-14 2-28 4 14-2 28z" fill="#3f9a5a"/><path d="M0 0q-14-8-12-22M0 0q12-10 14-24" stroke="#2c6e3e" stroke-width=".8" fill="none"/></g>`;
const towel = (x, y, c = '#fff') => `<g transform="translate(${x} ${y})"><rect width="22" height="7" rx="3" fill="${c}"/><rect y="5" width="22" height="7" rx="3" fill="#f0e6d6"/><rect y="10" width="22" height="7" rx="3" fill="${c}"/><path d="M2 3h18M2 13h18" stroke="#000" opacity=".06"/></g>`;
const steam = (x, y, n = 3) => `<g class="steam" transform="translate(${x} ${y})">${Array.from({ length: n }, (_, i) => `<path d="M${i * 6} 0q-4-6 0-12t0-12" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" style="animation-delay:${-i * .7}s"/>`).join('')}</g>`;
const counter = (top) => `<ellipse cx="98" cy="84" rx="80" ry="6" fill="#000" opacity=".15"/><rect x="18" y="58" width="160" height="26" rx="6" fill="#7a4424"/><rect x="18" y="58" width="160" height="26" rx="6" fill="url(#gShade)"/>
  <rect x="14" y="52" width="168" height="10" rx="4" fill="${top}"/><path d="M14 56h168" stroke="#fff" opacity=".25"/>
  <g stroke="#5a3018" opacity=".5">${[50, 98, 146].map((x) => `<path d="M${x} 64v16"/>`).join('')}</g>`;

const STATION_ART = {
  massage: room('#e9d1b0', '#b97a4e') + mat('#9c3550', '#6e1f36') + towel(140, 28, '#fff8ec') + plant(182, 76, .7)
    + `<circle cx="14" cy="34" r="6" fill="url(#gLamp)"/><circle cx="14" cy="34" r="14" fill="#ffd27a" opacity=".18"/>`,
  compress: room('#e6d6b4', '#b07a4c') + mat('#3f7a58', '#28553c')
    + `<g transform="translate(150 22)"><rect x="4" y="30" width="34" height="10" rx="3" fill="#4a3a32"/><path d="M6 12h30l-3 18H9z" fill="url(#gPot)"/><ellipse cx="21" cy="12" rx="15" ry="4" fill="#d8d0c0"/>
      <circle cx="14" cy="9" r="6" fill="url(#gCloth)" stroke="#8a7a4a" stroke-width=".8"/><circle cx="27" cy="9" r="6" fill="url(#gCloth)" stroke="#8a7a4a" stroke-width=".8"/>
      <path d="M14 3v-5M27 3v-5" stroke="#8a5a2b" stroke-width="2"/></g>` + steam(166, 24),
  aroma: room('#e4d4ee', '#9c7aa8') + mat('#7b5ca8', '#553d7c')
    + `<g transform="translate(160 36)"><path d="M0 24q8-20 16 0z" fill="#efe6f6"/><ellipse cx="8" cy="24" rx="9" ry="3" fill="#c8b6dc"/></g>`
    + `<g class="mist"><circle cx="168" cy="30" r="7" fill="#e8dcff" opacity=".55"/><circle cx="176" cy="22" r="5" fill="#e8dcff" opacity=".45"/><circle cx="170" cy="14" r="4" fill="#e8dcff" opacity=".35"/></g>`
    + `<g transform="translate(10 52)"><rect width="8" height="14" rx="2" fill="#fff4dc"/><path d="M4 -5q3 3 0 5-3-2 0-5z" fill="#ffb347" class="flame"/><rect x="11" y="4" width="7" height="10" rx="2" fill="#fff4dc"/><path d="M14.5 -1q3 3 0 5-3-2 0-5z" fill="#ffb347" class="flame"/></g>`
    + `<g transform="translate(176 66)">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="2.4" ry="5" fill="#b89ad8" transform="rotate(${a}) translate(0 -4)"/>`).join('')}<circle r="2.4" fill="#ffd23f"/></g>`,
  ginger: room('#f0dcb8', '#b88a5a') + counter('#d9a066')
    + `<g transform="translate(120 30)"><path d="M4 22q0-14 14-14t14 14q0 6-14 6T4 22z" fill="url(#gClay)"/><path d="M30 16q8-2 10-8" stroke="#8a4424" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="18" cy="9" rx="6" ry="2" fill="#6a3418"/><circle cx="18" cy="6" r="2" fill="#6a3418"/></g>`
    + `<g transform="translate(160 44)"><path d="M0 4q6-4 12 0t10 0q-2 6-10 4T0 8z" fill="#e2b36a" stroke="#a0702a" stroke-width=".8"/></g>`
    + `<g transform="translate(96 44)"><path d="M0 0h12v6a6 6 0 01-12 0z" fill="#fff"/><ellipse cx="6" cy="1" rx="5.4" ry="1.3" fill="#e8b44a"/></g>` + steam(124, 30, 2),
  chrys: room('#f4e6b8', '#b8925a') + counter('#e0b070')
    + `<g transform="translate(120 22)"><path d="M6 14h22v14a11 6 0 01-22 0z" fill="#f6dc6a" opacity=".85"/><path d="M6 14h22v14a11 6 0 01-22 0z" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/><path d="M28 18q8 0 8 8" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/><rect x="10" y="9" width="14" height="5" rx="2" fill="#c9a24a"/></g>`
    + `<g transform="translate(166 36)"><rect x="-6" y="6" width="12" height="12" rx="3" fill="#cfe8f6" opacity=".8"/>${[[-3, 0], [3, -2], [0, 4]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="1.6" ry="3.4" fill="#ffd23f" transform="rotate(${a}) translate(0 -2.6)"/>`).join('')}<circle r="1.6" fill="#e89a1a"/></g>`).join('')}</g>`
    + `<g transform="translate(96 44)"><path d="M0 0h12v6a6 6 0 01-12 0z" fill="#fff"/><ellipse cx="6" cy="1" rx="5.4" ry="1.3" fill="#f3d96a"/></g>`,
  sauna: room('#d8c4a4', '#8e6a48')
    + `<ellipse cx="98" cy="84" rx="66" ry="6" fill="#000" opacity=".18"/><rect x="40" y="18" width="116" height="66" rx="10" fill="url(#gCabin)"/>
      <g stroke="#6a3e1e" opacity=".45">${[30, 42, 54, 66, 78].map((y) => `<path d="M42 ${y}h112"/>`).join('')}</g>
      <rect x="80" y="30" width="36" height="54" rx="6" fill="#8a5430" stroke="#5a3018" stroke-width="1.6"/><rect class="win" x="86" y="36" width="24" height="18" rx="4" fill="#ffe3a8"/>
      <circle cx="110" cy="60" r="2" fill="url(#gGold)"/><path d="M40 28q58-16 116 0" stroke="url(#gGold)" stroke-width="2" fill="none"/>`
    + plant(26, 80, .65) + `<g transform="translate(160 66)"><ellipse cx="10" cy="10" rx="12" ry="5" fill="#a0703a"/><path d="M2 8q8-12 18 0" fill="#6ab04c"/><path d="M6 8q4-8 10 0" fill="#e2c45a"/></g>` + steam(60, 18, 3) + steam(130, 18, 3),
  foot: room('#d6e6dc', '#9a8058')
    + `<g transform="translate(46 22)"><path d="M6 10q0-10 22-10t22 10v26H6z" fill="#c99a5a"/><g stroke="#8a6232" opacity=".6">${[4, 10, 16, 22, 28, 34, 40, 46].map((x) => `<path d="M${x + 6} 4v32"/>`).join('')}</g><rect x="0" y="30" width="62" height="16" rx="6" fill="#b8844a"/><rect x="4" y="26" width="54" height="10" rx="5" fill="#f3ead8"/></g>`
    + `<g transform="translate(118 56)"><ellipse cx="22" cy="20" rx="26" ry="8" fill="#000" opacity=".15"/><path d="M0 6h44l-4 14H4z" fill="url(#gClay)"/><ellipse cx="22" cy="6" rx="22" ry="6" fill="#7cc6dc"/><ellipse cx="22" cy="6" rx="22" ry="6" fill="url(#gWater)"/>
      <circle cx="14" cy="5" r="2.4" fill="#ff8fb1"/><circle cx="28" cy="7" r="2" fill="#fff4dc"/><path d="M20 3q4-3 6 1" stroke="#6ab04c" stroke-width="2" fill="none"/></g>` + steam(132, 52, 2) + plant(182, 78, .6),
};

// ภาพสถานีที่ยังล็อกอยู่
const LOCKED_ART = `<rect width="196" height="92" rx="14" fill="#3a2a3e" opacity=".55"/><rect x="1" y="1" width="194" height="90" rx="13" fill="none" stroke="#fff" stroke-dasharray="6 6" opacity=".35"/>`;

// ---------- ฉากหลังทั้งร้าน (420x760) ----------
function backgroundSVG(decor) {
  const lanterns = decor >= 2 ? [70, 210, 350].map((x, i) => `<g class="lant" style="animation-delay:${-i * 1.3}s"><path d="M${x} 0v18" stroke="#8a6232"/><ellipse cx="${x}" cy="28" rx="9" ry="12" fill="url(#gLamp)"/><circle cx="${x}" cy="28" r="26" fill="#ffcf7a" opacity=".22"/></g>`).join('') : '';
  const garland = decor >= 1 ? `<path d="M0 66q105 20 210 0t210 0" stroke="#3c8d4a" stroke-width="2" fill="none"/>${Array.from({ length: 21 }, (_, i) => { const x = i * 21; const y = 66 + Math.sin((x / 210) * Math.PI) * 10 * (x < 210 ? 1 : -1) * -1 + 6; return `<circle cx="${x}" cy="${y.toFixed(1)}" r="3.4" fill="${['#fff4dc', '#ffd23f', '#ff8fb1'][i % 3]}"/>`; }).join('')}` : '';
  const orchids = decor >= 3 ? [[18, 700], [402, 700], [14, 470]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-8 0h16l-2 14h-12z" fill="#e8e0d0"/><path d="M0 0q-2-20 6-34" stroke="#3c8d4a" stroke-width="1.6" fill="none"/>${[[6, -34], [2, -26], [-2, -18]].map(([a, b]) => `<g transform="translate(${a} ${b})">${[0, 72, 144, 216, 288].map((r) => `<ellipse rx="2.6" ry="4.4" fill="#d872c8" transform="rotate(${r}) translate(0 -3)"/>`).join('')}<circle r="1.6" fill="#ffe7a3"/></g>`).join('')}</g>`).join('') : '';
  return `<svg viewBox="0 0 420 760" preserveAspectRatio="none" aria-hidden="true">
  <rect width="420" height="760" fill="url(#gFloor)"/>
  <g opacity=".22" stroke="#5a2e14">${Array.from({ length: 26 }, (_, i) => `<path d="M0 ${80 + i * 27}h420"/>`).join('')}${Array.from({ length: 26 }, (_, i) => `<path d="M${(i % 2 ? 60 : 160) + (i * 37) % 200} ${80 + i * 27}v27M${(i % 2 ? 260 : 330) + (i * 13) % 60} ${80 + i * 27}v27"/>`).join('')}</g>
  <rect width="420" height="760" fill="url(#gVignette)"/>
  <rect width="420" height="78" fill="url(#gWall)"/>
  ${[60, 210, 360].map((x) => `<g><path d="M${x - 34} 78V34q34-34 68 0v44z" fill="url(#gDusk)"/><path d="M${x - 34} 78V34q34-34 68 0v44" stroke="url(#gGold)" stroke-width="3" fill="none"/>
    <path d="M${x - 30} 78q6-26 16-22t12 22M${x + 4} 78q8-30 20-22t6 22" fill="#2f4a3a" opacity=".85"/><circle cx="${x + 14}" cy="30" r="5" fill="#fff2c4" opacity=".8"/><path d="M${x} 8v70M${x - 34} 50h68" stroke="#6a3e1e" stroke-width="2"/></g>`).join('')}
  <rect y="74" width="420" height="8" fill="#6a3e1e"/><path d="M0 74h420" stroke="url(#gGold)" stroke-width="2"/>
  ${garland}${lanterns}${orchids}
  <g transform="translate(0 486)"><rect width="420" height="150" fill="#000" opacity=".08"/><path d="M0 0h420" stroke="url(#gGold)" stroke-width="2" opacity=".6"/>
    <rect x="12" y="72" width="344" height="16" rx="6" fill="#6a3418"/><rect x="8" y="58" width="352" height="18" rx="8" fill="#a85a30"/><rect x="8" y="58" width="352" height="18" rx="8" fill="url(#gShade)"/>
    <path d="M24 88v26M344 88v26M184 88v26" stroke="#4a240e" stroke-width="7" stroke-linecap="round"/>
    <g transform="translate(386 18)"><rect x="-26" y="0" width="52" height="112" rx="26" fill="#3a1c0e"/><path d="M-22 108V26q22-24 44 0v82z" fill="url(#gDoor)"/><path d="M0 4v104" stroke="#2a140a" stroke-width="2"/><circle cx="-5" cy="64" r="2.4" fill="url(#gGold)"/><circle cx="5" cy="64" r="2.4" fill="url(#gGold)"/>
      <path d="M-26 26q26-30 52 0" stroke="url(#gGold)" stroke-width="2.4" fill="none"/></g>
    ${plant(386, 146, .9)}
  </g>
</svg>`;
}
