# Proyecto final

**Autora:** Sonia Martinez Coronado (`soalmaco-git`)

Completa este archivo en tu repositorio, en `main` (sin ramas), y guárdalo con un commit (o edítalo en la web de GitHub). Es tu entrega: si no te toca mostrar en vivo, el instructor lo revisa por escrito.

## Función elegida

Número y título en `docs/requerimiento.md`: 2. Ver las reservas de una sala en un día.

## Especificación

- Enlace a la especificación (`docs/specs/NNN-nombre.md`): [docs/specs/002-ver-reservas-de-una-sala.md](specs/002-ver-reservas-de-una-sala.md)
- Criterios de aceptación medibles (uno por línea, como máximo 6). Los datos y los cuerpos exactos están en la especificación:
  - **CA-01** · Sala 1 con reservas de 09:00 a 10:00, 10:00 a 11:00 y 14:00 a 15:00 el 2026-12-21: responde 200 con esas horas ocupadas en orden y libres de 08:00 a 09:00, 11:00 a 14:00 y 15:00 a 18:00, sin datos personales.
  - **CA-02** · Sala 1 sin reservas el 2020-01-06 (solo las hay de otra sala o de otro día): responde 200, sin horas ocupadas y libre de 08:00 a 18:00.
  - **CA-03** · Sala 1 el sábado 2026-12-26: responde 200 sin horas ocupadas ni libres.
  - **CA-04** · Sala 99, que no existe, y sin fecha: responde 404 con «La sala no existe».
  - **CA-05** · Sala 1 sin fecha: responde 400 con «Falta la fecha».
  - **CA-06** · Sala 1 con la fecha 2026-02-30: responde 400 con «La fecha no es válida; usa AAAA-MM-DD».

- Preguntas abiertas que resolviste y cómo (o supuestos que tomaste):
  - Datos de otras personas: solo se muestran las horas, sin nombre ni correo.
  - Resultado: se devuelven las horas ocupadas y también las libres.
  - Horario: de 08:00 a 18:00; sábado y domingo no hay horas libres.
  - Reservas seguidas: una puede empezar a la misma hora en que termina otra.
  - Fecha y hora: `AAAA-MM-DD` y `HH:MM` de 24 horas, en la hora local de la oficina.
  - Días pasados: se consultan como cualquier otro día.
  - Mensajes: uno distinto para sala inexistente, fecha ausente y fecha inválida.
  - Propuestas de Claude que confirmé: la ruta, la forma de la respuesta, la forma de cada reserva en memoria y que el error de la sala va antes que el de la fecha.

- Qué queda fuera de alcance: crear reservas y sus reglas (función 1), cancelarlas (función 3), la página (función 4), los días festivos y consultar varias salas o varios días a la vez.

## Evidencia

- Pruebas nuevas (archivo y nombre de cada una), todas en [tests/reservas-sala.test.js](../tests/reservas-sala.test.js):
  - `CA-01: devuelve horas ocupadas y libres en orden, sin datos personales`
  - `CA-02: un día sin reservas de esa sala está libre de 08:00 a 18:00`
  - `CA-03: un sábado no tiene horas libres`
  - `CA-04: una sala que no existe responde 404`
  - `CA-05: sin fecha responde 400`
  - `CA-06: una fecha inválida responde 400`

- Salida de `npm test` (últimas líneas). Son 9 pruebas: las 6 nuevas y las 3 que ya existían. Antes de implementar, las 6 nuevas fallaban (`# pass 3`, `# fail 6`).

  ```
  # tests 9
  # suites 0
  # pass 9
  # fail 0
  # cancelled 0
  # skipped 0
  # todo 0
  # duration_ms 1327.2006
  ```

- Entregables que sí son código:
  - [src/reservas.js](../src/reservas.js) (modificado): valida la fecha y calcula las horas ocupadas y libres.
  - [src/app.js](../src/app.js) (modificado): ruta `GET /api/salas/:id/reservas?fecha=AAAA-MM-DD` y sus errores.
  - [tests/reservas-sala.test.js](../tests/reservas-sala.test.js) (nuevo): una prueba por criterio de aceptación.

- Entregables que no son código:
  - [docs/specs/002-ver-reservas-de-una-sala.md](specs/002-ver-reservas-de-una-sala.md): la especificación. Se comprobó contra el código con las pruebas: cada criterio (CA-01 a CA-06) tiene una que compara el código HTTP y el cuerpo exacto de la respuesta.

## Revisión

- Algo que Claude propuso y rechazaste o corregiste, y por qué:
  - Claude recomendó que la consulta devolviera solo las horas ocupadas. Lo rechacé y pedí también las libres, porque el pedido dice «para saber qué horas están libres» y así nadie tiene que calcularlas.
  - Claude recomendó un mismo mensaje para la fecha ausente y la inválida. Elegí un mensaje por caso, para que la persona sepa qué corregir.

- Revisión de seguridad: ¿tu cambio expone datos de personas o secretos? ¿Cómo lo comprobaste?
  - **Datos de personas: no.** La respuesta solo incluye horas. CA-01 carga una reserva con nombre y correo y compara el cuerpo exacto, así que fallaría si apareciera alguno. En el repositorio solo está el correo inventado `ana@ejemplo.com`, y el cambio no escribe logs.
  - **Secretos: no.** Se buscaron claves, tokens y contraseñas en los archivos del cambio, sin resultados. Git no versiona ningún `.env`, solo `.env.example`.
  - **Cómo se comprobó:** Claude auditó el cambio en solo lectura, con `git diff`, búsquedas de texto y peticiones a la ruta con entradas anómalas. Es el mismo Claude que escribió el código, así que no es una revisión independiente.
  - **Quedan dos hallazgos de severidad baja, sin corregir:**
    - La ruta no pide identificación (`src/app.js:59`). Es aceptable mientras el servidor solo escuche en `127.0.0.1`; hay que resolverlo antes de abrirlo a la red.
    - El id de la sala admite formatos como `0x1` o `01` (`src/app.js:38`). Hoy no da acceso a nada extra.

## Qué aprendí

Aprendí que resolver las preguntas abiertas antes de programar evita que Claude decida por mí, y que escribir primero las pruebas permite comprobar cada decisión. También que hay que revisar lo que Claude da por bueno: su primera revisión de seguridad dijo «SIN HALLAZGOS» y la segunda, más a fondo, encontró dos problemas de severidad baja.
