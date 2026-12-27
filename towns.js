// 四座職業主城：程序化視差背景（遠景、中景）、城鎮建築、轉職教官與傳送石
// 地圖編號：3 鋼岩要塞（劍士）、4 星語之森（法師）、5 風語原（弓箭手）、6 霓影巷（盜賊）
const TOWN_OF={warrior:3,mage:4,archer:5,thief:6,pirate:5,priest:3,ninja:6,summoner:4,necro:4}
const far=document.createElement('canvas'),mid=document.createElement('canvas')
far.height=mid.height=900
land.before(far,mid)
for(let c of [far,mid]){c.style.cssText='position:absolute;inset:0;height:100%;pointer-events:none'}

function hash(n){n=Math.sin(n*127.1)*43758.5453;return n-Math.floor(n)}
// 在一張畫布上作畫（暫時把全域 ctx 換成它）
function paintOn(cv,fn){let keep=ctx;ctx=cv.getContext('2d');ctx.clearRect(0,0,cv.width,cv.height);ctx.lineJoin='round';fn();ctx=keep}
function skyGrad(cs){let g=ctx.createLinearGradient(0,0,0,900);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));ctx.fillStyle=g;ctx.fillRect(0,0,far.width,900)}
function ridge(y0,amp,freq,col,seedN,w){ctx.beginPath();ctx.moveTo(0,900);for(let i=0;i<=w;i+=8){let h=y0-amp*(.5+.5*Math.sin(i*freq+seedN))-amp*.4*hash(Math.floor(i/40)+seedN)*.6;ctx.lineTo(i,h)}ctx.lineTo(w,900);ctx.closePath();ctx.fillStyle=col;ctx.fill()}
function win2(x0,y0,w,h,c){box(x0,y0,w,h,3,c,'#00000055',1.5)}

