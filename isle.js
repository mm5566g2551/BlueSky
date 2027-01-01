// 貓咪大遠征・俯視版（獨立頁面 isle.html，不影響主遊戲，也不讀寫存檔）
// 座標：x 往右、z 往鏡頭、y 往上，單位和主遊戲的像素相同。
// 角色、怪物、動作全部沿用 catkit.js / hero3d.js / world2.js 的 3D 模型與骨架。
const ease=n=>n*n*(3-2*n)
;(()=>{
// Keep the catalog with the scene: mixed CDN cache generations cannot prevent boot.
// BlueSky 2.0 — 每個技能保留原 ID；只替換俯視 3D 的戰鬥模式。
// [流派, 攻擊模式, 實戰說明]。共用幾何基礎，但不同技能使用各自的行為、目標／資源與出手節奏。
const C2_SPEC={
0:['novice','double','正面雙爪連擊，第二擊集中於第一擊命中的敵人。'],
1:['mage','shot','火球命中後範圍爆炸並引燃；火毒法師能引爆已有的燃燒。'],
2:['mage','freeze','冰魚射向目標，造成凍結；與雷系技能連動。'],
3:['archer','markshot','射擊並標記目標，下一次箭矢對標記敵人更強。'],
4:['archer','homing','追蹤有視線的單一敵人，優先追蹤標記目標。'],
5:['warrior','quake','沿面向依序裂開三段地面，破壞敵人的防禦。'],
6:['thief','poison','投擲毒匕首，累積毒印；刺客能消耗毒印爆發。'],
7:['berserk','sweep','連續兩次大刀斬，命中累積怒氣。'],
8:['cryo','chain','雷電飛向附近敵人，凍結敵人會觸發碎冰。'],
9:['pyro','meteor','拋出三顆火球，依序落在目標與附近敵人。'],
10:['paladin','guard','召喚聖盾吸收傷害，並以短距盾擊反擊。'],
11:['ranger','fan','快速射出扇形箭矢；移動射擊保持距離。'],
12:['assassin','double','連續爪擊疊加毒印，命中同一敵人獲得額外傷害。'],
13:['shadow','blink','瞬移到近處敵人側面，留下影子作為回返點。'],
14:['novice','roar','近距離吼叫，震退或短暫打斷一般敵人。'],
15:['warrior','slam','重擊自身周圍，打斷一般敵人並累積戰意。'],
16:['warrior','charge','沿直線飛撲，撞擊道路上的敵人。'],
17:['mage','burstshot','三顆毛球依序射出，可集中攻擊同一敵人。'],
18:['mage','frostzone','在前方形成冰區，進入區域的敵人受到凍結。'],
19:['archer','volley','三支箭沿面向快速射出，累積標記與專注。'],
20:['archer','return','貓爪鏢穿過敵人再飛回，兩段皆可命中。'],
21:['thief','trap','佈下毒陷阱，敵人踏入才觸發並累積毒印。'],
22:['thief','backstab','突至目標側後方，攻擊帶毒印敵人更強。'],
23:['berserk','roar','怒吼震懾敵人，累積怒氣並短暫提升下一擊。'],
24:['paladin','guard','形成聖盾，吸收打擊後以盾擊回敬。'],
25:['pyro','fireline','在前方放下三段燃燒路徑，引爆已燃燒敵人。'],
26:['cryo','frostzone','在目標前方凍結區域，讓雷技能引發碎冰。'],
27:['hunter','summon','佈置固定砲台，自動瞄準已標記敵人。'],
28:['ranger','pierce','沿直線貫穿敵人；距離越遠傷害越高。'],
29:['assassin','fan','向目標方向投擲穿透月刃，每支累積毒印。'],
30:['shadow','summon','影分身在施法位置射擊，不再跟著人物旋轉。'],
31:['berserk','quake','獅吼劍氣沿地面連續劈出；消耗怒氣強化最後一擊。'],
32:['berserk','bloodstorm','六把燃燒重劍繞身 6 秒。每層怒氣使轉速提高 10%、傷害提高 6%，重放刷新時間。'],
33:['paladin','judgment','盾衛瞄準受擊目標降下聖掌，消耗格擋能量。'],
34:['paladin','counter','展開防禦姿態，震退周圍敵人，吸收傷害後反擊。'],
35:['pyro','bomb','發射熔岩彈，著彈點爆炸並引燃。'],
36:['pyro','homing','追蹤四道火焰，優先引爆燃燒目標。'],
37:['cryo','icewall','冰柱沿狹長路徑豎起，凍結路徑內敵人。'],
38:['cryo','chain','雷鳴優先在已凍結敵人間傳導並碎冰。'],
39:['hunter','summon','兩座固定砲台交錯射擊，優先集火獵人標記。'],
40:['hunter','bomb','射出爆裂魚骨，著彈後小範圍破片爆炸。'],
41:['ranger','barrage','沿指定方向依序鋪下三排箭雨，而非無序落下。'],
42:['ranger','volley','高速連射穿透羽箭，遠距命中獲得加成。'],
43:['assassin','backstab','切入敵人背後，消耗毒印連斬。'],
44:['assassin','fan','向前扇射毒牙，快速疊加毒印。'],
45:['shadow','recall','以自身和影子為中心交叉斬擊，引爆兩處範圍並回到錨點。'],
46:['shadow','shadowline','從影子與自身各留一段延遲爪痕交叉攻擊。'],
47:['berserk','fury','連續重斬後引爆身邊大範圍裂地重擊，消耗怒氣強化傷害。'],
48:['paladin','judgment','先建立聖盾，再依吸收傷害強化定點審判。'],
49:['pyro','inferno','引爆敵人身上的火印，火焰沿已燃燒敵人傳遞。'],
50:['cryo','shatter','先冰封自身周圍，再以更大範圍雷擊引爆冰印。'],
51:['hunter','aimed','蓄力瞄準標記目標，射出高傷害穿透星箭。'],
52:['ranger','barrage','十六發箭雨分列多波向前推進，同一敵人的落箭命中次數有限。'],
53:['assassin','execute','集中突襲毒印目標，末段影刃波及周圍敵人。'],
54:['shadow','mirror','交叉影斬後留下虛空裂口，持續範圍傷害；副本中可牽引普通怪物。'],
55:['pirate','gun','連開兩槍消耗彈藥；空匣需短暫裝填。'],
56:['pirate','bomb','發射罐頭榴彈，著彈後爆炸，不依賴彈匣。'],
57:['pirate','punch','前方兩拳，終結拳震退敵人。'],
58:['gunner','scatter','消耗彈藥近距散射，對同一目標至多疊加兩發。'],
59:['gunner','summon','在瞄準位置放置固定小砲，獨立持續轟擊。'],
60:['brawler','punch','短距左右交替出拳，命中累積拳勢。'],
61:['brawler','charge','衝過路徑造成撞擊，拳勢提升終點重擊。'],
62:['gunner','barrage','向前分三路發射砲彈，逐排轟炸地面。'],
63:['gunner','pierce','消耗彈藥射出高壓貫穿火槍。'],
64:['brawler','slam','三次重拳砸地，消耗拳勢強化終結拳。'],
65:['brawler','chainpunch','迅速追擊鄰近敵人；對單一首領連拳。'],
66:['gunner','cannonade','排列砲口依次向前轟擊，消耗彈藥强化最後一炮。'],
67:['brawler','combo','黏住目標的連續拳擊，拳勢滿時打出重拳終結。'],
68:['priest','heal','回復自己與隊友生命，近距離聖光並累積聖印。'],
69:['priest','markshot','穿透十字聖光，為命中敵人附加聖印。'],
70:['priest','blessing','定點祝福，靠近可獲得短暫護盾，敵人逐步受聖光傷害。'],
71:['cleric','guard','天使護盾吸收傷害；格擋能量加強下次治療。'],
72:['cleric','heal','回復生命並加護，消耗蓄積的聖印强化護盾。'],
73:['inquisitor','judgment','指定敵人降下聖柱，累積審判印記。'],
74:['inquisitor','pierce','投出一支貫穿聖槍；對已有聖印的敵人追加審判。'],
75:['cleric','blessing','在固定位置施放大範圍聖域，停留其中持續加護並傷害敵人。'],
76:['cleric','summon','天使貓在定點施放聖光，幫忙攻擊與保護。'],
77:['inquisitor','chain','聖光在標記敵人間傳導，消耗聖印造成追加傷害。'],
78:['inquisitor','judgment','瞄準聖印目標降下光刃，不再以武器繞身。'],
79:['cleric','sanctuary','以自身為中心建立大型聖域，治療隊伍並持續護盾。'],
80:['inquisitor','verdict','優先審判有聖印的敵人，引爆印記並對首領集中傷害。'],
81:['ninja','fan','朝前發射手裏劍，累積忍術印記。'],
82:['ninja','blink','短距瞬身斬；累積忍印並保留落點。'],
83:['ninja','smoke','放下煙霧，短暫減傷並使一般敵人失去行動力。'],
84:['shinobi','summon','影分身留在原地向目標投擲手裏劍。'],
85:['shinobi','return','風車手裏劍去回皆可命中，疊加印記。'],
86:['bladenin','charge','直線疾風斬，命中後累積忍印。'],
87:['bladenin','fan','前方苦無扇射，印記讓終結技更強。'],
88:['shinobi','shadowline','兩處影子投擲苦無交叉攻擊。'],
89:['shinobi','bind','用影縛限制前方一般敵人，對首領改為印記傷害。'],
90:['bladenin','homing','追蹤三枚手裏劍；優先已有忍印的敵人。'],
91:['bladenin','chain','雷遁在忍印敵人間跳躍，消耗印記加強雷擊。'],
92:['shinobi','mirror','影子與玩家交錯斬擊，消耗忍印增加最後一擊。'],
93:['bladenin','execute','瞬身斷斬並消耗忍印，終結斬波及目標周圍。'],
94:['summoner','summon','召喚靈貓主動撲咬，而不是固定朝主人面向射擊。'],
95:['summoner','homing','追蹤靈珠並指示靈獸集中攻擊命中的敵人。'],
96:['summoner','command','向前標記集火點，靈獸立即撲向該目標。'],
97:['tamer','summon','召喚兩隻靈獸自行追擊並近身撲咬。'],
98:['tamer','command','命令靈獸進行撲擊，集火指定敵人。'],
99:['elementer','fireline','召出火元素的三段燃燒路徑，累積火之印。'],
100:['elementer','frostzone','召出冰元素凍結目標，與下一個元素產生反應。'],
101:['tamer','summon','召出三隻進攻靈獸，優先集火指令目標。'],
102:['tamer','command','靈獸集火共鳴，造成協同攻擊，沒有靈獸時傷害較低。'],
103:['elementer','chain','雷元素跳躍並與先前冰、火元素產生反應。'],
104:['elementer','fireline','形成三處扇形火元素風暴，持續灼燒不同區域。'],
105:['tamer','summon','召喚王級靈獸群，主動追擊；撲擊波及目標周圍敵人。'],
106:['elementer','elements','冰、火、雷依序反應，消耗元素印記造成最終爆發。'],
107:['necro','summon','召喚骷髏貓主動近身攻擊；可利用附近屍魂。'],
108:['necro','poison','亡魂彈對敵人施加詛咒，為屍魂爆發做準備。'],
109:['necro','reap','前向鐮刀收割，命中回復生命並累積靈魂。'],
110:['bonemage','bind','骨柱在定點束縛敵人，為骷髏創造輸出時間。'],
111:['bonemage','summon','召喚骷髏衛兵主動進攻，利用屍魂強化短期傷害。'],
112:['hexer','curse','施放詛咒並傳染鄰近敵人，不是單一地面環圈。'],
113:['hexer','chain','腐敗在詛咒目標間傳遞，消耗詛咒造成傷害。'],
114:['bonemage','summon','亡靈軍團主動進攻，消耗屍魂延長／強化召喚。'],
115:['bonemage','pierce','骨矛貫穿前方，優先攻擊詛咒敵人。'],
116:['hexer','curse','怨靈寄宿在目標，持續傷害並散播詛咒。'],
117:['hexer','corpse','引爆附近屍魂；無屍魂時以弱化詛咒替代。'],
118:['bonemage','corpse','引爆多個屍魂與敵人身上的詛咒，召出骨刺。'],
119:['hexer','plague','以自身為中心散播災厄，再引爆詛咒敵人與屍魂。'],
120:['dragoon','lance','長槍沿狹長路徑突刺，保持間距更強。'],
121:['dragoon','leap','跳躍至面向位置，落地重擊而非原地光圈。'],
122:['dragoon','breath','向前扇形噴出三段龍息，命中累積龍勢。'],
123:['dragoon','lance','多段龍槍從不同角度穿刺指定目標。'],
124:['dragoon','dragon','騰躍後沿長距離路徑俯衝，消耗龍勢加重落地攻擊。'],
125:['chrono','timezone','定點減速敵人並記錄時光錨點。'],
126:['chrono','markshot','時針命中記錄時間印記，下一招引爆。'],
127:['chrono','singularity','在定點產生引力，持續將一般敵人吸向中心。'],
128:['chrono','anchor','標記時間錨點，縮短其他技能冷卻並傷害時間印記目標。'],
129:['chrono','rewind','回溯時間錨點並引發大範圍時光爆發，部分恢復生命。'],
130:['engineer','volley','十字弓連射，命中建立機械蓄能。'],
131:['engineer','trap','布置齒輪感應地雷，敵人踏入後才引爆。'],
132:['engineer','summon','布置固定機械砲台，不隨人物移動。'],
133:['engineer','return','齒輪飛輪往返切割，命中補充機械蓄能。'],
134:['engineer','detonate','引爆佈置的地雷與砲台區域，消耗機械蓄能。'],
135:['blade','cleave','短距左右雙刀連砍，命中累積劍勢。'],
136:['blade','draw','蓄勢向前拔刀，消耗劍勢獲得高傷害。'],
137:['blade','combo','連續交替刀舞，命中蓄積劍勢。'],
138:['blade','charge','飛燕突進切出斬擊路徑，累積劍勢。'],
139:['blade','swordfall','十道落劍優先鎖定不同敵人，首領最多承受四次落劍。'],
140:['assassin','execute','集中突襲單一高優先敵人，消耗毒印進行斷首。']
}
const C2_LABEL={novice:'連擊',warrior:'戰意',berserk:'怒氣',paladin:'護盾／格擋',mage:'元素印',pyro:'燃燒印',cryo:'寒雷印',chrono:'時光錨點',archer:'專注',hunter:'獵人標記',ranger:'遠距射擊',engineer:'機械蓄能',thief:'毒印',assassin:'毒印',shadow:'影子錨點',blade:'劍勢',pirate:'彈藥',gunner:'彈藥',brawler:'拳勢',priest:'聖印',cleric:'聖印／護盾',inquisitor:'審判印',ninja:'忍印',shinobi:'忍印',bladenin:'忍印',summoner:'靈獸指令',tamer:'靈獸指令',elementer:'元素印',necro:'屍魂／詛咒',bonemage:'屍魂／骨衛',hexer:'屍魂／詛咒',dragoon:'龍勢'}


// 四轉新增 44 個專屬主動技（固定 ID 141–184）；舊 ID 永遠不重排。
const FOURTH_SKILLS=[
["beastking","berserk","滅世巨劍","王戰","draw","鎖定正面敵人，消耗怒氣劈出三段重劍終結。","#ff6a32",150,2.35,{"t":"beam","g":"blade","tier":4,"fourth":"focus","hits":3,"reach":440,"r":170,"el":"fire"},["greatsword","crush","flame"]],
["beastking","berserk","狂戰覺醒","特色","roar","怒吼震開附近怪物，補充怒氣並短暫減傷。","#ffb04d",90,2.1,{"t":"nova","g":"claw","tier":4,"fourth":"ward","r":300,"shield":0.08,"gain":2},["lion","roar","flame"]],
["skyknight","paladin","聖盾裁決","王戰","verdict","瞄準敵人，以聖盾能量强化三次聖劍審判。","#ffe4a0",138,2.2,{"t":"rain","g":"cross","tier":4,"fourth":"focus","hits":3,"reach":550,"r":160,"el":"holy","shieldBonus":true},["priestBlade","sentence","feather"]],
["skyknight","paladin","天界壁壘","特色","guard","立起天界聖盾並震擊周圍，保留格擋反擊。","#fff2b4",82,2.45,{"t":"nova","g":"cross","tier":4,"fourth":"ward","r":310,"shield":0.18,"gain":1,"el":"holy"},["shield","ward","priestCross"]],
["inferno","pyro","熔心焚核","王戰","inferno","集中引爆目標身上的火印，末段熔核爆裂。","#ff542b",146,2.25,{"t":"rain","g":"flame","tier":4,"fourth":"focus","hits":3,"reach":650,"r":155,"el":"fire","splash":0.38},["flame","eruption","can"]],
["inferno","pyro","地獄熔流","特色","fireline","依序鋪出三段熔岩裂流，在路徑持續引燃敵人。","#ff9940",78,2.4,{"t":"field","g":"flame","tier":4,"fourth":"zone","r":185,"dur":3,"n":3,"fwd":175,"layout":"line","el":"fire"},["flame","fountain","can"]],
["astral","cryo","星雷裁擊","王戰","chain","鎖定敵人，冰雷交替三連擊並觸發元素反應。","#b5d9ff",143,2.1,{"t":"chain","g":"star","tier":4,"fourth":"focus","hits":3,"reach":680,"r":135,"el":"shock","elements":["ice","shock","shock"]},["star","thunder","icicle"]],
["astral","cryo","極寒星牢","特色","frostzone","展開三角冰晶牢，持續冰傷並限制普通怪物。","#9fe9ff",78,2.35,{"t":"field","g":"gem","tier":4,"fourth":"zone","r":165,"dur":3.3,"n":3,"layout":"triangle","el":"ice"},["icicle","cage","snow"]],
["starshot","hunter","星辰箭雨","清怪","barrage","瞄準前方多列區域，十二支星箭依次落地，每隻怪最多命中三次。","#ffe4a0",100,2.15,{"t":"rain","g":"feather","tier":4,"fourth":"rain","r":145,"n":12,"spread":340,"layout":"grid","el":"shock"},["ultFeather","sky","arrow"]],
["starshot","hunter","獵殺領域","特色","mark","獵人信標標記一群敵人，讓後續星箭與砲台優先集火。","#ead080",76,2.0,{"t":"field","g":"feather","tier":4,"fourth":"mark","r":310,"mark":"aim","gain":1,"reach":650},["star","aim","schoolTurret"]],
["skyrider","ranger","穿雲風矢","王戰","aimed","蓄力射出長距離穿透風箭，距離越遠傷害越高。","#b6fff3",158,2.15,{"t":"beam","g":"feather","tier":4,"fourth":"line","len":1100,"w":72,"far":true,"el":"shock"},["arrow","snipe","feather"]],
["skyrider","ranger","踏風散射","特色","charge","滑步向前，從兩側各射出一列風矢；適合邊走邊清怪。","#9debd5",105,2.1,{"t":"dash","g":"feather","tier":4,"fourth":"dash","dist":340,"w":72,"r":165,"fan":2,"el":"shock"},["feather","rush","arrow"]],
["nightking","assassin","暗刃風暴","清怪","fan","向前扇射六道穿透毒刃，留下一波毒印擴散。","#ff708e",91,2.0,{"t":"proj","g":"moon","tier":4,"fourth":"fan","n":6,"pierce":3,"v":1180,"life":1.05,"sz":1.15,"el":"poison","spread":0.22},["dagger","fan","moon"]],
["nightking","assassin","暗影狩獵","特色","smoke","丟下毒霧，累積毒印並給自己短暫護盾；不再原地繞圈。","#b99af5",76,2.2,{"t":"field","g":"moon","tier":4,"fourth":"zone","r":270,"dur":3,"n":1,"layout":"self","el":"poison","shield":0.07},["schoolShadow","mist","dagger"]],
["voidcat","shadow","裂隙斷影","王戰","execute","鎖定目標，以雙側影刃交叉連斬，消耗已累積的影印。","#c9a3ff",145,2.25,{"t":"dash","g":"moon","tier":4,"fourth":"focus","hits":4,"reach":570,"r":125,"el":"dark","cross":true},["schoolShadow","ambush","moon"]],
["voidcat","shadow","影界回返","特色","recall","記錄影界錨點，斬擊前方；已有錨點則回返並引爆兩處。","#b999ff",92,2.4,{"t":"dash","g":"moon","tier":4,"fourth":"anchor","r":220,"dist":310,"el":"dark"},["schoolShadow","reverse","moon"]],
["seaking","gunner","深海爆雷","王戰","bomb","消耗兩發彈藥，發射兩次深海爆雷，命中後小範圍爆裂。","#ffd07c",148,2.2,{"t":"proj","g":"shot","tier":4,"fourth":"focus","hits":2,"reach":720,"r":145,"ammo":2,"splash":0.35,"el":"fire"},["ultShell","lance","can"]],
["seaking","gunner","戰艦補給","特色","guard","補滿彈匣並放出短時護盾，近旁砲火震退敵人。","#ffcf73",80,2.45,{"t":"nova","g":"cannon","tier":4,"fourth":"ward","r":255,"shield":0.09,"reload":true},["ultShell","build","gear"]],
["fistking","brawler","霸王裂地拳","清怪","quake","連續砸出三段寬廣地震，每段沿前方推進。","#ff8c41",112,2.1,{"t":"nova","g":"fist","tier":4,"fourth":"wave","r":230,"n":3,"dist":150,"el":"shock"},["fist","pound","claw"]],
["fistking","brawler","金剛拳勢","特色","counter","蓄積拳勢、架起護盾，震擊近身敵人後保留格擋反擊。","#ffd26f",87,2.3,{"t":"nova","g":"fist","tier":4,"fourth":"ward","r":245,"shield":0.14,"gain":2},["fist","brace","star"]],
["holygod","cleric","天使降世","王戰","judgment","召出天使聖柱，對指定目標落下三段聖光並消耗聖印。","#fff0bf",142,2.25,{"t":"rain","g":"cross","tier":4,"fourth":"focus","hits":3,"reach":630,"r":160,"el":"holy"},["priestAngel","descend","priestCross"]],
["holygod","cleric","晨曦聖歌","清怪","blessing","向三個方向傳播聖光波，隊友靠近施法者時獲得小量治療。","#fff6ae",100,2.3,{"t":"nova","g":"cross","tier":4,"fourth":"wave","r":210,"n":3,"dist":220,"layout":"fan","heal":0.06,"el":"holy"},["priestCross","hymn","feather"]],
["smite","inquisitor","天穹聖判","清怪","judgment","向不同敵人降下九道光刃，擴大命中覆蓋，不集中堆疊同一首領。","#ffe4ab",108,2.15,{"t":"rain","g":"cross","tier":4,"fourth":"rain","r":160,"n":9,"spread":330,"layout":"target","el":"holy"},["priestBlade","pillar","priestCross"]],
["smite","inquisitor","審判刻印","特色","mark","以聖印標記區域內敵人，後續審判技能消耗印記提高傷害。","#fff3b0",79,2.0,{"t":"field","g":"cross","tier":4,"fourth":"mark","r":315,"mark":"holy","gain":1,"reach":630,"el":"holy"},["priestCross","aim","feather"]],
["shadowlord","shinobi","千影裂陣","清怪","shadowline","三道影分身交錯投出穿透苦無，覆蓋前方交叉路徑。","#b1a0ff",110,2.2,{"t":"beam","g":"kunai","tier":4,"fourth":"rake","len":640,"w":76,"n":3,"el":"dark"},["schoolShadow","split","kunai"]],
["shadowlord","shinobi","影殺祕技","王戰","execute","鎖定一個敵人，交叉影斬四次並消耗忍印。","#d3b6ff",148,2.25,{"t":"dash","g":"kunai","tier":4,"fourth":"focus","hits":4,"reach":560,"r":145,"cross":true,"el":"dark"},["schoolShadow","ambush","blade"]],
["asura","bladenin","風魔星輪","清怪","return","四枚大型手裏劍扇射並返回，兩段均可穿過敵人。","#a9dbff",96,2.15,{"t":"proj","g":"shuriken","tier":4,"fourth":"fan","n":4,"pierce":99,"v":1000,"life":1.25,"ret":1,"sz":1.35,"spread":0.25,"el":"shock"},["schoolShuriken","cast","kunai"]],
["asura","bladenin","雷遁瞬身","特色","charge","穿行雷遁路徑，終點放出小型落雷，建立忍印。","#91d6ff",114,2.1,{"t":"dash","g":"kunai","tier":4,"fourth":"dash","dist":500,"w":64,"r":170,"el":"shock"},["kunai","phase","schoolShuriken"]],
["spiritking","tamer","百獸奔襲","清怪","command","向前建立三處靈獸撲擊點，有召喚物時獲得協同傷害並集火。","#a6ffd9",100,2.2,{"t":"nova","g":"spirit","tier":4,"fourth":"wave","r":185,"n":3,"dist":180,"layout":"fan","petCommand":true},["schoolSpirit","stampede","spirit"]],
["spiritking","tamer","靈王追獵","王戰","command","指定精英或首領為靈獸集火目標，靈魂貫擊三次。","#83ffc7",146,2.25,{"t":"chain","g":"spirit","tier":4,"fourth":"focus","hits":3,"reach":690,"r":150,"petCommand":true,"requirePet":true},["schoolSpirit","pounce","star"]],
["elemgod","elementer","元素超載","王戰","elements","冰、火、雷交替命中指定目標，消耗元素印形成反應。","#dca7ff",140,2.2,{"t":"chain","g":"gem","tier":4,"fourth":"focus","hits":3,"reach":670,"r":150,"elements":["ice","fire","shock"]},["element","prism","star"]],
["elemgod","elementer","元素三界","特色","fireline","以三角陣形部署冰火雷元素區；各區域使用獨立元素反應。","#ffd4a6",77,2.45,{"t":"field","g":"gem","tier":4,"fourth":"zone","r":165,"n":3,"dur":3,"layout":"triangle","elements":["ice","fire","shock"]},["element","fountain","snow"]],
["hades","bonemage","冥骨穿心","王戰","pierce","沿長直線射出冥骨巨矛，已有詛咒印記的敵人承受額外傷害。","#b8f5c9",155,2.2,{"t":"beam","g":"bone","tier":4,"fourth":"line","len":920,"w":68,"far":false,"el":"dark"},["bone","lance","skull"]],
["hades","bonemage","亡靈君臨","特色","summon","召喚三位冥骨御衛，自行追擊並以短範圍骨斬支援。","#9ee8b2",83,2.7,{"t":"summon","g":"skull","tier":4,"fourth":"pet","n":3,"dur":10,"rate":0.72,"pg":"bone","pet":"skull","el":"dark","petSplash":105},["schoolSkull","crown","bone"]],
["calamity","hexer","蝕魂咒殺","王戰","corpse","對已有詛咒的敵人連續汲取魂力，消耗詛咒強化傷害。","#a6ff83",140,2.15,{"t":"chain","g":"skull","tier":4,"fourth":"focus","hits":3,"reach":600,"r":145,"el":"poison","splash":0.25},["skull","converge","spirit"]],
["calamity","hexer","腐敗疫域","特色","curse","設置腐敗疫域，持續詛咒並使後續災厄更容易連鎖。","#a6e887",78,2.35,{"t":"field","g":"skull","tier":4,"fourth":"zone","r":310,"n":1,"dur":3.5,"layout":"target","el":"poison"},["skull","hex","spirit"]],
["dragonemp","dragoon","天龍破甲","王戰","lance","長槍貫穿前方，保持間距增加傷害並累積龍勢。","#ffb16e",160,2.2,{"t":"beam","g":"spear","tier":4,"fourth":"line","len":870,"w":66,"far":true,"el":"fire"},["spear","trident","dragon"]],
["dragonemp","dragoon","龍魂護體","特色","guard","召出龍魂火焰，震擊周圍並蓄積龍勢、形成短暫護盾。","#ffcb72",91,2.3,{"t":"nova","g":"spear","tier":4,"fourth":"ward","r":310,"shield":0.12,"gain":2,"el":"fire"},["dragon","ward","flame"]],
["eternal","chrono","時空碎裂","清怪","timezone","依序引爆自身、前方及側邊三處時間裂痕，留下時間印記。","#b6c9ff",110,2.2,{"t":"nova","g":"clock","tier":4,"fourth":"wave","r":220,"n":3,"dist":210,"layout":"fan","el":"shock"},["clock","split","star"]],
["eternal","chrono","終末時針","王戰","aimed","連續三次時間針刺聚焦同一敵人，以印記增加傷害。","#e3d7ff",146,2.2,{"t":"beam","g":"clock","tier":4,"fourth":"focus","hits":3,"reach":750,"r":135,"el":"shock"},["bolt","aim","clock"]],
["mechking","engineer","磁軌貫星砲","王戰","aimed","蓄能後發射磁軌砲，貫穿直線敵人並消耗機械蓄能。","#ffcd69",160,2.2,{"t":"beam","g":"gear","tier":4,"fourth":"line","len":1160,"w":68,"far":true,"el":"shock"},["ultShell","lance","gear"]],
["mechking","engineer","機神列陣","特色","summon","部署兩座固定砲台交叉射擊，為機神轟炸提供引爆點。","#f7bc62",90,2.7,{"t":"summon","g":"gear","tier":4,"fourth":"pet","n":2,"dur":10,"rate":0.75,"pg":"shot","pet":"cannon","boom":100,"el":"shock"},["ultGear","build","ultShell"]],
["swordsaint","blade","無雙斷空","王戰","draw","蓄積劍勢後，以兩段拔刀斬集中攻擊一個目標。","#ff917c",164,2.25,{"t":"beam","g":"blade","tier":4,"fourth":"focus","hits":2,"reach":500,"r":140,"cross":true},["ultSword","flash","blade"]],
["swordsaint","blade","飛燕劍界","特色","charge","飛燕踏步穿過怪群，兩側留下交叉劍氣，終點收刀斬擊。","#ffc6a5",108,2.15,{"t":"dash","g":"blade","tier":4,"fourth":"dash","dist":420,"w":66,"r":170,"fan":2},["blade","rush","feather"]]
]
FOURTH_SKILLS.forEach((r,j)=>{C2_SPEC[141+j]=[r[1],r[4],r[5]]})

const $=id=>document.getElementById(id),T=THREE,PI=Math.PI,TAU=PI*2,{sin,cos,hypot,atan2,min,max,abs,random:rnd,round}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),pick=a=>a[Math.floor(rnd()*a.length)],angd=(a,b)=>atan2(sin(a-b),cos(a-b))
const TOUCH=matchMedia('(pointer:coarse)').matches||/[?&]touch/.test(location.search)
if(TOUCH)document.body.classList.add('touch')
let ren
try{ren=new T.WebGLRenderer({canvas:$('world'),antialias:true})}catch(e){$('info').textContent='這個瀏覽器不支援 WebGL，沒辦法顯示 3D 畫面。';window.loadFailed?.('無法建立 3D 畫面，請確認瀏覽器支援 WebGL。');return}
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,60,7000),hud=$('hud'),g2=hud.getContext('2d')
R3={T};Cat.init()
// ---------- 光線 ----------
const hemi=new T.HemisphereLight(0xe8f4ff,0x8a9a60,1.25),sun=new T.DirectionalLight(0xffe8c0,2.6),rimL=new T.DirectionalLight(0xbfd8ff,.7)
sun.castShadow=true;sun.shadow.mapSize.set(TOUCH?1024:2048,TOUCH?1024:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=2
Object.assign(sun.shadow.camera,{left:-1150,right:1150,top:1100,bottom:-1100,near:100,far:4200});rimL.position.set(-500,300,-600)
scene.add(hemi,sun,sun.target,rimL)
// 卡通材質換成有柔和明暗的材質（each=true 時每隻自己一份，才能單獨閃白）
const matC=new Map
function solid(root,each){let own=new Map;root.traverse(o=>{if(!o.isMesh||!o.material||!o.material.isMeshToonMaterial)return
  let src=o.material,C=each?own:matC,m=C.get(src);if(!m){m=new T.MeshStandardMaterial({vertexColors:src.vertexColors,color:src.color,map:src.map,side:src.side,roughness:.62,metalness:.02});C.set(src,m)}
  o.material=m;o.castShadow=true;o.receiveShadow=true});return [...own.values()]}
// ---------- 發光：場景先畫到高動態範圍畫布，把超過 1 的亮度暈開再疊回去 ----------
const HDR=(c,k)=>new T.Color(c).multiplyScalar(k)
const BL=(()=>{const rt=(s=0)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:s,depthBuffer:s>0}),full=rt(TOUCH?2:4),L=[0,1,2].map(()=>[rt(),rt()]),sc=new T.Scene,cm=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q)
 const M=(u,f)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f})
 const br=M({a:{value:null}},'uniform sampler2D a;void main(){vec3 c=texture2D(a,v).rgb;gl_FragColor=vec4(min(max(c-1.05,0.),vec3(1.5)),1.);}'),
  bl=M({a:{value:null},d:{value:new T.Vector2}},'uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,v).rgb*.227;c+=(texture2D(a,v+d*1.38).rgb+texture2D(a,v-d*1.38).rgb)*.316;c+=(texture2D(a,v+d*3.23).rgb+texture2D(a,v-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}'),
  co=M({a:{value:null},b:{value:null},c:{value:null},e:{value:null},w:{value:0}},'uniform sampler2D a,b,c,e;uniform float w;void main(){vec3 s=texture2D(a,v).rgb,g=texture2D(b,v).rgb*.42+texture2D(c,v).rgb*.4+texture2D(e,v).rgb*.42;vec3 o=max(s-1.,0.);s=min(s,1.)+min(dot(o,vec3(.06)),.5)+g;vec2 q=v-.5;s*=1.-dot(q,q)*.85;s=mix(s,vec3(1.),w);gl_FragColor=vec4(s,1.);\n#include <colorspace_fragment>\n}')
 const pass=(m,to)=>{q.material=m;ren.setRenderTarget(to);ren.render(sc,cm)}
 return {size(w,h){full.setSize(w,h);L.forEach((p,i)=>p.forEach(r=>r.setSize(max(2,w>>(i+2)),max(2,h>>(i+2)))))},
  draw(flash){ren.setRenderTarget(full);ren.render(scene,cam);let src=full;L.forEach((p,i)=>{if(!i){br.uniforms.a.value=src.texture;pass(br,p[0])}else{bl.uniforms.a.value=src.texture;bl.uniforms.d.value.set(0,0);pass(bl,p[0])}
    for(let k=0;k<2;k++){let W0=p[0].width,H0=p[0].height;bl.uniforms.a.value=p[0].texture;bl.uniforms.d.value.set((1+k)/W0,0);pass(bl,p[1]);bl.uniforms.a.value=p[1].texture;bl.uniforms.d.value.set(0,(1+k)/H0);pass(bl,p[0])}src=p[0]})
   Object.assign(co.uniforms.a,{value:full.texture});co.uniforms.b.value=L[0][0].texture;co.uniforms.c.value=L[1][0].texture;co.uniforms.e.value=L[2][0].texture;co.uniforms.w.value=flash;pass(co,null)}}})()
// 特效照亮周圍：固定幾盞燈輪流用（數量不變才不會重新編譯）
const lamps=[],dyn=[];for(let i=0;i<(TOUCH?2:4);i++){let l=new T.PointLight('#fff',0,560,1);scene.add(l);dyn.push({l,t:-9,life:.1,p:0})}
let dynI=0
function lit(x,z,c,p,life,y=70){let d=dyn[dynI=(dynI+1)%dyn.length];d.l.color.set(c);d.l.position.set(x,y+gy(x,z),z);d.t=clock;d.life=life;d.p=p*.17}
const TINT=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide})
const GLOW=(c,k,o=1)=>new T.MeshBasicMaterial({color:HDR(c,k),transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false})
// ---------- 地面預警（圓、長條、環、扇形） ----------
const FLAT=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide})
let flatN=0
function flat(geo,c,o,x,z,ry=0,y=2){let m=new T.Mesh(geo,FLAT(c,o));m.rotation.set(-PI/2,0,ry);m.position.set(x,y+1.5+gy(x,z)+(flatN=(flatN+1)%20)*.12,z);m.renderOrder=2;scene.add(m);return m}
function kill(m){if(!m)return;scene.remove(m);m.traverse(o=>{if(o.geometry&&o.userData.own!==false)o.geometry.dispose()});if(m.material)m.material.dispose()}
let warns=[]
// k: circle{r} rect{len,w,a} ring{r0,r} fan{r,a,half}；hit(p) 在時間到時呼叫
function warn(o){o={t0:clock,col:'#ff3a5a',...o};let {x,z}=o,G
 if(o.k==='circle'){o.base=flat(new T.CircleGeometry(o.r,40),o.col,.2,x,z);o.edge=flat(new T.RingGeometry(o.r-5,o.r,48),o.col,.95,x,z);o.fill=flat(new T.CircleGeometry(o.r,40),o.col,.28,x,z)}
 else if(o.k==='ring'){o.base=flat(new T.RingGeometry(o.r0,o.r,56),o.col,.24,x,z);o.edge=flat(new T.RingGeometry(o.r0-5,o.r0,56),'#fff2a8',.95,x,z);o.edge2=flat(new T.RingGeometry(o.r-5,o.r,56),o.col,.9,x,z)}
 else if(o.k==='rect'){let mk=(w,op)=>{let g=new T.PlaneGeometry(o.len,w);g.translate(o.len/2,0,0);return flat(g,o.col,op,x,z,o.a)};o.base=mk(o.w,.22);o.fill=mk(o.w,.28);let e1=new T.PlaneGeometry(o.len,5);e1.translate(o.len/2,o.w/2,0);let e2=new T.PlaneGeometry(o.len,5);e2.translate(o.len/2,-o.w/2,0);o.edge=flat(e1,o.col,.95,x,z,o.a);o.edge2=flat(e2,o.col,.95,x,z,o.a)}
 else if(o.k==='fan'){let mk=(op)=>flat(new T.CircleGeometry(o.r,32,o.a-o.half,o.half*2),o.col,op,x,z);o.base=mk(.22);o.fill=mk(.28);o.edge=flat(new T.RingGeometry(o.r-5,o.r,32,1,o.a-o.half,o.half*2),o.col,.95,x,z)}
 warns.push(o);return o}
// 角度 a 是地面上的方向：(cos a, -sin a) = (dx, dz)
const dirA=(dx,dz)=>atan2(-dz,dx)
function inWarn(o,px,pz,pad=16){if(abs(gy(o.x,o.z)-P.y)>70)return false;let dx=px-o.x,dz=pz-o.z,d=hypot(dx,dz)
 if(o.k==='circle')return d<o.r+pad*.5
 if(o.k==='ring')return d>o.r0+pad*.3&&d<o.r+pad*.5
 if(o.k==='rect'){let u=dx*cos(o.a)-dz*sin(o.a),v=dx*sin(o.a)+dz*cos(o.a);return u>-pad&&u<o.len+pad&&abs(v)<o.w/2+pad*.6}
 return d<o.r+pad*.5&&abs(angd(dirA(dx,dz),o.a))<o.half+.08}
function dropWarn(o){for(const k of ['base','edge','edge2','fill'])kill(o[k])}
const FD={"fields":[{"id":8,"n":"嫩芽草原","lv":[1,4],"theme":"meadow","mobs":["shroom","bee"],"boss":{"t":"shroom","n":"菇菇女王","s":1.9,"x":2520,"z":1260,"lv":6,"fixed":false},"start":[-2966,300],"portals":[{"k":"town","x":-3283,"z":-398,"n":"霓虹貓街"},{"k":"go","to":0,"x":4210,"z":300,"n":"蜜梨谷"},{"k":"warp","id":"camp0","to":"return0","n":"風車小徑捷徑","x":1082,"z":317},{"k":"warp","id":"return0","to":"camp0","n":"返回青草營地","x":-1120,"z":-1820},{"k":"warp","id":"camp1","to":"return1","n":"北東側遠端捷徑","x":687,"z":471},{"k":"warp","id":"return1","to":"camp1","n":"返回青草營地","x":3360,"z":-980},{"k":"warp","id":"camp2","to":"return2","n":"東側遠端捷徑","x":751,"z":52},{"k":"warp","id":"return2","to":"camp2","n":"返回青草營地","x":3500,"z":700}],"lm":[[704,-1670,1.1],[1002,2194,0.85]],"nests":[{"x":-2240,"z":140,"r":155,"n":3,"lv":1,"t":"shroom"},{"x":-2100,"z":560,"r":155,"n":3,"lv":1,"t":"bee"},{"x":-2520,"z":-140,"r":155,"n":3,"lv":1,"t":"shroom"},{"x":-1680,"z":0,"r":155,"n":3,"lv":1,"t":"bee"},{"x":-1680,"z":420,"r":155,"n":3,"lv":1,"t":"shroom"},{"x":-2100,"z":-280,"r":155,"n":3,"lv":1,"t":"bee"},{"x":-840,"z":-980,"r":155,"n":3,"lv":2,"t":"bee"},{"x":-140,"z":-1400,"r":155,"n":3,"lv":2,"t":"shroom"},{"x":-560,"z":-700,"r":155,"n":3,"lv":2,"t":"bee"},{"x":-560,"z":-1820,"r":155,"n":3,"lv":2,"t":"shroom"},{"x":-700,"z":-1400,"r":155,"n":3,"lv":2,"t":"bee"},{"x":-1120,"z":2520,"r":155,"n":4,"lv":3,"t":"shroom"},{"x":-1400,"z":2240,"r":155,"n":4,"lv":3,"t":"bee"},{"x":-700,"z":1960,"r":155,"n":4,"lv":3,"t":"shroom"},{"x":-420,"z":1680,"r":155,"n":4,"lv":3,"t":"bee"},{"x":-420,"z":2240,"r":155,"n":4,"lv":3,"t":"shroom"},{"x":-140,"z":2520,"r":155,"n":4,"lv":3,"t":"bee"},{"x":-1120,"z":2940,"r":155,"n":4,"lv":3,"t":"shroom"},{"x":2100,"z":-700,"r":155,"n":4,"lv":3,"t":"bee"},{"x":1680,"z":-560,"r":155,"n":4,"lv":3,"t":"shroom"},{"x":2100,"z":-280,"r":155,"n":4,"lv":3,"t":"bee"},{"x":2520,"z":-280,"r":155,"n":4,"lv":3,"t":"shroom"},{"x":1260,"z":-560,"r":155,"n":4,"lv":3,"t":"bee"},{"x":2240,"z":140,"r":155,"n":4,"lv":3,"t":"shroom"},{"x":2520,"z":-700,"r":155,"n":4,"lv":3,"t":"bee"},{"x":2800,"z":-1260,"r":155,"n":3,"lv":4,"t":"shroom"},{"x":2100,"z":-1820,"r":110,"n":1,"lv":4,"t":"bee","elite":true,"name":"古菇秘境菁英","s":1.35,"respawn":75000},{"x":2380,"z":-1540,"r":155,"n":3,"lv":4,"t":"shroom"},{"x":2660,"z":-1820,"r":155,"n":3,"lv":4,"t":"bee"},{"x":1820,"z":-1540,"r":110,"n":1,"lv":4,"t":"shroom","elite":true,"name":"古菇秘境守衛","s":1.35,"respawn":75000},{"x":1680,"z":-1120,"r":155,"n":3,"lv":4,"t":"bee"},{"x":3220,"z":980,"r":155,"n":3,"lv":4,"t":"bee"},{"x":3220,"z":1680,"r":155,"n":3,"lv":4,"t":"shroom"},{"x":1820,"z":1540,"r":155,"n":3,"lv":4,"t":"bee"},{"t":"shroom","lv":4,"x":2800,"z":1260,"r":135,"n":3},{"t":"bee","lv":4,"x":2240,"z":1540,"r":135,"n":3},{"t":"shroom","lv":4,"x":2520,"z":980,"r":135,"n":3}],"shape":[[4464,300],[4459,478],[4444,654],[4418,830],[4384,1002],[4340,1174],[4286,1341],[4225,1506],[4124,1655],[3971,1780],[3771,1872],[3528,1928],[3258,1950],[2978,1942],[2709,1917],[2531,1934],[2437,2009],[2370,2105],[2316,2216],[2268,2338],[2212,2460],[2146,2575],[2064,2676],[1968,2763],[1866,2837],[1758,2907],[1651,2984],[1549,3074],[1452,3188],[1355,3329],[1256,3497],[1151,3683],[1031,3880],[897,4076],[747,4257],[580,4417],[400,4549],[210,4651],[13,4727],[-189,4781],[-395,4808],[-599,4808],[-808,4808],[-1021,4808],[-1231,4782],[-1426,4711],[-1607,4603],[-1764,4457],[-1894,4274],[-1995,4059],[-2069,3826],[-2118,3583],[-2154,3344],[-2183,3119],[-2216,2916],[-2257,2735],[-2308,2572],[-2367,2423],[-2447,2294],[-2554,2182],[-2662,2068],[-2771,1951],[-2887,1833],[-3018,1715],[-3169,1599],[-3346,1481],[-3486,1341],[-3540,1174],[-3584,1002],[-3618,830],[-3644,654],[-3659,478],[-3664,300],[-3659,122],[-3644,-54],[-3618,-230],[-3584,-402],[-3540,-574],[-3486,-741],[-3421,-905],[-3381,-1077],[-3374,-1263],[-3402,-1473],[-3457,-1708],[-3526,-1967],[-3593,-2244],[-3637,-2527],[-3580,-2754],[-3429,-2913],[-3244,-3039],[-3035,-3135],[-2817,-3210],[-2597,-3273],[-2385,-3330],[-2182,-3388],[-1989,-3449],[-1800,-3510],[-1612,-3565],[-1420,-3601],[-1221,-3613],[-1015,-3589],[-806,-3527],[-599,-3427],[-398,-3298],[-208,-3148],[-33,-2989],[126,-2833],[269,-2690],[400,-2563],[521,-2456],[634,-2364],[740,-2284],[843,-2213],[942,-2147],[1040,-2086],[1135,-2034],[1236,-1995],[1342,-1976],[1464,-1982],[1605,-2015],[1770,-2075],[1962,-2152],[2178,-2239],[2412,-2321],[2656,-2389],[2901,-2429],[3137,-2437],[3357,-2409],[3558,-2350],[3744,-2265],[3899,-2150],[4017,-2004],[4122,-1849],[4214,-1685],[4286,-1512],[4329,-1328],[4336,-1133],[4300,-929],[4286,-741],[4340,-574],[4384,-402],[4418,-230],[4444,-54],[4459,122]],"lakes":[[176,3579,360],[-1099,1664,264]],"kind":"lobes3","bounds":[-3784,-3733,4584,4928],"zones":[{"id":"normal1","n":"嫩芽草甸","x":-1960,"z":140,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"風車小徑","x":-700,"z":-1400,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"野花坡","x":-840,"z":2240,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"青草營地","x":840,"z":280,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"蘑菇群落","x":1960,"z":-280,"r":651,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"古菇秘境","x":2380,"z":-1540,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"菇狩獵場園","x":2520,"z":1260,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":840,"z":280,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":3,"elite":true,"x":-700,"z":-1400,"area":"風車小徑"},{"id":"swarm","n":"蘑菇群落怪物入侵","t":"bee","count":6,"lv":3,"elite":false,"x":1960,"z":-420,"area":"蘑菇群落"},{"id":"rare","n":"古菇秘境稀有守衛","t":"shroom","count":1,"lv":4,"elite":true,"x":2380,"z":-1540,"area":"古菇秘境"}]},{"id":0,"n":"蜜梨谷","lv":[4,8],"theme":"orchard","mobs":["pear","bee"],"boss":{"t":"pear","n":"蜜梨谷守衛","s":1.88,"x":3299,"z":-1208,"lv":10,"fixed":false},"start":[-3045,300],"portals":[{"k":"town","x":-3370,"z":-415,"n":"霓虹貓街"},{"k":"go","to":8,"x":-3435,"z":1015,"n":"嫩芽草原"},{"k":"go","to":9,"x":4300,"z":300,"n":"毛線丘陵"},{"k":"warp","id":"campNorth","to":"northCamp","n":"金梨林地捷徑","x":400,"z":-18},{"k":"warp","id":"northCamp","to":"campNorth","n":"返回梨花營地","x":-1400,"z":-2100},{"k":"warp","id":"campEast","to":"eastCamp","n":"東側遠端捷徑","x":725,"z":384},{"k":"warp","id":"eastCamp","to":"campEast","n":"返回梨花營地","x":3220,"z":700},{"k":"warp","id":"campSouth","to":"eliteCamp","n":"古樹秘境捷徑","x":101,"z":508},{"k":"warp","id":"eliteCamp","to":"campSouth","n":"返回梨花營地","x":2940,"z":2380}],"lm":[[819,-1523,1.1],[1235,2250,0.85],[-2733,-1065,0.82],[-1355,2120,0.8],[2740,1145,0.78]],"nests":[{"x":-2577,"z":-857,"r":155,"n":3,"lv":5,"t":"pear"},{"x":-2330,"z":-246,"r":155,"n":3,"lv":5,"t":"bee"},{"x":-2707,"z":404,"r":155,"n":3,"lv":5,"t":"pear"},{"x":-1771,"z":-428,"r":155,"n":3,"lv":5,"t":"bee"},{"x":-1758,"z":547,"r":155,"n":3,"lv":5,"t":"pear"},{"x":-2330,"z":989,"r":155,"n":3,"lv":5,"t":"bee"},{"x":-2109,"z":-1780,"r":155,"n":3,"lv":6,"t":"pear"},{"x":-1446,"z":-1728,"r":155,"n":3,"lv":6,"t":"bee"},{"x":-796,"z":-1637,"r":155,"n":3,"lv":6,"t":"pear"},{"x":-237,"z":-1546,"r":155,"n":3,"lv":6,"t":"bee"},{"x":-1485,"z":-1039,"r":155,"n":3,"lv":6,"t":"pear"},{"x":-1121,"z":1379,"r":155,"n":4,"lv":6,"t":"pear"},{"x":-848,"z":1951,"r":155,"n":4,"lv":6,"t":"bee"},{"x":-1225,"z":2315,"r":155,"n":4,"lv":6,"t":"pear"},{"x":-510,"z":2328,"r":155,"n":4,"lv":6,"t":"bee"},{"x":-55,"z":1743,"r":155,"n":4,"lv":6,"t":"pear"},{"x":309,"z":2302,"r":155,"n":4,"lv":6,"t":"bee"},{"x":1310,"z":-636,"r":155,"n":4,"lv":7,"t":"bee"},{"x":1986,"z":-610,"r":155,"n":4,"lv":7,"t":"pear"},{"x":2519,"z":-324,"r":155,"n":4,"lv":7,"t":"bee"},{"x":1466,"z":235,"r":155,"n":4,"lv":7,"t":"pear"},{"x":2103,"z":261,"r":155,"n":4,"lv":7,"t":"bee"},{"x":2610,"z":586,"r":155,"n":4,"lv":7,"t":"pear"},{"x":1544,"z":820,"r":155,"n":4,"lv":7,"t":"bee"},{"x":2103,"z":1015,"r":155,"n":4,"lv":7,"t":"pear"},{"x":2532,"z":1431,"r":155,"n":3,"lv":8,"t":"pear"},{"x":3195,"z":1587,"r":120,"n":1,"lv":8,"t":"bee","elite":true,"name":"琥珀蜂衛","s":1.35,"respawn":75000},{"x":3650,"z":1873,"r":155,"n":3,"lv":8,"t":"pear"},{"x":2519,"z":2198,"r":120,"n":1,"lv":8,"t":"bee","elite":true,"name":"琥珀蜂衛","s":1.35,"respawn":75000},{"x":3325,"z":2315,"r":155,"n":3,"lv":8,"t":"pear"},{"x":2506,"z":-1468,"r":155,"n":3,"lv":8,"t":"pear"},{"x":2883,"z":-1884,"r":155,"n":3,"lv":8,"t":"bee"},{"x":3793,"z":-1884,"r":155,"n":3,"lv":8,"t":"pear"},{"x":4001,"z":-792,"r":155,"n":3,"lv":8,"t":"bee"},{"t":"pear","lv":8,"x":3640,"z":-1260,"r":135,"n":3},{"t":"bee","lv":8,"x":3080,"z":-980,"r":135,"n":3},{"t":"pear","lv":8,"x":3360,"z":-1540,"r":135,"n":3}],"shape":[[4560,300],[4555,482],[4539,663],[4513,842],[4478,1019],[4433,1194],[4378,1366],[4395,1560],[4456,1776],[4496,1996],[4508,2215],[4479,2424],[4400,2610],[4262,2761],[4066,2866],[3797,2906],[3508,2908],[3237,2899],[2990,2888],[2771,2888],[2583,2901],[2416,2929],[2267,2966],[2124,3007],[1982,3040],[1836,3060],[1686,3057],[1531,3031],[1378,2987],[1228,2927],[1088,2865],[955,2806],[833,2758],[720,2727],[611,2710],[505,2705],[400,2705],[295,2706],[189,2702],[85,2695],[-20,2683],[-126,2675],[-237,2678],[-355,2697],[-488,2739],[-637,2804],[-806,2888],[-996,2983],[-1203,3077],[-1420,3157],[-1638,3212],[-1852,3234],[-2052,3222],[-2235,3176],[-2404,3104],[-2563,3016],[-2720,2918],[-2885,2821],[-3055,2719],[-3217,2604],[-3367,2475],[-3497,2329],[-3592,2162],[-3642,1974],[-3643,1772],[-3598,1560],[-3578,1366],[-3633,1194],[-3678,1019],[-3713,842],[-3739,663],[-3755,482],[-3760,300],[-3755,118],[-3739,-63],[-3713,-242],[-3678,-419],[-3633,-594],[-3578,-766],[-3591,-958],[-3621,-1164],[-3607,-1360],[-3552,-1542],[-3468,-1714],[-3366,-1874],[-3257,-2030],[-3145,-2182],[-3009,-2316],[-2851,-2427],[-2680,-2522],[-2490,-2590],[-2279,-2624],[-2050,-2621],[-1813,-2583],[-1575,-2520],[-1345,-2438],[-1131,-2352],[-940,-2274],[-770,-2210],[-622,-2167],[-489,-2144],[-368,-2135],[-253,-2136],[-141,-2139],[-30,-2138],[80,-2131],[188,-2118],[295,-2106],[400,-2100],[505,-2105],[612,-2126],[724,-2162],[843,-2213],[969,-2270],[1103,-2323],[1241,-2366],[1379,-2391],[1517,-2395],[1649,-2379],[1779,-2349],[1911,-2317],[2048,-2288],[2202,-2274],[2377,-2278],[2581,-2300],[2815,-2335],[3074,-2374],[3354,-2407],[3640,-2418],[3920,-2401],[4154,-2329],[4304,-2187],[4399,-2009],[4450,-1807],[4466,-1597],[4460,-1382],[4434,-1168],[4388,-957],[4378,-766],[4433,-594],[4478,-419],[4513,-242],[4539,-63],[4555,118]],"lakes":[[-1736,2224,289]],"kind":"peanut","bounds":[-4050,-3000,4850,3500],"zones":[{"id":"west","n":"蜜梨果園","x":-2343,"z":-25,"r":1014,"c":"#9ac66c","k":"normal"},{"id":"south","n":"蜂蜜花田","x":-731,"z":1808,"r":728,"c":"#e4bf65","k":"dense"},{"id":"north","n":"金梨林地","x":-1004,"z":-1455,"r":806,"c":"#e1c37a","k":"normal"},{"id":"camp","n":"梨花營地","x":400,"z":300,"r":468,"c":"#f5e3b3","k":"safe"},{"id":"east","n":"琥珀蜂巢","x":1700,"z":40,"r":975,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"古樹秘境","x":2870,"z":1730,"r":767,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"守衛狩獵場","x":3299,"z":-1208,"r":845,"c":"#e8a078","k":"dense"}],"safe":{"x":400,"z":300,"r":468},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":7,"elite":true,"x":-705,"z":1860,"area":"蜂蜜花田"},{"id":"swarm","n":"琥珀蜂群入侵","t":"bee","count":6,"lv":7,"elite":false,"x":2194,"z":-64,"area":"琥珀蜂巢"},{"id":"rare","n":"稀有金梨守衛","t":"pear","count":1,"lv":8,"elite":true,"x":-952,"z":-1416,"area":"金梨林地"}]},{"id":9,"n":"毛線丘陵","lv":[8,12],"theme":"yarn","mobs":["yarn","button"],"boss":{"t":"yarn","n":"毛線大王","s":2.1,"x":2660,"z":-1260,"lv":14,"fixed":false},"start":[-2966,300],"portals":[{"k":"town","x":-3283,"z":-398,"n":"霓虹貓街"},{"k":"go","to":0,"x":-3346,"z":998,"n":"蜜梨谷"},{"k":"go","to":1,"x":4210,"z":300,"n":"月影沼澤"},{"k":"warp","id":"camp0","to":"return0","n":"織線小徑捷徑","x":385,"z":290},{"k":"warp","id":"return0","to":"camp0","n":"返回針織營地","x":-1540,"z":2660},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":9,"z":487},{"k":"warp","id":"return1","to":"camp1","n":"返回針織營地","x":2940,"z":840},{"k":"warp","id":"camp2","to":"return2","n":"絲線秘境捷徑","x":26,"z":63},{"k":"warp","id":"return2","to":"camp2","n":"返回針織營地","x":2240,"z":2660}],"lm":[[451,-763,1.1],[1097,2191,0.85]],"nests":[{"x":-1540,"z":-140,"r":155,"n":2,"lv":9,"t":"yarn"},{"x":-2240,"z":0,"r":155,"n":2,"lv":9,"t":"button"},{"x":-2100,"z":-420,"r":155,"n":2,"lv":9,"t":"yarn"},{"x":-1120,"z":-140,"r":155,"n":2,"lv":9,"t":"button"},{"x":-1400,"z":-560,"r":155,"n":2,"lv":9,"t":"yarn"},{"x":-1540,"z":280,"r":155,"n":2,"lv":9,"t":"button"},{"x":-1260,"z":1540,"r":155,"n":2,"lv":9,"t":"button"},{"x":-1540,"z":1960,"r":155,"n":2,"lv":9,"t":"yarn"},{"x":-1120,"z":1960,"r":155,"n":2,"lv":9,"t":"button"},{"x":-700,"z":2100,"r":155,"n":2,"lv":9,"t":"yarn"},{"x":-1680,"z":1540,"r":155,"n":2,"lv":9,"t":"button"},{"x":-560,"z":-1680,"r":155,"n":4,"lv":10,"t":"yarn"},{"x":-280,"z":-1400,"r":155,"n":3,"lv":10,"t":"button"},{"x":-980,"z":-1820,"r":155,"n":3,"lv":10,"t":"yarn"},{"x":-700,"z":-1260,"r":155,"n":4,"lv":10,"t":"button"},{"x":-980,"z":-980,"r":155,"n":3,"lv":10,"t":"yarn"},{"x":-1260,"z":-1260,"r":155,"n":3,"lv":10,"t":"button"},{"x":-420,"z":-980,"r":155,"n":4,"lv":10,"t":"yarn"},{"x":2520,"z":840,"r":155,"n":3,"lv":11,"t":"button"},{"x":2240,"z":1260,"r":155,"n":3,"lv":11,"t":"yarn"},{"x":1260,"z":840,"r":155,"n":4,"lv":11,"t":"button"},{"x":2660,"z":1260,"r":155,"n":4,"lv":11,"t":"yarn"},{"x":1820,"z":280,"r":155,"n":3,"lv":11,"t":"button"},{"x":2240,"z":560,"r":155,"n":3,"lv":11,"t":"yarn"},{"x":1120,"z":420,"r":155,"n":4,"lv":11,"t":"button"},{"x":2800,"z":2100,"r":155,"n":2,"lv":12,"t":"yarn"},{"x":2240,"z":2240,"r":110,"n":1,"lv":12,"t":"button","elite":true,"name":"絲線秘境菁英","s":1.35,"respawn":75000},{"x":2520,"z":2520,"r":155,"n":2,"lv":12,"t":"yarn"},{"x":2660,"z":1680,"r":155,"n":2,"lv":12,"t":"button"},{"x":3080,"z":1820,"r":110,"n":1,"lv":12,"t":"yarn","elite":true,"name":"絲線秘境守衛","s":1.35,"respawn":75000},{"x":1960,"z":2520,"r":155,"n":2,"lv":12,"t":"button"},{"x":2100,"z":-1820,"r":155,"n":2,"lv":12,"t":"button"},{"x":2940,"z":-560,"r":155,"n":2,"lv":12,"t":"yarn"},{"x":1820,"z":-1400,"r":155,"n":2,"lv":12,"t":"button"},{"t":"yarn","lv":12,"x":2940,"z":-1260,"r":135,"n":3},{"t":"button","lv":12,"x":2380,"z":-980,"r":135,"n":3},{"t":"yarn","lv":12,"x":2660,"z":-1540,"r":135,"n":3}],"shape":[[4464,300],[4459,478],[4444,654],[4418,830],[4384,1002],[4340,1174],[4286,1341],[4228,1506],[4162,1669],[4086,1827],[4003,1980],[3918,2131],[3832,2281],[3739,2427],[3636,2566],[3510,2686],[3363,2787],[3202,2868],[3033,2933],[2863,2987],[2700,3041],[2550,3102],[2414,3177],[2294,3272],[2182,3385],[2071,3512],[1958,3640],[1834,3761],[1695,3860],[1544,3928],[1380,3961],[1212,3959],[1040,3928],[871,3880],[709,3824],[551,3773],[400,3737],[251,3718],[102,3715],[-51,3724],[-206,3738],[-365,3747],[-523,3743],[-680,3725],[-834,3691],[-986,3644],[-1134,3589],[-1283,3532],[-1434,3478],[-1591,3425],[-1754,3376],[-1919,3323],[-2083,3259],[-2238,3179],[-2379,3079],[-2498,2956],[-2593,2811],[-2666,2652],[-2724,2487],[-2790,2332],[-2874,2190],[-2977,2058],[-3094,1929],[-3216,1797],[-3329,1658],[-3420,1504],[-3486,1341],[-3540,1174],[-3584,1002],[-3618,830],[-3644,654],[-3659,478],[-3664,300],[-3659,122],[-3644,-54],[-3618,-230],[-3584,-402],[-3540,-574],[-3486,-741],[-3419,-904],[-3343,-1061],[-3259,-1215],[-3165,-1362],[-3057,-1500],[-2936,-1627],[-2805,-1742],[-2670,-1849],[-2543,-1958],[-2427,-2071],[-2313,-2185],[-2195,-2295],[-2068,-2392],[-1923,-2467],[-1756,-2511],[-1570,-2512],[-1364,-2469],[-1147,-2380],[-928,-2253],[-719,-2099],[-525,-1934],[-354,-1773],[-208,-1629],[-86,-1516],[15,-1436],[103,-1389],[180,-1371],[254,-1375],[326,-1394],[400,-1420],[476,-1450],[556,-1484],[640,-1528],[731,-1581],[832,-1648],[945,-1733],[1072,-1832],[1215,-1940],[1373,-2050],[1543,-2150],[1718,-2231],[1894,-2287],[2066,-2315],[2230,-2314],[2388,-2290],[2540,-2250],[2691,-2201],[2849,-2149],[3016,-2098],[3197,-2047],[3387,-1992],[3581,-1928],[3754,-1837],[3895,-1718],[3999,-1573],[4074,-1413],[4129,-1244],[4176,-1074],[4227,-906],[4286,-741],[4340,-574],[4384,-402],[4418,-230],[4444,-54],[4459,122]],"lakes":[[1822,-906,237]],"kind":"bayN","bounds":[-3784,-2632,4584,4081],"zones":[{"id":"normal1","n":"毛球草坡","x":-1820,"z":0,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"織線小徑","x":-1120,"z":1960,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"毛線廣場","x":-840,"z":-1540,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"針織營地","x":140,"z":280,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"彩球聚落","x":1960,"z":700,"r":780,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"絲線秘境","x":2520,"z":2100,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"毛球狩獵場","x":2660,"z":-1260,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":140,"z":280,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":10,"elite":true,"x":-1120,"z":1960,"area":"織線小徑"},{"id":"swarm","n":"彩球聚落怪物入侵","t":"button","count":6,"lv":11,"elite":false,"x":1960,"z":700,"area":"彩球聚落"},{"id":"rare","n":"絲線秘境稀有守衛","t":"yarn","count":1,"lv":12,"elite":true,"x":2520,"z":2100,"area":"絲線秘境"}]},{"id":1,"n":"月影沼澤","lv":[12,16],"theme":"swamp","mobs":["slime","wisp"],"boss":{"t":"golem","n":"沼澤石像王","s":1.35,"x":2520,"z":1540,"lv":18,"fixed":false},"start":[-2966,300],"portals":[{"k":"town","x":-3283,"z":-398,"n":"霓虹貓街"},{"k":"go","to":9,"x":-3346,"z":998,"n":"毛線丘陵"},{"k":"go","to":10,"x":4210,"z":300,"n":"魚骨海灘"},{"k":"warp","id":"camp0","to":"return0","n":"幽光蘆澤捷徑","x":381,"z":743},{"k":"warp","id":"return0","to":"camp0","n":"返回月影營地","x":-980,"z":-1820},{"k":"warp","id":"camp1","to":"return1","n":"螢火深潭捷徑","x":-18,"z":887},{"k":"warp","id":"return1","to":"camp1","n":"返回月影營地","x":2660,"z":-560},{"k":"warp","id":"camp2","to":"return2","n":"古月遺跡捷徑","x":57,"z":470},{"k":"warp","id":"return2","to":"camp2","n":"返回月影營地","x":1820,"z":-1960}],"lm":[[438,-2048,1.1],[839,2502,0.85]],"nests":[{"x":-1960,"z":420,"r":155,"n":2,"lv":13,"t":"slime"},{"x":-2240,"z":700,"r":155,"n":2,"lv":13,"t":"wisp"},{"x":-1400,"z":560,"r":155,"n":3,"lv":13,"t":"slime"},{"x":-1120,"z":840,"r":155,"n":2,"lv":13,"t":"wisp"},{"x":-1960,"z":980,"r":155,"n":2,"lv":13,"t":"slime"},{"x":-2520,"z":420,"r":155,"n":2,"lv":13,"t":"wisp"},{"x":-560,"z":-1820,"r":155,"n":3,"lv":13,"t":"wisp"},{"x":-140,"z":-1260,"r":155,"n":2,"lv":13,"t":"slime"},{"x":-840,"z":-1540,"r":155,"n":3,"lv":13,"t":"wisp"},{"x":-840,"z":-1120,"r":155,"n":3,"lv":13,"t":"slime"},{"x":-840,"z":-2100,"r":155,"n":3,"lv":13,"t":"wisp"},{"x":-700,"z":1680,"r":155,"n":4,"lv":14,"t":"slime"},{"x":-980,"z":2520,"r":155,"n":4,"lv":14,"t":"wisp"},{"x":-140,"z":2380,"r":155,"n":4,"lv":14,"t":"slime"},{"x":-420,"z":2660,"r":155,"n":4,"lv":14,"t":"wisp"},{"x":-1400,"z":2660,"r":155,"n":4,"lv":14,"t":"slime"},{"x":-1400,"z":2240,"r":155,"n":4,"lv":14,"t":"wisp"},{"x":-560,"z":2100,"r":155,"n":4,"lv":14,"t":"slime"},{"x":2240,"z":-280,"r":155,"n":4,"lv":15,"t":"wisp"},{"x":1820,"z":280,"r":155,"n":4,"lv":15,"t":"slime"},{"x":1960,"z":-560,"r":155,"n":4,"lv":15,"t":"wisp"},{"x":2240,"z":280,"r":155,"n":4,"lv":15,"t":"slime"},{"x":1540,"z":-420,"r":155,"n":4,"lv":15,"t":"wisp"},{"x":1680,"z":-840,"r":155,"n":4,"lv":15,"t":"slime"},{"x":2520,"z":0,"r":155,"n":4,"lv":15,"t":"wisp"},{"x":2660,"z":-1680,"r":155,"n":2,"lv":16,"t":"slime"},{"x":2240,"z":-1960,"r":110,"n":1,"lv":16,"t":"wisp","elite":true,"name":"古月遺跡菁英","s":1.35,"respawn":75000},{"x":2940,"z":-1400,"r":155,"n":2,"lv":16,"t":"slime"},{"x":2380,"z":-1400,"r":155,"n":2,"lv":16,"t":"wisp"},{"x":1960,"z":-1680,"r":110,"n":1,"lv":16,"t":"slime","elite":true,"name":"古月遺跡守衛","s":1.35,"respawn":75000},{"x":1540,"z":-1400,"r":155,"n":2,"lv":16,"t":"wisp"},{"x":1960,"z":980,"r":155,"n":3,"lv":16,"t":"wisp"},{"x":2240,"z":2240,"r":155,"n":3,"lv":16,"t":"slime"},{"x":3220,"z":1820,"r":155,"n":2,"lv":16,"t":"wisp"},{"t":"slime","lv":16,"x":2800,"z":1540,"r":135,"n":3},{"t":"wisp","lv":16,"x":2240,"z":1820,"r":135,"n":3},{"t":"slime","lv":16,"x":2520,"z":1260,"r":135,"n":3}],"shape":[[4464,300],[4459,478],[4444,654],[4418,830],[4384,1002],[4340,1174],[4286,1341],[4254,1515],[4204,1684],[4105,1834],[3966,1962],[3792,2065],[3590,2143],[3369,2191],[3133,2214],[2927,2239],[2762,2281],[2615,2329],[2492,2392],[2395,2478],[2328,2597],[2285,2757],[2261,2957],[2244,3194],[2222,3457],[2186,3730],[2122,3994],[2028,4229],[1899,4419],[1740,4548],[1556,4615],[1358,4619],[1152,4567],[950,4473],[754,4349],[570,4207],[400,4059],[243,3912],[96,3767],[-38,3627],[-163,3492],[-278,3359],[-386,3236],[-490,3123],[-593,3029],[-702,2961],[-823,2924],[-964,2920],[-1130,2950],[-1323,3005],[-1544,3076],[-1786,3149],[-2040,3208],[-2295,3241],[-2540,3240],[-2764,3199],[-2960,3119],[-3127,3006],[-3237,2848],[-3291,2651],[-3329,2453],[-3359,2257],[-3386,2065],[-3409,1877],[-3429,1693],[-3448,1513],[-3486,1341],[-3540,1174],[-3584,1002],[-3618,830],[-3644,654],[-3659,478],[-3664,300],[-3659,122],[-3644,-54],[-3618,-230],[-3584,-402],[-3540,-574],[-3486,-741],[-3392,-896],[-3302,-1047],[-3241,-1209],[-3207,-1383],[-3194,-1571],[-3194,-1775],[-3202,-1995],[-3213,-2230],[-3184,-2450],[-3105,-2641],[-2999,-2814],[-2860,-2960],[-2689,-3071],[-2483,-3135],[-2245,-3148],[-1985,-3107],[-1713,-3017],[-1442,-2890],[-1184,-2742],[-947,-2591],[-742,-2457],[-568,-2358],[-422,-2307],[-300,-2310],[-191,-2363],[-86,-2461],[19,-2592],[133,-2743],[260,-2899],[400,-3053],[552,-3195],[718,-3325],[893,-3439],[1077,-3538],[1270,-3622],[1469,-3689],[1671,-3732],[1873,-3747],[2068,-3726],[2247,-3661],[2405,-3552],[2535,-3398],[2634,-3206],[2703,-2988],[2744,-2756],[2770,-2524],[2789,-2307],[2812,-2112],[2850,-1944],[2906,-1803],[2984,-1682],[3109,-1596],[3280,-1535],[3456,-1464],[3626,-1379],[3787,-1280],[3938,-1166],[4077,-1039],[4199,-898],[4286,-741],[4340,-574],[4384,-402],[4418,-230],[4444,-54],[4459,122]],"lakes":[[3209,847,218],[-2063,-2347,386],[-1977,2222,248],[-977,2014,215]],"kind":"star","bounds":[-3784,-3867,4584,4739],"zones":[{"id":"normal1","n":"月芽濕地","x":-1820,"z":700,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"幽光蘆澤","x":-560,"z":-1400,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"泥沼巢群","x":-560,"z":2380,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"月影營地","x":140,"z":700,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"螢火深潭","x":1960,"z":-140,"r":742,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"古月遺跡","x":2240,"z":-1540,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"沼澤狩獵場","x":2520,"z":1540,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":140,"z":700,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":14,"elite":true,"x":-560,"z":-1400,"area":"幽光蘆澤"},{"id":"swarm","n":"螢火深潭怪物入侵","t":"wisp","count":6,"lv":15,"elite":false,"x":1960,"z":-140,"area":"螢火深潭"},{"id":"rare","n":"古月遺跡稀有守衛","t":"slime","count":1,"lv":16,"elite":true,"x":2240,"z":-1540,"area":"古月遺跡"}]},{"id":10,"n":"魚骨海灘","lv":[16,20],"theme":"beach","mobs":["crab","fish"],"boss":{"t":"crab","n":"巨鉗蟹王","s":2,"x":2800,"z":-1260,"lv":22,"fixed":false},"start":[-2966,300],"portals":[{"k":"town","x":-3283,"z":-398,"n":"霓虹貓街"},{"k":"go","to":1,"x":-3346,"z":998,"n":"月影沼澤"},{"k":"go","to":11,"x":4210,"z":300,"n":"鼠鼠礦坑"},{"k":"warp","id":"camp0","to":"return0","n":"潮汐沙灣捷徑","x":803,"z":-110},{"k":"warp","id":"return0","to":"camp0","n":"返回漁港營地","x":-1540,"z":2520},{"k":"warp","id":"camp1","to":"return1","n":"南東側遠端捷徑","x":413,"z":56},{"k":"warp","id":"return1","to":"camp1","n":"返回漁港營地","x":2940,"z":1540},{"k":"warp","id":"camp2","to":"return2","n":"沉船秘境捷徑","x":464,"z":-366},{"k":"warp","id":"return2","to":"camp2","n":"返回漁港營地","x":1540,"z":2380}],"lm":[[836,-2016,1.1],[1128,2195,0.85]],"nests":[{"x":-2100,"z":0,"r":155,"n":3,"lv":17,"t":"crab"},{"x":-2380,"z":700,"r":155,"n":3,"lv":17,"t":"fish"},{"x":-2380,"z":280,"r":155,"n":3,"lv":17,"t":"crab"},{"x":-2660,"z":0,"r":155,"n":3,"lv":17,"t":"fish"},{"x":-1680,"z":140,"r":155,"n":3,"lv":17,"t":"crab"},{"x":-1540,"z":560,"r":155,"n":3,"lv":17,"t":"fish"},{"x":-840,"z":2380,"r":155,"n":3,"lv":17,"t":"fish"},{"x":-1260,"z":1680,"r":155,"n":3,"lv":17,"t":"crab"},{"x":-1540,"z":2100,"r":155,"n":3,"lv":17,"t":"fish"},{"x":-1260,"z":2380,"r":155,"n":3,"lv":17,"t":"crab"},{"x":-980,"z":1260,"r":155,"n":3,"lv":17,"t":"fish"},{"x":0,"z":-1540,"r":155,"n":4,"lv":18,"t":"crab"},{"x":-980,"z":-1260,"r":155,"n":4,"lv":18,"t":"fish"},{"x":-280,"z":-1820,"r":155,"n":4,"lv":18,"t":"crab"},{"x":-980,"z":-1680,"r":155,"n":5,"lv":18,"t":"fish"},{"x":-1400,"z":-1680,"r":155,"n":4,"lv":18,"t":"crab"},{"x":-280,"z":-1120,"r":155,"n":5,"lv":18,"t":"fish"},{"x":-560,"z":-1400,"r":155,"n":4,"lv":18,"t":"crab"},{"x":980,"z":700,"r":155,"n":5,"lv":19,"t":"fish"},{"x":1960,"z":560,"r":155,"n":4,"lv":19,"t":"crab"},{"x":1540,"z":140,"r":155,"n":4,"lv":19,"t":"fish"},{"x":1540,"z":980,"r":155,"n":4,"lv":19,"t":"crab"},{"x":1960,"z":980,"r":155,"n":4,"lv":19,"t":"fish"},{"x":1960,"z":140,"r":155,"n":5,"lv":19,"t":"crab"},{"x":2380,"z":420,"r":155,"n":4,"lv":19,"t":"fish"},{"x":2240,"z":1540,"r":155,"n":3,"lv":20,"t":"crab"},{"x":1960,"z":2240,"r":110,"n":1,"lv":20,"t":"fish","elite":true,"name":"沉船秘境菁英","s":1.35,"respawn":75000},{"x":2660,"z":2100,"r":155,"n":3,"lv":20,"t":"crab"},{"x":2240,"z":2520,"r":155,"n":3,"lv":20,"t":"fish"},{"x":1540,"z":1820,"r":110,"n":1,"lv":20,"t":"crab","elite":true,"name":"沉船秘境守衛","s":1.35,"respawn":75000},{"x":2660,"z":1680,"r":155,"n":3,"lv":20,"t":"fish"},{"x":2100,"z":-1680,"r":155,"n":3,"lv":20,"t":"fish"},{"x":3640,"z":-1260,"r":155,"n":3,"lv":20,"t":"crab"},{"x":3500,"z":-840,"r":155,"n":3,"lv":20,"t":"fish"},{"t":"crab","lv":20,"x":3080,"z":-1260,"r":135,"n":3},{"t":"fish","lv":20,"x":2520,"z":-980,"r":135,"n":3},{"t":"crab","lv":20,"x":2800,"z":-1540,"r":135,"n":3}],"shape":[[4464,300],[4459,478],[4444,654],[4418,830],[4384,1002],[4340,1174],[4286,1341],[4218,1504],[4129,1658],[4032,1805],[3933,1947],[3838,2089],[3746,2232],[3654,2373],[3555,2509],[3445,2637],[3325,2754],[3195,2862],[3062,2962],[2931,3062],[2803,3164],[2680,3271],[2556,3381],[2431,3489],[2299,3588],[2154,3669],[1999,3728],[1831,3757],[1659,3758],[1483,3735],[1311,3699],[1145,3660],[988,3631],[838,3624],[692,3641],[547,3685],[400,3747],[246,3819],[86,3889],[-80,3941],[-246,3969],[-412,3963],[-572,3926],[-723,3861],[-866,3777],[-1002,3685],[-1135,3592],[-1268,3504],[-1405,3425],[-1546,3356],[-1692,3287],[-1838,3217],[-1981,3138],[-2118,3048],[-2245,2945],[-2362,2831],[-2473,2710],[-2582,2589],[-2700,2470],[-2831,2359],[-2967,2243],[-3099,2121],[-3220,1988],[-3319,1841],[-3392,1680],[-3442,1512],[-3486,1341],[-3540,1174],[-3584,1002],[-3618,830],[-3644,654],[-3659,478],[-3664,300],[-3659,122],[-3644,-54],[-3618,-230],[-3584,-402],[-3540,-574],[-3486,-741],[-3537,-942],[-3644,-1172],[-3697,-1397],[-3683,-1604],[-3600,-1783],[-3461,-1929],[-3282,-2046],[-3085,-2140],[-2873,-2211],[-2673,-2279],[-2498,-2356],[-2337,-2437],[-2179,-2516],[-2021,-2585],[-1858,-2643],[-1693,-2688],[-1528,-2726],[-1368,-2762],[-1215,-2803],[-1072,-2857],[-937,-2930],[-808,-3019],[-678,-3120],[-545,-3226],[-403,-3322],[-252,-3397],[-93,-3441],[72,-3450],[237,-3422],[400,-3365],[556,-3288],[706,-3203],[851,-3124],[993,-3060],[1135,-3019],[1284,-2999],[1439,-2996],[1601,-3002],[1770,-3008],[1942,-3006],[2113,-2991],[2282,-2961],[2452,-2921],[2625,-2878],[2809,-2841],[3012,-2814],[3244,-2803],[3505,-2805],[3797,-2813],[4108,-2812],[4425,-2787],[4658,-2682],[4745,-2467],[4750,-2211],[4686,-1931],[4580,-1649],[4461,-1383],[4357,-1140],[4285,-926],[4286,-741],[4340,-574],[4384,-402],[4418,-230],[4444,-54],[4459,122]],"lakes":[[-1928,1160,237],[3814,-1863,355]],"kind":"twin","bounds":[-3817,-3570,4870,4089],"zones":[{"id":"normal1","n":"貝殼岸邊","x":-1960,"z":420,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"潮汐沙灣","x":-1120,"z":1960,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"蟹群沙地","x":-560,"z":-1540,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"漁港營地","x":560,"z":-140,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"魚骨礁區","x":1540,"z":700,"r":671,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"沉船秘境","x":2240,"z":2100,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"潮王狩獵場","x":2800,"z":-1260,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":560,"z":-140,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":18,"elite":true,"x":-1120,"z":1960,"area":"潮汐沙灣"},{"id":"swarm","n":"魚骨礁區怪物入侵","t":"fish","count":6,"lv":19,"elite":false,"x":1540,"z":700,"area":"魚骨礁區"},{"id":"rare","n":"沉船秘境稀有守衛","t":"crab","count":1,"lv":20,"elite":true,"x":2240,"z":2100,"area":"沉船秘境"}]},{"id":11,"n":"鼠鼠礦坑","lv":[20,25],"theme":"mine","mobs":["rat","bat"],"boss":{"t":"rat","n":"鼠大王","s":2,"x":2660,"z":1820,"lv":27,"fixed":false},"start":[-2966,300],"portals":[{"k":"town","x":-3283,"z":-398,"n":"霓虹貓街"},{"k":"go","to":10,"x":-3346,"z":998,"n":"魚骨海灘"},{"k":"go","to":12,"x":4210,"z":300,"n":"雪掌峰"},{"k":"warp","id":"camp0","to":"return0","n":"石英岩場捷徑","x":521,"z":655},{"k":"warp","id":"return0","to":"camp0","n":"返回礦工營地","x":-840,"z":-1960},{"k":"warp","id":"camp1","to":"return1","n":"北東側遠端捷徑","x":199,"z":931},{"k":"warp","id":"return1","to":"camp1","n":"返回礦工營地","x":2660,"z":-840},{"k":"warp","id":"camp2","to":"return2","n":"深層礦脈捷徑","x":120,"z":514},{"k":"warp","id":"return2","to":"camp2","n":"返回礦工營地","x":1820,"z":-2240}],"lm":[[637,-2013,1.1],[800,2411,0.85]],"nests":[{"x":-2100,"z":700,"r":155,"n":2,"lv":21,"t":"rat"},{"x":-2520,"z":420,"r":155,"n":3,"lv":21,"t":"bat"},{"x":-1540,"z":280,"r":155,"n":3,"lv":21,"t":"rat"},{"x":-1820,"z":0,"r":155,"n":3,"lv":21,"t":"bat"},{"x":-1400,"z":-140,"r":155,"n":3,"lv":21,"t":"rat"},{"x":-2240,"z":0,"r":155,"n":3,"lv":21,"t":"bat"},{"x":-140,"z":-700,"r":155,"n":3,"lv":22,"t":"bat"},{"x":0,"z":-1540,"r":155,"n":3,"lv":22,"t":"rat"},{"x":-840,"z":-980,"r":155,"n":2,"lv":22,"t":"bat"},{"x":-560,"z":-560,"r":155,"n":3,"lv":22,"t":"rat"},{"x":-420,"z":-1400,"r":155,"n":2,"lv":22,"t":"bat"},{"x":-560,"z":2660,"r":155,"n":4,"lv":23,"t":"rat"},{"x":-840,"z":2380,"r":155,"n":4,"lv":23,"t":"bat"},{"x":-1260,"z":1820,"r":155,"n":4,"lv":23,"t":"rat"},{"x":-1260,"z":2380,"r":155,"n":4,"lv":23,"t":"bat"},{"x":-840,"z":1820,"r":155,"n":4,"lv":23,"t":"rat"},{"x":-840,"z":2940,"r":155,"n":4,"lv":23,"t":"bat"},{"x":-420,"z":2240,"r":155,"n":4,"lv":23,"t":"rat"},{"x":1400,"z":-420,"r":155,"n":4,"lv":23,"t":"bat"},{"x":1960,"z":-140,"r":155,"n":4,"lv":23,"t":"rat"},{"x":1820,"z":-700,"r":155,"n":4,"lv":23,"t":"bat"},{"x":1960,"z":280,"r":155,"n":4,"lv":23,"t":"rat"},{"x":980,"z":0,"r":155,"n":4,"lv":23,"t":"bat"},{"x":2240,"z":-420,"r":155,"n":4,"lv":23,"t":"rat"},{"x":2380,"z":0,"r":155,"n":4,"lv":23,"t":"bat"},{"x":2240,"z":-1120,"r":155,"n":3,"lv":24,"t":"rat"},{"x":1540,"z":-1540,"r":110,"n":1,"lv":24,"t":"bat","elite":true,"name":"深層礦脈菁英","s":1.35,"respawn":75000},{"x":2100,"z":-1540,"r":155,"n":3,"lv":24,"t":"rat"},{"x":1540,"z":-980,"r":155,"n":3,"lv":24,"t":"bat"},{"x":1820,"z":-1820,"r":110,"n":1,"lv":24,"t":"rat","elite":true,"name":"深層礦脈守衛","s":1.35,"respawn":75000},{"x":1260,"z":-1260,"r":155,"n":3,"lv":24,"t":"bat"},{"x":2520,"z":980,"r":155,"n":3,"lv":25,"t":"bat"},{"x":2940,"z":1120,"r":155,"n":3,"lv":25,"t":"rat"},{"x":3500,"z":1960,"r":155,"n":3,"lv":25,"t":"bat"},{"t":"rat","lv":25,"x":2940,"z":1820,"r":135,"n":3},{"t":"bat","lv":25,"x":2380,"z":2100,"r":135,"n":3},{"t":"rat","lv":25,"x":2660,"z":1540,"r":135,"n":3}],"shape":[[4464,300],[4459,478],[4444,654],[4418,830],[4384,1002],[4340,1174],[4286,1341],[4262,1518],[4235,1696],[4181,1866],[4101,2026],[3998,2173],[3870,2303],[3710,2408],[3513,2479],[3289,2517],[3061,2533],[2833,2530],[2617,2517],[2421,2506],[2250,2506],[2108,2526],[1993,2573],[1896,2650],[1815,2751],[1739,2873],[1662,3008],[1581,3151],[1492,3300],[1393,3450],[1285,3603],[1167,3762],[1040,3930],[900,4105],[748,4284],[582,4461],[400,4621],[206,4751],[5,4808],[-193,4808],[-395,4808],[-588,4756],[-756,4613],[-900,4426],[-1024,4212],[-1127,3986],[-1215,3763],[-1295,3556],[-1372,3370],[-1450,3204],[-1530,3056],[-1610,2920],[-1688,2789],[-1760,2658],[-1825,2525],[-1883,2393],[-1939,2262],[-1998,2140],[-2107,2055],[-2290,2014],[-2496,1971],[-2713,1921],[-2926,1851],[-3120,1758],[-3284,1641],[-3409,1500],[-3486,1341],[-3540,1174],[-3584,1002],[-3618,830],[-3644,654],[-3659,478],[-3664,300],[-3659,122],[-3644,-54],[-3618,-230],[-3584,-402],[-3540,-574],[-3486,-741],[-3495,-928],[-3520,-1127],[-3493,-1313],[-3399,-1472],[-3237,-1594],[-3016,-1672],[-2752,-1708],[-2464,-1705],[-2205,-1699],[-2000,-1714],[-1829,-1742],[-1684,-1784],[-1558,-1837],[-1445,-1900],[-1340,-1967],[-1238,-2041],[-1143,-2122],[-1052,-2215],[-967,-2325],[-885,-2457],[-806,-2611],[-724,-2787],[-634,-2977],[-531,-3173],[-412,-3361],[-276,-3532],[-123,-3674],[43,-3779],[218,-3850],[400,-3887],[583,-3900],[767,-3895],[950,-3881],[1134,-3864],[1318,-3844],[1504,-3819],[1687,-3781],[1863,-3718],[2026,-3624],[2169,-3492],[2285,-3322],[2371,-3115],[2427,-2881],[2455,-2635],[2464,-2389],[2462,-2157],[2462,-1952],[2476,-1776],[2509,-1633],[2569,-1520],[2653,-1428],[2804,-1384],[3030,-1375],[3260,-1351],[3487,-1307],[3702,-1241],[3899,-1149],[4069,-1036],[4204,-899],[4286,-741],[4340,-574],[4384,-402],[4418,-230],[4444,-54],[4459,122]],"lakes":[[3456,1216,241]],"kind":"lobes4","bounds":[-3784,-4020,4584,4928],"zones":[{"id":"normal1","n":"礦道外圍","x":-2100,"z":280,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"石英岩場","x":-560,"z":-1400,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"礦鼠巢區","x":-840,"z":2240,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"礦工營地","x":280,"z":700,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"礦車集散地","x":1680,"z":-140,"r":760,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"深層礦脈","x":2100,"z":-1540,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"礦坑狩獵場","x":2660,"z":1820,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":280,"z":700,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":23,"elite":true,"x":-560,"z":-1400,"area":"石英岩場"},{"id":"swarm","n":"礦車集散地怪物入侵","t":"bat","count":6,"lv":24,"elite":false,"x":1680,"z":-280,"area":"礦車集散地"},{"id":"rare","n":"深層礦脈稀有守衛","t":"rat","count":1,"lv":24,"elite":true,"x":2100,"z":-1540,"area":"深層礦脈"}]},{"id":12,"n":"雪掌峰","lv":[25,30],"theme":"snow","mobs":["snow","bunny"],"boss":{"t":"snow","n":"雪掌巨人","s":2.1,"x":1960,"z":-840,"lv":32,"fixed":false},"start":[-2966,300],"portals":[{"k":"town","x":-3283,"z":-398,"n":"霓虹貓街"},{"k":"go","to":11,"x":-3346,"z":998,"n":"鼠鼠礦坑"},{"k":"go","to":13,"x":4210,"z":300,"n":"貓薄荷花園"},{"k":"warp","id":"camp0","to":"return0","n":"霜雪小徑捷徑","x":805,"z":274},{"k":"warp","id":"return0","to":"camp0","n":"返回溫暖營地","x":-1400,"z":2380},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":442,"z":495},{"k":"warp","id":"return1","to":"camp1","n":"返回溫暖營地","x":3220,"z":1120},{"k":"warp","id":"camp2","to":"return2","n":"冰封秘境捷徑","x":433,"z":71},{"k":"warp","id":"return2","to":"camp2","n":"返回溫暖營地","x":2660,"z":2660}],"lm":[[620,-2074,1.1],[681,1541,0.85]],"nests":[{"x":-2100,"z":140,"r":155,"n":2,"lv":26,"t":"snow"},{"x":-1540,"z":560,"r":155,"n":2,"lv":26,"t":"bunny"},{"x":-1960,"z":980,"r":155,"n":2,"lv":26,"t":"snow"},{"x":-2240,"z":700,"r":155,"n":2,"lv":26,"t":"bunny"},{"x":-1540,"z":980,"r":155,"n":2,"lv":26,"t":"snow"},{"x":-1820,"z":1400,"r":155,"n":2,"lv":26,"t":"bunny"},{"x":-1260,"z":1680,"r":155,"n":2,"lv":27,"t":"bunny"},{"x":-980,"z":2100,"r":155,"n":2,"lv":27,"t":"snow"},{"x":-1680,"z":1820,"r":155,"n":2,"lv":27,"t":"bunny"},{"x":-1260,"z":1260,"r":155,"n":2,"lv":27,"t":"snow"},{"x":-840,"z":1260,"r":155,"n":2,"lv":27,"t":"bunny"},{"x":-840,"z":-1120,"r":155,"n":3,"lv":28,"t":"snow"},{"x":-1260,"z":-1680,"r":155,"n":4,"lv":28,"t":"bunny"},{"x":-700,"z":-1960,"r":155,"n":3,"lv":28,"t":"snow"},{"x":-980,"z":-2240,"r":155,"n":4,"lv":28,"t":"bunny"},{"x":-280,"z":-1820,"r":155,"n":3,"lv":28,"t":"snow"},{"x":-560,"z":-1540,"r":155,"n":3,"lv":28,"t":"bunny"},{"x":-280,"z":-1260,"r":155,"n":4,"lv":28,"t":"snow"},{"x":1820,"z":1120,"r":155,"n":4,"lv":28,"t":"bunny"},{"x":1680,"z":280,"r":155,"n":3,"lv":28,"t":"snow"},{"x":2240,"z":980,"r":155,"n":4,"lv":28,"t":"bunny"},{"x":1820,"z":700,"r":155,"n":4,"lv":28,"t":"snow"},{"x":1540,"z":1400,"r":155,"n":3,"lv":28,"t":"bunny"},{"x":2100,"z":1400,"r":155,"n":3,"lv":28,"t":"snow"},{"x":1400,"z":980,"r":155,"n":3,"lv":28,"t":"bunny"},{"x":1960,"z":2380,"r":155,"n":2,"lv":29,"t":"snow"},{"x":1680,"z":2100,"r":110,"n":1,"lv":29,"t":"bunny","elite":true,"name":"冰封秘境菁英","s":1.35,"respawn":75000},{"x":2380,"z":1680,"r":155,"n":2,"lv":29,"t":"snow"},{"x":2660,"z":1960,"r":155,"n":2,"lv":29,"t":"bunny"},{"x":2240,"z":2660,"r":110,"n":1,"lv":29,"t":"snow","elite":true,"name":"冰封秘境守衛","s":1.35,"respawn":75000},{"x":2240,"z":2100,"r":155,"n":2,"lv":29,"t":"bunny"},{"x":1680,"z":-140,"r":155,"n":2,"lv":30,"t":"bunny"},{"x":1260,"z":-1120,"r":155,"n":2,"lv":30,"t":"snow"},{"x":1260,"z":-560,"r":155,"n":2,"lv":30,"t":"bunny"},{"t":"snow","lv":30,"x":2240,"z":-840,"r":135,"n":3},{"t":"bunny","lv":30,"x":1680,"z":-560,"r":135,"n":3},{"t":"snow","lv":30,"x":1960,"z":-1120,"r":135,"n":3}],"shape":[[4464,300],[4459,478],[4444,654],[4418,830],[4384,1002],[4340,1174],[4286,1341],[4233,1509],[4174,1674],[4094,1830],[3988,1973],[3853,2097],[3697,2204],[3528,2293],[3360,2373],[3222,2465],[3113,2576],[3015,2696],[2918,2818],[2813,2933],[2690,3028],[2542,3093],[2372,3117],[2182,3097],[1977,3032],[1768,2928],[1565,2797],[1374,2651],[1201,2501],[1049,2360],[918,2233],[805,2126],[706,2037],[620,1969],[541,1915],[469,1880],[400,1861],[331,1865],[260,1895],[182,1955],[91,2048],[-15,2172],[-141,2319],[-288,2482],[-453,2643],[-631,2790],[-817,2909],[-1000,2989],[-1174,3027],[-1335,3023],[-1478,2984],[-1610,2920],[-1735,2845],[-1861,2766],[-1995,2695],[-2144,2632],[-2311,2575],[-2493,2520],[-2687,2462],[-2874,2385],[-3030,2280],[-3153,2149],[-3246,2001],[-3317,1839],[-3376,1674],[-3430,1508],[-3486,1341],[-3540,1174],[-3584,1002],[-3618,830],[-3644,654],[-3659,478],[-3664,300],[-3659,122],[-3644,-54],[-3618,-230],[-3584,-402],[-3540,-574],[-3486,-741],[-3414,-903],[-3329,-1058],[-3250,-1211],[-3180,-1370],[-3123,-1534],[-3072,-1704],[-3016,-1877],[-2945,-2042],[-2831,-2179],[-2677,-2282],[-2499,-2357],[-2309,-2409],[-2117,-2447],[-1933,-2480],[-1763,-2519],[-1612,-2573],[-1476,-2644],[-1351,-2734],[-1232,-2836],[-1113,-2942],[-986,-3044],[-848,-3130],[-702,-3198],[-550,-3243],[-391,-3269],[-231,-3280],[-71,-3283],[86,-3284],[244,-3288],[400,-3295],[557,-3303],[715,-3306],[874,-3295],[1030,-3270],[1181,-3223],[1326,-3157],[1464,-3077],[1598,-2989],[1727,-2904],[1860,-2831],[2000,-2775],[2154,-2739],[2323,-2718],[2504,-2706],[2696,-2692],[2887,-2664],[3070,-2613],[3233,-2533],[3371,-2422],[3478,-2283],[3560,-2124],[3617,-1953],[3672,-1784],[3739,-1628],[3823,-1482],[3922,-1342],[4026,-1202],[4127,-1056],[4216,-904],[4286,-741],[4340,-574],[4384,-402],[4418,-230],[4444,-54],[4459,122]],"lakes":[[2944,-1055,327],[2418,-2071,301]],"kind":"bayS","bounds":[-3784,-3426,4584,3237],"zones":[{"id":"normal1","n":"雪松坡地","x":-2100,"z":560,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"霜雪小徑","x":-1120,"z":1960,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"雪球谷地","x":-700,"z":-1540,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"溫暖營地","x":560,"z":280,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"冰兔群落","x":1820,"z":700,"r":691,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"冰封秘境","x":2240,"z":2100,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"雪峰狩獵場","x":1960,"z":-840,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":560,"z":280,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":28,"elite":true,"x":-1120,"z":1960,"area":"霜雪小徑"},{"id":"swarm","n":"冰兔群落怪物入侵","t":"bunny","count":6,"lv":29,"elite":false,"x":1820,"z":700,"area":"冰兔群落"},{"id":"rare","n":"冰封秘境稀有守衛","t":"snow","count":1,"lv":29,"elite":true,"x":2240,"z":2100,"area":"冰封秘境"}]},{"id":13,"n":"貓薄荷花園","lv":[30,40],"theme":"garden","mobs":["bloom","butterfly"],"boss":{"t":"bloom","n":"貓薄荷花后","s":2.2,"x":2520,"z":1960,"lv":42,"fixed":false},"start":[-2966,300],"portals":[{"k":"town","x":-3283,"z":-398,"n":"霓虹貓街"},{"k":"go","to":12,"x":-3346,"z":998,"n":"雪掌峰"},{"k":"go","to":14,"x":4210,"z":300,"n":"罐頭工廠"},{"k":"warp","id":"camp0","to":"return0","n":"香草花圃捷徑","x":1077,"z":60},{"k":"warp","id":"return0","to":"camp0","n":"返回薄荷營地","x":-1680,"z":-1680},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":669,"z":175},{"k":"warp","id":"return1","to":"camp1","n":"返回薄荷營地","x":3640,"z":-420},{"k":"warp","id":"camp2","to":"return2","n":"花精秘境捷徑","x":774,"z":-236},{"k":"warp","id":"return2","to":"camp2","n":"返回薄荷營地","x":2800,"z":-1820}],"lm":[[719,-2011,1.1],[1228,2261,0.85]],"nests":[{"x":-1960,"z":560,"r":155,"n":3,"lv":32,"t":"bloom"},{"x":-2240,"z":0,"r":155,"n":3,"lv":32,"t":"butterfly"},{"x":-1680,"z":0,"r":155,"n":3,"lv":32,"t":"bloom"},{"x":-2520,"z":-280,"r":155,"n":3,"lv":32,"t":"butterfly"},{"x":-1400,"z":280,"r":155,"n":3,"lv":32,"t":"bloom"},{"x":-2380,"z":420,"r":155,"n":3,"lv":32,"t":"butterfly"},{"x":-1260,"z":-1820,"r":155,"n":3,"lv":33,"t":"butterfly"},{"x":-840,"z":-1540,"r":155,"n":3,"lv":33,"t":"bloom"},{"x":-1260,"z":-1400,"r":155,"n":3,"lv":33,"t":"butterfly"},{"x":-1680,"z":-1260,"r":155,"n":3,"lv":33,"t":"bloom"},{"x":-560,"z":-1820,"r":155,"n":3,"lv":33,"t":"butterfly"},{"x":-840,"z":1680,"r":155,"n":4,"lv":35,"t":"bloom"},{"x":-420,"z":1820,"r":155,"n":5,"lv":35,"t":"butterfly"},{"x":-700,"z":2100,"r":155,"n":4,"lv":35,"t":"bloom"},{"x":-420,"z":2520,"r":155,"n":4,"lv":35,"t":"butterfly"},{"x":-140,"z":2240,"r":155,"n":5,"lv":35,"t":"bloom"},{"x":-420,"z":1400,"r":155,"n":5,"lv":35,"t":"butterfly"},{"x":-1120,"z":1960,"r":155,"n":4,"lv":35,"t":"bloom"},{"x":1960,"z":140,"r":155,"n":4,"lv":37,"t":"butterfly"},{"x":1960,"z":-420,"r":155,"n":4,"lv":37,"t":"bloom"},{"x":2380,"z":140,"r":155,"n":5,"lv":37,"t":"butterfly"},{"x":2100,"z":560,"r":155,"n":4,"lv":37,"t":"bloom"},{"x":2380,"z":-280,"r":155,"n":4,"lv":37,"t":"butterfly"},{"x":1680,"z":420,"r":155,"n":4,"lv":37,"t":"bloom"},{"x":2520,"z":560,"r":155,"n":4,"lv":37,"t":"butterfly"},{"x":1820,"z":-1540,"r":155,"n":3,"lv":39,"t":"bloom"},{"x":2660,"z":-1540,"r":110,"n":1,"lv":39,"t":"butterfly","elite":true,"name":"花精秘境菁英","s":1.35,"respawn":75000},{"x":2520,"z":-1120,"r":155,"n":3,"lv":39,"t":"bloom"},{"x":2240,"z":-1680,"r":155,"n":3,"lv":39,"t":"butterfly"},{"x":1680,"z":-1120,"r":110,"n":1,"lv":39,"t":"bloom","elite":true,"name":"花精秘境守衛","s":1.35,"respawn":75000},{"x":2520,"z":-1960,"r":155,"n":3,"lv":39,"t":"butterfly"},{"x":1960,"z":2520,"r":155,"n":3,"lv":40,"t":"butterfly"},{"x":2240,"z":1260,"r":155,"n":3,"lv":40,"t":"bloom"},{"x":2380,"z":2800,"r":155,"n":3,"lv":40,"t":"butterfly"},{"t":"bloom","lv":40,"x":2800,"z":1960,"r":135,"n":3},{"t":"butterfly","lv":40,"x":2240,"z":2240,"r":135,"n":3},{"t":"bloom","lv":40,"x":2520,"z":1680,"r":135,"n":3}],"shape":[[4464,300],[4459,478],[4444,654],[4418,830],[4384,1002],[4340,1174],[4286,1341],[4218,1504],[4177,1674],[4168,1861],[4174,2060],[4174,2265],[4146,2463],[4070,2638],[3937,2776],[3729,2854],[3486,2890],[3247,2909],[3028,2928],[2837,2959],[2677,3014],[2545,3095],[2431,3201],[2323,3318],[2208,3433],[2080,3528],[1934,3589],[1770,3607],[1595,3582],[1416,3525],[1245,3452],[1085,3389],[940,3362],[806,3391],[679,3489],[546,3655],[400,3876],[234,4124],[44,4365],[-161,4562],[-372,4678],[-573,4690],[-749,4588],[-885,4377],[-975,4080],[-1020,3729],[-1030,3366],[-1022,3032],[-1021,2760],[-1050,2576],[-1130,2487],[-1278,2486],[-1492,2556],[-1768,2666],[-2089,2789],[-2430,2893],[-2765,2956],[-3066,2959],[-3287,2881],[-3390,2714],[-3427,2510],[-3423,2290],[-3404,2074],[-3391,1871],[-3399,1683],[-3432,1508],[-3486,1341],[-3540,1174],[-3584,1002],[-3618,830],[-3644,654],[-3659,478],[-3664,300],[-3659,122],[-3644,-54],[-3618,-230],[-3584,-402],[-3540,-574],[-3486,-741],[-3406,-900],[-3319,-1054],[-3245,-1210],[-3190,-1374],[-3160,-1553],[-3155,-1752],[-3169,-1973],[-3188,-2212],[-3157,-2430],[-3058,-2601],[-2905,-2729],[-2700,-2800],[-2447,-2808],[-2162,-2752],[-1859,-2644],[-1561,-2502],[-1288,-2349],[-1055,-2220],[-871,-2142],[-738,-2141],[-648,-2231],[-587,-2413],[-537,-2674],[-481,-2988],[-403,-3318],[-292,-3626],[-149,-3872],[22,-4027],[210,-4075],[400,-4015],[582,-3863],[745,-3647],[888,-3401],[1011,-3162],[1123,-2961],[1237,-2822],[1361,-2748],[1505,-2738],[1673,-2771],[1858,-2825],[2052,-2874],[2243,-2893],[2417,-2866],[2564,-2790],[2678,-2669],[2763,-2516],[2828,-2349],[2888,-2188],[2963,-2048],[3067,-1938],[3216,-1860],[3419,-1813],[3654,-1773],[3875,-1705],[4056,-1604],[4186,-1465],[4256,-1298],[4277,-1111],[4270,-920],[4286,-741],[4340,-574],[4384,-402],[4418,-230],[4444,-54],[4459,122]],"lakes":[[-325,3686,262],[-91,-383,274]],"kind":"jagged","bounds":[-3784,-4195,4584,4810],"zones":[{"id":"normal1","n":"薄荷草徑","x":-1960,"z":0,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"香草花圃","x":-1260,"z":-1400,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"蝴蝶花海","x":-840,"z":2240,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"薄荷營地","x":840,"z":0,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"綻放花田","x":2100,"z":-140,"r":659,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"花精秘境","x":2380,"z":-1540,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"花冠狩獵場","x":2520,"z":1960,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":840,"z":0,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":36,"elite":true,"x":-1260,"z":-1400,"area":"香草花圃"},{"id":"swarm","n":"綻放花田怪物入侵","t":"butterfly","count":6,"lv":38,"elite":false,"x":2100,"z":-140,"area":"綻放花田"},{"id":"rare","n":"花精秘境稀有守衛","t":"bloom","count":1,"lv":39,"elite":true,"x":2380,"z":-1540,"area":"花精秘境"}]},{"id":14,"n":"罐頭工廠","lv":[40,50],"theme":"factory","mobs":["robot","gear"],"boss":{"t":"robot","n":"罐頭機甲王","s":2.1,"x":2660,"z":1960,"lv":52,"fixed":false},"start":[-3045,300],"portals":[{"k":"town","x":-3370,"z":-415,"n":"霓虹貓街"},{"k":"go","to":13,"x":-3435,"z":1015,"n":"貓薄荷花園"},{"k":"go","to":15,"x":4300,"z":300,"n":"金字塔沙漠"},{"k":"warp","id":"camp0","to":"return0","n":"輸送帶走廊捷徑","x":664,"z":122},{"k":"warp","id":"return0","to":"camp0","n":"返回維修營地","x":-980,"z":-2100},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":314,"z":361},{"k":"warp","id":"return1","to":"camp1","n":"返回維修營地","x":3220,"z":-280},{"k":"warp","id":"camp2","to":"return2","n":"核心倉庫捷徑","x":282,"z":-63},{"k":"warp","id":"return2","to":"camp2","n":"返回維修營地","x":2660,"z":-1820}],"lm":[[742,-2232,1.1],[949,2354,0.85]],"nests":[{"x":-2100,"z":140,"r":155,"n":3,"lv":42,"t":"robot"},{"x":-1540,"z":420,"r":155,"n":3,"lv":42,"t":"gear"},{"x":-1120,"z":420,"r":155,"n":3,"lv":42,"t":"robot"},{"x":-1680,"z":-280,"r":155,"n":3,"lv":42,"t":"gear"},{"x":-2100,"z":-280,"r":155,"n":3,"lv":42,"t":"robot"},{"x":-2520,"z":140,"r":155,"n":3,"lv":42,"t":"gear"},{"x":-280,"z":-1400,"r":155,"n":3,"lv":43,"t":"gear"},{"x":-1120,"z":-1120,"r":155,"n":3,"lv":43,"t":"robot"},{"x":-140,"z":-980,"r":155,"n":3,"lv":43,"t":"gear"},{"x":-840,"z":-840,"r":155,"n":3,"lv":43,"t":"robot"},{"x":-1120,"z":-1680,"r":155,"n":3,"lv":43,"t":"gear"},{"x":-980,"z":2520,"r":155,"n":4,"lv":45,"t":"robot"},{"x":-560,"z":2520,"r":155,"n":4,"lv":45,"t":"gear"},{"x":-140,"z":2660,"r":155,"n":4,"lv":45,"t":"robot"},{"x":-280,"z":2240,"r":155,"n":4,"lv":45,"t":"gear"},{"x":140,"z":2100,"r":155,"n":4,"lv":45,"t":"robot"},{"x":-140,"z":1820,"r":155,"n":4,"lv":45,"t":"gear"},{"x":-840,"z":2100,"r":155,"n":4,"lv":45,"t":"robot"},{"x":1260,"z":-420,"r":155,"n":4,"lv":47,"t":"gear"},{"x":1820,"z":140,"r":155,"n":4,"lv":47,"t":"robot"},{"x":2100,"z":-140,"r":155,"n":4,"lv":47,"t":"gear"},{"x":2380,"z":140,"r":155,"n":4,"lv":47,"t":"robot"},{"x":1680,"z":-420,"r":155,"n":4,"lv":47,"t":"gear"},{"x":1400,"z":420,"r":155,"n":4,"lv":47,"t":"robot"},{"x":2100,"z":-560,"r":155,"n":4,"lv":47,"t":"gear"},{"x":2380,"z":-1540,"r":155,"n":3,"lv":49,"t":"robot"},{"x":1820,"z":-1680,"r":110,"n":1,"lv":49,"t":"gear","elite":true,"name":"核心倉庫菁英","s":1.35,"respawn":75000},{"x":2240,"z":-1120,"r":155,"n":3,"lv":49,"t":"robot"},{"x":1540,"z":-980,"r":155,"n":3,"lv":49,"t":"gear"},{"x":2380,"z":-1960,"r":110,"n":1,"lv":49,"t":"robot","elite":true,"name":"核心倉庫守衛","s":1.35,"respawn":75000},{"x":1960,"z":-2100,"r":155,"n":3,"lv":49,"t":"gear"},{"x":1820,"z":1960,"r":155,"n":3,"lv":50,"t":"gear"},{"x":1960,"z":1540,"r":155,"n":3,"lv":50,"t":"robot"},{"x":2100,"z":2520,"r":155,"n":3,"lv":50,"t":"gear"},{"t":"robot","lv":50,"x":2940,"z":1960,"r":135,"n":3},{"t":"gear","lv":50,"x":2380,"z":2240,"r":135,"n":3},{"t":"robot","lv":50,"x":2660,"z":1680,"r":135,"n":3}],"shape":[[4560,300],[4555,482],[4539,663],[4513,842],[4478,1019],[4433,1194],[4378,1366],[4352,1547],[4361,1742],[4382,1950],[4414,2172],[4455,2410],[4494,2663],[4522,2926],[4528,3190],[4435,3397],[4264,3542],[4070,3663],[3861,3761],[3646,3842],[3429,3910],[3214,3967],[3001,4015],[2787,4048],[2571,4060],[2349,4044],[2122,3993],[1892,3904],[1666,3779],[1448,3623],[1244,3447],[1058,3269],[894,3104],[751,2965],[625,2865],[509,2806],[400,2788],[291,2804],[178,2842],[59,2888],[-64,2935],[-193,2974],[-324,3000],[-457,3017],[-593,3030],[-736,3044],[-890,3065],[-1057,3099],[-1242,3143],[-1445,3195],[-1663,3247],[-1896,3291],[-2135,3320],[-2374,3328],[-2610,3310],[-2837,3267],[-3058,3202],[-3276,3121],[-3458,3001],[-3579,2835],[-3676,2653],[-3740,2455],[-3768,2244],[-3754,2021],[-3699,1792],[-3612,1565],[-3578,1366],[-3633,1194],[-3678,1019],[-3713,842],[-3739,663],[-3755,482],[-3760,300],[-3755,118],[-3739,-63],[-3713,-242],[-3678,-419],[-3633,-594],[-3578,-766],[-3475,-922],[-3321,-1055],[-3139,-1165],[-2928,-1252],[-2697,-1312],[-2451,-1346],[-2204,-1359],[-1969,-1359],[-1819,-1403],[-1741,-1497],[-1676,-1603],[-1618,-1718],[-1559,-1837],[-1494,-1958],[-1424,-2076],[-1346,-2192],[-1264,-2312],[-1181,-2439],[-1100,-2582],[-1021,-2747],[-942,-2941],[-858,-3158],[-765,-3396],[-656,-3640],[-526,-3877],[-375,-4091],[-201,-4267],[0,-4276],[200,-4276],[400,-4276],[600,-4276],[800,-4276],[1002,-4276],[1203,-4259],[1392,-4173],[1575,-4088],[1756,-4000],[1931,-3907],[2099,-3800],[2254,-3675],[2392,-3526],[2510,-3354],[2607,-3164],[2683,-2960],[2743,-2752],[2789,-2548],[2831,-2353],[2870,-2170],[2909,-1998],[2947,-1837],[2979,-1680],[3038,-1547],[3147,-1450],[3269,-1356],[3410,-1266],[3575,-1181],[3766,-1095],[3983,-1004],[4216,-902],[4378,-766],[4433,-594],[4478,-419],[4513,-242],[4539,-63],[4555,118]],"lakes":[[3078,3154,384]],"kind":"lobes3","bounds":[-3888,-4396,4680,4180],"zones":[{"id":"normal1","n":"罐頭卸貨區","x":-1820,"z":280,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"輸送帶走廊","x":-840,"z":-1400,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"鐵罐堆場","x":-420,"z":2240,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"維修營地","x":420,"z":140,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"機械產線","x":1680,"z":-140,"r":671,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"核心倉庫","x":2100,"z":-1540,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"工廠深層區","x":2660,"z":1960,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":420,"z":140,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":46,"elite":true,"x":-840,"z":-1400,"area":"輸送帶走廊"},{"id":"swarm","n":"機械產線怪物入侵","t":"gear","count":6,"lv":48,"elite":false,"x":1680,"z":-140,"area":"機械產線"},{"id":"rare","n":"核心倉庫稀有守衛","t":"robot","count":1,"lv":49,"elite":true,"x":2100,"z":-1540,"area":"核心倉庫"}]},{"id":15,"n":"金字塔沙漠","lv":[50,60],"theme":"desert","mobs":["scarab","mummy"],"boss":{"t":"mummy","n":"法老貓神","s":2.1,"x":2800,"z":-1260,"lv":62,"fixed":false},"start":[-3045,300],"portals":[{"k":"town","x":-3370,"z":-415,"n":"霓虹貓街"},{"k":"go","to":14,"x":-3435,"z":1015,"n":"罐頭工廠"},{"k":"go","to":16,"x":4300,"z":300,"n":"熔岩火山"},{"k":"warp","id":"camp0","to":"return0","n":"南西側遠端捷徑","x":236,"z":496},{"k":"warp","id":"return0","to":"camp0","n":"返回商旅營地","x":-1540,"z":2660},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":-62,"z":797},{"k":"warp","id":"return1","to":"camp1","n":"返回商旅營地","x":2800,"z":0},{"k":"warp","id":"camp2","to":"return2","n":"古墓秘境捷徑","x":-174,"z":387},{"k":"warp","id":"return2","to":"camp2","n":"返回商旅營地","x":2660,"z":2100}],"lm":[[446,-1231,1.1],[920,1928,0.85]],"nests":[{"x":-2380,"z":980,"r":155,"n":2,"lv":52,"t":"scarab"},{"x":-2520,"z":420,"r":155,"n":2,"lv":52,"t":"mummy"},{"x":-1680,"z":700,"r":155,"n":2,"lv":52,"t":"scarab"},{"x":-1960,"z":980,"r":155,"n":2,"lv":52,"t":"mummy"},{"x":-2380,"z":1400,"r":155,"n":3,"lv":52,"t":"scarab"},{"x":-2800,"z":700,"r":155,"n":2,"lv":52,"t":"mummy"},{"x":-980,"z":1540,"r":155,"n":2,"lv":53,"t":"mummy"},{"x":-1260,"z":1820,"r":155,"n":2,"lv":53,"t":"scarab"},{"x":-840,"z":1960,"r":155,"n":2,"lv":53,"t":"mummy"},{"x":-700,"z":1260,"r":155,"n":2,"lv":53,"t":"scarab"},{"x":-280,"z":1400,"r":155,"n":2,"lv":53,"t":"mummy"},{"x":-980,"z":-1540,"r":155,"n":4,"lv":55,"t":"scarab"},{"x":-280,"z":-1260,"r":155,"n":4,"lv":55,"t":"mummy"},{"x":-700,"z":-1820,"r":155,"n":4,"lv":55,"t":"scarab"},{"x":-280,"z":-1960,"r":155,"n":4,"lv":55,"t":"mummy"},{"x":-700,"z":-1260,"r":155,"n":4,"lv":55,"t":"scarab"},{"x":0,"z":-1680,"r":155,"n":4,"lv":55,"t":"mummy"},{"x":-560,"z":-2240,"r":155,"n":4,"lv":55,"t":"scarab"},{"x":1960,"z":420,"r":155,"n":4,"lv":57,"t":"mummy"},{"x":2100,"z":-280,"r":155,"n":4,"lv":57,"t":"scarab"},{"x":1540,"z":-140,"r":155,"n":4,"lv":57,"t":"mummy"},{"x":1120,"z":0,"r":155,"n":4,"lv":57,"t":"scarab"},{"x":1260,"z":-420,"r":155,"n":4,"lv":57,"t":"mummy"},{"x":2380,"z":140,"r":155,"n":4,"lv":57,"t":"scarab"},{"x":2380,"z":560,"r":155,"n":4,"lv":57,"t":"mummy"},{"x":2380,"z":2380,"r":155,"n":3,"lv":59,"t":"scarab"},{"x":1960,"z":2380,"r":110,"n":1,"lv":59,"t":"mummy","elite":true,"name":"古墓秘境菁英","s":1.35,"respawn":75000},{"x":1680,"z":2100,"r":155,"n":2,"lv":59,"t":"scarab"},{"x":1400,"z":2380,"r":155,"n":3,"lv":59,"t":"mummy"},{"x":2520,"z":1820,"r":110,"n":1,"lv":59,"t":"scarab","elite":true,"name":"古墓秘境守衛","s":1.35,"respawn":75000},{"x":2100,"z":2800,"r":155,"n":2,"lv":59,"t":"mummy"},{"x":2100,"z":-980,"r":155,"n":2,"lv":60,"t":"mummy"},{"x":3500,"z":-980,"r":155,"n":2,"lv":60,"t":"scarab"},{"x":1960,"z":-1400,"r":155,"n":3,"lv":60,"t":"mummy"},{"t":"scarab","lv":60,"x":3080,"z":-1260,"r":135,"n":3},{"t":"mummy","lv":60,"x":2520,"z":-980,"r":135,"n":3},{"t":"scarab","lv":60,"x":2800,"z":-1540,"r":135,"n":3}],"shape":[[4560,300],[4555,482],[4539,663],[4513,842],[4478,1019],[4433,1194],[4378,1366],[4387,1557],[4430,1766],[4448,1977],[4434,2181],[4382,2374],[4292,2548],[4166,2700],[4011,2828],[3816,2921],[3607,2991],[3404,3053],[3205,3105],[3008,3146],[2804,3165],[2594,3160],[2380,3128],[2163,3066],[1951,2986],[1749,2892],[1565,2799],[1402,2719],[1261,2663],[1137,2639],[1028,2645],[928,2682],[829,2735],[729,2795],[622,2848],[513,2884],[400,2897],[287,2888],[176,2858],[68,2819],[-37,2780],[-143,2752],[-254,2741],[-374,2752],[-504,2782],[-646,2825],[-801,2875],[-966,2923],[-1138,2964],[-1315,2991],[-1495,3007],[-1681,3013],[-1875,3012],[-2082,3008],[-2303,3003],[-2543,2996],[-2799,2984],[-3067,2960],[-3310,2897],[-3483,2774],[-3604,2611],[-3670,2419],[-3691,2208],[-3677,1989],[-3639,1770],[-3587,1557],[-3578,1366],[-3633,1194],[-3678,1019],[-3713,842],[-3739,663],[-3755,482],[-3760,300],[-3755,118],[-3739,-63],[-3713,-242],[-3678,-419],[-3633,-594],[-3578,-766],[-3599,-961],[-3646,-1173],[-3653,-1380],[-3625,-1577],[-3565,-1764],[-3474,-1936],[-3353,-2091],[-3198,-2219],[-2990,-2301],[-2752,-2346],[-2512,-2368],[-2273,-2373],[-2043,-2366],[-1830,-2357],[-1636,-2352],[-1462,-2358],[-1306,-2378],[-1164,-2408],[-1027,-2440],[-891,-2469],[-752,-2479],[-608,-2466],[-459,-2425],[-311,-2355],[-168,-2264],[-34,-2161],[89,-2062],[201,-1980],[302,-1926],[400,-1907],[498,-1923],[599,-1970],[708,-2037],[826,-2115],[952,-2192],[1085,-2260],[1223,-2312],[1365,-2348],[1508,-2374],[1656,-2392],[1810,-2409],[1976,-2430],[2154,-2453],[2346,-2478],[2549,-2500],[2758,-2511],[2969,-2504],[3176,-2476],[3373,-2425],[3560,-2352],[3738,-2262],[3900,-2150],[4036,-2017],[4162,-1872],[4277,-1718],[4368,-1550],[4426,-1368],[4438,-1170],[4399,-961],[4378,-766],[4433,-594],[4478,-419],[4513,-242],[4539,-63],[4555,118]],"lakes":[[1777,910,308]],"kind":"peanut","bounds":[-3880,-2631,4680,3285],"zones":[{"id":"normal1","n":"金沙外圍","x":-2100,"z":700,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"綠洲沙路","x":-700,"z":1960,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"甲蟲沙丘","x":-420,"z":-1540,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"商旅營地","x":0,"z":560,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"石柱廣場","x":1820,"z":280,"r":780,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"古墓秘境","x":2240,"z":2100,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"法老狩獵場","x":2800,"z":-1260,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":0,"z":560,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":56,"elite":true,"x":-840,"z":1960,"area":"綠洲沙路"},{"id":"swarm","n":"石柱廣場怪物入侵","t":"mummy","count":6,"lv":58,"elite":false,"x":1820,"z":140,"area":"石柱廣場"},{"id":"rare","n":"古墓秘境稀有守衛","t":"scarab","count":1,"lv":59,"elite":true,"x":2240,"z":2100,"area":"古墓秘境"}]},{"id":16,"n":"熔岩火山","lv":[60,70],"theme":"volcano","mobs":["magma","imp"],"boss":{"t":"magma","n":"熔岩巨獸","s":2.4,"x":3220,"z":-840,"lv":72,"fixed":false},"start":[-3045,300],"portals":[{"k":"town","x":-3370,"z":-415,"n":"霓虹貓街"},{"k":"go","to":15,"x":-3435,"z":1015,"n":"金字塔沙漠"},{"k":"go","to":17,"x":4300,"z":300,"n":"天空雲城"},{"k":"warp","id":"camp0","to":"return0","n":"熔岩邊道捷徑","x":385,"z":-5},{"k":"warp","id":"return0","to":"camp0","n":"返回耐火營地","x":-1400,"z":2520},{"k":"warp","id":"camp1","to":"return1","n":"火山裂地捷徑","x":22,"z":215},{"k":"warp","id":"return1","to":"camp1","n":"返回耐火營地","x":2800,"z":980},{"k":"warp","id":"camp2","to":"return2","n":"深層熔窟捷徑","x":13,"z":-209},{"k":"warp","id":"return2","to":"camp2","n":"返回耐火營地","x":2240,"z":2660}],"lm":[[529,-909,1.1],[1153,2416,0.85]],"nests":[{"x":-2100,"z":560,"r":155,"n":2,"lv":62,"t":"magma"},{"x":-1680,"z":0,"r":155,"n":2,"lv":62,"t":"imp"},{"x":-1400,"z":280,"r":155,"n":2,"lv":62,"t":"magma"},{"x":-1820,"z":840,"r":155,"n":2,"lv":62,"t":"imp"},{"x":-2380,"z":280,"r":155,"n":2,"lv":62,"t":"magma"},{"x":-1400,"z":840,"r":155,"n":2,"lv":62,"t":"imp"},{"x":-840,"z":1260,"r":155,"n":2,"lv":63,"t":"imp"},{"x":-560,"z":1960,"r":155,"n":2,"lv":63,"t":"magma"},{"x":-700,"z":2380,"r":155,"n":2,"lv":63,"t":"imp"},{"x":-1120,"z":1960,"r":155,"n":2,"lv":63,"t":"magma"},{"x":-1120,"z":2380,"r":155,"n":2,"lv":63,"t":"imp"},{"x":-560,"z":-1400,"r":155,"n":3,"lv":65,"t":"magma"},{"x":-840,"z":-1120,"r":155,"n":3,"lv":65,"t":"imp"},{"x":-140,"z":-1400,"r":155,"n":3,"lv":65,"t":"magma"},{"x":-1540,"z":-1400,"r":155,"n":4,"lv":65,"t":"imp"},{"x":-1260,"z":-1120,"r":155,"n":3,"lv":65,"t":"magma"},{"x":-840,"z":-1820,"r":155,"n":3,"lv":65,"t":"imp"},{"x":-1260,"z":-1960,"r":155,"n":3,"lv":65,"t":"magma"},{"x":1960,"z":980,"r":155,"n":4,"lv":67,"t":"imp"},{"x":2520,"z":560,"r":155,"n":4,"lv":67,"t":"magma"},{"x":1680,"z":140,"r":155,"n":3,"lv":67,"t":"imp"},{"x":1540,"z":980,"r":155,"n":3,"lv":67,"t":"magma"},{"x":2100,"z":280,"r":155,"n":3,"lv":67,"t":"imp"},{"x":1960,"z":-140,"r":155,"n":3,"lv":67,"t":"magma"},{"x":2240,"z":1260,"r":155,"n":3,"lv":67,"t":"imp"},{"x":2100,"z":1680,"r":155,"n":2,"lv":69,"t":"magma"},{"x":2380,"z":2380,"r":110,"n":1,"lv":69,"t":"imp","elite":true,"name":"深層熔窟菁英","s":1.35,"respawn":75000},{"x":1960,"z":2520,"r":155,"n":2,"lv":69,"t":"magma"},{"x":1680,"z":2800,"r":155,"n":2,"lv":69,"t":"imp"},{"x":1680,"z":1540,"r":110,"n":1,"lv":69,"t":"magma","elite":true,"name":"深層熔窟守衛","s":1.35,"respawn":75000},{"x":1400,"z":1820,"r":155,"n":2,"lv":69,"t":"imp"},{"x":3500,"z":-1540,"r":155,"n":2,"lv":70,"t":"imp"},{"x":3080,"z":-1680,"r":155,"n":2,"lv":70,"t":"magma"},{"x":3500,"z":-140,"r":155,"n":2,"lv":70,"t":"imp"},{"t":"magma","lv":70,"x":3500,"z":-840,"r":135,"n":3},{"t":"imp","lv":70,"x":2940,"z":-560,"r":135,"n":3},{"t":"magma","lv":70,"x":3220,"z":-1120,"r":135,"n":3}],"shape":[[4560,300],[4555,482],[4539,663],[4513,842],[4478,1019],[4433,1194],[4378,1366],[4325,1538],[4278,1712],[4222,1883],[4147,2047],[4043,2197],[3906,2324],[3742,2429],[3559,2511],[3382,2588],[3231,2676],[3104,2778],[2996,2896],[2902,3031],[2813,3176],[2719,3322],[2613,3460],[2489,3580],[2349,3675],[2193,3742],[2025,3787],[1855,3810],[1683,3824],[1514,3835],[1350,3848],[1190,3866],[1033,3889],[876,3911],[717,3928],[559,3934],[400,3922],[243,3896],[89,3857],[-63,3813],[-212,3771],[-363,3740],[-518,3724],[-680,3724],[-852,3738],[-1031,3757],[-1217,3770],[-1403,3764],[-1581,3732],[-1744,3666],[-1887,3566],[-2006,3437],[-2106,3287],[-2191,3128],[-2270,2970],[-2353,2823],[-2450,2691],[-2564,2575],[-2707,2475],[-2868,2383],[-3027,2279],[-3167,2158],[-3287,2019],[-3382,1866],[-3457,1704],[-3520,1536],[-3578,1366],[-3633,1194],[-3678,1019],[-3713,842],[-3739,663],[-3755,482],[-3760,300],[-3755,118],[-3739,-63],[-3713,-242],[-3678,-419],[-3633,-594],[-3578,-766],[-3503,-930],[-3402,-1084],[-3296,-1230],[-3191,-1374],[-3098,-1521],[-3022,-1675],[-2957,-1838],[-2894,-2008],[-2814,-2166],[-2695,-2297],[-2542,-2395],[-2355,-2455],[-2144,-2476],[-1918,-2462],[-1689,-2422],[-1466,-2364],[-1254,-2296],[-1059,-2226],[-879,-2157],[-714,-2089],[-561,-2018],[-415,-1941],[-280,-1854],[-151,-1758],[-34,-1656],[72,-1554],[167,-1464],[252,-1394],[327,-1356],[400,-1356],[474,-1394],[555,-1465],[646,-1562],[748,-1672],[862,-1783],[985,-1883],[1114,-1965],[1246,-2027],[1383,-2071],[1522,-2105],[1668,-2136],[1826,-2170],[1999,-2210],[2191,-2258],[2401,-2308],[2624,-2351],[2854,-2379],[3081,-2381],[3291,-2349],[3477,-2282],[3632,-2179],[3748,-2044],[3831,-1885],[3902,-1722],[3974,-1560],[4050,-1403],[4136,-1247],[4223,-1091],[4308,-932],[4378,-766],[4433,-594],[4478,-419],[4513,-242],[4539,-63],[4555,118]],"lakes":[[2466,-1650,400],[212,1778,208],[2771,1943,327]],"kind":"bayN","bounds":[-3880,-2596,4680,4054],"zones":[{"id":"normal1","n":"赤岩坡","x":-1820,"z":420,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"熔岩邊道","x":-980,"z":1960,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"炎獸群落","x":-980,"z":-1540,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"耐火營地","x":140,"z":0,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"火山裂地","x":2100,"z":700,"r":780,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"深層熔窟","x":2100,"z":2240,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"熔岩狩獵場","x":3220,"z":-840,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":140,"z":0,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":66,"elite":true,"x":-1120,"z":1960,"area":"熔岩邊道"},{"id":"swarm","n":"火山裂地怪物入侵","t":"imp","count":6,"lv":68,"elite":false,"x":2100,"z":700,"area":"火山裂地"},{"id":"rare","n":"深層熔窟稀有守衛","t":"magma","count":1,"lv":69,"elite":true,"x":2100,"z":2240,"area":"深層熔窟"}]},{"id":17,"n":"天空雲城","lv":[70,80],"theme":"cloud","mobs":["puff","owl"],"boss":{"t":"owl","n":"雷霆貓頭鷹","s":2.1,"x":2800,"z":2100,"lv":82,"fixed":false},"start":[-3045,300],"portals":[{"k":"town","x":-3370,"z":-415,"n":"霓虹貓街"},{"k":"go","to":16,"x":-3435,"z":1015,"n":"熔岩火山"},{"k":"go","to":18,"x":4300,"z":300,"n":"深海珊瑚宮"},{"k":"warp","id":"camp0","to":"return0","n":"浮島雲徑捷徑","x":515,"z":631},{"k":"warp","id":"return0","to":"camp0","n":"返回雲端營地","x":-1680,"z":-1540},{"k":"warp","id":"camp1","to":"return1","n":"北東側遠端捷徑","x":101,"z":728},{"k":"warp","id":"return1","to":"camp1","n":"返回雲端營地","x":2800,"z":-700},{"k":"warp","id":"camp2","to":"return2","n":"高空秘境捷徑","x":224,"z":321},{"k":"warp","id":"return2","to":"camp2","n":"返回雲端營地","x":1540,"z":-1820}],"lm":[[720,-1952,1.1],[916,2247,0.85]],"nests":[{"x":-1400,"z":700,"r":155,"n":2,"lv":72,"t":"puff"},{"x":-1400,"z":280,"r":155,"n":2,"lv":72,"t":"owl"},{"x":-1960,"z":980,"r":155,"n":3,"lv":72,"t":"puff"},{"x":-2240,"z":700,"r":155,"n":2,"lv":72,"t":"owl"},{"x":-2100,"z":280,"r":155,"n":3,"lv":72,"t":"puff"},{"x":-1120,"z":980,"r":155,"n":2,"lv":72,"t":"owl"},{"x":-1120,"z":-1960,"r":155,"n":2,"lv":73,"t":"owl"},{"x":-1540,"z":-1820,"r":155,"n":3,"lv":73,"t":"puff"},{"x":-840,"z":-1680,"r":155,"n":2,"lv":73,"t":"owl"},{"x":-1400,"z":-1120,"r":155,"n":3,"lv":73,"t":"puff"},{"x":-560,"z":-1400,"r":155,"n":2,"lv":73,"t":"owl"},{"x":-700,"z":2800,"r":155,"n":4,"lv":75,"t":"puff"},{"x":-1120,"z":2240,"r":155,"n":4,"lv":75,"t":"owl"},{"x":-280,"z":2240,"r":155,"n":4,"lv":75,"t":"puff"},{"x":-1120,"z":1820,"r":155,"n":4,"lv":75,"t":"owl"},{"x":-1120,"z":2800,"r":155,"n":4,"lv":75,"t":"puff"},{"x":-700,"z":2380,"r":155,"n":4,"lv":75,"t":"owl"},{"x":-1120,"z":1400,"r":155,"n":4,"lv":75,"t":"puff"},{"x":1960,"z":140,"r":155,"n":4,"lv":77,"t":"owl"},{"x":1540,"z":-560,"r":155,"n":4,"lv":77,"t":"puff"},{"x":1820,"z":-840,"r":155,"n":4,"lv":77,"t":"owl"},{"x":1680,"z":420,"r":155,"n":4,"lv":77,"t":"puff"},{"x":2100,"z":-420,"r":155,"n":4,"lv":77,"t":"owl"},{"x":1120,"z":280,"r":155,"n":4,"lv":77,"t":"puff"},{"x":2100,"z":560,"r":155,"n":4,"lv":77,"t":"owl"},{"x":2100,"z":-1680,"r":155,"n":2,"lv":79,"t":"puff"},{"x":2380,"z":-1120,"r":110,"n":1,"lv":79,"t":"owl","elite":true,"name":"高空秘境菁英","s":1.35,"respawn":75000},{"x":2520,"z":-1680,"r":155,"n":3,"lv":79,"t":"puff"},{"x":2800,"z":-1120,"r":155,"n":3,"lv":79,"t":"owl"},{"x":2940,"z":-1540,"r":110,"n":1,"lv":79,"t":"puff","elite":true,"name":"高空秘境守衛","s":1.35,"respawn":75000},{"x":1820,"z":-1960,"r":155,"n":3,"lv":79,"t":"owl"},{"x":2240,"z":1540,"r":155,"n":2,"lv":80,"t":"owl"},{"x":3080,"z":2800,"r":155,"n":2,"lv":80,"t":"puff"},{"x":3500,"z":2660,"r":155,"n":2,"lv":80,"t":"owl"},{"t":"puff","lv":80,"x":3080,"z":2100,"r":135,"n":3},{"t":"owl","lv":80,"x":2520,"z":2380,"r":135,"n":3},{"t":"puff","lv":80,"x":2800,"z":1820,"r":135,"n":3}],"shape":[[4560,300],[4555,482],[4539,663],[4513,842],[4478,1019],[4433,1194],[4378,1366],[4245,1513],[4070,1636],[3926,1760],[3828,1899],[3784,2062],[3790,2258],[3832,2487],[3889,2743],[3910,2994],[3866,3208],[3772,3390],[3638,3538],[3473,3654],[3287,3741],[3091,3807],[2890,3856],[2687,3889],[2484,3909],[2280,3910],[2074,3891],[1869,3846],[1666,3779],[1469,3688],[1280,3584],[1105,3476],[942,3377],[795,3302],[659,3258],[529,3251],[400,3282],[267,3347],[126,3434],[-26,3534],[-188,3634],[-359,3727],[-539,3804],[-724,3865],[-914,3911],[-1111,3946],[-1313,3974],[-1523,3995],[-1740,4006],[-1960,4004],[-2177,3979],[-2379,3922],[-2559,3826],[-2702,3685],[-2801,3501],[-2847,3276],[-2846,3024],[-2802,2757],[-2734,2494],[-2699,2275],[-2717,2099],[-2792,1961],[-2919,1848],[-3084,1743],[-3269,1635],[-3452,1514],[-3578,1366],[-3633,1194],[-3678,1019],[-3713,842],[-3739,663],[-3755,482],[-3760,300],[-3755,118],[-3739,-63],[-3713,-242],[-3678,-419],[-3633,-594],[-3578,-766],[-3582,-956],[-3612,-1160],[-3595,-1355],[-3514,-1525],[-3366,-1660],[-3154,-1751],[-2894,-1798],[-2607,-1806],[-2346,-1806],[-2139,-1831],[-1974,-1875],[-1840,-1940],[-1732,-2026],[-1636,-2127],[-1547,-2238],[-1456,-2352],[-1364,-2469],[-1268,-2590],[-1169,-2715],[-1069,-2850],[-966,-2998],[-858,-3158],[-744,-3330],[-619,-3504],[-480,-3670],[-325,-3817],[-156,-3932],[23,-4002],[212,-4024],[400,-3998],[585,-3928],[761,-3824],[926,-3698],[1081,-3560],[1224,-3421],[1361,-3284],[1488,-3153],[1610,-3025],[1725,-2898],[1830,-2767],[1925,-2630],[2012,-2491],[2091,-2355],[2171,-2228],[2258,-2122],[2366,-2043],[2502,-1994],[2679,-1979],[2899,-1989],[3159,-2015],[3454,-2043],[3762,-2053],[4027,-2010],[4227,-1910],[4358,-1760],[4424,-1576],[4435,-1372],[4413,-1161],[4375,-953],[4378,-766],[4433,-594],[4478,-419],[4513,-242],[4539,-63],[4555,118]],"lakes":[[-464,1617,381],[3208,1129,340]],"kind":"star","bounds":[-3880,-4144,4680,4126],"zones":[{"id":"normal1","n":"白雲草坡","x":-1820,"z":700,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"浮島雲徑","x":-1260,"z":-1400,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"雲羽巢群","x":-700,"z":2240,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"雲端營地","x":280,"z":560,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"風暴雲台","x":1680,"z":-140,"r":780,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"高空秘境","x":2240,"z":-1540,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"天風狩獵場","x":2800,"z":2100,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":280,"z":560,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":76,"elite":true,"x":-1260,"z":-1400,"area":"浮島雲徑"},{"id":"swarm","n":"風暴雲台怪物入侵","t":"owl","count":6,"lv":78,"elite":false,"x":1680,"z":-280,"area":"風暴雲台"},{"id":"rare","n":"高空秘境稀有守衛","t":"puff","count":1,"lv":79,"elite":true,"x":2240,"z":-1540,"area":"高空秘境"}]},{"id":18,"n":"深海珊瑚宮","lv":[80,90],"theme":"reef","mobs":["jelly","octo"],"boss":{"t":"octo","n":"章魚女王","s":2.4,"x":2940,"z":-1260,"lv":92,"fixed":false},"start":[-3045,300],"portals":[{"k":"town","x":-3370,"z":-415,"n":"霓虹貓街"},{"k":"go","to":17,"x":-3435,"z":1015,"n":"天空雲城"},{"k":"go","to":19,"x":4300,"z":300,"n":"鬼火墓園"},{"k":"warp","id":"camp0","to":"return0","n":"貝海小路捷徑","x":939,"z":86},{"k":"warp","id":"return0","to":"camp0","n":"返回珊瑚營地","x":-1540,"z":1960},{"k":"warp","id":"camp1","to":"return1","n":"南東側遠端捷徑","x":627,"z":374},{"k":"warp","id":"return1","to":"camp1","n":"返回珊瑚營地","x":3360,"z":1400},{"k":"warp","id":"camp2","to":"return2","n":"深海秘境捷徑","x":534,"z":-40},{"k":"warp","id":"return2","to":"camp2","n":"返回珊瑚營地","x":2520,"z":2800}],"lm":[[661,-1972,1.1],[1262,2251,0.85]],"nests":[{"x":-1820,"z":700,"r":155,"n":2,"lv":82,"t":"jelly"},{"x":-1400,"z":560,"r":155,"n":2,"lv":82,"t":"octo"},{"x":-1400,"z":980,"r":155,"n":2,"lv":82,"t":"jelly"},{"x":-2100,"z":420,"r":155,"n":2,"lv":82,"t":"octo"},{"x":-1960,"z":0,"r":155,"n":2,"lv":82,"t":"jelly"},{"x":-2380,"z":140,"r":155,"n":2,"lv":82,"t":"octo"},{"x":-1260,"z":1540,"r":155,"n":2,"lv":83,"t":"octo"},{"x":-700,"z":2380,"r":155,"n":2,"lv":83,"t":"jelly"},{"x":-1400,"z":2240,"r":155,"n":2,"lv":83,"t":"octo"},{"x":-560,"z":1400,"r":155,"n":2,"lv":83,"t":"jelly"},{"x":-1120,"z":1960,"r":155,"n":2,"lv":83,"t":"octo"},{"x":-980,"z":-2240,"r":155,"n":4,"lv":85,"t":"jelly"},{"x":-700,"z":-1820,"r":155,"n":4,"lv":85,"t":"octo"},{"x":-280,"z":-1680,"r":155,"n":4,"lv":85,"t":"jelly"},{"x":-560,"z":-1400,"r":155,"n":4,"lv":85,"t":"octo"},{"x":-420,"z":-2100,"r":155,"n":4,"lv":85,"t":"jelly"},{"x":0,"z":-1400,"r":155,"n":4,"lv":85,"t":"octo"},{"x":-840,"z":-980,"r":155,"n":4,"lv":85,"t":"jelly"},{"x":1260,"z":840,"r":155,"n":4,"lv":87,"t":"octo"},{"x":1680,"z":140,"r":155,"n":4,"lv":87,"t":"jelly"},{"x":2240,"z":700,"r":155,"n":4,"lv":87,"t":"octo"},{"x":2520,"z":980,"r":155,"n":4,"lv":87,"t":"jelly"},{"x":1680,"z":980,"r":155,"n":4,"lv":87,"t":"octo"},{"x":2100,"z":1120,"r":155,"n":4,"lv":87,"t":"jelly"},{"x":1960,"z":420,"r":155,"n":4,"lv":87,"t":"octo"},{"x":3080,"z":1960,"r":155,"n":2,"lv":89,"t":"jelly"},{"x":2660,"z":2520,"r":110,"n":1,"lv":89,"t":"octo","elite":true,"name":"深海秘境菁英","s":1.35,"respawn":75000},{"x":3360,"z":2240,"r":155,"n":2,"lv":89,"t":"jelly"},{"x":2660,"z":1540,"r":155,"n":2,"lv":89,"t":"octo"},{"x":3080,"z":1540,"r":110,"n":1,"lv":89,"t":"jelly","elite":true,"name":"深海秘境守衛","s":1.35,"respawn":75000},{"x":2380,"z":2240,"r":155,"n":2,"lv":89,"t":"octo"},{"x":2240,"z":-1680,"r":155,"n":2,"lv":90,"t":"octo"},{"x":2660,"z":-560,"r":155,"n":2,"lv":90,"t":"jelly"},{"x":2520,"z":-1960,"r":155,"n":2,"lv":90,"t":"octo"},{"t":"jelly","lv":90,"x":3220,"z":-1260,"r":135,"n":3},{"t":"octo","lv":90,"x":2660,"z":-980,"r":135,"n":3},{"t":"jelly","lv":90,"x":2940,"z":-1540,"r":135,"n":3}],"shape":[[4560,300],[4555,482],[4539,663],[4513,842],[4478,1019],[4433,1194],[4378,1366],[4322,1536],[4275,1710],[4228,1886],[4169,2058],[4084,2218],[3968,2360],[3820,2479],[3649,2575],[3469,2656],[3303,2736],[3155,2825],[3023,2923],[2905,3034],[2792,3151],[2679,3269],[2558,3381],[2427,3481],[2285,3566],[2136,3633],[1980,3688],[1824,3736],[1668,3781],[1513,3830],[1359,3883],[1206,3937],[1050,3989],[891,4031],[729,4054],[564,4052],[400,4022],[240,3969],[85,3896],[-63,3815],[-206,3738],[-349,3677],[-494,3640],[-649,3627],[-814,3634],[-991,3658],[-1177,3683],[-1368,3696],[-1555,3685],[-1731,3645],[-1891,3572],[-2031,3468],[-2151,3341],[-2256,3198],[-2351,3051],[-2443,2905],[-2542,2769],[-2648,2640],[-2771,2520],[-2903,2405],[-3032,2281],[-3152,2149],[-3260,2007],[-3354,1855],[-3439,1698],[-3514,1534],[-3578,1366],[-3633,1194],[-3678,1019],[-3713,842],[-3739,663],[-3755,482],[-3760,300],[-3755,118],[-3739,-63],[-3713,-242],[-3678,-419],[-3633,-594],[-3578,-766],[-3616,-966],[-3676,-1183],[-3673,-1387],[-3613,-1571],[-3512,-1736],[-3388,-1887],[-3257,-2030],[-3128,-2170],[-2983,-2296],[-2827,-2408],[-2667,-2509],[-2499,-2599],[-2324,-2672],[-2144,-2732],[-1966,-2784],[-1792,-2830],[-1625,-2880],[-1467,-2934],[-1313,-2993],[-1164,-3053],[-1012,-3109],[-857,-3155],[-700,-3188],[-540,-3206],[-377,-3210],[-218,-3205],[-62,-3201],[93,-3205],[247,-3223],[400,-3258],[557,-3306],[721,-3363],[889,-3417],[1063,-3457],[1236,-3470],[1405,-3449],[1565,-3393],[1712,-3306],[1847,-3194],[1973,-3072],[2095,-2955],[2223,-2856],[2366,-2785],[2535,-2748],[2736,-2745],[2975,-2769],[3251,-2811],[3559,-2859],[3888,-2895],[4223,-2908],[4551,-2885],[4785,-2771],[4866,-2546],[4872,-2282],[4815,-1998],[4719,-1714],[4602,-1441],[4488,-1188],[4394,-960],[4378,-766],[4433,-594],[4478,-419],[4513,-242],[4539,-63],[4555,118]],"lakes":[[-1151,2813,384],[-1155,-1481,281],[1696,-731,329]],"kind":"twin","bounds":[-3880,-3590,4992,4174],"zones":[{"id":"normal1","n":"珊瑚淺灘","x":-1680,"z":280,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"貝海小路","x":-1120,"z":1960,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"水母群落","x":-700,"z":-1820,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"珊瑚營地","x":700,"z":140,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"海潮礁群","x":1820,"z":700,"r":651,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"深海秘境","x":2660,"z":2100,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"潮汐狩獵場","x":2940,"z":-1260,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":700,"z":140,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":86,"elite":true,"x":-1120,"z":1960,"area":"貝海小路"},{"id":"swarm","n":"海潮礁群怪物入侵","t":"octo","count":6,"lv":88,"elite":false,"x":1820,"z":840,"area":"海潮礁群"},{"id":"rare","n":"深海秘境稀有守衛","t":"jelly","count":1,"lv":89,"elite":true,"x":2660,"z":2100,"area":"深海秘境"}]},{"id":19,"n":"鬼火墓園","lv":[90,100],"theme":"grave","mobs":["ghost","skull"],"boss":{"t":"skull","n":"骷髏貓將軍","s":2.1,"x":2660,"z":-1260,"lv":102,"fixed":false},"start":[-3045,300],"portals":[{"k":"town","x":-3370,"z":-415,"n":"霓虹貓街"},{"k":"go","to":18,"x":-3435,"z":1015,"n":"深海珊瑚宮"},{"k":"go","to":20,"x":4300,"z":300,"n":"水晶冰窟"},{"k":"warp","id":"camp0","to":"return0","n":"墓碑小徑捷徑","x":517,"z":80},{"k":"warp","id":"return0","to":"camp0","n":"返回守夜營地","x":-1120,"z":2660},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":214,"z":376},{"k":"warp","id":"return1","to":"camp1","n":"返回守夜營地","x":2940,"z":1120},{"k":"warp","id":"camp2","to":"return2","n":"古墓秘境捷徑","x":109,"z":-35},{"k":"warp","id":"return2","to":"camp2","n":"返回守夜營地","x":2100,"z":2520}],"lm":[[422,-2014,1.1],[932,2251,0.85]],"nests":[{"x":-1540,"z":140,"r":155,"n":3,"lv":92,"t":"ghost"},{"x":-1400,"z":560,"r":155,"n":3,"lv":92,"t":"skull"},{"x":-1120,"z":280,"r":155,"n":3,"lv":92,"t":"ghost"},{"x":-2100,"z":700,"r":155,"n":3,"lv":92,"t":"skull"},{"x":-1820,"z":-140,"r":155,"n":3,"lv":92,"t":"ghost"},{"x":-2380,"z":420,"r":155,"n":3,"lv":92,"t":"skull"},{"x":-420,"z":1960,"r":155,"n":3,"lv":93,"t":"skull"},{"x":-700,"z":2240,"r":155,"n":3,"lv":93,"t":"ghost"},{"x":-1120,"z":2240,"r":155,"n":3,"lv":93,"t":"skull"},{"x":-1400,"z":2520,"r":155,"n":3,"lv":93,"t":"ghost"},{"x":-980,"z":1400,"r":155,"n":3,"lv":93,"t":"skull"},{"x":-980,"z":-2240,"r":155,"n":5,"lv":95,"t":"ghost"},{"x":-1120,"z":-1400,"r":155,"n":4,"lv":95,"t":"skull"},{"x":-560,"z":-1540,"r":155,"n":4,"lv":95,"t":"ghost"},{"x":-700,"z":-1960,"r":155,"n":5,"lv":95,"t":"skull"},{"x":-280,"z":-1260,"r":155,"n":4,"lv":95,"t":"ghost"},{"x":-1400,"z":-1120,"r":155,"n":4,"lv":95,"t":"skull"},{"x":-1120,"z":-1820,"r":155,"n":5,"lv":95,"t":"ghost"},{"x":1400,"z":980,"r":155,"n":4,"lv":97,"t":"skull"},{"x":1680,"z":280,"r":155,"n":5,"lv":97,"t":"ghost"},{"x":1820,"z":980,"r":155,"n":4,"lv":97,"t":"skull"},{"x":2240,"z":980,"r":155,"n":4,"lv":97,"t":"ghost"},{"x":1820,"z":1400,"r":155,"n":4,"lv":97,"t":"skull"},{"x":1400,"z":1400,"r":155,"n":4,"lv":97,"t":"ghost"},{"x":2240,"z":280,"r":155,"n":4,"lv":97,"t":"skull"},{"x":2660,"z":1540,"r":155,"n":3,"lv":99,"t":"ghost"},{"x":1960,"z":1820,"r":110,"n":1,"lv":99,"t":"skull","elite":true,"name":"古墓秘境菁英","s":1.35,"respawn":75000},{"x":2940,"z":1820,"r":155,"n":3,"lv":99,"t":"ghost"},{"x":2520,"z":2520,"r":155,"n":3,"lv":99,"t":"skull"},{"x":2660,"z":2100,"r":110,"n":1,"lv":99,"t":"ghost","elite":true,"name":"古墓秘境守衛","s":1.35,"respawn":75000},{"x":2240,"z":2240,"r":155,"n":3,"lv":99,"t":"skull"},{"x":3080,"z":-1960,"r":155,"n":3,"lv":100,"t":"skull"},{"x":3360,"z":-1540,"r":155,"n":3,"lv":100,"t":"ghost"},{"x":3500,"z":-1120,"r":155,"n":3,"lv":100,"t":"skull"},{"t":"ghost","lv":100,"x":2940,"z":-1260,"r":135,"n":3},{"t":"skull","lv":100,"x":2380,"z":-980,"r":135,"n":3},{"t":"ghost","lv":100,"x":2660,"z":-1540,"r":135,"n":3}],"shape":[[4560,300],[4555,482],[4539,663],[4513,842],[4478,1019],[4433,1194],[4378,1366],[4249,1514],[4078,1639],[3927,1761],[3809,1890],[3737,2037],[3719,2216],[3754,2437],[3831,2702],[3906,2990],[3930,3261],[3904,3510],[3824,3724],[3694,3896],[3523,4021],[3317,4102],[3094,4147],[2861,4164],[2630,4161],[2403,4148],[2184,4126],[1973,4096],[1768,4056],[1567,4002],[1372,3930],[1184,3836],[1004,3726],[834,3602],[678,3476],[534,3358],[400,3258],[274,3183],[152,3138],[28,3122],[-99,3130],[-233,3152],[-372,3182],[-518,3211],[-669,3234],[-822,3251],[-982,3264],[-1151,3280],[-1333,3303],[-1536,3338],[-1761,3386],[-2012,3443],[-2287,3502],[-2577,3549],[-2872,3572],[-3158,3560],[-3417,3503],[-3635,3397],[-3750,3206],[-3742,2938],[-3694,2663],[-3629,2397],[-3568,2150],[-3525,1925],[-3509,1724],[-3527,1538],[-3578,1366],[-3633,1194],[-3678,1019],[-3713,842],[-3739,663],[-3755,482],[-3760,300],[-3755,118],[-3739,-63],[-3713,-242],[-3678,-419],[-3633,-594],[-3578,-766],[-3464,-918],[-3336,-1060],[-3240,-1208],[-3171,-1365],[-3119,-1532],[-3075,-1706],[-3032,-1887],[-2985,-2070],[-2925,-2252],[-2851,-2429],[-2775,-2609],[-2698,-2798],[-2619,-2994],[-2529,-3192],[-2424,-3380],[-2295,-3549],[-2139,-3684],[-1953,-3777],[-1744,-3817],[-1515,-3807],[-1276,-3747],[-1036,-3648],[-805,-3521],[-585,-3379],[-384,-3233],[-198,-3094],[-30,-2964],[124,-2845],[267,-2736],[400,-2635],[524,-2542],[642,-2459],[754,-2388],[865,-2340],[981,-2320],[1106,-2335],[1248,-2387],[1410,-2477],[1599,-2595],[1813,-2732],[2050,-2869],[2302,-2994],[2559,-3089],[2813,-3146],[3053,-3158],[3273,-3124],[3472,-3053],[3650,-2950],[3812,-2826],[3963,-2690],[4109,-2546],[4219,-2374],[4278,-2170],[4322,-1965],[4348,-1755],[4355,-1545],[4349,-1335],[4340,-1134],[4342,-943],[4378,-766],[4433,-594],[4478,-419],[4513,-242],[4539,-63],[4555,118]],"lakes":[[-735,-1070,272]],"kind":"lobes4","bounds":[-3880,-3937,4680,4284],"zones":[{"id":"normal1","n":"幽草外圍","x":-1820,"z":280,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"墓碑小徑","x":-980,"z":1960,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"幽靈聚地","x":-980,"z":-1680,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"守夜營地","x":280,"z":140,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"鬼火墓群","x":1820,"z":700,"r":780,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"古墓秘境","x":2660,"z":2100,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"亡靈狩獵場","x":2660,"z":-1260,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":280,"z":140,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":96,"elite":true,"x":-980,"z":1960,"area":"墓碑小徑"},{"id":"swarm","n":"鬼火墓群怪物入侵","t":"skull","count":6,"lv":98,"elite":false,"x":1820,"z":700,"area":"鬼火墓群"},{"id":"rare","n":"古墓秘境稀有守衛","t":"ghost","count":1,"lv":99,"elite":true,"x":2660,"z":2100,"area":"古墓秘境"}]},{"id":20,"n":"水晶冰窟","lv":[100,110],"theme":"crystal","mobs":["yeti","crysbug"],"boss":{"t":"yeti","n":"冰晶雪怪王","s":2,"x":2660,"z":1960,"lv":112,"fixed":false},"start":[-3045,300],"portals":[{"k":"town","x":-3370,"z":-415,"n":"霓虹貓街"},{"k":"go","to":19,"x":-3435,"z":1015,"n":"鬼火墓園"},{"k":"go","to":21,"x":4300,"z":300,"n":"星空神殿"},{"k":"warp","id":"camp0","to":"return0","n":"水晶礦道捷徑","x":942,"z":99},{"k":"warp","id":"return0","to":"camp0","n":"返回暖晶營地","x":-1400,"z":-1820},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":615,"z":370},{"k":"warp","id":"return1","to":"camp1","n":"返回暖晶營地","x":3500,"z":-280},{"k":"warp","id":"camp2","to":"return2","n":"純晶秘境捷徑","x":544,"z":-49},{"k":"warp","id":"return2","to":"camp2","n":"返回暖晶營地","x":3220,"z":-1960}],"lm":[[474,-2219,1.1],[858,1713,0.85]],"nests":[{"x":-2240,"z":560,"r":155,"n":2,"lv":102,"t":"yeti"},{"x":-2520,"z":840,"r":155,"n":2,"lv":102,"t":"crysbug"},{"x":-1960,"z":840,"r":155,"n":2,"lv":102,"t":"yeti"},{"x":-2240,"z":140,"r":155,"n":2,"lv":102,"t":"crysbug"},{"x":-2660,"z":280,"r":155,"n":2,"lv":102,"t":"yeti"},{"x":-1680,"z":140,"r":155,"n":2,"lv":102,"t":"crysbug"},{"x":-1400,"z":-1120,"r":155,"n":2,"lv":103,"t":"crysbug"},{"x":-420,"z":-1540,"r":155,"n":2,"lv":103,"t":"yeti"},{"x":-840,"z":-1540,"r":155,"n":2,"lv":103,"t":"crysbug"},{"x":-980,"z":-840,"r":155,"n":2,"lv":103,"t":"yeti"},{"x":-980,"z":-1960,"r":155,"n":2,"lv":103,"t":"crysbug"},{"x":-1120,"z":2660,"r":155,"n":3,"lv":105,"t":"yeti"},{"x":-980,"z":1680,"r":155,"n":4,"lv":105,"t":"crysbug"},{"x":-700,"z":2660,"r":155,"n":4,"lv":105,"t":"yeti"},{"x":-420,"z":2380,"r":155,"n":4,"lv":105,"t":"crysbug"},{"x":-840,"z":2240,"r":155,"n":3,"lv":105,"t":"yeti"},{"x":-1260,"z":2240,"r":155,"n":4,"lv":105,"t":"crysbug"},{"x":-140,"z":2100,"r":155,"n":4,"lv":105,"t":"yeti"},{"x":2240,"z":0,"r":155,"n":4,"lv":107,"t":"crysbug"},{"x":1820,"z":280,"r":155,"n":4,"lv":107,"t":"yeti"},{"x":1820,"z":-280,"r":155,"n":4,"lv":107,"t":"crysbug"},{"x":2100,"z":560,"r":155,"n":4,"lv":107,"t":"yeti"},{"x":2100,"z":-560,"r":155,"n":3,"lv":107,"t":"crysbug"},{"x":1540,"z":560,"r":155,"n":4,"lv":107,"t":"yeti"},{"x":2520,"z":-280,"r":155,"n":3,"lv":107,"t":"crysbug"},{"x":2800,"z":-1120,"r":155,"n":2,"lv":109,"t":"yeti"},{"x":2380,"z":-1680,"r":110,"n":1,"lv":109,"t":"crysbug","elite":true,"name":"純晶秘境菁英","s":1.35,"respawn":75000},{"x":2940,"z":-1540,"r":155,"n":2,"lv":109,"t":"yeti"},{"x":2380,"z":-2100,"r":155,"n":2,"lv":109,"t":"crysbug"},{"x":2800,"z":-1960,"r":110,"n":1,"lv":109,"t":"yeti","elite":true,"name":"純晶秘境守衛","s":1.35,"respawn":75000},{"x":1960,"z":-2100,"r":155,"n":2,"lv":109,"t":"crysbug"},{"x":1820,"z":1820,"r":155,"n":2,"lv":110,"t":"crysbug"},{"x":2940,"z":1260,"r":155,"n":2,"lv":110,"t":"yeti"},{"x":3360,"z":2240,"r":155,"n":2,"lv":110,"t":"crysbug"},{"t":"yeti","lv":110,"x":2940,"z":1960,"r":135,"n":3},{"t":"crysbug","lv":110,"x":2380,"z":2240,"r":135,"n":3},{"t":"yeti","lv":110,"x":2660,"z":1680,"r":135,"n":3}],"shape":[[4560,300],[4555,482],[4539,663],[4513,842],[4478,1019],[4433,1194],[4378,1366],[4317,1535],[4236,1696],[4127,1844],[3997,1977],[3854,2098],[3712,2212],[3585,2329],[3476,2454],[3394,2597],[3318,2749],[3229,2892],[3114,3014],[2970,3105],[2797,3157],[2600,3166],[2385,3135],[2164,3069],[1946,2977],[1738,2869],[1544,2754],[1368,2639],[1210,2526],[1067,2416],[940,2311],[824,2208],[718,2110],[626,2019],[543,1941],[469,1886],[400,1863],[331,1880],[257,1938],[171,2039],[70,2173],[-50,2331],[-188,2493],[-340,2648],[-501,2776],[-666,2873],[-827,2931],[-981,2953],[-1128,2947],[-1269,2921],[-1412,2888],[-1562,2857],[-1724,2831],[-1902,2812],[-2096,2796],[-2301,2775],[-2509,2741],[-2711,2687],[-2892,2605],[-3037,2489],[-3149,2349],[-3236,2193],[-3310,2030],[-3379,1865],[-3447,1700],[-3514,1534],[-3578,1366],[-3633,1194],[-3678,1019],[-3713,842],[-3739,663],[-3755,482],[-3760,300],[-3755,118],[-3739,-63],[-3713,-242],[-3678,-419],[-3633,-594],[-3578,-766],[-3510,-932],[-3445,-1099],[-3390,-1270],[-3340,-1445],[-3287,-1619],[-3215,-1788],[-3114,-1939],[-2979,-2066],[-2802,-2157],[-2607,-2223],[-2416,-2280],[-2236,-2336],[-2075,-2401],[-1934,-2482],[-1809,-2578],[-1693,-2689],[-1580,-2807],[-1462,-2924],[-1334,-3031],[-1195,-3122],[-1046,-3190],[-888,-3240],[-726,-3272],[-563,-3294],[-401,-3313],[-241,-3334],[-81,-3357],[78,-3382],[239,-3404],[400,-3415],[562,-3410],[722,-3384],[878,-3336],[1029,-3270],[1174,-3192],[1314,-3112],[1453,-3042],[1597,-2988],[1748,-2955],[1913,-2945],[2090,-2947],[2280,-2955],[2474,-2955],[2666,-2936],[2847,-2888],[3008,-2807],[3144,-2695],[3255,-2555],[3343,-2398],[3417,-2232],[3485,-2067],[3562,-1914],[3663,-1779],[3779,-1651],[3904,-1524],[4027,-1391],[4139,-1248],[4234,-1095],[4313,-934],[4378,-766],[4433,-594],[4478,-419],[4513,-242],[4539,-63],[4555,118]],"lakes":[[2902,-601,241],[1782,-1510,403]],"kind":"bayS","bounds":[-3880,-3535,4680,3286],"zones":[{"id":"normal1","n":"冰砂外圍","x":-1960,"z":280,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"水晶礦道","x":-980,"z":-1400,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"晶蟲聚落","x":-840,"z":2240,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"暖晶營地","x":700,"z":140,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"霜晶洞群","x":1960,"z":-140,"r":671,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"純晶秘境","x":2660,"z":-1540,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"冰晶狩獵場","x":2660,"z":1960,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":700,"z":140,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":106,"elite":true,"x":-980,"z":-1400,"area":"水晶礦道"},{"id":"swarm","n":"霜晶洞群怪物入侵","t":"crysbug","count":6,"lv":108,"elite":false,"x":1960,"z":-140,"area":"霜晶洞群"},{"id":"rare","n":"純晶秘境稀有守衛","t":"yeti","count":1,"lv":109,"elite":true,"x":2660,"z":-1540,"area":"純晶秘境"}]},{"id":21,"n":"星空神殿","lv":[110,120],"theme":"star","mobs":["starling","knight"],"boss":{"t":"knight","n":"夢魘大貓","s":2,"x":2520,"z":-840,"lv":122,"fixed":false},"start":[-3045,300],"portals":[{"k":"town","x":-3370,"z":-415,"n":"霓虹貓街"},{"k":"go","to":20,"x":-3435,"z":1015,"n":"水晶冰窟"},{"k":"go","to":31,"x":4300,"z":300,"n":"遠古叢林"},{"k":"warp","id":"camp0","to":"return0","n":"碎星小徑捷徑","x":385,"z":268},{"k":"warp","id":"return0","to":"camp0","n":"返回觀星營地","x":-2100,"z":1960},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":28,"z":498},{"k":"warp","id":"return1","to":"camp1","n":"返回觀星營地","x":2940,"z":840},{"k":"warp","id":"camp2","to":"return2","n":"星環秘境捷徑","x":7,"z":74},{"k":"warp","id":"return2","to":"camp2","n":"返回觀星營地","x":2660,"z":2520}],"lm":[[752,-1897,1.1],[908,2561,0.85]],"nests":[{"x":-2100,"z":-140,"r":155,"n":3,"lv":112,"t":"starling"},{"x":-1540,"z":-280,"r":155,"n":3,"lv":112,"t":"knight"},{"x":-1820,"z":-560,"r":155,"n":3,"lv":112,"t":"starling"},{"x":-1400,"z":280,"r":155,"n":3,"lv":112,"t":"knight"},{"x":-2380,"z":-420,"r":155,"n":3,"lv":112,"t":"starling"},{"x":-1820,"z":140,"r":155,"n":3,"lv":112,"t":"knight"},{"x":-560,"z":1820,"r":155,"n":3,"lv":113,"t":"knight"},{"x":-1540,"z":2240,"r":155,"n":3,"lv":113,"t":"starling"},{"x":-1260,"z":2520,"r":155,"n":3,"lv":113,"t":"knight"},{"x":-1960,"z":2240,"r":155,"n":3,"lv":113,"t":"starling"},{"x":-1540,"z":1540,"r":155,"n":3,"lv":113,"t":"knight"},{"x":-280,"z":-1540,"r":155,"n":4,"lv":115,"t":"starling"},{"x":-560,"z":-1260,"r":155,"n":4,"lv":115,"t":"knight"},{"x":-1260,"z":-1540,"r":155,"n":4,"lv":115,"t":"starling"},{"x":-840,"z":-980,"r":155,"n":4,"lv":115,"t":"knight"},{"x":-700,"z":-1960,"r":155,"n":4,"lv":115,"t":"starling"},{"x":-1260,"z":-1120,"r":155,"n":4,"lv":115,"t":"knight"},{"x":-840,"z":-1540,"r":155,"n":4,"lv":115,"t":"starling"},{"x":2100,"z":980,"r":155,"n":4,"lv":117,"t":"knight"},{"x":2240,"z":560,"r":155,"n":4,"lv":117,"t":"starling"},{"x":1820,"z":1260,"r":155,"n":4,"lv":117,"t":"knight"},{"x":1540,"z":980,"r":155,"n":4,"lv":117,"t":"starling"},{"x":1820,"z":280,"r":155,"n":4,"lv":117,"t":"knight"},{"x":1400,"z":140,"r":155,"n":4,"lv":117,"t":"starling"},{"x":2240,"z":140,"r":155,"n":4,"lv":117,"t":"knight"},{"x":1960,"z":2240,"r":155,"n":3,"lv":119,"t":"starling"},{"x":1680,"z":1820,"r":110,"n":1,"lv":119,"t":"knight","elite":true,"name":"星環秘境菁英","s":1.35,"respawn":75000},{"x":2660,"z":1820,"r":155,"n":3,"lv":119,"t":"starling"},{"x":2380,"z":2380,"r":155,"n":3,"lv":119,"t":"knight"},{"x":1960,"z":2660,"r":110,"n":1,"lv":119,"t":"starling","elite":true,"name":"星環秘境守衛","s":1.35,"respawn":75000},{"x":2380,"z":1540,"r":155,"n":3,"lv":119,"t":"knight"},{"x":1960,"z":-1400,"r":155,"n":3,"lv":120,"t":"knight"},{"x":3080,"z":-280,"r":155,"n":3,"lv":120,"t":"starling"},{"x":3220,"z":-1120,"r":155,"n":3,"lv":120,"t":"knight"},{"t":"starling","lv":120,"x":2800,"z":-840,"r":135,"n":3},{"t":"knight","lv":120,"x":2240,"z":-560,"r":135,"n":3},{"t":"starling","lv":120,"x":2520,"z":-1120,"r":135,"n":3}],"shape":[[4560,300],[4555,482],[4539,663],[4513,842],[4478,1019],[4433,1194],[4378,1366],[4264,1518],[4117,1653],[3989,1787],[3893,1929],[3829,2085],[3792,2258],[3768,2446],[3746,2643],[3698,2830],[3607,2991],[3485,3128],[3339,3239],[3179,3333],[3013,3414],[2848,3490],[2689,3570],[2536,3653],[2386,3741],[2236,3827],[2078,3900],[1911,3946],[1730,3956],[1541,3918],[1346,3833],[1155,3707],[975,3556],[808,3403],[660,3277],[526,3202],[400,3202],[270,3285],[124,3450],[-45,3680],[-244,3948],[-468,4214],[-710,4442],[-953,4594],[-1181,4643],[-1373,4582],[-1518,4412],[-1607,4156],[-1645,3842],[-1645,3510],[-1628,3196],[-1619,2930],[-1641,2732],[-1715,2609],[-1850,2550],[-2045,2540],[-2286,2554],[-2552,2566],[-2820,2554],[-3041,2492],[-3197,2377],[-3297,2225],[-3360,2052],[-3405,1876],[-3453,1703],[-3513,1534],[-3578,1366],[-3633,1194],[-3678,1019],[-3713,842],[-3739,663],[-3755,482],[-3760,300],[-3755,118],[-3739,-63],[-3713,-242],[-3678,-419],[-3633,-594],[-3578,-766],[-3505,-931],[-3384,-1077],[-3219,-1199],[-3026,-1298],[-2828,-1381],[-2650,-1462],[-2515,-1556],[-2437,-1686],[-2442,-1881],[-2491,-2126],[-2538,-2392],[-2567,-2667],[-2558,-2928],[-2500,-3155],[-2386,-3331],[-2218,-3440],[-2004,-3473],[-1755,-3432],[-1490,-3331],[-1225,-3185],[-977,-3024],[-756,-2873],[-565,-2760],[-405,-2702],[-267,-2710],[-143,-2778],[-21,-2898],[108,-3045],[248,-3194],[400,-3322],[561,-3406],[728,-3438],[890,-3418],[1045,-3358],[1193,-3278],[1337,-3198],[1486,-3142],[1645,-3122],[1826,-3144],[2032,-3198],[2258,-3270],[2497,-3332],[2731,-3360],[2942,-3328],[3105,-3224],[3207,-3045],[3238,-2797],[3202,-2502],[3114,-2187],[3001,-1883],[2899,-1618],[2883,-1439],[3018,-1368],[3244,-1342],[3525,-1326],[3815,-1292],[4070,-1220],[4252,-1101],[4342,-943],[4378,-766],[4433,-594],[4478,-419],[4513,-242],[4539,-63],[4555,118]],"lakes":[[-817,2224,260]],"kind":"jagged","bounds":[-3880,-3593,4680,4763],"zones":[{"id":"normal1","n":"星光前庭","x":-1680,"z":0,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"碎星小徑","x":-1400,"z":1960,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"星獸聚落","x":-700,"z":-1540,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"觀星營地","x":140,"z":280,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"星塵廣場","x":1820,"z":700,"r":780,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"星環秘境","x":2380,"z":2100,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"星空狩獵場","x":2520,"z":-840,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":140,"z":280,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":116,"elite":true,"x":-1400,"z":1960,"area":"碎星小徑"},{"id":"swarm","n":"星塵廣場怪物入侵","t":"knight","count":6,"lv":118,"elite":false,"x":1820,"z":700,"area":"星塵廣場"},{"id":"rare","n":"星環秘境稀有守衛","t":"starling","count":1,"lv":119,"elite":true,"x":2380,"z":2100,"area":"星環秘境"}]},{"id":31,"n":"遠古叢林","lv":[120,130],"theme":"jungle","mobs":["vinecat","frog"],"boss":{"t":"frog","n":"叢林蛙王","s":2.3,"x":2520,"z":-840,"lv":132,"fixed":false},"start":[-3098,300],"portals":[{"k":"town","x":-3428,"z":-426,"n":"霓虹貓街"},{"k":"go","to":21,"x":-3494,"z":1026,"n":"星空神殿"},{"k":"go","to":32,"x":4360,"z":300,"n":"機關鐘塔"},{"k":"warp","id":"camp0","to":"return0","n":"藤蔓古道捷徑","x":937,"z":201},{"k":"warp","id":"return0","to":"camp0","n":"返回叢林營地","x":-1540,"z":1960},{"k":"warp","id":"camp1","to":"return1","n":"南東側遠端捷徑","x":529,"z":315},{"k":"warp","id":"return1","to":"camp1","n":"返回叢林營地","x":3220,"z":1400},{"k":"warp","id":"camp2","to":"return2","n":"南側遠端捷徑","x":634,"z":-96},{"k":"warp","id":"return2","to":"camp2","n":"返回叢林營地","x":420,"z":2800}],"lm":[[873,-1889,1.1],[1092,2046,0.85]],"nests":[{"x":-2380,"z":0,"r":155,"n":3,"lv":122,"t":"vinecat"},{"x":-1960,"z":0,"r":155,"n":2,"lv":122,"t":"frog"},{"x":-2240,"z":420,"r":155,"n":2,"lv":122,"t":"vinecat"},{"x":-1540,"z":0,"r":155,"n":2,"lv":122,"t":"frog"},{"x":-1960,"z":700,"r":155,"n":3,"lv":122,"t":"vinecat"},{"x":-1680,"z":420,"r":155,"n":3,"lv":122,"t":"frog"},{"x":-700,"z":2240,"r":155,"n":3,"lv":123,"t":"frog"},{"x":-1400,"z":2240,"r":155,"n":3,"lv":123,"t":"vinecat"},{"x":-420,"z":1960,"r":155,"n":2,"lv":123,"t":"frog"},{"x":-1120,"z":1960,"r":155,"n":3,"lv":123,"t":"vinecat"},{"x":-980,"z":2520,"r":155,"n":2,"lv":123,"t":"frog"},{"x":-1120,"z":-1820,"r":155,"n":4,"lv":125,"t":"vinecat"},{"x":-700,"z":-1820,"r":155,"n":4,"lv":125,"t":"frog"},{"x":-1540,"z":-1820,"r":155,"n":4,"lv":125,"t":"vinecat"},{"x":-1260,"z":-1400,"r":155,"n":4,"lv":125,"t":"frog"},{"x":-1120,"z":-2240,"r":155,"n":4,"lv":125,"t":"vinecat"},{"x":-420,"z":-1260,"r":155,"n":4,"lv":125,"t":"frog"},{"x":-700,"z":-2240,"r":155,"n":4,"lv":125,"t":"vinecat"},{"x":1400,"z":980,"r":155,"n":4,"lv":127,"t":"frog"},{"x":980,"z":980,"r":155,"n":4,"lv":127,"t":"vinecat"},{"x":1960,"z":280,"r":155,"n":4,"lv":127,"t":"frog"},{"x":1820,"z":840,"r":155,"n":4,"lv":127,"t":"vinecat"},{"x":2240,"z":560,"r":155,"n":4,"lv":127,"t":"frog"},{"x":1680,"z":1260,"r":155,"n":4,"lv":127,"t":"vinecat"},{"x":2240,"z":980,"r":155,"n":4,"lv":127,"t":"frog"},{"x":2100,"z":2520,"r":155,"n":3,"lv":129,"t":"vinecat"},{"x":1680,"z":2520,"r":110,"n":1,"lv":129,"t":"frog","elite":true,"name":"遠古秘境菁英","s":1.35,"respawn":75000},{"x":2520,"z":2240,"r":155,"n":3,"lv":129,"t":"vinecat"},{"x":1680,"z":2100,"r":155,"n":3,"lv":129,"t":"frog"},{"x":2380,"z":2800,"r":110,"n":1,"lv":129,"t":"vinecat","elite":true,"name":"遠古秘境守衛","s":1.35,"respawn":75000},{"x":2800,"z":2520,"r":155,"n":3,"lv":129,"t":"frog"},{"x":3220,"z":-560,"r":155,"n":2,"lv":130,"t":"frog"},{"x":3220,"z":-1120,"r":155,"n":3,"lv":130,"t":"vinecat"},{"x":2240,"z":-1540,"r":155,"n":2,"lv":130,"t":"frog"},{"t":"vinecat","lv":130,"x":2800,"z":-840,"r":135,"n":3},{"t":"frog","lv":130,"x":2240,"z":-560,"r":135,"n":3},{"t":"vinecat","lv":130,"x":2520,"z":-1120,"r":135,"n":3}],"shape":[[4624,300],[4619,485],[4603,668],[4576,850],[4541,1030],[4495,1208],[4439,1382],[4467,1582],[4526,1802],[4536,2013],[4492,2209],[4405,2384],[4283,2543],[4141,2683],[3985,2811],[3806,2914],[3616,2998],[3423,3069],[3221,3121],[3008,3147],[2787,3143],[2558,3112],[2331,3057],[2113,2990],[1913,2920],[1731,2857],[1570,2809],[1428,2782],[1300,2774],[1184,2786],[1072,2809],[964,2841],[854,2878],[745,2920],[634,2969],[519,3031],[400,3114],[272,3221],[132,3357],[-24,3518],[-199,3698],[-395,3882],[-607,4059],[-834,4214],[-1067,4331],[-1300,4404],[-1526,4429],[-1740,4412],[-1943,4358],[-2134,4278],[-2321,4186],[-2507,4087],[-2697,3991],[-2892,3893],[-3093,3793],[-3292,3683],[-3481,3556],[-3648,3406],[-3736,3196],[-3726,2928],[-3689,2661],[-3641,2404],[-3596,2163],[-3565,1942],[-3560,1741],[-3585,1557],[-3639,1382],[-3695,1208],[-3741,1030],[-3776,850],[-3803,668],[-3819,485],[-3824,300],[-3819,115],[-3803,-68],[-3776,-250],[-3741,-430],[-3695,-608],[-3639,-782],[-3481,-924],[-3274,-1037],[-3101,-1149],[-2963,-1268],[-2855,-1395],[-2768,-1530],[-2689,-1668],[-2611,-1808],[-2546,-1961],[-2483,-2118],[-2412,-2277],[-2342,-2442],[-2276,-2620],[-2214,-2815],[-2152,-3025],[-2083,-3246],[-2000,-3466],[-1897,-3678],[-1771,-3870],[-1622,-4035],[-1451,-4168],[-1263,-4270],[-1064,-4341],[-845,-4346],[-630,-4346],[-420,-4346],[-211,-4346],[-7,-4346],[197,-4346],[400,-4278],[595,-4166],[778,-4014],[943,-3825],[1089,-3609],[1214,-3374],[1321,-3137],[1412,-2913],[1497,-2712],[1579,-2546],[1666,-2415],[1762,-2316],[1867,-2241],[1979,-2178],[2092,-2117],[2203,-2050],[2303,-1968],[2392,-1874],[2470,-1770],[2542,-1663],[2616,-1560],[2703,-1467],[2860,-1423],[3103,-1423],[3362,-1409],[3619,-1376],[3860,-1313],[4070,-1221],[4240,-1098],[4363,-950],[4439,-782],[4495,-608],[4541,-430],[4576,-250],[4603,-68],[4619,115]],"lakes":[[-160,-2934,320],[-1419,2706,242],[2545,1554,370]],"kind":"lobes3","bounds":[-3944,-4466,4744,4549],"zones":[{"id":"normal1","n":"雨林外緣","x":-1960,"z":280,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"藤蔓古道","x":-1120,"z":1960,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"蛙群水岸","x":-840,"z":-1540,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"叢林營地","x":700,"z":140,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"巨木群落","x":1820,"z":700,"r":651,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"遠古秘境","x":2380,"z":2380,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"叢林狩獵場","x":2520,"z":-840,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":700,"z":140,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":126,"elite":true,"x":-1120,"z":1960,"area":"藤蔓古道"},{"id":"swarm","n":"巨木群落怪物入侵","t":"frog","count":6,"lv":128,"elite":false,"x":1820,"z":840,"area":"巨木群落"},{"id":"rare","n":"遠古秘境稀有守衛","t":"vinecat","count":1,"lv":129,"elite":true,"x":2380,"z":2380,"area":"遠古秘境"}]},{"id":32,"n":"機關鐘塔","lv":[130,140],"theme":"clock","mobs":["windup","chime"],"boss":{"t":"windup","n":"時計貓公爵","s":2.2,"x":2800,"z":-1260,"lv":142,"fixed":false},"start":[-3098,300],"portals":[{"k":"town","x":-3428,"z":-426,"n":"霓虹貓街"},{"k":"go","to":31,"x":-3494,"z":1026,"n":"遠古叢林"},{"k":"go","to":33,"x":4360,"z":300,"n":"糖霜幻境"},{"k":"warp","id":"camp0","to":"return0","n":"南西側遠端捷徑","x":662,"z":525},{"k":"warp","id":"return0","to":"camp0","n":"返回維修營地","x":-1400,"z":2800},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":329,"z":788},{"k":"warp","id":"return1","to":"camp1","n":"返回維修營地","x":3220,"z":980},{"k":"warp","id":"camp2","to":"return2","n":"時鐘核心捷徑","x":268,"z":368},{"k":"warp","id":"return2","to":"camp2","n":"返回維修營地","x":3080,"z":2660}],"lm":[[590,-1309,1.1],[1014,2119,0.85]],"nests":[{"x":-1540,"z":840,"r":155,"n":2,"lv":132,"t":"windup"},{"x":-1960,"z":280,"r":155,"n":2,"lv":132,"t":"chime"},{"x":-2380,"z":980,"r":155,"n":2,"lv":132,"t":"windup"},{"x":-2100,"z":1260,"r":155,"n":2,"lv":132,"t":"chime"},{"x":-2100,"z":700,"r":155,"n":3,"lv":132,"t":"windup"},{"x":-1120,"z":840,"r":155,"n":2,"lv":132,"t":"chime"},{"x":-1120,"z":2240,"r":155,"n":2,"lv":133,"t":"chime"},{"x":-1400,"z":1960,"r":155,"n":3,"lv":133,"t":"windup"},{"x":-700,"z":1400,"r":155,"n":2,"lv":133,"t":"chime"},{"x":-560,"z":2520,"r":155,"n":2,"lv":133,"t":"windup"},{"x":-140,"z":1960,"r":155,"n":2,"lv":133,"t":"chime"},{"x":-140,"z":-1400,"r":155,"n":4,"lv":135,"t":"windup"},{"x":-840,"z":-1680,"r":155,"n":4,"lv":135,"t":"chime"},{"x":-420,"z":-1120,"r":155,"n":4,"lv":135,"t":"windup"},{"x":-560,"z":-1960,"r":155,"n":4,"lv":135,"t":"chime"},{"x":-840,"z":-1120,"r":155,"n":4,"lv":135,"t":"windup"},{"x":-140,"z":-1820,"r":155,"n":4,"lv":135,"t":"chime"},{"x":-980,"z":-2100,"r":155,"n":4,"lv":135,"t":"windup"},{"x":1820,"z":1120,"r":155,"n":4,"lv":137,"t":"chime"},{"x":2240,"z":420,"r":155,"n":4,"lv":137,"t":"windup"},{"x":2240,"z":0,"r":155,"n":4,"lv":137,"t":"chime"},{"x":1260,"z":980,"r":155,"n":4,"lv":137,"t":"windup"},{"x":1820,"z":280,"r":155,"n":4,"lv":137,"t":"chime"},{"x":1960,"z":700,"r":155,"n":4,"lv":137,"t":"windup"},{"x":2380,"z":980,"r":155,"n":4,"lv":137,"t":"chime"},{"x":2800,"z":1820,"r":155,"n":3,"lv":139,"t":"windup"},{"x":3080,"z":2100,"r":110,"n":1,"lv":139,"t":"chime","elite":true,"name":"時鐘核心菁英","s":1.35,"respawn":75000},{"x":2380,"z":2380,"r":155,"n":2,"lv":139,"t":"windup"},{"x":1960,"z":2100,"r":155,"n":2,"lv":139,"t":"chime"},{"x":2660,"z":2660,"r":110,"n":1,"lv":139,"t":"windup","elite":true,"name":"時鐘核心守衛","s":1.35,"respawn":75000},{"x":3220,"z":1680,"r":155,"n":2,"lv":139,"t":"chime"},{"x":1960,"z":-1260,"r":155,"n":2,"lv":140,"t":"chime"},{"x":2240,"z":-1820,"r":155,"n":2,"lv":140,"t":"windup"},{"x":3500,"z":-980,"r":155,"n":3,"lv":140,"t":"chime"},{"t":"windup","lv":140,"x":3080,"z":-1260,"r":135,"n":3},{"t":"chime","lv":140,"x":2520,"z":-980,"r":135,"n":3},{"t":"windup","lv":140,"x":2800,"z":-1540,"r":135,"n":3}],"shape":[[4624,300],[4619,485],[4603,668],[4576,850],[4541,1030],[4495,1208],[4439,1382],[4447,1576],[4485,1786],[4496,1996],[4475,2199],[4417,2391],[4320,2564],[4186,2712],[4019,2834],[3812,2919],[3597,2982],[3394,3043],[3202,3102],[3018,3156],[2834,3201],[2648,3230],[2455,3236],[2255,3211],[2049,3156],[1844,3073],[1645,2970],[1461,2861],[1295,2758],[1148,2676],[1023,2623],[911,2606],[809,2623],[712,2668],[613,2730],[510,2795],[400,2853],[286,2894],[172,2914],[55,2915],[-59,2903],[-173,2887],[-290,2874],[-410,2873],[-541,2886],[-682,2912],[-834,2948],[-999,2988],[-1171,3022],[-1349,3046],[-1530,3056],[-1712,3052],[-1897,3036],[-2088,3015],[-2291,2991],[-2512,2969],[-2753,2947],[-3016,2922],[-3275,2873],[-3481,2772],[-3641,2632],[-3742,2457],[-3787,2252],[-3780,2032],[-3733,1805],[-3662,1580],[-3639,1382],[-3695,1208],[-3741,1030],[-3776,850],[-3803,668],[-3819,485],[-3824,300],[-3819,115],[-3803,-68],[-3776,-250],[-3741,-430],[-3695,-608],[-3639,-782],[-3662,-980],[-3716,-1198],[-3732,-1411],[-3709,-1615],[-3652,-1809],[-3565,-1989],[-3449,-2151],[-3301,-2292],[-3098,-2384],[-2860,-2436],[-2614,-2461],[-2361,-2461],[-2111,-2440],[-1870,-2405],[-1646,-2366],[-1445,-2335],[-1267,-2318],[-1113,-2320],[-975,-2343],[-849,-2378],[-726,-2418],[-601,-2451],[-473,-2465],[-338,-2455],[-202,-2414],[-67,-2348],[62,-2263],[184,-2172],[296,-2089],[400,-2026],[500,-1992],[601,-1989],[705,-2017],[817,-2068],[940,-2134],[1071,-2204],[1210,-2269],[1354,-2324],[1505,-2366],[1659,-2401],[1820,-2428],[1991,-2455],[2173,-2484],[2371,-2514],[2583,-2545],[2808,-2570],[3040,-2582],[3271,-2571],[3495,-2535],[3704,-2472],[3894,-2381],[4047,-2253],[4154,-2092],[4245,-1920],[4327,-1745],[4396,-1564],[4447,-1376],[4468,-1181],[4447,-976],[4439,-782],[4495,-608],[4541,-430],[4576,-250],[4603,-68],[4619,115]],"lakes":[[-1254,1433,287]],"kind":"peanut","bounds":[-3944,-2702,4744,3356],"zones":[{"id":"normal1","n":"齒輪外廊","x":-1960,"z":700,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"擺鐘路徑","x":-700,"z":1960,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"機關聚落","x":-420,"z":-1540,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"維修營地","x":420,"z":560,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"發條大廳","x":1960,"z":700,"r":780,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"時鐘核心","x":2520,"z":2100,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"鐘塔狩獵場","x":2800,"z":-1260,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":420,"z":560,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":136,"elite":true,"x":-700,"z":1960,"area":"擺鐘路徑"},{"id":"swarm","n":"發條大廳怪物入侵","t":"chime","count":6,"lv":138,"elite":false,"x":1960,"z":700,"area":"發條大廳"},{"id":"rare","n":"時鐘核心稀有守衛","t":"windup","count":1,"lv":139,"elite":true,"x":2520,"z":2100,"area":"時鐘核心"}]},{"id":33,"n":"糖霜幻境","lv":[140,150],"theme":"candy","mobs":["gummy","cupcake"],"boss":{"t":"cupcake","n":"甜點貓女王","s":2.4,"x":2660,"z":-1260,"lv":152,"fixed":false},"start":[-3098,300],"portals":[{"k":"town","x":-3428,"z":-426,"n":"霓虹貓街"},{"k":"go","to":32,"x":-3494,"z":1026,"n":"機關鐘塔"},{"k":"go","to":34,"x":4360,"z":300,"n":"極光冰原"},{"k":"warp","id":"camp0","to":"return0","n":"南西側遠端捷徑","x":1085,"z":713},{"k":"warp","id":"return0","to":"camp0","n":"返回甜點營地","x":-1540,"z":2240},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":707,"z":905},{"k":"warp","id":"return1","to":"camp1","n":"返回甜點營地","x":3640,"z":700},{"k":"warp","id":"camp2","to":"return2","n":"糖心秘境捷徑","x":729,"z":482},{"k":"warp","id":"return2","to":"camp2","n":"返回甜點營地","x":3080,"z":2380}],"lm":[[631,-994,1.1],[1287,2397,0.85]],"nests":[{"x":-1540,"z":560,"r":155,"n":2,"lv":142,"t":"gummy"},{"x":-1260,"z":0,"r":155,"n":2,"lv":142,"t":"cupcake"},{"x":-1820,"z":-140,"r":155,"n":2,"lv":142,"t":"gummy"},{"x":-1120,"z":560,"r":155,"n":2,"lv":142,"t":"cupcake"},{"x":-1260,"z":-420,"r":155,"n":2,"lv":142,"t":"gummy"},{"x":-1820,"z":280,"r":155,"n":2,"lv":142,"t":"cupcake"},{"x":-1120,"z":1680,"r":155,"n":2,"lv":143,"t":"cupcake"},{"x":-140,"z":1960,"r":155,"n":2,"lv":143,"t":"gummy"},{"x":-1400,"z":1400,"r":155,"n":2,"lv":143,"t":"cupcake"},{"x":-700,"z":1820,"r":155,"n":2,"lv":143,"t":"gummy"},{"x":0,"z":1540,"r":155,"n":2,"lv":143,"t":"cupcake"},{"x":-840,"z":-1120,"r":155,"n":4,"lv":145,"t":"gummy"},{"x":-1260,"z":-1540,"r":155,"n":4,"lv":145,"t":"cupcake"},{"x":-420,"z":-1540,"r":155,"n":4,"lv":145,"t":"gummy"},{"x":-700,"z":-1820,"r":155,"n":4,"lv":145,"t":"cupcake"},{"x":-420,"z":-1120,"r":155,"n":3,"lv":145,"t":"gummy"},{"x":-1260,"z":-1120,"r":155,"n":3,"lv":145,"t":"cupcake"},{"x":-1120,"z":-1960,"r":155,"n":3,"lv":145,"t":"gummy"},{"x":2380,"z":560,"r":155,"n":4,"lv":147,"t":"cupcake"},{"x":1820,"z":1120,"r":155,"n":4,"lv":147,"t":"gummy"},{"x":2100,"z":280,"r":155,"n":4,"lv":147,"t":"cupcake"},{"x":2240,"z":980,"r":155,"n":4,"lv":147,"t":"gummy"},{"x":2660,"z":280,"r":155,"n":3,"lv":147,"t":"cupcake"},{"x":2100,"z":1400,"r":155,"n":4,"lv":147,"t":"gummy"},{"x":1680,"z":280,"r":155,"n":4,"lv":147,"t":"cupcake"},{"x":2800,"z":1960,"r":155,"n":2,"lv":149,"t":"gummy"},{"x":2520,"z":2380,"r":110,"n":1,"lv":149,"t":"cupcake","elite":true,"name":"糖心秘境菁英","s":1.35,"respawn":75000},{"x":2660,"z":1540,"r":155,"n":2,"lv":149,"t":"gummy"},{"x":2100,"z":2240,"r":155,"n":2,"lv":149,"t":"cupcake"},{"x":3080,"z":1400,"r":110,"n":1,"lv":149,"t":"gummy","elite":true,"name":"糖心秘境守衛","s":1.35,"respawn":75000},{"x":2520,"z":2800,"r":155,"n":2,"lv":149,"t":"cupcake"},{"x":3080,"z":-1960,"r":155,"n":2,"lv":150,"t":"cupcake"},{"x":2940,"z":-560,"r":155,"n":2,"lv":150,"t":"gummy"},{"x":2380,"z":-1960,"r":155,"n":2,"lv":150,"t":"cupcake"},{"t":"gummy","lv":150,"x":2940,"z":-1260,"r":135,"n":3},{"t":"cupcake","lv":150,"x":2380,"z":-980,"r":135,"n":3},{"t":"gummy","lv":150,"x":2660,"z":-1540,"r":135,"n":3}],"shape":[[4624,300],[4619,485],[4603,668],[4576,850],[4541,1030],[4495,1208],[4439,1382],[4381,1555],[4324,1728],[4262,1900],[4190,2067],[4096,2223],[3975,2363],[3823,2481],[3646,2573],[3464,2651],[3296,2730],[3148,2819],[3022,2922],[2915,3044],[2820,3184],[2728,3335],[2632,3486],[2520,3629],[2391,3748],[2243,3839],[2076,3897],[1901,3923],[1720,3925],[1539,3913],[1364,3896],[1195,3884],[1031,3881],[873,3892],[715,3910],[558,3931],[400,3948],[240,3955],[81,3948],[-78,3927],[-234,3896],[-389,3861],[-545,3828],[-705,3803],[-870,3789],[-1043,3782],[-1222,3778],[-1406,3768],[-1587,3741],[-1761,3691],[-1918,3611],[-2055,3500],[-2169,3361],[-2261,3205],[-2340,3040],[-2414,2879],[-2495,2729],[-2590,2594],[-2718,2483],[-2879,2390],[-3045,2289],[-3202,2176],[-3338,2044],[-3446,1893],[-3527,1730],[-3585,1557],[-3639,1382],[-3695,1208],[-3741,1030],[-3776,850],[-3803,668],[-3819,485],[-3824,300],[-3819,115],[-3803,-68],[-3776,-250],[-3741,-430],[-3695,-608],[-3639,-782],[-3567,-951],[-3476,-1110],[-3370,-1262],[-3260,-1407],[-3155,-1551],[-3061,-1698],[-2979,-1853],[-2907,-2015],[-2827,-2176],[-2722,-2319],[-2583,-2434],[-2412,-2512],[-2210,-2547],[-1984,-2542],[-1748,-2498],[-1509,-2426],[-1280,-2337],[-1068,-2244],[-876,-2153],[-705,-2069],[-550,-1995],[-410,-1928],[-282,-1863],[-162,-1796],[-49,-1724],[57,-1646],[154,-1566],[243,-1495],[323,-1440],[400,-1411],[475,-1416],[553,-1457],[642,-1531],[741,-1631],[854,-1746],[979,-1863],[1117,-1973],[1261,-2065],[1410,-2137],[1560,-2188],[1713,-2224],[1873,-2250],[2041,-2275],[2223,-2303],[2421,-2333],[2635,-2364],[2862,-2386],[3093,-2393],[3317,-2373],[3523,-2322],[3701,-2233],[3835,-2105],[3923,-1944],[3989,-1772],[4048,-1599],[4112,-1431],[4187,-1268],[4273,-1110],[4363,-949],[4439,-782],[4495,-608],[4541,-430],[4576,-250],[4603,-68],[4619,115]],"lakes":[[3231,1877,216],[-623,2438,385]],"kind":"bayN","bounds":[-3944,-2667,4744,4075],"zones":[{"id":"normal1","n":"糖果原野","x":-1680,"z":140,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"奶霜小徑","x":-700,"z":1680,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"軟糖聚落","x":-840,"z":-1540,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"甜點營地","x":840,"z":700,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"蛋糕花田","x":2100,"z":700,"r":655,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"糖心秘境","x":2660,"z":2100,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"糖霜狩獵場","x":2660,"z":-1260,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":840,"z":700,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":146,"elite":true,"x":-840,"z":1680,"area":"奶霜小徑"},{"id":"swarm","n":"蛋糕花田怪物入侵","t":"cupcake","count":6,"lv":148,"elite":false,"x":2100,"z":700,"area":"蛋糕花田"},{"id":"rare","n":"糖心秘境稀有守衛","t":"gummy","count":1,"lv":149,"elite":true,"x":2660,"z":2100,"area":"糖心秘境"}]},{"id":34,"n":"極光冰原","lv":[150,160],"theme":"aurora","mobs":["seal","aurorafox"],"boss":{"t":"aurorafox","n":"極光九尾狐","s":2.2,"x":2520,"z":1680,"lv":162,"fixed":false},"start":[-3098,300],"portals":[{"k":"town","x":-3428,"z":-426,"n":"霓虹貓街"},{"k":"go","to":33,"x":-3494,"z":1026,"n":"糖霜幻境"},{"k":"go","to":35,"x":4360,"z":300,"n":"龍骨峽谷"},{"k":"warp","id":"camp0","to":"return0","n":"極光小徑捷徑","x":1084,"z":261},{"k":"warp","id":"return0","to":"camp0","n":"返回極光營地","x":-840,"z":-2100},{"k":"warp","id":"camp1","to":"return1","n":"北東側遠端捷徑","x":735,"z":501},{"k":"warp","id":"return1","to":"camp1","n":"返回極光營地","x":3360,"z":-980},{"k":"warp","id":"camp2","to":"return2","n":"極光秘境捷徑","x":701,"z":78},{"k":"warp","id":"return2","to":"camp2","n":"返回極光營地","x":2520,"z":-2380}],"lm":[[425,-2213,1.1],[853,2277,0.85]],"nests":[{"x":-1680,"z":700,"r":155,"n":3,"lv":152,"t":"seal"},{"x":-1820,"z":1120,"r":155,"n":3,"lv":152,"t":"aurorafox"},{"x":-2240,"z":560,"r":155,"n":3,"lv":152,"t":"seal"},{"x":-1400,"z":420,"r":155,"n":3,"lv":152,"t":"aurorafox"},{"x":-2100,"z":1400,"r":155,"n":3,"lv":152,"t":"seal"},{"x":-1400,"z":1120,"r":155,"n":3,"lv":152,"t":"aurorafox"},{"x":-140,"z":-1680,"r":155,"n":3,"lv":153,"t":"aurorafox"},{"x":-560,"z":-1120,"r":155,"n":3,"lv":153,"t":"seal"},{"x":140,"z":-840,"r":155,"n":3,"lv":153,"t":"aurorafox"},{"x":-840,"z":-840,"r":155,"n":3,"lv":153,"t":"seal"},{"x":-560,"z":-1680,"r":155,"n":3,"lv":153,"t":"aurorafox"},{"x":-700,"z":2100,"r":155,"n":5,"lv":155,"t":"seal"},{"x":-140,"z":1820,"r":155,"n":4,"lv":155,"t":"aurorafox"},{"x":0,"z":2240,"r":155,"n":5,"lv":155,"t":"seal"},{"x":-980,"z":2380,"r":155,"n":4,"lv":155,"t":"aurorafox"},{"x":-700,"z":2660,"r":155,"n":4,"lv":155,"t":"seal"},{"x":-1120,"z":1960,"r":155,"n":4,"lv":155,"t":"aurorafox"},{"x":-420,"z":2380,"r":155,"n":5,"lv":155,"t":"seal"},{"x":2100,"z":-560,"r":155,"n":4,"lv":157,"t":"aurorafox"},{"x":1680,"z":-560,"r":155,"n":4,"lv":157,"t":"seal"},{"x":2380,"z":-280,"r":155,"n":4,"lv":157,"t":"aurorafox"},{"x":1260,"z":-560,"r":155,"n":4,"lv":157,"t":"seal"},{"x":1960,"z":140,"r":155,"n":5,"lv":157,"t":"aurorafox"},{"x":1820,"z":-980,"r":155,"n":4,"lv":157,"t":"seal"},{"x":1400,"z":-980,"r":155,"n":4,"lv":157,"t":"aurorafox"},{"x":2520,"z":-1960,"r":155,"n":3,"lv":159,"t":"seal"},{"x":1960,"z":-1540,"r":110,"n":1,"lv":159,"t":"aurorafox","elite":true,"name":"極光秘境菁英","s":1.35,"respawn":75000},{"x":2520,"z":-980,"r":155,"n":3,"lv":159,"t":"seal"},{"x":2940,"z":-1540,"r":155,"n":3,"lv":159,"t":"aurorafox"},{"x":2520,"z":-1540,"r":110,"n":1,"lv":159,"t":"seal","elite":true,"name":"極光秘境守衛","s":1.35,"respawn":75000},{"x":2100,"z":-1960,"r":155,"n":3,"lv":159,"t":"aurorafox"},{"x":2240,"z":2380,"r":155,"n":3,"lv":160,"t":"aurorafox"},{"x":3220,"z":1960,"r":155,"n":3,"lv":160,"t":"seal"},{"x":3080,"z":1120,"r":155,"n":3,"lv":160,"t":"aurorafox"},{"t":"seal","lv":160,"x":2800,"z":1680,"r":135,"n":3},{"t":"aurorafox","lv":160,"x":2240,"z":1960,"r":135,"n":3},{"t":"seal","lv":160,"x":2520,"z":1400,"r":135,"n":3}],"shape":[[4624,300],[4619,485],[4603,668],[4576,850],[4541,1030],[4495,1208],[4439,1382],[4398,1561],[4338,1734],[4235,1888],[4093,2023],[3915,2130],[3705,2209],[3466,2254],[3208,2265],[2981,2280],[2804,2317],[2657,2368],[2545,2445],[2470,2559],[2428,2717],[2410,2920],[2406,3166],[2400,3439],[2377,3724],[2327,4003],[2244,4253],[2124,4461],[1969,4612],[1789,4704],[1588,4735],[1378,4714],[1167,4652],[961,4558],[763,4443],[576,4314],[400,4176],[238,4029],[87,3876],[-50,3719],[-174,3559],[-288,3405],[-395,3265],[-498,3147],[-606,3064],[-727,3021],[-869,3021],[-1036,3060],[-1234,3129],[-1457,3216],[-1704,3304],[-1961,3377],[-2220,3423],[-2468,3431],[-2698,3398],[-2904,3327],[-3083,3222],[-3239,3092],[-3350,2925],[-3413,2729],[-3465,2532],[-3509,2334],[-3540,2137],[-3564,1942],[-3580,1748],[-3597,1561],[-3639,1382],[-3695,1208],[-3741,1030],[-3776,850],[-3803,668],[-3819,485],[-3824,300],[-3819,115],[-3803,-68],[-3776,-250],[-3741,-430],[-3695,-608],[-3639,-782],[-3549,-945],[-3462,-1106],[-3400,-1275],[-3362,-1454],[-3345,-1650],[-3346,-1863],[-3363,-2097],[-3388,-2353],[-3371,-2593],[-3293,-2799],[-3177,-2978],[-3017,-3117],[-2814,-3209],[-2571,-3242],[-2298,-3216],[-2008,-3137],[-1713,-3017],[-1432,-2873],[-1175,-2724],[-948,-2591],[-755,-2489],[-594,-2431],[-458,-2423],[-341,-2461],[-230,-2542],[-121,-2654],[-7,-2785],[118,-2927],[252,-3073],[400,-3216],[560,-3358],[731,-3494],[916,-3624],[1113,-3746],[1320,-3851],[1534,-3932],[1749,-3978],[1958,-3979],[2152,-3929],[2323,-3824],[2466,-3668],[2575,-3469],[2656,-3240],[2710,-2999],[2748,-2760],[2780,-2535],[2816,-2336],[2864,-2164],[2930,-2019],[3015,-1894],[3113,-1782],[3246,-1693],[3416,-1622],[3586,-1539],[3753,-1445],[3915,-1339],[4072,-1221],[4220,-1090],[4351,-946],[4439,-782],[4495,-608],[4541,-430],[4576,-250],[4603,-68],[4619,115]],"lakes":[[-2744,-1007,300],[-1063,-1523,299]],"kind":"star","bounds":[-3944,-4099,4744,4855],"zones":[{"id":"normal1","n":"冰原外圍","x":-1960,"z":700,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"極光小徑","x":-420,"z":-1400,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"海豹群落","x":-420,"z":2240,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"極光營地","x":840,"z":280,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"霜雪谷地","x":1960,"z":-280,"r":651,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"極光秘境","x":2520,"z":-1540,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"冰狐狩獵場","x":2520,"z":1680,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":840,"z":280,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":156,"elite":true,"x":-420,"z":-1400,"area":"極光小徑"},{"id":"swarm","n":"霜雪谷地怪物入侵","t":"aurorafox","count":6,"lv":158,"elite":false,"x":1960,"z":-420,"area":"霜雪谷地"},{"id":"rare","n":"極光秘境稀有守衛","t":"seal","count":1,"lv":159,"elite":true,"x":2520,"z":-1540,"area":"極光秘境"}]},{"id":35,"n":"龍骨峽谷","lv":[160,170],"theme":"dragon","mobs":["drake","bonecat"],"boss":{"t":"drake","n":"峽谷龍王","s":2.5,"x":2940,"z":-1260,"lv":172,"fixed":false},"start":[-3098,300],"portals":[{"k":"town","x":-3428,"z":-426,"n":"霓虹貓街"},{"k":"go","to":34,"x":-3494,"z":1026,"n":"極光冰原"},{"k":"go","to":36,"x":4360,"z":300,"n":"深淵迴廊"},{"k":"warp","id":"camp0","to":"return0","n":"南西側遠端捷徑","x":804,"z":543},{"k":"warp","id":"return0","to":"camp0","n":"返回峽谷營地","x":-1120,"z":2800},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":452,"z":780},{"k":"warp","id":"return1","to":"camp1","n":"返回峽谷營地","x":3360,"z":980},{"k":"warp","id":"camp2","to":"return2","n":"古龍秘境捷徑","x":423,"z":357},{"k":"warp","id":"return2","to":"camp2","n":"返回峽谷營地","x":2940,"z":2660}],"lm":[[913,-1976,1.1],[890,2391,0.85]],"nests":[{"x":-2100,"z":980,"r":155,"n":3,"lv":162,"t":"drake"},{"x":-2240,"z":140,"r":155,"n":3,"lv":162,"t":"bonecat"},{"x":-1400,"z":560,"r":155,"n":3,"lv":162,"t":"drake"},{"x":-1820,"z":140,"r":155,"n":3,"lv":162,"t":"bonecat"},{"x":-1680,"z":840,"r":155,"n":3,"lv":162,"t":"drake"},{"x":-2240,"z":560,"r":155,"n":3,"lv":162,"t":"bonecat"},{"x":-840,"z":2240,"r":155,"n":3,"lv":163,"t":"bonecat"},{"x":-280,"z":2380,"r":155,"n":3,"lv":163,"t":"drake"},{"x":-700,"z":1680,"r":155,"n":3,"lv":163,"t":"bonecat"},{"x":-1120,"z":1960,"r":155,"n":3,"lv":163,"t":"drake"},{"x":-280,"z":1260,"r":155,"n":3,"lv":163,"t":"bonecat"},{"x":-840,"z":-1540,"r":155,"n":4,"lv":165,"t":"drake"},{"x":-560,"z":-1120,"r":155,"n":5,"lv":165,"t":"bonecat"},{"x":-560,"z":-1820,"r":155,"n":4,"lv":165,"t":"drake"},{"x":0,"z":-1260,"r":155,"n":4,"lv":165,"t":"bonecat"},{"x":-140,"z":-1680,"r":155,"n":4,"lv":165,"t":"drake"},{"x":-420,"z":-700,"r":155,"n":5,"lv":165,"t":"bonecat"},{"x":280,"z":-980,"r":155,"n":4,"lv":165,"t":"drake"},{"x":2240,"z":980,"r":155,"n":4,"lv":167,"t":"bonecat"},{"x":1820,"z":280,"r":155,"n":4,"lv":167,"t":"drake"},{"x":2520,"z":420,"r":155,"n":4,"lv":167,"t":"bonecat"},{"x":2100,"z":560,"r":155,"n":4,"lv":167,"t":"drake"},{"x":1400,"z":420,"r":155,"n":5,"lv":167,"t":"bonecat"},{"x":1820,"z":1120,"r":155,"n":4,"lv":167,"t":"drake"},{"x":2660,"z":980,"r":155,"n":5,"lv":167,"t":"bonecat"},{"x":2940,"z":2240,"r":155,"n":3,"lv":169,"t":"drake"},{"x":2940,"z":1820,"r":110,"n":1,"lv":169,"t":"bonecat","elite":true,"name":"古龍秘境菁英","s":1.35,"respawn":75000},{"x":2660,"z":2520,"r":155,"n":3,"lv":169,"t":"drake"},{"x":2380,"z":2240,"r":155,"n":3,"lv":169,"t":"bonecat"},{"x":2660,"z":1540,"r":110,"n":1,"lv":169,"t":"drake","elite":true,"name":"古龍秘境守衛","s":1.35,"respawn":75000},{"x":3220,"z":2520,"r":155,"n":3,"lv":169,"t":"bonecat"},{"x":3640,"z":-1540,"r":155,"n":3,"lv":170,"t":"bonecat"},{"x":3220,"z":-1960,"r":155,"n":3,"lv":170,"t":"drake"},{"x":2800,"z":-2100,"r":155,"n":3,"lv":170,"t":"bonecat"},{"t":"drake","lv":170,"x":3220,"z":-1260,"r":135,"n":3},{"t":"bonecat","lv":170,"x":2660,"z":-980,"r":135,"n":3},{"t":"drake","lv":170,"x":2940,"z":-1540,"r":135,"n":3}],"shape":[[4624,300],[4619,485],[4603,668],[4576,850],[4541,1030],[4495,1208],[4439,1382],[4443,1575],[4529,1803],[4641,2057],[4759,2333],[4856,2619],[4909,2903],[4903,3168],[4830,3402],[4621,3539],[4334,3601],[4043,3638],[3759,3659],[3484,3665],[3218,3658],[2965,3642],[2722,3617],[2495,3587],[2282,3562],[2090,3546],[1915,3551],[1760,3582],[1616,3641],[1480,3727],[1345,3830],[1207,3939],[1060,4041],[903,4123],[739,4173],[570,4189],[400,4172],[232,4124],[71,4061],[-86,3989],[-239,3921],[-389,3863],[-542,3816],[-698,3782],[-857,3752],[-1018,3721],[-1177,3682],[-1333,3630],[-1485,3564],[-1630,3486],[-1771,3401],[-1911,3314],[-2057,3228],[-2211,3149],[-2375,3075],[-2548,3001],[-2724,2922],[-2897,2830],[-3047,2713],[-3156,2565],[-3238,2400],[-3300,2226],[-3354,2050],[-3411,1879],[-3478,1712],[-3561,1549],[-3639,1382],[-3695,1208],[-3741,1030],[-3776,850],[-3803,668],[-3819,485],[-3824,300],[-3819,115],[-3803,-68],[-3776,-250],[-3741,-430],[-3695,-608],[-3639,-782],[-3576,-954],[-3501,-1120],[-3415,-1280],[-3322,-1436],[-3226,-1588],[-3124,-1735],[-3016,-1877],[-2896,-2007],[-2765,-2129],[-2631,-2244],[-2501,-2358],[-2385,-2485],[-2289,-2634],[-2216,-2818],[-2165,-3042],[-2125,-3306],[-2087,-3603],[-2034,-3915],[-1952,-4217],[-1766,-4346],[-1525,-4346],[-1291,-4346],[-1065,-4346],[-845,-4346],[-630,-4346],[-420,-4346],[-195,-4217],[22,-4014],[219,-3838],[400,-3702],[570,-3609],[737,-3548],[902,-3511],[1067,-3484],[1233,-3454],[1395,-3414],[1555,-3363],[1711,-3301],[1864,-3234],[2016,-3165],[2169,-3098],[2325,-3034],[2483,-2971],[2643,-2902],[2797,-2824],[2942,-2731],[3074,-2619],[3188,-2488],[3287,-2345],[3373,-2195],[3454,-2044],[3550,-1906],[3674,-1786],[3814,-1671],[3960,-1553],[4101,-1427],[4225,-1284],[4322,-1127],[4388,-957],[4439,-782],[4495,-608],[4541,-430],[4576,-250],[4603,-68],[4619,115]],"lakes":[[-1074,-798,389]],"kind":"twin","bounds":[-3944,-4466,5029,4309],"zones":[{"id":"normal1","n":"碎骨山坡","x":-1960,"z":560,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"龍骨古道","x":-560,"z":1960,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"骨獸群落","x":-420,"z":-1540,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"峽谷營地","x":560,"z":560,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"飛龍巢區","x":2100,"z":700,"r":780,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"古龍秘境","x":2660,"z":2100,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"龍骨狩獵場","x":2940,"z":-1260,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":560,"z":560,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":166,"elite":true,"x":-560,"z":1960,"area":"龍骨古道"},{"id":"swarm","n":"飛龍巢區怪物入侵","t":"bonecat","count":6,"lv":168,"elite":false,"x":2100,"z":700,"area":"飛龍巢區"},{"id":"rare","n":"古龍秘境稀有守衛","t":"drake","count":1,"lv":169,"elite":true,"x":2660,"z":2100,"area":"古龍秘境"}]},{"id":36,"n":"深淵迴廊","lv":[170,180],"theme":"abyss","mobs":["eye","tentacle"],"boss":{"t":"tentacle","n":"深淵凝視者","s":2.4,"x":2660,"z":-1260,"lv":182,"fixed":false},"start":[-3098,300],"portals":[{"k":"town","x":-3428,"z":-426,"n":"霓虹貓街"},{"k":"go","to":35,"x":-3494,"z":1026,"n":"龍骨峽谷"},{"k":"go","to":37,"x":4360,"z":300,"n":"虛空裂隙"},{"k":"warp","id":"camp0","to":"return0","n":"幽眼小徑捷徑","x":385,"z":274},{"k":"warp","id":"return0","to":"camp0","n":"返回微光營地","x":-1540,"z":2660},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":23,"z":495},{"k":"warp","id":"return1","to":"camp1","n":"返回微光營地","x":2940,"z":840},{"k":"warp","id":"camp2","to":"return2","n":"深淵秘境捷徑","x":12,"z":71},{"k":"warp","id":"return2","to":"camp2","n":"返回微光營地","x":1680,"z":2660}],"lm":[[680,-2215,1.1],[1282,2258,0.85]],"nests":[{"x":-2100,"z":560,"r":155,"n":3,"lv":172,"t":"eye"},{"x":-1820,"z":280,"r":155,"n":3,"lv":172,"t":"tentacle"},{"x":-2380,"z":140,"r":155,"n":3,"lv":172,"t":"eye"},{"x":-1540,"z":0,"r":155,"n":2,"lv":172,"t":"tentacle"},{"x":-1680,"z":700,"r":155,"n":3,"lv":172,"t":"eye"},{"x":-2660,"z":420,"r":155,"n":3,"lv":172,"t":"tentacle"},{"x":-840,"z":1260,"r":155,"n":3,"lv":173,"t":"tentacle"},{"x":-700,"z":2240,"r":155,"n":3,"lv":173,"t":"eye"},{"x":-1120,"z":2380,"r":155,"n":3,"lv":173,"t":"tentacle"},{"x":-1260,"z":1540,"r":155,"n":2,"lv":173,"t":"eye"},{"x":-1540,"z":2240,"r":155,"n":3,"lv":173,"t":"tentacle"},{"x":-1120,"z":-1540,"r":155,"n":4,"lv":175,"t":"eye"},{"x":-700,"z":-1120,"r":155,"n":4,"lv":175,"t":"tentacle"},{"x":-140,"z":-1540,"r":155,"n":4,"lv":175,"t":"eye"},{"x":-1120,"z":-1120,"r":155,"n":4,"lv":175,"t":"tentacle"},{"x":-420,"z":-1960,"r":155,"n":4,"lv":175,"t":"eye"},{"x":-1120,"z":-1960,"r":155,"n":4,"lv":175,"t":"tentacle"},{"x":-700,"z":-1540,"r":155,"n":4,"lv":175,"t":"eye"},{"x":2100,"z":420,"r":155,"n":4,"lv":177,"t":"tentacle"},{"x":1680,"z":980,"r":155,"n":4,"lv":177,"t":"eye"},{"x":2100,"z":980,"r":155,"n":4,"lv":177,"t":"tentacle"},{"x":2380,"z":700,"r":155,"n":4,"lv":177,"t":"eye"},{"x":1960,"z":1400,"r":155,"n":4,"lv":177,"t":"tentacle"},{"x":2380,"z":1260,"r":155,"n":4,"lv":177,"t":"eye"},{"x":1260,"z":980,"r":155,"n":4,"lv":177,"t":"tentacle"},{"x":2520,"z":2800,"r":155,"n":3,"lv":179,"t":"eye"},{"x":2100,"z":2660,"r":110,"n":1,"lv":179,"t":"tentacle","elite":true,"name":"深淵秘境菁英","s":1.35,"respawn":75000},{"x":2380,"z":2380,"r":155,"n":2,"lv":179,"t":"eye"},{"x":2800,"z":2520,"r":155,"n":2,"lv":179,"t":"tentacle"},{"x":2380,"z":1820,"r":110,"n":1,"lv":179,"t":"eye","elite":true,"name":"深淵秘境守衛","s":1.35,"respawn":75000},{"x":1820,"z":2380,"r":155,"n":2,"lv":179,"t":"tentacle"},{"x":3500,"z":-1120,"r":155,"n":2,"lv":180,"t":"tentacle"},{"x":3360,"z":-700,"r":155,"n":3,"lv":180,"t":"eye"},{"x":2940,"z":-560,"r":155,"n":2,"lv":180,"t":"tentacle"},{"t":"eye","lv":180,"x":2940,"z":-1260,"r":135,"n":3},{"t":"tentacle","lv":180,"x":2380,"z":-980,"r":135,"n":3},{"t":"eye","lv":180,"x":2660,"z":-1540,"r":135,"n":3}],"shape":[[4624,300],[4619,485],[4603,668],[4576,850],[4541,1030],[4495,1208],[4439,1382],[4446,1575],[4489,1789],[4507,2001],[4491,2207],[4442,2404],[4363,2588],[4260,2759],[4136,2916],[3963,3034],[3757,3117],[3540,3178],[3313,3213],[3077,3221],[2835,3203],[2598,3164],[2371,3116],[2161,3065],[1972,3023],[1806,2999],[1658,2998],[1526,3018],[1403,3057],[1286,3110],[1170,3171],[1051,3234],[929,3299],[804,3368],[675,3444],[541,3537],[400,3651],[247,3793],[81,3956],[-106,4140],[-310,4327],[-532,4506],[-767,4656],[-1007,4762],[-1242,4810],[-1463,4797],[-1662,4721],[-1832,4589],[-1975,4413],[-2090,4207],[-2181,3985],[-2255,3760],[-2317,3537],[-2369,3321],[-2414,3114],[-2451,2912],[-2476,2713],[-2488,2516],[-2511,2338],[-2574,2196],[-2665,2070],[-2789,1959],[-2944,1859],[-3123,1760],[-3317,1653],[-3509,1533],[-3639,1382],[-3695,1208],[-3741,1030],[-3776,850],[-3803,668],[-3819,485],[-3824,300],[-3819,115],[-3803,-68],[-3776,-250],[-3741,-430],[-3695,-608],[-3639,-782],[-3622,-969],[-3658,-1177],[-3710,-1403],[-3765,-1642],[-3799,-1886],[-3795,-2122],[-3736,-2335],[-3608,-2506],[-3371,-2593],[-3074,-2615],[-2775,-2608],[-2483,-2583],[-2210,-2547],[-1956,-2509],[-1725,-2469],[-1514,-2432],[-1319,-2397],[-1136,-2362],[-969,-2329],[-814,-2303],[-672,-2290],[-545,-2295],[-429,-2331],[-323,-2402],[-223,-2513],[-123,-2662],[-13,-2842],[108,-3040],[246,-3242],[400,-3430],[570,-3593],[751,-3719],[940,-3805],[1133,-3853],[1324,-3869],[1515,-3863],[1707,-3845],[1900,-3821],[2096,-3795],[2296,-3767],[2497,-3729],[2694,-3673],[2880,-3593],[3045,-3478],[3183,-3326],[3284,-3137],[3350,-2919],[3382,-2682],[3385,-2435],[3369,-2191],[3344,-1959],[3338,-1758],[3391,-1606],[3485,-1481],[3610,-1371],[3762,-1267],[3931,-1163],[4113,-1052],[4302,-930],[4439,-782],[4495,-608],[4541,-430],[4576,-250],[4603,-68],[4619,115]],"lakes":[[32,3180,292],[2880,2021,220],[1613,-802,265]],"kind":"lobes4","bounds":[-3944,-3989,4744,4930],"zones":[{"id":"normal1","n":"深淵外廊","x":-1960,"z":140,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"幽眼小徑","x":-1120,"z":1960,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"觸手聚落","x":-700,"z":-1540,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"微光營地","x":140,"z":280,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"黑潮廣場","x":1820,"z":700,"r":780,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"深淵秘境","x":2380,"z":2380,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"深淵狩獵場","x":2660,"z":-1260,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":140,"z":280,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":176,"elite":true,"x":-1120,"z":1960,"area":"幽眼小徑"},{"id":"swarm","n":"黑潮廣場怪物入侵","t":"tentacle","count":6,"lv":178,"elite":false,"x":1820,"z":700,"area":"黑潮廣場"},{"id":"rare","n":"深淵秘境稀有守衛","t":"eye","count":1,"lv":179,"elite":true,"x":2380,"z":2380,"area":"深淵秘境"}]},{"id":37,"n":"虛空裂隙","lv":[180,190],"theme":"rift","mobs":["voidling","shardbeast"],"boss":{"t":"shardbeast","n":"虛空貓帝","s":2.3,"x":2940,"z":1960,"lv":192,"fixed":false},"start":[-3098,300],"portals":[{"k":"town","x":-3428,"z":-426,"n":"霓虹貓街"},{"k":"go","to":36,"x":-3494,"z":1026,"n":"深淵迴廊"},{"k":"go","to":38,"x":4360,"z":300,"n":"天界貓宮"},{"k":"warp","id":"camp0","to":"return0","n":"北西側遠端捷徑","x":383,"z":29},{"k":"warp","id":"return0","to":"camp0","n":"返回穩定營地","x":-1400,"z":-2380},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":-7,"z":196},{"k":"warp","id":"return1","to":"camp1","n":"返回穩定營地","x":2940,"z":-280},{"k":"warp","id":"camp2","to":"return2","n":"異界秘境捷徑","x":44,"z":-225},{"k":"warp","id":"return2","to":"camp2","n":"返回穩定營地","x":3080,"z":-1960}],"lm":[[457,-1977,1.1],[1020,1938,0.85]],"nests":[{"x":-1540,"z":840,"r":155,"n":2,"lv":182,"t":"voidling"},{"x":-2100,"z":420,"r":155,"n":2,"lv":182,"t":"shardbeast"},{"x":-1400,"z":280,"r":155,"n":2,"lv":182,"t":"voidling"},{"x":-2100,"z":840,"r":155,"n":2,"lv":182,"t":"shardbeast"},{"x":-1820,"z":140,"r":155,"n":2,"lv":182,"t":"voidling"},{"x":-1820,"z":1120,"r":155,"n":2,"lv":182,"t":"shardbeast"},{"x":-280,"z":-1540,"r":155,"n":2,"lv":183,"t":"shardbeast"},{"x":-1260,"z":-1540,"r":155,"n":2,"lv":183,"t":"voidling"},{"x":-980,"z":-1820,"r":155,"n":2,"lv":183,"t":"shardbeast"},{"x":-280,"z":-840,"r":155,"n":2,"lv":183,"t":"voidling"},{"x":-840,"z":-840,"r":155,"n":2,"lv":183,"t":"shardbeast"},{"x":-560,"z":1680,"r":155,"n":4,"lv":185,"t":"voidling"},{"x":-980,"z":1960,"r":155,"n":4,"lv":185,"t":"shardbeast"},{"x":-700,"z":2520,"r":155,"n":4,"lv":185,"t":"voidling"},{"x":-1120,"z":2660,"r":155,"n":4,"lv":185,"t":"shardbeast"},{"x":-980,"z":1540,"r":155,"n":4,"lv":185,"t":"voidling"},{"x":-1260,"z":2240,"r":155,"n":4,"lv":185,"t":"shardbeast"},{"x":-280,"z":2380,"r":155,"n":4,"lv":185,"t":"voidling"},{"x":1260,"z":140,"r":155,"n":4,"lv":187,"t":"shardbeast"},{"x":2380,"z":140,"r":155,"n":4,"lv":187,"t":"voidling"},{"x":1820,"z":140,"r":155,"n":4,"lv":187,"t":"shardbeast"},{"x":1680,"z":-560,"r":155,"n":4,"lv":187,"t":"voidling"},{"x":2660,"z":-140,"r":155,"n":4,"lv":187,"t":"shardbeast"},{"x":2240,"z":-280,"r":155,"n":4,"lv":187,"t":"voidling"},{"x":1540,"z":420,"r":155,"n":4,"lv":187,"t":"shardbeast"},{"x":2660,"z":-1400,"r":155,"n":2,"lv":189,"t":"voidling"},{"x":2100,"z":-840,"r":110,"n":1,"lv":189,"t":"shardbeast","elite":true,"name":"異界秘境菁英","s":1.35,"respawn":75000},{"x":2800,"z":-1820,"r":155,"n":2,"lv":189,"t":"voidling"},{"x":2240,"z":-1820,"r":155,"n":2,"lv":189,"t":"shardbeast"},{"x":1960,"z":-1540,"r":110,"n":1,"lv":189,"t":"voidling","elite":true,"name":"異界秘境守衛","s":1.35,"respawn":75000},{"x":2520,"z":-2100,"r":155,"n":2,"lv":189,"t":"shardbeast"},{"x":2660,"z":2660,"r":155,"n":2,"lv":190,"t":"shardbeast"},{"x":2240,"z":2240,"r":155,"n":2,"lv":190,"t":"voidling"},{"x":2240,"z":1680,"r":155,"n":2,"lv":190,"t":"shardbeast"},{"t":"voidling","lv":190,"x":3220,"z":1960,"r":135,"n":3},{"t":"shardbeast","lv":190,"x":2660,"z":2240,"r":135,"n":3},{"t":"voidling","lv":190,"x":2940,"z":1680,"r":135,"n":3}],"shape":[[4624,300],[4619,485],[4603,668],[4576,850],[4541,1030],[4495,1208],[4439,1382],[4364,1550],[4261,1706],[4146,1852],[4033,1994],[3930,2137],[3837,2285],[3755,2437],[3671,2590],[3573,2735],[3451,2859],[3300,2958],[3128,3028],[2941,3073],[2744,3094],[2548,3098],[2351,3087],[2160,3061],[1971,3022],[1786,2964],[1604,2883],[1426,2776],[1254,2646],[1092,2495],[944,2331],[814,2170],[705,2028],[613,1917],[536,1852],[467,1840],[400,1880],[327,1967],[244,2087],[147,2226],[36,2367],[-87,2495],[-216,2602],[-351,2683],[-487,2739],[-626,2778],[-768,2805],[-917,2830],[-1077,2859],[-1251,2891],[-1439,2925],[-1638,2956],[-1844,2974],[-2050,2973],[-2248,2948],[-2431,2895],[-2598,2816],[-2747,2714],[-2882,2598],[-3007,2470],[-3124,2335],[-3238,2194],[-3345,2046],[-3440,1891],[-3519,1727],[-3582,1555],[-3639,1382],[-3695,1208],[-3741,1030],[-3776,850],[-3803,668],[-3819,485],[-3824,300],[-3819,115],[-3803,-68],[-3776,-250],[-3741,-430],[-3695,-608],[-3639,-782],[-3584,-957],[-3539,-1134],[-3486,-1310],[-3417,-1479],[-3321,-1638],[-3197,-1776],[-3047,-1896],[-2882,-1998],[-2718,-2092],[-2567,-2190],[-2431,-2294],[-2305,-2405],[-2183,-2518],[-2059,-2630],[-1928,-2735],[-1790,-2827],[-1642,-2905],[-1488,-2970],[-1332,-3028],[-1177,-3083],[-1026,-3141],[-876,-3207],[-730,-3282],[-581,-3360],[-428,-3436],[-271,-3499],[-106,-3540],[63,-3552],[232,-3531],[400,-3479],[562,-3404],[717,-3317],[865,-3232],[1010,-3160],[1156,-3112],[1308,-3091],[1471,-3094],[1643,-3115],[1826,-3141],[2013,-3160],[2202,-3160],[2383,-3133],[2550,-3075],[2702,-2988],[2838,-2877],[2959,-2751],[3074,-2619],[3185,-2485],[3300,-2357],[3420,-2233],[3544,-2113],[3671,-1990],[3795,-1863],[3910,-1726],[4012,-1580],[4105,-1428],[4194,-1271],[4279,-1112],[4365,-950],[4439,-782],[4495,-608],[4541,-430],[4576,-250],[4603,-68],[4619,115]],"lakes":[[2707,-831,272]],"kind":"bayS","bounds":[-3944,-3672,4744,3218],"zones":[{"id":"normal1","n":"裂隙外圍","x":-1680,"z":560,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"虛空小徑","x":-700,"z":-1400,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"裂隙獸群","x":-700,"z":2240,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"穩定營地","x":140,"z":0,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"虛空聚落","x":1960,"z":-140,"r":780,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"異界秘境","x":2520,"z":-1540,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"虛空狩獵場","x":2940,"z":1960,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":140,"z":0,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":186,"elite":true,"x":-840,"z":-1400,"area":"虛空小徑"},{"id":"swarm","n":"虛空聚落怪物入侵","t":"shardbeast","count":6,"lv":188,"elite":false,"x":1960,"z":-140,"area":"虛空聚落"},{"id":"rare","n":"異界秘境稀有守衛","t":"voidling","count":1,"lv":189,"elite":true,"x":2520,"z":-1540,"area":"異界秘境"}]},{"id":38,"n":"天界貓宮","lv":[190,200],"theme":"heaven","mobs":["cherub","seraph"],"boss":{"t":"seraph","n":"天界貓神","s":2.4,"x":2520,"z":1540,"lv":202,"fixed":false},"start":[-3098,300],"portals":[{"k":"town","x":-3428,"z":-426,"n":"霓虹貓街"},{"k":"go","to":37,"x":-3494,"z":1026,"n":"虛空裂隙"},{"k":"warp","id":"camp0","to":"return0","n":"北西側遠端捷徑","x":385,"z":126},{"k":"warp","id":"return0","to":"camp0","n":"返回聖光營地","x":-1540,"z":-2100},{"k":"warp","id":"camp1","to":"return1","n":"東側遠端捷徑","x":30,"z":359},{"k":"warp","id":"return1","to":"camp1","n":"返回聖光營地","x":2940,"z":-420},{"k":"warp","id":"camp2","to":"return2","n":"聖域秘境捷徑","x":5,"z":-65},{"k":"warp","id":"return2","to":"camp2","n":"返回聖光營地","x":2520,"z":-2100}],"lm":[[475,-2226,1.1],[968,2314,0.85]],"nests":[{"x":-1540,"z":280,"r":155,"n":3,"lv":192,"t":"cherub"},{"x":-2100,"z":840,"r":155,"n":2,"lv":192,"t":"seraph"},{"x":-1260,"z":0,"r":155,"n":2,"lv":192,"t":"cherub"},{"x":-1820,"z":560,"r":155,"n":2,"lv":192,"t":"seraph"},{"x":-1680,"z":980,"r":155,"n":3,"lv":192,"t":"cherub"},{"x":-1400,"z":700,"r":155,"n":3,"lv":192,"t":"seraph"},{"x":-1400,"z":-1540,"r":155,"n":2,"lv":193,"t":"seraph"},{"x":-980,"z":-1680,"r":155,"n":3,"lv":193,"t":"cherub"},{"x":-560,"z":-1400,"r":155,"n":3,"lv":193,"t":"seraph"},{"x":-140,"z":-1260,"r":155,"n":3,"lv":193,"t":"cherub"},{"x":-560,"z":-1820,"r":155,"n":3,"lv":193,"t":"seraph"},{"x":-700,"z":1680,"r":155,"n":4,"lv":195,"t":"cherub"},{"x":-280,"z":1680,"r":155,"n":4,"lv":195,"t":"seraph"},{"x":-280,"z":2800,"r":155,"n":4,"lv":195,"t":"cherub"},{"x":-280,"z":2240,"r":155,"n":4,"lv":195,"t":"seraph"},{"x":0,"z":1960,"r":155,"n":4,"lv":195,"t":"cherub"},{"x":-560,"z":2520,"r":155,"n":4,"lv":195,"t":"seraph"},{"x":-700,"z":2100,"r":155,"n":4,"lv":195,"t":"cherub"},{"x":2240,"z":-420,"r":155,"n":4,"lv":197,"t":"seraph"},{"x":2240,"z":280,"r":155,"n":4,"lv":197,"t":"cherub"},{"x":1820,"z":-420,"r":155,"n":4,"lv":197,"t":"seraph"},{"x":2520,"z":0,"r":155,"n":4,"lv":197,"t":"cherub"},{"x":2520,"z":-700,"r":155,"n":4,"lv":197,"t":"seraph"},{"x":2100,"z":-840,"r":155,"n":4,"lv":197,"t":"cherub"},{"x":1820,"z":280,"r":155,"n":4,"lv":197,"t":"seraph"},{"x":2240,"z":-1820,"r":155,"n":3,"lv":199,"t":"cherub"},{"x":2660,"z":-1400,"r":110,"n":1,"lv":199,"t":"seraph","elite":true,"name":"聖域秘境菁英","s":1.35,"respawn":75000},{"x":2660,"z":-1820,"r":155,"n":2,"lv":199,"t":"cherub"},{"x":2800,"z":-980,"r":155,"n":2,"lv":199,"t":"seraph"},{"x":1820,"z":-1680,"r":110,"n":1,"lv":199,"t":"cherub","elite":true,"name":"聖域秘境守衛","s":1.35,"respawn":75000},{"x":3080,"z":-1820,"r":155,"n":3,"lv":199,"t":"seraph"},{"x":3080,"z":980,"r":155,"n":3,"lv":200,"t":"seraph"},{"x":3220,"z":1960,"r":155,"n":2,"lv":200,"t":"cherub"},{"x":3500,"z":1680,"r":155,"n":3,"lv":200,"t":"seraph"},{"t":"cherub","lv":200,"x":2800,"z":1540,"r":135,"n":3},{"t":"seraph","lv":200,"x":2240,"z":1820,"r":135,"n":3},{"t":"cherub","lv":200,"x":2520,"z":1260,"r":135,"n":3}],"shape":[[4624,300],[4619,485],[4603,668],[4576,850],[4541,1030],[4495,1208],[4439,1382],[4427,1570],[4426,1765],[4369,1945],[4243,2091],[4037,2193],[3761,2240],[3436,2234],[3093,2186],[2826,2161],[2666,2202],[2585,2301],[2570,2470],[2608,2710],[2674,3010],[2740,3351],[2781,3702],[2776,4029],[2710,4302],[2582,4491],[2396,4581],[2167,4566],[1914,4459],[1657,4284],[1411,4071],[1188,3857],[995,3675],[828,3547],[679,3489],[540,3497],[400,3560],[253,3654],[98,3752],[-65,3831],[-230,3872],[-391,3867],[-542,3819],[-685,3743],[-821,3657],[-960,3582],[-1110,3538],[-1283,3533],[-1488,3568],[-1723,3633],[-1985,3706],[-2258,3764],[-2521,3782],[-2752,3740],[-2928,3628],[-3031,3443],[-3054,3199],[-3004,2912],[-2895,2607],[-2801,2339],[-2771,2131],[-2818,1975],[-2942,1859],[-3123,1759],[-3328,1657],[-3520,1537],[-3639,1382],[-3695,1208],[-3741,1030],[-3776,850],[-3803,668],[-3819,485],[-3824,300],[-3819,115],[-3803,-68],[-3776,-250],[-3741,-430],[-3695,-608],[-3639,-782],[-3563,-949],[-3440,-1098],[-3289,-1229],[-3132,-1347],[-2988,-1464],[-2874,-1590],[-2790,-1733],[-2738,-1896],[-2702,-2081],[-2652,-2261],[-2567,-2419],[-2445,-2545],[-2290,-2636],[-2112,-2694],[-1923,-2728],[-1740,-2756],[-1571,-2793],[-1423,-2856],[-1296,-2959],[-1188,-3104],[-1085,-3284],[-977,-3483],[-854,-3676],[-707,-3833],[-537,-3929],[-348,-3942],[-148,-3866],[50,-3701],[235,-3471],[400,-3203],[541,-2939],[664,-2714],[776,-2560],[894,-2501],[1030,-2541],[1196,-2670],[1398,-2863],[1633,-3086],[1892,-3302],[2160,-3474],[2417,-3574],[2645,-3590],[2833,-3519],[2970,-3371],[3062,-3169],[3117,-2938],[3151,-2702],[3184,-2484],[3230,-2294],[3304,-2137],[3408,-2009],[3548,-1904],[3711,-1809],[3864,-1700],[3996,-1572],[4104,-1428],[4194,-1272],[4276,-1111],[4360,-949],[4439,-782],[4495,-608],[4541,-430],[4576,-250],[4603,-68],[4619,115]],"lakes":[[-445,-654,364],[2455,-2757,216]],"kind":"jagged","bounds":[-3944,-4062,4744,4701],"zones":[{"id":"normal1","n":"天界外庭","x":-1820,"z":420,"r":730,"c":"#9ac66c","k":"normal"},{"id":"normal2","n":"聖光小徑","x":-980,"z":-1400,"r":730,"c":"#e1c37a","k":"normal"},{"id":"dense1","n":"天使群落","x":-560,"z":2240,"r":780,"c":"#e4bf65","k":"dense"},{"id":"camp","n":"聖光營地","x":140,"z":140,"r":440,"c":"#f5e3b3","k":"safe"},{"id":"dense2","n":"光羽廣場","x":1960,"z":-140,"r":760,"c":"#d9a15d","k":"dense"},{"id":"elite","n":"聖域秘境","x":2380,"z":-1540,"r":680,"c":"#ac96d1","k":"elite"},{"id":"boss","n":"天界狩獵場","x":2520,"z":1540,"r":650,"c":"#e8a078","k":"dense"}],"safe":{"x":140,"z":140,"r":440},"events":[{"id":"rabbit","n":"寶箱兔現身","t":"bunny","count":1,"lv":196,"elite":true,"x":-1120,"z":-1400,"area":"聖光小徑"},{"id":"swarm","n":"光羽廣場怪物入侵","t":"seraph","count":6,"lv":198,"elite":false,"x":1960,"z":-140,"area":"光羽廣場"},{"id":"rare","n":"聖域秘境稀有守衛","t":"cherub","count":1,"lv":199,"elite":true,"x":2380,"z":-1540,"area":"聖域秘境"}]}],"kinds":{"shroom":{"n":"紅傘菇菇","hp":0.85,"dmg":0.9,"sp":80,"fly":0},"bee":{"n":"嗡嗡蜂","hp":0.7,"dmg":1,"sp":120,"fly":1},"pear":{"n":"蜜梨怪","hp":1,"dmg":1,"sp":95,"fly":0},"yarn":{"n":"毛線滾滾","hp":1.05,"dmg":1.05,"sp":135,"fly":0},"button":{"n":"鈕扣鳥","hp":0.9,"dmg":1,"sp":110,"fly":0},"wisp":{"n":"螢火幽靈","hp":0.9,"dmg":1.05,"sp":125,"fly":1},"slime":{"n":"沼澤史萊姆","hp":1.15,"dmg":1.05,"sp":125,"fly":0},"golem":{"n":"沼澤石像王","hp":1.15,"dmg":1.1,"sp":55,"fly":0},"crab":{"n":"大鉗蟹","hp":1.2,"dmg":1.1,"sp":90,"fly":0},"fish":{"n":"飛天魚","hp":0.9,"dmg":1.1,"sp":135,"fly":1},"rat":{"n":"礦工鼠","hp":1.15,"dmg":1.15,"sp":120,"fly":0},"bat":{"n":"水晶蝠","hp":0.9,"dmg":1.1,"sp":140,"fly":1},"snow":{"n":"雪球人","hp":1.25,"dmg":1.15,"sp":85,"fly":0},"bunny":{"n":"冰晶兔","hp":0.95,"dmg":1.1,"sp":150,"fly":0},"bloom":{"n":"貓草花花","hp":1.05,"dmg":1,"sp":70,"fly":0},"butterfly":{"n":"彩虹蝶","hp":0.85,"dmg":1.05,"sp":140,"fly":1},"robot":{"n":"罐頭機器人","hp":1.25,"dmg":1.1,"sp":85,"fly":0},"gear":{"n":"齒輪飛碟","hp":0.9,"dmg":1.1,"sp":130,"fly":1},"scarab":{"n":"聖甲蟲","hp":1.2,"dmg":1.1,"sp":110,"fly":0},"mummy":{"n":"木乃伊貓","hp":1.15,"dmg":1.15,"sp":80,"fly":0},"magma":{"n":"熔岩史萊姆","hp":1.2,"dmg":1.15,"sp":120,"fly":0},"imp":{"n":"火焰小惡魔","hp":0.9,"dmg":1.15,"sp":145,"fly":1},"puff":{"n":"雷雲寶寶","hp":0.95,"dmg":1.15,"sp":120,"fly":1},"owl":{"n":"貓頭鷹騎士","hp":1.2,"dmg":1.15,"sp":95,"fly":0},"jelly":{"n":"泡泡水母","hp":0.9,"dmg":1.15,"sp":110,"fly":1},"octo":{"n":"小章魚","hp":1.2,"dmg":1.2,"sp":110,"fly":0},"ghost":{"n":"南瓜幽靈","hp":0.95,"dmg":1.2,"sp":130,"fly":1},"skull":{"n":"骷髏貓兵","hp":1.2,"dmg":1.2,"sp":100,"fly":0},"yeti":{"n":"冰晶雪怪","hp":1.3,"dmg":1.2,"sp":85,"fly":0},"crysbug":{"n":"水晶蜘蛛","hp":1,"dmg":1.25,"sp":150,"fly":0},"starling":{"n":"星之精靈","hp":0.95,"dmg":1.25,"sp":140,"fly":1},"knight":{"n":"夢魘騎士","hp":1.35,"dmg":1.25,"sp":95,"fly":0},"relic":{"n":"遺跡石貓","hp":1.35,"dmg":1.1,"sp":75,"fly":0},"starmote":{"n":"星屑精靈","hp":0.8,"dmg":1,"sp":150,"fly":1},"rune":{"n":"貓掌符文石","hp":1,"dmg":1.05,"sp":125,"fly":0},"guardian":{"n":"星殿守護貓","hp":1,"dmg":1,"sp":90,"fly":0},"vinecat":{"n":"藤蔓山貓","hp":1.2,"dmg":1.25,"sp":120,"fly":0},"frog":{"n":"巨嘴叢林蛙","hp":1.35,"dmg":1.25,"sp":100,"fly":0},"windup":{"n":"發條貓偶","hp":1.25,"dmg":1.3,"sp":105,"fly":0},"chime":{"n":"鐘擺幽靈","hp":1.0,"dmg":1.35,"sp":140,"fly":1},"gummy":{"n":"軟糖熊","hp":1.35,"dmg":1.3,"sp":95,"fly":0},"cupcake":{"n":"杯子蛋糕怪","hp":1.15,"dmg":1.35,"sp":125,"fly":0},"seal":{"n":"冰原海豹","hp":1.45,"dmg":1.3,"sp":90,"fly":0},"aurorafox":{"n":"極光狐","hp":1.1,"dmg":1.4,"sp":160,"fly":0},"drake":{"n":"峽谷小火龍","hp":1.3,"dmg":1.4,"sp":130,"fly":1},"bonecat":{"n":"龍骨貓","hp":1.4,"dmg":1.35,"sp":110,"fly":0},"eye":{"n":"深淵之眼","hp":1.15,"dmg":1.45,"sp":120,"fly":1},"tentacle":{"n":"深淵觸手","hp":1.5,"dmg":1.4,"sp":80,"fly":0},"voidling":{"n":"虛空貓靈","hp":1.2,"dmg":1.5,"sp":150,"fly":1},"shardbeast":{"n":"裂隙水晶獸","hp":1.55,"dmg":1.45,"sp":100,"fly":0},"cherub":{"n":"天使貓","hp":1.25,"dmg":1.55,"sp":145,"fly":1},"seraph":{"n":"熾天使貓","hp":1.6,"dmg":1.55,"sp":110,"fly":0}},"ellipse":[400,300,3200,2800],"order":[8,0,9,1,10,11,12,13,14,15,16,17,18,19,20,21,31,32,33,34,35,36,37,38]}
// ---------- 章節與島嶼主題 ----------
// 每章是同一個地形骨架（營地＋四個島位＋首領島），四個島位 g/d/f/v 換上不同主題。
// 主題只換外觀、怪物、名字；機關的規則沿用島位本身（g 花叢、d 流沙、f 輸送帶、v 岩漿池與噴發）。
const ISL={
 meadow:{n:'新手草原',c:'#9ad860',mobs:['shroom','slime','bee','pear'],beach:['slime','crab','shroom'],elite:'golem',eliteN:'草原石貓',guard:'草原守護石貓',
  gr:['#96d860',['#86cc54','#a8e070','#7ac44c','#b0e47c']],hi:['#a4e070',['#90d45c','#b4e884']],sand:['#f0dca8',['#f6e6bc','#e6cc90']],cl:['#c07a48','#b06a3e','#d08a58'],lip:'#8ad858',road:['#d8b47a','#e8c894'],tree:'tree',tp:[0,0,3,1],bush:['#5aa83a','#7ac84a','#ffd0f0']},
 orchard:{n:'蜜梨谷',c:'#ffd07a',mobs:['pear','bee','pear','shroom'],beach:['pear','slime','bee'],elite:'pear',eliteN:'大蜜梨怪',guard:'蜜梨谷守衛',
  gr:['#a8d860',['#98cc54','#b8e070','#8ac44c','#c4e47c']],hi:['#b4e070',['#a0d45c','#c4e884']],sand:['#f0dca8',['#f6e6bc','#e6cc90']],cl:['#b8783a','#a8683a','#c8884a'],lip:'#9ad858',road:['#e0bc7a','#f0d094'],tree:'pear',bush:['#5aa83a','#7ac84a','#ffd84a']},
 swamp:{n:'月影沼澤',c:'#6a8aa8',mobs:['slime','wisp','slime','bat'],beach:['slime','wisp','golem'],elite:'golem',eliteN:'沼澤石像',guard:'沼澤石像王',dark:1,
  gr:['#3a5a54',['#34504c','#42645c','#2e4844','#4a6e64']],hi:['#42645c',['#3a5a54','#4e7468']],sand:['#2a4448',['#34504c','#223a3e']],cl:['#2a3a3a','#223030','#344444'],lip:'#5a8a7a',road:['#5a6a5a','#6a7a6a'],tree:'swamp',bush:['#2a4a44','#3a5a50','#c8e8ff']},
 garden:{n:'貓薄荷花園',c:'#7ac84a',mobs:['shroom','slime','bee','bloom'],beach:['crab','fish','crab','slime'],elite:'golem',eliteN:'岩石大貓衛',guard:'花園守護石貓',def:1,
  gr:['#86cc54',['#74c048','#9cd868','#62b240','#92d45c']],hi:['#90d45c',['#7cc44c','#a4e070']],sand:['#ecd49c',['#f4e2b4','#e2c688','#f8eac4','#dcbc7c']],cl:['#b8693a','#a85a32','#c87a48'],lip:'#7cc850',road:['#cfa76a','#e0bd84'],bush:['#5aa83a','#7ac84a','#d8a8ff']},
 mine:{n:'鼠鼠礦坑',c:'#a8846a',mobs:['rat','bat','crysbug','rat'],beach:['rat','slime','bat'],elite:'golem',eliteN:'礦坑石巨人',guard:'鼠鼠工頭',
  gr:['#9a7a62',['#8a6a54','#a88a6e','#7a5e4a','#b0947a']],hi:['#a88a70',['#94785e','#b89c80']],sand:['#7a6a62',['#8a7a70','#6a5a54']],cl:['#5a4038','#4a342e','#6a4c42'],lip:'#c8a078',road:['#6a5444','#7a6250'],tree:'crys',tp:['#8ae8ff','#c8a8ff','#ffd87a'],bush:['#6a5a6a','#8a7a8a','#8ae8ff'],cart:1},
 grave:{n:'鬼火墓園',c:'#8a7aa8',mobs:['ghost','skull','wisp','bat'],beach:['skull','slime','ghost'],elite:'skull',eliteN:'骷髏將軍',guard:'南瓜守墓人',
  gr:['#5e5878',['#544e6e','#6a6488','#4a4462','#726a8e']],hi:['#6a6488',['#5a5478','#7a7498']],sand:['#4a4a5a',['#56566a','#3e3e4c']],cl:['#3a3448','#2e283c','#463e58'],lip:'#7a7090',road:['#8a8098','#9a90a8'],tree:'dead',tp:['#4a3a48'],bush:['#3a3448','#4a4458','#7affb0'],grave:1},
 crystal:{n:'水晶冰窟',c:'#8ad8f0',mobs:['crysbug','bat','yeti','wisp'],beach:['crysbug','snow','bat'],elite:'yeti',eliteN:'水晶雪怪王',guard:'水晶守護龍貓',
  gr:['#6a88b8',['#5a78a8','#7a98c8','#5070a0','#88a8d4']],hi:['#7a98c8',['#6a88b8','#8ab0dc']],sand:['#c8e4f4',['#dcf0fa','#b4d4ea']],cl:['#3a4a78','#2e3c68','#465a8a'],lip:'#a8e0ff',road:['#a8c8e8','#c8e0f4'],tree:'crys',tp:['#8ae8ff','#c8b8ff','#ffffff'],bush:['#5a78b8','#7a98d8','#ffffff']},
 desert:{n:'金字塔沙漠',c:'#f0b84a',mobs:['scarab','mummy','scarab','bee'],elite:'mummy',eliteN:'木乃伊大將',guard:'沙漠法老貓',def:1,
  gr:['#f0cd84',['#f8dea0','#e4bc70','#f4d690','#dcae62']],hi:['#f6d894',['#f8dea0','#e4bc70','#f4d690','#dcae62']],sand:['#f4e0ac',['#f8eac4','#ecd090']],cl:['#d89a58','#c88848','#e4ac6c'],lip:'#f0cf86',hlip:'#f4d690',road:['#e0d4b8','#f0e8d0'],palm:1},
 beach:{n:'魚骨海灘',c:'#f4dca0',mobs:['crab','fish','octo','slime'],elite:'crab',eliteN:'巨鉗蟹王',guard:'海盜船長貓',
  gr:['#f4dca0',['#f8e6b8','#ecd090','#fff0c8','#e4c484']],hi:['#f6e2ac',['#f8ecc4','#ead49a']],cl:['#d8a868','#c89858','#e4b878'],lip:'#f8e4b0',road:['#e8d4a8','#f4e4c4'],hzc:['#4ab8d8','#3aa0c8','#2a88b8'],lm:'lighthouse',deco:'shell',palm:1},
 snow:{n:'雪掌冰原',c:'#e0f0ff',mobs:['snow','yeti','bat','puff'],elite:'yeti',eliteN:'冰晶雪怪',guard:'雪掌巨人',
  gr:['#eef6fc',['#f8fcff','#dcecf8','#e4f0fa','#d0e4f4']],hi:['#f4faff',['#ffffff','#e0eef8']],cl:['#8aa8c8','#7898b8','#9ab8d8'],lip:'#ffffff',road:['#c8dcee','#dceaf6'],hzc:['#a8d8f8','#90c8f0','#78b8e8'],lm:'icepeak',deco:'pine',hzn:'冰面'},
 thunder:{n:'雷雲高原',c:'#9a9ab8',mobs:['puff','robot','gear','owl'],elite:'robot',eliteN:'雷電機甲',guard:'雷雲貓神',
  gr:['#8a8aa4',['#7a7a96','#9a9ab4','#6e6e8a','#a4a4bc']],hi:['#9898b0',['#8888a2','#a8a8c0']],cl:['#4a4a62','#3e3e56','#56566e'],lip:'#c8c8e0',road:['#b0b0c4','#c4c4d4'],hzc:['#ffe86a','#f0c83a','#d8a82a'],lm:'spire',deco:'rod',hzn:'雷區'},
 factory:{n:'罐頭工廠',c:'#8aa4b8',mobs:['robot','gear','rat','robot'],elite:'robot',eliteN:'罐頭機甲',guard:'暴走罐頭機甲',def:1,
  gr:['#a8b0b0',['#98a2a4','#b8c0bc','#8c989c','#a2b49a']],cl:['#7a8494','#6a7484','#8c96a4'],lip:'#a8b4a0',road:['#cfd2cc','#dfe2da'],belt:['#4a525c','#ffc83a','#e8b43a']},
 yarn:{n:'毛線丘陵',c:'#f8a8c0',mobs:['yarn','button','pear','rat'],elite:'yarn',eliteN:'毛線大王',guard:'縫紉貓婆婆',
  gr:['#f8c4d0',['#ffd0dc','#f0b4c4','#ffdce4','#e8a8bc']],cl:['#d8789a','#c8688a','#e888a8'],lip:'#ffe0ea',road:['#fff0d8','#fff8ec'],belt:['#c86a8a','#fff4c8','#ffb0c8'],lm:'sewbox',deco:'spool'},
 cloud:{n:'天空雲島',c:'#c8e8ff',mobs:['puff','owl','bee','starling'],elite:'owl',eliteN:'雲端貓頭鷹騎士',guard:'彩虹天馬貓',
  gr:['#e4f2ff',['#f4faff','#d4e8fa','#ffffff','#c8e0f8']],cl:['#a8c8e8','#98b8dc','#b8d4f0'],lip:'#ffffff',road:['#ffe9a0','#fff4c8'],belt:['#a8d0f0','#ffffff','#d0e8ff'],lm:'cloudcastle',deco:'cloudp',beltn:'強風'},
 void:{n:'虛空裂縫',c:'#7a4ab0',mobs:['imp','ghost','skull','wisp'],elite:'skull',eliteN:'虛空骷髏王',guard:'虛空吞噬者',
  gr:['#3a2a54',['#4a3668','#2e2044','#56407a','#36284c']],cl:['#1e1430','#160e26','#2a1c40'],lip:'#9a6ad8',road:['#6a4a9a','#8a6ab8'],belt:['#2a1a40','#c890ff','#8a5ad8'],lm:'monolith',deco:'obelisk',beltn:'引力帶'},
 volcano:{n:'熔岩火山',c:'#ff6a3a',mobs:['magma','imp','magma','bloom'],elite:'magma',eliteN:'熔岩巨獸',guard:'火山炎獸',def:1,erupt:'#ff6a1a',
  gr:['#5a4244',['#6a4e4c','#4a3438','#745650']],hi:['#6a4e4c',['#7a5a54','#5a4244']],cl:['#4a3438','#3a282e','#5c4044'],lip:'#6a4a48',hlip:'#7a5854',road:['#7a5e58','#8a6e66'],pool:['#2a1a1e','#b03a14','#ff7a1e','#ffb43a'],glow:['#ff7a1e','#ffd05a']},
 shroom:{n:'蘑菇森林',c:'#c86a8a',mobs:['shroom','wisp','owl','bloom'],elite:'shroom',eliteN:'毒菇大王',guard:'森林老樹精貓',
  gr:['#4a7a4a',['#3e6a40','#56885a','#36603a','#5e9060']],hi:['#56885a',['#4a7a4e','#62966a']],cl:['#5a4038','#4a342e','#6a4c42'],lip:'#6aa860',road:['#8a6a4a','#9a7a5a'],pool:['#2a3a1e','#4a8a2a','#8ad83a','#c8f86a'],glow:['#8ad83a','#d8ff7a'],lm:'bigshroom',deco:'mush',erupt:'#9ae04a',hzn:'毒沼'},
 reef:{n:'深海珊瑚礁',c:'#5ab0e0',mobs:['jelly','octo','fish','crab'],elite:'octo',eliteN:'巨大章魚王',guard:'珊瑚女王貓',
  gr:['#4a7ab8',['#3e6aa8','#5a8ac8','#36609c','#6a98d0']],hi:['#5a8ac8',['#4a7ab8','#6a9ad4']],cl:['#2e4a7a','#263e6a','#38588a'],lip:'#ff9ac0',road:['#e8d4b0','#f4e4c8'],pool:['#1a2a4a','#2a6ab8','#5ac8ff','#b8f0ff'],glow:['#5ac8ff','#c8f4ff'],lm:'coraltower',deco:'coral',erupt:'#5ac8ff',hzn:'漩渦'},
 star:{n:'星空神殿',c:'#5a6ad8',mobs:['starling','wisp','jelly','owl'],elite:'knight',eliteN:'星殿守衛',guard:'星座大貓',
  gr:['#2a3270',['#323a80','#222a60','#3a4490','#283078']],hi:['#323a80',['#2a3272','#3e4896']],cl:['#1a1e48','#14183c','#222858'],lip:'#ffe46a',road:['#ffe9a0','#fff4c8'],pool:['#0e1030','#3a2a8a','#a88aff','#ffe46a'],glow:['#c8a8ff','#ffe46a'],lm:'startower',deco:'starlamp',erupt:'#ffe46a',hzn:'星隕池'},
 jungle:{n:'遠古叢林',c:'#3a9a4a',mobs:['vinecat','frog','vinecat','bloom'],elite:'frog',eliteN:'叢林巨蛙',guard:'叢林守護者',
  gr:['#3e7a3a',['#357034','#4a8a44','#2e6430','#549650']],hi:['#4a8a44',['#3e7a3a','#5aa050']],sand:['#8a7a4a',['#9a8a58','#7a6a40']],cl:['#3a4a2a','#2e3e22','#465a32'],lip:'#6ac84a',road:['#8a6a3a','#9a7a48'],tree:'tree',bush:['#2e6a2a','#4a8a3a','#ffb03a']},
 clock:{n:'機關鐘塔',c:'#c89a5a',mobs:['windup','chime','windup','gear'],elite:'windup',eliteN:'大發條貓偶',guard:'鐘塔守衛',def:1,
  gr:['#8a7258',['#7a644c','#9a8264','#6e5844','#a48c6e']],hi:['#9a8264',['#8a7258','#aa9070']],cl:['#4a3a2a','#3a2e22','#5a4632'],lip:'#e8c070',road:['#c8a870','#d8bc88'],tp:['#e8c070','#b8884a','#fff4c8'],belt:['#3a2e22','#e8c070','#b8884a'],lm:'spire',deco:'rod',beltn:'齒輪帶'},
 candy:{n:'糖霜幻境',c:'#ff9ac8',mobs:['gummy','cupcake','gummy','jelly'],elite:'cupcake',eliteN:'巨無霸蛋糕',guard:'糖果守衛',
  gr:['#ffd8e8',['#ffe4ee','#ffcce0','#fff0f6','#ffc0d8']],hi:['#ffe4ee',['#ffd8e8','#fff0f6']],sand:['#f4d8a8',['#fae4bc','#e8c890']],cl:['#c87a5a','#b86a4a','#d88a6a'],lip:'#ffffff',road:['#a8e0ff','#c8ecff'],tree:'pear',tp:['#ff9ac8','#ffe46a','#7ad8ff'],bush:['#ff9ac8','#ffc0dc','#7ad8ff'],deco:'mush'},
 aurora:{n:'極光冰原',c:'#7affd0',mobs:['seal','aurorafox','seal','snow'],elite:'seal',eliteN:'冰原巨海豹',guard:'極光守護狐',
  gr:['#e4f2fa',['#d8ecf6','#eef8fc','#cce4f2','#f4fbff']],hi:['#eef8fc',['#e4f2fa','#f8fdff']],sand:['#b8d8e8',['#c8e4f0','#a8cce0']],cl:['#5a7a98','#4a6a88','#6a8aa8'],lip:'#7affd0',road:['#a8d0e8','#c0e0f0'],tree:'crys',tp:['#7affd0','#c8a8ff','#ffffff'],bush:['#a8c8e0','#c8e0f0','#7affd0'],lm:'icepeak',deco:'pine'},
 dragon:{n:'龍骨峽谷',c:'#e8603a',mobs:['drake','bonecat','drake','magma'],elite:'drake',eliteN:'老火龍',guard:'峽谷龍將',def:1,erupt:'#ff7a3a',
  gr:['#8a5a44',['#7a4e3a','#9a684e','#6e4434','#a47256']],hi:['#9a684e',['#8a5a44','#aa765a']],cl:['#4a2e24','#3a241c','#5a382c'],lip:'#e8b080',road:['#c8a080','#d8b494'],pool:['#2a1612','#b04a1e','#ff8a3a','#ffc06a'],glow:['#ff8a3a','#ffd06a'],tree:'dead',tp:['#e8e0cc'],bush:['#6a4a3a','#8a6a4a','#ffb03a'],hzn:'熔火裂縫'},
 abyss:{n:'深淵迴廊',c:'#8a3ab0',mobs:['eye','tentacle','eye','ghost'],elite:'tentacle',eliteN:'深淵巨觸手',guard:'深淵看守',dark:1,
  gr:['#2e2240',['#281c38','#362a4c','#221830','#3e3058']],hi:['#362a4c',['#2e2240','#463660']],sand:['#1e1428',['#261a34','#18101e']],cl:['#160e20','#100a18','#1e1428'],lip:'#c87aff',road:['#4a3a6a','#5a4a7a'],tree:'swamp',bush:['#2e2240','#463660','#c87aff'],lm:'monolith',deco:'obelisk'},
 rift:{n:'虛空裂隙',c:'#9a7aff',mobs:['voidling','shardbeast','voidling','imp'],elite:'shardbeast',eliteN:'裂隙巨獸',guard:'虛空守門貓',dark:1,
  gr:['#2a2448',['#221e3c','#342e58','#1c1832','#3c3666']],hi:['#342e58',['#2a2448','#443e70']],cl:['#141028','#0e0a1e','#1a1632'],lip:'#ff7ae0',road:['#6a5ad8','#8a7ae8'],belt:['#1a1632','#ff7ae0','#9a7aff'],tree:'crys',tp:['#ff7ae0','#8ae8ff','#c8a8ff'],bush:['#2a2448','#443e70','#ff7ae0'],deco:'starlamp',beltn:'裂隙流'},
 heaven:{n:'天界貓宮',c:'#ffd24a',mobs:['cherub','seraph','cherub','puff'],elite:'seraph',eliteN:'天界大將',guard:'天界守護神貓',
  gr:['#fff6dc',['#fffaec','#ffefc8','#fff2d4','#ffe8b8']],hi:['#fffaec',['#fff6dc','#ffffff']],sand:['#e8f4ff',['#f4faff','#dcecfa']],cl:['#c8a86a','#b8985a','#d8b87a'],lip:'#ffd24a',road:['#ffe8a0','#fff4c8'],tree:'tree',tp:['#ffffff','#ffe8a0'],bush:['#fff4d8','#ffe8b0','#ffd24a'],lm:'cloudcastle',deco:'cloudp'}}
// 章節：lv 是開放等級；hp/dmg 是這一章怪物的強度
const CHAP=[
 {n:'新手島',lv:1,max:10,t:{g:'meadow',d:'beach',f:'yarn',v:'shroom'},open:['g'],time:420,hp:.42,dmg:.55,boss:{n:'菇菇女王',m:'shroom',s:2.6,r:70,hp:.35},seat:'菇菇王座'},
 {n:'第一章・貓咪群島',lv:10,max:40,t:{g:'garden',d:'beach',f:'yarn',v:'shroom'},time:720,hp:1,dmg:1,boss:{n:'星落貓王',m:'knight',s:2.3,r:72,hp:1},seat:'星落王座'},
 {n:'第二章・沙海與礦坑',lv:40,max:70,t:{g:'mine',d:'desert',f:'factory',v:'reef'},time:720,hp:1.2,dmg:1.15,boss:{n:'沙漠法老貓',m:'mummy',s:3.4,r:74,hp:1.15},seat:'法老王座'},
 {n:'第三章・冰與火',lv:70,max:100,t:{g:'grave',d:'snow',f:'cloud',v:'volcano'},time:720,hp:1.4,dmg:1.3,boss:{n:'熔岩巨獸',m:'magma',s:3.6,r:78,hp:1.3},seat:'熔岩王座'},
 {n:'第四章・星空盡頭',lv:100,max:120,t:{g:'crystal',d:'thunder',f:'void',v:'star'},time:720,hp:1.6,dmg:1.45,boss:{n:'夢魘大貓',m:'knight',s:2.8,r:80,hp:1.5,tint:'#3a1a5a'},seat:'夢魘王座'}]
// 島嶼詞綴：每天每章換一組（主城決定、帶進來）
const MODS={swift:{n:'迅捷怪群',d:'怪物移動速度 +25%'},tough:{n:'鋼鐵皮毛',d:'怪物生命 +30%'},fury:{n:'狂怒',d:'怪物傷害 +30%'},meteor:{n:'流星雨',d:'每 6 秒有流星砸在你附近'},horde:{n:'大軍來襲',d:'每個巢穴多 2 隻怪'},gold:{n:'寶藏島',d:'星屑 +50%'},bless:{n:'好運開局',d:'一開始就送一個遺物'},elite:{n:'精英出沒',d:'巢穴有機會跑出精英怪'}}
// 這一場的設定：從主城帶進來（EXL.ch / mode / isl），或直接開網頁用 ?ch=2&mode=quick&isl=d 試玩
for(const k in ISL){let t=ISL[k];t.hi??=t.gr;t.sand??=[t.gr[0],t.gr[1]];t.hlip??=t.lip;t.pool??=['#2a1a1e','#b03a14','#ff7a1e','#ffb43a'];t.glow??=['#ff7a1e','#ffd05a'];t.hzc??=['#c89a50','#b88840','#a07430'];t.belt??=['#4a525c','#ffc83a','#e8b43a'];t.erupt??='#ff6a1a'}
// 野外島資料（gen_fields.py 產生，伺服器也用同一份）
const FDX=typeof FD!=='undefined'?FD:{fields:[]}
const CF=(()=>{let L=null;try{L=/[?&]run/.test(location.search)&&parent!==window&&parent.EXL||null}catch{}
 let q=new URLSearchParams(location.search),ch=L&&L.ch!=null?+L.ch:q.has('ch')?+q.get('ch'):1;if(!CHAP[ch])ch=1
 let C=CHAP[ch],m0=L?L.mode:q.get('mode'),mode=m0==='quick'||m0==='boss'||m0==='town'||m0==='field'?m0:'main',isl=(L?L.isl:q.get('isl'))||'g';if(!'gdfv'.includes(isl)||isl.length!==1)isl='g'
 if(mode==='quick'&&!(C.open||'gdfv').includes(isl))isl=(C.open||['g'])[0]
 let FLD=mode==='field'?FDX.fields.find(f=>f.id===+(L?L.field:q.get('field')))||FDX.fields[0]:null
 let open=mode==='town'||mode==='field'?[]:mode==='quick'?[isl]:C.open||['g','d','f','v'],OP={},TH={};for(const k of 'gdfv'){OP[k]=open.includes(k);let tk=FLD?FLD.theme:C.t[k];TH[k]={key:tk,...ISL[tk]}}
 let mods=mode==='main'?String((L?L.mods:q.get('mods'))||'').split(',').filter(k=>MODS[k]).slice(0,3):[],M={};for(const k of mods)M[k]=1
 return {ch,C,mode,isl,OP,TH,FLD,n:open.length,time:mode==='town'||mode==='field'?1e9:mode==='quick'?300:C.time,mods,M}})()
// ---------- 世界：營地、花園島（草地＋高台＋沙灘）、首領島 ----------
let blocks=[],bushes=[],doors=[]
const FB=CF.FLD?.bounds,FM=FB?Math.min(640/(FB[2]-FB[0]),560/(FB[3]-FB[1])):.0862,FMX=FB?340-(FB[0]+FB[2])*FM/2:3500*FM,FMZ=FB?300-(FB[1]+FB[3])*FM/2:3290*FM
const WATER=-84,GX0=FB?FB[0]-100:-3420,GZ0=FB?FB[1]-100:-3260,GC=FB?16:12,GW=FB?Math.ceil((FB[2]-FB[0]+200)/GC):650,GH=FB?Math.ceil((FB[3]-FB[1]+200)/GC):596,HG=new Float32Array(GW*GH).fill(NaN)
const hAt=(x,z)=>{let i=Math.floor((x-GX0)/GC),j=Math.floor((z-GZ0)/GC);return i<0||j<0||i>=GW||j>=GH?NaN:HG[j*GW+i]}
const gy=(x,z)=>{let h=hAt(x,z);return h===h?h:-62}
const BOSSC=[-420,-1900]
// 島：g 花園、d 沙漠、f 工廠、v 火山；hp/dmg/xp 是怪物強度與經驗倍率
const C0=CF.C,TH=CF.TH,OP=CF.OP,ZONE={c:{n:'遠征營地'},b:{n:C0.seat}}
for(const [k,st,hp,dmg,xp] of [['g',1,1,1,1],['d',2,1.45,1.18,1.5],['f',2,1.55,1.18,1.5],['v',3,2.1,1.4,2.2]])ZONE[k]={n:TH[k].n,st,hp:hp*C0.hp,dmg:dmg*C0.dmg,xp,c:TH[k].c}
function zoneAt(x,z){return hypot(x-BOSSC[0],z-BOSSC[1])<900&&x<430?'b':z>1160&&x>-1420?'d':z<-1130&&x>430?'v':x>880?'f':x<-820?'g':'c'}
function seeded(n){return()=>(n=n*16807%2147483647)/2147483647}
const WORLD=(()=>{let rnd=seeded(7);const seedDo=(n,f)=>{let q=rnd;rnd=seeded(n);let r=f();rnd=q;return r},floor=Math.floor,TX=TOUCH?1024:2048
 const root=new T.Group;scene.add(root);const chunks=new Map,ghosts=[]
 let G=null;const at=(x,z)=>{if(G)return G;let k=floor(x/760)+','+floor(z/760),g=chunks.get(k);if(!g){g=new T.Group;root.add(g);chunks.set(k,g)}return g}
 const A=(geo,c,x=0,y=0,z=0,ol=0,o)=>Cat.add(at(x,z),geo,c,x,y,z,ol,o),IC=[new T.IcosahedronGeometry(1,1),new T.IcosahedronGeometry(1,2),new T.OctahedronGeometry(1,1)],B=(c,x,y,z,a,b=a,d=a,ol=0,r)=>Cat.add(at(x,z),IC[max(a,b,d)>(TOUCH?60:22)?1:max(a,b,d)>7?0:2],c,x,y,z,0,{s:[a,b,d],r})
 const jit=(c,k=.06)=>{let q=new T.Color(c);q.offsetHSL((rnd()-.5)*k*.4,(rnd()-.5)*k,(rnd()-.5)*k);return '#'+q.getHexString()}
 // 做一次、到處放：樹、石頭、棕櫚共用同一份模型
 const stamp=f=>{let g=new T.Group;G=g;f();G=null;Cat.bake(g);solid(g);return g},put=(p,x,y,z,s,ry,fade)=>{let g=p.clone();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;root.add(g);if(fade)ghosts.push({g,x,z,y,h:fade*s,on:0});return g}
 function blob(cx,cz,rx,rz,w=.13,n=64){let q=[1,2,3,4].map(()=>rnd()*TAU),P=[];for(let i=0;i<n;i++){let a=i/n*TAU,k=1+w*(sin(a*2+q[0])*.5+sin(a*3+q[1])*.6+sin(a*5+q[2])*.4+sin(a*8+q[3])*.22);P.push([cx+cos(a)*rx*k,cz+sin(a)*rz*k])}return P}
 const inP=(P,x,z)=>{if(!P.bb){let X=P.map(p=>p[0]),Z=P.map(p=>p[1]);P.bb=[min(...X),max(...X),min(...Z),max(...Z)]}let q=P.bb;if(x<q[0]||x>q[1]||z<q[2]||z>q[3])return false;let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){let [a,b]=P[i],[d,e]=P[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
 const edgeD=(P,x,z)=>{let m=1e9;for(let i=0;i<P.length;i++){let [a,b]=P[i],[c,d]=P[(i+1)%P.length],u=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2));m=min(m,hypot(a+(c-a)*u-x,b+(d-b)*u-z))}return m}
 const grow=(P,k)=>{let n=P.length;return P.map((p,i)=>{let a=P[(i+n-1)%n],b=P[(i+1)%n],an=atan2(b[1]-a[1],b[0]-a[0]);return [p[0]+sin(an)*k,p[1]-cos(an)*k]})}
 // 地面貼圖（手繪感色塊、小路）
 // 大島（主城、野外）的地面切成好幾塊貼圖，每塊各自用滿解析度，才不會糊
 function clipR(P,x0,z0,x1,z1){let R=P;for(const [k,v,lo] of [[0,x0,1],[0,x1,0],[1,z0,1],[1,z1,0]]){let I=R,O=[];const ins=p=>lo?p[k]>=v:p[k]<=v;for(let i=0;i<I.length;i++){let a=I[i],b=I[(i+1)%I.length],ia=ins(a),ib=ins(b);if(ia)O.push(a);if(ia!==ib){let t=(v-a[k])/(b[k]-a[k]);O.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}R=O;if(R.length<3)return R}return R}
 function top(P,y,paint){let xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=min(...xs)-20,z0=min(...zs)-20,w=max(...xs)+20-x0,h=max(...zs)+20-z0,N=min(3,Math.ceil(max(w,h)*(TOUCH?.3:.56)/TX))
  if(N>1){let sd=floor(rnd()*1e9),tw=w/N,th=h/N;for(let i=0;i<N;i++)for(let j=0;j<N;j++){let rx=x0+i*tw,rz=z0+j*th,Q=clipR(P,rx,rz,rx+tw,rz+th);if(Q.length<3)continue;let S=TX/max(tw,th),c=document.createElement('canvas');c.width=round(tw*S);c.height=round(th*S);let g=c.getContext('2d');g.scale(S,S);g.translate(-rx,-rz);seedDo(sd,()=>paint(g,x0,z0,w,h));topMesh(Q,y,c,rx,rz,tw,th)}return}
  let S=TX/max(w,h),c=document.createElement('canvas');c.width=round(w*S);c.height=round(h*S);let g=c.getContext('2d');g.scale(S,S);g.translate(-x0,-z0);paint(g,x0,z0,w,h);topMesh(P,y,c,x0,z0,w,h)}
 function topMesh(P,y,c,x0,z0,w,h){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=TOUCH?4:16;t.flipY=false
  let q=new T.ShapeGeometry(new T.Shape(P.map(p=>new T.Vector2(p[0],p[1])))),a=q.attributes.position,uv=q.attributes.uv,nn=q.attributes.normal,ix=q.index.array;for(let i=0;i<a.count;i++){let u=a.getX(i),v=a.getY(i);a.setXYZ(i,u,y,v);uv.setXY(i,(u-x0)/w,(v-z0)/h);nn.setXYZ(i,0,1,0)}for(let i=0;i<ix.length;i+=3){let k=ix[i];ix[i]=ix[i+1];ix[i+1]=k}
  let m=new T.Mesh(q,new T.MeshStandardMaterial({map:t,roughness:.95,side:T.DoubleSide}));m.receiveShadow=true;m.frustumCulled=false;root.add(m)}
 const soft=(g,c,x,z,r,o)=>{let q=g.createRadialGradient(x,z,r*.1,x,z,r);q.addColorStop(0,c);q.addColorStop(.7,c);q.addColorStop(1,c+'00');g.globalAlpha=o;g.fillStyle=q;g.beginPath();g.arc(x,z,r,0,TAU);g.fill();g.globalAlpha=1}
 const patchy=(base,cols,n=260,r0=30,r1=130)=>(g,x0,z0,w,h)=>{g.fillStyle=base;g.fillRect(x0,z0,w,h);for(let i=0;i<n;i++)soft(g,cols[i%cols.length],x0+rnd()*w,z0+rnd()*h,r0+rnd()*(r1-r0),.35);g.globalAlpha=.22;for(let i=0;i<n*12;i++){g.fillStyle=cols[(i*7)%cols.length];g.fillRect(x0+rnd()*w,z0+rnd()*h,3+rnd()*4,2+rnd()*3)}g.globalAlpha=1}
 const smooth=(a,b,k=0,n=12)=>{let P=[],L=hypot(b[0]-a[0],b[1]-a[1]);for(let i=0;i<=n;i++){let u=i/n,s=sin(u*PI)*k;P.push([a[0]+(b[0]-a[0])*u+s*(b[1]-a[1])/L,a[1]+(b[1]-a[1])*u-s*(b[0]-a[0])/L])}return P}
 function road(g,pts,w,c1='#cfa76a',c2='#e0bd84'){const L=(ww,o)=>{g.globalAlpha=o;g.strokeStyle=c1;g.lineWidth=ww;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0]+sin(i*3)*8,p[1]+cos(i*2)*8):g.moveTo(...p));g.stroke();g.globalAlpha=1};L(w+34,.3);L(w+16,.5);L(w,1);for(let i=0;i<pts.length-1;i++)for(let k=0;k<12;k++){let u=rnd();soft(g,c2,pts[i][0]+(pts[i+1][0]-pts[i][0])*u+(rnd()-.5)*w*.7,pts[i][1]+(pts[i+1][1]-pts[i][1])*u+(rnd()-.5)*w*.7,14+rnd()*26,.4)}}
 // 樓梯（同時是斜坡碰撞）
 const ramps=[],rampAt=(r,x,z)=>{let dx=x-r.x,dz=z-r.z;return [dx*cos(r.ry)-dz*sin(r.ry),dx*sin(r.ry)+dz*cos(r.ry)]}
 function stairs(x,z,y0,y1,w,ry,n){ramps.push({x,z,y0,y1,w,ry,n});let H=(y1-y0)/n;for(let i=0;i<n;i++)for(let k=0;k<4;k++){let lx=(k-1.5)*w/4,lz=i*36;A(new T.BoxGeometry(w/4-3,H*(n-i)+4,38),jit('#e2d8bc',.05),x+lx*cos(ry)+lz*sin(ry),y0+H*(n-i)/2,z-lx*sin(ry)+lz*cos(ry),0,{r:[0,ry,0]})}}
 function cliff(P,y0,y1,cols,lip,step=TOUCH?72:56){let n=P.length;for(let i=0;i<n;i++){let a=P[i],b=P[(i+1)%n],L=hypot(b[0]-a[0],b[1]-a[1]),an=atan2(b[1]-a[1],b[0]-a[0]),k=max(1,round(L/step));for(let j=0;j<k;j++){let u=(j+.5)/k,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,nx=sin(an),nz=-cos(an),H=y1-y0,ww=L/k,o=6+rnd()*14
   A(new T.BoxGeometry(ww*(.94+rnd()*.14),H*(.86+rnd()*.12),44),jit(cols[floor(rnd()*cols.length)],.08),x-nx*o*.2,y0+H*.45,z-nz*o*.2,0,{r:[(rnd()-.5)*.08,-an,(rnd()-.5)*.06]})
   if(rnd()<.4)A(new T.BoxGeometry(ww*.6,H*(.3+rnd()*.3),30),jit(cols[0],.1),x+nx*(16+rnd()*14),y0+H*.18,z+nz*(16+rnd()*14),0,{r:[0,-an+(rnd()-.5)*.5,0]})
   if(ramps.some(r=>{let [l,m]=rampAt(r,x,z);return abs(l)<r.w/2+12&&m>-70&&m<70}))continue
   B(jit(lip,.05),x+nx*4,y1-8,z+nz*4,ww*.62,13+rnd()*5,26,0,[0,-an,0]);if(rnd()<.5)B(jit(lip,.05),x+nx*14,y1-20-rnd()*8,z+nz*14,ww*.24,14+rnd()*8,13,0,[0,-an,0])}}}
 function foam(P,dark){for(const [k,o,c] of [[70,.5,dark?'#8a7ad8':'#6fe0dc'],[34,.6,dark?'#b4a0ff':'#a0f0e4']]){let m=new T.Mesh(new T.ShapeGeometry(new T.Shape(grow(P,k).map(p=>new T.Vector2(p[0],-p[1])))),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=WATER+1-k*.004;m.renderOrder=1;root.add(m)}
  let v=[],ix=[];for(const [k,w] of [[20,7],[56,4]]){let Q=grow(P,k),n=Q.length;for(let i=0;i<n;){let l=3+floor(rnd()*6);for(let j=0;j<=l;j++){let p=Q[(i+j)%n],q=Q[(i+j+1)%n],an=atan2(q[1]-p[1],q[0]-p[0]),ww=w*sin(clamp(j/l,.04,.96)*PI),b=v.length/3;v.push(p[0]+sin(an)*ww,WATER+3,p[1]-cos(an)*ww,p[0]-sin(an)*ww,WATER+3,p[1]+cos(an)*ww);if(j<l)ix.push(b,b+1,b+2,b+1,b+3,b+2)}i+=l+1}}
  let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);let m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#f4fffc',transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false}));m.renderOrder=2;m.frustumCulled=false;root.add(m)}
 const bridges=[]
 function bridge(a,b,y=0){bridges.push([a,b,y]);let L=hypot(b[0]-a[0],b[1]-a[1]),an=atan2(b[1]-a[1],b[0]-a[0]),n=round(L/34),ux=cos(an),uz=sin(an);for(let i=0;i<=n;i++){let u=i/n,h=y+6+sin(u*PI)*34,X=a[0]+ux*L*u,Z=a[1]+uz*L*u;A(new T.BoxGeometry(31,11,146),jit('#c48a52',.08),X,h-5,Z,0,{r:[0,-an,0]});for(const s of [-1,1]){if(i%4===0){A(new T.CylinderGeometry(8,9,76,8),'#8a5a38',X-uz*s*74,h+20,Z+ux*s*74,0);B('#f4e4c0',X-uz*s*74,h+62,Z+ux*s*74,11,11,11,0)}if(i<n)A(new T.BoxGeometry(35,7,7),'#e8c890',X+ux*17-uz*s*74,h+46,Z+uz*17+ux*s*74,0,{r:[0,-an,0]})}}
  for(let i=1;i<4;i++)for(const s of [-1,1])A(new T.CylinderGeometry(11,13,170,8),'#7a4c2e',a[0]+ux*L*i/4-uz*s*58,y-60,a[1]+uz*L*i/4+ux*s*58,0)}
 // ---- 擺設模型 ----
 const TREE=[['#58b04a','#72c85c','#92dc74'],['#f08aa8','#ffa8c0','#ffd0dc'],['#f0a040','#ffba54','#ffd880'],['#3a9a7a','#4cb48c','#74d0a4']].map((C,pal)=>stamp(()=>{A(new T.CylinderGeometry(11,19,86,8),'#8a5a38',0,43,0);for(let i=0;i<4;i++)A(new T.CylinderGeometry(4,9,34,6),'#7a4c2e',cos(i*1.6)*15,10,sin(i*1.6)*15,0,{r:[sin(i*1.6)*.7,0,-cos(i*1.6)*.7]})
  B(C[0],0,138,0,74,60,74,0);for(let r=0;r<3;r++){let n=[9,8,5][r],R=[66,56,30][r],Y=[112,148,182][r];for(let i=0;i<n;i++){let a=i/n*TAU+r*.4;B(jit(C[min(2,r+(i%3===0?1:0))],.04),cos(a)*R,Y,sin(a)*R,[30,29,26][r],[25,25,22][r],[30,29,26][r],0)}}B(C[2],0,202,0,26,18,26,0)
  for(let i=0;i<7;i++){let a=i*.9;B(pal===1?'#fff2f6':pal===2?'#ffe9a0':'#ff6a6a',cos(a)*82,120+(i*37)%50,sin(a)*82,6,6,6,0)}}))
 const rockM=c=>[0,1,2].map(v=>stamp(()=>{for(const [a,b,q,h] of v?[[0,0,1,1],[52,16,.6,.55]]:[[0,0,1,1.1]])A(new T.DodecahedronGeometry(42*q,0),jit(c,.05),a,26*h,b,0,{s:[1,.95*h+.2,.86],r:[rnd()*.3,rnd()*3,rnd()*.2]})})),ROCK=rockM('#d8c094'),SROCK=rockM('#ead6ac')
 const PALM=stamp(()=>{let px=0;for(let i=0;i<7;i++){A(new T.CylinderGeometry(13-i,15-i,34,8),i%2?'#b88a54':'#a87a48',px,16+i*30,0,0,{r:[0,0,-.1]});px+=4.5}for(let i=0;i<7;i++){let a=i/7*TAU;for(let k=1;k<5;k++)A(new T.ConeGeometry(19-k*2.6,46,4),jit(k%2?'#4aa850':'#62bc5c',.04),px+cos(a)*k*25,236-k*k*3.4,sin(a)*k*25,0,{s:[1,1,.35],r:[0,-a,-PI/2-.12*k]})}for(let i=0;i<3;i++)B('#8a5a34',px+cos(i*2)*13,212,sin(i*2)*13,12,12,12,0)})
 const totemM=(c)=>stamp(()=>{A(new T.BoxGeometry(76,18,64),jit(c),0,9,0);A(new T.CylinderGeometry(25,31,112,6),c,0,70,0);A(new T.BoxGeometry(66,44,54),c,0,142,0);for(const q of [-1,1])A(new T.ConeGeometry(15,30,4),c,q*21,176,0,0,{r:[0,PI/4,q*-.12]});A(new T.CylinderGeometry(13,13,3,16),'#5a4a4a',0,142,28,0,{r:[PI/2,0,0]});A(new T.CylinderGeometry(8,8,4,16),'#8ae8ff',0,142,29,0,{r:[PI/2,0,0]})}),TOTEM=totemM('#d8cdb4')
 const hut=(x,z,s,c,c2,ry)=>{put(stamp(()=>{A(new T.CylinderGeometry(86,94,110,12),'#fff0d8',0,55,0);A(new T.ConeGeometry(134,100,12),c,0,160,0);A(new T.CylinderGeometry(124,134,14,12),c2,0,112,0);for(const q of [-1,1]){A(new T.ConeGeometry(28,58,4),c,q*56,196,0,0,{r:[0,PI/4,-q*.3]});A(new T.ConeGeometry(16,36,4),'#ffc8d0',q*55,192,8,0,{r:[0,PI/4,-q*.3]})}A(new T.CylinderGeometry(31,31,12,20),'#8a5a38',0,50,88,0,{r:[PI/2,0,0]});A(new T.BoxGeometry(62,50,12),'#8a5a38',0,25,88);for(const q of [-1,1])A(new T.CylinderGeometry(13,13,8,16),'#8ad8f0',q*58,66,72,0,{r:[PI/2,0,q*.7]})}),x,0,z,s,ry,240);blocks.push({x,z,r:104*s})}
 const tree=(x,z,s,p,y=0)=>{put(TREE[p],x,y,z,s,rnd()*6,230);blocks.push({x,z,r:24*s})},rock=(x,z,s,y=0,M=ROCK)=>{put(M[floor(rnd()*3)],x,y,z,s,rnd()*6);blocks.push({x,z,r:44*s})},palm=(x,z,s,y)=>{put(PALM,x,y,z,s,rnd()*6,270);blocks.push({x,z,r:17*s})}
 const grass=(x,z,y=0,c='#4a9a34')=>{for(let i=0;i<4;i++){let a=i*1.6+rnd();A(new T.ConeGeometry(4.5,24+rnd()*20,4),jit(c),x+cos(a)*7,y+12,z+sin(a)*6,0,{r:[sin(a)*.5,0,-cos(a)*.5]})}}
 const flower=(x,z,y=0)=>{let c=['#ffffff','#ffd24a','#ff9ac8','#c8a4ff'][floor(rnd()*4)];for(let k=0;k<3;k++){let a=x+(rnd()-.5)*46,b=z+(rnd()-.5)*36;A(new T.CylinderGeometry(1.4,1.4,15,4),'#4a9a3a',a,y+7,b);for(let i=0;i<5;i++)B(c,a+cos(i*1.257)*5,y+16,b+sin(i*1.257)*5,4.4,2.6,4.4,0);B('#ffb83a',a,y+17,b,3,2.6,3,0)}}
 const yarn=(x,z,r,c)=>{B(c,x,r*.9,z,r,r,r,0);for(let i=0;i<4;i++)A(new T.TorusGeometry(r*.96,r*.07,6,24),jit(c,.16),x,r*.9,z,0,{r:[i*.7,i*.9,0]});blocks.push({x,z,r})}
 // ---- 主城：霓虹普隆德拉（中間噴水池、東南西北四個門、北邊城堡；霓影巷的夜晚霓虹風） ----
 if(CF.mode==='town'){
  // 浮在雲海上：底下是一整片雲，島的四周堆著一團團雲
  let sea=new T.Mesh(new T.CircleGeometry(12000,48),new T.MeshStandardMaterial({color:'#b8b0e8',roughness:1,metalness:0,emissive:'#a49ae0',emissiveIntensity:.6}));sea.rotation.x=-PI/2;sea.position.set(0,WATER-420,0);sea.receiveShadow=false;root.add(sea)
  {let cr=seeded(31),geo=new T.SphereGeometry(1,14,10),mat=new T.MeshStandardMaterial({color:'#f4f0ff',roughness:1,metalness:0,emissive:'#d8d0ff',emissiveIntensity:.6}),N0=420,im=new T.InstancedMesh(geo,mat,N0),q=new T.Object3D,n=0
   const put=(x,y,z,sx,sy,sz)=>{if(n>=N0)return;q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.updateMatrix();im.setMatrixAt(n++,q.matrix)}
   for(let k=0;k<110;k++){let a=cr()*TAU,ed=2700+cr()*3600,x=sin(a)*ed*1.05,z=cos(a)*ed*1.15+150,y=WATER-260+cr()*220,R=220+cr()*380;for(let j=0;j<4&&n<N0;j++)put(x+(cr()-.5)*R*1.6,y+cr()*R*.35,z+(cr()-.5)*R*1.2,R*(.6+cr()*.5),R*(.35+cr()*.25),R*(.55+cr()*.45))}
   im.count=n;im.instanceMatrix.needsUpdate=true;im.frustumCulled=false;root.add(im)}
  const glowAt=(geo,c,x,y,z,k=1.4,o=1,ry=0)=>{let m=new T.Mesh(geo,GLOW(c,k,o));m.position.set(x,y,z);m.rotation.y=ry;root.add(m);return m}
  const NEON=['#ff4ab8','#4ae8ff','#ffd84a','#b07aff','#5affa8','#ff8a4a']
  // 城：長方形，城牆 X ±1500、Z -1700～1900；北邊是護城河和城堡
  const W=2000,N=-2100,S=2400,FX=0,FZ=150,RING=1080
  const tP=[[-W-90,N-900],[W+90,N-900],[W+90,S+90],[-W-90,S+90]]
  const oct=r=>Array.from({length:8},(_,i)=>{let a=(i+.5)/8*TAU;return [FX+cos(a)*r,FZ+sin(a)*r*.95]})
  top(tP,0,(g,a,b,w,h)=>{patchy('#3a3254',['#443c62','#3a3456','#40385e'],200,40,120)(g,a,b,w,h)
   g.fillStyle='#3a3254';g.fillRect(-W,N,W*2,S-N);for(let i=0;i<900;i++){g.fillStyle=jit(i%2?'#443c62':'#3a3456',.05);g.fillRect(-W+rnd()*W*2,N+rnd()*(S-N),60+rnd()*60,40+rnd()*40)}
   const st=(pts,w,c1,c2)=>{for(const [ww,c] of [[w,c1],[w-20,c2]]){g.strokeStyle=c;g.lineWidth=ww;g.lineJoin='round';g.beginPath();pts.forEach(p=>g.lineTo(...p));g.stroke()}}
   st([[0,N+40],[0,S]],190,'#6a6090','#8a80b0');st([[-W,FZ],[W,FZ]],170,'#6a6090','#8a80b0')
   st([...oct(RING),oct(RING)[0]],150,'#6a6090','#8a80b0')
   for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])st([[FX+x*250,FZ+z*240],[FX+x*(W-200),FZ+z*(z<0?-N-250:S-300)]],120,'#6a6090','#8a80b0')
   g.fillStyle='#8a80b0';g.beginPath();g.arc(FX,FZ,420,0,TAU);g.fill();for(let r=0;r<6;r++)for(let i=0,n=8+r*8;i<n;i++){let q=i/n*TAU+r*.3;g.fillStyle=jit(r%2?'#9a90c0':'#7a70a4',.05);g.beginPath();g.ellipse(FX+cos(q)*r*64,FZ+sin(q)*r*64,30,24,q,0,TAU);g.fill()}
   for(const [r,c] of [[410,'#ff4ab8'],[424,'#4ae8ff']]){g.strokeStyle=c;g.lineWidth=6;g.globalAlpha=.6;g.beginPath();g.arc(FX,FZ,r,0,TAU);g.stroke()}
   g.globalAlpha=.5;for(const [p,c] of [[[[0,N+40],[0,S]],'#ff4ab8'],[[[-W,FZ],[W,FZ]],'#4ae8ff']]){g.strokeStyle=c;g.lineWidth=5;g.setLineDash([40,26]);g.beginPath();p.forEach(q=>g.lineTo(...q));g.stroke()}g.setLineDash([]);g.globalAlpha=1
   g.fillStyle='#2a3a8a';g.fillRect(-W-200,N-470,W*2+400,330);g.fillStyle='#3a4aa8';g.fillRect(-W-200,N-470,W*2+400,26)})
  cliff(tP,-520,0,['#3a3050','#2e2644','#463a5e'],'#5a5078')
  // 可走：城牆裡面＋城堡橋；護城河不能走
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){let x=GX0+(i+.5)*GC,z=GZ0+(j+.5)*GC,ok=inP(tP,x,z)&&edgeD(tP,x,z)>14;if(ok&&z<N-130&&z>N-480&&abs(x)>110)ok=false;HG[j*GW+i]=ok?0:NaN}
  // 城牆和四個門
  const wall=(x0,z0,x1,z1)=>{let L=hypot(x1-x0,z1-z0),a=atan2(x1-x0,z1-z0);A(new T.BoxGeometry(46,150,L),'#4a4060',(x0+x1)/2,75,(z0+z1)/2,0,{r:[0,a,0]});for(let k=0;k<=L;k+=110){let t=k/L;B('#5a5074',x0+(x1-x0)*t,160,z0+(z1-z0)*t,22,18,22)}for(let k=0;k<=L;k+=46){let t=k/L;blocks.push({x:x0+(x1-x0)*t,z:z0+(z1-z0)*t,r:30})}}
  const GW2=150
  for(const [a,b] of [[[-W,N],[-GW2,N]],[[GW2,N],[W,N]],[[-W,S],[-GW2,S]],[[GW2,S],[W,S]],[[-W,N],[-W,FZ-GW2]],[[-W,FZ+GW2],[-W,S]],[[W,N],[W,FZ-GW2]],[[W,FZ+GW2],[W,S]]])wall(a[0],a[1],b[0],b[1])
  for(const [x,z] of [[-W,N],[W,N],[-W,S],[W,S]]){A(new T.CylinderGeometry(80,95,260,10),'#4a4060',x,130,z);A(new T.ConeGeometry(100,120,10),'#2a2040',x,320,z);glowAt(new T.SphereGeometry(14,8,6),'#ffd84a',x,300,z+90,1.8);blocks.push({x,z,r:100})}
  const gates=[{k:'S',x:0,z:S,ry:0,n:'南門',c:'#5affa8'},{k:'E',x:W,z:FZ,ry:PI/2,n:'東門',c:'#ffd84a'},{k:'W',x:-W,z:FZ,ry:-PI/2,n:'西門',c:'#ff8a4a'}]
  for(const G of gates){let px=cos(G.ry),pz=-sin(G.ry);for(const q of [-1,1]){A(new T.BoxGeometry(80,280,80),'#3a3050',G.x+px*q*GW2,140,G.z+pz*q*GW2);blocks.push({x:G.x+px*q*GW2,z:G.z+pz*q*GW2,r:56})}A(new T.BoxGeometry(GW2*2+80,60,90),'#3a3050',G.x,290,G.z,0,{r:[0,G.ry,0]});glowAt(new T.PlaneGeometry(GW2*1.6,40),G.c,G.x,290,G.z,1.6,.95,G.ry)
   glowAt(new T.TorusGeometry(120,8,8,40),G.c,G.x,130,G.z,1.4,.8,G.ry);glowAt(new T.CircleGeometry(112,32),G.c,G.x,130,G.z,1,.22,G.ry)}
  // 北邊：護城河上的橋和城堡（大遠征從這裡出發）
  {A(new T.BoxGeometry(220,20,360),'#6a6090',0,6,N-300);for(const q of [-1,1])A(new T.BoxGeometry(14,40,360),'#4a4060',q*110,26,N-300)
   let cz=N-700;A(new T.BoxGeometry(900,320,260),'#4a4060',0,160,cz);for(const q of [-1,1]){A(new T.CylinderGeometry(110,125,520,10),'#524870',q*480,260,cz);A(new T.ConeGeometry(140,200,10),'#2a2040',q*480,620,cz);glowAt(new T.PlaneGeometry(80,120),'#ffd88a',q*480,300,cz+128,1.2,.85)}
   A(new T.CylinderGeometry(130,150,680,10),'#5a5078',0,340,cz-40);A(new T.ConeGeometry(170,260,10),'#2a2040',0,810,cz-40);glowAt(new T.OctahedronGeometry(40),'#4ae8ff',0,980,cz-40,1.8,1,0)
   A(new T.BoxGeometry(220,240,20),'#1a1428',0,120,cz+132);glowAt(new T.PlaneGeometry(380,46),'#4ae8ff',0,350,cz+134,1.7,.95);for(let k=0;k<9;k++)glowAt(new T.PlaneGeometry(40,60),'#ffd88a',-360+k*90,240,cz+132,1.1,.8)
   for(let k=-4;k<=4;k++)blocks.push({x:k*110,z:cz+40,r:110})}
  // 噴水池
  {A(new T.CylinderGeometry(200,220,34,28),'#5a5078',FX,17,FZ);A(new T.CylinderGeometry(178,178,8,28),'#5aa8ff',FX,34,FZ);A(new T.CylinderGeometry(70,90,60,16),'#6a6090',FX,60,FZ);A(new T.CylinderGeometry(90,90,8,16),'#7ac8ff',FX,92,FZ);A(new T.CylinderGeometry(22,30,120,10),'#6a6090',FX,140,FZ)
   B('#2a2040',FX,230,FZ,46,44,42);for(const s of [-1,1])A(new T.ConeGeometry(16,34,4),'#2a2040',FX+s*24,278,FZ,0,{r:[0,PI/4,s*-.2]});for(const s of [-1,1])glowAt(new T.SphereGeometry(7,10,8),'#ffd84a',FX+s*16,238,FZ+38,1.8)
   for(let k=0;k<10;k++){let a=k/10*TAU;glowAt(new T.SphereGeometry(10,8,6),'#bfe8ff',FX+cos(a)*120,70+(k%2)*20,FZ+sin(a)*120,1.4,.7)}glowAt(new T.TorusGeometry(205,5,6,64),'#ff4ab8',FX,38,FZ,1.4,.9).rotation.x=PI/2;blocks.push({x:FX,z:FZ,r:225})}
  // 房子：街區裡的霓虹店面（避開大路、環狀路、斜大道、廣場）
  const TRX=W-650,TRZ=FZ-900,JPX=-W+700,JPZ=FZ+700
  const onRoad=(x,z)=>{if(abs(x)<190||abs(z-FZ)<180)return true;if(hypot(x-TRX,z-TRZ)<520||hypot(x-JPX,z-JPZ)<560)return true;let d=hypot(x-FX,(z-FZ)/.95);if(d<600)return true;let p=oct(RING),best=1e9;for(let i=0;i<8;i++){let [ax,az]=p[i],[bx,bz]=p[(i+1)%8],dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)),qx=ax+dx*t,qz=az+dz*t;best=min(best,hypot(x-qx,z-qz))}if(best<200)return true
   for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){let ax=FX+sx*250,az=FZ+sz*240,bx=FX+sx*(W-200),bz=FZ+sz*(sz<0?-N-250:S-300),dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz));if(hypot(x-(ax+dx*t),z-(az+dz*t))<170)return true}return false}
  const houses=[]
  // 商店街（南大街兩側）上原本有幾棟格子房會蓋住商人：照樣佔一個編號（出租編號不變），但不蓋出來
  const merZone=(x,z)=>abs(x)>200&&abs(x)<500&&z>FZ+560&&z<FZ+1440
  const house=(x,z,ry,w,c,sc,i,grid)=>{let d=140,H=150+(i%3)*40,ux=sin(ry),uz=cos(ry);if(grid&&merZone(x,z)){jit(c,.05);jit('#3a2a5a',.05);houses.push({x,z,ry,w,d,H,id:houses.length,hid:1});return}
   // 格子房縮小一點，房子之間一定留得出可以走的巷子（亂數用量不變，出租編號不變）
   if(grid){w=Math.round(w*.72);d=115}A(new T.BoxGeometry(w,H,d),jit(c,.05),x,H/2,z,0,{r:[0,ry,0]});A(new T.ConeGeometry(w*.66,80,4),jit(['#6a2a3a','#3a2a5a','#2a4a5a'][i%3],.05),x,H+38,z,0,{r:[0,ry+PI/4,0],s:[1,1,.75]})
   glowAt(new T.PlaneGeometry(w*.6,26),sc,x+ux*(d/2+3),H-30,z+uz*(d/2+3),1.5,.9,ry);glowAt(new T.PlaneGeometry(30,30),'#ffd88a',x+ux*(d/2+2),H*.45,z+uz*(d/2+2),1.1,.8,ry);{let r=min(w,d)/2,o=(max(w,d)-min(w,d))/2,ax=w>=d?cos(ry):sin(ry),az=w>=d?-sin(ry):cos(ry);if(o<8)blocks.push({x,z,r:r+4});else for(const k of [-1,0,1])blocks.push({x:x+ax*o*k,z:z+az*o*k,r:r+2})}houses.push({x,z,ry,w,d,H,id:houses.length})}
  {let i=0;for(let z=N+180;z<S-140;z+=230)for(let x=-W+170;x<W-140;x+=240){let hx=x+rnd()*50-25,hz=z+rnd()*50-25;if(onRoad(hx,hz)||rnd()<.12)continue;let ry=abs(hx)>abs(hz-FZ)*1.2?(hx>0?-PI/2:PI/2):(hz>FZ?PI:0);house(hx,hz,ry,140+rnd()*50,['#3a2a52','#2a3a5a','#4a2a4a','#2a4248','#4a3a2a'][i%5],NEON[i%NEON.length],i,1);i++}}
  // 路燈、燈串
  for(let i=0;i<16;i++){let a=i/16*TAU+.1,x=FX+cos(a)*520,z=FZ+sin(a)*500;A(new T.CylinderGeometry(6,9,170,8),'#1a1428',x,85,z);glowAt(new T.SphereGeometry(15,12,8),NEON[i%NEON.length],x,180,z,1.7);blocks.push({x,z,r:14})}
  for(const [x0,z0,x1,z1] of [[0,N+80,0,FZ-430],[0,FZ+430,0,S-60],[-W+60,FZ,-430,FZ],[430,FZ,W-60,FZ]])for(let k=0,L=hypot(x1-x0,z1-z0);k<L;k+=150){let t=k/L,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;for(const q of [-1,1]){let ox=abs(x1-x0)>1?0:q*120,oz=abs(x1-x0)>1?q*110:0;glowAt(new T.SphereGeometry(8,8,6),NEON[(k/150|0)%NEON.length],x+ox,120,z+oz,1.6,.9)}}
  // NPC 位置：轉職教官各自在環狀路上有攤位（掛職業旗）；商店在南大街市集；遠征隊長在城堡橋頭；野外傳送門在三個城門
  const jobs=[],shops=[],talk=[],FLAG=['#e8604a','#8a6aff','#5ad06a','#5a5a7a','#3aa8c8','#ffe27a','#3a3a5a','#c8a86a','#6a3a8a']
  for(let i=0;i<9;i++){let a=PI*.62+(i/8)*PI*1.76,x=JPX+cos(a)*360,z=JPZ+sin(a)*360,ry=atan2(JPX-x,JPZ-z),ox=x-sin(ry)*120,oz=z-cos(ry)*120
   A(new T.CylinderGeometry(6,6,260,6),'#2a2040',ox,130,oz);let fl=new T.Mesh(new T.PlaneGeometry(70,110),new T.MeshStandardMaterial({color:FLAG[i],side:T.DoubleSide,emissive:FLAG[i],emissiveIntensity:.35}));fl.position.set(ox+cos(ry)*38,210,oz-sin(ry)*38);fl.rotation.y=ry+PI/2;root.add(fl)
   A(new T.CylinderGeometry(70,76,12,16),'#6a6090',x,6,z);glowAt(new T.TorusGeometry(72,3,6,32),FLAG[i],x,14,z,1.4,.8).rotation.x=PI/2;jobs.push({x,z,ry,c:FLAG[i],sx:ox,sz:oz,i})}
  for(let k=0;k<6;k++){let side=k%2?1:-1,z=FZ+700+(k>>1)*300,x=side*290,ry=side>0?-PI/2:PI/2;house(x+side*120,z,ry,160,'#4a3a2a',NEON[k],k);shops.push({x,z,ry,c:NEON[k],sx:x+side*120,sz:z})}
  for(let k=0;k<4;k++){let a=PI/4+k*PI/2,x=FX+cos(a)*330,z=FZ+sin(a)*320;talk.push({x,z,ry:atan2(FX-x,FZ-z),c:'#ffe27a'})}

  // 轉職教官廣場：九位教官圍成一圈，中間一個大徽章地板
  {A(new T.CylinderGeometry(470,480,10,40),'#5a4a80',JPX,5,JPZ);glowAt(new T.TorusGeometry(470,6,6,64),'#ffd84a',JPX,12,JPZ,1.4,.8).rotation.x=PI/2;glowAt(new T.TorusGeometry(200,5,6,48),'#b07aff',JPX,12,JPZ,1.5,.9).rotation.x=PI/2
   A(new T.CylinderGeometry(60,70,90,12),'#6a6090',JPX,45,JPZ);glowAt(new T.OctahedronGeometry(34),'#ffd84a',JPX,140,JPZ,1.8);blocks.push({x:JPX,z:JPZ,r:72})}
  // 稻草人訓練場：沙地、木圍欄、三個稻草人樁（在 town.js 放可以打的稻草人）
  {A(new T.CylinderGeometry(430,440,8,40),'#8a7050',TRX,4,TRZ);for(let k=0;k<26;k++){let a=k/26*TAU;if(abs(angd(a,PI*.75))<.35)continue;let x=TRX+cos(a)*450,z=TRZ+sin(a)*450;A(new T.BoxGeometry(14,70,14),'#6a4a2a',x,35,z);A(new T.BoxGeometry(14,10,120),'#7a5a32',x,60,z,0,{r:[0,-a,0]});blocks.push({x,z,r:16})}
   glowAt(new T.TorusGeometry(440,4,6,64),'#ffb04a',TRX,10,TRZ,1.2,.6).rotation.x=PI/2}
  const special={ex:{x:0,z:N-90,ry:0,c:'#4ae8ff',sx:0,sz:N-700},party:{x:180,z:N+120,ry:0,c:'#5affa8'},field:{x:0,z:S-190,ry:PI,c:'#5affa8',sx:0,sz:S}}
  for(const g of chunks.values()){Cat.bake(g);solid(g)}
  root.updateMatrixWorld(true);root.traverse(o=>{o.matrixAutoUpdate=false})
  const map=document.createElement('canvas');map.width=680;map.height=600;{let g=map.getContext('2d');g.fillStyle='#1a1a46';g.fillRect(0,0,680,600);g.fillStyle='#3a3050';g.beginPath();tP.forEach(p=>g.lineTo(...mp(...p)));g.fill()}
  return {ghosts,spots:[],chests:[],map,sea,hz:[],belts:[],stones:[],guards:[],town:{jobs,shops,talk,special,gates,start:[0,FZ+560],P:tP,houses,train:{x:TRX,z:TRZ},jp:{x:JPX,z:JPZ}}}}
 // ---- 海 ----
 let sea=new T.Mesh(new T.CircleGeometry(9000,48),new T.MeshStandardMaterial({color:'#1f9cb4',roughness:.4,metalness:.05}));sea.rotation.x=-PI/2;sea.position.set(300,WATER,200);sea.receiveShadow=true;root.add(sea)
 // ---- 島 ----
 const BR=['#b8693a','#a85a32','#c87a48'],LIP='#7cc850'
 const cP=blob(0,0,680,560,.09),gP=blob(-2050,-60,1050,760,.15),gB=blob(-1960,240,1260,900,.1),bP=blob(...BOSSC,760,600,.05),hP=blob(-2480,-430,340,200,.1,36)
 const TG=TH.g,TD=TH.d,TF=TH.f,TV=TH.v
 let SZ=0;for(let z=300;z<1000;z+=6)if(inP(gP,-1905,z))SZ=z
 if(OP.g){stairs(-1905,SZ+8,-66,0,210,0,4)
 {let x=-2440,z=-430,dx=sin(.35),dz=cos(.35);while(inP(hP,x,z)){x+=dx*4;z+=dz*4}stairs(x+dx*8,z+dz*8,0,96,180,.35,5)}
 top(gB,-66,(g,a,b,w,h)=>patchy(TG.sand[0],TG.sand[1],300,40,160)(g,a,b,w,h));foam(gB,TG.dark)
 top(gP,0,(g,a,b,w,h)=>{patchy(TG.gr[0],TG.gr[1],420)(g,a,b,w,h);let R=TG.road;road(g,smooth([-860,20],[-2000,-60],-70),104,...R);road(g,smooth([-2000,-60],[-2780,60],80),88,...R);road(g,smooth([-2000,-60],[-1905,SZ],60),96,...R);road(g,smooth([-2130,-60],[-2350,-190],20),84,...R);if(TG.grave)for(let i=0;i<14;i++){let x=-3000+rnd()*2000,z=-700+rnd()*1300;soft(g,'#3a3450',x,z,90+rnd()*90,.5)}if(TG.cart){g.strokeStyle='#5a4030';g.lineWidth=7;for(const o of [-10,10]){g.beginPath();smooth([-900,40+o],[-2700,80+o],60).forEach(p=>g.lineTo(...p));g.stroke()}}});cliff(gP,-70,0,TG.cl,TG.lip)
 top(hP,96,patchy(TG.hi[0],TG.hi[1],60));cliff(hP,0,96,TG.cl,TG.hlip,50)}
 if(CF.mode!=='field'){top(cP,0,(g,a,b,w,h)=>{patchy('#8cd05a',['#7ac44c','#a0dc6c','#6ab844','#98d862'],160)(g,a,b,w,h);for(const e of [[-760,20],[-90,-640]])road(g,smooth([0,0],e,30),92);soft(g,'#e8dcc0',0,0,300,1);for(let r=0;r<5;r++)for(let i=0,n=6+r*7;i<n;i++){let q=i/n*TAU+r;g.fillStyle=jit('#d8c8a4',.06);g.beginPath();g.ellipse(cos(q)*r*56,sin(q)*r*56,26,22,q,0,TAU);g.fill()}});foam(cP);cliff(cP,-150,0,BR,LIP)}
 if(CF.mode!=='field'){top(bP,0,(g,a,b,w,h)=>{patchy('#a494dc',['#b4a4ea','#9484cc','#c0b4f0'],220)(g,a,b,w,h);let [x,z]=BOSSC;for(const [r,l,c] of [[470,10,'#f4ecff'],[440,4,'#ffe9a0'],[250,8,'#f4ecff'],[100,6,'#ffe9a0']]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.arc(x,z,r,0,TAU);g.stroke()}g.lineWidth=6;g.strokeStyle='#fff2c0';for(let s=0;s<2;s++){g.beginPath();for(let i=0;i<4;i++){let q=i*TAU/3+s*PI/3+.52;g.lineTo(x+cos(q)*440,z+sin(q)*440)}g.stroke()}g.fillStyle='#fff2c0';for(const [u,v,p,q] of [[0,16,42,34],[-46,-22,15,19],[-18,-50,15,19],[18,-50,15,19],[46,-22,15,19]]){g.beginPath();g.ellipse(x+u,z+v,p,q,0,0,TAU);g.fill()}});foam(bP,1);cliff(bP,-150,0,['#7a68b0','#6a58a0','#8c7ac0'],'#b8a4ec')}
 if(OP.g)bridge([-640,20],[-1040,30]);if(CF.mode!=='field')bridge([-90,-500],[-260,-1350])
 // ---- 沙漠、工廠、火山（地形） ----
 const voids=[],hz=[],isl={g:{P:gP},d:{},f:{},v:{}},edgePt=(P,cx,cz,tx,tz,back=46)=>{let L=hypot(tx-cx,tz-cz),x=cx,z=cz,ux=(tx-cx)/L,uz=(tz-cz)/L;while(inP(P,x,z)){x+=ux*6;z+=uz*6}return [x-ux*back,z-uz*back]}
 seedDo(41,()=>{
  const dP=isl.d.P=blob(330,2400,1420,980,.12,72),dB=isl.d.B=blob(330,2430,1640,1180,.08,72),fP=isl.f.P=blob(2520,90,1400,900,.1,72),vP=isl.v.P=blob(1880,-2190,1290,880,.12,72)
  const oP=isl.d.O=blob(-420,2620,230,150,.12,30),dH=isl.d.H=blob(1080,2860,330,210,.1,36),vH=isl.v.H=blob(2500,-2560,330,200,.1,36)
  // 樓梯
  if(OP.d){{let [x,z]=edgePt(dP,330,2400,330,4200,-8);stairs(x,z,-66,0,220,0,4)}{let [x,z]=edgePt(dP,330,2400,-1500,2250,-8);stairs(x,z,-66,0,200,-PI/2+.08,4)}}
  if(OP.d){let [x,z]=edgePt(dH,1080,2860,840,2400,-8);stairs(x,z,0,96,180,atan2(840-1080,2400-2860),5)}if(OP.v){let [x,z]=edgePt(vH,2500,-2560,2280,-2100,-8);stairs(x,z,0,96,180,atan2(2280-2500,460),5)}
  const SAND=['#f8dea0','#e4bc70','#f4d690','#dcae62'],DR=['#d89a58','#c88848','#e4ac6c'],VR=['#4a3438','#3a282e','#5c4044']
  if(OP.d){top(dB,-66,patchy(TD.sand[0],TD.sand[1],160,40,170));foam(dB,TD.dark)
  top(dP,0,(g,a,b,w,h)=>{patchy(TD.gr[0],TD.gr[1],340,40,180)(g,a,b,w,h);if(TD.key!=='beach'){g.globalAlpha=.3;g.strokeStyle=TD.key==='desert'?'#d0a058':TD.key==='snow'?'#b8d0e8':'#5a5a78';g.lineWidth=5;for(let i=0;i<80;i++){let x=a+rnd()*w,z=b+rnd()*h;g.beginPath();g.moveTo(x,z);g.quadraticCurveTo(x+60,z-22,x+130,z);g.stroke()}g.globalAlpha=1}let R=TD.road;road(g,smooth([140,1420],[330,2300],40),110,...R);road(g,smooth([330,2300],[-1050,2280],60),96,...R);road(g,smooth([330,2300],[860,2480],20),90,...R);road(g,smooth([330,2300],[330,3350],30),96,...R)
   soft(g,TD.key==='snow'?'#d8ecf8':TD.key==='thunder'?'#6a6a84':TD.key==='beach'?'#f8ecc8':'#7ac85a',-420,2620,330,.9);g.fillStyle=TD.key==='snow'?'#9ad4f4':'#2ab4c8';g.beginPath();oP.forEach(p=>g.lineTo(...p));g.fill();g.strokeStyle='#bff4ee';g.lineWidth=9;g.closePath();g.stroke()});cliff(dP,-70,0,TD.cl,TD.lip);voids.push((x,z)=>inP(oP,x,z))
  top(dH,96,patchy(TD.hi[0],TD.hi[1],60));cliff(dH,0,96,TD.cl,TD.hlip,50)}
  if(OP.f){top(fP,0,(g,a,b,w,h)=>{patchy(TF.gr[0],TF.gr[1],340)(g,a,b,w,h);if(TF.key==='factory')for(let i=0;i<60;i++){let x=a+rnd()*w,z=b+rnd()*h;g.fillStyle=jit('#8c989e',.05);g.fillRect(x,z,130,96);g.strokeStyle='#76828a';g.lineWidth=5;g.strokeRect(x,z,130,96)}
   else if(TF.key==='yarn'){g.globalAlpha=.35;for(let i=0;i<70;i++){let x=a+rnd()*w,z=b+rnd()*h;g.strokeStyle=['#ffffff','#ff8ab0','#8ac8f0','#ffd86a'][i%4];g.lineWidth=4;g.setLineDash([10,8]);g.beginPath();g.arc(x,z,30+rnd()*60,0,TAU);g.stroke()}g.setLineDash([]);g.globalAlpha=1}
   else if(TF.key==='cloud')for(let i=0;i<50;i++)soft(g,'#ffffff',a+rnd()*w,b+rnd()*h,60+rnd()*120,.7)
   else if(TF.key==='void'){for(let i=0;i<30;i++){let x=a+rnd()*w,z=b+rnd()*h,p=[[x,z]];for(let k=0;k<6;k++)p.push([p[k][0]+(rnd()-.5)*120,p[k][1]+(rnd()-.5)*120]);for(const [ww,c] of [[12,'#1a0e2a'],[5,'#b07aff']]){g.strokeStyle=c;g.lineWidth=ww;g.beginPath();p.forEach(q=>g.lineTo(...q));g.stroke()}}for(let i=0;i<300;i++){g.fillStyle=i%3?'#ffffff':'#c8a8ff';g.globalAlpha=.6;g.fillRect(a+rnd()*w,b+rnd()*h,3,3)}g.globalAlpha=1}
   for(const q of [[[1150,20],[3750,60]],[[2300,40],[2200,-760]],[[2700,50],[2650,880]]])road(g,smooth(q[0],q[1],20),150,...TF.road);if(TF.key==='factory'){g.strokeStyle='#e8b43a';g.lineWidth=9;g.setLineDash([46,30]);g.beginPath();g.moveTo(1200,24);g.lineTo(3700,58);g.stroke();g.setLineDash([])}});foam(fP,TF.dark);cliff(fP,-150,0,TF.cl,TF.lip)}
  // 熔岩池
  if(OP.v)for(const [x,z,r] of [[1330,-2330,120],[1560,-1760,100],[2310,-1830,125],[2760,-2190,110],[1180,-1950,90],[2050,-1540,95]])hz.push({k:'lava',x,z,r})
  if(OP.v){top(vP,0,(g,a,b,w,h)=>{patchy(TV.gr[0],TV.gr[1],320)(g,a,b,w,h);if(TV.key==='volcano')for(let i=0;i<40;i++){let p=[[a+rnd()*w,b+rnd()*h]];for(let k=0;k<5;k++)p.push([p[k][0]+(rnd()-.4)*90,p[k][1]+(rnd()-.5)*80]);for(const [ww,c] of [[14,'#8a2e1a'],[6,'#e8642a']]){g.strokeStyle=c;g.lineWidth=ww;g.beginPath();p.forEach(q=>g.lineTo(...q));g.stroke()}}
   else if(TV.key==='star')for(let i=0;i<500;i++){g.fillStyle=i%4?'#ffffff':'#ffe46a';g.globalAlpha=.4+rnd()*.5;let r=1+rnd()*3;g.fillRect(a+rnd()*w,b+rnd()*h,r,r)}else if(TV.key==='reef')for(let i=0;i<90;i++)soft(g,['#ff9ac0','#ffb86a','#c89aff'][i%3],a+rnd()*w,b+rnd()*h,20+rnd()*40,.4);else for(let i=0;i<60;i++)soft(g,'#2e4a30',a+rnd()*w,b+rnd()*h,40+rnd()*90,.5)
   g.globalAlpha=1;let R=TV.road;road(g,smooth([900,-1480],[1500,-2030],40),100,...R);road(g,smooth([1500,-2030],[2350,-2080],-70),100,...R);road(g,smooth([2350,-2080],[2250,-1450],20),100,...R)
   for(const q of hz)if(q.k==='lava'){for(const [r,c] of [[1.24,TV.pool[0]],[1.06,TV.pool[1]],[.92,TV.pool[2]],[.62,TV.pool[3]]]){g.fillStyle=c;g.beginPath();for(let i=0;i<26;i++){let u=i/26*TAU,m=q.r*r*(1+.09*sin(u*3+q.x)+.06*sin(u*5));g.lineTo(q.x+cos(u)*m,q.z+sin(u)*m)}g.fill()}}});foam(vP,TV.dark);cliff(vP,-150,0,TV.cl,TV.lip)
  top(vH,96,patchy(TV.hi[0],TV.hi[1],60));cliff(vH,0,96,TV.cl,TV.hlip,50)}
  // 流沙、輸送帶
  if(OP.d)for(const [x,z,r] of [[-150,2020,120],[760,2130,130],[80,2830,130],[1400,2350,120]])hz.push({k:'sand',x,z,r})
  if(OP.f)for(const [x,z,w,l,d] of [[1750,300,150,620,0],[2950,-260,150,620,PI],[2300,520,150,480,PI/2],[3260,340,150,460,-PI/2]])hz.push({k:'belt',x,z,w,l,d})
  if(OP.d)bridge(edgePt(cP,0,0,160,1500),edgePt(dP,330,2400,160,900));if(OP.f)bridge(edgePt(cP,0,0,1400,30),edgePt(fP,2520,90,900,30));if(OP.v)bridge(edgePt(cP,0,0,900,-900),edgePt(vP,1880,-2190,700,-960));if(OP.f&&OP.v)bridge(edgePt(fP,2520,90,2250,-1200),edgePt(vP,1880,-2190,2250,-1000))
  if(OP.g&&OP.d)bridge(edgePt(gB,-1960,240,-1500,1700,60),edgePt(dB,330,2430,-1500,2000,60),-66)})
 // ---- 可走高度表 ----
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){let x=GX0+(i+.5)*GC,z=GZ0+(j+.5)*GC,h=NaN
  if(OP.g&&inP(hP,x,z)&&edgeD(hP,x,z)>10)h=96;else if(OP.d&&inP(isl.d.H,x,z)&&edgeD(isl.d.H,x,z)>10||OP.v&&inP(isl.v.H,x,z)&&edgeD(isl.v.H,x,z)>10)h=96;else if(OP.g&&inP(gP,x,z)||CF.mode!=='field'&&(inP(cP,x,z)||inP(bP,x,z))||OP.d&&inP(isl.d.P,x,z)||OP.f&&inP(isl.f.P,x,z)||OP.v&&inP(isl.v.P,x,z))h=0;else if(OP.g&&inP(gB,x,z)&&edgeD(gB,x,z)>14||OP.d&&inP(isl.d.B,x,z)&&edgeD(isl.d.B,x,z)>14)h=-66
  if(h===0&&voids.some(f=>f(x,z)))h=NaN
  for(const r of ramps){let [l,m]=rampAt(r,x,z),len=r.n*36;if(abs(l)<r.w/2-4&&m>-30&&m<len+16)h=r.y1-clamp((m+10)/(len+10))*(r.y1-r.y0)}
  for(const [a,b,y] of bridges){let L=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,u=((x-a[0])*ux+(z-a[1])*uz)/L,v=abs(-(x-a[0])*uz+(z-a[1])*ux);if(u>-.02&&u<1.02&&v<62)h=y+6+sin(clamp(u)*PI)*34;else if(u>.03&&u<.97&&v<100&&h!==y)h=NaN}
  HG[j*GW+i]=h}
 // ---- 主題擺設 ----
 const once=f=>{let v;return()=>v??=f()},glowAt=(geo,c,x,y,z,k=1.4,o=1,s)=>{let m=new T.Mesh(geo,GLOW(c,k,o));m.position.set(x,y,z);if(s)m.scale.set(...s);root.add(m);return m}
 // 共用小模型（用到才做）
 const CRYS=[0,1,2].map(v=>once(()=>stamp(()=>{let C=(TG.tp&&TG.tp.length>1?TG.tp:['#8ae8ff','#c8b8ff','#ffffff']);A(new T.DodecahedronGeometry(34,0),jit('#5a5470',.06),0,14,0,0,{s:[1.3,.5,1.1]});for(let k=0;k<4+v;k++){let a=k*1.7+v,r=k?18+k*4:0,h=k?70+((k*37)%40):120;A(new T.OctahedronGeometry(1,0),jit(C[(k+v)%C.length],.05),cos(a)*r,h*.45,sin(a)*r,0,{s:[16+(k?0:6),h*.5,16+(k?0:6)],r:[sin(a)*.3*(k?1:0),a,-cos(a)*.3*(k?1:0)]})}})))
 const DEAD=once(()=>stamp(()=>{A(new T.CylinderGeometry(8,17,120,7),'#4a3a48',0,60,0,0,{r:[0,0,.08]});for(let k=0;k<5;k++){let a=k*1.3,h=70+k*12;A(new T.CylinderGeometry(3,7,60-k*5,5),'#54424e',cos(a)*18,h,sin(a)*18,0,{r:[sin(a)*.9,0,-cos(a)*.9]})}for(let k=0;k<3;k++)B('#7affb0',cos(k*2.1)*40,108+k*14,sin(k*2.1)*40,5,5,5,0)}))
 const TOMB=[0,1].map(v=>once(()=>stamp(()=>{A(new T.BoxGeometry(70,14,40),'#6a6478',0,7,0);if(v){A(new T.BoxGeometry(14,90,14),'#a8a0b8',0,58,0);A(new T.BoxGeometry(56,14,14),'#a8a0b8',0,78,0)}else{A(new T.BoxGeometry(56,70,18),'#9a92ac',0,48,0);A(new T.CylinderGeometry(28,28,18,16,1,false,0,PI),'#9a92ac',0,83,0,0,{r:[PI/2,0,PI/2]})}})))
 const PUMP=once(()=>stamp(()=>{for(let k=0;k<6;k++)B(k%2?'#ff8a2a':'#f07a1e',cos(k*1.05)*12,24,sin(k*1.05)*12,20,22,20,0);A(new T.CylinderGeometry(3,4,14,6),'#5a7a2a',0,50,0);for(const q of [-1,1])B('#ffe46a',q*9,28,22,4,5,2,0)}))
 const MUSH=[0,1,2].map(v=>once(()=>stamp(()=>{let c=['#e8505a','#a86ae0','#5aa8e8'][v];A(new T.CylinderGeometry(16,22,110,10),'#fff0dc',0,55,0);A(new T.SphereGeometry(1,16,10,0,TAU,0,PI/2),c,0,104,0,0,{s:[80,56,80]});A(new T.CylinderGeometry(78,78,6,16),'#ffe2c4',0,106,0);for(let k=0;k<7;k++){let a=k*.9,r=k?44:0;B('#ffffff',cos(a)*r,142+(k?-14:16),sin(a)*r,10,6,10,0)}})))
 const CORAL=[0,1,2].map(v=>once(()=>stamp(()=>{let c=['#ff8ab0','#ffa85a','#b88aff'][v];B(jit('#d8c8a8'),0,10,0,40,14,34,0);for(let k=0;k<6;k++){let a=k*1.1+v,l=50+(k*29)%50;A(Cat.caps(9,l),jit(c,.06),cos(a)*14,l*.5+10,sin(a)*14,0,{r:[sin(a)*.5,0,-cos(a)*.5]});B(jit(c,.04),cos(a)*(14+l*.45),l+16,sin(a)*(14+l*.45),11,11,11,0)}})))
 const PINE=once(()=>stamp(()=>{A(new T.CylinderGeometry(9,12,40,7),'#6a4a3a',0,20,0);for(let k=0;k<4;k++){A(new T.ConeGeometry(62-k*13,62,8),jit('#3a7a5a',.04),0,48+k*38,0);A(new T.ConeGeometry(50-k*11,24,8),'#ffffff',0,70+k*38,0)}}))
 const SNOWMAN=once(()=>stamp(()=>{B('#ffffff',0,32,0,34,32,34,0);B('#ffffff',0,82,0,24,23,24,0);B('#ff8a2a',0,84,26,4,4,12,0);for(const q of [-1,1])B('#2a2a3a',q*8,90,21,3.4,3.4,2,0);A(new T.CylinderGeometry(16,18,22,10),'#4a6ae0',0,112,0)}))
 const ROD=once(()=>stamp(()=>{A(new T.CylinderGeometry(22,30,24,6),'#4a4a62',0,12,0);A(new T.CylinderGeometry(7,9,160,6),'#8a8aa4',0,100,0);for(let k=0;k<3;k++)A(new T.TorusGeometry(16,3,6,16),'#d8c040',0,60+k*40,0,0,{r:[PI/2,0,0]});B('#fff4a0',0,190,0,14,14,14,0)}))
 const SHELL=[0,1].map(v=>once(()=>stamp(()=>{if(v){for(let k=0;k<5;k++)A(Cat.caps(8,34),'#ff8a6a',cos(k*1.257)*17,6,sin(k*1.257)*17,0,{r:[PI/2,-k*1.257+PI/2,0]});B('#ffb08a',0,8,0,12,6,12,0)}else{for(let k=0;k<5;k++)A(new T.ConeGeometry(30-k*5,34,12),jit('#ffe0c8',.03),0,16+k*14,0,0,{r:[0,k,.18]});B('#ffc8b0',0,20,22,22,16,10,0)}})))
 const CASTLE=once(()=>stamp(()=>{A(new T.BoxGeometry(80,46,80),'#f0d494',0,23,0);for(const [a,b] of [[-36,-36],[36,-36],[-36,36],[36,36]]){A(new T.CylinderGeometry(15,17,66,8),'#f4dca0',a,33,b);A(new T.ConeGeometry(17,22,8),'#e8c47a',a,77,b)}A(new T.ConeGeometry(4,30,4),'#ff6a8a',0,70,0)}))
 const SPOOL=[0,1,2].map(v=>once(()=>stamp(()=>{let c=['#ff8ab0','#7ac8f0','#ffd86a'][v];for(const y of [6,94])A(new T.CylinderGeometry(42,42,12,18),'#d8a46a',0,y,0);A(new T.CylinderGeometry(34,34,76,18),c,0,50,0);for(let k=0;k<5;k++)A(new T.TorusGeometry(34.5,1.6,5,24),jit(c,.15),0,18+k*16,0,0,{r:[PI/2,0,.05*k]});A(new T.CylinderGeometry(9,9,104,8),'#c8945a',0,50,0)})))
 const BUTTON=[0,1].map(v=>once(()=>stamp(()=>{let c=v?'#8ac8f0':'#ffb84a';A(new T.CylinderGeometry(40,40,14,24),c,0,40,0,0,{r:[PI/2-.25,0,0]});for(const [a,b] of [[-10,-10],[10,-10],[-10,10],[10,10]])A(new T.CylinderGeometry(5,5,16,8),'#5a3a4a',a,40+b,b*.25+1,0,{r:[PI/2-.25,0,0]})})))
 const CLOUDP=[0,1].map(v=>once(()=>stamp(()=>{for(let k=0;k<7;k++){let a=k*.9,r=k?32:0;B(k%3?'#ffffff':'#eef6ff',cos(a)*r,30+(k%2)*14+(k?0:16),sin(a)*r*.8,30-k%2*6,24,28,0)}if(v)for(let k=0;k<6;k++)A(new T.TorusGeometry(70-k*7,4,6,24,PI),['#ff6a6a','#ffa84a','#ffe46a','#6ad86a','#5aa8ff','#a87aff'][k],0,10,0,0)})))
 const OBEL=once(()=>stamp(()=>{A(new T.CylinderGeometry(30,40,22,4),'#2a1c40',0,11,0,0,{r:[0,PI/4,0]});A(new T.CylinderGeometry(10,24,150,4),'#3a2858',0,96,0,0,{r:[0,PI/4,0]});A(new T.OctahedronGeometry(16),'#c890ff',0,192,0,0,{s:[1,1.6,1]})}))
 const SLAMP=once(()=>stamp(()=>{A(new T.CylinderGeometry(24,30,16,8),'#3a4490',0,8,0);A(new T.CylinderGeometry(8,10,110,8),'#c8b880',0,70,0);A(new T.OctahedronGeometry(18),'#ffe46a',0,140,0,0,{s:[1,1,.4]});for(let k=0;k<4;k++)B('#c8a8ff',cos(k*1.57)*20,116,sin(k*1.57)*20,5,5,5,0)}))
 const ORE=once(()=>stamp(()=>{A(new T.DodecahedronGeometry(40,0),'#7a6458',0,30,0,0,{s:[1,.8,.9]});for(let k=0;k<6;k++)B(k%2?'#ffd84a':'#8ae8ff',cos(k*1.05)*30,30+sin(k*2)*14,sin(k*1.05)*28,7,7,7,0)}))
 const CART=once(()=>stamp(()=>{A(new T.BoxGeometry(80,40,54),'#8a5a3a',0,36,0);A(new T.BoxGeometry(84,6,58),'#6a6a74',0,58,0);for(let k=0;k<5;k++)B(k%2?'#ffd84a':'#8ae8ff',(k-2)*14,62,(k%2-.5)*14,12,10,12,0);for(const a of [-26,26])for(const b of [-28,28])A(new T.CylinderGeometry(11,11,6,12),'#3a3a44',a,12,b,0,{r:[PI/2,0,0]})}))
 const rockC={mine:rockM('#8a6a5a'),grave:rockM('#6a6478'),crystal:rockM('#8aa8d8'),meadow:ROCK}
 const G_ROCK=rockC[TG.key]||ROCK,gShell=['garden','meadow'].includes(TG.key)
 const gTree=(x,z,s,y=0)=>{let k=TG.key;if(k==='garden'||k==='meadow'||k==='jungle'||k==='heaven'){tree(x,z,s*(k==='jungle'?1.25:1),k==='meadow'||k==='heaven'?[0,0,3,1][floor(rnd()*4)]:k==='jungle'?[0,2,2,1][floor(rnd()*4)]:[0,0,3,2,1][floor(rnd()*5)],y);return}
  if(k==='grave'||k==='dragon'||k==='abyss'){put(DEAD(),x,y,z,s*1.1,rnd()*6,200);blocks.push({x,z,r:20*s});return}put(CRYS[floor(rnd()*3)](),x,y,z,s,rnd()*6,180);blocks.push({x,z,r:30*s})}
 const gAlt=(x,z)=>{let k=TG.key,M=k==='mine'?(rnd()<.5?CART():ORE()):k==='grave'?(rnd()<.6?TOMB[floor(rnd()*2)]():PUMP()):k==='crystal'?ORE():null;if(!M){put(TOTEM,x,0,z,1,0);blocks.push({x,z,r:36});return}put(M,x,0,z,1,rnd()*6);blocks.push({x,z,r:40})}
 const gSmall=(x,z,y,i,Th=TG)=>{let k=Th.key;if(k==='garden'||k==='meadow'||k==='desert'){i%3?grass(x,z,y,y<0?'#7aa84a':'#4a9a34'):flower(x,z,y);return}
  if(k==='grave'){if(i%7===0)B('#7affb0',x,y+30,z,5,5,5,0);else grass(x,z,y,'#4a4060');return}if(k==='mine'||k==='crystal'){if(i%2)B(jit(k==='mine'?'#6a5448':'#9ab8e0'),x,y+4,z,8+rnd()*8,6,8,0);else A(new T.OctahedronGeometry(1,0),['#8ae8ff','#c8b8ff','#ffd84a'][i%3],x,y+10,z,0,{s:[5,12,5]});return}
  if(k==='snow'){B('#ffffff',x,y+4,z,14,6,12,0);return}if(k==='thunder'){grass(x,z,y,'#6a6a84');return}if(k==='beach'){B('#fff4ea',x,y+2,z,8,5,7,0);return}grass(x,z,y,Th.gr[1][0])}
 const gBeach=(x,z)=>{let k=TG.key;if(k==='garden'||k==='meadow'){rnd()<.45?palm(x,z,.9+rnd()*.3,-66):rock(x,z,.5+rnd()*.5,-66,SROCK);return}if(k==='grave'&&rnd()<.5){put(TOMB[floor(rnd()*2)](),x,-66,z,.9,rnd()*6);blocks.push({x,z,r:34});return}if(k!=='grave'&&rnd()<.4){put(CRYS[floor(rnd()*3)](),x,-66,z,.7,rnd()*6);blocks.push({x,z,r:24});return}rock(x,z,.5+rnd()*.5,-66,G_ROCK)}
 const dPalm=(x,z,s,y)=>{let k=TD.key;if(k==='snow'){put(PINE(),x,y,z,s,rnd()*6,200);blocks.push({x,z,r:26*s});return}if(k==='thunder'){if(rnd()<.5){put(ROD(),x,y,z,s*.8,0);blocks.push({x,z,r:22})}else rock(x,z,.5+rnd()*.5,y,rockC.thunder??=rockM('#6a6a84'));return}palm(x,z,s,y)}
 // 島位上的小擺設（沙漠／工廠／火山位換主題時用）
 const DECO={
  shell:(x,z,i)=>{if(i%4===0){put(CASTLE(),x,0,z,1,rnd()*6);blocks.push({x,z,r:56})}else if(i%4===1){put(SHELL[0](),x,0,z,1.1,rnd()*6);blocks.push({x,z,r:32})}else if(i%4===2)palm(x,z,.95+rnd()*.2,0);else{put(SHELL[1](),x,0,z,1.2,rnd()*6)}},
  pine:(x,z,i)=>{if(i%3===0){put(SNOWMAN(),x,0,z,1,rnd()*6);blocks.push({x,z,r:34})}else if(i%3===1){put(PINE(),x,0,z,1+rnd()*.4,rnd()*6,220);blocks.push({x,z,r:30})}else rock(x,z,.6+rnd()*.5,0,rockC.snow??=rockM('#d8ecfa'))},
  rod:(x,z,i)=>{if(i%3===0){put(ROD(),x,0,z,1,0);blocks.push({x,z,r:26})}else rock(x,z,.6+rnd()*.6,0,rockC.thunder??=rockM('#6a6a84'))},
  spool:(x,z,i)=>{if(i%3===0){put(SPOOL[i%9/3|0](),x,0,z,1,rnd()*6);blocks.push({x,z,r:44})}else if(i%3===1){yarn(x,z,30+rnd()*16,['#ff8ab0','#7ac8f0','#ffd86a','#b88aff'][i%4])}else{put(BUTTON[i&1](),x,0,z,1,rnd()*6);blocks.push({x,z,r:40})}},
  cloudp:(x,z,i)=>{put(CLOUDP[i%5===0?1:0](),x,0,z,1+rnd()*.4,rnd()*6);blocks.push({x,z,r:40})},
  obelisk:(x,z,i)=>{if(i%2){put(OBEL(),x,0,z,1+rnd()*.3,rnd()*6);blocks.push({x,z,r:32})}else rock(x,z,.6+rnd()*.5,0,rockC.void??=rockM('#3a2858'))},
  mush:(x,z,i)=>{put(MUSH[i%3](),x,0,z,.9+rnd()*.5,rnd()*6,200);blocks.push({x,z,r:26})},
  coral:(x,z,i)=>{if(i%4===3)rock(x,z,.6+rnd()*.5,0,rockC.reef??=rockM('#5a7ab0'));else{put(CORAL[i%3](),x,0,z,1+rnd()*.4,rnd()*6);blocks.push({x,z,r:30})}},
  starlamp:(x,z,i)=>{if(i%2){put(SLAMP(),x,0,z,1,0);blocks.push({x,z,r:28})}else{put(CRYS[i%3](),x,0,z,.9,rnd()*6);blocks.push({x,z,r:26})}}}
 // 地標（取代金字塔、工廠廠房、火山）
 const LM={
  lighthouse:(x,z,s)=>{for(let i=0;i<6;i++)A(new T.CylinderGeometry((120-i*12)*s,(130-i*12)*s,70*s,16),i%2?'#ffffff':'#e85a5a',x,(35+i*70)*s,z);A(new T.CylinderGeometry(52*s,52*s,60*s,12),'#fff8d8',x,460*s,z);A(new T.ConeGeometry(70*s,70*s,12),'#e85a5a',x,525*s,z);glowAt(new T.SphereGeometry(40*s,12,8),'#fff4a0',x,460*s,z,1.6,.6);for(let i=0;i<9;i++){let a=i/9*TAU;A(new T.DodecahedronGeometry(60*s,0),jit('#c8b898'),x+cos(a)*200*s,30*s,z+sin(a)*200*s)}},
  icepeak:(x,z,s)=>{for(let i=0;i<5;i++)A(new T.ConeGeometry((300-i*40)*s,(260-i*20)*s,9),jit(i%2?'#e8f4ff':'#c8e4f8',.03),x+(i%2?40:-30)*s,(130+i*60)*s,z+(i%3-1)*30*s,0,{r:[0,i,0]});A(new T.ConeGeometry(90*s,120*s,9),'#ffffff',x,560*s,z);for(let i=0;i<5;i++)A(new T.OctahedronGeometry(30*s,0),'#a8e8ff',x+cos(i*1.25)*230*s,60*s,z+sin(i*1.25)*230*s,0,{s:[1,2.4,1]})},
  spire:(x,z,s)=>{for(let k=0;k<5;k++){let a=k*1.25,r=k?150:0,h=(k?260:440)*s;A(new T.CylinderGeometry((k?40:70)*s,(k?80:140)*s,h,6),jit('#4a4a62',.04),x+cos(a)*r*s,h/2,z+sin(a)*r*s,0,{r:[0,a,0]});glowAt(new T.OctahedronGeometry((k?18:34)*s),'#ffe86a',x+cos(a)*r*s,h+30*s,z+sin(a)*r*s,1.8,.9,[1,1.6,1])}for(let i=0;i<6;i++)B('#5a5a74',x+(rnd()-.5)*300*s,600*s+rnd()*60,z+(rnd()-.5)*200*s,90*s,40*s,70*s,0)},
  sewbox:(x,z,s)=>{A(new T.BoxGeometry(320*s,140*s,220*s),'#e888a8',x,70*s,z);A(new T.BoxGeometry(340*s,24*s,240*s),'#ffd0dc',x,152*s,z);A(new T.BoxGeometry(340*s,24*s,240*s),'#ffd0dc',x,240*s,z-100*s,0,{r:[-1,0,0]});for(const q of [-1,1]){A(new T.CylinderGeometry(40*s,40*s,90*s,16),q<0?'#7ac8f0':'#ffd86a',x+q*90*s,210*s,z+20*s);A(new T.CylinderGeometry(48*s,48*s,10*s,16),'#d8a46a',x+q*90*s,258*s,z+20*s)}A(new T.CylinderGeometry(5*s,5*s,260*s,6),'#d8dce8',x+20*s,240*s,z+60*s,0,{r:[0,0,.6]})},
  cloudcastle:(x,z,s)=>{A(new T.BoxGeometry(300*s,120*s,200*s),'#ffffff',x,60*s,z);for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,0]]){let h=(a||b?200:300)*s;A(new T.CylinderGeometry(40*s,46*s,h,12),'#f4f8ff',x+a*140*s,h/2,z+b*90*s);A(new T.ConeGeometry(52*s,80*s,12),'#ffd86a',x+a*140*s,h+40*s,z+b*90*s)}for(let i=0;i<8;i++)B('#ffffff',x+cos(i*.8)*190*s,30*s,z+sin(i*.8)*130*s,60*s,40*s,50*s,0)},
  monolith:(x,z,s)=>{for(let k=0;k<3;k++){let a=k*2.1,h=(240+k*50)*s;A(new T.BoxGeometry(60*s,h,40*s),'#1e1430',x+cos(a)*90*s,h/2,z+sin(a)*60*s,0,{r:[0,a,(k-1)*.08]})}glowAt(new T.OctahedronGeometry(40*s),'#c890ff',x,380*s,z,1.8,.9,[1,1.6,1]);glowAt(new T.TorusGeometry(140*s,6*s,6,40),'#9a6ad8',x,10*s,z,1.4,.6).rotation.x=PI/2},
  bigshroom:(x,z,s)=>{A(new T.CylinderGeometry(90*s,130*s,380*s,14),'#fff0dc',x,190*s,z);A(new T.SphereGeometry(1,24,14,0,TAU,0,PI/2),'#c84a7a',x,370*s,z,0,{s:[420*s,250*s,420*s]});A(new T.CylinderGeometry(410*s,410*s,14*s,24),'#ffe2c4',x,372*s,z);for(let k=0;k<12;k++){let a=k*.55,r=(k%3+1)*100*s;B('#fff4c0',x+cos(a)*r,(540-(k%3)*70)*s,z+sin(a)*r,34*s,18*s,34*s,0)}for(let k=0;k<6;k++)glowAt(new T.SphereGeometry(14*s,8,6),'#d8ff7a',x+cos(k)*160*s,120*s+k*30*s,z+sin(k)*160*s,1.6,.8)},
  coraltower:(x,z,s)=>{B(jit('#c8b898'),x,20*s,z,300*s,60*s,240*s,0);for(let k=0;k<9;k++){let a=k*.7,l=(200+(k*67)%180)*s,c=['#ff8ab0','#ffa85a','#b88aff'][k%3];A(Cat.caps(36*s,l),c,x+cos(a)*80*s,l*.5+40*s,z+sin(a)*70*s,0,{r:[sin(a)*.4,0,-cos(a)*.4]});B(c,x+cos(a)*(80*s+l*.38),l+60*s,z+sin(a)*(70*s+l*.38),44*s,44*s,44*s,0)}for(let k=0;k<8;k++)glowAt(new T.SphereGeometry(12*s,8,6),'#c8f4ff',x+(rnd()-.5)*300*s,200*s+k*50*s,z+(rnd()-.5)*200*s,1.2,.6)},
  startower:(x,z,s)=>{for(let i=0;i<6;i++)A(new T.CylinderGeometry((300-i*45)*s,(330-i*45)*s,60*s,8),i%2?'#3a4490':'#2a3270',x,(30+i*60)*s,z,0,{r:[0,i*.39,0]});A(new T.CylinderGeometry(30*s,40*s,180*s,8),'#c8b880',x,450*s,z);glowAt(new T.OctahedronGeometry(70*s),'#ffe46a',x,600*s,z,1.8,1,[1,1,.35]);for(let k=0;k<6;k++)glowAt(new T.OctahedronGeometry(20*s),'#c8a8ff',x+cos(k*1.05)*260*s,420*s,z+sin(k*1.05)*260*s,1.4,.8)}}
 // ---- 野外島：一張 2D 地圖一座大島（怪物由伺服器算） ----
 if(CF.mode==='field'){
  const F=CF.FLD,T0=TH.g,[CX,CZ,RX,RZ]=FDX.ellipse,K=T0.key
  const fP=F.shape||blob(CX,CZ,RX,RZ,.05,120),LK=F.lakes||[],bx=fP.map(p=>p[0]),bz=fP.map(p=>p[1]),BX0=min(...bx),BX1=max(...bx),BZ0=min(...bz),BZ1=max(...bz)
  const LC={volcano:['#ff6a1a','#8a2e1a','#ffd04a'],swamp:['#4a7a7a','#1e3e44','#a8e0d0'],star:['#1a2050','#0e1230','#8a9aff'],snow:['#9ad8f0','#5a9ac0','#e8f8ff'],crystal:['#8ad0f8','#4a7ac0','#e0f4ff'],cloud:['#a8d4f8','#7aaee0','#ffffff'],grave:['#2a3a4a','#1a2230','#7affb0']}[K]||['#3a9ad0','#1e6aa0','#c8f0ff']
  const PAINT=(g,a,b,w,h,miniOnly=false)=>{if(!miniOnly){patchy(T0.gr[0],T0.gr[1],900,40,200)(g,a,b,w,h)
   if(K==='swamp')for(let i=0;i<60;i++)soft(g,'#2a4a5a',a+rnd()*w,b+rnd()*h,80+rnd()*160,.55)
   if(K==='desert')for(let i=0;i<140;i++){let x=a+rnd()*w,z=b+rnd()*h;g.strokeStyle='#d0a058';g.globalAlpha=.3;g.lineWidth=5;g.beginPath();g.moveTo(x,z);g.quadraticCurveTo(x+60,z-22,x+130,z);g.stroke();g.globalAlpha=1}
   if(K==='volcano')for(let i=0;i<70;i++){let p=[[a+rnd()*w,b+rnd()*h]];for(let k=0;k<5;k++)p.push([p[k][0]+(rnd()-.4)*90,p[k][1]+(rnd()-.5)*80]);for(const [ww,c] of [[14,'#8a2e1a'],[6,'#e8642a']]){g.strokeStyle=c;g.lineWidth=ww;g.beginPath();p.forEach(q=>g.lineTo(...q));g.stroke()}}
   if(K==='star')for(let i=0;i<1200;i++){g.fillStyle=i%4?'#ffffff':'#ffe46a';g.globalAlpha=.4+rnd()*.5;let r=1+rnd()*3;g.fillRect(a+rnd()*w,b+rnd()*h,r,r)}
   if(K==='factory')for(let i=0;i<140;i++){let x=a+rnd()*w,z=b+rnd()*h;g.fillStyle=jit('#8c989e',.05);g.fillRect(x,z,130,96)}
   }else{g.fillStyle=T0.gr[0];g.fillRect(a,b,w,h)}
   g.globalAlpha=1;let R=T0.road,S=F.start
   if(F.zones){let c=F.safe;for(const q of F.zones)if(q.k!=='safe')road(g,smooth([c.x,c.z],[q.x,q.z],45),95,...R)}

   for(const p of F.portals)if(p.k!=='warp')road(g,smooth(S,[p.x,p.z],40),110,...R)
   road(g,smooth(S,[CX,CZ],60),120,...R);for(const [x,z] of F.lm)road(g,smooth([CX,CZ],[x,z+260],50),100,...R)
   for(const [x,z,r] of LK){soft(g,LC[1],x,z,r+60,.35);g.fillStyle=LC[1];g.beginPath();for(let i=0;i<=40;i++){let a=i/40*TAU,k=1+.06*sin(a*3+x)+.04*sin(a*5+z);g.lineTo(x+cos(a)*r*k,z+sin(a)*r*k)}g.fill();let q=g.createRadialGradient(x,z,r*.1,x,z,r);q.addColorStop(0,LC[0]);q.addColorStop(1,LC[1]);g.fillStyle=q;g.beginPath();for(let i=0;i<=40;i++){let a=i/40*TAU,k=1+.06*sin(a*3+x)+.04*sin(a*5+z);g.lineTo(x+cos(a)*(r-16)*k,z+sin(a)*(r-16)*k)}g.fill();g.strokeStyle=LC[2];g.globalAlpha=.55;g.lineWidth=6;g.stroke();g.globalAlpha=.35;if(!miniOnly)for(let i=0;i<6;i++){g.beginPath();g.arc(x+(rnd()-.5)*r,z+(rnd()-.5)*r,10+rnd()*30,0,PI);g.stroke()}g.globalAlpha=1}
   };top(fP,0,PAINT)
  foam(fP,T0.dark);cliff(fP,-150,0,T0.cl,T0.lip)
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){let x=GX0+(i+.5)*GC,z=GZ0+(j+.5)*GC;HG[j*GW+i]=inP(fP,x,z)&&edgeD(fP,x,z)>14&&!LK.some(([a,b,r])=>hypot(a-x,b-z)<r-22)?0:NaN}
  for(const [x,z,r] of LK)glowAt(new T.RingGeometry(r*.97,r*1.01,48),LC[2],x,3,z,1,.35).rotation.x=-PI/2
  // 地標：每個主題一個大地標
  const LMX={
   windmill:(x,z,s)=>{A(new T.CylinderGeometry(90*s,130*s,380*s,10),'#f4ecdc',x,190*s,z);A(new T.ConeGeometry(130*s,120*s,10),'#c8603a',x,440*s,z);for(let k=0;k<4;k++)A(new T.BoxGeometry(40*s,320*s,8*s),'#fff8ec',x,340*s,z+130*s,0,{r:[0,0,k*PI/2+.4]})},
   peartree:(x,z,s)=>{A(new T.CylinderGeometry(60*s,100*s,300*s,10),'#8a5a3a',x,150*s,z);for(let k=0;k<9;k++){let a=k*.7;B(jit('#6ac84a',.06),x+cos(a)*150*s,(330+(k%3)*50)*s,z+sin(a)*130*s,150*s,110*s,150*s)}for(let k=0;k<10;k++){let a=k*.63;A(new T.SphereGeometry(26*s,10,8),'#ffd84a',x+cos(a)*210*s,(260+(k%3)*60)*s,z+sin(a)*190*s,0,{s:[1,1.3,1]})}},
   moonshrine:(x,z,s)=>{for(let k=0;k<6;k++){let a=k/6*TAU;A(new T.BoxGeometry(46*s,240*s,46*s),'#5a6a7a',x+cos(a)*230*s,120*s,z+sin(a)*230*s)}A(new T.CylinderGeometry(200*s,220*s,30*s,24),'#4a5a6a',x,15*s,z);glowAt(new T.SphereGeometry(80*s,18,12),'#c8e8ff',x,360*s,z,1.7,.9);glowAt(new T.CircleGeometry(190*s,40),'#8ac8ff',x,34*s,z,1.2,.45).rotation.x=-PI/2},
   flowertower:(x,z,s)=>{A(new T.CylinderGeometry(40*s,60*s,340*s,10),'#5aa83a',x,170*s,z);for(let k=0;k<8;k++){let a=k/8*TAU;B('#d8a8ff',x+cos(a)*110*s,360*s,z+sin(a)*110*s,90*s,40*s,90*s)}B('#ffe27a',x,370*s,z,80*s,60*s,80*s)},
   minegate:(x,z,s)=>{B('#6a5448',x,140*s,z,300*s,180*s,200*s);A(new T.BoxGeometry(200*s,200*s,40*s),'#1a1210',x,100*s,z+180*s);for(const q of [-1,1])A(new T.BoxGeometry(30*s,230*s,30*s),'#8a5a3a',x+q*110*s,115*s,z+190*s);A(new T.BoxGeometry(260*s,30*s,30*s),'#8a5a3a',x,230*s,z+190*s);glowAt(new T.SphereGeometry(18*s,8,6),'#ffd84a',x,200*s,z+210*s,1.8)},
   crypt:(x,z,s)=>{A(new T.BoxGeometry(320*s,200*s,260*s),'#5a5470',x,100*s,z);A(new T.ConeGeometry(240*s,160*s,4),'#3a3448',x,280*s,z,0,{r:[0,PI/4,0]});A(new T.BoxGeometry(110*s,150*s,20*s),'#1a1428',x,75*s,z+132*s);for(const q of [-1,1])glowAt(new T.SphereGeometry(16*s,8,6),'#7affb0',x+q*90*s,170*s,z+140*s,1.8)},
   crysspire:(x,z,s)=>{for(let k=0;k<7;k++){let a=k*.9,r=k?120:0,h=(k?260:520)*s;A(new T.OctahedronGeometry(1,0),k%2?'#8ae8ff':'#c8b8ff',x+cos(a)*r*s,h*.45,z+sin(a)*r*s,0,{s:[50*s,h*.5,50*s]})}glowAt(new T.OctahedronGeometry(40*s),'#ffffff',x,560*s,z,1.6,.8)},
   pyramid:(x,z,s)=>{for(let i=0;i<7;i++)A(new T.BoxGeometry((560-i*78)*s,62*s,(560-i*78)*s),jit(i%2?'#e8bc70':'#f0cc84',.03),x,(31+i*62)*s,z)},
   chimney:(x,z,s)=>{A(new T.BoxGeometry(360*s,200*s,240*s),'#7a8494',x,100*s,z);for(const q of [-1,1])A(new T.CylinderGeometry(34*s,44*s,380*s,10),'#5a6474',x+q*110*s,290*s,z-60*s);A(new T.BoxGeometry(370*s,20*s,250*s),'#ffc83a',x,210*s,z)},
   volcone:(x,z,s)=>{A(new T.ConeGeometry(420*s,520*s,12),'#4a3438',x,260*s,z);A(new T.CylinderGeometry(120*s,150*s,30*s,12),'#ff6a1a',x,515*s,z);glowAt(new T.SphereGeometry(90*s,12,8),'#ff8a2a',x,540*s,z,1.8,.7)}}
  const LMK={meadow:'windmill',orchard:'peartree',swamp:'moonshrine',garden:'flowertower',mine:'minegate',grave:'crypt',crystal:'crysspire',desert:'pyramid',factory:'chimney',volcano:'volcone'}[K]
  const LMR={windmill:130,peartree:100,flowertower:60,minegate:170,crypt:190,crysspire:150,pyramid:290,chimney:200,volcone:380}
  for(const [x,z,s] of F.lm){if(LMK)LMX[LMK](x,z,s);else if(T0.lm&&LM[T0.lm])LM[T0.lm](x,z,s);if(LMK==='moonshrine')for(let k=0;k<6;k++){let a=k/6*TAU;blocks.push({x:x+cos(a)*230*s,z:z+sin(a)*230*s,r:36*s})}else blocks.push({x,z,r:(LMR[LMK]||220)*s})}
  // 首領的場地、傳點
  if(F.zones){for(const q of F.zones){let r=q.k==='safe'?q.r:q.k==='boss'?q.r*.75:145
   if(q.k==='safe'){for(const a of [-1,1]){A(new T.BoxGeometry(116,22,42),'#b78a55',q.x+a*110,28,q.z-135);for(const b of [-1,1])A(new T.BoxGeometry(15,26,30),'#79543d',q.x+a*110+b*44,13,q.z-135)}}
  }}
  for(const p of F.portals){let c=p.k==='town'?'#ff8ac0':p.k==='warp'?'#ffe1a0':'#7ae8ff';glowAt(new T.TorusGeometry(110,9,8,40),c,p.x,120,p.z,1.6,.9);glowAt(new T.CircleGeometry(100,32),c,p.x,120,p.z,1,.3);for(const q of [-1,1])A(new T.BoxGeometry(34,220,34),'#3a3050',p.x+q*120,110,p.z)}
  // 擺設：照主題撒在島上（避開路、巢穴中間、地標）
  const simple={desert:(x,z,i)=>{if(i%3){BR=20;A(new T.CylinderGeometry(14,18,90,8),'#5aa84a',x,45,z);for(const q of [-1,1])A(new T.CylinderGeometry(9,11,40,6),'#5aa84a',x+q*24,60,z,0,{r:[0,0,q*.9]})}else{BR=28;rock(x,z,.6+rnd()*.5,0,rockC.desert??=rockM('#d8a868'))}},
   factory:(x,z,i)=>{BR=34;if(i%2)A(new T.BoxGeometry(70,60,70),jit('#c8a46a'),x,30,z,0,{r:[0,rnd()*3,0]});else{A(new T.TorusGeometry(40,14,6,10),'#8a9aa8',x,48,z,0,{r:[0,rnd()*3,0]})}},
   volcano:(x,z,i)=>{BR=26;if(i%2)A(new T.ConeGeometry(30,110,6),'#3a282e',x,55,z);else rock(x,z,.6+rnd()*.6,0,rockC.volcano??=rockM('#4a3438'))},
   orchard:(x,z,i)=>{BR=18;A(new T.CylinderGeometry(12,18,80,7),'#8a5a3a',x,40,z);B(jit('#6ac84a',.06),x,110,z,70,56,70);for(let k=0;k<3;k++)A(new T.SphereGeometry(10,8,6),'#ffd84a',x+cos(k*2)*50,100+k*8,z+sin(k*2)*50)},
   swamp:(x,z,i)=>{BR=0;if(i%3===0){BR=20;put(DEAD(),x,0,z,1,rnd()*6,200)}else if(i%3===1){for(let k=0;k<5;k++)A(new T.CylinderGeometry(2,3,60+k*8,4),'#5a7a5a',x+(k-2)*8,30+k*4,z+(k%2)*8)}else glowAt(new T.SphereGeometry(8,8,6),'#c8e8ff',x,40+rnd()*40,z,1.6,.8)}}
  const avoid=(x,z)=>F.nests.some(n=>hypot(n.x-x,n.z-z)<110)||F.lm.some(([a,b,s])=>hypot(a-x,b-z)<380*s)||F.portals.some(p=>hypot(p.x-x,p.z-z)<200)||hypot(F.start[0]-x,F.start[1]-z)<260||F.safe&&hypot(F.safe.x-x,F.safe.z-z)<F.safe.r+80||F.zones?.some(q=>q.k==='boss'&&hypot(q.x-x,q.z-z)<q.r*.8)
  let BR=0,NB=blocks.length
  for(let i=0,t=0;i<(F.zones?(TOUCH?290:340):240)&&t<6500;t++){let x=BX0+rnd()*(BX1-BX0),z=BZ0+rnd()*(BZ1-BZ0);BR=22;if(hAt(x,z)!==0||edgeD(fP,x,z)<120||avoid(x,z)||blocks.some(b=>hypot(b.x-x,b.z-z)<b.r+50))continue
   if(simple[K])simple[K](x,z,i);else if(T0.deco&&DECO[T0.deco])DECO[T0.deco](x,z,i);else if(i%5===4)gAlt(x,z);else gTree(x,z,.85+rnd()*.35);if(BR)blocks.push({x,z,r:BR});i++}
  for(let i=0;i<(F.zones?650:500);i++){let x=BX0+rnd()*(BX1-BX0),z=BZ0+rnd()*(BZ1-BZ0);if(hAt(x,z)!==0||avoid(x,z))continue;gSmall(x,z,0,i)}
  // 野外的小擺設（樹、石頭、水晶…）都可以穿過去，只有大地標會擋
  blocks.length=NB
  for(const g of chunks.values()){Cat.bake(g);solid(g)}
  root.updateMatrixWorld(true);root.traverse(o=>{o.matrixAutoUpdate=false})
  // 小地圖：把整座島（地面花紋、路、湖、擺設、地標）縮小畫一次
  const map=document.createElement('canvas');map.width=680;map.height=600;{let g=map.getContext('2d'),K2=FM,sea=K==='star'||K==='swamp'?'#1a2a46':K==='volcano'?'#3a2a2a':'#1f86a8'
   g.fillStyle=sea;g.fillRect(0,0,680,600)
   const path=()=>{g.beginPath();fP.forEach(p=>g.lineTo(...mp(...p)));g.closePath()}
   g.save();path();g.lineWidth=16;g.strokeStyle='#ffffff33';g.stroke();g.lineWidth=7;g.strokeStyle='#ffffff66';g.stroke();g.restore()
   g.save();path();g.clip();g.setTransform(K2,0,0,K2,FMX,FMZ);seedDo(4242,()=>PAINT(g,BX0,BZ0,BX1-BX0,BZ1-BZ0,true));g.restore()
   path();g.lineWidth=3;g.strokeStyle='#4a2e28aa';g.stroke()}
  sea.material.color.set(K==='star'||K==='swamp'?'#1a2a46':K==='volcano'?'#3a2a2a':'#1f9cb4')
  return {ghosts,spots:[],chests:[],map,sea,hz:[],belts:[],stones:[],guards:[],field:{F,P:fP}}}
 // ---- 營地 ----
 hut(-330,-290,1.15,'#f08a6a','#d8704e',.4);hut(330,-290,1,'#7aa8e8','#5a88cc',-.3);hut(440,190,.95,'#a88ae0','#8a6cc4',-.7)
 for(const [x,z,p] of [[-560,-190,0],[-500,250,1],[590,-60,2],[-250,410,0],[300,410,3],[90,-440,1]])tree(x,z,.95,p);for(let i=0;i<26;i++){let a=rnd()*TAU,r=370+rnd()*140;flower(cos(a)*r,sin(a)*r*.8)}yarn(-400,110,40,'#ff8aa8');yarn(-455,165,26,'#7ac8f0')
 for(const s of [-1,1]){put(TOTEM,s*230,0,-120,1,0);blocks.push({x:s*230,z:-120,r:38})}
 // 遺物祭壇
 A(new T.CylinderGeometry(70,82,18,8),'#8a86b8',0,9,-60);A(new T.CylinderGeometry(46,56,30,8),'#a8a4d8',0,32,-60);A(new T.CylinderGeometry(16,24,44,8),'#c8c4f0',0,66,-60);blocks.push({x:0,z:-60,r:74})
 // ---- 花園島 ----
 const far=(x,z,r,L)=>L.every(k=>hypot(k[0]-x,k[1]-z)>k[2]+r),keep=[[-1905,SZ,180],[-1040,30,150]],pts=[]
 for(let i=0;i<13;i++){let u=i/12;keep.push([-860-1140*u,20-80*u+40*sin(u*PI),92],[-2000-780*u,-60+120*u,84],[-2000+95*u,-60+(SZ+60)*u,92],[-2130-220*u,-60-130*u,80])}
 // 怪物巢穴（空地）
 const spots=[];for(const [x,z,n,k] of [[-1330,-190,5,'g'],[-1450,250,5,'g'],[-1720,-330,6,'g'],[-1960,-100,5,'g'],[-2140,300,6,'g'],[-2560,60,6,'g'],[-2480,-440,5,'h'],[-2020,-560,6,'g'],[-2780,-120,5,'g'],[-1900,880,6,'b'],[-2450,900,6,'b'],[-2900,560,5,'b'],[-1330,760,6,'b'],[-980,420,5,'b']]){if(!(hAt(x,z)===hAt(x,z)))continue;spots.push({x,z,n,k,mobs:[],next:0});keep.push([x,z,175])}
 if(OP.g)for(const [x,z] of [[-2640,-500],[-2330,-540]])gTree(x,z,1,96)
 const chests=[];for(const [x,z] of [[-2690,-420],[-3080,330],[-980,640],[-1250,-560],[-2300,1040]]){let h=hAt(x,z);if(h!==h)continue;chests.push({x,z});keep.push([x,z,90])}
 let N=TOUCH?34:44;for(let i=0,t=0;i<N&&t<1500;t++){let x=-3100+rnd()*2150,z=-820+rnd()*1500;if(hAt(x,z)!==0||edgeD(gP,x,z)<60||inP(grow(hP,90),x,z)||!far(x,z,70,keep))continue;gTree(x,z,.85+rnd()*.35);keep.push([x,z,70]);i++}
 for(let i=0,t=0;i<24&&t<900;t++){let x=-3100+rnd()*2150,z=-820+rnd()*1500;if(hAt(x,z)!==0||edgeD(gP,x,z)<50||inP(grow(hP,70),x,z)||!far(x,z,30,keep))continue;if(rnd()<.8)rock(x,z,.55+rnd()*.6,0,G_ROCK);else gAlt(x,z);keep.push([x,z,50]);i++}
 for(let i=0;i<(TOUCH?150:260);i++){let x=-3100+rnd()*2150,z=-820+rnd()*1500;if(hAt(x,z)!==0||edgeD(gP,x,z)<26||edgeD(hP,x,z)<24)continue;gSmall(x,z,0,i)}for(let i=0;i<24;i++){let x=-2800+rnd()*640,z=-620+rnd()*380;if(hAt(x,z)===96)gSmall(x,z,96,i)}
 for(let i=0,t=0;i<28&&t<1200;t++){let x=-3200+rnd()*2500,z=100+rnd()*1050;if(hAt(x,z)!==-66||edgeD(gB,x,z)<70||edgeD(gP,x,z)<70||!far(x,z,40,keep))continue;keep.push([x,z,70]);gBeach(x,z);i++}
 for(let i=0;i<90;i++){let x=-3200+rnd()*2500,z=100+rnd()*1050;if(hAt(x,z)!==-66||edgeD(gP,x,z)<40)continue;let r=rnd();if(!gShell)r=.75;if(r<.4){let c=['#ff9a8a','#ffd0a0','#ffb8d0'][i%3];for(let k=0;k<5;k++)B(c,x+cos(k*1.257)*10,-63,z+sin(k*1.257)*10,8,4,5,0,[0,-k*1.257,0])}else if(r<.7)B('#fff4ea',x,-62,z,9,6,8,0);else gSmall(x,z,-66,i)}
 // 貓薄荷花叢：會噴花粉，怪物會暈
 for(const [x,z] of [[-1560,40],[-2300,120],[-1860,-420],[-2650,260]]){if(hAt(x,z)!==0)continue;for(let i=0;i<7;i++)B(i%2?TG.bush[0]:TG.bush[1],x+cos(i*.9)*26,20+(i%3)*8,z+sin(i*.9)*22,26,22,24,0);for(let i=0;i<8;i++)B(TG.bush[2],x+cos(i*.785)*30,48+(i%2)*8,z+sin(i*.785)*24,7,7,7,0);bushes.push({x,z,r:150,next:3+rnd()*5,charge:0});blocks.push({x,z,r:40})}
 // ---- 首領島 ----
 {let [x,z]=BOSSC;for(let i=0;i<10;i++){let a=i/10*TAU+.31;if(sin(a)>.5)continue;let u=x+cos(a)*600,v=z+sin(a)*470;A(new T.CylinderGeometry(30,36,220,10),'#e8dcff',u,110,v);A(new T.BoxGeometry(84,22,84),'#d0c0f4',u,11,v);A(new T.BoxGeometry(84,22,84),'#d0c0f4',u,226,v);let m=new T.Mesh(new T.OctahedronGeometry(24),GLOW(i%2?'#ffe27a':'#b88aff',1.6,1));m.position.set(u,282,v);root.add(m);blocks.push({x:u,z:v,r:46})}
  A(new T.BoxGeometry(300,40,150),'#c8b8f0',x,20,z-430);A(new T.BoxGeometry(150,240,40),'#8a74c8',x,140,z-470);for(const q of [-1,1])A(new T.ConeGeometry(34,80,4),'#8a74c8',x+q*50,295,z-470,0,{r:[0,PI/4,0]});for(const q of [-90,0,90])blocks.push({x:x+q,z:z-430,r:86})}
 // ---- 沙漠、工廠、火山（擺設） ----
 const flatOK=(x,z,r,h)=>{for(let k=0;k<8;k++)if(hAt(x+cos(k*.785)*r,z+sin(k*.785)*r)!==h)return false;return hAt(x,z)===h}
 const hole=(x,z,hx,hy)=>{for(let j=Math.floor((z-hy-GZ0)/GC);j<=(z+hy-GZ0)/GC;j++)for(let i=Math.floor((x-hx-GX0)/GC);i<=(x+hx-GX0)/GC;i++)HG[j*GW+i]=NaN},holeC=(x,z,r)=>{for(let j=Math.floor((z-r-GZ0)/GC);j<=(z+r-GZ0)/GC;j++)for(let i=Math.floor((x-r-GX0)/GC);i<=(x+r-GX0)/GC;i++)if(hypot(GX0+(i+.5)*GC-x,GZ0+(j+.5)*GC-z)<r)HG[j*GW+i]=NaN}
 const stones=[{k:'c',x:200,z:250},{k:'g',x:-1210,z:130},{k:'d',x:430,z:1640},{k:'f',x:1330,z:180},{k:'v',x:1180,z:-1560}].filter(s=>s.k==='c'||OP[s.k]),guards=[{k:'g',x:-2480,z:-430}]
 seedDo(77,()=>{
  const place=(k,n,gap,kind)=>{let P=isl[k].P,b=(inP(P,0,0),P.bb),i=0;for(let t=0;i<n&&t<4000;t++){let x=b[0]+rnd()*(b[1]-b[0]),z=b[2]+rnd()*(b[3]-b[2]);if(!flatOK(x,z,165,0)||hz.some(q=>hypot(q.x-x,q.z-z)<(q.r||q.l/2)+150)||spots.some(s=>hypot(s.x-x,s.z-z)<gap)||stones.concat(guards).some(s=>hypot(s.x-x,s.z-z)<330))continue;spots.push({x,z,n:5+(rnd()<.5?1:0),k:kind,mobs:[],next:0});keep.push([x,z,170]);i++}}
  const trove=(k,n,h=0)=>{let P=h===-66?isl[k].B:isl[k].P,b=(inP(P,0,0),P.bb);for(let i=0,t=0;i<n&&t<3000;t++){let x=b[0]+rnd()*(b[1]-b[0]),z=b[2]+rnd()*(b[3]-b[2]);if(!flatOK(x,z,50,h)||hz.some(q=>hypot(q.x-x,q.z-z)<(q.r||q.l/2)+90)||!far(x,z,110,keep)||chests.some(c=>hypot(c.x-x,c.z-z)<700))continue;chests.push({x,z});keep.push([x,z,90]);i++}}
  const deco=(k,n,r,f,h=0)=>{let P=h===-66?isl[k].B:isl[k].P,b=(inP(P,0,0),P.bb);for(let i=0,t=0;i<n&&t<3000;t++){let x=b[0]+rnd()*(b[1]-b[0]),z=b[2]+rnd()*(b[3]-b[2]);if(!flatOK(x,z,r+26,h)||!far(x,z,r,keep)||hz.some(q=>hypot(q.x-x,q.z-z)<(q.r||q.l/2+40)+r))continue;f(x,z,i);keep.push([x,z,r]);i++}}
  for(const s of stones)keep.push([s.x,s.z,130]);for(const q of ramps)keep.push([q.x+sin(q.ry)*80,q.z+cos(q.ry)*80,190]);for(const [a,b] of bridges)keep.push([...a,150],[...b,150])
  // 沙漠
  const pyr=(x,z,s)=>{for(let i=0;i<7;i++)A(new T.BoxGeometry((560-i*78)*s,62*s,(560-i*78)*s),jit(i%2?'#e8bc70':'#f0c880',.03),x,(31+i*62)*s,z);A(new T.ConeGeometry(62*s,70*s,4),'#ffd84a',x,470*s,z,0,{r:[0,PI/4,0]});for(const q of [-1,1])A(new T.ConeGeometry(26*s,60*s,4),'#f0c880',x+q*62*s,410*s,z+40*s);A(new T.BoxGeometry(110*s,120*s,20),'#6a4a30',x,60*s,z+281*s);hole(x,z,290*s,290*s);keep.push([x,z,330*s])}
  if(OP.d)for(const [x,z,s] of [[930,1890,.95],[-480,2080,.6],[-60,3090,.55]]){if(TD.key==='desert')pyr(x,z,s);else{LM[TD.lm](x,z,s);hole(x,z,290*s,290*s);keep.push([x,z,330*s])}}
  const CACT=stamp(()=>{A(Cat.caps(17,74),'#5ab05a',0,54,0);for(const q of [-1,1]){A(Cat.caps(10,26),'#5ab05a',q*30,64+q*8,0);A(Cat.caps(9,16),'#5ab05a',q*22,52+q*8,0,0,{r:[0,0,PI/2]})}B('#ff8ac0',0,104,0,9,7,9)}),DROCK=rockM('#d8a060'),STAT=totemM('#e8c888')
  guards.push({k:'d',x:1080,z:2880},{k:'f',x:3420,z:-60},{k:'v',x:2500,z:-2570});for(let i=guards.length;i--;)if(!OP[guards[i].k])guards.splice(i,1);for(const q of guards)keep.push([q.x,q.z,230]);keep.push([-420,2620,300])
  if(OP.d){for(let i=0;i<9;i++){let a=i/9*TAU,x=-420+cos(a)*285,z=2620+sin(a)*205;if(hAt(x,z)===0&&i!==2)dPalm(x,z,.95+rnd()*.2,0)}for(let i=0;i<20;i++){let a=rnd()*TAU;gSmall(-420+cos(a)*265,2620+sin(a)*190,0,i,TD)}}
  if(OP.d){place('d',11,400,'d');trove('d',3);trove('d',2,-66)
  if(TD.key==='desert'){deco('d',26,48,(x,z,i)=>{if(i%3===0)put(CACT,x,0,z,.9+rnd()*.5,rnd()*6),blocks.push({x,z,r:26});else if(i%5===1){put(STAT,x,0,z,1.1,0);blocks.push({x,z,r:40})}else rock(x,z,.6+rnd()*.6,0,DROCK)});deco('d',20,50,(x,z)=>rnd()<.5?palm(x,z,.9+rnd()*.3,-66):rock(x,z,.5+rnd()*.5,-66,SROCK),-66)}
  else{deco('d',26,48,(x,z,i)=>DECO[TD.deco](x,z,i));deco('d',20,50,(x,z)=>dPalm(x,z,.9+rnd()*.3,-66),-66)}}
  // 工廠
  if(OP.f)for(const [x,z,s,o] of [[1780,-430,1,1],[2680,-480,1.25,1],[3280,-430,.9,1],[1900,560,.9,1],[3050,620,1.05,1]]){if(TF.key!=='factory'){LM[TF.lm](x,z,s);hole(x,z,172*s,118*s);keep.push([x,z,240*s]);continue}A(new T.BoxGeometry(320*s,190*s,210*s),'#d8dcd8',x,95*s,z);A(new T.BoxGeometry(344*s,26*s,234*s),'#e8785a',x,196*s,z);for(const q of [-1,1]){A(new T.ConeGeometry(38*s,64*s,4),'#e8785a',x+q*110*s,234*s,z,0,{r:[0,PI/4,0]});A(new T.CylinderGeometry(26*s,32*s,190*s,12),'#8c98a4',x+q*70*s,270*s,z-50*s);A(new T.CylinderGeometry(33*s,33*s,22*s,12),'#f0c04a',x+q*70*s,350*s,z-50*s);for(let k=0;k<3;k++)B('#f4f4f4',x+q*70*s+k*20,(395+k*44)*s,z-50*s-k*8,(26+k*9)*s,(22+k*8)*s,(26+k*9)*s)}for(let k=0;k<4;k++)A(new T.BoxGeometry(40*s,46*s,6),'#ffd06a',x+(k-1.5)*70*s,104*s,z+106*s);hole(x,z,172*s,118*s);keep.push([x,z,240*s])}
  const CANS=[1,2,3].map(n=>stamp(()=>{for(let k=0;k<n;k++){A(new T.CylinderGeometry(42,42,58,18),k%2?'#e8606a':'#5aa8d8',0,29+k*60,0);A(new T.CylinderGeometry(44,44,6,18),'#e8ecf0',0,58+k*60,0)}})),GEAR=stamp(()=>{A(new T.CylinderGeometry(58,58,16,24),'#d8a03a',0,60,0,0,{r:[PI/2-.3,0,.2]});for(let k=0;k<8;k++)A(new T.BoxGeometry(24,24,16),'#d8a03a',cos(k*PI/4)*62,60+sin(k*PI/4)*60,sin(k*PI/4)*-18,0,{r:[0,0,k*PI/4]})}),BOXM=stamp(()=>{A(new T.BoxGeometry(80,70,80),'#b8864a',0,35,0);A(new T.BoxGeometry(84,10,84),'#d8a868',0,35,0);A(new T.BoxGeometry(56,50,56),'#c8965a',8,95,-4,0,{r:[0,.4,0]})})
  if(OP.f){place('f',11,400,'f');trove('f',5);if(TF.key==='factory')deco('f',40,56,(x,z,i)=>{put([CANS[i%9%3],GEAR,BOXM,CANS[(i+1)%3]][i%4],x,0,z,1,rnd()*6,i%4?0:0);blocks.push({x,z,r:i%4===1?46:52})});else deco('f',40,56,(x,z,i)=>DECO[TF.deco](x,z,i))}
  // 火山
  if(OP.v&&TV.key!=='volcano'){LM[TV.lm](1920,-2370,1.1);holeC(1920,-2370,405*1.1);keep.push([1920,-2370,450*1.1])}
  else if(OP.v){let x=1920,z=-2370,s=1.1;for(let i=0;i<8;i++)A(new T.CylinderGeometry((330-i*32)*s,(372-i*32)*s,64*s,14),jit(i%2?'#4a3438':'#5a4044',.04),x,(32+i*62)*s,z,0,{r:[0,i*.4,0]});let m=new T.Mesh(new T.CylinderGeometry(114,114,10,24),GLOW('#ff6a1a',1.6,1));m.position.set(x,508*s,z);root.add(m);for(let k=0;k<4;k++){let a=.5+k*.7,p=[];for(let i=0;i<=9;i++)p.push(new T.Vector3(x+cos(a+sin(i)*.05)*(112+i*33)*s,(512-i*55)*s,z+sin(a+sin(i)*.05)*(112+i*33)*s));root.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),24,17,6),GLOW('#ff6a1a',1.2,1)))}for(let i=0;i<7;i++)B(jit('#6a5a60'),x+(rnd()-.5)*120+i*16,650+i*50,z-i*14,50+i*11,40+i*9,50+i*10);holeC(x,z,405*s);keep.push([x,z,450*s])}
  const SPIKE=[0,1].map(v=>stamp(()=>{for(let k=0;k<3+v;k++)A(new T.ConeGeometry(27-k*4,125-k*28,5),jit('#3a2a32'),(k-1)*32,(125-k*28)/2,(k%2)*18,0,{r:[0,k,.08*k]})})),VROCK=rockM('#5a464a')
  if(OP.v){place('v',12,390,'v');trove('v',5);if(TV.key==='volcano')deco('v',36,50,(x,z,i)=>{if(i%2){put(SPIKE[i%4>>1],x,0,z,.9+rnd()*.5,rnd()*6);blocks.push({x,z,r:52})}else rock(x,z,.7+rnd()*.6,0,VROCK)});else deco('v',36,50,(x,z,i)=>DECO[TV.deco](x,z,i))}})
 // 機關外觀：流沙、輸送帶、岩漿亮光
 const belts=[];for(const q of hz){if(q.k==='belt'){let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d');g.fillStyle=TF.belt[0];g.fillRect(0,0,64,64);g.fillStyle=TF.belt[1];g.beginPath();g.moveTo(14,50);g.lineTo(38,32);g.lineTo(14,14);g.lineTo(26,14);g.lineTo(50,32);g.lineTo(26,50);g.fill();let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(q.l/110,1);let m=new T.Mesh(new T.PlaneGeometry(q.l,q.w),new T.MeshStandardMaterial({map:t,roughness:.8}));m.rotation.set(-PI/2,0,-q.d);m.position.set(q.x,3,q.z);m.receiveShadow=true;root.add(m);belts.push(t);for(const s of [-1,1])A(new T.BoxGeometry(q.l+16,14,12),TF.belt[2],q.x-sin(q.d)*s*(q.w/2+6),6,q.z+cos(q.d)*s*(q.w/2+6),0,{r:[0,-q.d,0]})}
  else{let L=q.k==='lava'?[[.9,TV.glow[0],.35],[.5,TV.glow[1],.4]]:[[1,TD.hzc[0],.8],[.72,TD.hzc[1],.7],[.42,TD.hzc[2],.7]];for(const [r,c,o] of L){let m=new T.Mesh(new T.CircleGeometry(q.r*r,30),q.k==='lava'?GLOW(c,1,o):new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(q.x,2.2-r,q.z);m.renderOrder=1;root.add(m);if(q.k==='sand')(q.ms??=[]).push(m);else q.m=m}}}
 // 傳送石
 for(const s of stones){if(hAt(s.x,s.z)!==0)for(let r=20;r<400;r+=20){let k=0;for(;k<12;k++)if(hAt(s.x+cos(k/12*TAU)*r,s.z+sin(k/12*TAU)*r)===0)break;if(k<12){s.x+=cos(k/12*TAU)*(r+30);s.z+=sin(k/12*TAU)*(r+30);break}}
  A(new T.CylinderGeometry(52,60,14,8),'#d8d0e8',s.x,7,s.z);A(new T.CylinderGeometry(26,34,20,8),'#b8b0d8',s.x,22,s.z);let m=new T.Mesh(new T.OctahedronGeometry(26),new T.MeshStandardMaterial({color:'#7ad8ff',emissive:'#2a8ad8',emissiveIntensity:.7,roughness:.3}));m.scale.y=1.6;m.position.set(s.x,84,s.z);m.castShadow=true;root.add(m);s.m=m;blocks.push({x:s.x,z:s.z,r:44})}
 for(const g of chunks.values()){Cat.bake(g);solid(g)}
 root.updateMatrixWorld(true);root.traverse(o=>{o.matrixAutoUpdate=false});for(const s of stones)s.m.matrixAutoUpdate=true
 // 靜態小地圖
 const map=document.createElement('canvas');map.width=680;map.height=600;{let g=map.getContext('2d');const M=(P,c)=>{g.fillStyle=c;g.beginPath();P.forEach(p=>g.lineTo(...mp(...p)));g.fill()};g.fillStyle='#4ab8c8';g.fillRect(0,0,680,600);g.strokeStyle='#a86a3a';g.lineWidth=11;for(const [a,b] of bridges){g.beginPath();g.moveTo(...mp(...a));g.lineTo(...mp(...b));g.stroke()}if(OP.g){M(gB,TG.sand[0]);M(gP,TG.gr[0]);M(hP,TG.hi[1][1])}M(cP,'#a4dc70');M(bP,'#b4a0ec');if(OP.d){M(isl.d.B,TD.sand[0]);M(isl.d.P,TD.gr[0]);M(isl.d.H,TD.hi[1][0]);M(isl.d.O,'#2ab4c8')}if(OP.f)M(isl.f.P,TF.gr[0]);if(OP.v){M(isl.v.P,TV.gr[0]);M(isl.v.H,TV.hi[1][0]);g.fillStyle=TV.glow[0];g.beginPath();g.arc(...mp(1920,-2370),16,0,TAU);g.fill()}}
 return {ghosts,spots,chests,map,sea,hz,belts,stones,guards}})()
function mp(x,z){return [x*FM+FMX,z*FM+FMZ]}
// 移動：只能走上小落差；玩家可以從高處跳下去，海裡不能走
// 大遠征島專用的擋牆（星落王座、首領區）；主城和野外沒有這些東西，不要擋
const BLOCKED=(x,z)=>CF.mode!=='town'&&CF.mode!=='field'&&(x>-620&&x<130&&z<-560&&z>-1330||room&&room.type!=='boss'&&z<-1000&&zoneAt(x,z)==='b')
function okTo(h0,x,z,drop){let h=hAt(x,z);return h===h&&h-h0<(drop>1?72:26)&&(drop||h0-h<26)&&!BLOCKED(x,z)}
function tryMove(o,nx,nz,drop,pad=12){let h0=hAt(o.x,o.z);if(h0!==h0){if(o.gx!=null){o.x=o.gx;o.z=o.gz}return}o.gx=o.x;o.gz=o.z
 let dx=nx-o.x,dz=nz-o.z,ex=Math.sign(dx)*pad,ez=Math.sign(dz)*pad;if(!dx&&!dz)return
 if(okTo(h0,nx,nz,drop)&&okTo(h0,nx+ex,nz+ez,drop)){o.x=nx;o.z=nz}else if(okTo(h0,nx,o.z,drop)&&okTo(h0,nx+ex,o.z,drop))o.x=nx;else if(okTo(h0,o.x,nz,drop)&&okTo(h0,o.x,nz+ez,drop))o.z=nz}
function reach(x0,z0,tx,tz){let L=hypot(tx-x0,tz-z0),n=Math.ceil(L/14)||1,x=x0,z=z0,h=hAt(x0,z0);for(let i=1;i<=n;i++){let a=x0+(tx-x0)*i/n,b=z0+(tz-z0)*i/n;if(!okTo(h,a,b,false))break;x=a;z=b;h=hAt(a,b)}return [x,z]}
const sameH=(a,b,c,d)=>abs(gy(a,b)-gy(c,d))<52

// ---------- 狀態 ----------
let clock=0,punch=0,wflash=0,running=false,W=1280,H=720,shake=0,stopT=0,mobs=[],shots=[],fx=[],orbs=[],nums=[],parts=[],room=null,run=null,msg='',msgT=0,msgC='',camX=0,camY=0,camZ=0,ended=false,warnsN=0
let P,hero,keys={},stick=null,mouse={x:0,y:0,on:false},hold={}
// LINK：從主城進來時帶的角色資料（直接打開這一頁就是試玩模式）
const LINK=(()=>{try{return /[?&]run/.test(location.search)&&parent!==window&&parent.EXL||null}catch{return null}})(),PW=LINK?LINK.pow:{atk:1,hp:1,crit:0,spd:1},DF=LINK?LINK.diff:{n:'',hp:1,dmg:1}
const CLS={job:'moonfang',tier:3},RUN_TIME=CF.time
const BL0=k=>run?(run.bl[k]||0):0,has=k=>BL0(k)>0,R1=k=>!!run&&run.rl.includes(k)
const DEF={get hp(){return round(1000*PW.hp*(1+.15*BL0('hp')))},atk:62*PW.atk,speed:345*PW.spd,crit:.15+PW.crit}
const SK={V:{n:'千刃月牙',cd:.75},Q:{n:'月蝕連斬',cd:3},E:{n:'影牙斷首',cd:7},X:{n:'翻滾',cd:.65},H:{n:'貓罐頭',cd:1}}
const BLESS=[{k:'dmg',n:'利爪',d:'所有傷害 +15%',max:5},{k:'cast',n:'疾風',d:'普攻速度 +12%',max:4},{k:'crit',n:'貓眼',d:'暴擊率 +8%',max:4},{k:'hp',n:'厚毛',d:'最大生命 +15%，並回滿',max:4},{k:'leech',n:'吸血爪',d:'傷害的 1.5% 變成生命',max:3},{k:'spd',n:'貓步',d:'移動速度 +8%',max:3},{k:'multi',n:'多一隻貓',d:'千刃月牙多射一發',max:3},{k:'cd',n:'時間貓',d:'技能冷卻 −12%',max:4},{k:'dash',n:'翻滾爆破',d:'翻滾結束時在腳下爆炸',max:3},{k:'xp',n:'好學',d:'遠征經驗 +25%',max:2}]
const RELIC=[{k:'bell',n:'雷鳴鈴鐺',ic:'🔔',d:'命中時 15% 機率放出連鎖閃電'},{k:'paw',n:'爆裂肉球',ic:'🐾',d:'打倒敵人時爆炸，波及周圍'},{k:'feather',n:'鳳凰羽毛',ic:'🪶',d:'多一次倒下後復活的機會'},{k:'hourglass',n:'狂熱沙漏',ic:'⏳',d:'生命低於一半時，傷害 +35%'},{k:'first',n:'先手之爪',ic:'⚡',d:'對滿血的敵人傷害 +60%'},{k:'thorn',n:'荊棘毛',ic:'🌵',d:'受傷時反擊周圍敵人'},{k:'heart',n:'貓咪之心',ic:'💗',d:'每 15 秒回復 12% 生命'},{k:'magnet',n:'星屑磁鐵',ic:'🧲',d:'事件和寶箱的星屑加倍'},{k:'boss',n:'屠王之牙',ic:'👑',d:'對首領傷害 +30%'}]
function say(s,t=2,c='#fff8dc'){msg=s;msgT=clock+t;msgC=c}
const need=()=>round(5+run.lv*3+run.lv*run.lv*.3),left=()=>max(0,run.end-clock)
function newRun(){for(const m of mobs)rmMob(m);mobs=[];for(const s of WORLD.spots){s.mobs=[];s.next=0}clearFx();for(const f of run&&run.fires||[])kill(f.m)
 run={t0:clock,end:clock+RUN_TIME,lv:1,xp:0,bl:{},rl:[],q:[],shards:0,lives:1,cost:12,hits:0,kills:0,elites:0,events:0,pots:3,open:[],fires:[],ev:null,evT:clock+28,warned:{},warp:{c:1},seal:[],gm:{},volT:0,combatT:-9}
 P={x:0,z:200,y:0,vy:0,vx:0,vz:0,h:PI,hp:LINK&&(CF.mode==='town'||CF.mode==='field')&&Number.isFinite(LINK.health)?Math.max(1,Math.min(DEF.hp,LINK.health)):DEF.hp,inv:0,dash:0,dx:0,dz:0,act:null,combo:0,comboT:0,stride:0,cd:{V:0,Q:0,E:0,X:0,H:0},queue:null,buff:0,dead:false}
 ended=false;boss=null;room={type:'field'};camX=P.x;camY=0;camZ=P.z;for(const c of WORLD.chestM)c.g.visible=true;say(CF.mode==='boss'?'首領挑戰・'+CF.C.boss.n:CF.mode==='quick'?'快速探險：'+ZONE[CF.isl].n+'　打倒島主就完成！':CF.C.n+'　'+(CF.n>1?CF.n+' 座島，自己選路線':'練功後打倒'+CF.C.boss.n)+(CF.mods.length?'\n今日詞綴：'+CF.mods.map(k=>MODS[k].n).join('、'):''),3.4);if(CF.M.bless)run.q.push('relic');if(CF.mode==='boss')bossRush()}
function clearFx(){gClear();for(const o of warns)dropWarn(o);warns=[];for(const s of shots)kill(s.m);shots=[];for(const o of orbs)kill(o.m);orbs=[];timers=[];nums=[];parts=[]}
// 寶箱
WORLD.chestM=WORLD.chests.map(c=>{let g=new T.Group;Cat.add(g,new T.BoxGeometry(74,38,50),'#c07a34',0,19,0,0);Cat.add(g,new T.CylinderGeometry(25,25,74,12,1,false,0,PI),'#d8923e',0,38,0,0,{r:[0,0,PI/2]});for(const q of [-28,0,28])Cat.add(g,new T.BoxGeometry(8,66,54),'#ffd24a',q,32,0,0);Cat.bake(g);solid(g);g.position.set(c.x,gy(c.x,c.z),c.z);g.scale.setScalar(.8);scene.add(g);return {...c,g}})
function toBoss(early){if(!run||room.type==='boss')return;run.early=early;run.q=[];show(null);$('fade').style.opacity=1;running=false;setTimeout(()=>{$('fade').style.opacity=0;for(const m of mobs)rmMob(m);mobs=[];for(const s of WORLD.spots)s.mobs=[];clearFx();for(const f of run.fires)kill(f.m);run.fires=[];run.ev=null;room={type:'boss'};run.bossT=clock
  P.x=BOSSC[0];P.z=BOSSC[1]+330;P.y=0;P.vx=P.vz=0;P.h=PI;P.act=null;P.hp=DEF.hp;P.inv=clock+1.5;camX=P.x;camZ=P.z;camY=0
  let BC=CF.C.boss;if(!(NET&&!NET.isHost)){boss=spawn(BC.m,BOSSC[0],BOSSC[1]-120,{boss:1,name:BC.n,hp:round((30000+2300*run.lv)*BC.hp*(1-.08*run.seal.length)*DF.hp*(NET?1+.7*(NET.n-1):1)),dmg:150*DF.dmg*CF.C.dmg,r:BC.r,s:BC.s,speed:155});if(BC.tint)for(const M of boss.mats)M.color.lerp(new T.Color(BC.tint),.45);boss.next=clock+2.4}$('bname').textContent=BC.n;say((early?'提早挑戰！':'時間到！最後決戰・')+BC.n+(run.seal.length?'（星印削弱 '+run.seal.length*8+'%）':''),3,'#ffd8ff');sfx('door');running=true},420)}
// ---------- 怪物 ----------
let boss=null
const MK={scarab:{hp:250,dmg:64,speed:135,r:34,s:.95,ai:'rush'},mummy:{hp:270,dmg:60,speed:85,r:34,s:.95,ai:'cast'},robot:{hp:300,dmg:66,speed:90,r:36,s:.95,ai:'laser'},gear:{hp:190,dmg:50,speed:150,r:30,s:.9,fly:44},rat:{hp:210,dmg:58,speed:160,r:28,s:.9},magma:{hp:270,dmg:64,speed:115,r:36,s:.95,ai:'leap',burn:1},imp:{hp:200,dmg:52,speed:160,r:28,s:.9,fly:42,tri:1},shroom:{hp:190,dmg:55,speed:135,r:32,s:.95},slime:{hp:230,dmg:62,speed:120,r:36,s:.95},bee:{hp:130,dmg:42,speed:165,r:26,s:.85,fly:46},bloom:{hp:220,dmg:58,speed:95,r:32,s:.95},crab:{hp:260,dmg:66,speed:125,r:38,s:1},fish:{hp:160,dmg:48,speed:160,r:28,s:.95,fly:40},golem:{hp:2100,dmg:115,speed:95,r:62,s:.95},butterfly:{hp:240,dmg:0,speed:120,r:26,s:.9,fly:34},bunny:{hp:900,dmg:0,speed:285,r:30,s:.95},knight:{hp:9000,dmg:150,speed:150,r:58,s:1.7},pear:{hp:240,dmg:58,speed:105,r:34,s:.95},wisp:{hp:170,dmg:50,speed:150,r:28,s:.9,fly:40},yarn:{hp:240,dmg:60,speed:140,r:34,s:.95},button:{hp:180,dmg:52,speed:140,r:30,s:.95},bat:{hp:150,dmg:48,speed:170,r:26,s:.9,fly:46},snow:{hp:280,dmg:62,speed:95,r:36,s:.95},yeti:{hp:320,dmg:70,speed:90,r:40,s:.95},puff:{hp:180,dmg:56,speed:130,r:30,s:.95,fly:44},owl:{hp:270,dmg:64,speed:110,r:34,s:.95},jelly:{hp:170,dmg:54,speed:120,r:30,s:.95,fly:40},octo:{hp:260,dmg:62,speed:115,r:34,s:.95},ghost:{hp:180,dmg:58,speed:145,r:30,s:.95,fly:40},skull:{hp:280,dmg:66,speed:105,r:34,s:.95},crysbug:{hp:200,dmg:62,speed:165,r:30,s:.95},starling:{hp:170,dmg:60,speed:155,r:28,s:.95,fly:42}}
const ELITE={},GUARD={},NAME={},KIND={},AFF={fire:['燃燒的','#ff7a2a'],split:['分裂的','#5ad0ff'],blink:['瞬移的','#b07aff']},proto={}
function spawn(type,x,z,o={}){let g=new T.Group,k=proto[type]??=mobModel(type,false),b=k.clone();g.add(b);scene.add(g)
 let m={type,x,z,y:gy(x,z),h:rnd()*TAU,...MK[type],...o,g,b,born:clock,act:null,next:clock+1+rnd()*1.5,hit:-9,kx:0,kz:0,daze:0,ph:rnd()*9,hx:x,hz:z};if(!m.boss){let Z=ZONE[zoneAt(x,z)],M=CF.M;m.hp=round(m.hp*(1+(clock-run.t0)/60*.16)*(Z.hp||1)*DF.hp*(M.tough?1.3:1));m.dmg*=(Z.dmg||1)*DF.dmg*(M.fury?1.3:1);m.speed*=M.swift?1.25:1;m.xpk=Z.xp||1}m.mats=solid(g,true);m.max=m.hp;g.position.set(x,m.y,z);mobs.push(m);puff(x,30,z,'#ffffff',6,110);return m}
function rmMob(m){scene.remove(m.g);for(const q of m.mats)q.dispose()}
function elite(x,z,o={}){let a=pick(['fire','split','blink']),t=ELITE[zoneAt(x,z)]||'golem';return spawn(t,x,z,{...MK.golem,s:t==='golem'?.95:t==='knight'?1.05:1.75,ai:'',burn:0,elite:1,aff:a,name:AFF[a][0]+NAME[t],affT:clock+2,awake:1,...o})}
// 島主：每座島一隻，打倒拿星印（削弱最後首領）和遺物
function guards(){for(const q of WORLD.guards){let m=run.gm[q.k],d=hypot(q.x-P.x,q.z-P.z);if(run.seal.includes(q.k))continue;if(!m){if(d<1200)run.gm[q.k]=elite(q.x,q.z,{awake:0,guard:q.k,hp:3600,name:GUARD[q.k],s:(q.k==='g'?.95:1.75)*1.25,r:74,dmg:125})}else if(d>1900&&m.hp>0){rmMob(m);let i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1);run.gm[q.k]=null}}}
// 巢穴：靠近才出現，清光後過一陣子再長回來
for(const k of 'gdfv'){let t=CF.TH[k];ELITE[k]=t.elite;GUARD[k]=t.guard;NAME[t.elite]??=t.eliteN;KIND[k]=t.mobs}KIND.h=[...KIND.g].reverse();KIND.b=CF.TH.g.beach||['crab','fish','crab','slime']
const GOO_X=({pear:['#ffb04a','#ffe9a0'],wisp:['#8fa0ff','#e0e8ff'],yarn:['#f58aa8','#ffe0ea'],button:['#6fc0d8','#fff4c8'],bat:['#9a7ae0','#e0d0ff'],snow:['#ffffff','#cfe8ff'],yeti:['#e0f4ff','#8ae8ff'],puff:['#c8d4e8','#ffe86a'],owl:['#a8784a','#ffe0a0'],jelly:['#ff9ad8','#ffe0f4'],octo:['#b06ae0','#f0c8ff'],ghost:['#ff9a3a','#ffe0a0'],skull:['#f0ece0','#7affb0'],crysbug:['#8ae8ff','#ffffff'],starling:['#ffe46a','#ffffff'],scarab:['#3ad0a0','#ffe27a'],mummy:['#f0e4c8','#ffd84a'],robot:['#8ab0d8','#ffe27a'],gear:['#d8a03a','#ffffff'],rat:['#a88a8a','#ffd0d0'],magma:['#ff6a1a','#ffd05a'],imp:['#ff5a3a','#ffd05a']})
function nests(){for(const s of WORLD.spots){let d=hypot(s.x-P.x,s.z-P.z);s.mobs=s.mobs.filter(m=>m.hp>0)
  if(!s.mobs.length){if(s.live){s.live=0;s.next=clock+22}if(clock>=s.next&&d<1250&&d>(s.seen?620:300)&&mobs.length<(TOUCH?20:28)*(NET?1+.5*(NET.n-1):1)){s.live=s.seen=1;let N=s.n+(CF.M.horde?2:0);for(let i=0;i<N;i++){let a=i/N*TAU+rnd(),r=60+rnd()*90,[x,z]=reach(s.x,s.z,s.x+cos(a)*r,s.z+sin(a)*r);s.mobs.push(i===0&&CF.M.elite&&rnd()<.12?elite(x,z,{awake:0}):spawn(KIND[s.k][i%4],x,z))}}}
  else if(d>1750){for(const m of s.mobs){rmMob(m);mobs.splice(mobs.indexOf(m),1)}s.mobs=[];s.live=0;s.next=0}}}
let zapping=0
function combatLifeSteal(n){if(P.ghost||P.dead)return;P.hp=min(DEF.hp,P.hp+CombatBalance.healBudget(P,clock,DEF.hp,min(n,max(0,DEF.hp-P.hp))))}
function hurtMob(m,n,o={}){if(m.hp<=0||clock-m.born<.25)return false
 m.awake=1;run.combatT=clock;if(!m.elite&&!m.boss)for(const q of mobs)if(!q.awake&&hypot(q.x-m.x,q.z-m.z)<260)q.awake=1
 let c=0,sum=0,base=n*(1+(P.hp<DEF.hp*.3?(PW.lowHpDmg||0):0))*(1+(clock<(P.talRollT||0)?(PW.postRollDmg||0):0))*(1+(m.boss?(PW.bossDmg||0):0))*(1+(o.el?(PW.elemDmg||0):0))*(1+((m.dot&&m.dot.until>clock||m.frz>clock)?(PW.afflictedDmg||0):0))*(1+.15*BL0('dmg'))*(clock<P.buff?1.2:1)*(m.daze>clock?1.3:1)*(R1('hourglass')&&P.hp<DEF.hp*.5?1.35:1)*(R1('first')&&m.hp>=m.max?1.6:1)*(m.boss&&R1('boss')?1.3:1)/2;if(clock-(m.stT||-9)>.55)m.st=0;m.stT=clock
 let N=o.one?1:2;if(N===1)base*=2;for(let i=0;i<N;i++){let k=rnd()<DEF.crit+.08*BL0('crit')+(o.crit||0),v=max(1,round(base*(.88+rnd()*.24)*(k?1.8+(PW.critDmg||0):1)));if(k)c=1;sum+=v;m.st=(m.st||0)%(mobs.length>9?3:5)+1;for(let j=nums.length-1;j>=0;j--)if(nums[j].m===m&&nums[j].st===m.st)nums.splice(j,1);nums.push({m,x:m.x,y:m.boss?290:m.elite?200:105,z:m.z,n:v,t:clock+i*.05,c:k,st:m.st})}if(nums.length>70)nums.splice(0,nums.length-70)
 if(o.cap!=null&&sum>o.cap){let f=o.cap/sum;for(const q of nums)if(q.m===m&&clock-q.t<.2&&!q.pr)q.n=max(1,round(q.n*f));sum=o.cap}
 n=sum;let dealt=Math.min(m.hp,n);m.hp-=n;if(!P.ghost&&!P.dead&&!m.dummy&&!o.skill&&PW.leech)combatLifeSteal(dealt*PW.leech);m.hit=clock;if(o.el&&m.hp>0)elHit(m,o.el,n)
 let dx=m.x-(o.x??P.x),dz=m.z-(o.z??P.z),d=hypot(dx,dz)||1,k=(CF.mode==='field'?0:(o.k??240))*(m.boss?0:m.elite?.15:1);m.kx+=dx/d*k;m.kz+=dz/d*k
 impact(m.x-dx/d*m.r*.5,m.boss?100:52,m.z-dz/d*m.r*.5,c?'#ffb02a':'#ff4aa8',c?110:78);for(let i=0;i<(c?10:6);i++)spark(m.x,50,m.z,c?'#ffb02a':'#ff6ac0',dx/d*300,dz/d*300);;if(has('leech')&&!m.dummy)combatLifeSteal(dealt*.015*BL0('leech'));sfx(c?'crit':'hit')
 if(R1('bell')&&!o.nc&&rnd()<.15&&zapping<3){zapping++;let L=mobs.filter(q=>q!==m&&q.hp>0&&hypot(q.x-m.x,q.z-m.z)<330).slice(0,3);for(const q of L){bolt(m.x,m.z,q.x,q.z,'#ffd21a',.3,8,gy(m.x,m.z)+50);hurtMob(q,DEF.atk*.7,{nc:1,one:1,k:60,x:m.x,z:m.z})}zapping--}
 if(m.hp<=0){if(CF.mode!=='field'&&!P.ghost&&!m.dummy&&PW.recoverKill)P.hp=min(DEF.hp,P.hp+DEF.hp*PW.recoverKill);died(m,o)}return true}
function died(m,o){let g=(GOO[m.type]||['#fff'])[0];run.kills++;burst(m);fxRing(m.x,m.z,m.r*2.2,g,.32);lit(m.x,m.z,g,1000,.25);shake=max(shake,5);if(m.boss)return bossDown(m)
 sfx('pop');gainXp((m.guard?16:m.elite?9:m.thief?12:1)*(m.xpk||1));if(rnd()<.1)orbs.push({x:m.x,z:m.z,t:clock,m:orbMesh(m.x,m.z)});if(rnd()<.07)shards(1,m.x,m.z)
 if(m.guard){run.seal.push(m.guard);if(CF.mode==='quick'){say('打倒'+m.name+'！探險完成',3,'#ffe27a');sfx('win');run.time=clock-run.t0;setTimeout(()=>finish(true),1600)}else{say('打倒'+m.name+'！得到星印，首領生命 −8%',3,'#ffe27a');sfx('win');run.q.push('relic')}}
 if(m.elite){run.elites++;shards(6,m.x,m.z,1);run.q.push('relic');if(m.aff==='split')for(let i=0;i<4;i++){let a=i*PI/2+.6,[x,z]=reach(m.x,m.z,m.x+cos(a)*80,m.z+sin(a)*80);spawn((KIND[zoneAt(x,z)]||['slime'])[0],x,z,{awake:1})}}
 if(m.thief){run.events++;shards(12,m.x,m.z,1);run.q.push('relic');run.ev=null;run.evT=clock+30+rnd()*15;say('抓到寶箱兔了！',2,'#ffe27a');sfx('clear')}
 if(R1('paw')&&!o.nc){fxRing(m.x,m.z,140,'#ff9a3a',.3);puff(m.x,30,m.z,'#ffb03a',10,240);for(const q of [...mobs])if(q!==m&&q.hp>0&&hypot(q.x-m.x,q.z-m.z)<140+q.r)hurtMob(q,DEF.atk*.9,{nc:1,one:1,x:m.x,z:m.z})}}
function gainXp(n){run.xp+=n*(1+.25*BL0('xp'));while(run.xp>=need()){run.xp-=need();run.lv++;run.q.push('bless');run.qT=clock+.45;fxRing(P.x,P.z,150,'#6ad0ff',.5);puff(P.x,40,P.z,'#a8e8ff',16,220);sfx('clear')}}
function shards(n,x,z,big){n=round(n*(big&&R1('magnet')?2:1)*(CF.M.gold?1.5:1));run.shards+=n;nums.push({x,y:170,z,n:'星屑 +'+n,t:clock,heal:1})}
function orbMesh(x,z){let m=new T.Mesh(new T.SphereGeometry(12,14,10),new T.MeshBasicMaterial({color:HDR('#ff5a7a',1.5)}));m.position.set(x,22+gy(x,z),z);m.castShadow=true;scene.add(m);return m}
function hurtMe(n,x,z){if(P.dead||P.inv>clock||P.dash>0)return false
 n*=1-(PW.dr||0)
 P.hp-=round(n);P.inv=clock+.75;run.hits++;run.combatT=clock;shake=max(shake,9);nums.push({x:P.x,y:140,z:P.z,n:round(n),t:clock,me:1});sfx('hurt');$('flash').style.opacity=.35;setTimeout(()=>$('flash').style.opacity=0,90)
 if(!P.act||P.act.k!=='E'){let dx=P.x-x,dz=P.z-z,d=hypot(dx,dz)||1;P.vx=dx/d*260;P.vz=dz/d*260}
 if(R1('thorn')){fxRing(P.x,P.z,190,'#6ae06a',.35);for(const m of [...mobs])if(m.hp>0&&hypot(m.x-P.x,m.z-P.z)<190+m.r)hurtMob(m,DEF.atk*1.5,{nc:1,one:1})}
 if(P.hp<=0){let saved=false;try{saved=!!(PW.guardSave&&LINK&&!P.ghost&&parent.talTrySurvive?.())}catch{}if(saved){P.hp=Math.max(1,round(DEF.hp*.25));P.inv=clock+2;say('不死之貓！',2,'#ffd84a');fxRing(P.x,P.z,190,'#ffd84a',.5);return true}if(run.lives>0){run.lives--;P.hp=DEF.hp;P.inv=clock+3;fxRing(P.x,P.z,300,'#ffb03a',.6);puff(P.x,60,P.z,'#ffb03a',30,420);for(const m of mobs)if(!m.boss){let dx=m.x-P.x,dz=m.z-P.z,d=hypot(dx,dz)||1;if(d<330){m.kx+=dx/d*900;m.kz+=dz/d*900}}say('鳳凰羽毛救了你！剩 '+run.lives+' 次',2.4,'#ffb070');sfx('win');return true}
  P.hp=0;P.dead=true;P.act=null;setTimeout(()=>finish(false),900)}
 return true}
function mobAI(m,dt){
 let dx=P.x-m.x,dz=P.z-m.z,d=hypot(dx,dz)||1
 m.x+=m.kx*dt;m.z+=m.kz*dt;m.kx*=1-min(1,dt*9);m.kz*=1-min(1,dt*9)
 if(m.daze>clock||m.frz>clock||P.dead)return
 const go=(sx,sz,v)=>{m.x+=sx*v*dt;m.z+=sz*v*dt;m.mv=clock}
 if(m.thief){if(d<520){let a=atan2(dx,dz)+PI+sin(clock*1.3)*.7;for(const q of [0,.8,-.8,1.6,-1.6]){let x=m.x+sin(a+q)*70,z=m.z+cos(a+q)*70;if(okTo(hAt(m.x,m.z),x,z,false)){a+=q;break}}if(clock-m.hit>.35)go(sin(a),cos(a),m.speed);m.h+=angd(a,m.h)*min(1,dt*10)}return}
 // 沒發現玩家：在巢穴附近閒晃
 if(!m.awake&&!m.boss){if(d<(m.guard?380:430)&&abs(m.y-P.y)<110){m.awake=1;m.next=max(m.next,clock+.6);m.see=clock}else{if(clock>(m.wT||0)){m.wT=clock+2+rnd()*3;let a=rnd()*TAU;m.wx=m.hx+cos(a)*90;m.wz=m.hz+sin(a)*90;m.wGo=rnd()<.6}if(m.wGo){let a=m.wx-m.x,b=m.wz-m.z,q=hypot(a,b);if(q>12){go(a/q,b/q,m.speed*.35);m.h+=angd(atan2(a,b),m.h)*min(1,dt*5)}}return}}
 if(m.awake&&(!m.elite||m.guard)&&!m.boss&&d>1000){m.awake=0;m.act=null;return}
 let want=atan2(dx,dz);if(!m.act)m.h+=angd(want,m.h)*min(1,dt*8)
 if(m.boss)return bossAI(m,dt,dx,dz,d)
 if(m.aff==='fire'&&clock>m.affT){m.affT=clock+1.5;fire(m.x,m.z,m.dmg*.4)}
 if(m.aff==='blink'&&clock>m.affT&&!m.act&&d<700&&d>160){m.affT=clock+5;let [x,z]=reach(P.x,P.z,P.x-sin(P.h)*130,P.z-cos(P.h)*130);puff(m.x,60,m.z,'#b07aff',16,220);let q=flat(new T.CircleGeometry(70,32),'#b07aff',.45,x,z);fx.push({m:q,t:clock,life:.6,o:.6,grow:0});setT(.55,()=>{if(m.hp>0){m.x=x;m.z=z;m.gx=x;m.gz=z;puff(x,60,z,'#d0a8ff',16,260);sfx('dash');m.next=clock+.35}})}
 if(m.act){let A=m.act,u=(clock-A.t0)/(A.hit-A.t0)
  if(A.k==='leap'&&!A.done){let e=clamp((u-.45)/.55);m.x=A.x0+(A.tx-A.x0)*e;m.z=A.z0+(A.tz-A.z0)*e;m.hop=sin(e*PI)*90}
  if(A.k==='rush'&&!A.done&&u>=1){m.x=A.x0+(A.tx-A.x0)*min(1,(clock-A.hit)/.16);m.z=A.z0+(A.tz-A.z0)*min(1,(clock-A.hit)/.16)}
  if(clock>A.end){m.act=null;m.hop=0;m.next=clock+(m.elite?1.3:1.6)+rnd()}return}
 if(m.heal){if(d<320)go(-dx/d,-dz/d,m.speed);if(clock>m.next){m.next=clock+3.4;let n=0;for(const o of mobs)if(o!==m&&o.hp>0&&o.hp<o.max&&hypot(o.x-m.x,o.z-m.z)<420&&n<4){o.hp=min(o.max,o.hp+o.max*.16);beam(m,o);n++}}return}
 let lv=sameH(m.x,m.z,P.x,P.z)
 if(m.fly&&m.dmg){let k=d<230?-1:d>360?1:0;go(dx/d*k-dz/d*.45*(m.ph>4?1:-1),dz/d*k+dx/d*.45*(m.ph>4?1:-1),m.speed*.75)
  if(clock>m.next&&d<560){m.act={k:'shot',t0:clock,hit:clock+.5,end:clock+.65};let a=atan2(dx,dz);setT(.5,()=>{if(m.hp>0)for(const q of m.tri?[-.3,0,.3]:[0])shoot(m.x,m.z,a+q,310,m.dmg)})}return}
 if(m.ai==='laser'&&d<520&&d>140&&lv&&clock>m.next){let a=dirA(dx,dz);m.act={k:'laser',t0:clock,hit:clock+1,end:clock+1.35};warn({k:'rect',x:m.x,z:m.z,a,len:560,w:58,hit:clock+1,dmg:m.dmg,own:m,col:'#ff5a2a',then(){let L=560;for(let i=0;i<3;i++)bolt(m.x,m.z,m.x+cos(a)*L,m.z-sin(a)*L,'#ffb02a',.28,12,m.y+50)}});return}
 if(m.type==='bloom'||m.ai==='cast'){if(d<260)go(-dx/d,-dz/d,m.speed*.7);else if(d>420)go(dx/d,dz/d,m.speed);if(clock>m.next&&d<560&&lv){m.act={k:'cast',t0:clock,hit:clock+1.05,end:clock+1.4};warn({k:'circle',x:P.x,z:P.z,r:82,hit:clock+1.05,dmg:m.dmg,own:m,col:'#e04ad8'})}return}
 if(d>m.r+58)go(dx/d,dz/d,m.speed*min(1,(clock-m.born)*1.5))
 if(clock<m.next||!lv)return
 if(m.elite){if(d<200){m.act={k:'slam',t0:clock,hit:clock+.95,end:clock+1.35};warn({k:'circle',x:m.x,z:m.z,r:190,hit:clock+.95,dmg:m.dmg,own:m,big:1})}
  else if(d<700){let a=dirA(dx,dz),[tx,tz]=reach(m.x,m.z,m.x+cos(a)*520,m.z-sin(a)*520),L=max(80,hypot(tx-m.x,tz-m.z));m.act={k:'rush',t0:clock,hit:clock+.9,end:clock+1.3,x0:m.x,z0:m.z,tx,tz};warn({k:'rect',x:m.x,z:m.z,a,len:L,w:130,hit:clock+.9,dmg:m.dmg,own:m})}return}
 if((m.type==='slime'||m.ai==='leap')&&d<330){let [tx,tz]=reach(m.x,m.z,P.x,P.z);m.act={k:'leap',t0:clock,hit:clock+.85,end:clock+1.15,x0:m.x,z0:m.z,tx,tz};warn({k:'circle',x:tx,z:tz,r:72,hit:clock+.85,dmg:m.dmg,own:m,then(){if(m.burn)fire(tx,tz,m.dmg*.5)}})}
 else if((m.type==='crab'||m.ai==='rush')&&d<380&&d>150){let a=dirA(dx,dz),[tx,tz]=reach(m.x,m.z,m.x+cos(a)*320,m.z-sin(a)*320);m.act={k:'rush',t0:clock,hit:clock+.75,end:clock+1.1,x0:m.x,z0:m.z,tx,tz};warn({k:'rect',x:m.x,z:m.z,a,len:max(60,hypot(tx-m.x,tz-m.z)),w:84,hit:clock+.75,dmg:m.dmg,own:m})}
 else if(d<m.r+72){let a=dirA(dx,dz);m.act={k:'swing',t0:clock,hit:clock+.6,end:clock+.95};warn({k:'fan',x:m.x,z:m.z,r:128,a,half:.62,hit:clock+.6,dmg:m.dmg,own:m})}}
function fire(x,z,dmg){let m=flat(new T.CircleGeometry(62,28),'#ff6a1a',.5,x,z);run.fires.push({x,z,m,t:clock,until:clock+4,dmg,next:0})}
// ---------- 地圖事件 ----------
function spotNear(){let c=[];for(let i=0;i<60;i++){let a=rnd()*TAU,r=420+rnd()*620,x=P.x+cos(a)*r,z=P.z+sin(a)*r,h=hAt(x,z);if(h!==h||h===96||'cb'.includes(zoneAt(x,z))||WORLD.hz.some(q=>hypot(q.x-x,q.z-z)<(q.r||q.l/2)+170))continue;let ok=1;for(let k=0;k<8;k++){let q=hAt(x+cos(k*.785)*190,z+sin(k*.785)*190);if(q!==h){ok=0;break}}if(ok&&!blocks.some(b=>hypot(b.x-x,b.z-z)<b.r+60))c.push([x,z])}return c.length?pick(c):null}
function newEvent(k){if(run.ev)endEvent();let s=spotNear();if(!s){run.evT=clock+5;return}let [x,z]=s;k=k||pick(['ring','ring','bunny','elite','elite'].filter(q=>q!==run.lastEv));run.lastEv=k
 if(k==='ring'){let m=[flat(new T.RingGeometry(178,190,64),'#ffd21a',.95,x,z),flat(new T.CircleGeometry(190,48),'#ffd84a',.25,x,z),flat(new T.CircleGeometry(190,48),'#fff0a0',.45,x,z)];run.ev={k,x,z,r:190,n:0,need:8,end:clock+60,next:0,m,label:'金色光圈',c:'#ffd84a'};say('金色光圈出現了！站進去撐 8 秒',2.6,'#ffe27a')}
 else if(k==='bunny'){let m=spawn('bunny',x,z,{thief:1,name:'寶箱兔'});run.ev={k,m,get x(){return m.x},get z(){return m.z},end:clock+40,label:'寶箱兔',c:'#ff9ad0'};say('寶箱兔出現了！40 秒內抓到牠',2.6,'#ffb0d8')}
 else{let m=elite(x,z);run.ev={k,m,get x(){return m.x},get z(){return m.z},end:clock+90,label:'精英怪',c:'#ff8a5a'};say('精英怪入侵！打倒牠拿遺物',2.6,'#ffb08a')}sfx('door')}
function endEvent(t,c){let e=run.ev;if(e&&Array.isArray(e.m))e.m.forEach(kill);run.ev=null;run.evT=clock+30+rnd()*15;if(t)say(t,2.2,c)}
function events(dt){let e=run.ev;if(!e){if(clock>run.evT&&!'cb'.includes(zoneAt(P.x,P.z)))newEvent();return}
 if(e.k==='ring'){let inside=hypot(P.x-e.x,P.z-e.z)<e.r&&!P.dead||!!NET&&netAlive().some(q=>hypot(q.g.x-e.x,q.g.z-e.z)<e.r);if(inside){e.n+=dt;if(clock>e.next){e.next=clock+2.6;let h=hAt(e.x,e.z),T0=h===-66?KIND.b:KIND[zoneAt(e.x,e.z)]||KIND.g;for(let i=0;i<3&&mobs.length<34;i++){let a=rnd()*TAU,[x,z]=reach(e.x,e.z,e.x+cos(a)*330,e.z+sin(a)*330);spawn(T0[i],x,z,{awake:1})}}}
  e.m[2].scale.setScalar(clamp(e.n/e.need)||.001);if(e.n>=e.need){run.events++;shards(10,e.x,e.z,1);gainXp(10);run.q.push('relic');fxRing(e.x,e.z,320,'#ffd84a',.6);puff(e.x,40,e.z,'#ffe27a',30,420);sfx('win');endEvent('光圈挑戰成功！','#ffe27a')}else if(clock>e.end)endEvent('光圈消失了……','#e0d8f0')}
 else if(e.m.hp<=0){if(e.k==='elite'){run.events++;endEvent('精英怪被打倒了！','#ffe27a')}}
 else if(clock>e.end){puff(e.m.x,50,e.m.z,'#fff',20,260);let m=e.m;rmMob(m);mobs.splice(mobs.indexOf(m),1);endEvent(e.k==='bunny'?'寶箱兔逃走了……':'精英怪離開了','#e0d8f0')}}
// ---------- 互動（F／進入） ----------
function near(){if(!run||P.dead)return null
 if(room.type==='field'&&CF.mode!=='field'&&CF.mode!=='town'){if(hypot(P.x,P.z+60)<150)return {k:'shrine',t:'遺物祭壇（星屑 '+run.cost+'）'};if(CF.mode!=='quick'&&hypot(P.x+100,P.z+500)<120)return {k:'boss',t:'提早挑戰首領'}
  for(const s of WORLD.stones)if(hypot(P.x-s.x,P.z-s.z)<125&&P.y>-20)return {k:'warp',s,t:'傳送石'}
  for(const c of WORLD.chestM)if(c.g.visible&&hypot(P.x-c.x,P.z-c.z)<95&&sameH(P.x,P.z,c.x,c.z))return {k:'chest',c,t:'打開寶箱'}}return null}
function use(){let n=near();if(!n)return
 if(n.k==='chest'){n.c.g.visible=false;run.open.push(n.c);puff(n.c.x,40,n.c.z,'#ffd84a',26,340);fxRing(n.c.x,n.c.z,150,'#ffd84a',.45);sfx('win');shards(8,n.c.x,n.c.z,1);if(run.open.length%2)run.q.push('relic');else{run.pots+=2;nums.push({x:P.x,y:200,z:P.z,n:'貓罐頭 +2',t:clock,heal:1})}}
 else if(n.k==='warp'){let L=WORLD.stones.filter(s=>s!==n.s&&run.warp[s.k]);ask('傳送石',L.length?'要去哪裡？（走近傳送石就會點亮）':'還沒點亮其他傳送石。走到別座島靠近傳送石就會點亮。',null,null,L.map(s=>'<button data-w="'+s.k+'"><b>'+ZONE[s.k].n+'</b><span>'+(ZONE[s.k].st?'★'.repeat(ZONE[s.k].st):'祭壇、補血')+'</span></button>').join(''))}
 else if(n.k==='shrine')ask('遺物祭壇','你有 '+run.shards+' 星屑，換一個遺物要 '+run.cost+' 星屑。',run.shards>=run.cost?'換遺物':null,()=>{run.shards-=run.cost;run.cost+=8;run.q.unshift('relic')})
 else ask('提早挑戰首領？','還有 '+Math.floor(left()/60)+' 分 '+Math.floor(left()%60)+' 秒可以練功。進去就不能回來了。','現在挑戰',()=>toBoss(true))}
let askF=null
function ask(t,s,yes,f,extra=''){running=false;hold={};keys={};askF=f;$('ctitle').textContent=t;$('csub').textContent=s;$('cards').innerHTML=extra+'<div class=row><button class="cta alt" data-no>先不要</button>'+(yes?'<button class="cta" data-yes>'+yes+'</button>':'')+'</div>';show('bless')}
function choose(k){let L=k==='bless'?BLESS.filter(b=>BL0(b.k)<b.max&&!(b.k==='multi'&&typeof multiFx==='function'&&!multiFx().length)):RELIC.filter(r=>r.k==='feather'?run.lives<2:!run.rl.includes(r.k)),c=[];while(c.length<3&&L.length)c.push(L.splice(Math.floor(rnd()*L.length),1)[0]);if(!c.length)return
 running=false;hold={};keys={};stick=null;nub();$('ctitle').textContent=k==='bless'?'遠征等級 '+run.lv+'！選一個祝福':'找到遺物！選一個帶走';$('csub').textContent=k==='bless'?'只在這一場有效，可以重複疊加':'只在這一場有效'
 $('cards').innerHTML=c.map(b=>k==='bless'?'<button data-b="'+b.k+'"><b>'+b.n+'</b><span>'+(b.k==='multi'&&typeof multiDesc==='function'?multiDesc():b.d)+'</span><small>'+BL0(b.k)+' / '+b.max+'</small></button>':'<button data-r="'+b.k+'"><i>'+b.ic+'</i><b>'+b.n+'</b><span>'+b.d+'</span></button>').join('');show('bless')}
$('cards').onclick=e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset
 if(d.w){let s=WORLD.stones.find(o=>o.k===d.w);puff(P.x,50,P.z,'#7ad8ff',20,260);P.x=s.x;P.z=s.z+75;P.gx=P.x;P.gz=P.z;P.y=gy(P.x,P.z);P.vx=P.vz=0;camX=P.x;camZ=P.z;camY=P.y;puff(P.x,50,P.z,'#7ad8ff',24,300);sfx('door')}
 if(d.b){run.bl[d.b]=BL0(d.b)+1;if(d.b==='hp')P.hp=DEF.hp}else if(d.r){if(d.r==='feather')run.lives++;if(!run.rl.includes(d.r))run.rl.push(d.r)}
 show(null);running=true;P.inv=max(P.inv,clock+.8);if(d.yes!=null&&askF)askF();askF=null;ui()}

// 島嶼詞綴：流星雨
function modTick(){if(CF.M.meteor&&room.type==='field'&&clock>(run.metT||0)){if(run.metT){sfx('boom');for(let i=0;i<3;i++){let a=rnd()*TAU,r=i?120+rnd()*260:0;warn({k:'circle',x:P.x+cos(a)*r,z:P.z+sin(a)*r,r:90,hit:clock+1.4+i*.1,dmg:80*CF.C.dmg,col:'#ffd86a'})}}run.metT=clock+6}}
// 首領挑戰：直接帶著一組祝福打章節首領
function bossRush(){run.lv=17;run.bl={dmg:4,cast:3,crit:3,hp:3,cd:2,leech:1,spd:1,multi:1};run.rl=['boss','first','heart'];run.seal=['g','d'];P.hp=DEF.hp;setTimeout(()=>toBoss(true),500)}
// ---------- 各職業技能（俯視版）：主遊戲的九種型態，參數照原本設定 ----------
// proj 投射物、nova 範圍衝擊、rain 從天而降、orbit 環繞、dash 突進、chain 連鎖、summon 召喚、field 地面區域、beam 光束
let SL=null,SHOOT=LINK&&LINK.shoot||'';const BESPOKE={},SK0={V:{...SK.V},Q:{...SK.Q},E:{...SK.E}}
// 技能可以在遊戲中途換（主城、野外換技能時主遊戲會呼叫 skSet）
function skBuild(sk){SL=sk&&sk.length?{}:null;for(const k of 'VQE')SK[k]={...SK0[k]};if(SL)sk.forEach((s,n)=>{let k='VQE'[n],tk=[1,1,1,1.1,1.25][s.d.tier|0]||1;SL[k]={...s,b:BESPOKE[s.i]===k,mul:s.p/34*tk*(s.k||1)*(s.lvm||1+.08*min(19,s.lv-1))};if(!SL[k].b)SK[k]={n:s.n,cd:CombatTempo.skill(s,c2Spec(s)?.[1]).base}})}
skBuild(LINK&&LINK.sk)
function skBtns(){for(const k of 'VQE'){let b=document.getElementById('b'+k);if(!b)continue;if(b.dataset.o==null)b.dataset.o=b.innerHTML;let s=SL&&SL[k];if(SL&&!s){b.hidden=true;continue}b.hidden=false;b.innerHTML=b.dataset.o;if(!s||s.b)continue;b.querySelector('u').textContent=s.n;b.querySelector('svg').outerHTML='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="'+s.col+'" stroke="#5a3a2a" stroke-width="2.4"/><text x="20" y="26.5" text-anchor="middle" font-size="18" font-weight="900" fill="#fff" stroke="#5a3a2a" stroke-width="3" paint-order="stroke">'+s.n[0]+'</text></svg>'}}
window.skSet=sk=>{skBuild(sk);skBtns()};window.SK_=()=>({SK,SL})
// 換職業、換裝備時換掉角色模型（GM 換職業、在主城轉職）
window.heroSet=o=>{try{if(o.opt&&hero){LINK.opt=o.opt;let old=hero;scene.remove(old.root);hero=Cat.build(o.opt);hero.ph=0;solid(hero.root);scene.add(hero.root)}if(o.job!=null){LINK.job=o.job;let j=document.getElementById('job');if(j)j.textContent=o.job}if(o.shoot!=null){SHOOT=o.shoot;LINK.shoot=o.shoot}}catch(e){console.warn(e)}}
window.HERO_=()=>hero&&hero.root&&hero.root.uuid
let gObj=[],gOrb=[],gZone=[],gPet=[]
const gGeo={s:new T.IcosahedronGeometry(1,1),c:new T.CircleGeometry(1,40),r:new T.RingGeometry(.86,1,48),p:new T.PlaneGeometry(1,1)}
const gMesh=(geo,c,k,o=1,ord=5)=>{let m=new T.Mesh(gGeo[geo],GLOW(c,k,o));m.userData.own=false;m.renderOrder=ord;scene.add(m);return m}
const gTint=(geo,c,o=.6,ord=4)=>{let m=new T.Mesh(gGeo[geo],TINT(c,o));m.userData.own=false;m.renderOrder=ord;scene.add(m);return m}
const dk=c=>'#'+new T.Color(c).offsetHSL(0,.12,-.2).getHexString()
function gClear(){for(const o of gObj)o.ms.forEach(kill);for(const o of gOrb)o.ms.forEach(kill);for(const z of gZone)z.ms.forEach(kill);for(const p of gPet)p.ms.forEach(kill);gObj=[];gOrb=[];gZone=[];gPet=[]}
function gHit(m,mul,s,o={}){if(s.fake)return false;mul*=CombatBalance.repeat(o.cast,m,m.boss);return hurtMob(m,DEF.atk*mul,{one:1,el:s.d.el,skill:Number.isInteger(s.i),k:o.k??120,x:o.x,z:o.z,nc:o.nc})}
const inRange=(m,y)=>m.hp>0&&abs(m.y-y)<75
// 地面上的一點：朝面向 d 距離，走不過去就停在路上
const fwd=(d,h=P.h)=>reach(P.x,P.z,P.x+sin(h)*d,P.z+cos(h)*d)
// 冷卻同時記在技能 ID 與快捷欄；調換技能、套裝觸發或時間法術都不能繞過最低冷卻。
const tempoSkillKey=(k,s=SL?.[k])=>Number.isInteger(s?.i)?'s'+s.i:k
function tempoProfile(k,s=SL?.[k]){
 if(s)return CombatTempo.skill(s,c2Spec(s)?.[1],PW,.12*BL0('cd'))
 return CombatTempo.skill({cd:SK[k].cd/1.8,tier:k==='E'?4:0},k==='Q'?'charge':k==='E'?'execute':'fan',PW,.12*BL0('cd'))
}
const rollTempo=()=>Math.max(.48,SK.X.cd*(1-(PW.roll||0)))
function skillReadyAt(k){return Math.max(P.cd[k]||0,P.skillCD?.[tempoSkillKey(k)]?.end||0)}
function beginSkillCD(k,s,p=tempoProfile(k,s)){
 let id=tempoSkillKey(k,s);P.skillCD??={};P.slotCD??={};let r={end:clock+p.cd,hard:clock+p.floor,total:p.cd};P.skillCD[id]=r;P.slotCD[k]=id;P.cd[k]=r.end;return p
}
function reduceSkillCD(k,amount,expected){
 let id=tempoSkillKey(k,expected??SL?.[k]),r=P.skillCD?.[id];if(!r)return
 r.end=Math.max(r.hard,clock,r.end-amount)
 if(P.slotCD?.[k]===id)P.cd[k]=r.end
}
function startG(k,s,byMouse){
 if(clock<skillReadyAt(k))return
 let d=s.d,sp=c2Spec(s),mode=sp?.[1],p=beginSkillCD(k,s)
 let A={k:'G',s,t0:clock,len:p.len,at:p.at,free:clock+p.free}
 P.h=aim(sp?(C2_MELEE.has(mode)?480:720):d.t==='proj'||d.t==='beam'||d.t==='chain'?720:d.t==='dash'?520:460,byMouse)
 P.act=A;if(!sp)sfx(d.t==='dash'?'dash':'swing')
}
function castG(s){
 const spec=c2Spec(s)
 if(spec&&!s.fake&&!s.echo)playSkillCast(s,spec)
 if(c2Cast(s))return;const d=s.d,c=s.col,m0=s.mul,more=BL0('multi'),y0=P.y,cast=new Map
 if(!spec)window.roSkill?.(d)
 lit(P.x,P.z,c,700,.3)
 if(d.t==='proj'){let n=(d.n||1)+(more?(d.ring?4:d.n>1?more*2:more):0),a0=P.h
  for(let i=0;i<n;i++){let a=d.ring?i*TAU/n:a0+(i-(n-1)/2)*(d.sp||.12)*1.15,go=()=>gShot({x:P.x+sin(a)*34,z:P.z+cos(a)*34,y:y0,a,v:(d.v||820)*.95,life:(d.life||1.15)*.95,pierce:d.pierce||0,boom:d.boom||0,home:d.home,ret:d.ret,sz:(d.sz||1),c,mul:m0,s,cast});d.seq?setT(i*.09,go):go()}}
 else if(d.t==='nova'){for(let w=0;w<(d.w||1);w++)setT(w*.2,()=>{let r=d.r*(1+w*.22);fxRing(P.x,P.z,r,c,.4);gRing(P.x,P.z,r,c);puff(P.x,40,P.z,c,18,r*1.6);for(const m of [...mobs])if(inRange(m,P.y)&&hypot(m.x-P.x,m.z-P.z)<r+m.r*.6){gHit(m,m0*(w?.75:1),s,{k:d.kb?520:220});}shake=max(shake,5+r/80);sfx('boom')})}
 else if(d.t==='rain'){let n=(d.n||1)+more*max(1,round((d.n||1)*.3)),seen=new Set,[cx,cz]=fwd(d.target?0:300)
  for(let i=0;i<n;i++){let m=null;if(d.target){m=mobs.filter(q=>inRange(q,P.y)&&!seen.has(q)&&hypot(q.x-P.x,q.z-P.z)<480&&abs(angd(atan2(q.x-P.x,q.z-P.z),P.h))<1.1&&losOk(P.x,P.z,q.x,q.z,P.y)).sort((a,b)=>hypot(a.x-P.x,a.z-P.z)-hypot(b.x-P.x,b.z-P.z))[0];if(m)seen.add(m)}
   let a=rnd()*TAU,q=Math.sqrt(rnd())*(d.spread||260)*.9,tx=m?m.x:cx+cos(a)*q,tz=m?m.z:cz+sin(a)*q;setT(i*(d.fast?.035:.09),()=>gDrop(tx,tz,d.r,c,m0,s,d.fast?.3:.42,d.big||0,cast))}}
 else if(d.t==='orbit'){for(const o of gOrb.filter(o=>o.s===s))o.end=0;let n=(d.n||3)+more*2;for(let i=0;i<n;i++){let ms=[gMesh('s',c,1.3),gMesh('s','#ffffff',1.8)];ms[0].scale.setScalar(16);ms[1].scale.setScalar(7);gOrb.push({ms,a:i*TAU/n,rad:d.rad||110,end:clock+(d.dur||5),hit:new Map,s,mul:m0})}sfx('dash')}
 else if(d.t==='dash'){let L=d.dist*1.1,[tx,tz]=reach(P.x,P.z,P.x+sin(P.h)*L,P.z+cos(P.h)*L),x0=P.x,z0=P.z,sk=streak(x0,z0,c);P.x=tx;P.z=tz;P.warp=1;P.inv=max(P.inv,clock+.4);sk.f=1;setT(.12,()=>{sk.live=0})
  let hits=d.hits||1,L2=hypot(tx-x0,tz-z0)||1,ux=(tx-x0)/L2,uz=(tz-z0)/L2,list=mobs.filter(m=>{if(!inRange(m,y0))return false;let u=(m.x-x0)*ux+(m.z-z0)*uz,v=abs(-(m.x-x0)*uz+(m.z-z0)*ux);return u>-40&&u<L2+40&&v<70+m.r})
  for(let h=0;h<hits;h++)setT(.06+h*.09,()=>{for(const m of list)if(m.hp>0){gHit(m,m0,s,{k:90,x:x0,z:z0});impact(m.x,52,m.z,c,70)}if(h===hits-1){slash(tx,tz,dirA(ux,uz),150,c,.24,1.6);stopT=max(stopT,.04)}})
  for(const q of [-30,0,30])bolt(x0-uz*q,z0+ux*q,tx-uz*q,tz+ux*q,q?c:'#ffffff',.4,q?8:5,y0+44);shake=max(shake,6)}
 else if(d.t==='chain'){let n=(d.n||5)+more*3,seen=new Set,fx0=P.x,fz0=P.z,cur=nearestLos(480,P.h,1.1)||nearestLos(200,P.h,1.6);if(!cur)bolt(P.x,P.z,P.x+sin(P.h)*420,P.z+cos(P.h)*420,c,.35,9,P.y+50)
  while(cur&&n-->0){seen.add(cur);bolt(fx0,fz0,cur.x,cur.z,c,.38,10,gy(fx0,fz0)+50);gHit(cur,m0,s,{k:60,nc:1});impact(cur.x,52,cur.z,c,62);fx0=cur.x;fz0=cur.z;let nx=null,nd=420;for(const q of mobs)if(inRange(q,gy(fx0,fz0))&&!seen.has(q)){let e=hypot(q.x-fx0,q.z-fz0);if(e<nd){nd=e;nx=q}}cur=nx}sfx('hit')}
 else if(d.t==='summon'){if(!s.fake)for(const p of gPet.filter(p=>!p.s.fake&&(p.s===s||Number.isInteger(s.i)&&p.s.i===s.i)))p.end=0;let n=Math.min(8,(d.n||1)+more);for(let i=0;i<n;i++){let g=new T.Group,col=d.dark?'#4a3a6a':c;Cat.ball(g,col,0,0,0,15,14,15,0);Cat.ball(g,col,0,18,4,12,11,11,0);for(const q of [-1,1])Cat.add(g,new T.ConeGeometry(5,10,4),col,q*7,30,4,0);Cat.ball(g,'#ffffff',-4,20,14,2.4,2.4,2,0);Cat.ball(g,'#ffffff',4,20,14,2.4,2.4,2,0);Cat.bake(g);solid(g);scene.add(g);let h=gMesh('s',c,1,.55);h.scale.setScalar(26)
   gPet.push({ms:[g,h],g,h,i,n,end:clock+(d.dur||8)*1.1,next:clock+.3+i*.15,rate:(d.rate||.5)*1.1,s,mul:m0*.7,boom:d.boom||0,x:P.x,z:P.z})}if(!s.fake){let own=gPet.filter(p=>!p.s.fake&&p.end>clock);for(const p of own.slice(0,Math.max(0,own.length-8)))p.end=0};if(!spec)sfx('heal')}
 else if(d.t==='field'){let [x,z]=d.self?[P.x,P.z]:fwd((d.fwd||220)*1.1),r=d.r*1.05,ms=[gTint('c',dk(c),.32,2),gMesh('c',c,.45,.5,3),gMesh('r',c,1.2,.95,3)];for(const m of ms){m.rotation.x=-PI/2;m.position.set(x,gy(x,z)+2.5,z);m.scale.setScalar(r)}
  gZone.push({ms,x,z,r,end:clock+(d.dur||3),next:clock,tick:d.tick||.4,pull:d.pull,s,mul:m0*.55,c});if(gZone.length>6)gZone[0].end=0;sfx('door')}
 else if(d.t==='beam'){let L=d.len*.9,w=(d.h||70)*1.15,[tx,tz]=[P.x+sin(P.h)*L,P.z+cos(P.h)*L],ux=sin(P.h),uz=cos(P.h)
  for(const m of [...mobs])if(inRange(m,y0)){let u=(m.x-P.x)*ux+(m.z-P.z)*uz,v=abs(-(m.x-P.x)*uz+(m.z-P.z)*ux);if(u>-30&&u<L+30&&v<w/2+m.r)gHit(m,m0,s,{k:200})}
  let a=dirA(ux,uz);for(const [ww,cc,k,o,tn] of [[w*1.25,dk(c),0,.5,1],[w,c,.6,.8],[w*.38,'#ffffff',1.6,1]]){let m=tn?gTint('p',cc,o,3):gMesh('p',cc,k,o,4);m.rotation.set(-PI/2,0,a);m.position.set(P.x+ux*L/2,y0+40,P.z+uz*L/2);m.scale.set(L,ww,1);fx.push({m,t:clock,life:.32,o,raw:1,upd(u){m.scale.y=ww*(1-u*.7)}})}
  for(let i=0;i<14;i++){let q=rnd()*L;spark(P.x+ux*q,46,P.z+uz*q,c,(rnd()-.5)*200,(rnd()-.5)*200)}shake=max(shake,8);punch=max(punch,.4);sfx('boom')}}
function gRing(x,z,r,c){let m=gTint('r',dk(c),.7,3);m.rotation.x=-PI/2;m.position.set(x,gy(x,z)+3,z);fx.push({m,t:clock,life:.38,o:.7,raw:1,upd(u){m.scale.setScalar(r*(.4+.6*(1-(1-u)**2)))}})}
function gShot(o){if(P&&P.ghost)o.own=P;let ms=[gTint('s',dk(o.c),.85,4),gMesh('s',o.c,1.1,.95,5),gMesh('s','#ffffff',1.6,1,6)],r=13*o.sz;ms[0].scale.setScalar(r*1.15);ms[1].scale.setScalar(r);ms[2].scale.setScalar(r*.45);gObj.push({...o,ms,r:r*1.7,t:clock,seen:new Set,gh:gy(o.x,o.z),vx:sin(o.a)*o.v,vz:cos(o.a)*o.v})}
function gDrop(x,z,r,c,mul,s,dur,big,cast){if(artPlan[s?.i]){
 let g=artPlan[s.i][0],G=glyph(g,c),h=gy(x,z),tilt=['arrow','fish','ultFeather','blade','ultSword','icicle'].includes(g)
 G.scale.setScalar(big?62:s.i===80?78:42);G.rotation.set(tilt?PI/2:0,P.h,0,'YXZ')
 G.position.set(x,h+700,z);gObj.push({drop:1,art:true,ms:[G],x,z,h,r,c,mul,s,t:clock,dur,big,x0:x-sin(P.h)*(tilt?175:0),z0:z-cos(P.h)*(tilt?175:0),cast})
 return}
 let ms=[gMesh('s',c,1.3,1,6),gTint('c',dk(c),.35,2),gMesh('r',c,1,.9,3)],h=gy(x,z);ms[0].scale.setScalar(big?26:14);for(const m of ms.slice(1)){m.rotation.x=-PI/2;m.position.set(x,h+2.5,z);m.scale.setScalar(r*1.1)}gObj.push({drop:1,ms,x,z,h,r,c,mul,s,t:clock,dur,big,x0:x-sin(P.h)*120,z0:z-cos(P.h)*120,cast})}
function gTick(dt){
 // 投射物與落下物
 for(const o of gObj){let a=clock-o.t
  if(o.drop){let u=min(1,a/o.dur);o.ms[0].position.set(o.x0+(o.x-o.x0)*u,o.h+700*(1-u),o.z0+(o.z-o.z0)*u);if(!o.art)o.ms[2].scale.setScalar(o.r*1.1*(1-u*.3));if(u>=1){o.end=1;skillFXScope(o.s,()=>{artImpact(o.s,o,o.r);puff(o.x,10,o.z,o.c,o.big?24:8,o.big?420:220)});for(const m of [...mobs])if(inRange(m,o.h)&&hypot(m.x-o.x,m.z-o.z)<o.r+m.r*.6&&(!o.cast?.c2DropMax||(o.cast.get(m)||0)<o.cast.c2DropMax))gHit(m,o.mul,o.s,{x:o.x,z:o.z,k:o.big?300:150,cast:o.cast});if(o.big){shake=max(shake,6+o.big*4);sfx('boom')}else sfx('thud')}continue}
  if(o.home){let T0=null,bd=520;for(const m of mobs)if(inRange(m,o.gh)&&!o.seen.has(m)){let e=hypot(m.x-o.x,m.z-o.z);if(e<bd&&abs(angd(atan2(m.x-o.x,m.z-o.z),o.a))<1.2&&losOk(o.x,o.z,m.x,m.z,o.gh)){bd=e;T0=m}}if(T0){let w=atan2(T0.x-o.x,T0.z-o.z);o.a+=angd(w,o.a)*min(1,dt*6);o.vx=sin(o.a)*o.v;o.vz=cos(o.a)*o.v}}
  if(o.ret&&a>o.life*.5){let Q=o.own?((typeof NET!=='undefined'&&NET&&NET.peers&&NET.peers[o.own.id])||o.own):P,w=atan2(Q.x-o.x,Q.z-o.z);o.vx=sin(w)*o.v;o.vz=cos(w)*o.v;if(a>o.life*.55&&!o.back){o.back=1;o.seen.clear()}if(hypot(Q.x-o.x,Q.z-o.z)<40)o.end=1}
  o.x+=o.vx*dt;o.z+=o.vz*dt;let h=hAt(o.x,o.z);if(!(h===h)||h-o.gh>40||(!o.ret&&blockAt(o.x,o.z)))o.end=1;else if(abs(h-o.gh)<30)o.gh=h
  for(const b of blocks)if(hypot(o.x-b.x,o.z-b.z)<b.r*.8)o.end=1
  for(const m of [...mobs])if(!o.end&&inRange(m,o.gh)&&!o.seen.has(m)&&hypot(m.x-o.x,m.z-o.z)<m.r+o.r){o.seen.add(m);gHit(m,o.mul,o.s,{x:o.x-o.vx,z:o.z-o.vz,k:120,cast:o.cast});if(o.boom){o.end=1}else if(o.pierce--<=0&&!o.ret)o.end=1}
  if(a>o.life)o.end=1
  if(o.end&&o.boom){skillFXScope(o.s,()=>{artImpact(o.s,o,o.boom);puff(o.x,30,o.z,o.c,22,o.boom*2)});for(const m of [...mobs])if(inRange(m,o.gh)&&hypot(m.x-o.x,m.z-o.z)<o.boom+m.r*.5)gHit(m,o.mul*.8,o.s,{x:o.x,z:o.z,k:260,cast:o.cast});shake=max(shake,6);sfx('boom')}
  if(!o.end&&o.s&&!o.s.fake&&clock>=(o.detailNext||0)){
   o.detailNext=clock+.079
   const h=atan2(o.vx,o.vz),len=clamp(hypot(o.vx,o.vz)*.072,28,84)
   detailTrail(o.s,o.x-sin(h)*len,o.gh+46,o.z-cos(h)*len,h,len,7,.115)
  }
  for(const m of o.ms)m.position.set(o.x,o.gh+46,o.z);if(rnd()<.6)skillFXPart(o.s,{x:o.x,y:46,z:o.z,b:o.gh,vx:-o.vx*.08+(rnd()-.5)*40,vz:-o.vz*.08+(rnd()-.5)*40,vy:20,t:clock,life:.3,s:3+rnd()*3,c:o.c,g:1.6,air:1})}
 gObj=gObj.filter(o=>{if(!o.end)return true;o.ms.forEach(kill);return false})
 // 環繞
 for(const o of gOrb){if(o.storm){let q=o.own&&NET?.peers?.[o.own];if(o.own&&!q){o.end=0;continue}bloodTick(o,dt,q?ownP(q):P);continue}let __sp=P;if(o.own){let q=typeof NET!=='undefined'&&NET&&NET.peers[o.own];if(!q){o.end=0;continue}P=ownP(q)}o.a+=dt*3.2;let x=P.x+sin(o.a)*o.rad,z=P.z+cos(o.a)*o.rad;o.ms.forEach(m=>m.position.set(x,P.y+46,z));if(rnd()<.35)skillFXPart(o.s,{x,y:46,z,b:P.y,vx:0,vz:0,vy:10,t:clock,life:.25,s:4,c:o.s.col,g:1.6,air:1})
  for(const m of [...mobs])if(inRange(m,P.y)&&hypot(m.x-x,m.z-z)<m.r+26&&clock>(o.hit.get(m)||0)){o.hit.set(m,clock+.45);gHit(m,o.mul*.6,o.s,{x:P.x,z:P.z,k:160})}P=__sp}
 gOrb=gOrb.filter(o=>{if(clock<o.end&&!P.dead)return true;o.ms.forEach(kill);return false})
 // 地面區域
 for(const z of gZone){let left=z.end-clock;z.ms[2].scale.setScalar(z.r*(1+.03*sin(clock*8)));z.ms[1].material.opacity=.4*min(1,left*2);if(rnd()<.5)skillFXScope(z.s,()=>puff(z.x+(rnd()-.5)*z.r*1.4,10,z.z+(rnd()-.5)*z.r*1.4,z.c,1,80))
  if(clock>=z.next){z.next=clock+z.tick;for(const m of [...mobs])if(inRange(m,gy(z.x,z.z))&&hypot(m.x-z.x,m.z-z.z)<z.r+m.r*.4){gHit(m,z.mul,z.s,{k:0,nc:1});if(z.pull&&!m.boss){let dx=z.x-m.x,dz=z.z-m.z,d=hypot(dx,dz)||1;m.kx+=dx/d*240;m.kz+=dz/d*240}}}}
 gZone=gZone.filter(z=>{if(clock<z.end)return true;z.ms.forEach(kill);return false})
 // 召喚物：跟在身邊，自動朝怪射
 for(const p of gPet){if(p.end<=clock)continue;let __sp=P;if(p.own){let q=typeof NET!=='undefined'&&NET&&NET.peers[p.own];if(!q){p.end=0;continue}P=ownP(q)}if(skillFXScope(p.s,()=>c2PetTick(p,dt))){P=__sp;continue}let a=P.h+PI+(p.i-(p.n-1)/2)*.9,tx=P.x+sin(a)*90,tz=P.z+cos(a)*90;p.x+=(tx-p.x)*min(1,dt*5);p.z+=(tz-p.z)*min(1,dt*5);let y=P.y+70+sin(clock*4+p.i)*8;p.g.position.set(p.x,y,p.z);p.h.position.set(p.x,y+8,p.z)
  if(clock>=p.next){let T0=null,bd=400;for(const m of mobs)if(inRange(m,P.y)&&abs(angd(atan2(m.x-P.x,m.z-P.z),P.h))<1.2){let e=hypot(m.x-p.x,m.z-p.z);if(e<bd&&losOk(p.x,p.z,m.x,m.z,P.y)){bd=e;T0=m}}if(T0){p.next=clock+p.rate;let a2=atan2(T0.x-p.x,T0.z-p.z);p.g.rotation.y=a2;gShot({x:p.x,z:p.z,y:P.y,a:a2,v:900,life:.9,pierce:0,boom:p.boom,sz:.75,c:p.s.col,mul:p.mul,s:p.s})}else p.next=clock+.2}P=__sp}
 gPet=gPet.filter(p=>{if(clock<p.end&&!P.dead)return true;skillFXScope(p.s,()=>puff(p.x,70,p.z,p.s.col,10,160));p.ms.forEach(kill);return false})}
// 遠程普攻：弓、弩射箭，槍開槍，法杖、靈珠丟魔法彈
function shootZ(i,byMouse){let wk=SHOOT,a=P.h,c=LINK.col||'#ffd27a',n=i===3?3:1,mul=[.95,1.05,.9,.62][i]*(P.act?.mul||1),v=wk==='gun'?1350:wk==='bow'||wk==='xbow'?1150:820
 for(let q=0;q<n;q++){gShot({x:P.x+sin(a)*36,z:P.z+cos(a)*36,y:P.y,a:a+(q-(n-1)/2)*.16,v,life:.62,pierce:i===3?1:0,sz:wk==='gun'?.6:wk==='bow'||wk==='xbow'?.7:1,c,mul,s:{col:c,d:{},fake:P.ghost?1:0}})
  // 弓、弩射出真正的箭
  if((wk==='bow'||wk==='xbow')&&typeof glyph==='function'){let o=gObj[gObj.length-1];o.ms.forEach(kill);let G=glyph('arrow',c);G.scale.setScalar(wk==='xbow'?30:36);o.ms=[G];o.gl=G;o.g='arrow'}}
 if(wk==='gun'){impact(P.x+sin(a)*60,50,P.z+cos(a)*60,'#ffd27a',46);sfx('swing')}else sfx('swing')}
// 屬性效果：火、毒持續傷害；冰凍住；雷小連鎖；聖光回血；暗影吸血
function elHit(m,el,n){if(el==='fire'||el==='poison'){let fire=el==='fire',dps=n*(fire?.35:.5),prior=m.dot,alive=prior&&prior.until>clock;if(!alive||dps>=prior.dps)m.dot={dps,until:clock+(fire?3:4),next:alive?Math.min(prior.next,clock+.5):clock+.5,c:fire?'#ff8a3d':'#b7ff6a'};}else if(el==='ice'){if(!m.frz||m.frz<clock)puff(m.x,50,m.z,'#bff4ff',6,120);m.frz=clock+(m.boss?.35:1.1)}
 else if(el==='shock'){if(rnd()<.2){let q=mobs.find(o=>o!==m&&o.hp>0&&hypot(o.x-m.x,o.z-m.z)<260);if(q){bolt(m.x,m.z,q.x,q.z,'#ffe04a',.25,7,gy(m.x,m.z)+50);hurtMob(q,n*.4,{one:1,nc:1,k:40})}}}else if(el==='holy'&&!m.dummy)combatLifeSteal(max(1,n*.012));else if(el==='dark'&&!m.dummy)combatLifeSteal(n*.008)}
function dots(){for(const m of mobs)if(m.dot&&m.hp>0){if(clock>m.dot.until)m.dot=null;else if(clock>=m.dot.next){m.dot.next+=.5;let c=m.dot.c;hurtMob(m,m.dot.dps*.5,{one:1,k:0,nc:1});puff(m.x,40,m.z,c,3,80)}}}

// 擋住視線：樹、牆、房子（blocks）或高起的地形擋在中間，就不能自動瞄準過去；子彈打到樹、牆也會停下來
function blockAt(x,z){for(const b of blocks)if(abs(b.x-x)<b.r&&abs(b.z-z)<b.r&&hypot(b.x-x,b.z-z)<b.r*.8)return true;return false}
function losOk(x0,z0,x1,z1,y0){let dx=x1-x0,dz=z1-z0,L2=dx*dx+dz*dz||1,L=Math.sqrt(L2)
 for(const b of blocks){let t=((b.x-x0)*dx+(b.z-z0)*dz)/L2;if(t<.04||t>.96)continue;let px=x0+dx*t,pz=z0+dz*t;if(hypot(b.x-px,b.z-pz)<b.r*.8)return false}
 for(let d=60;d<L-40;d+=60){let h=hAt(x0+dx*d/L,z0+dz*d/L);if(h===h&&h-y0>40)return false}return true}
function nearestLos(r,h,half=PI){let b=null,bd=1e9;for(const m of mobs)if(m.hp>0){let dx=m.x-P.x,dz=m.z-P.z,d=hypot(dx,dz)-m.r;if(d>r)continue;let q=abs(angd(atan2(dx,dz),h));if(q>half)continue;let s=d+q*90;if(s<bd&&losOk(P.x,P.z,m.x,m.z,P.y)){bd=s;b=m}}return b}
window.__los={blocks:()=>blocks,losOk};

// 「多一隻貓」祝福：依目前裝的技能寫說明（每個職業不一樣）；沒有技能吃得到就不出現
function multiFx(){let o=[],add=1
 if(!SL){o.push(SK.V.n+' 多射 1 發');return o}
 for(const k of 'VQE'){let s=SL[k];if(!s)continue
  if(s.b){if(k==='V')o.push(s.n+' 多射 1 發');continue}
  let d=s.d||{},t=d.t
  if(t==='proj')o.push(s.n+(d.ring?' 多 4 發':d.n>1?' 多射 2 發':' 多射 1 發'))
  else if(t==='rain')o.push(s.n+' 多落 '+Math.max(1,Math.round((d.n||1)*.3))+' 顆')
  else if(t==='orbit')o.push(s.n+' 多 2 顆環繞')
  else if(t==='chain')o.push(s.n+' 多連鎖 3 次')
  else if(t==='summon')o.push(s.n+' 多召喚 1 隻')}
 return o}
function multiDesc(){let o=multiFx();return o.length?o.join('、'):'目前的技能吃不到這個祝福'}
window.multiDesc=multiDesc
// ---------- 技能外型：每個技能依「圖案」(g) 和屬性 (el) 長得不一樣 ----------
// 投射物、落下物、環繞物、召喚物、地面法陣都換成各自的 3D 模型（爪子、小魚、肉球、手裏劍、骷髏…）
const GM={},GT={}
const gMat=(c,e=.45)=>GM[c+e]??=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:e,roughness:.45,metalness:.05})
const gGlowM=(c,k=1.2,o=.85)=>GM['g'+c+k+o]??=GLOW(c,k,o)
function gPart(G,geo,c,x=0,y=0,z=0,o={}){let m=new T.Mesh(geo,o.glow?gGlowM(c,o.glow,o.op??.85):gMat(c,o.e??.45));m.userData.own=false;m.position.set(x,y,z);if(o.r)m.rotation.set(...o.r);if(o.s)m.scale.set(...o.s);G.add(m);return m}
const gWhite='#ffffff',gDark=c=>'#'+new T.Color(c).offsetHSL(0,.08,-.28).getHexString(),gLight=c=>'#'+new T.Color(c).offsetHSL(0,0,.18).getHexString()
const GB={
 claw:(G,c)=>{for(const q of [-.45,0,.45]){gPart(G,new T.TorusGeometry(.9,.1,6,14,1.5),c,q,0,0,{r:[0,PI/2,-.75],s:[1,1,1]})}},
 yarn:(G,c)=>{gPart(G,new T.SphereGeometry(.85,14,10),c);for(const r of [[0,0,0],[PI/2,0,0],[0,0,PI/3],[.6,1.2,0]])gPart(G,new T.TorusGeometry(.86,.06,5,24),gLight(c),0,0,0,{r});gPart(G,new T.CylinderGeometry(.04,.04,.9,4),gLight(c),.7,-.5,0,{r:[0,0,.9]})},
 fish:(G,c)=>{gPart(G,new T.SphereGeometry(.5,12,8),c,0,0,.15,{s:[.75,1,1.6]});gPart(G,new T.ConeGeometry(.45,.6,4),gDark(c),0,0,-.75,{r:[-PI/2,0,PI/4],s:[1.4,1,.25]});gPart(G,new T.SphereGeometry(.09,6,4),'#2a2030',.26,.14,.6,{e:0});gPart(G,new T.SphereGeometry(.09,6,4),'#2a2030',-.26,.14,.6,{e:0})},
 paw:(G,c)=>{gPart(G,new T.SphereGeometry(.55,12,8),c,0,0,-.15,{s:[1.1,.5,.95]});for(const [x,z] of [[-.55,.38],[-.2,.66],[.2,.66],[.55,.38]])gPart(G,new T.SphereGeometry(.22,10,6),gLight(c),x,0,z,{s:[1,.55,1.15]})},
 flame:(G,c)=>{gPart(G,new T.SphereGeometry(.55,12,8),'#ff6a1a',0,-.25,0,{glow:1.3,op:.9});gPart(G,new T.ConeGeometry(.55,1.3,10),'#ff9a2a',0,.5,0,{glow:1.4,op:.85});gPart(G,new T.ConeGeometry(.3,.8,8),'#ffe27a',0,.3,.05,{glow:1.8,op:.95})},
 snow:(G,c)=>{for(let k=0;k<3;k++)gPart(G,new T.BoxGeometry(1.8,.14,.14),'#e8f8ff',0,0,0,{r:[0,k*PI/3,0],e:.6});gPart(G,new T.OctahedronGeometry(.32),c,0,0,0,{e:.7})},
 cat:(G,c)=>{gPart(G,new T.SphereGeometry(.7,14,10),c,0,0,0,{s:[1.1,.95,1]});for(const q of [-1,1])gPart(G,new T.ConeGeometry(.24,.45,4),c,q*.42,.62,0,{r:[0,0,-q*.3]});for(const q of [-1,1])gPart(G,new T.SphereGeometry(.12,6,4),'#ffffff',q*.25,.08,.62,{e:.9})},
 moon:(G,c)=>{gPart(G,new T.TorusGeometry(.8,.2,6,20,PI*1.15),c,0,0,0,{r:[PI/2,0,PI*.92],e:.7})},
 bone:(G,c)=>{gPart(G,new T.CylinderGeometry(.14,.14,1.4,8),'#f4ecd8',0,0,0,{r:[PI/2,0,0],e:.25});for(const z of [-.72,.72])for(const x of [-.17,.17])gPart(G,new T.SphereGeometry(.22,8,6),'#f4ecd8',x,0,z,{e:.25})},
 can:(G,c)=>{gPart(G,new T.CylinderGeometry(.55,.55,.8,16),'#c8ccd4',0,0,0,{e:.15});gPart(G,new T.CylinderGeometry(.57,.57,.42,16),c,0,0,0);for(const y of [-.4,.4])gPart(G,new T.TorusGeometry(.55,.05,4,18),'#9aa0a8',0,y,0,{r:[PI/2,0,0],e:.1})},
 gem:(G,c)=>{gPart(G,new T.OctahedronGeometry(.85),c,0,0,0,{s:[.7,1.2,.7],e:.6});gPart(G,new T.OctahedronGeometry(.4),gWhite,0,0,0,{s:[.7,1.2,.7],glow:1.4})},
 bell:(G,c)=>{gPart(G,new T.CylinderGeometry(.35,.75,.8,14,1,true),'#ffd24a',0,0,0,{e:.4});gPart(G,new T.SphereGeometry(.36,12,6,0,TAU,0,PI/2),'#ffd24a',0,.38,0,{e:.4});gPart(G,new T.SphereGeometry(.16,8,6),'#c8901a',0,-.45,0);gPart(G,new T.TorusGeometry(.12,.04,4,10),'#c8901a',0,.82,0)},
 feather:(G,c)=>{gPart(G,new T.SphereGeometry(.5,10,6),c,0,0,0,{s:[.55,.08,1.7],e:.55});gPart(G,new T.CylinderGeometry(.04,.04,1.9,4),gWhite,0,.02,-.1,{r:[PI/2,0,0]})},
 shot:(G,c)=>{gPart(G,new T.SphereGeometry(.6,12,8),'#3a3a44',0,0,0,{e:.05});gPart(G,new T.SphereGeometry(.75,12,8),c,0,0,-.25,{glow:1.2,op:.55,s:[.8,.8,1.5]})},
 fist:(G,c)=>{gPart(G,new T.SphereGeometry(.62,12,8),c,0,0,.15,{s:[1,.9,1.05]});gPart(G,new T.SphereGeometry(.26,8,6),c,.5,.05,.25);gPart(G,new T.CylinderGeometry(.42,.46,.45,12),'#ffffff',0,0,-.55,{r:[PI/2,0,0],e:.2})},
 cross:(G,c)=>{gPart(G,new T.BoxGeometry(.28,1.6,.2),'#fff6d0',0,0,0,{e:.8});gPart(G,new T.BoxGeometry(1,.28,.2),'#fff6d0',0,.3,0,{e:.8});gPart(G,new T.BoxGeometry(.5,1.9,.1),c,0,0,0,{glow:1.2,op:.5,s:[1.6,1.05,1]})},
 star:(G,c)=>{let s=new T.Shape;for(let i=0;i<10;i++){let r=i%2?.42:1,a=i/10*TAU+PI/2;s[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}gPart(G,new T.ExtrudeGeometry(s,{depth:.25,bevelEnabled:false}),'#ffe27a',0,0,-.12,{e:.8})},
 spirit:(G,c)=>{gPart(G,new T.SphereGeometry(.6,12,8),c,0,.15,0,{glow:1.3,op:.75});gPart(G,new T.ConeGeometry(.55,1.1,10),c,0,-.6,0,{glow:1,op:.5,r:[PI,0,0]});for(const q of [-1,1])gPart(G,new T.SphereGeometry(.1,6,4),'#ffffff',q*.2,.25,.5,{e:1})},
 skull:(G,c)=>{gPart(G,new T.SphereGeometry(.62,12,10),'#ece6da',0,.1,0,{e:.2});gPart(G,new T.BoxGeometry(.7,.35,.55),'#ece6da',0,-.38,.1,{e:.2});for(const q of [-1,1])gPart(G,new T.SphereGeometry(.17,8,6),c,q*.24,.12,.5,{glow:1.8,op:1})},
 shuriken:(G,c)=>{let s=new T.Shape;for(let i=0;i<8;i++){let r=i%2?.22:1,a=i/8*TAU;s[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}gPart(G,new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false}),'#b8c4d0',0,0,-.06,{r:[PI/2,0,0],e:.2});gPart(G,new T.TorusGeometry(.18,.06,4,10),c,0,.08,0,{r:[PI/2,0,0]})},
 kunai:(G,c)=>{gPart(G,new T.ConeGeometry(.28,1.1,4),'#c8d0dc',0,0,.45,{r:[PI/2,0,0],s:[1,1,.35],e:.25});gPart(G,new T.CylinderGeometry(.07,.07,.6,6),'#3a3040',0,0,-.35,{r:[PI/2,0,0]});gPart(G,new T.TorusGeometry(.13,.04,4,10),c,0,0,-.72)},
 clock:(G,c)=>{gPart(G,new T.CylinderGeometry(.85,.85,.14,24),'#fff6e0',0,0,0,{r:[PI/2,0,0],e:.4});gPart(G,new T.TorusGeometry(.86,.09,6,24),c,0,0,0);gPart(G,new T.BoxGeometry(.08,.55,.06),'#3a2a30',0,.22,.1);gPart(G,new T.BoxGeometry(.4,.08,.06),'#3a2a30',.17,0,.1)},
 spear:(G,c)=>{gPart(G,new T.CylinderGeometry(.06,.06,2.2,6),'#8a5a3a',0,0,-.2,{r:[PI/2,0,0]});gPart(G,new T.ConeGeometry(.22,.7,6),c,0,0,1.15,{r:[PI/2,0,0],e:.7})},
 blade:(G,c)=>{gPart(G,new T.BoxGeometry(.22,.06,1.7),'#dfe6ee',0,0,.35,{e:.35});gPart(G,new T.BoxGeometry(.7,.12,.12),c,0,0,-.5);gPart(G,new T.CylinderGeometry(.07,.07,.4,6),'#4a3030',0,0,-.75,{r:[PI/2,0,0]})},
 greatsword:(G,c)=>{gPart(G,new T.BoxGeometry(.34,.08,2),'#e8eef4',0,0,.5,{e:.4});gPart(G,new T.BoxGeometry(.36,.1,2),c,0,0,.5,{glow:1.1,op:.45,s:[1.6,1,1.05]});gPart(G,new T.BoxGeometry(1,.16,.18),'#c8901a',0,0,-.55);gPart(G,new T.CylinderGeometry(.08,.08,.5,6),'#5a3020',0,0,-.85,{r:[PI/2,0,0]})},
 shield:(G,c)=>{gPart(G,new T.CylinderGeometry(.85,.85,.16,20),'#f4e4b0',0,0,0,{r:[PI/2,0,0],e:.35});gPart(G,new T.TorusGeometry(.85,.09,6,24),'#c8901a',0,0,0);GB.paw(G,c);G.children.slice(-5).forEach(m=>{m.scale.multiplyScalar(.5);m.position.multiplyScalar(.5);m.position.z+=.1;m.rotation.x=PI/2})},
 lion:(G,c)=>{for(let k=0;k<10;k++){let a=k/10*TAU;gPart(G,new T.ConeGeometry(.28,.7,5),'#ff8a2a',cos(a)*.62,sin(a)*.62,-.1,{r:[0,0,a-PI/2],e:.5})}gPart(G,new T.SphereGeometry(.6,12,10),'#ffc85a',0,0,0,{e:.4});for(const q of [-1,1])gPart(G,new T.SphereGeometry(.1,6,4),'#3a1a0a',q*.22,.12,.52,{e:0});gPart(G,new T.SphereGeometry(.14,6,4),'#6a3020',0,-.1,.58,{e:0})},
 orb:(G,c)=>{gPart(G,new T.SphereGeometry(.55,14,10),c,0,0,0,{glow:1.5,op:.95});gPart(G,new T.SphereGeometry(.3,10,8),gWhite,0,0,0,{glow:2,op:1});for(const r of [[PI/2,0,0],[PI/2,.9,0],[PI/2,-.9,0]])gPart(G,new T.TorusGeometry(.85,.035,4,28),gLight(c),0,0,0,{r,glow:1.3,op:.8})},
 icicle:(G,c)=>{gPart(G,new T.ConeGeometry(.32,1.8,6),'#c8f0ff',0,0,.2,{r:[PI/2,0,0],e:.6});gPart(G,new T.ConeGeometry(.18,.9,5),'#ffffff',.22,.05,-.3,{r:[PI/2,0,.3],e:.8})},
 meteor:(G,c)=>{gPart(G,new T.DodecahedronGeometry(.62),'#5a3a30',0,0,0,{e:.1});gPart(G,new T.SphereGeometry(.8,10,8),'#ff7a1a',0,0,-.35,{glow:1.4,op:.6,s:[1,1,1.8]});for(let k=0;k<5;k++)gPart(G,new T.SphereGeometry(.12,5,4),'#ffd23a',cos(k)*.5,sin(k*2)*.4,sin(k)*.5,{glow:1.8,op:1})},
 rune:(G,c)=>{gPart(G,new T.TorusGeometry(.8,.07,4,6),c,0,0,0,{r:[PI/2,0,0],glow:1.5,op:.95});gPart(G,new T.TorusGeometry(.5,.05,4,3),gWhite,0,0,0,{r:[PI/2,0,PI/2],glow:1.6,op:.95});gPart(G,new T.OctahedronGeometry(.25),'#fff07a',0,0,0,{glow:1.8,op:1})},
 arrow:(G,c)=>{gPart(G,new T.CylinderGeometry(.05,.05,1.8,5),'#a87a4a',0,0,0,{r:[PI/2,0,0]});gPart(G,new T.ConeGeometry(.16,.4,4),'#dfe6ee',0,0,1.05,{r:[PI/2,0,0],e:.3});for(const q of [-1,1])gPart(G,new T.BoxGeometry(.02,.28,.45),c,q*.09,0,-.75,{r:[0,0,q*.5],e:.5});gPart(G,new T.SphereGeometry(.4,8,6),c,0,0,-.2,{glow:1,op:.35,s:[.6,.6,2.4]})},
 boomerang:(G,c)=>{gPart(G,new T.TorusGeometry(.7,.14,4,12,PI*.9),c,0,0,0,{r:[PI/2,0,0],s:[1,1,.5]});for(const a of [0,PI*.9])gPart(G,new T.SphereGeometry(.16,6,4),gLight(c),cos(a)*.7,0,sin(a)*.7)},
 dagger:(G,c)=>{gPart(G,new T.ConeGeometry(.2,1.2,4),'#d8e0ea',0,0,.4,{r:[PI/2,0,PI/4],s:[1,1,.3],e:.4});gPart(G,new T.BoxGeometry(.5,.08,.08),c,0,0,-.22);gPart(G,new T.CylinderGeometry(.06,.06,.4,6),'#2a2030',0,0,-.45,{r:[PI/2,0,0]});gPart(G,new T.ConeGeometry(.2,1.2,4),c,0,0,.4,{r:[PI/2,0,PI/4],s:[1.6,1.6,.4],glow:1.2,op:.4})},
 void:(G,c)=>{gPart(G,new T.SphereGeometry(.6,14,10),'#140a24',0,0,0,{e:0});gPart(G,new T.TorusGeometry(.75,.08,6,30),c,0,0,0,{r:[PI/2,0,0],glow:1.6,op:.95});gPart(G,new T.TorusGeometry(.95,.04,6,30),c,0,0,0,{r:[PI/2.4,.6,0],glow:1.2,op:.6})},
 halo:(G,c)=>{gPart(G,new T.TorusGeometry(.8,.12,8,30),'#ffe27a',0,0,0,{r:[PI/2,0,0],glow:1.6,op:1});gPart(G,new T.SphereGeometry(.4,10,8),'#fff6d0',0,0,0,{glow:1.4,op:.7})},
 scythe:(G,c)=>{gPart(G,new T.CylinderGeometry(.05,.05,2,5),'#3a2a3a',0,0,0,{r:[PI/2,0,0]});gPart(G,new T.TorusGeometry(.7,.09,4,16,PI*.85),'#c8ccd8',.55,0,.9,{r:[PI/2,0,PI],s:[1,1,.4],e:.35});gPart(G,new T.TorusGeometry(.7,.09,4,16,PI*.85),c,.55,0,.9,{r:[PI/2,0,PI],s:[1.15,1.15,.6],glow:1.2,op:.45})},
 dragon:(G,c)=>{gPart(G,new T.ConeGeometry(.5,1.3,6),'#c83a2a',0,0,.2,{r:[PI/2,0,0],e:.3});gPart(G,new T.SphereGeometry(.5,10,8),'#c83a2a',0,.05,-.35,{e:.3});for(const q of [-1,1]){gPart(G,new T.ConeGeometry(.1,.6,4),'#ffd23a',q*.3,.4,-.5,{r:[-.6,0,q*.4]});gPart(G,new T.SphereGeometry(.09,6,4),'#ffe27a',q*.22,.2,.05,{glow:1.8,op:1})}gPart(G,new T.ConeGeometry(.35,.9,8),'#ff9a2a',0,0,1.05,{r:[PI/2,0,0],glow:1.4,op:.8})},
 bolt:(G,c)=>{gPart(G,new T.BoxGeometry(.08,.08,1.4),'#6a5040',0,0,0);gPart(G,new T.ConeGeometry(.14,.35,4),'#9aa4b0',0,0,.85,{r:[PI/2,0,0],e:.3});gPart(G,new T.BoxGeometry(.4,.03,.3),c,0,0,-.55,{e:.5})},
 element:(G,c)=>{let C=['#ff5a2a','#5ac8ff','#ffe04a','#7ae86a'];C.forEach((q,k)=>{let a=k/4*TAU;gPart(G,new T.SphereGeometry(.3,10,8),q,cos(a)*.5,0,sin(a)*.5,{glow:1.5,op:.95})});gPart(G,new T.SphereGeometry(.28,10,8),gWhite,0,0,0,{glow:2,op:1})},
 gear:(G,c)=>{gPart(G,new T.CylinderGeometry(.62,.62,.25,16),'#b8a070',0,0,0,{e:.2});for(let k=0;k<8;k++){let a=k/8*TAU;gPart(G,new T.BoxGeometry(.28,.25,.3),'#b8a070',cos(a)*.72,0,sin(a)*.72,{r:[0,-a,0],e:.2})}gPart(G,new T.CylinderGeometry(.2,.2,.3,10),c,0,0,0)}}
// 範本做一次，之後複製（共用形狀和材質）
function glyph(g,c){if(g==='web')g='yarn';let k=g+c;if(!GT[k]){let G=new T.Group;(GB[g]||GB.yarn)(G,c);GT[k]=G}let o=GT[k].clone(true);o.userData.own=false;o.material={opacity:1,dispose(){}};scene.add(o);return o}
const SPIN={yarn:1,can:1,shuriken:3,gear:2,claw:0,star:2,clock:1,bone:2,boomerang:3,meteor:1,orb:1,rune:2,element:2,void:1,halo:2}
// 地面圖案（法陣、肉球印…）用畫布畫一次
const GDEC={}
function decalTex(g,c){let k=g+c;if(GDEC[k])return GDEC[k];let cv=document.createElement('canvas');cv.width=cv.height=256;let x=cv.getContext('2d');x.translate(128,128);x.strokeStyle=c;x.fillStyle=c;x.lineCap='round';x.lineJoin='round'
 const ring=(r,w)=>{x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke()}
 if(g==='paw'||g==='fist'||g==='cat'||g==='shield'||g==='lion'){x.globalAlpha=.9;x.beginPath();x.ellipse(0,22,52,44,0,0,TAU);x.fill();for(const [a,b] of [[-56,-30],[-20,-62],[20,-62],[56,-30]]){x.beginPath();x.ellipse(a,b,20,25,0,0,TAU);x.fill()}x.globalAlpha=.5;ring(118,6)}
 else if(typeof g==='string'&&g.startsWith('ult:'))ultRune(x,g.slice(4),c)
 else if(typeof g==='string'&&g.startsWith('school:'))schoolRune(x,g.slice(7),c)
 else if(g==='priestSeal'||g==='priestInner'){
  const inner=g==='priestInner',gold='#e8ba57';x.strokeStyle=c;x.fillStyle=c;ring(118,3);ring(110,1.6);ring(88,2.5);ring(55,1.8);
  for(let i=0;i<12;i++){x.save();x.rotate(i*TAU/12);x.lineWidth=2;x.beginPath();x.moveTo(0,-117);x.lineTo(6,-107);x.lineTo(0,-97);x.lineTo(-6,-107);x.closePath();x.stroke();if(i%3===0){x.lineWidth=2.5;x.beginPath();x.moveTo(-11,-83);x.quadraticCurveTo(0,-67,11,-83);x.stroke()}x.restore()}
  for(let i=0;i<6;i++){x.save();x.rotate(i*TAU/6);x.beginPath();x.moveTo(0,-85);x.quadraticCurveTo(39,-55,0,-28);x.quadraticCurveTo(-39,-55,0,-85);x.stroke();x.restore()}
  if(inner){x.globalAlpha=.88;x.beginPath();x.moveTo(0,-44);x.lineTo(9,-10);x.lineTo(35,0);x.lineTo(9,10);x.lineTo(0,44);x.lineTo(-9,10);x.lineTo(-35,0);x.lineTo(-9,-10);x.closePath();x.fill()}
  else{x.globalAlpha=.9;x.beginPath();x.ellipse(0,12,18,14,0,0,TAU);x.fill();for(const [a,b] of [[-20,-8],[-7,-21],[7,-21],[20,-8]]){x.beginPath();x.ellipse(a,b,6,8,0,0,TAU);x.fill()}}
 }
 else if(g==='cross'||g==='bell'||g==='star'||g==='halo'){ring(118,8);ring(96,3);x.lineWidth=16;x.beginPath();x.moveTo(0,-80);x.lineTo(0,80);x.moveTo(-60,-22);x.lineTo(60,-22);x.stroke();for(let i=0;i<8;i++){x.save();x.rotate(i/8*TAU);x.beginPath();x.arc(0,-107,6,0,TAU);x.fill();x.restore()}}
 else if(g==='clock'){ring(116,8);ring(70,3);for(let i=0;i<12;i++){x.save();x.rotate(i/12*TAU);x.fillRect(-4,-112,8,i%3?14:26);x.restore()}x.lineWidth=10;x.beginPath();x.moveTo(0,0);x.lineTo(0,-80);x.moveTo(0,0);x.lineTo(52,20);x.stroke()}
 else if(g==='yarn'||g==='fish'||g==='spirit'||g==='void'||g==='element'){x.lineWidth=7;x.beginPath();for(let i=0;i<220;i++){let a=i*.16,r=6+i*.5;x.lineTo(cos(a)*r,sin(a)*r)}x.stroke();ring(118,5)}
 else if(g==='web'){for(let i=0;i<8;i++){x.save();x.rotate(i/8*TAU);x.lineWidth=4;x.beginPath();x.moveTo(0,0);x.lineTo(0,-118);x.stroke();x.restore()}for(const r of [30,58,86,112]){x.lineWidth=3;x.beginPath();for(let i=0;i<=8;i++){let a=i/8*TAU;x.lineTo(sin(a)*r,-cos(a)*r)}x.stroke()}}
 else if(g==='claw'||g==='moon'||g==='blade'||g==='kunai'||g==='shuriken'||g==='greatsword'||g==='dagger'||g==='scythe'){for(const q of [-38,0,38]){x.lineWidth=14;x.beginPath();x.moveTo(q-34,-90);x.quadraticCurveTo(q+18,0,q-30,90);x.stroke()}ring(118,4)}
 else if(g==='skull'||g==='bone'){ring(118,8);for(let i=0;i<5;i++){x.save();x.rotate(i/5*TAU);x.lineWidth=6;x.beginPath();x.moveTo(0,-112);x.lineTo(66,90);x.stroke();x.restore()}x.beginPath();x.arc(0,0,26,0,TAU);x.fill()}
 else{ring(116,8);ring(80,4);for(let i=0;i<6;i++){x.save();x.rotate(i/6*TAU);x.beginPath();x.moveTo(0,-80);x.lineTo(14,-100);x.lineTo(0,-116);x.lineTo(-14,-100);x.closePath();x.fill();x.restore()}}
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return GDEC[k]=t}
function decal(g,c,x,z,r,o=.75){let m=new T.Mesh(gGeo.p,new T.MeshBasicMaterial({map:decalTex(g,c),transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,color:HDR(c,1.2),fog:false}));m.userData.own=false;m.rotation.x=-PI/2;m.position.set(x,gy(x,z)+4,z);m.scale.setScalar(r*2);m.renderOrder=3;scene.add(m);return m}
// 屬性粒子：火星、冰晶、電光、聖光、黑煙、毒泡
const ELC={fire:['#ffb03a','#ff5a1a'],ice:['#e8f8ff','#8ad8ff'],shock:['#fff07a','#ffd23a'],holy:['#fff6c8','#ffe27a'],dark:['#b88aff','#5a3a8a'],poison:['#b7ff6a','#5ac83a']}
function elBurst(el,x,y,z,n=8,v=160){let C=ELC[el];if(!C)return;for(let i=0;i<n;i++){let a=rnd()*TAU,q=v*(.3+rnd()*.8),up=el==='fire'||el==='holy'?1.6:el==='dark'?.6:1;parts.push({x,y,z,vx:cos(a)*q,vz:sin(a)*q,vy:(60+rnd()*v)*up,t:clock,life:.35+rnd()*.4,s:(el==='ice'?3:el==='poison'?5:3.5)+rnd()*3,c:C[i%2],g:el==='fire'||el==='holy'?-.6:el==='dark'?.2:1.4,air:1})}}
// ---- 投射物：換成技能自己的模型，沿著飛行方向，會轉的會轉 ----
{const _shot=gShot;gShot=function(o){let g=({1:'flame',2:'fish',3:'arrow',4:'yarn',6:'bone',11:'fish',17:'yarn',19:'fish',20:'boomerang',27:'shot',29:'moon',30:'kunai',35:'can',36:'dragon',39:'ultShell',40:'bone',42:'feather',44:'dagger',55:'shot',56:'can',58:'bolt',59:'shot',69:'priestCross',76:'feather',81:'shuriken',84:'kunai',85:'schoolShuriken',87:'kunai',90:'schoolShuriken',95:'spirit',108:'skull',126:'bolt',130:'bolt',132:'shot',133:'gear'})[o.s?.i]||o.s?.d?.g;_shot(o);if(!g||o.nog)return;let O=gObj[gObj.length-1];O.ms.slice(1).forEach(kill);let r=13*o.sz,G=glyph(g,o.c);G.scale.setScalar(r*2.5);O.ms=[O.ms[0],G];O.ms[0].scale.setScalar(r*1.1);O.ms[0].material.opacity=.35;O.gl=G;O.g=g;O.spin=(o.s.d.spin?3:0)||SPIN[g]||0}}
// ---- 落下物：罐頭、肉球、光柱、冰晶、砲彈真的從天上掉下來 ----
{const _drop=gDrop;gDrop=function(x,z,r,c,mul,s,dur,big,cast){_drop(x,z,r,c,mul,s,dur,big,cast);if(artPlan[s?.i])return;let g=s&&s.d&&s.d.g;if(!g)return;let O=gObj[gObj.length-1];kill(O.ms[0]);let G=glyph(g,c);G.scale.setScalar(big?(big>1?95:62):38);O.ms[0]=G;O.gl=G;O.g=g;O.spin=SPIN[g]||1;O.el=s.d.el;O.dec=decal(g,c,x,z,r*1.05,.0);O.ms.push(O.dec)
 if(g==='cross'||g==='spear'||g==='feather'||g==='star'){let L=gMesh('p',c,1.1,.0,4);L.scale.set(big?70:44,900,1);L.position.set(x,h0(x,z)+450,z);O.ms.push(L);O.pill=L}}}
const h0=(x,z)=>gy(x,z)
// ---- 每格：轉動模型、法陣淡入、屬性拖尾 ----
{const _tick=gTick;gTick=function(dt){
 for(const o of gObj)if(o.gl){let a=clock-o.t
  if(o.drop){let u=min(1,a/o.dur);o.gl.rotation.y+=dt*(o.spin||1)*4;if(o.g==='feather'||o.g==='spear'||o.g==='fish')o.gl.rotation.set(PI/2.6,atan2(o.x-o.x0,o.z-o.z0),0);if(o.dec)o.dec.material.opacity=.8*u;if(o.pill){o.pill.material.opacity=.55*u*u;o.pill.rotation.y=atan2(cam.position.x-o.x,cam.position.z-o.z)}if(u>.98&&!o.boomed){o.boomed=1;skillFXScope(o.s,()=>elBurst(o.el,o.x,30,o.z,o.big?22:10,o.big?320:200))}}
  else{o.gl.rotation.set(0,atan2(o.vx,o.vz),0);if(o.spin)o.gl.rotation.y+=clock*o.spin*6;if(o.g==='shuriken'||o.g==='gear'||o.g==='clock'||o.g==='star')o.gl.rotation.set(o.g==='shuriken'||o.g==='gear'?0:0,clock*o.spin*7,0);if(o.s&&o.s.d&&o.s.d.el&&rnd()<.5)skillFXScope(o.s,()=>elBurst(o.s.d.el,o.x,46,o.z,1,40))}}
 _tick(dt)
 for(const o of gOrb)if(o.gl){o.gl.rotation.y=o.a+PI/2+(o.g==='shuriken'||o.g==='gear'?clock*10:0);if(o.g==='claw'||o.g==='moon'||o.g==='blade')o.gl.rotation.z=.3}
 for(const z of gZone)if(z.dec){z.dec.rotation.z+=dt*(z.g==='clock'?-1.2:.8);z.dec.material.opacity=.75*min(1,(z.end-clock)*2,(clock-z.t0)*4);if(z.el&&rnd()<.35)skillFXScope(z.s,()=>elBurst(z.el,z.x+(rnd()-.5)*z.r*1.4,8,z.z+(rnd()-.5)*z.r*1.4,1,60))}
 for(const p of gPet)if(p.kind){p.g.rotation.y+=0;if(p.kind==='spirit'||p.kind==='angel')p.g.position.y+=sin(clock*6+p.i)*4}}}
// ---- 施放：依技能種類再加上自己的外型 ----
{const _cast=castG;castG=function(s){const d=s.d,c=s.col,g=d.g,el=d.el,o0=gOrb.length,z0=gZone.length,p0=gPet.length;_cast(s);if(!g||C2_SPEC[s?.i]&&C2_SPEC[s.i][1]!=='summon')return
 if(d.t==='orbit')for(const o of gOrb.slice(o0)){o.ms.slice(1).forEach(kill);o.ms[0].scale.setScalar(12);let G=glyph(g,c);G.scale.setScalar(34);o.ms=[o.ms[0],G];o.gl=G;o.g=g}
 else if(d.t==='field')for(const z of gZone.slice(z0)){z.ms[2].material.opacity=.5;let D=decal(g,c,z.x,z.z,z.r,0);z.ms.push(D);z.dec=D;z.g=g;z.el=el;z.t0=clock}
 else if(d.t==='summon')for(const p of gPet.slice(p0)){let k=({30:'ninja',59:'cannon',76:'angel'})[s.i]||d.pet||(g==='spirit'?'spirit':g==='skull'?'skull':'cat');if(k==='cat'&&!d.dark)continue;kill(p.g);let G=new T.Group;scene.add(G)
   if(k==='cannon'){gPart(G,new T.CylinderGeometry(9,11,34,12),'#3a3a44',0,6,6,{r:[PI/2.3,0,0],e:.05});gPart(G,new T.TorusGeometry(11,2.4,6,14),c,0,-2,-6,{r:[0,PI/2,0]});for(const q of [-1,1])gPart(G,new T.CylinderGeometry(9,9,4,12),'#8a5a3a',q*12,-8,0,{r:[0,0,PI/2],e:.05})}
   else if(k==='ninja'){let C=glyph('cat','#3a3048');C.scale.setScalar(24);G.add(C);gPart(G,new T.TorusGeometry(15,2.4,6,20),'#e8304a',0,6,0,{r:[PI/2,0,0]});gPart(G,new T.BoxGeometry(3,10,2),'#e8304a',0,4,-16,{r:[.5,0,0]})}
   else if(k==='mech'){let C=glyph('gear','#b8a070');C.scale.setScalar(22);G.add(C);gPart(G,new T.CylinderGeometry(6,7,30,10),'#5a6474',0,10,8,{r:[PI/2.4,0,0],e:.1});gPart(G,new T.SphereGeometry(4,6,4),'#ff4a3a',0,22,0,{glow:1.8,op:1})}
   else if(k==='angel'){let C=glyph('cat','#fff6e0');C.scale.setScalar(24);scene.remove(C);G.add(C);gPart(G,new T.TorusGeometry(9,1.6,6,18),'#ffe27a',0,18,0,{r:[PI/2,0,0],glow:1.6,op:1});for(const q of [-1,1])gPart(G,new T.SphereGeometry(10,8,6),'#ffffff',q*18,2,-6,{s:[1.2,.6,.25],r:[0,q*.5,q*.4],e:.5})}
   else{let C=glyph(k==='skull'?'skull':k==='spirit'?'spirit':'cat',d.dark?'#6a4a9a':c);C.scale.setScalar(26);scene.remove(C);G.add(C)}
   G.userData.own=false;p.g=G;p.ms[0]=G;p.kind=k}
 else if(d.t==='nova'&&!priestSchool(s))for(let w=0;w<(d.w||1);w++)setT(w*.2,()=>{let r=d.r*(1+w*.22),D=decal(g,c,P.x,P.z,r*.95,.85);fx.push({m:D,t:clock,life:.55,o:.85,raw:1,upd(u){D.scale.setScalar(r*1.9*(.6+.4*u));D.rotation.z=u*.8;D.material.opacity=.85*(1-u)}});elBurst(el,P.x,30,P.z,16,r*1.2)
   if(g==='paw'||g==='fist'||g==='cat'||g==='bell'){let G=glyph(g,c);G.scale.setScalar(34);G.position.set(P.x,P.y+260,P.z);if(g==='paw')G.rotation.x=PI/2;fx.push({m:G,t:clock,life:.34,o:1,raw:1,upd(u){G.position.y=P.y+260*(1-u*u)+20;G.scale.setScalar(34*(1+u*.5))}})}
   if(g==='flame'||el==='fire')for(let i=0;i<8;i++){let a=i/8*TAU,F=glyph('flame',c);F.scale.setScalar(26);let x=P.x+sin(a)*r*.7,z=P.z+cos(a)*r*.7;F.position.set(x,gy(x,z)+20,z);fx.push({m:F,t:clock,life:.45,o:1,raw:1,upd(u){F.scale.setScalar(26*(1-u)+4);F.position.y=gy(x,z)+20+u*60}})}
   if(el==='ice'||g==='star'||g==='gem')for(let i=0;i<10;i++){let a=i/10*TAU,F=glyph('gem','#a8e8ff');let x=P.x+sin(a)*r*.75,z=P.z+cos(a)*r*.75;F.position.set(x,gy(x,z),z);fx.push({m:F,t:clock,life:.6,o:1,raw:1,upd(u){F.scale.set(14,50*sin(min(1,u*3)*PI/2)*(1-u*.5),14)}})}})
 else if(d.t==='beam'){let L=d.len*.9,a=P.h,G=glyph(g,c),x0=P.x,z0=P.z,y=P.y+46;G.scale.setScalar((d.h||70)*.7);G.rotation.y=a;if(g==='star'||g==='shuriken')G.rotation.set(0,a,0);fx.push({m:G,t:clock,life:.3,o:1,raw:1,upd(u){G.position.set(x0+sin(a)*L*u,y,z0+cos(a)*L*u);if(g==='star'||g==='shuriken'||g==='gear')G.rotation.y=a+u*20}});for(let i=0;i<10;i++){let q=rnd()*L;elBurst(el,P.x+sin(a)*q,40,P.z+cos(a)*q,2,120)}}
 else if(d.t==='dash'){let hits=d.hits||1;for(let h=0;h<hits;h++)setT(.06+h*.09,()=>{let G=glyph(g==='paw'||g==='fist'?'fist':g==='moon'?'moon':'claw',c),a=P.h+(h%2?.5:-.5);G.scale.setScalar(g==='fist'?30:48);G.position.set(P.x+sin(P.h)*40,P.y+50,P.z+cos(P.h)*40);G.rotation.set(0,a,h%2?.6:-.6);fx.push({m:G,t:clock,life:.22,o:1,raw:1,upd(u){G.scale.setScalar((g==='fist'?30:48)*(1+u*.6))}});elBurst(el,P.x,40,P.z,6,180)})}
 else if(d.t==='chain'){let G=glyph(g,c);G.scale.setScalar(24);G.position.set(P.x,P.y+90,P.z);fx.push({m:G,t:clock,life:.4,o:1,raw:1,upd(u){G.position.y=P.y+90+u*40;G.rotation.y=u*8}})}}}
// ---- 打中時噴出屬性粒子 ----
{const _hit=gHit;gHit=function(m,mul,s,o={}){let r=_hit(m,mul,s,o);if(s&&s.d&&s.d.el&&m&&rnd()<.6)elBurst(s.d.el,m.x,50,m.z,5,140);return r}}


// ---------- BlueSky 牧師系：專屬聖光視覺（68–80），不改技能/傷害/範圍/召喚數 ----------
function priestSchool(s){return Number.isInteger(s?.i)&&s.i>=68&&s.i<=80}
const priestGold='#ffd984',priestIvory='#fff5dc',priestMint='#b9f6d9'
const priestLow=()=>GFXQ().fps<=30||skillFXPrefs().mode==='simple'
let priestRayTex=null
function priestRay(x,z,h,w,opacity=.5){
 if(!priestRayTex){let cv=document.createElement('canvas');cv.width=64;cv.height=128;let ctx=cv.getContext('2d'),a=ctx.createLinearGradient(0,0,64,0);a.addColorStop(0,'rgba(255,255,255,0)');a.addColorStop(.28,'rgba(255,255,255,.18)');a.addColorStop(.5,'rgba(255,255,255,1)');a.addColorStop(.72,'rgba(255,255,255,.18)');a.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=a;ctx.fillRect(0,0,64,128);ctx.globalCompositeOperation='destination-in';let b=ctx.createLinearGradient(0,0,0,128);b.addColorStop(0,'rgba(255,255,255,0)');b.addColorStop(.16,'rgba(255,255,255,.42)');b.addColorStop(.72,'rgba(255,255,255,1)');b.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=b;ctx.fillRect(0,0,64,128);priestRayTex=new T.CanvasTexture(cv)}
 let m=new T.Mesh(gGeo.p,new T.MeshBasicMaterial({map:priestRayTex,color:HDR(priestGold,1.2),transparent:true,opacity,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}));m.userData.own=false;m.position.set(x,gy(x,z)+h/2,z);m.scale.set(w,h,1);m.rotation.y=atan2(cam.position.x-x,cam.position.z-z);m.renderOrder=4;scene.add(m);return m
}
// 雕刻光十字、鑲金聖劍、白金天使貓。模型範本共用，沿用現有 glyph 清理機制。
GB.priestCross=(G,c)=>{
 const gold='#dba94c',ivory='#fff6dc';gPart(G,new T.BoxGeometry(.28,1.6,.2),gold,0,0,0,{e:.45});gPart(G,new T.BoxGeometry(1.08,.26,.23),gold,0,.25,0,{e:.45});gPart(G,new T.BoxGeometry(.15,1.48,.25),ivory,0,0,0,{glow:1.35,op:.9});gPart(G,new T.BoxGeometry(.98,.13,.25),ivory,0,.25,0,{glow:1.35,op:.9});
 gPart(G,new T.OctahedronGeometry(.18),priestMint,0,.25,.17,{glow:1.45,op:1});gPart(G,new T.TorusGeometry(.67,.035,5,24),c,0,.16,0,{glow:1.35,op:.75});for(let k=0;k<4;k++){let a=k*PI/2;gPart(G,new T.OctahedronGeometry(.09),ivory,cos(a)*.78,.16+sin(a)*.78,0,{glow:1.6,op:.85})}
}
GB.priestBlade=(G,c)=>{
 let sh=new T.Shape();sh.moveTo(-.18,.56);sh.lineTo(.18,.56);sh.lineTo(.12,-.72);sh.lineTo(0,-1.05);sh.lineTo(-.12,-.72);sh.closePath();gPart(G,new T.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:true,bevelThickness:.035,bevelSize:.025,bevelSegments:1,steps:1}),'#fff4c8',0,0,-.04,{e:.65});
 gPart(G,new T.BoxGeometry(.07,1.16,.12),c,0,-.08,0,{glow:1.55,op:.85});gPart(G,new T.BoxGeometry(.91,.12,.24),'#dca745',0,.58,0,{e:.35});gPart(G,new T.CylinderGeometry(.09,.10,.32,8),'#b89450',0,.78,0,{e:.25});gPart(G,new T.OctahedronGeometry(.16),priestMint,0,.58,.14,{glow:1.5,op:1});gPart(G,new T.TorusGeometry(.44,.036,5,24),priestGold,0,.58,0,{glow:1.35,op:.5})
}
GB.priestAngel=(G,c)=>{
 const fur='#fff5e3',cream='#f4dfba',pink='#e9b6ad',gold='#d4a54d',blue='#42676b';const ell=(col,x,y,z,a,b,d,o={})=>gPart(G,new T.SphereGeometry(1,12,9),col,x,y,z,{s:[a,b,d],...o});
 ell(fur,0,.05,0,.38,.46,.30);ell(fur,0,.57,.04,.53,.47,.41);ell(cream,0,-.23,.04,.31,.12,.24);for(const q of [-1,1]){gPart(G,new T.ConeGeometry(.18,.39,8),fur,q*.35,.94,.04,{r:[0,0,-q*.20],e:.15});gPart(G,new T.ConeGeometry(.105,.24,6),pink,q*.35,.94,.17,{r:[0,0,-q*.20],e:.08});ell(blue,q*.19,.58,.40,.083,.105,.045,{e:.06});ell('#ffffff',q*.19-.018,.615,.435,.026,.032,.018,{e:.45});ell(pink,q*.29,.45,.35,.07,.035,.024,{e:.1});ell(fur,q*.30,.04,.23,.11,.14,.12);ell(cream,q*.15,-.30,.14,.12,.10,.14)}
 ell('#d69a91',0,.47,.45,.054,.035,.028,{e:.15});gPart(G,new T.TorusGeometry(.30,.045,6,24),gold,0,.23,0,{r:[PI/2,0,0],e:.35});gPart(G,new T.OctahedronGeometry(.095),priestMint,0,.20,.30,{glow:1.35,op:1});gPart(G,new T.TorusGeometry(.29,.035,6,28),priestGold,0,1.24,0,{r:[PI/2,0,0],glow:1.6,op:1});
 for(const q of [-1,1]){let wing=new T.Group;wing.name=q<0?'wingL':'wingR';wing.position.set(q*.26,.15,-.2);G.add(wing);for(let i=0;i<4;i++){let len=.43-i*.055;gPart(wing,new T.SphereGeometry(1,10,7),i%2?'#f5e8c8':'#fff8e8',q*(.19+i*.07),.17-i*.105,-.035-i*.012,{s:[len,.085,.07],r:[0,q*.10,q*(.54-i*.12)],e:.23})}gPart(wing,new T.SphereGeometry(1,10,7),fur,q*.18,.14,.015,{s:[.24,.17,.08],r:[0,0,q*.45],e:.15})}
}
function priestSwapGlyph(o,kind,scale){if(!o?.gl)return;let idx=o.ms.indexOf(o.gl);if(idx<0)return;let old=o.gl,G=glyph(kind,priestGold);G.scale.setScalar(scale);G.position.copy(old.position);G.rotation.copy(old.rotation);kill(old);o.ms[idx]=G;o.gl=G;o.g=kind;o.spin=0}
function priestSeal(x,z,r,life,col=priestGold,inner=false){let D=decal(inner?'priestInner':'priestSeal',col,x,z,r,.82);D.position.y+=inner?2:1;fx.push({m:D,t:clock,life,o:.82,raw:1,upd(u){D.rotation.z=(inner?-1:1)*u*.45;D.scale.setScalar(r*2*(.84+.16*ease(u)));D.material.opacity=.78*min(1,u*12,(1-u)*3)}});return D}
function priestBurst(x,z,r,tier=1,heal=false){if(fx.length>160)return;const life=.58+tier*.075;priestSeal(x,z,r,life,priestGold);if(!priestLow())priestSeal(x,z,r*.66,life,heal?priestMint:priestIvory,true);
 const n=priestLow()?2:skillFXPrefs().mode==='comfort'?3:tier>=3?5:3;for(let i=0;i<n;i++){let a=i*TAU/n,px=x+sin(a)*r*.72,pz=z+cos(a)*r*.72,M=priestRay(px,pz,110+tier*30,30+tier*9,.4);fx.push({m:M,t:clock,life,o:.42,raw:1,upd(u){M.rotation.y=atan2(cam.position.x-px,cam.position.z-pz);M.material.opacity=.48*sin(PI*u);M.scale.y=(110+tier*30)*(.7+.35*u)}})}
 if(parts.length<PN*.8)for(let i=0;i<(priestLow()?6:12);i++){let a=i*TAU/12,rr=r*(.25+rnd()*.5);parts.push({x:x+sin(a)*rr,y:12,z:z+cos(a)*rr,vx:sin(a)*27,vz:cos(a)*27,vy:120+tier*24,t:clock,life:.55+rnd()*.35,s:2.5+rnd()*3,c:heal&&i%3===0?priestMint:priestIvory,g:1.35,air:1})}
}
{const shoot=gShot;gShot=function(o){shoot(o);if(!priestSchool(o.s)||![69,76].includes(o.s.i)||o.nog)return;let O=gObj[gObj.length-1];priestSwapGlyph(O,'priestCross',(o.s.i===76?26:34)*(o.sz||1));if(O?.ms[0]?.material)O.ms[0].material.opacity=.14}}
{const drop=gDrop;gDrop=function(x,z,r,c,mul,s,dur,big,cast){drop(x,z,r,c,mul,s,dur,big,cast);if(artPlan[s?.i]||!priestSchool(s))return;let O=gObj[gObj.length-1];if(!O?.drop)return;priestSwapGlyph(O,s.i===80?'priestBlade':'priestCross',s.i===80?94:42);if(O.dec){let j=O.ms.indexOf(O.dec);if(j>=0){kill(O.dec);O.dec=decal('priestSeal',priestGold,x,z,r,.0);O.ms[j]=O.dec}}if(O.pill){let j=O.ms.indexOf(O.pill);if(j>=0){kill(O.pill);O.pill=priestRay(x,z,s.i===80?620:350,s.i===80?105:80,0);O.ms[j]=O.pill}}O.priestDrop=true}}
{const cast=castG;castG=function(s){let z0=gZone.length,p0=gPet.length,o0=gOrb.length;const result=cast(s);if(C2_SPEC[s?.i]||!priestSchool(s))return result;let d=s.d,tier=d.tier||1;
 if(d.t==='field')for(const z of gZone.slice(z0)){if(z.dec){let j=z.ms.indexOf(z.dec);if(j>=0){kill(z.dec);z.dec=decal('priestSeal',priestGold,z.x,z.z,z.r,0);z.ms[j]=z.dec}}z.priest=true;z.prInner=null;z.prRays=[];if(!priestLow()){z.prInner=decal('priestInner',priestIvory,z.x,z.z,z.r*.68,0);z.prInner.position.y+=2;z.ms.push(z.prInner)}let n=priestLow()?2:s.i===75?(skillFXPrefs().mode==='comfort'?3:4):2;for(let i=0;i<n;i++){let a=i*TAU/n,M=priestRay(z.x+sin(a)*z.r*.75,z.z+cos(a)*z.r*.75,s.i===75?190:115,s.i===75?72:50,0);z.prRays.push(M);z.ms.push(M)}priestBurst(z.x,z.z,z.r,tier,false)}
 else if(d.t==='summon'&&s.i===76){for(const p of gPet.slice(p0)){let G=glyph('priestAngel',priestIvory);G.scale.setScalar(31);G.position.copy(p.g.position);G.rotation.copy(p.g.rotation);kill(p.g);p.g=G;p.ms[0]=G;p.kind='angel';p.prWings=[G.getObjectByName('wingL'),G.getObjectByName('wingR')];p.h.material.opacity=.16}priestBurst(P.x,P.z,115,3,true)}
 else if(d.t==='orbit')for(const o of gOrb.slice(o0)){priestSwapGlyph(o,'priestCross',s.i===78?40:32);o.ms[0].material.opacity=.15}
 else if(d.t==='nova'){for(let i=0;i<(d.w||1);i++)setT(i*.2,()=>priestBurst(P.x,P.z,d.r*(1+i*.22),tier,!!d.heal))}
 else if(s.i===74&&fx.length<160){let G=glyph('priestBlade',priestGold),x=P.x,z=P.z,a=P.h,y=P.y+48,L=d.len*.9;G.rotation.order='YXZ';G.rotation.y=a;G.rotation.x=-PI/2;G.scale.setScalar(52);fx.push({m:G,t:clock,life:.34,o:1,raw:1,upd(u){G.position.set(x+sin(a)*L*u,y,z+cos(a)*L*u)}});priestBurst(x,z,82,2)}
 return result}}
{const hit=gHit;gHit=function(m,mul,s,o={}){let r=hit(m,mul,s,o);if(priestSchool(s)&&m&&[69,74,76,77].includes(s.i)&&clock-(m.priestFlash??-10)>.15&&fx.length<160){m.priestFlash=clock;let M=priestRay(m.x,m.z,95,33,.55);fx.push({m:M,t:clock,life:.22,o:.55,raw:1,upd(u){M.rotation.y=atan2(cam.position.x-M.position.x,cam.position.z-M.position.z);M.scale.x=33*(1-u*.65)}})}return r}}
{const tick=gTick;gTick=function(dt){for(const o of gObj){if(o.priestDrop&&!o.priestLanded&&clock-o.t>=o.dur){o.priestLanded=true;skillFXScope(o.s,()=>priestBurst(o.x,o.z,o.r,o.s.d.tier||2))}}
 tick(dt);for(const z of gZone)if(z.priest){let fade=min(1,max(0,(z.end-clock)*2),max(0,(clock-z.t0)*4));z.ms[1].material.opacity=.09*fade;z.ms[2].material.opacity=.25*fade;if(z.prInner){z.prInner.rotation.z-=dt*.57;z.prInner.material.opacity=.82*fade}for(let i=0;i<z.prRays.length;i++){let M=z.prRays[i];M.rotation.y=atan2(cam.position.x-M.position.x,cam.position.z-M.position.z);M.material.opacity=fade*(.20+.12*sin(clock*3+i*1.4))}}
 for(const p of gPet)if(p.prWings){for(let i=0;i<2;i++){let W=p.prWings[i];if(W)W.rotation.y=(i?1:-1)*(.28+sin(clock*8+p.i*.8)*.40)}}}}

// ---------- 組隊遠征：連線同步 ----------
// 主機（隊長）算怪物、巢穴、首領；其他人收主機每秒 10 次的狀態，打怪的傷害送給主機結算。
// 每個人的遠征等級、祝福、遺物各自算；附近有怪倒下，大家都拿經驗。紅圈預警各自判定自己有沒有被打到。
// 訊息經過主城的連線（parent.exNet）轉給伺服器。
// 主城模式也用同一套顯示別人：只收送位置，沒有怪物
const NET=(()=>{let p=LINK&&(LINK.party||(CF.mode==='town'||CF.mode==='field'?{me:'',host:'-',n:1}:null));if(!p)return null;if(!p.me&&LINK.me)p={...p,me:LINK.me};return {town:CF.mode==='town',field:CF.mode==='field',me:p.me,isHost:p.host===p.me,n:Math.max(1,Math.min(4,p.n|0)),peers:{},nid:0,wq:[],snapT:0,stT:0,oT:-99,gone:{},mk:0,over:0,down:0}})()
window.NET_=NET;window.NET_cast=s=>castG(s)
const netSend=o=>{try{let N=NET&&NET.town?parent.hubNet:NET&&NET.field?parent.fieldNet:parent.exNet;return !!N&&N.send(['fx','snap'].includes(o.t)?{...o,ts:netNow()}:o)!==false}catch{return false}}
const netNow=BlueNet.now,NET_FX=()=>{let n=Date.now();if(!window.__pfxT||n-window.__pfxT>800){window.__pfxT=n;try{window.__pfx=parent.eval("typeof dgSave!=='undefined'&&dgSave.fx||''")||(LINK&&LINK.pfx)||'full'}catch(e){window.__pfx=(LINK&&LINK.pfx)||'full'}}return window.__pfx}
const netAlive=()=>NET?Object.values(NET.peers).filter(q=>q.s&&!q.s.dead&&netNow()-q.rt<4000):[]
if(NET){
 // 主機：怪物追最近的玩家；打到隊友就把傷害送給那位隊友
 {const _ai=mobAI;mobAI=function(m,dt){let best=P.dead?null:P,bd=best?hypot(P.x-m.x,P.z-m.z):1e9;for(const q of netAlive()){let d=hypot(q.g.x-m.x,q.g.z-m.z);if(d<bd){bd=d;best=q.g}}
  if(!best||best===P)return _ai(m,dt);let s=P;P=best;try{return _ai(m,dt)}finally{P=s}}}
 {const _hm=hurtMe;hurtMe=function(n,x,z){if(P.ghost){netSend({t:'ev',k:'hurt',to:P.id,n:round(n),x:round(x),z:round(z)});return true}return _hm(n,x,z)};NET.hurt=_hm}
 // 主機：怪物編號、人多怪物血多
 {const _sp=spawn;spawn=function(t,x,z,o={}){let m=_sp(t,x,z,o);if(NET.isHost&&!NET.mk){m.nid=++NET.nid;if(!m.boss){m.hp=round(m.hp*(1+.3*(NET.n-1)));m.max=m.hp}}return m}}
 // 隊員：巢穴、島主、事件都交給主機
 {const _n=nests;nests=function(){if(!NET.isHost)return;_n();for(const q of netAlive()){let s=P;P=q.g;try{_n()}finally{P=s}}}}
 {const _g=guards;guards=function(){if(!NET.isHost)return;_g();for(const q of netAlive()){let s=P;P=q.g;try{_g()}finally{P=s}}}}
 {const _e=events;events=function(dt){if(NET.isHost)_e(dt)}}
 {const _nr=near;near=function(){let n=_nr();return n&&n.k==='boss'&&!NET.isHost?null:n}}
 // 預警、怪物子彈：主機做出來時也送給隊員
 {const _w=warn;warn=function(o){let r=_w(o);if(NET.isHost&&!o.net){let s={};for(const k in o){let v=o[k];if(typeof v==='number'||typeof v==='string'||typeof v==='boolean')s[k]=v}s.hit=(o.hit??clock)-clock;delete s.t0;if(o.own&&o.own.nid)s.own=o.own.nid;NET.wq.push(s)}return r}}
 {const _sh=shoot;shoot=function(x,z,h,v,dmg){_sh(x,z,h,v,dmg);if(NET.isHost)netSend({t:'ev',k:'shot',x:round(x),z:round(z),h:+h.toFixed(3),v:round(v),d:round(dmg)})};NET.shoot=_sh}
 // 隊員打怪：自己先扣（畫面馬上有反應），把傷害送給主機；倒下由主機決定
 {const _hm=hurtMob;hurtMob=function(m,n,o={}){if(NET.isHost||m.nid==null)return _hm(m,n,o);try{let N=NET.field?parent.fieldNet:parent.exNet;if(N?.stats?.().connected===false)return false}catch{}if(NET.field&&m.lv){let G=LINK.gl||LINK.level;n*=gapP(G,m.lv);o={...o,cap:Math.floor((200+(G|0)*16)*30*gapP(G,m.lv))}}let h0=m.hp;if(h0<=0)return false;let r=_hm(m,n,o),dd=round(h0-m.hp);if(dd>0)netSend(m.hp<=0?{t:'dmg',i:m.nid,n:dd,k:1}:{t:'dmg',i:m.nid,n:dd});return r}}
 {const _d=died;died=function(m,o){if(!NET.isHost&&m.nid!=null){burst(m);NET.gone[m.nid]=netNow();m.hp=0;return}
  let xp=(m.guard?16:m.elite?9:m.thief?12:1)*(m.xpk||1),r=_d(m,o);if(NET.isHost&&!m.boss)netSend({t:'ev',k:'kill',x:round(m.x),z:round(m.z),xp,g:m.guard||0,e:m.elite?1:0,nm:m.name||''});return r}}
 {const _bd=bossDown;bossDown=function(m){if(NET.isHost&&!NET.over){NET.over=1;netSend({t:'ev',k:'win',time:round(clock-run.t0)})}return _bd(m)}}
 {const _tb=toBoss;toBoss=function(e){if(room&&room.type!=='boss'&&NET.isHost)netSend({t:'ev',k:'boss',e:e?1:0});return _tb(e)}}
 // 放技能：告訴隊友（只給畫面看，不算傷害）
 {const _c=castG;castG=function(s){let at={x:P.x,z:P.z,y:P.y,h:P.h},r=_c(s);if(!s.fake){let o={};for(const k of ['i','n','col','p','cd','d','lv','k','mul','tier'])if(s[k]!==undefined)o[k]=s[k];if(s.i===32)o.rage=c2Res('berserk');netSend({t:'fx',x:round(at.x),z:round(at.z),y:round(at.y),h:+at.h.toFixed(3),s:o})}return r}}
 // 自己倒下：等隊友；全隊都倒下才算失敗
 {const _f=finish;finish=function(win){if(!win&&!NET.over&&P.dead){if(!NET.down){NET.down=1;say('你倒下了！等隊友打完…',3,'#ffb0b0')}return}return _f(win)};NET.fin=_f}
}
// 收訊息（主城轉過來）
window.netOn=d=>{if(!NET)return
 if(d.t==='states'||d.t==='moves'){for(const o of BlueNet.expand(d))netOn(o);return}
 if(d.t==='st'){
  if(String(d.from)===String(NET.me))return
  let q=NET.peers[d.from]||(NET.peers[d.from]={id:d.from,x:d.x,z:d.z,y:d.y||0,h:d.h||0,g:{ghost:1,id:d.from,vx:0,vz:0,vy:0,inv:0,dash:0,act:null,stride:0},model:null,track:BlueNet.track()})
  const rc=netNow(),r=BlueNet.push(q.track,d,rc,50);if(!r.ok)return
  q.s=d;q.rt=rc
  if(r.warp){q.x=d.x;q.z=d.z;q.y=d.y||0;q.h=d.h||0;q.zk=null;q.rollP=0}
  Object.assign(q.g,{x:d.x,z:d.z,y:d.y||0,h:d.h||0,dead:!!d.dead,hp:d.hp})
  if(d.o){let k=JSON.stringify(d.o)+'|'+(d.nm||'');if(k!==q.ok){q.ok=k;q.look=d;q.pendingLook=true;q.lookFailedAt=0}}
 }
 else if(d.t==='fx'){try{window.__allyHeal&&__allyHeal(d)}catch(e){}
  const q=NET.peers[d.from],at=netNow(),due=q?.track?.offset!=null&&d.ts?Math.min(at+130,Math.max(at,d.ts+q.track.offset+q.track.delay)):at
  const list=NET.remoteFx||(NET.remoteFx=[]);if(list.length<80)list.push({d,due,at})
 }
 else if(d.t==='ha'){/* 伺服器說：這隻其實還活著 → 立刻讓牠回來 */delete NET.gone[d.i];let k=mobs.findIndex(o=>o.nid===d.i&&o.hp<=0);if(k>=0){rmMob(mobs[k]);mobs.splice(k,1)}window.__haSeen=(window.__haSeen||0)+1}
 else if(d.t==='say'){let tx=String(d.x||'');tx=tx.length>26?tx.slice(0,25)+'…':tx;if(String(d.from)===String(NET.me))window.__mySay={x:tx,t:netNow()};else{let q=NET.peers[d.from];if(q)q.say={x:tx,t:netNow()}}}
 else if(d.t==='hd'){if(NET_FX()==='off')return;let m=mobs.find(o=>o.nid===d.i);if(m&&hypot(m.x-P.x,m.z-P.z)<1600){nums.push({m,x:m.x,y:m.boss?290:m.elite?200:105,z:m.z,n:d.n,t:clock,pr:1});window.__numsSeen=(window.__numsSeen||0)+1}}
 else if(d.t==='welcome'){NET.me=d.me;NET.oT=-Infinity;NET.stT=0;NET.attemptT=0;NET.lastSt=null;NET.remoteFx=[];NET.wq.length=0;for(const q of Object.values(NET.peers))netDrop(q.id);for(const o of d.peers||[])netOn(o)}
 else if(d.t==='gone'){netDrop(d.id)}
 else if(d.t==='host'){let was=NET.isHost;NET.isHost=d.id===NET.me;if(NET.isHost&&!was){NET.nid=Math.max(NET.nid,...mobs.map(m=>m.nid||0));say('你接手主持遠征（原主機離開了）',2.4,'#bfe8ff')}}
 else if(d.t==='dmg'){if(!NET.isHost)return;let m=mobs.find(o=>o.nid===d.i);if(!m||m.hp<=0)return;let n=clamp(+d.n||0,0,1e9);if(!n)return;m.hp-=n;m.hit=clock;m.awake=1;if(m.hp<=0)died(m,{})}
 else if(d.t==='snap'){if(!NET.isHost)netApply(d)}
 else if(d.t==='ev'){let k=d.k
  if(k==='hurt'){NET.hurt(d.n*(NET.field?LINK.dr||1:1),d.x,d.z);if(d.i){let m=mobs.find(o=>o.nid===d.i);if(m)m.swingT=clock}}
  else if(k==='say')say(d.m,3,d.c||'#fff8dc')
  else if(k==='warp'&&NET.field&&FIELD&&Number.isFinite(hAt(d.x,d.z))){P.x=P.gx=camX=d.x;P.z=P.gz=camZ=d.z;P.y=camY=gy(d.x,d.z);P.vx=P.vz=0;P.dash=0;P.act=null;say('已抵達捷徑出口',2,'#ffe27a')}
  else if(k==='kill'&&NET.field){let by=d.by||[],me=NET.me,mx=d.xp?d.xp.includes(me):by.includes(me),ml=d.loot?d.loot.includes(me):by.includes(me)
   // 組隊：伺服器決定誰拿經驗（附近隊員共享）、誰拿掉落（每隊隨機一人）
   if(mx||ml)try{parent.fieldKill&&parent.fieldKill({t:d.mt,lv:d.lv,boss:d.boss,elite:d.elite,event:d.event,x:d.x,z:d.z,share:ml?0:1})}catch(e){}}
  else if(k==='shot')NET.shoot(d.x,d.z,d.h,d.v,d.d)
  else if(k==='kill'){run.kills++;if(hypot(d.x-P.x,d.z-P.z)<1600&&!P.dead)gainXp(d.xp);if(d.e){run.elites++;shards(6,d.x,d.z,1);run.q.push('relic')}
   if(d.g&&!run.seal.includes(d.g)){run.seal.push(d.g);say('隊友打倒'+d.nm+'！得到星印',3,'#ffe27a');sfx('win');run.q.push('relic')}}
  else if(k==='boss'){if(room.type!=='boss')toBoss(!!d.e)}
  else if(k==='win'){NET.over=1;run.time=d.time;bossDown(boss||{x:P.x,z:P.z})}
  else if(k==='lose'){NET.over=1;NET.fin(false)}
  else if(k==='evok'){run.events++;run.q.push('relic')}}}
// Visuals follow the buffered remote character. Healing and all combat events were already handled on arrival.
function netRemoteFx(d){let q=NET.peers[d.from],t=d.s&&d.s.d&&d.s.d.t;if(!q||!t||(!C2_SPEC[d.s?.i]&&['dash','spirit','angel'].includes(t))||hypot(d.x-P.x,d.z-P.z)>1800||NET_FX()==='off'||skillFXPrefs().other===0)return;if(NET_FX()==='simple'){let plan=artPlan[d.s.i];if(plan){let a={x:d.x,z:d.z,h:d.h||0};skillFXScope('other',()=>artMotion({...d.s,fake:true},plan[0],a,artOffset(a,96),36,.32,45,72,16))}return}window.__fxSeen=(window.__fxSeen||0)+1;let g={...q.g,x:d.x,z:d.z,y:d.y,h:d.h,ghost:1}
  if(((!C2_SPEC[d.s?.i]||d.s?.i===32)&&t==='orbit')||C2_SPEC[d.s?.i]?.[1]==='summon'||(!C2_SPEC[d.s?.i]&&t==='summon')){let L=t==='orbit'?gOrb:gPet;for(const o of L)if(o.own===d.from&&o.s&&o.s.i===d.s.i)o.end=0;let n0=L.length;asGhost(g,()=>castG({...d.s,fake:1}),NET_FX()==='fade');L=t==='orbit'?gOrb:gPet;for(const o of L.slice(n0))o.own=d.from;return}
  asGhost(g,()=>castG({...d.s,fake:1}),NET_FX()==='fade')}
function netDrawFx(now){let L=NET.remoteFx;if(!L?.length)return;let budget=8;NET.remoteFx=L.filter(o=>{if(now-o.at>500)return false;if(o.due>now||budget<=0)return true;budget--;try{netRemoteFx(o.d)}catch{}return false})}
// 隊員：套用主機狀態
function netApply(d){if(NET.field&&FIELD&&'fieldEvent'in d)FIELD.event=d.fieldEvent;let seen=new Set,byId=new Map(mobs.filter(o=>o.nid!=null).map(o=>[o.nid,o])),at=netNow()
 for(const [i,t,x,z,h,hp,max,f,nm,aff,gd,sc,mlv,sw] of d.m){seen.add(i);let m=byId.get(i)
  if(!m){if(NET.gone[i]||!MK[t])continue;NET.mk=1;try{m=spawn(t,x,z,{awake:1,boss:f&1?1:0,elite:f&2?1:0,thief:f&4?1:undefined,guard:gd||undefined,name:nm||undefined,aff:aff||undefined,s:sc/100})}finally{NET.mk=0}m.nid=i;m.born=-9;if(f&1){boss=m;$('bname').textContent=nm}}
  {const tr=m.netTrack??=BlueNet.track(),r=BlueNet.push(tr,{x,z,y:0,h:h/100,ts:d.ts||at},at,100);if(r.ok&&r.warp){m.x=x;m.z=z;m.h=h/100}}
  m.nx=x;m.nz=z;m.nh=h/100;if(mlv)m.lv=mlv;if(sw)m.swingT=clock;m.hp=min(m.hp,hp);if(hp>m.hp+1)m.hp=hp;m.max=max}
 for(const m of mobs)if(m.nid!=null&&m.hp>0&&!seen.has(m.nid)){if(!NET.field)burst(m);m.hp=0}
 for(const w of d.w||[]){let own=w.own?mobs.find(o=>o.nid===w.own):null;warn({...w,hit:clock+w.hit,own,net:1})}
 netEvent(d.e)
 // 保險：伺服器的確認訊息萬一沒收到，最多 0.6 秒也會恢復
 {let now=netNow();for(const k in NET.gone)if(now-NET.gone[k]>(NET.field?600:5000))delete NET.gone[k]}
 if(NET.field)return
 if(room.type==='field'){if(d.rt==='boss')toBoss(false);else if(d.tl!=null)run.end=clock+d.tl}
 let now=netNow();for(const k in NET.gone)if(now-NET.gone[k]>5000)delete NET.gone[k]}
// 隊員畫面上的怪：往主機的位置平滑移動
function netMob(m,dt){if(m.nx==null)return
 const target=m.netTrack&&BlueNet.sample(m.netTrack,netNow(),100),ox=m.x,oz=m.z,k=1-Math.exp(-dt*27)
 let gx=target?.x??m.nx,gz=target?.z??m.nz,gh=target?.h??m.nh
 if(hypot(gx-m.x,gz-m.z)>450){m.x=gx;m.z=gz}else{m.x+=(gx-m.x)*k;m.z+=(gz-m.z)*k}
 m.h+=angd(gh,m.h)*k
 let lunge=m.swingT&&clock-m.swingT<.3?sin((clock-m.swingT)/.3*PI)*8:0
 m.y+=(gy(m.x,m.z)+lunge-m.y)*min(1,dt*16);if(hypot(m.x-ox,m.z-oz)>dt*20)m.mv=clock
}
// 每幀：送自己的狀態；主機送世界狀態；檢查是不是全隊倒下
function netTick(){if(!NET||!run)return;let now=netNow()
 let A=P.act,ls=NET.lastSt,moving=hypot(P.vx||0,P.vz||0)>12||P.dash>0||!!A,changed=!ls||ls.da!==+(P.dash>0)||ls.hp!==round(P.hp)||ls.dead!==+!!P.dead||A!==NET.sentAct||hypot(P.x-ls.x,P.z-ls.z)>4
 if(A!==NET.actRef){NET.actRef=A;if(A)NET.actId=(NET.actId||0)+1}
 const interval=moving||changed?45:160
 if(now-Math.max(NET.stT,NET.attemptT||0)>=interval){
  NET.attemptT=now;const o={t:'st',ts:now,w:SHOOT||'',pc:(()=>{try{return parent.mpCode?parent.mpCode():''}catch{return ''}})(),pt:(()=>{try{return parent.mpHas?.()?1:0}catch{return 0}})(),x:round(P.x),z:round(P.z),y:round(P.y),h:+P.h.toFixed(3),vx:round(P.dash>0?P.dx:P.vx||0),vz:round(P.dash>0?P.dz:P.vz||0),hp:round(P.hp),mh:DEF.hp,dead:P.dead?1:0,da:P.dash>0?1:0,roll:+max(0,P.dash||0).toFixed(3),aid:NET.actId||0,lv:NET.town||NET.field?LINK.level:run.lv,gl:LINK.gl||LINK.level,nm:LINK.name,rd:(()=>{try{return typeof RIDE!=='undefined'&&RIDE.on&&!P.dash&&LINK.opt?.cos?.mount||''}catch{return ''}})(),a:A?[A.k,A.i|0,A.n|0,+(clock-A.t0).toFixed(3),+(A.len||.3).toFixed(3)]:0}
  if(now-(NET.oCheck||0)>200||!NET.oK){NET.oCheck=now;NET.nextLook=JSON.stringify(LINK.opt||null)}
  const look=NET.nextLook!==NET.oK||now-NET.oT>1800;if(look)o.o=LINK.opt
  if(netSend(o)){NET.stT=now;NET.lastSt=o;NET.sentAct=A;if(look){NET.oK=NET.nextLook;NET.oT=now}}
 }
 if(NET.isHost&&run.events>(NET.ev|0)){NET.ev=run.events;netSend({t:'ev',k:'evok'})}
 if(NET.isHost&&now-NET.snapT>=100){NET.snapT=now
  netSend({t:'snap',m:mobs.filter(m=>m.hp>0&&m.nid).map(m=>[m.nid,m.type,round(m.x),round(m.z),round(m.h*100),round(m.hp),round(m.max),(m.boss?1:0)|(m.elite?2:0)|(m.thief?4:0),m.elite||m.boss||m.thief?m.name||'':0,m.elite?m.aff||0:0,m.guard||0,round((m.s||1)*100)]),w:NET.wq.splice(0),tl:room.type==='field'?round(left()):null,rt:room.type,e:run.ev&&room.type==='field'?{k:run.ev.k,x:round(run.ev.x),z:round(run.ev.z),r:run.ev.r||0,n:+(run.ev.n||0).toFixed(1),need:run.ev.need||0,end:round(run.ev.end-clock),c:run.ev.c,label:run.ev.label}:0})
  if(!NET.over&&P.dead&&!netAlive().length&&Object.values(NET.peers).every(q=>!q.s||q.s.dead||now-q.rt>8000)){NET.over=1;netSend({t:'ev',k:'lose'});NET.fin(false)}}}
// 畫隊友
function netView(t,dt=1/60){if(!NET)return;let now=netNow(),peers=Object.values(NET.peers),build=null,best=Infinity;netDrawFx(now)
 // Sample all positions, but build/animate only nearby avatars. At most one model creation per frame.
 for(const q of peers){
  const r=BlueNet.sample(q.track,now);if(!r)continue
  const k=1-Math.exp(-Math.min(.1,Math.max(0,dt))*48)
  q.x+=(r.x-q.x)*k;q.z+=(r.z-q.z)*k;q.y+=(r.y-q.y)*k;q.h+=angd(r.h,q.h)*k;q.render=r
  const distance=hypot(q.x-P.x,q.z-P.z),on=now-q.rt<6000,near=on&&abs(q.x-camX)<2250&&abs(q.z-camZ)<1900
  q.visible=near
  if(near){q.lastNear=now;if(q.look&&(!q.model||q.pendingLook)&&now-(q.lookFailedAt||0)>1500&&distance<best){build=q;best=distance}}
  else if(q.model&&now-(q.lastNear||q.rt)>12000){netDisposePeer(q);q.pendingLook=!!q.look}
  if(q.model)q.model.root.visible=near;if(q.cos)q.cos.root.visible=near
 }
 if(build&&now-(NET.buildAt||0)>(peers.length>12?45:12)){NET.buildAt=now;build.pendingLook=false;peerLook(build,build.look);if(!build.model)build.lookFailedAt=now}
 for(const q of peers){if(!q.model||!q.visible||!q.render)continue
  let r=q.render,s=r.p,spd=r.speed,g=q.g,age=r.age/1000
  q.model.root.visible=true;g.vx=spd>20?min(spd,DEF.speed*1.8):0;g.vz=0;g.stride=(g.stride||0)+spd*Math.min(.1,dt)*.034;g.dead=!!s.dead
  let u=s.da?(Number.isFinite(s.roll)?clamp(1-(s.roll-age)/.27):0):1
  g.dash=u<1?.27*(1-u):0
  if(u<1&&!q.rollP){q.rollP=1;try{if(hypot(q.x-P.x,q.z-P.z)<1200)puff(q.x,20,q.z,'#fff6e8',8,160)}catch{}}
  if(u>=1)q.rollP=0
  let phase=s.a?Math.min(s.a[4],s.a[3]+age):0;g.act=s.a&&phase<s.a[4]?{k:s.a[0],i:s.a[1],n:s.a[2],t0:clock-phase,len:s.a[4],at:0}:null
  if(s.a&&s.a[0]==='Z'){let key=(s.sid||'')+':'+(s.aid!=null?s.aid:s.a[1]+':'+round(((s.ts||q.rt)-s.a[3]*1000)/80));if(key!==q.zk&&phase<.28){q.zk=key;if(NET_FX()!=='off'){if(s.w){if(NET_FX()!=='simple'){let sh0=SHOOT;SHOOT=s.w;try{asGhost({...g,x:q.x,z:q.z,y:q.y,h:q.h,ghost:1},()=>shootZ(s.a[1]),NET_FX()==='fade')}finally{SHOOT=sh0}}}else{let i=s.a[1],r=[118,118,140,175][i]||118;try{skillFXScope('other',()=>slash(q.x,q.z,dirA(sin(q.h),cos(q.h)),r+26,['#bfe8ff','#d8c8ff','#bfe8ff','#fff0a8'][i]||'#bfe8ff',.2))}catch(e){}}}}}
  let pose=null,dense=peers.length>12&&hypot(q.x-P.x,q.z-P.z)>380&&!g.act&&!g.dash,detail=!dense||now-(q.poseAt||0)>=33||!q.poseAt
  if(detail){q.poseAt=now;let sp=P,sh=hero;P=g;hero=q.model;try{pose=heroPose(t)}catch{pose=null}finally{P=sp;hero=sh}}
  let C=q.cos,rd=s.rd&&!s.dead&&!g.dash?s.rd:'';if(C){C.root.position.set(q.x,q.y,q.z);C.root.rotation.y=q.h;C.root.visible=true;if(detail)try{C.update(clock)}catch(e){}if(q.lastRide!==rd){q.lastRide=rd;C.root.traverse(o=>{if(o.userData&&o.userData.mount)o.visible=!!rd})}let tg=C.root.userData.tag;if(tg)tg.position.set(-66*sin(q.h),4,66*cos(q.h))}
  if(pose&&rd&&typeof Cos3D!=='undefined'&&Cos3D.ride){Cos3D.ride.dy=C&&C.mountDy?C.mountDy():0;try{pose=Cos3D.ride(pose,rd,min(1,spd/400),clock,s.a?1:null)}catch(e){}}
  if(pose)poseCat(q.model,pose,1,q.x,q.y,1.28,q.z);else q.model.root.position.set(q.x,q.y,q.z);q.model.yaw.rotation.y=q.h;if(q.model.spin)q.model.spin.rotation.x=g.dash>0?TAU*(1-g.dash/.27):0}}
function netLabels(U){if(!NET)return;let now=netNow()
 for(const q of Object.values(NET.peers)){if(!q.model||!q.visible||now-q.rt>6000)continue;let s=q.s,[x,y]=proj(q.x,q.y+200,q.z),[fx,fy]=proj(q.x,q.y,q.z+66),tag=q.cos&&q.cos.root.userData.tag;label((tag?'':(s.nm||'隊友')+'　')+'Lv.'+(s.lv||1),fx,fy+(tag?22*U:0),15*U+1,s.dead?'#c8c8c8':'#bfe8ff','#1a3a5a',5);if(q.say&&now-q.say.t<5500)label('💬 '+q.say.x,x,y-12*U,15*U+1,'#3a2a20','#fffaf0',6)
  if(!s.dead){let w=60*U,h=6*U+1;g2.fillStyle='#3a2430';g2.fillRect(x-w/2-2,y+12*U-2,w+4,h+4);g2.fillStyle='#5ad06a';g2.fillRect(x-w/2,y+12*U,w*clamp(s.hp/(s.mh||1)),h)}}
 {let hasTag=window.__cosC&&__cosC.root.userData.tag,[x,y]=proj(P.x,P.y+200,P.z),[fx,fy]=proj(P.x,P.y,P.z+66);if(!hasTag&&LINK&&LINK.name&&!P.dead)label(LINK.name,fx,fy,21*U+1,'#fff6d8','#5a3a20',7)
  if(window.__mySay&&now-__mySay.t<5500)label('💬 '+__mySay.x,x,y-12*U,15*U+1,'#3a2a20','#fffaf0',6)}}
// 島的畫面按 Enter：叫主畫面打開聊天
addEventListener('keydown',e=>{if(e.code!=='Enter'||e.repeat)return;let t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName||''))return;try{if(parent!==window&&parent.chatFocus){e.preventDefault();parent.chatFocus()}}catch{}},true)
// 隊員：照主機的事件畫光圈、顯示寶箱兔／精英怪的提示
function netEvent(e){let c=run.ev
 if(!e||room.type!=='field'){if(c&&c.net)endEvent();return}
 if(!c||!c.net||c.k!==e.k||abs(c.x0-e.x)>5&&e.k==='ring'){if(c)endEvent();c=run.ev={k:e.k,x:e.x,z:e.z,x0:e.x,r:e.r,n:0,need:e.need,end:clock+e.end,label:e.label,c:e.c,net:1,m:null};if(e.k==='ring')c.m=[flat(new T.RingGeometry(e.r-12,e.r,64),'#ffd21a',.95,e.x,e.z),flat(new T.CircleGeometry(e.r,48),'#ffd84a',.25,e.x,e.z),flat(new T.CircleGeometry(e.r,48),'#fff0a0',.45,e.x,e.z)];say(e.label+'出現了！',2.4,'#ffe27a')}
 c.x=e.x;c.z=e.z;c.n=e.n;c.end=clock+e.end;if(c.m&&c.m[2])c.m[2].scale.setScalar(max(.001,e.n/(e.need||1)))}
function netDisposePeer(q){if(q.model){scene.remove(q.model.root);try{Cat.dispose(q.model.root)}catch{}q.model=null}if(q.cos){try{Cos3D.dispose(q.cos)}catch{}q.cos=null}q.lastRide=null}
function netDrop(id){let q=NET&&NET.peers[id];if(!q)return;netDisposePeer(q);delete NET.peers[id]}

// 點其他玩家：打開他的角色資訊（裝備＋組隊邀請）
{let dn=null;addEventListener('pointerdown',e=>{dn=e.target&&e.target.tagName==='CANVAS'?{x:e.clientX,y:e.clientY,t:performance.now()}:null},true)
 addEventListener('pointerup',e=>{if(!dn||!NET||!(NET.town||NET.field))return;let d0=dn;dn=null;if(hypot(e.clientX-d0.x,e.clientY-d0.y)>12||performance.now()-d0.t>500)return
  let best=null,bd=1e9,now=netNow();for(const q of Object.values(NET.peers)){if(!q.model||!q.visible||now-q.rt>6000)continue;let [x,y]=proj(q.x,q.y+70,q.z),dd=hypot(x-e.clientX,y-e.clientY);if(dd<bd){bd=dd;best=q}}
  let R=Math.max(46,Math.min(W,H)*.07);if(best&&bd<R){try{parent.peerOpen&&parent.peerOpen({id:best.id,nm:best.s&&best.s.nm||'',lv:best.s&&best.s.lv||1,o:best.o||null,field:!!NET.field})}catch(err){}}},true)}

// 他人外觀：換裝、買了商城外觀（坐騎、寵物、特效、名牌）都會在 3 秒內更新給大家看
function peerLook(q,d){netDisposePeer(q);try{q.model=Cat.build(d.o);q.model.ph=0;solid(q.model.root);scene.add(q.model.root)}catch(e){q.model=null}
 try{if(q.cos){Cos3D.dispose(q.cos);q.cos=null}let c=d.o&&d.o.cos;if(c&&typeof Cos3D!=='undefined'&&(c.mount||c.pet||c.aura||c.tag)){q.cos=Cos3D.build(T,{...c,name:c.tag?(d.nm||''):'',hat:!!d.o.cosHat});scene.add(q.cos.root)}}catch(e){q.cos=null}}

// 狀態卡的限時效果直接讀取主頁角色的秒數；不在 iframe 重複扣時間。
function buffTime(s){let h=Math.floor(s/3600),m=Math.floor(s%3600/60),sec=String(s%60).padStart(2,'0');return (h?h+':':'')+String(m).padStart(2,'0')+':'+sec}
function buffStatusHud(){let el=document.getElementById('buffstatus');if(!el)return
 let L=[];try{L=parent.cashStatusBuffs?.()||[]}catch{}
 let html=L.map(({k,label,left})=>'<div class="buffrow" data-buff="'+k+'"><span>'+label+'</span><time>'+buffTime(left)+'</time></div>').join('')
 if(el.innerHTML!==html)el.innerHTML=html;el.hidden=!html
}
function statusMapLayout(){let me=document.getElementById('me'),field=document.getElementById('fhud');if(me&&field)field.style.setProperty('top',Math.ceil(me.getBoundingClientRect().bottom+3)+'px','important')}
setInterval(buffStatusHud,250)
{let me=document.getElementById('me');if(me&&typeof ResizeObserver!=='undefined')new ResizeObserver(statusMapLayout).observe(me);window.addEventListener('resize',statusMapLayout)}
// ---------- 隊伍小視窗：隊友名字與血量（放在自己的狀態卡下面） ----------
{let box=null,last=''
 const myPc=()=>{try{return parent.mpCode?parent.mpCode()||'':''}catch(e){return ''}}
 setInterval(()=>{try{
  if(!box){let me=document.getElementById('me');if(!me)return;box=document.createElement('div');box.id='pty';box.hidden=true;me.after(box)}
  let pc=myPc(),now=netNow(),inParty=pc||(NET&&!(NET.town||NET.field))
  let L=!NET||!inParty?[]:Object.values(NET.peers).filter(q=>q.s&&now-q.rt<6000&&(pc?q.s.pc===pc:true))
  statusMapLayout();let me=document.getElementById('me');if(me){let r=me.getBoundingClientRect(),bt=r.bottom;for(const e of document.querySelectorAll('#hudui>*,body>.panel,body>div[id]')){if(e===box||e===me||e.hidden||e.id==='pty')continue;let q=e.getBoundingClientRect();if(q.width>0&&q.height>0&&q.height<120&&q.left<r.right&&q.right>r.left&&q.top>=r.top-2&&q.top<bt+40)bt=Math.max(bt,q.bottom)}box.style.top=round(bt+6)+'px';box.style.left=round(r.left)+'px';box.style.width=round(Math.min(r.width,240))+'px'}
  let h=L.slice(0,6).map(q=>{let s=q.s,mh=s.mh||1,hp=Math.max(0,s.hp||0),p=s.dead?0:Math.min(100,hp/mh*100);return '<div class="pm'+(s.dead?' dd':'')+'"><b>'+String(s.nm||'隊友').replace(/[<&>]/g,'')+'</b><small>Lv.'+(s.lv||'?')+'</small><i class=pb><u style="width:'+p.toFixed(0)+'%;background:'+(p<30?'#ff5a5a':p<60?'#ffb84a':'#5ad07a')+'"></u></i><em>'+(s.dead?'倒下':round(hp)+'/'+mh)+'</em></div>'}).join('')
  if(h!==last){last=h;box.innerHTML=h?'<div class=pt>隊伍 '+(L.length+1)+' 人</div>'+h:'';box.hidden=!h}
 }catch(e){}},400)}

// 隊友的技能在自己畫面重播時：延遲觸發的效果（第二圈爆炸、落下的特效）和每幀更新的特效，都用隊友施放的位置，不會跑到自己身上
const FADE=.35
function fadeMesh(m){if(!m||m.userData.__fd)return;m.userData.__fd=1;m.traverse&&m.traverse(o=>{if(o.material){o.material=Array.isArray(o.material)?o.material.map(x=>x.clone()):o.material.clone();for(const M of [].concat(o.material)){M.transparent=true;M.opacity=(M.opacity??1)*FADE;M.depthWrite=false}}})}
function asGhost(g,f,fade){const st=setT
 const gst=(t,cb)=>st(t,()=>run(cb))
 const run=(fn,self,args)=>{let sp=P,ss=setT,A=fx,mine=!Object.prototype.hasOwnProperty.call(A,'push');P=g;setT=gst
  if(mine)A.push=function(...items){for(const o of items){if(o&&typeof o.upd==='function'&&!o.__gw){let u=o.upd;o.upd=function(...a){let r=run(u,this,a);if(fade&&o.m&&o.m.material)for(const M of [].concat(o.m.material)){M.transparent=true;M.opacity*=FADE}return r};o.__gw=1}else if(fade&&o&&o.o!=null){o.o*=FADE;if(o.m&&o.m.material)for(const M of [].concat(o.m.material))M.transparent=true}}return Array.prototype.push.apply(this,items)}
  const others=fade?[gObj,gZone,gOrb,gPet].filter(B=>B&&!Object.prototype.hasOwnProperty.call(B,'push')):[]
  for(const B of others)B.push=function(...items){for(const o of items){try{for(const m of (o.ms||[]))fadeMesh(m);if(o.g&&o.g.isObject3D)fadeMesh(o.g)}catch(e){}}return Array.prototype.push.apply(this,items)}
  try{return fn.apply(self,args||[])}catch(e){}finally{P=sp;setT=ss;if(mine)delete A.push;for(const B of others)delete B.push}}
 run(f)}
window.__fxPos=()=>fx.map(f=>f.m&&f.m.position&&f.m.visible!==false?[Math.round(f.m.position.x),Math.round(f.m.position.z)]:null).filter(Boolean)

// 隊友現在的位置（給隊友的環繞球、召喚物每幀跟著用）
function ownP(q){return {...q.g,x:q.x,z:q.z,y:q.y||0,h:q.h||0,ghost:1,dead:0,cd:{}}}
window.__own=()=>({orb:gOrb.filter(o=>o.own).map(o=>[Math.round(o.ms[0].position.x),Math.round(o.ms[0].position.z)]),pet:gPet.filter(p=>p.own).map(p=>[Math.round(p.x),Math.round(p.z)]),mine:gOrb.filter(o=>!o.own).length+gPet.filter(p=>!p.own).length})
window.__fxOp=()=>fx.map(f=>{let M=f.m&&f.m.material;M=Array.isArray(M)?M[0]:M;return M?+M.opacity.toFixed(2):null}).filter(v=>v!=null)

// 畫質設定：高（最清楚）、中（平衡）、低（省電：解析度低、關陰影、每秒 30 張）
function GFXQ(){let n=Date.now();if(!GFXQ.c||n-GFXQ.t>1000){GFXQ.t=n;let k='high';try{k=localStorage.getItem('blue-gfx')||'high'}catch(e){}
 if(k!==GFXQ.k){GFXQ.k=k;GFXQ.c={high:{dpr:[1.5,2],shadow:1,fps:60},mid:{dpr:[1.1,1.25],shadow:1,fps:60},low:{dpr:[.8,1],shadow:0,fps:30}}[k]||{dpr:[1.5,2],shadow:1,fps:60};if(GFXQ.t0){try{if(!GFXQ.c.shadow)sun.castShadow=false;else sun.castShadow=true;size()}catch(e){}}GFXQ.t0=1}}return GFXQ.c}
setInterval(()=>{try{GFXQ()}catch(e){}},1000)
setTimeout(()=>{try{if(!GFXQ().shadow)sun.castShadow=false}catch(e){}},500)
window.GFXQ=GFXQ
window.__fxPO=()=>fx.map(f=>{let M=f.m&&f.m.material;M=Array.isArray(M)?M[0]:M;let p=f.m&&f.m.position;return M&&p?[Math.round(p.x),Math.round(p.z),+M.opacity.toFixed(2)]:null}).filter(Boolean)
window.__fxDbg=(x,z)=>fx.filter(f=>f.m&&f.m.position&&Math.abs(f.m.position.x-x)<300&&Math.abs(f.m.position.z-z)<300).slice(0,5).map(f=>({age:+(clock-f.t).toFixed(2),life:f.life,o:f.o,raw:!!f.raw,upd:!!f.upd,gw:!!f.__gw}))

// 等級差：怪比自己高超過 5 級，每多 1 級，自己的傷害 -3%（最低 25%），怪打自己 +6%（最高 3.5 倍）；伺服器用同一套規則
function gapP(me,mob){let g=(mob|0)-(me|0)-5;return g>0?Math.max(.25,1-.03*g):1}
function gapD(me,mob){let g=(mob|0)-(me|0)-5;return g>0?Math.min(3.5,1+.06*g):1}

// ---------- 主城模式（霓虹貓街）：NPC、互動、夜景、選單 ----------
const TOWN=CF.mode==='town'?(()=>{const ROLE={field:'野外傳送門',job:'轉職',shop:'商店',dg:'星落聖殿',rd:'房間副本',ex:'貓咪大遠征',talk:'聊天',rift:'時光貓洞',party:'組隊'}
 let L=LINK&&LINK.npcs||[{id:'a',name:'遠征隊長',role:'ex',look:{kind:'tabby',cloth:'#2a5a8a',scarf:'#ffb03a'}},{id:'b',name:'黑貓商人 萊',role:'shop',look:{kind:'black',cloth:'#5a2a6a'}},{id:'c',name:'橘貓師父 葛倫',role:'job',look:{kind:'orange',cloth:'#b8483a'}},{id:'d',name:'副本管理員',role:'rd',look:{kind:'gray'}},{id:'e',name:'村長 老鬍',role:'talk',look:{kind:'cream'}}]
 const TW=WORLD.town,JORD=['warrior','mage','archer','thief','pirate','priest','ninja','summoner','necro'],SH=TW.shops.slice(),TK=TW.talk.slice(),npcs=[]
 for(const n of L){let s=TW.special[n.role]||(n.role==='job'?TW.jobs[JORD.indexOf(n.job)]:null)||(n.role==='shop'?SH.shift():null)||TK.shift();if(!s)continue;let m=null;try{let lk={npc:1,kind:'cream',weapon:'none',...(n.look||{})};try{m=Cat.build(lk)}catch(e){m=Cat.build({...lk,kind:'cream'})};m.ph=rnd()*9;solid(m.root);scene.add(m.root)}catch(e){m=null}
  npcs.push({n,x:s.x,z:s.z,ry:s.ry,c:s.c,m,sx:s.sx,sz:s.sz,face:s.ry});blocks.push({x:s.x,z:s.z,r:30})}
 return {ROLE,npcs,gates:TW.gates}})():null
if(TOWN){window.TOWN_=TOWN;document.body.classList.add('hubtown')
 {const _nr=near;near=function(){if(!run||P.dead)return null;for(const G of TOWN.gates)if(hypot(G.x-P.x,G.z-P.z)<190)return {k:'gate',G,t:G.n+'（前往野外島）'};let b=null,bd=150;for(const q of TOWN.npcs){let d=hypot(q.x-P.x,q.z-P.z);if(d<bd){bd=d;b=q}}return b?{k:'npc',q:b,t:b.n.name+'（'+(TOWN.ROLE[b.n.role]||'聊天')+'）'}:null}}
 {const _u=use;use=function(){let n=near();if(n&&n.k==='gate'){sfx('pop');try{parent.hubOpen&&parent.hubOpen('field')}catch(e){}return}if(n&&n.k==='npc'){sfx('pop');try{parent.hubAct&&parent.hubAct(n.q.n.id)}catch(e){}return}return _u()}}
 // 選單按鈕（叫主城的面板）
 {let bar=document.createElement('div');bar.id='tmenu';bar.innerHTML=[['bag','背包'],['skills','技能'],['tree','天賦'],['job','職業'],['shop2','商城'],['party','組隊'],['friend','好友'],['worldmap','地圖'],['ride','坐騎'],['ch','分流'],['set','設定'],...((()=>{try{return parent.eval('BS.gm')}catch{}})()?[['gm','GM']]:[])].map((window.TMB=window.TMB||(([k,n])=>{const G={bag:'角色',shop2:'商城・社交',worldmap:'世界',set:'系統'},K={bag:'I',skills:'K',tree:'P',job:'J',shop2:'B',worldmap:'M',set:'Esc'};return (G[k]?'<i class="tg">'+G[k]+'</i>':'')+'<button data-h="'+k+'"><span class="tl">'+n+'</span>'+(K[k]?'<kbd>'+K[k]+'</kbd>':'')+'</button>'}))).join('');document.body.append(bar)
  addEventListener('keydown',e=>{let k={KeyI:'bag',KeyK:'skills',KeyP:'tree',KeyJ:'job',KeyB:'shop2',Escape:'set'}[e.code];if(k&&!e.repeat){e.preventDefault();try{parent.hubOpen&&parent.hubOpen(k)}catch(err){}}},true)
  bar.onclick=e=>{let b=e.target.closest('button');if(!b)return;sfx('pop');try{parent.hubOpen&&parent.hubOpen(b.dataset.h)}catch(err){}}
  let st=document.createElement('style');st.textContent='body.town #room,body.town #xpb,body.town #lv,body.town #sh,body.town #bV,body.town #bQ,body.town #bE,body.town #bH,body.town #rel,body.town #pause{display:none!important}#tmenu{display:none;position:fixed;right:calc(12px + var(--sr,0px));top:calc(64px + var(--st,0px));z-index:30;flex-direction:column;gap:6px}body.town #tmenu{display:flex}#tmenu button{font:900 15px "Zen Maru Gothic","PingFang TC","Microsoft JhengHei",sans-serif;color:#fff;background:#2a2040e0;border:2px solid #b07aff;border-radius:12px;padding:7px 14px;box-shadow:0 0 12px #b07aff88;cursor:pointer}#tmenu button:hover{background:#4a3070}';document.head.append(st);document.body.classList.add('town')}
}
function townView(t){if(!TOWN)return
 for(const q of TOWN.npcs){if(!q.m)continue;let d=hypot(P.x-q.x,P.z-q.z),want=d<320?atan2(P.x-q.x,P.z-q.z):q.face;q.ry+=angd(want,q.ry)*.12
  poseCat(q.m,pz({y:sin(t*2+q.m.ph)*1.5,tail:sin(t*1.7+q.m.ph)*.35,aR:d<220?-.4+sin(t*6)*.25:0}),1,q.x,0,1.25,q.z);q.m.yaw.rotation.y=q.ry}
 // 時間變化：清晨 → 烈日 → 黃昏 → 夜晚，照真實時間輪替（大家看到的一樣），每段 5 分鐘，交界 40 秒慢慢過渡
 townTOD()}
const TOD=[
 {k:'dawn',day:.65,tint:'#ffd6c8',n:'清晨',bg:'#f6c8c0',hc:'#ffe0d0',hg:'#8a7898',hi:2.7,sc:'#ffc0a0',si:2.8,sea:'#6a8ac8',neon:.45},
 {k:'noon',day:1,tint:'#ffe8b0',n:'烈日',bg:'#8ed4ff',hc:'#fff4dc',hg:'#d8c090',hi:3.6,sc:'#fff2d8',si:3.9,sea:'#3aa8e0',neon:.2},
 {k:'dusk',day:.45,tint:'#ffb080',n:'黃昏',bg:'#f08a6a',hc:'#ffb898',hg:'#5a3a5a',hi:2.3,sc:'#ff9a5a',si:2.6,sea:'#4a3a7a',neon:.75},
 {k:'night',day:0,tint:'#ffffff',n:'夜晚',bg:'#120c22',hc:'#8a7ac8',hg:'#2a2040',hi:1.3,sc:'#d8c4ff',si:1.7,sea:'#1a1a46',neon:1}]
const TOD_LEN=300,TOD_FADE=40,_c1=new T.Color(),_c2=new T.Color()
let todNeon=null,todMat=null,todLast=''
function todNow(){if(window.townTOD!=null){let i=TOD.findIndex(o=>o.k===window.townTOD);return {a:TOD[i<0?3:i],b:TOD[i<0?3:i],u:0}}
 let t=Date.now()/1000,c=t%(TOD_LEN*4),i=Math.floor(c/TOD_LEN),r=c-i*TOD_LEN,u=r>TOD_LEN-TOD_FADE?(r-(TOD_LEN-TOD_FADE))/TOD_FADE:0;return {a:TOD[i],b:TOD[(i+1)%4],u:u*u*(3-2*u)}}
const todMix=(x,y,u)=>_c1.set(x).lerp(_c2.set(y),u)
function townTOD(){let {a,b,u}=todNow(),L=(x,y)=>x+(y-x)*u
 if(!todNeon){todNeon=[];todMat=[];let skip=new Set;const sk=r=>r&&r.traverse(o=>skip.add(o));sk(hero&&hero.root);for(const q of TOWN.npcs)sk(q.m&&q.m.root);sk(WORLD.sea)
  scene.traverse(m=>{let q=m.material;if(!m.isMesh||!q||skip.has(m)||q.userData.todSeen||Array.isArray(q))return;q.userData.todSeen=1;if(q.emissive&&q.emissiveIntensity>.5)todNeon.push([q,q.emissiveIntensity]);else if(q.vertexColors&&q.emissive){todMat.push([q,null,q.emissive.clone(),q.color.clone()])}
  else if(q.color&&!q.transparent){let c=q.color.clone(),h={};c.getHSL(h);let d=new T.Color().setHSL(h.h,Math.max(0,h.s*.75),Math.min(.86,h.l*.55+.42));todMat.push([q,c,d])}})}
 let dy=L(a.day,b.day),tt=todMix(a.tint,b.tint,u).clone();for(const [q,c,d,vc] of todMat){if(!c){q.emissive.copy(d).lerp(_c2.copy(tt).multiplyScalar(.3),dy);q.color.copy(vc).multiply(_c2.setRGB(1+.5*dy,1+.38*dy,1-.12*dy));continue}q.color.copy(c).lerp(_c2.copy(d).multiply(tt),dy)}
 hemi.color.copy(todMix(a.hc,b.hc,u));hemi.groundColor.copy(todMix(a.hg,b.hg,u));hemi.intensity=L(a.hi,b.hi)
 sun.color.copy(todMix(a.sc,b.sc,u));sun.intensity=L(a.si,b.si);WORLD.sea.material.color.copy(todMix(a.sea,b.sea,u))
 if(!scene.background||!scene.background.isColor)scene.background=new T.Color();scene.background.copy(todMix(a.bg,b.bg,u))
 let nk=L(a.neon,b.neon);for(const [q,k] of todNeon)q.emissiveIntensity=k*nk
 let cur=u>.5?b:a;if(cur.k!==todLast){if(todLast)try{say({dawn:'天亮了，清晨的霓虹貓街',noon:'太陽好大，正中午',dusk:'黃昏了，路燈一盞一盞亮起來',night:'夜深了，霓虹燈全開'}[cur.k],2.6,'#fff8dc')}catch(e){}todLast=cur.k}}
window.townTODNow=()=>todLast
function townLabels(U){if(!TOWN)return
 for(const G of TOWN.gates){if(hypot(G.x-P.x,G.z-P.z)>1400)continue;let [x,y]=proj(G.x,330,G.z);label(G.n+'　野外島',x,y,20*U+1,G.c,'#1a0a2a',6)}
 for(const q of TOWN.npcs){let d=hypot(P.x-q.x,P.z-q.z);if(d>1300)continue;let [x,y]=proj(q.x,175,q.z);label(q.n.name,x,y,(d<260?17:14)*U+1,'#fff','#2a1040',5);let [a,b]=proj(q.sx??q.x,q.n.role==='ex'?360:230,q.sz??q.z);label(q.n.tag||TOWN.ROLE[q.n.role]||'',a,b,(q.n.role==='ex'?24:19)*U+1,q.c,'#1a0a2a',6)}
 if(TOWN.peers)for(const q of TOWN.peers){}}
if(TOWN){window.TOWN_=TOWN
 zoneAt=()=>'c';events=function(){};nests=function(){};guards=function(){}
 window.townHome=()=>{P.x=WORLD.town.start[0];P.z=WORLD.town.start[1];P.vx=P.vz=0;P.gx=null;P.h=PI;camX=P.x;camZ=P.z;say('回到出生點了',2,'#ffd8ff')}
 {const _r=newRun;newRun=function(){_r();P.x=WORLD.town.start[0];P.z=WORLD.town.start[1];P.h=PI;camX=P.x;camZ=P.z;say('歡迎來到霓虹貓街！走近 NPC 按 F 說話',3,'#ffd8ff')}}
 document.head.insertAdjacentHTML('beforeend','<style>body.town #quit,body.town #mini{display:none!important}</style>')
 // 主城不用按「開始」
 {let t=setInterval(()=>{let g=$('go');if(g&&g.textContent==='開始'&&!g.disabled){clearInterval(t);if(!/manual/.test(location.search))g.click()}},200)}
}
window.townSay=(t,d,c)=>{window.__say=t;say(t,d,c)}
window.__todDbg=()=>{let v=0,mp=0,n=0;scene.traverse(m=>{if(m.isMesh&&m.material&&!Array.isArray(m.material)){n++;if(m.material.vertexColors)v++;if(m.material.map)mp++}});return [todNeon&&todNeon.length,todMat&&todMat.length,n,v,mp]}
// ---------- 稻草人訓練場：可以打的稻草人，頭上顯示 DPS ----------
if(TOWN&&WORLD.town.train){const TR=WORLD.town.train,DUM=[]
 const scare=()=>{let g=new T.Group,mt=c=>new T.MeshStandardMaterial({color:c,roughness:.9})
  let post=new T.Mesh(new T.CylinderGeometry(6,8,150,8),mt('#6a4a2a'));post.position.y=75;g.add(post)
  let bar=new T.Mesh(new T.CylinderGeometry(5,5,120,8),mt('#7a5a32'));bar.rotation.z=PI/2;bar.position.y=105;g.add(bar)
  let body=new T.Mesh(new T.SphereGeometry(32,12,10),mt('#d8b878'));body.scale.set(1,1.25,.8);body.position.y=88;g.add(body)
  let head=new T.Mesh(new T.SphereGeometry(24,12,10),mt('#e8d0a0'));head.position.y=140;g.add(head)
  let hat=new T.Mesh(new T.ConeGeometry(30,34,10),mt('#8a5a2a'));hat.position.y=170;g.add(hat);let brim=new T.Mesh(new T.CylinderGeometry(40,40,4,14),mt('#8a5a2a'));brim.position.y=156;g.add(brim)
  for(const s of [-1,1]){let e=new T.Mesh(new T.SphereGeometry(4,8,6),mt('#2a1a10'));e.position.set(s*9,144,21);g.add(e);let st=new T.Mesh(new T.ConeGeometry(7,26,6),mt('#e8c870'));st.position.set(s*62,98,0);st.rotation.z=s*PI/2;g.add(st)}
  return g}
 setTimeout(()=>{try{for(const [dx,dz] of [[-170,-60],[0,90],[170,-60]]){let x=TR.x+dx,z=TR.z+dz,m=spawn('shroom',x,z,{awake:0,name:'稻草人'});m.dummy=1;m.hp=m.max=1e9;m.speed=0;m.dmg=0;m.r=40;m.log=[];if(m.b)m.b.visible=false;m.g.add(scare());DUM.push(m)}}catch(e){console.warn(e)}},600)
 {const _ai=mobAI;mobAI=function(m,dt){if(m.dummy){m.x=m.hx;m.z=m.hz;m.kx=m.kz=0;return}return _ai(m,dt)}}
 {const _hm=hurtMob;hurtMob=function(m,n,o){if(!m||!m.dummy)return _hm(m,n,o);let h0=m.hp,r=_hm(m,n,o),d=max(0,h0-m.hp);m.hp=m.max;if(d>0)m.log.push([clock,d]);m.log=m.log.filter(q=>clock-q[0]<10);return r}}
 // 進到訓練場：顯示技能鈕，可以練習技能
 setInterval(()=>{let on=hypot(P.x-TR.x,P.z-TR.z)<470;document.body.classList.toggle('train',on)},300)
 {let st=document.createElement('style');st.textContent='body.town.train #bV:not([hidden]),body.town.train #bQ:not([hidden]),body.town.train #bE:not([hidden]){display:grid!important;place-items:center!important}body.town.train #acts :is(#bV,#bQ,#bE)>svg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:block;width:62%;height:62%}body.town.train #acts :is(#bV,#bQ,#bE)>em{inset:0;display:grid;place-items:center;pointer-events:none}';document.head.append(st)}
 {const _tl=townLabels;townLabels=function(U){_tl(U);for(const m of DUM){if(hypot(P.x-m.x,P.z-m.z)>1200)continue;let L=m.log.filter(q=>clock-q[0]<5),sum=L.reduce((a,q)=>a+q[1],0),span=L.length?max(1,min(5,clock-L[0][0])):5,dps=round(sum/span);let [x,y]=proj(m.x,250,m.z);label(L.length?'DPS '+dps.toLocaleString():'稻草人',x,y,(L.length?18:15)*U+1,L.length?'#ffe27a':'#fff','#3a2a10',5)}
  let [x,y]=proj(TR.x,260,TR.z-300);if(hypot(P.x-TR.x,P.z-TR.z)<1500)label('稻草人訓練場　測試 DPS',x,y,18*U+1,'#ffb04a','#2a1a08',6)
  let J=WORLD.town.jp;if(J&&hypot(P.x-J.x,P.z-J.z)<1600){let [a,b]=proj(J.x,300,J.z);label('轉職教官區',a,b,20*U+1,'#ffd84a','#2a1040',6)}}}}
if(TOWN)window.TW_=WORLD.town

// ---------- 玩家商店：房子可以租來擺攤（資料在 parent 的 shop.js，伺服器算錢） ----------
if(TOWN&&WORLD.town.houses){const HS=WORLD.town.houses,TIER=[1, 1, 1, 1, 2, 2, 3, 3, 2, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 1, 1, 1, 1, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 1, 2, 3, 2, 3, 3, 3, 2, 2, 2, 3, 3, 3, 2, 2, 3, 3, 2, 3, 0, 1, 2, 2, 2, 2, 1, 1, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 2, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 2, 2, 3, 3, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0],TC=['#aaa','#c8f0ff','#9affc8','#ffd84a']
 window.SHOPS_=window.SHOPS_||{}
 const inHouse=(h,px,pz,pad)=>{let dx=px-h.x,dz=pz-h.z,c=Math.cos(-h.ry),s=Math.sin(-h.ry),lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<h.w/2+pad&&Math.abs(lz)<h.d/2+pad}
 const houseNear=()=>{let b=null,bd=1e9;for(const h of HS){if(!TIER[h.id]||h.hid)continue;if(!inHouse(h,P.x,P.z,75))continue;let d=hypot(h.x-P.x,h.z-P.z);if(d<bd){bd=d;b=h}}return b}
 const hText=h=>{let s=SHOPS_[h.id];return s?'「'+s.n+'」逛店':'空屋・出租中（看看）'}
 {const _n=near;near=function(){let n=_n();if(n||!run||P.dead)return n;let h=houseNear();return h?{k:'house',h,t:hText(h)}:null}}
 {const _u=use;use=function(){let n=near();if(n&&n.k==='house'){sfx('pop');try{parent.houseOpen&&parent.houseOpen(n.h.id)}catch(e){}return}return _u()}}
 // 招牌：有店的房子顯示店名；附近的空屋顯示「出租中」
 {const _tl=townLabels;townLabels=function(U){_tl(U);let E=[]
  for(const h of HS){let t=TIER[h.id];if(!t)continue;let d=hypot(P.x-h.x,P.z-h.z),s=SHOPS_[h.id]
   if(s){if(d>1400)continue;let [x,y]=proj(h.x,h.H+70,h.z);label('🏪 '+s.n+(s.c?'　'+s.c+' 件':''),x,y,(t===3?17:15)*U+1,t===3?'#ffe27a':'#fff','#3a2430',6)}
   else if(d<650)E.push([d,h,t])}
  E.sort((a,b)=>a[0]-b[0]);for(const [d,h,t] of E.slice(0,6)){let [x,y]=proj(h.x,h.H+50,h.z);label('出租中'+(t===3?'・熱門':t===2?'・近傳送點':''),x,y,13*U+1,TC[t],'#2a1a30',4)}}}
 // 點房子：打開店（離太遠就提示走近）
 {let dn=null;addEventListener('pointerdown',e=>{dn=e.target&&e.target.tagName==='CANVAS'?{x:e.clientX,y:e.clientY,t:performance.now()}:null},true)
  addEventListener('pointerup',e=>{if(!dn)return;let d0=dn;dn=null;if(hypot(e.clientX-d0.x,e.clientY-d0.y)>12||performance.now()-d0.t>500)return
   if(NET&&NET.peers){let now=netNow(),R=Math.max(46,Math.min(W,H)*.07);for(const q of Object.values(NET.peers)){if(!q.model||!q.visible||now-q.rt>6000)continue;let [x,y]=proj(q.x,q.y+70,q.z);if(hypot(x-e.clientX,y-e.clientY)<R)return}}
   let hit=null,hd=1e9;for(const h of HS){if(!TIER[h.id])continue;let d=hypot(P.x-h.x,P.z-h.z);if(d>1500)continue
    let xs=[],ys=[];for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])for(const y of [0,h.H]){let c=Math.cos(h.ry),s=Math.sin(h.ry),lx=a*h.w/2,lz=b*h.d/2,[px,py]=proj(h.x+lx*c+lz*s,y,h.z-lx*s+lz*c);xs.push(px);ys.push(py)}
    if(e.clientX>Math.min(...xs)&&e.clientX<Math.max(...xs)&&e.clientY>Math.min(...ys)&&e.clientY<Math.max(...ys)&&d<hd){hd=d;hit=h}}
   if(!hit)return
   if(hd>700){say('走近一點才能逛這間店',1.6,'#fff');return}
   sfx('pop');try{parent.houseOpen&&parent.houseOpen(hit.id)}catch(err){}},true)}
 window.__houses={near:()=>{let h=houseNear();return h&&h.id},list:()=>HS.map(h=>[h.id,Math.round(h.x),Math.round(h.z),TIER[h.id]])}
}

// ---------- 野外島模式：怪物來自伺服器，打怪拿 2D 的經驗和掉寶 ----------
const FIELD=CF.mode==='field'?{F:CF.FLD,deadT:0}:null
if(FIELD){window.FIELD_=FIELD
 zoneAt=()=>'c';events=function(){};nests=function(){};guards=function(){}
 {const _r=newRun;newRun=function(){_r();P.x=FIELD.F.start[0];P.z=FIELD.F.start[1];P.h=PI/2;camX=P.x;camZ=P.z;say(FIELD.F.n+'　Lv.'+FIELD.F.lv.join('–'),3,'#fff8dc')}}
 {const _nr=near;near=function(){if(!run||P.dead)return null;for(const p of FIELD.F.portals)if(hypot(p.x-P.x,p.z-P.z)<170)return {k:'portal',p,t:(p.k==='town'?'回到 ':p.k==='warp'?'使用 ':'前往 ')+p.n};let n=_nr();return n&&(n.k==='boss'||n.k==='shrine')?null:n}}
 {const _u=use;use=function(){let n=near();if(n&&n.k==='portal'){sfx('pop');if(n.p.k==='warp'){netSend({t:'warp',id:n.p.id});return}try{parent.fieldPortal&&parent.fieldPortal(n.p)}catch(e){}return}return _u()}}
 // 選單（和主城一樣）
 {let bar=document.createElement('div');bar.id='tmenu';bar.innerHTML=[['bag','背包'],['skills','技能'],['tree','天賦'],['job','職業'],['shop2','商城'],['party','組隊'],['friend','好友'],['worldmap','地圖'],['ride','坐騎'],['set','設定'],...((()=>{try{return parent.eval('BS.gm')}catch{}})()?[['gm','GM']]:[])].map((window.TMB=window.TMB||(([k,n])=>{const G={bag:'角色',shop2:'商城・社交',worldmap:'世界',set:'系統'},K={bag:'I',skills:'K',tree:'P',job:'J',shop2:'B',worldmap:'M',set:'Esc'};return (G[k]?'<i class="tg">'+G[k]+'</i>':'')+'<button data-h="'+k+'"><span class="tl">'+n+'</span>'+(K[k]?'<kbd>'+K[k]+'</kbd>':'')+'</button>'}))).join('');document.body.append(bar)
  bar.onclick=e=>{let b=e.target.closest('button');if(!b)return;sfx('pop');try{parent.hubOpen&&parent.hubOpen(b.dataset.h)}catch(err){}}
  addEventListener('keydown',e=>{let k={KeyI:'bag',KeyK:'skills',KeyP:'tree',KeyJ:'job',KeyB:'shop2',Escape:'set'}[e.code];if(k&&!e.repeat){e.preventDefault();try{parent.hubOpen&&parent.hubOpen(k)}catch(err){}}},true)
  let st=document.createElement('style');st.textContent='body.town #room,body.town #xpb,body.town #lv,body.town #sh,body.town #rel,body.town #pause,body.town #quit{display:none!important}#tmenu{display:none;position:fixed;right:calc(12px + var(--sr,0px));top:calc(64px + var(--st,0px));z-index:30;flex-direction:column;gap:6px}body.town #tmenu{display:flex}#tmenu button{font:900 15px "Zen Maru Gothic","PingFang TC","Microsoft JhengHei",sans-serif;color:#fff;background:#2a2040e0;border:2px solid #b07aff;border-radius:12px;padding:7px 14px;box-shadow:0 0 12px #b07aff88;cursor:pointer}#fhud{position:fixed;left:calc(14px + var(--sl,0px));top:calc(138px + var(--st,0px));z-index:30;font:900 14px "Zen Maru Gothic","PingFang TC",sans-serif;color:#fff;background:#2a2040c8;border:2px solid #ffd84a;border-radius:12px;padding:6px 12px;text-shadow:0 1px 0 #000}#fhud i{display:block;height:7px;margin-top:4px;background:#3a2430;border-radius:4px;overflow:hidden}#fhud i b{display:block;height:100%;background:linear-gradient(90deg,#ffd84a,#ff9a3a)}';document.head.append(st);document.body.classList.add('town')
  let h=document.createElement('div');h.id='fhud';document.body.append(h)}
 // 主城、野外：血條下面那條顯示角色真正的經驗（不是大遠征的）
window.fieldUi=o=>{let p=(o.xp*100).toFixed(2),e=$('fhud');if(e&&FIELD){let L=FIELD.F.lv||[];e.innerHTML='📍 '+FIELD.F.n+(L.length?'<span class="fr">建議 Lv.'+L[0]+'–'+L[1]+'</span>':'')}charHud(o.lv,p);if(o.lv)LINK.level=o.lv;if(o.gl)LINK.gl=o.gl;fieldIdentity(o)}
 window.townSay=(t,d,c)=>say(t,d,c)
 {let t=setInterval(()=>{let g=$('go');if(g&&g.textContent==='開始'&&!g.disabled){clearInterval(t);if(!/manual/.test(location.search))g.click()}},200)}
}
// 每幀：倒下後倒數 3 秒，回到霓虹貓街（主城）
function fieldTick(){if(!FIELD||!run)return
 if(FIELD.F.zones){let z=FIELD.F.zones.find(q=>hypot(P.x-q.x,P.z-q.z)<q.r),id=z?.id||'';if(FIELD.zone!==id){FIELD.zone=id;if(z?.k==='safe'&&!P.dead)say('安全休息區',2.4,z.c)}}
 if(P.dead){if(!FIELD.deadT){FIELD.deadT=clock;FIELD.cd=4}
  let left=Math.ceil(3-(clock-FIELD.deadT));if(left<FIELD.cd&&left>0){FIELD.cd=left;say('你倒下了…'+left+' 秒後回到霓虹貓街',1.1,'#ffb0b0')}
  if(clock-FIELD.deadT>3&&!FIELD.home){FIELD.home=1;try{parent.fieldDied&&parent.fieldDied()}catch(e){}try{parent.fieldClose&&parent.fieldClose()}catch(e){}}}}
function fieldLabels(U){if(!FIELD)return
 for(const m of mobs){if(m.hp<=0||m.nid==null)continue;let d=hypot(m.x-P.x,m.z-P.z);if(m.boss){let [x,y]=proj(m.x,m.y+(m.r||60)*2.6,m.z);label(m.name||'王',x,y,19*U+1,'#ffd0d0','#3a0a0a',6);let w=150*U,h=9*U+1;g2.fillStyle='#3a2430';g2.fillRect(x-w/2-2,y+14*U-2,w+4,h+4);g2.fillStyle='#ff5a5a';g2.fillRect(x-w/2,y+14*U,w*clamp(m.hp/(m.max||1)),h)}else if(d<520){let [x,y]=proj(m.x,m.y+(m.r||34)*2.4,m.z);label('Lv.'+(m.lv||1),x,y,12*U+1,'#fff','#2a1a1a',4)}}
 if(FIELD.event&&hypot(FIELD.event.x-P.x,FIELD.event.z-P.z)<1300){let e=FIELD.event,[a,b]=proj(e.x,310,e.z);label(e.n+' '+e.left+' 隻',a,b,17*U+1,'#ffe27a','#3a2d28',5)}
 for(const p of FIELD.F.portals){if(hypot(p.x-P.x,p.z-P.z)>1400)continue;let [x,y]=proj(p.x,260,p.z);label((p.k==='town'?'🏠 ':'➜ ')+p.n,x,y,17*U+1,p.k==='town'?'#ffb8e0':p.k==='warp'?'#ffe1a0':'#bff4ff','#1a1030',6)}}
// 主城、野外不是副本，沒有暫停
if(CF.mode==='town'||CF.mode==='field')pause=function(){}
// ---------- 打擊音效（RO 風格的清脆打擊 + 貓咪元素）----------
{const old=sfx;let NB=null,BUS=null
 const nz=()=>{if(!NB){NB=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);let d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return NB}
 window.__busSwap=v=>{let o=BUS;BUS=v;return o}
 const bus=()=>{if(!BUS){BUS=ac.createDynamicsCompressor();BUS.threshold.value=-14;BUS.ratio.value=4;BUS.attack.value=.002;BUS.release.value=.12;BUS.connect(isleSoundOut())}return BUS}
 const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
 const noise=(t,{f=2000,q=1,type='bandpass',v=.3,a=.002,d=.05,f2})=>{let s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nz();s.playbackRate.value=.8+Math.random()*.4;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+a+d);b.Q.value=q;env(g,t,a,v,d);s.connect(b).connect(g).connect(bus());s.start(t,Math.random()*.3);s.stop(t+a+d+.02)}
 const tone=(t,{f=200,f2,w='sine',v=.3,a=.002,d=.1,fq,mid})=>{let o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.setValueAtTime(f,t);if(mid)o.frequency.exponentialRampToValueAtTime(mid,t+(a+d)*.35);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);env(g,t,a,v,d);let n=o.connect(g);if(fq){let b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=fq;b.Q.value=4;n=g.connect(b);b.connect(bus())}else g.connect(bus());o.start(t);o.stop(t+a+d+.02)}
 const R=()=>.92+Math.random()*.16
 let WS=null;const crunch=(t,f,v,d)=>{if(!WS){WS=ac.createWaveShaper();let c=new Float32Array(1024);for(let i=0;i<1024;i++){let x=i/512-1;c[i]=Math.tanh(x*6)}WS.curve=c;WS.connect(bus())}let s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nz();b.type='bandpass';b.frequency.value=f;b.Q.value=1.1;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(WS);s.start(t,Math.random()*.3);s.stop(t+d+.02)}
 const S={
  // 揮空：短促的風切聲
  swing:t=>noise(t,{f:900,f2:2600,q:1.4,v:.09,a:.01,d:.09}),
  // 普通打中：清脆「啪」＋ 低音的肉墊打擊
  // 普攻打中：短促的「喀」＋刀刃「鏘」——刮過去的金屬聲、幾個不和諧泛音的刀鳴、一點點低音
  hit:t=>{let r=R();noise(t,{f:3900*r,q:1.3,v:.55,a:.001,d:.07});noise(t,{f:6500,f2:3200,q:2.2,v:.25,a:.002,d:.09});tone(t+.002,{f:5500*r,f2:5420*r,w:'sine',v:.08,d:.1});tone(t+.002,{f:1820*r,f2:1790*r,w:'sine',v:.07,d:.2});tone(t+.01,{f:2200*r,f2:2170*r,w:'sine',v:.065,d:.3});tone(t,{f:150,f2:90,w:'sine',v:.34,d:.08})},

  // 試聽用的三種普攻
  hit_a:t=>{let r=R();noise(t,{f:6500,q:1.5,v:.5,a:.001,d:.03});tone(t,{f:2400*r,f2:1900,w:'triangle',v:.16,d:.12});tone(t,{f:3600*r,w:'sine',v:.08,d:.18});tone(t,{f:220,f2:110,w:'sine',v:.25,d:.05})},
  hit_b:t=>{let r=R();noise(t,{f:2500,q:.7,v:.4,a:.001,d:.02});noise(t,{f:420*r,q:.9,v:.55,a:.002,d:.09,type:'lowpass'});tone(t,{f:130*r,f2:48,w:'sine',v:.7,d:.12});tone(t,{f:260*r,f2:120,w:'triangle',v:.2,d:.06})},
  hit_c:t=>{let r=R();noise(t,{f:3800*r,q:2.2,v:.55,a:.001,d:.045});noise(t,{f:1200,q:1,v:.3,a:.001,d:.03});tone(t,{f:900*r,f2:300,w:'square',v:.07,d:.05});tone(t,{f:180,f2:80,w:'sine',v:.4,d:.07})},
  // 暴擊：更重的打擊 ＋ 金屬感 ＋ 一聲小小的「喵」
  // 暴擊：更長的刀鳴、多一道斬擊刷聲、更重的低音，最後一聲小小的「喵」
  crit:t=>{let r=R();noise(t,{f:3800*r,q:1.8,v:.6,a:.001,d:.05});noise(t,{f:8000,f2:2200,q:2.5,v:.34,a:.003,d:.14});for(const [f,v,d] of [[1880,.08,.32],[2960,.07,.28],[4570,.05,.22],[6440,.035,.16],[8120,.02,.1]])tone(t+.004,{f:f*r,f2:f*r*.98,w:'sine',v,d});tone(t,{f:150,f2:52,w:'sine',v:.5,d:.12});tone(t+.05,{f:620*r,mid:980*r,f2:560*r,w:'sawtooth',v:.05,a:.015,d:.17,fq:1300})},
  // 打倒：肉球「啵」＋ 亮亮的鈴聲
  pop:t=>{tone(t,{f:320,f2:880,v:.25,d:.08});tone(t+.05,{f:1568,w:'sine',v:.09,d:.25});tone(t+.09,{f:2093,w:'sine',v:.07,d:.28})},
  // 受傷：悶聲 ＋ 貓咪哈氣
  hurt:t=>{tone(t,{f:200,f2:80,w:'triangle',v:.3,d:.14});noise(t+.01,{f:4200,q:.6,v:.12,a:.02,d:.16,type:'highpass'})},
  // 重擊、爆炸
  boom:t=>{noise(t,{f:400,f2:90,q:.7,v:.45,a:.004,d:.32,type:'lowpass'});tone(t,{f:120,f2:38,v:.6,d:.3});noise(t,{f:2200,q:.8,v:.18,d:.06})},
  thud:t=>{tone(t,{f:170,f2:60,v:.4,d:.12});noise(t,{f:900,q:.8,v:.12,d:.05})}}
 // RO 打擊音效（放在 assets/sfx/ro/）；要換掉或移除就把 USE_RO_SFX 改成 false，會改回上面合成的音效
 const USE_RO_SFX=true,ROB={},ROL={}
 // 武器 → 普攻命中／揮擊音效
 const RO_HIT={sword:'hit_sword',wood:'hit_sword',spear:'hit_sword',scythe:'hit_sword',blades:'hit_sword',claw:'ef_hit4',kunai:'ef_hit4',glove:['hit_fist1','hit_fist2','hit_fist3'],bow:'hit_arrow',xbow:'hit_arrow',gun:'hit_arrow',staff:'hit_fist2',holy:'hit_fist2',orb:'ef_hit4',hourglass:'ef_hit4'}
 const RO_SW={gun:'gunfire',kunai:'nj_throw',bow:'',xbow:''}
 const roGet=n=>{if(ROB[n])return ROB[n];if(!ROL[n]&&ac){ROL[n]=1;fetch('assets/sfx/ro/'+n+'.wav').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(buf=>{ROB[n]=buf}).catch(()=>{})}return null}
 const roPlay=(n,t,v=.7,max=0,rate=1,crisp=0)=>{let b=roGet(n);if(!b)return false;let s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate*(.96+Math.random()*.08);g.gain.value=v;let src=s;if(crisp){let lo=ac.createBiquadFilter(),hi=ac.createBiquadFilter();lo.type='lowshelf';lo.frequency.value=220;lo.gain.value=-5;hi.type='highshelf';hi.frequency.value=2800;hi.gain.value=7;s.connect(lo).connect(hi);src=hi}src.connect(g).connect(bus());s.start(t);if(max&&b.duration>max){g.gain.setValueAtTime(v,t+max-.25);g.gain.linearRampToValueAtTime(0,t+max);s.stop(t+max+.02)}return true}
 const roWk=()=>window.roWkTest||(typeof hero!=='undefined'&&hero&&hero.wk)||SHOOT||'sword'
 const roHitName=()=>{let h=RO_HIT[roWk()]||'hit_sword';return Array.isArray(h)?h[Math.random()*h.length|0]:h}
 // 暴擊尾巴的小喵（很輕）
 // 打擊的清脆亮點：很短的高頻「嚓」＋一點金屬泛音
 const tick=t=>{noise(t,{f:7200,q:.7,v:.16,a:.001,d:.025,type:'highpass'});tone(t,{f:3300+Math.random()*400,w:'sine',v:.05,d:.06})}
 // 暴擊：罐罐的聲音——拉環「咔」、開罐「啵」、鐵罐「鏘～」的金屬共鳴
 const canSfx=t=>{noise(t,{f:3500,q:4,v:.35,a:.001,d:.03});noise(t+.035,{f:900,f2:2400,q:2,v:.3,a:.002,d:.06});tone(t+.035,{f:420,f2:880,w:'sine',v:.18,d:.07})
  const P=[1180,1930,2870,4110,5340],A=[.16,.12,.09,.06,.04];P.forEach((f,i)=>tone(t+.05,{f:f*(.98+Math.random()*.04),f2:f*.995,w:'sine',v:A[i],a:.002,d:.55-i*.07}))
  noise(t+.05,{f:5200,q:6,v:.06,a:.001,d:.3})}
 // 暴擊尾巴的貓叫：兩個共振峰（像嘴型）＋音高上揚再下滑，聽得出是「喵～」
 const miniMeow=t=>{const o=ac.createOscillator(),o2=ac.createOscillator(),v=ac.createOscillator(),vg=ac.createGain(),g=ac.createGain(),f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),mx=ac.createGain(),p=.9+Math.random()*.25
  o.type='sawtooth';o2.type='triangle';[o,o2].forEach((x,i)=>{let k=i?2:1;x.frequency.setValueAtTime(520*p*k,t);x.frequency.linearRampToValueAtTime(860*p*k,t+.1);x.frequency.exponentialRampToValueAtTime(470*p*k,t+.36)})
  v.frequency.value=7;vg.gain.value=14;v.connect(vg);vg.connect(o.frequency)
  f1.type='bandpass';f1.Q.value=4;f1.frequency.setValueAtTime(800,t);f1.frequency.linearRampToValueAtTime(1300,t+.12);f1.frequency.linearRampToValueAtTime(700,t+.36)
  f2.type='bandpass';f2.Q.value=6;f2.frequency.value=2500
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34,t+.04);g.gain.setValueAtTime(.3,t+.2);g.gain.exponentialRampToValueAtTime(.001,t+.4)
  o.connect(f1);o2.connect(f1);o.connect(f2);f1.connect(mx);f2.connect(mx);mx.gain.value=1.6;mx.connect(g).connect(bus());[o,o2,v].forEach(x=>{x.start(t);x.stop(t+.42)})}
 // 預先載入目前武器的音效
 // 技能：不用 RO 音效，改成依屬性合成的短音效（RO 只用在普攻）
 const SKS={
  fire:t=>{noise(t,{f:900,f2:300,q:.8,v:.35,a:.01,d:.35,type:'lowpass'});noise(t+.05,{f:3200,q:2,v:.12,d:.25});tone(t,{f:180,f2:90,w:'sawtooth',v:.08,d:.3})},
  ice:t=>{[1568,2093,2637].forEach((f,i)=>tone(t+i*.04,{f,w:'sine',v:.09,d:.35}));noise(t,{f:6000,q:3,v:.1,d:.18})},
  shock:t=>{for(let i=0;i<4;i++)tone(t+i*.035,{f:900+Math.random()*900,f2:200,w:'square',v:.05,d:.05});noise(t,{f:4000,q:1.2,v:.2,d:.12})},
  holy:t=>{[784,988,1175,1568].forEach((f,i)=>tone(t+i*.05,{f,w:'sine',v:.08,d:.6}))},
  dark:t=>{tone(t,{f:110,f2:55,w:'sawtooth',v:.12,d:.45});noise(t,{f:500,f2:150,q:1,v:.2,a:.05,d:.45,type:'lowpass'})},
  poison:t=>{for(let i=0;i<5;i++)tone(t+i*.06,{f:300+Math.random()*250,f2:600,w:'sine',v:.07,d:.08})},
  '':t=>{noise(t,{f:1800,f2:600,q:.9,v:.3,a:.01,d:.18});tone(t,{f:220,f2:120,w:'triangle',v:.12,d:.15})}}
 window.roSkill=(d)=>{if(mute||sfxVolume===0||!sceneAudioActive||!ac||ac.state!=='running'&&!ac.startRendering||!d)return;(SKS[d.el||'']||SKS[''])(ac.currentTime)}
 sfx=function(k){if(mute||sfxVolume===0||!sceneAudioActive||!ac||ac.state!=='running'&&!ac.startRendering)return;let f=S[k];if(!f)return old(k);let t=ac.currentTime;if(sfx[k]&&t-sfx[k]<(k==='hit'?.05:.04))return;sfx[k]=t
  if(USE_RO_SFX){
   if(k==='hit'&&roPlay(roHitName(),t,.7,0,1,1)){tick(t);return}
   if(k==='crit'){let ok=roPlay(roHitName(),t,.6,0,1,1);tick(t);canSfx(t+.03);if(ok)return}
   if(k==='swing'){let w=RO_SW[roWk()];if(w!==''&&roPlay(w||'attack_dagger',t,w?.5:.45))return}}
  f(t)}
 window.isleSfx=k=>{sfx[k]=0;sfx(k)}
 if(USE_RO_SFX)setTimeout(()=>{if(ac){['hit_sword','ef_hit2','attack_dagger'].forEach(roGet);roGet(roHitName())}},500)}

// 角色經驗條（主城、野外共用）
function charXpBar(p){let bar=document.querySelector('.bar.xp');if(!bar)return;let c=document.getElementById('cxp');if(!c){c=document.createElement('b');c.id='cxp';c.style.cssText='position:absolute;left:0;top:0;bottom:0;border-radius:inherit;background:linear-gradient(#ffe27a,#f0a83a);transition:width .4s';bar.style.position='relative';bar.append(c)}c.style.width=p+'%';bar.title='經驗 '+p+'%'}
// 角色卡：等級徽章、經驗數字
function charHud(lv,p){charXpBar(p);let me=document.getElementById('me');if(!me)return;let b=document.getElementById('lvb');if(!b){b=document.createElement('span');b.id='lvb';me.prepend(b)}b.textContent='Lv.'+lv;let x=document.getElementById('xpt');let bar=document.querySelector('#me .bar.xp');if(bar&&!x){x=document.createElement('span');x.id='xpt';bar.append(x)}if(x)x.textContent='EXP '+p+'%'}
function fieldIdentity(o){if(!LINK)return;if(o.job){LINK.job=o.job;$('job').textContent=o.job}if(o.name){LINK.name=o.name;$('who').textContent=o.name}}
if(CF.mode==='town'&&!window.fieldUi)window.fieldUi=o=>{charHud(o.lv,(o.xp*100).toFixed(2));if(o.lv)LINK.level=o.lv;fieldIdentity(o)}
// ---------- 戰鬥畫面 v2：手機選單鈕、搖桿提示、職業顏色 ----------
{const TE=document.querySelector('.touch')||document.documentElement
 try{let c=parent.eval('JOBS[job]&&(JOBS[job].c||JOBS[job].col)');if(c)document.documentElement.style.setProperty('--jc',c)}catch(e){}
 let ui=document.getElementById('hudui')
 addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&e.clientX<innerWidth*.5)TE.classList.add('moving')})
 const up=()=>TE.classList.remove('moving');addEventListener('pointerup',up);addEventListener('pointercancel',up)
 setTimeout(()=>{let m=document.getElementById('tmenu');if(!m)return
  let b=document.createElement('button');b.id='mbtn';b.innerHTML='<b>☰</b>選單';let v=document.createElement('div');v.id='mveil'
  const set=o=>{m.classList.toggle('open',o);v.classList.toggle('open',o)}
  b.onclick=e=>{e.stopPropagation();set(!m.classList.contains('open'))};v.onclick=()=>set(false);m.addEventListener('click',()=>setTimeout(()=>set(false),50));
  (ui||document.body).append(b);document.body.append(v)},300)}
// ---------- 掉落小縮圖：金幣、裝備、寶珠彈出來再飛到身上（貼圖共用，很省效能） ----------
{const TX={},DROPS=[]
 const coinTex=()=>TX.coin??=(()=>{let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d');g.fillStyle='#b07a10';g.beginPath();g.arc(32,34,26,0,TAU);g.fill();g.fillStyle='#ffd23a';g.beginPath();g.arc(32,31,25,0,TAU);g.fill();g.strokeStyle='#e8a010';g.lineWidth=4;g.beginPath();g.arc(32,31,15,0,TAU);g.stroke();g.fillStyle='#fff6c0';g.beginPath();g.arc(24,22,6,0,TAU);g.fill();let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})()
 const orbTex=()=>TX.orb??=(()=>{let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),q=g.createRadialGradient(26,24,4,32,32,28);q.addColorStop(0,'#fff');q.addColorStop(.4,'#ffb0ff');q.addColorStop(1,'#a04ae8');g.fillStyle=q;g.beginPath();g.arc(32,32,26,0,TAU);g.fill();let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})()
 const itemTex=(src,col)=>{let k=src+col;if(TX[k])return TX[k];let c=document.createElement('canvas');c.width=c.height=96;let g=c.getContext('2d');g.fillStyle='#fff8ec';g.strokeStyle=col;g.lineWidth=7;g.beginPath();g.roundRect?g.roundRect(6,6,84,84,20):g.rect(6,6,84,84);g.fill();g.stroke();let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let im=new Image;im.onload=()=>{g.drawImage(im,14,14,68,68);t.needsUpdate=true};im.src=src;let n=Object.keys(TX).length;if(n>40)for(const q in TX)if(q!=='coin'&&q!=='orb'){TX[q].dispose();delete TX[q];break}return TX[k]=t}
 window.dropFx=(L,x,z)=>{if(!scene||!P)return;if(hypot(x-P.x,z-P.z)>1800)return;let h=gy(x,z)
  for(const o of L){let n=o.k==='coin'?o.n:1;for(let i=0;i<n;i++){let mat=new T.SpriteMaterial({map:o.k==='coin'?coinTex():o.k==='orb'?orbTex():itemTex(o.img,o.c),depthWrite:false}),s=new T.Sprite(mat),sz=o.k==='item'?54:o.k==='orb'?34:26;s.scale.set(sz,sz,1);s.renderOrder=7;scene.add(s);let a=rnd()*TAU,v=90+rnd()*120;DROPS.push({s,x,z,h,vx:cos(a)*v,vz:sin(a)*v,t:clock,sz,item:o.k==='item'})}}
  if(DROPS.length>60)for(const d of DROPS.splice(0,DROPS.length-60)){scene.remove(d.s);d.s.material.dispose()}}
 const _t=gTick;gTick=function(dt){_t(dt);for(const d of DROPS){let a=clock-d.t
   if(a<.55){d.x+=d.vx*dt;d.z+=d.vz*dt;let u=a/.55;d.s.position.set(d.x,d.h+30+sin(u*PI)*90,d.z)}
   else if(a<(d.item?1.4:.8)){d.s.position.set(d.x,d.h+30+sin(a*8)*4,d.z)}
   else{let k=min(1,dt*9);d.x+=(P.x-d.x)*k;d.z+=(P.z-d.z)*k;d.s.position.set(d.x,P.y+50,d.z);if(hypot(P.x-d.x,P.z-d.z)<30||a>2.6)d.done=1}
   d.s.scale.setScalar(d.sz*(a<.12?a/.12:1))}
  for(let i=DROPS.length-1;i>=0;i--)if(DROPS[i].done){scene.remove(DROPS[i].s);DROPS[i].s.material.dispose();DROPS.splice(i,1)}}}
// ---------- 商城外觀（寵物、坐騎、特效、名牌）在島上也看得到 ----------
{let C=null,K=''
 const mk=()=>{let o=LINK&&LINK.opt&&LINK.opt.cos,k=JSON.stringify(o||{})+(LINK.opt&&LINK.opt.cosHat||'');if(k===K)return;K=k;if(C){Cos3D.dispose(C);C=null}if(o&&typeof Cos3D!=='undefined'){try{C=Cos3D.build(T,{...o,name:LINK.name||'',hat:!!LINK.opt.cosHat});window.__cosC=C;scene.add(C.root)}catch(e){console.warn(e)}}}
 try{mk()}catch(e){}
 const _hs=window.heroSet;window.heroSet=o=>{_hs(o);mk()}
 const _t=gTick;gTick=function(dt){_t(dt);if(C&&P){C.root.position.set(P.x,P.y,P.z);C.root.rotation.y=P.h;C.update(clock);{let tg=C.root.userData.tag;if(tg)tg.position.set(-66*Math.sin(P.h),4,66*Math.cos(P.h))}C.root.visible=!P.dead}}}
// ---------- 升級：貓咪小號角＋喵一聲＋肉球噴發＋光柱 ----------
// 測試用：把音效錄到離線音軌（list：[[秒數,'hit'|'crit'|'swing'|'lvup'],...]）
window.__sfxTest=(ctx,list)=>{let r=ac,m=mute,v=sfxVolume,g=sfxGain,gc=sfxGainCtx,bs=window.__busSwap?__busSwap(null):null;mute=false;sfxVolume=1;try{for(const [t,k] of list){ac=new Proxy(ctx,{get(o,p){if(p==='currentTime')return t;let v=o[p];return typeof v==='function'?v.bind(o):v}});if(k==='lvup')levelUpFx(2);else{sfx[k]=-9;sfx(k)}}}finally{ac=r;mute=m;sfxVolume=v;sfxGain=g;sfxGainCtx=gc;window.__busSwap&&__busSwap(bs)}}
window.levelUpFx=lv=>{try{
 if(ac&&(ac.state==='running'||ac.startRendering)&&sceneAudioActive&&!mute&&sfxVolume>0){let t=ac.currentTime,out=ac.createDynamicsCompressor();out.connect(isleSoundOut())
  const tone=(f,st,d,w='triangle',v=.16)=>{let o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.setValueAtTime(f,t+st);g.gain.setValueAtTime(.0001,t+st);g.gain.exponentialRampToValueAtTime(v,t+st+.015);g.gain.exponentialRampToValueAtTime(.0001,t+st+d);o.connect(g).connect(out);o.start(t+st);o.stop(t+st+d+.05)}
  // 上行琶音（Do Mi Sol Do Mi）＋鈴聲泛音
  [[523,0],[659,.09],[784,.18],[1047,.27],[1319,.36]].forEach(([f,s])=>{tone(f,s,.32);tone(f*2,s,.5,'sine',.05)})
  tone(1047,.48,.9,'triangle',.14);tone(1568,.48,.9,'sine',.06);tone(2093,.5,1.1,'sine',.035)
  // 亮晶晶
  let n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*.8,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2;n.buffer=b;let hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=6000;let gn=ac.createGain();gn.gain.value=.08;n.connect(hp).connect(gn).connect(out);n.start(t+.45)
  // 「喵～」：鋸齒波經過兩個共振峰，音高上揚再落下
  let o=ac.createOscillator(),g=ac.createGain(),f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),s0=t+.95;o.type='sawtooth';o.frequency.setValueAtTime(560,s0);o.frequency.exponentialRampToValueAtTime(920,s0+.12);o.frequency.exponentialRampToValueAtTime(600,s0+.42)
  f1.type='bandpass';f1.frequency.setValueAtTime(900,s0);f1.frequency.linearRampToValueAtTime(1500,s0+.15);f1.frequency.linearRampToValueAtTime(1000,s0+.42);f1.Q.value=5;f2.type='bandpass';f2.frequency.value=2600;f2.Q.value=7
  let mix=ac.createGain();mix.gain.value=1;g.gain.setValueAtTime(.0001,s0);g.gain.exponentialRampToValueAtTime(.22,s0+.04);g.gain.setValueAtTime(.2,s0+.3);g.gain.exponentialRampToValueAtTime(.0001,s0+.46)
  o.connect(f1).connect(g);o.connect(f2).connect(mix).connect(g);g.connect(out);o.start(s0);o.stop(s0+.5)}
 // 畫面：金色光圈、光柱、肉球往上噴、文字
 let x=P.x,z=P.z,h=gy(x,z)
 fxRing(x,z,180,'#ffd84a',.7);setT(.15,()=>fxRing(x,z,260,'#fff6c8',.6))
 let L=gMesh('p','#ffe27a',1.1,.45,4);L.scale.set(110,520,1);L.position.set(x,h+260,z);fx.push({m:L,t:clock,life:1.2,o:.45,raw:1,upd(u){L.rotation.y=atan2(cam.position.x-x,cam.position.z-z);L.scale.x=110*(1-u*.6)}})
 for(let i=0;i<10;i++){let a=i/10*TAU,G=glyph('paw',i%2?'#ffd84a':'#ffb0c8');G.scale.setScalar(16);G.rotation.x=PI/2;let vx=cos(a)*160,vz=sin(a)*160;fx.push({m:G,t:clock,life:1.1,o:1,raw:1,upd(u){G.position.set(x+vx*u,h+40+sin(u*PI)*220,z+vz*u);G.rotation.z=u*6;G.scale.setScalar(16*(1-u*.4))}})}
 elBurst('holy',x,40,z,30,320);say('LEVEL UP！　Lv.'+lv,2.6,'#ffd84a');lit(x,z,'#ffe27a',900,.8)
}catch(e){console.warn(e)}}

// 測試：武器是否穿進臉（只在 ?cliptest 時掛上）
if(/cliptest/.test(location.search))window.__clip=(kind,job)=>{
 const out={},sp={...P},sh=hero,clk=clock,KS=kind==='own'?['own']:Object.keys(SETS_A)
 const V=new T.Vector3(),hb=new T.Box3()
 for(const wk of KS){let h=Cat.build({kind:kindOf(job||'priest'),job:job||'priest',tier:1,eq:{},weapon:wk==='own'?undefined:wk,...(window.__clipEx||{})});h.ph=0;h.noSmooth=1;scene.add(h.root);hero=h
  let worst=0,where=''
  const test=(tag)=>{h.root.updateMatrixWorld(true);let hc=h.hd.children[0],inv=hc.matrixWorld.clone().invert(),s={x:31*.85,y:26*.85,z:26.5*.85},c={x:0,y:0,z:0}
   let n=0;for(const w of h.w)if(w){let wi=w.matrixWorld.clone().invert(),L=w.userData.len||40;w.traverse(o=>{if(!o.isMesh||!o.geometry)return;let p=o.geometry.attributes.position;for(let i=0;i<p.count;i+=3){V.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);let U=V.clone().applyMatrix4(wi);if(U.y<L*.3)continue;V.applyMatrix4(inv);let dx=(V.x-c.x)/s.x,dy=(V.y-c.y)/s.y,dz=(V.z-c.z)/s.z;if(dx*dx+dy*dy+dz*dz<1)n++}})}
   if(n>worst){worst=n;where=tag}}
  P.act=null;P.dead=false;P.dash=0;P.vy=0;P.inv=0
  for(let i=0;i<12;i++){P.vx=DEF.speed;P.vz=0;P.stride=i*TAU/12;poseCat(h,heroPose(clock),1,0,0,1.28,0);test('走路'+i)}
  P.vx=0;for(let i=0;i<4;i++)for(let u=0;u<=1;u+=.125){P.act={k:'Z',i,t0:clock-u*.4,len:.4};poseCat(h,heroPose(clock),1,0,0,1.28,0);test('普攻'+(i+1)+'@'+u)}
  for(let u=0;u<=1;u+=.125){P.act={k:'G',t0:clock-u*.36,len:.36};poseCat(h,heroPose(clock),1,0,0,1.28,0);test('技能@'+u)}
  P.act=null;poseCat(h,heroPose(clock),1,0,0,1.28,0);test('站立')
  out[wk]=worst?worst+' '+where:0;scene.remove(h.root)}
 hero=sh;Object.assign(P,sp);return out}
if(/cliptest/.test(location.search))window.__clipShot=(job,wk,mode,i,u,yaw=0,ex={})=>{
 let sh=hero,h=ex.real?hero:Cat.build({kind:kindOf(job),job,tier:1,eq:{},weapon:wk==='own'?undefined:wk,...ex});h.noSmooth=1;h.ph=0;if(!ex.real){solid(h.root);scene.add(h.root);hero=h;sh.root.visible=false}
 let sp={...P};P.dead=false;P.dash=0;P.vy=0;P.inv=0;P.act=null;P.vx=0;P.vz=0
 if(mode==='walk'){P.vx=DEF.speed;P.stride=i*TAU/12}else if(mode==='Z')P.act={k:'Z',i,t0:clock-u*.4,len:.4};else if(mode==='G')P.act={k:'G',t0:clock-u*.36,len:.36}
 let X=P.x,Z=P.z,Y=P.y;poseCat(h,heroPose(clock),1,X,Y,1.28,Z)
 let c0=cam.position.clone(),q0=cam.quaternion.clone();cam.position.set(X+sin(yaw)*330,Y+150,Z+cos(yaw)*330);cam.lookAt(X,Y+80,Z);cam.updateMatrixWorld()
 if(ex.nocull)h.root.traverse(o=>o.frustumCulled=false);h.root.updateMatrixWorld(true);let BB=o=>{let b=new T.Box3().setFromObject(o);return [b.min.toArray().map(v=>v|0)+"",b.max.toArray().map(v=>v|0)+""]};let tm=[];h.tail.traverse(o=>{if(o.isMesh)tm.push([o.visible,o.material.opacity,o.material.visible,o.layers.mask,o.renderOrder])});window.__dbgT={tail:BB(h.tail),root:BB(h.root),cam:cam.position.toArray().map(v=>v|0)+"",tm}
 ren.render(scene,cam);let d=ren.domElement.toDataURL('image/jpeg',.8)
 cam.position.copy(c0);cam.quaternion.copy(q0);if(!ex.real)scene.remove(h.root);hero=sh;sh.root.visible=true;Object.assign(P,sp);return d}
if(/cliptest/.test(location.search))window.__jobs=()=>typeof parent.JOBS!=='undefined'?Object.keys(parent.JOBS):typeof JOBS!=='undefined'?Object.keys(JOBS):[]
window.__hitLog=null;{const _h=hurtMob;hurtMob=function(m,...a){if(window.__hitLog)__hitLog.push([Math.hypot(m.x-P.x,m.z-P.z)|0,m.hp>0]);return _h(m,...a)}}
window.__dbgI={choose:k=>choose(k),bl:()=>JSON.stringify(run.bl),near:()=>near(),skBuild:sk=>skBuild(sk),get SL(){return SL},act:k=>act(k),hAt:(x,z)=>hAt(x,z),get gObj(){return gObj},get gZone(){return gZone}}
window.__netPeers=()=>NET?Object.values(NET.peers).map(q=>[q.x,q.z]):[]
window.blueNetStats=()=>{const N=NET?.town?parent.hubNet:NET?.field?parent.fieldNet:parent.exNet,peers=Object.values(NET?.peers||{});return {...N?.stats?.(),peers:peers.length,visible:peers.filter(q=>q.visible).length,buffer:peers.map(q=>({id:q.id,delay:Math.round(q.track?.delay||0),jitter:Math.round(q.track?.jitter||0)}))}}
window.__nv=()=>netView(performance.now()/1000)
// ---------- 坐騎：真的站上去，不再走路（雲朵飄、葉子衝浪） ----------
{const MT=()=>{try{return LINK&&LINK.opt&&LINK.opt.cos&&LINK.opt.cos.mount||''}catch(e){return ''}}
 const _hp=heroPose;heroPose=function(t){let B=_hp(t),m=MT();if(!m||!RIDE.on||P.ghost||P.dead||P.dash>0||typeof Cos3D==='undefined'||!Cos3D.ride)return B
  return (Cos3D.ride.dy=window.__cosC&&__cosC.mountDy?__cosC.mountDy():0,Cos3D.ride)(B,m,min(1,hypot(P.vx||0,P.vz||0)/DEF.speed),clock,P.act)}}
// ---------- 坐騎上下：攻擊／放技能就跳下來，3 秒沒戰鬥自動騎回去；R 或選單「坐騎」可以手動上下 ----------
const RIDE={on:true,manual:false,fight:-9,base:0}
{const MT=()=>{try{return LINK&&LINK.opt&&LINK.opt.cos&&LINK.opt.cos.mount||''}catch(e){return ''}}
 const fxR=(up)=>{try{puff(P.x,30,P.z,up?'#ffffff':'#ffe8c0',14,200);sfx('pop')}catch(e){}}
 const set=(on,why)=>{if(RIDE.on===on)return;RIDE.on=on;fxR(on);if(why)try{say(why,1.4,'#fff8dc')}catch(e){}}
 window.rideToggle=()=>{if(!MT()){try{say('還沒有坐騎，可以到商城看看',1.8,'#fff8dc')}catch(e){}return}if(RIDE.on){RIDE.manual=true;set(false,'下坐騎')}else{RIDE.manual=false;set(true,'騎上坐騎')}}
 const fightNow=()=>{RIDE.fight=clock;if(RIDE.on&&MT()&&CF.mode==='field')set(false)}
 const _st=start;start=function(k,b){if(['Z','V','Q','E'].includes(k)&&!P.dead)fightNow();return _st(k,b)}
 const _hm=hurtMe;hurtMe=function(n,x,z){let r=_hm(n,x,z);if(CF.mode==='field')RIDE.fight=clock;return r}
 const _t=gTick;gTick=function(dt){_t(dt);let m=MT()
  if(m&&!RIDE.on&&!RIDE.manual&&!P.dead&&clock-RIDE.fight>3)set(true)
  if(!RIDE.base)RIDE.base=DEF.speed;DEF.speed=RIDE.base*(m&&RIDE.on?1.15:1)
  try{for(const c of scene.children)if(c.children)for(const q of c.children)if(q.userData&&q.userData.mount)q.visible=!!(m&&RIDE.on)}catch(e){}}
 addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))){e.preventDefault();rideToggle()}})
 addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-h=ride]');if(!b)return;e.stopPropagation();e.preventDefault();rideToggle()},true)}
window.__ride=()=>({on:RIDE.on,manual:RIDE.manual,spd:Math.round(DEF.speed)})
// ---------- 祝福／遺物選擇：電腦可以按 1 2 3 選；問答視窗 Enter 確定、Esc 先不要 ----------
addEventListener('keydown',e=>{let w=document.getElementById('bless');if(!w||w.offsetParent===null&&getComputedStyle(w).display==='none')return
 let n={Digit1:0,Digit2:1,Digit3:2,Numpad1:0,Numpad2:1,Numpad3:2}[e.code],bs=[...document.querySelectorAll('#cards > button')]
 if(n!=null&&bs[n]){e.preventDefault();e.stopPropagation();bs[n].click();return}
 if(e.code==='Enter'){let y=document.querySelector('#cards [data-yes]');if(y){e.preventDefault();y.click()}}else if(e.code==='Escape'){let x=document.querySelector('#cards [data-no]');if(x){e.preventDefault();x.click()}}},true)
{const st=document.createElement('style');st.textContent='#cards{counter-reset:ck}#cards > button{position:relative;counter-increment:ck}body:not(.touch) #cards > button::before{content:counter(ck);position:absolute;left:10px;top:8px;width:24px;height:24px;border-radius:50%;background:#ff9a5a;color:#fff;font:900 14px/24px sans-serif;text-align:center;box-shadow:0 2px 0 #c8602a}';document.head.append(st)}
// 主城、野外的補血罐頭用角色身上真的數量（買多少就有多少），喝掉也扣角色的
{let last=null;setInterval(()=>{try{if(!(CF.mode==='field'||CF.mode==='town')||typeof run==='undefined'||!run||!parent.potGet)return;let pp=parent.potGet()
 if(last!=null&&run.pots<last)pp=parent.potSet(Math.max(0,pp-(last-run.pots)))
 run.pots=pp;last=pp}catch(e){}},250)}
// 按鈕上的快捷鍵字跟著「按鍵設定」更新
setInterval(()=>{try{if(!parent.keyLabel)return;for(const [id,a,d] of [['bZ','atk','Z'],['bV','sk1','V'],['bQ','sk2','Q'],['bE','sk3','E'],['bX','roll','空白'],['bH','pot','H']]){let k=document.querySelector('#'+id+' kbd');if(!k)continue;let t=parent.keyLabel(a)||d;if(id==='bX')t=t+'／空白';if(k.textContent!==t)k.textContent=t}}catch(e){}},1000)
// 治療技能（復甦之光、治癒肉球、聖光降臨…）：補自己，也補附近的隊友
{const _cg=castG;castG=function(s){let r=_cg(s);try{if(!s.fake&&s.d&&s.d.heal&&!P.dead){let n=round(DEF.hp*s.d.heal);P.hp=min(DEF.hp,P.hp+n);nums.push({x:P.x,y:140,z:P.z,n:'+'+n,t:clock,heal:1});if(!C2_SPEC[s.i])fxRing(P.x,P.z,(s.d.r||200),'#8affb0',.45)}}catch(e){}return r}}
window.__allyHeal=(d)=>{try{let h=d.s&&d.s.d&&d.s.d.heal;if(!h||P.dead)return;let same=!!(LINK.party)||(()=>{let me=parent.mpCode?parent.mpCode():'',q=NET&&NET.peers[d.from];return !!(me&&q&&q.s&&q.s.pc===me)})();if(!same)return
 if(hypot((d.x||0)-P.x,(d.z||0)-P.z)>(d.s.d.r||280)*1.8)return;let n=round(DEF.hp*h);P.hp=min(DEF.hp,P.hp+n);nums.push({x:P.x,y:140,z:P.z,n:'隊友治療 +'+n,t:clock,heal:1})}catch(e){}}
// 輔助毛球的命中效果（3D）：致命貓拳雙倍、舔舔回血、吸血、爆裂毛球、兩團毛線、回音喵叫
{const _gh=gHit;gHit=function(m,mul,s,o={}){if(!s||s.fake||!s.gx)return _gh(m,mul,s,o);let G=s.gx
  if(G.includes(9)&&rnd()<.25)mul*=2
  let hp0=m.hp,r=_gh(m,mul,s,o),dealt=max(0,hp0-m.hp)
  if(dealt>0&&s.n==='守護肉球盾'&&clock-(P.__shT||0)>.25){P.__shT=clock;P.hp=min(DEF.hp,P.hp+DEF.hp*.012)}
  if(dealt>0&&s.bm&&!o.sub&&rnd()<.35){for(const q of [...mobs])if(q!==m&&q.hp>0&&hypot(q.x-m.x,q.z-m.z)<90)_gh(q,mul*.4,s,{...o,sub:1,k:60});try{artMotion(s,'flame',m,m,32,.29,12,68)}catch(e){}}
  if(dealt>0){let lc=(G.includes(6)?.08:0)+(s.lch||0);if(lc>0&&!P.dead&&!m.dummy)combatLifeSteal(dealt*lc)
   if(!o.sub){if(G.includes(11)&&rnd()<.55){let n=0;for(const q of [...mobs])if(q!==m&&q.hp>0&&n<4&&hypot(q.x-m.x,q.z-m.z)<120){n++;_gh(q,mul*.4,s,{...o,sub:1,k:60})}try{artMotion(s,'meteor',m,m,31,.33,58,12)}catch(e){}}
    if(G.includes(2)&&!(o.cast&&o.cast.__split)){if(o.cast)o.cast.__split=1;let n=0;for(const q of [...mobs])if(q!==m&&q.hp>0&&n<2&&hypot(q.x-m.x,q.z-m.z)<260){n++;_gh(q,mul*.5,s,{...o,sub:1})}}}}
  return r}}
{const _cg=castG;castG=function(s){let r=_cg(s);try{if(!s.fake&&s.hc&&!P.dead)P.hp=min(DEF.hp,P.hp+DEF.hp*.04);if(!s.fake&&s.crs&&rnd()<.35){for(const k in SL||{})if(SL[k]===s||SL[k].i===s.i)setT(.02,()=>reduceSkillCD(k,Infinity,s))}}catch(e){}try{if(!s.fake&&!s.echo&&s.i!==32&&s.d&&!s.d.heal&&s.d.t!=='dash'&&s.d.t!=='summon'&&(s.gx&&s.gx.includes(10)||PW.echoChance&&rnd()<PW.echoChance))setT(.35,()=>{try{castG({...s,mul:s.mul*.6,echo:1})}catch(e){}})}catch(e){}return r}}
window.fieldPow=o=>{try{Object.assign(PW,o);DEF.atk=62*PW.atk;DEF.crit=.15+PW.crit;let speed=345*PW.spd;if(typeof RIDE!=='undefined'&&RIDE){RIDE.base=speed;DEF.speed=speed*(RIDE.on&&LINK.opt?.cos?.mount?1.15:1)}else DEF.speed=speed;if(P&&!P.dead)P.hp=Math.min(P.hp,DEF.hp)}catch(e){}}
window.fieldHealth=()=>P?{hp:P.hp,max:DEF.hp,dead:!!P.dead}:null
window.fieldSetHealth=h=>{if(P&&!P.dead&&Number.isFinite(h))P.hp=Math.max(1,Math.min(DEF.hp,h))}
window.healPct=f=>{try{if(!P.dead){let n=round(DEF.hp*f);P.hp=min(DEF.hp,P.hp+n)}}catch(e){}}

// 進到比自己高很多的野外：先提醒
if(FIELD){const _r=newRun;newRun=function(){_r();try{let L=FIELD.F.lv||[],me=(LINK.gl||LINK.level)|0,g=(L[0]|0)-me;if(g>5){let p=Math.round((1-gapP(me,L[0]))*100),d=gapD(me,L[0]);setT(3.2,()=>say('⚠ 怪物比你高 '+g+' 級：你的傷害 -'+p+'%，受到傷害 ×'+d.toFixed(1),4.5,'#ffb0a0'))}}catch(e){}}}

// 第三章新怪物的戰鬥外型（血量、傷害由伺服器算，這裡只管大小、速度、會不會飛）
Object.assign(MK,{vinecat:{hp:300,dmg:70,speed:130,r:34,s:.95},frog:{hp:340,dmg:72,speed:100,r:38,s:1,ai:'leap'},windup:{hp:320,dmg:72,speed:100,r:36,s:.95},chime:{hp:220,dmg:70,speed:140,r:30,s:.95,fly:40},
 gummy:{hp:340,dmg:72,speed:95,r:36,s:.95},cupcake:{hp:260,dmg:74,speed:125,r:32,s:.95},seal:{hp:360,dmg:72,speed:90,r:40,s:1},aurorafox:{hp:250,dmg:76,speed:165,r:30,s:.95},
 drake:{hp:320,dmg:76,speed:130,r:36,s:.95,fly:40},bonecat:{hp:350,dmg:74,speed:110,r:36,s:.95},eye:{hp:260,dmg:78,speed:120,r:32,s:.95,fly:42},tentacle:{hp:380,dmg:76,speed:80,r:40,s:1},
 voidling:{hp:270,dmg:80,speed:150,r:30,s:.95,fly:42},shardbeast:{hp:390,dmg:78,speed:100,r:40,s:1},cherub:{hp:280,dmg:82,speed:145,r:30,s:.95,fly:44},seraph:{hp:400,dmg:82,speed:110,r:40,s:1}})

// ---------- 首領：六種招式，都有地面預警 ----------
function bossAI(m,dt,dx,dz,d){let ph=m.hp<m.max*.5,K=ph?.82:1,A=m.act
 if(ph&&!m.ph2){m.ph2=1;say(CF.C.boss.n+'狂暴了！',2.4,'#ff9ac0');shake=16;for(const s of [-1,1])spawn('shroom',BOSSC[0]+s*300,BOSSC[1]-100,{awake:1});fxRing(m.x,m.z,320,'#c86aff',.5)}
 if(!A){let sp=m.speed*(ph?1.25:1);if(d>150){m.x+=dx/d*sp*dt;m.z+=dz/d*sp*dt;m.mv=clock}
  if(clock<m.next)return
  let L=['dash','stars','leap','ring','cross',...(d<220?['fan','fan']:[])].filter(k=>k!==m.last),k=pick(L);m.last=k
  let t=clock,a=dirA(dx,dz)
  if(k==='dash'){let n=ph?3:2;A={k,end:t+.9*K+(n-1)*.62*K+.5,list:[]};for(let i=0;i<n;i++)setT(i*.62*K,()=>{if(m.hp<=0)return;let a=dirA(P.x-m.x,P.z-m.z),L=640,x0=m.x,z0=m.z,[tx,tz]=reach(x0,z0,x0+cos(a)*L,z0-sin(a)*L);m.h=atan2(cos(a),-sin(a));m.wind=clock;m.windE=clock+.55*K;warn({k:'rect',x:x0,z:z0,a,len:L,w:120,hit:clock+.55*K,dmg:m.dmg,own:m,then(){m.slide={t0:clock,x0,z0,tx,tz};shake=max(shake,7);slash(x0+(tx-x0)/2,z0+(tz-z0)/2,a,200,'#c86aff',.3)}})})}
  else if(k==='stars'){let n=ph?9:6;A={k,end:t+1.9*K};m.wind=t;m.windE=t+1.2*K;for(let i=0;i<n;i++)setT(i*.09,()=>{let far=i%3?1:0,r0=far*(120+rnd()*240),q=rnd()*TAU;warn({k:'circle',x:P.x+cos(q)*r0,z:P.z+sin(q)*r0,r:88,hit:clock+1.05*K,dmg:m.dmg*.8,col:'#b45aff',star:1})})}
  else if(k==='leap'){A={k,t0:t,hit:t+1.15*K,end:t+1.6*K,x0:m.x,z0:m.z,tx:P.x,tz:P.z};warn({k:'circle',x:P.x,z:P.z,r:ph?235:205,hit:A.hit,dmg:m.dmg*1.2,own:m,big:1})}
  else if(k==='ring'){A={k,end:t+1.9*K};m.wind=t;m.windE=t+1.25*K;warn({k:'ring',x:m.x,z:m.z,r0:165,r:620,hit:t+1.25*K,dmg:m.dmg*1.1,own:m,col:'#ff6a3a',big:1});say('靠近首領！圈內是安全的',1.4)}
  else if(k==='cross'){A={k,end:t+(ph?2.5:1.7)*K};m.wind=t;m.windE=t+1*K;const X=o=>{for(let i=0;i<4;i++)warn({k:'rect',x:m.x,z:m.z,a:o+i*PI/2,len:900,w:110,hit:clock+1*K,dmg:m.dmg,own:m})};X(a);if(ph)setT(.85*K,()=>{if(m.hp>0)X(a+PI/4)})}
  else{A={k,end:t+1.2*K};m.wind=t;m.windE=t+.65*K;warn({k:'fan',x:m.x,z:m.z,r:300,a,half:1.05,hit:t+.65*K,dmg:m.dmg,own:m,then(){slash(m.x,m.z,a,290,'#ff6a8a',.28)}})}
  m.act=A;return}
 if(A.k==='leap'){let u=clamp((clock-A.t0)/(A.hit-A.t0)),e=clamp((u-.25)/.75);m.x=A.x0+(A.tx-A.x0)*e;m.z=A.z0+(A.tz-A.z0)*e;m.hop=sin(e*PI)*330}
 if(clock>A.end){m.act=null;m.hop=0;m.next=clock+(ph?.7:1.15)}}
function bossDown(m){say('通關！',3);sfx('win');shake=22;stopT=.12;for(const o of warns)dropWarn(o);warns=[];for(const o of mobs)if(o!==m)o.hp=0;for(const s of shots)kill(s.m);shots=[];run.time=clock-run.t0;setTimeout(()=>finish(true),1800)}
// ---------- 計時器（跟著遊戲時間走，暫停時不會跑） ----------
let timers=[]
function setT(s,f){timers.push({t:clock+s,f,r:room})}
// ---------- 投射物 ----------
function shoot(x,z,h,v,dmg){let m=new T.Mesh(new T.SphereGeometry(13,12,8),new T.MeshBasicMaterial({color:HDR('#ffb02a',2.4)}));m.position.set(x,48+gy(x,z),z);m.castShadow=true;scene.add(m);shots.push({m,x,z,gh:gy(x,z),vx:sin(h)*v,vz:cos(h)*v,end:clock+3,dmg,foe:1,r:20})}
function moon(h,mul){let R=moonGeo(18,58,-1.35,2.7),m=new T.Mesh(R,GLOW(LINK&&LINK.col||'#ff4aa0',.8,.9));m.rotation.set(-PI/2,0,h-PI/2);m.position.set(P.x+sin(h)*40,46+P.y,P.z+cos(h)*40);m.renderOrder=4;let tn=new T.Mesh(moonGeo(16,61,-1.4,2.8),TINT(LINK&&LINK.col?'#'+new T.Color(LINK.col).offsetHSL(0,.1,-.2).getHexString():'#c81a78',.8));tn.position.z=-1;tn.renderOrder=3;m.add(tn)
 let c=new T.Mesh(moonGeo(42,56,-1.05,2.1),GLOW('#ffffff',1.8,.95));c.position.z=1;m.add(c);scene.add(m);shots.push({m,gh:P.y,x:m.position.x,z:m.position.z,vx:sin(h)*760,vz:cos(h)*760,end:clock+.72,mul,r:46,pierce:3,seen:new Set})}
// ---------- 特效 ----------
function slash(x,z,a,r,col,life=.2,half=1.15){let dk='#'+new T.Color(col).offsetHSL(0,.1,-.16).getHexString();for(const [r0,r1,o,L] of [[.3,1.02,.3,1.4],[.62,1,.85,1.1]]){let m=flat(moonGeo(r*r0,r*r1,a-half,half*2),dk,o,x,z,0,35);m.renderOrder=3;fx.push({m,t:clock,life:life*L,o,grow:.35})}for(const [r0,r1,c,k,o,L] of [[.7,.98,col,.9,.8,1.1],[.86,.95,'#ffffff',1.6,1,.8]]){let m=flat(moonGeo(r*r0,r*r1,a-half,half*2),c,o,x,z,0,36);m.material.dispose();m.material=GLOW(c,k,o);m.renderOrder=4;fx.push({m,t:clock,life:life*L,o,grow:.35})}
 lit(x+cos(a)*r*.6,z-sin(a)*r*.6,col,900,life+.12);for(let i=0;i<9;i++){let q=a-half+rnd()*half*2;spark(x+cos(q)*r*.9,40,z-sin(q)*r*.9,col,cos(q+1.4)*210,-sin(q+1.4)*210)}}
// 兩頭尖、中間厚的月牙
function moonGeo(r0,r1,a,w){const n=28,p=[],ix=[];for(let i=0;i<=n;i++){let u=i/n,q=a+w*u,k=Math.pow(sin(u*PI),.6),m=r1-(r1-r0)*k;p.push(cos(q)*m,sin(q)*m,0,cos(q)*r1,sin(q)*r1,0);if(i<n){let b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g}
function spark(x,y,z,c,vx,vz,n=1){for(let i=0;i<n;i++)parts.push({x,y,z,vx:vx+(rnd()-.5)*120,vz:vz+(rnd()-.5)*120,vy:30+rnd()*110,t:clock,life:.35+rnd()*.5,s:2+rnd()*2.6,c,g:3.2,air:1})}
// 閃電：每隔幾格重新扭一次，最後變細散掉
function bolt(x0,z0,x1,z1,c,life=.45,w=7,y=44+gy(x0,z0)){const n=max(5,round(hypot(x1-x0,z1-z0)/38)),pos=new Float32Array((n+1)*6),ix=[];for(let i=0;i<n;i++){let b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}
 let g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(ix);let m=new T.Mesh(g,GLOW(c,2.6));m.frustumCulled=false;m.renderOrder=5;scene.add(m);let L=hypot(x1-x0,z1-z0)||1,nx=-(z1-z0)/L,nz=(x1-x0)/L,f={m,t:clock,life,o:1,grow:0,last:-9}
 f.upd=u=>{if(clock-f.last<.045)return;f.last=clock;for(let i=0;i<=n;i++){let k=i/n,j=i&&i<n?(rnd()-.5)*(26+u*30):0,q=w*(1-u)*(.5+rnd()*.6),px=x0+(x1-x0)*k+nx*j,pz=z0+(z1-z0)*k+nz*j,py=y+(rnd()-.5)*14;pos.set([px+nx*q/2,py,pz+nz*q/2,px-nx*q/2,py,pz-nz*q/2],i*6)}g.attributes.position.needsUpdate=true};f.upd(0);fx.push(f)}
// 衝刺亮帶：跟著角色拉長，結束後收細
function streak(x0,z0,c){let mk=(c,k,w)=>{let m=new T.Mesh(new T.PlaneGeometry(1,1),GLOW(c,k,.9));m.rotation.set(-PI/2,0,0);m.renderOrder=4;scene.add(m);return {m,w}},A=[mk(c,.3,100),mk(c,1.1,46),mk('#ffffff',1.7,10)];A.push((()=>{let a=mk(c,1,72);a.m.material.dispose();a.m.material=TINT('#6a2ad0',.55);a.m.renderOrder=3;return a})());let _=0,f={x:x0,z:z0,x1:x0,z1:z0,live:1}
 for(const a of A)fx.push({m:a.m,t:clock,life:.5,o:.9,grow:0,upd(u){if(f.live){f.x1=P.x;f.z1=P.z}let L=hypot(f.x1-f.x,f.z1-f.z)+30;a.m.position.set((f.x+f.x1)/2,38+P.y,(f.z+f.z1)/2);a.m.rotation.z=dirA(f.x1-f.x,f.z1-f.z);a.m.scale.set(L,a.w*(u<.5?1:max(.01,1-(u-.5)*2)),1)},raw:1})
 return f}
// 命中：白色十字星芒
const starShape=(()=>{let s=new T.Shape;for(let i=0;i<8;i++){let a=i*PI/4,r=i%2?.1:1;s[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}s.closePath();return new T.ShapeGeometry(s)})()
function impact(x,y,z,c,s){y+=gy(x,z);for(const [k,q,col,r] of [[1,2.4,'#ffffff',0],[.7,1.8,c,PI/4]]){let m=new T.Mesh(starShape,GLOW(col,q));m.userData.own=false;m.position.set(x,y,z);m.rotation.set(-.72,0,r+rnd()*.7);m.renderOrder=6;scene.add(m);fx.push({m,t:clock,life:.17,o:1,raw:1,upd(u){let g=s*k*(.55+.6*ease(clamp(u*3)))*(1-u*.4);m.scale.set(g*1.25,g,1)}})}lit(x,z,c,1100,.14)}
// 怪物爆開：變成自己顏色的小顆粒，落地彈一下
const GOO={...GOO_X,bloom:['#ff9ac8','#ffe27a'],crab:['#ff6a4a','#ffd0b0'],fish:['#5ab0ff','#c8f0ff'],bunny:['#ffffff','#ffe27a'],shroom:['#ff6a5a','#fff0d8'],slime:['#5ae07a','#b8ffa0'],bee:['#ffd23a','#fff4b0'],butterfly:['#c8a0ff','#ff9ad8'],golem:['#8a9a80','#5affd8'],knight:['#a86aff','#ff5a8a']}
function burst(m){for(let i=0;i<(m.elite||m.boss?60:22);i++){let a=rnd()*TAU,q=(m.elite?320:210)*(.25+rnd());parts.push({x:m.x+cos(a)*12,y:30+rnd()*40,z:m.z+sin(a)*12,vx:cos(a)*q,vz:sin(a)*q,vy:150+rnd()*260,t:clock,life:.7+rnd()*.6,s:4+rnd()*8,c:pick(GOO[m.type]||['#fff']),g:1.25,ball:1})}}
function fxRing(x,z,r,col,life){let m=flat(new T.RingGeometry(r*.86,r,48),col,.9,x,z,0,4);m.material.dispose();m.material=GLOW(col,1.3,.8);fx.push({m,t:clock,life,o:.9,grow:1})}
function beam(a,b){let L=hypot(b.x-a.x,b.z-a.z),g=new T.PlaneGeometry(L,9);g.translate(L/2,0,0);let m=flat(g,'#7aff9a',.9,a.x,a.z,dirA(b.x-a.x,b.z-a.z),55);fx.push({m,t:clock,life:.5,o:.9,grow:0})}
const PN=TOUCH?420:700,pGeo=new T.IcosahedronGeometry(1,0),pMesh=new T.InstancedMesh(pGeo,new T.MeshBasicMaterial(),PN),pM=new T.Matrix4,pCol=new T.Color;pMesh.frustumCulled=false;scene.add(pMesh);for(let i=0;i<PN;i++)pMesh.setColorAt(i,pCol)
function puff(x,y,z,c,n,v){for(let i=0;i<n;i++){let a=rnd()*TAU,q=v*(.4+rnd()*.8);parts.push({x,y,z,vx:cos(a)*q,vz:sin(a)*q,vy:80+rnd()*v,t:clock,life:.35+rnd()*.35,s:4+rnd()*6,c})}if(parts.length>PN)parts.splice(0,parts.length-PN)}
// ---------- 玩家 ----------
function moveDir(){let x=(keys.R?1:0)-(keys.L?1:0),z=(keys.D?1:0)-(keys.U?1:0);if(stick){x+=stick.x;z+=stick.z}let l=hypot(x,z);return l>1?[x/l,z/l]:[x,z]}
function nearest(r,h,half=PI){let b=null,bd=1e9;for(const m of mobs)if(m.hp>0&&abs(m.y-P.y)<70){let dx=m.x-P.x,dz=m.z-P.z,d=hypot(dx,dz)-m.r;if(d>r)continue;let q=abs(angd(atan2(dx,dz),h));if(q>half)continue;let s=d+q*90;if(s<bd){bd=s;b=m}}return b}
// 出手方向：電腦用滑鼠按時朝游標；其他時候自動對準附近的怪，沒有怪就朝面向
function aim(r,byMouse){if(byMouse&&mouse.on){let q=ground(mouse.x,mouse.y);if(q)return atan2(q.x-P.x,q.z-P.z)}
 let [mx,mz]=moveDir(),h=hypot(mx,mz)>.2?atan2(mx,mz):P.h,m=nearestLos(Math.min(r,560),h,1.05)||nearestLos(Math.min(r*.7,200),h,1.6);return m?atan2(m.x-P.x,m.z-P.z):h}
const ray=new T.Raycaster,plane=new T.Plane(new T.Vector3(0,1,0),0)
function ground(sx,sy){plane.constant=-P.y-40;ray.setFromCamera({x:sx/W*2-1,y:1-sy/H*2},cam);let v=new T.Vector3;return ray.ray.intersectPlane(plane,v)}
function act(k,byMouse){if(!running||P.dead)return
 if(k==='X'){if(clock<P.cd.X||P.dash>0)return;let [x,z]=moveDir(),h=hypot(x,z)>.2?atan2(x,z):P.h;P.dash=.27;P.dx=sin(h)*980;P.dz=cos(h)*980;P.h=h;P.act=null;P.cd.X=clock+rollTempo();P.talRollT=clock+2.27;P.inv=max(P.inv,clock+.4);puff(P.x,12,P.z,'#ffffff',7,120);sfx('dash');return}
 if(k==='H'){if(run.pots>0&&clock>=P.cd.H&&P.hp<DEF.hp){run.pots--;P.cd.H=clock+1;P.hp=min(DEF.hp,P.hp+400);nums.push({x:P.x,y:140,z:P.z,n:'+400',t:clock,heal:1});puff(P.x,50,P.z,'#8affb0',12,130);sfx('heal')}return}
 if(k==='U')return use()
 // 動作中或翻滾中：先記住，接得上時馬上出手
 if(P.dash>0||(P.act&&clock<P.act.free)||(k==='Z'&&clock<(P.normalReady||0)&&P.normalReady-clock<.3)){P.queue={k,t:clock+.3,byMouse};return}
 start(k,byMouse)}
function start(k,byMouse){if(k==='Z'&&clock<(P.normalReady||0))return;P.queue=null;if(SL&&k!=='Z'){let s=SL[k];if(!s)return;if(!s.b)return startG(k,s,byMouse)}
 if(k!=='Z'&&clock<skillReadyAt(k))return
 if(k==='Z'){P.combo=clock<P.comboT?(P.combo+1)%4:0;let i=P.combo,p=CombatTempo.normal(i,PW.basicRate||CombatTempo.rates.thief,(PW.atkSpeed||0)+.12*BL0('cast'));P.h=aim(SHOOT?720:230,byMouse);P.act={k,i,t0:clock,len:p.len,at:p.at,free:clock+p.free,mul:p.mul,byMouse};P.normalReady=clock+p.gap;P.comboT=P.normalReady+.45;let v=SHOOT?25:[150,150,210,300][i];P.vx=sin(P.h)*v;P.vz=cos(P.h)*v;sfx('swing')}
 else if(k==='V'){P.h=aim(640,byMouse);beginSkillCD('V');P.act={k,t0:clock,len:.36,at:.12,free:clock+.24};sfx('swing')}
 else if(k==='Q'){P.h=aim(420,byMouse);beginSkillCD('Q');P.act={k,t0:clock,len:.42,at:.05,free:clock+.34,x0:P.x,z0:P.z,seen:new Set,sk:streak(P.x,P.z,'#a05aff')};P.inv=max(P.inv,clock+.34);P.vx=sin(P.h)*1150;P.vz=cos(P.h)*1150;sfx('dash')}
 else if(k==='E'){let m=nearest(460,P.h,1.4)||nearest(460,P.h);beginSkillCD('E');if(m){let h=atan2(m.x-P.x,m.z-P.z);puff(P.x,50,P.z,'#6a3a9a',14,150);[P.x,P.z]=reach(m.x,m.z,m.x+sin(h)*(m.r+44),m.z+cos(h)*(m.r+44));P.warp=1;P.h=atan2(m.x-P.x,m.z-P.z);puff(P.x,50,P.z,'#ff5a8a',14,150)}P.vx=P.vz=0;P.act={k,t0:clock,len:.72,at:.08,free:clock+.6,n:0,m};P.inv=max(P.inv,clock+.65);sfx('dash')}}
function hitArc(r,half,mul,o={}){let n=0;for(const m of [...mobs])if(m.hp>0&&abs(m.y-P.y)<70){let dx=m.x-P.x,dz=m.z-P.z,d=hypot(dx,dz);if(d-m.r<r&&(d<m.r+20||abs(angd(atan2(dx,dz),P.h))<half))if(hurtMob(m,DEF.atk*mul,o))n++}if(n){stopT=max(stopT,o.stop??.03);shake=max(shake,o.shake??0)}return n}
function player(dt){
 if(P.dead)return
 let [mx,mz]=moveDir(),ml=hypot(mx,mz),sp=DEF.speed*(1+.08*BL0('spd'))*(P.sand?.55:clock-run.combatT>2.5&&room.type==='field'?1.4:1),ox=P.x,oz=P.z,A=P.act
 if(P.dash>0){P.dash-=dt;P.x+=P.dx*dt;P.z+=P.dz*dt;if(P.dash<=0){P.vx=P.dx*.25;P.vz=P.dz*.25;if(has('dash')){fxRing(P.x,P.z,150,'#ffb03a',.35);puff(P.x,30,P.z,'#ffb03a',18,300);for(const m of [...mobs])if(hypot(m.x-P.x,m.z-P.z)<150+m.r)hurtMob(m,DEF.atk*(.8+.8*BL0('dash')));sfx('boom')}}}
 else{
  let ctl=A?(A.k==='V'?.55:clock>=A.free?.8:0):1,k=1-Math.exp(-dt*(A&&!ctl?7:16));P.vx+=(mx*sp*ctl-P.vx)*k;P.vz+=(mz*sp*ctl-P.vz)*k
  if(A&&A.k==='Q'&&clock-A.t0<.26){P.vx=sin(P.h)*1150;P.vz=cos(P.h)*1150}
  P.x+=P.vx*dt;P.z+=P.vz*dt;if(!A&&ml>.15)P.h+=angd(atan2(mx,mz),P.h)*min(1,dt*18);P.stride+=hypot(P.vx,P.vz)*dt*.034}
 if(A){let u=clock-A.t0
  if(A.k==='G'&&!A.done&&u>=A.at){A.done=1;castG(A.s)}
  else if(A.k==='Z'&&!A.done&&u>=A.at&&SHOOT){A.done=1;shootZ(A.i)}
  else if(A.k==='Z'&&!A.done&&u>=A.at){A.done=1;let i=A.i,r=[118,118,140,175][i],a=dirA(sin(P.h),cos(P.h));slash(P.x,P.z,a,r+26,(LINK&&LINK.col?[LINK.col,LINK.col,LINK.col,LINK.col]:['#ff8ac0','#c88aff','#ff8ac0','#ff5a8a'])[i],i===3?.28:.18,i===3?1.7:1.1);hitArc(r,i===3?1.75:1.15,[1,1,1.2,2.1][i]*(A.mul||1),{k:i===3?620:220,stop:i===3?.05:.03,shake:0})}
  else if(A.k==='V'&&!A.done&&u>=A.at){A.done=1;let n=5+BL0('multi');for(let i=0;i<n;i++)moon(P.h+(i-(n-1)/2)*.17,.85)}
  else if(A.k==='Q'&&u<.3){for(const m of [...mobs])if(abs(m.y-P.y)<70&&m.hp>0&&!A.seen.has(m)&&hypot(m.x-P.x,m.z-P.z)<m.r+72){A.seen.add(m);if(hurtMob(m,DEF.atk*2.3,{k:120}))stopT=max(stopT,.035)}if(!A.tr||clock-A.tr>.05){A.tr=clock;lit(P.x,P.z,'#a05aff',1000,.3)}}
  else if(A.k==='Q'&&!A.done){A.done=1;A.sk.live=0;let nx=cos(P.h),nz=-sin(P.h);slash(P.x,P.z,dirA(sin(P.h),cos(P.h)),150,'#a05aff',.24,1.7);for(const s of [-1,0,1])bolt(A.x0+nx*s*34,A.z0+nz*s*34,P.x+nx*s*34,P.z+nz*s*34,s?'#a86aff':'#ffffff',.42+rnd()*.25,s?9:6);let L=hypot(P.x-A.x0,P.z-A.z0);for(let i=0;i<L/9;i++){let k=rnd();spark(A.x0+(P.x-A.x0)*k+nx*(rnd()-.5)*80,30+rnd()*30,A.z0+(P.z-A.z0)*k+nz*(rnd()-.5)*80,rnd()<.4?'#ffffff':'#b07aff',0,0)}}
  else if(A.k==='E'&&A.n<4&&u>=A.at+A.n*.12){let i=A.n++;slash(P.x+sin(P.h)*50,P.z+cos(P.h)*50,dirA(sin(P.h),cos(P.h))+(i%2?.7:-.7),170,i===3?'#ff3a6a':'#c86aff',.24,1.5);hitArc(165,1.6,i===3?4:1.9,{k:i===3?500:0,crit:.25,stop:i===3?.11:.045,shake:i===3?16:6});let q=P.h+(i%2?.8:-.8);bolt(P.x+sin(q)*-40,P.z+cos(q)*-40,P.x+sin(q)*260,P.z+cos(q)*260,i===3?'#ff3a6a':'#c86aff',.3,i===3?16:9);if(i===3){wflash=.14;punch=1;fxRing(P.x+sin(P.h)*80,P.z+cos(P.h)*80,230,'#ff3a6a',.4)}}
  if(u>=A.len)P.act=null}
 let Q=P.queue;if(Q){if(clock>Q.t)P.queue=null;else if(P.dash<=0&&(!P.act||clock>=P.act.free))start(Q.k,Q.byMouse)}
 if(!P.queue&&P.dash<=0&&(!P.act||clock>=P.act.free)){if(hold.V&&clock>=skillReadyAt('V'))start('V');else if(hold.Z&&clock>=(P.normalReady||0))start('Z',hold.Z==='m')}
 push(P,20);{let nx=P.x,nz=P.z;if(P.warp)P.warp=0;else{P.x=ox;P.z=oz;tryMove(P,nx,nz,P.dash>0?2:1);if(gy(P.x,P.z)>gy(ox,oz)+40){P.y=max(P.y,gy(P.x,P.z)-20);puff(P.x,6,P.z,'#ffffff',8,140)}}let h=gy(P.x,P.z);if(P.y>h+3){P.vy-=1500*dt;P.y=max(h,P.y+P.vy*dt);if(P.y===h){if(P.vy<-300){puff(P.x,8,P.z,'#ffffff',8,150);sfx('thud')}P.vy=0}}else{P.y+=(h-P.y)*min(1,dt*22);P.vy=0}}
 for(let i=orbs.length-1;i>=0;i--){let o=orbs[i],d=hypot(o.x-P.x,o.z-P.z);if(d<170){o.x+=(P.x-o.x)*min(1,dt*7);o.z+=(P.z-o.z)*min(1,dt*7)}o.m.position.set(o.x,22+gy(o.x,o.z)+sin(clock*5+i)*5,o.z);if(d<44){P.hp=min(DEF.hp,P.hp+80);nums.push({x:P.x,y:140,z:P.z,n:'+80',t:clock,heal:1});kill(o.m);orbs.splice(i,1);sfx('heal')}else if(clock-o.t>12){kill(o.m);orbs.splice(i,1)}}}
function push(o,r){for(const b of blocks){let dx=o.x-b.x,dz=o.z-b.z,d=hypot(dx,dz)||1,q=b.r+r-d;if(q>0){o.x+=dx/d*q;o.z+=dz/d*q}}}
function heroPose(t){let wk=AK(hero.wk),rest=AN_REST[wk]||{},A=P.act
 if(P.dead)return pz({lean:-1.2,aR:-2.6,aL:-2.6,zR:.9,zL:.9,lR:-.5,lL:-.3,y:-14})
 if(P.dash>0)return pz({aR:-1.4,aL:-1.4,lR:-1.35,lL:-1.35,lean:.7,hx:.3,gw:-1.2,gl:-1.2,tail:1})
 if(P.vy<-120)return pz({aR:-2.2,aL:-2.2,zR:.8,zL:.8,lR:-.6,lL:.4,lean:.1,tail:.8});let k=min(1,hypot(P.vx,P.vz)/DEF.speed),s=sin(P.stride),b=sin(t*2.6),B=lp(pz({...rest,y:b*.5,aL:(rest.aL??A0.aL)+b*.05,tail:sin(t*1.7)*.3}),pz({...rest,lR:-s,lL:s,aR:rest.zR?(rest.aR??-.35)+.14*s:.75*s-.35,aL:rest.zL?(rest.aL??-.35)-.14*s:-.75*s-.35,zR:max(.22,rest.zR||0),zL:max(.22,rest.zL||0),lean:.26,y:abs(cos(P.stride))*5,hx:-.12,tw:s*.12,tail:.35}),A?0:k)
 if(A){let u=clamp((clock-A.t0)/A.len),S=A.k==='Z'?SETS_A[wk][A.i]:A.k==='V'||A.k==='G'?CS:A.k==='Q'?SETS_A[wk][2]:SETS_A[wk][clamp(A.n-1,0,3)];if(A.k==='E')u=clamp(((clock-A.t0-A.at)%.12)/.12)*.6+.1
  let K=kf(S,u);K.gw=wrapA(K.gw,B.gw);K.gl=wrapA(K.gl,B.gl);let w=u<.12?ease(u/.12):u>.75?1-ease((u-.75)/.25):1;B=lp(B,K,w)}
 if(P.inv-clock>.5&&!A)B=lp(B,pz({lean:-.36,aR:-1.6,aL:-1.8,zR:.9,zL:.9,hx:-.25}),.7)
 return B}
// ---------- 結算 ----------
function finish(win){if(ended)return;ended=true;run.win=win;run.endT=clock;running=false;hold={};keys={};let t=round(clock-run.t0),f=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');$('title').textContent=CF.mode==='boss'?(win?'挑戰成功！':'挑戰失敗…'):CF.mode==='quick'?(win?'探險完成！':'探險結束'):win?'遠征成功！':'遠征失敗…';$('info').innerHTML='時間 '+f(t)+'　遠征等級 '+run.lv+'　擊敗 '+run.kills+' 隻<br>事件 '+run.events+' 次　精英 '+run.elites+' 隻'+(CF.mode==='quick'?'':'　星印 '+run.seal.length+' / '+CF.n)+'　寶箱 '+run.open.length+' / '+WORLD.chests.length+(win&&CF.mode!=='quick'?'　首領戰 '+f(clock-run.bossT):'')+'<br>祝福：'+(BLESS.filter(b=>BL0(b.k)).map(b=>b.n+'×'+BL0(b.k)).join('、')||'無')+'<br>遺物：'+(run.rl.map(k=>RELIC.find(r=>r.k===k)).map(r=>r.ic+r.n).join('、')||'無');$('go').textContent=LINK?'回主城領獎勵':'再玩一次';$('quit').hidden=true;show('sheet')}
function show(id){for(const k of ['sheet','bless'])$(k).hidden=k!==id;$('hudui').style.visibility=id==='sheet'?'hidden':'visible'}
// ---------- 每幀 ----------
function step(dt){
 if(stopT>0){stopT-=dt;if(!(CF.mode==='field'||CF.mode==='town'))return;stopT=0}
 clock+=dt
 for(const q of timers)if(clock>=q.t){q.done=1;if(q.r===room)q.f()}timers=timers.filter(q=>!q.done)
 player(dt);world(dt);gTick(dt);dots();netTick();fieldTick()
 for(const m of [...mobs]){if(m.hp<=0||!mobs.includes(m))continue;let ox=m.x,oz=m.z;if(NET&&!NET.isHost&&m.nid!=null){netMob(m,dt);continue}mobAI(m,dt)
  if(m.slide){let u=min(1,(clock-m.slide.t0)/.14);m.x=m.slide.x0+(m.slide.tx-m.slide.x0)*u;m.z=m.slide.z0+(m.slide.tz-m.slide.z0)*u;if(u>=1)m.slide=null}
  if(!m.boss)for(const o of mobs)if(o!==m&&o.hp>0&&abs(o.x-m.x)<130){let dx=m.x-o.x,dz=m.z-o.z,d=hypot(dx,dz)||1,q=(m.r+o.r)*.9-d;if(q>0){m.x+=dx/d*q*.3;m.z+=dz/d*q*.3}}
  if(!m.boss&&!m.fly)push(m,m.r*.6);{let nx=m.x,nz=m.z;m.x=ox;m.z=oz;if(m.gx!==ox||m.gz!==oz||nx!==ox||nz!==oz)tryMove(m,nx,nz,false,m.boss?40:8);m.y+=(gy(m.x,m.z)-m.y)*min(1,dt*16)}}
 mobs=mobs.filter(m=>{if(m.hp>0)return true;rmMob(m);return false})
 // 預警時間到
 for(const o of warns){let u=clamp((clock-o.t0)/(o.hit-o.t0));if(o.fill){if(o.k==='rect')o.fill.scale.set(u||.001,1,1);else o.fill.scale.setScalar(u||.001)}o.base.material.opacity=(o.k==='ring'?.2:.14)+.12*u+.06*sin(clock*22)
  if(o.own&&o.own.hp<=0){o.gone=1;continue}
  if(clock>=o.hit){o.gone=1;if(!P.dead&&inWarn(o,P.x,P.z)){if(P.dash>0||P.inv>clock){if(P.dash>0&&!o.dg){nums.push({x:P.x,y:150,z:P.z,n:'閃避',t:clock,heal:1})}}else hurtMe(o.dmg,o.x,o.z)}
   if(o.k==='circle'||o.k==='ring'){fxRing(o.x,o.z,o.r,o.col,.32);puff(o.x,20,o.z,o.star?'#d8a8ff':'#ffd0a0',o.big?30:12,o.big?460:240)}else if(o.k==='rect')for(let i=1;i<6;i++)puff(o.x+cos(o.a)*o.len*i/6,20,o.z-sin(o.a)*o.len*i/6,'#ffc0d0',4,180);if(o.big||o.k==='rect')shake=max(shake,o.big?13:6);sfx(o.big?'boom':'thud');if(o.then)o.then()}}
 warns=warns.filter(o=>{if(!o.gone)return true;dropWarn(o);return false})
 // 投射物
 for(const s of shots){s.x+=s.vx*dt;s.z+=s.vz*dt;s.m.position.x=s.x;s.m.position.z=s.z;{let h=hAt(s.x,s.z);if(h-s.gh>40)s.end=0;else if(h===h&&abs(h-s.gh)<30){s.gh=h}s.m.position.y+=(s.gh+46-s.m.position.y)*min(1,dt*12)}
  if(s.foe){if(hypot(s.x-P.x,s.z-P.z)<s.r+18&&!P.dead&&abs(s.gh-P.y)<60){if(P.dash>0)continue;hurtMe(s.dmg,s.x-s.vx,s.z-s.vz);s.end=0}}
  else for(const m of [...mobs])if(m.hp>0&&!s.seen.has(m)&&abs(m.y-s.gh)<60&&hypot(m.x-s.x,m.z-s.z)<m.r+s.r){s.seen.add(m);hurtMob(m,DEF.atk*s.mul,{x:s.x-s.vx,z:s.z-s.vz,k:120,one:1});s.mul*=.75;if(--s.pierce<=0)s.end=0}
  if(!s.foe)s.m.material.opacity=clamp((s.end-clock)*6,0,.95)
  for(const b of blocks)if(hypot(s.x-b.x,s.z-b.z)<b.r)s.end=0
  }
 shots=shots.filter(s=>{if(clock<s.end)return true;kill(s.m);return false})
 // 花叢
 for(const b of bushes){if(hypot(b.x-P.x,b.z-P.z)>900&&!b.charge)continue;if(!b.charge&&clock>b.next){b.charge=clock+1.3;b.ring=flat(new T.RingGeometry(b.r-6,b.r,48),'#7ae84a',.95,b.x,b.z);b.disc=flat(new T.CircleGeometry(b.r,40),'#b8ff8a',.3,b.x,b.z)}
  if(b.charge){b.disc.scale.setScalar(clamp(1-(b.charge-clock)/1.3)||.001);if(clock>=b.charge){b.charge=0;b.next=clock+5.5+rnd()*3;kill(b.ring);kill(b.disc);b.ring=b.disc=null;let n=0;for(const m of mobs)if(m.hp>0&&!m.boss&&hypot(m.x-b.x,m.z-b.z)<b.r+m.r*.4){m.daze=clock+(m.elite?1.2:2.2);n++;if(m.act){m.act=null;m.hop=0;for(const o of warns)if(o.own===m)o.gone=1}}
    if(hypot(P.x-b.x,P.z-b.z)<b.r){P.buff=clock+5;nums.push({x:P.x,y:160,z:P.z,n:'亢奮！傷害 +20%',t:clock,heal:1})}if(n)nums.push({x:b.x,y:130,z:b.z,n:n+' 隻暈了',t:clock,c:1});puff(b.x,50,b.z,'#d8ffb0',26,300);puff(b.x,50,b.z,'#e0b8ff',14,240);sfx('pop')}}}
 warns=warns.filter(o=>{if(!o.gone)return true;dropWarn(o);return false})
 shake*=Math.exp(-dt*9);punch*=Math.exp(-dt*11);wflash=max(0,wflash-dt*2.6)}
// 機關：岩漿燙、流沙慢、輸送帶推、火山噴發；傳送石靠近就點亮
function hazards(dt){for(const q of WORLD.hz){let dx=P.x-q.x,dz=P.z-q.z;if(abs(dx)>700||abs(dz)>700||abs(P.y)>25||P.dead)continue
  if(q.k==='belt'){let u=dx*cos(q.d)+dz*sin(q.d),v=-dx*sin(q.d)+dz*cos(q.d);if(abs(u)<q.l/2&&abs(v)<q.w/2)tryMove(P,P.x+cos(q.d)*190*dt,P.z+sin(q.d)*190*dt,1)}
  else if(P.dash<=0&&hypot(dx,dz)<q.r*.92){if(q.k==='sand'){P.sand=1;if(rnd()<.1)puff(P.x,6,P.z,'#e8c888',2,60)}else hurtMe(70,q.x,q.z)}}
 for(const s of WORLD.stones)if(!run.warp[s.k]&&hypot(P.x-s.x,P.z-s.z)<260){run.warp[s.k]=1;say(ZONE[s.k].n+'傳送石點亮了！',2.4,'#a8e8ff');fxRing(s.x,s.z,200,'#6ad0ff',.6);sfx('clear')}
 let z=zoneAt(P.x,P.z);if(z!==run.zone){run.zone=z;if(ZONE[z].st&&clock-run.t0>2)say(ZONE[z].n+'　'+'★'.repeat(ZONE[z].st),2,'#ffe9b0')}
 if(z==='v'&&clock>run.volT){if(run.volT){shake=max(shake,8);sfx('boom');for(let i=0;i<5;i++){let a=rnd()*TAU,r=i?110+rnd()*300:0;warn({k:'circle',x:P.x+cos(a)*r,z:P.z+sin(a)*r,r:82,hit:clock+1.25+i*.08,dmg:88*CF.C.dmg,col:CF.TH.v.erupt})}}run.volT=clock+7.5}}
function world(dt){
 P.sand=0;if(room.type==='field'){nests();guards();events(dt);hazards(dt);modTick();let L=left();for(const w of [120,60,10])if(L<=w&&!run.warned[w]){run.warned[w]=1;say(CF.mode==='quick'?'快速探險還剩 '+(w>=60?w/60+' 分鐘':'10 秒'):w>=60?'還剩 '+w/60+' 分鐘就要打首領！':'10 秒後傳送！',2.4,'#ffb0b0');sfx('door')}if(L<=0&&!P.dead)return CF.mode==='quick'?finish(false):toBoss(false)}
 run.fires=run.fires.filter(f=>{if(clock>f.until){kill(f.m);return false}f.m.material.opacity=.32+.16*sin(clock*14+f.x);if(rnd()<.12)puff(f.x+(rnd()-.5)*80,10,f.z+(rnd()-.5)*80,'#ffa03a',1,60);if(clock>f.t+.5&&clock>f.next&&hypot(f.x-P.x,f.z-P.z)<62&&abs(gy(f.x,f.z)-P.y)<40){f.next=clock+.7;hurtMe(f.dmg,f.x,f.z)}return true})
 if(R1('heart')&&clock>(run.heartT||0)){run.heartT=clock+15;if(P.hp<DEF.hp){P.hp=min(DEF.hp,P.hp+DEF.hp*.12);nums.push({x:P.x,y:150,z:P.z,n:'貓咪之心',t:clock,heal:1})}}
 if(room.type==='field'&&hypot(P.x,P.z)<560&&P.hp<DEF.hp)P.hp=min(DEF.hp,P.hp+DEF.hp*.05*dt)
 if(run.q.length&&clock>(run.qT||0)&&!P.dead&&P.dash<=0&&!P.act&&P.vy===0){run.qT=clock+.35;choose(run.q.shift())}}
const ghostM=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.28,depthWrite:false,roughness:.8})
function ghosts(){for(const g of WORLD.ghosts){let dz=g.z-P.z,on=dz>10&&dz<60+g.h*1.15&&abs(g.x-P.x)<70+g.h*.18&&g.y+g.h>P.y+40?1:0;if(on!==g.on){g.on=on;g.g.traverse(o=>{if(o.isMesh){o.userData.m??=o.material;o.material=on?ghostM:o.userData.m}})}}}
const camV=new T.Vector3
function view(dt,t){
 let cfg=skillFXPrefs(),port=H>W,D=(port?1.95:TOUCH?1.24:1.34)*(1-punch*.045*(cfg.shake?(cfg.mode==='full'?1:cfg.mode==='comfort'?.30:0):0))*(room.type==='boss'?1.14:1),lk=1-Math.exp(-dt*7);camX+=(P.x+sin(P.h)*40-camX)*lk;camZ+=(P.z+cos(P.h)*30-camZ)*lk;camY+=(P.y-camY)*(1-Math.exp(-dt*5));if(room.type==='boss'&&boss&&boss.hp>0){let k=min(1,dt*3);camX+=((P.x+boss.x)/2-camX)*k;camZ+=((P.z*1.3+boss.z*.7)/2-camZ)*k}
 let sh=skillFXCamera(cfg),sx=(rnd()-.5)*sh*2,sy=(rnd()-.5)*sh*2;cam.position.set(camX+sx,camY+980*D+sy,camZ+900*D);cam.lookAt(camX+sx,camY+30+sy,camZ-20)
 {let q=22,ax=round(camX/q)*q,az=round(camZ/q)*q;sun.position.set(ax-900,1750,az-420);sun.target.position.set(ax,0,az)}
 {let b=room.type==='boss'?1:0;if(b!==view.b){view.b=b;hemi.color.set(b?'#c8b8ff':'#e8f4ff');hemi.groundColor.set(b?'#6a5aa0':'#8a9a60');hemi.intensity=b?1:1.25;sun.color.set(b?'#e8d4ff':'#ffe8c0');sun.intensity=b?1.7:2.6;WORLD.sea.material.color.set(b?'#3a4aa8':'#1f9cb4');scene.background=new T.Color(b?'#2a3a88':'#1f9cb4')}}
 {let z=room.type==='boss'?'b':run?run.zone||'c':'c',L={v:['#ffd0b8','#8a5040',1.05,'#ffb088',2.2],d:['#fff4e0','#c0a060',1.25,'#ffe2b0',2.8],f:['#e8f0f8','#8a9298',1.2,'#fff0d8',2.4]}[z]||['#e8f4ff','#8a9a60',1.25,'#ffe8c0',2.6];if(z!=='b'){let k=min(1,dt*1.5),C=view.c??=new T.Color;hemi.color.lerp(C.set(L[0]),k);hemi.groundColor.lerp(C.set(L[1]),k);hemi.intensity+=(L[2]-hemi.intensity)*k;sun.color.lerp(C.set(L[3]),k);sun.intensity+=(L[4]-sun.intensity)*k}}
 if(running)for(const t of WORLD.belts)t.offset.x=-(clock*1.7)%1;for(const s of WORLD.stones){s.m.rotation.y=t*1.2;s.m.position.y=84+sin(t*2)*5;s.m.material.emissiveIntensity=run&&run.warp[s.k]?1.1:.15}
 for(const q of WORLD.hz)if(q.m)q.m.material.opacity=.3+.15*sin(t*2+q.x)
 ghosts()
 // 玩家
 netView(t,dt);townView(t);hero.root.visible=true;poseCat(hero,heroPose(t),1,P.x,P.y,1.28,P.z);hero.yaw.rotation.y=P.h+(P.act?0:0);hero.spin.rotation.x=P.dash>0?TAU*(1-P.dash/.27):0
 hero.root.visible=!(P.inv>clock&&!P.act&&P.dash<=0&&!P.dead&&Math.floor(clock*18)%2)
 if(hero.blink)hero.blink(t%3.7>3.55)
 for(const m of mobs){let b=clamp((clock-m.born)*4),mv=clock-(m.mv||0)<.1,dz=m.daze>clock||m.frz>clock,hop=(m.hop||0)+(m.fly?m.fly+sin(t*4+m.ph)*8:mv?abs(sin(t*9+m.ph))*(m.boss?7:12):0),q=clock-m.hit<.12?1-(clock-m.hit)/.12:0,wd=m.act&&m.act.hit>clock?clamp((clock-m.act.t0)/(m.act.hit-m.act.t0)):m.windE>clock?clamp((clock-m.wind)/(m.windE-m.wind)):0
  m.g.position.set(m.x,hop+m.y,m.z);m.g.visible=abs(m.x-camX)<1500&&abs(m.z-camZ)<1300;m.g.rotation.set(-.22*wd,m.h+(dz?sin(clock*9)*.3:0),dz?sin(clock*7)*.18:mv?sin(t*9+m.ph)*.06:0);let s=m.s*b;m.g.scale.set(s*(1+q*.14+wd*.06),s*(1-q*.16-(wd&&!m.hop?wd*.08:0)),s*(1+q*.14+wd*.06))
  for(const M of m.mats){M.emissive.set(q?'#ffffff':dz?'#7a5aff':m.boss&&m.ph2?'#4a0a3a':'#000000');M.emissiveIntensity=q?(m.boss?.16:.7)*q*(cfg.mode==='full'?1:cfg.mode==='comfort'?.56:.35):dz?.45:m.boss?.6:0}}
 for(const f of fx){let u=clamp((clock-f.t)/f.life);f.m.material.opacity=f.o*clamp((1-u)*1.4);if(f.upd)f.upd(u);if(!f.raw&&!f.upd)f.m.scale.setScalar(1-f.grow*.5+f.grow*.5*ease(clamp(u*1.6)))}
 for(const d of dyn)d.l.intensity=d.p*clamp(1-(clock-d.t)/d.life)
 fx=fx.filter(f=>{if(clock-f.t<f.life)return true;kill(f.m);return false})
 parts=parts.filter(p=>clock-p.t<p.life);let i=0;for(const p of parts){let pa=p.skillSide?skillFXAlpha(cfg,p.skillSide):1;if(pa<=0||i>=PN)continue;p.b??=gy(p.x,p.z);let a=clock-p.t,q=a/p.life,k=p.ball?min(1,(1-q)*3):1-q,py=p.y+p.vy*a-(p.air?70:460)*a*a;if(p.ball&&py<p.s)py=p.s+abs(sin((a-.5)*9))*10*(1-q);let e=p.air?1-a*.75:1-a*.45;let ps=p.s*k*Math.sqrt(pa);pM.makeScale(ps,ps,ps);pM.setPosition(p.x+p.vx*a*e,p.b+max(3,py),p.z+p.vz*a*e);pMesh.setMatrixAt(i,pM);pCol.set(p.c).multiplyScalar((p.g||1.2)*(p.skillSide?skillFXGlow(cfg):1));pMesh.setColorAt(i,pCol);i++}pMesh.count=i;pMesh.instanceMatrix.needsUpdate=true;pMesh.instanceColor.needsUpdate=true
 if(room&&rnd()<.25&&parts.length<PN*.6)parts.push({x:camX+(rnd()-.5)*1500,y:20+rnd()*120,z:camZ+(rnd()-.5)*900,vx:(rnd()-.5)*30,vz:(rnd()-.5)*30,vy:18,t:clock,life:1.4+rnd(),s:3,c:room.type==='boss'?'#c8b0ff':'#fff6b0',g:1.5,air:1})
 skillFXRender(()=>BL.draw(skillFXScreen(cfg)),cfg);overlay(t)}
function proj(x,y,z){camV.set(x,y,z).project(cam);return [(camV.x+1)*W/2,(1-camV.y)*H/2]}
const FONT='"Zen Maru Gothic","PingFang TC","Microsoft JhengHei","Noto Sans TC","Noto Sans CJK TC",sans-serif'
function label(s,x,y,sz,c,o='#3a2430',lw=4){g2.font='900 '+sz+'px '+FONT;g2.textAlign='center';g2.textBaseline='middle';g2.lineJoin='round';g2.lineWidth=lw;g2.strokeStyle=o;g2.strokeText(s,x,y);g2.fillStyle=c;g2.fillText(s,x,y)}
function overlay(t){g2.clearRect(0,0,W,H);let U=max(.6,min(W,H*1.78)/1280)
 for(const m of mobs){if(m.boss||NET?.field&&!m.g.visible)continue;let [x,y]=proj(m.x,m.y+(m.elite?190:m.fly?150:118)+(m.hop||0)*.6,m.z),w=(m.elite?110:52)*U,h=6*U+1;if(m.hp<m.max||m.elite){g2.fillStyle='#3a2430';g2.beginPath();g2.roundRect(x-w/2-2,y-h/2-2,w+4,h+4,h);g2.fill();g2.fillStyle=m.elite?'#ffb03a':'#ff6a7a';g2.beginPath();g2.roundRect(x-w/2,y-h/2,max(h,w*clamp(m.hp/m.max)),h,h/2);g2.fill()}
  if(m.elite)label((m.guard?'島主 ':'')+m.name,x,y-18*U,(m.guard?20:16)*U+2,m.guard?'#ffe27a':'#fff',m.guard?'#7a2a1a':(AFF[m.aff]?.[1]||'#82563c'),5);else if(m.thief)label('寶箱兔 '+Math.ceil(run.ev?max(0,run.ev.end-clock):0)+' 秒',x,y-15*U,16*U+2,'#ffe27a','#5a3a1a',5);if(m.see>clock-.6)label('!',x,y-22*U,30*U,'#ffe27a','#5a3a1a',5);if(m.daze>clock)label('暈',x,y-34*U,17*U+2,'#e0c8ff','#4a2a7a')
  if(m.act&&m.act.hit>clock&&!m.heal)label('!',x,y-(m.elite?42:18)*U,26*U,'#fff59e','#ba2329',5)}
 for(const c of WORLD.chestM)if(c.g.visible&&hypot(c.x-P.x,c.z-P.z)<700&&room.type==='field'){let [x,y]=proj(c.x,gy(c.x,c.z)+90+sin(t*3)*6,c.z);label('寶箱',x,y,15*U+1,'#ffe27a','#5a3a1a',4)}
 if(room.type==='field'){for(const s of WORLD.stones)if(hypot(s.x-P.x,s.z-P.z)<600){let [x,y]=proj(s.x,150,s.z);label('傳送石',x,y,17*U+1,'#d8f4ff','#1a5a8a',5)}
  for(const [x0,y0,z0,s,c] of [[0,150,-60,'遺物祭壇','#c8b8ff'],[-100,150,-540,CF.C.seat,'#e0a8ff']].filter(q=>CF.mode!=='town'&&CF.mode!=='field'&&(CF.mode!=='quick'||q[3]==='遺物祭壇')))if(hypot(x0-P.x,z0-P.z)<800){let [x,y]=proj(x0,y0,z0);label(s,x,y,20*U+1,'#fff',c==='#c8b8ff'?'#5a4a9a':'#7a2aa0',5)}
  let e=run.ev;if(e){let [x,y]=proj(e.x,gy(e.x,e.z)+(e.k==='ring'?60:150),e.z),d=hypot(e.x-P.x,e.z-P.z),mx=70*U,my=90*U;if(e.k==='ring'&&d<900)label(e.n>0?'還要撐 '+Math.ceil(e.need-e.n)+' 秒':'站進光圈 '+Math.ceil(e.end-clock),x,y-(d<200?130*U:0),24*U,'#fff4c0','#7a5a0a',6)
   if(x<mx||x>W-mx||y<my||y>H-my){let a=atan2(y-H/2,x-W/2),k=min((W/2-mx)/abs(cos(a)||1e-6),(H/2-my*1.2)/abs(sin(a)||1e-6)),X=W/2+cos(a)*k,Y=H/2+sin(a)*k;g2.save();g2.translate(X,Y);g2.rotate(a);g2.fillStyle=e.c;g2.strokeStyle='#3a2430';g2.lineWidth=4*U;g2.lineJoin='round';g2.beginPath();g2.moveTo(26*U,0);g2.lineTo(-12*U,18*U);g2.lineTo(-4*U,0);g2.lineTo(-12*U,-18*U);g2.closePath();g2.stroke();g2.fill();g2.restore();label(e.label+' '+Math.ceil(e.end-clock)+'秒',X-cos(a)*46*U,Y-sin(a)*36*U,16*U+1,'#fff','#3a2430',5)}}}
 netLabels(U);townLabels(U);fieldLabels(U);{let n=near();if(n){let [a,b]=proj(P.x,P.y+185,P.z);label((TOUCH?'':'F　')+n.t,a,b,19*U+1,'#fff','#3a2430',5)}}
 nums=nums.filter(n=>clock-n.t<.8);for(const n of nums){n.b??=gy(n.x,n.z);let a=clock-n.t;if(a<0)continue;let [x,y]=proj(n.x,n.b+n.y+(n.st?0:a*70),n.z),k=a<.09?1.7-a*7.8:1;if(n.st)y-=(n.st*29-22+max(0,a-.5)*60)*U;g2.globalAlpha=clamp((.8-a)*4);label(String(n.n),x,y,(n.pr?19:n.c?31:n.me?26:21)*U*k,n.pr?'#bfe8ff':n.me?'#ff6a6a':n.heal?'#8affb0':n.c===true?'#ff8a2a':n.c?'#ffe27a':'#ffffff',n.pr?'#1a3a5a':n.me?'#4a0a1a':n.c===true?'#6a1000':'#2a1a34',(n.c===true?7:5)*U)}g2.globalAlpha=1
 if(msgT>clock)label(msg,W/2,H*(TOUCH?.3:.26),30*U,msgC,'#3a2450',8*U)
 // HUD
 $('hpb').style.width=P.hp/DEF.hp*100+'%';$('hpt').textContent=round(P.hp)+' / '+DEF.hp;$('bossbar').hidden=!(room.type==='boss'&&boss&&boss.hp>0);if(boss){$('bb').style.width=clamp(boss.hp/boss.max)*100+'%'}
 let L=left(),z=ZONE[zoneAt(P.x,P.z)].n+(P.y>60?'・高地':P.y<-40?'・海灘':'');$('tm').textContent=room.type==='boss'?'首領戰':Math.floor(L/60)+':'+String(Math.floor(L%60)).padStart(2,'0');$('tm').style.color=room.type!=='boss'&&L<60?'#d8303a':'';$('zone').textContent=room.type==='boss'?CF.C.seat:z
 $('xpb').style.width=clamp(run.xp/need())*100+'%';$('lv').textContent='遠征 Lv.'+run.lv;$('sh').textContent='星屑 '+run.shards+(CF.mode==='quick'?'':'　星印 '+run.seal.length+'/'+CF.n)+'　羽毛 '+run.lives
 $('bU').hidden=!(TOUCH&&near());if(near()&&TOUCH)$('bU').textContent=near().t
 minimap(t)
 for(const k of ['V','Q','E','X','H']){let b=$('b'+k),skill='VQE'.includes(k),L=(skill?skillReadyAt(k):P.cd[k])-clock,full=skill?Math.max(.3,P.skillCD?.[tempoSkillKey(k)]?.total||SK[k].cd||.3):k==='X'?rollTempo():SK.H.cd;b.style.setProperty('--c',L>0?clamp(L/full)*360+'deg':'0deg');b.querySelector('em').textContent=k==='H'?run.pots:L>.05?L.toFixed(L<1?1:0):''}}
function ui(){$('blist').textContent=BLESS.filter(b=>BL0(b.k)).map(b=>b.n+(BL0(b.k)>1?BL0(b.k):'')).join('・');$('rel').textContent=run.rl.map(k=>RELIC.find(r=>r.k===k).ic).join(' ');$('rel').hidden=!run.rl.length}
const mini=$('mini'),mg=mini.getContext('2d');let mT=0
function minimap(t){if(t-mT<.1&&t>mT)return;mT=t;mg.drawImage(WORLD.map,0,0);const dot=(x,z,r)=>{if(!Number.isFinite(x)||!Number.isFinite(z))return;let [a,b]=mp(x,z);mg.fillStyle='#fff';mg.beginPath();mg.arc(a,b,r+2,0,TAU);mg.fill();mg.fillStyle='#e8283a';mg.beginPath();mg.arc(a,b,r,0,TAU);mg.fill()}
 if(NET){let now=netNow();for(const q of Object.values(NET.peers))if(now-q.rt<=6000&&q.s)dot(q.x,q.z,8)}dot(P.x,P.z,11)}
// ---------- 音效（簡單合成） ----------
let ac=null,mute=false,noise=null,sfxVolume=1,sfxGain=null,sfxGainCtx=null,sharedAudio=false,sceneAudioActive=true
function isleAudioWake(gesture=false){
 try{if(parent!==window&&typeof parent.gameAudioUnlock==='function'){let C=parent.gameAudioUnlock(gesture);if(C){ac=C;sharedAudio=true;return C}}}catch{}
 try{if(!ac||ac.state==='closed'){ac=new (window.AudioContext||window.webkitAudioContext)();sharedAudio=false}if(ac.state!=='running')ac.resume().catch(()=>{});return ac}catch{return null}
}
// Touch skills are accepted on pointerdown, before the previous unlock listener.
let pendingSkillSound=null
function playSkillCast(s,spec){
 if(mute||sfxVolume===0||!sceneAudioActive)return
 const sound={s,spec,until:performance.now()+450}
 pendingSkillSound=sound
 flushSkillSound()
 if(pendingSkillSound){const c=isleAudioWake();if(c&&c.state!=='running')c.resume().then(flushSkillSound).catch(()=>{});else flushSkillSound()}
}
function flushSkillSound(){
 const p=pendingSkillSound
 if(!p)return
 if(performance.now()>p.until||mute||sfxVolume===0||!sceneAudioActive||!running){pendingSkillSound=null;return}
 if(!ac||ac.state!=='running')return
 pendingSkillSound=null
 try{if(window.blueCastSound?.(ac,isleSoundOut(),p.s.i,p.spec,p.s.d.tier))return}catch(e){console.warn('Skill cast audio fallback',e)}
 try{window.roSkill?.(p.s.d)}catch{}
}
function unlockSceneAudio(e){
 const c=isleAudioWake(!!e?.isTrusted)
 if(!c)return
 if(c.state==='running')flushSkillSound()
 else c.resume().then(flushSkillSound).catch(()=>{})
}
for(const ev of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(ev,unlockSceneAudio,{capture:true,passive:true})
// Also cover presses beginning while the context is resuming.

window.addEventListener('pageshow',()=>{if(!document.hidden)isleAudioWake()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)isleAudioWake()})
window.gameAudioActive=v=>{sceneAudioActive=!!v;if(!v)pendingSkillSound=null;if(ac&&sfxGain){let g=sfxGain.gain;g.cancelScheduledValues(ac.currentTime);g.setValueAtTime(sceneAudioActive&&!mute?sfxVolume:0,ac.currentTime)}}

// 島嶼共用主頁 AudioContext，各場景的音效仍經過獨立增益，離開時只斷開自己的增益。
function isleSoundOut(){if(!sfxGain||sfxGainCtx!==ac){sfxGainCtx=ac;sfxGain=ac.createGain();sfxGain.gain.value=mute||!sceneAudioActive?0:sfxVolume;sfxGain.connect(ac.destination)}return sfxGain}
window.gameSoundSet=state=>{
 if(!state)return;let vol=Number(state.volume);if(Number.isFinite(vol))sfxVolume=Math.max(0,Math.min(1,vol));mute=!!state.muted;if(mute||sfxVolume===0)pendingSkillSound=null
 if(ac&&sfxGain&&sfxGainCtx===ac){let g=sfxGain.gain,t=ac.currentTime;g.cancelScheduledValues(t);if(mute||sfxVolume===0||!sceneAudioActive)g.setValueAtTime(0,t);else g.setTargetAtTime(sfxVolume,t,.035)}
 $('snd').textContent=mute?'音效 關':sfxVolume===0?'音效 0%':'音效 開'
}
function thump(big){let t=ac.currentTime;if(!noise){noise=ac.createBuffer(1,ac.sampleRate*.25,ac.sampleRate);let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(rnd()*2-1)*(1-i/d.length)**2}
 let s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type='bandpass';f.frequency.value=big?900:1900;f.Q.value=.7;g.gain.value=big?.32:.17;s.connect(f).connect(g).connect(isleSoundOut());s.start(t)
 let o=ac.createOscillator(),h=ac.createGain();o.frequency.setValueAtTime(big?170:140,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);h.gain.setValueAtTime(big?.34:.2,t);h.gain.exponentialRampToValueAtTime(.001,t+(big?.2:.12));o.connect(h).connect(isleSoundOut());o.start(t);o.stop(t+.22)}
function sfx(k){if(mute||sfxVolume===0||!sceneAudioActive||!ac||ac.state!=='running'&&!ac.startRendering)return;let t=ac.currentTime,D={hit:[220,90,.07,'square',.05],crit:[520,140,.12,'square',.07],swing:[700,260,.07,'triangle',.03],dash:[300,900,.12,'sine',.05],hurt:[180,60,.2,'sawtooth',.08],pop:[420,880,.1,'sine',.06],boom:[110,34,.32,'sawtooth',.1],thud:[150,60,.13,'triangle',.06],heal:[520,1040,.18,'sine',.06],clear:[520,1040,.35,'triangle',.08],door:[260,780,.3,'sine',.07],win:[523,1568,.7,'triangle',.1]}[k];if(!D)return
 if(sfx[k]&&t-sfx[k]<.045)return;sfx[k]=t;if(k==='hit'||k==='crit'||k==='boom')thump(k!=='hit');let o=ac.createOscillator(),g=ac.createGain();o.type=D[3];o.frequency.setValueAtTime(D[0],t);o.frequency.exponentialRampToValueAtTime(D[1],t+D[2]);g.gain.setValueAtTime(D[4],t);g.gain.exponentialRampToValueAtTime(.001,t+D[2]);o.connect(g).connect(isleSoundOut());o.start(t);o.stop(t+D[2])}


// ---------- 職業專屬視覺：依現有技能 ID 及技能型態分派；不改傷害、冷卻、距離或召喚數 ----------
const SCHOOL_GROUPS={"novice":[0,14],"warrior":[5,7,10,15,16,23,24,31,32,33,34,47,48,120,121,122,123,124],"mage":[1,2,8,9,17,18,25,26,35,36,37,38,49,50,125,126,127,128,129],"archer":[3,4,11,19,20,27,28,39,40,41,42,51,52,130,131,132,133,134],"thief":[6,12,13,21,22,29,30,43,44,45,46,53,54,135,136,137,138,139,140],"pirate":[55,56,57,58,59,60,61,62,63,64,65,66,67],"priest":[68,69,70,71,72,73,74,75,76,77,78,79,80],"ninja":[81,82,83,84,85,86,87,88,89,90,91,92,93],"summoner":[94,95,96,97,98,99,100,101,102,103,104,105,106],"necro":[107,108,109,110,111,112,113,114,115,116,117,118,119]},SCHOOL_BY_ID={};for(const [k,ids] of Object.entries(SCHOOL_GROUPS))for(const i of ids)SCHOOL_BY_ID[i]=k
const SCHOOL_COL={novice:['#ffc477','#fff4db'],warrior:['#e8a35c','#fff0bd'],mage:['#9ecbfb','#e6f2ff'],chrono:['#e5bd6d','#fff0bb'],archer:['#91d6a5','#dff8db'],mechanic:['#d8ac65','#fff1c8'],thief:['#a98bd9','#e7c8fa'],pirate:['#e6a66c','#ffe3af'],ninja:['#9dabc6','#e5edf7'],summoner:['#76d9bd','#d3fff0'],necro:['#92cb9b','#d6e9d1']};
function schoolOf(s){let id=s?.i,k=SCHOOL_BY_ID[id];if(k==='priest'||!k)return null;if(id>=125&&id<=129)return 'chrono';if(id>=130&&id<=134)return 'mechanic';return k}
function schoolColors(s,k){let [base,accent]=SCHOOL_COL[k]||SCHOOL_COL.novice;let c=s.col||base;if(k==='mage'&&s.d?.el==='fire')accent='#ffe1b3';if(k==='mage'&&s.d?.el==='ice')accent='#e5fbff';if(k==='thief'&&s.d?.el==='poison')accent='#d9f5a6';return [c,accent]}
function schoolRune(x,k,c){
 const ring=(r,w=2)=>{x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke()},path=(p,w=3,close=false)=>{x.lineWidth=w;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));if(close)x.closePath();x.stroke()},diamond=(r,w=3)=>path([[0,-r],[r*.65,0],[0,r],[-r*.65,0]],w,true);
 x.strokeStyle=c;x.fillStyle=c;
 if(k==='warrior'){for(let i=0;i<7;i++){x.save();x.rotate(i*TAU/7);path([[0,-17],[12,-38],[-4,-59],[12,-80],[4,-117]],i%2?2:4);path([[-4,-59],[-20,-72],[-34,-79]],2);x.restore()}ring(108,2);path([[-27,25],[27,-25]],7);path([[-15,-2],[2,15]],4)}
 else if(k==='mage'){ring(117,3);ring(96,1.6);ring(64,2);for(let i=0;i<6;i++){x.save();x.rotate(i*TAU/6);diamond(37,2);path([[0,-65],[22,-88],[0,-110],[-22,-88]],2,true);x.restore()}diamond(20,2.8)}
 else if(k==='chrono'||k==='mechanic'){ring(118,4);ring(93,2);for(let i=0;i<12;i++){x.save();x.rotate(i*TAU/12);path([[-6,-115],[-6,-103],[6,-103],[6,-115]],2.5);x.restore()}if(k==='chrono'){path([[0,-65],[0,0],[47,25]],5);ring(12,3)}else{ring(46,4);for(let i=0;i<8;i++){x.save();x.rotate(i*TAU/8);path([[-12,-57],[-12,-83],[12,-83],[12,-57]],3);x.restore()}diamond(22,4)}}
 else if(k==='archer'){for(let i=0;i<8;i++){x.save();x.rotate(i*TAU/8);path([[-12,-77],[0,-106],[12,-77]],3);path([[0,-106],[0,-54]],2);x.restore()}ring(70,2);path([[0,-45],[0,45],[-16,23],[0,45],[16,23]],4)}
 else if(k==='thief'||k==='ninja'){for(let i=0;i<4;i++){x.save();x.rotate(i*PI/2);x.lineWidth=4;x.beginPath();x.moveTo(0,-110);x.quadraticCurveTo(85,-76,34,-38);x.quadraticCurveTo(54,-66,0,-110);x.stroke();x.restore()}ring(116,2);diamond(35,3);if(k==='thief'){for(let i=-1;i<=1;i++)path([[i*11-13,17],[i*11+13,-17]],3)}else{diamond(19,2);ring(8,2)}}
 else if(k==='pirate'){ring(113,4);ring(88,2);for(let i=0;i<8;i++){x.save();x.rotate(i*TAU/8);path([[0,-116],[0,-94]],4);x.restore()}path([[0,-58],[0,50]],4);ring(12,4);path([[-38,20],[-38,35],[0,57],[38,35],[38,20]],4);path([[-30,-26],[30,-26]],4)}
 else if(k==='summoner'){ring(115,3);ring(99,1.5);for(let i=0;i<6;i++){x.save();x.rotate(i*TAU/6);x.lineWidth=2.5;x.beginPath();x.moveTo(0,-105);x.quadraticCurveTo(43,-78,0,-43);x.quadraticCurveTo(-43,-78,0,-105);x.stroke();x.restore()}x.beginPath();x.ellipse(0,9,23,19,0,0,TAU);x.fill();for(const [a,b] of [[-25,-13],[-9,-28],[9,-28],[25,-13]]){x.beginPath();x.ellipse(a,b,7,9,0,0,TAU);x.fill()}}
 else if(k==='necro'){ring(116,3);ring(91,1.5);for(let i=0;i<8;i++){x.save();x.rotate(i*TAU/8);path([[0,-111],[7,-97],[0,-84],[-7,-97]],2,true);x.restore()}x.beginPath();x.ellipse(0,-9,34,30,0,0,TAU);x.stroke();path([[-22,12],[-22,34],[22,34],[22,12]],3);for(const a of [-13,13]){x.beginPath();x.ellipse(a,-8,7,10,0,0,TAU);x.fill()}path([[0,4],[-4,13],[4,13]],2,true)}
 else{ring(115,2);x.beginPath();x.ellipse(0,10,29,24,0,0,TAU);x.fill();for(const [a,b] of [[-30,-18],[-10,-37],[10,-37],[30,-18]]){x.beginPath();x.ellipse(a,b,8,12,0,0,TAU);x.fill()}}
}
function schoolSeal(k,c,x,z,r,life=.42){if(fx.length>150)return;let D=decal('school:'+k,c,x,z,r,.72);D.position.y+=1;fx.push({m:D,t:clock,life,o:.72,raw:1,upd(u){D.scale.setScalar(r*2*(.84+.16*ease(u)));D.material.opacity=.75*min(1,u*12,(1-u)*3);if(k==='mage'||k==='chrono'||k==='summoner'||k==='necro')D.rotation.z=u*.6}})}
const schoolRibbonGeo=(()=>{let q=new T.Shape();q.moveTo(-.5,0);q.quadraticCurveTo(-.1,.30,.38,.085);q.lineTo(.5,0);q.lineTo(.38,-.085);q.quadraticCurveTo(-.1,-.30,-.5,0);return new T.ShapeGeometry(q)})();
function schoolTrace(x,z,h,L,w,c,life=.30,y=42){if(fx.length>145)return;let m=new T.Mesh(schoolRibbonGeo,GLOW(c,1.15,.72));m.userData.own=false;m.rotation.set(-PI/2,0,dirA(sin(h),cos(h)));m.position.set(x+sin(h)*L*.5,gy(x,z)+y,z+cos(h)*L*.5);m.scale.set(L,w,1);m.renderOrder=4;scene.add(m);fx.push({m,t:clock,life,o:.72,raw:1,upd(u){m.scale.y=w*(1-u*.8)}})}
function schoolAccent(s,k,x,z,h,r,tier){if(fx.length>140||ULT_FX[s?.i])return;let [c,a]=schoolColors(s,k),mode=skillFXPrefs().mode,simple=mode==='simple',full=mode==='full';
 if(k==='warrior'){schoolSeal(k,c,x,z,r,.40);if(tier>=2&&!simple)slash(x,z,dirA(sin(h),cos(h)),min(r,210),a,.20,1.42);if(full&&tier>=3)schoolTrace(x,z,h,r,56,c)}
 else if(k==='archer'||k==='mechanic'){if(s.d?.t==='field'||s.d?.t==='nova'||s.d?.t==='summon')schoolSeal(k,a,x,z,r,.40);else schoolTrace(x,z,h,min(r*1.6,320),k==='mechanic'?36:26,a,.25)}
 else if(k==='thief'||k==='ninja'){schoolTrace(x,z,h,min(r*1.4,280),k==='ninja'?40:52,c,.24);if(!simple&&tier>=2)slash(x,z,dirA(sin(h),cos(h)),min(r,145),a,.18,.8);if(k==='ninja'&&!simple&&parts.length<PN*.75)puff(x,12,z,'#b3b8c8',5,105)}
 else if(k==='pirate'){if(s.d?.t==='proj'||s.d?.t==='beam')schoolTrace(x,z,h,min(r,220),35,a,.23);else schoolSeal(k,c,x,z,r,.38);if(!simple&&parts.length<PN*.75)puff(x,20,z,'#b7a69b',5,125)}
 else{schoolSeal(k,c,x,z,r,.48);if(tier>=3&&!simple){schoolSeal(k,a,x,z,r*.63,.42);if(full)schoolTrace(x,z,h,r*.8,30,a,.30)}}
}
function schoolSwap(o,kind,c,scale,label=kind,spin=0){if(!o?.gl||!GB[kind])return;let j=o.ms.indexOf(o.gl);if(j<0)return;let old=o.gl,G=glyph(kind,c);G.position.copy(old.position);G.rotation.copy(old.rotation);G.scale.setScalar(scale);kill(old);o.ms[j]=G;o.gl=G;o.g=label;o.spin=spin}
GB.schoolArrow=(G,c)=>{gPart(G,new T.CylinderGeometry(.045,.055,1.65,7),'#c7a16f',0,0,-.12,{r:[PI/2,0,0],e:.08});gPart(G,new T.ConeGeometry(.18,.42,5),'#e7e5d7',0,0,.90,{r:[PI/2,0,0],e:.15});gPart(G,new T.ConeGeometry(.10,.28,5),c,0,0,1.00,{r:[PI/2,0,0],glow:1.15,op:.8});for(let i=0;i<3;i++){let a=i*TAU/3;gPart(G,new T.BoxGeometry(.22,.035,.52),c,cos(a)*.15,sin(a)*.15,-.72,{r:[0,0,a],e:.18})}}
GB.schoolShuriken=(G,c)=>{for(let i=0;i<4;i++){let a=i*PI/2;gPart(G,new T.ConeGeometry(.27,.75,3),'#c7ccd8',cos(a)*.49,0,sin(a)*.49,{r:[0,-a, -PI/2],s:[1,.95,.28],e:.13});gPart(G,new T.ConeGeometry(.12,.61,3),c,cos(a)*.49,.025,sin(a)*.49,{r:[0,-a,-PI/2],s:[1,1,.28],e:.35})}gPart(G,new T.TorusGeometry(.22,.06,6,18),'#7a8295',0,0,0,{r:[PI/2,0,0],e:.12})}
GB.schoolSpirit=(G,c)=>{const ell=(col,x,y,z,a,b,d,o={})=>gPart(G,new T.SphereGeometry(1,12,9),col,x,y,z,{s:[a,b,d],...o});ell('#c0f2db',0,-.03,0,.38,.40,.30);ell('#dcf9e7',0,.48,.05,.48,.43,.38);for(const q of [-1,1]){gPart(G,new T.ConeGeometry(.17,.36,7),c,q*.32,.86,.02,{r:[0,0,-q*.23],e:.22});ell('#345d61',q*.17,.49,.39,.075,.10,.035,{e:.1});ell('#f8ffec',q*.17-.02,.53,.42,.025,.027,.016,{e:.5});ell(c,q*.30,-.07,.15,.11,.13,.12)}ell('#5d9a91',0,.38,.40,.045,.04,.025);gPart(G,new T.TorusGeometry(.30,.033,6,24),c,0,.11,.03,{r:[PI/2,0,0],glow:1.2,op:.7});gPart(G,new T.OctahedronGeometry(.14),c,0,.13,.34,{glow:1.3,op:1});gPart(G,new T.TorusGeometry(.33,.04,6,22,PI*1.4),c,0,-.35,-.11,{r:[PI/2,0,0],e:.4})}
GB.schoolSkull=(G,c)=>{const ell=(col,x,y,z,a,b,d,o={})=>gPart(G,new T.SphereGeometry(1,11,8),col,x,y,z,{s:[a,b,d],...o});let ivory='#e6e3cf';ell('#8c8e83',0,-.08,0,.27,.38,.23);ell(ivory,0,.50,.03,.47,.43,.37);for(const q of [-1,1]){gPart(G,new T.ConeGeometry(.15,.34,7),ivory,q*.32,.86,0,{r:[0,0,-q*.18],e:.06});ell('#334b44',q*.16,.49,.37,.10,.125,.04,{e:.06});ell(c,q*.16,.49,.401,.052,.065,.019,{glow:1.2,op:1});gPart(G,new T.CapsuleGeometry(.065,.29,3,7),ivory,q*.22,-.06,0,{r:[0,0,q*.28],e:.12})}gPart(G,new T.BoxGeometry(.27,.13,.19),ivory,0,.23,.25,{e:.08});for(let i=0;i<3;i++)gPart(G,new T.BoxGeometry(.025,.09,.02),'#797e74',(i-1)*.07,.23,.355,{e:.03});for(let i=0;i<3;i++)gPart(G,new T.TorusGeometry(.24-i*.035,.032,5,18,PI*1.35),ivory,0,.06-i*.09,0,{r:[PI/2,0,0],e:.12});gPart(G,new T.OctahedronGeometry(.12),c,0,.08,.23,{glow:1.25,op:.95})}
GB.schoolShadow=(G,c)=>{const ell=(col,x,y,z,a,b,d,o={})=>gPart(G,new T.SphereGeometry(1,12,9),col,x,y,z,{s:[a,b,d],...o});ell('#454253',0,-.06,0,.35,.40,.29);ell('#535063',0,.48,.02,.47,.42,.38);for(const q of [-1,1]){gPart(G,new T.ConeGeometry(.17,.35,7),'#454253',q*.32,.85,0,{r:[0,0,-q*.20],e:.08});ell(c,q*.17,.53,.37,.084,.075,.024,{e:.4});ell('#f0e8f6',q*.17-.016,.553,.39,.023,.022,.012,{e:.4})}ell('#292b38',0,.36,.25,.43,.18,.19);gPart(G,new T.TorusGeometry(.30,.05,6,24),c,0,.17,0,{r:[PI/2,0,0],e:.16});gPart(G,new T.BoxGeometry(.13,.32,.05),c,.27,.10,-.23,{r:[0,0,.35],e:.14});gPart(G,new T.BoxGeometry(.15,.26,.05),c,.39,.01,-.25,{r:[0,0,.53],e:.14})}
GB.schoolTurret=(G,c)=>{gPart(G,new T.CylinderGeometry(.44,.54,.42,12),'#ad9776',0,-.16,0,{e:.09});gPart(G,new T.SphereGeometry(.37,12,9),'#f0d6a4',0,.21,.02,{s:[1,.75,.9],e:.12});for(const q of [-1,1]){gPart(G,new T.CylinderGeometry(.22,.22,.13,12),'#55565c',q*.46,-.24,0,{r:[0,0,PI/2],e:.06});gPart(G,new T.ConeGeometry(.12,.25,6),'#c79d61',q*.25,.48,.02,{r:[0,0,-q*.16],e:.14})}gPart(G,new T.CylinderGeometry(.13,.18,.70,12),'#6f777c',0,.20,.49,{r:[PI/2,0,0],e:.12});gPart(G,new T.TorusGeometry(.14,.038,6,18),c,0,.20,.85,{e:.4});for(const q of [-1,1])gPart(G,new T.SphereGeometry(.05,7,5),c,q*.19,.25,.32,{e:.25});gPart(G,new T.TorusGeometry(.37,.035,6,20),c,0,-.04,0,{r:[PI/2,0,0],e:.4})}
function schoolPetKind(k,s){if(k==='summoner')return 'schoolSpirit';if(k==='necro')return 'schoolSkull';if(k==='thief'||k==='ninja')return 'schoolShadow';if(k==='archer'||k==='mechanic'||k==='pirate')return 'schoolTurret';return null}
{const old=gShot;gShot=function(o){old(o);if(C2_SPEC[o.s?.i])return;let k=schoolOf(o.s);if(!k||o.nog)return;let O=gObj[gObj.length-1],d=o.s.d||{},[c,a]=schoolColors(o.s,k),g=d.pg||d.g||'';if(!O?.gl)return;
 if((k==='archer'||k==='mechanic')&&['fish','feather','arrow','bolt','bone'].includes(g))schoolSwap(O,'schoolArrow',c,Math.max(24,30*(o.sz||1)),'schoolArrow',0);
 else if(k==='ninja'&&['shuriken','kunai'].includes(g))schoolSwap(O,'schoolShuriken',c,Math.max(20,28*(o.sz||1)),'shuriken',3);
 else if(d.pg&&GB[d.pg])schoolSwap(O,d.pg,c,Math.max(19,23*(o.sz||1)),d.pg,d.pg==='shuriken'?3:0);
}}
{const old=gDrop;gDrop=function(x,z,r,c,mul,s,dur,big,cast){old(x,z,r,c,mul,s,dur,big,cast);if(artPlan[s?.i])return;let k=schoolOf(s),o=gObj[gObj.length-1];if(!k||!o?.drop)return;if(o.dec){let j=o.ms.indexOf(o.dec);if(j>=0){kill(o.dec);o.dec=decal('school:'+k,c,x,z,r,0);o.ms[j]=o.dec}}if((k==='archer'||k==='mechanic')&&['fish','feather','arrow','bolt','bone'].includes(s.d.g))schoolSwap(o,'schoolArrow',c,big?45:32,'feather',0);o.schoolDrop=k}}
{const old=castG;castG=function(s){let k=schoolOf(s);if(C2_SPEC[s?.i]||!k)return old(s);let x=P.x,z=P.z,h=P.h,d=s.d||{},tier=d.tier||1,z0=gZone.length,p0=gPet.length,o0=gOrb.length,[c,a]=schoolColors(s,k);let r=old(s),mode=skillFXPrefs().mode;
 if(d.t==='field')for(const q of gZone.slice(z0)){if(q.dec){let j=q.ms.indexOf(q.dec);if(j>=0){kill(q.dec);q.dec=decal('school:'+k,c,q.x,q.z,q.r,0);q.ms[j]=q.dec}}if(mode==='full'&&tier>=3&&['mage','chrono','summoner','necro'].includes(k)){let D=decal('school:'+k,a,q.x,q.z,q.r*.66,.52);D.position.y+=2;q.schoolInner=D;q.ms.push(D)}schoolAccent(s,k,q.x,q.z,h,q.r,tier)}
 else if(d.t==='summon'){for(const p of gPet.slice(p0)){let g=schoolPetKind(k,s);if(!g)continue;let G=glyph(g,c);G.position.copy(p.g.position);G.rotation.copy(p.g.rotation);G.scale.setScalar(tier>=4?36:29);kill(p.g);p.g=G;p.ms[0]=G;p.h.material.opacity=.22;p.schoolPet=k}schoolSeal(k,c,x,z,tier>=3?135:95,.50)}
 else if(d.t==='orbit'){for(const o of gOrb.slice(o0))if(mode!=='simple'&&tier>=2){let M=gMesh('r',a,1.0,.32,3);M.rotation.x=-PI/2;M.scale.setScalar(25);o.ms.push(M)}schoolSeal(k,c,x,z,(d.rad||110)*1.05,.36)}
 else if(d.t==='nova'){for(let i=0;i<(d.w||1);i++)setT(i*.2,()=>schoolAccent(s,k,P.x,P.z,h,(d.r||150)*(1+i*.22),tier))}
 else if(d.t==='dash'){schoolTrace(x,z,h,Math.max(45,hypot(P.x-x,P.z-z)),k==='warrior'?67:42,c,.36);if(mode!=='simple')schoolAccent(s,k,P.x,P.z,h,110,tier)}
 else if(d.t==='beam'){schoolTrace(x,z,h,(d.len||420)*.9,(d.h||70)*.58,a,.34);if(mode!=='simple'&&tier>=3)schoolSeal(k,c,x,z,80,.36)}
 else if(d.t==='rain'){if(tier>=2)schoolSeal(k,c,x,z,90,.35)}
 else {schoolAccent(s,k,x,z,h,d.t==='chain'?100:72,tier)}
 return r}}
{const old=gHit;gHit=function(m,mul,s,o={}){let r=old(m,mul,s,o),k=schoolOf(s);if(!C2_SPEC[s?.i]&&k&&m&&!s.fake&&s.d.t!=='field'&&clock-(m.schoolFlash??-10)>.2&&fx.length<120&&skillFXPrefs().mode!=='simple'){m.schoolFlash=clock;let [c,a]=schoolColors(s,k);if(k==='warrior'||k==='thief'||k==='ninja')schoolTrace(m.x,m.z,atan2(m.x-P.x,m.z-P.z),55,30,a,.16,46);else if(s.d.t==='chain'||s.d.t==='rain'||s.d.t==='beam')schoolSeal(k,a,m.x,m.z,Math.min(65,(m.r||30)*1.25),.24)}return r}}
{const old=gTick;gTick=function(dt){for(const o of gObj)if(o.schoolDrop&&!ULT_FX[o.s?.i]&&!o.schoolLanded&&clock-o.t>=o.dur){o.schoolLanded=true;skillFXScope(o.s,()=>schoolSeal(o.schoolDrop,o.c,o.x,o.z,o.r,.30))}old(dt);for(const z of gZone)if(z.schoolInner){z.schoolInner.rotation.z-=dt*.45;z.schoolInner.material.opacity=.48*min(1,max(0,(z.end-clock)*2))}
 for(const p of gPet)if(p.schoolPet==='summoner'||p.schoolPet==='necro'){p.g.position.y+=sin(clock*5+p.i)*3}
}}


// ---------- 四轉專屬招牌演出（22 條終階分支，純視覺） ----------
const ULT_FX={
 47:['roar','#f7b05d'],48:['judgement','#f9e1a2','ultPaw'],49:['meteor','#eaa04d','ultMeteor'],50:['galaxy','#e1f2ff'],
 51:['starshot','#fff1bd'],52:['feather','#d9f6e9','ultFeather'],53:['mooncut','#ff9caa'],54:['vortex','#c8a9ed'],
 66:['fleet','#e8bb83','ultShell'],67:['fist','#ffd19b'],79:['blessing','#bcf5d4'],80:['verdict','#fff0b7','priestBlade'],
 92:['shadow','#d8c6ed'],93:['asura','#f3adb8'],105:['spirit','#dbffcc'],106:['element','#b9e6ff'],
 118:['underworld','#c5e6a9','ultSkull'],119:['plague','#d5acec'],124:['dragon','#ffda8c'],129:['time','#e2c9a0'],
 134:['gear','#f6d39b','ultGear'],139:['swords','#f7c2ae','ultSword']
};
function ultRune(ctx,k,c){
 const p=(pts,w=3,closed=false)=>{ctx.lineWidth=w;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(closed)ctx.closePath();ctx.stroke()},
 arc=(r,a,b,w=3)=>{ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,0,r,a,b);ctx.stroke()},
 loop=(n,fn)=>{for(let i=0;i<n;i++){ctx.save();ctx.rotate(i*TAU/n);fn(i);ctx.restore()}},
 diamond=(x,y,r,w=2)=>p([[x,y-r],[x+r*.62,y],[x,y+r],[x-r*.62,y]],w,true),
 star=(r,w=3)=>p(Array.from({length:8},(_,i)=>[sin(i*PI/4)*r*(i%2?.28:1),-cos(i*PI/4)*r*(i%2?.28:1)]),w,true),
 paw=(r=1)=>{ctx.save();ctx.scale(r,r);ctx.beginPath();ctx.ellipse(0,14,25,20,0,0,TAU);ctx.stroke();for(const [x,y] of [[-27,-12],[-10,-29],[10,-29],[27,-12]]){ctx.beginPath();ctx.ellipse(x,y,7,10,0,0,TAU);ctx.stroke()}ctx.restore()},
 crescent=(r,w=4)=>{ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,0,r,-1.28,1.28);ctx.quadraticCurveTo(r*.38,0,r*cos(1.28),-r*sin(1.28));ctx.stroke()},
 sword=(r=1)=>{ctx.save();ctx.scale(r,r);p([[0,-105],[10,-30],[5,4],[5,22],[-5,22],[-5,4],[-10,-30],[0,-105]],3,true);p([[-24,4],[24,4]],4);ctx.restore()};
 ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=3;
 switch(k){
 case 'roar':arc(112,0,TAU,3);loop(8,()=>{p([[-20,-76],[-9,-108],[0,-83],[9,-108],[20,-76]],4);p([[-8,-68],[0,-52],[8,-68]],2)});paw(1.25);break;
 case 'judgement':arc(110,0,TAU,2);arc(88,0,TAU,3);loop(4,()=>{diamond(0,-100,12);p([[-15,-68],[0,-83],[15,-68]],3)});paw(1.3);break;
 case 'meteor':loop(6,()=>{p([[0,-115],[-7,-87],[12,-63],[-5,-39],[6,-12]],4);p([[-7,-87],[-26,-73],[-35,-50]],2)});arc(112,0,TAU,2);diamond(0,0,22,4);break;
 case 'galaxy':loop(6,()=>{ctx.beginPath();ctx.moveTo(0,-113);ctx.quadraticCurveTo(83,-83,15,-18);ctx.stroke();diamond(0,-100,10);diamond(24,-54,7)});star(31,3);break;
 case 'starshot':loop(4,()=>{p([[0,-115],[-13,-78],[0,-85],[13,-78],[0,-115]],4);p([[0,-85],[0,-36]],3)});arc(91,0,TAU,2);star(36,4);break;
 case 'feather':loop(6,()=>{ctx.beginPath();ctx.moveTo(0,-112);ctx.quadraticCurveTo(45,-76,0,-40);ctx.quadraticCurveTo(-8,-78,0,-112);ctx.stroke();p([[0,-103],[0,-45]],2)});arc(101,0,TAU,2);break;
 case 'mooncut':loop(3,()=>{ctx.translate(0,-43);ctx.rotate(-PI/2);crescent(56,5)});arc(113,.15,2.3,3);arc(113,3.3,5.45,3);break;
 case 'vortex':loop(5,()=>{ctx.beginPath();ctx.moveTo(0,-117);ctx.bezierCurveTo(94,-106,100,-17,15,7);ctx.stroke();ctx.beginPath();ctx.moveTo(-5,-95);ctx.quadraticCurveTo(51,-79,35,-34);ctx.stroke()});arc(25,0,TAU,2);break;
 case 'fleet':arc(114,0,TAU,3);loop(8,()=>{p([[-7,-112],[-7,-94],[7,-94],[7,-112]],3)});p([[0,-61],[0,55],[-37,30],[-43,10],[0,55],[43,10],[37,30],[0,55]],4);arc(11,0,TAU,4);p([[-27,-25],[27,-25]],4);break;
 case 'fist':loop(7,()=>{p([[-12,-106],[0,-83],[12,-106]],5);p([[0,-76],[0,-52]],3)});p([[-29,23],[-39,-12],[-22,-33],[-8,-29],[6,-39],[20,-30],[37,-17],[32,18],[11,38],[-20,38],[-29,23]],4,true);p([[-20,-18],[24,-18]],3);break;
 case 'blessing':arc(115,0,TAU,2);loop(8,()=>{ctx.beginPath();ctx.moveTo(0,-104);ctx.quadraticCurveTo(34,-76,0,-50);ctx.quadraticCurveTo(-34,-76,0,-104);ctx.stroke()});p([[0,-35],[0,35],[-20,12],[20,12]],4);break;
 case 'verdict':arc(112,0,TAU,2);loop(4,()=>{ctx.translate(0,-18);sword(.85)});diamond(0,0,18,3);break;
 case 'shadow':loop(5,()=>{ctx.translate(0,-71);p([[0,-27],[8,-8],[27,0],[8,8],[0,27],[-8,8],[-27,0],[-8,-8]],3,true)});arc(40,0,TAU,2);star(21,3);break;
 case 'asura':loop(3,()=>{p([[0,-112],[17,-72],[0,-34],[-17,-72],[0,-112]],4,true);p([[0,-100],[0,-46]],2)});arc(112,0,TAU,2);diamond(0,0,27,4);break;
 case 'spirit':loop(4,()=>{ctx.translate(0,-65);paw(.67)});arc(113,0,TAU,2);arc(37,0,TAU,2);paw(.7);break;
 case 'element':loop(4,i=>{ctx.translate(0,-65);if(i===0)p([[0,-30],[-14,2],[0,25],[14,2]],3,true);if(i===1)loop(6,()=>p([[0,0],[0,-25],[-8,-17],[0,-25],[8,-17]],2));if(i===2)p([[8,-28],[-12,-2],[4,-2],[-8,28],[18,-7],[1,-7]],3);if(i===3){ctx.beginPath();ctx.moveTo(0,-28);ctx.quadraticCurveTo(38,8,0,23);ctx.quadraticCurveTo(-38,8,0,-28);ctx.stroke()}});arc(115,0,TAU,2);diamond(0,0,27,4);break;
 case 'underworld':arc(116,0,TAU,2);loop(6,()=>{p([[-11,-105],[-11,-80],[11,-80],[11,-105]],3);diamond(0,-94,8)});ctx.beginPath();ctx.ellipse(0,-8,29,27,0,0,TAU);ctx.stroke();p([[-19,10],[-19,35],[19,35],[19,10]],3);for(let q of [-11,11]){ctx.beginPath();ctx.ellipse(q,-6,5,7,0,0,TAU);ctx.fill()}break;
 case 'plague':loop(3,()=>{ctx.translate(0,-49);arc(43,-PI*.77,PI*.77,4);arc(24,0,TAU,2);diamond(0,-18,10)});arc(111,0,TAU,2);break;
 case 'dragon':loop(2,()=>{p([[-36,-84],[-21,-106],[-8,-75],[0,-55],[8,-75],[21,-106],[36,-84],[26,-41],[0,-25],[-26,-41]],4,true);p([[-20,-65],[-8,-61],[0,-40],[8,-61],[20,-65]],3)});arc(113,0,TAU,2);break;
 case 'time':arc(112,0,TAU,3);arc(93,0,TAU,2);loop(12,i=>p([[0,-111],[0,i%3?-102:-91]],i%3?2:4));p([[0,-58],[-18,-14],[0,0],[18,14],[0,58]],4);p([[-30,-58],[30,-58],[-30,58],[30,58]],2);break;
 case 'gear':loop(12,()=>p([[-11,-97],[-11,-115],[11,-115],[11,-97]],4));arc(96,0,TAU,3);arc(58,0,TAU,3);loop(6,()=>p([[0,-56],[0,-22]],4));diamond(0,0,26,4);break;
 case 'swords':loop(5,()=>{ctx.translate(0,-18);sword(.78)});arc(115,0,TAU,2);star(24,3);break;
 }
}
function ultMark(k,c,x,z,r,life=.56,spin=0,angle=0){if(fx.length>=138)return;let D=decal('ult:'+k,c,x,z,r,0);D.position.y+=2;D.rotation.z=angle;fx.push({m:D,t:clock,life,o:.65,raw:1,upd(u){D.scale.setScalar(r*2*(.78+.22*ease(u)));D.rotation.z=angle+spin*u;D.material.opacity=.65*min(1,u*9,(1-u)*3)}})}
// 專屬投射物：沿用現有 glyph 的快取與資源回收，不改碰撞。
GB.ultPaw=(G,c)=>{gPart(G,new T.SphereGeometry(1,12,8),'#eeba62',0,0,0,{s:[.62,.24,.53],e:.22});gPart(G,new T.SphereGeometry(1,12,8),'#fff0b7',0,.12,.07,{s:[.39,.17,.32],e:.25});for(let i=0;i<4;i++){let a=(i-1.5)*.46;gPart(G,new T.SphereGeometry(1,10,8),c,a,.05,.48-Math.abs(a)*.22,{s:[.21,.20,.23],e:.3})}}
GB.ultMeteor=(G,c)=>{gPart(G,new T.IcosahedronGeometry(.66,1),'#5f392e',0,0,0,{s:[1,1.1,.91],e:.1});for(let i=0;i<5;i++){let a=i*TAU/5;gPart(G,new T.ConeGeometry(.19,.7,5),c,sin(a)*.44,.1,cos(a)*.44,{r:[.28,0,a],e:.4})}gPart(G,new T.IcosahedronGeometry(.24,0),'#f8c46d',0,-.43,.31,{glow:1.1,op:.85})}
GB.ultFeather=(G,c)=>{gPart(G,new T.CylinderGeometry(.025,.035,1.9,6),'#f3e7c8',0,0,0,{r:[PI/2,0,0],e:.15});for(let i=0;i<5;i++)for(let q of [-1,1])gPart(G,new T.ConeGeometry(.11,.5,4),c,q*(.08+i*.018),0,-.52+i*.2,{r:[PI/2,q*.62,0],s:[1,.92,.3],e:.25});gPart(G,new T.ConeGeometry(.12,.35,4),'#f1f6e9',0,0,1.06,{r:[PI/2,0,0],e:.25})}
GB.ultShell=(G,c)=>{gPart(G,new T.SphereGeometry(.43,12,8),'#424553',0,0,0,{e:.10});gPart(G,new T.TorusGeometry(.40,.08,6,18),'#c5a17d',0,0,0,{r:[PI/2,0,0],e:.18});gPart(G,new T.CylinderGeometry(.07,.09,.36,6),'#98734e',0,.51,0);gPart(G,new T.SphereGeometry(.13,8,6),c,0,.72,0,{glow:1.1,op:.8})}
GB.ultSkull=(G,c)=>{GB.schoolSkull(G,c);for(let q of [-1,1])gPart(G,new T.ConeGeometry(.12,.38,6),'#b9d4b2',q*.35,1,.03,{r:[0,0,-q*.35],e:.18});gPart(G,new T.TorusGeometry(.28,.035,5,18),c,0,1.02,.02,{r:[PI/2,0,0],e:.35})}
GB.ultGear=(G,c)=>{gPart(G,new T.CylinderGeometry(.5,.5,.22,16),'#8f7759',0,0,0,{e:.1});for(let i=0;i<10;i++){let a=i*TAU/10;gPart(G,new T.BoxGeometry(.23,.24,.24),'#ccaa73',sin(a)*.55,0,cos(a)*.55,{r:[0,a,0],e:.16})}gPart(G,new T.TorusGeometry(.34,.08,6,18),c,0,.15,0,{r:[PI/2,0,0],e:.3});gPart(G,new T.OctahedronGeometry(.18),'#ffe6ac',0,.18,0,{glow:1.1,op:.8})}
GB.ultSword=(G,c)=>{gPart(G,new T.ConeGeometry(.19,1.5,4),'#e3ddd2',0,-.25,0,{r:[PI,0,0],s:[.8,1,.30],e:.22});gPart(G,new T.BoxGeometry(.055,.8,.08),c,0,-.22,0,{e:.35});gPart(G,new T.BoxGeometry(.56,.085,.19),'#bc9264',0,.47,0,{e:.16});gPart(G,new T.CylinderGeometry(.055,.07,.36,7),'#544653',0,.69,0);gPart(G,new T.OctahedronGeometry(.11),c,0,.9,0,{e:.3})}
GB.ultDragon=(G,c)=>{gPart(G,new T.SphereGeometry(1,14,10),'#da9b54',0,0,.28,{s:[.53,.40,.78],e:.2});gPart(G,new T.SphereGeometry(1,12,8),c,0,-.08,.88,{s:[.40,.25,.38],e:.18});for(let q of [-1,1]){gPart(G,new T.ConeGeometry(.14,.56,7),'#f9e2aa',q*.3,.43,-.12,{r:[-.48,0,q*.35],e:.2});gPart(G,new T.SphereGeometry(.11,8,6),'#fff2be',q*.39,.15,.65,{e:.4});gPart(G,new T.SphereGeometry(.047,8,6),'#573a2d',q*.40,.15,.72);gPart(G,new T.ConeGeometry(.28,.65,5),c,q*.39,.12,-.25,{r:[0,0,-q*.75],e:.15})}for(let i=0;i<5;i++){let z=-.62-i*.46,r=.39-i*.045;gPart(G,new T.SphereGeometry(1,10,7),i%2?'#d5a15f':c,sin(i*.95)*.20,0,z,{s:[r,r*.73,.37],e:.16});gPart(G,new T.ConeGeometry(.11,.28,5),'#ffe5b0',sin(i*.95)*.20,r*.68,z,{e:.25})}}
GB.ultSpiritCrest=(G,c)=>{gPart(G,new T.TorusGeometry(.59,.045,6,24),c,0,1.04,0,{r:[PI/2,0,0],e:.25});for(let i=0;i<3;i++)gPart(G,new T.OctahedronGeometry(.14),'#e8f5b6',sin(i*TAU/3)*.52,1.05,cos(i*TAU/3)*.52,{e:.3})}
GB.ultShadowCrest=(G,c)=>{gPart(G,new T.TorusGeometry(.48,.047,6,20),c,0,.16,.03,{r:[PI/2,0,0],e:.3});for(let q of [-1,1])gPart(G,new T.ConeGeometry(.13,.82,4),c,q*.49,.06,-.32,{r:[PI/2,0,q*.3],s:[.7,1,.3],e:.2})}
GB.ultPortal=(G,c)=>{for(let i=0;i<5;i++){let a=i*TAU/5;gPart(G,new T.TorusGeometry(.78-i*.075,.024,5,40,PI*1.36),c,0,0,0,{r:[PI/2,0,a],glow:1.05,op:.45})}gPart(G,new T.TorusGeometry(.91,.026,5,40),'#e6c6ff',0,0,0,{r:[PI/2,0,0],glow:1.05,op:.62})}
function ultFly(g,c,x,z,h,L,y,size,life){if(fx.length>=138)return;let G=glyph(g,c);G.rotation.y=h;G.scale.setScalar(size);G.position.set(x,y,z);fx.push({m:G,t:clock,life,o:1,raw:1,upd(u){G.position.set(x+sin(h)*L*u,y+(g==='ultDragon'?sin(PI*u)*42:0),z+cos(h)*L*u);G.rotation.y=h+(g==='ultDragon'?sin(u*TAU)*.12:0);G.scale.setScalar(size*(1-.22*u));if(u>.85)G.material.opacity=1-(u-.85)/.15}})}
function ultMode(s){let c=skillFXPrefs(),side=skillFXSide(s)||'own';return c[side]<=0?null:c.mode}
function ultReplaceDec(o,k,c){if(!o?.dec)return;let j=o.ms.indexOf(o.dec);if(j<0)return;let old=o.dec;let D=decal('ult:'+k,c,o.x,o.z,o.r,0);kill(old);o.dec=D;o.ms[j]=D}
{const prev=gDrop;gDrop=function(x,z,r,c,mul,s,dur,big,cast){let result=prev(x,z,r,c,mul,s,dur,big,cast),a=ULT_FX[s?.i],o=gObj[gObj.length-1];if(artPlan[s?.i]||!a||!o?.drop||o.s!==s)return result;let [k,ac,model]=a;ultReplaceDec(o,k,ac);if(model&&s.i!==80){let size=s.i===52?42:s.i===48?83:s.i===139?68:s.i===118?65:55;schoolSwap(o,model,c,size,s.i===52?'feather':model,s.i===139?0:1)}o.ultDrop=k;o.ultAccent=ac;return result}}
{const prev=castG;castG=function(s){let a=ULT_FX[s?.i];if(C2_SPEC[s?.i]||!a)return prev(s);let [k,ac]=a,d=s.d,x=P.x,z=P.z,h=P.h,y=P.y,z0=gZone.length,p0=gPet.length,mode=ultMode(s);let result=prev(s);if(!mode)return result;let full=mode==='full',simple=mode==='simple';
 if(d.t==='nova'){for(let w=0;w<(d.w||1);w++){if(simple&&w>0&&w!==(d.w||1)-1)continue;if(s.i===79&&w!==(d.w||1)-1)continue;setT(w*.2,()=>{let r=(d.r||150)*(1+w*.22),c=s.i===106?['#efb16e','#a4dbed','#edd478','#a6d7ac'][w%4]:ac;ultMark(k,c,P.x,P.z,r*.92,.54,k==='time'?-.9:k==='galaxy'?1.15:k==='plague'?.65:0,w*.32);if(full&&w===0)ultMark(k,s.col,P.x,P.z,r*.56,.58,-.6)})}}
 else if(d.t==='rain'){let [cx,cz]=fwd(d.target?0:300,h);ultMark(k,ac,cx,cz,min(160,(d.spread||260)*.43),.58,k==='gear'?.65:0,h);if(full&&s.i===66){for(let q of [-1,1])ultMark(k,ac,cx+cos(h)*q*110,cz-sin(h)*q*110,54,.42,0,h)}}
 else if(d.t==='beam'){let L=(d.len||420)*.9;ultMark(k,ac,x,z,95,.46,0,h);if(s.i===124){ultFly('ultDragon',s.col,x,z,h,L,y+60,simple?44:68,.52);if(!simple)schoolTrace(x,z,h,L,65,ac,.36,y-gy(x,z)+30)}else{ultFly('schoolArrow',ac,x,z,h,L,y+54,simple?55:91,.36);if(!simple)schoolTrace(x,z,h,L,35,ac,.32,y-gy(x,z)+36)}}
 else if(d.t==='dash'){let dx=P.x-x,dz=P.z-z,L=hypot(dx,dz),dir=L>1?atan2(dx,dz):h,steps=simple?1:full?5:3;if(L>10){for(let i=0;i<steps;i++){let u=(i+1)/(steps+1);setT(i*.045,()=>ultMark(k,ac,x+dx*u,z+dz*u,s.i===67?63:83,.36,0,dir+(i%2?.45:-.45)))}if(!simple)schoolTrace(x,z,dir,L,s.i===67?32:s.i===53?66:48,ac,.37,y-gy(x,z)+33)}ultMark(k,s.col,P.x,P.z,95,.44,0,dir)}
 else if(d.t==='field'){for(const q of gZone.slice(z0)){ultReplaceDec(q,k,ac);if(!simple){let M=glyph('ultPortal',s.col);M.position.set(q.x,gy(q.x,q.z)+8,q.z);M.scale.setScalar(q.r*.82);q.ms.push(M);q.ultPortal=M}q.ultKind=k}}
 else if(d.t==='summon'){ultMark(k,ac,x,z,130,.58, k==='shadow'?-.7:.4);for(const p of gPet.slice(p0)){if(!p.g||!p.g.isObject3D)continue;let C=glyph(s.i===92?'ultShadowCrest':'ultSpiritCrest',ac);p.g.add(C);if(s.i===105)p.g.scale.multiplyScalar(1.22);if(!simple)ultMark(k,ac,p.x,p.z,52,.46,0,p.i*.4)}}
 return result}}
{const prev=gTick;let last={};gTick=function(dt){for(const o of gObj){if(!o.ultDrop||o.ultLanded||clock-o.t<o.dur)continue;o.ultLanded=true;let mode=ultMode(o.s),key=o.s.i+':'+skillFXSide(o.s),gap=mode==='full'?.075:.18;if(mode&&mode!=='simple'&&clock-(last[key]??-99)>gap&&fx.length<115){last[key]=clock;skillFXScope(o.s,()=>ultMark(o.ultDrop,o.ultAccent,o.x,o.z,o.r*.92,.29,0))}}
 prev(dt);for(const q of gZone)if(q.ultPortal){q.ultPortal.rotation.y-=dt*.6;let f=min(1,max(0,(q.end-clock)*2));q.ultPortal.scale.setScalar(q.r*(.76+.06*sin(clock*3))*f)}}}

// ---------- 長時間刷怪：技能特效分級、玩家透明度及攝影機舒適模式 ----------
let skillFxCached=null,skillFxAt=0,skillFxActive=null,skillFxParticleCursor=0
function skillFXPrefs(){let now=Date.now();if(skillFxCached&&now-skillFxAt<250)return skillFxCached;skillFxAt=now;let v={};try{v=JSON.parse(localStorage.getItem('blue-skill-fx')||'{}')||{}}catch{}let mode=['simple','comfort','full'].includes(v.mode)?v.mode:'comfort',pct=(n,d)=>typeof n==='number'&&Number.isFinite(n)?max(0,min(100,n)):d;return skillFxCached={mode,own:pct(v.own,100),other:pct(v.other,40),shake:typeof v.shake==='boolean'?v.shake:mode!=='simple',flash:typeof v.flash==='boolean'?v.flash:mode==='full'}}
window.skillFxRefresh=()=>{skillFxCached=null}
const skillFXSide=s=>s==='own'||s==='other'?s:s?.fake||s?.own?'other':Number.isInteger(s?.i)?'own':null
const skillFXDensity=(cfg,side)=>(cfg.mode==='full'?1:cfg.mode==='comfort'?.55:.28)*cfg[side]/100
function skillFXKeep(side){if(!side)return true;let c=skillFXPrefs(),d=skillFXDensity(c,side);skillFxParticleCursor=(skillFxParticleCursor+.61803398875)%1;return skillFxParticleCursor<d}
function skillFXPart(s,p){let side=skillFXSide(s);if(side)p.skillSide=side;if(skillFXKeep(side))parts.push(p)}
// 只標記玩家施放的視覺物件，包含延遲的多段施法；首領預警不走此路徑。
function skillFXScope(s,fn){let side=skillFXSide(s)||skillFxActive;if(!side)return fn();let prev=skillFxActive;skillFxActive=side;
 if(prev){try{return fn()}finally{skillFxActive=prev}}
 let A=fx,B=parts,ap=A.push,bp=B.push,oa=Object.prototype.hasOwnProperty.call(A,'push'),ob=Object.prototype.hasOwnProperty.call(B,'push'),st=setT;
 A.push=function(...v){for(const x of v)if(x)x.skillSide=skillFxActive;return ap.apply(this,v)};
 B.push=function(...v){return bp.apply(this,v.filter(x=>{if(!x)return false;x.skillSide=skillFxActive;return skillFXKeep(skillFxActive)}))};
 setT=(delay,cb)=>{let ss=skillFxActive;return st(delay,()=>skillFXScope(ss,cb))};
 try{return fn()}finally{skillFxActive=prev;setT=st;if(oa)A.push=ap;else delete A.push;if(ob)B.push=bp;else delete B.push}
}
{const c=castG;castG=function(s){return skillFXScope(s,()=>c(s))}}
{const old=act;act=function(k,byMouse){let s=SL?.[k];return s?.b?skillFXScope(s,()=>old(k,byMouse)):old(k,byMouse)}}
{const old=player;player=function(dt){let A=P.act,s=SL?.[A?.k];if(!s?.b)return old(dt);let done=A.done,n=A.n,x=P.x,z=P.z;return skillFXScope(s,()=>{let r=old(dt);if((!done&&A.done)||(A.k==='E'&&A.n!==n)){let k=schoolOf(s);if(k)schoolAccent(s,k,P.x,P.z,P.h,100,s.d?.tier||2)}return r})}}
{const old=moon;moon=function(h,mul){let n=shots.length,r=old(h,mul);if(skillFxActive&&shots.length>n)for(const q of shots.slice(n))q.skillSide=skillFxActive;return r}}
{const h=gHit;gHit=function(m,mul,s,o={}){return skillFXScope(s,()=>h(m,mul,s,o))}}
{const l=lit;lit=function(x,z,c,p,life,y){if(skillFxActive){let cfg=skillFXPrefs();p*=cfg[skillFxActive]/100*(cfg.mode==='full'&&cfg.flash?1:cfg.mode==='simple'?.20:.40)}return l(x,z,c,p,life,y)}}
function skillFXAlpha(cfg,side,model=false){return cfg[side]/100*(model||cfg.mode==='full'?1:cfg.mode==='comfort'?.66:.43)}
function skillFXGlow(cfg){return cfg.mode==='full'&&cfg.flash?1:cfg.mode==='simple'?.54:.72}
const skillFXMaterials=new WeakMap()
function skillFXMaterial(mesh,base,cfg,alpha,model){
 let entry=skillFXMaterials.get(mesh);if(!entry||entry.base!==base){if(entry)for(const m of entry.list)m.dispose();let list=(Array.isArray(base)?base:[base]).map(m=>m.clone());entry={base,list,material:Array.isArray(base)?list:list[0]};skillFXMaterials.set(mesh,entry)}
 const src=Array.isArray(base)?base:[base],glow=skillFXGlow(cfg);entry.list.forEach((m,i)=>{let b=src[i];m.opacity=(b.opacity??1)*alpha;m.transparent=b.transparent||alpha<.999;m.depthWrite=alpha<.999?false:b.depthWrite;
 if(m.color&&b.color){m.color.copy(b.color);let bright=max(m.color.r,m.color.g,m.color.b);if(!model&&bright>1&&glow<1)m.color.multiplyScalar((1+(bright-1)*glow*.45)/bright)}
 if(m.emissiveIntensity!=null)m.emissiveIntensity=(b.emissiveIntensity??1)*glow;
 });return entry.material
}
{const oldKill=kill;kill=function(m){if(m?.traverse)m.traverse(o=>{let v=skillFXMaterials.get(o);if(v){for(const M of v.list)M.dispose();skillFXMaterials.delete(o)}});return oldKill(m)}}
function skillFXRender(draw,cfg){
 const restore=[],seen=new Set();
 const apply=(root,side,model=false,overlap=1)=>{if(!root||!side||seen.has(root))return;seen.add(root);let alpha=skillFXAlpha(cfg,side,model)*overlap;if(alpha<=0){let was=root.visible;restore.push(()=>{root.visible=was});root.visible=false;return}
  if(alpha>=.999&&skillFXGlow(cfg)>=.999)return;
  root.traverse(o=>{let base=o.material;if(!o.isMesh||!base||!(Array.isArray(base)?base.every(m=>m.isMaterial):base.isMaterial))return;let material=skillFXMaterial(o,base,cfg,alpha,model);o.material=material;restore.push(()=>{o.material=base})})
 };
 try{
 for(const f of fx)if(f.skillSide)apply(f.m,f.skillSide)
 for(const q of shots)if(q.skillSide)apply(q.m,q.skillSide)
 for(const list of [gObj,gOrb,gZone,gPet,c2Entities,c2Corpses])for(const o of list){let side=skillFXSide(o.s);if(!side)continue;let overlap=1;if(list===gZone&&cfg.mode!=='full'){let n=gZone.filter(q=>skillFXSide(q.s)&&cfg[skillFXSide(q.s)]>0&&hypot(q.x-o.x,q.z-o.z)<min(o.r,q.r)*.85).length;overlap=1/Math.sqrt(max(1,n))}for(const m of o.ms||[])apply(m,side,list===gPet&&m===o.g,overlap)}
 return draw()}finally{for(let i=restore.length-1;i>=0;i--)restore[i]()}
}
function skillFXCamera(cfg){if(!cfg.shake)return 0;if(cfg.mode==='full')return shake;if(cfg.mode==='simple')return shake>12?min(2,shake*.12):0;return shake>=8?min(4.5,shake*.32):0}
function skillFXScreen(cfg){return cfg.flash?wflash*(cfg.mode==='full'?1:.30):0}

// Skill choreography: keyed by the saved skill ID. Each entry specifies the lead
// silhouette, its trajectory and optional supporting model, independent of hue.
const artPlan=[
/* 0 */'claw twin','flame launch','fish frost','arrow aim','yarn seek','greatsword fault','bone poison','greatsword sweep','bell fork','can storm',
/*10*/'shield brace paw','fish fan','dagger twin','schoolShadow phase','cat roar','ultPaw crush','claw rush','yarn volley','fish fountain snow','fish volley',
/*20*/'boomerang cast','yarn snare','fist phase','lion roar flame','paw brace shield','flame march','snow blizzard fish','schoolTurret build','fish lance feather','moon fan',
/*30*/'schoolShadow split','lion fault claw','claw sweep flame','paw storm','bell parry feather','can launch','dragon seek flame','icicle wall','bell thunder','schoolTurret pair',
/*40*/'bone launch','fish rain','feather volley','moon cross','dagger fan','schoolShadow reverse moon','claw split','lion stampede ultPaw','ultPaw hammer','can eruption flame',
/*50*/'star shatter icicle','star snipe arrow','ultFeather sky arrow','moon ambush dagger','ultPortal gate schoolShadow','shot recoil','can lob','fist twin','shot spread','ultShell build',
/*60*/'fist sweep','fist rush','shot rain','ultShell lance','fist pound','fist flurry','ultShell broadside','fist barrage','paw mend priestCross','priestCross launch',
/*70*/'bell hymn','priestAngel ward feather','priestCross ascend feather','priestCross pillar','spear lance priestCross','priestCross chapel','priestAngel choir','priestCross fork','priestBlade cross','priestAngel descend priestCross',
/*80*/'priestBlade sentence feather','shuriken cast','kunai phase','schoolShadow mist','schoolShadow pair','schoolShuriken cast','kunai rush','kunai fan','kunai split','shuriken snare',
/*90*/'schoolShuriken seek','kunai thunder','schoolShadow ambush kunai','blade flash','spirit build','spirit seek','star order spirit','schoolSpirit pair','schoolSpirit pounce','flame fountain',
/*100*/'gem wall snow','schoolSpirit stampede','spirit converge','element fork','element march','ultSpiritCrest crown schoolSpirit','element prism','skull build','skull seek','scythe sweep',
/*110*/'bone cage','schoolSkull pair','skull hex','skull fork','schoolSkull march','bone lance','spirit haunt skull','skull converge','ultSkull gate bone','ultSkull plague spirit',
/*120*/'spear thrust','spear vault','dragon breath','spear trident','ultDragon dive','clock suspend','bolt aim clock','void collapse','clock split','clock reverse feather',
/*130*/'bolt volley','gear snare','ultGear build','gear cast','ultGear eruption ultShell','blade twin','blade flash feather','blade flurry','feather rush blade','ultSword sky blade',
/*140*/'dagger ambush claw'
].map(v=>v.split(' '));artPlan.push(...FOURTH_SKILLS.map(r=>r[10]))
function artOffset(o,f=0,l=0){let h=o.h||0;return {x:o.x+sin(h)*f+cos(h)*l,z:o.z+cos(h)*f-sin(h)*l,h}}
// Short accents share geometry and respect the existing skill visibility controls.
const detailShapes={}
function detailMesh(s,kind,color,life,opacity,animate){
 const side=skillFXSide(s),cfg=skillFXPrefs()
 if(!side||!cfg[side]||cfg.mode==='simple'||fx.length>=110)return
 const limit=(TOUCH?10:16)*(cfg.mode==='full'?1.5:1)
 let count=0,others=0
 for(const f of fx)if(f.detail){count++;if(f.skillSide==='other')others++}
 if(count>=limit||side==='other'&&others>=3)return
 if(!detailShapes[kind]){
  const points=kind==='star'?[[0,1],[.14,.15],[.76,0],[.14,-.15],[0,-1],[-.14,-.15],[-.76,0],[-.14,.15]]:
   kind==='edge'?[[0,0],[.36,.27],[.73,.58],[1,0],[.73,-.58],[.36,-.27]]:
   [[0,1],[.4,0],[0,-1],[-.4,0]]
  detailShapes[kind]=new T.ShapeGeometry(new T.Shape(points.map(([x,y])=>new T.Vector2(x,y))))
 }
 let m=new T.Mesh(detailShapes[kind],GLOW(color,1.08,opacity))
 m.userData.own=false;m.renderOrder=5;scene.add(m)
 const upd=u=>animate(m,u)
 upd(0);fx.push({m,t:clock,life,o:opacity,raw:1,detail:true,skillSide:side,upd})
}
function detailTrail(s,x,y,z,h,len,width,life){
 if(!s||!Number.isFinite(x+y+z+h+len))return
 detailMesh(s,'edge',new T.Color(s.col).lerp(new T.Color('#fff3d3'),.32),life,.6,(m,u)=>{
  m.rotation.set(-PI/2,0,dirA(sin(h),cos(h)))
  m.position.set(x+sin(h)*len*u*.6,y,z+cos(h)*len*u*.6)
  m.scale.set(len*(1-.6*u),width*(1-u),1)
 })
}
function detailHit(s,p,power=false){
 const spec=c2Spec(s);if(!spec||s.fake||fx.length>=110)return
 const key=c2Family(spec[0]),holy=key==='priest'||key==='paladin',dark=key==='necro'||key==='shadow',cold=key==='cryo'||s.d?.el==='ice',fire=key==='pyro'||s.d?.el==='fire'
 const tint=holy?'#ffedac':dark?'#c9adff':cold?'#b3efff':fire?'#ffad64':s.col
 let x=p.x,z=p.z,y=gy(x,z)+(p.boss?96:52),n=power?4:holy||cold?3:2
 for(let i=0;i<n;i++){
  let a=clock*4+i*2.4,dx=cos(a)*(holy?31:46),dz=sin(a)*27,sz=(power?15:10)-i,star=holy||i===0&&!cold&&!fire
  detailMesh(s,star?'star':'chip',i===0?'#fff9e2':tint,holy?.46:dark?.38:fire?.32:.23,.85,(m,u)=>{
   let q=1-(1-u)**2,k=sz*(.65+.5*sin(PI*u))*(1-u*u)
   m.position.set(x+dx*(dark?1-q:q),y+(holy||dark||fire?u*(48+i*11):sin(PI*u)*22+u*8),z+dz*q)
   m.quaternion.copy(cam.quaternion);m.rotateZ(star?.33*u:fire?dx*.007:a+u)
   m.scale.set(k,k*(star?1:cold?1.5:1.22),1)
  })
 }
}
const detailLastHit=new WeakMap()

function artMotion(s,model,a,b,size,life,y0,y1,arc=0,turn=0,pitch=0,delay=0){
 let cfg=skillFXPrefs(),side=skillFXSide(s)||'own'
 if(!cfg[side]||fx.length>125||!GB[model])return
 let G=glyph(model,s.col),yaw=atan2(b.x-a.x,b.z-a.z);if(c2Dist(a,b)<.01)yaw=a.h||0
 let base=gy(a.x,a.z)+y0,top=gy(b.x,b.z)+y1
 const update=u=>{let t=clamp((u*(life+delay)-delay)/life),q=1-(1-t)**2
 G.visible=u*(life+delay)>=delay
 G.position.set(a.x+(b.x-a.x)*q,base+(top-base)*q+sin(PI*t)*arc,a.z+(b.z-a.z)*q)
 G.rotation.set(pitch,yaw+turn*(q-.5),0,'YXZ')
 G.scale.setScalar(size*(.4+.6*clamp(t*8))*(1-ease(clamp((t-.68)/.32))))
 };update(0);fx.push({m:G,skillSide:side,t:clock,life:life+delay,o:1,raw:1,upd:update})
}
function artCast(s,o,p){
 let [g,m,accent]=artPlan[s.i],cfg=skillFXPrefs(),lite=cfg.mode==='simple'||s.fake
 let f=(d,l=0)=>artOffset(o,d,l),at=(d,l=0)=>artOffset(p,d,l),q=f(56),high=f(0),sides=lite?[1]:[-1,1]
 const move=(...args)=>artMotion(s,...args),rise=(g,a,n=43,y=106,t=.54)=>move(g,a,a,n,t,8,y,12),fall=(g,a,n=60,t=.4)=>move(g,a,a,n,t,260,18,0,0,PI/2)
 const wing=(a,n=44)=>{for(let j of [-1,1])for(let k=0;k<(lite?1:3);k++)move('feather',a,artOffset(a,-22-k*12,j*(70+k*24)),n-k*5,.63,54,150-k*30,20,j*.7,-.45,k*.035)}
 const cut=(model,n=50)=>{for(let j of [-1,1])move(model,f(40,100*j),f(100,-90*j),n,.3,80,28,10,j*1.5,.22,j>0?.115:0)}
 const fan=(model,n,d,spread,size)=>{for(let i=0;i<n;i++){let a=(i-(n-1)/2)*spread;move(model,q,artOffset({...o,h:o.h+a},d),size,.39,48,40,15,0,0,i*.024)}}
 switch(m){
 case 'twin':cut(g,37);break
 case 'sweep':move(g,f(54,-120),f(70,120),78,.41,55,30,32,3.6);break
 case 'roar':rise(g,q,71,138);for(let j of sides)move(accent||'paw',q,f(135,j*95),35,.36,55,80);break
 case 'fault':fall(g,q,65);for(let i=1;i<=3;i++)move(accent||'gem',f(i*106),f(i*106),35,.34,0,62,8,0,-.36,i*.10);break
 case 'crush':fall(g,q,88,.32);break
 case 'rush':move(g,o,f(min(420,s.d.dist||290)),56,.32,54,38,18);if(accent)cut(accent,35);break
 case 'brace':case 'ward':rise(g,q,60,65,.72);if(m==='ward')wing(q);else rise(accent,q,28,125);break
 case 'parry':rise(g,o,55,140);wing(o,30);break
 case 'hammer':fall(g,p,105,.44);break
 case 'pound':for(let i=0;i<3;i++)move(g,f(80,(i-1)*62),f(80,(i-1)*62),52,.3,170,12,0,0,PI/2,i*.12);break
 case 'flurry':case 'barrage':for(let i=0;i<(lite?2:m==='barrage'?7:4);i++)move(g,f(5,i%2?44:-44),f(145,(i%2?1:-1)*18),42,.21,35+i%3*19,51,5,g==='blade'?2:0,0,i*.058);break
 case 'launch':case 'frost':case 'poison':case 'seek':case 'volley':case 'aim':case 'fan':case 'cast':case 'lob':case 'recoil':case 'spread':
 // The moving projectile itself carries the recognizable model.
 if(m==='recoil'||m==='spread')move('star',q,f(95),m==='spread'?44:25,.16,45,48,0,1)
 if(m==='aim'||m==='seek')move(accent||'star',p,p,24,.34,122,76,0,1)
 if(m==='frost')rise('snow',q,29,83,.3)
 if(m==='poison')move('dagger',f(-35,45),q,30,.21,70,42)
 if(m==='lob')move('flame',q,f(120),24,.24,48,74,28)
 if(m==='cast')move(g,f(0,-45),q,30,.2,70,45,0,3)
 if(m==='volley'||m==='fan'||m==='launch')move(g,f(-30,30),q,27,.18,58,46)
 break
 case 'fork':case 'thunder':rise(g,q,42,104);if(m==='thunder')for(let j of sides)bolt(p.x+j*54,p.z-40,p.x,p.z,s.col,.31,8,gy(p.x,p.z)+56);break
 case 'storm':case 'rain':case 'sky':case 'broadside':case 'sentence':case 'pillar':
 if(m==='sky')fan(g,lite?2:5,116,.45,35)
 else if(m==='broadside')for(let j of sides)move(g,f(0,j*75),f(205,j*95),42,.44,62,110,95)
 else if(m==='sentence')wing(p,44)
 else if(m==='pillar')move(g,p,p,70,.53,310,44)
 else rise(g,q,38,136,.34)
 break
 case 'lance':case 'snipe':case 'thrust':case 'trident':for(let j of m==='trident'?[-1,0,1]:[0])move(accent&&m==='snipe'?accent:g,q,artOffset({...o,h:o.h+j*.21},m==='snipe'?960:min(s.d.len||420,850)),m==='thrust'?66:45,.35,48,42,0,0,0,(j+1)*(m==='trident'?.14:0));if(accent)rise(g,q,32,98);break
 case 'phase':move(g,o,p,44,.31,38,66,28,1);break
 case 'reverse':move(g,p,o,52,.5,86,55,45,-4);rise(accent,o);break
 case 'split':case 'ambush':for(let j of [-1,1])move(g,f(-35,j*128),at(0,-j*35),44,.4,65,48,20,j*2);if(accent)cut(accent);break
 case 'cross':cut(g,62);break
 case 'flash':move(g,f(-55,-145),f(240,145),70,.24,27,92,0,1.2);if(accent)fan(accent,3,145,.22,25);break
 case 'gate':rise(g,p,83,112,.72);for(let j of sides)move(accent,at(0,j*105),p,44,.45,12,76,30,j*2);break
 case 'build':case 'pair':case 'choir':case 'crown':for(let j of m==='pair'?[-1,1]:[0])rise(g,f(-68,92*j),m==='crown'?82:45,100);if(m==='choir'||m==='crown')wing(o);break
 case 'stampede':case 'march':for(let i=0;i<(lite?2:3);i++)move(g,f(-60,(i-1)*68),f(260,(i-1)*70),46,.49,24,36,38,0,0,i*.09);break
 case 'fountain':case 'blizzard':case 'wall':case 'cage':for(let i=-2;i<=2;i++){if(lite&&abs(i)===2)continue;let a=at(12*abs(i),i*44);move(i%2&&accent?accent:g,a,a,47,.59,m==='blizzard'?180:0,m==='blizzard'?12:82-abs(i)*14,m==='fountain'?48:0,0,m==='wall'||m==='cage'?-PI/2:0,(i+2)*.046)}break
 case 'snare':case 'mist':case 'hex':case 'haunt':case 'suspend':case 'collapse':for(let j of sides){let a=m==='snare'?f(65):m==='mist'?f(120):p;move(g,artOffset(a,0,j*90),a,40,.49,m==='mist'?20:94,m==='mist'?125:16,20,j*2)}break
 case 'eruption':case 'shatter':case 'plague':fall(g,p,65,.34);for(let j of sides)move(accent,p,at(50,j*98),46,.52,24,76,70,j*2,0,.18);break
 case 'mend':case 'ascend':case 'hymn':case 'chapel':case 'descend':{
 let a=m==='mend'||m==='ascend'?o:p
 if(m==='descend'){move(g,a,a,80,.82,260,98);wing(a,58);rise(accent,a,42,80)}
 else if(m==='ascend'){wing(a);rise(g,a,58,185,.72)}
 else if(m==='chapel'){for(let j of sides)rise(g,at(0,j*88),38,117,.75)}
 else{rise(g,a,50,128);for(let j of sides)rise(accent||'feather',artOffset(a,0,j*60),26,90)}
 break}
 case 'order':case 'pounce':case 'converge':for(let j of sides)move(accent||g,at(-120,j*110),p,46,.51,24,54,m==='pounce'?104:40);rise(g,p,30,120);break
 case 'prism':for(let [i,k] of ['flame','snow','star','gem'].entries())move(k,at(0,(i-1.5)*79),p,43,.47,110,35,42,1,0,i*.1);break
 case 'vault':case 'dive':move(g,o,f(m==='dive'?620:285),76,.43,40,14,155,0,.35);break
 case 'breath':rise(g,q,65,96);fan('flame',lite?3:5,266,.24,47);break
 }
}
function artImpact(s,p,r){
 if(!artPlan[s?.i])return fxRing(p.x,p.z,r,s.col,.27)
 let [g,m,a]=artPlan[s.i],n=clamp(r*.32,22,57)
 if(fx.length>115)return
 let model=({fault:'gem',crush:'claw',shatter:'icicle',hymn:'feather',chapel:'priestCross',mend:'priestCross',eruption:'flame',wall:'snow',cage:'bone',dive:'flame',vault:'spear',rain:'feather',storm:'flame',broadside:'flame',sentence:'priestCross',pillar:'star'})[m]||a||g
 artMotion(s,model,p,p,n,.36,8,65,14,.45,model==='icicle'||model==='bone'?-PI/2:0)
 puff(p.x,16,p.z,s.col,4,120)
}
function artZone(s,o,r){
 const [g,m]=artPlan[s.i],model=({21:'yarn',25:'flame',26:'snow',70:'bell',75:'priestCross',79:'priestAngel',83:'schoolShadow',89:'kunai',99:'flame',100:'gem',104:'element',110:'bone',112:'skull',116:'spirit',125:'clock',127:'void',131:'gear'})[s.i]||g
 const L=[],count=r>=300?5:['cage','chapel','wall','fountain','blizzard'].includes(m)?3:1
 for(let i=0;i<count;i++){let a=(o.h||0)+i*TAU/count,b=count===5?(i===0?o:artOffset({...o,h:a},r*.70,0)):artOffset(o,0,(i-(count-1)/2)*r*.58),M=glyph(model,s.col)
 M.scale.setScalar(clamp(r*.32,22,49));M.position.set(b.x,gy(b.x,b.z)+(m==='snare'?10:36),b.z);if(model==='bone')M.rotation.x=-PI/2;L.push(M)}
 return L
}

// Original toy-like silhouettes. Materials and geometry share the glyph cache.
GB.boneWyrm=(G,c)=>{
 GB.ultSkull(G,c)
 for(let i=0;i<6;i++){
  let r=.53-i*.06,z=-.64-i*.48
  gPart(G,new T.SphereGeometry(r,7,5),i%2?'#eee4c9':c,0,0,z,{s:[.72,.8,1]})
  for(let k of [-1,1])gPart(G,new T.ConeGeometry(r*.35,r*2.5,5),'#fff1d7',k*r,.22,z,{r:[-.38,0,-k*.85]})
 }
 for(let k of [-1,1])for(let i=0;i<3;i++)gPart(G,new T.ConeGeometry(.14,2.5-i*.35,5),'#b9e9d6',k*1.03,.49,-.68-i*.52,{r:[-.52,0,-k*1.14]})
}
GB.skyFrigate=(G,c)=>{
 gPart(G,new T.CylinderGeometry(1,.64,.5,8),'#5d3931',0,0,0,{s:[.58,1,1.45]})
 gPart(G,new T.CylinderGeometry(1,.96,.14,8),'#f0bd66',0,.24,0,{s:[.61,1,1.48]})
 for(let k of [-1,1]){
  gPart(G,new T.CylinderGeometry(.043,.065,1.6,6),'#513444',0,1,k*.54)
  gPart(G,new T.BoxGeometry(1.18,.76,.09),k<0?'#fff0cf':c,0,1.18,k*.54,{r:[-.13,0,0]})
  for(let j=-1;j<=1;j++)gPart(G,new T.CylinderGeometry(.1,.13,.54,7),'#444257',k*.65,.28,j*.5,{r:[0,0,1.57]})
 }
}
// One vertex-coloured, tapered mesh per cast. Reveal from root to tip, then shed the tail.
// No screen flash or persistent floor decals. Existing player/party visibility controls apply.
function burstPaint(s,o,art,lanes){
 const cfg=skillFXPrefs(),side=skillFXSide(s),lite=cfg.mode==='simple'||s.fake,full=cfg.mode==='full'&&!s.fake&&!TOUCH
 if(!cfg[side]||fx.length>=(lite?65:100))return
 const {style,tier,model,color}=art,verts=[],colors=[],indices=[],N=lite?5:full?14:9
 const point=(pts,t)=>{
  const u=t*(pts.length-1),j=min(pts.length-2,Math.floor(u)),a=pts[j],b=pts[j+1],v=u-j
  return {x:a.x+(b.x-a.x)*v,z:a.z+(b.z-a.z)*v,y:a.y+(b.y-a.y)*v,h:atan2(b.x-a.x,b.z-a.z)}
 }
 const tone=new T.Color(color),light=new T.Color('#fff6df'),base=new T.Color(s.col)
 for(let j=0;j<=N;j++){
  const t=j/N
  for(let i=0;i<lanes.length;i++){
   const {pts,w}=lanes[i],p=point(pts,t),height=gy(p.x,p.z)+p.y
   const width=min(30,w*.25)*(.19+.81*sin(t*PI)),idx=verts.length/3
   const hue=style==='triad'?new T.Color(['#ff734d','#83dbff','#fff260'][i]):tone
   for(let k of [-1,0,1]){
    const c=k===0?light.clone().lerp(hue,.28):hue.clone().lerp(base,k===1?.42:.12).multiplyScalar(.62)
    verts.push(p.x+cos(p.h)*width*k,height+(k===0?4:0),p.z-sin(p.h)*width*k)
    colors.push(c.r,c.g,c.b)
   }
   if(j){let prev=idx-lanes.length*3;for(let k=0;k<2;k++)indices.push(prev+k,idx+k,idx+k+1,prev+k,idx+k+1,prev+k+1)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices)
 const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 const mesh=new T.Mesh(geo,material),stride=lanes.length*12
 mesh.renderOrder=4;geo.setDrawRange(0,stride);scene.add(mesh)
 fx.push({m:mesh,skillSide:side,t:clock,life:.66,o:lite?.46:.74,raw:1,upd(u){
  const head=Math.ceil(N*clamp(u*1.88)),tail=Math.floor(N*clamp((u-.43)/.57))
  geo.setDrawRange(tail*stride,max(0,head-tail)*stride)
 }})
 if(lite)return
 const size=[0,25,35,46,64][tier],limit=tier===4?(full&&style!=='wings'?5:TOUCH?2:3):tier===3?2:1
 const show=(name,a,b,sz,y0,y1,arc=0,spin=0,delay=0,pitch=0)=>artMotion(s,name,a,b,sz,.54,y0,y1,arc,spin,pitch,delay)
 const f=(d,l=0)=>artOffset(o,d,l)
 if(tier===4){
  if(style==='glacier'){
   for(let i=1;i<lanes.length;i+=2){
    let a=lanes[i-1].pts.at(-1),b=lanes[i].pts.at(-1)
    show('bolt',a,b,39,95,49,33,1,i*.022)
   }
  }
  if(style==='wings'||style==='bastion')for(let k of [-1,1]){
   const a=f(205,k*215)
   show('priestCross',a,a,46,202,16,0,0,.12)
  }
  if(style==='salvo')show('skyFrigate',f(-85,-180),f(35,95),84,100,145,35,.36)
  if(style==='wings'){show('priestAngel',o,f(105),87,35,154,50);for(let k of [-1,1])show('feather',o,f(230,300*k),69,66,126,86,k*.9)}
  if(style==='wyrm'||style==='dragon')show(style==='wyrm'?'boneWyrm':'ultDragon',o,lanes[0].pts.at(-1),100,20,57,133,.32)
  if(style==='star')show('schoolShuriken',o,f(575),103,65,61,45,10)
  if(style==='cross')show('priestCross',f(435),f(435),96,242,28)
  if(style==='time')show('clock',f(70),f(70),90,18,153,0,3.14)
 }
 for(let j=0;j<limit;j++){
  const i=limit===1?Math.floor(lanes.length/2):Math.round(j*(lanes.length-1)/(limit-1)),pts=lanes[i].pts
  const a=pts[0],b=pts.at(-1),delay=j*.045
  switch(style){
   case 'meteor':case 'salvo':case 'rain':case 'blades':case 'cross':
    show(model,{...b,x:b.x-sin(o.h)*96,z:b.z-cos(o.h)*96},b,size,300,12,15,0,delay,PI/2);break
   case 'bastion':case 'glacier':case 'fault':case 'rail':
    show(model,b,b,size,0,95,26,style==='rail'?3:.3,delay);break
   case 'wings':show('feather',a,b,size*.72,52,b.y,52,1.1,delay);break
   case 'wyrm':show('schoolSkull',a,b,size*.66,18,54,58,0,delay);break
   case 'dragon':show('flame',a,b,size*.8,54,16,72,0,delay);break
   case 'star':show(model,a,pts[2],size*.68,55,46,30,7,delay);break
   case 'pack':case 'clones':show(model,a,b,size*1.15,12,16,74,0,delay);break
   case 'triad':show(['flame','icicle','bolt'][i],a,b,size,65,12,112,1,delay);break
   default:show(model,a,b,size,56,26,42,style==='rend'||style==='rift'?3.4:1,delay)
  }
 }
}

// BlueSky 2.0: per-skill combat behaviors. All damage uses the established gHit/field network path.
const C2_SHARED={berserk:'warrior',assassin:'thief',pirate:'gunner',shinobi:'ninja',bladenin:'ninja',cleric:'priest',inquisitor:'priest',tamer:'summoner',bonemage:'necro',hexer:'necro'}
const c2Family=k=>C2_SHARED[k]||k
const C2_PROJECTILE=new Set(['shot','freeze','markshot','homing','poison','burstshot','volley','return','fan','gun','scatter','bomb'])
const C2_MELEE=new Set(['double','sweep','cleave','draw','slam','punch','combo','charge','backstab','execute','blink','leap','fury','dragon','lance','reap','chainpunch'])
const C2_FINISH=new Set(['execute','draw','fury','dragon','swordfall','combo','verdict','inferno','shatter','elements','plague','corpse','detonate','mirror','aimed','rewind','anchor','cannonade'])
let c2Entities=[],c2Corpses=[],c2HudTime=0
function c2Spec(s){return C2_SPEC[s?.i]}
function c2State(){return P.__c2||(P.__c2={res:{},ammo:6,load:0,shield:0,shieldUntil:0,guard:0,anchor:null,shadow:null,command:null,school:'',last:'',elem:'',elemUntil:0})}
function c2Res(k){return c2State().res[c2Family(k)]||0}
function c2Gain(k,n=1){let st=c2State(),key=c2Family(k);st.res[key]=clamp((st.res[key]||0)+n,0,5);return st.res[key]}
function c2Spend(k){let n=c2Res(k);c2State().res[c2Family(k)]=0;return n}
function c2Mark(m,k){let o=m.__c2?.[k];return o&&o.t>clock?o.n:0}
function c2Tag(m,k,n=1){let o=m.__c2||(m.__c2={});o[k]={n:Math.min(5,c2Mark(m,k)+n),t:clock+7}}
function c2Consume(m,k){let n=c2Mark(m,k);if(m.__c2)delete m.__c2[k];return n}
function c2Point(){return {x:P.x,z:P.z,y:P.y,h:P.h}}
const c2Dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function c2Targets(o,r,half=PI,h=o.h,marked){let list=mobs.filter(m=>inRange(m,o.y)&&c2Dist(m,o)<=r+m.r&&abs(angd(atan2(m.x-o.x,m.z-o.z),h))<=half&&losOk(o.x,o.z,m.x,m.z,o.y));
 return list.sort((a,b)=>(marked?c2Mark(b,marked)-c2Mark(a,marked):0)||(c2Dist(a,o)-c2Dist(b,o))).slice(0,24)}
function c2At(o,d,h=o.h){let [x,z]=reach(o.x,o.z,o.x+sin(h)*d,o.z+cos(h)*d);return {x,z,y:gy(x,z),h}}
// Range affixes + talent + support multiply the real hit geometry once.
const C2_RAD={14:155,15:210,18:150,21:145,23:260,25:120,26:205,32:155,34:240,37:115,41:125,45:195,46:190,47:380,48:200,49:240,50:450,52:145,54:260,60:200,62:145,64:280,66:180,68:200,70:140,72:280,73:115,75:200,78:145,79:440,80:180,83:150,87:170,89:200,96:170,99:120,100:205,102:300,104:185,106:420,109:210,110:180,112:230,116:245,117:220,118:220,119:430,121:240,125:180,127:220,128:180,129:440,131:150,134:240,135:190,137:280,139:150}
function c2Area(s){return clamp(Number(s.d?.c2Area)||1,1,3.04)}
function c2Size(s,n){return n*c2Area(s)}
function c2Radius(s,n){return c2Size(s,C2_RAD[s.i]||FOURTH_SKILLS[s.i-141]?.[9]?.r||n)}
// Wide skills use sparse impact markers in their own visual language, not another opaque full-screen ring.
function c2WidePaint(s,o,r){c2Paint(s,o,r);if(r<240||fx.length>100)return;let g=artPlan[s.i]?.[2]||artPlan[s.i]?.[0];if(!g)return;let n=r>450?4:3;for(let i=0;i<n;i++){let a=(o.h||0)+i*TAU/n,q={x:o.x+sin(a)*r*.74,z:o.z+cos(a)*r*.74,h:a};artMotion(s,g,q,q,clamp(r*.10,24,48),.36,10,50,14)}}
function c2Paint(s,pt,r=.0){if(fx.length>125)return;let n=clamp(r,30,280);artImpact(s,pt,n)}
function c2Slash(s,o,r,h=o.h){if(fx.length>=125)return;let g=artPlan[s.i]?.[0]
 if(['claw','dagger','kunai','blade','greatsword','moon','scythe'].includes(g)){
  let a=artOffset({...o,h},r*.28,-r*.46)
  detailTrail(s,a.x,gy(a.x,a.z)+57,a.z,h+.92,r*1.09,9,.16)
 }
 if(['fist','paw','ultPaw','shield','priestAngel','bell','flame','dragon'].includes(g)){artMotion(s,g,o,artOffset({...o,h},r*.72),34,.21,54,33);return}if(['claw','dagger','kunai'].includes(g)){for(let j of [-1,0,1]){let a=artOffset({...o,h},12,j*17);schoolTrace(a.x,a.z,h,r,11,s.col,.19,43)}return}slash(o.x,o.z,dirA(sin(h),cos(h)),r,s.col,.22,g==='scythe'?1.65:.84)}
function c2Trace(s,a,b,width=5){if(fx.length>=125)return;let h=atan2(b.x-a.x,b.z-a.z),l=c2Dist(a,b);if(l<1)return;if([8,38,91,103].includes(s.i))bolt(a.x,a.z,b.x,b.z,s.col,.25,width,a.y+42);else if([65,77,113,112].includes(s.i))artMotion(s,artPlan[s.i][0],a,b,31,.26,40,58,22);else schoolTrace(a.x,a.z,h,l,width*3,s.col,.25,45)}
function c2Hit(m,s,mul,cast,o={}){if(s.fake||P.dead||!m||m.hp<=0)return false;return gHit(m,mul,s,{cast,k:0,x:o.x,z:o.z,...o})}
function c2Circle(s,o,r,mul,cast,filter){let L=c2Targets(o,r).filter(m=>!filter||filter(m));for(const m of L)c2Hit(m,s,mul,cast,{x:o.x,z:o.z});return L}
function c2Arc(s,o,r,half,mul,cast,opts={}){let L=c2Targets(o,r,half);for(const m of L)c2Hit(m,s,mul,cast,{x:o.x,z:o.z,...opts});c2Slash(s,o,r);return L}
function c2Line(s,o,L,w,mul,cast,opts={}){let ux=sin(o.h),uz=cos(o.h),end=c2At(o,L),len=c2Dist(o,end);
 for(const m of c2Targets(o,len+w,1.65)){let dx=m.x-o.x,dz=m.z-o.z,u=dx*ux+dz*uz,v=abs(dx*uz-dz*ux);if(u>=-m.r&&u<=len+m.r&&v<w+m.r*.65)c2Hit(m,s,mul*(opts.far?.75+.45*clamp(u/len||0):1),cast,{x:o.x,z:o.z,...opts})}
 c2Trace(s,o,end,clamp(w*.14,4,14));return end}
function c2Later(s,t,fn){setT(t,()=>{if(!P.dead||s.fake)fn()})}
function c2Shot(s,o,h,mul,cast,opt={}){gShot({x:o.x+sin(h)*30,z:o.z+cos(h)*30,y:o.y,a:h,v:opt.v||s.d.v||1050,life:opt.life||s.d.life||.95,pierce:opt.pierce??s.d.pierce??0,boom:opt.boom||0,home:opt.home||0,ret:opt.ret||0,sz:opt.sz||s.d.sz||1,c:s.col,mul,s,cast})}
function c2Warp(s,p,inv=.12){if(s.fake)return;let [x,z]=reach(P.x,P.z,p.x,p.z);P.x=x;P.z=z;P.warp=1;P.vx=P.vz=0;P.inv=max(P.inv,clock+inv)}
function c2Guard(s,n=.09){if(s.fake)return;let st=c2State();st.shield=Math.min(DEF.hp*.22,Math.max(st.shield,DEF.hp*n));st.shieldUntil=clock+4;st.guard=clock+1.15}
function c2Entity(s,kind,o,r,mul,cast,dur=4){if(s.fake){c2Paint(s,o,r);return}let ms=artZone(s,o,r);c2Entities.push({s,kind,o,r,mul,cast,end:clock+dur,next:clock+.15,ms,owner:P});if(c2Entities.length>12){let e=c2Entities.shift();e.ms.forEach(kill)}}
function c2CorpseAdd(m){if(P.ghost||m.dummy||m.boss)return;let s=Object.values(SL||{}).find(v=>c2Family(c2Spec(v)?.[0])==='necro'),q={x:m.x,z:m.z,y:m.y,h:0,end:clock+10,owner:P,s,ms:[]};if(s){let M=gTint('s','#8cbea6',.48,3);M.position.set(q.x,q.y+18,q.z);M.scale.setScalar(7);q.ms.push(M)}c2Corpses.push(q);if(c2Corpses.length>10)c2Corpses.shift().ms.forEach(kill)}
function c2CorpseUse(s,o,n,b,cast){let list=c2Corpses.filter(q=>q.owner===P&&q.end>clock&&c2Dist(q,o)<600).sort((a,b)=>c2Dist(a,o)-c2Dist(b,o)).slice(0,n);if(!s.fake){for(const q of list)q.ms.forEach(kill);c2Corpses=c2Corpses.filter(q=>!list.includes(q))}for(let i=0;i<list.length;i++){let q=list[i];c2Later(s,i*.11,()=>{let rr=c2Radius(s,160);c2Circle(s,q,rr,b,cast);c2WidePaint(s,q,rr)})}return list.length}
function c2CanShoot(s,k){if(s.fake)return true;let st=c2State();if(st.load>clock)return false;if(st.ammo<k){st.load=clock+.65;st.ammo=6;nums.push({x:P.x,y:122,z:P.z,n:'裝填中',t:clock,heal:1});return false}st.ammo-=k;return true}
// On-hit mechanics persist across compatible skills, rather than being tied to effect colors.
{const prev=gHit;gHit=function(m,mul,s,o={}){
 let spec=c2Spec(s);if(!spec||s.fake||P.ghost||!m||m.hp<=0)return prev(m,mul,s,o)
 let [school,mode]=spec,key=c2Family(school),st=c2State(),hp=m.hp,bonus=1,tag=null,consume=false
 if(key==='thief'){tag='poison';let n=c2Mark(m,tag);if(['backstab','execute'].includes(mode)){bonus+=.065*n;consume=n>0}else if(mode==='double')bonus+=.025*n}
 if(key==='warrior'||key==='dragoon'||key==='blade'||key==='brawler'){tag=key==='warrior'?'break':key;bonus+=.035*c2Mark(m,tag);if(C2_FINISH.has(mode))bonus+=.06*(s.c2Boost||0)}
 if(['archer','hunter','ranger','engineer'].includes(school)){tag='aim';bonus+=.045*c2Mark(m,tag);if(school==='ranger')bonus+=.24*clamp(c2Dist(P,m)/620);if(mode==='aimed')bonus+=.045*(s.c2Boost||0)}
 if(['mage','pyro','cryo','elementer'].includes(school)){let e=s.d.el||({freeze:'ice',frostzone:'ice',icewall:'ice',fireline:'fire',inferno:'fire',shatter:'shock',chain:'shock'}[mode]);if(e){tag='element:'+e;let other=e==='fire'?'element:fire':e==='shock'?'element:ice':'element:fire';let n=c2Mark(m,other);bonus+=.04*n;if((e==='shock'&&n)||mode==='inferno'||mode==='shatter'||mode==='elements'){bonus+=.06*n;if(!s.echo)c2Consume(m,other)}}}
 if(key==='priest'){tag='holy';let n=c2Mark(m,tag);if(school==='inquisitor'&&['judgment','chain','verdict','pierce'].includes(mode)){bonus+=.065*n;consume=n>0}}
 if(key==='ninja'){tag='nin';let n=c2Mark(m,tag);if(['execute','chain','mirror'].includes(mode)){bonus+=.06*n;consume=n>0}}
 if(key==='necro'){tag='curse';let n=c2Mark(m,tag);bonus+=.035*n;if(['corpse','plague','chain'].includes(mode)){bonus+=.05*n;consume=n>0}}
 if(school==='chrono'){tag='time';bonus+=.04*c2Mark(m,tag);if(mode==='rewind'||mode==='anchor')consume=true}
 if(key==='summoner'){tag='command';if(st.command?.target===m&&st.command.end>clock)bonus+=.22}
 let ok=prev(m,mul*min(1.65,bonus),s,o);if(!ok||m.hp>=hp&&!m.dummy)return ok
 if(!s.echo&&!o.sub&&clock-(detailLastHit.get(m)??-1)>.17){
  detailLastHit.set(m,clock);detailHit(s,m,consume||C2_FINISH.has(mode))
 }
 if(!s.echo&&!o.sub){if(tag){if(consume)c2Consume(m,tag);else if(!((key==='thief'&&['backstab','execute'].includes(mode))||(key==='ninja'&&['execute','mirror','chain'].includes(mode))||(key==='necro'&&['corpse','plague'].includes(mode))))c2Tag(m,tag);if((consume||c2Mark(m,tag)===3)&&clock-(m.c2Hint||-5)>.8&&nums.length<55){m.c2Hint=clock;nums.push({x:m.x,y:m.boss?320:145,z:m.z,n:consume?'印記爆發':C2_LABEL[school]+' ×3',t:clock,heal:1})}}if(!o.cast?.c2Earn){if(o.cast)o.cast.c2Earn=1;c2Gain(school)}}
 if(key==='summoner'&&['homing','command'].includes(mode))st.command={target:m,end:clock+5}
 // Bosses retain immunity to knockdown; in public fields respect the server-controlled position.
 if(!m.boss&&!m.elite&&CF.mode!=='field'&&['slam','quake','roar','bind','smoke'].includes(mode)){m.frz=max(m.frz||0,clock+.34);if(!m.dummy&&mode==='roar'){let dx=m.x-P.x,dz=m.z-P.z,q=hypot(dx,dz)||1;m.kx+=dx/q*210;m.kz+=dz/q*210}}
 return ok
}}
{const prev=hurtMob;hurtMob=function(m,n,o){let hp=m?.hp,r=prev(m,n,o);if(hp>0&&m.hp<=0)c2CorpseAdd(m);return r}}
{const prev=hurtMe;hurtMe=function(n,x,z){if(!P.dead&&!P.ghost&&P.inv<=clock&&!P.dash){let a=c2State();if(a.shieldUntil>clock&&a.shield>0){let blocked=min(a.shield,max(0,n*.65));a.shield-=blocked;n-=blocked;if(blocked>0){c2Gain(a.guardSkill?c2Spec(a.guardSkill)?.[0]||'priest':'priest');if(a.guard>clock){a.guard=0;let s=a.guardSkill;if(s){let pt=c2Point();c2Arc(s,pt,140,1.15,s.mul*.65,new Map);c2Paint(s,pt,90)}}}}}return prev(n,x,z)}}
// A skill selects one of the actual mechanical behaviors. Capture origin once, so movement cannot move delayed attacks.
// 六把劍共用命中間隔，旋風跟隨施法者。重放刷新時保留同一組劍。
function bloodStorm(s){
 if(s.echo)return
 let old=!s.fake&&gOrb.find(o=>o.storm&&!o.s.fake&&o.end>clock)
 let state=old?.storm||{hit:new WeakMap(),phase:P.h||0}
 if(!s.fake)for(let o of gOrb)if(o.storm&&!o.s.fake)o.end=0
 let rad=c2Radius(s,155)
 for(let i=0;i<6;i++){
  let blade=glyph('greatsword','#ff5722')
  blade.scale.setScalar(34)
  let a=state.phase+i*TAU/6
  blade.position.set(P.x+sin(a)*rad,P.y+46,P.z+cos(a)*rad)
  blade.rotation.y=a+.65
  gOrb.push({ms:[blade],storm:state,s,i,rad,a,end:clock+6,nextSpark:clock+i*.025})
 }
}
function bloodTick(o,dt,owner){
 if(o.end<=clock||owner.dead)return
 let st=o.storm,rage=o.s.fake?clamp(Number(o.s.rage)||0,0,5):c2Res('berserk')
 let speed=3.2*(1+.10*rage)
 if(o.i===0)st.phase=(st.phase+dt*speed)%TAU
 let a=o.a=st.phase+o.i*TAU/6,x=owner.x+sin(a)*o.rad,z=owner.z+cos(a)*o.rad,y=owner.y+46+sin(a*2)*6
 let blade=o.ms[0];blade.position.set(x,y,z);blade.rotation.set(.08,a+.65,.12)
 if(clock>=o.nextSpark){
  o.nextSpark=clock+.16
  let tx=x+sin(a+.65)*44,tz=z+cos(a+.65)*44
  skillFXPart(o.s,{x:tx,y:y-owner.y,z:tz,b:owner.y,vx:-cos(a)*48,vz:sin(a)*48,vy:56,t:clock,life:.24,s:4,c:rage>=4?'#ffcf52':'#ff7435',g:1,air:1})
  if(!o.s.fake&&o.i%2===0)detailTrail(o.s,tx,y,tz,a+PI/2,32+rage*3,6,.13)
 }
 if(o.s.fake||o.i!==0)return
 // 每幀只掃一次怪物，計算最近一把劍的角距，避免低幀率漏判。
 for(let m of [...mobs]){
  if(!inRange(m,owner.y)||clock<(st.hit.get(m)||0))continue
  let dx=m.x-owner.x,dz=m.z-owner.z,d=hypot(dx,dz),r=m.r+24
  if(d>o.rad+48+r)continue;let inner=d<o.rad-42-r
  let delta=atan2(dx,dz)-a,angle=abs(delta-Math.round(delta/(TAU/6))*TAU/6)
  if(!inner&&d*sin(max(0,angle-min(.24,dt*speed)))>r+14)continue
  st.hit.set(m,clock+.46)
  let cast=new Map;cast.c2Earn=1
  gHit(m,o.s.mul*.24*(inner?.6:1)*(1+.06*rage),o.s,{cast,k:0,x:owner.x,z:owner.z})
 }
}
// Fourth-job patterns use the existing damage/LOS/network/FX interfaces; every row has its own geometry,
// resource interaction and role, not an independent damage multiplier or cooldown bypass.
function c2Fourth(s,o,point,st,cast,b,school){
 const raw=FOURTH_SKILLS[s.i-141]?.[9];if(!raw)return false
 const d=s.d,pat=raw.fourth,rr=c2Radius(s,170),fake=!!s.fake,boost=1+.045*(s.c2Boost||0),base=b*boost
 let tag=school==='hunter'||school==='ranger'||school==='engineer'?'aim':school==='assassin'?'poison':school==='inquisitor'||school==='cleric'?'holy':school==='shinobi'||school==='bladenin'?'nin':school==='hexer'||school==='bonemage'?'curse':school==='chrono'?'time':undefined
 let target=c2Targets(o,raw.reach||650,1.65,o.h,tag)[0]
 let aim=target?{...o,h:atan2(target.x-o.x,target.z-o.z)}:o
 let q=target?{x:target.x,z:target.z,y:target.y,h:aim.h}:point
 const later=(t,fn)=>c2Later(s,t,fn),paint=(pt,r=rr)=>c2WidePaint(s,pt,r)
 const circle=(pt,r=rr,m=base,filter)=>c2Circle(s,pt,r,m,cast,filter)
 const line=(pt,l,w,m=base,opts={})=>c2Line(s,pt,l,c2Size(s,w),m,cast,opts)
 const petOrder=()=>{if(!target||fake)return 0;st.command={target,end:clock+6};let ps=gPet.filter(p=>p.end>clock&&!p.s.fake&&c2Family(c2Spec(p.s)?.[0])==='summoner');for(let p of ps.slice(0,6)){p.command=target;p.next=Math.min(p.next,clock+.12)}return ps.length}
 const petN=raw.petCommand?petOrder():0
 if(pat==='focus'){
  if(raw.ammo&&!c2CanShoot(s,raw.ammo))return true
  if(!target){c2Trace(s,o,q,6);return true}
  let n=raw.hits||3;cast.c2Plan=new Map([[target,n]]);let shield=raw.shieldBonus&&st?Math.min(.25,st.shield/Math.max(1,DEF.hp)):0,holy=school==='cleric'&&!fake&&!s.echo?c2Spend(school):0,m=base*(1.85+shield+.05*holy)*(raw.requirePet&&!petN?.72:raw.petCommand&&petN?1.12:1)/n
  for(let j=0;j<n;j++)later(j*.12,()=>{if(target.hp<=0)return;let pt={x:target.x,z:target.z,y:target.y,h:aim.h};if(c2Dist(pt,o)>(raw.reach||650)+125||!losOk(o.x,o.z,pt.x,pt.z,o.y))return
   let a=raw.cross?c2At(pt,125,aim.h+(j%2?PI/2:-PI/2)):o,el=raw.elements?.[j],v=el?{...s,d:{...d,el}}:s
   c2Trace(v,a,pt,9);let model=artPlan[s.i][0];artMotion(v,model,a,pt,45,.28,raw.cross?65:100,38,raw.cross?12:32)
   c2Hit(target,v,m,cast,{x:a.x,z:a.z});if(j===n-1){paint(pt,Math.min(rr,190));if(raw.splash)circle(pt,rr,base*raw.splash,m=>m!==target)}
  });return true
 }
 if(pat==='ward'){
  if(st&&raw.reload&&!s.echo){st.ammo=6;st.load=0}
  c2Guard(s,raw.shield||.09);if(st){st.guardSkill=s;if(!s.echo&&raw.gain)c2Gain(school,raw.gain)}
  circle(o,rr,base*.9);paint(o);return true
 }
 if(pat==='mark'){
  const L=circle(q,rr,base*.85)
  if(!fake&&!s.echo){for(const m of L)c2Tag(m,raw.mark,2);if(raw.gain)c2Gain(school,raw.gain)}
  for(const m of L.slice(0,6))c2Trace(s,o,m,4);paint(q);return true
 }
 if(pat==='line'){
  line(aim,raw.len||850,raw.w||62,base*1.85,{far:!!raw.far})
  return true
 }
 if(pat==='fan'){
  let n=clamp((raw.n||4)+(d.c2Multi||0)+BL0('multi'),1,10),spread=(raw.spread||.18)*Math.min(1.4,Math.sqrt(c2Area(s)))
  for(let j=0;j<n;j++)c2Shot(s,o,o.h+(j-(n-1)/2)*spread,base*Math.min(.75,2.2/n),cast,{pierce:d.pierce??raw.pierce,ret:raw.ret||0,v:raw.v,life:raw.life,sz:(raw.sz||1)*Math.sqrt(c2Area(s))})
  return true
 }
 if(pat==='rake'){
  for(let j=0;j<(raw.n||3);j++){let side=(j-1)*125,a=c2At(o,Math.abs(side),o.h+(side<0?-PI/2:PI/2)),dest=c2At(o,raw.len||640,o.h+(1-j)*.19);a.h=atan2(dest.x-a.x,dest.z-a.z);later(j*.09,()=>line(a,c2Dist(a,dest),raw.w||70,base*.66))}
  return true
 }
 if(pat==='dash'){
  let l=raw.dist||340,end=line(o,l,raw.w||64,base*.95);if(!fake)c2Warp(s,end,.14)
  if(raw.fan)for(let j of [-1,1]){let a={...o,h:o.h+j*.32};line(a,l*.85,raw.w*.62,base*.38)}
  later(.13,()=>{circle(end,rr,base*.52);paint(end)});return true
 }
 if(pat==='wave'){
  let n=raw.n||3
  for(let j=0;j<n;j++){let pt=raw.layout==='fan'?c2At(o,raw.dist||200,o.h+(j-1)*1.04):c2At(o,75+j*(raw.dist||150));later(j*.12,()=>{circle(pt,rr,base*.65*(raw.petCommand&&petN?1.12:1));paint(pt)})}
  return true
 }
 if(pat==='rain'){
  let n=Math.min(18,(raw.n||9)+(d.c2Rain||0)),L=c2Targets(o,c2Size(s,650),1.7,o.h,tag),space=Math.min(1.6,Math.sqrt(c2Area(s)));cast.c2DropMax=3
  for(let j=0;j<n;j++){let pt;if(raw.layout==='grid'){let row=Math.floor(j/3),col=j%3-1;pt=c2At(o,(180+row*135)*space,o.h+col*.32)}
   else if(L[j])pt=L[j]
   else if(L.length===1&&L[0].boss&&j<3)pt=L[0]
   else pt=c2At({...q,h:o.h+j*2.39996},Math.min(rr*.8,160)*(1+Math.floor(j/5)*.4),o.h+j*2.39996)
   later(j*.075,()=>gDrop(pt.x,pt.z,rr,s.col,base*.52,s,.28,0,cast))}
  return true
 }
 if(pat==='zone'){
  if(raw.shield)c2Guard(s,raw.shield)
  for(let j=0;j<(raw.n||1);j++){let pt=raw.layout==='line'?c2At(o,125+j*(raw.fwd||155)):raw.layout==='triangle'?c2At(o,Math.min(rr*.82,270),o.h+j*TAU/3):raw.layout==='self'?o:q
   let el=raw.elements?.[j],v=el?{...s,d:{...d,el}}:s,kind=el==='ice'?'frostzone':c2Spec(s)[1];c2Entity(v,kind,pt,rr,base*.38/(raw.n>1?1.2:1),cast,raw.dur||3)}
  return true
 }
 if(pat==='anchor'){
  let prior=st?.shadow&&st.shadow.end>clock?st.shadow:null,end=prior||c2At(o,raw.dist||300)
  line(o,Math.max(100,c2Dist(o,end)),55,base*.85);circle(o,rr,base*.5);paint(o)
  if(prior){c2Warp(s,prior,.16);circle(prior,rr,base*.5);paint(prior)}else if(!fake){st.shadow={...o,end:clock+12};st.anchor=st.shadow}
  return true
 }
 return false
}

// Burst lanes are captured at release. A monster can receive at most one extra hit,
// only if it has not already been hit at burst time. Bosses keep their original hit budget.
function burstRelease(s,o,cast,b){
 const art=BurstArts.get(s.i)
 if(!art||s.echo)return
 const lanes=BurstArts.paths(art.style,art.tier,c2Area(s)).map(({w,pts})=>({w,pts:pts.map(([f,l,y])=>({...artOffset(o,f,l),y}))}))
 burstPaint(s,o,art,lanes)
 if(s.fake||P.ghost)return
 const owner=P,secondary={...s,d:{...s.d,el:null},echo:1},damage=b*[0,.32,.41,.49,.57][art.tier]
 c2Later(s,.36,()=>{
  if(owner!==P||P.ghost||P.dead)return
  const L=c2Targets(o,Math.max(...lanes.flatMap(l=>l.pts.map(p=>c2Dist(p,o)+l.w))))
  let n=0
  for(const m of L){
   if(m.boss||cast.has(m)||!inRange(m,o.y))continue
   const hit=lanes.some(({pts,w})=>pts.some((p,i)=>{
    if(!i)return false
    const a=pts[i-1],x=p.x-a.x,z=p.z-a.z,t=clamp(((m.x-a.x)*x+(m.z-a.z)*z)/(x*x+z*z||1))
    return hypot(m.x-a.x-t*x,m.z-a.z-t*z)<=w+m.r*.55
   }))
   if(!hit)continue
   c2Hit(m,secondary,damage,null,{sub:1,x:o.x,z:o.z})
   if(++n>=[0,3,5,8,12][art.tier])break
  }
 })
}

function c2Cast(s){
 let sp=c2Spec(s);if(!sp)return false;let [school,mode]=sp,d=s.d,o=c2Point(),fake=!!s.fake,st=fake?null:c2State(),cast=new Map,mark=school==='assassin'?'poison':school==='inquisitor'?'holy':school==='hunter'?'aim':school==='chrono'?'time':school==='hexer'?'curse':undefined
 if(st){st.school=school;st.last=s.n;if(!s.echo&&(C2_FINISH.has(mode)||school==='paladin'&&mode==='judgment'||s.i===31||s.i===64))s={...s,c2Boost:c2Spend(school)}}
 if(mode==='bloodstorm'){bloodStorm(s);return true}
 let b=s.mul*(d.tier>=4?1.24:1),r=c2Size(s,150),target=c2Targets(o,640,1.35,o.h,mark)[0],point=target?{x:target.x,z:target.z,y:target.y,h:o.h}:c2At(o,250)
 const line=(l,w,m=b,pt=o,opts={})=>c2Line(s,pt,l,c2Size(s,w),m,cast,opts),arc=(pt=o,rr=r,half=1.1,m=b,opts={})=>c2Arc(s,pt,rr,half,m,cast,opts),circle=(pt=point,rr=r,m=b)=>c2Circle(s,pt,rr,m,cast)
 const shot=(h,m=b,opt={})=>c2Shot(s,o,h,m,cast,opt),later=(t,f)=>c2Later(s,t,f),paint=(pt,rr)=>c2Paint(s,pt,rr)
 if(target&&['homing','aimed','execute','backstab','command','judgment','verdict'].includes(mode))o.h=atan2(target.x-o.x,target.z-o.z)
 if(!s.echo){artCast(s,o,point)
  if(!fake&&['heal','blessing','sanctuary','guard','counter','rewind'].includes(mode))detailHit(s,o)
 }
 if(mode!=='cannonade'&&mode!=='scatter')burstRelease(s,o,cast,b)
 if(d.fourth&&d.fourth!=='pet'&&c2Fourth(s,o,point,st,cast,b,school))return true
 // Existing model-aware summon creation is kept; its AI below is now separated by role.
 if(mode==='summon'){if(st&&c2Family(school)==='necro'&&!s.echo){let n=c2Corpses.filter(q=>q.owner===P&&q.end>clock&&c2Dist(q,o)<600).length;st.summonBoost=n?min(2,n):0;if(n){let used=c2Corpses.filter(q=>q.owner===P&&q.end>clock&&c2Dist(q,o)<600).slice(0,st.summonBoost);for(const q of used)q.ms.forEach(kill);c2Corpses=c2Corpses.filter(q=>!used.includes(q))}}return false}
 if(C2_PROJECTILE.has(mode)){
   let n=mode==='double'?2:mode==='burstshot'?3:mode==='volley'?Math.max(3,d.c2BaseN||d.n||1):mode==='fan'?Math.max(3,d.c2BaseN||d.n||1):mode==='scatter'?5:mode==='gun'?2:mode==='homing'?Math.max(1,d.c2BaseN||d.n||1):1
   n=clamp(n+(d.c2Multi||0)+BL0('multi'),1,10)
   if(['gun','scatter'].includes(mode)&&!c2CanShoot(s,mode==='scatter'?2:1))return true
   if(mode==='scatter')burstRelease(s,o,cast,b)
   let m=b*(n>1?Math.min(1,2.05/n):1.15),seq=['burstshot','volley','gun'].includes(mode),spread=(mode==='scatter'?.19:mode==='fan'?.18:mode==='volley'?.04:.10)*Math.min(1.4,Math.sqrt(c2Area(s)))
   for(let i=0;i<n;i++){let h=o.h+(i-(n-1)/2)*spread,go=()=>shot(h,m,{home:mode==='homing',ret:mode==='return',pierce:mode==='return'?99:mode==='markshot'?Math.max(1,d.pierce||0):d.pierce,boom:mode==='bomb'||d.c2BaseBoom?c2Size(s,d.c2BaseBoom||110):0,sz:(d.sz||1)*Math.sqrt(c2Area(s)),life:mode==='return'?1.18:undefined,v:mode==='gun'||mode==='scatter'?1380:undefined});seq?later(i*.075,go):go()}return true
 }
 if(mode==='double'||mode==='sweep'||mode==='cleave'||mode==='punch'||mode==='combo'||mode==='fury'){
   let count=mode==='double'?2:mode==='sweep'?2:mode==='cleave'?3:mode==='punch'?2:mode==='combo'?4:4,rr=c2Radius(s,mode==='punch'?140:mode==='fury'?220:175),m=b*(mode==='double'?1.10:mode==='fury'?1.75:1.4)/count*(1+.04*(s.c2Boost||0))
   cast.c2Melee=count;let broad=[47,60,135,137].includes(s.i),front=broad?1.75:1.3;let first=arc(o,mode==='fury'?rr*.58:rr,front,m,{k:60});for(let i=1;i<count;i++)later(i*.10,()=>{let h=o.h+(i%2?.32:-.32);let pt={...o,h};if(mode==='double'&&first.length){for(const t of first)if(c2Dist(t,o)<rr+45)c2Hit(t,s,m*1.12,cast);c2Slash(s,pt,rr)}else arc(pt,mode==='fury'?rr*.58:rr,broad?1.8:i===count-1?1.55:1.2,m,{k:i===count-1?150:0})});if(mode==='fury')later(.48,()=>{circle(o,rr,b*.5);c2WidePaint(s,o,rr)});return true
 }
 if(mode==='quake'){for(let i=0;i<3;i++)later(i*.105,()=>{let q=c2At(o,80+i*115);circle(q,c2Size(s,85+i*10),b*.52*(i===2?1+.07*(s.c2Boost||0):1));c2Trace(s,i?c2At(o,80+(i-1)*115):o,q,8);paint(q,75)});return true}
 if(mode==='slam'||mode==='roar'){let q=mode==='roar'||[15,64].includes(s.i)?o:c2At(o,75),rr=c2Radius(s,mode==='roar'?155:150);if(s.i===64){for(let i=0;i<3;i++)later(i*.12,()=>{circle(q,rr,b*(i===2?.82:.47)*(1+.045*(s.c2Boost||0)));c2WidePaint(s,q,rr*(.75+i*.12))})}else{circle(q,rr,b*1.5);c2WidePaint(s,q,rr)}return true}
 if(mode==='guard'||mode==='counter'){c2Guard(s,mode==='counter'?.13:.09);if(st)st.guardSkill=s;if(s.i===34){let rr=c2Radius(s,180);circle(o,rr,b*.8);c2WidePaint(s,o,rr)}else{arc(o,c2Size(s,[10,24].includes(s.i)?190:s.i===71?175:145),[10,24].includes(s.i)?1.55:1.35,b*([10,71].includes(s.i)?1.4:s.i===24?1.1:.8));paint(o,80)};return true}
 if(mode==='charge'||mode==='leap'||mode==='dragon'||mode==='lance'||mode==='draw'||mode==='pierce'){
   let l=mode==='charge'?Math.min(420,d.dist||290):mode==='leap'?285:mode==='dragon'?620:mode==='lance'?Math.min(650,d.len||420):mode==='draw'?340:Math.min(d.len||850,1150),w=mode==='dragon'?88:mode==='lance'?45:mode==='draw'?65:mode==='pierce'?50:65;
   if(school==='gunner'&&mode==='pierce'&&!c2CanShoot(s,2))return true
   if(mode==='leap'||mode==='dragon'){let end=c2At(o,l);if(!fake){P.vy=300;P.y+=12}later(.20,()=>{c2Warp(s,end,.16);if(mode==='dragon')line(l,w,b*.85,o);let rr=c2Radius(s,mode==='dragon'?240:180);circle(end,rr,b*(1+.06*(s.c2Boost||0)));c2WidePaint(s,end,rr)});return true}
   if(s.i===123){for(let i=0;i<3;i++)later(i*.14,()=>line(l,w,b*.60,{...o,h:o.h+(i-1)*.32},{far:1}));return true}
   let end=line(l,w,b*(mode==='draw'?1.45:mode==='pierce'?1.5:1.1)*(1+.04*(s.c2Boost||0)),o,{far:school==='ranger'||mode==='lance'});if(mode==='charge'){c2Warp(s,end,.12);arc(end,c2Size(s,145),1.25,b*.45)}return true
 }
 if(['backstab','execute','blink'].includes(mode)){
   if(!target){arc(o,r,1.2,b);return true}let h=atan2(target.x-o.x,target.z-o.z),q={x:target.x+sin(h)*(target.r+40),z:target.z+cos(h)*(target.r+40),y:target.y,h:h+PI}
   if(st&&mode==='blink'){st.shadow={...o,end:clock+8};st.anchor=st.shadow}
   c2Trace(s,o,q,5);c2Warp(s,q,.18);if(!fake)P.h=q.h
   let count=mode==='execute'?4:mode==='backstab'?2:1,m=b*(mode==='execute'?1.65:1.32)/count;cast.c2Plan=new Map([[target,count]])
   for(let i=0;i<count;i++)later(i*.09,()=>{if(c2Dist(target,q)<240)c2Hit(target,s,m,cast,{x:q.x,z:q.z});c2Slash(s,{...q,x:target.x,z:target.z},75,h+(i%2?1:-1));if(i===count-1&&[53,93].includes(s.i)){let rr=c2Size(s,185),pt={x:target.x,z:target.z,y:target.y,h:q.h};c2Circle(s,pt,rr,b*.55,cast,m=>m!==target);c2WidePaint(s,pt,rr)}});return true
 }
 if(['recall','shadowline','mirror'].includes(mode)){
   let anchor=st?.shadow&&st.shadow.end>clock?st.shadow:c2At(o,-150),end=c2At(o,280);if(st)st.shadow={...o,end:clock+8}
   line(325,65,b*.72,o);later(.17,()=>{let a={...anchor,h:atan2(end.x-anchor.x,end.z-anchor.z)};line(c2Dist(anchor,end),65,b*.62,a);if(mode==='recall'){let rr=c2Radius(s,180);circle(o,rr,b*.52);circle(anchor,rr,b*.52);c2WidePaint(s,o,rr);c2WidePaint(s,anchor,rr);c2Warp(s,anchor,.12)}if(mode==='shadowline'){let rr=c2Radius(s,175);circle(end,rr,b*.5);c2WidePaint(s,end,rr)}if(mode==='mirror'){let rr=c2Radius(s,175);if(s.i===54)c2Entity(s,'singularity',end,rr,b*.38*(1+.09*(s.c2Boost||0)),cast,4);else{circle(end,rr,b*.58*(1+.09*(s.c2Boost||0)));c2WidePaint(s,end,rr)}}});return true
 }
 if(['trap','frostzone','fireline','smoke','bind','timezone','singularity','blessing','sanctuary'].includes(mode)){
   if(mode==='trap'){c2Entity(s,'trap',c2At(o,65),c2Radius(s,125),b*1.5,cast,6);return true}
   if(mode==='fireline'){let rr=c2Radius(s,110);for(let i=0;i<3;i++){let q=s.i===104?c2At(o,Math.min(250,rr*.8),o.h+(i-1)*1.55):c2At(o,90+i*145);c2Entity(s,'fire',q,rr,b*.38,cast,s.i===104?3:2.25)}return true}
   if(mode==='smoke'){c2Guard(s,.07);c2Entity(s,'smoke',c2At(o,120),c2Radius(s,150),b*.38,cast,2.4);return true}
   if(mode==='timezone'&&st)st.anchor={...o,hp:P.hp,end:clock+8}
   let rr=c2Radius(s,mode==='sanctuary'?280:mode==='singularity'?200:155);c2Entity(s,mode,s.i===79?o:point,rr,b*(mode==='sanctuary'?.34:.45),cast,mode==='sanctuary'?4:3);if(mode==='sanctuary'||mode==='blessing')c2Guard(s,.10);return true
 }
 if(mode==='chain'||mode==='chainpunch'){if(!target)c2Trace(s,o,point,6);let count=mode==='chainpunch'?5:clamp((d.c2BaseN||d.n||5)+(d.c2Chain||0),3,12),cur=target||c2Targets(o,420)[0],seen=new Set,a=o;
   for(let i=0;i<count&&cur;i++){let q=cur,pt={x:q.x,z:q.z,y:q.y,h:o.h};c2Trace(s,a,pt,7);c2Hit(q,s,b*(i===0?1.15:mode==='chainpunch'?.42:.72),cast);seen.add(q);a=pt;cur=c2Targets({...pt,h:o.h},c2Size(s,420)).find(m=>!seen.has(m));if(!cur&&mode==='chainpunch'&&q.hp>0)cur=q}return true}
 if(['meteor','barrage','cannonade','icewall','judgment','verdict','swordfall'].includes(mode)){
   let count=({9:5,33:7,37:8,41:12,48:5,52:16,62:10,66:10,73:6,78:6,80:6,139:10})[s.i]||(mode==='meteor'?5:mode==='barrage'?9:mode==='cannonade'?8:mode==='icewall'?6:mode==='judgment'?4:mode==='verdict'?6:8)
   if(mode==='cannonade'&&!c2CanShoot(s,3))return true
   if(mode==='cannonade')burstRelease(s,o,cast,b)
   count=Math.min(18,count+(d.c2Rain||0));let L=c2Targets(o,c2Size(s,600),1.65,o.h,mark),rr=c2Radius(s,mode==='barrage'?125:mode==='icewall'?105:mode==='swordfall'?135:130),spacing=Math.min(1.6,Math.sqrt(c2Area(s)))
   if(s.i===80)L.sort((a,b)=>Number(!!b.boss)-Number(!!a.boss))
   cast.c2DropMax=mode==='verdict'||mode==='swordfall'?4:3
   for(let i=0;i<count;i++){let q,cols=mode==='barrage'||mode==='cannonade'?3:2
    if(mode==='barrage'||mode==='cannonade'){let row=Math.floor(i/cols),col=i%cols-1;q=c2At(o,(155+row*120)*spacing,o.h+col*(.34-row*.025))}
    else if(mode==='icewall')q=c2At(o,(90+Math.floor(i/2)*130)*spacing,o.h+(i%2?.27:-.27))
    else if(s.i===80&&L[0]?.boss&&i<cast.c2DropMax)q=L[0]
    else if(L[i])q=L[i]
    else if(L.length===1&&L[0].boss&&i<cast.c2DropMax)q=L[0]
    else{let j=i-L.length,anchor=L.length?point:c2At(o,280),a=o.h+(j*2.39996);q=c2At({...anchor,h:a},Math.min(rr*.85,180)*(1+Math.floor(j/5)*.48),a)}
    let p={x:q.x,z:q.z,y:q.y,h:o.h};later(i*(mode==='barrage'?.065:.085),()=>gDrop(p.x,p.z,rr,s.col,b*(mode==='verdict'||mode==='swordfall'?.48:.58)*(1+.04*(s.c2Boost||0)),s,.25,mode==='meteor'||mode==='cannonade'?1:0,cast))}return true
 }
 if(mode==='aimed'){line(1150,62,b*1.95*(1+.07*(s.c2Boost||0)),o,{far:1});return true}
 if(mode==='breath'){for(let i=0;i<3;i++)later(i*.13,()=>arc(c2At(o,50+i*25),c2Size(s,310),.76,b*.6));return true}
 if(mode==='heal'){circle(o,c2Radius(s,170),b*(s.i===72?1.15:1.02));let n=st?c2Spend('priest'):0;if(st&&n)P.hp=min(DEF.hp,P.hp+DEF.hp*.006*n);c2Guard(s,.05+.015*n);c2WidePaint(s,o,c2Radius(s,170));return true}
 if(mode==='command'){if(st&&target)st.command={target,end:clock+6};let pets=gPet.filter(p=>!p.s.fake&&c2Family(c2Spec(p.s)?.[0])==='summoner'&&p.end>clock);if(pets.length&&target){for(const p of pets.slice(0,6)){p.next=clock+.04;p.command=target;c2Trace(s,{x:p.x,z:p.z,y:o.y},point,4)}}let rr=c2Radius(s,160);circle(point,rr,b*(pets.length?1.2:.7));c2WidePaint(s,point,rr);return true}
 if(mode==='anchor'||mode==='rewind'){let a=st?.anchor&&st.anchor.end>clock?st.anchor:null;if(st){for(const k of 'VQE')if(SL?.[k]?.i!==s.i)reduceSkillCD(k,mode==='rewind'?1:.55);if(mode==='rewind'&&a){c2Warp(s,a,.18);P.hp=Math.min(DEF.hp,Math.max(P.hp,Math.min(a.hp||P.hp,P.hp+DEF.hp*.08)));st.anchor=null}else st.anchor={...o,hp:P.hp,end:clock+8}}let rr=c2Radius(s,170),q=a||(mode==='rewind'?o:point);circle(q,rr,b*1.3);c2WidePaint(s,q,rr);return true}
 if(mode==='reap'){let L=arc(o,c2Radius(s,185),1.5,b*1.3);if(st&&L.length){P.hp=min(DEF.hp,P.hp+DEF.hp*.025);c2Gain('necro')}return true}
 if(mode==='curse'){let L=c2Targets(point,c2Radius(s,235)),first=target||L[0];if(first){let a={x:first.x,z:first.z,y:first.y,h:o.h};for(const m of L.slice(0,12)){c2Trace(s,a,m,4);c2Hit(m,s,b*.7,cast);if(!fake)c2Tag(m,'curse')}c2Entity(s,'curse',a,c2Size(s,140),b*.30,cast,2.8)}else circle(point,c2Radius(s,180),b*.6);return true}
 if(mode==='corpse'||mode==='plague'){let n=fake?0:c2CorpseUse(s,o,mode==='plague'?5:3,b*.92,cast);let rr=c2Radius(s,220),L=c2Targets(o,c2Size(s,530)).filter(m=>c2Mark(m,'curse')>0);for(const m of L.slice(0,10)){c2Hit(m,s,b*.73,cast);paint(m,52)}if(mode==='plague'){c2Circle(s,o,rr,b*.65,cast,m=>!L.includes(m));c2WidePaint(s,o,rr)}else if(!n&&!L.length){circle(point,rr,b*.75);c2WidePaint(s,point,rr)}return true}
 if(mode==='inferno'||mode==='shatter'||mode==='elements'){let types=mode==='inferno'?['fire','fire']:mode==='shatter'?['ice','shock']:['fire','ice','shock'];types.forEach((el,i)=>later(i*.18,()=>{let z={...s,d:{...d,el}},rr=c2Radius(s,220),pt=mode==='shatter'?o:mode==='elements'?c2At(o,i===types.length-1?0:100,o.h+(i-.5)*1.5):i===0?point:c2At(o,260);let radius=rr*(i===types.length-1?1:.75);c2Circle(z,pt,radius,b*(i===types.length-1?.92:.6),cast);c2WidePaint(s,pt,radius);if(i)for(const m of c2Targets(pt,radius).slice(0,8))if(c2Mark(m,'element:fire')||c2Mark(m,'element:ice'))c2Trace(s,pt,m,6)}));return true}
 if(mode==='detonate'){let es=c2Entities.filter(q=>q.kind==='trap'&&q.owner===P),ps=gPet.filter(p=>!p.s.fake&&c2Spec(p.s)?.[0]==='engineer');if(!fake){for(const e of es){circle(e.o,c2Radius(s,200),b*.8);c2WidePaint(s,e.o,c2Radius(s,200));e.end=0}for(const p of ps.slice(0,3)){let q={x:p.x,z:p.z,y:gy(p.x,p.z),h:o.h};circle(q,c2Radius(s,200),b*.8);c2WidePaint(s,q,c2Radius(s,200));p.end=0}}if(!es.length&&!ps.length){circle(point,c2Radius(s,200),b*.9);c2WidePaint(s,point,c2Radius(s,200))}return true}
 // Defensive fallback for unknown future modes.
 console.warn('BlueSky unsupported combat mode',mode,s.i);arc(o,r,1.0,b);return true
}
function c2Tick(dt){if(!P)return;for(const e of c2Entities){if(e.owner!==P||e.end<=clock||P.dead)continue;if(clock<e.next)continue;e.next=clock+(e.kind==='trap'?.12:.6);let L=c2Targets(e.o,e.r);if(e.kind==='trap'){if(!L.length)continue;e.end=clock;skillFXScope(e.s,()=>{c2Circle(e.s,e.o,e.r,e.mul,e.cast);c2Paint(e.s,e.o,e.r)});continue}
  if(['blessing','sanctuary'].includes(e.kind)&&c2Dist(P,e.o)<e.r){let st=c2State();st.shield=min(DEF.hp*.20,max(st.shield,DEF.hp*.065));st.shieldUntil=clock+1.25}
  for(const m of L){c2Hit(m,e.s,e.mul,e.cast);if(!m.boss&&!m.elite&&CF.mode!=='field'){if(['frostzone','smoke','bind','timezone'].includes(e.kind))m.frz=max(m.frz||0,clock+.45);if(e.kind==='singularity'){let dx=e.o.x-m.x,dz=e.o.z-m.z,w=hypot(dx,dz)||1;m.kx+=dx/w*260;m.kz+=dz/w*260}}}
 }c2Entities=c2Entities.filter(e=>{if(e.owner===P&&e.end>clock&&!P.dead)return true;e.ms.forEach(kill);return false});c2Corpses=c2Corpses.filter(q=>{if(q.owner===P&&q.end>clock)return true;q.ms.forEach(kill);return false})
 if(clock<c2HudTime)return;c2HudTime=clock+.2;let el=document.getElementById('combat-core');if(!el)return;let st=c2State(),k=st.school;if(!k){el.hidden=true;return}let key=c2Family(k),label=C2_LABEL[k],v=['gunner'].includes(key)?(st.load>clock?'裝填中':st.ammo+'/6'):key==='necro'?c2Corpses.length+' 魂':key==='summoner'?(st.command?.end>clock?'集火中':'自由攻擊'):['shadow','chrono'].includes(key)?((st.shadow?.end>clock||st.anchor?.end>clock)?'已記錄':'未記錄'):c2Res(k)+'/5';el.hidden=false;el.textContent=label+' '+v+(st.shieldUntil>clock&&st.shield>0?' · 護盾 '+Math.round(st.shield):'');statusMapLayout()
}
// Role-specific summons. Turrets hold their ground; shadow clones stay at the cast point;
// spirit beasts / skeletons chase designated targets, and angels are stationary support.
function c2PetTick(p,dt){let spec=c2Spec(p.s);if(!spec||spec[1]!=='summon')return false;let k=spec[0],family=c2Family(k),melee=['summoner','necro'].includes(family),turret=['hunter','gunner','engineer'].includes(k),angel=k==='cleric'
 if(!p.c2Init){p.c2Init=1;p.mul=CombatBalance.pet(p.s,p.n,p.rate,melee,p.boom);p.h.visible=false;p.g.scale.multiplyScalar(({105:2.15,114:1.45,111:1.65,101:1.2,97:1.5,132:1.7,59:1.6,76:1.55})[p.s.i]||1.25);let o=c2Point(),a=P.h+PI+(p.i-(p.n-1)/2)*.65,pt=c2At(o,turret?105:70,a);p.x=pt.x;p.z=pt.z;p.c2Home={...pt};if(family==='necro'&&!p.s.fake){let q=c2State().summonBoost||0;p.mul*=1+q*.12;p.end+=q*.5}}
 let o={x:p.x,z:p.z,y:gy(p.x,p.z),h:P.h},c=!p.s.fake&&family==='summoner'?c2State().command:null,target=p.command?.hp>0?p.command:c?.end>clock&&c.target.hp>0?c.target:c2Targets(o,melee?450:560,PI,P.h,turret?'aim':undefined)[0]
 if(target&&c2Dist(target,o)>650)target=null
 if(melee){let dest=target||P,dist=c2Dist(dest,o);if(dist>(target?target.r+35:90)){let a=atan2(dest.x-o.x,dest.z-o.z),q=c2At(o,Math.min(280*dt,dist-30),a);p.x=q.x;p.z=q.z}}
 let y=gy(p.x,p.z)+(melee?9:turret?25:58)+sin(clock*5+p.i)*(melee?2:4);p.g.position.set(p.x,y,p.z);p.h.position.set(p.x,y+8,p.z)
 if(target){p.g.rotation.y=atan2(target.x-p.x,target.z-p.z);if(clock>=p.next){if(melee&&c2Dist(p,target)<target.r+48){p.next=clock+max(.55,p.rate);let cast=new Map;c2Hit(target,p.s,p.mul,cast,{x:p.x,z:p.z});if([101,105,114].includes(p.s.i)||p.s.d.petSplash){let pt={x:target.x,z:target.z,y:target.y,h:p.g.rotation.y},rr=c2Size(p.s,p.s.d.petSplash||(p.s.i===105?140:95));for(const m of c2Targets(pt,rr).filter(m=>m!==target).slice(0,6))c2Hit(m,p.s,p.mul*(family==='summoner'||family==='necro'?.48:.35),cast,{x:p.x,z:p.z});if(p.s.i===105||p.s.d.petSplash)c2Paint(p.s,pt,rr)}c2Slash(p.s,{...o,h:p.g.rotation.y},60)}else if(!melee){p.next=clock+max(.48,p.rate);c2Shot(p.s,o,p.g.rotation.y,p.mul,new Map,{boom:p.boom,sz:.75,v:920});if(angel&&!p.s.fake&&c2Dist(P,o)<210){let a=c2State();a.shield=max(a.shield,DEF.hp*.025);a.shieldUntil=clock+.75}}}}
 return true
}
{const old=gClear;gClear=function(){for(const e of [...c2Entities,...c2Corpses])e.ms.forEach(kill);c2Entities=[];c2Corpses=[];c2HudTime=0;return old()}}
{const old=gTick;gTick=function(dt){old(dt);c2Tick(dt)}}
// Distinct wind-up and recovery. This uses the existing procedural rig and controller.

{const old=heroPose;heroPose=function(t){let B=old(t),A=P.act,sp=A?.k==='G'&&c2Spec(A.s);if(!sp||P.dead)return B;let mode=sp[1],u=clamp((clock-A.t0)/A.len),w=sin(u*PI),release=u<A.at/A.len?0:sin(PI*clamp((u-A.at/A.len)/(1-A.at/A.len)));
 let z={...B};if(['charge','blink','backstab','execute','leap','dragon'].includes(mode)){z.lean=.67*w;z.lR=-.65*w;z.lL=.65*w;z.aR=-1.5*w;z.aL=-1.2*w}
 else if(['guard','counter','heal','sanctuary','blessing'].includes(mode)){z.aR=-1.45*w;z.aL=-1.2*w;z.zR=.45;z.zL=.45;z.lean=-.18*w}
 else if(C2_MELEE.has(mode)){z.lean=.2*w;z.aR=-1.8*w+.8*release;z.aL=-.85*w;z.tw=(u<.5?-.35:.35)*w;z.gw=(B.gw||0)-.55*w}
 else if(C2_PROJECTILE.has(mode)||['aimed','pierce'].includes(mode)){z.aR=-1.0*w;z.aL=-.85*w;z.lean=-.16*release}
 else{z.aR=-1.55*w;z.aL=-1.4*w;z.zL=.65;z.zR=.65;z.lean=-.18*w}return lp(B,pz(z),.75*w)}}
window.__combat2={spec:C2_SPEC,state:()=>P?.__c2,entities:()=>c2Entities.length,corpses:()=>c2Corpses.length}

// ---------- 輸入 ----------
const MV={KeyW:'U',ArrowUp:'U',KeyS:'D',ArrowDown:'D',KeyA:'L',ArrowLeft:'L',KeyD:'R',ArrowRight:'R'},AC={KeyZ:'Z',KeyV:'V',KeyQ:'Q',KeyE:'E',KeyX:'X',Space:'X',ShiftLeft:'X',KeyH:'H',KeyF:'U'}
addEventListener('keydown',e=>{if(MV[e.code]){keys[MV[e.code]]=1;e.preventDefault();return}
 if(e.code==='Escape'&&$('sheet').hidden&&$('bless').hidden){pause();return}
 if(e.code==='KeyM'&&!e.repeat&&!e.isComposing&&!e.target?.isContentEditable&&!/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||'')){e.preventDefault();e.stopPropagation();try{if(parent.worldMapOpen){parent.worldMapOpen();return}}catch(_){}mini.classList.toggle('big');mT=0;return}let k=AC[e.code];if(!k)return;e.preventDefault();if(e.repeat)return;if(k==='Z'||k==='V')hold[k]='k';act(k)})
addEventListener('keyup',e=>{if(MV[e.code])delete keys[MV[e.code]];let k=AC[e.code];if(k)delete hold[k]})
addEventListener('blur',()=>{keys={};hold={};stick=null;nub()})
hud.addEventListener('contextmenu',e=>e.preventDefault())
hud.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY,on:true}}else if(stick&&stick.id===e.pointerId)stickTo(e)})
hud.addEventListener('pointerdown',e=>{window.focus();if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY,on:true};return}
 if(!stick&&e.clientX<W*.5){hud.setPointerCapture(e.pointerId);stick={id:e.pointerId,cx:e.clientX,cy:e.clientY,x:0,z:0};nub()}})
const up=e=>{if(e.pointerType==='mouse')delete hold.Z;if(stick&&stick.id===e.pointerId){stick=null;nub()}}
addEventListener('pointerup',up);addEventListener('pointercancel',up)
function stickTo(e){let R=min(W,H)*.13,dx=e.clientX-stick.cx,dz=e.clientY-stick.cy,l=hypot(dx,dz);if(l>R*1.5){stick.cx+=dx/l*(l-R*1.5);stick.cy+=dz/l*(l-R*1.5);dx=e.clientX-stick.cx;dz=e.clientY-stick.cy;l=hypot(dx,dz)}let k=l<R*.18?0:min(1,l/R)/l;stick.x=dx*k;stick.z=dz*k;nub()}
function nub(){let p=$('pad'),R=min(W,H)*.13;if(!TOUCH)return;p.style.left=(stick?stick.cx:R*1.7)+'px';p.style.top=(stick?stick.cy:H-R*1.75)+'px';p.firstElementChild.style.transform=stick?'translate('+stick.x*R*.8+'px,'+stick.z*R*.8+'px)':''}
for(const k of ['Z','V','Q','E','X','H','U']){let b=$('b'+k);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(k==='Z'||k==='V')hold[k]='b';act(k)});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>delete hold[k])}
function pause(){if(!running)return;running=false;keys={};hold={};$('title').textContent='暫停';$('quit').textContent='放棄，回主城';$('go').textContent='繼續';$('info').innerHTML=HELP;show('sheet')}
$('pause').onclick=pause;mini.onclick=()=>{mini.classList.toggle('big');mT=0};$('snd').onclick=()=>{if(LINK)try{if(typeof parent.gameSoundToggle==='function'){window.gameSoundSet(parent.gameSoundToggle());return}}catch{}window.gameSoundSet({volume:sfxVolume,muted:!mute})}
const RULE=(CF.mode==='boss'?'首領挑戰：直接帶著一組祝福打<b>'+CF.C.boss.n+'</b>，看你能多快打倒牠！<br>':'')+(CF.mods.length?'今日詞綴：'+CF.mods.map(k=>'<b>'+MODS[k].n+'</b>（'+MODS[k].d+'）').join('、')+'<br>':'')+(CF.mode==='boss'?'':CF.mode==='quick'?'5 分鐘快速探險：打倒<b>'+ZONE[CF.isl].n+'</b>的<b>島主</b>就完成！<br>':Math.round(CF.time/60)+' 分鐘內在'+(CF.n>1?CF.n+' 座島':ZONE.g.n)+'練到最強，時間到就要打<b>'+CF.C.boss.n+'</b>！<br>')+'打怪升級選<b>祝福</b>，打贏<b>光圈、寶箱兔、精英怪</b>拿<b>遺物</b>。<br>'+(CF.mode==='quick'?'':'每座島的<b>島主</b>會掉<b>星印</b>，拿越多最後首領越弱。<br>'),HELP=RULE
$('go').onclick=()=>{if(LINK&&ended){let b=result();return parent.exDone(b)}isleAudioWake();if(ended||!run)newRun();show(null);running=true;window.focus()}
// 跑不順時自動降低畫質
let qual=1,slow=0
// 卡的時候先關陰影、再少量降解析度（電腦最低保留原生解析度），順了會再調回來；開面板時不算
let fast=0
function tune(ms){if(!running||document.hidden||ms>200)return;try{if(parent!==window&&parent.eval('modal'))return}catch(e){}slow=slow*.97+ms*.03;if(slow>30){fast=0;if(sun.castShadow){sun.castShadow=false;slow=15}else if(qual>.7){qual=max(.7,qual*.85);slow=15;size()}}else if(slow<18&&(qual<1||!sun.castShadow)){if(++fast>300){fast=0;if(qual<1){qual=min(1,qual/.85);size()}else if(GFXQ().shadow)sun.castShadow=true}}else fast=0}
function size(){W=innerWidth;H=innerHeight;let D0=min(GFXQ().dpr[TOUCH?0:1],devicePixelRatio||1),d=max(min(1,D0),D0*qual);ren.setPixelRatio(d);ren.setSize(W,H,false);BL.size(round(W*d),round(H*d));let e=min(2,devicePixelRatio||1);hud.width=W*e;hud.height=H*e;g2.setTransform(e,0,0,e,0,0);cam.aspect=W/H;cam.updateProjectionMatrix();nub()}
addEventListener('resize',size)
hero=Cat.build(LINK?LINK.opt:{kind:kindOf(CLS.job),job:CLS.job,tier:CLS.tier,girl:false,eq:{}});hero.ph=0;solid(hero.root);scene.add(hero.root)
if(LINK){$('who').textContent=LINK.name;$('job').textContent=LINK.job+(DF.n!=='普通'?'・'+DF.n:'');$('quit').hidden=false;['t','r','b','l'].forEach((k,i)=>document.documentElement.style.setProperty('--s'+k,LINK.safe[i]));window.gameSoundSet({volume:LINK.vol??1,muted:LINK.vol===0});try{if(typeof parent.gameSoundState==='function')window.gameSoundSet(parent.gameSoundState())}catch{}skBtns()}
let quitT=-1e9;$('quit').onclick=()=>{if(!run||clock-run.t0<1||ended){return ended?parent.exDone(result()):parent.exQuit()}if(performance.now()-quitT>4000){quitT=performance.now();$('quit').textContent='確定放棄？再按一次';return}ended=true;run.win=false;parent.exDone(result())}
function result(){return {win:run.win,lv:run.lv,kills:run.kills,elites:run.elites,events:run.events,seal:run.seal.length,chests:run.open.length,time:(run.endT||clock)-run.t0,boss:run.win?run.endT-run.bossT:0}}
window.exBye=()=>{running=false;bye=true;try{sfxGain?.disconnect();if(ac&&!sharedAudio)ac.close().catch(()=>{});ren.dispose();ren.forceContextLoss()}catch{}}
size();newRun();running=false;$('info').innerHTML=HELP;$('go').disabled=false;$('go').textContent='開始';show('sheet');setTimeout(()=>window.loadDone&&loadDone(),LINK&&(LINK.mode==='town'||LINK.mode==='field')?700:250)
let prev=performance.now(),bye=false
function frame(now){if(GFXQ().fps<60&&now-prev<1000/GFXQ().fps-3){if(!ISLE.manual&&!bye)requestAnimationFrame(frame);return}let dt=clamp((now-prev)/1000,0,.1);tune(now-prev);prev=now;if(running){let r=dt;while(r>1e-4){let d=min(r,1/30);step(d);r-=d}};view(dt,now/1000);if(!ISLE.manual&&!bye)requestAnimationFrame(frame)}
// 測試用：手動一格一格跑
window.ISLE={snap(){camX=P.x;camZ=P.z;camY=P.y},manual:/[?&]manual/.test(location.search),step(n=1){for(let i=0;i<n;i++)if(running)step(1/60)},draw(){view(1/60,clock)},act,CF,ZONE,get keys(){return keys},get hold(){return hold},spawn,elite,newEvent,toBoss,hurtMe,hurtMob,choose,hAt,tryMove,reach,WORLD,get s(){return {P,mobs,warns,shots,room,run,bushes,blocks,boss,clock,running,ended,cam,ren}},set go(v){running=v}}
requestAnimationFrame(frame)
})()
