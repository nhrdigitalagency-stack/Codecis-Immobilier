# Codecis — site immobilier bilingue (PHP pur + JSON)

Refonte du site codecis.com à partir du socle Atelier Realty : PHP + JSON + HTML/CSS/JavaScript natif, sans framework ni base de données SQL.

> **État : phase 1.** Le socle technique est en place (identité, FR/EN, routage, catalogue Louer/Acheter, fiches, contact, SEO, back-office bilingue). Le logo Codecis fourni est intégré dans l’en-tête, le pied de page et le favicon ; la palette reprend son bleu, son vert et son jaune tout en conservant des fonds neutres. Les photos définitives, textes juridiques et contenus restent à valider — voir « Reste à faire ».

## Lancer en local

```bash
php -S 127.0.0.1:8000 router.php
```

Le fichier `router.php` est indispensable : il fournit les URL propres (`/louer`, `/en/rent`, `/bien/mon-bien`…). PHP 8.1 ou supérieur recommandé ; l'extension GD est utilisée (si présente) pour redimensionner les photos importées.

## Pages et URL

| Page | Français | English |
|---|---|---|
| Accueil | `/` | `/en/` |
| Louer / Acheter | `/louer`, `/acheter` | `/en/rent`, `/en/buy` |
| Tous les biens (filtres libres) | `/biens` | `/en/properties` |
| Fiche d'un bien | `/bien/{identifiant}` | `/en/property/{identifiant}` |
| Vendre, Faire gérer, Investir | `/vendre`, `/gerer`, `/investir` | `/en/sell`, `/en/manage`, `/en/invest` |
| À propos, FAQ | `/a-propos`, `/faq` | `/en/about`, `/en/faq` |
| Contact | `/contact` | `/en/contact` |
| Mentions légales, confidentialité | `/mentions-legales`, `/confidentialite` | `/en/legal-notice`, `/en/privacy` |
| Plan du site, robots | `/sitemap.xml`, `/robots.txt` | — |

Les routes sont déclarées dans `includes/routes.php`, avec aussi la table des **redirections 301 des anciennes adresses WordPress** (`/property/{slug}/` → `/bien/{slug}`, `/status/a-louer` → `/louer`, etc.). À compléter avec les vraies URL de l'ancien site.

## Langues (FR / EN)

- Textes d'interface et pages : `lang/fr.php` et `lang/en.php`. Une clé absente en anglais retombe automatiquement sur le français.
- Biens : les champs français restent la référence ; la version anglaise est facultative, stockée dans `i18n.en` de la fiche JSON (`titre`, `accroche`, `description`, `points_forts`, `specifique_agence`) et saisissable dans l'onglet « Version anglaise » du back-office.
- Chaque langue a ses URL, ses balises `hreflang`, son titre, sa description et sa balise canonique ; le sélecteur FR/EN conserve la page et les filtres.
- Ajouter une langue : déclarer le code dans `SUPPORTED_LANGS` (`includes/config.php`), le segment d'URL dans `includes/routes.php` et créer `lang/xx.php`.

## Configuration à relire avant la mise en ligne

