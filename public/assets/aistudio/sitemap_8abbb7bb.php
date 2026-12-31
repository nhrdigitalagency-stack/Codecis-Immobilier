<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/functions.php';
app_boot('home');
header('Content-Type: application/xml; charset=UTF-8');

$staticRoutes = ['home', 'louer', 'acheter', 'vendre', 'gerer', 'investir', 'apropos', 'faq', 'contact'];
$entries = [];
foreach ($staticRoutes as $name) {
    $entries[] = ['route' => $name, 'params' => [], 'lastmod' => null];
}
foreach (load_properties() as $property) {
    $entries[] = ['route' => 'bien', 'params' => ['id' => $property['_id']], 'lastmod' => $property['_mtime'] ?? null];
}

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' . "\n";
foreach ($entries as $entry) {
    foreach (SUPPORTED_LANGS as $lang) {
        echo '  <url><loc>' . htmlspecialchars(absolute_url(route_url($entry['route'], $entry['params'], $lang)), ENT_XML1) . '</loc>';
        if ($entry['lastmod']) {
            echo '<lastmod>' . date('Y-m-d', (int)$entry['lastmod']) . '</lastmod>';
        }
        foreach (SUPPORTED_LANGS as $alt) {
            echo '<xhtml:link rel="alternate" hreflang="' . $alt . '" href="' . htmlspecialchars(absolute_url(route_url($entry['route'], $entry['params'], $alt)), ENT_XML1) . '"/>';
        }
        echo '</url>' . "\n";
    }
}
echo '</urlset>' . "\n";
