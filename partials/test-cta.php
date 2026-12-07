<?php
/*
 * Banner for the free level tests. Used on blog posts, course pages, landing pages, the free guide page
 * and next to the score calculator.
 * Set before including:
 *   $tc_level  'elementary' | 'intermediate' | 'advanced', or null for the page with all three tests
 *   $tc_ref    where the click came from (shown as "Referred by" in the test report and the Leads sheet)
 *   $tc_title / $tc_text  optional wording
 */
require_once __DIR__ . '/helpers.php';
$tc_level = $tc_level ?? null;
$tc_ref = $tc_ref ?? 'site';
$tc_names = ['elementary' => 'Elementary', 'intermediate' => 'Intermediate', 'advanced' => 'Advanced'];
$tc_meta = [
  'elementary' => ['Beginner to A2 · about 15 minutes', 'Find your English level with the free Elementary test'],
  'intermediate' => ['Band 5 to 6.5 · about 20 minutes', 'Where are you now? Take the free Intermediate test'],
  'advanced' => ['For Band 7+ targets · about 25 minutes', 'Aiming for Band 7? Take the free Advanced test'],
];
$tc_href = '/ielts-level-test?' . ($tc_level ? 'test=' . $tc_level . '&' : '') . 'ref=' . rawurlencode($tc_ref);
$tc_kicker = $tc_level ? 'Free level test · ' . $tc_meta[$tc_level][0] : 'Free level tests · Elementary, Intermediate, Advanced';
$tc_head = $tc_title ?? ($tc_level ? $tc_meta[$tc_level][1] : 'Find your level with a free IELTS test');
$tc_body = $tc_text ?? 'Grammar, reading, a short listening and a one-sentence summary, on your phone. A Casper Academy trainer checks your answers and sends you your level and what to work on next on WhatsApp, free.';
?>
<aside class="test-cta" aria-label="Free IELTS level test">
  <div class="test-cta__text">
    <p class="test-cta__kicker"><?= e($tc_kicker) ?></p>
    <p class="test-cta__title"><?= e($tc_head) ?></p>
    <p><?= e($tc_body) ?></p>
  </div>
  <div class="test-cta__actions">
    <a class="btn btn--red" href="<?= e($tc_href) ?>"><?= $tc_level ? 'Start the ' . $tc_names[$tc_level] . ' test' : 'Choose your test' ?></a>
<?php if ($tc_level): ?>
    <a class="test-cta__link" href="/ielts-level-test?ref=<?= e(rawurlencode($tc_ref)) ?>">or see all three levels</a>
<?php endif; ?>
  </div>
</aside>
<?php unset($tc_level, $tc_title, $tc_text); ?>
