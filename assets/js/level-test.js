// Free IELTS level tests (ielts-level-test.php). Three tests from the JSON in #lt-data, each with
// grammar, listening, reading (marked here), writing and speaking (sent to a trainer).
// Flow: hub -> intro -> one step at a time -> contact details -> result. On submit, the answers,
// a printable HTML report and the speaking recording are posted to the Apps Script in
// tools/level-test/report-email.gs (the URL is #lt-app's data-endpoint), which emails Casper Academy.
(function () {
  var app = document.getElementById('lt-app');
  if (!app) return;
  var TESTS = JSON.parse(document.getElementById('lt-data').textContent);
  var $ = function (id) { return document.getElementById(id); };
  var hub = $('lt-hub'), intro = $('lt-intro'), run = $('lt-run'), details = $('lt-details'), result = $('lt-result');
  var stage = $('lt-stage'), media = $('lt-media'), backBtn = $('lt-back');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LETTERS = 'ABCDEFG';
  var SECTION_LABEL = { grammar: 'Grammar and vocabulary', listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' };
  var ref = (new URLSearchParams(location.search).get('ref') || '').replace(/[^\p{L}\p{N} .'-]/gu, '').slice(0, 40).trim();

  var key, test, steps, i, answers, writing, speech, timer, audioEl, inProgress = false, submitted = null;

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().replace(/£|pounds?|degrees?/g, '').replace(/[^a-z0-9]/g, ''); }
  function words(s) { return (String(s || '').trim().match(/\S+/g) || []).length; }
  function fmtTime(sec) { sec = Math.round(sec); return Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); }
  function scrollToApp() {
    var top = app.getBoundingClientRect().top + window.scrollY - 96;
    if (Math.abs(window.scrollY - top) > 40) window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  }
  function show(view) {
    [hub, intro, run, details, result].forEach(function (v) { v.hidden = v !== view; });
    scrollToApp();
  }

  // ---------- Hub and intro ----------
  app.addEventListener('click', function (e) {
    var t = e.target.closest('[data-test]');
    if (t) { openIntro(t.dataset.test); return; }
    if (e.target.closest('[data-home]')) {
      if (inProgress && !confirm('Leave this test? Your answers so far will be lost.')) return;
      stopAudio(); inProgress = false; show(hub);
    }
  });

  function openIntro(k) {
    key = k; test = TESTS[k];
    $('lt-intro-level').textContent = test.cefr + ' · ' + test.bandRange + ' · about ' + test.minutes + ' minutes';
    $('lt-intro-title').textContent = test.name + ' level test';
    var list = $('lt-intro-list'); list.innerHTML = '';
    test.sections.forEach(function (s) {
      var li = el('li'), what;
      if (s.type === 'writing') what = 'One short piece of writing, at least ' + s.min + ' words';
      else if (s.type === 'speaking') what = 'Record yourself speaking for up to ' + Math.round(s.max / 60 * 10) / 10 + ' minutes (needs your microphone)';
      else if (s.type === 'listening') what = s.questions.length + ' questions on a recording (use headphones)';
      else if (s.type === 'reading') what = s.questions.length + ' questions on a short passage';
      else what = s.questions.length + ' questions';
      li.appendChild(el('b', null, SECTION_LABEL[s.type])); li.appendChild(el('span', null, what));
      list.appendChild(li);
    });
    show(intro);
  }

  $('lt-go').addEventListener('click', function () {
    steps = []; answers = {}; writing = ''; speech = null; submitted = null;
    test.sections.forEach(function (s, si) {
      if (s.questions) s.questions.forEach(function (q, qi) { steps.push({ s: s, si: si, qi: qi, q: q }); });
      else steps.push({ s: s, si: si });
    });
    inProgress = true; i = 0; media.dataset.si = ''; media.hidden = true; stopAudio();
    show(run); render(true);
    if (window.fbq) fbq('trackCustom', 'LevelTestStart', { test: key });
  });
  window.addEventListener('beforeunload', function (e) { if (inProgress) { e.preventDefault(); e.returnValue = ''; } });

  // ---------- One step at a time ----------
  function render(focus) {
    clearTimeout(timer); timer = null;
    var st = steps[i], s = st.s;
    var inSec = steps.filter(function (x) { return x.si === st.si; });
    var pos = inSec.indexOf(st) + 1;
    $('lt-count').innerHTML = '<span class="lt__sec">' + esc(SECTION_LABEL[s.type]) + '</span>' + (st.q ? ' <b>' + pos + '</b> / ' + inSec.length : '');
    $('lt-progress').style.width = (i / steps.length * 100) + '%';
    backBtn.hidden = i === 0;
    renderMedia(s);
    stage.innerHTML = '';
    var node = st.q ? (st.q.t === 'mc' ? renderMC(st) : renderText(st)) : s.type === 'writing' ? renderWriting(s) : renderSpeaking(s);
    if (!reduce) node.classList.add('is-in');
    stage.appendChild(node);
    if (focus) {
      var f = node.querySelector('input:checked, input[type=text], textarea, .lt-focus') || node.querySelector('input, button');
      if (f) f.focus({ preventScroll: true });
    }
    var top = run.getBoundingClientRect().top;
    if (top < 70 || top > window.innerHeight * .4) scrollToApp();
  }

  function renderMedia(s) {
    if (media.dataset.si == s.si && !media.hidden) return;
    media.dataset.si = s.si; media.innerHTML = '';
    if (s.type === 'listening') {
      media.hidden = false; media.className = 'lt-media lt-media--audio';
      media.appendChild(el('p', 'lt-media__intro', s.intro));
      if (!audioEl || audioEl.dataset.src !== s.audio) { audioEl = new Audio(s.audio); audioEl.dataset.src = s.audio; audioEl.preload = 'auto'; }
      audioEl.controls = true; audioEl.className = 'lt-media__player';
      media.appendChild(audioEl);
    } else if (s.type === 'reading') {
      stopAudio();
      media.hidden = false; media.className = 'lt-media lt-media--text';
      media.appendChild(el('h3', 'lt-media__title', s.passage.title));
      s.passage.paras.forEach(function (p) { media.appendChild(el('p', null, p)); });
    } else { stopAudio(); media.hidden = true; }
  }
  function stopAudio() { if (audioEl) audioEl.pause(); }

  function next() { if (i < steps.length - 1) { i++; render(true); } else finishSteps(); }
  backBtn.addEventListener('click', function () { if (i > 0) { stopRecording(true); i--; render(true); } });

  function legend(q, n) {
    var lg = el('legend');
    lg.textContent = q.q;
    return lg;
  }

  function renderMC(st) {
    var fs = el('fieldset', 'lt__q'); fs.appendChild(legend(st.q));
    var box = el('div', 'lt__opts');
    st.q.o.forEach(function (o, j) {
      var lab = el('label', 'lt__opt');
      var inp = el('input', 'lt__radio'); inp.type = 'radio'; inp.name = 'q' + i; inp.value = j;
      if (answers[i] === j) inp.checked = true;
      lab.appendChild(inp); lab.appendChild(el('span', 'lt__key', LETTERS[j])); lab.appendChild(el('span', 'lt__txt', o));
      lab.insertAdjacentHTML('beforeend', '<svg class="lt__tick" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      lab.addEventListener('click', function (e) {
        // Clicking the answer that is already picked moves on (the label click runs before the radio changes)
        if (e.target === inp || timer) return;
        if (inp.checked) next();
      });
      inp.addEventListener('change', function () {
        answers[i] = j;
        clearTimeout(timer);
        timer = setTimeout(function () { timer = null; next(); }, reduce ? 150 : 420);
      });
      box.appendChild(lab);
    });
    fs.appendChild(box);
    fs.appendChild(el('p', 'lt__hint', 'Tap an answer to continue'));
    return fs;
  }

  function renderText(st) {
    var fs = el('fieldset', 'lt__q'); fs.appendChild(legend(st.q));
    var row = el('div', 'lt-type');
    var inp = el('input', 'lt-type__input'); inp.type = 'text'; inp.autocomplete = 'off'; inp.autocapitalize = 'off'; inp.spellcheck = false;
    inp.setAttribute('aria-label', 'Your answer'); inp.placeholder = 'Type your answer';
    inp.value = answers[i] || '';
    var btn = el('button', 'btn btn--red lt-type__go', 'Next'); btn.type = 'button';
    function go() { answers[i] = inp.value.trim(); next(); }
    inp.addEventListener('input', function () { answers[i] = inp.value.trim(); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    btn.addEventListener('click', go);
    row.appendChild(inp); row.appendChild(btn);
    fs.appendChild(row);
    fs.appendChild(el('p', 'lt__hint', 'Press Enter or tap Next. Spelling counts.'));
    return fs;
  }

  // Keyboard: A–D or 1–4 picks an answer on multiple-choice questions
  document.addEventListener('keydown', function (e) {
    if (run.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target.tagName; if (t === 'INPUT' && e.target.type !== 'radio' || t === 'TEXTAREA' || t === 'SELECT') return;
    var inputs = stage.querySelectorAll('.lt__radio'); if (!inputs.length) return;
    var k = e.key.toLowerCase(), idx = 'abcdefg'.indexOf(k); if (idx < 0) idx = '1234567'.indexOf(k);
    if (idx >= 0 && idx < inputs.length) { inputs[idx].checked = true; inputs[idx].dispatchEvent(new Event('change', { bubbles: true })); }
  });

  // ---------- Writing ----------
  function renderWriting(s) {
    var box = el('div', 'lt-task');
    box.appendChild(el('p', 'lt-task__label', 'Writing task'));
    box.appendChild(el('h3', 'lt-task__prompt', s.prompt));
    box.appendChild(el('p', 'lt-task__note', 'Write at least ' + s.min + ' words. A trainer will mark it and send you feedback.'));
    var ta = el('textarea', 'lt-task__text'); ta.rows = 12; ta.value = writing; ta.setAttribute('aria-label', 'Your answer');
    ta.placeholder = 'Start writing here…';
    var meta = el('div', 'lt-task__meta');
    var count = el('span', 'lt-task__count');
    function upd() { writing = ta.value; var n = words(writing); count.textContent = n + ' / ' + s.min + ' words'; count.classList.toggle('is-ok', n >= s.min); }
    ta.addEventListener('input', upd); upd();
    meta.appendChild(count);
    var acts = el('div', 'lt-task__acts');
    var skip = el('button', 'lt-again', 'Skip writing'); skip.type = 'button';
    skip.addEventListener('click', function () { writing = ''; next(); });
    var go = el('button', 'btn btn--red', 'Continue'); go.type = 'button';
    go.addEventListener('click', function () {
      if (words(writing) < s.min && words(writing) > 0 && !confirm('You have written ' + words(writing) + ' words. The task asks for at least ' + s.min + '. Continue anyway?')) return;
      next();
    });
    acts.appendChild(skip); acts.appendChild(go); meta.appendChild(acts);
    box.appendChild(ta); box.appendChild(meta);
    return box;
  }

  // ---------- Speaking ----------
  var rec = null, recChunks = [], recStream = null, recStart = 0, recTick = null, prepTick = null;
  function stopRecording(discard) {
    clearInterval(recTick); clearInterval(prepTick);
    if (rec && rec.state !== 'inactive') { rec._discard = !!discard; rec.stop(); }
    if (recStream) { recStream.getTracks().forEach(function (t) { t.stop(); }); recStream = null; }
  }
  function renderSpeaking(s) {
    var box = el('div', 'lt-task lt-speak');
    box.appendChild(el('p', 'lt-task__label', 'Speaking task'));
    box.appendChild(el('h3', 'lt-task__prompt', s.prompt));
    if (s.points) { var ul = el('ul', 'lt-speak__points'); s.points.forEach(function (p) { ul.appendChild(el('li', null, p)); }); box.appendChild(ul); }
    box.appendChild(el('p', 'lt-task__note', 'You have ' + s.prep + ' seconds to prepare, then up to ' + fmtTime(s.max) + ' minutes to speak. A trainer will listen and send you feedback.'));
    var panel = el('div', 'lt-speak__panel'); box.appendChild(panel);
    var acts = el('div', 'lt-task__acts lt-task__acts--end');
    var skip = el('button', 'lt-again', 'Skip speaking'); skip.type = 'button';
    skip.addEventListener('click', function () { stopRecording(true); speech = null; next(); });
    acts.appendChild(skip); box.appendChild(acts);

    var canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    function idle() {
      panel.innerHTML = '';
      if (speech) {
        panel.appendChild(el('p', 'lt-speak__status is-ok', 'Recorded ' + fmtTime(speech.seconds)));
        var a = el('audio'); a.controls = true; a.src = speech.url; panel.appendChild(a);
        var row = el('div', 'lt-speak__row');
        var again = el('button', 'btn btn--outline', 'Record again'); again.type = 'button'; again.addEventListener('click', startPrep);
        var go = el('button', 'btn btn--red lt-focus', 'Continue'); go.type = 'button'; go.addEventListener('click', next);
        row.appendChild(again); row.appendChild(go); panel.appendChild(row);
        return;
      }
      if (!canRecord) { panel.appendChild(el('p', 'lt-speak__status', 'Recording is not supported in this browser. Skip this part, or open the page in Chrome or Safari.')); return; }
      var b = el('button', 'btn btn--red lt-speak__big lt-focus', 'Start preparation'); b.type = 'button'; b.addEventListener('click', startPrep);
      panel.appendChild(b);
    }
    function startPrep() {
      // Ask for the microphone first, so the permission prompt doesn't eat into speaking time
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        recStream = stream;
        var left = s.prep;
        panel.innerHTML = '';
        var big = el('p', 'lt-speak__clock', fmtTime(left)); panel.appendChild(el('p', 'lt-speak__status', 'Prepare your answer. Make a few notes if you like.')); panel.appendChild(big);
        var now = el('button', 'btn btn--outline', 'Start speaking now'); now.type = 'button'; panel.appendChild(now);
        now.addEventListener('click', function () { clearInterval(prepTick); startRec(); });
        prepTick = setInterval(function () { left--; big.textContent = fmtTime(left); if (left <= 0) { clearInterval(prepTick); startRec(); } }, 1000);
      }).catch(function () {
        panel.innerHTML = '';
        panel.appendChild(el('p', 'lt-speak__status', 'We could not use your microphone. Allow microphone access in your browser and try again, or skip this part.'));
        var b = el('button', 'btn btn--outline', 'Try again'); b.type = 'button'; b.addEventListener('click', startPrep); panel.appendChild(b);
      });
    }
    function startRec() {
      var type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'].filter(function (t) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t); })[0];
      try { rec = new MediaRecorder(recStream, type ? { mimeType: type, audioBitsPerSecond: 32000 } : undefined); } catch (err) { rec = new MediaRecorder(recStream); }
      recChunks = [];
      rec.ondataavailable = function (e) { if (e.data && e.data.size) recChunks.push(e.data); };
      rec.onstop = function () {
        var discard = rec._discard;
        if (recStream) { recStream.getTracks().forEach(function (t) { t.stop(); }); recStream = null; }
        if (discard) return;
        var blob = new Blob(recChunks, { type: rec.mimeType || 'audio/webm' });
        speech = { blob: blob, type: blob.type, seconds: (Date.now() - recStart) / 1000, url: URL.createObjectURL(blob) };
        idle();
      };
      rec.start(1000); recStart = Date.now();
      panel.innerHTML = '';
      var status = el('p', 'lt-speak__status is-rec', 'Recording'); panel.appendChild(status);
      var clock = el('p', 'lt-speak__clock', '0:00 / ' + fmtTime(s.max)); panel.appendChild(clock);
      var stop = el('button', 'btn btn--red lt-speak__big lt-focus', 'Stop recording'); stop.type = 'button'; panel.appendChild(stop);
      stop.addEventListener('click', function () { clearInterval(recTick); rec.stop(); });
      stop.focus({ preventScroll: true });
      recTick = setInterval(function () {
        var t = (Date.now() - recStart) / 1000; clock.textContent = fmtTime(t) + ' / ' + fmtTime(s.max);
        if (t >= s.max) { clearInterval(recTick); rec.stop(); }
      }, 250);
    }
    idle();
    return box;
  }

  // ---------- Details ----------
  function finishSteps() {
    stopAudio(); stopRecording();
    $('lt-progress').style.width = '100%';
    $('lt-details-error').hidden = true;
    show(details);
    details.querySelector('input[name=name]').focus({ preventScroll: true });
  }
  details.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = details.elements, err = $('lt-details-error');
    var name = f.name.value.trim(), phone = f.phone.value.trim(), email = f.email.value.trim();
    var msg = !name ? 'Please enter your name.' : (phone.replace(/\D/g, '').length < 8 ? 'Please enter your WhatsApp number, so we can send your feedback.' : (email && !/^\S+@\S+\.\S+$/.test(email) ? 'Please check your email address.' : ''));
    if (msg) { err.textContent = msg; err.hidden = false; return; }
    if (f.website.value) return; // spam bot
    var person = { name: name, phone: phone, email: email, course: f.course.value };
    var r = score();
    inProgress = false;
    showResult(r, person);
    send(r, person);
    if (window.fbq) { fbq('track', 'Lead', { content_name: 'Level test ' + test.name }); fbq('trackCustom', 'LevelTestComplete', { test: key, score: r.score }); }
  });

  // ---------- Marking ----------
  function isRight(q, a) {
    if (q.t === 'mc') return a === q.a;
    var n = norm(a); return !!n && q.accept.some(function (x) { return norm(x) === n; });
  }
  function shown(q, a) { return q.t === 'mc' ? (a == null ? '(no answer)' : LETTERS[a] + ': ' + q.o[a]) : (a ? a : '(no answer)'); }
  function correct(q) { return q.t === 'mc' ? LETTERS[q.a] + ': ' + q.o[q.a] : q.a; }
  function score() {
    var by = {}, items = [], total = 0, right = 0;
    steps.forEach(function (st, n) {
      if (!st.q) return;
      var ok = isRight(st.q, answers[n]), t = st.s.type;
      by[t] = by[t] || { right: 0, total: 0 }; by[t].total++; total++;
      if (ok) { by[t].right++; right++; }
      items.push({ n: n, st: st, ok: ok, yours: shown(st.q, answers[n]), correct: correct(st.q) });
    });
    var pct = right / total * 100;
    var band = test.bands.filter(function (b) { return pct >= b[0]; }).pop();
    return { score: right, total: total, pct: pct, by: by, items: items, band: band };
  }

  // ---------- Result ----------
  function showResult(r, person) {
    show(result);
    $('lt-res-kicker').textContent = test.name + ' test · your result';
    $('lt-score').textContent = r.score; $('lt-outof').textContent = 'out of ' + r.total;
    $('lt-band').textContent = r.band[1];
    $('lt-cefr').textContent = 'CEFR ' + r.band[2];
    $('lt-advice').textContent = r.band[4];

    var box = $('lt-skills'); box.innerHTML = '';
    ['grammar', 'listening', 'reading'].forEach(function (k) {
      var b = r.by[k]; if (!b) return;
      var row = el('div', 'lt-skill'), pct = b.right / b.total * 100;
      row.appendChild(el('span', 'lt-skill__name', SECTION_LABEL[k]));
      row.appendChild(el('span', 'lt-skill__num', b.right + '/' + b.total));
      var bar = el('span', 'lt-skill__bar'), fill = el('span', pct >= 75 ? 'is-good' : pct >= 50 ? 'is-mid' : 'is-low');
      fill.dataset.w = pct; bar.appendChild(fill); row.appendChild(bar); box.appendChild(row);
    });

    // Writing and speaking card
    var ws = $('lt-ws'); ws.innerHTML = '';
    ws.appendChild(el('h2', null, 'Writing and speaking'));
    var wsl = el('ul', 'lt-ws__list');
    var wn = words(writing);
    wsl.appendChild(wsItem('Writing', wn ? wn + ' words, sent to a trainer for marking' : 'Skipped', !!wn));
    wsl.appendChild(wsItem('Speaking', speech ? fmtTime(speech.seconds) + ' recording, sent to a trainer' : 'Skipped', !!speech));
    ws.appendChild(wsl);
    var status = el('p', 'lt-ws__status', 'Sending your answers to Casper Academy…'); status.id = 'lt-send-status';
    ws.appendChild(status);

    // Mistakes first, all answers behind a toggle
    var review = $('lt-review'), all = $('lt-review-all'); review.innerHTML = ''; all.innerHTML = '';
    var wrong = r.items.filter(function (x) { return !x.ok; });
    $('lt-mist-title').textContent = wrong.length ? 'Your ' + wrong.length + (wrong.length === 1 ? ' mistake' : ' mistakes') : 'No mistakes. Excellent!';
    var lastSec = null;
    r.items.forEach(function (x) {
      if (!x.ok) review.appendChild(reviewItem(x));
      if (x.st.si !== lastSec) { lastSec = x.st.si; all.appendChild(el('li', 'lt-review__sec', SECTION_LABEL[x.st.s.type])); }
      all.appendChild(reviewItem(x));
    });

    // WhatsApp and share links
    var parts = ['grammar', 'listening', 'reading'].filter(function (k) { return r.by[k]; }).map(function (k) { return SECTION_LABEL[k].split(' ')[0] + ' ' + r.by[k].right + '/' + r.by[k].total; });
    var msg = 'Hi, I took the free IELTS ' + test.name + ' level test on your website.\nName: ' + person.name + '\nScore: ' + r.score + '/' + r.total + ' (' + parts.join(', ') + ')\nEstimated band: ' + r.band[1] +
      '\nPreparing for: ' + person.course + '\nTarget band:\nTest date (if booked):\nPlease send feedback on my writing and speaking. I\'d like a free trial class.' + (ref ? '\nReferred by: ' + ref : '');
    $('lt-wa').href = app.dataset.wa.replace(/text=.*$/, 'text=') + encodeURIComponent(msg);
    var share = 'I scored ' + r.score + '/' + r.total + ' on the free IELTS ' + test.name + ' level test (estimated band ' + r.band[1] + '). It has listening, reading, writing and speaking. Can you beat me?\nhttps://www.casperacademy.in/ielts-level-test?utm_source=whatsapp&utm_medium=share&utm_campaign=level_test';
    $('lt-share').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(share);

    result.focus({ preventScroll: true });
    var ring = $('lt-ring'), C = 2 * Math.PI * 52;
    ring.style.transition = 'none'; ring.style.strokeDasharray = C; ring.style.strokeDashoffset = C;
    $('lt-dot').style.left = '0%';
    var pos = Math.min(Math.max((r.band[3] - 3) / 6, 0), 1) * 100;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      ring.style.transition = ''; ring.style.strokeDashoffset = C * (1 - r.score / r.total);
      $('lt-dot').style.left = pos + '%';
      box.querySelectorAll('[data-w]').forEach(function (f) { f.style.width = f.dataset.w + '%'; });
    }); });
  }
  function wsItem(label, text, ok) {
    var li = el('li', ok ? 'is-ok' : 'is-skip'); li.appendChild(el('b', null, label)); li.appendChild(el('span', null, text)); return li;
  }
  function reviewItem(x) {
    var li = el('li', x.ok ? 'is-right' : 'is-wrong');
    li.appendChild(el('span', 'lt-review__n', x.st.qi + 1));
    var body = el('div');
    body.appendChild(el('p', 'lt-review__q', (x.st.s.type !== 'grammar' ? SECTION_LABEL[x.st.s.type] + ': ' : '') + x.st.q.q));
    var a = el('p', 'lt-review__a');
    if (x.ok) a.appendChild(el('span', 'is-ok', '✓ ' + x.correct));
    else { a.appendChild(el('span', 'is-no', x.yours)); a.appendChild(el('span', 'is-ok', '✓ ' + x.correct)); }
    body.appendChild(a); li.appendChild(body);
    return li;
  }

  // ---------- Report for Casper Academy ----------
  function reportHtml(r, person, when) {
    var phoneDigits = person.phone.replace(/\D/g, ''); if (phoneDigits.length === 10) phoneDigits = '91' + phoneDigits;
    var h = '<!doctype html><html><head><meta charset="utf-8"><style>' +
      'body{font-family:Arial,Helvetica,sans-serif;color:#1e1a50;font-size:11pt;line-height:1.4;margin:0}' +
      'h1{font-size:20pt;margin:0 0 2px}h2{font-size:13pt;margin:22px 0 8px;padding-bottom:4px;border-bottom:2px solid #c8183f}' +
      '.muted{color:#6b6790}.kv{border-collapse:collapse;margin:10px 0}.kv td{padding:3px 14px 3px 0;vertical-align:top}.kv td:first-child{color:#6b6790}' +
      '.sum{border-collapse:collapse;width:100%;margin-top:8px}.sum th,.sum td{border:1px solid #ddd;padding:6px 8px;text-align:left}.sum th{background:#f3f2f8}' +
      '.big{font-size:16pt;font-weight:bold}.q{border-collapse:collapse;width:100%;font-size:9.5pt}.q th,.q td{border:1px solid #ddd;padding:5px 6px;text-align:left;vertical-align:top}.q th{background:#f3f2f8}' +
      '.ok{background:#e9f7f0}.no{background:#fdeef1}.mark{font-weight:bold;text-align:center;width:26px}.ok .mark{color:#0d7345}.no .mark{color:#c8183f}' +
      '.box{border:1px solid #ddd;padding:10px 12px;white-space:pre-wrap;background:#fafafa}.passage{font-size:9.5pt;color:#444}' +
      '</style></head><body>';
    h += '<p class="muted">Casper Academy · Free IELTS level test report</p><h1>' + esc(person.name) + ': ' + esc(test.name) + ' test</h1>';
    h += '<table class="kv"><tr><td>WhatsApp</td><td><a href="https://wa.me/' + phoneDigits + '">' + esc(person.phone) + '</a></td></tr>' +
      '<tr><td>Email</td><td>' + (person.email ? esc(person.email) : '(not given)') + '</td></tr>' +
      '<tr><td>Preparing for</td><td>' + esc(person.course) + '</td></tr>' +
      (ref ? '<tr><td>Referred by</td><td>' + esc(ref) + '</td></tr>' : '') +
      '<tr><td>Taken</td><td>' + esc(when) + '</td></tr></table>';
    h += '<h2>Summary</h2><p><span class="big">' + r.score + ' / ' + r.total + '</span> &nbsp; Estimated band <b>' + esc(r.band[1]) + '</b> (CEFR ' + esc(r.band[2]) + ')</p>';
    h += '<table class="sum"><tr><th>Section</th><th>Result</th></tr>';
    ['grammar', 'listening', 'reading'].forEach(function (k) { if (r.by[k]) h += '<tr><td>' + SECTION_LABEL[k] + '</td><td>' + r.by[k].right + ' / ' + r.by[k].total + ' correct</td></tr>'; });
    h += '<tr><td>Writing</td><td>' + (words(writing) ? words(writing) + ' words (to mark, below)' : 'Skipped') + '</td></tr>';
    h += '<tr><td>Speaking</td><td>' + (speech ? fmtTime(speech.seconds) + ' recording (attached to the email)' : 'Skipped') + '</td></tr></table>';

    test.sections.forEach(function (s, si) {
      if (s.type === 'writing') {
        h += '<h2>Writing (to mark)</h2><p><b>Task:</b> ' + esc(s.prompt) + ' (at least ' + s.min + ' words)</p>';
        h += words(writing) ? '<p class="muted">' + words(writing) + ' words</p><div class="box">' + esc(writing) + '</div>' : '<p>Skipped.</p>';
        return;
      }
      if (s.type === 'speaking') {
        h += '<h2>Speaking (to mark)</h2><p><b>Task:</b> ' + esc(s.prompt) + (s.points ? ' ' + esc(s.points.join('; ')) + '.' : '') + '</p>';
        h += '<p>' + (speech ? 'Recording attached to the email (' + fmtTime(speech.seconds) + ').' : 'Skipped.') + '</p>';
        return;
      }
      var items = r.items.filter(function (x) { return x.st.si === si; });
      var right = items.filter(function (x) { return x.ok; }).length;
      h += '<h2>' + SECTION_LABEL[s.type] + ': ' + right + ' / ' + items.length + '</h2>';
      if (s.type === 'reading') h += '<p class="passage"><b>' + esc(s.passage.title) + '.</b> ' + esc(s.passage.paras.join(' ')) + '</p>';
      if (s.type === 'listening') h += '<p class="passage">' + esc(s.intro) + '</p>';
      h += '<table class="q"><tr><th>#</th><th>Question</th><th>Their answer</th><th>Correct answer</th><th></th></tr>';
      items.forEach(function (x) {
        h += '<tr class="' + (x.ok ? 'ok' : 'no') + '"><td>' + (x.st.qi + 1) + '</td><td>' + esc(x.st.q.q) + '</td><td>' + esc(x.yours) + '</td><td>' + esc(x.correct) + '</td><td class="mark">' + (x.ok ? '✓' : '✗') + '</td></tr>';
      });
      h += '</table>';
    });
    return h + '</body></html>';
  }

  function send(r, person) {
    var status = $('lt-send-status');
    var endpoint = app.dataset.endpoint;
    if (!endpoint) { status.textContent = 'Tap "Send my result on WhatsApp" below so a trainer can see your answers.'; return; }
    var when = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
    var payload = {
      test: test.name, name: person.name, phone: person.phone, email: person.email, course: person.course, ref: ref,
      score: r.score, total: r.total, band: r.band[1], cefr: r.band[2], when: when,
      sections: ['grammar', 'listening', 'reading'].filter(function (k) { return r.by[k]; }).map(function (k) { return SECTION_LABEL[k] + ' ' + r.by[k].right + '/' + r.by[k].total; }),
      writingWords: words(writing), speakingSeconds: speech ? Math.round(speech.seconds) : 0,
      html: reportHtml(r, person, when), page: location.href
    };
    function post() {
      return fetch(endpoint, { method: 'POST', body: JSON.stringify(payload), headers: { 'Content-Type': 'text/plain;charset=utf-8' } })
        .then(function (res) { return res.json(); })
        .then(function (j) { if (!j.ok) throw new Error(j.error || 'failed'); status.textContent = 'Your answers have been sent to Casper Academy. A trainer will message you on WhatsApp.'; status.classList.add('is-ok'); })
        .catch(function () { status.textContent = 'We could not send your answers automatically. Tap "Send my result on WhatsApp" below instead.'; status.classList.add('is-err'); });
    }
    if (speech) {
      var fr = new FileReader();
      fr.onload = function () { payload.audio = String(fr.result).split(',')[1]; payload.audioType = speech.type; post(); };
      fr.onerror = post;
      fr.readAsDataURL(speech.blob);
    } else post();
  }
})();
