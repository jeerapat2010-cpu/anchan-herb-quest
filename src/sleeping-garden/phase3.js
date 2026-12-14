/* ===== เฟส 3: บทที่ 4 ใจกลางหมอกเทา ศึกบอส ราชันหมอกเทา ===== */
const GROVE={x:-14.2,z:14.6};
const GY=H(GROVE.x,GROVE.z);
LM_POS.grove=new THREE.Vector3(GROVE.x,GY+4.6,GROVE.z);
INTRO_FOCUS[4]={x:GROVE.x,y:2,z:GROVE.z,zoom:1.35,fx:()=>{bossSt.rage=1;setTimeout(()=>{bossSt.rage=0},1500)}};
const bossSt={hp:1,rage:0,fade:0,hit:0};
const boss=(()=>{const g=new THREE.Group();g.position.set(GROVE.x,GY,GROVE.z);g.visible=false;scene.add(g);
 const core=new THREE.Mesh(new THREE.SphereGeometry(1.45,22,16),new THREE.MeshBasicMaterial({color:'#3a3850',transparent:true,opacity:.95,fog:false}));core.position.y=2.7;core.userData.info='grove';g.add(core);
 const hornM=new THREE.MeshBasicMaterial({color:'#2a2840',fog:false});
 for(const s of[-1,1]){const h=new THREE.Mesh(new THREE.ConeGeometry(.28,1.1,6),hornM);h.position.set(s*.85,4.05,0);h.rotation.z=-s*.45;h.userData.info='grove';g.add(h)}
 const eyes=[-1,1].map(s=>{const e=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:'#ffd84a',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));e.position.set(s*.5,2.95,1.28);e.scale.set(.62,.42,1);g.add(e);return e});
 const mouth=new THREE.Mesh(new THREE.TorusGeometry(.42,.05,6,20,Math.PI),new THREE.MeshBasicMaterial({color:'#ffb347',fog:false}));mouth.position.set(0,2.2,1.4);mouth.rotation.z=Math.PI;g.add(mouth);
 const puffs=[];for(let i=0;i<18;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:i%3?'#54526a':'#706e86',transparent:true,opacity:.8,depthWrite:false,fog:false}));s.scale.setScalar(R(1.6,2.8));g.add(s);puffs.push({s,a:R(0,6.28),r:R(1.5,2.6),y:R(.9,4.4),sp:R(.25,.7)*(rnd()<.5?-1:1)})}
 const base=new THREE.Mesh(new THREE.CircleGeometry(3.4,28),new THREE.MeshBasicMaterial({color:'#2e2c44',transparent:true,opacity:.45,depthWrite:false,fog:false}));base.rotation.x=-Math.PI/2;base.position.y=.08;g.add(base);
 return {g,core,eyes,puffs,mouth}})();
extraTicks.push((dt,t)=>{const on=playCh()>=4&&!S.restored.grove;boss.g.visible=false;
 bossSt.fade=lerp(bossSt.fade,on?1:0,Math.min(1,dt*(on?1.2:3)));if(bossSt.fade<.01)return;boss.g.visible=true;
 const sz=1.35*(.5+.5*bossSt.hp)*bossSt.fade*(1+Math.sin(t*1.6)*.04),sh=bossSt.rage?.12:bossSt.hit>0?.2:0;bossSt.hit=Math.max(0,bossSt.hit-dt);
 boss.g.scale.setScalar(sz);boss.g.position.set(GROVE.x+Math.sin(t*40)*sh,GY,GROVE.z+Math.cos(t*37)*sh);
 boss.core.material.color.set(bossSt.hit>0?'#8a88b8':bossSt.rage?'#5a3a6a':'#3a3850');
 const bl=Math.sin(t*.9)>.96?.1:1;boss.eyes.forEach(e=>{e.scale.y=.42*bl;e.material.opacity=.75+Math.sin(t*3)*.2});
 boss.puffs.forEach(p=>{p.a+=p.sp*dt;p.s.position.set(Math.cos(p.a)*p.r,p.y+Math.sin(t+p.a)*.2,Math.sin(p.a)*p.r)});
 boss.mouth.scale.y=1+Math.sin(t*2)*.2;
 if(bossSt.rage&&rnd()<.5)spark(GROVE.x+R(-1.5,1.5),GY+R(1.5,4),GROVE.z+R(-1.5,1.5),{c:'#9a7ad8',life:.8,size:.5,vy:1.2})});

