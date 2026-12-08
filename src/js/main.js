{
const $=s=>document.querySelector(s);
if(!window.THREE){$('#load').textContent='โหลดเกมไม่สำเร็จ กรุณาเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่';throw 0}
const HERBS=GAME_DATA.herbs;
const HK=Object.keys(HERBS);
const QUESTS=GAME_DATA.quests;
const R=46,POND={x:-15,z:12,r:6.2},TIME=120;
const isTouch=matchMedia('(pointer:coarse)').matches;
if(isTouch){document.body.classList.add('touch');$('#keys').innerHTML='<span>ลากนิ้วซ้าย เดิน</span><span>ปุ่มเหลือง กระโดด</span><span>ลากนิ้วขวา หมุนกล้อง</span><span>เหยียบด้วงได้ 50 แต้ม</span>'}

/* ---------- renderer & scene ---------- */
const cv=$('#c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,isTouch?1.5:2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog('#f4c08e',70,210);
const camera=new THREE.PerspectiveCamera(55,1,.1,1200);
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<innerHeight?70:55;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

const sunDir=new THREE.Vector3(-1,.32,-.7).normalize();
scene.add(new THREE.Mesh(new THREE.SphereGeometry(500,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
 uniforms:{sd:{value:sunDir}},
 vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 sd;varying vec3 p;void main(){float h=p.y;vec3 top=vec3(.27,.27,.6),mid=vec3(.97,.62,.5),hor=vec3(1.,.82,.6);vec3 c=mix(mid,top,smoothstep(.05,.6,h));c=mix(hor,c,smoothstep(-.05,.12,h));float s=max(dot(p,sd),0.);c+=vec3(1.,.85,.55)*pow(s,300.)*1.5+vec3(1.,.55,.25)*pow(s,8.)*.45;gl_FragColor=vec4(c,1.);}'})));
scene.add(new THREE.HemisphereLight('#ffe0c8','#4c6b3c',.78));
const sun=new THREE.DirectionalLight('#ffc98f',1.05);
sun.position.copy(sunDir).multiplyScalar(80);sun.castShadow=true;
sun.shadow.mapSize.set(isTouch?1024:2048,isTouch?1024:2048);
Object.assign(sun.shadow.camera,{left:-52,right:52,top:52,bottom:-52,near:1,far:200});sun.shadow.bias=-.0008;
scene.add(sun);

const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,flatShading:true},o));
const S=(c,o={})=>M(c,Object.assign({flatShading:false,roughness:.55},o));
const mesh=(geo,mat,x=0,y=0,z=0,cast=true)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;return m};
const rnd=(a,b)=>a+Math.random()*(b-a);

/* ---------- island ---------- */
const gc=document.createElement('canvas');gc.width=gc.height=1024;const g=gc.getContext('2d');
const tc=(x,z)=>[(x/R+1)*512,(z/R+1)*512];
g.fillStyle='#71ad49';g.fillRect(0,0,1024,1024);
for(let i=0;i<3000;i++){g.fillStyle=`hsla(${80+Math.random()*35},${40+Math.random()*25}%,${30+Math.random()*28}%,.3)`;g.beginPath();g.arc(Math.random()*1024,Math.random()*1024,2+Math.random()*16,0,7);g.fill()}
g.lineCap='round';g.strokeStyle='#d8b98a';g.lineWidth=34;g.beginPath();g.arc(512,512,24/R*512,0,7);g.stroke();
for(let a=0;a<4;a++){const an=a*Math.PI/2+Math.PI/4;g.beginPath();g.moveTo(...tc(Math.cos(an)*5,Math.sin(an)*5));g.lineTo(...tc(Math.cos(an)*38,Math.sin(an)*38));g.stroke()}
g.lineWidth=14;g.strokeStyle='rgba(120,90,50,.25)';g.beginPath();g.arc(512,512,24/R*512,0,7);g.stroke();
{const [px,pz]=tc(POND.x,POND.z);g.fillStyle='#6b7f46';g.beginPath();g.arc(px,pz,(POND.r+1.4)/R*512,0,7);g.fill()}
const rg=g.createRadialGradient(512,512,430,512,512,512);rg.addColorStop(0,'rgba(232,210,160,0)');rg.addColorStop(.6,'rgba(232,210,160,.9)');rg.addColorStop(1,'#e8d2a0');g.fillStyle=rg;g.fillRect(0,0,1024,1024);
g.fillStyle='#cbbba0';g.fillRect(...tc(-5.5,-5.5),11/R*512,11/R*512);
const gtex=new THREE.CanvasTexture(gc);gtex.anisotropy=4;
const ground=mesh(new THREE.CircleGeometry(R,96),new THREE.MeshLambertMaterial({map:gtex}),0,0,0,false);ground.rotation.x=-Math.PI/2;scene.add(ground);
scene.add(mesh(new THREE.CylinderGeometry(R,R-6,9,96,1,true),M('#9a7447'),0,-4.5,0,false));
const sea=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),new THREE.MeshPhongMaterial({color:'#5b8fae',specular:'#ffd8a0',shininess:90}));
sea.rotation.x=-Math.PI/2;sea.position.y=-1.3;scene.add(sea);
const foam=new THREE.Mesh(new THREE.RingGeometry(R-.6,R+2.2,96),new THREE.MeshBasicMaterial({color:'#fff4dc',transparent:true,opacity:.55}));
foam.rotation.x=-Math.PI/2;foam.position.y=-1.2;scene.add(foam);

const pond=mesh(new THREE.CircleGeometry(POND.r,48),new THREE.MeshPhongMaterial({color:'#3f8aa3',specular:'#ffe0b0',shininess:120}),POND.x,.04,POND.z,false);pond.rotation.x=-Math.PI/2;scene.add(pond);
const padM=M('#4f9a3e'),petM=M('#f08aa5',{emissive:'#5a1a2a',emissiveIntensity:.3}),petIn=M('#ffd25e');
for(let i=0;i<11;i++){const a=rnd(0,7),r=rnd(1,POND.r-1),x=POND.x+Math.cos(a)*r,z=POND.z+Math.sin(a)*r;
 const pad=mesh(new THREE.CylinderGeometry(rnd(.5,.8),rnd(.5,.8),.05,14,1,false,0,5.8),padM,x,.08,z,false);pad.rotation.y=rnd(0,7);scene.add(pad);
 if(i%2==0){const f=new THREE.Group();f.position.set(x,.15,z);for(let k=0;k<8;k++){const p=mesh(new THREE.ConeGeometry(.16,.55,4),petM,0,0,0);p.position.set(Math.cos(k*.785)*.14,.22,Math.sin(k*.785)*.14);p.rotation.set(Math.sin(k*.785)*.5,0,-Math.cos(k*.785)*.5);f.add(p)}f.add(mesh(new THREE.SphereGeometry(.12,8,6),petIn,0,.2,0));scene.add(f)}}

