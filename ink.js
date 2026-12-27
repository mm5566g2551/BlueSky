// Screen-space strokes. Convert to world space once, on release.
const Ink=(()=>{
 const tau=2*Math.PI,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const series=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
 const polar=(t,r=1)=>[Math.cos(t)*r,Math.sin(t)*r]
 const shapes={
  line:['貫穿一擊','沿線穿透',[[0,0],[1,0]]],
  circle:['貓掌陣','小圈集中，大圈清怪',series(40,t=>polar(t*tau)),1],
  vee:['雙牙','兩側夾擊',[[0,0],[.5,1],[1,0]]],
  triangle:['冰晶結界','定住小怪',[[.5,0],[1,1],[0,1],[.5,0]],1],
  bolt:['連鎖雷擊','跳向附近敵人',[[.85,0],[0,.55],[1,.45],[.15,1]]],
  spiral:['黑洞','聚攏小怪',series(60,t=>polar(t*tau*1.75,1-.94*t))],
  heart:['貓咪祝福','恢復生命，冷卻 12 秒',series(50,u=>{let t=u*tau;return [16*Math.sin(t)**3,-13*Math.cos(t)+5*Math.cos(2*t)+2*Math.cos(3*t)+Math.cos(4*t)]}),1],
  star:['星辰隕落','重擊，冷卻 6 秒',series(5,t=>polar(2*t*tau-Math.PI/2)),1],
  arch:['月牙','沿弧線掃擊',series(20,t=>[t,1-4*t*(1-t)])],
  wave:['冰浪','沿波形緩凍',series(32,t=>[t,.35*Math.sin(t*tau)])],
  cross:['十字斬','一筆交叉或兩線相交',[[0,0],[1,1],[0,1],[1,0]]]
 }
 const families={
  novice:['毛球雨','#ffce83'],warrior:['裂地劍陣','#ff965a'],mage:['隕火陣','#ffa353'],
  archer:['翠羽箭雨','#55ffd7'],thief:['迴旋刃陣','#d297ff'],pirate:['艦砲齊射','#ffbc66'],
  priest:['聖光降臨','#ffe486'],ninja:['風魔手裏劍','#ff859f'],summoner:['獸靈踏印','#92ef90'],necro:['幽魂漩渦','#ac98ff']
 }
 const family=()=>jobPath()[1]||'novice'
 function bounds(p){
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
  for(let [X,Y] of p){l=Math.min(l,X);r=Math.max(r,X);t=Math.min(t,Y);b=Math.max(b,Y)}
  return {cx:(l+r)/2,cy:(t+b)/2,w:r-l,h:b-t}
 }
 // Arc-length sampling removes dependence on mouse speed or touch refresh rate.
 const N=40
 function sample(p,loop){
  let {cx,cy,w,h}=bounds(p),len=[0],j=1
  for(let i=1;i<p.length;i++)len.push(len[i-1]+dist(p[i-1],p[i]))
  return Array.from({length:N},(_,i)=>{
   let s=len.at(-1)*i/(loop?N:N-1)
   while(j<len.length-1&&len[j]<s)j++
   let u=(s-len[j-1])/(len[j]-len[j-1]||1)
   return [(p[j-1][0]*(1-u)+p[j][0]*u-cx)/(w||1),(p[j-1][1]*(1-u)+p[j][1]*u-cy)/(h||1)]
  })
 }
 const templates=Object.entries(shapes).slice(1).map(([id,[,,path,loop]])=>[id,sample(path,loop),loop])
 function identify(p){
  if(p.length<2)return ''
  let {w,h}=bounds(p),size=Math.max(w,h),gap=dist(p[0],p.at(-1)),len=0
  for(let i=1;i<p.length;i++)len+=dist(p[i-1],p[i])
  if(size<38)return ''
  if(gap>len*.93||gap>=size*.95&&len<gap*1.25&&p.every(q=>nearPath([p[0],p.at(-1)],q,size*.075)))return 'line'
  if(Math.min(w,h)<size*.17||len>size*6.6)return ''
  let closed=gap<size*.35,open=sample(p,false),ring=closed?sample([...p,p[0]],true):null
  let best=.19,id=''
  for(let [name,ref,loop] of templates){
   if(loop&&!closed)continue
   let pts=loop?ring:open
   for(let rev of [1,-1])for(let mirror of [1,-1])for(let k=0;k<(loop||name==='spiral'?N:1);k++){
    let sum=0
    for(let i=0;i<N;i++){
     let [a,b]=pts[rev===1?i:N-1-i],[c,d]=ref[(i+k)%N]
     if(name==='spiral'){
      let angle=tau*1.75*k/N
      ;[c,d]=[ref[i][0]*Math.cos(angle)-ref[i][1]*Math.sin(angle),ref[i][0]*Math.sin(angle)+ref[i][1]*Math.cos(angle)]
     }
     sum+=(a-c*mirror)**2+(b-d)**2
     if(sum>best*best*N)break
    }
    if(sum<best*best*N){best=Math.sqrt(sum/N);id=name}
   }
  }
  return id
 }
 let enabled=true,pen=null,pending=null,last=null,fx=[],message='',until=0,ready={}
 try{enabled=localStorage.getItem('blue-ink')!=='off'}catch{}
 function cancel(){pen=pending=null;if(queued==='INK')queued=''}
 function reset(){cancel();last=null;fx=[];until=0;if(motion?.ink)motion=null}
 function hint(s){message=s;until=clock+1.2}
 function start(e,p){
  if(!enabled||modal||portrait||maps[mapId].town||e.button!==0)return false
  if(!pen){ui.setPointerCapture(e.pointerId);pen={id:e.pointerId,p:[p],time:performance.now()}}
  return true
 }
 function move(e){
  if(pen?.id!==e.pointerId)return
  let p=uiPt(e)
  if(dist(p,pen.p.at(-1))>=4&&pen.p.length<512)pen.p.push(p)
 }
 const side=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 function crosses([a,b],[c,d]){return side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0}
 function end(e){
  if(pen?.id!==e.pointerId)return
  move(e)
  let {p,time}=pen;pen=null
  if(e.type!=='pointerup'||modal||portrait||hp<=0)return
  let {cx,cy,w,h}=bounds(p)
  if(Math.max(w,h)<28){if(e.pointerType==='mouse')press('S');return}
  let id=identify(p)
  if(!id){hint('再畫一次 · 試試直線或圓圈');return}
  let path=p.map(([a,b])=>[a+viewOffset,b]),line=[path[0],path.at(-1)]
  if(id==='line'&&last?.id==='line'&&clock-last.t<1&&crosses(last.line,line))id='cross'
  if(ready[id]>clock){hint(shapes[id][0]+' · '+Math.ceil(ready[id]-clock)+' 秒');return}
  if(cd>.48&&dash<=0){hint('施放中');return}
  pending={id,path,line,cx:cx+viewOffset,cy,w,h,fast:performance.now()-time<400,skill:active}
  queued='INK';expires=clock+Math.max(.25,cd+.12,dash+.12)
 }
 function take(){
  let g=pending;pending=null
  return g&&g.skill===active?g:null
 }
 function live(m){
  if(m.dead||m.h<=0||m.wait>clock||Math.abs(m.x-x)>1000)return false
  if(mapId===DG_ID&&dg&&[DGL.gate1,DGL.gate2,DGL.gate3].some((a,i)=>dg.gate[i]&&(m.x-a)*(x-a)<0))return false
  return true
 }
 const center=m=>[m.x,m.y-(kinds[m.type]?.mid||40)*m.r]
 function nearPath(p,[a,b],r){
  for(let i=1;i<p.length;i++){
   let [l,t]=p[i-1],dx=p[i][0]-l,dy=p[i][1]-t,u=clamp(((a-l)*dx+(b-t)*dy)/(dx*dx+dy*dy||1))
   if(Math.hypot(a-l-u*dx,b-t-u*dy)<=r)return true
  }
  return false
 }
 function cast(g){
  if(!enabled||g.skill!==active||ready[g.id]>clock||hp<=0)return
  let {id,cx,cy,w,h,path}=g,base=family(),[name,col]=families[base],q=stats()
  let linked=id!=='heart'&&last&&last.id!==id&&clock-last.t<1.6
  last={...g,t:clock};casts++
  if(id==='heart'||id==='star')ready[id]=clock+(id==='heart'?12:6)
  let rx=Math.min(440,Math.max(86,w*.54)*q.aoe),ry=Math.min(330,Math.max(86,h*.54)*q.aoe)
  let c=({bolt:'#ffe37a',heart:'#ff93bc',wave:'#78eaff',triangle:'#89eaff',star:'#ffdd75',spiral:'#c197ff'})[id]||col
  let power=({star:2.6,bolt:1.15,spiral:.85,triangle:.9,cross:1.6,vee:1.35,circle:1.55-.65*clamp((w+h-240)/820)})[id]||1
  let s={k:active,p:q.power*power*(linked?1.15:1)*(more()?1.2:1),g:links.slice(),color:c,el:skDef(active)?.el}
  let effect={...g,base,rx,ry,c,t:clock,arcs:[]}
  fx.push(effect)
  if(typeof mpIn==='function'&&mpIn())mpSend({t:'fx',sk:active,x:Math.round(cx),y:Math.round(cy+40),d:dir})
  hint((linked?'連繪 +15% · ':'')+(id==='circle'?name:shapes[id][0]))
  if(id==='heart'){
   let old=hp;hp=Math.min(maxHP(),hp+Math.round(maxHP()*.12))
   damage.push({x,y:y-125,n:'+'+(hp-old),t:clock,c:'#9affad'});rings.push({x,y:y-45,t:clock,r:90,c});return
  }
  csOnCast(active);asnOnCast(active)
  let candidates=mobs.filter(live),targets=candidates.filter(m=>{
   let pt=center(m)
   if(['line','wave','arch'].includes(id))return nearPath(path,pt,42*q.aoe+22*m.r)
   return Math.hypot((pt[0]-cx)/(rx+15*m.r),(pt[1]-cy)/(ry+15*m.r))<=1
  }).sort((a,b)=>dist(center(a),[cx,cy])-dist(center(b),[cx,cy])).slice(0,12)
  if(id==='bolt')targets=targets.slice(0,1)
  let extra=(id==='bolt'?4:0)+(links.includes(3)?3:0)+(links.includes(2)?2:0)
  let first=targets.length
  while(extra-->0&&targets.length){
   let a=center(targets.at(-1)),next=candidates.filter(m=>!targets.includes(m)&&dist(a,center(m))<310).sort((m,n)=>dist(a,center(m))-dist(a,center(n)))[0]
   if(!next)break
   effect.arcs.push([a,center(next)]);targets.push(next)
  }
  if(id==='bolt'&&targets.length)effect.arcs.push([[x,y-60],center(targets[0])])
  let n=0
  for(let m of targets){
   if(!live(m))continue
   let mult=n++<first?1:.75
   if(id==='triangle'||id==='wave')if(!m.boss)m.ice=clock+(id==='triangle'?1.6:.65)
   if(id==='spiral'&&!m.boss&&!m.dg&&Number.isFinite(m.lo)&&Number.isFinite(m.hi))m.x=Math.max(m.lo,Math.min(m.hi,m.x+(cx-m.x)*.72))
   if(id==='circle'){
    if(base==='warrior'||base==='pirate')mult*=m.boss?1.25:1
    if(base==='mage')s.el='fire'
    if(base==='priest')hp=Math.min(maxHP(),hp+Math.round(maxHP()*.003))
    if(base==='necro'&&!m.boss)m.ice=clock+.8
    if(base==='summoner')mult*=1+Math.min(3,pets.length)*.1
   }
   let count=id==='vee'||id==='cross'||(id==='circle'&&['thief','ninja'].includes(base))?2:1
   if(links.includes(0)&&active<7)count=Math.max(count,2)
   for(let j=0;j<count&&live(m);j++)hit(m,s,mult*(count===2?.65:1))
  }
  if(links.includes(10)||uHas('catnipCrown')&&Math.random()<.2)effect.echo={targets,s}
 }
 function tick(){
  for(let f of fx)if(f.echo&&clock-f.t>=.35){
   let {targets,s}=f.echo;f.echo=null
   for(let m of targets)if(live(m))hit(m,s,.6)
   rings.push({x:f.cx,y:f.cy,t:clock,r:f.rx,c:f.c})
  }
  fx=fx.filter(f=>clock-f.t<.58)
 }
 function stroke(path,c,width=6){
  ctx.beginPath()
  for(let p of path)ctx.lineTo(...p)
  fill(null,c,width+5);fill(null,'#ffffed',width*.44)
 }
 function draw(){
  ctx.save();ctx.lineCap='round'
  for(let f of fx){
   let {id,cx:X,cy:Y,c,rx,ry,base}=f,u=(clock-f.t)/.58
   ctx.save();ctx.globalAlpha=clamp(1.4-u*1.4)
   stroke(f.path,c,4)
   for(let [a,b] of f.arcs)stroke([a,[(a[0]+b[0])/2+16,(a[1]+b[1])/2-27],b],c)
   if(id==='cross'||id==='vee'){
    for(let d of [-1,1])stroke([[X+d*rx,Y-ry],[X-(id==='vee'?0:d*rx),Y+ry]],c,9)
   }else if(id==='spiral'){
    stroke(series(55,i=>{let [a,b]=polar(i*tau*2+u*7,i);return [X+a*rx,Y+b*ry]}),c)
   }else if(id==='circle'||id==='star'){
    let floor=Y+ry*.68
    oval(X,floor,rx,ry*.31,c+'33',0,c,5)
    oval(X,floor,rx*.86,ry*.25,null,0,'#fffbe1',2)
    pawShape(X,floor,24,c,'#fff',2)
    for(let i=0;i<10;i++){
     let a=i*tau/10+u*2,b=X+Math.cos(a)*rx,d=floor+Math.sin(a)*ry*.31
     star(b,d,9,c)
     let v=clamp(u*2.1-(i%4)*.15),px=X+(i-4.5)*rx*.2,py=floor-(1-v)*(ry*2+140)
     if(id==='star'){star(px,py,27,c);continue}
     if(base==='archer'){
      stroke([[px+32,py-95],[px,py]],c,4)
      stroke([[px-4,py-20],[px,py],[px+15,py-14]],c,3)
     }else if(base==='thief'||base==='ninja'){
      ctx.save();ctx.translate(b,Y+Math.sin(a)*ry*.8);ctx.rotate(a+u*8)
      star(0,0,32,c);star(0,0,16,'#fff');ctx.restore()
     }else if(base==='warrior'||base==='priest'){
      stroke([[px,floor],[px+(base==='warrior'?22:0),py]],c,8)
     }else if(base==='summoner')pawShape(px,py,21,c,'#fff',2)
     else{glow(px,py,45,c+'cc');oval(px,py,14,14,base==='pirate'?'#44384a':c,0,'#fff',3)}
    }
   }else if(id==='heart')pawShape(x,y-65-u*90,28,c,'#fff',3)
   ctx.restore()
  }
  ctx.restore()
 }
 function overlay(){
  if(modal||portrait)return
  ctx.save()
  if(pen){
   let p=pen.p,lastPt=p.at(-1)
   ctx.lineCap='round';ctx.shadowColor='#03dcbb';ctx.shadowBlur=10
   stroke(p,'#20daba');oval(...p[0],9,9,'#fff9ce');star(...lastPt,16,'#fff')
   ctx.shadowBlur=0
   if(p.length>2){
    if(pen.n!==p.length){pen.preview=identify(p);pen.n=p.length}
    let id=pen.preview
    if(id){
     let label=id==='circle'?families[family()][0]:shapes[id][0]
     txt(label,Math.max(110,Math.min(VW-110,lastPt[0])),Math.max(48,lastPt[1]-38),24,'#fffae1','center','#126355',5)
    }
   }
  }else if(clock<until){
   ctx.globalAlpha=clamp((until-clock)*4)
   box(VW/2-160,596,320,44,22,'#174b46e8','#ffdfaa',2)
   lbl(message,VW/2,618,22,'#fff5d8','center',900)
  }
  ctx.restore()
 }
 function guide(){
  let list=Object.entries(shapes).map(([id,[name,desc,path]])=>{
   let pts=sample(path,false).map(([a,b])=>[24+a*34,24+b*34].join(',')).join(' ')
   return '<div class="ink-item"><svg viewBox="0 0 48 48"><polyline points="'+pts+'" fill="none" stroke="#128276" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b>'+(id==='circle'?families[family()][0]:name)+'</b><small>'+desc+'</small></div></div>'
  }).join('')
  return '<div class="settings-card"><div class="settings-line"><b>繪製攻擊 · '+JOBS[job].n+'</b><button class="ghost" data-ink aria-pressed="'+enabled+'">'+(enabled?'已開啟 · 點此關閉':'已關閉 · 點此開啟')+'</button></div><details><summary style="cursor:pointer">查看 11 種畫法與連招</summary><p>在戰鬥區用滑鼠左鍵或手指直接畫在敵人身上，放開施放。離角色太遠無法命中。快速畫完可縮短起手，1.6 秒內換圖案可增加 15% 傷害。</p><div class="ink-grid">'+list+'</div><small>沿用主動技能的威力、等級與施放間隔。原技能仍可用技能鍵施放。愛心回復 12% 生命。</small></details></div>'
 }
 function toggle(){
  enabled=!enabled;reset()
  try{localStorage.setItem('blue-ink',enabled?'on':'off')}catch{}
  display()
 }
 return {start,move,end,take,cast,tick,draw,overlay,cancel,reset,guide,toggle,identify,shapes}
})()
