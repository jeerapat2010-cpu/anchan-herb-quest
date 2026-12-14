/* ===== ระบบเกม: อัญชันกับสวนที่หลับใหล ===== */
const SAVE_KEY='anchan-sg-v1';
const defSave=()=>({v:1,ch:1,light:0,inv:{},plots:{},harv:{},healed:{},restored:{},flags:{},time:0});
let S=defSave();
function loadSave(){try{const d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(d&&d.v===1){S=Object.assign(defSave(),d);return true}}catch(e){}return false}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}}
const hasSave=loadSave();
const now=()=>Date.now();
const playCh=()=>CHAPTERS[S.ch]&&CHAPTERS[S.ch].soon?S.ch-1:S.ch;
const seedList=()=>{const out=[];for(let c=1;c<=playCh();c++)(SEEDS[c]||[]).forEach(k=>out.push(k));return out};
const herbName=k=>(HERBS[k]||{}).name||k;
const herbCol=k=>(HERBS[k]||{}).col||'#6a9a3a';
const HERB_ORDER=['anchan','kamin','takrai','fa','aloe','buabok','plai','khing'];
const ICON={
 water:'<svg viewBox="0 0 24 24"><path d="M12 2C8 8 5 11 5 15a7 7 0 0014 0c0-4-3-7-7-13z" fill="currentColor"/></svg>',
 seed:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 ripe:'<svg viewBox="0 0 24 24"><path d="M12 1l2.6 7.4L22 11l-7.4 2.6L12 21l-2.6-7.4L2 11l7.4-2.6z" fill="currentColor"/></svg>',
 lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>'};

/* ---------------- แปลงปลูก ---------------- */
function inst(parent,geo,mat,list,shadow){const im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((f,i)=>{dummy.position.set(f.x,f.y,f.z);dummy.rotation.set(f.rx||0,f.ry||0,f.rz||0);dummy.scale.set(f.sx||f.s||1,f.sy||f.s||1,f.sz||f.s||1);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);if(f.c)im.setColorAt(i,new THREE.Color(f.c))});
 if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=shadow!==false;im.receiveShadow=true;parent.add(im);return im}
const WHITE=M('#ffffff'),WHITE_F=M('#ffffff',{flatShading:true});
const G={ico:new THREE.IcosahedronGeometry(1,0),dod:new THREE.DodecahedronGeometry(1,0),sph5:new THREE.SphereGeometry(1,5,4),sph6:new THREE.SphereGeometry(1,6,4),sph8:new THREE.SphereGeometry(1,8,6),cyl5:new THREE.CylinderGeometry(1,1,1,5),cone3:new THREE.ConeGeometry(1,1,3),cone4:new THREE.ConeGeometry(1,1,4),cone5:new THREE.ConeGeometry(1,1,5)};
// ต้นไม้แต่ละชนิด วาดในพิกัดของแปลง (ผิวดินสูงราว .26)
const PLANT={
 anchan(g,fl,w){const lv=[],f=[],ce=[];for(let i=0;i<240;i++){const x=R(-w/2+.2,w/2-.2),s=rnd()<.5?-1:1,y=R(.3,2.25),z=s*(.4-y*.08)+R(-.12,.12);lv.push({x,y,z,s:R(.12,.2),ry:R(0,6),rx:R(0,3),c:`hsl(${R(95,120)},${R(45,60)}%,${R(28,40)}%)`});
   if(rnd()<.32){const fz=z+s*.1;f.push({x:x+R(-.08,.08),y,z:fz,s:R(.09,.13),sz:.5,ry:R(0,6),c:rnd()<.85?`hsl(${R(232,250)},${R(70,85)}%,${R(42,55)}%)`:'#f4f0ff'});ce.push({x:f[f.length-1].x,y,z:fz+s*.04,s:.035,c:'#fff3a8'})}}
  inst(g,G.ico,WHITE_F,lv);inst(fl,G.dod,M('#ffffff',{roughness:.5,emissive:'#1a1060',emissiveIntensity:.25}),f);inst(fl,G.sph5,WHITE,ce,false)},
 fa(g,fl,w,d){const st=[],lf=[],f=[];const nx=Math.max(4,Math.round(w/.55));for(let i=0;i<nx;i++)for(let j=0;j<3;j++){const x=-w/2+.35+i*(w-.7)/(nx-1)+R(-.05,.05),z=-d/2+.35+j*(d-.7)/2+R(-.05,.05),h=R(.6,.85);
   st.push({x,y:.25+h/2,z,sx:.03,sy:h,sz:.03,c:'#4a6a28'});for(let k=0;k<7;k++){const an=k*2.4;lf.push({x:x+Math.cos(an)*.09,y:.35+k/7*h,z:z+Math.sin(an)*.09,sx:.05,sy:.2,sz:.022,ry:-an,rz:1.1,c:`hsl(${R(100,115)},${R(45,55)}%,${R(22,30)}%)`})}
   for(let k=0;k<3;k++)f.push({x:x+R(-.08,.08),y:.3+h+R(-.05,.05),z:z+R(-.08,.08),s:.035,c:rnd()<.5?'#ffffff':'#e8b8f0'})}
  inst(g,G.cyl5,WHITE,st);inst(g,G.sph6,WHITE,lf);inst(fl,G.sph5,WHITE,f,false)},
 kamin(g,fl,w,d){const lf=[],f=[];const nx=Math.max(3,Math.round(w/.8));for(let i=0;i<nx;i++)for(let j=0;j<2;j++){const x=-w/2+.4+i*(w-.8)/(nx-1),z=-d/2+.45+j*(d-.9);for(let k=0;k<5;k++){const an=k*1.25+R(0,.4);lf.push({x:x+Math.cos(an)*.22,y:.75,z:z+Math.sin(an)*.22,sx:.11,sy:.55,sz:.03,ry:-an,rz:.55,c:`hsl(${R(95,110)},${R(50,62)}%,${R(32,40)}%)`})}
   if(rnd()<.6)f.push({x,y:.62,z,sx:.08,sy:.2,sz:.08,c:'#f6efe0'})}
  inst(g,G.sph8,WHITE,lf);inst(fl,G.sph6,WHITE,f)},
 takrai(g,fl,w){const lf=[];const n=Math.max(3,Math.round(w/1.1));for(let c=0;c<n;c++){const cx=-w/2+.5+c*(w-1)/(n-1);for(let i=0;i<30;i++){const an=R(0,6.28);lf.push({x:cx+Math.cos(an)*.08,y:.75,z:Math.sin(an)*.08,sx:.035,sy:1+R(-.2,.25),sz:.035,ry:an,rz:R(.15,.6),c:`hsl(${R(75,92)},${R(45,60)}%,${R(36,48)}%)`})}}
  inst(g,G.cone4,WHITE,lf);const f=[];for(let c=0;c<n;c++){const cx=-w/2+.5+c*(w-1)/(n-1);f.push({x:cx,y:.32,z:0,sx:.13,sy:.12,sz:.13,c:'#d8c8a0'})}inst(fl,G.cyl5,WHITE,f)},
 aloe(g,fl,w){const lf=[],f=[];const n=Math.max(2,Math.round(w/1.1));for(let c=0;c<n;c++){const cx=-w/2+.55+c*(w-1.1)/(n-1);for(let k=0;k<10;k++){const an=k*.63;lf.push({x:cx,y:.62,z:0,sx:.08,sy:.7,sz:.04,ry:an,rz:.3+(k%3)*.14,c:`hsl(${R(140,152)},${R(28,36)}%,${R(42,50)}%)`})}
   f.push({x:cx+.05,y:1.1,z:0,sx:.02,sy:.8,sz:.02,c:'#6a8a4a'});for(let k=0;k<6;k++)f.push({x:cx+.05+R(-.05,.05),y:1.25+k*.06,z:R(-.05,.05),sx:.04,sy:.1,sz:.04,c:'#ffb63a'})}
  inst(g,G.cone5,WHITE,lf);inst(fl,G.cyl5,WHITE,f,false)},
 buabok(g,fl,w,d){const lf=[],f=[];for(let i=0;i<70;i++){const x=R(-w/2+.15,w/2-.15),z=R(-d/2+.15,d/2-.15);lf.push({x,y:.36+R(0,.08),z,sx:.13,sy:.03,sz:.13,c:`hsl(${R(100,118)},${R(50,62)}%,${R(34,44)}%)`});if(rnd()<.2)f.push({x,y:.42,z,s:.03,c:'#e88ab0'})}
  inst(g,G.sph8,WHITE,lf);inst(fl,G.sph5,WHITE,f,false)},
 plai(g,fl,w,d){PLANT._ginger(g,fl,w,d,1.25)},
 khing(g,fl,w,d){PLANT._ginger(g,fl,w,d,.85)},
 _ginger(g,fl,w,d,h){const st=[],lf=[],f=[];const nx=Math.max(3,Math.round(w/.7));for(let i=0;i<nx;i++)for(let j=0;j<2;j++){const x=-w/2+.35+i*(w-.7)/(nx-1),z=-d/2+.45+j*(d-.9);st.push({x,y:.25+h/2,z,sx:.03,sy:h,sz:.03,c:'#5a7a2a'});
   for(let k=0;k<6;k++){const s=k%2?1:-1;lf.push({x:x+s*.12,y:.45+k/6*h,z,sx:.18,sy:.04,sz:.05,rz:s*.35,c:`hsl(${R(95,112)},${R(48,58)}%,${R(30,40)}%)`})}
   f.push({x,y:.3,z,sx:.12,sy:.08,sz:.1,c:'#e2c27a'})}
  inst(g,G.cyl5,WHITE,st);inst(g,G.sph6,WHITE,lf);inst(fl,G.sph6,WHITE,f,false)}};
const soilDry=new THREE.Color('#6b4a2c'),soilWet=new THREE.Color('#3a2414');
const plotObjs={};
PLOTS.forEach(p=>{const g=new THREE.Group();g.position.set(p.x,H(p.x,p.z),p.z);g.rotation.y=p.ry;scene.add(g);
 const soil=new THREE.MeshStandardMaterial({color:soilDry.clone(),roughness:1});
 g.add(mesh(new THREE.BoxGeometry(p.w,.32,p.d),soil,0,.1,0));
 for(const s of[-1,1]){g.add(mesh(new THREE.BoxGeometry(p.w+.2,.36,.12),M('#a06a3a'),0,.12,s*(p.d/2+.04)));g.add(mesh(new THREE.BoxGeometry(.12,.36,p.d),M('#a06a3a'),s*(p.w/2+.04),.12,0))}
 if(p.fixed==='anchan'){const bam=new THREE.MeshStandardMaterial({map:bambooTex,roughness:.7});
   for(let i=0;i<5;i++){const x=-p.w/2+.3+i*(p.w-.6)/4;for(const s of[-1,1]){const q=mesh(new THREE.CylinderGeometry(.05,.05,2.3,6),bam,x,1.1,s*.4);q.rotation.x=-s*.18;g.add(q)}}
   const top=mesh(new THREE.CylinderGeometry(.05,.05,p.w,6),bam,0,2.2,0);top.rotation.z=Math.PI/2;g.add(top)}
 const dead=new THREE.Group();g.add(dead);
 {const l=[];for(let i=0;i<Math.round(p.w*12);i++)l.push({x:R(-p.w/2+.15,p.w/2-.15),y:.38,z:R(-p.d/2+.15,p.d/2-.15),sx:.03,sy:R(.25,.6),sz:.03,rz:R(-.6,.6),rx:R(-.6,.6),c:`hsl(${R(25,40)},${R(12,26)}%,${R(30,42)}%)`});inst(dead,G.cone3,WHITE,l)}
 g.traverse(o=>o.userData.plot=p.id);
 plotObjs[p.id]={p,g,dead,soil,plant:null,fl:null,herb:null,sc:0,wet:0};
});
function plotState(id){const p=plotObjs[id].p;if(p.ch>playCh())return 'locked';const s=S.plots[id];if(!s)return 'empty';
 if(s.stage>=2)return 'ripe';if(s.growEnd){if(now()>=s.growEnd){s.stage++;s.growEnd=0;if(s.stage>=2)s.ever=1;save();return plotState(id)}return 'grow'}return 'thirsty'}
