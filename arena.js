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
// Connected valley, with the shrine at the origin.
const walls=[]
function house(x,z,c){
 walls.push([x,z,3.6])
 prop(2,0xffe1a5,x,2,z,6,4,5)
 for(let s of [-1,1]){
  prop(2,c,x+s*1.73,5,z,4.5,.46,6.7,0,-s*.58)
  for(let d of [-1,1]){
   prop(2,0x734732,x+s*2.9,2,z+d*2.48,.32,4.3,.32)
   prop(2,0x81442b,x+s*1.93,2,z+d*2.54,1.45,1.7,.14)
   for(let i of [-1,1])prop(2,0xffc965,x+s*1.93+i*.3,2,z+d*2.63,.49,1.26,.13)
  }
 }
 for(let i=0;i<8;i++)prop(2,0xcb8953,x,4+i*.22,z,6-i*.76,.24,5)
 prop(2,0x805035,x,1.3,z+2.55,1.6,2.6,.2)
 prop(0,0xffbf32,x+.45,1.2,z+2.71,.14,.14,.14)
 prop(2,0x995c43,x+2,5,z-1,1,3,1)
 prop(2,0xf1bb74,x+2,6.53,z-1,1.3,.25,1.3)
}
for(let s of [-1,1]){
 house(9*s,75,s===1?0x467ba5:0xc34e39);house(14*s,65,s===1?0xc34e39:0x32746b)
 house(9*s,86,0x467ba5)
 for(let i=0;i<11;i++){
  let z=62+i*1.3
  prop(1,0xa56c3b,s*5,.53,z,.13,1.1,.13)
  prop(2,0xc8894d,s*5,.66,z,.12,.21,1.4)
 }
 for(let z of [16,27,58,73,82]){
  prop(1,0x76472e,4*s,1.36,z,.12,2.72,.12)
  prop(1,0xffce60,4*s,2.9,z,.42,.8,.42)
  prop(1,0x435452,4*s,3.38,z,.55,.26,.55)
 }
}
for(let i=0;i<270;i++){
 let a=rand()*tau,x=i<115?sin(a)*24:(i%2?1:-1)*(27+rand()*9),z=i<115?cos(a)*24:rand()*115-16
 if(i<115&&z>0)continue
 let h=6+rand()*9
 prop(1,0x684336,x,h*.44,z,.82,h,1,a,.08)
 for(let j=0;j<3;j++)prop(0,[0x286959,0x5c9e44,0x9ac645][j],x+sin(j*4)*2,h+j-3,z+cos(j*4)*2,4,3,4,a)
 prop(0,0x387e55,x,1,z,3,2,3,a)
}
for(let i=0;i<26;i++){
 let x=(i%2?1:-1)*(7+rand()*14),z=18+rand()*41
 if(x<0&&z>32&&z<51)continue
 if(x>0&&z<34)continue
 let h=3+rand()*4
 prop(1,0xffdfb6,x,h*.38,z,.45,h*.8,.54)
 prop(0,i%3?0xe97738:0xb73945,x,h*.78,z,h*.47,h*.27,h*.47)
 for(let j=0;j<6;j++)prop(0,0xffe7b8,x+cos(j)*h*.33,h*.94,z+sin(j)*h*.33,.32,.2,.32)
 walls.push([x,z,.85])
}
for(let i=0;i<4900;i++){
 let x=rand()*50-25,z=rand()*108-16
 if(Math.abs(x)<3||hypot(x,z)<11)continue
 prop(3,i%2?0x6d9b39:0x96bb46,x,.11,z,.1,.23,.09,0,rand()-.5)
 if(i%4===0)prop(0,i%3?0xffdf65:0xfffaf0,x,.28,z,.13,.1,.13)
}
for(let i=0;i<20;i++){
 let a=i*tau/20,x=sin(a)*13,z=cos(a)*13
 if(Math.abs(x)<5&&z>0)continue
 let h=2+rand()*4
 prop(2,0xa6a18d,x,h/2,z,1.5,h,1.5,a)
 prop(2,0x658547,x,h,z,2,.44,2,a)
 prop(3,0x49eddf,x,h+1,z,.43,1,.43)
 walls.push([x,z,1.4])
}
for(let i=0;i<13;i++){
 prop(0,0x657977,-24,2,31+i*1.55,3,3+rand()*4,2)
 prop(0,0x756250,14+i*.94,1.1,19,2,2+rand()*3,2)
}
for(let s of [-1,1])prop(2,0x764733,18+s*2.3,2,21, .65,4,.7)
prop(2,0x935938,18,4,21,6,.65,.86)
prop(2,0x272036,18,1.86,20.5,4,3.72,.22)
for(let i=0;i<6;i++)prop(2,0x966444,18,.05,21+i,3,.12,.3)
for(let x of [5,-5]){
 prop(2,0xb3a889,x,3,14,1.5,6,1.5)
 prop(3,0xffbb32,x,6.8,14,.75,1.55,.75)
}
prop(2,0xbeb496,0,5.8,14,12,.86,2)
for(let i=0;i<12;i++)prop(2,0xb88b56,0,.115,38+i*.56,7,.21,.52)


