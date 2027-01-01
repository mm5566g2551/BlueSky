// 貓咪商城（楓之谷／RO 風格的購物商城）
// 貓掌點只能在遊戲裡賺：每日登入、升級、打倒首領、時光裂隙、遊玩時間。不支援真實付款。
// 商品存在角色存檔（save() 的 cash 欄位），會跟著雲端存檔走。
// 外觀類（頭飾、披風、染色、武器外觀）是 3D 模型（catkit.js 的 cosHat／cosCape／wskin），
// 特效、坐騎、名牌畫在 2D 畫面上，寵物是一隻小 3D 貓，會幫忙撿東西。
const CASH_ITEMS=[
 // 頭飾
 {id:'starhood',cat:'頭飾',slot:'hat',name:'星夜貓兜帽',icon:'🌟',price:400,desc:'綴著星星、有小貓耳的深藍兜帽。'},
 {id:'bow',cat:'頭飾',slot:'hat',name:'粉紅大蝴蝶結',icon:'🎀',price:300,desc:'歪戴在耳朵旁的蝴蝶結。'},
 {id:'crown',cat:'頭飾',slot:'hat',name:'小貓皇冠',icon:'👑',price:600,desc:'鑲著寶石的金色小皇冠。'},
 {id:'flower',cat:'頭飾',slot:'hat',name:'春日花圈',icon:'🌸',price:350,desc:'四色小花編成的花圈。'},
 {id:'witch',cat:'頭飾',slot:'hat',name:'南瓜魔女帽',icon:'🧙',price:450,desc:'尖尖彎彎的紫色魔女帽。'},
 {id:'straw',cat:'頭飾',slot:'hat',name:'夏日草帽',icon:'👒',price:300,desc:'寬帽簷，綁著紅緞帶。'},
 {id:'halo',cat:'頭飾',slot:'hat',name:'天使光環',icon:'😇',price:700,desc:'頭上飄著光環，背後有小翅膀。'},
 {id:'santa',cat:'頭飾',slot:'hat',name:'聖誕貓帽',icon:'🎅',price:350,desc:'毛茸茸的紅色聖誕帽。'},
 {id:'gcrown',cat:'頭飾',slot:'hat',name:'黃金大皇冠',icon:'💛',price:0,gacha:1,desc:'扭蛋限定。比小皇冠更大更閃。'},
 {id:'unicorn',cat:'頭飾',slot:'hat',name:'獨角獸髮箍',icon:'🦄',price:0,gacha:1,desc:'扭蛋限定。彩色螺旋角。'},
 {"id":"hat_pudding","cat":"頭飾","slot":"hat","name":"焦糖布丁帽","icon":"✦","price":400,"desc":"奶油布丁、焦糖醬與小巧焦糖珠。 純外觀。"},
 {"id":"hat_berry","cat":"頭飾","slot":"hat","name":"草莓甜心帽","icon":"✦","price":450,"desc":"紅莓果實與翠綠葉冠。 純外觀。"},
 {"id":"hat_mushroom","cat":"頭飾","slot":"hat","name":"森林蘑菇帽","icon":"✦","price":450,"desc":"棕紅菇傘配奶白斑點。 純外觀。"},
 {"id":"hat_sailor","cat":"頭飾","slot":"hat","name":"晴海水手帽","icon":"✦","price":400,"desc":"奶白船帽、海軍藍帽帶與小船錨。 純外觀。"},
 {"id":"hat_tea","cat":"頭飾","slot":"hat","name":"午後茶杯帽","icon":"✦","price":500,"desc":"薄荷瓷杯、茶色液面與小杯耳。 純外觀。"},
 {"id":"hat_pancake","cat":"頭飾","slot":"hat","name":"蜂蜜鬆餅帽","icon":"✦","price":500,"desc":"三層鬆餅、奶油方塊與糖漿。 純外觀。"},
 {"id":"hat_top","cat":"頭飾","slot":"hat","name":"月夜禮帽","icon":"✦","price":550,"desc":"深紫迷你禮帽與銀月飾品。 純外觀。"},
 {"id":"hat_pear","cat":"頭飾","slot":"hat","name":"蜜梨果帽","icon":"✦","price":450,"desc":"蜜梨谷的金黃果實與綠葉。 純外觀。"},
 {"id":"hat_frost","cat":"頭飾","slot":"hat","name":"冰晶髮冠","icon":"✦","price":550,"desc":"中央冰晶與左右小晶簇。 純外觀。"},
 {"id":"hat_drum","cat":"頭飾","slot":"hat","name":"小小鼓手帽","icon":"✦","price":500,"desc":"紅金迷你軍鼓帽與斜放鼓棒。 純外觀。"},
 // 背飾共用 cape 槽位（保留舊存檔和多人同步相容性）。
 {id:'cloudcape',cat:'背飾',slot:'cape',name:'雲朵披風',icon:'☁️',price:500,desc:'領口有一圈雲朵的白披風。'},
 {id:'starcape',cat:'背飾',slot:'cape',name:'星空披風',icon:'🌌',price:550,desc:'深藍底、點綴金色星星。'},
 {id:'sakura',cat:'背飾',slot:'cape',name:'櫻花披風',icon:'🌷',price:500,desc:'飄著小花瓣的粉紅披風。'},
 {id:'batcape',cat:'背飾',slot:'cape',name:'小蝙蝠斗篷',icon:'🦇',price:550,desc:'下襬是蝙蝠翅膀的形狀。'},
 {id:'guardcape',cat:'背飾',slot:'cape',name:'經典戰士披風',icon:'🧣',price:450,desc:'原本戰士的紅色披風，所有職業均可穿戴，純外觀。'},
 {id:'heritagecape',cat:'背飾',slot:'cape',name:'金邊徽章披風',icon:'✨',price:600,desc:'沿用原四轉金邊披風與獸王徽章造型，所有職業均可穿戴，純外觀。'},
 {id:'back_feather',cat:'背飾',slot:'cape',name:'晨曦羽翼',icon:'🪽',price:650,desc:'珍珠白羽毛與淡金扣飾，柔和的雙層小羽翼。 所有職業可穿戴，純外觀。'},
 {id:'back_butterfly',cat:'背飾',slot:'cape',name:'夢幻蝶翼',icon:'🦋',price:650,desc:'薰衣草紫與蜜桃粉的四瓣蝴蝶翼。 所有職業可穿戴，純外觀。'},
 {id:'back_crystal',cat:'背飾',slot:'cape',name:'冰晶簇',icon:'💎',price:650,desc:'冰藍水晶與銀灰底座，像背著一座小冰山。 所有職業可穿戴，純外觀。'},
 {id:'back_explorer',cat:'背飾',slot:'cape',name:'旅人皮革包',icon:'🎒',price:500,desc:'焦糖皮革、金屬扣與捲好的探險地圖。 所有職業可穿戴，純外觀。'},
 {id:'back_hive',cat:'背飾',slot:'cape',name:'蜂蜜小蜂巢',icon:'🍯',price:550,desc:'圓滾滾的蜂蜜色蜂巢，兩側綴有小翅膀。 所有職業可穿戴，純外觀。'},
 {id:'back_gear',cat:'背飾',slot:'cape',name:'齒輪工坊',icon:'⚙️',price:650,desc:'黃銅輪齒、青色核心，復古機械裝飾。 所有職業可穿戴，純外觀。'},
 {id:'back_fish',cat:'背飾',slot:'cape',name:'抱抱小魚枕',icon:'🐟',price:500,desc:'軟萌藍色魚尾抱枕，側邊有粉嫩腮紅。 所有職業可穿戴，純外觀。'},
 {id:'back_potion',cat:'背飾',slot:'cape',name:'魔藥補給箱',icon:'🧪',price:550,desc:'木質藥瓶架，收納三瓶彩色魔藥。 所有職業可穿戴，純外觀。'},
 {id:'back_lantern',cat:'背飾',slot:'cape',name:'暖光小提燈',icon:'🏮',price:550,desc:'金棕色提燈與蜂蜜色燈芯，旅途的小夜燈。 所有職業可穿戴，純外觀。'},
 {id:'back_leaf',cat:'背飾',slot:'cape',name:'森林精靈葉',icon:'🍃',price:550,desc:'翠綠葉片與淺色葉脈，像一束森林祝福。 所有職業可穿戴，純外觀。'},
 // 染色
 {id:'dye_pink',cat:'染色',slot:'dye',name:'櫻花粉染色',icon:'🩷',price:250,dye:['#ffb0cc','#fff4f8'],desc:'把衣服和圍巾染成櫻花粉。'},
 {id:'dye_mint',cat:'染色',slot:'dye',name:'薄荷綠染色',icon:'💚',price:250,dye:['#8ad8b8','#f4fff8'],desc:'清爽的薄荷綠。'},
 {id:'dye_navy',cat:'染色',slot:'dye',name:'夜空藍染色',icon:'💙',price:250,dye:['#3a4a8a','#ffe27a'],desc:'深藍衣服配金色圍巾。'},
 {id:'dye_lemon',cat:'染色',slot:'dye',name:'檸檬黃染色',icon:'💛',price:250,dye:['#ffe27a','#ff9a3a'],desc:'明亮的檸檬黃配橘色。'},
 {id:'dye_snow',cat:'染色',slot:'dye',name:'雪白染色',icon:'🤍',price:250,dye:['#f8f8ff','#8ac8ff'],desc:'雪白衣服配天藍圍巾。'},
 {id:'dye_ink',cat:'染色',slot:'dye',name:'墨黑染色',icon:'🖤',price:250,dye:['#3a3040','#e84a6a'],desc:'酷酷的黑配紅。'},
 {"id":"dye_lavender","cat":"染色","slot":"dye","name":"薰衣草紫染色","icon":"✦","price":250,"desc":"衣服與配色換成雙色搭配，不影響裝備數值。 純外觀。","dye":["#9175bb","#f1d6ac"]},
 {"id":"dye_cocoa","cat":"染色","slot":"dye","name":"焦糖可可染色","icon":"✦","price":250,"desc":"衣服與配色換成雙色搭配，不影響裝備數值。 純外觀。","dye":["#875640","#f2cf95"]},
 {"id":"dye_coral","cat":"染色","slot":"dye","name":"珊瑚橘染色","icon":"✦","price":250,"desc":"衣服與配色換成雙色搭配，不影響裝備數值。 純外觀。","dye":["#ee826c","#ffe0b2"]},
 {"id":"dye_olive","cat":"染色","slot":"dye","name":"森林橄欖染色","icon":"✦","price":250,"desc":"衣服與配色換成雙色搭配，不影響裝備數值。 純外觀。","dye":["#637c45","#e8cb86"]},
 {"id":"dye_ocean","cat":"染色","slot":"dye","name":"深海青染色","icon":"✦","price":250,"desc":"衣服與配色換成雙色搭配，不影響裝備數值。 純外觀。","dye":["#237f96","#b4f0de"]},
 {"id":"dye_wine","cat":"染色","slot":"dye","name":"暮紅酒染色","icon":"✦","price":250,"desc":"衣服與配色換成雙色搭配，不影響裝備數值。 純外觀。","dye":["#8b314e","#e5b9a3"]},
 {"id":"dye_cream","cat":"染色","slot":"dye","name":"奶油拿鐵染色","icon":"✦","price":250,"desc":"衣服與配色換成雙色搭配，不影響裝備數值。 純外觀。","dye":["#e9d7b5","#a66c50"]},
 {"id":"dye_sky","cat":"染色","slot":"dye","name":"晨霧藍染色","icon":"✦","price":250,"desc":"衣服與配色換成雙色搭配，不影響裝備數值。 純外觀。","dye":["#92bad7","#f7cb9a"]},
 {"id":"dye_plum","cat":"染色","slot":"dye","name":"黑莓紫染色","icon":"✦","price":250,"desc":"衣服與配色換成雙色搭配，不影響裝備數值。 純外觀。","dye":["#513859","#c59edc"]},
 {"id":"dye_jade","cat":"染色","slot":"dye","name":"翡翠金染色","icon":"✦","price":250,"desc":"衣服與配色換成雙色搭配，不影響裝備數值。 純外觀。","dye":["#26876d","#e6bd67"]},
 // 武器外觀（只換樣子，數值不變）
 {id:'fishwand',cat:'武器外觀',slot:'wskin',name:'鮮魚魔法杖',icon:'🐟',price:450,desc:'武器變成一條魚。攻擊方式和數值不變。'},
 {id:'lolly',cat:'武器外觀',slot:'wskin',name:'棒棒糖',icon:'🍭',price:400,desc:'武器變成粉紅棒棒糖。攻擊方式和數值不變。'},
 {id:'pawstick',cat:'武器外觀',slot:'wskin',name:'貓掌棒',icon:'🐾',price:400,desc:'前端是肉球的金色棒子。攻擊方式和數值不變。'},{id:'starwand',cat:'武器外觀',slot:'wskin',name:'星星魔法棒',icon:'⭐',price:500,desc:'頂端是一顆會發光的大星星。攻擊方式和數值不變。'},{id:'fishbone',cat:'武器外觀',slot:'wskin',name:'魚骨劍',icon:'🦴',price:550,desc:'用大魚骨頭做成的劍，還看得到魚頭。攻擊方式和數值不變。'},{id:'yarnmace',cat:'武器外觀',slot:'wskin',name:'毛線球錘',icon:'🧶',price:500,desc:'前端是一顆藍色大毛線球。攻擊方式和數值不變。'},{id:'icecream',cat:'武器外觀',slot:'wskin',name:'冰淇淋甜筒',icon:'🍦',price:450,desc:'草莓加香草，上面還有一顆櫻桃。攻擊方式和數值不變。'},{id:'bamboo',cat:'武器外觀',slot:'wskin',name:'竹子棒',icon:'🎋',price:400,desc:'一節一節的綠竹子，還長著一片葉子。攻擊方式和數值不變。'},{id:'carrot',cat:'武器外觀',slot:'wskin',name:'大胡蘿蔔',icon:'🥕',price:400,desc:'一根比貓咪還粗的胡蘿蔔。攻擊方式和數值不變。'},{id:'umbrella',cat:'武器外觀',slot:'wskin',name:'粉紅小傘',icon:'☂️',price:500,desc:'收起來的粉紅雨傘，傘尖有金色小球。攻擊方式和數值不變。'},{id:'bellstaff',cat:'武器外觀',slot:'wskin',name:'鈴鐺法杖',icon:'🔔',price:600,desc:'頂端掛著金色大鈴鐺的法杖。攻擊方式和數值不變。'},{id:'teaser',cat:'武器外觀',slot:'wskin',name:'逗貓棒',icon:'🪶',price:450,desc:'五彩羽毛的逗貓棒，貓咪最愛。攻擊方式和數值不變。'},{id:'baguette',cat:'武器外觀',slot:'wskin',name:'法國麵包',icon:'🥖',price:400,desc:'一整條烤得香香的法國麵包。攻擊方式和數值不變。'},{id:'rainbowbow',cat:'武器外觀',slot:'wskin',name:'彩虹弓',icon:'🌈',price:650,desc:'七彩弓身，弓尖有白色小球。攻擊方式和數值不變。'},{id:'sakurabow',cat:'武器外觀',slot:'wskin',name:'櫻花弓',icon:'🌸',price:600,desc:'粉紅弓身，兩端開著櫻花。攻擊方式和數值不變。'},{id:'watergun',cat:'武器外觀',slot:'wskin',name:'水槍',icon:'💦',price:550,desc:'橘色握把的玩具水槍。攻擊方式和數值不變。'},{id:'fishcannon',cat:'武器外觀',slot:'wskin',name:'魚魚砲',icon:'🐠',price:650,desc:'槍管是一條藍色小魚。攻擊方式和數值不變。'},{id:'pawglove',cat:'武器外觀',slot:'wskin',name:'肉球拳套',icon:'🐾',price:500,desc:'粉紅拳套，上面有肉球。攻擊方式和數值不變。'},{id:'cloudglove',cat:'武器外觀',slot:'wskin',name:'雲朵拳套',icon:'☁️',price:550,desc:'軟綿綿的白雲拳套。攻擊方式和數值不變。'},
 // 特效
 {id:'pawglow',cat:'特效',slot:'aura',name:'貓掌閃耀特效',icon:'✨',price:300,desc:'走過的地方留下發光的貓掌印。'},
 {id:'stardust',cat:'特效',slot:'aura',name:'星塵環繞',icon:'⭐',price:400,desc:'小星星繞著身體轉圈。'},
 {id:'hearts',cat:'特效',slot:'aura',name:'愛心泡泡',icon:'💕',price:350,desc:'身邊不停冒出愛心。'},
 {id:'petals',cat:'特效',slot:'aura',name:'花瓣飄落',icon:'🌺',price:350,desc:'頭上一直飄下花瓣。'},
 {id:'rainbow',cat:'特效',slot:'aura',name:'彩虹光環',icon:'🌈',price:0,gacha:1,desc:'扭蛋限定。腳下有一圈彩虹。'},
 {"id":"aura_firefly","cat":"特效","slot":"aura","name":"森林螢火","icon":"✦","price":350,"desc":"暖黃小螢光，在腰側緩慢飛舞。 純外觀。"},
 {"id":"aura_snow","cat":"特效","slot":"aura","name":"飄雪結晶","icon":"✦","price":450,"desc":"冰藍雪花緩慢飄落。 純外觀。"},
 {"id":"aura_bubble","cat":"特效","slot":"aura","name":"海洋泡泡","icon":"✦","price":400,"desc":"透明海藍泡泡由腳邊升起。 純外觀。"},
 {"id":"aura_leaf","cat":"特效","slot":"aura","name":"微風落葉","icon":"✦","price":350,"desc":"嫩綠葉片隨風緩緩旋落。 純外觀。"},
 {"id":"aura_note","cat":"特效","slot":"aura","name":"音符小步舞","icon":"✦","price":450,"desc":"粉紫音符在身旁跳舞。 純外觀。"},
 {"id":"aura_crystal","cat":"特效","slot":"aura","name":"晶石微光","icon":"✦","price":500,"desc":"紫藍晶片在低處輕緩浮動。 純外觀。"},
 {"id":"aura_lotus","cat":"特效","slot":"aura","name":"清荷花影","icon":"✦","price":500,"desc":"淡粉蓮瓣在腳邊慢慢旋舞。 純外觀。"},
 {"id":"aura_moon","cat":"特效","slot":"aura","name":"銀月伴行","icon":"✦","price":550,"desc":"小月牙與柔和月光粒子伴行。 純外觀。"},
 {"id":"aura_rain","cat":"特效","slot":"aura","name":"晴雨水珠","icon":"✦","price":400,"desc":"清透水珠緩慢下落。 純外觀。"},
 {"id":"aura_honey","cat":"特效","slot":"aura","name":"蜂蜜琥珀","icon":"✦","price":450,"desc":"小蜂巢琥珀粒在腰側浮動。 純外觀。"},
 // 寵物（會撿東西）
 {id:'kitten',cat:'寵物',slot:'pet',name:'漂浮小白貓',icon:'🐈',price:600,pet:'persian',float:1,desc:'飄在身邊的小白貓，會自動幫你撿附近的金幣和裝備。'},
 {id:'blackcat',cat:'寵物',slot:'pet',name:'小黑貓',icon:'🐈‍⬛',price:600,pet:'black',desc:'跟在腳邊的小黑貓，會自動幫你撿附近的金幣和裝備。'},
 {id:'tabby',cat:'寵物',slot:'pet',name:'虎斑小護士',icon:'🩺',price:900,pet:'tabby',potion:1,desc:'會撿東西，血量低於 35% 時還會自動餵你吃貓罐頭。'},
 {"id":"pet_pearbunny","cat":"寵物","slot":"pet","name":"蜜梨小兔","icon":"✦","price":650,"pet":"pet_pearbunny","desc":"奶油毛色、長長的耳朵，抱著一顆小蜜梨。 可自動拾取附近掉落物，不增加戰鬥數值。"},
 {"id":"pet_honeybear","cat":"寵物","slot":"pet","name":"蜂蜜小熊","icon":"✦","price":650,"pet":"pet_honeybear","desc":"圓圓的棕熊，胸前掛著蜂蜜罐。 可自動拾取附近掉落物，不增加戰鬥數值。"},
 {"id":"pet_fox","cat":"寵物","slot":"pet","name":"楓葉小狐狸","icon":"✦","price":650,"pet":"pet_fox","desc":"橘紅毛色和蓬鬆的大尾巴。 可自動拾取附近掉落物，不增加戰鬥數值。"},
 {"id":"pet_seal","cat":"寵物","slot":"pet","name":"海鹽小海豹","icon":"✦","price":600,"pet":"pet_seal","desc":"藍灰色的小海豹，圓滾滾地滑行。 可自動拾取附近掉落物，不增加戰鬥數值。"},
 {"id":"pet_mushroom","cat":"寵物","slot":"pet","name":"傘菇小精靈","icon":"✦","price":600,"pet":"pet_mushroom","desc":"莓紅菇傘、奶白斑點與小短腳。 可自動拾取附近掉落物，不增加戰鬥數值。"},
 {"id":"pet_sheep","cat":"寵物","slot":"pet","name":"棉花糖小羊","icon":"✦","price":650,"pet":"pet_sheep","desc":"像棉花糖的蓬鬆白毛與淡粉耳朵。 可自動拾取附近掉落物，不增加戰鬥數值。"},
 {"id":"pet_penguin","cat":"寵物","slot":"pet","name":"雪球小企鵝","icon":"✦","price":650,"pet":"pet_penguin","desc":"圓肚皮、淡橘腳掌，走路輕輕搖擺。 可自動拾取附近掉落物，不增加戰鬥數值。"},
 {"id":"pet_bee","cat":"寵物","slot":"pet","name":"琥珀小蜜蜂","icon":"✦","price":650,"pet":"pet_bee","desc":"蜂蜜色條紋、透明感淺藍小翅膀。 可自動拾取附近掉落物，不增加戰鬥數值。","float":1},
 {"id":"pet_ghost","cat":"寵物","slot":"pet","name":"月光小幽靈","icon":"✦","price":650,"pet":"pet_ghost","desc":"淡紫半月小幽靈，柔柔地漂浮。 可自動拾取附近掉落物，不增加戰鬥數值。","float":1},
 {"id":"pet_dragon","cat":"寵物","slot":"pet","name":"翡翠小飛龍","icon":"✦","price":700,"pet":"pet_dragon","desc":"嫩綠幼龍，展開小翅膀跟著主人。 可自動拾取附近掉落物，不增加戰鬥數值。","float":1},
 // 坐騎
 {id:'cloudmount',cat:'坐騎',slot:'mount',name:'雲朵坐騎',icon:'🌤️',price:800,desc:'踩著雲朵移動，移動速度 +15%。'},
 {id:'leafboard',cat:'坐騎',slot:'mount',name:'葉子滑板',icon:'🍃',price:700,desc:'踩著大葉子滑行，移動速度 +15%。'},{id:'carpet',cat:'坐騎',slot:'mount',name:'魔法飛毯',icon:'🧞',price:900,desc:'盤腿坐在會飄的紅色飛毯上，移動速度 +15%。'},{id:'broom',cat:'坐騎',slot:'mount',name:'魔女掃帚',icon:'🧹',price:800,desc:'側坐在掃帚上飛，移動速度 +15%。'},{id:'koi',cat:'坐騎',slot:'mount',name:'大錦鯉',icon:'🐟',price:900,desc:'騎在一條會游空氣的錦鯉上，移動速度 +15%。'},{id:'box',cat:'坐騎',slot:'mount',name:'貓咪紙箱',icon:'📦',price:600,desc:'坐在紙箱裡，只露出上半身，移動速度 +15%。'},{id:'yarnball',cat:'坐騎',slot:'mount',name:'巨大毛線球',icon:'🧶',price:800,desc:'站在一顆會滾動的大毛線球上，移動速度 +15%。'},{id:'rocket',cat:'坐騎',slot:'mount',name:'小火箭',icon:'🚀',price:1000,desc:'騎著會噴火的小火箭，移動速度 +15%。'},{id:'pumpkin',cat:'坐騎',slot:'mount',name:'南瓜車',icon:'🎃',price:900,desc:'坐在有輪子的南瓜上，移動速度 +15%。'},{id:'duck',cat:'坐騎',slot:'mount',name:'大黃鴨',icon:'🦆',price:800,desc:'騎著一隻大黃鴨，移動速度 +15%。'},{id:'starmount',cat:'坐騎',slot:'mount',name:'流星',icon:'🌟',price:1000,desc:'站在一顆旋轉的發光星星上，移動速度 +15%。'},{id:'cauldron',cat:'坐騎',slot:'mount',name:'魔法鍋',icon:'🧪',price:850,desc:'坐在冒泡泡的魔法鍋裡，移動速度 +15%。'},
 // 名牌
 {id:'tag_paw',cat:'名牌',slot:'tag',name:'貓掌名牌',icon:'🏷️',price:200,desc:'名字底下多一塊貓掌圖案的牌子。'},
 {id:'tag_star',cat:'名牌',slot:'tag',name:'星星名牌',icon:'🌠',price:250,desc:'藍色底、兩邊有星星的名牌。'},
 {id:'tag_gold',cat:'名牌',slot:'tag',name:'黃金名牌',icon:'🥇',price:0,gacha:1,desc:'扭蛋限定。閃亮的金色名牌。'},
 {id:'tag_ex0',cat:'名牌',slot:'tag',ex:1,name:'菇菇女王名牌',icon:'🍄',price:0,desc:'大遠征「新手島」困難首通限定，商城買不到。'},
 {id:'tag_ex1',cat:'名牌',slot:'tag',ex:1,name:'星落貓王名牌',icon:'🌟',price:0,desc:'大遠征「貓咪群島」困難首通限定，商城買不到。'},
 {id:'tag_ex2',cat:'名牌',slot:'tag',ex:1,name:'沙漠法老名牌',icon:'🏺',price:0,desc:'大遠征「沙海與礦坑」困難首通限定，商城買不到。'},
 {id:'tag_ex3',cat:'名牌',slot:'tag',ex:1,name:'熔岩巨獸名牌',icon:'🌋',price:0,desc:'大遠征「冰與火」困難首通限定，商城買不到。'},
 {id:'tag_ex4',cat:'名牌',slot:'tag',ex:1,name:'夢魘大貓名牌',icon:'🌙',price:0,desc:'大遠征「星空盡頭」困難首通限定，商城買不到。'},
 // 便利道具（消耗品）
 {id:'xp2',cat:'便利道具',use:1,name:'雙倍經驗卷',icon:'📜',price:300,desc:'使用後 30 分鐘內打怪經驗 ×2（只在遊戲進行中計時）。'},
 {id:'drop2',cat:'便利道具',use:1,name:'雙倍掉寶卷',icon:'🎁',price:300,desc:'使用後 30 分鐘內怪物多擲一次掉寶（只在遊戲進行中計時）。'},
 {id:'charm',cat:'便利道具',use:1,pas:1,name:'貓咪護符',icon:'🧿',price:200,desc:'放在身上就有效：倒下時自動原地復活一次（時光裂隙裡不會用）。'},
 {id:'protect',cat:'便利道具',use:1,pas:1,name:'精煉保護券',icon:'🛡️',price:250,desc:'放在身上就有效：精煉 +11 以上失敗時自動用掉 1 張，裝備不會碎掉（金幣照扣）。'},
 {id:'catpack',cat:'便利道具',instant:1,name:'貓掌背包',icon:'🎒',price:350,desc:'背包永久 +8 格，最多買 4 次。'},
 {id:'cans',cat:'便利道具',instant:1,name:'貓罐頭禮盒',icon:'🥫',price:150,desc:'馬上拿到 15 個貓罐頭。'},
]
// 寵物戰力與外觀分離；遊戲內點數直接買可見的初始能力，不接台幣。
const PET_TIERS=[{n:'普通',c:'#88796d',slots:1,cap:3,min:1,price:0,up:70},{n:'魔法',c:'#478bc6',slots:2,cap:5,min:3,price:500,up:150},{n:'稀有',c:'#d49d2d',slots:3,cap:8,min:4,price:1100,up:280},{n:'傳說',c:'#e17c37',slots:3,cap:10,min:6,price:2400,up:500},{n:'神話',c:'#9b69c3',slots:4,cap:12,min:7,price:4200,up:0}]
const PET_AFFIX={hpPct:'最大生命',atk:'普通／近戰傷害',spell:'技能傷害',bossDmg:'首領傷害',cast:'施法速度',aoe:'技能範圍',spd:'移動速度',gold:'金幣獲取',loot:'裝備掉落率',xp:'經驗獲取'}
const PET_PROFILES={
 kitten:[0,'hpPct'],blackcat:[1,'atk','spd'],tabby:[2,'hpPct','cast','xp'],
 pet_pearbunny:[0,'xp'],pet_seal:[0,'hpPct'],pet_mushroom:[1,'hpPct','loot'],pet_sheep:[1,'cast','hpPct'],
 pet_honeybear:[2,'hpPct','gold','atk'],pet_penguin:[2,'aoe','cast','xp'],
 pet_fox:[3,'loot','gold','spd'],pet_bee:[3,'xp','cast','loot'],
 pet_ghost:[4,'spell','aoe','cast','bossDmg'],pet_dragon:[4,'spell','bossDmg','atk','hpPct']}
