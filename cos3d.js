const CosAura=(()=>{const data={"pawglow":["#ffd05a","paw","trail"],"stardust":["#ffd76b","star","orbit"],"hearts":["#ff639f","heart","rise"],"petals":["#ff92bc","petal","fall"],"rainbow":["#7ad8f4","rainbow","rainbow"],"aura_firefly":["#f3d27a","firefly","orbit"],"aura_snow":["#b9e5f7","snow","fall"],"aura_bubble":["#91d8ea","bubble","rise"],"aura_leaf":["#9dc67b","leaf","fall"],"aura_note":["#c3a1e0","note","orbit"],"aura_crystal":["#a8a7ed","crystal","orbit"],"aura_lotus":["#e9a9c5","lotus","low"],"aura_moon":["#f3e2a5","moon","orbit"],"aura_rain":["#9ac9f1","rain","fall"],"aura_honey":["#efb95c","honey","rise"]};
 function symbol(g,k,c){g.lineCap=g.lineJoin='round';g.strokeStyle='#604452';g.fillStyle=c;g.lineWidth=2;let circle=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.stroke()},P=pts=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.stroke()}
  if(k==='paw'){g.beginPath();g.ellipse(0,5,9,7,0,0,7);g.fill();g.stroke();for(const [x,y] of [[-10,-5],[-4,-10],[4,-10],[10,-5]])circle(x,y,3.9)}
  else if(k==='star'){P(Array.from({length:10},(_,i)=>{let a=-Math.PI/2+i*Math.PI/5,r=i%2?6:14;return [Math.cos(a)*r,Math.sin(a)*r]}));g.strokeStyle='#fff7d5';g.lineWidth=1.5;g.beginPath();g.moveTo(-3,-4);g.lineTo(0,-9);g.lineTo(3,-4);g.stroke()}
  else if(k==='heart'){g.beginPath();g.moveTo(0,13);g.bezierCurveTo(-24,-2,-10,-20,0,-8);g.bezierCurveTo(10,-20,24,-2,0,13);g.fill();g.stroke();g.strokeStyle='#fff3f8';g.beginPath();g.moveTo(-8,-6);g.quadraticCurveTo(-10,-3,-6,0);g.stroke()}
  else if(k==='petal'){g.beginPath();g.moveTo(-8,13);g.bezierCurveTo(-17,-1,-4,-16,12,-12);g.bezierCurveTo(17,0,3,12,-8,13);g.fill();g.stroke();g.strokeStyle='#ffedf5';g.beginPath();g.moveTo(-7,9);g.quadraticCurveTo(0,-4,8,-9);g.stroke()}
  else if(k==='rainbow'){const colors=['#ff6a85','#ffb64e','#ffe276','#68dca0','#68b6ff','#b88cff'];for(let i=0;i<6;i++){g.strokeStyle=colors[i];g.lineWidth=2.8;g.beginPath();g.arc(0,7,13-i*2.1,Math.PI,2*Math.PI);g.stroke()}g.fillStyle='#ffffff';g.strokeStyle='#7ba6bf';g.lineWidth=1.4;circle(-13,7,3.5);circle(13,7,3.5)}
  else if(k==='firefly'){g.strokeStyle='#f5eaba';g.lineWidth=2;g.fillStyle='#edd179';g.beginPath();g.ellipse(0,0,8,10,.35,0,7);g.fill();g.stroke();g.fillStyle='#fff4ca';circle(-7,-4,4);circle(7,-4,4)}
  else if(k==='snow'){g.strokeStyle='#5684ae';g.lineWidth=5.2;for(let i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-13);g.moveTo(-4,-6);g.lineTo(0,-9);g.lineTo(4,-6);g.stroke();g.strokeStyle='#e6faff';g.lineWidth=2.8;g.stroke();g.restore()}}
  else if(k==='bubble'){g.fillStyle='#83d3f4aa';g.strokeStyle='#438cba';g.lineWidth=2.5;circle(0,0,11);g.strokeStyle='#f5ffff';g.lineWidth=1.6;g.beginPath();g.arc(0,0,9.5,3.4,5);g.stroke();g.fillStyle='#f5ffff';circle(-4,-5,2.4)}
  else if(k==='leaf'){g.beginPath();g.moveTo(-10,9);g.quadraticCurveTo(-15,-11,12,-12);g.quadraticCurveTo(15,10,-10,9);g.fill();g.stroke();g.strokeStyle='#e2efbb';g.beginPath();g.moveTo(-10,10);g.lineTo(7,-7);g.stroke()}
  else if(k==='note'){circle(-5,9,5);g.strokeStyle='#77579d';g.lineWidth=6;g.beginPath();g.moveTo(0,9);g.lineTo(0,-13);g.lineTo(10,-7);g.stroke();g.strokeStyle=c;g.lineWidth=3.4;g.stroke()}
  else if(k==='crystal'){P([[0,-14],[8,-5],[6,7],[0,14],[-6,7],[-8,-5]]);g.strokeStyle='#f0e9ff';g.lineWidth=1.6;g.beginPath();g.moveTo(0,-14);g.lineTo(-2,4);g.lineTo(0,14);g.moveTo(-8,-5);g.lineTo(-2,4);g.lineTo(8,-5);g.stroke()}
  else if(k==='lotus'){for(let i=-1;i<=1;i++){g.save();g.rotate(i*.65);g.beginPath();g.moveTo(0,9);g.quadraticCurveTo(-12,-1,0,-14);g.quadraticCurveTo(12,-1,0,9);g.fill();g.stroke();g.restore()}}
  else if(k==='moon'){g.beginPath();g.arc(0,0,13,-Math.PI/3,Math.PI*2/3,true);g.quadraticCurveTo(-5,0,6.5,-11.26);g.closePath();g.fill();g.stroke()}
  else if(k==='rain'){g.beginPath();g.moveTo(0,-13);g.quadraticCurveTo(14,4,6,10);g.quadraticCurveTo(0,15,-6,10);g.quadraticCurveTo(-14,4,0,-13);g.fill();g.stroke();g.fillStyle='#f3fcff';g.beginPath();g.ellipse(-3,0,1.9,4,.3,0,7);g.fill()}
  else if(k==='honey'){P(Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3)*12,Math.sin(i*Math.PI/3)*12]));g.strokeStyle='#fff1bb';g.lineWidth=1.5;g.beginPath();g.moveTo(-5,-5);g.lineTo(4,-5);g.stroke()}}
 // 固定小型粒子池：圖案有深色描邊與柔光，放大至角色輪廓之外，不用螢幕閃光或戰鬥範圍圈。
 const counts={pawglow:7,stardust:8,hearts:8,petals:9,rainbow:5,aura_firefly:8,aura_snow:9,aura_bubble:7,aura_leaf:8,aura_note:6,aura_crystal:7,aura_lotus:8,aura_moon:5,aura_rain:9,aura_honey:7}
 const canvases=new Map(),colors=['#ff6a85','#ffb64e','#ffe276','#68dca0','#68b6ff','#b88cff']
 function art(id,variant=0){
  let key=id+':'+variant;if(canvases.has(key))return canvases.get(key)
  let [c,k]=data[id],cv=document.createElement('canvas');cv.width=cv.height=96;let g=cv.getContext('2d')
  if(id==='stardust')c=['#ffd76b','#a9ddff','#f7caff'][variant%3]
  if(id==='rainbow'){c=colors[variant%6];k='star'}
  g.translate(48,48);let gl=g.createRadialGradient(0,0,8,0,0,47);gl.addColorStop(0,c+'80');gl.addColorStop(.48,c+'40');gl.addColorStop(1,c+'00');g.fillStyle=gl;g.fillRect(-48,-48,96,96)
  g.scale(2.5,2.5);symbol(g,k,c);canvases.set(key,cv);return cv
 }
 function motion(id,t,i,n){
  const [c,k,mode]=data[id],phase=i/n,u=(t*(k==='rain'?.46:k==='snow'?.29:.32)+phase)%1,a=i*2.399+t*(k==='star'?1.25:k==='note'?1.05:.65),s=Math.sin(a),fade=Math.sin(u*Math.PI)
  let r=81+9*Math.sin(i*2.3),y=72+Math.sin(a*1.6)*42,op=.84+.13*Math.sin(t*2+i),w=40+5*Math.sin(a),rot=Math.sin(t*.9+i)*.28
  if(mode==='fall'){r=78+19*Math.sin(i*1.8)+10*Math.sin(t*1.7+i);y=174-u*155;op=.38+.6*fade;w=k==='rain'?39:k==='snow'?41:44;rot=k==='rain'?0:Math.sin(t*1.3+i)*.65}
  else if(mode==='rise'){r=77+11*Math.sin(i*2.1);y=20+u*156;op=.42+.56*fade;w=(k==='heart'?46:k==='bubble'?44:40)*(.78+.25*u);rot=k==='bubble'?0:rot}
  else if(mode==='low'){r=83+8*Math.sin(a);y=19+Math.sin(a*2)*8;w=48;op=.92;rot=.2*Math.sin(a)}
  else if(mode==='trail'){r=72+12*Math.sin(i);y=32+12*Math.sin(a);w=39;op=.66+.3*Math.sin(t*2+i)}
  else if(mode==='rainbow'){r=85;y=24+30*(.5+.5*Math.sin(a*1.4));w=34;rot=a*.25}
  else if(k==='moon'){r=85;y=74+32*Math.sin(a);w=i===0?62:37;op=.98}
  else if(k==='crystal'){r=76+9*Math.sin(i);y=45+40*Math.sin(a);w=i%3===0?54:36;rot=Math.sin(t+i)*.4}
  else if(k==='note'){y=70+Math.sin(a*2)*41;w=48}
  else if(k==='firefly'){r=82+16*Math.sin(a*1.8);y=90+48*Math.sin(a);w=37;op=.67+.3*Math.sin(t*3+i)}
  return [Math.cos(a)*r,y,s*r,Math.max(.22,op),w,rot]
 }
 function build(T,id,root,upd){
  const group=new T.Group;group.userData.cosmeticAura=id;root.add(group)
  const n=counts[id],ps=[],textures=new Map()
  const texFor=i=>{let key=id==='stardust'?i%3:id==='rainbow'?i%6:0;if(!textures.has(key)){let tex=new T.CanvasTexture(art(id,key));tex.colorSpace=T.SRGBColorSpace;textures.set(key,tex)}return textures.get(key)}
  for(let i=0;i<n;i++){let sp=new T.Sprite(new T.SpriteMaterial({map:texFor(i),transparent:true,opacity:.9,depthWrite:false,toneMapped:false}));group.add(sp);ps.push(sp)}
  upd.push(t=>ps.forEach((sp,i)=>{let [x,y,z,o,w,r]=motion(id,t,i,n);sp.position.set(x,y,z);sp.scale.set(w,w,1);sp.material.opacity=o;sp.material.rotation=r}))
  if(id==='rainbow'){const rings=colors.map((c,i)=>{let m=new T.Mesh(new T.TorusGeometry(91-i*5.8,2.4,5,48),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.y=4;group.add(m);return m});upd.push(t=>rings.forEach((m,i)=>{m.material.opacity=.75+.2*Math.sin(t*2-i*.4)}))}
  if(id==='pawglow'){const paws=[];for(let i=0;i<4;i++){let m=new T.Mesh(new T.PlaneGeometry(42,42),new T.MeshBasicMaterial({map:texFor(0),transparent:true,opacity:.9,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;group.add(m);paws.push(m)}upd.push(t=>paws.forEach((m,i)=>{let u=(t*.7+i/4)%1;m.position.set(i%2?21:-21,4,-43-u*88);m.material.opacity=.93*(1-u)+.07}))}
 }
 function draw2D(g,id,x,y,t){
  if(id==='rainbow')for(let i=0;i<colors.length;i++){g.save();g.strokeStyle=colors[i];g.lineWidth=4;g.globalAlpha*=.82+.15*Math.sin(t*2-i*.4);g.beginPath();g.ellipse(x,y+3,91-i*5.8,19-i*1.8,0,0,Math.PI*2);g.stroke();g.restore()}
  let n=counts[id];for(let i=0;i<n;i++){let [a,b,z,o,w,r]=motion(id,t,i,n);g.save();g.globalAlpha*=o;g.translate(x+a,y-b+z*.12);g.rotate(r);g.drawImage(art(id,id==='stardust'?i%3:id==='rainbow'?i%6:0),-w/2,-w/2,w,w);g.restore()}
 }
 return {data,symbol,build,draw2D}})()
// 商城小夥伴：沿用角色的 Toon 材質與描邊，靜態部件依關節合併以降低多人場景 draw call。
const CosPet=(()=>{
 const D={"pet_pearbunny":{"kind":"兔子","c":"#fff0d8","c2":"#eab96b","float":false},"pet_honeybear":{"kind":"熊","c":"#d9a36c","c2":"#f6d891","float":false},"pet_fox":{"kind":"狐狸","c":"#e89255","c2":"#fff2db","float":false},"pet_seal":{"kind":"海豹","c":"#c1d8e4","c2":"#edf7f7","float":false},"pet_mushroom":{"kind":"蘑菇","c":"#e48a7e","c2":"#fff0d9","float":false},"pet_sheep":{"kind":"羊","c":"#f4e9d7","c2":"#d3b4ac","float":false},"pet_penguin":{"kind":"企鵝","c":"#718aa8","c2":"#fff8e6","float":false},"pet_bee":{"kind":"蜜蜂","c":"#f3c762","c2":"#9b6d4e","float":true},"pet_ghost":{"kind":"幽靈","c":"#c4b9e9","c2":"#f7edcc","float":true},"pet_dragon":{"kind":"龍","c":"#86b99a","c2":"#e8d796","float":true}}
 const has=id=>Object.prototype.hasOwnProperty.call(D,id)
 function build(T,id){let d=D[id];if(!d)throw Error('unknown pet '+id);let root=new T.Group,body=Cat.grp(root),head=Cat.grp(body),feet=[],flaps=[],tail=null,PI=Math.PI,c=d.c,c2=d.c2,ink='#493847'
  const B=(g,col,x,y,z,a,b=a,e=a,r,ol=.55)=>{let big=Math.max(a,b,e)>9;return Cat.add(g,new T.SphereGeometry(1,big?18:12,big?12:8),col,x,y,z,ol,{s:[a,b,e],r})}
  const A=(g,geo,col,x=0,y=0,z=0,r,ol=.55)=>Cat.add(g,geo,col,x,y,z,ol,{r})
  const G=(g,x=0,y=0,z=0)=>Cat.grp(g,x,y,z)
  const cone=(g,col,x,y,z,r,h,rot)=>A(g,new T.ConeGeometry(r,h,12),col,x,y,z,rot)
  const ear=(s,x,y,z,a,b,e,col,inner)=>{let v=G(head,s*x,y,z);v.rotation.z=-s*.21;B(v,col,0,0,0,a,b,e);B(v,inner,0,0,e*.76,a*.58,b*.69,e*.39,null,0);return v}
  const paw=(s,x,y,z,col,a=7,b=4,e=9)=>{let p=G(body,s*x,y,z);B(p,col,0,b,0,a,b,e);feet.push(p)}
  const face=(y,z,sep=10,r=3.8,cheek='#f0adac')=>{for(let s of [-1,1]){B(head,ink,s*sep,y,z,r,r*1.3,2,null,0);B(head,'#fffaf1',s*sep-1,y+1.7,z+1.6,r*.35,r*.43,.8,null,0);B(head,cheek,s*(sep+6),y-4,z-1,3.5,1.8,1,null,0)}}
  const nose=(y,z,col=ink)=>{B(head,col,0,y,z,2.4,1.6,1.2,null,0);for(let s of [-1,1])A(head,Cat.tube([[0,y-1,z],[s*2,y-3,z],[s*4,y-2,z]],.45,6),ink,0,0,0,null,0)}
  if(id==='pet_pearbunny'){B(body,c,0,15,0,15,17,13);B(body,'#fff8eb',0,16,8,11,12,7);head.position.set(0,36,1);B(head,c,0,0,0,21,18,18);for(let s of [-1,1]){ear(s,9,21,-1,6.6,16,5,c,'#f0b7bd');paw(s,9,0,5,c,7,4,9);B(body,c,s*13,16,4,5,8,6,[0,0,-s*.3])}B(body,'#fff9eb',0,9,-12,7);face(-1,16,9);nose(-6,18,'#c98f90');B(body,c2,0,13,15,6,7,5);A(body,Cat.caps(.9,4),'#895b42',0,20,15);B(body,'#7ba66d',3,20,15,4,1.5,2,[0,0,.4])}
  else if(id==='pet_honeybear'){B(body,c,0,15,-1,17,17,15);B(body,'#f2d3af',0,15,10,11,12,6);head.position.set(0,34,1);B(head,c,0,0,0,22,19,19);for(let s of [-1,1]){ear(s,16,14,-1,8,8,5.6,c,'#edc49e');paw(s,10,0,5,c);B(body,c,s*15,15,5,6,9,7,[0,0,s*.2])}B(head,'#f4d8b7',0,-7,15,9,6,6);face(1,17,10,3.7);nose(-6,21);B(body,c2,0,12,16,7,8,5);A(body,new T.CylinderGeometry(6,6,2.5,16),'#ae784c',0,18.5,16);B(body,'#a86935',0,20,16,4.2,1.8,4.2)}
  else if(id==='pet_fox'){B(body,c,0,14,-4,15,16,15);B(body,c2,0,15,8,11,13,6);head.position.set(0,34,1);B(head,c,0,0,0,22,18,19);for(let s of [-1,1]){cone(head,c,s*13,20,-2,8.5,22,[0,0,-s*.3]);cone(head,'#eab3a6',s*13,20,2.4,5.5,13,[0,0,-s*.3]);B(head,c2,s*10,-6,11,12,8,8,[0,s*.25,s*.35]);paw(s,9,0,5,'#875746',6,4,8)}B(head,c2,0,-8,17,9,6,5);face(0,18,10,3.6);nose(-7,22);tail=G(body,7,11,-14);B(tail,c,11,4,-11,8,9,18,[.45,-.7,0]);B(tail,c2,17,9,-20,7.5,7,8,[.45,-.7,0])}
  else if(id==='pet_seal'){B(body,c,0,18,-6,19,16,26);B(body,c2,0,12,4,16,10,19);head.position.set(0,25,12);B(head,c,0,0,0,20,17,17);B(head,c2,0,-7,10,13,8,9);face(1,16,9,3.5);nose(-5,19,'#6b6779');for(let s of [-1,1]){B(body,c,s*17,6,0,10,4,14,[0,s*.48,s*.1]);B(body,c,s*6,6,-26,7,4,12,[0,s*.45,0])}}
  else if(id==='pet_mushroom'){B(body,c2,0,15,0,15,17,13);head.position.set(0,28,0);B(head,c2,0,0,0,15,13,13);face(-2,12,7,3.5);nose(-7,13,'#e2a8a0');A(head,Cat.sm([[17,5],[25,8],[24,12],[19,19],[8,24],[.01,25]]),c,0,0,0);B(head,'#f6d6b7',0,7,0,23,3.5,20);for(let i=0;i<6;i++){let a=i*PI/3;B(head,'#fff4dc',Math.sin(a)*16,16+2*(i%2),Math.cos(a)*15,4,1.8,4,[.2,a,0],.1)}B(head,'#fff4dc',0,25,0,4.4,1.7,4.4,null,.1);for(let s of [-1,1])paw(s,8,0,5,'#d6a78a',6,4,7)}
  else if(id==='pet_sheep'){B(body,c,0,16,-4,17,17,18);for(let k=0;k<7;k++){let a=k*PI*2/7;B(body,c,Math.cos(a)*12,21,Math.sin(a)*13-4,9,10,9)}head.position.set(0,34,6);B(head,'#cbaea5',0,0,0,18,16,15);for(let s of [-1,1]){let e=G(head,s*17,1,-1);e.rotation.z=-s*.5;B(e,c,0,0,0,8,4.8,5);B(e,'#e6b3b8',0,0,3.8,5,2.6,1.2,null,0);paw(s,10,0,5,'#927b76',6,4,7)}for(let k=-2;k<=2;k++)B(head,c,k*6,11+Math.abs(k)*-.8,2,6.8,7,7);face(-1,14,7.5,3.4);nose(-6,16,'#886d72')}
  else if(id==='pet_penguin'){B(body,c,0,26,-1,22,26,18);B(body,c2,0,23,10,16,22,9);head.position.set(0,39,1);B(head,c,0,0,0,20,17,17);B(head,c2,-7,-2,12,10.5,11,5);B(head,c2,7,-2,12,10.5,11,5);face(0,17,8,3.4);B(head,'#eab05b',0,-7,19,5,3,4);for(let s of [-1,1]){let f=G(body,s*20,23,-1);B(f,c,0,-8,0,5,14,6,[0,0,s*.25]);flaps.push(f);paw(s,10,0,5,'#eab05b',8,3.8,10)}}
  else if(id==='pet_bee'){B(body,c,0,17,-7,17,15,22);for(let z of [-8,-19])A(body,new T.TorusGeometry(z===-19?12:15.7,2.7,7,24),'#9b6d4e',0,17,z);head.position.set(0,23,10);B(head,c,0,0,0,17,16,15);face(1,14,7,3.6);nose(-5,15,'#ad7858');for(let s of [-1,1]){A(head,Cat.tube([[s*6,12,-1],[s*9,19,-2],[s*11,23,-2]],1,10),'#79533e');B(head,'#9b6d4e',s*11,23,-2,2.5);let f=G(body,s*8,25,-13);B(f,'#d9edf5',s*9,5,-3,13,3,8,[0,-s*.38,s*.45]);flaps.push(f)}B(body,'#a8784f',0,16,-29,3,3,4)}
  else if(id==='pet_ghost'){A(body,Cat.sm([[16,2],[18,8],[19,21],[17,32],[10,39],[.01,42]]),c,0,0,0);for(let i=0;i<7;i++){let a=i*PI*2/7;B(body,c,Math.cos(a)*13,3,Math.sin(a)*12,6,5,6)}head.position.set(0,27,1);face(0,16,8.5,3.6);nose(-6,17,'#a886b0');for(let s of [-1,1])B(body,c,s*17,15,3,7,6,6,[0,0,-s*.55]);A(body,new T.TorusGeometry(5,1.8,8,20,PI*1.45),c2,0,13,19,[0,0,.45])}
  else if(id==='pet_dragon'){B(body,c,0,15,-2,17,17,16);B(body,c2,0,14,10,12,13,7);head.position.set(0,34,1);B(head,c,0,0,0,21,18,18);for(let s of [-1,1]){cone(head,c2,s*12,17,-3,4.8,13,[0,0,-s*.34]);B(head,c,s*17,5,-1,7,5,5,[0,0,-s*.5]);paw(s,9,0,5,c);let w=G(body,s*11,19,-12),sh=new T.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(s*4,14,s*16,17);sh.lineTo(s*13,7);sh.lineTo(s*19,4);sh.lineTo(s*11,-2);sh.lineTo(0,0);A(w,new T.ExtrudeGeometry(sh,{depth:1.5,bevelEnabled:false}),c2,0,0,0);flaps.push(w)}B(head,c2,0,-7,12,12,7,9);face(1,17,9.5,3.6);nose(-6,21,'#679581');tail=G(body,0,10,-12);A(tail,Cat.taper(Cat.tube([[0,0,0],[0,-3,-8],[9,-2,-17],[15,4,-21]],5,14),t=>1-.82*t),c);for(let j=0;j<3;j++)cone(body,'#6da88c',0,26-j*4,-8-j*4,2.4,6,[.3,0,0])}
  Cat.bake(root)
  // 各模型自己帶輕微動作；不需要額外影格配置，裝飾和臉隨關節一起移動。
  function update(t,mv=true){let q=Math.sin(t*(d.float?4:7));body.position.y=d.float?26+Math.sin(t*2.5)*5:3+(mv?Math.abs(q)*3:Math.sin(t*2)*.5);body.rotation.z=(id==='pet_penguin'?.065:.025)*Math.sin(t*4);head.rotation.y=Math.sin(t*.9)*.09;head.rotation.z=Math.sin(t*1.8)*.035;feet.forEach((f,i)=>f.rotation.x=mv?Math.sin(t*7+i*PI)*.18:0);flaps.forEach((f,i)=>f.rotation.z=(i%2?-1:1)*Math.sin(t*(d.float?12:4))*(d.float?.35:.1));if(tail)tail.rotation.y=Math.sin(t*3)*.2}
  update(0,false);return {root,update}}
 // 沒有 WebGL 時的即時寵物圖示，與真實模型同色同輪廓，不靠 Emoji。
 function art(id){let d=D[id];if(!d)return null;let c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d');g.translate(64,62);g.lineJoin=g.lineCap='round';g.lineWidth=3;g.strokeStyle='#705043';const e=(x,y,a,b,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill();g.stroke()},p=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.stroke()};let k=d.kind
 if(k==='兔子')for(let s of [-1,1]){e(s*14,-30,9,23,d.c);e(s*14,-30,4.5,15,'#edb6b9')}
 if(k==='熊')for(let s of [-1,1]){e(s*27,-24,12,12,d.c);e(s*27,-24,6,6,d.c2)}
 if(k==='狐狸'||k==='龍')for(let s of [-1,1])p([[s*10,-24],[s*32,-49],[s*39,-10]],k==='龍'?d.c2:d.c)
 if(k==='羊')for(let i=0;i<7;i++){let a=i*Math.PI*2/7;e(Math.cos(a)*29,Math.sin(a)*23,16,14,d.c)}
 if(k==='蜜蜂')for(let s of [-1,1])e(s*33,7,18,12,'#d8eaf5')
 if(k==='蘑菇'){e(0,14,25,27,d.c2);e(0,-15,43,23,d.c);for(let s of [-1,1])e(s*22,-18,6,5,d.c2)}
 else if(k==='幽靈'){e(0,0,32,37,d.c);for(let i=-1;i<=1;i++)e(i*19,30,12,12,d.c)}
 else{e(0,11,k==='海豹'?40:34,k==='海豹'?23:31,d.c);if(['狐狸','企鵝','海豹'].includes(k))e(0,17,23,17,d.c2);if(k==='蜜蜂'){g.fillStyle=d.c2;g.fillRect(-31,22,62,8)}if(k==='龍')e(0,25,20,12,d.c2)}
 let y=k==='蘑菇'?13:4;for(let s of [-1,1]){e(s*12,y,4,5,'#493847');g.fillStyle='#fff';g.beginPath();g.arc(s*12-1,y-2,1.7,0,7);g.fill();e(s*21,y+9,4,2,'#e7adac')}e(0,y+9,4,k==='企鵝'?3:2,k==='企鵝'?'#eab05b':'#956b66');return c.toDataURL()}
 return {has,build,art,data:D}})()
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
  else if(/^tag_ex\d$/.test(kind)){let C=[['#ffd0e0','#e8507a','#fff'],['#3a2a7a','#ffd84a','#ffe27a'],['#e8b86a','#7a4a1a','#fff3c0'],['#5a1a1a','#ff7a2a','#ffb03a'],['#1a1438','#b88aff','#e8d8ff']][+kind.slice(6)];rr(x,18,w,92,46);let f=g.createLinearGradient(0,18,0,110);f.addColorStop(0,C[0]);f.addColorStop(1,C[1]);g.fillStyle=f;g.fill();g.lineWidth=8;g.strokeStyle=C[2];g.stroke()
   const crown=(X)=>{g.fillStyle=C[2];g.beginPath();g.moveTo(X-22,78);g.lineTo(X-22,50);g.lineTo(X-11,62);g.lineTo(X,44);g.lineTo(X+11,62);g.lineTo(X+22,50);g.lineTo(X+22,78);g.closePath();g.fill()};crown(x+46);crown(x+w-46);fg='#fff';st=C[1]}
  g.textAlign='center';g.textBaseline='middle';g.lineWidth=10;g.strokeStyle=st;g.strokeText(name,256,66);g.fillStyle=fg;g.fillText(name,256,66)
  let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let s=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false,depthTest:false}));s.renderOrder=999;s.scale.set(250,62,1);s.renderOrder=9;return s}
 function build(T,o={}){const root=new T.Group,parts={},upd=[]
  // 坐騎：腳下的雲或葉子滑板
  if(o.mount==='cloudmount'){let g=new T.Group;for(const [x,z,r] of [[-34,0,20],[-12,10,24],[14,8,24],[36,0,19],[0,-10,22],[20,-12,18]]){let m=new T.Mesh(new T.SphereGeometry(r,12,8),M(T,'#ffffff',.35));m.position.set(x*1.2,4,z);m.scale.y=.55;g.add(m)}g.userData.mount=1;root.add(g);upd.push(t=>{g.position.y=Math.sin(t*3)*2.5})}
  else if(o.mount==='leafboard'){let g=new T.Group,m=new T.Mesh(new T.SphereGeometry(1,16,8),M(T,'#7ac84a',.2));m.scale.set(70,6,26);g.add(m);let v=new T.Mesh(new T.BoxGeometry(124,2,3),M(T,'#3f7a2a',.1));v.position.y=5;g.add(v);g.position.y=4;g.userData.mount=1;root.add(g);upd.push(t=>{g.rotation.z=Math.sin(t*4)*.04})}
  // 新坐騎（車頭朝 +z）
  else if(o.mount){const g=new T.Group,K=(geo,c,x=0,y=0,z=0,e=.25,r)=>{let m=new T.Mesh(geo,M(T,c,e));m.position.set(x,y,z);if(r)m.rotation.set(...r);g.add(m);return m},S=(r,c,x,y,z,sx=1,sy=1,sz=1,e=.25)=>{let m=K(new T.SphereGeometry(r,16,12),c,x,y,z,e);m.scale.set(sx,sy,sz);return m},id=o.mount
   if(id==='carpet'){let m=K(new T.BoxGeometry(70,3,100),'#c8384a',0,8,0,.2);K(new T.BoxGeometry(56,3.4,86),'#ffd24a',0,8.4,0,.2);K(new T.BoxGeometry(46,3.8,76),'#7a2a8a',0,8.8,0,.2);for(const z of [-52,52])for(let x=-30;x<=30;x+=10)K(new T.ConeGeometry(2.4,8,6),'#ffd24a',x,8,z,.3,[z>0?Math.PI/2:-Math.PI/2,0,0]);upd.push(t=>{g.position.y=6+Math.sin(t*2.4)*3;g.rotation.x=Math.sin(t*3)*.04;g.rotation.z=Math.sin(t*2)*.03})}
   else if(id==='broom'){K(new T.CylinderGeometry(2.6,2.6,120,8),'#a8743a',0,30,6,.15,[Math.PI/2,0,0]);let b=K(new T.ConeGeometry(14,36,12),'#e8c06a',0,30,-60,.2,[-Math.PI/2,0,0]);K(new T.TorusGeometry(8,2.2,6,16),'#c8384a',0,30,-44,.3);upd.push(t=>{g.position.y=14+Math.sin(t*2.8)*4;g.rotation.z=Math.sin(t*2)*.05})}
   else if(id==='koi'){S(1,'#fff4ec',0,30,0,26,22,52);for(const [x,y,z,r] of [[8,44,12,10],[-10,42,-8,12],[6,40,-30,8]])S(r,'#ff6a3a',x,y,z,1,.5,1.2);K(new T.ConeGeometry(18,30,4),'#ff8a5a',0,30,-64,.25,[-Math.PI/2,0,0]);for(const s of [-1,1]){S(3.4,'#2a1a28',s*16,38,38,1,1,1,.1);K(new T.ConeGeometry(8,18,3),'#ffb08a',s*24,24,8,.25,[0,0,s*1.2])}upd.push(t=>{g.position.y=10+Math.sin(t*2.6)*4;g.rotation.y=Math.sin(t*3)*.08})}
   else if(id==='box'){const c='#d8a868';for(const [x,z,w,d] of [[0,30,64,4],[0,-30,64,4],[30,0,4,64],[-30,0,4,64]])K(new T.BoxGeometry(w,50,d),c,x,25,z,.15);K(new T.BoxGeometry(64,4,64),'#c09050',0,2,0,.1);for(const [x,z,rx,rz] of [[0,40,-.7,0],[0,-40,.7,0],[40,0,0,.7],[-40,0,0,-.7]])K(new T.BoxGeometry(x?24:60,2,x?60:24),'#e8bc80',x*.9,50,z*.9,.15,[rx,0,rz]);let pw=K(new T.CircleGeometry(7,16),'#a8743a',0,28,32.2,.1);upd.push(t=>{g.position.y=Math.abs(Math.sin(t*4))*3;g.rotation.z=Math.sin(t*4)*.03})}
   else if(id==='yarnball'){let b=S(34,'#ff8ab6',0,34,0,1,1,1,.2);for(let i=0;i<5;i++){let r=K(new T.TorusGeometry(34.5,1.2,6,40),'#ff5a90',0,34,0,.25,[i*.6,i*.9,0]);r.userData.y=1}let tail=K(new T.CylinderGeometry(1.2,1.2,40,6),'#ff5a90',-30,10,-24,.25,[0,0,1.2]);upd.push(t=>{g.children.forEach(m=>{if(m!==tail&&m.userData.y!==undefined||m===b)m.rotation.x=t*3})})}
   else if(id==='rocket'){K(new T.CylinderGeometry(14,16,70,16),'#f4f4f8',0,10,0,.2,[Math.PI/2,0,0]);K(new T.ConeGeometry(14,26,16),'#e8384a',0,10,48,.3,[Math.PI/2,0,0]);for(let i=0;i<3;i++){let a=i*Math.PI*2/3;K(new T.BoxGeometry(2,20,18),'#e8384a',Math.cos(a)*15,10+Math.sin(a)*15,-28,.3,[0,0,a])}S(6,'#7ac8ff',0,24,14,1,1,.4,.4);let f=new T.Mesh(new T.ConeGeometry(11,34,12),G(T,'#ffb03a',.9));f.rotation.x=-Math.PI/2;f.position.set(0,10,-52);g.add(f);upd.push(t=>{g.position.y=16+Math.sin(t*3)*3;f.scale.set(1,.8+Math.random()*.5,1)})}
   else if(id==='pumpkin'){let b=S(36,'#ff9a2a',0,30,0,1.25,.85,1.1,.2);for(let i=0;i<6;i++){let m=S(36,'#ff8a1a',0,30,0,.4,.84,1.1,.2);m.rotation.y=i*Math.PI/6}K(new T.CylinderGeometry(4,5,14,8),'#5a8a3a',0,62,0,.2);for(const s of [-1,1]){let w=K(new T.TorusGeometry(12,3,8,20),'#8a5a2a',s*44,12,0,.15,[0,Math.PI/2,0])}upd.push(t=>{g.position.y=Math.abs(Math.sin(t*3))*2;g.children.forEach(m=>{if(m.geometry&&m.geometry.type==='TorusGeometry')m.rotation.x=t*5})})}
   else if(id==='duck'){S(1,'#fff6d0',0,26,0,34,24,44);S(15,'#fff6d0',0,40,48);K(new T.ConeGeometry(6,13,8),'#ffa82a',0,38,64,.3,[Math.PI/2,0,0]);for(const s of [-1,1]){S(2.6,'#2a1a28',s*7.5,45,60,1,1,1,.1);S(1,'#f8eaa8',s*30,30,-4,8,14,30)}K(new T.ConeGeometry(10,18,4),'#fff6d0',0,36,-44,.25,[-Math.PI/2.4,0,0]);upd.push(t=>{g.position.y=Math.sin(t*3)*2;g.rotation.z=Math.sin(t*3)*.05})}
   else if(id==='starmount'){let sh=new T.Shape();for(let i=0;i<10;i++){let a=-Math.PI/2+i*Math.PI/5,r=i%2?24:56;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}let m=K(new T.ExtrudeGeometry(sh,{depth:8,bevelEnabled:true,bevelSize:3,bevelThickness:3}),'#ffd24a',0,6,0,.55,[Math.PI/2.3,0,0]);let gl=new T.Mesh(new T.CircleGeometry(60,24),G(T,'#fff0a0',.4));gl.rotation.x=-Math.PI/2;gl.position.y=2;g.add(gl);upd.push(t=>{g.position.y=10+Math.sin(t*2.4)*4;m.rotation.z=t*.6})}
   else if(id==='cauldron'){S(36,'#3a3a48',0,26,0,1,.8,1,.1);K(new T.TorusGeometry(32,4,8,28),'#5a5a6a',0,50,0,.15,[Math.PI/2,0,0]);let L=K(new T.CircleGeometry(30,24),'#8ae07a',0,46,0,.6,[-Math.PI/2,0,0]);let B=[];for(let i=0;i<5;i++){let b=new T.Mesh(new T.SphereGeometry(4,8,6),G(T,'#b8ff9a',.9));g.add(b);B.push(b)}upd.push(t=>{g.position.y=12+Math.sin(t*2.2)*4;B.forEach((b,i)=>{let u=(t*.7+i/5)%1;b.position.set(Math.cos(i*2.4)*18,50+u*40,Math.sin(i*2.4)*18);b.material.opacity=1-u})})}
   g.userData.mount=1;root.add(g)}
  // 特效
  if(CosAura.data[o.aura])CosAura.build(T,o.aura,root,upd)
  // 寵物：跟在旁邊（漂浮的會上下飄）
  let P=PETS[o.pet];if(CosPet.has(o.pet)&&typeof Cat!=='undefined'){let p=CosPet.build(T,o.pet),g=new T.Group;g.add(p.root);g.userData.cat=p.root;g.position.set(-76,0,-35);root.add(g);upd.push(t=>p.update(t,true))}
  else if(P&&typeof Cat!=='undefined'){try{let r=Cat.build({kind:P.kind,job:'novice',npc:true,weapon:'none',tier:1,eq:{}});let g=new T.Group;g.add(r.root);g.userData.cat=r.root;g.scale.setScalar(.5);g.position.set(-70,0,-30);root.add(g);if(P.nurse){let c=new T.Mesh(new T.BoxGeometry(14,4,4),M(T,'#ff4a5a',.4));c.position.set(0,148,10);r.root.add(c);let c2=c.clone();c2.rotation.z=Math.PI/2;r.root.add(c2)}upd.push(t=>{g.position.y=P.float?40+Math.sin(t*2.6)*8:Math.abs(Math.sin(t*3))*3;g.rotation.y=Math.sin(t*.8)*.3})}catch(e){}}
  // 名牌：頭上
  if(o.tag&&o.name){let s=tagSprite(T,o.tag,o.name);s.position.y=194+(o.hat?14:0);root.userData.tag=s;root.userData.tagY=s.position.y;root.add(s)}
  let mg=null;root.traverse(m=>{if(m.userData&&m.userData.mount&&!mg)mg=m});let mb=0;if(mg){for(const f of upd)try{f(0)}catch(e){}mb=mg.position.y}
  return {root,update(t){for(const f of upd)f(t)},mountDy:()=>mg?mg.position.y-mb:0}}
 function dispose(o){if(!o)return;let skip=new Set;o.root.traverse(m=>{if(m.userData&&m.userData.cat){try{Cat.dispose(m.userData.cat)}catch(e){}m.userData.cat.traverse(q=>skip.add(q))}});o.root.traverse(m=>{if(skip.has(m))return;if(m.geometry)m.geometry.dispose();if(m.material){if(m.material.map)m.material.map.dispose();m.material.dispose()}});if(o.root.parent)o.root.parent.remove(o.root)}
 function tagCanvas(kind,name){let T={CanvasTexture:function(c){this.c=c},SpriteMaterial:function(){},Sprite:function(){this.scale={set(){}};this.position={}},SRGBColorSpace:0};let c=null;const _C=T.CanvasTexture;T.CanvasTexture=function(cv){c=cv};try{tagSprite(T,kind,name)}catch(e){}return c}
 // 騎乘：h 角色抬高多少、p 姿勢（stand 站、board 側身衝浪、sit 坐著腳往前、in 坐進去只露上半身）
 const RIDE={cloudmount:{h:19,p:'stand'},leafboard:{h:16,p:'board'},carpet:{h:18,p:'sit'},broom:{h:46,p:'sit'},koi:{h:62,p:'sit'},box:{h:32,p:'in'},yarnball:{h:72,p:'stand'},rocket:{h:42,p:'sit'},pumpkin:{h:69,p:'sit'},duck:{h:51,p:'sit'},starmount:{h:23,p:'stand'},cauldron:{h:44,p:'in'}}
 function ride(B,id,k,t,A){let R=RIDE[id];if(!R)return B;let bob=typeof A==='object'&&A&&A.dy!=null?A.dy:(ride.dy||0)
  B.y=(B.y||0)*.2+R.h+bob;B.hx=(B.hx||0)-.06*k
  if(R.p==='stand'){B.lR=-.08;B.lL=.08;B.lean=(A?B.lean:0)+.12*k;if(!A){B.aR=-.25-.1*k;B.aL=-.25-.1*k;B.zR=.4;B.zL=.4}B.tail=.2+.1*k}
  else if(R.p==='board'){B.lR=-.32;B.lL=.32;B.lean=(A?B.lean:0)+.22*k;B.tw=(B.tw||0)+(A?0:.5*k);if(!A){B.aR=-.15-.15*k;B.aL=-.35-.15*k;B.zR=.75;B.zL=.55}B.tail=.25+.1*k}
  else if(R.p==='sit'){B.lR=-1.45;B.lL=-1.45;B.lean=(A?B.lean:0)+.08*k;if(!A){B.aR=-.5;B.aL=-.5;B.zR=.25;B.zL=.25}B.tail=1.7;B.cape=.6}
  else if(R.p==='side'){B.lR=-1.35;B.lL=-1.1;B.tw=(B.tw||0)+.9;if(!A){B.aR=-.6;B.aL=-.7;B.zR=.2;B.zL=.2}B.tail=1.5;B.cape=.6}
  else{B.lR=-1.5;B.lL=-1.5;if(!A){B.aR=-.9;B.aL=-.9;B.zR=.5;B.zL=.5}B.tail=0;B.noTail=1;B.noCape=1;B.noShield=1}
  return B}
 return {build,dispose,tagCanvas,RIDE,ride}})()
