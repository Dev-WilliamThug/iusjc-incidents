# Modèle de données (Odoo)

| Modèle | Champs principaux | Rôle |
|---|---|---|
| `iusjc.building` | name, floor_ids | Bâtiment |
| `iusjc.floor` | name, number, building_id, room_ids | Étage (3 étages) |
| `iusjc.room` | name, floor_id, building_id, qr_code, equipment_ids, occupant_ids | Chambre |
| `maintenance.equipment` (étendu) | + room_id, qr_code | Équipement (lit, table, ventilateur…) |
| `maintenance.request` (étendu) | + room_id, reporter_partner_id, incident_category, client_uuid, resolved_date | Incident |
| `maintenance.stage` | Nouveau, Affecté, En cours, Résolu, Clôturé | Workflow |
| `res.partner` (étendu) | + is_student, matricule, room_id, mobile_password_hash, push_token | Étudiant |
| `res.users` | (standard) | Technicien, responsable |

Champs standards réutilisés sur `maintenance.request` : `name`, `description`, `priority`, `stage_id`,
`user_id` (technicien), `equipment_id`, `request_date`, `close_date`. Photos : `ir.attachment` ; commentaires : chatter.

Format des QR Codes : `IUSJC:ROOM:<code>` et `IUSJC:EQ:<code>`.
