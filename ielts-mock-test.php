<?php
/*
 * Mock tests landing page. Lists the IELTS-style mock tests (content/mocks/*.json). Free mocks open the
 * exam screen (/mock-exam?mock=<id>); mocks with "free": false are for Casper Academy students and
 * show a WhatsApp button instead.
 */
require_once __DIR__ . '/partials/helpers.php';
$mocks = [];
foreach (glob(__DIR__ . '/content/mocks/*.json') as $f) {
  $m = json_decode(file_get_contents($f), true);
  $mocks[] = $m;
}
usort($mocks, fn($a, $b) => strcmp($a['id'], $b['id']));
$page = [
  'title' => 'Free IELTS Mock Test Online (Computer-Delivered Format) | Casper Academy',
  'description' => 'Take a free full IELTS-style mock test online, Academic or General Training, laid out like the computer-delivered exam. Get your Listening and Reading bands instantly; a trainer marks your Writing.',
  'path' => '/ielts-mock-test',
  'nav' => '',
];
include __DIR__ . '/partials/header.php';
?>
<main id="main">
  <section class="phero phero--compact">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span aria-current="page">IELTS mock test</span>
      </nav>
      <h1 class="phero__title">Free IELTS Mock Test</h1>
      <p class="phero__lead">A full practice test on a screen laid out like the computer-delivered IELTS: the same timer, question bar, split-screen Reading and on-screen Writing. See your Listening and Reading bands as soon as you finish, and a Casper Academy trainer marks your Writing.</p>
    </div>
  </section>

  <section class="section mt-section">
    <div class="wrap">
      <div class="mt-grid">
<?php foreach ($mocks as $m): ?>
        <article class="mt-card<?= $m['free'] ? '' : ' mt-card--locked' ?>">
          <p class="mt-card__tag"><?= $m['free'] ? 'Free' : 'Casper students' ?> · <?= e($m['module']) ?></p>
          <h2 class="mt-card__name"><?= e($m['name']) ?></h2>
          <ul class="mt-card__list">
            <li>Listening: 4 parts, 40 questions, about 25 minutes</li>
            <li>Reading: 3 parts, 40 questions, 60 minutes</li>
            <li>Writing: 2 tasks, 60 minutes</li>
          </ul>
<?php if ($m['free']): ?>
          <a class="btn btn--red" href="/mock-exam?mock=<?= e($m['id']) ?>">Start the mock test</a>
<?php else: ?>
          <a class="btn btn--outline" href="<?= wa_link('Hi, I would like access to the ' . $m['name'] . '.') ?>" target="_blank" rel="noopener">Ask for access</a>
<?php endif; ?>
        </article>
<?php endforeach; ?>
        <article class="mt-card mt-card--locked">
          <p class="mt-card__tag">Casper students</p>
          <h2 class="mt-card__name">More full mock tests</h2>
          <p class="mt-card__text">Casper Academy students get more full mock tests, each followed by a one-to-one review with their trainer, plus Speaking mocks on video call.</p>
          <a class="btn btn--outline" href="<?= wa_enquiry('IELTS') ?>" target="_blank" rel="noopener">Ask about IELTS classes</a>
        </article>
      </div>

      <div class="mt-how">
        <h2 class="h2">How it works</h2>
        <ol class="mt-steps">
          <li><strong>Use a laptop or desktop, with headphones.</strong> The real test is on a computer, so practise the same way. Choose the full test or one section.</li>
          <li><strong>The timer, recordings and rules match the exam.</strong> Each Listening recording plays once. Reading and Writing are 60 minutes each and end automatically.</li>
          <li><strong>See your bands straight away.</strong> Listening and Reading are marked as soon as you finish.</li>
          <li><strong>Your trainer marks your Writing</strong> and messages you on WhatsApp to go through your answers.</li>
        </ol>
        <p class="mt-note">Speaking is not part of the online test. Ask us about a Speaking mock on a video call. This is an independent practice test written by Casper Academy, in the IELTS format. It is not an official IELTS test.</p>
      </div>
    </div>
  </section>

  <section class="section section-guide">
    <div class="wrap lp-narrow"><?php $tc_ref = 'mock-page'; $tc_title = 'Short on time? Take a 20-minute level test'; include __DIR__ . '/partials/test-cta.php'; ?></div>
  </section>
</main>
<?php include __DIR__ . '/partials/footer.php'; ?>
