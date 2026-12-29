// Earth-map/index.js — 万界神豪 · 都市地图 v1.0.12 独立全屏云端脚本（父级设施剥离 + 智能最简搜索框 + 内置校准地标护航 + 高德/百度/ArcGIS/OSM多源精定位）
// 仓库：https://github.com/yizichen123/Earth-map （Tag: v1.0.12）
// 双镜像云链：
//   https://gcore.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.12/index.js
//   https://testingcf.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.12/index.js
(function () {
  'use strict';

  var VERSION = 'v1.0.12';
  var MODULE_NAME = '都市地图';
  var OVERLAY_ID = 'shn-earth-map-fullscreen-overlay';
  var TOAST_ID = 'shn-earth-map-host-toast';
  var FAB_ID = 'shn-earth-map-fab';
  var FAB_STYLE_ID = 'shn-earth-map-fab-style';
  var FAB_POS_KEY = 'shn_earth_map_fab_pos_v1';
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

  // 若热重载旧实例，先干净销毁避免重复事件监听与幽灵按钮/遮罩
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
    loadingPromise: null,
    pendingPayload: null,
    lastFillFn: null,
    lastVisibleState: null,
    syncTimer: 0,
    liveSyncTimer: 0,
    liveSyncFollowTimer: 0,
    openSeq: 0,
    lastSyncSig: '',
    lastLocTitle: '',
    stListeners: [],
    suppressClickUntil: 0,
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

  function getSTContext() {
    try {
      var st = hostWin.SillyTavern || window.SillyTavern;
      if (st && typeof st.getContext === 'function') return st.getContext();
    } catch (_eCtx) {}
    return null;
  }

  function cleanProseForLocation(rawMes) {
    var s = String(rawMes || '');
    if (!s) return '';
    return s
      .replace(/<UpdateVariable[\s\S]*?<\/UpdateVariable>/gi, ' ')
      .replace(/<thinking>[\s\S]*?<\/thinking>/gi, ' ')
      .replace(/<think>[\s\S]*?<\/think>/gi, ' ')
      .replace(/<details[\s\S]*?<\/details>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function readOpeningTextFromHost(ctx) {
    try {
      var th = hostWin.TavernHelper || window.TavernHelper;
      if (th && typeof th.getVariables === 'function') {
        var cv = th.getVariables({ type: 'chat' });
        var oc = cv && cv.kdn_char_agent && cv.kdn_char_agent.opening && cv.kdn_char_agent.opening.content;
        if (oc && String(oc).trim()) return String(oc).trim().slice(0, 800);
      }
    } catch (_eOp1) {}
    try {
      if (ctx && Array.isArray(ctx.chat) && ctx.chat.length) {
        var metaOp = ctx.chat[0] && ctx.chat[0].chat_metadata && ctx.chat[0].chat_metadata.variables &&
          ctx.chat[0].chat_metadata.variables.kdn_char_agent && ctx.chat[0].chat_metadata.variables.kdn_char_agent.opening &&
          ctx.chat[0].chat_metadata.variables.kdn_char_agent.opening.content;
        if (metaOp && String(metaOp).trim()) return String(metaOp).trim().slice(0, 800);
        for (var u = 0; u < Math.min(ctx.chat.length, 4); u++) {
          var um = ctx.chat[u];
          if (um && um.is_user && typeof um.mes === 'string' && /(?:世界舞台|所在城市|初始城市|开局地点|地点|位置)\s*[:：]/.test(um.mes)) {
            return um.mes.slice(0, 800);
          }
        }
      }
    } catch (_eOp2) {}
    return '';
  }

  function extractCompanionsLocations(sd) {
    var list = [];
    if (!sd || typeof sd !== 'object') return list;
    ['当前在场互动女性', '当前在场互动男性'].forEach(function (key) {
      var bag = sd[key];
      if (!bag || typeof bag !== 'object') return;
      Object.keys(bag).forEach(function (nm) {
        var info = bag[nm];
        if (!info || typeof info !== 'object') return;
        var loc = String(info.当前位置 || info.位置 || info.所在地点 || '').trim();
        if (loc && list.indexOf(loc) === -1) list.push(loc);
      });
    });
    return list.slice(0, 8);
  }

  function readChatLocationContext() {
    var out = { stat: null, locText: '', recentLocations: [], latestProse: '', openingText: '', companionsLocations: [], chatId: '' };
    try {
      var ctx = getSTContext();
      if (!ctx) return out;
      if (typeof ctx.getCurrentChatId === 'function') {
        out.chatId = String(ctx.getCurrentChatId() || '');
      } else if (ctx.chatId) {
        out.chatId = String(ctx.chatId);
      }
      out.openingText = readOpeningTextFromHost(ctx);
      if (!Array.isArray(ctx.chat) || !ctx.chat.length) return out;
      var seen = Object.create(null);
      var proseParts = [];
      for (var i = ctx.chat.length - 1; i >= 0; i--) {
        var m = ctx.chat[i];
        if (!m) continue;
        // 采集最近 2 楼 AI 正文尾部（用于与模糊 MVU 室内位置做高精度地址融合）
        if (!m.is_user && proseParts.length < 2) {
          var rawMes = (Array.isArray(m.swipes) && m.swipes[m.swipe_id || 0]) ? m.swipes[m.swipe_id || 0] : m.mes;
          var cleaned = cleanProseForLocation(rawMes);
          if (cleaned.length >= 12) proseParts.unshift(cleaned.slice(-1100));
        }
        if (m.variables) {
          var sv = Array.isArray(m.variables) ? (m.variables[m.swipe_id || 0] || m.variables[0]) : m.variables;
          var sd = sv && sv.stat_data && typeof sv.stat_data === 'object' ? sv.stat_data : null;
          if (sd) {
            if (!out.stat) {
              out.stat = sd;
              out.companionsLocations = extractCompanionsLocations(sd);
            }
            var loc = sd.user && (sd.user.位置 || sd.user.location);
            var locStr = loc ? String(loc).trim() : '';
            if (locStr && !/^(?:未知|未明确|暂未|待定|暂无|无|不详|秘密|神秘|某处|随机|探测中|加载中|未填写|未设定|默认|N\/A|unknown|none|--+|—+)(?:区域|地点|位置|地方|空间|场景|地址)?$/i.test(locStr)) {
              if (!out.locText) out.locText = locStr;
              if (!seen[locStr] && out.recentLocations.length < 10) {
                seen[locStr] = 1;
                out.recentLocations.push(locStr);
              }
            }
          }
        }
        if (out.stat && out.recentLocations.length >= 10 && proseParts.length >= 2) break;
      }
      if (proseParts.length) {
        out.latestProse = proseParts.join('\n').slice(-1900);
      }
    } catch (_eChat) {}
    return out;
  }

  function readLatestStatFromHost() {
    var chatCtx = readChatLocationContext();
    if (chatCtx.stat) return chatCtx.stat;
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
    // 1. 优先读取小手机桥接的世界观元数据（最权威实时）
    try {
      var cur = hostWin;
      var ag = cur.__kdnCharAgent || cur.kaidanNoteCharAgent || window.__kdnCharAgent || window.kaidanNoteCharAgent;
      if (ag && typeof ag.getWorldviewMeta === 'function') {
        var m = ag.getWorldviewMeta();
        if (m && m.stage) return String(m.stage);
      }
    } catch (_eAg) {}
    // 2. 次优读取最新状态栏 iframe 的 data-wv-stage
    var snap = inspectLatestStatusFrame();
    if (snap && snap.stage) return String(snap.stage);
    // 3. 再次读取聊天变量 kdn_char_agent.worldview.stage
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
    var chatCtx = readChatLocationContext();
    var statObj = chatCtx.stat || (snap && snap.stat) || readLatestStatFromHost();
    var locText = chatCtx.locText || (snap && snap.locText) || (statObj && statObj.user && (statObj.user.位置 || statObj.user.location)) || '';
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
      recentLocations: chatCtx.recentLocations || [],
      latestProse: chatCtx.latestProse || '',
      openingText: chatCtx.openingText || '',
      companionsLocations: chatCtx.companionsLocations || [],
      chatId: chatCtx.chatId || '',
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
        'position:fixed;right:18px;bottom:146px;z-index:10001;' +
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
      '#' + FAB_ID + ':hover{' +
        'transform:scale(1.07);border-color:rgba(236,199,122,0.82);' +
      '}' +
      '#' + FAB_ID + ':active{transform:scale(0.95);}' +
      '#' + FAB_ID + '.is-dragging{cursor:grabbing;transform:scale(1.05);animation:none;}' +
      '#' + FAB_ID + ':focus-visible{' +
        'box-shadow:0 0 0 2px rgba(7,14,28,0.9),0 0 0 4px rgba(124,230,255,0.9),0 0 22px rgba(96,222,255,0.5);' +
      '}' +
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
      '@media (max-width:640px){#' + FAB_ID + '{width:48px;height:48px;right:12px;bottom:136px;}#' + FAB_ID + ' .shn-holo-svg{width:40px;height:40px;}}' +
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
        // 外圈全息刻度虚线环
        '<circle class="shn-holo-reticle" cx="32" cy="32" r="27.5" stroke="rgba(126,232,255,0.44)" stroke-width="1" stroke-dasharray="3.5 5.5 1.5 5.5"/>' +
        // 半透明球核
        '<circle cx="32" cy="32" r="20.5" fill="url(#shnHoloCoreGrad)"/>' +
        // 全息微光大洲与经纬网（裁剪在球内，微倾 16 度）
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
        // 球面高亮边与左上玻璃反光
        '<circle cx="32" cy="32" r="20.5" stroke="url(#shnHoloRimGrad)" stroke-width="1.35"/>' +
        '<ellipse cx="25.2" cy="22.8" rx="6.2" ry="3.2" transform="rotate(-28 25.2 22.8)" fill="rgba(232,252,255,0.36)"/>' +
        // 鎏金倾角星环与巡航信标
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

    // 统一鼠标/触屏拖拽（位移 < 6px 视为点击直接展开全屏，>= 6px 拖拽并记忆位置）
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

  function pushLiveUpdateIfNeeded(reason) {
    if (rt.destroyed) return;
    var p = buildFabOpenPayload();
    var activeFemCount = p.stat && p.stat.当前在场互动女性 && typeof p.stat.当前在场互动女性 === 'object'
      ? Object.keys(p.stat.当前在场互动女性).length : 0;
    var proseTail = String(p.latestProse || '').slice(-120);
    var sig = [p.chatId || '', p.locText || '', p.theme || '', activeFemCount, (p.recentLocations || []).join('|'), proseTail].join('::');
    if (rt.fabEl) {
      var nextTitle = p.locText
        ? ('当前位置：' + p.locText + ' · 点击展开' + MODULE_NAME + '（可拖拽）')
        : ('点击展开全屏 ' + MODULE_NAME + '（可拖拽移动位置）');
      if (rt.lastLocTitle !== nextTitle) {
        rt.lastLocTitle = nextTitle;
        rt.fabEl.title = nextTitle;
      }
    }
    if (!rt.isOpen || !rt.frameReady) return;
    if (reason === 'poll' && sig === rt.lastSyncSig) return;
    rt.lastSyncSig = sig;
    pushSyncPayload({
      stat: p.stat,
      locText: p.locText,
      recentLocations: p.recentLocations,
      latestProse: p.latestProse || '',
      openingText: p.openingText || '',
      companionsLocations: p.companionsLocations || [],
      chatId: p.chatId,
      theme: p.theme,
      reason: reason === 'chat_changed' ? 'chat_changed' : 'live_update',
      openSeq: rt.openSeq
    });
  }

  function scheduleLiveSync(reason) {
    if (rt.destroyed) return;
    clearTimeout(rt.liveSyncTimer);
    clearTimeout(rt.liveSyncFollowTimer);
    rt.liveSyncTimer = setTimeout(function () {
      pushLiveUpdateIfNeeded(reason || 'live_update');
    }, 280);
    // 二次延迟同步：防 MVU 异步解析 <UpdateVariable> 尚未落盘导致读到上一楼旧位置
    rt.liveSyncFollowTimer = setTimeout(function () {
      pushLiveUpdateIfNeeded('poll');
    }, 1280);
  }

  function bindSTEvents() {
    var ctx = getSTContext();
    var et = ctx && (ctx.event_types || ctx.eventTypes);
    if (!ctx || !ctx.eventSource || !et) return;
    var es = ctx.eventSource;
    var msgEvents = [
      et.MESSAGE_RECEIVED,
      et.MESSAGE_UPDATED,
      et.MESSAGE_EDITED,
      et.MESSAGE_SWIPED,
      et.CHARACTER_MESSAGE_RENDERED
    ].filter(Boolean);
    msgEvents.forEach(function (evName) {
      var fn = function () { scheduleLiveSync('live_update'); };
      es.on(evName, fn);
      rt.stListeners.push({ es: es, evName: evName, fn: fn });
    });
    if (et.CHAT_CHANGED) {
      var chatFn = function () {
        rt.lastSyncSig = '';
        syncFabVisibility();
        scheduleLiveSync('chat_changed');
      };
      es.on(et.CHAT_CHANGED, chatFn);
      rt.stListeners.push({ es: es, evName: et.CHAT_CHANGED, fn: chatFn });
    }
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
    pushLiveUpdateIfNeeded('poll');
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
      '<div id="shn-em-load-msg" style="font-size:13px;color:#b6c2d4;">正在双镜像加载 3D 地球仪与全球 39 组 2.5D 实景引擎...</div>' +
      '<button type="button" id="shn-em-load-close" style="margin-top:8px;padding:7px 18px;border-radius:999px;border:1px solid rgba(230,194,120,0.55);background:rgba(230,194,120,0.16);color:#f2cf84;font-size:12.5px;font-weight:700;cursor:pointer;">取消返回酒馆</button>';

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
        recentLocations: Array.isArray(payload.recentLocations) ? payload.recentLocations : [],
        latestProse: typeof payload.latestProse === 'string' ? payload.latestProse : '',
        openingText: typeof payload.openingText === 'string' ? payload.openingText : '',
        companionsLocations: Array.isArray(payload.companionsLocations) ? payload.companionsLocations : [],
        chatId: payload.chatId || '',
        reason: payload.reason || 'live_update',
        openSeq: Number(payload.openSeq) || 0,
        stat: payload.stat || null
      }, '*');
    } catch (_ePost) {}
  }

  function openMap(opts) {
    if (rt.destroyed) return false;
    opts = opts || {};
    var overlay = ensureOverlayDom();
    rt.isOpen = true;
    rt.openSeq = (rt.openSeq || 0) + 1;
    rt.usedNativeFs = false;
    if (typeof opts.fillInput === 'function') rt.lastFillFn = opts.fillInput;

    overlay.style.display = 'block';
    syncFabVisibility();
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

    var chatCtx = readChatLocationContext();
    var statObj = opts.stat || chatCtx.stat || readLatestStatFromHost();
    var locText = opts.locText || chatCtx.locText || (statObj && statObj.user && (statObj.user.位置 || statObj.user.location)) || '';
    var recentLocations = Array.isArray(opts.recentLocations) ? opts.recentLocations : (chatCtx.recentLocations || []);
    var latestProse = typeof opts.latestProse === 'string' ? opts.latestProse : (chatCtx.latestProse || '');
    var openingText = typeof opts.openingText === 'string' ? opts.openingText : (chatCtx.openingText || '');
    var companionsLocations = Array.isArray(opts.companionsLocations) ? opts.companionsLocations : (chatCtx.companionsLocations || []);
    var chatId = opts.chatId || chatCtx.chatId || '';
    var theme = opts.theme || 'obsidian';
    pushSyncPayload({
      stat: statObj,
      locText: String(locText || ''),
      recentLocations: recentLocations,
      latestProse: latestProse,
      openingText: openingText,
      companionsLocations: companionsLocations,
      chatId: chatId,
      theme: theme,
      reason: 'open',
      openSeq: rt.openSeq
    });

    if (rt.frameReady && rt.loadingEl) rt.loadingEl.style.display = 'none';
    loadMapHtmlIfNeeded();
    return true;
  }

  function closeMap(fromFsExit) {
    if (!rt.isOpen && (!rt.overlayEl || rt.overlayEl.style.display === 'none')) return;
    rt.isOpen = false;
    var hadFs = rt.usedNativeFs;
    rt.usedNativeFs = false;
    if (rt.overlayEl) rt.overlayEl.style.display = 'none';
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
      // 用户按物理 ESC 退出系统全屏时，同步收起全屏地图回到酒馆
      closeMap(true);
    }
  }

  function onKeyDown(ev) {
    if (ev.key === 'Escape' && rt.isOpen) {
      closeMap(false);
    }
  }

  // ==================== 独立生图宿主桥接（智绘姬 st-chatu8 事件总线 + 酒馆防跨域代理） ====================
  function discoverZhihuijiBuses() {
    var found = [];
    var seen = Object.create(null);
    function pushBus(item) {
      if (!item || seen[item.id]) return;
      seen[item.id] = true;
      found.push(item);
    }
    var wins = [hostWin];
    if (window !== hostWin) wins.push(window);
    for (var i = 0; i < wins.length; i++) {
      var w = wins[i];
      if (!w) continue;
      try {
        var ctx = w.SillyTavern && typeof w.SillyTavern.getContext === 'function' ? w.SillyTavern.getContext() : null;
        var es = ctx && ctx.eventSource;
        if (es && typeof es.emit === 'function' && typeof es.on === 'function' && typeof es.removeListener === 'function') {
          pushBus({
            id: 'st-es-' + i,
            rank: 0,
            tag: 'SillyTavern.eventSource',
            reqType: 'generate-image-request',
            resType: 'generate-image-response',
            emit: function (t, p) { return es.emit(t, p); },
            on: function (t, fn) { return es.on(t, fn); },
            off: function (t, fn) { return es.removeListener(t, fn); }
          });
        }
      } catch (_eEs) {}
      try {
        if (typeof w.eventEmit === 'function' && typeof w.eventOn === 'function' && typeof w.eventRemoveListener === 'function') {
          var reqT = (w.EventType && w.EventType.GENERATE_IMAGE_REQUEST) || 'generate-image-request';
          var resT = (w.EventType && w.EventType.GENERATE_IMAGE_RESPONSE) || 'generate-image-response';
          pushBus({
            id: 'bare-' + i,
            rank: 1,
            tag: '全局事件总线',
            reqType: String(reqT),
            resType: String(resT),
            emit: function (t, p) { return w.eventEmit(t, p); },
            on: function (t, fn) { return w.eventOn(t, fn); },
            off: function (t, fn) { return w.eventRemoveListener(t, fn); }
          });
        }
      } catch (_eBare) {}
      try {
        var th = w.TavernHelper;
        if (th && typeof th.eventEmit === 'function' && typeof th.eventOn === 'function' && typeof th.eventRemoveListener === 'function') {
          pushBus({
            id: 'th-' + i,
            rank: 2,
            tag: 'TavernHelper总线',
            reqType: 'generate-image-request',
            resType: 'generate-image-response',
            emit: function (t, p) { return th.eventEmit(t, p); },
            on: function (t, fn) { return th.eventOn(t, fn); },
            off: function (t, fn) { return th.eventRemoveListener(t, fn); }
          });
        }
      } catch (_eTh) {}
    }
    found.sort(function (a, b) { return a.rank - b.rank; });
    return found;
  }

  function probeZhihuijiHost() {
    var st = hostWin.SillyTavern || window.SillyTavern;
    var ctx = null;
    try { ctx = st && typeof st.getContext === 'function' ? st.getContext() : null; } catch (_e) {}
    var inHost = Boolean(ctx || hostWin.TavernHelper || window.TavernHelper);
    var cfg = ctx && ctx.extensionSettings ? ctx.extensionSettings['st-chatu8'] : null;
    var buses = discoverZhihuijiBuses();
    var present = Boolean(cfg && typeof cfg === 'object');
    var enabled = present ? (cfg.scriptEnabled === true || cfg.scriptEnabled === 'true') : false;
    var mode = present ? String(cfg.mode || '') : '';
    var issue = '';
    if (!inHost) issue = '未检测到 SillyTavern 宿主环境';
    else if (!present && !buses.length) issue = '未安装或未启用智绘姬（st-chatu8）扩展';
    else if (present && !enabled) issue = '智绘姬总开关未开启（请在扩展设置中开启）';
    else if (present && !mode) issue = '智绘姬生图模式未配置';
    else if (!buses.length) issue = '未找到酒馆事件总线（eventSource 不可达）';
    return {
      inHost: inHost,
      available: buses.length > 0 && (!present || (enabled && !!mode)),
      present: present,
      enabled: enabled,
      mode: mode,
      busTag: buses[0] ? buses[0].tag : '',
      issue: issue
    };
  }

  function runZhihuijiGenerateHost(payload) {
    return new Promise(function (resolve, reject) {
      var buses = discoverZhihuijiBuses();
      var diag = probeZhihuijiHost();
      if (!buses.length) {
        reject(new Error(diag.issue || '未检测到智绘姬事件总线，请确认已启用 st-chatu8 扩展'));
        return;
      }
      if (diag.present && diag.issue) {
        reject(new Error(diag.issue));
        return;
      }
      var reqId = 'shn_em_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
      var timeoutMs = Math.max(15000, Math.min(300000, Number(payload.timeoutMs) || 120000));
      var done = false;
      var listeners = [];
      function cleanup() {
        for (var i = 0; i < listeners.length; i++) {
          try { listeners[i].bus.off(listeners[i].bus.resType, listeners[i].fn); } catch (_eOff) {}
        }
        listeners = [];
        clearTimeout(timer);
      }
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        cleanup();
        reject(new Error('智绘姬生图超时（' + Math.round(timeoutMs / 1000) + 's），请在智绘姬任务日志查看状态'));
      }, timeoutMs);

      for (var bi = 0; bi < buses.length; bi++) {
        (function (bus) {
          var handler = function (resp) {
            if (done || !resp || String(resp.id || '') !== reqId) return;
            done = true;
            cleanup();
            if (resp.success === false || resp.error) {
              reject(new Error(String(resp.error || '智绘姬返回生图失败')));
              return;
            }
            var imgData = resp.imageData || resp.image || resp.url || '';
            if (!imgData) {
              reject(new Error('智绘姬返回成功但未包含图片数据'));
              return;
            }
            resolve({ imageData: imgData, id: reqId });
          };
          try {
            bus.on(bus.resType, handler);
            listeners.push({ bus: bus, fn: handler });
          } catch (_eOn) {}
        })(buses[bi]);
      }

      var reqPayload = {
        id: reqId,
        prompt: String(payload.prompt || ''),
        width: Number(payload.width) || 1344,
        height: Number(payload.height) || 768,
        change: String(payload.change || '')
      };
      try {
        var r = buses[0].emit(buses[0].reqType, reqPayload);
        if (r && typeof r.catch === 'function') r.catch(function () {});
      } catch (err) {
        if (!done) {
          done = true;
          cleanup();
          reject(new Error('向智绘姬发送生图请求失败：' + ((err && err.message) || err)));
        }
      }
    });
  }

  function getStRequestHeaders() {
    var st = hostWin.SillyTavern || window.SillyTavern;
    var ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
    var headers = { 'Content-Type': 'application/json' };
    try {
      if (ctx && typeof ctx.getRequestHeaders === 'function') {
        headers = Object.assign({}, ctx.getRequestHeaders(), { 'Content-Type': 'application/json' });
      }
    } catch (_eH) {}
    return headers;
  }

  function formatSafeAuthHeaderYaml(apiKey) {
    var clean = String(apiKey || '').replace(/["\\\r\n]/g, '').trim();
    return clean ? ('Authorization: "Bearer ' + clean + '"') : '';
  }

  function buildProxyOpenAiBaseCandidates(rawUrl) {
    var b = String(rawUrl || '').trim().replace(/\/+$/, '')
      .replace(/\/chat\/completions$/i, '')
      .replace(/\/images\/generations$/i, '')
      .replace(/\/models$/i, '')
      .replace(/\/+$/, '');
    if (!b) return [];
    if (/\/v\d+(?:alpha|beta)?$/i.test(b)) return [b];
    return [b + '/v1', b];
  }

  function normalizeProxyGeminiBase(rawUrl) {
    return String(rawUrl || '').trim().replace(/\/+$/, '')
      .replace(/\/models\/[^/?#]+:(?:generateContent|streamGenerateContent).*$/i, '')
      .replace(/\/models(?:\?.*)?$/i, '')
      .replace(/\/v1(?:alpha|beta)?$/i, '')
      .replace(/\/+$/, '');
  }

  async function runFetchModelsStProxyHost(payload) {
    var headers = getStRequestHeaders();
    var protocol = String(payload.protocol || 'openai_chat');
    if (protocol === 'gemini_native') {
      var gBody = {
        chat_completion_source: 'makersuite',
        reverse_proxy: normalizeProxyGeminiBase(payload.baseUrl),
        proxy_password: String(payload.apiKey || '').trim()
      };
      var gResp = await hostWin.fetch('/api/backends/chat-completions/status', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(gBody)
      });
      var gText = await gResp.text();
      if (!gResp.ok) throw new Error('酒馆后端代理拉取 Gemini 模型失败 HTTP ' + gResp.status + '：' + gText.slice(0, 160));
      return gText;
    }

    var bases = buildProxyOpenAiBaseCandidates(payload.baseUrl);
    if (!bases.length) throw new Error('请先填写接口 Base URL');
    var lastErr = null;
    for (var i = 0; i < bases.length; i++) {
      var body = {
        chat_completion_source: 'custom',
        custom_url: bases[i],
        custom_include_headers: formatSafeAuthHeaderYaml(payload.apiKey)
      };
      var resp = await hostWin.fetch('/api/backends/chat-completions/status', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(body)
      });
      var text = await resp.text();
      if (resp.ok) return text;
      lastErr = new Error('酒馆后端代理拉取模型失败 HTTP ' + resp.status + '：' + text.slice(0, 160));
      if (resp.status === 401 || resp.status === 403) break;
    }
    throw lastErr || new Error('酒馆后端代理拉取模型失败');
  }

  async function runTextLlmStProxyHost(payload) {
    var headers = getStRequestHeaders();
    var protocol = String(payload.protocol || 'openai_chat');
    var messages = Array.isArray(payload.messages) ? payload.messages : [];
    var model = String(payload.model || '').trim();
    if (!model) throw new Error('文本模型名称不能为空');

    if (protocol === 'gemini_native') {
      var gBody = {
        chat_completion_source: 'makersuite',
        reverse_proxy: normalizeProxyGeminiBase(payload.baseUrl),
        proxy_password: String(payload.apiKey || '').trim(),
        model: model,
        messages: messages,
        enable_web_search: Boolean(payload.enableWebSearch),
        temperature: typeof payload.temperature === 'number' ? payload.temperature : 0.4,
        max_tokens: Number(payload.maxTokens) || 1024,
        stream: false
      };
      var gResp = await hostWin.fetch('/api/backends/chat-completions/generate', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(gBody)
      });
      var gText = await gResp.text();
      if (!gResp.ok) {
        var gErr = new Error('酒馆后端代理 (Gemini文本) HTTP ' + gResp.status + '：' + gText.slice(0, 180));
        gErr.httpStatus = gResp.status;
        throw gErr;
      }
      return gText;
    }

    var bases = buildProxyOpenAiBaseCandidates(payload.baseUrl);
    if (!bases.length) throw new Error('请先填写文本模型 Base URL');
    var nativeSearchRe = /(?::online$|\bsonar\b|perplexity|search|online|\bnet\b)/i;
    var extraBody = (payload.enableWebSearch && !nativeSearchRe.test(model))
      ? 'web_search_options:\n  search_context_size: medium'
      : '';
    var lastErr = null;
    for (var i = 0; i < bases.length; i++) {
      var body = {
        chat_completion_source: 'custom',
        custom_url: bases[i],
        custom_include_headers: formatSafeAuthHeaderYaml(payload.apiKey),
        custom_include_body: extraBody,
        model: model,
        messages: messages,
        temperature: typeof payload.temperature === 'number' ? payload.temperature : 0.4,
        max_tokens: Number(payload.maxTokens) || 1024,
        stream: false
      };
      var resp = await hostWin.fetch('/api/backends/chat-completions/generate', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(body)
      });
      var text = await resp.text();
      if (resp.ok) return text;
      var err = new Error('酒馆后端代理 (文本模型) HTTP ' + resp.status + '：' + text.slice(0, 180));
      err.httpStatus = resp.status;
      lastErr = err;
      if (resp.status === 404 && i + 1 < bases.length) continue;
      throw err;
    }
    throw lastErr || new Error('酒馆后端代理调用文本模型失败');
  }

  async function runBananaStProxyHost(payload) {
    var headers = getStRequestHeaders();
    var bases = buildProxyOpenAiBaseCandidates(payload.baseUrl);
    if (!bases.length) throw new Error('请先填写 Banana Base URL');
    var lastErr = null;
    for (var i = 0; i < bases.length; i++) {
      var body = {
        chat_completion_source: 'custom',
        custom_url: bases[i],
        custom_include_headers: formatSafeAuthHeaderYaml(payload.apiKey),
        model: String(payload.model || 'gemini-3-pro-image-preview'),
        messages: Array.isArray(payload.messages) ? payload.messages : [],
        size: String(payload.size || '2048x1152'),
        stream: false
      };
      var resp = await hostWin.fetch('/api/backends/chat-completions/generate', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(body)
      });
      var text = await resp.text();
      if (resp.ok) return text;
      lastErr = new Error('酒馆后端代理 HTTP ' + resp.status + '：' + text.slice(0, 180));
      if (resp.status === 404 && i + 1 < bases.length) continue;
      throw lastErr;
    }
    throw lastErr || new Error('酒馆后端代理调用失败');
  }

  var PUBLIC_IMAGE_HOST_ALLOWLIST = [
    'upload.wikimedia.org',
    'commons.wikimedia.org',
    'restapi.amap.com',
    'aos-comment.amap.com',
    'store.is.autonavi.com',
    'api.map.baidu.com'
  ];

  async function runFetchPublicImageHost(payload) {
    var rawUrl = String((payload && payload.url) || '').trim();
    var parsed;
    try { parsed = new URL(rawUrl); } catch (_eU) { throw new Error('无效图片 URL'); }
    if (parsed.protocol !== 'https:') throw new Error('仅允许 HTTPS 公开实景图片');
    var hostOk = PUBLIC_IMAGE_HOST_ALLOWLIST.some(function (h) {
      return parsed.hostname === h || parsed.hostname.endsWith('.' + h);
    });
    if (!hostOk) throw new Error('域名不在公开实景图白名单内：' + parsed.hostname);
    var ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var tm = ac ? setTimeout(function () { try { ac.abort(); } catch (_e) {} }, 6500) : 0;
    try {
      var resp = await hostWin.fetch(rawUrl, { method: 'GET', signal: ac ? ac.signal : undefined });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      var blob = await resp.blob();
      if (!blob || blob.size > 4 * 1024 * 1024) throw new Error('图片体积超限');
      var dataUrl = await new Promise(function (resolve, reject) {
        var fr = new FileReader();
        fr.onloadend = function () { resolve(String(fr.result || '')); };
        fr.onerror = function () { reject(new Error('图片转码失败')); };
        fr.readAsDataURL(blob);
      });
      return { dataUrl: dataUrl };
    } finally {
      if (tm) clearTimeout(tm);
    }
  }

  var PUBLIC_JSON_HOST_ALLOWLIST = [
    'geocode.arcgis.com',
    'nominatim.openstreetmap.org',
    'photon.komoot.io',
    'restapi.amap.com',
    'api.map.baidu.com'
  ];

  async function runFetchPublicJsonHost(payload) {
    var rawUrl = String((payload && payload.url) || '').trim();
    var parsed;
    try { parsed = new URL(rawUrl); } catch (_eU) { throw new Error('无效地理编码 URL'); }
    if (parsed.protocol !== 'https:') throw new Error('仅允许 HTTPS 公开地理编码接口');
    var hostOk = PUBLIC_JSON_HOST_ALLOWLIST.some(function (h) {
      return parsed.hostname === h || parsed.hostname.endsWith('.' + h);
    });
    if (!hostOk) throw new Error('域名不在地理编码白名单内：' + parsed.hostname);
    var ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var tm = ac ? setTimeout(function () { try { ac.abort(); } catch (_e) {} }, Number(payload && payload.timeoutMs) || 6500) : 0;
    try {
      var resp = await hostWin.fetch(rawUrl, { method: 'GET', headers: { 'Accept': 'application/json' }, signal: ac ? ac.signal : undefined });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      var jsonData = await resp.json();
      return { data: jsonData };
    } finally {
      if (tm) clearTimeout(tm);
    }
  }

  function handleImgGenRpc(ev, data) {
    var srcWin = ev.source || (rt.iframeEl && rt.iframeEl.contentWindow);
    var reply = function (ok, resultOrErr) {
      if (!srcWin) return;
      try {
        srcWin.postMessage({
          type: 'shn-earth-map-imggen-rpc-res',
          rpcId: data.rpcId,
          ok: ok,
          result: ok ? resultOrErr : null,
          error: ok ? '' : String((resultOrErr && resultOrErr.message) || resultOrErr || '未知错误')
        }, '*');
      } catch (_eRp) {}
    };
    if (data.action === 'zhihuiji_probe') {
      reply(true, probeZhihuijiHost());
    } else if (data.action === 'zhihuiji_generate') {
      runZhihuijiGenerateHost(data.payload || {}).then(function (res) { reply(true, res); }, function (err) { reply(false, err); });
    } else if (data.action === 'banana_st_proxy') {
      runBananaStProxyHost(data.payload || {}).then(function (res) { reply(true, res); }, function (err) { reply(false, err); });
    } else if (data.action === 'fetch_models_st_proxy') {
      runFetchModelsStProxyHost(data.payload || {}).then(function (res) { reply(true, res); }, function (err) { reply(false, err); });
    } else if (data.action === 'text_llm_st_proxy') {
      runTextLlmStProxyHost(data.payload || {}).then(function (res) { reply(true, res); }, function (err) { reply(false, err); });
    } else if (data.action === 'fetch_public_image') {
      runFetchPublicImageHost(data.payload || {}).then(function (res) { reply(true, res); }, function (err) { reply(false, err); });
    } else if (data.action === 'fetch_public_json') {
      runFetchPublicJsonHost(data.payload || {}).then(function (res) { reply(true, res); }, function (err) { reply(false, err); });
    } else {
      reply(false, '未知生图 RPC 动作：' + data.action);
    }
  }

  function onMessage(ev) {
    var data = ev.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'shn-earth-map-close' && (rt.isOpen || (rt.overlayEl && rt.overlayEl.style.display !== 'none'))) {
      closeMap(false);
      return;
    }
    if (!rt.iframeEl || ev.source !== rt.iframeEl.contentWindow) return;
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
    } else if (data.type === 'shn-earth-map-imggen-rpc' && data.rpcId) {
      handleImgGenRpc(ev, data);
    }
  }

  function destroyRuntime() {
    if (rt.destroyed) return;
    rt.destroyed = true;
    closeMap(false);
    clearInterval(rt.syncTimer);
    clearTimeout(rt.liveSyncTimer);
    clearTimeout(rt.liveSyncFollowTimer);
    for (var i = 0; i < rt.stListeners.length; i++) {
      try {
        var l = rt.stListeners[i];
        if (l.es && typeof l.es.removeListener === 'function') l.es.removeListener(l.evName, l.fn);
      } catch (_eRm) {}
    }
    rt.stListeners = [];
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
  bindSTEvents();
  rt.syncTimer = setInterval(syncFabVisibility, 1500);
  setTimeout(syncFabVisibility, 300);

  hostWin.__SHN_EARTH_MAP__ = {
    version: VERSION,
    name: MODULE_NAME,
    mirrors: activeMirrors.slice(),
    open: openMap,
    close: function () { closeMap(false); },
    sync: pushSyncPayload,
    refreshFab: syncFabVisibility,
    isOpen: function () { return rt.isOpen; },
    imageGen: {
      probeZhihuiji: probeZhihuijiHost,
      getConfig: function () {
        try { return JSON.parse(hostWin.localStorage.getItem('shn_earth_map_imggen_cfg_v1') || 'null'); } catch (_e) { return null; }
      },
      setConfig: function (cfg) {
        try { hostWin.localStorage.setItem('shn_earth_map_imggen_cfg_v1', JSON.stringify(cfg)); return true; } catch (_e) { return false; }
      }
    },
    destroy: destroyRuntime
  };

  try { hostWin.dispatchEvent(new CustomEvent('shn-earth-map-ready', { detail: { version: VERSION, name: MODULE_NAME } })); } catch (_eEvt) {}
  console.log('[万界神豪] ' + MODULE_NAME + ' ' + VERSION + ' 独立全屏全息悬浮引擎已就绪（镜像：' + activeMirrors[0] + '）');
})();
