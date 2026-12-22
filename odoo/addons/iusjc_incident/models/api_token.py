import hashlib
import secrets
from datetime import timedelta

from odoo import api, fields, models

TOKEN_TTL_DAYS = 30


def hash_token(raw: str) -> str:
    return hashlib.sha256(raw.encode()).hexdigest()


class IusjcApiToken(models.Model):
    """Jeton de session de l'application mobile.

    Seul le hachage SHA-256 est stocké : un jeton volé en base ne permet pas de se connecter.
    Un jeton désigne soit un étudiant (partner_id), soit un membre du personnel (user_id).
    """

    _name = "iusjc.api.token"
    _description = "Jeton d'API mobile"
    _order = "create_date desc"

    token_hash = fields.Char(required=True, index=True, readonly=True)
    role = fields.Selection(
        [("student", "Étudiant"), ("technician", "Technicien"), ("manager", "Responsable")],
        required=True,
        readonly=True,
    )
    partner_id = fields.Many2one("res.partner", required=True, ondelete="cascade", readonly=True)
    user_id = fields.Many2one("res.users", ondelete="cascade", readonly=True)
    expires_at = fields.Datetime(required=True, readonly=True)
    last_used_at = fields.Datetime(readonly=True)

    _sql_constraints = [("token_hash_unique", "unique(token_hash)", "Jeton déjà existant.")]

    @api.model
    def issue(self, role, partner, user=None):
        """Crée un jeton et renvoie sa valeur en clair (affichée une seule fois)."""
        raw = secrets.token_urlsafe(32)
        self.sudo().create(
            {
                "token_hash": hash_token(raw),
                "role": role,
                "partner_id": partner.id,
                "user_id": user.id if user else False,
                "expires_at": fields.Datetime.now() + timedelta(days=TOKEN_TTL_DAYS),
            }
        )
        return raw

    @api.model
    def resolve(self, raw):
        """Renvoie le jeton valide correspondant, ou un enregistrement vide."""
        if not raw:
            return self.browse()
        token = self.sudo().search([("token_hash", "=", hash_token(raw))], limit=1)
        if not token or token.expires_at < fields.Datetime.now():
            return self.browse()
        if token.user_id and not token.user_id.active:
            return self.browse()
        token.last_used_at = fields.Datetime.now()
        return token

    @api.autovacuum
    def _gc_expired_tokens(self):
        self.sudo().search([("expires_at", "<", fields.Datetime.now())]).unlink()
