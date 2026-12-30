// 2D Q 版角色（楓之谷／RO 風格）：大頭、描邊、大眼睛，全部用畫布即時繪製。
// 主角、NPC、怪物共用同一套描邊與配色規則。
const OL='#2e1c2c'
function rr(x0,y0,w,h,r,c,s=OL,lw=2.4){ctx.beginPath();ctx.roundRect(x0,y0,w,h,r);fill(c,s,lw)}
function ov(x0,y0,w,h,c,a=0,s=OL,lw=2.4){ctx.beginPath();ctx.ellipse(x0,y0,w,h,a,0,pi*2);fill(c,s,lw)}
function shade(c,k){let n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return '#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}

// ================= 骨架角色 =================
// 角度慣例：0 = 朝下，往前（臉的方向）為負，往後為正；手臂舉過頭再往前揮會經過 π。
// 姿勢 P：hx,hy 骨盆位置、tr 軀幹前傾、hr 頭、aF/aB 前後手 [肩, 肘]、lF/lB 前後腳 [髖, 膝]
const LIMB={up:15,fore:14,thigh:22,shin:22,torso:28}
const V=(a,l)=>[-Math.sin(a)*l,Math.cos(a)*l]
function fk(P){
 let J={},h=[P.hx,P.hy];J.hip=h
 let tv=[Math.sin(P.tr)*LIMB.torso,-Math.cos(P.tr)*LIMB.torso];J.neck=[h[0]+tv[0],h[1]+tv[1]]
 J.head=[J.neck[0]+Math.sin(P.tr+P.hr)*25,J.neck[1]-Math.cos(P.tr+P.hr)*25]
 for(let [k,s] of [['F',4],['B',-4]]){
  let sh=[J.neck[0]+Math.cos(P.tr)*s+Math.sin(P.tr)*4,J.neck[1]+Math.sin(P.tr)*s+Math.cos(P.tr)*4],A=P['a'+k]
  let e=V(A[0],LIMB.up),el=[sh[0]+e[0],sh[1]+e[1]],f=V(A[0]+A[1],LIMB.fore),hd=[el[0]+f[0],el[1]+f[1]]
  J['sh'+k]=sh;J['el'+k]=el;J['hand'+k]=hd;J['fa'+k]=A[0]+A[1]
  let L=P['l'+k],hp=[h[0]+s*.8,h[1]],t=V(L[0],LIMB.thigh),kn=[hp[0]+t[0],hp[1]+t[1]],sv=V(L[0]+L[1],LIMB.shin),ft=[kn[0]+sv[0],kn[1]+sv[1]]
  J['hp'+k]=hp;J['kn'+k]=kn;J['ft'+k]=ft;J['sa'+k]=L[0]+L[1]
 }
 return J
}
function seg(a,b,w,c){ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineWidth=w+4.2;ctx.strokeStyle=OL;ctx.stroke();ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
function weaponArt(w,col,big){
 if(w==='sword'){rr(-3.5,-6,7,14,3,'#6b4426');rr(-11,6,22,5,2.5,col);ctx.beginPath();ctx.moveTo(-5,11);ctx.lineTo(5,11);ctx.lineTo(4,58);ctx.lineTo(0,68);ctx.lineTo(-4,58);ctx.closePath();fill('#eef4ff',OL,2.2);ctx.beginPath();ctx.moveTo(0,14);ctx.lineTo(0,58);fill(null,'#b8c8e0',2)}
 else if(w==='staff'){rr(-3,-38,6,96,3,'#8a5a32');ctx.beginPath();ctx.moveTo(0,-38);ctx.quadraticCurveTo(-14,-50,-4,-60);ctx.quadraticCurveTo(10,-52,0,-38);fill(null,'#8a5a32',4);ov(-2,-52,8,8,col,0,OL,2);ov(-4,-54,3,3,'#ffffffcc',0,null)}
 else if(w==='bow'){ctx.save();ctx.rotate(pi/2);ctx.beginPath();ctx.moveTo(-34,-4);ctx.quadraticCurveTo(0,30,34,-4);fill(null,OL,7);ctx.beginPath();ctx.moveTo(-34,-4);ctx.quadraticCurveTo(0,30,34,-4);fill(null,col,4);ctx.beginPath();ctx.moveTo(-34,-4);ctx.lineTo(34,-4);fill(null,'#f3e9cf',1.2);ctx.restore()}
 else if(w==='claw'){rr(-6,-4,12,10,4,col);for(let i of [-4,0,4]){ctx.beginPath();ctx.moveTo(i-2,5);ctx.lineTo(i+2,5);ctx.lineTo(i,26);ctx.closePath();fill('#eef4ff',OL,1.6)}}
 else{rr(-3,-4,6,10,3,'#6b4426');ctx.beginPath();ctx.moveTo(-4,6);ctx.lineTo(4,6);ctx.lineTo(0,34);ctx.closePath();fill('#eef4ff',OL,2)}
}
function hatArt(it){
 let c=['#8a6a4a','#4a7ad0','#d8a830','#e07030','#b07a3a'][it.r],t=Math.min(3,Math.floor(it.ilvl/3))
 if(t<2){ctx.beginPath();ctx.ellipse(0,-10,28,20,0,pi,0);ctx.closePath();fill(c,OL,2.4);rr(-30,-12,60,7,3.5,shade(c,-.25));ov(0,-31,5,5,shade(c,.4))}
 else{ctx.beginPath();ctx.moveTo(-31,-8);ctx.quadraticCurveTo(-26,-38,0,-42);ctx.quadraticCurveTo(26,-38,31,-8);ctx.closePath();fill(c,OL,2.4);rr(-33,-12,66,8,4,shade(c,-.25));ctx.beginPath();ctx.moveTo(12,-36);ctx.quadraticCurveTo(36,-56,26,-20);fill('#fff4d0',OL,2)}
}
// 臉與頭髮（以頭中心為原點）
function headArt(o,blink){
 let hair=o.hair||(o.girl?'#4a3470':'#f0c060'),hl=shade(hair,.35),dk=shade(hair,-.35),skin='#ffe0c8'
 if(o.girl){ctx.beginPath();ctx.moveTo(-22,-6);ctx.quadraticCurveTo(-34,22,-24,46);ctx.quadraticCurveTo(-12,52,-2,40);ctx.quadraticCurveTo(-6,20,-2,4);ctx.closePath();fill(dk,OL,2.2)}
 ov(0,0,25,24,skin);ov(-21,4,5,7,skin,0,OL,2)
 // 眼睛：楓之谷式的大眼，帶虹膜色與兩個高光
 let iris=o.girl?'#8a4ac8':'#3a7ad0'
 for(let ex of [5,17]){
  if(blink){ctx.beginPath();ctx.moveTo(ex-4,4);ctx.quadraticCurveTo(ex,7,ex+4,4);fill(null,'#2a1a30',2.2);continue}
  ov(ex,3,4.4,6.6,'#fff',0,'#2a1a30',1.6);ov(ex+.6,4,3.4,5.2,iris,0,null);ov(ex+.6,5,2,3.2,'#1a0f22',0,null);ov(ex-.8,1,1.5,1.9,'#fff',0,null);ov(ex+1.8,7,.8,.9,'#fff',0,null)
  ctx.beginPath();ctx.moveTo(ex-5,-3.5);ctx.quadraticCurveTo(ex,-5.6,ex+5,-3.8);fill(null,'#2a1a30',2.4)
 }
 ctx.beginPath();ctx.moveTo(1,-8);ctx.lineTo(8,-9.5);ctx.moveTo(14,-9.5);ctx.lineTo(21,-8);fill(null,dk,1.8)
 ov(-1,11,4.5,2.2,'#ff8a9a66',0,null);ov(22,11,3.6,2,'#ff8a9a66',0,null)
 ctx.beginPath();ctx.moveTo(10,14);ctx.quadraticCurveTo(12.5,16.5,15,14);fill(null,'#9a4040',1.6)
 // 頭髮：底層 + 瀏海 + 高光
 ctx.beginPath();ctx.ellipse(-2,-5,28,22,0,pi*.95,pi*2.05);fill(hair,OL,2.4)
 if(o.girl){
  ctx.beginPath();ctx.moveTo(-26,-2);ctx.quadraticCurveTo(-8,-26,26,-8);ctx.lineTo(24,4);ctx.lineTo(17,-6);ctx.lineTo(13,2);ctx.lineTo(8,-7);ctx.lineTo(2,1);ctx.lineTo(-4,-8);ctx.lineTo(-12,4);ctx.lineTo(-18,-4);ctx.lineTo(-25,16);ctx.closePath();fill(hair,OL,2.2)
  ctx.beginPath();ctx.moveTo(-14,-18);ctx.quadraticCurveTo(0,-26,12,-20);fill(null,hl,3)
  ov(-16,-20,7,5,o.trim||'#ffd0e0',.5);ov(-8,-22,7,5,o.trim||'#ffd0e0',-.5);ov(-12,-21,2.6,2.6,shade(o.trim||'#ffd0e0',-.3))
 }else{
  ctx.beginPath();ctx.moveTo(-26,4);ctx.lineTo(-30,-14);ctx.lineTo(-18,-12);ctx.lineTo(-22,-30);ctx.lineTo(-6,-22);ctx.lineTo(0,-36);ctx.lineTo(10,-22);ctx.lineTo(28,-26);ctx.lineTo(22,-12);ctx.lineTo(28,-2);ctx.lineTo(18,-4);ctx.lineTo(14,4);ctx.lineTo(9,-5);ctx.lineTo(3,2);ctx.lineTo(-3,-7);ctx.lineTo(-11,1);ctx.lineTo(-16,-6);ctx.closePath();fill(hair,OL,2.4)
  ctx.beginPath();ctx.moveTo(-10,-22);ctx.lineTo(-2,-27);ctx.moveTo(6,-20);ctx.lineTo(14,-22);fill(null,hl,3)
 }
 if(o.hat)hatArt(o.hat)
}
// 無 WebGL 時的背飾插畫；商城等待 3D 縮圖時也共用，不顯示 Emoji。
const BACK_ART_IDS=['back_feather','back_butterfly','back_crystal','back_explorer','back_hive','back_gear','back_fish','back_potion','back_lantern','back_leaf']
const BACK_ART_CACHE={}
function backArt(id){if(!BACK_ART_IDS.includes(id))return null;if(BACK_ART_CACHE[id])return BACK_ART_CACHE[id]
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,64);g.lineJoin='round';g.lineCap='round';g.lineWidth=3;g.strokeStyle='#59434a'
 const E=(x,y,rx,ry,col,a=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,a,0,Math.PI*2);g.fillStyle=col;g.fill();g.stroke()}
 const P=(pts,col)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill();g.stroke()}
 const L=(pts,col,w=2)=>{g.save();g.lineWidth=w;g.strokeStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.restore()}
 if(id==='back_feather'){for(let s of [-1,1])for(let i=0;i<5;i++)E(s*(19+i*6),-13+i*6,7,18-i*1.5,i<2?'#fff8e9':'#e4edf8',s*(.6+i*.13));E(0,0,8,9,'#e3b35f')}
 else if(id==='back_butterfly'){for(let s of [-1,1]){E(s*25,-12,20,13,'#ad83e0',-s*.6);E(s*18,14,14,12,'#f1b5df',s*.3);E(s*31,-19,7,4,'#dfc7fa');E(s*21,15,4,4,'#fff1b2')}E(0,0,5,21,'#78549f')}
 else if(id==='back_crystal'){for(const [x,y,r,col] of [[-20,8,23,'#aadcfb'],[20,8,23,'#96b3ee'],[0,-9,35,'#78d2ed']]){P([[x,y-r],[x+r*.45,y],[x,y+r*.75],[x-r*.45,y]],col);L([[x,y-r],[x,y+r*.75]],'#e3f9ff')}E(0,24,28,7,'#6e8da7')}
 else if(id==='back_explorer'){E(0,3,27,29,'#b68252');E(0,-11,26,15,'#e4b97c');E(0,15,18,9,'#98603f');for(let s of [-1,1]){L([[s*13,-19],[s*13,7]],'#785035',6);E(s*13,3,4,4,'#f8ce78')}E(0,-29,22,6,'#e9d2a3')}
 else if(id==='back_hive'){for(let s of [-1,1])E(s*25,-10,15,9,'#e2eff8',-s*.25);E(0,1,21,28,'#f6c451');for(let y of [-12,4,17])E(0,y,20-Math.abs(y)*.22,4,'#966235')}
 else if(id==='back_gear'){let pts=[];for(let i=0;i<40;i++){let a=i*Math.PI/20,r=i%4<2?34:28;pts.push([Math.cos(a)*r,Math.sin(a)*r])}P(pts,'#d8b488');E(0,0,22,22,'#7b6358');E(0,0,15,15,'#f6d08c');P([[0,-12],[10,0],[0,12],[-10,0]],'#70cbd2')}
 else if(id==='back_fish'){P([[13,0],[40,-19],[35,0],[40,19]],'#5ca9ca');E(-8,0,27,19,'#8dcde8');E(-17,5,11,6,'#f1f4df');E(-23,-4,3,3,'#4b5363');E(-14,2,4,3,'#f7abc1');E(0,-9,6,8,'#ffd69e',-.6)}
 else if(id==='back_potion'){P([[-29,-17],[29,-17],[29,23],[-29,23]],'#835b47');for(let i=-1;i<=1;i++){E(i*16,1,7,13,['#fa9ac7','#9cdacb','#9bb5ed'][i+1]);P([[i*16-4,-17],[i*16+4,-17],[i*16+4,-10],[i*16-4,-10]],'#e9cc9f')}P([[-28,11],[28,11],[28,18],[-28,18]],'#f1d29e')}
 else if(id==='back_lantern'){E(0,-31,8,8,'#c99b62');P([[-17,-24],[17,-24],[20,20],[-20,20]],'#ffe09a');P([[-21,-17],[-13,-28],[13,-28],[21,-17]],'#ad8662');P([[-23,20],[23,20],[21,27],[-21,27]],'#a87851');for(let x of [-14,0,14])L([[x,-17],[x,20]],'#896343',3)}
 else{E(0,15,23,17,'#8cba70');for(let s of [-1,1]){E(s*20,-10,12,25,'#66b889',s*.6);L([[s*8,14],[s*24,-9],[s*31,-28]],'#d2e7a1')}E(0,-11,9,26,'#c1da82');L([[0,16],[0,-33]],'#eaf0bd');for(let s of [-1,1])E(s*10,23,6,6,'#e6b5a0')}
 return BACK_ART_CACHE[id]=c
}

