<?php
/*
 * SEO landing page (online IELTS, online PTE, IELTS for nurses). Each page sets $lp and includes this file.
 *   short, title, description, path, kicker, h1, lead, image, image_alt     hero and meta
 *   course ('IELTS' / 'PTE')            used for the WhatsApp message and the course link
 *   intro[]                             paragraphs, first one larger
 *   facts[label => value]               "at a glance" card
 *   who_title, who[]                    who it's for
 *   included_title, included[]          checklist
 *   extra [title, rows[[label, text]]]  optional table, e.g. score requirements
 *   faqs[] [q, a]                       visible Q&A, also FAQPage schema
 *   related[] [href, label]             internal links
 */
require_once __DIR__ . '/helpers.php';
$site = 'https://www.casperacademy.in';
$wa = wa_enquiry($lp['course']);
$page = [
  'title' => $lp['title'], 'description' => $lp['description'], 'path' => $lp['path'], 'nav' => strtolower($lp['course']),
  'image' => $lp['image'], 'preload' => $lp['image'],
  'schema' => [
    ['@context' => 'https://schema.org', '@type' => 'Course', 'name' => $lp['h1'], 'description' => $lp['description'],
      'provider' => ['@id' => "$site/#organization"], 'hasCourseInstance' => [['@type' => 'CourseInstance', 'courseMode' => 'Online']]],
    ['@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => [
      ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => "$site/"],
      ['@type' => 'ListItem', 'position' => 2, 'name' => $lp['short'], 'item' => $site . $lp['path']]]],
    ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => array_map(fn($f) => ['@type' => 'Question', 'name' => $f[0], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[1]]], $lp['faqs'])],
  ],
];
include __DIR__ . '/header.php';
$check = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
?>
<main id="main">
  <section class="phero">
    <div class="wrap phero__inner">
      <div class="phero__text">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span aria-current="page"><?= e($lp['short']) ?></span>
        </nav>
        <p class="lm__kicker"><?= e($lp['kicker']) ?></p>
        <h1 class="phero__title"><?= e($lp['h1']) ?></h1>
        <p class="phero__lead"><?= e($lp['lead']) ?></p>
        <div class="phero__actions">
          <a class="btn btn--red" href="<?= $wa ?>" target="_blank" rel="noopener">Book a free trial class</a>
<?php if ($lp['course'] === 'IELTS'): ?>
          <a class="btn btn--outline" href="/ielts-level-test?<?= !empty($lp['test']) ? 'test=' . $lp['test'] . '&amp;' : '' ?>ref=<?= e(trim($lp['path'], '/')) ?>">Take the free level test</a>
<?php else: ?>
          <a class="btn btn--outline" href="tel:+918136835444">Call +91 81 36 835 444</a>
<?php endif; ?>
        </div>
      </div>
      <div class="phero__media">
        <img src="<?= e($lp['image']) ?>" srcset="<?= srcset($lp['image'], 1400) ?>" sizes="(min-width: 53.75em) 45vw, 100vw" fetchpriority="high" alt="<?= e($lp['image_alt']) ?>" width="1400" height="1100">
      </div>
    </div>
  </section>

  <section class="section overview">
    <div class="wrap overview__inner">
      <div class="overview__text">
<?php foreach ($lp['intro'] as $i => $para): ?>
        <p<?= $i === 0 ? ' class="overview__first"' : '' ?>><?= e($para) ?></p>
<?php endforeach; ?>
      </div>
      <aside class="facts" aria-label="At a glance">
        <dl>
<?php foreach ($lp['facts'] as $label => $value): ?>
          <div><dt><?= e($label) ?></dt><dd><?= e($value) ?></dd></div>
<?php endforeach; ?>
        </dl>
        <a class="btn btn--red" href="<?= $wa ?>" target="_blank" rel="noopener">WhatsApp us</a>
      </aside>
    </div>
  </section>

  <section class="section lp-cols">
    <div class="wrap lp-cols__inner">
      <div>
        <h2 class="h2"><?= e($lp['who_title']) ?></h2>
        <ul class="learn__list lp-list"><?php foreach ($lp['who'] as $w): ?><li><?= $check ?><span><?= e($w) ?></span></li><?php endforeach; ?></ul>
      </div>
      <div>
        <h2 class="h2"><?= e($lp['included_title']) ?></h2>
        <ul class="learn__list lp-list"><?php foreach ($lp['included'] as $w): ?><li><?= $check ?><span><?= e($w) ?></span></li><?php endforeach; ?></ul>
      </div>
    </div>
  </section>

<?php if (!empty($lp['extra'])): ?>
  <section class="section lp-extra">
    <div class="wrap lp-narrow">
      <h2 class="h2"><?= e($lp['extra']['title']) ?></h2>
      <table class="lp-table">
<?php foreach ($lp['extra']['rows'] as [$k, $v]): ?>
        <tr><th scope="row"><?= e($k) ?></th><td><?= e($v) ?></td></tr>
<?php endforeach; ?>
      </table>
      <p class="lp-note"><?= e($lp['extra']['note']) ?></p>
    </div>
  </section>
<?php endif; ?>

  <section class="section lp-steps">
    <div class="wrap">
      <h2 class="h2">How to start</h2>
      <ol class="steps">
        <li><b>Message us on WhatsApp</b><span>Tell us your target score, your test date and when you're free.</span></li>
        <li><b>Take a free trial class</b><span>Meet your trainer online. We check your level and show you how classes work.</span></li>
        <li><b>Get your plan and start</b><span>A schedule built around your test date, with feedback in every class.</span></li>
      </ol>
      <a class="btn btn--wa" href="<?= $wa ?>" target="_blank" rel="noopener">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm5.8 15.7c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5 0-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.3 5.2 4.6 1.9.8 2.7.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5Z"/></svg>
        Start on WhatsApp
      </a>
    </div>
  </section>

  <section class="section section-guide"><div class="wrap lp-narrow">
    <?php $tc_level = $lp['test'] ?? null; $tc_ref = trim($lp['path'], '/'); if (!empty($lp['test_title'])) $tc_title = $lp['test_title'];
    if ($lp['course'] !== 'IELTS') $tc_text = 'Not sure whether PTE or IELTS suits you? These free tests show your English level. A trainer checks your answers and tells you which exam is the faster route for you, on WhatsApp, free.';
    include __DIR__ . '/test-cta.php'; ?>
    <?php if ($lp['course'] === 'IELTS') include __DIR__ . '/guide-cta.php'; ?>
  </div></section>

  <section class="section qa qa--course" id="faq">
    <div class="wrap qa__wrap">
      <h2 class="h2">Questions, answered</h2>
<?php foreach ($lp['faqs'] as $i => [$q, $a]): ?>
      <details class="qa__item"<?= $i === 0 ? ' open' : '' ?>>
        <summary><h3 class="qa__q"><?= e($q) ?></h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></summary>
        <div class="qa__a prose"><p><?= e($a) ?></p></div>
      </details>
<?php endforeach; ?>
      <nav class="lp-related" aria-label="Related pages">
        <p>Related:</p>
<?php foreach ($lp['related'] as [$href, $label]): ?>
        <a href="<?= e($href) ?>"><?= e($label) ?></a>
<?php endforeach; ?>
      </nav>
    </div>
  </section>
</main>
<?php include __DIR__ . '/footer.php'; ?>
