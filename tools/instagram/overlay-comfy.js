// Text overlays for two ComfyUI-generated backgrounds (1080x1350 PNG).
// 1. Generate the raw images with ComfyUI (prompts in social/2026-12-comfyui/PROMPTS.md)
//    and save them as social/2026-12-comfyui/raw/01-raw.png and 02-raw.png.
// 2. Run: node tools/instagram/overlay-comfy.js   (writes social/2026-12-comfyui/*.png)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../');
const DIR = path.join(ROOT, 'social/2026-12-comfyui/');
const b64 = (file, type) => `data:${type};base64,` + fs.readFileSync(file).toString('base64');
const font = f => b64(ROOT + f, 'font/woff2');
const LOGO_W = b64(ROOT + 'assets/img/logo-white.png', 'image/png');
const raw = n => b64(DIR + `raw/${n}-raw.png`, 'image/png');

const CSS = `
@font-face{font-family:Fraunces;font-weight:300 700;src:url(${font('assets/fonts/fraunces-latin.woff2')})}
@font-face{font-family:Figtree;font-weight:300 800;src:url(${font('assets/fonts/figtree-latin.woff2')})}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;font-family:Figtree,sans-serif;-webkit-font-smoothing:antialiased;color:#fff}
.post{position:relative;width:1080px;height:1350px;background:#13103a center/cover}
.abs{position:absolute}
.eyebrow{font-weight:700;font-size:24px;letter-spacing:.16em;text-transform:uppercase;color:#ff8fa6}
h1{font-family:Fraunces,serif;font-weight:600;letter-spacing:-.02em;line-height:1}
h1 em{font-style:italic;color:#ff8fa6}
.foot{position:absolute;left:80px;right:80px;bottom:60px;display:flex;align-items:center;justify-content:space-between;font-weight:600;font-size:26px}
.foot img{height:72px}
.pill{display:inline-flex;align-items:center;gap:14px;background:#25d366;color:#0b3d22;font-weight:700;font-size:30px;border-radius:999px;padding:18px 32px}
`;
const foot = `<div class="foot"><img src="${LOGO_W}" alt=""><span>casperacademy.in</span></div>`;

const posts = {
  // Desk at night, laptop glow: the "study from home" promise.
  '01-study-from-home': n => `<div class="post" style="background-image:url(${raw(n)})">
   <div class="abs" style="inset:0;background:linear-gradient(180deg,rgba(19,16,58,0) 38%,rgba(19,16,58,.9) 62%,rgba(19,16,58,.97) 80%)"></div>
   <div class="abs" style="left:80px;right:80px;top:850px">
    <div class="eyebrow">IELTS · PTE · fully online</div>
    <h1 style="font-size:92px;margin-top:20px">Your classroom<br>is <em>wherever you are.</em></h1>
    <div style="margin-top:28px" class="pill">One-on-one classes · Chat on WhatsApp</div>
   </div>${foot}</div>`,
  // Open passport and boarding pass on a table: the goal abroad.
  '02-band-to-boarding': n => `<div class="post" style="background-image:url(${raw(n)})">
   <div class="abs" style="inset:0;background:linear-gradient(180deg,rgba(19,16,58,.96) 0%,rgba(19,16,58,.85) 22%,rgba(19,16,58,0) 40%,rgba(19,16,58,0) 70%,rgba(19,16,58,.9) 88%)"></div>
   <div class="abs" style="left:80px;right:80px;top:80px">
    <div class="eyebrow">Your next step abroad</div>
    <h1 style="font-size:84px;margin-top:18px">Every journey starts<br>with <em>the right band.</em></h1>
   </div>
   <div class="abs" style="left:80px;bottom:190px;font-size:32px;font-weight:600;max-width:760px;line-height:1.35">Tell us your goal and test date. We plan your preparation, one-on-one.</div>
   ${foot}</div>`,
};

(async () => {
  const browser = await chromium.launch();
  let i = 0;
  for (const [name, html] of Object.entries(posts)) {
    const n = String(++i).padStart(2, '0');
    if (!fs.existsSync(DIR + `raw/${n}-raw.png`)) { console.log(`skip ${name}: raw/${n}-raw.png missing`); continue; }
    const p = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>${CSS}</style>${html(n)}`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${DIR}${name}.png` });
    await p.close();
    console.log(`${DIR}${name}.png`);
  }
  await browser.close();
})();
