# API REST (module iusjc_incident)

Préfixe : `/api/v1`. Authentification : `Authorization: Bearer <jeton>` (jeton renvoyé par `/auth/login`,
valable 30 jours, stocké haché côté serveur). Réponses en JSON ; erreurs : `{"error": "message"}`.

| Méthode | Route | Rôles | Statut |
|---|---|---|---|
| GET | `/health` | public | ✅ |
| POST | `/auth/login` | public — `{login, password}` → `{token, user}` | ✅ (à tester) |
| GET | `/auth/me` | tous | ✅ (à tester) |
| POST | `/auth/logout` | tous (révoque le jeton) | ✅ (à tester) |
| POST | `/auth/push-token` | tous — `{push_token}` | ✅ (à tester) |
| GET | `/rooms?updated_since=` | tous | ✅ (à tester) |
| GET | `/equipments?updated_since=` | tous | ✅ (à tester) |
| GET | `/incidents?updated_since=` | étudiant : les siens ; technicien : affectés ; responsable : tous | ✅ (à tester) |
| GET | `/incidents/{id}` | idem (404 si hors périmètre) | ✅ (à tester) |
| POST | `/incidents` | étudiant, responsable | à faire (20/12) |
| PATCH | `/incidents/{id}/stage` | technicien, responsable | à faire (21/12) |
| PATCH | `/incidents/{id}/assign` | responsable | à faire (21/12) |
| POST | `/incidents/{id}/photos` | tous (selon accès) | à faire (20/12) |
| GET | `/dashboard` | responsable | à faire (23/12) |

## Connexion
- **Étudiant** : `login` = matricule, `password` = mot de passe défini par le responsable dans Odoo
  (*Maintenance → Configuration → Cité universitaire → Étudiants résidents*, onglet « Application SJI FIX »).
- **Technicien / responsable** : identifiants de leur compte utilisateur Odoo. Le rôle « responsable »
  correspond au groupe *Maintenance / Gestionnaire d'équipement*.

`user` renvoyé : `{id, name, role: "student"|"technician"|"manager", partnerId, roomId}`.

## Comptes de démonstration (base créée avec les données de démo)
| Rôle | Identifiant | Mot de passe |
|---|---|---|
| Étudiant | `SJI2026001` (Jordan, B-204) | `demo1234` |
| Étudiant | `SJI2026002` (Awa, B-104) | `demo1234` |
| Technicien | `tech` | `demo1234` |
| Responsable | `responsable` | `demo1234` |
