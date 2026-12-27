# 都市地图 · v1.0.1（Earth-map）

> **模块名称**：`都市地图`  
> **当前版本**：`v1.0.1`  
> **适用项目**：《万界神豪》现代现实平行都市（`modern`）独立全屏交互地球仪与全球 2.5D 实景模块  
> **独立云端入口（gcore + testingcf 双镜像）**：
> - 主镜像：`https://gcore.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.1/index.js`
> - 备镜像：`https://testingcf.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.1/index.js`

---

## 核心特性

1. **独立圆形半透明全息地球悬浮按钮 + 真·绝对全屏接管**：不再占用状态栏位置行，直接在酒馆顶层窗口挂载可拖拽、记忆位置、仅现代都市（`modern`）显示的**圆形半透明全息地球悬浮按钮**（`#shn-earth-map-fab`）；点击即刻展开全屏并同步触发浏览器原生 `Fullscreen API`（iOS Safari 自动降级为 `100vw × 100dvh` 铺满视口）；按 `ESC`、点右上角 `✕ 退出全屏` 或预填行动句后自动收起回到聊天。
2. **严格纯中文过滤（零外语混入）**：默认 `中 纯中文` 模式对 `name:zh*` 与 `name:nonlatin` 逐位校验汉字区（`U+4E00–U+9FFF` / `U+3400–U+4DBF`），彻底阻断阿拉伯语、阿姆哈拉语、西里尔文、韩文谚文、日文假名与拉丁字母混入，同时完整保留国内中文路名、区县与商圈标注。
3. **真实太空 3D 地球仪 + 17 座 2.5D 城市细金引线全展示**：单块 MapLibre GL JS v5 WebGL 画布（0ms 离线蓝海绿地兜底 + Esri/高德双源卫星地球），全部 17 座 2.5D 城市以极细鎏金引线无重叠散开、带双热区角标（点城名无极飞入街道，点 `5景/3景/2.5D` 角标一键直进 2.5D 实景）。
4. **31 城 · 96 实坐标地标 · 39 组（78 张）轻量 WebP 日夜 2.5D 实景**：按需懒加载（全量 78 张共约 31.5 MB），覆盖上海（5 景）、北京/香港/东京/纽约/巴黎/伦敦/迪拜/新加坡/首尔（各 3 景，支持画板内一键横切）及深圳/广州/杭州/成都/重庆/澳门/三亚。
5. **与《万界神豪》实时存档只读联动**：自动读取 `user.位置`、`user.名下资产` 与 `后宫状态 / 当前在场互动女性` 并只读聚合至对应城市/地标卡片，自动同步酒馆浅色/暗金皮肤，行动句直填真实 `#send_textarea`（绝不自动发送）。

---

## 酒馆助手独立脚本挂载示例

```javascript
// 万界神豪 · 都市地图 v1.0.1 双镜像云端加载器 @v1.0.1
(async () => {
  const URLS = [
    'https://gcore.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.1/index.js',
    'https://testingcf.jsdelivr.net/gh/yizichen123/Earth-map@v1.0.1/index.js',
  ];
  for (const url of URLS) {
    try { await import(url); return; } catch (e) { console.warn('[万界神豪·都市地图] CDN retry:', url, e); }
  }
  console.error('[万界神豪·都市地图] 全部镜像加载失败：Earth-map@v1.0.1/index.js');
})();
```
