// 介面設計系統「貓咪手帳」：奶油紙、焦糖描邊、縫線、貓耳與肉球。
// 電腦：右下角技能列加鍵盤提示；手機：大按鈕、放大的資訊框，直拿時畫面自動轉成橫向。
const UI={glass:'#fff7ea',glass2:'#ffffff',edge:'#8a5640',edge2:'#c98a5a',ink:'#4a2e28',mute:'#94705f',sky:'#2f8fc4',hp:'#ff7a88',hp2:'#e8485e',exp:'#e89a1e',or:'#f08a3a',pink:'#ff8fa3',
 serif:'"Zen Maru Gothic","Noto Sans TC","Noto Sans CJK TC",sans-serif',sans:'"Zen Maru Gothic","Noto Sans TC","Noto Sans CJK TC",sans-serif'}

// ---------- 畫面尺寸 ----------
let VW=1600,stageScale=1,touchUI=false,turned=false,HK=1,buttons=[]
function layoutButtons(){
 HK=touchUI?1.34:1
 buttons=touchUI?[[108,772,84,'L'],[298,772,84,'R'],[203,596,58,'U'],[452,806,56,'B'],
  [VW-128,754,100,'S'],[VW-330,806,70,'J'],[VW-352,640,62,'D'],[VW-214,582,74,'F'],[VW-68,436,46,'H'],
  ...(typeof asnLine==='function'&&asnLine()?[[VW-436,500,56,'Q2'],[VW-282,412,56,'Q3']]:[]),
  ...['I','K','P','J2','G','SHOP','O',...(BS.gm?['GM']:[])].map((k,i)=>[510+i*90,64,40,k])]
 :[...(typeof asnLine==='function'&&asnLine()?['S','F','Q2','Q3','D','H']:['S','F','D','H']).map((k,i,A)=>[VW-62-(A.length-1-i)*92,838,40,k]),...['I','K','P','J2','G','SHOP','O',...(BS.gm?['GM']:[])].map((k,i)=>[58+i*78,842,32,k])]
}
function resizeStage(){
 let w=innerWidth,h=innerHeight;turned=touchUI&&h>w*1.05;if(turned)[w,h]=[h,w]
 let a=Math.max(16/9,Math.min(2.22,w/h));VW=Math.round(900*a);let H=Math.min(h,w/a);stageScale=H/900
 let m=document.querySelector('main'),st=m.style;st.width=H*a+'px';st.height=H+'px';st.rotate=turned?'90deg':'';st.setProperty('--u',H*16/900*(touchUI?1.6:1)+'px')
 document.body.classList.toggle('touch',touchUI)
 let k=Math.min(2,Math.max(1,stageScale*(window.devicePixelRatio||1)));ui.width=Math.round(VW*k);ui.height=Math.round(900*k)
 if(ctx){let c=ui.getContext('2d');c.setTransform(k,0,0,k,0,0);c.lineJoin='round'}
 layoutButtons();if(typeof size3D==='function')size3D()
}
function setTouch(v){if(touchUI===v)return;touchUI=v;resizeStage();drawBackdrop();camera(0,true);display()}

// ---------- 圖形 ----------
function pawShape(X,Y,r,c,s,lw=2){for(let [a,b,w,h,q] of [[-.72,-.28,.27,.36,-.35],[-.27,-.72,.27,.38,-.1],[.27,-.72,.27,.38,.1],[.72,-.28,.27,.36,.35]]){ctx.beginPath();ctx.ellipse(X+a*r,Y+b*r,w*r,h*r,q,0,pi*2);fill(c,s,lw)}
 ctx.beginPath();ctx.moveTo(X,Y-r*.18);ctx.bezierCurveTo(X+r*.42,Y-r*.18,X+r*.72,Y+r*.3,X+r*.56,Y+r*.58);ctx.bezierCurveTo(X+r*.4,Y+r*.8,X+r*.2,Y+r*.6,X,Y+r*.62);ctx.bezierCurveTo(X-r*.2,Y+r*.6,X-r*.4,Y+r*.8,X-r*.56,Y+r*.58);ctx.bezierCurveTo(X-r*.72,Y+r*.3,X-r*.42,Y-r*.18,X,Y-r*.18);fill(c,s,lw)}
