// Pruebas de docs/specs/002-ver-reservas-de-una-sala.md: una por criterio de aceptación.
const test = require('node:test');
const assert = require('node:assert');
const { crearApp } = require('../src/app');
const { reservas, limpiarReservas } = require('../src/reservas');

let servidor;
let base;
test.before(async () => {
  servidor = crearApp().listen(0, '127.0.0.1');
  await new Promise((listo) => servidor.once('listening', listo));
  base = `http://127.0.0.1:${servidor.address().port}`;
});
test.after(() => servidor.close());
test.beforeEach(() => limpiarReservas());

// Carga una reserva directamente en memoria (la función 1 todavía no existe).
function cargarReserva(salaId, fecha, inicio, fin) {
  reservas.push({ salaId, fecha, inicio, fin, nombre: 'Ana', correo: 'ana@ejemplo.com', asistentes: 4 });
}

// Comprueba juntos el código HTTP y el cuerpo exacto.
async function comprobar(ruta, estado, cuerpo) {
  const res = await fetch(`${base}${ruta}`);
  assert.deepStrictEqual({ estado: res.status, cuerpo: await res.json() }, { estado, cuerpo });
}

test('CA-01: devuelve horas ocupadas y libres en orden, sin datos personales', async () => {
  cargarReserva(1, '2026-12-21', '14:00', '15:00');
  cargarReserva(1, '2026-12-21', '09:00', '10:00');
  cargarReserva(1, '2026-12-21', '10:00', '11:00');

  await comprobar('/api/salas/1/reservas?fecha=2026-12-21', 200, {
    salaId: 1,
    fecha: '2026-12-21',
    ocupadas: [
      { inicio: '09:00', fin: '10:00' },
      { inicio: '10:00', fin: '11:00' },
      { inicio: '14:00', fin: '15:00' },
    ],
    libres: [
      { inicio: '08:00', fin: '09:00' },
      { inicio: '11:00', fin: '14:00' },
      { inicio: '15:00', fin: '18:00' },
    ],
  });
});

test('CA-02: un día sin reservas de esa sala está libre de 08:00 a 18:00', async () => {
  cargarReserva(2, '2020-01-06', '09:00', '10:00'); // otra sala, mismo día
  cargarReserva(1, '2020-01-07', '09:00', '10:00'); // misma sala, otro día

  await comprobar('/api/salas/1/reservas?fecha=2020-01-06', 200, {
    salaId: 1,
    fecha: '2020-01-06',
    ocupadas: [],
    libres: [{ inicio: '08:00', fin: '18:00' }],
  });
});

test('CA-03: un sábado no tiene horas libres', async () => {
  await comprobar('/api/salas/1/reservas?fecha=2026-12-26', 200, {
    salaId: 1,
    fecha: '2026-12-26',
    ocupadas: [],
    libres: [],
  });
});

test('CA-04: una sala que no existe responde 404', async () => {
  await comprobar('/api/salas/99/reservas', 404, { error: 'La sala no existe' });
});

test('CA-05: sin fecha responde 400', async () => {
  await comprobar('/api/salas/1/reservas', 400, { error: 'Falta la fecha' });
});

test('CA-06: una fecha inválida responde 400', async () => {
  await comprobar('/api/salas/1/reservas?fecha=2026-02-30', 400, {
    error: 'La fecha no es válida; usa AAAA-MM-DD',
  });
});
