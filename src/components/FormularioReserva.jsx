import { useState, useEffect } from "react";
import { reservasService } from "../services/reservasService";
import { SERVICIOS, calcularHorasLibres, fechaLocalISO } from "../utils/horarios";

const ESTADO_INICIAL = {
  cliente: '',
  servicio: 'CORTE',
  fecha: '',
  hora: ''
};

const estiloLabel = { display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#334155' };
const estiloCampo = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' };

export function FormularioReserva({ onReservaCreada, reservaAEditar, onCancelarEdicion, onNotificar, reservas = [] }) {
  const [formData, setFormData] = useState(ESTADO_INICIAL);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (reservaAEditar) {
      const { id, cliente, servicio, fecha, hora } = reservaAEditar;
      setFormData({ id, cliente, servicio, fecha, hora });
    } else {
      setFormData(ESTADO_INICIAL);
    }
  }, [reservaAEditar]);

  const hoy = fechaLocalISO();
  const esEdicion = Boolean(formData.id);

  const horasLibres = calcularHorasLibres({
    fecha: formData.fecha,
    servicio: formData.servicio,
    reservas,
    idExcluido: formData.id ?? null
  });

  // Si la hora elegida deja de estar libre (cambio de fecha o de servicio, o ya ha pasado), no se usa
  const horaSeleccionada = horasLibres.includes(formData.hora) ? formData.hora : '';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!horaSeleccionada) return;

    const datos = {
      cliente: formData.cliente.trim(),
      servicio: formData.servicio,
      fecha: formData.fecha,
      hora: horaSeleccionada
    };

    setEnviando(true);
    try {
      if (esEdicion) {
        await reservasService.update(formData.id, datos);
        onNotificar?.('Reserva actualizada correctamente', 'exito');
      } else {
        await reservasService.create(datos);
        onNotificar?.('Reserva confirmada', 'exito');
      }
      setFormData(ESTADO_INICIAL);
      onReservaCreada?.();
    } catch (error) {
      onNotificar?.(error.message, 'error');
    } finally {
      setEnviando(false);
    }
  };

  const textoPlaceholderHora = !formData.fecha
    ? 'Selecciona primero una fecha'
    : horasLibres.length === 0
      ? 'No hay horas disponibles para este día'
      : 'Selecciona una hora';

  return (
    <div style={{ padding: '24px', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', backgroundColor: '#ffffff' }}>
      <h2 style={{ marginTop: 0, color: '#0f172a' }}>
        {esEdicion ? 'Editar reserva' : 'Reservar cita'}
      </h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label htmlFor="cliente" style={estiloLabel}>Nombre completo</label>
          <input
            id="cliente"
            type="text"
            name="cliente"
            value={formData.cliente}
            onChange={handleChange}
            required
            maxLength={100}
            placeholder="Ej. Carlos Pérez"
            style={estiloCampo}
          />
        </div>

        <div>
          <label htmlFor="servicio" style={estiloLabel}>Servicio</label>
          <select id="servicio" name="servicio" value={formData.servicio} onChange={handleChange} style={estiloCampo}>
            {SERVICIOS.map((s) => (
              <option key={s.valor} value={s.valor}>
                {s.nombre} ({s.duracion} min)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="fecha" style={estiloLabel}>Fecha</label>
          <input
            id="fecha"
            type="date"
            name="fecha"
            value={formData.fecha}
            min={hoy}
            onChange={handleChange}
            required
            style={estiloCampo}
          />
        </div>

        <div>
          <label htmlFor="hora" style={estiloLabel}>Hora</label>
          <select
            id="hora"
            name="hora"
            value={horaSeleccionada}
            onChange={handleChange}
            required
            disabled={!formData.fecha}
            style={{ ...estiloCampo, opacity: formData.fecha ? 1 : 0.6 }}
          >
            <option value="" disabled>{textoPlaceholderHora}</option>
            {horasLibres.map((hora) => (
              <option key={hora} value={hora}>{hora}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
          <button
            type="submit"
            disabled={enviando}
            style={{
              flex: 1, padding: '12px', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600',
              backgroundColor: esEdicion ? '#10b981' : '#2563eb',
              cursor: enviando ? 'not-allowed' : 'pointer',
              opacity: enviando ? 0.7 : 1
            }}
          >
            {enviando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Confirmar reserva'}
          </button>

          {esEdicion && (
            <button
              type="button"
              onClick={onCancelarEdicion}
              disabled={enviando}
              style={{ padding: '12px', backgroundColor: '#64748b', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  );
}