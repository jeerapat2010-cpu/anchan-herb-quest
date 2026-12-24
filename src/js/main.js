{
const $=s=>document.querySelector(s);
const gaEvent=(n,p)=>{try{if(window.gtag)window.gtag('event',n,p||{})}catch(e){}};
if(!window.THREE){$('#load').textContent='โหลดเกมไม่สำเร็จ กรุณาเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่';throw 0}
const HERBS=GAME_DATA.herbs;
const HK=Object.keys(HERBS);
const QG=GAME_DATA.quests.garden;
const QB=GAME_DATA.quests.beach;
const QM=GAME_DATA.quests.mountain;
const QC=GAME_DATA.quests.city;
const STORY=GAME_DATA.story||{};
const CH=[{id:'garden',name:'สวนสมุนไพรยามเย็น',theme:'garden',levels:QG,col:'#4f9e3c',music:'field'},{id:'beach',name:'ชายหาดตะวันจ้า',theme:'beach',levels:QB,col:'#2fb0c4',music:'field'},{id:'mountain',name:'ภูเขาเมฆหมอก',theme:'mountain',levels:QM,col:'#6a7fb8',music:'mountain',time:110},{id:'city',name:'เมืองสมุนไพรตลาดทอง',theme:'city',levels:QC,col:'#d9893a',music:'city',time:105}];
const LESSONS=GAME_DATA.lessons;
const SKILLS={shot:{name:'ลูกยาสมุนไพร',key:'J',cd:.4,desc:'ยิงลูกยาเรืองแสงเล็งเป้าอัตโนมัติ กด J หรือปุ่มลูกยา',bg:'radial-gradient(circle at 35% 30%,#9de27a,#3f9a3a)'},
 press:{name:'ประคบร้อน',key:'K',cd:5,desc:'ปล่อยคลื่นความร้อนสมุนไพรรอบตัว กระแทกศัตรูรอบด้าน กด K หรือปุ่มประคบ',bg:'radial-gradient(circle at 35% 30%,#ffcf6b,#d9772a)'},
 guard:{name:'ม่านใบบัว',key:'L',cd:18,desc:'กางม่านพลังใบบัวป้องกันทุกการโจมตี 4 วินาที และฟื้นพลังใจ 1 ดวง กด L หรือปุ่มม่านบัว',bg:'radial-gradient(circle at 35% 30%,#9fe8f0,#2f8fa8)'}};
const NODES=[{type:'lesson',i:0},{type:'ch',i:0},{type:'lesson',i:1},{type:'ch',i:1},{type:'lesson',i:2},{type:'ch',i:2},{type:'ch',i:3},{type:'soon',t:'โรงเรียนนวดไทย',d:'เรียนท่านวดและสกิลใหม่ ต่อสู้อสูรออฟฟิศซินโดรม'},{type:'soon',t:'หอคอยราชันโรคา',d:'ศึกสุดท้ายกับราชันโรคา และตามหาแม่ของอัญชัน'}];
const DIFF={easy:{name:'ง่าย',foeN:.7,spd:.85,time:1.3,boss:.7,hp:1,wrong:5,spit:0},normal:{name:'ปกติ',foeN:1,spd:1,time:1,boss:1,hp:0,wrong:8,spit:0},hard:{name:'ยาก',foeN:1.4,spd:1.18,time:.82,boss:1.35,hp:0,wrong:12,spit:.35,wrongHeart:true}};
let diff=(()=>{try{return localStorage.getItem('anchan-diff')}catch(e){}})();if(!DIFF[diff])diff='normal';
const DF=()=>DIFF[diff];
let SAVE={prog:0,skills:[],seen:[],best:{},st:[],pages:[],hc:{},tro:[],troNew:[],brew:[],sk:{},dq:null,dqPts:0};
try{const s=JSON.parse(localStorage.getItem('anchan-save-v2')||'null');if(s)SAVE=Object.assign(SAVE,s)}catch(e){}
const save=()=>{try{localStorage.setItem('anchan-save-v2',JSON.stringify(SAVE))}catch(e){}};
SAVE.st=SAVE.st||[];SAVE.pages=SAVE.pages||[];SAVE.hc=SAVE.hc||{};SAVE.tro=SAVE.tro||[];SAVE.brew=SAVE.brew||[];SAVE.sk=SAVE.sk||{};SAVE.dqPts=SAVE.dqPts||0;SAVE.troNew=SAVE.troNew||[];(SAVE.seen||[]).forEach(k=>{if(!SAVE.hc[k])SAVE.hc[k]=1});NODES.forEach((n,i)=>{if(n.type==='ch'&&i<SAVE.prog&&!SAVE.pages.includes(CH[n.i].id))SAVE.pages.push(CH[n.i].id)});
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
 garden:{sky:['#45459a','#f79e80','#ffd199'],sun:[-1,.32,-.7],sunC:'#ffc98f',sunI:1.05,hemi:['#ffe0c8','#4c6b3c',.78],fog:'#f4c08e',sea:'#5b8fae',seaDeep:'#2d5f8a',seaShallow:'#6fb4c4',cloud:'#ffd9c0',ground:'#71ad49',hue:[80,115],edge:'#e8d2a0',pond:{x:-15,z:12,r:6.2,c:'#3f8aa3'},roof:['#b8322a','#cf4a32'],palm:.3,flowers:1,grass:1,ff:1,land:'#78b24f',far:{type:'hills',c:'#3f6a5a'},mist:.25},
 beach:{sky:['#2f7fd8','#8fcdf2','#e6f6ff'],sun:[.45,.85,-.35],sunC:'#fff0d0',sunI:.9,hemi:['#e8f4ff','#b89a66',.62],fog:'#cfeaf7',sea:'#2fb0c4',seaDeep:'#127fb4',seaShallow:'#58e0d4',cloud:'#ffffff',ground:'#dcc08a',hue:[38,55],edge:'#f6e7c0',pond:{x:15,z:-12,r:6.5,c:'#3fd0d0'},roof:['#2f7fa8','#3f9ac0'],palm:.85,flowers:.3,grass:.45,ff:.25,land:'#e8d29a',far:{type:'isles',c:'#2f6a5a'},mist:0},
 city:{sky:['#3b6fc4','#ffd9a0','#fff1d6'],sun:[.3,.7,-.6],sunC:'#fff0c8',sunI:1,hemi:['#fff0d8','#8a7a5a',.7],fog:'#f6e3c0',sea:'#4f9fb8',seaDeep:'#2a6f94',seaShallow:'#6fc4c4',cloud:'#fff6e6',ground:'#a3a86a',hue:[60,90],edge:'#e2cfa0',pond:{x:15,z:12,r:5,c:'#4aa0b8'},roof:['#c4402e','#d9632f'],palm:0,flowers:.4,grass:.35,ff:.5,land:'#b0b070',far:{type:'hills',c:'#5a7a5a'},mist:.2},
 mountain:{sky:['#34508e','#9fb8dc','#eef3f8'],sun:[.55,.5,.45],sunC:'#ffeed6',sunI:.82,hemi:['#dfe8fb','#4a5a46',.58],fog:'#dde5ef',sea:'#d6dfeb',seaDeep:'#b4c4dc',seaShallow:'#f6f8fc',cloud:'#ffffff',ground:'#557d44',hue:[90,140],edge:'#b3ad9f',pond:{x:-14,z:-13,r:5.4,c:'#5fa8c8'},roof:['#4a3a7a','#5e4a92'],palm:0,pine:.7,flowers:.5,grass:.8,ff:.7,land:'#7aa060',far:{type:'peaks',c:'#55648f'},mist:1}};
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
 if(name==='mountain')for(let i=0;i<70;i++){g.fillStyle=`rgba(${120+Math.random()*40|0},${118+Math.random()*30|0},${105+Math.random()*25|0},${.25+Math.random()*.35})`;g.beginPath();g.ellipse(Math.random()*1024,Math.random()*1024,10+Math.random()*40,6+Math.random()*24,Math.random()*3,0,7);g.fill()}
 g.lineCap='round';g.strokeStyle=name==='beach'?'#c9a878':name==='mountain'?'#c4b9a4':'#d8b98a';g.lineWidth=34;g.beginPath();g.arc(512,512,24/R*512,0,7);g.stroke();
 for(let a=0;a<4;a++){const an=a*Math.PI/2+Math.PI/4;g.beginPath();g.moveTo(...tc(Math.cos(an)*5,Math.sin(an)*5));g.lineTo(...tc(Math.cos(an)*38,Math.sin(an)*38));g.stroke()}
 {const [px,pz]=tc(POND.x,POND.z);g.fillStyle=name==='beach'?'#d9c08a':'#6b7f46';g.beginPath();g.arc(px,pz,(POND.r+1.4)/R*512,0,7);g.fill()}
 const rg=g.createRadialGradient(512,512,420,512,512,512);rg.addColorStop(0,'rgba(255,255,255,0)');rg.addColorStop(.6,T.edge);rg.addColorStop(1,T.edge);g.fillStyle=rg;g.fillRect(0,0,1024,1024);
 g.fillStyle='#cbbba0';g.fillRect(...tc(-5.5,-5.5),11/R*512,11/R*512);
 for(let i=0;i<9000;i++){g.fillStyle=`rgba(${name==='beach'?'255,250,235':'30,60,20'},${Math.random()*.06})`;g.fillRect(Math.random()*1024,Math.random()*1024,1+Math.random()*2,1+Math.random()*2)}
 let gsrc=gc;if(TX>1024){gsrc=document.createElement('canvas');gsrc.width=gsrc.height=TX;const gx=gsrc.getContext('2d');gx.imageSmoothingQuality='high';gx.drawImage(gc,0,0,TX,TX);for(let i=0;i<26000;i++){gx.fillStyle=`rgba(${Math.random()<.5?'255,255,230':'20,40,10'},${Math.random()*.07})`;gx.fillRect(Math.random()*TX,Math.random()*TX,1.5,1.5)}}
 const gtex=new THREE.CanvasTexture(gsrc);gtex.anisotropy=renderer.capabilities.getMaxAnisotropy();
 const ground=mesh(new THREE.CircleGeometry(R,96),new THREE.MeshLambertMaterial({map:gtex}),0,0,0,false);ground.rotation.x=-Math.PI/2;W.add(ground);
 W.add(mesh(new THREE.CylinderGeometry(R,R-6,9,96,1,true),M(name==='beach'?'#d8bf88':name==='mountain'?'#7d776c':'#9a7447'),0,-4.5,0,false));
 seaU.deep.value.set(T.seaDeep);seaU.shallow.value.set(T.seaShallow);seaU.sky.value.set(T.sky[2]);seaU.fc.value.set(T.fog);
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),seaMat);sea.rotation.x=-Math.PI/2;sea.position.y=-1.3;W.add(sea);
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2+rnd(-.2,.2),d=rnd(230,330),c=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,color:T.cloud,transparent:true,opacity:rnd(.55,.9),depthWrite:false,fog:false}));c.position.set(Math.cos(a)*d,rnd(45,120),Math.sin(a)*d);const sc=rnd(90,170);c.scale.set(sc,sc*.45,1);W.add(c)}
 farRing(T,W);
 if(T.mist)for(let i=0;i<Math.round(22*T.mist);i++){const a=rnd(0,7),d=rnd(50,90),m=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,color:'#ffffff',transparent:true,opacity:rnd(.35,.7)*Math.min(1,T.mist+.3),depthWrite:false}));m.position.set(Math.cos(a)*d,rnd(-1,9),Math.sin(a)*d);const sc=rnd(50,90);m.scale.set(sc,sc*.32,1);W.add(m)}
 const pond=mesh(new THREE.CircleGeometry(POND.r,48),new THREE.MeshPhongMaterial({color:T.pond.c,specular:'#ffe0b0',shininess:120}),POND.x,.04,POND.z,false);pond.rotation.x=-Math.PI/2;W.add(pond);
 if(name==='garden'){const padM=M('#4f9a3e'),petM=M('#f08aa5',{emissive:'#5a1a2a',emissiveIntensity:.3}),petIn=M('#ffd25e');
  for(let i=0;i<11;i++){const a=rnd(0,7),r=rnd(1,POND.r-1),x=POND.x+Math.cos(a)*r,z=POND.z+Math.sin(a)*r;const pad=mesh(new THREE.CylinderGeometry(.65,.65,.05,14,1,false,0,5.8),padM,x,.08,z,false);pad.rotation.y=rnd(0,7);W.add(pad);
   if(i%2==0){const f=new THREE.Group();f.position.set(x,.15,z);for(let k=0;k<8;k++){const p=mesh(new THREE.ConeGeometry(.16,.55,4),petM);p.position.set(Math.cos(k*.785)*.14,.22,Math.sin(k*.785)*.14);p.rotation.set(Math.sin(k*.785)*.5,0,-Math.cos(k*.785)*.5);f.add(p)}f.add(mesh(new THREE.SphereGeometry(.12,8,6),petIn,0,.2,0));W.add(f)}}}
 else if(name==='mountain'){const rk=F('#8d877c'),rk2=F('#a49d90'),moss=M('#5b8a45');
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2+rnd(-.2,.2),r=rnd(33,42),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(x,z,2.5))continue;const pl=new THREE.Group();pl.position.set(x,0,z);let y=0;const n=2+Math.floor(rnd(0,3));for(let k=0;k<n;k++){const sz=rnd(1.3,2)*(1-k*.18);const b=mesh(new THREE.DodecahedronGeometry(sz,0),k%2?rk2:rk,rnd(-.2,.2),y+sz*.8,rnd(-.2,.2));b.scale.y=1.25;b.rotation.set(rnd(0,3),rnd(0,3),0);pl.add(b);y+=sz*1.7}pl.add(mesh(blobGeo(.7),moss,0,y+.1,0));W.add(pl);OBST.push({x,z,r:1.8})}
  for(let i=0;i<6;i++){const a=rnd(0,7),r=rnd(14,40),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(x,z,1.5))continue;const c=new THREE.Group();c.position.set(x,0,z);let y=0;for(let k=0;k<4;k++){const sz=.55-k*.1;c.add(mesh(new THREE.DodecahedronGeometry(sz,0),rk2,rnd(-.05,.05),y+sz*.7,rnd(-.05,.05)));y+=sz*1.3}W.add(c);OBST.push({x,z,r:.6})}}
 else if(name==='city'){const awn=['#e4572e','#f2b134','#3fa7a0','#8e5bd0','#d94f86'],wd=M('#8a5a34'),crate=M('#b58a52'),goods=['#3f9a3a','#ef8a12','#c9b23a','#5cc04a','#e8a317'];
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2+rnd(-.12,.12),r=rnd(30,40),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(x,z,2.6))continue;const st=new THREE.Group();st.position.set(x,0,z);st.rotation.y=Math.atan2(-x,-z);
   st.add(mesh(new THREE.BoxGeometry(3,1,1.2),wd,0,.5,0));
   for(const px of [-1.5,1.5]){st.add(mesh(new THREE.CylinderGeometry(.07,.07,2.6,6),wd,px,1.3,-.5));st.add(mesh(new THREE.CylinderGeometry(.07,.07,2.3,6),wd,px,1.15,.55))}
   const rf=mesh(new THREE.BoxGeometry(3.4,.1,1.9),M(awn[i%awn.length]),0,2.55,0);rf.rotation.x=.18;st.add(rf);
   for(let k=0;k<5;k++)st.add(mesh(new THREE.SphereGeometry(.2,8,6),M(goods[(i+k)%goods.length]),-1.1+k*.55,1.15,0));
   W.add(st);OBST.push({x,z,r:1.9})}
  for(let i=0;i<10;i++){const a=rnd(0,7),r=rnd(12,40),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(x,z,1.2))continue;const c=mesh(new THREE.BoxGeometry(.9,.8,.9),crate,x,.4,z);c.rotation.y=rnd(0,3);W.add(c);OBST.push({x,z,r:.7});if(Math.random()<.5){const c2=mesh(new THREE.BoxGeometry(.6,.6,.6),crate,x+.1,1.1,z);c2.rotation.y=rnd(0,3);W.add(c2)}}}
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
 const pineMs=['#2c5a3e','#356b45','#24503a'].map(c=>M(c));
 const pine=(x,z)=>{const t=new THREE.Group();t.position.set(x,0,z);const h=rnd(1.2,1.8);t.add(mesh(new THREE.CylinderGeometry(.18,.3,h,6),trunkM,0,h/2,0));const mt=pineMs[Math.floor(Math.random()*3)];let y=h;for(let k=0;k<4;k++){const r=1.9-k*.38,ch=1.9-k*.2;t.add(mesh(new THREE.ConeGeometry(r,ch,9),mt,0,y+ch/2-.2,0));y+=ch*.55}t.scale.setScalar(rnd(1,1.45));t.rotation.y=rnd(0,7);W.add(t);OBST.push({x,z,r:.8});regTree(t,x,z)};
 let tries=0,placed=0;while(placed<40&&tries<3000){tries++;const a=rnd(0,7),r=rnd(9,43),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(x,z,2.4))continue;(T.pine&&Math.random()<T.pine+(r>34?.2:0)?pine:Math.random()<T.palm+(r>36?.3:0)?palm:roundTree)(x,z);placed++}
 const rockM=F(name==='beach'?'#b8a890':name==='mountain'?'#8f897e':'#9b9384');for(let i=0;i<14;i++){const a=rnd(0,7),r=rnd(10,44),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(x,z,1))continue;const s=rnd(.5,1.2);const k=mesh(new THREE.DodecahedronGeometry(s,0),rockM,x,s*.4,z);k.rotation.set(rnd(0,3),rnd(0,3),0);W.add(k);OBST.push({x,z,r:s*.9})}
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
 W.add(new THREE.Points(ffGeo,new THREE.PointsMaterial(Object.assign({color:name==='garden'?'#fff2a0':'#ffffff',size:.55,map:dotTex},ADD))))}
