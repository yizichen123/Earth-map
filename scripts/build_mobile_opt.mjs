// Earth-map 移动端极速资源构建脚本：
// 1. 将 5 份 data/*.js 合并去注释压缩为单文件 data/bundle.min.js（请求数 6 路 -> 2 路）
// 2. 用本机无头 Chrome Canvas 批量将 78 张 2K assets/*.webp 压出 1280x720 移动端轻量图 assets_m/*.webp
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';

const ROOT = 'D:/AI Coding/修神豪666/Earth-map';
const DATA_FILES = [
  'data/world_globe_geo.js',
  'data/world_atlas_data.js',
  'data/modern_4level_data.js',
  'data/global_25d_scenes.js',
  'data/cn_global_geo_index.js',
  'data/real_photo_grounder.js',
  'data/obsidian_vector_styles.js'
];

// 1. Build data/bundle.min.js (safe whitespace/comment trim without breaking string literals)
let rawSum = 0;
const parts = DATA_FILES.map(rel => {
  const full = path.join(ROOT, rel);
  const src = fs.readFileSync(full, 'utf8');
  rawSum += Buffer.byteLength(src, 'utf8');
  // Strip pure full-line // comments and trim leading indentation safely
  const slim = src
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0 && !l.startsWith('//'))
    .join('\n');
  return `/* ${rel} */\n${slim}`;
});
const bundleOut = parts.join('\n;\n') + '\n';
const bundlePath = path.join(ROOT, 'data/bundle.min.js');
fs.writeFileSync(bundlePath, bundleOut, 'utf8');
const chk = spawnSync(process.execPath, ['--check', bundlePath], { encoding: 'utf8' });
if (chk.status !== 0) throw new Error('bundle.min.js syntax error:\n' + chk.stderr);
console.log(`✔ data/bundle.min.js: ${(rawSum/1024).toFixed(1)} KB -> ${(Buffer.byteLength(bundleOut,'utf8')/1024).toFixed(1)} KB (syntax PASS)`);

// Also sync obsidian_vector_styles.js to previews copy
fs.copyFileSync(
  path.join(ROOT, 'data/obsidian_vector_styles.js'),
  'D:/AI Coding/修神豪666/都市神豪-完整版/previews/modern_globe_obsidian/obsidian_vector_styles.js'
);

// 2. Generate 78 mobile 1280x720 WebP assets into assets_m/
const srcDir = path.join(ROOT, 'assets');
const dstDir = path.join(ROOT, 'assets_m');
fs.mkdirSync(dstDir, { recursive: true });
const webps = fs.readdirSync(srcDir).filter(f => f.endsWith('.webp')).sort();
const forceRegen = process.argv.includes('--regen-webp');
const todo = forceRegen ? webps : webps.filter(f => !fs.existsSync(path.join(dstDir, f)));
console.log(`Mobile 720p WebP assets: total=${webps.length}, toGenerate=${todo.length}`);

if (todo.length > 0) {
  const server = http.createServer((req, res) => {
    const clean = decodeURIComponent((req.url || '/').split('?')[0].replace(/^\//, ''));
    if (clean === '') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<!DOCTYPE html><html><body>ready</body></html>');
      return;
    }
    const fp = path.join(srcDir, clean);
    if (!fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'Content-Type': 'image/webp' });
    fs.createReadStream(fp).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();

  const chromePath = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ].find(p => fs.existsSync(p));
  if (!chromePath) throw new Error('Chrome not found');

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'shn-mwebp-'));
  const cdpPort = 19860 + Math.floor(Math.random() * 120);
  const chrome = spawn(chromePath, [
    '--headless=new', '--no-first-run', '--no-default-browser-check',
    `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: 'ignore' });

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let wsUrl = null;
  for (let t = 0; t < 50; t++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
      const page = list.find(x => x.type === 'page');
      if (page?.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch {}
    await sleep(150);
  }
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  let seq = 1;
  const pending = new Map();
  ws.addEventListener('message', ev => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = seq++; pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

  try {
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await sleep(300);

    for (let i = 0; i < todo.length; i++) {
      const name = todo[i];
      const expr = `(async () => {
        const img = new Image();
        img.src = 'http://127.0.0.1:${port}/${encodeURIComponent(name)}';
        await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('load fail')); });
        const tw = 960, th = Math.round(960 * img.naturalHeight / img.naturalWidth);
        const cv = document.createElement('canvas');
        cv.width = tw; cv.height = th;
        const ctx = cv.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, tw, th);
        return cv.toDataURL('image/webp', 0.74).split(',')[1];
      })()`;
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(`Failed ${name}: ${r.exceptionDetails.text}`);
      fs.writeFileSync(path.join(dstDir, name), Buffer.from(r.result.value, 'base64'));
      if ((i + 1) % 20 === 0 || i + 1 === todo.length) {
        console.log(`  Encoded ${i + 1}/${todo.length}...`);
      }
    }
  } finally {
    ws.close();
    chrome.kill();
    server.close();
    await sleep(250);
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

let origTotal = 0, mobTotal = 0, mobSizes = [];
for (const f of webps) {
  origTotal += fs.statSync(path.join(srcDir, f)).size;
  const ms = fs.statSync(path.join(dstDir, f)).size;
  mobTotal += ms;
  mobSizes.push(ms);
}
mobSizes.sort((a, b) => a - b);
console.log(`✔ All ${webps.length} mobile WebPs ready: ${(origTotal/1024/1024).toFixed(2)} MB -> ${(mobTotal/1024/1024).toFixed(2)} MB (min=${(mobSizes[0]/1024).toFixed(0)}KB, median=${(mobSizes[Math.floor(mobSizes.length/2)]/1024).toFixed(0)}KB, max=${(mobSizes.at(-1)/1024).toFixed(0)}KB)`);