for(const p of CASH_ITEMS)if(p.slot==='pet'&&PET_PROFILES[p.id]){let t=PET_TIERS[PET_PROFILES[p.id][0]];p.price=t.price;p.desc=p.desc.replace(/，不增加戰鬥數值。/,'。')+'  '+t.n+'初始能力，能升階與洗鍊。'}
const petInt=(v,a,b)=>Number.isFinite(+v)?Math.max(a,Math.min(b,Math.floor(+v))):a
function petBase(id){let p=PET_PROFILES[id];if(!p)return null;let t=PET_TIERS[p[0]];return {tier:p[0],lines:p.slice(1,t.slots+1).map((k,i)=>({k,v:Math.max(t.min,t.cap-(i%2)),lock:false})),skin:id}}
function petRandom(used,t,random=Math.random){let opts=Object.keys(PET_AFFIX).filter(k=>!used.has(k)),k=opts[Math.min(opts.length-1,Math.floor(random()*opts.length))];return {k,v:t.min+Math.min(t.cap-t.min,Math.floor(random()*(t.cap-t.min+1))),lock:false}}
function petNormalize(id,v,owned){let base=petBase(id);if(!base)return null;let tier=petInt(v?.tier,base.tier,4),t=PET_TIERS[tier],lines=[],used=new Set
 for(const q of (Array.isArray(v?.lines)?v.lines:[])){if(lines.length>=t.slots||!q||!Object.hasOwn(PET_AFFIX,q.k)||used.has(q.k)||!Number.isFinite(+q.v))continue;used.add(q.k);lines.push({k:q.k,v:petInt(q.v,t.min,t.cap),lock:!!q.lock})}
 for(const k of [...base.lines.map(q=>q.k),...Object.keys(PET_AFFIX)])if(lines.length<t.slots&&!used.has(k)){lines.push({k,v:t.min,lock:false});used.add(k)}
 let locks=0;for(const q of lines)if(q.lock&&++locks>Math.min(2,t.slots-1))q.lock=false
 return {tier,lines,skin:owned.includes(v?.skin)&&PET_PROFILES[v.skin]?v.skin:id}}
