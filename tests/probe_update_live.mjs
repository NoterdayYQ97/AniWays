import { launch, sleep } from './cdp.mjs';
const { ev, shot, close, errors, send } = await launch({ demo: false });
const log=(l,v)=>console.log(l,JSON.stringify(v));
let st=null;
for(let i=0;i<40;i++){ st=await ev('AniWays.getUpdateState()'); if(st.status!=='idle'&&st.status!=='checking') break; await sleep(250); }
log('actual auto check', st);
log('actual text', await ev('document.getElementById("updateStatus").textContent'));
await ev('document.getElementById("homeSettings").click()'); await sleep(80);
log('settings actual', await ev('({status:document.getElementById("updateStatus").textContent, linkHidden:document.getElementById("updateLink").classList.contains("hidden"), auto:document.getElementById("autoUpdate").checked, saved:localStorage.getItem("aniways.v0.01.updateLast")})'));
await shot('settings-latest.png');
// Esc closes settings from home (settings guard is before app-hidden guard)
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))'); await sleep(50);
log('esc close', await ev('document.getElementById("settingsModal").classList.contains("hidden")'));
// create new -> editor menu -> settings
await ev('document.querySelector("[data-action=home-new]").click()'); await sleep(250);
await ev('document.getElementById("btnMenu").click()'); await sleep(40);
log('menu has settings item', await ev('!!document.querySelector("#menuPopover [data-action=open-settings]")'));
await ev('document.querySelector("#menuPopover [data-action=open-settings]").click()'); await sleep(80);
log('settings from editor', await ev('({hidden:document.getElementById("settingsModal").classList.contains("hidden"), appHidden:document.getElementById("app").classList.contains("hidden"), menuHidden:document.getElementById("menuPopover").classList.contains("hidden")})'));
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))'); await sleep(40);
log('esc close editor settings', await ev('document.getElementById("settingsModal").classList.contains("hidden")'));
console.log('errors', errors.length, errors.slice(0,2));
await close(); process.exit(0);
