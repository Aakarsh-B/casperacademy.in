// Free IELTS level test (ielts-level-test.php): one question at a time, scored in the browser.
(function () {
  var form = document.getElementById('level-test');
  if (!form) return;
  var qs = Array.prototype.slice.call(form.querySelectorAll('.lt__q'));
  var next = document.getElementById('lt-next'), back = document.getElementById('lt-back');
  var count = document.getElementById('lt-count'), bar = document.getElementById('lt-progress');
  var result = document.getElementById('lt-result');
  var i = 0;

  // Score bands are estimates: grammar, vocabulary and reading only.
  var levels = [
    [0, '4.5 or below', 'A2', 'You have a basic foundation. Building grammar and vocabulary first will make IELTS preparation much faster.'],
    [8, '5.0 to 5.5', 'B1', 'You can handle everyday English. Focused work on grammar accuracy, Task 2 structure and reading speed can lift you into the 6s.'],
    [12, '6.0 to 6.5', 'B2', 'A solid level. The usual gap to Band 7 is accuracy under time pressure, a wider range of vocabulary and well-organised essays.'],
    [16, '7.0 to 7.5', 'C1', 'Strong grammar and vocabulary. Your band will depend on Writing and Speaking, so get them checked against the official criteria.'],
    [19, '7.5 or above', 'C1+', 'Excellent accuracy. Polishing Writing and Speaking with expert feedback is what moves you to 8 and beyond.'],
  ];

  function chosen(q) { var c = q.querySelector('input:checked'); return c ? +c.value : null; }
  function show(n, focus) {
    qs[i].hidden = true; i = n; qs[i].hidden = false;
    count.textContent = 'Question ' + (i + 1) + ' of ' + qs.length;
    bar.style.width = (i / qs.length * 100) + '%';
    back.hidden = i === 0;
    next.textContent = i === qs.length - 1 ? 'See my result' : 'Next';
    next.disabled = chosen(qs[i]) === null;
    if (focus) qs[i].querySelector('input').focus({ preventScroll: true });
  }
  form.addEventListener('change', function () { next.disabled = chosen(qs[i]) === null; });
  back.addEventListener('click', function () { if (i > 0) show(i - 1, true); });
  next.addEventListener('click', function () {
    if (chosen(qs[i]) === null) return;
    if (i < qs.length - 1) return show(i + 1, true);
    finish();
  });

  function finish() {
    var score = 0, review = document.getElementById('lt-review');
    review.innerHTML = '';
    qs.forEach(function (q) {
      var ans = +q.dataset.answer, pick = chosen(q), ok = pick === ans;
      if (ok) score++;
      var opts = q.querySelectorAll('.lt__opt span');
      var li = document.createElement('li');
      li.className = ok ? 'is-right' : 'is-wrong';
      li.innerHTML = '<p class="lt-review__q"></p><p class="lt-review__a"></p>';
      li.firstChild.textContent = q.querySelector('legend').textContent;
      li.lastChild.textContent = ok ? '✓ ' + opts[ans].textContent : '✗ You chose “' + opts[pick].textContent + '”. Correct: “' + opts[ans].textContent + '”';
      review.appendChild(li);
    });
    var lv = levels.filter(function (l) { return score >= l[0]; }).pop();
    document.getElementById('lt-score').textContent = score;
    document.getElementById('lt-band').textContent = lv[1];
    document.getElementById('lt-cefr').textContent = '(CEFR ' + lv[2] + ')';
    document.getElementById('lt-advice').textContent = lv[3];
    var msg = 'Hi, I took the free IELTS level test on your website.\nMy score: ' + score + '/' + qs.length + ' (estimated band ' + lv[1] + ')\nAcademic or General:\nTarget band:\nTest date (if booked):\nI\'d like a trial class.';
    document.getElementById('lt-wa').href = form.dataset.wa.replace(/text=.*$/, 'text=') + encodeURIComponent(msg);
    form.hidden = true; result.hidden = false; result.focus();
    window.scrollTo({ top: result.getBoundingClientRect().top + window.scrollY - 110 });
    if (window.fbq) fbq('trackCustom', 'LevelTestComplete', { score: score });
  }

  document.getElementById('lt-again').addEventListener('click', function () {
    form.reset(); result.hidden = true; form.hidden = false; show(0, true);
  });
  show(0);
})();
