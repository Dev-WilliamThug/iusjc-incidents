import json

from odoo import http
from odoo.http import request

API = "/api/v1"


def _json(data, status=200):
    return request.make_response(
        json.dumps(data, default=str),
        headers=[("Content-Type", "application/json")],
        status=status,
    )


class IusjcIncidentApi(http.Controller):
    """API REST consommée par l'application mobile.

    Toutes les routes (sauf /health et /auth/login) devront vérifier le jeton Bearer
    et filtrer les données selon le rôle (étudiant / technicien / responsable).
    """

    @http.route(f"{API}/health", type="http", auth="none", methods=["GET"], csrf=False)
    def health(self):
        return _json({"status": "ok"})

    @http.route(f"{API}/auth/login", type="http", auth="none", methods=["POST"], csrf=False)
    def login(self):
        # TODO (19/12) : authentifier un étudiant (res.partner : matricule + mot de passe haché)
        # ou un membre du personnel (res.users), puis renvoyer {token, user: {id, name, role, partnerId}}.
        return _json({"error": "Non implémenté"}, status=501)
