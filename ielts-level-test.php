<?php
/*
 * Free IELTS level test: 20 grammar, vocabulary and reading questions, scored in the browser
 * (assets/js/level-test.js). The result gives an estimated level and band range, then hands the
 * student to WhatsApp with their score prefilled. Nothing is sent anywhere until they tap that button.
 */
require_once __DIR__ . '/partials/helpers.php';
// [question, options, index of the correct option]
$questions = [
  ['She ___ to work by bus every day.', ['go', 'goes', 'going', 'gone'], 1],
  ['I have lived in Kochi ___ 2019.', ['for', 'since', 'from', 'during'], 1],
  ['If it rains tomorrow, we ___ the match.', ['cancel', 'will cancel', 'would cancel', 'cancelled'], 1],
  ['There aren’t ___ chairs for everyone.', ['enough', 'many enough', 'too', 'so'], 0],
  ['Which spelling is correct?', ['accomodation', 'acommodation', 'accommodation', 'accommodasion'], 2],
  ['The number of students ___ increased this year.', ['have', 'has', 'are', 'were'], 1],
  ['He is interested ___ studying abroad.', ['on', 'in', 'at', 'for'], 1],
  ['By the time we arrived, the film ___.', ['started', 'has started', 'had started', 'starts'], 2],
  ['Which word is closest in meaning to “significant”?', ['small', 'important', 'quick', 'similar'], 1],
  ['The government should ___ measures to reduce pollution.', ['do', 'make', 'take', 'give'], 2],
  ['___ the heavy traffic, she arrived on time.', ['Although', 'Despite', 'However', 'Because'], 1],
  ['The report ___ by the committee next week.', ['will publish', 'will be published', 'is publishing', 'publishes'], 1],
  ['She suggested ___ a taxi to the airport.', ['to take', 'taking', 'take', 'took'], 1],
  ['Public transport is cheap. ___, it reduces traffic.', ['However', 'Moreover', 'Otherwise', 'Instead'], 1],
  ['Text: “The museum opens at 9 a.m. on weekdays.” Statement: “The museum opens at 9 a.m. on Saturdays.”', ['True', 'False', 'Not Given'], 2],
  ['Hardly ___ the station when the train left.', ['I had reached', 'had I reached', 'I reached', 'did I reached'], 1],
  ['The graph shows a ___ increase in prices in 2020.', ['sharp', 'tall', 'heavy', 'wide'], 0],
  ['If I ___ about the problem earlier, I would have helped.', ['knew', 'had known', 'have known', 'would know'], 1],
  ['Which word is closest in meaning to “mitigate”?', ['worsen', 'ignore', 'reduce', 'predict'], 2],
  ['It is high time the city ___ its roads.', ['repairs', 'repaired', 'will repair', 'has repaired'], 1],
];
$page = [
  'title' => 'Free IELTS Level Test: Estimate Your Band in 10 Minutes | Casper Academy',
  'description' => 'Take a free 20-question IELTS level test online. Check your grammar, vocabulary and reading, get an estimated IELTS band range instantly, and see which answers you got wrong.',
  'path' => '/ielts-level-test',
  'nav' => '',
  'schema' => [[
    '@context' => 'https://schema.org',
    '@type' => 'Quiz',
    'name' => 'Free IELTS Level Test',
    'description' => 'A 20-question grammar, vocabulary and reading test that estimates your IELTS band range.',
    'about' => ['@type' => 'Thing', 'name' => 'IELTS'],
    'educationalLevel' => 'Intermediate to advanced',
    'isAccessibleForFree' => true,
    'provider' => ['@id' => 'https://www.casperacademy.in/#organization'],
  ]],
];
include __DIR__ . '/partials/header.php';
?>
<main id="main">
  <section class="phero phero--compact">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span aria-current="page">Free IELTS level test</span>
      </nav>
      <h1 class="phero__title">Free IELTS Level Test</h1>
      <p class="phero__lead">20 questions on grammar, vocabulary and reading. About 10 minutes. You get an estimated IELTS band range straight away, plus every answer explained.</p>
    </div>
  </section>

  <section class="section lt-section">
    <div class="wrap lt-wrap">
      <form class="lt" id="level-test" data-wa="<?= e(html_entity_decode(wa_link(''))) ?>" novalidate>
        <div class="lt__bar" aria-hidden="true"><span id="lt-progress"></span></div>
        <p class="lt__count" id="lt-count" aria-live="polite">Question 1 of <?= count($questions) ?></p>
<?php foreach ($questions as $i => [$q, $opts, $ans]): ?>
        <fieldset class="lt__q" data-answer="<?= $ans ?>"<?= $i ? ' hidden' : '' ?>>
          <legend><?= e($q) ?></legend>
<?php foreach ($opts as $j => $o): ?>
          <label class="lt__opt"><input type="radio" name="q<?= $i ?>" value="<?= $j ?>"><span><?= e($o) ?></span></label>
<?php endforeach; ?>
        </fieldset>
<?php endforeach; ?>
        <div class="lt__nav">
          <button class="btn btn--outline" type="button" id="lt-back" hidden>Back</button>
          <button class="btn btn--red" type="button" id="lt-next" disabled>Next</button>
        </div>
      </form>

      <div class="lt-result" id="lt-result" hidden tabindex="-1">
        <p class="lt-result__kicker">Your result</p>
        <p class="lt-result__score"><span id="lt-score"></span><small> / <?= count($questions) ?></small></p>
        <p class="lt-result__band">Estimated IELTS band: <b id="lt-band"></b> <span id="lt-cefr"></span></p>
        <p id="lt-advice"></p>
        <div class="lt-result__cta">
          <p><b>Want a plan to reach your target band?</b> Send your result to a trainer on WhatsApp. We'll tell you what to work on and set up a trial class.</p>
          <a class="btn btn--wa" id="lt-wa" href="#" target="_blank" rel="noopener">
            <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm5.8 15.7c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5 0-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.3 5.2 4.6 1.9.8 2.7.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5Z"/></svg>
            Send my result on WhatsApp
          </a>
        </div>
        <p class="lt-result__fine">This test checks grammar, vocabulary and reading only, so the band is an estimate. Writing and Speaking need to be assessed by a trainer.</p>
        <h2 class="h2 lt-review__title">Your answers</h2>
        <ol class="lt-review" id="lt-review"></ol>
        <button class="btn btn--outline" type="button" id="lt-again">Take the test again</button>
      </div>
    </div>
  </section>

  <section class="section section-guide">
    <div class="wrap lt-wrap"><?php include __DIR__ . '/partials/guide-cta.php'; ?></div>
  </section>
</main>
<script src="/assets/js/level-test.js?v=1" defer></script>
<?php include __DIR__ . '/partials/footer.php'; ?>
