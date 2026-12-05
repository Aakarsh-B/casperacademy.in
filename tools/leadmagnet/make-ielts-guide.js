// Free lead magnet: "IELTS Band 7 Starter Kit" (6-page A4 PDF) plus a cover image for the landing page.
// Run: node tools/leadmagnet/make-ielts-guide.js
//   writes assets/free/ielts-band-7-starter-kit.pdf and assets/img/free-guide-cover.jpg
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../');
const b64 = (f, t) => `data:${t};base64,` + fs.readFileSync(ROOT + f).toString('base64');
const LOGO = b64('assets/img/logo.png', 'image/png'), LOGO_W = b64('assets/img/logo-white.png', 'image/png');
const WA = 'https://wa.me/918136835444?text=' + encodeURIComponent("Hi, I've read the IELTS Band 7 Starter Kit. I'd like to know about one-on-one classes.");

const CSS = `
@font-face{font-family:Fraunces;font-weight:300 700;src:url(${b64('assets/fonts/fraunces-latin.woff2', 'font/woff2')})}
@font-face{font-family:Figtree;font-weight:300 800;src:url(${b64('assets/fonts/figtree-latin.woff2', 'font/woff2')})}
@font-face{font-family:Caveat;font-weight:400 700;src:url(${b64('tools/ads/fonts/caveat.woff2', 'font/woff2')})}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Figtree,sans-serif;color:#1b1a2e;font-size:11.8pt;line-height:1.55;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;padding:18mm 18mm 24mm;page-break-after:always;background:#fff}
.pg:last-child{page-break-after:auto}
.k{font-weight:700;font-size:8.5pt;letter-spacing:.16em;text-transform:uppercase;color:#c8183f}
h1{font-family:Fraunces,serif;font-weight:600;letter-spacing:-.02em;line-height:1.05}
h2{font-family:Fraunces,serif;font-weight:600;font-size:24pt;line-height:1.1;letter-spacing:-.01em;margin:3mm 0 5mm;color:#1e1a50}
h2 em,h1 em{font-style:italic;color:#c8183f}
h3{font-size:11.5pt;font-weight:700;color:#1e1a50;margin:5mm 0 2mm}
p+p{margin-top:2mm}
ul{padding-left:5mm}li{margin:1mm 0}
.box{background:#f4f2fb;border-radius:4mm;padding:5mm 6mm;margin-top:4mm}
.red{background:#fbe3e8}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
table{width:100%;border-collapse:collapse;font-size:11pt;margin-top:3mm}
th{background:#1e1a50;color:#fff;text-align:left;padding:2.2mm 3mm;font-weight:600}
td{padding:2.2mm 3mm;border-bottom:.3mm solid #e3e2ec;vertical-align:top}
.tag{display:inline-block;background:#fff;border:.3mm solid #d9d6ea;border-radius:10mm;padding:1mm 3.2mm;margin:0 1.5mm 2mm 0;font-size:10.8pt}
.hand{font-family:Caveat;font-weight:700;color:#c8183f;font-size:15pt;line-height:1.15}
.foot{position:absolute;left:18mm;right:18mm;bottom:9mm;display:flex;justify-content:space-between;align-items:center;font-size:8.5pt;color:#5d5b74;border-top:.3mm solid #e3e2ec;padding-top:3mm}
.foot img{height:9mm}
.foot a{color:#c8183f;font-weight:700;text-decoration:none}
`;
const foot = n => `<div class="foot"><img src="${LOGO}" alt=""><span>Questions? <a href="${WA}">WhatsApp +91 81 36 835 444</a> · casperacademy.in</span><span>${n} / 6</span></div>`;

