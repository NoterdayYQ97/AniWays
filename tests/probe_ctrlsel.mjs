import { launch, sleep } from './cdp.mjs';
const { ev, shot, close, errors, send } = await launch();
const log=(l,v)=>console.log(l,JSON.stringify(v));
const q = (el,prop,t) => '(()=>{const n=[...document.querySelectorAll(".kf-node")].find(n=>n.dataset.el==='+JSON.stringify(el)+'&&n.dataset.prop==='+JSON.stringify(prop)+'&&Math.abs(+n.dataset.t-'+t+')<.01); return n;})()';
// normal click y .55
await ev(q('s1-title','y',0.55)+'.click()'); await sleep(60);
log('single', await ev('({selected:document.querySelectorAll(".kf-node.selected").length, inrange:document.querySelectorAll(".kf-node.in-range").length, disabled:document.getElementById("btnMakeLoop").disabled, hint:document.getElementById("loopHint").textContent})'));
// ctrl click opacity 0
await ev(q('s1-title','opacity',0)+'.dispatchEvent(new MouseEvent("click",{bubbles:true,ctrlKey:true}))'); await sleep(80);
log('ctrl add', await ev('({selected:document.querySelectorAll(".kf-node.selected").length, inrange:document.querySelectorAll(".kf-node.in-range").length, disabled:document.getElementById("btnMakeLoop").disabled, hint:document.getElementById("loopHint").textContent, toast:document.getElementById("toast").textContent})'));
await shot('ctrlsel-2.png');
// ctrl click again toggles off
await ev(q('s1-title','opacity',0)+'.dispatchEvent(new MouseEvent("click",{bubbles:true,ctrlKey:true}))'); await sleep(60);
log('ctrl toggle off', await ev('({selected:document.querySelectorAll(".kf-node.selected").length, disabled:document.getElementById("btnMakeLoop").disabled, hint:document.getElementById("loopHint").textContent})'));
// select two again via ctrl
await ev(q('s1-title','opacity',0)+'.dispatchEvent(new MouseEvent("click",{bubbles:true,ctrlKey:true}))'); await sleep(60);
log('ready for loop', await ev('({selected:document.querySelectorAll(".kf-node.selected").length, disabled:document.getElementById("btnMakeLoop").disabled, hint:document.getElementById("loopHint").textContent})'));
// Reset selection via normal click then try marquee
await ev(q('s1-title','y',0.55)+'.click()'); await sleep(60);
// locate blank start point in title-y lane plus rect to cover nodes at times <= .55 on title y and opacity
const plan=await ev('(()=>{const n=[...document.querySelectorAll(".kf-node")].find(n=>n.dataset.el==="s1-title"&&n.dataset.prop==="y"&&Math.abs(+n.dataset.t-.55)<.01); const lane=n.closest(".tl-lane"); const lr=lane.getBoundingClientRect(); let start=null; for(let x=lr.left+1;x<lr.right-2;x+=4){for(let y=lr.top+2;y<lr.bottom-1;y+=3){const el=document.elementFromPoint(x,y); if(el&&el.closest(".tl-lane")===lane&&!el.closest(".kf-node")){start={x,y};break;}} if(start)break;} const all=[...document.querySelectorAll(".kf-node")].filter(n=>n.dataset.el==="s1-title"&&+n.dataset.t<=.56); const rs=all.map(n=>n.getBoundingClientRect()); const left=Math.min(...rs.map(r=>r.left)), right=Math.max(...rs.map(r=>r.right)), top=Math.min(...rs.map(r=>r.top)), bottom=Math.max(...rs.map(r=>r.bottom)); return {start, end:{x:right+8,y:bottom+8}, rect:{left,right,top,bottom}};})()');
console.log('marquee plan',plan);
if(plan.start){
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:plan.start.x,y:plan.start.y,button:'left',buttons:1,clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:plan.start.x+10,y:plan.start.y+4,button:'left',buttons:1});
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:plan.end.x,y:plan.end.y,button:'left',buttons:1});
  await sleep(60);
  log('mid marquee', await ev('({hidden:document.getElementById("tlMarquee").classList.contains("hidden"), mrect:document.getElementById("tlMarquee").getBoundingClientRect().width|0, inmarq:document.querySelectorAll(".kf-node.in-marquee").length, time:AniWays.getTime()})'));
  await shot('marquee-mid.png');
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:plan.end.x,y:plan.end.y,button:'left',buttons:0,clickCount:1});
  await sleep(80);
  log('after marquee', await ev('({selected:document.querySelectorAll(".kf-node.selected").length, inrange:document.querySelectorAll(".kf-node.in-range").length, disabled:document.getElementById("btnMakeLoop").disabled, hint:document.getElementById("loopHint").textContent, toast:document.getElementById("toast").textContent, time:AniWays.getTime(), hidden:document.getElementById("tlMarquee").classList.contains("hidden")})'));
  await shot('marquee-after.png');
}
console.log('errors', errors.length);
await close(); process.exit(0);