function farRing(T,W){const hz=new THREE.Color(T.sky[2]),f=T.far;if(!f)return;
 for(let layer=0;layer<2;layer++){const n=f.type==='isles'?(layer?9:6):layer?16:12,dist=layer?410:300,col=new THREE.Color(f.c).lerp(hz,layer?.66:.42),mat=new THREE.MeshBasicMaterial({color:col,fog:false}),snow=new THREE.MeshBasicMaterial({color:new THREE.Color('#ffffff').lerp(hz,layer?.4:.18),fog:false});
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rnd(-.15,.15)+layer*.2,d=dist+rnd(-30,30),x=Math.cos(a)*d,z=Math.sin(a)*d;
   if(f.type==='peaks'){const h=rnd(70,150)*(layer?1.25:1),r=h*rnd(.5,.75),seg=5+Math.floor(rnd(0,3)),ry=rnd(0,6);const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg),mat);m.position.set(x,h/2-8,z);m.rotation.y=ry;W.add(m);const sc=new THREE.Mesh(new THREE.ConeGeometry(r*.3,h*.3,seg),snow);sc.position.set(x,h-8-h*.15+.4,z);sc.rotation.y=ry;W.add(sc)}
   else{const r=f.type==='isles'?rnd(18,38):rnd(45,85),h=f.type==='isles'?rnd(8,20):rnd(14,32);const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2),mat);m.scale.set(r,h,r*rnd(.6,1));m.position.set(x,-2,z);W.add(m)}}}}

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
 const bag=mesh(new THREE.BoxGeometry(.3,.3,.14),M('#8e6fd0'),.5,.95,-.1);bag.rotation.y=-.4;body.add(bag);
 {const st=new THREE.Group();st.position.set(0,-.62,.12);RIG.arms[1].add(st);RIG.staff=st;const wd=S('#8a5a3a'),gd=S('#e8b84a',{metalness:.55,roughness:.3});
  st.add(mesh(new THREE.CylinderGeometry(.035,.045,1.9,8),wd,0,.35,0));st.add(mesh(new THREE.TorusGeometry(.17,.03,8,20),gd,0,1.42,0));
  for(let i=0;i<5;i++){const pt=mesh(new THREE.SphereGeometry(.09,8,6),S('#3f3fd0'),Math.cos(i*1.257)*.1,1.42+Math.sin(i*1.257)*.1,0,false);pt.scale.set(1,1,.4);st.add(pt)}
  st.add(mesh(new THREE.SphereGeometry(.05,8,6),S('#ffe066'),0,1.42,.03,false));
  const orb=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:dotTex,color:'#c9ff9a',opacity:.9},ADD)));orb.position.y=1.42;orb.scale.setScalar(.9);st.add(orb);RIG.orb=orb}}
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
function makeFoe(color,sz=1,style='spike'){const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);const rock=style==='rock',puff=style==='puff';
 const mat=rock?F(color,{roughness:.9,emissive:'#000'}):S(color,{roughness:.4,emissive:'#000'}),spm=(rock?F:S)(new THREE.Color(color).multiplyScalar(.7));
 inner.add(mesh(rock?new THREE.DodecahedronGeometry(.8,0):new THREE.IcosahedronGeometry(.75,puff?3:1),mat));
 if(rock){const chunk=new THREE.DodecahedronGeometry(.26,0);ICOV.forEach((v,i)=>{if(i%2)return;const s=mesh(chunk,spm);s.position.copy(v).multiplyScalar(.78);s.rotation.set(i,i*2,0);inner.add(s)})}
 else if(puff){for(let i=0;i<6;i++){const a=i*1.05,b=mesh(new THREE.SphereGeometry(.34,14,10),mat,Math.cos(a)*.62,Math.sin(i*2.1)*.3,Math.sin(a)*.62);inner.add(b)}
  const rm=new THREE.MeshBasicMaterial(Object.assign({color:new THREE.Color(color).lerp(new THREE.Color('#fff'),.5),opacity:.55},ADD));for(let k=0;k<2;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(1.15+k*.25,.04,6,40),rm);r.rotation.x=Math.PI/2+(k?.4:-.3);inner.add(r)}}
 else ICOV.forEach(v=>{const s=mesh(SPIKE,spm);s.position.copy(v).multiplyScalar(.68);s.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v);inner.add(s)});
 const ey=rock?S('#ffb347',{emissive:'#ff7a1a',emissiveIntensity:.9}):S('#fff'),pu=S('#1a1020'),br=M('#2a1020');
 for(const s of[-1,1]){inner.add(mesh(new THREE.SphereGeometry(.2,12,10),ey,s*.25,.12,.62,false));if(!rock)inner.add(mesh(new THREE.SphereGeometry(.1,8,6),pu,s*.23,.1,.8,false));const b=mesh(new THREE.BoxGeometry(.3,.07,.05),br,s*.25,.38,.7,false);b.rotation.z=s*.45;inner.add(b)}
 const mo=mesh(new THREE.TorusGeometry(.14,.035,6,12,Math.PI),pu,0,-.22,.7,false);inner.add(mo);
 g.scale.setScalar(sz);scene.add(g);return {g,inner,mat,hp:2,flash:0,h:0,tx:0,tz:0,t:rnd(0,9),stun:0,alive:true,sz}}
let foes=[];
function clearFoes(){foes.forEach(f=>scene.remove(f.g));foes=[]}
let boss=null;
const BSTYLE={cold:'spike',wind:'puff',rock:'rock'};
function makeBoss(q){const pat=q.bpat||'cold',f=makeFoe(q.foe[1],pat==='rock'?3.4:3.1,BSTYLE[pat]);f.hp=f.max=Math.round((q.hp||46)*DF().boss);f.boss=true;f.pat=pat;
 const gm=S('#ffd34a',{metalness:.6,roughness:.3});
 if(pat!=='rock'){const crown=new THREE.Group();crown.position.y=1.05;f.inner.add(crown);
  crown.add(mesh(new THREE.CylinderGeometry(.55,.6,.25,10,1,true),gm));for(let i=0;i<5;i++){const c=mesh(new THREE.ConeGeometry(.12,.38,6),gm,Math.cos(i*1.257)*.55,.28,Math.sin(i*1.257)*.55);crown.add(c)}
  crown.add(mesh(new THREE.SphereGeometry(.12,10,8),S('#c040ff',{emissive:'#6a1090',emissiveIntensity:.6}),0,.15,.6))}
 else{for(const s of[-1,1]){const h=mesh(new THREE.ConeGeometry(.22,.7,5),F('#5d564c'),s*.5,.85,.1);h.rotation.z=-s*.5;f.inner.add(h)}
  const cr=new THREE.MeshBasicMaterial({color:'#ff9a3c'});for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(.04,.5,.04),cr);c.position.set(rnd(-.5,.5),rnd(-.3,.4),.74);c.rotation.z=rnd(-.8,.8);f.inner.add(c)}}
 const ac=pat==='wind'?'#d6c2ff':pat==='rock'?'#ffb070':'#b0ff6a';
 const aura=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:dotTex,color:ac,opacity:.45},ADD)));aura.scale.setScalar(3.6);f.g.add(aura);f.aura=aura;
 dropMat.color.set(pat==='wind'?'#c9b4ff':pat==='rock'?'#8a7a66':'#a6e04a');f.dcol=pat==='wind'?'#e0d0ff':pat==='rock'?'#ffb070':'#b6f060';
 f.state='move';f.st=0;f.sprayT=2.5;f.chargeT=pat==='rock'?9:7;f.slamT=4.5;f.sum=[.7,.4];return f}
const shots=[],drops=[];
const shotGeo=new THREE.SphereGeometry(.22,10,8),shotMat=new THREE.MeshBasicMaterial({color:'#c9ff9a'}),dropGeo=new THREE.SphereGeometry(.34,10,8),dropMat=new THREE.MeshBasicMaterial({color:'#a6e04a'});
function fx(geo,mat,col,scale){const m=new THREE.Mesh(geo,mat),sp=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:dotTex,color:col},ADD)));sp.scale.setScalar(scale);m.add(sp);scene.add(m);return m}
const waves=[],quakes=[];
const rockGeo=new THREE.DodecahedronGeometry(.6,0),spitGeo=new THREE.SphereGeometry(.26,10,8),spitMat=new THREE.MeshBasicMaterial({color:'#ff6fb0'});
const shield=new THREE.Mesh(new THREE.SphereGeometry(1.6,28,20),new THREE.MeshBasicMaterial(Object.assign({color:'#8fe6ff',opacity:.28},ADD)));shield.visible=false;scene.add(shield);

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
function makeIR(sec,dec){const n=Math.floor(ac.sampleRate*sec),b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,dec)}return b}
function initAudio(){if(ac){ac.resume&&ac.resume();return}try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=4;comp.attack.value=.005;comp.release.value=.25;comp.connect(ac.destination);
 master=ac.createGain();master.gain.value=muted?0:1;master.connect(comp);musG=ac.createGain();musG.gain.value=.62;musG.connect(master);sfxG=ac.createGain();sfxG.connect(master);
 const rev=ac.createConvolver();rev.buffer=makeIR(3.4,2.4);const revOut=ac.createGain();revOut.gain.value=.5;rev.connect(revOut).connect(master);
 const ms=ac.createGain();ms.gain.value=.6;musG.connect(ms).connect(rev);const ss=ac.createGain();ss.gain.value=.3;sfxG.connect(ss).connect(rev);
 const dl=ac.createDelay();dl.delayTime.value=.36;const fb=ac.createGain();fb.gain.value=.22;const wet=ac.createGain();wet.gain.value=.16;musG.connect(dl);dl.connect(fb).connect(dl);dl.connect(wet).connect(master);
 noiseBuf=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 setInterval(schedule,40)}
function nt(f,t,d,type,v,dest,f2){const o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(v,t+Math.min(.02,d/4));gn.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(gn).connect(dest);o.start(t);o.stop(t+d+.05)}
function noise(t,d,v,ft,ff,dest,q=.7){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),gn=ac.createGain();s.buffer=noiseBuf;f.type=ft;f.frequency.value=ff;f.Q.value=q;gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(gn).connect(dest);s.start(t);s.stop(t+d+.02)}
function hat(t,v=.05){noise(t,.06,v,'highpass',7000,musG)}
function kick(t,v=.5){nt(120,t,.25,'sine',v,musG,40)}
function taiko(t,v=.6,dest){dest=dest||musG;nt(105,t,.7,'sine',v,dest,44);nt(70,t,.9,'sine',v*.6,dest,38);noise(t,.22,v*.45,'lowpass',700,dest)}
function strings(f,t,d,v){const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(700,t);lp.frequency.linearRampToValueAtTime(1800,t+d*.5);lp.Q.value=.4;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.7,d*.3));g.gain.setValueAtTime(v,t+d*.72);g.gain.linearRampToValueAtTime(.0001,t+d);lp.connect(g).connect(musG);
 [-11,0,10].forEach(dt=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(lp);o.start(t);o.stop(t+d+.05)})}
function brass(f,t,d,v,dest){dest=dest||musG;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.Q.value=1.6;lp.frequency.setValueAtTime(250,t);lp.frequency.linearRampToValueAtTime(2800,t+.07);lp.frequency.exponentialRampToValueAtTime(700,t+d);const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.04);g.gain.setValueAtTime(v*.8,t+d*.6);g.gain.exponentialRampToValueAtTime(.001,t+d);lp.connect(g).connect(dest);
 [0,8].forEach(dt=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(lp);o.start(t);o.stop(t+d+.05)})}
function flute(f,t,d,v){const o=ac.createOscillator(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();o.type='triangle';o.frequency.value=f;l.frequency.value=5.3;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.007,t+Math.min(.4,d*.6));l.connect(lg).connect(o.frequency);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.06);g.gain.setValueAtTime(v*.85,t+d*.7);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(musG);o.start(t);l.start(t);o.stop(t+d+.05);l.stop(t+d+.05);noise(t,.05,v*.25,'bandpass',f*2,musG,2)}
function tone(f,d=.15,type='sine',v=.12,w=0,f2){if(!ac||muted)return;nt(f,ac.currentTime+w,d,type,v,sfxG,f2)}
const mf=n=>440*Math.pow(2,(n-69)/12);
const SC_MAJ=[0,2,4,7,9],SC_MIN=[0,3,5,7,10];
const deg=(root,sc,i)=>root+sc[((i%5)+5)%5]+12*Math.floor(i/5);
/* str=วงเครื่องสาย tk=กลองไทโกะ (ความดังต่อจังหวะ 8 ช่อง) br=เครื่องทองเหลือง lead=เครื่องนำ */
const TRACKS={
 title:{bpm:70,sc:SC_MAJ,prog:[62,58,60,57],str:.05,tk:[.55,0,0,0,.28,0,0,.2],lead:'flute',leadV:.09,bass:.09,drum:0,mel:[4,5,6,5,4,2,3,4, 2,3,4,3,2,0,1,2]},
 field:{bpm:104,sc:SC_MAJ,prog:[60,57,53,55],str:.018,lead:'triangle',leadV:.06,bass:.11,drum:1,mel:[0,2,4,2,5,4,2,1, 2,4,5,7,6,4,5,4]},
 city:{bpm:112,sc:SC_MAJ,prog:[60,55,57,53],str:.025,tk:[.5,0,.3,0,.45,0,.3,.2],lead:'triangle',leadV:.065,bass:.11,drum:1,mel:[4,5,7,5,4,2,4,5, 7,9,7,5,4,2,0,2]},
 mountain:{bpm:92,sc:SC_MIN,prog:[62,58,60,57],str:.04,tk:[.6,0,0,.3,.45,0,.3,0],lead:'flute',leadV:.075,bass:.1,drum:3,mel:[0,2,3,4,3,2,0,-1, 2,3,4,6,5,4,3,2]},
 boss:{bpm:148,sc:SC_MIN,prog:[57,53,55,52],str:.035,tk:[.75,0,.35,0,.7,.3,.45,.3],br:.06,lead:'square',leadV:.03,bass:.13,drum:2,mel:[0,2,3,4,3,2,4,5, 7,5,4,3,4,2,3,0]},
 calm:{bpm:80,sc:SC_MAJ,prog:[60,65,62,67],str:.032,lead:'flute',leadV:.06,bass:.07,drum:0,mel:[2,4,5,4,2,1,2,0, 4,5,7,5,4,2,4,2]},
 story:{bpm:64,sc:SC_MIN,prog:[57,53,48,55],str:.05,tk:[.32,0,0,0,0,0,0,0],lead:'flute',leadV:.05,bass:.07,drum:0,sparse:true,mel:[4,3,2,0,2,3,4,5, 7,5,4,3,2,0,2,-1]}};
let track=null,nextT=0,step=0;
function setMusic(n){if(track===n)return;track=n;step=0;if(ac)nextT=ac.currentTime+.1}
function schedule(){if(!ac||!track)return;const T=TRACKS[track],sp=60/T.bpm/2;
 if(nextT<ac.currentTime-.5)nextT=ac.currentTime+.05;
 while(nextT<ac.currentTime+.2){const t=nextT,bar=Math.floor(step/8)%4,s8=step%8,root=T.prog[bar],minor=T.sc===SC_MIN;
  if(!muted){
   if(T.str&&s8===0){const th=minor?3:4;[0,th,7,12].forEach((iv,k)=>strings(mf(root+iv-12),t,sp*8.4,T.str*(k===3?.6:1)));strings(mf(root-24),t,sp*8.4,T.str*.7)}
   if(T.tk){const v=T.tk[s8];if(v)taiko(t,v*(bar===3&&s8>=4?1.25:1)*.7);if(bar===3&&s8===7&&T.tk[0]>.5)taiko(t+sp*.5,.45)}
   if(T.br&&s8===0&&bar%2===0){const th=minor?3:4;[0,th,7].forEach(iv=>brass(mf(root+iv),t,sp*1.7,T.br));[0,th,7].forEach(iv=>brass(mf(root+iv),t+sp*3,sp*.8,T.br*.8))}
   if(T.drum===0||T.drum===3){if(s8%4===0)nt(mf(root-12),t,sp*3.5,'sine',T.bass,musG);if(T.drum===3&&s8%2)hat(t,.02)}
   else{const bp=T.drum===2?[0,1,2,3,4,5,6,7]:[0,3,4,6];if(bp.includes(s8))nt(mf(root-12+(s8===6&&T.drum===1?7:0)),t,sp*.9,'triangle',T.bass,musG);
    if(s8%4===0)kick(t,T.drum===2?.45:.32);if(T.drum===2&&s8%4===2)hat(t,.09);hat(t,s8%2?.025:.045)}
   const mi=T.mel[(step%16)],phr=Math.floor(step/16)%4,var_=phr===3?1:0;
   const slow=T.drum===0||T.drum===3;
   if(slow?s8%2===0&&!(T.sparse&&phr%2===0&&s8>3):true){const n=deg(root+12,T.sc,mi+var_),dur=slow?sp*2.2:sp*.9;
    if(!(T.drum===1&&s8===7)){if(T.lead==='flute')flute(mf(n),t,dur,T.leadV);else nt(mf(n),t,dur,T.lead,T.leadV,musG)}
    if(slow&&s8%4===2&&!T.sparse)nt(mf(n+12),t+sp*.5,sp,'sine',.02,musG)}}
  nextT+=sp;step++}}
