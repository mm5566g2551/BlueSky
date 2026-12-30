// 角色模型工具：人類初心者與四隻職業貓、五套貓咪裝備、裝備圖示
// 只負責「長出模型」；動作與每幀同步在 hero3d.js。
const Cat=(()=>{
 let T,PI=Math.PI,grad,OLM,OLD,S1,S2
 const W='#fff8ee',INK=0x3a2430
 function init(){T=THREE;const g=new Uint8Array([150,150,150,255,215,215,215,255,255,255,255,255]);grad=new T.DataTexture(g,3,1,T.RGBAFormat);grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true
  OLM=new T.MeshBasicMaterial({color:INK,side:T.BackSide});OLD=new T.MeshBasicMaterial({color:INK,side:T.DoubleSide});S1=new T.SphereGeometry(1,30,22);S2=new T.SphereGeometry(1,18,12)
  VC=new T.MeshToonMaterial({vertexColors:true,gradientMap:grad,side:T.DoubleSide})}
 let VC
 const grp=(p,x=0,y=0,z=0)=>{let g=new T.Group;g.position.set(x,y,z);p.add(g);return g}
 // 加零件：顏色先記著，最後 bake() 會把同一關節的零件合併成一個網格
 function add(p,geo,c,x=0,y=0,z=0,ol=1,o={}){
  if(o.s)geo=geo.clone().scale(...o.s)
  let m=new T.Mesh(geo,c.isMaterial?c:VC);m.userData.c=c.isMaterial?null:c;m.position.set(x,y,z);if(o.r)m.rotation.set(...o.r);p.add(m)
  if(ol){let h=geo.clone(),P=h.attributes.position,N=h.attributes.normal,hard=/Box|Extrude|Cone|Cylinder/.test(geo.type)&&geo.type!=='LatheGeometry'
   if(hard){let acc={},K=[];for(let i=0;i<P.count;i++){let k=Math.round(P.getX(i)*50)+'_'+Math.round(P.getY(i)*50)+'_'+Math.round(P.getZ(i)*50);K.push(k);(acc[k]??=new T.Vector3).add(new T.Vector3().fromBufferAttribute(N,i))}
    for(let i=0;i<P.count;i++){let n=acc[K[i]].clone().normalize();P.setXYZ(i,P.getX(i)+n.x*ol,P.getY(i)+n.y*ol,P.getZ(i)+n.z*ol)}}
   else for(let i=0;i<P.count;i++)P.setXYZ(i,P.getX(i)+N.getX(i)*ol,P.getY(i)+N.getY(i)*ol,P.getZ(i)+N.getZ(i)*ol)
   let q=new T.Mesh(h,OLM);q.userData.ol=1;m.add(q)}
  return m}
 const ball=(p,c,x,y,z,a,b=a,d=a,ol=1,r)=>add(p,Math.max(a,b,d)>9?S1:S2,c,x,y,z,ol,{s:[a,b,d],r})
 const caps=(r,l)=>new T.CapsuleGeometry(r,l,5,14)
 const V2=p=>new T.Vector2(...p)
 const lathe=pts=>new T.LatheGeometry(pts.map(V2),30)
 const sm=(pts,n=14)=>new T.LatheGeometry(new T.SplineCurve(pts.map(V2)).getPoints(n).map(v=>new T.Vector2(Math.max(.01,v.x),v.y)),28)
 const tor=(r,t,n=26)=>new T.TorusGeometry(r,t,7,n)
 const tube=(pts,r,seg=20)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),seg,r,9,false)
 function taper(geo,f){let P=geo.attributes.position,u=geo.attributes.uv,c=geo.parameters.path;for(let i=0;i<P.count;i++){let t=u.getX(i),o=c.getPointAt(Math.min(1,t)),k=f(t);P.setXYZ(i,o.x+(P.getX(i)-o.x)*k,o.y+(P.getY(i)-o.y)*k,o.z+(P.getZ(i)-o.z)*k)}return geo}
 function starG(r,k=.45,n=5){let s=new T.Shape;for(let i=0;i<n*2;i++){let a=PI/2+i*PI/n,q=i%2?r*k:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();return new T.ExtrudeGeometry(s,{depth:1.4,bevelEnabled:false})}
 // 合併每個 Group 直屬的零件，描邊另外合一個
 function bake(root){
  const gs=[];root.traverse(o=>{if(o.isGroup)gs.push(o)})
  const v=new T.Vector3,n=new T.Vector3,nm=new T.Matrix3,col=new T.Color
  for(let g of gs){let A={p:[],n:[],c:[]},B={p:[]}
   for(let m of g.children.filter(o=>o.isMesh&&o.userData.c&&!o.userData.keep)){
    m.updateMatrix();nm.getNormalMatrix(m.matrix);col.set(m.userData.c)
    const put=(geo,out,full)=>{let I=geo.index,P=geo.attributes.position,N=geo.attributes.normal,c=I?I.count:P.count;for(let i=0;i<c;i++){let j=I?I.getX(i):i;v.fromBufferAttribute(P,j).applyMatrix4(m.matrix);out.p.push(v.x,v.y,v.z);if(full){n.fromBufferAttribute(N,j).applyMatrix3(nm).normalize();out.n.push(n.x,n.y,n.z);out.c.push(col.r,col.g,col.b)}}}
    put(m.geometry,A,1);for(let q of m.children)if(q.userData.ol)put(q.geometry,B,0)
    g.remove(m)}
   const F=(a,k)=>new T.Float32BufferAttribute(a,k)
   if(A.p.length){let q=new T.BufferGeometry;q.setAttribute('position',F(A.p,3));q.setAttribute('normal',F(A.n,3));q.setAttribute('color',F(A.c,3));g.add(new T.Mesh(q,VC))}
   if(B.p.length){let q=new T.BufferGeometry;q.setAttribute('position',F(B.p,3));g.add(new T.Mesh(q,OLM))}}
  return root}
 function dispose(root){root.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}

 // ---------- 臉 ----------
 const texC={}
 function faceTex(key,d,blink){
  let id=key+(blink?'_b':'');if(texC[id])return texC[id]
  const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.scale(.5,.5)
  g.fillStyle=d.fur;g.fillRect(0,0,2048,1024)
  const X=v=>512+v*512,Y=v=>512-v*512
  const el=(x,y,w,h,f,r=0)=>{g.beginPath();g.ellipse(X(x),Y(y),w*512,h*512,r,0,7);g.fillStyle=f;g.fill()}
  const path=(p,f,w)=>{g.beginPath();p.forEach((q,i)=>i?g.quadraticCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3])):g.moveTo(X(q[0]),Y(q[1])));if(w){g.lineWidth=w;g.strokeStyle=f;g.lineCap='round';g.stroke()}else{g.closePath();g.fillStyle=f;g.fill()}}
  g.save();g.beginPath();g.rect(0,0,1024,1024);g.clip();d.paint(el,path)
  for(let s of [-1,1]){let ex=s*.4,ey=-.08
   if(blink)path([[ex-.17,ey-.04],[ex,ey-.17,ex+.17,ey-.04]],d.lid==='#2c2834'?'#fff8ee':'#2c1822',20)
   else{el(ex,ey,.178,.232,'#2c1822');let q=g.createLinearGradient(0,Y(ey+.2),0,Y(ey-.2));q.addColorStop(0,d.eye[0]);q.addColorStop(1,d.eye[1]);el(ex,ey-.012,.15,.2,q)
    el(ex,ey,.078,.15,'#1d0f18');el(ex-.055,ey+.085,.052,.064,'#fff');el(ex+.06,ey-.1,.026,.03,'#ffffffdd')
    if(d.sly){g.save();g.beginPath();g.ellipse(X(ex),Y(ey),.186*512,.24*512,0,0,7);g.clip();g.beginPath();g.moveTo(X(ex-.22),Y(ey+(s<0?.2:.1)));g.lineTo(X(ex+.22),Y(ey+(s<0?.1:.2)));g.lineTo(X(ex+.22),Y(ey+.32));g.lineTo(X(ex-.22),Y(ey+.32));g.fillStyle=d.lid;g.fill();g.restore();path([[ex-.17,ey+(s<0?.19:.105)],[ex,ey+.17,ex+.17,ey+(s<0?.105:.19)]],'#2c1822',17)}
    else{g.beginPath();g.ellipse(X(ex),Y(ey),.176*512,.23*512,0,PI*1.06,PI*1.94);g.lineWidth=20;g.lineCap='round';g.strokeStyle='#2c1822';g.stroke();path([[ex+s*.165,ey+.09],[ex+s*.2,ey+.12,ex+s*.235,ey+.17]],'#2c1822',12)}}
   el(s*.63,-.36,.1,.055,'#ff7d8c66')}
  if(d.human){el(0,-.33,.026,.016,'#e8987c');path([[-.085,-.45],[0,-.53,.085,-.45]],'#9a4440',11);for(let s of [-1,1])path([[s*.27,.24],[s*.4,.31,s*.53,.23]],d.hair,15)}
  else{path([[-.05,-.27],[0,-.25,.05,-.27],[.03,-.33,0,-.335],[-.03,-.33,-.05,-.27]],d.nose||'#f0808c');path([[0,-.335],[0,-.37,0,-.385]],'#5a3038',9);path([[-.13,-.38],[-.07,-.47,0,-.385],[.07,-.47,.13,-.38]],'#5a3038',10);if(d.sly)path([[.05,-.42],[.06,-.42,.095,-.42],[.08,-.46,.07,-.49]],'#fff')}
  g.restore()
  let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return texC[id]=new T.MeshToonMaterial({map:t,gradientMap:grad})}
 function headGeo(a,b,d){
  let q=new T.SphereGeometry(1,44,30),P=q.attributes.position
  for(let i=0;i<P.count;i++){let px=P.getX(i),py=P.getY(i),k=1+.075*Math.exp(-((py+.32)**2)/.09)*Math.abs(px);P.setXYZ(i,px*k*a,py*b*(py<0?.93:1),P.getZ(i)*d)}
  q.computeVertexNormals();let ol=q.clone();q=q.toNonIndexed();P=q.attributes.position;let U=q.attributes.uv
  for(let i=0;i<P.count;i+=3){let fr=(P.getZ(i)+P.getZ(i+1)+P.getZ(i+2))>0;for(let j=i;j<i+3;j++){let u=Math.min(.998,Math.max(.002,.5+P.getX(j)/a*.5));U.setXY(j,u*.5+(fr?0:.5),.5+P.getY(j)/b*.5)}}
  let N=ol.attributes.normal,O=ol.attributes.position;for(let i=0;i<O.count;i++)O.setXYZ(i,O.getX(i)+N.getX(i)*1.1,O.getY(i)+N.getY(i)*1.1,O.getZ(i)+N.getZ(i)*1.1)
  return [q,ol]}

 // ---------- 五隻角色 ----------
 const muzzle=(el,c=W)=>{el(-.13,-.37,.2,.17,c);el(.13,-.37,.2,.17,c);el(0,-.5,.22,.15,c)}
 const stripes=(path,c)=>{for(let s of [-1,0,1])path([[s*.17-.045,.98],[s*.15,.7,s*.12,s?.5:.42],[s*.17+.03,.7,s*.17+.05,.98]],c)
  for(let s of [-1,1])for(let k of [0,1])path([[s,-.08-k*.2],[s*.84,-.1-k*.2,s*.72,-.13-k*.17],[s*.84,-.17-k*.2,s,-.17-k*.2]],c)}
 const KIND={
  human:{human:1,fur:'#ffdcc0',belly:'#ffdcc0',paw:'#ffdcc0',eye:['#2a5cb8','#86d8ff'],hair:'#8a5230',paint(){}},
  warrior:{ts:-1,tx:12,fur:'#f7a03e',fur2:'#d9741f',belly:W,eye:['#b8741c','#ffe470'],paw:W,tip:W,big:1,sly:1,lid:'#f7a03e',paint(el,path){muzzle(el);path([[-.1,-.3],[-.02,-.05,0,.12],[.02,-.05,.1,-.3]],W);stripes(path,'#d46c1a')}},
  mage:{tx:9,fur:'#fbf0e0',belly:'#fff',eye:['#2456c8','#8ae0ff'],paw:'#fff',tip:'#7a5c56',ear:'#8a6a62',tailC:'#8a6a62',nose:'#e88a94',fluffy:1,
   paint(el,path){for(let s of [-1,1]){el(s*.5,.02,.36,.42,'#b8968a',s*.35);el(s*.44,-.02,.27,.33,'#9a786e',s*.3)}path([[-.13,-.35],[-.07,.2,0,.62],[.07,.2,.13,-.35]],'#fbf0e0');muzzle(el,'#fff')}},
  archer:{ts:-1,tx:9,fur:'#fffaf0',belly:'#fff',eye:['#3a8a3a','#d4f070'],paw:'#fff',tip:'#4a3634',ear:'#ee9a3e',ear2:'#4a3634',tailC:'#ee9a3e',
   paint(el,path){path([[-1,.1],[-.7,-.1,-.42,.24],[-.12,.4,-.1,1],[-.7,1.2,-1,.1]],'#ee9a3e');path([[1,.0],[.72,-.02,.5,.2],[.14,.32,.12,1],[.7,1.2,1,0]],'#4a3634');muzzle(el,'#fff')}},
  thief:{tx:6,fur:'#fffaf4',belly:'#fff',eye:['#d88a10','#fff07a'],paw:'#fff',tip:'#fffaf4',ear:'#2c2834',tailC:'#2c2834',sly:1,lid:'#2c2834',
   paint(el,path){const K='#2c2834';path([[-1.05,-.3],[-.78,-.42,-.56,-.36],[-.2,-.3,-.17,0],[-.13,.3,-.03,1.05],[-.8,1.2,-1.05,-.3]],K);path([[1.05,-.16],[.8,-.34,.6,-.35],[.22,-.32,.18,0],[.14,.3,.05,1.05],[.8,1.2,1.05,-.16]],K);muzzle(el,'#fffaf4');el(.2,-.5,.075,.05,K)}}}
 // 新職業的品種
 const NK=(o)=>o
 // 村民貓：每隻不同品種，穿村民服
 const V=(o,paint)=>({vil:1,tx:8,belly:W,paw:W,tip:W,...o,paint(el,path){if(paint)paint(el,path);muzzle(el,o.mz||W)}})
 KIND.elder=V({fur:'#f6f2ea',eye:['#4a7ab8','#b8e4ff'],fluffy:1,tip:'#e4dccf',tailC:'#f6f2ea',sly:1,lid:'#e8e0d2'})
 KIND.persian=V({fur:'#fff8ee',eye:['#d8902a','#ffe08a'],fluffy:1,tip:'#ffe8cc',tailC:'#fff8ee',ear:'#ffecd4'})
 KIND.british=V({fur:'#8fa0b8',eye:['#c8801a','#ffd860'],tip:'#7688a4',paw:'#8fa0b8',belly:'#b4c2d4',big:1,mz:'#b4c2d4'})
 KIND.siamese=V({fur:'#f8ead4',eye:['#2a78d8','#9ae4ff'],ear:'#5a4038',tip:'#5a4038',tailC:'#5a4038',paw:'#5a4038',mz:'#8a6a5a',nose:'#4a3030'},el=>{el(0,-.2,.5,.52,'#c8a68c');el(0,-.28,.36,.4,'#8a6a5a')})
 KIND.black=V({fur:'#35303e',eye:['#e0a010','#fff07a'],tip:'#35303e',paw:'#35303e',belly:'#4a4456',mz:'#4a4456',sly:1,lid:'#35303e',nose:'#c88a98'})
 KIND.tabby=V({fur:'#b88a5a',eye:['#4a9a3a','#d4f47a'],tip:'#6a4a30',fur2:'#6a4a30'},(el,path)=>stripes(path,'#6a4a30'))
 KIND.pirate={out:'archer',tx:8,fur:'#9aa0a8',fur2:'#5a6068',belly:'#e8ecf0',eye:['#c8801a','#ffd860'],paw:'#e8ecf0',tip:'#5a6068',sly:1,lid:'#9aa0a8',paint(el,path){muzzle(el,'#e8ecf0');stripes(path,'#5a6068')}}
 KIND.priest={out:'mage',tx:9,fur:'#fffdf8',belly:'#fff',eye:['#3a7ad8','#a8e8ff'],paw:'#fff',tip:'#fff4e4',fluffy:1,ear:'#fff0e0',nose:'#f0a0b0',paint(el){muzzle(el,'#fff')}}
 KIND.ninja={out:'thief',tx:6,fur:'#f8ead4',belly:'#fff8ec',eye:['#2a78d8','#9ae4ff'],paw:'#5a4038',tip:'#5a4038',ear:'#5a4038',tailC:'#5a4038',sly:1,lid:'#c8a68c',nose:'#4a3030',paint(el){el(0,-.2,.5,.52,'#c8a68c');el(0,-.28,.36,.4,'#8a6a5a');muzzle(el,'#8a6a5a')}}
 KIND.summoner={out:'mage',tx:12,fur:'#a8784a',fur2:'#5a3a24',belly:'#f4e4cc',eye:['#2a9a6a','#a8f4c8'],paw:'#f4e4cc',tip:'#5a3a24',fluffy:1,big:1,tuft:1,paint(el,path){muzzle(el,'#f4e4cc');stripes(path,'#5a3a24')}}
 KIND.necro={out:'mage',tx:8,fur:'#2e2a38',belly:'#3e3a4a',eye:['#2ac85a','#b0ffc8'],paw:'#2e2a38',tip:'#2e2a38',sly:1,lid:'#2e2a38',nose:'#a878a0',paint(el){muzzle(el,'#3e3a4a')}}
 KIND.cream=V({fur:'#ffd9a0',eye:['#3a9a6a','#b0f0c0'],tip:W},(el,path)=>path([[-.1,-.3],[-.03,-.05,0,.14],[.03,-.05,.1,-.3]],W))
 // 職業配色：c 主布、c2 副色、m 金屬或寶石
 const KW={pirate:'gun',priest:'holy',ninja:'kunai',summoner:'orb',necro:'scythe'},XK={pirate:'tricorn',priest:'mitre',ninja:'ninja',summoner:'tufts',necro:'hood'}
