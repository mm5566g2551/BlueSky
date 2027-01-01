// 角色與怪物改為 2D Q 版繪製（hero.js），不再使用 3D 場景
const pi=Math.PI,sin=Math.sin,cos=Math.cos
const scene={remove(o){removeMob3D(o)}}
let pick=0

// 楓之谷/RO 式小比例：角色與怪物的畫面縮放
const PS=.52,MS=.72
const maps=[
 {name:'蜜梨谷',sub:'風車小徑',width:4600,start:480,filter:'',dust:'#fffcdac9',style:'valley',rift:280,
  ladders:[[140,444],[1484,421],[2270,477],[3240,393],[4180,435],[330,240,444],[2420,205,477]],
  stages:[[0,4600,688],[0,382,444],[1090,1600,421],[1710,2110,298],[2170,2590,477],[2760,3400,393],[3510,3890,270],[4060,4520,435],[240,720,240],[2300,2720,205]],
  chests:[[600,240],[2640,205],[3820,270]],
  portals:[{x:4545,to:1,at:200,label:'月影沼澤（建議 Lv.5）'},{x:60,to:5,at:2420,label:'風語原（弓箭手之城）'}],
  npcs:[{x:650,name:'梅拉',role:'shop',line:'蜜梨谷的果子都靠你守護了，需要什麼儘管說。',robe:'#5a8f4a',hair:'#e9dcc4'}],
  spawn(){
   mob('pear',850,688,1);mob('pear',1075,688,.83);mob('pear',1300,688,1.11);mob('pear',278,444,.79);mob('pear',1195,421,.88)
   for(let a of [1570,1790,1980,2230,2520,2790,2980,3190,3430,3620,3820,4020])mob('pear',a,688,.85+sin(a)*.15)
   for(let [l,r,b] of stages.slice(3,8)){mob('pear',l+100,b,.83);mob('pear',r-83,b,.88)}
   mob('pear',440,240,.85);mob('pear',560,240,.9);mob('pear',2470,205,.9);mob('pear',2560,205,.85)
   for(let a of [960,1450,2000,2650,3150,3700])for(let j=0;j<4;j++)mob('pear',a+j*42,688,.62,false,true)
   mob('pear',4300,688,1.88,true)
  }},
 {name:'月影沼澤',sub:'螢火濕地',width:4200,start:200,filter:'',style:'swamp',rift:560,bg:'hue-rotate(45deg) saturate(.75) brightness(.5)',dust:'#d4ff8ee0',
  ladders:[[420,450],[1520,470],[2760,455],[620,215,450],[2300,150,330]],
  stages:[[0,4200,688],[260,720,450],[880,1240,300],[1380,1900,470],[2050,2480,330],[2600,3150,455],[3300,3700,300],[480,860,215],[2150,2560,150]],
  chests:[[780,215],[2480,150],[3600,300]],
  portals:[{x:70,to:0,at:4470,label:'蜜梨谷'},{x:4140,to:6,at:160,label:'霓影巷（盜賊之城）'}],
  npcs:[{x:330,name:'旅商 托比',role:'shop',line:'沼澤裡的好東西多，危險也多。罐頭帶夠了沒？',robe:'#6a5a9a',hair:'#3b3350'}],
  spawn(){
   for(let a of [620,980,1300,1700,2100,2500,2900,3250])mob(a%2?'wisp':'slime',a,688,.9+sin(a)*.12)
   for(let [l,r,b] of stages.slice(1,7)){mob('wisp',l+110,b,.85);mob('slime',r-90,b,.9)}
   mob('wisp',560,215,.85);mob('slime',700,215,.9);mob('slime',2230,150,.9);mob('wisp',2380,150,.85)
   for(let a of [800,1250,1850,2350,2900,3400])for(let j=0;j<4;j++)mob(j%2?'slime':'wisp',a+j*44,688,.66,false,true)
   mob('golem',3950,688,1.35,true)
  }},
 {name:'時光貓洞',sub:'貓洞',width:1600,start:800,filter:'',style:'rift',bg:'hue-rotate(235deg) saturate(1.3) brightness(.3) blur(1.5px)',
  ladders:[[300,470],[1300,470],[800,270]],
  stages:[[0,1600,688],[100,520,470],[1080,1500,470],[560,1040,270]],
  spawn(){}},
 {name:'鋼岩要塞',sub:'劍士之城',town:true,width:2600,start:1120,filter:'',style:'rock',bg:'',rift:2380,stone:1700,
  ladders:[[620,470],[1980,470]],stages:[[0,2600,688],[420,860,470],[1780,2220,470],[1040,1560,300]],
  portals:[],props:[{k:'torch',x:300,y:688},{k:'torch',x:980,y:688},{k:'torch',x:1620,y:688},{k:'torch',x:2280,y:688},{k:'torch',x:1100,y:300},{k:'torch',x:1500,y:300}],
  npcs:[{x:1300,name:'橘貓師父 葛倫',role:'job',job:'warrior',girl:false,hair:'#5a3a2a',top:'#8a3a2a',trim:'#e8c060',weapon:'sword',wcol:'#e8c060',line:'想拿劍？先學會挨打，喵。'},{x:860,name:'灰貓鐵匠 布蘭',role:'shop',girl:false,hair:'#3a2a1a',top:'#6a5a4a',weapon:'sword',line:'好刀要配好爪。強化交給我，喵。'}],
  spawn(){}},
 {name:'星語之森',sub:'法師之城',town:true,width:2600,start:1120,filter:'',style:'arcane',bg:'',rift:220,stone:900,
  ladders:[[560,470],[2040,470]],stages:[[0,2600,688],[380,760,470],[1840,2240,470],[1080,1520,290]],
  portals:[],props:[{k:'orb',x:420,y:430},{k:'orb',x:700,y:420},{k:'orb',x:1200,y:250},{k:'orb',x:1400,y:240},{k:'orb',x:1900,y:420},{k:'orb',x:2200,y:430},{k:'lamp',x:600,y:688,c:'#9ef0ff'},{k:'lamp',x:1700,y:688,c:'#c8a0ff'}],
  npcs:[{x:1300,name:'布偶貓師父 露娜',role:'job',job:'mage',hair:'#c8d8ff',top:'#3a3a8a',trim:'#d8c8ff',weapon:'staff',wcol:'#c8a0ff',line:'星星會回答豎起耳朵的貓。'},{x:1700+180,name:'暹羅藥師 茉莉',role:'shop',hair:'#7a5a9a',top:'#4a6a5a',line:'月光熬的貓罐頭，今天特價。'}],
  spawn(){}},
 {name:'風語原',sub:'弓箭手之城',town:true,width:2600,start:1120,filter:'',style:'valley',bg:'',rift:200,stone:1700,
  ladders:[[700,460],[1900,460]],stages:[[0,2600,688],[520,960,460],[1700,2140,460],[1100,1500,280]],
  portals:[{x:2540,to:0,at:120,label:'蜜梨谷'}],props:[{k:'mill',x:420,y:688},{k:'mill',x:2260,y:688},{k:'lamp',x:1000,y:688},{k:'lamp',x:1600,y:688}],
  npcs:[{x:1300,name:'三花貓師父 席爾',role:'job',job:'archer',girl:false,hair:'#8ac868',top:'#3a6a3a',trim:'#f0e0a0',weapon:'bow',wcol:'#c8a060',line:'豎起鬍鬚，風會告訴你箭往哪飛。'},{x:900,name:'虎斑商店 波莉',role:'shop',hair:'#d8a060',top:'#c86a4a',line:'毛線、罐頭、小魚乾，應有盡有！'}],
  spawn(){}},
 {name:'霓影巷',sub:'盜賊之城',town:true,width:2600,start:1120,filter:'',style:'street',bg:'',rift:2380,stone:1800,
  ladders:[[560,440],[2040,440],[1300,240,440]],stages:[[0,2600,688],[360,800,440],[1800,2240,440],[1060,1540,440],[1140,1460,240]],
  portals:[{x:60,to:1,at:4060,label:'月影沼澤'}],props:[{k:'lamp',x:300,y:688,c:'#ff4ac8'},{k:'lamp',x:950,y:688,c:'#4af0ff'},{k:'lamp',x:1650,y:688,c:'#ffe04a'},{k:'lamp',x:2250,y:688,c:'#ff4ac8'}],
  npcs:[{x:1300,name:'乳牛貓師父 凱',role:'job',job:'thief',girl:false,hair:'#2a2a3a',top:'#2a2a3a',trim:'#c0a0ff',weapon:'claw',wcol:'#ff6a8a',line:'屋頂上的路，比大街快。'},{x:800,name:'黑貓商人 萊',role:'shop',girl:false,hair:'#c84a6a',top:'#3a1a3a',weapon:'claw',line:'不問來路，只問有幾條小魚乾。'}],
  spawn(){}}
]
addWorld(maps);addWorld2(maps);if(typeof addWorld3==='function')addWorld3(maps);addDungeon(maps);asnInit();gardenInit();rdInit();exInit();addThemes2();if(typeof addThemes3==='function')addThemes3();addArt2()
let width=0,ladders=[],stages=[],mapId=0,rocks=[]
const mobs=[]
function mob(type,x,y,r,boss=false,mini=false){
 let m=R3?mob3D(type,boss):{visible:true},k=kinds[type],M=maps[mapId],V=M.lv||[6,6],lv=(boss?V[1]+1:Math.round(V[0]+(V[1]-V[0])*Math.min(1,x/(width-500))))+(M.lv?D().lv:0),s=mobStat(type,lv,boss,mini)
 let st=stages.find(([l,h,a])=>a===y&&x>=l&&x<=h)||[0,width]
 let o={m,x,y,hy:k.fly&&!boss?y-26:y,r0:r*MS,r:r*MS,type,boss,lv,home:x,wait:0,ice:0,dot:null,mid:k.mid,top:k.top,reach:k.reach*(boss?1.8:1),ranged:type==='golem'||boss&&!!M.ranged,fly:!!k.fly,speed:k.sp*(boss?.8:1),lo:st[0]+30,hi:st[1]-30,mini,...s}
 o.name=boss?(M.boss?M.boss[1]:k.n):''
 o.base={max:o.max,xp:o.xp,coin:o.coin,dmg:o.dmg}
 roll(o);mobs.push(o)
}
// 重生時重新決定是否為精英怪（10%）：體型大、血量 3 倍、獎勵 3 倍
function roll(o){
 let e=o.elite=!o.boss&&Math.random()<.1,b=o.base
 o.r=o.r0*(e?1.3:1)
 o.max=b.max*(e?3:1);o.xp=b.xp*(e?3:1);o.coin=b.coin*(e?3:1);o.dmg=Math.round(b.dmg*(e?1.4:1))
 o.h=o.max;o.x=o.home;o.y=o.hy;o.goal=null;o.dot=null
}
// 巡邏、發現玩家就追；幽靈會飛，史萊姆用跳的
function ai(m,dt){
 if(m.dgBoss)return
 if(m.ice>clock||m.wind)return
 let dxp=x-m.x,dyp=y-m.y,sp=m.speed*(m.elite?1.15:1)
 let aggro=Math.abs(x-m.home)<(m.boss?650:560)&&Math.abs(dxp)<520&&(m.fly?Math.abs(dyp)<400:Math.abs(dyp)<130)
 let tx
 if(aggro)tx=Math.abs(dxp)<m.reach*.4?m.x:x-Math.sign(dxp)*m.reach*.3
 else{if(m.goal==null||clock>m.goalT){m.goal=m.home+Math.random()*260-130;m.goalT=clock+2+Math.random()*3}tx=m.goal;sp*=.45}
 if(kinds[m.type].hop){m.hop=(m.hop||0)+dt*6;if(sin(m.hop)<0)sp*=.1}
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
 rift:{base:'#1a1030',stone:['#4a3a78',['#3a2c62','#45347a','#3d2f6a'],'#1e1438'],edge:'#140c28',speck:'#0a061844',shade:['#08041ad8','#08041a44','#08041a00'],
  vine:['#3a2a6a','#6a4ab0','#9a7ae0'],lip:['#f0d890','#b08a3a','#5a4020'],blade:['#3a2a10',['#c9a24a','#b08a3a','#d8b45a']],top:['#fff2c0','#e0c070','#b8943a'],
  tip:['#ffe9a0','#d8b45a','#ffffff85','#f0d080'],tuft:['#6a4ab0','#9a7ae0'],ladder:['#6a5a9a','#2a2048','#d8c8ff','#7a6ab0','#2a2048'],bush:['#0a0618','#1a1034','#22164a'],sky:['#0a061804','#1a103033','#0a061855']},
 rock:{base:'#4a2a20',stone:['#c88a5a',['#a8684a','#b8784e','#9a5e40'],'#6a3a28'],edge:'#5a3020',speck:'#3a1a1033',shade:['#2a120ace','#2a120a33','#2a120a00'],
  vine:['#5a4a2a','#7a6a3a','#9a8a4a'],lip:['#e8b878','#b0784a','#6a4028'],blade:['#6a4a2a',['#a8784a','#b8885a','#c8986a']],top:['#ffe0b0','#e0a870','#c08850'],
  tip:['#e0b080','#c89868','#fff0d085','#d8a878'],tuft:['#8a6a3a','#a88a4a'],ladder:['#8a6a4a','#3a2414','#e8c8a0','#a07a5a','#3a2414'],bush:['#2a1410','#4a2a1a','#5a3420'],sky:['#2a120a04','#4a2a1a22','#2a120a44']},
 arcane:{base:'#1a1a3a',stone:['#4a5a8a',['#3a4a7a','#44548a','#3e4e80'],'#1e2648'],edge:'#141a38',speck:'#0a0a2044',shade:['#06081ad8','#06081a44','#06081a00'],
  vine:['#1a4a4a','#2a7a6a','#4ac0a0'],lip:['#9ef0d0','#3a9a8a','#1a4a4a'],blade:['#1a4a44',['#2a8a7a','#38a08a','#2a7a6a']],top:['#d8fff0','#7ad0c0','#4aa098'],
  tip:['#7ad6c8','#4fb0a8','#d8fff885','#6ad0c0'],tuft:['#2a6a6a','#5aaea6'],ladder:['#5a5a8a','#1a1a3a','#c8c8ff','#6a6aa0','#1a1a3a'],bush:['#0a0a20','#14183a','#1a2048'],sky:['#06081a04','#10184033','#06081a55']},
 street:{base:'#1a1424',stone:['#5a5068',['#4a4258','#544a62','#4e4660'],'#2a2236'],edge:'#14101c',speck:'#0a061444',shade:['#06040cd8','#06040c44','#06040c00'],
  vine:['#2a2a3a','#3a3a50','#4a4a68'],lip:['#9a90b0','#5a5070','#2a2236'],blade:['#2a2236',['#4a4260','#544a6a','#3e3858']],top:['#d8d0f0','#8a80a8','#6a6088'],
  tip:['#8a80a8','#6a6088','#ffffff40','#7a7098'],tuft:['#3a3450','#5a5070'],ladder:['#5a5a6a','#1a1a24','#a8a8c0','#6a6a80','#1a1a24'],bush:['#06040c','#120c1c','#1a1228'],sky:['#06040c04','#14102033','#06040c55']},
 swamp:{base:'#1d2a2e',stone:['#5a7a80',['#3a5258','#44606a','#3d5660'],'#22343a'],edge:'#16242a',speck:'#0b151844',shade:['#08101ad8','#08101a44','#08101a00'],
  vine:['#173a2a','#2f6a4a','#4aa074'],lip:['#8fe0b0','#3c8a6a','#1d4a3a'],blade:['#1d4434',['#2f7a5a','#38906a','#2a6a50']],top:['#c8ffd8','#6cc29a','#3f9a78'],
  tip:['#7ad6a8','#4fb088','#d8fff085','#6ad0a0'],tuft:['#2f6a50','#5fae86'],ladder:['#5e6a72','#2a3238','#a8c0c8','#5a7078','#2a3238'],bush:['#0e1a22','#1c3640','#23434a'],sky:['#0a183004','#10284033','#0a183055']}}