function plotProgress(id){const s=S.plots[id];if(!s||!s.growEnd)return 0;const tot=(s.stage===0?GROW.t1:GROW.t2)*1000;return Math.max(0,Math.min(1,1-(s.growEnd-now())/tot))}
function syncPlot(id,dt){const o=plotObjs[id],s=S.plots[id],st=plotState(id);
 const herb=s?s.herb:null;
 if(herb!==o.herb){if(o.plant){o.g.remove(o.plant)}o.plant=null;o.fl=null;o.herb=herb;
   if(herb){const pg=new THREE.Group(),fl=new THREE.Group();pg.add(fl);(PLANT[herb]||PLANT.fa)(pg,fl,o.p.w,o.p.d);pg.traverse(x=>x.userData.plot=id);o.g.add(pg);o.plant=pg;o.fl=fl;o.sc=.05;pg.scale.setScalar(.05)}}
 o.dead.visible=!herb;
 if(o.plant){let tgt=s.stage===0?.3:s.stage===1?.62:1;if(st==='grow')tgt+=plotProgress(id)*(s.stage===0?.32:.38);o.sc=lerp(o.sc,tgt,Math.min(1,dt*3));o.plant.scale.set(o.sc,o.sc,o.sc);o.fl.visible=st==='ripe'}
 o.wet=lerp(o.wet,st==='grow'?1:0,Math.min(1,dt*2));o.soil.color.copy(soilDry).lerp(soilWet,o.wet);
 return st}

/* ---------------- หมอกเทา ---------------- */
const fogs={};
function fogCluster(key,x,z,r,n,yb){const arr=[];for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:'#a9a8b6',transparent:true,opacity:0,depthWrite:false}));
  const a=R(0,6.28),rr=Math.sqrt(rnd())*r,px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr;s.position.set(px,(yb!=null?yb:H(px,pz))+R(.5,2.2),pz);const sc=R(3.2,6);s.scale.set(sc,sc*.62,1);s.renderOrder=5;scene.add(s);arr.push({s,base:R(.32,.55),ph:R(0,6),x0:px,y0:s.position.y})}
 fogs[key]={arr,cur:1,target:1}}
PLOTS.forEach(p=>fogCluster(p.id,p.x,p.z,Math.max(p.w,p.d)*.55,p.id==='A'?7:5));
fogCluster('house',10.5,-7.5,4.5,12);fogCluster('wheel',4,6.1,2.4,6,WL);fogCluster('pond',POND.x,POND.z,3,9,WL);
fogCluster('forest',-15.5,13.5,4.5,12);fogCluster('forest2',16.5,-14,4.5,12);fogCluster('fall',-9,-9,4,8);
{const arr=[];for(let i=0;i<26;i++){const a=i/26*6.28;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:'#b3b2c0',transparent:true,opacity:0,depthWrite:false}));const r=R(19,24);s.position.set(Math.cos(a)*r,R(-2,3),Math.sin(a)*r);const sc=R(9,14);s.scale.set(sc,sc*.5,1);scene.add(s);arr.push({s,base:R(.35,.55),ph:R(0,6),x0:s.position.x,y0:s.position.y})}fogs.edge={arr,cur:1,target:1}}
function fogTargets(){PLOTS.forEach(p=>{const st=plotState(p.id),s=S.plots[p.id];fogs[p.id].target=st==='locked'?1:!s?.55:s.ever?0:.25});
 fogs.house.target=S.restored.house?0:1;fogs.wheel.target=S.restored.wheel?0:1;fogs.pond.target=S.restored.pond?0:1;fogs.fall.target=S.restored.wheel?.15:.8;
 fogs.forest.target=fogs.forest2.target=S.restored.grove?0:1;fogs.edge.target=S.restored.grove?0:1-bloom()*.75}

/* ---------------- ความสดใสของเกาะ ---------------- */
function bloom(){let sc=0,mx=0;const cm=Math.max(2,playCh());PLOTS.filter(p=>p.ch<=cm).forEach(p=>{mx+=1;const s=S.plots[p.id];if(s)sc+=s.ever?1:.35});
 const pts=Object.keys(PATIENTS).filter(k=>PATIENTS[k].ch<=Math.min(cm,4));mx+=pts.length*.5;sc+=pts.filter(k=>S.healed[k]).length*.5;
 mx+=5+(cm>=3?3:0)+(cm>=4?4:0);sc+=(S.restored.house?2:0)+(S.restored.wheel?3:0)+(S.restored.pond?3:0)+(S.restored.grove?4:0);return Math.min(1,sc/mx)}
let bloomShown=-1;
function applyBloom(){const b=bloom();if(Math.abs(b-bloomShown)<.001)return;bloomShown=b;
 $('#world').style.filter=`saturate(${(.34+.66*b).toFixed(3)}) brightness(${(.94+.06*b).toFixed(3)})`;
 $('#haze').style.opacity=((1-b)*.55).toFixed(3);$('#rays').style.opacity=(TIMES[timeI].rays*(.15+.85*b)).toFixed(3)}

/* ---------------- สถานที่สำคัญ (สีซีดจนกว่าจะฟื้น) ---------------- */
const satU={house:{value:0},wheel:{value:0},pond:{value:0}};
function desat(root,u){root.traverse(o=>{if(!o.isMesh||o.userData.isOl)return;const m=o.material;if(!(m.isMeshStandardMaterial||m.isMeshToonMaterial))return;const c=m.clone();
  c.onBeforeCompile=sh=>{sh.uniforms.uSat=u;sh.fragmentShader='uniform float uSat;\n'+sh.fragmentShader.replace('#include <dithering_fragment>','float lumS=dot(gl_FragColor.rgb,vec3(.299,.587,.114));gl_FragColor.rgb=mix(vec3(lumS)*vec3(.9,.92,1.)*.8,gl_FragColor.rgb,uSat);\n#include <dithering_fragment>')};
  c.customProgramCacheKey=()=>'desat';o.material=c})}
desat(WORLD.house,satU.house);desat(WORLD.wheelBase,satU.wheel);
const pondU=WORLD.pond.material.uniforms;const pondCol={d0:new THREE.Color('#4f5a60'),s0:new THREE.Color('#8a9298')};
pondU.deep={value:pondCol.d0.clone()};pondU.shallow={value:pondCol.s0.clone()};
const LM_POS={house:new THREE.Vector3(10.5,H(10.5,-7.5)+6.2,-7.5),wheel:new THREE.Vector3(4,WL+3,6.1),pond:new THREE.Vector3(POND.x,1.6,POND.z)};
let wheelSpd=0;
// รุ้งกินน้ำที่น้ำตก (ปรากฏเมื่อฟื้นกังหันน้ำ)
const rainbow=new THREE.Group();{['#ff5a5a','#ffa84a','#ffe45a','#6ad46a','#5aa8ff','#8a6aff'].forEach((c,i)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(6.4-i*.28,.15,6,56,Math.PI),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,depthWrite:false,fog:false}));rainbow.add(t)});
 rainbow.position.set(-6.2,WL-.6,-6.4);rainbow.rotation.y=Math.PI/2-AZ0;scene.add(rainbow)}
let rainbowA=0;
// บึงบัว: ดอกบัวค่อย ๆ บาน + หิ่งห้อย
let lotusK=0;const POND_C=new THREE.Vector3(POND.x,WL,POND.z);
const flies=[];for(let i=0;i<34;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:i%3?'#d8ff7a':'#fff6a0',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.setScalar(.32);s.visible=false;scene.add(s);
 const a=R(0,6.28),r=R(.5,POND.r+2.2);flies.push({s,x:POND.x+Math.cos(a)*r,z:POND.z+Math.sin(a)*r,y:R(.4,2.2),ph:R(0,6),sp:R(.4,1)})}
let fliesA=0;

/* ---------------- ตัวละคร ---------------- */
const people=[];
function person(o,x,z){const r=chibi(o);r.x=x;r.z=z;r.g.position.set(x,H(x,z),z);r.ph=R(0,6);r.walk=0;r.face=o.face||0;r.speed=o.speed||1.6;r.id=o.id;r.name=o.name;people.push(r);return r}
const anchan=person({id:'anchan_girl',name:'อัญชัน',cloth:'#fbf8ff',cloth2:'#c9b3f5',dress:true,hair:'#a88ae8',eye:'#6a49c4',sash:'#6a49c4',shoe:'#b79be6',tails:true,flower:true,skin:'#ffe2cf',scale:1.25,speed:2.6,
  prop:(rig)=>{const st=new THREE.Group();st.position.set(0,-.24,.05);rig.arms[1].add(st);st.add(mesh(new THREE.CylinderGeometry(.018,.024,.95,6),T('#8a5a3a'),0,.25,0));
    for(let i=0;i<5;i++){const p=mesh(new THREE.SphereGeometry(.05,8,6),T('#3f3fd0'),Math.cos(i*1.257)*.055,.74+Math.sin(i*1.257)*.055,0,false);p.scale.set(1,1,.4);st.add(p)}
    const orb=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:'#c9ff9a',transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));orb.position.y=.74;orb.scale.setScalar(.5);st.add(orb);rig.orb=orb;rig.staff=st;
    const can=new THREE.Group();can.position.set(0,-.27,.1);rig.arms[0].add(can);can.add(mesh(new THREE.CylinderGeometry(.1,.11,.17,12),T('#7ab0e0'),0,0,0));const sp=mesh(new THREE.CylinderGeometry(.014,.022,.24,6),T('#7ab0e0'),0,.04,.14);sp.rotation.x=1.05;can.add(sp);can.visible=false;rig.can=can;rig.spout=sp;
    // ร่มใบบัวสำหรับฉากเปิด
    const um=new THREE.Group();um.position.set(0,.2,0);rig.arms[1].add(um);const leaf=mesh(new THREE.SphereGeometry(.75,18,8,0,Math.PI*2,0,Math.PI*.32),T('#5fae46',{side:THREE.DoubleSide}),0,.95,0);um.add(leaf);um.add(mesh(new THREE.CylinderGeometry(.02,.02,.9,6),T('#4a8a32'),0,.45,0));um.visible=false;rig.umbrella=um}},7.2,-2.2);
const grandpa=person({id:'grandpa',name:'ตาหมอยา',cloth:'#e8e2d0',cloth2:'#7a3a2a',hair:'#d8d8d8',beard:true,sash:'#7a3a2a',scale:1.1,speed:1.1,
  prop:(rig)=>{const p=new THREE.Group();p.position.set(-.19,0,.2);rig.body.add(p);const pest=mesh(new THREE.CylinderGeometry(.04,.06,.55,8),T('#a68b6a'),0,.55,.08);p.add(pest);rig.pestle=pest;pest.visible=false}},5.0,-3.4);
const farmer=person({id:'farmer',name:'ลุงสวน',cloth:'#3d5a8a',cloth2:'#2c2c38',ngob:true,sash:'#c0392b',scale:1.15},1.6,10.6);farmer.face=-Math.PI/4-.6;
const grandma=person({id:'grandma',name:'ยายแก้ว',cloth:'#7a4a8a',cloth2:'#3a2a3a',hair:'#bdbdbd',bun:true,sash:'#e0b040',dress:true,scale:1.08},YARD.x-.9,YARD.z+2.45);grandma.face=Math.PI;
const kid=person({id:'kid',name:'น้องต้นกล้า',cloth:'#e8743a',cloth2:'#3a5a8a',hair:'#1e120c',scale:.92,headband:'#ffd23a',speed:2.2},7.6,3.2);
kid.route=[[7.6,3.2],[9.2,5.6],[8.6,1.2],[6.4,1.8]];kid.ri=1;kid.wait=0;
const riceF=person({id:'ricefarmer',name:'ป้านา',cloth:'#5a7a3a',cloth2:'#3a2a1a',ngob:true,sash:'#e8743a',scale:1.1},13.2,2.4);riceF.face=Math.PI*.75;
const fisher=person({id:'fisher',name:'ลุงเบ็ด',cloth:'#a8423a',cloth2:'#2c3a5a',ngob:true,scale:1.08,prop:(rig)=>{const rod=mesh(new THREE.CylinderGeometry(.01,.014,1.6,4),T('#6a4a2a'),0,.5,.5);rod.rotation.x=1.05;rig.arms[1].add(rod);rig.rod=rod}},BRIDGE.x+.1,BRIDGE.z-.05);
fisher.fixedY=.95;fisher.face=Math.PI*.25+.3;
const dao=person({id:'dao',name:'พี่ดาว',cloth:'#f29ab8',cloth2:'#ffd6e4',dress:true,hair:'#3a2418',long:true,sash:'#ffffff',scale:1.12,prop:(rig)=>{rig.body.add(mesh(new THREE.SphereGeometry(.17,12,10),T('#f29ab8'),0,.42,.09))}},12.4,-5.2);dao.face=Math.PI*.9;
const NPC={grandpa,farmer,grandma,kid,ricefarmer:riceF,fisher,dao};