/* sala + cauldron */
const OBST=[{x:0,z:0,r:5}];
let potLiquid,potGlow,potBeam;
{const s=new THREE.Group();const wood=M('#7a2e1f'),roof1=M('#b8322a'),roof2=M('#cf4a32'),gold=M('#e6b422',{metalness:.6,roughness:.35});
 s.add(mesh(new THREE.BoxGeometry(9.5,.7,9.5),M('#d6c4a4'),0,.35,0));
 for(const [x,z] of [[3.8,3.8],[-3.8,3.8],[3.8,-3.8],[-3.8,-3.8]])s.add(mesh(new THREE.CylinderGeometry(.24,.28,3.8,8),wood,x,2.5,z));
 const r1=mesh(new THREE.ConeGeometry(7.4,2.3,4),roof1,0,5.3,0);r1.rotation.y=Math.PI/4;s.add(r1);
 const r2=mesh(new THREE.ConeGeometry(4.8,2.6,4),roof2,0,6.9,0);r2.rotation.y=Math.PI/4;s.add(r2);
 s.add(mesh(new THREE.ConeGeometry(.22,2,8),gold,0,9.1,0));
 for(const [x,z] of [[1,1],[-1,1],[1,-1],[-1,-1]]){const t=mesh(new THREE.ConeGeometry(.16,1.2,6),gold,x*5.15,4.6,z*5.15);t.rotation.set(z*.6,0,-x*.6);s.add(t);
  const lan=new THREE.Mesh(new THREE.SphereGeometry(.38,12,10),new THREE.MeshBasicMaterial({color:'#ffb347'}));lan.position.set(x*3.2,3.5,z*3.2);s.add(lan)}
 const pl=new THREE.PointLight('#c79bff',1.3,18,1.5);pl.position.y=3;s.add(pl);
 const bronze=M('#9a7350',{metalness:.45,roughness:.4,flatShading:false});
 const pot=mesh(new THREE.SphereGeometry(1.3,20,14,0,Math.PI*2,Math.PI*.25,Math.PI*.75),bronze,0,1.85,0);s.add(pot);
 const rim=mesh(new THREE.TorusGeometry(.95,.12,8,24),gold,0,2.78,0);rim.rotation.x=Math.PI/2;s.add(rim);
 for(let i=0;i<3;i++){const l=mesh(new THREE.CylinderGeometry(.1,.14,.8,6),bronze,Math.cos(i*2.1)*.9,.95,Math.sin(i*2.1)*.9);s.add(l)}
 potLiquid=new THREE.Mesh(new THREE.CircleGeometry(.92,24),new THREE.MeshBasicMaterial({color:'#9b6cf0'}));potLiquid.rotation.x=-Math.PI/2;potLiquid.position.y=2.7;s.add(potLiquid);
 scene.add(s)}

/* trees, bushes, rocks */
const okSpot=(x,z,pad)=>Math.hypot(x-POND.x,z-POND.z)>POND.r+pad&&Math.hypot(x,z)>7+pad&&OBST.every(o=>Math.hypot(x-o.x,z-o.z)>o.r+pad)&&Math.abs(Math.hypot(x,z)-24)>2.2;
const trunkM=M('#6b4a2e'),leafMs=['#3d8a3a','#4f9e3c','#2f7a3c','#5aa845'].map(c=>M(c)),pinkM=M('#f2a0c0'),yelM=M('#f2c62e'),purM=M('#a98ce0');
const TREES=[];
function regTree(t,x,z){const mats=[];t.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;mats.push(o.material)}});TREES.push({x,z,mats,o:1})}
function roundTree(x,z){const t=new THREE.Group();t.position.set(x,0,z);const h=rnd(2,3);t.add(mesh(new THREE.CylinderGeometry(.22,.38,h,6),trunkM,0,h/2,0));
 const kind=Math.random(),mt=kind<.12?pinkM:kind<.24?yelM:kind<.32?purM:leafMs[Math.floor(Math.random()*4)];
 for(let i=0;i<3;i++)t.add(mesh(new THREE.IcosahedronGeometry(rnd(1.4,2.1),0),mt,rnd(-.8,.8),h+rnd(.4,1.4),rnd(-.8,.8)));
 t.rotation.y=rnd(0,7);t.scale.setScalar(rnd(.9,1.25));scene.add(t);OBST.push({x,z,r:.8});regTree(t,x,z)}
const frondM=M('#4c9a3a',{side:THREE.DoubleSide});
function palm(x,z){const t=new THREE.Group();t.position.set(x,0,z);const lean=rnd(-.25,.25);let y=0,px=0;
 for(let i=0;i<6;i++){const s=mesh(new THREE.CylinderGeometry(.2,.26,1.1,6),trunkM,px,y+.55,0);s.rotation.z=-lean;t.add(s);y+=1.05;px+=Math.sin(lean)*1.05}
 for(let i=0;i<8;i++){const p=new THREE.Group();p.position.set(px,y,0);p.rotation.order='YXZ';p.rotation.set(.45,i*.785,0);p.add(mesh(new THREE.BoxGeometry(.6,.04,3.2),frondM,0,0,1.6));t.add(p)}
 t.rotation.y=rnd(0,7);scene.add(t);OBST.push({x,z,r:.6});regTree(t,x,z)}
let tries=0,placed=0;while(placed<42&&tries<3000){tries++;const a=rnd(0,7),r=rnd(9,43),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(x,z,2.4))continue;(r>36&&Math.random()<.55?palm:roundTree)(x,z);placed++}
const rockM=M('#9b9384');for(let i=0;i<12;i++){const a=rnd(0,7),r=rnd(10,44),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(x,z,1))continue;const s=rnd(.5,1.2);const k=mesh(new THREE.DodecahedronGeometry(s,0),rockM,x,s*.4,z);k.rotation.set(rnd(0,3),rnd(0,3),0);scene.add(k);OBST.push({x,z,r:s*.9})}
const bushM=M('#3f7f36');
for(let i=0;i<22;i++){const a=rnd(0,7),r=rnd(8,43),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(x,z,1))continue;const b=mesh(new THREE.IcosahedronGeometry(rnd(.7,1.1),0),bushM,x,.5,z);b.scale.y=.75;scene.add(b)}

const uT={value:0};
const grassM=new THREE.MeshLambertMaterial({color:'#fff'});
grassM.onBeforeCompile=sh=>{sh.uniforms.uT=uT;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat sw=sin(uT*2.2+instanceMatrix[3].x*.35+instanceMatrix[3].z*.25)*.18*position.y;transformed.x+=sw;transformed.z+=sw*.6;')};
const bladeG=new THREE.ConeGeometry(.07,.7,3);bladeG.translate(0,.35,0);
const GN=isTouch?2200:3800,grass=new THREE.InstancedMesh(bladeG,grassM,GN);
const dm=new THREE.Object3D(),col=new THREE.Color();
for(let i=0;i<GN;i++){let x,z;do{const a=rnd(0,7),r=Math.sqrt(Math.random())*(R-2.5);x=Math.cos(a)*r;z=Math.sin(a)*r}while(Math.hypot(x-POND.x,z-POND.z)<POND.r+.3||(Math.abs(x)<5.5&&Math.abs(z)<5.5)||Math.abs(Math.hypot(x,z)-24)<1.6);
 dm.position.set(x,0,z);dm.rotation.set(rnd(-.2,.2),rnd(0,7),rnd(-.2,.2));dm.scale.setScalar(rnd(.6,1.4));dm.updateMatrix();grass.setMatrixAt(i,dm.matrix);grass.setColorAt(i,col.setHSL(rnd(.22,.3),rnd(.45,.65),rnd(.28,.45)))}
scene.add(grass);
const FN=400,flw=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,6,4),new THREE.MeshLambertMaterial({color:'#fff'}),FN);
const fcols=['#ff9ec4','#ffd23f','#ffffff','#5b4bd6','#c79bff'];
for(let i=0;i<FN;i++){let x,z;do{const a=rnd(0,7),r=rnd(6,R-3);x=Math.cos(a)*r;z=Math.sin(a)*r}while(Math.hypot(x-POND.x,z-POND.z)<POND.r+.5||Math.abs(Math.hypot(x,z)-24)<1.6);
 dm.position.set(x,rnd(.35,.6),z);dm.rotation.set(0,0,0);dm.scale.setScalar(rnd(.8,1.3));dm.updateMatrix();flw.setMatrixAt(i,dm.matrix);flw.setColorAt(i,col.set(fcols[i%5]))}
scene.add(flw);

