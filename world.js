// 世界：怪物數值、初心者村莊、Lv.1～30 狩獵場、背景美術、主線、世界地圖
// 數值依怪物等級計算；hp、dmg 是同等級怪物之間的倍率。
const kinds={
 shroom:{n:'紅傘菇菇',c:'#f0605a',hp:.85,dmg:.9,reach:100,mid:40,top:96,sp:80},
 bee:{n:'嗡嗡蜂',c:'#ffc93a',hp:.7,dmg:1,reach:100,mid:46,top:100,sp:120,fly:1},
 pear:{n:'蜜梨怪',c:'#ffb04a',hp:1,dmg:1,reach:105,mid:53,top:128,sp:95},
 yarn:{n:'毛線滾滾',c:'#f58aa8',hp:1.05,dmg:1.05,reach:105,mid:40,top:98,sp:135},
 button:{n:'鈕扣鳥',c:'#6fc0d8',hp:.9,dmg:1,reach:100,mid:42,top:88,sp:110,hop:1},
 wisp:{n:'螢火幽靈',c:'#8fa0ff',hp:.9,dmg:1.05,reach:115,mid:62,top:118,sp:125,fly:1},
 slime:{n:'沼澤史萊姆',c:'#7fe08a',hp:1.15,dmg:1.05,reach:105,mid:34,top:95,sp:125,hop:1},
 golem:{n:'沼澤石像王',c:'#9aa88a',hp:1.15,dmg:1.1,reach:110,mid:80,top:170,sp:55},
 crab:{n:'大鉗蟹',c:'#f0654a',hp:1.2,dmg:1.1,reach:115,mid:34,top:92,sp:90},
 fish:{n:'飛天魚',c:'#58a8e0',hp:.9,dmg:1.1,reach:110,mid:48,top:96,sp:135,fly:1},
 rat:{n:'礦工鼠',c:'#b8a89a',hp:1.15,dmg:1.15,reach:115,mid:56,top:118,sp:120},
 bat:{n:'水晶蝠',c:'#9a7ae0',hp:.9,dmg:1.1,reach:110,mid:52,top:104,sp:140,fly:1},
 snow:{n:'雪球人',c:'#cfe8ff',hp:1.25,dmg:1.15,reach:115,mid:56,top:118,sp:85},
 bunny:{n:'冰晶兔',c:'#a8d8ff',hp:.95,dmg:1.1,reach:105,mid:54,top:132,sp:150,hop:1}}
const kindName=Object.fromEntries(Object.entries(kinds).map(([k,v])=>[k,v.n])),kindCol=Object.fromEntries(Object.entries(kinds).map(([k,v])=>[k,v.c])),speeds=Object.fromEntries(Object.entries(kinds).map(([k,v])=>[k,v.sp]))
// 每升一級要打的怪：Lv.10 約 30 分鐘、Lv.30 約 5 小時、Lv.70 約 40 小時、Lv.120 約 170 小時（每分鐘 60 隻）
const kpl=L=>20*L**1.25+(L<30?0:2.2*(L-30)**1.75),mobXp=L=>5+1.5*L,needAt=L=>Math.round(kpl(L)*mobXp(L))
function mobStat(type,L,boss,mini){
 let k=kinds[type],f=mini?.45:1
 let H=L<=30?70*Math.pow(1.115,L-1):70*Math.pow(1.115,29)*Math.pow(L/30,2.5),D=(9+L*2.1)*(L<=30?1:1+(L-30)/150)
 return {max:Math.round(H*k.hp*(boss?20:f)),dmg:Math.round(D*k.dmg*(boss?1.7:mini?.75:1)),xp:Math.max(1,Math.round(mobXp(L)*(boss?40:f))),coin:Math.round((4+L*1.6)*(boss?14:mini?.5:1))}}
