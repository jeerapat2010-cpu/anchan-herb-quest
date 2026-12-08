{
const $=s=>document.querySelector(s);
const gaEvent=(n,p)=>{try{if(window.gtag)window.gtag('event',n,p||{})}catch(e){}};
if(!window.THREE){$('#load').textContent='โหลดเกมไม่สำเร็จ กรุณาเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่';throw 0}
const HERBS=GAME_DATA.herbs;
const HK=Object.keys(HERBS);
const QG=GAME_DATA.quests.garden;
const QB=GAME_DATA.quests.beach;
const CH=[{id:'garden',name:'สวนสมุนไพรยามเย็น',theme:'garden',levels:QG},{id:'beach',name:'ชายหาดตะวันจ้า',theme:'beach',levels:QB}];
const LESSONS=GAME_DATA.lessons;
const SKILLS={shot:{name:'ลูกยาสมุนไพร',key:'J',cd:.4,desc:'ยิงลูกยาเรืองแสงเล็งเป้าอัตโนมัติ กด J หรือปุ่มลูกยา',bg:'radial-gradient(circle at 35% 30%,#9de27a,#3f9a3a)'},
 press:{name:'ประคบร้อน',key:'K',cd:5,desc:'ปล่อยคลื่นความร้อนสมุนไพรรอบตัว กระแทกศัตรูรอบด้าน กด K หรือปุ่มประคบ',bg:'radial-gradient(circle at 35% 30%,#ffcf6b,#d9772a)'}};
const NODES=[{type:'lesson',i:0},{type:'ch',i:0},{type:'lesson',i:1},{type:'ch',i:1},{type:'soon',t:'ภูเขาสมุนไพรเมฆหมอก',d:'ปีนเขาตามหาสมุนไพรหายาก'},{type:'soon',t:'เมืองสมุนไพรและโรงเรียนนวด',d:'เข้าเรียนเพิ่มสกิลใหม่ และบอสใหญ่ประจำเมือง'}];
let SAVE={prog:0,skills:[],seen:[],best:{}};
try{const s=JSON.parse(localStorage.getItem('anchan-save-v2')||'null');if(s)SAVE=Object.assign(SAVE,s)}catch(e){}
const save=()=>{try{localStorage.setItem('anchan-save-v2',JSON.stringify(SAVE))}catch(e){}};
const seen=new Set(SAVE.seen);
const R=46,TIME=120;
const isTouch=matchMedia('(pointer:coarse)').matches;
if(isTouch)document.body.classList.add('touch');

/* ---------- renderer & scene ---------- */
const cv=$('#c');
const QSET={high:{name:'สูง',pr:2,shadow:2048,post:true,msaa:4,grass:1,tex:2048},mid:{name:'กลาง',pr:1.5,shadow:1024,post:true,msaa:0,grass:.7,tex:1024},low:{name:'ประหยัด',pr:1,shadow:1024,post:false,msaa:0,grass:.45,tex:1024}};
let quality=(()=>{try{return localStorage.getItem('anchan-quality')}catch(e){}})();if(!QSET[quality])quality=isTouch?'mid':'high';
const QS=()=>QSET[quality];
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,QS().pr));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.fog=new THREE.Fog('#f4c08e',70,210);
const camera=new THREE.PerspectiveCamera(55,1,.1,1200);
function resize(){renderer.setSize(innerWidth,innerHeight,false);sizePost();camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<innerHeight?70:55;camera.updateProjectionMatrix()}
/* post-processing: bloom + FXAA + color grade + vignette */
const post={};
const fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsScene=new THREE.Scene(),fsQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));fsQuad.frustumCulled=false;fsScene.add(fsQuad);
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fsMat=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false});
const brightM=fsMat({t:{value:null},th:{value:.78}},'uniform sampler2D t;uniform float th;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th+.3,l),1.);}');
const blurM=fsMat({t:{value:null},d:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227027;c+=(texture2D(t,vUv+d*1.3846).rgb+texture2D(t,vUv-d*1.3846).rgb)*.3162162;c+=(texture2D(t,vUv+d*3.2308).rgb+texture2D(t,vUv-d*3.2308).rgb)*.0702703;gl_FragColor=vec4(c,1.);}');
const finalM=fsMat({t:{value:null},b:{value:null},bs:{value:.6},px:{value:new THREE.Vector2()},fx:{value:1}},`uniform sampler2D t,b;uniform float bs,fx;uniform vec2 px;varying vec2 vUv;
const vec3 LU=vec3(.299,.587,.114);
vec3 fxaa(vec2 uv){vec3 nw=texture2D(t,uv+vec2(-1.,-1.)*px).rgb,ne=texture2D(t,uv+vec2(1.,-1.)*px).rgb,sw=texture2D(t,uv+vec2(-1.,1.)*px).rgb,se=texture2D(t,uv+vec2(1.,1.)*px).rgb,m=texture2D(t,uv).rgb;
 float a=dot(nw,LU),bb=dot(ne,LU),c=dot(sw,LU),d=dot(se,LU),l=dot(m,LU),mn=min(l,min(min(a,bb),min(c,d))),mx=max(l,max(max(a,bb),max(c,d)));
 vec2 dir=vec2(-((a+bb)-(c+d)),(a+c)-(bb+d));float rd=max((a+bb+c+d)*.03125,1./128.);float rc=1./(min(abs(dir.x),abs(dir.y))+rd);dir=clamp(dir*rc,vec2(-8.),vec2(8.))*px;
 vec3 A=.5*(texture2D(t,uv+dir*(-1./6.)).rgb+texture2D(t,uv+dir*(1./6.)).rgb);vec3 B=A*.5+.25*(texture2D(t,uv-dir*.5).rgb+texture2D(t,uv+dir*.5).rgb);float lb=dot(B,LU);return (lb<mn||lb>mx)?A:B;}
void main(){vec3 c=fx>.5?fxaa(vUv):texture2D(t,vUv).rgb;c+=texture2D(b,vUv).rgb*bs;
 c=c-max(c-.85,0.)*.55;float l=dot(c,LU);c=mix(vec3(l),c,1.12);c=(c-.5)*1.04+.5;
 float v=smoothstep(.95,.3,length((vUv-.5)*vec2(1.1,1.)));c*=mix(.72,1.,v);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
function makeRT(w,h,ms){const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat};if(ms&&renderer.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget){const r=new THREE.WebGLMultisampleRenderTarget(w,h,o);r.samples=ms;return r}return new THREE.WebGLRenderTarget(w,h,o)}
function sizePost(){['main','a','b'].forEach(k=>{if(post[k]){post[k].dispose();post[k]=null}});if(!QS().post)return;
 const pr=renderer.getPixelRatio(),w=Math.max(2,Math.floor(innerWidth*pr)),h=Math.max(2,Math.floor(innerHeight*pr));
 post.main=makeRT(w,h,QS().msaa);post.ms=post.main.isWebGLMultisampleRenderTarget;post.a=makeRT(Math.ceil(w/3),Math.ceil(h/3));post.b=makeRT(Math.ceil(w/3),Math.ceil(h/3));
 finalM.uniforms.px.value.set(1/w,1/h);finalM.uniforms.fx.value=post.ms?0:1}
function render(){if(!QS().post||!post.main){renderer.setRenderTarget(null);renderer.render(scene,camera);return}
 renderer.setRenderTarget(post.main);renderer.render(scene,camera);
 fsQuad.material=brightM;brightM.uniforms.t.value=post.main.texture;renderer.setRenderTarget(post.a);renderer.render(fsScene,fsCam);
 for(let i=0;i<2;i++){fsQuad.material=blurM;blurM.uniforms.t.value=post.a.texture;blurM.uniforms.d.value.set((1+i*1.5)/post.a.width,0);renderer.setRenderTarget(post.b);renderer.render(fsScene,fsCam);
  blurM.uniforms.t.value=post.b.texture;blurM.uniforms.d.value.set(0,(1+i*1.5)/post.a.height);renderer.setRenderTarget(post.a);renderer.render(fsScene,fsCam)}
 fsQuad.material=finalM;finalM.uniforms.t.value=post.main.texture;finalM.uniforms.b.value=post.a.texture;renderer.setRenderTarget(null);renderer.render(fsScene,fsCam)}
function applyQuality(q){quality=q;try{localStorage.setItem('anchan-quality',q)}catch(e){}renderer.setPixelRatio(Math.min(devicePixelRatio,QS().pr));
 sun.shadow.mapSize.set(QS().shadow,QS().shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}resize();if(curTheme){const t=curTheme;curTheme=null;buildWorld(t)}const b=document.getElementById('mQual');if(b)b.textContent='ภาพ: '+QS().name}
addEventListener('resize',resize);
const sunDir=new THREE.Vector3();
const skyU={sd:{value:sunDir},top:{value:new THREE.Color()},mid:{value:new THREE.Color()},hor:{value:new THREE.Color()}};
scene.add(new THREE.Mesh(new THREE.SphereGeometry(500,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:skyU,
 vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 sd,top,mid,hor;varying vec3 p;void main(){float h=p.y;vec3 c=mix(mid,top,smoothstep(.05,.6,h));c=mix(hor,c,smoothstep(-.05,.12,h));float s=max(dot(p,sd),0.);c+=vec3(1.,.9,.65)*pow(s,300.)*1.5+vec3(1.,.65,.35)*pow(s,8.)*.4;gl_FragColor=vec4(c,1.);}'})));
const hemi=new THREE.HemisphereLight('#ffe0c8','#4c6b3c',.78);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffc98f',1.05);sun.castShadow=true;
sun.shadow.mapSize.set(QS().shadow,QS().shadow);
Object.assign(sun.shadow.camera,{left:-52,right:52,top:52,bottom:-52,near:1,far:220});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;scene.add(sun);scene.add(sun.target);
let shadowSpan=52;function setShadowSpan(v){if(v===shadowSpan)return;shadowSpan=v;Object.assign(sun.shadow.camera,{left:-v,right:v,top:v,bottom:-v});sun.shadow.camera.updateProjectionMatrix()}
resize();
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75,flatShading:false},o));
const F=(c,o={})=>M(c,Object.assign({flatShading:true},o));
const S=(c,o={})=>M(c,Object.assign({flatShading:false,roughness:.55},o));
const mesh=(geo,mat,x=0,y=0,z=0,cast=true)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;return m};
const rnd=(a,b)=>a+Math.random()*(b-a);
const sc2=document.createElement('canvas');sc2.width=sc2.height=64;{const x=sc2.getContext('2d'),gg=x.createRadialGradient(32,32,0,32,32,32);gg.addColorStop(0,'rgba(255,255,255,1)');gg.addColorStop(.3,'rgba(255,255,255,.6)');gg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gg;x.fillRect(0,0,64,64)}
const dotTex=new THREE.CanvasTexture(sc2);
const ADD={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};
const seaU={t:{value:0},deep:{value:new THREE.Color()},shallow:{value:new THREE.Color()},sky:{value:new THREE.Color()},sd:{value:null},fc:{value:new THREE.Color()},fn:{value:70},ff:{value:210}};
const seaMat=new THREE.ShaderMaterial({uniforms:seaU,vertexShader:'varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`uniform float t,fn,ff;uniform vec3 deep,shallow,sky,sd,fc;varying vec3 wp;
 void main(){vec2 p=wp.xz;float r=length(p);vec2 g=vec2(cos(p.x*.35+t*1.3),cos(p.y*.3+t*1.1))*.35+vec2(cos((p.x+p.y)*.8+t*2.1),cos((p.x-p.y)*.7+t*1.7))*.18+vec2(cos(p.x*2.1-t*3.),cos(p.y*2.3+t*2.6))*.06;
 vec3 n=normalize(vec3(-g.x*.22,1.,-g.y*.22));vec3 v=normalize(cameraPosition-wp);float fr=pow(1.-max(dot(n,v),0.),3.);
 vec3 c=mix(shallow,deep,smoothstep(${46+1}.,${46+38}.,r));c=mix(c,sky,fr*.55);
 vec3 h=normalize(normalize(sd)+v);c+=vec3(1.,.95,.82)*pow(max(dot(n,h),0.),220.)*1.8;
 float fo=smoothstep(${46+3.5},${46+.3},r)*(.55+.45*sin(r*3.2-t*2.2));c=mix(c,vec3(1.,.99,.95),fo*.6);
 c=mix(c,fc,smoothstep(fn,ff,length(wp-cameraPosition)));gl_FragColor=vec4(c,1.);}`});
const cloudTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');for(let i=0;i<22;i++){const px=rnd(40,216),py=rnd(50,90),r=rnd(18,42),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,128)}return new THREE.CanvasTexture(c)})();
const uT={value:0};

/* ---------- worlds ---------- */
const TH={
 garden:{sky:['#45459a','#f79e80','#ffd199'],sun:[-1,.32,-.7],sunC:'#ffc98f',sunI:1.05,hemi:['#ffe0c8','#4c6b3c',.78],fog:'#f4c08e',sea:'#5b8fae',seaDeep:'#2d5f8a',seaShallow:'#6fb4c4',cloud:'#ffd9c0',ground:'#71ad49',hue:[80,115],edge:'#e8d2a0',pond:{x:-15,z:12,r:6.2,c:'#3f8aa3'},roof:['#b8322a','#cf4a32'],palm:.3,flowers:1,grass:1,ff:1},
 beach:{sky:['#2f7fd8','#8fcdf2','#e6f6ff'],sun:[.45,.85,-.35],sunC:'#fff0d0',sunI:.9,hemi:['#e8f4ff','#b89a66',.62],fog:'#cfeaf7',sea:'#2fb0c4',seaDeep:'#127fb4',seaShallow:'#58e0d4',cloud:'#ffffff',ground:'#dcc08a',hue:[38,55],edge:'#f6e7c0',pond:{x:15,z:-12,r:6.5,c:'#3fd0d0'},roof:['#2f7fa8','#3f9ac0'],palm:.85,flowers:.3,grass:.45,ff:.25}};
let world=new THREE.Group();scene.add(world);
let OBST=[],TREES=[],POND={x:0,z:0,r:1},curTheme=null,potLiquid,potGlow,potBeam,ffGeo,ffPos,ffBase=[],FF=0;
function disposeWorld(){world.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map&&m.map!==dotTex)m.map.dispose();m.dispose()})}});scene.remove(world);world=new THREE.Group();scene.add(world)}
const okSpot=(x,z,pad)=>Math.hypot(x-POND.x,z-POND.z)>POND.r+pad&&Math.hypot(x,z)>7+pad&&OBST.every(o=>Math.hypot(x-o.x,z-o.z)>o.r+pad)&&Math.abs(Math.hypot(x,z)-24)>2.2;
function blobGeo(r){const g=new THREE.IcosahedronGeometry(r,2),a=g.attributes.position,v=new THREE.Vector3(),sd=rnd(0,9);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const k=1+.08*Math.sin(v.x*2.3+sd)*Math.cos(v.y*2.1+sd)+.05*Math.sin(v.z*3.1+sd);v.multiplyScalar(k);a.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
function regTree(t,x,z){const mats=[];t.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;mats.push(o.material)}});TREES.push({x,z,mats,o:1})}
function buildWorld(name){seaU.sd.value=sunDir;if(curTheme===name)return;curTheme=name;disposeWorld();const T=TH[name],W=world;OBST=[{x:0,z:0,r:5}];TREES=[];POND=T.pond;
 skyU.top.value.set(T.sky[0]);skyU.mid.value.set(T.sky[1]);skyU.hor.value.set(T.sky[2]);sunDir.set(...T.sun).normalize();sun.position.copy(sunDir).multiplyScalar(80);sun.color.set(T.sunC);sun.intensity=T.sunI;
 hemi.color.set(T.hemi[0]);hemi.groundColor.set(T.hemi[1]);hemi.intensity=T.hemi[2];scene.fog.color.set(T.fog);
 const TX=QS().tex,gc=document.createElement('canvas');gc.width=gc.height=1024;const g0=gc.getContext('2d'),g=g0,tc=(x,z)=>[(x/R+1)*512,(z/R+1)*512];
 g.fillStyle=T.ground;g.fillRect(0,0,1024,1024);
 for(let i=0;i<3000;i++){g.fillStyle=`hsla(${T.hue[0]+Math.random()*(T.hue[1]-T.hue[0])},${40+Math.random()*25}%,${name==='beach'?52+Math.random()*20:30+Math.random()*28}%,.3)`;g.beginPath();g.arc(Math.random()*1024,Math.random()*1024,2+Math.random()*16,0,7);g.fill()}
 if(name==='beach'){const gr=g.createRadialGradient(512,512,40,512,512,330);gr.addColorStop(0,'rgba(110,170,70,.95)');gr.addColorStop(.7,'rgba(130,175,80,.6)');gr.addColorStop(1,'rgba(130,175,80,0)');g.fillStyle=gr;g.fillRect(0,0,1024,1024)}
 g.lineCap='round';g.strokeStyle=name==='beach'?'#c9a878':'#d8b98a';g.lineWidth=34;g.beginPath();g.arc(512,512,24/R*512,0,7);g.stroke();
 for(let a=0;a<4;a++){const an=a*Math.PI/2+Math.PI/4;g.beginPath();g.moveTo(...tc(Math.cos(an)*5,Math.sin(an)*5));g.lineTo(...tc(Math.cos(an)*38,Math.sin(an)*38));g.stroke()}
 {const [px,pz]=tc(POND.x,POND.z);g.fillStyle=name==='beach'?'#d9c08a':'#6b7f46';g.beginPath();g.arc(px,pz,(POND.r+1.4)/R*512,0,7);g.fill()}
 const rg=g.createRadialGradient(512,512,420,512,512,512);rg.addColorStop(0,'rgba(255,255,255,0)');rg.addColorStop(.6,T.edge);rg.addColorStop(1,T.edge);g.fillStyle=rg;g.fillRect(0,0,1024,1024);
 g.fillStyle='#cbbba0';g.fillRect(...tc(-5.5,-5.5),11/R*512,11/R*512);
 for(let i=0;i<9000;i++){g.fillStyle=`rgba(${name==='beach'?'255,250,235':'30,60,20'},${Math.random()*.06})`;g.fillRect(Math.random()*1024,Math.random()*1024,1+Math.random()*2,1+Math.random()*2)}
 let gsrc=gc;if(TX>1024){gsrc=document.createElement('canvas');gsrc.width=gsrc.height=TX;const gx=gsrc.getContext('2d');gx.imageSmoothingQuality='high';gx.drawImage(gc,0,0,TX,TX);for(let i=0;i<26000;i++){gx.fillStyle=`rgba(${Math.random()<.5?'255,255,230':'20,40,10'},${Math.random()*.07})`;gx.fillRect(Math.random()*TX,Math.random()*TX,1.5,1.5)}}
 const gtex=new THREE.CanvasTexture(gsrc);gtex.anisotropy=renderer.capabilities.getMaxAnisotropy();
 const ground=mesh(new THREE.CircleGeometry(R,96),new THREE.MeshLambertMaterial({map:gtex}),0,0,0,false);ground.rotation.x=-Math.PI/2;W.add(ground);
 W.add(mesh(new THREE.CylinderGeometry(R,R-6,9,96,1,true),M(name==='beach'?'#d8bf88':'#9a7447'),0,-4.5,0,false));
 seaU.deep.value.set(T.seaDeep);seaU.shallow.value.set(T.seaShallow);seaU.sky.value.set(T.sky[2]);seaU.fc.value.set(T.fog);
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),seaMat);sea.rotation.x=-Math.PI/2;sea.position.y=-1.3;W.add(sea);
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2+rnd(-.2,.2),d=rnd(230,330),c=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,color:T.cloud,transparent:true,opacity:rnd(.55,.9),depthWrite:false,fog:false}));c.position.set(Math.cos(a)*d,rnd(45,120),Math.sin(a)*d);const sc=rnd(90,170);c.scale.set(sc,sc*.45,1);W.add(c)}
 const pond=mesh(new THREE.CircleGeometry(POND.r,48),new THREE.MeshPhongMaterial({color:T.pond.c,specular:'#ffe0b0',shininess:120}),POND.x,.04,POND.z,false);pond.rotation.x=-Math.PI/2;W.add(pond);
 if(name==='garden'){const padM=M('#4f9a3e'),petM=M('#f08aa5',{emissive:'#5a1a2a',emissiveIntensity:.3}),petIn=M('#ffd25e');
  for(let i=0;i<11;i++){const a=rnd(0,7),r=rnd(1,POND.r-1),x=POND.x+Math.cos(a)*r,z=POND.z+Math.sin(a)*r;const pad=mesh(new THREE.CylinderGeometry(.65,.65,.05,14,1,false,0,5.8),padM,x,.08,z,false);pad.rotation.y=rnd(0,7);W.add(pad);
   if(i%2==0){const f=new THREE.Group();f.position.set(x,.15,z);for(let k=0;k<8;k++){const p=mesh(new THREE.ConeGeometry(.16,.55,4),petM);p.position.set(Math.cos(k*.785)*.14,.22,Math.sin(k*.785)*.14);p.rotation.set(Math.sin(k*.785)*.5,0,-Math.cos(k*.785)*.5);f.add(p)}f.add(mesh(new THREE.SphereGeometry(.12,8,6),petIn,0,.2,0));W.add(f)}}}
 else{const starM=M('#ff8a5c'),shellM=M('#ffd6e0');for(let i=0;i<26;i++){const a=rnd(0,7),r=rnd(38,44.5),x=Math.cos(a)*r,z=Math.sin(a)*r;
   if(i%2){const st=new THREE.Group();st.position.set(x,.05,z);for(let k=0;k<5;k++){const b=mesh(new THREE.BoxGeometry(.12,.06,.45),starM,0,0,0,false);b.position.set(Math.sin(k*1.257)*.2,0,Math.cos(k*1.257)*.2);b.rotation.y=k*1.257;st.add(b)}W.add(st)}
   else{const sh=mesh(new THREE.ConeGeometry(.22,.4,7),shellM,x,.15,z);sh.rotation.set(1.3,rnd(0,7),0);W.add(sh)}}
  for(let i=0;i<5;i++){const a=i*1.25+.4,x=Math.cos(a)*34,z=Math.sin(a)*34;if(!okSpot(x,z,2))continue;const u=new THREE.Group();u.position.set(x,0,z);u.add(mesh(new THREE.CylinderGeometry(.06,.06,2.6,6),M('#eee'),0,1.3,0));const top=mesh(new THREE.ConeGeometry(1.6,.7,8),M(['#ff5d6c','#ffcf3a','#3fa9f5'][i%3]),0,2.6,0);u.add(top);u.rotation.z=rnd(-.15,.15);W.add(u);OBST.push({x,z,r:.4})}
  const boat=new THREE.Group();boat.position.set(-R-4,-1.1,6);boat.rotation.y=.6;boat.add(mesh(new THREE.BoxGeometry(1.8,.6,6),M('#c0583a'),0,0,0));boat.add(mesh(new THREE.BoxGeometry(1.9,.12,6.1),M('#2f7fa8'),0,.35,0));boat.add(mesh(new THREE.CylinderGeometry(.05,.05,3,5),M('#6b4a2e'),0,1.8,.5));W.add(boat);
  const pier=mesh(new THREE.BoxGeometry(2.2,.25,9),M('#a07850'),0,-.6,R+3.5);W.add(pier);}
 /* sala + pot */
 {const s=new THREE.Group(),wood=M('#7a2e1f'),gold=M('#e6b422',{metalness:.6,roughness:.35});
  s.add(mesh(new THREE.BoxGeometry(9.5,.7,9.5),M('#d6c4a4'),0,.35,0));
  for(const [x,z] of [[3.8,3.8],[-3.8,3.8],[3.8,-3.8],[-3.8,-3.8]])s.add(mesh(new THREE.CylinderGeometry(.24,.28,3.8,8),wood,x,2.5,z));
  const r1=mesh(new THREE.ConeGeometry(7.4,2.3,4),F(T.roof[0]),0,5.3,0);r1.rotation.y=Math.PI/4;s.add(r1);
  const r2=mesh(new THREE.ConeGeometry(4.8,2.6,4),F(T.roof[1]),0,6.9,0);r2.rotation.y=Math.PI/4;s.add(r2);
  s.add(mesh(new THREE.ConeGeometry(.22,2,8),gold,0,9.1,0));
  for(const [x,z] of [[1,1],[-1,1],[1,-1],[-1,-1]]){const t=mesh(new THREE.ConeGeometry(.16,1.2,6),gold,x*5.15,4.6,z*5.15);t.rotation.set(z*.6,0,-x*.6);s.add(t);
   const lan=new THREE.Mesh(new THREE.SphereGeometry(.38,12,10),new THREE.MeshBasicMaterial({color:'#ffb347'}));lan.position.set(x*3.2,3.5,z*3.2);s.add(lan)}
  const pl=new THREE.PointLight('#c79bff',1.3,18,1.5);pl.position.y=3;s.add(pl);
  const bronze=M('#9a7350',{metalness:.45,roughness:.4,flatShading:false});
  s.add(mesh(new THREE.SphereGeometry(1.3,20,14,0,Math.PI*2,Math.PI*.25,Math.PI*.75),bronze,0,1.85,0));
  const rim=mesh(new THREE.TorusGeometry(.95,.12,8,24),gold,0,2.78,0);rim.rotation.x=Math.PI/2;s.add(rim);
  for(let i=0;i<3;i++)s.add(mesh(new THREE.CylinderGeometry(.1,.14,.8,6),bronze,Math.cos(i*2.1)*.9,.95,Math.sin(i*2.1)*.9));
  potLiquid=new THREE.Mesh(new THREE.CircleGeometry(.92,24),new THREE.MeshBasicMaterial({color:'#9b6cf0'}));potLiquid.rotation.x=-Math.PI/2;potLiquid.position.y=2.7;s.add(potLiquid);W.add(s)}
 potGlow=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:dotTex,color:'#b48cff'},ADD)));potGlow.position.set(0,3.2,0);potGlow.scale.setScalar(3);W.add(potGlow);
 potBeam=new THREE.Mesh(new THREE.CylinderGeometry(1,1.6,40,24,1,true),new THREE.MeshBasicMaterial(Object.assign({color:'#c9a8ff',opacity:.22,side:THREE.DoubleSide},ADD)));potBeam.position.y=20;potBeam.visible=false;W.add(potBeam);
 /* trees */
 const trunkM=M('#6b4a2e'),leafMs=['#3d8a3a','#4f9e3c','#2f7a3c','#5aa845'].map(c=>M(c)),pinkM=M('#f2a0c0'),yelM=M('#f2c62e'),purM=M('#a98ce0'),frondM=M('#4c9a3a',{side:THREE.DoubleSide}),coco=M('#5a3d1e');
 const roundTree=(x,z)=>{const t=new THREE.Group();t.position.set(x,0,z);const h=rnd(2,3);t.add(mesh(new THREE.CylinderGeometry(.22,.38,h,6),trunkM,0,h/2,0));
  const kind=Math.random(),mt=kind<.12?pinkM:kind<.24?yelM:kind<.32?purM:leafMs[Math.floor(Math.random()*4)];
  for(let i=0;i<4;i++)t.add(mesh(blobGeo(rnd(1.2,1.9)),mt,rnd(-.8,.8),h+rnd(.4,1.4),rnd(-.8,.8)));
  t.rotation.y=rnd(0,7);t.scale.setScalar(rnd(.9,1.25));W.add(t);OBST.push({x,z,r:.8});regTree(t,x,z)};
 const palm=(x,z)=>{const t=new THREE.Group();t.position.set(x,0,z);const lean=rnd(-.3,.3);let y=0,px=0;
  for(let i=0;i<6;i++){const s=mesh(new THREE.CylinderGeometry(.2,.26,1.1,6),trunkM,px,y+.55,0);s.rotation.z=-lean;t.add(s);y+=1.05;px+=Math.sin(lean)*1.05}
  for(let i=0;i<8;i++){const p=new THREE.Group();p.position.set(px,y,0);p.rotation.order='YXZ';p.rotation.set(.45,i*.785,0);p.add(mesh(new THREE.BoxGeometry(.6,.04,3.2),frondM,0,0,1.6));t.add(p)}
  for(let i=0;i<3;i++)t.add(mesh(new THREE.SphereGeometry(.22,6,5),coco,px+Math.cos(i*2)*.25,y-.25,Math.sin(i*2)*.25));
  t.rotation.y=rnd(0,7);W.add(t);OBST.push({x,z,r:.6});regTree(t,x,z)};
 let tries=0,placed=0;while(placed<40&&tries<3000){tries++;const a=rnd(0,7),r=rnd(9,43),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(x,z,2.4))continue;(Math.random()<T.palm+(r>36?.3:0)?palm:roundTree)(x,z);placed++}
 const rockM=F(name==='beach'?'#b8a890':'#9b9384');for(let i=0;i<14;i++){const a=rnd(0,7),r=rnd(10,44),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(x,z,1))continue;const s=rnd(.5,1.2);const k=mesh(new THREE.DodecahedronGeometry(s,0),rockM,x,s*.4,z);k.rotation.set(rnd(0,3),rnd(0,3),0);W.add(k);OBST.push({x,z,r:s*.9})}
 const bushM=M(name==='beach'?'#5f9a3e':'#3f7f36');for(let i=0;i<20;i++){const a=rnd(0,7),r=rnd(8,38),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(x,z,1))continue;const b=mesh(blobGeo(rnd(.7,1.1)),bushM,x,.5,z);b.scale.y=.75;W.add(b)}
 /* grass + flowers */
 const grassM=new THREE.MeshLambertMaterial({color:'#fff'});
 grassM.onBeforeCompile=sh=>{sh.uniforms.uT=uT;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat sw=sin(uT*2.2+instanceMatrix[3].x*.35+instanceMatrix[3].z*.25)*.18*position.y;transformed.x+=sw;transformed.z+=sw*.6;')};
 const bladeG=new THREE.ConeGeometry(.07,.7,3);bladeG.translate(0,.35,0);
 const GN=Math.floor(4600*QS().grass*T.grass),grass=new THREE.InstancedMesh(bladeG,grassM,GN),dm=new THREE.Object3D(),col=new THREE.Color();
 const maxR=name==='beach'?30:R-2.5;
 for(let i=0;i<GN;i++){let x,z;do{const a=rnd(0,7),r=Math.sqrt(Math.random())*maxR;x=Math.cos(a)*r;z=Math.sin(a)*r}while(Math.hypot(x-POND.x,z-POND.z)<POND.r+.3||(Math.abs(x)<5.5&&Math.abs(z)<5.5)||Math.abs(Math.hypot(x,z)-24)<1.6);
  dm.position.set(x,0,z);dm.rotation.set(rnd(-.2,.2),rnd(0,7),rnd(-.2,.2));dm.scale.setScalar(rnd(.6,1.4));dm.updateMatrix();grass.setMatrixAt(i,dm.matrix);grass.setColorAt(i,col.setHSL(rnd(.2,.3),rnd(.45,.65),rnd(.3,.46)))}
 W.add(grass);
 const FN=Math.floor(400*T.flowers),flw=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,6,4),new THREE.MeshLambertMaterial({color:'#fff'}),FN),fcols=['#ff9ec4','#ffd23f','#ffffff','#5b4bd6','#c79bff'];
 for(let i=0;i<FN;i++){let x,z;do{const a=rnd(0,7),r=rnd(6,maxR);x=Math.cos(a)*r;z=Math.sin(a)*r}while(Math.hypot(x-POND.x,z-POND.z)<POND.r+.5||Math.abs(Math.hypot(x,z)-24)<1.6);
  dm.position.set(x,rnd(.35,.6),z);dm.rotation.set(0,0,0);dm.scale.setScalar(rnd(.8,1.3));dm.updateMatrix();flw.setMatrixAt(i,dm.matrix);flw.setColorAt(i,col.set(fcols[i%5]))}
 W.add(flw);
 FF=Math.floor(260*T.ff);ffPos=new Float32Array(FF*3);ffBase=[];for(let i=0;i<FF;i++){const a=rnd(0,7),r=rnd(3,R-2);ffBase.push([Math.cos(a)*r,rnd(.6,5),Math.sin(a)*r,rnd(0,7)])}
 ffGeo=new THREE.BufferGeometry();ffGeo.setAttribute('position',new THREE.BufferAttribute(ffPos,3));
 W.add(new THREE.Points(ffGeo,new THREE.PointsMaterial(Object.assign({color:name==='beach'?'#ffffff':'#fff2a0',size:.55,map:dotTex},ADD))))}

/* ---------- herb plants (one prototype per kind, cloned) ---------- */
const LEAF=new THREE.SphereGeometry(1,12,8);LEAF.translate(0,0,1);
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
 scene.add(gp);const p={k,gp,ring,beam,orb,seed:rnd(0,9)};picks.push(p);return p}
function removePick(p){scene.remove(p.gp);p.ring.geometry.dispose();p.ring.material.dispose();p.beam.geometry.dispose();p.beam.material.dispose();p.orb.material.dispose()}
function clearPicks(){picks.forEach(removePick);picks.length=0}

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
{const gt=new THREE.DataTexture(new Uint8Array([150,150,150,255,205,205,205,255,255,255,255,255]),3,1,THREE.RGBAFormat);gt.minFilter=gt.magFilter=THREE.NearestFilter;gt.needsUpdate=true;
 const olM=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{c:{value:new THREE.Color('#3b2758')}},vertexShader:'void main(){vec3 p=position+normal*.018;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}'});
 const conv=new Map(),list=[];P.traverse(o=>{if(o.isMesh)list.push(o)});
 list.forEach(o=>{const m=o.material;if(!conv.has(m))conv.set(m,new THREE.MeshToonMaterial({color:m.color,gradientMap:gt,emissive:m.emissive,emissiveIntensity:m.emissiveIntensity*.6,side:m.side}));o.material=conv.get(m);
  o.geometry.computeBoundingSphere();const s=o.scale,r=o.geometry.boundingSphere.radius*Math.max(s.x,s.y,s.z);if(r>.12&&o.geometry.type!=='TorusGeometry'){const ol=new THREE.Mesh(o.geometry,olM);ol.castShadow=false;o.add(ol)}})}
const pShadow=new THREE.Mesh(new THREE.CircleGeometry(.65,20),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.25,depthWrite:false}));pShadow.rotation.x=-Math.PI/2;scene.add(pShadow);

const trail=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(60*3),3)),new THREE.PointsMaterial(Object.assign({color:'#d9c2ff',size:.35,map:dotTex,opacity:.8},ADD)));scene.add(trail);let trI=0;

/* ---------- foes (โรคร้าย) ---------- */
const ICO=new THREE.IcosahedronGeometry(1,0),ICOV=[];{const a=ICO.attributes.position,seenV=new Set();for(let i=0;i<a.count;i++){const v=new THREE.Vector3().fromBufferAttribute(a,i),k=v.toArray().map(n=>n.toFixed(2)).join();if(!seenV.has(k)){seenV.add(k);ICOV.push(v.normalize())}}}
const SPIKE=new THREE.ConeGeometry(.16,.5,6);SPIKE.translate(0,.25,0);
function makeFoe(color,sz=1){const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);const mat=S(color,{roughness:.4,emissive:'#000'}),spm=S(new THREE.Color(color).multiplyScalar(.7));
 inner.add(mesh(new THREE.IcosahedronGeometry(.75,1),mat));
 ICOV.forEach(v=>{const s=mesh(SPIKE,spm);s.position.copy(v).multiplyScalar(.68);s.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v);inner.add(s)});
 const ey=S('#fff'),pu=S('#1a1020'),br=M('#2a1020');
 for(const s of[-1,1]){inner.add(mesh(new THREE.SphereGeometry(.2,12,10),ey,s*.25,.12,.62,false));inner.add(mesh(new THREE.SphereGeometry(.1,8,6),pu,s*.23,.1,.8,false));const b=mesh(new THREE.BoxGeometry(.3,.07,.05),br,s*.25,.38,.7,false);b.rotation.z=s*.45;inner.add(b)}
 const mo=mesh(new THREE.TorusGeometry(.14,.035,6,12,Math.PI),pu,0,-.22,.7,false);inner.add(mo);
 g.scale.setScalar(sz);scene.add(g);return {g,inner,mat,hp:2,flash:0,h:0,tx:0,tz:0,t:rnd(0,9),stun:0,alive:true,sz}}
let foes=[];
function clearFoes(){foes.forEach(f=>scene.remove(f.g));foes=[]}
let boss=null;
function makeBoss(){const f=makeFoe('#7bbf3a',3.1);f.hp=f.max=46;f.boss=true;
 const crown=new THREE.Group();crown.position.y=1.05;f.inner.add(crown);const gm=S('#ffd34a',{metalness:.6,roughness:.3});
 crown.add(mesh(new THREE.CylinderGeometry(.55,.6,.25,10,1,true),gm));for(let i=0;i<5;i++){const c=mesh(new THREE.ConeGeometry(.12,.38,6),gm,Math.cos(i*1.257)*.55,.28,Math.sin(i*1.257)*.55);crown.add(c)}
 crown.add(mesh(new THREE.SphereGeometry(.12,10,8),S('#c040ff',{emissive:'#6a1090',emissiveIntensity:.6}),0,.15,.6));
 const aura=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:dotTex,color:'#b0ff6a',opacity:.45},ADD)));aura.scale.setScalar(3.6);f.g.add(aura);f.aura=aura;
 f.state='move';f.st=0;f.sprayT=2.5;f.chargeT=7;f.sum=[.7,.4];return f}
const shots=[],drops=[];
const shotGeo=new THREE.SphereGeometry(.22,10,8),shotMat=new THREE.MeshBasicMaterial({color:'#c9ff9a'}),dropGeo=new THREE.SphereGeometry(.34,10,8),dropMat=new THREE.MeshBasicMaterial({color:'#a6e04a'});
function fx(geo,mat,col,scale){const m=new THREE.Mesh(geo,mat),sp=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:dotTex,color:col},ADD)));sp.scale.setScalar(scale);m.add(sp);scene.add(m);return m}
const waves=[];

/* ---------- dew ---------- */
const dews=[],dewM=new THREE.MeshStandardMaterial({color:'#a9e6ff',emissive:'#3fb0e8',emissiveIntensity:.7,roughness:.1,metalness:.2,transparent:true,opacity:.92});
const dewG=new THREE.SphereGeometry(.26,12,10),dewT=new THREE.ConeGeometry(.19,.32,12);
for(let i=0;i<30;i++){const d=new THREE.Group();d.add(mesh(dewG,dewM,0,0,0));d.add(mesh(dewT,dewM,0,.26,0));d.visible=false;scene.add(d);dews.push({m:d,back:0})}
const freeSpot=(pad,minR=8)=>{let x,z,k=0;do{const a=rnd(0,7),r=rnd(minR,R-3);x=Math.cos(a)*r;z=Math.sin(a)*r;k++}while(k<80&&(!okSpot(x,z,pad)||picks.some(p=>Math.hypot(p.gp.position.x-x,p.gp.position.z-z)<5)));return [x,z]};
function placeDew(d){const [x,z]=freeSpot(.5);d.m.position.set(x,1,z);d.m.visible=true;d.back=0}
const bursts=[];
function burst(p,color,n=28,spd=5){const pos=new Float32Array(n*3),vel=[];for(let i=0;i<n;i++){pos.set([p.x,p.y,p.z],i*3);vel.push(new THREE.Vector3(rnd(-1,1),rnd(.5,2),rnd(-1,1)).multiplyScalar(rnd(.6,1.4)*spd))}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const pts=new THREE.Points(geo,new THREE.PointsMaterial(Object.assign({color,size:.6,map:dotTex},ADD)));scene.add(pts);bursts.push({pts,vel,life:1.1})}

/* ---------- audio: sfx + generative music ---------- */
let ac=null,master,musG,sfxG,muted=false,noiseBuf;
function initAudio(){if(ac){ac.resume&&ac.resume();return}try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 master=ac.createGain();master.connect(ac.destination);musG=ac.createGain();musG.gain.value=.55;musG.connect(master);sfxG=ac.createGain();sfxG.connect(master);
 const dl=ac.createDelay();dl.delayTime.value=.32;const fb=ac.createGain();fb.gain.value=.28;const wet=ac.createGain();wet.gain.value=.3;musG.connect(dl);dl.connect(fb).connect(dl);dl.connect(wet).connect(master);
 noiseBuf=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 setInterval(schedule,40)}
function nt(f,t,d,type,v,dest,f2){const o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(v,t+Math.min(.02,d/4));gn.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(gn).connect(dest);o.start(t);o.stop(t+d+.05)}
function hat(t,v=.05){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),gn=ac.createGain();s.buffer=noiseBuf;f.type='highpass';f.frequency.value=7000;gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+.06);s.connect(f).connect(gn).connect(musG);s.start(t);s.stop(t+.08)}
function kick(t,v=.5){nt(120,t,.25,'sine',v,musG,40)}
function tone(f,d=.15,type='sine',v=.12,w=0,f2){if(!ac||muted)return;nt(f,ac.currentTime+w,d,type,v,sfxG,f2)}
const mf=n=>440*Math.pow(2,(n-69)/12);
const SC_MAJ=[0,2,4,7,9],SC_MIN=[0,3,5,7,10];
const deg=(root,sc,i)=>root+sc[((i%5)+5)%5]+12*Math.floor(i/5);
const TRACKS={
 title:{bpm:66,sc:SC_MAJ,prog:[62,57,59,55],pad:true,lead:'triangle',leadV:.07,bass:.1,drum:0,mel:[4,5,6,5,4,2,3,4, 2,3,4,3,2,0,1,2]},
 field:{bpm:104,sc:SC_MAJ,prog:[60,57,53,55],pad:false,lead:'triangle',leadV:.06,bass:.11,drum:1,mel:[0,2,4,2,5,4,2,1, 2,4,5,7,6,4,5,4]},
 boss:{bpm:142,sc:SC_MIN,prog:[57,53,55,52],pad:false,lead:'square',leadV:.035,bass:.13,drum:2,mel:[0,2,3,4,3,2,4,5, 7,5,4,3,4,2,3,0]},
 calm:{bpm:80,sc:SC_MAJ,prog:[60,65,62,67],pad:true,lead:'sine',leadV:.06,bass:.07,drum:0,mel:[2,4,5,4,2,1,2,0, 4,5,7,5,4,2,4,2]}};
let track=null,nextT=0,step=0;
function setMusic(n){if(track===n)return;track=n;step=0;if(ac)nextT=ac.currentTime+.1}
function schedule(){if(!ac||!track)return;const T=TRACKS[track],sp=60/T.bpm/2;
 if(nextT<ac.currentTime-.5)nextT=ac.currentTime+.05;
 while(nextT<ac.currentTime+.2){const t=nextT,bar=Math.floor(step/8)%4,s8=step%8,root=T.prog[bar];
  if(!muted){
   if(T.pad&&s8===0)[0,4,7].forEach((iv,k)=>{nt(mf(root+iv+(T.sc===SC_MIN&&iv===4?-1:0)),t,sp*8.5,'sine',.035,musG);nt(mf(root+iv+12),t,sp*8.5,'triangle',.012,musG)});
   if(T.drum===0){if(s8%4===0)nt(mf(root-12),t,sp*3.5,'sine',T.bass,musG)}
   else{const bp=T.drum===2?[0,1,2,3,4,5,6,7]:[0,3,4,6];if(bp.includes(s8))nt(mf(root-12+(s8===6&&T.drum===1?7:0)),t,sp*.9,'triangle',T.bass,musG);
    if(s8%4===0)kick(t,T.drum===2?.45:.32);if(T.drum===2&&s8%4===2)hat(t,.09);hat(t,s8%2?.025:.045)}
   const mi=T.mel[(step%16)],phr=Math.floor(step/16)%4,var_=phr===3?1:0;
   if(T.drum===0?s8%2===0:true){const n=deg(root+12,T.sc,mi+var_),dur=T.drum===0?sp*2.2:sp*.9;if(!(T.drum===1&&s8===7))nt(mf(n),t,dur,T.lead,T.leadV,musG);if(T.drum===0&&s8%4===2)nt(mf(n+12),t+sp*.5,sp,'sine',.02,musG)}}
  nextT+=sp;step++}}
const PENTA=[523,587,659,784,880,1046,1175];
const sfx={dew:c=>{tone(PENTA[Math.min(c,6)],.18,'sine',.09);tone(PENTA[Math.min(c,6)]*2,.12,'sine',.03,.04)},herb:()=>[0,2,4].forEach((n,i)=>tone(PENTA[n],.35,'triangle',.11,i*.08)),
 wrong:()=>{tone(311,.25,'square',.05);tone(233,.35,'square',.05,.15)},ready:()=>[0,2,4,6].forEach((n,i)=>tone(PENTA[n],.4,'triangle',.1,i*.1)),
 brew:()=>{for(let i=0;i<10;i++)tone(rnd(300,900),.25,'sine',.05,i*.07);[0,2,3,4,5,6].forEach((n,i)=>tone(PENTA[n],.5,'triangle',.11,.7+i*.1))},
 jump:()=>tone(330,.18,'square',.03,0,660),hurt:()=>tone(200,.3,'sawtooth',.07,0,80),shot:()=>tone(900,.12,'triangle',.05,0,1500),hit:()=>tone(160,.12,'square',.06,0,90),
 press:()=>{tone(120,.6,'sawtooth',.06,0,60);tone(500,.4,'triangle',.07,0,1200)},pop:()=>{tone(700,.1,'square',.05,0,200);tone(1200,.2,'triangle',.06,.05)},
 roar:()=>{tone(90,.8,'sawtooth',.08,0,50);tone(140,.8,'square',.04,.05,70)},
 win:()=>[0,1,2,3,4,5,6,5,6].forEach((n,i)=>tone(PENTA[n],.4,'triangle',.1,i*.12)),lose:()=>[4,3,2,1,0].forEach((n,i)=>tone(PENTA[n]/2,.5,'triangle',.09,i*.18)),
 ok:()=>[2,4,6].forEach((n,i)=>tone(PENTA[n],.25,'sine',.08,i*.06)),ui:()=>tone(880,.06,'sine',.05)};
function setMute(m){muted=m;if(master)master.gain.value=m?0:1;document.querySelectorAll('.sndW').forEach(e=>e.style.display=m?'none':'');$('#mSnd').textContent='เสียง: '+(m?'ปิด':'เปิด')}
document.querySelectorAll('.sndBtn').forEach(b=>b.addEventListener('click',()=>{initAudio();setMute(!muted)}));

/* ---------- input ---------- */
const keys={};let jumpReq=false,shotReq=false,pressReq=false;
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'){jumpReq=true;e.preventDefault()}if(e.code==='KeyJ'||e.code==='KeyF')shotReq=true;if(e.code==='KeyK'||e.code==='KeyG')pressReq=true;if(e.code==='Escape'&&state==='play')openBook()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
let joy=null,rot=null,joyV={x:0,y:0},camYaw=0,camPitch=.5;
cv.addEventListener('pointerdown',e=>{if(state!=='play')return;
 if(e.pointerType==='touch'&&e.clientX<innerWidth*.5&&!joy){joy={id:e.pointerId,x:e.clientX,y:e.clientY};const j=$('#joy');j.style.display='block';j.style.left=e.clientX+'px';j.style.top=e.clientY+'px'}
 else if(!rot)rot={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(joy&&e.pointerId===joy.id){let dx=e.clientX-joy.x,dy=e.clientY-joy.y;const l=Math.hypot(dx,dy),m=50;if(l>m){dx*=m/l;dy*=m/l}joyV={x:dx/m,y:dy/m};$('#knob').style.transform=`translate(${dx}px,${dy}px)`}
 else if(rot&&e.pointerId===rot.id){camYaw-=(e.clientX-rot.x)*.006;camPitch=Math.min(1.1,Math.max(.2,camPitch+(e.clientY-rot.y)*.004));rot.x=e.clientX;rot.y=e.clientY}});
const endPtr=e=>{if(joy&&e.pointerId===joy.id){joy=null;joyV={x:0,y:0};$('#joy').style.display='none';$('#knob').style.transform=''}if(rot&&e.pointerId===rot.id)rot=null};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
$('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jumpReq=true});
$('#skShot').addEventListener('pointerdown',e=>{e.preventDefault();shotReq=true});
$('#skPress').addEventListener('pointerdown',e=>{e.preventDefault();pressReq=true});

/* ---------- ui helpers ---------- */
const OVS=['#title','#credits','#mapov','#lesson','#intro','#card','#potion','#book','#end'];
const showOv=id=>{OVS.forEach(s=>$(s).classList.toggle('hide',s!==id))};
const hideAll=()=>OVS.forEach(s=>$(s).classList.add('hide'));
let toastT;function toast(t,bad){const e=$('#toast');e.textContent=t;e.classList.toggle('bad',!!bad);e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>e.style.opacity=0,bad?3200:2400)}
const v3=new THREE.Vector3();
function scr(p){v3.copy(p).project(camera);return {x:(v3.x+1)/2*innerWidth,y:(1-v3.y)/2*innerHeight,ok:v3.z<1}}
function pop(p,text,color){const s=scr(p);if(!s.ok)return;const e=document.createElement('div');e.className='pop';e.style.left=s.x+'px';e.style.top=s.y+'px';e.style.color=color;e.textContent=text;document.body.appendChild(e);setTimeout(()=>e.remove(),1050)}
const leafIcon=c=>`<circle cx="40" cy="40" r="38" fill="${c}" opacity=".18"/><path d="M20 60C20 36 36 20 62 18c0 26-16 42-42 42z" fill="${c}"/><path d="M20 60L50 30M33 47l-1-10M41 39l9-1" stroke="#1d3b2a" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
const bottleIcon=c=>`<circle cx="40" cy="40" r="38" fill="${c}" opacity=".18"/><path d="M33 12h14v6h-2v10c9 3 15 11 15 21 0 12-9 20-20 20s-20-8-20-20c0-10 6-18 15-21V18h-2z" fill="#fffaf0" stroke="#5b3fa8" stroke-width="2.5"/><path d="M22 48c6 3 12-3 18 0s12 3 18 0c0 10-8 17-18 17s-18-7-18-17z" fill="${c}"/><circle cx="34" cy="55" r="2.5" fill="#fff" opacity=".8"/>`;
const swordIcon=`<circle cx="40" cy="40" r="38" fill="#f6cf6a" opacity=".25"/><path d="M40 10l8 30-8 22-8-22z" fill="#fff6cf" stroke="#a8641a" stroke-width="2"/><path d="M24 58h32" stroke="#a8641a" stroke-width="5" stroke-linecap="round"/><path d="M40 60v12" stroke="#5b3fa8" stroke-width="6" stroke-linecap="round"/>`;
const nodeIcon=(type,c)=>type==='lesson'?`<svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="26" fill="${c}" opacity=".2"/><path d="M10 22l17-8 17 8-17 8z" fill="${c}"/><path d="M17 26v9c6 4 14 4 20 0v-9" fill="none" stroke="${c}" stroke-width="3"/></svg>`:type==='soon'?`<svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="26" fill="#cfc2e0"/><path d="M12 40l10-16 6 8 5-6 9 14z" fill="#fffaf0"/></svg>`:`<svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="26" fill="${c}" opacity=".25"/><ellipse cx="27" cy="34" rx="18" ry="7" fill="${c}"/><path d="M27 12v20M27 14l9 6-9 2" stroke="#5b3fa8" stroke-width="2.5" fill="#f6cf6a"/></svg>`;

/* ---------- title / credits / map ---------- */
{const sp=$('#sparks');for(let i=0;i<34;i++){const s=document.createElement('i');s.className='spark';s.style.left=rnd(0,100)+'%';s.style.animationDuration=rnd(6,14)+'s';s.style.animationDelay=-rnd(0,14)+'s';const z=rnd(3,8);s.style.width=s.style.height=z+'px';sp.appendChild(s)}}
let titleReady=false;
function wake(){if(titleReady||$('#title').classList.contains('hide'))return;titleReady=true;initAudio();setMusic('title');$('#press').classList.add('off');$('#menu').classList.add('on');sfx.ok();setTimeout(()=>$('#mStart').focus(),50)}
$('#title').addEventListener('pointerdown',e=>{if(!titleReady){e.preventDefault();wake()}});
addEventListener('keydown',()=>{if(state==='title')wake()});
$('#mStart').onclick=()=>{sfx.ui();openMap()};
$('#mQual').textContent='ภาพ: '+QS().name;$('#mQual').onclick=()=>{sfx.ui();applyQuality({high:'mid',mid:'low',low:'high'}[quality])};
$('#mCred').onclick=()=>{sfx.ui();showOv('#credits');setMusic('calm');const r=$('#roll');r.style.animation='none';r.offsetHeight;r.style.animation=''};
$('#credX').onclick=()=>{showOv('#title');setMusic('title')};
$('#roll').addEventListener('animationend',()=>{if(!$('#credits').classList.contains('hide')){showOv('#title');setMusic('title')}});
function openMap(){state='map';document.body.classList.remove('playing');hudShow(false);clearPicks();clearFoes();clearShots();dews.forEach(d=>d.m.visible=false);if(boss){scene.remove(boss.g);boss=null}
 if(curTheme!=='garden'&&curTheme!==null){}setMusic('calm');
 $('#nodes').innerHTML=NODES.map((n,i)=>{const done=i<SAVE.prog,now=i===SAVE.prog,lock=i>SAVE.prog||n.type==='soon';
  let t,d,c='#5b3fa8';if(n.type==='lesson'){const L=LESSONS[n.i];t='ห้องเรียน: '+L.t;d=`${L.teacher} · ปลดล็อกสกิล ${SKILLS[L.skill].name}`;c=L.col}
  else if(n.type==='ch'){const C=CH[n.i];t=`บทที่ ${n.i+1} ${C.name}`;d=C.levels.map(q=>q.boss?'บอส':q.t).join(' · ');c=n.i?'#2fb0c4':'#4f9e3c';if(SAVE.best[C.id])d+=` · สถิติ ${SAVE.best[C.id]} แต้ม`}
  else{t=n.t;d=n.d}
  const st=n.type==='soon'?'เร็วๆ นี้':done?'สำเร็จแล้ว':now?'ไปต่อเลย':'ล็อกอยู่';
  return `<button class="node ${done?'done':''} ${now&&n.type!=='soon'?'now':''} ${lock?'lock':''}" data-n="${i}" ${lock?'disabled':''}>${nodeIcon(n.type,c)}<span><b>${t}</b><small>${d}</small></span><span class="st">${st}</span></button>`}).join('');
 showOv('#mapov')}
$('#nodes').onclick=e=>{const b=e.target.closest('[data-n]');if(!b||b.disabled)return;sfx.ui();const n=NODES[+b.dataset.n];curNode=+b.dataset.n;if(n.type==='lesson')startLesson(n.i);else if(n.type==='ch')startChapter(n.i)};
$('#mapTitle').onclick=()=>{state='title';titleReady=true;showOv('#title');setMusic('title')};
$('#mapBook').onclick=()=>openBook();
$('#mapReset').onclick=()=>{const b=$('#mapReset');if(b.dataset.c){SAVE={prog:0,skills:[],seen:[],best:{}};seen.clear();save();b.dataset.c='';b.textContent='ล้างความคืบหน้าแล้วเริ่มใหม่';openMap()}else{b.dataset.c='1';b.textContent='แตะอีกครั้งเพื่อยืนยันการล้างข้อมูล'}};
let curNode=0;
function completeNode(){SAVE.prog=Math.max(SAVE.prog,curNode+1);save()}

/* ---------- lessons ---------- */
const teacherSvg=c=>`<svg viewBox="0 0 58 58"><circle cx="29" cy="29" r="28" fill="${c}" opacity=".2"/><circle cx="29" cy="25" r="11" fill="#ffd9bf"/><path d="M17 22c2-10 22-10 24 0-4-4-20-4-24 0z" fill="#e6e6e6"/><circle cx="25" cy="25" r="1.6" fill="#333"/><circle cx="33" cy="25" r="1.6" fill="#333"/><path d="M25 30q4 3 8 0" stroke="#333" stroke-width="1.5" fill="none"/><path d="M12 54c2-10 9-15 17-15s15 5 17 15" fill="${c}"/></svg>`;
function startLesson(i){const L=LESSONS[i];state='lesson';setMusic('calm');let qi=0,wrongs=0;
 const body=$('#lessonBody');
 const intro=()=>{body.innerHTML=`<p class="kick">ห้องเรียนหมู่เกาะสมุนไพร</p><h2>${L.t}</h2><div class="teacher">${teacherSvg(L.col)}<div><b style="font-family:Mitr;font-weight:500">${L.teacher}</b><p>วันนี้ครูจะสอนเรื่องสำคัญ ตั้งใจฟังนะอัญชัน แล้วตอบคำถามให้ถูกเพื่อรับสกิลใหม่</p></div></div><ul class="pts">${L.pts.map(p=>`<li>${p}</li>`).join('')}</ul><div class="row"><button class="btn" id="lGo">พร้อมตอบคำถามแล้ว</button></div>`;$('#lGo').onclick=()=>{sfx.ui();ask()}};
 const ask=()=>{const Q=L.quiz[qi];body.innerHTML=`<p class="kick">คำถามที่ ${qi+1} จาก ${L.quiz.length}</p><h2>${Q.q}</h2><div class="opts">${Q.o.map((o,k)=>`<button class="opt" data-k="${k}">${o}</button>`).join('')}</div><div id="lWhy"></div>`;
  body.querySelector('.opts').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||body.dataset.lock)return;const k=+b.dataset.k;
   if(k===Q.a){b.classList.add('right');sfx.ok();body.dataset.lock=1;$('#lWhy').innerHTML=`<p class="why">ถูกต้อง! ${Q.why}</p><div class="row"><button class="btn" id="lNext">${qi<L.quiz.length-1?'ข้อต่อไป':'รับสกิล'}</button></div>`;$('#lNext').onclick=()=>{body.dataset.lock='';qi++;qi<L.quiz.length?ask():reward()}}
   else{b.classList.add('wrong');wrongs++;sfx.wrong();$('#lWhy').innerHTML=`<p class="why">ยังไม่ถูก ลองอีกครั้งนะ คำใบ้: ย้อนนึกถึงสิ่งที่ครูสอน</p>`}}};
 const reward=()=>{gaEvent('lesson_complete',{lesson:L.t,wrong:wrongs});const sk=SKILLS[L.skill];if(!SAVE.skills.includes(L.skill))SAVE.skills.push(L.skill);completeNode();sfx.win();
  body.innerHTML=`<div class="skillnew"><p class="kick">ปลดล็อกสกิลใหม่</p><div class="orb" style="background:${sk.bg}">${sk.name}</div><h2>${sk.name}</h2><p style="margin-top:6px">${sk.desc}</p><p class="note">ตอบผิดระหว่างเรียน ${wrongs} ครั้ง</p><div class="row"><button class="btn" id="lDone">กลับแผนที่</button></div></div>`;$('#lDone').onclick=openMap};
 intro();showOv('#lesson')}

