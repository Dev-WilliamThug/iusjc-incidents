# Architecture et choix techniques

## Vue d'ensemble

```
[App React Native / Expo]  ──HTTPS/JSON──>  [Odoo 18 Community + module iusjc_incident]
  View (src/app, écrans Expo Router)            maintenance.request / maintenance.equipment
  ViewModel (src/viewmodels, hooks)             iusjc.building / iusjc.floor / iusjc.room
  État global (src/stores, Zustand)             res.partner (étudiants)
  Repository (src/data/repositories)            Contrôleurs REST /api/v1/*
  API (src/data/api) + SQLite (src/data/db)     Push via l'API Expo
  Synchronisation (src/data/sync, outbox)
```

## Choix techniques

| Besoin | Choix | Raison |
|---|---|---|
| Mobile | React Native + Expo (SDK 58) | Une seule base de code, build et publication Play Store via EAS |
| Navigation | Expo Router | Routage par fichiers, groupes par rôle `(student)`, `(tech)`, `(manager)` |
| Architecture | MVVM | Écrans sans logique ; ViewModels testables ; Repositories isolent API et SQLite |
| Stockage local | expo-sqlite | Requêtes, filtres et file d'attente hors connexion |
| Session | expo-secure-store | Jeton stocké chiffré |
| QR Code | expo-camera | Scanner intégré |
| Photos | expo-image-picker | Caméra ou galerie |
| Push | expo-notifications + API Expo Push | Envoi depuis Odoo par un simple POST HTTP |
| Back-end | Odoo 18 Community, module Maintenance | Imposé par le sujet |
| Hébergement | Docker Compose sur VPS + HTTPS | Odoo doit être joignable par l'application publiée |

## Authentification

Les étudiants ne sont pas des utilisateurs internes Odoo : ce sont des contacts (`res.partner`).
Le module expose donc `POST /api/v1/auth/login`, qui :
- authentifie un étudiant par matricule + mot de passe (haché sur `res.partner`) ;
- authentifie un technicien ou un responsable par ses identifiants `res.users` ;
- renvoie un jeton et le rôle. Toutes les autres routes vérifient ce jeton et filtrent côté serveur.
