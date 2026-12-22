{
    "name": "IUSJC - Gestion des incidents",
    "summary": "Incidents de la cité universitaire IUSJC, exposés à l'application mobile",
    "version": "18.0.1.0.0",
    "category": "Manufacturing/Maintenance",
    "license": "LGPL-3",
    "depends": ["maintenance", "contacts"],
    "data": [
        "security/ir.model.access.csv",
        "data/maintenance_stage_data.xml",
        "views/location_views.xml",
        "views/res_partner_views.xml",
    ],
    "demo": [
        "demo/demo_data.xml",
    ],
    "external_dependencies": {"python": ["passlib"]},
    "installable": True,
    "application": True,
}