// สะพาน: หาปลายสะพานทั้งสองฝั่ง
const BR=(()=>{const a=RIVER[10],b=RIVER[11];const rot=-Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2;const ux=Math.cos(rot),uz=-Math.sin(rot);return {x:BRIDGE.x,z:BRIDGE.z,ux,uz,e:[[BRIDGE.x+ux*2.75,BRIDGE.z+uz*2.75],[BRIDGE.x-ux*2.75,BRIDGE.z-uz*2.75]]}})();
function bridgeAlong(x,z){const dx=x-BR.x,dz=z-BR.z;return {al:dx*BR.ux+dz*BR.uz,pp:Math.abs(-dx*BR.uz+dz*BR.ux)}}
function onBridge(x,z){const b=bridgeAlong(x,z);return Math.abs(b.al)<2.9&&b.pp<.8}
function side(x,z){let best=1e9,sg=1;for(let i=4;i<RIVER.length-1;i++){const a=RIVER[i],b=RIVER[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz;let t=((x-a[0])*dx+(z-a[1])*dz)/L;t=Math.max(0,Math.min(1,t));const d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(d<best){best=d;sg=Math.sign(dx*(z-a[1])-dz*(x-a[0]))||1}}return sg}
function inRect(x,z,r,pad){const dx=x-r.x,dz=z-r.z,c=Math.cos(r.ry),s=Math.sin(r.ry);const lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<r.hw+(pad||0)&&Math.abs(lz)<r.hd+(pad||0)}
function blocked(x,z){if(Math.abs(x)>SIZE-.7||Math.abs(z)>SIZE-.7)return true;if(onBridge(x,z))return false;if(nearWater(x,z,-.5))return true;if(H(x,z)>1.35)return true;
 if(solidAreas.some(a=>Math.hypot(x-a[0],z-a[1])<a[2]))return true;return solidRects.some(r=>inRect(x,z,r))}
function groundY(p){if(p.fixedY!=null)return p.fixedY;let y=H(p.x,p.z);if(onBridge(p.x,p.z)){const b=bridgeAlong(p.x,p.z);const t=Math.min(1,Math.abs(b.al)/1.95);y=Math.max(y,.42+.35*(1-t*t))}return y}

/* เดินไปยังจุดหมาย (ข้ามลำธารผ่านสะพานอัตโนมัติ) */
function goTo(p,x,z,cb){const wps=[];if(!onBridge(p.x,p.z)&&!onBridge(x,z)&&side(p.x,p.z)!==side(x,z)){const e=BR.e.slice().sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z));wps.push(e[0],e[1])}
 wps.push([x,z]);p.wps=wps;p.cb=cb||null;p.stuck=0;p.lastD=1e9;p.wait=0}
function approach(cands,from){let best=null,bd=1e9;for(const c of cands){if(blocked(c[0],c[1]))continue;let d=Math.hypot(c[0]-from.x,c[1]-from.z);if(side(c[0],c[1])!==side(from.x,from.z))d+=14;if(d<bd){bd=d;best=c}}return best}
function plotCands(p){const c=Math.cos(p.ry),s=Math.sin(p.ry);const W=(lx,lz)=>[p.x+lx*c+lz*s,p.z-lx*s+lz*c];const out=[];for(const sg of[-1,1]){for(const f of[0,-.3,.3])out.push(W(p.w*f,sg*(p.d/2+.55)));out.push(W(sg*(p.w/2+.55),0))}return out}
const ring=(x,z,r,n)=>Array.from({length:n||10},(_,i)=>[x+Math.cos(i/(n||10)*6.28)*r,z+Math.sin(i/(n||10)*6.28)*r]);
function walkThen(cands,lookAt,cb){let t=approach(cands,anchan);for(const r of[1.5,2.5,3.5,4.5,5.5,6.5]){if(t)break;t=approach(ring(lookAt[0],lookAt[1],r,18),anchan)}if(!t){say('ไปตรงนั้นไม่ได้ค่ะ');return}
 goTo(anchan,t[0],t[1],()=>{anchan.face=Math.atan2(lookAt[0]-anchan.x,lookAt[1]-anchan.z);cb&&cb()});setMarker(t[0],t[1])}

/* ---------------- อนุภาค ---------------- */
const parts=[],pool=[];
function spark(x,y,z,o){let s=pool.pop();if(!s){s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.renderOrder=8;scene.add(s)}
 s.visible=true;s.material.color.set(o.c||'#ffe08a');s.material.opacity=1;s.position.set(x,y,z);s.scale.setScalar(o.size||.3);parts.push({s,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,g:o.g||0,life:o.life||1,t:0,size:o.size||.3,sw:o.sw||0,ph:R(0,6)})}
function burst(x,y,z,n,c,sp,up){for(let i=0;i<n;i++){const a=R(0,6.28),v=R(.4,1)*(sp||2.5);spark(x,y,z,{vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:R(.5,1.2)*(up||3),g:3,c:Array.isArray(c)?c[i%c.length]:c,life:R(.7,1.3),size:R(.2,.4)})}}
function stepParts(dt,t){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>=p.life){p.s.visible=false;pool.push(p.s);parts.splice(i,1);continue}
  p.vy-=p.g*dt;p.s.position.x+=(p.vx+Math.sin(t*3+p.ph)*p.sw)*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;const k=p.t/p.life;p.s.material.opacity=k<.15?k/.15:1-(k-.15)/.85;p.s.scale.setScalar(p.size*(1-.4*k))}}
// โคมลอย
const lanterns=[];
const lanternMat=new THREE.MeshStandardMaterial({color:'#ffcf7a',emissive:'#ff8a20',emissiveIntensity:1.6,roughness:.6});
function releaseLanterns(n){for(let i=0;i<n;i++){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.22,.16,.42,10),lanternMat,0,0,0,false));const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:'#ffb050',transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));gl.scale.setScalar(1.5);g.add(gl);
  const x=R(-14,14),z=R(-14,14);g.position.set(x,H(x,z)+.4,z);scene.add(g);lanterns.push({g,gl,vy:R(.9,1.6),ph:R(0,6),t:-i*.25,x0:x,z0:z})}}
function stepLanterns(dt,t){for(let i=lanterns.length-1;i>=0;i--){const l=lanterns[i];l.t+=dt;if(l.t<0){l.g.visible=false;continue}l.g.visible=true;l.g.position.y+=l.vy*dt;l.g.position.x=l.x0+Math.sin(t*.6+l.ph)*.8;l.g.position.z=l.z0+Math.cos(t*.5+l.ph)*.6+l.t*.25;
  l.gl.material.opacity=.7*(1-Math.max(0,(l.t-9)/4));if(l.t>13){scene.remove(l.g);lanterns.splice(i,1)}}}

/* ---------------- เสียง ---------------- */
let actx=null,master=null,sndOn=false;
function startSound(){if(actx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;actx=new AC();master=actx.createGain();master.gain.value=0;master.connect(actx.destination);
 const len=actx.sampleRate*3,buf=actx.createBuffer(1,len,actx.sampleRate),d=buf.getChannelData(0);let l=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=l*3.5}
 const src=actx.createBufferSource();src.buffer=buf;src.loop=true;const lp=actx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;const wg=actx.createGain();wg.gain.value=.4;src.connect(lp).connect(wg).connect(master);src.start();
 const bird=()=>{if(!actx)return;const b=bloom();if(rnd()<.25+b*.75){const t=actx.currentTime;const o=actx.createOscillator(),g=actx.createGain();o.type='sine';const f=R(2200,3600);const n=Math.floor(R(2,5));
   g.gain.setValueAtTime(0,t);for(let i=0;i<n;i++){const s=t+i*.16;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(f*R(1.2,1.6),s+.08);g.gain.linearRampToValueAtTime(.05,s+.02);g.gain.linearRampToValueAtTime(0,s+.12)}
   o.connect(g).connect(master);o.start(t);o.stop(t+n*.16+.1)}setTimeout(bird,R(2500,7000))};setTimeout(bird,1500);
 const notes=[392,440,523.25,587.33,659.25,784,880];const pluck=()=>{if(!actx)return;const t=actx.currentTime;const b=bloom();for(let k=0;k<(rnd()<.2+b*.4?2:1);k++){const o=actx.createOscillator(),g=actx.createGain();o.type='triangle';o.frequency.value=notes[Math.floor(R(0,notes.length))]*(rnd()<.3+(1-b)*.4?.5:1);
   g.gain.setValueAtTime(0,t+k*.22);g.gain.linearRampToValueAtTime(.06,t+k*.22+.01);g.gain.exponentialRampToValueAtTime(.0005,t+k*.22+1.8);o.connect(g).connect(master);o.start(t+k*.22);o.stop(t+k*.22+2)}setTimeout(pluck,R(1100,3200)-b*600)};setTimeout(pluck,800)}
function tone(f,d,type,vol,when,slide){if(!actx||!sndOn)return;const t=actx.currentTime+(when||0);const o=actx.createOscillator(),g=actx.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.15,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.05)}
function noiseHit(d,freq,vol,when){if(!actx||!sndOn)return;const t=actx.currentTime+(when||0);const len=Math.ceil(actx.sampleRate*d),b=actx.createBuffer(1,len,actx.sampleRate),c=b.getChannelData(0);for(let i=0;i<len;i++)c[i]=(Math.random()*2-1)*(1-i/len);
 const s=actx.createBufferSource();s.buffer=b;const f=actx.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;const g=actx.createGain();g.gain.value=vol;s.connect(f).connect(g).connect(master);s.start(t)}
const PENTA=[523.25,587.33,659.25,784,880,1046.5,1174.7,1318.5,1568];
const SFX={pop(){tone(520,.14,'sine',.2,0,780)},water(){noiseHit(.9,2400,.35);noiseHit(.6,1200,.2,.2)},
 harvest(){[0,2,4,5].forEach((n,i)=>tone(PENTA[n],.4,'triangle',.13,i*.07))},light(){tone(1568,.3,'sine',.1);tone(2093,.35,'sine',.07,.08)},
 thud(){tone(140,.2,'sine',.45,0,60);noiseHit(.08,600,.3)},wrong(){tone(330,.22,'triangle',.14);tone(262,.3,'triangle',.14,.13)},
 ok(){[0,2,4,7].forEach((n,i)=>tone(PENTA[n],.5,'triangle',.12,i*.09))},
 swell(){for(let i=0;i<9;i++)tone(PENTA[i],1.2,'sine',.09,i*.16);tone(130.8,3,'triangle',.12,0);tone(196,3,'triangle',.08,.3)},
 fanfare(){[[0,0],[2,.15],[4,.3],[7,.45],[4,.75],[7,.9]].forEach(([n,w])=>tone(PENTA[Math.min(8,n)],.6,'triangle',.14,w));tone(261.6,2,'sine',.1,.45);tone(392,2,'sine',.08,.45)},
 whoosh(){noiseHit(1.2,800,.25)}};
function setSound(on){sndOn=on;if(on){startSound();actx&&actx.resume();master&&master.gain.setTargetAtTime(.8,actx.currentTime,.4)}else if(master)master.gain.setTargetAtTime(0,actx.currentTime,.2);$('#sndW').setAttribute('opacity',on?1:.25);S.flags.mute=!on;save()}
$('#sndBtn').onclick=()=>setSound(!sndOn);

/* ---------------- กล้อง ---------------- */
const CAM0={az:AZ0,el:.6,zoom:1,tx:0,ty:1,tz:1.5};
let camTw=null;
function camTo(o,dur){camTw={f:{az:CAM.az,el:CAM.el,zoom:CAM.zoom,tx:CAM.target.x,ty:CAM.target.y,tz:CAM.target.z},t:Object.assign({az:CAM.az,el:CAM.el,zoom:CAM.zoom,tx:CAM.target.x,ty:CAM.target.y,tz:CAM.target.z},o),d:dur||1.5,k:0}}
function stepCam(dt){if(camTw){camTw.k=Math.min(1,camTw.k+dt/camTw.d);const e=camTw.k<.5?4*camTw.k**3:1-(-2*camTw.k+2)**3/2;const f=camTw.f,t=camTw.t;
   CAM.az=lerp(f.az,t.az,e);CAM.el=lerp(f.el,t.el,e);CAM.zoom=lerp(f.zoom,t.zoom,e);CAM.target.set(lerp(f.tx,t.tx,e),lerp(f.ty,t.ty,e),lerp(f.tz,t.tz,e));placeCam();if(camTw.k>=1)camTw=null;return}
 if(cine||drag)return;const tgt=CAM.zoom>1.15?[anchan.x,1,anchan.z]:[CAM0.tx,CAM0.ty,CAM0.tz];const k=Math.min(1,dt*1.5);const dx=tgt[0]-CAM.target.x,dz=tgt[2]-CAM.target.z;if(Math.abs(dx)+Math.abs(dz)>.01){CAM.target.x+=dx*k;CAM.target.z+=dz*k;CAM.target.y+=(tgt[1]-CAM.target.y)*k;placeCam()}}
const camHome=d=>camTo({az:CAM.az,el:.6,zoom:1,tx:CAM0.tx,ty:CAM0.ty,tz:CAM0.tz},d||1.6);

