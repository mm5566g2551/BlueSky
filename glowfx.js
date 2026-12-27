// 發光打擊特效層：在角色和介面中間多一張 WebGL 畫布，用「加亮」的方式疊在遊戲上。
// 刀光、衝刺亮帶、閃電、星芒、火花、怪物爆散、飛行物光暈都會暈開，並照亮周圍。
// 不改傷害、不改存檔；最後載入，用包一層的方式接手 hit / draw。設定可以關閉。
const GFX={q:1,n:0,ft:0,pt:0,on:true,ok:false,fx:[],sp:[],ech:new WeakSet,bm:new WeakSet,lastMo:null}
try{GFX.on=localStorage.getItem('blue-glow')!=='0'}catch{}
// 各職業路線：[主色, 屬性]。先查二轉分支，再查一轉；三、四轉沿用分支並加強
const GFX_JOB={novice:['#ffd27a','nature'],warrior:['#ffb03a','steel'],mage:['#7aa8ff','arcane'],archer:['#a8ff6a','nature'],thief:['#ff6ac0','shadow'],priest:['#ffe27a','holy'],ninja:['#ff5a6a','wind'],necro:['#5aff9a','bone'],pirate:['#ffb84a','gun'],summoner:['#5affd0','nature'],
 berserker:['#ff4030','blood'],paladin:['#ffd84a','holy'],dragoon:['#ff8a2a','fire'],pyro:['#ff7a20','fire'],cryo:['#5ad0ff','ice'],chrono:['#b08aff','time'],hunter:['#a0ff4a','nature'],ranger:['#4affc8','wind'],engineer:['#ffc23a','gear'],
 assassin:['#ff5ab0','shadow'],shadow:['#9a5aff','shadow'],blademaster:['#ff6a4a','steel'],gunner:['#ffd23a','gun'],brawler:['#ff8a3a','blood'],cleric:['#fff0a0','holy'],inquisitor:['#ffa83a','bolt'],shinobi:['#6a8aff','bolt'],bladenin:['#ff4a6a','wind'],
 tamer:['#8aff6a','nature'],elementer:['#4ae0ff','ice'],bonemage:['#8affb8','bone'],hexer:['#d05aff','shadow']}
// 屬性火花：g 重力（負的會往上飄）、sp 速度、life 壽命、c2 副色、hard 實心碎片
const GFX_EL={steel:{g:420,sp:1.2,life:.8,c2:'#fff2c8'},fire:{g:-260,sp:.8,life:1.35,c2:'#ffd24a'},ice:{g:520,sp:1,life:1.1,c2:'#e8fbff',hard:1},bolt:{g:0,sp:1.3,life:.7,c2:'#e8f0ff',bolt:1},holy:{g:-140,sp:.6,life:1.5,c2:'#fffbe0'},shadow:{g:-30,sp:1,life:1.2,c2:'#5a3aff'},blood:{g:760,sp:1.15,life:1,c2:'#ffb03a'},
 nature:{g:120,sp:.75,life:1.3,c2:'#ffe27a'},wind:{g:-20,sp:1.6,life:.8,c2:'#ffffff'},bone:{g:-180,sp:.7,life:1.4,c2:'#c8ffe0'},gun:{g:560,sp:1.5,life:.65,c2:'#fff6c0'},gear:{g:700,sp:1.3,life:.8,c2:'#fff0b0'},time:{g:-60,sp:.7,life:1.5,c2:'#a8f0ff'},arcane:{g:-80,sp:.9,life:1.1,c2:'#e0c8ff'}}
