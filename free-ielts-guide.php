<?php
require_once __DIR__ . '/partials/helpers.php';
$wa = wa_link('Hi, please send me the free IELTS Band 7 Starter Kit. My target band is: ');
$page = [
  'title' => 'Free IELTS Band 7 Starter Kit (PDF) | Casper Academy',
  'description' => 'Download a free 6-page IELTS guide: how IELTS is scored, a Writing Task 2 essay plan, 24 linking words, Speaking answer formulas, a Listening spelling list and a 4-week study plan.',
  'path' => '/free-ielts-guide',
  'nav' => '',
  'image' => '/assets/img/free-guide-cover.jpg',
  'schema' => [[
    '@context' => 'https://schema.org',
    '@type' => 'DigitalDocument',
    'name' => 'IELTS Band 7 Starter Kit',
    'description' => 'A free 6-page IELTS preparation guide covering scoring, Writing Task 2, Speaking, Listening, Reading and a 4-week study plan.',
    'url' => 'https://www.casperacademy.in/free-ielts-guide',
    'encodingFormat' => 'application/pdf',
    'isAccessibleForFree' => true,
    'inLanguage' => 'en',
    'publisher' => ['@id' => 'https://www.casperacademy.in/#organization'],
  ]],
];
include __DIR__ . '/partials/header.php';
?>
<main id="main">
  <section class="phero lm">
    <div class="wrap lm__inner">
      <div class="lm__text">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span aria-current="page">Free IELTS guide</span>
        </nav>
        <p class="lm__kicker">Free PDF · 6 pages</p>
        <h1 class="phero__title">IELTS Band 7 Starter Kit</h1>
        <p class="phero__lead">The formats, plans and phrases our trainers teach in the first weeks of class, on six pages you can keep beside you while you practise.</p>
        <ul class="lm__list">
          <li><b>How IELTS is scored:</b> the four criteria for Writing and Speaking, and how your overall band is rounded</li>
          <li><b>Writing Task 2:</b> a 4-paragraph plan, a 40-minute time plan and 24 linking words</li>
          <li><b>Speaking:</b> answer formulas for Parts 1, 2 and 3, and phrases to use instead of “umm”</li>
          <li><b>Listening and Reading:</b> 20 commonly misspelled words, True / False / Not Given explained</li>
          <li><b>A 4-week study plan</b> at about an hour a day</li>
        </ul>
        <div class="lm__actions">
          <a class="btn btn--wa" href="<?= $wa ?>" target="_blank" rel="noopener">
            <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm5.8 15.7c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5 0-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.3 5.2 4.6 1.9.8 2.7.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5Z"/></svg>
            Get it free on WhatsApp
          </a>
          <a class="lm__download" href="/assets/free/ielts-band-7-starter-kit.pdf" download>or download the PDF directly</a>
        </div>
        <p class="lm__note">On WhatsApp, a trainer sends you the guide and can suggest a plan for your target band. No spam: reply STOP any time.</p>
      </div>
      <div class="lm__media">
        <img src="/assets/img/free-guide-cover.jpg" alt="Cover of the IELTS Band 7 Starter Kit" width="794" height="1123" fetchpriority="high">
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap lm__more">
      <h2 class="h2">Want someone to check your essays and speaking?</h2>
      <p class="lead">The guide gets you started. Writing and Speaking improve fastest with feedback. At Casper Academy every class is one-on-one and online: your trainer corrects your essays live and practises speaking with you, at times that suit you.</p>
      <div class="lm__actions">
        <a class="btn btn--red" href="<?= wa_enquiry('IELTS') ?>" target="_blank" rel="noopener">Ask about IELTS classes</a>
        <a class="btn btn--outline" href="/ielts">See the IELTS course</a>
      </div>
    </div>
  </section>

  <section class="section section-guide">
    <div class="wrap lp-narrow"><?php $tc_ref = 'guide-page'; $tc_title = 'Read the guide? Now find your level'; include __DIR__ . '/partials/test-cta.php'; ?></div>
  </section>
</main>
<?php include __DIR__ . '/partials/footer.php'; ?>