/* ---------------- UI ---------------- */
let cine=false;
const modalOn=()=>$('#modal').classList.contains('on');
const busy=()=>cine||!$('#dlg').classList.contains('hide')||modalOn()||!$('#brew').classList.contains('hide')||!titleDone;
let toastT=0;function toast(t,sec){const e=$('#toast');e.innerHTML=t;e.classList.add('on');toastT=sec||2.6}
let bubbleT=0,bubbleObj=null;
function bubble(who,text,obj){const b=$('#bubble');b.innerHTML=(who?`<span class="who">${who}</span>`:'')+`<b>${text}</b>`;b.classList.add('on');bubbleT=3.2;bubbleObj=obj}
function say(t){bubble('อัญชัน',t,anchan)}
const tmpV=new THREE.Vector3();
function toScreen(v){tmpV.copy(v).project(camera);return [(tmpV.x*.5+.5)*innerWidth,(-tmpV.y*.5+.5)*innerHeight,tmpV.z]}
function headPos(p){return new THREE.Vector3(p.x,p.g.position.y+(p.o.scale||1)*1.35,p.z)}
// ป้ายลอย
const marks=[];
function mkMark(fn){const el=document.createElement('div');el.className='mk';el.style.display='none';$('#marks').appendChild(el);const m={el,fn,key:null};marks.push(m);return m}
function updMarks(){for(const m of marks){const r=titleDone?m.fn():null;if(!r){if(m.key!==''){m.key='';m.el.style.display='none'}continue}
  if(r.key!==m.key){m.key=r.key;m.el.innerHTML=r.html;m.el.className='mk '+(r.cls||'');m.el.style.display=''}
  const s=toScreen(r.pos);m.el.style.transform=`translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px) translate(-50%,-100%)`}}
const ringSvg=p=>`<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="13" fill="none" stroke="#d8ecd0" stroke-width="4"/><circle cx="18" cy="18" r="13" fill="none" stroke="#5aa040" stroke-width="4" stroke-linecap="round" stroke-dasharray="81.7" stroke-dashoffset="${(81.7*(1-p)).toFixed(1)}" transform="rotate(-90 18 18)"/></svg>`;
PLOTS.forEach(p=>{const pos=new THREE.Vector3(p.x,H(p.x,p.z)+(p.fixed?2.9:1.7),p.z);mkMark(()=>{if(cine&&!showMarksInCine)return null;const st=plotState(p.id),s=S.plots[p.id];const nm=s?`<span class="nm">${herbName(s.herb)}</span>`:'';
  if(st==='locked')return p.ch===playCh()+1?{key:'lock',pos,cls:'dim',html:`<span class="ic lock">${ICON.lock}</span>`}:null;
  if(st==='empty')return {key:'seed',pos,html:`<span class="ic seed">${ICON.seed}</span>`};
  if(st==='thirsty')return {key:'w'+s.herb,pos,html:nm+`<span class="ic water">${ICON.water}</span>`};
  if(st==='grow'){const q=Math.round(plotProgress(p.id)*20)/20;return {key:'g'+q+s.herb,pos,html:nm+`<span class="ic grow">${ringSvg(q)}</span>`}}
  return {key:'r'+s.herb,pos,html:nm+`<span class="ic ripe">${ICON.ripe}</span>`}})});
Object.values(NPC).forEach(n=>mkMark(()=>{if(cine)return null;const pos=headPos(n);if(n===grandpa&&!S.restored.house)return {key:'z',pos,html:'<span class="ic zzz">z z z</span>'};
  const pt=activePatient(n.id);if(pt)return {key:'req'+pt,pos,html:`<span class="nm">${n.name}</span><span class="ic req">!</span>`};return null}));
Object.keys(LANDMARKS).forEach(k=>mkMark(()=>{if(cine)return null;const L=LANDMARKS[k];if(S.restored[k]||L.ch>playCh())return null;const ok=S.light>=L.cost;
  return {key:k+ok,pos:LM_POS[k],cls:ok?'':'dim',html:`<span class="nm">${L.name}</span><span class="ic cost">✦${L.cost} ${L.act||'ฟื้นฟู'}</span>`}}));
let showMarksInCine=false;
// แถบสมุนไพร
function renderInv(bump){const el=$('#inv');el.innerHTML=HERB_ORDER.filter(k=>S.inv[k]>0).map(k=>`<div class="chip${bump===k?' bump':''}" data-k="${k}"><span class="dot" style="background:${herbCol(k)}"></span>${herbName(k)} <b>${S.inv[k]}</b></div>`).join('')}
function renderLight(pop){$('#lightN').textContent=S.light;if(pop){const e=$('#light');e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}}
function flyTo(html,from,toEl,cb){const s=toScreen(from);const e=document.createElement('div');e.className='fly';e.innerHTML=html;e.style.transform=`translate(${s[0]}px,${s[1]}px) translate(-50%,-50%)`;$('#fx').appendChild(e);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const r=(toEl&&toEl.getBoundingClientRect())||{left:innerWidth/2,top:innerHeight-40,width:0,height:0};e.style.transform=`translate(${r.left+r.width/2}px,${r.top+r.height/2}px) translate(-50%,-50%) scale(.6)`;e.style.opacity='.2'}));
 setTimeout(()=>{e.remove();cb&&cb()},950)}
function addLight(n,from){S.light+=n;save();if(from)flyTo(`✦+${n}`,from,$('#light'),()=>{renderLight(true);SFX.light()});else renderLight(true);updTasks()}
function addHerb(k,n,from){S.inv[k]=(S.inv[k]||0)+n;save();if(from){for(let i=0;i<Math.min(n,3);i++)setTimeout(()=>flyTo(`<span class="dot" style="background:${herbCol(k)}"></span>`,from,$('#inv'),()=>renderInv(k)),i*120)}else renderInv(k)}
// รายการภารกิจ
function updTasks(){const C=CHAPTERS[S.ch];$('#chapNo').textContent=C.soon?`บทที่ ${S.ch} · เร็ว ๆ นี้`:`บทที่ ${S.ch}`;$('#chapName').textContent=C.name;let first=true;
 $('#tasks').innerHTML=C.tasks.map(([t,f])=>{const d=f(S);let cls=d?'done':first?'now':'';if(!d&&first)first=false;return `<li class="${cls}"><i>${d?'✓':''}</i><span>${typeof t==='function'?t(S):t}</span></li>`}).join('')}
$('#chap').onclick=()=>$('#tasks').classList.toggle('min');
if(innerWidth<600)$('#tasks').classList.add('min');

/* บทสนทนา */
let dlgQ=[],dlgCb=null,typeT=null,typeFull='',typeI=0;
function talk(lines,cb){dlgQ=lines.slice();dlgCb=cb||null;nextLine()}
function nextLine(){if(typeT){clearInterval(typeT);typeT=null;$('#dlgText').textContent=typeFull;return}
 if(!dlgQ.length){$('#dlg').classList.add('hide');const c=dlgCb;dlgCb=null;c&&c();return}
 const [who,text]=dlgQ.shift();if(who.startsWith('@')){$('#dlg').classList.add('hide');CUE[who.slice(1)](()=>nextLine());return}
 const d=$('#dlg');d.classList.remove('hide');d.style.animation='none';void d.offsetWidth;d.style.animation='';const w=$('#dlgWho');w.textContent=who||'เรื่องเล่า';w.className='who'+(who?'':' n');
 typeFull=text;typeI=0;$('#dlgText').textContent='';typeT=setInterval(()=>{typeI+=2;$('#dlgText').textContent=typeFull.slice(0,typeI);if(typeI>=typeFull.length){clearInterval(typeT);typeT=null}},22);
 const sp=Object.values(NPC).concat([anchan]).find(n=>n.name===who);if(sp)sp.hop=.5}
$('#dlg').onclick=nextLine;
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){if(!$('#brew').classList.contains('hide')){e.preventDefault();pound();return}if(!$('#dlg').classList.contains('hide')){e.preventDefault();nextLine()}}if(e.code==='Escape'&&modalOn()&&!modalLocked)closeModal()});
/* กล่องข้อความ */
let modalLocked=false;
function openModal(html,lock){$('#mcard').innerHTML=html;$('#modal').classList.add('on');modalLocked=!!lock}
function closeModal(){$('#modal').classList.remove('on')}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&!modalLocked)closeModal()});
function herbCard(k,extra){const h=HERBS[k];return `<h2>${h.name}</h2><p class="book"><span class="sci">${h.sci||''}</span></p>${extra||''}<p>${h.use}</p>${h.warn?`<p class="warn">ข้อควรระวัง: ${h.warn}</p>`:''}${h.fact?`<p class="fact">รู้ไหม: ${h.fact}</p>`:''}`}

/* ---------------- การกระทำในเกม ---------------- */
function act(type,d,cb){anchan.act={type,t:0,d};anchan.actCb=cb}
function onPlot(id){const o=plotObjs[id],p=o.p,st=plotState(id),s=S.plots[id];
 if(st==='locked'){toast(`หมอกเทายังหนาเกินไป แปลงนี้จะตื่นในบทที่ ${p.ch}`);return}
 const go=cb=>walkThen(plotCands(p),[p.x,p.z],cb);
 if(st==='empty'){if(p.fixed){go(()=>plant(id,p.fixed));return}
   const opts=seedList().map(k=>`<button class="opt" data-k="${k}"><span class="dot" style="background:${herbCol(k)}"></span><b>${herbName(k)}</b><small>${HERBS[k].short}</small></button>`).join('');
   openModal(`<h2>ปลูกอะไรดี?</h2><p>เลือกเมล็ดหรือหน่อพันธุ์ที่จะปลูกในแปลงนี้</p><div class="opts">${opts}</div><div class="row"><button id="mx">ยกเลิก</button></div>`);
   $('#mcard').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{closeModal();const k=b.dataset.k;go(()=>plant(id,k))});$('#mx').onclick=closeModal;return}
 if(st==='thirsty'){go(()=>water(id));return}
 if(st==='grow'){const left=Math.ceil((s.growEnd-now())/1000);bubble('',`${herbName(s.herb)} กำลังโต อีกราว ${left} วินาที`,new THREE.Vector3(p.x,H(p.x,p.z)+2,p.z));return}
 if(st==='ripe')go(()=>harvest(id))}
function plant(id,k){act('kneel',.9,()=>{S.plots[id]={herb:k,stage:0,growEnd:0};save();const p=plotObjs[id].p;SFX.pop();burst(p.x,H(p.x,p.z)+.5,p.z,18,['#9be07a','#d8ffb0'],1.6,2);updTasks();ga('sg_plant',{herb:k});
  if(!S.flags.tipWater){S.flags.tipWater=1;save();setTimeout(()=>say('ต้องรดน้ำก่อนนะ แตะที่หยดน้ำได้เลย'),600)}})}
function water(id){act('water',1.5,()=>{const s=S.plots[id];if(!s)return;s.growEnd=now()+(s.stage===0?GROW.t1:GROW.t2)*1000;save();updTasks();dailyHit('water')});SFX.water();anchan.waterPlot=id}
function harvest(id){act('kneel',.8,()=>{const s=S.plots[id],p=plotObjs[id].p;if(!s)return;const k=s.herb,first=!S.harv[k];S.harv[k]=(S.harv[k]||0)+1;s.stage=1;s.growEnd=0;s.ever=1;save();
  const from=new THREE.Vector3(p.x,H(p.x,p.z)+1,p.z);SFX.harvest();burst(p.x,H(p.x,p.z)+.8,p.z,30,['#ffe08a','#ffffff',herbCol(k)],2.2,3.5);addHerb(k,GROW.yield,from);setTimeout(()=>addLight(first?3:1,from),350);anchan.hop=.5;ga('sg_harvest',{herb:k});setTimeout(()=>dailyHit('harvest',k),700);
  if(k==='anchan'&&!S.flags.firstHarvest){S.flags.firstHarvest=1;save();setTimeout(()=>talk(STORY.firstHarvest,checkProgress),1300)}else setTimeout(checkProgress,1300);
  if(first&&k!=='anchan')setTimeout(()=>{if(!busy())openModal(herbCard(k,'<p><b>เก็บเกี่ยวครั้งแรก!</b> บันทึกลงสมุดยาแล้ว</p>')+'<div class="row"><button class="pri" id="mx">เยี่ยมเลย</button></div>');const b=$('#mx');if(b)b.onclick=closeModal},1500)})}

/* ผู้ป่วย */
function activePatient(npcId){for(const [k,p] of Object.entries(PATIENTS)){if(p.npc!==npcId||p.ch!==playCh()||S.healed[k])continue;if(p.ch===1&&!S.harv.anchan)continue;if(npcId==='grandma'&&k==='grandma1'&&!S.healed.farmer1)continue;return k}return null}
function onNPC(n){if(n===anchan){say(['วันนี้จะปลุกแปลงไหนดีนะ','หมอกเทาไปไกล ๆ เลย!','สู้ ๆ อัญชัน!'][Math.floor(R(0,3))]);anchan.hop=.5;return}
 n.hop=.5;const pk=activePatient(n.id);
 if(n===grandpa&&!S.restored.house){walkThen(ring(n.x,n.z,1,10),[n.x,n.z],()=>talk(CHAT.grandpa_sleep));return}
 if(!pk){const lines=n===grandpa&&playCh()===3&&!S.healed.rice3?CHAT.grandpa3:CHAT[n.id]||[];walkThen(ring(n.x,n.z,1,10),[n.x,n.z],()=>{n.face=Math.atan2(anchan.x-n.x,anchan.z-n.z);if(lines.length)talk([lines[Math.floor(R(0,lines.length))]])});return}
 walkThen(ring(n.x,n.z,1,10),[n.x,n.z],()=>{n.face=Math.atan2(anchan.x-n.x,anchan.z-n.z);const P=PATIENTS[pk];if(!S.flags['seen_'+pk]){S.flags['seen_'+pk]=1;save();talk(P.intro,()=>remedyPick(pk))}else remedyPick(pk)})}
