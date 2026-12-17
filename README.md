# SJI FIX

SJI FIX : application mobile de gestion des incidents et des interventions de la cité universitaire de l'IUSJC
(projet 4, INP3286 – Conception d'application mobile, L3 ISI).

L'application mobile sert d'interface terrain ; **Odoo Community (module Maintenance)** centralise les données.

## Structure du dépôt

| Dossier | Contenu |
|---|---|
| [`mobile/`](mobile/) | Application React Native (Expo SDK 58, Expo Router, TypeScript, architecture MVVM) |
| [`odoo/`](odoo/) | `docker-compose.yml` (Odoo 18 + PostgreSQL 16) et le module `iusjc_incident` |
| [`docs/`](docs/) | Architecture, modèle de données, API, synchronisation, feuille de route |

## Rôles

| Profil | Type dans Odoo | Actions |
|---|---|---|
| Étudiant | Contact (`res.partner`, `is_student`) | Déclarer un incident (photo, QR Code), suivre ses déclarations |
| Technicien | Utilisateur (`res.users`) | Consulter, accepter, traiter, résoudre les incidents affectés |
| Responsable | Utilisateur (`res.users`, gestionnaire Maintenance) | Affecter, clôturer, consulter les statistiques |

Workflow : **Nouveau → Affecté → En cours → Résolu → Clôturé**

## Démarrage

### Odoo
```bash
cd odoo
docker compose up -d
# http://localhost:8069 → créer une base, puis installer « IUSJC - Gestion des incidents »
```

### Mobile
```bash
cd mobile
npm install
npx expo start
```
L'URL de l'API se règle dans `mobile/app.json` (`extra.apiUrl`) ou à la compilation : `API_URL=https://... npx eas-cli build`.
Depuis l'émulateur Android, `http://10.0.2.2:8069` pointe vers l'Odoo local.

Les modules natifs (caméra, notifications) nécessitent un *development build* :
`npx eas-cli build --profile development --platform android`.

### Publication Play Store
- Package Android : `cm.iusjc.incidents` (**ne jamais le modifier** après le premier envoi).
- `npx eas-cli build --profile production --platform android` produit l'AAB (versionCode auto-incrémenté).
- Le premier AAB s'envoie à la main dans la Play Console (piste *Test fermé*), les suivants via `npx eas-cli submit`.