const sc2=document.createElement('canvas');sc2.width=sc2.height=64;{const x=sc2.getContext('2d'),gg=x.createRadialGradient(32,32,0,32,32,32);gg.addColorStop(0,'rgba(255,255,255,1)');gg.addColorStop(.3,'rgba(255,255,255,.6)');gg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gg;x.fillRect(0,0,64,64)}
const dotTex=new THREE.CanvasTexture(sc2);
const ADD={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};
const FF=260,ffPos=new Float32Array(FF*3),ffBase=[];
for(let i=0;i<FF;i++){const a=rnd(0,7),r=rnd(3,R-2);ffBase.push([Math.cos(a)*r,rnd(.6,5),Math.sin(a)*r,rnd(0,7)])}
const ffGeo=new THREE.BufferGeometry();ffGeo.setAttribute('position',new THREE.BufferAttribute(ffPos,3));
scene.add(new THREE.Points(ffGeo,new THREE.PointsMaterial(Object.assign({color:'#fff2a0',size:.55,map:dotTex},ADD))));
potGlow=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:dotTex,color:'#b48cff'},ADD)));potGlow.position.set(0,3.2,0);potGlow.scale.setScalar(3);scene.add(potGlow);
potBeam=new THREE.Mesh(new THREE.CylinderGeometry(1,1.6,40,24,1,true),new THREE.MeshBasicMaterial(Object.assign({color:'#c9a8ff',opacity:.22,side:THREE.DoubleSide},ADD)));potBeam.position.y=20;potBeam.visible=false;scene.add(potBeam);

/* ---------- herb plants (one prototype per kind, cloned) ---------- */
const LEAF=new THREE.SphereGeometry(1,8,5);LEAF.translate(0,0,1);
function addLeaf(gp,mat,len,wid,az,tilt,y,x=0,z=0){const p=new THREE.Group();p.rotation.order='YXZ';p.rotation.set(-tilt,az,0);p.position.set(x,y,z);const l=new THREE.Mesh(LEAF,mat);l.scale.set(wid,.05,len/2);p.add(l);gp.add(p)}
const stem=(gp,mat,h,x,z,r=.045)=>gp.add(new THREE.Mesh(new THREE.CylinderGeometry(r*.7,r,h,5),mat).translateX(x).translateY(h/2).translateZ(z));
const blob=(gp,mat,r,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,6,5),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);gp.add(m)};
const BUILD={
 fa(gp){const m=M('#2f7a2c'),fl=M('#ffffff');for(let s=0;s<5;s++){const x=rnd(-.4,.4),z=rnd(-.4,.4),h=rnd(1.1,1.5);stem(gp,m,h,x,z);for(let k=0;k<4;k++){const y=.3+k*(h-.3)/4;addLeaf(gp,m,.55,.12,s+k*1.57,.45,y,x,z);addLeaf(gp,m,.55,.12,s+k*1.57+3.14,.45,y,x,z)}blob(gp,fl,.06,x,h+.05,z,1,1,1)}},
 kamin(gp){const m=M('#4f9e3c');for(let i=0;i<7;i++)addLeaf(gp,m,rnd(1.6,2),.42,i*.9,1.15,0);const o=M('#f08a1a',{emissive:'#7a3a00',emissiveIntensity:.4});for(let i=0;i<5;i++)blob(gp,o,.2,rnd(-.5,.5),.08,rnd(-.5,.5),1.8,.7,.8);const f=new THREE.Mesh(new THREE.ConeGeometry(.18,.6,6),M('#f6d9e6'));f.position.y=.5;gp.add(f)},
 khing(gp){const m=M('#3e8f3c');for(let s=0;s<5;s++){const x=rnd(-.5,.5),z=rnd(-.5,.5),h=rnd(1.2,1.6);stem(gp,m,h,x,z,.05);for(let k=0;k<6;k++)addLeaf(gp,m,.6,.1,k%2?s:s+3.14,.35,.35+k*.2,x,z)}const o=M('#dcbc8a');for(let i=0;i<4;i++)blob(gp,o,.2,rnd(-.5,.5),.08,rnd(-.5,.5),1.6,.7,.9)},
 aloe(gp){const m=M('#78ad8c');for(let i=0;i<13;i++){const a=i*2.4,t=.25+(i/13)*.8,c=new THREE.Group();c.rotation.y=a;const s=new THREE.Mesh(new THREE.ConeGeometry(.2,1.5,4),m);s.position.set(0,.7*Math.cos(t),.7*Math.sin(t));s.rotation.x=t;s.scale.z=.45;c.add(s);gp.add(c)}},
 buabok(gp){const m=M('#5cb848'),sm=M('#8bbf5a');for(let i=0;i<18;i++){const a=rnd(0,7),r=rnd(0,.9),x=Math.cos(a)*r,z=Math.sin(a)*r,h=rnd(.15,.5);stem(gp,sm,h,x,z,.02);const l=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.03,12,1,false,0,5.9),m);l.position.set(x,h,z);l.rotation.set(rnd(-.4,.4),rnd(0,7),rnd(-.4,.4));gp.add(l)}},
 takrai(gp){const m=M('#9cc85a'),b=M('#c9b98e');for(let i=0;i<26;i++){const a=rnd(0,7),r=rnd(0,.25),h=rnd(1.4,2.3);const bl=new THREE.Mesh(new THREE.ConeGeometry(.05,h,3),m);bl.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r);bl.rotation.set(Math.sin(a)*rnd(.1,.45),0,-Math.cos(a)*rnd(.1,.45));gp.add(bl)}const c=new THREE.Mesh(new THREE.CylinderGeometry(.3,.35,.45,8),b);c.position.y=.22;gp.add(c)},
 senna(gp){const m=M('#4f8f36'),w=M('#6b4a2e'),y=M('#f5cd1c',{emissive:'#6a5000',emissiveIntensity:.3});for(let s=0;s<4;s++){const x=rnd(-.4,.4),z=rnd(-.4,.4),h=rnd(1.1,1.5);stem(gp,w,h,x,z,.05);for(let k=0;k<9;k++)addLeaf(gp,m,.22,.08,rnd(0,7),rnd(.1,.6),rnd(.4,h),x,z);for(let k=0;k<3;k++)blob(gp,y,.09,x+rnd(-.2,.2),h+rnd(-.1,.15),z+rnd(-.2,.2),1,1,1)}},
 plai(gp){const m=M('#3a8a42');for(let s=0;s<5;s++){const x=rnd(-.5,.5),z=rnd(-.5,.5),h=rnd(1.6,2.1);stem(gp,m,h,x,z,.055);for(let k=0;k<7;k++)addLeaf(gp,m,.72,.14,k%2?s:s+3.14,.3,.45+k*.22,x,z)}const o=M('#d8c24a');for(let i=0;i<4;i++)blob(gp,o,.22,rnd(-.5,.5),.08,rnd(-.5,.5),1.6,.7,.9)}
};
const PROTO={};HK.forEach(k=>{const gp=new THREE.Group();BUILD[k](gp);PROTO[k]=gp});
const picks=[];
function spawnPick(k,x,z){const h=HERBS[k],gp=new THREE.Group();gp.position.set(x,0,z);const plant=PROTO[k].clone();plant.rotation.y=rnd(0,7);gp.add(plant);
 const c=new THREE.Color(h.col),cl=c.clone().lerp(new THREE.Color('#fff'),.4);
 const ring=new THREE.Mesh(new THREE.RingGeometry(1.3,1.6,36),new THREE.MeshBasicMaterial(Object.assign({color:c,opacity:.9,side:THREE.DoubleSide},ADD)));ring.rotation.x=-Math.PI/2;ring.position.y=.06;gp.add(ring);
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.7,1.1,14,16,1,true),new THREE.MeshBasicMaterial(Object.assign({color:cl,opacity:.15,side:THREE.DoubleSide},ADD)));beam.position.y=7;gp.add(beam);
 const orb=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:dotTex,color:cl},ADD)));orb.scale.setScalar(2);orb.position.y=2.6;gp.add(orb);
 scene.add(gp);picks.push({k,gp,ring,beam,orb,seed:rnd(0,9)})}