Object.assign(WTHEME,{village:THEMES.valley,meadow:{...THEMES.valley,stone:['#e0a868',['#b87a4a','#c88a58','#bd8050'],'#7a4c30'],top:['#fbffa0','#c8ec48','#a8d828'],lip:['#d8f458','#8cc828','#3e741c']}});Object.assign(THEMES,WTHEME);Object.assign(TOWNART,WART)
function drawLand(){
let keep=ctx;ctx=land.getContext('2d');seed=7942+mapId*131;lamps=[]
let ST=maps[mapId].style,P=THEMES[ST],deco=ST==='swamp'?(a,b,sz)=>mushroom(a,b+4,sz*1.6,['#7af0ff','#c8a0ff','#9affc8'][Math.floor(R(0,3))]):ST==='rift'||ST==='arcane'?(a,b,sz)=>crystal(a,b+6,sz*1.3,['#c9a0ff','#9fe8ff','#ffd27a'][Math.floor(R(0,3))]):ST==='rock'?(a,b,sz)=>{oval(a,b+8,sz*1.6,sz,'#8a6a50','#3a2414',1.5)}:ST==='street'?()=>{}:WDECO[ST]||flower
land.width=width;land.style.width=(width/VW*100)+'%';document.querySelector('img').style.width='116%'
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
touchUI=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;resizeStage()
const cream='#fff5ce',dark='#322033',brown='#653a24'
function txt(s,x,y,n,c='#fff',align='center',stroke='#432939',w=5){ctx.font='900 '+n+'px "Zen Maru Gothic","Noto Sans TC","Noto Sans CJK TC",sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineWidth=w;ctx.strokeStyle=stroke;if(w)ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)}
function star(x,y,r,c){ctx.beginPath();for(let j=0;j<8;j++){let a=j*pi/4,b=j%2?r*.25:r;ctx.lineTo(x+b*cos(a),y+b*sin(a))}fill(c)}
function glow(x,y,r,c){let f=ctx.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');oval(x,y,r,r,f)}
const skills=[
 ['雙重貓爪','命中同一目標兩次','#c390ff',37,.39],
 ['燃燒毛球','爆炸波及附近敵人','#ff9151',82,.56],
 ['冰凍小魚','命中凍結 1.8 秒','#84eaff',63,.4],
 ['靜電毛球','每三發觸發雙倍傷害','#ffdb56',54,.32],
 ['追蹤逗貓球','追蹤射程內的目標','#64f6bf',76,.48],
 ['磨爪地裂','沿地面穿透所有敵人','#e0b072',58,.5],
 ['貓草毒魚骨','中毒 4 秒，每秒 70% 傷害','#9dff5a',30,.3],
 ['旋風貓爪','貓爪繞著你轉，碰到就抓，可疊 12 把','#d6c3ff',30,.42],
 ['靜電連鎖','靜電在 5 個敵人之間彈跳','#9fe8ff',58,.4],
 ['罐頭雨','天上掉下 5 個大罐頭，範圍爆炸','#ff7a3a',92,.85],
 ['招財聖光','招財貓掌落在最多 4 個敵人頭上','#fff2a8',88,.7],
 ['小魚乾雨','前方降下大量小魚乾','#bfffd0',24,.6],
 ['千爪亂舞','向四周抓出 10 道爪風','#ff7a9a',30,.45],
 ['深夜暴衝','半夜突然暴衝，撞過的敵人全部受傷','#b28aff',75,.6]]
const gems=[
 ['多重貓掌','五發扇射，每發傷害 55%','#e2acff'],
 ['尖牙穿透','額外穿過 3 個敵人，每穿一次傷害 −25%','#67dbff'],
 ['兩團毛線','首次命中分出兩枚半傷彈','#ff9767'],
 ['毛線牽引','最多彈往 3 個新目標，每彈一次傷害 −25%','#ffda64'],
 ['胖貓巨化','半徑 × 2，傷害 +45%，施放較慢','#ff799c'],
 ['貓薄荷加速','施速 +80%，每發傷害 −20%','#84e2fd'],
 ['舔舔回血','回復實際傷害的 8%','#ff6580'],
 ['冰涼鼻頭','轉冰傷，凍結 1.2 秒','#75edcd'],
 ['炸毛點燃','燃燒 3 秒，每秒 40% 傷害','#ff8a3d'],
 ['致命貓拳','25% 機率造成雙倍傷害','#fff27a']]
for(let [n,d,c,p,dl] of SK2)skills.push([n,d,c,p,dl]);gems.push(...GEMS2)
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
let rollDir=1,hits=0,hitEnd=0,focus=0,echoes=[]
function enemy(m){
 if(m.dgBoss)return
 const reach=m.reach
 if(m.ice>clock){m.wind=0;return}
 if(m.ranged&&clock>(m.throwAt||0)&&Math.abs(m.x-x)<950&&Math.abs(m.x-x)>reach*.7){
  m.throwAt=clock+2.6
  let tt=Math.max(.55,Math.abs(x-m.x)/560),sy=m.y-120*m.r
  rocks.push({x:m.x,y:sy,vx:(x-m.x)/tt,vy:(y-30-sy)/tt-450*tt,t:clock,dmg:Math.round(m.dmg*.7),type:m.type})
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
function hurt(n){if(gmGod)return;
 n=csHurt(n);n=Math.round(n*(1-upDR()));if(uHas('golemHeart'))n=Math.round(n*.8);if(uHas('nightmareCrown'))n=Math.round(n*1.15)
 if(uHas('pearGuard')&&dash<=0&&inv<=0&&hp-n<maxHP()*.3&&clock>shieldCd){shieldCd=clock+30;inv=3;damage.push({x,y:y-150,n:'守衛護盾！',t:clock,c:'#ffe27a'});return}
 if(dash>0||clock<asnIfr){focus=clock+.9;damage.push({x,y:y-125,n:'閃避',t:clock});return}
 if(inv>0)return
 hp-=n;inv=.65;hits=0;hitEnd=0;shake=Math.max(shake,8);sfx('hurt')
 damage.push({x,y:y-110,n:'-'+n,t:clock,c:'#ff7a7a'})
 if(hp<=0&&talTrySurvive()){hp=Math.max(1,Math.round(maxHP()*.25));inv=2;damage.push({x,y:y-160,n:'不死之貓！',t:clock,c:'#ffd84a'});return}
 if(hp<=0)Ink.reset()
 if(hp<=0&&rift&&rift.state==='run'){hp=maxHP();inv=2;endRift(false);return}
 if(hp<=0&&cashRevive())return
 if(hp<=0&&rdDeath())return
 if(hp<=0){
 hp=maxHP();x=maps[mapId].start;y=688;viewOffset=0;climb=null;vel=jumps=0;inv=3
 focus=chainUntil=0;motion=null;queued='';spells=[];rocks=[]
 }
}
function stones(dt){
 rocks=rocks.filter(r=>{r.vy+=900*dt;r.x+=r.vx*dt;r.y+=r.vy*dt
  if(Math.hypot(r.x-x,r.y-(y-40))<46){hurt(r.dmg||40);rings.push({x:r.x,y:r.y,t:clock,r:70,c:'#b9c7a8'});return false}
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
 if(queued&&motion?.hit&&clock-motion.start>motion.len*.48&&((queued==='F'||queued==='INK')!==(motion.kind>=5)))cd=0
 // 刺客欄位技能可以取消普攻的後搖
 if(queued&&queued[0]==='Q'&&motion?.hit&&clock-motion.start>motion.len*.35)cd=0
 let akey=cd>0?'':queued||(down('F')?'F':down('Q2')&&asnReady(0)?'Q2':down('Q3')&&asnReady(1)?'Q3':down('S')?'S':''),aslot=akey==='Q2'?0:akey==='Q3'?1:-1
 if(aslot>=0&&!asnReady(aslot)){queued='';akey=''}
 if(akey){
 let ink=akey==='INK'?Ink.take():null
 let spell=akey!=='S';queued=''
 if(akey==='INK'&&!ink)return false
 if(ink)dir=ink.cx>=x?1:-1
 if(!spell&&jumps&&down('B')&&!plunge){startPlunge();sfx('swing');return false}
 if(!spell)combo=jumps?-1:clock<chainUntil?(combo+1)%4:0
 let kind=spell?5+casts%2:jumps?4:combo
 if(!spell)sfx('swing')
 else if(!muted&&gameVolume>0&&ac&&gameGain){
  const id=aslot>=0?aslots[aslot]:active
  try{if(ink||typeof C2_SPEC==='undefined'||!window.blueCastSound?.(ac,gameGain,id,C2_SPEC[id],JOBS[job]?.tier))sfx('spell')}catch{sfx('spell')}
 }
 cd=aslot>=0?.34:spell?stats().delay:[.23,.25,.20,.37,.29][kind]
 motion={kind,ink,len:cd*(ink?.fast ? .92 : 1.16),start:clock,from:lastPose,hit:false,slot:aslot}
 chainUntil=clock+cd+.45;trail=[]
 }
 if(!motion)return false
 let a=motion
 if(!a.hit&&clock-a.start>=a.len*.31){
 a.hit=true
 if(a.kind>=5){if(a.ink)Ink.cast(a.ink);else if(a.slot>=0)asnCast(a.slot);else fire();return false}
 if(!isShooter())waves.push({x,y,dir,t:clock,k:a.kind,wk:heroWK()})
 if(!jumps&&!isShooter())vx+=dir*(a.kind===3?320:200)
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
 ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);fill(null,'#ffb86a',12);fill(null,'#fffaf0',4)
 }
 for(let w of waves){
 let a=(clock-w.t)/.24,k=w.k,p=1-(1-a)**3
 ctx.save();ctx.translate(w.x,w.y-58);ctx.scale(w.dir*.7,.7)
 ctx.globalAlpha=(1-a*a)*.95
 meleeFX(w,a,p,k)
 ctx.restore()
 }
 for(let p of sparks){let q=(clock-p.t)*4;ctx.globalAlpha=1-q;let X=p.x+p.vx*q,Y=p.y+p.vy*q+40*q*q;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-p.vx*.23,Y-p.vy*.23);fill(null,p.color,4*(1-q))}
 ctx.restore()
}
let active=0,links=[0,3],spells=[],rings=[],casts=0,level=1,xp=0,viewOffset=0,climb=null,modal=false
try{let v=JSON.parse(localStorage.getItem('blue-links'));if(v&&skills[v.a]&&Number.isInteger(v.a)&&Array.isArray(v.l)&&v.l.length<=5&&v.l.every(i=>Number.isInteger(i)&&gems[i])){active=v.a;links=v.l}}catch{}
const menu=document.querySelector('#menu'),bar=document.querySelector('#bar')
function stats(skillId=active,skillLevel=gemLv[skillId]){
 let [name,info,col,power,delay]=skills[skillId],on=i=>links.includes(i)
 let multi=on(0)&&skillId<7?.55:1,on2=on
 let sd=skDef(skillId);return {col:on(7)?'#92faff':col,power:Math.round((power+level*3+flatAtk()*.8)*(sd?TIERK[sd.tier]:1)*csSkillMul(skillId)*CombatBalance.damage(skillId)*(on(12)?1.35:1)*echoMul*multi*(on(4)?1.45:1)*(on(5)?.8:1)*(1+stat('spell')/100)*skLvMul(skillId,skillLevel)),delay:delay*(on(4)?1.3:1)/(on(5)?1.8:1)/(1+stat('cast')/100),aoe:(on(4)?1.6:1)*(1+stat('aoe')/100)}
}
function display(){
 let q=stats()
 bar.innerHTML='<img src="'+artURL('s',active)+'" alt=""><b>'+skills[active][0]+'</b><em>Lv.'+gemLv[active]+'</em><span>'+(links.map(i=>gems[i][0]).join('・')||'未裝輔助毛球')+'</span>'
 bar.hidden=portrait
 menu.hidden=!modal
 menu.className=panel
 if(!modal)return
 let sc0=menu.querySelector('.wb')?.scrollTop||0,pk=display.last===panel;menu.innerHTML=panelHTML();display.last=panel;if(pk){let w=menu.querySelector('.wb');if(w)w.scrollTop=sc0}
 let mn=document.querySelector('main');mn.scrollLeft=mn.scrollTop=0
}
function manage(){openPanel(modal&&panel==='skills'?'':'skills')}
menu.addEventListener('input',e=>{if(e.target.id==='game-volume'){setGameVolume(e.target.value);let label=menu.querySelector('#volume-value');if(label)label.textContent=gameVolume+'%'}else if(e.target.id==='sfx-own'||e.target.id==='sfx-other'){let k=e.target.id.slice(4),v=skillFxSave({[k]:Math.max(0,Math.min(100,Number(e.target.value)||0))});let label=menu.querySelector('#'+e.target.id+'-value');if(label)label.textContent=v[k]+'%'}})
bar.onclick=manage;menu.onclick=e=>{
 let b=e.target.closest('button');if(!b||b.disabled)return
 audio()
 if(b.hasAttribute('data-ink')){Ink.toggle();return}
 if(b.id==='ok'){openPanel('');return}
 if(b.dataset.tab&&b.dataset.tab[0]!=='w'){openPanel(b.dataset.tab);return}
 if(b.dataset.logout!=null){b.textContent='登出中…';logout();return}
 if(b.dataset.switch!=null){b.disabled=true;b.textContent='儲存中…';save();switchChar().then(ok=>{if(!ok){b.disabled=false;b.textContent='切換角色';let s=document.querySelector('#switch-status');if(s)s.textContent='雲端存檔尚未完成，請稍後再試。';else alert('雲端存檔尚未完成，請稍後再試。')}});return}
 if(cashClick(b)||asnClick(b)||rdClick(b)||exClick(b)||gmClick(b)||mpClick(b)||dgClick(b)||rpgClick(b)||riftClick(b)||jobClick(b)||travelClick(b))return
 if(b.id==='reset'){if(!BS.gm)return;if(b.dataset.sure){wiped=true;try{localStorage.removeItem('blue-save')}catch{};(typeof cloudWipe==='function'?cloudWipe():Promise.resolve()).finally(()=>location.reload())}else{b.dataset.sure=1;b.textContent='再按一次確認清除'}return}
 if(b.dataset.skill!=null){let i=+b.dataset.skill;if(!skillOK(i))return;active=i;note=''}
 else if(b.dataset.gem!=null){let i=+b.dataset.gem;if(!gemOK(i))return;note='';if(asnEditing()){note=asnGemToggle(i);display();save();return}if(links.includes(i))links=links.filter(n=>n!==i);else if(links.length<gemSlots())links.push(i);else note=JOBS[job].n+'最多裝 '+gemSlots()+' 顆，先卸下一顆'}
 else return
 try{localStorage.setItem('blue-links',JSON.stringify({a:active,l:links}))}catch{}
 display()
}
function nearest(a,b,seen,range,front=0){
 let best=null
 for(let m of mobs){if(m.h<=0||seen.has(m)||(m.x-a)*front<0)continue
 let d=Math.hypot(m.x-a,m.y-m.mid*m.r-b);if(d<range){best=m;range=d}}
 return best
}
function fire(){csOnCast(active);asnOnCast(active);fire0();if(links.includes(10))echoQ.push({t:clock+.35,sk:active,l:links.slice()});else if(uHas('catnipCrown')&&Math.random()<.2)echoQ.push({t:clock+.3,sk:active,l:links.slice()});else{let d=skDef(active);if(tstat('echoChance')&&(!d||!d.heal&&!['dash','summon'].includes(d.t))&&Math.random()<tstat('echoChance')/100)echoQ.push({t:clock+.35,sk:active,l:links.slice()})}}
function fire0(){
 let q=stats();casts++
 if(active>=14){cast2(active,q);return}
 if(active===7){castVortex(q);return}
 if(active===8){castArc(q);return}
 if(active===9){castMeteor(q);return}
 if(active===10){castHoly(q);return}
 if(active===11){castRain(q);return}
 if(active===13){castShadow(q);return}
 let target=nearest(x,y-52,new Set,880,dir)
 let angle=target?Math.atan2(target.y-target.mid*target.r-y+52,target.x-x):dir===1?0:pi
 let fan=active===12?Array.from({length:(links.includes(0)?16:10)+more()*4},(_,k)=>k):links.includes(0)?[-2,-1,0,1,2]:[0]
 if(more()&&active!==12)fan=fan.length===1?[-.5,.5]:[...fan,fan.length/2+.5]
 for(let i of fan){
 let a=active===12?i*2*pi/fan.length:angle+i*.155
 spells.push({x:x+dir*32,y:active===5?y-22:y-52,a:active===5?(dir===1?0:pi)+i*.04:a,p:q.power*(active===3&&casts%3===0?2:1),color:q.col,k:active,g:links.slice(),r:(links.includes(4)?30:15)*(1+stat('aoe')/100),life:1.18,seen:new Set,chain:(links.includes(3)?3:0)+asnBounce(),pierce:active===5?99:links.includes(1)?3:0,split:links.includes(2)})}
}
let hitN=0
function hit(m,s,scale){
 if(m.h<=0)return
 const crit=s.k===-1&&(m.ice>clock||focus>clock||motion?.kind===3)
 if(crit){
 scale*=(1.8+tstat('critDmg')/100);focus=0
 m.ice=0
 rings.push({x:m.x,y:m.y-56,t:clock,r:97,c:'#ffd772'})
 }
 if(!crit&&s.k!==-2&&(s.g.includes(9)&&Math.random()<.25||Math.random()*100<stat('crit')+(clock<asnCritT&&asnLine()?40:0))){scale*=(2+tstat('critDmg')/100);if(uHas('thunderRing')&&!s.nc)chainFrom(m.x,m.y-m.mid*m.r,3,s.p*.5,'#ffe04a');rings.push({x:m.x,y:m.y-m.mid*m.r,t:clock,r:80,c:'#fff27a'})}
 if(clock<dashBuff)scale*=1+tstat('postRollDmg')/100
 if(hp<maxHP()*.3)scale*=1+tstat('lowHpDmg')/100
 if(m.boss)scale*=1+(tstat('bossDmg')+petStat('bossDmg'))/100
 if(s.el)scale*=1+tstat('elemDmg')/100
 if(m.dot&&m.dot.until>clock||m.ice>clock)scale*=1+tstat('afflictedDmg')/100
 if(m.boss&&uHas('crabClaw'))scale*=1.4
 if(uHas('snowPaw'))scale*=1+stat('spd')/100
 if(uHas('nightmareCrown'))scale*=1.3
 if(clock<potBuff)scale*=1.3
 scale*=csHitMul(m,s)
 if(uHas('streakDmg')&&s.k!==-2&&streakT>clock)scale*=1+Math.min(.5,Math.floor(streak/10)*.05)
 hits=clock<hitEnd?hits+1:1;hitEnd=clock+1.38
 let n=Math.round(s.p*scale),actual=Math.min(n,m.h)
 hitN++;let big=crit||scale>=1.9;if(hitN<=45)damage.push({x:m.x+R(-12,12),y:m.y-m.top*m.r-8,n,t:clock,c:s.k===-2?s.c:null,dmg:1,crit:big,vx:R(30,90)*(m.x>=x?1:-1)})
 if(s.k!==-2&&hitN<=45){hitfx.push({x:m.x-Math.sign(m.x-x||1)*18*m.r,y:m.y-m.mid*m.r+R(-12,12),t:clock,crit:big,c:s.color||'#fff4c0'});m.kick=clock;m.kdir=Math.sign(m.x-x)||1}
 m.h-=n
 if(s.el)elHit(m,s.el,n)
 csAfterHit(m,s,n)
 if(s.g&&s.g.includes(11)&&s.k>=0&&!s.nb&&(s.bbT||0)<clock&&Math.random()<.55&&gemBoomOK()){s.bbT=clock+.5;explode(m.x,m.y-m.mid*m.r,n*.4,'#ff9a3a',80,4,10)}
 if(s.g.includes(6))hp=Math.min(maxHP(),hp+actual*.08)
 if(s.k!==-2&&stat('leech'))hp=Math.min(maxHP(),hp+actual*stat('leech')/100)
 if(s.k!==-2&&hitN<=30)burst(m.x,m.y-m.mid*m.r,s.k===-1?9:6,s.color||(s.k===-1?'#ffd27a':'#ffffff'),s.k===-1?300:240,.4,4)
 m.flash=clock+.09
 if(s.k!==-2){shake=Math.max(shake,crit?11:s.k===-1?5:2.5);sfx(crit?'crit':'hit')}
 if(crit)stop=.07
 if(s.k===-1&&!m.boss){m.x+=dir*22;if(!m.fly)m.x=Math.max(m.lo,Math.min(m.hi,m.x))}
 if(s.g.includes(7)||s.k===2)m.ice=clock+(s.k===2?1.8:1.2)
 if(s.k===6)m.dot={dps:n*.7,until:clock+4,next:clock+.5,c:'#b7ff6a'}
 else if(s.g.includes(8))m.dot={dps:n*.4,until:clock+3,next:clock+.5,c:'#ffa04d'}
 if(m.h>0)return
 petAwardKill(m.lv||level,m.boss,m.elite);csKill(m);m.wind=0;m.ice=0;m.dot=null;m.wait=clock+(m.boss?14:3);loot.push({x:m.x,y:m.y,t:clock,boss:m.boss,coin:Math.round(m.coin*(m.rift?1:D().coin)*(uHas('ratLamp')?2:1)*(1+stat('gold')/100))});dropLoot(m);wbKill(m);if(uHas('ratLamp')&&Math.random()<.05){potions++;damage.push({x:m.x,y:m.y-150,n:'貓罐頭 +1',t:clock,c:'#ff9ab0'})}
 if(m.boss&&!m.rift&&!m.dg)bossKill()
 if(m.dg)dgKill(m)
 if(m.rift)onRiftKill(m)
 m.xp=Math.max(1,Math.round((m.rift?m.xp:m.xp*xpK()*D().xp)*(1+petStat('xp')/100)));onKill(m);if(tstat('recoverKill'))hp=Math.min(maxHP(),hp+maxHP()*tstat('recoverKill')/100)
 xp+=m.xp;if(level>=120){paraGain(m.xp);xp=0}while(level<120&&xp>=needXp()){xp-=needXp();level++;hp=maxHP();display();sfx('level');flash('#fff3b0',.3);burst(x,y-60,40,'#ffe27a',420,.9,6,200);damage.push({x,y:y-150,n:'升級！天賦點 +1（P）',t:clock,c:'#ffe27a'});if(canAdvance())damage.push({x,y:y-195,n:'可以轉職了！按 J',t:clock,c:'#7fd4ff'})}
 save()
}
function magic(dt){
 let alive=[]
 for(let s of spells){
 s.life-=dt;if(s.life<=0)continue
 if(s.delay>0){s.delay-=dt;s.life+=dt;s.x=x+dir*32;s.y=y-52;alive.push(s);continue}
 if(s.k===4||s.home){let m=nearest(s.x,s.y,s.seen,510);if(m)s.a=Math.atan2(m.y-m.mid*m.r-s.y,m.x-s.x)}
 if(s.ret&&!s.back&&s.life<s.ret0*.5){s.back=1;s.seen=new Set}
 if(s.back){s.a=Math.atan2(y-52-s.y,x-s.x);if(Math.hypot(x-s.x,y-52-s.y)<40)continue}
 s.x+=dt*(s.v||815)*cos(s.a);s.y+=dt*(s.v||815)*sin(s.a)
 let m=mobs.find(o=>o.h>0&&!s.seen.has(o)&&Math.hypot(o.x-s.x,o.y-o.mid*o.r-s.y)<42*o.r+s.r)
 if(m){
 s.seen.add(m);hit(m,s,1);if(s.k===0)hit(m,s,1)
 let radius=s.k===1?s.r*9:s.r*2.7
 rings.push({x:s.x,y:s.y,t:clock,r:radius,c:s.color})
 if(s.k===1)for(let o of mobs)if(o!==m&&Math.hypot(o.x-s.x,o.y-o.mid*o.r-s.y)<radius)hit(o,s,.65)
 if(s.boom){rings.push({x:s.x,y:s.y,t:clock,r:s.boom,c:s.color});burst(s.x,s.y,22,s.color,380,.5,5,200);shake=Math.max(shake,6);for(let o of mobs)if(o!==m&&o.h>0&&Math.hypot(o.x-s.x,o.y-o.mid*o.r-s.y)<s.boom)hit(o,s,.7)}
 if(s.split){s.split=false;let avoid=new Set(s.seen)
 for(let i of [-1,1]){let dest=nearest(s.x,s.y,avoid,470);if(dest)avoid.add(dest)
 alive.push({...s,seen:new Set(s.seen),chain:0,pierce:0,life:.55,p:s.p*.5,r:s.r*.75,a:dest?Math.atan2(dest.y-dest.mid*dest.r-s.y,dest.x-s.x):s.a+i*.52})}}
 if(s.pierce>0&&nearest(s.x,s.y,s.seen,520,Math.sign(cos(s.a)))){s.pierce--;s.p*=.75}
 else{let dest=s.chain>0&&nearest(s.x,s.y,s.seen,490)
 if(dest){s.a=Math.atan2(dest.y-dest.mid*dest.r-s.y,dest.x-s.x);s.life=.72;s.chain--;s.p*=.75}
 else if(s.pierce>0){s.pierce--;s.p*=.75}else continue}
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
 if(s.delay>0)continue
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a);ctx.scale(s.r/15,s.r/15)
 if(s.gl){skProj(s);ctx.restore();continue}
 if(s.arrow){box(-34,-1.6,44,3.2,1,'#d9a868',OLC,1.4);ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(6,-6);ctx.lineTo(6,6);ctx.closePath();fill('#eef4ff',OLC,1.6);for(let i of [-1,1]){ctx.beginPath();ctx.moveTo(-34,0);ctx.lineTo(-42,i*8);ctx.lineTo(-30,i*7);ctx.lineTo(-24,0);ctx.closePath();fill('#f06a4a',OLC,1.2)}ctx.restore();continue}
 glow(0,0,36,s.color+'bc')
 if(s.k>=0&&s.k!==10){for(let i=0;i<2;i++){ctx.beginPath();ctx.moveTo(-64+i*22,0);ctx.lineTo(0,11-i*4);ctx.lineTo(0,-11+i*4);ctx.closePath();fill(s.color+(i?'cc':'66'))}if(s.k===2||s.k===6){ctx.scale(-1,1);if(cos(s.a)>0)ctx.scale(1,-1)}else ctx.rotate(clock*9);skillArt(s.k===12?0:s.k,24);ctx.restore();continue}
 for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-90+i*26,0);ctx.lineTo(0,14-i*4);ctx.lineTo(20,0);ctx.lineTo(0,-14+i*4);ctx.closePath();fill([s.color+'77',s.color,'white'][i])}
 if(s.k===1||s.k===4)oval(1,0,13,13,'#fff8dc',0,s.color,4)
 if(s.k===3)star(0,0,24,'#ffffff')
 ctx.restore()}
 for(let o of rings){let a=(clock-o.t)/.3;ctx.globalAlpha=1-a;oval(o.x,o.y,1+o.r*a,1+o.r*a,o.c+'40',0,o.c,5);for(let i=0;i<8;i++){if(i%2)pawShape(o.x+cos(i*.785)*a*o.r,o.y+sin(i*.785)*a*o.r,9,'#fff');else star(o.x+cos(i*.785)*a*o.r,o.y+sin(i*.785)*a*o.r,8,'#fff')}}
 ctx.globalAlpha=1
}

let airVx=0,shopNpc=null,lastTown=7,saveAt=0,wiped=false,x=480,y=688,vel=0,dir=1,jumps=0,clock=0,cd=0,damage=[],hitfx=[],loot=[],coins=0,hp=320,inv=0,dx=0,dash=0,recharge=0
let portrait=false;function toggle(){Ink.cancel();portrait=!portrait;display();hold={};applyFilter();save();land.style.visibility=portrait?'hidden':'visible';document.querySelector('img').style.visibility=portrait?'hidden':'visible';document.querySelector('main').style.background=portrait?'radial-gradient(#ffd9b0 12%,transparent 13%) 0 0/70px 70px,linear-gradient(#fff4e0,#ffd8b0)':''};let hold={},mapping={ArrowLeft:'L',ArrowRight:'R',KeyA:'L',KeyD:'R',Space:'J',ArrowUp:'U',ArrowDown:'B',KeyW:'U',KeyS:'B',ShiftLeft:'D',ShiftRight:'D',KeyV:'F',KeyQ:'Q2',KeyE:'Q3',KeyX:'D',KeyZ:'S'}
function openMap(){if(mapId===2){damage.push({x,y:y-140,n:'先離開時光貓洞',t:clock,c:'#e2ccff'});return}wsel=null;openPanel('travel')}
function press(k){
 if(k==='SHOP'){openPanel(modal&&panel==='cash'?'':'cash');return}
 if(k==='I'){openPanel('bag');return}
 if(k==='K'){openPanel('skills');return}
 if(k==='J2'){openPanel('job');return}
 if(k==='GM'&&BS.gm){openPanel(panel==='gm'?'':'gm');return}
 if(k==='G'){openMap();return}
 if(k==='H'){drink();return}
 if(k==='P'){openPanel('tree');return}
 if(k==='O'){openPanel(panel==='settings'?'':'settings');return}
 if((k==='Q2'||k==='Q3')&&!portrait){asnPress(k);return}
 if((k==='S'||k==='F')&&!portrait){
 queued=k;expires=clock+Math.max(.21,dash+.05)
 }
 if(k==='U'&&(rdUp()||gardenUp()))return
 if(k==='U'){let M=maps[mapId],G=M.rift
  if(G&&Math.abs(G-x)<70&&Math.abs(688-y)<40){openPanel('rift');return}
  if(M.stone&&Math.abs(M.stone-x)<80&&Math.abs(688-y)<40){openMap();return}
  let P=(M.portals||[]).find(P=>Math.abs(P.x-x)<80&&Math.abs(688-y)<40)
  if(P){let lk=P.lock&&P.lock();if(lk){damage.push({x,y:y-140,n:lk,t:clock,c:'#c9a4ff'});sfx('fail');return}sfx('portal');flash('#bfefff',.3);loadMap(P.to,P.at);return}
  let N=(M.npcs||[]).find(n=>Math.abs(n.x-x)<80&&Math.abs(688-y)<40)
  if(N){shopNpc=N;if(N.role==='talk')say(N.lines);else if(N.role==='dg')openPanel('dg');else if(N.role==='job')openJobTeacher(N);else openPanel(N.role==='rd'?'rd':N.role==='ex'?'ex':'shop');return}}
 if(k==='U'){let l=ladders.find(([a,b,c=688])=>Math.abs(a-x)<72&&y>b+2&&y<=c+2);if(l){x=l[0];climb=l;vel=0;vx=0;jumps=0;plunge=false;return}else k='J'}
 if(k==='B'&&!jumps){let l=ladders.find(([a,b])=>Math.abs(a-x)<60&&Math.abs(y-b)<4);if(l){x=l[0];climb=l;y+=6;vel=0;vx=0;return}if(y<688){climb=null;y+=8;vel=250;jumps=1;lastGround=-9;return}}
 if(k==='J')tryJump()
 if(k==='D'){climb=null;tryDash()}
}
onkeydown=e=>{audio();if(touchUI)setTouch(false)
 if(panel==='talk'){if(!e.repeat&&/Enter|Space|KeyZ|Escape/.test(e.code)){e.preventDefault();rpgClick({id:'next',dataset:{}})}return}
 if(e.target&&(['game-volume','bgm-volume','sfx-own','sfx-other'].includes(e.target.id))&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.code))return
 if(e.code==='Escape'){e.preventDefault();if(!e.repeat){if(modal)openPanel('');else press('O')}return}
 if(e.code==='KeyB'&&!e.repeat){press('SHOP');return}
 if(e.code==='KeyK'){if(!e.repeat)manage();return}
 if(e.code==='KeyI'){if(!e.repeat)openPanel(panel==='bag'?'':'bag');return}
 if(e.code==='KeyP'){if(!e.repeat)openPanel(panel==='tree'?'':'tree');return}
 if((e.code==='F2'||e.code==='Backquote')&&BS.gm){e.preventDefault();if(!e.repeat)openPanel(panel==='gm'?'':'gm');return}
 if(e.code==='KeyJ'){if(!e.repeat)openPanel(panel==='job'?'':'job');return}
 if(e.code==='KeyM'){if(!e.repeat){if(panel==='travel')openPanel('');else openMap()}return}
 if(modal||e.repeat)return
 if(e.code==='KeyH'){drink();return}
 if(e.code==='KeyT'){if(!maps[mapId].town&&mapId!==2){sfx('portal');flash('#bfefff',.4);loadMap(lastTown)}return}
 if(e.code==='Digit1'||e.code==='Digit2'){pick=e.code==='Digit1'?0:1;save();if(portrait)toggle();return}if(e.code==='KeyC'&&!e.repeat)toggle();let k=mapping[e.code];if(k){e.preventDefault();if(!e.repeat)press(k);hold[e.code]=k}}
onkeyup=e=>delete hold[e.code];onblur=()=>{hold={};Ink.cancel()}
const uiPt=e=>[e.offsetX*VW/ui.clientWidth,e.offsetY*900/ui.clientHeight]
const hitBtn=(px,py,pad)=>{let best=null,bd=1e9;for(let b of buttons){let d=Math.hypot(px-b[0],py-b[1])-b[2];if(d<pad&&d<bd){bd=d;best=b[3]}}return best}
ui.onpointerdown=e=>{audio();if(e.pointerType==='touch'&&!touchUI)setTouch(true);let [px,py]=uiPt(e)
 if(portrait){if(py>110&&kindOf(job)==='human')pick=px>VW/2?1:0;toggle();return}
 if(px<20+372*HK&&py<30+118*HK){toggle();return}
 let k=hitBtn(px,py,touchUI?18:8);if(k){ui.setPointerCapture(e.pointerId);hold[e.pointerId]=k;press(k)}else if(!Ink.start(e,[px,py])&&!touchUI&&!modal)press('S')}
ui.onpointermove=e=>{Ink.move(e);let h=hold[e.pointerId];if(!h||!'LRUB'.includes(h))return;let k=hitBtn(...uiPt(e),30);if(k&&k!==h&&'LRUB'.includes(k)){hold[e.pointerId]=k;if(k==='U'||k==='B')press(k)}}
ui.onpointercancel=ui.onpointerup=ui.onlostpointercapture=e=>{Ink.end(e);delete hold[e.pointerId]}
// 面板捲動自己處理：直拿手機時畫面是轉過來的，瀏覽器內建捲動方向會不對
let drag=null
menu.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touchUI)setTouch(true);let b=e.target.closest('.wb'),q=e.target.closest('.idet,.trbag,.hsbag');if(q&&q.scrollHeight>q.clientHeight+2)b=q;if(b&&e.pointerType!=='mouse')drag={b,s:b.scrollTop,p:turned?-e.clientX:e.clientY,m:false}})
addEventListener('pointermove',e=>{if(!drag)return;let d=(turned?-e.clientX:e.clientY)-drag.p;if(Math.abs(d)>8)drag.m=true;if(drag.m)drag.b.scrollTop=drag.s-d})
addEventListener('pointerup',()=>{if(drag&&drag.m){noClick=performance.now()+60}drag=null})
// 手機上可以左右拖的列（商城分類、技能清單等）：瀏覽器內建捲動被關掉了，這裡自己處理橫向拖曳
let hdrag=null
menu.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;hdrag=null;for(let el=e.target;el&&el!==menu;el=el.parentElement){let cs=getComputedStyle(el);if(/(auto|scroll)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+2){hdrag={h:el,s:el.scrollLeft,x:turned?e.clientY:e.clientX,y:turned?-e.clientX:e.clientY,m:false};break}}},true)
addEventListener('pointermove',e=>{if(!hdrag)return;let dx=(turned?e.clientY:e.clientX)-hdrag.x,dy=(turned?-e.clientX:e.clientY)-hdrag.y
 if(!hdrag.m){if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){hdrag.m=true;drag=null}else if(Math.abs(dy)>8){hdrag=null;return}}
 if(hdrag.m)hdrag.h.scrollLeft=hdrag.s-dx})
