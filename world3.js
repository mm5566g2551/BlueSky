// 第三章「天外群島」：Lv.120～200 的八座野外島（只有 3D 野外，跟前面的島一樣從上一座島的傳送門走過去）
// 120 級以後角色等級不再增加（改升巔峰等級），所以野外的「等級差」用「120＋巔峰等級」來算
// 在 world2.js 之後載入（主遊戲和 isle.html 都會載入）
Object.assign(kinds,{
 vinecat:{n:'藤蔓山貓',c:'#5aa84a',hp:1.2,dmg:1.25,reach:120,mid:52,top:118,sp:120},
 frog:{n:'巨嘴叢林蛙',c:'#3ac08a',hp:1.35,dmg:1.25,reach:120,mid:42,top:96,sp:100,hop:1},
 windup:{n:'發條貓偶',c:'#c89a5a',hp:1.25,dmg:1.3,reach:120,mid:54,top:124,sp:105},
 chime:{n:'鐘擺幽靈',c:'#d8c070',hp:1,dmg:1.35,reach:125,mid:52,top:108,sp:140,fly:1},
 gummy:{n:'軟糖熊',c:'#ff6a9a',hp:1.35,dmg:1.3,reach:120,mid:48,top:110,sp:95,hop:1},
 cupcake:{n:'杯子蛋糕怪',c:'#ffb0d0',hp:1.15,dmg:1.35,reach:120,mid:44,top:100,sp:125},
 seal:{n:'冰原海豹',c:'#c8d8e8',hp:1.45,dmg:1.3,reach:120,mid:40,top:90,sp:90},
 aurorafox:{n:'極光狐',c:'#7affd0',hp:1.1,dmg:1.4,reach:125,mid:50,top:110,sp:160},
 drake:{n:'峽谷小火龍',c:'#e8603a',hp:1.3,dmg:1.4,reach:125,mid:56,top:120,sp:130,fly:1},
 bonecat:{n:'龍骨貓',c:'#e8e0cc',hp:1.4,dmg:1.35,reach:125,mid:56,top:126,sp:110},
 eye:{n:'深淵之眼',c:'#8a3ab0',hp:1.15,dmg:1.45,reach:130,mid:56,top:112,sp:120,fly:1},
 tentacle:{n:'深淵觸手',c:'#4a2a6a',hp:1.5,dmg:1.4,reach:130,mid:58,top:130,sp:80},
 voidling:{n:'虛空貓靈',c:'#9a7aff',hp:1.2,dmg:1.5,reach:130,mid:52,top:110,sp:150,fly:1},
 shardbeast:{n:'裂隙水晶獸',c:'#ff7ae0',hp:1.55,dmg:1.45,reach:130,mid:54,top:122,sp:100},
 cherub:{n:'天使貓',c:'#fff4c8',hp:1.25,dmg:1.55,reach:135,mid:56,top:116,sp:145,fly:1},
 seraph:{n:'熾天使貓',c:'#ffd24a',hp:1.6,dmg:1.55,reach:135,mid:62,top:140,sp:110}})
for(let [k,v] of Object.entries(kinds)){if(typeof kindName!=='undefined')kindName[k]=v.n;if(typeof kindCol!=='undefined')kindCol[k]=v.c;if(typeof speeds!=='undefined')speeds[k]=v.sp}
const MAP3=[
 [31,'遠古叢林','Lv.120-130',[120,130],'jungle',5800,['vinecat','frog'],['frog','叢林蛙王',2.3],'比貓咪歷史還古老的森林，藤蔓會自己動'],
 [32,'機關鐘塔','Lv.130-140',[130,140],'clock',5800,['windup','chime'],['windup','時計貓公爵',2.2],'整座島是一座巨大的時鐘，齒輪永遠在轉'],
 [33,'糖霜幻境','Lv.140-150',[140,150],'candy',6000,['gummy','cupcake'],['cupcake','甜點貓女王',2.4],'甜到發膩的夢境，地面是餅乾做的'],
 [34,'極光冰原','Lv.150-160',[150,160],'aurora',6000,['seal','aurorafox'],['aurorafox','極光九尾狐',2.2],'天空掛著極光的冰原，冷到鬍鬚會結冰'],
 [35,'龍骨峽谷','Lv.160-170',[160,170],'dragon',6200,['drake','bonecat'],['drake','峽谷龍王',2.5],'遠古巨龍沉睡的峽谷，到處是龍骨'],
 [36,'深淵迴廊','Lv.170-180',[170,180],'abyss',6200,['eye','tentacle'],['tentacle','深淵凝視者',2.4],'看不到底的迴廊，有東西在黑暗裡看著你'],
 [37,'虛空裂隙','Lv.180-190',[180,190],'rift',6400,['voidling','shardbeast'],['shardbeast','虛空貓帝',2.3],'世界的縫隙，重力和時間都不太正常'],
 [38,'天界貓宮','Lv.190-200',[190,200],'heaven',6400,['cherub','seraph'],['seraph','天界貓神',2.4],'傳說中最強的貓咪住在雲端的宮殿裡']]
