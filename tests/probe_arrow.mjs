import { launch, sleep } from './cdp.mjs';
const { ev, shot, close, errors } = await launch({demo:false});
const log=(l,v)=>console.log(l,JSON.stringify(v));
await ev('document.querySelector("[data-action=home-demo]").click()'); await sleep(400);
log('demo state', await ev('({sel:AniWays.getSelectedId(), time:AniWays.getTime(), idx:AniWays.getSlideIndex()})'));
const before = await ev('JSON.stringify(AniWays.getProject())');
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowUp",bubbles:true}))'); await sleep(60);
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true}))'); await sleep(30);
log('after up/down', await ev('({sel:AniWays.getSelectedId(), time:AniWays.getTime(), idx:AniWays.getSlideIndex()})'));
log('project unchanged after up/down?', (await ev('JSON.stringify(AniWays.getProject())')) === before);
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}))'); await sleep(80);
log('after right (now 1 frame, not page)', await ev('({sel:AniWays.getSelectedId(), frame:Math.round(AniWays.getTime()*60), idx:AniWays.getSlideIndex()})'));
log('project unchanged after right?', (await ev('JSON.stringify(AniWays.getProject())')) === before);
await ev('document.querySelectorAll(".tl-clip")[1].click()'); await sleep(80);

// regression: if a user explicitly selects, arrow still nudges (and auto-keys as designed)
await ev('AniWays.select("s2-title")'); await sleep(30);
const y0 = await ev('(()=>{const e=AniWays.getProject().slides[1].elements.find(e=>e.id==="s2-title"); return e.tracks.y.length;})()');
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowUp",bubbles:true}))'); await sleep(50);
log('explicit select nudge -> y keys', await ev('(()=>{const e=AniWays.getProject().slides[1].elements.find(e=>e.id==="s2-title"); return {n:e.tracks.y.length, last:e.tracks.y[e.tracks.y.length-1]};})()'), 'was', y0);
await shot('arrow-after-fix.png');

// reset demo from menu should not auto-select either
await ev('document.getElementById("btnMenu").click()'); await sleep(40);
await ev('document.querySelector("[data-action=reset-demo]").click()'); await sleep(200);
log('after reset demo', await ev('({sel:AniWays.getSelectedId(), time:AniWays.getTime(), slides:AniWays.getProject().slides.length})'));
const before2 = await ev('JSON.stringify(AniWays.getProject())');
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}))'); await sleep(60);
log('reset demo arrow right (frame)', await ev('({sel:AniWays.getSelectedId(), frame:Math.round(AniWays.getTime()*60), idx:AniWays.getSlideIndex()})'), 'unchanged?', (await ev('JSON.stringify(AniWays.getProject())')) === before2);
console.log('errors', errors.length);
await close(); process.exit(0);
