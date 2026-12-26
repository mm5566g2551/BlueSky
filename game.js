function compatible(){
 const g=actors.getContext('2d'),cache=new Map
 function sprite(root,key){
 if(cache.has(key))return cache.get(key)
 const c=document.createElement('canvas'),W=c.width=800,H=c.height=600,b=c.getContext('2d'),img=b.createImageData(W,H),zbuf=new Float32Array(W*H).fill(-Infinity)
 root.updateWorldMatrix(true,true)
 let inv=new T.Matrix4().copy(root.matrixWorld).invert()
 root.traverse(m=>{
 if(!m.isMesh)return
 if(root.rigLayer){let p=m.parent;while(p!==root){if(p.rigLayer)return;p=p.parent}}
 let mat=new T.Matrix4().multiplyMatrices(inv,m.matrixWorld),geo=m.geometry,att=geo.attributes,idx=geo.index?.array,n=att.position.count,vec=new T.Vector3(),col=m.material.color.clone().convertLinearToSRGB(),tex=m.material.map?.image,buf=tex?.getContext('2d').getImageData(0,0,1024,1024).data
 let xs=[],ys=[],zs=[],lum=[],uv=att.uv
 for(let i=0;i<n;i++){
 vec.fromBufferAttribute(att.position,i).applyMatrix4(mat);xs.push(400+2*vec.x);ys.push((root.rigLayer?(root.userData.chest?390:root.userData.hair?215:300):578)-2*vec.y);zs.push(vec.z)
 vec.fromBufferAttribute(att.normal,i).transformDirection(mat);lum.push(.83+.22*vec.y-.12*vec.x+.1*Math.abs(vec.z))}
 for(let k=0;k<(idx?idx.length:n);k+=3){
 let a=idx?idx[k]:k,d=idx?idx[k+1]:k+1,e=idx?idx[k+2]:k+2
 let X=xs[a],Y=ys[a],A=xs[d]-X,B=xs[e]-X,C=ys[d]-Y,D=ys[e]-Y,det=A*D-B*C
 if(Math.abs(det)<.001)continue
 let x0=Math.max(0,Math.ceil(Math.min(X,xs[d],xs[e]))),x1=Math.min(W-1,Math.max(X,xs[d],xs[e])),y0=Math.max(0,Math.ceil(Math.min(Y,ys[d],ys[e]))),y1=Math.min(H-1,Math.max(Y,ys[d],ys[e]))
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
 let u=((i-X)*D-(j-Y)*B)/det,v=((j-Y)*A-(i-X)*C)/det,w=1-u-v
 if(u<0||v<0||w<0)continue
 let z=w*zs[a]+u*zs[d]+v*zs[e],h=i+W*j
 if(z<=zbuf[h])continue
 zbuf[h]=z;let L=255*(w*lum[a]+u*lum[d]+v*lum[e]),p=h*4,o=img.data
 if(buf){let U=Math.floor(1024*(w*uv.getX(a)+u*uv.getX(d)+v*uv.getX(e))),V=Math.floor(1024*(1-w*uv.getY(a)-u*uv.getY(d)-v*uv.getY(e))),q=4*(V*1024+U);o[p]=buf[q];o[p+1]=buf[q+1];o[p+2]=buf[q+2]}
 else{o[p]=L*col.r;o[p+1]=L*col.g;o[p+2]=L*col.b}
 o[p+3]=255
 }} })
 b.putImageData(img,0,0);cache.set(key,c);return c
 }
 return {setSize(w,h){actors.width=w;actors.height=h},render(){
 g.clearRect(0,0,1600,900)
 function paint(m,key,flip=1){let c=sprite(m,key);g.save();g.translate(m.position.x,900-m.position.y);g.scale(m.scale.x*flip,m.scale.y);g.drawImage(c,-200,-289,400,300);g.restore()}
 if(portrait)for(let a of [445,1155]){g.beginPath();g.ellipse(a,766,205,26,0,0,pi*2);g.fillStyle='#34484a';g.fill();g.strokeStyle='#dfb777';g.stroke()}
 for(let m of mobs)if(m.m.visible)paint(m.m,m.type+(m.boss?'b':''),m.m.rotation.y<0?1:-1)
 players.forEach(({root,layers},i)=>{
 if(!root.visible)return
 if(portrait){paint(root,i+':stand');return}
 for(const part of layers){
 let mat=part.matrixWorld.elements
 let c=sprite(part,part.uuid)
 g.save();g.transform(mat[0],-mat[1],-mat[4],mat[5],mat[12],900-mat[13])
 g.drawImage(c,-200,part.userData.chest?-195:part.userData.hair?-107.5:-150,400,300);g.restore()
 }
 })
 }}
}
function renderer(){try{return new T.WebGLRenderer({canvas:actors,alpha:true,antialias:true})}catch{return compatible()}}


