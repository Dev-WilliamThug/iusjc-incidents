import type { Equipment, Incident, IncidentStage, NewIncident, Room, Student, Technician, User } from '../../models';

export interface Session {
  token: string;
  user: User;
}

/**
 * Contrat entre l'application et le backend.
 *
 * Les écrans et les ViewModels ne parlent qu'à cette interface. Pour passer à Firebase,
 * Supabase ou Odoo, il suffit d'écrire une nouvelle implémentation et de la sélectionner
 * dans `data/backend/index.ts` : aucun écran n'est à modifier.
 *
 * Règle d'accès (appliquée par le backend, jamais seulement par l'app) :
 * étudiant → ses propres incidents ; technicien → ceux qui lui sont affectés ; responsable → tous.
 */
export interface Backend {
  readonly name: string;

  login(login: string, password: string): Promise<Session>;
  /** Vérifie la session courante et renvoie l'utilisateur à jour. */
  me(token: string): Promise<User>;
  logout(token: string): Promise<void>;

  listRooms(): Promise<Room[]>;
  listEquipments(): Promise<Equipment[]>;

  /** Incidents visibles par l'utilisateur connecté (filtrage par rôle côté backend). */
  listIncidents(user: User): Promise<Incident[]>;
  createIncident(user: User, input: NewIncident, clientUuid: string): Promise<Incident>;

  /** Étudiants résidents (responsable uniquement, lecture seule pour l'instant). */
  listStudents(user: User): Promise<Student[]>;
  /** Techniciens et leur charge (responsable uniquement). */
  listTechnicians(user: User): Promise<Technician[]>;
  /** Affecte (ou réaffecte) un incident à un technicien — responsable uniquement. Nouveau → Affecté. */
  assignIncident(user: User, clientUuid: string, technicianId: number): Promise<Incident>;
  /**
   * Fait avancer le workflow. Le backend vérifie la transition et le rôle :
   * technicien affecté : Affecté → En cours → Résolu ; responsable : Résolu → Clôturé.
   */
  updateStage(user: User, clientUuid: string, stage: IncidentStage): Promise<Incident>;

  /** Modifie le nom de la personne connectée (le rôle et l'identifiant ne changent jamais). */
  updateName?(user: User, name: string): Promise<User>;
  changePassword?(user: User, current: string, next: string): Promise<void>;

  /** Backend de démonstration uniquement : remet les données d'exemple à zéro. */
  resetDemoData?(): Promise<void>;
}

/** Erreur métier affichable telle quelle à l'utilisateur. */
export class BackendError extends Error {
  constructor(
    message: string,
    public readonly code: 'unauthorized' | 'network' | 'invalid' | 'unknown' = 'unknown',
  ) {
    super(message);
  }
}
