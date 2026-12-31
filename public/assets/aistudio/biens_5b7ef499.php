<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/functions.php';

$requestedRoute = (string)($_GET['_route'] ?? 'catalogue');
$routeName = in_array($requestedRoute, ['louer', 'acheter', 'catalogue'], true) ? $requestedRoute : 'catalogue';
$fixedMode = $routeName === 'catalogue' ? '' : $routeName;

$criteria = read_catalog_criteria($_GET, $fixedMode);
$mode = $criteria['mode'];

// Paramètres d'URL à conserver (changement de langue, pagination, liens de tri).
$filterParams = array_filter([
    'mode' => $fixedMode === '' ? $mode : '',
    'ville' => $criteria['ville'], 'type' => $criteria['type'], 'meuble' => $criteria['meuble'] ? 1 : '',
    'budget' => $criteria['budget'] ?: '', 'q' => $criteria['q'], 'tri' => $criteria['tri'] === 'recent' ? '' : $criteria['tri'],
], static fn($v): bool => $v !== '' && $v !== null);

app_boot($routeName, $filterParams + ($criteria['page'] > 1 ? ['p' => $criteria['page']] : []));

$all = load_properties();
$results = filter_properties($all, $criteria);
$total = count($results);
$pages = max(1, (int)ceil($total / PROPERTIES_PER_PAGE));
$page = min($criteria['page'], $pages);
$visible = array_slice($results, ($page - 1) * PROPERTIES_PER_PAGE, PROPERTIES_PER_PAGE);

// L’état vide propose déjà une action WhatsApp contextuelle ; le flottant ne sert que si des biens sont listés.
$showWhatsAppFloat = $visible !== [];

