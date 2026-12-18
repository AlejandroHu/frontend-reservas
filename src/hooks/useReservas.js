import { useCallback, useEffect, useState } from 'react';
import { reservasService } from '../services/reservasService';

export function useReservas() {
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const recargar = useCallback(async () => {
    try {
      const datos = await reservasService.getAll();
      setReservas(datos);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  // Tras cada cambio se recarga la lista. Si falla porque otra persona
  // ocupó la hora (409) o borró la reserva (404), también se recarga.
  const ejecutarYRecargar = async (operacion) => {
    try {
      const resultado = await operacion();
      await recargar();
      return resultado;
    } catch (e) {
      if (e.status === 409 || e.status === 404) {
        await recargar();
      }
      throw e;
    }
  };

  return {
    reservas,
    cargando,
    error,
    crear: (datos) => ejecutarYRecargar(() => reservasService.create(datos)),
    actualizar: (id, datos) => ejecutarYRecargar(() => reservasService.update(id, datos)),
    eliminar: (id) => ejecutarYRecargar(() => reservasService.delete(id)),
  };
}