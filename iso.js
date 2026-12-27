// 斜俯視 2.5D 副本試玩（獨立頁面 iso.html，不影響主遊戲，也不讀寫存檔）
// 座標：x 往右、z 往鏡頭、y 往上，單位和主遊戲的像素相同。
// 角色、怪物、動作全部沿用 catkit.js / hero3d.js / world2.js 的 3D 模型與骨架。
const ease=n=>n*n*(3-2*n)
;(()=>{
const $=id=>document.getElementById(id),T=THREE,PI=Math.PI,TAU=PI*2,{sin,cos,hypot,atan2,min,max,abs,random:rnd,round}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),pick=a=>a[Math.floor(rnd()*a.length)],angd=(a,b)=>atan2(sin(a-b),cos(a-b))
const TOUCH=matchMedia('(pointer:coarse)').matches||/[?&]touch/.test(location.search)
if(TOUCH)document.body.classList.add('touch')
let ren
try{ren=new T.WebGLRenderer({canvas:$('world'),antialias:true})}catch(e){$('info').textContent='這個瀏覽器不支援 WebGL，沒辦法顯示 3D 畫面。';return}
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,50,6000),hud=$('hud'),g2=hud.getContext('2d')
R3={T};Cat.init()
// ---------- 光線 ----------
const hemi=new T.HemisphereLight(0xfff8f0,0x9a90b0,1.35),sun=new T.DirectionalLight(0xfff0dc,2.3),rimL=new T.DirectionalLight(0xbfd8ff,.7)
sun.castShadow=true;sun.shadow.mapSize.set(TOUCH?1024:2048,TOUCH?1024:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=2
Object.assign(sun.shadow.camera,{left:-900,right:900,top:900,bottom:-900,near:100,far:2600});rimL.position.set(-500,300,-600)
scene.add(hemi,sun,sun.target,rimL)
// 卡通材質換成有柔和明暗的材質（each=true 時每隻自己一份，才能單獨閃白）
const matC=new Map
function solid(root,each){let own=new Map;root.traverse(o=>{if(!o.isMesh||!o.material||!o.material.isMeshToonMaterial)return
  let src=o.material,C=each?own:matC,m=C.get(src);if(!m){m=new T.MeshStandardMaterial({vertexColors:src.vertexColors,color:src.color,map:src.map,side:src.side,roughness:.62,metalness:.02});C.set(src,m)}
  o.material=m;o.castShadow=true;o.receiveShadow=true});return [...own.values()]}
// ---------- 發光：場景先畫到高動態範圍畫布，把超過 1 的亮度暈開再疊回去 ----------
const HDR=(c,k)=>new T.Color(c).multiplyScalar(k)
const BL=(()=>{const rt=(s=0)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:s,depthBuffer:s>0}),full=rt(TOUCH?2:4),L=[0,1,2].map(()=>[rt(),rt()]),sc=new T.Scene,cm=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q)
 const M=(u,f)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f})
 const br=M({a:{value:null}},'uniform sampler2D a;void main(){vec3 c=texture2D(a,v).rgb;gl_FragColor=vec4(min(max(c-1.05,0.),vec3(1.5)),1.);}'),
  bl=M({a:{value:null},d:{value:new T.Vector2}},'uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,v).rgb*.227;c+=(texture2D(a,v+d*1.38).rgb+texture2D(a,v-d*1.38).rgb)*.316;c+=(texture2D(a,v+d*3.23).rgb+texture2D(a,v-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}'),
  co=M({a:{value:null},b:{value:null},c:{value:null},e:{value:null},w:{value:0}},'uniform sampler2D a,b,c,e;uniform float w;void main(){vec3 s=texture2D(a,v).rgb,g=texture2D(b,v).rgb*.42+texture2D(c,v).rgb*.4+texture2D(e,v).rgb*.42;vec3 o=max(s-1.,0.);s=min(s,1.)+min(dot(o,vec3(.06)),.5)+g;vec2 q=v-.5;s*=1.-dot(q,q)*.85;s=mix(s,vec3(1.),w);gl_FragColor=vec4(s,1.);\n#include <colorspace_fragment>\n}')
 const pass=(m,to)=>{q.material=m;ren.setRenderTarget(to);ren.render(sc,cm)}
 return {size(w,h){full.setSize(w,h);L.forEach((p,i)=>p.forEach(r=>r.setSize(max(2,w>>(i+2)),max(2,h>>(i+2)))))},
  draw(flash){ren.setRenderTarget(full);ren.render(scene,cam);let src=full;L.forEach((p,i)=>{if(!i){br.uniforms.a.value=src.texture;pass(br,p[0])}else{bl.uniforms.a.value=src.texture;bl.uniforms.d.value.set(0,0);pass(bl,p[0])}
    for(let k=0;k<2;k++){let W0=p[0].width,H0=p[0].height;bl.uniforms.a.value=p[0].texture;bl.uniforms.d.value.set((1+k)/W0,0);pass(bl,p[1]);bl.uniforms.a.value=p[1].texture;bl.uniforms.d.value.set(0,(1+k)/H0);pass(bl,p[0])}src=p[0]})
   Object.assign(co.uniforms.a,{value:full.texture});co.uniforms.b.value=L[0][0].texture;co.uniforms.c.value=L[1][0].texture;co.uniforms.e.value=L[2][0].texture;co.uniforms.w.value=flash;pass(co,null)}}})()
// 特效照亮周圍：固定幾盞燈輪流用（數量不變才不會重新編譯）
const lamps=[],dyn=[];for(let i=0;i<(TOUCH?2:3);i++){let l=new T.PointLight('#ffb35a',0,620,1);scene.add(l);lamps.push(l)}for(let i=0;i<(TOUCH?2:4);i++){let l=new T.PointLight('#fff',0,560,1);scene.add(l);dyn.push({l,t:-9,life:.1,p:0})}
let dynI=0
function lit(x,z,c,p,life,y=70){let d=dyn[dynI=(dynI+1)%dyn.length];d.l.color.set(c);d.l.position.set(x,y,z);d.t=clock;d.life=life;d.p=p*.17}
const GLOW=(c,k,o=1)=>new T.MeshBasicMaterial({color:HDR(c,k),transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false})
// ---------- 地面預警（圓、長條、環、扇形） ----------
const FLAT=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide})
let flatN=0
function flat(geo,c,o,x,z,ry=0,y=2){let m=new T.Mesh(geo,FLAT(c,o));m.rotation.set(-PI/2,0,ry);m.position.set(x,y+(flatN=(flatN+1)%20)*.12,z);m.renderOrder=2;scene.add(m);return m}
function kill(m){if(!m)return;scene.remove(m);m.traverse(o=>{if(o.geometry&&o.userData.own!==false)o.geometry.dispose()});if(m.material)m.material.dispose()}
let warns=[]
// k: circle{r} rect{len,w,a} ring{r0,r} fan{r,a,half}；hit(p) 在時間到時呼叫
function warn(o){o={t0:clock,col:'#ff3a5a',...o};let {x,z}=o,G
 if(o.k==='circle'){o.base=flat(new T.CircleGeometry(o.r,40),o.col,.2,x,z);o.edge=flat(new T.RingGeometry(o.r-5,o.r,48),o.col,.95,x,z);o.fill=flat(new T.CircleGeometry(o.r,40),o.col,.28,x,z)}
 else if(o.k==='ring'){o.base=flat(new T.RingGeometry(o.r0,o.r,56),o.col,.24,x,z);o.edge=flat(new T.RingGeometry(o.r0-5,o.r0,56),'#fff2a8',.95,x,z);o.edge2=flat(new T.RingGeometry(o.r-5,o.r,56),o.col,.9,x,z)}
 else if(o.k==='rect'){let mk=(w,op)=>{let g=new T.PlaneGeometry(o.len,w);g.translate(o.len/2,0,0);return flat(g,o.col,op,x,z,o.a)};o.base=mk(o.w,.22);o.fill=mk(o.w,.28);let e1=new T.PlaneGeometry(o.len,5);e1.translate(o.len/2,o.w/2,0);let e2=new T.PlaneGeometry(o.len,5);e2.translate(o.len/2,-o.w/2,0);o.edge=flat(e1,o.col,.95,x,z,o.a);o.edge2=flat(e2,o.col,.95,x,z,o.a)}
 else if(o.k==='fan'){let mk=(op)=>flat(new T.CircleGeometry(o.r,32,o.a-o.half,o.half*2),o.col,op,x,z);o.base=mk(.22);o.fill=mk(.28);o.edge=flat(new T.RingGeometry(o.r-5,o.r,32,1,o.a-o.half,o.half*2),o.col,.95,x,z)}
 warns.push(o);return o}
// 角度 a 是地面上的方向：(cos a, -sin a) = (dx, dz)
const dirA=(dx,dz)=>atan2(-dz,dx)
function inWarn(o,px,pz,pad=16){let dx=px-o.x,dz=pz-o.z,d=hypot(dx,dz)
 if(o.k==='circle')return d<o.r+pad*.5
 if(o.k==='ring')return d>o.r0+pad*.3&&d<o.r+pad*.5
 if(o.k==='rect'){let u=dx*cos(o.a)-dz*sin(o.a),v=dx*sin(o.a)+dz*cos(o.a);return u>-pad&&u<o.len+pad&&abs(v)<o.w/2+pad*.6}
 return d<o.r+pad*.5&&abs(angd(dirA(dx,dz),o.a))<o.half+.08}