function petLoad(c,v){c.petDust=petInt(v?.petDust,0,9999999);c.petProgress=petInt(v?.petProgress,0,11);c.pets={}
 for(const id of c.owned)if(PET_PROFILES[id])c.pets[id]=petNormalize(id,v?.pets?.[id]||petBase(id),c.owned)}
function petGet(id){if(!PET_PROFILES[id]||!cash.owned.includes(id))return null;return cash.pets[id]||(cash.pets[id]=petBase(id))}
function petStat(k){if(!cash||!cash.on?.pet)return 0;let p=petGet(cash.on.pet);return p?.lines.find(q=>q.k===k)?.v||0}
function petVisual(id){let v=petGet(id)?.skin;return v&&cash.owned.includes(v)?v:id}
function petAwardKill(lv,boss=false,elite=false){if(!Number.isFinite(+lv)||lv<Math.max(1,level-15))return;let n=boss?8:elite?2:0;if(!n){cash.petProgress++;if(cash.petProgress>=12){cash.petProgress-=12;n=1}}cash.petDust=Math.min(9999999,cash.petDust+n)}
function petAwardExp(d,win){if(win)cash.petDust=Math.min(9999999,cash.petDust+6+3*petInt(d,0,2))}
function petCost(p){return 15+5*p.tier+10*p.lines.filter(q=>q.lock).length}
function petAction(id,kind,arg){let p=petGet(id);if(kind==='material'){if(cash.pts<80)return '貓掌點不足。';cash.pts-=80;cash.petDust=Math.min(9999999,cash.petDust+20);save();return '取得 20 枚培養晶石。'}if(!p)return '請先取得這隻寵物。';let t=PET_TIERS[p.tier]
 if(kind==='skin'){if(!PET_PROFILES[arg]||!cash.owned.includes(arg))return '尚未擁有這個外觀。';p.skin=arg;save();return '寵物外觀已切換，能力保持不變。'}
 if(kind==='lock'){let q=p.lines[+arg];if(!q||!Number.isInteger(+arg))return '無效的詞綴。';if(!q.lock&&p.lines.filter(a=>a.lock).length>=Math.min(2,t.slots-1))return '至少保留一項可洗鍊詞綴，最多鎖定兩項。';q.lock=!q.lock;save();return q.lock?'已鎖定這項能力。':'已解除鎖定。'}
 if(kind==='reroll'){let cost=petCost(p);if(cash.petDust<cost)return '培養晶石不足。';let kept=p.lines.filter(q=>q.lock).map(q=>({...q})),used=new Set(kept.map(q=>q.k));let lines=p.lines.map(q=>{if(q.lock)return {...q};let a=petRandom(used,t);used.add(a.k);return a});cash.petDust-=cost;p.lines=lines;save();return '洗鍊完成，鎖定詞綴未變動。'}
 if(kind==='upgrade'){if(p.tier>=4)return '已達神話階級。';if(cash.petDust<t.up)return '培養晶石不足。';let next=PET_TIERS[p.tier+1],used=new Set(p.lines.map(q=>q.k));p.lines.forEach(q=>q.v=Math.min(next.cap,Math.max(next.min,q.v+1)));while(p.lines.length<next.slots){let q=petRandom(used,next);used.add(q.k);p.lines.push(q)}cash.petDust-=t.up;p.tier++;save();return '已升階為'+next.n+'，原能力保留並提升。'}
 return '無法執行。'}