const HUNT=[8,0,9,1,10,11,12],TOWNS=[7,5,3,4,6]
// 練功等級超過地圖太多時，經驗會變少
function xpK(){let M=maps[mapId];return M&&M.lv?Math.max(.15,Math.min(1,1-.15*(level-lvOf(M)[1]-3))):1}
// 依地圖資料自動配置怪物：地面、成群小怪、平台、王
function fillMobs(M){
 let T=M.mobs,i=0,W=M.width
 for(let a=620;a<W-520;a+=230)mob(T[i++%T.length],a,688,.86+.16*sin(a))
 for(let a=950;a<W-700;a+=560)for(let j=0;j<4;j++)mob(T[j%T.length],a+j*42,688,.64,false,true)
 for(let [l,r,b] of M.stages.slice(1)){mob(T[i++%T.length],l+(r-l)*.3,b,.85);mob(T[i++%T.length],l+(r-l)*.72,b,.88)}
 mob(M.boss[0],W-330,688,M.boss[2],true)
}
function addWorld(maps){
 Object.assign(maps[0],{lv:[4,8],mobs:['pear','bee'],boss:['pear','蜜梨谷守衛',1.88],desc:'果樹成林的山谷，蜜梨怪成群結隊',spawn(){fillMobs(this)},
  portals:[{x:60,to:8,at:3880,label:'嫩芽草原 Lv.1-4'},{x:4545,to:9,at:180,label:'毛線丘陵 Lv.8-12'}]})
 Object.assign(maps[0].npcs[0],{look:{kind:'persian',girl:1,cloth:'#5a8f4a',scarf:'#f2a03a',acc:'apron bow'}})
 Object.assign(maps[1],{lv:[12,16],mobs:['slime','wisp'],boss:['golem','沼澤石像王',1.35],desc:'月光下的濕地，發光蘑菇與幽靈出沒',spawn(){fillMobs(this)},
  portals:[{x:70,to:9,at:4060,label:'毛線丘陵 Lv.8-12'},{x:4140,to:10,at:180,label:'魚骨海灘 Lv.16-20'}]})
 Object.assign(maps[1].npcs[0],{look:{kind:'british',cloth:'#6a5a9a',scarf:'#ffb04a',acc:'potion straw'}})
 const L=(id,o)=>Object.assign(maps[id],o)
 const look=(id,a,b)=>{maps[id].npcs[0].look=a;maps[id].npcs[1].look=b}
 look(3,{kind:'warrior',job:'paladin',weapon:'sword'},{kind:'british',cloth:'#7a5a48',scarf:'#e8743a',acc:'band hammer apron'})
 look(4,{kind:'mage',job:'cryo',weapon:'staff'},{kind:'siamese',girl:1,cloth:'#4a7a8a',scarf:'#c8a0ff',acc:'glasses potion bow'})
 look(5,{kind:'archer',job:'hunter',weapon:'bow'},{kind:'tabby',girl:1,cloth:'#c86a4a',scarf:'#5aa85a',acc:'apron straw fish'})
 look(6,{kind:'thief',job:'assassin',weapon:'claw'},{kind:'black',cloth:'#5a3a78',scarf:'#5ad0d8',acc:'hood'})
 // 新職業的貓師父
 const M2=(id,n)=>maps[id].npcs.push({role:'job',...n})
 M2(4,{x:680,name:'波斯貓主教 白露',job:'priest',look:{kind:'priest',job:'bishop',girl:1},line:'受傷了嗎？過來，肉球給你摸摸，喵。'})
 M2(4,{x:1600,name:'緬因貓 森爺',job:'summoner',look:{kind:'summoner',job:'beastlord'},line:'森林裡的靈貓，只跟溫柔的貓做朋友。'})
 M2(4,{x:2350,name:'黑貓 夜嵐',job:'necro',look:{kind:'necro',job:'legion',girl:1},line:'別怕，骷髏貓只是比較瘦而已。'})
 M2(5,{x:2100,name:'虎斑船長 鐵鬚',job:'pirate',look:{kind:'pirate',job:'captain'},line:'喵哈哈！想出海嗎？先學會開槍！'})
 M2(6,{x:2100,name:'暹羅忍者 疾風',job:'ninja',look:{kind:'ninja',job:'jonin'},line:'……（從屋頂上看著你）'})
 maps[7]={name:'嫩芽村',sub:'初心者村莊',town:true,art:true,width:2900,start:640,filter:'',bg:'',style:'village',stone:1520,rift:2280,
  ladders:[[860,470],[1960,470],[1330,290,470]],stages:[[0,2900,688],[700,1060,470],[1820,2220,470],[1160,1680,470],[1220,1560,290]],
  portals:[{x:2830,to:8,at:160,label:'嫩芽草原 Lv.1-4'}],
  props:[{k:'lamp',x:420,y:688},{k:'lamp',x:1120,y:688},{k:'lamp',x:1720,y:688},{k:'lamp',x:2480,y:688},{k:'yarn',x:300,y:688,c:'#ff8fa3',s:26},{k:'yarn',x:1810,y:688,c:'#7fc8e8',s:20},{k:'yarn',x:1400,y:290,c:'#ffd24a',s:18},{k:'mill',x:2600,y:688}],
  npcs:[{x:900,name:'村長 老鬍',role:'talk',look:{kind:'elder',cloth:'#6a8a5a',scarf:'#c8603a',acc:'beard'},lines:[
    ['村長 老鬍','先到村子右邊的嫩芽草原練練手。想去別的地方，按 M 打開世界地圖，上面都標了建議等級。'],
    ['村長 老鬍','等你 Lv.10，就在霓虹貓街挑一位貓師父，總共有九種職業可以選。轉職以後，你也會變成一隻貓喔！']]},
   {x:1220,name:'雜貨店 咪咪',role:'shop',look:{kind:'persian',girl:1,cloth:'#e88aa0',scarf:'#ff7a92',acc:'apron bow can'},line:'貓罐頭剛到貨！打架前先帶幾罐吧。'},
   {x:1880,name:'橘子師傅',role:'talk',look:{kind:'warrior',job:'warrior',weapon:'sword'},lines:[
    ['橘子師傅','喵。Z 是連續揮砍，空中按住 ↓ 再按 Z 可以往下砸。X 翻滾時不會受傷。'],
    ['橘子師傅','裝備有五套：毛線、魚骨、鈴鐺、月光、貓王。同一套湊齊 2、4、6 件，會有額外加成。']]},
   {x:2380,name:'小豆',role:'talk',sc:.8,look:{kind:'cream',girl:1,cloth:'#7ab8e8',scarf:'#ff8fa3',acc:'bow'},lines:[['小豆','城門外面就是野外的島！每座島都標了建議等級，等級夠了再往下一座走。'],['小豆','打不過的時候先回主城補一補，按 M 可以看整個世界地圖喔！']]}],
  spawn(){}}
 const hunt=(id,o)=>{maps[id]={filter:'',bg:'',art:true,start:200,...o,spawn(){fillMobs(this)}}}
 hunt(8,{name:'嫩芽草原',sub:'Lv.1-4',lv:[1,4],style:'meadow',width:4000,mobs:['shroom','bee'],boss:['shroom','菇菇女王',1.9],desc:'軟綿綿的草地，新手第一站',
  ladders:[[760,450],[1900,460],[2850,440],[2060,250,460]],stages:[[0,4000,688],[560,1000,450],[1180,1560,330],[1720,2200,460],[1960,2420,250],[2640,3080,440],[3240,3560,320]],chests:[[2340,250],[3440,320]],
  portals:[{x:60,to:7,at:2720,label:'嫩芽村'},{x:3940,to:0,at:200,label:'蜜梨谷 Lv.4-8'}],npcs:[]})
 hunt(9,{name:'毛線丘陵',sub:'Lv.8-12',lv:[8,12],style:'yarn',width:4200,mobs:['yarn','button'],boss:['yarn','毛線大王',2.1],desc:'山是棉被縫的，石頭都是毛線球',
  ladders:[[620,460],[1660,440],[2720,470],[1500,240,440],[2900,260,470]],stages:[[0,4200,688],[420,860,460],[1000,1320,320],[1420,1860,440],[1360,1700,240],[2020,2400,330],[2540,3020,470],[2780,3200,260],[3400,3760,400]],chests:[[1420,240],[3100,260],[3660,400]],
  portals:[{x:60,to:0,at:4420,label:'蜜梨谷 Lv.4-8'},{x:4140,to:1,at:200,label:'月影沼澤 Lv.12-16'}],npcs:[]})
 hunt(10,{name:'魚骨海灘',sub:'Lv.16-20',lv:[16,20],style:'beach',width:4400,mobs:['crab','fish'],boss:['crab','巨鉗蟹王',2],ranged:1,desc:'沙灘上躺著巨大魚骨，海風有小魚乾味',
  ladders:[[780,470],[2000,450],[3080,460],[2160,250,450]],stages:[[0,4400,688],[560,1020,470],[1200,1580,350],[1780,2300,450],[2040,2460,250],[2700,3260,460],[3480,3860,340]],chests:[[2380,250],[1480,350],[3780,340]],
  portals:[{x:60,to:1,at:4020,label:'月影沼澤 Lv.12-16'},{x:4340,to:11,at:180,label:'鼠鼠礦坑 Lv.20-25'}],npcs:[{x:360,name:'漁夫 阿海',role:'shop',look:{kind:'tabby',cloth:'#f0c84a',scarf:'#4a8ac8',acc:'straw fish'},line:'要去礦坑？那裡黑得很，多帶幾罐罐頭。'}]})
 hunt(11,{name:'鼠鼠礦坑',sub:'Lv.20-25',lv:[20,25],style:'mine',width:4600,mobs:['rat','bat'],boss:['rat','鼠大王',2],ranged:1,desc:'老鼠們偷偷挖水晶的地下坑道',
  ladders:[[700,460],[1500,440],[2500,470],[3500,450],[1640,240,440],[3640,250,450]],stages:[[0,4600,688],[480,940,460],[1280,1780,440],[1500,1900,240],[2060,2360,320],[2320,2800,470],[2960,3240,330],[3340,3820,450],[3520,3940,250]],chests:[[1820,240],[3860,250],[3160,330]],
  portals:[{x:60,to:10,at:4220,label:'魚骨海灘 Lv.16-20'},{x:4540,to:12,at:180,label:'雪掌峰 Lv.25-30'}],npcs:[]})
 hunt(12,{name:'雪掌峰',sub:'Lv.25-30',lv:[25,30],style:'snow',width:4800,mobs:['snow','bunny'],boss:['snow','雪掌巨人',2.1],ranged:1,desc:'山頂有一枚巨大貓掌印的雪峰',
  ladders:[[820,460],[1900,450],[3000,470],[4000,440],[2060,240,450],[3160,260,470]],stages:[[0,4800,688],[600,1080,460],[1260,1600,330],[1680,2200,450],[1940,2340,240],[2560,2860,340],[2820,3340,470],[3040,3460,260],[3780,4220,440]],chests:[[2260,240],[3380,260],[4140,440]],
  portals:[{x:60,to:11,at:4420,label:'鼠鼠礦坑 Lv.20-25'}],npcs:[]})
}