addEventListener('pointerup',()=>{if(hdrag&&hdrag.m)noClick=performance.now()+60;hdrag=null})
let noClick=0
menu.addEventListener('click',e=>{if(performance.now()<noClick){e.stopPropagation();e.preventDefault()}},true)
for(let n of ['touchmove','gesturestart','dblclick','contextmenu'])document.addEventListener(n,e=>e.preventDefault(),{passive:false})
let rzT=0;const onRz=()=>{Ink.cancel();clearTimeout(rzT);rzT=setTimeout(()=>{resizeStage();drawBackdrop();land.style.width=(width/VW*100)+'%';camera(0,true);if(modal||portrait)draw()},80)}
addEventListener('resize',onRz);addEventListener('orientationchange',onRz)
// 近戰普攻的打擊特效：依武器不同
const heroWK=()=>R3&&R3.hero?R3.hero.wk:{novice:'wood',warrior:'sword',thief:'claw',priest:'holy',ninja:'kunai',necro:'scythe',pirate:'glove'}[jobPath()[1]||'novice']||'sword'
function meleeFX(w,a,p,k){const wk=w.wk||'claw'
 const crescent=(r,L,wd,c,edge='#fffaf0')=>{ctx.beginPath();ctx.moveTo(r+40,-L);ctx.quadraticCurveTo(r+70+wd,0,r+40,L);ctx.quadraticCurveTo(r+50-wd*.2,0,r+40,-L);ctx.closePath();fill(edge,c,6)}
 if(k===1)ctx.scale(1,-1);else if(k===2)ctx.rotate(-.9);else if(k===4)ctx.rotate(.9);if(k===3)ctx.scale(1.25,1.25)
 if(wk==='claw'){let col=['#ffb03a','#5ad0f0','#ff8fa3','#ff7a3a','#8ad868'][k],n=k===3?4:3
  for(let j=0;j<n;j++){let o=(j-(n-1)/2)*46,L=(k===3?190:150),r=96+p*92+o*.8,ww=(k===3?26:20)*(1-a*.6)
   ctx.beginPath();ctx.moveTo(r+58,-L+o*.3);ctx.quadraticCurveTo(r+66+ww,0,r-46,L*.92+o*.3);ctx.quadraticCurveTo(r+44-ww,0,r+58,-L+o*.3);ctx.closePath();fill('#fffaf0',col,6)}}
 else if(wk==='sword'||wk==='wood'){let c=wk==='wood'?'#8ad868':['#ffb03a','#ff7a3a','#ffd24a','#ff5a3a','#ffb03a'][k];crescent(60+p*70,wk==='wood'?120:165,(wk==='wood'?28:44)*(1-a*.5),c)
  if(wk==='wood')for(let j=0;j<3;j++){let q=j*2.1+a*4;ctx.save();ctx.translate(150+Math.cos(q)*60*p,Math.sin(q)*70*p);ctx.rotate(q);oval(0,0,9,5,'#8ed04a',0,'#3a6a2a',2);ctx.restore()}}
 else if(wk==='spear'){let L=150+p*230,c=['#9ab8ff','#7a9ad8','#ffb03a','#ff8a3a','#9ab8ff'][k]
  box(20,-9*(1-a),L,18*(1-a)+1,9,c+'cc');box(20,-3,L,6,3,'#ffffff');ctx.beginPath();ctx.moveTo(L+70,0);ctx.lineTo(L+10,-26*(1-a*.5));ctx.lineTo(L+10,26*(1-a*.5));ctx.closePath();fill('#fffaf0',c,5)
  for(let j=-1;j<=1;j+=2){ctx.beginPath();ctx.moveTo(40,j*22);ctx.lineTo(L*.7,j*30);fill(null,c,3)}}
 else if(wk==='scythe'){let c=['#2ac85a','#7aff9a','#9a3aff','#2ac85a','#b0ffc8'][k];ctx.rotate(-.35);crescent(20+p*70,220,60*(1-a*.4),c,'#1e2a22')
  for(let j=0;j<4;j++){let q=j/3-.5;oval(140+p*90,q*300,10*(1-a)+1,10*(1-a)+1,c)}}
 else if(wk==='glove'){let c=['#ff5a3a','#ffb03a','#ffe04a','#ff3a2a','#ff8a3a'][k],R=40+p*80
  ctx.save();ctx.translate(130,0);for(let j=0;j<10;j++){let q=j*Math.PI/5+.3;ctx.beginPath();ctx.moveTo(Math.cos(q)*R*.55,Math.sin(q)*R*.55);ctx.lineTo(Math.cos(q)*R*1.25,Math.sin(q)*R*1.25);fill(null,c,7*(1-a)+.5)}
  ctx.beginPath();for(let j=0;j<16;j++){let q=j*Math.PI/8,rr=j%2?R*.38:R*.72;ctx.lineTo(Math.cos(q)*rr,Math.sin(q)*rr)}ctx.closePath();fill('#fff6d0',c,5);oval(0,0,R*1.1,R*1.1,null,0,c,4*(1-a)+.5);ctx.restore()}
 else if(wk==='kunai'){let c=['#c8d8e8','#ff6a8a','#c8a4ff','#ff6a8a','#c8d8e8'][k];for(let j=0;j<(k===3?3:2);j++){ctx.save();ctx.translate(120+p*60,(j-.5)*30);ctx.rotate(j%2?.5:-.5);box(-120*p-40,-4*(1-a)-1,240*p+80,8*(1-a)+2,4,'#ffffff',c,3);ctx.restore()}
  for(let j=0;j<5;j++){let q=j*1.3;oval(120+Math.cos(q)*90*p,Math.sin(q)*70*p,4,4,c)}}
 else if(wk==='blades'){let c=['#ff5a3a','#ff8a6a','#ffb03a','#ff3a2a','#ff6a4a'][k];for(let s of [-1,1]){ctx.save();ctx.rotate(s*.55);crescent(40+p*70,150,34*(1-a*.5),c);ctx.restore()}
  oval(150+p*60,0,18*(1-a)+1,18*(1-a)+1,'#fff6e0',0,c,3)}
 else if(wk==='holy'){let c='#ffd84a',R=50+p*90;ctx.save();ctx.translate(130,0);ctx.globalCompositeOperation='lighter';glow(0,0,R*1.4,'#fff2a888');ctx.restore()
  ctx.save();ctx.translate(130,0);ctx.rotate(a*.6);box(-10,-R,20,R*2,8,'#fffbe8',c,4);box(-R*.7,-R*.45,R*1.4,20,8,'#fffbe8',c,4);oval(0,0,R*1.1,R*1.1,null,0,c,5*(1-a)+.5);for(let j=0;j<6;j++){let q=j*1.05+a*3;star(Math.cos(q)*R*1.2,Math.sin(q)*R*1.2,8*(1-a)+1,'#fff2a8')}ctx.restore()}
 else crescent(60+p*70,160,40*(1-a*.5),'#ffb03a')}
