// 貓咪大遠征・俯視版（獨立頁面 isle.html，不影響主遊戲，也不讀寫存檔）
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
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,60,7000),hud=$('hud'),g2=hud.getContext('2d')
R3={T};Cat.init()
// ---------- 光線 ----------
const hemi=new T.HemisphereLight(0xe8f4ff,0x8a9a60,1.25),sun=new T.DirectionalLight(0xffe8c0,2.6),rimL=new T.DirectionalLight(0xbfd8ff,.7)
sun.castShadow=true;sun.shadow.mapSize.set(TOUCH?1024:2048,TOUCH?1024:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=2
Object.assign(sun.shadow.camera,{left:-1150,right:1150,top:1100,bottom:-1100,near:100,far:4200});rimL.position.set(-500,300,-600)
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
const lamps=[],dyn=[];for(let i=0;i<(TOUCH?2:4);i++){let l=new T.PointLight('#fff',0,560,1);scene.add(l);dyn.push({l,t:-9,life:.1,p:0})}
let dynI=0
function lit(x,z,c,p,life,y=70){let d=dyn[dynI=(dynI+1)%dyn.length];d.l.color.set(c);d.l.position.set(x,y+gy(x,z),z);d.t=clock;d.life=life;d.p=p*.17}
const TINT=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide})
const GLOW=(c,k,o=1)=>new T.MeshBasicMaterial({color:HDR(c,k),transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false})
// ---------- 地面預警（圓、長條、環、扇形） ----------
const FLAT=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide})
let flatN=0
function flat(geo,c,o,x,z,ry=0,y=2){let m=new T.Mesh(geo,FLAT(c,o));m.rotation.set(-PI/2,0,ry);m.position.set(x,y+1.5+gy(x,z)+(flatN=(flatN+1)%20)*.12,z);m.renderOrder=2;scene.add(m);return m}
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
function inWarn(o,px,pz,pad=16){if(abs(gy(o.x,o.z)-P.y)>70)return false;let dx=px-o.x,dz=pz-o.z,d=hypot(dx,dz)
 if(o.k==='circle')return d<o.r+pad*.5
 if(o.k==='ring')return d>o.r0+pad*.3&&d<o.r+pad*.5
 if(o.k==='rect'){let u=dx*cos(o.a)-dz*sin(o.a),v=dx*sin(o.a)+dz*cos(o.a);return u>-pad&&u<o.len+pad&&abs(v)<o.w/2+pad*.6}
 return d<o.r+pad*.5&&abs(angd(dirA(dx,dz),o.a))<o.half+.08}
function dropWarn(o){for(const k of ['base','edge','edge2','fill'])kill(o[k])}
// ---------- 章節與島嶼主題 ----------
// 每章是同一個地形骨架（營地＋四個島位＋首領島），四個島位 g/d/f/v 換上不同主題。
// 主題只換外觀、怪物、名字；機關的規則沿用島位本身（g 花叢、d 流沙、f 輸送帶、v 岩漿池與噴發）。
const ISL={
 meadow:{n:'新手草原',c:'#9ad860',mobs:['shroom','slime','bee','pear'],beach:['slime','crab','shroom'],elite:'golem',eliteN:'草原石貓',guard:'草原守護石貓',
  gr:['#96d860',['#86cc54','#a8e070','#7ac44c','#b0e47c']],hi:['#a4e070',['#90d45c','#b4e884']],sand:['#f0dca8',['#f6e6bc','#e6cc90']],cl:['#c07a48','#b06a3e','#d08a58'],lip:'#8ad858',road:['#d8b47a','#e8c894'],tree:'tree',tp:[0,0,3,1],bush:['#5aa83a','#7ac84a','#ffd0f0']},
 garden:{n:'貓薄荷花園',c:'#7ac84a',mobs:['shroom','slime','bee','bloom'],beach:['crab','fish','crab','slime'],elite:'golem',eliteN:'岩石大貓衛',guard:'花園守護石貓',def:1,
  gr:['#86cc54',['#74c048','#9cd868','#62b240','#92d45c']],hi:['#90d45c',['#7cc44c','#a4e070']],sand:['#ecd49c',['#f4e2b4','#e2c688','#f8eac4','#dcbc7c']],cl:['#b8693a','#a85a32','#c87a48'],lip:'#7cc850',road:['#cfa76a','#e0bd84'],bush:['#5aa83a','#7ac84a','#d8a8ff']},
 mine:{n:'鼠鼠礦坑',c:'#a8846a',mobs:['rat','bat','crysbug','rat'],beach:['rat','slime','bat'],elite:'golem',eliteN:'礦坑石巨人',guard:'鼠鼠工頭',
  gr:['#9a7a62',['#8a6a54','#a88a6e','#7a5e4a','#b0947a']],hi:['#a88a70',['#94785e','#b89c80']],sand:['#7a6a62',['#8a7a70','#6a5a54']],cl:['#5a4038','#4a342e','#6a4c42'],lip:'#c8a078',road:['#6a5444','#7a6250'],tree:'crys',tp:['#8ae8ff','#c8a8ff','#ffd87a'],bush:['#6a5a6a','#8a7a8a','#8ae8ff'],cart:1},
 grave:{n:'鬼火墓園',c:'#8a7aa8',mobs:['ghost','skull','wisp','bat'],beach:['skull','slime','ghost'],elite:'skull',eliteN:'骷髏將軍',guard:'南瓜守墓人',
  gr:['#5e5878',['#544e6e','#6a6488','#4a4462','#726a8e']],hi:['#6a6488',['#5a5478','#7a7498']],sand:['#4a4a5a',['#56566a','#3e3e4c']],cl:['#3a3448','#2e283c','#463e58'],lip:'#7a7090',road:['#8a8098','#9a90a8'],tree:'dead',tp:['#4a3a48'],bush:['#3a3448','#4a4458','#7affb0'],grave:1},
 crystal:{n:'水晶冰窟',c:'#8ad8f0',mobs:['crysbug','bat','yeti','wisp'],beach:['crysbug','snow','bat'],elite:'yeti',eliteN:'水晶雪怪王',guard:'水晶守護龍貓',
  gr:['#6a88b8',['#5a78a8','#7a98c8','#5070a0','#88a8d4']],hi:['#7a98c8',['#6a88b8','#8ab0dc']],sand:['#c8e4f4',['#dcf0fa','#b4d4ea']],cl:['#3a4a78','#2e3c68','#465a8a'],lip:'#a8e0ff',road:['#a8c8e8','#c8e0f4'],tree:'crys',tp:['#8ae8ff','#c8b8ff','#ffffff'],bush:['#5a78b8','#7a98d8','#ffffff']},
 desert:{n:'金字塔沙漠',c:'#f0b84a',mobs:['scarab','mummy','scarab','bee'],elite:'mummy',eliteN:'木乃伊大將',guard:'沙漠法老貓',def:1,
  gr:['#f0cd84',['#f8dea0','#e4bc70','#f4d690','#dcae62']],hi:['#f6d894',['#f8dea0','#e4bc70','#f4d690','#dcae62']],sand:['#f4e0ac',['#f8eac4','#ecd090']],cl:['#d89a58','#c88848','#e4ac6c'],lip:'#f0cf86',hlip:'#f4d690',road:['#e0d4b8','#f0e8d0'],palm:1},
 beach:{n:'魚骨海灘',c:'#f4dca0',mobs:['crab','fish','octo','slime'],elite:'crab',eliteN:'巨鉗蟹王',guard:'海盜船長貓',
  gr:['#f4dca0',['#f8e6b8','#ecd090','#fff0c8','#e4c484']],hi:['#f6e2ac',['#f8ecc4','#ead49a']],cl:['#d8a868','#c89858','#e4b878'],lip:'#f8e4b0',road:['#e8d4a8','#f4e4c4'],hzc:['#4ab8d8','#3aa0c8','#2a88b8'],lm:'lighthouse',deco:'shell',palm:1},
 snow:{n:'雪掌冰原',c:'#e0f0ff',mobs:['snow','yeti','bat','puff'],elite:'yeti',eliteN:'冰晶雪怪',guard:'雪掌巨人',
  gr:['#eef6fc',['#f8fcff','#dcecf8','#e4f0fa','#d0e4f4']],hi:['#f4faff',['#ffffff','#e0eef8']],cl:['#8aa8c8','#7898b8','#9ab8d8'],lip:'#ffffff',road:['#c8dcee','#dceaf6'],hzc:['#a8d8f8','#90c8f0','#78b8e8'],lm:'icepeak',deco:'pine',hzn:'冰面'},
 thunder:{n:'雷雲高原',c:'#9a9ab8',mobs:['puff','robot','gear','owl'],elite:'robot',eliteN:'雷電機甲',guard:'雷雲貓神',
  gr:['#8a8aa4',['#7a7a96','#9a9ab4','#6e6e8a','#a4a4bc']],hi:['#9898b0',['#8888a2','#a8a8c0']],cl:['#4a4a62','#3e3e56','#56566e'],lip:'#c8c8e0',road:['#b0b0c4','#c4c4d4'],hzc:['#ffe86a','#f0c83a','#d8a82a'],lm:'spire',deco:'rod',hzn:'雷區'},
 factory:{n:'罐頭工廠',c:'#8aa4b8',mobs:['robot','gear','rat','robot'],elite:'robot',eliteN:'罐頭機甲',guard:'暴走罐頭機甲',def:1,
  gr:['#a8b0b0',['#98a2a4','#b8c0bc','#8c989c','#a2b49a']],cl:['#7a8494','#6a7484','#8c96a4'],lip:'#a8b4a0',road:['#cfd2cc','#dfe2da'],belt:['#4a525c','#ffc83a','#e8b43a']},
 yarn:{n:'毛線丘陵',c:'#f8a8c0',mobs:['yarn','button','pear','rat'],elite:'yarn',eliteN:'毛線大王',guard:'縫紉貓婆婆',
  gr:['#f8c4d0',['#ffd0dc','#f0b4c4','#ffdce4','#e8a8bc']],cl:['#d8789a','#c8688a','#e888a8'],lip:'#ffe0ea',road:['#fff0d8','#fff8ec'],belt:['#c86a8a','#fff4c8','#ffb0c8'],lm:'sewbox',deco:'spool'},
 cloud:{n:'天空雲島',c:'#c8e8ff',mobs:['puff','owl','bee','starling'],elite:'owl',eliteN:'雲端貓頭鷹騎士',guard:'彩虹天馬貓',
  gr:['#e4f2ff',['#f4faff','#d4e8fa','#ffffff','#c8e0f8']],cl:['#a8c8e8','#98b8dc','#b8d4f0'],lip:'#ffffff',road:['#ffe9a0','#fff4c8'],belt:['#a8d0f0','#ffffff','#d0e8ff'],lm:'cloudcastle',deco:'cloudp',beltn:'強風'},
 void:{n:'虛空裂縫',c:'#7a4ab0',mobs:['imp','ghost','skull','wisp'],elite:'skull',eliteN:'虛空骷髏王',guard:'虛空吞噬者',
  gr:['#3a2a54',['#4a3668','#2e2044','#56407a','#36284c']],cl:['#1e1430','#160e26','#2a1c40'],lip:'#9a6ad8',road:['#6a4a9a','#8a6ab8'],belt:['#2a1a40','#c890ff','#8a5ad8'],lm:'monolith',deco:'obelisk',beltn:'引力帶'},
 volcano:{n:'熔岩火山',c:'#ff6a3a',mobs:['magma','imp','magma','bloom'],elite:'magma',eliteN:'熔岩巨獸',guard:'火山炎獸',def:1,erupt:'#ff6a1a',
  gr:['#5a4244',['#6a4e4c','#4a3438','#745650']],hi:['#6a4e4c',['#7a5a54','#5a4244']],cl:['#4a3438','#3a282e','#5c4044'],lip:'#6a4a48',hlip:'#7a5854',road:['#7a5e58','#8a6e66'],pool:['#2a1a1e','#b03a14','#ff7a1e','#ffb43a'],glow:['#ff7a1e','#ffd05a']},
 shroom:{n:'蘑菇森林',c:'#c86a8a',mobs:['shroom','wisp','owl','bloom'],elite:'shroom',eliteN:'毒菇大王',guard:'森林老樹精貓',
  gr:['#4a7a4a',['#3e6a40','#56885a','#36603a','#5e9060']],hi:['#56885a',['#4a7a4e','#62966a']],cl:['#5a4038','#4a342e','#6a4c42'],lip:'#6aa860',road:['#8a6a4a','#9a7a5a'],pool:['#2a3a1e','#4a8a2a','#8ad83a','#c8f86a'],glow:['#8ad83a','#d8ff7a'],lm:'bigshroom',deco:'mush',erupt:'#9ae04a',hzn:'毒沼'},
 reef:{n:'深海珊瑚礁',c:'#5ab0e0',mobs:['jelly','octo','fish','crab'],elite:'octo',eliteN:'巨大章魚王',guard:'珊瑚女王貓',
  gr:['#4a7ab8',['#3e6aa8','#5a8ac8','#36609c','#6a98d0']],hi:['#5a8ac8',['#4a7ab8','#6a9ad4']],cl:['#2e4a7a','#263e6a','#38588a'],lip:'#ff9ac0',road:['#e8d4b0','#f4e4c8'],pool:['#1a2a4a','#2a6ab8','#5ac8ff','#b8f0ff'],glow:['#5ac8ff','#c8f4ff'],lm:'coraltower',deco:'coral',erupt:'#5ac8ff',hzn:'漩渦'},
 star:{n:'星空神殿',c:'#5a6ad8',mobs:['starling','wisp','jelly','owl'],elite:'knight',eliteN:'星殿守衛',guard:'星座大貓',
  gr:['#2a3270',['#323a80','#222a60','#3a4490','#283078']],hi:['#323a80',['#2a3272','#3e4896']],cl:['#1a1e48','#14183c','#222858'],lip:'#ffe46a',road:['#ffe9a0','#fff4c8'],pool:['#0e1030','#3a2a8a','#a88aff','#ffe46a'],glow:['#c8a8ff','#ffe46a'],lm:'startower',deco:'starlamp',erupt:'#ffe46a',hzn:'星隕池'}}
// 章節：lv 是開放等級；hp/dmg 是這一章怪物的強度
const CHAP=[
 {n:'新手島',lv:1,max:10,t:{g:'meadow',d:'beach',f:'yarn',v:'shroom'},open:['g'],time:420,hp:.42,dmg:.55,boss:{n:'菇菇女王',m:'shroom',s:2.6,r:70,hp:.35},seat:'菇菇王座'},
 {n:'第一章・貓咪群島',lv:10,max:40,t:{g:'garden',d:'beach',f:'yarn',v:'shroom'},time:720,hp:1,dmg:1,boss:{n:'星落貓王',m:'knight',s:2.3,r:72,hp:1},seat:'星落王座'},
 {n:'第二章・沙海與礦坑',lv:40,max:70,t:{g:'mine',d:'desert',f:'factory',v:'reef'},time:720,hp:1.2,dmg:1.15,boss:{n:'沙漠法老貓',m:'mummy',s:3.4,r:74,hp:1.15},seat:'法老王座'},
 {n:'第三章・冰與火',lv:70,max:100,t:{g:'grave',d:'snow',f:'cloud',v:'volcano'},time:720,hp:1.4,dmg:1.3,boss:{n:'熔岩巨獸',m:'magma',s:3.6,r:78,hp:1.3},seat:'熔岩王座'},
 {n:'第四章・星空盡頭',lv:100,max:120,t:{g:'crystal',d:'thunder',f:'void',v:'star'},time:720,hp:1.6,dmg:1.45,boss:{n:'夢魘大貓',m:'knight',s:2.8,r:80,hp:1.5,tint:'#3a1a5a'},seat:'夢魘王座'}]
// 島嶼詞綴：每天每章換一組（主城決定、帶進來）
const MODS={swift:{n:'迅捷怪群',d:'怪物移動速度 +25%'},tough:{n:'鋼鐵皮毛',d:'怪物生命 +30%'},fury:{n:'狂怒',d:'怪物傷害 +30%'},meteor:{n:'流星雨',d:'每 6 秒有流星砸在你附近'},horde:{n:'大軍來襲',d:'每個巢穴多 2 隻怪'},gold:{n:'寶藏島',d:'星屑 +50%'},bless:{n:'好運開局',d:'一開始就送一個遺物'},elite:{n:'精英出沒',d:'巢穴有機會跑出精英怪'}}
// 這一場的設定：從主城帶進來（EXL.ch / mode / isl），或直接開網頁用 ?ch=2&mode=quick&isl=d 試玩
for(const k in ISL){let t=ISL[k];t.hi??=t.gr;t.sand??=[t.gr[0],t.gr[1]];t.hlip??=t.lip;t.pool??=['#2a1a1e','#b03a14','#ff7a1e','#ffb43a'];t.glow??=['#ff7a1e','#ffd05a'];t.hzc??=['#c89a50','#b88840','#a07430'];t.belt??=['#4a525c','#ffc83a','#e8b43a'];t.erupt??='#ff6a1a'}
const CF=(()=>{let L=null;try{L=/[?&]run/.test(location.search)&&parent!==window&&parent.EXL||null}catch{}
 let q=new URLSearchParams(location.search),ch=L&&L.ch!=null?+L.ch:q.has('ch')?+q.get('ch'):1;if(!CHAP[ch])ch=1
 let C=CHAP[ch],m0=L?L.mode:q.get('mode'),mode=m0==='quick'||m0==='boss'||m0==='town'?m0:'main',isl=(L?L.isl:q.get('isl'))||'g';if(!'gdfv'.includes(isl)||isl.length!==1)isl='g'
 if(mode==='quick'&&!(C.open||'gdfv').includes(isl))isl=(C.open||['g'])[0]
 let open=mode==='town'?[]:mode==='quick'?[isl]:C.open||['g','d','f','v'],OP={},TH={};for(const k of 'gdfv'){OP[k]=open.includes(k);TH[k]={key:C.t[k],...ISL[C.t[k]]}}
 let mods=mode==='main'?String((L?L.mods:q.get('mods'))||'').split(',').filter(k=>MODS[k]).slice(0,3):[],M={};for(const k of mods)M[k]=1
 return {ch,C,mode,isl,OP,TH,n:open.length,time:mode==='town'?1e9:mode==='quick'?300:C.time,mods,M}})()
