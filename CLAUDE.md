# Organizador Blackline

PWA de un solo archivo (`index.html`), publicada en GitHub Pages. El backend es Google Sheet + Apps Script (`apps-script/Extras.gs`; `apps-script/WebApp.gs`, sin claves). El puente de Cloudflare está en `whatsapp-puente/worker.js`.

## Reglas
- **Interfaz:** sigue `docs/DISENO.md` (tokens, 4 pestañas, piezas). No agregues colores, tamaños de letra, sombras ni emojis de interfaz fuera de la guía.
- Nunca enviar mensajes a clientes de forma automática ni notificaciones al teléfono.
- El CRM de taller (Blackline BI) es solo de lectura.
- La celebración de los 10 años va aparte de las ventas: no crear tareas ni negocios con ella.
- Sin descuentos, Cyber ni promociones en textos sugeridos.
- Claves y tokens solo en Propiedades del script o variables de Cloudflare, nunca en el código ni en el chat.
- Tras cambiar el CSS: `python3 tools/oscuro.py` y luego `python3 tools/revisar.py`. Sube `APP_VER` y la caché de `sw.js`.
