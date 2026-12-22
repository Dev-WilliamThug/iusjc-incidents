import functools
import json
import logging

from odoo import fields, http, release
from odoo.exceptions import AccessDenied
from odoo.http import request

_logger = logging.getLogger(__name__)

API = "/api/v1"

# Correspondance entre les étapes Odoo (xmlid) et les codes utilisés par le mobile.
STAGE_CODES = {
    "iusjc_incident.stage_new": "new",
    "iusjc_incident.stage_assigned": "assigned",
    "iusjc_incident.stage_in_progress": "in_progress",
    "iusjc_incident.stage_resolved": "resolved",
    "iusjc_incident.stage_closed": "closed",
}


# --------------------------------------------------------------------------- utilitaires


def _json(data, status=200):
    return request.make_response(
        json.dumps(data, default=str),
        headers=[("Content-Type", "application/json"), ("Cache-Control", "no-store")],
        status=status,
    )


def _error(message, status):
    return _json({"error": message}, status=status)


def _body():
    try:
        return json.loads(request.httprequest.get_data(as_text=True) or "{}")
    except ValueError:
        return None


def _bearer():
    header = request.httprequest.headers.get("Authorization", "")
    scheme, _, value = header.partition(" ")
    return value.strip() if scheme.lower() == "bearer" else ""


def authenticated(func):
    """Vérifie le jeton Bearer et passe le jeton résolu à la route (argument `token`)."""

    @functools.wraps(func)
    def wrapper(self, *args, **kwargs):
        token = request.env["iusjc.api.token"].sudo().resolve(_bearer())
        if not token:
            return _error("Session expirée ou invalide.", 401)
        return func(self, *args, token=token, **kwargs)

    return wrapper


def _staff_role(user):
    if user.has_group("maintenance.group_equipment_manager"):
        return "manager"
    if user.has_group("base.group_user"):
        return "technician"
    return None


def _check_user_password(user, login, password):
    """Vérifie le mot de passe d'un utilisateur Odoo sans ouvrir de session web."""
    try:
        if release.version_info[0] >= 18:
            credential = {"login": login, "password": password, "type": "password"}
            user.with_user(user)._check_credentials(credential, {"interactive": False})
        else:
            user.with_user(user)._check_credentials(password, {"interactive": False})
        return True
    except AccessDenied:
        return False


def _user_payload(token):
    partner = token.partner_id.sudo()
    return {
        "id": token.user_id.id if token.user_id else partner.id,
        "name": partner.name,
        "role": token.role,
        "partnerId": partner.id,
        "roomId": partner.room_id.id or None,
    }


def _stage_code(stage):
    xmlid = stage.get_external_id().get(stage.id) if stage else None
    return STAGE_CODES.get(xmlid, "new")


def _incident_payload(req):
    return {
        "id": req.id,
        "clientUuid": req.client_uuid,
        "name": req.name,
        "description": req.description or "",
        "roomId": req.room_id.id or None,
        "roomName": req.room_id.name or None,
        "equipmentId": req.equipment_id.id or None,
        "equipmentName": req.equipment_id.name or None,
        "category": req.incident_category,
        "priority": req.priority,
        "stage": _stage_code(req.stage_id),
        "technicianId": req.user_id.id or None,
        "technicianName": req.user_id.name or None,
        "reporterPartnerId": req.reporter_partner_id.id or None,
        "createdAt": req.create_date,
        "updatedAt": req.write_date,
    }


def incident_domain(token):
    """Règle d'accès : chacun ne voit que ce que son rôle autorise (appliquée côté serveur)."""
    if token.role == "student":
        return [("reporter_partner_id", "=", token.partner_id.id)]
    if token.role == "technician":
        return [("user_id", "=", token.user_id.id)]
    return []


def _updated_since_domain():
    since = request.httprequest.args.get("updated_since")
    if not since:
        return []
    try:
        return [("write_date", ">", fields.Datetime.to_datetime(since.replace("T", " ")[:19]))]
    except ValueError:
        return []


# --------------------------------------------------------------------------- routes