// ---------- 世界：營地、花園島（草地＋高台＋沙灘）、首領島 ----------
let blocks=[],bushes=[],doors=[]
const WATER=-84,GX0=-3420,GZ0=-3260,GC=12,GW=650,GH=596,HG=new Float32Array(GW*GH).fill(NaN)
const hAt=(x,z)=>{let i=Math.floor((x-GX0)/GC),j=Math.floor((z-GZ0)/GC);return i<0||j<0||i>=GW||j>=GH?NaN:HG[j*GW+i]}
const gy=(x,z)=>{let h=hAt(x,z);return h===h?h:-62}
const BOSSC=[-420,-1900]
// 島：g 花園、d 沙漠、f 工廠、v 火山；hp/dmg/xp 是怪物強度與經驗倍率
const C0=CF.C,TH=CF.TH,OP=CF.OP,ZONE={c:{n:'遠征營地'},b:{n:C0.seat}}
for(const [k,st,hp,dmg,xp] of [['g',1,1,1,1],['d',2,1.45,1.18,1.5],['f',2,1.55,1.18,1.5],['v',3,2.1,1.4,2.2]])ZONE[k]={n:TH[k].n,st,hp:hp*C0.hp,dmg:dmg*C0.dmg,xp,c:TH[k].c}
function zoneAt(x,z){return hypot(x-BOSSC[0],z-BOSSC[1])<900&&x<430?'b':z>1160&&x>-1420?'d':z<-1130&&x>430?'v':x>880?'f':x<-820?'g':'c'}
function seeded(n){return()=>(n=n*16807%2147483647)/2147483647}
const WORLD=(()=>{let rnd=seeded(7);const seedDo=(n,f)=>{let q=rnd;rnd=seeded(n);let r=f();rnd=q;return r},floor=Math.floor,TX=TOUCH?1024:2048
 const root=new T.Group;scene.add(root);const chunks=new Map,ghosts=[]
 let G=null;const at=(x,z)=>{if(G)return G;let k=floor(x/760)+','+floor(z/760),g=chunks.get(k);if(!g){g=new T.Group;root.add(g);chunks.set(k,g)}return g}
 const A=(geo,c,x=0,y=0,z=0,ol=0,o)=>Cat.add(at(x,z),geo,c,x,y,z,ol,o),IC=[new T.IcosahedronGeometry(1,1),new T.IcosahedronGeometry(1,2),new T.OctahedronGeometry(1,1)],B=(c,x,y,z,a,b=a,d=a,ol=0,r)=>Cat.add(at(x,z),IC[max(a,b,d)>(TOUCH?60:22)?1:max(a,b,d)>7?0:2],c,x,y,z,0,{s:[a,b,d],r})
 const jit=(c,k=.06)=>{let q=new T.Color(c);q.offsetHSL((rnd()-.5)*k*.4,(rnd()-.5)*k,(rnd()-.5)*k);return '#'+q.getHexString()}
 // 做一次、到處放：樹、石頭、棕櫚共用同一份模型
 const stamp=f=>{let g=new T.Group;G=g;f();G=null;Cat.bake(g);solid(g);return g},put=(p,x,y,z,s,ry,fade)=>{let g=p.clone();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;root.add(g);if(fade)ghosts.push({g,x,z,y,h:fade*s,on:0});return g}
 function blob(cx,cz,rx,rz,w=.13,n=64){let q=[1,2,3,4].map(()=>rnd()*TAU),P=[];for(let i=0;i<n;i++){let a=i/n*TAU,k=1+w*(sin(a*2+q[0])*.5+sin(a*3+q[1])*.6+sin(a*5+q[2])*.4+sin(a*8+q[3])*.22);P.push([cx+cos(a)*rx*k,cz+sin(a)*rz*k])}return P}
 const inP=(P,x,z)=>{if(!P.bb){let X=P.map(p=>p[0]),Z=P.map(p=>p[1]);P.bb=[min(...X),max(...X),min(...Z),max(...Z)]}let q=P.bb;if(x<q[0]||x>q[1]||z<q[2]||z>q[3])return false;let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){let [a,b]=P[i],[d,e]=P[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
 const edgeD=(P,x,z)=>{let m=1e9;for(let i=0;i<P.length;i++){let [a,b]=P[i],[c,d]=P[(i+1)%P.length],u=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2));m=min(m,hypot(a+(c-a)*u-x,b+(d-b)*u-z))}return m}
 const grow=(P,k)=>{let n=P.length;return P.map((p,i)=>{let a=P[(i+n-1)%n],b=P[(i+1)%n],an=atan2(b[1]-a[1],b[0]-a[0]);return [p[0]+sin(an)*k,p[1]-cos(an)*k]})}
 // 地面貼圖（手繪感色塊、小路）
 function top(P,y,paint){let xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=min(...xs)-20,z0=min(...zs)-20,w=max(...xs)+20-x0,h=max(...zs)+20-z0,S=TX/max(w,h),c=document.createElement('canvas');c.width=round(w*S);c.height=round(h*S);let g=c.getContext('2d');g.scale(S,S);g.translate(-x0,-z0);paint(g,x0,z0,w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=TOUCH?2:8;t.flipY=false
  let q=new T.ShapeGeometry(new T.Shape(P.map(p=>new T.Vector2(p[0],p[1])))),a=q.attributes.position,uv=q.attributes.uv,nn=q.attributes.normal,ix=q.index.array;for(let i=0;i<a.count;i++){let u=a.getX(i),v=a.getY(i);a.setXYZ(i,u,y,v);uv.setXY(i,(u-x0)/w,(v-z0)/h);nn.setXYZ(i,0,1,0)}for(let i=0;i<ix.length;i+=3){let k=ix[i];ix[i]=ix[i+1];ix[i+1]=k}
  let m=new T.Mesh(q,new T.MeshStandardMaterial({map:t,roughness:.95,side:T.DoubleSide}));m.receiveShadow=true;m.frustumCulled=false;root.add(m)}
 const soft=(g,c,x,z,r,o)=>{let q=g.createRadialGradient(x,z,r*.1,x,z,r);q.addColorStop(0,c);q.addColorStop(.7,c);q.addColorStop(1,c+'00');g.globalAlpha=o;g.fillStyle=q;g.beginPath();g.arc(x,z,r,0,TAU);g.fill();g.globalAlpha=1}
 const patchy=(base,cols,n=260,r0=30,r1=130)=>(g,x0,z0,w,h)=>{g.fillStyle=base;g.fillRect(x0,z0,w,h);for(let i=0;i<n;i++)soft(g,cols[i%cols.length],x0+rnd()*w,z0+rnd()*h,r0+rnd()*(r1-r0),.35);g.globalAlpha=.22;for(let i=0;i<n*12;i++){g.fillStyle=cols[(i*7)%cols.length];g.fillRect(x0+rnd()*w,z0+rnd()*h,3+rnd()*4,2+rnd()*3)}g.globalAlpha=1}
 const smooth=(a,b,k=0,n=12)=>{let P=[],L=hypot(b[0]-a[0],b[1]-a[1]);for(let i=0;i<=n;i++){let u=i/n,s=sin(u*PI)*k;P.push([a[0]+(b[0]-a[0])*u+s*(b[1]-a[1])/L,a[1]+(b[1]-a[1])*u-s*(b[0]-a[0])/L])}return P}
 function road(g,pts,w,c1='#cfa76a',c2='#e0bd84'){const L=(ww,o)=>{g.globalAlpha=o;g.strokeStyle=c1;g.lineWidth=ww;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0]+sin(i*3)*8,p[1]+cos(i*2)*8):g.moveTo(...p));g.stroke();g.globalAlpha=1};L(w+34,.3);L(w+16,.5);L(w,1);for(let i=0;i<pts.length-1;i++)for(let k=0;k<12;k++){let u=rnd();soft(g,c2,pts[i][0]+(pts[i+1][0]-pts[i][0])*u+(rnd()-.5)*w*.7,pts[i][1]+(pts[i+1][1]-pts[i][1])*u+(rnd()-.5)*w*.7,14+rnd()*26,.4)}}
 // 樓梯（同時是斜坡碰撞）
 const ramps=[],rampAt=(r,x,z)=>{let dx=x-r.x,dz=z-r.z;return [dx*cos(r.ry)-dz*sin(r.ry),dx*sin(r.ry)+dz*cos(r.ry)]}
 function stairs(x,z,y0,y1,w,ry,n){ramps.push({x,z,y0,y1,w,ry,n});let H=(y1-y0)/n;for(let i=0;i<n;i++)for(let k=0;k<4;k++){let lx=(k-1.5)*w/4,lz=i*36;A(new T.BoxGeometry(w/4-3,H*(n-i)+4,38),jit('#e2d8bc',.05),x+lx*cos(ry)+lz*sin(ry),y0+H*(n-i)/2,z-lx*sin(ry)+lz*cos(ry),0,{r:[0,ry,0]})}}
 function cliff(P,y0,y1,cols,lip,step=TOUCH?72:56){let n=P.length;for(let i=0;i<n;i++){let a=P[i],b=P[(i+1)%n],L=hypot(b[0]-a[0],b[1]-a[1]),an=atan2(b[1]-a[1],b[0]-a[0]),k=max(1,round(L/step));for(let j=0;j<k;j++){let u=(j+.5)/k,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,nx=sin(an),nz=-cos(an),H=y1-y0,ww=L/k,o=6+rnd()*14
   A(new T.BoxGeometry(ww*(.94+rnd()*.14),H*(.86+rnd()*.12),44),jit(cols[floor(rnd()*cols.length)],.08),x-nx*o*.2,y0+H*.45,z-nz*o*.2,0,{r:[(rnd()-.5)*.08,-an,(rnd()-.5)*.06]})
   if(rnd()<.4)A(new T.BoxGeometry(ww*.6,H*(.3+rnd()*.3),30),jit(cols[0],.1),x+nx*(16+rnd()*14),y0+H*.18,z+nz*(16+rnd()*14),0,{r:[0,-an+(rnd()-.5)*.5,0]})
   if(ramps.some(r=>{let [l,m]=rampAt(r,x,z);return abs(l)<r.w/2+12&&m>-70&&m<70}))continue
   B(jit(lip,.05),x+nx*4,y1-8,z+nz*4,ww*.62,13+rnd()*5,26,0,[0,-an,0]);if(rnd()<.5)B(jit(lip,.05),x+nx*14,y1-20-rnd()*8,z+nz*14,ww*.24,14+rnd()*8,13,0,[0,-an,0])}}}
 function foam(P,dark){for(const [k,o,c] of [[70,.5,dark?'#8a7ad8':'#6fe0dc'],[34,.6,dark?'#b4a0ff':'#a0f0e4']]){let m=new T.Mesh(new T.ShapeGeometry(new T.Shape(grow(P,k).map(p=>new T.Vector2(p[0],-p[1])))),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=WATER+1-k*.004;m.renderOrder=1;root.add(m)}
  let v=[],ix=[];for(const [k,w] of [[20,7],[56,4]]){let Q=grow(P,k),n=Q.length;for(let i=0;i<n;){let l=3+floor(rnd()*6);for(let j=0;j<=l;j++){let p=Q[(i+j)%n],q=Q[(i+j+1)%n],an=atan2(q[1]-p[1],q[0]-p[0]),ww=w*sin(clamp(j/l,.04,.96)*PI),b=v.length/3;v.push(p[0]+sin(an)*ww,WATER+3,p[1]-cos(an)*ww,p[0]-sin(an)*ww,WATER+3,p[1]+cos(an)*ww);if(j<l)ix.push(b,b+1,b+2,b+1,b+3,b+2)}i+=l+1}}
  let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);let m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#f4fffc',transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false}));m.renderOrder=2;m.frustumCulled=false;root.add(m)}
 const bridges=[]
 function bridge(a,b,y=0){bridges.push([a,b,y]);let L=hypot(b[0]-a[0],b[1]-a[1]),an=atan2(b[1]-a[1],b[0]-a[0]),n=round(L/34),ux=cos(an),uz=sin(an);for(let i=0;i<=n;i++){let u=i/n,h=y+6+sin(u*PI)*34,X=a[0]+ux*L*u,Z=a[1]+uz*L*u;A(new T.BoxGeometry(31,11,146),jit('#c48a52',.08),X,h-5,Z,0,{r:[0,-an,0]});for(const s of [-1,1]){if(i%4===0){A(new T.CylinderGeometry(8,9,76,8),'#8a5a38',X-uz*s*74,h+20,Z+ux*s*74,0);B('#f4e4c0',X-uz*s*74,h+62,Z+ux*s*74,11,11,11,0)}if(i<n)A(new T.BoxGeometry(35,7,7),'#e8c890',X+ux*17-uz*s*74,h+46,Z+uz*17+ux*s*74,0,{r:[0,-an,0]})}}
  for(let i=1;i<4;i++)for(const s of [-1,1])A(new T.CylinderGeometry(11,13,170,8),'#7a4c2e',a[0]+ux*L*i/4-uz*s*58,y-60,a[1]+uz*L*i/4+ux*s*58,0)}
 // ---- 擺設模型 ----
 const TREE=[['#58b04a','#72c85c','#92dc74'],['#f08aa8','#ffa8c0','#ffd0dc'],['#f0a040','#ffba54','#ffd880'],['#3a9a7a','#4cb48c','#74d0a4']].map((C,pal)=>stamp(()=>{A(new T.CylinderGeometry(11,19,86,8),'#8a5a38',0,43,0);for(let i=0;i<4;i++)A(new T.CylinderGeometry(4,9,34,6),'#7a4c2e',cos(i*1.6)*15,10,sin(i*1.6)*15,0,{r:[sin(i*1.6)*.7,0,-cos(i*1.6)*.7]})
  B(C[0],0,138,0,74,60,74,0);for(let r=0;r<3;r++){let n=[9,8,5][r],R=[66,56,30][r],Y=[112,148,182][r];for(let i=0;i<n;i++){let a=i/n*TAU+r*.4;B(jit(C[min(2,r+(i%3===0?1:0))],.04),cos(a)*R,Y,sin(a)*R,[30,29,26][r],[25,25,22][r],[30,29,26][r],0)}}B(C[2],0,202,0,26,18,26,0)
  for(let i=0;i<7;i++){let a=i*.9;B(pal===1?'#fff2f6':pal===2?'#ffe9a0':'#ff6a6a',cos(a)*82,120+(i*37)%50,sin(a)*82,6,6,6,0)}}))
 const rockM=c=>[0,1,2].map(v=>stamp(()=>{for(const [a,b,q,h] of v?[[0,0,1,1],[52,16,.6,.55]]:[[0,0,1,1.1]])A(new T.DodecahedronGeometry(42*q,0),jit(c,.05),a,26*h,b,0,{s:[1,.95*h+.2,.86],r:[rnd()*.3,rnd()*3,rnd()*.2]})})),ROCK=rockM('#d8c094'),SROCK=rockM('#ead6ac')
 const PALM=stamp(()=>{let px=0;for(let i=0;i<7;i++){A(new T.CylinderGeometry(13-i,15-i,34,8),i%2?'#b88a54':'#a87a48',px,16+i*30,0,0,{r:[0,0,-.1]});px+=4.5}for(let i=0;i<7;i++){let a=i/7*TAU;for(let k=1;k<5;k++)A(new T.ConeGeometry(19-k*2.6,46,4),jit(k%2?'#4aa850':'#62bc5c',.04),px+cos(a)*k*25,236-k*k*3.4,sin(a)*k*25,0,{s:[1,1,.35],r:[0,-a,-PI/2-.12*k]})}for(let i=0;i<3;i++)B('#8a5a34',px+cos(i*2)*13,212,sin(i*2)*13,12,12,12,0)})
 const totemM=(c)=>stamp(()=>{A(new T.BoxGeometry(76,18,64),jit(c),0,9,0);A(new T.CylinderGeometry(25,31,112,6),c,0,70,0);A(new T.BoxGeometry(66,44,54),c,0,142,0);for(const q of [-1,1])A(new T.ConeGeometry(15,30,4),c,q*21,176,0,0,{r:[0,PI/4,q*-.12]});A(new T.CylinderGeometry(13,13,3,16),'#5a4a4a',0,142,28,0,{r:[PI/2,0,0]});A(new T.CylinderGeometry(8,8,4,16),'#8ae8ff',0,142,29,0,{r:[PI/2,0,0]})}),TOTEM=totemM('#d8cdb4')
 const hut=(x,z,s,c,c2,ry)=>{put(stamp(()=>{A(new T.CylinderGeometry(86,94,110,12),'#fff0d8',0,55,0);A(new T.ConeGeometry(134,100,12),c,0,160,0);A(new T.CylinderGeometry(124,134,14,12),c2,0,112,0);for(const q of [-1,1]){A(new T.ConeGeometry(28,58,4),c,q*56,196,0,0,{r:[0,PI/4,-q*.3]});A(new T.ConeGeometry(16,36,4),'#ffc8d0',q*55,192,8,0,{r:[0,PI/4,-q*.3]})}A(new T.CylinderGeometry(31,31,12,20),'#8a5a38',0,50,88,0,{r:[PI/2,0,0]});A(new T.BoxGeometry(62,50,12),'#8a5a38',0,25,88);for(const q of [-1,1])A(new T.CylinderGeometry(13,13,8,16),'#8ad8f0',q*58,66,72,0,{r:[PI/2,0,q*.7]})}),x,0,z,s,ry,240);blocks.push({x,z,r:104*s})}
 const tree=(x,z,s,p,y=0)=>{put(TREE[p],x,y,z,s,rnd()*6,230);blocks.push({x,z,r:24*s})},rock=(x,z,s,y=0,M=ROCK)=>{put(M[floor(rnd()*3)],x,y,z,s,rnd()*6);blocks.push({x,z,r:44*s})},palm=(x,z,s,y)=>{put(PALM,x,y,z,s,rnd()*6,270);blocks.push({x,z,r:17*s})}
 const grass=(x,z,y=0,c='#4a9a34')=>{for(let i=0;i<4;i++){let a=i*1.6+rnd();A(new T.ConeGeometry(4.5,24+rnd()*20,4),jit(c),x+cos(a)*7,y+12,z+sin(a)*6,0,{r:[sin(a)*.5,0,-cos(a)*.5]})}}
 const flower=(x,z,y=0)=>{let c=['#ffffff','#ffd24a','#ff9ac8','#c8a4ff'][floor(rnd()*4)];for(let k=0;k<3;k++){let a=x+(rnd()-.5)*46,b=z+(rnd()-.5)*36;A(new T.CylinderGeometry(1.4,1.4,15,4),'#4a9a3a',a,y+7,b);for(let i=0;i<5;i++)B(c,a+cos(i*1.257)*5,y+16,b+sin(i*1.257)*5,4.4,2.6,4.4,0);B('#ffb83a',a,y+17,b,3,2.6,3,0)}}
 const yarn=(x,z,r,c)=>{B(c,x,r*.9,z,r,r,r,0);for(let i=0;i<4;i++)A(new T.TorusGeometry(r*.96,r*.07,6,24),jit(c,.16),x,r*.9,z,0,{r:[i*.7,i*.9,0]});blocks.push({x,z,r})}
 // ---- 主城：霓虹貓街（只有一座島，所有 NPC 都在這裡；霓影巷的夜晚霓虹風） ----
 if(CF.mode==='town'){
  let sea=new T.Mesh(new T.CircleGeometry(9000,48),new T.MeshStandardMaterial({color:'#1a1a46',roughness:.35,metalness:.1}));sea.rotation.x=-PI/2;sea.position.set(0,WATER,0);sea.receiveShadow=true;root.add(sea)
  const tP=blob(0,0,1500,1150,.05,90),glowAt=(geo,c,x,y,z,k=1.4,o=1,ry=0)=>{let m=new T.Mesh(geo,GLOW(c,k,o));m.position.set(x,y,z);m.rotation.y=ry;root.add(m);return m}
  const NEON=['#ff4ab8','#4ae8ff','#ffd84a','#b07aff','#5affa8','#ff8a4a']
  top(tP,0,(g,a,b,w,h)=>{patchy('#3a3254',['#423a5e','#342c4a','#4a3e66','#38345a'],300,40,160)(g,a,b,w,h)
   for(let r=0;r<7;r++)for(let i=0,n=8+r*8;i<n;i++){let q=i/n*TAU+r*.3;g.fillStyle=jit(r%2?'#4a3e66':'#3e3458',.05);g.beginPath();g.ellipse(cos(q)*r*62,sin(q)*r*62,30,24,q,0,TAU);g.fill()}
   for(let k=0;k<4;k++){let a0=k*PI/2+PI/4;g.strokeStyle=k%2?'#4ae8ff':'#ff4ab8';g.globalAlpha=.5;g.lineWidth=7;g.setLineDash([40,26]);g.beginPath();g.moveTo(cos(a0)*470,sin(a0)*470);g.lineTo(cos(a0)*1300,sin(a0)*1000);g.stroke()}
   g.setLineDash([]);for(const [r,c] of [[440,'#c87aff'],[452,'#4ae8ff']]){g.strokeStyle=c;g.lineWidth=6;g.globalAlpha=.55;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}g.globalAlpha=1
   for(let i=0;i<120;i++){let x=a+rnd()*w,z=b+rnd()*h;soft(g,NEON[i%NEON.length],x,z,20+rnd()*40,.12)}})
  foam(tP,1);cliff(tP,-150,0,['#2a2238','#221c30','#342a44'],'#6a4a8a')
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){let x=GX0+(i+.5)*GC,z=GZ0+(j+.5)*GC;HG[j*GW+i]=inP(tP,x,z)&&edgeD(tP,x,z)>12?0:NaN}
  // 店面：牆、招牌、窗戶燈、遮雨棚
  const house=(x,z,ry,w,c,sc,i)=>{let d=150,H=190+(i%3)*50,ux=sin(ry),uz=cos(ry),px=-uz,pz=ux
   A(new T.BoxGeometry(w,H,d),jit(c,.04),x,H/2,z,0,{r:[0,ry,0]});A(new T.BoxGeometry(w+24,18,d+24),'#1a1428',x,H+9,z,0,{r:[0,ry,0]})
   if(i%2)A(new T.ConeGeometry(w*.62,70,4),jit('#3a2a52',.05),x,H+52,z,0,{r:[0,ry+PI/4,0],s:[1,1,.6]})
   let fx=x+ux*(d/2+2),fz=z+uz*(d/2+2)
   A(new T.BoxGeometry(70,110,6),'#1a1020',fx,55,fz,0,{r:[0,ry,0]})
   for(let k=0;k<5;k++)A(new T.BoxGeometry(w/5-2,8,60),k%2?sc:'#f4ecff',fx+ux*28+px*(k-2)*w/5,130,fz+uz*28+pz*(k-2)*w/5,0,{r:[.35,ry,0]})
   glowAt(new T.PlaneGeometry(w*.7,34),sc,fx+ux*4,H-34,fz+uz*4,1.6,.95,ry)
   for(const s of [-1,1])for(const yy of [H*.55]){glowAt(new T.PlaneGeometry(34,30),'#ffd88a',fx+ux*3+px*s*w*.3,yy+40,fz+uz*3+pz*s*w*.3,1.1,.85,ry)}
   for(let k=0;k<3;k++)blocks.push({x:x+px*(k-1)*w*.33,z:z+pz*(k-1)*w*.33,r:Math.max(55,w*.2)})}
  // 南邊是矮攤位（不擋鏡頭）：櫃台、彩色遮棚、霓虹招牌
  const stall=(x,z,ry,sc,i)=>{let ux=sin(ry),uz=cos(ry),px=-uz,pz=ux
   A(new T.BoxGeometry(170,56,60),jit(['#4a3a62','#3a4a6a','#5a3a5a'][i%3],.05),x,28,z,0,{r:[0,ry,0]});A(new T.BoxGeometry(180,8,70),'#e8dcff',x,60,z,0,{r:[0,ry,0]})
   for(const s of [-1,1])A(new T.CylinderGeometry(4,4,130,6),'#1a1428',x+px*s*82-ux*24,65,z+pz*s*82-uz*24)
   for(let k=0;k<5;k++)A(new T.BoxGeometry(36,6,90),k%2?sc:'#fff4fa',x+px*(k-2)*36-ux*6,132,z+pz*(k-2)*36-uz*6,0,{r:[-.3,ry,0]})
   glowAt(new T.PlaneGeometry(120,22),sc,x-ux*30,150,z-uz*30,1.6,.95,ry);for(let k=0;k<4;k++)B(['#ffd84a','#ff8ac0','#8ae8ff','#5affa8'][(k+i)%4],x+px*(k-1.5)*34,72,z+pz*(k-1.5)*34,10,9,10)
   blocks.push({x,z,r:62},{x:x+px*60,z:z+pz*60,r:40},{x:x-px*60,z:z-pz*60,r:40})}
  // NPC 攤位：繞著廣場一圈，店面在後面
  const N=24,slots=[]
  for(let i=0;i<N;i++){let a=-PI/2+(i+.5)/N*TAU,r=i%2?690:640,x=cos(a)*r*1.08,z=sin(a)*r*.86,ry=atan2(-x,-z)
   if(abs(a+PI/2)<.2)continue
   let hx=x-sin(ry)*230,hz=z-cos(ry)*230
   if(hAt(hx,hz)===0){if(z>120)stall(hx+sin(ry)*90,hz+cos(ry)*90,ry,NEON[i%NEON.length],i);else house(hx,hz,ry,190+(i%3)*30,['#3a2a52','#2a3a5a','#4a2a4a','#2a4248'][i%4],NEON[i%NEON.length],i)}
   slots.push({x,z,ry,sx:hx+sin(ry)*80,sz:hz+cos(ry)*80,c:NEON[i%NEON.length]})}
  // 北邊：遠征傳送門
  {let x=0,z=-820;for(const s of [-1,1]){A(new T.BoxGeometry(60,300,60),'#2a2040',x+s*170,150,z);glowAt(new T.BoxGeometry(66,12,66),'#4ae8ff',x+s*170,300,z)}
   A(new T.BoxGeometry(420,50,70),'#2a2040',x,320,z);glowAt(new T.PlaneGeometry(380,40),'#ff4ab8',x,320,z+36,1.6,.95)
   let ring=glowAt(new T.TorusGeometry(140,10,8,48),'#7ae8ff',x,150,z,1.6,.9);ring.rotation.x=0;glowAt(new T.CircleGeometry(132,40),'#4a6aff',x,150,z,1,.35)
   for(const s of [-1,1])blocks.push({x:x+s*170,z,r:50})}
  // 廣場中間：霓虹貓雕像噴泉
  {A(new T.CylinderGeometry(150,170,30,24),'#3a3050',0,15,0);A(new T.CylinderGeometry(126,126,8,24),'#5aa8ff',0,30,0);A(new T.CylinderGeometry(30,40,90,10),'#4a3e66',0,70,0)
   B('#2a2040',0,150,0,46,44,42);for(const s of [-1,1])A(new T.ConeGeometry(16,34,4),'#2a2040',s*24,198,0,0,{r:[0,PI/4,s*-.2]});for(const s of [-1,1])glowAt(new T.SphereGeometry(7,10,8),'#ffd84a',s*16,158,38,1.8)
   glowAt(new T.TorusGeometry(160,4,6,64),'#ff4ab8',0,34,0,1.4,.9).rotation.x=PI/2;blocks.push({x:0,z:0,r:165})}
  // 路燈與燈籠
  for(let i=0;i<12;i++){let a=i/12*TAU+.13,x=cos(a)*470,z=sin(a)*380;if(z<-300&&abs(x)<260)continue;A(new T.CylinderGeometry(6,9,170,8),'#1a1428',x,85,z);glowAt(new T.SphereGeometry(16,12,8),NEON[i%NEON.length],x,180,z,1.7);blocks.push({x,z,r:14})}
  for(let i=0;i<60;i++){let a=i/60*TAU,x=cos(a)*560,z=sin(a)*450;glowAt(new T.SphereGeometry(7,8,6),NEON[i%3],x,150+sin(i*.9)*10,z,1.6,.9)}
  // 外圈：販賣機、盆栽、紙箱
  const VEND=stamp(()=>{A(new T.BoxGeometry(70,140,50),'#d84a6a',0,70,0);A(new T.BoxGeometry(56,70,4),'#bfe8ff',0,90,26);for(let k=0;k<3;k++)B(['#ffd84a','#5affa8','#ff8ac0'][k],(k-1)*16,96,27,7,7,3)}),POT=stamp(()=>{A(new T.CylinderGeometry(22,16,36,10),'#6a4a3a',0,18,0);for(let k=0;k<5;k++)B(k%2?'#3a8a5a':'#4aa868',cos(k*1.3)*12,48+k*6,sin(k*1.3)*12,18,16,18)})
  for(let i=0,t=0;i<26&&t<900;t++){let a=rnd()*TAU,r=1000+rnd()*300,x=cos(a)*r,z=sin(a)*r*.8;if(hAt(x,z)!==0||edgeD(tP,x,z)<60||blocks.some(b=>hypot(b.x-x,b.z-z)<b.r+60))continue;put(i%3?POT:VEND,x,0,z,1,atan2(-x,-z));blocks.push({x,z,r:34});i++}
  for(const g of chunks.values()){Cat.bake(g);solid(g)}
  root.updateMatrixWorld(true);root.traverse(o=>{o.matrixAutoUpdate=false})
  const map=document.createElement('canvas');map.width=680;map.height=600;{let g=map.getContext('2d');g.fillStyle='#1a1a46';g.fillRect(0,0,680,600);g.fillStyle='#3a3050';g.beginPath();tP.forEach(p=>g.lineTo(...mp(...p)));g.fill()}
  return {ghosts,spots:[],chests:[],map,sea,hz:[],belts:[],stones:[],guards:[],town:{slots,P:tP}}}
 // ---- 海 ----
 let sea=new T.Mesh(new T.CircleGeometry(9000,48),new T.MeshStandardMaterial({color:'#1f9cb4',roughness:.4,metalness:.05}));sea.rotation.x=-PI/2;sea.position.set(300,WATER,200);sea.receiveShadow=true;root.add(sea)
 // ---- 島 ----
 const BR=['#b8693a','#a85a32','#c87a48'],LIP='#7cc850'
 const cP=blob(0,0,680,560,.09),gP=blob(-2050,-60,1050,760,.15),gB=blob(-1960,240,1260,900,.1),bP=blob(...BOSSC,760,600,.05),hP=blob(-2480,-430,340,200,.1,36)
 const TG=TH.g,TD=TH.d,TF=TH.f,TV=TH.v
 let SZ=0;for(let z=300;z<1000;z+=6)if(inP(gP,-1905,z))SZ=z
 if(OP.g){stairs(-1905,SZ+8,-66,0,210,0,4)
 {let x=-2440,z=-430,dx=sin(.35),dz=cos(.35);while(inP(hP,x,z)){x+=dx*4;z+=dz*4}stairs(x+dx*8,z+dz*8,0,96,180,.35,5)}
 top(gB,-66,(g,a,b,w,h)=>patchy(TG.sand[0],TG.sand[1],300,40,160)(g,a,b,w,h));foam(gB,TG.dark)
 top(gP,0,(g,a,b,w,h)=>{patchy(TG.gr[0],TG.gr[1],420)(g,a,b,w,h);let R=TG.road;road(g,smooth([-860,20],[-2000,-60],-70),104,...R);road(g,smooth([-2000,-60],[-2780,60],80),88,...R);road(g,smooth([-2000,-60],[-1905,SZ],60),96,...R);road(g,smooth([-2130,-60],[-2350,-190],20),84,...R);if(TG.grave)for(let i=0;i<14;i++){let x=-3000+rnd()*2000,z=-700+rnd()*1300;soft(g,'#3a3450',x,z,90+rnd()*90,.5)}if(TG.cart){g.strokeStyle='#5a4030';g.lineWidth=7;for(const o of [-10,10]){g.beginPath();smooth([-900,40+o],[-2700,80+o],60).forEach(p=>g.lineTo(...p));g.stroke()}}});cliff(gP,-70,0,TG.cl,TG.lip)
 top(hP,96,patchy(TG.hi[0],TG.hi[1],60));cliff(hP,0,96,TG.cl,TG.hlip,50)}
 top(cP,0,(g,a,b,w,h)=>{patchy('#8cd05a',['#7ac44c','#a0dc6c','#6ab844','#98d862'],160)(g,a,b,w,h);for(const e of [[-760,20],[-90,-640]])road(g,smooth([0,0],e,30),92);soft(g,'#e8dcc0',0,0,300,1);for(let r=0;r<5;r++)for(let i=0,n=6+r*7;i<n;i++){let q=i/n*TAU+r;g.fillStyle=jit('#d8c8a4',.06);g.beginPath();g.ellipse(cos(q)*r*56,sin(q)*r*56,26,22,q,0,TAU);g.fill()}});foam(cP);cliff(cP,-150,0,BR,LIP)
 top(bP,0,(g,a,b,w,h)=>{patchy('#a494dc',['#b4a4ea','#9484cc','#c0b4f0'],220)(g,a,b,w,h);let [x,z]=BOSSC;for(const [r,l,c] of [[470,10,'#f4ecff'],[440,4,'#ffe9a0'],[250,8,'#f4ecff'],[100,6,'#ffe9a0']]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.arc(x,z,r,0,TAU);g.stroke()}g.lineWidth=6;g.strokeStyle='#fff2c0';for(let s=0;s<2;s++){g.beginPath();for(let i=0;i<4;i++){let q=i*TAU/3+s*PI/3+.52;g.lineTo(x+cos(q)*440,z+sin(q)*440)}g.stroke()}g.fillStyle='#fff2c0';for(const [u,v,p,q] of [[0,16,42,34],[-46,-22,15,19],[-18,-50,15,19],[18,-50,15,19],[46,-22,15,19]]){g.beginPath();g.ellipse(x+u,z+v,p,q,0,0,TAU);g.fill()}});foam(bP,1);cliff(bP,-150,0,['#7a68b0','#6a58a0','#8c7ac0'],'#b8a4ec')
 if(OP.g)bridge([-640,20],[-1040,30]);bridge([-90,-500],[-260,-1350])
 // ---- 沙漠、工廠、火山（地形） ----
 const voids=[],hz=[],isl={g:{P:gP},d:{},f:{},v:{}},edgePt=(P,cx,cz,tx,tz,back=46)=>{let L=hypot(tx-cx,tz-cz),x=cx,z=cz,ux=(tx-cx)/L,uz=(tz-cz)/L;while(inP(P,x,z)){x+=ux*6;z+=uz*6}return [x-ux*back,z-uz*back]}
 seedDo(41,()=>{
  const dP=isl.d.P=blob(330,2400,1420,980,.12,72),dB=isl.d.B=blob(330,2430,1640,1180,.08,72),fP=isl.f.P=blob(2520,90,1400,900,.1,72),vP=isl.v.P=blob(1880,-2190,1290,880,.12,72)
  const oP=isl.d.O=blob(-420,2620,230,150,.12,30),dH=isl.d.H=blob(1080,2860,330,210,.1,36),vH=isl.v.H=blob(2500,-2560,330,200,.1,36)
  // 樓梯
  if(OP.d){{let [x,z]=edgePt(dP,330,2400,330,4200,-8);stairs(x,z,-66,0,220,0,4)}{let [x,z]=edgePt(dP,330,2400,-1500,2250,-8);stairs(x,z,-66,0,200,-PI/2+.08,4)}}
  if(OP.d){let [x,z]=edgePt(dH,1080,2860,840,2400,-8);stairs(x,z,0,96,180,atan2(840-1080,2400-2860),5)}if(OP.v){let [x,z]=edgePt(vH,2500,-2560,2280,-2100,-8);stairs(x,z,0,96,180,atan2(2280-2500,460),5)}
  const SAND=['#f8dea0','#e4bc70','#f4d690','#dcae62'],DR=['#d89a58','#c88848','#e4ac6c'],VR=['#4a3438','#3a282e','#5c4044']
  if(OP.d){top(dB,-66,patchy(TD.sand[0],TD.sand[1],160,40,170));foam(dB,TD.dark)
  top(dP,0,(g,a,b,w,h)=>{patchy(TD.gr[0],TD.gr[1],340,40,180)(g,a,b,w,h);if(TD.key!=='beach'){g.globalAlpha=.3;g.strokeStyle=TD.key==='desert'?'#d0a058':TD.key==='snow'?'#b8d0e8':'#5a5a78';g.lineWidth=5;for(let i=0;i<80;i++){let x=a+rnd()*w,z=b+rnd()*h;g.beginPath();g.moveTo(x,z);g.quadraticCurveTo(x+60,z-22,x+130,z);g.stroke()}g.globalAlpha=1}let R=TD.road;road(g,smooth([140,1420],[330,2300],40),110,...R);road(g,smooth([330,2300],[-1050,2280],60),96,...R);road(g,smooth([330,2300],[860,2480],20),90,...R);road(g,smooth([330,2300],[330,3350],30),96,...R)
   soft(g,TD.key==='snow'?'#d8ecf8':TD.key==='thunder'?'#6a6a84':TD.key==='beach'?'#f8ecc8':'#7ac85a',-420,2620,330,.9);g.fillStyle=TD.key==='snow'?'#9ad4f4':'#2ab4c8';g.beginPath();oP.forEach(p=>g.lineTo(...p));g.fill();g.strokeStyle='#bff4ee';g.lineWidth=9;g.closePath();g.stroke()});cliff(dP,-70,0,TD.cl,TD.lip);voids.push((x,z)=>inP(oP,x,z))
  top(dH,96,patchy(TD.hi[0],TD.hi[1],60));cliff(dH,0,96,TD.cl,TD.hlip,50)}
  if(OP.f){top(fP,0,(g,a,b,w,h)=>{patchy(TF.gr[0],TF.gr[1],340)(g,a,b,w,h);if(TF.key==='factory')for(let i=0;i<60;i++){let x=a+rnd()*w,z=b+rnd()*h;g.fillStyle=jit('#8c989e',.05);g.fillRect(x,z,130,96);g.strokeStyle='#76828a';g.lineWidth=5;g.strokeRect(x,z,130,96)}
   else if(TF.key==='yarn'){g.globalAlpha=.35;for(let i=0;i<70;i++){let x=a+rnd()*w,z=b+rnd()*h;g.strokeStyle=['#ffffff','#ff8ab0','#8ac8f0','#ffd86a'][i%4];g.lineWidth=4;g.setLineDash([10,8]);g.beginPath();g.arc(x,z,30+rnd()*60,0,TAU);g.stroke()}g.setLineDash([]);g.globalAlpha=1}
   else if(TF.key==='cloud')for(let i=0;i<50;i++)soft(g,'#ffffff',a+rnd()*w,b+rnd()*h,60+rnd()*120,.7)
   else if(TF.key==='void'){for(let i=0;i<30;i++){let x=a+rnd()*w,z=b+rnd()*h,p=[[x,z]];for(let k=0;k<6;k++)p.push([p[k][0]+(rnd()-.5)*120,p[k][1]+(rnd()-.5)*120]);for(const [ww,c] of [[12,'#1a0e2a'],[5,'#b07aff']]){g.strokeStyle=c;g.lineWidth=ww;g.beginPath();p.forEach(q=>g.lineTo(...q));g.stroke()}}for(let i=0;i<300;i++){g.fillStyle=i%3?'#ffffff':'#c8a8ff';g.globalAlpha=.6;g.fillRect(a+rnd()*w,b+rnd()*h,3,3)}g.globalAlpha=1}
   for(const q of [[[1150,20],[3750,60]],[[2300,40],[2200,-760]],[[2700,50],[2650,880]]])road(g,smooth(q[0],q[1],20),150,...TF.road);if(TF.key==='factory'){g.strokeStyle='#e8b43a';g.lineWidth=9;g.setLineDash([46,30]);g.beginPath();g.moveTo(1200,24);g.lineTo(3700,58);g.stroke();g.setLineDash([])}});foam(fP,TF.dark);cliff(fP,-150,0,TF.cl,TF.lip)}
  // 熔岩池
  if(OP.v)for(const [x,z,r] of [[1330,-2330,120],[1560,-1760,100],[2310,-1830,125],[2760,-2190,110],[1180,-1950,90],[2050,-1540,95]])hz.push({k:'lava',x,z,r})
  if(OP.v){top(vP,0,(g,a,b,w,h)=>{patchy(TV.gr[0],TV.gr[1],320)(g,a,b,w,h);if(TV.key==='volcano')for(let i=0;i<40;i++){let p=[[a+rnd()*w,b+rnd()*h]];for(let k=0;k<5;k++)p.push([p[k][0]+(rnd()-.4)*90,p[k][1]+(rnd()-.5)*80]);for(const [ww,c] of [[14,'#8a2e1a'],[6,'#e8642a']]){g.strokeStyle=c;g.lineWidth=ww;g.beginPath();p.forEach(q=>g.lineTo(...q));g.stroke()}}
   else if(TV.key==='star')for(let i=0;i<500;i++){g.fillStyle=i%4?'#ffffff':'#ffe46a';g.globalAlpha=.4+rnd()*.5;let r=1+rnd()*3;g.fillRect(a+rnd()*w,b+rnd()*h,r,r)}else if(TV.key==='reef')for(let i=0;i<90;i++)soft(g,['#ff9ac0','#ffb86a','#c89aff'][i%3],a+rnd()*w,b+rnd()*h,20+rnd()*40,.4);else for(let i=0;i<60;i++)soft(g,'#2e4a30',a+rnd()*w,b+rnd()*h,40+rnd()*90,.5)
   g.globalAlpha=1;let R=TV.road;road(g,smooth([900,-1480],[1500,-2030],40),100,...R);road(g,smooth([1500,-2030],[2350,-2080],-70),100,...R);road(g,smooth([2350,-2080],[2250,-1450],20),100,...R)
   for(const q of hz)if(q.k==='lava'){for(const [r,c] of [[1.24,TV.pool[0]],[1.06,TV.pool[1]],[.92,TV.pool[2]],[.62,TV.pool[3]]]){g.fillStyle=c;g.beginPath();for(let i=0;i<26;i++){let u=i/26*TAU,m=q.r*r*(1+.09*sin(u*3+q.x)+.06*sin(u*5));g.lineTo(q.x+cos(u)*m,q.z+sin(u)*m)}g.fill()}}});foam(vP,TV.dark);cliff(vP,-150,0,TV.cl,TV.lip)
  top(vH,96,patchy(TV.hi[0],TV.hi[1],60));cliff(vH,0,96,TV.cl,TV.hlip,50)}
  // 流沙、輸送帶
  if(OP.d)for(const [x,z,r] of [[-150,2020,120],[760,2130,130],[80,2830,130],[1400,2350,120]])hz.push({k:'sand',x,z,r})
  if(OP.f)for(const [x,z,w,l,d] of [[1750,300,150,620,0],[2950,-260,150,620,PI],[2300,520,150,480,PI/2],[3260,340,150,460,-PI/2]])hz.push({k:'belt',x,z,w,l,d})
  if(OP.d)bridge(edgePt(cP,0,0,160,1500),edgePt(dP,330,2400,160,900));if(OP.f)bridge(edgePt(cP,0,0,1400,30),edgePt(fP,2520,90,900,30));if(OP.v)bridge(edgePt(cP,0,0,900,-900),edgePt(vP,1880,-2190,700,-960));if(OP.f&&OP.v)bridge(edgePt(fP,2520,90,2250,-1200),edgePt(vP,1880,-2190,2250,-1000))
  if(OP.g&&OP.d)bridge(edgePt(gB,-1960,240,-1500,1700,60),edgePt(dB,330,2430,-1500,2000,60),-66)})
 // ---- 可走高度表 ----
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){let x=GX0+(i+.5)*GC,z=GZ0+(j+.5)*GC,h=NaN
  if(OP.g&&inP(hP,x,z)&&edgeD(hP,x,z)>10)h=96;else if(OP.d&&inP(isl.d.H,x,z)&&edgeD(isl.d.H,x,z)>10||OP.v&&inP(isl.v.H,x,z)&&edgeD(isl.v.H,x,z)>10)h=96;else if(OP.g&&inP(gP,x,z)||inP(cP,x,z)||inP(bP,x,z)||OP.d&&inP(isl.d.P,x,z)||OP.f&&inP(isl.f.P,x,z)||OP.v&&inP(isl.v.P,x,z))h=0;else if(OP.g&&inP(gB,x,z)&&edgeD(gB,x,z)>14||OP.d&&inP(isl.d.B,x,z)&&edgeD(isl.d.B,x,z)>14)h=-66
  if(h===0&&voids.some(f=>f(x,z)))h=NaN
  for(const r of ramps){let [l,m]=rampAt(r,x,z),len=r.n*36;if(abs(l)<r.w/2-4&&m>-30&&m<len+16)h=r.y1-clamp((m+10)/(len+10))*(r.y1-r.y0)}
  for(const [a,b,y] of bridges){let L=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,u=((x-a[0])*ux+(z-a[1])*uz)/L,v=abs(-(x-a[0])*uz+(z-a[1])*ux);if(u>-.02&&u<1.02&&v<62)h=y+6+sin(clamp(u)*PI)*34;else if(u>.03&&u<.97&&v<100&&h!==y)h=NaN}
  HG[j*GW+i]=h}
 // ---- 主題擺設 ----
 const once=f=>{let v;return()=>v??=f()},glowAt=(geo,c,x,y,z,k=1.4,o=1,s)=>{let m=new T.Mesh(geo,GLOW(c,k,o));m.position.set(x,y,z);if(s)m.scale.set(...s);root.add(m);return m}
 // 共用小模型（用到才做）
 const CRYS=[0,1,2].map(v=>once(()=>stamp(()=>{let C=(TG.tp&&TG.tp.length>1?TG.tp:['#8ae8ff','#c8b8ff','#ffffff']);A(new T.DodecahedronGeometry(34,0),jit('#5a5470',.06),0,14,0,0,{s:[1.3,.5,1.1]});for(let k=0;k<4+v;k++){let a=k*1.7+v,r=k?18+k*4:0,h=k?70+((k*37)%40):120;A(new T.OctahedronGeometry(1,0),jit(C[(k+v)%C.length],.05),cos(a)*r,h*.45,sin(a)*r,0,{s:[16+(k?0:6),h*.5,16+(k?0:6)],r:[sin(a)*.3*(k?1:0),a,-cos(a)*.3*(k?1:0)]})}})))
 const DEAD=once(()=>stamp(()=>{A(new T.CylinderGeometry(8,17,120,7),'#4a3a48',0,60,0,0,{r:[0,0,.08]});for(let k=0;k<5;k++){let a=k*1.3,h=70+k*12;A(new T.CylinderGeometry(3,7,60-k*5,5),'#54424e',cos(a)*18,h,sin(a)*18,0,{r:[sin(a)*.9,0,-cos(a)*.9]})}for(let k=0;k<3;k++)B('#7affb0',cos(k*2.1)*40,108+k*14,sin(k*2.1)*40,5,5,5,0)}))
 const TOMB=[0,1].map(v=>once(()=>stamp(()=>{A(new T.BoxGeometry(70,14,40),'#6a6478',0,7,0);if(v){A(new T.BoxGeometry(14,90,14),'#a8a0b8',0,58,0);A(new T.BoxGeometry(56,14,14),'#a8a0b8',0,78,0)}else{A(new T.BoxGeometry(56,70,18),'#9a92ac',0,48,0);A(new T.CylinderGeometry(28,28,18,16,1,false,0,PI),'#9a92ac',0,83,0,0,{r:[PI/2,0,PI/2]})}})))
 const PUMP=once(()=>stamp(()=>{for(let k=0;k<6;k++)B(k%2?'#ff8a2a':'#f07a1e',cos(k*1.05)*12,24,sin(k*1.05)*12,20,22,20,0);A(new T.CylinderGeometry(3,4,14,6),'#5a7a2a',0,50,0);for(const q of [-1,1])B('#ffe46a',q*9,28,22,4,5,2,0)}))
 const MUSH=[0,1,2].map(v=>once(()=>stamp(()=>{let c=['#e8505a','#a86ae0','#5aa8e8'][v];A(new T.CylinderGeometry(16,22,110,10),'#fff0dc',0,55,0);A(new T.SphereGeometry(1,16,10,0,TAU,0,PI/2),c,0,104,0,0,{s:[80,56,80]});A(new T.CylinderGeometry(78,78,6,16),'#ffe2c4',0,106,0);for(let k=0;k<7;k++){let a=k*.9,r=k?44:0;B('#ffffff',cos(a)*r,142+(k?-14:16),sin(a)*r,10,6,10,0)}})))
 const CORAL=[0,1,2].map(v=>once(()=>stamp(()=>{let c=['#ff8ab0','#ffa85a','#b88aff'][v];B(jit('#d8c8a8'),0,10,0,40,14,34,0);for(let k=0;k<6;k++){let a=k*1.1+v,l=50+(k*29)%50;A(Cat.caps(9,l),jit(c,.06),cos(a)*14,l*.5+10,sin(a)*14,0,{r:[sin(a)*.5,0,-cos(a)*.5]});B(jit(c,.04),cos(a)*(14+l*.45),l+16,sin(a)*(14+l*.45),11,11,11,0)}})))
 const PINE=once(()=>stamp(()=>{A(new T.CylinderGeometry(9,12,40,7),'#6a4a3a',0,20,0);for(let k=0;k<4;k++){A(new T.ConeGeometry(62-k*13,62,8),jit('#3a7a5a',.04),0,48+k*38,0);A(new T.ConeGeometry(50-k*11,24,8),'#ffffff',0,70+k*38,0)}}))
 const SNOWMAN=once(()=>stamp(()=>{B('#ffffff',0,32,0,34,32,34,0);B('#ffffff',0,82,0,24,23,24,0);B('#ff8a2a',0,84,26,4,4,12,0);for(const q of [-1,1])B('#2a2a3a',q*8,90,21,3.4,3.4,2,0);A(new T.CylinderGeometry(16,18,22,10),'#4a6ae0',0,112,0)}))
 const ROD=once(()=>stamp(()=>{A(new T.CylinderGeometry(22,30,24,6),'#4a4a62',0,12,0);A(new T.CylinderGeometry(7,9,160,6),'#8a8aa4',0,100,0);for(let k=0;k<3;k++)A(new T.TorusGeometry(16,3,6,16),'#d8c040',0,60+k*40,0,0,{r:[PI/2,0,0]});B('#fff4a0',0,190,0,14,14,14,0)}))
 const SHELL=[0,1].map(v=>once(()=>stamp(()=>{if(v){for(let k=0;k<5;k++)A(Cat.caps(8,34),'#ff8a6a',cos(k*1.257)*17,6,sin(k*1.257)*17,0,{r:[PI/2,-k*1.257+PI/2,0]});B('#ffb08a',0,8,0,12,6,12,0)}else{for(let k=0;k<5;k++)A(new T.ConeGeometry(30-k*5,34,12),jit('#ffe0c8',.03),0,16+k*14,0,0,{r:[0,k,.18]});B('#ffc8b0',0,20,22,22,16,10,0)}})))
 const CASTLE=once(()=>stamp(()=>{A(new T.BoxGeometry(80,46,80),'#f0d494',0,23,0);for(const [a,b] of [[-36,-36],[36,-36],[-36,36],[36,36]]){A(new T.CylinderGeometry(15,17,66,8),'#f4dca0',a,33,b);A(new T.ConeGeometry(17,22,8),'#e8c47a',a,77,b)}A(new T.ConeGeometry(4,30,4),'#ff6a8a',0,70,0)}))
 const SPOOL=[0,1,2].map(v=>once(()=>stamp(()=>{let c=['#ff8ab0','#7ac8f0','#ffd86a'][v];for(const y of [6,94])A(new T.CylinderGeometry(42,42,12,18),'#d8a46a',0,y,0);A(new T.CylinderGeometry(34,34,76,18),c,0,50,0);for(let k=0;k<5;k++)A(new T.TorusGeometry(34.5,1.6,5,24),jit(c,.15),0,18+k*16,0,0,{r:[PI/2,0,.05*k]});A(new T.CylinderGeometry(9,9,104,8),'#c8945a',0,50,0)})))
 const BUTTON=[0,1].map(v=>once(()=>stamp(()=>{let c=v?'#8ac8f0':'#ffb84a';A(new T.CylinderGeometry(40,40,14,24),c,0,40,0,0,{r:[PI/2-.25,0,0]});for(const [a,b] of [[-10,-10],[10,-10],[-10,10],[10,10]])A(new T.CylinderGeometry(5,5,16,8),'#5a3a4a',a,40+b,b*.25+1,0,{r:[PI/2-.25,0,0]})})))
 const CLOUDP=[0,1].map(v=>once(()=>stamp(()=>{for(let k=0;k<7;k++){let a=k*.9,r=k?32:0;B(k%3?'#ffffff':'#eef6ff',cos(a)*r,30+(k%2)*14+(k?0:16),sin(a)*r*.8,30-k%2*6,24,28,0)}if(v)for(let k=0;k<6;k++)A(new T.TorusGeometry(70-k*7,4,6,24,PI),['#ff6a6a','#ffa84a','#ffe46a','#6ad86a','#5aa8ff','#a87aff'][k],0,10,0,0)})))
 const OBEL=once(()=>stamp(()=>{A(new T.CylinderGeometry(30,40,22,4),'#2a1c40',0,11,0,0,{r:[0,PI/4,0]});A(new T.CylinderGeometry(10,24,150,4),'#3a2858',0,96,0,0,{r:[0,PI/4,0]});A(new T.OctahedronGeometry(16),'#c890ff',0,192,0,0,{s:[1,1.6,1]})}))
 const SLAMP=once(()=>stamp(()=>{A(new T.CylinderGeometry(24,30,16,8),'#3a4490',0,8,0);A(new T.CylinderGeometry(8,10,110,8),'#c8b880',0,70,0);A(new T.OctahedronGeometry(18),'#ffe46a',0,140,0,0,{s:[1,1,.4]});for(let k=0;k<4;k++)B('#c8a8ff',cos(k*1.57)*20,116,sin(k*1.57)*20,5,5,5,0)}))
 const ORE=once(()=>stamp(()=>{A(new T.DodecahedronGeometry(40,0),'#7a6458',0,30,0,0,{s:[1,.8,.9]});for(let k=0;k<6;k++)B(k%2?'#ffd84a':'#8ae8ff',cos(k*1.05)*30,30+sin(k*2)*14,sin(k*1.05)*28,7,7,7,0)}))
 const CART=once(()=>stamp(()=>{A(new T.BoxGeometry(80,40,54),'#8a5a3a',0,36,0);A(new T.BoxGeometry(84,6,58),'#6a6a74',0,58,0);for(let k=0;k<5;k++)B(k%2?'#ffd84a':'#8ae8ff',(k-2)*14,62,(k%2-.5)*14,12,10,12,0);for(const a of [-26,26])for(const b of [-28,28])A(new T.CylinderGeometry(11,11,6,12),'#3a3a44',a,12,b,0,{r:[PI/2,0,0]})}))
 const rockC={mine:rockM('#8a6a5a'),grave:rockM('#6a6478'),crystal:rockM('#8aa8d8'),meadow:ROCK}
 const G_ROCK=rockC[TG.key]||ROCK,gShell=['garden','meadow'].includes(TG.key)
 const gTree=(x,z,s,y=0)=>{let k=TG.key;if(k==='garden'||k==='meadow'){tree(x,z,s,k==='meadow'?[0,0,3,1][floor(rnd()*4)]:[0,0,3,2,1][floor(rnd()*5)],y);return}
  if(k==='grave'){put(DEAD(),x,y,z,s*1.1,rnd()*6,200);blocks.push({x,z,r:20*s});return}put(CRYS[floor(rnd()*3)](),x,y,z,s,rnd()*6,180);blocks.push({x,z,r:30*s})}
 const gAlt=(x,z)=>{let k=TG.key,M=k==='mine'?(rnd()<.5?CART():ORE()):k==='grave'?(rnd()<.6?TOMB[floor(rnd()*2)]():PUMP()):k==='crystal'?ORE():null;if(!M){put(TOTEM,x,0,z,1,0);blocks.push({x,z,r:36});return}put(M,x,0,z,1,rnd()*6);blocks.push({x,z,r:40})}
 const gSmall=(x,z,y,i,Th=TG)=>{let k=Th.key;if(k==='garden'||k==='meadow'||k==='desert'){i%3?grass(x,z,y,y<0?'#7aa84a':'#4a9a34'):flower(x,z,y);return}
  if(k==='grave'){if(i%7===0)B('#7affb0',x,y+30,z,5,5,5,0);else grass(x,z,y,'#4a4060');return}if(k==='mine'||k==='crystal'){if(i%2)B(jit(k==='mine'?'#6a5448':'#9ab8e0'),x,y+4,z,8+rnd()*8,6,8,0);else A(new T.OctahedronGeometry(1,0),['#8ae8ff','#c8b8ff','#ffd84a'][i%3],x,y+10,z,0,{s:[5,12,5]});return}
  if(k==='snow'){B('#ffffff',x,y+4,z,14,6,12,0);return}if(k==='thunder'){grass(x,z,y,'#6a6a84');return}if(k==='beach'){B('#fff4ea',x,y+2,z,8,5,7,0);return}grass(x,z,y,Th.gr[1][0])}
 const gBeach=(x,z)=>{let k=TG.key;if(k==='garden'||k==='meadow'){rnd()<.45?palm(x,z,.9+rnd()*.3,-66):rock(x,z,.5+rnd()*.5,-66,SROCK);return}if(k==='grave'&&rnd()<.5){put(TOMB[floor(rnd()*2)](),x,-66,z,.9,rnd()*6);blocks.push({x,z,r:34});return}if(k!=='grave'&&rnd()<.4){put(CRYS[floor(rnd()*3)](),x,-66,z,.7,rnd()*6);blocks.push({x,z,r:24});return}rock(x,z,.5+rnd()*.5,-66,G_ROCK)}
 const dPalm=(x,z,s,y)=>{let k=TD.key;if(k==='snow'){put(PINE(),x,y,z,s,rnd()*6,200);blocks.push({x,z,r:26*s});return}if(k==='thunder'){if(rnd()<.5){put(ROD(),x,y,z,s*.8,0);blocks.push({x,z,r:22})}else rock(x,z,.5+rnd()*.5,y,rockC.thunder??=rockM('#6a6a84'));return}palm(x,z,s,y)}
 // 島位上的小擺設（沙漠／工廠／火山位換主題時用）
 const DECO={
  shell:(x,z,i)=>{if(i%4===0){put(CASTLE(),x,0,z,1,rnd()*6);blocks.push({x,z,r:56})}else if(i%4===1){put(SHELL[0](),x,0,z,1.1,rnd()*6);blocks.push({x,z,r:32})}else if(i%4===2)palm(x,z,.95+rnd()*.2,0);else{put(SHELL[1](),x,0,z,1.2,rnd()*6)}},
  pine:(x,z,i)=>{if(i%3===0){put(SNOWMAN(),x,0,z,1,rnd()*6);blocks.push({x,z,r:34})}else if(i%3===1){put(PINE(),x,0,z,1+rnd()*.4,rnd()*6,220);blocks.push({x,z,r:30})}else rock(x,z,.6+rnd()*.5,0,rockC.snow??=rockM('#d8ecfa'))},
  rod:(x,z,i)=>{if(i%3===0){put(ROD(),x,0,z,1,0);blocks.push({x,z,r:26})}else rock(x,z,.6+rnd()*.6,0,rockC.thunder??=rockM('#6a6a84'))},
  spool:(x,z,i)=>{if(i%3===0){put(SPOOL[i%9/3|0](),x,0,z,1,rnd()*6);blocks.push({x,z,r:44})}else if(i%3===1){yarn(x,z,30+rnd()*16,['#ff8ab0','#7ac8f0','#ffd86a','#b88aff'][i%4])}else{put(BUTTON[i&1](),x,0,z,1,rnd()*6);blocks.push({x,z,r:40})}},
  cloudp:(x,z,i)=>{put(CLOUDP[i%5===0?1:0](),x,0,z,1+rnd()*.4,rnd()*6);blocks.push({x,z,r:40})},
  obelisk:(x,z,i)=>{if(i%2){put(OBEL(),x,0,z,1+rnd()*.3,rnd()*6);blocks.push({x,z,r:32})}else rock(x,z,.6+rnd()*.5,0,rockC.void??=rockM('#3a2858'))},
  mush:(x,z,i)=>{put(MUSH[i%3](),x,0,z,.9+rnd()*.5,rnd()*6,200);blocks.push({x,z,r:26})},
  coral:(x,z,i)=>{if(i%4===3)rock(x,z,.6+rnd()*.5,0,rockC.reef??=rockM('#5a7ab0'));else{put(CORAL[i%3](),x,0,z,1+rnd()*.4,rnd()*6);blocks.push({x,z,r:30})}},
  starlamp:(x,z,i)=>{if(i%2){put(SLAMP(),x,0,z,1,0);blocks.push({x,z,r:28})}else{put(CRYS[i%3](),x,0,z,.9,rnd()*6);blocks.push({x,z,r:26})}}}
 // 地標（取代金字塔、工廠廠房、火山）
 const LM={
  lighthouse:(x,z,s)=>{for(let i=0;i<6;i++)A(new T.CylinderGeometry((120-i*12)*s,(130-i*12)*s,70*s,16),i%2?'#ffffff':'#e85a5a',x,(35+i*70)*s,z);A(new T.CylinderGeometry(52*s,52*s,60*s,12),'#fff8d8',x,460*s,z);A(new T.ConeGeometry(70*s,70*s,12),'#e85a5a',x,525*s,z);glowAt(new T.SphereGeometry(40*s,12,8),'#fff4a0',x,460*s,z,1.6,.6);for(let i=0;i<9;i++){let a=i/9*TAU;A(new T.DodecahedronGeometry(60*s,0),jit('#c8b898'),x+cos(a)*200*s,30*s,z+sin(a)*200*s)}},
  icepeak:(x,z,s)=>{for(let i=0;i<5;i++)A(new T.ConeGeometry((300-i*40)*s,(260-i*20)*s,9),jit(i%2?'#e8f4ff':'#c8e4f8',.03),x+(i%2?40:-30)*s,(130+i*60)*s,z+(i%3-1)*30*s,0,{r:[0,i,0]});A(new T.ConeGeometry(90*s,120*s,9),'#ffffff',x,560*s,z);for(let i=0;i<5;i++)A(new T.OctahedronGeometry(30*s,0),'#a8e8ff',x+cos(i*1.25)*230*s,60*s,z+sin(i*1.25)*230*s,0,{s:[1,2.4,1]})},
  spire:(x,z,s)=>{for(let k=0;k<5;k++){let a=k*1.25,r=k?150:0,h=(k?260:440)*s;A(new T.CylinderGeometry((k?40:70)*s,(k?80:140)*s,h,6),jit('#4a4a62',.04),x+cos(a)*r*s,h/2,z+sin(a)*r*s,0,{r:[0,a,0]});glowAt(new T.OctahedronGeometry((k?18:34)*s),'#ffe86a',x+cos(a)*r*s,h+30*s,z+sin(a)*r*s,1.8,.9,[1,1.6,1])}for(let i=0;i<6;i++)B('#5a5a74',x+(rnd()-.5)*300*s,600*s+rnd()*60,z+(rnd()-.5)*200*s,90*s,40*s,70*s,0)},
  sewbox:(x,z,s)=>{A(new T.BoxGeometry(320*s,140*s,220*s),'#e888a8',x,70*s,z);A(new T.BoxGeometry(340*s,24*s,240*s),'#ffd0dc',x,152*s,z);A(new T.BoxGeometry(340*s,24*s,240*s),'#ffd0dc',x,240*s,z-100*s,0,{r:[-1,0,0]});for(const q of [-1,1]){A(new T.CylinderGeometry(40*s,40*s,90*s,16),q<0?'#7ac8f0':'#ffd86a',x+q*90*s,210*s,z+20*s);A(new T.CylinderGeometry(48*s,48*s,10*s,16),'#d8a46a',x+q*90*s,258*s,z+20*s)}A(new T.CylinderGeometry(5*s,5*s,260*s,6),'#d8dce8',x+20*s,240*s,z+60*s,0,{r:[0,0,.6]})},
  cloudcastle:(x,z,s)=>{A(new T.BoxGeometry(300*s,120*s,200*s),'#ffffff',x,60*s,z);for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,0]]){let h=(a||b?200:300)*s;A(new T.CylinderGeometry(40*s,46*s,h,12),'#f4f8ff',x+a*140*s,h/2,z+b*90*s);A(new T.ConeGeometry(52*s,80*s,12),'#ffd86a',x+a*140*s,h+40*s,z+b*90*s)}for(let i=0;i<8;i++)B('#ffffff',x+cos(i*.8)*190*s,30*s,z+sin(i*.8)*130*s,60*s,40*s,50*s,0)},
  monolith:(x,z,s)=>{for(let k=0;k<3;k++){let a=k*2.1,h=(240+k*50)*s;A(new T.BoxGeometry(60*s,h,40*s),'#1e1430',x+cos(a)*90*s,h/2,z+sin(a)*60*s,0,{r:[0,a,(k-1)*.08]})}glowAt(new T.OctahedronGeometry(40*s),'#c890ff',x,380*s,z,1.8,.9,[1,1.6,1]);glowAt(new T.TorusGeometry(140*s,6*s,6,40),'#9a6ad8',x,10*s,z,1.4,.6).rotation.x=PI/2},
  bigshroom:(x,z,s)=>{A(new T.CylinderGeometry(90*s,130*s,380*s,14),'#fff0dc',x,190*s,z);A(new T.SphereGeometry(1,24,14,0,TAU,0,PI/2),'#c84a7a',x,370*s,z,0,{s:[420*s,250*s,420*s]});A(new T.CylinderGeometry(410*s,410*s,14*s,24),'#ffe2c4',x,372*s,z);for(let k=0;k<12;k++){let a=k*.55,r=(k%3+1)*100*s;B('#fff4c0',x+cos(a)*r,(540-(k%3)*70)*s,z+sin(a)*r,34*s,18*s,34*s,0)}for(let k=0;k<6;k++)glowAt(new T.SphereGeometry(14*s,8,6),'#d8ff7a',x+cos(k)*160*s,120*s+k*30*s,z+sin(k)*160*s,1.6,.8)},
  coraltower:(x,z,s)=>{B(jit('#c8b898'),x,20*s,z,300*s,60*s,240*s,0);for(let k=0;k<9;k++){let a=k*.7,l=(200+(k*67)%180)*s,c=['#ff8ab0','#ffa85a','#b88aff'][k%3];A(Cat.caps(36*s,l),c,x+cos(a)*80*s,l*.5+40*s,z+sin(a)*70*s,0,{r:[sin(a)*.4,0,-cos(a)*.4]});B(c,x+cos(a)*(80*s+l*.38),l+60*s,z+sin(a)*(70*s+l*.38),44*s,44*s,44*s,0)}for(let k=0;k<8;k++)glowAt(new T.SphereGeometry(12*s,8,6),'#c8f4ff',x+(rnd()-.5)*300*s,200*s+k*50*s,z+(rnd()-.5)*200*s,1.2,.6)},
  startower:(x,z,s)=>{for(let i=0;i<6;i++)A(new T.CylinderGeometry((300-i*45)*s,(330-i*45)*s,60*s,8),i%2?'#3a4490':'#2a3270',x,(30+i*60)*s,z,0,{r:[0,i*.39,0]});A(new T.CylinderGeometry(30*s,40*s,180*s,8),'#c8b880',x,450*s,z);glowAt(new T.OctahedronGeometry(70*s),'#ffe46a',x,600*s,z,1.8,1,[1,1,.35]);for(let k=0;k<6;k++)glowAt(new T.OctahedronGeometry(20*s),'#c8a8ff',x+cos(k*1.05)*260*s,420*s,z+sin(k*1.05)*260*s,1.4,.8)}}
 // ---- 營地 ----
 hut(-330,-290,1.15,'#f08a6a','#d8704e',.4);hut(330,-290,1,'#7aa8e8','#5a88cc',-.3);hut(440,190,.95,'#a88ae0','#8a6cc4',-.7)
 for(const [x,z,p] of [[-560,-190,0],[-500,250,1],[590,-60,2],[-250,410,0],[300,410,3],[90,-440,1]])tree(x,z,.95,p);for(let i=0;i<26;i++){let a=rnd()*TAU,r=370+rnd()*140;flower(cos(a)*r,sin(a)*r*.8)}yarn(-400,110,40,'#ff8aa8');yarn(-455,165,26,'#7ac8f0')
 for(const s of [-1,1]){put(TOTEM,s*230,0,-120,1,0);blocks.push({x:s*230,z:-120,r:38})}
 // 遺物祭壇
 A(new T.CylinderGeometry(70,82,18,8),'#8a86b8',0,9,-60);A(new T.CylinderGeometry(46,56,30,8),'#a8a4d8',0,32,-60);A(new T.CylinderGeometry(16,24,44,8),'#c8c4f0',0,66,-60);blocks.push({x:0,z:-60,r:74})
 // ---- 花園島 ----
 const far=(x,z,r,L)=>L.every(k=>hypot(k[0]-x,k[1]-z)>k[2]+r),keep=[[-1905,SZ,180],[-1040,30,150]],pts=[]
 for(let i=0;i<13;i++){let u=i/12;keep.push([-860-1140*u,20-80*u+40*sin(u*PI),92],[-2000-780*u,-60+120*u,84],[-2000+95*u,-60+(SZ+60)*u,92],[-2130-220*u,-60-130*u,80])}
 // 怪物巢穴（空地）
 const spots=[];for(const [x,z,n,k] of [[-1330,-190,5,'g'],[-1450,250,5,'g'],[-1720,-330,6,'g'],[-1960,-100,5,'g'],[-2140,300,6,'g'],[-2560,60,6,'g'],[-2480,-440,5,'h'],[-2020,-560,6,'g'],[-2780,-120,5,'g'],[-1900,880,6,'b'],[-2450,900,6,'b'],[-2900,560,5,'b'],[-1330,760,6,'b'],[-980,420,5,'b']]){if(!(hAt(x,z)===hAt(x,z)))continue;spots.push({x,z,n,k,mobs:[],next:0});keep.push([x,z,175])}
 if(OP.g)for(const [x,z] of [[-2640,-500],[-2330,-540]])gTree(x,z,1,96)
 const chests=[];for(const [x,z] of [[-2690,-420],[-3080,330],[-980,640],[-1250,-560],[-2300,1040]]){let h=hAt(x,z);if(h!==h)continue;chests.push({x,z});keep.push([x,z,90])}
 let N=TOUCH?34:44;for(let i=0,t=0;i<N&&t<1500;t++){let x=-3100+rnd()*2150,z=-820+rnd()*1500;if(hAt(x,z)!==0||edgeD(gP,x,z)<60||inP(grow(hP,90),x,z)||!far(x,z,70,keep))continue;gTree(x,z,.85+rnd()*.35);keep.push([x,z,70]);i++}
 for(let i=0,t=0;i<24&&t<900;t++){let x=-3100+rnd()*2150,z=-820+rnd()*1500;if(hAt(x,z)!==0||edgeD(gP,x,z)<50||inP(grow(hP,70),x,z)||!far(x,z,30,keep))continue;if(rnd()<.8)rock(x,z,.55+rnd()*.6,0,G_ROCK);else gAlt(x,z);keep.push([x,z,50]);i++}
 for(let i=0;i<(TOUCH?150:260);i++){let x=-3100+rnd()*2150,z=-820+rnd()*1500;if(hAt(x,z)!==0||edgeD(gP,x,z)<26||edgeD(hP,x,z)<24)continue;gSmall(x,z,0,i)}for(let i=0;i<24;i++){let x=-2800+rnd()*640,z=-620+rnd()*380;if(hAt(x,z)===96)gSmall(x,z,96,i)}
 for(let i=0,t=0;i<28&&t<1200;t++){let x=-3200+rnd()*2500,z=100+rnd()*1050;if(hAt(x,z)!==-66||edgeD(gB,x,z)<70||edgeD(gP,x,z)<70||!far(x,z,40,keep))continue;keep.push([x,z,70]);gBeach(x,z);i++}
 for(let i=0;i<90;i++){let x=-3200+rnd()*2500,z=100+rnd()*1050;if(hAt(x,z)!==-66||edgeD(gP,x,z)<40)continue;let r=rnd();if(!gShell)r=.75;if(r<.4){let c=['#ff9a8a','#ffd0a0','#ffb8d0'][i%3];for(let k=0;k<5;k++)B(c,x+cos(k*1.257)*10,-63,z+sin(k*1.257)*10,8,4,5,0,[0,-k*1.257,0])}else if(r<.7)B('#fff4ea',x,-62,z,9,6,8,0);else gSmall(x,z,-66,i)}
 // 貓薄荷花叢：會噴花粉，怪物會暈
 for(const [x,z] of [[-1560,40],[-2300,120],[-1860,-420],[-2650,260]]){if(hAt(x,z)!==0)continue;for(let i=0;i<7;i++)B(i%2?TG.bush[0]:TG.bush[1],x+cos(i*.9)*26,20+(i%3)*8,z+sin(i*.9)*22,26,22,24,0);for(let i=0;i<8;i++)B(TG.bush[2],x+cos(i*.785)*30,48+(i%2)*8,z+sin(i*.785)*24,7,7,7,0);bushes.push({x,z,r:150,next:3+rnd()*5,charge:0});blocks.push({x,z,r:40})}
 // ---- 首領島 ----
 {let [x,z]=BOSSC;for(let i=0;i<10;i++){let a=i/10*TAU+.31;if(sin(a)>.5)continue;let u=x+cos(a)*600,v=z+sin(a)*470;A(new T.CylinderGeometry(30,36,220,10),'#e8dcff',u,110,v);A(new T.BoxGeometry(84,22,84),'#d0c0f4',u,11,v);A(new T.BoxGeometry(84,22,84),'#d0c0f4',u,226,v);let m=new T.Mesh(new T.OctahedronGeometry(24),GLOW(i%2?'#ffe27a':'#b88aff',1.6,1));m.position.set(u,282,v);root.add(m);blocks.push({x:u,z:v,r:46})}
  A(new T.BoxGeometry(300,40,150),'#c8b8f0',x,20,z-430);A(new T.BoxGeometry(150,240,40),'#8a74c8',x,140,z-470);for(const q of [-1,1])A(new T.ConeGeometry(34,80,4),'#8a74c8',x+q*50,295,z-470,0,{r:[0,PI/4,0]});for(const q of [-90,0,90])blocks.push({x:x+q,z:z-430,r:86})}
 // ---- 沙漠、工廠、火山（擺設） ----
 const flatOK=(x,z,r,h)=>{for(let k=0;k<8;k++)if(hAt(x+cos(k*.785)*r,z+sin(k*.785)*r)!==h)return false;return hAt(x,z)===h}
 const hole=(x,z,hx,hy)=>{for(let j=Math.floor((z-hy-GZ0)/GC);j<=(z+hy-GZ0)/GC;j++)for(let i=Math.floor((x-hx-GX0)/GC);i<=(x+hx-GX0)/GC;i++)HG[j*GW+i]=NaN},holeC=(x,z,r)=>{for(let j=Math.floor((z-r-GZ0)/GC);j<=(z+r-GZ0)/GC;j++)for(let i=Math.floor((x-r-GX0)/GC);i<=(x+r-GX0)/GC;i++)if(hypot(GX0+(i+.5)*GC-x,GZ0+(j+.5)*GC-z)<r)HG[j*GW+i]=NaN}
 const stones=[{k:'c',x:200,z:250},{k:'g',x:-1210,z:130},{k:'d',x:430,z:1640},{k:'f',x:1330,z:180},{k:'v',x:1180,z:-1560}].filter(s=>s.k==='c'||OP[s.k]),guards=[{k:'g',x:-2480,z:-430}]
 seedDo(77,()=>{
  const place=(k,n,gap,kind)=>{let P=isl[k].P,b=(inP(P,0,0),P.bb),i=0;for(let t=0;i<n&&t<4000;t++){let x=b[0]+rnd()*(b[1]-b[0]),z=b[2]+rnd()*(b[3]-b[2]);if(!flatOK(x,z,165,0)||hz.some(q=>hypot(q.x-x,q.z-z)<(q.r||q.l/2)+150)||spots.some(s=>hypot(s.x-x,s.z-z)<gap)||stones.concat(guards).some(s=>hypot(s.x-x,s.z-z)<330))continue;spots.push({x,z,n:5+(rnd()<.5?1:0),k:kind,mobs:[],next:0});keep.push([x,z,170]);i++}}
  const trove=(k,n,h=0)=>{let P=h===-66?isl[k].B:isl[k].P,b=(inP(P,0,0),P.bb);for(let i=0,t=0;i<n&&t<3000;t++){let x=b[0]+rnd()*(b[1]-b[0]),z=b[2]+rnd()*(b[3]-b[2]);if(!flatOK(x,z,50,h)||hz.some(q=>hypot(q.x-x,q.z-z)<(q.r||q.l/2)+90)||!far(x,z,110,keep)||chests.some(c=>hypot(c.x-x,c.z-z)<700))continue;chests.push({x,z});keep.push([x,z,90]);i++}}
  const deco=(k,n,r,f,h=0)=>{let P=h===-66?isl[k].B:isl[k].P,b=(inP(P,0,0),P.bb);for(let i=0,t=0;i<n&&t<3000;t++){let x=b[0]+rnd()*(b[1]-b[0]),z=b[2]+rnd()*(b[3]-b[2]);if(!flatOK(x,z,r+26,h)||!far(x,z,r,keep)||hz.some(q=>hypot(q.x-x,q.z-z)<(q.r||q.l/2+40)+r))continue;f(x,z,i);keep.push([x,z,r]);i++}}
  for(const s of stones)keep.push([s.x,s.z,130]);for(const q of ramps)keep.push([q.x+sin(q.ry)*80,q.z+cos(q.ry)*80,190]);for(const [a,b] of bridges)keep.push([...a,150],[...b,150])
  // 沙漠
  const pyr=(x,z,s)=>{for(let i=0;i<7;i++)A(new T.BoxGeometry((560-i*78)*s,62*s,(560-i*78)*s),jit(i%2?'#e8bc70':'#f0c880',.03),x,(31+i*62)*s,z);A(new T.ConeGeometry(62*s,70*s,4),'#ffd84a',x,470*s,z,0,{r:[0,PI/4,0]});for(const q of [-1,1])A(new T.ConeGeometry(26*s,60*s,4),'#f0c880',x+q*62*s,410*s,z+40*s);A(new T.BoxGeometry(110*s,120*s,20),'#6a4a30',x,60*s,z+281*s);hole(x,z,290*s,290*s);keep.push([x,z,330*s])}
  if(OP.d)for(const [x,z,s] of [[930,1890,.95],[-480,2080,.6],[-60,3090,.55]]){if(TD.key==='desert')pyr(x,z,s);else{LM[TD.lm](x,z,s);hole(x,z,290*s,290*s);keep.push([x,z,330*s])}}
  const CACT=stamp(()=>{A(Cat.caps(17,74),'#5ab05a',0,54,0);for(const q of [-1,1]){A(Cat.caps(10,26),'#5ab05a',q*30,64+q*8,0);A(Cat.caps(9,16),'#5ab05a',q*22,52+q*8,0,0,{r:[0,0,PI/2]})}B('#ff8ac0',0,104,0,9,7,9)}),DROCK=rockM('#d8a060'),STAT=totemM('#e8c888')
  guards.push({k:'d',x:1080,z:2880},{k:'f',x:3420,z:-60},{k:'v',x:2500,z:-2570});for(let i=guards.length;i--;)if(!OP[guards[i].k])guards.splice(i,1);for(const q of guards)keep.push([q.x,q.z,230]);keep.push([-420,2620,300])
  if(OP.d){for(let i=0;i<9;i++){let a=i/9*TAU,x=-420+cos(a)*285,z=2620+sin(a)*205;if(hAt(x,z)===0&&i!==2)dPalm(x,z,.95+rnd()*.2,0)}for(let i=0;i<20;i++){let a=rnd()*TAU;gSmall(-420+cos(a)*265,2620+sin(a)*190,0,i,TD)}}
  if(OP.d){place('d',11,400,'d');trove('d',3);trove('d',2,-66)
  if(TD.key==='desert'){deco('d',26,48,(x,z,i)=>{if(i%3===0)put(CACT,x,0,z,.9+rnd()*.5,rnd()*6),blocks.push({x,z,r:26});else if(i%5===1){put(STAT,x,0,z,1.1,0);blocks.push({x,z,r:40})}else rock(x,z,.6+rnd()*.6,0,DROCK)});deco('d',20,50,(x,z)=>rnd()<.5?palm(x,z,.9+rnd()*.3,-66):rock(x,z,.5+rnd()*.5,-66,SROCK),-66)}
  else{deco('d',26,48,(x,z,i)=>DECO[TD.deco](x,z,i));deco('d',20,50,(x,z)=>dPalm(x,z,.9+rnd()*.3,-66),-66)}}
  // 工廠
  if(OP.f)for(const [x,z,s,o] of [[1780,-430,1,1],[2680,-480,1.25,1],[3280,-430,.9,1],[1900,560,.9,1],[3050,620,1.05,1]]){if(TF.key!=='factory'){LM[TF.lm](x,z,s);hole(x,z,172*s,118*s);keep.push([x,z,240*s]);continue}A(new T.BoxGeometry(320*s,190*s,210*s),'#d8dcd8',x,95*s,z);A(new T.BoxGeometry(344*s,26*s,234*s),'#e8785a',x,196*s,z);for(const q of [-1,1]){A(new T.ConeGeometry(38*s,64*s,4),'#e8785a',x+q*110*s,234*s,z,0,{r:[0,PI/4,0]});A(new T.CylinderGeometry(26*s,32*s,190*s,12),'#8c98a4',x+q*70*s,270*s,z-50*s);A(new T.CylinderGeometry(33*s,33*s,22*s,12),'#f0c04a',x+q*70*s,350*s,z-50*s);for(let k=0;k<3;k++)B('#f4f4f4',x+q*70*s+k*20,(395+k*44)*s,z-50*s-k*8,(26+k*9)*s,(22+k*8)*s,(26+k*9)*s)}for(let k=0;k<4;k++)A(new T.BoxGeometry(40*s,46*s,6),'#ffd06a',x+(k-1.5)*70*s,104*s,z+106*s);hole(x,z,172*s,118*s);keep.push([x,z,240*s])}
  const CANS=[1,2,3].map(n=>stamp(()=>{for(let k=0;k<n;k++){A(new T.CylinderGeometry(42,42,58,18),k%2?'#e8606a':'#5aa8d8',0,29+k*60,0);A(new T.CylinderGeometry(44,44,6,18),'#e8ecf0',0,58+k*60,0)}})),GEAR=stamp(()=>{A(new T.CylinderGeometry(58,58,16,24),'#d8a03a',0,60,0,0,{r:[PI/2-.3,0,.2]});for(let k=0;k<8;k++)A(new T.BoxGeometry(24,24,16),'#d8a03a',cos(k*PI/4)*62,60+sin(k*PI/4)*60,sin(k*PI/4)*-18,0,{r:[0,0,k*PI/4]})}),BOXM=stamp(()=>{A(new T.BoxGeometry(80,70,80),'#b8864a',0,35,0);A(new T.BoxGeometry(84,10,84),'#d8a868',0,35,0);A(new T.BoxGeometry(56,50,56),'#c8965a',8,95,-4,0,{r:[0,.4,0]})})
  if(OP.f){place('f',11,400,'f');trove('f',5);if(TF.key==='factory')deco('f',40,56,(x,z,i)=>{put([CANS[i%9%3],GEAR,BOXM,CANS[(i+1)%3]][i%4],x,0,z,1,rnd()*6,i%4?0:0);blocks.push({x,z,r:i%4===1?46:52})});else deco('f',40,56,(x,z,i)=>DECO[TF.deco](x,z,i))}
  // 火山
  if(OP.v&&TV.key!=='volcano'){LM[TV.lm](1920,-2370,1.1);holeC(1920,-2370,405*1.1);keep.push([1920,-2370,450*1.1])}
  else if(OP.v){let x=1920,z=-2370,s=1.1;for(let i=0;i<8;i++)A(new T.CylinderGeometry((330-i*32)*s,(372-i*32)*s,64*s,14),jit(i%2?'#4a3438':'#5a4044',.04),x,(32+i*62)*s,z,0,{r:[0,i*.4,0]});let m=new T.Mesh(new T.CylinderGeometry(114,114,10,24),GLOW('#ff6a1a',1.6,1));m.position.set(x,508*s,z);root.add(m);for(let k=0;k<4;k++){let a=.5+k*.7,p=[];for(let i=0;i<=9;i++)p.push(new T.Vector3(x+cos(a+sin(i)*.05)*(112+i*33)*s,(512-i*55)*s,z+sin(a+sin(i)*.05)*(112+i*33)*s));root.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),24,17,6),GLOW('#ff6a1a',1.2,1)))}for(let i=0;i<7;i++)B(jit('#6a5a60'),x+(rnd()-.5)*120+i*16,650+i*50,z-i*14,50+i*11,40+i*9,50+i*10);holeC(x,z,405*s);keep.push([x,z,450*s])}
  const SPIKE=[0,1].map(v=>stamp(()=>{for(let k=0;k<3+v;k++)A(new T.ConeGeometry(27-k*4,125-k*28,5),jit('#3a2a32'),(k-1)*32,(125-k*28)/2,(k%2)*18,0,{r:[0,k,.08*k]})})),VROCK=rockM('#5a464a')
  if(OP.v){place('v',12,390,'v');trove('v',5);if(TV.key==='volcano')deco('v',36,50,(x,z,i)=>{if(i%2){put(SPIKE[i%4>>1],x,0,z,.9+rnd()*.5,rnd()*6);blocks.push({x,z,r:52})}else rock(x,z,.7+rnd()*.6,0,VROCK)});else deco('v',36,50,(x,z,i)=>DECO[TV.deco](x,z,i))}})
 // 機關外觀：流沙、輸送帶、岩漿亮光
 const belts=[];for(const q of hz){if(q.k==='belt'){let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d');g.fillStyle=TF.belt[0];g.fillRect(0,0,64,64);g.fillStyle=TF.belt[1];g.beginPath();g.moveTo(14,50);g.lineTo(38,32);g.lineTo(14,14);g.lineTo(26,14);g.lineTo(50,32);g.lineTo(26,50);g.fill();let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(q.l/110,1);let m=new T.Mesh(new T.PlaneGeometry(q.l,q.w),new T.MeshStandardMaterial({map:t,roughness:.8}));m.rotation.set(-PI/2,0,-q.d);m.position.set(q.x,3,q.z);m.receiveShadow=true;root.add(m);belts.push(t);for(const s of [-1,1])A(new T.BoxGeometry(q.l+16,14,12),TF.belt[2],q.x-sin(q.d)*s*(q.w/2+6),6,q.z+cos(q.d)*s*(q.w/2+6),0,{r:[0,-q.d,0]})}
  else{let L=q.k==='lava'?[[.9,TV.glow[0],.35],[.5,TV.glow[1],.4]]:[[1,TD.hzc[0],.8],[.72,TD.hzc[1],.7],[.42,TD.hzc[2],.7]];for(const [r,c,o] of L){let m=new T.Mesh(new T.CircleGeometry(q.r*r,30),q.k==='lava'?GLOW(c,1,o):new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(q.x,2.2-r,q.z);m.renderOrder=1;root.add(m);if(q.k==='sand')(q.ms??=[]).push(m);else q.m=m}}}
 // 傳送石
 for(const s of stones){if(hAt(s.x,s.z)!==0)for(let r=20;r<400;r+=20){let k=0;for(;k<12;k++)if(hAt(s.x+cos(k/12*TAU)*r,s.z+sin(k/12*TAU)*r)===0)break;if(k<12){s.x+=cos(k/12*TAU)*(r+30);s.z+=sin(k/12*TAU)*(r+30);break}}
  A(new T.CylinderGeometry(52,60,14,8),'#d8d0e8',s.x,7,s.z);A(new T.CylinderGeometry(26,34,20,8),'#b8b0d8',s.x,22,s.z);let m=new T.Mesh(new T.OctahedronGeometry(26),new T.MeshStandardMaterial({color:'#7ad8ff',emissive:'#2a8ad8',emissiveIntensity:.7,roughness:.3}));m.scale.y=1.6;m.position.set(s.x,84,s.z);m.castShadow=true;root.add(m);s.m=m;blocks.push({x:s.x,z:s.z,r:44})}
 for(const g of chunks.values()){Cat.bake(g);solid(g)}
 root.updateMatrixWorld(true);root.traverse(o=>{o.matrixAutoUpdate=false});for(const s of stones)s.m.matrixAutoUpdate=true
 // 靜態小地圖
 const map=document.createElement('canvas');map.width=680;map.height=600;{let g=map.getContext('2d');const M=(P,c)=>{g.fillStyle=c;g.beginPath();P.forEach(p=>g.lineTo(...mp(...p)));g.fill()};g.fillStyle='#4ab8c8';g.fillRect(0,0,680,600);g.strokeStyle='#a86a3a';g.lineWidth=11;for(const [a,b] of bridges){g.beginPath();g.moveTo(...mp(...a));g.lineTo(...mp(...b));g.stroke()}if(OP.g){M(gB,TG.sand[0]);M(gP,TG.gr[0]);M(hP,TG.hi[1][1])}M(cP,'#a4dc70');M(bP,'#b4a0ec');if(OP.d){M(isl.d.B,TD.sand[0]);M(isl.d.P,TD.gr[0]);M(isl.d.H,TD.hi[1][0]);M(isl.d.O,'#2ab4c8')}if(OP.f)M(isl.f.P,TF.gr[0]);if(OP.v){M(isl.v.P,TV.gr[0]);M(isl.v.H,TV.hi[1][0]);g.fillStyle=TV.glow[0];g.beginPath();g.arc(...mp(1920,-2370),16,0,TAU);g.fill()}}
 return {ghosts,spots,chests,map,sea,hz,belts,stones,guards}})()