// ---------- 地表材質 ----------
const WTHEME={
 village:null,meadow:null,
 yarn:{base:'#8a4458',stone:['#ffc4d0',['#f0a0b4','#e890a8','#f5b0bc'],'#b86078'],edge:'#9a4a62',speck:'#ffffff66',shade:['#6a2a40aa','#6a2a4033','#6a2a4000'],vine:['#c86a8a','#f28aa8','#ffb8c8'],lip:['#fff0d8','#f5cfa0','#c88a5a'],blade:['#d89a6a',['#f0c08a','#f8d0a0','#ecb880']],top:['#fffaf0','#ffe8c4','#f8d4a0'],tip:['#fff0d0','#f8dcb0','#ffffff99','#ffe4bc'],tuft:['#f29ab0','#ffc8d4'],ladder:['#e8a060','#8a4a2a','#fff0d0','#e0a870','#8a4a2a'],bush:['#8a3a5a','#c85a80','#e880a0'],sky:['#ffffff04','#fff0f522','#ffe0ea33']},
 beach:{base:'#b88a50',stone:['#f8dca0',['#e8c480','#eed08e','#e0b870'],'#b88a50'],edge:'#a87a44',speck:'#a8784433',shade:['#8a5a2a99','#8a5a2a33','#8a5a2a00'],vine:['#3a8a7a','#4ab0a0','#7ad0c0'],lip:['#fff4d0','#f5dca0','#c89a5a'],blade:['#d8b070',['#f0d498','#f5dca8','#e8c888']],top:['#fffcee','#fff0c8','#f5e0a8'],tip:['#fff4d0','#f0dca8','#ffffffaa','#f8e8c0'],tuft:['#4ab0a0','#8ad8c8'],ladder:['#c8955a','#6a4426','#ffeec8','#d8a868','#6a4426'],bush:['#1a6a7a','#2a8a98','#3aa8b0'],sky:['#ffffff04','#e0f8ff22','#fff4d833']},
 mine:{base:'#2a1e2a',stone:['#7a5a5a',['#5e4650','#684e54','#584250'],'#3a2a36'],edge:'#241822',speck:'#ffd87a33',shade:['#120a14dd','#120a1455','#120a1400'],vine:['#4a3a4a','#6a4a6a','#8a6a9a'],lip:['#c89a6a','#8a603a','#4a3226'],blade:['#5a3e2a',['#8a6240','#9a6e48','#7a5638']],top:['#e8c088','#b8875a','#94683e'],tip:['#c89a68','#a87c50','#ffe0a855','#b88a5a'],tuft:['#6a4a7a','#9a7ac0'],ladder:['#8a6038','#2e1c14','#e0b078','#9a6c40','#2e1c14'],bush:['#120c16','#221626','#302034'],sky:['#120a1404','#1e122033','#120a1455']},
 snow:{base:'#4a6a8a',stone:['#d8ecfa',['#a8c8e0','#b4d2e8','#9cbcd8'],'#5e82a6'],edge:'#547a9c',speck:'#ffffff88',shade:['#2a4a6a99','#2a4a6a33','#2a4a6a00'],vine:['#8ac0e0','#b8e0f5','#e0f5ff'],lip:['#ffffff','#e0f2ff','#90b8d8'],blade:['#b8d8f0',['#e8f6ff','#f4fbff','#d8ecfa']],top:['#ffffff','#f8fdff','#e4f4ff'],tip:['#ffffff','#e8f6ff','#ffffffcc','#f4fbff'],tuft:['#a8d0e8','#dcf0ff'],ladder:['#7a9ab8','#34506e','#f0faff','#9abcd8','#34506e'],bush:['#5a82a4','#86aeca','#b0d0e6'],sky:['#ffffff04','#e0f2ff22','#cfe8ff44']}}
