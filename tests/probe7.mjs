import { launch, sleep } from './cdp.mjs';
const { ev, shot, close, errors, send } = await launch();
const log = (label, v) => console.log(label, JSON.stringify(v));

// persistence: add a text, wait, reload
await ev('document.querySelector("[data-action=left-tab][data-tab=text]").click()');
await ev('document.querySelector("[data-action=add-text][data-variant=h2]").click()');
await sleep(600);
log('before reload', await ev('AniWays.getProject().slides[0].elements.length'));
await send('Page.reload'); await sleep(600);
for(let i=0;i<40;i++){ if(await ev('!!window.AniWays')) break; await sleep(200); }
log('after reload', await ev('({els:AniWays.getProject().slides[0].elements.length, time:AniWays.getTime(), sel:AniWays.getSelectedId()})'));

// scrub via real CDP mouse on ruler
let rect = await ev('(()=>{const r=document.querySelector(".tl-ruler").getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height};})()');
log('ruler rect', rect);
const y = rect.y + rect.h/2, x = rect.x + rect.w*0.4;
await send('Input.dispatchMouseEvent', {type:'mousePressed', x, y, button:'left', buttons:1, clickCount:1});
await sleep(50);
log('after ruler press', await ev('({t:AniWays.getTime(), idx:AniWays.getSlideIndex()})'));
await send('Input.dispatchMouseEvent', {type:'mouseMoved', x:x+60, y, button:'left', buttons:1});
await sleep(80);
log('after drag scrub', await ev('({t:AniWays.getTime(), idx:AniWays.getSlideIndex()})'));
await send('Input.dispatchMouseEvent', {type:'mouseReleased', x:x+60, y, button:'left', buttons:0, clickCount:1});
await sleep(80);

// boundary play
await ev('AniWays.seek(4.9)'); await ev('document.getElementById("btnPlay").click()'); await sleep(420);
log('crossing play', await ev('({t:AniWays.getTime(), idx:AniWays.getSlideIndex(), playing:document.getElementById("stage").classList.contains("playing"), btn:document.getElementById("btnPlay").textContent})'));
await ev('document.getElementById("btnPlay").click()');

// renderer invariants: no element with NaN
log('nan check', await ev('[...document.querySelectorAll("#stage .canvas-el")].filter(n=>n.style.transform.includes("NaN")).length'));
console.log('errors', errors.length);
await close(); process.exit(0);