let gfxJ={job:null}
function gfxJob(){if(gfxJ.job!==job){let p=jobPath(),r=GFX_JOB[p[2]]||GFX_JOB[p[1]]||GFX_JOB.novice,T=(JOBS[job]||{}).tier||0;gfxJ={job,c:r[0],e:GFX_EL[r[1]],el:r[1],T,k:[.8,.88,1,1.1,1.22][T]||1}}return gfxJ}
// 各地圖的天空：[蓋在背景上的漸層, 燈光色, 燈光強度, 染色比例, 飄浮物, 飄浮物顏色, 腳邊暖光]
const gfxMoon0=(x,y,r,c='#dfe9ff',h='#a8c0ff')=>`radial-gradient(circle at ${x}% ${y}%,${c} 0 ${r}%,${h}88 ${r+.5}%,${h}44 ${r*3.4}%,transparent ${r*11}%)`
const GFX_SKY={
 0:[gfxMoon0(70,34,3.4,'#fff0c0','#ffa860')+',linear-gradient(#3a2a72c8,#8a4a86a8 40%,#e8865a80 66%,#3a2450b8)','#ffb088',.86,.34,'fly','#ffe08a'],
 1:['linear-gradient(#060a2066,#0a1a3044 60%,#04101c77)','#9ad0e8',.85,.25,'fly','#8affc8'],
 8:[gfxMoon0(26,44,3.8,'#fff4c8','#ffb070')+',linear-gradient(#4a3a8acc,#b85a8ab0 38%,#ff9a6a88 62%,#3a3060b0)','#ffb898',.88,.32,'fly','#ffe88a'],
 9:[gfxMoon0(74,18,2.4)+',linear-gradient(#22185acc,#4a2a7cb8 50%,#2a1850c4)','#c0a0ff',.76,.36,'puff','#ffb0e8'],
 10:[gfxMoon0(50,47,4,'#ffe8b0','#ff8a50')+',linear-gradient(#2a2a6ed0,#7a3f84b8 34%,#ff7a5090 56%,#1a3a6ab0 72%,#2a2040c0)','#ffa888',.84,.36,'fly','#ffd89a'],
 11:['linear-gradient(#0a061444,#14081e33 60%,#0a061066)','#ffd0a0',.88,.22,'dust','#7ac8ff'],
 12:['linear-gradient(100deg,transparent 18%,#3affb03a 30%,#5a9aff34 42%,transparent 54%,#a86aff34 66%,#4affd02c 78%,transparent 90%),linear-gradient(#0a1440d4,#1a2a6abc 48%,#142250b4 75%,#0c1838cc)','#98b8ff',.72,.4,'snow','#dff0ff'],
 13:[gfxMoon0(24,20,2.6)+',linear-gradient(#0c1238e0,#16204ed0 45%,#0e1a3cc4 75%,#0a1230d8)','#8fa8ff',.7,.42,'fly','#dcff8a'],
 14:[gfxMoon0(20,16,1.8,'#ffe0c0','#ff9a60')+',linear-gradient(#141428d8,#2a2438c8 44%,#7a3a2098 72%,#1a1420cc)','#ffb890',.74,.36,'ember','#ffa04a'],
 15:[gfxMoon0(72,20,3)+',linear-gradient(#10123ce0,#2a2464d0 42%,#6a3a68a8 66%,#241a3ccc)','#a8a0ff',.72,.42,'dust','#ffd88a'],
 16:['linear-gradient(#0a020855,#1a040433 55%,#0a020266)','#ff9a70',.84,.28,'ember','#ff8a3a'],
 17:[gfxMoon0(50,20,3.2,'#fff0d8','#ffa8d0')+',linear-gradient(#2a2a7cd0,#6a4aa0b8 42%,#e07aa088 68%,#3a2a6ab4)','#d8a8ff',.78,.36,'star','#fff0c0'],
 18:['linear-gradient(100deg,transparent 20%,#5ae0ff22 28%,transparent 38%,#5ae0ff1c 56%,transparent 68%),linear-gradient(#04203cc0,#06305ac0 50%,#041a38d0)','#78c8ff',.74,.42,'bubble','#8af0ff'],
 19:['linear-gradient(#04060e55,#10082233 60%,#060a1077)','#b0a0ff',.8,.3,'wisp','#7affb0'],
 20:['linear-gradient(#040c24b4,#0a2a549a 50%,#061630c0)','#88c8ff',.74,.4,'dust','#8ae8ff'],
 21:['linear-gradient(#04021444,#0a042033 60%,#04021066)','#c0a8ff',.84,.28,'star','#fff0a8'],
 22:[gfxMoon0(50,16,3,'#fff6d8','#c8b0ff')+',linear-gradient(#141444d0,#2c2c74b8 50%,#1c1c50c0)','#a8b0ff',.78,.36,'star','#fff0b0']}
