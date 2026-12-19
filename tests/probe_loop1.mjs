import { launch, sleep } from './cdp.mjs';
const { ev, shot, close, errors, send } = await launch();
const log=(l,v)=>console.log(l,JSON.stringify(v));
log('start', await ev('({btn:!!document.getElementById("btnMakeLoop"), disabled:document.getElementById("btnMakeLoop")?.disabled, hint:document.getElementById("loopHint")?.textContent, loops:(AniWays.getProject().slides[0].loops||[]).length})'));
// click first key (title y @ .55)
await ev('(()=>{const n=[...document.querySelectorAll(".kf-node")].find(n=>n.dataset.el==="s1-title"&&n.dataset.prop==="y"&&Math.abs(+n.dataset.t-.55)<.01); n.click(); return 1})()'); await sleep(80);
// shift-click opacity @ 0
await ev('(()=>{const n=[...document.querySelectorAll(".kf-node")].find(n=>n.dataset.el==="s1-title"&&n.dataset.prop==="opacity"&&Math.abs(+n.dataset.t)<.01); n.dispatchEvent(new MouseEvent("click",{bubbles:true,ctrlKey:true})); return 1})()'); await sleep(80);
log('after range', await ev('({disabled:document.getElementById("btnMakeLoop").disabled, hint:document.getElementById("loopHint").textContent, inRange:document.querySelectorAll(".kf-node.in-range").length, time:AniWays.getTime()})'));
await shot('loop-01-range.png');
await ev('document.getElementById("btnMakeLoop").click()'); await sleep(120);
log('after make loop', await ev('(()=>{const p=AniWays.getProject().slides[0]; const lp=(p.loops||[])[0]; const e=p.elements.find(e=>e.id==="s1-title"); return {nloops:(p.loops||[]).length, loop:lp&&{start:lp.start,originStart:lp.originStart,period:lp.period,length:lp.length,props:Object.keys(lp.tpl)}, y:e.tracks.y.map(k=>[k.t,k.v,k.loopId?1:0,k.loopEnd?1:0]), op:e.tracks.opacity.map(k=>[k.t,k.v])}})()'));
log('ui after', await ev('({sel:AniWays.getSelectedId(), t:AniWays.getTime(), blocks:document.querySelectorAll(".loop-block").length, blockW:document.querySelector(".loop-block")?.offsetWidth, handle:!!document.querySelector(".loop-handle"), hint:document.getElementById("loopHint").textContent})'));
await shot('loop-02-created.png');
console.log('errors', errors.length);
await close(); process.exit(0);
