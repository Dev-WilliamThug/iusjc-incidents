from odoo import fields, models


class MaintenanceRequest(models.Model):
    _inherit = "maintenance.request"

    room_id = fields.Many2one("iusjc.room", string="Chambre", index=True)
    reporter_partner_id = fields.Many2one(
        "res.partner", string="Déclaré par", index=True,
        help="Étudiant (contact) ayant déclaré l'incident depuis l'application mobile.",
    )
    incident_category = fields.Selection(
        [
            ("electricity", "Électricité / éclairage"),
            ("plumbing", "Plomberie"),
            ("furniture", "Mobilier"),
            ("ventilation", "Ventilation"),
            ("other", "Autre"),
        ],
        string="Catégorie d'incident", default="other",
    )
    client_uuid = fields.Char(
        copy=False, index=True,
        help="Identifiant généré par le mobile : évite les doublons lors de la synchronisation.",
    )
    resolved_date = fields.Datetime(string="Date de résolution", readonly=True)

    _sql_constraints = [
        ("client_uuid_unique", "unique(client_uuid)", "Cet incident a déjà été synchronisé."),
    ]

    # TODO (23/12) : surcharger write() pour envoyer les notifications Push
    # (Affecté -> technicien, Résolu -> étudiant) via l'API Expo Push.
