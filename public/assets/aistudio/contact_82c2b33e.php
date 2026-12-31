<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/functions.php';

app_boot('contact');

// Le bloc de contact direct possède déjà son propre bouton WhatsApp.
$showWhatsAppFloat = false;

const PRIVATE_DIR = __DIR__ . '/private';
const CONTACT_MIN_SECONDS = 3;
const CONTACT_MAX_AGE = 7200;
const CONTACT_MAX_PER_HOUR = 5;
$intents = ['visite', 'information', 'estimation', 'gestion', 'confier', 'autre'];

function contact_secret(): string
{
    $file = PRIVATE_DIR . '/secret.key';
    if (!is_file($file)) {
        @file_put_contents($file, bin2hex(random_bytes(32)), LOCK_EX);
        @chmod($file, 0600);
    }
    $secret = trim((string)@file_get_contents($file));
    return $secret !== '' ? $secret : hash('sha256', __FILE__ . php_uname('n'));
}

function contact_token(): string
{
    $ts = (string)time();
    return $ts . '.' . hash_hmac('sha256', $ts, contact_secret());
}

/** Âge du formulaire en secondes si le jeton est authentique, sinon null. */
function contact_token_age(string $token): ?int
{
    $parts = explode('.', $token, 2);
    if (count($parts) !== 2 || !ctype_digit($parts[0])) {
        return null;
    }
    if (!hash_equals(hash_hmac('sha256', $parts[0], contact_secret()), $parts[1])) {
        return null;
    }
    return time() - (int)$parts[0];
}

function contact_rate_limited(): bool
{
    $file = PRIVATE_DIR . '/ratelimit.json';
    $key = hash('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown') . contact_secret());
    $data = is_file($file) ? json_decode((string)@file_get_contents($file), true) : [];
    $data = is_array($data) ? $data : [];
    $now = time();
    foreach ($data as $k => $stamps) {
        $data[$k] = array_values(array_filter((array)$stamps, static fn($s): bool => is_int($s) && $s > $now - 3600));
        if ($data[$k] === []) {
            unset($data[$k]);
        }
    }
    $limited = count($data[$key] ?? []) >= CONTACT_MAX_PER_HOUR;
    if (!$limited) {
        $data[$key][] = $now;
    }
    @file_put_contents($file, json_encode($data), LOCK_EX);
    return $limited;
}

function contact_clean(string $value, int $max): string
{
    $value = trim(str_replace("\0", '', $value));
    return function_exists('mb_substr') ? mb_substr($value, 0, $max, 'UTF-8') : substr($value, 0, $max);
}

function contact_header_safe(string $value): string
{
    return trim(preg_replace('/[\r\n]+/', ' ', $value) ?? '');
}