const T=THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(0,1600,900,0,1,3000),ren=renderer();
ren.setSize(1600,900,false);cam.position.z=1200;
scene.add(new T.HemisphereLight(0xfff8ef,0xd5ccff,1.85))
for(let [x,y,z,i,col] of [[-4,8,5,1.76,0xfff1ce],[2,1,5,.72,0xfff6eb],[3,4,-4,2.6,0xfff5de]]){let l=new T.DirectionalLight(col,i);l.position.set(x,y,z);scene.add(l)}
const pi=Math.PI,sin=Math.sin,cos=Math.cos;
function pos(parent,m,x,y,z){parent.add(m);m.position.set(x,y,z);return m}
function group(parent,x=0,y=0,z=0){return pos(parent,new T.Group,x,y,z)}
let mats={},sphere=new T.SphereGeometry(1,28,18)
function mesh(o,geo,c,x=0,y=0,z=0){return pos(o,new T.Mesh(geo,mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.66,side:T.DoubleSide})),x,y,z)}
function ball(o,c,x,y,z,a,b=a,d=a,r=0){let m=mesh(o,sphere,c,x,y,z);m.scale.set(a,b,d);m.rotation.z=r;return m}
function lock(o,c,points,r){let path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),geo=new T.TubeGeometry(path,18,1,10,false),v=geo.attributes.position;for(let i=0;i<=18;i++){let p=path.getPointAt(i/18),a=r*(.02+Math.pow(sin(pi*i/18),.55)*(1.55-i/16));for(let j=0;j<=10;j++){let n=i*11+j;v.setXYZ(n,p.x+(v.getX(n)-p.x)*a,p.y+(v.getY(n)-p.y)*a,p.z+(v.getZ(n)-p.z)*a)}}geo.computeVertexNormals();return mesh(o,geo,c)}
function gem(o,x,y,z,r,col=0x04bcd7){
 ball(o,0x8c4825,x,y,z,r*1.22,r*1.22,r*.5);ball(o,gold,x,y,z+.6,r*1.15,r*1.15,r*.5)
 ball(o,col,x,y,z+r*.43,r*.87,r*.87,r*.48);ball(o,0xfff4e5,x-r*.27,y+r*.33,z+r*.88,r*.2)
}
function path3(o,c,ps,r){return mesh(o,new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(v=>new T.Vector3(...v))),18,r,7,false),c)}
function frill(o,c,top,bottom,h,y,n=12,k=0){
 let geo=new T.CylinderGeometry(top,bottom,h,64,5,true),v=geo.attributes.position;
 for(let i=0;i<v.count;i++){let x=v.getX(i),a=v.getY(i),z=v.getZ(i),t=Math.atan2(x,z),f=(.5-a/h),l=1+sin(t*n)*k*f;v.setXYZ(i,x*l,a+k*14*cos(t*n)*f,z*l*.86)}
 geo.computeVertexNormals();return mesh(o,geo,c,0,y,0)
}
function poly(o,c,pts,z,d=.9){
 let s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));s.closePath();
 return mesh(o,new T.ExtrudeGeometry(s,{depth:d,bevelSegments:2,bevelSize:.32,bevelThickness:.3}),c,0,0,z)
}
function kite(o,x,y,z,w,h,c){return poly(o,c,[[x,y+h],[x+w,y],[x,y-h],[x-w,y]],z)}
function ribbon(o,col,pts,w,depth=.42,lines=true){
 const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),vs=[],idx=[],steps=32,sides=16,rails=[[],[],[]]
 for(let i=0;i<=steps;i++){
  let a=i/steps,p=path.getPoint(a),v=path.getTangent(a),d=Math.hypot(v.x,v.y)||1,u=-v.y/d,b=v.x/d,r=w*(.009+Math.pow(sin(a*pi),.69)*(1.46-.98*a))
  for(let j=0;j<sides;j++){
   let t=2*pi*j/sides,l=r*cos(t);vs.push(p.x+u*l,p.y+b*l,p.z+depth*r*sin(t))
   if(i){let m=(i-1)*sides+j,n=(i-1)*sides+(j+1)%sides;idx.push(m,n,m+sides,n,n+sides,m+sides)}
  }
  if(i%2===0)[-1,1,.41].forEach((s,j)=>rails[j].push([p.x+u*r*s,p.y+b*r*s,p.z+(j===2?r*depth*.94:0)]))
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setIndex(idx);geo.computeVertexNormals();mesh(o,geo,col)
 if(lines){path3(o,0x786693,rails[0],.35);path3(o,0x87749f,rails[1],.35);path3(o,0xfff4fa,rails[2].slice(3,11),.48)}
}
const ink=0x301935,white=0xfffaff;
let gold=0xe5ac48,bronze=0x955c2e,sand=0xe9c690,ivory=0xffe4b9,linen=0xcda671,hide=0x472931,umber=0x311c26,strap=0x653b30,boot=0x4a2c2a,burg=0x881c30,wine=0x591325,flesh=0xffcdab
function drum(o,c,y,h,a,b,z=0,d=1,x=0){
 let obj=mesh(o,new T.CylinderGeometry(a,b,h,32),c,x,y,z);obj.scale.z=d;return obj
}
function plait(o,c,points,r){ribbon(o,c,points,r,.73,false)}
function makePlayer(girl){
 let root=group(scene),torso=group(root,0,0,0),head=group(torso,0,204,1),locks=group(head),cape=group(torso,-2,163,-27),legs=[],arms=[]
 head.rotation.y=girl?.27:.18;head.rotation.z=girl?.035:-.04
 head.scale.set(1.112,1.064,1.064);head.position.y=206
 function paint(blink){
 const el=document.createElement('canvas');el.width=el.height=1024
 const g=el.getContext('2d');g.translate(512,512);g.scale(10,10)
 const ell=(x,y,w,h,c,a=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,pi*2);g.fillStyle=c;g.fill()}
 function line(path,c,w=0){let p=new Path2D(path);if(w){g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
 function fade(y,h,cols){let a=g.createLinearGradient(0,y,0,y+h);cols.forEach((c,i)=>a.addColorStop(i/(cols.length-1),c));return a}
 g.fillStyle=fade(-21,65,['#edaa88','#ffdab7','#ffebd8','#ffdbc5','#e7a278']);g.fillRect(-52,-52,104,104)
 for(let s of [-1,1]){
 g.save();g.scale(s,1)
 g.save();g.translate(26,23);g.scale(1,.61)
 let bl=g.createRadialGradient(0,0,0,0,0,12);bl.addColorStop(0,girl?'#ff7589d9':'#ff8579b5');bl.addColorStop(1,'#ff787800');ell(0,0,12,12,bl);g.restore()
 for(let j=0;j<3;j++)ell(24+2.4*j,23,.42,1.42,'#dc68668c',.43)
 ell(30,21.8,1.2,.56,'#fff3dccc')
 line(girl?'M10 -4 Q19 -13 29 -6 Q20 -9 10 -4':'M10 -3 Q19 -10 29 -7 Q19 -7 10 -3',girl?'#604554':'#af7549')
 if(blink){line('M9 14 Q19 3 30 13','#451e30',2.15);g.restore();continue}
 if(!girl){g.translate(0,2.2);g.scale(.99,.91)}
 ell(19,10.6,11.25,12,fade(-1,19,['#bb939f','#fffdfa','#fff']))
 let a=19+s*1.3
 ell(a,10.45,9.12,11.95,'#321c31')
 ell(a,10.6,8.22,11.02,fade(0,22,girl?['#22162f','#262458','#326ec3','#77e8ff']:['#29182d','#452443','#a54ba5','#ffc6de']))
 ell(a,8.7,5.45,8.1,'#211329')
 ell(a,14.2,3.2,2.4,girl?'#314689':'#622969')
 for(let i=-2;i<=2;i++)ell(a+i*2,19.2-i*i*.52,.43,1,girl?'#b8ffff':'#ffedf7',i*.23)
 line(girl?'M7.7 11 Q8 -2 20 -2 Q26 -2 29 1 L33 -1 L31 3 L34 3 L30 6 L30 11 Q28 1 20 1 Q11 1 7.7 11':'M7.5 11 Q10 -1 21 -1.5 L32 -2 L30 1 L31 10 Q28 1 21 1 Q12 1 7.5 11','#321b2a')
 ell(a-s*3.5,5.8,3,3.1,'#fff');ell(a-s*5.6,10.6,.95,1,'#fff')
 g.save();g.translate(a+s*4,14.6);line('M0 -2.4 Q0 -.4 2.1 0 Q0 .3 0 2.4 Q-.35 .35 -2.1 0 Q-.3 -.35 0 -2.4','#fff');g.restore()
 line('M25 21 Q28 20 29 17','#91484e',.52)
 g.restore()}
 if(girl){
 line('M-4.2 26 Q0 28.5 4.2 26 Q3 32.1 0 32 Q-3 32 -4.2 26','#852e45')
 line('M-2.9 29 Q0 27.5 2.9 29 Q0 34 -2.9 29','#ff8790')
 }else line('M-4.3 26.6 Q-.6 30.4 4.7 25.8','#843e3e',1)
 ell(.2,22.1,1.1,.6,'#edab91')
 return Object.assign(new T.CanvasTexture(el),{colorSpace:T.SRGBColorSpace,anisotropy:4})
 }
 const open=paint(false),closed=paint(true),geo=new T.SphereGeometry(1,60,44),v=geo.attributes.position
 for(let i=0;i<v.count;i++){let a=v.getX(i),b=v.getY(i),z=v.getZ(i),x=a*43.5*(1-.08*b+.074*b*b),y=41*b;v.setXYZ(i,x,y,z*40);geo.attributes.uv.setXY(i,.5+x/102.4,.5+y/102.4)}
 geo.computeVertexNormals()
 let face=pos(head,new T.Mesh(geo,new T.MeshBasicMaterial({map:open})),0,0,0)
 let base=girl?0x1f1f33:0xc89764
 ball(head,base,0,9,-10,49,49,41)
 for(let i of [-1,1]){ball(head,flesh,i*41,-12,0,7,11,6,-i*.37);ball(head,0xdc8d68,i*43,-12,4,3.3,6.5,2,-i*.37)}
 if(!girl){
 const pale=0xffeac4,pearl=0xfff1d9,honey=0xe5b889
 for(let s of [-1,1]){
 plait(head,honey,[[20*s,31,-16],[42*s,12,-15],[44*s,-9,-12],[42*s,-37,-9]],13)
 plait(head,0xf2cf9f,[[23*s,36,-2],[42*s,15,4],[45*s,-4,3],[53*s,-22,5]],12)
 plait(head,pale,[[10*s,44,-6],[40*s,35,-6],[52*s,21,-6],[64*s,11,-5]],13)
 plait(head,pearl,[[6*s,33,-3],[18*s,52,-1],[34*s,57,-6],[46*s,56,-7]],9)
 }
 ball(head,pale,-1,30,2,45,29,35)
 ;[
 [[8,30,-1],[2,50,0],[-6,65,0],[-25,75,-2]],
 [[-2,40,0],[-17,54,1],[-32,62,2],[-51,64,1]],
 [[-4,34,0],[-26,45,5],[-47,49,5],[-66,48,7]],
 [[9,37,0],[15,51,-2],[19,60,-5],[18,74,-8]],
 [[7,32,9],[-28,35,19],[-52,28,20],[-76,31,20]],
 [[9,34,12],[-23,26,22],[-42,16,26],[-69,10,18]],
 [[9,37,13],[-26,21,30],[-45,5,22],[-60,-17,18]],
 [[2,35,4],[26,33,20],[41,19,18],[58,6,17]],
 [[16,41,14],[30,27,25],[38,7,24],[44,-15,21]],
 [[-4,37,20],[-30,11,26],[-39,-12,22],[-41,-32,18]],
 [[9,48,14],[-16,31,36],[-30,6,37],[-35,-27,30]],
 [[14,45,18],[28,24,36],[30,10,35],[38,-6,31]],
 [[13,49,21],[0,27,40],[-24,9,43],[-34,-17,36]],
 [[17,43,18],[18,28,38],[21,16,40],[26,1,38]],
 [[11,43,24],[1,22,44],[-10,2,47],[-20,-19,43]],
 [[12,41,23],[8,22,44],[2,4,44],[-8,-13,43]]
 ].forEach((p,j)=>plait(head,[pale,pearl,0xffe6bf,0xf8d8b0][j%4],p,[10,11,11,8,15,12,13,12,11,10,11,9,12,6,12,8][j]))
 }else{
 let violet=0x2a2744,indigo=0x242039
 ball(head,violet,0,25,-10,49,36,42)
 for(let i=0;i<5;i++){let a=i*7
 plait(locks,i%2?0x18172c:0x231e38,[[a-20,6,-18],[a-22,-44,-23],[-68+a,-92,-30],[-78+a,-124,-31],[-58+a,-154+i*7,-32]],18-i)}
 plait(locks,0x231f36,[[-30,-15,-19],[-71,-83,-26],[-91,-118,-24],[-81,-146,-23]],4)

 plait(head,indigo,[[-17,48,5],[-29,31,24],[-40,4,15],[-38,-12,10]],12)
 plait(head,0x2b2949,[[-8,51,4],[-19,38,31],[-27,22,32],[-38,1,25]],11)
 plait(head,0x242039,[[3,45,11],[33,25,16],[40,0,10],[42,-37,15],[41,-64,21]],9)
 plait(head,0x26213d,[[-14,51,6],[20,40,30],[35,25,28],[44,-9,18]],16)
 plait(head,0x292441,[[-16,49,0],[11,40,30],[32,21,33],[39,-2,23]],13)
 plait(head,0x302b4a,[[-21,41,18],[-7,35,36],[12,18,39],[29,4,34]],11)
 plait(head,0x292541,[[-17,38,17],[-8,30,36],[1,16,43],[14,3.5,42]],6)
 plait(head,gold,[[-10,22,43],[-15,28,44],[-22,37,42]],3.4)
  }
 // layered cloth
 for(let j=0;j<6;j++){
 let tip=[-103,-86,-61,-23,22,65][j],end=[-103,-115,-128,-111,-113,-92][j]
 let b=new T.BufferGeometry(),vv=[],ix=[]
 for(let i=0;i<=26;i++){
 let q=i/26,mid=(j-2.5)*7*(1-q)+tip*q-14*sin(q*pi),w=6+19*q,h=end*q+sin(5*q+j)*6*q
 for(let k=0;k<=8;k++){
 let s=k/8,X=mid+w*(s*2-1),Y=h+Math.pow(q,6)*(s*16+6*sin(s*7+j)+((k===2||k===6)?9:0))
 vv.push(X,Y,-8+6*sin(s*pi)+j*.75+q*9*sin(4*q+j))
 if(i&&k){let u=i*9+k;ix.push(u-10,u-9,u,u-10,u,u-1)}}
 }
 b.setAttribute('position',new T.Float32BufferAttribute(vv,3));b.setIndex(ix);b.computeVertexNormals();mesh(cape,b,j%2?0x781729:0x661527)
 }
 plait(cape,0x972235,[[0,1,5],[-31,0,6],[-65,-11,1],[-87,-35,2],[-85,-54,2]],6)
 // travel leathers
 ball(torso,umber,0,99,0,22,17,16)
 drum(torso,girl?0x5d3635:hide,128,55,girl?19:25,girl?15:19,0,.8)
 if(girl){
 poly(torso,linen,[[-16,143],[16,143],[7,117],[0,110],[-7,117]],13)
 poly(torso,ivory,[[-13,140],[13,140],[0,114]],14)
 for(let s of [-1,1]){
 ball(torso,0x44242a,s*10,139,11,10.2,12,8,-s*.25)
 path3(torso,linen,[[s*17,150,11],[s*18,141,16],[s*16,132,17],[s,131,20]],1.8)
 poly(torso,hide,[[0,109],[s*22,113],[s*28,84],[0,93]],17)
 path3(torso,gold,[[s*22,108,18],[s*13,105,21],[0,103,22]],.94)
 path3(torso,bronze,[[s*22,104,19],[s*11,102,21],[0,106,22]],.83)
 }
 kite(torso,0,132,22,2,5,gold);gem(torso,-12,102,22,3,0x821b3b)
 plait(torso,gold,[[-12,100,21],[-23,94,21],[-26,81,21],[-22,74,21]],2.3)
 }else{
 for(let s of [-1,1]){
 poly(torso,linen,[[0,151],[s*23,153],[s*19,141],[0,132]],17)
 poly(torso,ivory,[[0,151],[s*23,153],[s*19,146],[0,137]],18)
 path3(torso,0xc19069,[[s*23,126,12],[s*16,128,16],[s*10,132,20]],1.3)
 path3(torso,0xd5b38c,[[s*11,134,20],[s*11,127,21],[0,120,22]],.9)
 }
 kite(torso,0,138,21,10,10,linen);kite(torso,0,140,23,7,8,ivory)
 drum(torso,boot,111,11,22,23,0,.89)
 ball(torso,bronze,0,111,21,10,6,3)
 for(let s of [-1,1]){path3(torso,gold,[[s*9,106,23],[0,109,23],[-s*8,114,23]],1.25)}
 ball(torso,gold,0,112,25,5.6,5.6,3.8);ball(torso,gold,0,107,25,3.5,2.7,2.7)
 for(let s of [-1,1])ball(torso,umber,s*2.4,112,28.3,1.65,1.8,.55)
 }
 for(let i=0;i<3;i++){let b=ball(torso,[0x601023,0x942434,0x701126][i],0,154+i*4,0,27-i,9,26-i);b.rotation.z=(i%2?1:-1)*.2}
 poly(torso,0x751426,[[-22,157],[22,156],[6,145]],20)
 for(let s of [-1,1]){
 let leg=group(torso,s*12,98,0);leg.rotation.z=s*.21;legs.push(leg)
 let pants=girl?0x543239:0x39212a
 ball(leg,pants,0,-21,0,girl?11.6:15.6,30,girl?11:14)
 if(!girl)path3(leg,0xb8987b,[[s*-2,1,13],[s*3,-17,14],[s*7,-36,11]],.65)
 else{drum(leg,hide,-16,4,12,12);drum(leg,bronze,-17,1,12.2,12.2)}
 drum(leg,boot,-64,46,12,11)
 ball(leg,linen,0,-46,0,15,10,14)
 ball(leg,sand,0,-44,7,13,9,11)
 drum(leg,sand,-49,7,15,14)
 for(let a of [-1,1])ball(leg,linen,a*6,-63,9,2,15,2)
 drum(leg,sand,-77,12,15.6,15,0,.98)
 drum(leg,ivory,-72,2.2,15.8,15.8)
 let foot=group(leg,0,-88,1);foot.rotation.z=-leg.rotation.z
 ball(foot,boot,s*3,-1,0,17,10,17)
 ball(foot,sand,s*8,-3,8,14,8.5,13)
 drum(foot,0x372027,-10,3.8,18,17,3,1,s*5)
 drum(foot,linen,-8,2.8,18,18,3,1,s*5);ball(foot,sand,s*7,-4,9,15,6.8,13)
 }
 for(let s of [-1,1]){
 let a=group(torso,s*(girl?21:25),149,s===-1?12:3);a.rotation.z=s*.36
 let elbow=group(a,0,-32,2);arms.push({a,elbow})
 ball(a,girl?flesh:hide,0,-15,0,girl?7.5:10,22,girl?8:10)
 if(!girl){
 ball(a,sand,0,-2,1,12.5,11.5,11)
 drum(a,ivory,-5,6,12,13)
 for(let n=-1;n<=1;n++)path3(a,0xb39376,[[n*4,8,3],[n*6,3,9],[n*6,-7,11]],.45)
 }
 let leather=girl?0x54302a:sand
 ball(elbow,girl?flesh:hide,0,-1,0,8)
 drum(elbow,leather,-15,31,11.5,8.4)
 for(let j of [0,1,2]){let y=-2-j*12,r=12-j*1.45;drum(elbow,girl?boot:linen,y,3.2,r,r);drum(elbow,girl?strap:ivory,y+1.6,.86,r+.14,r+.14)}
 if(!girl)for(let k of [-1,0,1])path3(elbow,0xba976d,[[k*5,-3,10.4-Math.abs(k)],[k*4,-14,9.7-Math.abs(k)],[k*4,-24,9-Math.abs(k)]],.47)
 ball(elbow,boot,0,-34,0,9.6,10,10)
 for(let j=0;j<3;j++)ball(elbow,0x633832,(j-1)*5,-36,5,2.9,6,5)
 ball(elbow,strap,-s*6,-32,7,4.3,6,4,-.42*s)
 }
 const blade=group(arms[girl?1:0].elbow,0,-35,4)
 ball(blade,umber,0,0,0,18,3.3,3)
 ball(blade,bronze,-16,0,1,3.3)
 if(!girl){
 poly(blade,0x423c43,[[9,0],[12,14],[25,10],[70,0],[23,-7],[16,-16]],9)
 poly(blade,0xdedee2,[[12,13],[20,15],[19,10],[70,0],[19,6]],10)
 poly(blade,0xc4c6ce,[[70,0],[21,-4],[15,-10],[20,-10]],10)
 poly(blade,0x8d8c93,[[12,19],[8,9],[8,-16],[16,-8],[23,-8],[16,0],[15,10]],11)
 poly(blade,0xf1edf2,[[12,19],[5,9],[5,-15],[8,-10],[9,9]],12)
 }else{
 poly(blade,0xe1e4ee,[[8,6],[45,6],[68,0],[43,-6],[8,-6]],4)
 poly(blade,0x3e3944,[[8,4],[46,4],[64,0],[42,-2],[8,-2]],6)
 ball(blade,gold,11,0,0,2.2,8,5)
 }
 // Pivot around the pelvis. The support foot can stay planted through a lunge.
 const waist=group(root,0,98,0)
 waist.add(torso);torso.position.y=-98
 const main=arms[girl?1:0],off=arms[girl?0:1]
 main.a.position.z=32;blade.position.z=10
 const shins=legs.map(leg=>{
  const low=group(leg,0,-45,0)
  for(const obj of [...leg.children])if(obj!==low&&obj.position.y<=-44){low.add(obj);obj.position.y+=45}
  return low
 })
 const layers=[cape,...(girl?[locks]:[]),off.a,off.elbow,legs[0],shins[0],shins[0].children.find(o=>o.isGroup),legs[1],shins[1],shins[1].children.find(o=>o.isGroup),torso,head,main.a,main.elbow,blade]
 torso.userData.chest=true
 locks.userData.hair=true
 layers.forEach(p=>p.rigLayer=true)
 const tip=new T.Vector3()
 function pose(t,running,strike,show,up){
 const a=show?null:motion,u=a?clamp((t-a.start)/a.len):1
 const force=a?pulse(u,.28,.52):0,wind=a?pulse(u,.12,.32):0
 const weight=a?ease(u/.24)*(1-ease((u-.54)/.46)):0
 const run=show?0:gait,air=show?0:airMix,cycle=show?0:stride
 const d=show?0:dashMix,breathe=show?0:sin(3.6*t)
 const kind=a?.kind??0,cast=kind>=5
 const lean=force*[.29,.16,.41,.34,.35,.12,.23][kind]-.12*wind+.17*run+.29*d
 const dip=show?0:force*[10,2,14,17,5,3,5][kind]+wind*7+run*3+d*13
 const height=98-dip+1.6*breathe+run*(3-4*cos(cycle*2))
 waist.position.set(0,height,0);waist.rotation.z=-lean
 if(!show&&dash>0){
 const phase=1-dash/.27
 waist.rotation.z-=2*pi*ease(phase)
 waist.position.y+=32*sin(pi*phase)
 }
 head.rotation.z=(girl?.035:-.04)+lean*.59+.018*breathe-.055*wind
 head.rotation.y=(girl?.27:.18)+force*.18-wind*.09
 face.material.map=(!show&&t%4.5>4.36)?closed:open
 cape.rotation.z=show?0:.06*sin(5*t)-.46*run-.38*d-.34*force+.14*wind+lean*.6
 locks.rotation.z=girl&&!show?.05*sin(t*4)-.22*run-.2*force:0
 legs.forEach((leg,i)=>{
  const s=i?1:-1,travel=s*sin(cycle)*run, lift=Math.max(0,s*cos(cycle))*run
  const footX=s*(20+force*12+d*13)+travel*35+air*s*12
  const footY=Math.max(38,height-(!show&&dash>0?40*sin(pi*dash/.27):0)-10-lift*26-air*(i?39:17)-s*12*sin(lean))
  let knee=show?0:Math.acos(Math.max(-1,Math.min(1,(footX*footX+footY*footY-45*45-43*43)/(2*45*43))))
  const thigh=show?s*.21:Math.atan2(footX,footY)+Math.atan2(43*sin(knee),45+43*cos(knee))
  leg.rotation.z=thigh+lean;shins[i].rotation.z=-knee
  shins[i].children.find(o=>o.isGroup).rotation.z=knee-thigh-.25*lift-.35*air
 })
 // Local shoulder, elbow and edge angles at anticipation, contact and follow-through.
 const keys=tracks[kind]
 let base=[(girl?.48:-.47)+.32*run*sin(cycle),girl?1.81:.19,(girl?-.48:-.36)+.12*run*sin(cycle)]
 let angles=base.map((b,j)=>{
  let start=a?.from?.[j]??b
  if(u<.17)return mix(start,keys[0][j],ease(u/.17))
  if(u<.57)return curve(keys[0][j],keys[1][j],keys[2][j],(u-.17)/.4)
  return mix(keys[2][j],b,ease((u-.57)/.43))
 })
 if(!show)lastPose=angles
 main.a.position.x=mix(girl?21:-25,19,weight)
 main.a.rotation.z=angles[0]+lean
 main.elbow.rotation.z=angles[1]
 blade.rotation.z=angles[2]-angles[0]-angles[1]
 off.a.rotation.z=mix((girl?-.35:.34)-.39*run*sin(cycle),cast?1.4:-1.18,force)+.36*wind
 off.elbow.rotation.z=mix(girl?.14:-.1,cast?.53:-.44,force)
 root.updateMatrixWorld(true)
 tip.set(68,0,0).applyMatrix4(blade.matrixWorld)
 if(!show&&a&&u>.13&&u<.72){
 const X=tip.x+viewOffset,Y=900-tip.y
 if(!trail.length||Math.hypot(X-trail.at(-1).x,Y-trail.at(-1).y)>1)trail.push({x:X,y:Y,t})
 }
 }
 return {root,pose,layers}

}
for(let i of [445,1155]){let a=group(scene,i,121,-250);a.rotation.x=.16;drum(a,0x162029,0,24,210,211);drum(a,0xb18b57,8,3,212,212);drum(a,0x374c50,12,4,210,210);drum(a,0x8a815f,14,2,191,191);drum(a,0x26393e,15,2,189,189);ball(a,0x15252b,0,16,0,140,2,64);a.name='stand'}
const players=[makePlayer(false),makePlayer(true)]
let pick=0

// 楓之谷/RO 式小比例：角色與怪物的畫面縮放
const PS=.52,MS=.72
const maps=[
 {name:'蜜梨谷',sub:'風車小徑',width:4600,start:480,filter:'',dust:'#fffcdac9',style:'valley',
  ladders:[[140,444],[1484,421],[2270,477],[3240,393],[4180,435],[330,240,444],[2420,205,477]],
  stages:[[0,4600,688],[0,382,444],[1090,1600,421],[1710,2110,298],[2170,2590,477],[2760,3400,393],[3510,3890,270],[4060,4520,435],[240,720,240],[2300,2720,205]],
  chests:[[600,240],[2640,205],[3820,270]],
  portal:{x:4545,y:688,to:1,at:200,label:'月影沼澤（建議 Lv.5）'},
  npc:{x:650,name:'梅拉',line:'蜜梨谷的果子都靠你守護了，需要什麼儘管說。',robe:'#5a8f4a',hair:'#e9dcc4'},
  spawn(){
   mob('pear',850,688,1);mob('pear',1075,688,.83);mob('pear',1300,688,1.11);mob('pear',278,444,.79);mob('pear',1195,421,.88)
   for(let a of [1570,1790,1980,2230,2520,2790,2980,3190,3430,3620,3820,4020])mob('pear',a,688,.85+sin(a)*.15)
   for(let [l,r,b] of stages.slice(3,8)){mob('pear',l+100,b,.83);mob('pear',r-83,b,.88)}
   mob('pear',440,240,.85);mob('pear',560,240,.9);mob('pear',2470,205,.9);mob('pear',2560,205,.85)
   for(let a of [960,1450,2000,2650,3150,3700])for(let j=0;j<4;j++)mob('pear',a+j*42,688,.62,false,true)
   mob('pear',4300,688,1.88,true)
  }},
 {name:'月影沼澤',sub:'螢火濕地',width:4200,start:200,filter:'',style:'swamp',bg:'hue-rotate(45deg) saturate(.75) brightness(.5)',dust:'#d4ff8ee0',
  ladders:[[420,450],[1520,470],[2760,455],[620,215,450],[2300,150,330]],
  stages:[[0,4200,688],[260,720,450],[880,1240,300],[1380,1900,470],[2050,2480,330],[2600,3150,455],[3300,3700,300],[480,860,215],[2150,2560,150]],
  chests:[[780,215],[2480,150],[3600,300]],
  portal:{x:70,y:688,to:0,at:4470,label:'蜜梨谷'},
  npc:{x:330,name:'旅商 托比',line:'沼澤裡的好東西多，危險也多。藥水帶夠了沒？',robe:'#6a5a9a',hair:'#3b3350'},
  spawn(){
   for(let a of [620,980,1300,1700,2100,2500,2900,3250])mob(a%2?'wisp':'slime',a,688,.9+sin(a)*.12)
   for(let [l,r,b] of stages.slice(1,7)){mob('wisp',l+110,b,.85);mob('slime',r-90,b,.9)}
   mob('wisp',560,215,.85);mob('slime',700,215,.9);mob('slime',2230,150,.9);mob('wisp',2380,150,.85)
   for(let a of [800,1250,1850,2350,2900,3400])for(let j=0;j<4;j++)mob(j%2?'slime':'wisp',a+j*44,688,.66,false,true)
   mob('golem',3950,688,1.35,true)
  }}
]
const kinds={
 pear:{hp:155,dmg:16,reach:105,xp:20,coin:10,mid:53,top:128},
 wisp:{hp:520,dmg:26,reach:115,xp:34,coin:22,mid:62,top:118},
 slime:{hp:700,dmg:30,reach:105,xp:38,coin:25,mid:34,top:95},
 golem:{hp:5200,dmg:64,reach:200,xp:160,coin:400,mid:80,top:170}}
const build={
 pear(m,boss){
  ball(m,boss?0x9439ce:0xf58830,0,45,0,51,45,45);ball(m,0xffdd93,0,36,18,44,32,30)
  for(let s of [-1,1]){
   ball(m,0x81402a,24*s,8,16,14,10,14);ball(m,0xfabc5a,45*s,31,6,10,14,9,.46*s)
   ball(m,ink,s*19,44,44,5,8,4);ball(m,white,s*19-1,47,48,2)
   ball(m,0xf88766,s*28,34,39,6,3,4)
   ball(m,s<0?0x70ae13:0xa3d921,19*s,99,0,12,29,9,-s*1.04)
  }
  ball(m,0x5d3124,0,36,48,4,3,2);ball(m,0x7e4e2a,0,86,0,5,14,5,.2)
 },
 wisp(m){
  ball(m,0x5b6cff,0,62,0,36,38,34);ball(m,0xbfe9ff,0,58,14,26,26,22)
  ball(m,0x6f7dff,0,30,0,20,18,18);ball(m,0x8d9bff,4,14,0,11,10,10);ball(m,0xa9b4ff,8,3,0,6,6,6)
  for(let s of [-1,1]){ball(m,ink,s*11,62,34,5,8,4);ball(m,white,s*11-1,65,38,2);ball(m,0x9fdcff,s*37,52,4,9,6,7,.5*s)}
  ball(m,0x8affff,0,104,0,8,16,8);ball(m,0xffffff,0,100,5,4,8,4)
 },
 slime(m){
  ball(m,0x3f8f5a,0,30,0,50,32,42);ball(m,0x7fd38a,0,34,10,42,26,34);ball(m,0xd8ffd8,-18,48,34,9,5,4)
  for(let s of [-1,1]){ball(m,ink,s*15,36,42,5,7,3);ball(m,white,s*15-1,39,45,2)}
  ball(m,0x6a4a2a,0,68,0,3,10,3);ball(m,0x9be06a,9,78,0,10,4,5,.5);ball(m,0x9be06a,-9,76,0,8,4,5,-.5)
 },
 golem(m){
  ball(m,0x5e6658,0,70,0,58,58,46);ball(m,0x7b8574,0,128,4,34,30,30)
  ball(m,0x4f8a3a,-20,112,18,30,10,26,.3);ball(m,0x67a84a,22,100,22,22,9,20,-.4);ball(m,0x4f8a3a,-8,152,6,22,8,18)
  for(let s of [-1,1]){
   ball(m,0x666f60,s*66,72,6,24,38,22,s*.3);ball(m,0x7b8574,s*76,36,10,22,18,20)
   ball(m,0x585f53,s*26,14,0,22,18,22);ball(m,0x7dfff0,s*12,132,33,6,4,3)
  }
  ball(m,0x7dfff0,0,80,44,12,12,5)
 }}
let width=0,ladders=[],stages=[],mapId=0,rocks=[]
const mobs=[]
const kindName={pear:'蜜梨怪',wisp:'螢火幽靈',slime:'沼澤史萊姆',golem:'沼澤石像王'},speeds={pear:95,wisp:125,slime:125,golem:55}
function mob(type,x,y,r,boss=false,mini=false){
 let m=group(scene),k=kinds[type];m.rotation.y=-.36
 build[type](m,boss)
 let st=stages.find(([l,h,a])=>a===y&&x>=l&&x<=h)||[0,width]
 let o={m,x,y,hy:y,r0:r*MS,r:r*MS,type,boss,home:x,wait:0,ice:0,dot:null,mid:k.mid,top:k.top,reach:k.reach,dmg:k.dmg,xp:k.xp,coin:k.coin,max:k.hp,ranged:type==='golem',fly:type==='wisp',speed:speeds[type],lo:st[0]+30,hi:st[1]-30}
 if(type==='pear'){if(boss)Object.assign(o,{max:2100,dmg:48,reach:190,xp:60,coin:150,speed:75});else if(x>1600)o.max=325}
 o.name=boss?(type==='pear'?'蜜梨谷守衛':'沼澤石像王'):''
 if(mini)Object.assign(o,{max:Math.round(o.max*.4),xp:Math.round(o.xp*.45),coin:Math.round(o.coin*.5),dmg:Math.round(o.dmg*.7)})
 o.base={max:o.max,xp:o.xp,coin:o.coin,dmg:o.dmg}
 roll(o);mobs.push(o)
}
// 重生時重新決定是否為精英怪（10%）：體型大、血量 3 倍、獎勵 3 倍
function roll(o){
 let e=o.elite=!o.boss&&Math.random()<.1,b=o.base
 o.r=o.r0*(e?1.3:1);o.m.scale.setScalar(o.r)
 o.max=b.max*(e?3:1);o.xp=b.xp*(e?3:1);o.coin=b.coin*(e?3:1);o.dmg=Math.round(b.dmg*(e?1.4:1))
 o.h=o.max;o.x=o.home;o.y=o.hy;o.goal=null;o.dot=null
}
// 巡邏、發現玩家就追；幽靈會飛，史萊姆用跳的
function ai(m,dt){
 if(m.ice>clock||m.wind)return
 let dxp=x-m.x,dyp=y-m.y,sp=m.speed*(m.elite?1.15:1)
 let aggro=Math.abs(x-m.home)<(m.boss?650:560)&&Math.abs(dxp)<520&&(m.fly?Math.abs(dyp)<400:Math.abs(dyp)<130)
 let tx
 if(aggro)tx=Math.abs(dxp)<m.reach*.4?m.x:x-Math.sign(dxp)*m.reach*.3
 else{if(m.goal==null||clock>m.goalT){m.goal=m.home+Math.random()*260-130;m.goalT=clock+2+Math.random()*3}tx=m.goal;sp*=.45}
 if(m.type==='slime'){m.hop=(m.hop||0)+dt*6;if(sin(m.hop)<0)sp*=.1}
 let d=tx-m.x;m.x+=Math.sign(d)*Math.min(Math.abs(d),sp*dt)
 if(m.fly){let ty=aggro?Math.min(688,y-15):m.hy;m.y+=Math.sign(ty-m.y)*Math.min(Math.abs(ty-m.y),sp*.6*dt);m.x=Math.max(40,Math.min(width-40,m.x))}
 else m.x=Math.max(m.lo,Math.min(m.hi,m.x))
}
let ctx,seed=7942
function R(a=0,b=1){seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647}
function fill(c,s,w){if(c){ctx.fillStyle=c;ctx.fill()}if(s){ctx.strokeStyle=s;ctx.lineWidth=w;ctx.stroke()}}
function box(x,y,w,h,r,c,s,b=2){ctx.beginPath();ctx.roundRect(x,y,w,h,r);fill(c,s,b)}
function oval(x,y,w,h,c,r=0,s,b=2){ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,pi*2);fill(c,s,b)}
function grad(y,h,...a){let f=ctx.createLinearGradient(0,y,0,y+h);a.forEach((c,i)=>f.addColorStop(i/(a.length-1),c));return f}
function flower(x,y,s){for(let j=0;j<5;j++)oval(x+cos(j*1.257)*s,y+sin(j*1.257)*s,s*.9,s*.61,'#fffcee',j*1.257);oval(x,y,s*.62,s*.62,'#ffb51a')}
// 地圖材質：蜜梨谷是草地與花，月影沼澤是青苔石與發光蘑菇
const THEMES={
 valley:{base:'#5d3929',stone:['#d89955',['#ae6e40','#bf804d','#b17545'],'#75452c'],edge:'#694327',speck:'#63391a33',shade:['#412113ce','#34100a33','#34100a00'],
  vine:['#394822','#548127','#80a326'],lip:['#d3ec4a','#83ba20','#396718'],blade:['#406414',['#679718','#72ac14','#77b215']],top:['#f9f996','#c1dd39','#a1cb20'],
  tip:['#b3d62e','#8fbc1c','#fff99585','#a8cd39'],tuft:['#598926','#9bbc2f'],ladder:['#bd7944','#693e25','#ffe39a','#c47a43','#703b23'],bush:['#294b31','#457c36','#588d2d'],sky:['#f5ffff04','#d9f6ff33','#f5ffe551']},
 swamp:{base:'#1d2a2e',stone:['#5a7a80',['#3a5258','#44606a','#3d5660'],'#22343a'],edge:'#16242a',speck:'#0b151844',shade:['#08101ad8','#08101a44','#08101a00'],
  vine:['#173a2a','#2f6a4a','#4aa074'],lip:['#8fe0b0','#3c8a6a','#1d4a3a'],blade:['#1d4434',['#2f7a5a','#38906a','#2a6a50']],top:['#c8ffd8','#6cc29a','#3f9a78'],
  tip:['#7ad6a8','#4fb088','#d8fff085','#6ad0a0'],tuft:['#2f6a50','#5fae86'],ladder:['#5e6a72','#2a3238','#a8c0c8','#5a7078','#2a3238'],bush:['#0e1a22','#1c3640','#23434a'],sky:['#0a183004','#10284033','#0a183055']}}
