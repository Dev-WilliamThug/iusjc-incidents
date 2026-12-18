# Formulaire « Sécurité des données » – réponses proposées

À relire avant de valider : c'est une déclaration faite en votre nom auprès de Google.

## Collecte et sécurité
| Question | Réponse |
|---|---|
| L'appli collecte-t-elle ou partage-t-elle des types de données utilisateur obligatoires ? | **Oui** |
| Toutes les données collectées sont-elles chiffrées en transit ? | **Oui** (HTTPS vers le serveur Odoo, dès que l'API est en ligne) |
| Méthodes de connexion | **Nom d'utilisateur et mot de passe** ; comptes fournis par l'établissement, les utilisateurs ne peuvent pas en créer |
| Les utilisateurs peuvent-ils demander la suppression de leurs données ? | **Oui**, auprès du responsable de la cité ou par e-mail (cf. politique de confidentialité) |

## Types de données
Aucune donnée n'est **partagée** avec des tiers (Expo et Firebase n'agissent que comme prestataires d'envoi des notifications, ce que Google ne compte pas comme un partage).
Aucune donnée n'est traitée de façon éphémère.

| Catégorie Google | Type | Collectée | Obligatoire ? | Finalité |
|---|---|---|---|---|
| Informations personnelles | Nom | Oui | Obligatoire | Fonctionnement de l'appli, gestion du compte |
| Informations personnelles | ID utilisateur (matricule) | Oui | Obligatoire | Fonctionnement de l'appli, gestion du compte |
| Photos et vidéos | Photos | Oui | Facultative | Fonctionnement de l'appli |
| Activité dans l'appli | Autres contenus générés par l'utilisateur (description, commentaires d'incident) | Oui | Obligatoire | Fonctionnement de l'appli |
| Identifiants de l'appareil ou autres | Jeton de notification | Oui | Facultative | Fonctionnement de l'appli (notifications) |

Non collectés : position, informations financières, contacts, messages, audio, fichiers, agenda, santé, historique web, données de diagnostic ou d'analyse, publicité.