for(let k=0;k<4;k++){
 let b=batches[k],m=new T.InstancedMesh(geos[k],new T.MeshLambertMaterial(),b.length)
 m.material.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n if(length(instanceMatrix[3].xyz-cameraPosition)<4.4 && instanceMatrix[3].y>1.4) gl_Position=vec4(2.,2.,2.,1.);')
 }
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
 return v.sub(pos).clampLength(0,15).add(pos)
}
function animateMagic(){
 let b=0,j=0
 function arrow(a,d,u,k){
  if(u<0||u>1||b>=bolts.length)return
  let m=bolts[b++];m.visible=true;m.position.lerpVectors(a,d,u)
  m.quaternion.setFromUnitVectors(up,a.clone().sub(d).normalize());m.scale.setScalar(k)
 }
 for(let f of fx){
  let age=t-f.time;if(age<0)continue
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
 let [a,b]=core();if(stage&&new V(0,2.9,0).project(cam).z<1){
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
 }
 for(let i=0;i<42;i++){
  let k=i*2.4+t*.07,r=5+i%9,v=new V(r*sin(k),.3+(i*.73+t*.35)%5,r*cos(k)).add(pos)
  if(v.clone().project(cam).z>1)continue
  let [x,y]=project(v.x,v.y,v.z);shine(x,y,H*.009*(1+.4*sin(i+t*3)),'#ffda6e')
 }
 for(let f of fx){
  let u=t-f.time;if(u<0)continue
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

const ground=flat(new T.PlaneGeometry(110,150),0x91bc5c);ground.position.set(0,-.05,36)
const trail=flat(new T.PlaneGeometry(5.7,72),0xdcc489);trail.position.set(0,-.02,53)
const water=flat(new T.PlaneGeometry(55,5.8),0x42b8bf);water.position.set(0,.015,41)
const falls=[]
for(let i=0;i<19;i++){
 let f=part(scene,new T.BoxGeometry(.6,7,.32),i%2?0x91ecff:0x55cfe2,-21,3.3,38+i*.32);falls.push(f)
}
const barrier=part(scene,new T.BoxGeometry(9,5.5,.15),0x47ffdd,0,2.75,14)
Object.assign(barrier.material,{transparent:true,opacity:.28,depthWrite:false})
const guide=Cat.build({kind:'mage',job:'mage',tier:1,eq:{}});guide.ph=0;scene.add(guide.root)
const geoCache={},mobs=[],drops=[],chests=[]
const labels={pear:'蜜梨怪',bee:'金蜂',slime:'溪流史萊姆',shroom:'紅菇',bat:'礦坑蝙蝠',wisp:'星火精靈'}
function pack(type,x,z,count,elite=false){
 if(!geoCache[type])geoCache[type]=mobModel(type,false)
 for(let i=0;i<count;i++){
  const m=geoCache[type].clone(),home=new V(x+(i-(count-1)/2)*2.18,0,z+(i%2)*2)
  m.scale.setScalar(elite?.027:.016);scene.add(m)
  let shadow=flat(new T.CircleGeometry(elite?1.18:.62,14),0x203622,.28)
  mobs.push({type,m,home,elite,shadow,max:elite?420:type==='pear'?72:112})
 }
}
pack('pear',0,58,4);pack('bee',-11,52,3);pack('slime',1,46,4);pack('shroom',-4,32,4);pack('bat',16,26,3);pack('wisp',2,23,3);pack('shroom',0,21,1,true)
for(let [x,z] of [[-16,43],[18,23],[9,55]]){
 let box=new T.Group();scene.add(box);box.position.set(x,0,z)
 part(box,new T.BoxGeometry(1.8,1.18,1.1),0x944327,0,.63,0)
 for(let dx of [-.64,0,.64])part(box,new T.BoxGeometry(.19,1.28,1.2),0xffb940,dx,.66,0)
 part(box,new T.BoxGeometry(1.86,.14,1.26),0xffdd70,0,.8,0)
 chests.push({box,x,z})
}
const hidden={type:'bat',home:new V(17,0,27),elite:true,secret:true,max:620,m:mobModel('bat',true),shadow:flat(new T.CircleGeometry(1.3,24),0x302231,.33)}
hidden.m.scale.setScalar(.031);scene.add(hidden.m);mobs.push(hidden)
const orbGeo=new T.OctahedronGeometry(.36),colors=[0x8cf2ff,0xd18dff,0xffc849],orbMats=colors.map(color=>new T.MeshBasicMaterial({color}))
const slotNames=['弓','護符','靴'],gemNames=['爆裂','冰凍','汲取','回音'],gemDesc=['傷害濺射附近敵人','小怪凍結 2 秒','每次命中回血 4','延遲追加 40% 傷害']
let special='',specialUntil=0
let gear,bag,gems,quest,kills,champ,yaw,jump,vy,look,nearby,stage,damageLabels=[],pickup,level,sp,rank
const dist=(x,z)=>hypot(x-pos.x,z-pos.z)
const power=()=>1+gear[0].value*.01+rank*.1
const maxhp=()=>100+gear[1].value
function spawnLoot(x,z,rare=0){
 let quality=Math.max(rare,Math.random()<.15?2:Math.random()<.42?1:0),slot=Math.floor(Math.random()*3)
 let item={slot,value:Math.floor((7+quality*9+Math.random()*8)*(slot===1?1.8:slot===2?.55:1)),name:['湛藍','紫晶','日耀'][quality]+slotNames[slot],quality}
 let m=new T.Mesh(orbGeo,orbMats[quality]);scene.add(m);m.position.set(x,.6,z);drops.push({m,item})
}
function pickupItem(item){
 if(item.value>gear[item.slot].value){gear[item.slot]=item;say('已裝備 '+describe(item))}
 else{bag++;say('分解 '+item.name+' · 碎片 +1')}
}
function describe(it){return it.name+' ＋'+it.value+['% 傷害',' 生命','% 移速'][it.slot]}
function ready(){return quest&&kills>=6&&champ}
function objective(){return !quest?'跟米菈交談':kills<6?'擊敗魔物 '+kills+' / 6':!champ?'擊敗菇王':'挑戰森林守衛'}
function destination(){
 if(!quest)return [0,77]
 if(ready())return [0,0]
 let a=mobs.filter(m=>m.hp>0&&!m.secret&&(kills<6||m.elite)).sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z))[0]
 return a?[a.x,a.z]:[0,21]
}
function interact(){
 if(!running||!nearby)return
 if(nearby==='guide'){
  if(!quest){quest=true;say('米菈：擊敗六隻魔物與菇王，解開遺跡封印！');until=t+4}
  else {life=maxhp();say('米菈恢復了你的生命')}
 }else{
  if(nearby.x===18){respawn(hidden);special='礦坑蝠王甦醒了！';specialUntil=t+3}
  nearby.box.visible=false;pickupItem(nearby.item);life=Math.min(maxhp(),life+24);spark(nearby.box.position,'#ffca54',22)
 }
 nearby=null
}
function respawn(a){
 a.hp=a.max;a.x=a.home.x;a.z=a.home.z;a.hit=a.ice=a.next=0;a.pull=null
}
function hurtMob(a,n){
 if(a.hp<=0)return
 n=Math.round(n);a.hp-=n;a.hit=t+.22
 damageLabels.push({x:a.x,y:a.elite?3.1:2,z:a.z,n,end:t+.76})
 spark(new V(a.x,1,a.z),'#ffd87e',10)
 if(a.hp<=0){
  a.back=t+24;kills++
  if(a.secret){sp+=2;spawnLoot(a.x+1,a.z,2);special='礦坑蝠王已倒下 · 技能點 +2';specialUntil=t+4}
  else if(a.elite)champ=true
  if(a.bounty){a.bounty=false;sp++;spawnLoot(a.x-1,a.z,1);special='懸賞完成 · 技能點 +1';specialUntil=t+4}
  if(kills%3===0){level++;sp++;life=Math.min(maxhp(),life+22)}
  spawnLoot(a.x,a.z,a.elite?2:0)
 }
}
function adventure(dt){
 jump=Math.max(0,jump+vy*dt);vy=jump?vy-dt*18:0
 pos.z=Math.min(89,Math.max(-10,pos.z));pos.x=Math.max(-21,Math.min(21,pos.x))
 if(!ready())pos.z=Math.max(14.9,pos.z)
 for(let [x,z,r] of walls){let d=dist(x,z);if(d<r&&d>.001){pos.x+=(pos.x-x)*(r-d)/d;pos.z+=(pos.z-z)*(r-d)/d}}
 if(pos.length()<4.5)pos.setLength(4.5)
 stage=pos.length()<13&&ready()
 if(!stage){warn=null;next=t+2.4}
 if(stage&&!look&&!stroke&&!keys.ArrowLeft&&!keys.ArrowRight){
  let diff=Math.atan2(pos.x,pos.z)-yaw
  yaw+=Math.atan2(sin(diff),cos(diff))*clamp(dt*4)
 }
 nearby=dist(0,77)<4?'guide':chests.find(c=>c.box.visible&&dist(c.x,c.z)<3.4)
 for(let a of mobs){
  if(a.hp<=0){if(t>a.back&&!a.elite&&dist(a.home.x,a.home.z)>10)respawn(a);continue}
  if(a.pull){a.x+=(a.pull.x-a.x)*clamp(dt*10);a.z+=(a.pull.z-a.z)*clamp(dt*10);if(t>a.pull.until)a.pull=null}
  else if(t>a.ice){
   let d=dist(a.x,a.z),chase=d<10&&pos.z<68&&pos.z>14
   let dx=(chase?pos.x:a.home.x+sin(t+a.home.z))-a.x,dz=(chase?pos.z:a.home.z)-a.z
   let k=Math.min(1,dt*(a.elite?2:1.28)/(hypot(dx,dz)||1))
   if(!chase||d>1.5){a.x+=dx*k;a.z+=dz*k}
   else if(t>a.next&&dash<=0&&jump<.55){life-=a.elite?12:4;a.next=t+1.8;say(labels[a.type]+' 攻擊！')}
  }
 }
 for(let i=drops.length-1;i>=0;i--){
  let d=drops[i],p=d.m.position;p.y=.74+sin(t*4+i)*.16;d.m.rotation.y=t*2
  if(dist(p.x,p.z)<3.6){pickupItem(d.item);scene.remove(d.m);drops.splice(i,1)}
 }
}
function tangent(){return new V(sin(yaw),0,cos(yaw))}
function hop(){if(running&&jump===0&&vy===0)vy=7}
function mapView(){
 let w=Math.min(138,H*.26),s=w/114,x=W-w*.66-14,y=H*.14
 ctx.save();ctx.translate(x,y);ctx.fillStyle='#143c38cf';ctx.strokeStyle='#ffe2a6';ctx.lineWidth=1.6
 ctx.beginPath();ctx.roundRect(-w*.33,0,w*.66,w,12);ctx.fill();ctx.stroke()
 ctx.scale(s,s);ctx.translate(0,16)
 ctx.fillStyle='#6acbd4';ctx.fillRect(-25,22+16,50,6)
 function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=c;ctx.fill()}
 dot(0,0,5,'#ff8059');dot(0,77,3,'#ffdb81')
 for(let a of mobs)if(a.hp>0)dot(a.x,a.z,a.elite?3.6:1.5,a.elite?'#ff64b3':a.bounty?'#f9ff64':'#ff9476')
 for(let c of chests)if(c.box.visible)dot(c.x,c.z,2.6,'#ffe36c')
 let [tx,tz]=destination();ctx.strokeStyle='#fff';ctx.beginPath();ctx.arc(tx,tz,6,0,tau);ctx.stroke()
 ctx.translate(pos.x,pos.z);ctx.rotate(-yaw);ctx.fillStyle='#61fff0';ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4,4);ctx.lineTo(-4,4);ctx.fill();ctx.restore()
}
function floating(x,y,z,msg,color){
 let v=new V(x,y,z).project(cam)
 if(v.z>1||v.z<0||Math.abs(v.x)>1)return
 text(msg,(1+v.x)*W/2,(1-v.y)*H/2,color)
}
function worldHud(){
 $('boss').hidden=!stage;$('mission').hidden=stage
 let zone=pos.z>64?'嫩芽村':pos.z>48?'蜜梨林':pos.z>35?'飛瀑溪谷':pos.x>11?'星砂礦坑':pos.z>14?'巨菇林':'守衛遺跡'
 $('mission').textContent=zone+'　'+objective()
 $('level').textContent='Lv.'+level
 $('bag').textContent='配裝'+(sp?' +'+sp:'')
 $('use').hidden=!nearby
 $('use').textContent=nearby==='guide'?(quest?'恢復生命':'接取委託'):'開啟寶箱'
 if(specialUntil>t)text(special,W/2,H*.26,'#ffe684')
 if(dist(0,77)<16)floating(0,2.15,77,'米菈 '+(quest?'✚':'！'),'#fff497')
 if(dist(0,14)<20&&!ready())floating(0,3,14,'封印中 · '+objective(),'#bdfff4')
 for(let a of mobs)if(a.hp>0&&dist(a.x,a.z)<15){
  let [x,y]=project(a.x,a.elite?2.88:1.84,a.z)
  if(new V(a.x,1,a.z).project(cam).z>1)continue
  if(a.elite||a.bounty)text(a.secret?'礦坑蝠王':a.bounty?'★ 懸賞目標':'菇王 ◆ 精英',x,y-9,'#ffe888')
  ctx.fillStyle='#4c3032';ctx.fillRect(x-24,y,48,6);ctx.fillStyle=a.ice>t?'#6defff':a.elite?'#ffa33c':'#ef6660';ctx.fillRect(x-23,y+1,46*a.hp/a.max,4)
 }
 for(let c of chests)if(c.box.visible&&dist(c.x,c.z)<14)floating(c.x,1.9,c.z,'寶箱','#ffe269')
 for(let d of drops){let p=d.m.position;if(dist(p.x,p.z)<9)floating(p.x,p.y+.78,p.z,d.item.name,['#a2ffff','#ecbdff','#ffdf68'][d.item.quality])}
 damageLabels=damageLabels.filter(o=>o.end>t)
 for(let o of damageLabels)floating(o.x,o.y+(.76-o.end+t)*1.65,o.z,o.n,'#fff194')
 mapView()
}


