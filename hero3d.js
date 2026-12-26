// 3D Q 版角色（楓之谷 2／RO Origin 風格）：卡通三階光影 + 黑色描邊
// 3D 骨架直接吃 hero.js 的姿勢 P（同一套關鍵影格），所以 2D 與 3D 的動作完全一致。
// 角度對應：2D 的角度 a（0 朝下、負值往前）= 3D 關節繞自身 X 軸的旋轉。
let R3=null
const FACE=.95            // 3/4 側面：面向右時模型轉 0.95 弧度，看得到臉
function init3D(){
 try{
  const T=THREE,cv=document.querySelector('#actors')
  const ren=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true})
  ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1));ren.setSize(1600,900,false)
  const scene=new T.Scene(),cam=new T.OrthographicCamera(0,1600,900,0,1,4000);cam.position.z=1500
  scene.add(new T.HemisphereLight(0xfff6ea,0x9aa0c8,1.25))
  let key=new T.DirectionalLight(0xffffff,2.1);key.position.set(-.5,1,1.2);scene.add(key)
  let rim=new T.DirectionalLight(0xbfd8ff,.7);rim.position.set(1,.4,-1);scene.add(rim)
  const g=new Uint8Array([90,90,90,255,175,175,175,255,255,255,255,255]),grad=new T.DataTexture(g,3,1,T.RGBAFormat)
  grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true
  R3={T,ren,scene,cam,grad,mats:{},ol:new T.MeshBasicMaterial({color:0x2a1828,side:T.BackSide}),heroes:[],npcs:[],shadowMat:new T.MeshBasicMaterial({color:0x1a0e1a,transparent:true,opacity:.28,depthWrite:false})}
  R3.heroes=[buildRig(false),buildRig(true)]
 }catch(e){R3=null;console.warn('WebGL 無法使用，改用 2D 角色',e)}
}
const hexN=c=>typeof c==='number'?c:parseInt(c.slice(1,7),16)
function tmat(c){let k=hexN(c);return R3.mats[k]??=new R3.T.MeshToonMaterial({color:k,gradientMap:R3.grad})}
// 加一個零件；outline>0 時加一層反向外殼做描邊
function part(parent,geo,c,x=0,y=0,z=0,outline=1.6){
 if(geo.type==='CapsuleGeometry'&&outline){let m=limbAt(parent,geo,c,outline);m.position.set(x,y,z);return m}
 const T=R3.T,m=new T.Mesh(geo,tmat(c));m.position.set(x,y,z);parent.add(m)
 if(outline){geo.computeBoundingSphere();let r=geo.boundingSphere.radius||1,o=new T.Mesh(geo,R3.ol);o.scale.setScalar(1+outline/r);m.add(o)}
 return m
}
function grp(parent,x=0,y=0,z=0){let g=new R3.T.Group;g.position.set(x,y,z);parent.add(g);return g}
const geoC={}
function sph(r,ws=20,hs=14){return geoC['s'+r+ws]??=new R3.T.SphereGeometry(r,ws,hs)}
function cap(r,l){return geoC['c'+r+'_'+l]??=new R3.T.CapsuleGeometry(r,l,6,12)}
function ell(p,c,x,y,z,sx,sy,sz,ol=1.4){let m=part(p,sph(1,18,12),c,x,y,z,0);m.scale.set(sx,sy,sz);if(ol){let o=new R3.T.Mesh(sph(1,18,12),R3.ol);o.scale.setScalar(1+ol/Math.max(sx,sy,sz));m.add(o)}return m}
function limbAt(parent,geo,c,ol){let p=geo.parameters,m=new R3.T.Mesh(geo,tmat(c)),o=new R3.T.Mesh(geo,R3.ol);o.scale.set(1+ol/p.radius,1+ol/(p.length/2+p.radius),1+ol/p.radius);m.add(o);parent.add(m);return m}
// 從關節往下長的肢段
function limb(parent,r,l,c,ol=1.5){let m=part(parent,cap(r,l),c,0,-l/2,0,0),o=new R3.T.Mesh(cap(r,l),R3.ol);o.scale.set(1+ol/r,1+ol/(l/2+r),1+ol/r);m.add(o);return m}

