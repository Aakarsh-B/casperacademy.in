// Weekly Instagram posts: 10 stock-photo posts (1080x1350 JPEG) from tools/instagram/weekly-bank.json.
// Photos: CC0 stock (StockSnap) via the Openverse API. No key, no attribution needed.
//
//   node tools/instagram/weekly.js                 next 10 unused bank entries -> social/weekly/<today>/
//   node tools/instagram/weekly.js --reroll <id>   new photo for one post in today's batch
//   options: --date YYYY-MM-DD   --count N
//
// State (which entries and photos are used) lives in social/weekly/state.json and is committed.
// Images in social/weekly/<date>/ are not committed; they go to the "Casper Academy Images" Drive folder.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../');
const WEEKLY = path.join(ROOT, 'social/weekly/');
const STATE = WEEKLY + 'state.json';
const bank = JSON.parse(fs.readFileSync(__dirname + '/weekly-bank.json', 'utf8'));

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const date = arg('date', new Date().toISOString().slice(0, 10));
const count = +arg('count', 10);
const reroll = arg('reroll');
const OUT = WEEKLY + date + '/';
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : { used: {}, photos: [], batches: {} };

const b64 = (file, type) => `data:${type};base64,` + fs.readFileSync(ROOT + file).toString('base64');
const LOGO = b64('assets/img/logo.png', 'image/png'), LOGO_W = b64('assets/img/logo-white.png', 'image/png');
const wait = ms => new Promise(r => setTimeout(r, ms));