function sting(kind){if(!ac||muted)return;const t=ac.currentTime+.02;
 if(kind==='boss'){taiko(t,.9,sfxG);taiko(t+.18,.7,sfxG);taiko(t+.36,1,sfxG);[45,52,57,60].forEach(n=>brass(mf(n),t+.36,1.8,.07,sfxG));noise(t+.36,1.4,.12,'lowpass',400,sfxG)}
 else if(kind==='villain'){[45,48,51,54].forEach((n,i)=>nt(mf(n),t+i*.04,2.2,'sawtooth',.025,sfxG));nt(55,t,2,'sine',.25,sfxG,40)}
 else if(kind==='page'){[72,76,79,84,88,91].forEach((n,i)=>nt(mf(n),t+i*.09,1.4,'sine',.06,sfxG));nt(mf(60),t,2,'triangle',.05,sfxG)}
 else if(kind==='boom'){taiko(t,1,sfxG);noise(t,.6,.25,'lowpass',300,sfxG)}}
const PENTA=[523,587,659,784,880,1046,1175];
const sfx={dew:c=>{tone(PENTA[Math.min(c,6)],.18,'sine',.09);tone(PENTA[Math.min(c,6)]*2,.12,'sine',.03,.04)},herb:()=>[0,2,4].forEach((n,i)=>tone(PENTA[n],.35,'triangle',.11,i*.08)),
 wrong:()=>{tone(311,.25,'square',.05);tone(233,.35,'square',.05,.15)},ready:()=>[0,2,4,6].forEach((n,i)=>tone(PENTA[n],.4,'triangle',.1,i*.1)),
 brew:()=>{for(let i=0;i<10;i++)tone(rnd(300,900),.25,'sine',.05,i*.07);[0,2,3,4,5,6].forEach((n,i)=>tone(PENTA[n],.5,'triangle',.11,.7+i*.1))},
 jump:()=>tone(330,.18,'square',.03,0,660),hurt:()=>tone(200,.3,'sawtooth',.07,0,80),shot:()=>tone(900,.12,'triangle',.05,0,1500),hit:()=>tone(160,.12,'square',.06,0,90),
 press:()=>{tone(120,.6,'sawtooth',.06,0,60);tone(500,.4,'triangle',.07,0,1200)},pop:()=>{tone(700,.1,'square',.05,0,200);tone(1200,.2,'triangle',.06,.05)},
 roar:()=>{tone(90,.8,'sawtooth',.08,0,50);tone(140,.8,'square',.04,.05,70);if(ac&&!muted)noise(ac.currentTime,.7,.12,'lowpass',500,sfxG)},guard:()=>[0,2,4,6].forEach((n,i)=>tone(PENTA[n]*.5,.6,'sine',.08,i*.05)),
 win:()=>[0,1,2,3,4,5,6,5,6].forEach((n,i)=>tone(PENTA[n],.4,'triangle',.1,i*.12)),lose:()=>[4,3,2,1,0].forEach((n,i)=>tone(PENTA[n]/2,.5,'triangle',.09,i*.18)),
 ok:()=>[2,4,6].forEach((n,i)=>tone(PENTA[n],.25,'sine',.08,i*.06)),ui:()=>tone(880,.06,'sine',.05)};
function setMute(m){muted=m;if(master)master.gain.value=m?0:1;document.querySelectorAll('.sndW').forEach(e=>e.style.display=m?'none':'');$('#mSnd').textContent='เสียง: '+(m?'ปิด':'เปิด')}
document.querySelectorAll('.sndBtn').forEach(b=>b.addEventListener('click',()=>{initAudio();setMute(!muted)}));

/* ---------- input ---------- */
const keys={};let jumpReq=false,shotReq=false,pressReq=false,guardReq=false,elemReq=false;
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'){jumpReq=true;e.preventDefault()}if(e.code==='KeyJ'||e.code==='KeyF')shotReq=true;if(e.code==='KeyK'||e.code==='KeyG')pressReq=true;if(e.code==='KeyL'||e.code==='KeyH')guardReq=true;if(state==='play'){if(e.code==='KeyR'||e.code==='Tab'){elemReq=true;e.preventDefault()}const dn=['Digit1','Digit2','Digit3','Digit4','Digit5'].indexOf(e.code);if(dn>=0)setElem(EK[dn])}if(e.code==='Escape'&&state==='play')openBook()});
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
$('#skGuard').addEventListener('pointerdown',e=>{e.preventDefault();guardReq=true});
$('#skElem').addEventListener('pointerdown',e=>{e.preventDefault();elemReq=true});
$('#elemPill').addEventListener('pointerdown',e=>{e.preventDefault();elemReq=true});

/* ---------- ui helpers ---------- */
const OVS=['#title','#credits','#mapov','#lesson','#intro','#card','#potion','#book','#end','#story','#weapon','#trophy','#cert','#brew','#skills'];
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

/* ---------- weapon card ---------- */
let wpCB=null;
function showWeapon(cb){wpCB=cb;const prev=state;if(state!=='intro')state='weapon';
 $('#wpList').innerHTML=EK.map((k,i)=>{const e=ELEM[k],ok=elemOK(k);return `<div class="wpi ${ok?'':'no'}"><i style="background:${e.col}"></i><div><b>${i+1}. ${e.name}${k!=='none'?` <small>(ใช้พลัง ${e.cost})</small>`:''}</b><p>${ok?e.desc:`ล็อกอยู่ ค้นพบ${HERBS[e.herb].name}ในการผจญภัยเพื่อปลดล็อก`}</p></div></div>`}).join('');
 showOv('#weapon')}
$('#wpGo').onclick=()=>{sfx.ui();const cb=wpCB;wpCB=null;if(cb)cb();else openMap()};

/* ---------- story (ฉากเล่าเรื่อง) ---------- */
const PORT={
 anchan:`<svg viewBox="0 0 120 120"><defs><radialGradient id="pa" cx=".5" cy=".35"><stop offset="0" stop-color="#f3eaff"/><stop offset="1" stop-color="#b79be6"/></radialGradient></defs><circle cx="60" cy="60" r="58" fill="url(#pa)"/><path d="M22 112c4-22 18-32 38-32s34 10 38 32z" fill="#fbf8ff" stroke="#c9b6ee" stroke-width="2"/><path d="M50 84l10 8 10-8" fill="none" stroke="#6a49c4" stroke-width="4"/><path d="M26 70c-6-30 8-52 34-52s40 22 34 52c-4-10-6-18-8-26-10 6-40 6-52 0-2 8-4 16-8 26z" fill="#c3a6ee"/><ellipse cx="60" cy="54" rx="24" ry="26" fill="#ffe2cf"/><path d="M34 46c4-18 48-18 52 0-6-8-18-12-26-12s-20 4-26 12z" fill="#c3a6ee"/><path d="M36 40c8-4 14-2 18 4M84 40c-8-4-14-2-18 4" fill="none" stroke="#a283db" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="58" rx="5" ry="7" fill="#7a4fd0"/><ellipse cx="70" cy="58" rx="5" ry="7" fill="#7a4fd0"/><circle cx="48.5" cy="55.5" r="2" fill="#fff"/><circle cx="68.5" cy="55.5" r="2" fill="#fff"/><circle cx="42" cy="66" r="4" fill="#ffb3c1" opacity=".7"/><circle cx="78" cy="66" r="4" fill="#ffb3c1" opacity=".7"/><path d="M56 70q4 3 8 0" stroke="#d0607a" stroke-width="2" fill="none" stroke-linecap="round"/><g transform="translate(36 30)"><circle r="6" fill="#3f3fd0"/><circle cx="7" cy="-3" r="5" fill="#3f3fd0"/><circle cx="-6" cy="-4" r="5" fill="#3f3fd0"/><circle r="2.5" fill="#ffe066"/></g><circle cx="26" cy="44" r="5" fill="#6a49c4"/><circle cx="94" cy="44" r="5" fill="#6a49c4"/><ellipse cx="22" cy="68" rx="7" ry="18" fill="#c3a6ee"/><ellipse cx="98" cy="68" rx="7" ry="18" fill="#c3a6ee"/></svg>`,
 bua:`<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#d8eccb"/><path d="M20 114c4-24 20-34 40-34s36 10 40 34z" fill="#5b8f3a"/><path d="M48 84l12 10 12-10" fill="#f4ead2"/><ellipse cx="60" cy="54" rx="23" ry="25" fill="#f3d2b8"/><path d="M34 52c-2-24 12-34 26-34s28 10 26 34c-4-12-14-18-26-18s-22 6-26 18z" fill="#e8e6e2"/><circle cx="60" cy="20" r="11" fill="#e8e6e2"/><path d="M44 58q6-4 12 0M64 58q6-4 12 0" stroke="#4a3a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M52 72q8 6 16 0" stroke="#8a4a3a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M44 50l8-2M76 50l-8-2" stroke="#bbb" stroke-width="2"/><circle cx="60" cy="98" r="5" fill="#e8b84a"/></svg>`,
 kaew:`<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#cfeef3"/><path d="M20 114c4-24 20-34 40-34s36 10 40 34z" fill="#fff" stroke="#9fd0da" stroke-width="2"/><path d="M50 82v30M70 82v30" stroke="#2f8fa8" stroke-width="3"/><ellipse cx="60" cy="54" rx="23" ry="25" fill="#ffdcc4"/><path d="M34 62c-4-30 8-44 26-44s30 14 26 44c-2-14-8-24-26-24s-24 10-26 24z" fill="#3a2a2a"/><circle cx="50" cy="58" r="7" fill="none" stroke="#2f5a7a" stroke-width="2"/><circle cx="70" cy="58" r="7" fill="none" stroke="#2f5a7a" stroke-width="2"/><path d="M57 58h6" stroke="#2f5a7a" stroke-width="2"/><circle cx="50" cy="58" r="2.4" fill="#333"/><circle cx="70" cy="58" r="2.4" fill="#333"/><path d="M53 72q7 5 14 0" stroke="#b05a5a" stroke-width="2.2" fill="none" stroke-linecap="round"/><rect x="74" y="92" width="14" height="10" rx="2" fill="#2f8fa8"/><path d="M81 94v6M78 97h6" stroke="#fff" stroke-width="2"/></svg>`,
 elder:`<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#dde4f0"/><path d="M20 114c4-24 20-34 40-34s36 10 40 34z" fill="#6b5a8a"/><ellipse cx="60" cy="52" rx="22" ry="24" fill="#e6c2a2"/><path d="M38 40c4-16 40-16 44 0-6-6-38-6-44 0z" fill="#f0f0f0"/><path d="M40 62c0 22 8 38 20 38s20-16 20-38c-6 6-14 8-20 8s-14-2-20-8z" fill="#f4f4f4"/><path d="M44 52q6-3 12 0M64 52q6-3 12 0" stroke="#4a3a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M42 46l12-2M78 46l-12-2" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M96 30v80" stroke="#8a6a3a" stroke-width="5" stroke-linecap="round"/><circle cx="96" cy="28" r="6" fill="#5b8f3a"/></svg>`,
 villager:`<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#cde9f2"/><path d="M20 114c4-24 20-34 40-34s36 10 40 34z" fill="#2f7fa8"/><ellipse cx="60" cy="56" rx="23" ry="25" fill="#d9a882"/><path d="M30 44c6-12 54-12 60 0l-8-14H38z" fill="#e8c56a"/><path d="M24 46h72" stroke="#c9a24a" stroke-width="5" stroke-linecap="round"/><circle cx="51" cy="58" r="2.6" fill="#333"/><circle cx="69" cy="58" r="2.6" fill="#333"/><path d="M52 70q8 6 16 0" stroke="#7a3a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M46 76q14 6 28 0" stroke="#555" stroke-width="2" fill="none" opacity=".5"/></svg>`,
 villain:`<svg viewBox="0 0 120 120"><defs><radialGradient id="pv" cx=".5" cy=".4"><stop offset="0" stop-color="#4a3a5a"/><stop offset="1" stop-color="#140c20"/></radialGradient></defs><circle cx="60" cy="60" r="58" fill="url(#pv)"/><path d="M16 118c2-40 18-90 44-96 26 6 42 56 44 96z" fill="#0c0814"/><path d="M36 70c0-24 10-38 24-38s24 14 24 38c-8-6-16-8-24-8s-16 2-24 8z" fill="#000"/><path d="M44 60l12 4-12 3zM76 60l-12 4 12 3z" fill="#9dff6a"/><circle cx="50" cy="63" r="6" fill="#9dff6a" opacity=".25"/><circle cx="70" cy="63" r="6" fill="#9dff6a" opacity=".25"/><path d="M40 30l6-14 6 10 8-14 8 14 6-10 6 14" fill="none" stroke="#6a5a2a" stroke-width="3"/><g fill="#9dff6a" opacity=".35"><circle cx="24" cy="90" r="4"/><circle cx="96" cy="84" r="3"/><circle cx="88" cy="102" r="5"/><circle cx="30" cy="104" r="3"/></g></svg>`,
 boss:c=>`<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#2a1a3a"/><g fill="${c}" stroke="#000" stroke-opacity=".3" stroke-width="2">${Array.from({length:10},(_,i)=>{const a=i*.628;return `<path d="M${60+Math.cos(a)*30} ${62+Math.sin(a)*30}L${60+Math.cos(a+.18)*50} ${62+Math.sin(a+.18)*50}L${60+Math.cos(a+.32)*30} ${62+Math.sin(a+.32)*30}z"/>`}).join('')}<circle cx="60" cy="62" r="34"/></g><ellipse cx="48" cy="58" rx="8" ry="9" fill="#fff"/><ellipse cx="72" cy="58" rx="8" ry="9" fill="#fff"/><circle cx="49" cy="60" r="4" fill="#1a1020"/><circle cx="71" cy="60" r="4" fill="#1a1020"/><path d="M38 46l16 6M82 46l-16 6" stroke="#2a1020" stroke-width="4" stroke-linecap="round"/><path d="M48 78q12-8 24 0" stroke="#1a1020" stroke-width="4" fill="none"/></svg>`};
const PNAME={anchan:'อัญชัน',bua:'ครูหมอยาบัวคำ',kaew:'เภสัชกรแก้วตา',elder:'ผู้เฒ่า',villager:'ชาวบ้าน',villain:'เสียงจากหมอก… ราชันโรคา'};
const seg=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter('th',{granularity:'grapheme'}):null;
const graphemes=t=>seg?Array.from(seg.segment(t),x=>x.segment):Array.from(t);
let storyCB=null,storyLines=[],storyI=0,storyTyping=null,storyFull='';
const stSeen=k=>SAVE.st.includes(k);
function playStory(key,done,force){const L=STORY[key];if(!L||(!force&&stSeen(key))){done&&done();return}
 if(!stSeen(key)){SAVE.st.push(key);save()}gaEvent('story',{scene:key});
 clearPicks();clearFoes();clearShots();dews.forEach(d=>d.m.visible=false);if(boss){scene.remove(boss.g);boss=null}$('#tag').style.display='none';
 storyCB=done;storyLines=L;storyI=0;state='story';document.body.classList.remove('playing');hudShow(false);setMusic('story');showOv('#story');storyLine()}
function storyLine(){const l=storyLines[storyI],box=$('#story'),narr=l.s==='narr',page=l.s==='page';
 box.dataset.kind=narr?'narr':page?'page':l.s==='villain'?'villain':l.s==='boss'?'boss':'talk';
 const por=l.s==='boss'?PORT.boss(l.c||'#888'):PORT[l.s]||'';
 $('#stPort').innerHTML=por;$('#stName').textContent=narr?'':page?(l.n||'คัมภีร์ใบลานโอสถ'):(l.n||PNAME[l.s]||'');
 if(l.s==='villain'||l.s==='boss')sting('villain');if(page)sting('page');
 $('#stCount').textContent=`${storyI+1}/${storyLines.length}`;
 storyFull=l.t;const g=graphemes(l.t);let i=0;const el=$('#stText');el.textContent='';clearInterval(storyTyping);
 storyTyping=setInterval(()=>{i+=2;el.textContent=g.slice(0,i).join('');if(i%6===0&&ac&&!muted)tone(1400+Math.random()*300,.025,'sine',.012);if(i>=g.length){clearInterval(storyTyping);storyTyping=null}},28)}