function size(){
 W=innerWidth;H=innerHeight;let d=Math.min(1.5,devicePixelRatio)
 ren.setPixelRatio(d);ren.setSize(W,H,false);canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0)
 cam.aspect=W/H;cam.fov=W<H?65:51;cam.updateProjectionMatrix();clearInput()
}
function clearInput(){keys={};look=null;stroke=stick=null;$('nub').style.transform=''}
function reset(){
 particles=[];recoil=-10;t=0;life=100;health=1200;pos=new V(0,0,80);velocity=new V();dash=cd=0;shot=-1;next=3;warn=null;fx=[];finished=false;until=0
 pitch=5.25;yaw=jump=vy=kills=bag=sp=rank=0;stage=quest=champ=false;level=1;damageLabels=[];gems=[0]
 gear=slotNames.map((name,slot)=>({name:'旅人'+name,value:0,slot}))
 for(let d of drops)scene.remove(d.m)
 drops.length=0
 for(let c of chests){c.box.visible=true;c.item={slot:Math.floor(Math.random()*3),name:'秘藏',value:25+Math.floor(Math.random()*10)};c.item.name+=slotNames[c.item.slot]}
 mobs.forEach(a=>{respawn(a);a.bounty=false})
 let options=mobs.filter(a=>!a.elite&&a.type!=='pear')
 options[Math.floor(Math.random()*options.length)].bounty=true
 hidden.hp=0;hidden.back=Infinity;specialUntil=0
 for(let a of adds){a.hp=90;a.pull=null;a.x=a.s*3.4;a.z=1;a.next=0}
 clearInput()
}
function project(x,y,z){let v=new V(x,y,z).project(cam);return [(1+v.x)*W/2,(1-v.y)*H/2]}
function view(){
 let f=tangent()
 cam.position.copy(pos).addScaledVector(f,7.8);cam.position.y=pitch
 cam.lookAt(pos.clone().addScaledVector(f,-5).setY(1.03));cam.updateMatrixWorld()
 poseCat(guide,pz({y:sin(t*3)*2}),1,0,0,.015,77);guide.yaw.rotation.y=0
 barrier.visible=!ready()
 falls.forEach((m,i)=>{m.position.y=2.78+.32*sin(t*8+i)})
 for(let a of mobs){
  a.m.visible=a.shadow.visible=a.hp>0&&dist(a.x,a.z)<33
  if(!a.m.visible)continue
  a.m.position.set(a.x,(a.type==='bee'||a.type==='bat'?.8:0)+.14*Math.abs(sin(t*4+a.x)),a.z)
  a.m.rotation.set(0,Math.atan2(pos.x-a.x,pos.z-a.z),a.hit>t?.22:a.ice>t?-.15:0)
  a.shadow.position.set(a.x,.04,a.z)
 }

 let aim=!!stroke||t-shot<.44
 let p=aim?kf(BW[0],stroke?.28:Math.min(1,.32+(t-shot)*1.55)):pz({aL:-.72,aR:-.4,lR:sin(phase)*velocity.length()*.105,lL:-sin(phase)*velocity.length()*.105,y:Math.abs(sin(phase))*3+sin(t*3),tail:.4})
 poseCat(cat,p,1,pos.x,jump,.014,pos.z);cat.yaw.rotation.y=yaw+pi;cat.spin.rotation.x=dash>0?-tau*(1-dash/.32):0
 boss.rotation.y=Math.atan2(pos.x,pos.z);boss.position.y=.06*sin(3*t)+(warn?.4*sin(pi*warn.left/1.55):0)
 adds.forEach(a=>{a.m.visible=stage&&a.hp>0;a.m.position.set(a.x,.22*Math.abs(sin(t*4)),a.z);a.m.rotation.y=Math.atan2(pos.x-a.x,pos.z-a.z)})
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
 let dx=(keys.KeyD?1:0)-(keys.KeyA?1:0)+(stick?.dx||0)
 let dz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+(stick?.dz||0)
 let f=tangent()
 return new V(f.z*dx+f.x*dz,0,-f.x*dx+f.z*dz).clampLength(0,1)
}
function roll(){
 if(!running||cd>0)return
 velocity=move();if(!velocity.length())velocity.set(cos(yaw),0,-sin(yaw))
 velocity.normalize().multiplyScalar(15);cd=1.45;dash=.32
}
function update(dt){
 t+=dt;cd-=dt;yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*2;
 for(let f of fx)if(f.resolve&&t>=f.due){f.resolve();f.resolve=null}
 if(health<=0){menu(true);return}
 if(dash>0)spark(pos.clone().setY(.4),'#5affda',2)
 dash-=dt
 if(dash<=0)velocity.lerp(move().multiplyScalar(6.5*(1+gear[2].value/100)),1-Math.exp(-dt*18))
 phase+=velocity.length()*dt*2
 pos.addScaledVector(velocity,dt)
 adventure(dt)
 if(life<=0){menu(true);return}
 if(!stage)return
 for(let a of adds){
  if(a.hp<=0){if(a.next<t){a.hp=90;a.pull=null;a.x=a.s*3;a.z=0}continue}
  let dx=pos.x-a.x,dz=pos.z-a.z,l=hypot(dx,dz)
  if(a.ice>t)continue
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
 let tap=p.length<2||p.every(q=>hypot(q[0]-p[0][0],q[1]-p[0][1])<12)
 let id=tap?'line':Ink.identify(p.map(([a,b])=>[a*850/H,b*850/H]))
 if(!['line','circle','spiral'].includes(id)){say('試試直線、圓圈或向內繞兩圈');return}
 if(t-shot<.42){say('拉弓中');return}
 shot=t
 let xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys)
 let X=Math.min(...xs)+w/2,Y=Math.min(...ys)+h/2
 const near=([a,b],r)=>{
  if(tap)return hypot(X-a,Y-b)<r*1.25
  if(id!=='line')return hypot((a-X)/(w*.52+r),(b-Y)/(h*.52+r))<=1
  return p.slice(1).some(([x,y],i)=>{let [l,k]=p[i],u=x-l,v=y-k,s=clamp(((a-l)*u+(b-k)*v)/(u*u+v*v||1));return hypot(l+s*u-a,k+s*v-b)<r})
 }
 let scale=H/(pos.length()+7)
 let point=core(),weak=stage&&!tap&&id==='line'&&near(point,scale*.66)
 let n=stage&&new V(0,2.9,0).project(cam).z<1&&(weak||near(point,scale*2.3))?(weak?145:tap?34:id==='circle'?108:id==='spiral'?54:60):0
 let victims=[...mobs,...(stage?adds:[])].filter(a=>a.hp>0&&dist(a.x,a.z)<16&&new V(a.x,1,a.z).project(cam).z<1&&near(project(a.x,a.elite?1.4:.87,a.z),H*(a.elite?1.7:1.06)/(7+dist(a.x,a.z))))
 let at=n?new V():target(X,Y)
 if(!n&&victims.length){at.set(0,0,0);for(let m of victims){at.x+=m.x;at.z+=m.z}at.divideScalar(victims.length)}
 let radius=Math.max(id==='spiral'?4:2.6,Math.min(6,w/H*8))
 if(id==='spiral')for(let m of [...mobs,...(stage?adds:[])])if(m.hp>0&&!victims.includes(m)&&hypot(m.x-at.x,m.z-at.z)<radius+2&&dist(m.x,m.z)<16)victims.push(m)
 if(id==='line'){
  if(n)at.copy(pos).normalize().multiplyScalar(1.7).setY(2.9)
  else if(victims.length)at.set(victims[0].x,1,victims[0].z)
 }
 let start=pos.clone().addScaledVector(tangent(),-.45).setY(.92+jump)
 let due=t+({line:.16,circle:.36,spiral:.22})[id],buff=power(),support=gems.slice()
 function strike(mult){
  let bossDamage=Math.round(n*buff*mult)
  if(bossDamage&&stage){
   health-=bossDamage;recoil=t
   spark(pos.clone().normalize().multiplyScalar(1.75).setY(2.9),weak?'#ffbd45':'#39ffba',25)
  }
  let dmg=(tap?44:id==='spiral'?45:id==='circle'?92:118)*buff*mult
  for(let a of victims){
   if(a.hp<=0)continue
   if(id==='spiral')a.pull={x:at.x+(rand()-.5)*1.8,z:at.z+(rand()-.5)*1.8,until:t+.48}
   if(support.includes(1))a.ice=t+2
   if(a.home)hurtMob(a,dmg)
   else if((a.hp-=dmg)<=0)a.next=t+7
  }
  if(victims.length||bossDamage){
   if(support.includes(2))life=Math.min(maxhp(),life+4)
   if(support.includes(0)){
    spark(at,'#ff7638',26)
    for(let a of mobs)if(a.hp>0&&hypot(a.x-at.x,a.z-at.z)<3.7)hurtMob(a,dmg*.36)
   }
  }
  if(mult===1)say(weak?'核心命中！ '+bossDamage:n||victims.length?({line:'穿心箭',circle:'翠羽箭雨',spiral:'聚怪漩渦'})[id]+(bossDamage?'  '+bossDamage:''):'未命中')
 }
 fx.push({type:id,time:t,at,start,radius,due,resolve:()=>strike(1)})
 if(support.includes(3))fx.push({type:id,time:t+.29,at,start,radius,due:due+.29,resolve:()=>strike(.4)})
}
function equip(){
 clearInput();running=false;$('build').hidden=false
 $('items').innerHTML=gear.map(i=>'<div>'+describe(i)+'</div>').join('')
 $('points').textContent='技能 Lv.'+(rank+1)+'　可用點數 '+sp+'　碎片 '+bag
 $('up').disabled=sp===0;$('forge').disabled=bag<3
 $('links').innerHTML=gemNames.map((n,i)=>'<button data-i="'+i+'" class="'+(gems.includes(i)?'chosen':'')+'">'+(gems.includes(i)?'✓ ':'')+n+'毛球<small>'+gemDesc[i]+'</small></button>').join('')
}
$('links').onclick=e=>{
 let btn=e.target.closest('button');if(!btn)return
 let i=+btn.dataset.i
 if(gems.includes(i))gems=gems.filter(j=>j!==i)
 else{if(gems.length===2)gems.shift();gems.push(i)}
 equip()
}
$('up').onclick=()=>{if(sp){sp--;rank++;equip()}}
$('forge').onclick=()=>{if(bag>=3){bag-=3;gear[0].value+=5;equip()}}
$('bag').onclick=()=>{if(running)equip()}
$('back').onclick=()=>{$('build').hidden=true;play()}
$('use').onclick=interact;$('jump').onpointerdown=hop