function down(k){return Object.values(hold).includes(k)}
// 弓箭手與法師的普攻是遠程：射箭、丟魔法毛球
// 海盜（拳霸路線除外）開槍、召喚師丟靈珠
const isShooter=()=>{let p=jobPath();return ['archer','mage','summoner'].includes(p[1])||p[1]==='pirate'&&p[2]!=='brawler'}
function shoot(kind){let base=jobPath()[1],bow=base==='archer',gun=base==='pirate',orb=base==='summoner',p=(R(59,78)+level*4+flatAtk())*(1+stat('atk')/100)*[.9,1,.85,1.65,1.18][kind]*.92,n=kind===3?3:1,T=nearest(x,y-46,new Set,560,dir),a=T&&Math.abs(T.y-y)<190?Math.atan2(T.y-T.mid*T.r-y+46,T.x-x):dir>0?0:pi
 for(let i=0;i<n;i++)spells.push({x:x+dir*(gun?58:34),y:y-(gun?52:46),a:a+(i-(n-1)/2)*.12,p:n>1?p*.5:p,color:bow?'#ffe0a0':gun?'#ffd27a':orb?'#8affd8':'#9ad8ff',k:-1,arrow:bow,gl:gun?'shot':orb?'spirit':undefined,v:gun?1250:undefined,g:[],r:14,life:.62,seen:new Set,chain:0,pierce:kind===3?1:0,split:false})
 if(gun){burst(x+dir*62,y-54,9,'#ffd27a',260,.18,4,0);sfx('gun')}}