function drawLand(){
let keep=ctx;ctx=land.getContext('2d');seed=7942+mapId*131;lamps=[]
let P=THEMES[maps[mapId].style],deco=maps[mapId].style==='swamp'?(a,b,sz)=>mushroom(a,b+4,sz*1.6,['#7af0ff','#c8a0ff','#9affc8'][Math.floor(R(0,3))]):flower
land.width=width;land.style.width=(width/16)+'%';document.querySelector('img').style.width='116%'
box(0,0,width,900,0,grad(0,680,...P.sky))
for(let [l,r,y] of stages){
let h=l===0&&r===width?260:93
ctx.save();box(l,y-6,r-l,h,34,P.base);ctx.clip()
for(let row=0;row<5;row++)for(let i=l-45;i<r;){let w=R(43,100),a=y+row*48;box(i,a,w,51,R(10,20),grad(a,51,P.stone[0],P.stone[1][Math.floor(R(0,3))],P.stone[2]),P.edge,3);for(let k=0;k<6;k++)oval(i+R(8,w-8),a+R(7,41),R(1,5),R(1,3),P.speck);i+=w}
box(l,y,r-l,h,0,grad(y,84,...P.shade));ctx.restore()
for(let i=l+16;i<r-10;i+=R(50,133)){
let len=R(3,11)
for(let j=0;j<len;j++){let a=i+sin(j*.6)*7,b=y+26+8*j;oval(a,b,2,7,P.vine[0]);oval(a+(j%2?6:-6),b,5,10,j%2?P.vine[1]:P.vine[2],j%2?1:-1)}
}
box(l-3,y-14,r-l+6,50,22,grad(y-14,50,...P.lip))
for(let i=l+10;i<r-6;i+=5){let f=R(10,25);oval(i,y+18,7,f,P.blade[0],.22);oval(i,y+12,6,f,P.blade[1][Math.floor(R(0,3))],.25)}
box(l-2,y-14,r-l+4,30,15,grad(y-14,30,...P.top))
for(let i=l+9;i<r-8;i+=3){oval(i,y+R(10,20),R(1,4),R(3,10),R()>.4?P.tip[0]:P.tip[1],R(-1,1));oval(i,y+R(-14,7),R(1,5),R(1,3),P.tip[2]);if(R()<.36)oval(i,y-15,2,R(4,12),P.tip[3],R(-1,1))}
for(let i=l+22;i<r-30;i+=R(100,190)){for(let j=0;j<12;j++)oval(i+R(-16,16),y-19,5,R(10,22),j%2?P.tuft[0]:P.tuft[1],R(-1.3,1.3));deco(i,y-29,6);deco(i+16,y-23,4)}
}
for(let [x,y,bt=688] of ladders){
for(let i of [-26,26])box(x+i-6,y-16,12,bt+19-y,6,P.ladder[0],P.ladder[1],4)
for(let j=y+8;j<bt-1;j+=31)box(x-35,j,70,12,5,grad(j,12,P.ladder[2],P.ladder[3]),P.ladder[4],3)
}
for(let i=0;i<width;i+=14){let y=893+22*sin(i*.014)+R(-14,14);oval(i,y,32,53,P.bush[0],R(-1,1));oval(i,y-5,19,35,R()>.55?P.bush[1]:P.bush[2],R(-1,1));if(R()<.16)deco(i,y-27,9)}
ctx=keep
}
ctx=ui.getContext('2d');ctx.lineJoin='round'
const cream='#fff5ce',dark='#322033',brown='#653a24'
function txt(s,x,y,n,c='#fff',align='center',stroke='#432939',w=5){ctx.font='900 '+n+'px "Noto Sans CJK TC",sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineWidth=w;ctx.strokeStyle=stroke;if(w)ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)}
function star(x,y,r,c){ctx.beginPath();for(let j=0;j<8;j++){let a=j*pi/4,b=j%2?r*.25:r;ctx.lineTo(x+b*cos(a),y+b*sin(a))}fill(c)}
function glow(x,y,r,c){let f=ctx.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');oval(x,y,r,r,f)}
const skills=[
 ['影襲飛刃','命中同一目標兩次','#c390ff',37,.39],
 ['熔星火球','爆炸波及附近敵人','#ff9151',82,.56],
 ['冰晶箭','命中凍結 1.8 秒','#84eaff',63,.4],
 ['雷光彈','每三發觸發雙倍傷害','#ffdb56',54,.32],
 ['幽魂球','追蹤射程內的目標','#64f6bf',76,.48],
 ['裂地震波','沿地面穿透所有敵人','#e0b072',58,.5],
 ['劇毒飛鏢','中毒 4 秒，每秒 70% 傷害','#9dff5a',30,.3],
 ['刀刃風暴','召喚環繞飛刃，碰到就砍，可疊 12 把','#d6c3ff',30,.42],
 ['連鎖閃電','瞬間在 5 個敵人之間彈跳','#9fe8ff',58,.4],
 ['隕石雨','前方降下 5 顆隕石，範圍爆炸','#ff7a3a',92,.85]]
const gems=[
 ['多重投射','五發扇射，每發傷害 55%','#e2acff'],
 ['穿透','額外穿過 3 個敵人','#67dbff'],
 ['分裂','首次命中分出兩枚半傷彈','#ff9767'],
 ['連鎖','最多彈往 3 個新目標','#ffda64'],
 ['巨化','半徑 × 2，傷害 +45%，施放較慢','#ff799c'],
 ['極速施法','施速 +80%，每發傷害 −20%','#84e2fd'],
 ['吸血','回復實際傷害的 8%','#ff6580'],
 ['冰霜轉化','轉冰傷，凍結 1.2 秒','#75edcd'],
 ['點燃','燃燒 3 秒，每秒 40% 傷害','#ff8a3d'],
 ['致命一擊','25% 機率造成雙倍傷害','#fff27a']]
const clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>clamp(n)**2*(3-2*clamp(n)),mix=(a,b,f)=>a+(b-a)*f
const pulse=(t,p,q)=>ease(t/p)*(1-ease((t-p)/(q-p+.26)))
function curve(a,b,c,t){const j=t*2;return j<1?mix(a,b,j*j*(2-j)):mix(b,c,1-(2-j)**2*j)}
const tracks=[
 [[1.55,1.12,1.08],[1.39,.31,-.01],[.45,.05,-1.26]],
 [[-.68,.55,-1.51],[1.02,.42,-.27],[1.79,.81,1.05]],
 [[-.73,1.59,.14],[1.54,.06,.07],[1.26,.29,-.16]],
 [[1.82,1.1,1.59],[1.52,.1,.04],[.07,-.11,-1.65]],
 [[1.76,.94,.93],[1.1,.22,-.51],[.24,-.36,-1.44]],
 [[-.5,1.27,.82],[1.29,.34,.12],[1.48,.63,.7]],
 [[.13,.3,-.93],[1.15,.25,-.23],[1.59,.78,.82]]
]
let motion=null,lastPose=null,combo=-1,chainUntil=-1,queued='',expires=0,gait=0,airMix=0,dashMix=0,stride=0,trail=[],sparks=[],waves=[]
let cooldown={Q:0,E:0},rollDir=1,back=null,backEnd=0,hits=0,hitEnd=0,focus=0,echoes=[]
function skill(k){
 if(cooldown[k]>clock)return
 climb=null
 if(k==='Q'){
 let target=mobs.filter(m=>m.h>0&&Math.abs(m.y-y)<80&&(m.x-x)*dir>=-15&&Math.abs(m.x-x)<490).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0]
 if(!target)return
 const origin=x
 x=Math.max(48,Math.min(width-48,target.x+dir*64))
 echoes.push({x:origin,to:x,y:y-50,t:clock})
 dir=-dir;back=target;backEnd=clock+1.05;inv=Math.max(inv,.2)
 cooldown.Q=clock+3
 }else{
 cooldown.E=clock+5
 rings.push({x,y:y-45,t:clock,r:319,c:'#79efff'})
 for(const m of mobs)if(m.h>0&&Math.hypot(m.x-x,m.y-y)<319){
 hit(m,{p:27+level*2,k:2,g:[]},1);m.wind=0
 }
 }
 cd=.12;motion={kind:k==='Q'?2:6,len:.33,start:clock,from:lastPose,hit:true}
 trail=[];chainUntil=clock+.65
}
function enemy(m){
 const reach=m.reach
 if(m.ice>clock){m.wind=0;return}
 if(m.ranged&&clock>(m.throwAt||0)&&Math.abs(m.x-x)<950&&Math.abs(m.x-x)>reach*.7){
  m.throwAt=clock+2.6
  let tt=Math.max(.55,Math.abs(x-m.x)/560),sy=m.y-120*m.r
  rocks.push({x:m.x,y:sy,vx:(x-m.x)/tt,vy:(y-30-sy)/tt-450*tt,t:clock})
 }
 if(!m.wind){
 if((m.next||0)<=clock&&Math.abs(m.x-x)<reach&&Math.abs(m.y-y)<70){
 m.aim=Math.sign(x-m.x)||1;m.wind=clock+(m.boss?.62:.46)
 }
 return
 }
 if(clock<m.wind)return
 m.wind=0;m.next=clock+(m.boss?.85:1.2)
 let center=m.x+m.aim*reach*.46
 rings.push({x:center,y:m.y-35,t:clock,r:reach*.62,c:'#ff634b'})
 if(Math.abs(center-x)>reach*.62||Math.abs(m.y-y)>72)return
 hurt(m.dmg)
}
function hurt(n){
 if(dash>0){focus=clock+.9;damage.push({x,y:y-125,n:'閃避',t:clock});return}
 if(inv>0)return
 hp-=n;inv=.65;hits=0;hitEnd=0;shake=Math.max(shake,8);sfx('hurt')
 damage.push({x,y:y-110,n:'-'+n,t:clock,c:'#ff7a7a'})
 if(hp<=0){
 hp=maxHP();x=maps[mapId].start;y=688;viewOffset=0;climb=null;vel=jumps=0;inv=3
 back=null;focus=chainUntil=0;motion=null;queued='';spells=[];rocks=[]
 }
}
function stones(dt){
 rocks=rocks.filter(r=>{r.vy+=900*dt;r.x+=r.vx*dt;r.y+=r.vy*dt
  if(Math.hypot(r.x-x,r.y-(y-40))<46){hurt(40);rings.push({x:r.x,y:r.y,t:clock,r:70,c:'#b9c7a8'});return false}
  if(r.y>=688){rings.push({x:r.x,y:688,t:clock,r:60,c:'#b9c7a8'});return false}
  return clock-r.t<4})
}
function combat(dt){
 gait=mix(gait,dx&&!jumps?1:0,1-Math.exp(-17*dt))
 airMix=mix(airMix,jumps?1:0,1-Math.exp(-18*dt))
 dashMix=mix(dashMix,dash>0?1:0,1-Math.exp(-24*dt))
 stride+=dt*(13+3*gait)
 if(clock>expires)queued=''
 if(dash>0)return false
 if(queued==='Q'||queued==='E'){
 const key=queued;queued='';skill(key);return false
 }
 if(queued&&motion?.hit&&clock-motion.start>motion.len*.48&&((queued==='F')!==(motion.kind>=5)))cd=0
 if(cd<=0&&(queued||down('S')||down('F'))){
 let spell=(queued||(down('F')?'F':'S'))==='F';queued=''
 if(!spell)combo=jumps?-1:clock<chainUntil?(combo+1)%4:0
 let kind=spell?5+casts%2:jumps?4:combo;sfx(spell?'spell':'swing')
 cd=spell?stats().delay:[.23,.25,.20,.37,.29][kind]
 motion={kind,len:cd*1.16,start:clock,from:lastPose,hit:false}
 chainUntil=clock+cd+.45;trail=[]
 }
 if(!motion)return false
 let a=motion
 if(!a.hit&&clock-a.start>=a.len*.31){
 a.hit=true
 if(a.kind>=5){fire();return false}
 waves.push({x,y,dir,t:clock,k:a.kind})
 return true
 }
 return false
}
function slashes(){
 trail=trail.filter(p=>clock-p.t<.125)
 sparks=sparks.filter(p=>clock-p.t<.25)
 waves=waves.filter(p=>clock-p.t<.24)
 ctx.save();ctx.lineCap='round'
 for(let i=1;i<trail.length;i++){
 let p=trail[i-1],q=trail[i];ctx.globalAlpha=clamp(1-(clock-p.t)*8)
 ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);fill(null,'#af64ff',12);fill(null,'#fff7fe',4)
 }
 for(let w of waves){
 let a=(clock-w.t)/.24,k=w.k,p=1-(1-a)**3
 ctx.save();ctx.translate(w.x,w.y-58);ctx.scale(w.dir*.7,.7)
 ctx.globalAlpha=(1-a*a)*.95
 let col=['#9052ff','#39dcff','#ffce70','#ec58ff','#69b6ff'][k]
 ctx.shadowColor=col;ctx.shadowBlur=10
 for(let j=0;j<(k===3?2:1);j++){
 let sign=k===1||j?-1:1,r=132+205*p
 ctx.beginPath()
 if(k===2){ctx.moveTo(75,-10);ctx.lineTo(r+34,-2);ctx.lineTo(90,9);ctx.lineTo(136,0)}
 else{
 let v=k===4?50:0
 ctx.moveTo(62,-105*sign)
 ctx.bezierCurveTo(r*.69,-151*sign,r+102,(-100+v)*sign,r,(-62+p*124+v)*sign)
 ctx.quadraticCurveTo(r*.58,(126+v)*sign,83,68*sign)
 ctx.quadraticCurveTo(r*.66,(90+v)*sign,r-26,(-67+p*124+v)*sign)
 ctx.bezierCurveTo(r+14,(-119+v)*sign,r*.55,-105*sign,62,-105*sign)}
 fill(col+'ae','#fffaff',2.5)
 }
 ctx.restore()
 }
 for(let p of sparks){let q=(clock-p.t)*4;ctx.globalAlpha=1-q;let X=p.x+p.vx*q,Y=p.y+p.vy*q+40*q*q;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-p.vx*.23,Y-p.vy*.23);fill(null,p.color,4*(1-q))}
 ctx.restore()
}
let active=0,links=[0,3],spells=[],rings=[],casts=0,level=1,xp=0,viewOffset=0,climb=null,modal=false
try{let v=JSON.parse(localStorage.getItem('blue-links'));if(v&&skills[v.a]&&Number.isInteger(v.a)&&Array.isArray(v.l)&&v.l.length<=3&&v.l.every(i=>Number.isInteger(i)&&gems[i])){active=v.a;links=v.l}}catch{}
const menu=document.querySelector('#menu'),bar=document.querySelector('#bar')
function stats(){
 let [name,info,col,power,delay]=skills[active],on=i=>links.includes(i)
 let multi=on(0)&&active<7?.55:1
 return {col:on(7)?'#92faff':col,power:Math.round((power+level*3+flatAtk()*.8)*multi*(on(4)?1.45:1)*(on(5)?.8:1)*(1+stat('spell')/100)*gemMul(active)),delay:delay*(on(4)?1.3:1)/(on(5)?1.8:1)/(1+stat('cast')/100),aoe:(on(4)?1.6:1)*(1+stat('aoe')/100)}
}
function display(){
 let q=stats()
 bar.innerHTML='<strong style="color:'+q.col+'">◆ '+skills[active][0]+'</strong>　'+links.map(i=>gems[i][0].slice(0,2)).join(' · ')+'　⌃'
 bar.hidden=portrait
 menu.hidden=!modal
 menu.className=panel
 if(!modal)return
 if(panel!=='skills'){menu.innerHTML=panelHTML();return}
 let cards=(list,chosen,k)=>list.map(([title,sub,c],i)=>'<button data-'+k+'="'+i+'" style="--gem:'+c+'" aria-pressed="'+chosen.includes(i)+'"><b>'+title+'</b><small>'+sub+'</small></button>').join('')
 let sk=skills.map((v,i)=>[v[0]+'　Lv.'+gemLv[i],v[1],v[2]])
 menu.innerHTML='<header>技能連結 <span>單次 '+q.power+' 傷害　每秒 '+(1/q.delay).toFixed(1)+' 次</span><button id="ok">返回戰鬥 ×</button></header><h4>主動技能　選 1 顆</h4><section>'+cards(sk,[active],'skill')+'</section><h4>輔助符石　'+links.length+' / 3　'+(links.length===3?'再次點選已裝備符石即可卸下':'可自由裝卸')+'</h4><section class="gems">'+cards(gems,links,'gem')+'</section><footer>Z 四連斬　X 翻滾　Q 影步背刺　E 霜環破冰　V 寶石技能　↑ 傳送門／商店　I 背包　P 天賦　H 藥水　M 靜音<br>第四刀、背刺、破冰及閃避反擊造成 1.8 倍傷害　<button id="reset">清除存檔</button></footer>'
}
function manage(){openPanel(modal&&panel==='skills'?'':'skills')}
bar.onclick=manage;menu.onclick=e=>{
 let b=e.target.closest('button');if(!b)return
 audio()
 if(b.id==='ok'){openPanel('');return}
 if(rpgClick(b))return
 if(b.id==='reset'){if(b.dataset.sure){wiped=true;try{localStorage.removeItem('blue-save')}catch{};location.reload()}else{b.dataset.sure=1;b.textContent='再按一次確認清除';b.style.borderColor='#ff7a7a'}return}
 if(b.dataset.skill!=null)active=+b.dataset.skill
 else{let i=+b.dataset.gem;if(links.includes(i))links=links.filter(n=>n!==i);else if(links.length<3)links.push(i);else{menu.querySelector('h4:last-of-type').style.color='#ffb869';return}}
 try{localStorage.setItem('blue-links',JSON.stringify({a:active,l:links}))}catch{}
 display()
}
function nearest(a,b,seen,range,front=0){
 let best=null
 for(let m of mobs){if(m.h<=0||seen.has(m)||(m.x-a)*front<0)continue
 let d=Math.hypot(m.x-a,m.y-m.mid*m.r-b);if(d<range){best=m;range=d}}
 return best
}
function fire(){
 let q=stats();casts++
 if(active===7){castVortex(q);return}
 if(active===8){castArc(q);return}
 if(active===9){castMeteor(q);return}
 let target=nearest(x,y-52,new Set,880,dir)
 let angle=target?Math.atan2(target.y-target.mid*target.r-y+52,target.x-x):dir===1?0:pi
 for(let i of (links.includes(0)?[-2,-1,0,1,2]:[0])){
 let a=angle+i*.155
 spells.push({x:x+dir*32,y:active===5?y-22:y-52,a:active===5?(dir===1?0:pi)+i*.04:a,p:q.power*(active===3&&casts%3===0?2:1),color:q.col,k:active,g:links.slice(),r:(links.includes(4)?30:15)*(1+stat('aoe')/100),life:1.18,seen:new Set,chain:links.includes(3)?3:0,pierce:active===5?99:links.includes(1)?3:0,split:links.includes(2)})}
}
function hit(m,s,scale){
 if(m.h<=0)return
 const crit=s.k===-1&&(m.ice>clock||back===m&&backEnd>clock||focus>clock||motion.kind===3)
 if(crit){
 scale*=tstat('keyDex')?2.4:1.8;focus=0
 if(m===back)back=null
 m.ice=0
 rings.push({x:m.x,y:m.y-56,t:clock,r:97,c:'#ffd772'})
 }
 if(!crit&&s.k!==-2&&(s.g.includes(9)&&Math.random()<.25||Math.random()*100<stat('crit'))){scale*=tstat('keyDex')?2.4:2;rings.push({x:m.x,y:m.y-m.mid*m.r,t:clock,r:80,c:'#fff27a'})}
 if(tstat('keyDex')&&clock<dashBuff)scale*=1.3
 hits=clock<hitEnd?hits+1:1;hitEnd=clock+1.38
 let n=Math.round(s.p*scale),actual=Math.min(n,m.h)
 damage.push({x:m.x+R(-15,15),y:m.y-m.top*m.r-R(0,35),n:crit?"✦ "+n:n,t:clock,c:s.k===-2?s.c:null})
 m.h-=n
 if(s.g.includes(6))hp=Math.min(maxHP(),hp+actual*.08)
 if(s.k!==-2&&stat('leech'))hp=Math.min(maxHP(),hp+actual*stat('leech')/100)
 if(s.k!==-2)burst(m.x,m.y-m.mid*m.r,s.k===-1?9:6,s.color||(s.k===-1?'#ffd27a':'#ffffff'),s.k===-1?300:240,.4,4)
 m.flash=clock+.09
 if(s.k!==-2){shake=Math.max(shake,crit?11:s.k===-1?5:2.5);sfx(crit?'crit':'hit')}
 if(crit)stop=.07
 if(s.k===-1&&!m.boss){m.x+=dir*22;if(!m.fly)m.x=Math.max(m.lo,Math.min(m.hi,m.x))}
 if(s.g.includes(7)||s.k===2)m.ice=clock+(s.k===2?1.8:1.2)
 if(s.k===6)m.dot={dps:n*.7,until:clock+4,next:clock+.5,c:'#b7ff6a'}
 else if(s.g.includes(8))m.dot={dps:n*.4,until:clock+3,next:clock+.5,c:'#ffa04d'}
 if(m.h>0)return
 m.wind=0;m.ice=0;m.dot=null;if(back===m)back=null;m.wait=clock+(m.boss?14:3);loot.push({x:m.x,y:m.y,t:clock,boss:m.boss,coin:Math.round(m.coin*(1+stat('gold')/100))});dropLoot(m)
 if(m.boss)advanceStory(m.type==='pear'?1:2)
 onKill(m);gemGain(m.xp);if(tstat('keyStr'))hp=Math.min(maxHP(),hp+maxHP()*.03)
 xp+=m.xp;while(xp>=needXp()){xp-=needXp();level++;hp=maxHP();display();sfx('level');flash('#fff3b0',.3);burst(x,y-60,40,'#ffe27a',420,.9,6,200);damage.push({x,y:y-150,n:'升級！天賦點 +1（P）',t:clock,c:'#ffe27a'})}
 save()
}
function magic(dt){
 let alive=[]
 for(let s of spells){
 s.life-=dt;if(s.life<=0)continue
 if(s.k===4){let m=nearest(s.x,s.y,s.seen,510);if(m)s.a=Math.atan2(m.y-m.mid*m.r-s.y,m.x-s.x)}
 s.x+=dt*815*cos(s.a);s.y+=dt*815*sin(s.a)
 let m=mobs.find(o=>o.h>0&&!s.seen.has(o)&&Math.hypot(o.x-s.x,o.y-o.mid*o.r-s.y)<42*o.r+s.r)
 if(m){
 s.seen.add(m);hit(m,s,1);if(s.k===0)hit(m,s,1)
 let radius=s.k===1?s.r*9:s.r*2.7
 rings.push({x:s.x,y:s.y,t:clock,r:radius,c:s.color})
 if(s.k===1)for(let o of mobs)if(o!==m&&Math.hypot(o.x-s.x,o.y-o.mid*o.r-s.y)<radius)hit(o,s,.65)
 if(s.split){s.split=false;let avoid=new Set(s.seen)
 for(let i of [-1,1]){let dest=nearest(s.x,s.y,avoid,470);if(dest)avoid.add(dest)
 alive.push({...s,seen:new Set(s.seen),chain:0,pierce:0,life:.55,p:s.p*.5,r:s.r*.75,a:dest?Math.atan2(dest.y-dest.mid*dest.r-s.y,dest.x-s.x):s.a+i*.52})}}
 if(s.pierce>0&&nearest(s.x,s.y,s.seen,520,Math.sign(cos(s.a))))s.pierce--
 else{let dest=s.chain>0&&nearest(s.x,s.y,s.seen,490)
 if(dest){s.a=Math.atan2(dest.y-dest.mid*dest.r-s.y,dest.x-s.x);s.life=.72;s.chain--;s.p*=.88}
 else if(s.pierce>0)s.pierce--;else continue}
 }
 alive.push(s)
 }
 spells=alive.slice(-120);rings=rings.filter(r=>clock-r.t<.3)
}
function effects(){
 for(let s of spells){
 if(s.k===5){ctx.save();ctx.translate(s.x,s.y+22);ctx.scale(cos(s.a)<0?-s.r/15:s.r/15,s.r/15);glow(0,-20,50,s.color+'99')
  for(let i=0;i<4;i++){let h=34+18*sin(clock*30+i*2)-i*6;ctx.beginPath();ctx.moveTo(-60+i*16,0);ctx.lineTo(-48+i*16,-h);ctx.lineTo(-36+i*16,0);ctx.closePath();fill(i%2?'#c8925a':'#f2d29a','#6b4426',2)}
  ctx.restore();continue}
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a);ctx.scale(s.r/15,s.r/15)
 glow(0,0,36,s.color+'bc')
 for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-90+i*26,0);ctx.lineTo(0,14-i*4);ctx.lineTo(20,0);ctx.lineTo(0,-14+i*4);ctx.closePath();fill([s.color+'77',s.color,'white'][i])}
 if(s.k===1||s.k===4)oval(1,0,13,13,'#fff8dc',0,s.color,4)
 if(s.k===3)star(0,0,24,'#ffffff')
 ctx.restore()}
 for(let o of rings){let a=(clock-o.t)/.3;ctx.globalAlpha=1-a;oval(o.x,o.y,1+o.r*a,1+o.r*a,o.c+'40',0,o.c,5);for(let i=0;i<8;i++)star(o.x+cos(i*.785)*a*o.r,o.y+sin(i*.785)*a*o.r,9,'#fff')}
 ctx.globalAlpha=1
}

