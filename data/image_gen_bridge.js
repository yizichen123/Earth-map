// Earth-map/data/image_gen_bridge.js — 都市地图独立 2.5D 生图与文本联网编词引擎
// 支持：Banana 独立接口（拉取模型 + 3 协议 + 酒馆代理）+ 智绘姬 st-chatu8 + 文本模型联网搜索编词 + IndexedDB 持久化
(function () {
  'use strict';

  var CFG_KEY = 'shn_earth_map_imggen_cfg_v1';
  var IDB_NAME = 'shn_earth_map_custom_25d_v1';
  var IDB_STORE = 'scenes';
  var MAX_CACHED_MODELS = 400;

  var DEFAULT_CONFIG = {
    provider: 'banana', // 'banana' | 'zhihuiji'
    renderStyle: 'faithful_25d', // 'faithful_25d' | 'photoreal_street'
    banana: {
      protocol: 'openai_chat', // 'openai_chat' | 'gemini_native' | 'openai_images'
      baseUrl: '',
      apiKey: '',
      model: 'gemini-3-pro-image-preview',
      models: [],
      aspectRatio: '16:9',
      imageSize: '2K', // '1K' | '2K' | '4K'
      useStProxy: false,
      timeoutSec: 120
    },
    zhihuiji: {
      width: 1344,
      height: 768,
      timeoutSec: 120,
      extraTags: 'photorealistic architectural photography, ultra-detailed, natural lighting, realistic urban textures, clean composition, no text, no watermark'
    },
    textModel: {
      enabled: true, // 默认启用：先由文本模型看实景参考图+联网考据并编词，再交给生图模型
      protocol: 'openai_chat', // 'openai_chat' | 'gemini_native'
      baseUrl: '',
      apiKey: '',
      model: '',
      models: [],
      webSearchMode: 'auto', // 'auto' | 'model_native' | 'public_only' | 'off'
      useStProxy: false,
      timeoutSec: 90,
      customSystemPrompt: ''
    },
    photoSources: {
      amapKey: '',
      baiduAk: ''
    }
  };

  var IMAGE_MODEL_RE = /(?:image|banana|imagen|flux|dall|draw|midjourney|ideogram|seedream|kolors|recraft|sdxl|stable-diffusion|paint|cogview|wanx|qwen-image|gpt-image)/i;
  var NON_CHAT_MODEL_RE = /(?:embedding|embed|whisper|tts|audio|moderation|rerank|transcribe|dall-e|imagen)/i;
  var NATIVE_SEARCH_MODEL_RE = /(?::online$|\bsonar\b|perplexity|search|online|\bnet\b)/i;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeModelList(list) {
    if (!Array.isArray(list)) return [];
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < list.length && out.length < MAX_CACHED_MODELS; i++) {
      var id = String(list[i] || '').trim();
      if (id && !seen[id]) {
        seen[id] = true;
        out.push(id);
      }
    }
    return out;
  }

  function mergeConfig(raw) {
    var base = deepClone(DEFAULT_CONFIG);
    if (!raw || typeof raw !== 'object') return base;
    if (raw.provider === 'banana' || raw.provider === 'zhihuiji') base.provider = raw.provider;
    if (raw.renderStyle === 'faithful_25d' || raw.renderStyle === 'photoreal_street') base.renderStyle = raw.renderStyle;
    if (raw.banana && typeof raw.banana === 'object') {
      var b = raw.banana;
      if (['openai_chat', 'gemini_native', 'openai_images'].indexOf(b.protocol) >= 0) base.banana.protocol = b.protocol;
      if (typeof b.baseUrl === 'string') base.banana.baseUrl = b.baseUrl.trim();
      if (typeof b.apiKey === 'string') base.banana.apiKey = b.apiKey.trim();
      if (typeof b.model === 'string' && b.model.trim()) base.banana.model = b.model.trim();
      if (Array.isArray(b.models)) base.banana.models = sanitizeModelList(b.models);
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
    if (raw.textModel && typeof raw.textModel === 'object') {
      var t = raw.textModel;
      if (typeof t.enabled === 'boolean') base.textModel.enabled = t.enabled;
      if (['openai_chat', 'gemini_native'].indexOf(t.protocol) >= 0) base.textModel.protocol = t.protocol;
      if (typeof t.baseUrl === 'string') base.textModel.baseUrl = t.baseUrl.trim();
      if (typeof t.apiKey === 'string') base.textModel.apiKey = t.apiKey.trim();
      if (typeof t.model === 'string') base.textModel.model = t.model.trim();
      if (Array.isArray(t.models)) base.textModel.models = sanitizeModelList(t.models);
      if (['auto', 'model_native', 'public_only', 'off'].indexOf(t.webSearchMode) >= 0) base.textModel.webSearchMode = t.webSearchMode;
      if (typeof t.useStProxy === 'boolean') base.textModel.useStProxy = t.useStProxy;
      var tt = Number(t.timeoutSec);
      if (Number.isFinite(tt) && tt >= 15 && tt <= 300) base.textModel.timeoutSec = Math.round(tt);
      if (typeof t.customSystemPrompt === 'string') base.textModel.customSystemPrompt = t.customSystemPrompt.trim();
    }
    if (raw.photoSources && typeof raw.photoSources === 'object') {
      if (typeof raw.photoSources.amapKey === 'string') base.photoSources.amapKey = raw.photoSources.amapKey.trim();
      if (typeof raw.photoSources.baiduAk === 'string') base.photoSources.baiduAk = raw.photoSources.baiduAk.trim();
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
      renderStyle: (partial && partial.renderStyle) || cur.renderStyle,
      banana: Object.assign({}, cur.banana, (partial && partial.banana) || {}),
      zhihuiji: Object.assign({}, cur.zhihuiji, (partial && partial.zhihuiji) || {}),
      textModel: Object.assign({}, cur.textModel, (partial && partial.textModel) || {}),
      photoSources: Object.assign({}, cur.photoSources, (partial && partial.photoSources) || {})
    });
    writeStorage(CFG_KEY, next);
    return next;
  }

  function isTextModelConfigured(cfg) {
    cfg = cfg ? mergeConfig(cfg) : getConfig();
    var t = cfg.textModel || {};
    return Boolean(t.baseUrl && t.apiKey && t.model);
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

  // ==================== 宿主桥接 RPC（智绘姬事件总线 + 酒馆防跨域代理） ====================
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

  // ==================== URL 规范化与响应解析工具 ====================
  function normalizeOpenAiBase(rawUrl) {
    var u = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (!u) return '';
    u = u
      .replace(/\/chat\/completions$/i, '')
      .replace(/\/images\/generations$/i, '')
      .replace(/\/models$/i, '')
      .replace(/\/+$/, '');
    return u;
  }

  function buildOpenAiCandidates(rawBase, suffix) {
    var b = normalizeOpenAiBase(rawBase);
    if (!b) return [];
    if (/\/v\d+(?:alpha|beta)?$/i.test(b)) return [b + suffix];
    return [b + '/v1' + suffix, b + suffix];
  }

  function normalizeGeminiBase(rawUrl) {
    var u = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (!u) return '';
    u = u
      .replace(/\/models\/[^/?#]+:(?:generateContent|streamGenerateContent).*$/i, '')
      .replace(/\/models(?:\?.*)?$/i, '')
      .replace(/\/+$/, '');
    return u;
  }

  function buildGeminiEndpoint(rawBase, model) {
    var raw = String(rawBase || '').trim().replace(/\/+$/, '');
    if (/generateContent/i.test(raw)) return raw;
    var b = normalizeGeminiBase(raw);
    var prefix = /\/v1(?:alpha|beta)?$/i.test(b) ? b : (b + '/v1beta');
    return prefix + '/models/' + encodeURIComponent(model) + ':generateContent';
  }

  function buildGeminiModelsCandidates(rawBase) {
    var b = normalizeGeminiBase(rawBase);
    if (!b) return [];
    if (/\/v1(?:alpha|beta)?$/i.test(b)) return [b + '/models'];
    return [b + '/v1beta/models', b + '/models'];
  }

  function stripQueryKey(url) {
    return String(url || '').replace(/([?&]key=)[^&]+/gi, '$1***');
  }

  function safeHttpUrl(url) {
    var s = String(url || '').trim();
    return /^https?:\/\//i.test(s) ? s : '';
  }

  function parseModelListResponse(data, target) {
    var rawList = [];
    if (Array.isArray(data)) rawList = data;
    else if (data && Array.isArray(data.data)) rawList = data.data;
    else if (data && Array.isArray(data.models)) rawList = data.models;
    else if (data && data.data && Array.isArray(data.data.data)) rawList = data.data.data;

    var seen = Object.create(null);
    var ids = [];
    for (var i = 0; i < rawList.length; i++) {
      var item = rawList[i];
      var id = '';
      if (typeof item === 'string') {
        id = item.trim();
      } else if (item && typeof item === 'object') {
        id = String(item.id || item.name || item.model || '').trim();
      }
      id = id.replace(/^models\//i, '').trim();
      if (!id || seen[id]) continue;
      seen[id] = true;
      ids.push(id);
    }

    ids.sort(function (a, b) { return a.localeCompare(b); });

    if (target === 'banana') {
      var imgModels = [];
      var otherModels = [];
      for (var j = 0; j < ids.length; j++) {
        if (IMAGE_MODEL_RE.test(ids[j])) imgModels.push(ids[j]);
        else otherModels.push(ids[j]);
      }
      return {
        models: imgModels.concat(otherModels).slice(0, MAX_CACHED_MODELS),
        recommended: imgModels.slice(0, MAX_CACHED_MODELS),
        total: ids.length
      };
    }

    var chatModels = [];
    var auxModels = [];
    for (var k = 0; k < ids.length; k++) {
      if (NON_CHAT_MODEL_RE.test(ids[k])) auxModels.push(ids[k]);
      else chatModels.push(ids[k]);
    }
    return {
      models: chatModels.concat(auxModels).slice(0, MAX_CACHED_MODELS),
      recommended: chatModels.slice(0, MAX_CACHED_MODELS),
      total: ids.length
    };
  }

  // ==================== 统一拉取模型（支持 Banana 与 文本模型、3 协议 + 酒馆代理） ====================
  async function fetchModels(target, overrideCfg) {
    target = target === 'textModel' ? 'textModel' : 'banana';
    var cfg = overrideCfg ? mergeConfig(overrideCfg) : getConfig();
    var ep = target === 'textModel' ? cfg.textModel : cfg.banana;
    var label = target === 'textModel' ? '文本模型' : 'Banana';

    if (!ep.baseUrl) throw new Error('请先填写 ' + label + ' 的 Base URL（接口地址）');
    if (!ep.apiKey) throw new Error('请先填写 ' + label + ' 的 API Key');

    var timeoutMs = Math.min(45000, Math.max(15000, (ep.timeoutSec || 60) * 1000));
    var data = null;

    if (ep.useStProxy) {
      var proxyData = await callHostRpc('fetch_models_st_proxy', {
        protocol: ep.protocol,
        baseUrl: ep.protocol === 'gemini_native' ? normalizeGeminiBase(ep.baseUrl) : normalizeOpenAiBase(ep.baseUrl),
        apiKey: ep.apiKey
      }, timeoutMs);
      data = typeof proxyData === 'string' ? JSON.parse(proxyData) : proxyData;
    } else {
      var ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ac ? setTimeout(function () { ac.abort(); }, timeoutMs) : 0;
      try {
        var lastErr = null;
        if (ep.protocol === 'gemini_native') {
          var gUrls = buildGeminiModelsCandidates(ep.baseUrl);
          for (var gi = 0; gi < gUrls.length; gi++) {
            var gUrl = gUrls[gi] + (gUrls[gi].indexOf('?') >= 0 ? '&' : '?') + 'key=' + encodeURIComponent(ep.apiKey);
            try {
              var gResp = await fetch(gUrl, {
                method: 'GET',
                headers: { 'Accept': 'application/json', 'x-goog-api-key': ep.apiKey },
                signal: ac ? ac.signal : undefined
              });
              var gText = await gResp.text();
              if (!gResp.ok) {
                lastErr = new Error('HTTP ' + gResp.status + (gText ? ('：' + gText.slice(0, 140)) : ''));
                if (gResp.status === 401 || gResp.status === 403) break;
                continue;
              }
              data = JSON.parse(gText);
              break;
            } catch (eG) {
              lastErr = eG;
            }
          }
          if (!data) throw lastErr || new Error('拉取 Gemini 模型列表失败');
        } else {
          var oUrls = buildOpenAiCandidates(ep.baseUrl, '/models');
          for (var oi = 0; oi < oUrls.length; oi++) {
            try {
              var oResp = await fetch(oUrls[oi], {
                method: 'GET',
                headers: {
                  'Accept': 'application/json',
                  'Authorization': 'Bearer ' + ep.apiKey
                },
                signal: ac ? ac.signal : undefined
              });
              var oText = await oResp.text();
              if (!oResp.ok) {
                lastErr = new Error('HTTP ' + oResp.status + (oText ? ('：' + oText.slice(0, 140)) : ''));
                if (oResp.status === 401 || oResp.status === 403) break;
                continue;
              }
              data = JSON.parse(oText);
              break;
            } catch (eO) {
              lastErr = eO;
            }
          }
          if (!data) throw lastErr || new Error('拉取模型列表失败');
        }
      } catch (err) {
        if (err && err.name === 'AbortError') throw new Error('拉取模型超时，请检查网络或切换酒馆代理');
        var msg = String((err && err.message) || err);
        if (/failed to fetch|networkerror|load failed/i.test(msg)) {
          throw new Error('浏览器直连拉取失败（可能是跨域 CORS 或地址不可达，可勾选「走酒馆后端代理」重试）');
        }
        throw new Error(stripQueryKey(msg));
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    var parsed = parseModelListResponse(data, target);
    if (!parsed.models.length) {
      throw new Error('接口已连通，但返回的模型列表为空（请手动输入模型名称）');
    }
    return parsed;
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
        return await new Promise(function (resolve) {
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
    if (Array.isArray(json.data) && json.data[0]) {
      if (json.data[0].b64_json) return 'data:image/png;base64,' + json.data[0].b64_json;
      if (json.data[0].url) return json.data[0].url;
    }
    var choice = Array.isArray(json.choices) ? json.choices[0] : null;
    var msg = choice && choice.message;
    if (!msg) return '';
    if (msg.reasoning_details && Array.isArray(msg.reasoning_details.images) && msg.reasoning_details.images.length) {
      var im0 = msg.reasoning_details.images[0];
      if (im0 && im0.image_url) return typeof im0.image_url === 'string' ? im0.image_url : (im0.image_url.url || '');
    }
    if (Array.isArray(msg.images) && msg.images.length) {
      var m0 = msg.images[0];
      if (typeof m0 === 'string') return m0;
      if (m0 && m0.image_url) return typeof m0.image_url === 'string' ? m0.image_url : (m0.image_url.url || '');
      if (m0 && m0.url) return m0.url;
      if (m0 && m0.b64_json) return 'data:image/png;base64,' + m0.b64_json;
    }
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

  function extractTextFromOpenAIChat(json) {
    var text = '';
    var sources = [];
    if (!json || typeof json !== 'object') return { text: '', sources: [] };
    var choice = Array.isArray(json.choices) ? json.choices[0] : null;
    var msg = choice && choice.message;
    if (msg) {
      if (typeof msg.content === 'string') {
        text = msg.content;
      } else if (Array.isArray(msg.content)) {
        text = msg.content.map(function (p) {
          if (!p) return '';
          if (typeof p === 'string') return p;
          if (p.type === 'text' && typeof p.text === 'string') return p.text;
          return '';
        }).filter(Boolean).join('\n');
      }
      if (Array.isArray(msg.annotations)) {
        for (var i = 0; i < msg.annotations.length; i++) {
          var ann = msg.annotations[i];
          var uc = ann && (ann.url_citation || ann);
          var url = safeHttpUrl(uc && uc.url);
          if (url) {
            sources.push({ title: String((uc && uc.title) || url).slice(0, 80), source: '模型联网', url: url });
          }
        }
      }
    }
    if (!text && typeof json.output_text === 'string') text = json.output_text;
    if (Array.isArray(json.citations)) {
      for (var j = 0; j < json.citations.length; j++) {
        var cUrl = safeHttpUrl(typeof json.citations[j] === 'string' ? json.citations[j] : (json.citations[j] && json.citations[j].url));
        if (cUrl) sources.push({ title: cUrl.replace(/^https?:\/\//i, '').slice(0, 60), source: '模型联网', url: cUrl });
      }
    }
    return { text: String(text || '').trim(), sources: sources };
  }

  function extractTextFromGeminiNative(json) {
    var textParts = [];
    var sources = [];
    var searchQueries = [];
    if (!json || typeof json !== 'object') return { text: '', sources: [], searchQueries: [] };
    var cands = Array.isArray(json.candidates) ? json.candidates : [];
    var cand = cands[0];
    if (cand && cand.content && Array.isArray(cand.content.parts)) {
      for (var i = 0; i < cand.content.parts.length; i++) {
        var p = cand.content.parts[i];
        if (!p || p.thought) continue;
        if (typeof p.text === 'string' && p.text.trim()) textParts.push(p.text);
      }
    }
    var gm = cand && (cand.groundingMetadata || cand.grounding_metadata);
    if (gm) {
      var qs = gm.webSearchQueries || gm.web_search_queries;
      if (Array.isArray(qs)) {
        for (var q = 0; q < qs.length; q++) {
          if (qs[q]) searchQueries.push(String(qs[q]));
        }
      }
      var chunks = gm.groundingChunks || gm.grounding_chunks;
      if (Array.isArray(chunks)) {
        for (var k = 0; k < chunks.length; k++) {
          var web = chunks[k] && chunks[k].web;
          if (!web) continue;
          var url = safeHttpUrl(web.uri || web.url);
          var title = String(web.title || url || '').trim();
          if (title) sources.push({ title: title.slice(0, 80), source: 'Google Search', url: url });
        }
      }
    }
    return { text: textParts.join('\n').trim(), sources: sources, searchQueries: searchQueries };
  }

  function dedupeSources(list) {
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < list.length && out.length < 8; i++) {
      var s = list[i];
      if (!s || !s.title) continue;
      var k = (s.url || s.title).toLowerCase();
      if (seen[k]) continue;
      seen[k] = true;
      out.push({ title: String(s.title).slice(0, 80), source: String(s.source || '网络'), url: safeHttpUrl(s.url) });
    }
    return out;
  }

  // ==================== 免费公开地理与百科实时检索（支持跨域 CORS，超时快速跳过） ====================
  async function fetchJsonTimed(url, timeoutMs, extraHeaders) {
    var ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ac ? setTimeout(function () { ac.abort(); }, timeoutMs || 4000) : 0;
    try {
      var resp = await fetch(url, {
        method: 'GET',
        headers: Object.assign({ 'Accept': 'application/json' }, extraHeaders || {}),
        signal: ac ? ac.signal : undefined
      });
      if (!resp.ok) return null;
      return await resp.json();
    } catch (_e) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function searchWikipediaLang(lang, query, timeoutMs) {
    var q = String(query || '').trim();
    if (!q) return null;
    var searchUrl = 'https://' + lang + '.wikipedia.org/w/api.php?action=query&list=search&srsearch=' +
      encodeURIComponent(q) + '&srlimit=2&utf8=1&format=json&origin=*';
    var sJson = await fetchJsonTimed(searchUrl, timeoutMs);
    var hits = sJson && sJson.query && Array.isArray(sJson.query.search) ? sJson.query.search : [];
    if (!hits.length) return null;
    var titles = hits.map(function (h) { return h.title; }).filter(Boolean).slice(0, 2);
    var extUrl = 'https://' + lang + '.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&exchars=460&titles=' +
      encodeURIComponent(titles.join('|')) + '&utf8=1&format=json&origin=*';
    var eJson = await fetchJsonTimed(extUrl, timeoutMs);
    var pages = eJson && eJson.query && eJson.query.pages ? eJson.query.pages : {};
    var items = [];
    Object.keys(pages).forEach(function (pid) {
      var p = pages[pid];
      if (!p || !p.title || !p.extract) return;
      items.push({
        title: p.title,
        extract: String(p.extract).replace(/\s+/g, ' ').trim().slice(0, 420),
        url: 'https://' + lang + '.wikipedia.org/wiki/' + encodeURIComponent(String(p.title).replace(/ /g, '_')),
        source: lang === 'zh' ? '中文维基百科' : 'Wikipedia'
      });
    });
    return items.length ? items : null;
  }

  async function searchOsmNominatim(place, cityName, coName, timeoutMs) {
    var q = [place && place.name, cityName, coName].filter(Boolean).join(' ');
    var found = null;
    if (q) {
      var sUrl = 'https://nominatim.openstreetmap.org/search?format=jsonv2&extratags=1&namedetails=1&addressdetails=1&limit=2&accept-language=zh-CN,en&q=' +
        encodeURIComponent(q);
      var arr = await fetchJsonTimed(sUrl, timeoutMs);
      if (Array.isArray(arr) && arr.length) found = arr[0];
    }
    var lat = Number(place && place.lat), lon = Number(place && place.lon);
    if (!found && Number.isFinite(lat) && Number.isFinite(lon)) {
      var rUrl = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&extratags=1&namedetails=1&addressdetails=1&zoom=17&accept-language=zh-CN,en&lat=' +
        encodeURIComponent(lat.toFixed(6)) + '&lon=' + encodeURIComponent(lon.toFixed(6));
      var rev = await fetchJsonTimed(rUrl, timeoutMs);
      if (rev && rev.display_name) found = rev;
    }
    if (!found) return null;
    var extra = found.extratags || {};
    var details = [];
    if (found.display_name) details.push('地址：' + found.display_name);
    if (found.category || found.type) details.push('地理类别：' + [found.category, found.type].filter(Boolean).join('/'));
    if (found.namedetails && found.namedetails['name:en']) details.push('英文名：' + found.namedetails['name:en']);
    if (extra.height) details.push('建筑高度：' + extra.height);
    if (extra['building:levels']) details.push('楼层数：' + extra['building:levels']);
    if (extra.architecture || extra['building:architecture']) details.push('建筑风格：' + (extra.architecture || extra['building:architecture']));
    if (extra.operator || extra.brand) details.push('品牌/运营：' + (extra.operator || extra.brand));
    return {
      text: details.join('；'),
      source: {
        title: (found.name || (place && place.name) || 'OSM 地理信息') + ' (OpenStreetMap)',
        source: 'OSM 地理实况',
        url: found.osm_id ? ('https://www.openstreetmap.org/' + (found.osm_type || 'node') + '/' + found.osm_id) : ''
      }
    };
  }

  async function searchPlaceWebFacts(place, cityObj, countryObj, onProgress) {
    var locName = String((place && place.name) || '').trim();
    var cityName = String((cityObj && cityObj.name) || '').trim();
    var coName = String((countryObj && countryObj.name) || '').trim();
    if (!locName) return { factsText: '', sources: [] };
    if (typeof onProgress === 'function') {
      onProgress('1/2 正在联网检索「' + locName + '」的真实地理与建筑百科资料…');
    }

    var queryFull = [cityName, locName].filter(Boolean).join(' ');
    var tasks = [
      searchOsmNominatim(place, cityName, coName, 4000),
      searchWikipediaLang('zh', queryFull, 4000),
      searchWikipediaLang('en', [locName, cityName, coName].filter(Boolean).join(' '), 4000)
    ];

    var settled = await Promise.all(tasks.map(function (p) {
      return Promise.resolve(p).catch(function () { return null; });
    }));

    var blocks = [];
    var sources = [];
    var osm = settled[0];
    if (osm && osm.text) {
      blocks.push('[OpenStreetMap 地理与建筑属性] ' + osm.text);
      if (osm.source) sources.push(osm.source);
    }
    var wikiZh = settled[1];
    if (Array.isArray(wikiZh)) {
      wikiZh.forEach(function (w) {
        blocks.push('[中文维基百科 · ' + w.title + '] ' + w.extract);
        sources.push({ title: w.title, source: w.source, url: w.url });
      });
    }
    var wikiEn = settled[2];
    if (Array.isArray(wikiEn)) {
      wikiEn.forEach(function (w) {
        blocks.push('[English Wikipedia · ' + w.title + '] ' + w.extract);
        sources.push({ title: w.title, source: w.source, url: w.url });
      });
    }
    return {
      factsText: blocks.join('\n'),
      sources: dedupeSources(sources)
    };
  }

  // ==================== 实景多图参考规范化与角色分工指令 ====================
  function normalizeRefImages(opts) {
    var rawList = [];
    if (opts && Array.isArray(opts.refImages)) {
      rawList = opts.refImages;
    } else if (opts && opts.refImage) {
      rawList = [{ dataUrl: opts.refImage, role: opts.mode === 'night' ? 'night_lock' : 'appearance', label: '参考图', source: 'reference' }];
    }
    var out = [];
    for (var i = 0; i < rawList.length && out.length < 3; i++) {
      var item = rawList[i];
      if (!item) continue;
      if (typeof item === 'string') {
        if (/^data:image\//i.test(item)) out.push({ dataUrl: item, role: 'appearance', label: '参考图', source: 'reference' });
        continue;
      }
      if (item.selected === false) continue;
      var dUrl = String(item.dataUrl || '').trim();
      if (!/^data:image\//i.test(dUrl)) continue;
      out.push({
        id: item.id || ('ref_' + i),
        kind: item.kind || 'real_photo',
        role: item.role || (item.kind === 'satellite' ? 'layout' : 'appearance'),
        label: String(item.label || '实景参考图'),
        source: String(item.source || 'reference'),
        dataUrl: dUrl
      });
    }
    return out;
  }

  function buildImageRoleGuide(refImages, mode, renderStyle) {
    if (!refImages || !refImages.length) return '';
    if (mode === 'night') {
      return 'Exact same camera angle, exact same building layout and pixel-locked geometry as Reference Image 1. Transform ONLY lighting and time-of-day into a realistic night scene.';
    }
    var lines = ['STRICT REAL-WORLD VISUAL GROUNDING INSTRUCTIONS (follow attached reference images faithfully):'];
    for (var i = 0; i < refImages.length; i++) {
      var r = refImages[i];
      var idx = i + 1;
      if (r.role === 'layout' || r.kind === 'satellite') {
        lines.push('Reference Image ' + idx + ' (Top-down Satellite Orthophoto): Use ONLY to lock the authentic spatial layout — exact road intersections, building footprints, roof shapes/colors, courtyard/park greenery, water bodies, and neighboring street density centered at this coordinate. Do NOT output a flat top-down map; project this exact layout into the target camera angle.');
      } else {
        lines.push('Reference Image ' + idx + ' (Real-World Photograph — ' + r.label + '): Use to strictly match the authentic architectural facade, materials, real colors, roof silhouette, window rhythm, trees, and local street atmosphere. Do NOT invent unrelated fantasy or futuristic skyscrapers.');
      }
    }
    if (renderStyle === 'photoreal_street') {
      lines.push('Target camera & look: Authentic photorealistic real-world architectural / street-level or low-altitude drone photograph taken with a 35mm full-frame camera, natural realistic daylight, true-to-life local neighborhood materials and scale, indistinguishable from an actual photo of this place, zero watermark, zero UI labels.');
    } else {
      lines.push('Target camera & look: Faithful 45-degree elevated 2.5D architectural aerial photograph (NOT a toy diorama, NOT glossy miniature plastic). Preserve the real-world building proportions, facade colors, surrounding roads, and authentic urban/town character shown in the references, crisp daylight, zero text overlays, zero watermark, 16:9 wide angle.');
    }
    return lines.join('\n');
  }

  // ==================== 文本模型看图 + 联网搜索编写高保真实景提示词 ====================
  function buildTextModelMessages(opts, webFactsText, customSystemPrompt, refImages) {
    var place = opts.place || {};
    var cityName = (opts.cityObj && opts.cityObj.name) || '';
    var coName = (opts.countryObj && opts.countryObj.name) || '';
    var mode = opts.mode === 'night' ? 'night' : 'day';
    var renderStyle = opts.renderStyle === 'photoreal_street' ? 'photoreal_street' : 'faithful_25d';
    var locFull = [coName, cityName, place.zone, place.name].filter(Boolean).join(' / ');
    var lat = Number(place.lat), lon = Number(place.lon);
    var coordStr = (Number.isFinite(lat) && Number.isFinite(lon)) ? (lat.toFixed(5) + ', ' + lon.toFixed(5)) : '未提供';
    var refs = Array.isArray(refImages) ? refImages : [];

    var styleRule = renderStyle === 'photoreal_street'
      ? '3. Style requirements: authentic photorealistic real-world photograph (35mm documentary architectural / street-level or low-altitude drone photo), true-to-life neighborhood scale, authentic weathered/real building materials, natural daylight atmosphere, 16:9 wide angle, zero watermarks, zero UI overlays, no garbled signage.'
      : '3. Style requirements: faithful photorealistic 2.5D elevated 45-degree aerial architectural photography (NOT a plastic toy miniature, NOT invented luxury fantasy). Accurately reconstruct the real building geometry, facade materials, roof shapes, surrounding streets, greenery, and local character, 16:9 wide angle, zero text overlays, zero watermarks.';

    var sysLines = [
      'You are an architectural researcher, visual analyst, and real-world scene prompt engineer.',
      'Your job: inspect any attached real-world reference images (satellite orthophoto for exact street/building layout; ground/aerial photos for true architectural facade and atmosphere), combine them with web search and retrieved real-world facts, and craft ONE ultra-faithful English image-generation prompt so the output closely matches actual photographs of this exact location.',
      'Strict rules:',
      '1. Prioritize observable reality from the attached satellite image and real photos: exact building massing, roof color/shape, facade materials, road intersections, parking/plazas, trees, rivers, and surrounding ordinary residential/commercial context.',
      '2. Stay completely faithful to real-world scale and socioeconomic character (if it is an ordinary Chinese town street, park, school, or mid-rise neighborhood, depict it authentically instead of turning it into luxury skyscrapers).',
      styleRule,
      mode === 'night'
        ? '4. NIGHT MODE: Begin with "Exact same camera angle, exact same building layout and pixel-locked geometry as the reference image," and describe realistic night illumination specific to this venue (natural warm streetlamps, illuminated windows, realistic facade lighting, deep night sky).'
        : '4. DAY MODE: Natural clear daylight sunlight, realistic ambient shadows, true-to-life material textures and colors.',
      '5. Output EXACTLY two labeled lines and nothing else (no markdown fences, no commentary):',
      'RESEARCH_ZH: <用1-2句简明中文总结从实景图与联网资料确认的该地点真实建筑外观与周边格局>',
      'PROMPT_EN: <单段高质量英文生图提示词，90-180词，禁止出现中文或多余标签>'
    ];
    if (customSystemPrompt) {
      sysLines.push('Additional user rules:\n' + customSystemPrompt);
    }

    var userLines = [
      '目标地点名称：' + String(place.name || '未知地点'),
      '所属位置：' + (locFull || '未提供'),
      '地理坐标（纬度, 经度）：' + coordStr,
      '期望出图风格：' + (renderStyle === 'photoreal_street' ? '高拟真写实实拍照片（街景/低空实拍）' : '忠实实景 2.5D 高空写实航拍（去玩具化）')
    ];
    if (place.summary) userLines.push('地图已有简介：' + String(place.summary));
    if (refs.length) {
      userLines.push('已附带 ' + refs.length + ' 张真实视觉参考图，请仔细观察图中真实格局与建筑外观：\n' + refs.map(function (r, idx) {
        return '- 图' + (idx + 1) + '：' + r.label + '（来源：' + r.source + '，职责：' + (r.role === 'layout' ? '锁定真实道路/建筑/绿地空间布局' : '锁定真实建筑外立面/材质/色彩与街景氛围') + '）';
      }).join('\n'));
    }
    if (mode === 'night' && opts.dayPrompt) {
      userLines.push('已生成的日图提示词参考（夜景必须严格保持相同机位与建筑布局）：\n' + String(opts.dayPrompt));
    }
    if (webFactsText) {
      userLines.push('已提前检索到的公开地理/百科参考资料：\n' + webFactsText);
    } else if (!refs.length) {
      userLines.push('公开百科检索未命中直接词条，请优先调用你的联网搜索能力查询该地点真实建筑外观与环境，再编写提示词。');
    }
    userLines.push('请现在按规定格式输出 RESEARCH_ZH 与 PROMPT_EN。');

    var usrText = userLines.join('\n\n');
    var userContent = usrText;
    if (refs.length) {
      userContent = [{ type: 'text', text: usrText }].concat(refs.map(function (r) {
        return { type: 'image_url', image_url: { url: r.dataUrl } };
      }));
    }

    return [
      { role: 'system', content: sysLines.join('\n') },
      { role: 'user', content: userContent }
    ];
  }

  function parsePromptResearchOutput(rawText) {
    var cleaned = String(rawText || '')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/^```(?:json|text|markdown)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    if (!cleaned) return { researchNote: '', prompt: '' };

    // 兼容部分模型输出 JSON
    if (cleaned[0] === '{' && cleaned[cleaned.length - 1] === '}') {
      try {
        var obj = JSON.parse(cleaned);
        var jp = String(obj.PROMPT_EN || obj.prompt_en || obj.prompt || '').trim();
        var jn = String(obj.RESEARCH_ZH || obj.research_zh || obj.research || obj.notes || '').trim();
        if (jp) return { researchNote: jn, prompt: jp };
      } catch (_eJ) {}
    }

    var researchNote = '';
    var prompt = '';
    var mRes = cleaned.match(/RESEARCH_ZH\s*[:：]\s*([\s\S]*?)(?=\n\s*PROMPT_EN\s*[:：]|$)/i);
    if (mRes) researchNote = mRes[1].replace(/\s+/g, ' ').trim();
    var mPr = cleaned.match(/PROMPT_EN\s*[:：]\s*([\s\S]+)$/i);
    if (mPr) {
      prompt = mPr[1].replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim();
    } else {
      // 兜底：去掉 RESEARCH_ZH 行后剩余作为提示词
      prompt = cleaned
        .replace(/RESEARCH_ZH\s*[:：][^\n]*/gi, '')
        .replace(/\r?\n+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }
    prompt = prompt.replace(/^["'`]+|["'`]+$/g, '').trim();
    return { researchNote: researchNote, prompt: prompt };
  }

  function stripImagesFromMessages(messages) {
    return (Array.isArray(messages) ? messages : []).map(function (m) {
      if (!m || !Array.isArray(m.content)) return m;
      var txt = m.content.filter(function (p) { return p && p.type === 'text' && p.text; }).map(function (p) { return p.text; }).join('\n');
      return { role: m.role, content: txt };
    });
  }

  function buildGeminiPartsFromMessage(msg) {
    var content = msg ? msg.content : '';
    if (typeof content === 'string') return [{ text: content }];
    if (!Array.isArray(content)) return [{ text: String(content || '') }];
    var parts = [];
    for (var i = 0; i < content.length; i++) {
      var item = content[i];
      if (!item) continue;
      if (item.type === 'text' && item.text) {
        parts.push({ text: String(item.text) });
      } else if (item.type === 'image_url' && item.image_url && item.image_url.url) {
        var parsed = parseDataUrlParts(item.image_url.url);
        if (parsed) parts.push({ inline_data: { mime_type: parsed.mimeType, data: parsed.data } });
      }
    }
    return parts.length ? parts : [{ text: '' }];
  }

  async function callTextModelDirect(t, messages, tryNativeSearch, timeoutMs) {
    var ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ac ? setTimeout(function () { ac.abort(); }, timeoutMs) : 0;
    try {
      if (t.protocol === 'gemini_native') {
        var gEndpoint = buildGeminiEndpoint(t.baseUrl, t.model);
        var gUrl = gEndpoint + (gEndpoint.indexOf('?') >= 0 ? '&' : '?') + 'key=' + encodeURIComponent(t.apiKey);
        var sysText = messages[0] && messages[0].role === 'system' ? messages[0].content : '';
        var usrParts = buildGeminiPartsFromMessage(messages[messages.length - 1]);
        var gBody = {
          contents: [{ role: 'user', parts: usrParts }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 1024 }
        };
        if (sysText) gBody.systemInstruction = { parts: [{ text: sysText }] };
        if (tryNativeSearch) gBody.tools = [{ google_search: {} }];

        var gResp = await fetch(gUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': t.apiKey },
          body: JSON.stringify(gBody),
          signal: ac ? ac.signal : undefined
        });
        var gText = await gResp.text();
        if (!gResp.ok) {
          var gErr = new Error('文本模型 (Gemini原生) HTTP ' + gResp.status + '：' + stripQueryKey(gText.slice(0, 180)));
          gErr.httpStatus = gResp.status;
          throw gErr;
        }
        var gJson = JSON.parse(gText);
        return extractTextFromGeminiNative(gJson);
      }

      // OpenAI Chat 兼容协议
      var cUrls = buildOpenAiCandidates(t.baseUrl, '/chat/completions');
      var cBody = {
        model: t.model,
        messages: messages,
        temperature: 0.4,
        max_tokens: 1024,
        stream: false
      };
      if (tryNativeSearch && !NATIVE_SEARCH_MODEL_RE.test(t.model)) {
        cBody.web_search_options = { search_context_size: 'medium' };
      }

      var lastErr = null;
      for (var i = 0; i < cUrls.length; i++) {
        var cResp = await fetch(cUrls[i], {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + t.apiKey
          },
          body: JSON.stringify(cBody),
          signal: ac ? ac.signal : undefined
        });
        var cText = await cResp.text();
        if (!cResp.ok) {
          var err = new Error('文本模型 (Chat兼容) HTTP ' + cResp.status + '：' + cText.slice(0, 180));
          err.httpStatus = cResp.status;
          lastErr = err;
          if (cResp.status === 404 && i + 1 < cUrls.length) continue;
          throw err;
        }
        var cJson = extractSseOrJson(cText);
        return extractTextFromOpenAIChat(cJson);
      }
      throw lastErr || new Error('调用文本模型失败');
    } catch (err) {
      if (err && err.name === 'AbortError') throw new Error('文本模型响应超时（超过 ' + (t.timeoutSec || 90) + ' 秒）');
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function callTextModelViaStProxy(t, messages, tryNativeSearch, timeoutMs) {
    var payload = {
      protocol: t.protocol,
      baseUrl: t.protocol === 'gemini_native' ? normalizeGeminiBase(t.baseUrl) : normalizeOpenAiBase(t.baseUrl),
      apiKey: t.apiKey,
      model: t.model,
      messages: messages,
      enableWebSearch: Boolean(tryNativeSearch),
      temperature: 0.4,
      maxTokens: 1024
    };
    var raw = await callHostRpc('text_llm_st_proxy', payload, timeoutMs);
    var json = typeof raw === 'string' ? extractSseOrJson(raw) : raw;
    // SillyTavern /api/backends/chat-completions/generate 统一返回 OpenAI 风格 choices 或 Gemini 原生 candidates
    if (json && Array.isArray(json.candidates)) return extractTextFromGeminiNative(json);
    return extractTextFromOpenAIChat(json);
  }

  async function researchAndBuildPrompt(opts) {
    opts = opts || {};
    var cfg = opts.config ? mergeConfig(opts.config) : getConfig();
    var t = cfg.textModel || DEFAULT_CONFIG.textModel;
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;

    if (!t.baseUrl) throw new Error('请先在「生图与编词配置 → 文本模型」填写文本模型 Base URL');
    if (!t.apiKey) throw new Error('请先在「生图与编词配置 → 文本模型」填写文本模型 API Key');
    if (!t.model) throw new Error('请先在「生图与编词配置 → 文本模型」选择或拉取文本模型');

    var mode = t.webSearchMode || 'auto';
    var wantPublicSearch = (mode === 'auto' || mode === 'public_only');
    var wantNativeSearch = (mode === 'auto' || mode === 'model_native');
    var timeoutMs = (t.timeoutSec || 90) * 1000;
    var refImages = normalizeRefImages(opts);

    var webData = { factsText: '', sources: [] };
    if (wantPublicSearch) {
      webData = await searchPlaceWebFacts(opts.place, opts.cityObj, opts.countryObj, onProgress);
    }

    var placeName = (opts.place && opts.place.name) || '目标地点';
    if (onProgress) {
      onProgress(
        '1/2 文本模型（' + t.model + '）正在' +
        (refImages.length ? ('结合 ' + refImages.length + ' 张实景参考图') : '') +
        (wantNativeSearch ? '联网考据并' : (webData.factsText ? '结合已检索资料' : '')) +
        '为「' + placeName + '」编写高保真提示词…'
      );
    }

    var messages = buildTextModelMessages(opts, webData.factsText, t.customSystemPrompt, refImages);
    var runner = t.useStProxy ? callTextModelViaStProxy : callTextModelDirect;

    var llmRes = null;
    var usedNativeSearch = false;
    var nativeSearchFallback = false;
    var usedVision = refImages.length > 0;
    var visionFallback = false;

    async function runWithVisionFallback(msgs, nativeSearch) {
      try {
        return await runner(t, msgs, nativeSearch, timeoutMs);
      } catch (err) {
        if (!usedVision) throw err;
        var st = err && err.httpStatus;
        var em = String((err && err.message) || err);
        var isVisionUnsupported = st === 400 || st === 422 || /image_url|vision|multimodal|content.*string|unsupported.*image/i.test(em);
        if (!isVisionUnsupported) throw err;
        usedVision = false;
        visionFallback = true;
        if (onProgress) onProgress('1/2 当前文本模型不支持看图，已自动切纯文本考据重试（实景参考图仍会直接传给生图模型）…');
        return await runner(t, stripImagesFromMessages(msgs), nativeSearch, timeoutMs);
      }
    }

    if (wantNativeSearch) {
      try {
        llmRes = await runWithVisionFallback(messages, true);
        usedNativeSearch = true;
      } catch (err) {
        var st = err && err.httpStatus;
        var em = String((err && err.message) || err);
        var isParamUnsupported = st === 400 || st === 422 || st === 501 || /HTTP (400|422|501)|unsupported|unknown parameter|invalid.*tool|google_search|web_search/i.test(em);
        if (!isParamUnsupported) throw err;
        nativeSearchFallback = true;
        if (onProgress) {
          onProgress('1/2 当前文本模型接口不支持原生联网参数，已自动改用标准模式' + (webData.factsText ? '（保留公开检索资料）' : '') + '重试…');
        }
        llmRes = await runWithVisionFallback(usedVision ? messages : stripImagesFromMessages(messages), false);
      }
    } else {
      llmRes = await runWithVisionFallback(messages, false);
    }

    var parsed = parsePromptResearchOutput(llmRes && llmRes.text);
    if (!parsed.prompt || parsed.prompt.length < 16) {
      throw new Error('文本模型返回的提示词内容为空或过短，请更换文本模型后重试');
    }

    var allSources = dedupeSources([].concat(
      (llmRes && Array.isArray(llmRes.sources)) ? llmRes.sources : [],
      webData.sources || []
    ));

    return {
      prompt: parsed.prompt,
      researchNote: parsed.researchNote,
      sources: allSources,
      searchQueries: (llmRes && Array.isArray(llmRes.searchQueries)) ? llmRes.searchQueries : [],
      usedNativeSearch: usedNativeSearch,
      nativeSearchFallback: nativeSearchFallback,
      usedVision: usedVision,
      visionFallback: visionFallback,
      refCount: refImages.length,
      usedPublicSearch: Boolean(webData.factsText),
      model: t.model
    };
  }

  // 纯载荷构造器（供 Banana 实际发请求与离线单测共同验证多图参考结构）
  function buildBananaRequestBody(opts, cfg) {
    cfg = cfg ? mergeConfig(cfg) : getConfig();
    var b = cfg.banana;
    var model = b.model || 'gemini-3-pro-image-preview';
    var basePrompt = String((opts && opts.prompt) || '').trim();
    var mode = (opts && opts.mode === 'night') ? 'night' : 'day';
    var renderStyle = (opts && opts.renderStyle) || cfg.renderStyle || 'faithful_25d';
    var refImages = normalizeRefImages(opts);
    var guide = (mode !== 'night' && refImages.length) ? buildImageRoleGuide(refImages, mode, renderStyle) : '';
    var fullPrompt = guide ? (guide + '\n\nSCENE PROMPT:\n' + basePrompt) : basePrompt;
    var sizeInfo = computePixelSize(b.aspectRatio, b.imageSize);

    if (b.protocol === 'gemini_native') {
      var parts = [{ text: fullPrompt }];
      for (var i = 0; i < refImages.length; i++) {
        var rp = parseDataUrlParts(refImages[i].dataUrl);
        if (rp) parts.push({ inline_data: { mime_type: rp.mimeType, data: rp.data } });
      }
      return {
        protocol: 'gemini_native',
        refCount: refImages.length,
        sizeInfo: sizeInfo,
        body: {
          contents: [{ role: 'user', parts: parts }],
          generationConfig: {
            responseModalities: ['TEXT', 'IMAGE'],
            imageConfig: { aspectRatio: b.aspectRatio, imageSize: b.imageSize }
          }
        }
      };
    }

    if (b.protocol === 'openai_images') {
      return {
        protocol: 'openai_images',
        refCount: 0,
        ignoredRefCount: refImages.length,
        sizeInfo: sizeInfo,
        body: {
          model: model,
          prompt: basePrompt,
          n: 1,
          size: sizeInfo.str,
          response_format: 'b64_json'
        }
      };
    }

    var userContent = [{ type: 'text', text: fullPrompt }];
    for (var j = 0; j < refImages.length; j++) {
      userContent.push({ type: 'image_url', image_url: { url: refImages[j].dataUrl } });
    }
    return {
      protocol: 'openai_chat',
      refCount: refImages.length,
      sizeInfo: sizeInfo,
      body: {
        model: model,
        messages: [{ role: 'user', content: userContent }],
        size: sizeInfo.str,
        stream: false
      }
    };
  }

  // ==================== Banana 独立接口执行器（3 协议 + 多图参考 + 可选酒馆代理） ====================
  async function generateViaBanana(opts, cfg, onProgress) {
    var b = cfg.banana;
    if (!b.baseUrl) throw new Error('请先在「生图与编词配置」填写 Banana API 地址（Base URL）');
    if (!b.apiKey) throw new Error('请先在「生图与编词配置」填写 Banana API Key');
    var base = b.baseUrl.replace(/\/+$/, '');
    var model = b.model || 'gemini-3-pro-image-preview';
    var prompt = String(opts.prompt || '').trim();
    if (!prompt) throw new Error('提示词不能为空');
    var reqSpec = buildBananaRequestBody(opts, cfg);
    var sizeInfo = reqSpec.sizeInfo;
    var timeoutMs = (b.timeoutSec || 120) * 1000;

    if (typeof onProgress === 'function') {
      var refTag = reqSpec.refCount > 0 ? (' · 附 ' + reqSpec.refCount + ' 张实景参考图') : '';
      onProgress('正在连接 Banana（' + model + ' · ' + b.imageSize + ' ' + b.aspectRatio + refTag + '）...');
    }

    var ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ac ? setTimeout(function () { ac.abort(); }, timeoutMs) : 0;

    try {
      // 协议 1：Google Gemini 原生 :generateContent（原生支持多图 inline_data）
      if (b.protocol === 'gemini_native') {
        var endpoint = buildGeminiEndpoint(base, model);
        var gUrl = endpoint + (endpoint.indexOf('?') >= 0 ? '&' : '?') + 'key=' + encodeURIComponent(b.apiKey);
        var gResp = await fetch(gUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': b.apiKey },
          body: JSON.stringify(reqSpec.body),
          signal: ac ? ac.signal : undefined
        });
        var gText = await gResp.text();
        if (!gResp.ok) throw new Error('Banana (Gemini原生) HTTP ' + gResp.status + '：' + stripQueryKey(gText.slice(0, 180)));
        var gJson = JSON.parse(gText);
        var gImg = extractImageFromGeminiNative(gJson);
        if (!gImg) throw new Error('Gemini 响应未返回图片数据（请确认所选模型支持图像输出）');
        return await ensureDataUrl(gImg);
      }

      // 协议 2：OpenAI Images 标准 /v1/images/generations
      if (b.protocol === 'openai_images') {
        var imgUrls = buildOpenAiCandidates(base, '/images/generations');
        var iResp = await fetch(imgUrls[0], {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + b.apiKey },
          body: JSON.stringify(reqSpec.body),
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

      // 协议 3（默认）：OpenAI Chat 兼容 /chat/completions（原生支持多张 image_url）
      var cBody = reqSpec.body;
      var cJson;
      if (b.useStProxy) {
        if (typeof onProgress === 'function') onProgress('正在通过酒馆后端代理调用 Banana（' + model + '）...');
        var proxyRes = await callHostRpc('banana_st_proxy', {
          baseUrl: normalizeOpenAiBase(base),
          apiKey: b.apiKey,
          model: model,
          messages: cBody.messages,
          size: sizeInfo.str
        }, timeoutMs);
        cJson = (typeof proxyRes === 'string') ? extractSseOrJson(proxyRes) : proxyRes;
      } else {
        var chatUrls = buildOpenAiCandidates(base, '/chat/completions');
        var cResp = await fetch(chatUrls[0], {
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

  // ==================== 统一连通测试（Banana / 智绘姬 / 文本模型） ====================
  async function testEndpointConnection(ep, label, target) {
    if (!ep.baseUrl) return { ok: false, msg: '请先填写 ' + label + ' API 地址（Base URL）' };
    if (!ep.apiKey) return { ok: false, msg: '请先填写 ' + label + ' API Key' };
    if (ep.useStProxy) {
      try {
        var fetched = await fetchModels(target, target === 'textModel' ? { textModel: ep } : { banana: ep });
        return {
          ok: true,
          msg: '酒馆后端代理连通正常，拉取到 ' + fetched.total + ' 个模型（当前所选：' + (ep.model || '未选') + '）',
          models: fetched.models
        };
      } catch (eP) {
        var hostProbe = await probeZhihuiji();
        if (!hostProbe || !hostProbe.inHost) {
          return { ok: false, msg: '未处于 SillyTavern 宿主中，无法使用酒馆后端代理（请关闭代理改用直连）' };
        }
        return { ok: false, msg: '酒馆代理连通失败：' + ((eP && eP.message) || eP) };
      }
    }
    try {
      var res = await fetchModels(target, target === 'textModel' ? { textModel: ep } : { banana: ep });
      return {
        ok: true,
        msg: label + ' 接口连通正常，已发现 ' + res.total + ' 个可用模型（当前模型：' + (ep.model || '未选') + '）',
        models: res.models
      };
    } catch (err) {
      var msg = String((err && err.message) || err);
      if (/HTTP 401|HTTP 403/i.test(msg)) {
        return { ok: false, msg: 'API Key 鉴权未通过（' + msg + '）' };
      }
      if (/HTTP 404|HTTP 405|为空/i.test(msg)) {
        return { ok: true, msg: '服务可达（/models 返回：' + msg + '；部分中转不开放列表接口，可直接手填模型名使用）' };
      }
      return { ok: false, msg: '连接失败：' + msg };
    }
  }

  async function testConnection(overrideCfg, targetTab) {
    var cfg = overrideCfg ? mergeConfig(overrideCfg) : getConfig();
    if (targetTab === 'textModel') {
      return await testEndpointConnection(cfg.textModel, '文本模型', 'textModel');
    }
    var prov = (targetTab === 'banana' || targetTab === 'zhihuiji') ? targetTab : cfg.provider;
    if (prov === 'zhihuiji') {
      var probe = await probeZhihuiji();
      if (probe.available && probe.enabled && !probe.issue) {
        return { ok: true, msg: '智绘姬 (st-chatu8) 已就绪（当前生图后端：' + (probe.mode || '默认') + '）', detail: probe };
      }
      return { ok: false, msg: '智绘姬未就绪：' + (probe.issue || '未检测到已启用的 st-chatu8 扩展'), detail: probe };
    }
    return await testEndpointConnection(cfg.banana, 'Banana', 'banana');
  }

  async function hostFetchImage(url) {
    try {
      var res = await callHostRpc('fetch_public_image', { url: String(url || '') }, 7000);
      return (res && res.dataUrl) ? String(res.dataUrl) : '';
    } catch (_e) {
      return '';
    }
  }

  async function hostFetchJson(url, timeoutMs) {
    var ms = Number(timeoutMs) || 6500;
    var res = await callHostRpc('fetch_public_json', { url: String(url || ''), timeoutMs: ms }, ms + 1000);
    return (res && res.data !== undefined) ? res.data : null;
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

  // ==================== 两段式出图总管：实景参考看图编词 → 多图锚定生图 ====================
  async function generateWithPipeline(opts) {
    opts = opts || {};
    var cfg = opts.config ? mergeConfig(opts.config) : getConfig();
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;
    var onPromptReady = typeof opts.onPromptReady === 'function' ? opts.onPromptReady : null;
    var finalPrompt = String(opts.prompt || '').trim();
    var renderStyle = opts.renderStyle || cfg.renderStyle || 'faithful_25d';
    var refImages = normalizeRefImages(opts);
    var research = null;

    var shouldUseTextModel = Boolean(cfg.textModel && cfg.textModel.enabled && !opts.skipTextModel);
    if (shouldUseTextModel) {
      research = await researchAndBuildPrompt({
        place: opts.place,
        cityObj: opts.cityObj,
        countryObj: opts.countryObj,
        mode: opts.mode || 'day',
        renderStyle: renderStyle,
        dayPrompt: opts.dayPrompt || '',
        refImages: refImages,
        config: cfg,
        onProgress: onProgress
      });
      finalPrompt = research.prompt;
      if (onPromptReady) {
        try { onPromptReady(research); } catch (_eCb) {}
      }
      if (onProgress) {
        onProgress(
          '2/2 提示词已由文本模型（' + research.model + '）编写完成，正在交给 ' +
          (cfg.provider === 'zhihuiji' ? '智绘姬' : ('Banana（' + cfg.banana.model + '）')) + ' 生图…'
        );
      }
    }

    var dataUrl = await generate({
      prompt: finalPrompt,
      refImage: opts.refImage || '',
      refImages: refImages,
      mode: opts.mode || 'day',
      renderStyle: renderStyle,
      config: cfg,
      onProgress: function (msg) {
        if (onProgress) onProgress((shouldUseTextModel ? '2/2 ' : '') + String(msg || '正在生图…'));
      }
    });

    return {
      imageData: dataUrl,
      prompt: finalPrompt,
      research: research,
      refCount: refImages.length,
      renderStyle: renderStyle,
      provider: cfg.provider,
      imageModel: cfg.provider === 'banana' ? cfg.banana.model : 'st-chatu8',
      textModel: research ? research.model : ''
    };
  }

  function buildDefaultPrompts(place, cityObj, countryObj, renderStyle) {
    var locName = (place && place.name) || 'Landmark';
    var cityName = (cityObj && cityObj.name) || (place && place.zone) || '';
    var coName = (countryObj && countryObj.name) || '';
    var locFull = [locName, cityName, coName].filter(Boolean).join(', ');
    var dayPrompt = renderStyle === 'photoreal_street'
      ? 'Authentic photorealistic real-world photograph of ' + locFull + ', 35mm documentary architectural and street-level view, true-to-life local buildings, natural materials, real road geometry, trees and neighborhood atmosphere, natural daylight, zero text overlays, zero watermark, 16:9 wide angle'
      : 'Faithful 45-degree elevated 2.5D architectural aerial photograph of ' + locFull + ', strictly matching real-world building footprints, roof shapes, authentic facade materials, surrounding roads and greenery, natural crisp daylight, NOT a plastic toy miniature, zero text labels, zero watermark, 16:9 wide angle';
    var nightPrompt =
      'Exact same camera angle, exact same building layout and pixel-locked geometry as the reference image, transform into realistic night photography of ' + locFull +
      ', authentic warm streetlamps, illuminated building windows, natural evening sky, sharp details, zero text labels, zero watermark, 16:9 wide angle';
    return { day: dayPrompt, night: nightPrompt };
  }

  window.__SHN_EARTH_IMG_GEN__ = {
    version: '1.2.0',
    DEFAULT_CONFIG: deepClone(DEFAULT_CONFIG),
    getConfig: getConfig,
    setConfig: setConfig,
    isTextModelConfigured: isTextModelConfigured,
    normalizeRefImages: normalizeRefImages,
    buildImageRoleGuide: buildImageRoleGuide,
    buildBananaRequestBody: buildBananaRequestBody,
    hostFetchImage: hostFetchImage,
    hostFetchJson: hostFetchJson,
    fetchModels: fetchModels,
    probeZhihuiji: probeZhihuiji,
    testConnection: testConnection,
    searchPlaceWebFacts: searchPlaceWebFacts,
    researchAndBuildPrompt: researchAndBuildPrompt,
    generate: generate,
    generateWithPipeline: generateWithPipeline,
    buildDefaultPrompts: buildDefaultPrompts,
    getCachedScene: getCachedScene,
    saveCachedScene: saveCachedScene,
    clearCachedScene: clearCachedScene,
    listCachedSceneIds: listCachedSceneIds
  };
})();
