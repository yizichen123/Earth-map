// Earth-map/index.js — 万界神豪 · 都市地图 v1.0.2 独立全屏云端脚本（全息悬浮球 + Cache持久缓存 + 2.5s空闲预热瞬开 + 移动端专属适配）
// 仓库：https://github.com/yizichen123/Earth-map （Tag: v1.0.2）
// 双镜像云链：
//   https://gcore.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.2/index.js
//   https://testingcf.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.2/index.js
(function () {
  'use strict';

  var VERSION = 'v1.0.2';
  var MODULE_NAME = '都市地图';
  var OVERLAY_ID = 'shn-earth-map-fullscreen-overlay';
  var TOAST_ID = 'shn-earth-map-host-toast';
  var FAB_ID = 'shn-earth-map-fab';
  var FAB_STYLE_ID = 'shn-earth-map-fab-style';
  var FAB_POS_KEY = 'shn_earth_map_fab_pos_v1';
  var CACHE_NAME = 'shn-earth-map-' + VERSION;
  var DEFAULT_MIRRORS = [
    'https://gcore.jsdelivr.net/gh/yizichen123/Earth-map@' + VERSION + '/',
    'https://testingcf.jsdelivr.net/gh/yizichen123/Earth-map@' + VERSION + '/'
  ];
  var MAPLIBRE_CSS_URLS = [
    'https://gcore.jsdelivr.net/npm/maplibre-gl@5/dist/maplibre-gl.css',
    'https://testingcf.jsdelivr.net/npm/maplibre-gl@5/dist/maplibre-gl.css'
  ];

  // 从当前加载脚本的 URL 自动识别优先镜像（兼容 ES Module import()、经典 script 与本地调试）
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
    fabEl: null,
    fabStyleEl: null,
    frameReady: false,
    htmlLoaded: false,
    warmStandbyActive: false,
    loadingPromise: null,
    pendingPayload: null,
    lastFillFn: null,
    lastVisibleState: null,
    syncTimer: 0,
    prewarmTimer: 0,
    suppressClickUntil: 0,
    memCache: Object.create(null),
    destroyed: false
  };

  // ==================== Cache Storage 持久化缓存 + 镜像拉取 ====================
  async function cachedFetchText(urls, cacheKey) {
    if (rt.memCache[cacheKey]) return rt.memCache[cacheKey];
    var cacheApi = null;
    try {
      if (hostWin.caches && typeof hostWin.caches.open === 'function') {
        cacheApi = await hostWin.caches.open(CACHE_NAME);
        var cached = await cacheApi.match(cacheKey);
        if (cached && cached.ok) {
          var hitText = await cached.text();
          if (hitText) {
            rt.memCache[cacheKey] = { text: hitText, url: urls[0] };
            return rt.memCache[cacheKey];
          }
        }
      }
    } catch (_eC1) {}

    var lastErr = null;
    for (var i = 0; i < urls.length; i++) {
      try {
        var resp = await fetch(urls[i], { mode: 'cors', cache: 'force-cache' });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        var txt = await resp.text();
        if (!txt) throw new Error('empty response');
        rt.memCache[cacheKey] = { text: txt, url: urls[i] };
        if (cacheApi) {
          try {
            await cacheApi.put(cacheKey, new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
          } catch (_ePut) {}
        }
        return rt.memCache[cacheKey];
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('All mirrors failed: ' + cacheKey);
  }

  function showHostToast(msg) {
    try {
      var el = hostDoc.getElementById(TOAST_ID);
      if (!el) {
        el = hostDoc.createElement('div');
        el.id = TOAST_ID;
        el.style.cssText =
          'position:fixed;left:50%;bottom:calc(88px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483050;' +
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

  function inspectLatestStatusFrame() {
    try {
      var frames = hostDoc.querySelectorAll('iframe');
      for (var i = frames.length - 1; i >= 0; i--) {
        try {
          var cw = frames[i].contentWindow;
          var cd = frames[i].contentDocument || (cw && cw.document);
          if (!cd) continue;
          var root = cd.getElementById('shenhao-status-root');
          if (!root) continue;
          var locEl = cd.getElementById('s-loc');
          var toneAttr = root.getAttribute('data-hud-theme') || root.getAttribute('data-wv-tone') || '';
          var isLight = cd.body.classList.contains('theme-light40') || toneAttr === 'light40' || toneAttr === 'light';
          return {
            stage: root.getAttribute('data-wv-stage') || '',
            stat: (cw && cw.__shnLastStatForAtlas && typeof cw.__shnLastStatForAtlas === 'object') ? cw.__shnLastStatForAtlas : null,
            locText: locEl ? String(locEl.textContent || '').trim() : '',
            theme: isLight ? 'day' : 'obsidian',
            fillInput: (cw && typeof cw.__shnFillInputForAtlas === 'function') ? cw.__shnFillInputForAtlas : null
          };
        } catch (_sf) {}
      }
    } catch (_eF) {}
    return null;
  }

  function readLatestStatFromHost() {
    var snap = inspectLatestStatusFrame();
    if (snap && snap.stat) return snap.stat;
    try {
      var th = hostWin.TavernHelper || window.TavernHelper;
      if (th && typeof th.getVariables === 'function') {
        var vars = th.getVariables({ type: 'chat' });
        if (vars && vars.stat_data) return vars.stat_data;
      }
    } catch (_eV) {}
    return null;
  }

  function detectCurrentStage() {
    try {
      var cur = hostWin;
      var ag = cur.__kdnCharAgent || cur.kaidanNoteCharAgent || window.__kdnCharAgent || window.kaidanNoteCharAgent;
      if (ag && typeof ag.getWorldviewMeta === 'function') {
        var m = ag.getWorldviewMeta();
        if (m && m.stage) return String(m.stage);
      }
    } catch (_eAg) {}
    var snap = inspectLatestStatusFrame();
    if (snap && snap.stage) return String(snap.stage);
    try {
      var th = hostWin.TavernHelper || window.TavernHelper;
      if (th && typeof th.getVariables === 'function') {
        var cv = th.getVariables({ type: 'chat' });
        var st = cv && cv.kdn_char_agent && cv.kdn_char_agent.worldview && cv.kdn_char_agent.worldview.stage;
        if (st) return String(st);
      }
    } catch (_eCv) {}
    return 'modern';
  }

  function buildFabOpenPayload() {
    var snap = inspectLatestStatusFrame();
    var statObj = (snap && snap.stat) || readLatestStatFromHost();
    var locText = (snap && snap.locText) || (statObj && statObj.user && (statObj.user.位置 || statObj.user.location)) || '';
    var theme = (snap && snap.theme) || 'obsidian';
    if (!snap) {
      try {
        var pref = hostWin.localStorage && hostWin.localStorage.getItem('kdn_wv_tone_pref');
        if (pref === 'light') theme = 'day';
      } catch (_eTp) {}
    }
    return {
      stat: statObj,
      locText: String(locText || ''),
      theme: theme,
      fillInput: (snap && snap.fillInput) || null
    };
  }

  // ==================== 独立悬浮按钮：圆形半透明全息地球 ====================
  function ensureFabStyle() {
    if (rt.fabStyleEl && hostDoc.head && hostDoc.head.contains(rt.fabStyleEl)) return;
    var old = hostDoc.getElementById(FAB_STYLE_ID);
    if (old) old.remove();

    var style = hostDoc.createElement('style');
    style.id = FAB_STYLE_ID;
    style.textContent =
      '@keyframes shnHoloSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}' +
      '@keyframes shnHoloSpinRev{from{transform:rotate(360deg)}to{transform:rotate(0deg)}}' +
      '@keyframes shnHoloPulse{0%,100%{box-shadow:inset 0 1px 7px rgba(215,248,255,0.44),inset 0 -7px 14px rgba(10,92,148,0.46),0 0 16px rgba(72,210,255,0.28),0 8px 22px rgba(3,10,24,0.42)}50%{box-shadow:inset 0 1px 9px rgba(224,252,255,0.56),inset 0 -7px 16px rgba(14,116,176,0.56),0 0 24px rgba(96,222,255,0.42),0 10px 26px rgba(3,10,24,0.48)}}' +
      '#' + FAB_ID + '{' +
        'position:fixed;right:calc(18px + env(safe-area-inset-right,0px));bottom:calc(146px + env(safe-area-inset-bottom,0px));z-index:10001;' +
        'width:52px;height:52px;padding:0;margin:0;border-radius:50%;' +
        'border:1px solid rgba(124,230,255,0.52);' +
        'background:radial-gradient(circle at 32% 28%,rgba(140,238,255,0.30) 0%,rgba(28,128,184,0.24) 44%,rgba(8,22,44,0.52) 84%,rgba(4,12,26,0.66) 100%);' +
        '-webkit-backdrop-filter:blur(10px) saturate(140%);backdrop-filter:blur(10px) saturate(140%);' +
        'display:inline-flex;align-items:center;justify-content:center;' +
        'cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none;' +
        'outline:none;overflow:visible;' +
        'animation:shnHoloPulse 4.6s ease-in-out infinite;' +
        'transition:transform 0.2s cubic-bezier(0.22,1,0.36,1),border-color 0.2s ease,opacity 0.2s ease;' +
      '}' +
      '#' + FAB_ID + '::before{' +
        'content:"";position:absolute;inset:2px;border-radius:50%;pointer-events:none;' +
        'background:repeating-linear-gradient(180deg,rgba(168,244,255,0.11) 0px,rgba(168,244,255,0.11) 1px,transparent 1px,transparent 3px);' +
        'opacity:0.72;' +
      '}' +
      '#' + FAB_ID + ':hover{transform:scale(1.07);border-color:rgba(236,199,122,0.82);}' +
      '#' + FAB_ID + ':active{transform:scale(0.95);}' +
      '#' + FAB_ID + '.is-dragging{cursor:grabbing;transform:scale(1.05);animation:none;}' +
      '#' + FAB_ID + ':focus-visible{box-shadow:0 0 0 2px rgba(7,14,28,0.9),0 0 0 4px rgba(124,230,255,0.9),0 0 22px rgba(96,222,255,0.5);}' +
      '#' + FAB_ID + ' .shn-holo-svg{width:44px;height:44px;display:block;pointer-events:none;filter:drop-shadow(0 0 4px rgba(102,224,255,0.48));}' +
      '#' + FAB_ID + ' .shn-holo-reticle{transform-origin:32px 32px;animation:shnHoloSpinRev 26s linear infinite;}' +
      '#' + FAB_ID + ' .shn-holo-orbit-wrap{transform-origin:32px 32px;animation:shnHoloSpin 14s linear infinite;}' +
      '#' + FAB_ID + ' .shn-holo-tip{' +
        'position:absolute;top:50%;right:calc(100% + 10px);left:auto;transform:translateY(-50%) translateX(4px);' +
        'padding:4px 10px;border-radius:999px;white-space:nowrap;pointer-events:none;' +
        'font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif;font-size:11.5px;font-weight:700;letter-spacing:0.04em;' +
        'color:#dff7ff;background:rgba(7,16,32,0.82);border:1px solid rgba(124,230,255,0.42);' +
        '-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);' +
        'box-shadow:0 6px 18px rgba(0,0,0,0.38);opacity:0;transition:opacity 0.16s ease,transform 0.16s ease;' +
      '}' +
      '#' + FAB_ID + '.is-left-side .shn-holo-tip{right:auto;left:calc(100% + 10px);transform:translateY(-50%) translateX(-4px);}' +
      '#' + FAB_ID + ':hover:not(.is-dragging) .shn-holo-tip,#' + FAB_ID + ':focus-visible .shn-holo-tip{opacity:1;transform:translateY(-50%) translateX(0);}' +
      '@media (max-width:640px){#' + FAB_ID + '{width:48px;height:48px;right:calc(12px + env(safe-area-inset-right,0px));bottom:calc(136px + env(safe-area-inset-bottom,0px));}#' + FAB_ID + ' .shn-holo-svg{width:40px;height:40px;}}' +
      '@media (prefers-reduced-motion:reduce){#' + FAB_ID + ',#' + FAB_ID + ' .shn-holo-reticle,#' + FAB_ID + ' .shn-holo-orbit-wrap{animation:none!important;}}';

    (hostDoc.head || hostDoc.documentElement).appendChild(style);
    rt.fabStyleEl = style;
  }

  function buildHoloGlobeSvg() {
    return (
      '<svg class="shn-holo-svg" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="shnHoloCoreGrad" cx="34%" cy="30%" r="68%">' +
            '<stop offset="0%" stop-color="#c6f8ff" stop-opacity="0.62"/>' +
            '<stop offset="46%" stop-color="#38bdf8" stop-opacity="0.34"/>' +
            '<stop offset="85%" stop-color="#0b3b66" stop-opacity="0.48"/>' +
            '<stop offset="100%" stop-color="#071b36" stop-opacity="0.64"/>' +
          '</radialGradient>' +
          '<linearGradient id="shnHoloRimGrad" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="#d8fbff" stop-opacity="0.95"/>' +
            '<stop offset="52%" stop-color="#5cd8ff" stop-opacity="0.72"/>' +
            '<stop offset="100%" stop-color="#ecc77a" stop-opacity="0.86"/>' +
          '</linearGradient>' +
          '<clipPath id="shnHoloClip"><circle cx="32" cy="32" r="20.5"/></clipPath>' +
        '</defs>' +
        '<circle class="shn-holo-reticle" cx="32" cy="32" r="27.5" stroke="rgba(126,232,255,0.44)" stroke-width="1" stroke-dasharray="3.5 5.5 1.5 5.5"/>' +
        '<circle cx="32" cy="32" r="20.5" fill="url(#shnHoloCoreGrad)"/>' +
        '<g clip-path="url(#shnHoloClip)" transform="rotate(-16 32 32)">' +
          '<path d="M17 22 C21 19 27 19 30 22 C33 24 31 28 28 30 C25 32 23 36 20 35 C17 34 15 26 17 22 Z" fill="rgba(146,242,255,0.34)"/>' +
          '<path d="M35 19 C41 18 48 21 50 26 C51 30 47 34 43 35 C40 36 39 41 36 42 C33 43 32 36 34 32 C35 28 32 22 35 19 Z" fill="rgba(164,246,255,0.38)"/>' +
          '<path d="M23 39 C26 39 29 42 28 46 C27 49 23 50 21 47 C20 44 21 40 23 39 Z" fill="rgba(132,234,255,0.28)"/>' +
          '<ellipse cx="32" cy="32" rx="8.2" ry="20.5" stroke="rgba(156,242,255,0.68)" stroke-width="0.95"/>' +
          '<ellipse cx="32" cy="32" rx="15.2" ry="20.5" stroke="rgba(136,232,255,0.42)" stroke-width="0.85"/>' +
          '<line x1="32" y1="11.5" x2="32" y2="52.5" stroke="rgba(164,244,255,0.52)" stroke-width="0.85"/>' +
          '<line x1="11.5" y1="32" x2="52.5" y2="32" stroke="rgba(182,248,255,0.72)" stroke-width="1"/>' +
          '<ellipse cx="32" cy="23.5" rx="18.6" ry="4.2" stroke="rgba(146,236,255,0.46)" stroke-width="0.85"/>' +
          '<ellipse cx="32" cy="40.5" rx="18.6" ry="4.2" stroke="rgba(146,236,255,0.46)" stroke-width="0.85"/>' +
        '</g>' +
        '<circle cx="32" cy="32" r="20.5" stroke="url(#shnHoloRimGrad)" stroke-width="1.35"/>' +
        '<ellipse cx="25.2" cy="22.8" rx="6.2" ry="3.2" transform="rotate(-28 25.2 22.8)" fill="rgba(232,252,255,0.36)"/>' +
        '<g class="shn-holo-orbit-wrap">' +
          '<ellipse cx="32" cy="32" rx="25.5" ry="9.2" transform="rotate(-24 32 32)" stroke="rgba(236,199,122,0.78)" stroke-width="1.15" stroke-dasharray="48 16"/>' +
          '<circle cx="54.2" cy="22.1" r="2.1" fill="#f7dca0"/>' +
        '</g>' +
      '</svg>'
    );
  }

  function applyFabPosition(btn, pos) {
    if (!btn) return;
    var vw = hostWin.innerWidth || hostDoc.documentElement.clientWidth || 1280;
    var vh = hostWin.innerHeight || hostDoc.documentElement.clientHeight || 720;
    var sz = btn.offsetWidth || (vw <= 640 ? 48 : 52);
    var pad = 10;
    if (pos && typeof pos.left === 'number' && typeof pos.top === 'number' && isFinite(pos.left) && isFinite(pos.top)) {
      var clampedL = Math.max(pad, Math.min(vw - sz - pad, Math.round(pos.left)));
      var clampedT = Math.max(pad, Math.min(vh - sz - pad, Math.round(pos.top)));
      btn.style.left = clampedL + 'px';
      btn.style.top = clampedT + 'px';
      btn.style.right = 'auto';
      btn.style.bottom = 'auto';
      btn.classList.toggle('is-left-side', clampedL + sz / 2 < vw / 2);
      return { left: clampedL, top: clampedT };
    }
    btn.style.left = '';
    btn.style.top = '';
    btn.style.right = '';
    btn.style.bottom = '';
    btn.classList.remove('is-left-side');
    return null;
  }

  function loadSavedFabPos() {
    try {
      var raw = hostWin.localStorage && hostWin.localStorage.getItem(FAB_POS_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed.left === 'number' && typeof parsed.top === 'number') return parsed;
    } catch (_eLp) {}
    return null;
  }

  function saveFabPos(pos) {
    try {
      if (hostWin.localStorage && pos) hostWin.localStorage.setItem(FAB_POS_KEY, JSON.stringify(pos));
    } catch (_eSp) {}
  }

  function ensureFabDom() {
    if (rt.destroyed || !hostDoc.body) return null;
    ensureFabStyle();
    if (rt.fabEl && hostDoc.body.contains(rt.fabEl)) return rt.fabEl;
    var old = hostDoc.getElementById(FAB_ID);
    if (old) old.remove();

    var btn = hostDoc.createElement('button');
    btn.type = 'button';
    btn.id = FAB_ID;
    btn.setAttribute('aria-label', '展开' + MODULE_NAME);
    btn.title = '点击展开全屏 3D ' + MODULE_NAME + '（可拖拽移动位置）';
    btn.innerHTML = buildHoloGlobeSvg() + '<span class="shn-holo-tip">' + MODULE_NAME + '</span>';

    var drag = { active: false, moved: false, pid: null, sx: 0, sy: 0, origL: 0, origT: 0, curPos: null };

    btn.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      var rect = btn.getBoundingClientRect();
      drag.active = true;
      drag.moved = false;
      drag.pid = ev.pointerId;
      drag.sx = ev.clientX;
      drag.sy = ev.clientY;
      drag.origL = rect.left;
      drag.origT = rect.top;
      drag.curPos = { left: rect.left, top: rect.top };
      try { btn.setPointerCapture(ev.pointerId); } catch (_eCap) {}
    });

    btn.addEventListener('pointermove', function (ev) {
      if (!drag.active || ev.pointerId !== drag.pid) return;
      var dx = ev.clientX - drag.sx;
      var dy = ev.clientY - drag.sy;
      if (!drag.moved && (dx * dx + dy * dy) >= 36) {
        drag.moved = true;
        btn.classList.add('is-dragging');
      }
      if (drag.moved) {
        drag.curPos = applyFabPosition(btn, { left: drag.origL + dx, top: drag.origT + dy });
      }
    });

    function endDrag(ev) {
      if (!drag.active || (ev && ev.pointerId !== drag.pid)) return;
      var wasMoved = drag.moved;
      var finalPos = drag.curPos;
      drag.active = false;
      drag.moved = false;
      drag.pid = null;
      btn.classList.remove('is-dragging');
      try { if (ev && btn.hasPointerCapture && btn.hasPointerCapture(ev.pointerId)) btn.releasePointerCapture(ev.pointerId); } catch (_eRel) {}
      if (wasMoved && finalPos) {
        rt.suppressClickUntil = Date.now() + 260;
        saveFabPos(finalPos);
      }
    }

    btn.addEventListener('pointerup', endDrag);
    btn.addEventListener('pointercancel', endDrag);

    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (Date.now() < rt.suppressClickUntil) {
        ev.preventDefault();
        return;
      }
      openMap(buildFabOpenPayload());
    });

    hostDoc.body.appendChild(btn);
    var saved = loadSavedFabPos();
    if (saved) applyFabPosition(btn, saved);
    rt.fabEl = btn;
    return btn;
  }

  function syncFabVisibility() {
    if (rt.destroyed) return;
    var btn = ensureFabDom();
    if (!btn) return;
    var stage = detectCurrentStage();
    var shouldShow = (stage === 'modern') && !rt.isOpen;
    if (rt.lastVisibleState !== shouldShow) {
      rt.lastVisibleState = shouldShow;
      btn.style.display = shouldShow ? 'inline-flex' : 'none';
    }
  }

  function onHostResize() {
    if (rt.destroyed || !rt.fabEl) return;
    var saved = loadSavedFabPos();
    if (saved) applyFabPosition(rt.fabEl, saved);
  }

  function onWorldviewChanged() {
    syncFabVisibility();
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
      '<div style="font-size:20px;font-weight:700;letter-spacing:1px;color:#ecc77a;">' + MODULE_NAME + ' ' + VERSION + '</div>' +
      '<div id="shn-em-load-msg" style="font-size:13px;color:#b6c2d4;">正在加载 3D 地球仪与全球 2.5D 实景引擎...</div>' +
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

  function injectBasesIntoHtml(rawHtml, primaryBase, mirrors, inlineCss) {
    var bootTag =
      '<scr' + 'ipt>' +
      'window.__SHN_EARTH_EMBED__=true;' +
      'window.__SHN_EARTH_VERSION__=' + JSON.stringify(VERSION) + ';' +
      'window.__SHN_EARTH_NAME__=' + JSON.stringify(MODULE_NAME) + ';' +
      'window.__SHN_EARTH_BASE__=' + JSON.stringify(primaryBase) + ';' +
      'window.__SHN_EARTH_MIRRORS__=' + JSON.stringify(mirrors) + ';' +
      '</scr' + 'ipt>';
    var html = rawHtml;
    if (inlineCss) {
      html = html.replace(/<link id="maplibre-css"[^>]*>/i, '<style id="maplibre-css-inline">' + inlineCss + '</style>');
    }
    if (html.indexOf('<!--SHN_EARTH_BOOT-->') !== -1) {
      return html.replace('<!--SHN_EARTH_BOOT-->', bootTag);
    }
    return html.replace('<head>', '<head>' + bootTag);
  }

  function loadMapHtmlIfNeeded(isSilentPrewarm) {
    if (rt.htmlLoaded) return Promise.resolve(true);
    if (rt.loadingPromise) return rt.loadingPromise;
    rt.loadingPromise = (async function () {
      var msgEl = rt.loadingEl && rt.loadingEl.querySelector('#shn-em-load-msg');
      try {
        if (msgEl && !isSilentPrewarm) msgEl.textContent = '正在加载都市地图引擎（本地缓存优先）...';
        var htmlUrls = activeMirrors.map(function (b) { return b + 'map_app.html'; });
        var results = await Promise.all([
          cachedFetchText(htmlUrls, 'shn-em-html-' + VERSION),
          cachedFetchText(MAPLIBRE_CSS_URLS, 'shn-em-ml-css-v5').catch(function () { return { text: '' }; })
        ]);
        var htmlRes = results[0];
        var cssText = (results[1] && results[1].text) || '';
        if (!htmlRes.text || htmlRes.text.indexOf('map-canvas') === -1) throw new Error('map_app.html 内容不完整');
        var usedBase = htmlRes.url.replace(/[^/]*([?#].*)?$/, '');
        var ordered = [usedBase].concat(activeMirrors.filter(function (u) { return u !== usedBase; }));
        rt.iframeEl.srcdoc = injectBasesIntoHtml(htmlRes.text, usedBase, ordered, cssText);
        rt.htmlLoaded = true;
        return true;
      } catch (err) {
        rt.loadingPromise = null;
        if (!isSilentPrewarm && msgEl) {
          msgEl.innerHTML =
            '云端地图加载失败（' + String(err && err.message || '网络异常') + '）。请检查网络后 ' +
            '<button type="button" id="shn-em-retry" style="padding:3px 10px;border-radius:6px;border:1px solid #ecc77a;background:#ecc77a;color:#191309;font-weight:700;cursor:pointer;">重试加载</button>';
          var rb = msgEl.querySelector('#shn-em-retry');
          if (rb) rb.addEventListener('click', function () { loadMapHtmlIfNeeded(false); });
        }
        return false;
      }
    })();
    return rt.loadingPromise;
  }

  // ==================== 2.5s 空闲静默预热（Cache 持久化 + 非低内存静默待命瞬开） ====================
  function scheduleIdlePrewarm() {
    if (rt.destroyed) return;
    rt.prewarmTimer = setTimeout(function () {
      if (rt.destroyed || rt.isOpen || rt.htmlLoaded) return;
      if (detectCurrentStage() !== 'modern') return;
      var run = async function () {
        if (rt.destroyed || rt.isOpen || rt.htmlLoaded) return;
        var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        var saveData = Boolean(conn && conn.saveData);
        var lowMem = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory > 0 && navigator.deviceMemory < 4;
        // 1. 始终静默写入 Cache Storage 文本缓存（省流量下跳过）
        if (saveData) return;
        try {
          await Promise.all([
            cachedFetchText(activeMirrors.map(function (b) { return b + 'map_app.html'; }), 'shn-em-html-' + VERSION),
            cachedFetchText(MAPLIBRE_CSS_URLS, 'shn-em-ml-css-v5').catch(function () { return null; })
          ]);
        } catch (_eP1) { return; }
        if (rt.destroyed || rt.isOpen || rt.htmlLoaded || lowMem) return;
        // 2. 内存充足时静默后台预初始化隐藏 iframe，待首帧就绪后立即休眠（0% 持续 GPU 消耗），点击瞬开 <100ms
        var ov = ensureOverlayDom();
        ov.style.display = 'block';
        ov.style.visibility = 'hidden';
        ov.style.opacity = '0';
        ov.style.pointerEvents = 'none';
        rt.warmStandbyActive = true;
        loadMapHtmlIfNeeded(true);
      };
      if (typeof hostWin.requestIdleCallback === 'function') {
        hostWin.requestIdleCallback(function () { run(); }, { timeout: 3000 });
      } else {
        setTimeout(run, 150);
      }
    }, 2500);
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

  function postFramePower(type) {
    if (!rt.frameReady || !rt.iframeEl || !rt.iframeEl.contentWindow) return;
    try { rt.iframeEl.contentWindow.postMessage({ type: type }, '*'); } catch (_ePw) {}
  }

  function openMap(opts) {
    if (rt.destroyed) return false;
    opts = opts || {};
    var overlay = ensureOverlayDom();
    rt.isOpen = true;
    rt.usedNativeFs = false;
    rt.warmStandbyActive = false;
    if (typeof opts.fillInput === 'function') rt.lastFillFn = opts.fillInput;

    overlay.style.display = 'block';
    overlay.style.visibility = 'visible';
    overlay.style.opacity = '1';
    overlay.style.pointerEvents = 'auto';
    syncFabVisibility();
    try { hostDoc.documentElement.style.overflow = 'hidden'; } catch (_eOv) {}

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
    postFramePower('shn-earth-map-wake');

    if (rt.frameReady && rt.loadingEl) rt.loadingEl.style.display = 'none';
    loadMapHtmlIfNeeded(false);
    return true;
  }

  function closeMap(fromFsExit) {
    if (!rt.isOpen) return;
    rt.isOpen = false;
    var hadFs = rt.usedNativeFs;
    rt.usedNativeFs = false;
    if (rt.overlayEl) {
      rt.overlayEl.style.display = 'none';
      rt.overlayEl.style.visibility = 'hidden';
      rt.overlayEl.style.opacity = '0';
      rt.overlayEl.style.pointerEvents = 'none';
    }
    postFramePower('shn-earth-map-sleep');
    syncFabVisibility();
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
      if (rt.isOpen) {
        if (rt.pendingPayload) pushSyncPayload(rt.pendingPayload);
        postFramePower('shn-earth-map-wake');
      } else if (rt.warmStandbyActive && rt.overlayEl) {
        // 预热完成立即隐藏休眠，待用户点击时瞬开
        rt.overlayEl.style.display = 'none';
        postFramePower('shn-earth-map-sleep');
      }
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

  function destroyRuntime() {
    if (rt.destroyed) return;
    rt.destroyed = true;
    closeMap(false);
    clearInterval(rt.syncTimer);
    clearTimeout(rt.prewarmTimer);
    hostDoc.removeEventListener('fullscreenchange', onFullscreenChange);
    hostDoc.removeEventListener('webkitfullscreenchange', onFullscreenChange);
    hostWin.removeEventListener('keydown', onKeyDown);
    hostWin.removeEventListener('message', onMessage);
    hostWin.removeEventListener('resize', onHostResize);
    hostWin.removeEventListener('kdn-worldview-changed', onWorldviewChanged);
    if (rt.fabEl && rt.fabEl.parentNode) rt.fabEl.parentNode.removeChild(rt.fabEl);
    if (rt.fabStyleEl && rt.fabStyleEl.parentNode) rt.fabStyleEl.parentNode.removeChild(rt.fabStyleEl);
    if (rt.overlayEl && rt.overlayEl.parentNode) rt.overlayEl.parentNode.removeChild(rt.overlayEl);
  }

  hostDoc.addEventListener('fullscreenchange', onFullscreenChange);
  hostDoc.addEventListener('webkitfullscreenchange', onFullscreenChange);
  hostWin.addEventListener('keydown', onKeyDown);
  hostWin.addEventListener('message', onMessage);
  hostWin.addEventListener('resize', onHostResize);
  hostWin.addEventListener('kdn-worldview-changed', onWorldviewChanged);
  try { window.addEventListener('pagehide', destroyRuntime); } catch (_ePh) {}

  syncFabVisibility();
  rt.syncTimer = setInterval(syncFabVisibility, 1500);
  setTimeout(syncFabVisibility, 300);
  scheduleIdlePrewarm();

  hostWin.__SHN_EARTH_MAP__ = {
    version: VERSION,
    name: MODULE_NAME,
    mirrors: activeMirrors.slice(),
    open: openMap,
    close: function () { closeMap(false); },
    sync: pushSyncPayload,
    refreshFab: syncFabVisibility,
    isOpen: function () { return rt.isOpen; },
    isWarmReady: function () { return rt.frameReady; },
    destroy: destroyRuntime
  };

  try { hostWin.dispatchEvent(new CustomEvent('shn-earth-map-ready', { detail: { version: VERSION, name: MODULE_NAME } })); } catch (_eEvt) {}
  console.log('[万界神豪] ' + MODULE_NAME + ' ' + VERSION + ' 独立全屏全息悬浮引擎已就绪（镜像：' + activeMirrors[0] + '）');
})();