/* ---------- chapters / levels ---------- */
let state='title',hearts=3,maxHearts=3,score=0,tLeft=TIME,inv=0,vy=0,combo=0,lastDew=-9,stomps=0,dewN=0,kills=0,gtime=0,ch=0,li=0,have={},wrongN=0,brewT=0,ready=false,levelStartScore=0,cdShot=0,cdPress=0,healT=0;
const vel=new THREE.Vector3(),kb=new THREE.Vector3();
const C=()=>CH[ch],Q=()=>CH[ch].levels[li];
function hudShow(on){$('#hud').style.display=on?'flex':'none';$('#map').style.display=on?'block':'none';$('#quest').style.display=on?'block':'none';if(!on)$('#boss').style.display='none';$('#tag').style.display='none'}
function startChapter(i){ch=i;li=0;score=0;stomps=0;dewN=0;wrongN=0;kills=0;buildWorld(C().theme);showIntro()}
function showIntro(){const q=Q();state='intro';hudShow(false);document.body.classList.remove('playing');setMusic(q.boss?'boss':'calm');
 $('#iNo').textContent=`บทที่ ${ch+1} ${C().name} · ${q.boss?'ด่านบอส':`ด่าน ${li+1} จาก ${C().levels.length}`}`;$('#iT').textContent=q.t;$('#iWho').textContent=q.who;$('#iSym').textContent=q.sym;
 if(q.boss){$('#iNeedH').textContent='วิธีพิชิต';$('#iNeed').innerHTML='<p>ยิงลูกยาและใช้ประคบร้อนใส่จอมมาร หลบละอองไอสีเขียวที่มันพ่นออกมา เก็บฟ้าทะลายโจรที่งอกขึ้นในสนามเพื่อฟื้นพลังใจ</p>'}
 else{$('#iNeedH').textContent='ตำรับที่ต้องหา';$('#iNeed').innerHTML=Object.entries(q.need).map(([k,n])=>`<div class="chip"><i style="background:${HERBS[k].col}"></i><span>${HERBS[k].name} ${n} ต้น</span></div>`).join('')}
 $('#iFoe').innerHTML=`<i style="background:${q.foe[1]}"></i><span>ระวัง <b>${q.foe[0]}</b> ${q.boss?'บอสใหญ่ประจำชายหาด':'ออกอาละวาดอยู่ในด่านนี้'}</span>`;
 const sk=SAVE.skills.map(s=>`${SKILLS[s].name} (${SKILLS[s].key})`).join(' และ ');
 $('#iNote').textContent=(q.boss?'':'สมุนไพรบนเกาะมีหลายชนิดปะปนกัน เก็บผิดจะเสียเวลา 8 วินาที เก็บครบแล้วกลับไปปรุงยาที่หม้อยาในศาลา ')+(sk?`สกิลที่มี: ${sk} กระโดดเหยียบศัตรูก็ได้`:'ยังไม่มีสกิลโจมตี ใช้การกระโดดเหยียบศัตรูแทน');
 $('#iGo').textContent=q.boss?'เข้าสู่การต่อสู้':'ออกเดินทาง';showOv('#intro');setTimeout(()=>$('#iGo').focus(),50)}
