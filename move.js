// 死亡細胞式操作手感：慣性、土狼時間、跳躍預輸入、可變跳躍高度、快速下落、空中翻滾、下衝攻擊、預判鏡頭
let vx=0,lastGround=0,jumpBuf=-9,jumpCut=true,airDashed=false,plunge=false,landT=-9,landV=0,camLook=0,dustT=0
const COYOTE=.1,BUFFER=.14
function maxRun(){return 380*(1+stat('spd')/100)*cashSpd()}

function tryJump(){
 if(climb){climb=null;vel=-760;jumps=1;jumpCut=false;return true}
 if(jumps===0){
  vel=-1080;jumps=1;jumpCut=false;lastGround=-9
  burst(x,y-4,8,'#e8dcc0',180,.35,4,300);return true
 }
 if(jumps===1){
  jumps=2;jumpCut=true
  if(down('U')){vel=-1000;burst(x,y-30,10,'#dff4ff',220,.4,4,0)}
  else{vel=-560;vx=dir*(maxRun()+560);rings.push({x,y:y-45,t:clock,r:70,c:'#bfe8ff'});echoes.push({x:x-dir*60,to:x+dir*60,y:y-45,t:clock})}
  sfx('swing');return true
 }
 jumpBuf=clock;return false
}
function tryDash(){
 if(recharge>0||(jumps&&airDashed))return
 if(jumps)airDashed=true
 dash=.27;recharge=.62*(1-Math.min(.45,stat('roll')/100));rollDir=dx||dir;dir=rollDir;dashBuff=clock+2.27
 motion=null;trail=[];cd=0;chainUntil=Math.max(chainUntil,clock+.5);plunge=false
 // 刺客：翻滾中按的攻擊／技能保留到翻滾結束，翻滾後多 0.12 秒無敵
 if(asnLine()){expires=Math.max(expires,clock+.27+.14);asnIfr=clock+.27+.12}else queued=''
 if(!jumps)burst(x-rollDir*20,y-4,10,'#e8dcc0',200,.4,4,200)
 sfx('swing')
}
function startPlunge(){
 plunge=true;vel=1500;vx=0;jumpCut=true
 motion={kind:7,len:9,start:clock,from:null,hit:true}
}
function plungeImpact(){
 let p=(R(59,78)+level*4+flatAtk())*1.7*(1+stat('atk')/100)
 for(let m of mobs)if(m.h>0&&!m.dead&&m.wait<=clock&&Math.abs(m.x-x)<190&&Math.abs(m.y-y)<70){hit(m,{p,k:-1,g:[]},1);m.x+=Math.sign(m.x-x||1)*40}
 rings.push({x,y:y-10,t:clock,r:190,c:'#ffe0a0'});burst(x,y-6,30,'#e8dcc0',460,.55,6,600)
 shake=Math.max(shake,12);stop=.06;sfx('boom');motion=null
}

function movePlayer(dt){
 dx=Number(down('R'))-Number(down('L'))
 let busy=motion&&motion.kind<5&&clock-motion.start<motion.len*.45
 if(dash>0)dir=rollDir;else if(dx&&!busy)dir=dx
 let ground=!jumps&&!climb
 // 水平：有加速度與減速度，攻擊時會被拖慢，空中仍可控制
 if(dash>0){let ph=1-dash/.27;vx=rollDir*mix(1150,560,ph)}
 else if(climb)vx=0
 else if(plunge)vx*=Math.exp(-12*dt)
 else{
  let target=dx*maxRun()
  if(motion&&ground&&motion.kind<5&&clock-motion.start<motion.len*.8)target*=.2
  let acc=dx?(ground?(Math.sign(dx)!==Math.sign(vx)&&Math.abs(vx)>40?9000:5600):3400):(ground?7000:700)
  if(!ground&&Math.abs(vx)>maxRun()&&Math.sign(dx)===Math.sign(vx))acc=500
  vx+=Math.sign(target-vx)*Math.min(Math.abs(target-vx),acc*dt)
 }
 x=Math.min(width-48,Math.max(48,x+vx*dt))
 if(x<=48||x>=width-48)vx=0
 if(dx&&climb&&!down('U'))climb=null
 // 垂直
 if(climb){
  let sp=down('B')?380:down('U')?-380:0
  y=Math.max(climb[1],Math.min(climb[2]??688,y+sp*dt));vel=0
  if(y<=climb[1]){climb=null;jumps=0;lastGround=clock}
  else if(y>=(climb[2]??688)&&sp>0){climb=null;jumps=0;lastGround=clock}
 }else{
  let prev=y,g=1950
  if(vel<0&&!jumpCut&&!down('J')&&!down('U')){vel*=.42;jumpCut=true}
  if(jumps&&down('B')&&vel>-120&&!plunge)g*=1.9
  if(dash>0&&jumps)g=0,vel=Math.min(vel,0)*.5
  vel=Math.min(plunge?2300:1400,vel+g*dt);y+=vel*dt
  let landed=false
  for(let [l,r,a] of stages)if(x>=l&&x<=r&&prev<=a&&y>=a){landed=true;y=a;break}
  if(landed){
   if(jumps||vel>200){landV=vel;landT=clock;if(vel>700)burst(x,y-4,Math.min(16,vel/80),'#e8dcc0',220,.4,4,300)}
   vel=0;jumps=0;airDashed=false;jumpCut=true;lastGround=clock
   if(plunge){plunge=false;plungeImpact()}
   if(clock-jumpBuf<BUFFER){jumpBuf=-9;tryJump()}
  }else if(jumps===0&&clock-lastGround>COYOTE)jumps=1
 }
 // 跑步揚塵
 if(ground&&Math.abs(vx)>200&&clock>dustT){dustT=clock+.12;burst(x-dir*16,y-3,2,'#e8dcc099',90,.35,3,-60)}
}
// 平滑鏡頭：跟著角色，並往面向的方向預留視野
function camera(dt,snap){
 camLook+=(dir*170-camLook)*Math.min(1,dt*2.2)
 let target=Math.max(0,Math.min(width-VW,x-VW/2+camLook+vx*.12))
 viewOffset=snap?target:viewOffset+(target-viewOffset)*Math.min(1,dt*7)
 viewOffset=Math.max(0,Math.min(width-VW,viewOffset))
}
