import { launch, sleep } from './cdp.mjs';
const { ev, shot, close, errors, send } = await launch();
const log=(l,v)=>console.log(l,JSON.stringify(v));
const pps = await ev('(()=>{const r=document.querySelector(".tl-ruler").getBoundingClientRect(); return (r.width-6)/15;})()');
console.log('pps', pps);
// make a loop from 0 to .55 as in probe_loop1
await ev('(()=>{const n=[...document.querySelectorAll(".kf-node")].find(n=>n.dataset.el==="s1-title"&&n.dataset.prop==="y"&&Math.abs(+n.dataset.t-.55)<.01); n.click();})()'); await sleep(60);
await ev('(()=>{const n=[...document.querySelectorAll(".kf-node")].find(n=>n.dataset.el==="s1-title"&&n.dataset.prop==="opacity"&&Math.abs(+n.dataset.t)<.01); n.dispatchEvent(new MouseEvent("click",{bubbles:true,ctrlKey:true}));})()'); await sleep(60);
await ev('document.getElementById("btnMakeLoop").click()'); await sleep(120);
const grab=async sel=>ev('(()=>{const r=document.querySelector(' + JSON.stringify(sel) + ').getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2,x:r.x,w:r.width,y:r.y};})()');
const st=()=>ev('(()=>{const p=AniWays.getProject().slides[0]; const lp=(p.loops||[])[0]; const e=p.elements.find(e=>e.id==="s1-title"); const g=document.getElementById("tlLoopGhost"); const b=document.querySelector(".loop-block"); return {loop:lp&&{start:lp.start,period:lp.period,length:lp.length}, y:e.tracks.y.map(k=>+k.t.toFixed(4)), yEnd:e.tracks.y.filter(k=>k.loopEnd).map(k=>+k.t.toFixed(4)), ghostHidden:g?g.classList.contains("hidden"):null, ghost:g?g.textContent:null, snap:g?g.classList.contains("snapping"):false, blockW:b?Math.round(b.getBoundingClientRect().width):null, time:+AniWays.getTime().toFixed(3)};})()');
log('created', await st());
let h=await grab('.loop-handle');
const dx1=(1.1-.55)*pps;
await send('Input.dispatchMouseEvent',{type:'mousePressed',x:h.cx,y:h.cy,button:'left',buttons:1,clickCount:1});
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:h.cx+dx1,y:h.cy,button:'left',buttons:1});
await sleep(60);
log('mid resize 1.1', await st());
await shot('loop-03-snap-2x.png');
await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:h.cx+dx1,y:h.cy,button:'left',buttons:0,clickCount:1});
await sleep(100);
log('after resize 1.1', await st());
await shot('loop-04-2x.png');
// continue dragging: auto end key should disappear after movement
h=await grab('.loop-handle');
await send('Input.dispatchMouseEvent',{type:'mousePressed',x:h.cx,y:h.cy,button:'left',buttons:1,clickCount:1});
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:h.cx+5,y:h.cy,button:'left',buttons:1});
await sleep(50);
log('mid second drag (auto end hidden?)', await st());
await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:h.cx+5,y:h.cy,button:'left',buttons:0,clickCount:1});
await sleep(100);
log('after second drag', await st());
// undo to 1.1 so we can test move; or fine.
await ev('document.getElementById("btnUndo").click()'); await sleep(80);
log('after undo', await st());
// move body right 30px
let b=await grab('.loop-block');
await send('Input.dispatchMouseEvent',{type:'mousePressed',x:b.x+b.w*.4,y:b.cy,button:'left',buttons:1,clickCount:1});
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:b.x+b.w*.4+30,y:b.cy,button:'left',buttons:1});
await sleep(40);
await shot('loop-05-move-candidate.png');
await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:b.x+b.w*.4+30,y:b.cy,button:'left',buttons:0,clickCount:1});
await sleep(100);
log('after move +30px', await st());
// try drag left 200 -> should clamp to originStart 0
b=await grab('.loop-block');
await send('Input.dispatchMouseEvent',{type:'mousePressed',x:b.x+b.w*.4,y:b.cy,button:'left',buttons:1,clickCount:1});
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:b.x+b.w*.4-200,y:b.cy,button:'left',buttons:1});
await sleep(40);
await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:b.x+b.w*.4-200,y:b.cy,button:'left',buttons:0,clickCount:1});
await sleep(100);
log('after drag left (clamped >=0)', await st());
// page-end snap: drag handle to near 5s
h=await grab('.loop-handle');
const dx2=(5-.55)*pps - 4; // aim 4px before the page end; within 8px snap
await send('Input.dispatchMouseEvent',{type:'mousePressed',x:h.cx,y:h.cy,button:'left',buttons:1,clickCount:1});
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:h.cx+dx2,y:h.cy,button:'left',buttons:1});
await sleep(60);
log('mid page-end resize', await st());
await shot('loop-06-snap-pageend.png');
await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:h.cx+dx2,y:h.cy,button:'left',buttons:0,clickCount:1});
await sleep(120);
log('after page-end resize', await st());
console.log('errors', errors.length);
await close(); process.exit(0);
