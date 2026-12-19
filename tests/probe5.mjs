import { launch, sleep } from './cdp.mjs';
const { ev, shot, close, errors } = await launch();
const log = (label, v) => console.log(label, JSON.stringify(v));
const click = sel => ev('document.querySelector(' + JSON.stringify(sel) + ').click()');

// slide 2 clip lands at a readable frame
await ev('document.querySelectorAll(".tl-clip")[1].click()'); await sleep(100);
log('clip2 click', await ev('({idx:AniWays.getSlideIndex(), t:AniWays.getTime(), titleOpacity:getComputedStyle(document.querySelector("#stage .canvas-el[data-id=s2-title]")).opacity, sel:AniWays.getSelectedId()})'));
await shot('10-clip2-revealed.png');

// name + duration in draft panel
log('draft fields', await ev('({dur:!!document.getElementById("rp-slide-duration"), nm:!!document.getElementById("rp-slide-name"), rp:document.querySelector(".rp-title")?.textContent})'));
await ev('(()=>{const i=document.getElementById("rp-slide-name"); i.value="时间轴（改）"; i.dispatchEvent(new Event("change",{bubbles:true})); return 1;})()'); await sleep(80);
log('after rename', await ev('AniWays.getProject().slides[1].name'));
await ev('(()=>{const i=document.getElementById("rp-slide-duration"); i.value="3"; i.dispatchEvent(new Event("change",{bubbles:true})); return 1;})()'); await sleep(100);
log('after duration=3', await ev('({dur:AniWays.getProject().slides[1].duration, total:AniWays.getProject().slides.reduce((a,s)=>a+s.duration,0), t:AniWays.getTime()})'));
await shot('11-duration3.png');
await click('[data-action=undo]'); await sleep(80);
log('after undo duration', await ev('({dur:AniWays.getProject().slides[1].duration, name:AniWays.getProject().slides[1].name})'));
await click('[data-action=undo]'); await sleep(80);
log('after undo name', await ev('({name:AniWays.getProject().slides[1].name})'));

// end-of-deck playback: seek near end and play
await ev('AniWays.seek(14.86)'); await click('#btnPlay'); await sleep(350);
log('end playback', await ev('({t:AniWays.getTime(), btn:document.getElementById("btnPlay").textContent, idx:AniWays.getSlideIndex()})'));

// keyboard arrow without selection steps slide
await ev('document.getElementById("stage").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,button:0,clientX:500,clientY:500}))');
await ev('window.dispatchEvent(new PointerEvent("pointerup",{bubbles:true}))');
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowLeft",bubbles:true}))'); await sleep(100);
log('arrow left', await ev('({idx:AniWays.getSlideIndex(), t:AniWays.getTime()})'));
console.log('errors', errors.length);
await close(); process.exit(0);
