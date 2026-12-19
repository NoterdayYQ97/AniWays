// Minimal CDP driver for AniWays v0.01 (no deps; uses Node 24 WebSocket)
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, '..');
const outDir = path.join(__dirname, 'out');
fs.mkdirSync(outDir, { recursive: true });
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9377;
const profile = path.join(outDir, 'edge-profile');
fs.rmSync(profile, { recursive: true, force: true });
const url = 'file:///' + path.join(appDir, 'index.html').replace(/\\/g, '/');

const child = spawn(EDGE, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions', '--hide-scrollbars',
  '--remote-debugging-port=' + PORT, '--remote-allow-origins=*',
  '--user-data-dir=' + profile, '--window-size=1440,900', url
], { stdio: 'ignore' });

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
let targets = null;
for (let i = 0; i < 80; i++) {
  try {
    const r = await fetch('http://127.0.0.1:' + PORT + '/json/list');
    targets = await r.json();
    if (targets.some(t => t.type === 'page')) break;
  } catch (e) {}
  await sleep(250);
}
if (!targets) throw new Error('CDP target not found');
let target = targets.find(t => t.type === 'page' && t.url.includes('index.html')) || targets.find(t => t.type === 'page');
console.log('target', target.url, target.webSocketDebuggerUrl);
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
let nextId = 1;
const pending = new Map();
const events = [];
ws.addEventListener('message', ev => {
  const m = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString());
  if (m.id && pending.has(m.id)) {
    const p = pending.get(m.id); pending.delete(m.id);
    if (m.error) p.reject(new Error(JSON.stringify(m.error))); else p.resolve(m.result);
  } else if (m.method) {
    events.push(m);
    if (m.method === 'Runtime.exceptionThrown') console.log('EXCEPTION', JSON.stringify(m.params.exceptionDetails).slice(0, 500));
    if (m.method === 'Runtime.consoleAPICalled') console.log('CONSOLE', m.params.type, m.params.args.map(a => a.value || a.description || '').join(' ').slice(0, 300));
  }
});
function send(method, params = {}) {
  return new Promise((resolve, reject) => { const id = nextId++; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
}
async function ev(expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 800));
  return r.result.value;
}
async function shot(name) {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(outDir, name), Buffer.from(r.data, 'base64'));
  console.log('shot', name, fs.statSync(path.join(outDir, name)).size);
}
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(500);
for (let i = 0; i < 60; i++) { if (await ev('!!window.AniWays')) break; await sleep(200); }
console.log('ready', await ev('document.readyState'), 'api', await ev('!!window.AniWays'));
console.log('initial', JSON.stringify(await ev('({time:AniWays.getTime(), sel:AniWays.getSelectedId(), slides:AniWays.getProject().slides.length, ks:AniWays.getProject().slides[0].elements.filter(e=>e.tracks).length})')));
await shot('00-initial.png');
console.log('layout', JSON.stringify(await ev('({vw:innerWidth,vh:innerHeight,stage:document.getElementById("stage").getBoundingClientRect().toJSON(),tlW:document.getElementById("tlContent").offsetWidth,pps:AniWays.getProject()&&0})')));
console.log('events', events.filter(e=>e.method==='Runtime.exceptionThrown').length, 'exceptions');
ws.close();
try { spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' }); } catch (e) {}
await sleep(300);
process.exit(0);
