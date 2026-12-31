<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/functions.php';
app_boot('home');

// La page d’accueil comporte déjà un CTA WhatsApp dédié dans la section propriétaires.
$showWhatsAppFloat = false;

$all = load_properties();
$cities = catalog_cities($all);
$types = catalog_types($all);
$featured = array_slice(filter_properties($all, read_catalog_criteria([])), 0, 6);

$cityCounts = [];
foreach ($all as $property) {
    $key = lower_text((string)$property['ville']);
    $cityCounts[$key] = ($cityCounts[$key] ?? 0) + 1;
}

$categories = [
    ['key' => 'meubles',   'route' => 'louer',     'params' => ['type' => 'Appartement', 'meuble' => 1]],
    ['key' => 'villas',    'route' => 'catalogue', 'params' => ['type' => 'Villa']],
    ['key' => 'studios',   'route' => 'louer',     'params' => ['type' => 'Studio']],
    ['key' => 'terrains',  'route' => 'acheter',   'params' => ['type' => 'Terrain']],
    ['key' => 'immeubles', 'route' => 'acheter',   'params' => ['type' => 'Immeuble']],
    ['key' => 'bureaux',   'route' => 'louer',     'params' => ['type' => 'Bureau']],
];
$services = [
    ['key' => 'louer', 'route' => 'louer'],
    ['key' => 'acheter', 'route' => 'acheter'],
    ['key' => 'vendre', 'route' => 'vendre'],
    ['key' => 'gerer', 'route' => 'gerer'],
];
$zones = [['Yaoundé', 'yaounde'], ['Douala', 'douala'], ['Kribi', 'kribi']];
?><!DOCTYPE html>
<html lang="<?= e(current_lang()) ?>">
<head><?= render_head(['title' => t('home.meta_title'), 'description' => t('home.meta_description'), 'jsonld' => [agency_jsonld()]]) ?></head>
<body class="home-page">
<?php include __DIR__ . '/templates/header.php'; ?>
<main id="contenu">
  <section class="hero-home">
    <div class="hero-home-bg" aria-hidden="true"></div>
    <div class="wrap hero-home-inner">
      <div class="hero-home-copy">
        <h1><?= e(t('home.title')) ?></h1>
        <p><?= e(t('home.lead')) ?></p>
      </div>
      <form class="search-card" action="<?= e(route_url('catalogue')) ?>" method="get" role="search" aria-label="<?= e(t('search.label')) ?>">
        <fieldset class="mode-switch">
          <legend class="visually-hidden"><?= e(t('search.mode')) ?></legend>
          <label><input type="radio" name="mode" value="louer" checked><span><?= e(t('search.rent')) ?></span></label>
          <label><input type="radio" name="mode" value="acheter"><span><?= e(t('search.buy')) ?></span></label>
        </fieldset>
        <div class="search-fields">
          <label><span><?= e(t('search.city')) ?></span>
            <select name="ville"><option value=""><?= e(t('search.all_cities')) ?></option>
              <?php foreach ($cities as $city): ?><option value="<?= e($city) ?>"><?= e($city) ?></option><?php endforeach; ?>
            </select></label>
          <label><span><?= e(t('search.type')) ?></span>
            <select name="type"><option value=""><?= e(t('search.all_types')) ?></option>
              <?php foreach ($types as $type): ?><option value="<?= e($type) ?>"><?= e(type_label($type)) ?></option><?php endforeach; ?>
            </select></label>
          <label><span><?= e(t('search.keyword')) ?></span>
            <input type="search" name="q" placeholder="<?= e(t('search.keyword_placeholder')) ?>" autocomplete="off"></label>
          <button class="button button-dark search-submit" type="submit"><?= e(t('search.submit')) ?></button>
        </div>
      </form>
    </div>
  </section>

  <section class="trust-band" aria-label="<?= e(t('trust.label')) ?>">
    <dl class="wrap trust-grid">
      <?php foreach (['state', 'cfc', 'anaic', 'agencies'] as $fact): ?>
        <div><dt><?= e(t('trust.' . $fact . '.title')) ?></dt><dd><?= e(t('trust.' . $fact . '.text')) ?></dd></div>
      <?php endforeach; ?>
    </dl>
  </section>

  <section class="section-space listing-section" id="biens">
    <div class="wrap">
      <div class="section-heading">
        <div><h2><?= e(t('home.featured_title')) ?></h2><p class="section-description"><?= e(t('home.featured_text')) ?></p></div>
        <a class="text-link" href="<?= e(route_url('catalogue')) ?>"><?= e(t('home.all_properties')) ?> <span aria-hidden="true">↗</span></a>
      </div>
      <?php if ($featured): ?>
        <div class="property-grid property-grid-3"><?php foreach ($featured as $property): ?><?= render_property_card($property) ?><?php endforeach; ?></div>
      <?php else: ?>
        <div class="empty-state"><h3><?= e(t('catalog.empty_title')) ?></h3><p><?= e(t('catalog.empty_text')) ?></p></div>
      <?php endif; ?>
    </div>
  </section>

  <section class="section-space categories-section">
    <div class="wrap">
      <div class="section-heading"><div><h2><?= e(t('home.categories_title')) ?></h2></div></div>
      <ul class="category-grid">
        <?php foreach ($categories as $category): ?>
          <li><a href="<?= e(route_url($category['route'], $category['params'])) ?>"><strong><?= e(t('home.cat.' . $category['key'] . '.title')) ?></strong><span><?= e(t('home.cat.' . $category['key'] . '.text')) ?></span></a></li>
        <?php endforeach; ?>
      </ul>
    </div>
  </section>

  <section class="section-space services-section">
    <div class="wrap">
      <div class="section-heading"><div><h2><?= e(t('home.services_title')) ?></h2><p class="section-description"><?= e(t('home.services_text')) ?></p></div></div>
      <div class="service-grid">
        <?php foreach ($services as $service): ?>
          <a class="service-card" href="<?= e(route_url($service['route'])) ?>"><h3><?= e(t('home.service.' . $service['key'] . '.title')) ?></h3><p><?= e(t('home.service.' . $service['key'] . '.text')) ?></p><span class="text-link-inline"><?= e(t('home.service.' . $service['key'] . '.cta')) ?> <span aria-hidden="true">↗</span></span></a>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <section class="owners-banner">
    <div class="wrap owners-inner">
      <div><h2><?= e(t('home.owners_title')) ?></h2><p><?= e(t('home.owners_text')) ?></p>
        <ul class="owners-points"><?php foreach (['estimation', 'visibility', 'management', 'legal'] as $point): ?><li><strong><?= e(t('home.owners.' . $point . '.title')) ?></strong> <?= e(t('home.owners.' . $point . '.text')) ?></li><?php endforeach; ?></ul>
      </div>
      <div class="owners-actions">
        <a class="button button-light" href="<?= e(route_url('contact', ['intent' => 'estimation'])) ?>"><?= e(t('home.owners_cta')) ?> <span aria-hidden="true">↗</span></a>
        <a class="button button-outline-light" href="<?= e(whatsapp_url(t('home.owners_whatsapp'))) ?>" target="_blank" rel="noopener"><?= whatsapp_icon() ?>WhatsApp</a>
      </div>
    </div>
  </section>

  <section class="section-space steps-section">
    <div class="wrap">
      <div class="section-heading"><div><h2><?= e(t('home.steps_title')) ?></h2></div></div>
      <ol class="steps-list"><?php foreach ([1, 2, 3, 4] as $step): ?><li><strong><?= e(t('home.step' . $step . '.title')) ?></strong><span><?= e(t('home.step' . $step . '.text')) ?></span></li><?php endforeach; ?></ol>
    </div>
  </section>

  <section class="section-space zones-section">
    <div class="wrap">
      <div class="section-heading"><div><h2><?= e(t('home.zones_title')) ?></h2></div></div>
      <div class="zone-grid">
        <?php foreach ($zones as [$city, $key]): ?>
          <a class="zone-card" href="<?= e(route_url('catalogue', ['ville' => $city])) ?>"><h3><?= e($city) ?></h3><p><?= e(t('home.zone.' . $key)) ?></p><span class="zone-count"><?= e(t('home.zone_count', ['n' => $cityCounts[lower_text($city)] ?? 0])) ?></span></a>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <section class="closing-banner">
    <div class="wrap closing-inner">
      <div><h2><?= e(t('home.closing_title')) ?></h2><p><?= e(t('home.closing_text', ['hours' => t('footer.hours')])) ?></p></div>
      <a class="button button-light" href="<?= e(route_url('contact')) ?>"><?= e(t('home.closing_cta')) ?> <span aria-hidden="true">↗</span></a>
    </div>
  </section>
</main>
<?php include __DIR__ . '/templates/footer.php'; ?>
</body>
</html>
