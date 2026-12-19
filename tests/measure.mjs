import { launch, sleep } from './cdp.mjs';
const { ev, close } = await launch();
console.log('layout', JSON.stringify(await ev('({cw:document.getElementById("tlScroll").clientWidth, sw:document.getElementById("tlScroll").scrollWidth, ch:document.getElementById("tlScroll").clientHeight, sh:document.getElementById("tlScroll").scrollHeight})')));
await ev('document.querySelectorAll(".tl-clip")[1].click()'); await sleep(100);
console.log('clip2 ok', await ev('({idx:AniWays.getSlideIndex(), t:AniWays.getTime()})'));
await close(); process.exit(0);