function dropWarn(o){for(const k of ['base','edge','edge2','fill'])kill(o[k])}
// ---------- 場景 ----------
let world=null,blocks=[],flowersB=[],bushes=[],doors=[],bound={x:760,z0:-430,z1:380}
function clearWorld(){if(world){scene.remove(world);world.traverse(o=>{if(o.geometry)o.geometry.dispose()})}for(const b of bushes)kill(b.ring);for(const d of doors)kill(d.glow);for(const o of warns)dropWarn(o);for(const m of mobs)rmMob(m);for(const s of shots)kill(s.m);for(const f of fx)kill(f.m);for(const l of orbs)kill(l.m);mobs=[];shots=[];fx=[];orbs=[];warns=[];blocks=[];bushes=[];doors=[];world=new T.Group;scene.add(world)}
function seeded(n){return()=>(n=n*16807%2147483647)/2147483647}
function skyTex(a,b){let c=document.createElement('canvas');c.width=2;c.height=128;let g=c.getContext('2d'),r=g.createLinearGradient(0,0,0,128);r.addColorStop(0,a);r.addColorStop(1,b);g.fillStyle=r;g.fillRect(0,0,2,128);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
// 燈籠：木桿＋會發光的燈，每盞配一個真的光源
function lantern(L,c='#ffb35a'){lamps.forEach((l,i)=>{let p=L[i];if(!p){l.intensity=0;return}l.color.set(c);l.intensity=300;l.position.set(p[0],150,p[1])})
 for(const [x,z] of L){Cat.add(world,new T.CylinderGeometry(6,8,150,8),'#5a3a2a',x,75,z,1);Cat.add(world,new T.BoxGeometry(44,8,44),'#5a3a2a',x,176,z,1);Cat.add(world,new T.BoxGeometry(34,6,34),'#5a3a2a',x,132,z,1);let m=new T.Mesh(new T.CylinderGeometry(15,15,36,8),new T.MeshBasicMaterial({color:HDR(c,2.6),fog:false}));m.position.set(x,154,z);world.add(m)}}
function buildGarden(trap){clearWorld();scene.background=skyTex('#141a44','#2a3a6a');scene.fog=new T.Fog('#1c2a52',1500,3000);hemi.color.set('#93a8ff');hemi.groundColor.set('#2c4a58');hemi.intensity=.62;sun.color.set('#9ab4ff');sun.intensity=.95;lantern([[-600,-350],[600,-350],[-660,250]])
 let R=seeded(trap?77:41),A=(...a)=>Cat.add(world,...a),B=(...a)=>Cat.ball(world,...a)
 A(new T.BoxGeometry(5200,60,4200),'#86d058',0,-30,-300,0)
 // 草地色塊與石板路
 for(let i=0;i<46;i++)A(new T.CylinderGeometry(60+R()*110,60+R()*110,1.6,20),i%2?'#7ac84e':'#96dc68',(R()-.5)*2600,.2+i*.012,-1000+R()*1700,0)
 for(let i=-24;i<=24;i++){let z=sin(i*.42)*120;A(new T.CylinderGeometry(33,35,5,14),'#efe0b8',i*66,2,z,.8);A(new T.CylinderGeometry(25,27,5,12),'#e4d2a2',i*66+32,2,z+58,.8)}
 for(let i=0;i<150;i++){let fx0=(R()-.5)*2500,fz=-900+R()*1450;if(abs(fz-sin(fx0/66*.42)*120-28)<85)continue;let c=['#ff9ac8','#ffffff','#ffd84a','#c8a8ff'][i&3];A(Cat.caps(1.8,16),'#4a9a3a',fx0,9,fz,0);for(let k=0;k<5;k++)B(c,fx0+cos(k*1.257)*7,22,fz+sin(k*1.257)*7,5.6,3,5.6,0);B('#ffcf3a',fx0,24,fz,4,3,4,0)}
 for(let i=0;i<130;i++){let gx=(R()-.5)*2600,gz=-900+R()*1500;for(let k=-1;k<=1;k++)A(new T.ConeGeometry(3,20+R()*10,4),k?'#5ab03a':'#6ac44a',gx+k*6,9,gz+k*2,0,{r:[0,0,-k*.3]})}
 // 外圍：樹、花叢、木柵欄
 const tree=(x,z,s)=>{A(Cat.caps(14*s,110*s),'#9a6a3a',x,58*s,z,1.2);for(const [a,b,c,r,q] of [[0,170,0,78,'#6cc85a'],[-50,138,18,50,'#7cd868'],[50,144,10,54,'#5cb84c'],[8,205,6,46,'#8ae274']])B(q,x+a*s,b*s,z+c*s,r*s,r*.84*s,r*.9*s,1.5);for(let k=0;k<4;k++)B('#ffb0d8',x+(R()-.5)*110*s,(140+R()*70)*s,z+62*s,7,7,7,.5)}
 for(let i=-8;i<=8;i++){tree(i*190+R()*50,-760-R()*150,1+R()*.35);if(i%2)tree(i*200,-1080-R()*120,1.4)}
 for(const s of [-1,1])for(let i=0;i<6;i++)tree(s*(1010+R()*160),-560+i*230,1+R()*.3)
 for(let i=-9;i<=9;i++){A(new T.BoxGeometry(14,58,14),'#b07a48',i*90,29,-520,1);if(i<9)for(const h of [22,44])A(new T.BoxGeometry(84,9,8),'#c8925a',i*90+45,h,-520,.8)}
 for(const s of [-1,1])for(let i=0;i<9;i++){B(i%2?'#5ab83a':'#6ac84a',s*(850+(i%2)*22),24,-430+i*104,52,40,50,1.3);B('#ffb0d8',s*(830),52,-430+i*104,7,7,7,.4)}
 for(let i=-8;i<=8;i++)B(i%2?'#5ab83a':'#6ac84a',i*106,14,478,58,30,38,1.3)
 // 場內障礙：石頭與樹樁（會擋路，也擋得住首領以外的怪）
 for(const [x,z,r] of trap?[[-300,-190,44],[330,150,40]]:[[-380,-200,46],[420,-120,42],[60,230,38]]){B('#a8a49a',x,r*.5,z,r,r*.8,r*.9,1.4);B('#bcb8ac',x+r*.55,r*.32,z+r*.3,r*.55,r*.5,r*.5,1.2);B('#7ac84a',x-4,r*1.18,z,r*.6,r*.2,r*.5,0);blocks.push({x,z,r:r+8})}
 // 貓薄荷花叢：會噴花粉
 for(const [x,z] of trap?[[-480,120],[0,-60],[470,-220]]:[[-120,-40]]){for(let i=0;i<7;i++)B(i%2?'#5aa83a':'#7ac84a',x+cos(i*.9)*26,20+(i%3)*8,z+sin(i*.9)*22,26,22,24,1.1);for(let i=0;i<8;i++)B('#d8a8ff',x+cos(i*.785)*30,48+(i%2)*8,z+sin(i*.785)*24,7,7,7,.5);bushes.push({x,z,r:165,next:clock+3+rnd()*4,charge:0,ring:null})}
 Cat.bake(world);solid(world);world.traverse(o=>{if(o.isMesh)o.castShadow=true})}
function buildTemple(){clearWorld();scene.background=skyTex('#120e30','#3a2a6a');scene.fog=new T.Fog('#221a4a',1500,2900);hemi.color.set('#a89aff');hemi.groundColor.set('#3a2a6a');hemi.intensity=.6;sun.color.set('#b8b0ff');sun.intensity=.95;lantern([[-640,-400],[640,-400],[-700,300]],'#7ae0ff')
 let A=(...a)=>Cat.add(world,...a),B=(...a)=>Cat.ball(world,...a)
 for(let i=-9;i<=9;i++)for(let j=-7;j<=5;j++)A(new T.BoxGeometry(148,40,148),(i+j)&1?'#d8c8f4':'#c4b2ea',i*150,-20,j*150,.9)
 for(const [r,c] of [[300,'#ffe27a'],[286,'#c4b2ea'],[180,'#ffe27a'],[168,'#d0bef0']])A(new T.CylinderGeometry(r,r,2,56),c,0,.6+(300-r)*.004,-40,0)
 A(Cat.starG(150,.42),'#ffe27a',0,2.4,-40,0,{r:[-PI/2,0,0]})
 A(new T.BoxGeometry(3200,640,60),'#8a74c0',0,260,-760,1)
 for(let i=-6;i<=6;i++){A(new T.CylinderGeometry(32,38,470,14),'#f0e8ff',i*230,235,-620,1.3);A(new T.BoxGeometry(100,26,100),'#ffe27a',i*230,14,-620,1.2);B('#ffe27a',i*230,486,-620,26,26,26,1)}
 for(const s of [-1,1])for(let i=0;i<4;i++){A(new T.CylinderGeometry(28,33,330,14),'#f0e8ff',s*890,165,-420+i*270,1.3);A(new T.OctahedronGeometry(26),'#8ae8ff',s*890,366,-420+i*270,1)}
 for(let i=-6;i<=6;i++)A(new T.BoxGeometry(150,34,30),'#a894dc',i*150,17,470,1)
 Cat.bake(world);solid(world)}
// ---------- 狀態 ----------
let clock=0,punch=0,wflash=0,running=false,W=1280,H=720,shake=0,stopT=0,mobs=[],shots=[],fx=[],orbs=[],nums=[],parts=[],room=null,run=null,msg='',msgT=0,camX=0,camZ=0,ended=false
let P,hero,keys={},stick=null,mouse={x:0,y:0,on:false},hold={}
const CLS={job:'moonfang',tier:3}
const DEF={hp:1000,atk:62,speed:345,crit:.15}
const SK={V:{n:'千刃月牙',cd:.75},Q:{n:'月蝕連斬',cd:3},E:{n:'影牙斷首',cd:7},X:{n:'翻滾',cd:.65},H:{n:'貓罐頭',cd:1}}
const BLESS=[{k:'dmg',n:'利爪',d:'所有傷害 +30%'},{k:'multi',n:'多一隻貓',d:'千刃月牙多射兩發'},{k:'dash',n:'翻滾爆破',d:'翻滾結束時在腳下爆炸'},{k:'leech',n:'吸血爪',d:'造成傷害的 3% 變成生命'},{k:'cd',n:'時間貓',d:'技能冷卻 −35%'},{k:'spd',n:'貓步',d:'移動速度 +20%'},{k:'crit',n:'貓眼',d:'暴擊率 +20%'}]
const has=k=>run&&run.bless.includes(k)
function say(s,t=2){msg=s;msgT=clock+t}
function newRun(){run={i:0,t0:clock,bless:[],hits:0,kills:0,pots:3};P={x:0,z:260,vx:0,vz:0,h:PI,hp:DEF.hp,inv:0,dash:0,dx:0,dz:0,act:null,combo:0,comboT:0,stride:0,cd:{V:0,Q:0,E:0,X:0,H:0},queue:null,buff:0,dead:false};ended=false;enter('fight')}
function enter(type){room={type,wave:0,state:'fight',t0:clock}
 if(type==='boss')buildTemple();else buildGarden(type==='trap')
 P.x=0;P.z=290;P.h=PI;P.vx=P.vz=0;P.act=null;camX=P.x;camZ=70;nums=[];parts=[]
 if(type==='fight'){wave();say('第 1 間・戰鬥房',2.4)}
 else if(type==='elite'){spawn('golem',0,-200,{elite:1,name:'岩石大貓衛',hp:2600,dmg:120,r:62,s:.95,speed:95});for(const s of [-1,1])spawn('shroom',s*260,-120);spawn('butterfly',0,-330,{heal:1,name:'治癒花精',hp:260,speed:120,r:26,s:.9});say('第 2 間・精英房',2.4)}
 else if(type==='trap'){wave();say('第 2 間・機關房：把怪引到花叢旁，花粉會讓牠們暈倒',4)}
 else{boss=spawn('knight',0,-230,{boss:1,name:'影貓試煉官',hp:9000,dmg:150,r:58,s:1.75,speed:150});boss.next=clock+2.2;say('首領房・影貓試煉官',2.6)}
 ui()}
let boss=null
function wave(){room.wave++;let n=room.wave===1?6:8,T0=room.type==='trap'?['slime','bee','shroom','slime']:['shroom','slime','bee']
 for(let i=0;i<n;i++){let a=i/n*TAU+rnd()*.4,x=clamp(cos(a)*560,-690,690),z=clamp(sin(a)*360-60,-390,300);if(hypot(x-P.x,z-P.z)<230){x=-x;z=-abs(z)}spawn(T0[i%T0.length],x,z)}
 if(room.wave===2)spawn('butterfly',0,-360,{heal:1,name:'治癒花精',hp:240,speed:120,r:26,s:.9})
 if(room.wave>1)say('第 '+room.wave+' 波')}
// ---------- 怪物 ----------
const MK={shroom:{hp:210,dmg:55,speed:135,r:32,s:.95},slime:{hp:250,dmg:65,speed:120,r:36,s:.95},bee:{hp:150,dmg:45,speed:165,r:26,s:.85,fly:46},golem:{hp:2600,dmg:120,speed:95,r:62,s:.95},butterfly:{hp:240,dmg:0,speed:120,r:26,s:.9,fly:34},knight:{hp:9000,dmg:150,speed:150,r:58,s:1.7}}
const proto={}
function spawn(type,x,z,o={}){let g=new T.Group,k=proto[type]??=mobModel(type,false),b=k.clone();g.add(b);scene.add(g)
 let m={type,x,z,h:0,...MK[type],...o,g,b,born:clock,act:null,next:clock+1+rnd()*1.5,hit:-9,kx:0,kz:0,daze:0,ph:rnd()*9};m.mats=solid(g,true);m.max=m.hp;g.position.set(x,0,z);mobs.push(m);puff(x,30,z,'#ffffff',8,120);return m}
function rmMob(m){scene.remove(m.g);for(const q of m.mats)q.dispose()}
function hurtMob(m,n,o={}){if(m.hp<=0||clock-m.born<.25)return false
 let c=0,sum=0,base=n*(has('dmg')?1.3:1)*(clock<P.buff?1.2:1)*(m.daze>clock?1.3:1)/2;if(clock-(m.stT||-9)>.55)m.st=0;m.stT=clock
 let N=o.one?1:2;if(N===1)base*=2;for(let i=0;i<N;i++){let k=rnd()<DEF.crit+(has('crit')?.2:0)+(o.crit||0),v=round(base*(.88+rnd()*.24)*(k?1.8:1));if(k)c=1;sum+=v;m.st=(m.st||0)%5+1;for(let j=nums.length-1;j>=0;j--)if(nums[j].m===m&&nums[j].st===m.st)nums.splice(j,1);nums.push({m,x:m.x,y:m.boss?250:m.elite?200:105,z:m.z,n:v,t:clock+i*.05,c:k,st:m.st})}if(nums.length>90)nums.splice(0,nums.length-90)
 n=sum;m.hp-=n;m.hit=clock
 let dx=m.x-(o.x??P.x),dz=m.z-(o.z??P.z),d=hypot(dx,dz)||1,k=(o.k??240)*(m.boss?0:m.elite?.15:1);m.kx+=dx/d*k;m.kz+=dz/d*k
 impact(m.x-dx/d*m.r*.5,m.boss?90:52,m.z-dz/d*m.r*.5,c?'#ffc23a':'#ff6ab8',c?125:88);for(let i=0;i<(c?12:7);i++)spark(m.x,50,m.z,c?'#ffc23a':'#ff8ad0',dx/d*300,dz/d*300);if(c)punch=max(punch,.6);if(has('leech'))P.hp=min(DEF.hp,P.hp+n*.03);sfx(c?'crit':'hit')
 if(m.hp<=0){run.kills++;burst(m);fxRing(m.x,m.z,m.r*2.2,(GOO[m.type]||['#fff'])[0],.32);lit(m.x,m.z,(GOO[m.type]||['#fff'])[0],1300,.25);shake=max(shake,5);if(m.boss)bossDown(m)
  else{sfx('pop');if(rnd()<.16)orbs.push({x:m.x,z:m.z,t:clock,m:orbMesh(m.x,m.z)})}}
 return true}
function orbMesh(x,z){let m=new T.Mesh(new T.SphereGeometry(12,14,10),new T.MeshBasicMaterial({color:HDR('#ff5a7a',1.9)}));m.position.set(x,22,z);m.castShadow=true;scene.add(m);return m}
function hurtMe(n,x,z){if(P.dead||P.inv>clock||P.dash>0)return false
 P.hp-=round(n);P.inv=clock+.75;run.hits++;shake=max(shake,9);nums.push({x:P.x,y:140,z:P.z,n:round(n),t:clock,me:1});sfx('hurt');$('flash').style.opacity=.35;setTimeout(()=>$('flash').style.opacity=0,90)
 if(!P.act||P.act.k!=='E'){let dx=P.x-x,dz=P.z-z,d=hypot(dx,dz)||1;P.vx=dx/d*260;P.vz=dz/d*260}
 if(P.hp<=0){P.hp=0;P.dead=true;P.act=null;setTimeout(()=>finish(false),900)}
 return true}
function mobAI(m,dt){
 let dx=P.x-m.x,dz=P.z-m.z,d=hypot(dx,dz)||1
 m.x+=m.kx*dt;m.z+=m.kz*dt;m.kx*=1-min(1,dt*9);m.kz*=1-min(1,dt*9)
 if(m.daze>clock||P.dead)return
 let want=atan2(dx,dz);if(!m.act)m.h+=angd(want,m.h)*min(1,dt*8)
 const go=(sx,sz,v)=>{m.x+=sx*v*dt;m.z+=sz*v*dt;m.mv=clock}
 if(m.boss)return bossAI(m,dt,dx,dz,d)
 if(m.act){let A=m.act,u=(clock-A.t0)/(A.hit-A.t0)
  if(A.k==='leap'&&!A.done){let e=clamp((u-.45)/.55);m.x=A.x0+(A.tx-A.x0)*e;m.z=A.z0+(A.tz-A.z0)*e;m.hop=sin(e*PI)*90}
  if(A.k==='rush'&&!A.done&&u>=1){m.x=A.x0+(A.tx-A.x0)*min(1,(clock-A.hit)/.16);m.z=A.z0+(A.tz-A.z0)*min(1,(clock-A.hit)/.16)}
  if(clock>A.end){m.act=null;m.hop=0;m.next=clock+(m.elite?1.3:1.5)+rnd()*.9}return}
 if(m.heal){// 治癒花精：躲著玩家，替同伴補血
  if(d<320)go(-dx/d,-dz/d,m.speed);if(clock>m.next){m.next=clock+3.4;let n=0;for(const o of mobs)if(o!==m&&o.hp>0&&o.hp<o.max&&hypot(o.x-m.x,o.z-m.z)<420&&n<4){o.hp=min(o.max,o.hp+o.max*.16);beam(m,o);n++}if(n)nums.push({x:m.x,y:140,z:m.z,n:'補血',t:clock,heal:1})}return}
 if(m.type==='bee'){let k=d<230?-1:d>360?1:0;go(dx/d*k-dz/d*.45*(m.ph>4?1:-1),dz/d*k+dx/d*.45*(m.ph>4?1:-1),m.speed*.75)
  if(clock>m.next&&d<620){m.act={k:'shot',t0:clock,hit:clock+.45,end:clock+.6};let a=atan2(dx,dz);setT(.45,()=>{if(m.hp>0)shoot(m.x,m.z,a,330,m.dmg)})}return}
 if(d>m.r+58)go(dx/d,dz/d,m.speed*min(1,(clock-m.born)*1.5))
 if(clock<m.next)return
 if(m.elite){if(d<200){m.act={k:'slam',t0:clock,hit:clock+.95,end:clock+1.35};warn({k:'circle',x:m.x,z:m.z,r:190,hit:clock+.95,dmg:m.dmg,own:m})}
  else if(d<700){let a=dirA(dx,dz),L=520;m.act={k:'rush',t0:clock,hit:clock+.9,end:clock+1.3,x0:m.x,z0:m.z,tx:clamp(m.x+cos(a)*L,-bound.x,bound.x),tz:clamp(m.z-sin(a)*L,bound.z0,bound.z1)};warn({k:'rect',x:m.x,z:m.z,a,len:L,w:130,hit:clock+.9,dmg:m.dmg,own:m})}return}
 if(m.type==='slime'&&d<330){m.act={k:'leap',t0:clock,hit:clock+.85,end:clock+1.15,x0:m.x,z0:m.z,tx:P.x,tz:P.z};warn({k:'circle',x:P.x,z:P.z,r:72,hit:clock+.85,dmg:m.dmg,own:m})}
 else if(d<m.r+72){let a=dirA(dx,dz);m.act={k:'swing',t0:clock,hit:clock+.6,end:clock+.95};warn({k:'fan',x:m.x,z:m.z,r:128,a,half:.62,hit:clock+.6,dmg:m.dmg,own:m})}}
// ---------- 首領：六種招式，都有地面預警 ----------
function bossAI(m,dt,dx,dz,d){let ph=m.hp<m.max*.5,K=ph?.82:1,A=m.act
 if(ph&&!m.ph2){m.ph2=1;say('影貓試煉官狂暴了！',2.4);shake=16;for(const s of [-1,1])spawn('shroom',s*300,-260);fxRing(m.x,m.z,320,'#c86aff',.5)}
 if(!A){let sp=m.speed*(ph?1.25:1);if(d>150){m.x+=dx/d*sp*dt;m.z+=dz/d*sp*dt;m.mv=clock}
  if(clock<m.next)return
  let L=['dash','stars','leap','ring','cross',...(d<220?['fan','fan']:[])].filter(k=>k!==m.last),k=pick(L);m.last=k
  let t=clock,a=dirA(dx,dz)
  if(k==='dash'){let n=ph?3:2;A={k,end:t+.9*K+(n-1)*.62*K+.5,list:[]};for(let i=0;i<n;i++)setT(i*.62*K,()=>{if(m.hp<=0)return;let a=dirA(P.x-m.x,P.z-m.z),L=640,x0=m.x,z0=m.z,tx=clamp(x0+cos(a)*L,-bound.x,bound.x),tz=clamp(z0-sin(a)*L,bound.z0,bound.z1);m.h=atan2(cos(a),-sin(a));m.wind=clock;m.windE=clock+.55*K;warn({k:'rect',x:x0,z:z0,a,len:L,w:120,hit:clock+.55*K,dmg:m.dmg,own:m,then(){m.slide={t0:clock,x0,z0,tx,tz};shake=max(shake,7);slash(x0+(tx-x0)/2,z0+(tz-z0)/2,a,200,'#c86aff',.3)}})})}
  else if(k==='stars'){let n=ph?9:6;A={k,end:t+1.9*K};m.wind=t;m.windE=t+1.2*K;for(let i=0;i<n;i++)setT(i*.09,()=>{let far=i%3?1:0,r0=far*(120+rnd()*240),q=rnd()*TAU;warn({k:'circle',x:clamp(P.x+cos(q)*r0,-bound.x,bound.x),z:clamp(P.z+sin(q)*r0,bound.z0,bound.z1),r:88,hit:clock+1.05*K,dmg:m.dmg*.8,col:'#b45aff',star:1})})}
  else if(k==='leap'){A={k,t0:t,hit:t+1.15*K,end:t+1.6*K,x0:m.x,z0:m.z,tx:P.x,tz:P.z};warn({k:'circle',x:P.x,z:P.z,r:ph?235:205,hit:A.hit,dmg:m.dmg*1.2,own:m,big:1})}
  else if(k==='ring'){A={k,end:t+1.9*K};m.wind=t;m.windE=t+1.25*K;warn({k:'ring',x:m.x,z:m.z,r0:165,r:620,hit:t+1.25*K,dmg:m.dmg*1.1,own:m,col:'#ff6a3a',big:1});say('靠近首領！圈內是安全的',1.4)}
  else if(k==='cross'){A={k,end:t+(ph?2.5:1.7)*K};m.wind=t;m.windE=t+1*K;const X=o=>{for(let i=0;i<4;i++)warn({k:'rect',x:m.x,z:m.z,a:o+i*PI/2,len:900,w:110,hit:clock+1*K,dmg:m.dmg,own:m})};X(a);if(ph)setT(.85*K,()=>{if(m.hp>0)X(a+PI/4)})}
  else{A={k,end:t+1.2*K};m.wind=t;m.windE=t+.65*K;warn({k:'fan',x:m.x,z:m.z,r:300,a,half:1.05,hit:t+.65*K,dmg:m.dmg,own:m,then(){slash(m.x,m.z,a,290,'#ff6a8a',.28)}})}
  m.act=A;return}
 if(A.k==='leap'){let u=clamp((clock-A.t0)/(A.hit-A.t0)),e=clamp((u-.25)/.75);m.x=A.x0+(A.tx-A.x0)*e;m.z=A.z0+(A.tz-A.z0)*e;m.hop=sin(e*PI)*330}
 if(clock>A.end){m.act=null;m.hop=0;m.next=clock+(ph?.7:1.15)}}
function bossDown(m){say('通關！',3);sfx('win');shake=22;stopT=.12;for(const o of warns)dropWarn(o);warns=[];for(const o of mobs)if(o!==m)o.hp=0;for(const s of shots)kill(s.m);shots=[];run.time=clock-run.t0;setTimeout(()=>finish(true),1500)}
// ---------- 計時器（跟著遊戲時間走，暫停時不會跑） ----------
let timers=[]
function setT(s,f){timers.push({t:clock+s,f,r:room})}
// ---------- 投射物 ----------
function shoot(x,z,h,v,dmg){let m=new T.Mesh(new T.SphereGeometry(13,12,8),new T.MeshBasicMaterial({color:HDR('#ffb02a',2.4)}));m.position.set(x,48,z);m.castShadow=true;scene.add(m);shots.push({m,x,z,vx:sin(h)*v,vz:cos(h)*v,end:clock+3,dmg,foe:1,r:20})}
function moon(h,mul){let R=moonGeo(18,58,-1.35,2.7),m=new T.Mesh(R,GLOW('#ff4aa0',1.4,.9));m.rotation.set(-PI/2,0,h-PI/2);m.position.set(P.x+sin(h)*40,46,P.z+cos(h)*40);m.renderOrder=3
 let c=new T.Mesh(moonGeo(42,56,-1.05,2.1),GLOW('#ffffff',1.8,.95));c.position.z=1;m.add(c);scene.add(m);shots.push({m,x:m.position.x,z:m.position.z,vx:sin(h)*760,vz:cos(h)*760,end:clock+.72,mul,r:46,pierce:3,seen:new Set})}
// ---------- 特效 ----------
function slash(x,z,a,r,col,life=.2,half=1.15){for(const [r0,r1,c,k,o,L] of [[.34,1,col,.35,.6,1.5],[.7,.98,col,1.5,.8,1.1],[.86,.95,'#ffffff',1.9,1,.8]]){let m=flat(moonGeo(r*r0,r*r1,a-half,half*2),c,o,x,z,0,36);m.material.dispose();m.material=GLOW(c,k,o);m.renderOrder=4;fx.push({m,t:clock,life:life*L,o,grow:.35})}
 lit(x+cos(a)*r*.6,z-sin(a)*r*.6,col,900,life+.12);for(let i=0;i<9;i++){let q=a-half+rnd()*half*2;spark(x+cos(q)*r*.9,40,z-sin(q)*r*.9,col,cos(q+1.4)*210,-sin(q+1.4)*210)}}
// 兩頭尖、中間厚的月牙
function moonGeo(r0,r1,a,w){const n=28,p=[],ix=[];for(let i=0;i<=n;i++){let u=i/n,q=a+w*u,k=Math.pow(sin(u*PI),.6),m=r1-(r1-r0)*k;p.push(cos(q)*m,sin(q)*m,0,cos(q)*r1,sin(q)*r1,0);if(i<n){let b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g}
function spark(x,y,z,c,vx,vz,n=1){for(let i=0;i<n;i++)parts.push({x,y,z,vx:vx+(rnd()-.5)*120,vz:vz+(rnd()-.5)*120,vy:30+rnd()*110,t:clock,life:.35+rnd()*.5,s:2+rnd()*2.6,c,g:3.2,air:1})}
// 閃電：每隔幾格重新扭一次，最後變細散掉
function bolt(x0,z0,x1,z1,c,life=.45,w=7,y=44){const n=max(5,round(hypot(x1-x0,z1-z0)/38)),pos=new Float32Array((n+1)*6),ix=[];for(let i=0;i<n;i++){let b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}
 let g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(ix);let m=new T.Mesh(g,GLOW(c,2.6));m.frustumCulled=false;m.renderOrder=5;scene.add(m);let L=hypot(x1-x0,z1-z0)||1,nx=-(z1-z0)/L,nz=(x1-x0)/L,f={m,t:clock,life,o:1,grow:0,last:-9}
 f.upd=u=>{if(clock-f.last<.045)return;f.last=clock;for(let i=0;i<=n;i++){let k=i/n,j=i&&i<n?(rnd()-.5)*(26+u*30):0,q=w*(1-u)*(.5+rnd()*.6),px=x0+(x1-x0)*k+nx*j,pz=z0+(z1-z0)*k+nz*j,py=y+(rnd()-.5)*14;pos.set([px+nx*q/2,py,pz+nz*q/2,px-nx*q/2,py,pz-nz*q/2],i*6)}g.attributes.position.needsUpdate=true};f.upd(0);fx.push(f)}
// 衝刺亮帶：跟著角色拉長，結束後收細
function streak(x0,z0,c){let mk=(c,k,w)=>{let m=new T.Mesh(new T.PlaneGeometry(1,1),GLOW(c,k,.9));m.rotation.set(-PI/2,0,0);m.renderOrder=4;scene.add(m);return {m,w}},A=[mk(c,.6,104),mk(c,1.8,46),mk('#ffffff',2,10)],f={x:x0,z:z0,x1:x0,z1:z0,live:1}
 for(const a of A)fx.push({m:a.m,t:clock,life:.5,o:.9,grow:0,upd(u){if(f.live){f.x1=P.x;f.z1=P.z}let L=hypot(f.x1-f.x,f.z1-f.z)+30;a.m.position.set((f.x+f.x1)/2,38,(f.z+f.z1)/2);a.m.rotation.z=dirA(f.x1-f.x,f.z1-f.z);a.m.scale.set(L,a.w*(u<.5?1:max(.01,1-(u-.5)*2)),1)},raw:1})
 return f}
// 命中：白色十字星芒
const starShape=(()=>{let s=new T.Shape;for(let i=0;i<8;i++){let a=i*PI/4,r=i%2?.1:1;s[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}s.closePath();return new T.ShapeGeometry(s)})()
function impact(x,y,z,c,s){for(const [k,q,col,r] of [[1,2.4,'#ffffff',0],[.7,1.8,c,PI/4]]){let m=new T.Mesh(starShape,GLOW(col,q));m.userData.own=false;m.position.set(x,y,z);m.rotation.set(-.72,0,r+rnd()*.7);m.renderOrder=6;scene.add(m);fx.push({m,t:clock,life:.17,o:1,raw:1,upd(u){let g=s*k*(.55+.6*ease(clamp(u*3)))*(1-u*.4);m.scale.set(g*1.25,g,1)}})}lit(x,z,c,1100,.14)}
// 怪物爆開：變成自己顏色的小顆粒，落地彈一下
const GOO={shroom:['#ff6a5a','#fff0d8'],slime:['#5ae07a','#b8ffa0'],bee:['#ffd23a','#fff4b0'],butterfly:['#c8a0ff','#ff9ad8'],golem:['#8a9a80','#5affd8'],knight:['#a86aff','#ff5a8a']}
function burst(m){for(let i=0;i<(m.elite||m.boss?60:22);i++){let a=rnd()*TAU,q=(m.elite?320:210)*(.25+rnd());parts.push({x:m.x+cos(a)*12,y:30+rnd()*40,z:m.z+sin(a)*12,vx:cos(a)*q,vz:sin(a)*q,vy:150+rnd()*260,t:clock,life:.7+rnd()*.6,s:4+rnd()*8,c:pick(GOO[m.type]||['#fff']),g:1.25,ball:1})}}
function fxRing(x,z,r,col,life){let m=flat(new T.RingGeometry(r*.86,r,48),col,.9,x,z,0,4);m.material.dispose();m.material=GLOW(col,1.3,.8);fx.push({m,t:clock,life,o:.9,grow:1})}
function beam(a,b){let L=hypot(b.x-a.x,b.z-a.z),g=new T.PlaneGeometry(L,9);g.translate(L/2,0,0);let m=flat(g,'#7aff9a',.9,a.x,a.z,dirA(b.x-a.x,b.z-a.z),55);fx.push({m,t:clock,life:.5,o:.9,grow:0})}
const PN=TOUCH?420:700,pGeo=new T.IcosahedronGeometry(1,0),pMesh=new T.InstancedMesh(pGeo,new T.MeshBasicMaterial(),PN),pM=new T.Matrix4,pCol=new T.Color;pMesh.frustumCulled=false;scene.add(pMesh);for(let i=0;i<PN;i++)pMesh.setColorAt(i,pCol)
function puff(x,y,z,c,n,v){for(let i=0;i<n;i++){let a=rnd()*TAU,q=v*(.4+rnd()*.8);parts.push({x,y,z,vx:cos(a)*q,vz:sin(a)*q,vy:80+rnd()*v,t:clock,life:.35+rnd()*.35,s:4+rnd()*6,c})}if(parts.length>PN)parts.splice(0,parts.length-PN)}
// ---------- 玩家 ----------
function moveDir(){let x=(keys.R?1:0)-(keys.L?1:0),z=(keys.D?1:0)-(keys.U?1:0);if(stick){x+=stick.x;z+=stick.z}let l=hypot(x,z);return l>1?[x/l,z/l]:[x,z]}
function nearest(r,h,half=PI){let b=null,bd=1e9;for(const m of mobs)if(m.hp>0){let dx=m.x-P.x,dz=m.z-P.z,d=hypot(dx,dz)-m.r;if(d>r)continue;let q=abs(angd(atan2(dx,dz),h));if(q>half)continue;let s=d+q*90;if(s<bd){bd=s;b=m}}return b}
// 出手方向：電腦用滑鼠按時朝游標；其他時候自動對準附近的怪，沒有怪就朝面向
function aim(r,byMouse){if(byMouse&&mouse.on){let q=ground(mouse.x,mouse.y);if(q)return atan2(q.x-P.x,q.z-P.z)}
 let [mx,mz]=moveDir(),h=hypot(mx,mz)>.2?atan2(mx,mz):P.h,m=nearest(r,h,1.3)||nearest(r*.7,h);return m?atan2(m.x-P.x,m.z-P.z):h}
const ray=new T.Raycaster,plane=new T.Plane(new T.Vector3(0,1,0),0)
function ground(sx,sy){ray.setFromCamera({x:sx/W*2-1,y:1-sy/H*2},cam);let v=new T.Vector3;return ray.ray.intersectPlane(plane,v)}
function act(k,byMouse){if(!running||P.dead)return
 if(k==='X'){if(clock<P.cd.X||P.dash>0)return;let [x,z]=moveDir(),h=hypot(x,z)>.2?atan2(x,z):P.h;P.dash=.27;P.dx=sin(h)*980;P.dz=cos(h)*980;P.h=h;P.act=null;P.cd.X=clock+SK.X.cd;P.inv=max(P.inv,clock+.4);puff(P.x,12,P.z,'#ffffff',7,120);sfx('dash');return}
 if(k==='H'){if(run.pots>0&&clock>=P.cd.H&&P.hp<DEF.hp){run.pots--;P.cd.H=clock+1;P.hp=min(DEF.hp,P.hp+400);nums.push({x:P.x,y:140,z:P.z,n:'+400',t:clock,heal:1});puff(P.x,50,P.z,'#8affb0',12,130);sfx('heal')}return}
 if(k==='U'){for(const d of doors)if(hypot(d.x-P.x,d.z-P.z)<120)return useDoor(d);return}
 // 動作中或翻滾中：先記住，接得上時馬上出手
 if(P.dash>0||(P.act&&clock<P.act.free)){P.queue={k,t:clock+.3,byMouse};return}
 start(k,byMouse)}
function start(k,byMouse){P.queue=null
 if(k!=='Z'&&clock<P.cd[k])return
 let c=has('cd')?.65:1
 if(k==='Z'){P.combo=clock<P.comboT?(P.combo+1)%4:0;let i=P.combo,len=[.3,.3,.34,.5][i];P.h=aim(230,byMouse);P.act={k,i,t0:clock,len,at:len*.36,free:clock+len*.62,byMouse};P.comboT=clock+len+.35;let v=[150,150,210,300][i];P.vx=sin(P.h)*v;P.vz=cos(P.h)*v;sfx('swing')}
 else if(k==='V'){P.h=aim(640,byMouse);P.cd.V=clock+SK.V.cd*c;P.act={k,t0:clock,len:.36,at:.12,free:clock+.24};sfx('swing')}
 else if(k==='Q'){P.h=aim(420,byMouse);P.cd.Q=clock+SK.Q.cd*c;P.act={k,t0:clock,len:.42,at:.05,free:clock+.34,x0:P.x,z0:P.z,seen:new Set,sk:streak(P.x,P.z,'#a05aff')};P.inv=max(P.inv,clock+.34);P.vx=sin(P.h)*1150;P.vz=cos(P.h)*1150;sfx('dash')}
 else if(k==='E'){let m=nearest(460,P.h,1.4)||nearest(460,P.h);P.cd.E=clock+SK.E.cd*c;if(m){let h=atan2(m.x-P.x,m.z-P.z);puff(P.x,50,P.z,'#6a3a9a',14,150);P.x=clamp(m.x+sin(h)*(m.r+44),-bound.x,bound.x);P.z=clamp(m.z+cos(h)*(m.r+44),bound.z0,bound.z1);P.h=atan2(m.x-P.x,m.z-P.z);puff(P.x,50,P.z,'#ff5a8a',14,150)}P.vx=P.vz=0;P.act={k,t0:clock,len:.72,at:.08,free:clock+.6,n:0,m};P.inv=max(P.inv,clock+.65);sfx('dash')}}
function hitArc(r,half,mul,o={}){let n=0;for(const m of mobs)if(m.hp>0){let dx=m.x-P.x,dz=m.z-P.z,d=hypot(dx,dz);if(d-m.r<r&&(d<m.r+20||abs(angd(atan2(dx,dz),P.h))<half))if(hurtMob(m,DEF.atk*mul,o))n++}if(n){stopT=max(stopT,o.stop??.03);shake=max(shake,o.shake??3)}return n}
function player(dt){
 if(P.dead)return
 let [mx,mz]=moveDir(),ml=hypot(mx,mz),sp=DEF.speed*(has('spd')?1.2:1),A=P.act
 if(P.dash>0){P.dash-=dt;P.x+=P.dx*dt;P.z+=P.dz*dt;if(P.dash<=0){P.vx=P.dx*.25;P.vz=P.dz*.25;if(has('dash')){fxRing(P.x,P.z,150,'#ffb03a',.35);puff(P.x,30,P.z,'#ffb03a',18,300);for(const m of mobs)if(hypot(m.x-P.x,m.z-P.z)<150+m.r)hurtMob(m,DEF.atk*1.6);sfx('boom')}}}
 else{
  let ctl=A?(A.k==='V'?.55:clock>=A.free?.8:0):1,k=1-Math.exp(-dt*(A&&!ctl?7:16));P.vx+=(mx*sp*ctl-P.vx)*k;P.vz+=(mz*sp*ctl-P.vz)*k
  if(A&&A.k==='Q'&&clock-A.t0<.26){P.vx=sin(P.h)*1150;P.vz=cos(P.h)*1150}
  P.x+=P.vx*dt;P.z+=P.vz*dt;if(!A&&ml>.15)P.h+=angd(atan2(mx,mz),P.h)*min(1,dt*18);P.stride+=hypot(P.vx,P.vz)*dt*.034}
 if(A){let u=clock-A.t0
  if(A.k==='Z'&&!A.done&&u>=A.at){A.done=1;let i=A.i,r=[118,118,140,175][i],a=dirA(sin(P.h),cos(P.h));slash(P.x,P.z,a,r+26,['#ff8ac0','#c88aff','#ff8ac0','#ff5a8a'][i],i===3?.28:.18,i===3?1.7:1.1);hitArc(r,i===3?1.75:1.15,[1,1,1.2,2.1][i],{k:i===3?620:220,stop:i===3?.08:.045,shake:i===3?9:4})}
  else if(A.k==='V'&&!A.done&&u>=A.at){A.done=1;let n=has('multi')?7:5;for(let i=0;i<n;i++)moon(P.h+(i-(n-1)/2)*.17,.85)}
  else if(A.k==='Q'&&u<.3){for(const m of mobs)if(m.hp>0&&!A.seen.has(m)&&hypot(m.x-P.x,m.z-P.z)<m.r+72){A.seen.add(m);if(hurtMob(m,DEF.atk*2.3,{k:120}))stopT=max(stopT,.035)}if(!A.tr||clock-A.tr>.05){A.tr=clock;lit(P.x,P.z,'#a05aff',1000,.3)}}
  else if(A.k==='Q'&&!A.done){A.done=1;A.sk.live=0;let nx=cos(P.h),nz=-sin(P.h);slash(P.x,P.z,dirA(sin(P.h),cos(P.h)),150,'#a05aff',.24,1.7);for(const s of [-1,0,1])bolt(A.x0+nx*s*34,A.z0+nz*s*34,P.x+nx*s*34,P.z+nz*s*34,s?'#a86aff':'#ffffff',.42+rnd()*.25,s?9:6);let L=hypot(P.x-A.x0,P.z-A.z0);for(let i=0;i<L/9;i++){let k=rnd();spark(A.x0+(P.x-A.x0)*k+nx*(rnd()-.5)*80,30+rnd()*30,A.z0+(P.z-A.z0)*k+nz*(rnd()-.5)*80,rnd()<.4?'#ffffff':'#b07aff',0,0)}}
  else if(A.k==='E'&&A.n<4&&u>=A.at+A.n*.12){let i=A.n++;slash(P.x+sin(P.h)*50,P.z+cos(P.h)*50,dirA(sin(P.h),cos(P.h))+(i%2?.7:-.7),170,i===3?'#ff3a6a':'#c86aff',.24,1.5);hitArc(165,1.6,i===3?4:1.9,{k:i===3?500:0,crit:.25,stop:i===3?.11:.045,shake:i===3?16:6});let q=P.h+(i%2?.8:-.8);bolt(P.x+sin(q)*-40,P.z+cos(q)*-40,P.x+sin(q)*260,P.z+cos(q)*260,i===3?'#ff3a6a':'#c86aff',.3,i===3?16:9);if(i===3){wflash=.14;punch=1;fxRing(P.x+sin(P.h)*80,P.z+cos(P.h)*80,230,'#ff3a6a',.4)}}
  if(u>=A.len)P.act=null}
 let Q=P.queue;if(Q){if(clock>Q.t)P.queue=null;else if(P.dash<=0&&(!P.act||clock>=P.act.free))start(Q.k,Q.byMouse)}
 if(!P.queue&&P.dash<=0&&(!P.act||clock>=P.act.free)){if(hold.V&&clock>=P.cd.V)start('V');else if(hold.Z)start('Z',hold.Z==='m')}
 P.x=clamp(P.x,-bound.x,bound.x);P.z=clamp(P.z,bound.z0,bound.z1);push(P,20)
 for(let i=orbs.length-1;i>=0;i--){let o=orbs[i],d=hypot(o.x-P.x,o.z-P.z);if(d<170){o.x+=(P.x-o.x)*min(1,dt*7);o.z+=(P.z-o.z)*min(1,dt*7)}o.m.position.set(o.x,22+sin(clock*5+i)*5,o.z);if(d<44){P.hp=min(DEF.hp,P.hp+80);nums.push({x:P.x,y:140,z:P.z,n:'+80',t:clock,heal:1});kill(o.m);orbs.splice(i,1);sfx('heal')}else if(clock-o.t>12){kill(o.m);orbs.splice(i,1)}}}
function push(o,r){for(const b of blocks){let dx=o.x-b.x,dz=o.z-b.z,d=hypot(dx,dz)||1,q=b.r+r-d;if(q>0){o.x+=dx/d*q;o.z+=dz/d*q}}}
function heroPose(t){let wk=AK(hero.wk),rest=AN_REST[wk]||{},A=P.act
 if(P.dead)return pz({lean:-1.2,aR:-2.6,aL:-2.6,zR:.9,zL:.9,lR:-.5,lL:-.3,y:-14})
 if(P.dash>0)return pz({aR:-1.4,aL:-1.4,lR:-1.35,lL:-1.35,lean:.7,hx:.3,gw:-1.2,gl:-1.2,tail:1})
 let k=min(1,hypot(P.vx,P.vz)/DEF.speed),s=sin(P.stride),b=sin(t*2.6),B=lp(pz({...rest,y:b*.5,aL:(rest.aL??A0.aL)+b*.05,tail:sin(t*1.7)*.3}),pz({...rest,lR:-s,lL:s,aR:.75*s-.35,aL:-.75*s-.35,zR:.22,zL:.22,lean:.26,y:abs(cos(P.stride))*5,hx:-.12,tw:s*.12,tail:.35}),A?0:k)
 if(A){let u=clamp((clock-A.t0)/A.len),S=A.k==='Z'?SETS_A[wk][A.i]:A.k==='V'?CS:A.k==='Q'?SETS_A[wk][2]:SETS_A[wk][clamp(A.n-1,0,3)];if(A.k==='E')u=clamp(((clock-A.t0-A.at)%.12)/.12)*.6+.1
  let K=kf(S,u);K.gw=wrapA(K.gw,B.gw);K.gl=wrapA(K.gl,B.gl);let w=u<.12?ease(u/.12):u>.75?1-ease((u-.75)/.25):1;B=lp(B,K,w)}
 if(P.inv-clock>.5&&!A)B=lp(B,pz({lean:-.36,aR:-1.6,aL:-1.8,zR:.9,zL:.9,hx:-.25}),.7)
 return B}
// ---------- 房間流程 ----------
function clearRoom(){room.state='clear';for(const o of warns)dropWarn(o);warns=[];P.hp=min(DEF.hp,P.hp+150);sfx('clear');say('房間清空！',1.6);let L=BLESS.filter(b=>!run.bless.includes(b.k)),c=[];while(c.length<3&&L.length)c.push(L.splice(Math.floor(rnd()*L.length),1)[0]);setTimeout(()=>{if(room.state!=='clear')return;running=false;hold={};keys={}
  $('cards').innerHTML=c.map(b=>'<button data-b="'+b.k+'"><b>'+b.n+'</b><span>'+b.d+'</span></button>').join('');show('bless')},700)}
$('cards').onclick=e=>{let b=e.target.closest('button');if(!b)return;run.bless.push(b.dataset.b);show(null);running=true;ui();openDoors()}
function openDoors(){room.state='door';let L=run.i===0?[{type:'elite',n:'精英房',s:'一隻大怪帶小弟',c:'#ff5a7a',x:-210},{type:'trap',n:'機關房',s:'用花粉暈怪',c:'#7ac84a',x:210}]:[{type:'boss',n:'首領房',s:'影貓試煉官',c:'#b45aff',x:0}]
 for(const o of L){let g=new T.Group;for(const s of [-1,1])Cat.add(g,new T.BoxGeometry(26,190,34),o.c,s*74,95,0,1.4);Cat.add(g,new T.TorusGeometry(74,13,10,24,PI),o.c,0,190,0,1.4);Cat.ball(g,'#ffe27a',0,268,4,17,17,12,1);Cat.add(g,new T.BoxGeometry(190,14,70),'#efe0b8',0,6,6,1);Cat.bake(g);solid(g);g.position.set(o.x,0,-380);world.add(g)
  let gl=new T.Mesh(new T.PlaneGeometry(124,215),FLAT(o.c,.55));gl.position.set(o.x,108,-384);scene.add(gl);doors.push({...o,z:-350,glow:gl});puff(o.x,90,-370,o.c,20,240)}
 say('到上方選一扇門',3)}
function useDoor(d){sfx('door');run.i++;$('fade').style.opacity=1;running=false;setTimeout(()=>{enter(d.type);running=true;$('fade').style.opacity=0},260)}
function finish(win){if(ended)return;ended=true;running=false;hold={};keys={};let t=round(clock-run.t0);$('title').textContent=win?'通關！':'倒下了…';$('info').innerHTML='時間 '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'　擊敗 '+run.kills+' 隻　被打中 '+run.hits+' 次<br>這場的祝福：'+(run.bless.map(k=>BLESS.find(b=>b.k===k).n).join('、')||'無');$('go').textContent='再玩一次';show('sheet')}
function show(id){for(const k of ['sheet','bless'])$(k).hidden=k!==id;$('hudui').style.visibility=id==='sheet'?'hidden':'visible'}
// ---------- 每幀 ----------
function step(dt){
 if(stopT>0){stopT-=dt;return}
 clock+=dt
 for(const q of timers)if(clock>=q.t){q.done=1;if(q.r===room)q.f()}timers=timers.filter(q=>!q.done)
 player(dt)
 for(const m of [...mobs]){if(m.hp<=0)continue;mobAI(m,dt)
  if(m.slide){let u=min(1,(clock-m.slide.t0)/.14);m.x=m.slide.x0+(m.slide.tx-m.slide.x0)*u;m.z=m.slide.z0+(m.slide.tz-m.slide.z0)*u;if(u>=1)m.slide=null}
  for(const o of mobs)if(o!==m&&o.hp>0&&!m.boss){let dx=m.x-o.x,dz=m.z-o.z,d=hypot(dx,dz)||1,q=(m.r+o.r)*.9-d;if(q>0){m.x+=dx/d*q*.3;m.z+=dz/d*q*.3}}
  if(!m.boss&&!m.fly)push(m,m.r*.6);m.x=clamp(m.x,-bound.x,bound.x);m.z=clamp(m.z,bound.z0,bound.z1)}
 mobs=mobs.filter(m=>{if(m.hp>0)return true;rmMob(m);return false})
 // 預警時間到
 for(const o of warns){let u=clamp((clock-o.t0)/(o.hit-o.t0));if(o.fill){if(o.k==='rect')o.fill.scale.set(u||.001,1,1);else o.fill.scale.setScalar(u||.001)}o.base.material.opacity=(o.k==='ring'?.2:.14)+.12*u+.06*sin(clock*22)
  if(o.own&&o.own.hp<=0){o.gone=1;continue}
  if(clock>=o.hit){o.gone=1;if(!P.dead&&inWarn(o,P.x,P.z)){if(P.dash>0||P.inv>clock){if(P.dash>0&&!o.dg){nums.push({x:P.x,y:150,z:P.z,n:'閃避',t:clock,heal:1})}}else hurtMe(o.dmg,o.x,o.z)}
   if(o.k==='circle'||o.k==='ring'){fxRing(o.x,o.z,o.r,o.col,.32);puff(o.x,20,o.z,o.star?'#d8a8ff':'#ffd0a0',o.big?30:12,o.big?460:240)}else if(o.k==='rect')for(let i=1;i<6;i++)puff(o.x+cos(o.a)*o.len*i/6,20,o.z-sin(o.a)*o.len*i/6,'#ffc0d0',4,180);if(o.big||o.k==='rect')shake=max(shake,o.big?13:6);sfx(o.big?'boom':'thud');if(o.then)o.then()}}
 warns=warns.filter(o=>{if(!o.gone)return true;dropWarn(o);return false})
 // 投射物
 for(const s of shots){s.x+=s.vx*dt;s.z+=s.vz*dt;s.m.position.x=s.x;s.m.position.z=s.z
  if(s.foe){if(hypot(s.x-P.x,s.z-P.z)<s.r+18&&!P.dead){if(P.dash>0)continue;hurtMe(s.dmg,s.x-s.vx,s.z-s.vz);s.end=0}}
  else for(const m of mobs)if(m.hp>0&&!s.seen.has(m)&&hypot(m.x-s.x,m.z-s.z)<m.r+s.r){s.seen.add(m);hurtMob(m,DEF.atk*s.mul,{x:s.x-s.vx,z:s.z-s.vz,k:120,one:1});s.mul*=.75;if(--s.pierce<=0)s.end=0}
  if(!s.foe)s.m.material.opacity=clamp((s.end-clock)*6,0,.95)
  for(const b of blocks)if(hypot(s.x-b.x,s.z-b.z)<b.r)s.end=0
  if(abs(s.x)>bound.x+120||s.z<bound.z0-80||s.z>bound.z1+80)s.end=0}
 shots=shots.filter(s=>{if(clock<s.end)return true;kill(s.m);return false})
 // 花叢
 for(const b of bushes){if(!b.charge&&clock>b.next){b.charge=clock+1.3;b.ring=flat(new T.RingGeometry(b.r-6,b.r,48),'#7ae84a',.95,b.x,b.z);b.disc=flat(new T.CircleGeometry(b.r,40),'#b8ff8a',.3,b.x,b.z)}
  if(b.charge){b.disc.scale.setScalar(clamp(1-(b.charge-clock)/1.3)||.001);if(clock>=b.charge){b.charge=0;b.next=clock+5.5+rnd()*3;kill(b.ring);kill(b.disc);b.ring=b.disc=null;let n=0;for(const m of mobs)if(m.hp>0&&!m.boss&&hypot(m.x-b.x,m.z-b.z)<b.r+m.r*.4){m.daze=clock+(m.elite?1.2:2.2);n++;if(m.act){m.act=null;m.hop=0;for(const o of warns)if(o.own===m)o.gone=1}}
    if(hypot(P.x-b.x,P.z-b.z)<b.r){P.buff=clock+5;nums.push({x:P.x,y:160,z:P.z,n:'亢奮！傷害 +20%',t:clock,heal:1})}if(n)nums.push({x:b.x,y:130,z:b.z,n:n+' 隻暈了',t:clock,c:1});puff(b.x,50,b.z,'#d8ffb0',26,300);puff(b.x,50,b.z,'#e0b8ff',14,240);sfx('pop')}}}
 warns=warns.filter(o=>{if(!o.gone)return true;dropWarn(o);return false})
 if(room.state==='fight'&&!mobs.length&&!P.dead&&room.type!=='boss'){if((room.type==='fight'||room.type==='trap')&&room.wave<2)wave();else clearRoom()}
 shake*=Math.exp(-dt*9);punch*=Math.exp(-dt*11);wflash=max(0,wflash-dt*2.6)}
const camV=new T.Vector3
function view(dt,t){
 let port=H>W,D=(port?1.55:TOUCH?.93:1)*(1-punch*.045);camX+=(clamp(P.x,-430,430)-camX)*min(1,dt*6);camZ+=(clamp(P.z,-250,70)-camZ)*min(1,dt*6)
 let sx=(rnd()-.5)*shake*2,sy=(rnd()-.5)*shake*2;cam.position.set(camX+sx,870*D+sy,camZ+1010*D);cam.lookAt(camX+sx,40+sy,camZ-10)
 sun.position.set(camX-420,1000,camZ+460);sun.target.position.set(camX,0,camZ-40)
 // 玩家
 hero.root.visible=true;poseCat(hero,heroPose(t),1,P.x,0,1.28,P.z);hero.yaw.rotation.y=P.h+(P.act?0:0);hero.spin.rotation.x=P.dash>0?TAU*(1-P.dash/.27):0
 hero.root.visible=!(P.inv>clock&&!P.act&&P.dash<=0&&!P.dead&&Math.floor(clock*18)%2)
 if(hero.blink)hero.blink(t%3.7>3.55)
 for(const m of mobs){let b=clamp((clock-m.born)*4),mv=clock-(m.mv||0)<.1,dz=m.daze>clock,hop=(m.hop||0)+(m.fly?m.fly+sin(t*4+m.ph)*8:mv?abs(sin(t*9+m.ph))*(m.boss?7:12):0),q=clock-m.hit<.12?1-(clock-m.hit)/.12:0,wd=m.act&&m.act.hit>clock?clamp((clock-m.act.t0)/(m.act.hit-m.act.t0)):m.windE>clock?clamp((clock-m.wind)/(m.windE-m.wind)):0
  m.g.position.set(m.x,hop,m.z);m.g.rotation.set(-.22*wd,m.h+(dz?sin(clock*9)*.3:0),dz?sin(clock*7)*.18:mv?sin(t*9+m.ph)*.06:0);let s=m.s*b;m.g.scale.set(s*(1+q*.14+wd*.06),s*(1-q*.16-(wd&&!m.hop?wd*.08:0)),s*(1+q*.14+wd*.06))
  for(const M of m.mats){M.emissive.set(q?'#ffffff':dz?'#7a5aff':m.boss&&m.ph2?'#4a0a3a':'#000000');M.emissiveIntensity=q?.8*q:dz?.45:m.boss?.6:0}}
 for(const f of fx){let u=clamp((clock-f.t)/f.life);f.m.material.opacity=f.o*clamp((1-u)*1.4);if(f.upd)f.upd(u);if(!f.raw&&!f.upd)f.m.scale.setScalar(1-f.grow*.5+f.grow*.5*ease(clamp(u*1.6)))}
 for(const d of dyn)d.l.intensity=d.p*clamp(1-(clock-d.t)/d.life)
 fx=fx.filter(f=>{if(clock-f.t<f.life)return true;kill(f.m);return false})
 parts=parts.filter(p=>clock-p.t<p.life);let i=0;for(const p of parts){let a=clock-p.t,q=a/p.life,k=p.ball?min(1,(1-q)*3):1-q,py=p.y+p.vy*a-(p.air?70:460)*a*a;if(p.ball&&py<p.s)py=p.s+abs(sin((a-.5)*9))*10*(1-q);let e=p.air?1-a*.75:1-a*.45;pM.makeScale(p.s*k,p.s*k,p.s*k);pM.setPosition(p.x+p.vx*a*e,max(3,py),p.z+p.vz*a*e);pMesh.setMatrixAt(i,pM);pCol.set(p.c).multiplyScalar(p.g||1.2);pMesh.setColorAt(i,pCol);i++}pMesh.count=i;pMesh.instanceMatrix.needsUpdate=true;pMesh.instanceColor.needsUpdate=true
 for(const d of doors)d.glow.material.opacity=.45+.15*sin(t*4)
 if(room&&rnd()<.25&&parts.length<PN*.6)parts.push({x:camX+(rnd()-.5)*1500,y:20+rnd()*120,z:camZ+(rnd()-.5)*900,vx:(rnd()-.5)*30,vz:(rnd()-.5)*30,vy:18,t:clock,life:1.4+rnd(),s:3,c:room.type==='boss'?'#9ae0ff':'#d8ff8a',g:2.4,air:1})
 BL.draw(wflash);overlay(t)}
function proj(x,y,z){camV.set(x,y,z).project(cam);return [(camV.x+1)*W/2,(1-camV.y)*H/2]}
const FONT='"Zen Maru Gothic","PingFang TC","Microsoft JhengHei","Noto Sans TC","Noto Sans CJK TC",sans-serif'
function label(s,x,y,sz,c,o='#3a2430',lw=4){g2.font='900 '+sz+'px '+FONT;g2.textAlign='center';g2.textBaseline='middle';g2.lineJoin='round';g2.lineWidth=lw;g2.strokeStyle=o;g2.strokeText(s,x,y);g2.fillStyle=c;g2.fillText(s,x,y)}
function overlay(t){g2.clearRect(0,0,W,H);let U=max(.6,min(W,H*1.78)/1280)
 for(const m of mobs){if(m.boss)continue;let [x,y]=proj(m.x,(m.elite?190:m.fly?150:118)+(m.hop||0)*.6,m.z),w=(m.elite?110:52)*U,h=6*U+1;if(m.hp<m.max||m.elite){g2.fillStyle='#3a2430';g2.beginPath();g2.roundRect(x-w/2-2,y-h/2-2,w+4,h+4,h);g2.fill();g2.fillStyle=m.elite?'#ffb03a':'#ff6a7a';g2.beginPath();g2.roundRect(x-w/2,y-h/2,max(h,w*clamp(m.hp/m.max)),h,h/2);g2.fill()}
  if(m.elite)label('精英 '+m.name,x,y-18*U,16*U+2,'#ffe27a');else if(m.heal)label(m.name,x,y-15*U,13*U+2,'#c8ffd8','#1a5a3a');if(m.daze>clock)label('暈',x,y-34*U,17*U+2,'#e0c8ff','#4a2a7a')
  if(m.act&&m.act.hit>clock&&!m.heal)label('!',x,y-(m.elite?42:18)*U,26*U,'#fff59e','#ba2329',5)}
 for(const d of doors){let [x,y]=proj(d.x,318,d.z);label(d.n,x,y-14*U,24*U,'#fff',d.c,6);label(d.s,x,y+13*U,15*U,'#fff8ec','#3a2430',4);if(hypot(d.x-P.x,d.z-P.z)<120){let [a,b]=proj(P.x,175,P.z);label(TOUCH?'按「進入」':'按 F 進入',a,b,18*U,'#fff','#3a2430',5)}}
 nums=nums.filter(n=>clock-n.t<.8);for(const n of nums){let a=clock-n.t;if(a<0)continue;let [x,y]=proj(n.x,n.y+(n.st?0:a*70),n.z),k=a<.09?1.7-a*7.8:1;if(n.st)y-=(n.st*29-22+max(0,a-.5)*60)*U;g2.globalAlpha=clamp((.8-a)*4);label(String(n.n),x,y,(n.c?31:n.me?26:21)*U*k,n.me?'#ff6a6a':n.heal?'#8affb0':n.c===true?'#ff8a2a':n.c?'#ffe27a':'#ffffff',n.me?'#4a0a1a':n.c===true?'#6a1000':'#2a1a34',(n.c===true?7:5)*U)}g2.globalAlpha=1
 if(msgT>clock)label(msg,W/2,H*(TOUCH?.27:.24),30*U,'#fff8dc','#5a3a6a',7*U)
 // HUD
 $('hpb').style.width=P.hp/DEF.hp*100+'%';$('hpt').textContent=round(P.hp)+' / '+DEF.hp;$('bossbar').hidden=!(room.type==='boss'&&boss&&boss.hp>0);if(boss){$('bb').style.width=clamp(boss.hp/boss.max)*100+'%'}
 $('room').textContent='貓薄荷花園副本　第 '+(run.i+1)+' / 3 間'+(room.state==='fight'&&room.type!=='boss'?'　剩 '+mobs.length+' 隻':room.state==='door'?'　選一扇門 ↑':'')
 let near=doors.some(d=>hypot(d.x-P.x,d.z-P.z)<120);$('bU').hidden=!(TOUCH&&near)
 for(const k of ['V','Q','E','X','H']){let b=$('b'+k),L=P.cd[k]-clock,full=SK[k].cd*(has('cd')&&k!=='X'&&k!=='H'?.65:1);b.style.setProperty('--c',L>0?clamp(L/full)*360+'deg':'0deg');b.querySelector('em').textContent=k==='H'?run.pots:L>.05&&full>1?L.toFixed(L<1?1:0):''}}
function ui(){$('blist').textContent=run.bless.length?'祝福：'+run.bless.map(k=>BLESS.find(b=>b.k===k).n).join('・'):''}
// ---------- 音效（簡單合成） ----------
let ac=null,mute=false,noise=null
function thump(big){let t=ac.currentTime;if(!noise){noise=ac.createBuffer(1,ac.sampleRate*.25,ac.sampleRate);let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(rnd()*2-1)*(1-i/d.length)**2}
 let s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type='bandpass';f.frequency.value=big?900:1900;f.Q.value=.7;g.gain.value=big?.32:.17;s.connect(f).connect(g).connect(ac.destination);s.start(t)
 let o=ac.createOscillator(),h=ac.createGain();o.frequency.setValueAtTime(big?170:140,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);h.gain.setValueAtTime(big?.34:.2,t);h.gain.exponentialRampToValueAtTime(.001,t+(big?.2:.12));o.connect(h).connect(ac.destination);o.start(t);o.stop(t+.22)}
function sfx(k){if(mute||!ac)return;let t=ac.currentTime,D={hit:[220,90,.07,'square',.05],crit:[520,140,.12,'square',.07],swing:[700,260,.07,'triangle',.03],dash:[300,900,.12,'sine',.05],hurt:[180,60,.2,'sawtooth',.08],pop:[420,880,.1,'sine',.06],boom:[110,34,.32,'sawtooth',.1],thud:[150,60,.13,'triangle',.06],heal:[520,1040,.18,'sine',.06],clear:[520,1040,.35,'triangle',.08],door:[260,780,.3,'sine',.07],win:[523,1568,.7,'triangle',.1]}[k];if(!D)return
 if(sfx[k]&&t-sfx[k]<.045)return;sfx[k]=t;if(k==='hit'||k==='crit'||k==='boom')thump(k!=='hit');let o=ac.createOscillator(),g=ac.createGain();o.type=D[3];o.frequency.setValueAtTime(D[0],t);o.frequency.exponentialRampToValueAtTime(D[1],t+D[2]);g.gain.setValueAtTime(D[4],t);g.gain.exponentialRampToValueAtTime(.001,t+D[2]);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+D[2])}
// ---------- 輸入 ----------
const MV={KeyW:'U',ArrowUp:'U',KeyS:'D',ArrowDown:'D',KeyA:'L',ArrowLeft:'L',KeyD:'R',ArrowRight:'R'},AC={KeyZ:'Z',KeyJ:'Z',KeyV:'V',KeyK:'V',KeyQ:'Q',KeyE:'E',KeyX:'X',Space:'X',ShiftLeft:'X',KeyH:'H',KeyF:'U'}
addEventListener('keydown',e=>{if(MV[e.code]){keys[MV[e.code]]=1;e.preventDefault();return}
 if(e.code==='Escape'&&!$('sheet').hidden===false&&$('bless').hidden){pause();return}
 let k=AC[e.code];if(!k)return;e.preventDefault();if(e.repeat)return;if(k==='Z'||k==='V')hold[k]='k';act(k)})
addEventListener('keyup',e=>{if(MV[e.code])delete keys[MV[e.code]];let k=AC[e.code];if(k)delete hold[k]})
addEventListener('blur',()=>{keys={};hold={};stick=null;nub()})
hud.addEventListener('contextmenu',e=>e.preventDefault())
hud.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY,on:true}}else if(stick&&stick.id===e.pointerId)stickTo(e)})
hud.addEventListener('pointerdown',e=>{window.focus();if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY,on:true};if(e.button===2)act('V',true);else{hold.Z='m';act('Z',true)}return}
 if(!stick&&e.clientX<W*.5){hud.setPointerCapture(e.pointerId);stick={id:e.pointerId,cx:e.clientX,cy:e.clientY,x:0,z:0};nub()}})
