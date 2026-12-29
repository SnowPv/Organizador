# Motor del Organizador en Cloudflare

Hace lo mismo que Apps Script y la planilla, con la base dentro de Cloudflare (plan gratis).

- `construir.mjs` toma `apps-script/WebApp.gs` y `Extras.gs` y arma `salida/organizador.js`. No se edita nada a mano ahí.
- `google.js`, `hojas.js`, `formulas.js` y `tiempo.js` imitan lo que el código usa de Google.
- `nucleo.js` junta hojas, propiedades, memoria y relojes. `motor.js` es el Worker con el objeto durable.
- Sin dirección pública: solo el puente le habla, después de revisar la clave.
- Gmail, Calendar y Drive siguen en Google: el puente los pide a `googleOp` de Extras.gs (nivel 70).

## Quién manda
`base_estado.modo` en D1: `google` (o vacío), `mudando` o `motor`. El puente lo revisa cada 20 segundos. La app usa solo el puente cuando recibe `x-motor: 1`.

## Órdenes
Se dejan en la tabla D1 `motor_pruebas` (columna `pide`) y se responden en menos de un minuto (columna `dice`):

| Orden | Qué hace |
|---|---|
| `{"estado":1}` | hojas, relojes, última mudanza |
| `{"importar":1}` | trae la copia de D1 (solo en prueba) |
| `{"formulas":"2026-12-27T21:00:00Z"}` | compara las fórmulas con los valores de Google de ese día |
| `{"ensayo":1,"sitios":["https://…"]}` | claves que faltan, Google y sitios que aceptan consultas |
| `{"mudar":1,"puente":"https://…/api"}` | la mudanza completa; si algo falla, todo vuelve a Google |
| `{"volver":1}` | devuelve el mando a Google (lo cambiado después queda solo en el motor) |

En prueba también acepta cualquier consulta de la app, por ejemplo `{"action":"state"}`.

## Claves
Van en Cloudflare → `organizador-motor` → Settings → Variables and Secrets: `ANTHROPIC_API_KEY`, `BSALE_TOKEN`, `IG_TOKEN`, `CANVA_CLIENT_ID`, `CANVA_CLIENT_SECRET`, `PEXELS_KEY`, `GITHUB_TOKEN`, `CRM_TOKEN`. Nunca en el código ni en el chat.

## Cambios sin conexión
La app manda un `uid` con cada cambio y el motor no lo repite. Si no hay internet o se acabó el cupo diario, el cambio queda en el equipo (`colaMotor`) y se envía solo.
