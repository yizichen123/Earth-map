// 万界神豪 · 现实平行都市全球详图与著名都市特化数据集（v4.1）
// 11 个国家 · 23 座都市 · 10 座深度特化世界名城 · 43 个真实经纬度分区多边形 · 55+ 实坐标地标
(function () {
  'use strict';

  var COUNTRIES = [
    {
      code: 'CN', name: '中国', en: 'China', flag: '中国',
      center: [113.8, 31.2], zoom: 4.5, tz: 8, currency: 'CNY', fx: '本币（人民币 ¥）',
      summary: '主场版图：上海外滩/陆家嘴/静安寺 5 景全通，北京/香港各 3 景独立 2.5D，深圳/广州/杭州/成都/重庆/澳门/三亚 7 城全部补齐实坐标地标与 2.5D 昼夜实景。',
      corridors: [['shanghai', 'beijing'], ['shanghai', 'hangzhou'], ['shanghai', 'chengdu'], ['shanghai', 'shenzhen'], ['shanghai', 'hongkong'], ['guangzhou', 'shenzhen'], ['shenzhen', 'hongkong'], ['hongkong', 'macau'], ['chengdu', 'chongqing'], ['hongkong', 'sanya']]
    },
    {
      code: 'JP', name: '日本', en: 'Japan', flag: '日本',
      center: [137.8, 35.8], zoom: 5.8, tz: 9, currency: 'JPY', fx: '1 人民币 ≈ 21.4 日元',
      summary: '东亚高净值圈层与精密匠艺核心：东京银座/港区/表参道 5 大实景分区、京都祇园百年介绍制料亭与大阪御堂筋商旅走廊。',
      corridors: [['tokyo', 'kyoto'], ['kyoto', 'osaka'], ['tokyo', 'osaka']]
    },
    {
      code: 'US', name: '美国', en: 'United States', flag: '美国',
      center: [-98.5, 38.8], zoom: 4.1, tz: -5, currency: 'USD', fx: '1 美元 ≈ 7.24 人民币',
      summary: '全球资本定价与科技创投双极：纽约曼哈顿亿万富翁大道与华尔街 5 大详图分区，外加洛杉矶比弗利山庄与硅谷沙丘路风投走廊。',
      corridors: [['newyork', 'losangeles'], ['newyork', 'sanfrancisco'], ['losangeles', 'sanfrancisco']]
    },
    {
      code: 'FR', name: '法国', en: 'France', flag: '法国',
      center: [3.2, 46.6], zoom: 5.7, tz: 1, currency: 'EUR', fx: '1 欧元 ≈ 7.86 人民币',
      summary: '欧洲高定珠宝、顶级葡萄酒与老钱艺术中心：巴黎旺多姆/蒙田金三角/左岸 5 大分区，南连摩纳哥蔚蓝海岸超级游艇港。',
      corridors: [['paris', 'monaco']]
    },
    {
      code: 'GB', name: '英国', en: 'United Kingdom', flag: '英国',
      center: [-1.8, 53.5], zoom: 5.7, tz: 0, currency: 'GBP', fx: '1 英镑 ≈ 9.21 人民币',
      summary: '百年英伦贵族绅士俱乐部与老牌国际拍场：伦敦梅菲尔/骑士桥/金融城 5 大详图分区，北抵爱丁堡庄园私藏威士忌线。',
      corridors: [['london', 'edinburgh']]
    },
    {
      code: 'AE', name: '阿联酋', en: 'UAE', flag: '阿联酋',
      center: [54.8, 24.8], zoom: 7.7, tz: 4, currency: 'AED', fx: '1 迪拉姆 ≈ 1.97 人民币',
      summary: '中东主权基金与免税超级奢华门户：迪拜哈利法塔/棕榈岛/游艇港/DIFC 4 大详图分区，直连阿布扎比主权资本总部。',
      corridors: [['dubai', 'abudhabi']]
    },
    {
      code: 'SG', name: '新加坡', en: 'Singapore', flag: '新加坡',
      center: [103.845, 1.295], zoom: 12.2, tz: 8, currency: 'SGD', fx: '1 新元 ≈ 5.38 人民币',
      summary: '亚太单一家族办公室（SFO）与跨境私人银行首善城邦：滨海湾金融核、乌节路私享带、圣淘沙升涛湾码头与武吉知马洋房区。',
      corridors: []
    },
    {
      code: 'KR', name: '韩国', en: 'South Korea', flag: '韩国',
      center: [127.4, 36.2], zoom: 6.5, tz: 9, currency: 'KRW', fx: '1 人民币 ≈ 196 韩元',
      summary: '东亚娱乐经纪、顶奢医美与财阀官邸圈：首尔江南清潭洞/汉南洞/圣水洞/汝矣岛 4 大详图分区，南连济州岛私人海景高尔夫庄园。',
      corridors: [['seoul', 'jeju']]
    },
    {
      code: 'CH', name: '瑞士', en: 'Switzerland', flag: '瑞士',
      center: [8.2, 46.8], zoom: 7.5, tz: 1, currency: 'CHF', fx: '1 瑞郎 ≈ 8.22 人民币',
      summary: '阿尔卑斯私人银行地下金库、顶级独立制表与雪山度假庄园：苏黎世班霍夫大街、日内瓦湖制表工坊与圣莫里茨直升机滑雪线。',
      corridors: [['zurich', 'geneva'], ['zurich', 'stmoritz']]
    },
    {
      code: 'IT', name: '意大利', en: 'Italy', flag: '意大利',
      center: [10.6, 44.6], zoom: 6.3, tz: 1, currency: 'EUR', fx: '1 欧元 ≈ 7.86 人民币',
      summary: '亚平宁高定工艺与百年贵族湖畔庄园：米兰蒙特拿破仑黄金四角与科莫湖古堡别墅丽娃木艇圈。',
      corridors: [['milan', 'lakecomo']]
    },
    {
      code: 'AU', name: '澳大利亚', en: 'Australia', flag: '澳大利亚',
      center: [142.0, -29.5], zoom: 4.6, tz: 10, currency: 'AUD', fx: '1 澳元 ≈ 4.72 人民币',
      summary: '南半球深水海港顶豪与酒庄农庄配置首选：悉尼港歌剧院环形码头、派珀角海滨豪宅与私人远洋帆船会。',
      corridors: []
    }
  ];

  // 23 座全球都市（其中 10 座带有完整城市特化档案 + 真实经纬度分区多边形）
  var CITIES = {
    shanghai: {
      id: 'shanghai', country: 'CN', name: '上海', title: '上海 · 外滩与陆家嘴',
      lon: 121.495, lat: 31.233, zoom: 13.4, tz: 8, currency: 'CNY', fx: '人民币主场（1:1）',
      isMetropolis: true, has25d: true,
      tagline: '国际金融与摩登老钱双核 · 含 L3/L4 2.5D 昼夜实景',
      badges: ['外滩百年老建筑', '陆家嘴金融塔群', 'L3/L4 2.5D 实景'],
      specialty: {
        title: '上海专属特化 · 黄浦江两岸双核社交圈',
        vibe: '江东看星辰资本与顶楼并购桌，江西看外滩老洋房与私密露台会所；支持乘私人游艇 6 分钟横渡黄浦江，并随时钻入 L3/L4 像素锁位 2.5D 实景。',
        fixer: { name: '林清漪', role: '外滩资本圈牵线人', color: '#c084fc', note: '今晚在外滩云顶露台主持新能源并购闭门酒会。' },
        perks: [
          { label: '进 L4 外滩 2.5D 建筑超近景', jump: 'L4:bund' },
          { label: '进 L4 陆家嘴 2.5D 塔群超近景', jump: 'L4:lujiazui' },
          { label: '启用 3 号游艇横渡黄浦江', text: '我吩咐船长在陆家嘴 3 号私人泊位备好游艇，迎着江风横渡黄浦江直抵外滩栈桥。' }
        ]
      },
      districts: [
        { id: 'sh_hp', name: '黄浦区 · 外滩与新天地（可进 L3）', short: '黄浦·外滩', color: '#d97706', center: [121.482, 31.228], zoom: 14.0, jump: 'L3:huangpu',
          poly: [[121.458, 31.244], [121.494, 31.246], [121.503, 31.214], [121.464, 31.202], [121.456, 31.224]] },
        { id: 'sh_pd', name: '浦东核心 · 陆家嘴与世纪公园（可进 L3）', short: '浦东·陆家嘴', color: '#0284c7', center: [121.522, 31.226], zoom: 13.6, jump: 'L3:pudong',
          poly: [[121.496, 31.248], [121.568, 31.246], [121.576, 31.204], [121.498, 31.186], [121.494, 31.222]] },
        { id: 'sh_ja', name: '静安区 · 南京西路恒隆顶奢带', short: '静安·恒隆', color: '#7c3aed', center: [121.452, 31.229], zoom: 14.4,
          poly: [[121.434, 31.240], [121.462, 31.240], [121.460, 31.218], [121.434, 31.220]] },
        { id: 'sh_xh', name: '徐汇衡复 · 法桐洋房历史风貌区', short: '衡复·洋房', color: '#059669', center: [121.448, 31.206], zoom: 14.2,
          poly: [[121.432, 31.217], [121.465, 31.217], [121.462, 31.196], [121.432, 31.198]] }
      ]
    },

    beijing: {
      id: 'beijing', country: 'CN', name: '北京', title: '北京 · 国贸、金融街与什刹海',
      lon: 116.418, lat: 39.921, zoom: 12.5, tz: 8, currency: 'CNY', fx: '人民币主场（1:1）',
      isMetropolis: true,
      tagline: '政策风向、主权级资本与二环古建四合院闭门圈',
      badges: ['金融街合规资本', '二环四合院私宴', '国贸云端总部'],
      specialty: {
        title: '北京专属特化 · 资源牌照与古建私宴圈',
        vibe: '国贸看跨国律所与顶层会谈，金融街看大额并购牌照背书，真正的深水局藏在什刹海临湖独栋四合院的一壶老茶里。',
        fixer: { name: '周承岳', role: '金融街资深并购顾问', color: '#2563eb', note: '手握二环老院私宴席位与头部产业引导基金直通名录。' },
        perks: [
          { label: '赴金融街闭门产业峰会', text: '我让司机驶入金融街核心区，持邀请函出席闭门产业资本峰会，听取新一轮新能源并购政策风向。' },
          { label: '什刹海临湖四合院设私宴', text: '我吩咐管家在什刹海临湖四合院备好私房菜与陈年普洱，邀几位京圈投资人傍晚过府详谈。' }
        ]
      },
      districts: [
        { id: 'bj_cbd', name: '国贸 CBD · 中国尊摩天商务核', short: '国贸CBD', color: '#0284c7', center: [116.462, 39.912], zoom: 14.3,
          poly: [[116.448, 39.921], [116.476, 39.921], [116.476, 39.903], [116.448, 39.903]] },
        { id: 'bj_fin', name: '西城金融街 · 政策与总行中枢', short: '金融街', color: '#b45309', center: [116.361, 39.915], zoom: 14.3,
          poly: [[116.351, 39.924], [116.372, 39.924], [116.372, 39.906], [116.351, 39.906]] },
        { id: 'bj_ssh', name: '什刹海 · 二环独栋四合院带', short: '什刹海', color: '#059669', center: [116.388, 39.941], zoom: 14.4,
          poly: [[116.375, 39.948], [116.401, 39.948], [116.401, 39.933], [116.375, 39.933]] },
        { id: 'bj_slt', name: '三里屯 · 使馆区与潮奢社交圈', short: '三里屯', color: '#7c3aed', center: [116.455, 39.936], zoom: 14.5,
          poly: [[116.444, 39.944], [116.467, 39.944], [116.467, 39.929], [116.444, 39.929]] }
      ]
    },

    hongkong: {
      id: 'hongkong', country: 'CN', name: '香港', title: '香港 · 中环、太平山顶与维港',
      lon: 114.166, lat: 22.281, zoom: 13.4, tz: 8, currency: 'HKD', fx: '1 人民币 ≈ 1.07 港币',
      isMetropolis: true,
      tagline: '离岸家族信托、国际春秋拍场与赛马会会员包厢',
      badges: ['中环离岸信托', '太平山顶独立屋', '跑马地马会厢'],
      specialty: {
        title: '香港专属特化 · 离岸金融港与老钱马会',
        vibe: '上午在中环国际金融中心敲定离岸家族信托架构，下午乘劳斯莱斯上太平山顶看海景独立屋，夜晚在跑马地马会会员厢举杯。',
        fixer: { name: '梁嘉雯', role: '中环瑞士私行董事总经理', color: '#d97706', note: '专精亚洲超高净值跨境资产与春秋拍场私洽担保。' },
        perks: [
          { label: '出席跑马地马会夜赛包厢', text: '我换上定制西装受邀进入跑马地香港赛马会会员包厢，俯瞰灯火通明的赛道，与几位港圈实业家闲聊。' },
          { label: '考察太平山顶白加道独立屋', text: '我乘车沿山道盘旋而上，在顾问陪同下私密考察白加道俯瞰维港全景的独立屋盘源。' }
        ]
      },
      districts: [
        { id: 'hk_cen', name: '中环 · 国际投行与拍卖行核心', short: '中环金融', color: '#0284c7', center: [114.158, 22.283], zoom: 14.6,
          poly: [[114.148, 22.289], [114.167, 22.289], [114.167, 22.277], [114.148, 22.277]] },
        { id: 'hk_tst', name: '尖沙咀 · 维港半岛与高奢长廊', short: '尖沙咀', color: '#7c3aed', center: [114.172, 22.297], zoom: 14.6,
          poly: [[114.165, 22.304], [114.181, 22.304], [114.181, 22.292], [114.165, 22.292]] },
        { id: 'hk_peak', name: '太平山顶与浅水湾 · 顶豪独立屋带', short: '山顶·深湾', color: '#059669', center: [114.156, 22.262], zoom: 13.8,
          poly: [[114.142, 22.275], [114.178, 22.275], [114.178, 22.242], [114.142, 22.242]] }
      ]
    },

    tokyo: {
      id: 'tokyo', country: 'JP', name: '东京', title: '东京 · 银座、港区与表参道',
      lon: 139.748, lat: 35.670, zoom: 13.0, tz: 9, currency: 'JPY', fx: '1 人民币 ≈ 21.4 日元',
      isMetropolis: true,
      tagline: '介绍制米其林怀石、港区塔楼圈层与银座中古名表暗拍',
      badges: ['一见拒绝·介绍制料亭', '港区顶层塔楼圈', '银座名表暗拍'],
      specialty: {
        title: '东京专属特化 · 极致礼序与港区暗流',
        vibe: '东京真正稀缺的不是明码标价的商品，而是需要老客引荐的银座「一见さんお断り」料亭板前席位、麻布台顶层私人沙龙与表参道独栋买手藏品。',
        fixer: { name: '藤原纱织', role: '银座资深艺术与高级礼宾顾问', color: '#e11d48', note: '掌握数家米其林三星料亭与银座名表私人鉴赏会的熟客引荐权。' },
        perks: [
          { label: '预约银座「介绍制」米其林怀石', text: '我通过藤原纱织的熟客引荐，傍晚步入银座深巷不挂招牌的米其林三星怀石板前，享受主厨当季时令割烹。' },
          { label: '赴麻布台港区顶层塔楼私宴', text: '我乘阿尔法保姆车抵达麻布台之丘顶层私人会所，落地窗外东京塔红白灯火近在咫尺。' },
          { label: '逛银座中古名表与表参道高定', text: '我让礼宾安排专场时间，依次探访银座复杂功能中古名表店与表参道高定买手独栋。' }
        ]
      },
      districts: [
        { id: 'tyo_ginza', name: '银座 · 丸之内（顶奢旗舰与百年财阀核）', short: '银座·丸之内', color: '#d97706', center: [139.766, 35.674], zoom: 14.5,
          poly: [[139.757, 35.687], [139.776, 35.687], [139.776, 35.664], [139.757, 35.664]] },
        { id: 'tyo_minato', name: '港区 · 六本木与麻布台（东京塔顶豪圈）', short: '港区·麻布台', color: '#e11d48', center: [139.736, 35.661], zoom: 14.4,
          poly: [[139.723, 35.670], [139.750, 35.670], [139.750, 35.652], [139.723, 35.652]] },
        { id: 'tyo_omote', name: '涩谷 · 表参道南青山（设计高定买手街）', short: '表参道·涩谷', color: '#7c3aed', center: [139.708, 35.664], zoom: 14.4,
          poly: [[139.696, 35.673], [139.721, 35.673], [139.721, 35.656], [139.696, 35.656]] },
        { id: 'tyo_akiba', name: '秋叶原 · 上野（二次元珍藏与美术馆圈）', short: '秋叶原·上野', color: '#0284c7', center: [139.774, 35.704], zoom: 14.2,
          poly: [[139.765, 35.716], [139.784, 35.716], [139.784, 35.695], [139.765, 35.695]] },
        { id: 'tyo_bay', name: '台场 · 东京湾游艇岸线', short: '东京湾岸', color: '#059669', center: [139.776, 35.630], zoom: 13.8,
          poly: [[139.758, 35.642], [139.796, 35.642], [139.796, 35.620], [139.758, 35.620]] }
      ]
    },

    newyork: {
      id: 'newyork', country: 'US', name: '纽约', title: '纽约 · 曼哈顿第五大道与华尔街',
      lon: -73.982, lat: 40.746, zoom: 12.5, tz: -5, currency: 'USD', fx: '1 美元 ≈ 7.24 人民币',
      isMetropolis: true,
      tagline: '华尔街资本定价、亿万富翁大道顶复与汉普顿直升机周末',
      badges: ['亿万富翁大道顶复', '华尔街一级路演', '汉普顿直升机'],
      specialty: {
        title: '纽约专属特化 · 全球资本定价与曼哈顿云端',
        vibe: '早上在华尔街顶级投行听并购简报，午后去中央公园南 57 街云端俯瞰全景顶复，周五傍晚直接从曼哈顿下城直升机坪 35 分钟飞往汉普顿海滨庄园。',
        fixer: { name: '艾琳·万斯 (Elena Vance)', role: '曼哈顿顶豪与艺术藏品经纪总监', color: '#0284c7', note: '专接中央公园南云端顶复暗盘及苏富比夜拍 VIP 举牌席。' },
        perks: [
          { label: '私密看房中央公园南云端顶复', text: '我随艾琳乘专属高速电梯直抵中央公园南侧 72 层云端顶复，整片中央公园绿海与哈德逊河尽收眼底。' },
          { label: '乘直升机周末直飞汉普顿', text: '我吩咐助理订好下城直升机坪的私人包机，傍晚越过长岛海峡直飞汉普顿海滨别墅度周末。' },
          { label: '出席苏富比上东区当代艺术夜拍', text: '我拿到苏富比上东区主拍场的二楼私人包厢号牌，准备竞拍当晚领衔的战后当代画作。' }
        ]
      },
      districts: [
        { id: 'nyc_b57', name: '中央公园南 · 亿万富翁大道（57 街顶复带）', short: '亿万富翁大道', color: '#d97706', center: [-73.975, 40.766], zoom: 14.5,
          poly: [[-73.985, 40.770], [-73.964, 40.770], [-73.964, 40.761], [-73.985, 40.761]] },
        { id: 'nyc_mid', name: '曼哈顿中城 · 第五大道旗舰商贸核', short: '第五大道中城', color: '#7c3aed', center: [-73.977, 40.755], zoom: 14.3,
          poly: [[-73.987, 40.761], [-73.968, 40.761], [-73.968, 40.748], [-73.987, 40.748]] },
        { id: 'nyc_wall', name: '华尔街 · 下城全球金融核心区', short: '华尔街金融区', color: '#0284c7', center: [-74.010, 40.707], zoom: 14.5,
          poly: [[-74.018, 40.714], [-74.000, 40.714], [-74.000, 40.700], [-74.018, 40.700]] },
        { id: 'nyc_ues', name: '上东区 · 博物馆大道与拍行贵族圈', short: '上东区', color: '#059669', center: [-73.958, 40.774], zoom: 14.2,
          poly: [[-73.968, 40.785], [-73.948, 40.785], [-73.948, 40.768], [-73.968, 40.768]] },
        { id: 'nyc_soho', name: '苏豪区 SoHo · 铸铁楼私人画廊圈', short: 'SoHo 画廊', color: '#e11d48', center: [-74.000, 40.723], zoom: 14.7,
          poly: [[-74.007, 40.728], [-73.993, 40.728], [-73.993, 40.719], [-74.007, 40.719]] }
      ]
    },

    paris: {
      id: 'paris', country: 'FR', name: '巴黎', title: '巴黎 · 旺多姆广场与蒙田大道',
      lon: 2.323, lat: 48.864, zoom: 13.4, tz: 1, currency: 'EUR', fx: '1 欧元 ≈ 7.86 人民币',
      isMetropolis: true,
      tagline: '旺多姆闭门高珠工坊、高定时装周头排与塞纳河私艇晚宴',
      badges: ['旺多姆高珠世家', '高定时装周头排', '塞纳河游艇私宴'],
      specialty: {
        title: '巴黎专属特化 · 欧洲高定与博物馆级私享',
        vibe: '在旺多姆广场百年珠宝工坊二楼挑孤品彩钻，去蒙田大道看仅对全球百位 VIC 开放的高定秀场，夜幕下从亚历山大三世桥登艇沿塞纳河巡游。',
        fixer: { name: '克莱尔·德·罗什 (Claire)', role: '巴黎高定与卢浮宫赞助人联络官', color: '#7c3aed', note: '可协调旺多姆闭门工坊品鉴与卢浮宫夜间闭馆私人导览。' },
        perks: [
          { label: '旺多姆高珠工坊孤品私鉴', text: '我步出巴黎丽兹酒店穿过旺多姆广场，在工坊总监迎接下进入二楼私密沙龙，鉴赏未公开的祖母绿高珠孤品。' },
          { label: '安排卢浮宫闭馆夜场私人导览', text: '我通过艺术赞助人通道预约了卢浮宫闭馆后的两小时私人专场，在静谧长廊里独自细赏古典杰作。' },
          { label: '塞纳河私人古董游艇烛光晚宴', text: '暮色降临时我登上停泊在亚历山大三世桥下的私人柚木游艇，沿着塞纳河边品勃艮第名庄边看铁塔整点闪灯。' }
        ]
      },
      districts: [
        { id: 'par_ven', name: '旺多姆广场 · 丽兹与百年高珠核', short: '旺多姆高珠', color: '#d97706', center: [2.330, 48.867], zoom: 15.0,
          poly: [[2.324, 48.871], [2.337, 48.871], [2.337, 48.863], [2.324, 48.863]] },
        { id: 'par_tri', name: '香榭丽舍 · 蒙田金三角（高定核心）', short: '蒙田金三角', color: '#7c3aed', center: [2.306, 48.869], zoom: 14.6,
          poly: [[2.295, 48.875], [2.317, 48.875], [2.317, 48.864], [2.295, 48.864]] },
        { id: 'par_left', name: '左岸圣日耳曼 · 古董与名流书画圈', short: '左岸圣日耳曼', color: '#059669', center: [2.333, 48.854], zoom: 14.6,
          poly: [[2.321, 48.859], [2.345, 48.859], [2.345, 48.849], [2.321, 48.849]] },
        { id: 'par_mar', name: '玛黑区 · 先锋画廊与贵族公馆', short: '玛黑区', color: '#e11d48', center: [2.359, 48.859], zoom: 14.6,
          poly: [[2.349, 48.865], [2.369, 48.865], [2.369, 48.853], [2.349, 48.853]] },
        { id: 'par_seine', name: '塞纳河游艇带与埃菲尔视野', short: '塞纳河·铁塔', color: '#0284c7', center: [2.305, 48.860], zoom: 14.4,
          poly: [[2.288, 48.864], [2.321, 48.864], [2.321, 48.855], [2.288, 48.855]] }
      ]
    },

    london: {
      id: 'london', country: 'GB', name: '伦敦', title: '伦敦 · 梅菲尔、骑士桥与金融城',
      lon: -0.130, lat: 51.509, zoom: 12.9, tz: 0, currency: 'GBP', fx: '1 英镑 ≈ 9.21 人民币',
      isMetropolis: true,
      tagline: '百年绅士俱乐部引荐制、萨维尔街量体与佳士得古典大师晚拍',
      badges: ['梅菲尔私人俱乐部', '萨维尔街手工定制', '佳士得古典晚拍'],
      specialty: {
        title: '伦敦专属特化 · 英伦老钱秩序与艺术晚拍',
        vibe: '伦敦重传承与规矩：在萨维尔街老裁缝铺量体三试、经由老牌爵士引荐踏入梅菲尔私人俱乐部，再到国王街佳士得主拍厅举牌古典大师真迹。',
        fixer: { name: '亚瑟·温斯顿', role: '梅菲尔家族信托与马球社交引荐人', color: '#0f766e', note: '熟悉梅菲尔百年俱乐部门槛及温莎马球/温网皇家包厢席位。' },
        perks: [
          { label: '萨维尔街百年老店全手工量体', text: '我步行至萨维尔街老牌定制店，由首席裁剪师亲自量体挑选英国精纺羊绒面料，定制三套正装。' },
          { label: '赴梅菲尔百年私人俱乐部晚宴', text: '傍晚我在亚瑟引荐下步入梅菲尔不对外开放的私人俱乐部，在雪茄壁炉厅与几位伦敦金融城合伙人畅谈。' },
          { label: '佳士得国王街古典油画晚拍', text: '我坐进伦敦国王街佳士得夜场拍卖前排预留席，翻看图录锁定一幅文艺复兴时期稀世油画。' }
        ]
      },
      districts: [
        { id: 'lon_may', name: '梅菲尔 · 萨维尔街（百年俱乐部与高定核）', short: '梅菲尔·萨维尔', color: '#d97706', center: [-0.146, 51.511], zoom: 14.6,
          poly: [[-0.157, 51.515], [-0.136, 51.515], [-0.136, 51.505], [-0.157, 51.505]] },
        { id: 'lon_kni', name: '骑士桥 · 海德公园一号与哈罗德', short: '骑士桥·顶豪', color: '#7c3aed', center: [-0.163, 51.500], zoom: 14.6,
          poly: [[-0.173, 51.505], [-0.154, 51.505], [-0.154, 51.496], [-0.173, 51.496]] },
        { id: 'lon_city', name: '伦敦金融城 · 百年银行业与保险核', short: '伦敦金融城', color: '#0284c7', center: [-0.088, 51.513], zoom: 14.4,
          poly: [[-0.099, 51.519], [-0.076, 51.519], [-0.076, 51.508], [-0.099, 51.508]] },
        { id: 'lon_west', name: '威斯敏斯特 · 圣詹姆斯拍场带', short: '圣詹姆斯', color: '#059669', center: [-0.134, 51.503], zoom: 14.6,
          poly: [[-0.144, 51.508], [-0.124, 51.508], [-0.124, 51.498], [-0.144, 51.498]] },
        { id: 'lon_can', name: '金丝雀码头 · 现代对冲基金群', short: '金丝雀码头', color: '#e11d48', center: [-0.020, 51.505], zoom: 14.4,
          poly: [[-0.030, 51.509], [-0.010, 51.509], [-0.010, 51.500], [-0.030, 51.500]] }
      ]
    },

    dubai: {
      id: 'dubai', country: 'AE', name: '迪拜', title: '迪拜 · 哈利法塔与朱美拉棕榈岛',
      lon: 55.215, lat: 25.152, zoom: 11.7, tz: 4, currency: 'AED', fx: '1 迪拉姆 ≈ 1.97 人民币',
      isMetropolis: true,
      tagline: '主权基金圆桌、120 尺超级游艇私定与棕榈岛超跑巡游',
      badges: ['主权基金圆桌', '120尺超艇私定', '零税保税艺术库'],
      specialty: {
        title: '迪拜专属特化 · 沙漠奇观与零税超级奢华',
        vibe: '在 DIFC 与海湾主权投资人同桌，到迪拜港验看定制百尺超级游艇，夜幕下驾限量超跑驶过朱美拉棕榈岛海底隧道直达私人海滩庄园。',
        fixer: { name: '塔里克·阿勒曼苏尔', role: 'DIFC 主权资本与超级游艇经纪人', color: '#d97706', note: '直连海湾家族办公室与迪拜国际游艇展限量船台配额。' },
        perks: [
          { label: '迪拜港试航 120 尺定制超级游艇', text: '午后我在塔里克陪同下登上迪拜港新下水的 120 尺超级游艇，驶向波斯湾外海试航并商谈内饰定制。' },
          { label: '朱美拉棕榈岛夜间限量超跑巡游', text: '夜风微凉，我启动停在棕榈岛庄园门廊的限量版敞篷超跑，沿棕榈新月大道直奔帆船酒店私宴。' },
          { label: 'DIFC 中东主权资本闭门圆桌', text: '我走进 DIFC 国际金融中心高层会议室，与海湾主权基金代表探讨亚非欧新能源基建联合投资。' }
        ]
      },
      districts: [
        { id: 'dxb_dt', name: '迪拜市中心 · 哈利法塔与奢品核', short: '哈利法塔核', color: '#d97706', center: [55.274, 25.197], zoom: 14.0,
          poly: [[55.260, 25.206], [55.290, 25.206], [55.290, 25.182], [55.260, 25.182]] },
        { id: 'dxb_palm', name: '朱美拉棕榈岛 · 私人海滩别墅叶尖', short: '朱美拉棕榈岛', color: '#0284c7', center: [55.134, 25.118], zoom: 13.4,
          poly: [[55.106, 25.140], [55.162, 25.140], [55.162, 25.098], [55.106, 25.098]] },
        { id: 'dxb_mar', name: '迪拜码头 · 超级游艇港与夜色天际线', short: '迪拜超艇港', color: '#7c3aed', center: [55.139, 25.083], zoom: 14.0,
          poly: [[55.125, 25.093], [55.152, 25.093], [55.152, 25.068], [55.125, 25.068]] },
        { id: 'dxb_difc', name: 'DIFC 国际金融中心 · 主权基金总部', short: 'DIFC金融中心', color: '#059669', center: [55.280, 25.212], zoom: 14.6,
          poly: [[55.271, 25.220], [55.290, 25.220], [55.290, 25.205], [55.271, 25.205]] }
      ]
    },

    singapore: {
      id: 'singapore', country: 'SG', name: '新加坡', title: '新加坡 · 滨海湾与圣淘沙升涛湾',
      lon: 103.844, lat: 1.284, zoom: 12.8, tz: 8, currency: 'SGD', fx: '1 新元 ≈ 5.38 人民币',
      isMetropolis: true,
      tagline: '13O/13U 单一家族办公室免税架构与升涛湾私家游艇泊位',
      badges: ['单一家族办公室', '升涛湾私家码头', '热带花园私行'],
      specialty: {
        title: '新加坡专属特化 · 亚太家办枢纽与零时差避风港',
        vibe: '与上海零时差、低税高效：在莱佛士坊搭建 13U 单一家族办公室，周末把游艇直接停在圣淘沙升涛湾自家别墅后院码头。',
        fixer: { name: '陈明轩', role: '新加坡家办律所高级合伙人', color: '#059669', note: '操盘多家亚洲十亿美金级单一家族办公室税务与永居架构。' },
        perks: [
          { label: '考察莱佛士坊 13U 单一家族办公室', text: '我与陈明轩在滨海湾高层律所会面，敲定在新加坡设立单一家族办公室（SFO）的架构细节。' },
          { label: '圣淘沙升涛湾别墅私家码头登艇', text: '我从升涛湾海景别墅后院的私人泊位登艇，伴着热带晚风巡航马六甲海峡外缘。' }
        ]
      },
      districts: [
        { id: 'sg_mb', name: '滨海湾 · 莱佛士坊金融家办核', short: '滨海湾金融', color: '#0284c7', center: [103.856, 1.284], zoom: 14.4,
          poly: [[103.845, 1.292], [103.868, 1.292], [103.868, 1.275], [103.845, 1.275]] },
        { id: 'sg_orc', name: '乌节路 · 顶奢旗舰与私藏酒窖', short: '乌节路', color: '#7c3aed', center: [103.834, 1.304], zoom: 14.6,
          poly: [[103.824, 1.310], [103.844, 1.310], [103.844, 1.298], [103.824, 1.298]] },
        { id: 'sg_sen', name: '圣淘沙升涛湾 · 私人码头海滨豪宅', short: '圣淘沙升涛湾', color: '#059669', center: [103.839, 1.247], zoom: 14.3,
          poly: [[103.827, 1.255], [103.849, 1.255], [103.849, 1.240], [103.827, 1.240]] },
        { id: 'sg_bt', name: '武吉知马 · 优质洋房区（GCB）', short: '武吉知马GCB', color: '#d97706', center: [103.809, 1.320], zoom: 14.0,
          poly: [[103.797, 1.330], [103.821, 1.330], [103.821, 1.312], [103.797, 1.312]] }
      ]
    },

    seoul: {
      id: 'seoul', country: 'KR', name: '首尔', title: '首尔 · 江南清潭洞与汉南洞',
      lon: 127.032, lat: 37.529, zoom: 12.6, tz: 9, currency: 'KRW', fx: '1 人民币 ≈ 196 韩元',
      isMetropolis: true,
      tagline: '江南清潭洞高奢演艺圈、汉南洞财阀官邸山与圣水洞潮牌孵化',
      badges: ['清潭洞顶奢艺能', '汉南洞财阀官邸', '圣水洞先锋潮流'],
      specialty: {
        title: '首尔专属特化 · 财阀山邸与江南时尚娱乐资本',
        vibe: '北岸汉南洞山腰藏着韩国财阀家族的私密官邸，南岸江南清潭洞汇聚顶级经纪公司与定制沙龙，圣水洞则是亚洲潮流品牌与资本新锐的秀场。',
        fixer: { name: '尹智妍', role: '清潭洞文娱投资与高定公关总监', color: '#e11d48', note: '深度链接韩国一线娱乐经纪资本与圣水洞联名设计师圈。' },
        perks: [
          { label: '清潭洞私人沙龙洽谈文娱投资', text: '我来到江南清潭洞名品街背后的私密会所，与尹智妍及几位文娱基金负责人商谈跨国厂牌并购。' },
          { label: '汉南洞山腰官邸俯瞰汉江夜宴', text: '夜幕下我受邀步入汉南洞 UN Village 半山官邸，俯瞰汉江大桥灯火出席私密酒会。' }
        ]
      },
      districts: [
        { id: 'sel_cd', name: '江南清潭洞 · 名品街与顶级经纪核', short: '江南清潭洞', color: '#e11d48', center: [127.046, 37.524], zoom: 14.4,
          poly: [[127.035, 37.530], [127.058, 37.530], [127.058, 37.517], [127.035, 37.517]] },
        { id: 'sel_hn', name: '汉南洞 · UN Village 财阀官邸山', short: '汉南洞官邸', color: '#d97706', center: [127.007, 37.536], zoom: 14.5,
          poly: [[126.998, 37.542], [127.016, 37.542], [127.016, 37.530], [126.998, 37.530]] },
        { id: 'sel_ss', name: '圣水洞 · 先锋潮牌与艺术快闪区', short: '圣水洞潮流', color: '#7c3aed', center: [127.053, 37.544], zoom: 14.4,
          poly: [[127.042, 37.550], [127.064, 37.550], [127.064, 37.538], [127.042, 37.538]] },
        { id: 'sel_yeo', name: '汝矣岛 · 汉江金融资本岛', short: '汝矣岛金融', color: '#0284c7', center: [126.926, 37.526], zoom: 14.2,
          poly: [[126.915, 37.534], [126.938, 37.534], [126.938, 37.518], [126.915, 37.518]] }
      ]
    },

    // 中国 7 座重点省会/特区/湾区城市（每城 3–4 处实坐标地标 + 独立 2.5D 昼夜实景）
    shenzhen: { id: 'shenzhen', country: 'CN', name: '深圳', title: '深圳 · 深圳湾与前海', lon: 113.9456, lat: 22.5152, zoom: 13.0, tz: 8, currency: 'CNY', fx: '人民币主场' },
    guangzhou: { id: 'guangzhou', country: 'CN', name: '广州', title: '广州 · 珠江新城与二沙岛', lon: 113.3245, lat: 23.1140, zoom: 13.4, tz: 8, currency: 'CNY', fx: '人民币主场' },
    hangzhou: { id: 'hangzhou', country: 'CN', name: '杭州', title: '杭州 · 西湖与钱江新城', lon: 120.1550, lat: 30.2440, zoom: 13.2, tz: 8, currency: 'CNY', fx: '人民币主场' },
    chengdu: { id: 'chengdu', country: 'CN', name: '成都', title: '成都 · 太古里与金融城', lon: 104.0750, lat: 30.6480, zoom: 13.2, tz: 8, currency: 'CNY', fx: '人民币主场' },
    chongqing: { id: 'chongqing', country: 'CN', name: '重庆', title: '重庆 · 朝天门与两江四岸', lon: 106.5835, lat: 29.5615, zoom: 13.8, tz: 8, currency: 'CNY', fx: '人民币主场' },
    macau: { id: 'macau', country: 'CN', name: '澳门', title: '澳门 · 路氹金光与南湾湖', lon: 113.5535, lat: 22.1685, zoom: 13.0, tz: 8, currency: 'MOP', fx: '1 CNY ≈ 1.11 MOP' },
    sanya: { id: 'sanya', country: 'CN', name: '三亚', title: '三亚 · 游艇港与亚龙湾', lon: 109.5120, lat: 18.2355, zoom: 12.2, tz: 8, currency: 'CNY', fx: '人民币主场' },
    kyoto: { id: 'kyoto', country: 'JP', name: '京都', title: '京都 · 祇园与岚山私邸', lon: 135.7751, lat: 35.0037, zoom: 14.0, tz: 9, currency: 'JPY', fx: '1 CNY ≈ 21.4 JPY' },
    osaka: { id: 'osaka', country: 'JP', name: '大阪', title: '大阪 · 御堂筋与心斋桥', lon: 135.5011, lat: 34.6723, zoom: 14.0, tz: 9, currency: 'JPY', fx: '1 CNY ≈ 21.4 JPY' },
    losangeles: { id: 'losangeles', country: 'US', name: '洛杉矶', title: '洛杉矶 · 比弗利山庄与马里布', lon: -118.4004, lat: 34.0736, zoom: 13.6, tz: -8, currency: 'USD', fx: '1 USD ≈ 7.24 CNY' },
    sanfrancisco: { id: 'sanfrancisco', country: 'US', name: '旧金山·硅谷', title: '旧金山 · 硅谷沙丘路风投核', lon: -122.1817, lat: 37.4192, zoom: 13.0, tz: -8, currency: 'USD', fx: '1 USD ≈ 7.24 CNY' },
    monaco: { id: 'monaco', country: 'FR', name: '摩纳哥', title: '摩纳哥 · 蒙特卡洛游艇港', lon: 7.4272, lat: 43.7396, zoom: 14.6, tz: 1, currency: 'EUR', fx: '1 EUR ≈ 7.86 CNY' },
    edinburgh: { id: 'edinburgh', country: 'GB', name: '爱丁堡', title: '爱丁堡 · 苏格兰庄园与私藏桶', lon: -3.1883, lat: 55.9533, zoom: 13.8, tz: 0, currency: 'GBP', fx: '1 GBP ≈ 9.21 CNY' },
    abudhabi: { id: 'abudhabi', country: 'AE', name: '阿布扎比', title: '阿布扎比 · 萨迪亚特岛与主权局', lon: 54.3982, lat: 24.5337, zoom: 13.2, tz: 4, currency: 'AED', fx: '1 AED ≈ 1.97 CNY' },
    jeju: { id: 'jeju', country: 'KR', name: '济州岛', title: '济州岛 · 私人海景高尔夫庄园', lon: 126.5312, lat: 33.4996, zoom: 12.2, tz: 9, currency: 'KRW', fx: '1 CNY ≈ 196 KRW' },
    zurich: { id: 'zurich', country: 'CH', name: '苏黎世', title: '苏黎世 · 班霍夫私行金库', lon: 8.5386, lat: 47.3717, zoom: 14.2, tz: 1, currency: 'CHF', fx: '1 CHF ≈ 8.22 CNY' },
    geneva: { id: 'geneva', country: 'CH', name: '日内瓦', title: '日内瓦 · 独立制表与国际私行', lon: 6.1481, lat: 46.2044, zoom: 14.2, tz: 1, currency: 'CHF', fx: '1 CHF ≈ 8.22 CNY' },
    stmoritz: { id: 'stmoritz', country: 'CH', name: '圣莫里茨', title: '圣莫里茨 · 阿尔卑斯雪山庄园', lon: 9.8355, lat: 46.4908, zoom: 14.0, tz: 1, currency: 'CHF', fx: '1 CHF ≈ 8.22 CNY' },
    milan: { id: 'milan', country: 'IT', name: '米兰', title: '米兰 · 蒙特拿破仑黄金四角', lon: 9.1956, lat: 45.4685, zoom: 14.6, tz: 1, currency: 'EUR', fx: '1 EUR ≈ 7.86 CNY' },
    lakecomo: { id: 'lakecomo', country: 'IT', name: '科莫湖', title: '科莫湖 · 百年贵族湖畔古堡', lon: 9.2572, lat: 45.9869, zoom: 13.6, tz: 1, currency: 'EUR', fx: '1 EUR ≈ 7.86 CNY' },
    sydney: { id: 'sydney', country: 'AU', name: '悉尼', title: '悉尼 · 悉尼港歌剧院与派珀角', lon: 151.2153, lat: -33.8568, zoom: 13.6, tz: 10, currency: 'AUD', fx: '1 AUD ≈ 4.72 CNY' }
  };

  // 全量 55+ 实坐标地标目录（每座名城内部均有 5~6 个真实经纬度详细地标，与上海同等规格）
  var PLACES = [
    // ==================== 中国 · 上海（5 地标，含 L3/L4 Nano Banana 3 实景） ====================
    {
      id: 'spot_bund', country: 'CN', cityId: 'shanghai', name: '外滩万国建筑群', zone: '上海 · 黄浦区外滩',
      lon: 121.4902, lat: 31.2392, labelDir: 'left', isHub: true, blockId: 'bund', districtId: 'huangpu',
      drill25d: { mode: 'L4', scopeId: 'bund' },
      thumbDay: './modern_atlas_4level/assets/sh_bund_day.jpg', thumbNight: './modern_atlas_4level/assets/sh_bund_night.jpg', thumbTag: 'L4 500m实景',
      summary: '中山东一路和平饭店至汇丰旧址 500 米核心段，主角名下外滩云顶私人会所坐落于此。可一键钻入 L4 建筑级 2.5D 昼夜实景逐栋交互。',
      market: [{ k: '顶层会所包场', v: '45~80 万/晚', badge: '紧俏', tone: 'up' }, { k: '和平饭店总统套', v: '12 万/晚', badge: '热门', tone: 'up' }],
      opportunities: ['外滩云顶露台会所今晚有林清漪牵头的投行并购酒会', '和平饭店茶廊有欧洲归国高定藏家小聚'],
      actions: [
        { label: '钻入 L4 外滩 2.5D 昼夜超近景', jump: 'L4:bund' },
        { label: '查看 L3 黄浦区 2.5D 全景', jump: 'L3:huangpu' },
        { label: '前往外滩云顶露台赴约', text: '我沿着中山东一路步入外滩云顶私人会所，刷专属卡直上顶层露台，迎着江风走向林清漪所在的江景卡座。' }
      ]
    },
    {
      id: 'spot_lujiazui', country: 'CN', cityId: 'shanghai', name: '陆家嘴金融塔群', zone: '上海 · 浦东陆家嘴',
      lon: 121.5015, lat: 31.2362, labelDir: 'right', blockId: 'lujiazui', districtId: 'pudong',
      drill25d: { mode: 'L4', scopeId: 'lujiazui' },
      thumbDay: './modern_atlas_4level/assets/sh_ljz_day.jpg', thumbNight: './modern_atlas_4level/assets/sh_ljz_night.jpg', thumbTag: 'L4 600m实景',
      summary: '明珠环空中天桥、东方明珠、上海中心、环球金融中心与金茂大厦核心圈，主角名下星辰资本总部与 3 号永久游艇泊位皆在此处。',
      market: [{ k: '上海中心总部层', v: '5.4 亿元估值', badge: '名下资产', tone: 'down' }, { k: '国金 IFC 高定', v: '黑卡优先', badge: '热门', tone: 'up' }],
      opportunities: ['顾知遥已在上海中心总部备妥新能源并购终稿', '苏晚晴在国金中心 IFC 二楼 VIC 室验货'],
      actions: [
        { label: '钻入 L4 陆家嘴 2.5D 昼夜超近景', jump: 'L4:lujiazui' },
        { label: '查看 L3 浦东新区 2.5D 全景', jump: 'L3:pudong' },
        { label: '驱车过江直抵上海中心总部', text: '我坐车穿过延安东路隧道直抵上海中心 VIP 落客车廊，乘高速电梯直达星辰资本高区总部。' }
      ]
    },
    {
      id: 'spot_sinan', country: 'CN', cityId: 'shanghai', name: '新天地 · 思南公馆', zone: '上海 · 黄浦衡复东端',
      lon: 121.4712, lat: 31.2195, spotId: 'hp_sinan', districtId: 'huangpu',
      drill25d: { mode: 'L3', scopeId: 'huangpu' },
      thumbDay: './modern_atlas_4level/assets/sh_huangpu_day.jpg', thumbNight: './modern_atlas_4level/assets/sh_huangpu_night.jpg', thumbTag: 'L3 黄浦实景',
      summary: '法桐绿荫遮蔽下的百年石库门与独栋花园洋房带，主角名下思南公馆独栋花园老洋房即藏身于此，闹中取静。',
      market: [{ k: '独栋老洋房', v: '2.9 亿元估值', badge: '名下资产', tone: 'down' }, { k: '石库门商铺', v: '30~48 元/㎡·天', badge: '稀缺', tone: 'up' }],
      opportunities: ['沈书瑶正在新天地石库门私人展厅调试新季灯光'],
      actions: [
        { label: '钻入 L3 黄浦区 2.5D 昼夜全景', jump: 'L3:huangpu' },
        { label: '回思南公馆老洋房小憩', text: '我让司机驶回思南公馆名下的独栋花园洋房，吩咐管家泡壶好茶并在庭院备好私宴。' }
      ]
    },
    {
      id: 'spot_century', country: 'CN', cityId: 'shanghai', name: '世纪公园湖畔庄园', zone: '上海 · 浦东花木联洋',
      lon: 121.5515, lat: 31.2175, spotId: 'pd_villas', districtId: 'pudong',
      drill25d: { mode: 'L3', scopeId: 'pudong' },
      thumbDay: './modern_atlas_4level/assets/sh_pudong_day.jpg', thumbNight: './modern_atlas_4level/assets/sh_pudong_night.jpg', thumbTag: 'L3 浦东实景',
      summary: '紧邻世纪公园翡翠湖泊的低密度封闭式独栋顶豪社区，主角名下一号独栋庄园自带私人园林与六车位超跑地库。',
      market: [{ k: '湖畔一号庄园', v: '3.8 亿元估值', badge: '名下资产', tone: 'down' }],
      opportunities: ['清晨环湖跑道常偶遇头部私募合伙人与科技新贵晨跑'],
      actions: [
        { label: '钻入 L3 浦东新区 2.5D 昼夜全景', jump: 'L3:pudong' },
        { label: '驱车返回世纪湖畔一号庄园', text: '我刷车牌驶入世纪公园东岸的一号独栋庄园，将超跑停进地库后在湖畔露台吹风小憩。' }
      ]
    },
    {
      id: 'spot_jingan', country: 'CN', cityId: 'shanghai', name: '静安寺 · 恒隆顶奢商圈', zone: '上海 · 南京西路',
      lon: 121.4518, lat: 31.2275, labelDir: 'tl', districtId: 'jingan',
      summary: '上海顶级高奢旗舰店最密集的黄金交汇口，恒隆广场 VIC 封闭试衣沙龙与外资精品投行扎堆。',
      market: [{ k: '高奢限量配货', v: '黑卡 VIC 专属', badge: '热门', tone: 'up' }],
      opportunities: ['法系顶级皮具刚到两只稀有皮限量款，仅接受顶级 VIC 预约看货'],
      actions: [{ label: '前往静安恒隆 VIC 室选购', text: '我让司机开往南京西路恒隆广场，提前约好专属 SA 在二楼 VIC 室看刚到的限量高定款。' }]
    },

    // ==================== 中国 · 北京（5 实坐标地标） ====================
    {
      id: 'bj_guomao', country: 'CN', cityId: 'beijing', name: '国贸 CBD · 中国尊', zone: '北京 · 朝阳东三环',
      lon: 116.4618, lat: 39.9116, isHub: true,
      summary: '528 米中国尊与国贸商城构成的北方最高端商贸天际线，头部外资律所、跨国私募与云端米其林云集。',
      market: [{ k: '国贸大酒店云酷套', v: '3.8 万/晚', badge: '热门', tone: 'up' }, { k: '高区整层写字楼', v: '约 18 元/㎡·天', badge: '核心', tone: 'flat' }],
      opportunities: ['顶层云端私房酒廊今晚有跨国新能源并购闭门酒会'],
      actions: [{ label: '登顶国贸云端会见投行合伙人', text: '我乘专梯直上国贸高区云端酒廊，透过落地窗俯瞰长安街车流，等待几位投行合伙人到场。' }]
    },
    {
      id: 'bj_fin', country: 'CN', cityId: 'beijing', name: '金融街核心区', zone: '北京 · 西城二环',
      lon: 116.3612, lat: 39.9154, labelDir: 'left',
      summary: '大额牌照审批、主权基金与国有大行总部汇聚之地，在这里谈合作讲求稳健格局与长期背书。',
      market: [{ k: '并购基金合作门槛', v: '5 亿元起', badge: '严谨', tone: 'warn' }],
      opportunities: ['产业引导母基金正筛选具备实业落地能力的战略民营资本'],
      actions: [{ label: '前往金融街参加产业资本圆桌', text: '我着深色正装走进金融街主楼会议厅，与周承岳一同听取新一季并购审批风向。' }]
    },
    {
      id: 'bj_shichahai', country: 'CN', cityId: 'beijing', name: '什刹海 · 临湖四合院', zone: '北京 · 西城后海',
      lon: 116.3878, lat: 39.9412, labelDir: 'top',
      summary: '青砖灰瓦、垂柳掩映的二环临水大宅院，真正有份量的私宴与古董雅集多藏于高墙之内。',
      market: [{ k: '二环独栋大四合院', v: '1.8~5.5 亿元', badge: '极稀缺', tone: 'up' }],
      opportunities: ['一处占地 900 平的翻新临湖三进四合院正在极小圈子暗盘寻买家'],
      actions: [{ label: '私密看盘什刹海三进四合院', text: '我穿过静谧胡同叩开朱漆大门，在资深古建顾问陪同下仔细察看这处临湖三进四合院。' }]
    },
    {
      id: 'bj_sanlitun', country: 'CN', cityId: 'beijing', name: '三里屯 · 使馆区', zone: '北京 · 朝阳工体北',
      lon: 116.4545, lat: 39.9348, labelDir: 'tr',
      summary: '国际顶奢独栋旗舰、先锋潮流买手与各国使馆晚宴交汇，京城夜晚最具国际社交活力的区块。',
      market: [{ k: '潮流旗舰私场', v: '邀约制', badge: '活跃', tone: 'up' }],
      opportunities: ['欧洲驻华官邸晚宴后有青年藏家私密沙龙'],
      actions: [{ label: '夜访三里屯高奢独栋与私人酒吧', text: '夜色降临后我缓步走过三里屯北区，受邀进入顶层威士忌藏酒室赴约。' }]
    },
    {
      id: 'bj_fbo', country: 'CN', cityId: 'beijing', name: '首都机场 FBO 私人航站楼', zone: '北京 · 公务机通道',
      lon: 116.5880, lat: 40.0680, labelDir: 'right',
      summary: '专属海关边检与独立机库通道，下车 8 分钟即可登乘湾流 G650ER 直飞欧亚美各大都市。',
      market: [{ k: '公务机跨洲包机', v: '约 80~140 万/趟', badge: '随时起飞', tone: 'flat' }],
      opportunities: ['已核准直飞东京羽田与伦敦范堡罗航路时刻'],
      actions: [{ label: '调机首都 FBO 直飞海外都市', text: '我让机组向首都机场 FBO 递交航路计划，车队直接驶入停机坪登机起飞。' }]
    },

    // ==================== 中国 · 香港（5 实坐标地标） ====================
    {
      id: 'hk_ifc', country: 'CN', cityId: 'hongkong', name: '中环 IFC · 离岸私行核', zone: '香港 · 中环海滨',
      lon: 114.1585, lat: 22.2855, isHub: true, labelDir: 'left',
      summary: '维港南岸金融心脏，瑞银/摩根等私人银行亚洲总舵与家族信托律所高度集中。',
      market: [{ k: '离岸家族信托设立', v: '3000 万港币起', badge: '高效', tone: 'down' }],
      opportunities: ['中环国际拍卖行本周举行稀世粉钻与百达翡丽复杂功能专场'],
      actions: [{ label: '赴中环私行配置离岸资产', text: '我走进中环国际金融中心高区会议室，与梁嘉雯敲定新一笔美元与港币债券组合。' }]
    },
    {
      id: 'hk_peak', country: 'CN', cityId: 'hongkong', name: '太平山顶 · 白加道独立屋', zone: '香港 · 太平山半山',
      lon: 114.1542, lat: 22.2712, labelDir: 'bl',
      summary: '全球单价最昂贵的顶豪山径之一，云雾缭绕间俯瞰整片维多利亚港璀璨灯海。',
      market: [{ k: '白加道独立洋房', v: '5~15 亿港币', badge: '传世级', tone: 'up' }],
      opportunities: ['一栋带无边泳池的老牌洋房放盘私密接洽'],
      actions: [{ label: '上山顶考察白加道海景独立屋', text: '我乘专车盘上白加道，推开铁艺大门站上观景露台，俯瞰脚下灯火辉煌的维多利亚港。' }]
    },
    {
      id: 'hk_jockey', country: 'CN', cityId: 'hongkong', name: '跑马地 · 香港赛马会', zone: '香港 · 湾仔跑马地',
      lon: 114.1835, lat: 22.2725, labelDir: 'right',
      summary: '港岛传统名流圈最具含金量的社交名片，周三夜赛会员厢是跨界结交实业与金融巨擘的绝佳场合。',
      market: [{ k: '赛马会全费会籍', v: '推荐+排期制', badge: '极难得', tone: 'warn' }],
      opportunities: ['本周三跑马地夜赛设有慈善杯马主私宴'],
      actions: [{ label: '入座跑马地马会会员厢观赛', text: '我凭特邀嘉宾席踏入跑马地赛马会厢房，举杯欣赏草地夜赛并结识几位资深马主。' }]
    },
    {
      id: 'hk_peninsula', country: 'CN', cityId: 'hongkong', name: '尖沙咀半岛酒店与海港城', zone: '香港 · 九龙维港北岸',
      lon: 114.1719, lat: 22.2951, labelDir: 'tr',
      summary: '标志性绿漆劳斯莱斯车队与天台直升机坪加持，维港北岸百年奢华地标。',
      market: [{ k: '半岛劳斯莱斯接机', v: '套房礼遇', badge: '经典', tone: 'flat' }],
      opportunities: ['顶层停机坪可直飞澳门或大湾区私人游艇港'],
      actions: [{ label: '入住半岛酒店顶层套房饮下午茶', text: '我坐进半岛定制绿色劳斯莱斯驶入大堂，回套房换装后准备傍晚搭船游维港。' }]
    },
    {
      id: 'hk_marina', country: 'CN', cityId: 'hongkong', name: '深湾游艇会私家泊位', zone: '香港 · 南区深湾',
      lon: 114.1636, lat: 22.2442, labelDir: 'br',
      summary: '避风深水港湾与游艇俱乐部会所，适合乘游艇出海前往西贡海湾或浅水湾办海上派对。',
      market: [{ k: '超级游艇会籍债券', v: '约 600 万港币', badge: '紧俏', tone: 'up' }],
      opportunities: ['意大利游艇品牌正在码头举办 95 尺新艇私密品鉴'],
      actions: [{ label: '从深湾游艇会出海浅水湾', text: '午后阳光正好，我抵达深湾游艇会登上 90 尺游艇，驶出避风港前往浅水湾海面抛锚。' }]
    },

    // ==================== 中国 · 深圳（4 实坐标地标 + 2.5D 实景） ====================
    {
      id: 'cn_shenzhen', country: 'CN', cityId: 'shenzhen', name: '深圳湾一号 · 春笋顶豪核', zone: '深圳 · 南山后海',
      lon: 113.9456, lat: 22.5152, isHub: true, uiCat: 'landmark',
      summary: '南山硬科技供应链、深圳湾一号停机坪顶豪与华润春笋总部云集，崇尚效率与硬核产业变现。',
      market: [{ k: '深圳湾顶豪', v: '18~32 万/㎡', badge: '紧俏', tone: 'up' }],
      opportunities: ['深圳湾一号顶复私人停机坪与硬科技产业基金闭门路演本周开放'],
      actions: [{ label: '登深圳湾一号顶层会所会客', text: '我乘专车抵达深圳湾一号云端会所，隔海远眺春笋大厦与香港元朗海岸线。' }]
    },
    {
      id: 'cn_sz_pingan', country: 'CN', cityId: 'shenzhen', name: '平安金融中心 · 福田 CBD 云端', zone: '深圳 · 福田中心区',
      lon: 114.0558, lat: 22.5333, uiCat: 'business',
      summary: '599 米华南第一高楼，聚集头部创投、量化私募与跨国金融总部，高区云端停机坪直连港澳直升机航线。',
      market: [{ k: '福田超甲级总部层', v: '高区稀缺整层', badge: '资本核', tone: 'up' }],
      opportunities: ['平安金融中心百层闭门硬科技并购峰会正在举行'],
      actions: [{ label: '赴平安金融中心参加资本峰会', text: '我刷贵宾卡直抵平安金融中心高区会议厅，与华南顶级创投合伙人闭门深谈。' }]
    },
    {
      id: 'cn_sz_qianhai', country: 'CN', cityId: 'shenzhen', name: '前海深港基金小镇 · 跨境私募港', zone: '深圳 · 前海桂湾',
      lon: 113.8968, lat: 22.5236, uiCat: 'business',
      summary: '深港现代服务业合作核心与 QFLP 跨境资本通道，低密度园林独栋写字楼密布顶级私募与家族办公室。',
      market: [{ k: '跨境 QFLP 额度', v: '深港双币通道', badge: '高效', tone: 'flat' }],
      opportunities: ['前海一家具身智能机器人独角兽开放 Pre-IPO 战略领投额度'],
      actions: [{ label: '前往前海基金小镇考察机器人独角兽', text: '我驱车驶入前海深港基金小镇低密独栋，现场审阅机器人独角兽的最新量产财务报告。' }]
    },
    {
      id: 'cn_sz_shekou', country: 'CN', cityId: 'shenzhen', name: '蛇口太子湾 · 深圳湾国际游艇会', zone: '深圳 · 南山蛇口',
      lon: 113.9145, lat: 22.4785, uiCat: 'leisure',
      summary: '大湾区最早成型的高端私人游艇母港，由此登艇半小时直抵香港维港与澳门路氹，海景艺术馆 K11 ECOAST 毗邻。',
      market: [{ k: '百尺游艇年泊位', v: '稀缺会员席', badge: '热门', tone: 'up' }],
      opportunities: ['蛇口游艇会周末举办大湾区企业家海上帆船私享赛'],
      actions: [{ label: '从蛇口太子湾登游艇巡航大湾区', text: '午后海风清朗，我抵达蛇口游艇会登上私人游艇，沿深圳湾驶向伶仃洋海域。' }]
    },

    // ==================== 中国 · 广州（4 实坐标地标 + 2.5D 实景） ====================
    {
      id: 'cn_gz_tower', country: 'CN', cityId: 'guangzhou', name: '广州塔「小蛮腰」· 珠江天际核', zone: '广州 · 海珠珠江岸',
      lon: 113.3245, lat: 23.1064, isHub: true, uiCat: 'landmark',
      summary: '600 米纤细扭转钢构地标俯瞰珠江黄金水道，云端旋转餐厅与珠江夜游私艇在此交汇。',
      market: [{ k: '珠江定制游艇包船', v: '私密主厨晚宴', badge: '夜游首选', tone: 'flat' }],
      opportunities: ['广州塔云端观景层今晚开放顶级珠宝品牌闭门鉴赏酒会'],
      actions: [{ label: '登广州塔云端餐厅赏珠江夜景', text: '华灯初上时我乘高速电梯直抵广州塔百层云端包厢，窗外整片珠江新城霓虹灿若星河。' }]
    },
    {
      id: 'cn_gz_zhujiang', country: 'CN', cityId: 'guangzhou', name: '珠江新城 · 东塔瑰丽与太古汇', zone: '广州 · 天河珠江新城',
      lon: 113.3278, lat: 23.1194, uiCat: 'shopping',
      summary: '530 米周大福东塔顶层坐拥全球最高瑰丽酒店，花城广场绿轴串联 K11 艺术购物中心与华南顶奢总店。',
      market: [{ k: '瑰丽云端套房', v: '1.8 万~6 万/晚', badge: '华南顶配', tone: 'up' }],
      opportunities: ['广交会闭门采购商之夜在东塔 107 层云端酒吧举行'],
      actions: [{ label: '下榻东塔瑰丽云端套房赴顶奢晚宴', text: '我入住广州东塔高层瑰丽套房，约好几位岭南实业世家掌门人在 107 层酒吧小酌。' }]
    },
    {
      id: 'cn_gz_ersha', country: 'CN', cityId: 'guangzhou', name: '二沙岛 · 珠江江心老钱独栋带', zone: '广州 · 越秀二沙岛',
      lon: 113.3065, lat: 23.1112, uiCat: 'leisure',
      summary: '四面环水的珠江江心翡翠绿岛，星海音乐厅、广东美术馆与传世低密独栋别墅隐于高大榕荫之中，极度低调奢华。',
      market: [{ k: '二沙岛绝版独栋', v: '1.5 亿~4 亿+', badge: '有价无市', tone: 'up' }],
      opportunities: ['二沙岛临江独栋私宅主人正在物色低调的粤商俱乐部接盘买家'],
      actions: [{ label: '驱车赴二沙岛临江老钱私邸品茶', text: '车驶过绿荫蔽日的二沙岛林荫道，我受邀步入一栋直面广州塔江景的传世独栋品尝老班章。' }]
    },
    {
      id: 'cn_gz_shamian', country: 'CN', cityId: 'guangzhou', name: '沙面岛与白鹅潭 · 百年洋房私宴', zone: '广州 · 荔湾老西关',
      lon: 113.2412, lat: 23.1088, uiCat: 'culture',
      summary: '百年古榕与欧陆新古典洋房静立江畔，紧邻岭南传奇白天鹅宾馆，一盏早茶与地道粤式官府菜最见老广底蕴。',
      market: [{ k: '私房顶级粤菜包厢', v: '需提前两周预约', badge: '老广至味', tone: 'flat' }],
      opportunities: ['沙面百年洋房私房菜主厨今晚准备了罕见的野生黄花鱼与陈年花雕'],
      actions: [{ label: '赴沙面百年洋房品私房顶级粤宴', text: '我沿沙面百年古榕石阶缓步而行，走进江畔历史洋房品尝一席讲究火候的顶级私房粤菜。' }]
    },

    // ==================== 中国 · 杭州（4 实坐标地标 + 2.5D 实景） ====================
    {
      id: 'cn_hz_westlake', country: 'CN', cityId: 'hangzhou', name: '西湖苏堤与断桥 · 私家手划画舫', zone: '杭州 · 西湖核心',
      lon: 120.1408, lat: 30.2478, isHub: true, uiCat: 'landmark',
      summary: '碧波翠柳与六桥烟雨相映，清晨乘私人摇橹船泛舟里西湖、在北山街百年民国别墅品明前龙井是江南顶配雅趣。',
      market: [{ k: '北山街历史洋房', v: '绝版文保产权', badge: '稀世孤品', tone: 'up' }],
      opportunities: ['狮峰山核心产区头采明前龙井今晚在湖畔私茶室举行品鉴封坛'],
      actions: [{ label: '包一叶画舫泛舟西湖品头采龙井', text: '烟雨微蒙时我从湖滨私家码头登上摇橹画舫，在丝竹茶香里穿行苏堤六桥之间。' }]
    },
    {
      id: 'cn_hz_leifeng', country: 'CN', cityId: 'hangzhou', name: '雷峰塔与法云安缦 · 禅隐山居', zone: '杭州 · 西湖南线',
      lon: 120.1488, lat: 30.2314, uiCat: 'culture',
      summary: '夕阳金光洒满夕照山雷峰古塔，不远处灵隐山谷深处藏着青瓦泥墙的法云安缦，深受互联网大佬与艺术藏家偏爱。',
      market: [{ k: '法云安缦古村别墅', v: '1.2 万~3.5 万/晚', badge: '避世顶奢', tone: 'up' }],
      opportunities: ['西湖艺术基金闭门古琴雅集正在法云山谷百年禅院举办'],
      actions: [{ label: '下榻法云安缦赴山谷古琴雅集', text: '我避开城市喧嚣住进灵隐山谷的法云安缦独院，在翠竹古刹钟声中参加一场闭门宋韵雅集。' }]
    },
    {
      id: 'cn_hz_qianjiang', country: 'CN', cityId: 'hangzhou', name: '钱江新城 · 日月同辉与新经济核', zone: '杭州 · 钱塘江北岸',
      lon: 120.2128, lat: 30.2465, uiCat: 'business',
      summary: '金色球体国际会议中心与银白月牙大剧院矗立钱塘江畔，江两岸汇聚浙江民营财团、顶级直播电商与 AI 独角兽总部。',
      market: [{ k: '钱塘江一线顶复', v: '15~26 万/㎡', badge: '浙商聚集', tone: 'up' }],
      opportunities: ['钱江新城多家浙商产投基金今晚联合举办 AI 消费科技闭门晚宴'],
      actions: [{ label: '赴钱江新城江景会所会见浙商盟友', text: '夜幕下钱塘江两岸灯光秀璀璨点亮，我走进钱江新城高层会所与浙商创投领袖共进晚宴。' }]
    },
    {
      id: 'cn_hz_xixi', country: 'CN', cityId: 'hangzhou', name: '西溪湿地 · 隐奢江南水乡庄园', zone: '杭州 · 城西西溪',
      lon: 120.0625, lat: 30.2718, uiCat: 'leisure',
      summary: '芦苇水道纵横交错的城市秘境，隐蔽私密的独栋临水合院与私船接驳会所是江浙富豪密谈项目的绝佳所在。',
      market: [{ k: '西溪低密临水合院', v: '6000 万~1.8 亿', badge: '隐奢私密', tone: 'flat' }],
      opportunities: ['西溪深处一家仅限受邀会员的水上私房宴今晚空出一席'],
      actions: [{ label: '乘小船入西溪湿地水乡私房宴', text: '我乘静谧电动木船穿过芦苇荡，驶入西溪湿地深处的江南白墙庭院赴一场私密晚宴。' }]
    },

    // ==================== 中国 · 成都（4 实坐标地标 + 2.5D 实景） ====================
    {
      id: 'cn_cd_taikooli', country: 'CN', cityId: 'chengdu', name: '远洋太古里与 IFS · 顶奢商业核', zone: '成都 · 锦江春熙路',
      lon: 104.0818, lat: 30.6538, isHub: true, uiCat: 'shopping',
      summary: '千年古刹大慈寺被青瓦川西街巷高奢独栋环抱，博舍隐奢酒店与全国单店业绩名列前茅的顶级奢牌旗舰尽在此处。',
      market: [{ k: '西南顶奢配货中心', v: '全国前三大销区', badge: '热力爆棚', tone: 'up' }],
      opportunities: ['太古里博舍百年中式庭院今晚举行高奢限量腕表西南首发晚宴'],
      actions: [{ label: '漫步成都太古里并下榻博舍套房', text: '我走过青砖黛瓦的太古里街巷，先在千年大慈寺旁喝盏盖碗茶，再步入博舍私密庭院套房。' }]
    },
    {
      id: 'cn_cd_kuanzhai', country: 'CN', cityId: 'chengdu', name: '宽窄巷子 · 百年川西公馆私宴', zone: '成都 · 青羊老城',
      lon: 104.0532, lat: 30.6638, uiCat: 'culture',
      summary: '青砖门头深院掩映着清末民国官宦公馆，藏有不对散客开放的米其林星级川菜私房宴与绝版书画茶会。',
      market: [{ k: '私房高端川菜宴', v: '二十四味一席难求', badge: '非遗雅宴', tone: 'flat' }],
      opportunities: ['青羊百年四合公馆主厨今晚推出失传已久的清代官府开水白菜宴'],
      actions: [{ label: '赴宽窄百年公馆品官府川菜私宴', text: '我轻叩青砖乌木门走进宽窄深院，在竹影摇曳的包厢里品尝一席极尽考究的官府川菜。' }]
    },
    {
      id: 'cn_cd_twintower', country: 'CN', cityId: 'chengdu', name: '金融城交子双子塔 · 西南资本核', zone: '成都 · 高新交子公园',
      lon: 104.0698, lat: 30.5802, uiCat: 'business',
      summary: '218 米巨幕光电双子塔耸立交子大道，聚集西南地区顶级私募、文旅集团与独角兽游戏科技公司总部。',
      market: [{ k: '交子云端顶豪', v: '西南标杆资产', badge: '增长强', tone: 'up' }],
      opportunities: ['交子公园一家二次元头部游戏工作室正在寻求千万美元级战略融资'],
      actions: [{ label: '赴金融城双子塔考察游戏科技标的', text: '夜幕下交子双子塔流光溢彩，我走进金融城高层会议室听取西南游戏黑马团队的项目路演。' }]
    },
    {
      id: 'cn_cd_luxelakes', country: 'CN', cityId: 'chengdu', name: '麓湖生态城 · 临湖游艇独栋庄园', zone: '成都 · 天府新区麓湖',
      lon: 104.0685, lat: 30.4615, uiCat: 'leisure',
      summary: '蜿蜒碧湖环绕着极具未来建筑美学的白鲸艺展中心与临水独栋岛宅，出门即可乘私家快艇巡游湖岛。',
      market: [{ k: '麓湖独立湖岛别墅', v: '4000 万~1.5 亿', badge: '西南顶豪', tone: 'up' }],
      opportunities: ['麓湖艺展中心本周末举办当代建筑雕塑双年展私人预览'],
      actions: [{ label: '乘快艇游麓湖并考察湖岛独栋庄园', text: '我坐进码头停泊的私人快艇劈开麓湖碧波，登上一座带私家栈桥的先锋建筑独栋参观。' }]
    },

    // ==================== 中国 · 重庆（4 实坐标地标 + 2.5D 实景） ====================
    {
      id: 'cn_cq_raffles', country: 'CN', cityId: 'chongqing', name: '朝天门来福士 · 空中水晶连廊', zone: '重庆 · 渝中两江交汇',
      lon: 106.5872, lat: 29.5656, isHub: true, uiCat: 'landmark',
      summary: '250 米高空横跨四座帆船摩天塔的水晶连廊凌驾于长江与嘉陵江交汇处，洲际云端泳池俯瞰 8D 魔幻山城全景。',
      market: [{ k: '两江交汇云端大平层', v: '重庆天际孤品', badge: '地标顶配', tone: 'up' }],
      opportunities: ['朝天门 250 米空中水晶连廊今晚举办西部私行VIP之夜'],
      actions: [{ label: '登来福士 250 米空中水晶连廊俯瞰两江', text: '我直上朝天门来福士空中水晶连廊，脚下长江与嘉陵江泾渭分明汇流奔涌，山城夜景壮丽无双。' }]
    },
    {
      id: 'cn_cq_hongyadong', country: 'CN', cityId: 'chongqing', name: '洪崖洞 · 嘉陵江悬崖吊脚楼夜色', zone: '重庆 · 渝中沧白路',
      lon: 106.5778, lat: 29.5632, uiCat: 'culture',
      summary: '依悬崖峭壁叠起十一层的巴渝木构吊脚楼群，入夜万盏金灯亮起倒映嘉陵江面，宛如千与千寻现实奇境。',
      market: [{ k: '嘉陵江包船观灯', v: '独享金色江面视角', badge: '绝美夜色', tone: 'flat' }],
      opportunities: ['千厮门大桥下私人观景游船可避开人潮独享洪崖洞全景视角'],
      actions: [{ label: '乘私艇夜游嘉陵江赏洪崖洞灯火', text: '夜幕降临我登上两江私人观景游艇，在微凉江风中静赏悬崖峭壁上金碧辉煌的洪崖洞。' }]
    },
    {
      id: 'cn_cq_jfb', country: 'CN', cityId: 'chongqing', name: '解放碑 · WFC 云端顶奢商圈', zone: '重庆 · 渝中解放碑',
      lon: 106.5750, lat: 29.5558, uiCat: 'shopping',
      summary: '重庆母城商业心脏，时代广场与 WFC 环球金融中心汇集一线顶奢旗舰与巴渝商界老牌资本家族总部。',
      market: [{ k: '西部高奢核心店', v: 'VIP 专属私密厅', badge: '繁华母城', tone: 'flat' }],
      opportunities: ['解放碑 WFC 顶层停机坪正接待跨国新能源车企考察团'],
      actions: [{ label: '前往解放碑 WFC 高层会见西部资本圈', text: '我步入解放碑核心商圈的高层云端厅，与几家西南龙头智能汽车供应链董事长闭门交流。' }]
    },
    {
      id: 'cn_cq_nanbin', country: 'CN', cityId: 'chongqing', name: '南滨路 · 长嘉汇观江私宴带', zone: '重庆 · 南岸南滨路',
      lon: 106.5968, lat: 29.5605, uiCat: 'leisure',
      summary: '隔江正对渝中半岛整片赛博摩天群与两江大桥，百年法式水师兵营旧址与顶级私房江景餐厅绵延江岸。',
      market: [{ k: '南滨一线观江私房菜', v: '270° 渝中全景窗', badge: '必打卡', tone: 'up' }],
      opportunities: ['南滨路百年江畔公馆私宴今晚可包场观看两江无人机光影大秀'],
      actions: [{ label: '在南滨路临江公馆设私宴赏渝中天际', text: '我驱车跨过东水门大桥来到南滨路临江露台，举杯正对灯火如瀑的渝中半岛天际线。' }]
    },

    // ==================== 中国 · 澳门（3 实坐标地标 + 2.5D 实景） ====================
    {
      id: 'cn_mo_cotai', country: 'CN', cityId: 'macau', name: '路氹金光大道 · 永利皇宫与顶奢城', zone: '澳门 · 路氹城',
      lon: 113.5688, lat: 22.1476, isHub: true, uiCat: 'shopping',
      summary: '亚洲纸醉金迷的终极度假殿堂，永利皇宫音乐喷泉湖、摩珀斯扎哈超未来别墅套房与全球顶奢限量旗舰一应俱全。',
      market: [{ k: '摩珀斯复式云端别墅', v: 'VIP 邀请制专享', badge: '极奢殿堂', tone: 'up' }],
      opportunities: ['路氹城顶级艺术珍藏馆本周展出清代宫廷珐琅与现当代大师真迹'],
      actions: [{ label: '乘观光缆车入永利皇宫下榻顶奢套房', text: '我乘专属礼宾劳斯莱斯抵达路氹金光大道，在音乐喷泉湖光中步入摩珀斯顶层私密套房。' }]
    },
    {
      id: 'cn_mo_lisboa', country: 'CN', cityId: 'macau', name: '新葡京与南湾湖 · 米其林三星殿堂', zone: '澳门 · 半岛中区',
      lon: 113.5432, lat: 22.1904, uiCat: 'landmark',
      summary: '璀璨金莲地标矗立南湾湖畔，楼内藏有亚洲传奇米其林三星法餐天巢与中餐 8 餐厅，万瓶名庄酒窖冠绝港澳。',
      market: [{ k: '天巢法国餐厅酒单', v: '1.7 万款顶级名庄', badge: '亚洲酒窖王', tone: 'up' }],
      opportunities: ['南湾湖畔酒窖首席侍酒师刚开启一瓶珍稀勃艮第康帝老年份配餐'],
      actions: [{ label: '赴新葡京顶层天巢享米其林三星晚宴', text: '我登上新葡京金色穹顶下的天巢餐厅，俯瞰南湾湖与跨海大桥霓虹，开启顶级法餐配酒之夜。' }]
    },
    {
      id: 'cn_mo_penha', country: 'CN', cityId: 'macau', name: '主教山半山与西湾湖 · 百年私邸带', zone: '澳门 · 西望洋山',
      lon: 113.5345, lat: 22.1825, uiCat: 'leisure',
      summary: '南欧粉黄石阶与百年浓荫掩映着澳门最尊贵低调的半山独栋豪宅，静谧俯瞰西湾湖、澳门塔与珠海横琴灯火。',
      market: [{ k: '西望洋山绝版独栋', v: '2 亿~6 亿 MOP', badge: '老钱山巅', tone: 'up' }],
      opportunities: ['主教山半山一栋带葡式花园与海景露台的传世洋房正在私密洽售'],
      actions: [{ label: '漫步主教山半山考察绝版海景洋房', text: '避开路氹城的霓虹喧嚣，我乘车盘旋上西望洋山，在海风蝉鸣里私密考察一栋百年葡式洋房。' }]
    },

    // ==================== 中国 · 三亚（4 实坐标地标 + 2.5D 实景） ====================
    {
      id: 'cn_sanya', country: 'CN', cityId: 'sanya', name: '三亚 · 半山半岛超级游艇港', zone: '海南 · 三亚鹿回头',
      lon: 109.4968, lat: 18.2215, isHub: true, uiCat: 'leisure',
      summary: '国内冬季度假与百尺超艇泊位核心母港，椰林山海间停满来自全国富豪的私人游艇，出海海钓浮潜触手可及。',
      market: [{ k: '百尺超级游艇年费', v: '国内避寒首选港', badge: '旺季紧俏', tone: 'up' }],
      opportunities: ['冬季游艇帆船赛期间多位商界大佬齐聚半山半岛码头'],
      actions: [{ label: '从半山半岛登游艇出海深海海钓', text: '阳光正好海面蔚蓝，我抵达半山半岛游艇港登上私人游艇，鸣笛驶向深海体验海钓放松。' }]
    },
    {
      id: 'cn_sy_phoenix', country: 'CN', cityId: 'sanya', name: '凤凰岛 · 海上地标与椰梦长廊', zone: '海南 · 三亚湾海上',
      lon: 109.4882, lat: 18.2435, uiCat: 'landmark',
      summary: '矗立在碧蓝三亚湾海心的帆船雕塑人工岛，一条跨海大桥相连陆地，360° 环海全玻璃视野与私密停机坪独树一帜。',
      market: [{ k: '360° 环海空中宅', v: '三亚湾地标名片', badge: '海上奇观', tone: 'flat' }],
      opportunities: ['凤凰岛国际邮轮与私人游艇海上派对今晚在落日时分启幕'],
      actions: [{ label: '跨桥登凤凰岛露台看三亚湾绝美日落', text: '黄昏时分我乘专车驶过跨海大桥登上凤凰岛，在无边海景露台静看橘红晚霞染遍整片海面。' }]
    },
    {
      id: 'cn_sy_yalong', country: 'CN', cityId: 'sanya', name: '亚龙湾与太阳湾 · 柏悦悬崖庄园', zone: '海南 · 三亚亚龙湾',
      lon: 109.6395, lat: 18.2022, uiCat: 'leisure',
      summary: '私密盘山海景公路尽头的绝美私人海湾，白沙如雪海水澄澈，太阳湾柏悦与亚龙湾一线独栋庄园尽享热带静谧。',
      market: [{ k: '亚龙湾一线海景墅', v: '8000 万~2.5 亿', badge: '私密海湾', tone: 'up' }],
      opportunities: ['太阳湾私密沙滩今晚可包场举办星空海鲜烧烤私人音乐会'],
      actions: [{ label: '下榻太阳湾悬崖海景别墅避寒度假', text: '我沿着壮美的海崖盘山公路驶入太阳湾，住进三面环海的独栋无边泳池别墅彻底放松两天。' }]
    },
    {
      id: 'cn_sy_haitang', country: 'CN', cityId: 'sanya', name: '海棠湾 · 免税顶奢与亚特兰蒂斯', zone: '海南 · 三亚海棠湾',
      lon: 109.7445, lat: 18.3520, uiCat: 'shopping',
      summary: '亚洲规模最大的离岛免税高奢城与海棠湾顶奢酒店群一线排开，云集海底套房、顶级腕表免税精品与海南自贸港前沿机遇。',
      market: [{ k: '海南自贸港免税奢品', v: '高额免税价差', badge: '购物天堂', tone: 'up' }],
      opportunities: ['海棠湾全球免税 VIP 室刚到货多款限量珠宝与稀缺单一麦芽威士忌'],
      actions: [{ label: '逛海棠湾免税城 VIP 室并入住海底套房', text: '我走进海棠湾免税顶奢 VIP 贵宾沙龙挑选限量腕表，傍晚入住亚特兰蒂斯海底全景套房。' }]
    },

    // ==================== 日本 · 东京（6 实坐标地标，与上海同等规格） ====================
    {
      id: 'jp_tyo_ginza', country: 'JP', cityId: 'tokyo', name: '银座中央通 · 顶奢与名表暗拍', zone: '东京 · 中央区银座',
      lon: 139.7649, lat: 35.6717, isHub: true, labelDir: 'right',
      summary: '亚洲历史最悠久的顶奢十字街区，汇集百达翡丽独立沙龙、百年银座和光与藏于大厦高层的中古复杂腕表私拍场。',
      market: [{ k: '银座核心地价', v: '约 250 万 RMB/㎡', badge: '全日本第一', tone: 'up' }, { k: '中古复杂腕表', v: '4000 万 JPY↑（≈187 万 RMB）', badge: '稀缺', tone: 'up' }],
      opportunities: ['银座四丁目隐秘沙龙今晚举办限量珐琅陀飞轮私人鉴赏会'],
      actions: [{ label: '探访银座四丁目名表暗拍沙龙', text: '我沿着灯火璀璨的银座中央通步入私密电梯，凭藤原纱织的引荐函进入名表鉴赏沙龙。' }]
    },
    {
      id: 'jp_tyo_aman', country: 'JP', cityId: 'tokyo', name: '安缦东京 · 丸之内财阀核', zone: '东京 · 千代田区大手町',
      lon: 139.7642, lat: 35.6857, labelDir: 'top',
      summary: '紧邻皇居护城河绿海与三菱/三井等百年综合商社总部，安缦东京 33 层和纸挑高大堂是俯瞰富士山的绝佳云端行宫。',
      market: [{ k: '安缦天际套房', v: '95 万 JPY/晚（≈4.4 万 RMB）', badge: '满房常驻', tone: 'up' }],
      opportunities: ['丸之内综合商社高层正寻求中国新能源电池产业链联合出海伙伴'],
      actions: [{ label: '下榻安缦东京会见商社高层', text: '我入住安缦东京顶层套房，远眺皇居林海与晴空下的富士山轮廓，傍晚在酒廊会见日方商社董事。' }]
    },
    {
      id: 'jp_tyo_azabu', country: 'JP', cityId: 'tokyo', name: '麻布台之丘 · 港区顶豪塔楼', zone: '东京 · 港区麻布台',
      lon: 139.7405, lat: 35.6606, labelDir: 'left',
      summary: '东京新晋第一高楼与安缦公馆所在地，落地窗直面东京塔灯火，是日本新贵、名媛与跨国创始人云集的“港区圈”中心。',
      market: [{ k: '安缦公馆顶复', v: '约 10 亿 RMB 级', badge: '亚洲顶格', tone: 'up' }],
      opportunities: ['港区顶层会员制俱乐部今晚举行科技新贵与演艺名流私人晚宴'],
      actions: [{ label: '赴麻布台之丘顶层港区私宴', text: '我刷私人门禁直上麻布台之丘顶层会所，端起香槟望向窗外亮起暖橙灯光的东京塔。' }]
    },
    {
      id: 'jp_tyo_omote', country: 'JP', cityId: 'tokyo', name: '表参道 · 南青山高定买手街', zone: '东京 · 涩谷与港区交界',
      lon: 139.7124, lat: 35.6652, labelDir: 'tl',
      summary: '安藤忠雄、隈研吾等建筑大师操刀的独栋旗舰林立，南青山深巷里隐藏着亚洲水准最高的独立设计师买手店与古董画廊。',
      market: [{ k: '南青山独立高定', v: '预约闭店包场', badge: '品味标签', tone: 'flat' }],
      opportunities: ['日本国宝级设计师工作室开放限量定制大衣量体名额'],
      actions: [{ label: '漫步表参道与南青山私人买手店', text: '午后阳光穿过榉树叶隙，我沿表参道步入南青山的建筑师旗舰店，包场挑选当季独版高定。' }]
    },
    {
      id: 'jp_tyo_kaiseki', country: 'JP', cityId: 'tokyo', name: '银座隐世料亭（介绍制三星）', zone: '东京 · 银座八丁目深巷',
      lon: 139.7602, lat: 35.6672, labelDir: 'br',
      summary: '仅有 8 席桧木板前的百年米其林三星怀石料理，严守「一见さんお断り（不接生客）」，须经资深老客或顶奢礼宾担保方可落座。',
      market: [{ k: '主厨当季怀石', v: '12 万 JPY/位（≈5600 RMB）', badge: '仅限介绍', tone: 'warn' }],
      opportunities: ['藤原纱织刚为我留出今晚 19:30 的两席板前黄金位'],
      actions: [{ label: '赴银座「介绍制」米其林板前晚宴', text: '我轻推木格拉门步入静谧的桧木板前，伴着清酒十四代品尝主厨现场料理的北海道蓝鳍大腹。' }]
    },
    {
      id: 'jp_tyo_bay', country: 'JP', cityId: 'tokyo', name: '东京湾 · 私人游艇与羽田通道', zone: '东京 · 台场湾岸',
      lon: 139.7798, lat: 35.6302, labelDir: 'br',
      summary: '面向彩虹大桥的东京湾私人游艇码头，15 分钟车程直连羽田机场公务机 VIP 停机坪。',
      market: [{ k: '东京湾包艇夜巡', v: '80 万 JPY/晚（≈3.7 万 RMB）', badge: '浪漫夜色', tone: 'flat' }],
      opportunities: ['周末东京湾将举行限定海上烟火，私人游艇观赏位一席难求'],
      actions: [{ label: '包艇夜巡东京湾看彩虹大桥烟火', text: '夜幕降临，我登上东京湾游艇甲板，在海风中穿过彩虹大桥驶向绝佳海上烟火观赏海域。' }]
    },
    // 日本 · 京都 / 大阪
    {
      id: 'jp_kyoto', country: 'JP', cityId: 'kyoto', name: '京都 · 祇园花见小路与岚山私邸', zone: '日本 · 京都府',
      lon: 135.7751, lat: 35.0037, isHub: true, labelDir: 'top',
      summary: '千年古都的茶屋文化与隐世私汤庄园，安缦京都隐于鹰峰林海，祇园百年茶屋讲究极高圈层信用。',
      market: [{ k: '安缦京都私汤套', v: '110 万 JPY/晚（≈5.1 万 RMB）', badge: '静谧绝美', tone: 'up' }],
      opportunities: ['祇园老铺茶屋可安排非公开艺伎私宴与百年禅院夜间包场赏枫'],
      actions: [{ label: '乘新干线/专车赴京都祇园私宴', text: '我乘车离开东京喧嚣，下榻京都林间私汤别墅，傍晚步入祇园百年老铺茶屋品茗赴宴。' }]
    },
    {
      id: 'jp_osaka', country: 'JP', cityId: 'osaka', name: '大阪 · 御堂筋与关西商帮核', zone: '日本 · 大阪府',
      lon: 135.5011, lat: 34.6723, isHub: true, labelDir: 'bl',
      summary: '关西制造业财阀与精密供应链根据地，御堂筋林荫大道云集全球旗舰店与高性价比关西美食。',
      market: [{ k: '关西精密制造标的', v: '稳健现金流', badge: '实业向', tone: 'down' }],
      opportunities: ['大阪老牌半导体耗材家族企业二代寻求外部资本接手扩张'],
      actions: [{ label: '前往大阪御堂筋考察关西供应链', text: '我抵达大阪御堂筋下榻丽思卡尔顿，准备约见一家精密光学器件家族企业的掌门人。' }]
    },

    // ==================== 美国 · 纽约（6 实坐标地标，与上海同等规格） ====================
    {
      id: 'us_nyc_b57', country: 'US', cityId: 'newyork', name: '中央公园南 220 号 · 亿万富翁大道', zone: '纽约 · 曼哈顿 57 街',
      lon: -73.9798, lat: 40.7673, isHub: true, labelDir: 'tl',
      summary: '曼哈顿南望帝国大厦、北揽整座中央公园绿肺的超级摩天顶豪带，汇集全球单价天花板的云端复式公寓。',
      market: [{ k: '整层云端顶复', v: '5500 万~1.5 亿 USD（≈4~11 亿 RMB）', badge: '全球顶格', tone: 'up' }],
      opportunities: ['艾琳手里握有一套 72 层全景观暗盘顶复，仅接受验资 1 亿美元以上买家看房'],
      actions: [{ label: '验资私看中央公园南云端顶复', text: '我穿过安保严密的石灰岩大堂，随艾琳登顶 72 层整层云端复式，鸟瞰阳光下的整片中央公园。' }]
    },
    {
      id: 'us_nyc_wall', country: 'US', cityId: 'newyork', name: '华尔街 · 纽交所与投行总部', zone: '纽约 · 曼哈顿下城',
      lon: -74.0113, lat: 40.7069, labelDir: 'left',
      summary: '全球美元资本与一级市场定价心脏，高盛、摩根大通与顶级对冲基金掌舵全球资本脉搏。',
      market: [{ k: '二级对冲基金份额', v: '1000 万 USD 起（≈7240 万 RMB）', badge: '封闭募资', tone: 'warn' }],
      opportunities: ['一只顶尖量化多策略基金意外放出 2000 万美元珍稀额度'],
      actions: [{ label: '赴华尔街投行总部谈并购与募资', text: '我乘凯迪拉克凯雷德穿过华尔街警备区，受邀走进纽交所对面投行高层的闭门早餐会。' }]
    },
    {
      id: 'us_nyc_5th', country: 'US', cityId: 'newyork', name: '第五大道 · 顶奢旗舰与私享沙龙', zone: '纽约 · 曼哈顿中城',
      lon: -73.9742, lat: 40.7624, labelDir: 'right',
      summary: '蒂芙尼蓝盒地标大楼、伯格多夫古德曼百货与各大高奢北美旗舰总店云集，支持闭店一对一私人导购。',
      market: [{ k: '顶级百货私享导购', v: '独立顶层客厅', badge: 'VIP礼遇', tone: 'up' }],
      opportunities: ['第五大道旗舰店刚陈列出一枚博物馆级 30 克拉黄钻'],
      actions: [{ label: '包场第五大道私享沙龙选珠宝', text: '我步入第五大道旗舰店高层私密客厅，端着香槟审阅总监亲手呈上的稀有彩钻与定制腕表。' }]
    },
    {
      id: 'us_nyc_sotheby', country: 'US', cityId: 'newyork', name: '苏富比上东区 · 当代艺术夜拍', zone: '纽约 · 曼哈顿上东区',
      lon: -73.9537, lat: 40.7664, labelDir: 'tr',
      summary: '约克大道 1334 号全球艺术品最高成交额诞生地，每逢五月与十一月纽约夜拍，全球超级藏家齐聚举牌。',
      market: [{ k: '当代大师蓝筹画作', v: '800 万~4000 万 USD', badge: '夜拍焦点', tone: 'up' }],
      opportunities: ['大都会艺术博物馆慈善晚宴前夕，苏富比开放闭门私人预展'],
      actions: [{ label: '出席苏富比上东区晚拍举牌', text: '我走进苏富比上东区主拍场 VIP 席位，从容举牌竞逐压轴登场的现代派大师真迹。' }]
    },
    {
      id: 'us_nyc_soho', country: 'US', cityId: 'newyork', name: 'SoHo · 铸铁楼私人画廊与先锋时尚', zone: '纽约 · 下城苏豪区',
      lon: -74.0005, lat: 40.7233, labelDir: 'bl',
      summary: '19 世纪铸铁立面建筑与鹅卵石街道交错，聚集了全球最具话语权的先锋当代画廊与独立设计师工作室。',
      market: [{ k: 'SoHo 整层 Loft 公寓', v: '1500 万 USD 级（≈1.1 亿 RMB）', badge: '潮流资产', tone: 'flat' }],
      opportunities: ['一位备受追捧的新锐装置艺术家在 SoHo 举办仅限受邀者的私人开幕酒会'],
      actions: [{ label: '漫步 SoHo 画廊结识先锋藏家', text: '下午我漫步在 SoHo 铸铁建筑街区，踏入一家挑高六米的私人画廊参加闭门预展酒会。' }]
    },
    {
      id: 'us_nyc_heli', country: 'US', cityId: 'newyork', name: '曼哈顿下城直升机坪（直飞汉普顿）', zone: '纽约 · 东河 6 号码头',
      lon: -74.0089, lat: 40.7012, labelDir: 'br',
      summary: '彻底绕开长岛高速拥堵，35 分钟低空飞越东河与大西洋海岸线直抵汉普顿顶级海滨豪宅区。',
      market: [{ k: '双发直升机包机', v: '4500 USD/航段（≈3.2 万 RMB）', badge: '35分钟直达', tone: 'down' }],
      opportunities: ['本周末汉普顿海滨庄园有多场对冲基金创始人私人花园派对'],
      actions: [{ label: '从 6 号码头乘直升机直飞汉普顿', text: '我戴上降噪耳机登上东河 6 号码头的西科斯基双发直升机，起飞掠过自由女神像直飞汉普顿。' }]
    },
    // 美国 · 洛杉矶 / 旧金山硅谷
    {
      id: 'us_la', country: 'US', cityId: 'losangeles', name: '洛杉矶 · 比弗利山庄与马里布', zone: '美国 · 加利福尼亚',
      lon: -118.4004, lat: 34.0736, isHub: true,
      summary: '罗迪欧大道棕榈林立、比弗利山顶全景豪宅与好莱坞制片巨头、国际超模云集的阳光名利场。',
      market: [{ k: '比弗利山顶全景宅', v: '3500 万~9000 万 USD', badge: '好莱坞圈', tone: 'up' }],
      opportunities: ['好莱坞一线制片厂寻求联合出品方并邀约出席私人影院首映派对'],
      actions: [{ label: '驾敞篷超跑驰骋比弗利与马里布', text: '加州阳光炽烈，我驾驶敞篷超跑沿着日落大道驶向比弗利山顶的私人玻璃泳池派对。' }]
    },
    {
      id: 'us_sf', country: 'US', cityId: 'sanfrancisco', name: '硅谷 · 沙丘路风投走廊', zone: '美国 · 帕洛阿尔托',
      lon: -122.1817, lat: 37.4192, isHub: true,
      summary: '红杉、a16z 等全球顶级科技风投扎堆的林荫大道，决定着下一代 AI 与航天独角兽的早期股权归属。',
      market: [{ k: '顶级 AI 独角兽份额', v: 'SPV 门槛 500 万 USD', badge: '炙手可热', tone: 'up' }],
      opportunities: ['一家前沿大模型与机器人初创公司正在门洛帕克举行闭门 Demo Day'],
      actions: [{ label: '赴硅谷沙丘路看 AI 独角兽项目', text: '我穿着休闲针织衫走进沙丘路风投园区的木质会议室，听取前沿 AI 创始团队的闭门演示。' }]
    },

    // ==================== 法国 · 巴黎（6 实坐标地标，与上海同等规格） ====================
    {
      id: 'fr_par_vendome', country: 'FR', cityId: 'paris', name: '旺多姆广场 · 丽兹与高珠工坊', zone: '巴黎 · 第一区核心',
      lon: 2.3294, lat: 48.8675, isHub: true, labelDir: 'top',
      summary: '世界高级珠宝的绝对圣殿：卡地亚、梵克雅宝、宝诗龙、尚美巴黎总店环列八角广场，丽兹酒店海明威酒吧与皇室套房近在咫尺。',
      market: [{ k: '丽兹皇室套房', v: '3.2 万 EUR/晚（≈25 万 RMB）', badge: '老钱传奇', tone: 'up' }, { k: '高珠孤品定制', v: '120 万 EUR↑（≈940 万 RMB）', badge: '传世孤品', tone: 'up' }],
      opportunities: ['旺多姆广场百年珠宝世家二楼工坊开放年度私密品鉴'],
      actions: [{ label: '下榻丽兹并私鉴旺多姆高珠孤品', text: '我步出巴黎丽兹酒店穿过旺多姆广场，在总监引领下登上高珠世家二楼工坊鉴赏未公开孤品。' }]
    },
    {
      id: 'fr_par_montaigne', country: 'FR', cityId: 'paris', name: '蒙田大道 · 高定时装金三角', zone: '巴黎 · 第八区金三角',
      lon: 2.3055, lat: 48.8664, labelDir: 'left',
      summary: '迪奥蒙田 30 号传奇总店、香奈儿与雅典娜广场酒店所在的高级定制心脏，巴黎时装周头排的绝对舞台。',
      market: [{ k: 'Haute Couture 高定', v: '15~45 万 EUR/套', badge: '手工千小时', tone: 'up' }],
      opportunities: ['巴黎高定时装周头排看秀席位与秀后设计师闭门晚宴正在确认嘉宾名单'],
      actions: [{ label: '赴蒙田大道总店看高定私秀', text: '我坐进雅典娜广场酒店对面的蒙田大道高定总店，受邀落座头排近距离欣赏手工刺绣高定系列。' }]
    },
    {
      id: 'fr_par_louvre', country: 'FR', cityId: 'paris', name: '卢浮宫 · 闭馆夜场私人导览', zone: '巴黎 · 塞纳河右岸',
      lon: 2.3376, lat: 48.8606, labelDir: 'right',
      summary: '世界艺术桂冠。普通游客摩肩接踵，而通过赞助人通道可在闭馆后由馆长级专家一对一陪同独享整座宫殿。',
      market: [{ k: '艺术赞助闭馆专场', v: '4.5 万 EUR/场（≈35 万 RMB）', badge: '至高礼遇', tone: 'warn' }],
      opportunities: ['克莱尔可安排周二闭馆夜的德农馆私人双人导览'],
      actions: [{ label: '预约卢浮宫闭馆夜私人专场', text: '夜幕降临玻璃金字塔亮起柔光，我在馆方专家陪同下穿过空无一人的长廊，独享蒙娜丽莎与胜利女神。' }]
    },
    {
      id: 'fr_par_left', country: 'FR', cityId: 'paris', name: '左岸圣日耳曼 · 古董与艺术画廊', zone: '巴黎 · 第六区左岸',
      lon: 2.3332, lat: 48.8542, labelDir: 'br',
      summary: '花神咖啡馆旁绵延数街的百年古董行、珍本藏书阁与印象派私洽画廊，弥漫着纯正的左岸知识贵族气息。',
      market: [{ k: '博物馆级古董家具', v: '30~150 万 EUR', badge: '传承藏品', tone: 'flat' }],
      opportunities: ['左岸一家三代传承的古董画廊私下释出一幅莫奈早期海景小品'],
      actions: [{ label: '探访左岸圣日耳曼百年私洽画廊', text: '我沿着塞纳河左岸步入伏尔泰河岸的百年古董画廊，在柔和台灯下审阅一幅未入公拍的印象派真迹。' }]
    },
    {
      id: 'fr_par_seine', country: 'FR', cityId: 'paris', name: '亚历山大三世桥 · 塞纳河游艇码头', zone: '巴黎 · 塞纳河心段',
      lon: 2.3135, lat: 48.8639, labelDir: 'bl',
      summary: '巴黎最华丽的鎏金雕塑大桥下，停泊着全手工桃花心木打造的私人巡游游艇，可将埃菲尔铁塔与奥赛博物馆尽收视野。',
      market: [{ k: '私人游艇米其林宴', v: '1.8 万 EUR/晚（≈14 万 RMB）', badge: '浪漫巅峰', tone: 'up' }],
      opportunities: ['今晚 22:00 埃菲尔铁塔整点闪烁，私艇甲板香槟位已就绪'],
      actions: [{ label: '登塞纳河私人游艇赏铁塔闪灯', text: '我从亚历山大三世桥阶梯走上私人木质游艇，在米其林主厨烹制的法餐与香槟中缓缓驶过铁塔脚下。' }]
    },
    {
      id: 'fr_par_michelin', country: 'FR', cityId: 'paris', name: '香榭丽舍 · 米其林三星主厨桌', zone: '巴黎 · 第八区林荫带',
      lon: 2.3118, lat: 48.8698, labelDir: 'tl',
      summary: '藏于香街林荫花园里的传奇三星法餐厅，酒窖珍藏着 1985 年罗曼尼·康帝等绝版勃艮第名庄。',
      market: [{ k: '三星主厨桌配名庄', v: '6000 EUR/双人（≈4.7 万 RMB）', badge: '味觉殿堂', tone: 'up' }],
      opportunities: ['勃艮第特级园庄主本周亲临巴黎举办垂直年份品鉴晚宴'],
      actions: [{ label: '赴香榭丽舍三星主厨桌品康帝', text: '我坐进花园玻璃厅的主厨专属餐桌，侍酒师正小心唤醒一瓶珍藏数十年的勃艮第特级园红酒。' }]
    },
    // 法国 · 摩纳哥蔚蓝海岸
    {
      id: 'fr_monaco', country: 'FR', cityId: 'monaco', name: '摩纳哥 · 蒙特卡洛游艇港', zone: '欧洲 · 蔚蓝海岸公国',
      lon: 7.4272, lat: 43.7396, isHub: true,
      summary: '地中海悬崖上的免税袖珍富豪国度，赫库勒港常年停满百米级超级游艇，F1 街道赛与巴黎大酒店举世闻名。',
      market: [{ k: 'F1 赛道全景游艇位', v: '25 万 EUR/周末', badge: '一票难求', tone: 'up' }],
      opportunities: ['摩纳哥游艇展与蒙特卡洛红十字慈善晚宴同期开启'],
      actions: [{ label: '飞赴尼斯转直升机降落摩纳哥', text: '我从尼斯机场乘 7 分钟直升机掠过蔚蓝海岸降落摩纳哥，下榻巴黎大酒店俯瞰赫库勒港游艇群。' }]
    },

    // ==================== 英国 · 伦敦（6 实坐标地标，与上海同等规格） ====================
    {
      id: 'gb_lon_mayfair', country: 'GB', cityId: 'london', name: '梅菲尔 · 克拉里奇与百年俱乐部', zone: '伦敦 · 梅菲尔核心',
      lon: -0.1481, lat: 51.5126, isHub: true, labelDir: 'tl',
      summary: '伦敦西区最负盛名的老钱核心，克拉里奇酒店、安娜贝尔私人俱乐部与百年绅士会所静静维系着英伦上流社会的隐形阶梯。',
      market: [{ k: '梅菲尔联排宅邸', v: '2500 万~6000 万 GBP（≈2.3~5.5 亿 RMB）', badge: '老钱象征', tone: 'up' }],
      opportunities: ['梅菲尔百年私人俱乐部经亚瑟引荐可获客座晚宴准入'],
      actions: [{ label: '入住克拉里奇并赴梅菲尔俱乐部', text: '我推开克拉里奇酒店装饰艺术风格的大门，傍晚换上晚礼服随亚瑟步入梅菲尔私人俱乐部。' }]
    },
    {
      id: 'gb_lon_savile', country: 'GB', cityId: 'london', name: '萨维尔街 · 手工定制西装圣地', zone: '伦敦 · 梅菲尔东侧',
      lon: -0.1407, lat: 51.5112, labelDir: 'tr',
      summary: '亨利普尔、亨茨曼等两百年皇家御用定制老店所在，每一套 Bespoke 全定制西装皆须三次量体与近百小时纯手工缝制。',
      market: [{ k: '皇家御用全定制', v: '7500~1.5 万 GBP/套（≈7~14 万 RMB）', badge: '百年工艺', tone: 'flat' }],
      opportunities: ['首席裁缝大师新进一批稀缺秘鲁骆马毛（Vicuña）顶级面料'],
      actions: [{ label: '在萨维尔街老店量体定制骆马毛正装', text: '我推开挂着皇家认证徽章的木门，在老裁缝铺挑选秘鲁骆马毛面料，开始专属纸版量体。' }]
    },
    {
      id: 'gb_lon_hyde', country: 'GB', cityId: 'london', name: '海德公园一号 · 骑士桥哈罗德', zone: '伦敦 · 骑士桥',
      lon: -0.1605, lat: 51.5021, labelDir: 'bl',
      summary: '特种部队背景安保与文华东方直通地下隧道护航的传奇顶豪，百米之外便是哈罗德百货私人购物套房。',
      market: [{ k: '海德公园一号套房', v: '4000 万 GBP↑（≈3.7 亿 RMB）', badge: '传奇顶豪', tone: 'up' }],
      opportunities: ['哈罗德地下私人金库可预约观赏稀有苏格兰单桶高年份威士忌'],
      actions: [{ label: '探访海德公园一号与哈罗德私享室', text: '我穿过骑士桥步入哈罗德 VIP 私人礼宾套房，品鉴刚装瓶的 60 年份珍稀苏格兰威士忌。' }]
    },
    {
      id: 'gb_lon_christie', country: 'GB', cityId: 'london', name: '佳士得国王街 · 古典大师晚拍', zone: '伦敦 · 圣詹姆斯区',
      lon: -0.1372, lat: 51.5058, labelDir: 'br',
      summary: '自 1766 年延续至今的国际拍卖圣殿，古典大师油画、古董银器与皇室传承珠宝的全球价格风向标。',
      market: [{ k: '古典大师真迹', v: '300 万~2500 万 GBP', badge: '传承拍品', tone: 'up' }],
      opportunities: ['国王街主拍场明晚举行欧洲贵族家族释放的古典大师油画晚拍'],
      actions: [{ label: '坐镇佳士得国王街晚拍前排', text: '我接过佳士得国王街拍场的贵宾号牌，安静翻看厚重图录，等待当晚压轴古画上拍。' }]
    },
    {
      id: 'gb_lon_city', country: 'GB', cityId: 'london', name: '伦敦金融城 · 百年私人银行核', zone: '伦敦 · 平方英里',
      lon: -0.0886, lat: 51.5134, labelDir: 'right',
      summary: '英格兰银行、劳合社与三百年历史家族私行聚集的「平方英里」，掌握着全球黄金定价与海运保险命脉。',
      market: [{ k: '百年私行账户门槛', v: '1000 万 GBP（≈9200 万 RMB）', badge: '传统私密', tone: 'warn' }],
      opportunities: ['一家服务皇室三百年的伦敦私人银行邀请参观其历史银库'],
      actions: [{ label: '拜访伦敦金融城百年家族私行', text: '我走进金融城庄严的石砌银行大厦，在合伙人陪同下参观百年手写账簿室并商谈跨境托管。' }]
    },
    {
      id: 'gb_lon_heli', country: 'GB', cityId: 'london', name: '巴特西私人直升机坪（直飞温莎）', zone: '伦敦 · 泰晤士南岸',
      lon: -0.1795, lat: 51.4701, labelDir: 'left',
      summary: '伦敦市中心唯一合法民用直升机起降港，15 分钟即可飞抵温莎皇家马球场或范堡罗公务机机场。',
      market: [{ k: '温莎马球直升机接驳', v: '3200 GBP/趟（≈2.9 万 RMB）', badge: '社交季标配', tone: 'flat' }],
      opportunities: ['温莎大公园本周末举行皇家马球杯邀请赛'],
      actions: [{ label: '从巴特西乘直升机赴温莎马球赛', text: '我从泰晤士河畔的巴特西机坪登上直升机，俯瞰大本钟与泰晤士河湾直飞温莎马球草场。' }]
    },
    // 英国 · 爱丁堡
    {
      id: 'gb_edinburgh', country: 'GB', cityId: 'edinburgh', name: '爱丁堡 · 苏格兰庄园与私藏桶', zone: '英国 · 苏格兰',
      lon: -3.1883, lat: 55.9533, isHub: true,
      summary: '中世纪古堡天际线与苏格兰高地庄园门户，适合买下整桶雪莉单桶威士忌原酒或包场高地狩猎庄园。',
      market: [{ k: '高地整桶老酒认购', v: '35~120 万 GBP/桶', badge: '藏家独享', tone: 'up' }],
      opportunities: ['斯佩塞一家百年酒厂私下开放三只 1978 年雪莉单桶品鉴认购'],
      actions: [{ label: '北上爱丁堡私鉴高地雪莉单桶', text: '我乘机北上爱丁堡并驱车深入苏格兰高地酒厂，由首席调酒师直接从橡木桶抽取原酒品鉴。' }]
    },

    // ==================== 阿联酋 · 迪拜（6 实坐标地标，与上海同等规格） ====================
    {
      id: 'ae_dxb_burj', country: 'AE', cityId: 'dubai', name: '哈利法塔 · 云端包场与迪拜商城', zone: '迪拜 · 市中心核',
      lon: 55.2744, lat: 25.1972, isHub: true, labelDir: 'right',
      summary: '828 米世界第一高楼与阿玛尼酒店所在，云端私人会所俯瞰整座沙漠奇迹之城与音乐喷泉。',
      market: [{ k: '哈利法塔顶层酒廊', v: '15 万 AED 包场（≈30 万 RMB）', badge: '世界之巅', tone: 'up' }],
      opportunities: ['哈利法塔 154 层云端露台可安排定制灯光秀与私人晚宴'],
      actions: [{ label: '登顶哈利法塔云端露台俯瞰沙漠夜色', text: '高速电梯直冲 154 层，我在云端露台迎着沙漠微风俯瞰脚下如星河般展开的迪拜城。' }]
    },
    {
      id: 'ae_dxb_palm', country: 'AE', cityId: 'dubai', name: '朱美拉棕榈岛 · 私人海滩庄园', zone: '迪拜 · 棕榈岛叶尖',
      lon: 55.1345, lat: 25.1195, labelDir: 'tl',
      summary: '伸入波斯湾的人工奇迹棕榈枝干，每座叶尖庄园均独享百米私家白沙滩与无遮挡帆船酒店海景。',
      market: [{ k: '叶尖独栋海滨庄园', v: '1.2~3.5 亿 AED（≈2.4~6.9 亿 RMB）', badge: '全球抢手', tone: 'up' }],
      opportunities: ['棕榈岛北翼叶尖刚落成一座自带私人影院与游艇泊位的全新样板庄园'],
      actions: [{ label: '考察棕榈岛叶尖私人海滩庄园', text: '我驾车穿过棕榈岛林荫大道驶入安保岗哨，漫步在这座独享私人白沙滩的临海庄园。' }]
    },
    {
      id: 'ae_dxb_marina', country: 'AE', cityId: 'dubai', name: '迪拜港 · 120 尺超级游艇码头', zone: '迪拜 · 滨海超艇港',
      lon: 55.1408, lat: 25.0912, labelDir: 'bl',
      summary: '中东规模最大的超级游艇深水港，700 余个泊位常年云集欧洲顶级船厂的定制巨艇。',
      market: [{ k: '120 尺超艇私定', v: '6500 万 AED 级（≈1.3 亿 RMB）', badge: '限量船台', tone: 'up' }],
      opportunities: ['迪拜国际游艇展开放非公开 VIP 登艇试航配额'],
      actions: [{ label: '登艇试航 120 尺波斯湾超级游艇', text: '我沿着洁白的浮桥步上 120 尺超级游艇三层甲板，在船长鸣笛声中缓缓驶出迪拜港。' }]
    },
    {
      id: 'ae_dxb_difc', country: 'AE', cityId: 'dubai', name: 'DIFC · 中东主权基金与家办核', zone: '迪拜 · 国际金融中心',
      lon: 55.2804, lat: 25.2116, labelDir: 'tr',
      summary: '实行独立普通法体系的零税金融特区，中东主权投资基金、全球对冲基金与超高净值家族办公室密集落地。',
      market: [{ k: 'DIFC 家族基金会', v: '零资本利得税', badge: '税务优势', tone: 'down' }],
      opportunities: ['海湾家族圆桌会正寻找亚洲顶尖新能源与算力基建直投伙伴'],
      actions: [{ label: '在 DIFC 与海湾资本代表闭门会谈', text: '我走进 DIFC 凯旋门般的建筑群，在塔里克引荐下与海湾投资代表共进商务午宴。' }]
    },
    {
      id: 'ae_dxb_burjalarab', country: 'AE', cityId: 'dubai', name: '帆船酒店 · 空中停机坪与海上私宴', zone: '迪拜 · 朱美拉海滩',
      lon: 55.1852, lat: 25.1412, labelDir: 'left',
      summary: '矗立于人工岛上的七星传奇地标，乘劳斯莱斯或直升机抵达，于海底水族馆餐厅品鉴鱼子酱晚宴。',
      market: [{ k: '皇家复式套房', v: '9.5 万 AED/晚（≈19 万 RMB）', badge: '地标奢华', tone: 'up' }],
      opportunities: ['帆船酒店天台停机坪可定制专属高空落日酒会'],
      actions: [{ label: '下榻帆船酒店赴海底鱼子酱晚宴', text: '我乘酒店专属劳斯莱斯跨过跨海长桥，今晚在帆船酒店海底餐厅预订了私密鱼子酱席位。' }]
    },
    {
      id: 'ae_dxb_vault', country: 'AE', cityId: 'dubai', name: '迪拜零税保税艺术品与超跑金库', zone: '迪拜 · 商业湾保税库',
      lon: 55.2625, lat: 25.1885, labelDir: 'br',
      summary: '恒温恒湿军工级保税库，全球超级藏家在此零关税交割限量版布加迪、法拉利与博物馆级珍品。',
      market: [{ k: '限量超跑私下交割', v: '零进口关税', badge: '藏家特权', tone: 'down' }],
      opportunities: ['一辆全球限量 10 台的定制碳纤维超跑刚运抵保税库等待首位买家验车'],
      actions: [{ label: '前往迪拜保税库验看限量超跑', text: '我刷虹膜门禁步入恒温保税展库，幕布揭开瞬间一辆全新碳纤维定制超跑映入眼帘。' }]
    },
    // 阿联酋 · 阿布扎比
    {
      id: 'ae_abudhabi', country: 'AE', cityId: 'abudhabi', name: '阿布扎比 · 萨迪亚特岛与主权局', zone: '阿联酋 · 首都',
      lon: 54.3982, lat: 24.5337, isHub: true,
      summary: '真正坐拥万亿美元级石油主权基金的首都，海上卢浮宫光影穹顶与高尔夫海滨别墅区静谧而磅礴。',
      market: [{ k: '主权联合直投', v: '长周期战略', badge: '万亿级', tone: 'flat' }],
      opportunities: ['海上卢浮宫举行中东皇室艺术基金会年度慈善晚宴'],
      actions: [{ label: '乘车赴阿布扎比海上卢浮宫晚宴', text: '我沿海岸高速驱车一小时抵达阿布扎比萨迪亚特岛，在海上卢浮宫光雨穹顶下出席艺术晚宴。' }]
    },

    // ==================== 新加坡（5 实坐标地标，与上海同等规格） ====================
    {
      id: 'sg_mbs', country: 'SG', cityId: 'singapore', name: '滨海湾金沙 · 天际套房与无边泳池', zone: '新加坡 · 滨海湾',
      lon: 103.8607, lat: 1.2834, isHub: true, labelDir: 'right',
      summary: '三座摩天塔托起空中花园与全球最具辨识度的 57 层无边泳池，俯瞰滨海湾超级树与海峡百船点点。',
      market: [{ k: '金沙主席套房', v: '2.2 万 SGD/晚（≈12 万 RMB）', badge: 'VIP专属', tone: 'up' }],
      opportunities: ['滨海湾今晚举行亚太私人银行与家族财富闭门晚宴'],
      actions: [{ label: '入住金沙主席套房赴滨海湾酒会', text: '我刷专属电梯卡进入滨海湾金沙顶层主席套房，俯瞰马六甲海峡落日余晖。' }]
    },
    {
      id: 'sg_raffles', country: 'SG', cityId: 'singapore', name: '莱佛士坊 · 13U 单一家族办公室核', zone: '新加坡 · 金融中心',
      lon: 103.8515, lat: 1.2842, labelDir: 'left',
      summary: '新加坡河口摩天金融核，亚洲超高净值家族设立 13O/13U 免税单一家族办公室与全球配置中心的首选地。',
      market: [{ k: '13U 家办资产门槛', v: '5000 万 SGD（≈2.7 亿 RMB）', badge: '免税优待', tone: 'down' }],
      opportunities: ['陈明轩已备好新加坡 13U 家族办公室设立与跨国信托对比方案'],
      actions: [{ label: '赴莱佛士坊商定单一家族办公室方案', text: '我步入莱佛士坊顶层玻璃会议室，听陈明轩逐项解析新加坡 13U 家办税务豁免细则。' }]
    },
    {
      id: 'sg_sentosa', country: 'SG', cityId: 'singapore', name: '圣淘沙升涛湾 · 私人码头海景别墅', zone: '新加坡 · 圣淘沙岛',
      lon: 103.8412, lat: 1.2476, labelDir: 'br',
      summary: '新加坡唯一允许外籍富豪购买有地海滨洋房的绝版湾区，后院直接连着私家游艇深水泊位。',
      market: [{ k: '升涛湾带泊位洋房', v: '3200~6500 万 SGD（≈1.7~3.5 亿 RMB）', badge: '外籍可购', tone: 'up' }],
      opportunities: ['升涛湾珍珠岛临海一栋带双游艇泊位的现代洋房正低调放盘'],
      actions: [{ label: '考察圣淘沙升涛湾私家码头洋房', text: '我驱车跨海驶入圣淘沙升涛湾，推开临海别墅落地玻璃门，径直走向后院的私人游艇泊位。' }]
    },
    {
      id: 'sg_orchard', country: 'SG', cityId: 'singapore', name: '乌节路 ION · 珍稀烈酒私藏室', zone: '新加坡 · 乌节路',
      lon: 103.8318, lat: 1.3040, labelDir: 'tl',
      summary: '热带浓荫掩映的顶奢旗舰长廊，高区私密会所珍藏着全球罕见年份的麦卡伦与轻井泽单一麦芽威士忌。',
      market: [{ k: '会员私藏威士忌柜', v: '高净值邀请制', badge: '私密社交', tone: 'flat' }],
      opportunities: ['乌节路高奢表展正在举办东南亚唯一一枚陀飞轮孤品私鉴'],
      actions: [{ label: '前往乌节路高奢表展与威士忌私藏室', text: '我避开午后热带骤雨步入乌节路 VIP 沙龙，在私人酒廊小酌并鉴赏限量复杂腕表。' }]
    },
    {
      id: 'sg_seletar', country: 'SG', cityId: 'singapore', name: '实里达公务机专属航站楼', zone: '新加坡 · 实里达',
      lon: 103.8679, lat: 1.4169, labelDir: 'top',
      summary: '东南亚顶级私人公务机枢纽，3 小时覆盖巴厘岛、曼谷、香港，6 小时直达东京与上海。',
      market: [{ k: '东南亚跳岛包机', v: '4.5 万 SGD 起', badge: '极速通关', tone: 'flat' }],
      opportunities: ['停机坪随时可起飞前往巴厘岛乌鲁瓦图悬崖别墅度假'],
      actions: [{ label: '从实里达 FBO 乘公务机跳岛度假', text: '车队直抵实里达公务机航站楼停机坪，我 5 分钟办妥离境手续登机飞向热带群岛。' }]
    },

    // ==================== 韩国 · 首尔（5 实坐标地标，与上海同等规格） ====================
    {
      id: 'kr_sel_cheongdam', country: 'KR', cityId: 'seoul', name: '江南清潭洞 · 名品街与顶奢医美会所', zone: '首尔 · 江南区清潭洞',
      lon: 127.0432, lat: 37.5256, isHub: true, labelDir: 'right',
      summary: '韩国一线顶奢独栋旗舰、顶级娱乐经纪公司与仅接预约的私密美学抗衰会所齐聚于此，处处可见明星保姆车穿梭。',
      market: [{ k: '清潭洞独栋名品楼', v: '450 亿 KRW 级（≈2.3 亿 RMB）', badge: '黄金门面', tone: 'up' }],
      opportunities: ['尹智妍牵头安排了清潭洞头部文娱经纪公司的新女团厂牌股权沟通会'],
      actions: [{ label: '赴清潭洞私密会所洽谈文娱投资', text: '我走过清潭洞名品街拐进低调石材小楼，在顶级私人包厢与尹智妍商谈文娱厂牌入股。' }]
    },
    {
      id: 'kr_sel_hannam', country: 'KR', cityId: 'seoul', name: '汉南洞 UN Village · 财阀官邸山', zone: '首尔 · 龙山区汉南洞',
      lon: 127.0112, lat: 37.5348, labelDir: 'tl',
      summary: '背靠南山、南向俯瞰整片汉江的封闭式山腰顶豪区，韩国财阀家族与顶流巨星的绝对隐居圣地。',
      market: [{ k: '汉南山顶独栋豪宅', v: '220~450 亿 KRW（≈1.1~2.3 亿 RMB）', badge: '财阀圈层', tone: 'up' }],
      opportunities: ['汉南洞山腰一座私密艺术别墅今晚举办跨国年轻藏家黑领结酒会'],
      actions: [{ label: '赴汉南洞山腰官邸汉江夜宴', text: '专车驶过汉南洞山腰门禁，我步入整面玻璃直面汉江灯海的官邸客厅出席私密晚宴。' }]
    },
    {
      id: 'kr_sel_seongsu', country: 'KR', cityId: 'seoul', name: '圣水洞 · 先锋潮牌与联名艺术区', zone: '首尔 · 城东区圣水洞',
      lon: 127.0558, lat: 37.5445, labelDir: 'tr',
      summary: '红砖工业旧厂房蜕变而成的亚洲潮流风向标，国际顶奢快闪店与爆款新消费品牌发源地。',
      market: [{ k: '潮流消费天使投资', v: '50 亿 KRW 起（≈2500 万 RMB）', badge: '高成长', tone: 'up' }],
      opportunities: ['一家在东亚爆火的设计师墨镜与香氛品牌正在圣水洞开放战略融资'],
      actions: [{ label: '漫步圣水洞考察亚洲先锋潮牌', text: '午后我在圣水洞红砖街区逐一探访最火的联名快闪馆，与品牌主理人聊聊全球化布局。' }]
    },
    {
      id: 'kr_sel_lotte', country: 'KR', cityId: 'seoul', name: '乐天世界塔 · Signiel 云端套房', zone: '首尔 · 松坡区蚕室',
      lon: 127.1025, lat: 37.5125, labelDir: 'br',
      summary: '555 米韩国第一高楼内的云端奢华酒店与私人公馆，整座首尔盆地与汉江曲流尽在脚下。',
      market: [{ k: 'Signiel 皇家套房', v: '2800 万 KRW/晚（≈14 万 RMB）', badge: '首尔之巅', tone: 'up' }],
      opportunities: ['塔楼 100 层云端套房正适合举办跨国合作伙伴俯瞰汉江私宴'],
      actions: [{ label: '入住乐天塔 Signiel 俯瞰汉江夜色', text: '我乘高速电梯直上 99 层 Signiel 套房，夜色中整条汉江如银带横贯繁华首尔。' }]
    },
    {
      id: 'kr_sel_yeouido', country: 'KR', cityId: 'seoul', name: '汝矣岛 · 汉江资本金融岛', zone: '首尔 · 永登浦汝矣岛',
      lon: 126.9258, lat: 37.5252, labelDir: 'left',
      summary: '韩国证券交易所、头部私募与跨国投行汇聚的江心金融岛，春季汉江樱花大道闻名遐迩。',
      market: [{ k: '韩国半导体基金', v: '机构通道', badge: '核心赛道', tone: 'flat' }],
      opportunities: ['首尔私募联盟正探讨存储芯片产业链跨国并购基金'],
      actions: [{ label: '前往汝矣岛金融岛会见基金合伙人', text: '我穿过麻浦大桥来到汝矣岛金融大厦高区，与韩国产业私募合伙人探讨芯片与文娱双线合作。' }]
    },
    // 韩国 · 济州岛
    {
      id: 'kr_jeju', country: 'KR', cityId: 'jeju', name: '济州岛 · 私人海景高尔夫庄园', zone: '韩国 · 济州特别自治道',
      lon: 126.5312, lat: 33.4996, isHub: true,
      summary: '上海直飞 1 小时即可落地的海岛度假花园，安藤忠雄建筑美学馆与火山崖顶私人高尔夫球场静谧宜人。',
      market: [{ k: '济州海景高尔夫别墅', v: '80 亿 KRW 级（≈4000 万 RMB）', badge: '一小时度假圈', tone: 'down' }],
      opportunities: ['私人俱乐部周末举办东亚企业家海崖高尔夫邀请赛'],
      actions: [{ label: '周末直飞济州岛挥杆看海', text: '从上海起飞不到一小时便降落济州，我换上球装步入面向大海的私人火山崖高尔夫球场。' }]
    },

    // ==================== 瑞士 / 意大利 / 澳大利亚（6 座欧洲与南半球明珠） ====================
    {
      id: 'ch_zurich', country: 'CH', cityId: 'zurich', name: '苏黎世 · 班霍夫大街私行金库', zone: '瑞士 · 苏黎世湖',
      lon: 8.5386, lat: 47.3717, isHub: true,
      summary: '全球最稳固的财富避风港，班霍夫大街地下藏着百年私人银行黄金与艺术品保管库，湖岸遍布低调奢华的现代庄园。',
      market: [{ k: '瑞士私行黄金保管库', v: '瑞郎瑞银级安全', badge: '百年中立', tone: 'down' }],
      opportunities: ['老牌瑞士家族银行提供极低利率的瑞郎跨境资产质押通道'],
      actions: [{ label: '赴苏黎世班霍夫大街私行办托管', text: '我沿着苏黎世湖畔步入班霍夫大街百年私人银行，在独立贵宾室办理黄金与跨境信托托管。' }]
    },
    {
      id: 'ch_geneva', country: 'CH', cityId: 'geneva', name: '日内瓦 · 独立制表工坊与湖畔', zone: '瑞士 · 日内瓦湖',
      lon: 6.1481, lat: 46.2044, isHub: true,
      summary: '百达翡丽、江诗丹顿等高级制表圣地，预约制表大师工坊可亲自定制独一无二的机芯刻字超级复杂腕表。',
      market: [{ k: '大师工坊孤品定制', v: '180 万 CHF↑（≈1480 万 RMB）', badge: '传世孤品', tone: 'up' }],
      opportunities: ['日内瓦独立制表大师开放一枚三问报时星空表排期'],
      actions: [{ label: '探访日内瓦高级制表大师工坊', text: '我面朝喷泉如柱的日内瓦湖，步入百年制表工坊与总制表师沟通专属星空三问腕表定制细节。' }]
    },
    {
      id: 'ch_stmoritz', country: 'CH', cityId: 'stmoritz', name: '圣莫里茨 · 阿尔卑斯雪山庄园', zone: '瑞士 · 恩加丁谷地',
      lon: 9.8355, lat: 46.4908, isHub: true,
      summary: '欧洲老牌皇室与全球富豪冬季最钟爱的阿尔卑斯雪山小镇，冰湖赛马、直升机粉雪滑雪与雪山私宴无与伦比。',
      market: [{ k: '雪山顶奢木屋包栋', v: '35 万 CHF/周（≈290 万 RMB）', badge: '冬季巅峰', tone: 'up' }],
      opportunities: ['圣莫里茨冰湖白色赛马会与卡地亚雪地马球赛本季盛大揭幕'],
      actions: [{ label: '乘直升机赴圣莫里茨雪山滑雪观赛', text: '阳光洒在阿尔卑斯洁白雪峰上，我降落圣莫里茨冰湖畔，裹着羊绒大衣欣赏雪地马球赛。' }]
    },
    {
      id: 'it_milan', country: 'IT', cityId: 'milan', name: '米兰 · 蒙特拿破仑黄金四角', zone: '意大利 · 伦巴第',
      lon: 9.1956, lat: 45.4685, isHub: true,
      summary: '意大利顶级工艺与男装女装高定之都，蒙特拿破仑大街汇集全球最具锋芒的奢品总店与意式手工家具展厅。',
      market: [{ k: '意式顶奢豪宅定制家具', v: '全球直运', badge: '匠心独运', tone: 'flat' }],
      opportunities: ['米兰设计周与顶级超跑工坊同步开放私人定制颜色与内饰选项'],
      actions: [{ label: '漫步米兰蒙特拿破仑大街定制行头', text: '我穿过米兰古老石拱廊走进蒙特拿破仑大街，在顶层露台边品浓缩咖啡边为湖畔庄园挑选意式家具。' }]
    },
    {
      id: 'it_como', country: 'IT', cityId: 'lakecomo', name: '科莫湖 · 百年贵族湖畔古堡', zone: '意大利 · 阿尔卑斯南麓',
      lon: 9.2572, lat: 45.9869, isHub: true,
      summary: '碧蓝湖水映衬雪山与文艺复兴花园别墅，驾驶全手工丽娃（Riva）桃花心木快艇巡湖是欧洲顶级度假标配。',
      market: [{ k: '科莫湖百年临水庄园', v: '2200 万~5000 万 EUR', badge: '绝版湖景', tone: 'up' }],
      opportunities: ['埃斯特庄园本周举办欧洲古典老爷车优雅竞赛（Concorso d’Eleganza）'],
      actions: [{ label: '驾丽娃木艇巡游科莫湖看古典车展', text: '我坐进船身闪亮如镜的丽娃手工木艇，劈开科莫湖碧蓝水面驶向埃斯特庄园的古典老爷车展。' }]
    },
    {
      id: 'au_sydney', country: 'AU', cityId: 'sydney', name: '悉尼 · 悉尼港歌剧院与派珀角', zone: '澳大利亚 · 新南威尔士',
      lon: 151.2153, lat: -33.8568, isHub: true,
      summary: '南半球最壮丽深水海港，派珀角（Point Piper）半岛遍布直通私家码头的临海玻璃顶豪，远眺悉尼歌剧院白帆与海港大桥。',
      market: [{ k: '派珀角临海私家码头宅', v: '4500 万~9000 万 AUD（≈2.1~4.2 亿 RMB）', badge: '南半球第一街', tone: 'up' }],
      opportunities: ['悉尼港跨年游艇烟火观赏位与澳洲顶级酒庄整园私售正在接洽'],
      actions: [{ label: '乘帆船游悉尼港并考察派珀角豪宅', text: '南半球碧海蓝天正盛，我扬帆掠过悉尼歌剧院白帆，驶向派珀角半岛考察临海庄园。' }]
    }
  ];

  window.__SHN_WORLD_ATLAS_DATA__ = {
    COUNTRIES: COUNTRIES,
    CITIES: CITIES,
    PLACES: PLACES
  };
})();
