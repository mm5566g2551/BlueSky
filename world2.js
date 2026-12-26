// 第二章「雲海大陸」：Lv.30～120 的九張狩獵場、怪物、王、背景與世界地圖第二頁
// 在 towns.js 之後、game.js 之前載入；地圖在 game.js 呼叫 addWorld 時一起加入。
Object.assign(kinds,{
 bloom:{n:'貓草花花',c:'#ff8fc8',hp:1.05,dmg:1,reach:110,mid:46,top:110,sp:70},
 butterfly:{n:'彩虹蝶',c:'#b8a0ff',hp:.85,dmg:1.05,reach:110,mid:50,top:96,sp:140,fly:1},
 robot:{n:'罐頭機器人',c:'#a8b4c8',hp:1.25,dmg:1.1,reach:115,mid:52,top:120,sp:85},
 gear:{n:'齒輪飛碟',c:'#e0b040',hp:.9,dmg:1.1,reach:110,mid:46,top:92,sp:130,fly:1},
 scarab:{n:'聖甲蟲',c:'#3ab0a0',hp:1.2,dmg:1.1,reach:110,mid:34,top:80,sp:110},
 mummy:{n:'木乃伊貓',c:'#f0e0c0',hp:1.15,dmg:1.15,reach:115,mid:54,top:124,sp:80},
 magma:{n:'熔岩史萊姆',c:'#ff6a2a',hp:1.2,dmg:1.15,reach:110,mid:36,top:92,sp:120,hop:1},
 imp:{n:'火焰小惡魔',c:'#e8483a',hp:.9,dmg:1.15,reach:110,mid:50,top:100,sp:145,fly:1},
 puff:{n:'雷雲寶寶',c:'#c8d4e8',hp:.95,dmg:1.15,reach:115,mid:48,top:96,sp:120,fly:1},
 owl:{n:'貓頭鷹騎士',c:'#a8784a',hp:1.2,dmg:1.15,reach:115,mid:54,top:126,sp:95},
 jelly:{n:'泡泡水母',c:'#ff9ad8',hp:.9,dmg:1.15,reach:110,mid:50,top:104,sp:110,fly:1},
 octo:{n:'小章魚',c:'#b06ae0',hp:1.2,dmg:1.2,reach:115,mid:44,top:104,sp:110,hop:1},
 ghost:{n:'南瓜幽靈',c:'#ff9a3a',hp:.95,dmg:1.2,reach:115,mid:52,top:110,sp:130,fly:1},
 skull:{n:'骷髏貓兵',c:'#f0ece0',hp:1.2,dmg:1.2,reach:120,mid:54,top:128,sp:100},
 yeti:{n:'冰晶雪怪',c:'#e0f4ff',hp:1.3,dmg:1.2,reach:120,mid:60,top:136,sp:85},
 crysbug:{n:'水晶蜘蛛',c:'#8ae8ff',hp:1,dmg:1.25,reach:115,mid:30,top:76,sp:150},
 starling:{n:'星之精靈',c:'#ffe46a',hp:.95,dmg:1.25,reach:120,mid:52,top:104,sp:140,fly:1},
 knight:{n:'夢魘騎士',c:'#5a4a8a',hp:1.35,dmg:1.25,reach:125,mid:60,top:140,sp:95}})
for(let [k,v] of Object.entries(kinds)){kindName[k]=v.n;kindCol[k]=v.c;speeds[k]=v.sp}
const HUNT2=[13,14,15,16,17,18,19,20,21]
HUNT.push(...HUNT2)
// 依寬度自動排平台：低平台、上層平台、梯子、寶箱
function genLayout(W,seed){
 let st=[[0,W,688]],ld=[],ch=[],k=0
 for(let a=520;a<W-760;a+=600,k++){let h=[470,450,440,460][(k+seed)%4],w=360+((k*7+seed)%3)*60
  st.push([a,a+w,h]);ld.push([a+50,h])
  if((k+seed)%2===0){let h2=h-210;st.push([a+w-300,a+w+60,h2]);ld.push([a+w-40,h2,h]);if(ch.length<3)ch.push([a+w-120,h2])}
  else if(k%3===1)st.push([a+w+90,a+w+300,330])}
 return {stages:st,ladders:ld,chests:ch.length?ch:[[W/2,688]]}}