`includes/config.php` : nom, domaine de production (`SITE_URL`), e-mail, téléphone, numéro WhatsApp, Facebook, agences (adresses et téléphones d'après le site actuel — à vérifier), nombre de biens par page.

- **Hors du domaine `SITE_URL`**, toutes les pages sont automatiquement en `noindex` : une préproduction ne sera pas indexée.
- `robots.txt` contient l'adresse du plan du site pour `codecis.com` : adapter si besoin.
- Identité visuelle : le logo source est `assets/img/logo-codecis.png`. La palette principale est centralisée dans les variables de `assets/css/style.css` (`--brand-blue`, `--brand-green`, `--brand-lime`) ; les compléments sont dans `assets/css/site.css`.

## Biens

Ajout, modification, photos et import JSON : `/admin/` (voir ci-dessous). Nouveautés de la fiche JSON :

| Champ | Rôle |
|---|---|
| `prix_valeur` | Prix en FCFA : c'est lui qui est affiché (« 450 000 FCFA / mois ») et qui sert au filtre budget. `prix` n'est affiché que si `prix_valeur` est vide (ex. « Prix sur demande »). |
| `periode` | `mois`, `jour` ou `nuit` ; vide = par mois pour une location. |
| `meuble` | `true` pour les biens meublés (filtre « Meublé uniquement »). |
| `statut` | `À louer` / `Loué` → catalogue **Louer** ; `À vendre` / `Sous compromis` / `Vendu` → catalogue **Acheter**. |
| `i18n.en` | Version anglaise facultative. |

Types disponibles : Appartement, Studio, Villa, Maison, Loft, Terrain, Immeuble, Bureau, Boutique, Fonds de commerce, Commerce, Autre. Les photos importées par le back-office sont réduites à 1 800 px de large (qualité 82) si l'extension GD est disponible.

Les trois biens présents sont des **exemples de démonstration** (références `DEMO-…`) : à supprimer avant la mise en ligne.

## Formulaire de contact

`/contact` (aussi depuis chaque fiche, avec la référence du bien préremplie). Protections : jeton signé à durée limitée, champ piège invisible, délai minimal de remplissage, limite de 5 envois par heure et par connexion, validation côté serveur. Chaque message est **toujours enregistré** dans `private/messages.jsonl`, puis envoyé par e-mail à `AGENCY_EMAIL` avec accusé de réception au visiteur (selon ce que permet la fonction `mail()` de l'hébergeur — à tester, et à remplacer par un envoi SMTP si besoin). Le dossier `private/` doit être inscriptible par PHP et inaccessible depuis le web.

## SEO

Titre, description, canonical et `hreflang` par page ; aperçus de partage (Open Graph) ; données structurées schema.org (agence, annonce, fil d'Ariane, FAQ) ; `/sitemap.xml` généré avec les biens et leurs versions linguistiques ; redirections des anciennes URL ; pages filtrées en `noindex`, pagination, pages 404 utiles.

## Sécurité et mise en production

- **Apache** : les fichiers `.htaccess` fournis suffisent (URL propres, JSON bloqués, `private/` et `admin/.private/` fermés).
- **Nginx** : les `.htaccess` ne s'appliquent pas. Ajouter `try_files $uri $uri/ /router.php?$query_string;` et interdire l'accès web à `includes/`, `lang/`, `templates/`, `biens_data/`, `private/` et `admin/.private/`.
- Dossiers inscriptibles par PHP : `biens_data/`, `assets/biens/`, `private/`, `admin/.private/`.
- **Installation du back-office** : l'archive contient `admin/.private/setup-key.php` (code de première installation). Ouvrez `/admin/setup.php` dès le déploiement ; le fichier est supprimé une fois le compte créé. Ne laissez jamais le site en ligne sans avoir fait cette étape.
- Utiliser HTTPS ; augmenter `upload_max_filesize` et `post_max_size` de PHP si les photos de téléphone dépassent 2 à 8 Mo.

## Back-office `/admin/`

Tableau de bord, création et modification des fiches, import JSON, photos (import multiple, couverture, suppression), version anglaise, mise en avant, suppression d'une fiche avec sa galerie. Un seul compte pour l'instant.

## Reste à faire (phases suivantes)

1. Valider le rendu du logo et de la palette sur navigateurs réels ; remplacer `hero.webp` et les visuels de démonstration par les photographies définitives.
2. Textes validés par Codecis : pages Vendre / Gérer / Investir / À propos / FAQ (propositions fournies), **mentions légales et confidentialité (provisoires, `noindex`)**, relecture des traductions anglaises.
3. Récupérer les biens actuels et les URL de l'ancien site (liste de redirections).
4. Envoi d'e-mail fiable (SMTP) et consultation des messages dans le back-office.
5. Miniatures de photos (cartes du catalogue), carte de localisation par quartier, statistiques de fréquentation respectueuses de la vie privée.
6. Comptes séparés par agence (si retenu), version espagnole et affichage EUR/USD indicatif (décisions du client).
7. Tests sur navigateurs réels et mesure de performance.

## Correctifs complémentaires — WhatsApp et filtres du catalogue

- Les liens WhatsApp affichent désormais le pictogramme de marque en SVG inline, sans dépendance externe ; un bouton flottant circulaire est disponible sur toutes les pages et reste accessible au clavier.
- La conversion en minuscules gère maintenant les majuscules accentuées même sans extension PHP `mbstring`. Cela corrige notamment la reconnaissance du statut `À louer`, qui pouvait faire apparaître des biens en location dans la catégorie Achat.
- Tests de non-régression du catalogue : mode louer/acheter, ville (y compris casse accentuée), type, mobilier, budget maximum, recherche par mot-clé et ordre de prix. Les routes catalogue ont aussi été vérifiées sur le serveur PHP local.

## Vérifications déjà effectuées

Syntaxe PHP de tous les fichiers ; toutes les pages FR/EN répondent sans erreur ni avertissement PHP ; filtres, tri, pagination, redirections 301 et 404 ; dossiers sensibles refusés par le routeur de développement ; formulaire de contact (envoi valide, champ piège, envoi trop rapide, jeton falsifié, champs invalides) ; back-office de bout en bout (installation, connexion, création d'un bien avec champs anglais, « meublé », période du prix et photo réduite de 3 200 à 1 800 px). **Non vérifié** : le rendu visuel dans un navigateur, l'envoi réel d'e-mails et le comportement sous Apache/Nginx.