const CASH_GACHA={price:120,refund:60,pool:[['gcrown',3],['unicorn',3],['rainbow',4],['tag_gold',5],['xp2',15],['drop2',15],['charm',20],['pts',35]]}
const CASH_CATS=['推薦','頭飾','背飾','染色','武器外觀','特效','寵物','坐騎','名牌','便利道具','扭蛋','我的物品']
const CASH_SLOTS={hat:'頭飾',cape:'背飾',dye:'染色',wskin:'武器外觀',aura:'特效',pet:'寵物',mount:'坐騎',tag:'名牌'}
const CASH_EARN={gift:1000,login:100,level:10,boss:8,rift:15,play:15,playEvery:600,dayCap:500}
const cashItem=id=>CASH_ITEMS.find(p=>p.id===id)
let cash=cashNew(),cashCat='推薦',cashSelected='starhood',cashConfirm=false,cashMessage='',cashTry=null,cashFx=[],cashPet=null,cashInited=false,cashT=0,cashHudH=0
function cashNew(){return {pts:0,owned:[],on:{},items:{},buffs:{},pets:{},petDust:0,petProgress:0,bagLv:0,day:'',dayEarn:0,gift:0,play:0,lastLv:0}}
function cashSave(){
 if(!wallet)return cash
 return {...cash,walletSession:wallet.session,walletNet:wallet.net,walletSeq:++wallet.seq}
}
function cashLoad(v){
 let c=cashNew()
 if(v&&typeof v==='object'){
  c.pts=Math.max(0,Math.floor(+v.pts||0));c.owned=(Array.isArray(v.owned)?v.owned:[]).filter(id=>cashItem(id)&&cashItem(id).slot)
  for(let s in CASH_SLOTS)if(v.on&&c.owned.includes(v.on[s])&&cashItem(v.on[s]).slot===s)c.on[s]=v.on[s]
  for(let k of ['xp2','drop2','charm','protect'])c.items[k]=Math.max(0,Math.floor(+(v.items||{})[k]||0)),c.buffs[k]=Math.max(0,+(v.buffs||{})[k]||0)
  for(let k of ['gxp','ggold'])c.buffs[k]=Math.min(36000,Math.max(0,+(v.buffs||{})[k]||0))
  c.bagLv=Math.max(0,Math.min(4,v.bagLv|0));c.day=String(v.day||'');c.dayEarn=v.dayEarn|0;c.gift=v.gift?1:0;c.play=+v.play||0;c.lastLv=v.lastLv|0}
 else{// 以前小舖測試版買過的東西搬過來
  try{let a=JSON.parse(localStorage.getItem('blue-demo-shop-v1:'+(BS.ukey||'offline'))||'null');if(a&&Array.isArray(a.owned))c.owned=a.owned.filter(id=>cashItem(id)&&cashItem(id).slot)}catch{}}
 petLoad(c,v);
 if(wallet)Object.defineProperty(c,'pts',{enumerable:true,configurable:true,get(){return Math.max(0,wallet.balance+wallet.net-wallet.ack)},set(n){if(Number.isSafeInteger(n)&&n>=0)wallet.net+=n-c.pts}})
 cash=c;BAG_MAX=24+cash.bagLv*8}