function yarnBall(x0,y0,r,c){oval(x0,y0,r,r,c,0,shade(c,-.35),Math.max(2,r*.07));ctx.save();ctx.beginPath();ctx.arc(x0,y0,r*.96,0,7);ctx.clip();for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(x0-r*.5+i*r*.16,y0-r*.3,r*(.55+i*.16),r*(1+i*.05),.6,0,7);fill(null,i%2?shade(c,.35):shade(c,-.16),Math.max(1.4,r*.055))}for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x0+r*.7,y0+r*.7,r*(.5+i*.2),r*(.5+i*.2),0,0,7);fill(null,shade(c,.45),Math.max(1.4,r*.05))}ctx.restore()}
function bone(x0,y0,s,c='#fff8ea'){let k=shade(c,-.3);for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(x0+i*s*.34,y0-s*(.55-i*.07));ctx.quadraticCurveTo(x0+i*s*.34+s*.12,y0,x0+i*s*.34,y0+s*(.55-i*.07));fill(null,k,s*.13);fill(null,c,s*.08)}
 ctx.beginPath();ctx.moveTo(x0-s*.3,y0);ctx.lineTo(x0+s*2.1,y0);fill(null,k,s*.16);fill(null,c,s*.1);ctx.beginPath();ctx.moveTo(x0+s*2,y0);ctx.lineTo(x0+s*2.6,y0-s*.5);ctx.lineTo(x0+s*2.45,y0);ctx.lineTo(x0+s*2.6,y0+s*.5);ctx.closePath();fill(c,k,s*.04)
 ctx.beginPath();ctx.moveTo(x0-s*1.15,y0+s*.05);ctx.quadraticCurveTo(x0-s*.8,y0-s*.7,x0-s*.1,y0-s*.5);ctx.lineTo(x0-s*.1,y0+s*.5);ctx.quadraticCurveTo(x0-s*.8,y0+s*.6,x0-s*1.15,y0+s*.05);ctx.closePath();fill(c,k,s*.05);oval(x0-s*.62,y0-s*.12,s*.11,s*.13,k)}
const WDECO={
 yarn:(a,b,s)=>yarnBall(a,b+7,s*1.7,['#ff8fa3','#7fc8e8','#ffd24a','#b8a0f0'][Math.floor(R(0,4))]),
 beach:(a,b,s)=>{if(R()>.5){ctx.beginPath();ctx.moveTo(a,b+14);for(let i=0;i<=8;i++){let q=pi+i*pi/8;ctx.lineTo(a+cos(q)*s*1.9*(i%2?.86:1),b+14+sin(q)*s*2.4*(i%2?.86:1))}ctx.closePath();fill('#ffb8a8','#c86a5a',2)}else star(a,b+6,s*2.4,'#ff9a5a')},
 mine:(a,b,s)=>crystal(a,b+10,s*1.7,['#7af0ff','#c89aff','#ffd87a'][Math.floor(R(0,3))]),
 snow:(a,b,s)=>{oval(a,b+12,s*2.6,s*1.5,'#fff',0,'#a8cce4',1.5);oval(a+s*1.6,b+10,s*1.5,s*1.2,'#f0faff')}}

// ---------- 背景美術 ----------
// 貓耳屋：屋頂兩側有耳朵、門是貓掌形
function catHouse(X,Y,w,h,wall,roof){let k='#7a4a34'
 box(X-w/2,Y-h,w,h+4,8,wall,k,4);for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(X-w/2+4,Y-h+i*h/4);ctx.lineTo(X+w/2-4,Y-h+i*h/4);fill(null,shade(wall,-.1),2)}
 for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(X+s*w*.56,Y-h-h*.34);ctx.quadraticCurveTo(X+s*w*.6,Y-h-h*.98,X+s*w*.5,Y-h-h*1.02);ctx.quadraticCurveTo(X+s*w*.3,Y-h-h*.98,X+s*w*.1,Y-h-h*.72);ctx.closePath();fill(roof,k,4);ctx.beginPath();ctx.moveTo(X+s*w*.5,Y-h-h*.5);ctx.quadraticCurveTo(X+s*w*.53,Y-h-h*.86,X+s*w*.48,Y-h-h*.88);ctx.quadraticCurveTo(X+s*w*.36,Y-h-h*.84,X+s*w*.26,Y-h-h*.66);ctx.closePath();fill('#ffc4c0')}
 ctx.beginPath();ctx.moveTo(X-w*.66,Y-h+8);ctx.bezierCurveTo(X-w*.68,Y-h-h*.95,X+w*.68,Y-h-h*.95,X+w*.66,Y-h+8);ctx.quadraticCurveTo(X,Y-h-8,X-w*.66,Y-h+8);fill(roof,k,4)
 for(let r=0;r<3;r++)for(let i=-3+r;i<=3-r;i++){ctx.beginPath();ctx.arc(X+i*w*.165,Y-h-h*.13-r*h*.17,w*.075,0,pi);fill(null,shade(roof,-.18),3)}
 oval(X,Y-h*.0-h*.27,w*.15,h*.34,shade(roof,-.25),0,k,4);oval(X+w*.08,Y-h*.26,3.4,3.4,'#ffd24a')
 for(let s of [-1,1]){oval(X+s*w*.31,Y-h*.55,w*.1,h*.17,'#fff0b0',0,k,3.5);ctx.beginPath();ctx.moveTo(X+s*w*.31,Y-h*.72);ctx.lineTo(X+s*w*.31,Y-h*.38);ctx.moveTo(X+s*w*.21,Y-h*.55);ctx.lineTo(X+s*w*.41,Y-h*.55);fill(null,k,2.5);box(X+s*w*.31-w*.12,Y-h*.37,w*.24,9,4,'#a8693a',k,2.5);for(let i=-2;i<3;i++)oval(X+s*w*.31+i*w*.045,Y-h*.38,5,5,['#ff8fa3','#ffd24a','#fff'][Math.abs(i)])}
 pawShape(X,Y-h-h*.42,w*.085,'#fff4e0')}