const pages = [
// 1 · Cover
`<div class="pg" style="background:#13103a;color:#fff;padding:0">
  <div style="position:absolute;left:-40mm;top:-40mm;width:150mm;height:150mm;border-radius:50%;background:rgba(200,24,63,.55);filter:blur(30mm)"></div>
  <div style="position:absolute;right:-50mm;bottom:20mm;width:140mm;height:140mm;border-radius:50%;background:rgba(108,92,231,.35);filter:blur(35mm)"></div>
  <div style="position:relative;padding:22mm 20mm">
    <img src="${LOGO_W}" style="height:16mm" alt="">
    <div class="k" style="color:#ff8fa6;margin-top:48mm">Free guide · 6 pages</div>
    <h1 style="font-size:50pt;margin-top:5mm">IELTS<br>Band 7<br><em style="color:#ff8fa6">Starter Kit</em></h1>
    <p style="font-size:14pt;margin-top:8mm;max-width:130mm;opacity:.9">The formats, plans and phrases our trainers teach in the first weeks of class, on a few pages you can keep beside you.</p>
    <div style="margin-top:14mm;display:grid;gap:3mm;font-size:12pt">
      ${['How IELTS is scored', 'A Writing Task 2 plan and 24 linking words', 'Speaking answer formulas for Parts 1, 2 and 3', 'Listening spelling list and Reading strategies', 'A 4-week study plan'].map(t => `<div style="display:flex;gap:4mm;align-items:center"><span style="width:6mm;height:6mm;border-radius:50%;background:#ff8fa6;display:inline-block"></span>${t}</div>`).join('')}
    </div>
  </div>
  <div style="position:absolute;left:20mm;right:20mm;bottom:16mm;display:flex;justify-content:space-between;font-size:10pt;opacity:.8"><span>Casper Academy of Excellence · Kochi</span><span>casperacademy.in</span></div>
</div>`,

// 2 · Test format and scoring
`<div class="pg">
  <div class="k">Know the test</div>
  <h2>How IELTS works, and <em>how it's scored</em></h2>
  <table>
    <tr><th style="width:22%">Section</th><th style="width:18%">Time</th><th>What you do</th></tr>
    <tr><td><b>Listening</b></td><td>About 30 min</td><td>4 recordings, 40 questions. You hear each recording once.</td></tr>
    <tr><td><b>Reading</b></td><td>60 min</td><td>3 long texts, 40 questions. Academic and General Training use different texts.</td></tr>
    <tr><td><b>Writing</b></td><td>60 min</td><td>Task 1 (at least 150 words) and Task 2, an essay (at least 250 words). Task 2 carries twice the marks of Task 1.</td></tr>
    <tr><td><b>Speaking</b></td><td>11–14 min</td><td>A face-to-face conversation with an examiner in 3 parts.</td></tr>
  </table>
  <h3>Your overall band</h3>
  <p>Each section gets a band from 0 to 9. Your overall band is the average of the four, rounded to the nearest half band. An average of 6.25 becomes 6.5, and 6.75 becomes 7.</p>
  <div class="grid2" style="margin-top:2mm">
    <div class="box"><h3 style="margin-top:0">Writing is marked on</h3><ul><li>Task Achievement (Task 1) / Task Response (Task 2)</li><li>Coherence and Cohesion</li><li>Lexical Resource (vocabulary)</li><li>Grammatical Range and Accuracy</li></ul></div>
    <div class="box"><h3 style="margin-top:0">Speaking is marked on</h3><ul><li>Fluency and Coherence</li><li>Lexical Resource (vocabulary)</li><li>Grammatical Range and Accuracy</li><li>Pronunciation</li></ul></div>
  </div>
  <div class="box red"><b>What this means for you:</b> each criterion counts equally. A great idea with weak grammar, or perfect grammar with an off-topic answer, holds your band down. Band 7 needs all four to be solid.</div>
  <p style="margin-top:4mm;font-size:9pt;color:#5d5b74">Academic is usually for study; General Training is usually for work and migration. Always check what your university or visa requires.</p>
  ${foot(2)}
</div>`,

// 3 · Writing
`<div class="pg">
  <div class="k">Writing Task 2</div>
  <h2>A 4-paragraph plan that <em>works for any essay</em></h2>
  <table>
    <tr><th style="width:26%">Paragraph</th><th>What goes in it</th><th style="width:16%">Length</th></tr>
    <tr><td><b>1 · Introduction</b></td><td>Paraphrase the question in your own words, then give your position or say what the essay will cover.</td><td>2–3 sentences</td></tr>
    <tr><td><b>2 · Body 1</b></td><td>One main idea. Topic sentence, explanation, a specific example.</td><td>4–5 sentences</td></tr>
    <tr><td><b>3 · Body 2</b></td><td>Your second main idea (or the other side), built the same way.</td><td>4–5 sentences</td></tr>
    <tr><td><b>4 · Conclusion</b></td><td>Restate your position in new words. No new ideas.</td><td>2 sentences</td></tr>
  </table>
  <div class="box"><b>Time plan (40 minutes):</b> 5 min planning · 30 min writing · 5 min checking verbs, plurals and articles. Aim for 260–290 words.</div>
  <h3>24 linking words, grouped by job</h3>
  <div class="grid2">
    ${[['Adding', 'Moreover · Furthermore · In addition · Also'], ['Contrasting', 'However · On the other hand · Although · Whereas'], ['Cause and result', 'As a result · Therefore · Consequently · This leads to'], ['Examples', 'For instance · For example · Such as · A clear example is'], ['Sequencing', 'Firstly · Secondly · Finally · Another reason is'], ['Concluding', 'In conclusion · To sum up · Overall · On balance']].map(([h, w]) => `<div class="box" style="margin-top:0"><b>${h}</b><br>${w}</div>`).join('')}
  </div>
  <p class="hand" style="margin-top:5mm">Tip: use a linker because it fits, not to fill space. Examiners notice forced linkers.</p>
  ${foot(3)}
</div>`,

// 4 · Speaking
`<div class="pg">
  <div class="k">Speaking</div>
  <h2>Answer formulas for <em>all three parts</em></h2>
  <h3>Part 1 · Short questions about you (4–5 min)</h3>
  <div class="box" style="margin-top:0"><b>Answer + reason + example.</b> Two or three sentences, never one word.<br><span style="color:#5d5b74">“Do you like cooking?” → “Yes, I do, mostly on weekends. It helps me relax after a busy week. Last Sunday I made appam and stew for my family.”</span></div>
  <h3>Part 2 · The cue card (1 min prep, speak up to 2 min)</h3>
  <div class="box" style="margin-top:0">Write 4–5 <b>keywords</b>, not sentences: one for each bullet on the card plus one feeling. Speak in order: <b>what → when/where → details → why it matters to you.</b> Keep going until the examiner stops you.</div>
  <h3>Part 3 · Discussion (4–5 min)</h3>
  <div class="box" style="margin-top:0"><b>Opinion + reason + example + other side.</b><br><span style="color:#5d5b74">“I think … mainly because … For example … Having said that, some people argue …”</span></div>
  <h3>Buy time naturally instead of “umm”</h3>
  <div>${['That’s an interesting question.', 'Let me think about that for a moment.', 'I’ve never really thought about it, but…', 'It depends, really.', 'What I mean is…', 'To put it another way…'].map(t => `<span class="tag">${t}</span>`).join('')}</div>
  <div class="box red"><b>Accent:</b> you don't need a British or American accent. Pronunciation is about being clear and easy to understand: word stress, sounds and natural rhythm.</div>
  ${foot(4)}
</div>`,

// 5 · Listening and Reading
`<div class="pg">
  <div class="k">Listening and Reading</div>
  <h2>Spelling counts. <em>Strategy matters.</em></h2>
  <h3>Listening: a right answer spelled wrong scores zero</h3>
  <p>Practise writing these until they're automatic:</p>
  <div style="margin-top:2mm">${['accommodation', 'government', 'environment', 'necessary', 'restaurant', 'library', 'February', 'Wednesday', 'appointment', 'questionnaire', 'temperature', 'vegetable', 'recommend', 'business', 'department', 'colleague', 'occasionally', 'separate', 'equipment', 'licence'].map(w => `<span class="tag">${w}</span>`).join('')}</div>
  <div class="box"><b>Before each recording:</b> read the questions and predict the answer type: a name, a number, a date, a place? Check the word limit: “NO MORE THAN TWO WORDS” means three words is wrong.</div>
  <h3>Reading: don't read every word</h3>
  <ul><li><b>Skim</b> first (title, first line of each paragraph) to see what goes where.</li><li><b>Scan</b> for names, numbers and key words from the question.</li><li>Questions <b>paraphrase</b> the text. Look for synonyms, not the exact same words.</li><li>Spend about 20 minutes per passage, and never leave a blank. There's no penalty for wrong answers.</li></ul>
  <table><tr><th style="width:24%">Answer</th><th>When to choose it</th></tr>
    <tr><td><b>True / Yes</b></td><td>The text says the same thing.</td></tr>
    <tr><td><b>False / No</b></td><td>The text says the opposite.</td></tr>
    <tr><td><b>Not Given</b></td><td>The text doesn't say either way. Don't use your own knowledge.</td></tr></table>
  ${foot(5)}
</div>`,

// 6 · Plan + CTA
`<div class="pg">
  <div class="k">Your next 4 weeks</div>
  <h2>A simple study plan, <em>about an hour a day</em></h2>
  <table>
    <tr><th style="width:16%">Week</th><th>Focus</th><th style="width:34%">Do this</th></tr>
    <tr><td><b>Week 1</b></td><td>Learn the format. Take one full practice test to find your starting band.</td><td>Note your weakest section.</td></tr>
    <tr><td><b>Week 2</b></td><td>Your weakest section first. Writing: one Task 2 essay every two days using the plan on page 3.</td><td>Read every essay aloud and fix errors.</td></tr>
    <tr><td><b>Week 3</b></td><td>Speaking daily: record a Part 2 answer, listen back. Listening and Reading: one timed section a day.</td><td>Track scores in a notebook.</td></tr>
    <tr><td><b>Week 4</b></td><td>Two full timed mock tests. Review every wrong answer.</td><td>Rest the day before your test.</td></tr>
  </table>
  <div style="margin-top:9mm;background:#13103a;color:#fff;border-radius:5mm;padding:9mm 10mm;position:relative;overflow:hidden">
    <div style="position:absolute;right:-20mm;top:-20mm;width:70mm;height:70mm;border-radius:50%;background:rgba(200,24,63,.6);filter:blur(18mm)"></div>
    <div class="k" style="color:#ff8fa6;position:relative">The hardest part to do alone</div>
    <h2 style="color:#fff;position:relative;margin-bottom:3mm">Get your essays and speaking <em style="color:#ff8fa6">checked by a trainer</em></h2>
    <p style="position:relative;font-size:11.5pt;opacity:.9">Self-study gets you far, but Writing and Speaking need someone to tell you what's costing marks. At Casper Academy you get one-on-one online classes with live essay corrections and speaking practice, at times that suit you.</p>
    <a href="${WA}" style="position:relative;display:inline-block;margin-top:6mm;background:#25d366;color:#0b3d22;font-weight:700;font-size:13pt;padding:3.5mm 8mm;border-radius:10mm;text-decoration:none">Chat on WhatsApp · +91 81 36 835 444</a>
    <p style="position:relative;margin-top:4mm;font-size:10pt;opacity:.75">Tell us your test type, target band and test date. We'll suggest a plan.</p>
  </div>
  ${foot(6)}
</div>`,
];

(async () => {
  const html = `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${pages.join('')}`;
  fs.mkdirSync(ROOT + 'assets/free', { recursive: true });
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: ROOT + 'assets/free/ielts-band-7-starter-kit.pdf', format: 'A4', printBackground: true });
  // Cover image for the landing page and social previews
  await p.setViewportSize({ width: 794, height: 1123 });
  await p.screenshot({ path: ROOT + 'assets/img/free-guide-cover.jpg', type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: 794, height: 1123 } });
  await browser.close();
  console.log('ok');
})();
