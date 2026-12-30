# Organizador Blackline

PWA de un solo archivo (`index.html`), publicada en GitHub Pages. El backend es Google Sheet + Apps Script (`apps-script/Extras.gs`; `apps-script/WebApp.gs`, sin claves). El puente de Cloudflare está en `whatsapp-puente/worker.js`.

El motor en Cloudflare (`motor/`, Worker `organizador-motor`) reemplaza a la planilla y a Apps Script: traduce solo los mismos `.gs` (`motor/construir.mjs`) y guarda todo en un objeto durable. Los `.gs` siguen siendo la única fuente. Guía: `motor/LEEME.md`.

## Reglas
- **Interfaz:** sigue `docs/DISENO.md` (tokens, 4 pestañas, piezas). No agregues colores, tamaños de letra, sombras ni emojis de interfaz fuera de la guía.
- Nunca enviar mensajes a clientes de forma automática ni notificaciones al teléfono.
- El CRM de taller (Blackline BI) es solo de lectura.
- La celebración de los 10 años va aparte de las ventas: no crear tareas ni negocios con ella.
- Sin descuentos, Cyber ni promociones en textos sugeridos.
- Claves y tokens solo en Propiedades del script o variables de Cloudflare, nunca en el código ni en el chat.
- Tras cambiar un `.gs`: `cd motor && npm run build` (si el traductor falla, corrígelo antes de publicar).
- Tras cambiar el CSS: `python3 tools/oscuro.py` y luego `python3 tools/revisar.py`. Sube `APP_VER` y la caché de `sw.js`.

## Ahorro de tokens
Pedido por el dueño del proyecto: puedes delegar en estos agentes sin preguntar. La calidad va primero.
- `Explore` (Haiku): para recorrer varios archivos o leer mucho. Antes de cambiar algo, lee tú el tramo exacto; no edites solo con su resumen.
- `programador` (Sonnet): solo para cambios largos, repetitivos y ya decididos. Revisa tú el diff completo y las pruebas antes de darlo por bueno.
- Lo chico, lo difícil y lo delicado (datos, claves, permisos, dinero, diseño) lo haces tú: delegarlo sale más caro o baja la calidad.
- Busca con Grep y lee por tramos. No vuelvas a leer lo que ya está en la conversación y recorta las salidas largas de los comandos.
- Al terminar un tema, si lo que sigue es distinto, sugiere abrir una sesión nueva y entrega un resumen de pocas líneas para partirla.
- `index.html` (1,5 MB) y `apps-script/Extras.gs` (600 KB) nunca se leen completos. `docs/CEREBRO.md` es el historial por versión: busca el título con `grep -n '^#'` y lee solo esa sección.
