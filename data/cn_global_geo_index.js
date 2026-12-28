// data/cn_global_geo_index.js — 万界神豪 · 都市地图 v1.0.6 离线区县/商圈坐标索引、室内回溯定位与路线几何纯模块
// 同时支持浏览器（window.__SHN_GEO_INDEX__）与 Node.js（module.exports）
(function (root) {
  'use strict';

  // ==================== 1. 重点都市行政区与高频商圈（[名称, 别名数组, 所属城市名, cityId或null, 行政区名, 经度, 纬度, 粒度('biz'|'district')]） ====================
  var DISTRICTS = [
    // 上海 16 区 + 高频商圈/顶豪
    ['陆家嘴', ['浦东陆家嘴', '小陆家嘴', '国金中心', '上海中心', '环球金融中心', '东方明珠'], '上海', 'shanghai', '浦东新区', 121.5015, 31.2362, 'biz'],
    ['外滩', ['外滩万国建筑群', '外滩源', '和平饭店', '中山东一路'], '上海', 'shanghai', '黄浦区', 121.4902, 31.2392, 'biz'],
    ['汤臣一品', ['滨江凯旋门', '中粮海景壹号', '翠湖天地'], '上海', 'shanghai', '浦东新区', 121.4998, 31.2335, 'biz'],
    ['新天地', ['思南公馆', '淮海中路', '淮海路', '环贸iapm', '复兴公园'], '上海', 'shanghai', '黄浦区', 121.4748, 31.2196, 'biz'],
    ['南京西路', ['静安寺', '恒隆广场', '静安嘉里', '太古汇'], '上海', 'shanghai', '静安区', 121.4518, 31.2275, 'biz'],
    ['南京东路', ['人民广场', '豫园', '城隍庙'], '上海', 'shanghai', '黄浦区', 121.4752, 31.2334, 'biz'],
    ['徐家汇', ['港汇恒隆', '美罗城', '衡山路', '武康路', '安福路', '衡复风貌区'], '上海', 'shanghai', '徐汇区', 121.4368, 31.1948, 'biz'],
    ['漕河泾', ['漕河泾开发区', '田林'], '上海', 'shanghai', '徐汇区', 121.4048, 31.1704, 'biz'],
    ['徐汇滨江', ['西岸', '龙华'], '上海', 'shanghai', '徐汇区', 121.4565, 31.1642, 'biz'],
    ['张江', ['张江高科', '张江科学城'], '上海', 'shanghai', '浦东新区', 121.5920, 31.2042, 'biz'],
    ['前滩', ['前滩太古里', '世博园'], '上海', 'shanghai', '浦东新区', 121.4820, 31.1538, 'biz'],
    ['世纪公园', ['联洋', '花木', '碧云', '御翠园'], '上海', 'shanghai', '浦东新区', 121.5515, 31.2175, 'biz'],
    ['北外滩', ['白玉兰广场', '来福士北外滩'], '上海', 'shanghai', '虹口区', 121.4985, 31.2505, 'biz'],
    ['五角场', ['合生汇', '复旦大学', '大学路'], '上海', 'shanghai', '杨浦区', 121.5145, 31.3005, 'biz'],
    ['虹桥', ['虹桥商务区', '虹桥枢纽', '古北', '虹桥机场'], '上海', 'shanghai', '长宁区', 121.3465, 31.1955, 'biz'],
    ['大宁', ['大宁国际', '苏河湾'], '上海', 'shanghai', '静安区', 121.4525, 31.2768, 'biz'],
    ['迪士尼', ['上海迪士尼', '浦东机场'], '上海', 'shanghai', '浦东新区', 121.6580, 31.1440, 'biz'],
    ['黄浦区', ['黄浦'], '上海', 'shanghai', '黄浦区', 121.4844, 31.2317, 'district'],
    ['徐汇区', ['徐汇'], '上海', 'shanghai', '徐汇区', 121.4365, 31.1885, 'district'],
    ['长宁区', ['长宁', '中山公园'], '上海', 'shanghai', '长宁区', 121.4246, 31.2204, 'district'],
    ['静安区', ['静安'], '上海', 'shanghai', '静安区', 121.4472, 31.2289, 'district'],
    ['普陀区', ['普陀', '环球港'], '上海', 'shanghai', '普陀区', 121.3970, 31.2495, 'district'],
    ['虹口区', ['虹口'], '上海', 'shanghai', '虹口区', 121.5051, 31.2646, 'district'],
    ['杨浦区', ['杨浦'], '上海', 'shanghai', '杨浦区', 121.5260, 31.2595, 'district'],
    ['浦东新区', ['浦东'], '上海', 'shanghai', '浦东新区', 121.5444, 31.2215, 'district'],
    ['闵行区', ['闵行', '莘庄', '七宝', '紫竹'], '上海', 'shanghai', '闵行区', 121.3817, 31.1128, 'district'],
    ['宝山区', ['宝山'], '上海', 'shanghai', '宝山区', 121.4896, 31.4045, 'district'],
    ['嘉定区', ['嘉定', '南翔'], '上海', 'shanghai', '嘉定区', 121.2655, 31.3747, 'district'],
    ['松江区', ['松江', '佘山'], '上海', 'shanghai', '松江区', 121.2277, 31.0322, 'district'],
    ['青浦区', ['青浦', '朱家角'], '上海', 'shanghai', '青浦区', 121.1242, 31.1497, 'district'],
    ['奉贤区', ['奉贤'], '上海', 'shanghai', '奉贤区', 121.4741, 30.9180, 'district'],
    ['金山区', ['金山'], '上海', 'shanghai', '金山区', 121.3416, 30.7416, 'district'],
    ['崇明区', ['崇明'], '上海', 'shanghai', '崇明区', 121.3975, 31.6228, 'district'],

    // 北京 16 区 + 核心商圈
    ['国贸', ['北京CBD', '大望路', 'SKP', '华贸', '建国门'], '北京', 'beijing', '朝阳区', 116.4618, 39.9096, 'biz'],
    ['三里屯', ['工体', '太古里三里屯', '使馆区', '亮马桥'], '北京', 'beijing', '朝阳区', 116.4545, 39.9368, 'biz'],
    ['什刹海', ['后海', '南锣鼓巷', '鼓楼大街', '恭王府'], '北京', 'beijing', '西城区', 116.3885, 39.9408, 'biz'],
    ['中关村', ['五道口', '清华大学', '北京大学', '海淀黄庄', '上地', '西二旗'], '北京', 'beijing', '海淀区', 116.3168, 39.9835, 'biz'],
    ['望京', ['望京SOHO', '798艺术区', '酒仙桥'], '北京', 'beijing', '朝阳区', 116.4795, 39.9965, 'biz'],
    ['金融街', ['西单', '复兴门'], '北京', 'beijing', '西城区', 116.3608, 39.9145, 'biz'],
    ['王府井', ['东方广场', '故宫', '天安门', '前门'], '北京', 'beijing', '东城区', 116.4108, 39.9140, 'biz'],
    ['亦庄', ['北京经开区'], '北京', 'beijing', '大兴区', 116.5065, 39.7955, 'biz'],
    ['东城区', ['东城'], '北京', 'beijing', '东城区', 116.4164, 39.9284, 'district'],
    ['西城区', ['西城'], '北京', 'beijing', '西城区', 116.3659, 39.9123, 'district'],
    ['朝阳区', ['朝阳', '朝阳公园', '奥森', '鸟巢'], '北京', 'beijing', '朝阳区', 116.4431, 39.9215, 'district'],
    ['海淀区', ['海淀', '颐和园', '香山'], '北京', 'beijing', '海淀区', 116.2981, 39.9593, 'district'],
    ['丰台区', ['丰台', '丽泽'], '北京', 'beijing', '丰台区', 116.2869, 39.8585, 'district'],
    ['石景山区', ['石景山'], '北京', 'beijing', '石景山区', 116.2229, 39.9056, 'district'],
    ['通州区', ['通州', '环球影城'], '北京', 'beijing', '通州区', 116.6571, 39.9097, 'district'],
    ['顺义区', ['顺义', '中央别墅区', '首都机场'], '北京', 'beijing', '顺义区', 116.6542, 40.1302, 'district'],
    ['昌平区', ['昌平', '回龙观'], '北京', 'beijing', '昌平区', 116.2312, 40.2207, 'district'],
    ['大兴区', ['大兴', '大兴机场'], '北京', 'beijing', '大兴区', 116.3414, 39.7269, 'district'],

    // 深圳
    ['深圳湾', ['后海', '深圳湾一号', '深圳湾万象城', '春笋'], '深圳', 'shenzhen', '南山区', 113.9498, 22.5175, 'biz'],
    ['科技园', ['粤海街道', '高新园', '腾讯大厦', '海岸城'], '深圳', 'shenzhen', '南山区', 113.9445, 22.5405, 'biz'],
    ['前海', ['蛇口', '海上世界', '太子湾'], '深圳', 'shenzhen', '南山区', 113.8965, 22.5210, 'biz'],
    ['华侨城', ['香蜜湖', '欢乐海岸', '世界之窗'], '深圳', 'shenzhen', '南山区', 113.9860, 22.5365, 'biz'],
    ['福田CBD', ['平安金融中心', '购物公园', '市民中心', '车公庙'], '深圳', 'shenzhen', '福田区', 114.0558, 22.5335, 'biz'],
    ['南山区', ['南山'], '深圳', 'shenzhen', '南山区', 113.9304, 22.5333, 'district'],
    ['福田区', ['福田'], '深圳', 'shenzhen', '福田区', 114.0550, 22.5215, 'district'],
    ['罗湖区', ['罗湖', '东门', '万象城罗湖'], '深圳', 'shenzhen', '罗湖区', 114.1317, 22.5484, 'district'],
    ['宝安区', ['宝安', '宝安中心'], '深圳', 'shenzhen', '宝安区', 113.8831, 22.5537, 'district'],
    ['龙华区', ['龙华'], '深圳', 'shenzhen', '龙华区', 114.0443, 22.6967, 'district'],
    ['龙岗区', ['龙岗'], '深圳', 'shenzhen', '龙岗区', 114.2469, 22.7210, 'district'],
    ['盐田区', ['盐田', '大梅沙'], '深圳', 'shenzhen', '盐田区', 114.2368, 22.5570, 'district'],

    // 广州
    ['珠江新城', ['花城广场', '太古汇广州', '天环', '猎德', '广州塔', '小蛮腰'], '广州', 'guangzhou', '天河区', 113.3248, 23.1195, 'biz'],
    ['琶洲', ['广交会'], '广州', 'guangzhou', '海珠区', 113.3625, 23.1008, 'biz'],
    ['天河区', ['天河', '体育西路'], '广州', 'guangzhou', '天河区', 113.3614, 23.1246, 'district'],
    ['越秀区', ['越秀', '北京路', '东山口'], '广州', 'guangzhou', '越秀区', 113.2668, 23.1290, 'district'],
    ['海珠区', ['海珠'], '广州', 'guangzhou', '海珠区', 113.3174, 23.0837, 'district'],
    ['荔湾区', ['荔湾', '沙面', '上下九'], '广州', 'guangzhou', '荔湾区', 113.2443, 23.1259, 'district'],
    ['番禺区', ['番禺', '长隆'], '广州', 'guangzhou', '番禺区', 113.3842, 22.9377, 'district'],
    ['白云区', ['白云'], '广州', 'guangzhou', '白云区', 113.2732, 23.1579, 'district'],
    ['黄埔区广州', ['广州黄埔', '科学城'], '广州', 'guangzhou', '黄埔区', 113.4597, 23.1064, 'district'],

    // 杭州
    ['西湖', ['湖滨', '断桥', '雷峰塔', '武林广场', '杭州大厦'], '杭州', 'hangzhou', '西湖区', 120.1535, 30.2545, 'biz'],
    ['钱江新城', ['万象城杭州', '市民中心杭州', '日月同辉'], '杭州', 'hangzhou', '上城区', 120.2115, 30.2465, 'biz'],
    ['未来科技城', ['阿里巴巴西溪', '欧美金融城'], '杭州', 'hangzhou', '余杭区', 120.0155, 30.2785, 'biz'],
    ['奥体', ['莲花碗', '钱江世纪城'], '杭州', 'hangzhou', '萧山区', 120.2325, 30.2320, 'biz'],
    ['上城区', ['上城'], '杭州', 'hangzhou', '上城区', 120.1693, 30.2426, 'district'],
    ['拱墅区', ['拱墅', '武林'], '杭州', 'hangzhou', '拱墅区', 120.1419, 30.3190, 'district'],
    ['西湖区', ['西湖区'], '杭州', 'hangzhou', '西湖区', 120.1298, 30.2595, 'district'],
    ['滨江区', ['滨江'], '杭州', 'hangzhou', '滨江区', 120.2119, 30.2084, 'district'],
    ['余杭区', ['余杭'], '杭州', 'hangzhou', '余杭区', 120.2994, 30.4188, 'district'],
    ['萧山区', ['萧山'], '杭州', 'hangzhou', '萧山区', 120.2645, 30.1851, 'district'],

    // 成都 & 重庆
    ['太古里', ['春熙路', 'IFS', '远洋太古里', '兰桂坊成都'], '成都', 'chengdu', '锦江区', 104.0815, 30.6538, 'biz'],
    ['金融城', ['交子大道', '双子塔成都', '环球中心'], '成都', 'chengdu', '高新区', 104.0665, 30.5788, 'biz'],
    ['宽窄巷子', ['锦里', '武侯祠', '玉林路'], '成都', 'chengdu', '青羊区', 104.0535, 30.6635, 'biz'],
    ['锦江区', ['锦江'], '成都', 'chengdu', '锦江区', 104.0835, 30.6561, 'district'],
    ['青羊区', ['青羊'], '成都', 'chengdu', '青羊区', 104.0615, 30.6739, 'district'],
    ['武侯区', ['武侯'], '成都', 'chengdu', '武侯区', 104.0430, 30.6423, 'district'],
    ['高新区成都', ['成都高新', '天府软件园'], '成都', 'chengdu', '高新区', 104.0648, 30.5885, 'district'],
    ['成华区', ['成华', '东郊记忆'], '成都', 'chengdu', '成华区', 104.1019, 30.6599, 'district'],
    ['天府新区', ['兴隆湖', '麓湖'], '成都', 'chengdu', '天府新区', 104.0750, 30.4450, 'district'],
    ['解放碑', ['洪崖洞', '来福士重庆', '朝天门'], '重庆', 'chongqing', '渝中区', 106.5772, 29.5572, 'biz'],
    ['观音桥', ['北城天街', '江北嘴'], '重庆', 'chongqing', '江北区', 106.5335, 29.5758, 'biz'],
    ['渝中区', ['渝中'], '重庆', 'chongqing', '渝中区', 106.5689, 29.5527, 'district'],
    ['江北区', ['江北'], '重庆', 'chongqing', '江北区', 106.5743, 29.6066, 'district'],
    ['南岸区', ['南岸', '南滨路'], '重庆', 'chongqing', '南岸区', 106.5635, 29.5231, 'district'],
    ['渝北区', ['渝北', '照母山'], '重庆', 'chongqing', '渝北区', 106.6307, 29.7182, 'district'],

    // 南京 / 武汉 / 苏州 / 西安 / 天津 / 青岛 / 厦门 / 长沙 / 郑州 / 福州 / 港澳台
    ['新街口', ['德基广场', '南京新街口'], '南京', null, '秦淮区', 118.7841, 32.0418, 'biz'],
    ['夫子庙', ['秦淮河', '老门东'], '南京', null, '秦淮区', 118.7892, 32.0209, 'biz'],
    ['河西', ['河西新城', '元通', '南京奥体'], '南京', null, '建邺区', 118.7245, 31.9995, 'biz'],
    ['鼓楼区', ['南京鼓楼', '鼓楼', '湖南路', '南京大学'], '南京', null, '鼓楼区', 118.7697, 32.0663, 'district'],
    ['玄武区', ['玄武', '玄武湖', '紫金山'], '南京', null, '玄武区', 118.7977, 32.0486, 'district'],
    ['秦淮区', ['秦淮'], '南京', null, '秦淮区', 118.7946, 32.0391, 'district'],
    ['建邺区', ['建邺'], '南京', null, '建邺区', 118.7316, 32.0037, 'district'],
    ['江宁区', ['江宁', '百家湖'], '南京', null, '江宁区', 118.8400, 31.9526, 'district'],
    ['栖霞区', ['栖霞', '仙林'], '南京', null, '栖霞区', 118.9091, 32.0962, 'district'],

    ['楚河汉街', ['汉街', '东湖', '武汉大学', '街道口'], '武汉', null, '武昌区', 114.3375, 30.5565, 'biz'],
    ['江汉路', ['汉口江滩', '武广', '恒隆武汉'], '武汉', null, '江汉区', 114.2895, 30.5808, 'biz'],
    ['光谷', ['光谷广场', '东湖高新'], '武汉', null, '洪山区', 114.4005, 30.5055, 'biz'],
    ['武昌区', ['武昌', '黄鹤楼'], '武汉', null, '武昌区', 114.3159, 30.5539, 'district'],
    ['江汉区', ['江汉'], '武汉', null, '江汉区', 114.2709, 30.6015, 'district'],
    ['江岸区', ['江岸'], '武汉', null, '江岸区', 114.3094, 30.5998, 'district'],
    ['洪山区', ['洪山'], '武汉', null, '洪山区', 114.3438, 30.4999, 'district'],
    ['汉阳区', ['汉阳'], '武汉', null, '汉阳区', 114.2185, 30.5542, 'district'],

    ['金鸡湖', ['东方之门', '苏州中心', '李公堤', '园区'], '苏州', null, '工业园区', 120.6845, 31.3168, 'biz'],
    ['工业园区', ['苏州工业园区', '苏州园区'], '苏州', null, '工业园区', 120.7205, 31.3265, 'district'],
    ['姑苏区', ['姑苏', '观前街', '平江路', '拙政园'], '苏州', null, '姑苏区', 120.6196, 31.3180, 'district'],
    ['虎丘区', ['苏州高新区', '狮山'], '苏州', null, '虎丘区', 120.5734, 31.2953, 'district'],

    ['大唐不夜城', ['大雁塔', '曲江', '小寨', '赛格'], '西安', null, '雁塔区', 108.9642, 34.2125, 'biz'],
    ['雁塔区', ['雁塔'], '西安', null, '雁塔区', 108.9486, 34.2225, 'district'],
    ['碑林区', ['碑林', '钟楼', '回民街'], '西安', null, '碑林区', 108.9470, 34.2540, 'district'],
    ['莲湖区', ['莲湖'], '西安', null, '莲湖区', 108.9401, 34.2671, 'district'],
    ['未央区', ['未央'], '西安', null, '未央区', 108.9468, 34.2929, 'district'],

    ['和平区天津', ['天津和平', '五大道', '滨江道', '小白楼'], '天津', null, '和平区', 117.2146, 39.1172, 'district'],
    ['河西区', ['天津河西'], '天津', null, '河西区', 117.2233, 39.1095, 'district'],
    ['南开区', ['南开', '南开大学'], '天津', null, '南开区', 117.1507, 39.1382, 'district'],
    ['滨海新区', ['滨海', '塘沽'], '天津', null, '滨海新区', 117.6981, 39.0266, 'district'],

    ['五四广场', ['奥帆中心', '市南', '市南区', '八大关', '栈桥'], '青岛', null, '市南区', 120.3805, 36.0635, 'district'],
    ['崂山区', ['崂山', '石老人'], '青岛', null, '崂山区', 120.4692, 36.1072, 'district'],
    ['思明区', ['思明', '中山路厦门', '鼓浪屿', '环岛路'], '厦门', null, '思明区', 118.0823, 24.4454, 'district'],
    ['湖里区', ['湖里'], '厦门', null, '湖里区', 118.1462, 24.5125, 'district'],
    ['五一广场', ['IFS长沙', '橘子洲', '太平老街', '岳麓山'], '长沙', null, '芙蓉区', 112.9765, 28.1955, 'biz'],
    ['芙蓉区', ['芙蓉'], '长沙', null, '芙蓉区', 113.0318, 28.1844, 'district'],
    ['岳麓区', ['岳麓', '梅溪湖'], '长沙', null, '岳麓区', 112.9313, 28.2351, 'district'],
    ['天心区', ['天心'], '长沙', null, '天心区', 112.9899, 28.1127, 'district'],
    ['郑东新区', ['大玉米', '千玺广场'], '郑州', null, '金水区', 113.7325, 34.7725, 'biz'],
    ['金水区', ['金水'], '郑州', null, '金水区', 113.6606, 34.8002, 'district'],
    ['三坊七巷', ['福州鼓楼', '台江'], '福州', null, '鼓楼区', 119.2975, 26.0825, 'biz'],
    ['亚龙湾', ['海棠湾', '三亚湾', '鹿回头'], '三亚', 'sanya', '吉阳区', 109.6350, 18.2020, 'biz'],

    // 港澳台
    ['中环', ['兰桂坊', '置地广场', 'IFC香港', '金钟'], '香港', 'hongkong', '中西区', 114.1588, 22.2819, 'biz'],
    ['尖沙咀', ['维多利亚港', '海港城', 'K11香港', '半岛酒店'], '香港', 'hongkong', '油尖旺区', 114.1722, 22.2988, 'biz'],
    ['铜锣湾', ['时代广场香港', '湾仔'], '香港', 'hongkong', '湾仔区', 114.1849, 22.2800, 'biz'],
    ['太平山', ['山顶', '半山', '浅水湾', '深水湾'], '香港', 'hongkong', '中西区', 114.1455, 22.2759, 'biz'],
    ['旺角', ['九龙', '油麻地'], '香港', 'hongkong', '油尖旺区', 114.1694, 22.3193, 'district'],
    ['路氹', ['路氹城', '威尼斯人', '永利皇宫', '银河澳门', '新葡京'], '澳门', 'macau', '路氹城', 113.5625, 22.1480, 'biz'],
    ['信义区', ['台北101', '信义计划区'], '台北', null, '信义区', 121.5645, 25.0330, 'district'],
    ['大安区', ['大安', '东区台北'], '台北', null, '大安区', 121.5435, 25.0265, 'district'],

    // 海外核心都市热门城区
    ['银座', ['银座六丁目', 'GINZA SIX', '筑地', '丸之内'], '东京', 'tokyo', '中央区', 139.7665, 35.6717, 'biz'],
    ['涩谷', ['涩谷区', '表参道', '原宿', '青山', '代官山'], '东京', 'tokyo', '涩谷区', 139.7016, 35.6595, 'district'],
    ['新宿', ['新宿区', '歌舞伎町', '伊势丹新宿'], '东京', 'tokyo', '新宿区', 139.7034, 35.6938, 'district'],
    ['港区东京', ['东京港区', '六本木', '麻布', '麻布十番', '东京塔', '赤坂', '台场'], '东京', 'tokyo', '港区', 139.7314, 35.6628, 'district'],
    ['千代田区', ['千代田', '秋叶原', '皇居'], '东京', 'tokyo', '千代田区', 139.7536, 35.6940, 'district'],
    ['心斋桥', ['道顿堀', '难波', '梅田'], '大阪', 'osaka', '中央区', 135.5013, 34.6723, 'biz'],
    ['祇园', ['清水寺', '岚山', '花见小路'], '京都', 'kyoto', '东山区', 135.7751, 35.0037, 'biz'],
    ['江南区', ['江南', '清潭洞', '狎鸥亭', '新沙洞', '三成洞'], '首尔', 'seoul', '江南区', 127.0475, 37.5172, 'district'],
    ['汉南洞', ['梨泰院', '龙山区', '南山塔'], '首尔', 'seoul', '龙山区', 127.0025, 37.5345, 'biz'],
    ['圣水洞', ['圣水', '首尔林'], '首尔', 'seoul', '城东区', 127.0560, 37.5445, 'biz'],
    ['明洞', ['弘大', '景福宫'], '首尔', 'seoul', '中区', 126.9855, 37.5636, 'biz'],
    ['滨海湾', ['金沙酒店', '鱼尾狮', '滨海湾花园'], '新加坡', 'singapore', '滨海湾', 103.8602, 1.2834, 'biz'],
    ['乌节路', ['乌节', '克拉码头', '武吉知马'], '新加坡', 'singapore', '乌节区', 103.8318, 1.3048, 'biz'],
    ['圣淘沙', ['圣淘沙湾'], '新加坡', 'singapore', '圣淘沙', 103.8275, 1.2494, 'biz'],
    ['曼哈顿', ['中城', '时代广场', '第五大道', '中央公园', '上东区', '亿万富豪街'], '纽约', 'newyork', '曼哈顿', -73.9742, 40.7614, 'district'],
    ['苏豪区', ['SoHo', '翠贝卡', '下曼哈顿'], '纽约', 'newyork', '曼哈顿', -74.0005, 40.7233, 'biz'],
    ['华尔街', ['金融区纽约', '世贸中心'], '纽约', 'newyork', '曼哈顿', -74.0113, 40.7069, 'biz'],
    ['布鲁克林', ['威廉斯堡', 'DUMBO'], '纽约', 'newyork', '布鲁克林', -73.9625, 40.6892, 'district'],
    ['比弗利山庄', ['罗迪欧大道', '好莱坞', '圣莫尼卡', '马里布'], '洛杉矶', 'losangeles', '比弗利山', -118.4004, 34.0736, 'district'],
    ['硅谷', ['帕洛阿尔托', '库比蒂诺', '渔人码头'], '旧金山', 'sanfrancisco', '硅谷', -122.1430, 37.4419, 'district'],
    ['香榭丽舍', ['凯旋门', '蒙田大道', '埃菲尔铁塔', '第8区', '第16区'], '巴黎', 'paris', '巴黎第八区', 2.3075, 48.8698, 'biz'],
    ['旺多姆广场', ['卢浮宫', '玛黑区', '左岸', '拉丁区', '歌剧院巴黎'], '巴黎', 'paris', '巴黎第一区', 2.3294, 48.8675, 'biz'],
    ['梅菲尔', ['骑士桥', '哈罗德', '肯辛顿', '海德公园', '邦德街'], '伦敦', 'london', '威斯敏斯特', -0.1478, 51.5095, 'biz'],
    ['伦敦金融城', ['金丝雀码头', '碎片大厦', '伦敦塔桥'], '伦敦', 'london', '金融城', -0.0910, 51.5135, 'biz'],
    ['迪拜市中心', ['哈利法塔', '迪拜购物中心'], '迪拜', 'dubai', '迪拜市中心', 55.2744, 25.1972, 'biz'],
    ['朱美拉棕榈岛', ['棕榈岛', '亚特兰蒂斯迪拜', '帆船酒店'], '迪拜', 'dubai', '棕榈岛', 55.1390, 25.1124, 'biz'],
    ['迪拜码头', ['Marina', 'JBR'], '迪拜', 'dubai', '迪拜码头', 55.1403, 25.0805, 'biz']
  ];

  // ==================== 2. 扩展离线城市表（覆盖中国主要地级市/省会及热门国际都市） ====================
  var EXTRA_CITIES = [
    ['南京', 118.7969, 32.0603], ['武汉', 114.3054, 30.5931], ['苏州', 120.5853, 31.2989],
    ['西安', 108.9398, 34.3416], ['天津', 117.2010, 39.0842], ['青岛', 120.3826, 36.0671],
    ['厦门', 118.0894, 24.4798], ['长沙', 112.9388, 28.2282], ['郑州', 113.6253, 34.7466],
    ['合肥', 117.2272, 31.8206], ['宁波', 121.5440, 29.8683], ['无锡', 120.3119, 31.4912],
    ['大连', 121.6147, 38.9140], ['沈阳', 123.4315, 41.8057], ['济南', 117.1201, 36.6512],
    ['福州', 119.2965, 26.0745], ['昆明', 102.8329, 24.8801], ['哈尔滨', 126.5350, 45.8038],
    ['长春', 125.3235, 43.8171], ['石家庄', 114.5149, 38.0428], ['太原', 112.5489, 37.8706],
    ['南昌', 115.8582, 28.6829], ['贵阳', 106.6302, 26.6477], ['南宁', 108.3665, 22.8170],
    ['海口', 110.1983, 20.0440], ['兰州', 103.8343, 36.0611], ['乌鲁木齐', 87.6168, 43.8256],
    ['银川', 106.2309, 38.4872], ['西宁', 101.7782, 36.6171], ['呼和浩特', 111.7492, 40.8426],
    ['拉萨', 91.1720, 29.6525], ['珠海', 113.5767, 22.2707], ['佛山', 113.1214, 23.0215],
    ['东莞', 113.7518, 23.0207], ['惠州', 114.4168, 23.1118], ['中山', 113.3928, 22.5176],
    ['汕头', 116.6819, 23.3541], ['温州', 120.6994, 27.9943], ['嘉兴', 120.7555, 30.7461],
    ['绍兴', 120.5802, 30.0298], ['金华', 119.6474, 29.0791], ['台州', 121.4208, 28.6564],
    ['常州', 119.9741, 31.8112], ['南通', 120.8943, 31.9802], ['扬州', 119.4129, 32.3942],
    ['徐州', 117.2841, 34.2058], ['烟台', 121.4479, 37.4638], ['威海', 122.1204, 37.5131],
    ['泉州', 118.6757, 24.8741], ['漳州', 117.6471, 24.5130], ['洛阳', 112.4540, 34.6197],
    ['宜昌', 111.2865, 30.6920], ['桂林', 110.2902, 25.2736], ['丽江', 100.2278, 26.8550],
    ['大理', 100.2676, 25.6065], ['西双版纳', 100.7979, 22.0077], ['景德镇', 117.1784, 29.2687],
    ['黄山', 118.3375, 29.7147], ['张家界', 110.4792, 29.1171], ['秦皇岛', 119.6005, 39.9354],
    ['保定', 115.4648, 38.8739], ['唐山', 118.1802, 39.6309], ['廊坊', 116.6838, 39.5380],
    ['绵阳', 104.6791, 31.4675], ['乐山', 103.7656, 29.5521], ['遵义', 106.9274, 27.7257],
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

  // 常见室内/车载/非地理场景关键词（用于识别模糊室内位置与清洗地理编码查询词）
  var INDOOR_NOISE_RE = /(主卧|次卧|卧室|客厅|浴室|卫生间|书房|阳台|厨房|衣帽间|地下室|电梯|走廊|楼梯|车库|地下车库|后座|副驾|驾驶座|车内|迈巴赫|劳斯莱斯|宾利|法拉利|保时捷|库里南|商务车|房车|游艇甲板|游艇内舱|私人飞机|机舱|头等舱|总统套房|行政套房|豪华套房|套房|客房|房间|包厢|包间|雅间|VIP包厢|贵宾室|休息室|会议室|办公室|总裁办公室|董事长办公室|大厅|大堂|前台|泳池边|更衣室|试衣间|化妆间|诊疗室|病房|咖啡馆|咖啡厅|茶室|酒吧卡座|卡座|餐厅|私房菜|会所|别墅内|庄园内|顶层复式|复式|公寓内|出租屋|家中|家里|床上|沙发上)/g;

  // 常见占位无效位置词（绝不触发联网地理编码，防止像“未知区域”误飞汕头澄海小路）
  var PLACEHOLDER_LOC_RE = /^(?:未知|未明确|暂未|待定|暂无|无|不详|秘密|神秘|某处|随机|探测中|加载中|未填写|未设定|默认|N\/A|unknown|none|--+|—+)(?:区域|地点|位置|地方|空间|场景|地址|城区|街道)?$/i;

  function isPlaceholderLocation(s) {
    var t = normalizeText(s);
    if (!t) return true;
    return PLACEHOLDER_LOC_RE.test(t);
  }

  var DEFAULT_PROVISIONAL = {
    lon: 121.4882,
    lat: 31.2378,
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
    geocodeQuery: ''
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
    if (g === 'place' || g === 'biz' || g === 'landmark') return 16.6;
    if (g === 'district' || g === 'provisional' || g === 'anchored') return 16.5;
    if (g === 'city') return 15.6;
    return 16.5;
  }

  function radiusForGranularity(g) {
    if (g === 'place' || g === 'biz' || g === 'landmark') return 0.14;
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

  // 提取室内/车载后缀与脱敏纯地理查询词
  function extractCleanGeoQuery(rawText, hintCityName) {
    var raw = normalizeText(rawText);
    if (isPlaceholderLocation(raw)) {
      return { cleanGeo: '', indoorScene: '', isPureIndoor: false };
    }
    var cleaned = stripDecor(raw);
    var indoorMatches = cleaned.match(INDOOR_NOISE_RE) || [];
    var indoorScene = indoorMatches.length ? indoorMatches.slice(-2).join('·') : '';

    // 按分隔符切段，剔除纯室内段和明显无地理意义的修饰
    var segs = cleaned.split(/[·•｜|\/／\-—–,，、\s]+/).map(function (x) { return x.trim(); }).filter(Boolean);
    var geoSegs = [];
    for (var i = 0; i < segs.length; i++) {
      var seg = segs[i];
      var strippedSeg = seg.replace(INDOOR_NOISE_RE, '').replace(/^(?:的|在|位于|某|一家|一间|顶层|楼上|楼下|室内|门外|附近|旁边|对面|内部)+/g, '').trim();
      if (!strippedSeg || strippedSeg.length < 2) continue;
      // 跳过纯数字楼层或纯门牌号（如 "32层"、"8802室"）
      if (/^(?:[A-Z]?\d+[层楼号栋座室F层]+|第?\d+[层楼])$/i.test(strippedSeg)) continue;
      geoSegs.push(strippedSeg);
    }

    var cleanGeo = geoSegs.join(' ').trim();
    var isPureIndoor = !cleanGeo && Boolean(indoorScene || raw.length > 0);
    if (cleanGeo && hintCityName && cleanGeo.indexOf(hintCityName.replace(/市$/, '')) === -1 && !/(省|市|国|州|都|府|县)/.test(cleanGeo)) {
      cleanGeo = hintCityName + ' ' + cleanGeo;
    }
    return {
      cleanGeo: cleanGeo,
      indoorScene: indoorScene || (isPureIndoor ? raw.slice(0, 18) : ''),
      isPureIndoor: isPureIndoor
    };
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
        var names = [c.name, c.name + '市'];
        if (c.en) names.push(c.en);
        for (var j = 0; j < names.length; j++) {
          var nm = names[j];
          if (nm && nm.length >= 2 && txt.toLowerCase().indexOf(nm.toLowerCase()) !== -1 && nm.length > bestLen) {
            bestLen = nm.length;
            best = { id: c.id, name: c.name, lon: c.lon, lat: c.lat, fromAtlas: true };
          }
        }
      }
    }
    for (var k = 0; k < EXTRA_CITIES.length; k++) {
      var ec = EXTRA_CITIES[k];
      var en0 = ec[0];
      if (en0 && txt.indexOf(en0) !== -1 && en0.length > bestLen) {
        bestLen = en0.length;
        best = { id: null, name: en0, lon: ec[1], lat: ec[2], fromAtlas: false };
      }
    }
    return best;
  }

  function matchDirectOffline(rawText, places, citiesObj) {
    var txt = normalizeText(rawText);
    if (isPlaceholderLocation(txt)) return null;
    var low = txt.toLowerCase();
    var cityHit = findCityInMap(txt, citiesObj);

    // 1) 精选 96 地标精确匹配（仅匹配具体地标名/分区名，绝不让泛写城市名冒充具体地标）
    var bestPlace = null;
    var bestPlaceScore = 0;
    if (Array.isArray(places)) {
      for (var i = 0; i < places.length; i++) {
        var p = places[i];
        if (!p || !p.name) continue;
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
            var score = tok.length * 10 + (cityHit && cityHit.id === p.cityId ? 8 : 0);
            if (score > bestPlaceScore) {
              bestPlaceScore = score;
              bestPlace = { place: p, tok: tok };
            }
          }
        }
      }
    }

    // 2) 内置重点行政区与高频商圈匹配（优先尊重文本中已出现的城市限定，防止“黄浦/鼓楼/和平”跨城串台）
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
      var dGran = item[7]; // 'biz' | 'district'

      // 若文本已明确提及另一座城市，跳过不同城市的重名区（如文本写“福州鼓楼”时不匹配“南京鼓楼”）
      if (cityHit && cityHit.name && cityHit.name !== dCityName) continue;

      var allNames = [mainName].concat(aliases);
      for (var a = 0; a < allNames.length; a++) {
        var kw = allNames[a];
        if (!kw || kw.length < 2) continue;
        if (low.indexOf(kw.toLowerCase()) !== -1) {
          var sc = kw.length * 10 + (dGran === 'biz' ? 14 : 4) + (cityHit && cityHit.name === dCityName ? 12 : 0);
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
              granularity: dGran === 'biz' ? 'place' : 'district'
            };
          }
        }
      }
    }

    var geoInfo = extractCleanGeoQuery(txt, cityHit ? cityHit.name : '');

    // 比较精选地标与离线区县商圈：若商圈/地标命中更具体则优先更细的那一个
    if (bestPlace && (!bestDist || bestPlaceScore >= bestDistScore)) {
      var bp = bestPlace.place;
      var bpCity = (citiesObj && citiesObj[bp.cityId]) || null;
      var bpParts = bp.name.split('·').map(function (s) { return s.trim(); }).filter(Boolean);
      var shortName = (bpParts.length > 1 && bpCity && bpParts[0] === bpCity.name) ? bpParts[1] : (bpParts[0] || bp.name);
      return {
        lon: bp.lon,
        lat: bp.lat,
        zoom: zoomForGranularity('place'),
        radiusKm: radiusForGranularity('place'),
        granularity: 'place',
        source: 'curated_place',
        cityId: bp.cityId || null,
        placeId: bp.id || null,
        cityName: bpCity ? bpCity.name : '',
        districtName: (bp.zone || '').split('·').pop().trim() || shortName,
        displayLabel: geoInfo.indoorScene ? (shortName + ' · ' + geoInfo.indoorScene) : shortName,
        rawText: txt,
        indoorScene: geoInfo.indoorScene,
        needsGeocode: false,
        geocodeQuery: ''
      };
    }

    if (bestDist) {
      // 若仅命中行政区（如“徐汇区”），但原文里还有更细的未收录街道/大厦（如“田林路XX号”），允许后台异步精确定位
      var residual = geoInfo.cleanGeo
        .replace(new RegExp(bestDist.cityName + '市?', 'g'), '')
        .replace(new RegExp(bestDist.districtName, 'g'), '')
        .replace(new RegExp(bestDist.matchedTok, 'g'), '')
        .replace(/[省市区县]/g, '')
        .trim();
      var hasFinerClue = bestDist.granularity === 'district' && residual.length >= 2 && !/^(?:附近|一带|中心|周边|某处)$/.test(residual);
      var lbl = bestDist.granularity === 'place'
        ? (bestDist.districtName && bestDist.districtName !== bestDist.name ? (bestDist.districtName.replace(/区$/, '') + '·' + bestDist.name) : bestDist.name)
        : (bestDist.cityName + '·' + bestDist.districtName);
      if (geoInfo.indoorScene) lbl = bestDist.name + ' · ' + geoInfo.indoorScene;
      return {
        lon: bestDist.lon,
        lat: bestDist.lat,
        zoom: zoomForGranularity(bestDist.granularity),
        radiusKm: radiusForGranularity(bestDist.granularity),
        granularity: bestDist.granularity,
        source: 'offline_district',
        cityId: bestDist.cityId,
        placeId: null,
        cityName: bestDist.cityName,
        districtName: bestDist.districtName,
        displayLabel: lbl,
        rawText: txt,
        indoorScene: geoInfo.indoorScene,
        needsGeocode: hasFinerClue,
        geocodeQuery: hasFinerClue ? geoInfo.cleanGeo : ''
      };
    }

    // 3) 仅命中城市级
    if (cityHit) {
      var cityResidual = geoInfo.cleanGeo
        .replace(new RegExp(cityHit.name + '市?', 'gi'), '')
        .replace(/^(?:中国|日本|美国|法国|英国|韩国|新加坡|阿联酋)\s*/g, '')
        .trim();
      var cityNeedsGeo = cityResidual.length >= 2;
      var cLabel = cityResidual && cityResidual.length <= 14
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
        needsGeocode: cityNeedsGeo,
        geocodeQuery: cityNeedsGeo ? geoInfo.cleanGeo : ''
      };
    }

    return null;
  }

  // ==================== 3. 主入口：离线一级定位 + 资产反查 + 历史回溯 + 锚点继承 ====================
  function resolveLocationOffline(rawText, ctx) {
    ctx = ctx || {};
    var places = Array.isArray(ctx.places) ? ctx.places : [];
    var citiesObj = ctx.cities && typeof ctx.cities === 'object' ? ctx.cities : {};
    var ownAssets = ctx.ownAssets && typeof ctx.ownAssets === 'object' ? ctx.ownAssets : {};
    var recentLocations = Array.isArray(ctx.recentLocations) ? ctx.recentLocations : [];
    var chatAnchor = ctx.chatAnchor && isFinite(ctx.chatAnchor.lon) && isFinite(ctx.chatAnchor.lat) ? ctx.chatAnchor : null;

    var raw = normalizeText(rawText);
    var isBlankOrPlaceholder = isPlaceholderLocation(raw);
    var direct = isBlankOrPlaceholder ? null : matchDirectOffline(raw, places, citiesObj);
    if (direct) return direct;

    var geoInfo = extractCleanGeoQuery(raw, chatAnchor ? chatAnchor.cityName : '');

    // 4) 名下资产反查（例如“云顶一号主卧”匹配名下房产“云顶一号公馆”的地址）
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
            radiusKm: radiusForGranularity('district'),
            source: 'asset_link',
            rawText: raw,
            indoorScene: shortScene,
            displayLabel: anchorPrefix ? (anchorPrefix.replace(/区$/, '') + ' · ' + shortScene) : shortScene,
            needsGeocode: false,
            geocodeQuery: ''
          });
        }
      }
    }

    // 5) 如果原文包含像真实地名的陌生词（非占位词、非纯室内词、且含地理后缀），允许联网搜坐标同时先回退到历史锚点
    var hasGeoSuffix = !isBlankOrPlaceholder && !geoInfo.isPureIndoor && /(省|市|区|县|镇|乡|街|路|大道|广场|公园|中心|大厦|大楼|酒店|机场|高铁站|火车站|地铁站|大学|学院|博物馆|美术馆|景区|湾|岛|山|湖|桥|港|城|园|坊|巷|屯|村|Plaza|Street|Road|Ave|Station|Hotel|Park|Tower|District|Bay|Beach)/i.test(geoInfo.cleanGeo);

    // 6) 本聊天历史楼层回溯（最近 8 条非空 user.位置）
    for (var r = 0; r < recentLocations.length; r++) {
      var histTxt = normalizeText(recentLocations[r]);
      if (!histTxt || histTxt === raw || isPlaceholderLocation(histTxt)) continue;
      var hRes = matchDirectOffline(histTxt, places, citiesObj);
      if (hRes) {
        var sceneLabel = !isBlankOrPlaceholder
          ? (raw.length <= 16 ? raw : (geoInfo.indoorScene || raw.slice(0, 14)))
          : '';
        var baseShort = (hRes.districtName || hRes.cityName || '').replace(/区$/, '');
        return Object.assign({}, hRes, {
          granularity: 'anchored',
          zoom: Math.max(15.6, Math.min(16.6, hRes.zoom || 16.5)),
          radiusKm: hRes.radiusKm || 0.18,
          source: 'history_backtrack',
          rawText: raw || hRes.rawText,
          indoorScene: sceneLabel,
          displayLabel: sceneLabel ? (baseShort ? (baseShort + ' · ' + sceneLabel) : sceneLabel) : hRes.displayLabel,
          needsGeocode: hasGeoSuffix,
          geocodeQuery: hasGeoSuffix ? (hRes.cityName && geoInfo.cleanGeo.indexOf(hRes.cityName) === -1 ? (hRes.cityName + ' ' + geoInfo.cleanGeo) : geoInfo.cleanGeo) : ''
        });
      }
    }

    // 7) 聊天持久化锚点继承
    if (chatAnchor) {
      var aScene = !isBlankOrPlaceholder
        ? (raw.length <= 16 ? raw : (geoInfo.indoorScene || raw.slice(0, 14)))
        : '';
      var aBase = (chatAnchor.districtName || chatAnchor.cityName || '').replace(/区$/, '');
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
        needsGeocode: hasGeoSuffix,
        geocodeQuery: hasGeoSuffix ? (chatAnchor.cityName && geoInfo.cleanGeo.indexOf(chatAnchor.cityName) === -1 ? (chatAnchor.cityName + ' ' + geoInfo.cleanGeo) : geoInfo.cleanGeo) : ''
      };
    }

    // 8) 兜底：温和回落上海黄浦区（暂定），若含陌生现实地理词则同步触发联网地理编码
    var fallback = Object.assign({}, DEFAULT_PROVISIONAL, {
      rawText: raw,
      indoorScene: geoInfo.indoorScene,
      displayLabel: !isBlankOrPlaceholder
        ? (raw.slice(0, 14) + '（暂定上海）')
        : '上海·黄浦区（暂定）',
      needsGeocode: hasGeoSuffix,
      geocodeQuery: hasGeoSuffix ? geoInfo.cleanGeo : ''
    });
    return fallback;
  }

  // 联网地理编码合理性护栏：若离线已确认所属城市，拦截跨城/跨洲同名误跳转
  function isGeocodeSanityOk(candLon, candLat, baseRes) {
    if (!isFinite(candLon) || !isFinite(candLat)) return false;
    if (Math.abs(candLat) > 85 || Math.abs(candLon) > 180) return false;
    if (baseRes && (baseRes.source === 'offline_city' || baseRes.source === 'offline_district') && isFinite(baseRes.lon) && isFinite(baseRes.lat)) {
      var dist = haversineKm(baseRes.lon, baseRes.lat, candLon, candLat);
      if (dist > 85) return false;
    }
    return true;
  }

  // ==================== 4. 离线快速搜地（供顶部搜索框 0ms 本地结果使用） ====================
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

    // 2) 离线行政区与商圈
    for (var d = 0; d < DISTRICTS.length && out.length < maxN; d++) {
      var it = DISTRICTS[d];
      var hayD = [it[0], (it[1] || []).join(' '), it[2], it[4]].join(' ').toLowerCase();
      if (hayD.indexOf(kw) !== -1) {
        var dk = 'd:' + it[2] + ':' + it[0];
        if (seen[dk]) continue;
        seen[dk] = 1;
        out.push({
          kind: 'district',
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

  // ==================== 5. 地图几何与真实路线辅助纯算法 ====================
  // 生成真实地理公里半径的多边形 GeoJSON（供 MapLibre 绘制所在区级柔光环）
  function buildCirclePolygon(lon, lat, radiusKm, steps) {
    var n = Math.max(16, steps || 48);
    var rKm = Math.max(0.15, Number(radiusKm) || 1.2);
    var coords = [];
    var latRad = lat * Math.PI / 180;
    var degLat = rKm / 110.574;
    var degLon = rKm / (111.320 * Math.max(0.15, Math.cos(latRad)));
    for (var i = 0; i <= n; i++) {
      var ang = (i / n) * Math.PI * 2;
      coords.push([
        Number((lon + degLon * Math.cos(ang)).toFixed(6)),
        Number((lat + degLat * Math.sin(ang)).toFixed(6))
      ]);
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

  // 球面大圆插值生成平滑弧线 GeoJSON（自动展开跨 180° 经度跳变，避免跨太平洋航线横切世界地图）
  function buildGreatCircleArc(from, to, steps) {
    var n = Math.max(8, steps || 64);
    var toRad = Math.PI / 180;
    var toDeg = 180 / Math.PI;
    var lat1 = from.lat * toRad, lon1 = from.lon * toRad;
    var lat2 = to.lat * toRad, lon2 = to.lon * toRad;
    var x1 = Math.cos(lat1) * Math.cos(lon1), y1 = Math.cos(lat1) * Math.sin(lon1), z1 = Math.sin(lat1);
    var x2 = Math.cos(lat2) * Math.cos(lon2), y2 = Math.cos(lat2) * Math.sin(lon2), z2 = Math.sin(lat2);
    var dot = Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2));
    var omega = Math.acos(dot);

    var coords = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n;
      var x, y, z;
      if (omega < 1e-6) {
        x = x1 + (x2 - x1) * t;
        y = y1 + (y2 - y1) * t;
        z = z1 + (z2 - z1) * t;
      } else {
        var s = Math.sin(omega);
        var a = Math.sin((1 - t) * omega) / s;
        var b = Math.sin(t * omega) / s;
        x = a * x1 + b * x2;
        y = a * y1 + b * y2;
        z = a * z1 + b * z2;
      }
      var lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * toDeg;
      var lon = Math.atan2(y, x) * toDeg;
      if (coords.length > 0) {
        var prevLon = coords[coords.length - 1][0];
        while (lon - prevLon > 180) lon -= 360;
        while (lon - prevLon < -180) lon += 360;
      }
      coords.push([Number(lon.toFixed(5)), Number(lat.toFixed(5))]);
    }
    return {
      type: 'Feature',
      properties: { mode: 'flight' },
      geometry: { type: 'LineString', coordinates: coords }
    };
  }

  // 真实耗时校准：OSRM 公共节点的 foot 路由会误按车速算时间，此处按真实步速 4.5 km/h（1.25 m/s）严格校准
  function estimateRealisticDurationSec(distanceMeters, mode, osrmDurationSec) {
    var d = Math.max(0, Number(distanceMeters) || 0);
    if (mode === 'foot') {
      return Math.max(60, Math.round(d / 1.25));
    }
    if (mode === 'flight') {
      // 850 km/h 巡航 + 35 分钟起降滑行
      return Math.max(2400, Math.round((d / 1000) / 850 * 3600 + 2100));
    }
    // driving：优先采用 OSRM 真实路网时长，并按市区合理平均速度设下限（防极端虚快）
    var osrm = Number(osrmDurationSec);
    if (isFinite(osrm) && osrm > 0) {
      var minUrban = d < 30000 ? Math.round(d / 11.5) : Math.round(d / 25);
      return Math.max(120, Math.round(Math.max(osrm * 1.15, minUrban)));
    }
    var fallbackSpeed = d < 25000 ? 8.5 : 22.0; // m/s
    return Math.max(180, Math.round(d / fallbackSpeed));
  }

  function formatDistanceZh(meters) {
    var d = Math.max(0, Number(meters) || 0);
    if (d < 1000) return Math.round(d) + ' m';
    if (d < 100000) return (d / 1000).toFixed(1) + ' km';
    return Math.round(d / 1000).toLocaleString() + ' km';
  }

  function formatDurationZh(sec) {
    var mins = Math.max(1, Math.round((Number(sec) || 0) / 60));
    if (mins < 60) return mins + ' 分钟';
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    return m > 0 ? (h + ' 小时 ' + m + ' 分钟') : (h + ' 小时');
  }

  // 将 OSRM 英文机动步骤转为简洁自然的中文导航指令
  function formatRouteStepZh(step) {
    if (!step || typeof step !== 'object') return '';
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
    VERSION: '1.0.7',
    DISTRICTS: DISTRICTS,
    EXTRA_CITIES: EXTRA_CITIES,
    DEFAULT_PROVISIONAL: DEFAULT_PROVISIONAL,
    isPlaceholderLocation: isPlaceholderLocation,
    haversineKm: haversineKm,
    zoomForGranularity: zoomForGranularity,
    radiusForGranularity: radiusForGranularity,
    extractCleanGeoQuery: extractCleanGeoQuery,
    resolveLocationOffline: resolveLocationOffline,
    isGeocodeSanityOk: isGeocodeSanityOk,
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