// 建築的貓耳屋頂與肉球招牌
const roofEars=(cx,y,w,h,c,s)=>{for(let k of [-1,1]){const e=(q,f,st,l)=>{ctx.beginPath();ctx.moveTo(cx+k*w*.5,y);ctx.quadraticCurveTo(cx+k*w*.5,y-h*q,cx+k*w*.42,y-h*q);ctx.quadraticCurveTo(cx+k*w*.24,y-h*.62*q,cx+k*w*.12,y);ctx.closePath();fill(f,st,l)};e(1,c,s,3);ctx.save();ctx.translate(cx+k*w*.31,y);ctx.scale(.56,.62);ctx.translate(-cx-k*w*.31,-y);e(1,'#f0a8a8',null,0);ctx.restore()}}
const pawSign=(X,Y,r,c,f='#fff4e0',s='#5a3a2a')=>{oval(X,Y,r,r,c,0,s,3);pawShape(X,Y+r*.08,r*.56,f)}
const TOWNART={
 // ---- 劍士：紅岩峽谷上的石造要塞 ----
 rock:{
  far(w){skyGrad(['#3a1e2a','#a8483a','#f0a060','#ffd89a'])
   ctx.globalAlpha=.9;oval(w*.7,300,90,90,'#fff1c8');ctx.globalAlpha=1
   ridge(520,160,.004,'#7a3a32',1,w);ridge(600,110,.007,'#5a2a2a',4,w)
   for(let i=0;i<w;i+=260){let h=120+hash(i)*160;box(i+40,620-h,60+hash(i+1)*60,h,6,'#4a2226')}},
  mid(w){
   for(let i=0;i<w;i+=420){let bx=i+60,bh=220+hash(i)*80
    roofEars(bx+30,700-bh-24,120,70,'#8a7a6a','#3a2e28');roofEars(bx+242,700-bh-24,110,70,'#8a7a6a','#3a2e28');box(bx,700-bh,300,bh,4,'#8a7a6a','#3a2e28',3)
    for(let r=0;r<bh;r+=34)for(let c=0;c<300;c+=48)box(bx+c+(r/34%2?24:0),700-bh+r,46,32,3,null,'#6a5a4c',1.5)
    for(let c=0;c<300;c+=40)box(bx+c,700-bh-26,26,28,2,'#8a7a6a','#3a2e28',3)
    box(bx+120,700-bh-150,64,150,4,'#7a6a5c','#3a2e28',3);ctx.beginPath();ctx.moveTo(bx+112,700-bh-150);ctx.lineTo(bx+152,700-bh-210);ctx.lineTo(bx+192,700-bh-150);ctx.closePath();fill('#8a2a2a','#3a1a1a',3)
    box(bx+138,700-bh-110,26,40,13,'#1a1012');box(bx+40,700-bh+40,10,90,2,'#4a2a1a');box(bx+50,700-bh+40,46,64,2,'#b8303a','#5a1a1a',2);pawShape(bx+73,700-bh+72,13,'#ffd060')
    box(bx+204,700-bh+40,10,90,2,'#4a2a1a');box(bx+214,700-bh+40,46,64,2,'#b8303a','#5a1a1a',2);pawShape(bx+237,700-bh+72,13,'#ffd060')
    box(bx+110,620,80,80,30,'#2a1a14','#3a2e28',3)}
  }},
 // ---- 法師：極光下的魔法森林與星象塔 ----
 arcane:{
  far(w){skyGrad(['#0a0a2a','#1a1a4a','#2a3a6a','#3a5a7a'])
   for(let i=0;i<220;i++)oval(hash(i)*w,hash(i+9)*520,hash(i+3)*1.6+.4,hash(i+3)*1.6+.4,'#ffffffcc')
   ctx.globalAlpha=.25;for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(0,160+k*40);for(let i=0;i<=w;i+=20)ctx.lineTo(i,160+k*40+Math.sin(i*.004+k)*60);ctx.lineTo(w,0);ctx.lineTo(0,0);ctx.closePath();fill(['#5affc8','#7a8aff','#c87aff'][k])}ctx.globalAlpha=1
   for(let i=0;i<w;i+=150){let h=260+hash(i)*200,bx=i+hash(i+2)*60;box(bx+30,700-h,26,h,8,'#141a3a');oval(bx+43,700-h,80+hash(i)*40,60+hash(i+4)*30,'#1a2450')}},
  mid(w){
   for(let i=0;i<w;i+=520){let bx=i+80
    box(bx,260,120,440,8,'#3a3a6a','#1a1a3a',3);for(let r=300;r<680;r+=60)box(bx+44,r,32,40,16,'#ffd87a','#1a1a3a',2)
    roofEars(bx+60,226,130,92,'#5a4aa0','#1a1a3a');ctx.beginPath();ctx.ellipse(bx+60,262,74,70,0,pi,0);ctx.closePath();fill('#5a4aa0','#1a1a3a',3);oval(bx+60,186,10,10,'#9ef0ff','#fff',2)
    box(bx+210,420,160,280,10,'#4a3a2a','#2a1a14',3);ctx.beginPath();ctx.moveTo(bx+196,424);ctx.lineTo(bx+290,330);ctx.lineTo(bx+384,424);ctx.closePath();fill('#2a6a5a','#123',3);roofEars(bx+290,392,150,74,'#2a6a5a','#112233');pawSign(bx+290,440,20,'#4a3a8a','#ffe08a','#1a1a3a')
    win2(bx+236,470,40,50,'#ffe08a');win2(bx+304,470,40,50,'#ffe08a');box(bx+266,600,48,100,20,'#2a1a14','#123',2)
    for(let k=0;k<4;k++){let cx=bx+120+k*90,cy=200+hash(i+k)*120;ctx.beginPath();ctx.moveTo(cx,cy-26);ctx.lineTo(cx+14,cy);ctx.lineTo(cx,cy+26);ctx.lineTo(cx-14,cy);ctx.closePath();fill('#9ef0ffcc','#e8fbff',2)}}
  }},
 // ---- 弓箭手：大風車與木屋的高原村莊 ----
 valley:{
  far(w){skyGrad(['#5ab4f0','#8fd0ff','#cfeeff','#e8f8ff'])
   for(let i=0;i<w;i+=300){let cx=i+hash(i)*200,cy=120+hash(i+1)*160;for(let k=0;k<5;k++)oval(cx+k*34,cy+Math.sin(k)*10,50,30,'#ffffffee')}
   ridge(560,90,.003,'#8ac88a',2,w);ridge(640,70,.005,'#5aa85a',7,w)},
  mid(w){
   for(let i=0;i<w;i+=460){let bx=i+60
    roofEars(bx+100,452,216,104,'#c8743a','#5a2a14');box(bx,480,200,220,6,'#e8d0a8','#6a4a2a',3);for(let c=0;c<200;c+=40)box(bx+c,480,4,220,0,'#c8a878')
    ctx.beginPath();ctx.moveTo(bx-24,484);ctx.lineTo(bx+100,380);ctx.lineTo(bx+224,484);ctx.closePath();fill('#c8743a','#5a2a14',3)
    for(let k=0;k<6;k++){ctx.beginPath();ctx.moveTo(bx-14+k*40,484-k*0);ctx.lineTo(bx+100,384);fill(null,'#a85a2a',2)}
    win2(bx+30,530,44,44,'#ffe8a0');win2(bx+126,530,44,44,'#ffe8a0');box(bx+80,600,40,100,6,'#6a4a2a','#3a2414',2);pawSign(bx+100,444,20,'#fff0d0','#c8743a')
    box(bx+300,340,40,360,4,'#d8c0a0','#6a4a2a',3);ctx.beginPath();ctx.moveTo(bx+290,344);ctx.lineTo(bx+320,300);ctx.lineTo(bx+350,344);ctx.closePath();fill('#c8743a','#5a2a14',3)
    oval(bx+390,640,30,30,'#fff','#8a2a2a',4);oval(bx+390,640,18,18,'#e83a3a',0,'#fff',4);oval(bx+390,640,6,6,'#ffe03a');box(bx+386,668,8,32,2,'#6a4a2a')}
  }},
 // ---- 盜賊：霓虹夜色的巷弄與屋頂 ----
 street:{
  far(w){skyGrad(['#06061a','#140a2e','#2a1240','#3a1a4a'])
   oval(w*.3,160,60,60,'#ffe8f0',0);oval(w*.3+16,150,56,56,'#140a2e')
   for(let i=0;i<w;i+=70){let h=200+hash(i)*320,bw=60+hash(i+1)*30;box(i,800-h,bw,h,0,'#120c26');for(let r=800-h+16;r<780;r+=26)for(let c=i+8;c<i+bw-10;c+=16)if(hash(r*3+c)>.62)box(c,r,8,12,1,hash(r+c)>.5?'#ffd87a99':'#7af0ff77')}},
  mid(w){
   for(let i=0;i<w;i+=380){let bx=i+30,bh=300+hash(i)*120
    roofEars(bx+120,700-bh-10,230,96,'#2a1e3a','#0a0614');box(bx,700-bh,240,bh,0,'#2a1e3a','#0a0614',3)
    for(let r=700-bh+30;r<640;r+=60)for(let c=bx+24;c<bx+220;c+=60)win2(c,r,36,40,hash(r+c)>.4?'#3a2a50':'#ffd07a')
    box(bx-10,700-bh-12,260,14,2,'#1a1228','#0a0614',2)
    let nc=['#ff4ac8','#4af0ff','#ffe04a'][Math.floor(hash(i)*3)];box(bx+160,700-bh+40,30,120,6,'#140a20',nc,3)
    ctx.save();ctx.shadowColor=nc;ctx.shadowBlur=18;for(let k=0;k<3;k++)box(bx+167,700-bh+52+k*36,16,26,4,null,nc,3);pawShape(bx+90,700-bh-34,20,null,nc,3);ctx.restore()
    for(let k=0;k<5;k++)oval(bx+20+k*50,700-bh+18+Math.sin(k)*6,8,10,'#ff6a4a','#3a0a0a',2)
    box(bx+250,440,6,260,2,'#3a3a4a')}
  }}
}
function drawBackdrop(){
 let M=maps[mapId],A=TOWNART[M.style]
 if(!(M.town||M.art)||!A){far.style.display=mid.style.display='none';return}
 far.width=Math.round(VW+(width-VW)*.2);mid.width=Math.round(VW+(width-VW)*.55)
 paintOn(far,()=>A.far(far.width));paintOn(mid,()=>A.mid(mid.width))
 far.style.display=mid.style.display='block'
 far.style.width=(far.width/VW*100)+'%';mid.style.width=(mid.width/VW*100)+'%'
}
function scrollBackdrop(){
 if(!maps[mapId].town&&!maps[mapId].art)return
 far.style.transform='translateX('+(-viewOffset*.2/far.width*100)+'%)'
 mid.style.transform='translateX('+(-viewOffset*.55/mid.width*100)+'%)'
}