$old = ['intent' => (string)($_GET['intent'] ?? ''), 'name' => '', 'email' => '', 'phone' => '', 'message' => '', 'ref' => (string)($_GET['ref'] ?? '')];
if (!in_array($old['intent'], $intents, true)) {
    $old['intent'] = $old['ref'] !== '' ? 'visite' : 'information';
}
$errors = [];
$sent = isset($_GET['sent']);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $old['intent'] = (string)($_POST['intent'] ?? 'information');
    $old['name'] = contact_clean((string)($_POST['name'] ?? ''), 100);
    $old['email'] = contact_clean((string)($_POST['email'] ?? ''), 160);
    $old['phone'] = contact_clean((string)($_POST['phone'] ?? ''), 30);
    $old['message'] = contact_clean((string)($_POST['message'] ?? ''), 3000);
    $old['ref'] = contact_clean((string)($_POST['ref'] ?? ''), 100);

    $age = contact_token_age((string)($_POST['form_token'] ?? ''));
    if ($age === null || $age > CONTACT_MAX_AGE) {
        $errors['form'] = t('contact.error_expired');
    } elseif (trim((string)($_POST['website'] ?? '')) !== '' || $age < CONTACT_MIN_SECONDS) {
        // Robot probable : on répond comme si tout allait bien, sans rien enregistrer.
        header('Location: ' . route_url('contact', ['sent' => 1]), true, 303);
        exit;
    } else {
        if (!in_array($old['intent'], $intents, true)) { $old['intent'] = 'information'; }
        if (mb_strlen($old['name'], 'UTF-8') < 2) { $errors['name'] = t('contact.error_name'); }
        if (filter_var($old['email'], FILTER_VALIDATE_EMAIL) === false) { $errors['email'] = t('contact.error_email'); }
        if ($old['phone'] !== '' && preg_match('/^[0-9+().\s-]{6,30}$/', $old['phone']) !== 1) { $errors['phone'] = t('contact.error_phone'); }
        if (mb_strlen($old['message'], 'UTF-8') < 10) { $errors['message'] = t('contact.error_message'); }
        if (empty($_POST['consent'])) { $errors['consent'] = t('contact.error_consent'); }
        $propertyRef = $old['ref'] !== '' ? load_property($old['ref']) : null;
        if ($old['ref'] !== '' && $propertyRef === null) { $old['ref'] = ''; }
        if (!$errors && contact_rate_limited()) { $errors['form'] = t('contact.error_rate'); }

        if (!$errors) {
            $lang = current_lang();
            $record = [
                'date' => date('c'), 'lang' => $lang, 'intent' => $old['intent'], 'name' => $old['name'], 'email' => $old['email'],
                'phone' => $old['phone'], 'message' => $old['message'], 'ref' => $old['ref'],
            ];
            // Toujours conservé sur le serveur : rien n'est perdu si l'envoi d'e-mail échoue.
            @file_put_contents(PRIVATE_DIR . '/messages.jsonl', json_encode($record, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND | LOCK_EX);

            $siteHost = (string)parse_url(SITE_URL, PHP_URL_HOST);
            $from = 'no-reply@' . ($siteHost !== '' ? $siteHost : 'localhost');
            $subject = '[' . SITE_NAME . '] ' . t('contact.intent_' . $old['intent']) . ' — ' . contact_header_safe($old['name']);
            $body = "Nom : {$old['name']}\nE-mail : {$old['email']}\nTéléphone : {$old['phone']}\nLangue : {$lang}\nObjet : " . t('contact.intent_' . $old['intent'])
                . ($propertyRef ? "\nBien : " . $propertyRef['titre'] . ' (' . $propertyRef['reference'] . ') ' . absolute_url(route_url('bien', ['id' => $old['ref']], DEFAULT_LANG)) : '')
                . "\n\n" . $old['message'] . "\n";
            $headers = "From: " . SITE_NAME . " <{$from}>\r\nReply-To: " . contact_header_safe($old['email']) . "\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8";
            @mail(AGENCY_EMAIL, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers);
            // Accusé de réception au visiteur (au mieux : certains hébergements limitent mail()).
            $ackBody = t('contact.ack_body', ['name' => $old['name'], 'phone' => AGENCY_PHONE, 'hours' => t('footer.hours')]);
            @mail($old['email'], '=?UTF-8?B?' . base64_encode(t('contact.ack_subject')) . '?=', $ackBody, "From: " . SITE_NAME . " <{$from}>\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8");

            header('Location: ' . route_url('contact', ['sent' => 1]), true, 303);
            exit;
        }
    }
}