function puff(X,Y,s,c='#ffffffee'){for(let [a,b,r] of [[-1.5,.2,.7],[-.7,-.25,.95],[.3,-.4,1.1],[1.2,-.05,.8],[0,.3,1]])oval(X+a*s,Y+b*s,r*s,r*s*.72,c)}
function hillsQ(y0,a,fr,c,sd,w,st){ctx.beginPath();ctx.moveTo(0,900);for(let i=0;i<=w;i+=12)ctx.lineTo(i,y0-a*(.5+.5*sin(i*fr+sd)));ctx.lineTo(w,900);ctx.closePath();fill(c);if(st){ctx.setLineDash([18,14]);ctx.beginPath();for(let i=0;i<=w;i+=12)ctx.lineTo(i,y0+14-a*(.5+.5*sin(i*fr+sd)));fill(null,st,4);ctx.setLineDash([])}}
function treeB(X,Y,s,c,tr='#8a5a3a'){box(X-s*.13,Y-s*1.1,s*.26,s*1.15,6,tr,shade(tr,-.3),3);for(let [a,b,r] of [[-.5,-1.2,.5],[.5,-1.2,.5],[0,-1.65,.62],[0,-1.15,.55]])oval(X+a*s,Y+b*s,r*s,r*s*.9,c,0,shade(c,-.22),3);oval(X-s*.2,Y-s*1.8,s*.24,s*.16,shade(c,.3),-.4)}
const WART={
 village:{far(w){skyGrad(['#6cc4f5','#a8e0ff','#e6f8ff','#fff6dc']);for(let i=0;i<w;i+=330)puff(i+hash(i)*160,130+hash(i+1)*150,44);hillsQ(560,110,.0034,'#a8dca0',1,w);hillsQ(640,80,.0052,'#7cc878',4,w)},
  mid(w){hillsQ(690,40,.004,'#5cb060',2,w);let P=[['#fff0d4','#f08a5a'],['#ffe4e0','#e8708a'],['#e8f4e0','#5aa8c8'],['#fff4d8','#e8b040']];for(let i=0,k=0;i<w+200;i+=390,k++){treeB(i+30,712,86+hash(i)*30,['#7cc85a','#94d468','#ffb4c4'][k%3]);let [a,b]=P[k%4];catHouse(i+215,712,190,158,a,b)}
   for(let i=0;i<w;i+=46)box(i,650,12,52,4,'#fff4e0','#c89a6a',2);ctx.beginPath();ctx.moveTo(0,668);ctx.lineTo(w,668);fill(null,'#fff4e0',7)}},
 meadow:{far(w){skyGrad(['#5cbcf0','#98dcff','#dcf6ff','#f8ffe4']);for(let i=0;i<w;i+=300)puff(i+hash(i)*180,110+hash(i+1)*190,40+hash(i+2)*18);hillsQ(540,150,.0026,'#b4e4a0',0,w);hillsQ(630,100,.0045,'#8cd47c',3,w)},
  mid(w){for(let i=0;i<w;i+=420){let X=i+120+hash(i)*120,s=.8+hash(i+3)*.5;ctx.beginPath();ctx.moveTo(X,720);ctx.quadraticCurveTo(X-14,560,X+6,500-60*s);fill(null,'#4a9a3e',18);fill(null,'#6cbc50',11);let y0=500-60*s;for(let q of [-1,1]){ctx.beginPath();ctx.moveTo(X+6,y0+8);ctx.bezierCurveTo(X+q*50*s,y0-90*s,X+q*170*s,y0-70*s,X+q*180*s,y0+6);ctx.bezierCurveTo(X+q*120*s,y0+34*s,X+q*50*s,y0+34*s,X+6,y0+8);fill(q<0?'#82d050':'#a4e468','#4a9a3e',4)}treeB(i+330,716,60+hash(i+7)*40,['#7cc85a','#ffd0dc','#94d468'][Math.floor(hash(i)*3)])}
   hillsQ(706,30,.006,'#66bc5c',1,w);for(let i=0;i<w;i+=70){let X=i+hash(i)*50,c=['#ff9ab0','#ffd24a','#fff','#b8a0ff'][Math.floor(hash(i+5)*4)];for(let k=0;k<5;k++)oval(X+cos(k*1.26)*8,688+hash(i)*14+sin(k*1.26)*8,6,6,c);oval(X,688+hash(i)*14,4.5,4.5,'#ffb03a')}}},
 yarn:{far(w){skyGrad(['#c8b0f0','#f0c4e4','#ffe0e4','#fff4e0']);for(let i=0;i<w;i+=340)puff(i+hash(i)*150,130+hash(i+1)*170,42,'#fff8fcdd');hillsQ(550,150,.003,'#e8b4d8',1,w,'#fff0f8aa');hillsQ(640,110,.0046,'#f0a0b8',4,w,'#fff0f8cc')},
  mid(w){for(let i=0;i<w;i+=470){let X=i+140,c=['#ff8fa3','#7fc8e8','#ffd24a','#a88cf0'][Math.floor(hash(i)*4)],r=84+hash(i+1)*60;for(let q of [-1,1]){ctx.save();ctx.translate(X,700-r);ctx.rotate(q*.5);box(-7,-r*1.9,14,r*2.4,7,'#d8a868','#8a5a34',3);oval(0,-r*1.9,15,15,'#ff9a7a',0,'#8a5a34',3);ctx.restore()}yarnBall(X,714-r,r,c);let X2=i+350;for(let k=0;k<4;k++)oval(X2,700-k*56,54-k*9,34,['#f2788c','#fff0e0'][k%2],0,'#a84a62',3);yarnBall(X2,700-4*54,26,'#ffd24a')}hillsQ(712,34,.005,'#e88aa6',2,w,'#fff4f8cc')}},
 beach:{far(w){skyGrad(['#3aa8e8','#7cd0f8','#c8f0ff','#fff4d8']);oval(w*.76,170,64,64,'#fff8d0',0);for(let i=0;i<w;i+=360)puff(i+hash(i)*190,130+hash(i+1)*120,40);box(0,470,w,430,0,grad(470,260,'#3ab8d8','#7ce0e4'));for(let i=0;i<w;i+=90)for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(i+k*37%90,500+k*44,22,.2,pi-.2);fill(null,'#ffffff77',4)}
   let X=w*.32;box(X-26,300,52,190,6,'#fff','#a85a4a',4);for(let k=0;k<3;k++)box(X-26,330+k*56,52,26,0,'#f06a5a');box(X-34,268,68,36,8,'#ffe48a','#a85a4a',4);for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(X+s*36,270);ctx.lineTo(X+s*28,226);ctx.lineTo(X+s*4,252);ctx.closePath();fill('#f06a5a','#a85a4a',4)}ctx.beginPath();ctx.arc(X,272,36,pi,0);ctx.closePath();fill('#f06a5a','#a85a4a',4)},
  mid(w){hillsQ(690,40,.005,'#f5dca0',1,w);for(let i=0;i<w;i+=560){let X=i+110;ctx.beginPath();ctx.moveTo(X,714);ctx.quadraticCurveTo(X+24,560,X+76,430);fill(null,'#8a5a34',32);fill(null,'#c89058',22);for(let k=0;k<6;k++){let q=-pi*.05-k*pi*.18;ctx.beginPath();ctx.moveTo(X+76,430);ctx.quadraticCurveTo(X+76+cos(q)*90,430+sin(q)*90-34,X+76+cos(q)*160,430+sin(q)*100+34);ctx.quadraticCurveTo(X+76+cos(q)*80,430+sin(q)*70+4,X+76,430);fill(k%2?'#4ab868':'#6cd07c','#2a7a48',3)}for(let k of [-1,1])oval(X+76+k*13,446,12,12,'#8a5a34');bone(X+290,628,74)}}},
 mine:{far(w){skyGrad(['#1e1426','#33203a','#4a2e44','#5a3a48']);for(let i=0;i<w;i+=130){let h=90+hash(i)*150;ctx.beginPath();ctx.moveTo(i-20,-5);ctx.lineTo(i+50,h);ctx.lineTo(i+130,-5);ctx.closePath();fill('#241830')}for(let i=0;i<w;i+=190){let X=i+hash(i)*120,Y=300+hash(i+2)*260,c=['#7af0ff','#c89aff','#ffd87a'][Math.floor(hash(i+4)*3)];glow(X,Y,90,c+'55');for(let k of [-1,0,1]){ctx.save();ctx.translate(X,Y+20);ctx.rotate(k*.5);ctx.beginPath();ctx.moveTo(0,-54+Math.abs(k)*16);ctx.lineTo(10,-20);ctx.lineTo(6,8);ctx.lineTo(-6,8);ctx.lineTo(-10,-20);ctx.closePath();fill(c+'cc','#ffffff66',2);ctx.restore()}}hillsQ(660,120,.006,'#2e1e34',2,w)},
  mid(w){for(let i=0;i<w;i+=440){let X=i+60;for(let s of [0,250])box(X+s,250,34,470,4,'#8a5e38','#3a2418',4);box(X-24,226,332,38,6,'#a87444','#3a2418',4);for(let s of [0,1]){ctx.save();ctx.translate(X+(s?250:34),300);ctx.rotate(s?-.8:.8);box(-8,-40,16,90,3,'#8a5e38','#3a2418',3);ctx.restore()}box(X+128,264,5,46,0,'#3a2418');oval(X+130,326,17,21,'#ffe08a',0,'#6a4426',4);glow(X+130,326,130,'#ffc85a55')
    let c=X+330;box(c-10,606,120,62,8,'#7a7488','#2e2430',4);for(let k=0;k<5;k++){let q=c+6+k*22;ctx.beginPath();ctx.moveTo(q-14,608);ctx.lineTo(q,564-hash(i+k)*22);ctx.lineTo(q+14,608);ctx.closePath();fill(['#7af0ff','#c89aff','#ffd87a'][k%3],'#fff8',2)}for(let k of [14,86])oval(c+k,672,16,16,'#4a4254',0,'#2e2430',4)}box(0,684,w,9,0,'#8a8298','#2e2430',2);for(let i=0;i<w;i+=44)box(i,692,26,10,2,'#6a4628')}},
 snow:{far(w){skyGrad(['#3a5aa8','#7a9ae0','#c0d8f8','#f4f0ff']);for(let k=0;k<3;k++){ctx.globalAlpha=.25;ctx.beginPath();ctx.moveTo(0,130+k*46);for(let i=0;i<=w;i+=20)ctx.lineTo(i,130+k*46+sin(i*.005+k)*46);for(let i=w;i>=0;i-=20)ctx.lineTo(i,40+k*46+sin(i*.005+k)*46);ctx.closePath();fill(['#8affd8','#a8c8ff','#e0a8ff'][k]);ctx.globalAlpha=1}
   for(let i=-100;i<w;i+=430){let X=i+215,h=290+hash(i+9)*90,Y=640;ctx.beginPath();ctx.moveTo(X-260,Y);ctx.lineTo(X-96,Y-h*.86);ctx.lineTo(X-62,Y-h*1.04);ctx.lineTo(X-26,Y-h*.84);ctx.quadraticCurveTo(X,Y-h*.8,X+26,Y-h*.84);ctx.lineTo(X+62,Y-h*1.04);ctx.lineTo(X+96,Y-h*.86);ctx.lineTo(X+260,Y);ctx.closePath();fill('#8cb0dc','#6a90c0',4);ctx.beginPath();ctx.moveTo(X-134,Y-h*.62);ctx.lineTo(X-96,Y-h*.86);ctx.lineTo(X-62,Y-h*1.04);ctx.lineTo(X-26,Y-h*.84);ctx.quadraticCurveTo(X,Y-h*.8,X+26,Y-h*.84);ctx.lineTo(X+62,Y-h*1.04);ctx.lineTo(X+96,Y-h*.86);ctx.lineTo(X+134,Y-h*.62);for(let k=5;k>=-5;k--)ctx.lineTo(X+k*26,Y-h*(k%2?.52:.64));ctx.closePath();fill('#fff');pawShape(X,Y-h*.32,30,'#ffffffaa')}hillsQ(660,60,.004,'#b8d4f0',1,w)},
  mid(w){hillsQ(692,40,.005,'#e4f2ff',2,w);for(let i=0;i<w;i+=180){let X=i+60+hash(i)*60,s=80+hash(i+1)*70;box(X-9,700-s*.3,18,s*.32,3,'#7a5a4a','#4a3630',3);for(let k=0;k<3;k++){let y0=700-s*.25-k*s*.52,r=s*(.62-k*.15);ctx.beginPath();ctx.moveTo(X-r,y0);ctx.lineTo(X,y0-s*.8);ctx.lineTo(X+r,y0);ctx.quadraticCurveTo(X,y0+s*.14,X-r,y0);fill('#4a8a9a','#2a5a72',3);ctx.beginPath();ctx.moveTo(X-r*.62,y0-s*.3);ctx.lineTo(X,y0-s*.8);ctx.lineTo(X+r*.62,y0-s*.3);ctx.lineTo(X+r*.3,y0-s*.38);ctx.lineTo(X,y0-s*.26);ctx.lineTo(X-r*.3,y0-s*.38);ctx.closePath();fill('#fff')}if(i%720===0)catHouse(X+110,712,120,100,'#c89468','#fff')}}}}