// ---------- 城鎮會動的小東西 ----------
function drawTownProps(t){
 let M=maps[mapId];if(!M.props)return
 for(let p of M.props){
  if(p.k==='torch'){box(p.x-4,p.y-60,8,60,2,'#4a2a1a');ctx.save();ctx.globalCompositeOperation='lighter';glow(p.x,p.y-70,60+Math.sin(t*14+p.x)*8,'#ff8a3a88');ctx.restore();ctx.beginPath();ctx.moveTo(p.x-9,p.y-62);ctx.quadraticCurveTo(p.x-4,p.y-90-Math.sin(t*16+p.x)*6,p.x,p.y-96);ctx.quadraticCurveTo(p.x+6,p.y-84,p.x+9,p.y-62);fill('#ffb03a','#ff6a2a',2)}
  else if(p.k==='mill'){box(p.x-16,p.y-170,32,170,6,'#d8c0a0','#6a4a2a',3);ctx.save();ctx.translate(p.x,p.y-170);ctx.rotate(t*.8);for(let i=0;i<4;i++){ctx.rotate(pi/2);box(-6,-96,12,92,3,'#f3e9cf','#6a4a2a',2);box(-16,-92,10,72,2,'#e8d8b8','#6a4a2a',1.5)}ctx.restore();oval(p.x,p.y-170,9,9,'#8a5a32',0,OL,2)}
  else if(p.k==='lamp'){box(p.x-3,p.y-120,6,120,2,'#2a2a3a');ctx.save();ctx.globalCompositeOperation='lighter';glow(p.x,p.y-124,70,(p.c||'#ffd07a')+'88');ctx.restore();oval(p.x,p.y-124,10,12,p.c||'#ffd07a',0,'#3a2a1a',2)}
  else if(p.k==='yarn')yarnBall(p.x,p.y-p.s,p.s,p.c)
  else if(p.k==='orb'){let yy=p.y-30+Math.sin(t*1.6+p.x)*10;ctx.save();ctx.globalCompositeOperation='lighter';glow(p.x,yy,46,'#9ef0ffaa');ctx.restore();oval(p.x,yy,9,9,'#e8fbff')}
 }
}
// 傳送石
function drawStone(t){
 let M=maps[mapId];if(!M.stone)return
 let sx=M.stone,sy=688
 ctx.save();ctx.globalCompositeOperation='lighter';glow(sx,sy-70,90,'#7fd4ff66');ctx.restore()
 box(sx-26,sy-16,52,16,4,'#5a6a7a','#1a2030',2.5)
 ctx.save();ctx.translate(sx,sy-70+Math.sin(t*2)*5);ctx.beginPath();ctx.moveTo(0,-46);ctx.lineTo(22,0);ctx.lineTo(0,46);ctx.lineTo(-22,0);ctx.closePath();fill('#7fd4ff','#e8fbff',3);ctx.beginPath();ctx.moveTo(0,-46);ctx.lineTo(8,0);ctx.lineTo(0,46);fill(null,'#ffffffaa',2);ctx.restore()
 ttl('傳送石',sx,sy-140,17,'#cfefff','center')
 if(Math.abs(sx-x)<80&&Math.abs(688-y)<40)txt((touchUI?'▲ ':'↑  ')+'世界地圖',sx,sy-166,20,'#ffe376','center',dark,4)
}
