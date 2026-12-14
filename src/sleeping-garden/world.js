const WORLD={};
/* ===== โลกของเกม: เกาะลอยฟ้า (ต่อยอดจากฉากทดลอง isometric) ===== */
/* ---------------- ค่าพื้นฐาน ---------------- */
const SIZE=20;                // เกาะกว้าง 40x40 หน่วย (-20..20)
const PLATEAU=5.2;            // ความสูงเนินหลังน้ำตก
const WL=-0.3,WU=4.75;        // ระดับน้ำล่าง / บน
const rnd=(()=>{let s=20261214;return()=>(s=(s*16807)%2147483647)/2147483647})();
const R=(a,b)=>a+rnd()*(b-a);
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const lerp=(a,b,t)=>a+(b-a)*t;
function noise(x,z){return Math.sin(x*.35+Math.cos(z*.27))*.5+Math.sin(z*.41+x*.13)*.35+Math.sin((x+z)*.9)*.12}

/* เส้นทางลำธาร (x,z,ระดับน้ำ) จากเนินหลัง ผ่านน้ำตก ลงบึง แล้วไหลออกขอบเกาะด้านหน้า */
const RIVER=[[-21,-13.5,WU],[-16,-11.6,WU],[-12,-9.6,WU],[-9.2,-8.2,WU],[-7.9,-7.3,WU],[-5.6,-5.2,WL],[-3.6,-3.6,WL],[-.6,.2,WL],[2.2,3.6,WL],[4.6,7.6,WL],[7.6,10.8,WL],[11.4,14.2,WL],[15.2,17.6,WL],[18.6,21,WL]];
const POND={x:-3.2,z:-3.0,r:2.9};
function riverInfo(x,z){let best=1e9,wy=WL,tt=0,si=0;
  for(let i=0;i<RIVER.length-1;i++){const a=RIVER[i],b=RIVER[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz;
    let t=((x-a[0])*dx+(z-a[1])*dz)/L;t=Math.max(0,Math.min(1,t));const px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz);
    if(d<best){best=d;wy=lerp(a[2],b[2],t);tt=t;si=i}}
  return {d:best,wy,seg:si,t:tt}}
function baseH(x,z){const s=-(x+z);let h=PLATEAU*ss(10.5,13.8,s)+noise(x,z)*.16+ss(15,26,s)*1.4*(.6+.4*Math.sin(x*.5));
  // คันนาด้านขวาหน้า ต่ำลงเล็กน้อย
  return h}
function H(x,z){let h=baseH(x,z);const ri=riverInfo(x,z);
  const bed=ri.wy-.55;const w=ri.seg>=4&&ri.seg<=5?1.25:1.05;
  h=Math.min(h,lerp(bed,h,ss(w,w+1.1,ri.d)));
  const pd=Math.hypot(x-POND.x,z-POND.z);h=Math.min(h,lerp(WL-.6,h,ss(POND.r-.6,POND.r+.9,pd)));
  // นาข้าว
  if(inPaddy(x,z))h=Math.min(h,-.05);
  return h}
const PADDY={x0:10,x1:17.5,z0:-1,z1:7.5};
function inPaddy(x,z){return x>PADDY.x0&&x<PADDY.x1&&z>PADDY.z0&&z<PADDY.z1}
function nearWater(x,z,m){const ri=riverInfo(x,z);return ri.d<1.6+(m||0)||Math.hypot(x-POND.x,z-POND.z)<POND.r+.5+(m||0)}
/* ทางเดินดิน */
const PATH=[[9.5,-1.5],[8.2,3],[7.2,7.2],[6.4,10.4],[5.2,11.8],[2.5,12.6],[-1,12.2],[-4.5,10.8],[-8,9.6]];
const PATH2=[[9.5,-1.5],[5,-1],[1.5,-.5],[-.5,-2.8]];
function pathD(x,z,P){let best=1e9;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz;let t=((x-a[0])*dx+(z-a[1])*dz)/L;t=Math.max(0,Math.min(1,t));best=Math.min(best,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return best}

/* ---------------- renderer ---------------- */
const cv=$('#c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,isTouch?1.75:2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog('#f1b47a',95,190);
const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,400);
const AZ0=Math.PI/4-.42;const CAM={az:AZ0,el:.6,zoom:1,dist:120,target:new THREE.Vector3(0,1,1.5)};
let viewH=36;
function placeCam(){const c=CAM;camera.position.set(c.target.x+Math.cos(c.el)*Math.cos(c.az)*c.dist,c.target.y+Math.sin(c.el)*c.dist,c.target.z+Math.cos(c.el)*Math.sin(c.az)*c.dist);camera.lookAt(c.target);
  const asp=innerWidth/innerHeight;viewH=asp<1?Math.min(80,35/Math.max(asp,.45)):34;const h=viewH/2/c.zoom;camera.left=-h*asp;camera.right=h*asp;camera.top=h;camera.bottom=-h;camera.updateProjectionMatrix()}
function resize(){renderer.setSize(innerWidth,innerHeight,false);placeCam();buildRays()}

/* ---------------- แสง ---------------- */
const hemi=new THREE.HemisphereLight('#ffe2b0','#5d6a3a',.62);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffbe6e',2.1);sun.position.set(-34,26,6);sun.target.position.set(2,0,2);scene.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(isTouch?1536:2048,isTouch?1536:2048);
Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:110});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
const fill=new THREE.DirectionalLight('#9fb6ff',.28);fill.position.set(20,14,30);scene.add(fill);

/* ---------------- ตัวช่วยสร้างวัสดุและพื้นผิว ---------------- */
const matCache={};
function M(c,o){const k=c+JSON.stringify(o||{});if(!matCache[k])matCache[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.88,metalness:0},o||{}));return matCache[k]}
function mesh(g,m,x,y,z,cast){const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=cast!==false;o.receiveShadow=true;return o}
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
const dotTex=canvasTex(64,64,(g,w)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
dotTex.encoding=THREE.LinearEncoding;
const plankTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8a5530';g.fillRect(0,0,w,h);
  for(let i=0;i<8;i++){g.fillStyle=`hsl(${22+R(-3,3)},${42+R(-6,6)}%,${30+R(-5,6)}%)`;g.fillRect(i*32+1,0,30,h);g.fillStyle='rgba(40,18,6,.55)';g.fillRect(i*32,0,2,h);
    for(let k=0;k<6;k++){g.strokeStyle='rgba(60,30,12,.25)';g.beginPath();const x=i*32+R(4,28);g.moveTo(x,0);g.bezierCurveTo(x+R(-4,4),h*.3,x+R(-4,4),h*.7,x,h);g.stroke()}}
  // ฝาปะกน: กรอบไม้
  g.strokeStyle='rgba(50,22,8,.7)';g.lineWidth=6;for(let y=0;y<h;y+=128)for(let x=0;x<w;x+=64)g.strokeRect(x+3,y+3,58,122)},[2,1]);
const thatchTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8a6232';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=16){for(let i=0;i<90;i++){const x=R(0,w);g.strokeStyle=`hsla(${32+R(-6,8)},${45+R(-10,15)}%,${R(30,58)}%,.9)`;g.lineWidth=R(1,2.4);g.beginPath();g.moveTo(x,y-2);g.lineTo(x+R(-3,3),y+R(14,22));g.stroke()}
    g.fillStyle='rgba(40,20,5,.35)';g.fillRect(0,y+14,w,3)}},[3,3]);
const weaveTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#d9b06a';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8){g.fillStyle=((i+j)/8)%2?'#c79a52':'#e6c27e';g.fillRect(i,j,8,4)}},[2,2]);
const gableTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#7a4826';g.fillRect(0,0,w,h);
  // หน้าจั่วลายรัศมี (ใบปรือ)
  g.strokeStyle='rgba(255,210,150,.55)';g.lineWidth=3;for(let a=-80;a<=80;a+=10){const r=a*Math.PI/180;g.beginPath();g.moveTo(w/2,h);g.lineTo(w/2+Math.sin(r)*h*1.3,h-Math.cos(r)*h*1.3);g.stroke()}
  g.fillStyle='#f0c070';g.beginPath();g.arc(w/2,h,40,Math.PI,0);g.fill();g.fillStyle='#7a4826';g.beginPath();g.arc(w/2,h,28,Math.PI,0);g.fill()});
const bambooTex=canvasTex(32,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#6f8f2a');gr.addColorStop(.5,'#b9cf5a');gr.addColorStop(1,'#5d7a22');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=42){g.fillStyle='#4d6418';g.fillRect(0,y,w,4);g.fillStyle='rgba(255,255,200,.5)';g.fillRect(0,y+4,w,2)}},[1,3]);

/* ---------------- พื้นเกาะ ---------------- */
{const N=120,geo=new THREE.PlaneGeometry(SIZE*2,SIZE*2,N,N);geo.rotateX(-Math.PI/2);
 const pos=geo.attributes.position,col=[];const c=new THREE.Color();
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),h=H(x,z);pos.setY(i,h);
   const ri=riverInfo(x,z),pd=Math.min(pathD(x,z,PATH),pathD(x,z,PATH2)),slope=ss(10.6,11.4,-(x+z))*(1-ss(13,13.8,-(x+z)));
   const n=noise(x*2.1,z*2.3);
   c.setHSL(.25+n*.025+ss(-2,6,h)*.02,.6,.3+n*.05+ (h>3?.03:0));
   if(ri.d<2.4||Math.hypot(x-POND.x,z-POND.z)<POND.r+1.1)c.lerp(new THREE.Color('#6b7a3a'),.5*(1-ss(1.3,2.4,ri.d)));
   if(h<ri.wy-.05||h<WL)c.set('#7c6a48');
   if(pd<1)c.lerp(new THREE.Color('#c79a62'),ss(1,.45,pd));
   if(slope>.15){const band=.5+.5*Math.sin(h*5.5+n*2);c.lerp(new THREE.Color().setHSL(.07,.22,.26+band*.12),Math.min(1,slope*1.1))}
   if(inPaddy(x,z))c.set('#6b5a34');
   col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
 const g=mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}),0,0,0,false);scene.add(g);g.name='ground';window.GROUND=g;
 // ผนังดินรอบเกาะ (ชั้นดิน)
 const skirtTex=canvasTex(512,128,(g2,w,h)=>{const gr=g2.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#6a8a32');gr.addColorStop(.06,'#7a5a36');gr.addColorStop(.35,'#9a6a40');gr.addColorStop(.55,'#835a38');gr.addColorStop(.75,'#a77a4a');gr.addColorStop(1,'#5e3e26');g2.fillStyle=gr;g2.fillRect(0,0,w,h);
   for(let i=0;i<160;i++){g2.fillStyle=`rgba(${R(60,140)|0},${R(40,90)|0},${R(20,50)|0},.5)`;g2.beginPath();g2.ellipse(R(0,w),R(12,h),R(2,9),R(1.5,5),0,0,7);g2.fill()}});
 const sides=[[[-SIZE,SIZE],[SIZE,SIZE]],[[SIZE,SIZE],[SIZE,-SIZE]],[[SIZE,-SIZE],[-SIZE,-SIZE]],[[-SIZE,-SIZE],[-SIZE,SIZE]]];
 const DEPTH=-6.5;
 sides.forEach(([a,b])=>{const seg=N,v=[],uv=[],idx=[];for(let i=0;i<=seg;i++){const t=i/seg,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);const top=H(x,z),bot=DEPTH-Math.abs(Math.sin(t*9))*.8-Math.sin(t*23)*.4;v.push(x,top,z,x,bot,z);uv.push(t*4,1,t*4,0)}
   for(let i=0;i<seg;i++){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
   const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));sg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));sg.setIndex(idx);sg.computeVertexNormals();
   const tex=skirtTex.clone();tex.needsUpdate=true;tex.wrapS=THREE.RepeatWrapping;
   const m=new THREE.MeshStandardMaterial({map:tex,roughness:1,side:THREE.DoubleSide});const o=new THREE.Mesh(sg,m);o.receiveShadow=true;scene.add(o)});
 const bottom=mesh(new THREE.PlaneGeometry(SIZE*2,SIZE*2),M('#4a3020'),0,DEPTH-.6,0,false);bottom.rotation.x=Math.PI/2;scene.add(bottom);
}