$('#iGo').onclick=()=>{gaEvent('level_start',{chapter:C().id,level:li+1,boss:!!Q().boss});hideAll();setupLevel();state='play';document.body.classList.add('playing');hudShow(true);setMusic(Q().boss?'boss':'field');
 if(Q().boss){sfx.roar();toast('จอมมารหวัดเจ็บคอปรากฏตัวแล้ว!',true)}else toast('มองหาลำแสงสมุนไพร เดินเข้าไปเพื่อเก็บ')};
function clearShots(){shots.forEach(s=>scene.remove(s.m));shots.length=0;drops.forEach(s=>scene.remove(s.m));drops.length=0;waves.forEach(w=>scene.remove(w.m));waves.length=0}
function setupLevel(){const q=Q();clearPicks();clearFoes();clearShots();if(boss){scene.remove(boss.g);boss=null}
 have={};HK.forEach(k=>have[k]=0);ready=false;potBeam.visible=false;
 maxHearts=q.boss?5:3;hearts=maxHearts;tLeft=q.boss?180:TIME;inv=0;vy=0;combo=0;cdShot=0;cdPress=0;healT=0;P.position.set(0,0,8);P.rotation.y=0;vel.set(0,0,0);kb.set(0,0,0);camYaw=0;camPitch=.5;
 if(q.boss){for(let i=0;i<3;i++){const [x,z]=freeSpot(2.4,12);spawnPick('fa',x,z)}boss=makeBoss();boss.g.position.set(0,0,-24);P.position.set(0,0,20);$('#bossName').textContent=q.foe[0];$('#boss').style.display='block';updBoss()}
 else{const list=[];HK.forEach(k=>{const n=q.need[k]?q.need[k]+1:1;for(let i=0;i<n;i++)list.push(k)});
  if(Object.keys(q.need).length===1)HK.filter(k=>!q.need[k]).sort(()=>Math.random()-.5).slice(0,3).forEach(k=>list.push(k));
  list.sort(()=>Math.random()-.5).forEach(k=>{const [x,z]=freeSpot(2.4);spawnPick(k,x,z)});
  const n=3+li+ch;for(let i=0;i<n;i++)spawnFoe(q.foe[1],1,2)}
 dews.forEach((d,i)=>{if(i<(q.boss?10:30))placeDew(d);else d.m.visible=false});
 levelStartScore=score;updQuest();updHud()}