function clearPicks(){picks.forEach(p=>{scene.remove(p.gp);p.ring.geometry.dispose();p.beam.geometry.dispose()});picks.length=0}

/* ---------- heroine: อัญชัน ---------- */
const P=new THREE.Group(),body=new THREE.Group();P.add(body);
const RIG={};
{const white=S('#fbf8ff'),lace=S('#e9defc'),lav=S('#b79be6'),pur=S('#6a49c4'),skin=S('#ffe2cf',{emissive:'#5a3020',emissiveIntensity:.18}),hair=S('#c3a6ee',{roughness:.45}),hairD=S('#a283db'),dark=S('#2a1f3a');
 const skirt=mesh(new THREE.CylinderGeometry(.3,.82,1.05,22,1,true),white,0,.62,0);skirt.material.side=THREE.DoubleSide;body.add(skirt);RIG.skirt=skirt;
 for(let k=0;k<2;k++){const t=mesh(new THREE.TorusGeometry(.82-k*.13,.045,8,30),k%2?lav:lace,0,.1+k*.3,0);t.rotation.x=Math.PI/2;body.add(t)}
 body.add(mesh(new THREE.CylinderGeometry(.25,.3,.5,16),white,0,1.36,0));
 const sash=mesh(new THREE.TorusGeometry(.3,.06,8,20),pur,0,1.14,0);sash.rotation.x=Math.PI/2;body.add(sash);
 for(const s of[-1,1]){const bw=mesh(new THREE.ConeGeometry(.1,.22,6),pur,s*.11,1.5,.27);bw.rotation.z=s*Math.PI/2;body.add(bw)}
 body.add(mesh(new THREE.SphereGeometry(.06,8,6),S('#e8b84a',{metalness:.5}),0,1.5,.3));
 const col=mesh(new THREE.TorusGeometry(.2,.05,6,18),lace,0,1.6,0);col.rotation.x=Math.PI/2;body.add(col);
 const head=new THREE.Group();head.position.y=2.02;body.add(head);RIG.head=head;
 head.add(mesh(new THREE.SphereGeometry(.46,24,18),skin,0,0,0));
 const cap=mesh(new THREE.SphereGeometry(.51,24,18,0,Math.PI*2,0,Math.PI*.62),hair,0,.04,-.07);head.add(cap);
 for(let i=-2;i<=2;i++){const b=mesh(new THREE.SphereGeometry(.16,10,8),hair,i*.15,.27-Math.abs(i)*.03,.34-Math.abs(i)*.05);b.scale.set(1,1.25,.55);b.rotation.z=-i*.25;head.add(b)}
 for(const s of[-1,1]){const lk=mesh(new THREE.SphereGeometry(.12,10,8),hair,s*.4,-.15,.12);lk.scale.set(.6,2.2,.6);head.add(lk)}
 for(const s of[-1,1]){const e=mesh(new THREE.SphereGeometry(.1,14,10),S('#7a4fd0',{roughness:.2}),s*.165,-.03,.405,false);e.scale.set(.9,1.25,.45);head.add(e);
  head.add(mesh(new THREE.SphereGeometry(.05,8,6),dark,s*.165,-.05,.445,false));
  head.add(mesh(new THREE.SphereGeometry(.03,6,5),S('#ffffff'),s*.14,.02,.46,false));
  const lash=mesh(new THREE.TorusGeometry(.1,.018,4,10,Math.PI),dark,s*.165,.0,.425,false);lash.scale.set(1,.9,1);head.add(lash);
  head.add(mesh(new THREE.SphereGeometry(.06,8,6),S('#ffb3c1'),s*.27,-.16,.37,false))}
 head.add(mesh(new THREE.SphereGeometry(.035,8,6),S('#d0607a'),0,-.2,.44,false));
 RIG.tails=[-1,1].map(s=>{const t=new THREE.Group();t.position.set(s*.44,.18,-.12);head.add(t);
  t.add(mesh(new THREE.SphereGeometry(.12,10,8),pur,0,.02,0));
  const a=mesh(new THREE.SphereGeometry(.2,12,10),hair,s*.08,-.35,-.02);a.scale.set(.85,2,.85);t.add(a);
  const b=mesh(new THREE.SphereGeometry(.15,10,8),hairD,s*.12,-.85,-.04);b.scale.set(.8,2,.8);t.add(b);return t});
 const flower=new THREE.Group();flower.position.set(-.32,.36,.2);head.add(flower);
 for(let i=0;i<5;i++){const p=mesh(new THREE.SphereGeometry(.09,8,6),S('#3f3fd0'),Math.cos(i*1.257)*.08,Math.sin(i*1.257)*.08,0,false);p.scale.set(1,1,.4);flower.add(p)}
 flower.add(mesh(new THREE.SphereGeometry(.04,6,5),S('#ffe066'),0,0,.03,false));
 RIG.arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.32,1.52,0);body.add(a);
  const sl=mesh(new THREE.CylinderGeometry(.1,.24,.62,14,1,true),white,0,-.3,0);sl.material.side=THREE.DoubleSide;a.add(sl);
  const cf=mesh(new THREE.TorusGeometry(.24,.04,6,16),lav,0,-.6,0);cf.rotation.x=Math.PI/2;a.add(cf);
  a.add(mesh(new THREE.SphereGeometry(.08,8,6),skin,0,-.62,0));a.rotation.z=s*.25;return a});
 RIG.feet=[-1,1].map(s=>{const f=mesh(new THREE.SphereGeometry(.13,10,8),lav,s*.18,.1,.05);f.scale.set(1,.8,1.5);body.add(f);return f});
 const bag=mesh(new THREE.BoxGeometry(.3,.3,.14),M('#8e6fd0'),.5,.95,-.1);bag.rotation.y=-.4;body.add(bag);}
P.scale.setScalar(1.05);scene.add(P);
const pShadow=new THREE.Mesh(new THREE.CircleGeometry(.65,20),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.25,depthWrite:false}));pShadow.rotation.x=-Math.PI/2;scene.add(pShadow);
const trail=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(60*3),3)),new THREE.PointsMaterial(Object.assign({color:'#d9c2ff',size:.35,map:dotTex,opacity:.8},ADD)));scene.add(trail);let trI=0;

/* ---------- bugs & dew ---------- */
const bugs=[];
function makeBug(){const b=new THREE.Group(),inner=new THREE.Group();b.add(inner);
 const shell=S(['#3d7a3a','#8a2c2c','#2c5a8a'][bugs.length%3],{metalness:.5,roughness:.3});
 const bd=mesh(new THREE.SphereGeometry(.62,16,10,0,Math.PI*2,0,Math.PI/2),shell,0,.25,0);bd.scale.set(1,.85,1.25);inner.add(bd);
 for(const s of[-1,1])inner.add(mesh(new THREE.SphereGeometry(.12,8,6),S('#111'),s*.28,.62,-.1,false));
 inner.add(mesh(new THREE.SphereGeometry(.32,12,8),M('#2a2230'),0,.35,.78));
 for(const s of[-1,1]){inner.add(mesh(new THREE.SphereGeometry(.11,8,6),S('#fff'),s*.14,.48,.98,false));inner.add(mesh(new THREE.SphereGeometry(.055,6,4),M('#111'),s*.14,.5,1.07,false));
  const an=mesh(new THREE.CylinderGeometry(.02,.02,.55,4),M('#2a2230'),s*.14,.75,.95,false);an.rotation.set(.6,0,s*.35);inner.add(an)}
 const legs=[];for(let i=0;i<6;i++){const s=i<3?-1:1,l=mesh(new THREE.CylinderGeometry(.04,.04,.5,4),M('#2a2230'),s*.6,.12,(i%3-1)*.42,false);l.rotation.z=s*1.1;inner.add(l);legs.push(l)}
 b.userData={inner,legs,tx:0,tz:0,h:0,stun:0,t:rnd(0,9)};scene.add(b);bugs.push(b)}
