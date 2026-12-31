<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/functions.php';

$id = (string)($_GET['id'] ?? '');
app_boot('bien', ['id' => $id]);
$property = load_property($id);
if ($property === null) {
    http_response_code(404);
    $_GET['_route'] = 'home';
    require __DIR__ . '/404.php';
    exit;
}

// La fiche du bien possède un bouton WhatsApp contextualisé avec la référence et l’URL du bien.
$showWhatsAppFloat = false;

$title = ptext($property, 'titre');
$mode = property_mode($property);
$images = property_images($property);
$galleryHtml = '';
foreach ($images as $index => $imageUrl) {
    $class = $index === 0 ? 'detail-photo detail-photo-main' : 'detail-photo';
    $alt = $title . ' — ' . t('property.photo', ['n' => $index + 1]);
    $galleryHtml .= '<button class="' . $class . '" type="button" data-lightbox-src="' . e($imageUrl) . '" data-lightbox-alt="' . e($alt) . '" aria-label="' . e(t('property.enlarge', ['n' => $index + 1])) . '"><img src="' . e($imageUrl) . '" alt="' . e($alt) . '" ' . ($index > 0 ? 'loading="lazy" ' : 'fetchpriority="high" ') . 'width="900" height="620"><span class="photo-zoom" aria-hidden="true">↗</span></button>';
}
if ($galleryHtml === '') {
    $galleryHtml = '<div class="detail-photo detail-photo-main"><img src="' . e(base_path() . '/assets/img/no-image.svg') . '" alt="' . e(t('property.no_photo')) . '"></div>';
    $images = [];
}

// Biens proches : même mode, puis même ville, puis même type.
$similar = array_values(array_filter(load_properties(), static fn(array $c): bool => ($c['_id'] ?? '') !== $property['_id'] && property_mode($c) === $mode));
usort($similar, static function (array $a, array $b) use ($property): int {
    $score = static fn(array $c): int => (lower_text((string)$c['ville']) === lower_text((string)$property['ville']) ? 0 : 2) + (lower_text((string)$c['type']) === lower_text((string)$property['type']) ? 0 : 1);
    return $score($a) <=> $score($b);
});
$similar = array_slice($similar, 0, 3);

$description = ptext($property, 'description');
$summary = trim(preg_replace('/\s+/', ' ', strip_tags($description)) ?? '');
$metaDescription = function_exists('mb_substr') ? mb_substr($summary, 0, 155, 'UTF-8') : substr($summary, 0, 155);
$location = trim($property['quartier'] . ', ' . $property['ville'], ', ');
$pageUrl = absolute_url(route_url('bien', ['id' => $id]));
$whatsapp = whatsapp_url(t('property.whatsapp_message', ['title' => $title, 'ref' => $property['reference'], 'url' => $pageUrl]));
$visitUrl = route_url('contact', ['ref' => $id, 'intent' => 'visite']);
$phoneDigits = preg_replace('/[^+0-9]/', '', AGENCY_PHONE);

$listing = [
    '@context' => 'https://schema.org', '@type' => 'RealEstateListing', 'name' => $title, 'url' => $pageUrl,
    'description' => $metaDescription, 'inLanguage' => current_lang(),
    'image' => array_map(static fn(string $u): string => absolute_url($u), array_slice($images, 0, 6)),
    'about' => array_filter([
        '@type' => 'Accommodation', 'name' => $title,
        'address' => ['@type' => 'PostalAddress', 'addressLocality' => $property['ville'], 'addressRegion' => $property['quartier'], 'addressCountry' => 'CM'],
        'floorSize' => $property['surface'] > 0 ? ['@type' => 'QuantitativeValue', 'value' => $property['surface'], 'unitCode' => 'MTK'] : null,
        'numberOfRooms' => $property['pieces'] > 0 ? $property['pieces'] : null,
        'numberOfBedrooms' => $property['chambres'] > 0 ? $property['chambres'] : null,
    ], static fn($v): bool => $v !== null),
];
if ($property['prix_valeur'] > 0) {
    $listing['offers'] = ['@type' => 'Offer', 'price' => $property['prix_valeur'], 'priceCurrency' => 'XAF', 'url' => $pageUrl];
}
$breadcrumb = [
    '@context' => 'https://schema.org', '@type' => 'BreadcrumbList',
    'itemListElement' => [
        ['@type' => 'ListItem', 'position' => 1, 'name' => t('nav.home'), 'item' => absolute_url(route_url('home'))],
        ['@type' => 'ListItem', 'position' => 2, 'name' => t('nav.' . $mode), 'item' => absolute_url(route_url($mode))],
        ['@type' => 'ListItem', 'position' => 3, 'name' => $title, 'item' => $pageUrl],
    ],
];
$head = render_head([
    'title' => $title . ' — ' . SITE_NAME, 'description' => $metaDescription, 'image' => $images[0] ?? null,
    'og_type' => 'article', 'jsonld' => [$listing, $breadcrumb],
]);
$activeNav = $mode;
include __DIR__ . '/templates/bien_gabarit.php';
