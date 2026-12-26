// 新技能（編號 14 以後）與新輔助毛球（10 以後）
// 每招用「型態＋參數」描述，同一套引擎處理：環形衝擊、投射物、從天而降、環繞、突進、連鎖、召喚、地面區域、光束。
// 在 game.js 之前載入；執行時才用到 game.js 的變數。
const EL={fire:'#ff7a2a',ice:'#7ad8ff',poison:'#9ae04a',shock:'#ffe04a',holy:'#ffe9a0',dark:'#a878ff'}
// [名稱, 說明, 顏色, 威力, 間隔, 型態參數]；tier 決定威力倍率
const SK2=[
 // 14 初心者
 ['喵喵吼','對身邊的敵人大叫一聲，把牠們震開','#ffd27a',42,.5,{t:'nova',r:150,g:'paw',kb:1,tier:0}],
 // 15–16 劍士
 ['貓掌震地','重重拍一下地面，震傷周圍敵人','#ffb03a',62,.6,{t:'nova',r:210,g:'paw',tier:1}],
 ['飛撲突擊','向前飛撲，撞開路上的敵人','#ff9a5a',58,.55,{t:'dash',dist:300,g:'claw',tier:1}],
 // 17–18 法師
 ['毛球連射','連續丟出三顆小毛球','#ff8fa3',26,.3,{t:'proj',n:3,seq:1,sp:.04,g:'yarn',spin:1,tier:1}],
 ['寒冰魚陣','在前方放出冰涼魚群，凍住走進去的敵人','#9fe8ff',22,.75,{t:'field',r:120,dur:3,fwd:240,el:'ice',g:'fish',tier:1}],
 // 19–20 弓箭手
 ['三連小魚箭','一次射出三支小魚箭','#f5c088',30,.35,{t:'proj',n:3,sp:.12,v:1050,g:'fish',tier:1}],
 ['回旋貓爪鏢','丟出會飛回來的貓爪鏢，來回都會打到','#ffd27a',34,.55,{t:'proj',n:1,ret:1,pierce:99,life:1.2,v:900,g:'claw',spin:1,sz:1.4,tier:1}],
 // 21–22 盜賊
 ['毛線陷阱','在腳下放一團毛線陷阱，持續毒傷','#b7ff6a',18,.7,{t:'field',r:110,dur:4,self:1,el:'poison',g:'yarn',tier:1}],
 ['偷襲貓拳','閃到前方，對路上的敵人重擊兩下','#c8a4ff',44,.45,{t:'dash',dist:210,hits:2,el:'dark',g:'paw',tier:1}],
 // 23–30 二轉
 ['狂暴咆哮','怒吼噴出火焰衝擊波，燒傷周圍敵人','#ff6a3a',80,.7,{t:'nova',r:260,el:'fire',g:'flame',tier:2}],
 ['守護肉球盾','四面肉球盾繞著身體轉，打到敵人時會回血','#ffe9a0',36,.8,{t:'orbit',n:4,dur:6,rad:120,el:'holy',g:'paw',tier:2}],
 ['火焰毛線圈','在前方燒出一圈火焰，持續燒傷','#ff8a3a',34,.75,{t:'field',r:150,dur:3.5,fwd:260,el:'fire',g:'flame',tier:2}],
 ['暴風雪小魚','天上掉下冰凍小魚，凍住敵人','#9fe8ff',40,.8,{t:'rain',n:12,spread:280,r:60,el:'ice',g:'snow',tier:2}],
 ['招財貓砲台','放一座招財貓砲台，自動朝敵人射小魚','#ffd24a',30,1.2,{t:'summon',n:1,dur:8,rate:.45,pg:'fish',g:'cat',tier:2}],
 ['穿雲小魚箭','射出一道貫穿整個畫面的小魚箭','#bfffd0',70,.6,{t:'beam',len:1000,h:60,g:'fish',tier:2}],
 ['千刃月牙','扇形射出五道月牙，可以穿過兩隻','#ff7a9a',38,.45,{t:'proj',n:5,sp:.14,pierce:2,g:'moon',tier:2}],
 ['影分身貓','叫出兩隻影子貓，朝敵人丟貓爪','#b28aff',30,1.1,{t:'summon',n:2,dur:6,rate:.5,pg:'claw',el:'dark',g:'cat',dark:1,tier:2}],
 // 31–46 三轉
 ['獅吼斬','揮出獅子形的烈焰斬擊，貫穿一整排敵人','#ff6a2a',140,.7,{t:'beam',len:620,h:90,el:'fire',g:'claw',tier:3}],
 ['血爪旋風','六道燃燒的貓爪繞身旋轉','#ff4a4a',60,.9,{t:'orbit',n:6,dur:6,rad:130,el:'fire',g:'claw',tier:3}],
 ['聖光肉球雨','招財貓掌從天而降，砸出聖光','#ffe27a',95,.8,{t:'rain',n:10,spread:300,r:90,el:'holy',g:'paw',big:1,tier:3}],
 ['天使貓鈴','鈴聲連響三次，聖光一圈比一圈大','#fff2a8',70,.95,{t:'nova',r:300,w:3,el:'holy',g:'bell',tier:3}],
 ['熔岩罐頭砲','射出一顆熔岩罐頭，炸開一大片','#ff5a2a',160,.75,{t:'proj',n:1,boom:200,v:760,el:'fire',g:'can',spin:1,sz:1.8,tier:3}],
 ['炎龍毛線','放出四條會追蹤的火焰毛線','#ff8a3a',70,.6,{t:'proj',n:4,sp:.3,home:1,el:'fire',g:'flame',tier:3}],
 ['極光冰柱','天上落下巨大冰晶，凍住敵人','#a8e8ff',110,.85,{t:'rain',n:8,spread:300,r:90,el:'ice',g:'gem',big:1,tier:3}],
 ['雷鳴貓鈴','雷電在八隻敵人之間彈跳','#ffe04a',85,.6,{t:'chain',n:8,el:'shock',g:'bell',tier:3}],
 ['雙子招財砲','同時放兩座招財貓砲台，射爆裂魚骨','#ffc83a',55,1.4,{t:'summon',n:2,dur:10,rate:.5,pg:'bone',boom:90,g:'cat',tier:3}],
 ['爆裂魚骨箭','射出三支魚骨箭，命中就爆炸','#fff0d8',80,.55,{t:'proj',n:3,sp:.1,boom:120,g:'bone',tier:3}],
 ['風暴小魚雨','前方降下一大片小魚乾','#bfffd0',55,.8,{t:'rain',n:24,spread:320,r:55,g:'fish',fast:1,tier:3}],
 ['疾風羽箭','七支羽箭高速射出，可以穿過三隻','#d0fff0',45,.45,{t:'proj',n:7,sp:.09,v:1400,pierce:3,g:'feather',tier:3}],
 ['月蝕連斬','衝過一大段距離，路上的敵人連砍三刀','#c8a4ff',90,.6,{t:'dash',dist:420,hits:3,el:'dark',g:'moon',tier:3}],
 ['毒牙飛鏢雨','向四面八方灑出十二支毒魚骨','#9ae04a',40,.6,{t:'proj',n:12,ring:1,el:'poison',g:'bone',tier:3}],
 ['幻影迴旋','八道月牙繞著身體旋轉','#c8a4ff',50,.9,{t:'orbit',n:8,dur:6,rad:140,el:'dark',g:'moon',tier:3}],
 ['虛影爪痕','在前方留下一片爪痕，快速連續傷害','#a878ff',50,.8,{t:'field',r:180,dur:2.5,tick:.22,fwd:240,el:'dark',g:'claw',tier:3}],
 // 47–54 四轉
 ['萬獸之怒','四連怒吼，火焰衝擊波一圈比一圈大','#ff5a1a',220,1.1,{t:'nova',r:380,w:4,el:'fire',g:'cat',tier:4}],
 ['審判之掌','五個巨大的金色貓掌從天而降','#ffd84a',300,1.2,{t:'rain',n:5,spread:340,r:200,el:'holy',g:'paw',big:2,target:1,tier:4}],
 ['末日罐頭','十二顆熔岩罐頭砸向前方','#ff4a1a',230,1.2,{t:'rain',n:12,spread:360,r:160,el:'fire',g:'can',big:1,tier:4}],
 ['星河冰爆','兩波星河寒氣炸開，凍住周圍所有敵人','#a8e8ff',240,1.1,{t:'nova',r:450,w:2,el:'ice',g:'star',tier:4}],
 ['神射貫星','射出貫穿整個畫面的巨大星光箭','#ffe8a0',380,1,{t:'beam',len:1700,h:130,el:'holy',g:'star',tier:4}],
 ['天穹箭雨','天空降下四十支羽箭','#e0ffff',110,1,{t:'rain',n:40,spread:420,r:60,g:'feather',fast:1,tier:4}],
 ['冥夜千斬','衝過整個畫面，路上的敵人連砍五刀','#ff3a5a',160,1,{t:'dash',dist:620,hits:5,el:'dark',g:'moon',tier:4}],
 ['虛空之門','打開虛空之門，把敵人吸過去持續傷害','#b88aff',120,1.2,{t:'field',r:260,dur:4,tick:.3,fwd:260,pull:1,el:'dark',g:'gem',tier:4}]]
