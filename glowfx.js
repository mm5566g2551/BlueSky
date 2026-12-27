// 發光打擊特效層：在角色和介面中間多一張 WebGL 畫布，用「加亮」的方式疊在遊戲上。
// 刀光、衝刺亮帶、閃電、星芒、火花、怪物爆散、飛行物光暈都會暈開，並照亮周圍。
// 不改傷害、不改存檔；最後載入，用包一層的方式接手 hit / draw。設定可以關閉。
const GFX={q:1,n:0,ft:0,pt:0,on:true,ok:false,fx:[],sp:[],ech:new WeakSet,bm:new WeakSet,lastMo:null}
try{GFX.on=localStorage.getItem('blue-glow')!=='0'}catch{}
const GFX_WK={claw:'#ff5ab0',kunai:'#b07aff',blades:'#ff6a5a',sword:'#ffb03a',wood:'#ffd27a',staff:'#7aa8ff',holy:'#ffe27a',orb:'#6affd0',hourglass:'#c88aff',spear:'#5ad0ff',scythe:'#a86aff',glove:'#ff9a3a',gun:'#ffd23a',xbow:'#7aff9a',bow:'#7affb0'}
const gfxNight=()=>!portrait&&(mapId===13||(typeof RD_ID!=='undefined'&&mapId===RD_ID))
function gfxInit(){
 if(!R3||GFX.ok)return
 const T=THREE,main=document.querySelector('main'),cv=document.createElement('canvas'),dusk=document.createElement('div');cv.id='glow';cv.style.pointerEvents='none'
 let ren;try{ren=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:false,premultipliedAlpha:true})}catch{return}
 dusk.id='dusk';dusk.style.cssText='position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(circle at 24% 20%,#dfe9ff 0 2.6%,#a8c0ff88 3.1%,#6a88e855 9%,transparent 30%),linear-gradient(#0c1238e0,#16204ed0 45%,#0e1a3cc4 75%,#0a1230d8)'
 const act=document.getElementById('actors');act.parentNode.insertBefore(dusk,act);act.parentNode.insertBefore(cv,act.nextSibling)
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
 Object.assign(GFX,{ok:true,T,ren,sc,cam,dots,hard,N,cv,dusk,m4:new T.Matrix4,col:new T.Color,w:0,
  render(){ren.setRenderTarget(full);ren.clear();ren.render(sc,cam);let src=full;for(const p of L){bl.uniforms.a.value=src.texture;bl.uniforms.d.value.set(0,0);pass(bl,p[0]);for(let k=1;k<3;k++){bl.uniforms.a.value=p[0].texture;bl.uniforms.d.value.set(k/p[0].width,0);pass(bl,p[1]);bl.uniforms.a.value=p[1].texture;bl.uniforms.d.value.set(0,k/p[0].height);pass(bl,p[0])}src=p[0]}
   const u=co.uniforms;u.a.value=full.texture;u.b.value=L[0][0].texture;u.c.value=L[1][0].texture;u.e.value=L[2][0].texture;pass(co,null)},
  size(){let a=document.getElementById('actors'),w=Math.round(a.width*(touchUI?.6:.8)*GFX.q),h=Math.round(a.height*(touchUI?.6:.8)*GFX.q);if(w===GFX.w)return;GFX.w=w;ren.setSize(w,h,false);full.setSize(w,h);L.forEach((p,i)=>p.forEach(r=>r.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1)))));cam.right=VW;cam.updateProjectionMatrix()}})
 GFX.lights=[];R3.scene.traverse(o=>{if(o.isLight)GFX.lights.push([o,o.intensity,o.color.clone()])})}
