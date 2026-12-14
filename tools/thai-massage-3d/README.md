# หุ่นคน 3 มิติของเกมหมอนวดไทยจับจุด

โมเดลจาก [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox) ไลเซนส์ MIT (ดู `src/thai-massage/models/LICENSE-Rocketbox.txt`)
- หุ่นชาย `m.bin` = Assets/Avatars/Adults/Male_Adult_09
- หุ่นหญิง `f.bin` = Assets/Avatars/Professions/Sports_Female_02 (ตัดหางม้าออกเพื่อให้เห็นจุดต้นคอ)

ขั้นตอนที่ใช้สร้าง (สคริปต์ยังอ้างโฟลเดอร์ทำงานเดิม `/home/claude/...` ปรับ path ก่อนใช้ซ้ำ)
1. `bake.mjs` อ่าน FBX ด้วย three.js FBXLoader จัดท่ายืนแขนลง 13° หงายฝ่ามือ แล้วอบท่าเป็น mesh นิ่ง (`node bake.mjs <fbx> <out> 13 -35 -70`)
2. `trim.py m 156.5 -2` / `trim.py f 154.5 -2 1.5` ตัดผมหางม้าที่บังต้นคอ แล้ว `pack.py m|f` รวม mesh + texture เป็นไฟล์ `.bin` เดียว (รูปแบบ TMB1: header JSON + ตำแหน่ง/normal/uv/ดัชนี + ภาพ JPG)
3. `points.py` เก็บตำแหน่งจุดเป็นเซนติเมตรบนหุ่น `crops.py` + `render.py` วาดภาพตรวจตำแหน่งจุด
4. `make-data.py` สร้าง `src/thai-massage/body3d-data.js` (แปลง ซม. เป็นพิกัด SVG: x = 200 ± ซม.×4.6, y = 872 − ซม.×4.6)