function step(dt){
clock+=dt;cd-=dt;inv-=dt;dash-=dt;recharge-=dt;
movePlayer(dt)
shake=Math.max(0,shake-dt*45)
if(hp>maxHP())hp=maxHP()
let strike=combat(dt)
if(strike)hitChests()
if(strike&&isShooter()&&motion?.kind!==7){shoot(motion.kind);strike=motion.kind===3&&uHas('crescent')?(spawnCrescent(),false):false}
if(strike&&motion?.kind===3&&uHas('crescent'))spawnCrescent()
updRift(dt)
updDungeon(dt)
camera(dt)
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
Ink.tick();magic(dt);stones(dt);updFX(dt);updSK(dt);loot=loot.filter(o=>{if(Math.hypot(o.x-x,o.y-y)<74){coins+=o.coin;sfx('coin');save();return false}return clock-o.t<35})
pickDrops();cashTick(dt);asnTick(dt);hitN=0
if(clock>saveAt){saveAt=clock+5;save()}
damage=damage.filter(o=>clock-o.t<(o.dmg?.8:.68));{let n=0;for(let i=damage.length-1;i>=0;i--)if(damage[i].dmg&&++n>40)damage.splice(i,1)}hitfx=hitfx.filter(o=>clock-o.t<.18)
}
function draw(){
ctx.clearRect(0,0,VW,900)
shake=0
let t=clock
for(let m of mobs)m.m.visible=clock>=m.wait&&!m.dead&&m.x>viewOffset-160&&m.x<viewOffset+VW+160

if(portrait){
if(R3)sync3D(t);else drawPortrait(t)
hudPanel(30,30,170,60,14);lbl('‹  返回',115,61,22,UI.ink,'center',900)
ttl(kindOf(job)==='human'?'選擇你的冒險者':'你的貓咪',VW/2,70,40,UI.ink,'center')
if(kindOf(job)==='human')for(let i=0;i<2;i++){let a=VW/2+(i?355:-355);hudPanel(a-140,796,280,66,18,i===pick?'ff':'d0');if(i===pick)pawShape(a-104,830,17,UI.or);lbl((i?'女孩':'男孩')+(i===pick?'　使用中':''),a+10,830,25,i===pick?'#c8602a':UI.ink,'center',900)}
else{hudPanel(VW/2-250,796,500,66,18,'ff');lbl(BREED[kindOf(job)]+'・'+JOBS[job].n+'　Lv.'+level,VW/2,830,25,UI.ink,'center',900)}
return
}
land.style.transform='translateX('+(-viewOffset/width*100)+'%)';scrollBackdrop();sync3D(t)
document.querySelector('img').style.transform='translateX('+(-viewOffset/230)+'%)'
ctx.save();ctx.translate(-viewOffset,0)
drawTownProps(t);drawStone(t);drawRiftGate(t);drawPortals(t);drawNPC(t)
if(!R3){for(let m of mobs)if(m.m.visible){oval(m.x,m.y,40*m.r,6,'#2e1c2c44');drawMob(m,t)}
if(!jumps)oval(x,y,30,5,'#2e1c2c55')
drawHero(t)}
for(let m of mobs)if(m.m.visible){
if(m.wind){
 const reach=m.reach
 box(m.x+m.aim*reach*.46-reach*.62,m.y-14,reach*1.24,14,6,'#fd3439ac','#ffe6ae',2)
 txt('!',m.x,m.y-(m.top+27)*m.r,45+6*sin(t*38),'#fff59e','center','#ba2329',8)
 }
 if(m.ice>clock)oval(m.x,m.y-m.mid*m.r,55*m.r,65*m.r,'#82efff77',0,'#cbffff',3)
if(m.boss)txt(m.name,m.x,m.y-m.top*m.r-40,25,cream)
if(m.elite){glow(m.x,m.y-m.mid*m.r,95*m.r,'#ffcf4a66');txt('精英 '+kindName[m.type]+' Lv.'+m.lv,m.x,m.y-m.top*m.r-34,19,'#ffd84a','center',dark,4)}
if(m.dot&&m.dot.until>clock)for(let i=0;i<3;i++)oval(m.x+sin(t*7+i*2)*20*m.r,m.y-m.mid*m.r-((t*60+i*25)%70),4,4,m.dot.c+'cc')
if(m.h<m.max||m.boss||m.elite){let w=m.boss?120:62;box(m.x-w/2,m.y-m.top*m.r-12,w,10,5,dark);box(m.x-w/2+2,m.y-m.top*m.r-10,(w-4)*m.h/m.max,6,3,'#ff5944')}
}
drawChests(t)
for(let r of rocks){ctx.save();ctx.translate(r.x,r.y);ctx.rotate(t*8);if(r.type==='snow'){oval(0,0,20,20,'#fff',0,'#8ab0d0',3)}else if(r.type==='rat'){ctx.scale(1.3,1.3);ctx.beginPath();ctx.moveTo(-16,10);ctx.lineTo(16,10);ctx.lineTo(10,-12);ctx.closePath();fill('#ffd24a','#a86a14',2.4);oval(2,3,3,3,'#e0a020');oval(-6,6,2.4,2.4,'#e0a020')}else if(r.type==='crab'){oval(0,0,18,14,'#ffb8a8',0,'#c86a5a',3)}else{oval(0,0,20,17,'#6f7866',0,'#2e3429',3);oval(-5,-5,8,5,'#7fb04f')};ctx.restore()}
effects();slashes();drawSK(t);drawFX(t)
 echoes=echoes.filter(p=>t-p.t<.27)
 for(const p of echoes){
 ctx.save();ctx.globalAlpha=1-(t-p.t)/.27
 for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(p.x,p.y+i*21);ctx.lineTo(p.to,p.y-i*18);fill(null,i?'#a890ff':'white',i?5:10)}
 ctx.restore()
 }
