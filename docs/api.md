# API REST (module iusjc_incident)

Préfixe : `/api/v1`. Authentification : `Authorization: Bearer <jeton>`.

| Méthode | Route | Rôles | Statut |
|---|---|---|---|
| GET | `/health` | public | ✅ |
| POST | `/auth/login` | public | à faire (19/12) |
| POST | `/auth/push-token` | tous | à faire |
| GET | `/rooms?updated_since=` | tous | à faire |
| GET | `/equipments?updated_since=` | tous | à faire |
| GET | `/incidents?updated_since=` | étudiant : les siens ; technicien : affectés ; responsable : tous | à faire |
| POST | `/incidents` | étudiant, responsable | à faire |
| PATCH | `/incidents/{id}/stage` | technicien, responsable | à faire |
| PATCH | `/incidents/{id}/assign` | responsable | à faire |
| POST | `/incidents/{id}/photos` | tous (selon accès) | à faire |
| GET | `/dashboard` | responsable | à faire |
