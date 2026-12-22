// Reservas en memoria: se pierden al reiniciar el servidor (no hay base de datos).
// Cada reserva: { salaId, fecha, inicio, fin, nombre, correo, asistentes }.
// Fecha AAAA-MM-DD y horas HH:MM (24 h), en la hora local de la oficina.
const reservas = [];

const HORA_APERTURA = '08:00';
const HORA_CIERRE = '18:00';

// Las pruebas llaman a esto para empezar cada caso sin reservas.
function limpiarReservas() {
  reservas.length = 0;
}

// Comprueba el formato y que el día exista (2026-02-30 no existe).
function esFechaValida(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const dia = new Date(`${fecha}T00:00:00Z`);
  return !Number.isNaN(dia.getTime()) && dia.toISOString().startsWith(fecha);
}

function esFinDeSemana(fecha) {
  // En UTC, para que el día no dependa de la zona horaria del servidor.
  return [0, 6].includes(new Date(`${fecha}T00:00:00Z`).getUTCDay());
}

// Huecos entre las horas ocupadas (ya ordenadas por inicio), dentro del horario.
function calcularLibres(ocupadas) {
  const libres = [];
  let desde = HORA_APERTURA;
  for (const { inicio, fin } of ocupadas) {
    if (inicio > desde) libres.push({ inicio: desde, fin: inicio });
    if (fin > desde) desde = fin;
  }
  if (desde < HORA_CIERRE) libres.push({ inicio: desde, fin: HORA_CIERRE });
  return libres;
}

// Horas ocupadas y libres de una sala en un día. Solo horas: nunca datos de quien reservó.
function verReservas(salaId, fecha) {
  const ocupadas = reservas
    .filter((reserva) => reserva.salaId === salaId && reserva.fecha === fecha)
    .map(({ inicio, fin }) => ({ inicio, fin }))
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
  const libres = esFinDeSemana(fecha) ? [] : calcularLibres(ocupadas);
  return { salaId, fecha, ocupadas, libres };
}

module.exports = { reservas, limpiarReservas, esFechaValida, verReservas };
