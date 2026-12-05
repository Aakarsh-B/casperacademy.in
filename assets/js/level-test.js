// Free IELTS level test (ielts-level-test.php): start screen, one question at a time,
// tapping an answer moves on automatically, scored in the browser.
(function () {
  var form = document.getElementById('level-test');
  if (!form) return;
  var qs = Array.prototype.slice.call(form.querySelectorAll('.lt__q'));
  var start = document.getElementById('lt-start'), result = document.getElementById('lt-result');
  var finishBtn = document.getElementById('lt-next'), back = document.getElementById('lt-back');
  var count = document.getElementById('lt-count'), bar = document.getElementById('lt-progress'), hint = document.getElementById('lt-hint');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var i = 0, timer = null;

  // Score bands are estimates: grammar, vocabulary and reading only.
  var levels = [
    [0, '4.5 or below', 'A2', 'You have a basic foundation. Building grammar and vocabulary first will make IELTS preparation much faster.'],
    [8, '5.0 to 5.5', 'B1', 'You can handle everyday English. Focused work on grammar accuracy, Task 2 structure and reading speed can lift you into the 6s.'],
    [12, '6.0 to 6.5', 'B2', 'A solid level. The usual gap to Band 7 is accuracy under time pressure, a wider range of vocabulary and well-organised essays.'],
    [16, '7.0 to 7.5', 'C1', 'Strong grammar and vocabulary. Your band will depend on Writing and Speaking, so get them checked against the official criteria.'],
    [19, '7.5 or above', 'C1+', 'Excellent accuracy. Polishing Writing and Speaking with expert feedback is what moves you to 8 and beyond.'],
  ];

  function chosen(q) { var c = q.querySelector('input:checked'); return c ? +c.value : null; }
  function answered() { return qs.filter(function (q) { return chosen(q) !== null; }).length; }
  function show(n, focus) {
    clearTimeout(timer); timer = null;
    qs[i].hidden = true; i = n; qs[i].hidden = false;
    qs[i].classList.remove('is-in'); void qs[i].offsetWidth; if (!reduce) qs[i].classList.add('is-in');
    count.innerHTML = '<b>' + (i + 1) + '</b> / ' + qs.length;
    bar.style.width = (answered() / qs.length * 100) + '%';
    back.hidden = i === 0;
    var last = i === qs.length - 1;
    finishBtn.hidden = !(last && chosen(qs[i]) !== null);
    hint.hidden = !finishBtn.hidden;
    // Keep the question in view on small screens
    var top = form.getBoundingClientRect().top;
    if (top < 70 || top > window.innerHeight * .4) window.scrollTo({ top: top + window.scrollY - 90, behavior: reduce ? 'auto' : 'smooth' });
    if (focus) (qs[i].querySelector('input:checked') || qs[i].querySelector('input')).focus({ preventScroll: true });
  }

  form.addEventListener('change', function (e) {
    if (!e.target.classList.contains('lt__radio')) return;
    bar.style.width = (answered() / qs.length * 100) + '%';
    if (i < qs.length - 1) {
      clearTimeout(timer);
      timer = setTimeout(function () { timer = null; show(i + 1, true); }, reduce ? 150 : 420); // brief pause so the pick is seen
    } else {
      finishBtn.hidden = false; hint.hidden = true;
      finishBtn.focus({ preventScroll: true });
    }
  });
  // Clicking the answer that is already picked still moves on
  form.addEventListener('click', function (e) {
    // The label's own click runs before the radio changes, so "checked" here means it was already picked
    var opt = e.target.closest('.lt__opt');
    if (!opt || e.target.tagName === 'INPUT' || timer) return;
    if (opt.querySelector('input').checked && i < qs.length - 1) show(i + 1, true);
  });
  // Keyboard: A-D or 1-4 picks an answer
  document.addEventListener('keydown', function (e) {
    if (form.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key.toLowerCase(), idx = 'abcd'.indexOf(k);
    if (idx < 0) idx = '1234'.indexOf(k);
    var inputs = qs[i].querySelectorAll('input');
    if (idx >= 0 && idx < inputs.length) { inputs[idx].checked = true; inputs[idx].dispatchEvent(new Event('change', { bubbles: true })); }
    if (e.key === 'Backspace' && i > 0 && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); show(i - 1, true); }
  });
  back.addEventListener('click', function () { if (i > 0) show(i - 1, true); });
  finishBtn.addEventListener('click', finish);

  document.getElementById('lt-go').addEventListener('click', function () {
    start.hidden = true; form.hidden = false; show(0, true);
    window.scrollTo({ top: form.getBoundingClientRect().top + window.scrollY - 100, behavior: reduce ? 'auto' : 'smooth' });
  });

  var skills = { g: 'Grammar', v: 'Vocabulary', r: 'Linking & reading' };
  var cefrName = { A2: 'Elementary', B1: 'Intermediate', B2: 'Upper intermediate', C1: 'Advanced', 'C1+': 'Advanced' };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function reviewItem(q, n) {
    var ans = +q.dataset.answer, pick = chosen(q), ok = pick === ans, opts = q.querySelectorAll('.lt__txt');
    var li = el('li', ok ? 'is-right' : 'is-wrong');
    li.appendChild(el('span', 'lt-review__n', n));
    var body = el('div');
    body.appendChild(el('p', 'lt-review__q', q.querySelector('legend').textContent));
    var a = el('p', 'lt-review__a');
    if (ok) a.appendChild(el('span', 'is-ok', '✓ ' + opts[ans].textContent));
    else { a.appendChild(el('span', 'is-no', opts[pick].textContent)); a.appendChild(el('span', 'is-ok', '✓ ' + opts[ans].textContent)); }
    body.appendChild(a); li.appendChild(body);
    return li;
  }

  function finish() {
    var score = 0, by = {}, review = document.getElementById('lt-review'), all = document.getElementById('lt-review-all');
    review.innerHTML = ''; all.innerHTML = '';
    qs.forEach(function (q, n) {
      var ok = chosen(q) === +q.dataset.answer, k = q.dataset.skill;
      by[k] = by[k] || [0, 0]; by[k][1]++;
      if (ok) { score++; by[k][0]++; } else review.appendChild(reviewItem(q, n + 1));
      all.appendChild(reviewItem(q, n + 1));
    });
    var wrong = qs.length - score;
    document.getElementById('lt-mist-title').textContent = wrong ? 'Your ' + wrong + (wrong === 1 ? ' mistake' : ' mistakes') : 'No mistakes. Excellent!';
    var lv = levels.filter(function (l) { return score >= l[0]; }).pop();
    document.getElementById('lt-score').textContent = score;
    document.getElementById('lt-band').textContent = lv[1];
    document.getElementById('lt-cefr').textContent = 'CEFR ' + lv[2] + ' · ' + cefrName[lv[2]];
    document.getElementById('lt-advice').textContent = lv[3];

    // Skill bars
    var box = document.getElementById('lt-skills'); box.innerHTML = '';
    ['g', 'v', 'r'].forEach(function (k) {
      if (!by[k]) return;
      var row = el('div', 'lt-skill'), pct = by[k][0] / by[k][1] * 100;
      row.appendChild(el('span', 'lt-skill__name', skills[k]));
      row.appendChild(el('span', 'lt-skill__num', by[k][0] + '/' + by[k][1]));
      var bar = el('span', 'lt-skill__bar'), fill = el('span', pct >= 75 ? 'is-good' : pct >= 50 ? 'is-mid' : 'is-low');
      fill.dataset.w = pct; bar.appendChild(fill); row.appendChild(bar);
      box.appendChild(row);
    });

    var msg = 'Hi, I took the free IELTS level test on your website.\nMy score: ' + score + '/' + qs.length + ' (estimated band ' + lv[1] + ')\nAcademic or General:\nTarget band:\nTest date (if booked):\nI\'d like a free trial class.';
    // ?ref=Name on the link (a past student's referral link) is passed on so the referrer gets credit
    var ref = (new URLSearchParams(location.search).get('ref') || '').replace(/[^\p{L}\p{N} .'-]/gu, '').slice(0, 40).trim();
    if (ref) msg += '\nReferred by: ' + ref;
    var base = form.dataset.wa.replace(/text=.*$/, 'text=');
    document.getElementById('lt-wa').href = base + encodeURIComponent(msg);
    var share = 'I scored ' + score + '/' + qs.length + ' on this free IELTS level test (estimated band ' + lv[1] + '). Takes 10 minutes. Can you beat me?\n' + 'https://www.casperacademy.in/ielts-level-test?utm_source=whatsapp&utm_medium=share&utm_campaign=level_test';
    document.getElementById('lt-share').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(share);

    form.hidden = true; result.hidden = false; result.focus({ preventScroll: true });
    window.scrollTo({ top: result.getBoundingClientRect().top + window.scrollY - 110 });
    // Animate the ring, marker and bars in
    var ring = document.getElementById('lt-ring'), C = 2 * Math.PI * 52;
    ring.style.strokeDasharray = C; ring.style.strokeDashoffset = C;
    // Marker follows the band (scale labels 4.5, 5.5, 6.5, 7.5, 8+ sit at 0, 25, 50, 75, 100%)
    var pos = [4, 19, 44, 69, 92][levels.indexOf(lv)];
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      ring.style.strokeDashoffset = C * (1 - score / qs.length);
      document.getElementById('lt-dot').style.left = pos + '%';
      box.querySelectorAll('[data-w]').forEach(function (f) { f.style.width = f.dataset.w + '%'; });
    }); });
    if (window.fbq) fbq('trackCustom', 'LevelTestComplete', { score: score });
  }
  document.getElementById('lt-share').addEventListener('click', function () { if (window.fbq) fbq('trackCustom', 'LevelTestShare'); });

  document.getElementById('lt-again').addEventListener('click', function () {
    form.reset(); result.hidden = true; form.hidden = false; show(0, true);
  });
})();