// 第 3 條支線的武器與頭飾（依二轉職業）
const BR={brawler:['glove'],dragoon:['spear','dragon'],chrono:['hourglass','clock'],engineer:['xbow','goggles'],blademaster:['blades','bandana']}
const lineOf=j=>typeof JOBS!=='undefined'&&JOBS[j]?jobPath(j)[2]||null:null
const dkc=c=>shade(c,-.3)
function pawG(p,c,x,y,z,ol){let g=grp(p,x,y,z);ball(g,c,0,-1.4,0,3.6,3,1.4,ol);for(let [a,b] of [[-3.4,2],[-1.2,3.8],[1.2,3.8],[3.4,2]])ball(g,c,a,b,0,1.3,1.5,1,ol);return g}
const PAL={novice:{c:'#4e9bd8',c2:'#e8504a'},
  warrior:{c:'#a4342e',c2:'#c23a34',m:'#c9d0dd'},berserker:{c:'#3a2a30',c2:'#8a1a22',m:'#77666e'},paladin:{c:'#34509e',c2:'#4a78d8',m:'#eef2fa'},
  mage:{c:'#4550b4',c2:'#7a6ae0',m:'#7af0ff'},pyro:{c:'#b8402a',c2:'#f08a3a',m:'#ffc23a'},cryo:{c:'#3a86c4',c2:'#8ad8f8',m:'#d8faff'},
  archer:{c:'#3f8a4c',c2:'#2c6a48',m:'#f06a4a'},hunter:{c:'#8a6a3a',c2:'#5a4426',m:'#e8c04a'},ranger:{c:'#2f8a8a',c2:'#1f6068',m:'#c8ff9a'},
  thief:{c:'#2d2942',c2:'#8a5ae0'},assassin:{c:'#2a2430',c2:'#d83a56'},shadow:{c:'#33266a',c2:'#5ab8e8'},
  pirate:{c:'#2a3a6a',c2:'#d83a3a',m:'#c8a060'},priest:{c:'#ffffff',c2:'#e8b040',m:'#ffd84a'},ninja:{c:'#2a2a3a',c2:'#d83a4a',m:'#d83a4a'},summoner:{c:'#3a7a5a',c2:'#a8fff0',m:'#8affd8'},necro:{c:'#3a2a4a',c2:'#2ac85a',m:'#2ac85a'},
  dragoon:{c:'#3a4a8a',c2:'#ff8a3a',m:'#8a9ab8'},chrono:{c:'#4a3a8a',c2:'#a8e8ff',m:'#ffe27a'},engineer:{c:'#6a4a2a',c2:'#ffb03a',m:'#ffb03a'},blademaster:{c:'#3a2424',c2:'#ff5a3a',m:'#ff5a3a'},
  gunner:{c:'#2a3a6a',c2:'#ffd27a',m:'#ffd27a'},brawler:{c:'#8a3a2a',c2:'#ffb03a',m:'#ffb03a'},captain:{c:'#1a2a5a',c2:'#ffd27a',m:'#ffd84a',w:'#e8e0d0'},ironfist:{c:'#a8401a',c2:'#ffe04a',m:'#ffe04a',w:'#5a3a24'},seaking:{c:'#1a2a6a',c2:'#ffd84a',m:'#ffd84a',w:'#f4f0e8'},fistking:{c:'#c8501a',c2:'#ffe04a',m:'#ffe04a',w:'#ffd27a'},
  cleric:{c:'#ffffff',c2:'#ffe27a',m:'#ffd84a'},inquisitor:{c:'#f0e8d8',c2:'#ffd84a',m:'#ffb83a'},bishop:{c:'#ffffff',c2:'#ffd84a',m:'#ffd84a',w:'#fff4dc'},justicar:{c:'#fff4dc',c2:'#ffb83a',m:'#ffb83a',w:'#ffe8b0'},holygod:{c:'#ffffff',c2:'#ffe27a',m:'#ffe27a',w:'#ffffff'},smite:{c:'#fff8e8',c2:'#ffb02a',m:'#ffb02a',w:'#ffe9a0'},
  shinobi:{c:'#2a2440',c2:'#9a8ac8',m:'#9a8ac8'},bladenin:{c:'#2a2a3a',c2:'#ff6a8a',m:'#ff6a8a'},jonin:{c:'#24203a',c2:'#c8a4ff',m:'#c8a4ff',w:'#3a3050'},fuma:{c:'#1a2a3a',c2:'#c8e8ff',m:'#c8e8ff',w:'#2a3a4a'},shadowlord:{c:'#1a1428',c2:'#9a7aff',m:'#c8b0ff',w:'#2a1e40'},asura:{c:'#1a0c14',c2:'#ff3a5a',m:'#ff6a8a',w:'#3a1020'},
  tamer:{c:'#3a7a5a',c2:'#8affd8',m:'#8affd8'},elementer:{c:'#5a4a8a',c2:'#ffb0ff',m:'#ffb0ff'},beastlord:{c:'#2a6a4a',c2:'#8affd8',m:'#8affd8',w:'#e8fff4'},elemlord:{c:'#4a3a8a',c2:'#ffb0ff',m:'#ffb0ff',w:'#f0e0ff'},spiritking:{c:'#1a5a3a',c2:'#8affd8',m:'#8affd8',w:'#d8fff0'},elemgod:{c:'#3a2a8a',c2:'#ffb0ff',m:'#ffb0ff',w:'#ffe8ff'},
  bonemage:{c:'#3a3a3a',c2:'#e8f0e0',m:'#2ac85a'},hexer:{c:'#3a1a4a',c2:'#9a3aff',m:'#9a3aff'},legion:{c:'#2a2a2a',c2:'#2ac85a',m:'#2ac85a',w:'#4a4a4a'},cursewitch:{c:'#2a1040',c2:'#7aff9a',m:'#7aff9a',w:'#3a1a5a'},hades:{c:'#141414',c2:'#2ac85a',m:'#2ac85a',w:'#1e2a22'},calamity:{c:'#1a0830',c2:'#9a3aff',m:'#c88aff',w:'#2a1048'},
  dragonknight:{c:'#2a3a7a',c2:'#ffb03a',m:'#ffb03a',w:'#8a9ab8'},dragonemp:{c:'#1a2a6a',c2:'#ffd84a',m:'#ff8a3a',w:'#c8d8f0'},timesage:{c:'#3a2a7a',c2:'#ffe27a',m:'#ffe27a',w:'#d8e8ff'},eternal:{c:'#2a1a6a',c2:'#a8e8ff',m:'#ffe27a',w:'#e8f4ff'},
  gearsmith:{c:'#5a3a1a',c2:'#ffc83a',m:'#ffc83a',w:'#c8a060'},mechking:{c:'#4a2a1a',c2:'#ffd84a',m:'#ffd84a',w:'#d8c8a0'},bladedancer:{c:'#3a1a1a',c2:'#ff6a4a',m:'#ff6a4a',w:'#e8d0c8'},swordsaint:{c:'#2a1010',c2:'#ff8a6a',m:'#ff8a6a',w:'#f4e8e0'},
  lionheart:{c:'#8a2a1a',c2:'#f0a030',m:'#ffd060',w:'#ffcf6a'},guardian:{c:'#f4f4fa',c2:'#4a8ae8',m:'#ffe68a',w:'#ffffff'},
  lava:{c:'#a82418',c2:'#ff8a2a',m:'#ffd040',w:'#ff9a4a'},aurora:{c:'#3a6ac8',c2:'#8affd8',m:'#e0faff',w:'#c8f4ff'},
  forest:{c:'#3a5a24',c2:'#c89a40',m:'#ffe070',w:'#b8e08a'},gale:{c:'#1f7a74',c2:'#e0fff4',m:'#9affd8',w:'#e8ffff'},
  moonfang:{c:'#1e1a30',c2:'#ff4a6a',w:'#4a3a6a'},phantom:{c:'#3a1e6a',c2:'#c8a4ff',w:'#7a5ac8'},
  beastking:{c:'#a83a14',c2:'#ffcf40',m:'#ffe880',w:'#ffd060'},skyknight:{c:'#ffffff',c2:'#ffd84a',m:'#fff4c0',w:'#ffffff'},
  inferno:{c:'#6a1010',c2:'#ff6a1a',m:'#ffb030',w:'#ff7a2a'},astral:{c:'#1e2a7a',c2:'#a8e8ff',m:'#ffffff',w:'#bfe8ff'},
  starshot:{c:'#4a6a20',c2:'#ffe8a0',m:'#fff4c0',w:'#fff0b8'},skyrider:{c:'#2a98b8',c2:'#ffffff',m:'#d8ffff',w:'#f0ffff'},
  nightking:{c:'#120e1e',c2:'#ff2a4a',m:'#ff6a8a',w:'#2a1e3a'},voidcat:{c:'#1e0c40',c2:'#b88aff',m:'#e0c8ff',w:'#3a1e6a'}}
 const SC=[['#ff8fa3','#ffd0d8'],['#6fbfe4','#e8f6ff'],['#ffc52e','#fff0b0'],['#a58bf0','#e6dcff'],['#ff6a4a','#ffd24a'],['#4a6ad8','#ffe46a'],['#2ac8b8','#d8fff4'],['#ffd84a','#ffffff']]
 // 套裝小吊飾：毛線球、小魚、鈴鐺、月亮、皇冠
 function charm(p,set,s=1,x=0,y=0,z=0){let g=grp(p,x,y,z);g.scale.setScalar(s);const [a,b]=SC[set]
  if(set===0){ball(g,a,0,0,0,4.6);for(let i of [0,1,2])add(g,tor(4.5,.55,16),b,0,0,0,0,{r:[i*.9,i*.7,0]})}
  else if(set===1){ball(g,a,-.6,0,0,4.8,3.1,2);add(g,new T.ConeGeometry(3,4.4,4),a,5,0,0,.9,{r:[0,0,PI/2],s:[1,1,.5]});ball(g,'#2a1a28',-2.6,.7,1.7,.7,.7,.5,0)}
  else if(set===2){ball(g,a,0,0,0,4.6);add(g,tor(4.6,.7,18),b,0,0,0,0,{r:[PI/2,0,0]});ball(g,'#6b4426',0,-2.4,3.6,1,1,.7,0)}
  else if(set===3){add(g,new T.TorusGeometry(3.6,1.5,8,18,PI*1.35),a,0,0,0,.9,{r:[0,0,PI*.8]});add(g,starG(2.2),b,2.4,0,0,.5)}
  else if(set===5){add(g,starG(5),b,0,0,0,.9,{s:[1,1,1.6]});ball(g,a,0,0,1.6,2,2,1.4,.4)}
  else if(set===6){add(g,new T.OctahedronGeometry(5),a,0,0,0,.9,{s:[.8,1.3,.8]});ball(g,b,0,0,0,2.2,2.2,2.2,0)}
  else if(set===7){add(g,tor(4.6,1.1,20),b,0,2,0,.4,{r:[PI/2,0,0]});ball(g,a,0,-1.4,0,3.4,3.4,3.4,.8);for(let s of [-1,1])ball(g,'#ffffff',s*4.6,-1,-1,3.6,2.2,1,.6,[0,0,s*.5])}
  else{add(g,lathe([[4.2,-2.4],[4.6,1]]),b,0,0,0,.9,{dbl:1});for(let i=0;i<5;i++){let q=i*PI*.4;add(g,new T.ConeGeometry(1.5,4.4,6),b,Math.sin(q)*4,2.6,Math.cos(q)*4,.7)}ball(g,a,0,-.6,4.4,1.3,1.3,.9,.4)}
  return g}
 // 頭飾（以頭中心為原點，頭頂在 y≈24）
 function hat(p,set){let h=grp(p,0,20,-1);h.rotation.x=-.08;const [a,b]=SC[set]
  if(set===0){add(h,sm([[21,-2],[20.6,5],[15,14],[.01,18.5]]),a,0,0,0,1,{s:[1,1,.95]});add(h,tor(20.6,3.4),b,0,-1,0,1,{r:[PI/2,0,0],s:[1,.95,1]});ball(h,b,0,21,0,6.2)}
  else if(set===1){let g=grp(h,0,9,0);ball(g,a,0,0,2,9,8,17);add(g,new T.ConeGeometry(8,12,4),a,0,3,-20,1,{r:[-PI/2-.4,PI/4,0],s:[1,1,.5]});add(g,new T.ConeGeometry(4,12,4),b,0,9,-2,1,{r:[-.5,0,0],s:[.4,1,1.3]});for(let s of [-1,1]){ball(g,'#fff',s*6.6,2,11,3.2,3.2,3.2);ball(g,'#2a1a28',s*7.6,2.2,13.4,1.5,1.7,1.4,0)}}
  else if(set===2){for(let s of [-1,1])ball(h,'#e8504a',s*9,8,6,9.4,6.6,3.6,1,[0,0,s*.35]);let c=charm(h,2,1.25,0,7,9)}
  else if(set===3){add(h,tor(24,2),b,0,-2,1,.9,{r:[PI/2-.25,0,0]});let g=grp(h,0,9,17);add(g,new T.TorusGeometry(8,2.6,9,24,PI*1.2),a,0,0,0,1,{r:[0,0,PI*.9]});add(g,starG(4.4),b,0,4,0,.8)}
  else if(set===5){add(h,lathe([[20,1],[27,-1],[29,1],[25,3],[18,6]]),a,0,0,0,1,{s:[1,1,.9]});add(h,taper(tube([[0,4,0],[0,16,0],[3,28,-2],[10,36,-4]],15,24),t=>1-.9*t),a,0,0,0,1);add(h,starG(5.6),b,0,14,14,.8,{r:[-.3,0,0]});add(h,starG(4),b,11,37,-4,.6)}
  else if(set===6){add(h,tor(22,2.2),b,0,-1,1,.8,{r:[PI/2-.2,0,0]});for(let i=-2;i<=2;i++)add(h,new T.OctahedronGeometry(3.6+(i?0:2)),a,i*7,8+(i?0:4)-Math.abs(i)*1.6,19-Math.abs(i)*2.2,.8,{s:[.7,1.4,.7]})}
  else if(set===7){let r=grp(h,0,24,-2);r.rotation.x=-.25;add(r,tor(16,2.6,32),a,0,0,0,.4,{r:[PI/2,0,0]});add(h,tor(22,1.6),b,0,-1,1,.7,{r:[PI/2-.2,0,0]})}
  else{add(h,lathe([[13.5,0],[14.4,6]]),b,0,0,0,1,{dbl:1});add(h,tor(13.8,1.7),b,0,0,0,.9,{r:[PI/2,0,0]});for(let i=0;i<6;i++){let q=i*PI/3;add(h,new T.ConeGeometry(4,11,8),b,Math.sin(q)*13.6,9.5,Math.cos(q)*13.6,.9);ball(h,i%2?a:'#6fbfe4',Math.sin(q)*14.6,2.6,Math.cos(q)*14.6,2,2,2,.6)}}
  return h}
 // 武器：握把在原點，刃朝 +y
 function weapon(w,kind,set,rar=0){const t=set==null?null:SC[set],gd=t?t[0]:'#f2cf6a',bl=rar>=3?'#ffe9b0':t?t[1]:'#eaf1fb'
  if(kind==='wood'){add(w,caps(1.9,8),'#8a5a32',0,0,0,.9);add(w,caps(1.9,9),gd,0,7.5,0,.9,{r:[0,0,PI/2]});add(w,caps(3.6,27),'#d9a66a',0,25,0,1,{s:[1,1,.5]});w.userData.len=46}
  else if(kind==='sword'){add(w,caps(2.1,9),'#6b3f25',0,0,0,.9);ball(w,gd,0,-7.5,0,3.2);add(w,caps(2.5,17),gd,0,8,0,1,{r:[0,0,PI/2]})
   if(set===1){add(w,caps(1.7,42),'#fff',0,32,0,1);for(let i=0;i<5;i++)add(w,caps(1.2,15-i*2.2),'#fff',0,17+i*7,0,.9,{r:[0,0,PI/2]});add(w,new T.ConeGeometry(6,12,4),'#fff',0,60,0,1,{s:[1,1,.4]})}
   else{let b=new T.Shape;b.moveTo(-5,0);b.lineTo(5,0);b.lineTo(5.8,40);b.lineTo(0,51);b.lineTo(-5.8,40);b.closePath();add(w,new T.ExtrudeGeometry(b,{depth:2.4,bevelEnabled:false}),bl,0,10,-1.2,1);add(w,new T.BoxGeometry(1.8,34,4),t?t[0]:'#aebcd4',0,29,0,0)}w.userData.len=62}
  else if(kind==='staff'){add(w,caps(1.9,66),'#8a5a3a',0,14,0,.9)
   if(set==null||set===0&&!t){}
   add(w,taper(tube([[0,46,0],[-7,51,0],[-9,60,0],[-3,67,0],[4,65,0]],2,20),t=>1.1-.4*t),'#8a5a3a',0,0,0,.9);if(set==null)ball(w,'#7af0ff',0,57,0,5.6);else charm(w,set,1.35,0,57,0);w.userData.len=62}
  else if(kind==='bow'){let b=[[0,30,-5],[0,25,3],[0,10,7],[0,0,5],[0,-10,7],[0,-25,3],[0,-30,-5]];add(w,taper(tube(b,2.3,34),t=>.6+.6*Math.sin(PI*t)),t?t[0]:'#a8642e',0,0,0,.9);add(w,caps(2.7,6),'#5a3420',0,0,5,.7);add(w,tube([[0,30,-5],[0,0,-5],[0,-30,-5]],.45,2),'#fff8e0',0,0,0,.3);if(set!=null)for(let s of [-1,1])charm(w,set,.6,0,s*31,-4);w.userData.seg=[[0,-31,-3],[0,31,-3]];w.userData.len=10}
  else if(kind==='glove'){ball(w,'#d83a3a',0,5,0,9,8.4,9.4,1);ball(w,'#d83a3a',4,9,5,3.6,3.6,3.6,.8);add(w,new T.CylinderGeometry(6.4,6.4,5,16),'#fff4e0',0,-3,0,.8);w.userData.len=12}
  else if(kind==='gun'){add(w,caps(2.2,10),'#6b3f25',0,0,0,.9,{r:[0,0,.25]});add(w,new T.BoxGeometry(6,8,5),'#8a5a32',1,8,0,1);add(w,new T.CylinderGeometry(2.4,2.8,26,14),'#5a6070',0,22,0,1);add(w,tor(2.8,.9,12),gd,0,34,0,.5,{r:[PI/2,0,0]});add(w,new T.BoxGeometry(2,5,2),gd,2,12,3,.5);w.userData.len=36}
  else if(kind==='holy'){add(w,caps(1.9,64),'#f0e4c8',0,14,0,.9);add(w,tor(9,1.8,28),gd,0,56,0,.8);pawG(w,gd,0,56,1.6,.9);for(let s of [-1,1])add(w,new T.ConeGeometry(2,9,6),gd,s*10,56,0,.6,{r:[0,0,-s*PI/2]});w.userData.len=66}
  else if(kind==='kunai'){add(w,caps(1.4,8),'#2a2a3a',0,0,0,.8);add(w,tor(3,1,12),'#c8a060',0,-6,0,.5);let b=new T.Shape;b.moveTo(-3.4,0);b.lineTo(3.4,0);b.lineTo(0,22);b.closePath();add(w,new T.ExtrudeGeometry(b,{depth:1.6,bevelEnabled:false}),bl,0,6,-.8,.9);w.userData.len=28}
  else if(kind==='orb'){add(w,caps(1.7,30),'#6a4a2a',0,4,0,.9);ball(w,gd,0,22,0,3.6);let g=grp(w,0,40,0);ball(g,'#8affd8',0,0,0,7,7,7,.8);add(g,tor(10,.9,24),'#c8fff0',0,0,0,0,{r:[PI/2.4,0,0]});w.userData.len=44}
  else if(kind==='scythe'){add(w,caps(1.9,74),'#3a2a3a',0,16,0,.9);let b=new T.Shape;b.moveTo(0,0);b.quadraticCurveTo(-26,4,-40,-14);b.quadraticCurveTo(-22,-2,0,-7);b.closePath();add(w,new T.ExtrudeGeometry(b,{depth:2,bevelEnabled:false}),'#d8e8e0',0,62,-1,1);ball(w,'#2ac85a',0,58,0,3.4);w.userData.len=70}
  else if(kind==='spear'){add(w,caps(1.8,76),'#6b3f25',0,18,0,.9);add(w,tor(3,1.4,14),gd,0,52,0,.6,{r:[PI/2,0,0]});add(w,new T.ConeGeometry(5,24,4),bl,0,68,0,1,{s:[1,1,.4]});for(let s of [-1,1])add(w,new T.ConeGeometry(2.4,10,4),gd,s*6,56,0,.6,{r:[0,0,-s*1.1]});w.userData.len=78}
  else if(kind==='xbow'){add(w,caps(2.2,10),'#6b3f25',0,0,0,.9);add(w,new T.BoxGeometry(5,30,5),'#8a5a32',0,14,0,1);add(w,tube([[-20,22,0],[0,28,0],[20,22,0]],1.8,12),t?t[0]:'#5a6070',0,0,0,.9);add(w,tube([[-20,22,0],[0,16,0],[20,22,0]],.4,4),'#fff8e0',0,0,0,.2);add(w,caps(.8,24),'#d9b98a',0,20,3,.4);w.userData.len=30}
  else if(kind==='blades'){add(w,caps(1.8,8),'#3a2a2a',0,0,0,.9);add(w,caps(1.8,8),gd,0,6.5,0,.9,{r:[0,0,PI/2]});let b=new T.Shape;b.moveTo(-2.6,0);b.lineTo(2.6,0);b.quadraticCurveTo(8,22,-1,40);b.quadraticCurveTo(0,20,-2.6,0);add(w,new T.ExtrudeGeometry(b,{depth:1.6,bevelEnabled:false}),bl,0,8,-.8,.9);w.userData.len=46}
  else if(kind==='hourglass'){add(w,caps(1.9,60),'#4a3a6a',0,12,0,.9);let g=grp(w,0,54,0);for(let s of [-1,1])add(g,new T.ConeGeometry(6,9,14),'#c8e8ff',0,s*4.5,0,.6,{r:[s>0?PI:0,0,0]});for(let s of [-1,1])add(g,new T.CylinderGeometry(7.4,7.4,1.6,16),gd,0,s*9.5,0,.6);ball(g,'#ffe27a',0,-4,0,3,2,3,0);add(g,tor(12,.8,28),'#a8e8ff',0,0,0,0,{r:[PI/2.2,0,0]});w.userData.len=66}
  else{add(w,caps(1.8,7),'#4a3a5a',0,0,0,.9);add(w,caps(1.8,7),gd,0,6.5,0,.9,{r:[0,0,PI/2]});let b=new T.Shape;b.moveTo(-3,0);b.lineTo(3,0);b.quadraticCurveTo(5,13,-2,25);b.quadraticCurveTo(-2,12,-3,0);add(w,new T.ExtrudeGeometry(b,{depth:1.6,bevelEnabled:false}),bl,0,8,-.8,.9);w.userData.len=33}
  if(set!=null&&kind!=='staff'&&kind!=='bow')charm(w,set,.55,kind==='claw'?0:0,-9.5,2)
  return w}
 const WK={dagger:'wood',sword:'sword',staff:'staff',bow:'bow',claw:'claw'}


 // ---------- 商城外觀（帽子、披風、武器外觀） ----------
 function newHat(hc,id,human){let h=grp(hc,0,human?30:25.8,0);h.userData.fittedHat=1
  const C=(rt,rb,y,L,c,x=0,z=0)=>add(h,new T.CylinderGeometry(rt,rb,L,24),c,x,y,z,.6),B=(c,x,y,z,rx,ry,rz,r)=>ball(h,c,x,y,z,rx,ry,rz,.55,r),R=(r,t,y,c)=>add(h,tor(r,t,24),c,0,y,0,.45,{r:[PI/2,0,0]}),E=(geo,c,x,y,z,r)=>add(h,geo,c,x,y,z,.55,{r})
  // Small contact base stays within the space between both ears.
  if(id==='hat_pudding'){C(7.5,11.8,5.3,11.4,'#f5cf76');C(7.7,8,11.2,2.1,'#a96a38');for(let k=0;k<5;k++){let a=k*PI*2/5;B('#c58b49',Math.cos(a)*7,9.8,Math.sin(a)*7,1.6,3,1.6)}B('#fff0c0',-3,13,1,2,1.2,2)}
  else if(id==='hat_berry'){add(h,sm([[8,-.4],[11,5],[10,10],[6,15],[.01,17]]),'#e65a68',0,0,0,.7);for(let k=0;k<9;k++){let a=k*2.4,y=3+k%3*4,r=y>9?7:10;B('#ffe2a5',Math.cos(a)*r,y,Math.sin(a)*r,.9,1.3,.8)}for(let k=0;k<5;k++){let a=k*PI*2/5;B('#66ac65',Math.cos(a)*4,15,Math.sin(a)*4,4,1.8,2,[0,-a,0])}C(1.1,1.6,17,5,'#4c884b')}
  else if(id==='hat_mushroom'){C(5,6,3,7,'#fff0d7');add(h,sm([[6,5],[12.1,7],[14,10],[11,15],[5,18],[.01,19]]),'#be6655',0,0,0,.7);for(let k=0;k<6;k++){let a=k*PI/3;B('#fff3d8',Math.cos(a)*9,14,Math.sin(a)*9,2.5,1.5,2.5)}B('#fff3d8',0,18,0,2.7,1.3,2.7)}
  else if(id==='hat_sailor'){C(10.5,10,3,6,'#405e91');add(h,sm([[10.5,5],[12,8],[11,11],[6,14],[.01,14.5]]),'#f8f4e7',0,0,0,.6);R(10.5,1.3,4,'#caa45d');emb(h,'anchor','#e7bd70','#fff4d9',.8,0,5,10.8)}
  else if(id==='hat_tea'){C(9,7,5,10,'#82bdb3');R(9,1.2,10,'#fff6e2');C(8.4,8.4,9.8,.7,'#ad7444');E(new T.TorusGeometry(4,1.4,7,20),'#82bdb3',10,5,0,[0,PI/2,0]);C(11,11,0,1.5,'#e4e3cc');B('#fff6db',0,6,8.7,2.5,2.5,.7)}
  else if(id==='hat_pancake'){for(let k=0;k<3;k++){C(11,11,1.8+k*3,3.1,k%2?'#d79b53':'#e9b872');R(10.6,.65,2.5+k*3,'#a97642')}C(9,9,8.8,.9,'#aa693b');E(new T.BoxGeometry(5,2.5,5),'#ffe8a1',-1,10.5,1,[0,.4,0]);B('#e6a251',5,7.5,7,2,2.4,1.7)}
  else if(id==='hat_top'){C(13,13,.5,2,'#523d69');C(9.5,8.6,8,14,'#604477');R(9.4,1.5,4,'#ae91bf');emb(h,'moon','#f3e7ad','#c8badd',1,0,7,9.5)}
  else if(id==='hat_pear'){add(h,sm([[7,-.4],[11,4],[10.6,8],[7,12],[5.5,17],[.01,19]]),'#f4cb63',0,0,0,.65);B('#edaa58',-6,5,7,2.1,2.5,1.2);C(1,1.5,19,5,'#90613d');B('#75aa65',4,21,0,5.2,1.7,2.8,[0,0,.3])}
  else if(id==='hat_frost'){C(9,10,1.2,2.4,'#778eaf');for(let k=-1;k<=1;k++)E(new T.OctahedronGeometry(k?6:10),'#a1d8ef',k*6,k?6:10,0,[0,k*.35,k*.23]);B('#f3f9f8',0,2,9,2,2,1)}
  else if(id==='hat_drum'){C(9.5,9.5,5,10,'#bc5557');for(let y of [1,9])R(9.5,1.4,y,'#e8bd6a');C(8.4,8.4,10,.6,'#f5e4c8');for(let k=0;k<6;k++){let a=k*PI/3;E(new T.BoxGeometry(1.3,8,1.3),'#edc779',Math.sin(a)*9.5,5,Math.cos(a)*9.5,[0,a,.3])}for(let k of [-1,1]){E(caps(.85,15),'#aa7542',k*2,12,0,[PI/2,0,k*.3]);B('#e9c883',k*4,12,7,1.8,1.8,1.8)}}
  return h}
 function cosHat(hc,id,human=false){if(/^hat_/.test(id))return newHat(hc,id,human);let h=grp(hc,0,20,-1);h.rotation.x=-.08
  if(id==='starhood'){add(h,sm([[23,-4],[22.4,5],[15,14],[.01,17]]),'#2c3a72',0,0,0,1,{s:[1,1,.96]});add(h,tor(22.6,3.2),'#4a5aa8',0,-3,0,1,{r:[PI/2,0,0],s:[1,.96,1]});for(let s of [-1,1])add(h,new T.ConeGeometry(6,12,4),'#2c3a72',s*12,16,-2,1,{r:[0,0,-s*.35]});add(h,starG(5.4),'#ffe27a',0,9,21,.7,{r:[-.35,0,0]});add(h,starG(3),'#ffe27a',-12,4,18,.5,{r:[-.3,-.5,0]});add(h,starG(2.4),'#fff4c8',13,10,15,.4,{r:[-.3,.5,0]})}
  else if(id==='bow'){let g=grp(h,10,14,10);g.rotation.set(-.2,.35,-.35);g.scale.setScalar(1.45);for(let s of [-1,1])ball(g,'#ff8ab6',s*8,0,0,8.4,6,3.4,1,[0,0,s*.4]);ball(g,'#ff5c96',0,0,1,3.4,3.4,3,1);for(let s of [-1,1])ball(g,'#ff8ab6',s*3,-7,0,2,6,1.6,.8,[0,0,s*.5])}
  else if(id==='crown'||id==='gcrown'){let A=id==='gcrown'?'#ffcf3a':'#f2cf6a',k=id==='gcrown'?1.25:1,g=grp(h,0,4,0);g.scale.setScalar(k);add(g,lathe([[12.5,0],[13.4,7]]),A,0,0,0,1,{dbl:1});for(let i=0;i<5;i++){let q=i*PI*.4;add(g,new T.ConeGeometry(3.4,9,6),A,Math.sin(q)*13,10,Math.cos(q)*13,.8);ball(g,i%2?'#ff6a8a':'#6ad0ff',Math.sin(q)*13.8,3.6,Math.cos(q)*13.8,2.1,2.1,2.1,.5)}if(id==='gcrown')add(g,starG(4),'#fff4c8',0,17,13.5,.6)}
  else if(id==='flower'){add(h,tor(21,2.2),'#6ab84a',0,-2,0,1,{r:[PI/2,0,0]});const C=['#ffb0cc','#fff4f4','#ffe27a','#c8a8ff'];for(let i=0;i<8;i++){let q=i*PI/4+.2,fx=Math.sin(q)*21,fz=Math.cos(q)*21,g=grp(h,fx,0,fz);g.rotation.y=q;for(let p=0;p<5;p++){let a=p*PI*.4;ball(g,C[i%4],Math.cos(a)*3,Math.sin(a)*3,1.4,2.6,2.6,1.4,.5)}ball(g,'#ffcf3a',0,0,2.4,1.6,1.6,1.2,.3)}}
  else if(id==='witch'){add(h,lathe([[12,3],[30,-1],[32.5,.8],[28,2.2],[12,6]]),'#5a3a8a',0,0,0,1,{s:[1,1,.9]});add(h,taper(tube([[0,2,0],[0,16,0],[3,28,-2],[12,36,-6]],15,24),t=>1-.92*t),'#5a3a8a',0,0,0,1);add(h,tor(14.6,2.4),'#ffb84a',0,6,0,.8,{r:[PI/2,0,0]});add(h,starG(4),'#ffe27a',0,14,14,.6,{r:[-.3,0,0]})}
  else if(id==='straw'){add(h,lathe([[12,4],[34,-1],[35.5,.6],[30,2],[12,7]]),'#f2d27a',0,0,0,1,{s:[1,1,.95]});add(h,sm([[15,4],[14.6,11],[9,15],[.01,16]]),'#f2d27a',0,0,0,1);add(h,tor(14.8,2.6),'#e8504a',0,6,0,.8,{r:[PI/2,0,0]});ball(h,'#e8504a',13,7,7,3.4,3.4,2.4,.6)}
  else if(id==='halo'){let g=grp(h,0,16,0);g.rotation.x=.25;add(g,tor(15,2.4,32),'#ffe27a',0,0,0,.4,{r:[PI/2,0,0]});for(let s of [-1,1])ball(h,'#ffffff',s*25,-4,-14,6,10,3,.6,[0,s*.5,s*.4])}
  else if(id==='santa'){let g=grp(h,0,0,0);add(g,sm([[22,-2],[21,8],[12,20],[.01,30]]),'#e83a4a',0,0,0,1,{s:[1,1,.95]});add(g,tor(21.6,4.4),'#ffffff',0,-2,0,1,{r:[PI/2,0,0],s:[1,.95,1]});ball(g,'#ffffff',8,30,-8,5,5,5);g.rotation.z=-.25}
  else if(id==='unicorn'){add(h,taper(tube([[0,2,14],[0,16,18],[0,34,23]],6.4,16),t=>1-.9*t),'#ffe6a8',0,0,0,1);for(let k=0;k<4;k++)add(h,tor(5.6-k*1.2,1,12),['#ff8ab6','#8ad0ff','#b48aff','#8ae8a8'][k],0,6+k*6.4,15.2+k*1.9,.4,{r:[PI/2-.3,0,0]});for(let s of [-1,1])ball(h,['#ffb0d8','#a8e0ff'][s>0?1:0],s*14,6,6,5,4,4,.6)}
  return h}

 // 原職業披風作為背飾模型；NPC 保留原衣著。
 function guardCape(to,R,col){
   const cg0=grp(to,0,24,-12);R.cape=cg0;R.capeCol=col;let cg=new T.PlaneGeometry(1,1,14,14),Q=cg.attributes.position;for(let i=0;i<Q.count;i++){let u=Q.getX(i)*2,v=.5-Q.getY(i),wd=14+15*v;Q.setXYZ(i,u*wd+v*v*5,-v*43,-1-v*13-4*v*v+6*Math.abs(u)*(1-v)+2.2*v*Math.sin(u*7))}cg.computeVertexNormals();add(cg0,cg,col,0,0,0,0)
   let h=cg.clone(),q=h.attributes.position;for(let i=0;i<q.count;i++)q.setXYZ(i,(q.getX(i)-2)*1.045+2,(q.getY(i)+21)*1.03-21,q.getZ(i)-1.2);cg0.add(new T.Mesh(h,OLD))
 }
 function tierCape(to,R,C,C2,M,W,mot){
  let g;if(R.cape){g=R.cape;g.clear()}else{g=grp(to,0,24,-12);R.cape=g}
  let cg=new T.PlaneGeometry(1,1,14,14),Q=cg.attributes.position;for(let i=0;i<Q.count;i++){let u=Q.getX(i)*2,v=.5-Q.getY(i),wd=16+19*v;Q.setXYZ(i,u*wd+v*v*5,-v*52,-1-v*14-4*v*v+6*Math.abs(u)*(1-v)+2.2*v*Math.sin(u*7))}cg.computeVertexNormals();add(g,cg,C,0,0,0,0)
  let tr=cg.clone(),q=tr.attributes.position;for(let i=0;i<q.count;i++)q.setXYZ(i,q.getX(i)*1.07,(q.getY(i)+24)*1.05-24,q.getZ(i)+.9);add(g,tr,M,0,0,0,0)
  let ol=cg.clone(),r=ol.attributes.position;for(let i=0;i<r.count;i++)r.setXYZ(i,r.getX(i)*1.1,(r.getY(i)+24)*1.07-24,r.getZ(i)+1.6);g.add(new T.Mesh(ol,OLD))
  for(let k=-2;k<=2;k++)ball(g,W,k*6.4,.6-Math.abs(k)*.6,.4,4.4,3.4,3.2,.6)
  let e=emb(g,mot,M,W,2.1,0,-26,-17);e.rotation.set(-.5,PI,0)
  if(R.cape){let li=new T.PlaneGeometry(1,1,10,10),P=li.attributes.position;for(let i=0;i<P.count;i++){let u=P.getX(i)*2,v=.5-P.getY(i),wd=(16+19*v)*.86;P.setXYZ(i,u*wd+v*v*5,-v*48,-1-v*14-4*v*v+6*Math.abs(u)*(1-v)+2.2*v*Math.sin(u*7)+1.4)}li.computeVertexNormals();add(R.cape,li,C2,0,0,0,0)
   for(let k=-3;k<=3;k++){let u=k/3.4,v=1;ball(R.cape,k%2?C2:M,u*(16+19)+5,-52,-1-14-4+6*Math.abs(u)*0+2.2*Math.sin(u*7)-1.6,2.4,2.4,1.6,.4)}}
 R.capeCol=C;
 }

 // 商城背飾：固定肩胛掛點＋實體背板和可折疊鉸鏈；外觀不會和角色分離。
 const BACK_IDS=['back_feather','back_butterfly','back_crystal','back_explorer','back_hive','back_gear','back_fish','back_potion','back_lantern','back_leaf']
 const isNewBack=id=>BACK_IDS.includes(id)
 function newBack(to,id,R){
  const mount=grp(to,0,14,-16),hinge=grp(mount),g=grp(hinge);R.cape=mount;R.newBack=1;R.backArt=g;R.backHinge=hinge;R.backId=id
  // 所有配件共用緊貼衣服的底座，翅膀也從同一塊肩胛背板展開。
  const colors={back_feather:'#e3b35f',back_butterfly:'#78549f',back_crystal:'#6e8da7',back_explorer:'#785035',back_hive:'#966235',back_gear:'#8b6652',back_fish:'#5ca9ca',back_potion:'#835b47',back_lantern:'#896343',back_leaf:'#5b9262'}
  const c=colors[id]
  ball(mount,c,0,0,-.7,10,8,2.3,.55)
  // 圓形固定扣與鉸鏈互相咬合，留出可折疊空間而不會看起來漂浮。
  ball(mount,c,0,0,-3.2,6.2,6.2,4.2,.5)
  for(let side of [-1,1])ball(mount,'#f4d59d',side*7,1,-2.3,1.55,1.55,1.15,.18)
  ball(hinge,c,0,0,-3.8,5.9,5.9,4.3,.45)
  const B=(c,x,y,z,a,b=a,d=a,ol=.7,r)=>ball(g,c,x,y,z,a,b,d,ol,r)
  const A=(geo,c,x,y,z,ol=.7,r)=>add(g,geo,c,x,y,z,ol,r?{r}:{})
  const ring=(c,x,y,z,r,w=.9)=>A(tor(r,w,24),c,x,y,z,.4)
  const line=(c,pts,r=1)=>A(tube(pts,r,12),c,0,0,0,.25)
  const shape=(c,pts,z=-4,depth=2)=>{let sh=new T.Shape;pts.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();return A(new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSize:.6,bevelThickness:.5,bevelSegments:1}),c,0,0,z,.55)}
  const jewel=(c,x,y,z,k=1)=>A(new T.OctahedronGeometry(6*k),c,x,y,z,.5,[0,.25,0])
  if(id==='back_feather'){
   for(let s of [-1,1]){for(let i=0;i<6;i++)B(i<3?'#fff8eb':'#e4edf8',s*(13+i*4.5),11-i*4,-5-i*1.4,4.3,13-i*.8,2.6,.6,[0,0,-s*(.76+i*.11)]);B('#fffdf4',s*10,4,-4,8,11,3,.7,[0,0,-s*.55]);B('#f3ddb0',s*13,-1,-9,5,4,1.4,.3)}
   B('#e3b35f',0,1,-5,5,5,3);jewel('#bce5f8',0,1,-8,.55)
  }else if(id==='back_butterfly'){
   for(let s of [-1,1]){B('#ad83e0',s*20,10,-8,17,10,2.8,.75,[0,0,s*.64]);B('#f1b5df',s*16,-7,-7,11,9,2.5,.65,[0,0,-s*.45]);B('#d6b9fa',s*25,12,-11,7,4.2,.9,.3,[0,0,s*.5]);B('#fff1b2',s*18,-7,-10,3.4,3.4,1,.2)}
   B('#78549f',0,1,-4,3.4,13,3);B('#f2d5ff',0,13,-5,4,4,2)
  }else if(id==='back_crystal'){
   for(const [x,y,k,c] of [[0,1,2.3,'#78d2ed'],[-11,-2,1.5,'#aadcfb'],[11,-1,1.5,'#96b3ee'],[-5,9,1.15,'#d6f8ff'],[6,9,1.05,'#d6f8ff']]){let m=jewel(c,x,y,-5,k);m.scale.y=1.3}
   B('#6e8da7',0,-9,-4,15,4.5,3)
  }else if(id==='back_explorer'){
   B('#b68252',0,0,-6,15,15,7);B('#e4b97c',0,7,-10,14,8,4);B('#98603f',0,-6,-12,11,5,3)
   for(let s of [-1,1]){A(new T.BoxGeometry(3,14,1.8),'#785035',s*8,2,-14);B('#f8ce78',s*8,1,-15,2.6,2.6,1.3)}
   A(caps(3.4,20),'#e9d2a3',0,16,-6,.6,[0,0,PI/2]);ring('#d3a15e',0,-5,-16,3.5,1)
  }else if(id==='back_hive'){
   B('#f6c451',0,0,-6,12,15,8);for(let y of [-7,2,11])B('#966235',0,y,-7,12.1,2.7,7.4,.5)
   for(let s of [-1,1]){B('#e2eff8',s*14,5,-7,9,5,2,.55,[0,0,s*.45]);B('#fbe7ab',s*4,14,-6,3,3,2)}
   B('#fae19b',0,-9,-14,5.5,3,1,.3)
  }else if(id==='back_gear'){
   A(new T.CylinderGeometry(15,15,5,24),'#b48763',0,1,-5,.8,[PI/2,0,0]);for(let i=0;i<10;i++){let a=i*PI/5;A(new T.BoxGeometry(5,6,4),'#d8b488',Math.cos(a)*15,1+Math.sin(a)*15,-5,.55,[0,0,a-PI/2])}
   ring('#7b6358',0,1,-8,10,2);ring('#f6d08c',0,1,-10,7,1.4);jewel('#70cbd2',0,1,-11,.9)
  }else if(id==='back_fish'){
   B('#8dcde8',-3,0,-7,14,9.5,5.5,.8,[0,0,.15]);shape('#5ca9ca',[[8,0],[23,10],[20,0],[23,-10]],-8,3)
   B('#f1f4df',-5,-4,-11,8,3.6,1.5,.35);B('#4b5363',-11,3,-12,1.8,1.8,1.1,.2);B('#f7abc1',-8,-1,-12,2.5,1.5,1,.15)
   B('#ffd69e',1,6,-10,3.5,4.6,1.6,.4,[0,0,-.8])
  }else if(id==='back_potion'){
   A(new T.BoxGeometry(27,19,6),'#835b47',0,-2,-5,1);B('#deb381',0,-9,-8,14,4,3,.6)
   for(let i=-1;i<=1;i++){let x=i*8.3,c=['#fa9ac7','#9cdacb','#9bb5ed'][i+1];B(c,x,1,-10,4.4,7,4.1,.6);A(new T.CylinderGeometry(2.4,2.8,5,12),'#e9cc9f',x,9,-10,.4);B('#fff9df',x-1.2,4,-13,1.3,2.2,.8,.15)}
   A(new T.BoxGeometry(26,3,2),'#f1d29e',0,-4,-14,.5)
  }else if(id==='back_lantern'){
   A(new T.CylinderGeometry(10,10,3,6),'#ad8662',0,-12,-6,.7);A(new T.CylinderGeometry(8,10,7,6),'#a87851',0,10,-6,.7)
   A(new T.CylinderGeometry(8,8,18,6),'#ffe09a',0,-1,-6,.4)
   for(let i=0;i<6;i++){let a=i*PI/3;A(caps(.85,18),'#896343',8.1*Math.cos(a),-1,-6+8.1*Math.sin(a),.3)}
   ring('#c99b62',0,16,-6,4,1.2);B('#fff2bf',0,0,-14,3.2,4.2,.8,.2)
  }else if(id==='back_leaf'){
   B('#8cba70',0,-5,-5,13,11,6)
   for(let s of [-1,1]){B('#66b889',s*11,7,-6,6,15,2.8,.7,[0,0,-s*.58]);line('#d2e7a1',[[s*4,-3,-9],[s*10,6,-9],[s*17,16,-8]],.8)}
   B('#c1da82',0,9,-6,5.3,15,2.8,.6);line('#eaf0bd',[[0,-5,-9],[0,7,-9],[0,22,-7]],.75)
   for(let s of [-1,1])B('#e6b5a0',s*6,-11,-10,3.5,3.5,2.4,.45)
  }
 }
 // 掛點只在建模時由軀幹表面求出；每幀只轉動鉸鏈，不再把整件背飾往後推。
 function prepareBackFit(r){
  const mount=r.cape,art=r.backArt,hinge=r.backHinge
  // 合併後的衣服輪廓就是實際背面，用射線取得不同職業／性別的肩胛深度。
  r.to.updateWorldMatrix(true,true)
  const ray=new T.Raycaster,origin=new T.Vector3(0,mount.position.y,-80),dir=new T.Vector3(0,0,1)
  ray.set(r.to.localToWorld(origin),dir.transformDirection(r.to.matrixWorld))
  const torso=r.to.children.filter(o=>o.isMesh&&o.material===VC)
  const hit=ray.intersectObjects(torso,false)[0]
  if(hit)mount.position.z=r.to.worldToLocal(hit.point.clone()).z-.25
  // 背飾近端與固定扣重疊。翼尖、晶簇高處向後掠，不穿進頭部或肩膀。
  const big=['back_feather','back_butterfly','back_leaf'].includes(r.backId),sx=big?1.20:1.14,sy=big?1.04:1.10,sz=1.12
  const bb=new T.Box3,near=new T.Box3
  for(const m of art.children)if(m.isMesh){m.geometry.computeBoundingBox();bb.union(m.geometry.boundingBox)}
  const shift=-2.3-bb.max.z*sz
  for(const m of art.children)if(m.isMesh){const geo=m.geometry,v=geo.attributes.position,normal=geo.attributes.normal
   for(let i=0;i<v.count;i++){let x=v.getX(i)*sx,y=v.getY(i)*sy,z=v.getZ(i)*sz+shift
    z-=Math.max(0,y-5)*.48+Math.max(0,Math.abs(x)-12)*.14
    v.setXYZ(i,x,y,z)
    if(normal){let nz=normal.getZ(i)/sz,nx=normal.getX(i)/sx+(Math.abs(x)>12?Math.sign(x)*.14*nz:0),ny=normal.getY(i)/sy+(y>5?.48*nz:0),l=Math.hypot(nx,ny,nz)||1;normal.setXYZ(i,nx/l,ny/l,nz/l)}}
   v.needsUpdate=true;if(normal)normal.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere()
   if(m.material===VC)near.union(geo.boundingBox)}
  // 取實際成品的表面點，而不是拿整件的空白包圍盒當碰撞體（翅膀空隙很大）。
  const points=[];for(const m of art.children)if(m.isMesh&&m.material===VC){const v=m.geometry.attributes.position,step=Math.max(3,Math.floor(v.count/180/3)*3);for(let i=0;i<v.count;i+=step)points.push(new T.Vector3().fromBufferAttribute(v,i))}
  // 換裝和戰鬥使用同一個鉸鏈；固定扣與衣服不變。
  const records=[],byGroup=new Map,box=new T.Box3
  const visit=n=>{if(n===mount||!n.visible)return;if(n.isMesh){if(n.material===OLM||n.material===OLD)return;n.geometry.computeBoundingBox();if(n.geometry.boundingBox.isEmpty())return;let b=byGroup.get(n.parent);if(!b)byGroup.set(n.parent,b=new T.Box3);n.updateMatrix();b.union(box.copy(n.geometry.boundingBox).applyMatrix4(n.matrix))}else for(const c of n.children)visit(c)}
  for(const node of [r.hd,...r.arm,...r.leg,r.scarf].filter(Boolean))visit(node)
  for(const [node,b] of byGroup){const center=b.getCenter(new T.Vector3),size=b.getSize(new T.Vector3).multiplyScalar(.5)
   // 拳套／兵器採更接近外形的局部空間；頭、手、尾巴用圓角代理。
   if(size.x<.01||size.y<.01||size.z<.01)continue
   records.push({node,b,center,size,local:new T.Matrix4,world:new T.Box3})}
  r.backFit={bb:near,points,records,probe:new T.Vector3,tailInv:new T.Matrix4,tailBox:new T.Box3,inv:new T.Matrix4,mx:new T.Matrix4,box,world:new T.Box3,offset:new T.Matrix4,blocks:[],baseZ:mount.position.z,baseY:mount.position.y}
  if(r.tail)for(const m of r.tail.children)if(m.isMesh&&m.material===VC){m.geometry.computeBoundingBox();r.backFit.tailBox.union(m.geometry.boundingBox)}
  r.backFit.tailBox.expandByScalar(1.5)
  fitBack(r)
 }
 function fitBack(r){
  const f=r.backFit;if(!f)return
  const mount=r.cape,g=r.backHinge,{bb,points,records,probe,inv,mx,world,offset,blocks}=f
  r.to.updateWorldMatrix(true,true);for(const l of r.leg)l.updateWorldMatrix(true,true)
  inv.copy(r.to.matrixWorld).invert();let n=0,active=[]
  for(const rec of records){const {node,b}=rec;let visible=true;for(let a=node;a&&a!==r.to&&a!==r.root;a=a.parent)if(!a.visible){visible=false;break}if(!visible)continue
   mx.multiplyMatrices(inv,node.matrixWorld);rec.world.copy(b).applyMatrix4(mx);rec.local.copy(mx).invert();active.push(rec);(blocks[n]??=new T.Box3).copy(rec.world);n++}
  blocks.length=n
  mount.updateMatrix();let best=Infinity,pick=[0,0,0,1],tail=null
  if(r.tail?.visible&&r.backTailSegments){mx.multiplyMatrices(inv,r.tail.matrixWorld);f.tailInv.copy(mx).invert();tail=r.backTailSegments}
  // 固定中心不動；只在真正的表面點重疊時折疊。極端姿勢最小仍保留八成外觀尺寸。
  const candidates=[[0,0,0,1],[-.20,0,0,1],[-.35,0,0,1],[-.50,0,0,1],[-.25,.25,0,1],[-.25,-.25,0,1],[.18,0,0,1],[-.23,.42,0,1],[-.23,-.42,0,1],[-.35,0,.22,1],[-.35,0,-.22,1],[-.48,.19,0,.94],[-.48,-.19,0,.94],[-.58,0,0,.87],[-.64,0,0,.82]]
  for(let k=0;k<candidates.length;k++){const q=candidates[k];g.rotation.set(q[0],q[1],q[2]);g.scale.setScalar(q[3]);g.updateMatrix()
   offset.multiplyMatrices(mount.matrix,g.matrix);world.copy(bb).applyMatrix4(offset)
   const near=active.filter(rec=>world.intersectsBox(rec.world));let cost=0
   for(const rec of near){mx.multiplyMatrices(rec.local,offset);const {center,size}=rec;for(const p of points){probe.copy(p).applyMatrix4(mx);let x=(probe.x-center.x)/(size.x+.35),y=(probe.y-center.y)/(size.y+.35),z=(probe.z-center.z)/(size.z+.35);if(x*x+y*y+z*z<.85)cost++}}
   if(tail){mx.multiplyMatrices(f.tailInv,offset);for(const p of points){probe.copy(p).applyMatrix4(mx);if(!f.tailBox.containsPoint(probe))continue;for(const q of tail){let x=probe.x-q.a.x,y=probe.y-q.a.y,z=probe.z-q.a.z,t=Math.max(0,Math.min(1,(x*q.u.x+y*q.u.y+z*q.u.z)/q.len));x-=t*q.u.x;y-=t*q.u.y;z-=t*q.u.z;if(x*x+y*y+z*z<q.rad){cost++;break}}}}
   if(cost<best){best=cost;pick=q}if(!cost)break
  }
  g.rotation.set(pick[0],pick[1],pick[2]);g.scale.setScalar(pick[3]);f.lastOverlap=best

  // 背板和固定扣不改變座標，亦不使用任何後移演算法。
 }

 function cosCape(to,id,R){
  if(isNewBack(id))return newBack(to,id,R)
  if(id==='guardcape'){if(R.cape){to.remove(R.cape);R.cape=null}return guardCape(to,R,PAL.warrior.c2)}
  if(id==='heritagecape'){let p=PAL.beastking;return tierCape(to,R,p.c,p.c2,p.m,p.w,MOTIF.berserker)}
  const C={cloudcape:['#f4fbff','#bfe4ff'],starcape:['#2c3a72','#ffe27a'],sakura:['#ffc8dc','#ff8ab6'],batcape:['#3a2a4a','#a86ad8']}[id];if(!C)return
  let g;if(R.cape){g=R.cape;g.clear()}else{g=grp(to,0,24,-12);R.cape=g};R.capeCol=C[1]
  let cg=new T.PlaneGeometry(1,1,14,14),Q=cg.attributes.position;for(let i=0;i<Q.count;i++){let u=Q.getX(i)*2,v=.5-Q.getY(i),wd=14+15*v,edge=id==='batcape'?-3*Math.abs(Math.sin(u*9))*v:0;Q.setXYZ(i,u*wd+v*v*5,-v*43+edge,-1-v*13-4*v*v+6*Math.abs(u)*(1-v)+2.2*v*Math.sin(u*7))}cg.computeVertexNormals();add(g,cg,C[0],0,0,0,0)
  let o=cg.clone(),q=o.attributes.position;for(let i=0;i<q.count;i++)q.setXYZ(i,(q.getX(i)-2)*1.045+2,(q.getY(i)+21)*1.03-21,q.getZ(i)-1.2);g.add(new T.Mesh(o,OLD))
  if(id==='cloudcape')for(let k=-2;k<=2;k++)ball(g,'#ffffff',k*7,1-Math.abs(k),1,5.4,4.4,4,.7)
  else if(id==='starcape')for(let [a,b,c] of [[-14,-20,-14],[8,-30,-18],[16,-12,-11],[-4,-38,-20]])add(g,starG(3),C[1],a,b,c-1,.4,{r:[.3,0,0]})
  else if(id==='sakura')for(let [a,b,c] of [[-12,-16,-12],[10,-26,-16],[-2,-36,-20]])for(let p=0;p<5;p++){let r=p*PI*.4;ball(g,'#fff4f8',a+Math.cos(r)*2.4,b+Math.sin(r)*2.4,c-1.6,2,2,.8,.3)}
  else ball(g,C[1],0,1,1,4,3,3,.6)}
 // 武器外觀只套用在同類武器上（弓手不會拿到近戰造型）
 const WSK_GRP={fishbone:'melee',carrot:'melee',baguette:'melee',bamboo:'melee',yarnmace:'melee',umbrella:'melee',starwand:'magic',bellstaff:'magic',fishwand:'magic',lolly:'magic',pawstick:'magic',icecream:'magic',teaser:'magic',rainbowbow:'bow',sakurabow:'bow',watergun:'gun',fishcannon:'gun',pawglove:'glove',cloudglove:'glove'}
 const wgrp=wk=>({wood:'melee',sword:'melee',spear:'melee',scythe:'melee',blades:'melee',claw:'melee',kunai:'melee',staff:'magic',holy:'magic',orb:'magic',hourglass:'magic',bow:'bow',gun:'gun',glove:'glove'})[wk]||''
 function wskinFits(id,wk){return !!WSK_GRP[id]&&WSK_GRP[id]===wgrp(wk)}
 function wskin(w,id){
  if(id==='fishwand'){add(w,caps(1.8,40),'#8a5a3a',0,16,0,.9);let g=grp(w,0,46,0);ball(g,'#5aa8e8',0,4,0,6.4,11,4.2,1);ball(g,'#ffffff',0,0,1,4.6,7,3.4,0);add(g,new T.ConeGeometry(6,8,3),'#3a88d0',0,18,0,.9,{s:[1,1,.4]});ball(g,'#2a1a28',2.6,-4,3,1.2,1.2,1,0);ball(g,'#ffe27a',0,-11,0,2.6,2.6,2.6,.5);w.userData.th=7;w.userData.len=62}
  else if(id==='lolly'){add(w,caps(1.6,40),'#ffffff',0,16,0,.8);let g=grp(w,0,46,0);add(g,new T.CylinderGeometry(11,11,3,28),'#ff8ab6',0,0,0,1,{r:[PI/2,0,0]});add(g,tor(7,1.6,24),'#ffffff',0,0,1.8,0);add(g,tor(3.4,1.4,18),'#8ae0ff',0,0,1.8,0);w.userData.th=11;w.userData.len=58}
  else if(id==='rainbowbow'){let b=[[0,30,-5],[0,25,3],[0,10,7],[0,0,5],[0,-10,7],[0,-25,3],[0,-30,-5]],C=['#ff6a8a','#ffb03a','#ffe24a','#6ad88a','#5ab0ff','#b48aff'];C.forEach((c,i)=>add(w,tube(b.map(([x,y,z])=>[x+(i-2.5)*.9,y*(1-i*.012),z]),.8,34),c,0,0,0,i?0:.6));add(w,caps(2.7,6),'#ffffff',0,0,5,.7);add(w,tube([[0,30,-5],[0,0,-5],[0,-30,-5]],.45,2),'#fff8e0',0,0,0,.3);for(const sg of [-1,1])ball(w,'#ffffff',0,sg*31,-4,3.4,3.4,3.4,.6);w.userData.seg=[[0,-31,-3],[0,31,-3]];w.userData.len=10;w.userData.th=6}
  else if(id==='sakurabow'){let b=[[0,30,-5],[0,25,3],[0,10,7],[0,0,5],[0,-10,7],[0,-25,3],[0,-30,-5]];add(w,taper(tube(b,2.3,34),t=>.6+.6*Math.sin(PI*t)),'#ff9ac0',0,0,0,.9);add(w,caps(2.7,6),'#c8506e',0,0,5,.7);add(w,tube([[0,30,-5],[0,0,-5],[0,-30,-5]],.45,2),'#fff8e0',0,0,0,.3);for(const sg of [-1,1]){let g=grp(w,0,sg*31,-3);for(let k=0;k<5;k++)ball(g,'#ffd0e0',Math.cos(k*1.256)*3,Math.sin(k*1.256)*3,0,2.4,2.4,1.2,.4);ball(g,'#ffe24a',0,0,1,1.2,1.2,1,0)}w.userData.seg=[[0,-31,-3],[0,31,-3]];w.userData.len=10;w.userData.th=6}
  else if(id==='watergun'){add(w,caps(2.4,9),'#ff9a3a',0,0,0,.9,{r:[0,0,.25]});ball(w,'#4aa8f0',1,12,0,6.4,7,5,1);add(w,new T.CylinderGeometry(2.2,2.6,18,12),'#ffd24a',0,24,0,1);ball(w,'#bfe8ff',0,14,4,3.6,4.4,2.6,.3);add(w,new T.CylinderGeometry(1.4,1.4,4,8),'#ff6a8a',0,34,0,.5);w.userData.len=36;w.userData.th=7}
  else if(id==='fishcannon'){add(w,caps(2.2,10),'#6b3f25',0,0,0,.9,{r:[0,0,.25]});let g=grp(w,0,22,0);ball(g,'#7ac8ff',0,0,0,6,14,6,1);add(g,new T.ConeGeometry(6,9,3),'#4a98e0',0,-16,0,.9,{r:[PI,0,0],s:[1,1,.4]});ball(g,'#2a1a28',3,8,4.4,1.2,1.2,1,0);add(g,tor(3.4,1.2,12),'#ffd24a',0,14,0,.4,{r:[PI/2,0,0]});w.userData.len=38;w.userData.th=7}
  else if(id==='pawglove'){ball(w,'#ffb0c8',0,5,0,9.4,8.8,9.8,1);for(const [x,z] of [[-4,6],[0,8],[4,6]])ball(w,'#ff7aa8',x,10,z,2.4,2.4,1.6,.3);ball(w,'#ff7aa8',0,4,8.6,4,3.4,1.6,.3);add(w,new T.CylinderGeometry(6.6,6.6,5,16),'#ffffff',0,-3,0,.8);w.userData.len=12}
  else if(id==='cloudglove'){for(const [x,y,z,r] of [[0,5,0,8.6],[-5,8,2,5],[5,8,2,5],[0,11,3,5]])ball(w,'#ffffff',x,y,z,r,r*.9,r,1);add(w,new T.CylinderGeometry(6.4,6.4,5,16),'#bfe4ff',0,-3,0,.8);w.userData.len=12}
  else if(id==='starwand'){add(w,caps(1.6,40),'#b48aff',0,16,0,.9);let g=grp(w,0,48,0),sh=new T.Shape();for(let i=0;i<10;i++){let a=PI/2+i*PI/5,r=i%2?5:12;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}add(g,new T.ExtrudeGeometry(sh,{depth:3,bevelEnabled:true,bevelSize:1.2,bevelThickness:1.2}),'#ffe27a',0,0,-1.5,1);ball(g,'#ff8ab6',0,0,3,2.4,2.4,1.6,0);w.userData.th=12;w.userData.len=60}
  else if(id==='fishbone'){add(w,caps(1.8,14),'#8a5a3a',0,6,0,.9);add(w,new T.BoxGeometry(14,2.6,3),'#ffd24a',0,14,0,.9);add(w,caps(1.4,36),'#f4f0e8',0,36,0,.9);for(let i=0;i<5;i++)for(const s of [-1,1])add(w,caps(.9,6+i*.6),'#f4f0e8',s*4.6,22+i*6,0,.6,{r:[0,0,s*1.1]});let g=grp(w,0,58,0);ball(g,'#f4f0e8',0,0,0,5,6.4,3,1);ball(g,'#2a1a28',2,1,2.4,1.1,1.1,.8,0);w.userData.th=9;w.userData.len=64}
  else if(id==='yarnmace'){add(w,caps(1.9,36),'#a8743a',0,14,0,.9);let g=grp(w,0,44,0);ball(g,'#7ac8ff',0,0,0,10,10,10,1);for(let i=0;i<3;i++)add(g,tor(10.2,.8,30),'#4a98e0',0,0,0,0,{r:[i*.9,i*.6,0]});w.userData.th=11;w.userData.len=56}
  else if(id==='icecream'){add(w,new T.ConeGeometry(6,26,14),'#e8b06a',0,24,0,1,{r:[PI,0,0]});let g=grp(w,0,40,0);ball(g,'#ffc0d8',0,0,0,7.4,6,7.4,1);ball(g,'#fff4d8',0,7,0,6.4,5.4,6.4,1);ball(g,'#c8384a',0,13,0,2.4,2.4,2.4,.4);w.userData.th=8;w.userData.len=54}
  else if(id==='bamboo'){for(let i=0;i<4;i++){add(w,new T.CylinderGeometry(2.6,2.6,13,10),'#8ad06a',0,8+i*14,0,.9);add(w,new T.CylinderGeometry(3.1,3.1,1.6,10),'#5aa04a',0,14.5+i*14,0,.6)}add(w,new T.ConeGeometry(4,9,4),'#5aa04a',4,40,0,.6,{s:[1,1,.3],r:[0,0,-.7]});w.userData.th=5;w.userData.len=60}
  else if(id==='carrot'){add(w,new T.ConeGeometry(6.4,42,12),'#ff8a2a',0,24,0,1,{r:[PI,0,0]});for(let i=0;i<4;i++)add(w,new T.BoxGeometry(12.4-i*2,.8,.8),'#c8601a',0,14+i*8,0,0);let g=grp(w,0,47,0);for(const r of [-.4,0,.4])add(g,new T.ConeGeometry(2.4,14,6),'#5ab04a',Math.sin(r)*6,6,0,.8,{r:[0,0,r]});w.userData.th=7;w.userData.len=58}
  else if(id==='umbrella'){add(w,caps(1.4,44),'#5a3a2a',0,20,0,.9);add(w,tor(3.4,1.2,10),'#5a3a2a',-3.4,-2,0,.6,{r:[0,0,0],arc:PI});let g=grp(w,0,40,0);add(g,new T.ConeGeometry(7,26,8),'#ff8ab6',0,0,0,1);for(let i=0;i<8;i++)add(g,new T.BoxGeometry(.6,24,.6),'#ffffff',Math.sin(i*PI/4)*3,0,Math.cos(i*PI/4)*3,0,{r:[Math.cos(i*PI/4)*.25,0,-Math.sin(i*PI/4)*.25]});ball(g,'#ffd24a',0,14,0,2,2,2,.4);w.userData.th=8;w.userData.len=56}
  else if(id==='bellstaff'){add(w,caps(1.7,42),'#c8384a',0,18,0,.9);let g=grp(w,0,50,0);add(g,tor(8,1.6,26),'#ffd24a',0,0,0,1);ball(g,'#ffd24a',0,-1,0,5.6,5.6,5.6,1);add(g,new T.BoxGeometry(8,1,1),'#8a5a10',0,-2,5.4,0);ball(g,'#8a5a10',0,-4,4.6,1.2,1.2,1,0);add(g,new T.ConeGeometry(4,8,4),'#ff8ab6',0,10,0,.8);w.userData.th=9;w.userData.len=62}
  else if(id==='teaser'){add(w,caps(1.4,40),'#e8c890',0,16,0,.9);add(w,new T.CylinderGeometry(.35,.35,16,4),'#5a3a2a',4,42,0,0,{r:[0,0,-.5]});let g=grp(w,0,50,0);g.position.x=8;for(let i=0;i<5;i++)add(g,new T.ConeGeometry(2.2,14,5),['#ff8ab6','#7ac8ff','#ffd24a','#b48aff','#8ae0a8'][i],0,0,0,.7,{r:[0,0,(i-2)*.35],s:[1,1,.35]});ball(g,'#ffffff',0,-5,0,2.4,2.4,2.4,.6);w.userData.th=9;w.userData.len=60}
  else if(id==='baguette'){add(w,caps(4.6,46),'#e0a050',0,28,0,1,{s:[1,1,.85]});for(let i=0;i<4;i++)add(w,new T.BoxGeometry(6,1,1.2),'#f8d8a0',0,12+i*11,4,0,{r:[0,0,.6]});w.userData.th=6;w.userData.len=60}
  else{add(w,caps(1.9,42),'#f2cf6a',0,16,0,.9);let g=grp(w,0,48,0);ball(g,'#ffb0c8',0,0,0,8,7.4,5,1);for(let k=-1;k<=1;k++)ball(g,'#ffb0c8',k*6.6,8-Math.abs(k)*1.6,0,3.2,3.2,2.8,.8);ball(g,'#ff7aa8',0,-1,3.6,4,3.4,2,.3);w.userData.th=8;w.userData.len=58}}

 // ---------- 轉職服裝：2 轉肩飾＋腰帶、3 轉前襟＋後擺、4 轉大肩甲，每條路線有自己的徽章 ----------
 const MOTIF={berserker:'fang',paladin:'cross',dragoon:'dragon',pyro:'flame',cryo:'snow',chrono:'clock',hunter:'leaf',ranger:'wind',engineer:'gear',assassin:'moon',shadow:'diamond',blademaster:'blades',gunner:'anchor',brawler:'fist',cleric:'sun',inquisitor:'sword',shinobi:'shuriken',bladenin:'blades',tamer:'paw',elementer:'orbs',bonemage:'skull',hexer:'diamond'}
 function emb(p,k,c,c2,s=1,x=0,y=0,z=0){let g=grp(p,x,y,z);g.scale.setScalar(s);const bx=(w,h,d,col,X=0,Y=0,Z=0,rz=0)=>add(g,new T.BoxGeometry(w,h,d),col,X,Y,Z,.5,{r:[0,0,rz]})
  if(k==='cross'){bx(2.6,10,1.4,c);bx(7.4,2.6,1.4,c,0,1.6)}
  else if(k==='sword'){bx(1.8,9,1.2,c,0,1);bx(6,1.6,1.4,c2,0,-2.6);ball(g,c2,0,-4.6,0,1.2,1.2,1,.3)}
  else if(k==='fang'){for(let s of [-1,1])add(g,new T.ConeGeometry(1.8,8,6),c,s*2.2,0,0,.5,{r:[0,0,PI+s*.25]})}
  else if(k==='dragon'){ball(g,c,0,0,0,3.2,2.8,1.4,.4);for(let s of [-1,1])add(g,new T.ConeGeometry(1.3,7,6),c2,s*2.6,3.4,0,.4,{r:[0,0,-s*.5]})}
  else if(k==='flame'){ball(g,c,0,-1.4,0,3.2,3.2,1.4,.4);add(g,new T.ConeGeometry(3,7,8),c,0,3,0,.4);add(g,new T.ConeGeometry(1.6,4,8),c2,0,1.4,1,.2)}
  else if(k==='snow'){for(let a=0;a<3;a++)bx(1.4,10,1.2,c,0,0,0,a*PI/3)}
  else if(k==='clock'){add(g,tor(4.2,.9,20),c,0,0,0,.4);bx(.9,3.6,1,c2,0,1.6);bx(.9,2.8,1,c2,1.1,-.4,0,-1.2)}
  else if(k==='leaf'){ball(g,c,0,0,0,2.8,5,1,.4,[0,0,.4]);bx(.6,7,1.2,c2,0,0,.4,.4)}
  else if(k==='wind'){for(let i=0;i<3;i++)add(g,new T.TorusGeometry(3-i*.6,.6,6,18,PI*1.3),c,i*1.4-1.4,i*1.6-1.6,0,.3,{r:[0,0,i*.6]})}
  else if(k==='gear'){add(g,tor(3.4,1.2,18),c,0,0,0,.4);for(let a=0;a<8;a++)bx(1.4,1.8,1.4,c,Math.cos(a*PI/4)*4.8,Math.sin(a*PI/4)*4.8,0,a*PI/4)}
  else if(k==='moon')add(g,new T.TorusGeometry(4,1.4,8,20,PI*1.3),c,0,0,0,.4,{r:[0,0,1.2]})
  else if(k==='diamond')add(g,new T.OctahedronGeometry(4),c,0,0,0,.4,{s:[.75,1.2,.45]})
  else if(k==='blades'){bx(1.2,10,1,c,0,0,0,.6);bx(1.2,10,1,c2,0,0,0,-.6)}
  else if(k==='anchor'){bx(1.4,9,1.2,c);add(g,new T.TorusGeometry(3.6,.9,6,16,PI),c,0,-2.4,0,.4,{r:[0,0,PI]});bx(5,1.2,1.2,c,0,2.6)}
  else if(k==='fist'){ball(g,c,0,-.6,0,3.6,3.2,2,.4);for(let i=0;i<4;i++)ball(g,c,-2.7+i*1.8,2.6,.4,1,1.2,1,.3)}
  else if(k==='sun'){ball(g,c,0,0,0,2.8,2.8,1.2,.4);for(let a=0;a<8;a++)add(g,new T.ConeGeometry(.9,2.8,5),c2,Math.cos(a*PI/4)*4.4,Math.sin(a*PI/4)*4.4,0,.2,{r:[0,0,a*PI/4-PI/2]})}
  else if(k==='shuriken'){for(let a=0;a<4;a++)add(g,new T.ConeGeometry(1.6,5,4),c,Math.cos(a*PI/2)*2.6,Math.sin(a*PI/2)*2.6,0,.4,{r:[0,0,a*PI/2-PI/2],s:[1,1,.4]});ball(g,c2,0,0,.4,1.2,1.2,1,.2)}
  else if(k==='orbs'){['#ff7a4a','#7ad8ff','#8ae86a','#ffe27a'].forEach((q,i)=>ball(g,q,Math.cos(i*PI/2+.78)*2.8,Math.sin(i*PI/2+.78)*2.8,0,1.8,1.8,1.4,.3))}
  else if(k==='skull'){ball(g,'#f4f0e4',0,.6,0,3.4,3.2,1.6,.4);for(let s of [-1,1])ball(g,'#2a1a28',s*1.3,.8,1.3,.9,1.1,.5,0);bx(3,1.6,1.4,'#f4f0e4',0,-2.4)}
  else if(k==='paw')pawG(g,c,0,0,0,.4)
  else starG&&add(g,starG(4),c,0,0,0,.4)
  return g}
 function tierGear(o,R,to,hc,pal,id){const t=o.tier|0;if(t<2||!R.arm||!R.arm.length)return
  const st=id==='warrior'?'metal':id==='mage'?'cloth':'leather',M=pal.m||'#ffe070',C=pal.c,C2=pal.c2,W=pal.w||C2,mot=MOTIF[lineOf(o.job)]||'star'
  // 肩飾（跟著手臂動）
  R.arm.forEach((sh,i)=>{const s=i?1:-1,big=t>=4,g=grp(sh,0,2,0)
   if(st==='metal'){ball(g,t>=3?M:shade(M,-.1),0,0,0,big?12:10.6,big?8.6:7.8,big?12:10.6);add(g,tor(big?11.6:10.2,1.3),C2,0,-1.4,0,.4,{r:[PI/2,0,0]});if(big)for(let k of [-1,0,1])add(g,new T.ConeGeometry(1.8,7,6),M,k*4.4,6.4,0,.6)}
   else if(st==='cloth'){add(g,new T.CylinderGeometry(big?11:9.4,big?12.6:10.6,3,20),C2,0,0,0,.6);for(let k=0;k<(big?5:4);k++){let a=k/(big?4:3)*PI-PI/2;add(g,caps(.8,big?6:4.4),M,Math.sin(a)*9.6,-3.8,Math.cos(a)*9.6,.3)}if(big)ball(g,M,0,2.2,0,3,3,3,.5)}
   else{ball(g,shade(C,-.15),0,0,0,big?10:8.6,big?6.6:5.8,big?10:8.6);add(g,tor(big?9.6:8.2,1.1),M,0,-1.2,0,.3,{r:[PI/2,0,0]});if(t>=3)add(g,taper(tube([[0,2,0],[s*2,8,-2],[s*3,14,-6]],1.6,12),q=>1-.7*q),W,0,0,0,.4)}
   if(big)emb(g,mot,M,C2,.55,0,1,big?10.6:9)})
  // 腰帶垂飾
  let sa=grp(to,9,-1,12);sa.rotation.set(-.1,.5,.15);add(sa,new T.BoxGeometry(4.4,13,1.2),C2,0,-6,0,.6);add(sa,new T.BoxGeometry(4.4,1.4,1.4),M,0,-12.6,0,.3);ball(sa,M,0,.4,.6,2.2,2.2,1.4,.4)
  if(t<3)return
  // 前襟（掛著路線徽章）與後擺
  let tb=grp(to,0,2,15.4);tb.rotation.x=-.12;add(tb,new T.BoxGeometry(13,22,1.4),C2,0,-9,0,.7);for(let s of [-1,1])add(tb,new T.BoxGeometry(1.4,22,1.6),M,s*6.4,-9,.2,0);add(tb,new T.BoxGeometry(13,1.6,1.6),M,0,-19.6,.2,0);emb(tb,mot,M,W,.8,0,-6,1.4)
  for(let s of [-1,1]){let bk=grp(to,s*6.4,2,-13.6);bk.rotation.set(.22,s*-.25,0);add(bk,new T.BoxGeometry(9,20,1.2),C,0,-9,0,.7);add(bk,new T.BoxGeometry(9,1.6,1.4),M,0,-18.6,0,0)}
  if(t<4)return
  // 四轉立領（從正面也看得出來）
  {let cl=grp(to,0,27,-3);cl.rotation.x=-.25;add(cl,lathe([[12,0],[15,4],[21,12],[23,15]]),W,0,0,0,.8,{dbl:1,s:[1,1,.8]});add(cl,tor(22.4,1.3,30),M,0,14.6,0,.3,{r:[PI/2,0,0],s:[1,.8,1]});for(let s of [-1,1])ball(cl,M,s*15,9,-9,2,2,2,.4)}
   if(o.npc)tierCape(to,R,C,C2,M,W,mot)
  // ===== 四轉華麗部件 =====
  const dark=['nightking','voidcat','shadowlord','asura','hades','calamity','legion','cursewitch'].includes(o.job)
  // 頭後背光：金色光輪＋放射尖芒＋路線徽章（取代原本的光環）
  if(!/^hat_/.test(o.cosHat||'')){let bg=grp(hc,0,14,-24);add(bg,tor(30,2,40),M,0,0,0,.5);add(bg,tor(24,1.1,36),W,0,0,-.6,.3);for(let i=0;i<16;i++){let a=i*PI/8,L=i%2?9:15;add(bg,new T.ConeGeometry(i%2?1.6:2.4,L,5),i%2?W:M,Math.cos(a)*(30+L/2),Math.sin(a)*(30+L/2),-.4,.4,{r:[0,0,a-PI/2]})}for(let i=0;i<8;i++){let a=i*PI/4+PI/8;ball(bg,i%2?C2:'#ffffff',Math.cos(a)*30,Math.sin(a)*30,1.2,2.4,2.4,2,.4)}let e=emb(bg,mot,M,W,1.4,0,30,1);e.position.set(0,30+9,1)}
  // 大翅膀：兩層羽翼＋金邊
  for(let s of [-1,1]){let wg=grp(to,s*8,20,-14);wg.visible=!isNewBack(o.cosCape);wg.rotation.set(.12,s*.18,s*.2)
   for(let L=0;L<2;L++){let k=L?.72:1.18,sh=new T.Shape
    if(dark){sh.moveTo(0,0);sh.quadraticCurveTo(20*k,32*k,50*k,30*k);sh.lineTo(42*k,16*k);sh.lineTo(54*k,6*k);sh.lineTo(40*k,-2*k);sh.lineTo(46*k,-16*k);sh.quadraticCurveTo(20*k,-12*k,0,0)}
    else{sh.moveTo(0,0);sh.quadraticCurveTo(16*k,32*k,50*k,32*k);sh.quadraticCurveTo(43*k,22*k,52*k,15*k);sh.quadraticCurveTo(40*k,8*k,48*k,0);sh.quadraticCurveTo(34*k,-3*k,38*k,-12*k);sh.quadraticCurveTo(18*k,-10*k,0,0)}
    let geo=new T.ExtrudeGeometry(sh,{depth:2.2,bevelEnabled:false}),wq=grp(wg,0,0,0);if(s<0)wq.rotation.y=PI;add(wq,geo,L?M:(dark?shade(C,.15):W),0,0,L?(s<0?-2.6:2.6):0,.9)}
   ball(wg,M,s*3,2,3,3.6,3.6,3,.5);ball(wg,C2,s*3,2,5.6,1.8,1.8,1.4,.2)}
  // 金腰帶＋大寶石扣
  add(to,tor(17.2,1.9,32),M,0,1.4,0,.5,{r:[PI/2,0,0],s:[1,.9,1]});{let bq=grp(to,0,1.4,16.2);ball(bq,M,0,0,0,4.6,4.6,2.4,.5);ball(bq,C2,0,0,1.6,2.8,2.8,1.4,.2)}
  // 胸前勳章＋金鏈
  {let md=grp(to,0,17,15.6);add(md,tor(4.6,1.1,20),M,0,0,0,.4);ball(md,C2,0,0,.4,3.2,3.2,1.6,.3);for(let s of [-1,1])add(md,tube([[0,4,0],[s*5,9,-1],[s*9,13,-3]],.7,8),M,0,0,0,0)}
  // 肩甲下垂的金鏈與寶石
  R.arm.forEach((sh,i)=>{for(let k=-1;k<=1;k+=2){let c=grp(sh,k*5,-3,6);for(let j=0;j<4;j++)ball(c,M,0,-j*2.6,0,1.1,1.1,1.1,.2);ball(c,C2,0,-11.4,0,1.8,2.2,1.8,.3)}})
  }
 // ---------- 組裝 ----------
 // o:{kind,job,girl,hair,cloth,eq:{hat,armor,boots,amulet,ring,weapon},rar}
 function build(o){
  const d=o.kind==='human'?{...KIND.human,hair:o.hair||(o.girl?'#e8825a':'#8a5230'),eye:o.eye||(o.girl?['#2f8f5a','#a8ec9a']:KIND.human.eye)}:KIND[o.kind],H=d.human,id=H||d.vil?'novice':(d.out||o.kind)
  const pal={...PAL[o.job]||PAL.novice};if(o.cloth){pal.c=o.cloth;if((H||d.out||o.kind)==='warrior')pal.m=shade(o.cloth,.13)}if(o.scarf)pal.c2=o.scarf
  const E=o.eq||{},trim=E.armor!=null?SC[E.armor][0]:'#f2cf6a',dk=c=>shade(c,-.22)
  const root=new T.Group,yaw=grp(root),spin=grp(yaw,0,40,0),body=grp(spin,0,-40,0),R={root,yaw,spin,body,d,H,id}
  // 腿
  R.leg=[];const bt=E.boots!=null?SC[E.boots][0]:{warrior:'#6d727f',archer:'#7a4c2a',thief:shade(pal.c,-.15),mage:shade(pal.c,-.2),novice:'#8a5632'}[id]
  for(let s of [-1,1]){let l=grp(body,s*8,24,0);R.leg.push(l)
   add(l,caps(6.6,9),{warrior:'#5a4a48',thief:shade(pal.c,.12),archer:'#8a6a42',mage:d.fur,novice:o.girl?'#fff4e4':'#c9a878'}[id],0,-8,0,1)
   add(l,lathe([[7,-19],[7.6,-14],[8.4,-9],[8.9,-8]]),bt,0,0,0,1);ball(l,bt,0,-19,3.6,8,5.2,10.5)
   if(E.boots!=null){add(l,tor(8.6,1.6,20),SC[E.boots][1],0,-8.4,0,.7,{r:[PI/2,0,0]});for(let k of [-1,0,1])ball(l,'#ffb0b8',k*3,-17.2+(k?0:.8),12.6,1.5,1.5,1,.3)}}
  const to=grp(body,0,24,0);R.to=to
  // 尾巴
  if(!H){const tg=grp(to,0,3,-11);R.tail=tg;const tl=d.fluffy?7:4.6,ts=d.ts||1,tx=d.tx||0,tp=isNewBack(o.cosCape)?[[0,0,0],[ts*7,-6,-6],[ts*(20+tx),-11,-10],[ts*(34+tx),-10,-12],[ts*(43+tx),-2,-12],[ts*(49+tx),7,-11]]:[[0,0,0],[ts*6,-6,-8],[ts*(21+tx),-4,-11],[ts*(35+tx),8,-10],[ts*(34+tx),22,-8],[ts*(42+tx),32,-7]]
   add(tg,taper(tube(tp,tl,34),t=>d.fluffy?(.45+1.05*Math.sin(PI*Math.min(1,t*.86+.12))):(1-.18*t)),d.tailC||d.fur,0,0,0,1);let e=tp[5];ball(tg,d.tip,...e,d.fluffy?5.5:4.8,d.fluffy?7:5.6,d.fluffy?5.5:4.8,1,[0,0,-.5*ts])
   const cv=new T.CatmullRomCurve3(tp.map(p=>new T.Vector3(...p)))
   if(isNewBack(o.cosCape)){const path=cv.getPoints(13);R.backTailSegments=path.slice(0,-1).map((a,i)=>{let b=path[i+1],u=b.clone().sub(a),t=(i+.5)/13,rad=tl*(d.fluffy?(.45+1.05*Math.sin(PI*Math.min(1,t*.86+.12))):(1-.18*t))+.65;return {a,u,len:u.lengthSq(),rad:rad*rad}})}
   const band=(t,r,w,c,ol)=>{let q=cv.getPointAt(t),n=cv.getTangentAt(t),m=add(tg,tor(r,w,20),c,q.x,q.y,q.z,ol);m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);return q}
   if(id==='warrior')for(let t of [.42,.58,.74,.88])band(t,tl*(1-.18*t)-.3,1.5,d.fur2,0)
   if(E.ring!=null){let q=band(.66,tl*(d.fluffy?1.42:.95),1.9,SC[E.ring][0],.9);charm(tg,E.ring,.7,q.x+ts*2,q.y,q.z+(d.fluffy?12:8))}}
  ball(to,d.fur,0,10,0,15.5,17,13.5);if(!H)ball(to,d.belly,0,9,2.6,11.5,13.5,11.6,0)
  let pc={novice:'#c9a878',archer:'#8a6a42',thief:shade(pal.c,.12),warrior:'#5a4a48'}[id];if(pc)ball(to,pc,0,1.5,0,16.2,9.5,14.2,0)
  // 手
  R.arm=[];R.w=[];const hand=[]
  for(let s of [-1,1]){let sh=grp(to,s*(d.big?14.5:13),20,1);sh.rotation.order='ZXY';R.arm.push(sh);const sl=id==='novice'&&!o.cloth?'#fdf3dc':pal.c
   add(sh,caps(5.2,9),d.fur,0,-8,0,1)
   if(id==='mage')add(sh,lathe([[5,2],[6.4,-4],[9.6,-13],[9.8,-14]]),sl,0,0,0,1),add(sh,tor(9.6,1.1),trim,0,-13.6,0,0,{r:[PI/2,0,0]})
   else add(sh,lathe([[4.6,3.5],[6.6,0],[7.2,-6],[7.1,-7]]),sl,0,0,0,1)
   if(id==='warrior'){ball(sh,pal.m,0,1.5,0,9.6,7.4,9.6);add(sh,tor(9.2,1.1),trim,0,-1,0,0,{r:[PI/2,0,0]});add(sh,lathe([[6,-15],[6.8,-9]]),shade(pal.m,-.12),0,0,0,1)}
   if(id==='archer'||id==='thief')add(sh,lathe([[5.9,-14.5],[6.4,-9]]),id==='archer'?'#7a4c2a':pal.c2,0,0,0,.9)
   ball(sh,d.paw,0,-17,0,6.6,6.2,6.8);hand.push(grp(sh,0,-18,0))}
  // 服裝
  const belt=(r=16.8,c='#7a4c2a')=>add(to,tor(r,2,30),c,0,7,0,.7,{r:[PI/2,0,0]})
  if(id==='novice'){add(to,lathe([[8,27],[14.6,20],[17,10],[18.4,0],[18.6,-1]]),pal.c,0,0,0,1,{s:[1,1,.9]});belt(17,'#8a5a32');add(to,new T.BoxGeometry(6,5,2),trim,0,7,16,.8)
   if(o.girl)add(to,sm([[16.4,6],[19,0],[23.6,-9],[23.8,-10]]),dk(pal.c),0,0,0,1,{s:[1,1,.92]}),add(to,tor(23.6,1.2,30),'#fff4e4',0,-9.4,0,0,{r:[PI/2,0,0],s:[1,.92,1]})
   if(!o.npc&&!isNewBack(o.cosCape)){ball(to,'#a8693a',0,14,-15,11,12,7);add(to,caps(4,13),'#e9d3a4',0,27,-16,1,{r:[0,0,PI/2]})}
   add(to,tor(11,4.2,28),pal.c2,0,26,1,1,{r:[PI/2,0,0]});R.scarf=grp(to,7,25,13);add(R.scarf,new T.BoxGeometry(6.5,14,2.6),pal.c2,0,-7,1.5,1,{r:[-.12,0,.28]})}
  if(id==='warrior'){add(to,lathe([[8,28],[15.4,21],[17.2,12],[16,6]]),pal.m,0,0,0,1,{s:[1.04,1,.95]});add(to,lathe([[16.6,7],[19.4,-3],[19.8,-4]]),pal.c,0,0,0,1);for(let k of [-1,0,1])add(to,new T.BoxGeometry(9.4,11,2),shade(pal.m,-.12),Math.sin(k*.62)*19,1,Math.cos(k*.62)*18.6,1,{r:[-.2,k*.62,0]})
   belt(16.8,'#6b3f25');if(E.armor==null)add(to,starG(4.6),trim,0,17,15.6,.8,{r:[-.2,0,0]});add(to,tor(10.5,3.6,28),pal.c2,0,27,0,1,{r:[PI/2,0,0]})
    if(o.npc)guardCape(to,R,pal.c2)
   let sg=grp(hand[1]);R.shield=sg;let s2=grp(sg,1,3,9);add(s2,new T.CylinderGeometry(15,15,3.4,30),pal.c2,0,0,0,1,{r:[PI/2,0,0]});add(s2,tor(14.6,2,32),trim,0,0,1,.8);if(E.armor!=null)charm(s2,E.armor,1.7,0,0,4);else add(s2,starG(8),trim,0,0,2,.7)}
  if(id==='mage'){add(to,lathe([[8,28],[14,20],[16.6,8],[20.5,-9],[23,-18],[23.2,-19]]),pal.c,0,0,0,1,{s:[1,1,.94]});add(to,tor(23,1.7,32),trim,0,-18,0,.6,{r:[PI/2,0,0],s:[1,.94,1]});add(to,tor(16.6,1.8,28),trim,0,8,0,.6,{r:[PI/2,0,0]});add(to,lathe([[7,29],[13,25],[17.5,16.5],[17.7,16]]),pal.c2,0,0,0,1);if(E.armor==null)ball(to,pal.m,0,21,16,3.4,3.4,2.4,.9)
   for(let [a,h] of [[-.7,-8],[.05,-12],[.75,-7]])add(to,starG(3.2),trim,Math.sin(a)*21.4,h,Math.cos(a)*20.3,0,{r:[-.2,a,0]})}
  if(id==='archer'){add(to,lathe([[8,28],[14.6,20],[16.6,9],[19.4,-2],[19.6,-3]]),pal.c,0,0,0,1,{s:[1,1,.92]});belt();add(to,new T.BoxGeometry(5.6,5,2),trim,0,7,16.6,.8);add(to,tube([[-12,24,9],[-3,17,16],[7,9,17],[14,4,10]],1.5),'#7a4c2a',0,0,0,.6)
   add(to,lathe([[7.4,30],[13.5,26],[18.4,18],[18.6,17]]),pal.c2,0,0,0,1);let q=grp(to,11,20,-15);q.visible=!isNewBack(o.cosCape);q.rotation.z=-.42;add(q,new T.CylinderGeometry(5.4,4.6,27,16),'#8a5a32',0,0,0,1);add(q,tor(5.4,1.2,18),trim,0,13,0,.5,{r:[PI/2,0,0]});for(let [a,b] of [[-2,0],[2,-1.6],[0,2]]){add(q,caps(.7,12),'#d9b98a',a,19,b,.6);add(q,new T.BoxGeometry(4,6,.8),a?'#fff4e0':'#f06a4a',a,26,b,.7)}}
  if(id==='thief'){add(to,lathe([[8,28],[14.4,20],[16.4,9],[18.4,1],[18.6,0]]),pal.c,0,0,0,1,{s:[1,1,.92]});belt(16.8,dk(pal.c2));add(to,tube([[-13,22,8],[-3,16,15.6],[7,10,16.4],[14,6,9]],1.4),dk(pal.c2),0,0,0,.6);add(to,tor(11.5,4.8,28),pal.c2,0,26.5,1,1,{r:[PI/2,0,0]})
   R.scarf=grp(to,-6,27,-9);R.back=1;for(let k of [0,1]){let sc=taper(tube([[0,0,-2],[-10,3-k*5,-10],[-22,-2-k*8,-14],[-34,4-k*13,-16]],3.4,24),t=>.7+.9*t);sc.scale(1,1,.45);add(R.scarf,sc,k?dk(pal.c2):pal.c2,0,0,0,1)}}
  if(E.armor!=null)charm(to,E.armor,.95,id==='novice'?-6:0,id==='mage'?21:17,id==='mage'?18:17)
  // 項圈
  if(E.amulet!=null){add(to,tor(12.6,1.9,28),SC[E.amulet][1],0,29.5,2,.9,{r:[PI/2-.16,0,0]});charm(to,E.amulet,1,0,25,16)}
  // 武器
  const BRL=lineOf(o.job),wk=o.weapon||(BR[BRL]||[])[0]||KW[o.kind]||{novice:'wood',warrior:'sword',mage:'staff',archer:'bow',thief:'claw'}[id]
  if(wk!=='none')for(let i of wk==='claw'||wk==='kunai'||wk==='blades'||wk==='glove'?[0,1]:wk==='bow'?[1]:[0]){let w=grp(hand[i]);w.userData.hand=i;if(o.wskin&&wskinFits(o.wskin,wk)){wskin(w,o.wskin);if(wk==='claw'||wk==='kunai'||wk==='blades'){let k=.62;w.children.forEach(c=>{c.position.multiplyScalar(k);c.scale.multiplyScalar(k)});w.userData.len*=k;if(w.userData.th)w.userData.th*=k}}else weapon(w,wk,E.weapon,o.rar);let tip=new T.Object3D;tip.position.y=w.userData.len;w.add(tip);w.userData.tip=tip;R.w[i]=w}
  R.wk=wk
  if(wk==='bow'){let a=grp(R.w[1]);R.arrow=a;add(a,caps(.9,36),'#d9b98a',0,0,-4,.6,{r:[PI/2,0,0]});add(a,new T.ConeGeometry(2.6,7,8),'#e8f0fa',0,0,18,.7,{r:[PI/2,0,0]})}
  // 頭
  const hd=grp(to,0,27,1),hc=grp(hd,0,20,0);R.hd=hd;const a=d.big?32.5:H?29.5:31,b=26,z=26.5,[hg,ho]=headGeo(a,b,z),tk=H?'h'+d.hair+d.eye[0]:o.kind
  const f0=faceTex(tk,d,0),f1=faceTex(tk,d,1),fm=new T.Mesh(hg,f0);hc.add(fm);hc.add(new T.Mesh(ho,OLM));R.blink=on=>{fm.material=on?f1:f0}
  if(H)hair(hc,d,o,a,b,z)
  else for(let s of [-1,1]){let eg=grp(hc,s*19,19,-1);eg.rotation.set(-.08,0,-s*.36);let ec=s<0?(d.ear||d.fur):(d.ear2||d.ear||d.fur)
   add(eg,sm([[11.5,-6],[11.4,-2],[9.8,5],[7,12],[3.4,17.6],[.01,19]]),ec,0,0,0,1.1,{s:[1,1,.58]});add(eg,sm([[8,-4],[6.9,3],[4.6,9],[2,13],[.01,14]]),id==='thief'&&o.kind!=='ninja'||o.kind==='black'||o.kind==='necro'?'#a878a0':'#f8a8a4',0,0,4.1,0,{s:[1,1,.36]})
   if(d.tuft)add(eg,new T.ConeGeometry(2.6,11,6),d.fur2,0,23,1,1)
   for(let k of [0,1,2])add(hc,tube([[s*21,-9.5-k*2.4,17.5],[s*29,-8.4-k*3.3,17.6],[s*36.5,-7.6-k*4.6,15]],.5,6),'#5a4048',0,0,0,0)
   if(d.fluffy||d.big)for(let k of [0,1])add(hc,new T.ConeGeometry(4.6,12,10),d.fur,s*(a*.93),-9-k*6.5,2,1,{r:[0,0,-s*(1.9+k*.28)]})}
  // 新職業的頭飾與配件（沒戴頭飾時）
  const X=o.extra||(BR[BRL]||[])[1]||XK[o.kind]
  if(X&&E.hat==null&&!H&&!o.cosHat){const c=pal.c,c2=pal.c2
   if(X==='tricorn'){let g=grp(hc,0,22,-2);g.rotation.x=-.12;add(g,new T.CylinderGeometry(28,28,3,3),c,0,0,0,1.2,{r:[0,PI,0]});add(g,sm([[17,0],[16,8],[10,13],[.01,14]]),c,0,1,0,1);add(g,tor(17,1.4,24),c2,0,2,0,.5,{r:[PI/2,0,0]});ball(g,'#fff',0,8,15,3.4,3.4,1.4,.6);add(hc,tor(26,.9,30),'#2a2028',0,6,0,0,{r:[PI/2-.5,.3,0]});ball(hc,'#2a2028',-10,0,24.5,7,6,2,.8)}
   if(X==='mitre'){let g=grp(hc,0,20,-1);add(g,sm([[18,0],[17,12],[10,26],[.01,32]]),'#ffffff',0,0,0,1,{s:[1,1,.7]});add(g,tor(18,2,24),c2,0,1,0,.6,{r:[PI/2,0,0],s:[1,.7,1]});pawG(g,c2,0,15,12.5,.8);add(g,new T.BoxGeometry(2.4,30,1),c2,0,15,12.2,0)}
   if(X==='ninja'){add(hc,tor(27.5,3,32),c,0,4,0,1,{r:[PI/2-.12,0,0],s:[1,.9,1]});let k=grp(hc,-24,6,-16);for(let s of [0,1])add(k,taper(tube([[0,0,0],[-8,-6+s*-6,-6],[-18,-10-s*6,-6]],2.6,10),t=>1-.5*t),c,0,0,0,.9);add(hc,sm([[27,-4],[26,4],[.01,6]]),dkc(c),0,-16,4,1,{r:[PI,0,0],s:[1,.8,.92]})}
   if(X==='tufts'){let sp=grp(R.to,30,40,-6);R.spirit=sp;ball(sp,'#a8fff0',0,0,0,8,7,7,.8);for(let s of [-1,1])add(sp,new T.ConeGeometry(3,6,4),'#a8fff0',s*5,7,0,.6,{r:[0,0,-s*.4]});for(let s of [-1,1])ball(sp,'#1a4a40',s*3,1,6,1.2,1.6,.8,0);add(sp,taper(tube([[0,-4,-5],[6,-12,-8],[2,-20,-6]],2,8),t=>1-.7*t),'#a8fff0',0,0,0,.5)}
   if(X==='hood'){add(hc,sm([[31,-6],[30,8],[21,21],[9,28],[.01,29]]),c,0,3,-6,1,{s:[1,1,.92]});for(let s of [-1,1])add(hc,sm([[10,-5],[8,5],[4,13],[.01,17]]),c,s*19,24,-4,1.1,{r:[-.08,0,-s*.36],s:[1,1,.6]});ball(hc,'#2ac85a',0,21,16,3,3,1.6,.5)}
   if(X==='dragon'){let g=grp(hc,0,18,0);add(g,sm([[27,-2],[26,8],[17,17],[.01,20]]),'#7a8aa8',0,0,0,1);for(let s of [-1,1])add(g,taper(tube([[s*14,10,-4],[s*24,22,-10],[s*28,34,-18]],3.4,10),t=>1-.8*t),'#ffe8b0',0,0,0,.9);add(g,new T.BoxGeometry(5,4,3),c2,0,6,24,.6)}
   if(X==='clock'){let g=grp(hc,0,34,-6);g.rotation.x=-.3;add(g,tor(18,1.6,32),'#a8e8ff',0,0,0,.4,{r:[PI/2,0,0]});for(let k=0;k<12;k++){let q=k*PI/6;ball(g,'#ffe27a',Math.cos(q)*18,0,Math.sin(q)*18,1.4,1.4,1.4,0)}}
   if(X==='goggles'){add(hc,tor(27.2,1.6,32),'#5a3a24',0,10,0,0,{r:[PI/2-.3,0,0]});for(let s of [-1,1]){add(hc,tor(5.6,1.8,16),'#c8a060',s*9,14,23,.6,{r:[-.3,0,0]});ball(hc,'#8ae0ff',s*9,14,23,4.6,4.6,1.4,0)}}
   if(X==='bandana'){add(hc,sm([[28,-2],[27,6],[18,13],[.01,15]]),c2,0,8,-1,1,{s:[1,1,.95]});let k=grp(hc,-6,12,-26);for(let s of [0,1])add(k,taper(tube([[0,0,0],[-6,-8-s*4,-6],[-10,-18-s*6,-4]],2.6,10),t=>1-.5*t),c2,0,0,0,.9)}}
  // 頭上：裝備頭飾優先，否則職業頭飾
  if(o.acc)for(let k of o.acc.split(' ')){
   if(k==='beard'){for(let s of [-1,1]){ball(hc,'#fff',s*9,-13,24,10,5,5,1,[0,0,-s*.35]);ball(hc,'#fff',s*12,7,24.5,7,2.6,3,.8,[0,0,s*.3])}ball(hc,'#fff',0,-24,16,10,13,7,1)}
   if(k==='glasses')for(let s of [-1,1]){add(hc,tor(7.4,1,24),'#6a4426',s*12.6,-2,27,.4);if(s>0)add(hc,caps(.7,6),'#6a4426',0,-1,29,.3,{r:[0,0,PI/2]})}
   if(k==='bow'){let g=grp(hc,15,23,8);g.rotation.z=-.4;for(let s of [-1,1])ball(g,pal.c2,s*7,0,0,7.4,5.4,3.2,1,[0,0,s*.3]);ball(g,trim,0,0,2,3,3,2.6,.8)}
   if(k==='straw'){let g=grp(hc,0,19,-1);g.rotation.x=-.12;add(g,lathe([[14,3],[30,-1],[33,1],[29,2.6],[14,6]]),'#f0cc78',0,0,0,1);add(g,sm([[16,2],[15,10],[10,15],[.01,16]]),'#f0cc78',0,0,0,1);add(g,tor(15.8,2),pal.c2,0,5,0,.5,{r:[PI/2,0,0]})}
   if(k==='band'){add(hc,tor(29.5,2.8,34),pal.c2,0,13,0,.9,{r:[PI/2-.1,0,0],s:[1,.86,1]})}
   if(k==='hood'){add(hc,sm([[30,-4],[29,8],[20,20],[8,27],[.01,28]]),pal.c,0,3,-5,1,{s:[1,1,.92]});for(let s of [-1,1])add(hc,sm([[10,-5],[8,5],[4,13],[.01,17]]),pal.c,s*19,22,-3,1.1,{r:[-.08,0,-s*.36],s:[1,1,.6]})}
   if(k==='apron'){add(to,lathe([[15.4,18],[17.6,9],[20.4,-4],[21,-8]]),'#fff6e6',0,0,1.6,.8,{s:[.72,1,1]});ball(to,pal.c2,0,2,21,3.6,3,1.4,.4);for(let i of [-1,0,1])ball(to,pal.c2,i*3.4,6-Math.abs(i)*1,21,1.3,1.6,1,.2)}
   if(k==='fish'){let g=grp(hand[0],2,2,10);g.rotation.set(0,.4,.5);ball(g,'#6fbfe4',0,0,0,10,5.6,3.6,1);add(g,new T.ConeGeometry(6,8,4),'#6fbfe4',11,0,0,1,{r:[0,0,PI/2],s:[1,1,.5]});ball(g,'#2a1a28',-5.6,1.2,3,1.2,1.2,.8,0)}
   if(k==='can'){let g=grp(hand[0],0,0,9);add(g,new T.CylinderGeometry(7,7,8,22),'#ff8fa3',0,0,0,1);add(g,tor(6.8,1,22),'#f2f4f8',0,4,0,.5,{r:[PI/2,0,0]})}
   if(k==='potion'){let g=grp(hand[0],0,2,8);ball(g,'#a58bf0',0,0,0,6.6);add(g,caps(2.2,4),'#e8dcff',0,7,0,.8);ball(g,'#8a5a3a',0,11,0,2.6)}
   if(k==='hammer'){let g=grp(hand[0],0,0,3);g.rotation.z=-.3;add(g,caps(1.8,26),'#8a5a32',0,8,0,.9);add(g,new T.BoxGeometry(20,11,11),'#9aa6b8',0,24,0,1.1)}}
  // 三轉：毛領和胸前寶石；四轉：光環和翅膀
  if(o.tier>=3&&!H){add(to,tor(12,4.6,28),pal.w||pal.c2,0,28.5,0,1,{r:[PI/2,0,0]});ball(to,pal.m||'#ffe070',0,18,17.5,3.6,3.6,2.4,.9)}
  if(o.cosHat)R.cosHat=cosHat(hc,o.cosHat,H)
  else if(E.hat!=null)hat(hc,E.hat)
  else if(id==='novice'){if(!o.npc){let lf=grp(hc,0,27.5,2);lf.rotation.z=-.15;add(lf,caps(.9,5),'#5a9a3a',0,2,0,.7);ball(lf,'#8ed04a',6,7,0,7,2.4,3.6,.9,[0,0,.45]);ball(lf,'#6eb83a',-5,6.4,0,5.6,2.2,3.2,.9,[0,0,-.5])}}
  else if(id==='warrior'){add(hc,tube([[-31,8,6],[-20,12,20],[0,14.5,26.4],[20,12,20],[31,8,6]],2.6),pal.c2,0,0,0,.9);ball(hc,trim,0,14.6,27.4,4.4,4.4,2,.9)}
  else if(id==='mage'){let h=grp(hc,0,20.5,-1);h.rotation.set(-.1,0,-.1);add(h,lathe([[13,3],[26,-1.5],[29.5,.6],[26,1.8],[13,6]]),pal.c,0,0,0,1,{s:[1,1,.86]});add(h,taper(tube([[0,2,0],[0,14,0],[2,27,-1],[9,38,-3],[19,42,-4]],16,30),t=>1-.93*t),pal.c,0,0,0,1);add(h,tor(15.6,2.4,28),trim,0,6,0,.8,{r:[PI/2,0,0]});add(h,starG(5.4),trim,0,15,13.6,.8,{r:[-.32,0,0]});ball(h,trim,20.5,42,-4,3.4)}
  else if(id==='archer'){let h=grp(hc,1,22,0);h.rotation.set(-.1,0,-.14);add(h,sm([[15.4,0],[14.8,7],[10.4,12.6],[.01,14.4]]),pal.c,0,0,0,1,{s:[1,1,1.05]});add(h,lathe([[13.6,1.6],[19.6,-.6],[19.8,1],[14,3.4]]),pal.c2,0,0,0,1,{s:[1,1,1.12]});ball(h,pal.m,15,13,-6,3.4,14,1.6,1,[-.5,0,-.7])}
  else{add(hc,tube([[-31.5,10,5],[-20,14,19],[0,16,25],[20,14,19],[31.5,10,5]],2.9),pal.c2,0,0,0,.9);for(let k of [0,1])add(hc,taper(tube([[27,10,-8],[36,8-k*4,-14],[46,11-k*10,-17]],2.6,12),t=>.7+.6*t),pal.c2,0,0,0,.9)}
  if(!H)tierGear(o,R,to,hc,pal,id)
  if(o.cosCape)cosCape(to,o.cosCape,R)
  // 有披風時：尾巴從披風上的尾巴洞伸出來，整條走在披風外側，不再穿進布料
  if(R.cape&&!R.newBack&&R.tail&&!R.tail.userData.cz){R.tail.userData.cz=1;R.tail.position.z-=9.5;R.tail.position.y+=1
   let cm=null;R.cape.traverse(m=>{if(!cm&&m.isMesh&&m.material&&m.material.color&&m.material!==OLD)cm=m.material});let col=R.capeCol||(cm?'#'+cm.color.getHexString():'#ffffff')
   R.capeTailRing=grp(to,R.tail.position.x+.6,R.tail.position.y-.4,R.tail.position.z+1.2);add(R.capeTailRing,tor(4.8,1.7,18),col,0,0,0,.9,{r:[-.35,0,0]})}
  bake(root);if(R.newBack)prepareBackFit(R);return R}
 function hair(hc,d,o,a,b,z){
  const c2=shade(d.hair,.2),pt=(az,el,k)=>[a*Math.sin(az)*Math.cos(el)*k,b*Math.sin(el)*k,z*Math.cos(az)*Math.cos(el)*k]
  let q=new T.SphereGeometry(1,40,28),Q=q.attributes.position,I=q.index.array,keep=[]
  const cov=i=>{let u=Q.getX(i),v=Q.getY(i);return Q.getZ(i)<.12?v>-.62:v>.36+(Math.abs(u)>.86?-.5:0)}
  for(let i=0;i<I.length;i+=3)if(cov(I[i])&&cov(I[i+1])&&cov(I[i+2]))keep.push(I[i],I[i+1],I[i+2])
  q.setIndex(keep);q.scale(a*1.07,b*1.09,z*1.08);add(hc,q,d.hair,0,.6,-.6,1)
  const lk=(ps,w,c=d.hair)=>add(hc,taper(tube(ps.map(p=>pt(p[0],p[1],p[2]||1.07)),w,18),t=>Math.pow(Math.sin(PI*Math.min(1,.28+t*.72)),.8)+.02),c,0,0,0,.95)
  if(o.girl){for(let [x0,x1,e,w] of [[.1,-.12,.3,5.4],[.1,-.42,.24,5.8],[.1,-.74,.12,5.8],[.1,.22,.28,5.4],[.1,.52,.22,5.8],[.1,.82,.1,5.6]])lk([[x0,1.25],[x1*.6+x0*.4,.8,1.1],[x1,.5,1.1],[x1*1.06,e,1.07]],w,x1===-.42||x1===.52?c2:d.hair)
   for(let s of [-1,1]){lk([[s,.8],[s*1.16,.3,1.1],[s*1.2,-.25,1.08],[s*1.06,-.72,1.06]],5.2)
    if(o.bun)ball(hc,d.hair,s*20,24,-8,9.5);else{add(hc,taper(tube([[s*27,6,-12],[s*38,6,-15],[s*43,-8,-14],[s*41,-24,-11],[s*46,-35,-9]],8.6,24),t=>.42+.75*Math.sin(PI*Math.min(1,t*.92+.1))*(t>.8?1-(t-.8)*3.4:1)),d.hair,0,0,0,1);for(let k of [-1,1])ball(hc,'#e8504a',s*30,8+k*4.4,-10,4.6,3.4,2.8,.9,[0,0,k*.5]);ball(hc,'#f2cf6a',s*30,8,-7.6,2.1,2.1,2.1,.7)}}}
  else{for(let [x0,x1,e,w,x2] of [[.35,-.1,.26,5.8,-.26],[.35,-.45,.2,6,-.64],[.35,-.8,.08,5.8,-.98],[.35,.28,.3,5.4,.14],[.35,.62,.2,5.8,.56],[.35,.92,.04,5.4,.96]])lk([[x0,1.25],[x1*.6+x0*.4,.85,1.12],[x1,.5,1.12],[x2,e,1.1]],w,x1===-.45||x1===.62?c2:d.hair)
   for(let s of [-1,1])for(let [u,e] of [[1.25,-.3],[1.7,-.42],[2.2,-.5]])lk([[s*(u-.1),.75],[s*u,.3,1.1],[s*(u+.04),-.1,1.14],[s*(u+.12),e,1.2]],5.6)
   for(let [az,tz] of [[-.9,-1.5],[.9,1.5],[-2.3,-2.5],[2.3,2.5],[PI,PI]])lk([[az,1.2,1.02],[tz,.95,1.16],[tz,.78,1.32],[tz,.72,1.46]],6)
   if(o.beard)ball(hc,shade(d.hair,.1),0,-17,16,15,12,9)}
  for(let s of [-1,1])ball(hc,d.fur,s*(a*.99),-5,1,4,6,4,1)}

 // ---------- 裝備圖示（3D 模型拍照，結果快取） ----------
 let icr=null;const icC={}
 function icon(slot,set,wk){
  let k=slot+set+(slot==='weapon'?wk:'');if(icC[k])return icC[k]
  if(!T)return ''
  if(!icr){icr=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});icr.setSize(128,128,false)}
  const sc=new T.Scene;light(sc);const g=grp(sc),[a,b]=SC[set];let f=40
  if(slot==='weapon'){let w=grp(g);weapon(w,wk,set);w.position.y={wood:-20,sword:-25,staff:-20,bow:0,claw:-14}[wk];g.rotation.z=wk==='bow'?-.5:-.7;if(wk==='bow')w.rotation.y=1.3;f=wk==='claw'?46:wk==='wood'?62:wk==='bow'?70:86}
  else if(slot==='hat'){hat(g,set);g.position.y=-29;g.rotation.y=.35;f=56}
  else if(slot==='armor'){add(g,lathe([[9,17],[15,11],[17.6,0],[19.4,-13],[19.6,-14]]),a,0,0,0,1.2);for(let s of [-1,1])ball(g,a,s*17,9,0,7,8.5,7,1.2);add(g,tor(9.4,2.6),b,0,16,0,1,{r:[PI/2,0,0]});add(g,tor(19.4,1.8),b,0,-13.4,0,.9,{r:[PI/2,0,0]});charm(g,set,1.5,0,0,19);g.rotation.set(.12,.35,0);f=54}
  else if(slot==='boots'){for(let s of [-1,1]){let q=grp(g,s*10,2,s*2);add(q,lathe([[7,-11],[7.8,-2],[9,6]]),a,0,0,0,1);ball(q,a,0,-10,4,8.4,6,11);add(q,tor(9,2.2),b,0,6,0,.9,{r:[PI/2,0,0]});for(let k of [-1,0,1])ball(q,'#ffb0b8',k*3.4,-8,14,1.8,1.8,1.2,.4)}g.rotation.set(.35,.45,0);f=46}
  else if(slot==='ring'){add(g,tor(13,3.4,34),a,0,-3,0,1.2);add(g,tor(13,1.2,34),b,0,-3,3,0);charm(g,set,1.6,0,12,2);g.rotation.y=.4;f=50}
  else{add(g,tor(15,2.8,34),b,0,4,0,1.2,{r:[PI/2-.55,0,0]});charm(g,set,2,0,-7,12);g.rotation.y=.25;f=48}
  bake(g);let cam=new T.OrthographicCamera(-f/2,f/2,f/2,-f/2,1,600);cam.position.set(0,0,300);icr.render(sc,cam)
  icC[k]=icr.domElement.toDataURL();dispose(sc);return icC[k]}
 function light(sc){sc.add(new T.HemisphereLight(0xfffaf2,0xc8b8d8,1.75));let k=new T.DirectionalLight(0xfff4e4,2.1);k.position.set(-.55,1,1.15);sc.add(k)}
 return {wskinFits,WSK_GRP,isNewBack,fitBack,init,build,icon,light,dispose,bake,grp,add,ball,caps,lathe,sm,tor,tube,taper,starG,charm,WK,SC,get T(){return T}}
})()
