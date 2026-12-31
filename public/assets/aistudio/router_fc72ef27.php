<?php
declare(strict_types=1);
/**
 * Routeur : traduit les URL propres vers les scripts du site.
 *  - Apache : appelé par .htaccess pour tout ce qui n'est pas un fichier existant.
 *  - Serveur PHP intégré : php -S 127.0.0.1:8000 router.php
 */
require_once __DIR__ . '/includes/functions.php';

$path = (string)(parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?? '/');
$path = rawurldecode($path);
$base = base_path();
if ($base !== '' && strpos($path, $base) === 0) {
    $path = substr($path, strlen($base));
}

// Serveur intégré : laisse passer les fichiers statiques publics, jamais les dossiers sensibles.
if (PHP_SAPI === 'cli-server') {
    $blocked = '#^/(includes|biens_data|private|lang|templates|admin/\.private)(/|$)#';
    if (preg_match($blocked, $path) === 1) {
        http_response_code(403);
        exit('Accès refusé.');
    }
    $file = realpath(__DIR__ . $path);
    if ($path !== '/' && $file !== false && is_file($file) && strpos($file, realpath(__DIR__)) === 0
        && basename($file) !== 'router.php') {
        return false;
    }
}

$segments = array_values(array_filter(explode('/', trim($path, '/')), static fn(string $s): bool => $s !== ''));
$lang = DEFAULT_LANG;
if ($segments !== [] && in_array($segments[0], SUPPORTED_LANGS, true) && $segments[0] !== DEFAULT_LANG) {
    $lang = array_shift($segments);
}

function router_redirect(string $url): never
{
    header('Location: ' . $url, true, 301);
    exit;
}

// Anciennes adresses WordPress.
if ($lang === DEFAULT_LANG) {
    $joined = implode('/', $segments);
    if (isset(LEGACY_REDIRECTS[$joined])) {
        router_redirect(route_url(LEGACY_REDIRECTS[$joined], [], DEFAULT_LANG));
    }
    if (count($segments) === 2 && $segments[0] === 'property' && slug_is_valid($segments[1])) {
        router_redirect(route_url('bien', ['id' => $segments[1]], DEFAULT_LANG));
    }
} elseif (implode('/', $segments) === 'codecis-en') {
    router_redirect(route_url('home', [], 'en'));
}

if ($segments === [] ) {
    $match = 'home';
    $dynamic = null;
} else {
    $match = null;
    $dynamic = null;
    foreach (ROUTES as $name => $route) {
        $slug = $route['slug'][$lang] ?? $route['slug'][DEFAULT_LANG];
        if ($slug === '' || $segments[0] !== $slug) {
            continue;
        }
        if (isset($route['param'])) {
            if (count($segments) === 2) {
                $match = $name;
                $dynamic = [$route['param'] => $segments[1]];
            }
        } elseif (count($segments) === 1) {
            $match = $name;
        }
        if ($match !== null) {
            break;
        }
    }
}

if (in_array($segments[0] ?? '', ['sitemap.xml'], true)) {
    $_GET['lang'] = DEFAULT_LANG;
    require __DIR__ . '/sitemap.php';
    return;
}

if ($match === null) {
    $_GET['lang'] = $lang;
    $_GET['_route'] = 'home';
    http_response_code(404);
    require __DIR__ . '/404.php';
    return;
}

$route = ROUTES[$match];
$_GET = array_merge($_GET, $route['fixed'], $dynamic ?? [], ['lang' => $lang, '_route' => $match]);
$_REQUEST = array_merge($_REQUEST, $_GET);
require __DIR__ . '/' . $route['script'];