let airVx=0,saveAt=0,wiped=false,x=480,y=688,vel=0,dir=1,jumps=0,clock=0,cd=0,damage=[],loot=[],coins=0,hp=320,inv=0,dx=0,dash=0,recharge=0
const buttons=[[1170,638,59,'Q'],[1320,602,59,'E'],[380,798,52,'U'],[507,798,53,'B'],[1480,590,68,'F'],[104,795,65,'L'],[252,795,65,'R'],[1186,805,56,'D'],[1326,805,56,'J'],[1480,784,78,'S'],[452,76,36,'I'],[536,76,36,'H'],[612,76,28,'M'],[686,76,30,'P']];
let portrait=false;function toggle(){portrait=!portrait;display();hold={};applyFilter();save();land.style.visibility=portrait?'hidden':'visible';document.querySelector('img').style.visibility=portrait?'hidden':'visible';document.querySelector('main').style.background=portrait?'radial-gradient(ellipse at 28% 40%,#47655f,transparent 45%),radial-gradient(ellipse at 72% 40%,#43535e,transparent 45%),linear-gradient(#13212a,#1c3538 72%,#0b191c)':''};let hold={},mapping={ArrowLeft:'L',ArrowRight:'R',KeyA:'L',KeyD:'R',Space:'J',ArrowUp:'U',ArrowDown:'B',KeyV:'F',KeyQ:'Q',KeyE:'E',KeyX:'D',KeyZ:'S'}
function press(k){
 if(k==='I'){openPanel('bag');return}
 if(k==='H'){drink();return}
 if(k==='P'){openPanel('tree');return}
 if(k==='M'){muted=!muted;if(!muted)audio();save();return}
 if((k==='S'||k==='F'||k==='Q'||k==='E')&&!portrait){
 queued=k;expires=clock+Math.max(.21,dash+.05)
 }
 if(k==='U'){let P=maps[mapId].portal,N=maps[mapId].npc
  if(Math.abs(P.x-x)<80&&Math.abs(P.y-y)<40){if(P.to===1&&story<1){damage.push({x,y:y-140,n:'傳送門被瘴氣封住了',t:clock,c:'#c9a4ff'});sfx('fail');return}sfx('portal');loadMap(P.to,P.at);return}
  if(N&&Math.abs(N.x-x)<90&&Math.abs(688-y)<40){openPanel('shop');return}}
 if(k==='U'){let l=ladders.find(([a,b,c=688])=>Math.abs(a-x)<72&&y>b+2&&y<=c+2);if(l){x=l[0];climb=l;vel=0}else k='J'}
 if(k==='B'&&y<688){climb=null;y+=8;vel=250;jumps=1;return}
 if(k==='J'||k==='D')climb=null;if(k==='J'&&jumps<2){if(jumps===1&&!down('U')){vel=-520;airVx=dir*820;rings.push({x,y:y-45,t:clock,r:70,c:'#bfe8ff'});echoes.push({x:x-dir*60,to:x+dir*60,y:y-45,t:clock});sfx('swing')}else vel=-1040;jumps++}if(k==='D'&&recharge<=0){dash=.27;recharge=.72*(1-stat('roll')/100);dashBuff=clock+2.27;rollDir=dir;motion=null;trail=[];cd=0;queued='';chainUntil=Math.max(chainUntil,clock+.5)}}
