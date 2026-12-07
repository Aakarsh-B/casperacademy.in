<?php
/*
 * Free IELTS level tests: Elementary, Intermediate and Advanced on one page. Content is in
 * partials/level-tests.php; assets/js/level-test.js runs and marks them in the browser.
 * Each test has grammar and vocabulary, listening (audio in assets/audio/), reading, writing and speaking.
 * At the end the student gives a name and WhatsApp number; the answers, a PDF-ready report and the
 * speaking recording are posted to the Google Apps Script in tools/level-test/report-email.gs, which
 * emails Casper Academy and logs the lead in the Leads sheet. $report_endpoint is that script's web app URL.
 */
require_once __DIR__ . '/partials/helpers.php';
require __DIR__ . '/partials/level-tests.php';
$report_endpoint = '';

$page = [
  'title' => 'Free IELTS Level Tests: Elementary, Intermediate & Advanced | Casper Academy',
  'description' => 'Three free IELTS level tests with grammar, listening, reading, writing and speaking. Get an estimated band instantly, see every answer, and get your writing and speaking checked by a trainer.',
  'path' => '/ielts-level-test',
  'nav' => '',
  'schema' => array_map(fn($t) => [
    '@context' => 'https://schema.org',
    '@type' => 'Quiz',
    'name' => 'Free IELTS ' . $t['name'] . ' Level Test',
    'description' => $t['blurb'],
    'about' => ['@type' => 'Thing', 'name' => 'IELTS'],
    'educationalLevel' => $t['cefr'],
    'timeRequired' => 'PT' . $t['minutes'] . 'M',
    'isAccessibleForFree' => true,
    'provider' => ['@id' => 'https://www.casperacademy.in/#organization'],
  ], array_values($level_tests)),
];
$wa_icon = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm5.8 15.7c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5 0-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.3 5.2 4.6 1.9.8 2.7.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5Z"/></svg>';
$back_icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
$section_names = ['grammar' => 'Grammar', 'listening' => 'Listening', 'reading' => 'Reading', 'writing' => 'Writing', 'speaking' => 'Speaking'];
include __DIR__ . '/partials/header.php';
?>
<main id="main">
  <section class="phero phero--compact">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span aria-current="page">Free IELTS level tests</span>
      </nav>
      <h1 class="phero__title">Free IELTS Level Tests</h1>
      <p class="phero__lead">Pick your level. Each test covers grammar, listening, reading, writing and speaking. You get an estimated band straight away, and a trainer checks your writing and speaking for free.</p>
    </div>
  </section>

  <section class="section lt-section">
    <div class="wrap lt-wrap" id="lt-app" data-endpoint="<?= e($report_endpoint) ?>" data-wa="<?= e(html_entity_decode(wa_link(''))) ?>">

      <div class="lt-hub" id="lt-hub">
        <div class="lt-hub__grid">
<?php foreach ($level_tests as $key => $t): ?>
          <button class="lt-tcard lt-tcard--<?= $key ?>" type="button" data-test="<?= $key ?>">
            <span class="lt-tcard__level"><?= e($t['cefr']) ?> · <?= e($t['bandRange']) ?></span>
            <span class="lt-tcard__name"><?= e($t['name']) ?></span>
            <span class="lt-tcard__blurb"><?= e($t['blurb']) ?></span>
            <span class="lt-tcard__chips"><?php foreach ($t['sections'] as $s): ?><span><?= $section_names[$s['type']] ?></span><?php endforeach; ?></span>
            <span class="lt-tcard__foot"><span>About <?= $t['minutes'] ?> minutes</span><span class="lt-tcard__go">Start <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span>
          </button>