function bossBar(on){const b=$('#bossBar');b.classList.toggle('hide',!on);$('#bossHp').style.width=(bossSt.hp*100)+'%'}
LM_HOOK.grove=()=>{$('#bubble').classList.remove('on');camTo({tx:GROVE.x,ty:2.2,tz:GROVE.z,zoom:1.5,el:.5},2);SFX.swell();bossSt.rage=1;ga('sg_boss_start');
 setTimeout(()=>{bossSt.rage=0;bossBar(true);talk(STORY.bossIntro,()=>bossRound(0))},2300)};
function bossRound(i,note,dead){const B=BOSS,r=B.rounds[i];if(!r){bossWin();return}
 let opts=r.herbs?r.herbs.map(k=>({t:herbName(k),k,sub:HERBS[k].short,ok:r.ok.includes(k)})):r.opts.map(o=>({t:o[0],ok:!!o[1]}));
 opts=opts.filter(o=>!(dead||[]).includes(o.t)).sort(()=>rnd()-.5);
 openModal(`<h2>${B.name}โจมตี! <small class="muted">ข้อ ${i+1} จาก ${B.rounds.length}</small></h2><div class="sym"><span class="pt">คำถามของราชันหมอกเทา</span><br>${r.q}</div>${note||''}<div class="opts${r.herbs?'':' bossopts'}">${opts.map((o,j)=>r.herbs?`<button class="opt" data-j="${j}"><span class="dot" style="background:${herbCol(o.k)}"></span><b>${o.t}</b><small>${o.sub}</small></button>`:`<button class="opt txt" data-j="${j}">${o.t}</button>`).join('')}</div>`,true);
 $('#mcard').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.j];
   if(o.ok){closeModal();bossStrike(i);talk([['อัญชัน',r.why]],()=>bossRound(i+1))}
   else{SFX.wrong();bossSt.hit=.6;S.flags.bossMiss=(S.flags.bossMiss||0)+1;save();bossRound(i,`<p class="warn"><b>ยังไม่ใช่!</b> ราชันหมอกเทาหัวเราะเยาะ ลองคิดอีกครั้ง หรือเปิดสมุดยาดูก่อนก็ได้นะ</p>`,(dead||[]).concat(o.t))}})}
function bossStrike(i){bossSt.hp=1-(i+1)/BOSS.rounds.length;$('#bossHp').style.width=Math.max(0,bossSt.hp*100)+'%';bossSt.hit=.9;SFX.ok();anchan.hop=.5;
 const a=headPos(anchan);for(let k=0;k<22;k++)setTimeout(()=>{const f=k/21;spark(lerp(a.x,GROVE.x,f),lerp(a.y,GY+2.7,f)+Math.sin(f*3.14)*1.2,lerp(a.z,GROVE.z,f),{c:['#9ad8ff','#ffffff','#c9a6ff'][k%3],life:.6,size:.5})},k*25);
 setTimeout(()=>{burst(GROVE.x,GY+2.7,GROVE.z,40,['#ffe08a','#ffffff','#c9ff9a'],3,3)},600)}
function bossWin(){bossBar(false);cine=true;bossSt.rage=2;SFX.swell();ga('sg_boss_win',{miss:S.flags.bossMiss||0});
 camTo({tx:GROVE.x,ty:2.5,tz:GROVE.z,zoom:1.7,el:.55},1.5);
 for(let i=0;i<34;i++)setTimeout(()=>{const a=R(0,6.28);spark(GROVE.x+Math.cos(a)*1.8,GY+2.7+R(-1.2,1.2),GROVE.z+Math.sin(a)*1.8,{c:['#ffffff','#ffe08a','#c9ff9a'][i%3],life:1.1,size:.55,vy:1.6})},i*65);
 setTimeout(()=>{flash();SFX.fanfare();S.restored.grove=1;save();bossSt.rage=0;bloomShown=-1;fogTargets();updTasks();burst(GROVE.x,GY+2.7,GROVE.z,120,['#ffe08a','#ffffff','#ffb6d8','#c9ff9a','#9ad8ff'],6,6);releaseLanterns(34);
   for(let k=0;k<9;k++)setTimeout(()=>{const a=R(0,6.28),r=R(2,9);firework(GROVE.x+Math.cos(a)*r,R(8,13),GROVE.z+Math.sin(a)*r)},k*520)},2500);
 setTimeout(()=>camTo({tx:0,ty:1,tz:2,zoom:.8,el:.7},3.8),4200);
 setTimeout(()=>talk(STORY.groveWin,()=>chapterDone(4)),6200)}