const gfxSky=()=>{if(portrait)return null;let id=mapId;if(typeof EX_ID!=='undefined'&&id===EX_ID)id=(maps[EX_ID]&&maps[EX_ID].sky)||21;if(typeof RD_ID!=='undefined'&&id===RD_ID){let t=typeof rd!=='undefined'&&rd?RD_THEMES[rd.t]:null;id=t?t.map:13}return GFX_SKY[id]||null}
function gfxInit(){
 if(!R3||GFX.ok)return
 const T=THREE,main=document.querySelector('main'),cv=document.createElement('canvas'),dusk=document.createElement('div');cv.id='glow';cv.style.pointerEvents='none'
 let ren;try{ren=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:false,premultipliedAlpha:true})}catch{return}
 dusk.id='dusk';dusk.style.cssText='position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s'
 const act=document.getElementById('actors'),ld=document.getElementById('land'),dim=document.createElement('div');dim.id='dim';dim.style.cssText='position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s';ld.parentNode.insertBefore(dusk,ld);act.parentNode.insertBefore(dim,act);act.parentNode.insertBefore(cv,act.nextSibling)
 ren.setPixelRatio(1);ren.setClearColor(0,0);ren.autoClear=true
 const sc=new T.Scene,cam=new T.OrthographicCamera(0,1600,900,0,1,2000);cam.position.z=1000
 // 後製：亮部暈開三層，最後輸出 alpha=0，瀏覽器就會用「相加」疊上去
 const rt=()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false}),full=rt(),L=[0,1,2].map(()=>[rt(),rt()]),qs=new T.Scene,qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);const qc=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const M=(u,f)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,blending:T.NoBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f})
 const bl=M({a:{value:null},d:{value:new T.Vector2}},'uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,v).rgb*.227;c+=(texture2D(a,v+d*1.38).rgb+texture2D(a,v-d*1.38).rgb)*.316;c+=(texture2D(a,v+d*3.23).rgb+texture2D(a,v-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}')
 const co=M({a:{value:null},b:{value:null},c:{value:null},e:{value:null}},'uniform sampler2D a,b,c,e;void main(){vec3 s=texture2D(a,v).rgb,o=max(s-1.,0.);s=min(s,1.)+min(o.r+o.g+o.b,3.)*.1+texture2D(b,v).rgb*.3+texture2D(c,v).rgb*.24+texture2D(e,v).rgb*.2;s=min(s,1.);gl_FragColor=vec4(pow(s,vec3(.74)),0.);}')
 const pass=(m,to)=>{qm.material=m;ren.setRenderTarget(to);ren.render(qs,qc)}
 // 柔光點：火花、顆粒、光暈共用一個 InstancedMesh
 const N=900,geo=new T.PlaneGeometry(2,2),mat=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 v;varying vec3 c;attribute float hard;varying float h;void main(){v=uv*2.-1.;c=instanceColor;h=hard;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;varying vec3 c;varying float h;void main(){float r=length(v);if(r>1.)discard;float s=(1.-r)*(1.-r),d=1.-smoothstep(.72,.95,r);gl_FragColor=vec4(c*mix(s,d,h),1.);}'})
 const hard=new T.InstancedBufferAttribute(new Float32Array(N),1);geo.setAttribute('hard',hard);const dots=new T.InstancedMesh(geo,mat,N);dots.setColorAt(0,new T.Color);dots.frustumCulled=false;sc.add(dots)
 Object.assign(GFX,{ok:true,T,ren,sc,cam,dots,hard,N,cv,dusk,dim,m4:new T.Matrix4,col:new T.Color,w:0,
  render(){ren.setRenderTarget(full);ren.clear();ren.render(sc,cam);let src=full;for(const p of L){bl.uniforms.a.value=src.texture;bl.uniforms.d.value.set(0,0);pass(bl,p[0]);for(let k=1;k<3;k++){bl.uniforms.a.value=p[0].texture;bl.uniforms.d.value.set(k/p[0].width,0);pass(bl,p[1]);bl.uniforms.a.value=p[1].texture;bl.uniforms.d.value.set(0,k/p[0].height);pass(bl,p[0])}src=p[0]}
   const u=co.uniforms;u.a.value=full.texture;u.b.value=L[0][0].texture;u.c.value=L[1][0].texture;u.e.value=L[2][0].texture;pass(co,null)},
  size(){let a=document.getElementById('actors'),w=Math.round(a.width*(touchUI?.6:.8)*GFX.q),h=Math.round(a.height*(touchUI?.6:.8)*GFX.q);if(w===GFX.w)return;GFX.w=w;ren.setSize(w,h,false);full.setSize(w,h);L.forEach((p,i)=>p.forEach(r=>r.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1)))));cam.right=VW;cam.updateProjectionMatrix()}})
 GFX.lights=[];R3.scene.traverse(o=>{if(o.isLight)GFX.lights.push([o,o.intensity,o.color.clone()])})}
const gfxMat=(c,k,o=1)=>new GFX.T.MeshBasicMaterial({color:new GFX.T.Color(c).multiplyScalar(k),transparent:true,opacity:o,depthTest:false,depthWrite:false,side:GFX.T.DoubleSide,blending:GFX.T.AdditiveBlending})
function gfxAdd(geo,c,k,life,upd,o=1){let m=new GFX.T.Mesh(geo,gfxMat(c,k,o));m.frustumCulled=false;GFX.sc.add(m);let f={m,t:clock,life,upd,o};GFX.fx.push(f);if(GFX.fx.length>90){let q=GFX.fx.shift();GFX.sc.remove(q.m);q.m.geometry.dispose();q.m.material.dispose()}return f}
// 火花（小、會飄）／顆粒（實心、會落地）
function gfxSpark(x,y,c,vx,vy,o={}){GFX.sp.push({x,y,vx,vy,c,t:clock,life:.35+Math.random()*.55,s:2.5+Math.random()*3.5,k:2.6,g:160,...o});if(GFX.sp.length>600)GFX.sp.splice(0,GFX.sp.length-600)}
// 月牙刀光：中間厚兩頭尖，會甩出去
function gfxMoon(x,y,d,r,c,tilt,big,br=1){const T=GFX.T
 for(const [r0,r1,cc,k,L] of [[.5,1,c,.28,.3],[.76,.99,c,1.1,.24],[.89,.96,'#ffffff',1.5,.18]]){const n=30,p=[],ix=[],w=big?4.2:3,a0=-w/2;for(let i=0;i<=n;i++){let u=i/n,q=a0+w*u,th=Math.pow(Math.sin(u*Math.PI),.6),m=r1-(r1-r0)*th;p.push(Math.cos(q)*m,Math.sin(q)*m,0,Math.cos(q)*r1,Math.sin(q)*r1,0);if(i<n){let b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}
  let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix)
  let f=gfxAdd(g,cc,k*br,L,u=>{let e=1-(1-u)**3,s=r*(.72+.34*e);f.m.position.set(x+d*(10+34*e),900-y,0);f.m.scale.set(s*d,s*.72,1);f.m.rotation.z=d*(tilt+.9-1.5*e)},1);f.upd(0)}
 for(let i=0;i<(br<1?4:8);i++){let q=(Math.random()-.5)*2.4;gfxSpark(x+d*Math.cos(q)*r,y-Math.sin(q)*r*.7,c,d*(120+Math.random()*220),-Math.sin(q)*200)}
 gfxHalo(x+d*r*.6,y,r*2.1,c,.24,.13)}
