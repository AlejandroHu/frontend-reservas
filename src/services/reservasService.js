const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api';
const RESERVAS_URL = `${API_BASE_URL}/reservas`;

export class ApiError extends Error {
  constructor(mensaje, status, errores = {}) {
    super(mensaje);
    this.name = 'ApiError';
    this.status = status;
    this.errores = errores;
  }
}

async function peticion(url, opciones = {}) {
  let respuesta;
  try {
    respuesta = await fetch(url, {
      ...opciones,
      headers: { 'Content-Type': 'application/json', ...opciones.headers },
    });
  } catch {
    throw new ApiError('No se pudo conectar con el servidor. Comprueba que el backend está arrancado.', 0);
  }

  if (respuesta.status === 204) {
    return null;
  }

  const cuerpo = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    const mensaje = cuerpo?.detail ?? `Error ${respuesta.status} al comunicarse con el servidor`;
    throw new ApiError(mensaje, respuesta.status, cuerpo?.errores);
  }

  return cuerpo;
}

export const reservasService = {
  getAll() {
    return peticion(RESERVAS_URL);
  },

  create(reserva) {
    return peticion(RESERVAS_URL, {
      method: 'POST',
      body: JSON.stringify(reserva),
    });
  },

  update(id, reserva) {
    return peticion(`${RESERVAS_URL}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(reserva),
    });
  },

  delete(id) {
    return peticion(`${RESERVAS_URL}/${id}`, { method: 'DELETE' });
  },
};