function mp(x,z){return [(x+3500)*.0862,(z+3290)*.0862]}
// 移動：只能走上小落差；玩家可以從高處跳下去，海裡不能走
const BLOCKED=(x,z)=>x>-620&&x<130&&z<-560&&z>-1330||room&&room.type!=='boss'&&z<-1000&&zoneAt(x,z)==='b'
function okTo(h0,x,z,drop){let h=hAt(x,z);return h===h&&h-h0<(drop>1?72:26)&&(drop||h0-h<26)&&!BLOCKED(x,z)}
function tryMove(o,nx,nz,drop,pad=12){let h0=hAt(o.x,o.z);if(h0!==h0){if(o.gx!=null){o.x=o.gx;o.z=o.gz}return}o.gx=o.x;o.gz=o.z
 let dx=nx-o.x,dz=nz-o.z,ex=Math.sign(dx)*pad,ez=Math.sign(dz)*pad;if(!dx&&!dz)return
 if(okTo(h0,nx,nz,drop)&&okTo(h0,nx+ex,nz+ez,drop)){o.x=nx;o.z=nz}else if(okTo(h0,nx,o.z,drop)&&okTo(h0,nx+ex,o.z,drop))o.x=nx;else if(okTo(h0,o.x,nz,drop)&&okTo(h0,o.x,nz+ez,drop))o.z=nz}
