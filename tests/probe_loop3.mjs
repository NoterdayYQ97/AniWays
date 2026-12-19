import { launch, sleep } from './cdp.mjs';
const { ev, shot, close, errors, send } = await launch();
const log=(l,v)=>console.log(l,JSON.stringify(v));
const pps = await ev('(()=>{const r=document.querySelector(".tl-ruler").getBoundingClientRect(); return (r.width-6)/15;})()');
await ev('(()=>{const n=[...document.querySelectorAll(".kf-node")].find(n=>n.dataset.el==="s1-title"&&n.dataset.prop==="y"&&Math.abs(+n.dataset.t-.55)<.01); n.click();})()'); await sleep(50);
await ev('(()=>{const n=[...document.querySelectorAll(".kf-node")].find(n=>n.dataset.el==="s1-title"&&n.dataset.prop==="opacity"&&Math.abs(+n.dataset.t)<.01); n.dispatchEvent(new MouseEvent("click",{bubbles:true,ctrlKey:true}));})()'); await sleep(50);
await ev('document.getElementById("btnMakeLoop").click()'); await sleep(100);
let h=await ev('(()=>{const r=document.querySelector(".loop-handle").getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2};})()');
await send('Input.dispatchMouseEvent',{type:'mousePressed',x:h.cx,y:h.cy,button:'left',buttons:1,clickCount:1});
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:h.cx+(1.1-.55)*pps,y:h.cy,button:'left',buttons:1});
await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:h.cx+(1.1-.55)*pps,y:h.cy,button:'left',buttons:0,clickCount:1});
await sleep(100);
await ev('document.querySelectorAll(".tl-clip")[0].click()'); // ensure UI still ok? skip
// undo the previous click to not change state? click on clip0 at current slide start keeps? It calls setTime reveal 0.55; fine but changes time.
// use API to seek to boundary tests
await ev('AniWays.seek(0.55)'); await sleep(60);
log('after 2x at t=.55', await ev('(()=>{const p=AniWays.getProject().slides[0].elements.find(e=>e.id==="s1-title"); return {t:AniWays.getTime(), frame:Math.round(AniWays.getTime()*60), opacity:getComputedStyle(document.querySelector("#stage .canvas-el[data-id=s1-title]")).opacity, transform:document.querySelector("#stage .canvas-el[data-id=s1-title]").style.transform, ykeys:p.tracks.y.map(k=>k.t)}})()'));
await ev('AniWays.seek(0.5333333333)'); await sleep(40);
log('at frame32', await ev('({frame:Math.round(AniWays.getTime()*60), opacity:getComputedStyle(document.querySelector("#stage .canvas-el[data-id=s1-title]")).opacity, transform:document.querySelector("#stage .canvas-el[data-id=s1-title]").style.transform})'));
await ev('AniWays.seek(0.55)'); await sleep(40);
log('at frame33', await ev('({frame:Math.round(AniWays.getTime()*60), opacity:getComputedStyle(document.querySelector("#stage .canvas-el[data-id=s1-title]")).opacity, transform:document.querySelector("#stage .canvas-el[data-id=s1-title]").style.transform})'));
await ev('AniWays.seek(0.5666666667)'); await sleep(40);
log('at frame34', await ev('({frame:Math.round(AniWays.getTime()*60), opacity:getComputedStyle(document.querySelector("#stage .canvas-el[data-id=s1-title]")).opacity, transform:document.querySelector("#stage .canvas-el[data-id=s1-title]").style.transform})'));
// non-multiple resize to 1.4
h=await ev('(()=>{const r=document.querySelector(".loop-handle").getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2};})()');
const dx=(1.4-1.1)*pps;
await send('Input.dispatchMouseEvent',{type:'mousePressed',x:h.cx,y:h.cy,button:'left',buttons:1,clickCount:1});
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:h.cx+dx,y:h.cy,button:'left',buttons:1});
await sleep(40);
log('mid nonmultiple', await ev('({ghost:document.getElementById("tlLoopGhost").textContent, snap:document.getElementById("tlLoopGhost").classList.contains("snapping")})'));
await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:h.cx+dx,y:h.cy,button:'left',buttons:0,clickCount:1});
await sleep(100);
log('after nonmultiple', await ev('(()=>{const lp=AniWays.getProject().slides[0].loops[0]; const e=AniWays.getProject().slides[0].elements.find(e=>e.id==="s1-title"); return {len:lp.length, ratio:lp.length/lp.period, end:e.tracks.y.filter(k=>k.loopEnd).map(k=>({t:k.t,v:k.v})), nkeys:e.tracks.y.length}})()'));
await shot('loop-07-nonmultiple.png');
console.log('errors', errors.length);
await close(); process.exit(0);
