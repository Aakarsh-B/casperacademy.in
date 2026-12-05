<?php
/*
 * Free IELTS level test: 20 grammar, vocabulary and reading questions, scored in the browser
 * (assets/js/level-test.js). The result gives an estimated level and band range, then hands the
 * student to WhatsApp with their score prefilled. Nothing is sent anywhere until they tap that button.
 */
require_once __DIR__ . '/partials/helpers.php';
// [question, options, index of the correct option, skill: g grammar, v vocabulary, r linking and reading]
$questions = [
  ['She ___ to work by bus every day.', ['go', 'goes', 'going', 'gone'], 1, 'g'],
  ['I have lived in Kochi ___ 2019.', ['for', 'since', 'from', 'during'], 1, 'g'],
  ['If it rains tomorrow, we ___ the match.', ['cancel', 'will cancel', 'would cancel', 'cancelled'], 1, 'g'],
  ['There aren’t ___ chairs for everyone.', ['enough', 'many enough', 'too', 'so'], 0, 'g'],
  ['Which spelling is correct?', ['accomodation', 'acommodation', 'accommodation', 'accommodasion'], 2, 'v'],
  ['The number of students ___ increased this year.', ['have', 'has', 'are', 'were'], 1, 'g'],
  ['He is interested ___ studying abroad.', ['on', 'in', 'at', 'for'], 1, 'g'],
  ['By the time we arrived, the film ___.', ['started', 'has started', 'had started', 'starts'], 2, 'g'],
  ['Which word is closest in meaning to “significant”?', ['small', 'important', 'quick', 'similar'], 1, 'v'],
  ['The government should ___ measures to reduce pollution.', ['do', 'make', 'take', 'give'], 2, 'v'],
  ['___ the heavy traffic, she arrived on time.', ['Although', 'Despite', 'However', 'Because'], 1, 'r'],
  ['The report ___ by the committee next week.', ['will publish', 'will be published', 'is publishing', 'publishes'], 1, 'g'],
  ['She suggested ___ a taxi to the airport.', ['to take', 'taking', 'take', 'took'], 1, 'g'],
  ['Public transport is cheap. ___, it reduces traffic.', ['However', 'Moreover', 'Otherwise', 'Instead'], 1, 'r'],
  ['Text: “The museum opens at 9 a.m. on weekdays.” Statement: “The museum opens at 9 a.m. on Saturdays.”', ['True', 'False', 'Not Given'], 2, 'r'],
  ['Hardly ___ the station when the train left.', ['I had reached', 'had I reached', 'I reached', 'did I reached'], 1, 'g'],
  ['The graph shows a ___ increase in prices in 2020.', ['sharp', 'tall', 'heavy', 'wide'], 0, 'v'],
  ['If I ___ about the problem earlier, I would have helped.', ['knew', 'had known', 'have known', 'would know'], 1, 'g'],
  ['Which word is closest in meaning to “mitigate”?', ['worsen', 'ignore', 'reduce', 'predict'], 2, 'v'],
  ['It is high time the city ___ its roads.', ['repairs', 'repaired', 'will repair', 'has repaired'], 1, 'g'],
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
      <div class="lt-start" id="lt-start">
        <ul class="lt-start__facts">
          <li><b><?= count($questions) ?></b><span>questions</span></li>
          <li><b>10</b><span>minutes</span></li>
          <li><b>Free</b><span>instant result</span></li>
        </ul>
        <p>Tap the answer you think is right and the next question appears. You can go back at any time.</p>
        <button class="btn btn--red lt-start__go" type="button" id="lt-go">Start the test</button>
      </div>

      <form class="lt" id="level-test" data-wa="<?= e(html_entity_decode(wa_link(''))) ?>" novalidate hidden>
        <div class="lt__top">
          <button class="lt__back" type="button" id="lt-back" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Back</button>
          <p class="lt__count" id="lt-count" aria-live="polite"><b>1</b> / <?= count($questions) ?></p>
        </div>
        <div class="lt__bar" aria-hidden="true"><span id="lt-progress"></span></div>
<?php foreach ($questions as $i => [$q, $opts, $ans, $skill]): ?>
        <fieldset class="lt__q" data-answer="<?= $ans ?>" data-skill="<?= $skill ?>"<?= $i ? ' hidden' : '' ?>>
          <legend><?= e($q) ?></legend>
          <div class="lt__opts">
<?php foreach ($opts as $j => $o): ?>
            <label class="lt__opt"><input class="lt__radio" type="radio" name="q<?= $i ?>" value="<?= $j ?>"><span class="lt__key" aria-hidden="true"><?= chr(65 + $j) ?></span><span class="lt__txt"><?= e($o) ?></span><svg class="lt__tick" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></label>
<?php endforeach; ?>
          </div>
        </fieldset>
<?php endforeach; ?>
        <div class="lt__foot">
          <p class="lt__hint" id="lt-hint">Tap an answer to continue<span class="lt__keys"> · or press A, B, C or D</span></p>
          <button class="btn btn--red lt__finish" type="button" id="lt-next" hidden>See my result</button>
        </div>
      </form>

      <div class="lt-result" id="lt-result" hidden tabindex="-1">
        <div class="lt-card lt-res">
          <p class="lt-res__kicker">Your result</p>
          <div class="lt-res__top">
            <div class="lt-ring" aria-hidden="true">
              <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="lt-ring__bg"/><circle cx="60" cy="60" r="52" class="lt-ring__fg" id="lt-ring"/></svg>
              <p><b id="lt-score"></b><span>out of <?= count($questions) ?></span></p>
            </div>
            <div class="lt-res__band">
              <p class="lt-res__label">Estimated IELTS band</p>
              <p class="lt-res__value" id="lt-band"></p>
              <p class="lt-res__cefr" id="lt-cefr"></p>
            </div>
          </div>
          <div class="lt-scale" aria-hidden="true">
            <div class="lt-scale__track"><span class="lt-scale__dot" id="lt-dot"></span></div>
            <div class="lt-scale__labels"><span>4.5</span><span>5.5</span><span>6.5</span><span>7.5</span><span>8+</span></div>
          </div>
          <div class="lt-skills" id="lt-skills"></div>
          <div class="lt-next">
            <h2>What to work on next</h2>
            <p id="lt-advice"></p>
          </div>
        </div>

        <div class="lt-offer">
          <p class="lt-offer__tag">Free trial class</p>
          <h2>Get a plan to reach your target band</h2>
          <p>Send this result to a trainer on WhatsApp. We'll check your Writing and Speaking, tell you exactly what to fix, and set up a free one-on-one trial class.</p>
          <a class="btn btn--wa lt-offer__btn" id="lt-wa" href="#" target="_blank" rel="noopener"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm5.8 15.7c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5 0-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.3 5.2 4.6 1.9.8 2.7.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5Z"/></svg> Send my result on WhatsApp</a>
          <p class="lt-offer__fine">No payment, no obligation. This test covers grammar, vocabulary and reading, so the band is an estimate.</p>
        </div>

        <div class="lt-card lt-mist">
          <h2 id="lt-mist-title"></h2>
          <ol class="lt-review" id="lt-review"></ol>
          <details class="lt-all">
            <summary>Show all <?= count($questions) ?> answers</summary>
            <ol class="lt-review lt-review--all" id="lt-review-all"></ol>
          </details>
        </div>

        <div class="lt-actions">
          <a class="btn btn--outline lt-share" id="lt-share" href="#" target="_blank" rel="noopener"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm5.8 15.7c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5 0-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.3 5.2 4.6 1.9.8 2.7.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5Z"/></svg> Challenge a friend</a>
          <button class="lt-again" type="button" id="lt-again">Take the test again</button>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-guide">
    <div class="wrap lt-wrap"><?php include __DIR__ . '/partials/guide-cta.php'; ?></div>
  </section>
</main>
<script src="/assets/js/level-test.js?v=4" defer></script>
<?php include __DIR__ . '/partials/footer.php'; ?>
