# Especificación: ver las reservas de una sala en un día

- **Función:** 2. Ver las reservas de una sala en un día (`docs/requerimiento.md`)
- **Estado:** aprobada

## Qué problema resuelve

Antes de reservar, la gente necesita saber qué horas de una sala están ocupadas y cuáles están libres en un día, para que dos equipos no lleguen a la misma sala a la misma hora.

## Decisiones (preguntas abiertas resueltas)

| Pregunta | Decisión | Quién decidió |
|---|---|---|
| ¿Qué se muestra de las otras personas? | Solo la hora de inicio y de fin. Ni nombre, ni correo, ni número de asistentes. | Usuario |
| ¿Se devuelven solo las horas ocupadas o también las libres? | Las dos: `ocupadas` y `libres`. | Usuario |
| ¿Hay horario laboral? | Sí, de 08:00 a 18:00. Las horas libres se calculan dentro de ese horario. | Usuario |
| ¿Qué pasa en sábado y domingo? | Responde 200 con `libres` vacía: ese día no se puede reservar. | Usuario |
| Si una reserva termina a las 10:00, ¿otra puede empezar a las 10:00? | Sí, sin pausa. El hueco libre empieza a la hora en que termina la reserva, y entre dos reservas seguidas no hay hueco. | Usuario |
| ¿Cómo se escriben la fecha y la hora, y en qué zona horaria? | Fecha `AAAA-MM-DD` y hora `HH:MM` de 24 horas, en la hora local de la oficina, sin conversión. | Usuario |
| ¿Se pueden consultar días pasados? | Sí, igual que cualquier otro día. | Usuario |
| ¿Qué mensaje se ve cuando algo no se puede hacer? | Sala inexistente: 404 «La sala no existe». Sin fecha: 400 «Falta la fecha». Fecha inválida: 400 «La fecha no es válida; usa AAAA-MM-DD». | Usuario |
| ¿Incluye la página? | No, solo la API. | Usuario |
| ¿Cuál es la ruta? | `GET /api/salas/:id/reservas?fecha=AAAA-MM-DD` | Usuario |
| ¿Qué forma tiene la respuesta? | `{ salaId, fecha, ocupadas, libres }`. Las dos listas tienen elementos `{ inicio, fin }`, ordenados por hora de inicio. | Usuario |
| ¿Qué forma tiene cada reserva en memoria? (La función 1 deberá guardarlas así.) | `{ salaId, fecha, inicio, fin, nombre, correo, asistentes }` | Usuario |
| Si la sala no existe y además la fecha falta o es inválida, ¿qué error se responde? | El 404 de la sala. | Usuario |

## Criterios de aceptación

Las reservas de cada caso se cargan directamente en memoria, porque la función 1 todavía no existe. El 2026-12-21 es lunes, el 2020-01-06 es lunes y el 2026-12-26 es sábado.

- **CA-01** · Dado que la sala 1 tiene para el 2026-12-21 tres reservas, cargadas en este orden: 14:00 a 15:00, 09:00 a 10:00 y 10:00 a 11:00, todas de Ana (`ana@ejemplo.com`, 4 asistentes), cuando se pide `GET /api/salas/1/reservas?fecha=2026-12-21`, entonces responde 200 con exactamente este cuerpo:

  ```json
  {
    "salaId": 1,
    "fecha": "2026-12-21",
    "ocupadas": [
      { "inicio": "09:00", "fin": "10:00" },
      { "inicio": "10:00", "fin": "11:00" },
      { "inicio": "14:00", "fin": "15:00" }
    ],
    "libres": [
      { "inicio": "08:00", "fin": "09:00" },
      { "inicio": "11:00", "fin": "14:00" },
      { "inicio": "15:00", "fin": "18:00" }
    ]
  }
  ```

- **CA-02** · Dado que solo hay dos reservas de 09:00 a 10:00, una de la sala 2 para el 2020-01-06 y otra de la sala 1 para el 2020-01-07, cuando se pide `GET /api/salas/1/reservas?fecha=2020-01-06`, entonces responde 200 con exactamente `{ "salaId": 1, "fecha": "2020-01-06", "ocupadas": [], "libres": [{ "inicio": "08:00", "fin": "18:00" }] }`.
- **CA-03** · Dado que no hay reservas, cuando se pide `GET /api/salas/1/reservas?fecha=2026-12-26`, entonces responde 200 con exactamente `{ "salaId": 1, "fecha": "2026-12-26", "ocupadas": [], "libres": [] }`.
- **CA-04** · Dado que no existe la sala 99, cuando se pide `GET /api/salas/99/reservas` (sin fecha), entonces responde 404 con exactamente `{ "error": "La sala no existe" }`.
- **CA-05** · Dado que existe la sala 1, cuando se pide `GET /api/salas/1/reservas` (sin fecha), entonces responde 400 con exactamente `{ "error": "Falta la fecha" }`.
- **CA-06** · Dado que existe la sala 1, cuando se pide `GET /api/salas/1/reservas?fecha=2026-02-30`, entonces responde 400 con exactamente `{ "error": "La fecha no es válida; usa AAAA-MM-DD" }`.

## Fuera de alcance

- Crear reservas (función 1), incluidas sus reglas: evitar cruces, duración mínima y máxima, bloques de tiempo, capacidad de la sala, reservas en el pasado y anticipación máxima.
- Cancelar reservas y decidir quién puede hacerlo (función 3).
- La página (función 4).
- Días festivos: se tratan como cualquier otro día.
- Consultar varias salas o varios días a la vez.

## Cómo se comprueba

- Pruebas, en `tests/reservas-sala.test.js`:
  - `CA-01: devuelve horas ocupadas y libres en orden, sin datos personales`
  - `CA-02: un día sin reservas de esa sala está libre de 08:00 a 18:00`
  - `CA-03: un sábado no tiene horas libres`
  - `CA-04: una sala que no existe responde 404`
  - `CA-05: sin fecha responde 400`
  - `CA-06: una fecha inválida responde 400`
- Comando: `npm test` termina con `fail 0`.
