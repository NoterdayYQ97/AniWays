import { launch, sleep } from './cdp.mjs';
const { ev, close, errors, send } = await launch();
const log=(l,v)=>console.log(l,JSON.stringify(v));
// select two with ctrl
await ev('(()=>{[...document.querySelectorAll(".kf-node")].find(n=>n.dataset.el==="s1-title"&&n.dataset.prop==="y"&&Math.abs(+n.dataset.t-.55)<.01).click();})()'); await sleep(40);
await ev('(()=>{[...document.querySelectorAll(".kf-node")].find(n=>n.dataset.el==="s1-title"&&n.dataset.prop==="opacity"&&Math.abs(+n.dataset.t)<.01).dispatchEvent(new MouseEvent("click",{bubbles:true,ctrlKey:true}));})()'); await sleep(40);
log('selected before blank click', await ev('({sel:document.querySelectorAll(".kf-node.selected").length,time:+AniWays.getTime().toFixed(3)})'));
// blank point in title-y lane
const pt = await ev('(()=>{const n=[...document.querySelectorAll(".kf-node")].find(n=>n.dataset.el==="s1-title"&&n.dataset.prop==="y"&&Math.abs(+n.dataset.t-.55)<.01); const lane=n.closest(".tl-lane"); const lr=lane.getBoundingClientRect(); for(let x=lr.left+1;x<lr.right-2;x+=4){for(let y=lr.top+2;y<lr.bottom-1;y+=3){const el=document.elementFromPoint(x,y); if(el&&el.closest(".tl-lane")===lane&&!el.closest(".kf-node")) return {x,y};}} return null;})()');
console.log('blank',pt);
await send('Input.dispatchMouseEvent',{type:'mousePressed',x:pt.x,y:pt.y,button:'left',buttons:1,clickCount:1});
await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:pt.x,y:pt.y,button:'left',buttons:0,clickCount:1});
await sleep(80);
log('after blank click', await ev('({sel:document.querySelectorAll(".kf-node.selected").length,disabled:document.getElementById("btnMakeLoop").disabled, hint:document.getElementById("loopHint").textContent,time:+AniWays.getTime().toFixed(3)})'));
// ruler scrub test
const pps=await ev('(()=>{const r=document.querySelector(".tl-ruler").getBoundingClientRect(); return (r.width-6)/15;})()');
const ruler=await ev('(()=>{const r=document.querySelector(".tl-ruler").getBoundingClientRect(); const c=document.querySelector("#tlContent").getBoundingClientRect(); return {left:c.left+118, y:r.y+r.height/2};})()');
await send('Input.dispatchMouseEvent',{type:'mousePressed',x:ruler.left+2*pps,y:ruler.y,button:'left',buttons:1,clickCount:1});
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:ruler.left+3*pps,y:ruler.y,button:'left',buttons:1});
await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:ruler.left+3*pps,y:ruler.y,button:'left',buttons:0,clickCount:1});
await sleep(80);
log('after ruler drag to 3s', await ev('({time:+AniWays.getTime().toFixed(3), frame:Math.round(AniWays.getTime()*60), slide:AniWays.getSlideIndex()})'));
console.log('errors', errors.length);
await close(); process.exit(0);