function storyNext(){if(storyTyping){clearInterval(storyTyping);storyTyping=null;$('#stText').textContent=storyFull;return}
 sfx.ui();storyI++;if(storyI<storyLines.length)storyLine();else storyEnd()}
function storyEnd(){clearInterval(storyTyping);storyTyping=null;const cb=storyCB;storyCB=null;hideAll();if(cb)cb()}
$('#story').addEventListener('click',e=>{if(e.target.closest('#stSkip'))return;storyNext()});
$('#stSkip').onclick=()=>{sfx.ui();storyEnd()};
addEventListener('keydown',e=>{if(state!=='story')return;if(e.code==='Space'||e.code==='Enter'){e.preventDefault();storyNext()}else if(e.code==='Escape')storyEnd()});

/* ---------- title / credits / map ---------- */
{const sp=$('#sparks');for(let i=0;i<34;i++){const s=document.createElement('i');s.className='spark';s.style.left=rnd(0,100)+'%';s.style.animationDuration=rnd(6,14)+'s';s.style.animationDelay=-rnd(0,14)+'s';const z=rnd(3,8);s.style.width=s.style.height=z+'px';sp.appendChild(s)}}
let titleReady=false;
function wake(){if(titleReady||$('#title').classList.contains('hide'))return;titleReady=true;initAudio();setMusic('title');$('#press').classList.add('off');$('#menu').classList.add('on');sfx.ok();setTimeout(()=>$('#mStart').focus(),50)}
$('#title').addEventListener('pointerdown',e=>{if(!titleReady){e.preventDefault();wake()}});
addEventListener('keydown',()=>{if(state==='title')wake()});
const diffBtn=()=>{$('#mDiff').textContent='ความยาก: '+DF().name};diffBtn();
$('#mDiff').onclick=()=>{sfx.ui();diff={easy:'normal',normal:'hard',hard:'easy'}[diff];try{localStorage.setItem('anchan-diff',diff)}catch(e){}diffBtn();toast(diff==='hard'?'โหมดยาก: ศัตรูมากขึ้น เร็วขึ้น เวลาน้อยลง เก็บผิดเสียพลังใจ':diff==='easy'?'โหมดง่าย: เวลามากขึ้น ศัตรูน้อยลง':'โหมดปกติ',diff==='hard')};
$('#mStart').onclick=()=>{sfx.ui();playStory('prologue',openMap)};
$('#mQual').textContent='ภาพ: '+QS().name;$('#mQual').onclick=()=>{sfx.ui();applyQuality({high:'mid',mid:'low',low:'high'}[quality])};
$('#mCred').onclick=()=>{sfx.ui();showOv('#credits');setMusic('calm');const r=$('#roll');r.style.animation='none';r.offsetHeight;r.style.animation=''};
$('#credX').onclick=()=>{showOv('#title');setMusic('title')};
$('#roll').addEventListener('animationend',()=>{if(!$('#credits').classList.contains('hide')){showOv('#title');setMusic('title')}});
function openMap(){state='map';document.body.classList.remove('playing');hudShow(false);clearPicks();clearFoes();clearShots();dews.forEach(d=>d.m.visible=false);if(boss){scene.remove(boss.g);boss=null}
 if(curTheme!=='garden'&&curTheme!==null){}setMusic('calm');
 $('#nodes').innerHTML=NODES.map((n,i)=>{const done=i<SAVE.prog,now=i===SAVE.prog,lock=i>SAVE.prog||n.type==='soon';
  let t,d,c='#5b3fa8';if(n.type==='lesson'){const L=LESSONS[n.i];t='ห้องเรียน: '+L.t;d=`${L.teacher} · ปลดล็อกสกิล ${SKILLS[L.skill].name}`;c=L.col}
  else if(n.type==='ch'){const C=CH[n.i];t=`บทที่ ${n.i+1} ${C.name}`;d=`${C.levels.length} ด่าน · บอส ${C.levels.filter(q=>q.boss).map(q=>q.foe[0]).join(', ')}`;c=C.col;if(SAVE.best[C.id])d+=` · สถิติ ${SAVE.best[C.id]} แต้ม`}
  else{t=n.t;d=n.d}
  const st=n.type==='soon'?'เร็วๆ นี้':done?'สำเร็จแล้ว':now?'ไปต่อเลย':'ล็อกอยู่';
  return `<button class="node ${done?'done':''} ${now&&n.type!=='soon'?'now':''} ${lock?'lock':''}" data-n="${i}" ${lock?'disabled':''}>${nodeIcon(n.type,c)}<span><b>${t}</b><small>${d}</small></span><span class="st">${st}</span></button>`}).join('');
 $('#mapKick').textContent=`บันทึกการเดินทาง · คัมภีร์ใบลาน ${SAVE.pages.length}/6 หน้า · ความยาก${DF().name}`;
 {const ms=$('#mapSkills');ms.textContent=dqReady()?'ภารกิจ & สกิล (!)':'ภารกิจ & สกิล'}
 {const mc=$('#mapCert');mc.disabled=!certDone();mc.title=certDone()?'':'เล่นจบทุกบทก่อนจึงจะรับใบประกาศได้'}
 showOv('#mapov');checkTrophy();if(SAVE.troNew.length)setTimeout(()=>showTrophy(openMap),300)}
$('#nodes').onclick=e=>{const b=e.target.closest('[data-n]');if(!b||b.disabled)return;sfx.ui();const n=NODES[+b.dataset.n];curNode=+b.dataset.n;if(n.type==='lesson')startLesson(n.i);else if(n.type==='ch')startChapter(n.i)};
$('#mapStory').onclick=()=>{sfx.ui();const ks=['prologue',...CH.flatMap(c=>[c.id+'_in',c.id+'_boss',c.id+'_out'])].filter(stSeen);const k=ks[ks.length-1]||'prologue';playStory(k,openMap,true)};
$('#mapTitle').onclick=()=>{state='title';titleReady=true;showOv('#title');setMusic('title')};
$('#mapBook').onclick=()=>openBook();
$('#mapWeapon').onclick=()=>{sfx.ui();showWeapon(null)};
$('#mapReset').onclick=()=>{const b=$('#mapReset');if(b.dataset.c){SAVE={prog:0,skills:[],seen:[],best:{},st:[],pages:[],hc:{},tro:[],troNew:[],brew:[],sk:{},dq:null,dqPts:0};seen.clear();save();b.dataset.c='';b.textContent='ล้างความคืบหน้าแล้วเริ่มใหม่';openMap()}else{b.dataset.c='1';b.textContent='แตะอีกครั้งเพื่อยืนยันการล้างข้อมูล'}};

/* ---------- ใบประกาศนียบัตร ---------- */
const certDone=()=>SAVE.prog>=NODES.length-NODES.filter(n=>n.type==='soon').length;
function drawCert(){const cv=$('#certCv'),g=cv.getContext('2d'),W=1200,H=850,name=($('#certName').value.trim()||'นักปรุงยาน้อย');
 const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#fffaf0');gr.addColorStop(1,'#f3e8ff');g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.strokeStyle='#5b3fa8';g.lineWidth=10;g.strokeRect(30,30,W-60,H-60);g.strokeStyle='#e8a317';g.lineWidth=4;g.strokeRect(48,48,W-96,H-96);
 g.textAlign='center';g.fillStyle='#5b3fa8';g.font='500 70px Mitr, sans-serif';g.fillText('ใบประกาศนียบัตร',W/2,170);
 g.fillStyle='#2f6a3a';g.font='400 34px Mitr, sans-serif';g.fillText('นักปรุงยาสมุนไพรแห่งหมู่เกาะอัญชัน',W/2,230);
 const lf=(x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;g.beginPath();g.moveTo(0,-40);g.bezierCurveTo(34,-20,34,22,0,44);g.bezierCurveTo(-34,22,-34,-20,0,-40);g.fill();g.strokeStyle='#fffaf0';g.lineWidth=3;g.beginPath();g.moveTo(0,-30);g.lineTo(0,38);g.stroke();g.restore()};
 lf(W/2-200,300,.6,'#3f9a3a');lf(W/2,300,.8,'#e8a317');lf(W/2+200,300,.6,'#8e5bd0');
 g.fillStyle='#2a2140';g.font='400 32px Sarabun, sans-serif';g.fillText('ขอมอบให้',W/2,390);
 g.fillStyle='#5b3fa8';let fs=84;g.font=`500 ${fs}px Mitr, sans-serif`;while(g.measureText(name).width>W-260&&fs>36){fs-=4;g.font=`500 ${fs}px Mitr, sans-serif`}g.fillText(name,W/2,490);
 g.strokeStyle='#e8a317';g.lineWidth=3;g.beginPath();g.moveTo(220,515);g.lineTo(W-220,515);g.stroke();
 const ch=CH.filter(c=>SAVE.pages.includes(c.id)).length;
 g.fillStyle='#2a2140';g.font='400 32px Sarabun, sans-serif';
 g.fillText(`ผู้ผ่านการผจญภัยครบ ${ch} บท เก็บสมุนไพรได้ ${seen.size} จาก ${HK.length} ชนิด`,W/2,590);
 g.fillText('และรู้จักใช้สมุนไพรอย่างปลอดภัย ตรวจฉลากก่อนใช้ยาเสมอ',W/2,640);
 const d=new Date().toLocaleDateString('th-TH',{year:'numeric',month:'long',day:'numeric'});
 g.fillStyle='#7a6a8a';g.font='400 26px Sarabun, sans-serif';g.fillText(`ให้ไว้เมื่อ ${d}`,W/2,700);
 g.font='400 22px Sarabun, sans-serif';g.fillText('เกม "อัญชันนักปรุงยา" โดย ภก.จีรภัทร สสจ.สมุทรปราการ',W/2,744);
 g.font='400 18px Sarabun, sans-serif';g.fillText('เพื่อความสนุกและการเรียนรู้เท่านั้น ไม่ใช่ใบรับรองวิชาชีพ',W/2,776)}
function openCert(){sfx.ui();let nm='';try{nm=localStorage.getItem('anchan-name')||''}catch(e){}$('#certName').value=nm;
 $('#certSub').textContent='เล่นจบทุกบทแล้ว ยินดีด้วยค่ะ!';showOv('#cert');(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(drawCert);gaEvent('certificate_open')}
$('#certName').oninput=()=>{try{localStorage.setItem('anchan-name',$('#certName').value)}catch(e){}drawCert()};
$('#certSave').onclick=()=>{drawCert();const a=document.createElement('a');a.download='ใบประกาศนียบัตร-อัญชันนักปรุงยา.png';a.href=$('#certCv').toDataURL('image/png');a.click();gaEvent('certificate_save')};
$('#certClose').onclick=()=>openMap();
$('#mapCert').onclick=()=>{if(certDone())openCert()};

/* ---------- ห้องปรุงยา: ผสมสมุนไพรเองตามอาการ ---------- */
const BREW=[
 {id:'throat',who:'พี่เมฆ',sym:'เจ็บคอ ไอเล็กน้อย มีไข้ต่ำๆ มา 1 วัน ผู้ใหญ่สุขภาพดี',req:['fa'],min:1,allow:['fa','khing'],ok:'ฟ้าทะลายโจรช่วยบรรเทาเจ็บคอและอาการหวัด ขิงช่วยให้คอโล่งอุ่นสบายขึ้น ถ้าไม่ดีขึ้นใน 3 วันต้องพบแพทย์'},
 {id:'bloat',who:'ป้าแก้ว',sym:'กินอิ่มเกินไป ท้องอืด แน่นจุกเสียด',req:['kamin','khing','takrai'],min:1,allow:['kamin','khing','takrai'],ok:'ขมิ้นชัน ขิง ตะไคร้ เป็นสมุนไพรขับลม ช่วยบรรเทาท้องอืดท้องเฟ้อ'},
 {id:'ache',who:'ลุงคำ',sym:'ปวดเมื่อยน่องและหลังจากการแบกของ (ใช้ภายนอก)',req:['plai'],min:1,allow:['plai'],ok:'ไพลใช้ภายนอก ทาหรือนวดบรรเทาปวดเมื่อย ห้ามทาแผลเปิดและรอบดวงตา'},
 {id:'burn',who:'พี่นิด',sym:'น้ำร้อนลวกหลังมือเล็กน้อย แดงและแสบ ล้างน้ำเย็นแล้ว ยังไม่พอง',req:['aloe'],min:1,allow:['aloe','buabok'],ok:'วุ้นว่านหางจระเข้ใช้ทาแผลไหม้เล็กน้อย บัวบกช่วยสมานผิว'},
 {id:'scrape',who:'น้องดาว',sym:'ลื่นล้ม แขนถลอก ล้างแผลสะอาดแล้ว',req:['buabok'],min:1,allow:['buabok','aloe'],ok:'บัวบกช่วยสมานแผลถลอก ล้างแผลให้สะอาดก่อนเสมอ'},
 {id:'nausea',who:'น้าสมใจ',sym:'เมารถ คลื่นไส้เล็กน้อย ก่อนออกเดินทาง',req:['khing'],min:1,allow:['khing','takrai'],ok:'ขิงช่วยบรรเทาคลื่นไส้เมารถเมาเรือ'},
 {id:'constip',who:'ลุงชม',sym:'ท้องผูก 3 วัน ผู้ใหญ่ ไม่ได้ตั้งครรภ์ ไม่มีอาการปวดท้อง',req:['senna'],min:1,allow:['senna'],ok:'มะขามแขกเป็นยาระบาย ใช้ชั่วคราวเท่านั้น ควรกินผักผลไม้และดื่มน้ำร่วมด้วย'},
 {id:'preg',who:'คุณแม่ใหม่ (ตั้งครรภ์ 5 เดือน)',sym:'เจ็บคอและไอเล็กน้อย',refer:true,bad:{fa:'ฟ้าทะลายโจรห้ามใช้ในหญิงตั้งครรภ์',senna:'มะขามแขกห้ามใช้ในหญิงตั้งครรภ์'},ok:'ถูกต้อง! หญิงตั้งครรภ์ไม่ควรใช้ยาสมุนไพรเองโดยไม่ปรึกษา ส่งพบแพทย์หรือเภสัชกรปลอดภัยที่สุด'},
 {id:'blood',who:'ปู่สุข (กินยาละลายลิ่มเลือด)',sym:'ท้องอืดเล็กน้อย',refer:true,bad:{kamin:'ขมิ้นชันอาจเสริมฤทธิ์ยาต้านการแข็งตัวของเลือด',khing:'ขิงอาจเสริมฤทธิ์ยาต้านการแข็งตัวของเลือด',fa:'ฟ้าทะลายโจรต้องระวังในผู้ที่ใช้ยาต้านการแข็งตัวของเลือด'},ok:'ถูกต้อง! ผู้ที่กินยาละลายลิ่มเลือดควรปรึกษาแพทย์หรือเภสัชกรก่อนใช้สมุนไพรทุกชนิด'}];
function brewOpen(){sfx.ui();gaEvent('brew_open');
 const body=$('#brewBody'),HN=k=>HERBS[k].name;
 const avail=BREW.filter(c=>c.refer||c.req.some(k=>seen.has(k)));
 const todo=avail.filter(c=>!SAVE.brew.includes(c.id));
 const pick=(todo.length?todo:avail)[Math.floor(Math.random()*(todo.length||avail.length))];
 if(!pick){body.innerHTML=`<h2>ห้องปรุงยา</h2><p style="margin-top:8px">ยังไม่มีสมุนไพรในสมุด ไปเก็บสมุนไพรในการผจญภัยก่อนนะ แล้วกลับมาปรุงยาที่นี่</p><div class="row"><button class="btn alt" id="bClose">กลับแผนที่</button></div>`;$('#bClose').onclick=openMap;showOv('#brew');return}
 const c=pick,sel=new Set();
 const render=res=>{body.innerHTML=`<p class="kick">ห้องปรุงยา · ปรุงสำเร็จแล้ว ${SAVE.brew.length}/${BREW.length} เคส</p><h2>ผู้ป่วย: ${c.who}</h2><div class="pcase">อาการ: ${c.sym}</div>
  <h3>เลือกสมุนไพรที่จะผสม (เลือกได้หลายชนิด)</h3><div class="hchips">${HK.map(k=>seen.has(k)?`<button class="hchip ${sel.has(k)?'on':''}" data-k="${k}">${HERB_ART[k]}<span>${HN(k)}</span></button>`:`<div class="hchip no"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="30" fill="#cfc2e0"/></svg><span>ยังไม่พบ</span></div>`).join('')}</div>
  ${res?`<div class="brewres ${res.t}">${res.m}</div>`:''}
  <div class="row"><button class="btn" id="bMix">ปรุงยา</button><button class="btn alt" id="bRef">ส่งพบแพทย์/เภสัชกร</button></div>
  <div class="row"><button class="btn ghost" id="bNext">เคสอื่น</button><button class="btn ghost" id="bClose">กลับแผนที่</button></div><p class="note">เกมจำลองเพื่อการเรียนรู้ ไม่ใช่คำแนะนำทางการแพทย์</p>`;
  body.querySelector('.hchips').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;sfx.ui();const k=b.dataset.k;sel.has(k)?sel.delete(k):sel.add(k);render(null)};
  $('#bClose').onclick=openMap;$('#bNext').onclick=brewOpen;
  const win=m=>{dqAdd('brew');if(!SAVE.brew.includes(c.id)){SAVE.brew.push(c.id);save()}sfx.win();checkTrophy();gaEvent('brew_ok',{c:c.id});render({t:'ok',m:'✅ '+m})};
  $('#bRef').onclick=()=>{if(c.refer)win(c.ok);else{sfx.wrong();render({t:'hint',m:'อาการนี้เป็นเรื่องเล็กน้อยที่ดูแลเองได้ ลองปรุงยาด้วยสมุนไพรที่เหมาะสมดูนะ (ถ้าอาการหนักหรือไม่ดีขึ้นต้องพบแพทย์จริงเสมอ)'})}};
  $('#bMix').onclick=()=>{const s=[...sel];if(!s.length){render({t:'hint',m:'เลือกสมุนไพรอย่างน้อย 1 ชนิดก่อนนะ'});return}
   const bad=c.refer?s:s.filter(k=>!c.allow.includes(k));
   if(c.refer){sfx.wrong();render({t:'bad',m:'⚠️ ผู้ป่วยรายนี้ไม่ควรได้ยาสมุนไพรที่ผสมเอง: '+s.map(k=>c.bad[k]||`${HN(k)} ไม่ควรใช้โดยไม่ปรึกษาแพทย์`).join(' · ')+' ลองใหม่โดยกดส่งพบแพทย์/เภสัชกร'});return}
   if(bad.length){sfx.wrong();render({t:'bad',m:'⚠️ '+bad.map(k=>`${HN(k)}ไม่เหมาะกับอาการนี้ (${HERBS[k].short})`).join(' · ')+' ลองเลือกใหม่ดูนะ'});return}
   const got=c.req.filter(k=>sel.has(k)).length;
   if(got>=c.min)win(c.ok);else{sfx.wrong();render({t:'hint',m:'ยังไม่ตรงกับอาการ ลองนึกถึงสรรพคุณในสมุดสมุนไพรดูนะ'})}}};
 render(null);showOv('#brew')}
