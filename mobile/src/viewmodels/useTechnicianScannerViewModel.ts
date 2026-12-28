
import { useCallback, useEffect, useRef, useState } from 'react';
import { backend } from '../data/backend';
import type { Equipment, Room } from '../models';

const RETRY_DELAY_MS = 2500;

type ScanResult =
  | { kind: 'room'; room: Room }
  | { kind: 'equipment'; equipment: Equipment; room?: Room };

export function useTechnicianScannerViewModel() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [torch, setTorch] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    Promise.all([backend.listRooms(), backend.listEquipments()])
      .then(([roomList, equipmentList]) => {
        setRooms(roomList);
        setEquipments(equipmentList);
      });

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
//compare le qr code lu avec codes enregistrés dans la base de données et retourne le résultat correspondant
  const handleCode = useCallback(
    (raw: string) => {
      if (busy.current) return;

      busy.current = true;

      const code = raw.trim().toUpperCase();

      const room = rooms.find(
        (item) => item.qrCode.toUpperCase() === code,
      );

      if (room) {
        setResult({ kind: 'room', room });
        setError(null);
        return;
      }

      const equipment = equipments.find(
        (item) => item.qrCode.toUpperCase() === code,
      );

      if (equipment) {
        const equipmentRoom = rooms.find(
          (item) => item.id === equipment.roomId,
        );

        setResult({
          kind: 'equipment',
          equipment,
          room: equipmentRoom,
        });

        setError(null);
        return;
      }

      setError('QR Code non reconnu. Visez une étiquette SJI FIX.');

      timer.current = setTimeout(() => {
        setError(null);
        busy.current = false;
      }, RETRY_DELAY_MS);
    },
    [rooms, equipments],
  );

  const reset = useCallback(() => {
    busy.current = false;
    setResult(null);
    setError(null);
  }, []);

  const resume = useCallback(() => {
    busy.current = false;
    setError(null);
  }, []);

  return {
    ready: rooms.length > 0,
    result,
    torch,
    error,
    handleCode,
    reset,
    resume,
    toggleTorch: () => setTorch((value) => !value),
  };
}
