// 背景音樂：四首輪播（隨機順序、不連續重複），淡入淡出；音量、開關沿用設定裡的「背景音樂」
// 原本合成的背景音樂停掉，改放這幾首
const BGM_LIST=[['assets/music/bgm1.mp3','貓咪冒險團'],['assets/music/bgm2.mp3','貓咪 RPG 打怪冒險'],['assets/music/bgm3.mp3','貓咪冒險團（二）'],['assets/music/bgm4.mp3','貓咪 RPG 打怪冒險（二）']]
const BGM2={el:null,i:-1,order:[],started:false,fade:0}
function bgm2Next(){if(!BGM2.order.length){let o=BGM_LIST.map((_,i)=>i);for(let i=o.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}if(o[0]===BGM2.i&&o.length>1)[o[0],o[1]]=[o[1],o[0]];BGM2.order=o}BGM2.i=BGM2.order.shift();return BGM_LIST[BGM2.i]}
function bgm2Vol(){return muted||!BGM.on||document.hidden||!bgmTown()?0:Math.min(1,BGM.level/100*.6)}
function bgm2Play(next){if(!BGM2.el){let a=new Audio();a.preload='auto';a.addEventListener('ended',()=>bgm2Play(true));a.addEventListener('error',()=>setTimeout(()=>bgm2Play(true),1500));BGM2.el=a}
 let a=BGM2.el;if(next||!a.src){let [src]=bgm2Next();a.src=src;a.volume=0}
 let p=a.play();if(p&&p.catch)p.catch(()=>{BGM2.started=false});BGM2.started=true}
// 第一次點畫面或按鍵後才能開始放（瀏覽器規定）
for(const ev of ['pointerdown','keydown','touchend'])addEventListener(ev,()=>{if(!BGM2.started&&BGM.on&&!muted)bgm2Play(false)},true)
// 音量慢慢跟上設定；切換分頁、關掉音樂時淡出暫停
setInterval(()=>{let a=BGM2.el;if(!a)return;let v=bgm2Vol(),c=a.volume;if(Math.abs(c-v)>.01)a.volume=Math.max(0,Math.min(1,c+(v-c)*.25));else a.volume=v
 // iPhone 不能調音量：要靜音時直接暫停
 if(v===0&&!a.paused&&(c<.02||Math.abs(a.volume-c)<.001&&c>.5))a.pause();else if(v>0&&a.paused&&BGM2.started){let p=a.play();if(p&&p.catch)p.catch(()=>{})}},100)
// 登入畫面已經點過了，進遊戲就直接開始放
setTimeout(()=>{try{if(navigator.userActivation&&navigator.userActivation.hasBeenActive&&BGM.on&&!muted&&!BGM2.started)bgm2Play(false)}catch{}},800)
// 主城放這幾首；野外島、大遠征照地圖風格放原本合成的音樂
const bgmTown=()=>typeof hubOn==='function'&&hubOn()&&!(typeof fieldFrame!=='undefined'&&fieldFrame)&&!(typeof exFrame!=='undefined'&&exFrame)
{const _w=bgmWant;bgmWant=function(){if(bgmTown())return null;if(typeof exFrame!=='undefined'&&exFrame)return 'magic';return _w()}}
setInterval(()=>{if(bgmTown()&&BGM.theme&&typeof ac!=='undefined'&&ac&&BGM.bus){try{BGM.bus.gain.cancelScheduledValues(ac.currentTime);BGM.bus.gain.setTargetAtTime(0,ac.currentTime,.25)}catch{}BGM.theme=null;BGM.want=null}
 if(!bgmTown()&&BGM.on&&!muted&&typeof audio==='function'&&!(typeof ac!=='undefined'&&ac))try{audio()}catch{}},200)
{const _t=bgmToggle;bgmToggle=function(){_t();if(BGM.on&&!BGM2.started)bgm2Play(false)}}
bgmHTML=function(){let T=MUSIC[BGM.theme],t=bgmTown()?(BGM2.i>=0?BGM_LIST[BGM2.i][1]:''):(T?T.name:'');return '<div class="settings-card"><div class="settings-line"><b>背景音樂</b><output id="bgm-value">'+BGM.level+'%</output></div><input id="bgm-volume" aria-label="背景音樂音量" type="range" min="0" max="100" step="5" value="'+BGM.level+'"><div class="settings-line"><small>'+(BGM.on?(t?'正在播放：'+t:'點一下畫面就會開始播放'):'背景音樂已關閉')+'</small><span>'+(bgmTown()?'<button class="ghost" data-bgm-skip '+(BGM.on?'':'disabled')+'>下一首</button> ':'')+'<button class="ghost" data-bgm-toggle>'+(BGM.on?'關閉音樂':'打開音樂')+'</button></span></div></div>'}
document.addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-bgm-skip]');if(b){e.stopPropagation();bgm2Play(true);setTimeout(()=>{try{display()}catch{}},300)}},true)
