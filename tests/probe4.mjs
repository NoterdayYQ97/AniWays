import { launch, sleep, outDir } from './cdp.mjs';
import fs from 'node:fs';
import path from 'node:path';
const { ev, shot, close, errors, send } = await launch();
const log = (label, v) => console.log(label, JSON.stringify(v));
const click = sel => ev('document.querySelector(' + JSON.stringify(sel) + ').click()');

// present via document-dispatch (real key events bubble to document)
await click('[data-action=present]'); await sleep(150);
log('present on', await ev('({hidden:document.getElementById("presentOverlay").classList.contains("hidden"), count:document.getElementById("presentCount").textContent})'));
await shot('06-present-slide1.png');
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}))'); await sleep(500);
log('after arrow right', await ev('({count:document.getElementById("presentCount").textContent, bar:document.getElementById("presentProgressBar").style.width})'));
await shot('07-present-slide2.png');
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))'); await sleep(150);
log('after escape', await ev('document.getElementById("presentOverlay").classList.contains("hidden")'));

// deselect and test duration via draft panel
await ev('AniWays.seek(1); AniWays.select(null)'); await sleep(80);
log('draft panel?', await ev('({hasDur:!!document.getElementById("rp-slide-duration"), rpTitle:document.querySelector(".rp-title")?.textContent})'));
await ev('(()=>{const i=document.getElementById("rp-slide-duration"); i.value="3"; i.dispatchEvent(new Event("change",{bubbles:true})); return 1;})()'); await sleep(100);
log('after duration=3', await ev('({dur:AniWays.getProject().slides[0].duration, total:AniWays.getProject().slides.reduce((a,s)=>a+s.duration,0)})'));
await click('[data-action=undo]'); await sleep(100);

// export html
const html = await ev('AniWays.buildExportHTML()');
const exportPath = path.join(outDir, 'export-test.html');
fs.writeFileSync(exportPath, html);
console.log('export saved', html.length);
await send('Page.navigate', {url: 'file:///' + exportPath.replace(/\\/g,'/')});
await sleep(1200);
log('export loaded', await ev('({count:document.getElementById("count")?.textContent, els:document.querySelectorAll("#stage .canvas-el").length, title:document.title, bar:document.getElementById("bar").style.width})'));
await shot('08-export-slide1.png');
await ev('window.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}))'); await sleep(700);
log('export slide2', await ev('({count:document.getElementById("count").textContent, els:document.querySelectorAll("#stage .canvas-el").length, bar:document.getElementById("bar").style.width})'));
await shot('09-export-slide2.png');
console.log('errors', errors.length);
await close(); process.exit(0);
