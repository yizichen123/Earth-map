// Earth-map/data/image_gen_bridge.js — 都市地图独立 2.5D 生图配置接口（支持 Banana 独立接口 + 智绘姬 st-chatu8 + IndexedDB 本地缓存）
(function () {
  'use strict';

  var CFG_KEY = 'shn_earth_map_imggen_cfg_v1';
  var IDB_NAME = 'shn_earth_map_custom_25d_v1';
  var IDB_STORE = 'scenes';

  var DEFAULT_CONFIG = {
    provider: 'banana', // 'banana' | 'zhihuiji'
    banana: {
      protocol: 'openai_chat', // 'openai_chat' | 'gemini_native' | 'openai_images'
      baseUrl: '',
      apiKey: '',
      model: 'gemini-3-pro-image-preview',
      aspectRatio: '16:9',
      imageSize: '2K', // '1K' | '2K' | '4K'
      useStProxy: false,
      timeoutSec: 120
    },
    zhihuiji: {
      width: 1344,
      height: 768,
      timeoutSec: 120,
      extraTags: 'masterpiece, ultra-detailed, 2.5D architectural isometric diorama, clean composition, no text, no watermark'
    }
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function mergeConfig(raw) {
    var base = deepClone(DEFAULT_CONFIG);
    if (!raw || typeof raw !== 'object') return base;
    if (raw.provider === 'banana' || raw.provider === 'zhihuiji') base.provider = raw.provider;
    if (raw.banana && typeof raw.banana === 'object') {
      var b = raw.banana;
      if (['openai_chat', 'gemini_native', 'openai_images'].indexOf(b.protocol) >= 0) base.banana.protocol = b.protocol;
      if (typeof b.baseUrl === 'string') base.banana.baseUrl = b.baseUrl.trim();
      if (typeof b.apiKey === 'string') base.banana.apiKey = b.apiKey.trim();
      if (typeof b.model === 'string' && b.model.trim()) base.banana.model = b.model.trim();
      if (['16:9', '4:3', '1:1', '3:2'].indexOf(b.aspectRatio) >= 0) base.banana.aspectRatio = b.aspectRatio;
      if (['1K', '2K', '4K'].indexOf(b.imageSize) >= 0) base.banana.imageSize = b.imageSize;
      if (typeof b.useStProxy === 'boolean') base.banana.useStProxy = b.useStProxy;
      var bt = Number(b.timeoutSec);
      if (Number.isFinite(bt) && bt >= 15 && bt <= 300) base.banana.timeoutSec = Math.round(bt);
    }
    if (raw.zhihuiji && typeof raw.zhihuiji === 'object') {
      var z = raw.zhihuiji;
      var zw = Number(z.width), zh = Number(z.height), zt = Number(z.timeoutSec);
      if (Number.isFinite(zw) && zw >= 512 && zw <= 2048) base.zhihuiji.width = Math.round(zw / 64) * 64;
      if (Number.isFinite(zh) && zh >= 512 && zh <= 2048) base.zhihuiji.height = Math.round(zh / 64) * 64;
      if (Number.isFinite(zt) && zt >= 15 && zt <= 300) base.zhihuiji.timeoutSec = Math.round(zt);
      if (typeof z.extraTags === 'string') base.zhihuiji.extraTags = z.extraTags.trim();
    }
    return base;
  }

  function readStorage(key) {
    try {
      var raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (_e1) {}
    try {
      if (window.parent && window.parent !== window && window.parent.localStorage) {
        var raw2 = window.parent.localStorage.getItem(key);
        if (raw2) return JSON.parse(raw2);
      }
    } catch (_e2) {}
    return null;
  }

  function writeStorage(key, val) {
    var str = JSON.stringify(val);
    try { localStorage.setItem(key, str); } catch (_e1) {}
    try {
      if (window.parent && window.parent !== window && window.parent.localStorage) {
        window.parent.localStorage.setItem(key, str);
      }
    } catch (_e2) {}
  }

  function getConfig() {
    return mergeConfig(readStorage(CFG_KEY));
  }

  function setConfig(partial) {
    var cur = getConfig();
    var next = mergeConfig({
      provider: (partial && partial.provider) || cur.provider,
      banana: Object.assign({}, cur.banana, (partial && partial.banana) || {}),
      zhihuiji: Object.assign({}, cur.zhihuiji, (partial && partial.zhihuiji) || {})
    });
    writeStorage(CFG_KEY, next);
    return next;
  }

  // ==================== IndexedDB 本地 2.5D 自绘图持久化（突破 localStorage 5MB 上限） ====================
  var _idbPromise = null;
  var _memScenes = Object.create(null);

  function openDb() {
    if (_idbPromise) return _idbPromise;
    _idbPromise = new Promise(function (resolve) {
      try {
        if (typeof indexedDB === 'undefined') { resolve(null); return; }
        var req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = function (ev) {
          var db = ev.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: 'placeId' });
          }
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
      } catch (_e) { resolve(null); }
    });
    return _idbPromise;
  }

  async function getCachedScene(placeId) {
    if (!placeId) return null;
    if (_memScenes[placeId]) return _memScenes[placeId];
    var db = await openDb();
    if (!db) return null;
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(IDB_STORE, 'readonly');
        var req = tx.objectStore(IDB_STORE).get(String(placeId));
        req.onsuccess = function () {
          var val = req.result || null;
          if (val) _memScenes[placeId] = val;
          resolve(val);
        };
        req.onerror = function () { resolve(null); };
      } catch (_e) { resolve(null); }
    });
  }

  async function saveCachedScene(placeId, record) {
    if (!placeId || !record) return null;
    var existing = (await getCachedScene(placeId)) || { placeId: String(placeId) };
    var merged = Object.assign({}, existing, record, { placeId: String(placeId), updatedAt: Date.now() });
    _memScenes[placeId] = merged;
    var db = await openDb();
    if (!db) return merged;
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(merged);
        tx.oncomplete = function () { resolve(merged); };
        tx.onerror = function () { resolve(merged); };
      } catch (_e) { resolve(merged); }
    });
  }

  async function clearCachedScene(placeId) {
    if (!placeId) return;
    delete _memScenes[placeId];
    var db = await openDb();
    if (!db) return;
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(String(placeId));
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { resolve(); };
      } catch (_e) { resolve(); }
    });
  }

  async function listCachedSceneIds() {
    var db = await openDb();
    if (!db) return Object.keys(_memScenes);
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(IDB_STORE, 'readonly');
        var req = tx.objectStore(IDB_STORE).getAllKeys();
        req.onsuccess = function () { resolve(Array.isArray(req.result) ? req.result : []); };
        req.onerror = function () { resolve(Object.keys(_memScenes)); };
      } catch (_e) { resolve(Object.keys(_memScenes)); }
    });
  }

  // ==================== 宿主桥接 RPC（用于智绘姬事件总线 + 酒馆防跨域代理） ====================
  var _rpcPending = Object.create(null);
  var _rpcCounter = 0;

  window.addEventListener('message', function (ev) {
    var data = ev && ev.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'shn-earth-map-imggen-rpc-res' && data.rpcId && _rpcPending[data.rpcId]) {
      var entry = _rpcPending[data.rpcId];
      delete _rpcPending[data.rpcId];
      clearTimeout(entry.timer);
      if (data.ok) entry.resolve(data.result);
      else entry.reject(new Error(data.error || '宿主桥接请求失败'));
    }
  });

  function callHostRpc(action, payload, timeoutMs) {
    return new Promise(function (resolve, reject) {
      if (!window.parent || window.parent === window) {
        reject(new Error('当前为独立预览页（未嵌入 SillyTavern 宿主），无法调用宿主插件或酒馆代理'));
        return;
      }
      var rpcId = 'emimg_' + Date.now() + '_' + (++_rpcCounter);
      var timer = setTimeout(function () {
        if (_rpcPending[rpcId]) {
          delete _rpcPending[rpcId];
          reject(new Error('等待酒馆宿主响应超时（' + Math.round((timeoutMs || 15000) / 1000) + 's）'));
        }
      }, timeoutMs || 15000);
      _rpcPending[rpcId] = { resolve: resolve, reject: reject, timer: timer };
      try {
        window.parent.postMessage({
          type: 'shn-earth-map-imggen-rpc',
          rpcId: rpcId,
          action: action,
          payload: payload || {}
        }, '*');
      } catch (err) {
        clearTimeout(timer);
        delete _rpcPending[rpcId];
        reject(err);
      }
    });
  }

  // ==================== 通用工具：URL/DataURL 提取与尺寸计算 ====================
  function computePixelSize(aspectRatio, imageSize) {
    var scale = imageSize === '4K' ? 2 : (imageSize === '2K' ? 1.5 : 1);
    var map = {
      '16:9': [1344, 768],
      '4:3': [1152, 896],
      '3:2': [1248, 832],
      '1:1': [1024, 1024]
    };
    var pair = map[aspectRatio] || map['16:9'];
    var w = Math.round((pair[0] * scale) / 64) * 64;
    var h = Math.round((pair[1] * scale) / 64) * 64;
    return { w: Math.min(2560, w), h: Math.min(2048, h), str: Math.min(2560, w) + 'x' + Math.min(2048, h) };
  }

  function parseDataUrlParts(dataUrl) {
    var m = String(dataUrl || '').match(/^data:([^;]+);base64,(.+)$/i);
    if (!m) return null;
    return { mimeType: m[1], data: m[2] };
  }

  async function ensureDataUrl(urlOrData) {
    var s = String(urlOrData || '').trim();
    if (!s) throw new Error('返回结果中未包含有效图片数据');
    if (/^data:image\//i.test(s)) return s;
    if (/^https?:\/\//i.test(s) || /^blob:/i.test(s)) {
      try {
        var r = await fetch(s, { mode: 'cors' });
        if (!r.ok) return s;
        var blob = await r.blob();
        return await new Promise(function (resolve, reject) {
          var fr = new FileReader();
          fr.onloadend = function () { resolve(fr.result || s); };
          fr.onerror = function () { resolve(s); };
          fr.readAsDataURL(blob);
        });
      } catch (_e) {
        return s;
      }
    }
    if (/^[A-Za-z0-9+/=\r\n]{120,}$/.test(s)) {
      return 'data:image/png;base64,' + s.replace(/\s+/g, '');
    }
    throw new Error('无法识别的图片格式');
  }

  function extractImageFromOpenAIChat(json) {
    if (!json || typeof json !== 'object') return '';
    // 1. 直接兼容 images / data 数组
    if (Array.isArray(json.data) && json.data[0]) {
      if (json.data[0].b64_json) return 'data:image/png;base64,' + json.data[0].b64_json;
      if (json.data[0].url) return json.data[0].url;
    }
    var choice = Array.isArray(json.choices) ? json.choices[0] : null;
    var msg = choice && choice.message;
    if (!msg) return '';
    // 2. reasoning_details.images (st-chatu8 banana 兼容)
    if (msg.reasoning_details && Array.isArray(msg.reasoning_details.images) && msg.reasoning_details.images.length) {
      var im0 = msg.reasoning_details.images[0];
      if (im0 && im0.image_url) return typeof im0.image_url === 'string' ? im0.image_url : (im0.image_url.url || '');
    }
    // 3. msg.images 数组 (OpenRouter / 新版多模态代理)
    if (Array.isArray(msg.images) && msg.images.length) {
      var m0 = msg.images[0];
      if (typeof m0 === 'string') return m0;
      if (m0 && m0.image_url) return typeof m0.image_url === 'string' ? m0.image_url : (m0.image_url.url || '');
      if (m0 && m0.url) return m0.url;
      if (m0 && m0.b64_json) return 'data:image/png;base64,' + m0.b64_json;
    }
    // 4. content 数组
    var content = msg.content;
    if (Array.isArray(content)) {
      for (var i = 0; i < content.length; i++) {
        var part = content[i];
        if (!part) continue;
        if (part.type === 'image_url' && part.image_url) {
          return typeof part.image_url === 'string' ? part.image_url : (part.image_url.url || '');
        }
        if (part.inline_data && part.inline_data.data) {
          return 'data:' + (part.inline_data.mime_type || 'image/png') + ';base64,' + part.inline_data.data;
        }
        if (part.inlineData && part.inlineData.data) {
          return 'data:' + (part.inlineData.mimeType || 'image/png') + ';base64,' + part.inlineData.data;
        }
      }
    }
    // 5. content 字符串：Markdown 图片 / data URL / 直接图片链接
    if (typeof content === 'string') {
      var mData = content.match(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/);
      if (mData) return mData[0];
      var mMd = content.match(/!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/i);
      if (mMd) return mMd[1];
      var mUrl = content.match(/https?:\/\/[^\s"'<>)]+\.(?:png|jpe?g|webp|gif)(?:\?[^\s"'<>)]*)?/i);
      if (mUrl) return mUrl[0];
      var mAnyUrl = content.match(/https?:\/\/[^\s"'<>)]+/i);
      if (mAnyUrl) return mAnyUrl[0];
    }
    return '';
  }

  function extractImageFromGeminiNative(json) {
    if (!json || typeof json !== 'object') return '';
    var cands = Array.isArray(json.candidates) ? json.candidates : [];
    for (var i = 0; i < cands.length; i++) {
      var parts = (cands[i] && cands[i].content && Array.isArray(cands[i].content.parts)) ? cands[i].content.parts : [];
      for (var j = 0; j < parts.length; j++) {
        var p = parts[j];
        var inl = p && (p.inlineData || p.inline_data);
        if (inl && inl.data) {
          return 'data:' + (inl.mimeType || inl.mime_type || 'image/png') + ';base64,' + inl.data;
        }
      }
    }
    return '';
  }

  function extractSseOrJson(rawText) {
    var t = String(rawText || '').trim();
    if (!t) throw new Error('接口返回空响应');
    if (t[0] === '{' || t[0] === '[') return JSON.parse(t);
    // 兼容部分强制 SSE 流式返回的中转站
    var lines = t.split(/\r?\n/);
    var joinedContent = '';
    var lastObj = null;
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i].trim();
      if (ln.indexOf('data:') !== 0) continue;
      var payload = ln.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      try {
        var obj = JSON.parse(payload);
        lastObj = obj;
        var delta = obj && obj.choices && obj.choices[0] && obj.choices[0].delta;
        if (delta && typeof delta.content === 'string') joinedContent += delta.content;
      } catch (_e) {}
    }
    if (joinedContent) return { choices: [{ message: { content: joinedContent } }] };
    if (lastObj) return lastObj;
    throw new Error('无法解析接口响应：' + t.slice(0, 140));
  }

  // ==================== Banana 独立接口执行器（3 协议 + 可选酒馆代理） ====================
  async function generateViaBanana(opts, cfg, onProgress) {
    var b = cfg.banana;
    if (!b.baseUrl) throw new Error('请先在「⚙ 生图配置」填写 Banana API 地址（Base URL）');
    if (!b.apiKey) throw new Error('请先在「⚙ 生图配置」填写 Banana API Key');
    var base = b.baseUrl.replace(/\/+$/, '');
    var model = b.model || 'gemini-3-pro-image-preview';
    var prompt = String(opts.prompt || '').trim();
    if (!prompt) throw new Error('提示词不能为空');
    var refImage = opts.refImage || '';
    var sizeInfo = computePixelSize(b.aspectRatio, b.imageSize);
    var timeoutMs = (b.timeoutSec || 120) * 1000;

    if (typeof onProgress === 'function') {
      onProgress('正在连接 Banana（' + model + ' · ' + b.imageSize + ' ' + b.aspectRatio + '）...');
    }

    var ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ac ? setTimeout(function () { ac.abort(); }, timeoutMs) : 0;

    try {
      // 协议 1：Google Gemini 原生 :generateContent
      if (b.protocol === 'gemini_native') {
        var endpoint = /generateContent/i.test(base)
          ? base
          : (base + (/\/v1beta$/i.test(base) ? '' : '/v1beta') + '/models/' + encodeURIComponent(model) + ':generateContent');
        var parts = [{ text: prompt }];
        if (refImage) {
          var refParts = parseDataUrlParts(refImage);
          if (refParts) parts.push({ inline_data: { mime_type: refParts.mimeType, data: refParts.data } });
        }
        var gBody = {
          contents: [{ role: 'user', parts: parts }],
          generationConfig: {
            responseModalities: ['TEXT', 'IMAGE'],
            imageConfig: { aspectRatio: b.aspectRatio, imageSize: b.imageSize }
          }
        };
        var gUrl = endpoint + (endpoint.indexOf('?') >= 0 ? '&' : '?') + 'key=' + encodeURIComponent(b.apiKey);
        var gResp = await fetch(gUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': b.apiKey },
          body: JSON.stringify(gBody),
          signal: ac ? ac.signal : undefined
        });
        var gText = await gResp.text();
        if (!gResp.ok) throw new Error('Banana (Gemini原生) HTTP ' + gResp.status + '：' + gText.slice(0, 180));
        var gJson = JSON.parse(gText);
        var gImg = extractImageFromGeminiNative(gJson);
        if (!gImg) throw new Error('Gemini 响应未返回图片数据（请确认所选模型支持图像输出）');
        return await ensureDataUrl(gImg);
      }

      // 协议 2：OpenAI Images 标准 /v1/images/generations
      if (b.protocol === 'openai_images') {
        var imgUrl = /\/images\/generations$/i.test(base)
          ? base
          : (base + (/\/v1$/i.test(base) ? '/images/generations' : '/v1/images/generations'));
        var imgBody = {
          model: model,
          prompt: prompt,
          n: 1,
          size: sizeInfo.str,
          response_format: 'b64_json'
        };
        var iResp = await fetch(imgUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + b.apiKey },
          body: JSON.stringify(imgBody),
          signal: ac ? ac.signal : undefined
        });
        var iText = await iResp.text();
        if (!iResp.ok) throw new Error('Banana (Images) HTTP ' + iResp.status + '：' + iText.slice(0, 180));
        var iJson = JSON.parse(iText);
        var iData = iJson && Array.isArray(iJson.data) && iJson.data[0];
        var iSrc = iData ? (iData.b64_json ? ('data:image/png;base64,' + iData.b64_json) : (iData.url || '')) : '';
        if (!iSrc) throw new Error('Images 接口未返回图片字段');
        return await ensureDataUrl(iSrc);
      }

      // 协议 3（默认）：OpenAI Chat 兼容 /chat/completions（兼容 Nano Banana / Gemini 中转 / OneAPI / Gflow）
      var userContent = [{ type: 'text', text: prompt }];
      if (refImage) {
        userContent.push({ type: 'image_url', image_url: { url: refImage } });
      }
      var cBody = {
        model: model,
        messages: [{ role: 'user', content: userContent }],
        size: sizeInfo.str,
        stream: false
      };

      var cJson;
      if (b.useStProxy) {
        if (typeof onProgress === 'function') onProgress('正在通过酒馆后端代理调用 Banana（' + model + '）...');
        var proxyRes = await callHostRpc('banana_st_proxy', {
          baseUrl: base,
          apiKey: b.apiKey,
          model: model,
          messages: cBody.messages,
          size: sizeInfo.str
        }, timeoutMs);
        cJson = (typeof proxyRes === 'string') ? extractSseOrJson(proxyRes) : proxyRes;
      } else {
        var chatUrl = /\/chat\/completions$/i.test(base)
          ? base
          : (base + (/\/v1$/i.test(base) ? '/chat/completions' : '/v1/chat/completions'));
        var cResp = await fetch(chatUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + b.apiKey },
          body: JSON.stringify(cBody),
          signal: ac ? ac.signal : undefined
        });
        var cText = await cResp.text();
        if (!cResp.ok) throw new Error('Banana (Chat兼容) HTTP ' + cResp.status + '：' + cText.slice(0, 180));
        cJson = extractSseOrJson(cText);
      }

      var extracted = extractImageFromOpenAIChat(cJson);
      if (!extracted) throw new Error('Banana 响应中未找到图片数据（请检查模型是否支持生图或切换协议）');
      return await ensureDataUrl(extracted);
    } catch (err) {
      if (err && err.name === 'AbortError') throw new Error('Banana 生图超时（超过 ' + (b.timeoutSec || 120) + ' 秒）');
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // ==================== 智绘姬 (st-chatu8) 独立桥接执行器 ====================
  async function probeZhihuiji() {
    try {
      return await callHostRpc('zhihuiji_probe', {}, 5000);
    } catch (err) {
      return { available: false, present: false, enabled: false, mode: '', issue: String((err && err.message) || err) };
    }
  }

  async function generateViaZhihuiji(opts, cfg, onProgress) {
    var z = cfg.zhihuiji;
    var prompt = String(opts.prompt || '').trim();
    if (!prompt) throw new Error('提示词不能为空');
    var finalPrompt = z.extraTags ? (prompt + ', ' + z.extraTags) : prompt;
    var timeoutMs = (z.timeoutSec || 120) * 1000;
    if (typeof onProgress === 'function') {
      onProgress('已向智绘姬 (st-chatu8) 发送生图任务（' + z.width + '×' + z.height + '），等待出图...');
    }
    var res = await callHostRpc('zhihuiji_generate', {
      prompt: finalPrompt,
      width: z.width,
      height: z.height,
      timeoutMs: timeoutMs,
      change: opts.mode === 'night' ? '{修图}' : ''
    }, timeoutMs + 5000);
    var rawImg = (res && (res.imageData || res.image || res.url)) || '';
    if (!rawImg) throw new Error('智绘姬未返回有效图片数据');
    return await ensureDataUrl(rawImg);
  }

  // ==================== 统一对外 API ====================
  async function testConnection(overrideCfg) {
    var cfg = overrideCfg ? mergeConfig(overrideCfg) : getConfig();
    if (cfg.provider === 'zhihuiji') {
      var probe = await probeZhihuiji();
      if (probe.available && probe.enabled && !probe.issue) {
        return { ok: true, msg: '✅ 智绘姬 (st-chatu8) 已就绪（当前生图后端：' + (probe.mode || '默认') + '）', detail: probe };
      }
      return { ok: false, msg: '⚠ 智绘姬未就绪：' + (probe.issue || '未检测到已启用的 st-chatu8 扩展'), detail: probe };
    }
    var b = cfg.banana;
    if (!b.baseUrl) return { ok: false, msg: '⚠ 请先填写 Banana API 地址（Base URL）' };
    if (!b.apiKey) return { ok: false, msg: '⚠ 请先填写 Banana API Key' };
    var base = b.baseUrl.replace(/\/+$/, '');
    if (b.protocol === 'gemini_native') {
      var mUrl = base + (/\/v1beta$/i.test(base) ? '' : '/v1beta') + '/models?key=' + encodeURIComponent(b.apiKey);
      try {
        var r = await fetch(mUrl, { method: 'GET' });
        if (r.ok) return { ok: true, msg: '✅ Gemini 原生接口连通正常（HTTP 200），模型：' + b.model };
        return { ok: false, msg: '⚠ 接口返回 HTTP ' + r.status + '，请核对 Base URL 与 API Key' };
      } catch (e) {
        return { ok: false, msg: '⚠ 连接失败（可能是跨域 CORS 或网络不通）：' + ((e && e.message) || e) };
      }
    }
    if (b.useStProxy) {
      var hostProbe = await probeZhihuiji();
      if (hostProbe && hostProbe.inHost) {
        return { ok: true, msg: '✅ 已检测到 SillyTavern 宿主环境，将通过酒馆后端代理转发至 ' + base + '（模型：' + b.model + '）' };
      }
      return { ok: false, msg: '⚠ 未处于 SillyTavern 宿主中，无法使用酒馆后端代理（请关闭酒馆代理改用直连）' };
    }
    var checkUrl = base + (/\/v1$/i.test(base) ? '/models' : '/v1/models');
    try {
      var resp = await fetch(checkUrl, { headers: { 'Authorization': 'Bearer ' + b.apiKey } });
      if (resp.ok) return { ok: true, msg: '✅ Banana 中转接口连通正常（HTTP 200），当前模型：' + b.model };
      if (resp.status === 401 || resp.status === 403) return { ok: false, msg: '⚠ API Key 鉴权未通过（HTTP ' + resp.status + '）' };
      return { ok: true, msg: 'ℹ 服务可达（/models 返回 HTTP ' + resp.status + '，部分中转仅开放生图端点，可直接点生图测试）' };
    } catch (err) {
      return { ok: false, msg: '⚠ 浏览器直连失败（若报 CORS 跨域，请勾选「走酒馆后端代理」）：' + ((err && err.message) || err) };
    }
  }

  async function generate(opts) {
    opts = opts || {};
    var cfg = opts.config ? mergeConfig(opts.config) : getConfig();
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;
    if (cfg.provider === 'zhihuiji') {
      return await generateViaZhihuiji(opts, cfg, onProgress);
    }
    return await generateViaBanana(opts, cfg, onProgress);
  }

  function buildDefaultPrompts(place, cityObj, countryObj) {
    var locName = (place && place.name) || 'Landmark';
    var cityName = (cityObj && cityObj.name) || (place && place.zone) || '';
    var coName = (countryObj && countryObj.name) || '';
    var locFull = [locName, cityName, coName].filter(Boolean).join(', ');
    var dayPrompt =
      'Ultra-detailed 2.5D architectural isometric aerial diorama of ' + locFull +
      ', crisp realistic urban buildings, landscaped streets, clear daylight sunlight, sharp architectural edges, tilt-shift luxury miniature city aesthetic, zero text labels, zero watermark, 16:9 wide angle';
    var nightPrompt =
      'Exact same camera angle, exact same building layout and pixel-locked geometry as the reference image, transform into dramatic luxury night scene of ' + locFull +
      ', glowing warm golden architectural lighting, illuminated windows, shimmering streetlamps, deep obsidian night sky, ultra-sharp details, zero text labels, zero watermark, 16:9 wide angle';
    return { day: dayPrompt, night: nightPrompt };
  }

  window.__SHN_EARTH_IMG_GEN__ = {
    version: '1.0.0',
    DEFAULT_CONFIG: deepClone(DEFAULT_CONFIG),
    getConfig: getConfig,
    setConfig: setConfig,
    probeZhihuiji: probeZhihuiji,
    testConnection: testConnection,
    generate: generate,
    buildDefaultPrompts: buildDefaultPrompts,
    getCachedScene: getCachedScene,
    saveCachedScene: saveCachedScene,
    clearCachedScene: clearCachedScene,
    listCachedSceneIds: listCachedSceneIds
  };
})();