$('#mapBrew').onclick=brewOpen;

/* ---------- ภารกิจรายวัน + ต้นไม้สกิล ---------- */
const SKN={power:{name:'พลังไม้เท้า',desc:'ดาเมจโจมตีเพิ่มขึ้นระดับละ 15%',cost:[1,2,3]},
 mana:{name:'ถังพลังสมุนไพร',desc:'แถบพลังฟื้นเร็วขึ้นระดับละ 25%',cost:[1,2,3]},
 haste:{name:'ว่องไวดุจสายลม',desc:'ลูกยายิงเร็วขึ้นระดับละ 10%',cost:[1,2]},
 guard:{name:'ม่านใบบัวหนา',desc:'ม่านใบบัวอยู่นานขึ้นระดับละ 1 วินาที',cost:[1,2]},
 heart:{name:'ใจกล้า',desc:'เริ่มทุกด่านพร้อมหัวใจเพิ่ม 1 ดวง',cost:[3]}};
const skLv=k=>(SAVE.sk&&SAVE.sk[k])||0;
const starTotal=()=>HK.reduce((a,k)=>a+starsOf(k),0);
const spentPts=()=>Object.entries(SKN).reduce((a,[k,s])=>a+s.cost.slice(0,skLv(k)).reduce((x,y)=>x+y,0),0);
const earnedPts=()=>SAVE.pages.length*2+Math.floor(starTotal()/2)+Math.floor(SAVE.brew.length/3)+(SAVE.dqPts||0);
const freePts=()=>earnedPts()-spentPts();
const DQT={herb:{t:'เก็บสมุนไพรในด่าน',n:[5,8,12]},kill:{t:'กำจัดภูตโรคร้าย',n:[8,12,18]},level:{t:'ผ่านด่านให้สำเร็จ',n:[1,2,3]},brew:{t:'ปรุงยาสำเร็จในห้องปรุงยา',n:[1,2,2]},quiz:{t:'ตอบควิซหลังบอสให้จบ',n:[1,1,1]}};
const todayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function dqEnsure(){const k=todayKey();if(SAVE.dq&&SAVE.dq.d===k)return SAVE.dq;
 let h=0;for(const ch of k)h=(h*31+ch.charCodeAt(0))>>>0;const ks=Object.keys(DQT),pick=[];while(pick.length<3){const t=ks[h%ks.length];h=(h*1103515245+12345)>>>0;if(!pick.includes(t))pick.push(t)}
 SAVE.dq={d:k,m:pick.map((t,i)=>({t,n:DQT[t].n[(h>>>(i*3))%3],p:0,c:0}))};save();return SAVE.dq}
function dqAdd(t,n=1){const q=dqEnsure();let ch=false;q.m.forEach(m=>{if(m.t===t&&m.p<m.n){m.p=Math.min(m.n,m.p+n);ch=true;if(m.p>=m.n)toast('ภารกิจรายวันสำเร็จ! ไปรับรางวัลที่แผนที่ได้เลย')}});if(ch)save()}
const dqReady=()=>dqEnsure().m.filter(m=>m.p>=m.n&&!m.c).length;
function skillsOpen(){sfx.ui();gaEvent('skills_open');const body=$('#skillsBody'),q=dqEnsure();
 const render=()=>{const free=freePts();
  body.innerHTML=`<p class="kick">ภารกิจรายวัน · ต้นไม้สกิล</p><h2>แต้มสกิลคงเหลือ ${free} <small style="font-size:15px">(สะสมทั้งหมด ${earnedPts()})</small></h2>
  <p class="note">แต้มได้จากการผ่านบท สะสมดาวในสมุดภาพสมุนไพร ปรุงยาในห้องปรุงยา และภารกิจรายวัน</p>
  <h3>ภารกิจวันนี้ (รีเซ็ตทุกเที่ยงคืน)</h3>${q.m.map((m,i)=>`<div class="pcase dq"><b>${DQT[m.t].t}</b> ${m.p}/${m.n}<div class="bar"><i style="width:${m.p/m.n*100}%"></i></div>${m.c?'<small>รับรางวัลแล้ว ✓</small>':m.p>=m.n?`<button class="btn" data-claim="${i}">รับ +1 แต้มสกิล</button>`:''}</div>`).join('')}
  <h3>ต้นไม้สกิล</h3>${Object.entries(SKN).map(([k,s])=>{const lv=skLv(k),mx=s.cost.length,nx=s.cost[lv];return `<div class="pcase"><b>${s.name}</b> ระดับ ${lv}/${mx}<br><small>${s.desc}</small>${nx!==undefined?`<div><button class="btn ${free>=nx?'':'ghost'}" data-up="${k}" ${free>=nx?'':'disabled'}>อัปเกรด (${nx} แต้ม)</button></div>`:'<div><small>สูงสุดแล้ว ✓</small></div>'}</div>`}).join('')}
  <div class="row"><button class="btn alt" id="skClose">กลับแผนที่</button></div>`;
  body.onclick=e=>{const c=e.target.closest('[data-claim]'),u=e.target.closest('[data-up]');
   if(c){const m=q.m[+c.dataset.claim];if(m&&m.p>=m.n&&!m.c){m.c=1;SAVE.dqPts=(SAVE.dqPts||0)+1;if(q.m.every(x=>x.c))SAVE.dqPts++,toast('ครบทั้ง 3 ภารกิจ! โบนัสอีก +1 แต้ม');save();sfx.win();gaEvent('daily_claim',{t:m.t});render()}}
   else if(u){const k=u.dataset.up,s=SKN[k],nx=s.cost[skLv(k)];if(nx!==undefined&&freePts()>=nx){SAVE.sk[k]=skLv(k)+1;save();sfx.ok();gaEvent('skill_up',{k,lv:SAVE.sk[k]});render()}}};
  $('#skClose').onclick=openMap};
 render();showOv('#skills')}
$('#mapSkills').onclick=skillsOpen;
let curNode=0;
function completeNode(){SAVE.prog=Math.max(SAVE.prog,curNode+1);save()}

/* ---------- lessons ---------- */
const teacherSvg=c=>`<svg viewBox="0 0 58 58"><circle cx="29" cy="29" r="28" fill="${c}" opacity=".2"/><circle cx="29" cy="25" r="11" fill="#ffd9bf"/><path d="M17 22c2-10 22-10 24 0-4-4-20-4-24 0z" fill="#e6e6e6"/><circle cx="25" cy="25" r="1.6" fill="#333"/><circle cx="33" cy="25" r="1.6" fill="#333"/><path d="M25 30q4 3 8 0" stroke="#333" stroke-width="1.5" fill="none"/><path d="M12 54c2-10 9-15 17-15s15 5 17 15" fill="${c}"/></svg>`;
function startLesson(i){const L=LESSONS[i];state='lesson';setMusic('calm');let qi=0,wrongs=0;
 const body=$('#lessonBody');
 const intro=()=>{body.innerHTML=`<p class="kick">ห้องเรียนหมู่เกาะสมุนไพร</p><h2>${L.t}</h2><div class="teacher">${L.skill==='guard'?PORT.kaew:teacherSvg(L.col)}<div><b style="font-family:Mitr;font-weight:500">${L.teacher}</b><p>วันนี้ครูจะสอนเรื่องสำคัญ ตั้งใจฟังนะอัญชัน แล้วตอบคำถามให้ถูกเพื่อรับสกิลใหม่</p></div></div><ul class="pts">${L.pts.map(p=>`<li>${p}</li>`).join('')}</ul><div class="row"><button class="btn" id="lGo">พร้อมตอบคำถามแล้ว</button></div>`;$('#lGo').onclick=()=>{sfx.ui();ask()}};
 const ask=()=>{const Q=L.quiz[qi];body.innerHTML=`<p class="kick">คำถามที่ ${qi+1} จาก ${L.quiz.length}</p><h2>${Q.q}</h2><div class="opts">${Q.o.map((o,k)=>`<button class="opt" data-k="${k}">${o}</button>`).join('')}</div><div id="lWhy"></div>`;
  body.querySelector('.opts').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||body.dataset.lock)return;const k=+b.dataset.k;
   if(k===Q.a){b.classList.add('right');sfx.ok();body.dataset.lock=1;$('#lWhy').innerHTML=`<p class="why">ถูกต้อง! ${Q.why}</p><div class="row"><button class="btn" id="lNext">${qi<L.quiz.length-1?'ข้อต่อไป':'รับสกิล'}</button></div>`;$('#lNext').onclick=()=>{body.dataset.lock='';qi++;qi<L.quiz.length?ask():reward()}}
   else{b.classList.add('wrong');wrongs++;sfx.wrong();$('#lWhy').innerHTML=`<p class="why">ยังไม่ถูก ลองอีกครั้งนะ คำใบ้: ย้อนนึกถึงสิ่งที่ครูสอน</p>`}}};
 const reward=()=>{gaEvent('lesson_complete',{lesson:L.t,wrong:wrongs});const sk=SKILLS[L.skill];if(!SAVE.skills.includes(L.skill))SAVE.skills.push(L.skill);completeNode();sfx.win();
  body.innerHTML=`<div class="skillnew"><p class="kick">ปลดล็อกสกิลใหม่</p><div class="orb" style="background:${sk.bg}">${sk.name}</div><h2>${sk.name}</h2><p style="margin-top:6px">${sk.desc}</p><p class="note">ตอบผิดระหว่างเรียน ${wrongs} ครั้ง</p><div class="row"><button class="btn" id="lDone">กลับแผนที่</button></div></div>`;$('#lDone').onclick=openMap};
 intro();showOv('#lesson')}

/* ---------- chapters / levels ---------- */
let state='title',hearts=3,maxHearts=3,score=0,tLeft=TIME,inv=0,vy=0,combo=0,lastDew=-9,stomps=0,dewN=0,kills=0,gtime=0,ch=0,li=0,have={},wrongN=0,brewT=0,ready=false,levelStartScore=0,cdShot=0,cdPress=0,cdGuard=0,guardT=0,healT=0;
const vel=new THREE.Vector3(),kb=new THREE.Vector3();
const C=()=>CH[ch],Q=()=>CH[ch].levels[li];
function hudShow(on){$('#hud').style.display=on?'flex':'none';$('#map').style.display=on?'block':'none';$('#quest').style.display=on?'block':'none';if(!on)$('#boss').style.display='none';$('#tag').style.display='none'}
function startChapter(i){ch=i;li=0;score=0;stomps=0;dewN=0;wrongN=0;kills=0;buildWorld(C().theme);playStory(C().id+'_in',showIntro)}
function showIntro(){const q=Q();if(q.boss&&STORY[C().id+'_boss']&&!stSeen(C().id+'_boss')){playStory(C().id+'_boss',showIntroCard);return}showIntroCard()}
function showIntroCard(){const q=Q();state='intro';hudShow(false);document.body.classList.remove('playing');setMusic(q.boss?'boss':'calm');
 $('#iNo').textContent=`บทที่ ${ch+1} ${C().name} · ${q.boss?'ด่านบอส':`ด่าน ${li+1} จาก ${C().levels.length}`}${q.riddle?' · ด่านปริศนา':''}`;$('#iT').textContent=q.t;$('#iWho').textContent=q.who;$('#iSym').textContent=q.sym;
 if(q.boss){$('#iNeedH').textContent='วิธีพิชิต';$('#iNeed').innerHTML=`<p>${q.how}</p>`}
 else if(q.riddle){$('#iNeedH').textContent='ปริศนาตำรับ (หมอกบังชื่อสมุนไพร อ่านลักษณะแล้วหาให้ถูกต้น)';$('#iNeed').innerHTML=Object.entries(q.need).map(([k,n])=>`<div class="chip riddle"><i style="background:#9aa3b8"></i><span><b>? × ${n}</b> ${q.clue[k]}</span></div>`).join('')}
 else{$('#iNeedH').textContent='ตำรับที่ต้องหา';$('#iNeed').innerHTML=Object.entries(q.need).map(([k,n])=>`<div class="chip"><i style="background:${HERBS[k].col}"></i><span>${HERBS[k].name} ${n} ต้น</span></div>`).join('')}
 $('#iFoe').innerHTML=`<i style="background:${q.foe[1]}"></i><span>ระวัง <b>${q.foe[0]}</b> ${q.boss?'บอสใหญ่ประจำบทนี้':'ออกอาละวาดอยู่ในด่านนี้'}${(q.spit||0)+DF().spit>0&&!q.boss?' บางตัวพ่นพิษจากระยะไกล':''}</span>`;
 const sk=SAVE.skills.map(s=>`${SKILLS[s].name} (${SKILLS[s].key})`).join(' · ');
 $('#iNote').textContent=(q.boss?'':`เก็บผิดต้นจะเสียเวลา ${wrongSec()} วินาที${DF().wrongHeart?' และเสียพลังใจ 1 ดวง':''} เก็บครบแล้วกลับไปปรุงยาที่หม้อยาในศาลา `)+(sk?`สกิลที่มี: ${sk} กระโดดเหยียบศัตรูก็ได้`:'ยังไม่มีสกิลโจมตี ใช้การกระโดดเหยียบศัตรูแทน')+` · ความยาก${DF().name}`;
 $('#iGo').textContent=q.boss?'เข้าสู่การต่อสู้':'ออกเดินทาง';showOv('#intro');setTimeout(()=>$('#iGo').focus(),50)}
const wrongSec=()=>DF().wrong+(C().id==='mountain'||C().id==='city'?4:0);
$('#iGo').onclick=()=>{if(!SAVE.wp){SAVE.wp=1;save();showWeapon(()=>$('#iGo').onclick());return}gaEvent('level_start',{chapter:C().id,level:li+1,boss:!!Q().boss,difficulty:diff});hideAll();setupLevel();state='play';document.body.classList.add('playing');hudShow(true);setMusic(Q().boss?'boss':C().music||'field');
 if(Q().boss){sfx.roar();sting('boss');toast(`${Q().foe[0]} ปรากฏตัวแล้ว!`,true)}else toast(Q().riddle?'อ่านปริศนาที่มุมซ้ายบน แล้วหาสมุนไพรให้ตรงลักษณะ':'มองหาลำแสงสมุนไพร เดินเข้าไปเพื่อเก็บ')};
