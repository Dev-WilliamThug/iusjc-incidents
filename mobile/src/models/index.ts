// Modèles métier de SJI FIX, indépendants du backend (Firebase, Supabase ou Odoo).

export type Role = 'student' | 'technician' | 'manager';

/** Workflow imposé par le sujet : Nouveau → Affecté → En cours → Résolu → Clôturé. */
export type IncidentStage = 'new' | 'assigned' | 'in_progress' | 'resolved' | 'closed';

/** 0 = faible, 1 = moyenne, 2 = élevée, 3 = urgente. */
export type Priority = '0' | '1' | '2' | '3';

export type IncidentCategory = 'plumbing' | 'electricity' | 'furniture' | 'ventilation' | 'reseau' | 'other';

export interface User {
  id: number;
  name: string;
  role: Role;
  partnerId: number;
  roomId: number | null; // chambre de l'étudiant (null pour le personnel)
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
  technicianId: number | null;
  technicianName: string | null;
  reporterPartnerId: number;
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