$refProperty = $old['ref'] !== '' ? load_property($old['ref']) : null;
$prefill = $old['message'];
if ($prefill === '' && $refProperty) {
    $prefill = t('contact.prefill_property', ['title' => ptext($refProperty, 'titre'), 'ref' => $refProperty['reference']]);
}
?><!DOCTYPE html>
<html lang="<?= e(current_lang()) ?>">
<head><?= render_head(['title' => t('contact.meta_title') . ' — ' . SITE_NAME, 'description' => t('contact.meta_description'), 'params' => [], 'jsonld' => [agency_jsonld()]]) ?></head>
<body class="content-page contact-page">
<?php include __DIR__ . '/templates/header.php'; ?>
<main id="contenu">
  <header class="page-hero"><div class="wrap">
    <nav class="breadcrumbs" aria-label="<?= e(t('nav.breadcrumb')) ?>"><a href="<?= e(route_url('home')) ?>"><?= e(t('nav.home')) ?></a><span>/</span><span><?= e(t('nav.contact')) ?></span></nav>
    <h1><?= e(t('contact.title')) ?></h1>
    <p class="page-lead"><?= e(t('contact.lead')) ?></p>
  </div></header>
  <div class="wrap contact-grid">
    <section aria-labelledby="form-title">
      <?php if ($sent): ?>
        <div class="form-success" role="status"><h2 id="form-title"><?= e(t('contact.sent_title')) ?></h2><p><?= e(t('contact.sent_text', ['hours' => t('footer.hours')])) ?></p><a class="button button-dark" href="<?= e(route_url('louer')) ?>"><?= e(t('contact.sent_cta')) ?></a></div>
      <?php else: ?>
        <h2 id="form-title"><?= e(t('contact.form_title')) ?></h2>
        <?php if (isset($errors['form'])): ?><p class="form-error" role="alert"><?= e($errors['form']) ?></p><?php endif; ?>
        <?php if ($errors && !isset($errors['form'])): ?><p class="form-error" role="alert"><?= e(t('contact.error_summary')) ?></p><?php endif; ?>
        <?php if ($refProperty): ?><p class="form-property">
          <?= e(t('contact.about_property')) ?> <a href="<?= e(route_url('bien', ['id' => $old['ref']])) ?>"><?= e(ptext($refProperty, 'titre')) ?> (<?= e($refProperty['reference']) ?>)</a></p><?php endif; ?>
        <form class="contact-form" method="post" action="<?= e(route_url('contact')) ?>" novalidate>
          <input type="hidden" name="form_token" value="<?= e(contact_token()) ?>">
          <input type="hidden" name="ref" value="<?= e($old['ref']) ?>">
          <div class="hp-field" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
          <label><span><?= e(t('contact.intent')) ?></span><select name="intent"><?php foreach ($intents as $intent): ?><option value="<?= $intent ?>" <?= $old['intent'] === $intent ? 'selected' : '' ?>><?= e(t('contact.intent_' . $intent)) ?></option><?php endforeach; ?></select></label>
          <label><span><?= e(t('contact.name')) ?></span><input type="text" name="name" value="<?= e($old['name']) ?>" autocomplete="name" required maxlength="100" <?= isset($errors['name']) ? 'aria-invalid="true"' : '' ?>><?php if (isset($errors['name'])): ?><em class="field-error"><?= e($errors['name']) ?></em><?php endif; ?></label>
          <div class="form-row">
            <label><span><?= e(t('contact.email')) ?></span><input type="email" name="email" value="<?= e($old['email']) ?>" autocomplete="email" required maxlength="160" <?= isset($errors['email']) ? 'aria-invalid="true"' : '' ?>><?php if (isset($errors['email'])): ?><em class="field-error"><?= e($errors['email']) ?></em><?php endif; ?></label>
            <label><span><?= e(t('contact.phone')) ?></span><input type="tel" name="phone" value="<?= e($old['phone']) ?>" autocomplete="tel" maxlength="30" <?= isset($errors['phone']) ? 'aria-invalid="true"' : '' ?>><?php if (isset($errors['phone'])): ?><em class="field-error"><?= e($errors['phone']) ?></em><?php endif; ?></label>
          </div>
          <label><span><?= e(t('contact.message')) ?></span><textarea name="message" rows="6" required maxlength="3000" <?= isset($errors['message']) ? 'aria-invalid="true"' : '' ?>><?= e($prefill) ?></textarea><?php if (isset($errors['message'])): ?><em class="field-error"><?= e($errors['message']) ?></em><?php endif; ?></label>
          <label class="check-field"><input type="checkbox" name="consent" value="1" <?= !empty($_POST['consent']) ? 'checked' : '' ?>><span><?= e(t('contact.consent')) ?> <a href="<?= e(route_url('confidentialite')) ?>"><?= e(t('nav.confidentialite')) ?></a></span></label>
          <?php if (isset($errors['consent'])): ?><em class="field-error"><?= e($errors['consent']) ?></em><?php endif; ?>
          <button class="button button-dark" type="submit"><?= e(t('contact.submit')) ?> <span aria-hidden="true">↗</span></button>
        </form>
      <?php endif; ?>
    </section>
    <aside class="contact-aside">
      <h2><?= e(t('contact.direct')) ?></h2>
      <p><a class="button button-whatsapp button-full" href="<?= e(whatsapp_url(t('contact.whatsapp_hello'))) ?>" target="_blank" rel="noopener"><?= whatsapp_icon() ?>WhatsApp</a></p>
      <p class="contact-hours"><?= e(t('footer.hours')) ?></p>
      <?php foreach (AGENCIES as $agency): ?>
        <address class="agency-block"><h3><?= e($agency['label'][current_lang()]) ?></h3><?= e($agency['address'][current_lang()]) ?><br><?php foreach ($agency['phones'] as $phone): ?><a href="tel:<?= e(preg_replace('/[^+0-9]/', '', $phone)) ?>"><?= e($phone) ?></a><br><?php endforeach; ?></address>
      <?php endforeach; ?>
      <p><a href="mailto:<?= e(AGENCY_EMAIL) ?>"><?= e(AGENCY_EMAIL) ?></a></p>
    </aside>
  </div>
</main>
<?php include __DIR__ . '/templates/footer.php'; ?>
</body>
</html>
