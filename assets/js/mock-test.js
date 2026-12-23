/*
 * Casper Academy IELTS-style mock test (mock-exam.php). Runs Listening, Reading and Writing like the
 * computer-delivered exam: timer, bottom question bar, flag for review, split screen and highlighting.
 * Listening and Reading are marked here and shown as estimated bands; the full report (every answer,
 * plus the Writing) is posted to the Google Apps Script for the trainer.
 * Progress is saved in this browser, so a refresh or a dropped connection does not lose the test.
 * Mock 2 onwards is for Casper students: the test and its recordings are encrypted files that are decrypted
 * here with the students' passcode (see tools/mocks/lock.py). The passcode is asked once per device.
 */
(function () {
  'use strict';
  var app = document.getElementById('mk-app');
  if (!app) return;
  var MOCKS = JSON.parse(document.getElementById('mk-data').textContent);
  var $ = function (id) { return document.getElementById(id); };
  var main = $('mk-main'), top = $('mk-top'), nav = $('mk-nav'), parthead = $('mk-parthead');
  var params = new URLSearchParams(location.search);
  var LOCKED = JSON.parse(document.getElementById('mk-locked').textContent);
  var lockedInfo = (LOCKED.mocks || []).filter(function (m) { return m.id === params.get('mock'); })[0];
  if (lockedInfo) openLocked(lockedInfo); else openFree(MOCKS[params.get('mock')] || MOCKS['academic-1']);

  // Free mocks: each part is downloaded in full before it plays. The host does not answer range requests, so an
  // <audio> pointed at the file itself cannot jump back to where a student was after a reload.
  function openFree(m) {
    m.sections.listening.parts.forEach(function (p) {
      var url = p.audio, pending = null;
      p.audio = null;
      p.load = function () {
        if (!pending) pending = fetch(url).then(function (r) { if (!r.ok) throw new Error('network'); return r.blob(); })
          .then(function (b) { p.audio = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })); })
          .catch(function (e) { pending = null; throw e; });
        return pending;
      };
    });
    run(m);
  }

  // ---------- Passcode (locked mocks) ----------
  function openLocked(info) {
    var subtle = window.crypto && window.crypto.subtle, W = LOCKED.wrap, STORE = 'casper-mock-key', mockP = null;
    document.title = info.name + ' | Casper Academy';
    function bytes(b64) { return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); }); }
    function screen(html) { main.className = 'mk-main mk-main--page'; main.innerHTML = '<div class="mk-page"><p class="mk-brand">Casper Academy · IELTS-style mock test</p><h1>' + info.name + '</h1>' + html + '</div>'; }
    function getFile(key, url) {
      return fetch(url).then(function (r) { if (!r.ok) throw new Error('network'); return r.arrayBuffer(); })
        .then(function (b) { return subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(b, 0, 12) }, key, new Uint8Array(b, 12)); });
    }
    function open(raw) {
      screen('<p class="mk-lead" role="status">Opening the test…</p>');
      subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']).then(function (key) {
        return getFile(key, info.file).then(function (buf) {
          var m = JSON.parse(new TextDecoder().decode(buf));
          m.sections.listening.parts.forEach(function (p) {
            var pending = null;
            // p.load() downloads and decrypts this part once, then sets p.audio
            p.load = function () {
              if (!pending) pending = getFile(key, p.audio_bin).then(function (b) { p.audio = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })); })
                .catch(function (e) { pending = null; throw e; });
              return pending;
            };
          });
          mockP = m;
        });
      }).then(function () { run(mockP); }, function () {
        screen('<p class="mk-lead">The test could not be opened. Check your internet connection and try again.</p><div class="mk-actions"><button class="mk-btn mk-btn--big" id="mk-again" type="button">Try again</button></div>');
        document.getElementById('mk-again').addEventListener('click', function () { open(raw); });
      });
    }
    function ask() {
      var wa = app.dataset.wa + encodeURIComponent('Hi, please send me the passcode for the ' + info.name + '.');
      screen('<p class="mk-lead">This mock test is for Casper Academy students. Enter the passcode from your trainer to open it.</p>' +
        '<form class="mk-form" id="mk-code-form" novalidate><label class="mk-field"><span>Passcode</span>' +
        '<input id="mk-code" class="mk-code" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="40" aria-describedby="mk-code-err"></label>' +
        '<p class="mk-err" id="mk-code-err" role="alert"></p>' +
        '<div class="mk-actions"><button class="mk-btn mk-btn--big" id="mk-code-btn" type="submit">Open the test</button><a class="mk-btn mk-btn--ghost" href="' + wa.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '" target="_blank" rel="noopener">Ask for the passcode</a></div></form>' +
        '<p class="mk-small">You only need to enter it once on this device. Not a student yet? <a href="/mock-exam?mock=' + info.id.replace(/\d+$/, '1') + '">Take the free mock test</a>.</p>');
      var input = document.getElementById('mk-code'), err = document.getElementById('mk-code-err'), btn = document.getElementById('mk-code-btn');
      input.focus();
      if (!subtle) { err.textContent = 'This browser cannot open the test. Please use an up-to-date version of Chrome, Edge, Firefox or Safari.'; btn.disabled = true; return; }
      document.getElementById('mk-code-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var code = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (!code) { err.textContent = 'Please enter the passcode.'; input.focus(); return; }
        err.textContent = ''; btn.disabled = true; btn.textContent = 'Checking…';
        subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey'])
          .then(function (k) { return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(W.salt), iterations: W.iter }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
          .then(function (k) { return subtle.decrypt({ name: 'AES-GCM', iv: bytes(W.iv) }, k, bytes(W.key)); })
          .then(function (raw) {
            raw = new Uint8Array(raw);
            try { localStorage.setItem(STORE, JSON.stringify({ v: W.iv, k: btoa(String.fromCharCode.apply(null, raw)) })); } catch (e2) {}
            open(raw);
          }, function () { btn.disabled = false; btn.textContent = 'Open the test'; err.textContent = 'That passcode is not right. Check it with your trainer.'; input.select(); });
      });
    }
    var saved = null; try { saved = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) {}
    if (subtle && saved && saved.v === W.iv) open(bytes(saved.k)); else ask();   // a new passcode asks every device again
  }

  // ---------- The test ----------
  function run(mock) {
  var ref = (params.get('ref') || '').replace(/[^\w\- ]/g, '').slice(0, 40);
  var KEY = 'casper-mock:' + mock.id + (mock.rev ? ':r' + mock.rev : '');
  var NAMES = { listening: 'Listening', reading: 'Reading', writing: 'Writing' };
  var S = null;               // saved state
  var timerTick = null, audio = null, saveTimer = null;

  // ---------- Bands (estimated; published averages vary a little between test versions) ----------
  var BANDS = {
    listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0]],
    academic: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0]],
    general: [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [35, 7], [33, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3], [6, 2.5], [0, 0]]
  };
  function band(table, raw) { for (var i = 0; i < table.length; i++) if (raw >= table[i][0]) return table[i][1]; return 0; }
  function fmtBand(b) { return b ? b.toFixed(1) : '–'; }

  // ---------- Helpers ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function words(t) { return (String(t || '').trim().match(/\S+/g) || []).length; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/[.,;:!?"]+$/g, '').replace(/\s+/g, ' ').trim(); }
  function letter(i) { return String.fromCharCode(65 + i); }
  var ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii'];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function clearSaved() { try { localStorage.removeItem(KEY); } catch (e) {} }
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
  function sec() { return mock.sections[S.order[S.si]]; }
  function secKey() { return S.order[S.si]; }

  // ---------- Options, help, hide ----------
  function applyPrefs() {
    var p = {}; try { p = JSON.parse(localStorage.getItem('casper-mock-prefs') || '{}'); } catch (e) {}
    document.body.dataset.contrast = p.contrast || 'bw';
    document.body.dataset.size = p.size || 'regular';
    document.querySelectorAll('.mk-menu__row button').forEach(function (b) {
      b.setAttribute('aria-pressed', document.body.dataset[b.parentNode.dataset.set] === b.dataset.v ? 'true' : 'false');
    });
  }
  $('mk-opt-btn').addEventListener('click', function (e) {
    e.stopPropagation();
    var m = $('mk-menu'); m.hidden = !m.hidden; this.setAttribute('aria-expanded', String(!m.hidden));
  });
  document.addEventListener('click', function (e) { if (!$('mk-menu').contains(e.target)) { $('mk-menu').hidden = true; $('mk-opt-btn').setAttribute('aria-expanded', 'false'); } });
  document.querySelectorAll('.mk-menu__row button').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = {}; try { p = JSON.parse(localStorage.getItem('casper-mock-prefs') || '{}'); } catch (e) {}
      p[b.parentNode.dataset.set] = b.dataset.v;
      try { localStorage.setItem('casper-mock-prefs', JSON.stringify(p)); } catch (e) {}
      applyPrefs();
    });
  });
  applyPrefs();
  $('mk-hide-btn').addEventListener('click', function () { $('mk-hidden').hidden = false; });
  $('mk-resume-hide').addEventListener('click', function () { $('mk-hidden').hidden = true; });
  $('mk-help-btn').addEventListener('click', function () {
    modal('Help', '<ul class="mk-help">' +
      '<li>Click a question number in the bar at the bottom to go to that question. The arrows move to the previous or next question.</li>' +
      '<li>A dark number has not been answered. An underlined number has been answered. The question you are on has a blue border.</li>' +
      '<li>Tick <strong>Review</strong> to mark a question you want to look at again. It shows as a circle.</li>' +
      '<li>Click another part in the bottom bar to move to that part.</li>' +
      (secKey() === 'reading' ? '<li>To highlight text in the passage, select it and choose <strong>Highlight</strong>. Click a highlight to clear it. Drag the bar between the passage and the questions to resize them.</li>' : '') +
      (secKey() === 'listening' ? '<li>The recording plays once and cannot be paused. Change the volume with the slider at the top.</li>' : '') +
      '<li><strong>Hide</strong> covers the screen, but the clock keeps running.</li>' +
      '<li><strong>Options</strong> changes the colours and text size.</li></ul>', [['Close', null, true]]);
  });

  function modal(title, body, buttons) {
    $('mk-modal-title').textContent = title;
    $('mk-modal-body').innerHTML = body;
    var box = $('mk-modal-btns'); box.innerHTML = '';
    buttons.forEach(function (b) {
      var el = document.createElement('button');
      el.type = 'button'; el.className = 'mk-btn' + (b[2] ? '' : ' mk-btn--ghost'); el.textContent = b[0];
      el.addEventListener('click', function () { $('mk-modal').hidden = true; if (b[1]) b[1](); });
      box.appendChild(el);
    });
    $('mk-modal').hidden = false;
    var first = box.querySelector('.mk-btn:not(.mk-btn--ghost)') || box.querySelector('button'); if (first) first.focus();
  }

  // ---------- Screen chrome ----------
  function chrome(on) { top.hidden = !on; nav.hidden = !on; parthead.hidden = !on; document.body.classList.toggle('mk--running', on); }
  function page(html) { chrome(false); main.className = 'mk-main mk-main--page'; main.innerHTML = '<div class="mk-page">' + html + '</div>'; window.scrollTo(0, 0); }

  // ---------- Start screen ----------
  function startScreen() {
    var saved = load();
    if (saved && !saved.done && saved.order) {
      page('<p class="mk-brand">Casper Academy · IELTS-style mock test</p><h1>' + esc(mock.name) + '</h1>' +
        '<p>You have a test in progress on this device: <strong>' + esc(saved.order.map(function (k) { return NAMES[k]; }).join(', ')) + '</strong>, started by ' + esc(saved.details.name) + '.</p>' +
        '<p>If you continue, the clock carries on from where it is now. Time that passed while you were away still counts, as in the real exam.</p>' +
        '<div class="mk-actions"><button class="mk-btn" id="mk-cont" type="button">Continue my test</button><button class="mk-btn mk-btn--ghost" id="mk-restart" type="button">Start again</button></div>');
      $('mk-cont').addEventListener('click', function () { S = saved; resumeSection(); });
      $('mk-restart').addEventListener('click', function () { clearSaved(); startScreen(); });
      return;
    }
    page('<p class="mk-brand">Casper Academy · IELTS-style mock test</p><h1>' + esc(mock.name) + '</h1>' +
      '<p class="mk-lead">This practice test follows the format and timing of the computer-delivered IELTS ' + esc(mock.module) + ' test. Use a laptop or desktop computer with headphones, in a quiet room.</p>' +
      '<form class="mk-form" id="mk-form" novalidate>' +
      '<h2>Confirm your details</h2>' +
      '<label class="mk-field"><span>Full name</span><input id="mk-name" autocomplete="name" required maxlength="80"></label>' +
      '<label class="mk-field"><span>WhatsApp number</span><input id="mk-phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="e.g. 98765 43210"><small id="mk-phone-hint">Your trainer will send your Writing feedback here.</small></label>' +
      '<label class="mk-field"><span>Email <em>(optional)</em></span><input id="mk-email" type="email" autocomplete="email" maxlength="120"></label>' +
      '<h2>What do you want to take?</h2>' +
      '<div class="mk-modes">' +
      mode('full', 'Full test', 'Listening, Reading and Writing, one after the other. About 2 hours 30 minutes.', true) +
      mode('listening', 'Listening only', 'About 25 minutes. 40 questions.') +
      mode('reading', 'Reading only', '60 minutes. 40 questions.') +
      mode('writing', 'Writing only', '60 minutes. Two tasks.') +
      '</div><p class="mk-err" id="mk-err" role="alert"></p>' +
      '<button class="mk-btn mk-btn--big" type="submit">My details are correct</button></form>' +
      '<p class="mk-small">Speaking is not part of the online test. Your trainer can do a Speaking mock with you on a video call.</p>');
    function mode(v, t, d, on) { return '<label class="mk-mode"><input type="radio" name="mk-mode" value="' + v + '"' + (on ? ' checked' : '') + '><span><strong>' + t + '</strong><small>' + d + '</small></span></label>'; }
    $('mk-phone').addEventListener('input', function () {
      var p = cleanPhone(this.value);
      $('mk-phone-hint').textContent = p ? 'We will WhatsApp you at ' + p + '.' : 'Your trainer will send your Writing feedback here.';
    });
    $('mk-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('mk-name').value.trim(), phone = cleanPhone($('mk-phone').value), email = $('mk-email').value.trim();
      var err = !name ? 'Please enter your name.' : !phone ? 'Please enter a valid WhatsApp number, for example 98765 43210.' :
        (email && !/^\S+@\S+\.\S+$/.test(email)) ? 'Please check your email address, or leave it empty.' : '';
      $('mk-err').textContent = err;
      if (err) return;
      var m = document.querySelector('input[name="mk-mode"]:checked').value;
      S = { mock: mock.id, details: { name: name, phone: phone, email: email }, mode: m,
        order: m === 'full' ? ['listening', 'reading', 'writing'] : [m], si: 0,
        answers: { listening: {}, reading: {}, writing: {} }, flags: {}, cur: {}, part: {}, endAt: {}, listen: null, finished: {}, started: Date.now(),
        id: 'C' + String(Date.now()).slice(-6) };
      save();
      intro();
    });
  }

  // ---------- Section instructions (and sound check for Listening) ----------
  function intro() {
    var k = secKey(), s = sec();
    var info = {
      listening: ['Time: approximately 25 minutes', ['Answer all the questions.', 'You can change your answers at any time during the test.'],
        ['There are 40 questions in this test.', 'Each question carries one mark.', 'There are four parts to the test.', 'You will hear each part once.',
         'For each part of the test there will be time for you to look through the questions and time for you to check your answers.', 'At the end of the recording you will have 2 minutes to check your answers.']],
      reading: ['Time: 1 hour', ['Answer all the questions.', 'You can change your answers at any time during the test.'],
        ['There are 40 questions in this test.', 'Each question carries one mark.', 'There are three parts to the test.', 'The test ends automatically when the time runs out.']],
      writing: ['Time: 1 hour', ['Answer both parts.', 'You can change your answers at any time during the test.'],
        ['There are two parts in this test.', 'Part 2 contributes twice as much as Part 1 to the Writing score.', 'Write at least 150 words for Part 1 and at least 250 words for Part 2.', 'The test ends automatically when the time runs out.']]
    }[k];
    var step = S.order.length > 1 ? '<p class="mk-step">Section ' + (S.si + 1) + ' of ' + S.order.length + '</p>' : '';
    page(step + '<h1>IELTS-style ' + NAMES[k] + (k === 'listening' ? '' : ' (' + esc(mock.module) + ')') + '</h1><p class="mk-time">' + info[0] + '</p>' +
      '<h2 class="mk-caps">Instructions to candidates</h2><ul>' + info[1].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<h2 class="mk-caps">Information for candidates</h2><ul>' + info[2].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      (k === 'listening' ? soundCheck() : '') +
      '<div class="mk-actions"><button class="mk-btn mk-btn--big" id="mk-start" type="button">Start test</button></div>');
    if (k === 'listening') { bindSoundCheck(); needAudio(0, [$('mk-snd'), $('mk-start')]); }
    $('mk-start').addEventListener('click', function () { startSection(); });
  }
  function soundCheck() {
    return '<div class="mk-sound"><h2>Test your sound</h2><p>Put on your headphones and click <strong>Play sound</strong>. You will hear the start of the recording. Adjust the volume so that you can hear it clearly.</p>' +
      '<div class="mk-actions"><button class="mk-btn mk-btn--ghost" id="mk-snd" type="button">Play sound</button>' +
      '<label class="mk-vol mk-vol--inline">Volume <input type="range" id="mk-vol2" min="0" max="1" step="0.05" value="0.9"></label></div></div>';
  }
  // Download the recording for part i first; the buttons stay off until it is ready
  function needAudio(i, btns) {
    var p = mock.sections.listening.parts[i];
    if (!p.load || p.audio) return;
    var labels = btns.map(function (b) { return b.textContent; }), start = btns[btns.length - 1];
    btns.forEach(function (b) { b.disabled = true; }); start.textContent = 'Loading the recording…';
    p.load().then(function () { btns.forEach(function (b, j) { b.disabled = false; b.textContent = labels[j]; }); }, function () {
      start.disabled = false; start.textContent = 'Could not load the recording. Try again';
      start.addEventListener('click', function again(e) { e.stopImmediatePropagation(); start.removeEventListener('click', again, true); start.textContent = labels[labels.length - 1]; needAudio(i, btns); }, true);
    });
  }
  var sndAudio = null;
  function bindSoundCheck() {
    $('mk-snd').addEventListener('click', function () {
      var b = this;
      if (sndAudio && !sndAudio.paused) { sndAudio.pause(); b.textContent = 'Play sound'; return; }
      sndAudio = new Audio(mock.sections.listening.parts[0].audio);
      sndAudio.volume = +$('mk-vol2').value;
      sndAudio.play().catch(function () {});
      b.textContent = 'Stop sound';
      setTimeout(function () { if (sndAudio) { sndAudio.pause(); b.textContent = 'Play sound'; } }, 9000);
    });
    $('mk-vol2').addEventListener('input', function () { $('mk-vol').value = this.value; if (sndAudio) sndAudio.volume = +this.value; });
  }

  // ---------- Running a section ----------
  function startSection() {
    if (sndAudio) { sndAudio.pause(); sndAudio = null; }
    var k = secKey(), s = sec();
    if (k !== 'listening' && !S.endAt[k]) S.endAt[k] = Date.now() + s.minutes * 60000;
    if (S.part[k] == null) S.part[k] = 0;
    save();
    renderSection();
    if (k === 'listening') startListening();
    startTimer();
  }
  function resumeSection() {
    if (S.si >= S.order.length) return finish();
    var k = secKey();
    if (k === 'listening' && S.listen) {
      // audio needs a click to start again
      page('<h1>Continue Listening</h1><p>The recording will continue from Part ' + (S.listen.part + 1) + ', where you stopped.</p><div class="mk-actions"><button class="mk-btn mk-btn--big" id="mk-start" type="button">Continue</button></div>');
      if (!S.listen.checkEnd) needAudio(S.listen.part, [$('mk-start')]);
      $('mk-start').addEventListener('click', startSection);
      return;
    }
    if (k !== 'listening' && S.endAt[k]) return startSection();
    intro();
  }

  function renderSection() {
    chrome(true);
    var k = secKey(), s = sec();
    $('mk-who').textContent = S.details.name + ' · ' + S.id;
    $('mk-vol-wrap').hidden = k !== 'listening';
    $('mk-flag').parentNode.hidden = k === 'writing';
    main.className = 'mk-main mk-main--' + k;
    main.innerHTML = '';
    s.parts.forEach(function (p, pi) {
      var el = document.createElement('section');
      el.className = 'mk-part'; el.dataset.part = pi; el.hidden = pi !== S.part[k];
      el.innerHTML = k === 'writing' ? writingPart(p, pi) : (k === 'reading' ? readingPart(p) : '<div class="mk-qpane mk-qpane--single">' + groupsHtml(p) + '</div>');
      main.appendChild(el);
    });
    restoreAnswers();
    bindInputs();
    if (k === 'reading') bindReading();
    buildNav();
    showPart(S.part[k], true);
  }

  function partOfQ(n) {
    var parts = sec().parts;
    for (var i = 0; i < parts.length; i++) for (var j = 0; j < parts[i].groups.length; j++) {
      var q = parts[i].groups[j].q; if (n >= q[0] && n <= q[1]) return i;
    }
    return 0;
  }
  function qNums(p) { var a = []; p.groups.forEach(function (g) { for (var n = g.q[0]; n <= g.q[1]; n++) a.push(n); }); return a; }

  // ----- Question HTML -----
  function groupsHtml(p) {
    return p.groups.map(function (g) {
      var h = '<div class="mk-group"><h3 class="mk-group__title">Questions ' + g.q[0] + (g.q[1] > g.q[0] ? '–' + g.q[1] : '') + '</h3>' +
        '<p class="mk-group__inst">' + g.instructions + '</p>';
      var labels = g.options ? g.options.map(function (o, i) { return g.letters_only ? o : (g.roman ? ROMAN[i] : letter(i)); }) : [];
      if (g.image) h += '<figure class="mk-fig"><img src="' + g.image + '" alt="' + esc(g.image_alt || '') + '"></figure>';
      if ((g.type === 'select' || g.type === 'gapselect') && !g.letters_only) {
        h += '<div class="mk-box">' + (g.box_title ? '<p class="mk-box__title">' + esc(g.box_title) + '</p>' : '') + '<ul>' +
          g.options.map(function (o, i) { return '<li><b>' + labels[i] + '</b> ' + esc(o) + '</li>'; }).join('') + '</ul></div>';
      }
      if (g.type === 'gap' || g.type === 'gapselect') {
        h += '<div class="mk-notes">' + g.html.replace(/\[\[(\d+)\]\]/g, function (m, n) {
          if (g.type === 'gap') return '<input class="mk-gap" data-q="' + n + '" id="q' + n + '" placeholder="' + n + '" aria-label="Question ' + n + '" autocomplete="off" autocapitalize="off" spellcheck="false">';
          return '<select class="mk-gap mk-gap--select" data-q="' + n + '" id="q' + n + '" aria-label="Question ' + n + '"><option value="">' + n + '</option>' +
            g.options.map(function (o, i) { return '<option value="' + letter(i) + '">' + letter(i) + '  ' + esc(o) + '</option>'; }).join('') + '</select>';
        }) + '</div>';
      } else if (g.type === 'mcq') {
        h += g.items.map(function (it) {
          return '<fieldset class="mk-q" id="q' + it.n + '" data-qwrap="' + it.n + '"><legend><b class="mk-qn">' + it.n + '</b> ' + esc(it.text) + '</legend>' +
            it.options.map(function (o, i) { return '<label class="mk-opt"><input type="radio" name="r' + it.n + '" value="' + letter(i) + '" data-q="' + it.n + '"><b>' + letter(i) + '</b> <span>' + esc(o) + '</span></label>'; }).join('') + '</fieldset>';
        }).join('');
      } else if (g.type === 'choice') {
        h += g.items.map(function (it) {
          return '<fieldset class="mk-q mk-q--choice" id="q' + it.n + '" data-qwrap="' + it.n + '"><legend><b class="mk-qn">' + it.n + '</b> ' + esc(it.text) + '</legend><div class="mk-choice">' +
            g.choices.map(function (c) { return '<label class="mk-opt"><input type="radio" name="r' + it.n + '" value="' + c + '" data-q="' + it.n + '"> <span>' + c + '</span></label>'; }).join('') + '</div></fieldset>';
        }).join('');
      } else if (g.type === 'select') {
        h += '<div class="mk-match">' + g.items.map(function (it) {
          return '<label class="mk-mrow" data-qwrap="' + it.n + '"><b class="mk-qn">' + it.n + '</b> <span>' + esc(it.text) + '</span>' +
            '<select data-q="' + it.n + '" id="q' + it.n + '" aria-label="Question ' + it.n + '"><option value=""></option>' +
            g.options.map(function (o, i) { return '<option value="' + letter(i) + '">' + labels[i] + '</option>'; }).join('') + '</select></label>';
        }).join('') + '</div>';
      } else if (g.type === 'multi') {
        h += '<fieldset class="mk-q" id="q' + g.q[0] + '" data-multi="' + g.q[0] + '-' + g.q[1] + '"><legend><b class="mk-qn">' + g.q[0] + '–' + g.q[1] + '</b> ' + esc(g.text) + '</legend>' +
          g.options.map(function (o, i) { return '<label class="mk-opt"><input type="checkbox" value="' + letter(i) + '" data-multi="' + g.q[0] + '"><b>' + letter(i) + '</b> <span>' + esc(o) + '</span></label>'; }).join('') + '</fieldset>';
      }
      return h + '</div>';
    }).join('');
  }
  function passageHtml(ps) {
    return '<article class="mk-passage">' + (ps.subtitle ? '' : '') + '<h2>' + esc(ps.title) + '</h2>' +
      ps.paras.map(function (pp) { return '<p>' + (pp[0] ? '<b class="mk-plabel">' + pp[0] + '</b> ' : '') + pp[1] + '</p>'; }).join('') + '</article>';
  }
  function readingPart(p) {
    return '<div class="mk-split"><div class="mk-left" data-hl>' + passageHtml(p.passage) + (p.passage2 ? '<hr class="mk-sep">' + passageHtml(p.passage2) : '') + '</div>' +
      '<div class="mk-divider" role="separator" aria-orientation="vertical" aria-label="Resize the passage and the questions" tabindex="0"><span></span></div>' +
      '<div class="mk-right mk-qpane">' + groupsHtml(p) + '</div></div>';
  }
  function writingPart(p, pi) {
    return '<div class="mk-split"><div class="mk-left mk-prompt">' + p.prompt + (p.image ? '<figure class="mk-fig"><img src="' + p.image + '" alt="' + esc(p.image_alt || '') + '"></figure>' : '') + '</div>' +
      '<div class="mk-divider" role="separator" aria-orientation="vertical" aria-label="Resize" tabindex="0"><span></span></div>' +
      '<div class="mk-right mk-wbox"><textarea class="mk-text" data-w="' + p.task + '" aria-label="Your answer for Part ' + (pi + 1) + '" spellcheck="false" autocorrect="off" autocapitalize="off"></textarea>' +
      '<p class="mk-wc">Words: <span data-wc="' + p.task + '">0</span></p></div></div>';
  }

  // ----- Answers -----
  function A() { return S.answers[secKey()]; }
  function restoreAnswers() {
    var a = A();
    main.querySelectorAll('[data-q]').forEach(function (el) {
      var v = a[el.dataset.q]; if (v == null) return;
      if (el.type === 'radio') el.checked = el.value === v; else el.value = v;
    });
    main.querySelectorAll('input[data-multi]').forEach(function (el) { var v = a['m' + el.dataset.multi] || []; el.checked = v.indexOf(el.value) > -1; });
    main.querySelectorAll('textarea[data-w]').forEach(function (el) { el.value = a[el.dataset.w] || ''; countWords(el); });
  }
  function countWords(el) { var n = words(el.value); var c = main.querySelector('[data-wc="' + el.dataset.w + '"]'); if (c) c.textContent = n; }
  var inputsBound = false, readingBound = false;
  function bindInputs() {
    main.querySelectorAll('textarea[data-w]').forEach(function (t) {
      t.addEventListener('keydown', function (e) { if (e.key === 'Tab') { e.preventDefault(); document.execCommand('insertText', false, '    '); } });
    });
    if (inputsBound) return; inputsBound = true;
    main.addEventListener('input', onInput);
    main.addEventListener('change', onInput);
    main.addEventListener('focusin', function (e) {
      var q = e.target.dataset && (e.target.dataset.q || e.target.dataset.multi);
      if (q) setCur(+q, false);
      if (e.target.dataset && e.target.dataset.w) setCur(+e.target.dataset.w, false);
    });
  }
  function onInput(e) {
    var el = e.target, a = A();
    if (el.dataset.q) { a[el.dataset.q] = el.type === 'radio' ? (el.checked ? el.value : a[el.dataset.q]) : el.value; }
    else if (el.dataset.multi) {
      var boxes = main.querySelectorAll('input[data-multi="' + el.dataset.multi + '"]');
      var picked = [].filter.call(boxes, function (b) { return b.checked; });
      if (picked.length > 2) { el.checked = false; picked = picked.filter(function (b) { return b !== el; }); }
      a['m' + el.dataset.multi] = picked.map(function (b) { return b.value; });
    } else if (el.dataset.w) { a[el.dataset.w] = el.value; countWords(el); }
    else return;
    clearTimeout(saveTimer); saveTimer = setTimeout(save, 300);
    updateNav();
  }
  function isAnswered(n) {
    var a = A(), k = secKey();
    if (k === 'writing') return words(a[n]) > 0;
    if (a[n] != null && String(a[n]).trim() !== '') return true;
    // "choose TWO" questions share one set of checkboxes
    var g = findGroup(n);
    if (g && g.type === 'multi') { var v = a['m' + g.q[0]] || []; return v.length > n - g.q[0]; }
    return false;
  }
  function findGroup(n) {
    var parts = sec().parts;
    for (var i = 0; i < parts.length; i++) for (var j = 0; j < (parts[i].groups || []).length; j++) {
      var g = parts[i].groups[j]; if (n >= g.q[0] && n <= g.q[1]) return g;
    }
    return null;
  }

  // ----- Bottom navigation -----
  function buildNav() {
    var k = secKey(), box = $('mk-parts'); box.innerHTML = '';
    sec().parts.forEach(function (p, pi) {
      var nums = k === 'writing' ? [p.task] : qNums(p);
      var d = document.createElement('div'); d.className = 'mk-ptab'; d.dataset.part = pi;
      d.innerHTML = '<button type="button" class="mk-ptab__name">' + esc(p.title) + ' <span class="mk-ptab__count"></span></button><div class="mk-qbtns">' +
        (k === 'writing' ? '' : nums.map(function (n) { return '<button type="button" class="mk-qb" data-qb="' + n + '" aria-label="Question ' + n + '">' + n + '</button>'; }).join('')) + '</div>';
      d.querySelector('.mk-ptab__name').addEventListener('click', function () { showPart(pi); });
      d.querySelectorAll('.mk-qb').forEach(function (b) { b.addEventListener('click', function () { goQ(+b.dataset.qb); }); });
      box.appendChild(d);
    });
    $('mk-submit').querySelector('span').textContent = S.si < S.order.length - 1 ? 'Finish section' : 'Finish test';
    updateNav();
  }
  function updateNav() {
    var k = secKey(), flags = S.flags[k] || {};
    sec().parts.forEach(function (p, pi) {
      var tab = $('mk-parts').querySelector('[data-part="' + pi + '"]'); if (!tab) return;
      var nums = k === 'writing' ? [p.task] : qNums(p), done = 0;
      nums.forEach(function (n) {
        var on = isAnswered(n); if (on) done++;
        var b = tab.querySelector('[data-qb="' + n + '"]'); if (!b) return;
        b.classList.toggle('is-done', on); b.classList.toggle('is-flag', !!flags[n]); b.classList.toggle('is-cur', S.cur[k] === n);
      });
      tab.querySelector('.mk-ptab__count').textContent = k === 'writing' ? '' : done + ' of ' + nums.length;
      tab.classList.toggle('is-open', pi === S.part[k]);
    });
    $('mk-flag').checked = !!flags[S.cur[k]];
  }
  $('mk-flag').addEventListener('change', function () {
    var k = secKey(); S.flags[k] = S.flags[k] || {};
    if (S.cur[k] == null) return;
    if (this.checked) S.flags[k][S.cur[k]] = true; else delete S.flags[k][S.cur[k]];
    save(); updateNav();
  });
  function allQs() {
    var k = secKey(), a = [];
    sec().parts.forEach(function (p) { a = a.concat(k === 'writing' ? [p.task] : qNums(p)); });
    return a;
  }
  $('mk-prev').addEventListener('click', function () { step(-1); });
  $('mk-next').addEventListener('click', function () { step(1); });
  function step(d) {
    var list = allQs(), i = list.indexOf(S.cur[secKey()]);
    if (i < 0) i = d > 0 ? -1 : list.length;
    var n = list[Math.max(0, Math.min(list.length - 1, i + d))];
    if (secKey() === 'writing') { showPart(list.indexOf(n)); } else goQ(n);
  }
  function setCur(n, scroll) { S.cur[secKey()] = n; updateNav(); }
  function goQ(n) {
    var pi = partOfQ(n);
    if (pi !== S.part[secKey()]) showPart(pi, true);
    setCur(n);
    var g = findGroup(n);
    var el = g && g.type === 'multi' ? main.querySelector('[data-multi="' + g.q[0] + '-' + g.q[1] + '"]') : (main.querySelector('#q' + n) || main.querySelector('[data-qwrap="' + n + '"]'));
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    var f = el.matches('input,select') ? el : el.querySelector('input,select');
    if (f) f.focus({ preventScroll: true });
    el.classList.add('mk-flash'); setTimeout(function () { el.classList.remove('mk-flash'); }, 900);
    S.cur[secKey()] = n; updateNav();
  }
  function showPart(pi, keepCur) {
    var k = secKey(), p = sec().parts[pi];
    S.part[k] = pi;
    main.querySelectorAll('.mk-part').forEach(function (el) { el.hidden = +el.dataset.part !== pi; });
    $('mk-part-title').textContent = p.title;
    $('mk-part-inst').textContent = p.instruction;
    if (k === 'writing') { S.cur[k] = p.task; var t = main.querySelector('.mk-part[data-part="' + pi + '"] textarea'); if (t) setTimeout(function () { t.focus(); }, 0); }
    else if (!keepCur || partOfQ(S.cur[k] || 0) !== pi) S.cur[k] = qNums(p)[0];
    var pane = main.querySelector('.mk-part[data-part="' + pi + '"] .mk-qpane'); if (pane && !keepCur) pane.scrollTop = 0;
    save(); updateNav();
  }

  // ----- Reading: divider and highlighting -----
  function bindReading() {
    main.querySelectorAll('.mk-divider').forEach(function (div) {
      var split = div.parentNode;
      function setW(pct) { pct = Math.max(25, Math.min(75, pct)); split.style.setProperty('--left', pct + '%'); }
      div.addEventListener('pointerdown', function (e) {
        e.preventDefault(); div.setPointerCapture(e.pointerId);
        function mv(ev) { var r = split.getBoundingClientRect(); setW((ev.clientX - r.left) / r.width * 100); }
        function up() { div.removeEventListener('pointermove', mv); div.removeEventListener('pointerup', up); }
        div.addEventListener('pointermove', mv); div.addEventListener('pointerup', up);
      });
      div.addEventListener('keydown', function (e) {
        var cur = parseFloat(getComputedStyle(split).getPropertyValue('--left')) || 50;
        if (e.key === 'ArrowLeft') setW(cur - 5); if (e.key === 'ArrowRight') setW(cur + 5);
      });
    });
    if (readingBound) return; readingBound = true;
    var menu = $('mk-hl-menu'), range = null, target = null;
    main.addEventListener('mouseup', function (e) {
      setTimeout(function () {
        var sel = window.getSelection();
        var left = e.target.closest && e.target.closest('[data-hl]');
        if (e.target.classList && e.target.classList.contains('mk-hl') && sel.isCollapsed) {
          target = e.target; range = null; openMenu(e, false); return;
        }
        if (!left || sel.isCollapsed || !left.contains(sel.anchorNode)) { menu.hidden = true; return; }
        range = sel.getRangeAt(0).cloneRange(); target = null; openMenu(e, true);
      }, 0);
    });
    function openMenu(e, isNew) {
      menu.querySelector('[data-act="hl"]').hidden = !isNew;
      menu.querySelector('[data-act="clear"]').hidden = isNew;
      menu.style.left = Math.min(window.innerWidth - 180, e.clientX) + 'px';
      menu.style.top = (e.clientY + 12) + 'px';
      menu.hidden = false;
    }
    menu.addEventListener('mousedown', function (e) { e.preventDefault(); });
    menu.addEventListener('click', function (e) {
      var act = e.target.dataset.act;
      if (act === 'hl' && range) highlight(range);
      if (act === 'clear' && target) { var t = target, p = t.parentNode; while (t.firstChild) p.insertBefore(t.firstChild, t); p.removeChild(t); p.normalize(); }
      window.getSelection().removeAllRanges(); menu.hidden = true;
    });
    document.addEventListener('mousedown', function (e) { if (!menu.contains(e.target)) menu.hidden = true; });
  }
  function highlight(r) {
    var root = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentNode;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = walker.nextNode())) if (r.intersectsNode(n) && n.nodeValue.trim()) nodes.push(n);
    nodes.forEach(function (t) {
      var s = t === r.startContainer ? r.startOffset : 0, en = t === r.endContainer ? r.endOffset : t.nodeValue.length;
      if (en <= s) return;
      var mid = t.splitText(s); mid.splitText(en - s);
      var mark = document.createElement('mark'); mark.className = 'mk-hl';
      mid.parentNode.insertBefore(mark, mid); mark.appendChild(mid);
    });
  }

  // ---------- Timer ----------
  function startTimer() {
    clearInterval(timerTick);
    var flashed = {};
    function tick() {
      var left = timeLeft();
      if (left == null) return;
      var t = $('mk-timer'), mins = Math.ceil(left / 60);
      t.dataset.full = left > 60 ? mins + ' minutes left' : Math.max(0, Math.ceil(left)) + ' seconds left';
      if (!t.classList.contains('is-hidden')) t.textContent = t.dataset.full;
      t.classList.toggle('is-low', left <= 300);
      [600, 300].forEach(function (m) {
        if (left <= m && left > m - 5 && !flashed[m]) { flashed[m] = true; t.classList.add('is-flash'); setTimeout(function () { t.classList.remove('is-flash'); }, 4000); }
      });
      if (left <= 0) { clearInterval(timerTick); timeUp(); }
    }
    tick(); timerTick = setInterval(tick, 500);
  }
  $('mk-timer').addEventListener('click', function () {
    this.classList.toggle('is-hidden');
    this.textContent = this.classList.contains('is-hidden') ? 'Show time' : this.dataset.full;
  });
  function timeLeft() {
    var k = secKey();
    if (k !== 'listening') return (S.endAt[k] - Date.now()) / 1000;
    var L = S.listen; if (!L) return null;
    if (L.checkEnd) return (L.checkEnd - Date.now()) / 1000;
    var parts = mock.sections.listening.parts, rest = 0;
    for (var i = L.part; i < parts.length; i++) rest += durations[i] || 330;
    var cur = audio && !isNaN(audio.currentTime) ? audio.currentTime : L.t || 0;
    return rest - cur + (mock.sections.listening.check_seconds || 120);
  }
  function timeUp() {
    if (secKey() === 'listening') stopAudio();
    modal('Time is up', '<p>The time for this section has finished. Your answers have been saved.</p>', [['Continue', endSection, true]]);
  }

  // ---------- Listening audio ----------
  var durations = mock.sections.listening.parts.map(function (p) { return p.duration || 330; });
  var nextAudio = null, waiting = 0;
  function startListening() {
    if (!S.listen) S.listen = { part: 0, t: 0 };
    if (S.listen.checkEnd) return;
    playPart(S.listen.part, S.listen.t || 0);
  }
  function playPart(i, from) {
    var parts = mock.sections.listening.parts;
    stopAudio();
    if (!parts[i].audio) {
      var turn = ++waiting;
      S.listen.part = i; S.listen.t = from || 0;
      if (S.part.listening !== i) showPart(i);
      listenStatus('Loading the recording…');
      parts[i].load().then(function () { if (turn === waiting) playPart(i, from); }, function () {
        if (turn !== waiting) return;
        listenStatus('The recording could not be loaded. Check your internet connection. <button type="button" class="mk-btn mk-btn--small" id="mk-retry-audio">Try again</button>');
        $('mk-retry-audio').addEventListener('click', function () { playPart(i, from); });
      });
      return;
    }
    waiting++;
    var a = audio = (nextAudio && nextAudio.dataset.part == i) ? nextAudio : new Audio(parts[i].audio);
    nextAudio = null;
    a.volume = +$('mk-vol').value;
    a.preload = 'auto';
    S.listen.part = i;
    if (S.part.listening !== i) showPart(i);
    var started = false;
    function live() { return a === audio; }
    a.addEventListener('loadedmetadata', function () { durations[i] = a.duration; if (from && !started && live()) a.currentTime = from; });
    a.addEventListener('timeupdate', function () { if (live()) S.listen.t = a.currentTime; });
    a.addEventListener('playing', function () { started = true; if (live()) listenStatus(''); });
    a.addEventListener('canplaythrough', function () {
      // load the next part in the background so there is no gap between parts
      if (!live() || nextAudio || i + 1 >= parts.length) return;
      if (!parts[i + 1].audio) { parts[i + 1].load().catch(function () {}); return; }
      nextAudio = new Audio(); nextAudio.dataset.part = i + 1; nextAudio.preload = 'auto'; nextAudio.src = parts[i + 1].audio;
    });
    a.addEventListener('ended', function () {
      if (!live()) return;
      S.listen.t = 0;
      if (i + 1 < parts.length) { playPart(i + 1, 0); }
      else { audio = null; S.listen.checkEnd = Date.now() + (mock.sections.listening.check_seconds || 120) * 1000; save(); listenStatus('The recording has finished. You have 2 minutes to check your answers.'); }
    });
    a.addEventListener('error', function () {
      if (!live()) return;
      listenStatus('The recording stopped because of a connection problem. <button type="button" class="mk-btn mk-btn--small" id="mk-retry-audio">Continue the recording</button>');
      var b = $('mk-retry-audio'); if (b) b.addEventListener('click', function () { playPart(i, S.listen.t || 0); });
    });
    a.play().catch(function () {
      if (!live()) return;
      listenStatus('Click to start the recording. <button type="button" class="mk-btn mk-btn--small" id="mk-retry-audio">Play</button>');
      var b = $('mk-retry-audio'); if (b) b.addEventListener('click', function () { a.play(); });
    });
    clearInterval(saveTimer); saveTimer = setInterval(save, 3000);
  }
  function stopAudio() { var a = audio; audio = null; if (a) { a.pause(); a.removeAttribute('src'); a.load(); } }
  function dropNext() { if (nextAudio) { nextAudio.removeAttribute('src'); nextAudio.load(); nextAudio = null; } }
  function listenStatus(html) {
    var bar = $('mk-listen-status');
    if (!bar) { bar = document.createElement('div'); bar.id = 'mk-listen-status'; bar.className = 'mk-listen-status'; parthead.after(bar); }
    bar.innerHTML = html; bar.hidden = !html;
  }
  $('mk-vol').addEventListener('input', function () { if (audio) audio.volume = +this.value; });

  // ---------- Finishing ----------
  $('mk-submit').addEventListener('click', function () {
    var k = secKey(), un = allQs().filter(function (n) { return !isAnswered(n); }).length;
    var last = S.si === S.order.length - 1;
    var msg = k === 'writing'
      ? '<p>Part 1: ' + words(A()[1]) + ' words. Part 2: ' + words(A()[2]) + ' words.</p>'
      : (un ? '<p>You have <strong>' + un + ' unanswered question' + (un > 1 ? 's' : '') + '</strong>.</p>' : '<p>You have answered every question.</p>');
    if (k === 'listening' && audio) msg += '<p>The recording is still playing. If you finish now, it will stop.</p>';
    modal(last ? 'Finish the test?' : 'Finish this section?', msg + '<p>Once you finish, you cannot go back to this section.</p>',
      [['Go back', null, false], [last ? 'Finish test' : 'Finish section', endSection, true]]);
  });
  function endSection() {
    waiting++; clearInterval(timerTick); clearInterval(saveTimer); stopAudio(); dropNext(); listenStatus('');
    $('mk-hidden').hidden = true;
    S.finished[secKey()] = true;
    S.si++;
    save();
    if (S.si < S.order.length) {
      page('<h1>' + NAMES[S.order[S.si - 1]] + ' finished</h1><p>Your answers have been saved.</p><p>The next section is <strong>' + NAMES[secKey()] + '</strong>. In the real exam there is no break between Listening, Reading and Writing.</p>' +
        '<div class="mk-actions"><button class="mk-btn mk-btn--big" id="mk-next-sec" type="button">Go to ' + NAMES[secKey()] + '</button></div>');
      $('mk-next-sec').addEventListener('click', intro);
    } else finish();
  }

  // ---------- Marking ----------
  function mark(k) {
    var s = mock.sections[k], a = S.answers[k], rows = [], score = 0, byPart = [];
    s.parts.forEach(function (p, pi) {
      var ps = 0, pt = 0;
      p.groups.forEach(function (g) {
        if (g.type === 'multi') {
          var got = a['m' + g.q[0]] || [], right = got.filter(function (x) { return g.answer.indexOf(x) > -1; }).length;
          for (var i = 0; i < g.answer.length; i++) {
            var ok = i < right; if (ok) { score++; ps++; } pt++;
            rows.push([g.q[0] + i, i === 0 ? got.join(', ') : '(see ' + g.q[0] + ')', i === 0 ? g.answer.join(', ') + ' (any order)' : '(see ' + g.q[0] + ')', ok, pi]);
          }
          return;
        }
        for (var n = g.q[0]; n <= g.q[1]; n++) {
          var given = a[n] || '', key, ok;
          if (g.type === 'gap') {
            key = g.answers[n];
            ok = key.some(function (v) { return norm(v) === norm(given) || norm(v).replace(/\s/g, '') === norm(given).replace(/\s/g, ''); });
            key = key.join(' / ');
          } else if (g.type === 'gapselect') { key = g.answers[n]; ok = given === key; }
          else { var it = g.items.filter(function (x) { return x.n === n; })[0]; key = it.answer; ok = given === key; }
          var shown = given;
          if ((g.type === 'select' || g.type === 'gapselect') && g.roman) {
            shown = given ? ROMAN[given.charCodeAt(0) - 65] : ''; key = ROMAN[key.charCodeAt(0) - 65];
          }
          if (ok) { score++; ps++; } pt++;
          rows.push([n, shown, key, ok, pi]);
        }
      });
      byPart.push([ps, pt]);
    });
    var table = k === 'listening' ? BANDS.listening : (mock.module === 'Academic' ? BANDS.academic : BANDS.general);
    return { score: score, total: 40, band: band(table, score), rows: rows, byPart: byPart };
  }

  function finish() {
    chrome(false);
    var R = {};
    ['listening', 'reading'].forEach(function (k) { if (S.order.indexOf(k) > -1) R[k] = mark(k); });
    var wr = S.order.indexOf('writing') > -1;
    S.done = true; save();
    var cards = '';
    ['listening', 'reading'].forEach(function (k) {
      if (!R[k]) return;
      cards += '<div class="mk-res"><p class="mk-res__k">' + NAMES[k] + '</p><p class="mk-res__band">' + fmtBand(R[k].band) + '</p><p class="mk-res__raw">' + R[k].score + ' / 40 correct</p>' +
        '<p class="mk-res__parts">' + R[k].byPart.map(function (b, i) { return 'Part ' + (i + 1) + ': ' + b[0] + '/' + b[1]; }).join(' · ') + '</p></div>';
    });
    if (wr) cards += '<div class="mk-res"><p class="mk-res__k">Writing</p><p class="mk-res__band mk-res__band--small">Sent to your trainer</p><p class="mk-res__raw">Part 1: ' + words(S.answers.writing[1]) + ' words · Part 2: ' + words(S.answers.writing[2]) + ' words</p><p class="mk-res__parts">A trainer marks it and sends your band and feedback on WhatsApp.</p></div>';
    var wa = app.dataset.wa + encodeURIComponent('Hi, I just finished the ' + mock.name + (S.mode === 'full' ? '' : ' (' + NAMES[S.order[0]] + ')') + '. ' +
      Object.keys(R).map(function (k) { return NAMES[k] + ' ' + fmtBand(R[k].band); }).join(', ') + '. I’d like to go through my answers with a trainer.');
    page('<p class="mk-brand">Casper Academy · IELTS-style mock test</p><h1>Your results</h1>' +
      '<p class="mk-lead">' + esc(S.details.name) + ', here are your estimated bands for the ' + esc(mock.name) + '.</p>' +
      '<div class="mk-results">' + cards + '</div>' +
      (Object.keys(R).length ? '<p class="mk-small">Bands are estimated from your number of correct answers, using the usual IELTS conversion. In the real exam the conversion varies slightly from test to test.</p>' : '') +
      '<p class="mk-send" id="mk-send" role="status"></p><button type="button" class="mk-btn mk-btn--ghost" id="mk-send-retry" hidden>Try sending again</button>' +
      '<div class="mk-next"><h2>What next?</h2><p>A Casper Academy trainer has your full answers and will message you on WhatsApp to go through what you got wrong and what to work on.</p>' +
      '<div class="mk-actions"><a class="mk-btn" href="' + esc(wa) + '" target="_blank" rel="noopener">Message us on WhatsApp</a><a class="mk-btn mk-btn--ghost" href="/ielts-mock-test">Back to mock tests</a></div>' +
      '<p class="mk-small">' + (mock.free ? 'More full mock tests are available to Casper Academy students.' : 'Choose your next mock test from the list on the mock tests page.') + '</p></div>');
    send(R);
  }

  function reportHtml(R, when) {
    var d = S.details, css = 'body{font-family:Arial,sans-serif;font-size:12px;color:#111}h1{font-size:20px}h2{font-size:16px;margin:18px 0 6px;border-bottom:2px solid #1e1a50}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:3px 6px;text-align:left}.ok{color:#0a7d32}.no{color:#c8183f}.w{white-space:pre-wrap;border:1px solid #ccc;padding:8px;line-height:1.5}';
    var h = '<html><head><meta charset="utf-8"><style>' + css + '</style></head><body><h1>' + esc(mock.name) + ': ' + esc(d.name) + '</h1>' +
      '<p>WhatsApp: ' + esc(d.phone) + (d.email ? ' · Email: ' + esc(d.email) : '') + '<br>Taken: ' + esc(when) + ' · ' + (S.mode === 'full' ? 'Full test' : NAMES[S.order[0]] + ' only') + (ref ? ' · Referred by: ' + esc(ref) : '') + '</p>' +
      '<p>The student has seen their Listening and Reading bands (not the correct answers). Writing needs marking.</p>';
    ['listening', 'reading'].forEach(function (k) {
      if (!R[k]) return;
      h += '<h2>' + NAMES[k] + ': ' + R[k].score + '/40, estimated band ' + fmtBand(R[k].band) + '</h2><table><tr><th>Q</th><th>Student’s answer</th><th>Correct answer</th><th></th></tr>' +
        R[k].rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + (esc(r[1]) || '<i>(blank)</i>') + '</td><td>' + esc(r[2]) + '</td><td class="' + (r[3] ? 'ok">✓' : 'no">✗') + '</td></tr>'; }).join('') + '</table>';
    });
    if (S.order.indexOf('writing') > -1) {
      mock.sections.writing.parts.forEach(function (p) {
        var t = S.answers.writing[p.task] || '';
        h += '<h2>Writing ' + p.title + ' (' + words(t) + ' words, minimum ' + p.min_words + ')</h2><div>' + p.prompt.replace(/<img[^>]*>/g, '') + '</div><p><b>Answer:</b></p><div class="w">' + (esc(t) || '<i>(no answer)</i>') + '</div>';
      });
    }
    return h + '</body></html>';
  }

  var lastSend = null;
  function send(R) {
    var endpoint = app.dataset.endpoint, st = $('mk-send');
    function status(cls, txt) { st.className = 'mk-send mk-send--' + cls; st.textContent = txt; $('mk-send-retry').hidden = cls !== 'err'; }
    if (!endpoint) { status('err', 'Please message us on WhatsApp so a trainer can see your test.'); return; }
    var when = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
    var keys = Object.keys(R), score = 0;
    keys.forEach(function (k) { score += R[k].score; });
    var sections = keys.map(function (k) { return NAMES[k] + ' ' + R[k].score + '/40 (band ' + fmtBand(R[k].band) + ')'; });
    if (S.order.indexOf('writing') > -1) sections.push('Writing ' + words(S.answers.writing[1]) + ' + ' + words(S.answers.writing[2]) + ' words');
    var body = JSON.stringify({
      kind: 'mock', test: mock.name + (S.mode === 'full' ? '' : ' (' + NAMES[S.order[0]] + ')'),
      name: S.details.name, phone: S.details.phone, email: S.details.email,
      course: mock.module === 'Academic' ? 'IELTS Academic' : 'IELTS General', ref: ref,
      score: score, total: keys.length * 40, band: keys.map(function (k) { return NAMES[k][0] + ' ' + fmtBand(R[k].band); }).join(', ') || 'Writing only', cefr: '-',
      bands: keys.reduce(function (o, k) { o[k] = R[k].band; return o; }, {}),
      when: when, sections: sections,
      writingWords: S.order.indexOf('writing') > -1 ? words(S.answers.writing[1]) + words(S.answers.writing[2]) : 0,
      html: reportHtml(R, when), page: location.href
    });
    if (S.sent) { status('ok', 'Your answers have been sent to Casper Academy.'); return; }
    var tries = 0;
    function post() {
      tries++; status('sending', 'Sending your answers to Casper Academy…');
      fetch(endpoint, { method: 'POST', body: body, headers: { 'Content-Type': 'text/plain;charset=utf-8' } })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (!j.ok) throw new Error(j.error || 'failed'); S.sent = true; save(); status('ok', 'Your answers have been sent to Casper Academy.'); })
        .catch(function () {
          if (tries < 3) { setTimeout(post, tries * 2500); return; }
          tries = 0; status('err', 'We could not send your answers. Check your internet connection and try again, or message us on WhatsApp.');
        });
    }
    lastSend = post; post();
  }
  $('mk-app').addEventListener('click', function (e) { if (e.target.id === 'mk-send-retry' && lastSend) lastSend(); });

  window.addEventListener('beforeunload', function (e) {
    if (S && !S.done && document.body.classList.contains('mk--running')) { save(); e.preventDefault(); e.returnValue = ''; }
  });

  // A finished test on this device: show the results again instead of the start screen
  var saved = load();
  if (saved && saved.done && params.get('new') !== '1') {
    S = saved; finish();
    var p = document.querySelector('.mk-next .mk-actions');
    if (p) p.insertAdjacentHTML('beforeend', '<a class="mk-btn mk-btn--ghost" href="?mock=' + mock.id + '&new=1">Take it again</a>');
  } else {
    if (saved && saved.done) clearSaved();
    startScreen();
  }
  }
})();