function fishShape(X,Y,r,c,s=OLC,lw=2){ctx.beginPath();ctx.moveTo(X-r,Y);ctx.quadraticCurveTo(X-r*.3,Y-r*.72,X+r*.45,Y-r*.1);ctx.lineTo(X+r,Y-r*.46);ctx.quadraticCurveTo(X+r*.8,Y,X+r,Y+r*.46);ctx.lineTo(X+r*.45,Y+r*.1);ctx.quadraticCurveTo(X-r*.3,Y+r*.72,X-r,Y);ctx.closePath();fill(c,s,lw);oval(X-r*.55,Y-r*.1,r*.09,r*.11,s||OLC)}
function clawShape(X,Y,r,c,s,lw=2){for(let i of [-1,0,1]){let a=X+i*r*.52;ctx.beginPath();ctx.moveTo(a+r*.42,Y-r*.9);ctx.quadraticCurveTo(a+r*.2,Y+r*.1,a-r*.42,Y+r*.9);ctx.quadraticCurveTo(a-r*.12,Y,a+r*.42,Y-r*.9);ctx.closePath();fill(c,s,lw)}}
function boltShape(X,Y,r,c,s,lw=2){ctx.beginPath();[[.15,-1],[-.55,.15],[-.05,.15],[-.2,1],[.6,-.25],[.08,-.25],[.42,-1]].forEach(([a,b],i)=>ctx[i?'lineTo':'moveTo'](X+a*r,Y+b*r));ctx.closePath();fill(c,s,lw)}
function flameShape(X,Y,r,c,s,lw=2){ctx.beginPath();ctx.moveTo(X,Y-r);ctx.bezierCurveTo(X+r*.2,Y-r*.4,X+r*.85,Y-r*.2,X+r*.7,Y+r*.4);ctx.bezierCurveTo(X+r*.5,Y+r,X-r*.5,Y+r,X-r*.7,Y+r*.4);ctx.bezierCurveTo(X-r*.8,Y,X-r*.4,Y-r*.1,X-r*.35,Y-r*.5);ctx.bezierCurveTo(X-r*.1,Y-r*.3,X,Y-r*.6,X,Y-r);ctx.closePath();fill(c,s,lw)}
function canShape(X,Y,r,c,s=OLC){box(X-r*.8,Y-r*.42,r*1.6,r*.95,r*.18,c,s,2.4);oval(X,Y-r*.42,r*.8,r*.26,'#e8eef4',0,s,2.4);fishShape(X,Y+r*.12,r*.42,'#fff',s,1.4)}
function boneShape(X,Y,r,c='#fff',s=OLC){for(let q of [s,c]){let w=q===s?r*.3:r*.15;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(X-r*.4,Y);ctx.lineTo(X+r*.7,Y);for(let i of [-.1,.2,.5]){ctx.moveTo(X+i*r,Y-r*(.5-i*.4));ctx.lineTo(X+i*r,Y+r*(.5-i*.4))}ctx.moveTo(X+r*.7,Y);ctx.lineTo(X+r,Y-r*.34);ctx.moveTo(X+r*.7,Y);ctx.lineTo(X+r,Y+r*.34);fill(null,q,w);oval(X-r*.65,Y,r*.36+(q===s?r*.07:0),r*.34+(q===s?r*.07:0),q)}oval(X-r*.74,Y-r*.06,r*.08,r*.1,s)}
const OLC='#4a2e28'
// 主動技能圖示（以原點為中心，半徑約 r）
function skillArt(i,r){if(i>=14)return skIcon(i,r);const c=skills[i][2],k=OLC
 if(i===0){clawShape(0,0,r*.9,c,k)}
 else if(i===1){flameShape(0,-r*.12,r,'#ff8a3a',k);flameShape(0,r*.22,r*.56,'#ffe07a');oval(-r*.18,r*.3,r*.08,r*.11,k);oval(r*.18,r*.3,r*.08,r*.11,k)}
 else if(i===2){fishShape(0,0,r*.95,'#9fe8ff',k);for(let a of [0,1,2]){ctx.save();ctx.translate(-r*.1,0);ctx.rotate(a*pi/3);ctx.beginPath();ctx.moveTo(-r*.3,0);ctx.lineTo(r*.3,0);fill(null,'#fff',r*.1);ctx.restore()}}
 else if(i===3){yarnBall(0,0,r*.82,'#ffd24a');boltShape(r*.1,0,r*.72,'#fff',k)}
 else if(i===4){yarnBall(-r*.1,r*.1,r*.62,c);for(let s of [-1,1])oval(-r*.1+s*r*.2,r*.02,r*.08,r*.12,k);ctx.beginPath();ctx.arc(-r*.1,r*.1,r*.92,-1.3,.4);fill(null,c,r*.12)}
 else if(i===5){for(let a of [-1,0,1]){ctx.beginPath();ctx.moveTo(a*r*.56-r*.3,r*.7);ctx.lineTo(a*r*.56,-r*(a?.25:.8));ctx.lineTo(a*r*.56+r*.3,r*.7);ctx.closePath();fill(a?'#e0a860':'#f5cc88',k,2)}}
 else if(i===6){boneShape(0,0,r*.92,'#c8ff8a',k);oval(r*.55,-r*.62,r*.15,r*.15,'#8ae04a',0,k,1.6);oval(-r*.1,r*.72,r*.12,r*.12,'#8ae04a',0,k,1.6)}
 else if(i===7){for(let a=0;a<3;a++){ctx.save();ctx.rotate(a*pi*2/3);ctx.beginPath();ctx.moveTo(0,-r*.12);ctx.quadraticCurveTo(r*.8,-r*.9,r*.9,r*.1);ctx.quadraticCurveTo(r*.6,-r*.3,0,-r*.12);ctx.closePath();fill(c,k,2);ctx.restore()}pawShape(0,r*.04,r*.32,'#fff',k,1.4)}
 else if(i===8){for(let a of [-1,1])boltShape(a*r*.42,a*r*.05,r*.8,a<0?'#9fe8ff':'#ffe27a',k)}
 else if(i===9){canShape(r*.1,r*.18,r*.82,'#ff7a5a',k);for(let a of [0,1,2]){ctx.beginPath();ctx.moveTo(-r*.5+a*r*.4,-r*.55);ctx.lineTo(-r*.8+a*r*.4,-r);fill(null,'#ffb03a',r*.12)}}
 else if(i===10){ctx.beginPath();ctx.moveTo(-r*.3,-r);ctx.lineTo(r*.3,-r);ctx.lineTo(r*.72,r*.8);ctx.lineTo(-r*.72,r*.8);ctx.closePath();fill('#fff0a0',k,2);pawShape(0,r*.12,r*.5,'#ffb03a',k,1.6)}
 else if(i===11){for(let a of [-1,0,1]){ctx.save();ctx.translate(a*r*.54,a?r*.18:-r*.12);ctx.rotate(-pi/2+.3);fishShape(0,0,r*.6,a?'#f0b878':'#ffd8a0',k,1.8);ctx.restore()}}
 else if(i===12){for(let a=0;a<8;a++){ctx.save();ctx.rotate(a*pi/4);ctx.beginPath();ctx.moveTo(-r*.1,-r*.34);ctx.quadraticCurveTo(0,-r*1.15,r*.26,-r*.96);ctx.quadraticCurveTo(r*.18,-r*.6,r*.1,-r*.34);ctx.closePath();fill(c,k,1.6);ctx.restore()}pawShape(0,r*.04,r*.32,'#fff',k,1.4)}
 else{for(let a of [0,1,2]){ctx.beginPath();ctx.moveTo(-r,-r*.4+a*r*.4);ctx.lineTo(-r*.3-a*r*.08,-r*.4+a*r*.4);fill(null,c,r*.12)}oval(r*.3,r*.1,r*.55,r*.48,'#3a3050',0,k,2);for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(r*.3+s*r*.5,-r*.1);ctx.lineTo(r*.3+s*r*.42,-r*.74);ctx.lineTo(r*.3+s*r*.1,-r*.32);ctx.closePath();fill('#3a3050',k,2);oval(r*.3+s*r*.2,r*.06,r*.1,r*.14,'#ffe27a')}}
}
function gemArt(i,r){if(i>=10)return gmIcon(i,r);const c=gems[i][2],k=OLC
 if(i===0)for(let a of [-1,0,1])pawShape(a*r*.55,a?r*.2:-r*.25,r*.5,c,k,1.6)
 else if(i===1)for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(s*r*.12,-r*.6);ctx.lineTo(s*r*.76,-r*.6);ctx.quadraticCurveTo(s*r*.6,r*.4,s*r*.36,r*.8);ctx.quadraticCurveTo(s*r*.12,r*.1,s*r*.12,-r*.6);ctx.closePath();fill('#fff',k,2)}
 else if(i===2){yarnBall(-r*.42,r*.2,r*.46,c);yarnBall(r*.42,-r*.2,r*.46,c)}
 else if(i===3){yarnBall(-r*.45,-r*.3,r*.42,c);ctx.beginPath();ctx.moveTo(-r*.2,0);ctx.bezierCurveTo(r*.9,-r*.6,-r*.2,r*.9,r*.9,r*.6);fill(null,k,r*.24);fill(null,c,r*.13)}
 else if(i===4){oval(0,r*.18,r*.9,r*.66,c,0,k,2);for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(s*r*.72,-r*.16);ctx.lineTo(s*r*.6,-r*.88);ctx.lineTo(s*r*.16,-r*.42);ctx.closePath();fill(c,k,2);oval(s*r*.32,r*.08,r*.1,r*.14,k)}ctx.beginPath();ctx.arc(-r*.1,r*.34,r*.1,0,pi);ctx.arc(r*.1,r*.34,r*.1,pi,0,true);fill(null,k,1.8)}
 else if(i===5)for(let [a,b,q] of [[-.4,.1,-.6],[.4,.1,.6],[0,-.4,0]])oval(a*r,b*r,r*.34,r*.56,'#8ed04a',q,k,2)
 else if(i===6){ctx.beginPath();ctx.moveTo(-r*.8,-r*.5);ctx.quadraticCurveTo(0,-r*.2,r*.8,-r*.5);fill(null,k,r*.14);ctx.beginPath();ctx.moveTo(-r*.4,-r*.36);ctx.lineTo(r*.4,-r*.36);ctx.lineTo(r*.4,r*.4);ctx.arc(0,r*.4,r*.4,0,pi);ctx.closePath();fill(c,k,2)}
 else if(i===7){ctx.beginPath();ctx.moveTo(-r*.7,-r*.4);ctx.quadraticCurveTo(0,-r*.7,r*.7,-r*.4);ctx.quadraticCurveTo(r*.4,r*.5,0,r*.6);ctx.quadraticCurveTo(-r*.4,r*.5,-r*.7,-r*.4);ctx.closePath();fill(c,k,2);oval(-r*.25,-r*.25,r*.16,r*.1,'#fff')}
 else if(i===8)flameShape(0,0,r*.92,c,k)
 else{oval(0,0,r*.84,r*.84,null,0,k,r*.16);oval(0,0,r*.84,r*.84,null,0,c,r*.09);clawShape(0,0,r*.56,c,k,1.5)}
}
const artC={}
function artURL(kind,i){let k=kind+i;if(artC[k])return artC[k];let c=document.createElement('canvas');c.width=c.height=96;paintOn(c,()=>{ctx.translate(48,48);if(kind==='s')skillArt(i,36);else if(kind==='g')gemArt(i,36);else if(kind==='paw')pawShape(0,4,36,i);else potionArt(36)});return artC[k]=c.toDataURL()}
const pawIc=(c='#f08a3a')=>'<img class="pi" src="'+artURL('paw',c)+'" alt="">'
function potionArt(r){canShape(0,0,r*.95,'#ff8fa3')}