function remedyPick(pk,note,pre){const P=PATIENTS[pk],qty=P.qty||1;const list=HERB_ORDER.filter(k=>k==='anchan'||seedList().includes(k));const sel=new Set(pre||[]);
 const opts=list.map(k=>{const c=S.inv[k]||0;return `<button class="opt${c<qty?' no':''}${sel.has(k)?' sel':''}" data-k="${k}"><span class="dot" style="background:${herbCol(k)}"></span><b>${herbName(k)}</b><small>มี ${c}${qty>1?` (ใช้ ${qty})`:''}</small></button>`}).join('');
 const alt=P.alt||{label:'ไม่ใช้สมุนไพร',sub:'แนะนำให้พบแพทย์'};
 openModal(`<h2>${P.title}</h2><div class="sym"><span class="pt">${P.food?'คำขอ':'อาการ'}</span><br>${P.symptom}</div>${note||''}<p><b>เลือกสมุนไพร</b> <small class="muted">แตะเลือกได้หลายชนิด ถ้าเป็นตำรับผสม</small></p><div class="opts">${opts}<button class="opt doc" data-k="doctor"><span class="dot">✚</span><b>${alt.label}</b><small>${alt.sub}</small></button></div><div class="row"><button id="mx">ไว้ทีหลัง</button><button class="pri" id="my" ${sel.size?'':'disabled'}>ปรุงยา${sel.size?` (${sel.size})`:''}</button></div>`);
 $('#mx').onclick=closeModal;
 const upd=()=>{const b=$('#my');b.disabled=!sel.size;b.textContent='ปรุงยา'+(sel.size?` (${sel.size})`:'')};
 $('#mcard').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='doctor'){chooseRemedy(pk,['doctor']);return}
   if(sel.has(k)){sel.delete(k);b.classList.remove('sel')}else{if(sel.size>=3){toast('ตำรับหนึ่งใส่ได้ไม่เกิน 3 ชนิดนะ');return}sel.add(k);b.classList.add('sel')}SFX.pop();upd()});
 $('#my').onclick=()=>{if(sel.size)chooseRemedy(pk,[...sel])}}
function chooseRemedy(pk,keys){const P=PATIENTS[pk],qty=P.qty||1,again=(html)=>{SFX.wrong();remedyPick(pk,html,keys.filter(k=>k!=='doctor'))};
 if(keys[0]==='doctor'){if(P.doctor){closeModal();SFX.ok();talk([['อัญชัน',(P.say||'')+P.doctorText],[NPC[P.npc].name,P.thanks]],()=>heal(pk,null));return}
   again(`<p class="warn">อาการนี้ดูแลเบื้องต้นด้วยสมุนไพรได้ ลองเลือกชนิดที่ตรงอาการดูนะ (ถ้าใช้แล้วไม่ดีขึ้น ค่อยแนะนำให้พบแพทย์)</p>`);return}
 const stopHit=P.doctor&&(keys.some(k=>(P.stopHerbs||[]).includes(k))||(P.stopHerbs||[]).includes('prakob')&&keys.length>1);
 if(stopHit){const sk=keys.find(k=>(P.stopHerbs||[]).includes(k));again(`<p class="warn"><b>${P.stop}</b>${sk&&HERBS[sk]&&sk==='fa'?'<br>'+HERBS[sk].warn:''}</p>`);return}
 if(P.doctor){again(`<p class="warn">ลองคิดอีกทีนะ กรณีนี้ยังไม่ควรใช้สมุนไพรที่เลือก</p>`);return}
 let key;
 if(P.recipe){const R0=RECIPES[P.recipe],need=R0.herbs;const wrong=keys.filter(k=>!need.includes(k)),miss=need.filter(k=>!keys.includes(k));
   if(wrong.length){again(`<p class="warn">${wrong.map(herbName).join(' ')} ไม่ใช่ส่วนผสมของ${R0.name}นะ</p>`);return}
   if(miss.length){again(`<p class="warn">ยังขาดส่วนผสมอีก ${miss.length} ชนิด<br>${P.hint||''}</p>`);return}
   key=P.recipe}
 else{if(keys.length>1){again(`<p class="warn">อาการนี้ใช้สมุนไพรชนิดเดียวก็พอ ไม่ต้องผสมหลายอย่าง</p>`);return}
   const k=keys[0];if(!P.need.includes(k)){const h=HERBS[k];again(`<p class="warn">${h.name}: ${h.short} ยังไม่ตรงกับ${P.food?'คำขอ':'อาการ'}นี้นะ ลองใหม่อีกครั้ง</p>`);return}key=k}
 const use=P.recipe?RECIPES[P.recipe].herbs:[key];const lack=use.find(k=>(S.inv[k]||0)<qty);
 if(lack){again(`<p class="warn">ต้องมี${herbName(lack)}อย่างน้อย ${qty} ไปปลูกและเก็บเกี่ยวก่อนนะ</p>`);return}
 closeModal();brewStart(key,()=>{use.forEach(k=>S.inv[k]-=qty);if(P.recipe){S.recipes=S.recipes||{};S.recipes[P.recipe]=1}save();renderInv();talk([[NPC[P.npc].name,P.thanks]],()=>heal(pk,key))})}
function recipeCard(r,extra){const R0=RECIPES[r];return `<h2>${R0.name}</h2><p class="book"><span class="sci">ตำรับยาผสม: ${R0.herbs.map(herbName).join(' + ')}</span></p>${extra||''}<p>${R0.use}</p><p class="warn">ข้อควรระวัง: ${R0.warn}</p><p class="fact">รู้ไหม: ${R0.fact}</p>`}
function heal(pk,k){const P=PATIENTS[pk],n=NPC[P.npc];S.healed[pk]=1;save();n.hop=.6;const from=headPos(n);burst(n.x,from.y,n.z,40,['#ffe08a','#ffb6d8','#ffffff'],2,3);SFX.ok();addLight(P.reward,from);ga('sg_heal',{case:pk,herb:k||'doctor'});updTasks();
 const card=k&&RECIPES[k]?recipeCard(k,'<p><b>ค้นพบตำรับใหม่! บันทึกลงสมุดยาแล้ว</b></p>'):k&&k!=='anchan'?herbCard(k,'<p><b>บันทึกความรู้ลงสมุดยา</b></p>'):k==='anchan'?herbCard('anchan'):null;
 if(card)setTimeout(()=>{openModal(card+`<div class="row"><button class="pri" id="mx">${k==='anchan'?'สวยจัง!':'เข้าใจแล้ว'}</button></div>`);$('#mx').onclick=()=>{closeModal();checkProgress()}},900);else setTimeout(checkProgress,900)}

/* มินิเกมตำยา */
let brew=null;
function brewStart(k,cb){const steps=PREP[k]||['เตรียมสมุนไพร','ตำให้ละเอียด','พร้อมใช้'];brew={k,steps,n:0,tot:steps.length*2,cb};$('#brewTitle').textContent=`ปรุง${RECIPES[k]?RECIPES[k].name:herbName(k)}`;const cols=RECIPES[k]?RECIPES[k].herbs.map(herbCol):[herbCol(k)];$('#brewStep').textContent='แตะครกเพื่อเริ่ม: '+steps[0];$('#ringP').style.strokeDashoffset=327;
 $('#brewHerb').innerHTML=Array.from({length:14},()=>`<circle cx="${R(60,140)}" cy="${R(72,84)}" r="${R(4,8)}" fill="${cols[Math.floor(R(0,cols.length))]}" opacity=".9"/>`).join('');$('#brew').classList.remove('hide')}
function pound(){if(!brew||brew.n>=brew.tot)return;brew.n++;const box=$('#mortarBox');box.classList.remove('hit');void box.offsetWidth;box.classList.add('hit');setTimeout(()=>box.classList.remove('hit'),130);SFX.thud();
 $('#ringP').style.strokeDashoffset=327*(1-brew.n/brew.tot);const si=Math.min(brew.steps.length-1,Math.floor((brew.n)/2));$('#brewStep').textContent=`ขั้นที่ ${si+1}/${brew.steps.length}: ${brew.steps[si]}`;
 if(brew.n>=brew.tot){$('#brewStep').textContent='ปรุงเสร็จแล้ว!';SFX.ok();const b=brew;setTimeout(()=>{$('#brew').classList.add('hide');brew=null;b.cb()},900)}}
$('#mortarBox').onclick=pound;

/* ฟื้นสถานที่ */
function onLandmark(k){const L=LANDMARKS[k];if(S.restored[k]){bubble('',{house:'เรือนไทยหมอยา อบอุ่นและหอมกลิ่นสมุนไพร',wheel:'กังหันน้ำหมุนส่งน้ำเข้าแปลงทุกแปลง',pond:'บึงบัวบานสะพรั่ง หิ่งห้อยระยิบระยับยามค่ำ',grove:'ป่าไผ่เขียวขจี หมอกเทาหายไปแล้ว',fair:'ลานเทศกาลคึกคักทุกค่ำคืน'}[k],LM_POS[k]);return}
 if(L.ch>playCh()){toast(k==='pond'?'บึงบัวยังหลับใหล… จะฟื้นได้ในบทที่ 3':'หมอกเทายังหนาเกินไป');return}
 if(S.light<L.cost){toast(`ต้องใช้แสงชีวิต ✦${L.cost} (ตอนนี้มี ✦${S.light}) เก็บเกี่ยวและช่วยชาวบ้านเพื่อสะสมเพิ่ม`,3.2);return}
 openModal(L.desc?`<h2>${L.title}</h2><p>${L.desc}</p><p>ใช้แสงชีวิต <b>✦${L.cost}</b></p><div class="row"><button id="mx">ยังก่อน</button><button class="pri" id="my">${L.act}เลย!</button></div>`:`<h2>ฟื้นฟู${L.name}</h2><p>ใช้แสงชีวิต <b>✦${L.cost}</b> ขับไล่หมอกเทาและปลุก${L.name}ให้ตื่น</p><div class="row"><button id="mx">ยังก่อน</button><button class="pri" id="my">ฟื้นฟูเลย!</button></div>`);
 $('#mx').onclick=closeModal;$('#my').onclick=()=>{closeModal();const c=k==='house'?[houseFront()]:ring(LM_POS[k].x,LM_POS[k].z,k==='pond'?POND.r+1.3:(L.r||2.4),14);walkThen(c,[LM_POS[k].x,LM_POS[k].z],()=>restore(k))}}
function houseFront(){const ry=-Math.PI/4+.12,c=Math.cos(ry),s=Math.sin(ry);const lx=.4,lz=7.4;return [10.5+lx*c+lz*s,-7.5-lx*s+lz*c]}
function restore(k){const L=LANDMARKS[k];S.light-=L.cost;renderLight(true);cine=true;if(LM_HOOK[k]){LM_HOOK[k]();return}$('#bubble').classList.remove('on');const P=LM_POS[k];ga('sg_restore',{place:k});
 camTo({tx:P.x,ty:P.y-2,tz:P.z,zoom:1.55,el:.55},1.6);SFX.swell();
 let t=0;const spin=setInterval(()=>{t+=.05;for(let i=0;i<4;i++){const a=t*6+i*1.57,r=3.2-t*.9;spark(P.x+Math.cos(a)*r,P.y-4+t*2.2,P.z+Math.sin(a)*r,{c:['#ffe08a','#fff6c8','#c9ff9a'][i%3],life:.9,size:.45,vy:.6})}if(t>=2.4)clearInterval(spin)},50);
 setTimeout(()=>{S.restored[k]=1;save();updTasks();anim.sat={k,t:0};burst(P.x,P.y-1.5,P.z,110,['#ffe08a','#ffffff','#ffb6d8','#c9ff9a','#9ad8ff'],5,5);SFX.fanfare();flash();
   if(k==='wheel'){rainbowA=0}releaseLanterns(k==='house'?14:20)},2600);
 setTimeout(()=>{if(k==='house'){grandpaWake();talk(STORY.houseRestored,()=>chapterDone(1))}else if(k==='wheel'){talk(STORY.wheelRestored,()=>chapterDone(2))}else if(k==='pond'){camTo({tx:POND.x,ty:.5,tz:POND.z,zoom:1.35,el:.62},2.4);setTimeout(()=>talk(STORY.pondRestored,festival),1800)}else{cine=false;camHome()}},5200)}
