import { launch, sleep, outDir } from './cdp.mjs';
const { ev, shot, close, errors } = await launch({demo:false});
const log=(l,v)=>console.log(l,JSON.stringify(v));
log('at boot', await ev('({home:!document.getElementById("home").classList.contains("hidden"), appHidden:document.getElementById("app").classList.contains("hidden"), recent:document.getElementById("homeRecent").innerText, titleFont:getComputedStyle(document.querySelector(".home-title")).fontFamily})'));
log('fonts', await ev('(async()=>{ await document.fonts.ready; return ({check:document.fonts.check("16px MiSans"), status:document.fonts.status, arr:[...document.fonts].map(f=>({family:f.family,status:f.status,weight:f.weight})).slice(0,5)}); })()'));
await shot('h01-home-empty.png');
// new blank draft
await ev('document.querySelector("[data-action=home-new]").click()'); await sleep(300);
log('after new', await ev('({homeHidden:document.getElementById("home").classList.contains("hidden"), appHidden:document.getElementById("app").classList.contains("hidden"), name:document.getElementById("projectName").value, slides:AniWays.getProject().slides.length, bg:getComputedStyle(document.getElementById("stage")).backgroundColor, time:AniWays.getTime()})'));
log('blank font computed', await ev('({stageFont:getComputedStyle(document.getElementById("stage")).fontFamily, uiFont:getComputedStyle(document.body).fontFamily, fontCheck:document.fonts.check("16px MiSans")})'));
await shot('h02-new-blank.png');
// home via menu
await ev('document.getElementById("btnMenu").click()'); await sleep(60); await ev('document.querySelector("[data-action=go-home]").click()'); await sleep(200);
log('after go home', await ev('({home:!document.getElementById("home").classList.contains("hidden"), appHidden:document.getElementById("app").classList.contains("hidden"), recent:document.getElementById("homeRecent").innerText})'));
await shot('h03-home-recent.png');
// demo
await ev('document.querySelector("[data-action=home-demo]").click()'); await sleep(350);
log('after demo', await ev('({slides:AniWays.getProject().slides.length, time:AniWays.getTime(), sel:AniWays.getSelectedId(), kfs:document.querySelectorAll(".kf-node").length, stageBg:getComputedStyle(document.getElementById("stage")).backgroundImage.slice(0,80)})'));
await shot('h04-demo-new-theme.png');
console.log('errors', errors.length);
await close(); process.exit(0);