const gfxMat=(c,k,o=1)=>new GFX.T.MeshBasicMaterial({color:new GFX.T.Color(c).multiplyScalar(k),transparent:true,opacity:o,depthTest:false,depthWrite:false,side:GFX.T.DoubleSide,blending:GFX.T.AdditiveBlending})
function gfxAdd(geo,c,k,life,upd,o=1){let m=new GFX.T.Mesh(geo,gfxMat(c,k,o));m.frustumCulled=false;GFX.sc.add(m);let f={m,t:clock,life,upd,o};GFX.fx.push(f);if(GFX.fx.length>90){let q=GFX.fx.shift();GFX.sc.remove(q.m);q.m.geometry.dispose();q.m.material.dispose()}return f}
// 火花（小、會飄）／顆粒（實心、會落地）
function gfxSpark(x,y,c,vx,vy,o={}){GFX.sp.push({x,y,vx,vy,c,t:clock,life:.35+Math.random()*.55,s:2.5+Math.random()*3.5,k:2.6,g:160,...o});if(GFX.sp.length>600)GFX.sp.splice(0,GFX.sp.length-600)}
// 月牙刀光：中間厚兩頭尖，會甩出去
function gfxMoon(x,y,d,r,c,tilt,big){const T=GFX.T
 for(const [r0,r1,cc,k,L] of [[.5,1,c,.28,.3],[.76,.99,c,1.1,.24],[.89,.96,'#ffffff',1.5,.18]]){const n=30,p=[],ix=[],w=big?4.2:3,a0=-w/2;for(let i=0;i<=n;i++){let u=i/n,q=a0+w*u,th=Math.pow(Math.sin(u*Math.PI),.6),m=r1-(r1-r0)*th;p.push(Math.cos(q)*m,Math.sin(q)*m,0,Math.cos(q)*r1,Math.sin(q)*r1,0);if(i<n){let b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}
  let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix)
  let f=gfxAdd(g,cc,k,L,u=>{let e=1-(1-u)**3,s=r*(.72+.34*e);f.m.position.set(x+d*(10+34*e),900-y,0);f.m.scale.set(s*d,s*.72,1);f.m.rotation.z=d*(tilt+.9-1.5*e)},1);f.upd(0)}
 for(let i=0;i<10;i++){let q=(Math.random()-.5)*2.4;gfxSpark(x+d*Math.cos(q)*r,y-Math.sin(q)*r*.7,c,d*(120+Math.random()*220),-Math.sin(q)*200)}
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
function gfxStar(x,y,c,s){const T=GFX.T;for(const [k,cc,b,r] of [[1,'#ffffff',1.7,0],[.72,c,1.3,Math.PI/4]]){let S=new T.Shape;for(let i=0;i<8;i++){let a=i*Math.PI/4,q=i%2?.09:1;S[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}S.closePath();let R0=r+(Math.random()-.5)*.8,f=gfxAdd(new T.ShapeGeometry(S),cc,b,.17,u=>{let g=s*k*(.5+.65*Math.min(1,u*3))*(1-u*.45);f.m.scale.set(g*1.35,g*.85,1);f.m.position.set(x,900-y,0);f.m.rotation.z=R0});f.upd(0)}gfxHalo(x,y,s*1.7,c,.16,.16)}
function gfxGoo(m,c){for(let i=0;i<(m.boss||m.elite?56:22);i++){let a=Math.random()*Math.PI*2,q=(m.elite?380:270)*(.3+Math.random());gfxSpark(m.x+Math.cos(a)*14,m.y-m.mid*m.r+Math.sin(a)*14,Math.random()<.25?'#ffffff':c,Math.cos(a)*q,-Math.abs(Math.sin(a))*q-90,{hard:1,k:1,s:4+Math.random()*7,g:1100,floor:m.y-4,life:.7+Math.random()*.6})}
 for(let i=0;i<10;i++)gfxSpark(m.x,m.y-m.mid*m.r,c,(Math.random()-.5)*520,-Math.random()*420);gfxHalo(m.x,m.y-m.mid*m.r,170*m.r+40,c,.28,.2)}
// ---------- 接手命中與繪圖 ----------
{const _hit=hit;hit=function(m,s,scale){let h0=m.h,n0=damage.length,dead0=m.dead;_hit(m,s,scale)
  if(!GFX.on||!GFX.ok||h0<=0||hitN>40)return
  let died=m.h<=0,yy=m.y-m.mid*m.r,c=s.color||s.c||GFX_WK[heroWK()]||'#ffd27a';if(c.length<7)c='#ffd27a';c=c.slice(0,7)
  let D0=damage.slice(n0).find(o=>o.dmg)
  if(s.k!==-2||died){gfxStar(m.x-Math.sign(m.x-x||1)*14*m.r,yy,D0&&D0.crit?'#ffb03a':c,(D0&&D0.crit?105:74)*Math.min(1.5,m.r));for(let i=0;i<(D0&&D0.crit?12:6);i++)gfxSpark(m.x,yy,D0&&D0.crit?'#ffb03a':c,(Math.sign(m.x-x)||1)*(120+Math.random()*320),(Math.random()-.6)*340);m.flash=Math.max(m.flash||0,clock+.06);if(typeof stop!=='undefined'&&s.k<0)stop=Math.max(stop,D0&&D0.crit?.075:.035)}
  // 傷害數字：拆成兩個往上疊
  if(D0&&D0.n>1){let busy=new Set(damage.filter(o=>o.sm&&clock-o.t<.5).map(o=>o.sm)).size>2;if(clock-(m.nsT||-9)>.55)m.ns=0;m.nsT=clock;let a=Math.max(1,Math.round(D0.n*(.44+Math.random()*.12)));const put=(o,n)=>{m.ns=(m.ns||0)%(busy?2:5)+1;o.sml=busy;for(let i=damage.length-1;i>=0;i--)if(damage[i].sm===m&&damage[i].st===m.ns&&damage[i]!==o)damage.splice(i,1);Object.assign(o,{n,st:m.ns,sm:m,x:m.x,y:m.y-m.top*m.r-16})};let b={...D0},rest=D0.n-a;if(busy)put(D0,D0.n);else{put(D0,a);put(b,Math.max(1,rest));b.t=clock+.045;damage.push(b)}}
  if(died)gfxGoo(m,(kindCol[m.type]||c).slice(0,7))}}
function gfxTick(){
 // 普攻：出手那一刻甩一道大月牙
 if(motion&&motion.hit&&motion!==GFX.lastMo){GFX.lastMo=motion;if(motion.kind<5&&!isShooter()){let k=motion.kind,c=GFX_WK[heroWK()]||'#ffb03a';gfxMoon(x,y-56,dir,[128,132,140,170,150][k],c,[.35,-.35,0,.5,.5][k],k===3)}}
 for(const e of echoes)if(!GFX.ech.has(e)){GFX.ech.add(e);if(Math.abs(e.to-e.x)>150)gfxStreak(e.x,e.to,e.y,dashSkCol())}
 for(const b of beams)if(!GFX.bm.has(b)){GFX.bm.add(b);let c=(b.col||'#ffd23a').slice(0,7);for(const dy of [-b.h*.45,b.h*.45]){gfxBolt(b.x0,b.y+dy,b.x1,b.y+dy,c,.55,10);let f=gfxAdd(new GFX.T.PlaneGeometry(1,1),c,.9,.32,u=>{f.m.scale.set(Math.abs(b.x1-b.x0),26*(1-u),1);f.m.position.set((b.x0+b.x1)/2,900-b.y-dy,0)});f.upd(0)}for(let i=0;i<60;i++)gfxSpark(b.x0+(b.x1-b.x0)*Math.random(),b.y+(Math.random()-.5)*b.h,c,(Math.random()-.5)*160,(Math.random()-.5)*160)}}
const dashSkCol=()=>{let S=skills[active];return motion&&motion.kind>=5&&S?S[2].slice(0,7):GFX_WK[heroWK()]||'#8ad0ff'}
{const _draw=draw;draw=function(){_draw();gfxFrame()}}
function gfxFrame(){
 if(!GFX.ok){if(R3)gfxInit();if(!GFX.ok)return}
 let show=GFX.on&&!portrait,night=GFX.on&&gfxNight();GFX.cv.style.display=show?'':'none';GFX.dusk.style.opacity=night?1:0
 for(const [l,i,c] of GFX.lights){l.intensity=night?i*.7:i;l.color.copy(c);if(night)l.color.lerp(GFX.col.set('#8fa8ff'),.42)}
 if(!show)return
 // 連續 90 格平均低於約 38 fps 就降一級發光解析度
 let now=performance.now(),dt=now-GFX.pt;GFX.pt=now;if(dt<200){GFX.ft+=dt;if(++GFX.n>=90){if(GFX.ft/GFX.n>26&&GFX.q>.4)GFX.q*=.7;GFX.n=GFX.ft=0}}
 GFX.size();gfxTick();GFX.cam.position.x=viewOffset
 GFX.fx=GFX.fx.filter(f=>{let u=(clock-f.t)/f.life;if(u<1&&u>=0){f.m.material.opacity=f.o*Math.min(1,(1-u)*1.6);f.upd&&f.upd(u);return true}GFX.sc.remove(f.m);f.m.geometry.dispose();f.m.material.dispose();return false})
 let i=0;const P=(px,py,s,c,k,h)=>{if(i>=GFX.N||px<viewOffset-s||px>viewOffset+VW+s)return;GFX.m4.makeScale(s,s,1);GFX.m4.setPosition(px,900-py,0);GFX.dots.setMatrixAt(i,GFX.m4);GFX.dots.setColorAt(i,GFX.col.set(c).multiplyScalar(k));GFX.hard.array[i]=h?1:0;i++}
 // 飛行物與地圖光源的光暈
 for(const s of spells){let c=(s.color||'#ffd27a').slice(0,7);P(s.x,s.y,(s.r||16)*3.4,c,.55);P(s.x,s.y,(s.r||16)*1.1,'#ffffff',1.1);if(Math.random()<.5)gfxSpark(s.x,s.y,c,-Math.cos(s.a||0)*90+(Math.random()-.5)*70,(Math.random()-.5)*70,{life:.3+Math.random()*.3})}
 for(const r of skRain){let u=(clock-r.t0)/r.dur;if(u>0&&u<1)P(r.sx+(r.x-r.sx)*u,r.sy+(r.y-r.sy)*u,r.big?90:52,(r.col||'#ffd27a').slice(0,7),.7)}
 for(const r of rings){let u=(clock-r.t)/.4;if(u>=0&&u<1)P(r.x,r.y,(r.r||80)*1.5,(r.c||'#ffffff').slice(0,7),.28*(1-u))}
 if(night){for(const q of maps[mapId].portals||[])P(q.x,618,230,'#5ab0ff',.4);P(x,y-60,250,'#ffca8a',.1);for(let k=0;k<26;k++){let fx0=(k*397+Math.sin(clock*.5+k)*60)%maps[mapId].width,fy=470+(k*53)%200+Math.sin(clock*1.3+k*2)*18,b=.5+.5*Math.sin(clock*2.2+k*1.7);P(fx0,fy,5,'#dcff8a',1.8*b);P(fx0,fy,34,'#a8ff6a',.22*b)}}
 GFX.sp=GFX.sp.filter(p=>clock-p.t<p.life);for(const p of GFX.sp){let a=clock-p.t,q=a/p.life;if(p.halo){P(p.x,p.y,p.s*(.8+.3*q),p.c,p.k*(1-q));continue}let e=1-a*.4,px=p.x+p.vx*a*e,py=p.y+p.vy*a*e+p.g*a*a/2;if(p.floor&&py>p.floor)py=p.floor-Math.abs(Math.sin(a*11))*9*(1-q);P(px,py,p.s*(p.hard?Math.min(1,(1-q)*3):1-q*.6)*(p.hard?1:1.9),p.c,p.k*(p.hard?Math.min(1,(1-q)*3):1-q),p.hard)}
 GFX.dots.count=i;GFX.dots.instanceMatrix.needsUpdate=true;GFX.dots.instanceColor.needsUpdate=true;GFX.hard.needsUpdate=true
 GFX.render()}
function gfxToggle(){GFX.on=!GFX.on;try{localStorage.setItem('blue-glow',GFX.on?'1':'0')}catch{}}
{const _h=dgFxHTML;dgFxHTML=function(){return _h()+'<div class="settings-card"><div class="settings-line"><b>發光打擊特效</b><button class="'+(GFX.on?'cta':'ghost')+'" data-glow>'+(GFX.on?'開啟中':'已關閉')+'</button></div><small>刀光、閃電與命中的光暈。手機會卡的話可以關掉。</small></div>'}}
