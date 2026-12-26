// 第二部分：難度（普通／惡夢／地獄）、每隻王的專屬珍藏裝、遠古裝備
// 在 rpg.js、jobs.js 之後載入；執行時才用到 game.js 的變數。
let diff=0,dwin={},shieldCd=0,potBuff=0
const DIFF=[{n:'普通',c:'#4ab05a',lv:0,xp:1,drop:1,coin:1},{n:'惡夢',c:'#a06ae0',lv:10,xp:1.5,drop:1.5,coin:1.5},{n:'地獄',c:'#e0483a',lv:20,xp:2,drop:2.2,coin:2}]
const D=()=>DIFF[diff]
const diffOpen=d=>d===0||d===1&&!!bosses[21]||d===2&&!!dwin[1]
const lvOf=M=>[M.lv[0]+D().lv,M.lv[1]+D().lv]
// 每隻王的專屬珍藏裝（只有那隻王會掉）
const BOSS_UNIQ={
 8:{k:'sporeCap',slot:'hat',name:'孢子貓耳帽',mods:{hp:60,spell:12},d:'擊殺時 20% 機率噴出毒孢子，附近敵人全部中毒'},
 0:{k:'pearGuard',slot:'armor',name:'蜜梨守衛鎧',mods:{hp:120,leech:2},d:'生命掉到 30% 以下時，3 秒內不受傷害（每 30 秒一次）'},
 9:{k:'yarnKing',slot:'ring',name:'毛線大王尾環',mods:{spd:8,aoe:12},d:'環繞類技能數量加倍'},
 1:{k:'golemHeart',slot:'amulet',name:'石像之心',mods:{hp:150,atk:10},d:'受到的傷害 -20%'},
 10:{k:'crabClaw',slot:'weapon',name:'巨鉗貓爪',mods:{atk:25,crit:6},d:'對王的傷害 +40%'},
 11:{k:'ratLamp',slot:'amulet',name:'小夜燈項圈',mods:{gold:60,spell:15},d:'金幣掉落翻倍，擊殺時 5% 機率掉貓罐頭'},
 12:{k:'snowPaw',slot:'boots',name:'雪掌肉球靴',mods:{spd:10,aoe:10},d:'移動速度每 1% 增加 1% 傷害'},
 13:{k:'catnipCrown',slot:'hat',name:'貓薄荷花冠',mods:{spell:25,cast:15},d:'技能 20% 機率自動再放一次'},
 14:{k:'mechCore',slot:'armor',name:'罐頭機甲核心',mods:{hp:300,atk:20},d:'召喚物 +2 隻，持續時間 +50%'},
 15:{k:'pharaoh',slot:'amulet',name:'法老金項圈',mods:{spell:30,crit:6},d:'落下類技能數量 +50%'},
 16:{k:'magmaBoots',slot:'boots',name:'熔岩爪靴',mods:{spd:10,atk:20},d:'翻滾和突進後留下熔岩，燒傷踩到的敵人'},
 17:{k:'thunderRing',slot:'ring',name:'雷霆尾環',mods:{crit:10,spell:20},d:'暴擊時放出連鎖閃電，打 3 隻敵人'},
 18:{k:'octoAmulet',slot:'amulet',name:'章魚女王的珍珠',mods:{hp:400,leech:3},d:'貓罐頭回滿全部生命，喝完 6 秒傷害 +30%'},
 19:{k:'boneBlade',slot:'weapon',name:'將軍骨刃',mods:{atk:40,crit:8},d:'擊殺時爆炸，傷害 60%'},
 20:{k:'iceHeart',slot:'armor',name:'冰晶之心',mods:{hp:600,spell:25},d:'環形衝擊類技能多一波'},
 21:{k:'nightmareCrown',slot:'hat',name:'夢魘貓王冠',mods:{atk:40,spell:40,crit:10},d:'所有傷害 +30%，受到的傷害 +15%'}}
for(let [m,U] of Object.entries(BOSS_UNIQ))UNIQUES.push({...U,boss:+m})
// 遠古：所有數值 ×1.3
const ANC=1.3
function makeAnc(it){if(!it||it.anc)return it;it.anc=1;it.base=Math.round(it.base*ANC);for(let k in it.mods)it.mods[k]=Math.round(it.mods[k]*ANC);it.name=nameOf(it);return it}
function makeBossUnique(map,ilvl){let U=UNIQUES.find(u=>u.boss===map);if(!U)return null;let it=makeItem(ilvl)
 Object.assign(it,{slot:U.slot,r:4,name:U.name,u:U.k,mods:{}});let bk=BASESTAT[U.slot][0];it.base=Math.round(bk==='flat'?6+ilvl*2.2:bk==='hp'?20+ilvl*7:bk==='spd'?4+ilvl*.4:6+ilvl)
 for(let k in U.mods)it.mods[k]=Math.round(U.mods[k]*(1+ilvl*.05));return it}
// 難度、遠古、王專屬的掉落（在原本的掉落之後呼叫）
function dropExtra(m){
 if(m.rift)return
 let ancP=diff===2?(m.boss?.2:.04):diff===1&&m.boss?.05:0
 for(let o of drops)if(o.t===clock&&o.it&&!o.it.anc&&o.it.r>=1&&Math.random()<ancP){makeAnc(o.it);sfx('drop',4)}
 if(m.boss&&maps[mapId].lv&&Math.random()<[.08,.15,.25][diff]){let it=makeBossUnique(mapId,(m.lv||1)+3);if(it){if(Math.random()<ancP)makeAnc(it);drops.push({x:m.x,y:m.y,t:clock,it});sfx('drop',4);damage.push({x:m.x,y:m.y-200,n:'王的專屬裝備！',t:clock,c:'#ffb04a'})}}
 if(diff&&!m.boss&&Math.random()<(m.elite?.1:m.mini?.002:.006)*(D().drop-1)){let it=makeItem((m.lv||1),m.elite?1:0,.02);if(Math.random()<ancP)makeAnc(it);drops.push({x:m.x+20,y:m.y,t:clock,it});sfx('drop',it.r)}
}
function setDiff(d){if(!diffOpen(d)||d===diff)return;diff=d;save();if(maps[mapId].lv&&mapId!==2){loadMap(mapId);damage.push({x,y:y-160,n:'難度：'+DIFF[d].n,t:clock,c:DIFF[d].c})}}
function diffHTML(){return '<div class=dsel>'+DIFF.map((q,i)=>'<button class="dp'+(i===diff?' on':'')+'" style="--dc:'+q.c+'" data-diff="'+i+'" '+(diffOpen(i)?'':'disabled')+'><b>'+q.n+'</b><small>'+(diffOpen(i)?(i?'怪物 +'+q.lv+' 級　經驗 ×'+q.xp:'一般'):i===1?'打倒普通的夢魘大貓解鎖':'打倒惡夢的夢魘大貓解鎖')+'</small></button>').join('')+'</div>'}
// 難度的畫面色調
function diffTint(){if(!diff||!maps[mapId].lv)return;let c=diff===1?'#5a2a9a':'#9a1a1a',v=ctx.createRadialGradient(VW/2,450,380,VW/2,450,VW*.64);v.addColorStop(0,c+'00');v.addColorStop(1,c+(diff===1?'66':'88'));box(0,0,VW,900,0,v)}
