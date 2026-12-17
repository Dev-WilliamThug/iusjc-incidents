from odoo import fields, models


class ResPartner(models.Model):
    _inherit = "res.partner"

    is_student = fields.Boolean(string="Étudiant résident")
    matricule = fields.Char(index=True, copy=False)
    room_id = fields.Many2one("iusjc.room", string="Chambre")
    mobile_password_hash = fields.Char(groups="base.group_system", copy=False)
    push_token = fields.Char(groups="base.group_system", copy=False)

    _sql_constraints = [("matricule_unique", "unique(matricule)", "Ce matricule existe déjà.")]
