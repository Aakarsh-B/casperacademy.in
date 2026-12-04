// Instagram feed posts, December 2026 set: 10 posts, 1080x1350 PNG, each in its own layout.
// Run: node tools/instagram/make-dec.js   (writes social/2026-12-instagram/*.png)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../');
const OUT = path.join(ROOT, 'social/2026-12-instagram/');
const b64 = (file, type) => `data:${type};base64,` + fs.readFileSync(ROOT + file).toString('base64');
const img = f => b64('assets/img/' + f, f.endsWith('png') ? 'image/png' : 'image/jpeg');
const LOGO = img('logo.png'), LOGO_W = img('logo-white.png');

const CSS = `
@font-face{font-family:Fraunces;font-weight:300 700;font-style:normal;src:url(${b64('assets/fonts/fraunces-latin.woff2', 'font/woff2')})}
@font-face{font-family:Figtree;font-weight:300 800;src:url(${b64('assets/fonts/figtree-latin.woff2', 'font/woff2')})}
@font-face{font-family:Caveat;font-weight:400 700;src:url(${b64('tools/ads/fonts/caveat.woff2', 'font/woff2')})}
@font-face{font-family:SpaceMono;font-weight:400;src:url(${b64('tools/ads/fonts/spacemono-400.woff2', 'font/woff2')})}
@font-face{font-family:SpaceMono;font-weight:700;src:url(${b64('tools/ads/fonts/spacemono-700.woff2', 'font/woff2')})}
:root{--cream:#f6f1e7;--navy:#1e1a50;--deep:#13103a;--red:#c8183f;--pink:#ff8fa6;--blush:#fbe3e8;--lilac:#ece9f6;--paper:#fefcf7;--muted:#736e94;--gold:#fad96b;--wa:#25d366}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;font-family:Figtree,sans-serif;-webkit-font-smoothing:antialiased;color:var(--navy)}
.post{position:relative;width:1080px;height:1350px;overflow:hidden}
.abs{position:absolute}
.glow{position:absolute;border-radius:50%;filter:blur(110px)}
.eyebrow{position:absolute;left:80px;top:92px;font-weight:700;font-size:24px;letter-spacing:.16em;text-transform:uppercase;color:var(--red)}
.h{position:absolute;left:80px;top:134px;width:920px;font-family:Fraunces,serif;font-weight:600;letter-spacing:-.02em}
.h em{font-style:italic;font-weight:600}
.foot{position:absolute;left:80px;right:80px;bottom:80px;display:flex;align-items:center;justify-content:space-between;font-weight:600;font-size:26px;letter-spacing:.02em}
.foot img{height:72px}
.dark{color:#fff}.dark .eyebrow{color:var(--pink)}
.shadow{box-shadow:0 30px 70px -20px rgba(19,16,58,.28)}
.chip{display:inline-block;font-weight:600;font-size:28px;padding:16px 28px;border-radius:999px;border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.1);margin-right:14px}
`;
const foot = dark => `<div class="foot"><img src="${dark ? LOGO_W : LOGO}" alt=""><span style="color:${dark ? '#fff' : 'var(--navy)'}">casperacademy.in</span></div>`;
const tick = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0d7345" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 9.5 18 20 6"/></svg>';
const waIcon = '<svg width="38" height="38" viewBox="0 0 32 32"><path fill="#0b3d22" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm5.8 15.7c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5 0-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.3 5.2 4.6 1.9.8 2.7.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5Z"/></svg>';
const plane = c => `<svg width="46" height="46" viewBox="0 0 24 24" fill="${c}"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5Z" transform="rotate(90 12 12)"/></svg>`;

