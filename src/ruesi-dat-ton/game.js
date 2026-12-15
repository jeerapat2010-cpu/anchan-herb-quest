// ===== ตัวเกม ฤๅษีดัดตน ท้ากล้อง =====
(() => {
  const $ = (id) => document.getElementById(id);
  const VISION_VER = '1.2.3';
  const CDN = window.RS_CDN || `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VER}`;
  const MODEL = window.RS_MODEL || 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
  const SAVE_KEY = 'ruesi-dat-ton-v1';
  const ga = (name, p) => { try { if (window.gtag) gtag('event', name, p); } catch (e) {} };

  // ===== บันทึก =====
  let save = { stars: {}, best: {}, safetyOk: false, sound: true };
  try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) {}
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };

  // ===== เสียง (สังเคราะห์ ไม่ใช้ไฟล์) =====
  let ac = null;
  function tone(freqs, dur = 1.2, vol = 0.18, type = 'sine') {
    if (!save.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime;
      freqs.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * 0.06); g.gain.exponentialRampToValueAtTime(vol / (1 + i * 0.6), t + i * 0.06 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.06 + dur);
        o.connect(g); g.connect(ac.destination); o.start(t + i * 0.06); o.stop(t + i * 0.06 + dur + 0.05);
      });
    } catch (e) {}
  }
  const sfx = {
    tick: () => tone([660], 0.18, 0.12, 'triangle'),
    go: () => tone([880, 1320], 0.5, 0.14, 'triangle'),
    ok: () => tone([523, 659, 784, 1046], 1.4, 0.16),
    perfect: () => tone([392, 523, 784, 1046, 1568], 2.2, 0.18),
    miss: () => tone([330, 262], 0.6, 0.1, 'triangle'),
    bell: () => tone([196, 392, 588, 784], 3, 0.16),
  };

  // ===== กลีบดอกไม้ลอย =====
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.setProperty('--dx', (Math.random() * 30 - 15) + 'vw');
    p.style.animationDuration = 9 + Math.random() * 10 + 's';
    p.style.animationDelay = -Math.random() * 18 + 's';
    p.style.transform = `scale(${0.6 + Math.random() * 0.8})`;
    $('petals').appendChild(p);
  }

  // ===== หน้าจอ =====
  function show(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id));
    current = id;
  }
  let current = 'title';
  function modal(html, cls) { $('mcard').innerHTML = html; $('mcard').className = 'mcard ' + (cls || ''); $('modal').classList.add('on'); return $('mcard'); }
  function closeModal() { $('modal').classList.remove('on'); }
  let toastT = 0;
  function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2600); }
  function setSky(c) { const r = document.documentElement.style; r.setProperty('--sky1', c[0]); r.setProperty('--sky2', c[1]); r.setProperty('--sky3', c[2]); }

  // ===== หุ่นฤๅษี 3 มิติ (โหลดเบื้องหลัง ถ้าไม่ได้ใช้ภาพวาดเดิม) =====
  function aura(ctx, w, h, t) {
    const g = ctx.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h * 0.45, Math.min(w, h) * 0.5);
    g.addColorStop(0, `rgba(255,214,120,${0.34 + 0.06 * Math.sin(t * 2)})`); g.addColorStop(0.6, 'rgba(255,170,80,.08)'); g.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  const yawOf = (id, t) => ((POSES[id] && POSES[id].yaw) || 0) + Math.sin(t * 0.35) * 0.16;
  function drawStill(c, id) { // ภาพนิ่งในการ์ดท่า
    const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height);
    if (Ruesi3D.ok) { aura(ctx, c.width, c.height, 0); Ruesi3D.draw(ctx, id, id, 0, { x: 0, y: 0, w: c.width, h: c.height }, 0, { yaw: yawOf(id, 0) }); }
    else RuesiArt.draw(ctx, POSES[id].guide, { x: 0, y: 0, w: c.width, h: c.height }, 0);
  }
  Ruesi3D.load().then(() => document.querySelectorAll('canvas[data-p]').forEach((c) => drawStill(c, c.dataset.p))).catch(() => {});

  // ===== ภาพฤๅษีหน้าแรก =====
  const titleCv = $('titleCv'), tctx = titleCv.getContext('2d');
  const titleSeq = ['thepphanom', 'kaekiatSide', 'chuhat', 'yingthanu', 'kaekiatUp'];
  function drawTitle(t) {
    tctx.clearRect(0, 0, 360, 360);
    const k = (t / 2.6) % titleSeq.length, i = Math.floor(k), f = k - i;
    const a = POSES[titleSeq[i]].guide, b = POSES[titleSeq[(i + 1) % titleSeq.length]].guide;
    const e = f < 0.7 ? 0 : (1 - Math.cos((f - 0.7) / 0.3 * Math.PI)) / 2;
    if (Ruesi3D.ok) { aura(tctx, 360, 360, t); Ruesi3D.draw(tctx, titleSeq[i], titleSeq[(i + 1) % titleSeq.length], e, { x: 0, y: 0, w: 360, h: 360 }, t); return; }
    RuesiArt.draw(tctx, RuesiArt.mix(a, b, e), { x: 0, y: 0, w: 360, h: 360 }, t, { sparkle: true });
  }

  // ===== กล้องและโมเดลจับท่า =====
  const video = $('video');
  let landmarker = null, stream = null, lastVT = -1, smooth = null, fakeLm = null;
  async function loadModel(onStep) {
    if (landmarker) return landmarker;
    onStep('กำลังโหลดตัวจับท่าทาง (ครั้งแรกใช้อินเทอร์เน็ตประมาณ 10 MB)…');
    const vision = await import(/* webpackIgnore: true */ CDN + '/vision_bundle.mjs');
    const files = await vision.FilesetResolver.forVisionTasks(CDN + '/wasm');
    const make = (delegate) => vision.PoseLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO', numPoses: 1,
      minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5,
    });
    try { landmarker = await make('GPU'); } catch (e) { landmarker = await make('CPU'); }
    return landmarker;
  }
  async function startCamera() {
    if (stream) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('เบราว์เซอร์นี้ไม่รองรับกล้อง (ต้องเปิดผ่าน https)');
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } });
    video.srcObject = stream; await video.play();
  }
  function stopCamera() {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null; video.srcObject = null; smooth = null;
  }
  function detect() {
    if (fakeLm) return fakeLm;
    if (!landmarker || !stream || video.readyState < 2) return null;
    if (video.currentTime === lastVT) return smooth;
    lastVT = video.currentTime;
    let res;
    try { res = landmarker.detectForVideo(video, performance.now()); } catch (e) { return smooth; }
    const lm = res && res.landmarks && res.landmarks[0];
    if (!lm) { smooth = null; return null; }
    if (!smooth) smooth = lm.map((p) => ({ x: p.x, y: p.y, visibility: p.visibility }));
    else lm.forEach((p, i) => { const s = smooth[i]; s.x += (p.x - s.x) * 0.55; s.y += (p.y - s.y) * 0.55; s.visibility = p.visibility; });
    return smooth;
  }

  // ===== ขั้นตอนก่อนเล่น =====
  let mode = 'cam'; // cam | nocam
  function safetyThen(next) {
    if (save.safetyOk) return next();
    const m = modal(`<h2>🙏 ก่อนเริ่มยืดเหยียด</h2>
      <div class="box warn"><ul>
        <li>ทำช้าๆ หายใจสม่ำเสมอ ไม่กลั้นหายใจ</li>
        <li><b>ห้ามฝืน</b> ถ้ารู้สึกเจ็บ ปวด หรือเวียนศีรษะ ให้หยุดทันที</li>
        <li>ผู้มีโรคประจำตัว เช่น ความดันโลหิตสูง โรคหัวใจ ปัญหากระดูกและข้อ ตั้งครรภ์ หรือเพิ่งผ่าตัด ควรปรึกษาแพทย์ก่อน</li>
        <li>จัดพื้นที่รอบตัวให้โล่ง ท่ายืนขาเดียวให้ทำใกล้ผนังหรือพนักเก้าอี้</li>
        <li>เกมนี้เป็นการออกกำลังกายเพื่อยืดเหยียดและผ่อนคลาย ไม่ใช่การรักษาโรค</li>
      </ul></div>
      <label><input type="checkbox" id="safeChk"> ฉันอ่านแล้ว และจะไม่ฝืนเมื่อรู้สึกเจ็บ</label>
      <div class="btns"><button id="safeNo">ยกเลิก</button><button id="safeGo" class="pri" disabled>พร้อมแล้ว</button></div>`);
    m.querySelector('#safeChk').onchange = (e) => (m.querySelector('#safeGo').disabled = !e.target.checked);
    m.querySelector('#safeNo').onclick = closeModal;
    m.querySelector('#safeGo').onclick = () => { save.safetyOk = true; persist(); closeModal(); next(); };
  }
  function privacyThen(next) {
    const m = modal(`<h2>📷 เรื่องกล้องและความเป็นส่วนตัว</h2>
      <div class="box"><ul>
        <li>ภาพจากกล้อง<b>ประมวลผลในเครื่องของคุณเท่านั้น</b> ไม่ถูกบันทึก ไม่ถูกอัปโหลด และไม่ถูกส่งไปที่ใด</li>
        <li>เกมดูเฉพาะตำแหน่งข้อต่อ (ไหล่ ศอก ข้อมือ สะโพก เข่า ข้อเท้า) เพื่อเทียบกับท่าฤๅษี</li>
        <li>ตัวจับท่าทาง (Google MediaPipe) ต้องดาวน์โหลดจากอินเทอร์เน็ตครั้งแรกประมาณ 10 MB ผ่าน cdn.jsdelivr.net และ storage.googleapis.com</li>
        <li>กล้องปิดทันทีเมื่อออกจากด่าน กดปุ่มพักหรือกลับเมื่อไรก็ได้</li>
        <li>สถิติการเล่น (เช่น จบด่าน) อาจถูกนับผ่าน Google Analytics โดยไม่มีภาพใดๆ</li>
      </ul></div>
      <p>วางมือถือหรือโน้ตบุ๊กให้ตั้งตรง ห่างตัวประมาณ 2 เมตร ให้กล้องเห็นตั้งแต่ศีรษะถึงเท้า ในห้องที่มีแสงพอ</p>
      <div class="btns"><button id="pvNo">เล่นแบบไม่ใช้กล้อง</button><button id="pvGo" class="pri">อนุญาตใช้กล้อง</button></div>`);
    m.querySelector('#pvNo').onclick = () => { closeModal(); mode = 'nocam'; next(); };
    m.querySelector('#pvGo').onclick = async () => {
      m.innerHTML = '<h2>กำลังเตรียมกล้อง</h2><div class="loader"></div><p id="ldTxt" style="text-align:center">ขออนุญาตใช้กล้อง…</p>';
      try {
        await startCamera();
        await loadModel((t) => { const el = $('ldTxt'); if (el) el.textContent = t; });
        closeModal(); mode = 'cam'; next();
      } catch (e) {
        stopCamera();
        const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
        modal(`<h2>ใช้กล้องไม่ได้</h2><p>${denied ? 'ไม่ได้รับอนุญาตให้ใช้กล้อง เปิดสิทธิ์กล้องในการตั้งค่าเบราว์เซอร์แล้วลองใหม่' : 'โหลดตัวจับท่าทางหรือเปิดกล้องไม่สำเร็จ อาจเพราะไม่มีอินเทอร์เน็ต หรือเปิดไฟล์จากเครื่องที่ไม่อนุญาตกล้อง'}</p>
          <p style="opacity:.7;font-size:13px">${String((e && e.message) || e).slice(0, 140)}</p>
          <div class="btns"><button id="ceBack">กลับ</button><button id="ceNo" class="pri">เล่นแบบไม่ใช้กล้อง</button></div>`);
        $('ceBack').onclick = closeModal;
        $('ceNo').onclick = () => { closeModal(); mode = 'nocam'; next(); };
      }
    };
  }

  // ===== แผนที่ด่าน =====
  function unlocked(id) { return id === 1 || (save.stars[id - 1] || 0) > 0; }
  function renderMap() {
    $('modeTag').textContent = mode === 'cam' ? '📷 โหมดกล้อง' : '🙋 โหมดไม่ใช้กล้อง';
    $('levels').innerHTML = LEVELS.map((L) => {
      const st = save.stars[L.id] || 0, lock = !unlocked(L.id);
      return `<button class="lv${lock ? ' lock' : ''}" data-lv="${L.id}" style="background:linear-gradient(160deg,${L.sky[0]}cc,${L.sky[1]}88)">
        <span class="st">${lock ? '🔒' : '★'.repeat(st) + '<span style="opacity:.3">' + '★'.repeat(3 - st) + '</span>'}</span>
        <div class="n">ด่าน ${L.id}</div><h3>${L.name}</h3><div class="t">${L.tag} · ${L.poses.length} ท่า</div>
        <div class="e">${L.poses.map((p) => POSES[p].emoji).join('')}</div>
        ${save.best[L.id] ? `<div class="t">สถิติ ${save.best[L.id].toLocaleString()} คะแนน</div>` : ''}</button>`;
    }).join('');
    $('mapNote').textContent = mode === 'cam'
      ? 'ด่าน 1–2 กล้องดูช่วงบนก็พอ นั่งเก้าอี้เล่นได้ · ด่าน 3–4 ต้องยืนให้กล้องเห็นทั้งตัว'
      : 'โหมดไม่ใช้กล้อง: ทำท่าตาม ค้างไว้จนครบเวลา แล้วกดยืนยันเอง (คะแนนต่อท่าน้อยกว่าโหมดกล้อง)';
    $('levels').querySelectorAll('.lv').forEach((b) => (b.onclick = () => {
      const id = +b.dataset.lv;
      if (!unlocked(id)) return toast('ผ่านด่านก่อนหน้าให้ได้อย่างน้อย 1 ดาวก่อนนะ');
      startLevel(id);
    }));
  }

  // ===== สถานะในด่าน =====
  const guideCv = $('guideCv'), gctx = guideCv.getContext('2d');
  const skelCv = $('skelCv'), sctx = skelCv.getContext('2d');
  let G = null; // ข้อมูลด่านที่กำลังเล่น
  function startLevel(id) {
    const L = LEVELS.find((l) => l.id === id);
    G = { L, i: -1, score: 0, combo: 0, maxCombo: 0, done: 0, qualSum: 0, phase: 'idle', t: 0, paused: false, results: [] };
    setSky(L.sky);
    show('play');
    $('play').classList.toggle('nocam', mode === 'nocam');
    $('nocam').classList.toggle('on', mode === 'nocam');
    $('video').style.display = mode === 'cam' ? '' : 'none';
    $('lvName').textContent = `ด่าน ${L.id} · ${L.name}`;
    $('hScore').textContent = '0'; setCombo();
    resize();
    sfx.bell();
    ga('ruesi_level_start', { level: id, mode });
    nextPose();
  }
  function poseNow() { return POSES[G.L.poses[G.i]]; }
  function nextPose() {
    G.i++;
    if (G.i >= G.L.poses.length) return finishLevel();
    const P = poseNow();
    G.phase = 'intro'; G.t = 0;
    G.hold = 0; G.holdNeed = P.hold + (G.L.holdBonus || 0); G.qual = 0; G.qualN = 0; G.limit = G.L.time; G.match = 0;
    $('poseCount').textContent = `ท่า ${G.i + 1}/${G.L.poses.length}`;
    $('poseName').textContent = P.emoji + ' ' + P.name;
    $('poseArea').textContent = 'บริเวณ: ' + P.area;
    $('poseHow').textContent = P.how;
    $('skipBtn').style.display = 'none';
    setHint(''); center('');
    $('nocamDone').disabled = true;
    const m = modal(`<h2>${P.emoji} ${P.name}</h2>
      <div class="pcard" style="grid-template-columns:120px 1fr"><canvas id="introCv" data-p="${G.L.poses[G.i]}" width="240" height="280" style="width:120px;height:140px"></canvas>
      <div><p><b>วิธีทำ:</b> ${P.how}</p><p style="color:var(--gold2)">บริเวณที่ได้ยืดเหยียด: ${P.area}</p></div></div>
      <div class="box">💡 ${P.know}</div>
      <div class="box warn">⚠️ ${P.caution}</div>
      <div class="btns">${P.risky ? '<button id="inSkip">ข้ามท่านี้</button>' : ''}<button id="inGo" class="pri">พร้อม! เริ่มเลย</button></div>`);
    drawStill(m.querySelector('#introCv'), G.L.poses[G.i]);
    m.querySelector('#inGo').onclick = () => { closeModal(); G.phase = 'count'; G.t = 0; G.lastCount = 4; };
    const sk = m.querySelector('#inSkip'); if (sk) sk.onclick = () => { closeModal(); skipPose(); };
  }
  function skipPose() {
    G.results.push({ id: G.L.poses[G.i], ok: false, skipped: true });
    G.combo = 0; setCombo();
    G.phase = 'between'; G.t = 0; center('<div class="msg">ข้ามท่า<small>ไม่ฝืนคือสิ่งที่ถูกต้อง 👍</small></div>');
  }
  function setCombo(pop) {
    const el = $('hCombo');
    el.textContent = G && G.combo > 1 ? `คอมโบ ×${G.combo}` : '';
    if (pop) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  }
  let hintTxt = '';
  function setHint(t) { if (t === hintTxt) return; hintTxt = t; $('hint').textContent = t; $('hint').classList.toggle('on', !!t); }
  function center(html) { $('center').innerHTML = html; }
  const mult = () => 1 + Math.min(G.combo, 8) * 0.25;

  function poseSuccess() {
    const P = poseNow();
    const q = mode === 'cam' ? (G.qualN ? G.qual / G.qualN : 0.8) : 0.6;
    const base = mode === 'cam' ? Math.round(600 + 400 * q) : 500;
    const bonus = mode === 'cam' ? Math.round(Math.max(0, G.limit - G.t) * 10) : 0;
    G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo);
    const pts = Math.round((base + bonus) * mult());
    G.score += pts; G.done++; G.qualSum += q;
    G.results.push({ id: G.L.poses[G.i], ok: true, q });
    const label = mode === 'nocam' ? 'ทำได้ดี!' : q >= 0.9 ? 'ดีเยี่ยม!' : q >= 0.8 ? 'ดีมาก!' : 'ผ่าน!';
    (q >= 0.9 ? sfx.perfect : sfx.ok)();
    center(`<div class="msg">${label}<small>+${pts.toLocaleString()} คะแนน${G.combo > 1 ? ` · คอมโบ ×${G.combo}` : ''}</small></div>`);
    $('hScore').textContent = G.score.toLocaleString(); setCombo(true); setHint('');
    G.phase = 'between'; G.t = 0; G.celebrate = 1;
    ga('ruesi_pose_done', { pose: G.L.poses[G.i], mode, quality: Math.round(q * 100) });
    void P;
  }
  function poseFail() {
    G.results.push({ id: G.L.poses[G.i], ok: false });
    G.combo = 0; setCombo(); sfx.miss();
    center('<div class="msg">หมดเวลา<small>ไม่เป็นไร ค่อยๆ ทำ ไม่ฝืนนะ</small></div>');
    setHint(''); G.phase = 'between'; G.t = 0;
  }

  function finishLevel() {
    G.phase = 'result';
    stopCameraSoon();
    const L = G.L, n = L.poses.length;
    const avg = G.done ? G.qualSum / G.done : 0;
    let stars = 0;
    if (G.done >= Math.ceil(n / 2)) stars = 1;
    if (G.done === n) stars = 2;
    if (G.done === n && (mode === 'nocam' || avg >= 0.85)) stars = 3;
    const newBest = G.score > (save.best[L.id] || 0);
    save.stars[L.id] = Math.max(save.stars[L.id] || 0, stars);
    if (newBest) save.best[L.id] = G.score;
    persist();
    ga('ruesi_level_complete', { level: L.id, stars, score: G.score, mode });
    sfx.bell();
    const qz = QUIZ[Math.floor(Math.random() * QUIZ.length)];
    const order = qz.a.map((a, i) => i).sort(() => Math.random() - 0.5);
    const m = modal(`<h2>จบด่าน ${L.id} · ${L.name}</h2>
      <div class="stars">${[1, 2, 3].map((k) => `<span class="${k <= stars ? '' : 'off'}">★</span>`).join('')}</div>
      <div class="res"><div><b>${G.score.toLocaleString()}</b><small>คะแนน${newBest ? ' 🎉 สถิติใหม่' : ''}</small></div><div><b>${G.done}/${n}</b><small>ท่าที่ผ่าน</small></div><div><b>×${G.maxCombo}</b><small>คอมโบสูงสุด</small></div></div>
      <div class="box quiz"><b>❓ คำถามท้ายด่าน (+300)</b><p style="margin:6px 0">${qz.q}</p>${order.map((i) => `<button data-i="${i}">${qz.a[i]}</button>`).join('')}</div>
      <div class="btns"><button id="rsMap">แผนที่ด่าน</button><button id="rsAgain">เล่นอีกครั้ง</button>${LEVELS.find((l) => l.id === L.id + 1) && stars > 0 ? '<button id="rsNext" class="pri">ด่านถัดไป ›</button>' : ''}</div>`);
    m.querySelectorAll('.quiz button').forEach((b) => (b.onclick = () => {
      if (m.querySelector('.quiz .right')) return;
      const ok = +b.dataset.i === qz.ok;
      m.querySelector(`.quiz button[data-i="${qz.ok}"]`).classList.add('right');
      if (!ok) b.classList.add('wrong');
      if (ok) {
        G.score += 300; sfx.ok();
        if (G.score > (save.best[L.id] || 0)) { save.best[L.id] = G.score; persist(); }
        m.querySelector('.res b').textContent = G.score.toLocaleString();
      }
    }));
    m.querySelector('#rsMap').onclick = () => { closeModal(); leavePlay(); };
    m.querySelector('#rsAgain').onclick = () => { closeModal(); resumeCam(() => startLevel(L.id)); };
    const nx = m.querySelector('#rsNext'); if (nx) nx.onclick = () => { closeModal(); resumeCam(() => startLevel(L.id + 1)); };
  }
  // ปิดกล้องเมื่อจบด่าน (เปิดใหม่เมื่อเล่นต่อ)
  function stopCameraSoon() { if (mode === 'cam' && !fakeLm) stopCamera(); }
  function resumeCam(next) {
    if (mode !== 'cam' || fakeLm || stream) return next();
    startCamera().then(next).catch(() => { mode = 'nocam'; toast('เปิดกล้องไม่ได้ เปลี่ยนเป็นโหมดไม่ใช้กล้อง'); next(); });
  }
  function leavePlay() { stopCameraSoon(); G = null; setSky(['#2b2a6b', '#e2876a', '#ffd38a']); renderMap(); show('map'); }

  function pauseMenu() {
    if (!G || G.phase === 'result') return;
    G.paused = true;
    const m = modal(`<h2>พักสักครู่</h2><p>หายใจเข้าลึกๆ ช้าๆ ดื่มน้ำได้ตามสบาย</p>
      <div class="btns"><button id="psQuit">ออกจากด่าน</button><button id="psSkip">ข้ามท่านี้</button><button id="psGo" class="pri">เล่นต่อ</button></div>`);
    m.querySelector('#psGo').onclick = () => { closeModal(); G.paused = false; };
    m.querySelector('#psSkip').onclick = () => { closeModal(); G.paused = false; if (G.phase === 'intro') return; skipPose(); };
    m.querySelector('#psQuit').onclick = () => { closeModal(); leavePlay(); };
  }

  // ===== วาดโครงร่างผู้เล่นบนภาพกล้อง =====
  const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
  function videoRect() { // ตำแหน่งภาพกล้องที่ object-fit:cover
    const W = skelCv.width, H = skelCv.height, vw = video.videoWidth || 640, vh = video.videoHeight || 480;
    const s = Math.max(W / vw, H / vh); return { s, ox: (W - vw * s) / 2, oy: (H - vh * s) / 2, vw, vh };
  }
  function drawSkeleton(lm, quality, t) {
    const W = skelCv.width, H = skelCv.height;
    sctx.clearRect(0, 0, W, H);
    if (!lm) return;
    const r = videoRect();
    const pt = (i) => [W - (r.ox + lm[i].x * r.vw * r.s), r.oy + lm[i].y * r.vh * r.s]; // กลับด้านแบบกระจก
    const col = quality >= 0.72 ? '120,240,170' : quality >= 0.45 ? '255,214,110' : '255,150,120';
    const dpr = W / skelCv.clientWidth;
    sctx.lineCap = 'round';
    for (const pass of [0, 1]) {
      sctx.strokeStyle = pass ? `rgba(${col},.95)` : `rgba(${col},.28)`;
      sctx.lineWidth = (pass ? 5 : 16) * dpr;
      sctx.beginPath();
      for (const [a, b] of BONES) {
        if (lm[a].visibility < 0.35 || lm[b].visibility < 0.35) continue;
        const p = pt(a), q = pt(b); sctx.moveTo(p[0], p[1]); sctx.lineTo(q[0], q[1]);
      }
      sctx.stroke();
    }
    for (const i of [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) {
      if (lm[i].visibility < 0.35) continue;
      const p = pt(i), rr = (i === 0 ? 9 : i === 15 || i === 16 ? 8 : 5.5) * dpr * (1 + 0.15 * Math.sin(t * 6 + i));
      sctx.fillStyle = '#fff8e0'; sctx.beginPath(); sctx.arc(p[0], p[1], rr, 0, 7); sctx.fill();
      sctx.strokeStyle = `rgba(${col},1)`; sctx.lineWidth = 2.5 * dpr; sctx.stroke();
    }
  }

  // ===== ลูปหลัก =====
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const c of [guideCv, skelCv]) {
      const w = Math.max(1, Math.round(c.clientWidth * dpr)), h = Math.max(1, Math.round(c.clientHeight * dpr));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    }
  }
  window.addEventListener('resize', resize);
  let last = performance.now(), clock = 0;
  function frame(now) {
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now; clock += dt;
    try {
      if (current === 'title') drawTitle(clock);
      if (current === 'play' && G) update(dt);
    } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }
  function update(dt) {
    resize();
    const P = G.i >= 0 && G.i < G.L.poses.length ? poseNow() : null;
    // ภาพฤๅษี: ค่อยๆ เคลื่อนจากท่ายืนตรงเข้าสู่ท่า
    if (P) {
      const k = G.phase === 'intro' ? 0 : G.phase === 'count' ? Math.min(1, G.t / 1.6) : G.phase === 'between' ? Math.max(0, 1 - G.t / 1.2) : 1;
      const e = (1 - Math.cos(k * Math.PI)) / 2;
      gctx.clearRect(0, 0, guideCv.width, guideCv.height);
      const id = G.L.poses[G.i];
      if (Ruesi3D.ok) { aura(gctx, guideCv.width, guideCv.height, clock); Ruesi3D.draw(gctx, 'neutral', id, e, { x: 0, y: 0, w: guideCv.width, h: guideCv.height }, clock, { yaw: yawOf(id, clock) * e + Math.sin(clock * 0.35) * 0.16 * (1 - e) }); }
      else RuesiArt.draw(gctx, RuesiArt.mix(NEUTRAL, P.guide, e), { x: 0, y: 0, w: guideCv.width, h: guideCv.height }, clock, { sparkle: G.phase === 'between' && G.celebrate });
    }
    const lm = mode === 'cam' ? detect() : null;
    if (mode === 'cam') drawSkeleton(lm, G.match, clock); else sctx.clearRect(0, 0, skelCv.width, skelCv.height);
    if (G.paused || $('modal').classList.contains('on')) return;
    G.t += dt;
    const ring = $('hRing');
    if (G.phase === 'count') {
      const c = Math.ceil(3 - G.t);
      if (c !== G.lastCount && c > 0) { G.lastCount = c; center(`<div class="big">${c}</div>`); sfx.tick(); }
      if (G.t >= 3) { G.phase = 'match'; G.t = 0; center(''); sfx.go(); $('skipBtn').style.display = ''; }
      ring.style.strokeDashoffset = 0; $('hTime').textContent = G.limit;
    } else if (G.phase === 'match') {
      const left = Math.max(0, G.limit - G.t);
      $('hTime').textContent = Math.ceil(left);
      ring.style.strokeDashoffset = 113.1 * (1 - left / G.limit);
      ring.style.stroke = left < 5 ? '#ff8a7a' : '';
      if (mode === 'cam') {
        if (lm) {
          const r = PoseCheck.evaluate(G.L.poses[G.i], lm, (video.videoWidth || 4) / (video.videoHeight || 3) * (fakeLm ? 0.75 : 1));
          G.match = r.score;
          if (r.ok) { G.hold += dt; G.qual += r.score; G.qualN++; } else G.hold = Math.max(0, G.hold - dt * 0.5);
          G.hintT = (G.hintT || 0) - dt;
          if (G.hintT <= 0) { G.hintT = 0.5; setHint(r.ok ? (G.hold > G.holdNeed * 0.6 ? 'ค้างไว้อีกนิด หายใจช้าๆ 🌿' : 'ใช่แล้ว! ค้างไว้') : r.hint); }
        } else { G.match = 0; G.hold = Math.max(0, G.hold - dt * 0.5); setHint('ยังไม่เห็นตัวผู้เล่น ยืนให้อยู่กลางกล้อง'); }
        $('matchTxt').textContent = 'ความตรงของท่า'; $('matchPct').textContent = Math.round(G.match * 100) + '%';
        $('holdFill').style.width = Math.min(100, G.hold / G.holdNeed * 100) + '%';
        if (G.hold >= G.holdNeed) poseSuccess();
        else if (left <= 0) poseFail();
      } else {
        // โหมดไม่ใช้กล้อง: นับเวลาค้างท่า แล้วให้ผู้เล่นยืนยันเอง
        G.hold = Math.min(G.holdNeed + 1, G.t);
        const pct = Math.min(100, G.hold / (G.holdNeed + 1) * 100);
        $('holdFill').style.width = pct + '%';
        $('matchTxt').textContent = 'ค้างท่าไว้'; $('matchPct').textContent = pct >= 100 ? 'ครบแล้ว' : Math.ceil(G.holdNeed + 1 - G.hold) + ' วินาที';
        $('breathTxt').textContent = (G.t % 8) < 4 ? 'หายใจเข้า' : 'หายใจออก';
        $('nocamDone').disabled = pct < 100;
        if (left <= 0) poseFail();
      }
    } else if (G.phase === 'between') {
      if (G.t >= 2.2) { G.celebrate = 0; center(''); $('holdFill').style.width = '0%'; nextPose(); }
    }
  }

  // ===== คลังท่าและความรู้ =====
  function book(tab = 'poses') {
    const tabs = `<div class="tabs"><button data-t="poses" class="${tab === 'poses' ? 'on' : ''}">ท่าในเกม</button><button data-t="about" class="${tab === 'about' ? 'on' : ''}">ฤๅษีดัดตน</button><button data-t="src" class="${tab === 'src' ? 'on' : ''}">ที่มาข้อมูล</button></div>`;
    let body = '';
    if (tab === 'poses') {
      body = Object.entries(POSES).map(([id, P]) => `<div class="pcard"><canvas data-p="${id}" width="172" height="200"></canvas><div>
        <h4>${P.emoji} ${P.name}</h4><p><b>บริเวณ:</b> ${P.area}</p><p>${P.how}</p><p>💡 ${P.know}</p><p class="cau">⚠️ ${P.caution}</p></div></div>`).join('');
    } else if (tab === 'about') {
      body = `<div class="box">ฤๅษีดัดตนเป็นกายบริหารแบบไทย ต้นฉบับมีท่าที่บันทึกไว้ที่วัดพระเชตุพนฯ (วัดโพธิ์) ราว 80 ท่า กรมการแพทย์แผนไทยและการแพทย์ทางเลือกคัดเลือกและปรับเป็นท่าพื้นฐาน เน้นการยืดเหยียด การทรงตัว การหายใจ และสติ</div>
        <div class="box warn"><b>ข้อควรระวังทั่วไป</b><ul><li>ทำช้าๆ หายใจสม่ำเสมอ ห้ามฝืนเมื่อเจ็บ</li><li>มีโรคประจำตัวหรือปัญหากระดูกและข้อ ควรปรึกษาแพทย์ก่อน</li><li>เป็นการออกกำลังกาย ไม่ใช่การรักษาโรค</li></ul></div>
        <p><b>ท่าพื้นฐาน 15 ท่า</b> (สีทอง = มีในเกม ท่านั่ง/นอน/นวดหน้าไม่ได้ใส่เพราะกล้องจับยาก)</p>
        <div class="fifteen">${FIFTEEN.map(([n, i], k) => `<span class="${i ? 'in' : ''}">${k + 1}. ${n}</span>`).join('')}</div>
        <p style="font-size:13px;opacity:.8">ท่าในเกมเป็นท่าที่ย่อและดัดแปลงให้กล้องจับได้ ควรศึกษาขั้นตอนเต็มจากคู่มือของกรมการแพทย์แผนไทยฯ</p>`;
    } else {
      body = `<p>เนื้อหาในเกมสรุปจากแหล่งต่อไปนี้เท่านั้น:</p>${SOURCES.map((s, i) => `<div class="box">${i + 1}. ${s.t}<br><a href="${s.u}" target="_blank" rel="noopener">${s.u}</a></div>`).join('')}
        <p style="font-size:13px;opacity:.8">เนื้อหาเพื่อการเรียนรู้เบื้องต้น ยังไม่ได้ผ่านการตรวจทานโดยผู้เชี่ยวชาญ หากพบข้อคลาดเคลื่อนแจ้งผู้จัดทำได้</p>`;
    }
    const m = modal(`<h2>📜 คลังท่าและความรู้</h2>${tabs}${body}<div class="btns"><button id="bkClose" class="pri">ปิด</button></div>`);
    m.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => book(b.dataset.t)));
    m.querySelectorAll('canvas[data-p]').forEach((c) => drawStill(c, c.dataset.p));
    m.querySelector('#bkClose').onclick = closeModal;
  }

  // ===== ปุ่ม =====
  $('playCam').onclick = () => safetyThen(() => privacyThen(() => { renderMap(); show('map'); }));
  $('playNoCam').onclick = () => safetyThen(() => { mode = 'nocam'; renderMap(); show('map'); });
  $('bookBtn').onclick = () => book();
  const sndLabel = () => ($('sndBtn').textContent = save.sound ? '🔊 เสียง: เปิด' : '🔇 เสียง: ปิด');
  sndLabel();
  $('sndBtn').onclick = () => { save.sound = !save.sound; persist(); sndLabel(); };
  document.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => { if (b.dataset.go === 'title') stopCameraSoon(); show(b.dataset.go); }));
  $('pauseBtn').onclick = pauseMenu;
  $('skipBtn').onclick = () => { if (G && G.phase === 'match') skipPose(); };
  $('nocamDone').onclick = () => { if (G && G.phase === 'match') poseSuccess(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.phase !== 'result' && !$('modal').classList.contains('on')) pauseMenu(); });
  requestAnimationFrame(frame);

  // ===== สำหรับทดสอบอัตโนมัติ =====
  window.RS = {
    feed(lm) { fakeLm = lm; mode = 'cam'; }, // ป้อนจุดร่างกายจำลองแทนกล้อง
    guide: (id) => guideToLandmarks(id === 'neutral' ? NEUTRAL : POSES[id].guide),
    start: (id) => startLevel(id), state: () => G && { phase: G.phase, i: G.i, score: G.score, combo: G.combo, hold: G.hold, match: G.match },
    setMode: (m) => (mode = m), mapView: () => { renderMap(); show('map'); }, book, loadModel: () => loadModel(() => {}), save: () => save, model3d: () => Ruesi3D.ok,
  };
})();
