const clamp=n=>Math.max(0,Math.min(n,1)),ease=n=>n*n*(3-2*n)
;(()=>{
const $=id=>document.getElementById(id),T=THREE,V=T.Vector3,pi=Math.PI,tau=pi*2,{sin,cos,hypot}=Math
const canvas=$('paint'),ctx=canvas.getContext('2d'),scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.1,85)
let ren
try{ren=new T.WebGLRenderer({canvas:$('world'),antialias:true})}catch{$('info').textContent='請用支援 WebGL 的瀏覽器開啟試玩場';return}
R3={T};Cat.init()
scene.background=new T.Color(0xffefba);scene.fog=new T.FogExp2(0xace8dc,.025)
scene.add(new T.HemisphereLight(0xfff6dc,0x98b9a2,2.1))
let sun=new T.DirectionalLight(0xffedc3,1.65);sun.position.set(-8,14,6);scene.add(sun)
let seed=31
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const geos=[new T.DodecahedronGeometry(1),new T.CylinderGeometry(.82,1,1,9),new T.BoxGeometry(),new T.OctahedronGeometry()]
const batches=geos.map(()=>[])
function prop(k,col,x,y,z,w,h,d,angle=0,tilt=0){
 let o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(0,angle,tilt);o.scale.set(w,h,d);o.updateMatrix();batches[k].push([o.matrix,new T.Color(col)])
}
for(let i=0;i<180;i++){
 let a=i*2.4,r=23+rand()*25,x=r*sin(a),z=r*cos(a),h=6+rand()*12
 prop(1,0x714939,x,h*.45,z,.6,h,1,a,.1)
 for(let j=0;j<4;j++)prop(0,[0x266c57,0x44983e,0x8abd33,0xadc947][j],x+sin(j*4)*2,h+j-3,z+cos(j*4)*2,4,3,4,a)
 prop(0,0x438945,x,1,z,3,2,3,a)
}
for(let i=0;i<46;i++){
 let a=i*tau/46,x=sin(a)*20,z=cos(a)*20
 if(i%4===0){
  for(let j=0;j<5;j++)prop(2,j===4?0x678b41:0xaaa38a,x,j+.4,z,j===4?2:1.5,.96,j===4?2:1.5,a)
  prop(3,0x62ffe0,x,6,z,.48,1,.48)
 }
 prop(0,0x708d79,x,.15,z,1.7,1+rand(),1.4,a)
 prop(0,0x87b738,x,.94,z,1.65,.85,1.5,a)
}
for(let i=0;i<3000;i++){
 let a=rand()*tau,r=Math.sqrt(rand())*13,x=sin(a)*r,z=cos(a)*r
 if(r<11)continue
 prop(3,0x72a33a,x,.15,z,.14,.48,.13,a,rand()-.5)
 if(i%3===0)prop(0,i%2?0xffbc55:0xfffada,x,.42,z,.16,.12,.16)
}
for(let i=0;i<150;i++){
 let a=i*2.4,r=13+rand()*3,x=sin(a)*r,z=cos(a)*r
 if(i%6===0){
  for(let j=0;j<3;j++)prop(3,[0x2e9f92,0x37dcb6,0xa2ffec][j],x+j*.38,.45,z,.31,1+rand(),.34,a,j*.3-.3)
 }else prop(0,i%3?0x3b9665:0x9fc947,x,.31,z,.84,.63,.7,a)
}
for(let k=0;k<4;k++){
 let b=batches[k],m=new T.InstancedMesh(geos[k],new T.MeshLambertMaterial(),b.length)
 b.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,col)});scene.add(m)
}
function flat(geo,col,opacity=1){
 let m=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,transparent:opacity<1,opacity,depthWrite:opacity===1}))
 m.rotation.x=-pi/2;scene.add(m);return m
}
// Painted grass, mossy stonework and dappled light share one ground texture.
function surface(){
 const tile=document.createElement('canvas');tile.width=tile.height=1536
 let g=tile.getContext('2d');g.translate(768,768);g.scale(44,44)
 let sky=g.createRadialGradient(-1,1,1,0,0,17)
 sky.addColorStop(0,'#dbdb87');sky.addColorStop(.58,'#95bb56');sky.addColorStop(1,'#296651')
 g.fillStyle=sky;g.fillRect(-18,-18,36,36)
 for(let i=0;i<430;i++){
  let x=rand()*34-17,y=rand()*34-17,r=rand()*3+.5
  let shadow=g.createRadialGradient(x,y,0,x,y,r)
  shadow.addColorStop(0,i%3?'#205a4530':'#fff5a650');shadow.addColorStop(1,'#ffffff00')
  g.fillStyle=shadow;g.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let [r,n,w] of [[3.1,24,.53],[5.8,44,.28],[10.7,60,.55],[11.4,60,.75]]){
  g.lineWidth=w
  for(let i=0;i<n;i++){
   g.strokeStyle=['#d9c99d','#e1d5a7','#c9c396','#bcbb91'][i%4]
   g.beginPath();g.arc(0,0,r,tau*i/n+.003,tau*(i+1)/n-.003);g.stroke()
  }
 }
 for(let i=0;i<38000;i++){
  g.fillStyle=i%2?'#26604028':'#fff9c73d';g.fillRect(rand()*34-17,rand()*34-17,.03+rand()*.09,.038)
 }
 const tex=new T.CanvasTexture(tile);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,ren.capabilities.getMaxAnisotropy())
 const m=flat(new T.PlaneGeometry(34.91,34.91),0xffffff);m.material.map=tex
}
surface()