// 照亮周圍的大光暈
function gfxHalo(x,y,r,c,life,k){GFX.sp.push({x,y,vx:0,vy:0,c,t:clock,life,s:r,k,g:0,halo:1})}
function gfxBolt(x0,y0,x1,y1,c,life=.45,w=7,k=2.6){const T=GFX.T,n=Math.max(6,Math.round(Math.hypot(x1-x0,y1-y0)/34)),pos=new Float32Array((n+1)*6),ix=[];for(let i=0;i<n;i++){let b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}let g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(ix)
 let L=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/L,ny=(x1-x0)/L,last=-9,f=gfxAdd(g,c,k,life,u=>{if(clock-last<.045)return;last=clock;for(let i=0;i<=n;i++){let v=i/n,j=i&&i<n?(Math.random()-.5)*(22+u*34):0,q=w*(1-u)*(.4+Math.random()*.7)/2,px=x0+(x1-x0)*v+nx*j,py=y0+(y1-y0)*v+ny*j+u*u*18;pos.set([px+nx*q,900-py-ny*q,0,px-nx*q,900-py+ny*q,0],i*6)}g.attributes.position.needsUpdate=true});f.upd(0)}
// 衝刺：上下兩道亮帶＋中間光，收細後留下閃電和火花
function gfxStreak(x0,x1,y,c){let d=Math.sign(x1-x0)||1,L=Math.abs(x1-x0),T=GFX.T
 for(const [dy,w,cc,k] of [[-46,24,c,.8],[-46,6,'#ffffff',1.6],[44,24,c,.8],[44,6,'#ffffff',1.6],[0,90,c,.08]]){let f=gfxAdd(new T.PlaneGeometry(1,1),cc,k,.34,u=>{let g=Math.min(1,u*5),h=u<.4?1:Math.max(.02,1-(u-.4)/.6);f.m.scale.set(L*g,w*h,1);f.m.position.set(x0+d*L*g/2,900-(y+dy),0)});f.upd(0)}
 for(const dy of [-46,-46,44,44])gfxBolt(x0,y+dy,x1,y+dy,c,.5+Math.random()*.35,8)
 for(let i=0;i<L/8;i++){let u=Math.random();gfxSpark(x0+(x1-x0)*u,y+(Math.random()<.5?-46:44)+(Math.random()-.5)*22,Math.random()<.35?'#ffffff':c,d*30+(Math.random()-.5)*80,(Math.random()-.5)*90,{life:.45+Math.random()*.7,g:60})}
 gfxHalo((x0+x1)/2,y,L*.6,c,.35,.1);gfxMoon(x1,y,d,105,c,0,1)}
