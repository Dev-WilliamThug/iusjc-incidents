import { useEffect, useMemo, useState } from 'react';
import { backend } from '../data/backend';
import type { Equipment, Incident, IncidentCategory, Priority, Room } from '../models';
import { CATEGORIES } from '../models/labels';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';

interface Params {
  /** Pré-remplissage depuis le scanner QR (chambre ou équipement). */
  roomId?: number;
  equipmentId?: number;
}

type Errors = Partial<Record<'room' | 'title' | 'category', string>>;

const isCategory = (v: string): v is IncidentCategory => CATEGORIES.some((c) => c.key === v);

export function useNewIncidentViewModel(params: Params = {}) {
  const user = useAuthStore((s) => s.user);
  const createIncident = useIncidentsStore((s) => s.create);

  const [rooms, setRooms] = useState<Room[]>([]);
  const [equipments, setEquipments] = useState<Equipment[]>([]);

  const [building, setBuilding] = useState<string | null>(null);
  const [floor, setFloor] = useState<number | null>(null);
  const [roomId, setRoomId] = useState<number | null>(null);
  const [equipmentId, setEquipmentId] = useState<number | null>(null);
  const [category, setCategory] = useState<IncidentCategory | null>(null);
  const [priority, setPriority] = useState<Priority>('1');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Incident | null>(null);

  // Référentiel + pré-remplissage (QR scanné, sinon la chambre de l'étudiant).
  useEffect(() => {
    let alive = true;
    Promise.all([backend.listRooms(), backend.listEquipments()]).then(([r, e]) => {
      if (!alive) return;
      setRooms(r);
      setEquipments(e);
      const eq = params.equipmentId ? e.find((x) => x.id === params.equipmentId) : undefined;
      const initialRoom = r.find((x) => x.id === (eq?.roomId ?? params.roomId ?? user?.roomId));
      if (initialRoom) {
        setBuilding(initialRoom.building);
        setFloor(initialRoom.floor);
        setRoomId(initialRoom.id);
      }
      if (eq) {
        setEquipmentId(eq.id);
        if (isCategory(eq.category)) setCategory(eq.category);
      }
    });
    return () => {
      alive = false;
    };
  }, [params.roomId, params.equipmentId, user?.roomId]);

  const buildings = useMemo(() => [...new Set(rooms.map((r) => r.building))].sort(), [rooms]);
  const floors = useMemo(
    () => [...new Set(rooms.filter((r) => r.building === building).map((r) => r.floor))].sort((a, b) => a - b),
    [rooms, building],
  );
  const roomOptions = useMemo(
    () => rooms.filter((r) => r.building === building && r.floor === floor),
    [rooms, building, floor],
  );
  const equipmentOptions = useMemo(() => equipments.filter((e) => e.roomId === roomId), [equipments, roomId]);

  // Changer un niveau de localisation réinitialise les niveaux en dessous.
  const selectBuilding = (b: string) => {
    setBuilding(b);
    setFloor(null);
    setRoomId(null);
    setEquipmentId(null);
  };
  const selectFloor = (f: number) => {
    setFloor(f);
    setRoomId(null);
    setEquipmentId(null);
  };
  const selectRoom = (id: number) => {
    setRoomId(id);
    setEquipmentId(null);
    setErrors((e) => ({ ...e, room: undefined }));
  };
  const selectEquipment = (id: number) => {
    setEquipmentId(id);
    const eq = equipments.find((e) => e.id === id);
    // L'équipement suggère la catégorie si l'utilisateur ne l'a pas encore choisie.
    if (eq && !category && isCategory(eq.category)) setCategory(eq.category);
  };
  const selectCategory = (c: IncidentCategory) => {
    setCategory(c);
    setErrors((e) => ({ ...e, category: undefined }));
  };
  const changeTitle = (t: string) => {
    setTitle(t);
    if (t.trim().length >= 3) setErrors((e) => ({ ...e, title: undefined }));
  };

  const validate = (): boolean => {
    const next: Errors = {};
    if (!roomId) next.room = 'Choisissez la chambre concernée.';
    if (title.trim().length < 3) next.title = 'Donnez un titre court (au moins 3 caractères).';
    if (!category) next.category = 'Choisissez une catégorie.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    if (!user || submitting || !validate()) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const incident = await createIncident(user, {
        name: title.trim(),
        description: description.trim(),
        roomId: roomId!,
        equipmentId,
        category: category!,
        priority,
        photos,
      });
      setCreated(incident);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "L'envoi a échoué. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    firstName: user?.name.split(' ')[0] ?? '',
    // localisation
    building,
    floor,
    roomId,
    equipmentId,
    buildings,
    floors,
    roomOptions,
    equipmentOptions,
    selectBuilding,
    selectFloor,
    selectRoom,
    selectEquipment,
    // incident
    title,
    changeTitle,
    description,
    setDescription,
    category,
    selectCategory,
    priority,
    setPriority,
    photos,
    setPhotos,
    // état
    errors,
    submitError,
    submitting,
    submit,
    created,
  };
}
