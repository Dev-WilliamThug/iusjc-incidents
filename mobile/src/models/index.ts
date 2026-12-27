// Modèles métier de SJI FIX, indépendants du backend (Firebase, Supabase ou Odoo).

export type Role = 'student' | 'technician' | 'manager';

/** Workflow imposé par le sujet : Nouveau → Affecté → En cours → Résolu → Clôturé. */
export type IncidentStage = 'new' | 'assigned' | 'in_progress' | 'resolved' | 'closed';

/** 0 = faible, 1 = moyenne, 2 = élevée, 3 = urgente. */
export type Priority = '0' | '1' | '2' | '3';

export type IncidentCategory = 'plumbing' | 'electricity' | 'furniture' | 'ventilation' | 'reseau' | 'other';

export interface User {
  id: string;
  name: string;
  role: Role;
  partnerId: string;
  roomId: number | null; // chambre de l'étudiant (null pour le personnel)
}

/** Étudiant résident, tel que le voit le responsable dans la gestion des comptes. */
export interface Student {
  id: string; // identifiant du compte
  name: string;
  matricule: string;
  roomId: number | null;
  roomName: string | null;
  active: boolean;
}

/** Technicien de maintenance, avec sa charge de travail actuelle. */
export interface Technician {
  id: string;
  name: string;
  /** Incidents affectés et non résolus. */
  openCount: number;
}

export interface Room {
  id: number;
  name: string;
  floor: number;
  building: string;
  qrCode: string;
}

export interface Equipment {
  id: number;
  name: string;
  roomId: number;
  category: string;
  qrCode: string;
}

export interface Incident {
  id: number | null; // null tant que l'incident n'est pas synchronisé
  clientUuid: string; // identifiant généré sur le téléphone (anti-doublon)
  reference: string; // ex. INC-0248
  name: string;
  description: string;
  roomId: number;
  roomName: string;
  equipmentId: number | null;
  equipmentName: string | null;
  category: IncidentCategory;
  priority: Priority;
  stage: IncidentStage;
  technicianId: string | null;
  technicianName: string | null;
  reporterPartnerId: string;
  photos: string[]; // URI locales ou URL distantes
  createdAt: string; // ISO 8601
  updatedAt: string;
  syncStatus: 'synced' | 'pending' | 'conflict';
}

/** Données saisies dans le formulaire « Nouvel incident ». */
export interface NewIncident {
  name: string;
  description: string;
  roomId: number;
  equipmentId: number | null;
  category: IncidentCategory;
  priority: Priority;
  photos: string[];
}