drawDrops(t);cashDraw(t);asnDraw(t)
Ink.draw();drawDungeon(t);drawCosmetic(t)
cashNameTag()
for(let m of mobs)if(m.m.visible&&m.flash>clock)glow(m.x,m.y-m.mid*m.r,75*m.r+20,'#ffffffdd')
for(let o of loot){let a=o.x,h=o.y-24+sin(t*4+a)*4,w=Math.abs(cos(t*3+a))*15+3;glow(a,h,42,'#ffc83a99');oval(a,h,w,17,'#ffc52e',0,'#a8640e',3);if(w>10)pawShape(a,h+1,9*w/18,'#fff0b0')}
for(let o of hitfx){let a=(clock-o.t)/.18,r=(o.crit?70:46)*(.4+a);ctx.globalAlpha=1-a;ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.x*.13);ctx.beginPath();for(let j=0;j<8;j++){let q=j*pi/4,b=j%2?r*.18:r;ctx.lineTo(cos(q)*b,sin(q)*b)}ctx.closePath();fill('#ffffff',o.c,3);if(o.crit){ctx.rotate(pi/8);ctx.beginPath();for(let j=0;j<8;j++){let q=j*pi/4,b=j%2?r*.12:r*.7;ctx.lineTo(cos(q)*b,sin(q)*b)}ctx.closePath();fill('#ffe27a')}ctx.restore();ctx.globalAlpha=1}
for(let o of damage){let a=clock-o.t
 if(o.st){if(a<0)continue;let s=a<.09?1.7-a*7.8:1,py=o.y-o.st*31+26-Math.max(0,a-.5)*90;ctx.globalAlpha=Math.min(1,(.8-a)*5);ctx.save();ctx.translate(o.x,py);ctx.scale(s,s);txt(String(o.n),0,0,(o.crit?42:29)*(o.sml?.78:1),o.crit?'#ff8a2a':'#ffffff','center',o.crit?'#6a1000':'#2a1a34',o.crit?9:6);ctx.restore();ctx.globalAlpha=1;continue}
 if(!o.dmg){ctx.globalAlpha=Math.min(1,(.68-a)*4);txt(o.n,o.x,o.y-a*108,o.c?34:42,o.c||'#ffde4a','center','#813b1b',7);ctx.globalAlpha=1;continue}
 // 彈出放大→縮回→往上拋再落下，暴擊是黃色大字加爆星
 let s=a<.07?1+a/.07*.7:a<.16?1.7-(a-.07)/.09*.7:1,px=o.x+o.vx*a,py=o.y-(300*a-330*a*a),sz=o.crit?46:28
 ctx.globalAlpha=Math.min(1,(.8-a)*5);ctx.save();ctx.translate(px,py);ctx.scale(s,s)
 if(o.crit){ctx.save();ctx.rotate(a*2);ctx.beginPath();for(let j=0;j<16;j++){let q=j*pi/8,b=j%2?30:56;ctx.lineTo(cos(q)*b,sin(q)*b*.7)}ctx.closePath();fill('#ff5a3acc','#ffffff',3);ctx.restore()}
 txt(String(o.n),0,0,sz,o.c||(o.crit?'#ffe23a':'#ffffff'),'center',o.c?'#3a1a10':o.crit?'#8a1a0a':'#3a2230',o.crit?8:6);ctx.restore();ctx.globalAlpha=1}