onkeydown=e=>{audio()
 if(panel==='talk'){if(!e.repeat&&/Enter|Space|KeyZ|Escape/.test(e.code)){e.preventDefault();rpgClick({id:'next',dataset:{}})}return}
 if(e.code==='KeyK'){if(!e.repeat)manage();return}
 if(e.code==='KeyI'){if(!e.repeat)openPanel(panel==='bag'?'':'bag');return}
 if(e.code==='KeyP'){if(!e.repeat)openPanel(panel==='tree'?'':'tree');return}
 if(modal&&e.code==='Escape'){openPanel('');return}
 if(modal||e.repeat)return
 if(e.code==='KeyH'){drink();return}
 if(e.code==='KeyM'){press('M');return}
 if(e.code==='Digit1'||e.code==='Digit2'){pick=e.code==='Digit1'?0:1;save();if(portrait)toggle();return}if(e.code==='KeyC'&&!e.repeat)toggle();let k=mapping[e.code];if(k){e.preventDefault();if(!e.repeat)press(k);hold[e.code]=k}}
onkeyup=e=>delete hold[e.code];onblur=()=>hold={}
ui.onpointerdown=e=>{audio();let b=ui.getBoundingClientRect();if(portrait){let xx=(e.clientX-b.x)*1600/b.width,yy=(e.clientY-b.y)*900/b.height;if(yy>100)pick=xx>800?1:0;toggle();return}if(((e.clientX-b.x)*1600/b.width<395&&(e.clientY-b.y)*900/b.height<127)){toggle();return}for(let [a,v,r,k] of buttons)if(Math.hypot((e.clientX-b.x)*1600/b.width-a,(e.clientY-b.y)*900/b.height-v)<r+12){ui.setPointerCapture(e.pointerId);hold[e.pointerId]=k;press(k)}}
ui.onpointercancel=ui.onpointerup=e=>delete hold[e.pointerId]
function down(k){return Object.values(hold).includes(k)}
function step(dt){
clock+=dt;cd-=dt;inv-=dt;dash-=dt;recharge-=dt;
dx=Number(down('R'))-Number(down('L'));if(dash>0)dir=rollDir;else if(dx&&clock>=backEnd-.73)dir=dx
x=Math.min(width-48,Math.max(48,x+(dash>0?rollDir*875:dx*375*(1+stat('spd')/100))*dt))
shake=Math.max(0,shake-dt*45)
if(airVx){x=Math.min(width-48,Math.max(48,x+airVx*dt));airVx*=Math.exp(-2.5*dt);if(Math.abs(airVx)<20)airVx=0}
viewOffset=Math.max(0,Math.min(width-1600,x-600))
if(dx)climb=null
if(climb){y=Math.max(climb[1],y-dt*380);vel=0;if(y===climb[1]){climb=null;jumps=0}}
else{
let prev=y;vel+=1770*dt;y+=vel*dt
for(let [l,r,a] of stages)if(x>=l&&x<=r&&prev<=a&&y>=a){vel=0;y=a;jumps=0;airVx=0}
}
let strike=combat(dt)
if(strike)hitChests()
viewOffset=Math.max(0,Math.min(width-1600,x-600))
for(let m of mobs){
if(m.wait>clock)continue;
if(m.h<=0)roll(m)
ai(m,dt)
if(m.dot&&m.h>0){if(clock>m.dot.until)m.dot=null;else if(clock>=m.dot.next){m.dot.next+=.5;hit(m,{p:m.dot.dps*.5,k:-2,g:[],c:m.dot.c},1)}}
if(strike&&(m.x-x)*dir<245&&(m.x-x)*dir>-30&&Math.abs(m.y-y)<80){
hit(m,{p:(R(59,78)+level*4+flatAtk())*(1+stat('atk')/100),k:-1,g:[]},[.9,1,.85,1.65,1.18][motion.kind])
 for(let n=0;n<10;n++)sparks.push({x:m.x,y:m.y-m.mid*m.r,vx:dir*R(-68,108),vy:R(-105,45),t:clock,color:n%2?'#fff':'#ffc550'})
}
enemy(m)
}
magic(dt);stones(dt);updFX(dt);loot=loot.filter(o=>{if(Math.hypot(o.x-x,o.y-y)<74){coins+=o.coin;sfx('coin');save();return false}return clock-o.t<35})
pickDrops()
if(clock>saveAt){saveAt=clock+5;save()}
damage=damage.filter(o=>clock-o.t<.68)
}
function draw(){
ctx.clearRect(0,0,1600,900)
document.querySelector('main').style.translate=shake>.4?(R(-1,1)*shake).toFixed(1)+'px '+(R(-1,1)*shake).toFixed(1)+'px':''
for(let o of scene.children)if(o.name==='stand')o.visible=portrait;let t=clock,f=0
for(let m of mobs){
m.m.visible=clock>=m.wait&&m.x>viewOffset-110&&m.x<viewOffset+1710;if(!m.m.visible)continue
m.m.position.set(m.x-viewOffset,900-m.y+(m.type==='slime'?Math.max(0,sin(m.hop||0))*34:Math.abs(sin(t*3+m.home))*9),0);m.m.rotation.y=m.x>x?-.39:.39
m.m.scale.y=m.r*(1+.04*sin(t*6+m.home))
}

if(portrait){
for(let m of mobs)m.m.visible=false
for(let i=0;i<2;i++){
 let {root,pose}=players[i],a=i?1155:445
 root.visible=true;root.position.set(a,136,0);root.scale.set(i?-2.5:2.5,2.5,2.5);pose(t,false,0,true,false)
}
ren.render(scene,cam)
box(38,30,134,54,24,'#0e1f2cbb','#d0bd90',1.5);txt('‹  返回',105,56,23,cream,'center',dark,0)
txt('BlueSky  ·  刺客',800,58,36,cream,'center',dark,0)
for(let i=0;i<2;i++){
 let a=i?1155:445
 box(a-133,821,266,60,26,i===pick?'#f7daa2':'#142331d9','#eac990',2)
 txt((i?'女刺客':'男刺客')+(i===pick?'  ✓':''),a,851,26,i===pick?'#322438':cream,'center',dark,0)
}
return
}
for(let i=0;i<2;i++){
 const {root,pose}=players[i];root.visible=i===pick
 if(root.visible){root.position.set(x-viewOffset,900-y,0);root.scale.set(dir*PS,PS,PS);pose(t,dx,f,false,jumps)}
}
ren.render(scene,cam)
land.style.transform='translateX('+(-viewOffset/width*100)+'%)'
document.querySelector('img').style.transform='translateX('+(-viewOffset/230)+'%)'
ctx.save();ctx.translate(-viewOffset,0)
for(let m of mobs)if(m.m.visible){
if(m.wind){
 const reach=m.reach
 box(m.x+m.aim*reach*.46-reach*.62,m.y-14,reach*1.24,14,6,'#fd3439ac','#ffe6ae',2)
 txt('!',m.x,m.y-(m.top+27)*m.r,45+6*sin(t*38),'#fff59e','center','#ba2329',8)
 }
 if(m===back&&backEnd>clock)txt('背刺',m.x,m.y-(m.top-25)*m.r,23,'#ffe88d')
 if(m.ice>clock)oval(m.x,m.y-m.mid*m.r,55*m.r,65*m.r,'#82efff77',0,'#cbffff',3)
if(m.boss)txt(m.name,m.x,m.y-m.top*m.r-40,25,cream)
if(m.elite){glow(m.x,m.y-m.mid*m.r,95*m.r,'#ffcf4a66');txt('精英 '+kindName[m.type],m.x,m.y-m.top*m.r-34,19,'#ffd84a','center',dark,4)}
if(m.dot&&m.dot.until>clock)for(let i=0;i<3;i++)oval(m.x+sin(t*7+i*2)*20*m.r,m.y-m.mid*m.r-((t*60+i*25)%70),4,4,m.dot.c+'cc')
oval(m.x,m.y,43*m.r,6,'#4e310d66')
if(m.h<m.max||m.boss||m.elite){let w=m.boss?120:62;box(m.x-w/2,m.y-m.top*m.r-12,w,10,5,dark);box(m.x-w/2+2,m.y-m.top*m.r-10,(w-4)*m.h/m.max,6,3,'#ff5944')}
}
drawNPC(t);drawChests(t)
if(!jumps)oval(x,y,36,5,'#53331e66')
{let P=maps[mapId].portal;glow(P.x,P.y-70,120,'#8fd2ffaa')
 for(let i=0;i<3;i++)oval(P.x,P.y-70,38-i*10+sin(t*5+i)*3,74-i*20+sin(t*4+i)*4,i?'#d9f6ff44':'#5fb6ff55',0,'#effcff',3)
 for(let i=0;i<5;i++)star(P.x+sin(t*2+i*1.3)*34,P.y-20-((t*50+i*28)%130),6,'#fff')
 if(Math.abs(P.x-x)<140)txt('↑  '+P.label,P.x+(P.x<400?80:-80),P.y-170,24,cream)}
for(let r of rocks){ctx.save();ctx.translate(r.x,r.y);ctx.rotate(t*8);oval(0,0,20,17,'#6f7866',0,'#2e3429',3);oval(-5,-5,8,5,'#7fb04f');ctx.restore()}
effects();slashes();drawFX(t)
 echoes=echoes.filter(p=>t-p.t<.27)
 for(const p of echoes){
 ctx.save();ctx.globalAlpha=1-(t-p.t)/.27
 for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(p.x,p.y+i*21);ctx.lineTo(p.to,p.y-i*18);fill(null,i?'#a890ff':'white',i?5:10)}
 ctx.restore()
 }