for(let r of [10.8,11,6])flat(new T.RingGeometry(r,r+.07,100),0xfff0ab,.78).position.y=.022
const red=flat(new T.CircleGeometry(1,64),0xff3033,.44),rim=flat(new T.RingGeometry(.95,1,64),0xff583a)
const cat=Cat.build({kind:'archer',job:'starshot',tier:1,eq:{},rar:2});cat.ph=0;scene.add(cat.root)
const boss=mobModel('golem',true);boss.scale.setScalar(.036);scene.add(boss)
const adds=[-1,1].map(s=>{let m=mobModel('shroom',false);scene.add(m);m.scale.setScalar(.018);return {m,s}})
const shadows=[1.95,.58,.65,.65].map(r=>flat(new T.CircleGeometry(r,32),0x294425,.36))
let W,H,t,life,health,pos,velocity,dash,cd,shot,next,warn,stroke,stick,keys={},running=false,finished=false,fx=[],note='',until=0,phase=0
// Reusable effects stay in world space while the camera orbits.
const bolts=[],up=new V(0,1,0),ray=new T.Raycaster()
function part(parent,geo,color,x,y,z){
 let m=new T.Mesh(geo,new T.MeshBasicMaterial({color}));m.position.set(x,y,z);parent.add(m);return m
}
for(let j=0;j<28;j++){
 const g=new T.Group();scene.add(g)
 part(g,new T.ConeGeometry(.13,.44,5),0xffef91,0,-.21,0).rotation.z=pi
 part(g,new T.CylinderGeometry(.027,.043,1.75,5),0xf3ffff,0,.88,0)
 const tail=part(g,new T.CylinderGeometry(.005,.09,2.8,6),0x28ffd7,0,1.42,0)
 Object.assign(tail.material,{transparent:true,opacity:.64,depthWrite:false,blending:T.AdditiveBlending})
 bolts.push(g)
}
const glyph=document.createElement('canvas');glyph.width=glyph.height=512
const gc=glyph.getContext('2d');gc.translate(256,256);gc.strokeStyle='#fff';gc.lineWidth=4;gc.shadowColor='#fff';gc.shadowBlur=9
for(let r of [172,188,231]){gc.beginPath();gc.arc(0,0,r,0,tau);gc.stroke()}
for(let i=0;i<16;i++){
 gc.rotate(pi/8);gc.beginPath();gc.moveTo(0,193);gc.lineTo(12,212);gc.lineTo(0,226);gc.lineTo(-12,212);gc.closePath();gc.stroke()
 if(i%2===0){gc.beginPath();gc.moveTo(-54,153);gc.lineTo(0,95);gc.lineTo(54,153);gc.stroke()}
}
const glyphTex=new T.CanvasTexture(glyph)
const seals=Array.from({length:3},()=>{
 let m=flat(new T.PlaneGeometry(1,1),0xffffff,.8);m.material.map=glyphTex;return m
})
let recoil=-10,particles=[]
function spark(at,color,n){
 for(let i=0;i<n;i++){
  let a=rand()*tau,r=2+rand()*5
  particles.push({at:at.clone(),v:new V(cos(a)*r,rand()*6+1,sin(a)*r),color,born:t,life:.35+rand()*.36})
 }
 if(particles.length>160)particles.splice(0,particles.length-160)
}
function target(X,Y){
 ray.setFromCamera({x:2*X/W-1,y:1-2*Y/H},cam)
 let v=new V()
 if(!ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),v))return new V()
 return v.clampLength(0,11)
}
function animateMagic(){
 let b=0,j=0
 function arrow(a,d,u,k){
  if(u<0||u>1||b>=bolts.length)return
  let m=bolts[b++];m.visible=true;m.position.lerpVectors(a,d,u)
  m.quaternion.setFromUnitVectors(up,a.clone().sub(d).normalize());m.scale.setScalar(k)
 }
 for(let f of fx){
  let age=t-f.time
  if(f.type==='impact')continue
  if(f.type==='line'){arrow(f.start,f.at,age/.16,1.6);continue}
  let swirl=f.type==='spiral'
  if(j<seals.length){
   const seal=seals[j++];seal.visible=true;seal.position.copy(f.at);seal.position.y=.067
   seal.material.color.set(swirl?0xba83ff:0x55ffce);seal.material.opacity=clamp((1.1-age)*2)
   seal.rotation.z=age*(swirl?4:.8);seal.scale.setScalar(f.radius*2.35*(.65+.35*clamp(age*5)))
  }
  if(!swirl)for(let i=0;i<24;i++){
   let a=2.4*i,r=f.radius*Math.sqrt(i/24),end=f.at.clone().add(new V(r*cos(a),0,r*sin(a)))
   arrow(end.clone().add(new V(2,11,-1)),end,(age-.025*i)/.36,1)
  }
 }
 while(b<bolts.length)bolts[b++].visible=false
 while(j<seals.length)seals[j++].visible=false
}
function shine(x,y,r,c){
 let g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#ffffff');g.addColorStop(.23,c+'bb');g.addColorStop(1,c+'00')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function lightshow(){
 ctx.save();ctx.globalCompositeOperation='lighter'
 let [a,b]=core()
 if(t-recoil<.28){
  let f=1-(t-recoil)/.28
  ctx.globalAlpha=f;shine(a,b,H*.17,'#ffc66a')
  for(let k=0;k<8;k++){
   let theta=k*pi/4+.23,r=H*(.06+.13*(1-f))*(k%2?.68:1)
   path([[a+cos(theta)*r*.35,b+sin(theta)*r*.35],[a+cos(theta)*r,b+sin(theta)*r]],'#ffe283',f*4)
  }
  ctx.globalAlpha=1
 }
 shine(a,b,H*(.06+.009*sin(t*5)),health>600?'#20ffc2':'#ff7044')
 for(let i=0;i<42;i++){
  let k=i*2.4+t*.07,r=5+i%9,v=new V(r*sin(k),.3+(i*.73+t*.35)%5,r*cos(k))
  if(v.clone().project(cam).z>1)continue
  let [x,y]=project(v.x,v.y,v.z);shine(x,y,H*.009*(1+.4*sin(i+t*3)),'#ffda6e')
 }
 for(let f of fx){
  let u=t-f.time
  ctx.globalAlpha=clamp((1.1-u)*2)
  if(f.type==='impact'){
   let [x,y]=f.point;ctx.globalAlpha=clamp(1-u*2);ctx.strokeStyle='#ff8c35';ctx.lineWidth=6
   ctx.beginPath();ctx.ellipse(x,y,H*u*.65,H*u*.27,0,0,tau);ctx.stroke();continue
  }
  let pt=project(f.at.x,f.at.y,f.at.z)
  if(f.type==='line'){
   let s=project(f.start.x,f.start.y,f.start.z),v=clamp(u/.16)
   ctx.globalAlpha=clamp(1-u*2.4)
   let end=[s[0]+(pt[0]-s[0])*v,s[1]+(pt[1]-s[1])*v]
   path([s,end],'#ffad33',10);path([s,end],'white',3);shine(...end,H*.09,'#ffdd77')
  }else if(f.type==='spiral'){
   for(let k=0;k<3;k++){
    let curve=[]
    for(let n=0;n<=60;n++){
     let l=n/60,angle=l*7+u*10+k*tau/3,r=f.radius*(1-l*.89)
     curve.push(project(f.at.x+cos(angle)*r,l*2.35,f.at.z+sin(angle)*r))
    }
    path(curve,'#8945f6',8);path(curve,'#dac2ff',2)
   }
  }else if(u>.29){
   for(let i=0;i<24;i++){
    let dt=u-.36-i*.025
    if(dt<0||dt>.2)continue
    let r=f.radius*Math.sqrt(i/24),q=project(f.at.x+r*cos(2.4*i),.15,f.at.z+r*sin(2.4*i))
    shine(...q,H*.08*(1-dt*4),'#34ffb4')
   }
  }
 }
 particles=particles.filter(p=>t-p.born<p.life)
 for(let p of particles){
  let d=t-p.born,s=p.at.clone().addScaledVector(p.v,d);s.y-=9*d*d
  let q=project(s.x,s.y,s.z);ctx.globalAlpha=1-d/p.life
  path([q,project(s.x-p.v.x*.034,s.y-(p.v.y-18*d)*.034,s.z-p.v.z*.034)],p.color,2.4)
  shine(...q,H*.017,p.color)
 }
 ctx.restore()
}