const MAP2=[
 [13,'貓薄荷花園','Lv.30-40',[30,40],'garden',4800,['bloom','butterfly'],['bloom','貓薄荷花后',2.2],'整片貓薄荷花海，聞了會讓人想打滾'],
 [14,'罐頭工廠','Lv.40-50',[40,50],'factory',5000,['robot','gear'],['robot','罐頭機甲王',2.1],'生產全世界貓罐頭的工廠，機器人失控了'],
 [15,'金字塔沙漠','Lv.50-60',[50,60],'desert',5000,['scarab','mummy'],['mummy','法老貓神',2.1],'古代貓族蓋的金字塔，有詛咒傳說'],
 [16,'熔岩火山','Lv.60-70',[60,70],'volcano',5200,['magma','imp'],['magma','熔岩巨獸',2.4],'地面燙到要踮腳走路的火山口'],
 [17,'天空雲城','Lv.70-80',[70,80],'cloud',5200,['puff','owl'],['owl','雷霆貓頭鷹',2.1],'浮在雲上的城堡，常常打雷'],
 [18,'深海珊瑚宮','Lv.80-90',[80,90],'reef',5400,['jelly','octo'],['octo','章魚女王',2.4],'海底的珊瑚宮殿，水母會發光'],
 [19,'鬼火墓園','Lv.90-100',[90,100],'grave',5400,['ghost','skull'],['skull','骷髏貓將軍',2.1],'萬聖夜永遠不結束的墓園'],
 [20,'水晶冰窟','Lv.100-110',[100,110],'crystal',5600,['yeti','crysbug'],['yeti','冰晶雪怪王',2],'整個洞穴都是會唱歌的水晶'],
 [21,'星空神殿','Lv.110-120',[110,120],'starsky',5600,['starling','knight'],['knight','夢魘大貓',2],'夢與現實的交界，惡夢的源頭']]
function addWorld2(maps){
 MAP2.forEach(([id,name,sub,lv,style,width,mobs,boss,desc],i)=>{
  let prev=i?MAP2[i-1]:null,next=MAP2[i+1],L=genLayout(width,i)
  maps[id]={name,sub,lv,style,width,mobs,boss,desc,ranged:1,art:true,filter:'',bg:'',start:200,...L,npcs:[],
   portals:[{x:60,to:prev?prev[0]:12,at:prev?prev[5]-260:4560,label:prev?prev[1]+' '+prev[2]:'雪掌峰 Lv.25-30'},...(next?[{x:width-60,to:next[0],at:200,label:next[1]+' '+next[2]}]:[])],
   spawn(){fillMobs(this)}}})
 maps[12].portals.push({x:4740,to:13,at:200,label:'貓薄荷花園 Lv.30-40'})
 maps[13].npcs=[{x:420,name:'花園管家 喵嬤',role:'shop',look:{kind:'persian',girl:1,cloth:'#7ac87a',scarf:'#ff8fc8',acc:'apron straw'},line:'歡迎來到雲海大陸！這裡的怪物可比貓咪島兇多了。'}]
 maps[17].npcs=[{x:420,name:'雲上商人 咕咕',role:'shop',look:{kind:'british',cloth:'#8ab0e0',scarf:'#ffe27a',acc:'band can'},line:'雲城的風很大，罐頭要抓緊喔。'}]
 maps[21].npcs=[{x:420,name:'守門貓 長老',role:'shop',look:{kind:'elder',cloth:'#4a3a8a',scarf:'#ffe27a',acc:'beard'},line:'夢魘大貓就在神殿最深處。準備好再進去。'}]
}
// ---------- 地表材質 ----------
function mkTheme(rock,top,acc,dark){const s=shade
 return {base:s(rock,-.45),stone:[s(rock,.25),[rock,s(rock,.08),s(rock,-.06)],s(rock,-.3)],edge:s(rock,-.35),speck:dark?'#ffffff33':'#ffffff55',shade:[s(rock,-.6)+'aa',s(rock,-.6)+'33',s(rock,-.6)+'00'],
  vine:[s(acc,-.3),acc,s(acc,.4)],lip:[s(top,.5),top,s(top,-.35)],blade:[s(top,-.25),[s(top,.15),s(top,.25),top]],top:[s(top,.7),s(top,.4),s(top,.15)],tip:[s(top,.6),s(top,.3),'#ffffff99',s(top,.45)],
  tuft:[acc,s(acc,.4)],ladder:[s(rock,.2),s(rock,-.55),s(rock,.6),s(rock,.3),s(rock,-.55)],bush:[s(acc,-.45),s(acc,-.2),acc],sky:['#ffffff04','#ffffff10','#ffffff22']}}