// 地圖氛圍粒子；回傳 true 表示已處理
function worldAmbient(t){if(typeof worldAmbient2==='function'&&worldAmbient2(t))return true;let S=maps[mapId].style,vg=(c,a)=>{let v=ctx.createRadialGradient(VW/2,450,420,VW/2,450,VW*.62);v.addColorStop(0,c+'00');v.addColorStop(1,c+a);box(0,0,VW,900,0,v)}
 if(S==='village'||S==='meadow'){for(let i=0;i<22;i++){let a=(i*271+t*(20+i%4*7))%(VW+100)-50,b=(i*127+t*(14+i%3*7))%820;ctx.save();ctx.translate(a+sin(t+i)*24,b);ctx.rotate(t*1.4+i);oval(0,0,7,3.4,i%2?'#ffffffd0':'#c4f08acc');ctx.restore()}return true}
 if(S==='yarn'){for(let i=0;i<16;i++){let a=(i*311+t*(16+i%4*6))%(VW+100)-50,b=(i*167+sin(t*.8+i)*40+t*9)%760;oval(a,b,6,6,['#ff8fa3aa','#7fc8e8aa','#ffd24aaa'][i%3]);ctx.beginPath();ctx.moveTo(a,b);ctx.bezierCurveTo(a-20,b+14,a-30,b-14,a-52,b+sin(t*2+i)*8);fill(null,['#ff8fa388','#7fc8e888','#ffd24a88'][i%3],2)}return true}
 if(S==='beach'){for(let i=0;i<9;i++){let a=(i*431+t*(34+i%3*10))%(VW+200)-100,b=120+(i*83)%260+sin(t+i)*16,f=sin(t*5+i)*9;ctx.beginPath();ctx.moveTo(a-17,b-f);ctx.quadraticCurveTo(a-7,b-9,a,b);ctx.quadraticCurveTo(a+7,b-9,a+17,b-f);fill(null,'#ffffffdd',3.6)}return true}
 if(S==='mine'){ctx.save();ctx.translate(-viewOffset,0);ctx.globalCompositeOperation='lighter';for(let [lx,ly,s,c] of lamps)if(lx>viewOffset-100&&lx<viewOffset+VW+100)glow(lx,ly,s*3*(.8+.2*sin(t*2+lx)),c+'55');ctx.restore();for(let i=0;i<26;i++){let a=(i*263+sin(t*.5+i)*50)%VW,b=(i*151+t*(8+i%4*4))%880;oval(a,b,2,2,'#ffe0a888')}vg('#0a0410','aa');return true}
 if(S==='snow'){for(let i=0;i<80;i++){let a=(i*197+sin(t*.8+i)*40+t*26)%(VW+60)-30,b=(i*311+t*(60+i%5*22))%920-10,r=2+i%4;oval(a,b,r,r,'#ffffffdd')}vg('#6a90c8','55');return true}
}

