# 都市地图 · v1.0.0（Earth-map）

> **模块名称**：`都市地图`  
> **当前版本**：`v1.0.0`  
> **适用项目**：《万界神豪》现代现实平行都市（`modern`）独立全屏交互地球仪与全球 2.5D 实景模块  
> **独立云端入口（gcore + testingcf 双镜像）**：
> - 主镜像：`https://gcore.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.0/index.js`
> - 备镜像：`https://testingcf.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.0/index.js`

---

## 核心特性

1. **真·绝对全屏接管**：从《万界神豪》状态栏「位置」栏点击 `🌍 都市地图`，直接挂载到 SillyTavern 顶层窗口并同步触发浏览器原生 `Fullscreen API`（接管整个物理屏幕，iOS Safari 自动优雅降级为 `100vw × 100dvh` 铺满视口）；按 `ESC`、点右上角 `✕ 退出全屏` 或点击行动句预填进酒馆输入框后均自动收起回到聊天。
2. **真实太空 3D 地球仪 + 17 座 2.5D 城市细金引线全展示**：单块 MapLibre GL JS v5 WebGL 画布（0ms 离线蓝海绿地兜底 + Esri/高德双源卫星地球），全部 17 座 2.5D 城市以极细鎏金引线无重叠散开、带双热区角标（点城名无极飞入街道，点 `5景/3景/2.5D` 角标一键直进 2.5D 实景）。
3. **全球统一纯中文矢量图 + 国内直连兜底**：滚轮无极平滑叠化为 OpenFreeMap 曜石鎏金 / 极简白昼全中文矢量图；内置国内网络超时检测与高德中文路网一键兜底。
4. **31 城 · 96 实坐标地标 · 39 组（78 张）轻量 WebP 日夜 2.5D 实景**：按需懒加载（全量 78 张共约 31.5 MB），覆盖上海（5 景）、北京/香港/东京/纽约/巴黎/伦敦/迪拜/新加坡/首尔（各 3 景，支持画板内一键横切）及深圳/广州/杭州/成都/重庆/澳门/三亚（中国 7 城均配 3–4 处地标与城市全景 2.5D）。
5. **与《万界神豪》实时存档只读联动**：自动读取 `user.位置`、`user.名下资产` 与 `后宫状态 / 当前在场互动女性` 并只读聚合至对应城市/地标卡片，自动同步酒馆浅色/暗金皮肤，行动句直填真实 `#send_textarea`（绝不自动发送）。

---

## 酒馆助手独立脚本挂载示例

```javascript
// 万界神豪 · 都市地图 v1.0.0 双镜像云端加载器 @v1.0.0
(async () => {
  const URLS = [
    'https://gcore.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.0/index.js',
    'https://testingcf.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.0/index.js',
  ];
  for (const url of URLS) {
    try { await import(url); return; } catch (e) { console.warn('[万界神豪·都市地图] CDN retry:', url, e); }
  }
  console.error('[万界神豪·都市地图] 全部镜像加载失败：Earth-map@v1.0.0/index.js');
})();
```