class IusjcIncidentApi(http.Controller):
    """API REST consommée par l'application mobile SJI FIX."""

    @http.route(f"{API}/health", type="http", auth="none", methods=["GET"], csrf=False)
    def health(self):
        return _json({"status": "ok"})

    # ---- authentification

    @http.route(f"{API}/auth/login", type="http", auth="public", methods=["POST"], csrf=False)
    def login(self):
        body = _body()
        if body is None:
            return _error("Requête invalide.", 400)
        login = (body.get("login") or "").strip()
        password = body.get("password") or ""
        if not login or not password:
            return _error("Identifiant et mot de passe requis.", 400)

        env = request.env
        tokens = env["iusjc.api.token"].sudo()

        # 1. Étudiant : contact Odoo identifié par son matricule.
        student = env["res.partner"]._iusjc_find_student(login)
        if student and student._iusjc_check_mobile_password(password):
            token = tokens.issue("student", student)
            return _json({"token": token, "user": _user_payload(tokens.resolve(token))})

        # 2. Personnel : utilisateur Odoo (technicien ou responsable).
        user = env["res.users"].sudo().search([("login", "=ilike", login)], limit=1)
        if user and _check_user_password(user, user.login, password):
            role = _staff_role(user)
            if not role:
                return _error("Ce compte n'a pas accès à l'application.", 403)
            token = tokens.issue(role, user.partner_id, user)
            return _json({"token": token, "user": _user_payload(tokens.resolve(token))})

        _logger.info("SJI FIX : échec de connexion pour %s", login)
        return _error("Identifiant ou mot de passe incorrect.", 401)

    @http.route(f"{API}/auth/me", type="http", auth="public", methods=["GET"], csrf=False)
    @authenticated
    def me(self, token):
        return _json({"user": _user_payload(token)})

    @http.route(f"{API}/auth/logout", type="http", auth="public", methods=["POST"], csrf=False)
    @authenticated
    def logout(self, token):
        token.sudo().unlink()
        return _json({"ok": True})

    @http.route(f"{API}/auth/push-token", type="http", auth="public", methods=["POST"], csrf=False)
    @authenticated
    def push_token(self, token):
        body = _body() or {}
        token.partner_id.sudo().push_token = (body.get("push_token") or "").strip() or False
        return _json({"ok": True})

    # ---- référentiel (tous les rôles connectés)

    @http.route(f"{API}/rooms", type="http", auth="public", methods=["GET"], csrf=False)
    @authenticated
    def rooms(self, token):
        rooms = request.env["iusjc.room"].sudo().search(_updated_since_domain())
        return _json(
            {
                "items": [
                    {
                        "id": r.id,
                        "name": r.name,
                        "floor": r.floor_id.number,
                        "building": r.building_id.name,
                        "qrCode": r.qr_code,
                    }
                    for r in rooms
                ]
            }
        )

    @http.route(f"{API}/equipments", type="http", auth="public", methods=["GET"], csrf=False)
    @authenticated
    def equipments(self, token):
        domain = [("room_id", "!=", False)] + _updated_since_domain()
        items = request.env["maintenance.equipment"].sudo().search(domain)
        return _json(
            {
                "items": [
                    {
                        "id": e.id,
                        "name": e.name,
                        "roomId": e.room_id.id,
                        "category": e.category_id.name or "",
                        "qrCode": e.qr_code,
                    }
                    for e in items
                ]
            }
        )

    # ---- incidents (filtrés par rôle)

    @http.route(f"{API}/incidents", type="http", auth="public", methods=["GET"], csrf=False)
    @authenticated
    def incidents(self, token):
        domain = incident_domain(token) + _updated_since_domain()
        reqs = request.env["maintenance.request"].sudo().search(domain, order="create_date desc")
        return _json({"items": [_incident_payload(r) for r in reqs]})

    @http.route(
        f"{API}/incidents/<int:incident_id>", type="http", auth="public", methods=["GET"], csrf=False
    )
    @authenticated
    def incident(self, incident_id, token):
        domain = [("id", "=", incident_id)] + incident_domain(token)
        req = request.env["maintenance.request"].sudo().search(domain, limit=1)
        if not req:
            # Même réponse qu'un incident inexistant : on ne révèle pas ceux des autres.
            return _error("Incident introuvable.", 404)
        return _json({"item": _incident_payload(req)})