function spawnFoe(col,sz,hp){const f=makeFoe(col,sz);f.hp=hp;let x,z;do{[x,z]=freeSpot(1,10)}while(Math.hypot(x-P.position.x,z-P.position.z)<12);f.g.position.set(x,0,z);f.tx=x;f.tz=z;foes.push(f);return f}
const heartSvg=on=>`<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z" fill="${on?'#ff6b9a':'rgba(255,255,255,.25)'}"/></svg>`;
let lastHud='';
function updHud(){const s=Math.max(0,Math.ceil(tLeft)),k=[hearts,maxHearts,score,s,ch,li].join('|');if(k===lastHud)return;lastHud=k;
 $('#hearts').innerHTML=Array.from({length:maxHearts},(_,i)=>heartSvg(i<hearts)).join('');$('#lv').textContent=Q().boss?'บอส':`ด่าน ${ch+1}-${li+1}`;$('#sc').textContent=score+' แต้ม';$('#time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('#time').classList.toggle('low',s<=20)}
function updQuest(){const q=Q();$('#qT').textContent=q.t;
 if(q.boss){$('#qS').textContent='ยิงลูกยา ใช้ประคบร้อน หลบละอองไอ';$('#qList').innerHTML=`<div class="chip"><i style="background:${HERBS.fa.col}"></i><span>เก็บฟ้าทะลายโจร ฟื้นพลังใจ 1 ดวง</span></div>`;$('#qGo').textContent='';return}
 $('#qS').textContent=`${q.who}: ${q.sym}`;
 $('#qList').innerHTML=Object.entries(q.need).map(([k,n])=>`<div class="chip ${have[k]>=n?'ok':''}"><i style="background:${HERBS[k].col}"></i><span>${HERBS[k].name} ${Math.min(have[k],n)}/${n}</span></div>`).join('');
 $('#qGo').textContent=ready?'ครบแล้ว! กลับไปปรุงยาที่ศาลา':''}
function updBoss(){if(boss)$('#bossHp').style.width=Math.max(0,boss.hp/boss.max*100)+'%'}
function showCard(k){const h=HERBS[k];$('#cIcon').innerHTML=leafIcon(h.col);$('#cName').textContent=h.name;$('#cSci').textContent=h.sci;$('#cPart').textContent=h.part;$('#cUse').textContent=h.use;$('#cWarn').textContent=h.warn;$('#cFact').textContent='รู้ไหม? '+h.fact;showOv('#card')}
$('#cGo').onclick=()=>openBook(bookFrom);
let bookFrom='map';
function openBook(from){if(typeof from!=='string')from=state==='play'?'play':state==='end'?'end':'map';bookFrom=from;if(state==='play')state='book';
 $('#grid').innerHTML=HK.map(k=>seen.has(k)?`<button class="slot" data-k="${k}"><svg viewBox="0 0 80 80">${leafIcon(HERBS[k].col)}</svg>${HERBS[k].name}</button>`:`<div class="slot no"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="38" fill="#cfc2e0"/><text x="40" y="52" text-anchor="middle" font-size="34" fill="#fffaf0" font-family="Mitr">?</text></svg>ยังไม่พบ</div>`).join('');
 $('#bookSub').textContent=`พบแล้ว ${seen.size} จาก ${HK.length} ชนิด แตะเพื่ออ่านการ์ดความรู้`;$('#bookClose').textContent=from==='play'?'กลับไปเล่น':'ปิด';showOv('#book')}
$('#grid').onclick=e=>{const b=e.target.closest('[data-k]');if(b)showCard(b.dataset.k)};
$('#bookBtn').onclick=()=>{if(state==='play')openBook('play')};
$('#bookClose').onclick=()=>{if(bookFrom==='play'){hideAll();state='play'}else if(bookFrom==='end')showOv('#end');else openMap()};
function markSeen(k){if(!seen.has(k)){seen.add(k);SAVE.seen=[...seen];save();return true}return false}

function showPotion(){const q=Q();gaEvent(q.boss?'boss_defeated':'level_complete',{chapter:C().id,level:li+1,score});state='potion';document.body.classList.remove('playing');hudShow(false);setMusic('calm');
 $('#pIcon').innerHTML=q.boss?swordIcon:bottleIcon(q.pc);$('#pNo').textContent=q.boss?'ชนะบอสแล้ว':`ปรุงสำเร็จ ด่าน ${ch+1}-${li+1}`;$('#pT').textContent=q.potion;
 $('#pFor').textContent=q.boss?'จอมมารหวัดสลายเป็นละอองแสง ชาวหมู่บ้านริมหาดค่อยๆ หายป่วย ขอบคุณอัญชันมาก':`${q.who} อาการดีขึ้นแล้ว ขอบคุณอัญชันมาก`;
 $('#pRecH').style.display=q.boss?'none':'';
 $('#pRec').innerHTML=q.boss?'':Object.keys(q.need).map(k=>{const h=HERBS[k];return `<div class="ing"><svg viewBox="0 0 80 80">${leafIcon(h.col)}</svg><div><b>${h.name}</b><p>${h.use}</p><p class="wn">ข้อควรระวัง: ${h.warn}</p></div></div>`}).join('');
 $('#pTip').textContent=(q.boss?'ความรู้คู่ชัยชนะ: ':'เคล็ดลับนักปรุงยา: ')+q.tip;$('#pGo').textContent=li<C().levels.length-1?'ไปด่านต่อไป':'สรุปผลบทนี้';showOv('#potion');setTimeout(()=>$('#pGo').focus(),50)}
$('#pGo').onclick=()=>{if(li<C().levels.length-1){li++;showIntro()}else end(true)};
const starSvg=on=>`<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${on?'#e8a317':'#e3d6ec'}"/></svg>`;
function end(win){gaEvent(win?'chapter_complete':'level_fail',{chapter:C().id,level:li+1,score});state='end';document.body.classList.remove('playing');hudShow(false);clearShots();
 if(win){completeNode();SAVE.best[C().id]=Math.max(SAVE.best[C().id]||0,score);save()}
 const st=win?1+(wrongN<=2)+(kills>=8):0;
 $('#eTitle').textContent=win?`ผ่านบทที่ ${ch+1} ${C().name} แล้ว!`:(hearts<=0?'อัญชันหมดแรง ต้องถอยกลับไปตั้งหลัก':'หมดเวลาเสียแล้ว');
 $('#eStars').innerHTML=win?[0,1,2].map(i=>starSvg(i<st)).join(''):'';$('#eScore').textContent=score+' แต้ม';
 $('#eStat').innerHTML=`<span>ปราบศัตรู ${kills}</span><span>น้ำค้าง ${dewN}</span><span>เก็บผิด ${wrongN}</span>`;
 $('#again').style.display=win?'none':'';(win?sfx.win:sfx.lose)();setMusic(win?'calm':null);showOv('#end')}
$('#again').onclick=()=>{score=levelStartScore;showIntro()};
$('#toMap').onclick=openMap;

/* ---------- combat ---------- */
function nearestTarget(){let best=null,bd=20;foes.forEach(f=>{if(!f.alive)return;const d=f.g.position.distanceTo(P.position);if(d<bd){bd=d;best=f}});if(boss&&boss.alive){const d=boss.g.position.distanceTo(P.position)-2.5;if(d<bd+4)best=boss}return best}
function fireShot(){const t=nearestTarget(),m=fx(shotGeo,shotMat,'#b6ff7a',1.6);m.position.set(P.position.x,P.position.y+1.3,P.position.z);
 let dir;if(t){dir=t.g.position.clone().setY(t.boss?2.6:.9).sub(m.position).normalize();P.rotation.y=Math.atan2(dir.x,dir.z)}else dir=new THREE.Vector3(Math.sin(P.rotation.y),0,Math.cos(P.rotation.y));
 shots.push({m,v:dir.multiplyScalar(24),life:1.1});sfx.shot();RIG.arms[1].rotation.x=-1.6}
function hurtFoe(f,dmg,from){f.hp-=dmg;f.flash=.15;sfx.hit();if(from){const d=f.g.position.clone().sub(from).setY(0).normalize();if(!f.boss)f.g.position.addScaledVector(d,1.2)}
 if(f.boss)updBoss();
 if(f.hp<=0){f.alive=false;scene.remove(f.g);kills++;score+=f.boss?1000:40;sfx.pop();burst(f.g.position.clone().setY(1*f.sz),f.boss?'#e8ffa0':'#ffffff',f.boss?120:26,f.boss?10:5);pop(f.g.position.clone().setY(2*f.sz),f.boss?'+1000 พิชิตจอมมาร!':'+40','#fff3b0');
  if(f.boss){boss=null;$('#boss').style.display='none';foes.forEach(o=>{if(o.alive){o.alive=false;scene.remove(o.g);burst(o.g.position.clone().setY(1),'#fff',12)}});state='brew';brewT=2.2;sfx.win()}}}
function doPress(){const ring=new THREE.Mesh(new THREE.RingGeometry(.8,1.3,48),new THREE.MeshBasicMaterial(Object.assign({color:'#ffb347',opacity:.9,side:THREE.DoubleSide},ADD)));ring.rotation.x=-Math.PI/2;ring.position.set(P.position.x,.2,P.position.z);scene.add(ring);waves.push({m:ring,t:0});
 burst(P.position.clone().setY(.8),'#ffcf6b',40,7);sfx.press();shake=.25;
 foes.forEach(f=>{if(f.alive&&f.g.position.distanceTo(P.position)<6){hurtFoe(f,3,P.position);if(f.alive)f.stun=1.5}});
 if(boss&&boss.g.position.distanceTo(P.position)<8.5)hurtFoe(boss,4,P.position);
 drops.forEach(d=>{if(d.m.position.distanceTo(P.position)<6)d.life=0})}
function hurtPlayer(from){if(inv>0)return;hearts--;inv=1.6;sfx.hurt();shake=.35;const d=P.position.clone().sub(from).setY(0);const l=d.length()||1;kb.set(d.x/l*16,0,d.z/l*16);vy=6;if(hearts<=0)end(false);else toast('โอ๊ย! ระวังหน่อยอัญชัน',true)}

/* ---------- loop ---------- */
const clock=new THREE.Clock(),camT=new THREE.Vector3(),look=new THREE.Vector3();
let walkPh=0,shake=0;
function collide(p,rad){for(const o of OBST){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),m=o.r+rad;if(d<m&&d>0){p.x=o.x+dx/d*m;p.z=o.z+dz/d*m}}
 const dx=p.x-POND.x,dz=p.z-POND.z,d=Math.hypot(dx,dz),pr=POND.r+rad*.3;if(d<pr){p.x=POND.x+dx/d*pr;p.z=POND.z+dz/d*pr}
 const r=Math.hypot(p.x,p.z);if(r>R-1.5){p.x*=(R-1.5)/r;p.z*=(R-1.5)/r}}
function updFoe(f,dt){f.t+=dt;if(f.flash>0){f.flash-=dt;f.mat.emissive.setScalar(f.flash>0?.9:0)}
 f.inner.rotation.y+=dt*.6;f.inner.position.y=.9+Math.sin(gtime*3+f.t)*.15;
 if(f.stun>0){f.stun-=dt;return}
 const dx=P.position.x-f.g.position.x,dz=P.position.z-f.g.position.z,d=Math.hypot(dx,dz);let tx,tz,spd;
 if(d<11&&inv<=0&&Math.hypot(P.position.x,P.position.z)>6){tx=P.position.x;tz=P.position.z;spd=4.4+ch*.3+li*.15}else{if(Math.hypot(f.tx-f.g.position.x,f.tz-f.g.position.z)<1||f.t>6){f.t=0;const a=rnd(0,7),r=rnd(9,42);f.tx=Math.cos(a)*r;f.tz=Math.sin(a)*r}tx=f.tx;tz=f.tz;spd=2.4}
 const ta=Math.atan2(tx-f.g.position.x,tz-f.g.position.z);let da=ta-f.h;da=Math.atan2(Math.sin(da),Math.cos(da));f.h+=da*Math.min(1,dt*4);f.g.rotation.y=f.h;
 f.g.position.x+=Math.sin(f.h)*spd*dt;f.g.position.z+=Math.cos(f.h)*spd*dt;collide(f.g.position,.8);
 if(d<1.4){if(P.position.y>.5&&vy<0){vy=12;stomps++;hurtFoe(f,2,P.position);if(f.alive)f.stun=2;pop(f.g.position.clone().setY(2),'เหยียบ!','#ffe27a')}else if(P.position.y<.6)hurtPlayer(f.g.position)}}
function updBossAI(dt){const b=boss;b.t+=dt;if(b.flash>0){b.flash-=dt;b.mat.emissive.setScalar(b.flash>0?.6:0)}
 b.inner.position.y=.9+Math.sin(gtime*2)*.25;b.aura.material.opacity=.35+Math.sin(gtime*4)*.15;
 const dx=P.position.x-b.g.position.x,dz=P.position.z-b.g.position.z,d=Math.hypot(dx,dz),ta=Math.atan2(dx,dz);
 if(b.state==='move'){let da=ta-b.h;da=Math.atan2(Math.sin(da),Math.cos(da));b.h+=da*Math.min(1,dt*2);b.g.rotation.y=b.h;const sp=d>6?2.4:0;b.g.position.x+=Math.sin(b.h)*sp*dt;b.g.position.z+=Math.cos(b.h)*sp*dt;b.inner.rotation.y=0;
  b.sprayT-=dt;b.chargeT-=dt;const rage=b.hp<b.max*.4;
  if(b.sprayT<=0){b.sprayT=rage?2.2:3.2;const n=rage?14:10,off=rnd(0,1);for(let i=0;i<n;i++){const a=(i+off)/n*Math.PI*2,m=fx(dropGeo,dropMat,'#b6f060',1.8);m.position.set(b.g.position.x,1.6,b.g.position.z);drops.push({m,v:new THREE.Vector3(Math.sin(a),0,Math.cos(a)).multiplyScalar(rage?10:8),life:4})}sfx.roar();b.inner.scale.set(1.15,.85,1.15)}
  if(b.chargeT<=0){b.state='wind';b.st=.9;b.chargeT=rage?5.5:8}
  b.sum.forEach((th,i)=>{if(th&&b.hp<b.max*th){b.sum[i]=0;for(let k=0;k<3;k++){const f=spawnFoe('#9ad04a',.8,1);f.g.position.set(b.g.position.x+rnd(-4,4),0,b.g.position.z+rnd(-4,4))}toast('จอมมารเรียกลูกสมุนเชื้อหวัดออกมา!',true)}})}
 else if(b.state==='wind'){b.st-=dt;b.inner.rotation.y+=dt*14;b.mat.emissive.set('#401010');if(b.st<=0){b.state='charge';b.st=1.1;b.cdir=new THREE.Vector3(dx,0,dz).normalize();b.mat.emissive.setScalar(0)}}
 else if(b.state==='charge'){b.st-=dt;b.g.position.addScaledVector(b.cdir,17*dt);b.inner.rotation.x+=dt*10;if(b.st<=0){b.state='move';b.inner.rotation.x=0;shake=.3}}
 b.inner.scale.lerp(new THREE.Vector3(1,1,1),dt*4);
 const p=b.g.position,r=Math.hypot(p.x,p.z);if(r>R-4){p.x*=(R-4)/r;p.z*=(R-4)/r}{const dd=Math.hypot(p.x,p.z);if(dd<7.5){p.x*=7.5/(dd||1);p.z*=7.5/(dd||1)}}
 if(d<2.9&&P.position.y<2.2){if(P.position.y>1.2&&vy<0){vy=13;hurtFoe(b,2,P.position);pop(p.clone().setY(5),'เหยียบ!','#ffe27a')}else hurtPlayer(p)}}
function tick(){requestAnimationFrame(tick);const dt=Math.min(clock.getDelta(),.05);gtime+=dt;uT.value=gtime;
 for(let i=0;i<FF;i++){const b=ffBase[i];ffPos[i*3]=b[0]+Math.sin(gtime*.5+b[3])*1.2;ffPos[i*3+1]=b[1]+Math.sin(gtime*.9+b[3]*2)*.5;ffPos[i*3+2]=b[2]+Math.cos(gtime*.4+b[3])*1.2}if(ffGeo)ffGeo.attributes.position.needsUpdate=true;
 picks.forEach(p=>{const s=1+Math.sin(gtime*3+p.seed)*.12;p.ring.scale.set(s,s,s);p.orb.position.y=2.6+Math.sin(gtime*2+p.seed)*.25;p.beam.material.opacity=.12+Math.sin(gtime*2+p.seed)*.05});
 dews.forEach((d,i)=>{if(d.m.visible){d.m.rotation.y+=dt*2;d.m.position.y=1+Math.sin(gtime*2.5+i)*.18}});
 if(potGlow){potGlow.scale.setScalar(ready?4.5+Math.sin(gtime*5)*.8:2.6+Math.sin(gtime*2)*.3);potLiquid.material.color.setHSL(.75+Math.sin(gtime)*.04,.75,.62+Math.sin(gtime*3)*.05);if(ready)potBeam.material.opacity=.18+Math.sin(gtime*4)*.08;if(Math.random()<dt*5)burst(new THREE.Vector3(rnd(-.5,.5),2.8,rnd(-.5,.5)),'#c9a8ff',2,1.2)}
 for(let k=bursts.length-1;k>=0;k--){const b=bursts[k];b.life-=dt;const a=b.pts.geometry.attributes.position;for(let i=0;i<b.vel.length;i++){b.vel[i].y-=9*dt;a.array[i*3]+=b.vel[i].x*dt;a.array[i*3+1]+=b.vel[i].y*dt;a.array[i*3+2]+=b.vel[i].z*dt}a.needsUpdate=true;b.pts.material.opacity=Math.max(0,Math.min(1,b.life));if(b.life<=0){scene.remove(b.pts);b.pts.geometry.dispose();b.pts.material.dispose();bursts.splice(k,1)}}
 for(let k=waves.length-1;k>=0;k--){const w=waves[k];w.t+=dt;const s=1+w.t*14;w.m.scale.set(s,s,s);w.m.material.opacity=Math.max(0,.9-w.t*2.2);if(w.t>.45){scene.remove(w.m);w.m.geometry.dispose();w.m.material.dispose();waves.splice(k,1)}}
 if(state==='brew'){brewT-=dt;if(Math.random()<dt*30)burst(new THREE.Vector3(boss===null&&Q().boss?P.position.x:0,2.9,Q().boss?P.position.z:0),['#c9a8ff','#ffe27a','#9ff0c0'][Math.floor(rnd(0,3))],6,4);if(brewT<=0)showPotion()}
 if(state==='play'){
  tLeft-=dt;if(tLeft<=0){tLeft=0;end(false)}
  cdShot=Math.max(0,cdShot-dt);cdPress=Math.max(0,cdPress-dt);
  const hasShot=SAVE.skills.includes('shot'),hasPress=SAVE.skills.includes('press');
  $('#skShot').style.display=hasShot?'':'none';$('#skPress').style.display=hasPress?'':'none';
  $('#skShot .cd').style.setProperty('--p',cdShot/SKILLS.shot.cd*100+'%');$('#skPress .cd').style.setProperty('--p',cdPress/SKILLS.press.cd*100+'%');
  if(shotReq&&hasShot&&cdShot<=0){fireShot();cdShot=SKILLS.shot.cd}shotReq=false;
  if(pressReq&&hasPress&&cdPress<=0){doPress();cdPress=SKILLS.press.cd}pressReq=false;
  let ix=0,iz=0;if(keys.KeyW||keys.ArrowUp)iz-=1;if(keys.KeyS||keys.ArrowDown)iz+=1;if(keys.KeyA||keys.ArrowLeft)ix-=1;if(keys.KeyD||keys.ArrowRight)ix+=1;
  if(keys.KeyQ)camYaw+=dt*1.8;if(keys.KeyE)camYaw-=dt*1.8;
  ix+=joyV.x;iz+=joyV.y;const il=Math.hypot(ix,iz);if(il>1){ix/=il;iz/=il}
  const fx_=-Math.sin(camYaw),fz=-Math.cos(camYaw),rx=Math.cos(camYaw),rz=-Math.sin(camYaw);
  const mx=(rx*ix-fx_*iz)*9,mz=(rz*ix-fz*iz)*9,k=1-Math.exp(-12*dt);vel.x+=(mx-vel.x)*k;vel.z+=(mz-vel.z)*k;
  kb.multiplyScalar(Math.exp(-6*dt));
  P.position.x+=(vel.x+kb.x)*dt;P.position.z+=(vel.z+kb.z)*dt;
  if(jumpReq&&P.position.y<=.001){vy=11;sfx.jump()}jumpReq=false;
  vy-=30*dt;P.position.y=Math.max(0,P.position.y+vy*dt);if(P.position.y===0)vy=Math.max(vy,0);
  collide(P.position,.6);
  const sp=Math.hypot(vel.x,vel.z);if(sp>.5){const ta=Math.atan2(vel.x,vel.z);let d=ta-P.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));P.rotation.y+=d*Math.min(1,dt*12)}
  walkPh+=dt*sp*1.5;const air=P.position.y>.01,w=Math.min(1,sp/4);
  RIG.feet.forEach((f,i)=>{f.position.z=.05+(air?(i?.12:-.08):Math.sin(walkPh+i*Math.PI)*.25*w);f.position.y=.1+(air?.05:Math.max(0,Math.cos(walkPh+i*Math.PI))*.08*w)});
  RIG.arms.forEach((a,i)=>{const s=i?1:-1,tx=air?-.4:Math.sin(walkPh+i*Math.PI)*.6*w;a.rotation.x+=(tx-a.rotation.x)*Math.min(1,dt*10);a.rotation.z=s*(air?.9:.25+w*.1)});
  RIG.tails.forEach((t,i)=>{t.rotation.x=.15+w*.45+(air?-.3:Math.sin(walkPh*2)*.08);t.rotation.z=(i?1:-1)*(.08+Math.sin(gtime*2+i)*.05)});
  body.position.y=air?0:Math.abs(Math.sin(walkPh))*.07*w;body.rotation.x=w*.08;RIG.skirt.scale.set(1+Math.sin(walkPh*2)*.03*w,1,1-Math.sin(walkPh*2)*.03*w);
  inv=Math.max(0,inv-dt);P.visible=inv>0?Math.floor(gtime*14)%2===0:true;
  pShadow.position.set(P.position.x,.05,P.position.z);pShadow.material.opacity=.25/(1+P.position.y*.4);
  if(sp>3||air){const a=trail.geometry.attributes.position;a.setXYZ(trI,P.position.x+rnd(-.3,.3),P.position.y+rnd(.3,1.4),P.position.z+rnd(-.3,.3));trI=(trI+1)%60;a.needsUpdate=true}

  dews.forEach(d=>{if(!d.m.visible){if(d.back>0){d.back-=dt;if(d.back<=0)placeDew(d)}return}if(Math.hypot(d.m.position.x-P.position.x,d.m.position.z-P.position.z)<1.25&&P.position.y<2.2){d.m.visible=false;d.back=25;combo=gtime-lastDew<1.6?Math.min(combo+1,5):1;lastDew=gtime;const pts=10*combo;score+=pts;dewN++;sfx.dew(combo);burst(d.m.position,'#bfefff',14);pop(d.m.position,combo>1?`+${pts} ต่อเนื่อง x${combo}`:`+${pts}`,'#d6f6ff')}});

  const q=Q();let near=null,nd=1e9;
  for(let i=picks.length-1;i>=0;i--){const p=picks[i],d=Math.hypot(p.gp.position.x-P.position.x,p.gp.position.z-P.position.z);if(d<nd){nd=d;near=p}
   if(d<2){const h=HERBS[p.k],first=markSeen(p.k),pos=p.gp.position.clone().setY(1.5);removePick(p);picks.splice(i,1);if(near===p){near=null;nd=1e9}
    if(q.boss){if(hearts<maxHearts){hearts++;pop(pos,'+1 พลังใจ','#ffb3d0')}else{score+=50;pop(pos,'+50','#fff')}sfx.herb();burst(pos,h.col,30);toast('ฟ้าทะลายโจรช่วยบรรเทาอาการหวัด เจ็บคอ ฟื้นพลังใจ!');healT=9}
    else if(q.need[p.k]){const n=q.need[p.k];if(have[p.k]<n){have[p.k]++;score+=100;sfx.herb();burst(pos,h.col,36);pop(pos,`+100 ${h.name}`,'#fff2b0');toast(`${h.name}: ${h.short}`+(first?' (เพิ่มในสมุดแล้ว)':''))}
     else{score+=20;sfx.dew(2);pop(pos,'+20 สำรองไว้','#fff')}
     if(Object.entries(q.need).every(([kk,nn])=>have[kk]>=nn)&&!ready){ready=true;potBeam.visible=true;sfx.ready();setTimeout(()=>toast('ครบตำรับแล้ว! รีบกลับไปปรุงยาที่หม้อยาในศาลา'),600)}updQuest()}
    else{wrongN++;tLeft=Math.max(1,tLeft-8);combo=0;sfx.wrong();burst(pos,'#888',16,3);pop(pos,'-8 วินาที','#ffb3b3');toast(`ยังไม่ใช่! ${h.name} ${h.short} ไม่ตรงกับอาการนี้`,true)}}}
  if(q.boss&&picks.length<3){healT-=dt;if(healT<=0){const [x,z]=freeSpot(2.4,12);spawnPick('fa',x,z);healT=9}}
  const tg=$('#tag');if(near&&nd<10){const s=scr(v3.set(near.gp.position.x,3.5,near.gp.position.z));if(s.ok){tg.style.display='block';tg.style.left=s.x+'px';tg.style.top=s.y+'px';tg.textContent=HERBS[near.k].name}else tg.style.display='none'}
  else if(ready&&Math.hypot(P.position.x,P.position.z)<14){const s=scr(v3.set(0,4.5,0));if(s.ok){tg.style.display='block';tg.style.left=s.x+'px';tg.style.top=s.y+'px';tg.textContent='หม้อปรุงยา'}}else tg.style.display='none';
  if(ready&&Math.hypot(P.position.x,P.position.z)<6.6){state='brew';brewT=1.6;tg.style.display='none';sfx.brew();score+=200+Math.ceil(tLeft)*3;pop(v3.set(0,4,0).clone(),'ปรุงยาสำเร็จ!','#e9d6ff')}

  foes.forEach(f=>{if(f.alive)updFoe(f,dt)});foes=foes.filter(f=>f.alive);
  if(boss)updBossAI(dt);
  for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.life-=dt;s.m.position.addScaledVector(s.v,dt);let hit=false;
   for(const f of foes){if(f.alive&&s.m.position.distanceTo(f.g.position.clone().setY(.9*f.sz))<1*f.sz+.2){hurtFoe(f,1,s.m.position);hit=true;break}}
   if(!hit&&boss&&s.m.position.distanceTo(boss.g.position.clone().setY(2.8))<2.8){hurtFoe(boss,1,s.m.position);hit=true}
   if(hit){burst(s.m.position,'#c9ff9a',8,3)}if(hit||s.life<=0){scene.remove(s.m);shots.splice(i,1)}}
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.life-=dt;d.m.position.addScaledVector(d.v,dt);
   if(d.m.position.distanceTo(P.position.clone().setY(P.position.y+1))<1.05){hurtPlayer(d.m.position);d.life=0}
   if(d.life<=0||Math.hypot(d.m.position.x,d.m.position.z)>R){scene.remove(d.m);drops.splice(i,1)}}
  if(state==='play')updHud();
 }
 if(state==='title'||state==='map'||state==='lesson'||state==='intro'&&!Q().boss){const a=gtime*.07;camera.position.set(Math.sin(a)*46,19,Math.cos(a)*46);camera.lookAt(0,3,0);
  if(state==='title'||state==='map'){P.position.set(0,0,7.5);P.rotation.y=gtime*.3}RIG.arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.3+Math.sin(gtime*2)*.1)})}
 else{const d=Q().boss?15:12.5,h=d*Math.sin(camPitch),hd=d*Math.cos(camPitch);camT.set(P.position.x+Math.sin(camYaw)*hd,P.position.y*.5+h+1.5,P.position.z+Math.cos(camYaw)*hd);
  camera.position.lerp(camT,1-Math.exp(-8*dt));if(shake>0){shake-=dt;camera.position.x+=rnd(-.3,.3);camera.position.y+=rnd(-.3,.3)}
  look.set(P.position.x,P.position.y*.6+1.7,P.position.z);camera.lookAt(look)}
 if(state==='play'||state==='brew'){setShadowSpan(30);sun.target.position.set(P.position.x,0,P.position.z)}else{setShadowSpan(52);sun.target.position.set(0,0,0)}
 sun.position.copy(sun.target.position).addScaledVector(sunDir,90);seaU.t.value=gtime;
 if(state==='play'||state==='brew'){const cx=camera.position.x,cz=camera.position.z,px=P.position.x,pz=P.position.z,vx=px-cx,vz=pz-cz,L=vx*vx+vz*vz||1;
  TREES.forEach(t=>{let u=((t.x-cx)*vx+(t.z-cz)*vz)/L;let tgt=1;if(u>-.1&&u<.95){u=Math.max(0,u);const ex=cx+vx*u-t.x,ez=cz+vz*u-t.z;if(ex*ex+ez*ez<9)tgt=.22}
   if(Math.abs(t.o-tgt)>.01){t.o+=(tgt-t.o)*Math.min(1,dt*8);t.mats.forEach(m=>{m.opacity=t.o;m.depthWrite=t.o>.9})}})}
 render();
 if(state==='play')drawMap()}
