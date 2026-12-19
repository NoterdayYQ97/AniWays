import { launch, sleep } from './cdp.mjs';
const { ev, shot, close, errors } = await launch();
const log = (label, v) => console.log(label, JSON.stringify(v));
const click = sel => ev('document.querySelector(' + JSON.stringify(sel) + ').click()');

// menu + shortcuts modal guard
await click('#btnMenu'); await sleep(50);
log('menu open?', await ev('!document.getElementById("menuPopover").classList.contains("hidden")'));
await click('[data-action=show-shortcuts]'); await sleep(50);
log('modal open?', await ev('!document.getElementById("shortcutsModal").classList.contains("hidden")'), 'menu hidden?', await ev('document.getElementById("menuPopover").classList.contains("hidden")'));
const n0 = await ev('AniWays.getProject().slides[0].elements.length');
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Delete",bubbles:true}))'); await sleep(80);
log('delete blocked by modal?', (await ev('AniWays.getProject().slides[0].elements.length')) === n0);
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))'); await sleep(50);
log('modal closed?', await ev('document.getElementById("shortcutsModal").classList.contains("hidden")'));

// new blank project + undo
await click('#btnMenu'); await sleep(50); await click('[data-action=new-project]'); await sleep(100);
log('new project', await ev('({slides:AniWays.getProject().slides.length, name:AniWays.getProject().name, pn:document.getElementById("projectName").value})'));
await click('[data-action=undo]'); await sleep(100);
log('undo new project', await ev('({slides:AniWays.getProject().slides.length, t:AniWays.getTime()})'));
// ctrl+z via keydown
await click('[data-action=left-tab][data-tab=text]'); await click('[data-action=add-text][data-variant=body]'); await sleep(80);
const n1 = await ev('AniWays.getProject().slides[0].elements.length');
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"z",ctrlKey:true,bubbles:true}))'); await sleep(80);
log('ctrl+z remove text?', n1, await ev('AniWays.getProject().slides[0].elements.length'));
await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"z",ctrlKey:true,shiftKey:true,bubbles:true}))'); await sleep(80);
log('ctrl+shift+z redo?', await ev('AniWays.getProject().slides[0].elements.length'));
// delete via button after select
await ev('AniWays.select("s1-title")'); await click('[data-action=delete-element]'); await sleep(80);
log('after delete title', await ev('AniWays.getProject().slides[0].elements.some(e=>e.id==="s1-title")'), await ev('AniWays.getSelectedId()'));
await click('[data-action=undo]'); await sleep(80);
log('after undo delete', await ev('AniWays.getProject().slides[0].elements.some(e=>e.id==="s1-title")'));

console.log('errors', errors.length);
await close(); process.exit(0);