function addThemes2(){Object.assign(WTHEME,{
 garden:mkTheme('#c89a78','#a8e070','#ff8fc8'),factory:mkTheme('#8a94a8','#d8dee8','#ffb03a'),desert:mkTheme('#d8a860','#f8dca0','#3ab0a0'),
 volcano:mkTheme('#5a3a3a','#4a3434','#ff6a2a',1),cloud:mkTheme('#c8d8f0','#ffffff','#ffe27a'),reef:mkTheme('#3a7a9a','#f8c8d8','#ff8ab0'),
 grave:mkTheme('#4a4258','#6a8a5a','#ff9a3a',1),crystal:mkTheme('#5a8ab8','#e8f8ff','#8ae8ff'),starsky:mkTheme('#3a2a6a','#8a7ad0','#ffe46a',1)})
 Object.assign(WDECO,{
  garden:(a,b,s)=>{for(let k=0;k<5;k++)oval(a+cos(k*1.26)*s*.8,b+6+sin(k*1.26)*s*.8,s*.62,s*.62,['#ff8fc8','#ffd24a','#b8a0ff'][Math.floor(hash(a)*3)]);oval(a,b+6,s*.45,s*.45,'#fff4a0')},
  factory:(a,b,s)=>{box(a-s,b-s*.4,s*2,s*1.6,4,'#9aa4b8','#4a5468',2);box(a-s*.8,b,s*1.6,s*.5,2,'#ff8fa3')},
  desert:(a,b,s)=>{for(let k of [-1,1]){ctx.beginPath();ctx.moveTo(a+k*s*.3,b+12);ctx.quadraticCurveTo(a+k*s*.6,b-s*1.8,a+k*s*.9,b-s*2.4);fill(null,'#5a9a4a',s*.4)}},
  volcano:(a,b,s)=>{glow(a,b,s*3,'#ff6a2a55');crystal(a,b+10,s*1.4,'#ff8a3a')},
  cloud:(a,b,s)=>puff(a,b+4,s*1.1),
  reef:(a,b,s)=>{for(let k=-1;k<=1;k++){ctx.beginPath();ctx.moveTo(a+k*s*.6,b+12);ctx.quadraticCurveTo(a+k*s,b-s*1.4,a+k*s*.4,b-s*2.6);fill(null,['#ff8ab0','#ffb070','#c890ff'][k+1],s*.4)}},
  grave:(a,b,s)=>{box(a-s*.6,b-s*1.6,s*1.2,s*1.9,s*.6,'#8a8498','#3a3448',2);if(hash(a)>.5){oval(a+s*1.4,b+4,s*.9,s*.8,'#ff8a2a',0,'#8a3a1a',2);oval(a+s*1.4,b-s*.8,s*.15,s*.3,'#4a8a3a')}},
  crystal:(a,b,s)=>crystal(a,b+10,s*1.7,['#8ae8ff','#c8b8ff','#ffffff'][Math.floor(hash(a)*3)]),
  starsky:(a,b,s)=>{star(a,b-s,s*1.2,'#ffe46a');glow(a,b-s,s*3,'#ffe46a44')}})}
