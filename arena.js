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
for(let i=0;i<1600;i++){
 let a=rand()*tau,r=Math.sqrt(rand())*13,x=sin(a)*r,z=cos(a)*r
 if(r<11){prop(0,i%3?0xa0c95b:0xd1d579,x,0,z,.05+rand()*.32,.012,.13,a);continue}
 prop(3,0x72a33a,x,.15,z,.14,.48,.13,a,rand()-.5)
 if(i%3===0)prop(0,i%2?0xffbc55:0xfffada,x,.42,z,.16,.12,.16)
}
for(let k=0;k<4;k++){
 let b=batches[k],m=new T.InstancedMesh(geos[k],new T.MeshLambertMaterial(),b.length)
 b.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,col)});scene.add(m)
}
function flat(geo,col,opacity=1){
 let m=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,transparent:opacity<1,opacity,depthWrite:opacity===1}))
 m.rotation.x=-pi/2;scene.add(m);return m
}
flat(new T.CircleGeometry(45,96),0x92ba57)
for(let r of [10.8,11,6])flat(new T.RingGeometry(r,r+.07,100),0xfff0ab,.78).position.y=.022
const red=flat(new T.CircleGeometry(1,64),0xff3033,.44),rim=flat(new T.RingGeometry(.95,1,64),0xff583a)
const cat=Cat.build({kind:'archer',job:'starshot',tier:1,eq:{},rar:2});cat.ph=0;scene.add(cat.root)
const boss=mobModel('golem',true);boss.scale.setScalar(.036);scene.add(boss)
const adds=[-1,1].map(s=>{let m=mobModel('shroom',false);scene.add(m);m.scale.setScalar(.018);return {m,s}})
const shadows=[1.95,.58,.65,.65].map(r=>flat(new T.CircleGeometry(r,32),0x294425,.36))
let W,H,t,life,health,pos,velocity,dash,cd,shot,next,warn,stroke,stick,keys={},running=false,finished=false,fx=[],note='',until=0,phase=0
function size(){
 W=innerWidth;H=innerHeight;let d=Math.min(1.5,devicePixelRatio)
 ren.setPixelRatio(d);ren.setSize(W,H,false);canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0)
 cam.aspect=W/H;cam.fov=W<H?65:51;cam.updateProjectionMatrix();clearInput()
}
function clearInput(){keys={};stroke=stick=null;$('nub').style.transform=''}
function reset(){
 t=0;life=100;health=1200;pos=new V(0,0,8);velocity=new V();dash=cd=0;shot=-1;next=3;warn=null;fx=[];finished=false;until=0
 for(let a of adds){a.hp=90;a.x=a.s*3.4;a.z=1;a.next=0}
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
 t+=dt;cd-=dt;dash-=dt
 if(dash<=0)velocity.lerp(move().multiplyScalar(5),1-Math.exp(-dt*18))
 phase+=velocity.length()*dt*2
 pos.addScaledVector(velocity,dt).clampLength(4.8,10.6)
 for(let a of adds){
  if(a.hp<=0){if(a.next<t){a.hp=90;a.x=a.s*3;a.z=0}continue}
  let dx=pos.x-a.x,dz=pos.z-a.z,l=hypot(dx,dz)
  if(l>1){a.x+=dx/l*dt*.86;a.z+=dz/l*dt*.86}
  else if(a.next<t&&dash<=0){life-=5;a.next=t+2;say('蘑菇偷襲 −5')}
 }
 if(t>next&&!warn){warn={x:pos.x,z:pos.z,left:1.55,r:health<600?3.3:2.7}}
 if(warn&&(warn.left-=dt)<=0){
  if(hypot(pos.x-warn.x,pos.z-warn.z)<warn.r&&dash<=0){life-=24;say('重擊 −24')}else say('閃避成功')
  fx.push({type:'impact',point:project(warn.x,0,warn.z),time:t})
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
 if(weak||near(point,scale*2.1)){n=weak?145:id==='circle'?108:id==='spiral'?54:60;health-=n}
 let count=0
 for(let a of adds)if(a.hp>0&&(near(project(a.x,1,a.z),scale*1.1)||id==='spiral'&&n)){
  if(id==='spiral'){a.x=pos.x*.25+a.s;a.z=pos.z*.25}
  a.hp-=id==='spiral'?40:100;if(a.hp<=0)a.next=t+7;count++
 }
 say(weak?'核心命中！ 145':n||count?({line:'穿心箭',circle:'翠羽箭雨',spiral:'聚怪漩渦'})[id]+(n?'  '+n:''):'未命中')
 fx.push({type:id,point:[X,Y],time:t,w,h,p})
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
 fx=fx.filter(f=>t-f.time<.65)
 for(let f of fx){
  let [x,y]=f.point,u=(t-f.time)/.65;ctx.globalAlpha=1-u*u
  if(f.type==='impact'){ctx.strokeStyle='#ffad54';ctx.beginPath();ctx.ellipse(x,y,H*u*.55,H*u*.17,0,0,tau);ctx.stroke();continue}
  path(f.p,'#6effdc',6)
  if(f.type==='line')path(f.p,'white',2)
  if(f.type==='circle')for(let i=0;i<15;i++){
   let a=x+(i-7)*f.w/16,b=y+f.h*.32-H*(1-clamp(2*u-i%4*.17))*.8
   path([[a+22,b-70],[a,b],[a-3,b-13],[a,b],[a+10,b-10]],'#ebfff6',3)
  }
  if(f.type==='spiral')path(Array.from({length:80},(_,i)=>[x+cos(i*.22+u*10)*i*f.w/145,y+sin(i*.22+u*10)*i*f.h/145]),'#d5b4ff',4)
 }
 ctx.globalAlpha=1
 if(stroke){path(stroke.p,'#18d8bd',7);path(stroke.p,'#fff',2)}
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
canvas.onpointermove=e=>{if(e.pointerId===stroke?.id&&stroke.p.length<800)stroke.p.push([e.clientX,e.clientY])}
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
