/* ภาพประกอบสมุนไพรแบบการ์ตูนสำหรับสมุดภาพ (Herbarium)
   ลักษณะใบ ดอก และสีอ้างอิงลักษณะพฤกษศาสตร์ของต้นจริง เพื่อให้ผู้เล่นจำต้นจริงได้ */
const HERB_ART=(()=>{
const ST='#24402a';
/* ใบรูปหอก/รูปไข่ วาดจากโคนใบ (0,0) ขึ้นไปตามความยาว len แล้วหมุนด้วยมุม a */
const L=(x,y,len,w,a,f,vein=1,s=ST)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0C${w} ${-len*.22} ${w*.85} ${-len*.72} 0 ${-len}C${-w*.85} ${-len*.72} ${-w} ${-len*.22} 0 0z" fill="${f}" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/>${vein?`<path d="M0 -2L0 ${-len*.9}" stroke="${s}" stroke-width="1" opacity=".5"/>`:''}</g>`;
const bg=(a,b)=>`<circle cx="100" cy="100" r="97" fill="${a}"/><ellipse cx="100" cy="178" rx="74" ry="11" fill="${b}" opacity=".55"/>`;
const sv=b=>`<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
/* ฟ้าทะลายโจร: ลำต้นตั้งตรงเป็นสี่เหลี่ยม ใบเดี่ยวเรียงตรงข้าม รูปหอกปลายแหลม สีเขียวเข้ม ดอกเล็กสีขาวมีลายสีม่วงแดง ออกเป็นช่อโปร่งที่ปลายกิ่ง */
const fa=()=>{let s=bg('#eaf6e2','#8bbf6a');
 [[78,58],[100,40],[122,62]].forEach(([x,top])=>{s+=`<rect x="${x-2.2}" y="${top}" width="4.4" height="${176-top}" fill="#4f8a3a" stroke="${ST}" stroke-width="1"/>`;
  for(let k=0;k<5;k++){const y=168-k*(176-top)/5.4,len=34-k*3.5;s+=L(x,y,len,7,-62,'#2f7a2c')+L(x,y,len,7,62,'#2f7a2c')}
  for(let b=-1;b<=1;b+=2){const ex=x+b*14,ey=top-14;s+=`<path d="M${x} ${top+4}Q${x+b*4} ${top-6} ${ex} ${ey}" stroke="#4f8a3a" stroke-width="1.8" fill="none"/>`;
   s+=`<g transform="translate(${ex} ${ey})"><path d="M0 0c-3-1-4-5-1-6 1 2 2 2 2 0 3 1 2 5-1 6z" fill="#fff" stroke="#9a7ab0" stroke-width=".7"/><path d="M-.4 -1.5v-2.5M.8 -1.5v-2" stroke="#9a2f8a" stroke-width=".7"/><path d="M0 0c-2 1-3 4-1 5 1-1 2-1 2 0 2-1 1-4-1-5z" fill="#fff" stroke="#9a7ab0" stroke-width=".7"/></g>`}
  s+=`<g transform="translate(${x} ${top-3}) scale(1.1)"><path d="M0 0c-3-1-4-5-1-6 1 2 2 2 2 0 3 1 2 5-1 6z" fill="#fff" stroke="#9a7ab0" stroke-width=".7"/><path d="M-.4 -1.5v-2.5M.8 -1.5v-2" stroke="#9a2f8a" stroke-width=".7"/></g>`});
 return sv(s)};
/* ขมิ้นชัน: ใบใหญ่รูปใบหอกกว้าง ออกจากโคน ก้านใบยาว ช่อดอกทรงกระบอก ใบประดับสีเขียวอ่อนปลายสีชมพู เหง้ามีแขนง เนื้อในสีเหลืองส้มสด */
const kamin=()=>{let s=bg('#fff3df','#e0b070');
 [[-38,104],[-14,118],[14,116],[40,100]].forEach(([a,len])=>{s+=`<g transform="translate(100 168) rotate(${a})"><path d="M0 0V-40" stroke="#3f7a30" stroke-width="5"/></g>`+L(100+Math.sin(a*Math.PI/180)*40,168-Math.cos(a*Math.PI/180)*40,len-30,24,a,'#4f9e3c')});
 for(let i=0;i<6;i++){const y=150-i*10,w=12-i*.8;s+=`<path d="M${100-w} ${y}Q100 ${y-14} ${100+w} ${y}Q100 ${y-4} ${100-w} ${y}z" fill="${i>3?'#f2a8c8':'#e8f2d0'}" stroke="#7a9a5a" stroke-width="1"/>`}
 s+=`<path d="M60 172c4-10 22-12 34-6 8-6 22-6 30 0 10-4 22 0 24 8-6 6-80 8-88-2z" fill="#c08a4a" stroke="#6a4a20" stroke-width="1.5"/><path d="M70 170c-8-6-14-4-18 0M132 170c8-6 16-6 20-2" stroke="#c08a4a" stroke-width="6" stroke-linecap="round"/>`;
 s+=`<g transform="translate(152 150)"><circle r="15" fill="#c08a4a" stroke="#6a4a20" stroke-width="1.5"/><circle r="12" fill="#f58a10"/><circle r="7" fill="#ffa52a" opacity=".8"/></g>`;
 return sv(s)};
/* ขิง: ลำต้นเทียมตั้งตรง ใบแคบรูปใบหอก เรียงสลับเป็นสองแถว เหง้าแตกแขนงเป็นข้อ ผิวสีน้ำตาลอ่อน เนื้อในสีเหลืองอ่อน */
const khing=()=>{let s=bg('#f6efe0','#c9a878');
 [[82,56],[102,38],[122,60]].forEach(([x,top])=>{s+=`<path d="M${x} 168V${top}" stroke="#4a8a3a" stroke-width="4"/>`;
  for(let k=0;k<7;k++){const y=160-k*(168-top)/7.2,side=k%2?1:-1;s+=L(x,y,40-k*2,5.5,side*68,'#3e8f3c')}});
 s+=`<path d="M54 172c6-10 20-8 26-2 6-10 20-10 28-2 8-8 22-6 28 2 8-2 16 2 14 8-20 6-80 6-96-6z" fill="#dcbc8a" stroke="#8a6a3a" stroke-width="1.5"/><path d="M76 166c-2-8 2-12 6-12M118 164c0-8 4-10 8-10" stroke="#dcbc8a" stroke-width="7" stroke-linecap="round"/>`;
 s+=`<g transform="translate(156 152)"><circle r="14" fill="#dcbc8a" stroke="#8a6a3a" stroke-width="1.5"/><circle r="11" fill="#f3e3a0"/></g>`;
 return sv(s)};
/* ว่านหางจระเข้: ใบอวบน้ำหนา เรียงเป็นกอ รูปใบหอกปลายแหลม สีเขียวอมเทา ขอบใบมีหนามเล็ก มีจุดขาวประปราย ดอกสีเหลืองรูปหลอดบนก้านช่อสูง วุ้นในใบใส */
const aloe=()=>{let s=bg('#e6f4ee','#a8c8a0');
 s+=`<path d="M138 168V40" stroke="#8aa070" stroke-width="3"/>`;for(let i=0;i<7;i++){const y=44+i*7;s+=`<path d="M138 ${y}l${i%2?9:-9} 6" stroke="#f2c21c" stroke-width="4.5" stroke-linecap="round"/>`}
 [[-62,70],[-40,96],[-18,112],[4,118],[24,108],[46,92],[66,70]].forEach(([a,len])=>{const w=14;let t='';for(let k=1;k<9;k++){const f=k/9,px=w*(1-f),py=-len*f;t+=`<path d="M${px} ${py}l3.2 -1.2l-2 3z" fill="#e8f0d0"/><path d="M${-px} ${py}l-3.2 -1.2l2 3z" fill="#e8f0d0"/>`}
  let dots='';for(let k=0;k<4;k++)dots+=`<ellipse cx="${(k%2?3:-3)}" cy="${-len*(.2+k*.15)}" rx="1.8" ry="1" fill="#e6f2e8" opacity=".8"/>`;
  s+=`<g transform="translate(100 172) rotate(${a})"><path d="M${-w} 0L0 ${-len}L${w} 0z" fill="#7fae94" stroke="#3a6a50" stroke-width="1.6" stroke-linejoin="round"/>${t}${dots}<path d="M0 -4V${-len*.8}" stroke="#5a8a70" stroke-width="1.2" opacity=".6"/></g>`});
 s+=`<g transform="translate(44 160) rotate(-20)"><rect x="-16" y="-9" width="32" height="18" rx="8" fill="#7fae94" stroke="#3a6a50" stroke-width="1.5"/><rect x="-12" y="-5.5" width="24" height="11" rx="5" fill="#eafff4"/><ellipse cx="-4" cy="-2" rx="4" ry="1.4" fill="#fff"/></g>`;
 return sv(s)};
/* บัวบก: ลำต้นเลื้อยไปตามดิน (ไหล) ออกรากตามข้อ ใบรูปไตหรือเกือบกลม ขอบใบหยักมน ก้านใบยาว */
const buabok=()=>{let s=bg('#e8f6e4','#7fb060');
 s+=`<path d="M22 172C50 164 70 176 100 170S150 164 180 172" stroke="#8a7a4a" stroke-width="3.5" fill="none"/>`;
 const kid=(cx,cy,r,rot)=>{let d='';const n=72,px=cx,py=cy+r*.55;for(let i=0;i<=n;i++){const t=Math.PI*.5+Math.PI*.1+i/n*Math.PI*1.8,rr=r*(1+.035*Math.cos((i/n)*Math.PI*1.8*9));d+=(i?'L':'M')+(cx+Math.cos(t)*rr).toFixed(1)+' '+(cy+Math.sin(t)*rr*.92).toFixed(1)}d+=`L${px} ${py-r*.15}z`;
  let v='';for(let k=0;k<7;k++){const t=-Math.PI*.5-1.6+k*.53;v+=`<path d="M${px} ${py-r*.15}L${(cx+Math.cos(t+Math.PI)*-r*.0+Math.cos(-t)*0+Math.cos(t)*r*.8).toFixed(1)} ${(cy+Math.sin(t)*r*.75).toFixed(1)}" stroke="#2f7a2c" stroke-width=".9" opacity=".55"/>`}
  return `<g transform="rotate(${rot} ${px} ${py})"><path d="${d}" fill="#5cb848" stroke="${ST}" stroke-width="1.5" stroke-linejoin="round"/>${v}</g>`};
 [[46,170,116,20,-14],[78,172,92,24,6],[100,170,128,22,-4],[126,168,96,25,10],[156,170,120,19,16],[64,172,138,15,-20],[140,168,140,16,8]].forEach(([bx,by,ty,r,rot])=>{s+=`<path d="M${bx} ${by}Q${bx+rot*.6} ${(by+ty)/2} ${bx+rot*.8} ${ty+r*.2}" stroke="#6aa848" stroke-width="2.4" fill="none"/>`+kid(bx+rot*.8,ty-r*.35,r,rot)});
 [46,100,156].forEach(x=>s+=`<path d="M${x} 172l-4 8M${x} 172l3 9M${x} 172l0 9" stroke="#b8a070" stroke-width="1.3"/>`);
 return sv(s)};
/* ตะไคร้: ขึ้นเป็นกอ ใบยาวแคบคล้ายใบหญ้า ปลายโค้งลง โคนกาบใบหุ้มลำต้นอวบ สีขาวนวล อมม่วงอ่อน มีกลิ่นหอม */
const takrai=()=>{let s=bg('#f1f7e2','#b8c878');
 for(let i=0;i<13;i++){const x=86+i*2.3,a=(i-6)*9,ex=100+Math.sin(a*Math.PI/180)*120,ey=110-Math.cos(a*Math.PI/180)*80;const cx=x+(ex-x)*.3,cy=30+Math.abs(i-6)*6;
  s+=`<path d="M${x} 128Q${cx} ${cy} ${ex} ${ey+30}" stroke="${i%3?'#9cc85a':'#86b84a'}" stroke-width="5" fill="none" stroke-linecap="round"/>`}
 for(let i=0;i<5;i++){const x=84+i*8;s+=`<path d="M${x} 172C${x-3} 150 ${x-2} 136 ${x+1} 124L${x+6} 124C${x+8} 136 ${x+8} 150 ${x+6} 172z" fill="#f1ead2" stroke="#9a8a6a" stroke-width="1.2"/><path d="M${x+1} 160h5M${x+1} 148h5" stroke="#c8a8c8" stroke-width="2.4"/>`}
 s+=`<path d="M86 174l-8 6M100 174v8M116 174l8 6" stroke="#b8a070" stroke-width="1.5"/>`;
 return sv(s)};
/* มะขามแขก: ไม้พุ่ม ใบประกอบแบบขนนก ใบย่อยรูปใบหอกแคบ เรียงตรงข้าม ดอกสีเหลืองห้ากลีบ ฝักแบนรูปขอบขนาน โค้งเล็กน้อย */
const senna=()=>{let s=bg('#fff8de','#d8c070');
 s+=`<path d="M100 176V70M100 130L66 96M100 112L136 82" stroke="#7a5a3a" stroke-width="5" stroke-linecap="round"/>`;
 const pin=(x,y,a,n)=>{let g=`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0V${-n*12-6}" stroke="#4f7a30" stroke-width="1.8"/>`;for(let k=0;k<n;k++){const yy=-8-k*12;g+=L(0,yy,20,5,-58,'#4f8f36',1)+L(0,yy,20,5,58,'#4f8f36',1)}return g+L(0,-n*12-6,18,5,0,'#4f8f36',1)+'</g>'};
 s+=pin(100,150,-48,4)+pin(100,146,50,4)+pin(66,96,-20,4)+pin(136,82,24,4)+pin(100,74,-4,4);
 const fl=(x,y)=>{let g=`<g transform="translate(${x} ${y})">`;for(let k=0;k<5;k++)g+=`<ellipse cx="0" cy="-6" rx="4.4" ry="6.4" fill="#f5cd1c" stroke="#c99a10" stroke-width=".8" transform="rotate(${k*72})"/>`;return g+'<circle r="2.6" fill="#8a5a1a"/></g>'};
 s+=fl(56,70)+fl(150,62)+fl(118,40);
 s+=`<g transform="translate(150 124) rotate(30)"><path d="M-6 -24C4 -20 6 16 -2 26C-10 16 -12 -16 -6 -24z" fill="#c8c070" stroke="#7a7030" stroke-width="1.4"/><path d="M-4 -14v30" stroke="#9a9040" stroke-width="1" stroke-dasharray="3 4"/></g>`;
 s+=`<g transform="translate(46 140) rotate(-24)"><path d="M-5 -22C4 -18 6 14 -2 22C-9 14 -11 -14 -5 -22z" fill="#b8a85a" stroke="#7a7030" stroke-width="1.4"/></g>`;
 return sv(s)};
/* ไพล: ลำต้นเทียมสูง ใบรูปใบหอกเรียงสลับสองแถว ช่อดอกโผล่จากดินแยกจากลำต้น ใบประดับสีน้ำตาลแดง ดอกสีขาวนวล เหง้าเนื้อในสีเหลืองแกมเขียว กลิ่นฉุน */
const plai=()=>{let s=bg('#f7f0dc','#c9b06a');
 [[86,40],[108,30]].forEach(([x,top])=>{s+=`<path d="M${x} 168V${top}" stroke="#3f8a42" stroke-width="5"/>`;
  for(let k=0;k<7;k++){const y=158-k*(168-top)/7.4,side=k%2?1:-1;s+=L(x,y,48-k*2.5,8.5,side*66,'#3a8a42')}});
 s+=`<g transform="translate(146 170)"><path d="M0 0V-14" stroke="#8a5a3a" stroke-width="3"/>`;for(let i=0;i<6;i++){const y=-14-i*7,w=10-i*1.2;s+=`<path d="M${-w} ${y}Q0 ${y-12} ${w} ${y}Q0 ${y-3} ${-w} ${y}z" fill="#a8503a" stroke="#6a2a1a" stroke-width=".9"/>`}s+=`<ellipse cx="7" cy="-36" rx="3.6" ry="5" fill="#fff6dc" stroke="#c9b06a" stroke-width=".8"/><ellipse cx="-6" cy="-24" rx="3.6" ry="5" fill="#fff6dc" stroke="#c9b06a" stroke-width=".8"/></g>`;
 s+=`<path d="M56 172c6-10 22-10 28-2 8-8 22-8 30 0 6-4 12 0 12 6-22 6-62 6-70-4z" fill="#d8c070" stroke="#8a7a30" stroke-width="1.5"/>`;
 s+=`<g transform="translate(46 152)"><circle r="14" fill="#d8c070" stroke="#8a7a30" stroke-width="1.5"/><circle r="11" fill="#d2d84a"/><circle r="6" fill="#e2e67a" opacity=".8"/></g>`;
 return sv(s)};
return {fa:fa(),kamin:kamin(),khing:khing(),aloe:aloe(),buabok:buabok(),takrai:takrai(),senna:senna(),plai:plai()}})();