// ---------- 背景 ----------
function addArt2(){Object.assign(WART,{
 garden:{far(w){skyGrad(['#8ad0ff','#c8ecff','#fff0f8','#ffe8f4']);for(let i=0;i<w;i+=320)puff(i+hash(i)*160,120+hash(i+1)*150,40);hillsQ(560,140,.003,'#c8eab0',1,w);hillsQ(640,100,.005,'#a8e090',3,w)},
  mid(w){hillsQ(700,40,.005,'#88d070',2,w);for(let i=0;i<w;i+=90){let X=i+hash(i)*60,h=120+hash(i+1)*160;ctx.beginPath();ctx.moveTo(X,720);ctx.quadraticCurveTo(X-10,720-h*.6,X+6,720-h);fill(null,'#5aa848',7);for(let k=0;k<6;k++)oval(X+6+cos(k*1.05)*16,720-h+sin(k*1.05)*16,11,11,['#ff8fc8','#ffd24a','#b8a0ff','#ff9a7a'][Math.floor(hash(i+2)*4)],0,'#ffffff',2);oval(X+6,720-h,9,9,'#fff4a0')}}},
 factory:{far(w){skyGrad(['#7a8aa8','#a8b4c8','#d8dce8','#f0e8e0']);for(let i=0;i<w;i+=260){let h=220+hash(i)*200;box(i+40,700-h,120,h,6,'#8a94a8','#5a6478',3);box(i+70,700-h-120,30,120,4,'#6a7488','#4a5468',3);for(let k=0;k<3;k++)oval(i+85+k*12,700-h-140-k*40,22+k*10,18+k*8,'#ffffffaa')}},
  mid(w){for(let i=0;i<w;i+=380){let X=i+60;box(X,520,260,180,10,'#b8c0d0','#4a5468',4);box(X+20,560,220,40,6,'#ff8fa3','#4a5468',3);pawShape(X+130,580,16,'#fff');for(let k=0;k<4;k++){ctx.save();ctx.translate(X+40+k*60,660);ctx.rotate(hash(i+k)*3);for(let j=0;j<8;j++){ctx.rotate(pi/4);box(-5,-26,10,12,2,'#e0b040','#6a5020',2)}oval(0,0,18,18,'#e0b040',0,'#6a5020',3);ctx.restore()}}box(0,690,w,12,0,'#5a6478')}},
 desert:{far(w){skyGrad(['#ffb86a','#ffd89a','#fff0c8','#fff8e0']);oval(w*.7,230,70,70,'#fff8d0');for(let i=-200;i<w;i+=700){let X=i+300,h=260+hash(i)*120;ctx.beginPath();ctx.moveTo(X-h*1.1,640);ctx.lineTo(X,640-h);ctx.lineTo(X+h*1.1,640);ctx.closePath();fill('#e8b868','#b8864a',4);ctx.beginPath();ctx.moveTo(X,640-h);ctx.lineTo(X+h*1.1,640);ctx.lineTo(X+h*.2,640);ctx.closePath();fill('#c89a58');for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(X+s*14,640-h+10);ctx.lineTo(X+s*26,640-h-24);ctx.lineTo(X+s*2,640-h+2);ctx.closePath();fill('#c89a58','#8a6430',3)}}hillsQ(660,40,.004,'#f0cc88',1,w)},
  mid(w){for(let i=0;i<w;i+=520){let X=i+140;for(let k of [0,1]){box(X+k*190,420,46,290,6,'#e8c888','#8a6430',4);box(X+k*190-10,404,66,24,4,'#d8b070','#8a6430',3)}ctx.save();ctx.translate(X+280,600);for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(s*30,-60);ctx.lineTo(s*24,-110);ctx.lineTo(s*6,-76);ctx.closePath();fill('#d8b070','#8a6430',3)}oval(0,-40,46,44,'#d8b070',0,'#8a6430',3);box(-60,-6,120,60,10,'#d8b070','#8a6430',3);for(let s of [-1,1])oval(s*16,-46,7,10,'#3ab0a0');ctx.restore()}}},
 volcano:{far(w){skyGrad(['#2a1018','#5a1a1a','#a8382a','#ff8a4a']);for(let i=-100;i<w;i+=620){let X=i+300,h=360+hash(i)*120;ctx.beginPath();ctx.moveTo(X-340,660);ctx.lineTo(X-60,660-h);ctx.lineTo(X+60,660-h);ctx.lineTo(X+340,660);ctx.closePath();fill('#3a2224','#1a0c10',4);glow(X,660-h,140,'#ff6a2a88');ctx.beginPath();ctx.moveTo(X-40,660-h);ctx.quadraticCurveTo(X-20,660-h*.6,X-50,660-h*.2);fill(null,'#ff8a2a',10)}},
  mid(w){hillsQ(700,40,.006,'#3a2224',2,w);for(let i=0;i<w;i+=240){let X=i+hash(i)*120;glow(X,690,90,'#ff6a2a66');crystal(X,700,30+hash(i)*30,'#ff6a2a')}}},
 cloud:{far(w){skyGrad(['#5aa8f0','#8ac8ff','#c8e8ff','#f0f8ff']);for(let i=0;i<w;i+=200)puff(i+hash(i)*100,200+hash(i+1)*300,50+hash(i+2)*30);for(let i=0;i<w;i+=900){let X=i+400;box(X-80,260,160,220,10,'#f0f4ff','#8aa0c8',4);for(let s of [-1,1]){box(X+s*110-30,200,60,280,8,'#f0f4ff','#8aa0c8',4);ctx.beginPath();ctx.moveTo(X+s*110-40,204);ctx.lineTo(X+s*110,130);ctx.lineTo(X+s*110+40,204);ctx.closePath();fill('#5a8ae0','#3a5aa8',4)}puff(X,500,70)}},
  mid(w){for(let i=0;i<w;i+=150)puff(i+hash(i)*80,640+hash(i+3)*40,60,'#ffffff');for(let i=0;i<w;i+=700){let X=i+200;boltShape(X,300,40,'#ffe27a','#c8901a',3)}}},
 reef:{far(w){skyGrad(['#0a3a6a','#1a6a9a','#3a9ac0','#6ac8d8']);for(let i=0;i<w;i+=40){ctx.globalAlpha=.15;box(i,0,14,900,0,'#ffffff');ctx.globalAlpha=1}for(let i=0;i<60;i++)oval(hash(i)*w,hash(i+5)*700,4+hash(i+9)*8,4+hash(i+9)*8,'#ffffff55',0,'#ffffff88',1.5)},
  mid(w){for(let i=0;i<w;i+=600){let X=i+200;box(X-90,380,180,330,20,'#f0c8d8','#a8607a',4);ctx.beginPath();ctx.arc(X,380,90,pi,0);fill('#ff8ab0','#a8607a',4);oval(X,500,30,46,'#3a6a8a',0,'#a8607a',3);for(let k of [-1,1]){box(X+k*130-24,460,48,250,12,'#f8d8e4','#a8607a',3);oval(X+k*130,452,30,30,'#ffb0c8',0,'#a8607a',3)}}hillsQ(700,30,.006,'#e8d8b0',1,w)}},
 grave:{far(w){skyGrad(['#1a1430','#3a2a5a','#6a4a7a','#a86a6a']);oval(w*.3,180,80,80,'#ffe8b0');for(let i=0;i<w;i+=300){let X=i+hash(i)*120;ctx.beginPath();ctx.moveTo(X,640);ctx.lineTo(X+20,480);ctx.lineTo(X-30,420);ctx.moveTo(X+10,520);ctx.lineTo(X+60,470);fill(null,'#2a2034',8)}hillsQ(650,60,.004,'#2a2440',2,w)},
  mid(w){for(let i=0;i<w;i+=420){let X=i+100;box(X,440,220,270,10,'#5a5068','#2a2034',4);ctx.beginPath();ctx.moveTo(X-20,446);ctx.lineTo(X+110,330);ctx.lineTo(X+240,446);ctx.closePath();fill('#3a3048','#2a2034',4);oval(X+110,520,26,40,'#ffd07a',0,'#2a2034',3);glow(X+110,520,80,'#ffb04a44');for(let k=0;k<3;k++){let px=X+260+k*50;oval(px,690,26,22,'#ff8a2a',0,'#8a3a1a',3);ctx.beginPath();ctx.moveTo(px-8,684);ctx.lineTo(px-3,676);ctx.lineTo(px+2,684);fill('#3a1a0a')}}}},
 crystal:{far(w){skyGrad(['#1a2a4a','#2a4a7a','#4a7ab0','#8ac0e0']);for(let i=0;i<w;i+=110){let h=100+hash(i)*180;ctx.beginPath();ctx.moveTo(i-20,-5);ctx.lineTo(i+50,h);ctx.lineTo(i+130,-5);ctx.closePath();fill('#2a3a5a')}for(let i=0;i<w;i+=170)crystal(i+hash(i)*80,640,60+hash(i+1)*60,['#8ae8ff','#c8b8ff','#ffffff'][Math.floor(hash(i+2)*3)])},
  mid(w){for(let i=0;i<w;i+=260){let X=i+hash(i)*120;glow(X,600,140,'#8ae8ff33');crystal(X,710,70+hash(i+4)*80,'#a8f0ff')}}},
 starsky:{far(w){skyGrad(['#0a0420','#1a0e40','#3a1e6a','#6a3a8a']);for(let i=0;i<260;i++){let r=hash(i)*1.8+.4;oval(hash(i+1)*w,hash(i+2)*620,r,r,'#ffffffcc')}for(let i=0;i<w;i+=500)star(i+hash(i)*200,120+hash(i+3)*200,12,'#ffe46a')},
  mid(w){for(let i=0;i<w;i+=480){let X=i+120;for(let k=0;k<4;k++)box(X+k*80,440+k*0,30,270,6,'#d8d0f0','#4a3a7a',4);box(X-20,410,330,40,8,'#e8e0ff','#4a3a7a',4);ctx.beginPath();ctx.moveTo(X-20,412);ctx.lineTo(X+145,320);ctx.lineTo(X+310,412);ctx.closePath();fill('#c8b8f0','#4a3a7a',4);pawShape(X+145,380,18,'#ffe46a')}}}})}
