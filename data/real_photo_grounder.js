// Earth-map/data/real_photo_grounder.js — 都市地图 v1.0.7 三层实景视觉锚定引擎
// L1: 浏览器 Canvas 3x3 高清卫星正射拼图（Esri WGS-84 0米偏移优先 + 高德 WGS-84->GCJ-02 纠偏兜底，100% 全球覆盖）
// L2: 零 Key 公开实拍照片检索（Wikimedia Commons 400m GeoSearch + 中/英维基百科 pageimages）
// L3: 用户手工粘贴/上传实拍图 + 可选用户自填高德 POI 实拍 / 百度全景静态街景 Key（零硬编码密钥）
(function (root) {
  'use strict';

  var PI = Math.PI;
  var EARTH_A = 6378245.0;
  var EARTH_EE = 0.00669342162296594323;

  function outOfChina(lon, lat) {
    return lon < 72.004 || lon > 137.8347 || lat < 0.8293 || lat > 55.8271;
  }

  function transformLat(x, y) {
    var ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
    ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
    ret += (20.0 * Math.sin(y * PI) + 40.0 * Math.sin(y / 3.0 * PI)) * 2.0 / 3.0;
    ret += (160.0 * Math.sin(y / 12.0 * PI) + 320 * Math.sin(y * PI / 30.0)) * 2.0 / 3.0;
    return ret;
  }

  function transformLon(x, y) {
    var ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
    ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
    ret += (20.0 * Math.sin(x * PI) + 40.0 * Math.sin(x / 3.0 * PI)) * 2.0 / 3.0;
    ret += (150.0 * Math.sin(x / 12.0 * PI) + 300.0 * Math.sin(x / 30.0 * PI)) * 2.0 / 3.0;
    return ret;
  }

  // WGS-84 (OSM/Esri) -> GCJ-02 (高德火星坐标)，海外区域原样返回
  function wgs84ToGcj02(lon, lat) {
    lon = Number(lon);
    lat = Number(lat);
    if (!isFinite(lon) || !isFinite(lat)) return { lon: 0, lat: 0 };
    if (outOfChina(lon, lat)) return { lon: lon, lat: lat };
    var dLat = transformLat(lon - 105.0, lat - 35.0);
    var dLon = transformLon(lon - 105.0, lat - 35.0);
    var radLat = lat / 180.0 * PI;
    var magic = Math.sin(radLat);
    magic = 1 - EARTH_EE * magic * magic;
    var sqrtMagic = Math.sqrt(magic);
    dLat = (dLat * 180.0) / ((EARTH_A * (1 - EARTH_EE)) / (magic * sqrtMagic) * PI);
    dLon = (dLon * 180.0) / (EARTH_A / sqrtMagic * Math.cos(radLat) * PI);
    return { lon: lon + dLon, lat: lat + dLat };
  }

  // GCJ-02 (高德火星坐标) -> WGS-84 (OSM/Esri) 迭代精确反解（误差 < 0.5 米），海外原样返回
  function gcj02ToWgs84(lon, lat) {
    lon = Number(lon);
    lat = Number(lat);
    if (!isFinite(lon) || !isFinite(lat)) return { lon: 0, lat: 0 };
    if (outOfChina(lon, lat)) return { lon: lon, lat: lat };
    var wLon = lon;
    var wLat = lat;
    for (var i = 0; i < 6; i++) {
      var p = wgs84ToGcj02(wLon, wLat);
      var dLon = lon - p.lon;
      var dLat = lat - p.lat;
      wLon += dLon;
      wLat += dLat;
      if (Math.abs(dLon) < 1e-8 && Math.abs(dLat) < 1e-8) break;
    }
    return { lon: wLon, lat: wLat };
  }

  var X_PI = PI * 3000.0 / 180.0;

  // GCJ-02 -> BD-09（百度坐标）
  function gcj02ToBd09(lon, lat) {
    lon = Number(lon);
    lat = Number(lat);
    if (!isFinite(lon) || !isFinite(lat)) return { lon: 0, lat: 0 };
    if (outOfChina(lon, lat)) return { lon: lon, lat: lat };
    var z = Math.sqrt(lon * lon + lat * lat) + 0.00002 * Math.sin(lat * X_PI);
    var theta = Math.atan2(lat, lon) + 0.000003 * Math.cos(lon * X_PI);
    return {
      lon: z * Math.cos(theta) + 0.0065,
      lat: z * Math.sin(theta) + 0.006
    };
  }

  // BD-09（百度坐标）-> GCJ-02
  function bd09ToGcj02(lon, lat) {
    lon = Number(lon);
    lat = Number(lat);
    if (!isFinite(lon) || !isFinite(lat)) return { lon: 0, lat: 0 };
    if (outOfChina(lon, lat)) return { lon: lon, lat: lat };
    var x = lon - 0.0065;
    var y = lat - 0.006;
    var z = Math.sqrt(x * x + y * y) - 0.00002 * Math.sin(y * X_PI);
    var theta = Math.atan2(y, x) - 0.000003 * Math.cos(x * X_PI);
    return {
      lon: z * Math.cos(theta),
      lat: z * Math.sin(theta)
    };
  }

  // BD-09（百度坐标）-> WGS-84（OSM/Esri），海外原样返回
  function bd09ToWgs84(lon, lat) {
    lon = Number(lon);
    lat = Number(lat);
    if (!isFinite(lon) || !isFinite(lat)) return { lon: 0, lat: 0 };
    if (outOfChina(lon, lat)) return { lon: lon, lat: lat };
    var g = bd09ToGcj02(lon, lat);
    return gcj02ToWgs84(g.lon, g.lat);
  }

  function lonLatToTileXY(lon, lat, zoom) {
    var z = Math.max(1, Math.min(19, Math.round(Number(zoom) || 17)));
    var n = Math.pow(2, z);
    var latClamped = Math.max(-85.0511, Math.min(85.0511, Number(lat) || 0));
    var latRad = latClamped * PI / 180;
    var fx = ((Number(lon) || 0) + 180) / 360 * n;
    var fy = (1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / PI) / 2 * n;
    var x = Math.floor(fx);
    var y = Math.floor(fy);
    return { z: z, x: x, y: y, fracX: fx - x, fracY: fy - y, n: n };
  }

  function buildSatelliteTileUrls(lon, lat, zoom, provider) {
    var prov = provider === 'amap' ? 'amap' : 'esri';
    var pt = prov === 'amap' ? wgs84ToGcj02(lon, lat) : { lon: Number(lon), lat: Number(lat) };
    var info = lonLatToTileXY(pt.lon, pt.lat, zoom || 17);
    var tiles = [];
    for (var dy = -1; dy <= 1; dy++) {
      for (var dx = -1; dx <= 1; dx++) {
        var tx = ((info.x + dx) % info.n + info.n) % info.n;
        var ty = Math.max(0, Math.min(info.n - 1, info.y + dy));
        var url = prov === 'amap'
          ? ('https://webst0' + (((Math.abs(tx + ty) % 4) + 1)) + '.is.autonavi.com/appmaptile?style=6&x=' + tx + '&y=' + ty + '&z=' + info.z)
          : ('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' + info.z + '/' + ty + '/' + tx);
        tiles.push({ dx: dx, dy: dy, x: tx, y: ty, z: info.z, url: url });
      }
    }
    return { provider: prov, zoom: info.z, fracX: info.fracX, fracY: info.fracY, tiles: tiles };
  }

  function loadCorsImage(url, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      var done = false;
      var tm = setTimeout(function () {
        if (done) return;
        done = true;
        reject(new Error('image load timeout'));
      }, timeoutMs || 5500);
      img.onload = function () {
        if (done) return;
        done = true;
        clearTimeout(tm);
        resolve(img);
      };
      img.onerror = function () {
        if (done) return;
        done = true;
        clearTimeout(tm);
        reject(new Error('image load error'));
      };
      img.src = url;
    });
  }

  function compressImageElToDataUrl(img, maxSide, quality) {
    var limit = maxSide || 1024;
    var nw = img.naturalWidth || img.width || 512;
    var nh = img.naturalHeight || img.height || 512;
    var ratio = Math.min(1, limit / Math.max(nw, nh));
    var tw = Math.max(64, Math.round(nw * ratio));
    var th = Math.max(64, Math.round(nh * ratio));
    var cv = document.createElement('canvas');
    cv.width = tw;
    cv.height = th;
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, tw, th);
    return cv.toDataURL('image/jpeg', quality || 0.84);
  }

  async function compressBlobOrFileToDataUrl(blobOrFile, maxSide, quality) {
    if (!blobOrFile) throw new Error('无效图片数据');
    var objUrl = URL.createObjectURL(blobOrFile);
    try {
      var img = await loadCorsImage(objUrl, 8000);
      return compressImageElToDataUrl(img, maxSide || 1024, quality || 0.84);
    } finally {
      try { URL.revokeObjectURL(objUrl); } catch (_e) {}
    }
  }

  async function fetchImageAsDataUrl(url, opts) {
    opts = opts || {};
    var cleanUrl = String(url || '').trim();
    if (!cleanUrl) return '';
    if (/^data:image\//i.test(cleanUrl)) return cleanUrl;
    var maxSide = opts.maxSide || 1024;
    var timeoutMs = opts.timeoutMs || 6000;

    // 1) 直接 CORS 图像加载并压缩
    try {
      var img = await loadCorsImage(cleanUrl, timeoutMs);
      if ((img.naturalWidth || 0) >= 180 && (img.naturalHeight || 0) >= 140) {
        return compressImageElToDataUrl(img, maxSide, 0.84);
      }
    } catch (_eImg) {}

    // 2) 若跨域受限且配置了宿主代理回调，尝试通过酒馆宿主同源拉取
    if (typeof opts.hostFetchImage === 'function') {
      try {
        var rawDataUrl = await opts.hostFetchImage(cleanUrl);
        if (rawDataUrl && /^data:image\//i.test(rawDataUrl)) {
          var img2 = await loadCorsImage(rawDataUrl, 5000);
          return compressImageElToDataUrl(img2, maxSide, 0.84);
        }
      } catch (_eProxy) {}
    }
    return '';
  }

  // ==================== L1: 3x3 高清卫星正射图拼接（100% 全球必达） ====================
  async function captureSatellitePatch(opts) {
    opts = opts || {};
    var lon = Number(opts.lon), lat = Number(opts.lat);
    if (!isFinite(lon) || !isFinite(lat)) return null;
    if (typeof document === 'undefined') return null;

    var zoom = Number(opts.zoom) || 17;
    var providers = opts.preferredProvider === 'amap' ? ['amap', 'esri'] : ['esri', 'amap'];

    for (var pi = 0; pi < providers.length; pi++) {
      var prov = providers[pi];
      var grid = buildSatelliteTileUrls(lon, lat, zoom, prov);
      var loaded = await Promise.all(grid.tiles.map(function (t) {
        return loadCorsImage(t.url, 5000).then(function (img) {
          return { dx: t.dx, dy: t.dy, img: img };
        }).catch(function () { return null; });
      }));
      var valid = loaded.filter(Boolean);
      if (valid.length < 5) continue;

      // 先绘完整 3x3 (768x768)，再以精确 (lon, lat) 为中心裁出 640x640 高清方图
      var fullCv = document.createElement('canvas');
      fullCv.width = 768;
      fullCv.height = 768;
      var fCtx = fullCv.getContext('2d');
      fCtx.fillStyle = '#0e1420';
      fCtx.fillRect(0, 0, 768, 768);
      for (var i = 0; i < valid.length; i++) {
        var it = valid[i];
        fCtx.drawImage(it.img, (it.dx + 1) * 256, (it.dy + 1) * 256, 256, 256);
      }

      var cx = 256 + grid.fracX * 256;
      var cy = 256 + grid.fracY * 256;
      var cropSize = 512;
      var sx = Math.max(0, Math.min(768 - cropSize, Math.round(cx - cropSize / 2)));
      var sy = Math.max(0, Math.min(768 - cropSize, Math.round(cy - cropSize / 2)));

      // 纯净生图参考图（无任何 UI 十字线污染）
      var outCv = document.createElement('canvas');
      outCv.width = 768;
      outCv.height = 768;
      var oCtx = outCv.getContext('2d');
      oCtx.imageSmoothingEnabled = true;
      oCtx.imageSmoothingQuality = 'high';
      oCtx.drawImage(fullCv, sx, sy, cropSize, cropSize, 0, 0, 768, 768);
      var cleanDataUrl = outCv.toDataURL('image/jpeg', 0.86);

      // 槽位预览图（中心叠加克制金色十字准星，方便用户核对居中位置）
      var preCv = document.createElement('canvas');
      preCv.width = 320;
      preCv.height = 320;
      var pCtx = preCv.getContext('2d');
      pCtx.drawImage(outCv, 0, 0, 768, 768, 0, 0, 320, 320);
      var relX = ((cx - sx) / cropSize) * 320;
      var relY = ((cy - sy) / cropSize) * 320;
      pCtx.strokeStyle = 'rgba(230, 194, 120, 0.92)';
      pCtx.lineWidth = 1.6;
      pCtx.beginPath();
      pCtx.arc(relX, relY, 16, 0, PI * 2);
      pCtx.moveTo(relX - 24, relY); pCtx.lineTo(relX - 10, relY);
      pCtx.moveTo(relX + 10, relY); pCtx.lineTo(relX + 24, relY);
      pCtx.moveTo(relX, relY - 24); pCtx.lineTo(relX, relY - 10);
      pCtx.moveTo(relX, relY + 10); pCtx.lineTo(relX, relY + 24);
      pCtx.stroke();
      var previewUrl = preCv.toDataURL('image/jpeg', 0.80);

      return {
        id: 'ref_sat_' + prov + '_z' + grid.zoom,
        kind: 'satellite',
        role: 'layout',
        label: prov === 'amap' ? ('高德卫星实景布局 (Z' + grid.zoom + ')') : ('Esri 卫星实景布局 (Z' + grid.zoom + ')'),
        source: prov === 'amap' ? '高德卫星 · GCJ-02纠偏' : 'Esri World Imagery',
        dataUrl: cleanDataUrl,
        previewUrl: previewUrl,
        selected: true
      };
    }
    return null;
  }

  // ==================== L2: Wikimedia Commons + 中/英维基公开实拍图（零 Key, CORS=*） ====================
  async function fetchJsonTimed(url, timeoutMs) {
    var ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var tm = ac ? setTimeout(function () { try { ac.abort(); } catch (_e) {} }, timeoutMs || 4500) : 0;
    try {
      var r = await fetch(url, { mode: 'cors', headers: { 'Accept': 'application/json' }, signal: ac ? ac.signal : undefined });
      if (!r.ok) return null;
      return await r.json();
    } catch (_e) {
      return null;
    } finally {
      if (tm) clearTimeout(tm);
    }
  }

  function isUsableRealPhotoTitle(title, mime) {
    var t = String(title || '').toLowerCase();
    var m = String(mime || '').toLowerCase();
    if (m && m.indexOf('svg') !== -1) return false;
    if (/\.(svg|pdf|ogg|webm|tif|tiff)$/i.test(t)) return false;
    if (/(logo|flag|coat_of_arms|map_of|locator_map|diagram|plan_|floorplan|icon|symbol|seal_of|emblem)/i.test(t)) return false;
    return true;
  }

  async function fetchWikiPageImage(lang, query) {
    var q = String(query || '').trim();
    if (q.length < 2) return null;
    var sUrl = 'https://' + lang + '.wikipedia.org/w/api.php?action=query&list=search&srsearch=' +
      encodeURIComponent(q) + '&srlimit=2&utf8=1&format=json&origin=*';
    var sJson = await fetchJsonTimed(sUrl, 4500);
    var hits = sJson && sJson.query && Array.isArray(sJson.query.search) ? sJson.query.search : [];
    if (!hits.length) return null;
    var titles = hits.map(function (h) { return h.title; }).filter(Boolean).slice(0, 2);
    var pUrl = 'https://' + lang + '.wikipedia.org/w/api.php?action=query&prop=pageimages&pithumbsize=1024&titles=' +
      encodeURIComponent(titles.join('|')) + '&utf8=1&format=json&origin=*';
    var pJson = await fetchJsonTimed(pUrl, 4500);
    var pages = (pJson && pJson.query && pJson.query.pages) ? pJson.query.pages : {};
    var keys = Object.keys(pages);
    for (var i = 0; i < keys.length; i++) {
      var pg = pages[keys[i]];
      var src = pg && pg.thumbnail && pg.thumbnail.source;
      if (!src) continue;
      if (!isUsableRealPhotoTitle(pg.pageimage || src, '')) continue;
      if ((pg.thumbnail.width || 0) < 260) continue;
      return {
        title: String(pg.title || query),
        url: src,
        source: lang === 'zh' ? '中文维基实拍' : 'Wikipedia 实拍'
      };
    }
    return null;
  }

  async function fetchCommonsGeoPhotos(lon, lat) {
    if (!isFinite(lon) || !isFinite(lat)) return [];
    var url = 'https://commons.wikimedia.org/w/api.php?action=query&generator=geosearch&ggsprimary=all&ggsnamespace=6&ggsradius=450&ggscoord=' +
      encodeURIComponent(lat.toFixed(5) + '|' + lon.toFixed(5)) +
      '&ggslimit=6&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1024&format=json&origin=*';
    var json = await fetchJsonTimed(url, 4800);
    var pages = (json && json.query && json.query.pages) ? json.query.pages : {};
    var out = [];
    Object.keys(pages).forEach(function (k) {
      var pg = pages[k];
      var ii = pg && Array.isArray(pg.imageinfo) && pg.imageinfo[0];
      if (!ii) return;
      var thumb = ii.thumburl || ii.url;
      if (!thumb || !isUsableRealPhotoTitle(pg.title || thumb, ii.mime)) return;
      if ((ii.thumbwidth || ii.width || 0) < 260) return;
      out.push({
        title: String(pg.title || '').replace(/^File:/i, '').replace(/\.[^.]+$/, '').slice(0, 48),
        url: thumb,
        source: 'Wikimedia 实拍'
      });
    });
    return out.slice(0, 2);
  }

  async function fetchWikimediaRealPhotos(place, cityObj, countryObj, hostFetchImage) {
    var name = String((place && place.name) || '').split('·')[0].trim();
    var cityName = String((cityObj && cityObj.name) || '').trim();
    var coName = String((countryObj && countryObj.name) || '').trim();
    var lon = Number(place && place.lon), lat = Number(place && place.lat);

    var tasks = [
      fetchWikiPageImage('zh', [cityName, name].filter(Boolean).join(' ')),
      fetchWikiPageImage('en', [name, cityName, coName].filter(Boolean).join(' ')),
      fetchCommonsGeoPhotos(lon, lat)
    ];
    var settled = await Promise.all(tasks.map(function (p) { return Promise.resolve(p).catch(function () { return null; }); }));

    var cands = [];
    var seen = Object.create(null);
    function pushCand(c) {
      if (!c || !c.url) return;
      var key = c.url.split('?')[0].toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      cands.push(c);
    }
    if (settled[0]) pushCand(settled[0]);
    if (settled[1]) pushCand(settled[1]);
    if (Array.isArray(settled[2])) settled[2].forEach(pushCand);

    var refs = [];
    for (var i = 0; i < cands.length && refs.length < 2; i++) {
      var c = cands[i];
      var dataUrl = await fetchImageAsDataUrl(c.url, { maxSide: 1024, timeoutMs: 5500, hostFetchImage: hostFetchImage });
      if (!dataUrl) continue;
      refs.push({
        id: 'ref_wiki_' + i,
        kind: 'real_photo',
        role: 'appearance',
        label: c.title || '公开实拍参考图',
        source: c.source,
        originUrl: c.url,
        dataUrl: dataUrl,
        previewUrl: dataUrl,
        selected: true
      });
    }
    return refs;
  }

  // ==================== L3: 可选用户自填国内实拍增强（高德 POI 实拍 / 百度街景静态图） ====================
  async function fetchOptionalDomesticPhotos(place, cityObj, photoSources, hostFetchImage) {
    if (!photoSources || typeof photoSources !== 'object') return [];
    var amapKey = String(photoSources.amapKey || '').trim();
    var baiduAk = String(photoSources.baiduAk || '').trim();
    if (!amapKey && !baiduAk) return [];

    var lon = Number(place && place.lon), lat = Number(place && place.lat);
    if (!isFinite(lon) || !isFinite(lat)) return [];
    var name = String((place && place.name) || '').split('·')[0].trim();
    var out = [];

    // 1) 高德 Web 服务 POI 周边/文本检索 -> photos[].url（真实商场/公园/餐厅实拍图）
    if (amapKey) {
      try {
        var gcj = wgs84ToGcj02(lon, lat);
        var amapUrl = 'https://restapi.amap.com/v5/place/around?key=' + encodeURIComponent(amapKey) +
          '&location=' + gcj.lon.toFixed(6) + ',' + gcj.lat.toFixed(6) +
          '&keywords=' + encodeURIComponent(name) +
          '&radius=600&show_fields=photos&page_size=3';
        var aJson = await fetchJsonTimed(amapUrl, 5000);
        var pois = (aJson && Array.isArray(aJson.pois)) ? aJson.pois : [];
        for (var i = 0; i < pois.length && out.length < 2; i++) {
          var p = pois[i];
          var photos = Array.isArray(p.photos) ? p.photos : [];
          for (var j = 0; j < photos.length && out.length < 2; j++) {
            var pUrl = photos[j] && photos[j].url;
            if (!pUrl) continue;
            var dUrl = await fetchImageAsDataUrl(pUrl, { maxSide: 1024, timeoutMs: 5500, hostFetchImage: hostFetchImage });
            if (!dUrl) continue;
            out.push({
              id: 'ref_amap_' + i + '_' + j,
              kind: 'real_photo',
              role: 'appearance',
              label: (p.name || name) + ' 实拍',
              source: '高德 POI 实拍',
              originUrl: pUrl,
              dataUrl: dUrl,
              previewUrl: dUrl,
              selected: true
            });
          }
        }
      } catch (_eAmap) {}
    }

    // 2) 百度全景静态街景图（地面真实街景视角）
    if (baiduAk && out.length < 2) {
      try {
        var bdUrl = 'https://api.map.baidu.com/panorama/v2?ak=' + encodeURIComponent(baiduAk) +
          '&width=1024&height=576&location=' + lon.toFixed(6) + ',' + lat.toFixed(6) +
          '&coordtype=wgs84ll&fov=110';
        var bdData = await fetchImageAsDataUrl(bdUrl, { maxSide: 1024, timeoutMs: 5500, hostFetchImage: hostFetchImage });
        if (bdData) {
          out.push({
            id: 'ref_baidu_pano',
            kind: 'real_photo',
            role: 'appearance',
            label: (name || '当前地点') + ' 百度真实街景',
            source: '百度全景街景',
            originUrl: bdUrl,
            dataUrl: bdData,
            previewUrl: bdData,
            selected: true
          });
        }
      } catch (_eBd) {}
    }
    return out;
  }

  // ==================== 统一聚合入口 ====================
  async function gatherRealReferences(opts) {
    opts = opts || {};
    var place = opts.place || {};
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;
    if (onProgress) onProgress('正在抓取目标点高清卫星实景布局与公开实拍参考图…');

    var satTask = captureSatellitePatch({
      lon: place.lon,
      lat: place.lat,
      zoom: opts.satZoom || 17,
      preferredProvider: opts.preferredSatProvider || 'esri'
    }).catch(function () { return null; });

    var wikiTask = fetchWikimediaRealPhotos(place, opts.cityObj, opts.countryObj, opts.hostFetchImage)
      .catch(function () { return []; });

    var domTask = fetchOptionalDomesticPhotos(place, opts.cityObj, opts.photoSources, opts.hostFetchImage)
      .catch(function () { return []; });

    var results = await Promise.all([satTask, wikiTask, domTask]);
    var satRef = results[0];
    var wikiRefs = Array.isArray(results[1]) ? results[1] : [];
    var domRefs = Array.isArray(results[2]) ? results[2] : [];

    // 组合上限 3 张：1 张高清卫星布局图 + 最多 2 张实拍外观图（高德/百度国内实拍优先，其次维基/Commons）
    var photoRefs = domRefs.concat(wikiRefs).slice(0, 2);
    var refs = [];
    if (satRef) refs.push(satRef);
    photoRefs.forEach(function (r) { refs.push(r); });

    return {
      refs: refs,
      hasSatellite: Boolean(satRef),
      realPhotoCount: photoRefs.length
    };
  }

  var api = {
    VERSION: '1.0.12',
    outOfChina: outOfChina,
    wgs84ToGcj02: wgs84ToGcj02,
    gcj02ToWgs84: gcj02ToWgs84,
    gcj02ToBd09: gcj02ToBd09,
    bd09ToGcj02: bd09ToGcj02,
    bd09ToWgs84: bd09ToWgs84,
    lonLatToTileXY: lonLatToTileXY,
    buildSatelliteTileUrls: buildSatelliteTileUrls,
    compressBlobOrFileToDataUrl: compressBlobOrFileToDataUrl,
    fetchImageAsDataUrl: fetchImageAsDataUrl,
    captureSatellitePatch: captureSatellitePatch,
    fetchWikimediaRealPhotos: fetchWikimediaRealPhotos,
    fetchOptionalDomesticPhotos: fetchOptionalDomesticPhotos,
    gatherRealReferences: gatherRealReferences
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.__SHN_REAL_PHOTO_GROUNDER__ = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