const anim={sat:null};const LM_HOOK={},extraTicks=[],DANCE={on:false};
function flash(){const f=document.createElement('div');f.style.cssText='position:fixed;inset:0;background:#fff8e0;z-index:9;pointer-events:none;opacity:.85;transition:opacity 1.2s';document.body.appendChild(f);requestAnimationFrame(()=>requestAnimationFrame(()=>f.style.opacity=0));setTimeout(()=>f.remove(),1300)}
function grandpaWake(){grandpa.sleep=false;goTo(grandpa,YARD.x-.6+.62,YARD.z-.2+.1,()=>{grandpa.face=-Math.PI/2-.3;grandpa.pestle.visible=true;grandpa.pounding=true})}
function banner(small,big,cb){$('#banSmall').textContent=small;$('#banBig').textContent=big;const b=$('#banner');b.classList.remove('on');void b.offsetWidth;b.classList.add('on');setTimeout(()=>{b.classList.remove('on');cb&&cb()},4300)}
function chapterDone(n){SFX.fanfare();ga('sg_chapter_done',{ch:n});releaseLanterns(16);banner(`บทที่ ${n} สำเร็จ`,CHAPTERS[n].name,()=>{S.ch=n+1;save();updTasks();const C=CHAPTERS[S.ch];
  if(C.soon){const ph=S.ch-2,cb=chapterEndCb;chapterEndCb=null;banner(`จบเฟส ${ph}`,ph===1?'ขอบคุณที่ช่วยปลุกสวน':'ขอบคุณที่ช่วยปลุกบึงบัว',()=>{cine=false;camHome();cb&&cb();updDaily()});return}
  banner(`บทที่ ${S.ch}`,C.name,()=>chapterIntro(S.ch))})}
let chapterEndCb=null;
const INTRO_FOCUS={};
function chapterIntro(n){cine=true;S.flags['ch'+n+'intro']=1;save();// แพนกล้องให้เห็นแปลงหรือสถานที่ใหม่
 const np=PLOTS.filter(p=>p.ch===n),done=()=>talk(STORY['ch'+n+'start']||[],()=>{cine=false;camHome();checkProgress();updDaily()});
 if(!np.length){const f=INTRO_FOCUS[n];fogTargets();if(f){camTo({tx:f.x,ty:f.y||1,tz:f.z,zoom:f.zoom||1.4,el:.6},2.2);SFX.swell();setTimeout(()=>{f.fx&&f.fx();setTimeout(done,1800)},2300)}else done();return}
 showMarksInCine=true;camTo({tx:np[0].x,ty:1,tz:np[0].z,zoom:1.4},1.8);
 setTimeout(()=>{np.forEach(p=>burst(p.x,H(p.x,p.z)+1,p.z,40,['#c9ff9a','#ffe08a'],2.5,3));SFX.swell();fogTargets();
   setTimeout(()=>{camTo({tx:np[np.length-1].x,ty:1,tz:np[np.length-1].z,zoom:1.4},1.8);setTimeout(()=>{showMarksInCine=false;done()},2000)},1600)},1900)}

/* ---------------- เทศกาลลอยกระทง (ฉากใหญ่ปิดเฟส 2) ---------------- */
const krathongs=[];
const ktLeaf=T('#4f9a3a'),ktTrunk=T('#e8dcc0'),ktPetal=[T('#ff8fb4'),T('#ffffff'),T('#ffd23a'),T('#c9a6ff')];
function makeKrathong(){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.34,.28,.12,12),ktTrunk,0,.02,0,false));
 for(let i=0;i<8;i++){const a=i/8*6.28;const l=mesh(new THREE.ConeGeometry(.1,.26,4),ktLeaf,Math.cos(a)*.3,.12,Math.sin(a)*.3,false);l.rotation.z=-Math.cos(a)*.5;l.rotation.x=Math.sin(a)*.5;g.add(l)}
 const pc=ktPetal[Math.floor(R(0,4))];for(let i=0;i<5;i++){const a=i/5*6.28;const f=mesh(new THREE.SphereGeometry(.09,8,6),pc,Math.cos(a)*.14,.15,Math.sin(a)*.14,false);g.add(f)}
 g.add(mesh(new THREE.CylinderGeometry(.018,.018,.22,6),T('#fff4d0'),0,.25,0,false));
 const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:'#ffb347',transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false}));fl.position.y=.42;fl.scale.setScalar(.55);g.add(fl);g.userData.fl=fl;scene.add(g);return g}
function addKrathong(mode,x,z,delay){const g=makeKrathong();g.visible=false;const k={g,mode,x,z,t:-(delay||0),ph:R(0,6),a:Math.atan2(z-POND.z,x-POND.x),r:Math.hypot(x-POND.x,z-POND.z),u:0};krathongs.push(k);return k}
function riverAt(u){const P=RIVER.slice(5),n=P.length-1,f=Math.max(0,Math.min(n-.001,u*n)),i=Math.floor(f),e=f-i;return [lerp(P[i][0],P[i+1][0],e),lerp(P[i][1],P[i+1][1],e)]}
function stepKrathongs(dt,t){for(let i=krathongs.length-1;i>=0;i--){const k=krathongs[i];k.t+=dt;if(k.t<0)continue;k.g.visible=true;
  if(k.mode==='pond'){k.a+=dt*.05*(k.r>1.2?1:-1);k.r=Math.min(POND.r-.35,k.r+dt*.06);k.x=POND.x+Math.cos(k.a)*k.r;k.z=POND.z+Math.sin(k.a)*k.r}
  else{k.u+=dt*.012;if(k.u>=1){scene.remove(k.g);krathongs.splice(i,1);continue}const p=riverAt(k.u);k.x=p[0]+Math.sin(k.ph)*.4;k.z=p[1]+Math.cos(k.ph)*.4}
  const sc=Math.min(1,k.t*2);k.g.scale.setScalar(sc);k.g.position.set(k.x,WL+.04+Math.sin(t*2+k.ph)*.03,k.z);k.g.rotation.y+=dt*.15;k.g.rotation.z=Math.sin(t*1.7+k.ph)*.05;
  k.g.userData.fl.material.opacity=.75+Math.sin(t*13+k.ph)*.2}}
function firework(x,y,z){const cols=[['#ff5a7a','#ffd0dc'],['#ffd23a','#fff6c8'],['#7ad4ff','#ffffff'],['#c9a6ff','#ffe08a'],['#8aff9a','#ffffff']][Math.floor(R(0,5))];
 for(let i=0;i<14;i++)setTimeout(()=>spark(x,y-8+i*.55,z,{c:'#ffe0a0',life:.3,size:.25}),i*35);
 setTimeout(()=>{for(let i=0;i<70;i++){const a=R(0,6.28),b=Math.acos(R(-1,1)),v=R(3.2,4.2);spark(x,y,z,{vx:Math.sin(b)*Math.cos(a)*v,vy:Math.cos(b)*v,vz:Math.sin(b)*Math.sin(a)*v,g:1.6,c:cols[i%2],life:R(1.2,1.9),size:R(.3,.5)})}
   if(actx&&sndOn){noiseHit(.6,300,.5);noiseHit(1.4,4200,.12,.1)}},520)}
function festival(){cine=true;ga('sg_festival');const prevT=timeI;flash();applyTime(2);bloomShown=-1;applyBloom();SFX.swell();
 camTo({tx:POND.x+1,ty:1.2,tz:POND.z+1,zoom:1.05,el:.5,az:CAM.az+.5},3);
 // อัญชันวางกระทงใบแรก
 anchan.hop=.5;const a0=Math.atan2(anchan.z-POND.z,anchan.x-POND.x);addKrathong('pond',POND.x+Math.cos(a0)*(POND.r-.4),POND.z+Math.sin(a0)*(POND.r-.4),.3);
 for(let i=0;i<11;i++){const a=R(0,6.28),r=R(.6,POND.r-.5);addKrathong('pond',POND.x+Math.cos(a)*r,POND.z+Math.sin(a)*r,1+i*.45)}
 for(let i=0;i<9;i++){const k=addKrathong('river',0,0,1.5+i*1.6);k.u=R(0,.08)}
 setTimeout(()=>releaseLanterns(36),2500);
 let fw=0;const fwI=setInterval(()=>{fw++;const a=R(0,6.28),r=R(3,10);firework(POND.x+Math.cos(a)*r,R(9,14),POND.z+Math.sin(a)*r);if(fw>=22)clearInterval(fwI)},650);
 setTimeout(()=>talk(STORY.festival,()=>{setTimeout(()=>{chapterEndCb=()=>{if(prevT!==2){applyTime(prevT);bloomShown=-1;applyBloom()}};chapterDone(3)},600)}),3200)}
function checkProgress(){updTasks();fogTargets()}

/* ---------------- อินพุต ---------------- */
const rayc=new THREE.Raycaster(),ndc=new THREE.Vector2();
const ptrs=new Map();let drag=null,pinch0=0,zoom0=1,moved=0;
cv.addEventListener('pointerdown',e=>{if(!titleDone)return;cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;
 if(ptrs.size===1)drag={x:e.clientX,y:e.clientY,az:CAM.az,el:CAM.el};
 if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);zoom0=CAM.zoom;drag=null}});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId)||cine)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);CAM.zoom=Math.max(.7,Math.min(2.6,zoom0*d/pinch0));moved=99;placeCam();return}
 if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved=Math.max(moved,Math.hypot(dx,dy));if(moved>6){CAM.az=drag.az+dx*.006;CAM.el=Math.max(.35,Math.min(1.1,drag.el+dy*.004));placeCam()}}});
const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size===0){if(drag&&moved<6)tap(e.clientX,e.clientY);drag=null}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);drag=null});
cv.addEventListener('wheel',e=>{e.preventDefault();if(cine)return;CAM.zoom=Math.max(.7,Math.min(2.6,CAM.zoom*Math.exp(-e.deltaY*.0012)));placeCam()},{passive:false});
const marker=(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.25,.4,24),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;scene.add(m);return m})();
function setMarker(x,z){marker.position.set(x,H(x,z)+.06,z);marker.material.opacity=1}
function isVis(o){while(o){if(!o.visible)return false;o=o.parent}return true}
function tap(x,y){if(busy())return;$('#bubble').classList.remove('on');bubbleT=0;
 ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);rayc.setFromCamera(ndc,camera);
 const hits=rayc.intersectObjects(scene.children,true).filter(h=>!(h.object.isSprite||h.object.isPoints||h.object.userData.isOl)&&isVis(h.object));
 for(const h of hits){let o=h.object,k=o.userData.info,pl=o.userData.plot;while(!k&&!pl&&o.parent){o=o.parent;k=o.userData.info;pl=o.userData.plot}
   if(pl){onPlot(pl);return}
   if(k){const n=people.find(p=>p.o.id===k);if(n){onNPC(n);return}if(LANDMARKS[k]){onLandmark(k);return}
     if(k==='mortar'){bubble('ตาหมอยา',S.restored.house?'ครกหินของตา ใช้ตำยามาสามสิบปีแล้ว':'ครกตำยาของตาหมอยา ยังเย็นชืด…',new THREE.Vector3(MORTAR.x,MORTAR.y+1.5,MORTAR.z));return}continue}
   if(h.object===window.GROUND){const p=h.point;if(nearWater(p.x,p.z,-.4)&&!onBridge(p.x,p.z)){say('น้ำลึกนะคะ ข้ามทางสะพานดีกว่า');return}
     if(blocked(p.x,p.z)){const c=approach(ring(p.x,p.z,1,8),anchan);if(!c)return;goTo(anchan,c[0],c[1]);setMarker(c[0],c[1]);return}
     goTo(anchan,p.x,p.z);setMarker(p.x,p.z);return}}}