// ---------- 賺點數 ----------
function cashToday(){let d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function cashEarn(n,why,capped=true){
 if(capped){n=Math.max(0,Math.min(n,CASH_EARN.dayCap-cash.dayEarn));cash.dayEarn+=n}
 if(n<=0)return;cash.pts+=n;damage.push({x,y:y-190,n:'+'+n+' 貓掌點（'+why+'）',t:clock,c:'#ffb0d8'});save()}
function cashDaily(){let d=cashToday();if(cash.day===d)return;cash.day=d;cash.dayEarn=0
 if(!cash.gift){cash.gift=1;cashEarn(CASH_EARN.gift,'新手禮物',false)}
 cashEarn(CASH_EARN.login,'每日登入',false)}
// 有些函式在這個檔案之後才載入，所以第一次更新時才接上
function cashInit(){cashInited=true
 {const f=xpK;xpK=function(){return f()*cashXpMul()}}
 {const f=dropLoot;dropLoot=function(m){f(m);if(cash.buffs.drop2>0){let r=m.rw;m.rw=0;f(m);m.rw=r}}}
 {const f=bossKill;bossKill=function(){f();cashEarn(CASH_EARN.boss,'打倒首領')}}
 {const f=endRift;endRift=function(win){f(win);if(win)cashEarn(CASH_EARN.rift,'時光裂隙')}}
 if(!cash.lastLv)cash.lastLv=level}
// 同一份剩餘時間供主城、野外及遠征 HUD 讀取；以角色存檔為準。
const CASH_TIMED=[['xp2','經驗 ×2'],['drop2','掉寶 ×2'],['gxp','經驗 ×1.3'],['ggold','金幣 +50%']]
const cashXpMul=()=>cash.buffs.xp2>0?2:1
window.cashStatusBuffs=()=>CASH_TIMED.flatMap(([k,label])=>{let left=Number(cash.buffs[k]);return Number.isFinite(left)&&left>0?[{k,label,left:Math.ceil(left)}]:[]})
function cashScrollTick(dt,notify){
 for(let k of ['xp2','drop2'])if(cash.buffs[k]>0){cash.buffs[k]=Math.max(0,cash.buffs[k]-dt);if(!cash.buffs[k])notify(cashItem(k).name+' 效果結束了')}
}
// 3D 模式停掉了 2D 主迴圈；單獨接續雙倍券計時，不重複執行 2D 寵物／掉落邏輯。
{let prev=performance.now(),active=false,saveIn=0
 setInterval(()=>{let now=performance.now(),dt=Math.min(1,(now-prev)/1000);prev=now
  let f=(typeof fieldFrame!=='undefined'&&fieldFrame)||(typeof exFrame!=='undefined'&&exFrame)||(typeof hubOn==='function'&&hubOn()&&hubFrame)
  let running=!!f&&typeof modal!=='undefined'&&!modal&&!document.hidden
  if(running){if(!cashInited)cashInit();if(active&&CASH_TIMED.some(([k])=>cash.buffs[k]>0)){
   cashScrollTick(dt,msg=>{try{f.contentWindow.townSay?.(msg,3,'#bfe8ff')}catch{};save()})
   saveIn+=dt;if(saveIn>=10){saveIn=0;save()}
  }}
  active=running
 },250)}
function cashTick(dt){
 if(!cashInited)cashInit()
 if((cashT+=dt)>5){cashT=0;cashDaily();hp=Math.min(hp,maxHP())}
 if(level>cash.lastLv){let n=level-cash.lastLv;cash.lastLv=level;cashEarn(n*CASH_EARN.level,'升級',false)}
 if(!modal){cash.play+=dt;if(cash.play>=CASH_EARN.playEvery){cash.play-=CASH_EARN.playEvery;cashEarn(CASH_EARN.play,'遊玩 10 分鐘')}
  cashScrollTick(dt,n=>damage.push({x,y:y-160,n,t:clock,c:'#bfe8ff'}))}
 // 寵物：把附近的金幣和裝備叼過來
 let P=cashItem(cash.on.pet)
 if(P){for(let o of loot)cashPull(o,dt);for(let o of drops)if(!o.full)cashPull(o,dt)
  if(P.potion&&hp>0&&hp<maxHP()*.35&&potions>0&&potCd<=clock){drink();damage.push({x,y:y-175,n:'小護士餵你吃罐頭！',t:clock,c:'#8affb0'})}}
 // 腳印特效
 if(cash.on.aura==='pawglow'&&!jumps&&!climb&&Math.abs(vx)>60&&(!cashFx.length||clock-cashFx.at(-1).t>.22))cashFx.push({k:'paw',x:x-dir*10,y,t:clock,d:dir})}
function cashPull(o,dt){let d=Math.hypot(o.x-x,o.y-y);if(d<70||d>360)return;let k=Math.min(1,dt*640/d);o.x+=(x-o.x)*k;o.y+=(y-o.y)*k}
// 倒下時：護符原地復活
function cashRevive(){if(!(cash.items.charm>0)||(rift&&rift.state==='run'))return false
 cash.items.charm--;hp=maxHP();inv=2.5;flash('#fff4c8',.4);burst(x,y-60,36,'#ffe27a',380,.8,6,180);damage.push({x,y:y-160,n:'貓咪護符發光了！原地復活（剩 '+cash.items.charm+' 個）',t:clock,c:'#ffe27a'});save();return true}
function cashSpd(){return cash.on.mount?1.15:1}
// 3D 外觀：給 heroOpt() 用；開著商城時可以試穿
function cashLook(){let on={...cash.on};if(modal&&panel==='cash'&&cashTry){let p=cashItem(cashTry);if(p&&p.slot)on[p.slot]=p.id}
 let o={};if(on.hat)o.cosHat=on.hat;if(on.cape)o.cosCape=on.cape;if(on.wskin)o.wskin=on.wskin;if(on.dye){let d=cashItem(on.dye).dye;o.cloth=d[0];o.scarf=d[1]}return o}
// ---------- 畫面 ----------
function cashStar(X,Y,r,c){ctx.beginPath();for(let i=0;i<10;i++){let a=-pi/2+i*pi/5,q=i%2?r*.45:r;ctx.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}ctx.closePath();fill(c,'#ffffffaa',1.5)}
function cashHeart(X,Y,r,c){ctx.beginPath();ctx.moveTo(X,Y+r*.9);ctx.bezierCurveTo(X-r*1.6,Y-r*.2,X-r*.6,Y-r*1.4,X,Y-r*.5);ctx.bezierCurveTo(X+r*.6,Y-r*1.4,X+r*1.6,Y-r*.2,X,Y+r*.9);fill(c,'#ffffffaa',1.5)}
function cashDraw(t){
 if(portrait)return
 let a=cash.on.aura
 // 坐騎（畫在腳下）
 if(cash.on.mount==='cloudmount'){let b=Math.sin(t*3)*2;for(let [dx,dy,r] of [[-34,4,20],[-12,10,24],[14,8,24],[36,3,19],[0,-2,22]])oval(x+dx,y+dy+b,r*1.3,r*.62,'#ffffffee',0,'#bfe4ff',2)}
 else if(cash.on.mount==='leafboard'){ctx.save();ctx.translate(x,y+6);ctx.rotate(Math.sin(t*4)*.03);oval(0,0,62,13,'#7ac84a',0,'#3f7a2a',3);ctx.beginPath();ctx.moveTo(-56,0);ctx.lineTo(56,0);fill(null,'#3f7a2a',2);for(let k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(k*20,0);ctx.lineTo(k*20+12,-8);fill(null,'#3f7a2a',1.5)}ctx.restore()}
 if(typeof CosAura!=='undefined'&&CosAura.data[a])CosAura.draw2D(ctx,a,x,y,t)
 if(a==='rainbow'){const C=['#ff6a6a','#ffb84a','#ffe27a','#7ad86a','#6ab4ff','#b48aff'];for(let i=0;i<6;i++)oval(x,y+2,74-i*7,16-i*1.4,null,0,C[(i+Math.floor(t*6))%6],3.2)}
 if(a==='stardust')for(let i=0;i<5;i++){let q=t*2.2+i*1.2566,sx=x+Math.cos(q)*58,sy=y-70+Math.sin(q)*20;if(Math.sin(q)>0||true)cashStar(sx,sy,6+2*Math.sin(t*5+i),['#ffe27a','#bfe8ff','#ffffff'][i%3])}
 if(a==='hearts'&&(!cashFx.length||clock-cashFx.at(-1).t>.28))cashFx.push({k:'heart',x:x+(Math.random()-.5)*70,y:y-60-Math.random()*50,t:clock})
 if(a==='petals'&&(!cashFx.length||clock-cashFx.at(-1).t>.18))cashFx.push({k:'petal',x:x+(Math.random()-.5)*160,y:y-200,t:clock,s:Math.random()*6})
 cashFx=cashFx.filter(f=>{let u=(clock-f.t)/(f.k==='paw'?1.6:1.4);if(u>=1)return false;ctx.save();ctx.globalAlpha=1-u
  if(f.k==='paw'){glow(f.x,f.y-4,26,'#ffe27a66');pawShape(f.x,f.y-4,11,'#ffe27a')}
  else if(f.k==='heart')cashHeart(f.x+Math.sin(u*9)*8,f.y-u*90,7+u*4,'#ff8ab6')
  else{ctx.translate(f.x+Math.sin(u*6+f.s)*24,f.y+u*190);ctx.rotate(u*6+f.s);oval(0,0,6,3.4,'#ffc0d8',0,'#ff8ab6',1)}
  ctx.restore();return true})}
// 名字底下的名牌
function cashNameTag(){if(!BS.charName)return;let g=cash.on.tag,Y=y-163
 if(g){ctx.font='900 17px "Zen Maru Gothic",sans-serif';let w=ctx.measureText(BS.charName).width+44
  if(g==='tag_paw'){box(x-w/2,Y-15,w,28,14,'#ffe4c0','#c8602a',2.5);pawShape(x-w/2+14,Y-1,7,'#c8602a');pawShape(x+w/2-14,Y-1,7,'#c8602a')}
  else if(g==='tag_star'){box(x-w/2,Y-15,w,28,14,'#5a8ad8','#ffffff',2.5);cashStar(x-w/2+12,Y-1,7,'#ffe27a');cashStar(x+w/2-12,Y-1,7,'#ffe27a')}
  else{let f=ctx.createLinearGradient(x-w/2,0,x+w/2,0);f.addColorStop(0,'#ffcf3a');f.addColorStop(.5+.4*Math.sin(clock*2),'#fff8d0');f.addColorStop(1,'#e8a020');box(x-w/2,Y-15,w,28,14,f,'#a8640e',2.5)}
  txt(BS.charName,x,Y,17,g==='tag_star'?'#ffffff':'#5a3a2a','center',g==='tag_star'?'#2a3a72':'#fff8ec',3)}
 else txt(BS.charName,x,Y,17,'#fff8db','center','#49392b',3)}
// 3D 寵物
function cashSync3D(t){let P=cashItem(petVisual(cash.on.pet))
 if(!P){if(cashPet&&cashPet.rig)drop3D(cashPet.rig);cashPet=null;return}
 if(portrait){if(cashPet&&cashPet.rig)cashPet.rig.root.visible=false;return}
 if(!cashPet||cashPet.id!==P.id){if(cashPet&&cashPet.rig)drop3D(cashPet.rig);let custom=typeof CosPet!=='undefined'&&CosPet.has(P.id),rig=custom?CosPet.build(R3.T,P.id):rig3D({kind:P.pet,job:'novice',npc:true,weapon:'none'});if(custom)R3.scene.add(rig.root);cashPet={id:P.id,x:x-dir*70,y,rig,custom,f:1}}
 let C=cashPet,tx=x-dir*72,dx=tx-C.x;if(Math.abs(dx)>900){C.x=tx;C.y=y;dx=0}C.x+=dx*.06;C.y+=(y-C.y)*.12
 if(Math.abs(dx)>4)C.f=dx>0?1:-1
 let mv=Math.abs(dx)>14,b=P.float?-38+Math.sin(t*2.6)*7:mv?-Math.abs(Math.sin(t*12))*8:0,q=Math.sin(t*12)
 C.rig.root.visible=true
 if(C.custom){C.rig.root.position.set(C.x-viewOffset,900-C.y,140);C.rig.root.rotation.y=C.f*.82;C.rig.update(t,mv);return}
 poseCat(C.rig,pz(mv&&!P.float?{lR:-q*.8,lL:q*.8,aR:.6*q-.3,aL:-.6*q-.3,y:0,tail:.4}:{y:Math.sin(t*2.4)*.5,aR:P.float?-.9:-.3,aL:P.float?-.9:-.3,tail:Math.sin(t*1.8)*.4}),C.f,C.x-viewOffset,900-C.y+(-b),.5,140,!P.float)
 C.rig.blink((t+1.3)%4.4>4.25)}
// 畫面左上的增益效果（雙倍卷、護符）
function cashHud(){cashHudH=0;if(portrait||modal)return
 let L=[];if(cash.buffs.xp2>0)L.push(['📜','EXP×2',cash.buffs.xp2]);if(cash.buffs.drop2>0)L.push(['🎁','掉寶×2',cash.buffs.drop2]);if(cash.items.charm>0)L.push(['🧿','護符×'+cash.items.charm,0])
 if(!L.length)return
 let X=20,Y=(touchUI?18:30)+118*HK+10,W=touchUI?148:128,H=touchUI?34:30
 L.forEach(([ic,n,s],i)=>{let x0=X+i*(W+8);hudPanel(x0,Y,W,H,12,'e8');ctx.font=(touchUI?18:15)+'px sans-serif';ctx.textAlign='left';ctx.fillText(ic,x0+8,Y+H/2+6);lbl(n+(s?' '+Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):''),x0+32,Y+H/2+1,touchUI?15:13,UI.ink,'left',900)})
 cashHudH=H+8}