function reach(x0,z0,tx,tz){let L=hypot(tx-x0,tz-z0),n=Math.ceil(L/14)||1,x=x0,z=z0,h=hAt(x0,z0);for(let i=1;i<=n;i++){let a=x0+(tx-x0)*i/n,b=z0+(tz-z0)*i/n;if(!okTo(h,a,b,false))break;x=a;z=b;h=hAt(a,b)}return [x,z]}
const sameH=(a,b,c,d)=>abs(gy(a,b)-gy(c,d))<52

// ---------- 狀態 ----------
let clock=0,punch=0,wflash=0,running=false,W=1280,H=720,shake=0,stopT=0,mobs=[],shots=[],fx=[],orbs=[],nums=[],parts=[],room=null,run=null,msg='',msgT=0,msgC='',camX=0,camY=0,camZ=0,ended=false,warnsN=0
let P,hero,keys={},stick=null,mouse={x:0,y:0,on:false},hold={}
// LINK：從主城進來時帶的角色資料（直接打開這一頁就是試玩模式）
const LINK=(()=>{try{return /[?&]run/.test(location.search)&&parent!==window&&parent.EXL||null}catch{return null}})(),PW=LINK?LINK.pow:{atk:1,hp:1,crit:0,spd:1},DF=LINK?LINK.diff:{n:'',hp:1,dmg:1}
const CLS={job:'moonfang',tier:3},RUN_TIME=CF.time
const BL0=k=>run?(run.bl[k]||0):0,has=k=>BL0(k)>0,R1=k=>!!run&&run.rl.includes(k)
const DEF={get hp(){return round(1000*PW.hp*(1+.15*BL0('hp')))},atk:62*PW.atk,speed:345*PW.spd,crit:.15+PW.crit}
const SK={V:{n:'千刃月牙',cd:.75},Q:{n:'月蝕連斬',cd:3},E:{n:'影牙斷首',cd:7},X:{n:'翻滾',cd:.65},H:{n:'貓罐頭',cd:1}}
const BLESS=[{k:'dmg',n:'利爪',d:'所有傷害 +15%',max:5},{k:'cast',n:'疾風',d:'普攻速度 +12%',max:4},{k:'crit',n:'貓眼',d:'暴擊率 +8%',max:4},{k:'hp',n:'厚毛',d:'最大生命 +15%，並回滿',max:4},{k:'leech',n:'吸血爪',d:'傷害的 1.5% 變成生命',max:3},{k:'spd',n:'貓步',d:'移動速度 +8%',max:3},{k:'multi',n:'多一隻貓',d:'千刃月牙多射一發',max:3},{k:'cd',n:'時間貓',d:'技能冷卻 −12%',max:4},{k:'dash',n:'翻滾爆破',d:'翻滾結束時在腳下爆炸',max:3},{k:'xp',n:'好學',d:'遠征經驗 +25%',max:2}]
const RELIC=[{k:'bell',n:'雷鳴鈴鐺',ic:'🔔',d:'命中時 15% 機率放出連鎖閃電'},{k:'paw',n:'爆裂肉球',ic:'🐾',d:'打倒敵人時爆炸，波及周圍'},{k:'feather',n:'鳳凰羽毛',ic:'🪶',d:'多一次倒下後復活的機會'},{k:'hourglass',n:'狂熱沙漏',ic:'⏳',d:'生命低於一半時，傷害 +35%'},{k:'first',n:'先手之爪',ic:'⚡',d:'對滿血的敵人傷害 +60%'},{k:'thorn',n:'荊棘毛',ic:'🌵',d:'受傷時反擊周圍敵人'},{k:'heart',n:'貓咪之心',ic:'💗',d:'每 15 秒回復 12% 生命'},{k:'magnet',n:'星屑磁鐵',ic:'🧲',d:'事件和寶箱的星屑加倍'},{k:'boss',n:'屠王之牙',ic:'👑',d:'對首領傷害 +30%'}]
function say(s,t=2,c='#fff8dc'){msg=s;msgT=clock+t;msgC=c}
const need=()=>round(5+run.lv*3+run.lv*run.lv*.3),left=()=>max(0,run.end-clock)
function newRun(){for(const m of mobs)rmMob(m);mobs=[];for(const s of WORLD.spots){s.mobs=[];s.next=0}clearFx();for(const f of run&&run.fires||[])kill(f.m)
 run={t0:clock,end:clock+RUN_TIME,lv:1,xp:0,bl:{},rl:[],q:[],shards:0,lives:1,cost:12,hits:0,kills:0,elites:0,events:0,pots:3,open:[],fires:[],ev:null,evT:clock+28,warned:{},warp:{c:1},seal:[],gm:{},volT:0,combatT:-9}
 P={x:0,z:200,y:0,vy:0,vx:0,vz:0,h:PI,hp:DEF.hp,inv:0,dash:0,dx:0,dz:0,act:null,combo:0,comboT:0,stride:0,cd:{V:0,Q:0,E:0,X:0,H:0},queue:null,buff:0,dead:false}
 ended=false;boss=null;room={type:'field'};camX=P.x;camY=0;camZ=P.z;for(const c of WORLD.chestM)c.g.visible=true;say(CF.mode==='boss'?'首領挑戰・'+CF.C.boss.n:CF.mode==='quick'?'快速探險：'+ZONE[CF.isl].n+'　打倒島主就完成！':CF.C.n+'　'+(CF.n>1?CF.n+' 座島，自己選路線':'練功後打倒'+CF.C.boss.n)+(CF.mods.length?'\n今日詞綴：'+CF.mods.map(k=>MODS[k].n).join('、'):''),3.4);if(CF.M.bless)run.q.push('relic');if(CF.mode==='boss')bossRush()}
function clearFx(){gClear();for(const o of warns)dropWarn(o);warns=[];for(const s of shots)kill(s.m);shots=[];for(const o of orbs)kill(o.m);orbs=[];timers=[];nums=[];parts=[]}
// 寶箱
WORLD.chestM=WORLD.chests.map(c=>{let g=new T.Group;Cat.add(g,new T.BoxGeometry(74,38,50),'#c07a34',0,19,0,0);Cat.add(g,new T.CylinderGeometry(25,25,74,12,1,false,0,PI),'#d8923e',0,38,0,0,{r:[0,0,PI/2]});for(const q of [-28,0,28])Cat.add(g,new T.BoxGeometry(8,66,54),'#ffd24a',q,32,0,0);Cat.bake(g);solid(g);g.position.set(c.x,gy(c.x,c.z),c.z);g.scale.setScalar(.8);scene.add(g);return {...c,g}})
function toBoss(early){if(!run||room.type==='boss')return;run.early=early;run.q=[];show(null);$('fade').style.opacity=1;running=false;setTimeout(()=>{$('fade').style.opacity=0;for(const m of mobs)rmMob(m);mobs=[];for(const s of WORLD.spots)s.mobs=[];clearFx();for(const f of run.fires)kill(f.m);run.fires=[];run.ev=null;room={type:'boss'};run.bossT=clock
  P.x=BOSSC[0];P.z=BOSSC[1]+330;P.y=0;P.vx=P.vz=0;P.h=PI;P.act=null;P.hp=DEF.hp;P.inv=clock+1.5;camX=P.x;camZ=P.z;camY=0
  let BC=CF.C.boss;if(!(NET&&!NET.isHost)){boss=spawn(BC.m,BOSSC[0],BOSSC[1]-120,{boss:1,name:BC.n,hp:round((30000+2300*run.lv)*BC.hp*(1-.08*run.seal.length)*DF.hp*(NET?1+.7*(NET.n-1):1)),dmg:150*DF.dmg*CF.C.dmg,r:BC.r,s:BC.s,speed:155});if(BC.tint)for(const M of boss.mats)M.color.lerp(new T.Color(BC.tint),.45);boss.next=clock+2.4}$('bname').textContent=BC.n;say((early?'提早挑戰！':'時間到！最後決戰・')+BC.n+(run.seal.length?'（星印削弱 '+run.seal.length*8+'%）':''),3,'#ffd8ff');sfx('door');running=true},420)}
// ---------- 怪物 ----------
let boss=null
const MK={scarab:{hp:250,dmg:64,speed:135,r:34,s:.95,ai:'rush'},mummy:{hp:270,dmg:60,speed:85,r:34,s:.95,ai:'cast'},robot:{hp:300,dmg:66,speed:90,r:36,s:.95,ai:'laser'},gear:{hp:190,dmg:50,speed:150,r:30,s:.9,fly:44},rat:{hp:210,dmg:58,speed:160,r:28,s:.9},magma:{hp:270,dmg:64,speed:115,r:36,s:.95,ai:'leap',burn:1},imp:{hp:200,dmg:52,speed:160,r:28,s:.9,fly:42,tri:1},shroom:{hp:190,dmg:55,speed:135,r:32,s:.95},slime:{hp:230,dmg:62,speed:120,r:36,s:.95},bee:{hp:130,dmg:42,speed:165,r:26,s:.85,fly:46},bloom:{hp:220,dmg:58,speed:95,r:32,s:.95},crab:{hp:260,dmg:66,speed:125,r:38,s:1},fish:{hp:160,dmg:48,speed:160,r:28,s:.95,fly:40},golem:{hp:2100,dmg:115,speed:95,r:62,s:.95},butterfly:{hp:240,dmg:0,speed:120,r:26,s:.9,fly:34},bunny:{hp:900,dmg:0,speed:285,r:30,s:.95},knight:{hp:9000,dmg:150,speed:150,r:58,s:1.7},pear:{hp:240,dmg:58,speed:105,r:34,s:.95},wisp:{hp:170,dmg:50,speed:150,r:28,s:.9,fly:40},yarn:{hp:240,dmg:60,speed:140,r:34,s:.95},button:{hp:180,dmg:52,speed:140,r:30,s:.95},bat:{hp:150,dmg:48,speed:170,r:26,s:.9,fly:46},snow:{hp:280,dmg:62,speed:95,r:36,s:.95},yeti:{hp:320,dmg:70,speed:90,r:40,s:.95},puff:{hp:180,dmg:56,speed:130,r:30,s:.95,fly:44},owl:{hp:270,dmg:64,speed:110,r:34,s:.95},jelly:{hp:170,dmg:54,speed:120,r:30,s:.95,fly:40},octo:{hp:260,dmg:62,speed:115,r:34,s:.95},ghost:{hp:180,dmg:58,speed:145,r:30,s:.95,fly:40},skull:{hp:280,dmg:66,speed:105,r:34,s:.95},crysbug:{hp:200,dmg:62,speed:165,r:30,s:.95},starling:{hp:170,dmg:60,speed:155,r:28,s:.95,fly:42}}
const ELITE={},GUARD={},NAME={},KIND={},AFF={fire:['燃燒的','#ff7a2a'],split:['分裂的','#5ad0ff'],blink:['瞬移的','#b07aff']},proto={}
function spawn(type,x,z,o={}){let g=new T.Group,k=proto[type]??=mobModel(type,false),b=k.clone();g.add(b);scene.add(g)
 let m={type,x,z,y:gy(x,z),h:rnd()*TAU,...MK[type],...o,g,b,born:clock,act:null,next:clock+1+rnd()*1.5,hit:-9,kx:0,kz:0,daze:0,ph:rnd()*9,hx:x,hz:z};if(!m.boss){let Z=ZONE[zoneAt(x,z)],M=CF.M;m.hp=round(m.hp*(1+(clock-run.t0)/60*.16)*(Z.hp||1)*DF.hp*(M.tough?1.3:1));m.dmg*=(Z.dmg||1)*DF.dmg*(M.fury?1.3:1);m.speed*=M.swift?1.25:1;m.xpk=Z.xp||1}m.mats=solid(g,true);m.max=m.hp;g.position.set(x,m.y,z);mobs.push(m);puff(x,30,z,'#ffffff',6,110);return m}
function rmMob(m){scene.remove(m.g);for(const q of m.mats)q.dispose()}
function elite(x,z,o={}){let a=pick(['fire','split','blink']),t=ELITE[zoneAt(x,z)]||'golem';return spawn(t,x,z,{...MK.golem,s:t==='golem'?.95:t==='knight'?1.05:1.75,ai:'',burn:0,elite:1,aff:a,name:AFF[a][0]+NAME[t],affT:clock+2,awake:1,...o})}
// 島主：每座島一隻，打倒拿星印（削弱最後首領）和遺物
function guards(){for(const q of WORLD.guards){let m=run.gm[q.k],d=hypot(q.x-P.x,q.z-P.z);if(run.seal.includes(q.k))continue;if(!m){if(d<1200)run.gm[q.k]=elite(q.x,q.z,{awake:0,guard:q.k,hp:3600,name:GUARD[q.k],s:(q.k==='g'?.95:1.75)*1.25,r:74,dmg:125})}else if(d>1900&&m.hp>0){rmMob(m);let i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1);run.gm[q.k]=null}}}
// 巢穴：靠近才出現，清光後過一陣子再長回來
for(const k of 'gdfv'){let t=CF.TH[k];ELITE[k]=t.elite;GUARD[k]=t.guard;NAME[t.elite]??=t.eliteN;KIND[k]=t.mobs}KIND.h=[...KIND.g].reverse();KIND.b=CF.TH.g.beach||['crab','fish','crab','slime']
const GOO_X=({pear:['#ffb04a','#ffe9a0'],wisp:['#8fa0ff','#e0e8ff'],yarn:['#f58aa8','#ffe0ea'],button:['#6fc0d8','#fff4c8'],bat:['#9a7ae0','#e0d0ff'],snow:['#ffffff','#cfe8ff'],yeti:['#e0f4ff','#8ae8ff'],puff:['#c8d4e8','#ffe86a'],owl:['#a8784a','#ffe0a0'],jelly:['#ff9ad8','#ffe0f4'],octo:['#b06ae0','#f0c8ff'],ghost:['#ff9a3a','#ffe0a0'],skull:['#f0ece0','#7affb0'],crysbug:['#8ae8ff','#ffffff'],starling:['#ffe46a','#ffffff'],scarab:['#3ad0a0','#ffe27a'],mummy:['#f0e4c8','#ffd84a'],robot:['#8ab0d8','#ffe27a'],gear:['#d8a03a','#ffffff'],rat:['#a88a8a','#ffd0d0'],magma:['#ff6a1a','#ffd05a'],imp:['#ff5a3a','#ffd05a']})
function nests(){for(const s of WORLD.spots){let d=hypot(s.x-P.x,s.z-P.z);s.mobs=s.mobs.filter(m=>m.hp>0)
  if(!s.mobs.length){if(s.live){s.live=0;s.next=clock+22}if(clock>=s.next&&d<1250&&d>(s.seen?620:300)&&mobs.length<(TOUCH?20:28)*(NET?1+.5*(NET.n-1):1)){s.live=s.seen=1;let N=s.n+(CF.M.horde?2:0);for(let i=0;i<N;i++){let a=i/N*TAU+rnd(),r=60+rnd()*90,[x,z]=reach(s.x,s.z,s.x+cos(a)*r,s.z+sin(a)*r);s.mobs.push(i===0&&CF.M.elite&&rnd()<.12?elite(x,z,{awake:0}):spawn(KIND[s.k][i%4],x,z))}}}
  else if(d>1750){for(const m of s.mobs){rmMob(m);mobs.splice(mobs.indexOf(m),1)}s.mobs=[];s.live=0;s.next=0}}}
let zapping=0
function hurtMob(m,n,o={}){if(m.hp<=0||clock-m.born<.25)return false
 m.awake=1;run.combatT=clock;if(!m.elite&&!m.boss)for(const q of mobs)if(!q.awake&&hypot(q.x-m.x,q.z-m.z)<260)q.awake=1
 let c=0,sum=0,base=n*(1+.15*BL0('dmg'))*(clock<P.buff?1.2:1)*(m.daze>clock?1.3:1)*(R1('hourglass')&&P.hp<DEF.hp*.5?1.35:1)*(R1('first')&&m.hp>=m.max?1.6:1)*(m.boss&&R1('boss')?1.3:1)/2;if(clock-(m.stT||-9)>.55)m.st=0;m.stT=clock
 let N=o.one?1:2;if(N===1)base*=2;for(let i=0;i<N;i++){let k=rnd()<DEF.crit+.08*BL0('crit')+(o.crit||0),v=max(1,round(base*(.88+rnd()*.24)*(k?1.8:1)));if(k)c=1;sum+=v;m.st=(m.st||0)%(mobs.length>9?3:5)+1;for(let j=nums.length-1;j>=0;j--)if(nums[j].m===m&&nums[j].st===m.st)nums.splice(j,1);nums.push({m,x:m.x,y:m.boss?290:m.elite?200:105,z:m.z,n:v,t:clock+i*.05,c:k,st:m.st})}if(nums.length>70)nums.splice(0,nums.length-70)
 n=sum;m.hp-=n;m.hit=clock;if(o.el&&m.hp>0)elHit(m,o.el,n)
 let dx=m.x-(o.x??P.x),dz=m.z-(o.z??P.z),d=hypot(dx,dz)||1,k=(o.k??240)*(m.boss?0:m.elite?.15:1);m.kx+=dx/d*k;m.kz+=dz/d*k
 impact(m.x-dx/d*m.r*.5,m.boss?100:52,m.z-dz/d*m.r*.5,c?'#ffb02a':'#ff4aa8',c?110:78);for(let i=0;i<(c?10:6);i++)spark(m.x,50,m.z,c?'#ffb02a':'#ff6ac0',dx/d*300,dz/d*300);if(c)punch=max(punch,.6);if(has('leech'))P.hp=min(DEF.hp,P.hp+n*.015*BL0('leech'));sfx(c?'crit':'hit')
 if(R1('bell')&&!o.nc&&rnd()<.15&&zapping<3){zapping++;let L=mobs.filter(q=>q!==m&&q.hp>0&&hypot(q.x-m.x,q.z-m.z)<330).slice(0,3);for(const q of L){bolt(m.x,m.z,q.x,q.z,'#ffd21a',.3,8,gy(m.x,m.z)+50);hurtMob(q,DEF.atk*.7,{nc:1,one:1,k:60,x:m.x,z:m.z})}zapping--}
 if(m.hp<=0)died(m,o);return true}