// 畫一個完整角色（原點在腳底，面向右）
function drawChibi(o){
 let P=o.P,J=fk(P),L=o.look,skin='#ffe0c8',top=L.top,topD=shade(top,-.28),pants=L.pants,boot=shade(L.pants,-.45),glove=shade(L.trim,-.15)
 ctx.save();ctx.lineJoin='round'
 // 2D 備援畫面也只顯示已穿戴的商城披風；NPC 保留原造型。
 let cc=o.npc?L.cape:({cloudcape:'#f4fbff',starcape:'#2c3a72',sakura:'#ffc8dc',batcape:'#3a2a4a',guardcape:'#c23a34',heritagecape:'#a83a14'})[o.cosCape];
 if(cc){let cp=P.cape??.3
 ctx.save();ctx.translate(J.neck[0]-3,J.neck[1]+4);ctx.rotate(P.tr+cp)
 ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(7,0);ctx.quadraticCurveTo(6,24,-2,36);ctx.quadraticCurveTo(-16,34,-14,6);ctx.closePath();fill(cc,OL,2.2);ctx.restore()}
 if(!o.npc&&o.cosCape){let art=backArt(o.cosCape);if(art){ctx.save();ctx.translate(J.neck[0]-19,J.neck[1]+17);ctx.rotate(P.tr);ctx.drawImage(art,-19,-19,38,38);ctx.restore()}}
 // 後手、後腳
 seg(J.shB,J.elB,8,topD);seg(J.elB,J.handB,7,skin);ov(J.handB[0],J.handB[1],4.6,4.6,glove,0,OL,1.8)
 seg(J.hpB,J.knB,10,shade(pants,-.25));seg(J.knB,J.ftB,9,shade(boot,-.2))
 ctx.save();ctx.translate(...J.ftB);ctx.rotate(J.saB*.5);ov(4,1,9,5,shade(boot,-.25),0,OL,2);ctx.restore()
 // 前腳
 seg(J.hpF,J.knF,10,pants);seg(J.knF,J.ftF,9,boot);rr(J.knF[0]-6,J.knF[1]+6,12,4,2,shade(L.trim,-.2),OL,1.4)
 ctx.save();ctx.translate(...J.ftF);ctx.rotate(J.saF*.5);ov(4,1,9.5,5.5,boot,0,OL,2);ctx.restore()
 // 軀幹（上衣 + 下擺 + 腰帶 + 領口 + 陰影）
 ctx.save();ctx.translate(...J.hip);ctx.rotate(P.tr)
 if(o.robe||o.girl){ctx.beginPath();ctx.moveTo(-11,-6);ctx.lineTo(11,-6);ctx.lineTo(15,12);ctx.quadraticCurveTo(0,16,-15,12);ctx.closePath();fill(o.robe?top:topD,OL,2.2)}
 else{ctx.beginPath();ctx.moveTo(-11,-4);ctx.lineTo(11,-4);ctx.lineTo(13,7);ctx.lineTo(-13,7);ctx.closePath();fill(topD,OL,2)}
 rr(-11,-30,22,28,7,top);rr(3,-29,7,26,4,topD,null)
 rr(-12,-8,24,5,2,shade(L.trim,-.4),OL,1.6);rr(-3,-8.5,6,6,1.5,L.trim,OL,1.2)
 ctx.beginPath();ctx.moveTo(-7,-30);ctx.lineTo(0,-20);ctx.lineTo(7,-30);fill(null,L.trim,3)
 ctx.restore()
 // 頭
 ctx.save();ctx.translate(...J.head);ctx.rotate(P.tr+P.hr);headArt(o,o.blink);ctx.restore()
 // 前手 + 武器
 seg(J.shF,J.elF,8.5,top);seg(J.elF,J.handF,7.5,skin)
 if(L.weapon){ctx.save();ctx.translate(...J.handF);ctx.rotate(J.faF+(P.w||0));weaponArt(L.weapon,o.wcol||L.trim);ctx.restore()}
 ov(J.handF[0],J.handF[1],5,5,glove,0,OL,1.8)
 if(o.cast){ctx.save();ctx.globalCompositeOperation='lighter';glow(J.handF[0],J.handF[1],26,(o.wcol||'#c8a4ff')+'cc');ctx.restore()}
 ctx.restore()
 return J
}
// ---------- 姿勢庫 ----------
const base=()=>({hx:0,hy:-44,tr:.04,hr:0,aF:[-.15,-.35],aB:[.2,-.3],lF:[-.12,.06],lB:[.15,.1],cape:.3,w:0})
function lerpP(a,b,f){let o={};for(let k in a)o[k]=Array.isArray(a[k])?a[k].map((v,i)=>mix(v,b[k][i],f)):mix(a[k],b[k]??a[k],f);return o}
function keys(K,u){ // K: [[t,P],...] 依時間插值
 for(let i=1;i<K.length;i++)if(u<=K[i][0]){let f=(u-K[i-1][0])/(K[i][0]-K[i-1][0]);return lerpP(K[i-1][1],K[i][1],ease(f))}
 return K[K.length-1][1]
}
const P_=(o)=>Object.assign(base(),o)
// 四段近戰 + 空中斬：預備 → 出手 → 收招，全身一起動
const ATK=[
 [[0,P_({})],[.18,P_({tr:-.12,hy:-42,aF:[2.5,-.5],aB:[-.4,-.6],lF:[-.25,.2],lB:[.3,.15],w:-.4})],[.42,P_({tr:.38,hy:-37,aF:[5.55,-.1],aB:[.9,-.4],lF:[-.85,.35],lB:[.7,.25],cape:.9,w:.2})],[1,P_({})]],
 [[0,P_({})],[.16,P_({tr:.3,hy:-38,aF:[5.8,-.4],aB:[.6,-.5],lF:[-.7,.5],lB:[.5,.3],w:.3})],[.42,P_({tr:-.2,hy:-48,aF:[3.2,-.15],aB:[1.2,-.3],lF:[-.4,.1],lB:[.4,.05],cape:.1,w:-.2})],[1,P_({})]],
 [[0,P_({})],[.18,P_({tr:-.08,hy:-41,aF:[.9,-1.9],aB:[-.5,-.8],lF:[-.2,.25],lB:[.35,.2],w:1.6})],[.4,P_({tr:.32,hy:-36,aF:[4.6,-.05],aB:[1.1,-.2],lF:[-.95,.2],lB:[.8,.1],cape:1,w:0})],[1,P_({})]],
 [[0,P_({})],[.24,P_({tr:-.28,hy:-49,hr:-.15,aF:[3.05,-.25],aB:[3.2,-.3],lF:[-.15,.05],lB:[.2,.05],w:-.3})],[.46,P_({tr:.55,hy:-30,hr:.1,aF:[5.95,-.05],aB:[5.7,-.2],lF:[-.95,1.15],lB:[.75,.95],cape:1.2,w:.1})],[1,P_({})]],
 [[0,P_({lF:[-.9,1.5],lB:[.2,.9]})],[.2,P_({tr:-.1,aF:[2.4,-.4],lF:[-1,1.6],lB:[.3,1]})],[.45,P_({tr:.4,aF:[6.4,-.1],aB:[1,-.3],lF:[-.6,1.2],lB:[.6,1.1],cape:1})],[1,P_({lF:[-.9,1.5],lB:[.2,.9]})]]]