const TIERK=[1,1,1.15,1.45,1.9]
const GEMS2=[
 ['回音喵叫','施放後再自動放一次，第二次傷害 60%','#ff9ad0'],
 ['爆裂毛球','技能命中時小範圍爆炸，傷害 45%','#ff9a3a'],
 ['貓神加護','技能傷害 +35%','#ffd84a'],
 ['多一隻貓','投射物、落下物、環繞物、召喚數量增加','#7ac8f0']]
const skDef=i=>i>=14?SK2[i-14]?.[5]:null

// ---------- 圖形 ----------
function glyph(g,r,c,k=OLC){
 if(g==='paw')pawShape(0,r*.08,r,c,k,Math.max(1.4,r*.07))
 else if(g==='claw')clawShape(0,0,r*.9,c,k,Math.max(1.4,r*.06))
 else if(g==='fish')fishShape(0,0,r,c,k,Math.max(1.4,r*.07))
 else if(g==='yarn')yarnBall(0,0,r*.85,c)
 else if(g==='flame')flameShape(0,0,r,c,k,Math.max(1.4,r*.06))
 else if(g==='bolt')boltShape(0,0,r,c,k,Math.max(1.4,r*.06))
 else if(g==='can')canShape(0,0,r*.9,c)
 else if(g==='bone')boneShape(0,0,r*.9,'#fff8ea',k)
 else if(g==='star')star(0,0,r,c)
 else if(g==='snow'){for(let a=0;a<3;a++){ctx.save();ctx.rotate(a*pi/3);ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(r,0);for(let s of [-1,1])for(let q of [.5,-.5]){ctx.moveTo(q*r,0);ctx.lineTo(q*r+s*r*.22*Math.sign(q),s*r*.25)}fill(null,k,r*.2);fill(null,c,r*.11);ctx.restore()}}
 else if(g==='moon'){ctx.beginPath();ctx.arc(0,0,r,.6,pi*2-.6);ctx.arc(r*.42,0,r*.78,pi*2-.75,.75,true);ctx.closePath();fill(c,k,Math.max(1.4,r*.07))}
 else if(g==='bell'){ctx.beginPath();ctx.moveTo(-r*.8,r*.5);ctx.quadraticCurveTo(-r*.7,-r*.9,0,-r*.9);ctx.quadraticCurveTo(r*.7,-r*.9,r*.8,r*.5);ctx.closePath();fill(c,k,Math.max(1.4,r*.07));box(-r*.9,r*.42,r*1.8,r*.22,r*.1,shade(c,.4),k,Math.max(1.2,r*.05));oval(0,r*.75,r*.18,r*.18,k)}
 else if(g==='feather'){ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(0,-r*.6,r,0);ctx.quadraticCurveTo(0,r*.6,-r,0);fill(c,k,Math.max(1.4,r*.06));ctx.beginPath();ctx.moveTo(-r*1.1,0);ctx.lineTo(r*.9,0);fill(null,k,Math.max(1.2,r*.06))}
 else if(g==='gem'){ctx.beginPath();[[0,-1],[.7,-.3],[.45,1],[-.45,1],[-.7,-.3]].forEach(([a,b],i)=>ctx[i?'lineTo':'moveTo'](a*r,b*r));ctx.closePath();fill(c,k,Math.max(1.4,r*.07));ctx.beginPath();ctx.moveTo(-.7*r,-.3*r);ctx.lineTo(.7*r,-.3*r);ctx.moveTo(0,-r);ctx.lineTo(0,r);fill(null,'#ffffffaa',Math.max(1,r*.05))}
 else if(g==='cat'){for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(s*r*.85,-r*.1);ctx.lineTo(s*r*.75,-r*1.05);ctx.lineTo(s*r*.2,-r*.62);ctx.closePath();fill(c,k,Math.max(1.4,r*.07))}oval(0,0,r,r*.8,c,0,k,Math.max(1.4,r*.07));oval(0,r*.25,r*.5,r*.32,'#fffaf0');for(let s of [-1,1]){oval(s*r*.36,-r*.08,r*.12,r*.17,k)}oval(0,r*.14,r*.09,r*.06,'#f0808c')}
 else oval(0,0,r,r,c,0,k,2)
}
// 技能圖示：依型態組合主圖形
function skIcon(i,r){const [,,c,,,d]=SK2[i-14],g=d.g,k=OLC
 if(d.t==='nova'){for(let w of [1,.78])oval(0,0,r*w,r*w,null,0,c,r*.1);ctx.save();ctx.scale(.62,.62);glyph(g,r,c);ctx.restore()}
 else if(d.t==='rain'){for(let [a,b,s] of [[-.55,-.4,.42],[.5,-.55,.42],[0,.28,.62]]){ctx.beginPath();ctx.moveTo(a*r-r*.25,b*r-r*.45);ctx.lineTo(a*r,b*r);fill(null,c,r*.08);ctx.save();ctx.translate(a*r,b*r);ctx.scale(s,s);glyph(g,r,c);ctx.restore()}}
 else if(d.t==='orbit'){ctx.beginPath();ctx.ellipse(0,0,r*.95,r*.5,0,0,pi*2);fill(null,c,r*.08);for(let a=0;a<3;a++){ctx.save();ctx.translate(Math.cos(a*2.1)*r*.8,Math.sin(a*2.1)*r*.42);ctx.scale(.36,.36);glyph(g,r,c);ctx.restore()}oval(0,0,r*.2,r*.2,'#fff',0,k,2)}
 else if(d.t==='dash'){for(let q of [-.4,0,.4]){ctx.beginPath();ctx.moveTo(-r,q*r);ctx.lineTo(-r*.25,q*r);fill(null,c,r*.12)}ctx.save();ctx.translate(r*.3,0);ctx.scale(.62,.62);glyph(g,r,c);ctx.restore()}
 else if(d.t==='summon'){ctx.save();ctx.translate(-r*.2,r*.1);ctx.scale(.7,.7);glyph('cat',r,d.dark?'#4a3a6a':c);ctx.restore();ctx.save();ctx.translate(r*.6,-r*.5);ctx.scale(.38,.38);glyph(d.pg,r,c);ctx.restore()}
 else if(d.t==='field'){oval(0,r*.45,r,r*.36,c+'66',0,c,r*.08);ctx.save();ctx.translate(0,-r*.05);ctx.scale(.62,.62);glyph(g,r,c);ctx.restore()}
 else if(d.t==='beam'){box(-r,-r*.2,r*2,r*.4,r*.2,c,k,Math.max(1.4,r*.06));ctx.save();ctx.translate(r*.55,0);ctx.scale(.5,.5);glyph(g,r,c);ctx.restore()}
 else if(d.t==='chain'){boltShape(-r*.35,0,r*.7,c,k);ctx.save();ctx.translate(r*.45,r*.2);ctx.scale(.5,.5);glyph(g,r,c);ctx.restore()}
 else{let n=Math.min(d.n||1,5);if(d.ring)for(let a=0;a<6;a++){ctx.save();ctx.rotate(a*pi/3);ctx.translate(r*.62,0);ctx.scale(.3,.3);glyph(g,r,c);ctx.restore()}
  else for(let j=0;j<n;j++){let q=n>1?(j/(n-1)-.5):0;ctx.save();ctx.rotate(q*.9);ctx.translate(0,0);ctx.scale(n>1?.55:.85,n>1?.55:.85);ctx.translate(r*.25,0);glyph(g,r,c);ctx.restore()}}
}
function gmIcon(i,r){const c=GEMS2[i-10][2],k=OLC
 if(i===10){ctx.save();ctx.scale(.6,.6);glyph('cat',r,c);ctx.restore();for(let w of [1,1.5]){ctx.beginPath();ctx.arc(r*.3,0,r*.5*w,-.7,.7);fill(null,c,r*.1)}}
 else if(i===11){yarnBall(-r*.1,r*.1,r*.55,c);for(let a=0;a<6;a++){ctx.save();ctx.rotate(a*pi/3);ctx.beginPath();ctx.moveTo(r*.65,0);ctx.lineTo(r*.95,0);fill(null,k,r*.14);fill(null,'#ffe04a',r*.08);ctx.restore()}}
 else if(i===12){star(0,0,r*.95,'#fff2a8');ctx.save();ctx.scale(.5,.5);glyph('cat',r,c);ctx.restore()}
 else{for(let [a,b,s] of [[-.45,.2,.55],[.45,.2,.55],[0,-.35,.62]]){ctx.save();ctx.translate(a*r,b*r);ctx.scale(s,s);glyph('cat',r,c);ctx.restore()}}
}