function clearShots(){shots.forEach(s=>scene.remove(s.m));shots.length=0;drops.forEach(s=>scene.remove(s.m));drops.length=0;waves.forEach(w=>scene.remove(w.m));waves.length=0;quakes.forEach(w=>scene.remove(w.m));quakes.length=0}
function setupLevel(){const q=Q();clearPicks();clearFoes();clearShots();if(boss){scene.remove(boss.g);boss=null}
 have={};HK.forEach(k=>have[k]=0);ready=false;potBeam.visible=false;jumpReq=shotReq=pressReq=guardReq=elemReq=false;shield.visible=false;mana=Math.max(mana,35);comboN=0;comboT=0;$('#combo').style.opacity=0;if(!elemOK(elem))elem='none';setElem(elem,true);
 maxHearts=(q.boss?5:3)+DF().hp+skLv('heart');hearts=maxHearts;tLeft=Math.round((q.boss?180:(C().time||TIME))*DF().time);inv=0;vy=0;combo=0;cdShot=0;cdPress=0;cdGuard=0;guardT=0;healT=0;P.position.set(0,0,8);P.rotation.y=0;vel.set(0,0,0);kb.set(0,0,0);camYaw=0;camPitch=.5;
 if(q.boss){for(let i=0;i<3;i++){const [x,z]=freeSpot(2.4,12);spawnPick(q.heal||'fa',x,z)}boss=makeBoss(q);boss.g.position.set(0,0,-24);P.position.set(0,0,20);$('#bossName').textContent=q.foe[0];$('#boss').style.display='block';updBoss()}
 else{const list=[];HK.forEach(k=>{const n=q.need[k]?q.need[k]+1:q.riddle?2:1;for(let i=0;i<n;i++)list.push(k)});
  if(!q.riddle&&Object.keys(q.need).length===1)HK.filter(k=>!q.need[k]).sort(()=>Math.random()-.5).slice(0,3).forEach(k=>list.push(k));
  list.sort(()=>Math.random()-.5).forEach(k=>{const [x,z]=freeSpot(2.4);spawnPick(k,x,z)});
  const n=Math.round((3+li+ch*1.5)*DF().foeN),sp=Math.min(.6,(q.spit||0)+DF().spit);for(let i=0;i<n;i++){const f=spawnFoe(q.foe[1],1,2+(ch>=2?1:0));if(i<Math.round(n*sp))makeSpitter(f)}}
 dews.forEach((d,i)=>{if(i<(q.boss?10:30))placeDew(d);else d.m.visible=false});
 levelStartScore=score;updQuest();updHud()}
function addBar(f){const bg=new THREE.Sprite(new THREE.SpriteMaterial({color:'#1a1020',opacity:.75,transparent:true,depthTest:false}));bg.scale.set(1.7,.2,1);bg.position.y=2.1;bg.renderOrder=5;const fg=new THREE.Sprite(new THREE.SpriteMaterial({color:'#7be07a',depthTest:false}));fg.scale.set(1.6,.13,1);fg.position.y=2.1;fg.renderOrder=6;f.g.add(bg,fg);f.bar=fg;f.bg=bg;bg.visible=fg.visible=false}
function spawnFoe(col,sz,hp){const f=makeFoe(col,sz);f.hp=f.max=hp;addBar(f);let x,z;do{[x,z]=freeSpot(1,10)}while(Math.hypot(x-P.position.x,z-P.position.z)<12);f.g.position.set(x,0,z);f.tx=x;f.tz=z;foes.push(f);return f}
function makeSpitter(f){f.spit=true;f.spitT=rnd(1.5,3);const tube=mesh(new THREE.CylinderGeometry(.12,.2,.45,10),S('#5a2a6a'),0,-.05,.8,false);tube.rotation.x=Math.PI/2;f.inner.add(tube);
 const ring=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:dotTex,color:'#ff5da0',opacity:.5},ADD)));ring.scale.setScalar(2.6);f.g.add(ring);f.glow=ring}
const heartSvg=on=>`<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z" fill="${on?'#ff6b9a':'rgba(255,255,255,.25)'}"/></svg>`;
let lastHud='';
function updHud(){const s=Math.max(0,Math.ceil(tLeft)),k=[hearts,maxHearts,score,s,ch,li].join('|');if(k===lastHud)return;lastHud=k;
 $('#hearts').innerHTML=Array.from({length:maxHearts},(_,i)=>heartSvg(i<hearts)).join('');$('#lv').textContent=Q().boss?'บอส':`ด่าน ${ch+1}-${li+1}`;$('#sc').textContent=score+' แต้ม';$('#time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('#time').classList.toggle('low',s<=20)}
function updQuest(){const q=Q();$('#qT').textContent=q.t;
 if(q.boss){const hk=q.heal||'fa';$('#qS').textContent=q.hint||'';$('#qList').innerHTML=`<div class="chip"><i style="background:${HERBS[hk].col}"></i><span>เก็บ${HERBS[hk].name} ฟื้นพลังใจ 1 ดวง</span></div>`;$('#qGo').textContent='';return}
 $('#qS').textContent=q.riddle?`${q.who}: ${q.sym}`:`${q.who}: ${q.sym}`;
 $('#qList').innerHTML=Object.entries(q.need).map(([k,n])=>q.riddle&&have[k]===0?`<div class="chip riddle"><i style="background:#9aa3b8"></i><span>? 0/${n} · ${q.clue[k]}</span></div>`:`<div class="chip ${have[k]>=n?'ok':''}"><i style="background:${HERBS[k].col}"></i><span>${HERBS[k].name} ${Math.min(have[k],n)}/${n}</span></div>`).join('');
 $('#qGo').textContent=ready?'ครบแล้ว! กลับไปปรุงยาที่ศาลา':''}
function updBoss(){if(boss)$('#bossHp').style.width=Math.max(0,boss.hp/boss.max*100)+'%'}
/* ---------- สมุดภาพสมุนไพร (Herbarium) + ถ้วยรางวัล ---------- */
const MASTER=5;
const hcount=k=>SAVE.hc[k]||0;
const starsOf=k=>!seen.has(k)?0:hcount(k)>=MASTER?3:hcount(k)>=3?2:1;
const whereFound=k=>CH.filter(c=>c.levels.some(q=>(q.need&&q.need[k])||q.heal===k)).map(c=>c.name);
const cupSvg=(c1,c2)=>`<svg viewBox="0 0 80 80"><path d="M22 12h36v14c0 12-8 22-18 22S22 38 22 26z" fill="${c1}" stroke="${c2}" stroke-width="2.5"/><path d="M22 18H12c0 10 6 16 12 16M58 18h10c0 10-6 16-12 16" fill="none" stroke="${c2}" stroke-width="3.5"/><path d="M36 48h8v10h-8z" fill="${c2}"/><rect x="24" y="58" width="32" height="10" rx="3" fill="${c1}" stroke="${c2}" stroke-width="2.5"/><path d="M40 18l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill="#fff8d8"/></svg>`;
const TROPHY={all:{name:'นักสำรวจแห่งหมู่เกาะ',desc:`ค้นพบสมุนไพรครบทั้ง ${HK.length} ชนิด สมุดภาพของอัญชันสมบูรณ์แล้ว!`,c:['#f0c27a','#9a5a1a'],ok:()=>HK.every(k=>seen.has(k))},
 brew:{name:'เภสัชกรน้อยฝีมือเยี่ยม',desc:'ปรุงยาผสมเองสำเร็จครบทุกเคสในห้องปรุงยา และรู้ว่าเมื่อไรควรส่งต่อให้แพทย์',c:['#c9a8ff','#5b3fa8'],ok:()=>typeof BREW!=='undefined'&&BREW.every(c=>SAVE.brew.includes(c.id))},
 master:{name:'ปรมาจารย์สมุนไพร',desc:`เก็บสมุนไพรทุกชนิดอย่างน้อยชนิดละ ${MASTER} ครั้ง ได้สามดาวครบทุกหน้า`,c:['#ffe27a','#b8730f'],ok:()=>HK.every(k=>hcount(k)>=MASTER)}};
function collectHerb(k){SAVE.hc[k]=hcount(k)+1;save();if(hcount(k)===MASTER)toast(`${HERBS[k].name} ได้สามดาวในสมุดภาพแล้ว!`);checkTrophy()}
function checkTrophy(){Object.entries(TROPHY).forEach(([id,t])=>{if(!SAVE.tro.includes(id)&&t.ok()){SAVE.tro.push(id);SAVE.troNew.push(id);save();gaEvent('trophy',{trophy:id});sfx.win();toast(`🏆 ได้รับถ้วยรางวัล ${t.name}!`);if(state==='play')burst(P.position.clone().setY(2),'#ffe27a',80,8)}})}
function showTrophy(next){const id=SAVE.troNew.shift();save();if(!id){next&&next();return}const t=TROPHY[id];$('#troIcon').innerHTML=cupSvg(...t.c);$('#troName').textContent=t.name;$('#troDesc').textContent=t.desc;sfx.win();showOv('#trophy');$('#troGo').onclick=()=>{sfx.ui();showTrophy(next)}}
function showCard(k){const h=HERBS[k],st=starsOf(k);$('#cIcon').innerHTML=HERB_ART[k];$('#cName').textContent=h.name;$('#cSci').textContent=h.sci;
 $('#cCnt').textContent=`${'★'.repeat(st)}${'☆'.repeat(3-st)} · เก็บแล้ว ${hcount(k)} ครั้ง${st<3?` (อีก ${Math.max(0,(st<2?3:MASTER)-hcount(k))} ครั้งได้ดาวเพิ่ม)`:''}`;
 $('#cPart').textContent=h.part;$('#cUse').textContent=h.use;$('#cWarn').textContent=h.warn;$('#cFact').textContent='รู้ไหม? '+h.fact;gaEvent('herb_card',{herb:k});showOv('#card')}
$('#cGo').onclick=()=>openBook(bookFrom);
let bookFrom='map';
function openBook(from){if(typeof from!=='string')from=state==='play'?'play':state==='end'?'end':'map';bookFrom=from;if(state==='play')state='book';gaEvent('herbarium_open',{found:seen.size});
 $('#grid').innerHTML=HK.map(k=>{const h=HERBS[k],st=starsOf(k);if(!seen.has(k)){const w=whereFound(k);return `<div class="slot no">${HERB_ART[k]}<span>ยังไม่พบ</span><small>${w.length?'เบาะแส: '+w[0]:'ปริศนา'}</small></div>`}
  return `<button class="slot" data-k="${k}">${HERB_ART[k]}<span>${h.name}</span><span class="stars3">${'★'.repeat(st)}<span class="o">${'★'.repeat(3-st)}</span></span><small>เก็บ ${hcount(k)} ครั้ง</small></button>`}).join('');
 const tot=HK.reduce((a,k)=>a+starsOf(k),0);
 $('#bookSub').textContent=`พบแล้ว ${seen.size}/${HK.length} ชนิด · ดาวสะสม ${tot}/${HK.length*3} · แตะภาพเพื่ออ่านการ์ดความรู้`;$('#bookBar').style.width=tot/(HK.length*3)*100+'%';
 $('#trophies').innerHTML=Object.entries(TROPHY).map(([id,t])=>`<div class="tro ${SAVE.tro.includes(id)?'on':'off'}" title="${t.desc}">${cupSvg(...t.c)}${t.name}</div>`).join('');
 $('#bookClose').textContent=from==='play'?'กลับไปเล่น':'ปิด';showOv('#book')}
$('#grid').onclick=e=>{const b=e.target.closest('[data-k]');if(b)showCard(b.dataset.k)};
$('#bookBtn').onclick=()=>{if(state==='play')openBook('play')};
$('#bookClose').onclick=()=>{if(bookFrom==='play'){hideAll();state='play'}else if(bookFrom==='end')showOv('#end');else openMap()};
function markSeen(k){if(!seen.has(k)){seen.add(k);SAVE.seen=[...seen];save();return true}return false}

function showPotion(){const q=Q();dqAdd('level');gaEvent(q.boss?'boss_defeated':'level_complete',{chapter:C().id,level:li+1,score});state='potion';document.body.classList.remove('playing');hudShow(false);setMusic('calm');
 $('#pIcon').innerHTML=q.boss?swordIcon:bottleIcon(q.pc);$('#pNo').textContent=q.boss?'ชนะบอสแล้ว':`ปรุงสำเร็จ ด่าน ${ch+1}-${li+1}`;$('#pT').textContent=q.potion;
 $('#pFor').textContent=q.boss?q.win:`${q.who} อาการดีขึ้นแล้ว ขอบคุณอัญชันมาก`;
 $('#pRecH').style.display=q.boss?'none':'';
 $('#pRec').innerHTML=q.boss?'':Object.keys(q.need).map(k=>{const h=HERBS[k];return `<div class="ing"><svg viewBox="0 0 80 80">${leafIcon(h.col)}</svg><div><b>${h.name}</b><p>${h.use}</p><p class="wn">ข้อควรระวัง: ${h.warn}</p></div></div>`}).join('');
 $('#pTip').textContent=(q.boss?'ความรู้คู่ชัยชนะ: ':'เคล็ดลับนักปรุงยา: ')+q.tip;$('#pGo').textContent=li<C().levels.length-1?'ไปด่านต่อไป':'สรุปผลบทนี้';showOv('#potion');setTimeout(()=>$('#pGo').focus(),50)}
$('#pGo').onclick=()=>{if(li<C().levels.length-1){li++;showIntro()}else if(Q().quiz)bossQuiz();else end(true)};
/* ควิซหลังบอส: 3 ข้อ ตอบถูกตั้งแต่ครั้งแรกได้โบนัสคะแนนข้อละ 50 */
function bossQuiz(){const qz=Q().quiz.map(x=>{const idx=x.o.map((_,i)=>i).sort(()=>Math.random()-.5);return{q:x.q,why:x.why,o:idx.map(i=>x.o[i]),a:idx.indexOf(x.a)}});
 let qi=0,first=0,missed=false;const body=$('#lessonBody');
 const ask=()=>{const z=qz[qi];missed=false;body.dataset.lock='';body.innerHTML=`<p class="kick">ควิซหลังศึกบอส · ข้อ ${qi+1} จาก ${qz.length}</p><h2>${z.q}</h2><div class="opts">${z.o.map((o,k)=>`<button class="opt" data-k="${k}">${o}</button>`).join('')}</div><div id="lWhy"></div>`;
  body.querySelector('.opts').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||body.dataset.lock)return;
   if(+b.dataset.k===z.a){b.classList.add('right');sfx.ok();body.dataset.lock=1;if(!missed)first++;$('#lWhy').innerHTML=`<p class="why">ถูกต้อง! ${z.why}</p><div class="row"><button class="btn" id="lNext">${qi<qz.length-1?'ข้อต่อไป':'ดูผลควิซ'}</button></div>`;$('#lNext').onclick=()=>{qi++;qi<qz.length?ask():done()}}
   else{b.classList.add('wrong');missed=true;sfx.wrong();$('#lWhy').innerHTML=`<p class="why">ยังไม่ถูก ลองอีกครั้งนะ</p>`}}};
 const done=()=>{dqAdd('quiz');const bonus=first*50;score+=bonus;gaEvent('boss_quiz',{chapter:C().id,first});sfx.win();
  body.dataset.lock='';body.innerHTML=`<p class="kick">ผลควิซหลังศึกบอส</p><h2>ตอบถูกตั้งแต่ครั้งแรก ${first} จาก ${qz.length} ข้อ</h2><p style="margin-top:8px">${first===qz.length?'เยี่ยมมาก! ความรู้แน่นปึ้ก':'ไม่เป็นไร ทบทวนจากสมุดสมุนไพรได้เสมอ'}</p><p class="note">โบนัสคะแนน +${bonus}</p><div class="row"><button class="btn" id="lDone">สรุปผลบทนี้</button></div>`;$('#lDone').onclick=()=>end(true)};
 ask();showOv('#lesson')}
const starSvg=on=>`<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${on?'#e8a317':'#e3d6ec'}"/></svg>`;
function end(win){gaEvent(win?'chapter_complete':'level_fail',{chapter:C().id,level:li+1,score,difficulty:diff});state='end';document.body.classList.remove('playing');hudShow(false);clearShots();
 if(win){completeNode();SAVE.best[C().id]=Math.max(SAVE.best[C().id]||0,score);if(!SAVE.pages.includes(C().id))SAVE.pages.push(C().id);save();
  const k=C().id+'_out';if(STORY[k]&&!stSeen(k)){playStory(k,()=>endScreen(true));return}}
 endScreen(win)}
function endScreen(win){state='end';
 const st=win?1+(wrongN<=2)+(kills>=8):0;
 $('#eTitle').textContent=win?`ผ่านบทที่ ${ch+1} ${C().name} แล้ว!`:(hearts<=0?'อัญชันหมดแรง ต้องถอยกลับไปตั้งหลัก':'หมดเวลาเสียแล้ว');
 $('#eStars').innerHTML=win?[0,1,2].map(i=>starSvg(i<st)).join(''):'';$('#eScore').textContent=score+' แต้ม';
 $('#eStat').innerHTML=`<span>ปราบศัตรู ${kills}</span><span>น้ำค้าง ${dewN}</span><span>เก็บผิด ${wrongN}</span>`;
 $('#again').style.display=win?'none':'';(win?sfx.win:sfx.lose)();setMusic(win?'calm':null);showOv('#end')}
$('#again').onclick=()=>{score=levelStartScore;showIntro()};
$('#toMap').onclick=openMap;

