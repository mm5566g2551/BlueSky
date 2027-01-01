// Keep game controls responsive without browser zoom or text/image callouts.
// Native text editing and scrolling remain available.
;(()=>{
 const edit=e=>e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])')
 const control=e=>e.target?.closest?.('button,a,[role="button"],label')
 const cancel=e=>{if(e.cancelable)e.preventDefault()}
 for(const name of ['gesturestart','gesturechange','gestureend'])document.addEventListener(name,cancel,{passive:false,capture:true})
 document.addEventListener('touchmove',e=>{if(e.touches.length>1)cancel(e)},{passive:false,capture:true})
 document.addEventListener('contextmenu',e=>{if(!edit(e))cancel(e)},{capture:true})
 document.addEventListener('dblclick',e=>{if(!edit(e))cancel(e)},{capture:true})
 document.addEventListener('selectstart',e=>{if(!edit(e))cancel(e)},{capture:true})
 document.addEventListener('dragstart',e=>{if(!edit(e))cancel(e)},{capture:true})
 let last=null
 document.addEventListener('touchend',e=>{
  if(edit(e)||control(e)||e.changedTouches.length!==1){last=null;return}
  const t=e.changedTouches[0],now=performance.now()
  if(last&&now-last.time<300&&Math.hypot(t.clientX-last.x,t.clientY-last.y)<28)cancel(e)
  last={time:now,x:t.clientX,y:t.clientY}
 },{passive:false,capture:true})
})()