// ---------- 施放 ----------
let novaQ=[],skRain=[],skOrb=[],pets=[],zones=[],beams=[],echoQ=[],echoMul=1
const more=()=>links.includes(13)?1:0
function cast2(i,q){
 const d=skDef(i),P=q.power,col=q.col,el=d.el,g=links.slice()
 if(d.t==='nova'){for(let w=0;w<(d.w||1)+(uHas('iceHeart')?1:0);w++)novaQ.push({t:clock+w*.2,i,p:P*(w?.75:1),r:d.r*q.aoe*(1+w*.22)*(asp(1)?1.4:1),el,col,g,kb:d.kb,gl:d.g});sfx(el==='fire'?'boom':'vortex')}
 else if(d.t==='proj'){let tg=nearest(x,y-52,new Set,880,dir),a0=tg?Math.atan2(tg.y-tg.mid*tg.r-y+52,tg.x-x):dir>0?0:pi,n=(d.n||1)+more()*(d.ring?4:d.n>1?2:1)
  for(let k=0;k<n;k++){let a=d.ring?k*2*pi/n:a0+(k-(n-1)/2)*(d.sp||.12)
   spells.push({x:x+dir*32,y:y-52,a,p:P,color:col,k:i,g,r:15*(d.sz||1)*Math.sqrt(q.aoe),life:d.life||1.15,seen:new Set,chain:links.includes(3)?3:0,pierce:d.pierce??(links.includes(1)?3:0),split:links.includes(2)||asp(8),v:d.v||820,home:d.home||asp(5),boom:d.boom?d.boom*q.aoe:0,ret:d.ret,ret0:d.life||1.15,el,gl:d.g,spin:d.spin,delay:d.seq?k*.1:0})}
  sfx('vortex')}
 else if(d.t==='rain'){let n=Math.round(((d.n||1)+more()*Math.max(1,Math.round((d.n||1)*.3)))*(uHas('pharaoh')?1.5:1)*(asp(11)?1.3:1)),seen=new Set,tg=d.target||cs(3,4)&&CSETS[3][3].includes(i),near=cs(7,4)&&CSETS[7][3].includes(i)
  for(let k=0;k<n;k++){let m=tg&&nearest(x,y-52,seen,800*q.aoe);if(m&&d.target)seen.add(m);let tx=m?m.x+(d.target?0:(Math.random()*2-1)*50):x+(near?0:dir*300)+(Math.random()*2-1)*(d.spread||260)*q.aoe,ty=m?m.y:y
   skRain.push({sx:tx-dir*(d.fast?120:60),sy:-80,x:tx,y:ty,t0:clock+k*(d.fast?.035:.09),dur:d.fast?.3:.42,p:P,r:d.r*q.aoe,el,col,g,gl:d.g,big:d.big||0,i,done:false})}}
 else if(d.t==='orbit'){let n=((d.n||3)+more()*2)*(uHas('yarnKing')?2:1);for(let k=0;k<n;k++)skOrb.push({until:clock+(d.dur||5),a:k*2*pi/n,p:P,g,col,r:q.aoe,hit:new Map,gl:d.g,el,i,rad:d.rad||110});skOrb=skOrb.slice(-32);sfx('vortex')}
 else if(d.t==='dash'){let x0=x,x1=Math.max(48,Math.min(width-48,x+dir*d.dist*Math.min(1.6,q.aoe)*(asp(13)?1.5:1))),hits=d.hits||1
  for(let h=0;h<hits;h++)novaQ.push({t:clock+h*.09,line:[Math.min(x0,x1)-30,Math.max(x0,x1)+30,y],i,p:P,el,col,g,gl:d.g})
  echoes.push({x:x0,to:x1,y:y-50,t:clock});for(let k=0;k<8;k++)burst(x0+(x1-x0)*k/8,y-50,4,col,160,.5,4,0)
  x=x1;inv=Math.max(inv,.35);shake=Math.max(shake,6);sfx('zap')}
 else if(d.t==='chain'){let n=((d.n||5)+more()*3+(asp(6)?3:0))*(cs(5,6)&&CSETS[5][3].includes(i)?2:1),seen=new Set,fx=x+dir*30,fy=y-55,p=P,cur=nearest(x,y-52,seen,700*q.aoe,dir)||nearest(x,y-52,seen,700*q.aoe)
  if(!cur)bolts.push({a:[fx,fy],b:[fx+dir*420,fy+Math.random()*60-30],t:clock,col})
  while(cur&&n-->0){seen.add(cur);let tx=cur.x,ty=cur.y-cur.mid*cur.r;bolts.push({a:[fx,fy],b:[tx,ty],t:clock,col});hit(cur,{p,k:i,g,color:col,el},1);burst(tx,ty,12,col,380,.35,4,200);if(cs(5,4))p*=1.15;fx=tx;fy=ty;cur=nearest(fx,fy,seen,400*q.aoe)}
  flash('#fff6c0',.1);sfx('zap')}
 else if(d.t==='summon'){let n=(d.n||1)+more()+(uHas('mechCore')?2:0)+(cs(6,4)&&CSETS[6][3].includes(i)?2:0)+(asp(15)?1:0);pets=pets.filter(p=>p.i!==i||p.until>clock+1);for(let k=0;k<n;k++)pets.push({x:x-dir*(50+k*56),y:y-120-k*24,hx:50+k*56,hy:-120-k*24,until:clock+d.dur*(uHas('mechCore')?1.5:1)*(asp(10)?2:1),next:clock+.15+k*.12,rate:d.rate,p:P,i,el,g,col,pg:d.pg,boom:d.boom,dark:d.dark});pets=pets.slice(-10);sfx('ok')}
 else if(d.t==='field'){zones.push({x:d.self?x:Math.max(40,Math.min(width-40,x+dir*(d.fwd||220)*Math.min(1.4,q.aoe))),y,r:d.r*q.aoe,until:clock+d.dur,dur:d.dur,next:clock,tick:d.tick||.4,p:P,el,col,g,gl:d.g,pull:d.pull,i});zones=zones.slice(-8);sfx('vortex')}
 else if(d.t==='beam'){let len=d.len*q.aoe*(asp(9)?1.5:1),h=(d.h||70)*Math.sqrt(q.aoe)*(cs(8,4)&&CSETS[8][3].includes(i)?2:1),x0=x,x1=x+dir*len,yy=y-52
  for(let m of mobs)if(m.h>0&&!m.dead&&m.wait<=clock&&(m.x-Math.min(x0,x1))>=-30&&(m.x-Math.max(x0,x1))<=30&&Math.abs(m.y-m.mid*m.r-yy)<h+30*m.r)hit(m,{p:P,k:i,g,color:col,el},1)
  beams.push({x0,x1,y:yy,h,t:clock,col,gl:d.g});shake=Math.max(shake,8);flash(col,.08);sfx('zap')}
}
// 元素效果
function elHit(m,el,n){
 if(el==='fire')m.dot={dps:n*.35,until:clock+3,next:clock+.5,c:'#ff8a3d'}
 else if(el==='poison')m.dot={dps:n*.5,until:clock+4,next:clock+.5,c:'#b7ff6a'}
 else if(el==='ice')m.ice=clock+(m.boss?.5:1.2)
 else if(el==='shock'){if(Math.random()<.2)chainFrom(m.x,m.y-m.mid*m.r,2,n*.4,'#ffe04a')}
 else if(el==='holy')hp=Math.min(maxHP(),hp+Math.max(1,n*.012))
 else if(el==='dark')hp=Math.min(maxHP(),hp+n*.008)
}
// 每幀
function updSK(dt){
 for(let e of echoQ)if(clock>=e){echoMul=.6;try{fire0()}finally{echoMul=1}}
 echoQ=echoQ.filter(e=>clock<e)
 for(let n of novaQ){if(n.done||clock<n.t)continue;n.done=true
  if(n.line){let [a,b,yy]=n.line,L=mobs.filter(m=>m.h>0&&!m.dead&&m.wait<=clock&&m.x>=a&&m.x<=b&&Math.abs(m.y-yy)<110),dk=csDashMul(L.length,n.i);for(let m of L){hit(m,{p:n.p*dk,k:n.i,g:n.g,color:n.col,el:n.el},1);burst(m.x,m.y-m.mid*m.r,8,n.col,300,.4,4,100)};continue}
  for(let m of mobs)if(m.h>0&&!m.dead&&m.wait<=clock&&Math.hypot(m.x-x,m.y-m.mid*m.r-(y-52))<n.r+30*m.r){hit(m,{p:n.p,k:n.i,g:n.g,color:n.col,el:n.el},1);if(n.kb&&!m.boss){m.x+=Math.sign(m.x-x||1)*60;if(!m.fly)m.x=Math.max(m.lo,Math.min(m.hi,m.x))}}
  rings.push({x,y:y-52,t:clock,r:n.r,c:n.col});burst(x,y-52,26,n.col,n.r*2.2,.55,6,0);if(cs(1,4)&&CSETS[1][3].includes(n.i))zones.push({x,y,r:n.r*.6,until:clock+2.5,dur:2.5,next:clock,tick:.4,p:n.p*.3,el:'fire',col:'#ff6a2a',g:[],gl:'flame',i:n.i});shake=Math.max(shake,6+n.r/60)}
 novaQ=novaQ.filter(n=>!n.done||clock-n.t<.5)
 for(let r of skRain){if(r.done||clock<r.t0+r.dur)continue;r.done=true
  for(let m of mobs)if(m.h>0&&!m.dead&&m.wait<=clock&&Math.hypot(m.x-r.x,m.y-m.mid*m.r-(r.y-30))<r.r+30*m.r)hit(m,{p:r.p,k:r.i,g:r.g,color:r.col,el:r.el},1)
  rings.push({x:r.x,y:r.y-20,t:clock,r:r.r,c:r.col});burst(r.x,r.y-10,r.big?28:8,r.col,r.big?460:220,.5,r.big?6:3,400)
  if(r.big){shake=Math.max(shake,8+r.big*4);sfx(r.big>1?'boom':'hit')}
  if(cs(3,6)&&CSETS[3][3].includes(r.i)&&!r.second)skRain.push({...r,t0:clock+.3,dur:.01,done:false,second:true,p:r.p*.6,sx:r.x,sy:r.y-30})}
 skRain=skRain.filter(r=>clock<r.t0+r.dur+.6)
 skOrb=skOrb.filter(b=>b.until>clock)
 skOrb.forEach((b,k)=>{b.a+=dt*5.5;let R=b.rad*b.r,bx=x+Math.cos(b.a)*R,by=y-52+Math.sin(b.a)*R*.55;b.x=bx;b.y=by
  for(let m of mobs){if(m.h<=0||m.wait>clock||(b.hit.get(m)||0)>clock)continue
   if(Math.hypot(m.x-bx,m.y-m.mid*m.r-by)<42*m.r+24){b.hit.set(m,clock+.35);hit(m,{p:b.p,k:b.i,g:b.g,color:b.col,el:b.el,orb:b},1);burst(bx,by,6,b.col,260,.3,3,100)}}})
 pets=pets.filter(p=>p.until>clock)
 for(let p of pets){p.x+=(x-dir*p.hx-p.x)*Math.min(1,dt*4);p.y+=(y+p.hy+Math.sin(clock*3+p.hx)*8-p.y)*Math.min(1,dt*4)
  if(clock<p.next)continue;let m=nearest(p.x,p.y,new Set,700);if(!m)continue;p.next=clock+p.rate
  let a=Math.atan2(m.y-m.mid*m.r-p.y,m.x-p.x);let six=cs(6,6)&&CSETS[6][3].includes(p.i);spells.push({x:p.x,y:p.y,a,p:p.p*(six?1:1),color:p.col,k:p.i,g:six?links.slice():p.g,r:13,life:1,seen:new Set,chain:six&&links.includes(3)?3:0,pierce:six&&links.includes(1)?3:0,split:six&&links.includes(2),v:900,el:p.el,gl:p.pg,boom:p.boom||0,spin:p.pg==='claw'})}
 for(let z of zones){if(z.until<clock||clock<z.next)continue;z.next=clock+z.tick
  for(let m of mobs)if(m.h>0&&!m.dead&&m.wait<=clock&&Math.abs(m.x-z.x)<z.r+20*m.r&&Math.abs(m.y-z.y)<z.r*.6+50){hit(m,{p:z.p,k:z.i,g:z.g,color:z.col,el:z.el},1);if(z.pull&&!m.boss&&!m.fly){m.x+=Math.sign(z.x-m.x)*Math.min(40,Math.abs(z.x-m.x));m.x=Math.max(m.lo,Math.min(m.hi,m.x))}}}
 zones=zones.filter(z=>z.until>clock-.3)
 beams=beams.filter(b=>clock-b.t<.4)
}
function drawSK(t){
 for(let z of zones){let a=Math.min(1,(z.until-clock)*3,(clock-(z.until-z.dur))*6);if(a<=0)continue;ctx.globalAlpha=a*.55
  oval(z.x,z.y-4,z.r,z.r*.28,z.col+'55',0,z.col,4);ctx.globalAlpha=a
  for(let k=0;k<5;k++){let q=t*1.6+k*1.256,px=z.x+Math.cos(q)*z.r*.7,py=z.y-8+Math.sin(q)*z.r*.18-Math.abs(Math.sin(t*4+k))*24;ctx.save();ctx.translate(px,py);ctx.rotate(z.pull?t*4:Math.sin(t*3+k)*.4);glyph(z.gl,14,z.col);ctx.restore()}
  if(z.pull){ctx.save();ctx.translate(z.x,z.y-60);ctx.rotate(t*2);for(let k=0;k<3;k++){ctx.beginPath();ctx.arc(0,0,30+k*16,k,k+3.6);fill(null,z.col,5)}ctx.restore()}
  ctx.globalAlpha=1}
 for(let b of beams){let a=1-(clock-b.t)/.4;ctx.globalAlpha=a;ctx.save();ctx.globalCompositeOperation='lighter';let x0=Math.min(b.x0,b.x1),w=Math.abs(b.x1-b.x0)
  box(x0,b.y-b.h*a*.5,w,b.h*a,b.h*a*.5,b.col+'aa');box(x0,b.y-b.h*a*.18,w,b.h*a*.36,b.h*.18,'#ffffff');ctx.restore()
  ctx.save();ctx.translate(b.x1,b.y);ctx.scale(Math.sign(b.x1-b.x0)||1,1);glyph(b.gl,30+b.h*.2,b.col);ctx.restore();ctx.globalAlpha=1}
 for(let r of skRain){let u=(clock-r.t0)/r.dur;if(u<0)continue
  if(u<1){let px=r.sx+(r.x-r.sx)*u,py=r.sy+(r.y-30-r.sy)*u*u,s=r.big?(r.big>1?60:34):16;ctx.globalAlpha=.5;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-(r.x-r.sx)*.2,py-(r.y-r.sy)*.25);fill(null,r.col,s*.5);ctx.globalAlpha=1
   ctx.save();ctx.translate(px,py);if(r.gl==='fish'||r.gl==='feather')ctx.rotate(Math.atan2(r.y-r.sy,r.x-r.sx));else ctx.rotate(t*6+r.x);glyph(r.gl,s,r.col);ctx.restore();oval(r.x,r.y,r.r*.5*u,6*u,r.col+'55')}
  else{ctx.globalAlpha=Math.max(0,1-(u-1)*r.dur/.6);glow(r.x,r.y-10,r.r*.8,r.col+'88');ctx.globalAlpha=1}}
 for(let b of skOrb){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.gl==='moon'||b.gl==='claw'?t*14:Math.sin(t*5)*.3);ctx.save();ctx.globalCompositeOperation='lighter';glow(0,0,40,b.col+'aa');ctx.restore();glyph(b.gl,20,b.col);ctx.restore()}
 for(let p of pets){let a=Math.min(1,(p.until-clock)*2);ctx.globalAlpha=a;ctx.save();ctx.translate(p.x,p.y);ctx.save();ctx.globalCompositeOperation='lighter';glow(0,0,46,p.col+'88');ctx.restore()
  ctx.scale(dir,1);glyph('cat',24,p.dark?'#3a2e50':'#fff6e4');if(!p.dark)oval(0,-22,7,7,p.col,0,OLC,2);ctx.restore();ctx.globalAlpha=1}
}
// 投射物外觀（在 effects() 的 translate/rotate/scale 之內）
function skProj(s){
 for(let i=0;i<2;i++){ctx.beginPath();ctx.moveTo(-58+i*20,0);ctx.lineTo(0,10-i*4);ctx.lineTo(0,-10+i*4);ctx.closePath();fill(s.color+(i?'cc':'55'))}
 if(s.spin)ctx.rotate(clock*14);else if(Math.cos(s.a)<0&&(s.gl==='fish'||s.gl==='feather'||s.gl==='bone'))ctx.scale(1,-1)
 glyph(s.gl,22,s.color)}