// ---------- 主線：依序討伐每張狩獵場的王；先打後面的也算數 ----------
let bosses={}
const INTRO=[['村長 老鬍','喵，你醒啦！歡迎來到貓咪住的嫩芽村。最近各地的動物和植物都變得好兇，聽說是山頂那隻「大貓」睡不好，做了惡夢。'],['村長 老鬍','從村子右邊出去就是嫩芽草原。按 M 可以打開世界地圖，每張地圖都標了等級，想去哪裡自己挑。'],['村長 老鬍','先去草原打倒菇菇女王吧。要買貓罐頭或強化裝備，就到雜貨店找咪咪。']]
const STORY=[
 {map:8,boss:'菇菇女王',lines:[['菇菇女王','咕……我剛剛……好像做了一個很長的夢……'],['旁白','草原安靜下來了。往東走是蜜梨谷。']]},
 {map:0,boss:'蜜梨谷守衛',lines:[['梅拉','守衛醒過來了！果樹也不再枯掉。'],['梅拉','你也快 Lv.10 了吧？用世界地圖去職業主城，貓師父們在等你。']]},
 {map:9,boss:'毛線大王',lines:[['毛線大王','滾……滾不動了……線頭……被誰拉走了……'],['旁白','一條銀色的毛線，一路延伸到月影沼澤。']]},
 {map:1,boss:'沼澤石像王',lines:[['沼澤石像王','……瘴氣……不是……從我這裡來的……'],['沼澤石像王','……順著海風……你會聽見打呼聲……']]},
 {map:10,boss:'巨鉗蟹王',lines:[['漁夫 阿海','你把蟹王打醒了？好傢伙！打呼聲是從礦坑後面的雪山傳來的。']]},
 {map:11,boss:'鼠大王',lines:[['鼠大王','吱！我們挖水晶，是想幫大貓做一盞小夜燈……'],['鼠大王','拿去吧。牠就睡在雪掌峰上。']]},
 {map:12,boss:'雪掌巨人',lines:[['雪掌巨人','……小夜燈……好亮……呼嚕……呼嚕……'],['旁白','山頂傳來安穩的呼嚕聲。第一章「大貓的惡夢」完。雪掌峰右邊的傳送門通往雲海大陸（Lv.30 以上）。']]}]
function quest(){let S=STORY.find(s=>!bosses[s.map]);return S?maps[S.map].name+'・打倒'+S.boss:'第一章完成！去挑戰時光貓洞'}
function bossKill(){if(mapId===21&&diff&&!dwin[diff]){dwin[diff]=1;save();setTimeout(()=>{if(!modal)say([['旁白',diff===1?'你打倒了惡夢難度的夢魘大貓！地獄難度解鎖了。':'你征服了地獄難度！現在你是真正的貓咪勇者。']])},1400)}
 let S=STORY.find(s=>s.map===mapId);if(!S||bosses[mapId])return;bosses[mapId]=1;save();setTimeout(()=>{if(!modal)say(S.lines)},1200)}