drawDrops(t)
for(let m of mobs)if(m.m.visible&&m.flash>clock)glow(m.x,m.y-m.mid*m.r,75*m.r+20,'#ffffffdd')
for(let o of loot){let a=o.x,b=o.y-4;glow(a,b-30,75,'#ffb600bb');box(a-15,b-160,30,160,0,grad(b-160,160,'#ffba0000','#fff487c9'));oval(a,b,39,7,'#fff7a8','#ffa101',3);let h=b-39+sin(t*4)*5;ctx.save();ctx.translate(a,h);ctx.rotate(.7);box(-13,-18,26,36,5,'#13bad1','#ffcb49',5);box(-6,-12,7,19,3,'#b4fffe');ctx.restore();for(let i=0;i<6;i++)star(a+sin(i*68)*29,b-((t*71+i*23)%124),7,'#fffde2')}
for(let o of damage){let a=clock-o.t;ctx.globalAlpha=Math.min(1,(.68-a)*4);txt(o.n,o.x,o.y-a*108,o.c?34:42,o.c||'#ffde4a','center','#813b1b',7);ctx.globalAlpha=1}
ctx.restore();drawAmbient(t)
box(26,24,362,103,28,'#212d3de8','#fff0bf',3)
oval(82,76,43,43,grad(33,83,'#5f9de2','#153469'),0,'#ffda89',4);star(82,76,32,'#ffe799');star(82,76,17,'white')
txt('Lv. '+level+'  刺客  ⇄',140,50,22,cream,'left',dark,0)
for(let [a,v,col] of [[73,hp/maxHP(),'#fc4a53'],[101,Math.min(1,1-Math.max(0,recharge)),'#26bbfe']]){
box(137,a-10,230,20,9,'#132134');box(139,a-8,226*v,16,8,col);box(144,a-6,Math.max(0,226*v-10),5,2,'#ffffff55')
}
txt(Math.ceil(hp)+' / '+maxHP(),252,72,15,'white','center','#862831',3)
box(1292,25,278,140,22,'#182d40cc','#ffefc4',3);txt(maps[mapId].name+'  ·  '+maps[mapId].sub,1431,51,21,cream,'center',dark,0);let S=234/width
for(let [l,r,h] of stages)box(1314+l*S,89+(h-270)*.14,(r-l)*S,6,3,'#fff0cf')
for(let m of mobs)if(m.h>0)oval(1314+m.x*S,83+(m.y-270)*.14,m.boss?7:4,m.boss?7:4,m.boss?'#d67bff':'#ff9576')
oval(1314+maps[mapId].portal.x*S,83+(maps[mapId].portal.y-270)*.14,6,6,'#8fd2ff')
oval(1314+x*S,83+(y-270)*.14,7,7,'#faff03',0,dark,2)
drawQuest()
box(28,138,119,41,19,'#1d2537cc');oval(52,158,12,12,'#ffb311',0,cream,3);txt(coins,87,158,21,cream)
box(155,140,217,36,14,'#1b263bca');box(162,166,202*xp/needXp(),5,2,'#ffdc81');txt('EXP  '+Math.floor(xp*100/needXp())+'%',259,152,18,cream)
if(hitEnd>t&&hits>=2){
 txt(hits+' HIT',136,237,44,'#ffdc65','center','#5a2948',7)
 box(52,267,168*(hitEnd-t)/1.38,5,2,'#ffe494')
 }
 if(focus>t)txt('反擊',x-viewOffset,y-140,30,'#ffe376')
 drawFXScreen(t)
 for(let [a,b,r,k] of buttons){ctx.save();ctx.translate(a,b);oval(0,3,r+2,r+2,'#1c1b2677');oval(0,0,r,r,down(k)?'#f79e32bb':k==='S'?grad(-r,r*2,'#b13cd5','#301255'):'#172841b5',0,cream,4);oval(0,0,r-7,r-7,null,0,'#ffe9af6b',2)
if(k==='Q'||k==='E'){
 let q=k==='Q',left=Math.max(0,cooldown[k]-clock),color=q?'#c8a4ff':'#91f8ff'
 glow(0,-8,54,q?'#763dfabb':'#00c6fabb')
 if(left)txt(left.toFixed(1),0,-12,32,cream)
 else if(q){for(let i of [-1,0,1]){ctx.beginPath();ctx.moveTo(-29,-14+14*i);ctx.lineTo(25,-25+10*i);fill(null,color,6)}}
 else for(let i=0;i<6;i++){ctx.save();ctx.translate(0,-12);ctx.rotate(i*pi/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-29);ctx.lineTo(7,-20);fill(null,color,4);ctx.restore()}
 txt(q?'影步':'霜環',0,26,22,color)
 }else if(k==='F'){let q=stats();glow(0,0,60,q.col+'de');star(0,0,45,q.col);star(0,0,30,'white');txt(skills[active][0],0,39,19,cream)}
else if(k==='I'){box(-17,-12,34,28,8,'#a86e3c','#ffd98a',3);box(-9,-20,18,10,4,null,'#ffd98a',3);txt('I',0,30,15,cream)}
else if(k==='H'){box(-8,-24,16,9,3,'#e6d3b0');oval(0,0,15,16,'#ff5a6e',0,'#ffe4e8',3);oval(-5,-5,4,5,'#ffffffaa');txt(potions,22,22,17,'#fff','center','#8a1e2e',4)}
else if(k==='P'){star(0,-2,20,freePts()?'#ffe27a':'#9fb3c8');if(freePts())txt(freePts(),20,20,15,'#fff','center','#8a5a10',4)}
else if(k==='M'){txt(muted?'🔇':'♪',0,1,muted?22:28,cream,'center',dark,0)}
else if(k==='U'){txt('爬',0,-4,35,cream)}else if(k==='B'){txt('↓',0,-3,53,'white')}
else if(k==='S'){ctx.rotate(.73);box(-8,-52,16,74,7,'#efffff','#81fffe',4);box(-5,17,10,37,4,brown,'#ffd477',3);box(-29,19,58,7,4,'#ffcf59');star(0,21,13,'white')}
else if(k==='D'&&recharge>0)txt(recharge.toFixed(1),0,0,30,cream)
else if(k==='D'){for(let i of [-12,10]){ctx.beginPath();ctx.moveTo(i-8,-19);ctx.lineTo(i+8,0);ctx.lineTo(i-8,19);fill(null,'white',9)}}
else{ctx.rotate(k==='L'?-pi/2:k==='R'?pi/2:0);ctx.beginPath();ctx.moveTo(0,-25);ctx.lineTo(-25,14);ctx.lineTo(0,6);ctx.lineTo(25,14);ctx.closePath();fill(cream,cream,6)}
ctx.restore()}
}
function save(){if(wiped)return;try{localStorage.setItem('blue-save',JSON.stringify({level,xp,coins,map:mapId,pick,gear,bag,potions,story,muted,orbs,tree,gemLv,gemXp}))}catch{}}
function applyFilter(){let f=maps[mapId].filter,img=document.querySelector('img');img.style.filter=portrait?'blur(9px) brightness(.89)':maps[mapId].bg||f;land.style.filter=f}
function loadMap(id,ax){
 for(let m of mobs)scene.remove(m.m);mobs.length=0
 mapId=id;let M=maps[id];width=M.width;ladders=M.ladders;stages=M.stages
 M.spawn();drawLand()
 x=ax??M.start;y=688;vel=0;jumps=0;climb=null;spells=[];rocks=[];loot=[];rings=[];back=null;motion=null;queued='';inv=Math.max(inv,1.5)
 viewOffset=Math.max(0,Math.min(width-1600,x-600))
 drops=[];chests=(M.chests||[]).map(([cx,cy])=>({x:cx,y:cy,hp:3,wait:0}))
 applyFilter();save()
}
{let v={};try{v=JSON.parse(localStorage.getItem('blue-save'))||{}}catch{}
 const ok=n=>Number.isInteger(n)&&n>=0
 if(ok(v.level)&&v.level>0)level=v.level;if(ok(v.xp))xp=v.xp;if(ok(v.coins))coins=v.coins;if(v.pick===0||v.pick===1)pick=v.pick
 for(let [slot] of SLOTS)gear[slot]=validItem(v.gear?.[slot])&&v.gear[slot].slot===slot?v.gear[slot]:null
 if(Array.isArray(v.bag))bag=v.bag.filter(validItem).slice(0,BAG_MAX)
 if(ok(v.potions))potions=v.potions;if(v.story===1||v.story===2)story=v.story;muted=v.muted===true
 if(v.map===1)story=Math.max(story,1)
 if(v.orbs&&ok(v.orbs.chaos)&&ok(v.orbs.exalt))orbs={chaos:v.orbs.chaos,exalt:v.orbs.exalt}
 if(v.tree&&['str','dex','int'].every(b=>ok(v.tree[b])&&v.tree[b]<=6))tree={str:v.tree.str,dex:v.tree.dex,int:v.tree.int}
 if(Array.isArray(v.gemLv)&&Array.isArray(v.gemXp))for(let i=0;i<gemLv.length;i++){if(ok(v.gemLv[i])&&v.gemLv[i]>=1&&v.gemLv[i]<=20)gemLv[i]=v.gemLv[i];if(Number.isFinite(v.gemXp[i])&&v.gemXp[i]>=0)gemXp[i]=v.gemXp[i]}
 if(tree.str+tree.dex+tree.int>level-1)tree={str:0,dex:0,int:0}
 let fresh=!ok(v.level)
 if(fresh)gear.weapon=starter()
 loadMap(maps[v.map]?v.map:0);hp=maxHP()
 if(fresh)say(STORY[0].lines)}
display();let last=performance.now()
function frame(now){let d=Math.min(.05,(now-last)/1000);last=now;if(modal){if(!frame.drawn&&!portrait){frame.drawn=1;draw()}requestAnimationFrame(frame);return}if(stop>0){stop-=d;d=0}
if(!portrait){while(d>0){let h=Math.min(d,1/90);step(h);d-=h}}if(!portrait||!frame.idle)draw();frame.idle=portrait;requestAnimationFrame(frame)}
requestAnimationFrame(frame)