// 地圖氛圍
function worldAmbient2(t){let S=maps[mapId].style
 if(S==='garden'){for(let i=0;i<20;i++){let a=(i*271+t*(18+i%4*6))%(VW+100)-50,b=(i*127+t*(12+i%3*6))%820;ctx.save();ctx.translate(a+sin(t+i)*24,b);ctx.rotate(t+i);oval(0,0,6,3.4,['#ff8fc8cc','#ffd24acc','#ffffffcc'][i%3]);ctx.restore()}return true}
 if(S==='volcano'){for(let i=0;i<40;i++){let a=(i*197+sin(t*.6+i)*40)%VW,b=900-((i*151+t*(60+i%5*20))%960);oval(a,b,2.5,2.5,'#ffb04acc')}return true}
 if(S==='reef'){for(let i=0;i<30;i++){let a=(i*233+sin(t*.8+i)*30)%VW,b=900-((i*171+t*(40+i%4*12))%960),r=3+i%4*2;oval(a,b,r,r,null,0,'#ffffffaa',1.5)}return true}
 if(S==='grave'){for(let i=0;i<14;i++){let a=(i*331+t*(20+i%3*8))%(VW+100)-50,b=200+(i*97)%500+sin(t*2+i)*20;glow(a,b,22,'#9affc855');oval(a,b,4,4,'#c8ffe0')}return true}
 if(S==='crystal'){for(let i=0;i<50;i++){let a=(i*197+sin(t*.8+i)*40+t*20)%(VW+60)-30,b=(i*311+t*(40+i%5*14))%920-10;star(a,b,3+i%3,'#e8faffcc')}return true}
 if(S==='starsky'){for(let i=0;i<30;i++){let a=(i*263+t*(30+i%4*10))%(VW+200)-100,b=(i*151)%600;star(a,b,3+i%3*2,'#ffe46acc')}return true}
 if(S==='cloud'){if(Math.floor(t*.4)%6===0&&(t*.4)%1<.06)flash('#ffffff',.06);return false}
 return false}