for(let i=0;i<8;i++)makeBug();
const dews=[],dewM=new THREE.MeshStandardMaterial({color:'#a9e6ff',emissive:'#3fb0e8',emissiveIntensity:.7,roughness:.1,metalness:.2,transparent:true,opacity:.92});
const dewG=new THREE.SphereGeometry(.26,12,10),dewT=new THREE.ConeGeometry(.19,.32,12);
for(let i=0;i<34;i++){const d=new THREE.Group();d.add(mesh(dewG,dewM,0,0,0));d.add(mesh(dewT,dewM,0,.26,0));scene.add(d);dews.push({m:d,back:0})}
const freeSpot=pad=>{let x,z,k=0;do{const a=rnd(0,7),r=rnd(8,R-3);x=Math.cos(a)*r;z=Math.sin(a)*r;k++}while(k<80&&(!okSpot(x,z,pad)||picks.some(p=>Math.hypot(p.gp.position.x-x,p.gp.position.z-z)<5)));return [x,z]};
function placeDew(d){const [x,z]=freeSpot(.5);d.m.position.set(x,1,z);d.m.visible=true;d.back=0}

const bursts=[];
function burst(p,color,n=28,spd=5){const pos=new Float32Array(n*3),vel=[];for(let i=0;i<n;i++){pos.set([p.x,p.y,p.z],i*3);vel.push(new THREE.Vector3(rnd(-1,1),rnd(.5,2),rnd(-1,1)).multiplyScalar(rnd(.6,1.4)*spd))}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const pts=new THREE.Points(geo,new THREE.PointsMaterial(Object.assign({color,size:.6,map:dotTex},ADD)));scene.add(pts);bursts.push({pts,vel,life:1.1})}

/* ---------- sound ---------- */
let ac=null,muted=false;
function tone(f,d=.15,type='sine',v=.12,w=0,f2){if(!ac||muted)return;const t=ac.currentTime+w,o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(v,t+.01);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+d+.05)}
const PENTA=[523,587,659,784,880,1046,1175];
const sfx={dew:c=>{tone(PENTA[Math.min(c,6)],.18,'sine',.09);tone(PENTA[Math.min(c,6)]*2,.12,'sine',.03,.04)},herb:()=>[0,2,4].forEach((n,i)=>tone(PENTA[n],.35,'triangle',.11,i*.08)),
 wrong:()=>{tone(311,.25,'square',.05);tone(233,.35,'square',.05,.15)},ready:()=>[0,2,4,6].forEach((n,i)=>tone(PENTA[n],.4,'triangle',.1,i*.1)),
 brew:()=>{for(let i=0;i<10;i++)tone(rnd(300,900),.25,'sine',.05,i*.07);[0,2,3,4,5,6].forEach((n,i)=>tone(PENTA[n],.5,'triangle',.11,.7+i*.1))},
 jump:()=>tone(330,.18,'square',.03,0,660),hurt:()=>tone(200,.3,'sawtooth',.06,0,80),stomp:()=>{tone(180,.12,'square',.07,0,90);tone(880,.15,'triangle',.07,.06)},
 win:()=>[0,1,2,3,4,5,6,5,6].forEach((n,i)=>tone(PENTA[n],.4,'triangle',.1,i*.12)),lose:()=>[4,3,2,1,0].forEach((n,i)=>tone(PENTA[n]/2,.5,'triangle',.09,i*.18))};
let ambT=0;
$('#sndBtn').onclick=()=>{muted=!muted;$('#sndW').style.display=muted?'none':''};

