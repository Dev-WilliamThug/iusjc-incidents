from passlib.context import CryptContext

from odoo import api, fields, models
from odoo.exceptions import ValidationError

# Même schéma de hachage que les mots de passe des utilisateurs Odoo.
_crypt = CryptContext(schemes=["pbkdf2_sha512"], deprecated="auto")

MIN_PASSWORD_LENGTH = 6


class ResPartner(models.Model):
    _inherit = "res.partner"

    is_student = fields.Boolean(string="Étudiant résident")
    matricule = fields.Char(index=True, copy=False)
    room_id = fields.Many2one("iusjc.room", string="Chambre")
    mobile_password_hash = fields.Char(groups="base.group_system", copy=False)
    mobile_password = fields.Char(
        string="Mot de passe de l'application",
        compute="_compute_mobile_password",
        inverse="_inverse_mobile_password",
        groups="maintenance.group_equipment_manager",
        help="Saisissez un mot de passe pour (ré)initialiser l'accès de l'étudiant à l'application mobile. "
        "Il est stocké haché et n'est jamais réaffiché.",
    )
    has_mobile_access = fields.Boolean(
        string="Accès application", compute="_compute_has_mobile_access", compute_sudo=True
    )
    push_token = fields.Char(groups="base.group_system", copy=False)

    _sql_constraints = [("matricule_unique", "unique(matricule)", "Ce matricule existe déjà.")]

    def _compute_mobile_password(self):
        for partner in self:
            partner.mobile_password = False

    def _inverse_mobile_password(self):
        for partner in self:
            if not partner.mobile_password:
                continue
            if len(partner.mobile_password) < MIN_PASSWORD_LENGTH:
                raise ValidationError(
                    f"Le mot de passe doit contenir au moins {MIN_PASSWORD_LENGTH} caractères."
                )
            partner.sudo().mobile_password_hash = _crypt.hash(partner.mobile_password)
            # Un nouveau mot de passe invalide les sessions mobiles existantes.
            self.env["iusjc.api.token"].sudo().search([("partner_id", "=", partner.id)]).unlink()

    @api.depends("mobile_password_hash")
    def _compute_has_mobile_access(self):
        for partner in self:
            partner.has_mobile_access = bool(partner.mobile_password_hash)

    @api.model
    def _iusjc_find_student(self, matricule):
        if not matricule:
            return self.browse()
        return self.sudo().search(
            [("is_student", "=", True), ("matricule", "=ilike", matricule.strip())], limit=1
        )

    def _iusjc_check_mobile_password(self, password):
        self.ensure_one()
        stored = self.sudo().mobile_password_hash
        if not stored or not password:
            return False
        valid, new_hash = _crypt.verify_and_update(password, stored)
        if valid and new_hash:
            self.sudo().mobile_password_hash = new_hash
        return valid
