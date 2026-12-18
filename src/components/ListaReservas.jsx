import { useState } from "react";
import { ModalConfirmacion } from "./ModalConfirmacion";
import { esReservaPasada, formatearFecha } from "../utils/horarios";

const estiloBoton = { color: 'white', border: 'none', borderRadius: '6px', padding: '6px 12px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' };

export function ListaReservas({ reservas, cargando, error, onEditar, onEliminar, onNotificar }) {
  const [busqueda, setBusqueda] = useState('');
  const [reservaAEliminar, setReservaAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const confirmarEliminacion = async () => {
    setEliminando(true);
    try {
      await onEliminar(reservaAEliminar.id);
      onNotificar?.('Reserva cancelada', 'exito');
    } catch (err) {
      onNotificar?.(err.message, 'error');
    } finally {
      setEliminando(false);
      setReservaAEliminar(null);
    }
  };

  const termino = busqueda.trim().toLowerCase();
  const reservasFiltradas = reservas.filter((r) =>
    [r.cliente, r.servicioNombre, r.fecha].some((campo) => (campo ?? '').toLowerCase().includes(termino))
  );

  const hayReservas = !cargando && !error && reservas.length > 0;

  return (
    <div style={{ padding: '24px', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', backgroundColor: '#ffffff' }}>
      <h3 style={{ marginTop: 0, color: '#0f172a' }}>Reservas</h3>

      {cargando && <p style={{ color: '#2563eb', fontSize: '14px' }}>Cargando reservas...</p>}

      {error && !cargando && (
        <div role="alert" style={{ padding: '12px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#991b1b', fontSize: '14px' }}>
          {error}
        </div>
      )}

      {!cargando && !error && reservas.length === 0 && (
        <p style={{ color: '#64748b', fontSize: '14px' }}>No hay reservas registradas.</p>
      )}

      {hayReservas && (
        <input
          type="search"
          aria-label="Buscar reservas"
          placeholder="Buscar por cliente, servicio o fecha..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ width: '100%', padding: '10px 12px', marginBottom: '16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
        />
      )}

      {hayReservas && reservasFiltradas.length === 0 && (
        <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', padding: '12px 0' }}>
          No se encontraron reservas para "<strong>{busqueda}</strong>"
        </p>
      )}

      {hayReservas && reservasFiltradas.length > 0 && (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {reservasFiltradas.map((reserva) => {
            const pasada = esReservaPasada(reserva);
            return (
              <li
                key={reserva.id}
                style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#f8fafc', border: '1px solid #f1f5f9', opacity: pasada ? 0.6 : 1 }}
              >
                <div style={{ fontWeight: '600', color: '#1e293b' }}>{reserva.cliente}</div>
                <div style={{ fontSize: '14px', color: '#2563eb', marginTop: '2px' }}>{reserva.servicioNombre}</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                  {formatearFecha(reserva.fecha)} · {reserva.hora}–{reserva.horaFin}
                  {pasada && ' · Finalizada'}
                </div>

                <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                  {!pasada && (
                    <button onClick={() => onEditar(reserva)} style={{ ...estiloBoton, backgroundColor: '#3b82f6' }}>
                      Editar
                    </button>
                  )}
                  <button onClick={() => setReservaAEliminar(reserva)} style={{ ...estiloBoton, backgroundColor: '#ef4444' }}>
                    {pasada ? 'Eliminar' : 'Cancelar'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ModalConfirmacion
        isOpen={Boolean(reservaAEliminar)}
        titulo="Confirmar cancelación"
        mensaje={reservaAEliminar &&
          `¿Seguro que quieres cancelar la reserva de ${reservaAEliminar.cliente} del ${formatearFecha(reservaAEliminar.fecha)} a las ${reservaAEliminar.hora}?`}
        confirmando={eliminando}
        onConfirm={confirmarEliminacion}
        onCancel={() => setReservaAEliminar(null)}
      />
    </div>
  );
}