/* ---------- input ---------- */
const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'){jumpReq=true;e.preventDefault()}if(e.code==='Escape'&&state==='play')openBook()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
let jumpReq=false,joy=null,rot=null,joyV={x:0,y:0},camYaw=0,camPitch=.5;
cv.addEventListener('pointerdown',e=>{if(state!=='play')return;
 if(e.pointerType==='touch'&&e.clientX<innerWidth*.5&&!joy){joy={id:e.pointerId,x:e.clientX,y:e.clientY};const j=$('#joy');j.style.display='block';j.style.left=e.clientX+'px';j.style.top=e.clientY+'px'}
 else if(!rot)rot={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(joy&&e.pointerId===joy.id){let dx=e.clientX-joy.x,dy=e.clientY-joy.y;const l=Math.hypot(dx,dy),m=50;if(l>m){dx*=m/l;dy*=m/l}joyV={x:dx/m,y:dy/m};$('#knob').style.transform=`translate(${dx}px,${dy}px)`}
 else if(rot&&e.pointerId===rot.id){camYaw-=(e.clientX-rot.x)*.006;camPitch=Math.min(1.1,Math.max(.2,camPitch+(e.clientY-rot.y)*.004));rot.x=e.clientX;rot.y=e.clientY}});
const endPtr=e=>{if(joy&&e.pointerId===joy.id){joy=null;joyV={x:0,y:0};$('#joy').style.display='none';$('#knob').style.transform=''}if(rot&&e.pointerId===rot.id)rot=null};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
$('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jumpReq=true});

/* ---------- game state ---------- */
let state='title',hearts=3,score=0,tLeft=TIME,inv=0,vy=0,combo=0,lastDew=-9,stomps=0,dewN=0,gtime=0,lvl=0,have={},wrongN=0,brewT=0,ready=false,levelStartScore=0;
const seen=new Set();
const vel=new THREE.Vector3(),kb=new THREE.Vector3();
const Q=()=>QUESTS[lvl];
function setupLevel(){const q=Q();clearPicks();have={};HK.forEach(k=>have[k]=0);ready=false;potBeam.visible=false;
 hearts=3;tLeft=TIME;inv=0;vy=0;combo=0;P.position.set(0,0,8);P.rotation.y=0;vel.set(0,0,0);kb.set(0,0,0);camYaw=0;camPitch=.5;
 const list=[];HK.forEach(k=>{const n=q.need[k]?q.need[k]+1:1;for(let i=0;i<n;i++)list.push(k)});
 if(Object.keys(q.need).length===1)HK.filter(k=>!q.need[k]).sort(()=>Math.random()-.5).slice(0,3).forEach(k=>list.push(k));
 list.sort(()=>Math.random()-.5).forEach(k=>{const [x,z]=freeSpot(2.4);spawnPick(k,x,z)});
 dews.forEach(placeDew);
 bugs.forEach((b,i)=>{b.visible=i<4+lvl;let x,z;do{[x,z]=freeSpot(1)}while(Math.hypot(x,z-8)<12);b.position.set(x,0,z);b.userData.stun=0;b.userData.tx=x;b.userData.tz=z;b.userData.inner.scale.set(1,1,1)});
 levelStartScore=score;updQuest();updHud()}
const heartSvg=on=>`<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z" fill="${on?'#ff6b9a':'rgba(255,255,255,.25)'}"/></svg>`;
let lastHud='';
function updHud(){const s=Math.max(0,Math.ceil(tLeft)),k=hearts+'|'+score+'|'+s+'|'+lvl;if(k===lastHud)return;lastHud=k;
 $('#hearts').innerHTML=[0,1,2].map(i=>heartSvg(i<hearts)).join('');$('#lv').textContent=`ด่าน ${lvl+1}/6`;$('#sc').textContent=score+' แต้ม';$('#time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('#time').classList.toggle('low',s<=20)}
function updQuest(){const q=Q();$('#qT').textContent=q.t;$('#qS').textContent=`${q.who}: ${q.sym}`;
 $('#qList').innerHTML=Object.entries(q.need).map(([k,n])=>`<div class="chip ${have[k]>=n?'ok':''}"><i style="background:${HERBS[k].col}"></i><span>${HERBS[k].name} ${Math.min(have[k],n)}/${n}</span></div>`).join('');
 $('#qGo').textContent=ready?'ครบแล้ว! กลับไปปรุงยาที่ศาลา':''}
let toastT;function toast(t,bad){const e=$('#toast');e.textContent=t;e.classList.toggle('bad',!!bad);e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>e.style.opacity=0,bad?3200:2200)}
const v3=new THREE.Vector3();
function scr(p){v3.copy(p).project(camera);return {x:(v3.x+1)/2*innerWidth,y:(1-v3.y)/2*innerHeight,ok:v3.z<1}}
function pop(p,text,color){const s=scr(p);if(!s.ok)return;const e=document.createElement('div');e.className='pop';e.style.left=s.x+'px';e.style.top=s.y+'px';e.style.color=color;e.textContent=text;document.body.appendChild(e);setTimeout(()=>e.remove(),1050)}
const leafIcon=c=>`<circle cx="40" cy="40" r="38" fill="${c}" opacity=".18"/><path d="M20 60C20 36 36 20 62 18c0 26-16 42-42 42z" fill="${c}"/><path d="M20 60L50 30M33 47l-1-10M41 39l9-1" stroke="#1d3b2a" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
const bottleIcon=c=>`<circle cx="40" cy="40" r="38" fill="${c}" opacity=".18"/><path d="M33 12h14v6h-2v10c9 3 15 11 15 21 0 12-9 20-20 20s-20-8-20-20c0-10 6-18 15-21V18h-2z" fill="#fffaf0" stroke="#5b3fa8" stroke-width="2.5"/><path d="M22 48c6 3 12-3 18 0s12 3 18 0c0 10-8 17-18 17s-18-7-18-17z" fill="${c}"/><circle cx="34" cy="55" r="2.5" fill="#fff" opacity=".8"/><circle cx="46" cy="50" r="1.8" fill="#fff" opacity=".8"/>`;

function showIntro(){const q=Q();$('#iNo').textContent=`ด่าน ${lvl+1} จาก 6`;$('#iT').textContent=q.t;$('#iWho').textContent=q.who;$('#iSym').textContent=q.sym;
 $('#iNeed').innerHTML=Object.entries(q.need).map(([k,n])=>`<div class="chip"><i style="background:${HERBS[k].col}"></i><span>${HERBS[k].name} ${n} ต้น</span></div>`).join('');
 ['#title','#end','#book','#card','#potion'].forEach(s=>$(s).classList.add('hide'));$('#intro').classList.remove('hide');state='intro';$('#iGo').focus()}
$('#iGo').onclick=()=>{$('#intro').classList.add('hide');setupLevel();state='play';document.body.classList.add('playing');$('#hud').style.display='flex';$('#map').style.display='block';$('#quest').style.display='block';toast('มองหาลำแสงสมุนไพร เดินเข้าไปเพื่อเก็บ')};
function showCard(k){const h=HERBS[k];$('#cIcon').innerHTML=leafIcon(h.col);$('#cName').textContent=h.name;$('#cSci').textContent=h.sci;$('#cPart').textContent=h.part;$('#cUse').textContent=h.use;$('#cWarn').textContent=h.warn;$('#cFact').textContent='รู้ไหม? '+h.fact;$('#card').classList.remove('hide')}
$('#cGo').onclick=()=>{$('#card').classList.add('hide');$('#book').classList.remove('hide')};
function openBook(){if(state==='play')state='book';$('#grid').innerHTML=HK.map(k=>seen.has(k)?`<button class="slot" data-k="${k}"><svg viewBox="0 0 80 80">${leafIcon(HERBS[k].col)}</svg>${HERBS[k].name}</button>`:`<div class="slot no"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="38" fill="#cfc2e0"/><text x="40" y="52" text-anchor="middle" font-size="34" fill="#fffaf0" font-family="Mitr">?</text></svg>ยังไม่พบ</div>`).join('');
 $('#bookSub').textContent=`พบแล้ว ${seen.size} จาก ${HK.length} ชนิด แตะเพื่ออ่านการ์ดความรู้`;$('#bookClose').textContent=state==='book'?'กลับไปเล่น':'ปิด';$('#end').classList.add('hide');$('#book').classList.remove('hide')}
$('#grid').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;$('#book').classList.add('hide');showCard(b.dataset.k)};
$('#bookBtn').onclick=()=>{if(state==='play')openBook()};
$('#bookClose').onclick=()=>{$('#book').classList.add('hide');if(state==='book')state='play';else if(state==='end')$('#end').classList.remove('hide')};
$('#eBook').onclick=openBook;

function showPotion(){const q=Q();state='potion';$('#pIcon').innerHTML=bottleIcon(q.pc);$('#pNo').textContent=`ปรุงสำเร็จ ด่าน ${lvl+1} จาก 6`;$('#pT').textContent=q.potion;$('#pFor').textContent=`${q.who} อาการดีขึ้นแล้ว ขอบคุณอัญชันมาก`;
 $('#pRec').innerHTML=Object.keys(q.need).map(k=>{const h=HERBS[k];return `<div class="ing"><svg viewBox="0 0 80 80">${leafIcon(h.col)}</svg><div><b>${h.name}</b><p>${h.use}</p><p class="wn">ข้อควรระวัง: ${h.warn}</p></div></div>`}).join('');
 $('#pTip').textContent='เคล็ดลับนักปรุงยา: '+q.tip;$('#pGo').textContent=lvl<5?'ไปด่านต่อไป':'ดูผลการผจญภัย';$('#potion').classList.remove('hide');$('#pGo').focus()}
$('#pGo').onclick=()=>{$('#potion').classList.add('hide');if(lvl<5){lvl++;showIntro()}else end(true)};

function start(fromFirst){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}ac&&ac.resume&&ac.resume();
 if(fromFirst){lvl=0;score=0;stomps=0;dewN=0;wrongN=0}else score=levelStartScore;showIntro()}
$('#startBtn').onclick=()=>start(true);$('#again').onclick=()=>start(false);$('#restart').onclick=()=>start(true);
const starSvg=on=>`<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${on?'#e8a317':'#e3d6ec'}"/></svg>`;
function end(win){state='end';document.body.classList.remove('playing');$('#tag').style.display='none';
 const st=win?1+(wrongN<=3)+(stomps>=3||score>=2500):0;
 $('#eTitle').textContent=win?'ปรุงยาครบทั้ง 6 ตำรับ ชาวเกาะหายป่วยกันหมดแล้ว!':(hearts<=0?'โดนด้วงจอมซนป่วนจนหมดแรง':'ตะวันลับฟ้าก่อนปรุงยาเสร็จ');
 $('#eStars').innerHTML=win?[0,1,2].map(i=>starSvg(i<st)).join(''):'';$('#eScore').textContent=score+' แต้ม';
 $('#eStat').innerHTML=`<span>ผ่าน ${win?6:lvl} ด่าน</span><span>น้ำค้าง ${dewN}</span><span>เหยียบด้วง ${stomps}</span><span>เก็บผิด ${wrongN}</span>`;
 $('#again').style.display=win?'none':'';$('#restart').textContent=win?'เล่นใหม่อีกรอบ':'เริ่มใหม่ตั้งแต่ด่านแรก';
 (win?sfx.win:sfx.lose)();$('#end').classList.remove('hide')}

/* ---------- loop ---------- */
const clock=new THREE.Clock(),camT=new THREE.Vector3(),look=new THREE.Vector3();
let walkPh=0,shake=0;
function collide(p,rad){for(const o of OBST){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),m=o.r+rad;if(d<m&&d>0){p.x=o.x+dx/d*m;p.z=o.z+dz/d*m}}
 const dx=p.x-POND.x,dz=p.z-POND.z,d=Math.hypot(dx,dz),pr=POND.r+rad*.3;if(d<pr){p.x=POND.x+dx/d*pr;p.z=POND.z+dz/d*pr}
 const r=Math.hypot(p.x,p.z);if(r>R-1.5){p.x*=(R-1.5)/r;p.z*=(R-1.5)/r}}
function tick(){requestAnimationFrame(tick);const dt=Math.min(clock.getDelta(),.05);gtime+=dt;uT.value=gtime;
 for(let i=0;i<FF;i++){const b=ffBase[i];ffPos[i*3]=b[0]+Math.sin(gtime*.5+b[3])*1.2;ffPos[i*3+1]=b[1]+Math.sin(gtime*.9+b[3]*2)*.5;ffPos[i*3+2]=b[2]+Math.cos(gtime*.4+b[3])*1.2}ffGeo.attributes.position.needsUpdate=true;
 picks.forEach(p=>{const s=1+Math.sin(gtime*3+p.seed)*.12;p.ring.scale.set(s,s,s);p.orb.position.y=2.6+Math.sin(gtime*2+p.seed)*.25;p.beam.material.opacity=.12+Math.sin(gtime*2+p.seed)*.05});
 dews.forEach((d,i)=>{if(d.m.visible){d.m.rotation.y+=dt*2;d.m.position.y=1+Math.sin(gtime*2.5+i)*.18}});
 const gs=ready?4.5+Math.sin(gtime*5)*.8:2.6+Math.sin(gtime*2)*.3;potGlow.scale.setScalar(gs);potLiquid.material.color.setHSL(.75+Math.sin(gtime)*.04,.75,.62+Math.sin(gtime*3)*.05);
 if(ready)potBeam.material.opacity=.18+Math.sin(gtime*4)*.08;
 if(Math.random()<dt*6)burst(new THREE.Vector3(rnd(-.5,.5),2.8,rnd(-.5,.5)),'#c9a8ff',2,1.2);
 for(let k=bursts.length-1;k>=0;k--){const b=bursts[k];b.life-=dt;const a=b.pts.geometry.attributes.position;for(let i=0;i<b.vel.length;i++){b.vel[i].y-=9*dt;a.array[i*3]+=b.vel[i].x*dt;a.array[i*3+1]+=b.vel[i].y*dt;a.array[i*3+2]+=b.vel[i].z*dt}a.needsUpdate=true;b.pts.material.opacity=Math.max(0,Math.min(1,b.life));if(b.life<=0){scene.remove(b.pts);b.pts.geometry.dispose();b.pts.material.dispose();bursts.splice(k,1)}}
 if(ac&&!muted&&state==='play'){ambT-=dt;if(ambT<=0){ambT=rnd(.35,.9);if(Math.random()<.6)tone(PENTA[Math.floor(rnd(0,5))]/2,.6,'triangle',.018)}}

 const moving=state==='play';
 if(state==='brew'){brewT-=dt;if(Math.random()<dt*30)burst(new THREE.Vector3(0,2.9,0),['#c9a8ff','#ffe27a','#9ff0c0'][Math.floor(rnd(0,3))],6,4);if(brewT<=0)showPotion()}
 if(moving){
  tLeft-=dt;if(tLeft<=0){tLeft=0;end(false)}
  let ix=0,iz=0;if(keys.KeyW||keys.ArrowUp)iz-=1;if(keys.KeyS||keys.ArrowDown)iz+=1;if(keys.KeyA||keys.ArrowLeft)ix-=1;if(keys.KeyD||keys.ArrowRight)ix+=1;
  if(keys.KeyQ)camYaw+=dt*1.8;if(keys.KeyE)camYaw-=dt*1.8;
  ix+=joyV.x;iz+=joyV.y;const il=Math.hypot(ix,iz);if(il>1){ix/=il;iz/=il}
  const fx=-Math.sin(camYaw),fz=-Math.cos(camYaw),rx=Math.cos(camYaw),rz=-Math.sin(camYaw);
  const mx=(rx*ix-fx*iz)*9,mz=(rz*ix-fz*iz)*9,k=1-Math.exp(-12*dt);vel.x+=(mx-vel.x)*k;vel.z+=(mz-vel.z)*k;
  kb.multiplyScalar(Math.exp(-6*dt));
  P.position.x+=(vel.x+kb.x)*dt;P.position.z+=(vel.z+kb.z)*dt;
  if(jumpReq&&P.position.y<=.001){vy=11;sfx.jump()}jumpReq=false;
  vy-=30*dt;P.position.y=Math.max(0,P.position.y+vy*dt);if(P.position.y===0)vy=Math.max(vy,0);
  collide(P.position,.6);
  const sp=Math.hypot(vel.x,vel.z);if(sp>.5){const ta=Math.atan2(vel.x,vel.z);let d=ta-P.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));P.rotation.y+=d*Math.min(1,dt*12)}
  walkPh+=dt*sp*1.5;const air=P.position.y>.01,w=Math.min(1,sp/4);
  RIG.feet.forEach((f,i)=>{f.position.z=.05+(air?(i?.12:-.08):Math.sin(walkPh+i*Math.PI)*.25*w);f.position.y=.1+(air?.05:Math.max(0,Math.cos(walkPh+i*Math.PI))*.08*w)});
  RIG.arms.forEach((a,i)=>{const s=i?1:-1;a.rotation.x=air?-.4:Math.sin(walkPh+i*Math.PI)*.6*w;a.rotation.z=s*(air?.9:.25+w*.1)});
  RIG.tails.forEach((t,i)=>{t.rotation.x=.15+w*.45+(air?-.3:Math.sin(walkPh*2)*.08);t.rotation.z=(i?1:-1)*(.08+Math.sin(gtime*2+i)*.05)});
  body.position.y=air?0:Math.abs(Math.sin(walkPh))*.07*w;body.rotation.x=w*.08;RIG.skirt.scale.set(1+Math.sin(walkPh*2)*.03*w,1,1-Math.sin(walkPh*2)*.03*w);
  inv=Math.max(0,inv-dt);P.visible=inv>0?Math.floor(gtime*14)%2===0:true;
  pShadow.position.set(P.position.x,.05,P.position.z);pShadow.material.opacity=.25/(1+P.position.y*.4);
  if(sp>3||air){const a=trail.geometry.attributes.position;a.setXYZ(trI,P.position.x+rnd(-.3,.3),P.position.y+rnd(.3,1.4),P.position.z+rnd(-.3,.3));trI=(trI+1)%60;a.needsUpdate=true}

  dews.forEach(d=>{if(!d.m.visible){d.back-=dt;if(d.back<=0)placeDew(d);return}if(Math.hypot(d.m.position.x-P.position.x,d.m.position.z-P.position.z)<1.25&&P.position.y<2.2){d.m.visible=false;d.back=25;combo=gtime-lastDew<1.6?Math.min(combo+1,5):1;lastDew=gtime;const pts=10*combo;score+=pts;dewN++;sfx.dew(combo);burst(d.m.position,'#bfefff',14);pop(d.m.position,combo>1?`+${pts} ต่อเนื่อง x${combo}`:`+${pts}`,'#d6f6ff')}});

  const q=Q();let near=null,nd=1e9;
  for(let i=picks.length-1;i>=0;i--){const p=picks[i],d=Math.hypot(p.gp.position.x-P.position.x,p.gp.position.z-P.position.z);if(d<nd){nd=d;near=p}
   if(d<2){const h=HERBS[p.k],firstSeen=!seen.has(p.k);seen.add(p.k);const pos=p.gp.position.clone().setY(1.5);scene.remove(p.gp);picks.splice(i,1);if(near===p){near=null;nd=1e9}
    if(q.need[p.k]){const n=q.need[p.k];if(have[p.k]<n){have[p.k]++;score+=100;sfx.herb();burst(pos,h.col,36);pop(pos,`+100 ${h.name}`,'#fff2b0');toast(`${h.name}: ${h.short}`+(firstSeen?' (เพิ่มในสมุดแล้ว)':''))}
     else{score+=20;sfx.dew(2);pop(pos,'+20 สำรองไว้','#fff')}
     const ok=Object.entries(q.need).every(([kk,nn])=>have[kk]>=nn);if(ok&&!ready){ready=true;potBeam.visible=true;sfx.ready();setTimeout(()=>toast('ครบตำรับแล้ว! รีบกลับไปปรุงยาที่หม้อยาในศาลา'),600)}updQuest()}
    else{wrongN++;tLeft=Math.max(1,tLeft-8);combo=0;sfx.wrong();burst(pos,'#888',16,3);pop(pos,'-8 วินาที','#ffb3b3');toast(`ยังไม่ใช่! ${h.name} ${h.short} ไม่ตรงกับอาการนี้`,true)}}}
  const tg=$('#tag');if(near&&nd<10){const s=scr(v3.set(near.gp.position.x,3.5,near.gp.position.z));if(s.ok){tg.style.display='block';tg.style.left=s.x+'px';tg.style.top=s.y+'px';tg.textContent=HERBS[near.k].name}else tg.style.display='none'}
  else if(ready&&Math.hypot(P.position.x,P.position.z)<14){const s=scr(v3.set(0,4.5,0));if(s.ok){tg.style.display='block';tg.style.left=s.x+'px';tg.style.top=s.y+'px';tg.textContent='หม้อปรุงยา'}}else tg.style.display='none';
  if(ready&&Math.hypot(P.position.x,P.position.z)<6.6){state='brew';brewT=1.6;tg.style.display='none';sfx.brew();score+=200+Math.ceil(tLeft)*3;pop(v3.set(0,4,0).clone(),'ปรุงยาสำเร็จ!','#e9d6ff')}

  bugs.forEach(b=>{if(!b.visible)return;const u=b.userData;u.t+=dt;
   if(u.stun>0){u.stun-=dt;u.inner.scale.set(1.25,.35,1.25);if(u.stun<=0)u.inner.scale.set(1,1,1);return}
   const dx=P.position.x-b.position.x,dz=P.position.z-b.position.z,d=Math.hypot(dx,dz);let tx,tz,spd;
   if(d<10&&inv<=0&&Math.hypot(P.position.x,P.position.z)>6){tx=P.position.x;tz=P.position.z;spd=5+lvl*.2}else{if(Math.hypot(u.tx-b.position.x,u.tz-b.position.z)<1||u.t>6){u.t=0;const a=rnd(0,7),r=rnd(9,42);u.tx=Math.cos(a)*r;u.tz=Math.sin(a)*r}tx=u.tx;tz=u.tz;spd=2.6}
   const ta=Math.atan2(tx-b.position.x,tz-b.position.z);let da=ta-u.h;da=Math.atan2(Math.sin(da),Math.cos(da));u.h+=da*Math.min(1,dt*4);b.rotation.y=u.h;
   b.position.x+=Math.sin(u.h)*spd*dt;b.position.z+=Math.cos(u.h)*spd*dt;collide(b.position,.7);
   u.legs.forEach((l,i)=>l.rotation.x=Math.sin(gtime*spd*4+i*2)*.5);u.inner.position.y=Math.abs(Math.sin(gtime*spd*2))*.05;
   if(d<1.3){if(P.position.y>.45&&vy<0){u.stun=4;vy=12;stomps++;score+=50;sfx.stomp();burst(b.position.clone().setY(.6),'#ffd23f',22);pop(b.position.clone().setY(1.5),'+50 เหยียบด้วง!','#ffe27a')}
    else if(P.position.y<.45&&inv<=0){hearts--;inv=1.8;sfx.hurt();shake=.35;kb.set(dx/(d||1)*16,0,dz/(d||1)*16);vy=6;if(hearts<=0)end(false);else toast('โอ๊ย! ด้วงจอมซนชน ลองกระโดดเหยียบดูสิ',true)}}});
  updHud();
 }
 if(state==='title'){const a=gtime*.08;camera.position.set(Math.sin(a)*46,19,Math.cos(a)*46);camera.lookAt(0,3,0);
  P.position.set(0,0,7.5);P.rotation.y=gtime*.3;RIG.arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.3+Math.sin(gtime*2)*.1)})}
 else{const d=12.5,h=d*Math.sin(camPitch),hd=d*Math.cos(camPitch);camT.set(P.position.x+Math.sin(camYaw)*hd,P.position.y*.5+h+1.5,P.position.z+Math.cos(camYaw)*hd);
  camera.position.lerp(camT,1-Math.exp(-8*dt));if(shake>0){shake-=dt;camera.position.x+=rnd(-.3,.3);camera.position.y+=rnd(-.3,.3)}
  look.set(P.position.x,P.position.y*.6+1.7,P.position.z);camera.lookAt(look)}
 if(state!=='title'){const cx=camera.position.x,cz=camera.position.z,px=P.position.x,pz=P.position.z,vx=px-cx,vz=pz-cz,L=vx*vx+vz*vz;
  TREES.forEach(t=>{let u=((t.x-cx)*vx+(t.z-cz)*vz)/L;let tgt=1;if(u>-.1&&u<.95){u=Math.max(0,u);const ex=cx+vx*u-t.x,ez=cz+vz*u-t.z;if(ex*ex+ez*ez<9)tgt=.22}
   if(Math.abs(t.o-tgt)>.01){t.o+=(tgt-t.o)*Math.min(1,dt*8);t.mats.forEach(m=>{m.opacity=t.o;m.depthWrite=t.o>.9})}})}
 renderer.render(scene,camera);
 if(state==='play')drawMap()}
