<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/functions.php';

$pages = ['vendre', 'gerer', 'investir', 'apropos', 'faq', 'mentions', 'confidentialite'];
$page = (string)($_GET['page'] ?? '');
if (!in_array($page, $pages, true)) {
    $_GET['_route'] = 'home';
    require __DIR__ . '/404.php';
    exit;
}
app_boot($page);

$content = t_list('pages.' . $page);
$sections = is_array($content['sections'] ?? null) ? $content['sections'] : [];
$faqItems = is_array($content['items'] ?? null) ? $content['items'] : [];
$isDraft = !empty($content['draft']);
$cta = is_array($content['cta'] ?? null) ? $content['cta'] : null;

// Ce gabarit ajoute un bouton WhatsApp à chaque bloc CTA, même si le message est générique.
$showWhatsAppFloat = !is_array($cta);

$jsonld = [];
if ($page === 'faq' && $faqItems) {
    $jsonld[] = [
        '@context' => 'https://schema.org', '@type' => 'FAQPage', 'inLanguage' => current_lang(),
        'mainEntity' => array_map(static fn(array $i): array => ['@type' => 'Question', 'name' => $i['q'], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $i['a']]], $faqItems),
    ];
}
if ($page === 'apropos') {
    $jsonld[] = agency_jsonld();
}
?><!DOCTYPE html>
<html lang="<?= e(current_lang()) ?>">
<head><?= render_head(['title' => (string)($content['title'] ?? '') . ' — ' . SITE_NAME, 'description' => (string)($content['meta'] ?? $content['lead'] ?? ''), 'noindex' => $isDraft, 'jsonld' => $jsonld]) ?></head>
<body class="content-page">
<?php include __DIR__ . '/templates/header.php'; ?>
<main id="contenu">
  <header class="page-hero"><div class="wrap">
    <nav class="breadcrumbs" aria-label="<?= e(t('nav.breadcrumb')) ?>"><a href="<?= e(route_url('home')) ?>"><?= e(t('nav.home')) ?></a><span>/</span><span><?= e((string)($content['title'] ?? '')) ?></span></nav>
    <h1><?= e((string)($content['title'] ?? '')) ?></h1>
    <p class="page-lead"><?= e((string)($content['lead'] ?? '')) ?></p>
  </div></header>
  <div class="wrap page-body">
    <?php if ($isDraft): ?><p class="draft-notice" role="note"><?= e(t('pages.draft_notice')) ?></p><?php endif; ?>
    <?php foreach ($sections as $section): ?>
      <section class="page-section">
        <h2><?= e((string)($section['h'] ?? '')) ?></h2>
        <?php if (!empty($section['p'])): ?><p><?= e((string)$section['p']) ?></p><?php endif; ?>
        <?php if (!empty($section['items']) && is_array($section['items'])): ?><ul><?php foreach ($section['items'] as $item): ?><li><?= e((string)$item) ?></li><?php endforeach; ?></ul><?php endif; ?>
      </section>
    <?php endforeach; ?>
    <?php if ($faqItems): ?>
      <div class="faq-list"><?php foreach ($faqItems as $item): ?><details><summary><?= e((string)$item['q']) ?></summary><p><?= e((string)$item['a']) ?></p></details><?php endforeach; ?></div>
    <?php endif; ?>
    <?php if ($cta): ?>
      <aside class="page-cta"><div><strong><?= e((string)$cta['title']) ?></strong><p><?= e((string)$cta['text']) ?></p></div>
        <div class="page-cta-actions"><a class="button button-dark" href="<?= e(route_url('contact', ['intent' => (string)($cta['intent'] ?? '')])) ?>"><?= e((string)$cta['label']) ?> <span aria-hidden="true">↗</span></a><a class="button button-whatsapp" href="<?= e(whatsapp_url((string)($cta['whatsapp'] ?? t('contact.whatsapp_hello')))) ?>" target="_blank" rel="noopener"><?= whatsapp_icon() ?>WhatsApp</a></div></aside>
    <?php endif; ?>
  </div>
</main>
<?php include __DIR__ . '/templates/footer.php'; ?>
</body>
</html>
