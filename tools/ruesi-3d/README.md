# หุ่นฤๅษี 3 มิติ ของเกม ฤๅษีดัดตน ท้ากล้อง

โมเดลคนจาก [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox) ไลเซนส์ MIT (ดู `src/ruesi-dat-ton/models/LICENSE-Rocketbox.txt`)
- หุ่น = Assets/Avatars/Professions/Sports_Male_01 (ท่อนบนเปลือย เท้าเปล่า)
- ชุดฤๅษีสร้างเพิ่มด้วยโค้ด: ชฎาฤๅษี (ลอมพอกหนังเสือ + แถบทอง), เคราขาวยาว, หนวด, ผ้านุ่งหนังเสือชายหยัก (ถ่วงน้ำหนักตามต้นขา), สไบหนังเสือพาดอก, ผม/หนวดเคราในเท็กซ์เจอร์เป็นสีขาวเทา

ขั้นตอน (ปรับ path ก่อนใช้)
1. `python3 tex.py` อ่าน `/tmp/rb/m021_*_color.tga` สร้าง body.jpg (กางเกง -> หนังเสือ) head.jpg (ผมขาว) acc.jpg (atlas หนังเสือ/ทอง/เครา) แล้วย่อเป็น 1024
2. `node bake-ruesi.mjs Sports_Male_01.fbx <โฟลเดอร์jpg> ruesi.bin` (ต้องมี three@0.128 + FBXLoader) สร้างไฟล์ RSB1: เมชแบบ skinned + กระดูก + ท่าทั้ง 11 ท่า (quaternion ต่อกระดูก) + เท็กซ์เจอร์
3. วางที่ `src/ruesi-dat-ton/models/ruesi.bin` แล้ว `npm run build`

ท่าแก้ได้ที่ตัวแปร `POSES` ใน bake-ruesi.mjs (ทิศทางกระดูกในพิกัดโลก x = ขวาจอ, y = ขึ้น, z = เข้าหากล้อง)
