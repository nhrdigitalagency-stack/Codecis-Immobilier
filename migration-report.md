# Rapport de migration — CODECIS Immobilier

**Source de référence :** https://codecis.com/  
**Statut :** Base initiale structurée en mode démonstration (aucune donnée inventée).

## 1. Informations institutionnelles intégrées et vérifiées

- Raison sociale : CODECIS SARL (nom commercial : CODECIS Immobilier)
- Historique : 2001 (création), 2004 (agrément d’État & fondation de l’ANAIC), 2018 (sélection par le Crédit Foncier du Cameroun), 2021 (SARL), 2022 (agence de Douala)
- Agrément : Décision N° 000052/Z.1.1/MINUH/H230 du 19 mars 2004 · Carte professionnelle N° 0007A
- RCCM : R.C/YAO/2021/B/1698 · NUI : M09216423805A · B.P. 4735 Yaoundé
- Contacts officiels : +237 675 19 52 03 / +237 698 38 82 04 / +237 699 95 79 64 / +237 222 22 10 98 / +237 656 24 83 65 (Douala) · info@codecis.com · codecis@yahoo.fr

## 2. Biens immobiliers de la base initiale (11 fiches)

Les champs non confirmés sur les fiches originales (`surface`, `bedrooms`, `bathrooms`, `billingPeriod`, `photos d’origine`) sont volontairement laissés à `null` ou `a_confirmer`.

| Réf. | Bien | Ville / Quartier | Transaction | Prix (FCFA) | Action requise |
|---|---|---|---|---:|---|
| COD-KBI-001 | Villa meublée | Kribi (à confirmer) | Vente | 165 000 000 | Importer photos originales & surface |
| COD-YDE-002 | Immeuble | Abang | Vente | 275 000 000 | Vérifier ville/quartier exact & photos |
| COD-YDE-003 | Résidence de type ministre | Yaoundé / Cité Verte | Location | 1 200 000 | Confirmer périodicité & photos |
| COD-YDE-004 | Immeuble R+3 | Yaoundé / Awae | Vente | 250 000 000 | Importer plans & photos |
| COD-YDE-005 | Immeuble moderne R+1 | Yaoundé / Ahala | Vente | 90 000 000 | Importer photos originales |
| COD-YDE-006 | Villa | Yaoundé / Bastos | Vente | 325 000 000 | Remplacer illustration par photo réelle |
| COD-KBI-007 | Campement équipé | Kribi | Location | 70 000 | Confirmer tarif (nuitée/séjour) |
| COD-YDE-008 | Appartement T3 | Yaoundé / Odza Messamendogo | Location | 120 000 | Confirmer périodicité & surface |
| COD-LOC-009 | Studio meublé | À confirmer | Location | 15 000 | Confirmer ville, quartier & durée |
| COD-YDE-010 | Appartement meublé | Yaoundé / Mfandena, Omnisports | Location | 40 000 | Confirmer périodicité & capacités |
| COD-YDE-011 | Résidence de type ambassadeur | Yaoundé / Bastos | Location | 7 000 000 | Confirmer périodicité & dossier |

## 3. Éléments à valider avant mise en production

1. Importation des photographies authentiques de `codecis.com` (via CSV/JSON dans `/admin` ou Supabase Storage).
2. Relecture juridique des articles marqués `a_valider`.
3. Confirmation de la disponibilité actuelle du service de location automobile.
4. Connexion Supabase (Auth, PostgreSQL, Storage, RLS) et service d’e-mail transactionnel (Resend) via variables d’environnement.
5. Vérification des URL exactes de l’ancien site WordPress pour établir la table de redirections 301.