/* ---------- combat ---------- */
function nearestTarget(){let best=null,bd=20;foes.forEach(f=>{if(!f.alive)return;const d=f.g.position.distanceTo(P.position);if(d<bd){bd=d;best=f}});if(boss&&boss.alive){const d=boss.g.position.distanceTo(P.position)-2.5;if(d<bd+4)best=boss}return best}
/* อาวุธวิเศษ: ไม้เท้าดอกอัญชัน + พลังสมุนไพร (ธาตุ) */
const ELEM={none:{name:'พลังดอกอัญชัน',col:'#c9ff9a',cost:0,desc:'พลังพื้นฐานของไม้เท้า ไม่ใช้แถบพลังสมุนไพร'},
 fa:{herb:'fa',name:'ขมทะลวง',col:'#6fe07a',cost:6,desc:'รสขมของฟ้าทะลายโจร ลูกยาพุ่งทะลุศัตรูได้หลายตัว แรงเป็นพิเศษ'},
 khing:{herb:'khing',name:'เพลิงขิง',col:'#ff8a3c',cost:8,desc:'รสเผ็ดร้อนของขิง ติดไฟเผาศัตรูต่อเนื่อง'},
 aloe:{herb:'aloe',name:'วุ้นเยือกเย็น',col:'#8fe6ff',cost:7,desc:'ความเย็นของวุ้นว่านหางจระเข้ ทำให้ศัตรูเคลื่อนที่ช้าลง'},
 takrai:{herb:'takrai',name:'ลมตะไคร้',col:'#e6f07a',cost:9,desc:'กลิ่นหอมฉุนของตะไคร้ ยิงลูกยากระจายสามทาง และผลักศัตรูกระเด็น'}};
const EK=Object.keys(ELEM);let elem='none',mana=30,comboN=0,comboT=0,hitStop=0;
const elemOK=k=>k==='none'||seen.has(ELEM[k].herb);
const shotMats={};EK.forEach(k=>shotMats[k]=new THREE.MeshBasicMaterial({color:new THREE.Color(ELEM[k].col).lerp(new THREE.Color('#fff'),.35)}));
function setElem(k,quiet){if(!ELEM[k])return;if(!elemOK(k)){if(!quiet)toast(`ต้องค้นพบ${HERBS[ELEM[k].herb].name}ก่อน จึงจะใส่พลังนี้ได้`,true);return}elem=k;RIG.orb.material.color.set(ELEM[k].col);updElem();if(!quiet){sfx.ui();toast(`ใส่พลัง${ELEM[k].name}: ${ELEM[k].desc}`)}}
function cycleElem(){const ok=EK.filter(elemOK);setElem(ok[(ok.indexOf(elem)+1)%ok.length])}
function addMana(n){mana=Math.min(100,mana+n);updElem()}
function updElem(){const e=ELEM[elem];$('#elemDot').style.background=e.col;$('#elemName').textContent=e.name;$('#manaBar').style.width=mana+'%';$('#elemPill').classList.toggle('low',mana<e.cost);$('#skShot').style.setProperty('--ec',e.col)}
function addCombo(){comboN=comboT>0?comboN+1:1;comboT=2;if(comboN>=2){const c=$('#combo');c.textContent=`คอมโบ ×${comboN}`;c.classList.remove('bump');c.offsetWidth;c.classList.add('bump');c.style.opacity=1}if(comboN%5===0){score+=comboN*10;addMana(10);pop(P.position.clone().setY(3),`คอมโบ ${comboN}! +${comboN*10}`,'#ffe27a')}}
function attack(){const t=nearestTarget();const e=ELEM[elem],useE=elem!=='none'&&mana>=e.cost,ek=useE?elem:'none';
 const dd=t?t.g.position.distanceTo(P.position)-(t.boss?2.6:0):99;
 if(t&&dd<2.9){/* ฟาดไม้เท้าระยะใกล้ */const dir=t.g.position.clone().sub(P.position).setY(0).normalize();P.rotation.y=Math.atan2(dir.x,dir.z);RIG.arms[1].rotation.x=-2.6;
  const arc=new THREE.Mesh(new THREE.RingGeometry(1.4,2.5,24,1,-.9,1.8),new THREE.MeshBasicMaterial(Object.assign({color:ELEM[ek].col,opacity:.85,side:THREE.DoubleSide},ADD)));arc.rotation.x=-Math.PI/2;arc.rotation.z=-P.rotation.y+Math.PI/2;arc.position.set(P.position.x,P.position.y+1,P.position.z);scene.add(arc);waves.push({m:arc,t:0,arc:true});
  tone(260,.12,'sawtooth',.04,0,900);if(useE)mana-=e.cost*.5;
  const hitL=[...foes.filter(f=>f.alive&&f.g.position.distanceTo(P.position)<3.2),...(boss&&boss.alive&&dd<2.9?[boss]:[])];hitL.forEach(f=>hurtFoe(f,2,P.position,ek));if(hitL.length){hitStop=.06;shake=Math.max(shake,.12)}updElem();return .32}
 if(!SAVE.skills.includes('shot')){RIG.arms[1].rotation.x=-2.2;tone(300,.1,'triangle',.03);return .4}
 if(useE)mana-=e.cost;updElem();
 const base=t?t.g.position.clone().setY(t.boss?2.6:.9).sub(P.position.clone().setY(P.position.y+1.3)).normalize():new THREE.Vector3(Math.sin(P.rotation.y),0,Math.cos(P.rotation.y));if(t)P.rotation.y=Math.atan2(base.x,base.z);
 const angs=ek==='takrai'?[-.28,0,.28]:[0];
 angs.forEach(a=>{const v=base.clone().applyAxisAngle(new THREE.Vector3(0,1,0),a),m=fx(shotGeo,shotMats[ek],ELEM[ek].col,ek==='none'?1.6:2.3);m.position.set(P.position.x,P.position.y+1.3,P.position.z);if(ek!=='none')m.scale.setScalar(1.3);shots.push({m,v:v.multiplyScalar(24),life:1.1,ek,hitSet:new Set()})});
 sfx.shot();if(ek!=='none')tone(ek==='khing'?180:ek==='aloe'?1400:ek==='takrai'?700:500,.25,ek==='khing'?'sawtooth':'sine',.05,0,ek==='aloe'?2200:undefined);RIG.arms[1].rotation.x=-1.6;return SKILLS.shot.cd*(1-.1*skLv('haste'))}
const ECOL={khing:'#ff8a3c',aloe:'#8fe6ff'};
function applyElem(f,ek){if(!f.alive)return;if(ek==='khing'){f.burn=3;f.burnT=.6}else if(ek==='aloe'){f.slow=3.5}}
function statusTick(f,dt){if(f.burn>0){f.burn-=dt;f.burnT-=dt;if(Math.random()<dt*12)burst(f.g.position.clone().setY(1.2*f.sz),'#ff9a3c',2,2);if(f.burnT<=0){f.burnT=.6;hurtFoe(f,f.boss?1:.7,null,null,true)}}
 if(f.slow>0){f.slow-=dt;f.mat.emissive.set(f.flash>0?'#ffffff':'#1a4a5a');if(f.slow<=0)f.mat.emissive.setScalar(0)}
 if(f.bar){const r=Math.max(0,f.hp/f.max);f.bar.visible=f.bg.visible=r<1&&f.alive;f.bar.scale.x=Math.max(.001,1.6*r);f.bar.center.x=.5/(r||1)*1;f.bar.material.color.set(r>.5?'#7be07a':r>.25?'#ffcf3a':'#ff5d6c')}}
function hurtFoe(f,dmg,from,ek,dot){if(!f.alive)return;if(!dot)dmg*=1+.15*skLv('power');if(ek==='fa'&&!f.boss)dmg*=1.5;f.hp-=dmg;f.flash=.15;if(!dot){sfx.hit();addCombo();if(ek&&ek!=='none')applyElem(f,ek)}
 pop(f.g.position.clone().setY(2.2*f.sz+.3),(dot?'':'-')+Math.round(dmg*10)/10,dot?'#ffb070':ek&&ek!=='none'?ELEM[ek].col:'#ffffff');if(from){const d=f.g.position.clone().sub(from).setY(0).normalize();if(!f.boss)f.g.position.addScaledVector(d,1.2)}
 if(f.boss)updBoss();
 if(f.hp<=0){f.alive=false;scene.remove(f.g);kills++;dqAdd('kill');addMana(12);score+=f.boss?1000:40;sfx.pop();burst(f.g.position.clone().setY(1*f.sz),f.boss?'#e8ffa0':'#ffffff',f.boss?120:26,f.boss?10:5);pop(f.g.position.clone().setY(2*f.sz),f.boss?'+1000 พิชิตจอมมาร!':'+40','#fff3b0');
  if(f.boss){boss=null;$('#boss').style.display='none';foes.forEach(o=>{if(o.alive){o.alive=false;scene.remove(o.g);burst(o.g.position.clone().setY(1),'#fff',12)}});state='brew';brewT=2.2;sfx.win()}}}
function doPress(){const ring=new THREE.Mesh(new THREE.RingGeometry(.8,1.3,48),new THREE.MeshBasicMaterial(Object.assign({color:'#ffb347',opacity:.9,side:THREE.DoubleSide},ADD)));ring.rotation.x=-Math.PI/2;ring.position.set(P.position.x,.2,P.position.z);scene.add(ring);waves.push({m:ring,t:0});
 burst(P.position.clone().setY(.8),'#ffcf6b',40,7);sfx.press();shake=.25;
 foes.forEach(f=>{if(f.alive&&f.g.position.distanceTo(P.position)<6){hurtFoe(f,3,P.position);if(f.alive)f.stun=1.5}});
 if(boss&&boss.g.position.distanceTo(P.position)<8.5)hurtFoe(boss,4,P.position);
 drops.forEach(d=>{if(d.m.position.distanceTo(P.position)<6)d.life=0})}
function doGuard(){guardT=4+skLv('guard');shield.visible=true;sfx.guard();burst(P.position.clone().setY(1.2),'#9fe8f0',36,5);if(hearts<maxHearts){hearts++;pop(P.position.clone().setY(2.6),'+1 พลังใจ','#ffb3d0')}else pop(P.position.clone().setY(2.6),'ม่านใบบัว!','#bff4ff')}
function hurtPlayer(from){if(guardT>0){if(inv<=0){inv=.5;sfx.hit();pop(P.position.clone().setY(2.4),'ป้องกันได้!','#bff4ff')}return}if(inv>0)return;hearts--;inv=1.6;sfx.hurt();shake=.35;const d=P.position.clone().sub(from).setY(0);const l=d.length()||1;kb.set(d.x/l*16,0,d.z/l*16);vy=6;if(hearts<=0)end(false);else toast('โอ๊ย! ระวังหน่อยอัญชัน',true)}

/* ---------- loop ---------- */
const clock=new THREE.Clock(),camT=new THREE.Vector3(),look=new THREE.Vector3();
let walkPh=0,shake=0;
function collide(p,rad){for(const o of OBST){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),m=o.r+rad;if(d<m&&d>0){p.x=o.x+dx/d*m;p.z=o.z+dz/d*m}}
 const dx=p.x-POND.x,dz=p.z-POND.z,d=Math.hypot(dx,dz),pr=POND.r+rad*.3;if(d<pr){p.x=POND.x+dx/d*pr;p.z=POND.z+dz/d*pr}
 const r=Math.hypot(p.x,p.z);if(r>R-1.5){p.x*=(R-1.5)/r;p.z*=(R-1.5)/r}}
function updFoe(f,dt){f.t+=dt;if(f.flash>0){f.flash-=dt;f.mat.emissive.setScalar(f.flash>0?.9:0)}
 f.inner.rotation.y+=dt*.6;f.inner.position.y=.9+Math.sin(gtime*3+f.t)*.15;
 statusTick(f,dt);if(!f.alive)return;
 if(f.stun>0){f.stun-=dt;return}
 const dx=P.position.x-f.g.position.x,dz=P.position.z-f.g.position.z,d=Math.hypot(dx,dz);let tx,tz,spd;
 const safe=Math.hypot(P.position.x,P.position.z)<=6;
 if(f.spit&&d<15&&!safe){f.spitT-=dt;f.glow.material.opacity=f.spitT<.6?.9:.4;if(f.spitT<=0){f.spitT=rnd(2.2,3.2)/DF().spd;const m=fx(spitGeo,spitMat,'#ff8ac0',1.4);m.position.set(f.g.position.x,1.1,f.g.position.z);const v=new THREE.Vector3(dx,0,dz).normalize().multiplyScalar(9*DF().spd);drops.push({m,v,life:2.6});tone(500,.15,'square',.03,0,250)}}
 if(f.spit&&d<15&&!safe){const away=d<7?-1:d>10?1:0;tx=f.g.position.x+dx*away;tz=f.g.position.z+dz*away;spd=away?3*DF().spd:0;f.h=Math.atan2(dx,dz);f.g.rotation.y=f.h}
 else if(d<11&&inv<=0&&!safe){tx=P.position.x;tz=P.position.z;spd=(4.4+ch*.3+li*.15)*DF().spd}else{if(Math.hypot(f.tx-f.g.position.x,f.tz-f.g.position.z)<1||f.t>6){f.t=0;const a=rnd(0,7),r=rnd(9,42);f.tx=Math.cos(a)*r;f.tz=Math.sin(a)*r}tx=f.tx;tz=f.tz;spd=2.4}
 if(f.slow>0)spd*=.45;
 const ta=Math.atan2(tx-f.g.position.x,tz-f.g.position.z);let da=ta-f.h;da=Math.atan2(Math.sin(da),Math.cos(da));f.h+=da*Math.min(1,dt*4);f.g.rotation.y=f.h;
 f.g.position.x+=Math.sin(f.h)*spd*dt;f.g.position.z+=Math.cos(f.h)*spd*dt;collide(f.g.position,.8);
 if(d<1.4){if(P.position.y>.5&&vy<0){vy=12;stomps++;hurtFoe(f,2,P.position);if(f.alive)f.stun=2;pop(f.g.position.clone().setY(2),'เหยียบ!','#ffe27a')}else if(P.position.y<.6)hurtPlayer(f.g.position)}}
function bossDrop(b,a,spd,geo,life){const m=fx(geo||dropGeo,dropMat,b.dcol,1.8);m.position.set(b.g.position.x,1.6,b.g.position.z);drops.push({m,v:new THREE.Vector3(Math.sin(a),0,Math.cos(a)).multiplyScalar(spd),life:life||4})}
function updBossAI(dt){const b=boss;b.t+=dt;if(b.flash>0){b.flash-=dt;b.mat.emissive.setScalar(b.flash>0?.6:0)}
 if(b.state!=='rise'&&b.state!=='fall')b.inner.position.y=.9+Math.sin(gtime*2)*.25;b.aura.material.opacity=.35+Math.sin(gtime*4)*.15;
 const dx=P.position.x-b.g.position.x,dz=P.position.z-b.g.position.z,d=Math.hypot(dx,dz),ta=Math.atan2(dx,dz),rage=b.hp<b.max*.4,hs=DF().spd*(b.slow>0?.6:1);
 if(b.state==='move'){let da=ta-b.h;da=Math.atan2(Math.sin(da),Math.cos(da));b.h+=da*Math.min(1,dt*2);b.g.rotation.y=b.h;const sp=d>6?(b.pat==='rock'?1.8:2.4)*hs:0;b.g.position.x+=Math.sin(b.h)*sp*dt;b.g.position.z+=Math.cos(b.h)*sp*dt;b.inner.rotation.y=b.pat==='wind'?b.inner.rotation.y+dt*1.5:0;
  b.sprayT-=dt;b.chargeT-=dt;b.slamT-=dt;
  if(b.sprayT<=0){
   if(b.pat==='wind'){b.state='spin';b.st=rage?2.6:2;b.sa=rnd(0,7);b.se=0;sfx.roar()}
   else if(b.pat==='rock'){b.sprayT=rage?2.6:3.6;const n=rage?5:3;for(let i=0;i<n;i++)bossDrop(b,ta+(i-(n-1)/2)*.22,13*hs,rockGeo,3);sfx.roar();b.inner.scale.set(1.1,.9,1.1)}
   else{b.sprayT=rage?2.2:3.2;const n=rage?14:10,off=rnd(0,1);for(let i=0;i<n;i++)bossDrop(b,(i+off)/n*Math.PI*2,(rage?10:8)*hs);sfx.roar();b.inner.scale.set(1.15,.85,1.15)}}
  if(b.pat==='rock'&&b.slamT<=0&&b.state==='move'){b.state='rise';b.st=.75;b.slamT=rage?4.2:6;b.mat.emissive.set('#402010')}
  if(b.chargeT<=0&&b.state==='move'){b.state='wind';b.st=.9;b.chargeT=rage?5.5:8}
  b.sum.forEach((th,i)=>{if(th&&b.hp<b.max*th){b.sum[i]=0;const n=b.pat==='rock'?2:3;for(let k=0;k<n+(diff==='hard'?1:0);k++){const f=spawnFoe(b.pat==='rock'?'#d98a5a':b.pat==='wind'?'#c2a8f0':'#9ad04a',.8,1);f.g.position.set(b.g.position.x+rnd(-4,4),0,b.g.position.z+rnd(-4,4));if(b.pat==='rock'&&k===0)makeSpitter(f)}toast(Q().sumMsg||'บอสเรียกลูกสมุนออกมา!',true)}})}
 else if(b.state==='spin'){b.st-=dt;b.inner.rotation.y+=dt*9;b.se-=dt;if(b.se<=0){b.se=rage?.09:.12;b.sa+=.42;for(let k=0;k<(rage?3:2);k++)bossDrop(b,b.sa+k*Math.PI*2/(rage?3:2),8*hs,null,4.5)}if(b.st<=0){b.state='move';b.sprayT=rage?3:4.2}}
 else if(b.state==='rise'){b.st-=dt;b.inner.position.y+=dt*9;b.inner.rotation.y+=dt*3;if(b.st<=0){b.state='fall';b.st=.22}}
 else if(b.state==='fall'){b.st-=dt;b.inner.position.y=Math.max(.9,b.inner.position.y-dt*40);if(b.st<=0){b.state='move';b.inner.position.y=.9;b.mat.emissive.setScalar(0);shake=.5;sting('boom');
   const ring=new THREE.Mesh(new THREE.RingGeometry(.88,1,64),new THREE.MeshBasicMaterial(Object.assign({color:'#ffb070',opacity:.95,side:THREE.DoubleSide},ADD)));ring.rotation.x=-Math.PI/2;ring.position.set(b.g.position.x,.25,b.g.position.z);scene.add(ring);quakes.push({m:ring,r:2,spd:(rage?15:12)*hs,hit:false});
   if(rage){const r2=ring.clone();r2.material=ring.material.clone();scene.add(r2);quakes.push({m:r2,r:-4,spd:(rage?15:12)*hs,hit:false})}
   burst(b.g.position.clone().setY(.5),'#c9b49a',60,8)}}
 else if(b.state==='wind'){b.st-=dt;b.inner.rotation.y+=dt*14;b.mat.emissive.set('#401010');if(b.st<=0){b.state='charge';b.st=1.1;b.cdir=new THREE.Vector3(dx,0,dz).normalize();b.mat.emissive.setScalar(0)}}
 else if(b.state==='charge'){b.st-=dt;b.g.position.addScaledVector(b.cdir,(b.pat==='rock'?14:17)*hs*dt);b.inner.rotation.x+=dt*10;if(b.st<=0){b.state='move';b.inner.rotation.x=0;shake=.3}}
 b.inner.scale.lerp(new THREE.Vector3(1,1,1),dt*4);
 const p=b.g.position,r=Math.hypot(p.x,p.z);if(r>R-4){p.x*=(R-4)/r;p.z*=(R-4)/r}{const dd=Math.hypot(p.x,p.z);if(dd<7.5){p.x*=7.5/(dd||1);p.z*=7.5/(dd||1)}}
 const by=b.inner.position.y*b.sz-.9*b.sz;
 if(d<2.9&&P.position.y<2.2+by&&by<1.5){if(P.position.y>1.2&&vy<0){vy=13;hurtFoe(b,2,P.position);pop(p.clone().setY(5),'เหยียบ!','#ffe27a')}else hurtPlayer(p)}}
