// Earth-map/index.js — 万界神豪 · 都市地图 v1.0.0 独立全屏云端脚本
// 仓库：https://github.com/yizichen123/Earth-map （Tag: v1.0.0）
// 双镜像云链：
//   https://gcore.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.0/index.js
//   https://testingcf.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.0/index.js
(function () {
  'use strict';

  var VERSION = 'v1.0.0';
  var MODULE_NAME = '都市地图';
  var OVERLAY_ID = 'shn-earth-map-fullscreen-overlay';
  var TOAST_ID = 'shn-earth-map-host-toast';
  var DEFAULT_MIRRORS = [
    'https://gcore.jsdelivr.net/gh/yizichen123/Earth-map@' + VERSION + '/',
    'https://testingcf.jsdelivr.net/gh/yizichen123/Earth-map@' + VERSION + '/'
  ];

  // 从当前加载脚本的 URL 自动识别优先镜像（同时兼容 ES Module import()、经典 script 与本地调试）
  var activeMirrors = DEFAULT_MIRRORS.slice();
  try {
    var metaUrl = '';
    if (document.currentScript && document.currentScript.src) metaUrl = document.currentScript.src;
    if (!metaUrl) {
      var stStr = String((new Error()).stack || '');
      var mUrl = stStr.match(/https?:\/\/[^\s)"']+?\/index\.js(?=[?#:\s)"']|$)/i);
      if (mUrl && mUrl[0]) metaUrl = mUrl[0];
    }
    if (metaUrl) {
      var base = metaUrl.replace(/[^/]*([?#].*)?$/, '');
      if (base && activeMirrors.indexOf(base) === -1) activeMirrors.unshift(base);
      else if (base && activeMirrors.indexOf(base) > 0) {
        activeMirrors = [base].concat(activeMirrors.filter(function (u) { return u !== base; }));
      }
    }
  } catch (_eBase) {}

  function resolveHostWindow() {
    var cur = window;
    try {
      for (var i = 0; i < 8; i++) {
        if (!cur.parent || cur.parent === cur) break;
        try {
          if (cur.parent.document && cur.parent.document.body) cur = cur.parent;
          else break;
        } catch (_sec) { break; }
      }
    } catch (_e) {}
    return cur;
  }

  var hostWin = resolveHostWindow();
  var hostDoc = hostWin.document;

  // 若热重载旧实例，先干净销毁避免重复事件监听与幽灵遮罩
  try {
    if (hostWin.__SHN_EARTH_MAP__ && typeof hostWin.__SHN_EARTH_MAP__.destroy === 'function') {
      hostWin.__SHN_EARTH_MAP__.destroy();
    }
  } catch (_eOld) {}

  var rt = {
    isOpen: false,
    usedNativeFs: false,
    overlayEl: null,
    iframeEl: null,
    loadingEl: null,
    frameReady: false,
    htmlLoaded: false,
    loadingPromise: null,
    pendingPayload: null,
    lastFillFn: null,
    scanTimer: 0,
    destroyed: false
  };

  function showHostToast(msg) {
    try {
      var el = hostDoc.getElementById(TOAST_ID);
      if (!el) {
        el = hostDoc.createElement('div');
        el.id = TOAST_ID;
        el.style.cssText =
          'position:fixed;left:50%;bottom:88px;transform:translateX(-50%);z-index:2147483050;' +
          'padding:9px 18px;border-radius:999px;font-size:13px;font-weight:700;' +
          'background:rgba(12,17,26,0.94);color:#f2cf84;border:1px solid rgba(230,194,120,0.62);' +
          'box-shadow:0 10px 28px rgba(0,0,0,0.55);pointer-events:none;transition:opacity 0.25s ease;' +
          'font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif;max-width:90vw;text-align:center;';
        hostDoc.body.appendChild(el);
      }
      el.textContent = msg;
      el.style.opacity = '1';
      clearTimeout(el._hideT);
      el._hideT = setTimeout(function () { el.style.opacity = '0'; }, 3200);
    } catch (_eT) {}
  }

  function fillTavernInputFallback(text) {
    var clean = String(text || '').trim();
    if (!clean) return false;
    try {
      var ta = hostDoc.querySelector('#send_textarea');
      if (ta) {
        var prev = String(ta.value || '').trim();
        ta.value = prev ? (prev + '\n' + clean) : clean;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.dispatchEvent(new Event('change', { bubbles: true }));
        try { ta.focus(); } catch (_ef) {}
        return true;
      }
    } catch (_e1) {}
    try {
      var th = hostWin.TavernHelper || window.TavernHelper;
      if (th && typeof th.triggerSlash === 'function') {
        th.triggerSlash('/setinput ' + clean.replace(/\|/g, '｜'));
        return true;
      }
    } catch (_e2) {}
    return false;
  }

  function readLatestStatFromHost() {
    // 优先从最新状态栏 iframe 读取实时全量 stat，再兜底读取 TavernHelper 变量
    try {
      var frames = hostDoc.querySelectorAll('iframe');
      for (var i = frames.length - 1; i >= 0; i--) {
        try {
          var cw = frames[i].contentWindow;
          if (cw && cw.__shnLastStatForAtlas && typeof cw.__shnLastStatForAtlas === 'object') {
            return cw.__shnLastStatForAtlas;
          }
        } catch (_sf) {}
      }
    } catch (_eF) {}
    try {
      var th = hostWin.TavernHelper || window.TavernHelper;
      if (th && typeof th.getVariables === 'function') {
        var vars = th.getVariables({ type: 'chat' });
        if (vars && vars.stat_data) return vars.stat_data;
      }
    } catch (_eV) {}
    return null;
  }

  function ensureOverlayDom() {
    if (rt.overlayEl && hostDoc.body.contains(rt.overlayEl)) return rt.overlayEl;
    var old = hostDoc.getElementById(OVERLAY_ID);
    if (old) old.remove();

    var wrap = hostDoc.createElement('div');
    wrap.id = OVERLAY_ID;
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', MODULE_NAME + ' ' + VERSION);
    wrap.style.cssText =
      'position:fixed;inset:0;width:100vw;height:100dvh;z-index:2147483000;' +
      'background:#070b14;display:none;overflow:hidden;margin:0;padding:0;';

    var loading = hostDoc.createElement('div');
    loading.style.cssText =
      'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;' +
      'background:radial-gradient(circle at 50% 42%, #13223b 0%, #070b14 74%);color:#f2e6ca;z-index:5;' +
      'font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif;';
    loading.innerHTML =
      '<div style="font-size:20px;font-weight:700;letter-spacing:1px;color:#ecc77a;">🌍 ' + MODULE_NAME + ' ' + VERSION + '</div>' +
      '<div id="shn-em-load-msg" style="font-size:13px;color:#b6c2d4;">正在双镜像加载 3D 地球仪与全球 39 组 2.5D 实景引擎...</div>' +
      '<button type="button" id="shn-em-load-close" style="margin-top:8px;padding:7px 18px;border-radius:999px;border:1px solid rgba(230,194,120,0.55);background:rgba(230,194,120,0.16);color:#f2cf84;font-size:12.5px;font-weight:700;cursor:pointer;">✕ 取消返回酒馆</button>';

    var frame = hostDoc.createElement('iframe');
    frame.setAttribute('allow', 'fullscreen');
    frame.setAttribute('allowfullscreen', 'true');
    frame.setAttribute('title', MODULE_NAME + ' ' + VERSION);
    frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#070b14;';

    wrap.appendChild(frame);
    wrap.appendChild(loading);
    hostDoc.body.appendChild(wrap);

    var cancelBtn = loading.querySelector('#shn-em-load-close');
    if (cancelBtn) cancelBtn.addEventListener('click', function () { closeMap(); });

    rt.overlayEl = wrap;
    rt.iframeEl = frame;
    rt.loadingEl = loading;
    return wrap;
  }

  function injectBasesIntoHtml(rawHtml, primaryBase, mirrors) {
    var bootTag =
      '<scr' + 'ipt>' +
      'window.__SHN_EARTH_EMBED__=true;' +
      'window.__SHN_EARTH_VERSION__=' + JSON.stringify(VERSION) + ';' +
      'window.__SHN_EARTH_NAME__=' + JSON.stringify(MODULE_NAME) + ';' +
      'window.__SHN_EARTH_BASE__=' + JSON.stringify(primaryBase) + ';' +
      'window.__SHN_EARTH_MIRRORS__=' + JSON.stringify(mirrors) + ';' +
      '</scr' + 'ipt>';
    if (rawHtml.indexOf('<!--SHN_EARTH_BOOT-->') !== -1) {
      return rawHtml.replace('<!--SHN_EARTH_BOOT-->', bootTag);
    }
    return rawHtml.replace('<head>', '<head>' + bootTag);
  }

  function loadMapHtmlIfNeeded() {
    if (rt.htmlLoaded) return Promise.resolve(true);
    if (rt.loadingPromise) return rt.loadingPromise;
    rt.loadingPromise = (async function () {
      var msgEl = rt.loadingEl && rt.loadingEl.querySelector('#shn-em-load-msg');
      var lastErr = null;
      for (var i = 0; i < activeMirrors.length; i++) {
        var base = activeMirrors[i];
        var url = base + 'map_app.html';
        try {
          if (msgEl) msgEl.textContent = '正在加载都市地图引擎（镜像 ' + (i + 1) + '/' + activeMirrors.length + '）...';
          var resp = await fetch(url, { mode: 'cors', cache: 'force-cache' });
          if (!resp.ok) throw new Error('HTTP ' + resp.status);
          var html = await resp.text();
          if (!html || html.indexOf('map-canvas') === -1) throw new Error('map_app.html 内容不完整');
          var ordered = [base].concat(activeMirrors.filter(function (u) { return u !== base; }));
          rt.iframeEl.srcdoc = injectBasesIntoHtml(html, base, ordered);
          rt.htmlLoaded = true;
          return true;
        } catch (err) {
          lastErr = err;
          console.warn('[万界神豪·都市地图] 镜像加载失败，切换下一镜像:', url, err);
        }
      }
      rt.loadingPromise = null;
      if (msgEl) {
        msgEl.innerHTML =
          '云端地图加载失败（' + String(lastErr && lastErr.message || '网络异常') + '）。请检查网络后 ' +
          '<button type="button" id="shn-em-retry" style="padding:3px 10px;border-radius:6px;border:1px solid #ecc77a;background:#ecc77a;color:#191309;font-weight:700;cursor:pointer;">重试加载</button>';
        var rb = msgEl.querySelector('#shn-em-retry');
        if (rb) rb.addEventListener('click', function () { loadMapHtmlIfNeeded(); });
      }
      return false;
    })();
    return rt.loadingPromise;
  }

  function pushSyncPayload(payload) {
    rt.pendingPayload = payload;
    if (!rt.frameReady || !rt.iframeEl || !rt.iframeEl.contentWindow) return;
    try {
      rt.iframeEl.contentWindow.postMessage({
        type: 'shn-earth-map-sync',
        version: VERSION,
        name: MODULE_NAME,
        theme: payload.theme || 'obsidian',
        locText: payload.locText || '',
        stat: payload.stat || null
      }, '*');
    } catch (_ePost) {}
  }

  function openMap(opts) {
    if (rt.destroyed) return false;
    opts = opts || {};
    var overlay = ensureOverlayDom();
    rt.isOpen = true;
    rt.usedNativeFs = false;
    if (typeof opts.fillInput === 'function') rt.lastFillFn = opts.fillInput;

    overlay.style.display = 'block';
    try { hostDoc.documentElement.style.overflow = 'hidden'; } catch (_eOv) {}

    // 在用户点击事件同步调用栈内直接申请浏览器原生硬件真全屏（iOS Safari 不支持时静默回退 100vw×100dvh 铺满全屏）
    try {
      var reqFs = overlay.requestFullscreen || overlay.webkitRequestFullscreen || overlay.mozRequestFullScreen || overlay.msRequestFullscreen;
      if (reqFs && !hostDoc.fullscreenElement && !hostDoc.webkitFullscreenElement) {
        var fsRet = reqFs.call(overlay);
        if (fsRet && typeof fsRet.then === 'function') {
          fsRet.then(function () { rt.usedNativeFs = true; }).catch(function () { rt.usedNativeFs = false; });
        }
      }
    } catch (_eFs) {}

    var statObj = opts.stat || readLatestStatFromHost();
    var locText = opts.locText || (statObj && statObj.user && (statObj.user.位置 || statObj.user.location)) || '';
    var theme = opts.theme || 'obsidian';
    pushSyncPayload({ stat: statObj, locText: String(locText || ''), theme: theme });

    if (rt.frameReady && rt.loadingEl) rt.loadingEl.style.display = 'none';
    loadMapHtmlIfNeeded();
    return true;
  }

  function closeMap(fromFsExit) {
    if (!rt.isOpen) return;
    rt.isOpen = false;
    var hadFs = rt.usedNativeFs;
    rt.usedNativeFs = false;
    if (rt.overlayEl) rt.overlayEl.style.display = 'none';
    try { hostDoc.documentElement.style.overflow = ''; } catch (_eOv) {}

    if (!fromFsExit && hadFs) {
      try {
        var fsEl = hostDoc.fullscreenElement || hostDoc.webkitFullscreenElement;
        if (fsEl && rt.overlayEl && (fsEl === rt.overlayEl || rt.overlayEl.contains(fsEl))) {
          var exFs = hostDoc.exitFullscreen || hostDoc.webkitExitFullscreen;
          if (exFs) {
            var p = exFs.call(hostDoc);
            if (p && typeof p.catch === 'function') p.catch(function () {});
          }
        }
      } catch (_eEx) {}
    }
  }

  function onFullscreenChange() {
    var fsEl = hostDoc.fullscreenElement || hostDoc.webkitFullscreenElement;
    if (fsEl && rt.overlayEl && (fsEl === rt.overlayEl || rt.overlayEl.contains(fsEl))) {
      rt.usedNativeFs = true;
    } else if (rt.isOpen && rt.usedNativeFs) {
      // 用户按物理 ESC 退出系统全屏时，同步收起全屏地图回到酒馆
      closeMap(true);
    }
  }

  function onKeyDown(ev) {
    if (ev.key === 'Escape' && rt.isOpen) {
      closeMap(false);
    }
  }

  function onMessage(ev) {
    if (!rt.iframeEl || ev.source !== rt.iframeEl.contentWindow) return;
    var data = ev.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'shn-earth-map-frame-ready') {
      rt.frameReady = true;
      if (rt.loadingEl) rt.loadingEl.style.display = 'none';
      if (rt.pendingPayload) pushSyncPayload(rt.pendingPayload);
    } else if (data.type === 'shn-earth-map-close') {
      closeMap(false);
    } else if (data.type === 'shn-earth-map-fill') {
      var ok = false;
      try { if (typeof rt.lastFillFn === 'function') ok = Boolean(rt.lastFillFn(data.text)); } catch (_eF1) {}
      if (!ok) ok = fillTavernInputFallback(data.text);
      closeMap(false);
      showHostToast(ok ? ('已预填至酒馆输入框：' + (data.label || '前往行动')) : '未能找到酒馆输入框，请手动粘贴行动句');
    }
  }

  hostDoc.addEventListener('fullscreenchange', onFullscreenChange);
  hostDoc.addEventListener('webkitfullscreenchange', onFullscreenChange);
  hostWin.addEventListener('keydown', onKeyDown);
  hostWin.addEventListener('message', onMessage);

  // 向下兼容旧版 v1.8.8 状态栏：若当前消息 iframe 处于 modern 世界观且 .status-location 尚未带原生按钮，自动无感挂入「🌍 都市地图」
  function patchLegacyModernStatusbars() {
    if (rt.destroyed) return;
    try {
      var frames = hostDoc.querySelectorAll('iframe');
      for (var i = 0; i < frames.length; i++) {
        var f = frames[i];
        var cd = null, cw = null;
        try { cw = f.contentWindow; cd = f.contentDocument || (cw && cw.document); } catch (_sec) { continue; }
        if (!cd) continue;
        var root = cd.getElementById('shenhao-status-root');
        if (!root) continue;
        var stage = root.getAttribute('data-wv-stage') || 'modern';
        var locRow = root.querySelector('.status-row.status-location');
        if (!locRow) continue;
        var existingBtn = locRow.querySelector('#shn-earth-map-btn');
        if (existingBtn) {
          existingBtn.hidden = (stage !== 'modern');
          continue;
        }
        if (stage !== 'modern') continue;

        var lbl = locRow.querySelector('.status-label');
        if (!lbl) continue;
        var headRow = cd.createElement('div');
        headRow.className = 'status-loc-head';
        headRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;';
        locRow.insertBefore(headRow, lbl);
        headRow.appendChild(lbl);

        var btn = cd.createElement('button');
        btn.type = 'button';
        btn.id = 'shn-earth-map-btn';
        btn.className = 'shn-earth-btn';
        btn.title = '打开全屏 3D 地球仪与全球 39 组 2.5D 都市实景（' + MODULE_NAME + ' ' + VERSION + '）';
        btn.textContent = '🌍 都市地图';
        btn.style.cssText =
          'appearance:none;border:1px solid rgba(230,194,120,0.58);background:rgba(230,194,120,0.14);' +
          'color:#f2cf84;font-size:10.5px;font-weight:700;padding:1.5px 7px;border-radius:999px;' +
          'cursor:pointer;line-height:1.3;white-space:nowrap;flex-shrink:0;';
        (function (frameWin, frameDoc) {
          btn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            var sr = frameDoc.getElementById('shenhao-status-root');
            var toneAttr = (sr && (sr.getAttribute('data-hud-theme') || sr.getAttribute('data-wv-tone'))) || '';
            var isLight = toneAttr === 'light40' || toneAttr === 'light' || frameDoc.body.classList.contains('theme-light40');
            var locEl = frameDoc.getElementById('s-loc');
            openMap({
              stat: (frameWin && frameWin.__shnLastStatForAtlas) || null,
              locText: locEl ? locEl.textContent : '',
              theme: isLight ? 'day' : 'obsidian',
              fillInput: (frameWin && typeof frameWin.__shnFillInputForAtlas === 'function') ? frameWin.__shnFillInputForAtlas : null
            });
          });
        })(cw, cd);
        headRow.appendChild(btn);
      }
    } catch (_ePatch) {}
  }

  rt.scanTimer = setInterval(patchLegacyModernStatusbars, 1500);
  setTimeout(patchLegacyModernStatusbars, 250);

  hostWin.__SHN_EARTH_MAP__ = {
    version: VERSION,
    name: MODULE_NAME,
    mirrors: activeMirrors.slice(),
    open: openMap,
    close: function () { closeMap(false); },
    sync: pushSyncPayload,
    isOpen: function () { return rt.isOpen; },
    destroy: function () {
      rt.destroyed = true;
      closeMap(false);
      clearInterval(rt.scanTimer);
      hostDoc.removeEventListener('fullscreenchange', onFullscreenChange);
      hostDoc.removeEventListener('webkitfullscreenchange', onFullscreenChange);
      hostWin.removeEventListener('keydown', onKeyDown);
      hostWin.removeEventListener('message', onMessage);
      if (rt.overlayEl && rt.overlayEl.parentNode) rt.overlayEl.parentNode.removeChild(rt.overlayEl);
    }
  };

  try { hostWin.dispatchEvent(new CustomEvent('shn-earth-map-ready', { detail: { version: VERSION, name: MODULE_NAME } })); } catch (_eEvt) {}
  console.log('[万界神豪] ' + MODULE_NAME + ' ' + VERSION + ' 独立全屏引擎已就绪（镜像：' + activeMirrors[0] + '）');
})();
