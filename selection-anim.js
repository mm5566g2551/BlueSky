// 選角展示：獨立於戰鬥迴圈，使用遊戲原有的 Cat 模型、武器與關節動畫。
const SelectionAnim=(()=>{
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)},pulse=(u,a,b)=>Math.sin(Math.PI*clamp((u-a)/(b-a)))
 const ranged=new Set(['bow','xbow','gun','kunai','orb']),magic=new Set(['staff','holy','hourglass','orb'])
 const tint={bow:'#9bf58a',xbow:'#edc06f',gun:'#ffb449',kunai:'#c9baff',staff:'#bfb4ff',holy:'#ffe795',hourglass:'#99e8ff',orb:'#8ee6ff',scythe:'#df9bf9',claw:'#ffb7cc',blades:'#b4eaff',spear:'#fbeeae',glove:'#ffb38c',sword:'#fff0a8',wood:'#ffe2a0'}
 function attackPose(w,u,index,base){
  const K=SETS_A[AK(w)][index%SETS_A[AK(w)].length]
  let a=K[K.length-1][1]
  for(let i=1;i<K.length;i++)if(u<=K[i][0]){a=lp(K[i-1][1],K[i][1],smooth((u-K[i-1][0])/(K[i][0]-K[i-1][0])));break}
  a={...a,gw:wrapA(a.gw,base.gw),gl:wrapA(a.gl,base.gl)}
  let mix=smooth(u/.12)*smooth((1-u)/.22)
  return {...lp(base,a,mix),sq:a.sq||0}
 }
 function pose(w,t,manual,index){
  const b=Math.sin(t*3.1),rest=AN_REST[AK(w)]||{},base=pz({...rest,y:b*.65,hz:b*.025,tail:Math.sin(t*2)*.45,cape:b*.08})
  const auto=t%8.6
  let u=manual!=null?manual/1.08:(auto>=1.55&&auto<2.63?(auto-1.55)/1.08:auto>=6.25&&auto<7.33?(auto-6.25)/1.08:-1)
  if(u>=0&&u<1){
   const p=attackPose(w,u,manual!=null?index:(auto<4?Math.floor(t/8.6):Math.floor(t/8.6)+1),base)
   return {p,x:(ranged.has(w)||magic.has(w)?2:10)*pulse(u,.12,.95),face:1,attack:u,blink:false}
  }
  if(auto>=3.4&&auto<5.95&&manual==null){
   const v=(auto-3.4)/2.55,k=smooth(v/.18)*smooth((1-v)/.2),wave=Math.sin(v*Math.PI*7)
   let cute=pz({...rest,aL:-1.88-.20*wave,zL:.83+.26*wave,aR:(rest.aR??A0.aR)-.15,hz:.16+wave*.05,hx:-.075,tw:-.64,tail:.85+.25*wave,y:5*pulse(v,.15,.38)+4*pulse(v,.53,.73),lR:-.12,lL:.14,lean:-.06})
   // 把面向觀眾、舉爪打招呼和短跳連成一個完整動作。
   return {p:lp(base,cute,k),x:0,face:1,cute:v,blink:v>.24&&v<.33||v>.64&&v<.71}
  }
  return {p:base,x:0,face:1,blink:t%3.1>2.92}
 }
 function effect(ctx,w,state,scale,ox,feet,size){
  ctx.clearRect(0,0,size,size)
  const x=ox+state.x*scale,y=feet-53*scale,c=tint[w]||'#ffedaa'
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round'
  if(state.attack!=null){
   let u=state.attack,k=pulse(u,.24,.9),v=clamp((u-.29)/.58)
   if(k>0){
    ctx.globalAlpha=k*.9;ctx.shadowColor=c;ctx.shadowBlur=9*scale;ctx.strokeStyle=c;ctx.fillStyle=c
    if(ranged.has(w)&&!magic.has(w)){
     let xx=x+(26+v*63)*scale,yy=y-3*scale
     ctx.lineWidth=3*scale;ctx.beginPath();ctx.moveTo(xx-20*scale,yy);ctx.lineTo(xx,yy);ctx.stroke()
     ctx.fillStyle='#fff9dc';ctx.beginPath();ctx.arc(xx,yy,3.1*scale,0,Math.PI*2);ctx.fill()
    }else if(magic.has(w)){
     ctx.lineWidth=1.8*scale
     for(let j=0;j<2;j++){ctx.beginPath();ctx.ellipse(x+26*scale,y-10*scale,(12+v*22+j*5)*scale,(12+v*22+j*5)*scale*.68,.3+j,0,Math.PI*2);ctx.stroke()}
    }else{
     ctx.lineWidth=(4-2*v)*scale;ctx.beginPath();ctx.ellipse(x+12*scale,y,43*scale,38*scale,-.38,-1.19+v*.9,.91+v*.45);ctx.stroke()
     ctx.strokeStyle='#fff9e6';ctx.lineWidth=1.2*scale;ctx.beginPath();ctx.ellipse(x+12*scale,y,40*scale,35*scale,-.38,-1.2+v*.9,.85+v*.45);ctx.stroke()
    }
    for(let j=0;j<5;j++){let a=j*2.4,xx=x+(32+Math.cos(a)*v*37)*scale,yy=y+Math.sin(a)*v*33*scale;ctx.beginPath();ctx.arc(xx,yy,(1.2+j%2)*scale,0,Math.PI*2);ctx.fill()}
   }
  }
  if(state.cute!=null){
   const v=state.cute
   for(let j=0;j<3;j++){let q=clamp((v-.20-j*.115)/.44),a=Math.sin(q*Math.PI);if(a<=0)continue
    const xx=x+(38+j*11+Math.sin(q*5)*3)*scale,yy=feet-(87+q*28+j*3)*scale,r=(4+j%2*1.5)*scale
    ctx.globalAlpha=a*.87;ctx.fillStyle=j===1?'#ffcc6c':'#ff83ab';ctx.shadowColor='#fff3de';ctx.shadowBlur=3*scale
    ctx.beginPath();ctx.moveTo(xx,yy+r);ctx.bezierCurveTo(xx-r*2,yy-r*.4,xx-r,yy-r*1.9,xx,yy-r*.7);ctx.bezierCurveTo(xx+r,yy-r*1.9,xx+r*2,yy-r*.4,xx,yy+r);ctx.fill()
   }
  }
  ctx.restore()
 }
 function mount(stage,ch){
  const T=THREE,job=JOBS[ch.job]?ch.job:'novice',kind=kindOf(job),img=stage.querySelector('img')
  const canvas=document.createElement('canvas'),fx=document.createElement('canvas')
  canvas.className='select-model';fx.className='select-fx';canvas.setAttribute('aria-hidden','true');fx.setAttribute('aria-hidden','true')
  stage.append(canvas,fx)
  let ren,rig,scene,cam,raf=0,disposed=false,manualAt=-Infinity,index=-1,start=performance.now(),last=0,webgl=false
  const S=Math.min(640,Math.max(340,Math.round(stage.clientHeight*Math.min(1.5,devicePixelRatio||1)))),ctx=fx.getContext('2d')
  fx.width=fx.height=S
  let span=160,feet=S*.95,scale=S/span,w='wood'
  try{
   ren=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});ren.setPixelRatio(1);ren.setSize(S,S,false);ren.setClearColor(0,0)
   Cat.init();scene=new T.Scene();Cat.light(scene)
   rig=Cat.build({kind,job,tier:JOBS[job].tier,girl:Number(ch.pick)===1});rig.ph=0;scene.add(rig.root);w=AK(rig.wk)
   // 以多個攻擊關鍵影格決定視野，長槍、法杖、弓箭都不會被裁切。
   let maxX=0,maxY=0,minY=0
   for(let i=0;i<SETS_A[w].length;i++)for(const [,p] of SETS_A[w][i]){
    rig.fy=null;poseCat(rig,p,1,0,0,1,0,true);rig.root.updateMatrixWorld(true)
    let b=new T.Box3().setFromObject(rig.root);maxX=Math.max(maxX,Math.abs(b.min.x),Math.abs(b.max.x));maxY=Math.max(maxY,b.max.y);minY=Math.min(minY,b.min.y)
   }
   const bottom=Math.min(-4,minY-3),top=Math.max(145,maxY+5)
   span=Math.max(top-bottom,(maxX+14)*2,145);scale=S/span;feet=S+bottom*scale
   cam=new T.OrthographicCamera(-span/2,span/2,bottom+span,bottom,1,4000);cam.position.z=1500;rig.fy=null
   webgl=true;stage.classList.add('model-ready')
  }catch(e){
   console.warn('選角 3D 預覽無法使用，改用圖片動態展示',e)
   if(ren){ren.dispose();ren.forceContextLoss();ren=null}canvas.remove()
   const path=jobPath(job),line=path[2],fallback={gunner:'gun',brawler:'glove',dragoon:'spear',engineer:'xbow',chrono:'hourglass',blademaster:'blades',shinobi:'kunai',bladenin:'blades',tamer:'orb',elementer:'orb',bonemage:'scythe',hexer:'staff',cleric:'holy',inquisitor:'holy'}
   w=fallback[line]||({warrior:'sword',mage:'staff',archer:'bow',thief:'claw',pirate:'gun',priest:'holy',ninja:'kunai',summoner:'orb',necro:'scythe'}[kind])||'wood'
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  function tap(){manualAt=performance.now();index++;start=manualAt-1200;stage.focus({preventScroll:true})}
  function key(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tap()}}
  stage.addEventListener('click',tap);stage.addEventListener('keydown',key)
  function loop(now){
   if(disposed||!stage.isConnected)return
   raf=requestAnimationFrame(loop)
   if(document.hidden||now-last<31)return
   last=now
   const age=(now-start)/1000,m=(now-manualAt)/1000,manual=m<1.08?m:null
   const state=pose(w,reduced&&manual===null?0:age,manual,index)
   if(webgl){
    poseCat(rig,state.p,state.face,state.x,0,1,0,true);rig.blink(state.blink);ren.render(scene,cam)
   }else{
    let a=state.attack!=null?pulse(state.attack,.08,.96):0,c=state.cute!=null?pulse(state.cute,0,1):0
    img.style.transform='translate('+((ranged.has(w)?3:9)*a)+'%,'+(-3*c-1.2*Math.sin(age*3))+'%) rotate('+(a*8+c*Math.sin(age*10)*4)+'deg) scale('+(1+.035*a)+')'
   }
   if(ctx)effect(ctx,w,state,scale,S/2,feet,S)
  }
  raf=requestAnimationFrame(loop)
  return ()=>{disposed=true;cancelAnimationFrame(raf);stage.removeEventListener('click',tap);stage.removeEventListener('keydown',key);if(rig)Cat.dispose(rig.root);if(ren){ren.dispose();ren.forceContextLoss()}canvas.remove();fx.remove()}
 }
 return {mount}
})()