$titleKey = $mode === 'louer' ? 'catalog.title_louer' : ($mode === 'acheter' ? 'catalog.title_acheter' : 'catalog.title_all');
$isFiltered = $filterParams !== [] && !($fixedMode === '' && array_keys($filterParams) === ['mode']);
$urlFor = static fn(int $n): string => route_url($routeName, $filterParams + ($n > 1 ? ['p' => $n] : []));
$canonicalParams = $isFiltered ? [] : ($page > 1 ? ['p' => $page] : []);
if ($routeName === 'catalogue' && $mode !== '') {
    $canonicalRoute = $mode;
} else {
    $canonicalRoute = $routeName;
}
$resetUrl = route_url($routeName, $fixedMode === '' && $mode !== '' ? ['mode' => $mode] : []);
$cities = catalog_cities($all);
$types = catalog_types($all);
$hasActive = $criteria['ville'] !== '' || $criteria['type'] !== '' || $criteria['meuble'] || $criteria['budget'] > 0 || $criteria['q'] !== '';
?><!DOCTYPE html>
<html lang="<?= e(current_lang()) ?>">
<head><?= render_head([
    'title' => t($titleKey) . ' — ' . SITE_NAME . ($page > 1 ? ' (' . $page . ')' : ''),
    'description' => t($mode === 'louer' ? 'catalog.desc_louer' : ($mode === 'acheter' ? 'catalog.desc_acheter' : 'catalog.desc_all')),
    'route' => $canonicalRoute, 'params' => $canonicalParams, 'noindex' => $isFiltered,
]) ?></head>
<body class="catalog-page">
<?php $activeNav = $mode !== '' ? $mode : ''; include __DIR__ . '/templates/header.php'; ?>
<main id="contenu">
  <div class="wrap catalog-head">
    <nav class="breadcrumbs" aria-label="<?= e(t('nav.breadcrumb')) ?>"><a href="<?= e(route_url('home')) ?>"><?= e(t('nav.home')) ?></a><span>/</span><span><?= e(t($mode === 'louer' ? 'nav.louer' : ($mode === 'acheter' ? 'nav.acheter' : 'catalog.all'))) ?></span></nav>
    <h1><?= e(t($titleKey)) ?></h1>
    <p class="section-description"><?= e(t($mode === 'louer' ? 'catalog.intro_louer' : ($mode === 'acheter' ? 'catalog.intro_acheter' : 'catalog.intro_all'))) ?></p>
    <div class="mode-tabs" role="navigation" aria-label="<?= e(t('search.mode')) ?>">
      <a class="<?= $mode === 'louer' ? 'is-active' : '' ?>" href="<?= e(route_url('louer')) ?>"><?= e(t('nav.louer')) ?></a>
      <a class="<?= $mode === 'acheter' ? 'is-active' : '' ?>" href="<?= e(route_url('acheter')) ?>"><?= e(t('nav.acheter')) ?></a>
    </div>
  </div>

  <div class="wrap">
    <form class="filter-bar" action="<?= e(route_url($routeName)) ?>" method="get">
      <?php if ($fixedMode === '' && $mode !== ''): ?><input type="hidden" name="mode" value="<?= e($mode) ?>"><?php endif; ?>
      <div class="filter-fields">
        <label><span><?= e(t('search.city')) ?></span><select name="ville"><option value=""><?= e(t('search.all_cities')) ?></option><?php foreach ($cities as $city): ?><option value="<?= e($city) ?>" <?= lower_text($criteria['ville']) === lower_text($city) ? 'selected' : '' ?>><?= e($city) ?></option><?php endforeach; ?></select></label>
        <label><span><?= e(t('search.type')) ?></span><select name="type"><option value=""><?= e(t('search.all_types')) ?></option><?php foreach ($types as $type): ?><option value="<?= e($type) ?>" <?= lower_text($criteria['type']) === lower_text($type) ? 'selected' : '' ?>><?= e(type_label($type)) ?></option><?php endforeach; ?></select></label>
        <?php if ($mode !== ''): ?><label><span><?= e(t($mode === 'louer' ? 'search.budget_rent' : 'search.budget_buy')) ?></span><select name="budget"><option value=""><?= e(t('search.no_limit')) ?></option><?php foreach (budget_steps($mode) as $step): ?><option value="<?= $step ?>" <?= $criteria['budget'] === $step ? 'selected' : '' ?>><?= e(number_format($step, 0, ',', "\u{202F}") . "\u{00A0}" . CURRENCY_LABEL) ?></option><?php endforeach; ?></select></label><?php endif; ?>
        <label><span><?= e(t('search.keyword')) ?></span><input type="search" name="q" value="<?= e($criteria['q']) ?>" placeholder="<?= e(t('search.keyword_placeholder')) ?>"></label>
        <label><span><?= e(t('catalog.sort')) ?></span><select name="tri"><?php foreach (['recent', 'prix_asc', 'prix_desc'] as $sort): ?><option value="<?= $sort ?>" <?= $criteria['tri'] === $sort ? 'selected' : '' ?>><?= e(t('catalog.sort_' . $sort)) ?></option><?php endforeach; ?></select></label>
      </div>
      <div class="filter-footer">
        <label class="check-field"><input type="checkbox" name="meuble" value="1" <?= $criteria['meuble'] ? 'checked' : '' ?>><span><?= e(t('property.furnished_only')) ?></span></label>
        <div class="filter-actions"><button class="button button-dark" type="submit"><?= e(t('catalog.apply')) ?></button><?php if ($hasActive): ?><a class="text-link-inline" href="<?= e($resetUrl) ?>"><?= e(t('catalog.reset')) ?></a><?php endif; ?></div>
      </div>
    </form>

    <p class="results-count" role="status"><?= e(t($total === 1 ? 'catalog.count_one' : 'catalog.count_other', ['n' => $total])) ?></p>

    <?php if ($visible): ?>
      <div class="property-grid property-grid-3"><?php foreach ($visible as $property): ?><?= render_property_card($property) ?><?php endforeach; ?></div>
      <?= pagination_html($page, $pages, $urlFor) ?>
    <?php else: ?>
      <div class="empty-state">
        <h3><?= e(t('catalog.empty_title')) ?></h3>
        <p><?= e(t('catalog.empty_text')) ?></p>
        <div class="empty-actions">
          <?php if ($hasActive): ?><a class="button button-dark" href="<?= e($resetUrl) ?>"><?= e(t('catalog.reset')) ?></a><?php endif; ?>
          <a class="button button-outline" href="<?= e(whatsapp_url(t('catalog.empty_whatsapp'))) ?>" target="_blank" rel="noopener"><?= whatsapp_icon() ?><?= e(t('catalog.empty_cta')) ?></a>
        </div>
      </div>
    <?php endif; ?>
  </div>
</main>
<?php include __DIR__ . '/templates/footer.php'; ?>
</body>
</html>
