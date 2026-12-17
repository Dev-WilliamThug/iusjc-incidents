# Mode hors connexion et synchronisation

1. **Lecture** : les écrans lisent toujours la base SQLite locale (chambres, équipements, incidents).
2. **Écriture** : chaque action (création, changement d'étape, photo, commentaire) est appliquée localement
   puis ajoutée à la table `outbox`.
3. **Envoi** : au retour du réseau (NetInfo) ou au lancement, l'outbox est vidée dans l'ordre.
   Une opération acceptée est supprimée ; un échec incrémente `attempts`.
4. **Anti-doublon** : chaque incident créé hors ligne porte un `client_uuid` unique côté Odoo.
5. **Réception** : le mobile demande les changements depuis la dernière synchro (`updated_since`).
6. **Conflits** : Odoo fait foi pour l'étape et l'affectation ; l'incident local est marqué `conflict`
   et l'utilisateur est prévenu.
7. L'interface affiche la date de dernière synchronisation et le nombre d'opérations en attente.
