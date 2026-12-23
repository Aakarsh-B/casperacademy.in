// Free IELTS level tests (ielts-level-test.php). Three tests from the JSON in #lt-data, each in three parts:
//   Part 1  grammar, vocabulary and reading: 20 questions, one per screen
//   Part 2  listening: every question on one page; the recording plays once (no pause, seek or replay)
//   Part 3  writing: summarise a short paragraph in one or two sentences
// Flow: hub -> intro -> parts -> contact details -> "submitted" screen. Students never see a score or
// the answers. The marked report is posted to the Apps Script in tools/level-test/report-email.gs
// (the URL is #lt-app's data-endpoint), which emails it to Casper Academy as a PDF.
(function () {
  var app = document.getElementById('lt-app');
  if (!app) return;
  var TESTS = JSON.parse(document.getElementById('lt-data').textContent);
  var $ = function (id) { return document.getElementById(id); };
  var hub = $('lt-hub'), intro = $('lt-intro'), run = $('lt-run'), details = $('lt-details'), done = $('lt-done');
  var stage = $('lt-stage'), media = $('lt-media'), backBtn = $('lt-back');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LETTERS = 'ABCDEFG';
  var LABEL = { grammar: 'Grammar and vocabulary', reading: 'Reading', listening: 'Listening', writing: 'Writing' };
  var PART1 = 'Grammar, vocabulary and reading';
  var ref = (new URLSearchParams(location.search).get('ref') || '').replace(/[^\p{L}\p{N} .'-]/gu, '').slice(0, 40).trim();

  var key, test, steps, i, answers, writing, timer, inProgress = false;
  var audio = null, listen = null; // listen: { state: 'idle'|'loading'|'playing'|'paused'|'done'|'error' } for this attempt

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().replace(/£|pounds?|degrees?/g, '').replace(/[^a-z0-9]/g, ''); }
  function words(s) { return (String(s || '').trim().match(/\S+/g) || []).length; }
  function fmtTime(sec) { sec = Math.max(0, Math.round(sec || 0)); return Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); }
  function isPart1(s) { return s.type === 'grammar' || s.type === 'reading'; }
  function scrollToApp() {
    var top = app.getBoundingClientRect().top + window.scrollY - 96;
    if (Math.abs(window.scrollY - top) > 40) window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  }
  function show(view) {
    [hub, intro, run, details, done].forEach(function (v) { v.hidden = v !== view; });
    scrollToApp();
  }

  // Indian numbers: 10 digits starting 6-9, optionally with 0, 91 or +91 in front. Other countries: + and 8-15 digits.
  function cleanPhone(raw) {
    var plus = /^\s*(\+|00)/.test(raw), d = String(raw).replace(/\D/g, '');
    if (/^00/.test(raw.trim())) d = d.slice(2);
    if (!plus) {
      if (/^[6-9]\d{9}$/.test(d)) return '+91' + d;
      if (/^0[6-9]\d{9}$/.test(d)) return '+91' + d.slice(1);
      if (/^91[6-9]\d{9}$/.test(d)) return '+' + d;
      return null;
    }
    if (/^91/.test(d)) return /^91[6-9]\d{9}$/.test(d) ? '+' + d : null;
    return d.length >= 8 && d.length <= 15 ? '+' + d : null;
  }
  function prettyPhone(p) { return /^\+91\d{10}$/.test(p) ? '+91 ' + p.slice(3, 8) + ' ' + p.slice(8) : p; }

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
    var p1 = 0;
    test.sections.forEach(function (s) { if (isPart1(s)) p1 += s.questions.length; });
    var L = test.sections.filter(function (s) { return s.type === 'listening'; })[0];
    [[PART1, p1 + ' quick questions, one at a time, including a short passage to read'],
     ['Listening', L.questions.length + ' questions on one page. Read them first, then play the recording. It plays once only, so use headphones'],
     ['Writing', 'Summarise a short paragraph in one or two sentences']
    ].forEach(function (x) {
      var li = el('li'); li.appendChild(el('b', null, x[0])); li.appendChild(el('span', null, x[1])); list.appendChild(li);
    });
    show(intro);
  }

  $('lt-go').addEventListener('click', function () {
    steps = []; answers = {}; writing = ''; stopAudio(); audio = null; listen = { state: 'idle', at: 0 };
    test.sections.forEach(function (s, si) {
      if (isPart1(s)) s.questions.forEach(function (q, qi) { steps.push({ kind: 'q', s: s, si: si, qi: qi, q: q }); });
      else steps.push({ kind: s.type, s: s, si: si });
    });
    test.sections.forEach(function (s) { if (s.type === 'listening') getRecording(s); });
    inProgress = true; i = 0; media.dataset.si = ''; media.hidden = true;
    show(run); render(true);
    if (window.fbq) fbq('trackCustom', 'LevelTestStart', { test: key });
  });
  window.addEventListener('beforeunload', function (e) { if (inProgress) { e.preventDefault(); e.returnValue = ''; } });
  // ?test=elementary|intermediate|advanced opens that test's intro directly (for links sent on WhatsApp and ads)
  var startTest = (new URLSearchParams(location.search).get('test') || '').toLowerCase();
  if (TESTS[startTest]) openIntro(startTest);

  // ---------- Steps ----------
  function render(focus) {
    clearTimeout(timer); timer = null;
    var st = steps[i], s = st.s;
    var count = $('lt-count');
    if (st.kind === 'q') {
      var p1 = steps.filter(function (x) { return x.kind === 'q'; });
      count.innerHTML = '<span class="lt__sec">Part 1 of 3</span><b>' + (p1.indexOf(st) + 1) + '</b>&nbsp;/ ' + p1.length;
    } else {
      count.innerHTML = '<span class="lt__sec">Part ' + (st.kind === 'listening' ? 2 : 3) + ' of 3</span>' + esc(LABEL[st.kind]);
    }
    $('lt-progress').style.width = (i / steps.length * 100) + '%';
    updateBack();
    renderMedia(st);
    stage.innerHTML = '';
    var node = st.kind === 'q' ? (st.q.t === 'mc' ? renderMC(st) : renderText(st)) : st.kind === 'listening' ? renderListening(st) : renderWriting(st);
    if (!reduce) node.classList.add('is-in');
    stage.appendChild(node);
    if (focus && st.kind === 'q') {
      var f = node.querySelector('input:checked, input[type=text]') || node.querySelector('input');
      if (f) f.focus({ preventScroll: true });
    }
    var top = run.getBoundingClientRect().top;
    if (st.kind !== 'q' || top < 70 || top > window.innerHeight * .4) scrollToApp();
  }
  function updateBack() {
    var playing = listen && (listen.state === 'playing' || listen.state === 'loading');
    backBtn.hidden = i === 0 || playing;
  }

  // The reading passage stays above its questions
  function renderMedia(st) {
    var s = st.s;
    if (st.kind === 'q' && s.type === 'reading') {
      if (media.dataset.si == st.si && !media.hidden) return;
      media.dataset.si = st.si; media.innerHTML = ''; media.hidden = false; media.className = 'lt-media lt-media--text';
      media.appendChild(el('p', 'lt-media__label', 'Read the passage, then answer the questions below it'));
      media.appendChild(el('h3', 'lt-media__title', s.passage.title));
      s.passage.paras.forEach(function (p) { media.appendChild(el('p', null, p)); });
    } else { media.hidden = true; media.dataset.si = ''; }
  }

  function next() { if (i < steps.length - 1) { i++; render(true); } else finishSteps(); }
  backBtn.addEventListener('click', function () { if (i > 0 && !backBtn.hidden) { i--; render(true); } });

  function aKey(st, qi) { return st.si + ':' + (qi == null ? st.qi : qi); }

  function optionLabel(name, j, text, checked, onPick) {
    var lab = el('label', 'lt__opt');
    var inp = el('input', 'lt__radio'); inp.type = 'radio'; inp.name = name; inp.value = j; inp.checked = checked;
    lab.appendChild(inp); lab.appendChild(el('span', 'lt__key', LETTERS[j])); lab.appendChild(el('span', 'lt__txt', text));
    lab.insertAdjacentHTML('beforeend', '<svg class="lt__tick" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    inp.addEventListener('change', function () { onPick(j); });
    return { lab: lab, inp: inp };
  }

  function renderMC(st) {
    var fs = el('fieldset', 'lt__q'), k = aKey(st);
    fs.appendChild(el('legend', null, st.q.q));
    var box = el('div', 'lt__opts');
    st.q.o.forEach(function (o, j) {
      var x = optionLabel('q' + k, j, o, answers[k] === j, function () {
        answers[k] = j;
        clearTimeout(timer);
        timer = setTimeout(function () { timer = null; next(); }, reduce ? 150 : 420);
      });
      // Clicking the answer that is already picked moves on (the label click runs before the radio changes)
      x.lab.addEventListener('click', function (e) { if (e.target !== x.inp && !timer && x.inp.checked) next(); });
      box.appendChild(x.lab);
    });
    fs.appendChild(box);
    fs.appendChild(el('p', 'lt__hint', 'Tap an answer to continue'));
    return fs;
  }

  function renderText(st) {
    var fs = el('fieldset', 'lt__q'), k = aKey(st);
    fs.appendChild(el('legend', null, st.q.q));
    var row = el('div', 'lt-type');
    var inp = textInput(k);
    var btn = el('button', 'btn btn--red lt-type__go', 'Next'); btn.type = 'button';
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); next(); } });
    btn.addEventListener('click', next);
    row.appendChild(inp); row.appendChild(btn);
    fs.appendChild(row);
    fs.appendChild(el('p', 'lt__hint', 'Press Enter or tap Next. Spelling counts.'));
    return fs;
  }
  function textInput(k) {
    var inp = el('input', 'lt-type__input'); inp.type = 'text'; inp.autocomplete = 'off'; inp.autocapitalize = 'off'; inp.spellcheck = false;
    inp.placeholder = 'Type your answer'; inp.value = answers[k] || '';
    inp.addEventListener('input', function () { answers[k] = inp.value.trim(); });
    return inp;
  }

  // Keyboard: A–D or 1–4 picks an answer on Part 1 multiple-choice questions
  document.addEventListener('keydown', function (e) {
    if (run.hidden || !steps || steps[i].kind !== 'q' || e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target.tagName; if (t === 'INPUT' && e.target.type !== 'radio' || t === 'TEXTAREA' || t === 'SELECT') return;
    var inputs = stage.querySelectorAll('.lt__radio'); if (!inputs.length) return;
    var k = e.key.toLowerCase(), idx = 'abcdefg'.indexOf(k); if (idx < 0) idx = '1234567'.indexOf(k);
    if (idx >= 0 && idx < inputs.length) { inputs[idx].checked = true; inputs[idx].dispatchEvent(new Event('change', { bubbles: true })); }
  });

  // ---------- Part 2: listening, all questions on one page ----------
  // The recording is downloaded in full before it can be played. The host does not answer range requests, so an
  // <audio> pointed at the file itself may not play on iPhones, and cannot be relied on to resume where it stopped.
  var repaint = null;
  function getRecording(s) {
    if (s.blobUrl || s.fetching) return;
    s.fetching = true; s.failed = false;
    fetch(s.audio).then(function (r) { if (!r.ok) throw new Error('network'); return r.blob(); })
      .then(function (b) { s.blobUrl = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })); }, function () { s.failed = true; })
      .then(function () { s.fetching = false; if (repaint) repaint(); });
  }
  function stopAudio() {
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); }
    if (listen && (listen.state === 'playing' || listen.state === 'loading' || listen.state === 'paused')) listen.state = 'done';
  }

  function renderListening(st) {
    var s = st.s, box = el('div', 'lt-listen');
    box.appendChild(el('p', 'lt-task__label', 'Listening'));
    box.appendChild(el('p', 'lt-listen__intro', s.intro));

    var player = el('div', 'lt-player');
    var btn = el('button', 'btn btn--red lt-player__btn'); btn.type = 'button';
    var info = el('div', 'lt-player__info');
    var msg = el('p', 'lt-player__msg');
    var bar = el('div', 'lt-player__bar'), fill = el('span'); bar.appendChild(fill);
    bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', 'Recording progress'); bar.setAttribute('aria-valuemin', 0); bar.setAttribute('aria-valuemax', 100);
    var time = el('span', 'lt-player__time');
    info.appendChild(msg); info.appendChild(bar); info.appendChild(time);
    player.appendChild(btn); player.appendChild(info);
    box.appendChild(player);

    var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
    function paint() {
      var d = audio && isFinite(audio.duration) ? audio.duration : 0, t = audio ? audio.currentTime : 0;
      var pct = listen.state === 'done' ? 100 : d ? Math.min(t / d * 100, 100) : 0;
      fill.style.width = pct + '%'; bar.setAttribute('aria-valuenow', Math.round(pct));
      time.textContent = listen.state === 'done' ? 'Finished' : d ? fmtTime(t) + ' / ' + fmtTime(d) : '';
      btn.hidden = !(listen.state === 'idle' || listen.state === 'error' || listen.state === 'paused');
      var wait = listen.state === 'idle' && !s.blobUrl; // not downloaded yet
      btn.disabled = wait && !s.failed;
      btn.innerHTML = wait && !s.failed ? 'Loading…' : PLAY + (listen.state === 'idle' && !wait ? 'Play recording' : listen.state === 'paused' ? 'Resume' : 'Try again');
      player.className = 'lt-player is-' + (wait && s.failed ? 'error' : listen.state);
      msg.textContent = {
        idle: 'Read the questions below first. The recording plays once only. You cannot pause, skip or replay it.',
        loading: 'Loading the recording…',
        playing: 'Playing. Answer the questions as you listen.',
        paused: 'The recording stopped. Tap Resume to carry on from where it stopped.',
        done: 'The recording has finished. Check your answers, then continue.',
        error: 'The recording could not load. Check your internet connection and try again.'
      }[wait && s.failed ? 'error' : listen.state];
      updateBack();
    }
    function start() {
      if (!s.blobUrl) { getRecording(s); tick(); return; }
      if (!audio) {
        audio = new Audio(); audio.preload = 'auto';
        audio.addEventListener('timeupdate', function () { if (listen.state === 'loading') listen.state = 'playing'; if (audio.currentTime > listen.at) listen.at = audio.currentTime; tick(); });
        audio.addEventListener('playing', function () { listen.state = 'playing'; tick(); });
        audio.addEventListener('ended', function () { listen.state = 'done'; tick(); });
        audio.addEventListener('pause', function () { if (listen.state === 'playing' && !audio.ended) { listen.state = 'paused'; tick(); } });
        audio.addEventListener('error', function () { if (listen.state === 'loading' || listen.state === 'playing') { listen.state = listen.at > 0 ? 'paused' : 'error'; tick(); } });
        // No seeking: put it back if anything moves it
        audio.addEventListener('seeking', function () { if (Math.abs(audio.currentTime - listen.at) > 1) audio.currentTime = listen.at; });
      }
      if (!audio.getAttribute('src') || audio.error) { audio.src = s.blobUrl; }
      listen.state = 'loading'; tick();
      var resumeAt = listen.at;
      if (resumeAt > 0) { try { audio.currentTime = resumeAt; } catch (err) {} }
      var p = audio.play();
      if (p && p.catch) p.catch(function () { if (listen.state === 'loading') { listen.state = resumeAt > 0 ? 'paused' : 'error'; tick(); } });
    }
    function tick() { if (box.isConnected) paint(); }
    btn.addEventListener('click', start);
    repaint = tick;
    getRecording(s); // tries again here if the earlier download failed

    var list = el('ol', 'lt-listen__qs');
    s.questions.forEach(function (q, qi) {
      var li = el('li', 'lt-lq'), k = aKey(st, qi);
      var num = el('span', 'lt-lq__n', qi + 1);
      var body = el('div', 'lt-lq__body');
      var qid = 'lq-' + st.si + '-' + qi;
      var p = el('p', 'lt-lq__q', q.q); p.id = qid;
      body.appendChild(p);
      if (q.t === 'mc') {
        var opts = el('div', 'lt-lq__opts'); opts.setAttribute('role', 'radiogroup'); opts.setAttribute('aria-labelledby', qid);
        q.o.forEach(function (o, j) {
          var x = optionLabel('l' + k, j, o, answers[k] === j, function () { answers[k] = j; li.classList.add('is-answered'); });
          opts.appendChild(x.lab);
        });
        body.appendChild(opts);
      } else {
        var inp = textInput(k); inp.setAttribute('aria-labelledby', qid);
        inp.addEventListener('input', function () { li.classList.toggle('is-answered', !!inp.value.trim()); });
        body.appendChild(inp);
      }
      if (answers[k] != null && answers[k] !== '') li.classList.add('is-answered');
      li.appendChild(num); li.appendChild(body); list.appendChild(li);
    });
    box.appendChild(list);

    var acts = el('div', 'lt-listen__acts');
    var go = el('button', 'btn btn--red lt-start__go', 'Continue to writing'); go.type = 'button';
    go.addEventListener('click', function () {
      if (listen.state === 'idle' || listen.state === 'error') { if (!confirm('You have not played the recording yet. You will not be able to come back and play it. Continue anyway?')) return; }
      else if (listen.state !== 'done') { if (!confirm('The recording is still playing. If you continue, it will stop and you cannot play it again. Continue?')) return; }
      stopAudio(); listen.state = 'done';
      next();
    });
    acts.appendChild(go);
    box.appendChild(acts);
    paint();
    return box;
  }

  // ---------- Part 3: writing ----------
  function renderWriting(st) {
    var s = st.s, box = el('div', 'lt-task');
    box.appendChild(el('p', 'lt-task__label', 'Writing'));
    box.appendChild(el('h3', 'lt-task__prompt', s.prompt));
    var para = el('blockquote', 'lt-para', s.paragraph);
    box.appendChild(para);
    var ta = el('textarea', 'lt-task__text lt-task__text--short'); ta.rows = 4; ta.value = writing; ta.setAttribute('aria-label', 'Your summary');
    ta.placeholder = 'Write your summary here…';
    var meta = el('div', 'lt-task__meta');
    var count = el('span', 'lt-task__count');
    function upd() {
      writing = ta.value; var n = words(writing);
      count.textContent = n === 1 ? '1 word' : n + ' words';
      count.classList.toggle('is-ok', n >= s.min && n <= s.max);
      count.classList.toggle('is-long', n > s.max);
      go.textContent = n ? 'Finish the test' : 'Skip and finish';
    }
    var acts = el('div', 'lt-task__acts');
    var go = el('button', 'btn btn--red', 'Finish the test'); go.type = 'button';
    go.addEventListener('click', function () {
      var n = words(writing);
      if (n > s.max && !confirm('Your summary is ' + n + ' words. One or two sentences is usually ' + s.min + ' to ' + s.max + ' words. Finish anyway?')) return;
      next();
    });
    ta.addEventListener('input', upd);
    meta.appendChild(count); acts.appendChild(go); meta.appendChild(acts);
    box.appendChild(el('p', 'lt-task__note', 'Use your own words. Aim for one or two sentences (about ' + s.min + ' to ' + s.max + ' words). A trainer will mark it.'));
    box.appendChild(ta); box.appendChild(meta);
    upd();
    return box;
  }

  // ---------- Details ----------
  function finishSteps() {
    stopAudio();
    $('lt-progress').style.width = '100%';
    $('lt-details-error').hidden = true;
    show(details);
    details.querySelector('input[name=name]').focus({ preventScroll: true });
  }
  var phoneIn = details.elements.phone, phoneHint = $('lt-phone-hint');
  phoneIn.addEventListener('input', function () {
    var p = cleanPhone(phoneIn.value);
    phoneHint.textContent = p ? 'We will WhatsApp you at ' + prettyPhone(p) : 'A 10-digit Indian mobile number, or + and your country code';
    phoneHint.classList.toggle('is-ok', !!p);
    phoneIn.removeAttribute('aria-invalid');
  });
  details.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = details.elements, err = $('lt-details-error');
    var name = f.name.value.trim(), phone = cleanPhone(f.phone.value), email = f.email.value.trim();
    var bad = null, msg = '';
    if (!name) { msg = 'Please enter your name.'; bad = f.name; }
    else if (!phone) { msg = f.phone.value.trim() ? 'Please check your WhatsApp number. Enter a 10-digit mobile number, or + and your country code.' : 'Please enter your WhatsApp number. A trainer will send your result there.'; bad = f.phone; }
    else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg = 'Please check your email address, or leave it empty.'; bad = f.email; }
    if (msg) {
      err.textContent = msg; err.hidden = false;
      bad.setAttribute('aria-invalid', 'true'); bad.focus();
      return;
    }
    if (f.website.value) return; // spam bot
    var person = { name: name, phone: phone, email: email, course: f.course.value };
    var r = score();
    inProgress = false;
    showDone(person);
    send(r, person);
    if (window.fbq) { fbq('track', 'Lead', { content_name: 'Level test ' + test.name }); fbq('trackCustom', 'LevelTestComplete', { test: key }); }
  });

  // ---------- Marking (for the report only) ----------
  function isRight(q, a) {
    if (q.t === 'mc') return a === q.a;
    var n = norm(a); return !!n && q.accept.some(function (x) { return norm(x) === n; });
  }
  function shown(q, a) { return q.t === 'mc' ? (a == null ? '(no answer)' : LETTERS[a] + ': ' + q.o[a]) : (a ? a : '(no answer)'); }
  function correct(q) { return q.t === 'mc' ? LETTERS[q.a] + ': ' + q.o[q.a] : q.a; }
  function score() {
    var by = {}, items = [], total = 0, right = 0;
    test.sections.forEach(function (s, si) {
      if (!s.questions) return;
      s.questions.forEach(function (q, qi) {
        var a = answers[si + ':' + qi], ok = isRight(q, a);
        by[s.type] = by[s.type] || { right: 0, total: 0 }; by[s.type].total++; total++;
        if (ok) { by[s.type].right++; right++; }
        items.push({ si: si, qi: qi, s: s, q: q, ok: ok, yours: shown(q, a), correct: correct(q) });
      });
    });
    var p1 = { right: 0, total: 0 };
    ['grammar', 'reading'].forEach(function (k) { if (by[k]) { p1.right += by[k].right; p1.total += by[k].total; } });
    var pct = right / total * 100;
    var band = test.bands.filter(function (b) { return pct >= b[0]; }).pop();
    return { score: right, total: total, pct: pct, by: by, part1: p1, items: items, band: band };
  }
  function sectionSummary(r) {
    var out = [PART1 + ' ' + r.part1.right + '/' + r.part1.total];
    if (r.by.listening) out.push('Listening ' + r.by.listening.right + '/' + r.by.listening.total);
    return out;
  }

  // ---------- Submitted ----------
  var lastSend = null;
  function showDone(person) {
    show(done);
    $('lt-done-title').textContent = 'Thank you, ' + person.name.split(' ')[0] + '. Your test is in.';
    $('lt-done-phone').textContent = prettyPhone(person.phone);
    $('lt-done-test').textContent = test.name;
    var msg = 'Hi, I just took the free IELTS ' + test.name + ' level test on your website.\nName: ' + person.name + '\nPreparing for: ' + person.course +
      '\nTarget band:\nTest date (if booked):\nPlease send me my result. I\'d also like a free trial class.' + (ref ? '\nReferred by: ' + ref : '');
    $('lt-wa').href = app.dataset.wa.replace(/text=.*$/, 'text=') + encodeURIComponent(msg);
    var share = 'I just took a free IELTS level test from Casper Academy. It has grammar, reading, listening and writing, and a trainer checks your answers. Try it:\nhttps://www.casperacademy.in/ielts-level-test?utm_source=whatsapp&utm_medium=share&utm_campaign=level_test';
    $('lt-share').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(share);
    done.focus({ preventScroll: true });
  }
  function setStatus(state, text) {
    var s = $('lt-send-status'), retry = $('lt-retry');
    s.className = 'lt-done__status is-' + state; s.textContent = text;
    retry.hidden = state !== 'err';
  }
  $('lt-retry').addEventListener('click', function () { if (lastSend) lastSend(); });

  // ---------- Report for Casper Academy ----------
  function reportHtml(r, person, when) {
    var phoneDigits = person.phone.replace(/\D/g, '');
    var h = '<!doctype html><html><head><meta charset="utf-8"><style>' +
      'body{font-family:Arial,Helvetica,sans-serif;color:#1e1a50;font-size:11pt;line-height:1.4;margin:0}' +
      'h1{font-size:20pt;margin:0 0 2px}h2{font-size:13pt;margin:22px 0 8px;padding-bottom:4px;border-bottom:2px solid #c8183f}h3{font-size:11pt;margin:14px 0 6px}' +
      '.muted{color:#6b6790}.kv{border-collapse:collapse;margin:10px 0}.kv td{padding:3px 14px 3px 0;vertical-align:top}.kv td:first-child{color:#6b6790}' +
      '.sum{border-collapse:collapse;width:100%;margin-top:8px}.sum th,.sum td{border:1px solid #ddd;padding:6px 8px;text-align:left}.sum th{background:#f3f2f8}' +
      '.big{font-size:16pt;font-weight:bold}.q{border-collapse:collapse;width:100%;font-size:9.5pt}.q th,.q td{border:1px solid #ddd;padding:5px 6px;text-align:left;vertical-align:top}.q th{background:#f3f2f8}' +
      '.ok{background:#e9f7f0}.no{background:#fdeef1}.mark{font-weight:bold;text-align:center;width:26px}.ok .mark{color:#0d7345}.no .mark{color:#c8183f}' +
      '.box{border:1px solid #ddd;padding:10px 12px;white-space:pre-wrap;background:#fafafa}.passage{font-size:9.5pt;color:#444}' +
      '</style></head><body>';
    h += '<p class="muted">Casper Academy · Free IELTS level test report</p><h1>' + esc(person.name) + ': ' + esc(test.name) + ' test</h1>';
    h += '<table class="kv"><tr><td>WhatsApp</td><td><a href="https://wa.me/' + phoneDigits + '">' + esc(prettyPhone(person.phone)) + '</a></td></tr>' +
      '<tr><td>Email</td><td>' + (person.email ? esc(person.email) : '(not given)') + '</td></tr>' +
      '<tr><td>Preparing for</td><td>' + esc(person.course) + '</td></tr>' +
      (ref ? '<tr><td>Referred by</td><td>' + esc(ref) + '</td></tr>' : '') +
      '<tr><td>Taken</td><td>' + esc(when) + '</td></tr></table>';
    h += '<p class="muted">The student has not seen this score or the answers. They were told a trainer will message them on WhatsApp with their result.</p>';
    h += '<h2>Summary</h2><p><span class="big">' + r.score + ' / ' + r.total + '</span> &nbsp; Estimated band <b>' + esc(r.band[1]) + '</b> (CEFR ' + esc(r.band[2]) + ')</p>';
    h += '<table class="sum"><tr><th>Part</th><th>Result</th></tr>';
    h += '<tr><td>Part 1: ' + PART1 + '</td><td>' + r.part1.right + ' / ' + r.part1.total + ' correct (grammar and vocabulary ' + r.by.grammar.right + '/' + r.by.grammar.total + ', reading ' + r.by.reading.right + '/' + r.by.reading.total + ')</td></tr>';
    if (r.by.listening) h += '<tr><td>Part 2: Listening</td><td>' + r.by.listening.right + ' / ' + r.by.listening.total + ' correct' + (listen.at > 0 ? '' : ' (recording not played)') + '</td></tr>';
    h += '<tr><td>Part 3: Writing</td><td>' + (words(writing) ? words(writing) + ' words (to mark, below)' : 'Skipped') + '</td></tr></table>';
    h += '<p class="muted">Suggested next step: ' + esc(r.band[4]) + '</p>';

    function table(items) {
      var t = '<table class="q"><tr><th>#</th><th>Question</th><th>Their answer</th><th>Correct answer</th><th></th></tr>';
      items.forEach(function (x) {
        t += '<tr class="' + (x.ok ? 'ok' : 'no') + '"><td>' + x.n + '</td><td>' + esc(x.q.q) + '</td><td>' + esc(x.yours) + '</td><td>' + esc(x.correct) + '</td><td class="mark">' + (x.ok ? '✓' : '✗') + '</td></tr>';
      });
      return t + '</table>';
    }
    var n = 0;
    r.items.forEach(function (x) { x.n = isPart1(x.s) ? ++n : x.qi + 1; });
    h += '<h2>Part 1: ' + PART1 + ': ' + r.part1.right + ' / ' + r.part1.total + '</h2>';
    test.sections.forEach(function (s, si) {
      if (!isPart1(s)) return;
      var items = r.items.filter(function (x) { return x.si === si; });
      if (s.type === 'reading') h += '<h3>Reading</h3><p class="passage"><b>' + esc(s.passage.title) + '.</b> ' + esc(s.passage.paras.join(' ')) + '</p>';
      else h += '<h3>Grammar and vocabulary</h3>';
      h += table(items);
    });
    test.sections.forEach(function (s, si) {
      if (s.type === 'listening') {
        var items = r.items.filter(function (x) { return x.si === si; });
        h += '<h2>Part 2: Listening: ' + r.by.listening.right + ' / ' + items.length + '</h2><p class="passage">' + esc(s.intro) + '</p>' + table(items);
      }
      if (s.type === 'writing') {
        h += '<h2>Part 3: Writing (to mark)</h2><p><b>Task:</b> ' + esc(s.prompt) + '</p><p class="passage">' + esc(s.paragraph) + '</p>';
        h += words(writing) ? '<p class="muted">Their summary, ' + words(writing) + ' words:</p><div class="box">' + esc(writing) + '</div>' : '<p>Skipped.</p>';
      }
    });
    return h + '</body></html>';
  }

  function send(r, person) {
    var endpoint = app.dataset.endpoint;
    if (!endpoint) { setStatus('err-none', 'To make sure a trainer sees your test, tap "Message us on WhatsApp" below.'); return; }
    var when = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
    var body = JSON.stringify({
      test: test.name, name: person.name, phone: person.phone, email: person.email, course: person.course, ref: ref,
      score: r.score, total: r.total, band: r.band[1], cefr: r.band[2], when: when,
      sections: sectionSummary(r), writingWords: words(writing),
      html: reportHtml(r, person, when), page: location.href
    });
    var tries = 0;
    function post() {
      tries++;
      setStatus('sending', 'Sending your answers to Casper Academy…');
      fetch(endpoint, { method: 'POST', body: body, headers: { 'Content-Type': 'text/plain;charset=utf-8' } })
        .then(function (res) { return res.json(); })
        .then(function (j) {
          if (!j.ok) throw new Error(j.error || 'failed');
          setStatus('ok', 'Your answers have been sent to Casper Academy.');
        })
        .catch(function () {
          if (tries < 3) { setTimeout(post, tries * 2500); return; }
          tries = 0;
          setStatus('err', 'We could not send your answers. Check your internet connection and try again, or message us on WhatsApp.');
        });
    }
    lastSend = post;
    post();
  }
})();
