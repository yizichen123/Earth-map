// data/cn_global_geo_index.js — 万界神豪 · 都市地图 v1.0.11 高精度 WGS-84 地理索引、反向联网搜索规划与 MVU+正文六层融合引擎
// 同时支持浏览器（window.__SHN_GEO_INDEX__）与 Node.js（module.exports）
(function (root) {
  'use strict';

  // ==================== 1. 高精度独立地标/枢纽 + 重点都市行政区与商圈（统一校准至 WGS-84，零跨江/跨区张冠李戴） ====================
  // 格式：[名称, 别名数组, 所属城市名, cityId或null, 行政区名, 经度(WGS-84), 纬度(WGS-84), 粒度('landmark'|'biz'|'district')]
  var DISTRICTS = [
    // ---------- 上海 · 独立精准地标与枢纽（WGS-84，与 Esri 卫星 + OpenFreeMap 零偏移） ----------
    ['和平饭店', ['上海和平饭店', '费尔蒙和平饭店', '中山东一路20号'], '上海', 'shanghai', '黄浦区', 121.4846, 31.2411, 'landmark'],
    ['华尔道夫酒店', ['外滩华尔道夫', '上海外滩华尔道夫酒店', '中山东一路2号'], '上海', 'shanghai', '黄浦区', 121.4865, 31.2358, 'landmark'],
    ['外滩源', ['外滩源壹号', '圆明园路', '洛克外滩源'], '上海', 'shanghai', '黄浦区', 121.4847, 31.2442, 'landmark'],
    ['外滩', ['外滩万国建筑群', '中山东一路'], '上海', 'shanghai', '黄浦区', 121.4856, 31.2397, 'biz'],
    ['东方明珠', ['东方明珠塔', '东方明珠广播电视塔'], '上海', 'shanghai', '浦东新区', 121.4953, 31.2419, 'landmark'],
    ['上海中心', ['上海中心大厦'], '上海', 'shanghai', '浦东新区', 121.5011, 31.2355, 'landmark'],
    ['环球金融中心', ['上海环球金融中心', '开瓶器大厦'], '上海', 'shanghai', '浦东新区', 121.5031, 31.2367, 'landmark'],
    ['金茂大厦', ['上海金茂大厦', '金茂君悦'], '上海', 'shanghai', '浦东新区', 121.5014, 31.2371, 'landmark'],
    ['国金中心', ['上海国金中心', '陆家嘴国金中心', '上海IFC', '浦东丽思卡尔顿'], '上海', 'shanghai', '浦东新区', 121.4971, 31.2382, 'landmark'],
    ['陆家嘴', ['浦东陆家嘴', '小陆家嘴', '陆家嘴金融城'], '上海', 'shanghai', '浦东新区', 121.4975, 31.2385, 'biz'],
    ['汤臣一品', ['汤臣一品大厦'], '上海', 'shanghai', '浦东新区', 121.4956, 31.2356, 'landmark'],
    ['中粮海景壹号', ['海景壹号'], '上海', 'shanghai', '浦东新区', 121.4958, 31.2344, 'landmark'],
    ['滨江凯旋门', ['陆家嘴滨江凯旋门'], '上海', 'shanghai', '浦东新区', 121.4981, 31.2279, 'landmark'],
    ['翠湖天地', ['翠湖天地隽荟', '翠湖天地御苑'], '上海', 'shanghai', '黄浦区', 121.4728, 31.2190, 'landmark'],
    ['新天地', ['上海新天地', '太平桥'], '上海', 'shanghai', '黄浦区', 121.4701, 31.2216, 'biz'],
    ['思南公馆', ['思南路', '复兴公园'], '上海', 'shanghai', '黄浦区', 121.4646, 31.2173, 'landmark'],
    ['环贸iapm', ['环贸广场', 'iapm商场', '淮海中路'], '上海', 'shanghai', '徐汇区', 121.4547, 31.2178, 'landmark'],
    ['淮海路', ['淮海路商圈'], '上海', 'shanghai', '黄浦区', 121.4658, 31.2238, 'biz'],
    ['静安寺', ['静安寺商圈'], '上海', 'shanghai', '静安区', 121.4408, 31.2252, 'landmark'],
    ['恒隆广场', ['上海恒隆广场', '南京西路1266号'], '上海', 'shanghai', '静安区', 121.4496, 31.2298, 'landmark'],
    ['静安嘉里中心', ['静安嘉里', '静安香格里拉'], '上海', 'shanghai', '静安区', 121.4457, 31.2256, 'landmark'],
    ['兴业太古汇', ['上海太古汇', '太古汇'], '上海', 'shanghai', '静安区', 121.4567, 31.2305, 'landmark'],
    ['南京西路', ['南京西路商圈'], '上海', 'shanghai', '静安区', 121.4510, 31.2298, 'biz'],
    ['人民广场', ['上海人民广场', '上海博物馆'], '上海', 'shanghai', '黄浦区', 121.4694, 31.2342, 'landmark'],
    ['南京东路', ['南京路步行街'], '上海', 'shanghai', '黄浦区', 121.4748, 31.2369, 'biz'],
    ['豫园', ['城隍庙', '上海城隍庙', '豫园商城'], '上海', 'shanghai', '黄浦区', 121.4876, 31.2293, 'landmark'],
    ['苏河湾', ['苏河湾万象天地', '上海宝格丽酒店', '浙江路桥'], '上海', 'shanghai', '静安区', 121.4726, 31.2473, 'landmark'],
    ['武康路', ['武康大楼', '衡复风貌区'], '上海', 'shanghai', '徐汇区', 121.4326, 31.2063, 'landmark'],
    ['安福路', ['话剧艺术中心'], '上海', 'shanghai', '徐汇区', 121.4366, 31.2131, 'landmark'],
    ['衡山路', ['衡山坊'], '上海', 'shanghai', '徐汇区', 121.4437, 31.2044, 'landmark'],
    ['徐家汇', ['港汇恒隆', '美罗城', '徐家汇商圈'], '上海', 'shanghai', '徐汇区', 121.4322, 31.1968, 'biz'],
    ['漕河泾', ['漕河泾开发区', '田林'], '上海', 'shanghai', '徐汇区', 121.4005, 31.1724, 'biz'],
    ['徐汇滨江', ['西岸', '西岸美术馆', '龙华'], '上海', 'shanghai', '徐汇区', 121.4520, 31.1662, 'biz'],
    ['张江', ['张江高科', '张江科学城'], '上海', 'shanghai', '浦东新区', 121.5875, 31.2062, 'biz'],
    ['前滩', ['前滩太古里', '前滩中心'], '上海', 'shanghai', '浦东新区', 121.4775, 31.1558, 'biz'],
    ['世纪公园', ['联洋', '花木', '碧云', '御翠园'], '上海', 'shanghai', '浦东新区', 121.5470, 31.2195, 'biz'],
    ['北外滩', ['白玉兰广场', '北外滩来福士', '来福士北外滩'], '上海', 'shanghai', '虹口区', 121.4940, 31.2525, 'biz'],
    ['复旦大学', ['复旦邯郸校区'], '上海', 'shanghai', '杨浦区', 121.4991, 31.2989, 'landmark'],
    ['五角场', ['合生汇', '大学路'], '上海', 'shanghai', '杨浦区', 121.5100, 31.3025, 'biz'],
    ['虹桥火车站', ['上海虹桥站', '虹桥高铁站', '虹桥枢纽', '虹桥商务区'], '上海', 'shanghai', '闵行区', 121.3204, 31.1941, 'landmark'],
    ['虹桥机场', ['上海虹桥国际机场', '虹桥国际机场'], '上海', 'shanghai', '长宁区', 121.3363, 31.1979, 'landmark'],
    ['古北', ['古北新区', '古北壹号'], '上海', 'shanghai', '长宁区', 121.3976, 31.2016, 'biz'],
    ['虹桥', ['虹桥路'], '上海', 'shanghai', '长宁区', 121.4045, 31.2005, 'biz'],
    ['大宁', ['大宁国际', '大宁久光'], '上海', 'shanghai', '静安区', 121.4480, 31.2788, 'biz'],
    ['浦东机场', ['浦东国际机场', '上海浦东国际机场'], '上海', 'shanghai', '浦东新区', 121.8052, 31.1443, 'landmark'],
    ['上海迪士尼', ['迪士尼', '迪士尼乐园', '迪士尼度假区'], '上海', 'shanghai', '浦东新区', 121.6578, 31.1434, 'landmark'],
    ['上海站', ['上海火车站'], '上海', 'shanghai', '静安区', 121.4510, 31.2512, 'landmark'],
    ['上海南站', ['上海南火车站'], '上海', 'shanghai', '徐汇区', 121.4252, 31.1563, 'landmark'],
    ['黄浦区', ['黄浦'], '上海', 'shanghai', '黄浦区', 121.4798, 31.2337, 'district'],
    ['徐汇区', ['徐汇'], '上海', 'shanghai', '徐汇区', 121.4320, 31.1905, 'district'],
    ['长宁区', ['长宁', '中山公园'], '上海', 'shanghai', '长宁区', 121.4200, 31.2224, 'district'],
    ['静安区', ['静安'], '上海', 'shanghai', '静安区', 121.4426, 31.2309, 'district'],
    ['普陀区', ['普陀', '环球港'], '上海', 'shanghai', '普陀区', 121.3925, 31.2515, 'district'],
    ['虹口区', ['虹口'], '上海', 'shanghai', '虹口区', 121.5005, 31.2666, 'district'],
    ['杨浦区', ['杨浦'], '上海', 'shanghai', '杨浦区', 121.5215, 31.2615, 'district'],
    ['浦东新区', ['浦东'], '上海', 'shanghai', '浦东新区', 121.5398, 31.2235, 'district'],
    ['闵行区', ['闵行', '莘庄', '七宝', '紫竹'], '上海', 'shanghai', '闵行区', 121.3772, 31.1148, 'district'],
    ['宝山区', ['宝山'], '上海', 'shanghai', '宝山区', 121.4850, 31.4065, 'district'],
    ['嘉定区', ['嘉定', '南翔'], '上海', 'shanghai', '嘉定区', 121.2610, 31.3767, 'district'],
    ['松江区', ['松江', '佘山'], '上海', 'shanghai', '松江区', 121.2232, 31.0342, 'district'],
    ['青浦区', ['青浦', '朱家角'], '上海', 'shanghai', '青浦区', 121.1197, 31.1517, 'district'],
    ['奉贤区', ['奉贤'], '上海', 'shanghai', '奉贤区', 121.4696, 30.9200, 'district'],
    ['金山区', ['金山'], '上海', 'shanghai', '金山区', 121.3371, 30.7436, 'district'],
    ['崇明区', ['崇明'], '上海', 'shanghai', '崇明区', 121.3930, 31.6248, 'district'],

    // ---------- 北京 · 独立精准地标与枢纽（WGS-84） ----------
    ['中国尊', ['中信大厦', '国贸大厦', '北京国贸大酒店'], '北京', 'beijing', '朝阳区', 116.4602, 39.9115, 'landmark'],
    ['国贸', ['北京CBD', '建国门'], '北京', 'beijing', '朝阳区', 116.4561, 39.9082, 'biz'],
    ['北京SKP', ['SKP', '华贸中心', '华贸', '大望路'], '北京', 'beijing', '朝阳区', 116.4737, 39.9096, 'landmark'],
    ['三里屯', ['三里屯太古里', '太古里三里屯', '工体', '使馆区'], '北京', 'beijing', '朝阳区', 116.4479, 39.9355, 'biz'],
    ['亮马桥', ['燕莎', '蓝色港湾'], '北京', 'beijing', '朝阳区', 116.4622, 39.9488, 'biz'],
    ['故宫', ['故宫博物院', '紫禁城'], '北京', 'beijing', '东城区', 116.3907, 39.9163, 'landmark'],
    ['天安门', ['天安门广场'], '北京', 'beijing', '东城区', 116.3913, 39.9055, 'landmark'],
    ['前门', ['前门大街', '大栅栏'], '北京', 'beijing', '东城区', 116.3918, 39.8981, 'landmark'],
    ['王府井', ['东方广场', '王府中环', '王府井大街'], '北京', 'beijing', '东城区', 116.4050, 39.9130, 'biz'],
    ['什刹海', ['后海', '南锣鼓巷', '鼓楼大街', '恭王府'], '北京', 'beijing', '西城区', 116.3822, 39.9395, 'biz'],
    ['清华大学', ['清华园'], '北京', 'beijing', '海淀区', 116.3204, 40.0020, 'landmark'],
    ['北京大学', ['未名湖'], '北京', 'beijing', '海淀区', 116.3045, 39.9917, 'landmark'],
    ['五道口', ['五道口购物中心'], '北京', 'beijing', '海淀区', 116.3324, 39.9912, 'biz'],
    ['西二旗', ['中关村软件园'], '北京', 'beijing', '海淀区', 116.3001, 40.0525, 'biz'],
    ['上地', ['上地信息产业基地'], '北京', 'beijing', '海淀区', 116.3055, 40.0322, 'biz'],
    ['中关村', ['海淀黄庄', '中关村广场'], '北京', 'beijing', '海淀区', 116.3105, 39.9822, 'biz'],
    ['798艺术区', ['798', '酒仙桥'], '北京', 'beijing', '朝阳区', 116.4892, 39.9830, 'landmark'],
    ['望京', ['望京SOHO'], '北京', 'beijing', '朝阳区', 116.4735, 39.9955, 'biz'],
    ['金融街', ['西单', '复兴门'], '北京', 'beijing', '西城区', 116.3548, 39.9132, 'biz'],
    ['鸟巢', ['国家体育场', '水立方', '奥森', '奥林匹克公园'], '北京', 'beijing', '朝阳区', 116.3901, 39.9916, 'landmark'],
    ['颐和园', ['昆明湖'], '北京', 'beijing', '海淀区', 116.2669, 39.9985, 'landmark'],
    ['北京环球影城', ['环球影城', '环球度假区'], '北京', 'beijing', '通州区', 116.6780, 39.8548, 'landmark'],
    ['首都机场', ['北京首都国际机场', '首都国际机场'], '北京', 'beijing', '顺义区', 116.5975, 40.0799, 'landmark'],
    ['大兴机场', ['北京大兴国际机场', '大兴国际机场'], '北京', 'beijing', '大兴区', 116.4105, 39.5098, 'landmark'],
    ['北京南站', ['北京南火车站'], '北京', 'beijing', '丰台区', 116.3728, 39.8639, 'landmark'],
    ['北京西站', ['北京西火车站'], '北京', 'beijing', '丰台区', 116.3156, 39.8935, 'landmark'],
    ['北京站', ['北京火车站'], '北京', 'beijing', '东城区', 116.4212, 39.9022, 'landmark'],
    ['亦庄', ['北京经开区'], '北京', 'beijing', '大兴区', 116.5005, 39.7942, 'biz'],
    ['东城区', ['东城'], '北京', 'beijing', '东城区', 116.4102, 39.9271, 'district'],
    ['西城区', ['西城'], '北京', 'beijing', '西城区', 116.3597, 39.9110, 'district'],
    ['朝阳区', ['朝阳', '朝阳公园'], '北京', 'beijing', '朝阳区', 116.4370, 39.9202, 'district'],
    ['海淀区', ['海淀', '香山'], '北京', 'beijing', '海淀区', 116.2920, 39.9580, 'district'],
    ['丰台区', ['丰台', '丽泽'], '北京', 'beijing', '丰台区', 116.2808, 39.8572, 'district'],
    ['石景山区', ['石景山'], '北京', 'beijing', '石景山区', 116.2168, 39.9043, 'district'],
    ['通州区', ['通州'], '北京', 'beijing', '通州区', 116.6510, 39.9084, 'district'],
    ['顺义区', ['顺义', '中央别墅区'], '北京', 'beijing', '顺义区', 116.6480, 40.1289, 'district'],
    ['昌平区', ['昌平', '回龙观'], '北京', 'beijing', '昌平区', 116.2250, 40.2194, 'district'],
    ['大兴区', ['大兴'], '北京', 'beijing', '大兴区', 116.3352, 39.7256, 'district'],

    // ---------- 深圳（WGS-84） ----------
    ['深圳湾一号', ['深圳湾1号', '鹏瑞莱佛士'], '深圳', 'shenzhen', '南山区', 113.9430, 22.5174, 'landmark'],
    ['春笋', ['中国华润大厦', '深圳湾万象城'], '深圳', 'shenzhen', '南山区', 113.9447, 22.5180, 'landmark'],
    ['深圳湾', ['深圳湾公园', '后海'], '深圳', 'shenzhen', '南山区', 113.9448, 22.5202, 'biz'],
    ['腾讯大厦', ['腾讯滨海大厦'], '深圳', 'shenzhen', '南山区', 113.9293, 22.5425, 'landmark'],
    ['科技园', ['粤海街道', '高新园', '海岸城'], '深圳', 'shenzhen', '南山区', 113.9395, 22.5432, 'biz'],
    ['前海', ['蛇口', '海上世界', '太子湾'], '深圳', 'shenzhen', '南山区', 113.8915, 22.5238, 'biz'],
    ['世界之窗', ['益田假日广场'], '深圳', 'shenzhen', '南山区', 113.9686, 22.5393, 'landmark'],
    ['华侨城', ['香蜜湖', '欢乐海岸'], '深圳', 'shenzhen', '南山区', 113.9810, 22.5392, 'biz'],
    ['平安金融中心', ['深圳平安金融中心'], '深圳', 'shenzhen', '福田区', 114.0504, 22.5361, 'landmark'],
    ['福田CBD', ['购物公园', '市民中心', '车公庙'], '深圳', 'shenzhen', '福田区', 114.0508, 22.5362, 'biz'],
    ['大梅沙', ['大梅沙海滨公园'], '深圳', 'shenzhen', '盐田区', 114.3036, 22.5985, 'landmark'],
    ['宝安机场', ['深圳宝安国际机场'], '深圳', 'shenzhen', '宝安区', 113.8108, 22.6393, 'landmark'],
    ['深圳北站', ['深圳北高铁站'], '深圳', 'shenzhen', '龙华区', 114.0241, 22.6122, 'landmark'],
    ['南山区', ['南山'], '深圳', 'shenzhen', '南山区', 113.9254, 22.5360, 'district'],
    ['福田区', ['福田'], '深圳', 'shenzhen', '福田区', 114.0500, 22.5242, 'district'],
    ['罗湖区', ['罗湖', '东门', '万象城罗湖'], '深圳', 'shenzhen', '罗湖区', 114.1267, 22.5511, 'district'],
    ['宝安区', ['宝安', '宝安中心'], '深圳', 'shenzhen', '宝安区', 113.8781, 22.5564, 'district'],
    ['龙华区', ['龙华'], '深圳', 'shenzhen', '龙华区', 114.0393, 22.6994, 'district'],
    ['龙岗区', ['龙岗'], '深圳', 'shenzhen', '龙岗区', 114.2419, 22.7237, 'district'],
    ['盐田区', ['盐田'], '深圳', 'shenzhen', '盐田区', 114.2318, 22.5597, 'district'],

    // ---------- 广州（WGS-84） ----------
    ['广州塔', ['小蛮腰'], '广州', 'guangzhou', '海珠区', 113.3191, 23.1090, 'landmark'],
    ['珠江新城', ['花城广场', '太古汇广州', '天环', '猎德'], '广州', 'guangzhou', '天河区', 113.3195, 23.1220, 'biz'],
    ['琶洲', ['广交会'], '广州', 'guangzhou', '海珠区', 113.3572, 23.1033, 'biz'],
    ['白云机场', ['广州白云国际机场'], '广州', 'guangzhou', '白云区', 113.2988, 23.3924, 'landmark'],
    ['广州南站', ['广州南高铁站'], '广州', 'guangzhou', '番禺区', 113.2640, 22.9912, 'landmark'],
    ['天河区', ['天河', '体育西路'], '广州', 'guangzhou', '天河区', 113.3561, 23.1271, 'district'],
    ['越秀区', ['越秀', '北京路', '东山口'], '广州', 'guangzhou', '越秀区', 113.2615, 23.1315, 'district'],
    ['海珠区', ['海珠'], '广州', 'guangzhou', '海珠区', 113.3121, 23.0862, 'district'],
    ['荔湾区', ['荔湾', '沙面', '上下九'], '广州', 'guangzhou', '荔湾区', 113.2390, 23.1284, 'district'],
    ['番禺区', ['番禺', '长隆'], '广州', 'guangzhou', '番禺区', 113.3789, 22.9402, 'district'],
    ['白云区', ['白云'], '广州', 'guangzhou', '白云区', 113.2679, 23.1604, 'district'],
    ['黄埔区广州', ['广州黄埔', '科学城'], '广州', 'guangzhou', '黄埔区', 113.4544, 23.1089, 'district'],

    // ---------- 杭州（WGS-84） ----------
    ['雷峰塔', ['南屏晚钟'], '杭州', 'hangzhou', '西湖区', 120.1441, 30.2335, 'landmark'],
    ['武林广场', ['杭州大厦', '武林银泰'], '杭州', 'hangzhou', '拱墅区', 120.1586, 30.2738, 'landmark'],
    ['西湖', ['湖滨', '断桥', '湖滨银泰'], '杭州', 'hangzhou', '西湖区', 120.1490, 30.2570, 'biz'],
    ['钱江新城', ['万象城杭州', '市民中心杭州', '日月同辉'], '杭州', 'hangzhou', '上城区', 120.2070, 30.2490, 'biz'],
    ['阿里巴巴西溪', ['西溪园区'], '杭州', 'hangzhou', '余杭区', 120.0226, 30.2817, 'landmark'],
    ['未来科技城', ['欧美金融城'], '杭州', 'hangzhou', '余杭区', 120.0110, 30.2810, 'biz'],
    ['奥体', ['莲花碗', '钱江世纪城'], '杭州', 'hangzhou', '萧山区', 120.2280, 30.2345, 'biz'],
    ['杭州东站', ['杭州东高铁站'], '杭州', 'hangzhou', '上城区', 120.2082, 30.2932, 'landmark'],
    ['上城区', ['上城'], '杭州', 'hangzhou', '上城区', 120.1648, 30.2451, 'district'],
    ['拱墅区', ['拱墅', '武林'], '杭州', 'hangzhou', '拱墅区', 120.1374, 30.3215, 'district'],
    ['西湖区', ['西湖区'], '杭州', 'hangzhou', '西湖区', 120.1253, 30.2620, 'district'],
    ['滨江区', ['滨江'], '杭州', 'hangzhou', '滨江区', 120.2074, 30.2109, 'district'],
    ['余杭区', ['余杭'], '杭州', 'hangzhou', '余杭区', 120.2949, 30.4213, 'district'],
    ['萧山区', ['萧山'], '杭州', 'hangzhou', '萧山区', 120.2600, 30.1876, 'district'],

    // ---------- 成都 & 重庆（WGS-84） ----------
    ['远洋太古里', ['成都太古里', '太古里', '春熙路', '成都IFS', 'IFS'], '成都', 'chengdu', '锦江区', 104.0782, 30.6537, 'biz'],
    ['金融城', ['交子大道', '双子塔成都', '环球中心'], '成都', 'chengdu', '高新区', 104.0642, 30.5812, 'biz'],
    ['宽窄巷子', ['宽窄巷'], '成都', 'chengdu', '青羊区', 104.0508, 30.6658, 'landmark'],
    ['武侯祠', ['锦里', '玉林路'], '成都', 'chengdu', '武侯区', 104.0457, 30.6480, 'landmark'],
    ['锦江区', ['锦江'], '成都', 'chengdu', '锦江区', 104.0810, 30.6585, 'district'],
    ['青羊区', ['青羊'], '成都', 'chengdu', '青羊区', 104.0590, 30.6763, 'district'],
    ['武侯区', ['武侯'], '成都', 'chengdu', '武侯区', 104.0405, 30.6447, 'district'],
    ['高新区成都', ['成都高新', '天府软件园'], '成都', 'chengdu', '高新区', 104.0623, 30.5909, 'district'],
    ['成华区', ['成华', '东郊记忆'], '成都', 'chengdu', '成华区', 104.0994, 30.6623, 'district'],
    ['天府新区', ['兴隆湖', '麓湖'], '成都', 'chengdu', '天府新区', 104.0725, 30.4474, 'district'],
    ['解放碑', ['洪崖洞', '来福士重庆', '朝天门'], '重庆', 'chongqing', '渝中区', 106.5738, 29.5600, 'biz'],
    ['观音桥', ['北城天街', '江北嘴'], '重庆', 'chongqing', '江北区', 106.5301, 29.5786, 'biz'],
    ['渝中区', ['渝中'], '重庆', 'chongqing', '渝中区', 106.5655, 29.5555, 'district'],
    ['江北区', ['江北'], '重庆', 'chongqing', '江北区', 106.5709, 29.6094, 'district'],
    ['南岸区', ['南岸', '南滨路'], '重庆', 'chongqing', '南岸区', 106.5601, 29.5259, 'district'],
    ['渝北区', ['渝北', '照母山'], '重庆', 'chongqing', '渝北区', 106.6273, 29.7210, 'district'],

    // ---------- 南京 / 武汉 / 苏州 / 西安 / 太原 / 天津 / 青岛 / 厦门 / 长沙 / 郑州 / 福州 / 三亚 ----------
    ['新街口', ['德基广场', '南京新街口'], '南京', null, '秦淮区', 118.7790, 32.0439, 'biz'],
    ['夫子庙', ['秦淮河', '老门东'], '南京', null, '秦淮区', 118.7841, 32.0230, 'biz'],
    ['河西', ['河西新城', '元通', '南京奥体'], '南京', null, '建邺区', 118.7194, 32.0016, 'biz'],
    ['鼓楼区', ['南京鼓楼', '鼓楼', '湖南路', '南京大学'], '南京', null, '鼓楼区', 118.7646, 32.0684, 'district'],
    ['玄武区', ['玄武', '玄武湖', '紫金山'], '南京', null, '玄武区', 118.7926, 32.0507, 'district'],
    ['秦淮区', ['秦淮'], '南京', null, '秦淮区', 118.7895, 32.0412, 'district'],
    ['建邺区', ['建邺'], '南京', null, '建邺区', 118.7265, 32.0058, 'district'],
    ['江宁区', ['江宁', '百家湖'], '南京', null, '江宁区', 118.8349, 31.9547, 'district'],
    ['栖霞区', ['栖霞', '仙林'], '南京', null, '栖霞区', 118.9040, 32.0983, 'district'],

    ['楚河汉街', ['汉街', '东湖', '武汉大学', '街道口'], '武汉', null, '武昌区', 114.3320, 30.5588, 'biz'],
    ['江汉路', ['汉口江滩', '武广', '恒隆武汉'], '武汉', null, '江汉区', 114.2840, 30.5831, 'biz'],
    ['光谷', ['光谷广场', '光谷步行街', '东湖高新'], '武汉', null, '洪山区', 114.3950, 30.5078, 'biz'],
    ['武昌区', ['武昌', '黄鹤楼'], '武汉', null, '武昌区', 114.3104, 30.5562, 'district'],
    ['江汉区', ['江汉'], '武汉', null, '江汉区', 114.2654, 30.6038, 'district'],
    ['江岸区', ['江岸'], '武汉', null, '江岸区', 114.3039, 30.6021, 'district'],
    ['洪山区', ['洪山'], '武汉', null, '洪山区', 114.3383, 30.5022, 'district'],
    ['汉阳区', ['汉阳'], '武汉', null, '汉阳区', 114.2130, 30.5565, 'district'],

    ['金鸡湖', ['东方之门', '苏州中心', '李公堤', '园区'], '苏州', null, '工业园区', 120.6800, 31.3190, 'biz'],
    ['工业园区', ['苏州工业园区', '苏州园区'], '苏州', null, '工业园区', 120.7160, 31.3287, 'district'],
    ['姑苏区', ['姑苏', '观前街', '平江路', '拙政园'], '苏州', null, '姑苏区', 120.6151, 31.3202, 'district'],
    ['虎丘区', ['苏州高新区', '狮山'], '苏州', null, '虎丘区', 120.5689, 31.2975, 'district'],

    ['大唐不夜城', ['大雁塔', '曲江', '小寨'], '西安', null, '雁塔区', 108.9595, 34.2140, 'biz'],
    ['雁塔区', ['雁塔'], '西安', null, '雁塔区', 108.9439, 34.2240, 'district'],
    ['碑林区', ['碑林', '钟楼', '回民街'], '西安', null, '碑林区', 108.9423, 34.2555, 'district'],
    ['莲湖区', ['莲湖'], '西安', null, '莲湖区', 108.9354, 34.2686, 'district'],
    ['未央区', ['未央'], '西安', null, '未央区', 108.9421, 34.2944, 'district'],

    ['太原南站', ['太原南高铁站'], '太原', null, '小店区', 112.6057, 37.7935, 'landmark'],
    ['长风商务区', ['长风街', '太原万象城'], '太原', null, '万柏林区', 112.5320, 37.8135, 'biz'],
    ['小店区', ['小店'], '太原', null, '小店区', 112.5656, 37.7364, 'district'],
    ['迎泽区', ['迎泽', '柳巷'], '太原', null, '迎泽区', 112.5588, 37.8634, 'district'],

    ['和平区天津', ['天津和平', '五大道', '滨江道', '小白楼'], '天津', null, '和平区', 117.2085, 39.1162, 'district'],
    ['河西区', ['天津河西'], '天津', null, '河西区', 117.2172, 39.1085, 'district'],
    ['南开区', ['南开', '南开大学'], '天津', null, '南开区', 117.1446, 39.1372, 'district'],
    ['滨海新区', ['滨海', '塘沽'], '天津', null, '滨海新区', 117.6920, 39.0256, 'district'],

    ['五四广场', ['奥帆中心', '市南', '市南区', '八大关', '栈桥'], '青岛', null, '市南区', 120.3745, 36.0630, 'district'],
    ['崂山区', ['崂山', '石老人'], '青岛', null, '崂山区', 120.4632, 36.1067, 'district'],
    ['思明区', ['思明', '中山路厦门', '鼓浪屿', '环岛路'], '厦门', null, '思明区', 118.0770, 24.4480, 'district'],
    ['湖里区', ['湖里'], '厦门', null, '湖里区', 118.1409, 24.5151, 'district'],
    ['五一广场', ['IFS长沙', '橘子洲', '太平老街', '岳麓山'], '长沙', null, '芙蓉区', 112.9712, 28.1982, 'biz'],
    ['芙蓉区', ['芙蓉'], '长沙', null, '芙蓉区', 113.0265, 28.1871, 'district'],
    ['岳麓区', ['岳麓', '梅溪湖'], '长沙', null, '岳麓区', 112.9260, 28.2378, 'district'],
    ['天心区', ['天心'], '长沙', null, '天心区', 112.9846, 28.1154, 'district'],
    ['郑东新区', ['大玉米', '千玺广场'], '郑州', null, '金水区', 113.7265, 34.7735, 'biz'],
    ['金水区', ['金水'], '郑州', null, '金水区', 113.6546, 34.8012, 'district'],
    ['三坊七巷', ['福州鼓楼', '台江'], '福州', null, '鼓楼区', 119.2925, 26.0850, 'biz'],
    ['亚龙湾', ['海棠湾', '三亚湾', '鹿回头'], '三亚', 'sanya', '吉阳区', 109.6350, 18.2020, 'biz'],

    // ---------- 港澳台（天然 WGS-84） ----------
    ['中环', ['兰桂坊', '置地广场', 'IFC香港', '金钟'], '香港', 'hongkong', '中西区', 114.1588, 22.2819, 'biz'],
    ['尖沙咀', ['维多利亚港', '海港城', 'K11香港', '半岛酒店'], '香港', 'hongkong', '油尖旺区', 114.1722, 22.2988, 'biz'],
    ['铜锣湾', ['时代广场香港', '湾仔'], '香港', 'hongkong', '湾仔区', 114.1849, 22.2800, 'biz'],
    ['太平山', ['山顶', '半山', '浅水湾', '深水湾'], '香港', 'hongkong', '中西区', 114.1455, 22.2759, 'biz'],
    ['旺角', ['九龙', '油麻地'], '香港', 'hongkong', '油尖旺区', 114.1694, 22.3193, 'district'],
    ['路氹', ['路氹城', '威尼斯人', '永利皇宫', '银河澳门', '新葡京'], '澳门', 'macau', '路氹城', 113.5625, 22.1480, 'biz'],
    ['信义区', ['台北101', '信义计划区'], '台北', null, '信义区', 121.5645, 25.0330, 'district'],
    ['大安区', ['大安', '东区台北'], '台北', null, '大安区', 121.5435, 25.0265, 'district'],

    // ---------- 海外核心都市热门城区与独立地标（WGS-84） ----------
    ['银座', ['银座六丁目', 'GINZA SIX', '筑地', '丸之内'], '东京', 'tokyo', '中央区', 139.7665, 35.6717, 'biz'],
    ['表参道', ['原宿', '青山'], '东京', 'tokyo', '涩谷区', 139.7126, 35.6652, 'biz'],
    ['涩谷', ['涩谷区', '道玄坂', '代官山'], '东京', 'tokyo', '涩谷区', 139.7016, 35.6595, 'district'],
    ['新宿', ['新宿区', '歌舞伎町', '伊势丹新宿'], '东京', 'tokyo', '新宿区', 139.7034, 35.6938, 'district'],
    ['东京塔', ['芝公园'], '东京', 'tokyo', '港区', 139.7454, 35.6586, 'landmark'],
    ['六本木', ['麻布', '麻布十番', '赤坂', '东京港区', '港区东京'], '东京', 'tokyo', '港区', 139.7314, 35.6628, 'biz'],
    ['台场', ['御台场'], '东京', 'tokyo', '港区', 139.7753, 35.6272, 'biz'],
    ['秋叶原', ['秋叶原电器街'], '东京', 'tokyo', '千代田区', 139.7731, 35.6984, 'landmark'],
    ['千代田区', ['千代田', '皇居'], '东京', 'tokyo', '千代田区', 139.7536, 35.6940, 'district'],
    ['心斋桥', ['道顿堀', '难波', '梅田'], '大阪', 'osaka', '中央区', 135.5013, 34.6723, 'biz'],
    ['祇园', ['清水寺', '岚山', '花见小路'], '京都', 'kyoto', '东山区', 135.7751, 35.0037, 'biz'],
    ['江南区', ['江南', '清潭洞', '狎鸥亭', '新沙洞', '三成洞'], '首尔', 'seoul', '江南区', 127.0475, 37.5172, 'district'],
    ['汉南洞', ['梨泰院', '龙山区', '南山塔'], '首尔', 'seoul', '龙山区', 127.0025, 37.5345, 'biz'],
    ['圣水洞', ['圣水', '首尔林'], '首尔', 'seoul', '城东区', 127.0560, 37.5445, 'biz'],
    ['明洞', ['弘大', '景福宫'], '首尔', 'seoul', '中区', 126.9855, 37.5636, 'biz'],
    ['滨海湾', ['金沙酒店', '鱼尾狮', '滨海湾花园'], '新加坡', 'singapore', '滨海湾', 103.8602, 1.2834, 'biz'],
    ['乌节路', ['乌节', '克拉码头', '武吉知马'], '新加坡', 'singapore', '乌节区', 103.8318, 1.3048, 'biz'],
    ['圣淘沙', ['圣淘沙湾'], '新加坡', 'singapore', '圣淘沙', 103.8275, 1.2494, 'biz'],
    ['时代广场', ['时报广场'], '纽约', 'newyork', '曼哈顿', -73.9855, 40.7580, 'landmark'],
    ['中央公园', ['上东区'], '纽约', 'newyork', '曼哈顿', -73.9654, 40.7829, 'landmark'],
    ['曼哈顿', ['中城', '第五大道', '亿万富豪街'], '纽约', 'newyork', '曼哈顿', -73.9742, 40.7614, 'district'],
    ['苏豪区', ['SoHo', '翠贝卡', '下曼哈顿'], '纽约', 'newyork', '曼哈顿', -74.0005, 40.7233, 'biz'],
    ['华尔街', ['金融区纽约', '世贸中心'], '纽约', 'newyork', '曼哈顿', -74.0113, 40.7069, 'biz'],
    ['布鲁克林', ['威廉斯堡', 'DUMBO'], '纽约', 'newyork', '布鲁克林', -73.9625, 40.6892, 'district'],
    ['比弗利山庄', ['罗迪欧大道', '好莱坞', '圣莫尼卡', '马里布'], '洛杉矶', 'losangeles', '比弗利山', -118.4004, 34.0736, 'district'],
    ['硅谷', ['帕洛阿尔托', '库比蒂诺', '渔人码头'], '旧金山', 'sanfrancisco', '硅谷', -122.1430, 37.4419, 'district'],
    ['埃菲尔铁塔', ['巴黎铁塔', '战神广场'], '巴黎', 'paris', '巴黎第七区', 2.2945, 48.8584, 'landmark'],
    ['凯旋门', ['戴高乐广场'], '巴黎', 'paris', '巴黎第八区', 2.2950, 48.8738, 'landmark'],
    ['卢浮宫', ['杜乐丽花园'], '巴黎', 'paris', '巴黎第一区', 2.3376, 48.8606, 'landmark'],
    ['香榭丽舍', ['香榭丽舍大道', '蒙田大道', '第8区', '第16区'], '巴黎', 'paris', '巴黎第八区', 2.3075, 48.8698, 'biz'],
    ['旺多姆广场', ['玛黑区', '左岸', '拉丁区', '歌剧院巴黎'], '巴黎', 'paris', '巴黎第一区', 2.3294, 48.8675, 'biz'],
    ['梅菲尔', ['骑士桥', '哈罗德', '肯辛顿', '海德公园', '邦德街'], '伦敦', 'london', '威斯敏斯特', -0.1478, 51.5095, 'biz'],
    ['伦敦金融城', ['金丝雀码头', '碎片大厦', '伦敦塔桥'], '伦敦', 'london', '金融城', -0.0910, 51.5135, 'biz'],
    ['迪拜市中心', ['哈利法塔', '迪拜购物中心'], '迪拜', 'dubai', '迪拜市中心', 55.2744, 25.1972, 'biz'],
    ['朱美拉棕榈岛', ['棕榈岛', '亚特兰蒂斯迪拜', '帆船酒店'], '迪拜', 'dubai', '棕榈岛', 55.1390, 25.1124, 'biz'],
    ['迪拜码头', ['Marina', 'JBR'], '迪拜', 'dubai', '迪拜码头', 55.1403, 25.0805, 'biz']
  ];

  // ==================== 2. 扩展离线城市表（覆盖中国主要地级市/省会及热门国际都市，WGS-84） ====================
  var EXTRA_CITIES = [
    ['南京', 118.7918, 32.0624], ['武汉', 114.2999, 30.5954], ['苏州', 120.5808, 31.3011],
    ['西安', 108.9351, 34.3431], ['天津', 117.1949, 39.0832], ['青岛', 120.3766, 36.0666],
    ['厦门', 118.0841, 24.4824], ['长沙', 112.9335, 28.2309], ['郑州', 113.6193, 34.7476],
    ['合肥', 117.2220, 31.8226], ['宁波', 121.5394, 29.8705], ['无锡', 120.3074, 31.4934],
    ['大连', 121.6085, 38.9130], ['沈阳', 123.4250, 41.8042], ['济南', 117.1141, 36.6507],
    ['福州', 119.2915, 26.0770], ['昆明', 102.8300, 24.8825], ['哈尔滨', 126.5280, 45.8020],
    ['长春', 125.3170, 43.8155], ['石家庄', 114.5088, 38.0420], ['太原', 112.5430, 37.8698],
    ['南昌', 115.8530, 28.6852], ['贵阳', 106.6268, 26.6502], ['南宁', 108.3625, 22.8195],
    ['海口', 110.1948, 20.0468], ['兰州', 103.8300, 36.0622], ['乌鲁木齐', 87.6120, 43.8256],
    ['银川', 106.2255, 38.4870], ['西宁', 101.7735, 36.6175], ['呼和浩特', 111.7435, 40.8415],
    ['拉萨', 91.1700, 29.6540], ['珠海', 113.5718, 22.2734], ['佛山', 113.1162, 23.0240],
    ['东莞', 113.7468, 23.0234], ['惠州', 114.4118, 23.1145], ['中山', 113.3878, 22.5203],
    ['汕头', 116.6770, 23.3568], ['温州', 120.6948, 27.9965], ['嘉兴', 120.7510, 30.7483],
    ['绍兴', 120.5757, 30.0320], ['金华', 119.6428, 29.0813], ['台州', 121.4162, 28.6586],
    ['常州', 119.9695, 31.8134], ['南通', 120.8898, 31.9824], ['扬州', 119.4080, 32.3963],
    ['徐州', 117.2785, 34.2068], ['烟台', 121.4418, 37.4630], ['威海', 122.1144, 37.5125],
    ['泉州', 118.6705, 24.8768], ['漳州', 117.6420, 24.5156], ['洛阳', 112.4485, 34.6207],
    ['宜昌', 111.2815, 30.6943], ['桂林', 110.2855, 25.2760], ['丽江', 100.2255, 26.8570],
    ['大理', 100.2652, 25.6085], ['西双版纳', 100.7955, 22.0100], ['景德镇', 117.1734, 29.2710],
    ['黄山', 118.3328, 29.7170], ['张家界', 110.4745, 29.1195], ['秦皇岛', 119.5945, 39.9345],
    ['保定', 115.4588, 38.8728], ['唐山', 118.1742, 39.6298], ['廊坊', 116.6778, 39.5370],
    ['绵阳', 104.6765, 31.4698], ['乐山', 103.7630, 29.5545], ['遵义', 106.9240, 27.7282],
    ['台北', 121.5654, 25.0330], ['高雄', 120.3014, 22.6273], ['台中', 120.6736, 24.1477],
    ['曼谷', 100.5018, 13.7563], ['吉隆坡', 101.6869, 3.1390], ['普吉岛', 98.3923, 7.8804],
    ['巴厘岛', 115.1889, -8.4095], ['墨尔本', 144.9631, -37.8136], ['奥克兰', 174.7633, -36.8485],
    ['温哥华', -123.1207, 49.2827], ['多伦多', -79.3832, 43.6532], ['西雅图', -122.3321, 47.6062],
    ['芝加哥', -87.6298, 41.8781], ['迈阿密', -80.1918, 25.7617], ['波士顿', -71.0589, 42.3601],
    ['拉斯维加斯', -115.1398, 36.1699], ['柏林', 13.4050, 52.5200], ['慕尼黑', 11.5820, 48.1351],
    ['法兰克福', 8.6821, 50.1109], ['罗马', 12.4964, 41.9028], ['威尼斯', 12.3155, 45.4408],
    ['佛罗伦萨', 11.2558, 43.7696], ['巴塞罗那', 2.1734, 41.3851], ['马德里', -3.7038, 40.4168],
    ['阿姆斯特丹', 4.9041, 52.3676], ['维也纳', 16.3738, 48.2082], ['布拉格', 14.4378, 50.0755],
    ['莫斯科', 37.6173, 55.7558], ['伊斯坦布尔', 28.9784, 41.0082], ['开罗', 31.2357, 30.0444]
  ];

  // 常见纯室内/车载细分词（不会破坏“华尔道夫酒店”“星巴克咖啡馆”等具名建筑本体）
  var INDOOR_NOISE_RE = /(主卧|次卧|卧室|客厅|浴室|卫生间|书房|阳台|露台|天台|厨房|衣帽间|地下室|电梯间|电梯|走廊|楼梯|车库|地下车库|后座|副驾|驾驶座|车内|迈巴赫|劳斯莱斯|宾利|法拉利|保时捷|库里南|商务车|房车|游艇甲板|游艇内舱|私人飞机|机舱|头等舱|总统套房|行政套房|豪华套房|套房|客房|房间|包厢|包间|雅间|VIP包厢|贵宾室|休息室|会议室|总裁办公室|董事长办公室|办公室|大厅|大堂|前台|泳池边|更衣室|试衣间|化妆间|诊疗室|病房|酒吧卡座|卡座|候车厅|候机厅|候机室|登机口|站台|月台|落地窗旁|窗边|窗前|靠窗|家中|家里|床上|沙发上|别墅内|庄园内|公寓内|出租屋|顶层复式|复式)/g;

  // 仅当整段都是“无专名的泛称场所”时才判定为纯室内模糊场所
  var BARE_GENERIC_VENUE_RE = /^(?:某|一家|一间|附近|街边|楼下|公司|私人|高级|豪华|顶层|二楼|三楼|一楼|负一楼|地下|室内|露天|网红)?(?:咖啡馆|咖啡厅|茶室|酒吧|餐厅|私房菜|会所|酒店|饭店|宾馆|商场|写字楼|大厦|公司|公寓|别墅|庄园|出租屋|医院|学校|公园|超市|电影院|书店|健身房|理发店|美容院|车里|路上|街上|街角|门口|门前|楼下|楼顶)$/i;

  // 真实地理/建筑/POI 后缀（覆盖路名门牌、商厦、酒店、住宅、场馆、医院学校、交通枢纽及英文地名）
  var GEO_VENUE_SUFFIX_RE = /(省|市|区|县|镇|乡|街道|街|路|大道|大街|胡同|弄|巷|广场|公园|中心|大厦|大楼|写字楼|酒店|饭店|宾馆|民宿|客栈|公馆|公寓|小区|家园|花苑|花园|名邸|华府|壹号|一号|官邸|庄园|别墅|山庄|度假村|机场|高铁站|火车站|地铁站|车站|站|码头|口岸|大学|学院|中学|小学|高中|医院|诊所|博物馆|美术馆|图书馆|书店|体育馆|体育场|剧场|剧院|影城|影院|会展|景区|景点|天地|太古里|太古汇|万象城|万象天地|万达|银泰|大悦城|来福士|恒隆|嘉里|国金|环贸|新世界|百货|商厦|商城|市场|夜市|会所|咖啡馆|咖啡厅|餐厅|寺|庙|塔|宫|殿|楼|阁|馆|厅|院|里|湾|岛|山|湖|桥|港|城|园|坊|屯|村|Plaza|Street|Road|Ave|Avenue|Blvd|Station|Hotel|Park|Tower|District|Bay|Beach|Mall|Center|Centre|Square|Building|Airport|Museum|University)/i;

  // 显式路名/门牌号或细粒度实体建筑判定（用于解锁精选地标/商圈之后的建筑屋顶级二次联网精定位）
  var ROAD_NUMBER_RE = /[\u4e00-\u9fa5]{1,8}(?:路|大道|大街|街|巷|弄|胡同)\s*\d{1,5}号?/;
  var FINER_ENTITY_RE = /(?:路\d+号?|大道\d+号?|街\d+号?|号院|酒店|饭店|宾馆|大厦|大楼|广场|中心|公馆|公寓|小区|花园|花苑|名邸|华府|壹号|一号|庄园|别墅|万象城|万象天地|太古里|太古汇|来福士|恒隆|嘉里|大悦城|万达|百货|商厦|商城|市场|医院|大学|学院|中学|小学|机场|高铁站|火车站|地铁站|南站|北站|东站|西站|博物馆|美术馆|剧院|剧场|体育馆|公园|书店|咖啡馆|咖啡厅|餐厅|会所|有限公司|科技园|产业园|软件园|商务区|步行街|街道|路|大道|街|桥|码头|Tower|Hotel|Plaza|Mall|Station|Airport|Building|Road|Street)/i;

  // 常见占位无效位置词（绝不触发联网地理编码，防止像“未知区域”误飞汕头澄海小路）
  var PLACEHOLDER_LOC_RE = /^(?:未知|未明确|暂未|待定|暂无|无|不详|秘密|神秘|某处|随机|探测中|加载中|未填写|未设定|默认|N\/A|unknown|none|--+|—+)(?:区域|地点|位置|地方|空间|场景|地址|城区|街道)?$/i;

  // 正文非当前位置过滤词（回忆/老家/计划/他人/通话等，绝不误当作主角当前所在地）
  var PROSE_NON_CURRENT_RE = /(曾经|以前|当年|老家|出身|籍贯|想去|打算去|准备去|计划去|明天去|改天去|以后去|将要|飞往|回忆起|想起|听说|新闻里|报道|电话那头|视频里|远在|千里之外|隔着屏幕|发来定位|发来地址|下次去|原本在|从前在)/;
  var PROSE_CURRENT_OVERRIDE_RE = /(如今已|已经抵达|刚刚来到|刚刚停在|此刻正|现在就在|此时正|已经来到|已经走进|已经步入|正站在|正坐在|车子停在|车停在)/;

  function isPlaceholderLocation(s) {
    var t = normalizeText(s);
    if (!t) return true;
    return PLACEHOLDER_LOC_RE.test(t);
  }

  var DEFAULT_PROVISIONAL = {
    lon: 121.4846,
    lat: 31.2411,
    zoom: 16.5,
    radiusKm: 0.18,
    granularity: 'provisional',
    source: 'provisional_default',
    cityId: 'shanghai',
    placeId: 'spot_bund',
    cityName: '上海',
    districtName: '黄浦区',
    displayLabel: '上海·黄浦区（暂定）',
    rawText: '',
    indoorScene: '',
    needsGeocode: false,
    geocodeQuery: '',
    geocodeQueries: [],
    targetTokens: [],
    fusionSource: '',
    fusionDetail: ''
  };

  function haversineKm(lon1, lat1, lon2, lat2) {
    var rad = Math.PI / 180;
    var dLat = (lat2 - lat1) * rad;
    var dLon = (lon2 - lon1) * rad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function zoomForGranularity(g) {
    if (g === 'building' || g === 'point_address') return 17.2;
    if (g === 'landmark' || g === 'place' || g === 'biz') return 16.7;
    if (g === 'street') return 16.8;
    if (g === 'district' || g === 'provisional' || g === 'anchored') return 16.5;
    if (g === 'city') return 15.6;
    return 16.5;
  }

  function radiusForGranularity(g) {
    if (g === 'building' || g === 'point_address') return 0.06;
    if (g === 'street') return 0.10;
    if (g === 'landmark' || g === 'place' || g === 'biz') return 0.13;
    if (g === 'district' || g === 'provisional' || g === 'anchored') return 0.18;
    if (g === 'city') return 0.32;
    return 0.18;
  }

  function normalizeText(s) {
    return String(s || '').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function stripDecor(s) {
    return normalizeText(s)
      .replace(/[（(][^（）()]{0,40}[）)]/g, ' ')
      .replace(/[【\[][^【\]\[]{0,30}[】\]]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // 解析显式经纬度坐标（如 "31.2358, 121.4865" 或 "东经121.4865 北纬31.2358"）
  function parseExplicitCoords(rawText) {
    var txt = normalizeText(rawText);
    if (!txt) return null;
    var mZh = txt.match(/([东西])经\s*([+-]?\d{1,3}\.\d{3,7})[\s,，°度]*([南北])纬\s*([+-]?\d{1,2}\.\d{3,7})/) ||
      txt.match(/([南北])纬\s*([+-]?\d{1,2}\.\d{3,7})[\s,，°度]*([东西])经\s*([+-]?\d{1,3}\.\d{3,7})/);
    if (mZh) {
      var lonZh, latZh;
      if (mZh[1] === '东' || mZh[1] === '西') {
        lonZh = Number(mZh[2]) * (mZh[1] === '西' ? -1 : 1);
        latZh = Number(mZh[4]) * (mZh[3] === '南' ? -1 : 1);
      } else {
        latZh = Number(mZh[2]) * (mZh[1] === '南' ? -1 : 1);
        lonZh = Number(mZh[4]) * (mZh[3] === '西' ? -1 : 1);
      }
      if (isFinite(lonZh) && isFinite(latZh) && Math.abs(latZh) <= 85 && Math.abs(lonZh) <= 180) {
        return { lon: lonZh, lat: latZh };
      }
    }
    var mNum = txt.match(/(?:^|[\s(（@：:])([+-]?\d{1,3}\.\d{4,7})\s*[,，]\s*([+-]?\d{1,3}\.\d{4,7})(?:$|[\s)）])/);
    if (mNum) {
      var a = Number(mNum[1]), b = Number(mNum[2]);
      if (isFinite(a) && isFinite(b)) {
        // 自动区分 (lat, lon) 与 (lon, lat)：若第一个绝对值 > 90 则必为 lon；否则在东亚范围 [70..145] 判为 lon
        var lon, lat;
        if (Math.abs(a) > 90 && Math.abs(b) <= 85) { lon = a; lat = b; }
        else if (Math.abs(b) > 90 && Math.abs(a) <= 85) { lat = a; lon = b; }
        else if (a >= 70 && a <= 145 && b >= 0 && b <= 60) { lon = a; lat = b; }
        else if (b >= 70 && b <= 145 && a >= 0 && a <= 60) { lat = a; lon = b; }
        else if (Math.abs(a) <= 85 && Math.abs(b) <= 180) { lat = a; lon = b; }
        if (isFinite(lon) && isFinite(lat) && Math.abs(lat) <= 85 && Math.abs(lon) <= 180) {
          return { lon: lon, lat: lat };
        }
      }
    }
    return null;
  }

  // 道路/公园/社区后缀：防止“中山东一路”“南京西路”“北京东路”“厦门路”“福州路”被误判成中山市/南京市/北京市/厦门市/福州市！
  var CITY_AS_ROAD_FOLLOW_RE = /^(?:[东西南北中]?(?:[一二三四五六七八九十\d]?路|大道|大街|街|巷|弄|胡同|桥|立交|高架|隧道|公园|新村|小区|社区|小学|中学|里|弄|码头))/;

  // 把无空格中文长地址合理拆分为空格分词（极大提升 Nominatim / ArcGIS 命中率）
  function segmentChineseAddress(str) {
    var s = normalizeText(str);
    if (!s) return '';
    return s
      .replace(/([\u4e00-\u9fa5]{2,5}(?:省|自治区|特别行政区))(?=[\u4e00-\u9fa5])/g, '$1 ')
      .replace(/([\u4e00-\u9fa5]{2,5}市)(?=[\u4e00-\u9fa5])/g, '$1 ')
      .replace(/([\u4e00-\u9fa5]{2,5}(?:新区|区|县|旗))(?=[\u4e00-\u9fa5])/g, '$1 ')
      .replace(/([\u4e00-\u9fa5]{1,8}(?:大道|大街|路|街|巷|弄|胡同)\d{1,5}号?)(?=[\u4e00-\u9fa5A-Za-z])/g, '$1 ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // 提取室内/车载后缀与脱敏纯地理查询词（绝不误删具名建筑本体）
  function extractCleanGeoQuery(rawText, hintCityName) {
    var raw = normalizeText(rawText);
    if (isPlaceholderLocation(raw)) {
      return { cleanGeo: '', indoorScene: '', isPureIndoor: false, segs: [] };
    }
    var cleaned = stripDecor(raw);
    var indoorMatches = cleaned.match(INDOOR_NOISE_RE) || [];
    var indoorScene = indoorMatches.length ? indoorMatches.slice(-2).join('·') : '';

    var segs = cleaned.split(/[·•｜|\/／\-—–,，、\s]+/).map(function (x) { return x.trim(); }).filter(Boolean);
    var geoSegs = [];
    for (var i = 0; i < segs.length; i++) {
      var seg = segs[i];
      if (BARE_GENERIC_VENUE_RE.test(seg)) {
        if (!indoorScene) indoorScene = seg;
        continue;
      }
      var strippedSeg = seg
        .replace(INDOOR_NOISE_RE, '')
        .replace(/^(?:的|在|位于|某|一家|一间|顶层|顶楼|楼上|楼下|室内|门外|附近|旁边|对面|内部)+/g, '')
        .replace(/(?:的|里|内|中|上|下|旁|边|顶楼|顶层|楼顶|楼下|门前|门口|[A-Z]?\d+[层楼F]|第?[一二三四五六七八九十\d]+[层楼])+$/gi, '')
        .trim();
      if (!strippedSeg || strippedSeg.length < 2) continue;
      if (BARE_GENERIC_VENUE_RE.test(strippedSeg)) {
        if (!indoorScene) indoorScene = strippedSeg;
        continue;
      }
      // 跳过纯数字楼层或纯门牌室号（如 "32层"、"8802室"、"B1层"），但保留 "南京西路1266号"
      if (/^(?:[A-Z]?\d+[层楼号栋座室F层]+|第?\d+[层楼]|负?[一二三四五六七八九十\d]+[层楼])$/i.test(strippedSeg)) continue;
      geoSegs.push(segmentChineseAddress(strippedSeg));
    }

    var cleanGeo = geoSegs.join(' ').replace(/\s+/g, ' ').trim();
    var isPureIndoor = !cleanGeo && Boolean(indoorScene || raw.length > 0);
    if (cleanGeo && hintCityName && cleanGeo.indexOf(hintCityName.replace(/市$/, '')) === -1 && !/(省|市|国|州|都|府|县)/.test(cleanGeo)) {
      cleanGeo = hintCityName + ' ' + cleanGeo;
    }
    return {
      cleanGeo: cleanGeo,
      indoorScene: indoorScene || (isPureIndoor ? raw.slice(0, 18) : ''),
      isPureIndoor: isPureIndoor,
      segs: geoSegs
    };
  }

  // 构建多级渐进地理编码查询梯队（全地址空格分词 -> 城市+建筑POI名 -> 城市+区+路名门牌）
  function buildGeocodeQueryLadder(rawText, ctx) {
    ctx = ctx || {};
    var cityName = String(ctx.cityName || '').replace(/市$/, '').trim();
    var districtName = String(ctx.districtName || '').trim();
    var matchedTok = String(ctx.matchedTok || '').trim();
    var geoInfo = extractCleanGeoQuery(rawText, cityName);
    var queries = [];
    var seen = Object.create(null);
    function pushQ(q) {
      var s = normalizeText(q);
      if (!s || s.length < 2) return;
      var k = s.toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      queries.push(s);
    }

    var full = segmentChineseAddress(geoInfo.cleanGeo);
    // 若无空格黏连如 "北京西二旗软件园"，在已知城市名后补空格 -> "北京 西二旗软件园"
    if (cityName && full.indexOf(cityName) === 0 && full.length > cityName.length && full.charAt(cityName.length) !== ' ' && full.charAt(cityName.length) !== '市') {
      full = cityName + ' ' + full.slice(cityName.length);
    }
    if (full) pushQ(full);

    // 提取具体路名门牌与最细实体建筑段
    var roadM = full.match(ROAD_NUMBER_RE);
    var roadStr = roadM ? roadM[0].trim() : '';
    var parts = full.split(/\s+/).filter(Boolean);
    var specificTokens = [];
    for (var i = 0; i < parts.length; i++) {
      var tk = parts[i];
      if (cityName && (tk === cityName || tk === cityName + '市')) continue;
      if (districtName && (tk === districtName || tk === districtName.replace(/区$/, ''))) continue;
      if (/^(?:中国|日本|美国|法国|英国|韩国|新加坡|阿联酋|[\u4e00-\u9fa5]{2,4}省)$/.test(tk)) continue;
      if (tk.length >= 2) specificTokens.push(tk);
    }

    // 找到最具代表性的末段建筑/POI（若与商圈名黏连如“西二旗软件园”则整段保留不割裂）
    var entityToks = specificTokens.filter(function (tk) {
      if (matchedTok && tk === matchedTok) return false;
      return !ROAD_NUMBER_RE.test(tk) && (FINER_ENTITY_RE.test(tk) || tk.length >= 3);
    });
    var bestEntity = entityToks.length ? entityToks[entityToks.length - 1] : '';

    if (cityName && bestEntity) {
      if (districtName) pushQ(cityName + ' ' + districtName + ' ' + bestEntity);
      pushQ(cityName + ' ' + bestEntity);
    } else if (bestEntity) {
      pushQ(bestEntity);
    }
    if (roadStr) {
      pushQ([cityName, districtName, roadStr].filter(Boolean).join(' '));
      if (cityName) pushQ(cityName + ' ' + roadStr);
    }
    if (!queries.length && specificTokens.length) {
      pushQ([cityName, specificTokens.join(' ')].filter(Boolean).join(' '));
    }

    return {
      queries: queries.slice(0, 4),
      targetTokens: specificTokens,
      roadStr: roadStr,
      bestEntity: bestEntity
    };
  }

  function isRealCityMention(txt, nm) {
    if (!txt || !nm) return false;
    var lowTxt = txt.toLowerCase();
    var lowNm = nm.toLowerCase();
    var hasShi = nm.charAt(nm.length - 1) === '市';
    var pos = 0;
    while (pos < lowTxt.length) {
      var idx = lowTxt.indexOf(lowNm, pos);
      if (idx === -1) return false;
      if (hasShi) return true;
      var after = txt.slice(idx + nm.length);
      if (!CITY_AS_ROAD_FOLLOW_RE.test(after)) return true;
      pos = idx + nm.length;
    }
    return false;
  }

  function findCityInMap(txt, citiesObj) {
    if (!txt) return null;
    var best = null;
    var bestLen = 0;
    if (citiesObj && typeof citiesObj === 'object') {
      var keys = Object.keys(citiesObj);
      for (var i = 0; i < keys.length; i++) {
        var c = citiesObj[keys[i]];
        if (!c || !c.name) continue;
        var names = [c.name + '市', c.name];
        if (c.en) names.push(c.en);
        for (var j = 0; j < names.length; j++) {
          var nm = names[j];
          if (nm && nm.length >= 2 && nm.length > bestLen && isRealCityMention(txt, nm)) {
            bestLen = nm.length;
            best = { id: c.id, name: c.name, lon: c.lon, lat: c.lat, fromAtlas: true };
          }
        }
      }
    }
    for (var k = 0; k < EXTRA_CITIES.length; k++) {
      var ec = EXTRA_CITIES[k];
      var en0 = ec[0];
      if (!en0) continue;
      var candNames = [en0 + '市', en0];
      for (var m = 0; m < candNames.length; m++) {
        var cn = candNames[m];
        if (cn.length > bestLen && isRealCityMention(txt, cn)) {
          bestLen = cn.length;
          best = { id: null, name: en0, lon: ec[1], lat: ec[2], fromAtlas: false };
        }
      }
    }
    return best;
  }

  function computeFinerResidual(cleanGeo, cityName, districtName, matchedTok) {
    var residual = String(cleanGeo || '');
    [cityName ? (cityName + '市') : '', cityName, districtName, matchedTok].forEach(function (rm) {
      if (!rm) return;
      var esc = rm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      residual = residual.replace(new RegExp(esc, 'gi'), ' ');
    });
    residual = residual
      .replace(/(?:^|\s)(?:中国|日本|美国|法国|英国|韩国|新加坡|阿联酋|[\u4e00-\u9fa5]{2,4}省)(?=\s|$)/g, ' ')
      .replace(/^(?:附近|一带|中心|周边|某处|商圈|核心区|区内)+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return residual;
  }

  function hasFinerVenueClue(residual) {
    if (!residual || residual.length < 2) return false;
    if (/^(?:附近|一带|中心|周边|某处|商圈|核心区|里面|外围|边上|对面|旁边)$/.test(residual)) return false;
    if (ROAD_NUMBER_RE.test(residual)) return true;
    if (FINER_ENTITY_RE.test(residual)) return true;
    return residual.length >= 3 && !BARE_GENERIC_VENUE_RE.test(residual);
  }

  function matchDirectOffline(rawText, places, citiesObj) {
    var txt = normalizeText(rawText);
    if (isPlaceholderLocation(txt)) return null;

    // 0) 显式经纬度坐标直达（~1m 绝对精度）
    var explicitPt = parseExplicitCoords(txt);
    if (explicitPt) {
      return {
        lon: explicitPt.lon,
        lat: explicitPt.lat,
        zoom: zoomForGranularity('building'),
        radiusKm: radiusForGranularity('building'),
        granularity: 'building',
        source: 'explicit_coords',
        cityId: null,
        placeId: null,
        cityName: '',
        districtName: '',
        displayLabel: '坐标 ' + explicitPt.lat.toFixed(4) + ', ' + explicitPt.lon.toFixed(4),
        rawText: txt,
        indoorScene: '',
        needsGeocode: false,
        geocodeQuery: '',
        geocodeQueries: [],
        targetTokens: []
      };
    }

    var low = txt.toLowerCase();
    var cityHit = findCityInMap(txt, citiesObj);

    // 1) 内置高精度独立地标、重点行政区与商圈（WGS-84 校准，精确区分 landmark > biz > district）
    var bestDist = null;
    var bestDistScore = 0;
    for (var d = 0; d < DISTRICTS.length; d++) {
      var item = DISTRICTS[d];
      var mainName = item[0];
      var aliases = item[1] || [];
      var dCityName = item[2];
      var dCityId = item[3];
      var dDistName = item[4];
      var dLon = item[5];
      var dLat = item[6];
      var dGran = item[7]; // 'landmark' | 'biz' | 'district'

      if (cityHit && cityHit.name && cityHit.name !== dCityName) continue;

      var allNames = [mainName].concat(aliases);
      for (var a = 0; a < allNames.length; a++) {
        var kw = allNames[a];
        if (!kw || kw.length < 2) continue;
        if (low.indexOf(kw.toLowerCase()) !== -1) {
          var granBonus = dGran === 'landmark' ? 28 : (dGran === 'biz' ? 14 : 4);
          var sc = kw.length * 10 + granBonus + (cityHit && cityHit.name === dCityName ? 12 : 0);
          if (sc > bestDistScore) {
            bestDistScore = sc;
            bestDist = {
              name: mainName,
              matchedTok: kw,
              cityName: dCityName,
              cityId: dCityId,
              districtName: dDistName,
              lon: dLon,
              lat: dLat,
              rawGran: dGran,
              granularity: dGran === 'landmark' ? 'landmark' : (dGran === 'biz' ? 'place' : 'district')
            };
          }
        }
      }
    }

    // 2) 精选 96 地标匹配（仅当未命中更精准的独立 WGS-84 landmark 或精选地标词更长/更具体时优先）
    var bestPlace = null;
    var bestPlaceScore = 0;
    if (Array.isArray(places)) {
      for (var i = 0; i < places.length; i++) {
        var p = places[i];
        if (!p || !p.name) continue;
        if (cityHit && cityHit.id && p.cityId && cityHit.id !== p.cityId) continue;
        var toks = [];
        p.name.split(/[·•\s]+/).forEach(function (t) { if (t.length >= 2) toks.push(t); });
        if (p.zone) {
          var zTail = p.zone.split('·').pop().trim();
          if (zTail && zTail.length >= 2) toks.push(zTail);
        }
        var cName = (citiesObj && citiesObj[p.cityId] && citiesObj[p.cityId].name) || '';
        for (var j = 0; j < toks.length; j++) {
          var tok = toks[j];
          if (cName && (tok === cName || tok === cName + '市')) continue;
          if (low.indexOf(tok.toLowerCase()) !== -1) {
            var score = tok.length * 10 + (cityHit && cityHit.id === p.cityId ? 10 : 0);
            if (score > bestPlaceScore) {
              bestPlaceScore = score;
              bestPlace = { place: p, tok: tok };
            }
          }
        }
      }
    }

    var geoInfo = extractCleanGeoQuery(txt, cityHit ? cityHit.name : (bestDist ? bestDist.cityName : ''));

    // 若命中精准 WGS-84 独立地标（如和平饭店/华尔道夫/浦东机场/苏河湾/恒隆广场/翠湖天地/太原南站），优先使用其精准 WGS-84 坐标
    var preferDist = bestDist && (!bestPlace || bestDist.rawGran === 'landmark' || bestDistScore > bestPlaceScore);

    if (bestPlace && !preferDist) {
      var bp = bestPlace.place;
      var bpCity = (citiesObj && citiesObj[bp.cityId]) || null;
      var bpCityName = bpCity ? bpCity.name : '';
      var bpParts = bp.name.split('·').map(function (s) { return s.trim(); }).filter(Boolean);
      var shortName = (bpParts.length > 1 && bpCity && bpParts[0] === bpCity.name) ? bpParts[1] : (bpParts[0] || bp.name);
      var bpDist = (bp.zone || '').split('·').pop().trim() || shortName;
      var bpResidual = computeFinerResidual(geoInfo.cleanGeo, bpCityName, bpDist, bestPlace.tok);
      var bpHasFiner = hasFinerVenueClue(bpResidual);
      var bpLadder = bpHasFiner ? buildGeocodeQueryLadder(txt, { cityName: bpCityName, districtName: bpDist, matchedTok: bestPlace.tok }) : { queries: [], targetTokens: [] };
      return {
        lon: bp.lon,
        lat: bp.lat,
        zoom: zoomForGranularity('place'),
        radiusKm: radiusForGranularity('place'),
        granularity: 'place',
        source: 'curated_place',
        cityId: bp.cityId || null,
        placeId: bp.id || null,
        cityName: bpCityName,
        districtName: bpDist,
        displayLabel: geoInfo.indoorScene ? (shortName + ' · ' + geoInfo.indoorScene) : shortName,
        rawText: txt,
        indoorScene: geoInfo.indoorScene,
        needsGeocode: bpHasFiner && bpLadder.queries.length > 0,
        geocodeQuery: bpLadder.queries[0] || '',
        geocodeQueries: bpLadder.queries,
        targetTokens: bpLadder.targetTokens
      };
    }

    if (bestDist) {
      var residual = computeFinerResidual(geoInfo.cleanGeo, bestDist.cityName, bestDist.districtName, bestDist.matchedTok);
      // 哪怕命中了离线地标/商圈，只要原文后面还指明了更具体的商厦/酒店/路名/门牌（如“静安寺·久光百货”“陆家嘴·正大广场”），一律放行联网屋顶定位！
      var hasFinerClue = hasFinerVenueClue(residual);
      var ladder = hasFinerClue ? buildGeocodeQueryLadder(txt, { cityName: bestDist.cityName, districtName: bestDist.districtName, matchedTok: bestDist.matchedTok }) : { queries: [], targetTokens: [] };
      var lbl = bestDist.rawGran === 'landmark'
        ? bestDist.name
        : (bestDist.granularity === 'place'
          ? (bestDist.districtName && bestDist.districtName !== bestDist.name ? (bestDist.districtName.replace(/区$/, '') + '·' + bestDist.name) : bestDist.name)
          : (bestDist.cityName + '·' + bestDist.districtName));
      if (geoInfo.indoorScene) lbl = bestDist.name + ' · ' + geoInfo.indoorScene;
      return {
        lon: bestDist.lon,
        lat: bestDist.lat,
        zoom: zoomForGranularity(bestDist.granularity),
        radiusKm: radiusForGranularity(bestDist.granularity),
        granularity: bestDist.granularity,
        source: 'offline_district',
        cityId: bestDist.cityId,
        placeId: (bestPlace && bestPlace.place && haversineKm(bestDist.lon, bestDist.lat, bestPlace.place.lon, bestPlace.place.lat) < 1.2) ? bestPlace.place.id : null,
        cityName: bestDist.cityName,
        districtName: bestDist.districtName,
        displayLabel: lbl,
        rawText: txt,
        indoorScene: geoInfo.indoorScene,
        needsGeocode: hasFinerClue && ladder.queries.length > 0,
        geocodeQuery: ladder.queries[0] || '',
        geocodeQueries: ladder.queries,
        targetTokens: ladder.targetTokens
      };
    }

    // 3) 仅命中城市级
    if (cityHit) {
      var cityResidual = computeFinerResidual(geoInfo.cleanGeo, cityHit.name, '', '');
      var cityNeedsGeo = cityResidual.length >= 2 && !BARE_GENERIC_VENUE_RE.test(cityResidual);
      var cityLadder = cityNeedsGeo ? buildGeocodeQueryLadder(txt, { cityName: cityHit.name }) : { queries: [], targetTokens: [] };
      var cLabel = cityResidual && cityResidual.length <= 16
        ? (cityHit.name + '·' + cityResidual.split(/\s+/)[0])
        : (geoInfo.indoorScene ? (cityHit.name + ' · ' + geoInfo.indoorScene) : cityHit.name);
      return {
        lon: cityHit.lon,
        lat: cityHit.lat,
        zoom: zoomForGranularity('city'),
        radiusKm: radiusForGranularity('city'),
        granularity: 'city',
        source: 'offline_city',
        cityId: cityHit.id,
        placeId: null,
        cityName: cityHit.name,
        districtName: '',
        displayLabel: cLabel,
        rawText: txt,
        indoorScene: geoInfo.indoorScene,
        needsGeocode: cityNeedsGeo && cityLadder.queries.length > 0,
        geocodeQuery: cityLadder.queries[0] || '',
        geocodeQueries: cityLadder.queries,
        targetTokens: cityLadder.targetTokens
      };
    }

    return null;
  }

  // ==================== 3. 正文场景位置提取与 MVU+正文六层融合引擎 ====================
  // 从开局设定文本提取默认锚定城市（解决成都/太原/北京开局却因模糊室内词回退上海的问题）
  function extractOpeningCityHint(openingText, places, citiesObj) {
    var txt = String(openingText || '').trim();
    if (!txt) return null;
    var lines = txt.split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      var m = line.match(/^(?:所在城市|初始城市|出生城市|初始地点|开局地点|开局位置|当前城市|城市|地点|位置)\s*[:：]\s*(.+)$/);
      if (m && m[1]) {
        var hit = matchDirectOffline(m[1], places, citiesObj);
        if (hit && hit.cityName) return hit;
      }
    }
    var c = findCityInMap(txt.slice(0, 600), citiesObj);
    if (c) {
      return {
        lon: c.lon, lat: c.lat, zoom: zoomForGranularity('city'), radiusKm: radiusForGranularity('city'),
        granularity: 'city', source: 'opening_city', cityId: c.id, placeId: null,
        cityName: c.name, districtName: '', displayLabel: c.name
      };
    }
    return null;
  }

  // 从最新 AI 正文提取高置信“当前所在地”候选（带反回忆/反计划过滤 + 结尾加权 + 室内词共现加权）
  function extractProseLocationCandidates(proseText, mvuLocText, places, citiesObj) {
    var raw = String(proseText || '')
      .replace(/<UpdateVariable[\s\S]*?<\/UpdateVariable>/gi, ' ')
      .replace(/<thinking>[\s\S]*?<\/thinking>/gi, ' ')
      .replace(/<details[\s\S]*?<\/details>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/```[\s\S]*?```/g, ' ');
    if (!raw || raw.trim().length < 4) return [];

    var mvuClean = stripDecor(mvuLocText || '');
    var mvuTokens = mvuClean.split(/[·•｜|\/／\-—–,，、\s]+/).filter(function (t) { return t.length >= 2; });

    var sentences = raw.split(/[。！？!?\n]+/).map(function (s) { return normalizeText(s); }).filter(function (s) { return s.length >= 4; });
    if (!sentences.length) return [];

    // 仅扫描正文后半段（最多 28 句，末尾权重最高，贴合 MVU 结算正文结束时的位置）
    var startIdx = Math.max(0, sentences.length - 28);
    var cands = [];
    var seen = Object.create(null);

    function addCand(textSpan, baseScore, sentence, sentIdx, hasPresenceVerb, cityInSent) {
      var clean = normalizeText(textSpan)
        .replace(/^(?:已经|早已|刚刚|刚刚才|正|已|刚|正在|此刻|此时|在|于|位于|坐落于|来到|抵达|到达|走进|步入|踏入|停在|驶入|开进|回到|就在|身处|站在|坐在|置身于|前往|走出|迈入|正处于|这座|这家|那家|一间|一家)+/, '')
        .replace(/(?:里|内|中|上|下|的|门口|门前|楼下|大堂|大厅|前台|包厢|包间|房间|套房|会议室|办公室|停车场|地下车库|深处|外面|外侧|一侧|附近|旁边|对面|一带)$/, '')
        .replace(/[，、；：""''（）()《》【】\[\]]+$/g, '')
        .trim();
      if (!clean || clean.length < 2 || clean.length > 34) return;
      if (isPlaceholderLocation(clean) || BARE_GENERIC_VENUE_RE.test(clean)) return;
      var gCheck = extractCleanGeoQuery(clean, '');
      if (gCheck.isPureIndoor) return;

      // 若该段本身没写城市，但同一句里出现了城市，拼上城市前缀
      var fullText = clean;
      if (cityInSent && fullText.indexOf(cityInSent.name) === -1) {
        fullText = cityInSent.name + '·' + fullText;
      }
      var normKey = fullText.toLowerCase();
      var score = baseScore;
      // 越靠近正文末尾，越可能是当前回合结束时的真实所在地（+0 ~ +22）
      var recencyRatio = sentences.length > 1 ? ((sentIdx - startIdx) / Math.max(1, sentences.length - 1 - startIdx)) : 1;
      score += Math.round(recencyRatio * 22);
      if (hasPresenceVerb) score += 20;
      if (ROAD_NUMBER_RE.test(fullText)) score += 35;
      if (GEO_VENUE_SUFFIX_RE.test(fullText)) score += 18;
      // 与 MVU 室内词/短名在同一句共现（如 MVU="总统套房"，正文="走进华尔道夫酒店的总统套房"）直接大幅加权
      for (var t = 0; t < mvuTokens.length; t++) {
        if (sentence.indexOf(mvuTokens[t]) !== -1) {
          score += 36;
          break;
        }
      }
      var directHit = matchDirectOffline(fullText, places, citiesObj);
      if (directHit) {
        score += (directHit.granularity === 'landmark' ? 28 : (directHit.granularity === 'place' ? 20 : 12));
      }
      if (!seen[normKey] || score > seen[normKey].score) {
        var obj = { text: fullText, score: score, directHit: directHit, sentence: sentence.slice(0, 80) };
        seen[normKey] = obj;
        cands.push(obj);
      }
    }

    var verbRe = /(?:位于|坐落于|停在|驶入|开进|停靠在|抵达|到达|来到|走进|步入|踏入|身处|置身于|回到|就在|正处于|站在|坐在|迈入)(?:了)?(?:位于)?([^，。！？；：""''（）()\s]{2,28})/g;
    var addrRe = /(?:[\u4e00-\u9fa5]{2,5}(?:市|区|县))?[\u4e00-\u9fa5]{1,8}(?:大道|大街|路|街|巷|弄|胡同)\d{1,5}号?(?:[\u4e00-\u9fa5A-Za-z0-9]{0,14}(?:大厦|大楼|广场|中心|酒店|饭店|公馆|公寓|会所|商场|城|馆|院|百货|万象天地|万象城|太古里|太古汇|恒隆|嘉里))?/g;

    for (var sIdx = startIdx; sIdx < sentences.length; sIdx++) {
      var sent = sentences[sIdx];
      // 跳过回忆、他人老家、未来计划等非当前句
      if (PROSE_NON_CURRENT_RE.test(sent) && !PROSE_CURRENT_OVERRIDE_RE.test(sent)) continue;

      var cityInSent = findCityInMap(sent, citiesObj);
      var hasVerb = /(?:位于|坐落于|停在|驶入|开进|停靠在|抵达|到达|来到|走进|步入|踏入|身处|置身于|回到|就在|正处于|站在|坐在|迈入|楼下|门前|窗外)/.test(sent);

      // Pattern A: 显式道路+门牌+建筑
      var am;
      addrRe.lastIndex = 0;
      while ((am = addrRe.exec(sent)) !== null) {
        addCand(am[0], 48, sent, sIdx, hasVerb, cityInSent);
      }

      // Pattern B: 在场动词引导的实体地点
      var vm;
      verbRe.lastIndex = 0;
      while ((vm = verbRe.exec(sent)) !== null) {
        var seg = vm[1];
        // 若动词后带“的”分隔（如“华尔道夫酒店的总统套房”），保留“的”前面的实体建筑
        var deParts = seg.split('的');
        var picked = (deParts.length >= 2 && deParts[0].length >= 2 && (GEO_VENUE_SUFFIX_RE.test(deParts[0]) || findCityInMap(deParts[0], citiesObj)))
          ? deParts[0]
          : seg;
        if (GEO_VENUE_SUFFIX_RE.test(picked) || matchDirectOffline(picked, places, citiesObj)) {
          addCand(picked, 36, sent, sIdx, true, cityInSent);
        }
      }

      // Pattern C: 含在场线索句中直接出现的高精度地标/商圈/行政区
      if (hasVerb || mvuTokens.some(function (tk) { return sent.indexOf(tk) !== -1; })) {
        var sentHit = matchDirectOffline(sent, places, citiesObj);
        if (sentHit && (sentHit.granularity === 'landmark' || sentHit.granularity === 'place' || sentHit.granularity === 'district')) {
          var labelTok = sentHit.displayLabel.split('·')[0] || sentHit.districtName || sentHit.cityName;
          var span = sentHit.cityName && labelTok.indexOf(sentHit.cityName) === -1 ? (sentHit.cityName + '·' + labelTok) : labelTok;
          addCand(span, 26, sent, sIdx, hasVerb, null);
        }
      }
    }

    // 去重并按分降序
    var uniq = Object.keys(seen).map(function (k) { return seen[k]; });
    uniq.sort(function (a, b) { return b.score - a.score; });
    return uniq.slice(0, 6);
  }

  // ==================== 4. 主入口：MVU + 正文 + 同场角色 + 资产 + 开局 + 历史 六层精准融合 ====================
  function resolveLocationOffline(rawText, ctx) {
    ctx = ctx || {};
    var places = Array.isArray(ctx.places) ? ctx.places : [];
    var citiesObj = ctx.cities && typeof ctx.cities === 'object' ? ctx.cities : {};
    var ownAssets = ctx.ownAssets && typeof ctx.ownAssets === 'object' ? ctx.ownAssets : {};
    var recentLocations = Array.isArray(ctx.recentLocations) ? ctx.recentLocations : [];
    var chatAnchor = ctx.chatAnchor && isFinite(ctx.chatAnchor.lon) && isFinite(ctx.chatAnchor.lat) ? ctx.chatAnchor : null;
    var latestProse = typeof ctx.latestProse === 'string' ? ctx.latestProse : '';
    var openingText = typeof ctx.openingText === 'string' ? ctx.openingText : '';
    var companionsLocations = Array.isArray(ctx.companionsLocations) ? ctx.companionsLocations : [];

    var raw = normalizeText(rawText);
    var isBlankOrPlaceholder = isPlaceholderLocation(raw);

    // 1) MVU 自身已具备显式坐标或离线地标/商圈/城市
    var direct = isBlankOrPlaceholder ? null : matchDirectOffline(raw, places, citiesObj);
    if (direct) {
      // 若 MVU 仅写了粗城市名（如“上海市”），且最新正文里明确写了该城市内的具体建筑/路名门牌，做同城无损提纯！
      if (direct.source === 'offline_city' && !direct.needsGeocode && latestProse) {
        var proseCandsCity = extractProseLocationCandidates(latestProse, raw, places, citiesObj);
        for (var pc = 0; pc < proseCandsCity.length; pc++) {
          var candC = proseCandsCity[pc];
          if (candC.score < 55) continue;
          var candCity = findCityInMap(candC.text, citiesObj) || (candC.directHit && candC.directHit.cityName ? { name: candC.directHit.cityName } : null);
          if (!candCity || candCity.name === direct.cityName) {
            var fusedCityTxt = candC.text.indexOf(direct.cityName) === -1 ? (direct.cityName + '·' + candC.text) : candC.text;
            var fusedHit = matchDirectOffline(fusedCityTxt, places, citiesObj);
            if (fusedHit && (fusedHit.source !== 'offline_city' || fusedHit.needsGeocode)) {
              return Object.assign({}, fusedHit, {
                rawText: raw,
                fusionSource: 'prose_refined',
                fusionDetail: '结合正文细化：' + candC.text
              });
            }
          }
        }
      }
      return Object.assign({ fusionSource: '', fusionDetail: '' }, direct);
    }

    // 准备上下文城市线索（优先从正文 -> 同场角色 -> 开局设定 -> 历史楼层 -> 聊天锚点提取）
    var openingHint = openingText ? extractOpeningCityHint(openingText, places, citiesObj) : null;
    var proseCands = latestProse ? extractProseLocationCandidates(latestProse, raw, places, citiesObj) : [];
    var topProse = proseCands.length ? proseCands[0] : null;
    var inferredCityName = '';
    if (topProse && topProse.directHit && topProse.directHit.cityName) inferredCityName = topProse.directHit.cityName;
    if (!inferredCityName && openingHint && openingHint.cityName) inferredCityName = openingHint.cityName;
    if (!inferredCityName && chatAnchor && chatAnchor.cityName) inferredCityName = chatAnchor.cityName;

    var geoInfo = extractCleanGeoQuery(raw, inferredCityName);

    // 2) 名下资产反查（例如“云顶一号主卧落地窗旁”匹配名下房产“云顶一号公馆”的地址）
    if (!isBlankOrPlaceholder) {
      var assetNames = Object.keys(ownAssets);
      for (var i = 0; i < assetNames.length; i++) {
        var aName = assetNames[i];
        var aObj = ownAssets[aName];
        if (!aObj || typeof aObj !== 'object') continue;
        var stem = stripDecor(aName).replace(/(?:[A-Z]?\d+栋|顶层|复式|别墅|公馆|大厦|酒店|会所|公寓|产权|股份)+$/g, '').trim();
        var hitAsset = (aName.length >= 2 && raw.indexOf(aName) !== -1) ||
          (stem.length >= 2 && raw.indexOf(stem) !== -1);
        if (!hitAsset) continue;
        var assetLocText = [aObj.位置, aObj.地址, aObj.描述, aName].filter(Boolean).join(' ');
        var aRes = matchDirectOffline(assetLocText, places, citiesObj);
        if (aRes) {
          var shortScene = raw.length <= 16 ? raw : (geoInfo.indoorScene || aName.slice(0, 12));
          var anchorPrefix = aRes.districtName || aRes.cityName;
          return Object.assign({}, aRes, {
            granularity: aRes.granularity === 'city' ? 'district' : aRes.granularity,
            zoom: Math.max(aRes.zoom, 16.5),
            radiusKm: radiusForGranularity(aRes.granularity === 'landmark' ? 'landmark' : 'district'),
            source: 'asset_link',
            rawText: raw,
            indoorScene: shortScene,
            displayLabel: anchorPrefix ? (anchorPrefix.replace(/区$/, '') + ' · ' + shortScene) : shortScene,
            needsGeocode: false,
            geocodeQuery: '',
            geocodeQueries: [],
            targetTokens: [],
            fusionSource: 'asset_link',
            fusionDetail: '匹配名下资产「' + aName + '」'
          });
        }
      }
    }

    // 3) 若 MVU 是空白/纯室内词/模糊车载词，但最新 AI 正文给出了高置信实体地点（score >= 45），融合正文场景精确定位！
    var hasGeoSuffix = !isBlankOrPlaceholder && !geoInfo.isPureIndoor && (ROAD_NUMBER_RE.test(geoInfo.cleanGeo) || GEO_VENUE_SUFFIX_RE.test(geoInfo.cleanGeo));
    if ((isBlankOrPlaceholder || geoInfo.isPureIndoor || !hasGeoSuffix) && topProse && topProse.score >= 45) {
      var proseQueryText = topProse.text;
      // 若正文地名不含城市但有开局/历史城市，补上城市防同名跑偏
      if (!findCityInMap(proseQueryText, citiesObj)) {
        var fallbackCityForProse = (openingHint && openingHint.cityName) || (chatAnchor && chatAnchor.cityName) || '';
        if (!fallbackCityForProse) {
          for (var rp = 0; rp < recentLocations.length; rp++) {
            var rhCity = findCityInMap(recentLocations[rp], citiesObj);
            if (rhCity) { fallbackCityForProse = rhCity.name; break; }
          }
        }
        if (fallbackCityForProse) proseQueryText = fallbackCityForProse + '·' + proseQueryText;
      }
      var pRes = matchDirectOffline(proseQueryText, places, citiesObj);
      var indoorTag = (!isBlankOrPlaceholder && raw.length <= 16) ? raw : (geoInfo.indoorScene || '');
      if (pRes) {
        var pLadder = pRes.needsGeocode ? { queries: pRes.geocodeQueries || [pRes.geocodeQuery], targetTokens: pRes.targetTokens || [] } : buildGeocodeQueryLadder(proseQueryText, { cityName: pRes.cityName, districtName: pRes.districtName });
        var needGeoProse = pRes.needsGeocode || (pRes.source === 'offline_city' && pLadder.queries.length > 0);
        return Object.assign({}, pRes, {
          source: 'prose_anchored',
          rawText: raw || topProse.text,
          indoorScene: indoorTag,
          displayLabel: indoorTag && pRes.displayLabel.indexOf(indoorTag) === -1 ? (pRes.displayLabel + ' · ' + indoorTag) : pRes.displayLabel,
          needsGeocode: needGeoProse,
          geocodeQuery: needGeoProse ? (pLadder.queries[0] || '') : '',
          geocodeQueries: needGeoProse ? pLadder.queries : [],
          targetTokens: pLadder.targetTokens || [],
          fusionSource: 'prose_anchored',
          fusionDetail: '正文提取：' + topProse.text
        });
      }
      // 正文提到的是未收录真实地址/商厦（如“小店区长风街128号沃尔玛”），用历史/开局作临时锚点并立刻联网精定位
      var pUnlistedLadder = buildGeocodeQueryLadder(proseQueryText, { cityName: inferredCityName });
      var pAnchor = openingHint || chatAnchor || DEFAULT_PROVISIONAL;
      return {
        lon: pAnchor.lon,
        lat: pAnchor.lat,
        zoom: zoomForGranularity('district'),
        radiusKm: radiusForGranularity('district'),
        granularity: 'anchored',
        source: 'prose_anchored',
        cityId: pAnchor.cityId || null,
        placeId: pAnchor.placeId || null,
        cityName: pAnchor.cityName || inferredCityName,
        districtName: pAnchor.districtName || '',
        displayLabel: indoorTag ? (topProse.text.slice(0, 14) + ' · ' + indoorTag) : topProse.text.slice(0, 18),
        rawText: raw || topProse.text,
        indoorScene: indoorTag,
        needsGeocode: pUnlistedLadder.queries.length > 0,
        geocodeQuery: pUnlistedLadder.queries[0] || '',
        geocodeQueries: pUnlistedLadder.queries,
        targetTokens: pUnlistedLadder.targetTokens,
        fusionSource: 'prose_anchored',
        fusionDetail: '正文提取并联网精定位：' + topProse.text
      };
    }

    // 4) 同场互动角色当前位置交叉参照（当主角仅写了“房间/车内”而同场女主写了具体酒店/地址时）
    if (isBlankOrPlaceholder || geoInfo.isPureIndoor) {
      for (var ci = 0; ci < companionsLocations.length; ci++) {
        var cLoc = normalizeText(companionsLocations[ci]);
        if (!cLoc || cLoc === raw || isPlaceholderLocation(cLoc)) continue;
        var cHit = matchDirectOffline(cLoc, places, citiesObj);
        if (cHit) {
          var cScene = !isBlankOrPlaceholder ? (raw.length <= 16 ? raw : (geoInfo.indoorScene || raw.slice(0, 14))) : '';
          return Object.assign({}, cHit, {
            source: 'companion_sync',
            rawText: raw || cLoc,
            indoorScene: cScene,
            displayLabel: cScene && cHit.displayLabel.indexOf(cScene) === -1 ? (cHit.displayLabel + ' · ' + cScene) : cHit.displayLabel,
            fusionSource: 'companion_sync',
            fusionDetail: '同场角色位置补全：' + cLoc
          });
        }
      }
    }

    // 5) 本聊天历史楼层回溯（最近 10 条非空 user.位置）
    for (var r = 0; r < recentLocations.length; r++) {
      var histTxt = normalizeText(recentLocations[r]);
      if (!histTxt || histTxt === raw || isPlaceholderLocation(histTxt)) continue;
      var hRes = matchDirectOffline(histTxt, places, citiesObj);
      if (hRes) {
        var sceneLabel = !isBlankOrPlaceholder
          ? (raw.length <= 16 ? raw : (geoInfo.indoorScene || raw.slice(0, 14)))
          : '';
        var baseShort = (hRes.districtName || hRes.cityName || '').replace(/区$/, '');
        var hLadder = hasGeoSuffix ? buildGeocodeQueryLadder(raw, { cityName: hRes.cityName, districtName: hRes.districtName }) : { queries: [], targetTokens: [] };
        return Object.assign({}, hRes, {
          granularity: 'anchored',
          zoom: Math.max(15.6, Math.min(16.7, hRes.zoom || 16.5)),
          radiusKm: hRes.radiusKm || 0.18,
          source: 'history_backtrack',
          rawText: raw || hRes.rawText,
          indoorScene: sceneLabel,
          displayLabel: sceneLabel ? (baseShort ? (baseShort + ' · ' + sceneLabel) : sceneLabel) : hRes.displayLabel,
          needsGeocode: hasGeoSuffix && hLadder.queries.length > 0,
          geocodeQuery: hLadder.queries[0] || '',
          geocodeQueries: hLadder.queries,
          targetTokens: hLadder.targetTokens,
          fusionSource: 'history_backtrack',
          fusionDetail: '继承历史楼层城市锚点：' + (hRes.cityName || baseShort)
        });
      }
    }

    // 6) 开局设定城市兜底（防北京/成都/太原开局误落上海）
    if (openingHint) {
      var oScene = !isBlankOrPlaceholder
        ? (raw.length <= 16 ? raw : (geoInfo.indoorScene || raw.slice(0, 14)))
        : '';
      var oBase = (openingHint.districtName || openingHint.cityName || '').replace(/区$/, '');
      var oLadder = hasGeoSuffix ? buildGeocodeQueryLadder(raw, { cityName: openingHint.cityName, districtName: openingHint.districtName }) : { queries: [], targetTokens: [] };
      return Object.assign({}, openingHint, {
        granularity: 'anchored',
        zoom: Math.max(15.6, Math.min(16.6, openingHint.zoom || 15.6)),
        radiusKm: openingHint.radiusKm || 0.25,
        source: 'opening_city',
        rawText: raw,
        indoorScene: oScene,
        displayLabel: oScene ? (oBase ? (oBase + ' · ' + oScene) : oScene) : openingHint.displayLabel,
        needsGeocode: hasGeoSuffix && oLadder.queries.length > 0,
        geocodeQuery: oLadder.queries[0] || '',
        geocodeQueries: oLadder.queries,
        targetTokens: oLadder.targetTokens,
        fusionSource: 'opening_city',
        fusionDetail: '按开局设定锚定城市：' + openingHint.cityName
      });
    }

    // 7) 聊天持久化锚点继承
    if (chatAnchor) {
      var aScene = !isBlankOrPlaceholder
        ? (raw.length <= 16 ? raw : (geoInfo.indoorScene || raw.slice(0, 14)))
        : '';
      var aBase = (chatAnchor.districtName || chatAnchor.cityName || '').replace(/区$/, '');
      var aLadder = hasGeoSuffix ? buildGeocodeQueryLadder(raw, { cityName: chatAnchor.cityName, districtName: chatAnchor.districtName }) : { queries: [], targetTokens: [] };
      return {
        lon: chatAnchor.lon,
        lat: chatAnchor.lat,
        zoom: Math.max(15.6, Math.min(16.6, chatAnchor.zoom || 16.5)),
        radiusKm: Math.min(0.35, chatAnchor.radiusKm || 0.18),
        granularity: 'anchored',
        source: 'chat_anchor',
        cityId: chatAnchor.cityId || null,
        placeId: chatAnchor.placeId || null,
        cityName: chatAnchor.cityName || '',
        districtName: chatAnchor.districtName || '',
        displayLabel: aScene ? (aBase ? (aBase + ' · ' + aScene) : aScene) : (chatAnchor.displayLabel || '当前位置'),
        rawText: raw || chatAnchor.rawText || '',
        indoorScene: aScene,
        needsGeocode: hasGeoSuffix && aLadder.queries.length > 0,
        geocodeQuery: aLadder.queries[0] || '',
        geocodeQueries: aLadder.queries,
        targetTokens: aLadder.targetTokens,
        fusionSource: 'chat_anchor',
        fusionDetail: '延续本聊天上次已确认坐标'
      };
    }

    // 8) 兜底：温和回落上海黄浦区（暂定），若含陌生现实地理词则同步触发联网地理编码
    var fbLadder = hasGeoSuffix ? buildGeocodeQueryLadder(raw, {}) : { queries: [], targetTokens: [] };
    return Object.assign({}, DEFAULT_PROVISIONAL, {
      rawText: raw,
      indoorScene: geoInfo.indoorScene,
      displayLabel: !isBlankOrPlaceholder
        ? (raw.slice(0, 14) + '（暂定上海）')
        : '上海·黄浦区（暂定）',
      needsGeocode: hasGeoSuffix && fbLadder.queries.length > 0,
      geocodeQuery: fbLadder.queries[0] || '',
      geocodeQueries: fbLadder.queries,
      targetTokens: fbLadder.targetTokens
    });
  }

  // 反向写入联网搜索框规划器：对所有具体地点生成干净搜索框词 + 多级联网查询梯队；搜不到再安全回退离线结果
  function buildReverseSearchPlan(rawText, resolved, ctx) {
    ctx = ctx || {};
    var res = resolved || {};
    var src = String(res.source || '');
    var raw = normalizeText(rawText);

    // 显式坐标、纯占位词、名下架空资产反查不自动塞进联网搜索框
    if (src === 'explicit_coords') {
      return { shouldAutoSearch: false, displayQuery: '', queries: [], targetTokens: [] };
    }
    if (isPlaceholderLocation(raw) && src !== 'prose_anchored' && src !== 'companion_sync') {
      return { shouldAutoSearch: false, displayQuery: '', queries: [], targetTokens: [] };
    }
    if (src === 'asset_link') {
      return { shouldAutoSearch: false, displayQuery: (res.displayLabel || '').replace(/（暂定上海）/g, ''), queries: [], targetTokens: [] };
    }

    // 选出最具体的真实待查文本（若是由正文或同场角色补全的，优先查补全出的真实建筑地址）
    var effectiveRaw = raw;
    if (src === 'prose_anchored' && res.fusionDetail) {
      var mP = String(res.fusionDetail).match(/：(.+)$/);
      if (mP && mP[1]) effectiveRaw = mP[1].trim();
    } else if (src === 'companion_sync' && res.fusionDetail) {
      var mC = String(res.fusionDetail).match(/：(.+)$/);
      if (mC && mC[1]) effectiveRaw = mC[1].trim();
    }

    var cityHint = String(res.cityName || '').replace(/市$/, '').trim();
    var distHint = String(res.districtName || '').trim();
    var geoInfo = extractCleanGeoQuery(effectiveRaw, cityHint);
    if (!geoInfo.cleanGeo || geoInfo.isPureIndoor) {
      return { shouldAutoSearch: false, displayQuery: '', queries: [], targetTokens: [] };
    }

    // 若清洗后只剩孤零零一个城市名（如 "上海" / "北京市"），不需要再上网查城市中心
    var strippedCity = computeFinerResidual(geoInfo.cleanGeo, cityHint, '', '');
    if (!strippedCity || strippedCity.length < 2) {
      return {
        shouldAutoSearch: false,
        displayQuery: cityHint || geoInfo.cleanGeo,
        queries: [],
        targetTokens: []
      };
    }

    var ladder = buildGeocodeQueryLadder(effectiveRaw, { cityName: cityHint, districtName: distHint });
    var queries = ladder.queries.slice();
    // 若原始最细实体本身 >= 4 字且具专名特征（如 "上海雷普电气有限公司"、"苏河湾万象天地"），补一枪无前缀直搜兜底
    if (ladder.bestEntity && ladder.bestEntity.length >= 4 && queries.indexOf(ladder.bestEntity) === -1 && queries.length < 4) {
      queries.push(ladder.bestEntity);
    }

    // 搜索框显示的干净查询词：优先完整空格分词（如 "上海 静安区 久光百货"）
    var displayQuery = queries[0] || geoInfo.cleanGeo;
    return {
      shouldAutoSearch: queries.length > 0,
      displayQuery: displayQuery,
      queries: queries.slice(0, 4),
      targetTokens: ladder.targetTokens || []
    };
  }

  // ==================== 5. 联网地理编码合理性护栏 + 多源候选精准打分器 ====================
  // 严格分级拦截跨区/跨城/跨洲同名误跳转（含对 history_backtrack / chat_anchor / opening_city 的同城护栏）
  function isGeocodeSanityOk(candLon, candLat, baseRes) {
    if (!isFinite(candLon) || !isFinite(candLat)) return false;
    if (Math.abs(candLat) > 85 || Math.abs(candLon) > 180) return false;
    if (!baseRes || !isFinite(baseRes.lon) || !isFinite(baseRes.lat)) return true;

    var src = String(baseRes.source || '');
    var dist = haversineKm(baseRes.lon, baseRes.lat, candLon, candLat);
    if (src === 'curated_place' || src === 'offline_district') {
      // 显式指定了区/商圈，最大允许偏移 28 km（防跳到邻市或远郊）
      var maxDistKm = (baseRes.granularity === 'landmark' || baseRes.granularity === 'place') ? 18 : 28;
      return dist <= maxDistKm;
    }
    if (src === 'offline_city') {
      return dist <= 75;
    }
    if (src === 'history_backtrack' || src === 'chat_anchor' || src === 'opening_city') {
      // 若原文里没有明确写出新省/新城市/国家，防止“万达广场/人民路”跨省飞跃 1500km
      var rawTxt = String(baseRes.rawText || '');
      var explicitlyCrossCity = /(?:省|市|国|州|自治|特区)/.test(rawTxt) &&
        (!baseRes.cityName || rawTxt.indexOf(baseRes.cityName.replace(/市$/, '')) === -1);
      if (!explicitlyCrossCity && dist > 65) return false;
    }
    return true;
  }

  // 多源候选项统一打分（综合词条精确命中 + 门牌/建筑粒度 + 距离锚点 + 跨源共识加分）
  function scoreGeocodeCandidate(cand, baseRes, allCands) {
    if (!cand || !isFinite(cand.lon) || !isFinite(cand.lat)) return { score: -9999, tier: 'invalid' };
    if (!isGeocodeSanityOk(cand.lon, cand.lat, baseRes)) return { score: -9999, tier: 'rejected' };

    var JUNK_POI_RE = /(自行车租赁|单车|公厕|公共厕所|垃圾站|变电站|快递柜|丰巢|菜鸟驿站|停车场入口|ATM|自动取款机)/;
    var score = 0;
    var hay = normalizeText([cand.name, cand.displayName, cand.sub, cand.cityName, cand.districtName].filter(Boolean).join(' ')).toLowerCase();
    var nameLow = String(cand.name || '').toLowerCase();
    var targetTokens = (baseRes && Array.isArray(baseRes.targetTokens)) ? baseRes.targetTokens : [];
    var matchedCount = 0;
    var exactNameBonus = 0;
    for (var i = 0; i < targetTokens.length; i++) {
      var tk = String(targetTokens[i] || '').toLowerCase();
      if (!tk || tk.length < 2) continue;
      if (hay.indexOf(tk) !== -1) {
        matchedCount++;
        score += (tk.length >= 4 ? 36 : 22);
        if (nameLow.indexOf(tk) !== -1) exactNameBonus = Math.max(exactNameBonus, 26);
      } else {
        // 去掉常见后缀再试一次子串匹配，但 2 字短词芯（如“四季”自“四季酒店”）严禁误配“四季青服装/自行车点”
        var sufM = tk.match(/(酒店|饭店|宾馆|大厦|大楼|广场|中心|公园|餐厅|咖啡馆|咖啡厅|医院|大学|商场|百货|车站|机场|公馆|公寓|小区|万象天地|万象城|太古里)$/);
        var coreTk = sufM ? tk.slice(0, tk.length - sufM[0].length) : tk;
        var sufWord = sufM ? sufM[0] : '';
        if (coreTk.length >= 3 && hay.indexOf(coreTk) !== -1) {
          matchedCount++;
          score += 20;
        } else if (coreTk.length === 2 && nameLow.indexOf(coreTk) !== -1) {
          // 2 字短词芯要求候选名与目标后缀同类（如“四季酒店”只认酒店/宾馆/饭店，绝不误配“四季青服装发展中心”）
          var catRe = null;
          if (/酒店|饭店|宾馆/.test(sufWord)) catRe = /(酒店|饭店|宾馆|度假|hotel|resort|inn)/i;
          else if (/百货|商场|购物|万象|太古/.test(sufWord)) catRe = /(百货|商场|购物|广场|mall|shop|plaza|万象|太古)/i;
          else if (/医院|诊所/.test(sufWord)) catRe = /(医院|诊所|医疗|hospital|clinic)/i;
          else if (/大学|学院|中学|小学/.test(sufWord)) catRe = /(大学|学院|学校|中学|小学|university|college|school)/i;
          else if (/机场|车站|高铁站|火车站|地铁站/.test(sufWord)) catRe = /(机场|车站|站|airport|station)/i;
          else if (sufWord) catRe = new RegExp(sufWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
          var exactCore = nameLow === coreTk || (catRe ? catRe.test(hay) : false);
          if (exactCore) {
            matchedCount++;
            score += 18;
          }
        }
      }
    }
    score += exactNameBonus;

    // 惩罚明显无关的噪声 POI（如自行车租赁点/公厕/快递柜），除非用户明确搜它
    var rawTxtLow = String((baseRes && baseRes.rawText) || '').toLowerCase();
    if (JUNK_POI_RE.test(hay) && !JUNK_POI_RE.test(rawTxtLow)) {
      score -= 48;
    }

    // 门牌号精确命中强加分
    var rawNumM = String((baseRes && baseRes.rawText) || '').match(/\d{1,5}号/);
    if (rawNumM && hay.indexOf(rawNumM[0].replace('号', '')) !== -1) {
      score += 34;
    }

    // 粒度质量分（惩罚把“具体建筑查询”退化成整座城市/行政区中心的结果）
    var gran = String(cand.granularity || 'district');
    var askedSpecific = targetTokens.length > 0 || (baseRes && (baseRes.source === 'offline_district' || baseRes.source === 'curated_place' || baseRes.source === 'offline_city'));
    var tier = 'district';
    if (gran === 'building' || gran === 'point_address') {
      score += 40;
      tier = 'building';
    } else if (gran === 'landmark' || gran === 'place') {
      score += 32;
      tier = 'building';
    } else if (gran === 'street') {
      score += 22;
      tier = 'street';
    } else if (gran === 'district') {
      score += askedSpecific ? -8 : 6;
      tier = 'district';
    } else if (gran === 'city') {
      score += askedSpecific ? -34 : 2;
      tier = 'city';
    }

    // 数据源可信度分
    var prov = String(cand.provider || '');
    if (prov === 'amap_poi' || prov === 'amap_geo') score += 26;
    else if (prov === 'arcgis') score += (Number(cand.providerScore) >= 92 ? 22 : (Number(cand.providerScore) >= 82 ? 14 : 4));
    else if (prov === 'nominatim') score += 16;
    else if (prov === 'photon') score += 8;

    // 距离已知锚点越近越优
    if (baseRes && isFinite(baseRes.lon) && isFinite(baseRes.lat) && baseRes.source !== 'provisional_default') {
      var dKm = haversineKm(baseRes.lon, baseRes.lat, cand.lon, cand.lat);
      if (dKm <= 1.5) score += 16;
      else if (dKm <= 6) score += 11;
      else if (dKm <= 18) score += 5;
      else if (dKm > 35) score -= 12;
    }

    // 跨源共识加分：不同地理编码引擎在 350 米内达成一致时，精度极高！
    if (Array.isArray(allCands) && allCands.length > 1) {
      for (var j = 0; j < allCands.length; j++) {
        var other = allCands[j];
        if (!other || other === cand || !other.provider || other.provider === prov) continue;
        if (isFinite(other.lon) && isFinite(other.lat) && haversineKm(cand.lon, cand.lat, other.lon, other.lat) <= 0.35) {
          score += 22;
          break;
        }
      }
    }

    return { score: score, tier: tier, matchedCount: matchedCount };
  }

  function pickBestGeocodeCandidate(cands, baseRes) {
    if (!Array.isArray(cands) || !cands.length) return null;
    var best = null;
    var bestMeta = null;
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      var m = scoreGeocodeCandidate(c, baseRes, cands);
      if (m.score <= -9000) continue;
      if (!bestMeta || m.score > bestMeta.score) {
        best = c;
        bestMeta = m;
      }
    }
    if (!best) return null;
    // 若用户明明要求精确定位某个具体建筑，但联网只返回了粗行政区/城市中心，或分数过低（如噪声 POI），拒绝覆盖（回退离线锚点）
    if (baseRes && (baseRes.source === 'offline_district' || baseRes.source === 'curated_place' || baseRes.source === 'prose_anchored')) {
      if (bestMeta.score < 45) return null;
      if (bestMeta.tier === 'city' || (bestMeta.tier === 'district' && bestMeta.matchedCount === 0)) {
        return null;
      }
      if (Array.isArray(baseRes.targetTokens) && baseRes.targetTokens.length > 0 && bestMeta.matchedCount === 0 && bestMeta.score < 62) {
        return null;
      }
    }
    return Object.assign({}, best, { _score: bestMeta.score, precisionTier: bestMeta.tier, matchedCount: bestMeta.matchedCount });
  }

  // ==================== 6. 离线快速搜地（供顶部搜索框 0ms 本地结果使用） ====================
  function searchOfflineGeo(keyword, places, citiesObj, limit) {
    var kw = normalizeText(keyword).toLowerCase();
    var maxN = limit || 8;
    var out = [];
    var seen = Object.create(null);
    if (!kw) return out;

    // 1) 精选地标
    if (Array.isArray(places)) {
      for (var i = 0; i < places.length && out.length < maxN; i++) {
        var p = places[i];
        var c = citiesObj && citiesObj[p.cityId];
        var hay = [p.name, p.zone, p.summary, c ? c.name : ''].join(' ').toLowerCase();
        if (hay.indexOf(kw) !== -1) {
          seen['p:' + p.id] = 1;
          out.push({
            kind: 'curated',
            id: p.id,
            name: p.name,
            sub: p.zone || (c ? c.name : ''),
            lon: p.lon,
            lat: p.lat,
            cityId: p.cityId || null,
            zoom: 14.2,
            place: p
          });
        }
      }
    }

    // 2) 离线精准地标、行政区与商圈
    for (var d = 0; d < DISTRICTS.length && out.length < maxN; d++) {
      var it = DISTRICTS[d];
      var hayD = [it[0], (it[1] || []).join(' '), it[2], it[4]].join(' ').toLowerCase();
      if (hayD.indexOf(kw) !== -1) {
        var dk = 'd:' + it[2] + ':' + it[0];
        if (seen[dk]) continue;
        seen[dk] = 1;
        out.push({
          kind: it[7] === 'landmark' ? 'landmark' : 'district',
          id: 'geo_dist_' + d,
          name: it[0],
          sub: it[2] + (it[4] && it[4] !== it[0] ? (' · ' + it[4]) : ''),
          lon: it[5],
          lat: it[6],
          cityId: it[3],
          zoom: zoomForGranularity(it[7]),
          cityName: it[2],
          districtName: it[4]
        });
      }
    }

    // 3) 离线扩展城市
    for (var k = 0; k < EXTRA_CITIES.length && out.length < maxN; k++) {
      var ec = EXTRA_CITIES[k];
      if (ec[0].toLowerCase().indexOf(kw) !== -1) {
        var ck = 'c:' + ec[0];
        if (seen[ck]) continue;
        seen[ck] = 1;
        out.push({
          kind: 'city',
          id: 'geo_city_' + k,
          name: ec[0],
          sub: '城市中心',
          lon: ec[1],
          lat: ec[2],
          cityId: null,
          zoom: 11.8,
          cityName: ec[0],
          districtName: ''
        });
      }
    }

    return out;
  }

  // ==================== 7. 地图几何与真实路线辅助纯算法 ====================
  function buildCirclePolygon(lon, lat, radiusKm, steps) {
    var n = Math.max(16, steps || 48);
    var rKm = Math.max(0.04, Number(radiusKm) || 0.18);
    var coords = [];
    var latRad = lat * Math.PI / 180;
    var dLat = rKm / 111.32;
    var dLon = rKm / (111.32 * Math.max(0.15, Math.cos(latRad)));
    for (var i = 0; i <= n; i++) {
      var ang = (i / n) * Math.PI * 2;
      coords.push([lon + Math.cos(ang) * dLon, lat + Math.sin(ang) * dLat]);
    }
    return {
      type: 'FeatureCollection',
      features: [{
        type: 'Feature',
        properties: { radiusKm: rKm },
        geometry: { type: 'Polygon', coordinates: [coords] }
      }]
    };
  }

  function buildGreatCircleArc(from, to, steps) {
    var n = Math.max(16, steps || 64);
    var rad = Math.PI / 180;
    var deg = 180 / Math.PI;
    var lat1 = from.lat * rad, lon1 = from.lon * rad;
    var lat2 = to.lat * rad, lon2 = to.lon * rad;
    var x1 = Math.cos(lat1) * Math.cos(lon1), y1 = Math.cos(lat1) * Math.sin(lon1), z1 = Math.sin(lat1);
    var x2 = Math.cos(lat2) * Math.cos(lon2), y2 = Math.cos(lat2) * Math.sin(lon2), z2 = Math.sin(lat2);
    var dot = Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2));
    var omega = Math.acos(dot);
    var sinO = Math.sin(omega);
    var pts = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n;
      var x, y, z;
      if (sinO < 1e-6) {
        x = x1; y = y1; z = z1;
      } else {
        var a = Math.sin((1 - t) * omega) / sinO;
        var b = Math.sin(t * omega) / sinO;
        x = a * x1 + b * x2;
        y = a * y1 + b * y2;
        z = a * z1 + b * z2;
      }
      var lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * deg;
      var lon = Math.atan2(y, x) * deg;
      pts.push([lon, lat]);
    }
    for (var j = 1; j < pts.length; j++) {
      while (pts[j][0] - pts[j - 1][0] > 180) pts[j][0] -= 360;
      while (pts[j][0] - pts[j - 1][0] < -180) pts[j][0] += 360;
    }
    return {
      type: 'Feature',
      properties: { mode: 'flight' },
      geometry: { type: 'LineString', coordinates: pts }
    };
  }

  function estimateRealisticDurationSec(distanceMeters, mode, osrmDurationSec) {
    var d = Math.max(0, Number(distanceMeters) || 0);
    var rawSec = Math.max(0, Number(osrmDurationSec) || 0);
    if (mode === 'foot') {
      return Math.max(60, Math.round(d / 1.25));
    }
    if (mode === 'flight') {
      var cruiseSec = (d / 1000) / 820 * 3600;
      return Math.max(2400, Math.round(cruiseSec + 1800));
    }
    if (rawSec > 0) {
      var avgKmh = (d / 1000) / (rawSec / 3600);
      if (avgKmh > 120) return Math.round((d / 1000) / 85 * 3600);
      if (d < 15000 && avgKmh > 42) return Math.round((d / 1000) / 30 * 3600);
      return Math.round(rawSec);
    }
    return Math.max(120, Math.round((d / 1000) / (d < 20000 ? 30 : 75) * 3600));
  }

  function formatDistanceZh(meters) {
    var m = Math.max(0, Number(meters) || 0);
    if (m < 1000) return Math.round(m) + ' 米';
    if (m < 100000) return (m / 1000).toFixed(1).replace(/\.0$/, '') + ' km';
    return Math.round(m / 1000).toLocaleString() + ' km';
  }

  function formatDurationZh(sec) {
    var mins = Math.max(1, Math.round((Number(sec) || 0) / 60));
    if (mins < 60) return mins + ' 分钟';
    var h = Math.floor(mins / 60);
    var r = mins % 60;
    return r ? (h + ' 小时 ' + r + ' 分钟') : (h + ' 小时');
  }

  function formatRouteStepZh(step) {
    if (!step) return '';
    var m = step.maneuver || {};
    var type = String(m.type || '');
    var mod = String(m.modifier || '');
    var road = String(step.name || step.ref || '').trim();
    var dist = Number(step.distance) || 0;
    var distStr = dist >= 15 ? formatDistanceZh(dist) : '';

    var dirMap = {
      'left': '左转',
      'right': '右转',
      'sharp left': '向左急转',
      'sharp right': '向右急转',
      'slight left': '向左前方行驶',
      'slight right': '向右前方行驶',
      'straight': '直行',
      'uturn': '掉头'
    };
    var dir = dirMap[mod] || '';

    var text = '';
    if (type === 'depart') {
      text = road ? ('从 ' + road + ' 出发') : '从当前位置出发';
    } else if (type === 'arrive') {
      text = road ? ('到达目的地（' + road + '）') : '到达目的地';
    } else if (type === 'roundabout' || type === 'rotary') {
      var exitNo = m.exit ? ('第 ' + m.exit + ' 出口驶出') : '驶出环岛';
      text = '进入环岛，' + exitNo + (road ? ('进入 ' + road) : '');
    } else if (type === 'merge' || type === 'on ramp' || type === 'off ramp') {
      text = (dir || '汇入') + (road ? ('进入 ' + road) : '主路');
    } else if (type === 'fork') {
      text = '岔路' + (dir || '前行') + (road ? ('进入 ' + road) : '');
    } else if (type === 'new name' || type === 'continue') {
      text = road ? ('沿 ' + road + ' 继续前行') : '继续直行';
    } else {
      text = (dir || '前行') + (road ? ('进入 ' + road) : '');
    }
    return distStr && type !== 'arrive' ? (text + ' · ' + distStr) : text;
  }

  var api = {
    VERSION: '1.0.11',
    DISTRICTS: DISTRICTS,
    EXTRA_CITIES: EXTRA_CITIES,
    DEFAULT_PROVISIONAL: DEFAULT_PROVISIONAL,
    isPlaceholderLocation: isPlaceholderLocation,
    parseExplicitCoords: parseExplicitCoords,
    segmentChineseAddress: segmentChineseAddress,
    haversineKm: haversineKm,
    zoomForGranularity: zoomForGranularity,
    radiusForGranularity: radiusForGranularity,
    extractCleanGeoQuery: extractCleanGeoQuery,
    buildGeocodeQueryLadder: buildGeocodeQueryLadder,
    buildReverseSearchPlan: buildReverseSearchPlan,
    extractOpeningCityHint: extractOpeningCityHint,
    extractProseLocationCandidates: extractProseLocationCandidates,
    resolveLocationOffline: resolveLocationOffline,
    isGeocodeSanityOk: isGeocodeSanityOk,
    scoreGeocodeCandidate: scoreGeocodeCandidate,
    pickBestGeocodeCandidate: pickBestGeocodeCandidate,
    searchOfflineGeo: searchOfflineGeo,
    buildCirclePolygon: buildCirclePolygon,
    buildGreatCircleArc: buildGreatCircleArc,
    estimateRealisticDurationSec: estimateRealisticDurationSec,
    formatDistanceZh: formatDistanceZh,
    formatDurationZh: formatDurationZh,
    formatRouteStepZh: formatRouteStepZh
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.__SHN_GEO_INDEX__ = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