function died(m,o){let g=(GOO[m.type]||['#fff'])[0];run.kills++;burst(m);fxRing(m.x,m.z,m.r*2.2,g,.32);lit(m.x,m.z,g,1000,.25);shake=max(shake,5);if(m.boss)return bossDown(m)
 sfx('pop');gainXp((m.guard?16:m.elite?9:m.thief?12:1)*(m.xpk||1));if(rnd()<.1)orbs.push({x:m.x,z:m.z,t:clock,m:orbMesh(m.x,m.z)});if(rnd()<.07)shards(1,m.x,m.z)
 if(m.guard){run.seal.push(m.guard);if(CF.mode==='quick'){say('打倒'+m.name+'！探險完成',3,'#ffe27a');sfx('win');run.time=clock-run.t0;setTimeout(()=>finish(true),1600)}else{say('打倒'+m.name+'！得到星印，首領生命 −8%',3,'#ffe27a');sfx('win');run.q.push('relic')}}
 if(m.elite){run.elites++;shards(6,m.x,m.z,1);run.q.push('relic');if(m.aff==='split')for(let i=0;i<4;i++){let a=i*PI/2+.6,[x,z]=reach(m.x,m.z,m.x+cos(a)*80,m.z+sin(a)*80);spawn((KIND[zoneAt(x,z)]||['slime'])[0],x,z,{awake:1})}}
 if(m.thief){run.events++;shards(12,m.x,m.z,1);run.q.push('relic');run.ev=null;run.evT=clock+30+rnd()*15;say('抓到寶箱兔了！',2,'#ffe27a');sfx('clear')}
 if(R1('paw')&&!o.nc){fxRing(m.x,m.z,140,'#ff9a3a',.3);puff(m.x,30,m.z,'#ffb03a',10,240);for(const q of [...mobs])if(q!==m&&q.hp>0&&hypot(q.x-m.x,q.z-m.z)<140+q.r)hurtMob(q,DEF.atk*.9,{nc:1,one:1,x:m.x,z:m.z})}}
function gainXp(n){run.xp+=n*(1+.25*BL0('xp'));while(run.xp>=need()){run.xp-=need();run.lv++;run.q.push('bless');run.qT=clock+.45;fxRing(P.x,P.z,150,'#6ad0ff',.5);puff(P.x,40,P.z,'#a8e8ff',16,220);sfx('clear')}}
function shards(n,x,z,big){n=round(n*(big&&R1('magnet')?2:1)*(CF.M.gold?1.5:1));run.shards+=n;nums.push({x,y:170,z,n:'星屑 +'+n,t:clock,heal:1})}
function orbMesh(x,z){let m=new T.Mesh(new T.SphereGeometry(12,14,10),new T.MeshBasicMaterial({color:HDR('#ff5a7a',1.5)}));m.position.set(x,22+gy(x,z),z);m.castShadow=true;scene.add(m);return m}
function hurtMe(n,x,z){if(P.dead||P.inv>clock||P.dash>0)return false
 P.hp-=round(n);P.inv=clock+.75;run.hits++;run.combatT=clock;shake=max(shake,9);nums.push({x:P.x,y:140,z:P.z,n:round(n),t:clock,me:1});sfx('hurt');$('flash').style.opacity=.35;setTimeout(()=>$('flash').style.opacity=0,90)
 if(!P.act||P.act.k!=='E'){let dx=P.x-x,dz=P.z-z,d=hypot(dx,dz)||1;P.vx=dx/d*260;P.vz=dz/d*260}
 if(R1('thorn')){fxRing(P.x,P.z,190,'#6ae06a',.35);for(const m of [...mobs])if(m.hp>0&&hypot(m.x-P.x,m.z-P.z)<190+m.r)hurtMob(m,DEF.atk*1.5,{nc:1,one:1})}
 if(P.hp<=0){if(run.lives>0){run.lives--;P.hp=DEF.hp;P.inv=clock+3;fxRing(P.x,P.z,300,'#ffb03a',.6);puff(P.x,60,P.z,'#ffb03a',30,420);for(const m of mobs)if(!m.boss){let dx=m.x-P.x,dz=m.z-P.z,d=hypot(dx,dz)||1;if(d<330){m.kx+=dx/d*900;m.kz+=dz/d*900}}say('鳳凰羽毛救了你！剩 '+run.lives+' 次',2.4,'#ffb070');sfx('win');return true}
  P.hp=0;P.dead=true;P.act=null;setTimeout(()=>finish(false),900)}
 return true}
function mobAI(m,dt){
 let dx=P.x-m.x,dz=P.z-m.z,d=hypot(dx,dz)||1
 m.x+=m.kx*dt;m.z+=m.kz*dt;m.kx*=1-min(1,dt*9);m.kz*=1-min(1,dt*9)
 if(m.daze>clock||m.frz>clock||P.dead)return
 const go=(sx,sz,v)=>{m.x+=sx*v*dt;m.z+=sz*v*dt;m.mv=clock}
 if(m.thief){if(d<520){let a=atan2(dx,dz)+PI+sin(clock*1.3)*.7;for(const q of [0,.8,-.8,1.6,-1.6]){let x=m.x+sin(a+q)*70,z=m.z+cos(a+q)*70;if(okTo(hAt(m.x,m.z),x,z,false)){a+=q;break}}if(clock-m.hit>.35)go(sin(a),cos(a),m.speed);m.h+=angd(a,m.h)*min(1,dt*10)}return}
 // 沒發現玩家：在巢穴附近閒晃
 if(!m.awake&&!m.boss){if(d<(m.guard?380:430)&&abs(m.y-P.y)<110){m.awake=1;m.next=max(m.next,clock+.6);m.see=clock}else{if(clock>(m.wT||0)){m.wT=clock+2+rnd()*3;let a=rnd()*TAU;m.wx=m.hx+cos(a)*90;m.wz=m.hz+sin(a)*90;m.wGo=rnd()<.6}if(m.wGo){let a=m.wx-m.x,b=m.wz-m.z,q=hypot(a,b);if(q>12){go(a/q,b/q,m.speed*.35);m.h+=angd(atan2(a,b),m.h)*min(1,dt*5)}}return}}
 if(m.awake&&(!m.elite||m.guard)&&!m.boss&&d>1000){m.awake=0;m.act=null;return}
 let want=atan2(dx,dz);if(!m.act)m.h+=angd(want,m.h)*min(1,dt*8)
 if(m.boss)return bossAI(m,dt,dx,dz,d)
 if(m.aff==='fire'&&clock>m.affT){m.affT=clock+1.5;fire(m.x,m.z,m.dmg*.4)}
 if(m.aff==='blink'&&clock>m.affT&&!m.act&&d<700&&d>160){m.affT=clock+5;let [x,z]=reach(P.x,P.z,P.x-sin(P.h)*130,P.z-cos(P.h)*130);puff(m.x,60,m.z,'#b07aff',16,220);let q=flat(new T.CircleGeometry(70,32),'#b07aff',.45,x,z);fx.push({m:q,t:clock,life:.6,o:.6,grow:0});setT(.55,()=>{if(m.hp>0){m.x=x;m.z=z;m.gx=x;m.gz=z;puff(x,60,z,'#d0a8ff',16,260);sfx('dash');m.next=clock+.35}})}
 if(m.act){let A=m.act,u=(clock-A.t0)/(A.hit-A.t0)
  if(A.k==='leap'&&!A.done){let e=clamp((u-.45)/.55);m.x=A.x0+(A.tx-A.x0)*e;m.z=A.z0+(A.tz-A.z0)*e;m.hop=sin(e*PI)*90}
  if(A.k==='rush'&&!A.done&&u>=1){m.x=A.x0+(A.tx-A.x0)*min(1,(clock-A.hit)/.16);m.z=A.z0+(A.tz-A.z0)*min(1,(clock-A.hit)/.16)}
  if(clock>A.end){m.act=null;m.hop=0;m.next=clock+(m.elite?1.3:1.6)+rnd()}return}
 if(m.heal){if(d<320)go(-dx/d,-dz/d,m.speed);if(clock>m.next){m.next=clock+3.4;let n=0;for(const o of mobs)if(o!==m&&o.hp>0&&o.hp<o.max&&hypot(o.x-m.x,o.z-m.z)<420&&n<4){o.hp=min(o.max,o.hp+o.max*.16);beam(m,o);n++}}return}
 let lv=sameH(m.x,m.z,P.x,P.z)
 if(m.fly&&m.dmg){let k=d<230?-1:d>360?1:0;go(dx/d*k-dz/d*.45*(m.ph>4?1:-1),dz/d*k+dx/d*.45*(m.ph>4?1:-1),m.speed*.75)
  if(clock>m.next&&d<560){m.act={k:'shot',t0:clock,hit:clock+.5,end:clock+.65};let a=atan2(dx,dz);setT(.5,()=>{if(m.hp>0)for(const q of m.tri?[-.3,0,.3]:[0])shoot(m.x,m.z,a+q,310,m.dmg)})}return}
 if(m.ai==='laser'&&d<520&&d>140&&lv&&clock>m.next){let a=dirA(dx,dz);m.act={k:'laser',t0:clock,hit:clock+1,end:clock+1.35};warn({k:'rect',x:m.x,z:m.z,a,len:560,w:58,hit:clock+1,dmg:m.dmg,own:m,col:'#ff5a2a',then(){let L=560;for(let i=0;i<3;i++)bolt(m.x,m.z,m.x+cos(a)*L,m.z-sin(a)*L,'#ffb02a',.28,12,m.y+50)}});return}
 if(m.type==='bloom'||m.ai==='cast'){if(d<260)go(-dx/d,-dz/d,m.speed*.7);else if(d>420)go(dx/d,dz/d,m.speed);if(clock>m.next&&d<560&&lv){m.act={k:'cast',t0:clock,hit:clock+1.05,end:clock+1.4};warn({k:'circle',x:P.x,z:P.z,r:82,hit:clock+1.05,dmg:m.dmg,own:m,col:'#e04ad8'})}return}
 if(d>m.r+58)go(dx/d,dz/d,m.speed*min(1,(clock-m.born)*1.5))
 if(clock<m.next||!lv)return
 if(m.elite){if(d<200){m.act={k:'slam',t0:clock,hit:clock+.95,end:clock+1.35};warn({k:'circle',x:m.x,z:m.z,r:190,hit:clock+.95,dmg:m.dmg,own:m,big:1})}
  else if(d<700){let a=dirA(dx,dz),[tx,tz]=reach(m.x,m.z,m.x+cos(a)*520,m.z-sin(a)*520),L=max(80,hypot(tx-m.x,tz-m.z));m.act={k:'rush',t0:clock,hit:clock+.9,end:clock+1.3,x0:m.x,z0:m.z,tx,tz};warn({k:'rect',x:m.x,z:m.z,a,len:L,w:130,hit:clock+.9,dmg:m.dmg,own:m})}return}
 if((m.type==='slime'||m.ai==='leap')&&d<330){let [tx,tz]=reach(m.x,m.z,P.x,P.z);m.act={k:'leap',t0:clock,hit:clock+.85,end:clock+1.15,x0:m.x,z0:m.z,tx,tz};warn({k:'circle',x:tx,z:tz,r:72,hit:clock+.85,dmg:m.dmg,own:m,then(){if(m.burn)fire(tx,tz,m.dmg*.5)}})}
 else if((m.type==='crab'||m.ai==='rush')&&d<380&&d>150){let a=dirA(dx,dz),[tx,tz]=reach(m.x,m.z,m.x+cos(a)*320,m.z-sin(a)*320);m.act={k:'rush',t0:clock,hit:clock+.75,end:clock+1.1,x0:m.x,z0:m.z,tx,tz};warn({k:'rect',x:m.x,z:m.z,a,len:max(60,hypot(tx-m.x,tz-m.z)),w:84,hit:clock+.75,dmg:m.dmg,own:m})}
 else if(d<m.r+72){let a=dirA(dx,dz);m.act={k:'swing',t0:clock,hit:clock+.6,end:clock+.95};warn({k:'fan',x:m.x,z:m.z,r:128,a,half:.62,hit:clock+.6,dmg:m.dmg,own:m})}}
function fire(x,z,dmg){let m=flat(new T.CircleGeometry(62,28),'#ff6a1a',.5,x,z);run.fires.push({x,z,m,t:clock,until:clock+4,dmg,next:0})}
// ---------- 地圖事件 ----------
function spotNear(){let c=[];for(let i=0;i<60;i++){let a=rnd()*TAU,r=420+rnd()*620,x=P.x+cos(a)*r,z=P.z+sin(a)*r,h=hAt(x,z);if(h!==h||h===96||'cb'.includes(zoneAt(x,z))||WORLD.hz.some(q=>hypot(q.x-x,q.z-z)<(q.r||q.l/2)+170))continue;let ok=1;for(let k=0;k<8;k++){let q=hAt(x+cos(k*.785)*190,z+sin(k*.785)*190);if(q!==h){ok=0;break}}if(ok&&!blocks.some(b=>hypot(b.x-x,b.z-z)<b.r+60))c.push([x,z])}return c.length?pick(c):null}
function newEvent(k){if(run.ev)endEvent();let s=spotNear();if(!s){run.evT=clock+5;return}let [x,z]=s;k=k||pick(['ring','ring','bunny','elite','elite'].filter(q=>q!==run.lastEv));run.lastEv=k
 if(k==='ring'){let m=[flat(new T.RingGeometry(178,190,64),'#ffd21a',.95,x,z),flat(new T.CircleGeometry(190,48),'#ffd84a',.25,x,z),flat(new T.CircleGeometry(190,48),'#fff0a0',.45,x,z)];run.ev={k,x,z,r:190,n:0,need:8,end:clock+60,next:0,m,label:'金色光圈',c:'#ffd84a'};say('金色光圈出現了！站進去撐 8 秒',2.6,'#ffe27a')}
 else if(k==='bunny'){let m=spawn('bunny',x,z,{thief:1,name:'寶箱兔'});run.ev={k,m,get x(){return m.x},get z(){return m.z},end:clock+40,label:'寶箱兔',c:'#ff9ad0'};say('寶箱兔出現了！40 秒內抓到牠',2.6,'#ffb0d8')}
 else{let m=elite(x,z);run.ev={k,m,get x(){return m.x},get z(){return m.z},end:clock+90,label:'精英怪',c:'#ff8a5a'};say('精英怪入侵！打倒牠拿遺物',2.6,'#ffb08a')}sfx('door')}
function endEvent(t,c){let e=run.ev;if(e&&Array.isArray(e.m))e.m.forEach(kill);run.ev=null;run.evT=clock+30+rnd()*15;if(t)say(t,2.2,c)}
function events(dt){let e=run.ev;if(!e){if(clock>run.evT&&!'cb'.includes(zoneAt(P.x,P.z)))newEvent();return}
 if(e.k==='ring'){let inside=hypot(P.x-e.x,P.z-e.z)<e.r&&!P.dead||!!NET&&netAlive().some(q=>hypot(q.g.x-e.x,q.g.z-e.z)<e.r);if(inside){e.n+=dt;if(clock>e.next){e.next=clock+2.6;let h=hAt(e.x,e.z),T0=h===-66?KIND.b:KIND[zoneAt(e.x,e.z)]||KIND.g;for(let i=0;i<3&&mobs.length<34;i++){let a=rnd()*TAU,[x,z]=reach(e.x,e.z,e.x+cos(a)*330,e.z+sin(a)*330);spawn(T0[i],x,z,{awake:1})}}}
  e.m[2].scale.setScalar(clamp(e.n/e.need)||.001);if(e.n>=e.need){run.events++;shards(10,e.x,e.z,1);gainXp(10);run.q.push('relic');fxRing(e.x,e.z,320,'#ffd84a',.6);puff(e.x,40,e.z,'#ffe27a',30,420);sfx('win');endEvent('光圈挑戰成功！','#ffe27a')}else if(clock>e.end)endEvent('光圈消失了……','#e0d8f0')}
 else if(e.m.hp<=0){if(e.k==='elite'){run.events++;endEvent('精英怪被打倒了！','#ffe27a')}}
 else if(clock>e.end){puff(e.m.x,50,e.m.z,'#fff',20,260);let m=e.m;rmMob(m);mobs.splice(mobs.indexOf(m),1);endEvent(e.k==='bunny'?'寶箱兔逃走了……':'精英怪離開了','#e0d8f0')}}
// ---------- 互動（F／進入） ----------
function near(){if(!run||P.dead)return null
 if(room.type==='field'){if(hypot(P.x,P.z+60)<150)return {k:'shrine',t:'遺物祭壇（星屑 '+run.cost+'）'};if(CF.mode!=='quick'&&hypot(P.x+100,P.z+500)<120)return {k:'boss',t:'提早挑戰首領'}
  for(const s of WORLD.stones)if(hypot(P.x-s.x,P.z-s.z)<125&&P.y>-20)return {k:'warp',s,t:'傳送石'}
  for(const c of WORLD.chestM)if(c.g.visible&&hypot(P.x-c.x,P.z-c.z)<95&&sameH(P.x,P.z,c.x,c.z))return {k:'chest',c,t:'打開寶箱'}}return null}
function use(){let n=near();if(!n)return
 if(n.k==='chest'){n.c.g.visible=false;run.open.push(n.c);puff(n.c.x,40,n.c.z,'#ffd84a',26,340);fxRing(n.c.x,n.c.z,150,'#ffd84a',.45);sfx('win');shards(8,n.c.x,n.c.z,1);if(run.open.length%2)run.q.push('relic');else{run.pots+=2;nums.push({x:P.x,y:200,z:P.z,n:'貓罐頭 +2',t:clock,heal:1})}}
 else if(n.k==='warp'){let L=WORLD.stones.filter(s=>s!==n.s&&run.warp[s.k]);ask('傳送石',L.length?'要去哪裡？（走近傳送石就會點亮）':'還沒點亮其他傳送石。走到別座島靠近傳送石就會點亮。',null,null,L.map(s=>'<button data-w="'+s.k+'"><b>'+ZONE[s.k].n+'</b><span>'+(ZONE[s.k].st?'★'.repeat(ZONE[s.k].st):'祭壇、補血')+'</span></button>').join(''))}
 else if(n.k==='shrine')ask('遺物祭壇','你有 '+run.shards+' 星屑，換一個遺物要 '+run.cost+' 星屑。',run.shards>=run.cost?'換遺物':null,()=>{run.shards-=run.cost;run.cost+=8;run.q.unshift('relic')})
 else ask('提早挑戰首領？','還有 '+Math.floor(left()/60)+' 分 '+Math.floor(left()%60)+' 秒可以練功。進去就不能回來了。','現在挑戰',()=>toBoss(true))}
let askF=null
function ask(t,s,yes,f,extra=''){running=false;hold={};keys={};askF=f;$('ctitle').textContent=t;$('csub').textContent=s;$('cards').innerHTML=extra+'<div class=row><button class="cta alt" data-no>先不要</button>'+(yes?'<button class="cta" data-yes>'+yes+'</button>':'')+'</div>';show('bless')}
function choose(k){let L=k==='bless'?BLESS.filter(b=>BL0(b.k)<b.max):RELIC.filter(r=>r.k==='feather'?run.lives<2:!run.rl.includes(r.k)),c=[];while(c.length<3&&L.length)c.push(L.splice(Math.floor(rnd()*L.length),1)[0]);if(!c.length)return
 running=false;hold={};keys={};stick=null;nub();$('ctitle').textContent=k==='bless'?'遠征等級 '+run.lv+'！選一個祝福':'找到遺物！選一個帶走';$('csub').textContent=k==='bless'?'只在這一場有效，可以重複疊加':'只在這一場有效'
 $('cards').innerHTML=c.map(b=>k==='bless'?'<button data-b="'+b.k+'"><b>'+b.n+'</b><span>'+b.d+'</span><small>'+BL0(b.k)+' / '+b.max+'</small></button>':'<button data-r="'+b.k+'"><i>'+b.ic+'</i><b>'+b.n+'</b><span>'+b.d+'</span></button>').join('');show('bless')}
$('cards').onclick=e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset
 if(d.w){let s=WORLD.stones.find(o=>o.k===d.w);puff(P.x,50,P.z,'#7ad8ff',20,260);P.x=s.x;P.z=s.z+75;P.gx=P.x;P.gz=P.z;P.y=gy(P.x,P.z);P.vx=P.vz=0;camX=P.x;camZ=P.z;camY=P.y;puff(P.x,50,P.z,'#7ad8ff',24,300);sfx('door')}
 if(d.b){run.bl[d.b]=BL0(d.b)+1;if(d.b==='hp')P.hp=DEF.hp}else if(d.r){if(d.r==='feather')run.lives++;if(!run.rl.includes(d.r))run.rl.push(d.r)}
 show(null);running=true;P.inv=max(P.inv,clock+.8);if(d.yes!=null&&askF)askF();askF=null;ui()}

// 島嶼詞綴：流星雨
function modTick(){if(CF.M.meteor&&room.type==='field'&&clock>(run.metT||0)){if(run.metT){sfx('boom');for(let i=0;i<3;i++){let a=rnd()*TAU,r=i?120+rnd()*260:0;warn({k:'circle',x:P.x+cos(a)*r,z:P.z+sin(a)*r,r:90,hit:clock+1.4+i*.1,dmg:80*CF.C.dmg,col:'#ffd86a'})}}run.metT=clock+6}}
// 首領挑戰：直接帶著一組祝福打章節首領
function bossRush(){run.lv=17;run.bl={dmg:4,cast:3,crit:3,hp:3,cd:2,leech:1,spd:1,multi:1};run.rl=['boss','first','heart'];run.seal=['g','d'];P.hp=DEF.hp;setTimeout(()=>toBoss(true),500)}
// ---------- 各職業技能（俯視版）：主遊戲的九種型態，參數照原本設定 ----------
// proj 投射物、nova 範圍衝擊、rain 從天而降、orbit 環繞、dash 突進、chain 連鎖、summon 召喚、field 地面區域、beam 光束
const SL=LINK&&LINK.sk&&LINK.sk.length?{}:null,BESPOKE={29:'V',43:'Q',140:'E'},SHOOT=LINK&&LINK.shoot||''
if(SL)LINK.sk.forEach((s,n)=>{let k='VQE'[n],tk=[1,1,1,1.1,1.25][s.d.tier|0]||1;SL[k]={...s,b:BESPOKE[s.i]===k,mul:s.p/34*tk*(s.k||1)*(1+.08*min(19,s.lv-1)),cd:clamp(s.cd*1.8,.55,6)};if(!SL[k].b)SK[k]={n:s.n,cd:SL[k].cd}})
let gObj=[],gOrb=[],gZone=[],gPet=[]
const gGeo={s:new T.IcosahedronGeometry(1,1),c:new T.CircleGeometry(1,40),r:new T.RingGeometry(.86,1,48),p:new T.PlaneGeometry(1,1)}
const gMesh=(geo,c,k,o=1,ord=5)=>{let m=new T.Mesh(gGeo[geo],GLOW(c,k,o));m.userData.own=false;m.renderOrder=ord;scene.add(m);return m}
const gTint=(geo,c,o=.6,ord=4)=>{let m=new T.Mesh(gGeo[geo],TINT(c,o));m.userData.own=false;m.renderOrder=ord;scene.add(m);return m}
const dk=c=>'#'+new T.Color(c).offsetHSL(0,.12,-.2).getHexString()
function gClear(){for(const o of gObj)o.ms.forEach(kill);for(const o of gOrb)o.ms.forEach(kill);for(const z of gZone)z.ms.forEach(kill);for(const p of gPet)p.ms.forEach(kill);gObj=[];gOrb=[];gZone=[];gPet=[]}
function gHit(m,mul,s,o={}){if(s.fake)return false;let c=o.cast;if(c){let n=(c.get(m)||0)+1;c.set(m,n);if(n>2)mul*=m.boss?.22:.45}return hurtMob(m,DEF.atk*mul,{one:1,el:s.d.el,k:o.k??120,x:o.x,z:o.z,nc:o.nc})}
const inRange=(m,y)=>m.hp>0&&abs(m.y-y)<75
// 地面上的一點：朝面向 d 距離，走不過去就停在路上
const fwd=(d,h=P.h)=>reach(P.x,P.z,P.x+sin(h)*d,P.z+cos(h)*d)
function startG(k,s,byMouse){let d=s.d,c=1-.12*BL0('cd'),A={k:'G',s,t0:clock,len:.36,at:.12,free:clock+.26}
 if(clock<P.cd[k])return;P.cd[k]=clock+s.cd*c
 P.h=aim(d.t==='proj'||d.t==='beam'||d.t==='chain'?720:d.t==='dash'?520:460,byMouse)
 if(d.t==='dash'){A.len=.3;A.at=.02;A.free=clock+.22}
 P.act=A;sfx(d.t==='dash'?'dash':'swing')}
function castG(s){const d=s.d,c=s.col,m0=s.mul,more=BL0('multi'),y0=P.y,cast=new Map
 lit(P.x,P.z,c,700,.3)
 if(d.t==='proj'){let n=(d.n||1)+(more?(d.ring?4:d.n>1?more*2:more):0),a0=P.h
  for(let i=0;i<n;i++){let a=d.ring?i*TAU/n:a0+(i-(n-1)/2)*(d.sp||.12)*1.15,go=()=>gShot({x:P.x+sin(a)*34,z:P.z+cos(a)*34,y:y0,a,v:(d.v||820)*.95,life:(d.life||1.15)*.95,pierce:d.pierce||0,boom:d.boom||0,home:d.home,ret:d.ret,sz:(d.sz||1),c,mul:m0,s,cast});d.seq?setT(i*.09,go):go()}}
 else if(d.t==='nova'){for(let w=0;w<(d.w||1);w++)setT(w*.2,()=>{let r=d.r*(1+w*.22);fxRing(P.x,P.z,r,c,.4);gRing(P.x,P.z,r,c);puff(P.x,40,P.z,c,18,r*1.6);for(const m of [...mobs])if(inRange(m,P.y)&&hypot(m.x-P.x,m.z-P.z)<r+m.r*.6){gHit(m,m0*(w?.75:1),s,{k:d.kb?520:220});}shake=max(shake,5+r/80);sfx('boom')})}
 else if(d.t==='rain'){let n=(d.n||1)+more*max(1,round((d.n||1)*.3)),seen=new Set,[cx,cz]=fwd(d.target?0:300)
  for(let i=0;i<n;i++){let m=null;if(d.target){m=mobs.filter(q=>inRange(q,P.y)&&!seen.has(q)&&hypot(q.x-P.x,q.z-P.z)<720).sort((a,b)=>hypot(a.x-P.x,a.z-P.z)-hypot(b.x-P.x,b.z-P.z))[0];if(m)seen.add(m)}
   let a=rnd()*TAU,q=Math.sqrt(rnd())*(d.spread||260)*.9,tx=m?m.x:cx+cos(a)*q,tz=m?m.z:cz+sin(a)*q;setT(i*(d.fast?.035:.09),()=>gDrop(tx,tz,d.r,c,m0,s,d.fast?.3:.42,d.big||0,cast))}}
 else if(d.t==='orbit'){for(const o of gOrb.filter(o=>o.s===s))o.end=0;let n=(d.n||3)+more*2;for(let i=0;i<n;i++){let ms=[gMesh('s',c,1.3),gMesh('s','#ffffff',1.8)];ms[0].scale.setScalar(16);ms[1].scale.setScalar(7);gOrb.push({ms,a:i*TAU/n,rad:d.rad||110,end:clock+(d.dur||5),hit:new Map,s,mul:m0})}sfx('dash')}
 else if(d.t==='dash'){let L=d.dist*1.1,[tx,tz]=reach(P.x,P.z,P.x+sin(P.h)*L,P.z+cos(P.h)*L),x0=P.x,z0=P.z,sk=streak(x0,z0,c);P.x=tx;P.z=tz;P.warp=1;P.inv=max(P.inv,clock+.4);sk.f=1;setT(.12,()=>{sk.live=0})
  let hits=d.hits||1,L2=hypot(tx-x0,tz-z0)||1,ux=(tx-x0)/L2,uz=(tz-z0)/L2,list=mobs.filter(m=>{if(!inRange(m,y0))return false;let u=(m.x-x0)*ux+(m.z-z0)*uz,v=abs(-(m.x-x0)*uz+(m.z-z0)*ux);return u>-40&&u<L2+40&&v<70+m.r})
  for(let h=0;h<hits;h++)setT(.06+h*.09,()=>{for(const m of list)if(m.hp>0){gHit(m,m0,s,{k:90,x:x0,z:z0});impact(m.x,52,m.z,c,70)}if(h===hits-1){slash(tx,tz,dirA(ux,uz),150,c,.24,1.6);stopT=max(stopT,.04)}})
  for(const q of [-30,0,30])bolt(x0-uz*q,z0+ux*q,tx-uz*q,tz+ux*q,q?c:'#ffffff',.4,q?8:5,y0+44);shake=max(shake,6)}
 else if(d.t==='chain'){let n=(d.n||5)+more*3,seen=new Set,fx0=P.x,fz0=P.z,cur=nearest(720,P.h,1.4)||nearest(720,P.h);if(!cur)bolt(P.x,P.z,P.x+sin(P.h)*420,P.z+cos(P.h)*420,c,.35,9,P.y+50)
  while(cur&&n-->0){seen.add(cur);bolt(fx0,fz0,cur.x,cur.z,c,.38,10,gy(fx0,fz0)+50);gHit(cur,m0,s,{k:60,nc:1});impact(cur.x,52,cur.z,c,62);fx0=cur.x;fz0=cur.z;let nx=null,nd=420;for(const q of mobs)if(inRange(q,gy(fx0,fz0))&&!seen.has(q)){let e=hypot(q.x-fx0,q.z-fz0);if(e<nd){nd=e;nx=q}}cur=nx}sfx('crit')}
 else if(d.t==='summon'){for(const p of gPet.filter(p=>p.s===s))p.end=0;let n=(d.n||1)+more;for(let i=0;i<n;i++){let g=new T.Group,col=d.dark?'#4a3a6a':c;Cat.ball(g,col,0,0,0,15,14,15,0);Cat.ball(g,col,0,18,4,12,11,11,0);for(const q of [-1,1])Cat.add(g,new T.ConeGeometry(5,10,4),col,q*7,30,4,0);Cat.ball(g,'#ffffff',-4,20,14,2.4,2.4,2,0);Cat.ball(g,'#ffffff',4,20,14,2.4,2.4,2,0);Cat.bake(g);solid(g);scene.add(g);let h=gMesh('s',c,1,.55);h.scale.setScalar(26)
   gPet.push({ms:[g,h],g,h,i,n,end:clock+(d.dur||8)*1.1,next:clock+.3+i*.15,rate:(d.rate||.5)*1.1,s,mul:m0*.7,boom:d.boom||0,x:P.x,z:P.z})}if(gPet.length>8)for(const p of gPet.slice(0,gPet.length-8))p.end=0;sfx('heal')}
 else if(d.t==='field'){let [x,z]=d.self?[P.x,P.z]:fwd((d.fwd||220)*1.1),r=d.r*1.05,ms=[gTint('c',dk(c),.32,2),gMesh('c',c,.45,.5,3),gMesh('r',c,1.2,.95,3)];for(const m of ms){m.rotation.x=-PI/2;m.position.set(x,gy(x,z)+2.5,z);m.scale.setScalar(r)}
  gZone.push({ms,x,z,r,end:clock+(d.dur||3),next:clock,tick:d.tick||.4,pull:d.pull,s,mul:m0*.55,c});if(gZone.length>6)gZone[0].end=0;sfx('door')}
 else if(d.t==='beam'){let L=d.len*.9,w=(d.h||70)*1.15,[tx,tz]=[P.x+sin(P.h)*L,P.z+cos(P.h)*L],ux=sin(P.h),uz=cos(P.h)
  for(const m of [...mobs])if(inRange(m,y0)){let u=(m.x-P.x)*ux+(m.z-P.z)*uz,v=abs(-(m.x-P.x)*uz+(m.z-P.z)*ux);if(u>-30&&u<L+30&&v<w/2+m.r)gHit(m,m0,s,{k:200})}
  let a=dirA(ux,uz);for(const [ww,cc,k,o,tn] of [[w*1.25,dk(c),0,.5,1],[w,c,.6,.8],[w*.38,'#ffffff',1.6,1]]){let m=tn?gTint('p',cc,o,3):gMesh('p',cc,k,o,4);m.rotation.set(-PI/2,0,a);m.position.set(P.x+ux*L/2,y0+40,P.z+uz*L/2);m.scale.set(L,ww,1);fx.push({m,t:clock,life:.32,o,raw:1,upd(u){m.scale.y=ww*(1-u*.7)}})}
  for(let i=0;i<14;i++){let q=rnd()*L;spark(P.x+ux*q,46,P.z+uz*q,c,(rnd()-.5)*200,(rnd()-.5)*200)}shake=max(shake,8);punch=max(punch,.4);sfx('boom')}}