function size(){
 W=innerWidth;H=innerHeight;let d=Math.min(1.5,devicePixelRatio)
 ren.setPixelRatio(d);ren.setSize(W,H,false);canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0)
 cam.aspect=W/H;cam.fov=W<H?65:51;cam.updateProjectionMatrix();clearInput()
}
function clearInput(){keys={};stroke=stick=null;$('nub').style.transform=''}
function reset(){
 particles=[];recoil=-10;t=0;life=100;health=1200;pos=new V(0,0,8);velocity=new V();dash=cd=0;shot=-1;next=3;warn=null;fx=[];finished=false;until=0
 for(let a of adds){a.hp=90;a.pull=null;a.x=a.s*3.4;a.z=1;a.next=0}
 clearInput()
}
function project(x,y,z){let v=new V(x,y,z).project(cam);return [(1+v.x)*W/2,(1-v.y)*H/2]}
function view(){
 let f=pos.clone().normalize(),right=new V(f.z,0,-f.x)
 cam.position.copy(pos).addScaledVector(f,7.4).addScaledVector(right,3.1);cam.position.y=3.95
 cam.lookAt(0,1.05,0);cam.updateMatrixWorld()
 let aim=!!stroke||t-shot<.44
 let p=aim?kf(BW[0],stroke?.28:Math.min(1,.32+(t-shot)*1.55)):pz({aL:-.72,aR:-.4,lR:sin(phase)*velocity.length()*.105,lL:-sin(phase)*velocity.length()*.105,y:Math.abs(sin(phase))*3+sin(t*3),tail:.4})
 poseCat(cat,p,1,pos.x,0,.014,pos.z);cat.yaw.rotation.y=Math.atan2(-pos.x,-pos.z);cat.spin.rotation.x=dash>0?-tau*(1-dash/.32):0
 boss.rotation.y=Math.atan2(pos.x,pos.z);boss.position.y=.06*sin(3*t)+(warn?.4*sin(pi*warn.left/1.55):0)
 adds.forEach(a=>{a.m.visible=a.hp>0;a.m.position.set(a.x,.22*Math.abs(sin(t*4)),a.z);a.m.rotation.y=Math.atan2(pos.x-a.x,pos.z-a.z)})
 ;[boss,cat.root,...adds.map(a=>a.m)].forEach((m,i)=>{shadows[i].position.set(m.position.x,.035,m.position.z);shadows[i].visible=m.visible})
 red.visible=rim.visible=!!warn
 if(warn)for(let m of [red,rim]){m.scale.setScalar(warn.r);m.position.set(warn.x,m===red?.046:.05,warn.z)}
 let kick=clamp(1-(t-recoil)/.32)
 boss.rotation.x=-.13*sin(kick*pi)+(warn?.09*sin(warn.left*4):0)
 boss.scale.set(.036*(1+kick*.035),.036*(1-kick*.055),.036)
 red.material.opacity=.33+.16*sin(t*14)
 animateMagic()
 ren.render(scene,cam)
}
function say(msg){note=msg;until=t+1.1}
function move(){
 let dx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+(stick?.dx||0)
 let dz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+(stick?.dz||0)
 let f=pos.clone().normalize()
 return new V(f.z*dx+f.x*dz,0,-f.x*dx+f.z*dz).clampLength(0,1)
}
function roll(){
 if(!running||cd>0)return
 velocity=move();if(!velocity.length())velocity.set(pos.z,0,-pos.x)
 velocity.normalize().multiplyScalar(15);cd=1.45;dash=.32
}
function update(dt){
 t+=dt;cd-=dt;
 for(let f of fx)if(f.resolve&&t>=f.due){f.resolve();f.resolve=null}
 if(health<=0){menu(true);return}
 if(dash>0)spark(pos.clone().setY(.4),'#5affda',2)
 dash-=dt
 if(dash<=0)velocity.lerp(move().multiplyScalar(5),1-Math.exp(-dt*18))
 phase+=velocity.length()*dt*2
 pos.addScaledVector(velocity,dt).clampLength(4.8,10.6)
 for(let a of adds){
  if(a.hp<=0){if(a.next<t){a.hp=90;a.pull=null;a.x=a.s*3;a.z=0}continue}
  let dx=pos.x-a.x,dz=pos.z-a.z,l=hypot(dx,dz)
  if(a.pull){a.x+=(a.pull.x-a.x)*clamp(dt*11);a.z+=(a.pull.z-a.z)*clamp(dt*11);if(t>a.pull.until)a.pull=null}
  else if(l>1){a.x+=dx/l*dt*.86;a.z+=dz/l*dt*.86}
  else if(a.next<t&&dash<=0){life-=5;a.next=t+2;say('蘑菇偷襲 −5')}
 }
 if(t>next&&!warn){warn={x:pos.x,z:pos.z,left:1.55,r:health<600?3.3:2.7}}
 if(warn&&(warn.left-=dt)<=0){
  if(hypot(pos.x-warn.x,pos.z-warn.z)<warn.r&&dash<=0){life-=24;say('重擊 −24')}else say('閃避成功')
  spark(new V(warn.x,.1,warn.z),'#ff8533',38);fx.push({type:'impact',point:project(warn.x,0,warn.z),time:t})
  warn=null;next=t+(health<600?1.25:2.2)
 }
 if(life<=0||health<=0)menu(true)
}
function core(){let f=pos.clone().normalize();return project(f.x*1.7,2.89+boss.position.y,f.z*1.7)}
function cast(p){
 let id=Ink.identify(p.map(([a,b])=>[a*850/H,b*850/H]))
 if(!['line','circle','spiral'].includes(id)){say('試試直線、圓圈或向內繞兩圈');return}
 if(t-shot<.48){say('拉弓中');return}
 shot=t
 let xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys)
 let X=Math.min(...xs)+w/2,Y=Math.min(...ys)+h/2
 const near=([a,b],r)=>{
  if(id!=='line')return hypot((a-X)/(w*.52+r),(b-Y)/(h*.52+r))<=1
  return p.slice(1).some(([x,y],i)=>{let [l,k]=p[i],u=x-l,v=y-k,s=clamp(((a-l)*u+(b-k)*v)/(u*u+v*v||1));return hypot(l+s*u-a,k+s*v-b)<r})
 }
 let point=core(),n=0,scale=H/(pos.length()+5)
 let weak=id==='line'&&near(point,scale*.63)
 if(weak||near(point,scale*2.1)){n=weak?145:id==='circle'?108:id==='spiral'?54:60}
 const victims=adds.filter(a=>a.hp>0&&(near(project(a.x,1,a.z),scale*1.1)||id==='spiral'&&n))
 let at=n?new V():target(X,Y)
 if(!n&&victims.length)at.set(victims[0].x,0,victims[0].z)
 if(id==='line'){
  if(n)at.copy(pos).normalize().multiplyScalar(1.7).setY(2.9)
  else if(victims.length)at.y=1
 }
 const start=pos.clone().addScaledVector(pos.clone().normalize(),-.45).setY(.92)
 const radius=Math.max(id==='spiral'?3:2,Math.min(6,w/scale*.55))
 const due=t+({line:.16,circle:.36,spiral:.22})[id]
 fx.push({type:id,time:t,at,start,radius,due,resolve(){
  if(n){
   health-=n;recoil=t
   spark(pos.clone().normalize().multiplyScalar(1.75).setY(2.9),weak?'#ffbd45':id==='circle'?'#39ffba':'#bc80ff',weak?38:19)
  }
  for(let a of victims){
   if(a.hp<=0)continue
   if(id==='spiral')a.pull={x:at.x+pos.x*.21+a.s,z:at.z+pos.z*.21,until:t+.48}
   a.hp-=id==='spiral'?40:100
   spark(new V(a.x,1,a.z),'#ffc15b',14)
   if(a.hp<=0)a.next=t+7
  }
  say(weak?'核心命中！ 145':n||victims.length?({line:'穿心箭',circle:'翠羽箭雨',spiral:'聚怪漩渦'})[id]+(n?'  '+n:''):'未命中')
 }})
}
function path(p,col,r=3){
 ctx.strokeStyle=col;ctx.lineWidth=r;ctx.beginPath();for(let a of p)ctx.lineTo(...a);ctx.stroke()
}
function text(s,x,y,c='#fffbd7'){
 ctx.font='900 '+Math.max(15,H*.032)+'px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#163c37';ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)
}
function hud(){
 ctx.clearRect(0,0,W,H);ctx.lineCap='round';ctx.lineJoin='round'
 $('hp').textContent=Math.max(0,life);$('life').style.width=Math.max(0,life)+'%'
 $('pct').textContent=Math.max(0,Math.ceil(health/12))+'%';$('blood').style.width=Math.max(0,health/12)+'%'
 $('roll').textContent=cd>0?cd.toFixed(1):'閃避'
 if(warn)text('離開紅圈！ '+warn.left.toFixed(1),W/2,H*.2,'#ffcf8a')
 if(until>t)text(note,W/2,H*.81)
 ctx.save();ctx.shadowBlur=10;ctx.shadowColor='#10edc9'
 let [cx,cy]=core()
 for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(cx,cy,H*.044,k*pi/2+.25,k*pi/2+1.3);ctx.strokeStyle='#fff79a';ctx.lineWidth=2;ctx.stroke()}
 fx=fx.filter(f=>t-f.time<1.1)
 ctx.shadowBlur=0;lightshow()
 ctx.shadowBlur=9
 if(stroke){
  let q=stroke.p.at(-1)
  path(stroke.p,'#18d8bd',7);path(stroke.p,'#fff',2)
  shine(...q,16,'#48ffdb')
  if(stroke.p.length>2){
   if(stroke.size!==stroke.p.length){
    stroke.size=stroke.p.length
    stroke.name=({line:'穿心箭',circle:'翠羽箭雨',spiral:'聚怪漩渦'})[Ink.identify(stroke.p.map(([x,y])=>[x*850/H,y*850/H]))]
   }
   if(stroke.name)text(stroke.name,Math.max(60,Math.min(W-60,q[0])),Math.max(45,q[1]-24))
  }
 }
 ctx.restore()
}
function menu(end=false){
 running=false;finished=end;clearInput();$('sheet').hidden=false
 $('title').textContent=end?(health<=0?'森林守衛已擊敗！':'挑戰失敗'):'森林試煉'
 $('info').innerHTML=(end?'戰鬥時間 '+t.toFixed(1)+' 秒<br>':'')+'左手搖桿或 WASD 移動，空白鍵閃避紅圈<br>用手指或滑鼠左鍵，在怪物身上畫圖<br>直線劃過胸口弱點 · 圈住敵人放箭雨<br>螺旋聚怪後再畫圈清場'
 $('again').hidden=end||!t;$('go').disabled=false;$('go').textContent=end?'再戰一次':t?'繼續':'開始挑戰'
}
function play(){if(finished)reset();running=true;$('sheet').hidden=true}
$('go').onclick=play;$('again').onclick=()=>{reset();play()};$('pause').onclick=()=>menu();$('roll').onpointerdown=roll
onkeydown=e=>{if(e.repeat)return;if(e.code==='Escape'){running?menu():play();return}if(e.code==='Space'){e.preventDefault();roll()}keys[e.code]=1}
onkeyup=e=>delete keys[e.code]
onblur=()=>{if(running)menu()}
const pad=$('pad')
pad.onpointerdown=e=>{if(stick)return;pad.setPointerCapture(e.pointerId);stick={id:e.pointerId};pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(stick?.id!==e.pointerId)return
 let b=pad.getBoundingClientRect(),a=e.clientX-b.x-b.width/2,c=e.clientY-b.y-b.height/2,l=Math.max(b.width*.32,hypot(a,c))
 stick.dx=a/l;stick.dz=c/l;$('nub').style.transform='translate('+stick.dx*65+'%,'+stick.dz*65+'%)'
}
pad.onlostpointercapture=()=>{stick=null;$('nub').style.transform=''}
canvas.onpointerdown=e=>{if(!running||stroke||e.button!==0)return;canvas.setPointerCapture(e.pointerId);stroke={id:e.pointerId,p:[[e.clientX,e.clientY]]}}
canvas.onpointermove=e=>{if(e.pointerId===stroke?.id&&stroke.p.length<800){
 let [a,b]=stroke.p.at(-1)
 if(hypot(e.clientX-a,e.clientY-b)>2)stroke.p.push([e.clientX,e.clientY])
}}
canvas.onpointerup=e=>{if(e.pointerId===stroke?.id){canvas.onpointermove(e);cast(stroke.p);stroke=null;hud()}}
canvas.onlostpointercapture=e=>{if(e.pointerId===stroke?.id)stroke=null}
onresize=size;size();reset();menu()
let prev=performance.now()
function loop(now){
 let dt=Math.min(.1,(now-prev)/1000);prev=now
 if(running)update(dt)
 view();hud();requestAnimationFrame(loop)
}
loop(prev)
})()