// 命中：十字星芒
function gfxStar(x,y,c,s,q=1){const T=GFX.T;for(const [k,cc,b,r] of [[1,'#ffffff',1.7*q,0],[.72,c,1.3*q,Math.PI/4]]){let S=new T.Shape;for(let i=0;i<8;i++){let a=i*Math.PI/4,q=i%2?.09:1;S[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}S.closePath();let R0=r+(Math.random()-.5)*.8,f=gfxAdd(new T.ShapeGeometry(S),cc,b,.17,u=>{let g=s*k*(.5+.65*Math.min(1,u*3))*(1-u*.45);f.m.scale.set(g*1.35,g*.85,1);f.m.position.set(x,900-y,0);f.m.rotation.z=R0});f.upd(0)}gfxHalo(x,y,s*1.7,c,.16,.16*q)}
function gfxGoo(m,c){for(let i=0;i<(m.boss||m.elite?56:22);i++){let a=Math.random()*Math.PI*2,q=(m.elite?380:270)*(.3+Math.random());gfxSpark(m.x+Math.cos(a)*14,m.y-m.mid*m.r+Math.sin(a)*14,Math.random()<.25?'#ffffff':c,Math.cos(a)*q,-Math.abs(Math.sin(a))*q-90,{hard:1,k:1,s:4+Math.random()*7,g:1100,floor:m.y-4,life:.7+Math.random()*.6})}
 for(let i=0;i<10;i++)gfxSpark(m.x,m.y-m.mid*m.r,c,(Math.random()-.5)*520,-Math.random()*420);gfxHalo(m.x,m.y-m.mid*m.r,170*m.r+40,c,.28,.2)}
// ---------- 接手命中與繪圖 ----------
{const _hit=hit;hit=function(m,s,scale){let h0=m.h,n0=damage.length;gfxSkill=s.k!==-1;_hit(m,s,scale);gfxSkill=false
  if(!GFX.on||!GFX.ok||h0<=0||hitN>40)return
  let died=m.h<=0,yy=m.y-m.mid*m.r,J=gfxJob(),c=s.k===-1?J.c:s.color||s.c||J.c;if(c.length<7)c='#ffd27a';c=c.slice(0,7)
  let D0=damage.slice(n0).find(o=>o.dmg)
  if((s.k!==-2||died)&&hitN<=22){gfxStar(m.x-Math.sign(m.x-x||1)*14*m.r,yy,D0&&D0.crit?'#ffb03a':c,(D0&&D0.crit?105:74)*Math.min(1.5,m.r),hitN>5?.35:hitN>2?.6:1);if(hitN<=14)gfxBurst(m.x,yy,Math.sign(m.x-x)||1,D0&&D0.crit?12:6,1,s.k===-1?J:{...J,c});m.flash=Math.max(m.flash||0,clock+.06);if(typeof stop!=='undefined'&&s.k<0)stop=Math.max(stop,D0&&D0.crit?.075:.035)}
  // 傷害數字：拆成兩個往上疊
  if(D0&&D0.n>1){let busy=new Set(damage.filter(o=>o.sm&&clock-o.t<.5).map(o=>o.sm)).size>2;if(clock-(m.nsT||-9)>.55)m.ns=0;m.nsT=clock;let a=Math.max(1,Math.round(D0.n*(.44+Math.random()*.12)));const put=(o,n)=>{m.ns=(m.ns||0)%(busy?2:5)+1;o.sml=busy;for(let i=damage.length-1;i>=0;i--)if(damage[i].sm===m&&damage[i].st===m.ns&&damage[i]!==o)damage.splice(i,1);Object.assign(o,{n,st:m.ns,sm:m,x:m.x,y:m.y-m.top*m.r-16})};let b={...D0},rest=D0.n-a;if(busy)put(D0,D0.n);else{put(D0,a);put(b,Math.max(1,rest));b.t=clock+.045;damage.push(b)}}
  if(died)sfx('pop');if(died)gfxGoo(m,(kindCol[m.type]||c).slice(0,7))}}
function gfxTick(){
 // 普攻：出手那一刻甩一道大月牙
 if(motion&&motion.hit&&motion!==GFX.lastMo){GFX.lastMo=motion;if(motion.kind<5)gfxSwing(motion.kind)}
 for(const e of echoes)if(!GFX.ech.has(e)){GFX.ech.add(e);if(Math.abs(e.to-e.x)>150){gfxStreak(e.x,e.to,e.y,dashSkCol());sfx('dash2')}}
 for(const b of beams)if(!GFX.bm.has(b)){GFX.bm.add(b);let c=(b.col||'#ffd23a').slice(0,7);for(const dy of [-b.h*.45,b.h*.45]){gfxBolt(b.x0,b.y+dy,b.x1,b.y+dy,c,.55,10);let f=gfxAdd(new GFX.T.PlaneGeometry(1,1),c,.9,.32,u=>{f.m.scale.set(Math.abs(b.x1-b.x0),26*(1-u),1);f.m.position.set((b.x0+b.x1)/2,900-b.y-dy,0)});f.upd(0)}for(let i=0;i<60;i++)gfxSpark(b.x0+(b.x1-b.x0)*Math.random(),b.y+(Math.random()-.5)*b.h,c,(Math.random()-.5)*160,(Math.random()-.5)*160)}}
const dashSkCol=()=>{let S=skills[active];return motion&&motion.kind>=5&&S?S[2].slice(0,7):gfxJob().c}
{const _draw=draw;draw=function(){_draw();gfxFrame()}}
function gfxFrame(){
 if(!GFX.ok){if(R3)gfxInit();if(!GFX.ok)return}
 let show=GFX.on&&!portrait,night=GFX.on&&gfxSky();if(night&&GFX.skyNow!==night){GFX.skyNow=night;GFX.dusk.style.background=night[0];let L=night[2];GFX.dim.style.background=[1,11,16,19,21].includes(+Object.keys(GFX_SKY).find(k=>GFX_SKY[k]===night))?'#0a0a2018':L>.83?'#6a204a30':'#0a124840'}GFX.cv.style.display=show?'':'none';GFX.dusk.style.opacity=GFX.dim.style.opacity=night?1:0
 for(const [l,i,c] of GFX.lights){l.intensity=night?i*night[2]:i;l.color.copy(c);if(night)l.color.lerp(GFX.col.set(night[1]),night[3])}
 if(!show)return
 // 連續 90 格平均低於約 38 fps 就降一級發光解析度
 let now=performance.now(),dt=now-GFX.pt;GFX.pt=now;if(dt<200){GFX.ft+=dt;if(++GFX.n>=90){if(GFX.ft/GFX.n>26&&GFX.q>.4)GFX.q*=.7;GFX.n=GFX.ft=0}}
 GFX.size();gfxTick();GFX.cam.position.x=viewOffset
 GFX.fx=GFX.fx.filter(f=>{let u=(clock-f.t)/f.life;if(u<1&&u>=0){f.m.material.opacity=f.o*Math.min(1,(1-u)*1.6);f.upd&&f.upd(u);return true}GFX.sc.remove(f.m);f.m.geometry.dispose();f.m.material.dispose();return false})
 let i=0;const P=(px,py,s,c,k,h)=>{if(i>=GFX.N||px<viewOffset-s||px>viewOffset+VW+s)return;GFX.m4.makeScale(s,s,1);GFX.m4.setPosition(px,900-py,0);GFX.dots.setMatrixAt(i,GFX.m4);GFX.dots.setColorAt(i,GFX.col.set(c).multiplyScalar(k));GFX.hard.array[i]=h?1:0;i++}
 // 飛行物與地圖光源的光暈
 for(const s of spells){let J=gfxJob(),c=(s.k===-1?J.c:s.color||'#ffd27a').slice(0,7),r=s.r||16;P(s.x,s.y,r*3.2,c,.45);P(s.x,s.y,r*.95,'#ffffff',.9);if(s.k===-1)for(let q=1;q<5;q++)P(s.x-Math.cos(s.a||0)*q*15,s.y-Math.sin(s.a||0)*q*15,r*(1.7-q*.28),c,.6-q*.11);if(Math.random()<.5)gfxSpark(s.x,s.y,Math.random()<.3?J.e.c2:c,-Math.cos(s.a||0)*90+(Math.random()-.5)*70,(Math.random()-.5)*70,{life:(.25+Math.random()*.3)*J.e.life,g:J.e.g*.5,hard:J.e.hard&&Math.random()<.3?1:0})}
 for(const r of skRain){let u=(clock-r.t0)/r.dur;if(u>0&&u<1)P(r.sx+(r.x-r.sx)*u,r.sy+(r.y-r.sy)*u,r.big?90:52,(r.col||'#ffd27a').slice(0,7),.7)}
 for(const r of rings){let u=(clock-r.t)/.4;if(u>=0&&u<1)P(r.x,r.y,(r.r||80)*1.5,(r.c||'#ffffff').slice(0,7),.28*(1-u))}
 if(night){for(const q of maps[mapId].portals||[])P(q.x,618,230,'#5ab0ff',.4);P(x,y-60,250,'#ffca8a',.1);gfxMotes(P,night[4],night[5])}
 GFX.sp=GFX.sp.filter(p=>clock-p.t<p.life);for(const p of GFX.sp){let a=clock-p.t,q=a/p.life;if(p.halo){P(p.x,p.y,p.s*(.8+.3*q),p.c,p.k*(1-q));continue}let e=1-a*.4,px=p.x+p.vx*a*e,py=p.y+p.vy*a*e+p.g*a*a/2;if(p.floor&&py>p.floor)py=p.floor-Math.abs(Math.sin(a*11))*9*(1-q);P(px,py,p.s*(p.hard?Math.min(1,(1-q)*3):1-q*.6)*(p.hard?1:1.9),p.c,p.k*(p.hard?Math.min(1,(1-q)*3):1-q),p.hard)}
 GFX.dots.count=i;GFX.dots.instanceMatrix.needsUpdate=true;GFX.dots.instanceColor.needsUpdate=true;GFX.hard.needsUpdate=true
 GFX.render()}
function gfxToggle(){GFX.on=!GFX.on;try{localStorage.setItem('blue-glow',GFX.on?'1':'0')}catch{}}
{const _h=dgFxHTML;dgFxHTML=function(){return _h()+'<div class="settings-card"><div class="settings-line"><b>發光打擊特效</b><button class="'+(GFX.on?'cta':'ghost')+'" data-glow>'+(GFX.on?'開啟中':'已關閉')+'</button></div><small>刀光、閃電與命中的光暈。手機會卡的話可以關掉。</small></div>'}}

// 地圖飄浮物：螢火蟲、雪、火星、泡泡、鬼火、星塵…（只畫發光點，不影響操作）
function gfxMotes(P,k,c){let W=maps[mapId].width,n=touchUI?16:26,t=clock
 for(let i=0;i<n;i++){let px=viewOffset+((i*397-viewOffset*.9)%(VW+80)+VW+80)%(VW+80)-40,b=.5+.5*Math.sin(t*2.2+i*1.7),py
  if(k==='snow'){py=(i*151+t*(38+i%4*14))%700;P(px+Math.sin(t+i)*26,py,3+i%3,c,.9);P(px+Math.sin(t+i)*26,py,16,c,.1)}
  else if(k==='ember'){py=700-(i*151+t*(60+i%5*18))%620;P(px+Math.sin(t*1.6+i)*22,py,3.4,c,2*b+.4);P(px+Math.sin(t*1.6+i)*22,py,22,c,.16)}
  else if(k==='bubble'){py=700-(i*151+t*(30+i%4*12))%660;P(px+Math.sin(t+i)*14,py,4+i%4*2,c,.5,1);P(px+Math.sin(t+i)*14,py,26,c,.1)}
  else if(k==='star'){py=(i*131)%430+30;P(px,py,3.2,c,2.2*b*b);P(px,py,22,c,.14*b)}
  else if(k==='wisp'){if(i>9)break;py=520+(i*53)%120+Math.sin(t*1.1+i*2)*26;P(px,py,11,c,1.3);P(px,py,70,c,.24+.08*b);P(px-10*Math.cos(t+i),py-16,7,c,.7)}
  else if(k==='puff'){py=640-(i*151+t*(16+i%4*6))%520;P(px+Math.sin(t*.7+i)*30,py,7,c,.7*b+.2);P(px+Math.sin(t*.7+i)*30,py,28,c,.12)}
  else if(k==='dust'){py=430+(i*53)%240+Math.sin(t*.8+i)*14;P(px+Math.sin(t*.4+i)*40,py,3,c,1.6*b);P(px+Math.sin(t*.4+i)*40,py,24,c,.13*b)}
  else{px=viewOffset+(((i*397+Math.sin(t*.5+i)*60-viewOffset)%(VW+80))+VW+80)%(VW+80)-40;py=470+(i*53)%200+Math.sin(t*1.3+i*2)*18;P(px,py,5,c,1.8*b);P(px,py,34,c,.2*b)}}}
// 屬性火花：同一招不同職業噴出來的東西不一樣
function gfxBurst(x,y,d,n,pow=1,J=gfxJob()){const e=J.e;n=Math.round(n*J.k);for(let i=0;i<n;i++)gfxSpark(x,y,Math.random()<.35?e.c2:J.c,(d||Math.random()*2-1)*(110+Math.random()*300)*e.sp*pow,(Math.random()-.6)*330*e.sp*pow,{g:e.g,life:(.3+Math.random()*.5)*e.life,hard:e.hard&&Math.random()<.5?1:0})
 if(e.bolt)for(let i=0;i<2;i++){let a=Math.random()*6.28,r=60+Math.random()*60;gfxBolt(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r*.7,J.c,.28,5,2)}}
// 直線突刺光（長槍、苦無）
function gfxThrust(x,y,d,L,w,c,rot=0){for(const [ww,cc,k,l] of [[w,c,.7,.26],[w*.28,'#ffffff',1.6,.2]]){let g=new GFX.T.CircleGeometry(.5,4),f=gfxAdd(g,cc,k,l,u=>{let e=1-(1-u)**3;f.m.scale.set(L*(.5+.5*e),ww*(1-u*.8),1);f.m.position.set(x+d*(L*.3+60*e)*Math.cos(rot),900-(y+L*.3*Math.sin(rot)),0);f.m.rotation.z=-d*rot});f.upd(0)}}
function gfxRing(x,y,r0,r1,c,k,life,sy=1){let g=new GFX.T.RingGeometry(.86,1,40),f=gfxAdd(g,c,k,life,u=>{let r=r0+(r1-r0)*(1-(1-u)**2);f.m.scale.set(r,r*sy,1);f.m.position.set(x,900-y,0)});f.upd(0)}
// 普攻出手：依武器分形狀，依職業分顏色
function gfxSwing(k){const J=gfxJob(),wk=heroWK(),c=J.c,c2=J.e.c2,d=dir,R=[128,132,140,170,150][k]*(.9+J.k*.12),ti=[.35,-.35,0,.5,.5][k],X=x,Y=y-56
 if(isShooter()){let mx=X+d*(wk==='gun'?64:46);gfxStar(mx,Y+6,c,wk==='gun'||wk==='xbow'?70:52);if(wk==='gun')gfxThrust(mx,Y+4,d,130,34,c);else if(wk==='bow'||wk==='xbow')gfxThrust(mx,Y+6,d,170,16,c);else gfxRing(mx,Y+4,14,64*J.k,c,1.1,.26);gfxBurst(mx,Y+4,d,k===3?14:7,.8);return}
 if(wk==='claw')for(let i=-1;i<=1;i++)gfxMoon(X+d*i*16,Y+i*20,d,R*(.86+(i===0)*.1),i?c2:c,ti,k===3,.62)
 else if(wk==='spear'){gfxThrust(X+d*20,Y+4,d,R*2.5,46,c);if(k>1)gfxMoon(X,Y,d,R*.95,c,ti,1,.7);gfxRing(X+d*R*1.5,Y+4,10,60,c2,.9,.2,1.5)}
 else if(wk==='scythe'){gfxMoon(X,Y,d,R*1.24,c,ti,1);gfxMoon(X-d*14,Y,d,R*.86,c2,ti+.2,1,.45)}
 else if(wk==='glove'){let hx=X+d*92;gfxStar(hx,Y+4,c,96*J.k);gfxRing(hx,Y+4,20,k===3?170:112,c,1.3,.26);gfxRing(hx,Y+4,8,k===3?110:70,'#ffffff',1.1,.18);gfxThrust(X+d*10,Y+4,d,150,60,c)}
 else if(wk==='kunai'){for(const r of k===3?[-.55,0,.55]:[-.42,.42])gfxThrust(X+d*24,Y+4-r*44,d,R*1.7,20,r?c:c2,r);gfxBurst(X+d*90,Y,d,5)}
 else if(wk==='blades'){gfxMoon(X,Y-8,d,R*.95,c,ti+.55,k===3,.8);gfxMoon(X+d*8,Y+8,d,R*.95,c2,ti-.75,k===3,.7)}
 else if(wk==='holy'){let hx=X+d*96,L=(k===3?210:150)*J.k;for(const rot of [0,1.5708]){for(const [w,cc,kk] of [[30,c,.7],[9,'#ffffff',1.5]]){let f=gfxAdd(new GFX.T.PlaneGeometry(1,1),cc,kk,.3,u=>{f.m.scale.set((rot?L*1.25:L*.8)*(.6+.4*Math.min(1,u*4)),w*(1-u),1);f.m.position.set(hx,900-(Y+4+(rot?0:-18)),0);f.m.rotation.z=rot});f.upd(0)}}gfxRing(hx,Y+4,30,110*J.k,c,.9,.32)}
 else if(wk==='wood')gfxMoon(X,Y,d,R*.86,c,ti,0,.7)
 else gfxMoon(X,Y,d,R*1.06,c,ti,k===3)
 gfxBurst(X+d*86,Y,d,k===3?10:5,.9)
 if(k===3&&J.T>=3){gfxRing(X+d*60,y-6,30,230,c,.8,.34,.22);gfxBurst(X+d*100,Y,0,12,1.2)}}
{const _m=meleeFX;meleeFX=function(...a){if(!GFX.on||!GFX.ok||portrait)return _m(...a);ctx.save();ctx.globalAlpha*=.22;_m(...a);ctx.restore()}}
// ---------- 打擊音效（全部即時合成，走遊戲音量） ----------
const rp=()=>.94+Math.random()*.12
const GFX_SND={
 body:(v=1)=>{let p=rp();tone(170*p,42,.13,'sine',.2*v);noise(.045,900*p,260,.16*v)},
 claw:()=>{let p=rp();for(let i=0;i<3;i++)noise(.05,5200*p-i*700,1800,.1,i*.018)},
 sword:()=>{let p=rp();noise(.07,3800*p,900,.15);tone(2350*p,2050*p,.13,'triangle',.035);tone(3480*p,3100*p,.09,'sine',.02)},
 spear:()=>{let p=rp();noise(.05,2600*p,5200,.12);tone(1500*p,900*p,.08,'triangle',.05)},
 scythe:()=>{let p=rp();noise(.13,2400*p,500,.15);tone(620*p,240*p,.18,'triangle',.05)},
 glove:()=>{let p=rp();tone(120*p,34,.18,'sine',.26);noise(.05,1500*p,300,.22)},
 kunai:()=>{let p=rp();noise(.035,6500*p,4200,.13);tone(3100*p,2700*p,.07,'triangle',.035)},
 blades:()=>{let p=rp();noise(.05,4800*p,1500,.12);noise(.05,5600*p,1700,.1,.045);tone(2700*p,2300*p,.09,'triangle',.03,.045)},
 holy:()=>{let p=rp();tone(1046*p,0,.22,'sine',.05);tone(1568*p,0,.26,'sine',.035,.02);noise(.05,1300,400,.12)},
 wood:()=>{let p=rp();tone(420*p,190,.07,'triangle',.1);noise(.04,1100*p,400,.12)},
 fire:()=>{let p=rp();noise(.2,700*p,220,.18);noise(.12,2600*p,900,.06)},ice:()=>{let p=rp();tone(2600*p,3400*p,.08,'triangle',.035);tone(3900*p,3000*p,.12,'sine',.025,.03);noise(.06,7000,4000,.08)},
 bolt:()=>{let p=rp();noise(.1,7000*p,1800,.14);tone(1700*p,380,.09,'sawtooth',.03)},shadow:()=>{let p=rp();tone(330*p,110,.16,'triangle',.07);noise(.1,1800*p,400,.1)},nature:()=>{let p=rp();tone(760*p,420*p,.08,'triangle',.05);noise(.05,2200,900,.1)},
 arcane:()=>{let p=rp();tone(980*p,1460*p,.1,'triangle',.045);tone(1960*p,1300*p,.12,'sine',.025,.03)},time:()=>{let p=rp();tone(1400*p,700*p,.05,'square',.02);tone(1050*p,2100*p,.16,'sine',.04,.03)},
 wind:()=>noise(.12,1800*rp(),5200,.11),bone:()=>{let p=rp();tone(640*p,520*p,.04,'square',.03);tone(900*p,700*p,.05,'square',.025,.035);noise(.05,2400,900,.1)},
 bow:()=>{let p=rp();noise(.04,3000*p,1200,.14);tone(300*p,150,.07,'triangle',.08)},gun:()=>{noise(.05,3600*rp(),700,.18)},gear:()=>{let p=rp();tone(1900*p,1700*p,.06,'square',.025);noise(.05,3200,900,.14)},steel:()=>GFX_SND.sword(),blood:()=>{noise(.08,1400*rp(),250,.18)},
 pop:()=>{let p=rp();tone(520*p,120,.12,'sine',.12);tone(260*p,70,.16,'triangle',.08,.02);noise(.09,1500*p,350,.13)},
 dash:()=>{noise(.2,900,5200,.13);noise(.16,6500,2200,.07,.08);tone(240,900,.14,'triangle',.04)}}
let gfxSkill=false,gfxBodyT=0
{const H=SFX.hit,C=SFX.crit,W=SFX.swing
 const body=v=>{let n=performance.now();if(n-gfxBodyT<70)return;gfxBodyT=n;GFX_SND.body(v)}
 const wsnd=()=>{let wk=heroWK(),e=gfxJob().el;(gfxSkill||isShooter()&&wk!=='bow'&&wk!=='xbow'&&wk!=='gun'?GFX_SND[e]:GFX_SND[wk==='xbow'?'bow':wk]||GFX_SND[e])()}
 SFX.hit=()=>{if(!GFX.on)return H();body(.8);wsnd()}
 SFX.crit=()=>{if(!GFX.on)return C();gfxBodyT=0;body(1.35);wsnd();tone(1320*rp(),1980,.11,'triangle',.05,.02);noise(.12,2600,260,.14,.015)}
 SFX.swing=()=>{if(!GFX.on)return W();let wk=heroWK(),p=rp();if(wk==='glove')noise(.1,900*p,300,.12);else if(wk==='scythe')noise(.2,1700*p,320,.12);else if(wk==='kunai'||wk==='claw')noise(.08,4200*p,1200,.09);else if(wk==='spear')noise(.12,1400*p,3600,.1);else if(wk==='bow'||wk==='xbow'){tone(210*p,420,.06,'triangle',.07);noise(.09,3400*p,1400,.07)}else noise(.13,2600*p,500,.11)}
 SFX.pop=GFX_SND.pop;SFX.dash2=GFX_SND.dash}
// 遠程普攻的魔法彈跟著職業顏色（只換顏色，不動傷害）
{const _s=shoot;shoot=function(k){let n=spells.length;_s(k);if(GFX.on)for(let i=n;i<spells.length;i++)if(!spells[i].arrow&&!spells[i].gl)spells[i].color=gfxJob().c}}
