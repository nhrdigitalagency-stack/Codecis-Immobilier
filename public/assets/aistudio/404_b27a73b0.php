<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/functions.php';
app_boot('home');
// Page d’erreur sans action WhatsApp spécifique : garder le raccourci de contact.
$showWhatsAppFloat = true;
http_response_code(404);
?><!DOCTYPE html>
<html lang="<?= e(current_lang()) ?>">
<head><?= render_head(['title' => t('errors.404_title') . ' — ' . SITE_NAME, 'description' => t('errors.404_text'), 'noindex' => true, 'no_alternates' => true]) ?></head>
<body>
<?php include __DIR__ . '/templates/header.php'; ?>
<main id="contenu" class="not-found wrap">
  <h1><?= e(t('errors.404_title')) ?></h1>
  <p><?= e(t('errors.404_text')) ?></p>
  <div class="not-found-actions">
    <a class="button button-dark" href="<?= e(route_url('louer')) ?>"><?= e(t('nav.louer')) ?></a>
    <a class="button button-outline" href="<?= e(route_url('acheter')) ?>"><?= e(t('nav.acheter')) ?></a>
    <a class="button button-outline" href="<?= e(route_url('contact')) ?>"><?= e(t('nav.contact')) ?></a>
  </div>
</main>
<?php include __DIR__ . '/templates/footer.php'; ?>
</body>
</html>
