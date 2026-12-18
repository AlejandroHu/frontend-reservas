// Mismos valores que el enum Servicio del backend
export const SERVICIOS = [
  { valor: 'CORTE', nombre: 'Corte de pelo', duracion: 30 },
  { valor: 'BARBA', nombre: 'Arreglo de barba', duracion: 15 },
  { valor: 'COMPLETO', nombre: 'Servicio completo', duracion: 45 },
];

const APERTURA = 9 * 60;   // 09:00 en minutos
const CIERRE = 21 * 60;    // 21:00 en minutos
const MINUTOS_POR_TRAMO = 15;

const aMinutos = (hora) => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};

const aHora = (minutos) =>
  `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

export const duracionDe = (servicio) =>
  SERVICIOS.find((s) => s.valor === servicio)?.duracion ?? MINUTOS_POR_TRAMO;

// Fecha local en formato AAAA-MM-DD, el mismo que usa <input type="date">
export function fechaLocalISO(fecha = new Date()) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export function calcularHorasLibres({ fecha, servicio, reservas, idExcluido = null, ahora = new Date() }) {
  if (!fecha) return [];

  const duracion = duracionDe(servicio);
  const ocupados = reservas
    .filter((r) => r.fecha === fecha && r.id !== idExcluido)
    .map((r) => [aMinutos(r.hora), aMinutos(r.horaFin)]);

  const esHoy = fecha === fechaLocalISO(ahora);
  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();

  const libres = [];
  for (let inicio = APERTURA; inicio + duracion <= CIERRE; inicio += MINUTOS_POR_TRAMO) {
    const fin = inicio + duracion;
    if (esHoy && inicio <= minutosAhora) continue;

    const seSolapa = ocupados.some(([inicioOcupado, finOcupado]) => inicio < finOcupado && fin > inicioOcupado);
    if (!seSolapa) libres.push(aHora(inicio));
  }
  return libres;
}