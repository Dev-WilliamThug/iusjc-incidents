import uuid

from odoo import fields, models


class IusjcBuilding(models.Model):
    _name = "iusjc.building"
    _description = "Bâtiment de la cité universitaire"

    name = fields.Char(required=True)
    floor_ids = fields.One2many("iusjc.floor", "building_id", string="Étages")


class IusjcFloor(models.Model):
    _name = "iusjc.floor"
    _description = "Étage"
    _order = "building_id, number"

    name = fields.Char(required=True)
    number = fields.Integer(required=True)
    building_id = fields.Many2one("iusjc.building", required=True, ondelete="cascade")
    room_ids = fields.One2many("iusjc.room", "floor_id", string="Chambres")


class IusjcRoom(models.Model):
    _name = "iusjc.room"
    _description = "Chambre"
    _order = "floor_id, name"

    name = fields.Char(required=True)
    floor_id = fields.Many2one("iusjc.floor", required=True, ondelete="cascade")
    building_id = fields.Many2one(related="floor_id.building_id", store=True)
    qr_code = fields.Char(
        string="Code QR", required=True, copy=False, index=True,
        default=lambda self: f"IUSJC:ROOM:{uuid.uuid4().hex[:10].upper()}",
    )
    equipment_ids = fields.One2many("maintenance.equipment", "room_id", string="Équipements")
    occupant_ids = fields.One2many("res.partner", "room_id", string="Occupants")

    _sql_constraints = [("qr_code_unique", "unique(qr_code)", "Ce code QR existe déjà.")]