/* ---------------- การเคลื่อนไหวตัวละคร ---------------- */
function stepPerson(p,dt,t){let moving=false;
 if(p.act){p.act.t+=dt;const k=p.act.t/p.act.d;
   if(p.act.type==='kneel'){p.body.rotation.x=Math.sin(Math.min(1,k)*Math.PI)*.55;p.arms.forEach(a=>a.rotation.x=-Math.sin(Math.min(1,k)*Math.PI)*1.1)}
   if(p.act.type==='water'){p.can.visible=true;p.arms[0].rotation.x=-1.25;p.can.rotation.x=.5+Math.sin(t*6)*.08;if(rnd()<.7){p.spout.getWorldPosition(tmpV);spark(tmpV.x,tmpV.y,tmpV.z,{c:'#9ad8ff',vx:R(-.3,.3)+Math.sin(p.g.rotation.y)*1.2,vz:R(-.3,.3)+Math.cos(p.g.rotation.y)*1.2,vy:R(-.2,.4),g:7,life:.55,size:.16})}}
   if(k>=1){const cb=p.actCb;p.act=null;p.actCb=null;p.body.rotation.x=0;if(p.can){p.can.visible=false;p.can.rotation.x=0}cb&&cb()}}
 else if(p.wps&&p.wps.length&&p.wait<=0){const tgt=p.wps[0];const dx=tgt[0]-p.x,dz=tgt[1]-p.z,d=Math.hypot(dx,dz);
   if(d<.14){p.wps.shift();if(!p.wps.length){p.wps=null;if(p===anchan)marker.material.opacity=0;const cb=p.cb;p.cb=null;cb&&cb()}}
   else{const sp=Math.min(d,p.speed*dt);let nx=p.x+dx/d*sp,nz=p.z+dz/d*sp;
     if(blocked(nx,nz)&&!blocked(p.x,p.z)){const a=Math.atan2(dz,dx);let ok=false;for(const off of[.6,-.6,1.2,-1.2,1.8,-1.8]){const tx=p.x+Math.cos(a+off)*sp,tz=p.z+Math.sin(a+off)*sp;if(!blocked(tx,tz)){nx=tx;nz=tz;ok=true;break}}if(!ok){nx=p.x;nz=p.z}}
     p.x=nx;p.z=nz;p.face=Math.atan2(dx,dz);moving=true;
     // ติดอยู่นาน: ไปจุดถัดไป หรือถ้าใกล้พอแล้วก็ทำงานเลย
     p.stuck+=dt;if(p.stuck>1){if(p.lastD-d<.25){if(p.wps.length>1)p.wps.shift();else{const last=p.wps[0];p.wps=null;if(p===anchan)marker.material.opacity=0;const cb=p.cb;p.cb=null;if(cb&&Math.hypot(last[0]-p.x,last[1]-p.z)<3.5)cb();else if(cb&&p===anchan)say('ไปไม่ถึงค่ะ ลองทางอื่นนะ')}}p.stuck=0;p.lastD=d}}}
 else if(p.route&&!p.sick){const tgt=p.route[p.ri];if(p.wait>0)p.wait-=dt;else{const dx=tgt[0]-p.x,dz=tgt[1]-p.z,d=Math.hypot(dx,dz);if(d<.12){p.ri=(p.ri+1)%p.route.length;p.wait=(!p.noWait&&rnd()<.4)?R(1.2,3):0}else{const sp=Math.min(d,p.speed*dt);p.x+=dx/d*sp;p.z+=dz/d*sp;p.face=Math.atan2(dx,dz);moving=true}}}
 else if(p.wait>0)p.wait-=dt;
 p.walk=lerp(p.walk,moving?1:0,Math.min(1,dt*8));
 let y=groundY(p);if(p.hop>0){p.hop-=dt;y+=Math.sin(Math.max(0,.5-p.hop)/.5*Math.PI)*.35}
 if(p.flyY)y+=p.flyY;
 const bob=Math.abs(Math.sin(t*9+p.ph))*.06*p.walk+Math.sin(t*2+p.ph)*.012;p.g.position.set(p.x,y+bob,p.z);
 let df=p.face-p.g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));p.g.rotation.y+=df*Math.min(1,dt*8);
 if(!p.act){const sw=Math.sin(t*9+p.ph)*.7*p.walk;p.arms[0].rotation.x=sw;if(!p.rod)p.arms[1].rotation.x=-sw;p.feet[0].position.z=.03+sw*.08;p.feet[1].position.z=.03-sw*.08}
 if(p.tails)p.tails.forEach((tl,i)=>tl.rotation.z=(i?-1:1)*(.08+Math.sin(t*3+i)*.06+p.walk*.1));
 p.head.rotation.z=Math.sin(t*1.3+p.ph)*.05}
function npcPoses(t){
 if(DANCE.on){Object.values(NPC).forEach(n=>{if(n===grandpa)grandpa.pestle.visible=false;n.head.rotation.x=0;n.body.rotation.x=0;n.body.rotation.z=Math.sin(t*5+n.ph)*.07});return}
 if(grandpa.sleep){grandpa.body.rotation.x=.18;grandpa.head.rotation.x=.45+Math.sin(t*1.2)*.04;grandpa.arms.forEach(a=>a.rotation.x=-.3)}
 else{grandpa.head.rotation.x=0;if(grandpa.pounding&&!grandpa.wps){const k=Math.max(0,Math.sin(t*4.2));grandpa.pestle.position.y=.55+k*.28;grandpa.arms.forEach(a=>a.rotation.x=-1.2+k*.4)}}
 Object.values(NPC).forEach(n=>{if(n===grandpa)return;const sick=!!activePatient(n.id)&&!PATIENTS[activePatient(n.id)].food;n.sick=sick;
   if(sick&&!n.wps){n.arms.forEach((a,i)=>a.rotation.x=-.9+Math.sin(t*1.5+i)*.05);n.head.rotation.x=.2;n.body.rotation.x=.08}else{n.head.rotation.x=0;n.body.rotation.x=0}});
 if(!grandma.sick){grandma.arms.forEach((a,i)=>a.rotation.x=-.9+Math.sin(t*2.4+i*1.6)*.25);grandma.head.rotation.x=.25}
 if(!riceF.sick){riceF.body.rotation.x=.45+Math.sin(t*1.6)*.12;riceF.arms.forEach((a,i)=>a.rotation.x=-1.2+Math.sin(t*1.6+i)*.3)}
 if(fisher.rod&&!fisher.sick)fisher.arms[1].rotation.x=-.6+Math.sin(t*.7)*.08}

/* ---------------- ฉากเปิดเรื่อง ---------------- */
const CUE={land(next){cine=true;anchan.umbrella.visible=true;anchan.flyY=20;anchan.x=8.0;anchan.z=-.6;anchan.face=-Math.PI*.6;SFX.whoosh();
  camTo({tx:6.8,ty:2.4,tz:-2.2,zoom:1.7,el:.5},2.2);let t=0;const iv=setInterval(()=>{t+=.04;anchan.flyY=Math.max(0,20*(1-t/3.2)**1.6);anchan.g.rotation.z=Math.sin(t*3)*.12;
   if(rnd()<.8)spark(anchan.x+R(-.4,.4),anchan.g.position.y+1.6,anchan.z+R(-.4,.4),{c:['#c9a6ff','#ffe08a','#ffffff'][Math.floor(R(0,3))],life:1.2,size:.35,vy:-.3,sw:.6});
   if(t>=3.2){clearInterval(iv);anchan.flyY=0;anchan.g.rotation.z=0;anchan.umbrella.visible=false;anchan.hop=.5;burst(anchan.x,.8,anchan.z,40,['#c9a6ff','#ffe08a','#ffffff'],2.5,2.5);SFX.pop();
     anchan.face=Math.atan2(grandpa.x-anchan.x,grandpa.z-anchan.z);setTimeout(next,700)}},40)}};
function prologue(){cine=true;S.flags.prologue=0;anchan.flyY=99;anchan.g.visible=false;CAM.az=AZ0+1.1;CAM.el=1.0;CAM.zoom=.72;CAM.target.set(-3,4,-3);placeCam();
 camTo({az:AZ0+.25,el:.7,zoom:.95,tx:0,ty:1,tz:1.5},7);
 setTimeout(()=>{talk(STORY.prologue.slice(0,2),()=>{anchan.g.visible=true;talk(STORY.prologue.slice(2),()=>{S.flags.prologue=1;save();cine=false;camHome(2);showHud();ga('sg_prologue_done')})})},1800)}
function showHud(){$('#hud').classList.remove('hide');updTasks();renderInv();renderLight()}

/* ---------------- หน้าปก / เมนู ---------------- */
let titleDone=false;
if(hasSave&&S.flags.prologue){$('#playBtn').textContent='เล่นต่อ';$('#newBtn').classList.remove('hide')}
function startGame(fresh){if(fresh){S=defSave();try{localStorage.removeItem(SAVE_KEY)}catch(e){}}titleDone=true;$('#title').classList.add('out');setTimeout(()=>$('#title').remove(),1300);
 if(!S.flags.mute)setSound(true);applyTime(S.time||0);applyBloom();fogTargets();
 if(S.restored.house){grandpa.sleep=false;grandpa.x=YARD.x+.02;grandpa.z=YARD.z-.1;grandpa.face=-Math.PI/2-.3;grandpa.pestle.visible=true;grandpa.pounding=true}
 if(!S.flags.prologue){prologue();ga('sg_start',{mode:'new'})}else{showHud();camHome(2.2);ga('sg_start',{mode:'continue',ch:S.ch});
   if(S.ch>=3&&!CHAPTERS[S.ch].soon&&!S.flags['ch'+S.ch+'intro']){cine=true;setTimeout(()=>banner(`บทที่ ${S.ch}`,CHAPTERS[S.ch].name,()=>chapterIntro(S.ch)),1800)}}
 updDaily()}
$('#playBtn').onclick=()=>startGame(false);
$('#newBtn').onclick=()=>{if(confirmNew())startGame(true)};
function confirmNew(){return true}
$('#menuBtn').onclick=()=>{ga('sg_menu');openModal(`<h2>เมนู</h2>
 <div class="tg"><span>ช่วงเวลา</span><button id="timeBtn">${TIMES[timeI].name}</button></div>
 <div class="tg"><span>เสียง</span><button id="sBtn">${sndOn?'เปิด':'ปิด'}</button></div>
 <div class="tg"><span>สมุดยาสมุนไพร</span><button id="bBtn">เปิดดู</button></div>
 <div class="tg"><span>วิธีเล่น</span><button id="hBtn">อ่าน</button></div>
 <div class="tg"><span>เริ่มเกมใหม่ทั้งหมด</span><button id="rBtn">เริ่มใหม่</button></div>
 <div class="row"><button class="pri" id="mx">กลับไปเล่น</button><a class="b" href="../">ภาคแรก อัญชันนักปรุงยา</a></div>
 <div class="credit">ริเริ่มโดย ภก.จีรภัทร พลายงาม · สสจ.สมุทรปราการ<span class="ver">${VERSION_TEXT}</span></div>`);
 $('#mx').onclick=closeModal;$('#timeBtn').onclick=()=>{applyTime((timeI+1)%TIMES.length);S.time=timeI;save();bloomShown=-1;applyBloom()};
 $('#sBtn').onclick=()=>{setSound(!sndOn);$('#sBtn').textContent=sndOn?'เปิด':'ปิด'};$('#bBtn').onclick=openBook;$('#hBtn').onclick=howTo;
 $('#rBtn').onclick=()=>{openModal(`<h2>เริ่มใหม่ทั้งหมด?</h2><p>ความคืบหน้า แสงชีวิต และสมุนไพรที่เก็บไว้จะหายทั้งหมด</p><div class="row"><button class="pri" id="mx">ไม่ใช่</button><button id="my">เริ่มใหม่</button></div>`);$('#mx').onclick=closeModal;$('#my').onclick=()=>{try{localStorage.removeItem(SAVE_KEY)}catch(e){}location.reload()}}};
function howTo(){openModal(`<h2>วิธีเล่น</h2><p>• แตะพื้นเพื่อพาอัญชันเดิน ลากเพื่อหมุนกล้อง ถ่างนิ้วหรือล้อเมาส์เพื่อซูม</p><p>• แตะแปลงที่มีไอคอน <b>+</b> เพื่อปลูก แตะ <b>หยดน้ำ</b> เพื่อรดน้ำ รอให้โต แล้วแตะ <b>ประกายดาว</b> เพื่อเก็บเกี่ยว</p><p>• ชาวบ้านที่มีเครื่องหมาย <b>!</b> ต้องการความช่วยเหลือ เลือกสมุนไพรให้ตรงอาการ แล้วแตะครกตำยาทีละขั้น บางคนห้ามใช้สมุนไพรบางชนิด ต้องแนะนำให้พบแพทย์</p><p>• สะสมแสงชีวิต ✦ เพื่อฟื้นเรือนไทย กังหันน้ำ และบึงบัว ยิ่งฟื้นมาก เกาะยิ่งสดใส</p><p class="fact">ข้อมูลสมุนไพรในเกมเพื่อการเรียนรู้ ก่อนใช้จริงควรปรึกษาแพทย์ เภสัชกร หรือแพทย์แผนไทย</p><div class="row"><button class="pri" id="mx">เข้าใจแล้ว</button></div>`);$('#mx').onclick=closeModal}
function openBook(){const known=HERB_ORDER.filter(k=>k==='anchan'||seedList().includes(k));ga('sg_book');
 openModal(`<h2>สมุดยาสมุนไพร</h2><div class="book">${HERB_ORDER.map(k=>{const h=HERBS[k];if(!known.includes(k))return `<h3 class="lock"><span class="dot" style="background:#bbb"></span>??? (ปลดล็อกในบทถัดไป)</h3>`;
   return `<h3><span class="dot" style="background:${h.col}"></span>${h.name}${S.harv[k]?' ✓':''}</h3><div class="sci">${h.sci} · ${h.part||''}</div><p>${h.use}</p>${h.warn?`<p class="warn">ข้อควรระวัง: ${h.warn}</p>`:''}`}).join('')}
   ${playCh()>=3?`<h2 style="margin-top:18px">ตำรับยาผสม</h2>`+Object.entries(RECIPES).map(([r,R0])=>(S.recipes||{})[r]?`<h3><span class="dot" style="background:${R0.col}"></span>${R0.name} ✓</h3><div class="sci">${R0.herbs.map(herbName).join(' + ')}</div><p>${R0.use}</p><p class="warn">ข้อควรระวัง: ${R0.warn}</p>`:`<h3 class="lock"><span class="dot" style="background:#bbb"></span>??? (ช่วยชาวบ้านเพื่อค้นพบตำรับ)</h3>`).join(''):''}</div><div class="row"><button class="pri" id="mx">ปิด</button></div>`);$('#mx').onclick=closeModal}