function weapon3D(p,w,col){
 const T=R3.T
 if(w==='sword'){part(p,cap(2.8,8),'#6b4426',0,-3,0,1.2);let gd=part(p,new T.BoxGeometry(18,3.5,5),col,0,-10,0,1.2)
  let bl=part(p,new T.BoxGeometry(6,46,2.4),'#eef4ff',0,-35,0,1.2);part(p,new T.ConeGeometry(3.4,10,4),'#eef4ff',0,-63,0,1.2).rotation.z=pi}
 else if(w==='staff'){part(p,cap(2.4,86),'#8a5a32',0,-8,0,1.2);part(p,sph(7),col,0,-58,0,1.4);let ring=part(p,new T.TorusGeometry(9,1.6,8,20),'#d8b46a',0,-58,0,0)}
 else if(w==='bow'){let a=part(p,new T.TorusGeometry(34,2.4,8,24,pi*.9),col,0,-4,0,1.2);a.rotation.set(pi/2,0,pi*.55);a.rotation.order='YXZ';a.rotation.y=pi/2}
 else if(w==='claw'){part(p,new T.BoxGeometry(10,8,8),col,0,-2,0,1.2);for(let i of [-3.5,0,3.5]){let b=part(p,new T.ConeGeometry(1.6,18,4),'#eef4ff',i,-14,2,1);b.rotation.z=pi}}
 else{part(p,cap(2.4,6),'#6b4426',0,-3,0,1.2);let b=part(p,new T.ConeGeometry(3.4,26,4),'#eef4ff',0,-20,0,1.2);b.rotation.z=pi}
}
function hat3D(head,it){
 let c=['#8a6a4a','#4a7ad0','#d8a830','#e07030','#b07a3a'][it.r],t=Math.min(3,Math.floor(it.ilvl/3)),T=R3.T,h=grp(head,0,6,-2)
 if(t<2){let cp=part(h,new T.SphereGeometry(27.5,22,12,0,pi*2,0,pi*.42),c,0,0,0,1.4);part(h,new T.TorusGeometry(25,3,8,26),shade(c,-.25),0,10,0,1.2).rotation.x=pi/2;part(h,sph(5),shade(c,.4),0,29,0,1.2)}
 else{let cp=part(h,new T.ConeGeometry(28,40,22),c,0,30,0,1.4);part(h,new T.TorusGeometry(28,3.4,8,26),shade(c,-.25),0,12,0,1.2).rotation.x=pi/2;let f=ell(h,'#fff4d0',14,40,-6,4,16,3);f.rotation.z=-.6}
 h.rotation.x=-.12;return h
}
// 建一個角色骨架
function buildRig(girl,o={}){
 const T=R3.T,root=new T.Group,body=grp(root),spin=grp(body,0,36,0),off=grp(spin,0,-36,0)
 R3.scene.add(root)
 let sh=new T.Mesh(new T.CircleGeometry(26,24),R3.shadowMat);sh.scale.y=.26;sh.position.set(0,2,-200);root.add(sh)
 const rig={root,body,spin,girl,key:'',o,sh}
 rig.hip=grp(off,0,44,0)
 return rig
}
// 依職業外觀（重新）長出身體；外觀變了才重建
function dressRig(rig,look,hair,hat){
 const T=R3.T,key=[look.top,look.trim,look.pants,look.cape,look.weapon,hair,hat?hat.r+'_'+hat.ilvl:'',rig.o.robe?1:0].join()
 if(rig.key===key)return
 rig.key=key
 for(let c of [...rig.hip.children])rig.hip.remove(c)
 const girl=rig.girl,skin='#ffe0c8',top=look.top,pants=look.pants,boot=shade(pants,-.45),glove=shade(look.trim,-.15)
 hair=hair||(girl?'#4a3470':'#f0c060')
 // 腳（右腳在 -x，靠近鏡頭）
 for(let [k,sx] of [['F',-5.5],['B',5.5]]){
  let th=grp(rig.hip,sx,0,0);limb(th,5.8,12,k==='F'?pants:shade(pants,-.15))
  let kn=grp(th,0,-22,0);limb(kn,5.4,12,boot);part(kn,new T.TorusGeometry(5.8,1.5,6,14),shade(look.trim,-.2),0,-4,0,0).rotation.x=pi/2
  ell(kn,boot,0,-22,3.5,6,4.4,9)
  rig['th'+k]=th;rig['kn'+k]=kn
 }
 // 軀幹
 let to=grp(rig.hip);rig.torso=to
 part(to,cap(11,9),top,0,15,0,1.6)
 let skirt=part(to,new T.CylinderGeometry(11.5,(girl||rig.o.robe)?17:14,(girl||rig.o.robe)?16:10,16),shade(top,-.2),0,(girl||rig.o.robe)?-2:2,0,1.5)
 part(to,new T.TorusGeometry(11.6,2.2,8,22),shade(look.trim,-.4),0,6,0,0).rotation.x=pi/2
 part(to,new T.BoxGeometry(5,5,3),look.trim,0,6,11.5,1)
 part(to,new T.TorusGeometry(7,2,8,18),look.trim,0,26,1,0).rotation.x=pi/2
 // 披風
 let cp=grp(to,0,26,-9);rig.cape=cp
 let s=new T.Shape();s.moveTo(-10,0);s.lineTo(10,0);s.quadraticCurveTo(13,-20,9,-36);s.quadraticCurveTo(0,-40,-9,-36);s.quadraticCurveTo(-13,-20,-10,0)
 let cg=new T.ExtrudeGeometry(s,{depth:1.6,bevelEnabled:false});part(cp,cg,look.cape,0,0,-1,1.2)
 // 手（右手 -x 拿武器）
 for(let [k,sx] of [['F',-14],['B',14]]){
  let a=grp(to,sx,24,0);limb(a,4.6,8,k==='F'?top:shade(top,-.15))
  let e=grp(a,0,-15,0);limb(e,4.1,7,skin);ell(e,glove,0,-14,0,5,5,5)
  rig['a'+k]=a;rig['e'+k]=e
 }
 let wp=grp(rig.eF,0,-14,0);rig.wp=wp;if(look.weapon)weapon3D(wp,look.weapon,rig.o.wcol||look.trim)
 // 頭
 let hd=grp(to,0,28,0);rig.head=hd
 let hc=grp(hd,0,24,0);rig.hc=hc
 part(hc,sph(25,28,20),skin,0,0,0,1.8)
 ell(hc,skin,-24,0,0,4,6,4,1.2);ell(hc,skin,24,0,0,4,6,4,1.2)
 let iris=girl?'#8a4ac8':'#3a7ad0';rig.eyes=[]
 for(let ex of [-8.5,8.5]){
  let eg=grp(hc,ex,-1,22.6);rig.eyes.push(eg)
  ell(eg,'#ffffff',0,0,0,4.4,6.4,1.6,1.1);ell(eg,iris,0,-.6,.9,3.4,5,1.2,0);ell(eg,'#1a0f22',0,-.2,1.5,2,3.2,1,0);ell(eg,'#ffffff',-1.2,2,2.2,1.3,1.6,.6,0);ell(eg,'#ffffff',1.4,-2.6,2.2,.6,.7,.4,0)
  let br=ell(hc,shade(hair,-.4),ex,8.5,22.4,4.6,.9,.8,0);br.rotation.z=ex<0?.12:-.12
 }
 ell(hc,'#ff8a9a',-14,-8,19.5,4.2,2.2,1,0);ell(hc,'#ff8a9a',14,-8,19.5,4.2,2.2,1,0)
 let mo=part(hc,new T.TorusGeometry(2.6,.8,6,12,pi),'#9a4040',0,-10.5,23.8,0);mo.rotation.z=pi
 // 頭髮
 let hairCap=part(hc,new T.SphereGeometry(27.5,26,16,0,pi*2,0,pi*.56),hair,0,1,-1.5,1.6);hairCap.rotation.x=-.32
 if(girl){
  let back=ell(hc,shade(hair,-.15),0,-14,-14,22,26,12,1.6)
  for(let sx of [-21,21]){let l=part(hc,cap(5.5,22),hair,sx,-12,6,1.4);l.rotation.z=sx<0?.08:-.08}
  for(let i=-2;i<=2;i++){let b=part(hc,new T.ConeGeometry(5,14,6),hair,i*7,13,19,1.2);b.rotation.x=pi+.5;b.rotation.z=i*.12}
  for(let sx of [-6,6]){let r=ell(hc,look.trim,sx-10,22,-4,6,4.4,3,1.2);r.rotation.z=sx<0?.5:-.5}
 }else{
   // 刺蝟頭：沿頭皮法線往外長的尖刺
  const up=new T.Vector3(0,1,0),spikes=[[0,80,26],[-40,62,24],[40,62,24],[-80,40,24],[80,40,24],[-125,45,23],[125,45,23],[180,45,24],[-160,20,20],[160,20,20],[0,40,24],[-25,30,20],[25,30,20]]
  for(let [az,el,len] of spikes){let A=az*pi/180,E=el*pi/180,n=new T.Vector3(Math.sin(A)*Math.cos(E),Math.sin(E),-Math.cos(A)*Math.cos(E)).normalize()
   if(az===0&&el===40)n.set(0,.55,-.84).normalize()
   let sp=part(hc,new T.ConeGeometry(7.5,len,7),shade(hair,(az%80===0)?.12:0),n.x*24,n.y*24+3,n.z*24,1.3);sp.quaternion.setFromUnitVectors(up,n);sp.translateY(len*.32)}
  for(let i=-2;i<=2;i++){let b=part(hc,new T.ConeGeometry(5.5,15,6),hair,i*7.5,13,18.5,1.2);b.rotation.x=pi+.55;b.rotation.z=i*.15}
 }
 if(hat)hat3D(hc,hat)
}
// 套用姿勢
function poseRig(rig,P,face,px,py,s=1,pz=0){
 rig.root.position.set(px,py,pz);rig.root.scale.setScalar(s)
 rig.body.rotation.y=face*FACE
 rig.hip.position.y=-P.hy
 rig.torso.rotation.x=P.tr;rig.head.rotation.x=P.hr
 rig.aF.rotation.x=P.aF[0]-P.tr;rig.eF.rotation.x=P.aF[1]
 rig.aB.rotation.x=P.aB[0]-P.tr;rig.eB.rotation.x=P.aB[1]
 rig.thF.rotation.x=P.lF[0];rig.knF.rotation.x=P.lF[1];rig.thB.rotation.x=P.lB[0];rig.knB.rotation.x=P.lB[1]
 rig.cape.rotation.x=Math.max(-.3,P.cape??.3)*.9;rig.wp.rotation.x=P.w||0
}
function blinkRig(rig,on){for(let e of rig.eyes)e.scale.y=on?.12:1}

