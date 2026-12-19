import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, '..');
export const outDir = path.join(__dirname, 'out');
fs.mkdirSync(outDir, { recursive: true });
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9378;
const url = 'file:///' + path.join(appDir, 'index.html').replace(/\\/g, '/');
const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function launch(opts = {}) {
  fs.rmSync(path.join(outDir, 'edge-profile'), { recursive: true, force: true });
  const child = spawn(EDGE, ['--headless=new','--disable-gpu','--no-first-run','--disable-extensions','--hide-scrollbars',
    '--remote-debugging-port=' + PORT, '--remote-allow-origins=*','--user-data-dir=' + path.join(outDir,'edge-profile'),
    '--window-size=1440,900', url], { stdio: 'ignore' });
  let target = null;
  for (let i = 0; i < 80 && !target; i++) {
    try { const list = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json(); target = list.find(t => t.type === 'page' && t.url.includes('index.html')); } catch (e) {}
    if (!target) await sleep(250);
  }
  if (!target) throw new Error('target not found');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  let id = 1; const pending = new Map(); const errors = []; const logs = [];
  ws.addEventListener('message', ev => {
    const m = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString());
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') { errors.push(m.params); console.log('EXCEPTION', JSON.stringify(m.params.exceptionDetails).slice(0,600)); }
    else if (m.method === 'Runtime.consoleAPICalled') { logs.push(m.params); console.log('CONSOLE', m.params.type, m.params.args.map(a => a.value || a.description || '').join(' ').slice(0,300)); }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const n = id++; pending.set(n, {resolve, reject}); ws.send(JSON.stringify({id:n, method, params})); });
  const ev = async expr => { const r = await send('Runtime.evaluate', {expression: expr, returnByValue: true, awaitPromise: true}); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0,700)); return r.result.value; };
  const shot = async name => { const r = await send('Page.captureScreenshot', {format:'png'}); const p = path.join(outDir, name); fs.writeFileSync(p, Buffer.from(r.data,'base64')); console.log('shot', name, fs.statSync(p).size); };
  const close = async () => { try { ws.close(); } catch (e) {} try { spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], {stdio:'ignore'}); } catch (e) {} await sleep(300); };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {width:1440,height:900,deviceScaleFactor:1,mobile:false});
  for (let i=0;i<60;i++){ if (await ev('!!window.AniWays')) break; await sleep(200); }
  if (opts.demo !== false) {
    await ev('document.querySelector("[data-action=home-demo]").click()');
    await sleep(350);
  }
  return { send, ev, shot, close, errors, logs, sleep };
}
export { sleep };