function gRing(x,z,r,c){let m=gTint('r',dk(c),.7,3);m.rotation.x=-PI/2;m.position.set(x,gy(x,z)+3,z);fx.push({m,t:clock,life:.38,o:.7,raw:1,upd(u){m.scale.setScalar(r*(.4+.6*(1-(1-u)**2)))}})}
function gShot(o){let ms=[gTint('s',dk(o.c),.85,4),gMesh('s',o.c,1.1,.95,5),gMesh('s','#ffffff',1.6,1,6)],r=13*o.sz;ms[0].scale.setScalar(r*1.15);ms[1].scale.setScalar(r);ms[2].scale.setScalar(r*.45);gObj.push({...o,ms,r:r*1.7,t:clock,seen:new Set,gh:gy(o.x,o.z),vx:sin(o.a)*o.v,vz:cos(o.a)*o.v})}
function gDrop(x,z,r,c,mul,s,dur,big,cast){let ms=[gMesh('s',c,1.3,1,6),gTint('c',dk(c),.35,2),gMesh('r',c,1,.9,3)],h=gy(x,z);ms[0].scale.setScalar(big?26:14);for(const m of ms.slice(1)){m.rotation.x=-PI/2;m.position.set(x,h+2.5,z);m.scale.setScalar(r*1.1)}gObj.push({drop:1,ms,x,z,h,r,c,mul,s,t:clock,dur,big,x0:x-sin(P.h)*120,z0:z-cos(P.h)*120,cast})}
function gTick(dt){
 // 投射物與落下物
 for(const o of gObj){let a=clock-o.t
  if(o.drop){let u=a/o.dur;o.ms[0].position.set(o.x0+(o.x-o.x0)*u,o.h+700*(1-u),o.z0+(o.z-o.z0)*u);o.ms[2].scale.setScalar(o.r*1.1*(1-u*.3));if(u>=1){o.end=1;fxRing(o.x,o.z,o.r,o.c,.35);puff(o.x,10,o.z,o.c,o.big?24:8,o.big?420:220);for(const m of [...mobs])if(inRange(m,o.h)&&hypot(m.x-o.x,m.z-o.z)<o.r+m.r*.6)gHit(m,o.mul,o.s,{x:o.x,z:o.z,k:o.big?300:150,cast:o.cast});if(o.big){shake=max(shake,6+o.big*4);sfx('boom')}else sfx('thud')}continue}
  if(o.home){let T0=null,bd=520;for(const m of mobs)if(inRange(m,o.gh)&&!o.seen.has(m)){let e=hypot(m.x-o.x,m.z-o.z);if(e<bd){bd=e;T0=m}}if(T0){let w=atan2(T0.x-o.x,T0.z-o.z);o.a+=angd(w,o.a)*min(1,dt*6);o.vx=sin(o.a)*o.v;o.vz=cos(o.a)*o.v}}
  if(o.ret&&a>o.life*.5){let w=atan2(P.x-o.x,P.z-o.z);o.vx=sin(w)*o.v;o.vz=cos(w)*o.v;if(a>o.life*.55&&!o.back){o.back=1;o.seen.clear()}if(hypot(P.x-o.x,P.z-o.z)<40)o.end=1}
  o.x+=o.vx*dt;o.z+=o.vz*dt;let h=hAt(o.x,o.z);if(!(h===h)||h-o.gh>40)o.end=1;else if(abs(h-o.gh)<30)o.gh=h
  for(const b of blocks)if(hypot(o.x-b.x,o.z-b.z)<b.r*.8)o.end=1
  for(const m of [...mobs])if(!o.end&&inRange(m,o.gh)&&!o.seen.has(m)&&hypot(m.x-o.x,m.z-o.z)<m.r+o.r){o.seen.add(m);gHit(m,o.mul,o.s,{x:o.x-o.vx,z:o.z-o.vz,k:120,cast:o.cast});if(o.boom){o.end=1}else if(o.pierce--<=0&&!o.ret)o.end=1}
  if(a>o.life)o.end=1
  if(o.end&&o.boom){fxRing(o.x,o.z,o.boom,o.c,.38);gRing(o.x,o.z,o.boom,o.c);puff(o.x,30,o.z,o.c,22,o.boom*2);for(const m of [...mobs])if(inRange(m,o.gh)&&hypot(m.x-o.x,m.z-o.z)<o.boom+m.r*.5)gHit(m,o.mul*.8,o.s,{x:o.x,z:o.z,k:260,cast:o.cast});shake=max(shake,6);sfx('boom')}
  for(const m of o.ms)m.position.set(o.x,o.gh+46,o.z);if(rnd()<.6)parts.push({x:o.x,y:46,z:o.z,b:o.gh,vx:-o.vx*.08+(rnd()-.5)*40,vz:-o.vz*.08+(rnd()-.5)*40,vy:20,t:clock,life:.3,s:3+rnd()*3,c:o.c,g:1.6,air:1})}
 gObj=gObj.filter(o=>{if(!o.end)return true;o.ms.forEach(kill);return false})
 // 環繞
 for(const o of gOrb){o.a+=dt*3.2;let x=P.x+sin(o.a)*o.rad,z=P.z+cos(o.a)*o.rad;o.ms.forEach(m=>m.position.set(x,P.y+46,z));if(rnd()<.35)parts.push({x,y:46,z,b:P.y,vx:0,vz:0,vy:10,t:clock,life:.25,s:4,c:o.s.col,g:1.6,air:1})
  for(const m of [...mobs])if(inRange(m,P.y)&&hypot(m.x-x,m.z-z)<m.r+26&&clock>(o.hit.get(m)||0)){o.hit.set(m,clock+.45);gHit(m,o.mul*.6,o.s,{x:P.x,z:P.z,k:160})}}
 gOrb=gOrb.filter(o=>{if(clock<o.end&&!P.dead)return true;o.ms.forEach(kill);return false})
 // 地面區域
 for(const z of gZone){let left=z.end-clock;z.ms[2].scale.setScalar(z.r*(1+.03*sin(clock*8)));z.ms[1].material.opacity=.4*min(1,left*2);if(rnd()<.5)puff(z.x+(rnd()-.5)*z.r*1.4,10,z.z+(rnd()-.5)*z.r*1.4,z.c,1,80)
  if(clock>=z.next){z.next=clock+z.tick;for(const m of [...mobs])if(inRange(m,gy(z.x,z.z))&&hypot(m.x-z.x,m.z-z.z)<z.r+m.r*.4){gHit(m,z.mul,z.s,{k:0,nc:1});if(z.pull&&!m.boss){let dx=z.x-m.x,dz=z.z-m.z,d=hypot(dx,dz)||1;m.kx+=dx/d*240;m.kz+=dz/d*240}}}}
 gZone=gZone.filter(z=>{if(clock<z.end)return true;z.ms.forEach(kill);return false})
 // 召喚物：跟在身邊，自動朝怪射
 for(const p of gPet){let a=P.h+PI+(p.i-(p.n-1)/2)*.9,tx=P.x+sin(a)*90,tz=P.z+cos(a)*90;p.x+=(tx-p.x)*min(1,dt*5);p.z+=(tz-p.z)*min(1,dt*5);let y=P.y+70+sin(clock*4+p.i)*8;p.g.position.set(p.x,y,p.z);p.h.position.set(p.x,y+8,p.z)
  if(clock>=p.next){let T0=null,bd=620;for(const m of mobs)if(inRange(m,P.y)){let e=hypot(m.x-p.x,m.z-p.z);if(e<bd){bd=e;T0=m}}if(T0){p.next=clock+p.rate;let a2=atan2(T0.x-p.x,T0.z-p.z);p.g.rotation.y=a2;gShot({x:p.x,z:p.z,y:P.y,a:a2,v:900,life:.9,pierce:0,boom:p.boom,sz:.75,c:p.s.col,mul:p.mul,s:p.s})}else p.next=clock+.2}}
 gPet=gPet.filter(p=>{if(clock<p.end&&!P.dead)return true;puff(p.x,70,p.z,p.s.col,10,160);p.ms.forEach(kill);return false})}
// 遠程普攻：弓、弩射箭，槍開槍，法杖、靈珠丟魔法彈
function shootZ(i,byMouse){let wk=SHOOT,a=P.h,c=LINK.col||'#ffd27a',n=i===3?3:1,mul=[.95,1.05,.9,.62][i],v=wk==='gun'?1350:wk==='bow'||wk==='xbow'?1150:820
 for(let q=0;q<n;q++)gShot({x:P.x+sin(a)*36,z:P.z+cos(a)*36,y:P.y,a:a+(q-(n-1)/2)*.16,v,life:.62,pierce:i===3?1:0,sz:wk==='gun'?.6:wk==='bow'||wk==='xbow'?.7:1,c,mul,s:{col:c,d:{}}})
 if(wk==='gun'){impact(P.x+sin(a)*60,50,P.z+cos(a)*60,'#ffd27a',46);sfx('crit')}else sfx('swing')}
// 屬性效果：火、毒持續傷害；冰凍住；雷小連鎖；聖光回血；暗影吸血
function elHit(m,el,n){if(el==='fire')m.dot={dps:n*.35,until:clock+3,next:clock+.5,c:'#ff8a3d'};else if(el==='poison')m.dot={dps:n*.5,until:clock+4,next:clock+.5,c:'#b7ff6a'};else if(el==='ice'){if(!m.frz||m.frz<clock)puff(m.x,50,m.z,'#bff4ff',6,120);m.frz=clock+(m.boss?.35:1.1)}
 else if(el==='shock'){if(rnd()<.2){let q=mobs.find(o=>o!==m&&o.hp>0&&hypot(o.x-m.x,o.z-m.z)<260);if(q){bolt(m.x,m.z,q.x,q.z,'#ffe04a',.25,7,gy(m.x,m.z)+50);hurtMob(q,n*.4,{one:1,nc:1,k:40})}}}else if(el==='holy')P.hp=min(DEF.hp,P.hp+max(1,n*.012));else if(el==='dark')P.hp=min(DEF.hp,P.hp+n*.008)}
function dots(){for(const m of mobs)if(m.dot&&m.hp>0){if(clock>m.dot.until)m.dot=null;else if(clock>=m.dot.next){m.dot.next+=.5;let c=m.dot.c;hurtMob(m,m.dot.dps*.5,{one:1,k:0,nc:1});puff(m.x,40,m.z,c,3,80)}}}

// ---------- 組隊遠征：連線同步 ----------
// 主機（隊長）算怪物、巢穴、首領；其他人收主機每秒 10 次的狀態，打怪的傷害送給主機結算。
// 每個人的遠征等級、祝福、遺物各自算；附近有怪倒下，大家都拿經驗。紅圈預警各自判定自己有沒有被打到。
// 訊息經過主城的連線（parent.exNet）轉給伺服器。
// 主城模式也用同一套顯示別人：只收送位置，沒有怪物
const NET=(()=>{let p=LINK&&(LINK.party||(CF.mode==='town'?{me:'',host:'-',n:1}:null));if(!p)return null;return {town:CF.mode==='town',me:p.me,isHost:p.host===p.me,n:Math.max(1,Math.min(4,p.n|0)),peers:{},nid:0,wq:[],snapT:0,stT:0,oT:-99,gone:{},mk:0,over:0,down:0}})()
window.NET_=NET;window.NET_cast=s=>castG(s)
const netSend=o=>{try{let N=NET&&NET.town?parent.hubNet:parent.exNet;N&&N.send(o)}catch{}}
const netNow=()=>Date.now()
const netAlive=()=>NET?Object.values(NET.peers).filter(q=>q.s&&!q.s.dead&&netNow()-q.rt<4000):[]
if(NET){
 // 主機：怪物追最近的玩家；打到隊友就把傷害送給那位隊友
 {const _ai=mobAI;mobAI=function(m,dt){let best=P.dead?null:P,bd=best?hypot(P.x-m.x,P.z-m.z):1e9;for(const q of netAlive()){let d=hypot(q.g.x-m.x,q.g.z-m.z);if(d<bd){bd=d;best=q.g}}
  if(!best||best===P)return _ai(m,dt);let s=P;P=best;try{return _ai(m,dt)}finally{P=s}}}
 {const _hm=hurtMe;hurtMe=function(n,x,z){if(P.ghost){netSend({t:'ev',k:'hurt',to:P.id,n:round(n),x:round(x),z:round(z)});return true}return _hm(n,x,z)};NET.hurt=_hm}
 // 主機：怪物編號、人多怪物血多
 {const _sp=spawn;spawn=function(t,x,z,o={}){let m=_sp(t,x,z,o);if(NET.isHost&&!NET.mk){m.nid=++NET.nid;if(!m.boss){m.hp=round(m.hp*(1+.3*(NET.n-1)));m.max=m.hp}}return m}}
 // 隊員：巢穴、島主、事件都交給主機
 {const _n=nests;nests=function(){if(!NET.isHost)return;_n();for(const q of netAlive()){let s=P;P=q.g;try{_n()}finally{P=s}}}}
 {const _g=guards;guards=function(){if(!NET.isHost)return;_g();for(const q of netAlive()){let s=P;P=q.g;try{_g()}finally{P=s}}}}
 {const _e=events;events=function(dt){if(NET.isHost)_e(dt)}}
 {const _nr=near;near=function(){let n=_nr();return n&&n.k==='boss'&&!NET.isHost?null:n}}
 // 預警、怪物子彈：主機做出來時也送給隊員
 {const _w=warn;warn=function(o){let r=_w(o);if(NET.isHost&&!o.net){let s={};for(const k in o){let v=o[k];if(typeof v==='number'||typeof v==='string'||typeof v==='boolean')s[k]=v}s.hit=(o.hit??clock)-clock;delete s.t0;if(o.own&&o.own.nid)s.own=o.own.nid;NET.wq.push(s)}return r}}
 {const _sh=shoot;shoot=function(x,z,h,v,dmg){_sh(x,z,h,v,dmg);if(NET.isHost)netSend({t:'ev',k:'shot',x:round(x),z:round(z),h:+h.toFixed(3),v:round(v),d:round(dmg)})};NET.shoot=_sh}
 // 隊員打怪：自己先扣（畫面馬上有反應），把傷害送給主機；倒下由主機決定
 {const _hm=hurtMob;hurtMob=function(m,n,o={}){if(NET.isHost||m.nid==null)return _hm(m,n,o);let h0=m.hp;if(h0<=0)return false;let r=_hm(m,n,o),dd=round(h0-m.hp);if(dd>0)netSend({t:'dmg',i:m.nid,n:dd});return r}}
 {const _d=died;died=function(m,o){if(!NET.isHost&&m.nid!=null){burst(m);NET.gone[m.nid]=netNow();m.hp=0;return}
  let xp=(m.guard?16:m.elite?9:m.thief?12:1)*(m.xpk||1),r=_d(m,o);if(NET.isHost&&!m.boss)netSend({t:'ev',k:'kill',x:round(m.x),z:round(m.z),xp,g:m.guard||0,e:m.elite?1:0,nm:m.name||''});return r}}
 {const _bd=bossDown;bossDown=function(m){if(NET.isHost&&!NET.over){NET.over=1;netSend({t:'ev',k:'win',time:round(clock-run.t0)})}return _bd(m)}}
 {const _tb=toBoss;toBoss=function(e){if(room&&room.type!=='boss'&&NET.isHost)netSend({t:'ev',k:'boss',e:e?1:0});return _tb(e)}}
 // 放技能：告訴隊友（只給畫面看，不算傷害）
 {const _c=castG;castG=function(s){let r=_c(s);if(!s.fake){let o={};for(const k of ['i','n','col','p','cd','d','lv','k','mul','tier'])if(s[k]!==undefined)o[k]=s[k];netSend({t:'fx',x:round(P.x),z:round(P.z),y:round(P.y),h:+P.h.toFixed(3),s:o})}return r}}
 // 自己倒下：等隊友；全隊都倒下才算失敗
 {const _f=finish;finish=function(win){if(!win&&!NET.over&&P.dead){if(!NET.down){NET.down=1;say('你倒下了！等隊友打完…',3,'#ffb0b0')}return}return _f(win)};NET.fin=_f}
}
// 收訊息（主城轉過來）
window.netOn=d=>{if(!NET)return
 if(d.t==='st'){let q=NET.peers[d.from]||(NET.peers[d.from]={id:d.from,x:d.x,z:d.z,y:d.y||0,h:d.h||0,g:{ghost:1,id:d.from,vx:0,vz:0,vy:0,inv:0,dash:0,act:null,stride:0},model:null});q.s=d;q.rt=netNow();if(abs(q.x-d.x)>600||abs(q.z-d.z)>600){q.x=d.x;q.z=d.z}
  Object.assign(q.g,{x:d.x,z:d.z,y:d.y||0,h:d.h||0,dead:!!d.dead,hp:d.hp});if(d.o&&!q.model){try{q.model=Cat.build(d.o);q.model.ph=0;solid(q.model.root);scene.add(q.model.root)}catch(e){q.model=null}}}
 else if(d.t==='fx'){let q=NET.peers[d.from],t=d.s&&d.s.d&&d.s.d.t;if(!q||!['proj','nova','rain','chain','field','beam'].includes(t)||hypot(d.x-P.x,d.z-P.z)>1800)return;let g={...q.g,x:d.x,z:d.z,y:d.y,h:d.h,ghost:1},sp=P;P=g;try{castG({...d.s,fake:1})}catch(e){}finally{P=sp}}
 else if(d.t==='welcome'){NET.me=d.me;for(const q of Object.values(NET.peers))netDrop(q.id);for(const o of d.peers||[])netOn(o)}
 else if(d.t==='gone'){netDrop(d.id)}
 else if(d.t==='host'){NET.isHost=d.id===NET.me;if(NET.isHost){NET.nid=Math.max(NET.nid,...mobs.map(m=>m.nid||0));say('你接手主持遠征（原主機離開了）',2.4,'#bfe8ff')}}
 else if(d.t==='dmg'){if(!NET.isHost)return;let m=mobs.find(o=>o.nid===d.i);if(!m||m.hp<=0)return;let n=clamp(+d.n||0,0,1e9);if(!n)return;m.hp-=n;m.hit=clock;m.awake=1;if(m.hp<=0)died(m,{})}
 else if(d.t==='snap'){if(!NET.isHost)netApply(d)}
 else if(d.t==='ev'){let k=d.k
  if(k==='hurt')NET.hurt(d.n,d.x,d.z)
  else if(k==='shot')NET.shoot(d.x,d.z,d.h,d.v,d.d)
  else if(k==='kill'){run.kills++;if(hypot(d.x-P.x,d.z-P.z)<1600&&!P.dead)gainXp(d.xp);if(d.e){run.elites++;shards(6,d.x,d.z,1);run.q.push('relic')}
   if(d.g&&!run.seal.includes(d.g)){run.seal.push(d.g);say('隊友打倒'+d.nm+'！得到星印',3,'#ffe27a');sfx('win');run.q.push('relic')}}
  else if(k==='boss'){if(room.type!=='boss')toBoss(!!d.e)}
  else if(k==='win'){NET.over=1;run.time=d.time;bossDown(boss||{x:P.x,z:P.z})}
  else if(k==='lose'){NET.over=1;NET.fin(false)}
  else if(k==='evok'){run.events++;run.q.push('relic')}}}
// 隊員：套用主機狀態
function netApply(d){let seen=new Set
 for(const [i,t,x,z,h,hp,max,f,nm,aff,gd,sc] of d.m){seen.add(i);let m=mobs.find(o=>o.nid===i)
  if(!m){if(NET.gone[i]||!MK[t])continue;NET.mk=1;try{m=spawn(t,x,z,{awake:1,boss:f&1?1:0,elite:f&2?1:0,thief:f&4?1:undefined,guard:gd||undefined,name:nm||undefined,aff:aff||undefined,s:sc/100})}finally{NET.mk=0}m.nid=i;m.born=-9;if(f&1){boss=m;$('bname').textContent=nm}}
  m.nx=x;m.nz=z;m.nh=h/100;m.hp=min(m.hp,hp);if(hp>m.hp+1)m.hp=hp;m.max=max}
 for(const m of mobs)if(m.nid!=null&&m.hp>0&&!seen.has(m.nid)){burst(m);m.hp=0}
 for(const w of d.w||[]){let own=w.own?mobs.find(o=>o.nid===w.own):null;warn({...w,hit:clock+w.hit,own,net:1})}
 netEvent(d.e)
 if(room.type==='field'){if(d.rt==='boss')toBoss(false);else if(d.tl!=null)run.end=clock+d.tl}
 let now=netNow();for(const k in NET.gone)if(now-NET.gone[k]>5000)delete NET.gone[k]}
// 隊員畫面上的怪：往主機的位置平滑移動
function netMob(m,dt){if(m.nx==null)return;let k=min(1,dt*10),ox=m.x,oz=m.z;m.x+=(m.nx-m.x)*k;m.z+=(m.nz-m.z)*k;m.h+=angd(m.nh,m.h)*k;m.y+=(gy(m.x,m.z)-m.y)*min(1,dt*16);if(hypot(m.x-ox,m.z-oz)>dt*20)m.mv=clock}
// 每幀：送自己的狀態；主機送世界狀態；檢查是不是全隊倒下
function netTick(){if(!NET||!run)return;let now=netNow()
 if(now-NET.stT>80){NET.stT=now;let A=P.act,o={t:'st',x:round(P.x),z:round(P.z),y:round(P.y),h:+P.h.toFixed(2),hp:round(P.hp),mh:DEF.hp,dead:P.dead?1:0,da:P.dash>0?1:0,lv:NET.town?LINK.level:run.lv,nm:LINK.name,a:A?[A.k,A.i|0,A.n|0,+(clock-A.t0).toFixed(2),+(A.len||.3).toFixed(2)]:0};if(now-NET.oT>3000){NET.oT=now;o.o=LINK.opt}netSend(o)}
 if(NET.isHost&&run.events>(NET.ev|0)){NET.ev=run.events;netSend({t:'ev',k:'evok'})}
 if(NET.isHost&&now-NET.snapT>100){NET.snapT=now
  netSend({t:'snap',m:mobs.filter(m=>m.hp>0&&m.nid).map(m=>[m.nid,m.type,round(m.x),round(m.z),round(m.h*100),round(m.hp),round(m.max),(m.boss?1:0)|(m.elite?2:0)|(m.thief?4:0),m.elite||m.boss||m.thief?m.name||'':0,m.elite?m.aff||0:0,m.guard||0,round((m.s||1)*100)]),w:NET.wq.splice(0),tl:room.type==='field'?round(left()):null,rt:room.type,e:run.ev&&room.type==='field'?{k:run.ev.k,x:round(run.ev.x),z:round(run.ev.z),r:run.ev.r||0,n:+(run.ev.n||0).toFixed(1),need:run.ev.need||0,end:round(run.ev.end-clock),c:run.ev.c,label:run.ev.label}:0})
  if(!NET.over&&P.dead&&!netAlive().length&&Object.values(NET.peers).every(q=>!q.s||q.s.dead||now-q.rt>8000)){NET.over=1;netSend({t:'ev',k:'lose'});NET.fin(false)}}}
// 畫隊友
function netView(t){if(!NET)return;let now=netNow()
 for(const q of Object.values(NET.peers)){if(!q.model)continue;let on=now-q.rt<6000;q.model.root.visible=on;if(!on)continue
  let s=q.s,k=.25;q.x+=(s.x-q.x)*k;q.z+=(s.z-q.z)*k;q.y+=(s.y-q.y)*k;q.h+=angd(s.h,q.h)*k
  let mv=hypot(s.x-q.x,s.z-q.z),g=q.g;g.vx=mv>3?DEF.speed:0;g.vz=0;g.stride=(g.stride||0)+mv*.05;g.dead=!!s.dead;g.dash=s.da?.13:0;g.act=s.a?{k:s.a[0],i:s.a[1],n:s.a[2],t0:clock-s.a[3],len:s.a[4],at:0}:null
  let sp=P,sh=hero,pose;P=g;hero=q.model;try{pose=heroPose(t)}catch{pose=null}finally{P=sp;hero=sh}
  if(pose)poseCat(q.model,pose,1,q.x,q.y,1.28,q.z);q.model.yaw.rotation.y=q.h}}
function netLabels(U){if(!NET)return;let now=netNow()
 for(const q of Object.values(NET.peers)){if(!q.model||now-q.rt>6000)continue;let s=q.s,[x,y]=proj(q.x,q.y+200,q.z);label((s.nm||'隊友')+'　Lv.'+(s.lv||1),x,y,15*U+1,s.dead?'#c8c8c8':'#bfe8ff','#1a3a5a',5)
  if(!s.dead){let w=60*U,h=6*U+1;g2.fillStyle='#3a2430';g2.fillRect(x-w/2-2,y+12*U-2,w+4,h+4);g2.fillStyle='#5ad06a';g2.fillRect(x-w/2,y+12*U,w*clamp(s.hp/(s.mh||1)),h)}}}
// 隊員：照主機的事件畫光圈、顯示寶箱兔／精英怪的提示
function netEvent(e){let c=run.ev
 if(!e||room.type!=='field'){if(c&&c.net)endEvent();return}
 if(!c||!c.net||c.k!==e.k||abs(c.x0-e.x)>5&&e.k==='ring'){if(c)endEvent();c=run.ev={k:e.k,x:e.x,z:e.z,x0:e.x,r:e.r,n:0,need:e.need,end:clock+e.end,label:e.label,c:e.c,net:1,m:null};if(e.k==='ring')c.m=[flat(new T.RingGeometry(e.r-12,e.r,64),'#ffd21a',.95,e.x,e.z),flat(new T.CircleGeometry(e.r,48),'#ffd84a',.25,e.x,e.z),flat(new T.CircleGeometry(e.r,48),'#fff0a0',.45,e.x,e.z)];say(e.label+'出現了！',2.4,'#ffe27a')}
 c.x=e.x;c.z=e.z;c.n=e.n;c.end=clock+e.end;if(c.m&&c.m[2])c.m[2].scale.setScalar(max(.001,e.n/(e.need||1)))}
function netDrop(id){let q=NET&&NET.peers[id];if(!q)return;if(q.model){scene.remove(q.model.root)}delete NET.peers[id]}

// ---------- 主城模式（霓虹貓街）：NPC、互動、夜景、選單 ----------
const TOWN=CF.mode==='town'?(()=>{const ROLE={job:'轉職',shop:'商店',dg:'星落聖殿',rd:'房間副本',ex:'貓咪大遠征',talk:'聊天',rift:'時光貓洞',party:'組隊'}
 let L=LINK&&LINK.npcs||[{id:'a',name:'遠征隊長',role:'ex',look:{kind:'tabby',cloth:'#2a5a8a',scarf:'#ffb03a'}},{id:'b',name:'黑貓商人 萊',role:'shop',look:{kind:'black',cloth:'#5a2a6a'}},{id:'c',name:'橘貓師父 葛倫',role:'job',look:{kind:'orange',cloth:'#b8483a'}},{id:'d',name:'副本管理員',role:'rd',look:{kind:'gray'}},{id:'e',name:'村長 老鬍',role:'talk',look:{kind:'cream'}}]
 let S=WORLD.town.slots.slice(),npcs=[]
 for(const n of L){let s=n.role==='ex'?{x:0,z:-660,ry:0,c:'#4ae8ff',sx:0,sz:-820}:S.shift();if(!s)break;let m=null;try{m=Cat.build({npc:1,kind:'cream',weapon:'none',...(n.look||{})});m.ph=rnd()*9;solid(m.root);scene.add(m.root)}catch(e){m=null}
  npcs.push({n,x:s.x,z:s.z,ry:s.ry,c:s.c,m,sx:s.sx,sz:s.sz,face:s.ry});blocks.push({x:s.x,z:s.z,r:30})}
 return {ROLE,npcs}})():null
if(TOWN){window.TOWN_=TOWN
 {const _nr=near;near=function(){if(!run||P.dead)return null;let b=null,bd=150;for(const q of TOWN.npcs){let d=hypot(q.x-P.x,q.z-P.z);if(d<bd){bd=d;b=q}}return b?{k:'npc',q:b,t:b.n.name+'（'+(TOWN.ROLE[b.n.role]||'聊天')+'）'}:null}}
 {const _u=use;use=function(){let n=near();if(n&&n.k==='npc'){sfx('pop');try{parent.hubAct&&parent.hubAct(n.q.n.id)}catch(e){}return}return _u()}}
 // 選單按鈕（叫主城的面板）
 {let bar=document.createElement('div');bar.id='tmenu';bar.innerHTML=[['bag','背包'],['skills','技能'],['tree','天賦'],['job','職業'],['shop2','商城'],['party','組隊'],['set','設定']].map(([k,n])=>'<button data-h="'+k+'">'+n+'</button>').join('');document.body.append(bar)
  addEventListener('keydown',e=>{let k={KeyI:'bag',KeyK:'skills',KeyP:'tree',KeyJ:'job',KeyB:'shop2',Escape:'set'}[e.code];if(k&&!e.repeat){e.preventDefault();try{parent.hubOpen&&parent.hubOpen(k)}catch(err){}}},true)
  bar.onclick=e=>{let b=e.target.closest('button');if(!b)return;sfx('pop');try{parent.hubOpen&&parent.hubOpen(b.dataset.h)}catch(err){}}
  let st=document.createElement('style');st.textContent='body.town #room,body.town #xpb,body.town #lv,body.town #sh,body.town #bV,body.town #bQ,body.town #bE,body.town #bH,body.town #rel{display:none!important}#tmenu{display:none;position:fixed;right:calc(12px + var(--sr,0px));top:calc(64px + var(--st,0px));z-index:30;flex-direction:column;gap:6px}body.town #tmenu{display:flex}#tmenu button{font:900 15px "Zen Maru Gothic","PingFang TC","Microsoft JhengHei",sans-serif;color:#fff;background:#2a2040e0;border:2px solid #b07aff;border-radius:12px;padding:7px 14px;box-shadow:0 0 12px #b07aff88;cursor:pointer}#tmenu button:hover{background:#4a3070}';document.head.append(st);document.body.classList.add('town')}
}
function townView(t){if(!TOWN)return
 for(const q of TOWN.npcs){if(!q.m)continue;let d=hypot(P.x-q.x,P.z-q.z),want=d<320?atan2(P.x-q.x,P.z-q.z):q.face;q.ry+=angd(want,q.ry)*.12
  poseCat(q.m,pz({y:sin(t*2+q.m.ph)*1.5,tail:sin(t*1.7+q.m.ph)*.35,aR:d<220?-.4+sin(t*6)*.25:0}),1,q.x,0,1.25,q.z);q.m.yaw.rotation.y=q.ry}
 // 夜晚霓虹燈光
 hemi.color.set('#8a7ac8');hemi.groundColor.set('#2a2040');hemi.intensity=1.3;sun.color.set('#d8c4ff');sun.intensity=1.7;WORLD.sea.material.color.set('#1a1a46');if(!townView.bg){townView.bg=1;scene.background=new T.Color('#120c22')}}
function townLabels(U){if(!TOWN)return
 for(const q of TOWN.npcs){let d=hypot(P.x-q.x,P.z-q.z);if(d>1100)continue;let [x,y]=proj(q.x,175,q.z);label(q.n.name,x,y,(d<260?17:14)*U+1,'#fff','#2a1040',5);let [a,b]=proj(q.sx??q.x,q.n.role==='ex'?360:230,q.sz??q.z);label(TOWN.ROLE[q.n.role]||'',a,b,(q.n.role==='ex'?24:19)*U+1,q.c,'#1a0a2a',6)}
 if(TOWN.peers)for(const q of TOWN.peers){}}