$('#bookBtn').onclick=()=>{if(!busy())openBook()};

/* ---------------- ภารกิจวันนี้ ---------------- */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function dailyOn(){return S.ch>=3&&!!S.flags.prologue}
function ensureDaily(){const d=today();if(S.daily&&S.daily.day===d)return S.daily;
 let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;const rr=()=>{h=(h*1664525+1013904223)>>>0;return h/4294967296};
 const pool=DAILY.pool.slice(),q=[],used=new Set();const herbs=HERB_ORDER.filter(k=>k==='anchan'||seedList().includes(k));
 while(q.length<DAILY.per&&pool.length){const it=pool.splice(Math.floor(rr()*pool.length),1)[0];if(used.has(it.t))continue;used.add(it.t);const o={t:it.t,n:it.n,c:0,text:it.text};if(it.t==='herb'){o.h=herbs[Math.floor(rr()*herbs.length)];o.text=it.text.replace('{h}',herbName(o.h))}if(it.t==='kinds')o.seen=[];q.push(o)}
 S.daily={day:d,q,bonus:0};save();return S.daily}
function dailyHit(type,k){if(!dailyOn())return;const D=ensureDaily();let changed=false;
 D.q.forEach(o=>{if(o.c>=o.n)return;let inc=false;if(o.t===type&&type==='water')inc=true;if(type==='harvest'){if(o.t==='harvest')inc=true;if(o.t==='herb'&&o.h===k)inc=true;if(o.t==='kinds'&&!o.seen.includes(k)){o.seen.push(k);inc=true}}
   if(inc){o.c++;changed=true;if(o.c>=o.n){setTimeout(()=>{toast(`ภารกิจวันนี้สำเร็จ: ${o.text} ✦+${DAILY.reward}`);addLight(DAILY.reward,headPos(anchan));SFX.harvest()},300)}}});
 if(changed){if(!D.bonus&&D.q.every(o=>o.c>=o.n)){D.bonus=1;setTimeout(()=>{SFX.fanfare();releaseLanterns(6);toast(`ทำภารกิจวันนี้ครบทุกข้อ! โบนัส ✦+${DAILY.bonus}`,3.5);addLight(DAILY.bonus,headPos(anchan))},1600)}save();updDaily()}}
function updDaily(){const b=$('#dailyBtn');if(!dailyOn()){b.classList.add('hide');return}b.classList.remove('hide');const D=ensureDaily();const left=D.q.filter(o=>o.c<o.n).length;b.querySelector('.bd').textContent=left||''}
function openDaily(){const D=ensureDaily();ga('sg_daily');openModal(`<h2>ภารกิจวันนี้</h2><p class="muted">สุ่มใหม่ทุกวัน ทำสำเร็จข้อละ ✦${DAILY.reward} ครบทุกข้อรับโบนัสอีก ✦${DAILY.bonus}</p><ul class="daily">${D.q.map(o=>`<li class="${o.c>=o.n?'done':''}"><i>${o.c>=o.n?'✓':''}</i><span>${o.text}</span><em>${Math.min(o.c,o.n)}/${o.n}</em></li>`).join('')}</ul>
 <div class="bonus">${D.bonus?'รับโบนัสวันนี้แล้ว พรุ่งนี้มาใหม่นะ ✦':`โบนัสเมื่อทำครบ ✦${DAILY.bonus}`}</div><div class="row"><button class="pri" id="mx">ไปทำต่อ</button></div>`);$('#mx').onclick=closeModal}
$('#dailyBtn').onclick=()=>{if(!busy())openDaily()};

/* ---------------- ลูป ---------------- */
const clock=new THREE.Clock();let T0=0,slow=0,BL=bloom();
grandpa.sleep=true;
function frame(){const dt=Math.min(.05,clock.getDelta());T0+=dt;const t=T0;
 waterUniforms.time.value=t;
 wheelSpd=lerp(wheelSpd,S.restored.wheel?.9:0,dt*.8);if(wheel)wheel.rotation.z-=wheelSpd*dt;
 swayers.forEach(s=>{s.o.rotation.z=Math.sin(t*1.1+s.ph)*s.a;s.o.rotation.x=Math.cos(t*.8+s.ph)*s.a*.6});
 people.forEach(p=>stepPerson(p,dt,t));npcPoses(t);
 if(anchan.orb)anchan.orb.material.opacity=.6+Math.sin(t*4)*.25;
 slow+=dt;if(slow>.25){BL=bloom();slow=0;let changed=false;PLOTS.forEach(p=>{const s=S.plots[p.id];if(s&&s.growEnd&&now()>=s.growEnd)changed=true;
     if(S.restored.wheel&&s&&plotState(p.id)==='thirsty'&&!s.growEnd&&!(anchan.act&&anchan.waterPlot===p.id)){s.growEnd=now()+(s.stage===0?GROW.t1:GROW.t2)*1000;burst(p.x,H(p.x,p.z)+1.2,p.z,14,'#9ad8ff',1,1.5);changed=true}});
   if(changed){save();checkProgress()}fogTargets();applyBloom()}
 PLOTS.forEach(p=>syncPlot(p.id,dt));
 // หมอก
 for(const f of Object.values(fogs)){f.cur=lerp(f.cur,f.target,Math.min(1,dt*.9));f.arr.forEach(m=>{m.s.material.opacity=m.base*f.cur;m.s.visible=f.cur>.01;m.s.position.x=m.x0+Math.sin(t*.25+m.ph)*.6;m.s.position.y=m.y0+Math.sin(t*.4+m.ph)*.15})}
 // สีสถานที่
 for(const k of['house','wheel']){const tg=S.restored[k]?1:0;satU[k].value=lerp(satU[k].value,tg,Math.min(1,dt*(anim.sat&&anim.sat.k===k?.9:3)))}
 lampPosts.forEach(p=>p.glow.visible=BL>.3);(window.LAMPS||[]).forEach(l=>l.visible=!!S.restored.house);
 rainbowA=lerp(rainbowA,S.restored.wheel?.5:0,dt*.5);rainbow.children.forEach(m=>{m.material.opacity=rainbowA*(.8+.2*Math.sin(t*.7))});rainbow.visible=rainbowA>.01;
 lotusK=lerp(lotusK,S.restored.pond?1:0,dt*(anim.sat&&anim.sat.k==='pond'?.35:3));{const vis=lotusK>.01;for(const m of[WORLD.lotusPads,WORLD.lotusFl]){m.visible=vis;if(vis){m.scale.setScalar(lotusK);m.position.copy(POND_C).multiplyScalar(1-lotusK)}}}
 satU.pond.value=lotusK;pondU.deep.value.copy(pondCol.d0).lerp(waterUniforms.deep.value,lotusK);pondU.shallow.value.copy(pondCol.s0).lerp(waterUniforms.shallow.value,lotusK);
 fliesA=lerp(fliesA,S.restored.pond?(timeI===2?1:timeI===0?.55:.2):0,dt*.6);flies.forEach(f=>{f.s.visible=fliesA>.01;if(!f.s.visible)return;const x=f.x+Math.sin(t*f.sp+f.ph)*.9,z=f.z+Math.cos(t*f.sp*.8+f.ph)*.9;f.s.position.set(x,Math.max(WL+.3,H(x,z))+f.y+Math.sin(t*1.3+f.ph)*.25,z);f.s.material.opacity=fliesA*(.35+.65*Math.max(0,Math.sin(t*2.2+f.ph*3)))});
 stepKrathongs(dt,t);extraTicks.forEach(f=>f(dt,t));
 // ไก่ ผีเสื้อ ละออง ไอน้ำ เมฆ
 chickens.forEach(c=>{c.t-=dt;if(c.t<0){c.t=R(1.5,4);c.tx=lerp(11,15,rnd());c.tz=lerp(-3.5,-.5,rnd())}const dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz);if(d>.05){c.x+=dx/d*Math.min(d,dt*.8);c.z+=dz/d*Math.min(d,dt*.8);c.g.rotation.y=Math.atan2(-dz,dx)}
   c.g.position.set(c.x,H(c.x,c.z)+(d>.05?Math.abs(Math.sin(t*14))*.04:0),c.z);c.g.children[1].position.y=d>.05?.38:.3+Math.abs(Math.sin(t*6+c.x))*.08});
 const nb=Math.round(BL*butterflies.length);
 butterflies.forEach((b,i)=>{b.g.visible=i<nb;if(!b.g.visible)return;const a=t*.5+b.ph;let x=b.bx+Math.cos(a)*b.r+Math.sin(a*2.3)*.4,z=b.bz+Math.sin(a*1.3)*b.r;if(i===0){x=kid.x+Math.cos(t*1.4)*.9;z=kid.z+Math.sin(t*1.4)*.9}
   b.g.position.set(x,H(x,z)+1.1+Math.sin(t*3+b.ph)*.3,z);b.g.rotation.y=-a;b.g.children.forEach(w=>w.rotation.x=w.userData.s*Math.sin(t*18+b.ph)*.9)});
 {const P=motes.pos;for(let i=0;i<motes.N;i++){const s=motes.seed[i];P[i*3]=s[0]+Math.sin(t*.3+s[3])*1.2;P[i*3+1]=((s[1]+t*.25)%12)+.5;P[i*3+2]=s[2]+Math.cos(t*.25+s[3])*1.2}motes.p.geometry.attributes.position.needsUpdate=true;motes.p.material.opacity=.25+.6*BL}
 mist.forEach((m,i)=>{m.t+=dt*.35;if(m.t>1)m.t-=1;const a=i*2.4;m.s.position.set(-5.2+Math.cos(a)*m.t*1.6,WL+.3+m.t*1.4,-4.9+Math.sin(a)*m.t*1.6);m.s.scale.setScalar(.6+m.t*1.8);m.s.material.opacity=(1-m.t)*.45});
 clouds.forEach(c=>{c.a+=c.sp*dt;c.s.position.x=Math.cos(c.a)*c.r;c.s.position.z=Math.sin(c.a)*c.r});
 stepParts(dt,t);stepLanterns(dt,t);stepCam(dt);
 if(marker.material.opacity>0)marker.scale.setScalar(1+Math.sin(t*6)*.15);
 if(bubbleT>0){bubbleT-=dt;if(bubbleObj){const v=bubbleObj.isVector3?bubbleObj:headPos(bubbleObj);const s=toScreen(v);const b=$('#bubble');b.style.left=Math.max(150,Math.min(innerWidth-150,s[0]))+'px';b.style.top=Math.max(120,s[1])+'px'}if(bubbleT<=0)$('#bubble').classList.remove('on')}
 if(toastT>0){toastT-=dt;if(toastT<=0)$('#toast').classList.remove('on')}
 updMarks();
 if(!titleDone&&!camTw){CAM.az+=dt*.05;placeCam()}
 renderer.render(scene,camera);requestAnimationFrame(frame)}

addEventListener('resize',resize);resize();applyTime(S.time||0);applyBloom();fogTargets();
// หน้าปก: กล้องมุมกว้างหมุนช้า ๆ
CAM.zoom=.85;CAM.el=.75;placeCam();
window.SG={get S(){return S},save,scene,camera,CAM,placeCam,renderer,frameOnce:()=>renderer.render(scene,camera),
  give:(k,n)=>{addHerb(k,n||3)},light:n=>{addLight(n||10)},grow:()=>{Object.values(S.plots).forEach(s=>{if(s&&s.growEnd)s.growEnd=now()})},startGame,talk,restore,plotState,anchan,goTo,onPlot,onNPC,onLandmark,tap,NPCS:NPC,BOSS,herbName,H,blocked,nearWater,festival,dailyHit,openDaily,chapterIntro,get krathongs(){return krathongs}};
requestAnimationFrame(()=>{frame();const l=$('#load');l.style.opacity=0;setTimeout(()=>l.remove(),900)});
ga('sg_open');
