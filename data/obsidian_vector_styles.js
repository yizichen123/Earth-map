// 万界神豪 · MapLibre GL JS v5 真实 3D 地球仪 + 全球统一「曜石鎏金 / 极简白昼」中文矢量样式引擎
// 依赖公开免 Key 数据源：OpenFreeMap (OpenMapTiles 全球矢量) + Esri World_Imagery (真实太空卫星地表)
(function () {
  'use strict';

  // 全球统一纯中文优先标注表达式：严禁把 name:en 排在 name 前面（否则国内城镇会误显拼音 Fangxia/Beiganshan）
  // 双语模式保留原始降级顺序；纯中文模式严格校验汉字区（U+4E00–U+9FFF / U+3400–U+4DBF），彻底阻断阿拉伯语/阿姆哈拉语/西里尔/韩文谚文/日文假名/拉丁字母通过 name:nonlatin 或脏 name:zh 混入
  var ZH_NAME_BILINGUAL = ['coalesce', ['get', 'name:zh-Hans'], ['get', 'name:zh'], ['get', 'name:zh-Hant'], ['get', 'name:nonlatin'], ['get', 'name']];

  function isHanChar(chExpr) {
    return [
      'any',
      ['all', ['>=', chExpr, '\u4e00'], ['<=', chExpr, '\u9fff']],
      ['all', ['>=', chExpr, '\u3400'], ['<=', chExpr, '\u4dbf']]
    ];
  }

  function isCleanZhChar(chExpr) {
    return [
      'any',
      isHanChar(chExpr),
      ['==', chExpr, ' '],
      ['==', chExpr, '\u00b7'],
      ['==', chExpr, '\u2022'],
      ['==', chExpr, '\u30fb'],
      ['==', chExpr, '-'],
      ['==', chExpr, '('],
      ['==', chExpr, ')'],
      ['==', chExpr, '\uff08'],
      ['==', chExpr, '\uff09'],
      ['==', chExpr, '\u3001'],
      ['==', chExpr, '\u2014'],
      ['all', ['>=', chExpr, '0'], ['<=', chExpr, '9']]
    ];
  }

  function makePureZhCheck(rawExpr, strictEdgesHan) {
    var s = ['coalesce', rawExpr, ''];
    var len = ['length', s];
    var lastIdx = ['max', 0, ['-', len, 1]];
    var c0 = ['slice', s, 0, 1];
    var c1 = ['slice', s, ['min', 1, lastIdx], ['min', 2, len]];
    var c2 = ['slice', s, ['min', 2, lastIdx], ['min', 3, len]];
    var c3 = ['slice', s, ['min', 3, lastIdx], ['min', 4, len]];
    var c4 = ['slice', s, ['min', 4, lastIdx], ['min', 5, len]];
    var c5 = ['slice', s, ['min', 5, lastIdx], ['min', 6, len]];
    var cMid = ['slice', s, ['floor', ['/', len, 2]], ['min', ['+', ['floor', ['/', len, 2]], 1], len]];
    var cPrev = ['slice', s, ['max', 0, ['-', len, 2]], ['max', 1, ['-', len, 1]]];
    var cLast = ['slice', s, lastIdx];
    if (strictEdgesHan) {
      // 用于 name:nonlatin：仅放行国内中文路名/区县/商圈（首尾必为汉字，且全采样位无外文/假名/阿拉伯/韩文/俄文/拉丁）
      return [
        'all',
        ['>', len, 0],
        isHanChar(c0),
        isHanChar(cLast),
        isCleanZhChar(c1),
        isCleanZhChar(c2),
        isCleanZhChar(c3),
        isCleanZhChar(c4),
        isCleanZhChar(c5),
        isCleanZhChar(cMid),
        isCleanZhChar(cPrev)
      ];
    }
    // 用于 name:zh-Hans / name:zh / name:zh-Hant：兼容「南部区(厄立特里亚)」「104国道」，同时拦截脏外文标签
    return [
      'all',
      ['>', len, 0],
      ['any', isHanChar(c0), isHanChar(cLast), isHanChar(cMid)],
      isCleanZhChar(c0),
      isCleanZhChar(c1),
      isCleanZhChar(c2),
      isCleanZhChar(c3),
      isCleanZhChar(c4),
      isCleanZhChar(c5),
      isCleanZhChar(cMid),
      isCleanZhChar(cPrev),
      isCleanZhChar(cLast)
    ];
  }

  var IS_ZH_HANS = makePureZhCheck(['get', 'name:zh-Hans'], false);
  var IS_ZH      = makePureZhCheck(['get', 'name:zh'], false);
  var IS_ZH_HANT = makePureZhCheck(['get', 'name:zh-Hant'], false);
  var IS_NL_ZH   = makePureZhCheck(['get', 'name:nonlatin'], true);

  // 严格纯中文取值与过滤：彻底禁止非汉字外语（阿拉伯语/阿姆哈拉语/俄语/韩语/日文假名/英文等）穿透显示
  var ZH_NAME_PURE = [
    'case',
    IS_ZH_HANS, ['get', 'name:zh-Hans'],
    IS_ZH,      ['get', 'name:zh'],
    IS_ZH_HANT, ['get', 'name:zh-Hant'],
    IS_NL_ZH,   ['get', 'name:nonlatin'],
    ''
  ];

  var HAS_ZH_FILTER = ['any', IS_ZH_HANS, IS_ZH, IS_ZH_HANT, IS_NL_ZH];
  function getLabelField(pureZh) {
    return pureZh ? ZH_NAME_PURE : ZH_NAME_BILINGUAL;
  }
  function withZh(baseFilter, pureZh) {
    if (!pureZh) return baseFilter;
    if (!baseFilter) return HAS_ZH_FILTER;
    return ['all', baseFilter, HAS_ZH_FILTER];
  }

  // 五大分类映射（与左上角「全部 / 地标 / 休闲 / 文化 / 购物 / 商务」胶囊筛选严格联动）
  var CAT_CLASSES = {
    landmark: ['attraction', 'monument', 'castle', 'viewpoint', 'stadium', 'aquarium', 'zoo', 'theme_park', 'lodging', 'hotel'],
    leisure:  ['restaurant', 'cafe', 'fast_food', 'bar', 'pub', 'biergarten', 'ice_cream', 'park', 'garden', 'pitch', 'playground'],
    culture:  ['museum', 'art_gallery', 'gallery', 'library', 'theatre', 'cinema', 'arts_centre', 'place_of_worship', 'university', 'college'],
    shopping: ['shop', 'shopping_mall', 'mall', 'department_store', 'clothing_store', 'grocery', 'supermarket', 'convenience', 'bakery', 'jewelry', 'books', 'gift'],
    business: ['bank', 'atm', 'office', 'commercial', 'post', 'embassy', 'town_hall', 'railway', 'rail', 'subway', 'bus', 'ferry', 'airport', 'hospital']
  };

  var ALL_CAT_LIST = []
    .concat(CAT_CLASSES.landmark, CAT_CLASSES.leisure, CAT_CLASSES.culture, CAT_CLASSES.shopping, CAT_CLASSES.business);

  var PALETTES = {
    obsidian: {
      bg: '#10151d',
      landResidential: '#131922',
      landCommercial: '#151c27',
      landIndustrial: '#141a22',
      park: '#162f26',
      parkWood: '#152b23',
      parkGrass: '#1a372c',
      water: '#0c202e',
      waterway: '#112c3e',
      buildingFill: '#171f2b',
      buildingLine: '#232f40',
      roadMajorCase: '#3d311f',
      roadMajorFill: '#8d7448',
      roadPrimaryCase: '#292724',
      roadPrimaryFill: '#5c4f38',
      roadSecCase: '#19212c',
      roadSecFill: '#293444',
      roadMinor: '#1d2633',
      roadPath: '#18202c',
      rail: '#315061',
      boundaryCountry: 'rgba(210, 174, 102, 0.52)',
      boundaryState: 'rgba(130, 152, 180, 0.25)',
      textMain: '#e2e8f0',
      textSub: '#9fb0c6',
      textRoad: '#c2cbd8',
      textWater: '#569ec2',
      textPark: '#64b891',
      textHalo: '#0a0e15',
      globeLabel: '#f8fafc',
      globeHalo: 'rgba(5, 10, 20, 0.90)',
      poiText: '#cfd9e6',
      catColors: {
        landmark: '#e8c474',
        leisure:  '#e2a255',
        culture:  '#b097f5',
        shopping: '#ee8fb2',
        business: '#68c7b8',
        transit:  '#60c6ba'
      },
      iconBg: '#121822'
    },
    day: {
      bg: '#f3f5f8',
      landResidential: '#eef1f6',
      landCommercial: '#eaeff5',
      landIndustrial: '#e8ecf2',
      park: '#d5ebd7',
      parkWood: '#cbe5ce',
      parkGrass: '#dff1df',
      water: '#b5daf2',
      waterway: '#9ecdeb',
      buildingFill: '#e4e9f0',
      buildingLine: '#ccd5e0',
      roadMajorCase: '#c49646',
      roadMajorFill: '#ecc87c',
      roadPrimaryCase: '#ccb074',
      roadPrimaryFill: '#f4dda6',
      roadSecCase: '#cdd6e2',
      roadSecFill: '#ffffff',
      roadMinor: '#ffffff',
      roadPath: '#dce3ec',
      rail: '#93aec4',
      boundaryCountry: 'rgba(138, 106, 48, 0.58)',
      boundaryState: 'rgba(100, 116, 139, 0.34)',
      textMain: '#1e293b',
      textSub: '#475569',
      textRoad: '#334155',
      textWater: '#256fa3',
      textPark: '#27734d',
      textHalo: '#ffffff',
      globeLabel: '#ffffff',
      globeHalo: 'rgba(8, 18, 34, 0.88)',
      poiText: '#334155',
      catColors: {
        landmark: '#b87a14',
        leisure:  '#c26d18',
        culture:  '#6d48d6',
        shopping: '#c43b6f',
        business: '#0f766e',
        transit:  '#0284c7'
      },
      iconBg: '#ffffff'
    }
  };

  function getPoiFilter(category) {
    var basePoint = ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false];
    if (!category || category === 'all') {
      return ['all', basePoint, ['has', 'name']];
    }
    var list = CAT_CLASSES[category] || ALL_CAT_LIST;
    return ['all', basePoint, ['has', 'name'], ['match', ['get', 'class'], list, true, false]];
  }

  function getPoiIconExpression() {
    return [
      'match', ['get', 'class'],
      CAT_CLASSES.landmark, 'poi-landmark',
      CAT_CLASSES.leisure,  'poi-leisure',
      CAT_CLASSES.culture,  'poi-culture',
      CAT_CLASSES.shopping, 'poi-shopping',
      CAT_CLASSES.business, 'poi-business',
      'poi-default'
    ];
  }

  function getPoiColorExpression(p) {
    return [
      'match', ['get', 'class'],
      CAT_CLASSES.landmark, p.catColors.landmark,
      CAT_CLASSES.leisure,  p.catColors.leisure,
      CAT_CLASSES.culture,  p.catColors.culture,
      CAT_CLASSES.shopping, p.catColors.shopping,
      CAT_CLASSES.business, p.catColors.business,
      p.poiText
    ];
  }

  // 在 2x Canvas 上绘制与参考图同款的精致圆形描边 POI 图标，零外部精灵图依赖
  function registerPoiIcons(map, theme) {
    var p = PALETTES[theme] || PALETTES.obsidian;
    var specs = [
      { id: 'poi-landmark', color: p.catColors.landmark, glyph: 'pin' },
      { id: 'poi-leisure',  color: p.catColors.leisure,  glyph: 'cup' },
      { id: 'poi-culture',  color: p.catColors.culture,  glyph: 'museum' },
      { id: 'poi-shopping', color: p.catColors.shopping, glyph: 'bag' },
      { id: 'poi-business', color: p.catColors.business, glyph: 'bank' },
      { id: 'poi-transit',  color: p.catColors.transit,  glyph: 'rail' },
      { id: 'poi-park',     color: p.textPark,           glyph: 'tree' },
      { id: 'poi-default',  color: p.textSub,            glyph: 'dot' }
    ];

    specs.forEach(function (sp) {
      var sz = 36;
      var cv = document.createElement('canvas');
      cv.width = sz; cv.height = sz;
      var ctx = cv.getContext('2d');
      var cx = sz / 2, cy = sz / 2;

      // 外圈暗色微光底盘 + 主题细圆环
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fillStyle = p.iconBg;
      ctx.fill();
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = sp.color;
      ctx.stroke();

      // 内芯精致矢量小符号
      ctx.strokeStyle = sp.color;
      ctx.fillStyle = sp.color;
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (sp.glyph === 'pin') {
        ctx.beginPath();
        ctx.arc(cx, cy - 2, 4.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx, cy + 2.5);
        ctx.lineTo(cx, cy + 7.2);
        ctx.stroke();
      } else if (sp.glyph === 'cup') {
        ctx.beginPath();
        ctx.moveTo(cx - 5, cy - 4); ctx.lineTo(cx + 5, cy - 4); ctx.lineTo(cx, cy + 2); ctx.closePath();
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, cy + 2); ctx.lineTo(cx, cy + 6.5); ctx.moveTo(cx - 3.5, cy + 6.5); ctx.lineTo(cx + 3.5, cy + 6.5); ctx.stroke();
      } else if (sp.glyph === 'museum') {
        ctx.beginPath();
        ctx.moveTo(cx - 6, cy - 2.5); ctx.lineTo(cx, cy - 7); ctx.lineTo(cx + 6, cy - 2.5); ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - 4, cy - 2); ctx.lineTo(cx - 4, cy + 5.5);
        ctx.moveTo(cx, cy - 2); ctx.lineTo(cx, cy + 5.5);
        ctx.moveTo(cx + 4, cy - 2); ctx.lineTo(cx + 4, cy + 5.5);
        ctx.moveTo(cx - 6.2, cy + 6); ctx.lineTo(cx + 6.2, cy + 6);
        ctx.stroke();
      } else if (sp.glyph === 'bag') {
        ctx.strokeRect(cx - 5, cy - 2.5, 10, 8.5);
        ctx.beginPath(); ctx.arc(cx, cy - 2.5, 3, Math.PI, 0); ctx.stroke();
      } else if (sp.glyph === 'bank') {
        ctx.strokeRect(cx - 5.5, cy - 5, 11, 10.5);
        ctx.beginPath();
        ctx.moveTo(cx - 2.5, cy - 2); ctx.lineTo(cx + 2.5, cy - 2);
        ctx.moveTo(cx - 2.5, cy + 1.5); ctx.lineTo(cx + 2.5, cy + 1.5);
        ctx.stroke();
      } else if (sp.glyph === 'rail') {
        ctx.strokeRect(cx - 4.8, cy - 6, 9.6, 10.5);
        ctx.beginPath();
        ctx.moveTo(cx - 4.8, cy - 0.5); ctx.lineTo(cx + 4.8, cy - 0.5);
        ctx.moveTo(cx - 3.2, cy + 6.5); ctx.lineTo(cx - 1.5, cy + 4.5);
        ctx.moveTo(cx + 3.2, cy + 6.5); ctx.lineTo(cx + 1.5, cy + 4.5);
        ctx.stroke();
      } else if (sp.glyph === 'tree') {
        ctx.beginPath();
        ctx.moveTo(cx, cy - 7); ctx.lineTo(cx - 5.2, cy + 2.5); ctx.lineTo(cx + 5.2, cy + 2.5); ctx.closePath();
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, cy + 2.5); ctx.lineTo(cx, cy + 6.8); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(cx, cy, 3.2, 0, Math.PI * 2); ctx.fill();
      }

      var imgData = ctx.getImageData(0, 0, sz, sz);
      if (map.hasImage(sp.id)) map.removeImage(sp.id);
      map.addImage(sp.id, imgData, { pixelRatio: 2 });
    });
  }

  var SAT_TILE_URLS = {
    esri: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
    amap: [
      'https://webst01.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
      'https://webst02.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
      'https://webst03.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
      'https://webst04.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}'
    ],
    amap_anno: [
      'https://webst01.is.autonavi.com/appmaptile?style=8&lang=zh_cn&x={x}&y={y}&z={z}',
      'https://webst02.is.autonavi.com/appmaptile?style=8&lang=zh_cn&x={x}&y={y}&z={z}',
      'https://webst03.is.autonavi.com/appmaptile?style=8&lang=zh_cn&x={x}&y={y}&z={z}',
      'https://webst04.is.autonavi.com/appmaptile?style=8&lang=zh_cn&x={x}&y={y}&z={z}'
    ],
    amap_vec: [
      'https://webrd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=2&style=8&x={x}&y={y}&z={z}',
      'https://webrd02.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=2&style=8&x={x}&y={y}&z={z}',
      'https://webrd03.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=2&style=8&x={x}&y={y}&z={z}',
      'https://webrd04.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=2&style=8&x={x}&y={y}&z={z}'
    ],
    google: [
      'https://mt0.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
      'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}'
    ]
  };

  function buildOfflineEarthGeoJSON() {
    var raw = window.__SHN_GLOBE_GEO__ || [];
    var feats = [];
    for (var i = 0; i < raw.length; i++) {
      var item = raw[i];
      var arr = item.p;
      if (!arr || arr.length < 6) continue;
      var ring = [];
      for (var j = 0; j < arr.length; j += 2) ring.push([arr[j], arr[j + 1]]);
      if (ring[0][0] !== ring[ring.length - 1][0] || ring[0][1] !== ring[ring.length - 1][1]) {
        ring.push(ring[0]);
      }
      feats.push({
        type: 'Feature',
        properties: { b: item.b || 0, f: item.f || 0, iso: item.i || '' },
        geometry: { type: 'Polygon', coordinates: [ring] }
      });
    }
    return { type: 'FeatureCollection', features: feats };
  }

  function buildStyle(options) {
    var theme = (options && options.theme) || 'obsidian';
    var forceSatellite = Boolean(options && options.forceSatellite);
    var category = (options && options.category) || 'all';
    var satProvider = (options && options.satProvider) || 'esri';
    var pureZh = options && typeof options.pureZh === 'boolean' ? options.pureZh : true;
    var useAmapRoads = Boolean(options && options.useAmapRoads);
    var ZH_NAME = getLabelField(pureZh);
    var ZH_CITY_NAME = ZH_NAME;
    var p = PALETTES[theme] || PALETTES.obsidian;

    // 国内极速模式（手机默认 / 桌面可切）：完全不发任何海外 OpenFreeMap / Esri 请求，30~120ms 高德直连纯中文出图！
    if (useAmapRoads) {
      var isObs = (theme === 'obsidian');
      var amapLayers = [
        { id: 'background', type: 'background', paint: {
          'background-color': ['interpolate', ['linear'], ['zoom'], 4.3, '#13487d', 6.0, p.bg]
        } },
        { id: 'offline-earth-land', type: 'fill', source: 'offline_earth', maxzoom: 6.5,
          paint: {
            'fill-color': ['match', ['get', 'b'], 1, '#c7b281', 2, '#43844b', 3, '#7b9984', '#5c9a5c'],
            'fill-opacity': ['interpolate', ['linear'], ['zoom'], 4.2, 1.0, 5.8, 0.0]
          } },
        { id: 'offline-earth-border', type: 'line', source: 'offline_earth', maxzoom: 6.5,
          paint: {
            'line-color': 'rgba(220, 238, 255, 0.35)',
            'line-width': 0.7,
            'line-opacity': ['interpolate', ['linear'], ['zoom'], 4.2, 1.0, 5.8, 0.0]
          } },
        { id: 'earth-satellite', type: 'raster', source: 'amap_sat',
          paint: {
            'raster-opacity': forceSatellite ? 1.0 : (isObs ? 1.0 : ['interpolate', ['linear'], ['zoom'], 4.6, 1.0, 6.2, 0.0]),
            'raster-brightness-max': (isObs && !forceSatellite) ? ['interpolate', ['linear'], ['zoom'], 4.5, 1.0, 7.5, 0.68] : 1.0,
            'raster-saturation': (isObs && !forceSatellite) ? ['interpolate', ['linear'], ['zoom'], 4.5, 0.0, 7.5, -0.28] : 0.0,
            'raster-contrast': (isObs && !forceSatellite) ? ['interpolate', ['linear'], ['zoom'], 4.5, 0.0, 7.5, 0.16] : 0.0,
            'raster-fade-duration': 100
          } }
      ];
      if (!isObs && !forceSatellite) {
        amapLayers.push({
          id: 'amap-roads-fallback',
          type: 'raster',
          source: 'amap_vec',
          minzoom: 4.5,
          paint: {
            'raster-opacity': ['interpolate', ['linear'], ['zoom'], 4.6, 0.0, 6.2, 1.0],
            'raster-fade-duration': 100
          }
        });
      }
      amapLayers.push({
        id: 'amap-zh-labels',
        type: 'raster',
        source: 'amap_anno',
        paint: {
          'raster-opacity': (!isObs && !forceSatellite) ? ['interpolate', ['linear'], ['zoom'], 4.6, 0.95, 6.0, 0.0] : 0.96,
          'raster-fade-duration': 80
        }
      });
      return {
        version: 8,
        name: isObs ? 'Amap Fast Obsidian ZH' : 'Amap Fast Day ZH',
        projection: { type: 'globe' },
        sky: {
          'sky-color': isObs ? '#071224' : '#0b1d38',
          'horizon-color': isObs ? '#1c426e' : '#2d68a8',
          'fog-color': isObs ? '#0a1628' : '#18385c',
          'sky-horizon-blend': 0.5,
          'horizon-fog-blend': 0.65,
          'fog-ground-blend': 0.35,
          'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 4.8, 0.85, 6.8, 0]
        },
        sources: {
          offline_earth: { type: 'geojson', data: buildOfflineEarthGeoJSON() },
          amap_sat:  { type: 'raster', tiles: SAT_TILE_URLS.amap, tileSize: 256, maxzoom: 18, attribution: '高德卫星影像' },
          amap_anno: { type: 'raster', tiles: SAT_TILE_URLS.amap_anno, tileSize: 256, maxzoom: 18 },
          amap_vec:  { type: 'raster', tiles: SAT_TILE_URLS.amap_vec, tileSize: 256, maxzoom: 18, attribution: '高德地图' }
        },
        layers: amapLayers
      };
    }

    // 卫星地球层透明度：默认 Z0~Z4.4 为 100% 真实太空卫星地球，Z4.4~Z6.4 无极渐隐过渡到全球统一矢量地图
    var satOpacity = forceSatellite
      ? 1.0
      : ['interpolate', ['linear'], ['zoom'], 4.3, 1.0, 6.2, 0.0];
    var offlineLandOpacity = ['interpolate', ['linear'], ['zoom'], 4.2, 1.0, 5.8, 0.0];

    return {
      version: 8,
      name: theme === 'obsidian' ? 'Obsidian Gold Global ZH' : 'Minimal Day Global ZH',
      projection: { type: 'globe' },
      glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
      sky: {
        'sky-color': theme === 'obsidian' ? '#071224' : '#0b1d38',
        'horizon-color': theme === 'obsidian' ? '#1c426e' : '#2d68a8',
        'fog-color': theme === 'obsidian' ? '#0a1628' : '#18385c',
        'sky-horizon-blend': 0.5,
        'horizon-fog-blend': 0.65,
        'fog-ground-blend': 0.35,
        'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 4.8, 0.85, 6.8, 0]
      },
      sources: {
        offline_earth: {
          type: 'geojson',
          data: buildOfflineEarthGeoJSON()
        },
        openmaptiles: {
          type: 'vector',
          url: 'https://tiles.openfreemap.org/planet'
        },
        earth_sat: {
          type: 'raster',
          tiles: SAT_TILE_URLS[satProvider] || SAT_TILE_URLS.esri,
          tileSize: 256,
          maxzoom: 17,
          attribution: satProvider === 'amap' ? '高德卫星影像' : (satProvider === 'google' ? 'Google Satellite' : 'Esri World Imagery')
        }
      },
      layers: [
        // 0. 底色：地球仪层级（Z0~Z4.4）强制深海蔚蓝，绝不出现“大黑球”；放大至街道后平滑过渡到曜石/白昼底色
        { id: 'background', type: 'background', paint: {
          'background-color': ['interpolate', ['linear'], ['zoom'], 4.3, '#13487d', 6.0, p.bg]
        } },
        // 0.5 零毫秒离线自然 3D 陆地兜底层（哪怕网络慢或卫星源被拦截，0ms 立即显示蓝海绿地 3D 地球，绝不黑球）
        { id: 'offline-earth-land', type: 'fill', source: 'offline_earth', maxzoom: 6.5,
          paint: {
            'fill-color': ['match', ['get', 'b'], 1, '#c7b281', 2, '#43844b', 3, '#7b9984', '#5c9a5c'],
            'fill-opacity': offlineLandOpacity
          } },
        { id: 'offline-earth-border', type: 'line', source: 'offline_earth', maxzoom: 6.5,
          paint: {
            'line-color': 'rgba(220, 238, 255, 0.35)',
            'line-width': 0.7,
            'line-opacity': offlineLandOpacity
          } },
        // 1. 矢量地貌（位于卫星层之下，随放大无缝显现）
        { id: 'landuse-res', type: 'fill', source: 'openmaptiles', 'source-layer': 'landuse', minzoom: 6,
          filter: ['match', ['get', 'class'], ['residential', 'neighbourhood', 'suburb'], true, false],
          paint: { 'fill-color': p.landResidential } },
        { id: 'landuse-com', type: 'fill', source: 'openmaptiles', 'source-layer': 'landuse', minzoom: 9,
          filter: ['match', ['get', 'class'], ['commercial', 'retail'], true, false],
          paint: { 'fill-color': p.landCommercial } },
        { id: 'landuse-ind', type: 'fill', source: 'openmaptiles', 'source-layer': 'landuse', minzoom: 9,
          filter: ['match', ['get', 'class'], ['industrial', 'railway'], true, false],
          paint: { 'fill-color': p.landIndustrial } },
        { id: 'landcover-wood', type: 'fill', source: 'openmaptiles', 'source-layer': 'landcover', minzoom: 6,
          filter: ['==', ['get', 'class'], 'wood'],
          paint: { 'fill-color': p.parkWood, 'fill-opacity': 0.88 } },
        { id: 'landcover-grass', type: 'fill', source: 'openmaptiles', 'source-layer': 'landcover', minzoom: 7,
          filter: ['match', ['get', 'class'], ['grass', 'wetland'], true, false],
          paint: { 'fill-color': p.parkGrass, 'fill-opacity': 0.85 } },
        { id: 'park-fill', type: 'fill', source: 'openmaptiles', 'source-layer': 'park', minzoom: 6,
          paint: { 'fill-color': p.park, 'fill-opacity': 0.92 } },
        { id: 'landuse-park', type: 'fill', source: 'openmaptiles', 'source-layer': 'landuse', minzoom: 9,
          filter: ['match', ['get', 'class'], ['park', 'cemetery', 'stadium'], true, false],
          paint: { 'fill-color': p.park, 'fill-opacity': 0.9 } },

        // 2. 水系与江河（深海蓝青，与参考图一致）
        { id: 'water', type: 'fill', source: 'openmaptiles', 'source-layer': 'water',
          filter: ['!=', ['get', 'brunnel'], 'tunnel'],
          paint: { 'fill-color': p.water } },
        { id: 'waterway', type: 'line', source: 'openmaptiles', 'source-layer': 'waterway', minzoom: 7,
          filter: ['!=', ['get', 'brunnel'], 'tunnel'],
          paint: {
            'line-color': p.waterway,
            'line-width': ['interpolate', ['linear'], ['zoom'], 8, 0.8, 14, 3.2, 17, 6]
          } },

        // 3. 建筑轮廓（Z13 起细腻平面建筑底廓，取消 3D 体块拉伸）
        { id: 'building-footprint', type: 'fill', source: 'openmaptiles', 'source-layer': 'building', minzoom: 13,
          paint: {
            'fill-color': p.buildingFill,
            'fill-outline-color': p.buildingLine,
            'fill-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0.25, 14.5, 0.92]
          } },

        // 4. 完整道路层级（克制低饱和古铜金主干道，柔和不刺眼）
        { id: 'road-path', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation', minzoom: 14,
          filter: ['==', ['get', 'class'], 'path'],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': p.roadPath, 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 0.6, 17, 1.5], 'line-dasharray': [2, 2] } },
        { id: 'road-rail', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation', minzoom: 10,
          filter: ['match', ['get', 'class'], ['rail', 'transit'], true, false],
          paint: { 'line-color': p.rail, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.7, 15, 1.6], 'line-dasharray': [3, 2.5] } },
        { id: 'road-minor', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation', minzoom: 12.5,
          filter: ['match', ['get', 'class'], ['minor', 'service', 'track'], true, false],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': p.roadMinor, 'line-width': ['interpolate', ['linear'], ['zoom'], 12.5, 0.7, 15, 2.0, 18, 5.5] } },
        { id: 'road-sec-case', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation', minzoom: 10.5,
          filter: ['match', ['get', 'class'], ['secondary', 'tertiary'], true, false],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': p.roadSecCase, 'line-width': ['interpolate', ['linear'], ['zoom'], 10.5, 1.2, 14, 3.8, 17, 9.0] } },
        { id: 'road-sec-fill', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation', minzoom: 10.5,
          filter: ['match', ['get', 'class'], ['secondary', 'tertiary'], true, false],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': p.roadSecFill, 'line-width': ['interpolate', ['linear'], ['zoom'], 10.5, 0.7, 14, 2.4, 17, 6.5] } },
        { id: 'road-primary-case', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation', minzoom: 8,
          filter: ['==', ['get', 'class'], 'primary'],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': p.roadPrimaryCase, 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.0, 13, 3.0, 16, 6.4] } },
        { id: 'road-primary-fill', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation', minzoom: 8,
          filter: ['==', ['get', 'class'], 'primary'],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': p.roadPrimaryFill, 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 0.6, 13, 1.7, 16, 3.8] } },
        { id: 'road-major-case', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation', minzoom: 5.5,
          filter: ['match', ['get', 'class'], ['motorway', 'trunk'], true, false],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': p.roadMajorCase, 'line-width': ['interpolate', ['linear'], ['zoom'], 5.5, 0.9, 11, 2.5, 15, 5.2, 17, 8.2] } },
        { id: 'road-major-fill', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation', minzoom: 5.5,
          filter: ['match', ['get', 'class'], ['motorway', 'trunk'], true, false],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': p.roadMajorFill, 'line-width': ['interpolate', ['linear'], ['zoom'], 5.5, 0.5, 11, 1.4, 15, 3.0, 17, 5.0] } },

        // 5. 真实太空地球卫星影像层（Z0~Z4.3 呈现 100% 真实地球仪；Z4.3~Z6.2 无极淡出至全球统一矢量街道图）
        { id: 'earth-satellite', type: 'raster', source: 'earth_sat',
          paint: {
            'raster-opacity': satOpacity,
            'raster-fade-duration': 120
          } },

        // 6. 国界与省界（轻盈细致，同时在地球仪和平面层级清晰可见）
        { id: 'boundary-state', type: 'line', source: 'openmaptiles', 'source-layer': 'boundary', minzoom: 3.5,
          filter: ['all', ['>=', ['get', 'admin_level'], 3], ['<=', ['get', 'admin_level'], 4], ['!=', ['get', 'maritime'], 1]],
          paint: { 'line-color': p.boundaryState, 'line-width': 0.9, 'line-dasharray': [3, 2] } },
        { id: 'boundary-country', type: 'line', source: 'openmaptiles', 'source-layer': 'boundary', minzoom: 1,
          filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]],
          paint: {
            'line-color': ['interpolate', ['linear'], ['zoom'], 2, 'rgba(255,255,255,0.42)', 6, p.boundaryCountry],
            'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.75, 6, 1.35]
          } },

        // 7. 全球中文路名、水系名、公园名与分类 POI（默认 pureZh=true 过滤纯英文杂标，保证纯正中文观感）
        { id: 'label-waterway', type: 'symbol', source: 'openmaptiles', 'source-layer': 'waterway', minzoom: 12,
          filter: withZh(['has', 'name'], pureZh),
          layout: { 'symbol-placement': 'line', 'text-field': ZH_NAME, 'text-font': ['Noto Sans Regular'], 'text-size': 11 },
          paint: { 'text-color': p.textWater, 'text-halo-color': p.textHalo, 'text-halo-width': 1.4 } },
        { id: 'label-water', type: 'symbol', source: 'openmaptiles', 'source-layer': 'water_name', minzoom: 2,
          filter: withZh(['has', 'name'], pureZh),
          layout: { 'text-field': ZH_NAME, 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 2, 10, 12, 13] },
          paint: {
            'text-color': ['interpolate', ['linear'], ['zoom'], 4.5, 'rgba(210,235,255,0.85)', 6.5, p.textWater],
            'text-halo-color': ['interpolate', ['linear'], ['zoom'], 4.5, p.globeHalo, 6.5, p.textHalo],
            'text-halo-width': 1.5
          } },
        { id: 'label-road-minor', type: 'symbol', source: 'openmaptiles', 'source-layer': 'transportation_name', minzoom: 14,
          filter: withZh(['match', ['get', 'class'], ['minor', 'service', 'tertiary'], true, false], pureZh),
          layout: { 'symbol-placement': 'line', 'text-field': ZH_NAME, 'text-font': ['Noto Sans Regular'], 'text-size': 10.5, 'text-max-angle': 30 },
          paint: { 'text-color': p.textSub, 'text-halo-color': p.textHalo, 'text-halo-width': 1.4 } },
        { id: 'label-road-major', type: 'symbol', source: 'openmaptiles', 'source-layer': 'transportation_name', minzoom: 11.5,
          filter: withZh(['match', ['get', 'class'], ['motorway', 'trunk', 'primary', 'secondary'], true, false], pureZh),
          layout: { 'symbol-placement': 'line', 'text-field': ZH_NAME, 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 12, 10.5, 16, 12.5], 'text-max-angle': 30 },
          paint: { 'text-color': p.textRoad, 'text-halo-color': p.textHalo, 'text-halo-width': 1.6 } },

        // 公园标注
        { id: 'poi-park-label', type: 'symbol', source: 'openmaptiles', 'source-layer': 'park', minzoom: 12.5,
          filter: withZh(['has', 'name'], pureZh),
          layout: {
            visibility: (category === 'all' || category === 'leisure') ? 'visible' : 'none',
            'icon-image': 'poi-park', 'icon-size': 0.72, 'icon-anchor': 'right', 'icon-padding': 2,
            'text-field': ZH_NAME, 'text-font': ['Noto Sans Regular'], 'text-size': 11,
            'text-anchor': 'left', 'text-offset': [0.35, 0], 'text-optional': false
          },
          paint: { 'text-color': p.textPark, 'text-halo-color': p.textHalo, 'text-halo-width': 1.5 } },

        // 地铁 / 铁路站点标注
        { id: 'poi-transit-label', type: 'symbol', source: 'openmaptiles', 'source-layer': 'poi', minzoom: 12.8,
          filter: withZh(['all',
            ['match', ['get', 'class'], ['rail', 'railway', 'subway', 'bus', 'ferry', 'airport'], true, false],
            ['has', 'name']
          ], pureZh),
          layout: {
            visibility: (category === 'all' || category === 'business') ? 'visible' : 'none',
            'icon-image': 'poi-transit', 'icon-size': 0.74, 'icon-anchor': 'right', 'icon-padding': 2,
            'text-field': ZH_NAME, 'text-font': ['Noto Sans Regular'], 'text-size': 11,
            'text-anchor': 'left', 'text-offset': [0.35, 0]
          },
          paint: { 'text-color': p.catColors.transit, 'text-halo-color': p.textHalo, 'text-halo-width': 1.5 } },

        // 综合分类主 POI（高优先级地标/酒店/银行/博物馆/核心商圈，保持与参考图一致的清爽留白）
        { id: 'poi-general', type: 'symbol', source: 'openmaptiles', 'source-layer': 'poi', minzoom: 13.5,
          filter: withZh(['all',
            getPoiFilter(category),
            ['match', ['get', 'class'], ['rail', 'railway', 'subway', 'bus', 'ferry', 'airport'], false, true],
            ['<=', ['coalesce', ['get', 'rank'], 20], 14]
          ], pureZh),
          layout: {
            'icon-image': getPoiIconExpression(),
            'icon-size': 0.72, 'icon-anchor': 'right', 'icon-padding': 7,
            'text-field': ZH_NAME,
            'text-font': ['Noto Sans Regular'],
            'text-size': ['interpolate', ['linear'], ['zoom'], 13.5, 10.5, 16.5, 12],
            'text-anchor': 'left', 'text-offset': [0.38, 0], 'text-max-width': 9, 'text-padding': 7
          },
          paint: {
            'text-color': getPoiColorExpression(p),
            'text-halo-color': p.textHalo,
            'text-halo-width': 1.5
          } },
        // 超近景细粒度街铺 POI（仅在放大到 Z16.2+ 街区特写时淡入，避免 Z14~Z15 过度拥挤）
        { id: 'poi-detail', type: 'symbol', source: 'openmaptiles', 'source-layer': 'poi', minzoom: 16.2,
          filter: withZh(['all',
            getPoiFilter(category),
            ['match', ['get', 'class'], ['rail', 'railway', 'subway', 'bus', 'ferry', 'airport'], false, true],
            ['>', ['coalesce', ['get', 'rank'], 20], 14]
          ], pureZh),
          layout: {
            'icon-image': getPoiIconExpression(),
            'icon-size': 0.66, 'icon-anchor': 'right', 'icon-padding': 6,
            'text-field': ZH_NAME,
            'text-font': ['Noto Sans Regular'],
            'text-size': 10.5,
            'text-anchor': 'left', 'text-offset': [0.35, 0], 'text-max-width': 9, 'text-padding': 6
          },
          paint: {
            'text-color': getPoiColorExpression(p),
            'text-halo-color': p.textHalo,
            'text-halo-width': 1.4
          } },

        // 8. 全球中文地名层级（区县 → 城镇 → 城市 → 首都 → 省州 → 国家，跨太空地球与街道无缝清晰）
        { id: 'place-suburb', type: 'symbol', source: 'openmaptiles', 'source-layer': 'place', minzoom: 11,
          filter: withZh(['match', ['get', 'class'], ['suburb', 'neighbourhood', 'quarter'], true, false], pureZh),
          layout: { 'text-field': ZH_NAME, 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 11, 11, 15, 13.5] },
          paint: { 'text-color': p.textMain, 'text-halo-color': p.textHalo, 'text-halo-width': 1.8 } },
        { id: 'place-town', type: 'symbol', source: 'openmaptiles', 'source-layer': 'place', minzoom: 7.5,
          filter: withZh(['match', ['get', 'class'], ['town', 'village'], true, false], pureZh),
          layout: { 'text-field': ZH_CITY_NAME, 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 8, 10.5, 13, 12.5] },
          paint: { 'text-color': p.textSub, 'text-halo-color': p.textHalo, 'text-halo-width': 1.5 } },
        { id: 'place-city', type: 'symbol', source: 'openmaptiles', 'source-layer': 'place', minzoom: 3.5,
          filter: withZh(['==', ['get', 'class'], 'city'], pureZh),
          layout: { 'text-field': ZH_CITY_NAME, 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 4, 11, 10, 15, 14, 17] },
          paint: {
            'text-color': ['interpolate', ['linear'], ['zoom'], 4.5, p.globeLabel, 6.5, p.textMain],
            'text-halo-color': ['interpolate', ['linear'], ['zoom'], 4.5, p.globeHalo, 6.5, p.textHalo],
            'text-halo-width': 1.8
          } },
        { id: 'place-state', type: 'symbol', source: 'openmaptiles', 'source-layer': 'place', minzoom: 3.8, maxzoom: 8.5,
          filter: withZh(['==', ['get', 'class'], 'state'], pureZh),
          layout: { 'text-field': ZH_CITY_NAME, 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 4, 10, 7, 13] },
          paint: {
            'text-color': ['interpolate', ['linear'], ['zoom'], 4.5, 'rgba(232,240,255,0.85)', 6.5, p.textSub],
            'text-halo-color': ['interpolate', ['linear'], ['zoom'], 4.5, p.globeHalo, 6.5, p.textHalo],
            'text-halo-width': 1.6
          } },
        { id: 'place-country', type: 'symbol', source: 'openmaptiles', 'source-layer': 'place', minzoom: 1.0, maxzoom: 7.5,
          filter: withZh(['==', ['get', 'class'], 'country'], pureZh),
          layout: {
            'text-field': ZH_CITY_NAME,
            'text-font': ['Noto Sans Bold'],
            'text-size': ['interpolate', ['linear'], ['zoom'], 1.2, 11, 4, 14.5, 7, 18]
          },
          paint: {
            'text-color': ['interpolate', ['linear'], ['zoom'], 4.5, p.globeLabel, 6.5, p.textMain],
            'text-halo-color': ['interpolate', ['linear'], ['zoom'], 4.5, p.globeHalo, 6.5, p.textHalo],
            'text-halo-width': 2.0
          } }
      ]
    };
  }

  window.__SHN_OBSIDIAN_STYLES__ = {
    PALETTES: PALETTES,
    CAT_CLASSES: CAT_CLASSES,
    SAT_TILE_URLS: SAT_TILE_URLS,
    HAS_ZH_FILTER: HAS_ZH_FILTER,
    withZh: withZh,
    registerPoiIcons: registerPoiIcons,
    getPoiFilter: getPoiFilter,
    buildStyle: buildStyle
  };
})();