// ---------- 怪物 3D ----------
function mob3D(type,boss){
 const T=R3.T,root=new T.Group,b=grp(root);R3.scene.add(root)
 let sh=new T.Mesh(new T.CircleGeometry(42,24),R3.shadowMat);sh.scale.y=.22;sh.position.set(0,2,-300);root.add(sh)
 const E=(x,y,z,s=1)=>{ell(b,'#2a1a30',x,y,z,4.4*s,6.6*s,2.4*s,1);ell(b,'#ffffff',x-1.3*s,y+2.4*s,z+1.8*s,1.6*s,2*s,.8*s,0)}
 if(type==='pear'){let c=boss?'#9a4ad6':'#f58830'
  ell(b,c,0,45,0,51,45,45,2);ell(b,'#ffdd93',0,36,16,42,30,30,0)
  for(let s of [-1,1]){ell(b,'#81402a',24*s,8,14,14,9,14);ell(b,shade(c,.15),46*s,31,6,10,14,9);E(17*s,46,42);ell(b,'#ff8a70',28*s,34,38,6,3,3,0)
   let lf=ell(b,s<0?'#70ae13':'#a3d921',15*s,99,0,12,26,8,1.4);lf.rotation.z=-s*1.0}
  ell(b,'#7e4e2a',0,86,0,4.5,13,4.5,1.2)}
 else if(type==='wisp'){
  ell(b,'#a9b4ff',8,4,0,6,6,6);ell(b,'#8d9bff',4,15,0,11,10,10);ell(b,'#6f7dff',0,31,0,20,18,18);ell(b,'#5b6cff',0,62,0,36,38,34,2);ell(b,'#bfe9ff',0,58,14,26,26,22,0)
  for(let s of [-1,1]){E(11*s,62,33);ell(b,'#9fdcff',37*s,52,4,9,6,7)}
  let f=part(b,new T.ConeGeometry(8,24,10),'#8affff',0,106,0,1.2);ell(b,'#ffffff',0,101,4,4,7,4,0)}
 else if(type==='slime'){
  ell(b,'#3f8f5a',0,30,0,50,32,42,2);ell(b,'#7fd38a',0,34,10,42,24,34,0);ell(b,'#e8ffe8',-18,48,30,9,5,4,0)
  for(let s of [-1,1])E(14*s,36,40)
  ell(b,'#6a4a2a',0,68,0,3,10,3,1);let l1=ell(b,'#9be06a',9,78,0,10,4,5,1);l1.rotation.z=.5;let l2=ell(b,'#9be06a',-8,76,0,8,4,5,1);l2.rotation.z=-.5}
 else{
  for(let s of [-1,1]){ell(b,'#585f53',26*s,14,0,22,18,22,2);let ar=ell(b,'#666f60',66*s,72,6,24,38,22,2);ar.rotation.z=s*.3;ell(b,'#7b8574',76*s,36,10,22,18,20,2)}
  ell(b,'#5e6658',0,70,0,58,56,46,2.4);ell(b,'#7b8574',0,128,4,34,30,30,2);ell(b,'#4f8a3a',-20,112,18,30,10,26,0);ell(b,'#67a84a',22,100,22,22,9,20,0);ell(b,'#4f8a3a',-8,152,6,22,8,18,0)
  for(let s of [-1,1])ell(b,'#7dfff0',12*s,132,31,6,4,3,0);ell(b,'#7dfff0',0,80,44,12,12,5,0)}
 return {root,b,isObject3D:true}
}
function removeMob3D(o){if(R3&&o&&o.root)R3.scene.remove(o.root)}