// ---------- 商城面板 ----------
function cashOwns(p){return p.slot?cash.owned.includes(p.id):p.use?(cash.items[p.id]||0)>0:false}
function cashHTML(){
 const item=cashItem(cashSelected)||CASH_ITEMS[0]
 const shop=CASH_ITEMS.filter(p=>!p.gacha&&!p.ex)
 let list=cashCat==='推薦'?['halo','cloudcape','kitten','cloudmount','stardust','dye_pink','xp2','catpack'].map(cashItem)
  :cashCat==='我的物品'?CASH_ITEMS.filter(cashOwns):cashCat==='扭蛋'?CASH_ITEMS.filter(p=>p.gacha):shop.filter(p=>p.cat===cashCat)
 const charImg=R3?portraitURL():iconArt(cardKind({job,pick}))
 let tag=p=>p.slot&&cash.on[p.slot]===p.id?'穿戴中':p.slot&&cash.owned.includes(p.id)?'已擁有':p.use&&cash.items[p.id]?'持有 '+cash.items[p.id]:p.gacha?'扭蛋限定':'🐾 '+p.price
 let cards=cashCat==='扭蛋'?cashGachaHTML():list.map(p=>'<button class="cash-product'+(p.id===item.id?' on':'')+'" data-cash-select="'+p.id+'" aria-pressed="'+(p.id===item.id)+'"><span class="cash-art" aria-hidden="true">'+p.icon+'</span><b>'+p.name+'</b><span>'+tag(p)+'</span></button>').join('')
 if(!cards)cards='<p class="cash-empty">'+(cashCat==='我的物品'?'還沒有買任何東西。':'這一區沒有商品。')+'</p>'
 let tabs=CASH_CATS.map(c=>'<button class="'+(cashCat===c?'on':'')+'" data-cash-cat="'+c+'">'+c+'</button>').join('')
 let act=''
 if(item.slot){let own=cash.owned.includes(item.id),wear=cash.on[item.slot]===item.id
  act=(own?(wear?'<button class="ghost" data-cash-off>卸下</button>':'<button class="cta" data-cash-on>穿上</button>'):item.gacha?'<button class="ghost" disabled>只能從扭蛋獲得</button>':'<button class="cta" data-cash-buy '+(cash.pts<item.price?'disabled':'')+'>'+(cashConfirm?'確認購買':'購買 🐾 '+item.price)+'</button>')
   +(item.slot!=='pet'&&item.slot!=='mount'&&item.slot!=='aura'&&item.slot!=='tag'&&!wear?'<button class="ghost" data-cash-try>'+(cashTry===item.id?'取消試穿':'試穿')+'</button>':'')}
 else{let lim=item.id==='catpack'&&cash.bagLv>=4
  act=(item.use&&cash.items[item.id]&&!item.pas?'<button class="cta" data-cash-use>使用（持有 '+cash.items[item.id]+'）</button>':'')+(item.gacha?'':'<button class="'+(item.use&&cash.items[item.id]&&!item.pas?'ghost':'cta')+'" data-cash-buy '+(cash.pts<item.price||lim?'disabled':'')+'>'+(lim?'已經買滿了':cashConfirm?'確認購買':'購買 🐾 '+item.price)+'</button>')}
 let extra=item.id==='catpack'?'目前背包 '+BAG_MAX+' 格（已買 '+cash.bagLv+' / 4 次）':item.pas?'身上有 '+(cash.items[item.id]||0)+' '+(item.id==='protect'?'張':'個'):item.use&&cash.buffs[item.id]>0?'效果剩 '+Math.ceil(cash.buffs[item.id]/60)+' 分鐘':item.slot?'部位：'+CASH_SLOTS[item.slot]:''
 let detail=cashCat==='扭蛋'?'':'<div class="cash-detail"><span class="cash-art" aria-hidden="true">'+item.icon+'</span><div><b>'+item.name+'</b><small>'+extra+'</small><p>'+item.desc+'</p></div><div class="cash-detail-act">'+act+'</div></div>'
 let wearing=Object.keys(CASH_SLOTS).filter(s=>cash.on[s]).map(s=>'<i>'+cashItem(cash.on[s]).icon+' '+cashItem(cash.on[s]).name+'</i>').join('')
 let stage='<section class="cash-stage"><div class="cash-land"><img src="'+charImg+'" alt="目前角色"></div><b>'+esc(BS.charName||JOBS[job].n)+'</b><small>'+(cashTry?'試穿中：'+cashItem(cashTry).name:'角色預覽')+'</small><div class="cash-wear">'+(wearing||'<i>還沒穿戴商城外觀</i>')+'</div></section>'
 let left=CASH_EARN.dayCap-(cash.day===cashToday()?cash.dayEarn:0)
 let body='<div class="cash-notice">貓掌點只能在遊戲裡賺：每日登入 +'+CASH_EARN.login+'、升級每級 +'+CASH_EARN.level+'、打倒首領 +'+CASH_EARN.boss+'、時光裂隙 +'+CASH_EARN.rift+'、每玩 10 分鐘 +'+CASH_EARN.play+'（後三項今天還能賺 '+left+'）。不支援真實付款。</div><div class="cash-shell">'+stage+'<section class="cash-main"><div class="cash-head"><div><b>貓咪商城</b><small>尋找你的冒險風格</small></div><div class="cash-balance">🐾 '+cash.pts+' 貓掌點</div><button class="ghost" disabled>儲值未開放</button></div><nav class="cash-tabs" aria-label="商城分類">'+tabs+'</nav><div class="cash-grid'+(cashCat==='扭蛋'?' gacha':'')+'">'+cards+'</div>'+detail+'<p class="cash-msg" role="status">'+esc(cashMessage)+'</p></section></div>'
 return win('貓咪商城','',body,'')}