// ---------- 第二章劇情 ----------
STORY.push(
 {map:13,boss:'貓薄荷花后',lines:[['貓薄荷花后','嗯……好香……我是不是睡太久了……'],['旁白','花園恢復了平靜。雲海大陸的冒險才剛開始。']]},
 {map:14,boss:'罐頭機甲王',lines:[['罐頭機甲王','系統……重開機……生產線……恢復正常……'],['旁白','罐頭又開始一罐一罐送出去了。']]},
 {map:15,boss:'法老貓神',lines:[['法老貓神','千年的詛咒……原來只是一場惡夢……']]},
 {map:16,boss:'熔岩巨獸',lines:[['熔岩巨獸','呼……火氣消了……天上的雲城在打雷，去看看吧。']]},
 {map:17,boss:'雷霆貓頭鷹',lines:[['雷霆貓頭鷹','咕咕……惡夢是從海底傳上來的。']]},
 {map:18,boss:'章魚女王',lines:[['章魚女王','我的珊瑚宮又亮起來了！謝謝你，小勇者。'],['章魚女王','墓園的鬼火，也是同一個惡夢點起來的。']]},
 {map:19,boss:'骷髏貓將軍',lines:[['骷髏貓將軍','喀……喀……我只是想好好睡一覺……']]},
 {map:20,boss:'冰晶雪怪王',lines:[['冰晶雪怪王','水晶的歌聲……指向星空神殿。夢魘大貓就在那裡。']]},
 {map:21,boss:'夢魘大貓',lines:[['夢魘大貓','……喵……原來……我一直在做惡夢……'],['夢魘大貓','謝謝你叫醒我。以後，我會守護大家的夢。'],['旁白','第二章「雲海大陸」完。恭喜你打倒了所有的王！接下來就是刷裝備、挑戰時光貓洞的深層了。']]})