if(typeof HUNT!=='undefined')HUNT.push(...MAP3.map(m=>m[0]))
function addWorld3(maps){
 MAP3.forEach(([id,name,sub,lv,style,width,mobs,boss,desc],i)=>{
  let prev=i?MAP3[i-1]:null,next=MAP3[i+1],L=typeof genLayout==='function'?genLayout(width,i+9):{stages:[[0,width,688]],ladders:[],chests:[[width/2,688]]}
  maps[id]={name,sub,lv,style,width,mobs,boss,desc,ranged:1,art:true,filter:'',bg:'',start:200,...L,npcs:[],
   portals:[{x:60,to:prev?prev[0]:21,at:prev?prev[5]-260:5340,label:prev?prev[1]+' '+prev[2]:'星空神殿 Lv.110-120'},...(next?[{x:width-60,to:next[0],at:200,label:next[1]+' '+next[2]}]:[])],
   spawn(){typeof fillMobs==='function'&&fillMobs(this)}}})
 if(maps[21])maps[21].portals.push({x:5540,to:31,at:200,label:'遠古叢林 Lv.120-130'})}
function addThemes3(){if(typeof WTHEME==='undefined'||typeof mkTheme!=='function')return;Object.assign(WTHEME,{
 jungle:mkTheme('#5a6a3a','#6ac84a','#ffb03a'),clock:mkTheme('#8a6a4a','#e8c070','#5ad8e8'),candy:mkTheme('#e8a0c0','#fff0f6','#7ad8ff'),aurora:mkTheme('#6a88a8','#e8f8ff','#7affd0'),
 dragon:mkTheme('#8a5a4a','#e8b080','#ff7a3a',1),abyss:mkTheme('#3a2a4a','#6a4a8a','#c87aff',1),rift:mkTheme('#2a2440','#8a7aff','#ff7ae0',1),heaven:mkTheme('#e8d8b0','#fffaf0','#ffd24a')})}