async function findPhoto(q) {
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license=cc0&source=stocksnap&aspect_ratio=tall&page_size=20`;
  for (let attempt = 0; attempt < 4; attempt++) {
    const r = await fetch(url);
    if (r.status === 429) { await wait(15000); continue; }
    if (!r.ok) throw new Error(`Openverse ${r.status} for "${q}"`);
    const { results } = await r.json();
    for (const p of results.filter(p => !state.photos.includes(p.id) && (p.width || 0) >= 900)) {
      const img = await fetch(p.url);
      if (!img.ok) continue;
      const buf = Buffer.from(await img.arrayBuffer());
      if (buf.length < 30000) continue;
      return { id: p.id, source: p.source, page: p.foreign_landing_url, data: `data:image/jpeg;base64,${buf.toString('base64')}` };
    }
    throw new Error(`No unused photo for "${q}". Change its "q" in weekly-bank.json.`);
  }
  throw new Error('Openverse rate limit, try again in a minute');
}

const CSS = `
@font-face{font-family:Fraunces;font-weight:300 700;src:url(${b64('assets/fonts/fraunces-latin.woff2', 'font/woff2')})}
@font-face{font-family:Figtree;font-weight:300 800;src:url(${b64('assets/fonts/figtree-latin.woff2', 'font/woff2')})}
@font-face{font-family:Caveat;font-weight:400 700;src:url(${b64('tools/ads/fonts/caveat.woff2', 'font/woff2')})}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;font-family:Figtree,sans-serif;-webkit-font-smoothing:antialiased}
.post{position:relative;width:1080px;height:1350px;overflow:hidden}
.abs{position:absolute}
.ph{position:absolute;background:#13103a center/cover}
.eyebrow{font-weight:700;font-size:24px;letter-spacing:.16em;text-transform:uppercase}
h1{font-family:Fraunces,serif;font-weight:600;letter-spacing:-.02em;line-height:1.02;margin-top:18px}
h1 em{font-style:italic}
.body{font-size:32px;font-weight:500;line-height:1.38;margin-top:24px;max-width:880px}
.foot{position:absolute;left:80px;right:80px;bottom:60px;display:flex;align-items:center;justify-content:space-between;font-weight:600;font-size:26px}
.foot img{height:72px}
.dark{color:#fff}.dark .eyebrow{color:#ff8fa6}.dark h1 em{color:#ff8fa6}
.light{color:#1e1a50}.light .eyebrow{color:#c8183f}.light h1 em{color:#c8183f}
`;
const em = s => s.replace(/\*(.+?)\*/g, '<em>$1</em>');
const size = h => { const n = h.replace(/\*/g, '').length; return n <= 30 ? 92 : n <= 42 ? 80 : 70; };
const foot = dark => `<div class="foot"><img src="${dark ? LOGO_W : LOGO}" alt=""><span>casperacademy.in</span></div>`;
const text = e => `<div class="eyebrow">${e.eyebrow}</div><h1 style="font-size:${size(e.h)}px">${em(e.h)}</h1>`;

const layouts = [
  // 0 · full photo, text at the bottom
  (e, p) => `<div class="post dark"><div class="ph" style="inset:0;background-image:url(${p})"></div>
    <div class="abs" style="inset:0;background:linear-gradient(180deg,rgba(19,16,58,.25) 0%,rgba(19,16,58,0) 25%,rgba(19,16,58,.88) 58%,rgba(19,16,58,.97) 80%)"></div>
    <div class="abs" style="left:80px;right:80px;bottom:190px">${text(e)}<div class="body">${e.body}</div></div>${foot(true)}</div>`,
  // 1 · full photo, headline at the top, body at the bottom
  (e, p) => `<div class="post dark"><div class="ph" style="inset:0;background-image:url(${p})"></div>
    <div class="abs" style="inset:0;background:linear-gradient(180deg,rgba(19,16,58,.95) 0%,rgba(19,16,58,.8) 28%,rgba(19,16,58,0) 50%,rgba(19,16,58,0) 62%,rgba(19,16,58,.92) 85%)"></div>
    <div class="abs" style="left:80px;right:80px;top:84px">${text(e)}</div>
    <div class="abs body" style="left:80px;right:80px;bottom:180px">${e.body}</div>${foot(true)}</div>`,
  // 2 · photo on top, cream panel below
  (e, p) => `<div class="post light" style="background:#f6f1e7"><div class="ph" style="left:0;right:0;top:0;height:700px;background-image:url(${p})"></div>
    <div class="abs" style="left:0;right:0;top:640px;height:60px;background:linear-gradient(180deg,rgba(246,241,231,0),#f6f1e7)"></div>
    <div class="abs" style="left:80px;right:80px;top:730px">${text(e)}<div class="body" style="color:#4a4570">${e.body}</div></div>${foot(false)}</div>`,
  // 3 · lilac page, framed photo, handwritten note
  (e, p) => `<div class="post light" style="background:#ece9f6">
    <div class="abs" style="left:-160px;top:-160px;width:600px;height:600px;border-radius:50%;filter:blur(110px);background:rgba(255,143,166,.45)"></div>
    <div class="abs" style="left:80px;right:80px;top:84px">${text(e)}</div>
    <div class="ph" style="left:80px;right:80px;top:${size(e.h) > 80 ? 440 : 400}px;height:540px;border-radius:32px;transform:rotate(-1.5deg);background-image:url(${p});box-shadow:0 30px 70px -20px rgba(19,16,58,.35)"></div>
    <div class="abs" style="left:80px;right:80px;top:1020px;font-family:Caveat;font-weight:700;font-size:46px;line-height:1.1;color:#c8183f">${e.body}</div>${foot(false)}</div>`,
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  let jobs;
  if (reroll) {
    const batch = state.batches[date] || [];
    const i = batch.findIndex(b => b.id === reroll);
    if (i < 0) throw new Error(`"${reroll}" is not in the ${date} batch`);
    jobs = [{ e: bank.find(b => b.id === reroll), n: i + 1 }];
  } else {
    const fresh = bank.filter(b => !state.used[b.id]);
    if (fresh.length < count - (state.batches[date] || []).length) throw new Error(`Only ${fresh.length} unused entries left. Add new ones to tools/instagram/weekly-bank.json.`);
    // Resume a part-finished batch for the same date instead of starting over.
    const done = (state.batches[date] = state.batches[date] || []).length;
    jobs = fresh.slice(0, count - done).map((e, i) => ({ e, n: done + i + 1 }));
  }
  const browser = await chromium.launch();
  for (const { e, n } of jobs) {
    const photo = await findPhoto(e.q);
    state.photos.push(photo.id);
    const p = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>${CSS}</style>${layouts[(n - 1) % layouts.length](e, photo.data)}`);
    await p.evaluate(() => document.fonts.ready);
    const file = `${OUT}${String(n).padStart(2, '0')}-${e.id}.jpg`;
    await p.screenshot({ path: file, type: 'jpeg', quality: 92 });
    await p.close();
    state.used[e.id] = date;
    state.batches[date][n - 1] = { id: e.id, photo: photo.id, source: photo.source, page: photo.page, file: path.basename(file) };
    fs.writeFileSync(STATE, JSON.stringify(state, null, 1));
    console.log(file);
    await wait(2500);
  }
  await browser.close();
})().catch(err => { console.error(err.message); process.exit(1); });