const mc=$('#map').getContext('2d');
function drawMap(){const SZ=224,c=SZ/2,k=c/(R+2)*1.35,ca=Math.cos(camYaw),sa=Math.sin(camYaw),m=(x,z)=>{const dx=x-P.position.x,dz=z-P.position.z;return[c+(dx*ca-dz*sa)*k,c+(dx*sa+dz*ca)*k]};
 mc.clearRect(0,0,SZ,SZ);mc.save();mc.beginPath();mc.arc(c,c,c,0,7);mc.clip();mc.fillStyle='#5b8fae';mc.fillRect(0,0,SZ,SZ);
 let [x,y]=m(0,0);mc.fillStyle='#78b24f';mc.beginPath();mc.arc(x,y,R*k,0,7);mc.fill();
 [x,y]=m(POND.x,POND.z);mc.fillStyle='#3f8aa3';mc.beginPath();mc.arc(x,y,POND.r*k,0,7);mc.fill();
 [x,y]=m(0,0);mc.fillStyle=ready?'#b48cff':'#b8322a';mc.beginPath();mc.arc(x,y,ready?9+Math.sin(gtime*6)*2:6,0,7);mc.fill();
 bugs.forEach(b=>{if(!b.visible)return;[x,y]=m(b.position.x,b.position.z);mc.fillStyle=b.userData.stun>0?'#999':'#2a1530';mc.beginPath();mc.arc(x,y,5,0,7);mc.fill()});
 picks.forEach(p=>{[x,y]=m(p.gp.position.x,p.gp.position.z);const d=Math.hypot(x-c,y-c);if(d>c-9){x=c+(x-c)/d*(c-9);y=c+(y-c)/d*(c-9)}mc.fillStyle=HERBS[p.k].col;mc.strokeStyle='#fff';mc.lineWidth=2.5;mc.beginPath();mc.arc(x,y,7,0,7);mc.fill();mc.stroke()});
 mc.fillStyle='#fff';mc.beginPath();mc.moveTo(c,c-12);mc.lineTo(c+8,c+8);mc.lineTo(c,c+4);mc.lineTo(c-8,c+8);mc.fill();mc.restore();
 mc.strokeStyle='rgba(255,250,240,.9)';mc.lineWidth=5;mc.beginPath();mc.arc(c,c,c-2.5,0,7);mc.stroke()}
$('#load').remove();tick();
}