ctx.restore();drawAmbient(t)
drawHUD(t);cashHud();gardenHud();rdHud()
drawDungeonHUD(t);Ink.overlay()
}
function drawPortals(t){
 for(let P of maps[mapId].portals||[]){let Y=688,lk=P.lock&&P.lock()
  glow(P.x,Y-70,120,lk?'#a08ac088':'#8fd2ffaa')
  for(let i=0;i<3;i++)oval(P.x,Y-70,38-i*10+sin(t*5+i)*3,74-i*20+sin(t*4+i)*4,i?'#d9f6ff44':lk?'#8a6aa055':'#5fb6ff55',0,'#effcff',3)
  for(let i=0;i<5;i++)star(P.x+sin(t*2+i*1.3)*34,Y-20-((t*50+i*28)%130),6,'#fff')
  if(Math.abs(P.x-x)<140)txt((touchUI?'▲ ':'↑  ')+P.label,P.x+(P.x<400?90:-90),Y-170,22,cream)}
}
function save(){if(wiped)return;try{localStorage.setItem('blue-save',JSON.stringify({sv:3,trev:window.TRV||0,keys:typeof KEYS!=='undefined'?KEYS:undefined,level,xp,coins,map:mapId===2?riftPrev.map:mapId===RD_ID?lastTown:mapId===DG_ID?(TOWNS.includes(dgPrev.map)?dgPrev.map:lastTown):mapId,dg:dgSave,lastTown,pick,riftBest,riftRank,bestStreak,job,gear,bag,potions,bosses,diff,dwin,loadouts,plv,pxp,ppts,bounty,wbDone,muted,orbs,tree,gemLv,gemXp,psv,aslots:asnSave(),aslotLinks:asnLinksSave(),rd:rdSaveData(),ex:exSaveData(),slot1:{a:active,l:links},skillLegacyCredit,skillGMPoints,jobSkillReward,jobSkillRefundVersion,cash:cashSave()}))}catch{};if(typeof cloudSave==='function')cloudSave()}
function applyFilter(){let f=maps[mapId].filter,img=document.querySelector('img');img.style.filter=portrait?'blur(9px) brightness(.89)':maps[mapId].bg||f;land.style.filter=f;if(!portrait)img.style.visibility=maps[mapId].town||maps[mapId].art?'hidden':'visible';far.style.visibility=mid.style.visibility=portrait?'hidden':'visible'}
function loadMap(id,ax){
 id=dmMap(id)
 Ink.reset()
 for(let m of mobs)scene.remove(m.m);mobs.length=0
 if(id!==2&&rift)rift=null
 mapId=id;let M=maps[id];width=M.width;ladders=M.ladders;stages=M.stages
 M.spawn();spawnWorldBoss();drawLand()
 x=ax??M.start;y=688;vel=0;jumps=0;climb=null;spells=[];rocks=[];loot=[];rings=[];motion=null;queued='';inv=Math.max(inv,1.5)
 viewOffset=Math.max(0,Math.min(width-VW,x-600))
 drops=[];chests=(M.chests||[]).map(([cx,cy])=>({x:cx,y:cy,hp:3,wait:0}))
 vx=0;plunge=false;if(M.town)lastTown=id
 drawBackdrop();camera(0,true);if(R3)npcRigs()
 applyFilter();save()
}
init3D()
{let v={};try{v=JSON.parse(localStorage.getItem('blue-save'))||{}}catch{}
 const ok=n=>Number.isInteger(n)&&n>=0
 if(ok(v.level)&&v.level>0)level=v.level;if(ok(v.xp))xp=v.xp;if(ok(v.coins))coins=v.coins;if(v.pick===0||v.pick===1)pick=v.pick
 for(let [slot] of SLOTS)gear[slot]=validItem(v.gear?.[slot])&&v.gear[slot].slot===slot?v.gear[slot]:null
 cashLoad(v.cash);asnLoad(v.aslots,v.aslotLinks);rdLoad(v.rd);exLoad(v.ex)
 if(v.slot1&&Number.isInteger(v.slot1.a)&&skills[v.slot1.a]&&Array.isArray(v.slot1.l)&&v.slot1.l.length<=5&&v.slot1.l.every(i=>Number.isInteger(i)&&gems[i])){active=v.slot1.a;links=v.slot1.l.slice()}
 if(Array.isArray(v.bag))bag=v.bag.filter(validItem).slice(0,Math.max(BAG_MAX,56))
 if(ok(v.potions))potions=v.potions;muted=v.muted===true;syncGameVolume()
 if(Array.isArray(v.loadouts))loadouts=[0,1,2].map(i=>v.loadouts[i]&&v.loadouts[i].gear?v.loadouts[i]:null)
 if(ok(v.plv))plv=v.plv;if(ok(v.pxp))pxp=v.pxp;if(v.ppts&&typeof v.ppts==='object')for(let k in ppts)if(ok(v.ppts[k]))ppts[k]=v.ppts[k]
 if(v.bounty&&Array.isArray(v.bounty.list))bounty=v.bounty
 if(v.wbDone&&typeof v.wbDone==='object'){let n=wbNow().id;for(let k in v.wbDone)if(+k>=n-1)wbDone[k]=1}
 if(v.dwin&&typeof v.dwin==='object')for(let k of [1,2])if(v.dwin[k])dwin[k]=1
 if(v.bosses&&typeof v.bosses==='object')for(let S of STORY)if(v.bosses[S.map])bosses[S.map]=1
 window.TRV=+v.trev||0
 if(v.keys&&typeof keysLoad==='function'){keysLoad(v.keys);try{localStorage.setItem('blue-keys',JSON.stringify(KEYS))}catch{}}
 if([1,2].includes(v.diff))diff=v.diff
 if(v.story>=1)bosses[0]=1;if(v.story>=2)bosses[1]=1
 if(v.orbs&&ok(v.orbs.chaos)&&ok(v.orbs.exalt))orbs={chaos:v.orbs.chaos,exalt:v.orbs.exalt}
 if(v.tree&&typeof v.tree==='object')tree=v.tree;treeFix()
 psv={};if(v.psv&&typeof v.psv==='object')for(const k in v.psv){let n=v.psv[k]|0;if(/^[a-z]+_[1-9]$/.test(k)&&n>0&&Object.values(PASSIVES).some(L=>L.some(p=>p.id===k)))psv[k]=Math.min(psvMaxOf(k),n)}
 if(Array.isArray(v.gemLv)&&Array.isArray(v.gemXp))for(let i=0;i<gemLv.length;i++){if(ok(v.gemLv[i])&&v.gemLv[i]>=1&&v.gemLv[i]<=20)gemLv[i]=v.gemLv[i];if(Number.isFinite(v.gemXp[i])&&v.gemXp[i]>=0)gemXp[i]=v.gemXp[i]}
 // 初心者技能上限改成 5 級：超過的降回 5，多的點數自動退回（技能點數是用「已花多少」算的）
 {let back=0;for(let k=0;k<gemLv.length;k++)if(skills[k]&&gemLv[k]>skillMax(k)){back+=gemLv[k]-skillMax(k);gemLv[k]=skillMax(k)}if(back)setTimeout(()=>{let m='技能等級上限調整（一轉 10、二轉 15 級），超過的退回 '+back+' 點技能點，可以重新分配';try{if(typeof hubFrame!=='undefined'&&hubFrame)hubFrame.contentWindow.townSay(m,6,'#ffd84a')}catch{}try{note=m}catch{}},6000)}
 // 先還原職業，再遷移技能點，避免把已轉職存檔當成初心者。
 if(JOBS[v.job])job=v.job
 {let {reward,back}=initSkillCredit(v);if(reward||back)setTimeout(()=>{let m='轉職技能點更新：補發 '+reward+' 點，退回 '+back+' 點主動技能點，可重新分配';try{say3d(m)}catch{};note=m;save()},1500)}
 if(ok(v.riftBest))riftBest=v.riftBest;if(ok(v.bestStreak))bestStreak=v.bestStreak
 if(v.riftRank&&typeof v.riftRank==='object')for(let k in v.riftRank)if(/^\d+$/.test(k)&&['S','A','B'].includes(v.riftRank[k]))riftRank[k]=v.riftRank[k]
 let fresh=!ok(v.level)
 if(fresh)gear.weapon=starter()
 fixLoadout()
 if(TOWNS.includes(v.lastTown))lastTown=v.lastTown
 renameAll()
 dgLoad(v.dg)
 loadMap(v.sv===3&&maps[v.map]&&v.map!==2&&v.map!==DG_ID?v.map:fresh?7:TOWNS.includes(v.map)?v.map:7);hp=maxHP()
 if(fresh)say(INTRO)}
display();let last=performance.now()
function frame(now){if(exFrame){last=now;requestAnimationFrame(frame);return}let d=Math.min(.05,(now-last)/1000);last=now;if(modal){if(!frame.drawn&&!portrait){frame.drawn=1;draw()}requestAnimationFrame(frame);return}if(stop>0){stop-=d;d=0}
if(!portrait){while(d>0){let h=Math.min(d,1/90);step(h);d-=h}}if(!portrait||!frame.idle)draw();frame.idle=portrait;requestAnimationFrame(frame)}
requestAnimationFrame(frame)


