# Nuevas ramas para el Organizador (diciembre 2026)

Qué hay de nuevo en la tecnología web y en Cloudflare, qué ya usamos y qué conviene hacer después.

## Ya aplicado (v109–v110)
| Mejora | Qué resuelve |
|---|---|
| 4 pestañas con selector de secciones | De 10 botones a 4; cada pestaña recuerda la última sección |
| Hoy · Ahora | Inicio + Hoy en una pantalla, con ventas de Bsale y atajos |
| Bandeja de salida para marcar tareas | Cambio instantáneo, envíos en fila (sin «candado») y reenvío automático sin señal |
| Una sola recarga tras varios cambios | Antes cada tarea marcada recargaba toda la planilla |
| Silueta de carga y `content-visibility` | La app se ve lista antes y las listas largas no frenan el teléfono |
| Encabezado compacto y selector fijo | Más espacio útil en el celular |
| Menú «…» | Menos botones a la vista en Negocios y Contactos |

## Ramas nuevas, de mayor a menor impacto

### 1. Sincronización en vivo entre teléfonos (Cloudflare Durable Objects)
Los Durable Objects con SQLite funcionan en el plan gratuito de Workers. Con WebSocket en modo hibernación, el Mac de la tienda y los teléfonos del equipo verían al instante lo que otro marca, sin recargar.
- Cabe en el puente que ya tenemos (`whatsapp-puente/worker.js`).
- Requisito: que las escrituras pasen por el puente. Para eso `WebApp.gs` tiene que quedar sin claves dentro del código (todas en Propiedades del script).

### 2. Etapa 3: la planilla como respaldo, Cloudflare como base principal
D1 ya guarda la copia rápida. El paso siguiente es que lea y escriba primero en D1 y la planilla se actualice por detrás. Así la app deja de esperar a Apps Script en cada acción.
- Mismo requisito: `WebApp.gs` sin claves.

### 3. Agentes en Cloudflare (Agents SDK, etapa 4)
El Agents SDK de Cloudflare reúne Durable Objects, SQLite, tareas programadas y WebSockets, y funciona con los modelos de Anthropic. El seguimiento de clientes y el revisor podrían correr ahí, cada 10 minutos, sin los límites de tiempo de Apps Script.
- Sigue la regla: proponen, nunca envían a clientes.

### 4. Safari 26 en el iPhone
- **View Transitions** entre pestañas: ya las usamos. Safari 26.2 suma `document.activeViewTransition`.
- **Animaciones ligadas al scroll** y **anchor positioning**: permiten menús «…» pegados a su botón y encabezados que se achican sin JavaScript. Hoy lo hacemos con JavaScript, que funciona en todos los equipos.
- En iOS 26 cualquier sitio agregado a la pantalla de inicio se abre como app.
- La **insignia con número** en el ícono (Badging API) existe desde iOS 16.4, pero requiere permiso de notificaciones. Como no quieres notificaciones, no la activamos.
- Los accesos directos del manifiesto no están en iPhone.

### 5. IA dentro del navegador (Chrome)
Chrome trae Summarizer, Translator y Language Detector estables desde la versión 138, y la Prompt API desde la 148 (mayo 2026). Solo funcionan en computador, no en iPhone. Podrían resumir un chat largo en el Mac de la tienda sin gastar créditos. Es opcional y de bajo impacto, porque el Cerebro ya lo hace desde cualquier equipo.

### 6. Estilo «Liquid Glass»
Se puede imitar con `backdrop-filter`; la barra inferior ya lo usa. Aplicarlo en más lugares baja el contraste y la batería, así que lo dejamos solo en la barra.

## Lo que falta de la fase visual
- Cerebro con la conversación primero.
- Ícono y pantalla de inicio de la app con la marca Blackline.
- Pasar Calendario, Compras, Contenido y Proyectos a las piezas de la guía.
- Etapas del pipeline en escala de gris en las tarjetas.

## Fuentes
- WebKit: https://webkit.org/blog/17333 · https://webkit.org/blog/17818 · https://webkit.org/blog/17640 · https://webkit.org/blog/14112
- Notas de Safari 26: https://developer.apple.com/documentation/safari-release-notes
- PWA en iOS: https://firt.dev/notes/pwa-ios
- Interop 2026: https://web.dev/blog/interop-2026
- IA en el navegador: https://blog.logrocket.com/browser-ai-apis-2026
- Precios de Workers y Durable Objects: https://developers.cloudflare.com/workers/platform/pricing
- Agents SDK: https://developers.cloudflare.com/agents
- Local-first: https://smashingmagazine.com/2026/05/architecture-local-first-web-development
- Liquid Glass en la web: https://frontendmasters.com/blog/liquid-glass-on-the-web
