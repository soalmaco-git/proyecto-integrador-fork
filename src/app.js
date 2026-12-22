// La aplicación: recibe cada petición y decide qué responder.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { listarSalas, buscarSala } = require('./salas');
const { esFechaValida, verReservas } = require('./reservas');

const CARPETA_PUBLICA = path.join(__dirname, '..', 'public');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

function responderJson(res, estado, datos) {
  res.writeHead(estado, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(datos));
}

// Lee el cuerpo JSON de un POST o PUT. Si no es JSON válido, devuelve null.
async function leerCuerpo(req) {
  let texto = '';
  for await (const parte of req) texto += parte;
  try {
    return JSON.parse(texto || '{}');
  } catch {
    return null;
  }
}

function servirArchivo(res, ruta) {
  const archivo = path.join(CARPETA_PUBLICA, ruta === '/' ? 'index.html' : ruta);
  if (!archivo.startsWith(CARPETA_PUBLICA) || !fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) {
    return responderJson(res, 404, { error: 'Ruta no encontrada' });
  }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
  fs.createReadStream(archivo).pipe(res);
}

// GET /api/salas/:id/reservas?fecha=AAAA-MM-DD
function responderReservas(res, id, fecha) {
  const sala = buscarSala(id);
  if (!sala) return responderJson(res, 404, { error: 'La sala no existe' });
  if (!fecha) return responderJson(res, 400, { error: 'Falta la fecha' });
  if (!esFechaValida(fecha)) {
    return responderJson(res, 400, { error: 'La fecha no es válida; usa AAAA-MM-DD' });
  }
  return responderJson(res, 200, verReservas(sala.id, fecha));
}

async function manejar(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const ruta = url.pathname;

  if (req.method === 'GET' && ruta === '/api/salud') {
    return responderJson(res, 200, { estado: 'ok' });
  }
  if (req.method === 'GET' && ruta === '/api/salas') {
    return responderJson(res, 200, listarSalas());
  }
  const rutaReservas = ruta.match(/^\/api\/salas\/([^/]+)\/reservas$/);
  if (req.method === 'GET' && rutaReservas) {
    return responderReservas(res, rutaReservas[1], url.searchParams.get('fecha'));
  }
  if (ruta.startsWith('/api/')) {
    return responderJson(res, 404, { error: 'Ruta no encontrada' });
  }
  if (req.method === 'GET') {
    return servirArchivo(res, ruta);
  }
  return responderJson(res, 405, { error: 'Método no permitido' });
}

function crearApp() {
  return http.createServer((req, res) => {
    manejar(req, res).catch(() => responderJson(res, 500, { error: 'Error interno' }));
  });
}

module.exports = { crearApp, leerCuerpo, responderJson };