// ---------- 世界地圖 ----------
const POS={7:[9,66],8:[20,47],0:[32,68],9:[43,43],1:[55,66],10:[67,42],11:[79,65],12:[90,34],5:[25,23],3:[45,82],4:[56,20],6:[69,85]}
const TOWNJOB={7:'新手起點',5:'弓箭手、海盜轉職',3:'劍士轉職',4:'法師、牧師、召喚師、死靈法師轉職',6:'盜賊、忍者轉職'}
let wsel=null
const fitOf=M=>{let [a,b]=lvOf(M);return level<a-2?['hard','危險']:level>b+3?['easy','太簡單']:level>=a&&level<=b?['fit','最適合']:['ok','可挑戰']}
let wreg=null
const R1=[8,0,9,1,10,11,12]
const SVG2='<svg viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true"><rect width="1000" height="520" fill="#8ac8f0"/><g fill="#ffffff" opacity=".9"><ellipse cx="120" cy="90" rx="90" ry="26"/><ellipse cx="520" cy="60" rx="120" ry="28"/><ellipse cx="860" cy="120" rx="100" ry="26"/><ellipse cx="300" cy="470" rx="140" ry="30"/><ellipse cx="760" cy="480" rx="160" ry="30"/></g><g stroke="#8aa0c8" stroke-width="8"><ellipse cx="100" cy="330" rx="80" ry="40" fill="#c8eab0"/><ellipse cx="220" cy="200" rx="70" ry="36" fill="#d8dee8"/><ellipse cx="330" cy="370" rx="80" ry="40" fill="#f8dca0"/><ellipse cx="450" cy="230" rx="76" ry="38" fill="#7a4a4a"/><ellipse cx="560" cy="110" rx="80" ry="36" fill="#ffffff"/><ellipse cx="640" cy="370" rx="80" ry="40" fill="#7ac0d8"/><ellipse cx="760" cy="230" rx="76" ry="38" fill="#5a5070"/><ellipse cx="860" cy="380" rx="76" ry="38" fill="#c8e8ff"/><ellipse cx="910" cy="140" rx="70" ry="36" fill="#4a3a8a"/></g></svg>'
function travelHTML(){
 if(FIELDS_OFF&&(wreg===2||wreg===3))wreg=1
 if(wreg===4)return win('世界地圖','特殊副本',dgTravelHTML(),'',WTABS)
 if(wreg===3)return win('世界地圖','每日懸賞與世界王','<div class=bpanel>'+wbHTML()+bountyHTML()+'</div>','',WTABS)
 let reg=wreg||(HUNT2.includes(mapId)||level>=30&&!TOWNS.includes(mapId)&&!R1.includes(mapId)?2:1),list=reg===2?HUNT2:R1
 let id=wsel??(list.find(i=>level>=maps[i].lv[0]&&level<=maps[i].lv[1])??(reg===2?(level>=120?21:13):(level>30?12:8)));if(dmField(id))id=TOWNS.includes(mapId)?mapId:lastTown;let M=maps[id]
 let line=list.map((v,i)=>(i?'L':'M')+POS[v][0]*10+' '+POS[v][1]*5.2).join('')
 let svg=reg===2?SVG2.replace('</svg>','<path d="'+line+'" fill="none" stroke="#ffffff" stroke-width="7" stroke-dasharray="4 18" stroke-linecap="round"/></svg>'):'<svg viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true"><rect width="1000" height="520" fill="#a8def0"/><path d="M20 330C0 190 130 60 270 70C400 20 520 50 610 60C760 20 930 60 975 170C1000 290 960 400 850 420C760 500 640 480 560 470C430 510 300 480 220 440C120 460 30 430 20 330Z" fill="#fff4d8" stroke="#e8c890" stroke-width="10"/><path d="M40 330C40 210 140 90 280 95C360 90 380 300 330 420C200 430 60 420 40 330Z" fill="#c4e8a4"/><path d="M360 120C440 100 500 130 510 230C500 330 420 330 380 300Z" fill="#ffd0dc"/><path d="M500 260C580 230 640 280 630 380C600 440 520 440 490 390Z" fill="#a8c8c0"/><path d="M610 130C700 90 760 160 740 270C700 300 630 280 610 220Z" fill="#ffe8b0"/><path d="M730 270C820 240 890 290 870 390C810 430 740 410 730 350Z" fill="#c8b0c4"/><path d="M820 100C900 70 960 120 955 220C930 290 850 260 820 210Z" fill="#eaf6ff"/><path d="M'+POS[7][0]*10+' '+POS[7][1]*5.2+line.replace('M','L')+'" fill="none" stroke="#b87a4a" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round"/></svg>'
 let node=i=>{let m=maps[i],h=!!m.lv,f=h?fitOf(m)[0]:'town';return '<button class="wn '+f+(i===id?' on':'')+(i===mapId?' here':'')+(wbNow().active&&wbNow().map===i&&!wbDone[wbNow().id]?' wb':'')+'" style="left:'+POS[i][0]+'%;top:'+POS[i][1]+'%" data-wsel="'+i+'"><i>'+(h?m.lv[0]+'-'+m.lv[1]:'城')+'</i><b>'+m.name+'</b></button>'}
 let info
 if(M.lv){let [f,ft]=fitOf(M),sets=[...new Set([setAt(lvOf(M)[0]),setAt(lvOf(M)[1]+2)])]
  let BU=UNIQUES.find(u=>u.boss===id);info='<h3>'+M.name+'</h3>'+diffHTML()+'<p class="lvb '+f+'">Lv.'+lvOf(M).join('–')+'　'+ft+'</p><p class="note">'+M.desc+'</p><ul><li><span>怪物</span><b>'+M.mobs.map(k=>kinds[k].n).join('、')+'</b></li><li><span>王</span><b>'+M.boss[1]+(bosses[id]?'　✓':'')+'</b></li>'+(BU?'<li><span>專屬</span><b class=bu>'+BU.name+'</b></li>':'')+'<li><span>掉落</span><b>'+sets.map(s=>SETS[s].n).join('、')+'套裝</b></li></ul>'+(f==='easy'?'<p class="note">等級超出太多，經驗會減少。</p>':f==='hard'?'<p class="note">怪物比你強很多，小心一點。</p>':'')}
 else info='<h3>'+M.name+'</h3><p class="lvb town">'+M.sub+'</p><p class="note">'+TOWNJOB[id]+'。有商店、傳送石和時光貓洞。</p><ul>'+(M.npcs||[]).map(n=>'<li><span>'+(n.role==='job'?'轉職':n.role==='shop'?'商店':'村民')+'</span><b>'+n.name+'</b></li>').join('')+'</ul>'
 let body='<div class="world"><div class="wmap">'+svg+(reg===2?HUNT2:[...TOWNS,...R1]).filter(i=>!dmField(i)).map(node).join('')+'</div><div class="winfo">'+info+(id===mapId?'<button class="cta" disabled>目前位置</button>':'<button class="cta" data-travel="'+id+'">前往</button>')+'</div></div>'
 return win('世界地圖',FIELDS_OFF?'主城之間可以自由傳送。練功請找各主城的<b>遠征隊長</b>':'目前 Lv.<b>'+level+'</b>，想去哪裡自己選',body,'',WTABS)}
const WTABS=[['w1','貓咪島 Lv.1-30'],['w2','雲海大陸 Lv.30-120'],['w3','每日懸賞'],['w4','特殊副本']]
function travelClick(b){let d=b.dataset
 if(bountyClick(d))return true
 if(d.tab==='w1'||d.tab==='w2'||d.tab==='w3'||d.tab==='w4'){wreg=+d.tab[1];wsel=null;sfx('ok');display();return true}
 if(d.wsel!=null){wsel=+d.wsel;sfx('ok');display();return true}
 if(d.diff!=null){setDiff(+d.diff);sfx('ok');display();return true}
 if(d.travel==null)return false
 let id=+d.travel;if(!maps[id])return true;wsel=null;openPanel('');sfx('portal');flash('#fff4e0',.5);loadMap(id);return true}