const mc=$('#map').getContext('2d');
function drawMap(){const SZ=216,c=SZ/2,k=c/(R+2)*1.35,ca=Math.cos(camYaw),sa=Math.sin(camYaw),m=(x,z)=>{const dx=x-P.position.x,dz=z-P.position.z;return[c+(dx*ca-dz*sa)*k,c+(dx*sa+dz*ca)*k]};
 mc.clearRect(0,0,SZ,SZ);mc.save();mc.beginPath();mc.arc(c,c,c,0,7);mc.clip();mc.fillStyle=TH[curTheme].sea;mc.fillRect(0,0,SZ,SZ);
 let [x,y]=m(0,0);mc.fillStyle=curTheme==='beach'?'#e8d29a':'#78b24f';mc.beginPath();mc.arc(x,y,R*k,0,7);mc.fill();
 [x,y]=m(POND.x,POND.z);mc.fillStyle=POND.c;mc.beginPath();mc.arc(x,y,POND.r*k,0,7);mc.fill();
 [x,y]=m(0,0);mc.fillStyle=ready?'#b48cff':'#b8322a';mc.beginPath();mc.arc(x,y,ready?9+Math.sin(gtime*6)*2:6,0,7);mc.fill();
 foes.forEach(f=>{[x,y]=m(f.g.position.x,f.g.position.z);mc.fillStyle='#d0304a';mc.beginPath();mc.arc(x,y,5,0,7);mc.fill()});
 if(boss){[x,y]=m(boss.g.position.x,boss.g.position.z);const d=Math.hypot(x-c,y-c);if(d>c-12){x=c+(x-c)/d*(c-12);y=c+(y-c)/d*(c-12)}mc.fillStyle='#7bbf3a';mc.strokeStyle='#ffd34a';mc.lineWidth=3;mc.beginPath();mc.arc(x,y,11,0,7);mc.fill();mc.stroke()}
 picks.forEach(p=>{[x,y]=m(p.gp.position.x,p.gp.position.z);const d=Math.hypot(x-c,y-c);if(d>c-9){x=c+(x-c)/d*(c-9);y=c+(y-c)/d*(c-9)}mc.fillStyle=HERBS[p.k].col;mc.strokeStyle='#fff';mc.lineWidth=2.5;mc.beginPath();mc.arc(x,y,7,0,7);mc.fill();mc.stroke()});
 mc.fillStyle='#fff';mc.beginPath();mc.moveTo(c,c-12);mc.lineTo(c+8,c+8);mc.lineTo(c,c+4);mc.lineTo(c-8,c+8);mc.fill();mc.restore();
 mc.strokeStyle='rgba(255,250,240,.9)';mc.lineWidth=5;mc.beginPath();mc.arc(c,c,c-2.5,0,7);mc.stroke()}
buildWorld('garden');$('#load').remove();tick();
}
