import { launch, sleep } from './cdp.mjs';
const { ev, shot, close, errors, send } = await launch({ demo: false });
const log=(l,v)=>console.log(l,JSON.stringify(v));
log('home settings present', await ev('!!document.getElementById("homeSettings") && document.getElementById("settingsModal").classList.contains("hidden")'));
await ev('document.getElementById("homeSettings").click()'); await sleep(80);
log('settings opened from home', await ev('({hidden:document.getElementById("settingsModal").classList.contains("hidden"), status:document.getElementById("updateStatus").textContent, auto:document.getElementById("autoUpdate").checked, version:AniWays.version})'));
// mock a newer GitHub release
await ev('(()=>{ window.__origFetch=window.fetch; window.fetch=function(u,o){ if(String(u).includes("/releases/latest")) return Promise.resolve(new Response(JSON.stringify({tag_name:"v0.02",html_url:"https://github.com/NoterdayYQ97/AniWays/releases/tag/v0.02",body:"mock notes",name:"AniWays v0.02"}),{status:200,headers:{"Content-Type":"application/json"}})); return window.__origFetch(u,o); }; })()');
const checked = await ev('AniWays.checkUpdate(true)');
log('mocked newer result', checked);
log('ui new', await ev('({status:document.getElementById("updateStatus").textContent, cls:document.getElementById("updateStatus").className, linkHidden:document.getElementById("updateLink").classList.contains("hidden"), href:document.getElementById("updateLink").href, btnDisabled:document.getElementById("btnCheckUpdate").disabled})'));
await shot('settings-update-available.png');
// failure path
await ev('(()=>{ window.fetch=function(){return Promise.reject(new Error("offline test"));}; })()');
await ev('AniWays.checkUpdate(true)');
log('error state', await ev('({state:AniWays.getUpdateState(), text:document.getElementById("updateStatus").textContent})'));
// turn off auto update, reload, wait > 1.6s => should not auto-check
await ev('(()=>{const c=document.getElementById("autoUpdate"); c.checked=false; c.dispatchEvent(new Event("change",{bubbles:true}));})()');
log('pref saved', await ev('localStorage.getItem("aniways.v0.01.updatePrefs")'));
await send('Page.reload'); await sleep(400);
for(let i=0;i<40&&!await ev('!!window.AniWays');i++) await sleep(200);
await sleep(1800);
log('after reload auto disabled => state', await ev('({status:AniWays.getUpdateState().status, auto:document.getElementById("autoUpdate").checked, statusText:document.getElementById("updateStatus").textContent})'));
await ev('document.getElementById("homeSettings").click()'); await sleep(60);
log('settings reopens', await ev('({hidden:document.getElementById("settingsModal").classList.contains("hidden"), auto:document.getElementById("autoUpdate").checked})'));
console.log('errors', errors.length, errors.slice(0,2));
await close(); process.exit(0);