const CAST=[[0,P_({})],[.25,P_({tr:-.12,aF:[-.6,-1.9],aB:[-.4,-1.7],lF:[-.3,.15],lB:[.35,.1],hy:-42})],[.5,P_({tr:.22,aF:[4.35,0],aB:[1,-.5],lF:[-.7,.25],lB:[.6,.15],hy:-40,cape:.8})],[1,P_({})]]
function runPose(p,k){
 let s=Math.sin(p),c=Math.cos(p)
 return P_({hy:-42+3*Math.abs(s)*k-2*k,tr:.22*k+.04,hr:-.08*k,aF:[.85*s*k-.1,-.9*k-.2],aB:[-.85*s*k+.1,-1.1*k-.2],
  lF:[-.8*s*k,(.25+1.1*Math.max(0,c))*k],lB:[.8*s*k,(.25+1.1*Math.max(0,-c))*k],cape:.3+.8*k,w:.3*k})
}
function heroPose(t){
 let P,m=motion,u=m?(clock-m.start)/m.len:1
 if(climb){let p=y*.07;P=P_({tr:0,hy:-46,aF:[pi-.25+.45*Math.sin(p),-.4],aB:[pi+.25-.45*Math.sin(p),-.4],lF:[-.7+.5*Math.sin(p),1.2],lB:[-.7-.5*Math.sin(p),1.2],cape:.1})}
 else if(dash>0)P=P_({hy:-32,tr:.5,aF:[-1.1,-2],aB:[-.8,-2],lF:[-1.5,2.3],lB:[-1.2,2.2],cape:1.2})
 else if(plunge)P=P_({tr:.35,aF:[-.15,0],aB:[1.5,-.6],lF:[-1.2,1.7],lB:[-.4,1.5],cape:-.4,w:0})
 else if(jumps){
  let up=vel<0
  P=up?P_({tr:-.05,aF:[-2.3,-.5],aB:[1.3,-.6],lF:[-1.1,1.7],lB:[.25,.9],cape:-.2}):P_({tr:.05,hy:-45,aF:[-2.5,-.3],aB:[2.1,-.3],lF:[-.35,.35],lB:[.4,.6],cape:-.6})
  let k=Math.min(1,Math.abs(vx)/400);P.tr+=.12*k*Math.sign(vx*dir)
 }else{
  let k=Math.min(1,Math.abs(vx)/maxRun())
  P=k>.05?runPose(stride,k):P_({hy:-44+Math.sin(t*2.6)*.8,tr:.04+Math.sin(t*2.6)*.01,aF:[-.15+Math.sin(t*2.6)*.04,-.35],aB:[.2-Math.sin(t*2.6)*.04,-.3]})
  let land=clock-landT
  if(land<.16){let f=1-land/.16,d=Math.min(1,landV/1200)*f;P.hy+=10*d;P.lF[1]+=1.1*d;P.lB[1]+=1.1*d;P.lF[0]-=.5*d;P.lB[0]+=.3*d;P.tr+=.25*d}
 }
 if(m&&u<1&&!plunge){
  let A=m.kind>=5?keys(CAST,u):keys(ATK[Math.min(4,m.kind)],u)
  let w=u<.12?ease(u/.12):u>.75?1-ease((u-.75)/.25):1
  if(jumps&&m.kind<4)w*=.85
  P=lerpP(P,A,w)
  if(jumps){P.lF=[-1,1.5];P.lB=[.25,.9]}
 }
 if(inv>.45&&inv<.65)P=lerpP(P,P_({tr:-.35,hr:-.2,aF:[1,-.4],aB:[1.4,-.3],hy:-42}),.8)
 return P
}
function drawHero(t){
 let P=heroPose(t),it=gear.weapon,wc=it?['#c8c8d8','#6fb2ff','#ffd84a','#ff9a3c','#e0a35a'][it.r]:null
 ctx.save();ctx.translate(x,y)
 if(dash>0){let ph=1-dash/.27;ctx.translate(0,-36);ctx.rotate(dir*2*pi*ease(ph));ctx.translate(0,36)}
 ctx.scale(dir,1)
 if(inv>0&&inv<.65&&Math.floor(t*20)%2)ctx.globalAlpha=.5
 let J=drawChibi({girl:pick===1,cosCape:typeof cash!=='undefined'&&cash.owned.includes(cash.on.cape)?cash.on.cape:null,look:JOBS[job].style,trim:JOBS[job].style.trim,hat:gear.hat,wcol:wc,P,cast:motion&&motion.kind>=5&&(clock-motion.start)/motion.len<.7,blink:t%4.2>4.05})
 ctx.restore()
 // 刀光拖尾：用武器尖端的世界座標
 let m=motion,u=m?(clock-m.start)/m.len:1
 if(m&&m.kind<5&&u>.15&&u<.6){
  let W=JOBS[job].style.weapon,len=W==='sword'?66:W==='staff'?58:W==='bow'?30:30,a=J.faF+(P.w||0)
  let tx=x+dir*(J.handF[0]+(-Math.sin(a))*len),ty=y+J.handF[1]+Math.cos(a)*len
  if(!trail.length||Math.hypot(tx-trail.at(-1).x,ty-trail.at(-1).y)>1)trail.push({x:tx,y:ty,t})
 }
}
function drawNPCBody(n0,X,t){
 let l=n0.look||{},n={...n0,girl:!!l.girl,hair:l.hair,top:l.cloth||'#c87a4a',weapon:'none'}
 ctx.save();ctx.translate(X,688);ctx.scale(x<X?-1:1,1)
 let P=P_({hy:-44+Math.sin(t*2.2+X)*.8,aF:[-.5,-.9],aB:[.25,-.3]})
 drawChibi({npc:true,girl:n.girl??true,hair:n.hair,robe:n.robe!==undefined,trim:'#f6e7c4',look:{top:n.top||n.robe,trim:n.trim||'#f6e7c4',pants:shade(n.top||n.robe,-.3),cape:shade(n.top||n.robe,-.35),weapon:n.weapon||'staff'},wcol:n.wcol||'#9ef0ff',P,blink:(t+X)%4.6>4.45})
 ctx.restore()
}