function cashGachaHTML(){let sum=CASH_GACHA.pool.reduce((a,b)=>a+b[1],0)
 return '<div class="cash-gacha"><div class="cash-capsule" aria-hidden="true">🎰</div><b>貓咪扭蛋機</b><p>每次 🐾 '+CASH_GACHA.price+'。抽到已經有的外觀，會換回 🐾 '+CASH_GACHA.refund+'。</p><button class="cta" data-cash-gacha '+(cash.pts<CASH_GACHA.price?'disabled':'')+'>轉一次 🐾 '+CASH_GACHA.price+'</button>'
  +'<table class="cash-odds"><tr><th>獎品</th><th>機率</th></tr>'+CASH_GACHA.pool.map(([id,w])=>'<tr><td>'+(id==='pts'?'🐾 貓掌點 '+CASH_GACHA.refund:cashItem(id).icon+' '+cashItem(id).name)+'</td><td>'+(w*100/sum).toFixed(0)+'%</td></tr>').join('')+'</table></div>'}
function cashBuy(p){
 if(p.ex)return '這是大遠征困難首通的限定獎勵，商城買不到。'
 if(p.gacha||cash.pts<p.price)return '貓掌點不夠。'
 if(p.slot&&cash.owned.includes(p.id))return '已經有了。'
 if(p.id==='catpack'&&cash.bagLv>=4)return '背包已經擴充到最大了。'
 cash.pts-=p.price
 if(p.slot){cash.owned.push(p.id);cash.on[p.slot]=p.id;if(p.slot==='pet')petGet(p.id);cashTry=null;save();return '買好了，已經幫你穿上「'+p.name+'」！'}
 if(p.id==='catpack'){cash.bagLv++;BAG_MAX=24+cash.bagLv*8;save();return '背包變成 '+BAG_MAX+' 格了！'}
 if(p.id==='cans'){potions+=15;save();return '拿到 15 個貓罐頭！'}
 cash.items[p.id]=(cash.items[p.id]||0)+1;save();return '買好了！'+(p.id==='protect'?'精煉 +11 以上失敗時會自動用掉 1 張，裝備不會碎。':p.id==='charm'?'護符放在身上就會生效。':'在「我的物品」或這裡按「使用」就會開始計時。')}
