# CODECIS Immobilier — Plateforme Web

Refonte multi-pages de la plateforme immobilière de **CODECIS SARL** (Yaoundé, Douala, Kribi).

## Architecture

- **Routes publiques** : `/`, `/biens`, `/biens/:slug`, `/services`, `/investir`, `/confier-mon-bien`, `/agence`, `/actualites`, `/actualites/:slug`, `/contact`, `/favoris`, `/comparer`, `/mentions-legales`, `/confidentialite`, `/cgu`.
- **Administration** : `/admin` (mode démonstration local tant que Supabase n’est pas connecté).
- **Animations** : GSAP (`ScrollTrigger`, `Flip`) avec `gsap.context()`, `gsap.matchMedia()` et respect de `prefers-reduced-motion`.
- **3D** : Maquette architecturale générique Three.js chargée en différé (`React.lazy`), pause automatique hors écran (`IntersectionObserver`), garde software WebGL.
- **i18n** : Français (défaut), Anglais, Espagnol (`/src/i18n/`).
- **Backend cible** : Migrations SQL Supabase + RLS dans `/supabase/migrations/0001_initial_schema.sql`.

## Choix techniques notables

- **Three.js natif** plutôt que `@react-three/fiber` afin de garantir une compatibilité totale avec React 19 / Three 0.188 / Vite 8, une compilation instantanée et un contrôle strict du cycle de rendu WebGL.
- **Mode démonstration transparent** : sans `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`, les données de session sont stockées en `localStorage` et aucune fausse confirmation d’e-mail serveur n’est affichée.

## Démarrage

```bash
npm install
npm run lint
npm run build
```
