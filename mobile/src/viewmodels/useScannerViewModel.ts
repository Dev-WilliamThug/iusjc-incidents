import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { backend } from '../data/backend';
import type { Equipment, Room } from '../models';

/** Délai avant de pouvoir scanner à nouveau après un code non reconnu. */
const RETRY_DELAY_MS = 2500;

type ScanResult = { kind: 'room'; room: Room } | { kind: 'equipment'; equipment: Equipment; room?: Room };

/**
 * Scanner de QR Code : identifie une chambre (IUSJC:ROOM:…) ou un équipement (IUSJC:EQ:…)
 * puis ouvre le formulaire de signalement pré-rempli.
 */
export function useScannerViewModel() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [torch, setTorch] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Verrou synchrone : la caméra envoie le même code plusieurs fois par seconde.
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    Promise.all([backend.listRooms(), backend.listEquipments()]).then(([r, e]) => {
      setRooms(r);
      setEquipments(e);
    });
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const resolve = useCallback(
    (raw: string): ScanResult | null => {
      const code = raw.trim().toUpperCase();
      const room = rooms.find((r) => r.qrCode.toUpperCase() === code);
      if (room) return { kind: 'room', room };
      const equipment = equipments.find((e) => e.qrCode.toUpperCase() === code);
      if (equipment) return { kind: 'equipment', equipment, room: rooms.find((r) => r.id === equipment.roomId) };
      return null;
    },
    [rooms, equipments],
  );

  const handleCode = useCallback(
    (raw: string) => {
      if (busy.current) return;
      busy.current = true;
      const result = resolve(raw);
      if (!result) {
        setError('QR Code non reconnu. Visez une étiquette SJI FIX.');
        timer.current = setTimeout(() => {
          setError(null);
          busy.current = false;
        }, RETRY_DELAY_MS);
        return;
      }
      setError(null);
      router.push({
        pathname: '/(student)/new-incident',
        params:
          result.kind === 'room'
            ? { roomId: String(result.room.id) }
            : { equipmentId: String(result.equipment.id) },
      });
      // Le verrou est levé au retour sur l'onglet (voir `resume`).
    },
    [resolve],
  );

  /** À appeler quand l'écran redevient visible : on peut scanner de nouveau. */
  const resume = useCallback(() => {
    busy.current = false;
    setError(null);
  }, []);

  return {
    ready: rooms.length > 0,
    torch,
    toggleTorch: () => setTorch((t) => !t),
    error,
    handleCode,
    resume,
  };
}