// ---------- 怪物 ----------
function eyes(ex,ey,sx=20){for(let i of [0,1]){ov(ex+i*sx,ey,4.6,7,'#2a1a30',0,null);ov(ex+i*sx-1.4,ey-2.6,1.7,2.2,'#fff',0,null)}}
function drawMob(m,t){
 let face=x<m.x?-1:1,bob=m.type==='slime'?0:Math.abs(Math.sin(t*3+m.home))*6,sq=1+.04*Math.sin(t*6+m.home)
 if(kinds[m.type].fly)bob=8+Math.sin(t*2.4+m.home)*8
 ctx.save();ctx.translate(m.x,m.y-bob);ctx.scale(face*m.r,m.r)
 if(m.type==='pear'){
  ctx.scale(1/sq,sq);let c=m.boss?'#9a4ad6':'#f58830'
  ov(-24,-8,14,9,'#81402a');ov(24,-8,14,9,'#81402a')
  ov(0,-45,50,44,c);ov(8,-36,38,28,'#ffdd93',0,null)
  ov(-44,-30,10,13,shade(c,.2),.5);ov(46,-34,10,13,shade(c,.2),-.5)
  rr(-3,-104,6,16,3,'#7e4e2a');ov(-16,-98,16,8,'#70ae13',-.6);ov(16,-101,16,8,'#a3d921',.6)
  eyes(0,-48);ov(-6,-36,6,3,'#ff8a7088',0,null);ov(30,-36,6,3,'#ff8a7088',0,null)
  ctx.beginPath();ctx.moveTo(6,-34);ctx.quadraticCurveTo(10,-30,14,-34);fill(null,'#5d3124',2)
 }else if(m.type==='wisp'){
  ov(8,-3,6,6,'#a9b4ff');ov(4,-14,11,10,'#8d9bff');ov(0,-30,20,18,'#6f7dff')
  ov(0,-62,36,38,'#5b6cff');ov(4,-58,26,26,'#bfe9ff',0,null)
  ctx.save();ctx.globalCompositeOperation='lighter';glow(0,-104,26,'#8affffaa');ctx.restore();ov(0,-104,8,14,'#8affff');ov(0,-100,4,7,'#fff',0,null)
  eyes(-8,-62,18);ov(-36,-52,8,5,'#9fdcff',.5);ov(38,-52,8,5,'#9fdcff',-.5)
 }else if(m.type==='slime'){
  let h=Math.max(0,Math.sin(m.hop||0)),st=1+.18*Math.cos((m.hop||0)*2)*(h>0?0:1)
  ctx.translate(0,-h*34);ctx.scale(st>1?st:1/(1+.1*h),st>1?1/st:1+.1*h)
  ov(0,-30,50,32,'#3f8f5a');ov(0,-34,42,24,'#7fd38a',0,null);ov(-18,-48,9,5,'#e8ffe8',0,null)
  rr(-2,-72,4,12,2,'#6a4a2a');ov(10,-74,10,4,'#9be06a',.5);ov(-8,-72,8,4,'#9be06a',-.5)
  eyes(-6,-34,22)
 }else if(m.type!=='golem'){let K=kinds[m.type];ov(0,-K.mid,42,K.mid*.92,K.c);ov(6,-K.mid*.8,28,K.mid*.55,shade(K.c,.45),0,null);eyes(-2,-K.mid)
 }else{
  ov(-26,-14,22,18,'#585f53');ov(26,-14,22,18,'#585f53')
  ov(-66,-72,24,38,'#666f60',.3);ov(0,-70,58,56,'#5e6658');ov(66,-72,24,38,'#666f60',-.3)
  ov(-76,-36,22,18,'#7b8574');ov(76,-36,22,18,'#7b8574')
  ov(-22,-102,30,10,'#4f8a3a',.3,null);ov(20,-92,22,8,'#67a84a',-.4,null)
  ov(0,-128,34,30,'#7b8574');ov(-6,-152,22,8,'#4f8a3a',0,null)
  ctx.save();ctx.globalCompositeOperation='lighter';glow(0,-80,30,'#7dfff0aa');for(let ex of [-2,18])glow(ex,-130,12,'#7dfff0ff');ctx.restore()
  ov(0,-80,10,10,'#7dfff0');for(let ex of [-2,18])ov(ex,-130,5,3.5,'#e8fffc',0,null)
 }
 ctx.restore()
}

// ---------- 角色選擇畫面 ----------
function drawPortrait(t){
 for(let i=0;i<2;i++){
  let X=VW/2+(i?355:-355)
  ctx.save();ctx.globalCompositeOperation='lighter';glow(X,700,240,i===pick?'#ffd86a44':'#7fd4ff22');ctx.restore()
  ov(X,760,200,26,'#1a2540','#d8b46a',2)
  ctx.save();ctx.translate(X,752);ctx.scale(i?-3:3,3)
  drawChibi({girl:i===1,look:JOBS[job].style,trim:JOBS[job].style.trim,hat:gear.hat,P:P_({hy:-44+Math.sin(t*2.4)*.8,aF:[-.4,-.8],aB:[.3,-.3]}),blink:t%4>3.85})
  ctx.restore()
 }
}