/* ---------------- น้ำ ---------------- */
const waterUniforms={time:{value:0},deep:{value:new THREE.Color('#2f7f86')},shallow:{value:new THREE.Color('#7fd0c0')},glint:{value:new THREE.Color('#fff0c0')}};
function waterMat(speed,opacity,foam){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:Object.assign({spd:{value:speed},op:{value:opacity||.9},foam:{value:foam||0}},waterUniforms),
  vertexShader:'varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float time,spd,op,foam;uniform vec3 deep,shallow,glint;varying vec2 vUv;varying vec3 vW;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float e=abs(vUv.x-.5)*2.;vec3 c=mix(deep,shallow,smoothstep(.2,1.,e));
   vec2 q=vec2(vUv.x*4.,vUv.y-time*spd);float s=n(q*vec2(1.,3.))*.6+n(q*vec2(2.,7.)+3.)*.4;
   float st=smoothstep(.62,.8,s);c=mix(c,glint,st*.75);
   float sp=smoothstep(.93,.99,n(vW.xz*3.+vec2(time*.6,-time*.4)));c+=glint*sp*.8;
   c=mix(c,vec3(1.),smoothstep(.82,1.,e)*.6);c=mix(c,vec3(1.,.98,.92),foam*(.35+.5*s));gl_FragColor=vec4(c,op);}`})}
function ribbon(points,widthFn,y0,mat){// points: [x,z,y]
  const v=[],uv=[],idx=[];let acc=0;
  for(let i=0;i<points.length;i++){const p=points[i],q=points[Math.min(i+1,points.length-1)],o=points[Math.max(i-1,0)];
    let dx=q[0]-o[0],dz=q[1]-o[1];const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;const w=widthFn(i/(points.length-1));
    if(i>0)acc+=Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1],p[2]-points[i-1][2]);
    v.push(p[0]-dz*w,p[2]+y0,p[1]+dx*w,p[0]+dz*w,p[2]+y0,p[1]-dx*w);uv.push(0,acc*.25,1,acc*.25)}
  for(let i=0;i<points.length-1;i++){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.renderOrder=2;return m}
function sampleRiver(a,b,step){const out=[];for(let i=a;i<b;i++){const p=RIVER[i],q=RIVER[i+1];const n=Math.max(2,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/step));for(let k=0;k<n;k++){const t=k/n;out.push([lerp(p[0],q[0],t),lerp(p[1],q[1],t),lerp(p[2],q[2],t)])}}out.push(RIVER[b].slice());return out}
// Catmull-Rom smoothing
function smooth(P,div){const out=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];for(let k=0;k<div;k++){const t=k/div,t2=t*t,t3=t2*t;out.push([0,1,2].map(j=>.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)))}}out.push(P[P.length-1]);return out}
const upper=smooth(RIVER.slice(0,5),6),fall=[RIVER[4],[lerp(RIVER[4][0],RIVER[5][0],.15),lerp(RIVER[4][1],RIVER[5][1],.15),WU-.25],[lerp(RIVER[4][0],RIVER[5][0],.5),lerp(RIVER[4][1],RIVER[5][1],.5),2.2],RIVER[5]],lower=smooth(RIVER.slice(5),8);
lower[0][2]=WL;
scene.add(ribbon(upper,()=>1.25,0,waterMat(.35)));
const fallMesh=ribbon(fall,()=>1.15,.05,waterMat(2.4,.95,1.));scene.add(fallMesh);
scene.add(ribbon(lower,t=>1.25+Math.sin(t*14)*.12,0,waterMat(.45)));
{const pm=waterMat(.08);const pg=new THREE.CircleGeometry(POND.r+.4,40);pg.rotateX(-Math.PI/2);const uv=pg.attributes.uv;for(let i=0;i<uv.count;i++){const x=pg.attributes.position.getX(i),z=pg.attributes.position.getZ(i);const r=Math.hypot(x,z)/(POND.r+.4);uv.setXY(i,.5+r*.5,Math.atan2(z,x)*.6)}
 const o=new THREE.Mesh(pg,pm);o.position.set(POND.x,WL+.01,POND.z);o.renderOrder=2;scene.add(o);o.userData.info='pond';WORLD.pond=o}
// สายน้ำตกตกจากขอบเกาะด้านหน้า
{const e=lower[lower.length-1];const p=[[e[0]-.3,e[1]-.3,WL],[e[0],e[1],WL-.2],[e[0]+.15,e[1]+.15,-3.5],[e[0]+.2,e[1]+.2,-9]];const o=ribbon(p,()=>1.0,0,waterMat(2.2,.85,.7));scene.add(o)}

/* ---------------- ประกอบพืชพรรณ (instanced) ---------------- */
const dummy=new THREE.Object3D();
function instanced(geo,mat,list,shadow){const im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((f,i)=>{dummy.position.set(f.x,f.y,f.z);dummy.rotation.set(f.rx||0,f.ry||0,f.rz||0);dummy.scale.set(f.sx||f.s||1,f.sy||f.s||1,f.sz||f.s||1);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);if(f.c)im.setColorAt(i,new THREE.Color(f.c))});
  if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=shadow!==false;im.receiveShadow=true;scene.add(im);return im}
const occupied=[];// พื้นที่ห้ามวางหญ้า
const freeAt=(x,z,pad)=>!nearWater(x,z,pad||0)&&pathD(x,z,PATH)>1.1&&pathD(x,z,PATH2)>1.1&&!inPaddy(x,z)&&!occupied.some(o=>Math.hypot(x-o[0],z-o[1])<o[2]);
const solidAreas=[];// สำหรับให้อัญชันเดินไม่ชน

/* ---------------- เรือนไทย ---------------- */
const HOUSE={x:10.5,z:-7.5,ry:-Math.PI/4+.12};
occupied.push([HOUSE.x,HOUSE.z,6.2]);solidAreas.push([HOUSE.x,HOUSE.z,3.4]);
{const g=new THREE.Group();g.position.set(HOUSE.x,H(HOUSE.x,HOUSE.z)-.05,HOUSE.z);g.rotation.y=HOUSE.ry;scene.add(g);
 const wood=M('#6e4224'),woodL=M('#9a6538'),dark=M('#2d1a10'),plank=new THREE.MeshStandardMaterial({map:plankTex,roughness:.85});
 const FL=1.7;// ใต้ถุนสูง
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){g.add(mesh(new THREE.CylinderGeometry(.13,.16,FL+.05,8),wood,i*2.1,FL/2,j*1.55))}
 for(let i=-1;i<=1;i++)g.add(mesh(new THREE.CylinderGeometry(.11,.13,FL,8),wood,i*1.6,FL/2,3.4));
 g.add(mesh(new THREE.BoxGeometry(5,.2,3.7),woodL,0,FL,0));
 g.add(mesh(new THREE.BoxGeometry(4.2,.16,2.5),woodL,0,FL-.08,3.1)); // ชาน
 // ราวชาน
 for(let i=-4;i<=4;i++)g.add(mesh(new THREE.BoxGeometry(.08,.5,.08),wood,i*.5,FL+.3,4.3));
 g.add(mesh(new THREE.BoxGeometry(4.2,.08,.1),wood,0,FL+.55,4.3));
 // ตัวเรือน (ผนังสอบเข้า)
 const wall=mesh(new THREE.CylinderGeometry(2.7,3,2.1,4,1,false,Math.PI/4),plank,0,FL+1.15,0);wall.scale.set(1,1,.7);g.add(wall);
 // ประตู หน้าต่าง
 g.add(mesh(new THREE.BoxGeometry(.9,1.5,.1),dark,0,FL+.85,1.5));
 g.add(mesh(new THREE.BoxGeometry(1.05,1.62,.06),M('#c8954e'),0,FL+.88,1.47,false));
 for(const s of[-1,1]){g.add(mesh(new THREE.BoxGeometry(.7,.6,.1),dark,s*1.4,FL+1.25,1.5));const sh=mesh(new THREE.BoxGeometry(.36,.66,.05),M('#a8743e'),s*1.4+s*.55,FL+1.25,1.53);sh.rotation.y=s*.5;g.add(sh)}
 // หลังคาทรงจั่วสูงแบบไทย
 const rp=new THREE.MeshStandardMaterial({map:thatchTex,roughness:.95,side:THREE.DoubleSide});
 const pitch=1.02,len=3.1,RL=6.4,ridgeY=FL+2.2+Math.sin(pitch)*len;
 for(const s of[-1,1]){const r=mesh(new THREE.BoxGeometry(RL,.14,len),rp,0,FL+2.2+Math.sin(pitch)*len/2,s*Math.cos(pitch)*len/2);r.rotation.x=s*pitch;g.add(r)}
 {const rg=mesh(new THREE.CylinderGeometry(.1,.1,RL+.3,8),wood,0,ridgeY,0);rg.rotation.z=Math.PI/2;g.add(rg)}
 // หน้าจั่ว
 const tri=new THREE.Shape();const bw=Math.cos(pitch)*len*.92;tri.moveTo(-bw,0);tri.lineTo(bw,0);tri.lineTo(0,Math.sin(pitch)*len*.92);tri.lineTo(-bw,0);
 const tg=new THREE.ShapeGeometry(tri);const uvs=tg.attributes.uv;for(let i=0;i<uvs.count;i++){uvs.setXY(i,(tg.attributes.position.getX(i)+bw)/(2*bw),tg.attributes.position.getY(i)/(Math.sin(pitch)*len))}
 for(const s of[-1,1]){const gm=mesh(tg,new THREE.MeshStandardMaterial({map:gableTex,roughness:.8,side:THREE.DoubleSide}),s*2.75,FL+2.2,0);gm.rotation.y=Math.PI/2;g.add(gm);
   // ป้านลม + ตัวเหงา + ช่อฟ้า
   for(const t of[-1,1]){const b=mesh(new THREE.BoxGeometry(.12,.22,len+.3),M('#5a2f16'),s*(RL/2+.06),FL+2.2+Math.sin(pitch)*len/2,t*Math.cos(pitch)*len/2);b.rotation.x=t*pitch;g.add(b);
     const hg=mesh(new THREE.TorusGeometry(.22,.07,6,12,Math.PI*1.3),M('#c8954e',{metalness:.3,roughness:.5}),s*(RL/2+.06),FL+2.12,t*(Math.cos(pitch)*len+.12));hg.rotation.y=Math.PI/2;hg.rotation.z=t>0?-.6:Math.PI+.6;g.add(hg)}
   const cf=mesh(new THREE.ConeGeometry(.12,.9,6),M('#c8954e',{metalness:.3,roughness:.5}),s*(RL/2+.1),ridgeY+.45,0);cf.rotation.x=-.1;cf.rotation.z=s*-.35;g.add(cf)}
 // ชายคาปีกนกหลังคาชาน
 const ext=mesh(new THREE.BoxGeometry(4.6,.1,2.2),rp,0,FL+2.3,3.1);ext.rotation.x=.33;g.add(ext);
 for(const s of[-1,1])g.add(mesh(new THREE.CylinderGeometry(.08,.08,2.4,6),wood,s*2.1,FL+1.2,4.15));
 // บันได
 for(let i=0;i<7;i++){g.add(mesh(new THREE.BoxGeometry(1.2,.08,.35),woodL,-1.2,FL-.2-i*.24,4.6+i*.26))}
 for(const s of[-1,1]){const sr=mesh(new THREE.BoxGeometry(.07,.1,2.6),wood,-1.2+s*.62,FL-.95,5.3);sr.rotation.x=.75;g.add(sr)}
 // โอ่งและกระถางต้นไม้บนชาน
 const jarG=new THREE.LatheGeometry([[0,0],[.28,.02],[.4,.25],[.42,.5],[.33,.72],[.22,.8],[.24,.86]].map(p=>new THREE.Vector2(p[0],p[1])),16);
 const jarM=M('#5a2a18',{roughness:.35,metalness:.1});
 g.add(mesh(jarG,jarM,1.6,FL+.08,3.7));g.add(mesh(jarG,jarM,2.8,0,1.7));
 const pot=(x,y,z,c)=>{g.add(mesh(new THREE.CylinderGeometry(.18,.13,.25,10),M('#b0603a'),x,y+.12,z));for(let i=0;i<5;i++){const l=mesh(new THREE.SphereGeometry(.13,6,5),M(c),x+R(-.1,.1),y+.32+R(0,.12),z+R(-.1,.1));g.add(l)}};
 pot(-.5,FL+.08,3.9,'#4f9a3a');pot(.3,FL+.08,3.95,'#5fae46');pot(1.0,FL+.08,3.9,'#3f8a36');
 // พวงสมุนไพรแขวนชายคา
 for(let i=0;i<5;i++){const b=new THREE.Group();b.position.set(-1.6+i*.8,FL+2.05,4.05);g.add(b);b.add(mesh(new THREE.CylinderGeometry(.008,.008,.4,3),dark,0,-.2,0,false));const bc=['#7a8a3a','#c9a040','#5b7a2a','#a45a2a','#6a49c4'][i];{const cn=mesh(new THREE.ConeGeometry(.12,.38,6),M(bc),0,-.5,0);cn.rotation.x=Math.PI;b.add(cn)}}
 // โคมไฟใต้ชายคา
 const lamp=mesh(new THREE.SphereGeometry(.2,10,8),new THREE.MeshStandardMaterial({color:'#ffcf7a',emissive:'#ff9a30',emissiveIntensity:1.4}),1.9,FL+1.75,4.1,false);g.add(lamp);
 window.LAMPS=[lamp];
 g.traverse(o=>{if(o.isMesh)o.userData.info='house'});
 g.userData.info='house';WORLD.house=g;
}

/* ---------------- กังหันน้ำ ---------------- */
let wheel;{const ri=4.0,rz=6.1;const g=new THREE.Group();g.position.set(ri,WL+1.05,rz);
 // หันแกนตั้งฉากกับทิศน้ำไหล
 const a=RIVER[9],b=RIVER[10];g.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);scene.add(g);
 wheel=new THREE.Group();g.add(wheel);const wood=M('#7a4a26'),wl=M('#a06a3a');
 for(const s of[-.32,.32]){const rim=mesh(new THREE.TorusGeometry(1.35,.07,6,24),wood,0,0,s);wheel.add(rim)}
 for(let i=0;i<12;i++){const an=i/12*Math.PI*2;const sp=mesh(new THREE.BoxGeometry(.07,1.35,.07),wood,Math.cos(an)*.67,Math.sin(an)*.67,0);sp.rotation.z=an-Math.PI/2;wheel.add(sp);
   const pd=mesh(new THREE.BoxGeometry(.5,.08,.72),wl,Math.cos(an)*1.38,Math.sin(an)*1.38,0);pd.rotation.z=an;wheel.add(pd)}
 {const ax=mesh(new THREE.CylinderGeometry(.14,.14,.9,10),wood,0,0,0);ax.rotation.x=Math.PI/2;wheel.add(ax)}
 for(const s of[-1,1]){const st=mesh(new THREE.BoxGeometry(.16,1.6,.16),wood,0,-.5,s*.55);g.add(st);const st2=st.clone();st2.rotation.z=.35;st2.position.x=.25;g.add(st2)}
 // รางน้ำไม้ไผ่ส่งน้ำเข้าแปลง
 const tr=mesh(new THREE.CylinderGeometry(.12,.12,4.2,8,1,true,0,Math.PI),new THREE.MeshStandardMaterial({map:bambooTex,side:THREE.DoubleSide,roughness:.7}),-1.5,1.3,-2.4);tr.rotation.set(Math.PI/2,0,Math.PI/2+.2);
 occupied.push([ri,rz,2]);WORLD.wheelBase=g;g.traverse(o=>{if(o.isMesh)o.userData.info='wheel'})}

/* ---------------- สะพานไม้ ---------------- */
{const bx=6.9,bz=9.9;const a=RIVER[10],b=RIVER[11];const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);const g=new THREE.Group();g.position.set(bx,0,bz);g.rotation.y=-ang+Math.PI/2;scene.add(g);
 const wood=M('#8a5a32'),wl=M('#b07a46');
 for(let i=0;i<9;i++){const t=(i-4)/4;const p=mesh(new THREE.BoxGeometry(.42,.09,1.4),i%2?wood:wl,i*.44-1.76,.35+.35*(1-t*t),0);p.rotation.z=-t*.33;g.add(p)}
 for(const s of[-1,1]){for(let i=0;i<5;i++){const t=(i-2)/2;g.add(mesh(new THREE.CylinderGeometry(.05,.05,.7,6),wood,i*.9-1.8,.6+.35*(1-t*t),s*.68))}
   const rail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.9,.85,s*.68),new THREE.Vector3(0,1.6,s*.68),new THREE.Vector3(1.9,.85,s*.68)),12,.05,6),wood);rail.castShadow=true;g.add(rail)}
 window.BRIDGE={x:bx,z:bz}}

const labels=[];
function label(text){const c=document.createElement('canvas');const ctx=c.getContext('2d');ctx.font='600 44px Mitr, sans-serif';const w=Math.ceil(ctx.measureText(text).width)+48;c.width=w;c.height=76;
 ctx.font='600 44px Mitr, sans-serif';ctx.fillStyle='rgba(255,250,236,.96)';ctx.strokeStyle='#c98a3c';ctx.lineWidth=5;
 const r=26;ctx.beginPath();ctx.moveTo(r,3);ctx.arcTo(w-3,3,w-3,73,r);ctx.arcTo(w-3,73,3,73,r);ctx.arcTo(3,73,3,3,r);ctx.arcTo(3,3,w-3,3,r);ctx.fill();ctx.stroke();
 ctx.fillStyle='#5b2d8c';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,w/2,40);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.renderOrder=10;s.scale.set(w/76*.95,.95,1);labels.push(s);
 // วาดใหม่เมื่อฟอนต์โหลดเสร็จ
 document.fonts&&document.fonts.ready.then(()=>{ctx.clearRect(0,0,w,76);ctx.font='600 44px Mitr, sans-serif';ctx.fillStyle='rgba(255,250,236,.96)';ctx.beginPath();ctx.moveTo(r,3);ctx.arcTo(w-3,3,w-3,73,r);ctx.arcTo(w-3,73,3,73,r);ctx.arcTo(3,73,3,3,r);ctx.arcTo(3,3,w-3,3,r);ctx.fill();ctx.stroke();ctx.fillStyle='#5b2d8c';ctx.fillText(text,w/2,40);t.needsUpdate=true});
 return s}
/* ---------------- ตำแหน่งแปลงปลูก (ใช้กันพื้นที่ก่อนโรยหญ้า) ---------------- */
const Q=-Math.PI/4;
const PLOTS=[
 {id:'A',x:-2.2,z:14.2,w:5.2,d:1.6,ry:Q,ch:1,fixed:'anchan'},
 {id:'B',x:3.8,z:15.9,w:4.2,d:1.8,ry:Q,ch:1},
 {id:'C',x:-1,z:8.2,w:3.6,d:1.8,ry:Q,ch:1},
 {id:'D',x:-6.6,z:9.8,w:4.4,d:1.8,ry:Q,ch:2},
 {id:'E',x:1.6,z:-5.4,w:3.4,d:1.7,ry:Q,ch:2},
 {id:'F',x:4.9,z:-9.6,w:3.2,d:1.7,ry:Q,ch:3},
 {id:'G',x:1.2,z:-9.2,w:3.0,d:1.7,ry:Q,ch:3},
 {id:'H',x:-3.4,z:4.8,w:3.2,d:1.7,ry:Q,ch:3}];
const solidRects=[];
PLOTS.forEach(p=>{occupied.push([p.x,p.z,Math.max(p.w,p.d)*.6+.4]);solidRects.push({x:p.x,z:p.z,ry:p.ry,hw:p.w/2+.15,hd:p.d/2+.15})});
/* ---------------- ลานตากสมุนไพร + ครกตำยา ---------------- */
const YARD={x:4.2,z:-.9};
{const cx=YARD.x,cz=YARD.z;
 // กระด้งบนแคร่ไม้ไผ่
 const bam=new THREE.MeshStandardMaterial({map:bambooTex,roughness:.7});
 const rack=new THREE.Group();rack.position.set(cx+1.2,H(cx+1.2,cz-1.6),cz-1.6);rack.rotation.y=-Math.PI/4;scene.add(rack);
 for(const sx of[-1,1])for(const sz of[-1,1])rack.add(mesh(new THREE.CylinderGeometry(.05,.05,.7,6),bam,sx*1.3,.35,sz*.5));
 rack.add(mesh(new THREE.BoxGeometry(2.9,.06,1.2),M('#b89a50'),0,.7,0));
 const herbsOn=[['#f2a516',36],['#4f8a2a',40],['#3f3fd0',30],['#c97a3a',30]];
 for(let i=0;i<2;i++){const tray=mesh(new THREE.CylinderGeometry(.58,.55,.08,20),new THREE.MeshStandardMaterial({map:weaveTex,roughness:.9}),-.68+i*1.36,.78,0);rack.add(tray);
   const [c,n]=herbsOn[i];for(let k=0;k<n;k++){const a=R(0,6.28),r=Math.sqrt(rnd())*.45;rack.add(mesh(new THREE.CylinderGeometry(.06,.06,.02,6),M(c),Math.cos(a)*r-.68+i*1.36,.83,Math.sin(a)*r,false))}}
 for(let i=0;i<2;i++){const x=cx-1.5+i*1.3,z=cz+1.4+i*.3;const tray=mesh(new THREE.CylinderGeometry(.58,.55,.08,20),new THREE.MeshStandardMaterial({map:weaveTex,roughness:.9}),x,H(x,z)+.06,z);scene.add(tray);
   const [c,n]=herbsOn[i+2];for(let k=0;k<n;k++){const a=R(0,6.28),r=Math.sqrt(rnd())*.45;scene.add(mesh(new THREE.SphereGeometry(.055,5,4),M(c),x+Math.cos(a)*r,H(x,z)+.13,z+Math.sin(a)*r,false))}}
 // ครกหินกับสาก
 const mx=cx-.6,mz=cz-.2,my=H(mx,mz);
 const mortar=mesh(new THREE.LatheGeometry([[0,0],[.42,0],[.52,.12],[.5,.48],[.44,.58],[.3,.6],[.28,.25],[0,.22]].map(p=>new THREE.Vector2(p[0],p[1])),20),M('#8d8478',{roughness:.8}),mx,my,mz);scene.add(mortar);
 window.MORTAR={x:mx,z:mz,y:my};mortar.userData.info='mortar';
 occupied.push([cx,cz,2.8]);solidAreas.push([mx,mz,.7],[rack.position.x,rack.position.z,1.4])}

/* ---------------- นาข้าว ---------------- */
{const P=PADDY;const w=P.x1-P.x0,d=P.z1-P.z0,cx=(P.x0+P.x1)/2,cz=(P.z0+P.z1)/2;
 const pw=new THREE.PlaneGeometry(w,d);pw.rotateX(-Math.PI/2);const wm=new THREE.MeshStandardMaterial({color:'#8fc6b8',roughness:.15,metalness:.2,transparent:true,opacity:.75});
 const o=new THREE.Mesh(pw,wm);o.position.set(cx,.0,cz);o.receiveShadow=true;scene.add(o);
 // คันนา
 const dk=M('#7a8a3a');for(const s of[-1,1]){scene.add(mesh(new THREE.BoxGeometry(w+.3,.3,.3),dk,cx,.05,cz+s*d/2));scene.add(mesh(new THREE.BoxGeometry(.3,.3,d),dk,cx+s*w/2,.05,cz))}
 scene.add(mesh(new THREE.BoxGeometry(.28,.26,d),dk,cx,.03,cz));
 const tufts=[];for(let x=P.x0+.4;x<P.x1-.3;x+=.5)for(let z=P.z0+.4;z<P.z1-.3;z+=.5){if(Math.abs(x-cx)<.3)continue;for(let k=0;k<3;k++)tufts.push({x:x+R(-.05,.05),y:.28,z:z+R(-.05,.05),sx:.04,sy:.55+R(-.1,.1),sz:.04,ry:R(0,6),rz:R(-.25,.25),c:`hsl(${R(52,70)},${R(55,70)}%,${R(42,55)}%)`})}
 window.RICE=instanced(new THREE.ConeGeometry(1,1,3),M('#ffffff'),tufts);RICE.userData.info='rice';
 const sc=new THREE.Group();sc.position.set(cx+1.8,0,cz+.8);scene.add(sc);// หุ่นไล่กา
 sc.add(mesh(new THREE.CylinderGeometry(.04,.04,1.8,5),M('#7a4a26'),0,.9,0));const arm=mesh(new THREE.CylinderGeometry(.03,.03,1.2,5),M('#7a4a26'),0,1.35,0);arm.rotation.z=Math.PI/2;sc.add(arm);
 sc.add(mesh(new THREE.BoxGeometry(.55,.55,.25),M('#c0392b'),0,1.2,0));sc.add(mesh(new THREE.SphereGeometry(.2,8,6),M('#e8d6b0'),0,1.72,0));const hat=mesh(new THREE.ConeGeometry(.42,.22,14),new THREE.MeshStandardMaterial({map:weaveTex}),0,1.95,0);sc.add(hat);
 solidAreas.push([cx,cz,4.2])}

/* ---------------- ต้นไม้ ป่าไผ่ หิน ดอกไม้ หญ้า ---------------- */
const swayers=[];
function tree(x,z,s,hue){const y=H(x,z);const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);scene.add(g);
 g.add(mesh(new THREE.CylinderGeometry(.18,.3,2.2,7),M('#6a4428'),0,1.1,0));
 const cl=new THREE.Group();cl.position.y=2.4;g.add(cl);
 for(let i=0;i<6;i++){const a=i/6*6.28,r=i?R(.6,.9):0;const sp=mesh(new THREE.IcosahedronGeometry(R(.8,1.1)*(i?1:1.25),1),M(`hsl(${hue+R(-6,6)},${R(45,58)}%,${R(30,40)}%)`,{flatShading:true}),Math.cos(a)*r,(i?R(-.2,.4):.4),Math.sin(a)*r);cl.add(sp)}
 swayers.push({o:cl,ph:R(0,6),a:.025});occupied.push([x,z,1.4*s]);solidAreas.push([x,z,.6*s]);return g}
// ดอกไม้ประดับต้น (ทองกวาว/ราชพฤกษ์)
function bloomTree(x,z,s,col){const g=tree(x,z,s,95);const fl=[];g.updateMatrixWorld();for(let i=0;i<90;i++){const v=new THREE.Vector3(R(-1.5,1.5),R(1.8,3.6),R(-1.5,1.5));if(v.length()>3.8)continue;v.multiplyScalar(s).add(g.position);fl.push({x:v.x,y:v.y,z:v.z,s:R(.12,.2)*s,c:col})}instanced(new THREE.IcosahedronGeometry(1,0),M('#ffffff',{flatShading:true}),fl,false)}
// เนินด้านหลัง
[[-12,-15,1.3,100],[-16,-6.5,1.2,92],[-8,-15.5,1.1,105],[-17.5,-17,1.4,98],[-4,-17.5,1.15,96],[-14,-1.8,0.9,104]].forEach(a=>{const x=a[0],z=a[1];if(!nearWater(x,z,.3))tree(x,z,a[2],a[3])});
bloomTree(-11,-11.5,1.25,'#ffd23a');// ราชพฤกษ์
bloomTree(15,-14,1.1,'#ff9fb8');
tree(17.5,-4.5,1.0,100);tree(-17.5,3.5,1.1,96);tree(16,12.5,.85,102);tree(-9.5,17.5,.95,98);tree(1.5,-11,1.1,93);
// ป่าไผ่
function bambooClump(cx,cz,n){const bam=new THREE.MeshStandardMaterial({map:bambooTex,roughness:.6});const leaves=[];
 const g=new THREE.Group();g.position.set(cx,H(cx,cz),cz);scene.add(g);
 for(let i=0;i<n;i++){const a=R(0,6.28),r=R(0,.9),h=R(5,7.5),lean=R(.03,.16);const st=new THREE.Group();st.position.set(Math.cos(a)*r,0,Math.sin(a)*r);st.rotation.set(Math.sin(a)*lean,0,-Math.cos(a)*lean);g.add(st);
   st.add(mesh(new THREE.CylinderGeometry(.07,.09,h,6),bam,0,h/2,0));
   for(let k=0;k<14;k++){const yy=h*R(.45,1.02);const la=R(0,6.28);const lf=mesh(new THREE.ConeGeometry(.09,.62,3),M(`hsl(${R(78,98)},${R(45,60)}%,${R(30,44)}%)`,{flatShading:true}),Math.cos(la)*.3,yy,Math.sin(la)*.3);lf.rotation.set(Math.sin(la)*1.25,0,-Math.cos(la)*1.25);lf.castShadow=true;st.add(lf)}
   swayers.push({o:st,ph:R(0,6),a:.035})}
 occupied.push([cx,cz,1.8]);solidAreas.push([cx,cz,1.1]);return g}
[[-15.5,11.5,9],[-17.5,15.5,7],[-12.5,16.2,6],[18,-11,8],[17,-17,7],[12,-17.6,6],[-18,-9,6]].forEach(a=>bambooClump(a[0],a[1],a[2]));
// หินรอบน้ำตกและริมลำธาร
{const rk=[];const add=(x,z,s)=>rk.push({x,y:H(x,z)+s*.25,z,s,sy:s*R(.6,.9),ry:R(0,6),c:`hsl(30,${R(5,14)}%,${R(42,58)}%)`});
 [[-8.8,-6],[-6,-8.6],[-9.6,-5.2],[-5.2,-9.2],[-7.2,-4.6],[-4.6,-6.8]].forEach(p=>add(p[0],p[1],R(.9,1.5)));
 for(let i=0;i<40;i++){const t=R(.32,1);const ri=Math.floor(t*(RIVER.length-2));const a=RIVER[ri],b=RIVER[ri+1];const u=rnd();const x=lerp(a[0],b[0],u),z=lerp(a[1],b[1],u);const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),s=rnd()<.5?-1:1;const px=x-dz/L*s*R(1.4,2),pz=z+dx/L*s*R(1.4,2);if(pathD(px,pz,PATH)<1.2||Math.hypot(px-BRIDGE.x,pz-BRIDGE.z)<2)continue;add(px,pz,R(.2,.55))}
 for(let k=-17;k<=17;k+=1.3){const s0=R(11,13.2);const x=(k-s0)/2,z=(-k-s0)/2;if(Math.abs(x)>SIZE-1||Math.abs(z)>SIZE-1)continue;if(riverInfo(x,z).d<2)continue;add(x+R(-.3,.3),z+R(-.3,.3),R(.5,1.1))}
 for(let i=0;i<14;i++){const a=R(0,6.28);add(POND.x+Math.cos(a)*(POND.r+.4),POND.z+Math.sin(a)*(POND.r+.4),R(.25,.6))}
 instanced(new THREE.DodecahedronGeometry(1,0),M('#ffffff',{flatShading:true,roughness:.9}),rk)}
// บัวในบึง
{const pads=[],fl=[];for(let i=0;i<10;i++){const a=R(0,6.28),r=R(.4,POND.r-.4);const x=POND.x+Math.cos(a)*r,z=POND.z+Math.sin(a)*r;pads.push({x,y:WL+.04,z,sx:R(.3,.45),sy:.02,sz:R(.3,.45),c:'#3f8a3a'});if(rnd()<.5)fl.push({x,y:WL+.16,z,s:.13,sy:.18,c:rnd()<.6?'#ff8fb4':'#ffffff'})}
 WORLD.lotusPads=instanced(new THREE.CylinderGeometry(1,1,1,14),M('#ffffff'),pads,false);WORLD.lotusFl=instanced(new THREE.OctahedronGeometry(1,0),M('#ffffff',{flatShading:true}),fl,false)}
// หญ้าและดอกไม้ป่า
{const gr=[],fl=[];let n=0;while(gr.length<(isTouch?1300:2200)&&n<20000){n++;const x=R(-SIZE+.4,SIZE-.4),z=R(-SIZE+.4,SIZE-.4);if(!freeAt(x,z,.1))continue;const y=H(x,z);
   gr.push({x,y:y+.12,z,sx:R(.05,.09),sy:R(.22,.42),sz:R(.05,.09),ry:R(0,6),rz:R(-.3,.3),c:`hsl(${R(78,100)},${R(45,62)}%,${R(30,46)}%)`});
   if(rnd()<.12)fl.push({x:x+R(-.1,.1),y:y+.3,z:z+R(-.1,.1),s:R(.05,.08),c:['#ffffff','#ffd84a','#ff9fc0','#c9a6ff','#ff7a4a'][Math.floor(rnd()*5)]})}
 instanced(new THREE.ConeGeometry(1,1,3),M('#ffffff'),gr,false);instanced(new THREE.IcosahedronGeometry(1,0),M('#ffffff',{emissive:'#402010',emissiveIntensity:.15}),fl,false)}
// โคมไฟไม้ริมทาง
const lampPosts=[];
{[[8.7,1.8],[7.4,6.4],[4.2,12.3],[-2.2,12.9],[.9,-1.5],[-6,10.4]].forEach(([x,z])=>{const y=H(x,z),g=new THREE.Group();g.position.set(x,y,z);scene.add(g);
  g.add(mesh(new THREE.CylinderGeometry(.06,.08,1.6,6),M('#5a3a22'),0,.8,0));g.add(mesh(new THREE.BoxGeometry(.5,.06,.06),M('#5a3a22'),.15,1.6,0));
  const l=mesh(new THREE.CylinderGeometry(.14,.18,.34,8),new THREE.MeshStandardMaterial({color:'#ffd690',emissive:'#ff9a30',emissiveIntensity:1.1,roughness:.6}),.36,1.38,0,false);g.add(l);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:'#ffb050',transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}));glow.scale.setScalar(1.3);glow.position.set(.36,1.38,0);g.add(glow);lampPosts.push({l,glow});occupied.push([x,z,.5])})}

/* ---------------- ตัวละครหัวโต ---------------- */
const toonGrad=(()=>{const t=new THREE.DataTexture(new Uint8Array([150,150,150,255,210,210,210,255,255,255,255,255]),3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const T=(c,o)=>new THREE.MeshToonMaterial(Object.assign({color:c,gradientMap:toonGrad},o||{}));
const olMat=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{c:{value:new THREE.Color('#3b2216')}},vertexShader:'void main(){vec3 p=position+normal*.022;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}'});
function outline(g){const list=[];g.traverse(o=>{if(o.isMesh&&!o.userData.noOl)list.push(o)});list.forEach(o=>{const ol=new THREE.Mesh(o.geometry,olMat);ol.castShadow=false;ol.userData.isOl=true;o.add(ol)})}
const ngobTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#e2bf74';g.fillRect(0,0,w,h);g.strokeStyle='#b58a44';g.lineWidth=2;for(let r=8;r<90;r+=8){g.beginPath();g.arc(64,64,r,0,7);g.stroke()}for(let a=0;a<32;a++){g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.cos(a/32*6.28)*90,64+Math.sin(a/32*6.28)*90);g.stroke()}});
function chibi(o){const g=new THREE.Group();const rig={g};const skin=T(o.skin||'#f3c6a0'),cloth=T(o.cloth),cloth2=T(o.cloth2||o.cloth),hair=T(o.hair||'#2a1a12'),dark=new THREE.MeshBasicMaterial({color:'#24160f'});
 const body=new THREE.Group();g.add(body);rig.body=body;
 if(o.dress){const sk=mesh(new THREE.CylinderGeometry(.14,.32,.42,16),cloth,0,.33,0);body.add(sk);const fr=mesh(new THREE.TorusGeometry(.31,.035,6,20),cloth2,0,.13,0);fr.rotation.x=Math.PI/2;body.add(fr)}
 else{body.add(mesh(new THREE.CylinderGeometry(.16,.2,.32,12),cloth,0,.38,0));for(const s of[-1,1])body.add(mesh(new THREE.CylinderGeometry(.075,.07,.2,8),cloth2,s*.09,.14,0))}
 if(o.sash){const sa=mesh(new THREE.TorusGeometry(.16,.03,6,16),T(o.sash),0,.5,0);sa.rotation.x=Math.PI/2;body.add(sa)}
 rig.feet=[-1,1].map(s=>{const f=mesh(new THREE.SphereGeometry(.07,8,6),T(o.shoe||'#5a3a22'),s*.09,.04,.03);f.scale.set(1,.7,1.4);body.add(f);return f});
 rig.arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.19,.5,0);body.add(a);a.add(mesh(new THREE.CylinderGeometry(.05,.06,.24,8),o.dress?cloth2:cloth,0,-.1,0));a.add(mesh(new THREE.SphereGeometry(.055,8,6),skin,0,-.24,0));a.rotation.z=s*.35;return a});
 const head=new THREE.Group();head.position.y=.86;body.add(head);rig.head=head;
 head.add(mesh(new THREE.SphereGeometry(.33,20,16),skin));
 // ผม
 const cap=mesh(new THREE.SphereGeometry(.355,20,16,0,Math.PI*2,0,Math.PI*.58),hair,0,.03,-.04);head.add(cap);
 for(let i=-2;i<=2;i++){const b=mesh(new THREE.SphereGeometry(.11,8,6),hair,i*.11,.19-Math.abs(i)*.02,.25-Math.abs(i)*.04);b.scale.set(1,1.2,.5);b.rotation.z=-i*.25;head.add(b)}
 if(o.long){const bk=mesh(new THREE.SphereGeometry(.3,14,10),hair,0,-.2,-.12);bk.scale.set(1.08,1.3,.75);head.add(bk)}
 if(o.bun){head.add(mesh(new THREE.SphereGeometry(.14,10,8),hair,0,.28,-.2))}
 if(o.tails)rig.tails=[-1,1].map(s=>{const t=new THREE.Group();t.position.set(s*.32,.12,-.08);head.add(t);t.add(mesh(new THREE.SphereGeometry(.07,8,6),T('#6a49c4'),0,0,0));const a=mesh(new THREE.SphereGeometry(.13,10,8),hair,s*.06,-.26,-.02);a.scale.set(.85,2.1,.85);t.add(a);return t});
 // ตา แก้ม
 for(const s of[-1,1]){const e=mesh(new THREE.SphereGeometry(.065,12,10),new THREE.MeshBasicMaterial({color:o.eye||'#2a1a12'}),s*.12,-.02,.29,false);e.scale.set(.85,1.25,.45);e.userData.noOl=true;head.add(e);
   const hl=mesh(new THREE.SphereGeometry(.022,6,5),new THREE.MeshBasicMaterial({color:'#ffffff'}),s*.105,.02,.315,false);hl.userData.noOl=true;head.add(hl);
   const bl=mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshBasicMaterial({color:'#ff9fae',transparent:true,opacity:.75}),s*.2,-.11,.26,false);bl.scale.set(1,.6,.4);bl.userData.noOl=true;head.add(bl)}
 const mo=mesh(new THREE.TorusGeometry(.03,.009,4,8,Math.PI),dark,0,-.13,.31,false);mo.rotation.z=Math.PI;mo.userData.noOl=true;head.add(mo);
 // หมวกงอบ
 if(o.ngob){const ng=mesh(new THREE.ConeGeometry(.52,.26,20,1,true),new THREE.MeshStandardMaterial({map:ngobTex,roughness:.9,side:THREE.DoubleSide}),0,.36,0);head.add(ng);head.add(mesh(new THREE.CylinderGeometry(.17,.2,.16,12),T('#c9a060'),0,.3,0))}
 if(o.flower){const f=new THREE.Group();f.position.set(-.23,.24,.14);head.add(f);for(let i=0;i<5;i++){const p=mesh(new THREE.SphereGeometry(.055,8,6),T('#3f3fd0'),Math.cos(i*1.257)*.05,Math.sin(i*1.257)*.05,0,false);p.scale.set(1,1,.4);p.userData.noOl=true;f.add(p)}f.add(mesh(new THREE.SphereGeometry(.025,6,5),T('#ffe066'),0,0,.02,false))}
 if(o.headband){const hb=mesh(new THREE.TorusGeometry(.33,.03,6,20),T(o.headband),0,.12,0);hb.rotation.x=Math.PI/2.2;head.add(hb)}
 if(o.beard){const bd=mesh(new THREE.ConeGeometry(.08,.16,8),T('#eeeeee'),0,-.32,.24);bd.rotation.x=Math.PI;head.add(bd)}
 if(o.prop)o.prop(rig,head,body);
 outline(g);g.traverse(m=>{if(m.isMesh&&!m.userData.isOl){m.castShadow=true;m.userData.info=o.id}});o.scale=(o.scale||1)*1.3;g.scale.setScalar(o.scale);g.userData.info=o.id;scene.add(g);rig.o=o;return rig}
// สัตว์เล็ก: ไก่ แมว ผีเสื้อ
const chickens=[];{for(let i=0;i<3;i++){const g=new THREE.Group();const c=i?'#f4efe6':'#b8542a';g.add(mesh(new THREE.SphereGeometry(.17,10,8),T(c),0,.22,0));g.add(mesh(new THREE.SphereGeometry(.1,8,6),T(c),.13,.38,0));
  const cm=mesh(new THREE.SphereGeometry(.04,6,5),T('#e03a2a'),.16,.48,0);g.add(cm);const bk=mesh(new THREE.ConeGeometry(.03,.08,5),T('#f0b020'),.24,.38,0);bk.rotation.z=-Math.PI/2;g.add(bk);
  const tl=mesh(new THREE.ConeGeometry(.08,.2,5),T(i?'#ddd':'#2a3a2a'),-.17,.32,0);tl.rotation.z=.9;g.add(tl);outline(g);g.traverse(m=>{if(m.isMesh)m.castShadow=true});
  const x=12.5+i*.8,z=-2+i*.6;g.position.set(x,H(x,z),z);scene.add(g);chickens.push({g,x,z,tx:x,tz:z,t:R(0,3)})}}
const butterflies=[];{for(let i=0;i<9;i++){const g=new THREE.Group();const col=['#ffd23a','#ffffff','#7ac8ff','#ff9fc0','#c9a6ff'][i%5];
  for(const s of[-1,1]){const w=mesh(new THREE.CircleGeometry(.13,8),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}),0,0,s*.07,false);w.rotation.x=Math.PI/2;w.scale.set(1,1.3,1);const wg=new THREE.Group();wg.add(w);w.position.z=0;w.position.x=0;w.position.y=0;wg.userData.s=s;g.add(wg)}
  scene.add(g);const bx=i<5?R(-6,6):R(-14,14),bz=i<5?R(6,16):R(-14,14);butterflies.push({g,bx,bz,ph:R(0,6),r:R(.8,2)})}}

/* ---------------- อนุภาค: ละอองแสง หิ่งห้อย ไอน้ำตก ---------------- */
const motes=(()=>{const N=isTouch?140:240,pos=new Float32Array(N*3),seed=[];for(let i=0;i<N;i++){seed.push([R(-22,22),R(0,12),R(-22,22),R(0,6)]);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const m=new THREE.PointsMaterial({map:dotTex,color:'#ffe7a8',size:.32,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true});
 const p=new THREE.Points(g,m);p.frustumCulled=false;scene.add(p);return {p,pos,seed,N}})();
const mist=(()=>{const N=40,arr=[];for(let i=0;i<N;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:'#ffffff',transparent:true,opacity:.0,depthWrite:false}));scene.add(s);arr.push({s,t:R(0,1)})}return arr})();
// เมฆใต้เกาะ
const clouds=[];{const cm=new THREE.SpriteMaterial({map:dotTex,color:'#ffe2c0',transparent:true,opacity:.55,depthWrite:false});
 for(let i=0;i<26;i++){const s=new THREE.Sprite(cm);const a=R(0,6.28),r=R(20,34);s.position.set(Math.cos(a)*r,R(-12,-4),Math.sin(a)*r);s.scale.set(R(10,18),R(5,8),1);scene.add(s);clouds.push({s,a,r,sp:R(.004,.01)})}}

/* ---------------- ลำแสง (CSS) ---------------- */
function buildRays(){const box=$('#rays');box.innerHTML='';const n=7;for(let i=0;i<n;i++){const d=document.createElement('i');const w=R(40,140);d.style.left=(R(-10,70))+'%';d.style.width=w+'px';d.style.transform=`rotate(${R(-38,-26)}deg)`;d.style.animationDelay=(-R(0,9))+'s';d.style.animationDuration=R(6,11)+'s';box.appendChild(d)}}

/* ---------------- ช่วงเวลา ---------------- */
const TIMES=[{name:'ยามเย็น',sun:'#ffb560',si:1.75,hs:'#ffd9a8',hg:'#4d5a30',hi:.5,fog:'#f1b47a',sky:'radial-gradient(120% 90% at 18% 8%,#fff3c4 0%,#ffd48a 22%,#f6a865 48%,#d9825e 72%,#8e6a7e 100%)',rays:1,lamp:1.1,exp:.95,deep:'#2f7f86',sh:'#7fd0c0',glint:'#fff0c0',mote:'#ffe7a8'},
 {name:'กลางวัน',sun:'#fff4e0',si:2.3,hs:'#d8ecff',hg:'#6a7a40',hi:.75,fog:'#bfe0f5',sky:'radial-gradient(120% 90% at 30% 0%,#ffffff 0%,#d6efff 30%,#9fd2f2 65%,#7db8e0 100%)',rays:.35,lamp:0,exp:1.0,deep:'#2a8aa0',sh:'#8fe0e0',glint:'#ffffff',mote:'#ffffff'},
 {name:'ค่ำคืน',sun:'#8fa8ff',si:.55,hs:'#5a6aa8',hg:'#1a2030',hi:.45,fog:'#2a2f52',sky:'radial-gradient(120% 90% at 70% 0%,#4a5a9a 0%,#2a2f5a 40%,#171a34 100%)',rays:0,lamp:2.4,exp:1.15,deep:'#14304a',sh:'#2a5a7a',glint:'#ffe6a0',mote:'#c9ff8a'}];
let timeI=0;
function applyTime(i){timeI=i;const t=TIMES[i];sun.color.set(t.sun);sun.intensity=t.si;hemi.color.set(t.hs);hemi.groundColor.set(t.hg);hemi.intensity=t.hi;scene.fog.color.set(t.fog);$('#sky').style.background=t.sky;$('#rays').style.opacity=t.rays;
 renderer.toneMappingExposure=t.exp;lampPosts.forEach(p=>{p.l.material.emissiveIntensity=.2+t.lamp;p.glow.material.opacity=.15+t.lamp*.3});(window.LAMPS||[]).forEach(l=>l.material.emissiveIntensity=.3+t.lamp);
 waterUniforms.deep.value.set(t.deep);waterUniforms.shallow.value.set(t.sh);waterUniforms.glint.value.set(t.glint);motes.p.material.color.set(t.mote);motes.p.material.size=i===2?.42:.32;
 $('#vig').style.background=i===2?'radial-gradient(ellipse at 50% 45%,transparent 45%,rgba(5,5,30,.6) 100%)':'radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(70,30,20,.38) 100%)';
 const tb=$('#timeBtn');if(tb)tb.textContent=t.name}