function cashGacha(){
 if(cash.pts<CASH_GACHA.price)return '貓掌點不夠。'
 cash.pts-=CASH_GACHA.price
 let sum=CASH_GACHA.pool.reduce((a,b)=>a+b[1],0),r=Math.random()*sum,id='pts';for(let [k,w] of CASH_GACHA.pool){if((r-=w)<0){id=k;break}}
 sfx('coin');burst(x,y-80,30,'#ffb0d8',360,.8,6,160)
 if(id==='pts'){cash.pts+=CASH_GACHA.refund;save();return '扭蛋結果：🐾 貓掌點 '+CASH_GACHA.refund}
 let p=cashItem(id)
 if(p.slot){if(cash.owned.includes(id)){cash.pts+=CASH_GACHA.refund;save();return '扭蛋結果：'+p.icon+' '+p.name+'（已經有了，換回 🐾 '+CASH_GACHA.refund+'）'}cash.owned.push(id);cashSelected=id;save();return '扭蛋結果：'+p.icon+' '+p.name+'！到「我的物品」穿上它。'}
 cash.items[id]=(cash.items[id]||0)+1;save();return '扭蛋結果：'+p.icon+' '+p.name}
function cashClick(b){
 const d=b.dataset
 if(d.cashCat){cashCat=d.cashCat;cashConfirm=false;cashMessage='';cashTry=null;let L=cashCat==='推薦'?null:CASH_ITEMS.filter(p=>cashCat==='我的物品'?cashOwns(p):p.cat===cashCat&&!p.gacha);if(L&&L.length&&!L.some(p=>p.id===cashSelected))cashSelected=L[0].id;display();return true}
 if(d.cashSelect){let p=cashItem(d.cashSelect);if(p){cashSelected=p.id;cashTry=p.slot&&['hat','cape','dye','wskin'].includes(p.slot)&&!cash.owned.includes(p.id)?p.id:null}cashConfirm=false;cashMessage='';display();return true}
 if(d.cashTry!=null){cashTry=cashTry===cashSelected?null:cashSelected;display();return true}
 if(d.cashBuy!=null){let p=cashItem(cashSelected);if(!p)return true
  if(!cashConfirm){cashConfirm=true;cashMessage='再按一次「確認購買」會用掉 🐾 '+p.price+'。';display();return true}
  cashConfirm=false;cashMessage=cashBuy(p);display();return true}
 if(d.cashOn!=null){let p=cashItem(cashSelected);if(p&&p.slot&&cash.owned.includes(p.id)){cash.on[p.slot]=p.id;cashTry=null;save();cashMessage='穿上「'+p.name+'」了。'}display();return true}
 if(d.cashOff!=null){let p=cashItem(cashSelected);if(p&&p.slot&&cash.on[p.slot]===p.id){delete cash.on[p.slot];save();cashMessage='卸下「'+p.name+'」了。'}display();return true}
 if(d.cashUse!=null){let p=cashItem(cashSelected);if(p&&p.use&&cash.items[p.id]>0&&!p.pas){cash.items[p.id]--;cash.buffs[p.id]=(cash.buffs[p.id]||0)+1800;save();cashMessage=p.name+'開始生效，剩 '+Math.ceil(cash.buffs[p.id]/60)+' 分鐘。'}display();return true}
 if(d.cashGacha!=null){cashMessage=cashGacha();display();return true}
 return false
}