<?php endforeach; ?>
        </div>
        <p class="lt-hub__note">Not sure which to take? Start with <button type="button" class="lt-link" data-test="intermediate">Intermediate</button>. Use headphones for listening, and allow your microphone for speaking.</p>
      </div>

      <div class="lt-card lt-intro" id="lt-intro" hidden>
        <button class="lt__back" type="button" data-home><?= $back_icon ?>All tests</button>
        <p class="lt-res__kicker" id="lt-intro-level"></p>
        <h2 class="lt-intro__title" id="lt-intro-title"></h2>
        <ol class="lt-intro__list" id="lt-intro-list"></ol>
        <p class="lt-intro__note">Answers are saved as you go, and you can go back at any time. Writing and speaking are checked by a trainer, so take your time with them.</p>
        <button class="btn btn--red lt-start__go" type="button" id="lt-go">Start the test</button>
      </div>

      <div class="lt" id="lt-run" hidden>
        <div class="lt__top">
          <button class="lt__back" type="button" id="lt-back"><?= $back_icon ?>Back</button>
          <p class="lt__count" id="lt-count" aria-live="polite"></p>
        </div>
        <div class="lt__bar" aria-hidden="true"><span id="lt-progress"></span></div>
        <div class="lt-media" id="lt-media" hidden></div>
        <div id="lt-stage"></div>
      </div>

      <form class="lt-card lt-details" id="lt-details" hidden novalidate>
        <p class="lt-res__kicker">Test complete</p>
        <h2 class="lt-intro__title">Where should we send your feedback?</h2>
        <p class="lt-details__lead">See your result on the next screen. A trainer will check your writing and speaking and send you feedback on WhatsApp, free.</p>
        <label class="lt-field"><span>Your name</span><input name="name" autocomplete="name" required maxlength="80"></label>
        <label class="lt-field"><span>WhatsApp number</span><input name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="20" placeholder="+91 98765 43210"></label>
        <label class="lt-field"><span>Email <small>(optional)</small></span><input name="email" type="email" autocomplete="email" maxlength="120"></label>
        <label class="lt-field"><span>Which test are you preparing for?</span>
          <select name="course"><option>IELTS (not sure)</option><option>IELTS Academic</option><option>IELTS General</option><option>PTE</option></select>
        </label>
        <input class="lt-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="lt-field__error" id="lt-details-error" hidden></p>
        <button class="btn btn--red lt-start__go" type="submit">See my result</button>
        <p class="lt-details__fine">We use these details only to send your feedback and to help with your IELTS preparation.</p>
      </form>

      <div class="lt-result" id="lt-result" hidden tabindex="-1">
        <div class="lt-card lt-res">
          <p class="lt-res__kicker" id="lt-res-kicker">Your result</p>
          <div class="lt-res__top">
            <div class="lt-ring" aria-hidden="true">
              <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="lt-ring__bg"/><circle cx="60" cy="60" r="52" class="lt-ring__fg" id="lt-ring"/></svg>
              <p><b id="lt-score"></b><span id="lt-outof"></span></p>
            </div>
            <div class="lt-res__band">
              <p class="lt-res__label">Estimated IELTS band</p>
              <p class="lt-res__value" id="lt-band"></p>
              <p class="lt-res__cefr" id="lt-cefr"></p>
            </div>
          </div>
          <div class="lt-scale" aria-hidden="true">
            <div class="lt-scale__track"><span class="lt-scale__dot" id="lt-dot"></span></div>
            <div class="lt-scale__labels"><span>3</span><span>4.5</span><span>6</span><span>7.5</span><span>9</span></div>
          </div>
          <div class="lt-skills" id="lt-skills"></div>
          <div class="lt-next">
            <h2>What to work on next</h2>
            <p id="lt-advice"></p>
          </div>
        </div>

        <div class="lt-card lt-ws" id="lt-ws"></div>

        <div class="lt-offer">
          <p class="lt-offer__tag">Free trial class</p>
          <h2>Get a plan to reach your target band</h2>
          <p>Send this result to a trainer on WhatsApp. We'll go through your writing and speaking, tell you exactly what to fix, and set up a free one-on-one trial class.</p>
          <a class="btn btn--wa lt-offer__btn" id="lt-wa" href="#" target="_blank" rel="noopener"><?= $wa_icon ?> Send my result on WhatsApp</a>
          <p class="lt-offer__fine">No payment, no obligation. The band is an estimate from the questions marked automatically.</p>
        </div>

        <div class="lt-card lt-mist">
          <h2 id="lt-mist-title"></h2>
          <ol class="lt-review" id="lt-review"></ol>
          <details class="lt-all">
            <summary>Show all answers</summary>
            <ol class="lt-review lt-review--all" id="lt-review-all"></ol>
          </details>
        </div>

        <div class="lt-actions">
          <a class="btn btn--outline lt-share" id="lt-share" href="#" target="_blank" rel="noopener"><?= $wa_icon ?> Challenge a friend</a>
          <button class="btn btn--outline" type="button" data-home>Take another test</button>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-guide">
    <div class="wrap lt-wrap"><?php include __DIR__ . '/partials/guide-cta.php'; ?></div>
  </section>
</main>
<script type="application/json" id="lt-data"><?= json_encode($level_tests, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
<script src="/assets/js/level-test.js?v=5" defer></script>
<?php include __DIR__ . '/partials/footer.php'; ?>