// 2D 世界地圖第三頁的位置（主遊戲用的是 3D 世界地圖，這裡只是補齊）
if(typeof POS!=='undefined')Object.assign(POS,{31:[12,30],32:[24,58],33:[36,28],34:[48,62],35:[60,30],36:[70,64],37:[82,34],38:[92,62]})
// ---------- 八種新怪物的 3D 模型（hero3d.js 的 mobModel 會先找 MOBM） ----------
Object.assign(MOBM,{
 vinecat(o){let {B,add,E,blush,T,boss}=o,c=boss?'#3a7a2a':'#5aa84a';B(c,0,34,0,30,28,34,1.6);B('#c8e8a0',0,30,12,22,18,24,0);B(c,0,74,6,27,24,25,1.6);E(10,78,27,.85);blush(18,70,25);for(let s of [-1,1]){add(new T.ConeGeometry(10,22,4),c,s*16,100,4,1.4,{r:[0,0,-s*.35]});B('#3a6a2a',s*24,10,10,9,8,12,1.2)}for(let i=0;i<5;i++)B(i%2?'#7ad85a':'#4a9a3a',Math.sin(i*1.3)*24,40+i*12,-22+i*3,7,7,7,1);add(Cat.tube([[0,36,-30],[10,50,-48],[0,70,-54],[-8,88,-46]],4),'#4a9a3a',0,0,0,1);B('#ff8ad0',-6,92,-44,8,6,6,1)},
 frog(o){let {B,add,E,T,boss}=o,c=boss?'#1a8a5a':'#3ac08a';B(c,0,32,0,46,30,40,1.7);B('#e8ffd8',0,24,16,36,18,26,0);for(let s of [-1,1]){B(c,s*22,62,8,16,16,16,1.5);B('#fff',s*22,66,18,10,10,6,1);B('#2a1a28',s*22,66,23,5,6,2.4,0);B(c,s*40,10,16,16,8,20,1.4)}B('#ff6a6a',0,36,40,22,5,4,0);B('#ffd84a',-24,44,26,5,5,3,0);B('#ffd84a',22,48,24,4,4,3,0)},
 windup(o){let {B,add,E,blush,T,boss}=o,c=boss?'#8a5a2a':'#c89a5a';add(new T.CylinderGeometry(26,30,48,16),c,0,32,0,1.6);B('#f0d8a8',0,76,2,26,24,24,1.6);E(10,78,24,.85);blush(18,70,22);for(let s of [-1,1]){add(new T.ConeGeometry(9,20,4),'#f0d8a8',s*15,100,0,1.4,{r:[0,0,-s*.35]});add(Cat.caps(4,30),c,s*34,40,0,1.2,{r:[0,0,s*.5]})}add(Cat.caps(4,30),'#8a8a8a',0,46,-38,1,{r:[Math.PI/2,0,0]});add(Cat.tor(14,4,16),'#d8c070',0,46,-56,1.2);add(Cat.tor(26,2.6,24),'#d8c070',0,32,0,.8,{r:[Math.PI/2,0,0]})},
 chime(o){let {B,add,E,T}=o;add(Cat.sm([[30,-2],[30,10],[22,40],[10,56],[.01,60]]),'#d8c070',0,30,0,1.5);B('#fff8d8',0,58,16,18,14,10,0);E(9,58,22,.8);add(Cat.caps(3,30),'#8a7a5a',0,18,0,1);B('#b89a4a',0,0,0,10,10,10,1.3);for(let s of [-1,1])B('#fff4c8',s*36,50,0,14,8,3,1,[0,0,s*.5]);add(Cat.tor(34,2,24),'#fff4c8',0,62,0,.6,{r:[Math.PI/2,0,0]})},
 gummy(o){let {B,E,blush,boss}=o,c=boss?'#e03a6a':'#ff6a9a',d='#ffb0c8';B(c,0,32,0,34,32,30,1.6);B(d,0,28,12,24,20,18,0);B(c,0,72,2,28,26,26,1.6);E(10,74,24,.85);blush(18,66,22);B(d,0,64,24,10,8,6,0);for(let s of [-1,1]){B(c,s*20,96,0,10,10,8,1.4);B(c,s*34,40,8,11,15,11,1.4);B(c,s*16,6,8,12,9,14,1.3)}B('#ffffff',-10,84,22,5,3,2,0)},
 cupcake(o){let {B,add,E,blush,T,boss}=o,c=boss?'#ff5aa0':'#ffb0d0';add(new T.CylinderGeometry(30,22,34,18),'#c8844a',0,18,0,1.6);for(let i=0;i<12;i++){let q=i/12*6.283;add(new T.BoxGeometry(3,34,2),'#a86a3a',Math.sin(q)*26,18,Math.cos(q)*26,0,{r:[0,q,0]})}B(c,0,48,0,36,22,34,1.6);B(c,0,64,0,26,18,24,1.4);E(10,50,30,.85);blush(18,42,28);B('#e8303a',0,84,0,9,9,9,1.3);for(let i=0;i<8;i++)B(['#7ad8ff','#ffe46a','#9aff8a'][i%3],Math.sin(i*2.3)*26,58+i%3*6,Math.cos(i*2.3)*22,3,2,2,0)},
 seal(o){let {B,E,blush,boss}=o,c=boss?'#8aa8c8':'#c8d8e8';B(c,0,26,-6,34,24,46,1.7);B('#f4fbff',0,22,12,26,16,30,0);B(c,0,52,26,26,24,24,1.6);E(9,56,44,.8);blush(16,48,44);B('#2a1a28',0,50,50,5,4,3,0);for(let s of [-1,1]){B('#9ab0c8',s*32,14,14,16,5,10,1.2,[0,0,s*.4]);B('#fff',s*10,46,48,2,6,1,0,[0,0,s*.8])}B('#9ab0c8',0,16,-50,20,6,12,1.2)},
 aurorafox(o){let {B,add,E,blush,T,boss}=o,c=boss?'#5ae8b0':'#7affd0';B(c,0,40,0,24,24,34,1.6);B('#ffffff',0,34,14,18,16,20,0);B(c,0,72,18,22,20,22,1.6);E(9,74,36,.8);blush(16,68,34);add(new T.ConeGeometry(6,16,8),c,0,64,42,1.2,{r:[Math.PI/2,0,0]});for(let s of [-1,1]){add(new T.ConeGeometry(9,24,4),c,s*13,96,16,1.4,{r:[0,0,-s*.3]});B(c,s*14,12,12,7,14,7,1.2);B(c,s*14,12,-16,7,14,7,1.2)}let n=boss?9:3;for(let i=0;i<n;i++){let q=(i-(n-1)/2)*.32;add(Cat.tube([[0,44,-28],[Math.sin(q)*30,70,-56],[Math.sin(q)*44,96,-50]],7),i%2?'#c8a8ff':'#7affd0',0,0,0,1)}},
 drake(o){let {B,add,E,blush,T,boss}=o,c=boss?'#b8301a':'#e8603a';B(c,0,44,0,30,30,36,1.6);B('#ffd8a0',0,38,14,22,22,24,0);B(c,0,80,18,24,22,26,1.6);E(10,84,38,.85);blush(18,76,36);for(let s of [-1,1]){add(new T.ConeGeometry(5,18,6),'#ffe8c8',s*12,104,14,1.2,{r:[-.3,0,-s*.2]});let w=new T.Shape;w.moveTo(0,0);w.quadraticCurveTo(26,30,56,24);w.quadraticCurveTo(48,4,52,-12);w.quadraticCurveTo(30,-2,0,-6);w.closePath();add(new T.ExtrudeGeometry(w,{depth:3,bevelEnabled:false}),'#ffb03a',s*20,56,-6,1.2,{r:[0,s>0?0:Math.PI,0]})}add(Cat.tube([[0,32,-30],[0,24,-56],[0,30,-80]],8),c,0,0,0,1.2);add(new T.ConeGeometry(8,16,4),'#ffd84a',0,32,-88,1,{r:[-Math.PI/2,0,0]})},
 bonecat(o){let {B,add,E,T,boss}=o,c=boss?'#c8b890':'#e8e0cc';for(let i=0;i<5;i++)B(c,0,24+i*12,-i*2,26-i*2,6,20-i,1.2);B(c,0,84,4,26,24,24,1.6);for(let s of [-1,1]){B('#2a1a28',s*10,88,24,7,8,3,0);add(new T.ConeGeometry(10,22,4),c,s*16,108,2,1.4,{r:[0,0,-s*.35]});add(new T.ConeGeometry(6,30,6),'#fff8e8',s*30,96,-6,1.2,{r:[0,0,-s*1.1]});B(c,s*18,8,8,8,8,10,1.2)}B('#ff5a3a',-10,88,26,3,3,1,0);B('#ff5a3a',10,88,26,3,3,1,0)},
 eye(o){let {B,add,T,boss}=o,c=boss?'#6a1a90':'#8a3ab0';B(c,0,56,0,34,34,34,1.7);B('#fff8f0',0,56,20,24,24,16,0);B(boss?'#ff3a3a':'#ffd24a',0,56,32,12,12,6,0);B('#1a0a20',0,56,36,6,8,3,0);for(let i=0;i<6;i++){let q=i/6*6.283;add(Cat.tube([[Math.sin(q)*20,30,Math.cos(q)*20],[Math.sin(q)*34,10,Math.cos(q)*34],[Math.sin(q)*30,-6,Math.cos(q)*30]],4),'#5a2a7a',0,0,0,1)}for(let s of [-1,1])add(new T.ConeGeometry(8,18,4),c,s*22,88,0,1.3,{r:[0,0,-s*.4]})},
 tentacle(o){let {B,add,E,T,boss}=o,c=boss?'#2a103a':'#4a2a6a';B(c,0,28,0,40,24,40,1.7);for(let i=0;i<7;i++){let q=i/7*6.283,r=i%2?16:22;add(Cat.tube([[Math.sin(q)*r,30,Math.cos(q)*r],[Math.sin(q)*(r+8),70,Math.cos(q)*(r+8)],[Math.sin(q)*r*.6,110+i%3*14,Math.cos(q)*r*.6]],6-i%2),i%2?'#6a3a8a':c,0,0,0,1.2);B('#c87aff',Math.sin(q)*r*.6,110+i%3*14,Math.cos(q)*r*.6,4,4,4,0)}B('#fff',0,40,36,9,9,5,1);B('#c87aff',0,40,40,5,5,2,0)},
 voidling(o){let {B,add,E,blush,T,boss}=o,c=boss?'#5a3ad8':'#9a7aff';B(c,0,56,0,28,30,26,1.6);B('#e8e0ff',0,52,12,20,20,16,0);E(10,60,24,.85);blush(18,52,22);for(let s of [-1,1])add(new T.ConeGeometry(10,24,4),c,s*16,90,0,1.4,{r:[0,0,-s*.35]});add(Cat.sm([[24,-2],[18,10],[8,22],[.01,30]]),c,0,22,0,1.2,{r:[Math.PI,0,0]});add(Cat.tor(40,2.2,32),'#ff7ae0',0,56,0,.6,{r:[Math.PI/2.4,0,0]});for(let i=0;i<4;i++)B('#ffe0ff',Math.sin(i*1.57)*46,56+Math.cos(i*1.57)*10,Math.cos(i*1.57)*20,4,4,4,0)},
 shardbeast(o){let {B,add,E,T,boss}=o,c=boss?'#c84ab0':'#5a4a7a';B(c,0,36,0,40,28,44,1.7);B(c,0,64,30,26,22,24,1.6);E(10,68,50,.85);for(let s of [-1,1]){B(c,s*26,10,18,10,12,12,1.3);B(c,s*26,10,-18,10,12,12,1.3);add(new T.ConeGeometry(8,20,4),c,s*14,86,30,1.3,{r:[0,0,-s*.3]})}for(let i=0;i<6;i++)add(new T.OctahedronGeometry(10+i%3*4),['#ff7ae0','#8ae8ff','#c8a8ff'][i%3],(i%2?1:-1)*(8+i*4),66+i*5,-20+i*8,1.2,{s:[.6,1.6,.6],r:[0,0,(i%2?1:-1)*.3]})},
 cherub(o){let {B,add,E,blush,T,boss}=o,c='#fff8ec';B(c,0,52,0,26,28,24,1.6);B('#fff',0,48,12,20,20,16,0);E(10,58,22,.85);blush(18,50,21);for(let s of [-1,1]){add(new T.ConeGeometry(9,20,4),c,s*15,84,0,1.4,{r:[0,0,-s*.35]});B('#ffffff',s*34,60,-12,22,12,4,1.2,[0,s*.4,s*.6]);B('#f4ecff',s*46,70,-16,14,8,3,1,[0,s*.4,s*.8])}add(Cat.tor(14,2.4,20),'#ffd24a',0,102,0,1,{r:[Math.PI/2,0,0]});add(new T.CylinderGeometry(4,8,26,8),boss?'#ffd24a':'#ffe8a0',22,38,16,1,{r:[0,0,-.6]})},
 seraph(o){let {B,add,E,blush,T,boss}=o,c=boss?'#ffc020':'#ffd24a';add(new T.CylinderGeometry(20,32,50,16),'#fff8ec',0,26,0,1.6);B('#fff8ec',0,74,2,26,24,24,1.6);E(10,76,24,.85);blush(18,68,22);for(let s of [-1,1]){add(new T.ConeGeometry(9,22,4),'#fff8ec',s*16,98,0,1.4,{r:[0,0,-s*.35]});for(let k=0;k<3;k++)B(k?'#fff4d0':'#ffffff',s*(36+k*14),70-k*14,-14,22-k*3,10,3,1.2,[0,s*.4,s*(.4+k*.35)])}add(Cat.tor(16,2.8,20),c,0,116,0,1.2,{r:[Math.PI/2,0,0]});add(new T.ConeGeometry(4,70,6),c,30,54,10,1.2,{r:[0,0,-.15]});add(new T.ConeGeometry(12,20,4),'#ffffff',30,92,10,1.2)}})