// ---------- 每幀同步 ----------
function npcRigs(){
 for(let r of R3.npcs)R3.scene.remove(r.root)
 R3.npcs=(maps[mapId].npcs||[]).map(n=>{let r=buildRig(n.girl??true,{robe:!n.top,wcol:n.wcol});r.n=n;return r})
}
function sync3D(t){
 if(!R3)return
 for(let r of R3.heroes)r.root.visible=false
 if(portrait){
  for(let m of mobs)if(m.m.root)m.m.root.visible=false
  for(let r of R3.npcs)r.root.visible=false
  R3.heroes.forEach((r,i)=>{r.root.visible=true;dressRig(r,JOBS[job].style,null,gear.hat);poseRig(r,P_({hy:-44+Math.sin(t*2.4)*.8,aF:[-.4,-.8],aB:[.3,-.3]}),i?-1:1,i?1155:445,148,3);blinkRig(r,t%4>3.85)})
  R3.ren.render(R3.scene,R3.cam);return
 }
 // 主角
 let r=R3.heroes[pick],P=heroPose(t)
 r.root.visible=!(inv>0&&inv<.65&&Math.floor(t*20)%2)
 let it=gear.weapon;r.o.wcol=it?['#c8c8d8','#6fb2ff','#ffd84a','#ff9a3c','#e0a35a'][it.r]:null
 dressRig(r,JOBS[job].style,null,gear.hat);poseRig(r,P,dir,x-viewOffset,900-y,1,120)
 r.spin.rotation.x=dash>0?2*pi*ease(1-dash/.27):0
 r.sh.visible=!jumps;blinkRig(r,t%4.2>4.05)
 heroTrail(t,P)
 // NPC
 for(let n of R3.npcs){let N=n.n;n.root.visible=true;dressRig(n,{top:N.top||N.robe,trim:N.trim||'#f6e7c4',pants:shade(N.top||N.robe,-.3),cape:shade(N.top||N.robe,-.35),weapon:N.weapon||'staff'},N.hair,null)
  poseRig(n,P_({hy:-44+Math.sin(t*2.2+N.x)*.8,aF:[-.5,-.9],aB:[.25,-.3]}),x<N.x?-1:1,N.x-viewOffset,900-688,1,-120);blinkRig(n,(t+N.x)%4.6>4.45)}
 // 怪物
 for(let m of mobs){let o=m.m;if(!o.root)continue;o.root.visible=m.m.visible
  if(!o.root.visible)continue
  let face=x<m.x?-1:1,bob=m.type==='wisp'?8+Math.sin(t*2.4+m.home)*8:m.type==='slime'?Math.max(0,Math.sin(m.hop||0))*34:Math.abs(Math.sin(t*3+m.home))*6,sq=1+.04*Math.sin(t*6+m.home)
  o.root.position.set(m.x-viewOffset,900-m.y,0);o.b.position.y=bob;o.root.scale.setScalar(m.r);o.b.scale.set(1/sq,sq,1/sq);o.b.rotation.y=face*.45
 }
 R3.ren.render(R3.scene,R3.cam)
}
// 刀光：用 2D 前向運動學估算武器尖端（3/4 側面在畫面上的前後距離約縮成 0.82）
function heroTrail(t,P){
 let m=motion,u=m?(clock-m.start)/m.len:1
 if(!(m&&m.kind<5&&u>.15&&u<.6))return
 let J=fk(P),W=JOBS[job].style.weapon,len=W==='sword'?66:W==='staff'?58:30,a=J.faF+(P.w||0)
 let tx=x+dir*.82*(J.handF[0]+(-Math.sin(a))*len),ty=y+J.handF[1]+Math.cos(a)*len
 if(!trail.length||Math.hypot(tx-trail.at(-1).x,ty-trail.at(-1).y)>1)trail.push({x:tx,y:ty,t})
}
