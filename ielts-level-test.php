<?php
/*
 * Free IELTS level tests: Elementary, Intermediate and Advanced on one page. Content is in
 * partials/level-tests.php; assets/js/level-test.js runs and marks them in the browser.
 * Each test has three parts: 20 grammar, vocabulary and reading questions; listening (audio in
 * assets/audio/, all questions on one page, played once); and a short summary to write.
 * At the end the student gives a name and WhatsApp number. Students do not see a score or the answers:
 * the marked report is posted to the Google Apps Script in tools/level-test/report-email.gs, which
 * emails it to Casper Academy as a PDF and logs the lead in the Leads sheet. A trainer then follows up.
 * $report_endpoint is that script's web app URL (ends in /exec).
 */
require_once __DIR__ . '/partials/helpers.php';
require __DIR__ . '/partials/level-tests.php';
$report_endpoint = 'https://script.google.com/macros/s/AKfycbxd-hpyVvHZKKO28e8ukLJ1oYxALMpTtUEInUKlP3WiBhhGpR-_iaU-95W2XG5pSFY/exec';

$page = [
  'title' => 'Free IELTS Level Tests: Elementary, Intermediate & Advanced | Casper Academy',
  'description' => 'Three free IELTS level tests (Elementary, Intermediate, Advanced) with grammar, reading, listening and writing. A Casper Academy trainer checks your answers and sends you your level on WhatsApp.',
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
$section_names = ['grammar' => 'Grammar', 'reading' => 'Reading', 'listening' => 'Listening', 'writing' => 'Writing'];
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
      <p class="phero__lead">Pick your level. Each test has 20 quick questions, a short listening and one small writing task. A trainer checks your answers and sends you your level and what to work on, free on WhatsApp.</p>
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
        <p class="lt-hub__note">Not sure which to take? Start with <button type="button" class="lt-link" data-test="intermediate">Intermediate</button>. Use headphones for the listening part.</p>
      </div>

      <div class="lt-card lt-intro" id="lt-intro" hidden>
        <button class="lt__back" type="button" data-home><?= $back_icon ?>All tests</button>
        <p class="lt-res__kicker" id="lt-intro-level"></p>
        <h2 class="lt-intro__title" id="lt-intro-title"></h2>
        <ol class="lt-intro__list" id="lt-intro-list"></ol>
        <p class="lt-intro__note">Find a quiet place before you start: the recording plays only once. When you finish, a trainer checks your answers and sends you your level on WhatsApp.</p>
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
        <h2 class="lt-intro__title">Where should we send your result?</h2>
        <p class="lt-details__lead">A trainer will check your answers and send you your level and what to work on, free on WhatsApp. Please check your number carefully.</p>
        <label class="lt-field"><span>Your name</span><input name="name" autocomplete="name" required maxlength="80"></label>
        <label class="lt-field"><span>WhatsApp number</span><input name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="20" placeholder="98765 43210" aria-describedby="lt-phone-hint"><small class="lt-field__hint" id="lt-phone-hint" aria-live="polite">A 10-digit Indian mobile number, or + and your country code</small></label>
        <label class="lt-field"><span>Email <small>(optional)</small></span><input name="email" type="email" autocomplete="email" maxlength="120"></label>
        <label class="lt-field"><span>Which test are you preparing for?</span>
          <select name="course"><option>IELTS (not sure)</option><option>IELTS Academic</option><option>IELTS General</option><option>PTE</option></select>
        </label>
        <input class="lt-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="lt-field__error" id="lt-details-error" hidden></p>
        <button class="btn btn--red lt-start__go" type="submit">Submit my test</button>
        <p class="lt-details__fine">We use these details only to send your result and to help with your IELTS preparation.</p>
      </form>

      <div class="lt-done" id="lt-done" hidden tabindex="-1">
        <div class="lt-card lt-done__card">
          <span class="lt-done__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
          <h2 class="lt-intro__title" id="lt-done-title">Thank you. Your test is in.</h2>
          <p class="lt-done__lead">A Casper Academy trainer will check your <span id="lt-done-test"></span> test and message you on WhatsApp at <b id="lt-done-phone"></b> with your level and what to work on next.</p>
          <p class="lt-done__status" id="lt-send-status" aria-live="polite"></p>
          <button class="btn btn--outline lt-done__retry" type="button" id="lt-retry" hidden>Try sending again</button>
        </div>

        <div class="lt-offer">
          <p class="lt-offer__tag">Free trial class</p>
          <h2>Want your result sooner?</h2>
          <p>Message us on WhatsApp. Tell us your target band and test date, and we'll set up a free one-on-one trial class with a trainer.</p>
          <a class="btn btn--wa lt-offer__btn" id="lt-wa" href="#" target="_blank" rel="noopener"><?= $wa_icon ?> Message us on WhatsApp</a>
          <p class="lt-offer__fine">No payment, no obligation.</p>
        </div>

        <div class="lt-actions">
          <a class="btn btn--outline lt-share" id="lt-share" href="#" target="_blank" rel="noopener"><?= $wa_icon ?> Share the test with a friend</a>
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
<script src="/assets/js/level-test.js?v=7" defer></script>
<?php include __DIR__ . '/partials/footer.php'; ?>
