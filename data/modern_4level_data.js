// 万界神豪 · 原版现实平行都市（modern · WB[1221]）四级渐进地图数据清单
// 层级架构：L1 全国商业版图 → L2 上海市域区划 → L3 行政区 2.5D（黄浦 / 浦东）→ L4 核心地标微距（外滩 / 陆家嘴）
// 所有 L2/L3/L4 坐标均逐点对照 Nano Banana 3 实图（2720x1530）精标，支持资产与人物自底向上自动聚合统计。
(function () {
  'use strict';

  // ==================== 统一仿真 MVU 资产与人物（带完整四级归属路径） ====================
  var SIM_PLAYER = {
    name: '主角（神豪档案）',
    rank: '名动一方',
    cash: '1.86 亿元',
    netWorth: '15.2 亿元',
    currency: '元（人民币）',
    loc: { cityId: 'shanghai', districtId: 'huangpu', blockId: 'bund', spotId: 'bund_rooftop_club' }
  };

  var SIM_ASSETS = [
    {
      id: 'ast_bund_club', name: '外滩云顶江景私人会所（控股席位）', value: '2.6 亿元',
      cityId: 'shanghai', districtId: 'huangpu', blockId: 'bund', spotId: 'bund_rooftop_club'
    },
    {
      id: 'ast_sinan_villa', name: '思南公馆 · 独栋花园老洋房（100%）', value: '2.9 亿元',
      cityId: 'shanghai', districtId: 'huangpu', blockId: null, spotId: 'hp_sinan'
    },
    {
      id: 'ast_sh_tower_hq', name: '星辰资本 · 上海中心高区整层总部', value: '5.4 亿元',
      cityId: 'shanghai', districtId: 'pudong', blockId: 'lujiazui', spotId: 'ljz_sh_tower'
    },
    {
      id: 'ast_century_villa', name: '世纪公园湖畔 · 一号独栋庄园', value: '3.8 亿元',
      cityId: 'shanghai', districtId: 'pudong', blockId: null, spotId: 'pd_villas'
    },
    {
      id: 'ast_yacht_berth', name: '黄浦滨江 · 3 号永久私人游艇泊位', value: '5,200 万元',
      cityId: 'shanghai', districtId: 'pudong', blockId: 'lujiazui', spotId: 'ljz_marina'
    }
  ];

  var SIM_NPCS = [
    {
      id: 'npc_lin', name: '林清漪', role: '外资投行副总裁', color: '#f59e0b',
      note: '正在外滩屋顶露台会所筹备今晚的并购闭门酒会',
      cityId: 'shanghai', districtId: 'huangpu', blockId: 'bund', spotId: 'bund_rooftop_club'
    },
    {
      id: 'npc_xu', name: '许曼宁', role: '高定珠宝买手与艺术顾问', color: '#ec4899',
      note: '在和平饭店九国套房茶廊与归国藏家小聚',
      cityId: 'shanghai', districtId: 'huangpu', blockId: 'bund', spotId: 'bund_peace_hotel'
    },
    {
      id: 'npc_shen', name: '沈书瑶', role: '独立策展人', color: '#a78bfa',
      note: '在新天地石库门展厅看下一季私人艺术展布光',
      cityId: 'shanghai', districtId: 'huangpu', blockId: null, spotId: 'hp_xintiandi'
    },
    {
      id: 'npc_gu', name: '顾知遥', role: '星辰私募首席风控官', color: '#38bdf8',
      note: '在上海中心总部层核对新能源并购尽调报告',
      cityId: 'shanghai', districtId: 'pudong', blockId: 'lujiazui', spotId: 'ljz_sh_tower'
    },
    {
      id: 'npc_su', name: '苏晚晴', role: '顶奢买手店联合主理人', color: '#fb7185',
      note: '在国金中心 IFC 二楼 VIC 室为新品做陈列验收',
      cityId: 'shanghai', districtId: 'pudong', blockId: 'lujiazui', spotId: 'ljz_ifc'
    },
    {
      id: 'npc_tang', name: '唐知夏', role: '资深游艇管家兼航海执照教练', color: '#34d399',
      note: '在陆家嘴滨江游艇栈桥检查 80 尺游艇夜航状态',
      cityId: 'shanghai', districtId: 'pudong', blockId: 'lujiazui', spotId: 'ljz_marina'
    }
  ];

  // ==================== L1 · 全国商业版图（12 大都市圈） ====================
  var L1_CITIES = [
    {
      id: 'shanghai', name: '上海', pos: [121.47, 31.23], labelDir: 'right',
      tier: '核心主城 · 支持四级钻取', drillTo: { level: 'L2', id: 'shanghai' },
      role: '国际金融与顶奢消费中枢', circle: '商界资本 · 上流名门',
      summary: '黄浦江两岸分立外滩百年老钱金融脉络与陆家嘴现代超高层资本集群，支持一路钻取至市域行政区、黄浦/浦东 2.5D 街区与外滩/陆家嘴单栋建筑实景。',
      market: [
        { k: '核心豪宅', v: '18~42 万/㎡', badge: '紧俏', tone: 'up' },
        { k: '超甲写字楼', v: '12~22 元/㎡·天', badge: '稳', tone: 'flat' },
        { k: '顶奢私宴', v: '6,800~2.8 万/位', badge: '热门', tone: 'up' },
        { k: '私募并购', v: '合规尽调周期 2 周', badge: '活跃', tone: 'flat' }
      ],
      opportunities: [
        '黄浦外滩百年保护建筑顶层会所释出小比例控股股权',
        '浦东陆家嘴消费基金二期 LP 募资路演本周启幕'
      ],
      actions: [
        { label: '进入 L2 上海市域区划图', drillTo: { level: 'L2', id: 'shanghai' } },
        { label: '直达当前所在 · 外滩 L4 超近景', drillTo: { level: 'L4', id: 'bund' } },
        { label: '安排专车回沪统筹行程', text: '我让助理协调好抵沪接机与迈巴赫专车，先去外滩云顶会所歇脚，再过一遍本周上海这边的投资排期。' }
      ]
    },
    {
      id: 'beijing', name: '北京', pos: [116.39, 39.91], tier: '超一线枢纽',
      role: '政策总部与硬科技创投高地', circle: '体制官方 · 商界资本',
      summary: '国贸 CBD、金融街与海淀硬科技走廊交织，大额商业合作讲求合规审批与长期人脉背书。',
      market: [
        { k: '二环四合院', v: '1.2~4.5 亿/套', badge: '稀缺', tone: 'up' },
        { k: '金融街资本', v: '重牌照背书', badge: '高门槛', tone: 'warn' }
      ],
      opportunities: ['金融街产业闭门峰会释出受邀席位', '海淀 AI 芯片团队开放 C 轮战略领投'],
      actions: [{ label: '乘专机北上考察', text: '我让秘书订好飞往北京的航班与国贸套房，准备北上见几位金融街和创投圈的熟人。' }]
    },
    {
      id: 'shenzhen', name: '深圳', pos: [114.06, 22.54], labelDir: 'tr', tier: '超一线枢纽',
      role: '硬件创新与湾区资本引擎', circle: '商界资本 · 市井网络',
      summary: '南山科技园、前海自贸区与深圳湾顶豪带高密度聚合，信奉效率、实业落地与快节奏变现。',
      market: [{ k: '深圳湾顶豪', v: '16~32 万/㎡', badge: '紧俏', tone: 'up' }, { k: '供应链并购', v: '8~14x PE', badge: '窗口期', tone: 'flat' }],
      opportunities: ['前海跨境医疗器械龙头寻求战略控股股东'],
      actions: [{ label: '飞赴深圳湾看盘', text: '我联系深圳资产顾问安排行程，去深圳湾和前海实地考察几家硬科技标的。' }]
    },
    {
      id: 'hongkong', name: '香港', pos: [114.17, 22.32], labelDir: 'br', tier: '离岸金融港',
      role: '家族办公室与国际拍卖枢纽', circle: '上流名门 · 商界资本',
      summary: '中环投行群、太平山顶老钱大宅与国际春秋拍卖行交汇，是设立离岸信托的必经节点。',
      market: [{ k: '山顶独立屋', v: '3~12 亿港币', badge: '极稀缺', tone: 'up' }, { k: '国际春拍', v: '溢价 20%~45%', badge: '火热', tone: 'up' }],
      opportunities: ['中环拍卖行下周举行珍稀珠宝与名表专场预展'],
      actions: [{ label: '赴港参加拍卖预展', text: '我安排好通行证与半岛酒店套房，准备飞一趟香港去中环拍卖预展逛逛。' }]
    },
    {
      id: 'guangzhou', name: '广州', pos: [113.26, 23.13], labelDir: 'tl', tier: '一线商都',
      role: '千年商贸与珠江实体集群', circle: '商界资本 · 市井网络',
      summary: '珠江新城与琶洲展馆联动华南庞大实体产业链，商界务实低调，看重真实渠道与现金流。',
      market: [{ k: '珠江新城江景', v: '12~22 万/㎡', badge: '稳', tone: 'flat' }],
      opportunities: ['珠江新城甲级商厦整层不良资产包待竞拍'],
      actions: [{ label: '南下珠江新城喝茶谈商', text: '我定下行程飞广州，在珠江新城约几位华南实业圈的朋友喝晚茶谈生意。' }]
    },
    {
      id: 'hangzhou', name: '杭州', pos: [120.16, 30.25], labelDir: 'bl', tier: '数字都会',
      role: '电商直播与新消费策源地', circle: '娱乐圈媒体 · 商界资本',
      summary: '钱江新城与西湖群山之间聚集头部 MCN、新消费品牌与互联网新贵。',
      market: [{ k: '西湖沿线独栋', v: '8,000 万~3 亿', badge: '稀缺', tone: 'up' }],
      opportunities: ['西湖私密茶馆举办新消费品牌闭门路演'],
      actions: [{ label: '乘高铁前往西湖约局', text: '我从上海坐高铁去杭州转一圈，先在西湖边清静的私房茶馆约当地创业者聊聊。' }]
    },
    {
      id: 'chengdu', name: '成都', pos: [104.07, 30.66], tier: '西南中心',
      role: '潮流消费与西南夜经济高地', circle: '娱乐圈媒体 · 市井网络',
      summary: '太古里、金融城双子塔与川西隐奢度假带构成独特松弛感，顶奢买手与文娱厂牌云集。',
      market: [{ k: '金融城大平层', v: '5~9 万/㎡', badge: '稳', tone: 'flat' }],
      opportunities: ['太古里旁独栋院落商铺启动定向品牌招商'],
      actions: [{ label: '飞赴成都太古里散心', text: '我订好飞成都的机票，去太古里和金融城逛逛，顺便考察西南文娱消费市场。' }]
    },
    {
      id: 'chongqing', name: '重庆', pos: [106.55, 29.56], tier: '山城枢纽',
      role: '两江立体商贸与智造重镇', circle: '商界资本 · 市井网络',
      summary: '江北嘴与解放碑双江交汇，新能源汽车产业链与高空江景酒店托起西南动脉。',
      market: [{ k: '江北嘴江景', v: '3.5~6.5 万/㎡', badge: '充裕', tone: 'down' }],
      opportunities: ['两江新区新能源配套企业筹划战略增资'],
      actions: [{ label: '前往两江新区调研', text: '我计划飞一趟重庆，看看两江夜景并了解下当地新能源实业项目的合作空间。' }]
    },
    {
      id: 'nanjing', name: '南京', pos: [118.78, 32.05], labelDir: 'tl', tier: '区域都会',
      role: '科教文脉与新街口高端零售', circle: '体制官方 · 上流名门',
      summary: '新街口高奢商圈与紫金山别墅带并行，商业风气沉稳厚重。',
      market: [{ k: '紫金山/河西', v: '6~12 万/㎡', badge: '稳', tone: 'flat' }],
      opportunities: ['紫金山麓修缮民国洋房私下挂牌'],
      actions: [{ label: '赴南京拜访旧友', text: '我乘车去趟南京，在紫金山脚下和商界熟人吃顿便饭顺便看看老洋房。' }]
    },
    {
      id: 'wuhan', name: '武汉', pos: [114.30, 30.59], tier: '中部枢纽',
      role: '光谷光电产研与长江中游门户', circle: '商界资本 · 体制官方',
      summary: '两江三镇汇集高校研发资源与光谷硬核芯片企业，产学研转化潜力突出。',
      market: [{ k: '汉口江滩洋房', v: '4.5~8 万/㎡', badge: '稳', tone: 'flat' }],
      opportunities: ['光谷激光传感实验室拟拆分商业化融资'],
      actions: [{ label: '考察武汉光谷', text: '我安排行程去武汉光谷，跟光电领域的技术团队聊一下早期领投方案。' }]
    },
    {
      id: 'suzhou', name: '苏州', pos: [120.62, 31.30], labelDir: 'top', tier: '实业名城',
      role: '工业园区与江南传世园林私产', circle: '上流名门 · 商界资本',
      summary: '金鸡湖现代金融区与拙政园旁传世私家园林相望，是长三角实业家置业首选。',
      market: [{ k: '金鸡湖独栋', v: '6,000 万~2.2 亿', badge: '稀缺', tone: 'up' }],
      opportunities: ['金鸡湖东岸独栋中式园林别墅释出私下转让'],
      actions: [{ label: '驱车前往金鸡湖看宅', text: '我让人备好车，从上海开去苏州金鸡湖那边看看那栋带私家园林的独栋别墅。' }]
    },
    {
      id: 'macau', name: '澳门', pos: [113.54, 22.19], labelDir: 'bl', tier: '奢华度假港',
      role: '顶奢度假综合体与国际演艺', circle: '上流名门 · 娱乐圈媒体',
      summary: '路氹金光大道云集全球旗舰酒店、米其林三星私宴与国际演艺盛事。',
      market: [{ k: '顶层星空套房', v: '3~15 万/晚', badge: '紧俏', tone: 'up' }],
      opportunities: ['路氹旗舰酒店顶层别墅开放私人包场档期'],
      actions: [{ label: '飞往澳门度假消遣', text: '我让助理订好澳门路氹的顶层套房和专车接送，周末过去放松两天。' }]
    }
  ];

  var L1_ROUTES = [
    ['shanghai', 'beijing'], ['shanghai', 'shenzhen'], ['shanghai', 'hongkong'],
    ['shanghai', 'hangzhou'], ['shanghai', 'suzhou'], ['shanghai', 'chengdu'],
    ['beijing', 'shenzhen'], ['beijing', 'chengdu'], ['shenzhen', 'hongkong'],
    ['guangzhou', 'macau'], ['shanghai', 'wuhan'], ['wuhan', 'chongqing']
  ];

  // ==================== L2 · 上海市域行政区划图（精准对照 sh_city_macro.jpg 2720x1530） ====================
  var L2_SHANGHAI = {
    id: 'shanghai',
    title: '上海市域 · 行政区划与商圈版图',
    subtitle: '点击【黄浦区】或【浦东新区】可进入 L3 行政区 2.5D 街区沙盘',
    asset: { src: './assets/sh_city_macro.webp', width: 2720, height: 1530 },
    districts: [
      {
        id: 'huangpu', name: '黄浦区', x: 0.49, y: 0.54, labelDir: 'left',
        color: '#d4af37', featured: true,
        drillTo: { level: 'L3', id: 'huangpu' },
        poly: [[0.465, 0.495], [0.515, 0.495], [0.525, 0.565], [0.470, 0.570]],
        tier: '核心示范区 · 可进 L3/L4', role: '外滩百年金融 · 南京路 · 新天地 · 豫园',
        summary: '上海历史文脉与浦西核心商业心脏，囊括外滩万国建筑带、南京东路、人民广场、新天地石库门、思南公馆与豫园老城厢，寸土寸金且老钱底蕴极深。',
        market: [
          { k: '核心豪宅', v: '22~42 万/㎡', badge: '极稀缺', tone: 'up' },
          { k: '老洋房整栋', v: '2.5~6 亿元', badge: '有价无市', tone: 'up' },
          { k: '沿江商业首层', v: '35~55 元/㎡·天', badge: '紧俏', tone: 'up' },
          { k: '高奢私密会所', v: '多集中外滩/思南', badge: '热门', tone: 'flat' }
        ],
        opportunities: [
          '外滩历史保护建筑顶层会所筹办外资投行并购酒会',
          '新天地石库门独栋艺术展厅开放季度包场合作'
        ],
        actions: [
          { label: '进入 L3 黄浦区 2.5D 街区', drillTo: { level: 'L3', id: 'huangpu' } },
          { label: '直达 L4 外滩万国建筑超近景', drillTo: { level: 'L4', id: 'bund' } },
          { label: '乘车前往黄浦外滩兜风', text: '我让司机沿着延安高架一路开往黄浦区，先在外滩和新天地一带转转看看今晚的局。' }
        ]
      },
      {
        id: 'pudong', name: '浦东新区', x: 0.64, y: 0.62,
        color: '#38bdf8', featured: true,
        drillTo: { level: 'L3', id: 'pudong' },
        poly: [[0.525, 0.360], [0.620, 0.415], [0.715, 0.565], [0.798, 0.885], [0.650, 0.920], [0.515, 0.840], [0.502, 0.680], [0.538, 0.520]],
        tier: '核心示范区 · 可进 L3/L4', role: '陆家嘴金融城 · 世纪公园 · 前滩 · 浦东机场',
        summary: '上海现代资本与跨国总部的绝对引擎，从西端黄浦江湾的陆家嘴三件套摩天集群，一路绵延至世纪公园顶豪庄园带、前滩国际化新商圈、张江科学城与东海畔浦东国际机场。',
        market: [
          { k: '陆家嘴一线江景', v: '25~45 万/㎡', badge: '顶格', tone: 'up' },
          { k: '世纪公园独栋', v: '1.8~5 亿元', badge: '稀缺', tone: 'up' },
          { k: '前滩超甲商办', v: '11~16 元/㎡·天', badge: '升温', tone: 'up' },
          { k: '公务机包机', v: '浦东 FBO 专属通道', badge: '畅通', tone: 'flat' }
        ],
        opportunities: [
          '陆家嘴上海中心高区正在召开华东新能源并购闭门会',
          '浦东滨江游艇会释出优质 80 尺游艇夜航档期'
        ],
        actions: [
          { label: '进入 L3 浦东核心带 2.5D 街区', drillTo: { level: 'L3', id: 'pudong' } },
          { label: '直达 L4 陆家嘴塔群超近景', drillTo: { level: 'L4', id: 'lujiazui' } },
          { label: '驱车过江前往浦东陆家嘴', text: '我坐车穿过黄浦江隧道进入浦东新区，先去陆家嘴总部层处理一下投资合同，晚上顺路看江景。' }
        ]
      },
      {
        id: 'jingan', name: '静安区', x: 0.44, y: 0.47, labelDir: 'tl', color: '#a78bfa',
        poly: [[0.410, 0.425], [0.478, 0.428], [0.476, 0.500], [0.415, 0.502]],
        tier: '中心顶奢区', role: '南京西路恒隆 · 静安寺 · 苏河湾',
        summary: '国际高奢旗舰店最密集的黄金商圈，恒隆广场 VIC 沙龙、外资精品投行与梧桐老洋房并存。',
        market: [{ k: '南京西路豪宅', v: '18~30 万/㎡', badge: '紧俏', tone: 'up' }, { k: '高奢 VIC 货源', v: '全国首发配额', badge: '热门', tone: 'up' }],
        opportunities: ['恒隆广场法系高奢刚到限量稀有皮包袋，仅向顶级 VIC 预约展示'],
        actions: [{ label: '去南京西路恒隆逛高奢', text: '我提前联系静安恒隆广场的专属 SA，准备下午过去二楼 VIC 室挑几件新款珠宝和成衣。' }]
      },
      {
        id: 'xuhui', name: '徐汇区', x: 0.43, y: 0.62, labelDir: 'bl', color: '#34d399',
        poly: [[0.390, 0.560], [0.485, 0.570], [0.488, 0.680], [0.405, 0.675]],
        tier: '法租界风貌与艺术岸', role: '衡复老洋房 · 徐汇滨江西岸 · AI 大模型谷',
        summary: '衡山路与武康路浓荫深处藏着大批百年独立老洋房，南端西岸滨江汇聚顶级美术馆与人工智能独角兽总部。',
        market: [{ k: '衡复独栋洋房', v: '2~5.5 亿元', badge: '稀缺', tone: 'up' }, { k: '西岸艺术品', v: '藏家云集', badge: '活跃', tone: 'flat' }],
        opportunities: ['西岸美术馆大道周末举办当代艺术与超跑跨界私享夜'],
        actions: [{ label: '漫步武康路与西岸美术馆', text: '我让人把车停在徐汇衡复片区的梧桐树下，慢悠悠逛几家隐蔽画廊和西岸艺术空间。' }]
      },
      {
        id: 'changning', name: '长宁区', x: 0.35, y: 0.53, labelDir: 'left', color: '#60a5fa',
        poly: [[0.295, 0.495], [0.415, 0.502], [0.405, 0.580], [0.298, 0.575]],
        tier: '国际领馆与虹桥门户', role: '古北国际社区 · 愚园路 · 虹桥机场',
        summary: '老牌涉外豪宅区与虹桥公务机航站楼所在地，各国领馆与跨国高管官邸静谧分布。',
        market: [{ k: '古北/新华路顶豪', v: '14~24 万/㎡', badge: '稳', tone: 'flat' }],
        opportunities: ['虹桥公务机基地开放跨城私人包机快捷航线'],
        actions: [{ label: '前往虹桥公务机楼', text: '我驱车前往长宁虹桥公务机航站楼，提前确认下周跨城出差的包机与机组安排。' }]
      },
      {
        id: 'hongkou', name: '虹口区', x: 0.495, y: 0.445, labelDir: 'top', color: '#f59e0b',
        poly: [[0.478, 0.410], [0.518, 0.415], [0.515, 0.495], [0.476, 0.495]],
        tier: '北外滩航运极核', role: '北外滩白玉兰 · 国际客运码头 · 航运总部',
        summary: '与外滩、陆家嘴构成「黄金三角」，白玉兰广场高空露台可同时将浦西万国建筑与陆家嘴三件套收入眼底。',
        market: [{ k: '北外滩江景', v: '15~26 万/㎡', badge: '升温', tone: 'up' }],
        opportunities: ['北外滩国际客运中心江畔举办游艇与豪华房车私享展'],
        actions: [{ label: '去北外滩江畔看黄金三角夜景', text: '我坐车沿着北外滩滨江大道兜风，在白玉兰高空露台找个位置俯瞰整个黄金三角天际线。' }]
      },
      {
        id: 'yangpu', name: '杨浦区', x: 0.545, y: 0.425, labelDir: 'tr', color: '#22d3ee',
        poly: [[0.518, 0.370], [0.562, 0.405], [0.548, 0.482], [0.515, 0.475]],
        tier: '百年高校与科创带', role: '五角场 · 顶级名校圈 · 互联网大厂园区',
        summary: '名校林立、年轻高学历人才与互联网新贵聚集，也是早期天使投资与高校产学研孵化的富矿。',
        market: [{ k: '新江湾城别墅', v: '12~19 万/㎡', badge: '稳', tone: 'flat' }],
        opportunities: ['名校校友创业基金路演有多个优质大模型应用早期项目'],
        actions: [{ label: '去杨浦高校科创园看项目', text: '我驱车去杨浦高校旁的创投咖啡厅，约见两个年轻技术团队看看他们的早期演示。' }]
      },
      {
        id: 'putuo', name: '普陀区', x: 0.37, y: 0.45, labelDir: 'tl', color: '#94a3b8',
        poly: [[0.310, 0.410], [0.415, 0.425], [0.415, 0.502], [0.310, 0.492]],
        tier: '苏河水岸商住带', role: '真如副中心 · 苏州河十八湾 · 天安千树',
        summary: '沿着苏州河蜿蜒展开的新兴商业与创意产业带，高性价比商办与滨河住宅交错。',
        market: [{ k: '苏河湾滨河大平层', v: '11~16 万/㎡', badge: '稳', tone: 'flat' }],
        opportunities: ['苏州河畔一处工业遗产艺术园区寻求新投资方'],
        actions: [{ label: '沿苏州河岸考察文创园', text: '我顺着苏州河滨步道转进普陀段，看看那座工业遗产改造的艺术园区值不值得整盘拿下。' }]
      },
      {
        id: 'minhang', name: '闵行区', x: 0.37, y: 0.72, color: '#fb923c',
        poly: [[0.285, 0.600], [0.485, 0.675], [0.485, 0.790], [0.305, 0.790]],
        tier: '大虹桥与顶豪高尔夫带', role: '旗忠网球与庄园 · 紫竹高新 · 虹桥商务',
        summary: '旗忠森林体育城坐拥顶级大独栋庄园与私人高尔夫球场，是实业豪门周末挥杆社交的隐秘去处。',
        market: [{ k: '旗忠大独栋庄园', v: '8,000 万~2.6 亿', badge: '紧俏', tone: 'up' }],
        opportunities: ['旗忠高尔夫球会周末有长三角企业家私人邀请赛'],
        actions: [{ label: '去旗忠高尔夫球场挥杆', text: '我让助理把球包放进后备箱，驱车去闵行旗忠高尔夫俱乐部打一场 18 洞顺便社交。' }]
      },
      {
        id: 'baoshan', name: '宝山区', x: 0.44, y: 0.31, color: '#64748b',
        poly: [[0.355, 0.220], [0.515, 0.340], [0.485, 0.410], [0.355, 0.380]],
        tier: '国际邮轮港门户', role: '吴淞口国际邮轮港 · 长江口滨江',
        summary: '亚洲头部国际邮轮母港所在，豪华公海邮轮航线由此起锚。',
        market: [{ k: '邮轮 VIP 顶层套房', v: '包船定制洽谈', badge: '稳', tone: 'flat' }],
        opportunities: ['豪华邮轮暑期东北亚航线开放整层贵宾套房包舱'],
        actions: [{ label: '考察吴淞口邮轮码头', text: '我去宝山吴淞口国际邮轮港转一圈，顺便打听私人包下豪华邮轮海景套房的流程。' }]
      },
      {
        id: 'qingpu', name: '青浦区', x: 0.17, y: 0.62, color: '#2dd4bf',
        poly: [[0.060, 0.490], [0.295, 0.510], [0.285, 0.730], [0.075, 0.730]],
        tier: '淀山湖度假庄园带', role: '淀山湖帆船 · 朱家角水乡 · 国家会展中心',
        summary: '沪西湖泊水网密布，淀山湖畔私密水岸别墅、马术俱乐部与进博会主会场交相辉映。',
        market: [{ k: '淀山湖水岸独栋', v: '3,500 万~1.2 亿', badge: '充裕', tone: 'down' }],
        opportunities: ['淀山湖私密马术与帆船俱乐部招募创始股东'],
        actions: [{ label: '赴淀山湖马术庄园度假', text: '我趁天气好驱车去青浦淀山湖畔的私人马术与帆船俱乐部散散心。' }]
      },
      {
        id: 'chongming', name: '崇明区', x: 0.62, y: 0.16, color: '#4ade80',
        poly: [[0.430, 0.035], [0.785, 0.145], [0.755, 0.275], [0.420, 0.125]],
        tier: '生态海岛庄园', role: '东滩湿地 · 私人庄园高尔夫 · 游艇入海口',
        summary: '长江入海口的巨型生态绿岛，远离都会喧嚣，适合置办大型私人康养庄园与隐秘度假行宫。',
        market: [{ k: '东滩生态独栋', v: '2,200 万~6,500 万', badge: '稳', tone: 'flat' }],
        opportunities: ['崇明东滩湿地旁一处占地 30 亩的生态庄园寻求整盘转让'],
        actions: [{ label: '过长江隧桥去崇明看庄园', text: '我坐车跨过长江隧桥去崇明东滩走一趟，实地看看那片临湿地的生态大庄园。' }]
      }
    ]
  };

  // ==================== L3 · 行政区 2.5D 街区沙盘（黄浦区 & 浦东新区） ====================
  var L3_DISTRICTS = {
    huangpu: {
      id: 'huangpu',
      parentCityId: 'shanghai',
      name: '黄浦区',
      title: '黄浦区 · 2.5D 核心街区沙盘',
      subtitle: '点击【外滩万国建筑群】可继续钻入 L4 建筑级超近景实景',
      assets: {
        day: './assets/sh_huangpu_day.webp',
        night: './assets/sh_huangpu_night.webp',
        width: 2720, height: 1530
      },
      zones: [
        { id: 'hpz_bund', name: '外滩万国金融岸线（可进 L4）', color: '#d4af37', poly: [[0.67, 0.16], [0.85, 0.18], [0.87, 0.85], [0.71, 0.85]], labelPos: [0.77, 0.34] },
        { id: 'hpz_psq', name: '人民广场 · 南京路轴线', color: '#38bdf8', poly: [[0.20, 0.12], [0.64, 0.14], [0.64, 0.39], [0.18, 0.39]], labelPos: [0.44, 0.15] },
        { id: 'hpz_xtd', name: '新天地 · 思南公馆风貌区', color: '#34d399', poly: [[0.03, 0.65], [0.36, 0.66], [0.35, 0.96], [0.03, 0.96]], labelPos: [0.18, 0.72] },
        { id: 'hpz_yuyuan', name: '豫园 · 老城厢古典商圈', color: '#f59e0b', poly: [[0.50, 0.64], [0.71, 0.65], [0.71, 0.92], [0.49, 0.91]], labelPos: [0.61, 0.67] }
      ],
      pois: [
        {
          id: 'hp_bund', name: '外滩万国建筑群', zone: '外滩金融岸线', kind: '核心地标 · 可进 L4',
          x: 0.76, y: 0.48, blockId: 'bund',
          drillTo: { level: 'L4', id: 'bund' },
          summary: '黄浦江西岸最耀眼的百年新古典建筑长廊：和平饭店、海关钟楼、汇丰穹顶与顶层私人露台会所一字排开，点击可进一步钻入 L4 单栋建筑微距实景。',
          market: [
            { k: '顶层会所包场', v: '45~80 万/晚', badge: '紧俏', tone: 'up' },
            { k: '百年建筑租金', v: '26~42 元/㎡·天', badge: '顶格', tone: 'up' }
          ],
          opportunities: ['汇丰南翼顶层露台会所今晚有投行高管牵头的闭门酒局', '和平饭店九国套房本周稀缺释放'],
          actions: [
            { label: '进入 L4 外滩建筑级超近景', drillTo: { level: 'L4', id: 'bund' } },
            { label: '沿中山东一路漫步外滩', text: '我沿着黄浦江畔的中山东一路慢慢走过万国建筑群，打算找一家视野最好的屋顶露台小坐。' }
          ]
        },
        {
          id: 'hp_peoples_sq', name: '人民广场 · 大剧院与上博', zone: '人民广场轴线', kind: '城市文脉',
          x: 0.34, y: 0.25,
          summary: '上海地理原点，白色飞翼造型的上海大剧院与圆鼎状上海博物馆坐落于大片绿荫广场之间，常有国际级交响演出与重磅特展。',
          market: [{ k: '大剧院 VIP 包厢', v: '1.8~5 万/场', badge: '热门', tone: 'up' }],
          opportunities: ['上海博物馆古埃及/明清珍宝特展开放夜间私人导览专场'],
          actions: [{ label: '预约上博夜间私人导览', text: '我联系博物馆基金会秘书处，预约一场闭馆后的夜间 VIP 私人导览。' }]
        },
        {
          id: 'hp_nanjing_east', name: '南京东路 · 百年商业金街', zone: '人民广场轴线', kind: '旗舰商业',
          x: 0.55, y: 0.27,
          summary: '连接人民广场与外滩的百年繁华主轴，老字号旗舰店与国际奢华腕表、潮流首店交错林立，日均客流惊人。',
          market: [{ k: '步行街临街铺', v: '全国一线租金', badge: '稳', tone: 'flat' }],
          opportunities: ['南京东路中段一处历史商厦拟引入顶级腕表概念旗舰店'],
          actions: [{ label: '逛南京东路高奢腕表旗舰店', text: '我顺着南京东路步行街走进几家百年钟表旗舰店，看看有没有现货复杂功能机械表。' }]
        },
        {
          id: 'hp_xintiandi', name: '新天地 · 石库门奢品里弄', zone: '新天地风貌区', kind: '时尚社交',
          x: 0.21, y: 0.87, spotId: 'hp_xintiandi',
          summary: '青砖红瓦石库门建筑群改造成的国际化高端社交街区，露天爵士酒廊、独立买手店与米其林主厨餐厅在夜色里灯火阑珊。',
          market: [{ k: '石库门独栋商铺', v: '30~48 元/㎡·天', badge: '稀缺', tone: 'up' }],
          opportunities: ['新天地南里私人艺术空间正在举行新锐策展预演'],
          actions: [{ label: '去新天地石库门微醺社交', text: '我穿过新天地青砖石库门里弄，找了家低调的威士忌爵士吧坐下，顺便联系沈书瑶看看展厅进度。' }]
        },
        {
          id: 'hp_sinan', name: '思南公馆 · 梧桐洋房庄园', zone: '新天地风貌区', kind: '传世私产',
          x: 0.10, y: 0.80, spotId: 'hp_sinan',
          summary: '临近太平桥翠湖的百年花园洋房群落，法桐成荫、院墙静谧，是名流政商私密设宴与自住隐居的顶级门牌。',
          market: [{ k: '独栋洋房估值', v: '2.8~4.5 亿元', badge: '稀缺', tone: 'up' }],
          opportunities: ['隔壁百年洋房业主私下委托家族管家探询置换意向'],
          actions: [{ label: '回思南独栋老洋房休息', text: '我让司机驶回思南公馆名下的独栋花园洋房，嘱咐管家在庭院里备好茶点和晚餐。' }]
        },
        {
          id: 'hp_yuyuan', name: '豫园 · 九曲桥与老城厢', zone: '豫园古典商圈', kind: '历史商帮',
          x: 0.62, y: 0.78,
          summary: '飞檐斗拱、朱栏九曲桥与百年黄金珠宝老字号云集的明清园林商圈，入夜后灯火辉煌如画卷，亦隐藏多家深巷古董玉器私行。',
          market: [{ k: '老庙古法金/翡翠', v: '藏品级暗估', badge: '火热', tone: 'up' }],
          opportunities: ['豫园深巷一家百年字号私藏一批老坑满绿翡翠首饰待鉴赏'],
          actions: [{ label: '夜游豫园九曲桥赏灯寻宝', text: '我傍晚走进飞檐亮灯的豫园老城厢，穿过九曲桥去深巷那家老牌玉器私行坐坐。' }]
        },
        {
          id: 'hp_waibaidu', name: '外白渡桥 · 外滩源北口', zone: '外滩金融岸线', kind: '历史水岸',
          x: 0.84, y: 0.15,
          summary: '苏州河汇入黄浦江的百年钢桁架桥口，紧邻外滩源红砖美术馆与老牌驻沪领馆建筑群。',
          market: [{ k: '外滩源江景办公', v: '20~28 元/㎡·天', badge: '紧俏', tone: 'up' }],
          opportunities: ['外滩源礼堂周末举办高端私人室内乐演奏会'],
          actions: [{ label: '漫步外白渡桥头吹江风', text: '我沿着苏州河口走到外白渡桥头，看着外滩与陆家嘴交汇的江面吹会儿晚风。' }]
        }
      ]
    },

    pudong: {
      id: 'pudong',
      parentCityId: 'shanghai',
      name: '浦东新区',
      title: '浦东新区 · 2.5D 核心滨江与金融沙盘',
      subtitle: '点击【陆家嘴金融核心】可继续钻入 L4 摩天塔群超近景实景',
      assets: {
        day: './assets/sh_pudong_day.webp',
        night: './assets/sh_pudong_night.webp',
        width: 2720, height: 1530
      },
      zones: [
        { id: 'pdz_ljz', name: '陆家嘴金融极核（可进 L4）', color: '#38bdf8', poly: [[0.10, 0.08], [0.50, 0.06], [0.49, 0.44], [0.11, 0.45]], labelPos: [0.31, 0.12] },
        { id: 'pdz_cp', name: '世纪公园 · 湖畔顶豪带', color: '#34d399', poly: [[0.47, 0.34], [0.95, 0.38], [0.92, 0.78], [0.51, 0.70]], labelPos: [0.69, 0.39] },
        { id: 'pdz_qt', name: '前滩商务 · 滨江游艇岸线', color: '#d4af37', poly: [[0.11, 0.50], [0.47, 0.50], [0.52, 0.94], [0.22, 0.95]], labelPos: [0.33, 0.91] }
      ],
      pois: [
        {
          id: 'pd_lujiazui', name: '陆家嘴金融核心', zone: '陆家嘴金融极核', kind: '核心地标 · 可进 L4',
          x: 0.33, y: 0.25, blockId: 'lujiazui',
          drillTo: { level: 'L4', id: 'lujiazui' },
          summary: '东方明珠、上海中心、环球金融中心与金茂大厦构筑的中国顶级金融天际线，点击可钻入 L4 明珠环空中天桥与三巨头落客广场超近景。',
          market: [
            { k: '高区整层总部', v: '18~28 元/㎡·天', badge: '顶格', tone: 'up' },
            { k: '并购基金席位', v: '亿元级门槛', badge: '活跃', tone: 'flat' }
          ],
          opportunities: ['上海中心总部层正推进华东新能源并购尽调', '国金 IFC 顶级买手店举办私享酒会'],
          actions: [
            { label: '进入 L4 陆家嘴塔群超近景', drillTo: { level: 'L4', id: 'lujiazui' } },
            { label: '直奔陆家嘴总部主持例会', text: '我坐车穿过陆家嘴金融大道直抵摩天塔群核心，准备上楼听投研团队汇报。' }
          ]
        },
        {
          id: 'pd_iccc', name: '滨江国际会议中心', zone: '陆家嘴金融极核', kind: '峰会地标',
          x: 0.14, y: 0.42,
          summary: '黄浦江东岸醒目的双穹顶江景建筑，常年承办跨国财经论坛、顶级品牌大秀与大型慈善晚宴。',
          market: [{ k: '主会场江景厅', v: '按场次特批', badge: '热门', tone: 'up' }],
          opportunities: ['国际陆家嘴财经峰会暨私人银行家晚宴即将开席'],
          actions: [{ label: '赴滨江国际峰会晚宴', text: '我换上定制晚礼服前往滨江国际会议中心，准备出席今晚的财经领袖与慈善晚宴。' }]
        },
        {
          id: 'pd_marina', name: '浦东滨江私人游艇码头', zone: '前滩滨江岸线', kind: '私泊码头',
          x: 0.16, y: 0.74, spotId: 'ljz_marina',
          summary: '黄浦江东岸避风深水泊位，数十艘豪华进口游艇整齐停泊，自带私人船主会客厅与夜航补给团队。',
          market: [{ k: '80 尺游艇包夜', v: '18~35 万/场', badge: '周末紧俏', tone: 'up' }],
          opportunities: ['码头 3 号黄金泊位已备妥夜航香槟与私厨冷餐'],
          actions: [{ label: '登艇开启黄浦江私人夜航', text: '我联系游艇管家提前热机解缆，准备从浦东滨江码头登艇沿黄浦江巡航看两岸灯火。' }]
        },
        {
          id: 'pd_qiantan', name: '前滩 · 太古里与滨江总部', zone: '前滩滨江岸线', kind: '新贵商圈',
          x: 0.37, y: 0.74,
          summary: '浦东新一代国际商务与露天奢侈品慢生活地标，流线型天空环道、国际医院与跨国新锐总部齐聚。',
          market: [{ k: '前滩顶豪大平层', v: '16~24 万/㎡', badge: '紧俏', tone: 'up' }],
          opportunities: ['前滩太古里屋顶悦目桥有顶奢高定快闪秀场'],
          actions: [{ label: '逛前滩太古里天空环道', text: '我开车去前滩太古里逛逛，在屋顶慢行环道吹吹江风，顺便看场高奢快闪秀。' }]
        },
        {
          id: 'pd_century_park', name: '世纪公园 · 翡翠湖心绿肺', zone: '世纪公园带', kind: '城市生态',
          x: 0.63, y: 0.49,
          summary: '浦东腹地罕见的超大型城市湖泊森林公园，环湖跑道与游船水面将喧嚣金融区与东侧顶豪庄园温柔隔开。',
          market: [{ k: '环公园观景宅', v: '15~26 万/㎡', badge: '稳', tone: 'flat' }],
          opportunities: ['清晨环湖绿道常偶遇各大基金合伙人与科技公司创始人晨跑'],
          actions: [{ label: '去世纪公园环湖慢跑散心', text: '我换上运动装备去世纪公园环湖跑道慢跑半小时，顺便清醒一下头脑。' }]
        },
        {
          id: 'pd_villas', name: '世纪湖畔 · 独栋顶豪庄园带', zone: '世纪公园带', kind: '传世私产',
          x: 0.84, y: 0.52, spotId: 'pd_villas',
          summary: '紧邻世纪公园碧波水岸的封闭式低密度独栋庄园社区，高树合围、独门独院，车库可停放六辆超跑。',
          market: [{ k: '湖畔大独栋', v: '2.2~5.2 亿元', badge: '极稀缺', tone: 'up' }],
          opportunities: ['庄园私家花园适合举办 30 人以内的高端烧烤与藏酒私趴'],
          actions: [{ label: '返回世纪湖畔一号庄园', text: '我刷车牌驶入世纪湖畔一号独栋庄园，把超跑停进地下车库，准备在湖畔露台放松一晚。' }]
        }
      ]
    }
  };

  // ==================== L4 · 核心地标建筑级超近景 2.5D（外滩 & 陆家嘴） ====================
  var L4_BLOCKS = {
    bund: {
      id: 'bund',
      parentCityId: 'shanghai',
      parentDistrictId: 'huangpu',
      name: '外滩万国建筑群',
      title: '外滩核心段 · L4 建筑级超近景 2.5D',
      subtitle: '500 米微距尺度 · 单栋百年建筑、屋顶露台会所与滨江游艇栈桥均可单独交互',
      assets: {
        day: './assets/sh_bund_day.webp',
        night: './assets/sh_bund_night.webp',
        width: 2720, height: 1530
      },
      zones: [
        { id: 'bz_heritage', name: '百年万国建筑立面带', color: '#d4af37', poly: [[0.17, 0.04], [0.64, 0.04], [0.46, 0.96], [0.06, 0.96]], labelPos: [0.38, 0.08] },
        { id: 'bz_promenade', name: '外滩亲水观景平台与游艇栈桥', color: '#38bdf8', poly: [[0.56, 0.04], [0.95, 0.04], [0.90, 0.96], [0.49, 0.96]], labelPos: [0.76, 0.88] }
      ],
      pois: [
        {
          id: 'bund_peace_hotel', name: '和平饭店（墨绿金字塔顶）', zone: '万国建筑带', kind: '传奇顶奢酒店',
          x: 0.55, y: 0.15, labelDir: 'left',
          summary: '19 米高铜绿金字塔屋顶与芝加哥学派花岗岩立面交相辉映，九国特色套房、华懋阁露台与传奇老年爵士吧让老钱名流趋之若鹜。',
          market: [
            { k: '沙逊总统套房', v: '12 万/晚', badge: '紧俏', tone: 'up' },
            { k: '爵士吧临窗席', v: '8,800 起', badge: '热门', tone: 'up' }
          ],
          opportunities: ['许曼宁正在九国套房茶廊接待几位从欧洲飞来的高定藏家'],
          actions: [
            { label: '步入和平饭店茶廊会客', text: '我穿过和平饭店复古铜质旋转门步入大堂茶廊，准备去见许曼宁并顺便欣赏那批高定藏品。' },
            { label: '预订沙逊总统套房下榻', text: '我叫来前台值班经理，直接按最高礼遇订下今晚的沙逊总统套房与华懋阁晚餐席位。' }
          ]
        },
        {
          id: 'bund_boc', name: '中国银行旧址大楼', zone: '万国建筑带', kind: '历史金融地标',
          x: 0.62, y: 0.19, labelDir: 'br',
          summary: '融汇装饰艺术派与中式传统藻井飞檐的经典摩天石楼，与和平饭店肩并肩俯瞰外滩核心段，内设顶级私人银行金库与贵宾洽谈室。',
          market: [{ k: '私行贵宾门槛', v: '5,000 万金融资产', badge: '稳', tone: 'flat' }],
          opportunities: ['私行大客户中心开放跨境资金合规快速评估通道'],
          actions: [{ label: '进中行旧址办理私行授信', text: '我走进装饰艺术派石雕门廊下的私行贵宾区，和客户经理核对跨境资产配置方案。' }]
        },
        {
          id: 'bund_customs', name: '江海关大楼（四面大钟楼）', zone: '万国建筑带', kind: '百年钟楼地标',
          x: 0.44, y: 0.32,
          summary: '高耸的格林威治同源四面大钟每逢整点鸣响《东方红》钟声，是整条外滩天际线最具辨识度的视觉锚点。',
          market: [{ k: '周边景观溢价', v: '全沪顶级', badge: '稀缺', tone: 'up' }],
          opportunities: ['整点钟声响起时，楼前观景平台聚集大批名流摄影与商务街拍'],
          actions: [{ label: '在海关钟楼下听整点钟声', text: '我在海关大楼花岗岩立柱前驻足片刻，听着整点厚重的钟声回荡在黄浦江面上。' }]
        },
        {
          id: 'bund_hsbc', name: '汇丰银行旧址（罗马穹顶殿堂）', zone: '万国建筑带', kind: '金融历史殿堂',
          x: 0.35, y: 0.56, labelDir: 'right',
          summary: '被誉为「从苏伊士运河到远东白令海峡最讲究的建筑」，八角门厅穹顶马赛克壁画流光溢彩，台阶门廊气势恢宏。',
          market: [{ k: '殿堂级历史建筑', v: '无价地标', badge: '顶级', tone: 'up' }],
          opportunities: ['穹顶门厅正在举办外滩百年金融史特展，限受邀金融机构高管参观'],
          actions: [{ label: '拾级而上参观穹顶大厅', text: '我走上汇丰旧址宽阔的石阶，仰望八角大厅里流光溢彩的百年马赛克壁画。' }]
        },
        {
          id: 'bund_rooftop_club', name: '外滩云顶江景私人会所', zone: '万国建筑带', kind: '屋顶露台会所',
          x: 0.26, y: 0.65,
          summary: '盘踞于百年建筑南翼顶层的开放式花园露台会所，定制白色遮阳伞、恒温雪茄房与无遮挡陆家嘴江景尽收眼底，是主角常驻的顶级私人社交主场。',
          market: [
            { k: '顶层露台包场', v: '45 万/晚', badge: '业主免单', tone: 'down' },
            { k: '藏酒窖稀缺年份', v: '8~60 万/瓶', badge: '紧俏', tone: 'up' }
          ],
          opportunities: ['林清漪今晚在露台主位组织外资投行并购闭门酒会，已为你留好主座'],
          actions: [
            { label: '登顶露台主持今晚酒局', text: '我刷专属卡乘私梯直达外滩云顶露台会所，迎着江风走向林清漪所在的江景卡座，顺手让侍酒师开一瓶珍藏香槟。' },
            { label: '清点会所季度分红与客名单', text: '我走进顶层独立雪茄书房，叫来会所总经理汇报本月营收与近期申请入会的新贵名单。' }
          ]
        },
        {
          id: 'bund_roosevelt', name: '外滩一号 · 罗斯福公馆露台', zone: '万国建筑带', kind: '名流酒窖餐厅',
          x: 0.25, y: 0.87,
          summary: '拥有亚洲顶级藏酒量的百年石砌公馆，八楼露天景观酒吧可斜望整个黄浦江大弯与外滩灯海。',
          market: [{ k: '典藏酒窖晚宴', v: '1.2 万/位起', badge: '热门', tone: 'up' }],
          opportunities: ['地下恒温酒窖刚入库一批波尔多一级庄大瓶装藏酒'],
          actions: [{ label: '去罗斯福公馆酒窖挑酒', text: '我顺着中山东一路踱步到罗斯福公馆，让首席侍酒师带我进地下藏酒窖挑几支压场子的好酒。' }]
        },
        {
          id: 'bund_valet_lane', name: '外滩后街 · 私密泊车与画廊内院', zone: '万国建筑带', kind: 'VIP 隐蔽通道',
          x: 0.12, y: 0.58,
          summary: '藏在万国建筑群背后的静谧石板窄巷与私人泊车庭院，迈巴赫与劳斯莱斯由此低调接送不愿抛头露面的重磅人物，旁侧分布独立画廊与高定裁缝铺。',
          market: [{ k: 'VIP 专属车位', v: '只对大楼业主开放', badge: '私密', tone: 'warn' }],
          opportunities: ['巷尾英式手工高定裁缝铺主理人本周从伦敦飞抵上海量体'],
          actions: [{ label: '从 VIP 侧门低调度车离场', text: '我避开正面观景人流，沿着外滩后街石板巷走向停在私密内院里的专车，顺路去裁缝铺试穿新定制的西装。' }]
        },
        {
          id: 'bund_promenade', name: '外滩亲水观景平台', zone: '滨江观景带', kind: '城市会客厅',
          x: 0.66, y: 0.61,
          summary: '宽阔的花岗岩高架观景长廊与复古路灯排成一线，夜幕降临时对岸陆家嘴摩天霓虹倒映江面，随手一拍皆是大片。',
          market: [{ k: '舆论曝光度', v: '极高（媒体常驻）', badge: '易上热搜', tone: 'warn' }],
          opportunities: ['傍晚江风和煦，观景平台上偶遇网红街拍与外籍商旅的概率极高'],
          actions: [{ label: '在外滩亲水长廊散步赏景', text: '我走上花岗岩外滩亲水平台，倚着铸铁栏杆眺望对岸陆家嘴亮起的万家灯火。' }]
        },
        {
          id: 'bund_pier', name: '外滩滨江私人游艇与游轮栈桥', zone: '滨江观景带', kind: '水上贵宾泊位',
          x: 0.84, y: 0.26,
          summary: '直接连通观景平台的江畔贵宾登船栈桥，可由此无缝登乘私人游艇或包船横渡黄浦江直抵陆家嘴东岸码头。',
          market: [{ k: '专属水上摆渡', v: '15 分钟直达陆家嘴', badge: '快捷', tone: 'flat' }],
          opportunities: ['从此处乘游艇渡江可直接避开延安东路晚高峰拥堵'],
          actions: [
            { label: '乘游艇横渡直达陆家嘴 L4', drillTo: { level: 'L4', id: 'lujiazui' } },
            { label: '在栈桥登船夜游黄浦江', text: '我沿着外滩栈桥走上提前泊好的豪华游艇，吩咐船长起锚驶入黄浦江心。' }
          ]
        }
      ]
    },

    lujiazui: {
      id: 'lujiazui',
      parentCityId: 'shanghai',
      parentDistrictId: 'pudong',
      name: '陆家嘴金融核心',
      title: '陆家嘴核心塔群 · L4 建筑级超近景 2.5D',
      subtitle: '600 米微距尺度 · 明珠环天桥、三件套落客广场、IFC 奢品连廊与中心绿地湖逐栋可点',
      assets: {
        day: './assets/sh_ljz_day.webp',
        night: './assets/sh_ljz_night.webp',
        width: 2720, height: 1530
      },
      zones: [
        { id: 'lz_ring', name: '明珠环 · IFC 奢品轴', color: '#f59e0b', poly: [[0.04, 0.06], [0.46, 0.06], [0.44, 0.65], [0.04, 0.85]], labelPos: [0.22, 0.56] },
        { id: 'lz_towers', name: '陆家嘴三件套摩天核心', color: '#38bdf8', poly: [[0.46, 0.04], [0.97, 0.04], [0.97, 0.72], [0.48, 0.64]], labelPos: [0.72, 0.09] },
        { id: 'lz_park', name: '陆家嘴中心绿地湖', color: '#34d399', poly: [[0.22, 0.65], [0.74, 0.66], [0.80, 0.98], [0.20, 0.98]], labelPos: [0.56, 0.92] }
      ],
      pois: [
        {
          id: 'ljz_ring', name: '明珠环 · 空中环形天桥', zone: '明珠环奢品轴', kind: '立体步行枢纽',
          x: 0.32, y: 0.43,
          summary: '凌空跨越陆家嘴主干道的巨型圆环空中廊桥，无缝串联东方明珠、国金中心 IFC 与正大商业群，华灯初上时如一条发光玉环悬于车流之上。',
          market: [{ k: '日均高净值客流', v: '超 20 万人次', badge: '核心枢纽', tone: 'flat' }],
          opportunities: ['环形天桥东南弯道是仰拍三件套同框的最佳机位'],
          actions: [{ label: '走上明珠环天桥俯瞰车流', text: '我乘扶梯登上明珠环空中天桥，迎着晚风顺着圆环漫步，看着脚下川流不息的金融区车海。' }]
        },
        {
          id: 'ljz_pearl', name: '东方明珠塔 · 底座广场', zone: '明珠环奢品轴', kind: '城市图腾',
          x: 0.27, y: 0.18,
          summary: '上海最具国际辨识度的地标塔基，267 米空中旋转餐厅与全透明悬空观光廊可 360 度俯瞰浦江两岸。',
          market: [{ k: '旋转餐厅 VIP 席', v: '3.2 万包桌', badge: '紧俏', tone: 'up' }],
          opportunities: ['高空旋转餐厅本周推出主厨定制松露海鲜赏味菜单'],
          actions: [{ label: '乘高速电梯登东方明珠塔', text: '我走 VIP 礼宾通道乘高速电梯直上东方明珠空中旋转餐厅，准备在高空看一场浦江落日。' }]
        },
        {
          id: 'ljz_sh_tower', name: '上海中心大厦 · 螺旋塔基与总部', zone: '三件套核心', kind: '中国第一高楼',
          x: 0.54, y: 0.40,
          summary: '632 米中国第一高楼，流线型香槟金裙楼与宽阔 VIP 落客车廊气度非凡；主角名下星辰资本独占高区整层云端办公室，俯瞰整座申城如掌上沙盘。',
          market: [
            { k: '高区云端整层', v: '5.4 亿元估值', badge: '名下资产', tone: 'down' },
            { k: 'J 酒店云端下午茶', v: '预约排期 2 周', badge: '火爆', tone: 'up' }
          ],
          opportunities: ['顾知遥已在总部会议室备好华东新能源龙头并购尽调终稿'],
          actions: [
            { label: '直达星辰资本高区总部', text: '我的专车停在上海中心 VIP 落客车廊，刷专属门禁乘超高速电梯直抵总部楼层，找顾知遥过一遍并购终稿。' },
            { label: '去顶层云端餐厅请客', text: '我让人提前在百层以上的云端景观包厢留位，今晚请几位核心合伙人吃顿庆功宴。' }
          ]
        },
        {
          id: 'ljz_swfc', name: '环球金融中心 · 空中连廊与投行层', zone: '三件套核心', kind: '顶级投行聚集地',
          x: 0.76, y: 0.25,
          summary: '冷峻蓝灰玻璃幕墙勾勒出凌厉几何线条，通过架空玻璃连廊直通上海中心裙楼，楼内云集国际顶级投行、主权基金与百层柏悦酒店。',
          market: [{ k: '柏悦百层行政套', v: '2.8~8 万/晚', badge: '紧俏', tone: 'up' }],
          opportunities: ['91 层世纪一百酒吧今晚聚集多家跨国基金亚太区高管'],
          actions: [{ label: '穿过空中连廊去柏悦小酌', text: '我从上海中心穿过高空玻璃连廊走进环球金融中心，上柏悦酒店高空酒廊约见投行朋友。' }]
        },
        {
          id: 'ljz_jinmao', name: '金茂大厦 · 君悦酒店与主门廊', zone: '三件套核心', kind: '经典摩天塔',
          x: 0.85, y: 0.56,
          summary: '融汇中国古塔韵律与现代钢构美学的 88 层摩天传奇，中庭 33 层挑空金碧辉煌，老牌资本家与外宾历来偏爱于此下榻会谈。',
          market: [{ k: '88 层云中漫步', v: 'VIP 专属私密场', badge: '特色', tone: 'flat' }],
          opportunities: ['君悦中庭酒廊有长三角制造业隐形冠军闭门茶话会'],
          actions: [{ label: '步入金茂君悦中庭会客', text: '我从金茂大厦玻璃雨棚主门廊步入大堂，乘电梯到中庭酒廊与实业老总会面。' }]
        },
        {
          id: 'ljz_ifc', name: '国金中心 IFC · 奢品旗舰连廊', zone: '明珠环奢品轴', kind: '顶奢购物殿堂',
          x: 0.12, y: 0.68,
          summary: '陆家嘴最负盛名的顶级奢侈品购物中心与丽思卡尔顿酒店综合体，一众顶奢旗舰店与私密 VIC 沙龙一应俱全。',
          market: [{ k: '顶奢高定配货', v: '黑卡优先预留', badge: '热门', tone: 'up' }],
          opportunities: ['苏晚晴正在二楼买手沙龙验货，可顺路过去刷高额返现'],
          actions: [{ label: '去国金 IFC 找苏晚晴逛店', text: '我顺着连廊走进国金中心 IFC，直接去二楼找苏晚晴看新季高定单品顺便喝杯手冲。' }]
        },
        {
          id: 'ljz_park', name: '陆家嘴中心绿地 · 翡翠湖与白亭', zone: '中心绿地湖', kind: '摩天怀抱绿洲',
          x: 0.43, y: 0.84,
          summary: '被三件套超高层环抱的 10 万平米都市翡翠绿洲，人工湖碧波荡漾，湖畔白色张拉膜茶亭是繁忙金融交易间隙偷闲的绝佳角落。',
          market: [{ k: '环绿地景观席', v: '闹中取静', badge: '舒适', tone: 'flat' }],
          opportunities: ['白帐篷湖畔步道常有刚开完会的投行精英与名媛在此散步'],
          actions: [{ label: '在中心绿地翡翠湖畔小憩', text: '我走出写字楼绕进陆家嘴中心绿地，在翡翠湖边的白色帐篷茶亭点杯冰美式歇一会儿。' }]
        },
        {
          id: 'ljz_marina', name: '陆家嘴江畔私人游艇栈桥', zone: '明珠环奢品轴', kind: '名下私泊码头',
          x: 0.09, y: 0.10,
          summary: '紧靠黄浦江弯的私密游艇停泊点，主角名下 3 号永久泊位就设于此，十分钟即可水路横渡直抵外滩万国建筑栈桥。',
          market: [{ k: '永久泊位估值', v: '5,200 万元', badge: '名下资产', tone: 'down' }],
          opportunities: ['唐知夏已将 80 尺豪华游艇整备完毕，随时可启航渡江或夜游'],
          actions: [
            { label: '乘游艇渡江直抵外滩 L4', drillTo: { level: 'L4', id: 'bund' } },
            { label: '在游艇栈桥与唐知夏登船', text: '我走到江畔私人游艇栈桥，和等候在舷梯旁的唐知夏打声招呼，直接登艇准备启航。' }
          ]
        }
      ]
    }
  };

  var ART_MANIFEST = [
    { id: 'sh_city_macro', level: 'L2 上海市域', file: './assets/sh_city_macro.webp', model: 'Nano Banana 3 (t2i)', width: 2720, height: 1530 },
    { id: 'sh_huangpu_day', level: 'L3 黄浦区 · 白天', file: './assets/sh_huangpu_day.webp', model: 'Nano Banana 3 (t2i)', width: 2720, height: 1530 },
    { id: 'sh_huangpu_night', level: 'L3 黄浦区 · 夜景', file: './assets/sh_huangpu_night.webp', model: 'Nano Banana 3 (i2i 锁位)', width: 2720, height: 1530 },
    { id: 'sh_pudong_day', level: 'L3 浦东新区 · 白天', file: './assets/sh_pudong_day.webp', model: 'Nano Banana 3 (t2i)', width: 2720, height: 1530 },
    { id: 'sh_pudong_night', level: 'L3 浦东新区 · 夜景', file: './assets/sh_pudong_night.webp', model: 'Nano Banana 3 (i2i 锁位)', width: 2720, height: 1530 },
    { id: 'sh_bund_day', level: 'L4 外滩超近景 · 白天', file: './assets/sh_bund_day.webp', model: 'Nano Banana 3 (t2i)', width: 2720, height: 1530 },
    { id: 'sh_bund_night', level: 'L4 外滩超近景 · 夜景', file: './assets/sh_bund_night.webp', model: 'Nano Banana 3 (i2i 锁位)', width: 2720, height: 1530 },
    { id: 'sh_ljz_day', level: 'L4 陆家嘴超近景 · 白天', file: './assets/sh_ljz_day.webp', model: 'Nano Banana 3 (t2i)', width: 2720, height: 1530 },
    { id: 'sh_ljz_night', level: 'L4 陆家嘴超近景 · 夜景', file: './assets/sh_ljz_night.webp', model: 'Nano Banana 3 (i2i 锁位)', width: 2720, height: 1530 }
  ];

  window.__SHN_MODERN_4LEVEL_DATA__ = {
    version: '2.0.0-modern-4level',
    player: SIM_PLAYER,
    assets: SIM_ASSETS,
    npcs: SIM_NPCS,
    L1: {
      title: '全国商业版图',
      subtitle: 'L1 宏观全国 · 点击【上海】进入 L2 上海市域区划图',
      cities: L1_CITIES,
      routes: L1_ROUTES
    },
    L2: { shanghai: L2_SHANGHAI },
    L3: L3_DISTRICTS,
    L4: L4_BLOCKS,
    artManifest: ART_MANIFEST
  };
})();