function path(p,col,r=3){
 ctx.strokeStyle=col;ctx.lineWidth=r;ctx.beginPath();for(let a of p)ctx.lineTo(...a);ctx.stroke()
}
function text(s,x,y,c='#fffbd7'){
 ctx.font='900 '+Math.max(15,H*.032)+'px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#163c37';ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)
}
function hud(){
 ctx.clearRect(0,0,W,H);ctx.lineCap='round';ctx.lineJoin='round'
 $('hp').textContent=Math.max(0,life);$('life').style.width=Math.max(0,life)*100/maxhp()+'%'
 $('pct').textContent=Math.max(0,Math.ceil(health/12))+'%';$('blood').style.width=Math.max(0,health/12)+'%'
 $('roll').textContent=cd>0?cd.toFixed(1):'閃避'
 if(warn)text('離開紅圈！ '+warn.left.toFixed(1),W/2,H*.2,'#ffcf8a')
 if(until>t)text(note,W/2,H*.81)
 ctx.save();ctx.shadowBlur=10;ctx.shadowColor='#10edc9'
 worldHud();let [cx,cy]=core()
 if(stage&&new V(0,2.9,0).project(cam).z<1)for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(cx,cy,H*.044,k*pi/2+.25,k*pi/2+1.3);ctx.strokeStyle='#fff79a';ctx.lineWidth=2;ctx.stroke()}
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
 $('title').textContent=end?(health<=0?'蜜梨谷重現生機':'在村莊重新整裝'):'蜜梨谷'
 $('info').innerHTML=end?'擊敗 '+kills+' 隻魔物 · 等級 '+level+' · '+Math.floor(t)+' 秒':('到村口找米菈，擊敗魔物並挑戰森林守衛。<br>搖桿或 WASD 移動，右鍵拖曳或滑動「視角」轉向。<br>點怪射箭，畫圈下箭雨，畫螺旋聚怪。<br>小地圖白圈是目標，金點是寶箱，粉點是精英。<br>空白鍵閃避 · F 互動 · J 跳躍 · K 配裝<br>本次試玩獨立計算，重新整理會清除進度。')
 $('again').hidden=end||!t;$('go').disabled=false;$('go').textContent=end?(health<=0?'再玩一輪':'回村復活'):t?'繼續':'進入蜜梨谷'
}

