import uuid

from odoo import fields, models


class MaintenanceEquipment(models.Model):
    _inherit = "maintenance.equipment"

    room_id = fields.Many2one("iusjc.room", string="Chambre", index=True)
    qr_code = fields.Char(
        string="Code QR", copy=False, index=True,
        default=lambda self: f"IUSJC:EQ:{uuid.uuid4().hex[:10].upper()}",
    )

    _sql_constraints = [("iusjc_qr_code_unique", "unique(qr_code)", "Ce code QR existe déjà.")]