if(TOWN){window.TOWN_=TOWN
 zoneAt=()=>'c';events=function(){};nests=function(){};guards=function(){}
 {const _r=newRun;newRun=function(){_r();P.x=0;P.z=430;P.h=PI;camX=P.x;camZ=P.z;say('歡迎來到霓虹貓街！走近 NPC 按 F 說話',3,'#ffd8ff')}}
 document.head.insertAdjacentHTML('beforeend','<style>body.town #quit,body.town #mini{display:none!important}</style>')
 // 主城不用按「開始」
 {let t=setInterval(()=>{let g=$('go');if(g&&g.textContent==='開始'&&!g.disabled){clearInterval(t);if(!/manual/.test(location.search))g.click()}},200)}
}
window.townSay=(t,d,c)=>{window.__say=t;say(t,d,c)}

// ---------- 首領：六種招式，都有地面預警 ----------
function bossAI(m,dt,dx,dz,d){let ph=m.hp<m.max*.5,K=ph?.82:1,A=m.act
 if(ph&&!m.ph2){m.ph2=1;say(CF.C.boss.n+'狂暴了！',2.4,'#ff9ac0');shake=16;for(const s of [-1,1])spawn('shroom',BOSSC[0]+s*300,BOSSC[1]-100,{awake:1});fxRing(m.x,m.z,320,'#c86aff',.5)}
 if(!A){let sp=m.speed*(ph?1.25:1);if(d>150){m.x+=dx/d*sp*dt;m.z+=dz/d*sp*dt;m.mv=clock}
  if(clock<m.next)return
  let L=['dash','stars','leap','ring','cross',...(d<220?['fan','fan']:[])].filter(k=>k!==m.last),k=pick(L);m.last=k
  let t=clock,a=dirA(dx,dz)
  if(k==='dash'){let n=ph?3:2;A={k,end:t+.9*K+(n-1)*.62*K+.5,list:[]};for(let i=0;i<n;i++)setT(i*.62*K,()=>{if(m.hp<=0)return;let a=dirA(P.x-m.x,P.z-m.z),L=640,x0=m.x,z0=m.z,[tx,tz]=reach(x0,z0,x0+cos(a)*L,z0-sin(a)*L);m.h=atan2(cos(a),-sin(a));m.wind=clock;m.windE=clock+.55*K;warn({k:'rect',x:x0,z:z0,a,len:L,w:120,hit:clock+.55*K,dmg:m.dmg,own:m,then(){m.slide={t0:clock,x0,z0,tx,tz};shake=max(shake,7);slash(x0+(tx-x0)/2,z0+(tz-z0)/2,a,200,'#c86aff',.3)}})})}
  else if(k==='stars'){let n=ph?9:6;A={k,end:t+1.9*K};m.wind=t;m.windE=t+1.2*K;for(let i=0;i<n;i++)setT(i*.09,()=>{let far=i%3?1:0,r0=far*(120+rnd()*240),q=rnd()*TAU;warn({k:'circle',x:P.x+cos(q)*r0,z:P.z+sin(q)*r0,r:88,hit:clock+1.05*K,dmg:m.dmg*.8,col:'#b45aff',star:1})})}
  else if(k==='leap'){A={k,t0:t,hit:t+1.15*K,end:t+1.6*K,x0:m.x,z0:m.z,tx:P.x,tz:P.z};warn({k:'circle',x:P.x,z:P.z,r:ph?235:205,hit:A.hit,dmg:m.dmg*1.2,own:m,big:1})}
  else if(k==='ring'){A={k,end:t+1.9*K};m.wind=t;m.windE=t+1.25*K;warn({k:'ring',x:m.x,z:m.z,r0:165,r:620,hit:t+1.25*K,dmg:m.dmg*1.1,own:m,col:'#ff6a3a',big:1});say('靠近首領！圈內是安全的',1.4)}
  else if(k==='cross'){A={k,end:t+(ph?2.5:1.7)*K};m.wind=t;m.windE=t+1*K;const X=o=>{for(let i=0;i<4;i++)warn({k:'rect',x:m.x,z:m.z,a:o+i*PI/2,len:900,w:110,hit:clock+1*K,dmg:m.dmg,own:m})};X(a);if(ph)setT(.85*K,()=>{if(m.hp>0)X(a+PI/4)})}
  else{A={k,end:t+1.2*K};m.wind=t;m.windE=t+.65*K;warn({k:'fan',x:m.x,z:m.z,r:300,a,half:1.05,hit:t+.65*K,dmg:m.dmg,own:m,then(){slash(m.x,m.z,a,290,'#ff6a8a',.28)}})}
  m.act=A;return}
 if(A.k==='leap'){let u=clamp((clock-A.t0)/(A.hit-A.t0)),e=clamp((u-.25)/.75);m.x=A.x0+(A.tx-A.x0)*e;m.z=A.z0+(A.tz-A.z0)*e;m.hop=sin(e*PI)*330}
 if(clock>A.end){m.act=null;m.hop=0;m.next=clock+(ph?.7:1.15)}}
function bossDown(m){say('通關！',3);sfx('win');shake=22;stopT=.12;for(const o of warns)dropWarn(o);warns=[];for(const o of mobs)if(o!==m)o.hp=0;for(const s of shots)kill(s.m);shots=[];run.time=clock-run.t0;setTimeout(()=>finish(true),1800)}
// ---------- 計時器（跟著遊戲時間走，暫停時不會跑） ----------
let timers=[]
function setT(s,f){timers.push({t:clock+s,f,r:room})}
// ---------- 投射物 ----------
function shoot(x,z,h,v,dmg){let m=new T.Mesh(new T.SphereGeometry(13,12,8),new T.MeshBasicMaterial({color:HDR('#ffb02a',2.4)}));m.position.set(x,48+gy(x,z),z);m.castShadow=true;scene.add(m);shots.push({m,x,z,gh:gy(x,z),vx:sin(h)*v,vz:cos(h)*v,end:clock+3,dmg,foe:1,r:20})}
function moon(h,mul){let R=moonGeo(18,58,-1.35,2.7),m=new T.Mesh(R,GLOW(LINK&&LINK.col||'#ff4aa0',.8,.9));m.rotation.set(-PI/2,0,h-PI/2);m.position.set(P.x+sin(h)*40,46+P.y,P.z+cos(h)*40);m.renderOrder=4;let tn=new T.Mesh(moonGeo(16,61,-1.4,2.8),TINT(LINK&&LINK.col?'#'+new T.Color(LINK.col).offsetHSL(0,.1,-.2).getHexString():'#c81a78',.8));tn.position.z=-1;tn.renderOrder=3;m.add(tn)
 let c=new T.Mesh(moonGeo(42,56,-1.05,2.1),GLOW('#ffffff',1.8,.95));c.position.z=1;m.add(c);scene.add(m);shots.push({m,gh:P.y,x:m.position.x,z:m.position.z,vx:sin(h)*760,vz:cos(h)*760,end:clock+.72,mul,r:46,pierce:3,seen:new Set})}
// ---------- 特效 ----------
function slash(x,z,a,r,col,life=.2,half=1.15){let dk='#'+new T.Color(col).offsetHSL(0,.1,-.16).getHexString();for(const [r0,r1,o,L] of [[.3,1.02,.3,1.4],[.62,1,.85,1.1]]){let m=flat(moonGeo(r*r0,r*r1,a-half,half*2),dk,o,x,z,0,35);m.renderOrder=3;fx.push({m,t:clock,life:life*L,o,grow:.35})}for(const [r0,r1,c,k,o,L] of [[.7,.98,col,.9,.8,1.1],[.86,.95,'#ffffff',1.6,1,.8]]){let m=flat(moonGeo(r*r0,r*r1,a-half,half*2),c,o,x,z,0,36);m.material.dispose();m.material=GLOW(c,k,o);m.renderOrder=4;fx.push({m,t:clock,life:life*L,o,grow:.35})}
 lit(x+cos(a)*r*.6,z-sin(a)*r*.6,col,900,life+.12);for(let i=0;i<9;i++){let q=a-half+rnd()*half*2;spark(x+cos(q)*r*.9,40,z-sin(q)*r*.9,col,cos(q+1.4)*210,-sin(q+1.4)*210)}}
