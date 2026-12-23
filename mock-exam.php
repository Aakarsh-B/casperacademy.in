<?php
/*
 * IELTS-style computer-delivered mock test (the exam screen itself). Opened from /ielts-mock-test as
 * /mock-exam?mock=academic-1 (or general-1). Full screen, without the site header, laid out like the
 * computer-delivered exam: top bar (test taker, timer, Options / Help / Hide), part header, split screen
 * for Reading and Writing, and a bottom bar with every question number.
 * Content: content/mocks/<id>.json (free mocks, embedded in the page) and content/mocks-locked.json (Mock 2
 * onwards: only names, encrypted file addresses and the passcode-wrapped key; see tools/mocks/lock.py).
 * assets/js/mock-test.js runs the test, marks Listening and Reading in the browser (students see their
 * estimated bands), and posts the full report, including Writing, to the same Google Apps Script as the
 * level tests (tools/level-test/report-email.gs), which emails it to Casper Academy and logs the lead.
 */
require_once __DIR__ . '/partials/helpers.php';
$report_endpoint = 'https://script.google.com/macros/s/AKfycbxd-hpyVvHZKKO28e8ukLJ1oYxALMpTtUEInUKlP3WiBhhGpR-_iaU-95W2XG5pSFY/exec';
$mocks = [];
foreach (glob(__DIR__ . '/content/mocks/*.json') as $f) {
  $m = json_decode(file_get_contents($f), true);
  $mocks[$m['id']] = $m;
}
$locked = json_decode(file_get_contents(__DIR__ . '/content/mocks-locked.json'), true);
?><!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>IELTS-style mock test | Casper Academy</title>
  <meta name="robots" content="noindex">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="stylesheet" href="/assets/css/mock-test.css?v=2">
</head>
<body class="mk" data-contrast="bw" data-size="regular">
<div id="mk-app" data-endpoint="<?= e($report_endpoint) ?>" data-wa="<?= e(html_entity_decode(wa_link(''))) ?>">

  <header class="mk-top" id="mk-top" hidden>
    <div class="mk-top__who"><span class="mk-top__label">Test taker</span> <span id="mk-who"></span></div>
    <button class="mk-timer" id="mk-timer" type="button" title="Hide or show the time left"></button>
    <div class="mk-top__tools">
      <label class="mk-vol" id="mk-vol-wrap" hidden><span class="mk-sr">Volume</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        <input type="range" id="mk-vol" min="0" max="1" step="0.05" value="0.9">
      </label>
      <button type="button" class="mk-tool" id="mk-opt-btn" aria-haspopup="true" aria-expanded="false">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg> Options</button>
      <button type="button" class="mk-tool" id="mk-help-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.4M12 17h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg> Help</button>
      <button type="button" class="mk-tool" id="mk-hide-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg> Hide</button>
    </div>
    <div class="mk-menu" id="mk-menu" hidden>
      <p class="mk-menu__title">Options</p>
      <p class="mk-menu__label">Contrast</p>
      <div class="mk-menu__row" data-set="contrast">
        <button type="button" data-v="bw">Black on white</button><button type="button" data-v="wb">White on black</button><button type="button" data-v="yb">Yellow on black</button>
      </div>
      <p class="mk-menu__label">Text size</p>
      <div class="mk-menu__row" data-set="size">
        <button type="button" data-v="regular">Regular</button><button type="button" data-v="large">Large</button><button type="button" data-v="xlarge">Extra large</button>
      </div>
    </div>
  </header>

  <div class="mk-parthead" id="mk-parthead" hidden><strong id="mk-part-title"></strong> <span id="mk-part-inst"></span></div>

  <main class="mk-main" id="mk-main"></main>

  <nav class="mk-nav" id="mk-nav" hidden aria-label="Questions">
    <label class="mk-flag"><input type="checkbox" id="mk-flag"> Review</label>
    <div class="mk-parts" id="mk-parts"></div>
    <div class="mk-nav__btns">
      <button type="button" class="mk-arrow" id="mk-prev" aria-label="Previous question"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button type="button" class="mk-arrow" id="mk-next" aria-label="Next question"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button type="button" class="mk-submit" id="mk-submit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg> <span>Finish section</span></button>
    </div>
  </nav>

  <div class="mk-hidden-screen" id="mk-hidden" hidden>
    <p>Your screen is hidden.</p>
    <p>Please note that the clock is still running. The time has not been paused.</p>
    <button type="button" class="mk-btn" id="mk-resume-hide">Show the test again</button>
  </div>

  <div class="mk-hl-menu" id="mk-hl-menu" hidden>
    <button type="button" data-act="hl">Highlight</button><button type="button" data-act="clear">Clear</button>
  </div>

  <div class="mk-modal" id="mk-modal" hidden><div class="mk-modal__box" role="dialog" aria-modal="true" aria-labelledby="mk-modal-title">
    <h2 id="mk-modal-title"></h2><div id="mk-modal-body"></div>
    <div class="mk-modal__btns" id="mk-modal-btns"></div>
  </div></div>

  <noscript><p class="mk-noscript">Please turn on JavaScript to take the mock test.</p></noscript>
</div>
<script id="mk-data" type="application/json"><?= json_encode($mocks, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) ?></script>
<script id="mk-locked" type="application/json"><?= json_encode($locked, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) ?></script>
<script src="/assets/js/mock-test.js?v=3"></script>
</body>
</html>