const posts = {
// 01 · Live essay correction
'01-live-correction': `<div class="post" style="background:var(--lilac)">
 <div class="glow" style="left:-160px;top:-160px;width:600px;height:600px;background:rgba(255,143,166,.45)"></div>
 <div class="eyebrow">One-on-one feedback</div>
 <div class="h" style="font-size:76px;line-height:1.02">This is what <em style="color:var(--red)">live correction</em> looks like.</div>
 <div class="abs shadow" style="left:80px;top:390px;width:920px;background:var(--paper);border-radius:32px;padding:44px 48px">
  <div style="font-weight:700;font-size:20px;letter-spacing:.12em;color:var(--muted)">WRITING TASK 2 · PARAGRAPH 1</div>
  <p style="font-family:Fraunces;font-size:42px;line-height:1.6;margin-top:20px">In recent years, the number of people who <s style="color:var(--red);text-decoration-thickness:3px">works</s> <span style="font-family:Caveat;font-weight:700;color:#0d7345;font-size:44px">work</span> from home <s style="color:var(--red);text-decoration-thickness:3px">have increased very much</s> <span style="font-family:Caveat;font-weight:700;color:#0d7345;font-size:44px">has risen sharply</span>. This trend <s style="color:var(--red);text-decoration-thickness:3px">have many</s> <span style="font-family:Caveat;font-weight:700;color:#0d7345;font-size:44px">has several</span> advantages.</p>
  <div style="margin-top:30px;display:grid;gap:14px">
   ${[['work', '“people” takes a plural verb'], ['has risen sharply', '“the number” is singular'], ['has several', '“trend” is singular']].map(([a, b]) => `<div style="display:flex;align-items:center;gap:16px;background:#dcf4e5;border-radius:20px;padding:14px 22px;color:#0d7345">${tick}<b style="font-size:28px">${a}</b><span style="margin-left:auto;font-size:23px;font-weight:500;opacity:.85">${b}</span></div>`).join('')}
  </div>
 </div>
 <div class="abs" style="left:80px;top:1086px;font-family:Caveat;font-weight:700;font-size:50px;color:var(--red);transform:rotate(-1deg)">Your trainer fixes it with you, in real time.</div>
 ${foot(false).replace('bottom:80px', 'bottom:68px')}</div>`,

// 02 · Own trainer
'02-own-trainer': `<div class="post dark" style="background:var(--deep)">
 <div class="abs" style="inset:0 0 auto 0;height:920px;background:url(${img('photos/ielts-hero.jpg')}) center 30%/cover"></div>
 <div class="abs" style="left:0;right:0;top:330px;height:600px;background:linear-gradient(180deg,rgba(19,16,58,0),var(--deep) 92%)"></div>
 <div class="abs" style="left:80px;top:92px;background:var(--red);border-radius:999px;padding:16px 28px;font-weight:700;font-size:22px;letter-spacing:.12em">ONE-ON-ONE · ONLINE</div>
 <div class="h" style="top:690px;font-size:94px;line-height:1;color:#fff">Your own trainer.<br><em style="color:var(--pink)">Not a crowded batch.</em></div>
 <div class="abs" style="left:80px;top:960px"><span class="chip">Live essay corrections</span><span class="chip">Speaking practice</span><span class="chip">Weekly mocks</span></div>
 <div class="abs" style="left:80px;top:1072px;font-weight:600;font-size:28px;opacity:.7">IELTS · PTE · Communicative English</div>
 ${foot(true)}</div>`,

// 03 · Chat, accent myth
'03-accent-myth-chat': `<div class="post" style="background:var(--lilac)">
 <div class="glow" style="left:640px;top:-180px;width:620px;height:620px;background:rgba(255,143,166,.5)"></div>
 <div class="eyebrow" style="top:78px">IELTS Speaking myth</div>
 <div class="h" style="top:114px;font-size:72px">Asked every week.</div>
 <div class="abs shadow" style="left:80px;top:226px;width:920px;height:946px;background:#fff;border-radius:44px;overflow:hidden">
  <div style="height:124px;background:var(--navy);display:flex;align-items:center;gap:22px;padding:0 34px;color:#fff">
   <div style="width:80px;height:80px;border-radius:50%;background:#fff;display:grid;place-items:center"><img src="${LOGO}" style="width:66px"></div>
   <div><div style="font-weight:600;font-size:30px">Casper Academy · Trainer</div><div style="font-size:22px;opacity:.65">online</div></div></div>
  <div style="padding:36px 40px;display:flex;flex-direction:column;gap:18px;font-size:32px;line-height:1.32;font-weight:500">
   <div style="align-self:flex-end;max-width:620px;background:#dbf7d1;padding:22px 28px;border-radius:30px 8px 30px 30px">Do I need a British accent to get Band 8 in Speaking? 😟</div>
   <div style="align-self:flex-start;background:var(--lilac);padding:14px 30px;border-radius:8px 30px 30px 30px;font-family:Fraunces;font-weight:600;font-size:96px;color:var(--red);line-height:1.1">No.</div>
   <div style="align-self:flex-start;max-width:740px;background:var(--lilac);padding:22px 28px;border-radius:8px 30px 30px 30px">Examiners score four things:<br><b style="color:var(--red)">Fluency · Vocabulary · Grammar · Pronunciation</b></div>
   <div style="align-self:flex-end;max-width:640px;background:#dbf7d1;padding:22px 28px;border-radius:30px 8px 30px 30px">So my Malayalam accent is fine? 😅</div>
   <div style="align-self:flex-start;max-width:680px;background:var(--lilac);padding:22px 28px;border-radius:8px 30px 30px 30px">Totally fine, as long as you speak clearly. Let’s practise together 💪</div>
  </div></div>
 ${foot(false).replace('bottom:80px', 'bottom:68px')}</div>`,

// 04 · Band calculator
'04-band-calculator': `<div class="post dark" style="background:var(--navy)">
 <div class="glow" style="left:520px;top:-200px;width:800px;height:800px;background:rgba(200,24,63,.65)"></div>
 <div class="eyebrow">Free tool</div>
 <div class="h" style="font-size:84px;line-height:1.02;color:#fff">What’s your<br><em style="color:var(--pink)">overall IELTS band?</em></div>
 <div class="abs" style="left:80px;top:400px;width:920px;background:#fff;border-radius:36px;overflow:hidden;color:var(--navy);box-shadow:0 40px 80px -20px rgba(0,0,0,.45)">
  ${[['Listening', '7.5'], ['Reading', '7.0'], ['Writing', '6.5'], ['Speaking', '7.0']].map(([k, v], i) => `<div style="display:flex;align-items:center;justify-content:space-between;margin:0 56px;padding:22px 0;${i < 3 ? 'border-bottom:2px solid rgba(30,26,80,.07)' : ''}"><span style="font-weight:600;font-size:34px">${k}</span><span style="background:var(--lilac);border-radius:20px;width:164px;text-align:center;padding:10px 0;font-family:Fraunces;font-weight:600;font-size:44px">${v}</span></div>`).join('')}
  <div style="margin-top:18px;background:var(--red);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:26px 56px"><span style="font-weight:600;font-size:34px">Overall band</span><span style="font-family:Fraunces;font-weight:600;font-size:110px;line-height:1">7.0</span></div>
 </div>
 <div class="abs" style="left:80px;top:1062px;font-weight:600;font-size:32px;line-height:1.4">Try it with your own scores:<br><b style="color:var(--gold)">casperacademy.in/ielts</b></div>
 ${foot(true).replace('bottom:80px', 'bottom:68px')}</div>`,

// 05 · IELTS vs PTE
'05-ielts-vs-pte': `<div class="post" style="background:var(--cream)">
 <div class="abs" style="left:540px;top:0;width:540px;height:1350px;background:var(--navy)"></div>
 <div class="eyebrow" style="width:460px;font-size:21px;letter-spacing:.1em">Which test suits you?</div>
 <div class="abs" style="left:80px;top:170px;font-family:Fraunces;font-weight:600;font-size:120px;letter-spacing:-.03em">IELTS</div>
 <div class="abs" style="left:620px;top:170px;font-family:Fraunces;font-style:italic;font-weight:600;font-size:120px;letter-spacing:-.03em;color:var(--pink)">PTE</div>
 <div class="abs" style="left:480px;top:236px;width:120px;height:120px;border-radius:50%;background:var(--red);border:8px solid var(--cream);display:grid;place-items:center;font-family:Fraunces;font-style:italic;font-size:48px;color:#fff">or</div>
 ${[['Format', 'Paper or computer', 'Computer only'], ['Speaking', 'With a real examiner', 'Recorded, AI-scored'], ['Results', 'Within 2 weeks', 'Usually about 2 days'], ['Accepted', 'Very widely accepted', 'Widely accepted']].map(([k, a, b], i) => {
    const y = 450 + i * 170; return `
  <div class="abs" style="left:80px;top:${y}px;width:400px"><div style="font-weight:700;font-size:20px;letter-spacing:.14em;color:var(--muted)">${k.toUpperCase()}</div><div style="font-family:Fraunces;font-size:40px;margin-top:10px">${a}</div></div>
  <div class="abs" style="left:620px;top:${y}px;width:400px;color:#fff"><div style="font-weight:700;font-size:20px;letter-spacing:.14em;opacity:.55">${k.toUpperCase()}</div><div style="font-family:Fraunces;font-size:40px;margin-top:10px">${b}</div></div>
  ${i < 3 ? `<div class="abs" style="left:80px;top:${y + 140}px;width:400px;height:2px;background:rgba(30,26,80,.1)"></div><div class="abs" style="left:620px;top:${y + 140}px;width:400px;height:2px;background:rgba(255,255,255,.12)"></div>` : ''}`;
  }).join('')}
 <div class="foot"><img src="${LOGO}" alt=""><span style="color:#fff">casperacademy.in</span></div></div>`,

// 06 · Boarding pass
'06-boarding-pass': `<div class="post dark" style="background:var(--red)">
 <div class="glow" style="left:-200px;top:-200px;width:700px;height:700px;background:rgba(255,143,166,.6)"></div>
 <div class="glow" style="left:640px;top:900px;width:700px;height:700px;background:rgba(19,16,58,.6)"></div>
 <div class="eyebrow" style="color:rgba(255,255,255,.8)">Planning to go abroad?</div>
 <div class="h" style="font-size:88px;line-height:1.05;color:#fff">What band is on<br><em>your ticket?</em></div>
 <div class="abs" style="left:80px;top:380px;width:920px;height:760px;background:var(--paper);border-radius:36px;overflow:hidden;color:var(--navy);box-shadow:0 40px 80px -20px rgba(0,0,0,.4)">
  <div style="height:96px;background:var(--navy);display:flex;align-items:center;justify-content:space-between;padding:0 44px;font-family:SpaceMono;font-weight:700;color:#fff"><span style="font-size:30px;letter-spacing:.12em">BOARDING PASS</span><span style="font-size:24px;letter-spacing:.06em;color:var(--pink)">CASPER AIR</span></div>
  <div style="display:flex;justify-content:space-between;align-items:center;padding:30px 44px 0">
   <div><div style="font-family:SpaceMono;font-size:20px;letter-spacing:.1em;color:var(--muted)">FROM</div><div style="font-family:Fraunces;font-weight:600;font-size:96px;line-height:1.1">COK</div><div style="font-weight:600;font-size:24px;color:var(--muted)">Kochi</div></div>
   <div style="flex:1;margin:0 30px;border-top:3px dashed rgba(30,26,80,.35);position:relative;top:-6px"><div style="position:absolute;left:50%;top:-25px;transform:translateX(-50%);background:var(--paper);padding:0 10px">${plane('#1e1a50')}</div></div>
   <div style="text-align:right"><div style="font-family:SpaceMono;font-size:20px;letter-spacing:.1em;color:var(--muted)">TO</div><div style="font-family:Fraunces;font-weight:600;font-size:96px;line-height:1.1;color:var(--red)">YYZ</div><div style="font-weight:600;font-size:24px;color:var(--muted)">Toronto</div></div></div>
  <div style="padding:22px 44px 0">
   ${[['CANADA PR', 'IELTS General · CLB 7', '6.0 each'], ['UK NURSING', 'IELTS Academic · Writing 6.5', '7.0'], ['UNIVERSITY', 'UK · Canada · Australia', '6.0–6.5']].map(([a, b, c], i) => `<div style="display:flex;justify-content:space-between;align-items:center;border-top:2px solid rgba(30,26,80,.08);padding:16px 0"><div><div style="font-family:SpaceMono;font-weight:700;font-size:24px;letter-spacing:.06em">${a}</div><div style="font-weight:500;font-size:22px;color:var(--muted);margin-top:4px">${b}</div></div><div style="font-family:Fraunces;font-weight:600;font-size:52px;${i === 0 ? 'color:var(--red)' : ''}">${c}</div></div>`).join('')}</div>
  <div style="position:absolute;left:0;right:0;top:622px;border-top:3px dashed rgba(30,26,80,.25)"></div>
  <div style="position:absolute;left:-30px;top:594px;width:60px;height:60px;border-radius:50%;background:var(--red)"></div><div style="position:absolute;right:-30px;top:594px;width:60px;height:60px;border-radius:50%;background:var(--red)"></div>
  <div style="position:absolute;left:44px;top:658px;height:64px;width:540px;background:repeating-linear-gradient(90deg,var(--navy) 0 3px,transparent 3px 7px,var(--navy) 7px 13px,transparent 13px 16px,var(--navy) 16px 18px,transparent 18px 24px)"></div>
  <div style="position:absolute;right:44px;top:660px;text-align:right;font-family:SpaceMono;font-weight:700;font-size:22px;line-height:1.3">Gate: WhatsApp<br>+91 81 36 835 444</div>
 </div>
 <div class="abs" style="left:80px;top:1158px;font-weight:500;font-size:20px;opacity:.75">Typical requirements. Always check your university or visa rules.</div>
 ${foot(true).replace('bottom:80px', 'bottom:58px')}</div>`,

// 07 · Stop saying very
'07-stop-saying-very': `<div class="post" style="background:var(--cream)">
 <div class="glow" style="left:700px;top:-160px;width:560px;height:560px;background:var(--blush);filter:blur(60px)"></div>
 <div class="eyebrow">IELTS vocabulary</div>
 <div class="h" style="font-size:120px;line-height:.94;letter-spacing:-.03em">Stop saying<br><em style="color:var(--red);position:relative">“very”.<span style="position:absolute;left:-6px;right:20px;top:52%;height:12px;border-radius:6px;background:var(--navy);transform:rotate(4deg)"></span></em></div>
 <div class="abs" style="left:80px;top:440px;width:920px;display:grid;grid-template-columns:1fr 1fr;gap:24px 20px">
  ${[['very good', 'excellent'], ['very tired', 'exhausted'], ['very big', 'enormous'], ['very important', 'crucial'], ['very happy', 'delighted'], ['very difficult', 'challenging']].map(([a, b]) => `<div style="background:#fff;border-radius:30px;padding:32px 34px;height:206px;box-shadow:0 14px 30px -18px rgba(19,16,58,.25)"><div style="font-weight:500;font-size:30px;color:#9e99b3;text-decoration:line-through">${a}</div><div style="display:flex;align-items:baseline;gap:16px;margin-top:22px"><span style="font-size:36px;font-weight:700;color:var(--red)">→</span><span style="font-family:Fraunces;font-weight:600;font-size:56px">${b}</span></div></div>`).join('')}
 </div>
 ${foot(false)}</div>`,

// 08 · PTE Read Aloud
'08-pte-read-aloud': `<div class="post" style="background:var(--cream)">
 <div class="glow" style="left:640px;top:-160px;width:600px;height:600px;background:var(--blush);filter:blur(60px)"></div>
 <div class="eyebrow">PTE Academic · Speaking</div>
 <div class="h" style="font-size:84px;line-height:1.02">Read Aloud:<br>3 rules that<br><em style="color:var(--red)">protect your score.</em></div>
 <div class="abs" style="left:80px;top:500px;width:920px;height:130px;display:flex;align-items:center;gap:12px">
  ${Array.from({ length: 38 }, (_, i) => { const h = [30, 70, 110, 50, 90, 128, 60, 40, 100, 80][i % 10]; return `<i style="display:block;width:12px;height:${h}px;border-radius:6px;background:${i < 14 ? 'var(--red)' : 'rgba(30,26,80,.22)'}"></i>`; }).join('')}
 </div>
 ${[['Never go back', 'Repeating or correcting a word hurts your fluency. Keep moving.'], ['Keep a steady pace', 'Natural speed, with short pauses at commas and full stops.'], ['Start within 3 seconds', 'Stay silent too long and the microphone closes.']].map(([a, b], i) => `
 <div class="abs" style="left:80px;top:${660 + i * 170}px;width:920px;height:150px;background:#fff;border-radius:30px;display:flex;align-items:center;gap:30px;padding:0 36px;box-shadow:0 12px 28px -16px rgba(19,16,58,.22)">
  <span style="font-family:Fraunces;font-style:italic;font-weight:600;font-size:84px;color:var(--red);width:56px">${i + 1}</span>
  <div><div style="font-family:Fraunces;font-weight:600;font-size:40px">${a}</div><div style="font-weight:500;font-size:25px;color:var(--muted);margin-top:6px">${b}</div></div></div>`).join('')}
 ${foot(false).replace('bottom:80px', 'bottom:58px')}</div>`,

// 09 · Speaking Part 2 cue card
'09-cue-card': `<div class="post dark" style="background:var(--navy)">
 <div class="glow" style="left:560px;top:700px;width:760px;height:760px;background:rgba(200,24,63,.6)"></div>
 <div class="eyebrow">IELTS Speaking · Part 2</div>
 <div class="h" style="font-size:76px;line-height:1.04;color:#fff">1 minute to plan.<br><em style="color:var(--pink)">2 minutes to talk.</em></div>
 <div class="abs" style="left:100px;top:420px;width:700px;height:560px;border-radius:18px;transform:rotate(-3deg);box-shadow:0 40px 70px -20px rgba(0,0,0,.5);color:var(--navy);
   background:linear-gradient(90deg,transparent 70px,rgba(200,24,63,.4) 70px 73px,transparent 73px),repeating-linear-gradient(180deg,transparent 0 56px,rgba(140,178,230,.4) 56px 58px) 0 150px/100% 410px no-repeat,var(--paper);padding:40px 60px 0 100px">
  <div style="font-weight:700;font-size:20px;letter-spacing:.16em;color:var(--red)">CUE CARD</div>
  <div style="font-family:Fraunces;font-weight:600;font-size:40px;line-height:1.1;margin-top:10px">Describe a person who inspired you.</div>
  <div style="font-weight:500;font-size:28px;line-height:58px;margin-top:26px;color:#403d6b">You should say:<br>•&nbsp; who this person is<br>•&nbsp; how you know them<br>•&nbsp; what they did<br>and explain why they inspired you.</div>
 </div>
 <div class="abs" style="left:720px;top:520px;width:280px;height:280px;border-radius:50%;background:conic-gradient(var(--gold) 0 75%,rgba(255,255,255,.12) 75% 100%);display:grid;place-items:center;box-shadow:0 20px 40px -10px rgba(0,0,0,.5)">
  <div style="width:244px;height:244px;border-radius:50%;background:var(--deep);display:grid;place-items:center;text-align:center"><div><div style="font-family:Fraunces;font-weight:600;font-size:76px;line-height:1">1:00</div><div style="font-weight:600;font-size:24px;opacity:.7;margin-top:8px">to plan</div></div></div></div>
 <div class="abs" style="left:80px;top:1062px;font-family:Caveat;font-weight:700;font-size:52px;color:var(--gold);transform:rotate(-1deg)">Tip: jot 4 keywords, not full sentences.</div>
 ${foot(true)}</div>`,

// 10 · Start in 3 steps
'10-start-in-3-steps': `<div class="post" style="background:var(--cream)">
 <div class="abs" style="left:600px;top:-120px;width:640px;height:640px;border-radius:50%;background:url(${img('photos/join.jpg')}) center/cover;border:6px solid var(--red)"></div>
 <div class="eyebrow">Ready when you are</div>
 <div class="h" style="width:560px;font-size:110px;line-height:.92;letter-spacing:-.03em">Start in<br>3 simple<br><em style="color:var(--red)">steps.</em></div>
 ${[['01', 'Say hi on WhatsApp', '+91 81 36 835 444'], ['02', 'Tell us your goal', 'Your test, target band and test date'], ['03', 'Start one-on-one classes', 'Online, at times that suit you']].map(([n, a, b], i) => `
 <div class="abs" style="left:80px;top:${560 + i * 170}px;width:920px;height:150px;background:#fff;border-radius:30px;display:flex;align-items:center;gap:34px;padding:0 30px;box-shadow:0 12px 28px -16px rgba(19,16,58,.22)">
  <div style="width:96px;height:96px;border-radius:50%;background:${i === 0 ? 'var(--red)' : 'var(--navy)'};color:#fff;display:grid;place-items:center;font-family:Fraunces;font-weight:600;font-size:40px">${n}</div>
  <div><div style="font-family:Fraunces;font-weight:600;font-size:42px">${a}</div><div style="font-weight:500;font-size:26px;color:var(--muted);margin-top:6px">${b}</div></div></div>`).join('')}
 <div class="abs" style="left:80px;top:1084px;display:flex;align-items:center;gap:14px;background:var(--wa);color:#0b3d22;border-radius:999px;padding:20px 40px;font-weight:700;font-size:30px">${waIcon}Chat with us on WhatsApp</div>
 ${foot(false).replace('bottom:80px', 'bottom:58px')}</div>`,
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [name, html] of Object.entries(posts)) {
    await page.setContent(`<!doctype html><meta charset="utf-8"><style>${CSS}</style>${html}`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${OUT}${name}.png` });
    console.log(name);
  }
  await browser.close();
})();