function play(){if(finished){if(health<=0)reset();else{life=maxhp();pos.set(0,0,80);yaw=0;velocity.set(0,0,0);warn=null;stage=finished=false;fx=[];health=1200;dash=0}}running=true;$('sheet').hidden=true}
$('go').onclick=play;$('again').onclick=()=>{reset();play()};$('pause').onclick=()=>menu();$('roll').onpointerdown=roll
onkeydown=e=>{if(e.repeat)return;if(!$('build').hidden){if(['KeyK','Escape'].includes(e.code))$('back').click();return}
 if(running&&e.code==='KeyK'){equip();return}
 if(running&&e.code==='KeyJ')hop()
 if(running&&e.code==='KeyF')interact()
 if(e.code==='Escape'){running?menu():play();return}if(e.code==='Space'){e.preventDefault();roll()}keys[e.code]=1}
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
let pitch=5.25
function beginLook(e){if(!running)return;look={id:e.pointerId,x:e.clientX,y:e.clientY};e.target.setPointerCapture(e.pointerId)}
function turn(e){if(look?.id===e.pointerId){
 yaw-=(e.clientX-look.x)*5/H
 pitch=Math.max(2.5,Math.min(8,pitch+(e.clientY-look.y)*10/H))
 look.x=e.clientX;look.y=e.clientY
}}
$('look').onpointerdown=beginLook;$('look').onpointermove=turn;$('look').onlostpointercapture=()=>look=null
$('look').ondblclick=()=>{yaw=0;pitch=5.25}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{if(e.button===2){beginLook(e);return}if(!running||stroke||e.button!==0)return;canvas.setPointerCapture(e.pointerId);stroke={id:e.pointerId,p:[[e.clientX,e.clientY]]}}
canvas.onpointermove=e=>{turn(e);if(e.pointerId===stroke?.id&&stroke.p.length<800){
 let [a,b]=stroke.p.at(-1)
 if(hypot(e.clientX-a,e.clientY-b)>2)stroke.p.push([e.clientX,e.clientY])
}}
canvas.onpointerup=e=>{if(e.pointerId===stroke?.id){canvas.onpointermove(e);cast(stroke.p);stroke=null;hud()}}
canvas.onlostpointercapture=e=>{if(e.pointerId===look?.id)look=null;if(e.pointerId===stroke?.id)stroke=null}
onresize=size;size();reset();menu()
let prev=performance.now()
function loop(now){
 let dt=Math.min(.1,(now-prev)/1000);prev=now
 if(running)update(dt)
 view();hud();requestAnimationFrame(loop)
}
loop(prev)
})()
