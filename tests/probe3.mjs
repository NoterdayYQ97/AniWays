import { launch, sleep, outDir } from './cdp.mjs';
import fs from 'node:fs';
import path from 'node:path';
const { ev, shot, close, errors, send } = await launch();
const log = (label, v) => console.log(label, JSON.stringify(v));
const click = sel => ev('document.querySelector(' + JSON.stringify(sel) + ').click()');

// ------- drag title element -------
let before = await ev('(()=>{const e=AniWays.getProject().slides[0].elements.find(e=>e.id==="s1-title"); return {x:e.x, y:AniWays.getLocalTime(), ykeys:e.tracks.y.length}})()');
log('drag before', before);
await ev('(()=>{const n=document.querySelector("#stage .canvas-el[data-id=s1-title]"); const b=n.getBoundingClientRect(); const cx=b.x+b.width/2, cy=b.y+b.height/2; n.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,button:0,clientX:cx,clientY:cy})); window.dispatchEvent(new PointerEvent("pointermove",{bubbles:true,clientX:cx+30,clientY:cy+15})); window.dispatchEvent(new PointerEvent("pointerup",{bubbles:true,clientX:cx+30,clientY:cy+15})); return 1;})()');
await sleep(120);
log('drag after', await ev('(()=>{const e=AniWays.getProject().slides[0].elements.find(e=>e.id==="s1-title"); return {x:e.x, y:e.y, ykeys:e.tracks.y.length, last:e.tracks.y[e.tracks.y.length-1], selected:AniWays.getSelectedId()}})()'));
await shot('04-after-drag.png');
await click('[data-action=undo]'); await sleep(80);
log('after undo', await ev('(()=>{const e=AniWays.getProject().slides[0].elements.find(e=>e.id==="s1-title"); return {x:e.x, y:e.y, ykeys:e.tracks.y.length}})()'));
await click('[data-action=redo]'); await sleep(80);
log('after redo', await ev('(()=>{const e=AniWays.getProject().slides[0].elements.find(e=>e.id==="s1-title"); return {x:e.x, y:e.y, ykeys:e.tracks.y.length}})()'));

// ------- playback -------
await ev('AniWays.seek(0)');
await click('#btnPlay'); await sleep(650);
const tA = await ev('({t:AniWays.getTime(), play:document.getElementById("btnPlay").textContent, playing:document.getElementById("stage").classList.contains("playing")})');
log('after 650ms play', tA);
await click('#btnPlay'); await sleep(80);
const tB = await ev('AniWays.getTime()');
await sleep(300);
const tC = await ev('AniWays.getTime()');
log('pause holds', {tB, tC, equal: tB === tC});
await shot('05-after-play.png');

// ------- add slide + undo -------
await click('[data-action=add-slide]'); await sleep(100);
log('after add slide', await ev('({slides:AniWays.getProject().slides.length, idx:AniWays.getSlideIndex(), t:AniWays.getTime(), right:!!document.getElementById("rp-slide-duration")})'));
await click('[data-action=undo]'); await sleep(100);
log('after undo slide', await ev('({slides:AniWays.getProject().slides.length, idx:AniWays.getSlideIndex()})'));

// ------- duration edit -------
await ev('AniWays.seek(1)'); await sleep(80);
const hasDur = await ev('!!document.getElementById("rp-slide-duration")');
log('has duration input', hasDur);
if (hasDur) {
  await ev('(()=>{const i=document.getElementById("rp-slide-duration"); i.value="3"; i.dispatchEvent(new Event("change",{bubbles:true})); return 1;})()');
  await sleep(100);
  log('after duration=3', await ev('({dur:AniWays.getProject().slides[0].duration, total:AniWays.getProject().slides.reduce((a,s)=>a+s.duration,0)})'));
  await click('[data-action=undo]'); await sleep(100);
  log('after undo duration', await ev('({dur:AniWays.getProject().slides[0].duration, total:AniWays.getProject().slides.reduce((a,s)=>a+s.duration,0)})'));
}

// ------- present -------
await ev('AniWays.seek(0)');
await click('[data-action=present]'); await sleep(200);
log('present on', await ev('({hidden:document.getElementById("presentOverlay").classList.contains("hidden"), count:document.getElementById("presentCount").textContent, els:document.querySelectorAll("#presentStage .canvas-el").length, bar:document.getElementById("presentProgressBar").style.width})'));
await shot('06-present-slide1.png');
await ev('window.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}))'); await sleep(900);
log('present slide2', await ev('({count:document.getElementById("presentCount").textContent, els:document.querySelectorAll("#presentStage .canvas-el").length, bar:document.getElementById("presentProgressBar").style.width})'));
await shot('07-present-slide2.png');
await ev('window.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))'); await sleep(150);
log('present off', await ev('document.getElementById("presentOverlay").classList.contains("hidden")'));

// ------- export html -------
const html = await ev('AniWays.buildExportHTML()');
const exportPath = path.join(outDir, 'export-test.html');
fs.writeFileSync(exportPath, html);
console.log('export saved', html.length);
await send('Page.navigate', {url: 'file:///' + exportPath.replace(/\\/g,'/')});
await sleep(1200);
log('export loaded', await ev('({count:document.getElementById("count")?.textContent, els:document.querySelectorAll("#stage .canvas-el").length, title:document.title, t:performance.now()})'));
await shot('08-export-slide1.png');
await ev('window.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}))'); await sleep(700);
log('export slide2', await ev('document.getElementById("count").textContent'));
await shot('09-export-slide2.png');
console.log('errors', errors.length);
await close(); process.exit(0);