// 兩頭尖、中間厚的月牙
function moonGeo(r0,r1,a,w){const n=28,p=[],ix=[];for(let i=0;i<=n;i++){let u=i/n,q=a+w*u,k=Math.pow(sin(u*PI),.6),m=r1-(r1-r0)*k;p.push(cos(q)*m,sin(q)*m,0,cos(q)*r1,sin(q)*r1,0);if(i<n){let b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g}
function spark(x,y,z,c,vx,vz,n=1){for(let i=0;i<n;i++)parts.push({x,y,z,vx:vx+(rnd()-.5)*120,vz:vz+(rnd()-.5)*120,vy:30+rnd()*110,t:clock,life:.35+rnd()*.5,s:2+rnd()*2.6,c,g:3.2,air:1})}
// 閃電：每隔幾格重新扭一次，最後變細散掉
function bolt(x0,z0,x1,z1,c,life=.45,w=7,y=44+gy(x0,z0)){const n=max(5,round(hypot(x1-x0,z1-z0)/38)),pos=new Float32Array((n+1)*6),ix=[];for(let i=0;i<n;i++){let b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}
 let g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(ix);let m=new T.Mesh(g,GLOW(c,2.6));m.frustumCulled=false;m.renderOrder=5;scene.add(m);let L=hypot(x1-x0,z1-z0)||1,nx=-(z1-z0)/L,nz=(x1-x0)/L,f={m,t:clock,life,o:1,grow:0,last:-9}
 f.upd=u=>{if(clock-f.last<.045)return;f.last=clock;for(let i=0;i<=n;i++){let k=i/n,j=i&&i<n?(rnd()-.5)*(26+u*30):0,q=w*(1-u)*(.5+rnd()*.6),px=x0+(x1-x0)*k+nx*j,pz=z0+(z1-z0)*k+nz*j,py=y+(rnd()-.5)*14;pos.set([px+nx*q/2,py,pz+nz*q/2,px-nx*q/2,py,pz-nz*q/2],i*6)}g.attributes.position.needsUpdate=true};f.upd(0);fx.push(f)}
// 衝刺亮帶：跟著角色拉長，結束後收細
function streak(x0,z0,c){let mk=(c,k,w)=>{let m=new T.Mesh(new T.PlaneGeometry(1,1),GLOW(c,k,.9));m.rotation.set(-PI/2,0,0);m.renderOrder=4;scene.add(m);return {m,w}},A=[mk(c,.3,100),mk(c,1.1,46),mk('#ffffff',1.7,10)];A.push((()=>{let a=mk(c,1,72);a.m.material.dispose();a.m.material=TINT('#6a2ad0',.55);a.m.renderOrder=3;return a})());let _=0,f={x:x0,z:z0,x1:x0,z1:z0,live:1}
 for(const a of A)fx.push({m:a.m,t:clock,life:.5,o:.9,grow:0,upd(u){if(f.live){f.x1=P.x;f.z1=P.z}let L=hypot(f.x1-f.x,f.z1-f.z)+30;a.m.position.set((f.x+f.x1)/2,38+P.y,(f.z+f.z1)/2);a.m.rotation.z=dirA(f.x1-f.x,f.z1-f.z);a.m.scale.set(L,a.w*(u<.5?1:max(.01,1-(u-.5)*2)),1)},raw:1})
 return f}
// 命中：白色十字星芒
const starShape=(()=>{let s=new T.Shape;for(let i=0;i<8;i++){let a=i*PI/4,r=i%2?.1:1;s[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}s.closePath();return new T.ShapeGeometry(s)})()
function impact(x,y,z,c,s){y+=gy(x,z);for(const [k,q,col,r] of [[1,2.4,'#ffffff',0],[.7,1.8,c,PI/4]]){let m=new T.Mesh(starShape,GLOW(col,q));m.userData.own=false;m.position.set(x,y,z);m.rotation.set(-.72,0,r+rnd()*.7);m.renderOrder=6;scene.add(m);fx.push({m,t:clock,life:.17,o:1,raw:1,upd(u){let g=s*k*(.55+.6*ease(clamp(u*3)))*(1-u*.4);m.scale.set(g*1.25,g,1)}})}lit(x,z,c,1100,.14)}
// 怪物爆開：變成自己顏色的小顆粒，落地彈一下
const GOO={...GOO_X,bloom:['#ff9ac8','#ffe27a'],crab:['#ff6a4a','#ffd0b0'],fish:['#5ab0ff','#c8f0ff'],bunny:['#ffffff','#ffe27a'],shroom:['#ff6a5a','#fff0d8'],slime:['#5ae07a','#b8ffa0'],bee:['#ffd23a','#fff4b0'],butterfly:['#c8a0ff','#ff9ad8'],golem:['#8a9a80','#5affd8'],knight:['#a86aff','#ff5a8a']}
function burst(m){for(let i=0;i<(m.elite||m.boss?60:22);i++){let a=rnd()*TAU,q=(m.elite?320:210)*(.25+rnd());parts.push({x:m.x+cos(a)*12,y:30+rnd()*40,z:m.z+sin(a)*12,vx:cos(a)*q,vz:sin(a)*q,vy:150+rnd()*260,t:clock,life:.7+rnd()*.6,s:4+rnd()*8,c:pick(GOO[m.type]||['#fff']),g:1.25,ball:1})}}
function fxRing(x,z,r,col,life){let m=flat(new T.RingGeometry(r*.86,r,48),col,.9,x,z,0,4);m.material.dispose();m.material=GLOW(col,1.3,.8);fx.push({m,t:clock,life,o:.9,grow:1})}
function beam(a,b){let L=hypot(b.x-a.x,b.z-a.z),g=new T.PlaneGeometry(L,9);g.translate(L/2,0,0);let m=flat(g,'#7aff9a',.9,a.x,a.z,dirA(b.x-a.x,b.z-a.z),55);fx.push({m,t:clock,life:.5,o:.9,grow:0})}
const PN=TOUCH?420:700,pGeo=new T.IcosahedronGeometry(1,0),pMesh=new T.InstancedMesh(pGeo,new T.MeshBasicMaterial(),PN),pM=new T.Matrix4,pCol=new T.Color;pMesh.frustumCulled=false;scene.add(pMesh);for(let i=0;i<PN;i++)pMesh.setColorAt(i,pCol)
function puff(x,y,z,c,n,v){for(let i=0;i<n;i++){let a=rnd()*TAU,q=v*(.4+rnd()*.8);parts.push({x,y,z,vx:cos(a)*q,vz:sin(a)*q,vy:80+rnd()*v,t:clock,life:.35+rnd()*.35,s:4+rnd()*6,c})}if(parts.length>PN)parts.splice(0,parts.length-PN)}
// ---------- 玩家 ----------
function moveDir(){let x=(keys.R?1:0)-(keys.L?1:0),z=(keys.D?1:0)-(keys.U?1:0);if(stick){x+=stick.x;z+=stick.z}let l=hypot(x,z);return l>1?[x/l,z/l]:[x,z]}
function nearest(r,h,half=PI){let b=null,bd=1e9;for(const m of mobs)if(m.hp>0&&abs(m.y-P.y)<70){let dx=m.x-P.x,dz=m.z-P.z,d=hypot(dx,dz)-m.r;if(d>r)continue;let q=abs(angd(atan2(dx,dz),h));if(q>half)continue;let s=d+q*90;if(s<bd){bd=s;b=m}}return b}
// 出手方向：電腦用滑鼠按時朝游標；其他時候自動對準附近的怪，沒有怪就朝面向
function aim(r,byMouse){if(byMouse&&mouse.on){let q=ground(mouse.x,mouse.y);if(q)return atan2(q.x-P.x,q.z-P.z)}
 let [mx,mz]=moveDir(),h=hypot(mx,mz)>.2?atan2(mx,mz):P.h,m=nearest(r,h,1.3)||nearest(r*.7,h);return m?atan2(m.x-P.x,m.z-P.z):h}
const ray=new T.Raycaster,plane=new T.Plane(new T.Vector3(0,1,0),0)
function ground(sx,sy){plane.constant=-P.y-40;ray.setFromCamera({x:sx/W*2-1,y:1-sy/H*2},cam);let v=new T.Vector3;return ray.ray.intersectPlane(plane,v)}
function act(k,byMouse){if(!running||P.dead)return
 if(k==='X'){if(clock<P.cd.X||P.dash>0)return;let [x,z]=moveDir(),h=hypot(x,z)>.2?atan2(x,z):P.h;P.dash=.27;P.dx=sin(h)*980;P.dz=cos(h)*980;P.h=h;P.act=null;P.cd.X=clock+SK.X.cd;P.inv=max(P.inv,clock+.4);puff(P.x,12,P.z,'#ffffff',7,120);sfx('dash');return}
 if(k==='H'){if(run.pots>0&&clock>=P.cd.H&&P.hp<DEF.hp){run.pots--;P.cd.H=clock+1;P.hp=min(DEF.hp,P.hp+400);nums.push({x:P.x,y:140,z:P.z,n:'+400',t:clock,heal:1});puff(P.x,50,P.z,'#8affb0',12,130);sfx('heal')}return}
 if(k==='U')return use()
 // 動作中或翻滾中：先記住，接得上時馬上出手
 if(P.dash>0||(P.act&&clock<P.act.free)){P.queue={k,t:clock+.3,byMouse};return}
 start(k,byMouse)}
function start(k,byMouse){P.queue=null;if(SL&&k!=='Z'){let s=SL[k];if(!s)return;if(!s.b)return startG(k,s,byMouse)}
 if(k!=='Z'&&clock<P.cd[k])return
 let c=1-.12*BL0('cd'),as=1+.12*BL0('cast')
 if(k==='Z'){P.combo=clock<P.comboT?(P.combo+1)%4:0;let i=P.combo,len=[.3,.3,.34,.5][i]/as;P.h=aim(SHOOT?720:230,byMouse);P.act={k,i,t0:clock,len,at:len*.36,free:clock+len*.62,byMouse};P.comboT=clock+len+.35;let v=SHOOT?25:[150,150,210,300][i];P.vx=sin(P.h)*v;P.vz=cos(P.h)*v;sfx('swing')}
 else if(k==='V'){P.h=aim(640,byMouse);P.cd.V=clock+SK.V.cd*c;P.act={k,t0:clock,len:.36,at:.12,free:clock+.24};sfx('swing')}
 else if(k==='Q'){P.h=aim(420,byMouse);P.cd.Q=clock+SK.Q.cd*c;P.act={k,t0:clock,len:.42,at:.05,free:clock+.34,x0:P.x,z0:P.z,seen:new Set,sk:streak(P.x,P.z,'#a05aff')};P.inv=max(P.inv,clock+.34);P.vx=sin(P.h)*1150;P.vz=cos(P.h)*1150;sfx('dash')}
 else if(k==='E'){let m=nearest(460,P.h,1.4)||nearest(460,P.h);P.cd.E=clock+SK.E.cd*c;if(m){let h=atan2(m.x-P.x,m.z-P.z);puff(P.x,50,P.z,'#6a3a9a',14,150);[P.x,P.z]=reach(m.x,m.z,m.x+sin(h)*(m.r+44),m.z+cos(h)*(m.r+44));P.warp=1;P.h=atan2(m.x-P.x,m.z-P.z);puff(P.x,50,P.z,'#ff5a8a',14,150)}P.vx=P.vz=0;P.act={k,t0:clock,len:.72,at:.08,free:clock+.6,n:0,m};P.inv=max(P.inv,clock+.65);sfx('dash')}}
function hitArc(r,half,mul,o={}){let n=0;for(const m of [...mobs])if(m.hp>0&&abs(m.y-P.y)<70){let dx=m.x-P.x,dz=m.z-P.z,d=hypot(dx,dz);if(d-m.r<r&&(d<m.r+20||abs(angd(atan2(dx,dz),P.h))<half))if(hurtMob(m,DEF.atk*mul,o))n++}if(n){stopT=max(stopT,o.stop??.03);shake=max(shake,o.shake??3)}return n}
function player(dt){
 if(P.dead)return
 let [mx,mz]=moveDir(),ml=hypot(mx,mz),sp=DEF.speed*(1+.08*BL0('spd'))*(P.sand?.55:clock-run.combatT>2.5&&room.type==='field'?1.4:1),ox=P.x,oz=P.z,A=P.act
 if(P.dash>0){P.dash-=dt;P.x+=P.dx*dt;P.z+=P.dz*dt;if(P.dash<=0){P.vx=P.dx*.25;P.vz=P.dz*.25;if(has('dash')){fxRing(P.x,P.z,150,'#ffb03a',.35);puff(P.x,30,P.z,'#ffb03a',18,300);for(const m of [...mobs])if(hypot(m.x-P.x,m.z-P.z)<150+m.r)hurtMob(m,DEF.atk*(.8+.8*BL0('dash')));sfx('boom')}}}
 else{
  let ctl=A?(A.k==='V'?.55:clock>=A.free?.8:0):1,k=1-Math.exp(-dt*(A&&!ctl?7:16));P.vx+=(mx*sp*ctl-P.vx)*k;P.vz+=(mz*sp*ctl-P.vz)*k
  if(A&&A.k==='Q'&&clock-A.t0<.26){P.vx=sin(P.h)*1150;P.vz=cos(P.h)*1150}
  P.x+=P.vx*dt;P.z+=P.vz*dt;if(!A&&ml>.15)P.h+=angd(atan2(mx,mz),P.h)*min(1,dt*18);P.stride+=hypot(P.vx,P.vz)*dt*.034}
 if(A){let u=clock-A.t0
  if(A.k==='G'&&!A.done&&u>=A.at){A.done=1;castG(A.s)}
  else if(A.k==='Z'&&!A.done&&u>=A.at&&SHOOT){A.done=1;shootZ(A.i)}
  else if(A.k==='Z'&&!A.done&&u>=A.at){A.done=1;let i=A.i,r=[118,118,140,175][i],a=dirA(sin(P.h),cos(P.h));slash(P.x,P.z,a,r+26,(LINK&&LINK.col?[LINK.col,LINK.col,LINK.col,LINK.col]:['#ff8ac0','#c88aff','#ff8ac0','#ff5a8a'])[i],i===3?.28:.18,i===3?1.7:1.1);hitArc(r,i===3?1.75:1.15,[1,1,1.2,2.1][i],{k:i===3?620:220,stop:i===3?.08:.045,shake:i===3?9:4})}
  else if(A.k==='V'&&!A.done&&u>=A.at){A.done=1;let n=5+BL0('multi');for(let i=0;i<n;i++)moon(P.h+(i-(n-1)/2)*.17,.85)}
  else if(A.k==='Q'&&u<.3){for(const m of [...mobs])if(abs(m.y-P.y)<70&&m.hp>0&&!A.seen.has(m)&&hypot(m.x-P.x,m.z-P.z)<m.r+72){A.seen.add(m);if(hurtMob(m,DEF.atk*2.3,{k:120}))stopT=max(stopT,.035)}if(!A.tr||clock-A.tr>.05){A.tr=clock;lit(P.x,P.z,'#a05aff',1000,.3)}}
  else if(A.k==='Q'&&!A.done){A.done=1;A.sk.live=0;let nx=cos(P.h),nz=-sin(P.h);slash(P.x,P.z,dirA(sin(P.h),cos(P.h)),150,'#a05aff',.24,1.7);for(const s of [-1,0,1])bolt(A.x0+nx*s*34,A.z0+nz*s*34,P.x+nx*s*34,P.z+nz*s*34,s?'#a86aff':'#ffffff',.42+rnd()*.25,s?9:6);let L=hypot(P.x-A.x0,P.z-A.z0);for(let i=0;i<L/9;i++){let k=rnd();spark(A.x0+(P.x-A.x0)*k+nx*(rnd()-.5)*80,30+rnd()*30,A.z0+(P.z-A.z0)*k+nz*(rnd()-.5)*80,rnd()<.4?'#ffffff':'#b07aff',0,0)}}
  else if(A.k==='E'&&A.n<4&&u>=A.at+A.n*.12){let i=A.n++;slash(P.x+sin(P.h)*50,P.z+cos(P.h)*50,dirA(sin(P.h),cos(P.h))+(i%2?.7:-.7),170,i===3?'#ff3a6a':'#c86aff',.24,1.5);hitArc(165,1.6,i===3?4:1.9,{k:i===3?500:0,crit:.25,stop:i===3?.11:.045,shake:i===3?16:6});let q=P.h+(i%2?.8:-.8);bolt(P.x+sin(q)*-40,P.z+cos(q)*-40,P.x+sin(q)*260,P.z+cos(q)*260,i===3?'#ff3a6a':'#c86aff',.3,i===3?16:9);if(i===3){wflash=.14;punch=1;fxRing(P.x+sin(P.h)*80,P.z+cos(P.h)*80,230,'#ff3a6a',.4)}}
  if(u>=A.len)P.act=null}
 let Q=P.queue;if(Q){if(clock>Q.t)P.queue=null;else if(P.dash<=0&&(!P.act||clock>=P.act.free))start(Q.k,Q.byMouse)}
 if(!P.queue&&P.dash<=0&&(!P.act||clock>=P.act.free)){if(hold.V&&clock>=P.cd.V)start('V');else if(hold.Z)start('Z',hold.Z==='m')}
 push(P,20);{let nx=P.x,nz=P.z;if(P.warp)P.warp=0;else{P.x=ox;P.z=oz;tryMove(P,nx,nz,P.dash>0?2:1);if(gy(P.x,P.z)>gy(ox,oz)+40){P.y=max(P.y,gy(P.x,P.z)-20);puff(P.x,6,P.z,'#ffffff',8,140)}}let h=gy(P.x,P.z);if(P.y>h+3){P.vy-=1500*dt;P.y=max(h,P.y+P.vy*dt);if(P.y===h){if(P.vy<-300){puff(P.x,8,P.z,'#ffffff',8,150);sfx('thud')}P.vy=0}}else{P.y+=(h-P.y)*min(1,dt*22);P.vy=0}}
 for(let i=orbs.length-1;i>=0;i--){let o=orbs[i],d=hypot(o.x-P.x,o.z-P.z);if(d<170){o.x+=(P.x-o.x)*min(1,dt*7);o.z+=(P.z-o.z)*min(1,dt*7)}o.m.position.set(o.x,22+gy(o.x,o.z)+sin(clock*5+i)*5,o.z);if(d<44){P.hp=min(DEF.hp,P.hp+80);nums.push({x:P.x,y:140,z:P.z,n:'+80',t:clock,heal:1});kill(o.m);orbs.splice(i,1);sfx('heal')}else if(clock-o.t>12){kill(o.m);orbs.splice(i,1)}}}
function push(o,r){for(const b of blocks){let dx=o.x-b.x,dz=o.z-b.z,d=hypot(dx,dz)||1,q=b.r+r-d;if(q>0){o.x+=dx/d*q;o.z+=dz/d*q}}}
function heroPose(t){let wk=AK(hero.wk),rest=AN_REST[wk]||{},A=P.act
 if(P.dead)return pz({lean:-1.2,aR:-2.6,aL:-2.6,zR:.9,zL:.9,lR:-.5,lL:-.3,y:-14})
 if(P.dash>0)return pz({aR:-1.4,aL:-1.4,lR:-1.35,lL:-1.35,lean:.7,hx:.3,gw:-1.2,gl:-1.2,tail:1})
 if(P.vy<-120)return pz({aR:-2.2,aL:-2.2,zR:.8,zL:.8,lR:-.6,lL:.4,lean:.1,tail:.8});let k=min(1,hypot(P.vx,P.vz)/DEF.speed),s=sin(P.stride),b=sin(t*2.6),B=lp(pz({...rest,y:b*.5,aL:(rest.aL??A0.aL)+b*.05,tail:sin(t*1.7)*.3}),pz({...rest,lR:-s,lL:s,aR:.75*s-.35,aL:-.75*s-.35,zR:.22,zL:.22,lean:.26,y:abs(cos(P.stride))*5,hx:-.12,tw:s*.12,tail:.35}),A?0:k)
 if(A){let u=clamp((clock-A.t0)/A.len),S=A.k==='Z'?SETS_A[wk][A.i]:A.k==='V'||A.k==='G'?CS:A.k==='Q'?SETS_A[wk][2]:SETS_A[wk][clamp(A.n-1,0,3)];if(A.k==='E')u=clamp(((clock-A.t0-A.at)%.12)/.12)*.6+.1
  let K=kf(S,u);K.gw=wrapA(K.gw,B.gw);K.gl=wrapA(K.gl,B.gl);let w=u<.12?ease(u/.12):u>.75?1-ease((u-.75)/.25):1;B=lp(B,K,w)}
 if(P.inv-clock>.5&&!A)B=lp(B,pz({lean:-.36,aR:-1.6,aL:-1.8,zR:.9,zL:.9,hx:-.25}),.7)
 return B}
// ---------- 結算 ----------
function finish(win){if(ended)return;ended=true;run.win=win;run.endT=clock;running=false;hold={};keys={};let t=round(clock-run.t0),f=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');$('title').textContent=CF.mode==='boss'?(win?'挑戰成功！':'挑戰失敗…'):CF.mode==='quick'?(win?'探險完成！':'探險結束'):win?'遠征成功！':'遠征失敗…';$('info').innerHTML='時間 '+f(t)+'　遠征等級 '+run.lv+'　擊敗 '+run.kills+' 隻<br>事件 '+run.events+' 次　精英 '+run.elites+' 隻'+(CF.mode==='quick'?'':'　星印 '+run.seal.length+' / '+CF.n)+'　寶箱 '+run.open.length+' / '+WORLD.chests.length+(win&&CF.mode!=='quick'?'　首領戰 '+f(clock-run.bossT):'')+'<br>祝福：'+(BLESS.filter(b=>BL0(b.k)).map(b=>b.n+'×'+BL0(b.k)).join('、')||'無')+'<br>遺物：'+(run.rl.map(k=>RELIC.find(r=>r.k===k)).map(r=>r.ic+r.n).join('、')||'無');$('go').textContent=LINK?'回主城領獎勵':'再玩一次';$('quit').hidden=true;show('sheet')}
function show(id){for(const k of ['sheet','bless'])$(k).hidden=k!==id;$('hudui').style.visibility=id==='sheet'?'hidden':'visible'}
// ---------- 每幀 ----------
function step(dt){
 if(stopT>0){stopT-=dt;return}
 clock+=dt
 for(const q of timers)if(clock>=q.t){q.done=1;if(q.r===room)q.f()}timers=timers.filter(q=>!q.done)
 player(dt);world(dt);gTick(dt);dots();netTick()
 for(const m of [...mobs]){if(m.hp<=0||!mobs.includes(m))continue;let ox=m.x,oz=m.z;if(NET&&!NET.isHost&&m.nid!=null){netMob(m,dt);continue}mobAI(m,dt)
  if(m.slide){let u=min(1,(clock-m.slide.t0)/.14);m.x=m.slide.x0+(m.slide.tx-m.slide.x0)*u;m.z=m.slide.z0+(m.slide.tz-m.slide.z0)*u;if(u>=1)m.slide=null}
  if(!m.boss)for(const o of mobs)if(o!==m&&o.hp>0&&abs(o.x-m.x)<130){let dx=m.x-o.x,dz=m.z-o.z,d=hypot(dx,dz)||1,q=(m.r+o.r)*.9-d;if(q>0){m.x+=dx/d*q*.3;m.z+=dz/d*q*.3}}
  if(!m.boss&&!m.fly)push(m,m.r*.6);{let nx=m.x,nz=m.z;m.x=ox;m.z=oz;if(m.gx!==ox||m.gz!==oz||nx!==ox||nz!==oz)tryMove(m,nx,nz,false,m.boss?40:8);m.y+=(gy(m.x,m.z)-m.y)*min(1,dt*16)}}
 mobs=mobs.filter(m=>{if(m.hp>0)return true;rmMob(m);return false})
 // 預警時間到
 for(const o of warns){let u=clamp((clock-o.t0)/(o.hit-o.t0));if(o.fill){if(o.k==='rect')o.fill.scale.set(u||.001,1,1);else o.fill.scale.setScalar(u||.001)}o.base.material.opacity=(o.k==='ring'?.2:.14)+.12*u+.06*sin(clock*22)
  if(o.own&&o.own.hp<=0){o.gone=1;continue}
  if(clock>=o.hit){o.gone=1;if(!P.dead&&inWarn(o,P.x,P.z)){if(P.dash>0||P.inv>clock){if(P.dash>0&&!o.dg){nums.push({x:P.x,y:150,z:P.z,n:'閃避',t:clock,heal:1})}}else hurtMe(o.dmg,o.x,o.z)}
   if(o.k==='circle'||o.k==='ring'){fxRing(o.x,o.z,o.r,o.col,.32);puff(o.x,20,o.z,o.star?'#d8a8ff':'#ffd0a0',o.big?30:12,o.big?460:240)}else if(o.k==='rect')for(let i=1;i<6;i++)puff(o.x+cos(o.a)*o.len*i/6,20,o.z-sin(o.a)*o.len*i/6,'#ffc0d0',4,180);if(o.big||o.k==='rect')shake=max(shake,o.big?13:6);sfx(o.big?'boom':'thud');if(o.then)o.then()}}
 warns=warns.filter(o=>{if(!o.gone)return true;dropWarn(o);return false})
 // 投射物
 for(const s of shots){s.x+=s.vx*dt;s.z+=s.vz*dt;s.m.position.x=s.x;s.m.position.z=s.z;{let h=hAt(s.x,s.z);if(h-s.gh>40)s.end=0;else if(h===h&&abs(h-s.gh)<30){s.gh=h}s.m.position.y+=(s.gh+46-s.m.position.y)*min(1,dt*12)}
  if(s.foe){if(hypot(s.x-P.x,s.z-P.z)<s.r+18&&!P.dead&&abs(s.gh-P.y)<60){if(P.dash>0)continue;hurtMe(s.dmg,s.x-s.vx,s.z-s.vz);s.end=0}}
  else for(const m of [...mobs])if(m.hp>0&&!s.seen.has(m)&&abs(m.y-s.gh)<60&&hypot(m.x-s.x,m.z-s.z)<m.r+s.r){s.seen.add(m);hurtMob(m,DEF.atk*s.mul,{x:s.x-s.vx,z:s.z-s.vz,k:120,one:1});s.mul*=.75;if(--s.pierce<=0)s.end=0}
  if(!s.foe)s.m.material.opacity=clamp((s.end-clock)*6,0,.95)
  for(const b of blocks)if(hypot(s.x-b.x,s.z-b.z)<b.r)s.end=0
  }
 shots=shots.filter(s=>{if(clock<s.end)return true;kill(s.m);return false})
 // 花叢
 for(const b of bushes){if(hypot(b.x-P.x,b.z-P.z)>900&&!b.charge)continue;if(!b.charge&&clock>b.next){b.charge=clock+1.3;b.ring=flat(new T.RingGeometry(b.r-6,b.r,48),'#7ae84a',.95,b.x,b.z);b.disc=flat(new T.CircleGeometry(b.r,40),'#b8ff8a',.3,b.x,b.z)}
  if(b.charge){b.disc.scale.setScalar(clamp(1-(b.charge-clock)/1.3)||.001);if(clock>=b.charge){b.charge=0;b.next=clock+5.5+rnd()*3;kill(b.ring);kill(b.disc);b.ring=b.disc=null;let n=0;for(const m of mobs)if(m.hp>0&&!m.boss&&hypot(m.x-b.x,m.z-b.z)<b.r+m.r*.4){m.daze=clock+(m.elite?1.2:2.2);n++;if(m.act){m.act=null;m.hop=0;for(const o of warns)if(o.own===m)o.gone=1}}
    if(hypot(P.x-b.x,P.z-b.z)<b.r){P.buff=clock+5;nums.push({x:P.x,y:160,z:P.z,n:'亢奮！傷害 +20%',t:clock,heal:1})}if(n)nums.push({x:b.x,y:130,z:b.z,n:n+' 隻暈了',t:clock,c:1});puff(b.x,50,b.z,'#d8ffb0',26,300);puff(b.x,50,b.z,'#e0b8ff',14,240);sfx('pop')}}}
 warns=warns.filter(o=>{if(!o.gone)return true;dropWarn(o);return false})
 shake*=Math.exp(-dt*9);punch*=Math.exp(-dt*11);wflash=max(0,wflash-dt*2.6)}
// 機關：岩漿燙、流沙慢、輸送帶推、火山噴發；傳送石靠近就點亮
function hazards(dt){for(const q of WORLD.hz){let dx=P.x-q.x,dz=P.z-q.z;if(abs(dx)>700||abs(dz)>700||abs(P.y)>25||P.dead)continue
  if(q.k==='belt'){let u=dx*cos(q.d)+dz*sin(q.d),v=-dx*sin(q.d)+dz*cos(q.d);if(abs(u)<q.l/2&&abs(v)<q.w/2)tryMove(P,P.x+cos(q.d)*190*dt,P.z+sin(q.d)*190*dt,1)}
  else if(P.dash<=0&&hypot(dx,dz)<q.r*.92){if(q.k==='sand'){P.sand=1;if(rnd()<.1)puff(P.x,6,P.z,'#e8c888',2,60)}else hurtMe(70,q.x,q.z)}}
 for(const s of WORLD.stones)if(!run.warp[s.k]&&hypot(P.x-s.x,P.z-s.z)<260){run.warp[s.k]=1;say(ZONE[s.k].n+'傳送石點亮了！',2.4,'#a8e8ff');fxRing(s.x,s.z,200,'#6ad0ff',.6);sfx('clear')}
 let z=zoneAt(P.x,P.z);if(z!==run.zone){run.zone=z;if(ZONE[z].st&&clock-run.t0>2)say(ZONE[z].n+'　'+'★'.repeat(ZONE[z].st),2,'#ffe9b0')}
 if(z==='v'&&clock>run.volT){if(run.volT){shake=max(shake,8);sfx('boom');for(let i=0;i<5;i++){let a=rnd()*TAU,r=i?110+rnd()*300:0;warn({k:'circle',x:P.x+cos(a)*r,z:P.z+sin(a)*r,r:82,hit:clock+1.25+i*.08,dmg:88*CF.C.dmg,col:CF.TH.v.erupt})}}run.volT=clock+7.5}}
function world(dt){
 P.sand=0;if(room.type==='field'){nests();guards();events(dt);hazards(dt);modTick();let L=left();for(const w of [120,60,10])if(L<=w&&!run.warned[w]){run.warned[w]=1;say(CF.mode==='quick'?'快速探險還剩 '+(w>=60?w/60+' 分鐘':'10 秒'):w>=60?'還剩 '+w/60+' 分鐘就要打首領！':'10 秒後傳送！',2.4,'#ffb0b0');sfx('door')}if(L<=0&&!P.dead)return CF.mode==='quick'?finish(false):toBoss(false)}
 run.fires=run.fires.filter(f=>{if(clock>f.until){kill(f.m);return false}f.m.material.opacity=.32+.16*sin(clock*14+f.x);if(rnd()<.12)puff(f.x+(rnd()-.5)*80,10,f.z+(rnd()-.5)*80,'#ffa03a',1,60);if(clock>f.t+.5&&clock>f.next&&hypot(f.x-P.x,f.z-P.z)<62&&abs(gy(f.x,f.z)-P.y)<40){f.next=clock+.7;hurtMe(f.dmg,f.x,f.z)}return true})
 if(R1('heart')&&clock>(run.heartT||0)){run.heartT=clock+15;if(P.hp<DEF.hp){P.hp=min(DEF.hp,P.hp+DEF.hp*.12);nums.push({x:P.x,y:150,z:P.z,n:'貓咪之心',t:clock,heal:1})}}
 if(room.type==='field'&&hypot(P.x,P.z)<560&&P.hp<DEF.hp)P.hp=min(DEF.hp,P.hp+DEF.hp*.05*dt)
 if(run.q.length&&clock>(run.qT||0)&&!P.dead&&P.dash<=0&&!P.act&&P.vy===0){run.qT=clock+.35;choose(run.q.shift())}}
const ghostM=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.28,depthWrite:false,roughness:.8})
function ghosts(){for(const g of WORLD.ghosts){let dz=g.z-P.z,on=dz>10&&dz<60+g.h*1.15&&abs(g.x-P.x)<70+g.h*.18&&g.y+g.h>P.y+40?1:0;if(on!==g.on){g.on=on;g.g.traverse(o=>{if(o.isMesh){o.userData.m??=o.material;o.material=on?ghostM:o.userData.m}})}}}
const camV=new T.Vector3
function view(dt,t){
 let port=H>W,D=(port?1.95:TOUCH?1.24:1.34)*(1-punch*.045)*(room.type==='boss'?1.14:1),lk=1-Math.exp(-dt*7);camX+=(P.x+sin(P.h)*40-camX)*lk;camZ+=(P.z+cos(P.h)*30-camZ)*lk;camY+=(P.y-camY)*(1-Math.exp(-dt*5));if(room.type==='boss'&&boss&&boss.hp>0){let k=min(1,dt*3);camX+=((P.x+boss.x)/2-camX)*k;camZ+=((P.z*1.3+boss.z*.7)/2-camZ)*k}
 let sx=(rnd()-.5)*shake*2,sy=(rnd()-.5)*shake*2;cam.position.set(camX+sx,camY+980*D+sy,camZ+900*D);cam.lookAt(camX+sx,camY+30+sy,camZ-20)
 {let q=22,ax=round(camX/q)*q,az=round(camZ/q)*q;sun.position.set(ax-900,1750,az-420);sun.target.position.set(ax,0,az)}
 {let b=room.type==='boss'?1:0;if(b!==view.b){view.b=b;hemi.color.set(b?'#c8b8ff':'#e8f4ff');hemi.groundColor.set(b?'#6a5aa0':'#8a9a60');hemi.intensity=b?1:1.25;sun.color.set(b?'#e8d4ff':'#ffe8c0');sun.intensity=b?1.7:2.6;WORLD.sea.material.color.set(b?'#3a4aa8':'#1f9cb4');scene.background=new T.Color(b?'#2a3a88':'#1f9cb4')}}
 {let z=room.type==='boss'?'b':run?run.zone||'c':'c',L={v:['#ffd0b8','#8a5040',1.05,'#ffb088',2.2],d:['#fff4e0','#c0a060',1.25,'#ffe2b0',2.8],f:['#e8f0f8','#8a9298',1.2,'#fff0d8',2.4]}[z]||['#e8f4ff','#8a9a60',1.25,'#ffe8c0',2.6];if(z!=='b'){let k=min(1,dt*1.5),C=view.c??=new T.Color;hemi.color.lerp(C.set(L[0]),k);hemi.groundColor.lerp(C.set(L[1]),k);hemi.intensity+=(L[2]-hemi.intensity)*k;sun.color.lerp(C.set(L[3]),k);sun.intensity+=(L[4]-sun.intensity)*k}}
 if(running)for(const t of WORLD.belts)t.offset.x=-(clock*1.7)%1;for(const s of WORLD.stones){s.m.rotation.y=t*1.2;s.m.position.y=84+sin(t*2)*5;s.m.material.emissiveIntensity=run&&run.warp[s.k]?1.1:.15}
 for(const q of WORLD.hz)if(q.m)q.m.material.opacity=.3+.15*sin(t*2+q.x)
 ghosts()
 // 玩家
 netView(t);townView(t);hero.root.visible=true;poseCat(hero,heroPose(t),1,P.x,P.y,1.28,P.z);hero.yaw.rotation.y=P.h+(P.act?0:0);hero.spin.rotation.x=P.dash>0?TAU*(1-P.dash/.27):0
 hero.root.visible=!(P.inv>clock&&!P.act&&P.dash<=0&&!P.dead&&Math.floor(clock*18)%2)
 if(hero.blink)hero.blink(t%3.7>3.55)
 for(const m of mobs){let b=clamp((clock-m.born)*4),mv=clock-(m.mv||0)<.1,dz=m.daze>clock||m.frz>clock,hop=(m.hop||0)+(m.fly?m.fly+sin(t*4+m.ph)*8:mv?abs(sin(t*9+m.ph))*(m.boss?7:12):0),q=clock-m.hit<.12?1-(clock-m.hit)/.12:0,wd=m.act&&m.act.hit>clock?clamp((clock-m.act.t0)/(m.act.hit-m.act.t0)):m.windE>clock?clamp((clock-m.wind)/(m.windE-m.wind)):0
  m.g.position.set(m.x,hop+m.y,m.z);m.g.visible=abs(m.x-camX)<1500&&abs(m.z-camZ)<1300;m.g.rotation.set(-.22*wd,m.h+(dz?sin(clock*9)*.3:0),dz?sin(clock*7)*.18:mv?sin(t*9+m.ph)*.06:0);let s=m.s*b;m.g.scale.set(s*(1+q*.14+wd*.06),s*(1-q*.16-(wd&&!m.hop?wd*.08:0)),s*(1+q*.14+wd*.06))
  for(const M of m.mats){M.emissive.set(q?'#ffffff':dz?'#7a5aff':m.boss&&m.ph2?'#4a0a3a':'#000000');M.emissiveIntensity=q?(m.boss?.16:.7)*q:dz?.45:m.boss?.6:0}}
 for(const f of fx){let u=clamp((clock-f.t)/f.life);f.m.material.opacity=f.o*clamp((1-u)*1.4);if(f.upd)f.upd(u);if(!f.raw&&!f.upd)f.m.scale.setScalar(1-f.grow*.5+f.grow*.5*ease(clamp(u*1.6)))}
 for(const d of dyn)d.l.intensity=d.p*clamp(1-(clock-d.t)/d.life)
 fx=fx.filter(f=>{if(clock-f.t<f.life)return true;kill(f.m);return false})
 parts=parts.filter(p=>clock-p.t<p.life);let i=0;for(const p of parts){p.b??=gy(p.x,p.z);let a=clock-p.t,q=a/p.life,k=p.ball?min(1,(1-q)*3):1-q,py=p.y+p.vy*a-(p.air?70:460)*a*a;if(p.ball&&py<p.s)py=p.s+abs(sin((a-.5)*9))*10*(1-q);let e=p.air?1-a*.75:1-a*.45;pM.makeScale(p.s*k,p.s*k,p.s*k);pM.setPosition(p.x+p.vx*a*e,p.b+max(3,py),p.z+p.vz*a*e);pMesh.setMatrixAt(i,pM);pCol.set(p.c).multiplyScalar(p.g||1.2);pMesh.setColorAt(i,pCol);i++}pMesh.count=i;pMesh.instanceMatrix.needsUpdate=true;pMesh.instanceColor.needsUpdate=true
 if(room&&rnd()<.25&&parts.length<PN*.6)parts.push({x:camX+(rnd()-.5)*1500,y:20+rnd()*120,z:camZ+(rnd()-.5)*900,vx:(rnd()-.5)*30,vz:(rnd()-.5)*30,vy:18,t:clock,life:1.4+rnd(),s:3,c:room.type==='boss'?'#c8b0ff':'#fff6b0',g:1.5,air:1})
 BL.draw(wflash);overlay(t)}
function proj(x,y,z){camV.set(x,y,z).project(cam);return [(camV.x+1)*W/2,(1-camV.y)*H/2]}
const FONT='"Zen Maru Gothic","PingFang TC","Microsoft JhengHei","Noto Sans TC","Noto Sans CJK TC",sans-serif'
function label(s,x,y,sz,c,o='#3a2430',lw=4){g2.font='900 '+sz+'px '+FONT;g2.textAlign='center';g2.textBaseline='middle';g2.lineJoin='round';g2.lineWidth=lw;g2.strokeStyle=o;g2.strokeText(s,x,y);g2.fillStyle=c;g2.fillText(s,x,y)}
function overlay(t){g2.clearRect(0,0,W,H);let U=max(.6,min(W,H*1.78)/1280)
 for(const m of mobs){if(m.boss)continue;let [x,y]=proj(m.x,m.y+(m.elite?190:m.fly?150:118)+(m.hop||0)*.6,m.z),w=(m.elite?110:52)*U,h=6*U+1;if(m.hp<m.max||m.elite){g2.fillStyle='#3a2430';g2.beginPath();g2.roundRect(x-w/2-2,y-h/2-2,w+4,h+4,h);g2.fill();g2.fillStyle=m.elite?'#ffb03a':'#ff6a7a';g2.beginPath();g2.roundRect(x-w/2,y-h/2,max(h,w*clamp(m.hp/m.max)),h,h/2);g2.fill()}
  if(m.elite)label((m.guard?'島主 ':'')+m.name,x,y-18*U,(m.guard?20:16)*U+2,m.guard?'#ffe27a':'#fff',m.guard?'#7a2a1a':AFF[m.aff][1],5);else if(m.thief)label('寶箱兔 '+Math.ceil(run.ev?max(0,run.ev.end-clock):0)+' 秒',x,y-15*U,16*U+2,'#ffe27a','#5a3a1a',5);if(m.see>clock-.6)label('!',x,y-22*U,30*U,'#ffe27a','#5a3a1a',5);if(m.daze>clock)label('暈',x,y-34*U,17*U+2,'#e0c8ff','#4a2a7a')
  if(m.act&&m.act.hit>clock&&!m.heal)label('!',x,y-(m.elite?42:18)*U,26*U,'#fff59e','#ba2329',5)}
 for(const c of WORLD.chestM)if(c.g.visible&&hypot(c.x-P.x,c.z-P.z)<700&&room.type==='field'){let [x,y]=proj(c.x,gy(c.x,c.z)+90+sin(t*3)*6,c.z);label('寶箱',x,y,15*U+1,'#ffe27a','#5a3a1a',4)}
 if(room.type==='field'){for(const s of WORLD.stones)if(hypot(s.x-P.x,s.z-P.z)<600){let [x,y]=proj(s.x,150,s.z);label('傳送石',x,y,17*U+1,'#d8f4ff','#1a5a8a',5)}
  for(const [x0,y0,z0,s,c] of [[0,150,-60,'遺物祭壇','#c8b8ff'],[-100,150,-540,CF.C.seat,'#e0a8ff']].filter(q=>CF.mode!=='town'&&(CF.mode!=='quick'||q[3]==='遺物祭壇')))if(hypot(x0-P.x,z0-P.z)<800){let [x,y]=proj(x0,y0,z0);label(s,x,y,20*U+1,'#fff',c==='#c8b8ff'?'#5a4a9a':'#7a2aa0',5)}
  let e=run.ev;if(e){let [x,y]=proj(e.x,gy(e.x,e.z)+(e.k==='ring'?60:150),e.z),d=hypot(e.x-P.x,e.z-P.z),mx=70*U,my=90*U;if(e.k==='ring'&&d<900)label(e.n>0?'還要撐 '+Math.ceil(e.need-e.n)+' 秒':'站進光圈 '+Math.ceil(e.end-clock),x,y-(d<200?130*U:0),24*U,'#fff4c0','#7a5a0a',6)
   if(x<mx||x>W-mx||y<my||y>H-my){let a=atan2(y-H/2,x-W/2),k=min((W/2-mx)/abs(cos(a)||1e-6),(H/2-my*1.2)/abs(sin(a)||1e-6)),X=W/2+cos(a)*k,Y=H/2+sin(a)*k;g2.save();g2.translate(X,Y);g2.rotate(a);g2.fillStyle=e.c;g2.strokeStyle='#3a2430';g2.lineWidth=4*U;g2.lineJoin='round';g2.beginPath();g2.moveTo(26*U,0);g2.lineTo(-12*U,18*U);g2.lineTo(-4*U,0);g2.lineTo(-12*U,-18*U);g2.closePath();g2.stroke();g2.fill();g2.restore();label(e.label+' '+Math.ceil(e.end-clock)+'秒',X-cos(a)*46*U,Y-sin(a)*36*U,16*U+1,'#fff','#3a2430',5)}}}
 netLabels(U);townLabels(U);{let n=near();if(n){let [a,b]=proj(P.x,P.y+185,P.z);label((TOUCH?'':'F　')+n.t,a,b,19*U+1,'#fff','#3a2430',5)}}
 nums=nums.filter(n=>clock-n.t<.8);for(const n of nums){n.b??=gy(n.x,n.z);let a=clock-n.t;if(a<0)continue;let [x,y]=proj(n.x,n.b+n.y+(n.st?0:a*70),n.z),k=a<.09?1.7-a*7.8:1;if(n.st)y-=(n.st*29-22+max(0,a-.5)*60)*U;g2.globalAlpha=clamp((.8-a)*4);label(String(n.n),x,y,(n.c?31:n.me?26:21)*U*k,n.me?'#ff6a6a':n.heal?'#8affb0':n.c===true?'#ff8a2a':n.c?'#ffe27a':'#ffffff',n.me?'#4a0a1a':n.c===true?'#6a1000':'#2a1a34',(n.c===true?7:5)*U)}g2.globalAlpha=1
 if(msgT>clock)label(msg,W/2,H*(TOUCH?.3:.26),30*U,msgC,'#3a2450',8*U)
 // HUD
 $('hpb').style.width=P.hp/DEF.hp*100+'%';$('hpt').textContent=round(P.hp)+' / '+DEF.hp;$('bossbar').hidden=!(room.type==='boss'&&boss&&boss.hp>0);if(boss){$('bb').style.width=clamp(boss.hp/boss.max)*100+'%'}
 let L=left(),z=ZONE[zoneAt(P.x,P.z)].n+(P.y>60?'・高地':P.y<-40?'・海灘':'');$('tm').textContent=room.type==='boss'?'首領戰':Math.floor(L/60)+':'+String(Math.floor(L%60)).padStart(2,'0');$('tm').style.color=room.type!=='boss'&&L<60?'#d8303a':'';$('zone').textContent=room.type==='boss'?CF.C.seat:z
 $('xpb').style.width=clamp(run.xp/need())*100+'%';$('lv').textContent='遠征 Lv.'+run.lv;$('sh').textContent='星屑 '+run.shards+(CF.mode==='quick'?'':'　星印 '+run.seal.length+'/'+CF.n)+'　羽毛 '+run.lives
 $('bU').hidden=!(TOUCH&&near());if(near()&&TOUCH)$('bU').textContent=near().t
 minimap(t)
 for(const k of ['V','Q','E','X','H']){let b=$('b'+k),L=P.cd[k]-clock,full=SK[k].cd*(k!=='X'&&k!=='H'?1-.12*BL0('cd'):1);b.style.setProperty('--c',L>0?clamp(L/full)*360+'deg':'0deg');b.querySelector('em').textContent=k==='H'?run.pots:L>.05&&full>1?L.toFixed(L<1?1:0):''}}
function ui(){$('blist').textContent=BLESS.filter(b=>BL0(b.k)).map(b=>b.n+(BL0(b.k)>1?BL0(b.k):'')).join('・');$('rel').textContent=run.rl.map(k=>RELIC.find(r=>r.k===k).ic).join(' ');$('rel').hidden=!run.rl.length}
const mini=$('mini'),mg=mini.getContext('2d');let mT=0
function minimap(t){if(t-mT<.1&&t>mT)return;mT=t;const big=mini.classList.contains('big');mg.drawImage(WORLD.map,0,0);const dot=(x,z,c,r)=>{let [a,b]=mp(x,z);mg.fillStyle='#fff';mg.beginPath();mg.arc(a,b,r+4,0,TAU);mg.fill();mg.fillStyle=c;mg.beginPath();mg.arc(a,b,r,0,TAU);mg.fill()}
 if(room.type==='field'){for(const s of WORLD.spots)if(s.live){let [a,b]=mp(s.x,s.z);mg.fillStyle='#e8485e';mg.beginPath();mg.arc(a,b,6,0,TAU);mg.fill()}for(const s of WORLD.stones){let [a,b]=mp(s.x,s.z);mg.fillStyle='#fff';mg.beginPath();mg.moveTo(a,b-17);mg.lineTo(a+12,b);mg.lineTo(a,b+17);mg.lineTo(a-12,b);mg.fill();mg.fillStyle=run.warp[s.k]?'#2aa8f0':'#8a94a0';mg.beginPath();mg.moveTo(a,b-11);mg.lineTo(a+8,b);mg.lineTo(a,b+11);mg.lineTo(a-8,b);mg.fill()}
  for(const q of WORLD.guards)if(!run.seal.includes(q.k)){let [a,b]=mp(q.x,q.z);mg.fillStyle='#ffd21a';mg.strokeStyle='#7a2a1a';mg.lineWidth=4;mg.beginPath();for(const [u,v] of [[-14,-10],[-7,-1],[0,-13],[7,-1],[14,-10],[11,10],[-11,10]])mg.lineTo(a+u,b+v);mg.closePath();mg.stroke();mg.fill()}
  if(big)for(const [x,z,n] of [['g',-2050,-500],['d',330,2380],['f',2520,130],['v',1880,-2060]].filter(q=>CF.OP[q[0]]).map(([k,x,z])=>[x,z,ZONE[k].n+' '+'★'.repeat(ZONE[k].st)]).concat([[0,-90,'營地']],CF.mode==='quick'?[]:[[BOSSC[0],BOSSC[1]-250,CF.C.seat]])){let [a,b]=mp(x,z);mg.font='900 24px '+FONT;mg.textAlign='center';mg.lineWidth=6;mg.strokeStyle='#3a2430';mg.strokeText(n,a,b);mg.fillStyle='#fff';mg.fillText(n,a,b)}
  for(const c of WORLD.chestM)if(c.g.visible){let [a,b]=mp(c.x,c.z);mg.fillStyle='#b8741a';if(!big&&hypot(c.x-P.x,c.z-P.z)>1400)continue;mg.fillRect(a-9,b-8,18,16);mg.fillStyle='#ffd84a';mg.fillRect(a-6,b-5,12,10)}if(run.ev)dot(run.ev.x,run.ev.z,run.ev.c,12+sin(t*6)*3)}
 dot(...BOSSC,'#a04ad8',13);let [a,b]=mp(P.x,P.z);mg.save();mg.translate(a,b);mg.rotate(PI-P.h);mg.fillStyle='#ff7a2a';mg.strokeStyle='#fff';mg.lineWidth=4;mg.beginPath();mg.moveTo(0,-23);mg.lineTo(17,17);mg.lineTo(0,8);mg.lineTo(-17,17);mg.closePath();mg.stroke();mg.fill();mg.restore()}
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
 if(e.code==='Escape'&&$('sheet').hidden&&$('bless').hidden){pause();return}
 if(e.code==='KeyM'&&!e.repeat){mini.classList.toggle('big');mT=0;return}let k=AC[e.code];if(!k)return;e.preventDefault();if(e.repeat)return;if(k==='Z'||k==='V')hold[k]='k';act(k)})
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
function pause(){if(!running)return;running=false;keys={};hold={};$('title').textContent='暫停';$('quit').textContent='放棄，回主城';$('go').textContent='繼續';$('info').innerHTML=HELP;show('sheet')}
$('pause').onclick=pause;mini.onclick=()=>{mini.classList.toggle('big');mT=0};$('snd').onclick=()=>{mute=!mute;$('snd').textContent=mute?'音效 關':'音效 開'}
const RULE=(CF.mode==='boss'?'首領挑戰：直接帶著一組祝福打<b>'+CF.C.boss.n+'</b>，看你能多快打倒牠！<br>':'')+(CF.mods.length?'今日詞綴：'+CF.mods.map(k=>'<b>'+MODS[k].n+'</b>（'+MODS[k].d+'）').join('、')+'<br>':'')+(CF.mode==='boss'?'':CF.mode==='quick'?'5 分鐘快速探險：打倒<b>'+ZONE[CF.isl].n+'</b>的<b>島主</b>就完成！<br>':Math.round(CF.time/60)+' 分鐘內在'+(CF.n>1?CF.n+' 座島':ZONE.g.n)+'練到最強，時間到就要打<b>'+CF.C.boss.n+'</b>！<br>')+'打怪升級選<b>祝福</b>，打贏<b>光圈、寶箱兔、精英怪</b>拿<b>遺物</b>。<br>'+(CF.mode==='quick'?'':'每座島的<b>島主</b>會掉<b>星印</b>，拿越多最後首領越弱。<br>'),HELP=RULE+(TOUCH?'左邊拖曳移動，右邊按鈕攻擊。<br>地上出現<b>紅圈、紅色長條</b>就走開，或按「翻滾」穿過去，翻滾也能翻上懸崖。':'<b>WASD／方向鍵</b> 移動　<b>滑鼠左鍵／Z</b> 普攻　<b>右鍵／V</b> 千刃月牙<br><b>Q</b> 月蝕連斬　<b>E</b> 影牙斷首　<b>空白鍵／X</b> 翻滾　<b>H</b> 補血　<b>F</b> 互動　<b>M</b> 大地圖<br>地上出現<b>紅圈、紅色長條</b>就走開，或翻滾穿過去。<b>翻滾也能翻上懸崖</b>。')
$('go').onclick=()=>{if(LINK&&ended){let b=result();return parent.exDone(b)}try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}if(ended||!run)newRun();show(null);running=true;window.focus()}
// 跑不順時自動降低畫質
let qual=1,slow=0
function tune(ms){if(!running||document.hidden||ms>200)return;slow=slow*.97+ms*.03;if(slow>25&&qual>.5){qual*=.8;slow=12;if(qual<.65)sun.castShadow=false;size()}}
function size(){W=innerWidth;H=innerHeight;let d=min(TOUCH?1.5:2,devicePixelRatio||1)*qual;ren.setPixelRatio(d);ren.setSize(W,H,false);BL.size(round(W*d),round(H*d));let e=min(2,devicePixelRatio||1);hud.width=W*e;hud.height=H*e;g2.setTransform(e,0,0,e,0,0);cam.aspect=W/H;cam.updateProjectionMatrix();nub()}
addEventListener('resize',size)
hero=Cat.build(LINK?LINK.opt:{kind:kindOf(CLS.job),job:CLS.job,tier:CLS.tier,girl:false,eq:{}});hero.ph=0;solid(hero.root);scene.add(hero.root)
if(LINK){$('who').textContent=LINK.name;$('job').textContent=LINK.job+(DF.n!=='普通'?'・'+DF.n:'');$('quit').hidden=false;['t','r','b','l'].forEach((k,i)=>document.documentElement.style.setProperty('--s'+k,LINK.safe[i]));mute=!LINK.vol;if(SL)for(const k of 'VQE'){let b=$('b'+k),s=SL[k];if(!s){b.hidden=true;continue}if(s.b)continue;b.querySelector('u').textContent=s.n;b.querySelector('svg').outerHTML='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="'+s.col+'" stroke="#5a3a2a" stroke-width="2.4"/><text x="20" y="26.5" text-anchor="middle" font-size="18" font-weight="900" fill="#fff" stroke="#5a3a2a" stroke-width="3" paint-order="stroke">'+s.n[0]+'</text></svg>'}$('snd').textContent=mute?'音效 關':'音效 開'}
let quitT=-1e9;$('quit').onclick=()=>{if(!run||clock-run.t0<1||ended){return ended?parent.exDone(result()):parent.exQuit()}if(performance.now()-quitT>4000){quitT=performance.now();$('quit').textContent='確定放棄？再按一次';return}ended=true;run.win=false;parent.exDone(result())}
function result(){return {win:run.win,lv:run.lv,kills:run.kills,elites:run.elites,events:run.events,seal:run.seal.length,chests:run.open.length,time:(run.endT||clock)-run.t0,boss:run.win?run.endT-run.bossT:0}}
window.exBye=()=>{running=false;bye=true;try{ac&&ac.close();ren.dispose();ren.forceContextLoss()}catch{}}
size();newRun();running=false;$('info').innerHTML=HELP;$('go').disabled=false;$('go').textContent='開始';show('sheet')
let prev=performance.now(),bye=false
function frame(now){let dt=clamp((now-prev)/1000,0,.05);tune(now-prev);prev=now;if(running)step(dt);view(dt,now/1000);if(!ISLE.manual&&!bye)requestAnimationFrame(frame)}
// 測試用：手動一格一格跑
window.ISLE={manual:/[?&]manual/.test(location.search),step(n=1){for(let i=0;i<n;i++)if(running)step(1/60)},draw(){view(1/60,clock)},act,CF,ZONE,get keys(){return keys},get hold(){return hold},spawn,elite,newEvent,toBoss,hurtMe,hurtMob,choose,hAt,tryMove,reach,WORLD,get s(){return {P,mobs,warns,shots,room,run,bushes,blocks,boss,clock,running,ended,cam,ren}},set go(v){running=v}}
requestAnimationFrame(frame)
})()
