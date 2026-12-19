import { launch, sleep } from './cdp.mjs';
const { ev, shot, close, errors } = await launch();
const log = (label, v) => console.log(label, JSON.stringify(v));
const click = sel => ev('document.querySelector(' + JSON.stringify(sel) + ').click()');

await click('[data-action=left-tab][data-tab=shapes]');
await click('[data-action=add-shape][data-shape=ellipse]');
await sleep(100);
log('after add shape', await ev('(()=>{const p=AniWays.getProject(); const e=p.slides[0].elements[p.slides[0].elements.length-1]; return {n:p.slides[0].elements.length, type:e.type, shape:e.shape, sel:AniWays.getSelectedId()===e.id, rp:document.querySelector(".rp-title").textContent}})()'));
await shot('12-shape-added.png');

const b64 = 'iVBORw0KGgoAAAANSUhEUgAAAPAAAACgCAIAAAC9uXYyAAAD1ElEQVR4nO3dz01bURBG8WeUDphVVuxpJh2kBrYUwDY10EGqYvWKyMKSFYk/DsFwvzlzfvsIa+a8m2vZiMP1ze0mUVytfgHSJRm0UAxaKAYtFIMWikELxaCFYtBCMWihGLRQDFooBi0UgxaKQQvFoIVi0EIxaKEYtFAMWijfVr8Ajv3++0f+eT08Xe61zHXwl2S/vt1/Z+XvZdBZBb/Nvs8y6PSIX2PcLzLoThG/xrhPDLpxx8/V+HeWo4PGdPxcTS17aNDglIdnPSvoIR1PLntK0GNTnpY1P2hTHpU1OWhTHpg19stJ1jxzPsATmrqqT1KsoxoVtCn/N0zWnCuHNX8EZnqEExqzjATV/Khuf0Jbs/PkBG3NThVy5TDlL1ANrx8tT2hrds6coK3ZaXOCtmZnzgnamp08J2hrdv6coK05wd7hA6wGQbeY4xB7/C7Sg86f4DR79kaigw6f3Vh78F6ig5Y4QScfA9pTtxMadOy8FL6jxKAzJ6UWm0oMWuIEHfjQq9G+soJOm47abS0raIkTdNSDrqa7Cwpa4gSd84ir9Qb9O4Vv+fnj1xbp8ffd6pcQKuKEDnm4BdhjRNASJ+iEx1qYba4PWroggxbK1fD/oQTbqSe0UAxaKCuD9r5Bta+7dXhCC8WghWLQQjFooSwL2neEbPui94We0EIxaKEYtFAMWigGLRSDFopBC8WghWLQQjFooRi0UAxaKMuCroenVT9a4P16QgvFoIVi0EIxaKGsDNr3hVS17h2/J7RQDFooi4P21sFTSz9h8IQWikELZX3Q3jpIavU3GtYHLdGCXv5YC7PHiKAlWtAJD7cAG0wJWqIFHfKIq/XugoKWaEHnPOhqurWsoNOmo3b7igtaogWd9tCr0aYSg86clFrs6HB9c7ul8g8LxarImnNPaAkYdOwxMFwF7yU66PDZzVTZG0kPOn+Co1T8LhoE3WKOE1SHLfQIuss0warJ/NsE3WimPNVn8p2C7jVZjGo182ZBt5tvd9Vt2v2C7jjlpqrhnKM/+j7Lz8Y/STVMufEJDZh7suo81d5Bd59+oGo+z95Xjr95/RieMuSEhu1jlaJMj3NCn3hUz0wZG/SRWU9LmXblmLCtCyrofLAn9IlH9ZCUpwR9ZNYbPeVZQQ/PugakPDHoaWXXmI6nB43PuualfDQ6aF7ZNbXjE4MmlG3HJwbdNW4jfpFBd4rbiM8y6Oi+Lfi9DDqlctu9CIMWCvbLSZrJoIVi0EIxaKEYtFAMWigGLRSDFopBC8WghWLQQjFooRi0UAxaKAYtFIMWikELxaC1kfwBcQYDUf4vJosAAAAASUVORK5CYII=';
await ev('(()=>{ const bytes=Uint8Array.from(atob(' + JSON.stringify(b64) + '), c=>c.charCodeAt(0)); const f=new File([bytes],"fixture.png",{type:"image/png"}); const dt=new DataTransfer(); dt.items.add(f); const inp=document.getElementById("assetFile"); inp.files=dt.files; inp.dispatchEvent(new Event("change",{bubbles:true})); return 1; })()');
await sleep(600);
log('after import', await ev('({assets:AniWays.getProject().assets.map(a=>a.name), cards:document.querySelectorAll(".asset-card").length})'));
await ev('document.querySelector(".asset-card").click()');
await sleep(150);
log('after insert asset', await ev('(()=>{const p=AniWays.getProject(); const e=p.slides[0].elements[p.slides[0].elements.length-1]; return {type:e.type, w:e.w, h:e.h, hasSrc:!!(e.src&&e.src.startsWith("data:image")), sel:AniWays.getSelectedId()===e.id}})()'));
await shot('13-image-inserted.png');

await click('[data-action=left-tab][data-tab=background]');
await ev('document.querySelectorAll("[data-action=set-bg]")[4].click()'); await sleep(100);
log('after bg', await ev('AniWays.getProject().slides[0].bg'));
await shot('14-bg-changed.png');

await ev('(()=>{const z=document.getElementById("zoomSlider"); z.value="2"; z.dispatchEvent(new Event("input",{bubbles:true})); return 1;})()'); await sleep(100);
log('after zoom2', await ev('({zoom:AniWays.getUi().zoom, w:document.getElementById("tlContent").style.width})'));
await click('[data-action=zoom-fit]'); await sleep(80);
log('after zoom fit', await ev('AniWays.getUi().zoom'));

await ev('AniWays.select("s1-title"); AniWays.seek(0)');
await sleep(80);
log('ease before', await ev('({disabled:document.getElementById("rp-ease").disabled, val:document.getElementById("rp-ease").value})'));
await ev('(()=>{const s=document.getElementById("rp-ease"); s.value="easeInOut"; s.dispatchEvent(new Event("change",{bubbles:true})); return 1;})()'); await sleep(100);
log('ease after', await ev('(()=>{const e=AniWays.getProject().slides[0].elements.find(e=>e.id==="s1-title"); return {op0:e.tracks.opacity[0], y0:e.tracks.y[0], selVal:document.getElementById("rp-ease")?.value}})()'));
await shot('15-ease-changed.png');
console.log('errors', errors.length);
await close(); process.exit(0);