function updQuakes(dt){for(let i=quakes.length-1;i>=0;i--){const q=quakes[i];q.r+=q.spd*dt;if(q.r<=0){q.m.visible=false;continue}q.m.visible=true;q.m.scale.setScalar(q.r);q.m.material.opacity=Math.max(0,.95-q.r/34);
  const d=Math.hypot(P.position.x-q.m.position.x,P.position.z-q.m.position.z);if(!q.hit&&Math.abs(d-q.r)<.9&&P.position.y<.55&&state==='play'){q.hit=true;hurtPlayer(q.m.position)}
  if(q.r>34){scene.remove(q.m);q.m.geometry.dispose();q.m.material.dispose();quakes.splice(i,1)}}}
function tick(){requestAnimationFrame(tick);let dt=Math.min(clock.getDelta(),.05);if(hitStop>0){hitStop-=dt;dt*=.15}gtime+=dt;uT.value=gtime;
 for(let i=0;i<FF;i++){const b=ffBase[i];ffPos[i*3]=b[0]+Math.sin(gtime*.5+b[3])*1.2;ffPos[i*3+1]=b[1]+Math.sin(gtime*.9+b[3]*2)*.5;ffPos[i*3+2]=b[2]+Math.cos(gtime*.4+b[3])*1.2}if(ffGeo)ffGeo.attributes.position.needsUpdate=true;
 picks.forEach(p=>{const s=1+Math.sin(gtime*3+p.seed)*.12;p.ring.scale.set(s,s,s);p.orb.position.y=2.6+Math.sin(gtime*2+p.seed)*.25;p.beam.material.opacity=.12+Math.sin(gtime*2+p.seed)*.05});
 dews.forEach((d,i)=>{if(d.m.visible){d.m.rotation.y+=dt*2;d.m.position.y=1+Math.sin(gtime*2.5+i)*.18}});
 if(potGlow){potGlow.scale.setScalar(ready?4.5+Math.sin(gtime*5)*.8:2.6+Math.sin(gtime*2)*.3);potLiquid.material.color.setHSL(.75+Math.sin(gtime)*.04,.75,.62+Math.sin(gtime*3)*.05);if(ready)potBeam.material.opacity=.18+Math.sin(gtime*4)*.08;if(Math.random()<dt*5)burst(new THREE.Vector3(rnd(-.5,.5),2.8,rnd(-.5,.5)),'#c9a8ff',2,1.2)}
 for(let k=bursts.length-1;k>=0;k--){const b=bursts[k];b.life-=dt;const a=b.pts.geometry.attributes.position;for(let i=0;i<b.vel.length;i++){b.vel[i].y-=9*dt;a.array[i*3]+=b.vel[i].x*dt;a.array[i*3+1]+=b.vel[i].y*dt;a.array[i*3+2]+=b.vel[i].z*dt}a.needsUpdate=true;b.pts.material.opacity=Math.max(0,Math.min(1,b.life));if(b.life<=0){scene.remove(b.pts);b.pts.geometry.dispose();b.pts.material.dispose();bursts.splice(k,1)}}
 for(let k=waves.length-1;k>=0;k--){const w=waves[k];w.t+=dt;const s=w.arc?1+w.t*1.5:1+w.t*14;w.m.scale.set(s,s,s);w.m.material.opacity=Math.max(0,.9-w.t*2.2);if(w.t>.45){scene.remove(w.m);w.m.geometry.dispose();w.m.material.dispose();waves.splice(k,1)}}
 if(state==='brew'){brewT-=dt;if(Math.random()<dt*30)burst(new THREE.Vector3(boss===null&&Q().boss?P.position.x:0,2.9,Q().boss?P.position.z:0),['#c9a8ff','#ffe27a','#9ff0c0'][Math.floor(rnd(0,3))],6,4);if(brewT<=0)showPotion()}
 if(state==='play'){
  tLeft-=dt;if(tLeft<=0){tLeft=0;end(false)}
  cdShot=Math.max(0,cdShot-dt);cdPress=Math.max(0,cdPress-dt);cdGuard=Math.max(0,cdGuard-dt);
  if(guardT>0){guardT-=dt;shield.position.set(P.position.x,P.position.y+1.2,P.position.z);shield.scale.setScalar(1+Math.sin(gtime*8)*.04);shield.material.opacity=guardT<1?.28*(Math.floor(gtime*10)%2):.28;if(guardT<=0)shield.visible=false}
  const hasShot=SAVE.skills.includes('shot'),hasPress=SAVE.skills.includes('press'),hasGuard=SAVE.skills.includes('guard');
  $('#skShot').style.display='';$('#skShot .lb2').textContent=hasShot?'โจมตี':'ฟาด';$('#skPress').style.display=hasPress?'':'none';$('#skGuard').style.display=hasGuard?'':'none';
  $('#skShot .cd').style.setProperty('--p',Math.min(1,cdShot/SKILLS.shot.cd)*100+'%');$('#skPress .cd').style.setProperty('--p',cdPress/SKILLS.press.cd*100+'%');$('#skGuard .cd').style.setProperty('--p',cdGuard/SKILLS.guard.cd*100+'%');
  if(guardReq&&hasGuard&&cdGuard<=0){doGuard();cdGuard=SKILLS.guard.cd}guardReq=false;
  if(shotReq&&cdShot<=0)cdShot=attack();shotReq=false;if(elemReq){cycleElem()}elemReq=false;
  if(mana<100){mana=Math.min(100,mana+dt*2.5*(1+.25*skLv('mana')));if(Math.random()<dt*4)updElem()}
  if(comboT>0){comboT-=dt;if(comboT<=0){$('#combo').style.opacity=0;comboN=0}}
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

  dews.forEach(d=>{if(!d.m.visible){if(d.back>0){d.back-=dt;if(d.back<=0)placeDew(d)}return}if(Math.hypot(d.m.position.x-P.position.x,d.m.position.z-P.position.z)<1.25&&P.position.y<2.2){d.m.visible=false;d.back=25;addMana(6);combo=gtime-lastDew<1.6?Math.min(combo+1,5):1;lastDew=gtime;const pts=10*combo;score+=pts;dewN++;sfx.dew(combo);burst(d.m.position,'#bfefff',14);pop(d.m.position,combo>1?`+${pts} ต่อเนื่อง x${combo}`:`+${pts}`,'#d6f6ff')}});

  const q=Q();let near=null,nd=1e9;
  for(let i=picks.length-1;i>=0;i--){const p=picks[i],d=Math.hypot(p.gp.position.x-P.position.x,p.gp.position.z-P.position.z);if(d<nd){nd=d;near=p}
   if(d<2){const h=HERBS[p.k],first=markSeen(p.k),pos=p.gp.position.clone().setY(1.5);removePick(p);picks.splice(i,1);if(near===p){near=null;nd=1e9}
    if(q.boss||q.need[p.k]){collectHerb(p.k);dqAdd('herb')}
    if(q.boss){addMana(12);if(hearts<maxHearts){hearts++;pop(pos,'+1 พลังใจ','#ffb3d0')}else{score+=50;pop(pos,'+50','#fff')}sfx.herb();burst(pos,h.col,30);toast(q.healMsg||'ฟื้นพลังใจ!');healT=diff==='hard'?13:9}
    else if(q.need[p.k]){const n=q.need[p.k];if(have[p.k]<n){have[p.k]++;score+=100;addMana(15);sfx.herb();burst(pos,h.col,36);pop(pos,`+100 ${h.name}`,'#fff2b0');toast(`${h.name}: ${h.short}`+(first?' (เพิ่มในสมุดแล้ว)':''))}
     else{score+=20;sfx.dew(2);pop(pos,'+20 สำรองไว้','#fff')}
     if(q.riddle&&have[p.k]===1)toast(`ไขปริศนาสำเร็จ! คือ${h.name} ${h.short}`);
     if(Object.entries(q.need).every(([kk,nn])=>have[kk]>=nn)&&!ready){ready=true;potBeam.visible=true;sfx.ready();setTimeout(()=>toast('ครบตำรับแล้ว! รีบกลับไปปรุงยาที่หม้อยาในศาลา'),600)}updQuest()}
    else{const ws=wrongSec();wrongN++;tLeft=Math.max(1,tLeft-ws);combo=0;sfx.wrong();burst(pos,'#888',16,3);pop(pos,`-${ws} วินาที`,'#ffb3b3');toast(`ยังไม่ใช่! ${h.name} ${h.short} ไม่ตรงกับ${q.riddle?'ปริศนา':'อาการนี้'}`,true);if(DF().wrongHeart){inv=0;hurtPlayer(pos)}}}}
  if(q.boss&&picks.length<3){healT-=dt;if(healT<=0){const [x,z]=freeSpot(2.4,12);spawnPick(q.heal||'fa',x,z);healT=diff==='hard'?13:9}}
  const tg=$('#tag');if(near&&nd<10){const s=scr(v3.set(near.gp.position.x,3.5,near.gp.position.z));if(s.ok){tg.style.display='block';tg.style.left=s.x+'px';tg.style.top=s.y+'px';tg.textContent=HERBS[near.k].name}else tg.style.display='none'}
  else if(ready&&Math.hypot(P.position.x,P.position.z)<14){const s=scr(v3.set(0,4.5,0));if(s.ok){tg.style.display='block';tg.style.left=s.x+'px';tg.style.top=s.y+'px';tg.textContent='หม้อปรุงยา'}}else tg.style.display='none';
  if(ready&&Math.hypot(P.position.x,P.position.z)<6.6){state='brew';brewT=1.6;tg.style.display='none';sfx.brew();score+=200+Math.ceil(tLeft)*3;pop(v3.set(0,4,0).clone(),'ปรุงยาสำเร็จ!','#e9d6ff')}

  foes.forEach(f=>{if(f.alive)updFoe(f,dt)});foes=foes.filter(f=>f.alive);
  if(boss){statusTick(boss,dt);if(boss)updBossAI(dt)}
  updQuakes(dt);
  for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.life-=dt;s.m.position.addScaledVector(s.v,dt);let hit=false;
   const pierce=s.ek==='fa',push=s.ek==='takrai';
   for(const f of foes){if(f.alive&&!s.hitSet.has(f)&&s.m.position.distanceTo(f.g.position.clone().setY(.9*f.sz))<1*f.sz+.2){s.hitSet.add(f);hurtFoe(f,1,s.m.position,s.ek);if(push&&f.alive){f.g.position.addScaledVector(s.v.clone().setY(0).normalize(),2.5);f.stun=.6}hit=true;if(!pierce)break}}
   if((!hit||pierce)&&boss&&!s.hitSet.has(boss)&&s.m.position.distanceTo(boss.g.position.clone().setY(2.8))<2.8){s.hitSet.add(boss);hurtFoe(boss,1,s.m.position,s.ek);hit=true}
   if(hit){burst(s.m.position,ELEM[s.ek].col,8,3)}if((hit&&!pierce)||s.life<=0){scene.remove(s.m);shots.splice(i,1)}}
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.life-=dt;d.m.position.addScaledVector(d.v,dt);
   if(d.m.position.distanceTo(P.position.clone().setY(P.position.y+1))<1.05){hurtPlayer(d.m.position);d.life=0}
   if(d.life<=0||Math.hypot(d.m.position.x,d.m.position.z)>R){scene.remove(d.m);drops.splice(i,1)}}
  if(state==='play')updHud();
 }
 if(state==='title'||state==='map'||state==='lesson'||state==='story'||state==='intro'&&!Q().boss){const a=gtime*.07;camera.position.set(Math.sin(a)*46,19,Math.cos(a)*46);camera.lookAt(0,3,0);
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
 let [x,y]=m(0,0);mc.fillStyle=TH[curTheme].land;mc.beginPath();mc.arc(x,y,R*k,0,7);mc.fill();
 [x,y]=m(POND.x,POND.z);mc.fillStyle=POND.c;mc.beginPath();mc.arc(x,y,POND.r*k,0,7);mc.fill();
 [x,y]=m(0,0);mc.fillStyle=ready?'#b48cff':'#b8322a';mc.beginPath();mc.arc(x,y,ready?9+Math.sin(gtime*6)*2:6,0,7);mc.fill();
 foes.forEach(f=>{[x,y]=m(f.g.position.x,f.g.position.z);mc.fillStyle='#d0304a';mc.beginPath();mc.arc(x,y,5,0,7);mc.fill()});
 if(boss){[x,y]=m(boss.g.position.x,boss.g.position.z);const d=Math.hypot(x-c,y-c);if(d>c-12){x=c+(x-c)/d*(c-12);y=c+(y-c)/d*(c-12)}mc.fillStyle='#7bbf3a';mc.strokeStyle='#ffd34a';mc.lineWidth=3;mc.beginPath();mc.arc(x,y,11,0,7);mc.fill();mc.stroke()}
 picks.forEach(p=>{[x,y]=m(p.gp.position.x,p.gp.position.z);const d=Math.hypot(x-c,y-c);if(d>c-9){x=c+(x-c)/d*(c-9);y=c+(y-c)/d*(c-9)}mc.fillStyle=HERBS[p.k].col;mc.strokeStyle='#fff';mc.lineWidth=2.5;mc.beginPath();mc.arc(x,y,7,0,7);mc.fill();mc.stroke()});
 mc.fillStyle='#fff';mc.beginPath();mc.moveTo(c,c-12);mc.lineTo(c+8,c+8);mc.lineTo(c,c+4);mc.lineTo(c-8,c+8);mc.fill();mc.restore();
 mc.strokeStyle='rgba(255,250,240,.9)';mc.lineWidth=5;mc.beginPath();mc.arc(c,c,c-2.5,0,7);mc.stroke()}
if(location.hash==='#dev')window.DEV={go(c,l){ch=c;li=l;score=0;kills=0;wrongN=0;buildWorld(C().theme);showIntro()},get st(){return state},get boss(){return boss},get quakes(){return quakes.length},get drops(){return drops.length},get foes(){return foes.length},get hearts(){return hearts},get P(){return P.position},theme:t=>buildWorld(t)};
buildWorld('garden');$('#load').remove();tick();
}