// ---------- 世界地圖第二頁 ----------
Object.assign(POS,{13:[10,62],14:[22,38],15:[33,70],16:[45,44],17:[56,20],18:[64,70],19:[76,44],20:[86,72],21:[91,26]})
// ---------- 新怪物的 3D 模型（hero3d.js 的 mobModel 會先找這裡） ----------
const MOBM={
 bloom(o){let {B,add,E,blush,T,boss}=o,c=boss?'#e05ab0':'#ff8fc8';add(Cat.caps(4,46),'#5aa848',0,22,0,1);for(let s of [-1,1])B('#7cc858',s*16,24,0,14,6,8,1.2,[0,0,s*.5]);for(let k=0;k<8;k++){let q=k*Math.PI/4;B(k%2?c:'#ffd0e8',Math.cos(q)*30,66+Math.sin(q)*30,-4,14,14,9,1.3)}B('#fff4a0',0,66,2,24,24,18,1.5);E(9,68,18,.8);blush(16,60,16);for(let s of [-1,1])add(new T.ConeGeometry(7,14,4),'#fff4a0',s*16,90,0,1.2,{r:[0,0,-s*.35]})},
 butterfly(o){let {B,add,E,T}=o;B('#5a3a6a',0,50,0,8,22,8,1.3);B('#5a3a6a',0,76,4,12,12,11,1.3);E(5,78,13,.55);for(let s of [-1,1]){B(['#b8a0ff','#ff9ad8'][s>0?1:0],s*28,62,-4,26,20,3,1.2,[0,0,s*.4]);B(['#8ae0ff','#ffd24a'][s>0?1:0],s*22,36,-4,16,13,3,1.2,[0,0,-s*.3]);add(Cat.caps(1.2,16),'#5a3a6a',s*6,94,4,.7,{r:[0,0,-s*.4]});B('#ffd24a',s*10,102,4,3)}},
 robot(o){let {B,add,E,T,boss}=o,c=boss?'#8a94c8':'#b8c4d8';add(new T.CylinderGeometry(30,30,46,24),c,0,40,0,1.6);add(Cat.tor(30,3.4,24),'#ff8fa3',0,40,0,.8,{r:[Math.PI/2,0,0]});add(new T.CylinderGeometry(22,24,30,24),c,0,84,0,1.6);B('#3a4a5a',0,84,20,16,11,4,0);for(let s of [-1,1]){B('#7af0ff',s*7,86,23,3.4,4,1.4,0);add(new T.ConeGeometry(7,14,4),c,s*16,104,0,1.2,{r:[0,0,-s*.3]});add(Cat.caps(4,18),'#8a94a8',s*36,42,0,1,{r:[0,0,s*.4]});add(Cat.caps(5,14),'#6a7488',s*12,8,0,1)}add(Cat.caps(1.4,14),'#6a7488',0,108,0,.6);B('#ff5a5a',0,116,0,3.4)},
 gear(o){let {B,add,E,T}=o;add(Cat.tor(26,7,30),'#e0b040',0,50,0,1.4);for(let k=0;k<10;k++){let q=k*Math.PI/5;add(new T.BoxGeometry(8,10,10),'#c8962a',Math.cos(q)*34,50+Math.sin(q)*34,0,1,{r:[0,0,q]})}B('#fff8e0',0,50,2,17,17,8,1);E(6,52,9,.65);for(let s of [-1,1])add(new T.ConeGeometry(6,12,4),'#e0b040',s*14,82,0,1.1,{r:[0,0,-s*.3]})},
 scarab(o){let {B,add,E,T}=o;B('#2a8a7a',0,30,-4,38,24,32,1.6);B('#5ad0c0',-10,40,6,14,8,12,0);add(new T.BoxGeometry(2,26,60),'#1a5a50',0,38,-4,0);B('#1a4a44',0,26,30,18,14,12,1.4);E(7,28,40,.7);for(let s of [-1,1]){for(let k=0;k<3;k++)add(Cat.caps(2.4,18),'#1a4a44',s*32,10,-14+k*16,1,{r:[0,0,s*.9]});add(new T.ConeGeometry(4,16,6),'#ffd24a',s*8,44,38,1,{r:[.6,0,-s*.3]})}},
 mummy(o){let {B,add,E,T,boss}=o,c='#f0e4c8';B(c,0,30,0,26,28,22,1.6);B(c,0,76,2,28,24,25,1.6);for(let k=0;k<5;k++)add(Cat.tor(k<2?26:28-k,2,24),'#d8c8a0',0,16+k*16,0,0,{r:[Math.PI/2+.2*(k%2?1:-1),0,0]});B('#2a1a28',8,78,22,5,7,3,0);B('#7af0ff',8,79,24,2.4,3.4,1,0);for(let s of [-1,1]){add(new T.ConeGeometry(9,18,4),c,s*18,100,0,1.3,{r:[0,0,-s*.35]});add(Cat.caps(5,22),c,s*32,46,6,1.2,{r:[.8,0,s*.3]})}
  if(boss){add(new T.ConeGeometry(20,40,4),'#3a6ad8',0,112,0,1.4);add(Cat.tor(22,3,24),'#ffd24a',0,94,0,1,{r:[Math.PI/2,0,0]})}},
 magma(o){let {B,add,E,blush,boss}=o;B(boss?'#d8301a':'#ff6a2a',0,32,0,50,32,42,1.6);B('#ffd04a',0,36,9,40,22,32,0);for(let [a,b,r] of [[-26,50,10],[20,54,8],[30,30,9],[-30,26,7]])B('#4a2424',a,b,24,r,r*.7,5,0);E(14,38,41);blush(26,28,36);for(let s of [-1,1])o.add(new o.T.ConeGeometry(9,18,4),'#4a2424',s*22,62,0,1.2,{r:[0,0,-s*.4]})},
 imp(o){let {B,add,E,T}=o;B('#e8483a',0,50,0,24,24,22,1.6);B('#ffb090',0,44,10,16,13,12,0);E(9,52,21,.8);for(let s of [-1,1]){add(new T.ConeGeometry(5,18,6),'#3a1a1a',s*12,78,0,1,{r:[0,0,-s*.4]});B('#8a1a1a',s*28,56,-8,16,10,2.6,1.1,[0,0,s*.6])}add(Cat.taper(Cat.tube([[0,30,-18],[10,20,-32],[24,26,-40]],2.6),t=>1-.6*t),'#e8483a',0,0,0,1);add(new T.ConeGeometry(5,9,4),'#3a1a1a',26,28,-41,1,{r:[0,0,-1.2]})},
 puff(o){let {B,add,E,blush,T}=o;for(let [a,b,r] of [[-22,44,20],[0,54,26],[22,44,20],[-10,36,18],[12,36,18]])B('#e0e8f4',a,b,0,r,r*.85,r*.9,1.4);E(9,52,22,.8);blush(16,44,20);add(new T.ConeGeometry(5,20,4),'#ffe04a',0,14,4,1.1,{r:[0,0,.3]});for(let s of [-1,1])add(new T.ConeGeometry(8,14,4),'#e0e8f4',s*18,78,0,1.2,{r:[0,0,-s*.35]})},
 owl(o){let {B,add,E,T,boss}=o,c=boss?'#6a5a8a':'#a8784a';B(c,0,40,0,30,36,26,1.6);B('#f0dcb8',0,36,12,22,26,16,0);B(c,0,88,0,28,24,24,1.6);for(let s of [-1,1]){B('#fff8e8',s*11,90,18,10,10,6,0);B('#2a1a28',s*11,90,22,5,6,3,0);add(new T.ConeGeometry(7,20,4),c,s*18,114,0,1.3,{r:[0,0,-s*.25]});B(c,s*30,46,-2,10,24,14,1.3,[0,0,s*.25])}add(new T.ConeGeometry(4,9,4),'#ffb03a',0,82,24,1,{r:[Math.PI/2+.4,0,0]});if(boss)add(new T.ConeGeometry(5,24,4),'#ffe04a',38,90,0,1.1,{r:[0,0,.4]})},
 jelly(o){let {B,add,E,blush,T}=o;add(Cat.sm([[30,-2],[29,8],[20,20],[.01,24]]),'#ff9ad8',0,56,0,1.4);B('#ffd0ee',0,56,0,28,6,28,0);E(9,64,22,.8);blush(16,58,20);for(let k=0;k<6;k++){let q=k*Math.PI/3;add(Cat.taper(Cat.tube([[0,0,0],[3,-12,2],[-3,-24,0],[2,-34,2]],2.6),t=>1-.6*t),'#ffb8e4',Math.cos(q)*18,54,Math.sin(q)*18,.8)}},
 octo(o){let {B,add,E,blush,T,boss}=o,c=boss?'#8a3ad0':'#b06ae0';B(c,0,58,0,30,32,28,1.6);E(10,56,24,.9);blush(19,48,22);for(let k=0;k<8;k++){let q=k*Math.PI/4;add(Cat.taper(Cat.tube([[0,0,0],[Math.cos(q)*12,-14,Math.sin(q)*12],[Math.cos(q)*26,-20,Math.sin(q)*26]],5),t=>1-.6*t),c,0,34,0,1)}for(let s of [-1,1])add(new T.ConeGeometry(9,16,4),c,s*18,88,0,1.2,{r:[0,0,-s*.35]});if(boss)add(Cat.tor(20,3,24),'#ffd24a',0,90,0,1,{r:[Math.PI/2,0,0]})},
 ghost(o){let {B,add,E,T}=o;add(Cat.lathe([[24,0],[28,20],[26,40],[18,56],[.01,62]]),'#f8f4ff',0,10,0,1.4);for(let k=0;k<5;k++){let q=k*Math.PI*2/5;B('#f8f4ff',Math.cos(q)*24,10,Math.sin(q)*24,7,7,7,1)}E(8,48,22,.8);B('#ff8a2a',0,80,0,22,17,20,1.4);B('#4a8a3a',0,96,0,3,6,3,.8);for(let s of [-1,1])add(new T.ConeGeometry(6,12,4),'#ff8a2a',s*14,96,0,1,{r:[0,0,-s*.35]})},
 skull(o){let {B,add,T,boss}=o,c='#f4f0e4';for(let k=0;k<4;k++)add(Cat.tor(14-k*1.5,2.6,16),c,0,20+k*9,0,.9,{r:[Math.PI/2,0,0]});add(Cat.caps(3,34),c,0,30,-4,.9);B(c,0,72,0,28,24,24,1.6);for(let s of [-1,1]){B('#2a1a28',s*10,74,20,7,8,4,0);B('#ff5a3a',s*10,74,23,2,2,1,0);add(new T.ConeGeometry(9,18,4),c,s*18,96,0,1.3,{r:[0,0,-s*.35]});add(Cat.caps(3,26),c,s*24,36,0,1,{r:[0,0,s*.4]})}add(Cat.caps(2.4,46),'#8a8498',34,48,10,1,{r:[0,0,-.4]});if(boss)add(Cat.lathe([[14,0],[15,9]]),'#ffd24a',0,94,0,1.2)},
 yeti(o){let {B,add,E,blush,T,boss}=o,c=boss?'#c8e8ff':'#f4faff';B(c,0,44,0,36,40,32,1.7);B(c,0,98,0,30,26,28,1.6);B('#8ab8e0',0,94,20,18,15,10,0);E(9,98,26,.85);blush(18,90,24);for(let s of [-1,1]){add(new T.ConeGeometry(6,22,6),'#a8d8ff',s*20,122,0,1.1,{r:[0,0,-s*.5]});B(c,s*40,50,4,13,30,13,1.4,[0,0,s*.2]);B(c,s*14,8,6,14,9,16,1.2)}},
 crysbug(o){let {B,add,E,T}=o;B('#5a8ab8',0,28,0,26,18,22,1.5);for(let k=0;k<5;k++){let q=k*Math.PI/4-Math.PI/2;add(new T.ConeGeometry(6,26,5),['#8ae8ff','#c8b8ff'][k%2],Math.sin(q)*16,48,Math.cos(q)*10-6,1,{r:[0,0,-Math.sin(q)*.4]})}E(7,30,20,.7);for(let s of [-1,1])for(let k=0;k<3;k++)add(Cat.caps(2.2,28),'#3a5a88',s*30,14,-12+k*12,1,{r:[0,0,s*1.1]})},
 starling(o){let {B,add,E,blush,T}=o;add(Cat.starG(30),'#ffe46a',0,56,0,1.4,{s:[1,1,2.4]});E(8,58,16,.8);blush(15,50,14);for(let s of [-1,1])add(new T.ConeGeometry(6,12,4),'#ffe46a',s*14,84,0,1,{r:[0,0,-s*.35]})},
 knight(o){let {B,add,E,T,boss}=o,c=boss?'#3a2a5a':'#5a4a8a';B(c,0,44,0,30,36,26,1.7);add(Cat.tor(26,3,24),'#c8b8ff',0,30,0,.8,{r:[Math.PI/2,0,0]});B('#4a3a6a',0,92,0,28,25,26,1.6);B('#1a1028',0,90,20,18,10,6,0);for(let s of [-1,1]){B('#ff3a5a',s*8,91,24,3,2.4,1,0);add(new T.ConeGeometry(9,22,4),c,s*18,118,0,1.3,{r:[0,0,-s*.3]});B(c,s*34,52,2,11,24,12,1.3,[0,0,s*.2])}
  add(new T.BoxGeometry(6,70,2),'#c8d0e8',46,70,10,1);add(new T.BoxGeometry(22,5,6),'#ffd24a',46,36,10,1);if(boss){for(let s of [-1,1]){let sh=new T.Shape;sh.moveTo(0,0);sh.quadraticCurveTo(20,30,48,26);sh.lineTo(38,10);sh.lineTo(46,-2);sh.quadraticCurveTo(18,-8,0,0);add(new T.ExtrudeGeometry(sh,{depth:2,bevelEnabled:false}),'#2a1a3a',s*10,64,-20,1,{s:[s,1,1]})}}}}