const up=e=>{if(e.pointerType==='mouse')delete hold.Z;if(stick&&stick.id===e.pointerId){stick=null;nub()}}
addEventListener('pointerup',up);addEventListener('pointercancel',up)
function stickTo(e){let R=min(W,H)*.13,dx=e.clientX-stick.cx,dz=e.clientY-stick.cy,l=hypot(dx,dz);if(l>R*1.5){stick.cx+=dx/l*(l-R*1.5);stick.cy+=dz/l*(l-R*1.5);dx=e.clientX-stick.cx;dz=e.clientY-stick.cy;l=hypot(dx,dz)}let k=l<R*.18?0:min(1,l/R)/l;stick.x=dx*k;stick.z=dz*k;nub()}
function nub(){let p=$('pad'),R=min(W,H)*.13;if(!TOUCH)return;p.style.left=(stick?stick.cx:R*1.7)+'px';p.style.top=(stick?stick.cy:H-R*1.75)+'px';p.firstElementChild.style.transform=stick?'translate('+stick.x*R*.8+'px,'+stick.z*R*.8+'px)':''}
for(const k of ['Z','V','Q','E','X','H','U']){let b=$('b'+k);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(k==='Z'||k==='V')hold[k]='b';act(k)});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>delete hold[k])}
function pause(){if(!running)return;running=false;keys={};hold={};$('title').textContent='暫停';$('go').textContent='繼續';$('info').innerHTML=HELP;show('sheet')}
$('pause').onclick=pause;$('snd').onclick=()=>{mute=!mute;$('snd').textContent=mute?'音效 關':'音效 開'}
const HELP=TOUCH?'左邊拖曳移動，右邊按鈕攻擊。<br>地上出現<b>紅圈、紅色長條</b>就走開，或按「翻滾」穿過去。':'<b>WASD／方向鍵</b> 移動　<b>滑鼠左鍵／Z</b> 普攻　<b>右鍵／V</b> 千刃月牙<br><b>Q</b> 月蝕連斬　<b>E</b> 影牙斷首　<b>空白鍵／X</b> 翻滾　<b>H</b> 補血　<b>F</b> 進門<br>地上出現<b>紅圈、紅色長條</b>就走開，或翻滾穿過去。'
$('go').onclick=()=>{try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}if(ended||!run)newRun();show(null);running=true;window.focus()}
// 跑不順時自動降低畫質
let qual=1,slow=0
function tune(ms){if(!running||document.hidden||ms>200)return;slow=slow*.97+ms*.03;if(slow>25&&qual>.5){qual*=.8;slow=12;size()}}
function size(){W=innerWidth;H=innerHeight;let d=min(TOUCH?1.5:2,devicePixelRatio||1)*qual;ren.setPixelRatio(d);ren.setSize(W,H,false);BL.size(round(W*d),round(H*d));let e=min(2,devicePixelRatio||1);hud.width=W*e;hud.height=H*e;g2.setTransform(e,0,0,e,0,0);cam.aspect=W/H;cam.updateProjectionMatrix();nub()}
addEventListener('resize',size)
hero=Cat.build({kind:kindOf(CLS.job),job:CLS.job,tier:CLS.tier,girl:false,eq:{}});hero.ph=0;solid(hero.root);scene.add(hero.root)
size();newRun();running=false;$('info').innerHTML=HELP;$('go').disabled=false;$('go').textContent='開始';show('sheet')
let prev=performance.now()
function frame(now){let dt=min(.05,(now-prev)/1000);tune(now-prev);prev=now;if(running)step(dt);view(dt,now/1000);if(!ISO.manual)requestAnimationFrame(frame)}
// 測試用：手動一格一格跑
window.ISO={manual:/[?&]manual/.test(location.search),step(n=1){for(let i=0;i<n;i++)if(running)step(1/60)},draw(){view(1/60,clock)},act,keys,hold,enter,wave,hurtMob,openDoors,useDoor,setT,get s(){return {P,mobs,warns,shots,room,run,doors,bushes,boss,clock,running,ended,cam}},set go(v){running=v}}
requestAnimationFrame(frame)
})()
