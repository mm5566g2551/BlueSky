// 商城外觀的 3D 版：寵物、坐騎、特效、名牌（商城試衣間和 3D 島上共用）
// Cos3D.build(T,{pet,mount,aura,tag,name}) → {root, update(t)}；尺寸照貓咪模型（大約 150 高）
const Cos3D=(()=>{
 const PETS={kitten:{kind:'persian',float:1},blackcat:{kind:'black'},tabby:{kind:'tabby',nurse:1}}
 const M=(T,c,e=.25)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:e,roughness:.6})
 const G=(T,c,o=.9)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending})
 function tagSprite(T,kind,name){let c=document.createElement('canvas');c.width=512;c.height=128;let g=c.getContext('2d');g.font='900 52px "Zen Maru Gothic","PingFang TC","Microsoft JhengHei",sans-serif';let w=Math.min(500,g.measureText(name).width+120),x=256-w/2
  const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
  const star=(X,Y,r,col)=>{g.beginPath();for(let i=0;i<10;i++){let a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;g.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}g.fillStyle=col;g.fill()}
  const paw=(X,Y,r,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(X,Y+r*.35,r*.55,r*.45,0,0,7);g.fill();for(const [a,b] of [[-.55,-.25],[-.2,-.6],[.2,-.6],[.55,-.25]]){g.beginPath();g.arc(X+a*r,Y+b*r,r*.2,0,7);g.fill()}}
  let fg='#5a3a2a',st='#fff8ec'
  if(kind==='tag_paw'){rr(x,18,w,92,46);g.fillStyle='#ffe4c0';g.fill();g.lineWidth=8;g.strokeStyle='#c8602a';g.stroke();paw(x+44,64,30,'#c8602a');paw(x+w-44,64,30,'#c8602a')}
  else if(kind==='tag_star'){rr(x,18,w,92,46);g.fillStyle='#5a8ad8';g.fill();g.lineWidth=8;g.strokeStyle='#fff';g.stroke();star(x+42,64,24,'#ffe27a');star(x+w-42,64,24,'#ffe27a');fg='#fff';st='#2a3a72'}
  else if(kind==='tag_gold'){rr(x,18,w,92,46);let f=g.createLinearGradient(x,0,x+w,0);f.addColorStop(0,'#ffcf3a');f.addColorStop(.5,'#fff8d0');f.addColorStop(1,'#e8a020');g.fillStyle=f;g.fill();g.lineWidth=8;g.strokeStyle='#a8640e';g.stroke()}
  g.textAlign='center';g.textBaseline='middle';g.lineWidth=10;g.strokeStyle=st;g.strokeText(name,256,66);g.fillStyle=fg;g.fillText(name,256,66)
  let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let s=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false}));s.scale.set(120,30,1);s.renderOrder=9;return s}
 function build(T,o={}){const root=new T.Group,parts={},upd=[]
  // 坐騎：腳下的雲或葉子滑板
  if(o.mount==='cloudmount'){let g=new T.Group;for(const [x,z,r] of [[-34,0,20],[-12,10,24],[14,8,24],[36,0,19],[0,-10,22],[20,-12,18]]){let m=new T.Mesh(new T.SphereGeometry(r,12,8),M(T,'#ffffff',.35));m.position.set(x*1.2,4,z);m.scale.y=.55;g.add(m)}root.add(g);upd.push(t=>{g.position.y=Math.sin(t*3)*2.5})}
  else if(o.mount==='leafboard'){let g=new T.Group,m=new T.Mesh(new T.SphereGeometry(1,16,8),M(T,'#7ac84a',.2));m.scale.set(70,6,26);g.add(m);let v=new T.Mesh(new T.BoxGeometry(124,2,3),M(T,'#3f7a2a',.1));v.position.y=5;g.add(v);g.position.y=4;root.add(g);upd.push(t=>{g.rotation.z=Math.sin(t*4)*.04})}
  // 特效
  if(o.aura==='stardust'){let S=[];for(let i=0;i<5;i++){let m=new T.Mesh(new T.OctahedronGeometry(7),G(T,['#ffe27a','#bfe8ff','#ffffff'][i%3],1));root.add(m);S.push(m)}upd.push(t=>S.forEach((m,i)=>{let q=t*2.2+i*1.2566;m.position.set(Math.cos(q)*62,80+Math.sin(q*2)*14,Math.sin(q)*62);m.rotation.y=t*3;m.scale.setScalar(1+.25*Math.sin(t*5+i))}))}
  else if(o.aura==='rainbow'){const C=['#ff6a6a','#ffb84a','#ffe27a','#7ad86a','#6ab4ff','#b48aff'];let R=[];C.forEach((c,i)=>{let m=new T.Mesh(new T.TorusGeometry(70-i*6,2.6,6,40),G(T,c,.85));m.rotation.x=Math.PI/2;m.position.y=3;root.add(m);R.push(m)});upd.push(t=>R.forEach((m,i)=>m.material.opacity=.55+.4*Math.sin(t*4+i)))}
  else if(o.aura==='hearts'||o.aura==='petals'){let H=[],heart=o.aura==='hearts';for(let i=0;i<8;i++){let m=new T.Mesh(heart?new T.SphereGeometry(6,8,6):new T.SphereGeometry(5,6,4),G(T,heart?'#ff8ab6':'#ffc0d8',.95));if(!heart)m.scale.set(1,.4,.7);root.add(m);H.push({m,s:i/8})}upd.push(t=>H.forEach(h=>{let u=(t*.45+h.s)%1,a=h.s*40;if(heart)h.m.position.set(Math.cos(a)*50+Math.sin(u*9)*8,60+u*110,Math.sin(a)*40);else h.m.position.set(Math.cos(a)*80+Math.sin(u*6+a)*20,200-u*200,Math.sin(a)*60);h.m.material.opacity=Math.sin(u*Math.PI)*.95;h.m.rotation.set(u*6,u*4,0)}))}
  else if(o.aura==='pawglow'){let P=[];for(let i=0;i<4;i++){let g=new T.Group;for(const [x,z,r] of [[0,4,7],[-7,-5,3],[-2.5,-9,3],[2.5,-9,3],[7,-5,3]]){let m=new T.Mesh(new T.CircleGeometry(r,14),G(T,'#ffe27a',.9));m.rotation.x=-Math.PI/2;m.position.set(x,2,z);g.add(m)}root.add(g);P.push(g)}upd.push(t=>P.forEach((g,i)=>{let u=(t*.8+i/4)%1;g.position.set((i%2?14:-14),1,-30-u*90);g.children.forEach(m=>m.material.opacity=.9*(1-u))}))}
  // 寵物：跟在旁邊（漂浮的會上下飄）
  let P=PETS[o.pet];if(P&&typeof Cat!=='undefined'){try{let r=Cat.build({kind:P.kind,job:'novice',npc:true,weapon:'none',tier:1,eq:{}});let g=new T.Group;g.add(r.root);g.userData.cat=r.root;g.scale.setScalar(.5);g.position.set(-70,0,-30);root.add(g);if(P.nurse){let c=new T.Mesh(new T.BoxGeometry(14,4,4),M(T,'#ff4a5a',.4));c.position.set(0,148,10);r.root.add(c);let c2=c.clone();c2.rotation.z=Math.PI/2;r.root.add(c2)}upd.push(t=>{g.position.y=P.float?40+Math.sin(t*2.6)*8:Math.abs(Math.sin(t*3))*3;g.rotation.y=Math.sin(t*.8)*.3})}catch(e){}}
  // 名牌：頭上
  if(o.tag&&o.name){let s=tagSprite(T,o.tag,o.name);s.position.y=176;root.add(s)}
  return {root,update(t){for(const f of upd)f(t)}}}
 function dispose(o){if(!o)return;let skip=new Set;o.root.traverse(m=>{if(m.userData&&m.userData.cat){try{Cat.dispose(m.userData.cat)}catch(e){}m.userData.cat.traverse(q=>skip.add(q))}});o.root.traverse(m=>{if(skip.has(m))return;if(m.geometry)m.geometry.dispose();if(m.material){if(m.material.map)m.material.map.dispose();m.material.dispose()}});if(o.root.parent)o.root.parent.remove(o.root)}
 function tagCanvas(kind,name){let T={CanvasTexture:function(c){this.c=c},SpriteMaterial:function(){},Sprite:function(){this.scale={set(){}};this.position={}},SRGBColorSpace:0};let c=null;const _C=T.CanvasTexture;T.CanvasTexture=function(cv){c=cv};try{tagSprite(T,kind,name)}catch(e){}return c}
 return {build,dispose,tagCanvas}})()
