# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

SJI FIX : application mobile de gestion des incidents de la cité universitaire de l'IUSJC (projet INP3286, L3 ISI). Le dépôt est en français (code commenté, docs, commits) : rester dans cette langue.

Deux parties indépendantes :
- `mobile/` : application Expo SDK 58 / React Native / Expo Router / TypeScript.
- `odoo/` : Odoo 18 Community + PostgreSQL 16 (Docker) et le module `addons/iusjc_incident` (dépend de `maintenance` et `contacts`, nécessite `passlib`).
- `docs/` : architecture, modèle de données, API REST (`api.md`), synchronisation, feuille de route, éléments Play Store.

## Commandes

Mobile (depuis `mobile/`) :
```bash
npm install
npx expo start            # serveur de dev (a / i / w pour Android / iOS / web)
npm run typecheck         # tsc --noEmit
npm run lint              # expo lint
npx expo install <pkg>    # toujours à la place de npm add (versions compatibles SDK)
npx expo-doctor
```
Lancer lint et typecheck avant de conclure une tâche. Il n'y a pas de tests automatisés (ni mobile, ni Odoo).

Odoo (depuis `odoo/`) : `docker compose up -d`, puis http://localhost:8069 → créer une base et installer « IUSJC - Gestion des incidents ». Après modification du module : mise à jour du module depuis Odoo (ou `-u iusjc_incident`). Les données de démo sont dans `demo/demo_data.xml`.

Build / publication : `npx eas-cli build --profile production --platform android` (AAB). Caméra et notifications exigent un *development build* (`--profile development`), pas Expo Go.

## Pièges importants

- `mobile/AGENTS.md` : les API Expo changent à chaque SDK ; vérifier la doc versionnée (`https://docs.expo.dev/versions/v58.0.0/`) avant de toucher à une API Expo/EAS. Ne jamais créer ni éditer `ios/` ou `android/` (génération native continue : tout passe par `app.json` / `app.config.js`).
- Le package Android `cm.sji.fix` ne doit jamais changer.
- `app.config.js` est volontairement en JavaScript (eas-cli ne charge pas un `app.config.ts`) ; il surcharge `extra.apiUrl` via la variable `API_URL`. Depuis l'émulateur Android, l'Odoo local est `http://10.0.2.2:8069`.

## Architecture mobile (MVVM)

- **View** : `src/app/` (routes Expo Router, uniquement de l'affichage). Groupes par rôle : `(auth)`, `(student)`, `(tech)`, `(manager)`, chacun avec son `_layout.tsx` qui garde l'accès selon le rôle. `src/app/index.tsx` redirige selon la session.
- **ViewModel** : `src/viewmodels/use*ViewModel.ts`, hooks portant la logique de chaque écran.
- **État global** : Zustand dans `src/stores/` (`auth.store`, `incidents.store`) ; session persistée via `services/secureStorage` (expo-secure-store).
- **Backend abstrait** : `src/data/backend/types.ts` définit l'interface `Backend` ; `index.ts` choisit l'implémentation d'après `extra.backend` dans `app.json`. Seule `demoBackend` existe (données locales sur le téléphone, comptes `SJI2026001`, `tech`, `responsable`, mot de passe `demo1234`) ; Odoo / Firebase / Supabase seraient de nouvelles implémentations de l'interface, sans toucher aux écrans. Le filtrage par rôle doit être appliqué par le backend, pas seulement par l'app.
- **Hors ligne** : `src/data/db` (SQLite) et `src/data/sync/outbox.ts` (file d'attente) ; `flush()` reste à écrire. `src/data/repositories/` est encore vide.
- Modèles et libellés : `src/models/` ; thème : `src/theme/`.

## Architecture Odoo

- Modèles : `iusjc.building` / `floor` / `room` (`models/location.py`), extensions de `maintenance.request` (incident, workflow Nouveau → Affecté → En cours → Résolu → Clôturé, étapes dans `data/maintenance_stage_data.xml`), `maintenance.equipment`, `res.partner` (étudiants : matricule, mot de passe haché) et `api_token.py` (jetons d'API).
- `controllers/api.py` expose l'API REST JSON sous `/api/v1/*` (login, me, logout, push-token, rooms, equipments, incidents). Les routes sont `auth="public"` : l'authentification est faite à la main par un décorateur qui vérifie le jeton Bearer et filtre les données selon le rôle. Les étudiants sont des `res.partner`, techniciens et responsables des `res.users`. Contrat détaillé dans `docs/api.md` : le mettre à jour avec toute modification des routes.
- Tout nouveau fichier de données/vue/modèle doit être ajouté à `__manifest__.py` / `models/__init__.py`, et tout nouveau modèle à `security/ir.model.access.csv`.
