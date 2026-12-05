<?php
// Shared by the site pages and the WordPress blog theme.
// Page settings: $page on the site pages, $casper_page inside WordPress (which uses $page itself).
if (!function_exists('page_opt')) {
  function page_opt($key, $default = null) {
    $p = $GLOBALS['casper_page'] ?? $GLOBALS['page'] ?? [];
    return is_array($p) && array_key_exists($key, $p) ? $p[$key] : $default;
  }
}
if (!function_exists('nav_current')) {
  function nav_current($key) {
    return page_opt('nav') === $key ? ' aria-current="page"' : '';
  }
}
if (!function_exists('e')) {
  function e($s) { return htmlspecialchars($s, ENT_QUOTES); }
}
if (!function_exists('srcset')) {
  // Smaller WebP copies of a photo (x-800.webp, x-1400.webp), plus the original when it is wider
  function srcset($src, $width) {
    $base = preg_replace('/\.jpg$/', '', $src);
    if (!is_file(dirname(__DIR__) . $base . '-800.webp')) return '';
    $set = ["$base-800.webp 800w", "$base-1400.webp " . min($width, 1400) . "w"];
    if ($width > 1400) $set[] = "$src {$width}w";
    return implode(', ', $set);
  }
}
if (!function_exists('wa_link')) {
  // WhatsApp chat link with a prefilled message (already HTML-escaped for an href)
  function wa_link($text = 'Hi') {
    return 'https://api.whatsapp.com/send?phone=918136835444&amp;text=' . rawurlencode($text);
  }
}
if (!function_exists('wa_enquiry')) {
  // Prefilled enquiry that asks for the details the trainer needs, so the first reply can be useful
  function wa_enquiry($course) {
    $lines = ["Hi, I'd like to know about $course coaching."];
    if ($course === 'IELTS') $lines[] = 'Academic or General:';
    if ($course === 'IELTS' || $course === 'PTE') { $lines[] = 'Target score:'; $lines[] = 'Test date (if booked):'; }
    else $lines[] = 'What I want to improve:';
    $lines[] = "I'd like to book a free trial class.";
    return wa_link(implode("\n", $lines));
  }
}
