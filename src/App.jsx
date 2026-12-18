import { useCallback, useState } from "react";
import { FormularioReserva } from "./components/FormularioReserva";
import { ListaReservas } from "./components/ListaReservas";
import { Toast } from "./components/Toast";
import { useReservas } from "./hooks/useReservas";

export default function App() {
  const { reservas, cargando, error, crear, actualizar, eliminar } = useReservas();
  const [reservaAEditar, setReservaAEditar] = useState(null);
  const [notificacion, setNotificacion] = useState(null);

  const mostrarNotificacion = (mensaje, tipo = "exito") => {
    setNotificacion({ id: Date.now(), mensaje, tipo });
  };

  const cerrarNotificacion = useCallback(() => setNotificacion(null), []);

  const guardarReserva = async (datos) => {
    if (reservaAEditar) {
      await actualizar(reservaAEditar.id, datos);
    } else {
      await crear(datos);
    }
    setReservaAEditar(null);
  };

  const eliminarReserva = async (id) => {
    await eliminar(id);
    if (reservaAEditar?.id === id) {
      setReservaAEditar(null);
    }
  };

  return (
    <div style={{ maxWidth: '420px', margin: '40px auto', fontFamily: 'system-ui, sans-serif', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <FormularioReserva
        reservas={reservas}
        reservaAEditar={reservaAEditar}
        onGuardar={guardarReserva}
        onCancelarEdicion={() => setReservaAEditar(null)}
        onNotificar={mostrarNotificacion}
      />
      <ListaReservas
        reservas={reservas}
        cargando={cargando}
        error={error}
        onEditar={setReservaAEditar}
        onEliminar={eliminarReserva}
        onNotificar={mostrarNotificacion}
      />
      {notificacion && (
        <Toast
          key={notificacion.id}
          mensaje={notificacion.mensaje}
          tipo={notificacion.tipo}
          onClose={cerrarNotificacion}
        />
      )}
    </div>
  );
}