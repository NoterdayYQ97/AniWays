import { launch, sleep } from './cdp.mjs';
const { ev, shot, close, errors, send } = await launch();
const log=(l,v)=>console.log(l,JSON.stringify(v));
const rect = sel => ev('(()=>{const r=document.querySelector(' + JSON.stringify(sel) + ').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2};})()');
const sizes = () => ev('({left:document.getElementById("leftPanel").offsetWidth,right:document.getElementById("rightPanel").offsetWidth,tl:document.getElementById("timeline").offsetHeight, stage:document.querySelector("#stageShell").offsetWidth, layout:localStorage.getItem("aniways.v0.01.layout")})');
log('before', await sizes());
// left resizer +60
let r = await rect('#leftResizer');
await send('Input.dispatchMouseEvent', {type:'mousePressed', x:r.cx, y:r.cy, button:'left', buttons:1, clickCount:1});
await send('Input.dispatchMouseEvent', {type:'mouseMoved', x:r.cx+60, y:r.cy, button:'left', buttons:1});
await send('Input.dispatchMouseEvent', {type:'mouseReleased', x:r.cx+60, y:r.cy, button:'left', buttons:0, clickCount:1});
await sleep(120);
log('after left +60', await sizes());
// right resizer -40
r = await rect('#rightResizer');
await send('Input.dispatchMouseEvent', {type:'mousePressed', x:r.cx, y:r.cy, button:'left', buttons:1, clickCount:1});
await send('Input.dispatchMouseEvent', {type:'mouseMoved', x:r.cx-40, y:r.cy, button:'left', buttons:1});
await send('Input.dispatchMouseEvent', {type:'mouseReleased', x:r.cx-40, y:r.cy, button:'left', buttons:0, clickCount:1});
await sleep(120);
log('after right -40', await sizes());
// timeline resizer up 40
r = await rect('#timelineResizer');
await send('Input.dispatchMouseEvent', {type:'mousePressed', x:r.cx, y:r.cy, button:'left', buttons:1, clickCount:1});
await send('Input.dispatchMouseEvent', {type:'mouseMoved', x:r.cx, y:r.cy-40, button:'left', buttons:1});
await send('Input.dispatchMouseEvent', {type:'mouseReleased', x:r.cx, y:r.cy-40, button:'left', buttons:0, clickCount:1});
await sleep(120);
log('after timeline up40', await sizes());
await shot('resized-panels.png');
// reload, then open demo again
await send('Page.reload'); await sleep(500);
for(let i=0;i<40;i++){ if(await ev('!!window.AniWays')) break; await sleep(200); }
await ev('document.querySelector("[data-action=home-demo]").click()'); await sleep(500);
log('after reload', await sizes());
// double-click left resizer reset
await ev('document.getElementById("leftResizer").dispatchEvent(new MouseEvent("dblclick",{bubbles:true}))'); await sleep(120);
log('after dblclick left reset', await sizes());
console.log('errors', errors.length);
await close(); process.exit(0);