// ---------- 面板與文字 ----------
const lum=c=>{if(c[0]!=='#')return 1;let n=parseInt(c.slice(1,7),16);return ((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255}
function cut(x0,y0,w,h,c){ctx.beginPath();ctx.roundRect(x0,y0,w,h,c)}
function hudPanel(x0,y0,w,h,c=14,alpha='f2',ears=false){
 let r=Math.min(h/2,c+6)
 if(ears)for(let s of [0,1]){let a=s?x0+w-52:x0+14;ctx.beginPath();ctx.moveTo(a,y0+6);ctx.quadraticCurveTo(a+(s?26:4),y0-22,a+(s?32:8),y0-20);ctx.quadraticCurveTo(a+(s?38:14),y0-22,a+38,y0+6);ctx.closePath();fill(UI.glass,UI.edge,3);ctx.beginPath();ctx.moveTo(a+10,y0+4);ctx.quadraticCurveTo(a+(s?24:9),y0-12,a+(s?29:11),y0-11);ctx.quadraticCurveTo(a+(s?33:17),y0-10,a+30,y0+4);fill('#ffb8b8')}
 cut(x0,y0,w,h,r);ctx.fillStyle=UI.glass+alpha;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=UI.edge;ctx.stroke()
 ctx.setLineDash([7,6]);cut(x0+6,y0+6,w-12,h-12,Math.max(4,r-6));ctx.lineWidth=1.6;ctx.strokeStyle='#e8c09a';ctx.stroke();ctx.setLineDash([])
}
function hudBar(x0,y0,w,h,v,c1,c2){
 cut(x0,y0,w,h,h/2);ctx.fillStyle='#ecd2b8';ctx.fill();v=Math.max(0,Math.min(1,v))
 if(v>0){cut(x0,y0,Math.max(h,w*v),h,h/2);let g=ctx.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fill();cut(x0+h*.4,y0+h*.18,Math.max(0,w*v-h*.8),h*.22,h*.1);ctx.fillStyle='#ffffff77';ctx.fill()}
 cut(x0,y0,w,h,h/2);ctx.lineWidth=2;ctx.strokeStyle=UI.edge;ctx.stroke()
}
function ttl(s,x0,y0,n,c=UI.ink,align='left',st){ctx.font='900 '+n+'px '+UI.serif;ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineWidth=5;ctx.strokeStyle=st||(lum(c)>.55?'#5a3428':'#fff7ea');ctx.strokeText(s,x0,y0);ctx.fillStyle=c;ctx.fillText(s,x0,y0)}
function lbl(s,x0,y0,n,c=UI.mute,align='left',wgt=700){ctx.font=wgt+' '+n+'px '+UI.sans;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(s,x0,y0)}
function diamond(x0,y0,r,c,s=UI.edge){ctx.beginPath();ctx.moveTo(x0,y0-r);ctx.lineTo(x0+r,y0);ctx.lineTo(x0,y0+r);ctx.lineTo(x0-r,y0);ctx.closePath();fill(c,s,2)}

// ---------- 下一步目標 ----------
let bestStreak=0
function goals(){
 let g=[['升到 Lv.'+(level+1),xp/needXp(),'#f5b83a']]
 if(skillPoints()>0)g.push(['技能點數可分配',1,'#b08af0'])
 let eq=SLOTS.map(s=>gear[s[0]]).filter(it=>it&&it.up<10).sort((a,b)=>upCost(a)-upCost(b))[0]
 if(eq)g.push(['強化 '+eq.name+' +'+(eq.up+1),Math.min(1,coins/upCost(eq)),'#ff9a4a'])
 if(streak>0&&streakT>clock)g.push(['刷新連殺紀錄 '+bestStreak,Math.min(1,streak/Math.max(10,bestStreak)),'#ff7a6a'])
 let nj=nextJobs().map(k=>JOBS[k].lv)[0];if(nj&&level<nj)g.push([['一','二','三','四'][JOBS[job].tier]+'轉：Lv.'+nj,level/nj,'#ff8fa3'])
 g.sort((a,b)=>b[1]-a[1])
 if(freePts())g.unshift(['分配天賦點 ×'+freePts(),1,'#5ab8e8'])
 if(level>=120&&pFree())g.unshift(['分配巔峰點 ×'+pFree(),1,'#ffc83a'])
 if(!FIELDS_OFF){let b=(bountyCheck(),bounty.list.find(b=>!b.got));if(b)g.push([b.done?'懸賞完成，去領獎':bName(b),b.done?1:b.n/b.need,'#7dd8ff'])}
 if(!FIELDS_OFF){let w=wbGoal();if(w)g.unshift(w)}
 if(FIELDS_OFF){let q=exDQGoal();if(q)g.splice(q[1]>=1?0:1,0,q)}
 if(canAdvance())g.unshift(['可以轉職了！去找貓師父',1,'#ff8fa3'])
 return g.slice(0,touchUI?2:3)
}
const sessionStart=performance.now();let playHour=1,toast=null
function checkPlaytime(){let h=(performance.now()-sessionStart)/3.6e6;if(h>=playHour){toast={text:'已經連續玩了 '+playHour+' 小時，起來伸個懶腰、喝口水吧',t:clock};playHour++}}

// ---------- 整個 HUD ----------
const KEYN={Q2:'Q',Q3:'E',GM:'F2',S:'Z',F:'V',D:'X',H:'H',I:'I',K:'K',P:'P',J2:'J',G:'M',SHOP:'B',O:'ESC'}
function drawHUD(t){
 checkPlaytime()
 // 角色框
 ctx.save();ctx.translate(20,touchUI?18:30);ctx.scale(HK,HK)
 hudPanel(0,0,372,118,18,'f4',true)
 oval(56,59,40,40,'#ffe4c0',0,UI.edge,3);{let c=kindOf(job),f={human:'#ffdcc0',warrior:'#f7a03e',mage:'#fbf0e0',archer:'#ee9a3e',thief:'#2c2834',pirate:'#9aa0a8',priest:'#fffdf8',ninja:'#f8ead4',summoner:'#a8784a',necro:'#2e2a38'}[c];if(c==='human')pawShape(56,62,24,UI.or);else{for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(56+s*25,52);ctx.lineTo(56+s*23,26);ctx.lineTo(56+s*5,38);ctx.closePath();fill(c==='mage'?'#8a6a62':c==='archer'&&s>0?'#4a3634':f,OLC,2.4)}oval(56,62,27,22,c==='archer'?'#fffaf0':f,0,OLC,2.4);if(c==='thief')oval(56,72,13,9,'#fff');for(let s of [-1,1]){oval(56+s*10,60,5,7,c==='thief'?'#ffe27a':OLC);oval(56+s*10,60,2.4,5,OLC)}oval(56,70,2.6,1.8,'#f0808c')}}
 if(BS.charName){
  lbl(BS.charName,112,18,18,UI.ink,'left',900)
  lbl('Lv.'+level+'　'+JOBS[job].n+(level>=120?' ✦'+plv:''),112,37,14,level>=120?'#c88a00':UI.mute,'left',800)
 }else{lbl('Lv.'+level,112,31,24,UI.ink,'left',900);lbl(JOBS[job].n+(level>=120?'　✦巔峰 '+plv:''),level>=100?198:186,33,16,level>=120?'#c88a00':UI.mute,'left',800);if(!touchUI)lbl('C 角色',352,33,12,UI.mute,'right')}
 hudBar(110,49,244,23,hp/maxHP(),UI.hp,UI.hp2);lbl(Math.ceil(hp)+' / '+maxHP(),232,61.5,14,'#fff','center',900)
 hudBar(110,80,244,13,xp/needXp(),'#ffe08a','#f5a62a');lbl('EXP '+Math.floor(xp*100/needXp())+'%',352,104,11,UI.mute,'right',800)
 oval(118,104,7,7,'#ffb92e',0,UI.edge,2);lbl(coins.toLocaleString(),130,105,14,UI.ink,'left',900)
 ctx.restore()
 // 小地圖 + 目標
 ctx.save();ctx.translate(VW-20-286*HK,touchUI?18:30);ctx.scale(HK,HK)
 let M=maps[mapId],S=250/width
 hudPanel(0,0,286,touchUI?100:122,18,'f4',true)
 lbl(M.name,20,24,18,UI.ink,'left',900);if(diff&&M.lv&&mapId!==2){ctx.font='900 18px '+UI.sans;let wn=ctx.measureText(M.name).width;box(26+wn,13,46,22,11,D().c);lbl(D().n,49+wn,24.5,13,'#fff','center',900)}lbl(rift&&rift.state==='run'?'第 '+rift.tier+' 層':M.lv?'Lv.'+lvOf(M).join('–'):'安全區',266,25,14,M.lv?{fit:'#3a9a4a',ok:'#c8781a',hard:'#d83a4a',easy:'#94705f'}[fitOf(M)[0]]:UI.mute,'right',900)
 ctx.save();cut(16,38,254,touchUI?50:68,8);ctx.fillStyle='#d8ecf0';ctx.fill();ctx.clip()
 let my=h=>44+(h-180)*(touchUI?.078:.108)
 for(let [l,r,h] of stages)box(18+l*S,my(h)+3,(r-l)*S,4,2,'#a8784e')
 for(let m of mobs)if(m.h>0&&m.wait<=clock&&!m.dead){let q=m.boss?5.5:m.elite?3.6:2.4;oval(18+m.x*S,my(m.y)-1,q,q,m.boss?'#a04ad8':m.elite?'#ffb400':'#f0654a')}
 for(let P of M.portals||[])oval(18+P.x*S,my(688)-1,4.4,4.4,'#3a9ae0',0,'#fff',1.4)
 if(M.stone)diamond(18+M.stone*S,my(688)-1,5,'#3ac8d8','#fff');if(M.rift)diamond(18+M.rift*S,my(688)-1,5,'#a06ae8','#fff')
 for(let n of M.npcs||[])oval(18+n.x*S,my(688)-1,3.2,3.2,'#4ab85a')
 pawShape(18+x*S,my(y)-2,7,'#ff7a1a','#fff',1.4);ctx.restore()
 let y0=touchUI?110:134,G=goals(),q=quest(),ql=touchUI?[q.slice(0,17)]:q.match(/.{1,17}/g).slice(0,2),h=(touchUI?22:26)+ql.length*21+G.length*34
 hudPanel(0,y0,286,h,16,'ec');ql.forEach((l,i)=>lbl(l,18,y0+24+i*20,14,'#c8602a','left',900))
 G.forEach(([n,v,c],i)=>{let yy=y0+26+ql.length*20+i*34;lbl(n,18,yy,13,UI.ink,'left',800);lbl(Math.floor(v*100)+'%',268,yy,12,UI.mute,'right',800);hudBar(18,yy+9,250,8,v,c,c)})
 ctx.restore()
 // 連擊
 if(hitEnd>t&&hits>=2){let Y=touchUI?232:204;ttl(hits+' HIT',34,Y,38,'#ffd24a');hudBar(36,Y+24,150,8,(hitEnd-t)/1.38,'#ffd24a','#ff9a3a')}
 if(focus>t)txt('反擊',x-viewOffset,y-150,30,'#ffe376')
 drawRiftHUD(t)
 let boss=mobs.find(m=>m.boss&&m.h>0&&m.wait<=clock&&!m.dead&&Math.abs(m.x-x)<950)
 if(boss){let bw=560,bx=VW/2-bw/2,by=(touchUI?136:36)+(rift&&rift.state==='run'?106:0)+(mapId===DG_ID&&dg?(touchUI?108:100):0);hudPanel(bx-18,by-8,bw+36,60,16,'f0',true);lbl(boss.name+'　Lv.'+boss.lv,VW/2,by+11,18,UI.ink,'center',900);hudBar(bx,by+26,bw,16,boss.h/boss.max,'#d88aff','#9a4ad8')}
 diffTint();drawFXScreen(t)
 if(toast&&clock-toast.t<6){ctx.globalAlpha=Math.min(1,(6-(clock-toast.t))*2,(clock-toast.t)*3);hudPanel(VW/2-300,700,600,50,14);lbl(toast.text,VW/2,726,17,UI.ink,'center',800);ctx.globalAlpha=1}
 for(let b of buttons)drawButton(b,t)
}
function drawButton([a,b,r,k],t){
 ctx.save();ctx.translate(a,b);let on=down(k),util=['I','K','P','J2','G','SHOP','O','GM'].includes(k),main=k==='S',f=r/40
 if(on)ctx.scale(.94,.94)
 ctx.globalAlpha=touchUI&&!util?.86:1
 oval(0,4,r+1,r+1,'#4a2e2844');oval(0,0,r,r,main?'#ff9a5a':on?'#ffd8a8':'#fff7ea',0,UI.edge,touchUI?4:3);oval(0,0,r*.86,r*.86,null,0,main?'#ffd0a8':'#f0d0b0',2);ctx.globalAlpha=1
 const cool=(left,tot)=>{if(left<=0)return;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r-3,-pi/2,-pi/2+2*pi*Math.min(1,left/tot));ctx.closePath();fill('#4a2e28b0');lbl(left.toFixed(1),0,1,r*.52,'#fff','center',900)}
 const nm=s=>{if(touchUI)lbl(s,0,r*.66,Math.max(15,r*.3),UI.ink,'center',900)},up=touchUI?-r*.14:0
 if(main){pawShape(0,r*.06,r*.6,'#fff',UI.edge,3)}
 else if(k==='F'){ctx.save();ctx.translate(0,up);skillArt(active,r*.52);ctx.restore();nm(skills[active][0])}
 else if(k==='Q2'||k==='Q3'){let i=k==='Q2'?0:1,id=aslots[i];if(id!=null&&skills[id]){ctx.save();ctx.translate(0,up);skillArt(id,r*.5);ctx.restore();nm(skills[id][0]);cool(aslotCd[i]-clock,asnCdOf(id))}else lbl('+',0,0,r*.8,'#c8a888','center',900)}
 else if(k==='D'){if(recharge>0)cool(recharge,.62);else{ctx.beginPath();ctx.arc(0,0,r*.4,.5,5.3);fill(null,OLC,r*.22);fill(null,'#ffb03a',r*.13);ctx.beginPath();ctx.moveTo(r*.52,-r*.5);ctx.lineTo(r*.5,-r*.04);ctx.lineTo(r*.12,-r*.24);ctx.closePath();fill('#ffb03a',OLC,2)}}
 else if(k==='H'){ctx.save();ctx.translate(0,-r*.04);potionArt(r*.6);ctx.restore();oval(r*.62,r*.6,r*.34,r*.34,UI.or,0,'#fff',2);lbl(potions,r*.62,r*.62,r*.4,'#fff','center',900)}
 else if(k==='I'){box(-r*.42,-r*.26,r*.84,r*.72,r*.2,'#c98a5a',OLC,2.4);ctx.beginPath();ctx.arc(0,-r*.26,r*.24,pi,0);fill(null,OLC,r*.12);pawShape(0,r*.12,r*.24,'#fff')}
 else if(k==='K'){ctx.save();skillArt(active,r*.56);ctx.restore()}
 else if(k==='P'){star(0,0,r*.76,freePts()?'#ffb92e':'#e0b080');oval(0,0,r*.16,r*.16,'#fff')}
 else if(k==='J2'){oval(0,r*.1,r*.5,r*.42,canAdvance()?'#ff8fa3':'#e8a868',0,OLC,2.2);for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(s*r*.48,0);ctx.lineTo(s*r*.42,-r*.56);ctx.lineTo(s*r*.1,-r*.28);ctx.closePath();fill(canAdvance()?'#ff8fa3':'#e8a868',OLC,2.2);oval(s*r*.19,r*.06,r*.07,r*.1,OLC)}}
 else if(k==='G'){box(-r*.5,-r*.36,r,r*.76,r*.08,'#c4e8a4',OLC,2.4);for(let i of [-1,1]){ctx.beginPath();ctx.moveTo(i*r*.17,-r*.34);ctx.lineTo(i*r*.17,r*.38);fill(null,'#7ab068',2)}ctx.beginPath();ctx.moveTo(-r*.34,r*.18);ctx.quadraticCurveTo(0,-r*.3,r*.26,0);fill(null,'#d8602a',r*.09);oval(r*.28,-r*.06,r*.11,r*.11,'#e8485e')}
 else if(k==='GM'){box(-r*.62,-r*.36,r*1.24,r*.72,r*.2,'#4a2e28',0);lbl('GM',0,1,r*.56,'#ffd24a','center',900)}
 else if(k==='SHOP'){lbl('🐾',0,0,r*.9,UI.ink,'center',900)}
 else if(k==='O'){lbl('⚙',0,0,r*1.05,UI.ink,'center',900)}
 else if(k==='U')lbl('▲',0,-2,r*.8,UI.or,'center',900)
 else if(k==='B')lbl('▼',0,3,r*.8,UI.or,'center',900)
 else if(k==='J'){ctx.beginPath();ctx.moveTo(0,-r*.5);ctx.lineTo(r*.48,r*.06);ctx.lineTo(r*.2,r*.06);ctx.lineTo(r*.2,r*.46);ctx.lineTo(-r*.2,r*.46);ctx.lineTo(-r*.2,r*.06);ctx.lineTo(-r*.48,r*.06);ctx.closePath();fill('#8ed04a',OLC,2.6)}
 else{ctx.scale(k==='L'?-1:1,1);ctx.beginPath();ctx.moveTo(-r*.3,-r*.42);ctx.lineTo(r*.44,0);ctx.lineTo(-r*.3,r*.42);ctx.closePath();ctx.lineJoin='round';fill(UI.or,UI.edge,3)}
 let n=k==='P'?freePts():k==='J2'&&canAdvance()?'!':0;if(n){oval(r*.72,-r*.7,r*.36,r*.36,'#e8485e',0,'#fff',2);lbl(n,r*.72,-r*.68,r*.42,'#fff','center',900)}
 const utilNames={I:'背包',K:'技能',P:'天賦',J2:'職業',G:'地圖',SHOP:'商城',O:'設定',GM:'管理'}
 if(utilNames[k]){let w=48,h=18,yy=-r-(touchUI?20:21);box(-w/2,yy,w,h,7,'#fff7eaee',UI.edge,1.5);lbl(utilNames[k],0,yy+h/2,13,UI.ink,'center',900)}
 if(!touchUI){let kw=k==='O'?38:26;box(-kw/2,r-9,kw,19,6,UI.edge,'#fff7ea',2);lbl(KEYN[k],0,r+1,13,'#fff','center',900)}
 ctx.restore()
}

// ---------- HTML 視窗外框 ----------
function win(title,sub,body,foot='',tabs=null){
 let tb=tabs?'<nav class="tabs">'+tabs.map(([k,n])=>'<button data-tab="'+k+'" class="'+(panel===k||panel==='travel'&&k==='w'+(wreg||(HUNT2.includes(mapId)||level>=30&&!TOWNS.includes(mapId)&&!R1.includes(mapId)?2:1))?'on':'')+'">'+n+'</button>').join('')+'</nav>':''
 return '<div class="win"><div class="wh"><div class="wt">'+pawIc()+'<h2>'+title+'</h2>'+(sub?'<span>'+sub+'</span>':'')+'</div>'+tb+'<button id="ok" class="x" aria-label="關閉">✕</button></div><div class="wb">'+body+'</div>'+(foot?'<div class="wf">'+foot+'</div>':'')+'</div>'
}
const CHAR_TABS=[['bag','裝備'],['skills','技能'],['tree','天賦'],['job','職業'],['union','聯盟']]


