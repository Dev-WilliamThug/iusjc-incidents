// Modèles métier (miroir des modèles Odoo exposés par le module iusjc_incident)

export type Role = 'student' | 'technician' | 'manager';

export type IncidentStage = 'new' | 'assigned' | 'in_progress' | 'resolved' | 'closed';

export type Priority = '0' | '1' | '2' | '3'; // valeurs de maintenance.request.priority

export interface User {
  id: number;
  name: string;
  role: Role;
  partnerId: number;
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
  name: string;
  description: string;
  roomId: number;
  equipmentId: number | null;
  category: string;
  priority: Priority;
  stage: IncidentStage;
  technicianId: number | null;
  reporterPartnerId: number;
  createdAt: string;
  updatedAt: string;
  syncStatus: 'synced' | 'pending' | 'conflict';
}
