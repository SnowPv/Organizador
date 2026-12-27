# El Cerebro: cómo conversan todas las fuentes

El Cerebro es la capa que conecta todo el organizador. Lee todas tus fuentes y las cruza entre sí. Con eso arma tu día para que tú solo ejecutes.

## Qué hace

| Pieza | Qué hace | Dónde la ves |
|---|---|---|
| **Plan del agente** | Cada mañana, desde las 7:00, cruza todas las fuentes. Te deja 3 focos, las prioridades con su acción en un toque, los cruces entre fuentes, las alertas, ideas de contenido y cómo afecta el clima. Puedes regenerarlo cuando quieras. | Inicio (arriba) y Hoy |
| **Radar** | Detecta cruces concretos entre fuentes (ver los ejemplos abajo). | Inicio y Hoy |
| **Copiloto** | Un chat que consulta todas las fuentes con herramientas: Specialized, Bsale, clientes, negociaciones, tareas, agenda, clima, noticias, Instagram y tus planillas. Responde con datos y deja las acciones listas en botones: escribir por WhatsApp, crear una tarea o un aviso, diseñar una pieza. Nunca actúa solo. | Botón ✨ Copiloto en todas las pestañas, o tecla `/` (o Ctrl+K) |
| **Ficha 360 de producto** | Busca por modelo, talla o SKU. Muestra precio, oferta y stock por talla y color en Specialized Chile, el stock de tu tienda, los clientes interesados (con el mensaje listo) y un botón para diseñar contenido. | Inicio → Producto, el Radar o el Copiloto |
| **Clima** | Pronóstico de Puerto Varas: ahora, por hora y a 7 días. Muestra el mejor bloque seco para salir. Marca con 💧 los eventos al aire libre si va a llover. | Inicio, Hoy (en la línea del día) y el detalle al tocar el clima |
| **Avisos de la tienda** | Avisos para el equipo: llegadas, eventos, cambios. Aparecen al abrir la app. El agente también crea avisos solo. | Al abrir la app, Inicio y Hoy |
| **Noticias** | Pinkbike, Vital MTB, Specialized en la prensa y ciclismo en Chile. El agente las filtra y explica por qué te importan. | Inicio y Hoy (un espacio chico) |

**Ejemplos de cruces que detecta el Radar:**
- Un cliente quiere un modelo que entró en oferta.
- Quedan pocas unidades de un modelo en Chile y alguien lo pidió en su talla.
- Llueve el día de un test ride.
- Un fin de semana seco es bueno para una salida.
- Algo se vende rápido en Chile y lo tienes en tienda.
- Hay una oferta que te sirve para cerrar una negociación.
- Salió una noticia de seguridad.

## Specialized Chile (specialized.com/cl)

La app lee la web pública de Specialized igual que un navegador. Solo mira: no compra ni pide nada.

- **Catálogo** (una vez al día): unas 380 referencias entre bicis, cascos, zapatillas, ropa, accesorios y ofertas. Incluye precio, precio de oferta, colores (y cuándo salió un color nuevo) y etiquetas: *nuevo*, *más vendido* y *galardonado*.
- **Stock por talla y color**, con SKU: revisa cada ficha de bici, las e-bikes cada ~3 horas y el resto cada ~12 horas. Es el stock de la bodega de Specialized Chile que muestra la web, y sirve para saber si se puede pedir.
- **Lo que se vende en Chile**: cada vez que el stock de una talla baja, queda registrado. Con eso la app calcula qué se vendió en los últimos 14 días en todo el país.
- **Lanzamientos y campañas** de la portada.

Todo queda en tu planilla, en las hojas `Specialized`, `Specialized stock` y `Specialized movimientos`.

## El B2B de Specialized

El B2B es un portal privado con tu usuario. La app no entra con tu clave ni la guarda, por dos razones:
- un robot con tu usuario puede bloquear la cuenta o romper las condiciones del portal;
- el portal no tiene una conexión oficial para esto.

La forma segura y que funciona hoy:
1. Desde el B2B, exporta lo que necesites consultar (disponibilidad, lista de precios) en Excel o CSV.
2. Déjalo en la carpeta de Drive **Organizador · Fuentes**. Si es Excel, ábrelo y usa *Archivo → Guardar como Hojas de cálculo de Google*.
3. Listo: el Copiloto y el plan del día lo leen solos, solo para consultar, y lo cruzan con Specialized, Bsale y tus clientes.

Pregúntale también a tu representante de Specialized si el B2B tiene una exportación automática o una API para tiendas. Si la hay, se conecta igual que Bsale.

## Tus otras planillas

En Inicio → **Fuentes**, pega el link de cualquier Google Sheet tuyo: metas, proveedores, lista de precios, la planilla que aún no compartes. Agrega una línea de qué contiene. El Copiloto la busca cuando le preguntas, y el plan del día la tiene en cuenta.

## Tu día realizable (nivel 64, v114)

Una negociación abierta no es una tarea. Cada una tiene un **turno** y solo las dos primeras llegan a Tu día:

| Turno | Cuándo | Dónde se ve |
|---|---|---|
| Te espera | El cliente escribió algo con contenido y nadie le contestó (hasta 10 días) | Tu día |
| Seguimiento | Venció un paso que anotaste, o pasaron 3, 8 y 18 días sin respuesta (4 días si es una consulta sin valor) | Tu día |
| En espera | Le toca al cliente o hay fecha futura | Ventas |
| Dormida | Ya se insistió, o lleva semanas quieta | Tarjeta «se enfriaron»: se archivan juntas |
| Ya compró | Aparece en Bsale | Tarjeta «ya compraron»: se marcan ganadas juntas |

- **Red de seguridad (v117):** una negociación de $300.000 o más, o que ya llegó a «Prueba / visita», nunca queda «dormida» por tiempo. Si no responde, tiene fecha a los 3, 8, 18, 45 y 90 días («Largo plazo»), y luego cada 90. Solo la duerme el Cerebro cuando el cliente dijo que no. Al archivar en grupo, las de $300.000 o más vienen desmarcadas.
- **Volvieron a escribir (v117):** clientes con negocio perdido que escribieron después del cierre (60 días). Se reabren desde Ventas → Tablero. La celebración no cuenta.
- **Visita a la tienda (v117):** botón + → «Visita a la tienda». Crea contacto y negocio con próxima fecha a 3 días. No envía nada.
- **Cupo:** 12 tarjetas. Al empezar queda fijo; terminar no trae más. Solo entra quien escribe después o algo urgente nuevo.
- **Orden:** respuesta pendiente, luego probabilidad × valor, tareas por importancia del revisor.
- **Conversación completa:** `ex_convTodas_` resume toda la hoja Interacciones (antes la app veía solo las últimas 1.500).
- **Skill «Prioridad de negociaciones»:** cada noche lee por lotes solo las conversaciones que cambiaron y deja turno, acción, fecha y probabilidad en la hoja «Prioridad negociaciones». No modifica las negociaciones. La app usa esa lectura mientras no haya mensajes nuevos. Modelo: propiedad `PRIORIDAD_MODELO`.

## Sin repetidos ni pérdidas (nivel 63)

- **Tareas:** antes de crear una, el agente la compara con las abiertas, las ya hechas o descartadas (45 días) y el próximo paso de la negociación. Compara intención y producto, no solo las palabras. Si el cliente vuelve a escribir, puede crearla de nuevo.
- **Preguntas rápidas:** una por cliente, que cierra todas sus tareas relacionadas. «Sigue» no se vuelve a preguntar en 14 días.
- **Empezar mi día:** lo que ya atendiste descansa (2 días, o hasta la fecha que elijas) y vuelve antes solo si el cliente escribe algo con contenido.
- **Fallas de la IA** (clave, saldo o caída): los chats quedan en espera y se analizan solos al volver. La app muestra cuántos hay. Al instalar, recupera una vez los chats de los últimos 10 días que hayan quedado sin analizar.
- **Consumo:** los «gracias», «ok» y emojis no gastan IA, y en los chats largos se lee el resumen guardado más lo nuevo.
- **Inventario:** el Cerebro filtra por categoría, marca y medida, y el total lo suma el código.

## Cambiar la clave de la IA

En la planilla: menú **Organizador → Cambiar clave de la IA**. La prueba antes de guardarla. No se puede editar en Configuración del proyecto porque Google lo bloquea con más de 50 propiedades.

## Instalación (una vez, unos 5 minutos)

1. Abre el [código nuevo de Extras.gs](https://raw.githubusercontent.com/SnowPv/Organizador/main/apps-script/Extras.gs). Selecciónalo todo, pégalo en `Extras.gs` (reemplazando todo) y guarda 💾.
2. Arriba elige **`autorizarCerebro`** y presiona ▶ Ejecutar. Acepta los permisos (Drive y planillas). La función:
   - crea la carpeta **Organizador · Fuentes** y la hoja **Avisos**;
   - lee Specialized y las noticias por primera vez;
   - reinstala las tareas automáticas.

   Tarda cerca de un minuto. En el registro aparece cuántos productos encontró.
3. Ve a **Implementar → Administrar implementaciones → ✏️ → Versión: Nueva versión → Implementar**.

**Notas sobre el modelo y el costo:**
- El Copiloto usa el mismo modelo que el agente (`AGENTE_MODELO`, por defecto el económico).
- Si quieres un Copiloto más fino, agrega la propiedad `COPILOTO_MODELO` con otro modelo, por ejemplo `claude-sonnet-5-5`.
- Con el modelo económico, cada pregunta y cada plan diario cuesta una fracción de centavo de dólar.

## Inicio y Calendario

- **Inicio**, de arriba hacia abajo:
  1. Una franja corta con el plan del agente y el clima.
  2. Los KPI con minigráficos: tareas, pipeline, ventas del mes, clientes, Instagram y semana.
  3. Los paneles de cada área.
  4. El Radar.
  5. Al final, la zona **Complementario** (clima, Specialized, noticias y avisos), con otro fondo. Se oculta con un toque cuando quieres foco.
- **Calendario** (antes "Semana") tiene tres vistas:
  - **Semana**: la revisión semanal de siempre.
  - **Mes**: calendario con eventos, tareas, ventas, publicaciones y clima. Toca un día para ver el detalle.
  - **Año**: mapa de calor de tareas y gráficos por mes.

  Mes y Año comparan con el período anterior: tareas, ventas, tasa de cierre, negociaciones, clientes nuevos, conversaciones, tiempo de respuesta, Instagram y publicaciones.

## Compras y proveedores

La pestaña **Compras** lee las webs públicas de los proveedores (no el B2B) y calcula tu costo con el descuento de distribuidor de cada uno.

| Proveedor | Web | Qué se lee |
|---|---|---|
| Sportvibes (Fox suspensiones, Deity, HT) | sportvibes.cl | Catálogo completo con precio normal y de promoción |
| Outside (Hope, BikeYoke, Schwalbe, SunRace) | outsidesports.cl | Catálogo completo (precios + IVA) |
| MKR (RockShox, SRAM) | extremezone.cl | Productos, precio normal, oferta y stock por sucursal, por turnos |
| Andes (Shimano, Continental) | andesindustrial.cl | Su catálogo pide iniciar sesión: correos y listas de precios en la carpeta Fuentes |
| Specialized | specialized.com/cl | Módulo Specialized (stock por talla) |
| Garmin (Garmin, Tacx) | garminstore.cl | Catálogo completo con promociones |
| Trail (ropa Fox) | trailstore.cl | Catálogo Fox de ciclismo (sin moto) |

- **Lectura:** un proveedor por hora, cada uno una vez al día.
- **Cambios de precio:** se registran cuando empieza o termina una promoción, cuando cambia un precio y cuando aparece un producto nuevo.
- **Oportunidades de compra:** productos en promoción que conviene comprar para vender a precio normal.
  - El costo aplica tu descuento sobre el precio de promoción.
  - Se priorizan los productos que vendes, los que piden tus clientes y los vigentes. Garmin tiene prioridad extra porque su margen es bajo.
- **Correos de proveedores:** Gmail filtrado por los dominios de cada uno, con las promociones y novedades marcadas.
- **Configurar:** en cada proveedor puedes editar tu descuento (por defecto Garmin 20 % y el resto 30 %), las marcas, los dominios de correo y notas.
- **Copiloto:** busca en todos los catálogos ("¿quién tiene una Fox 36 Grip X2 y a qué costo?").
- **Plan del día:** recibe las mejores oportunidades y los correos de promociones.

## Política de marca

Blackline no hace descuentos, no los promociona y no participa en Cyber ni Black Friday: compite con fidelidad y atención personalizada.
- Todos los agentes tienen esta política como regla obligatoria: el de ventas, el de contenido, el Cerebro, el Copiloto y las noticias.
- Las rebajas de proveedores o de specialized.com son solo información interna para comprar mejor y anticipar lo que el cliente ve en internet.
- El pilar de contenido "Promociones" se reemplazó por **"Asesoría y experiencia"**.

## Resumen en cada pestaña

Cada pestaña (Hoy, Tareas, Calendario, Compras, Negocios, Proyectos, Contactos y Redes) parte con un **resumen**:
- una frase con lo más importante ahora;
- 4 tarjetas con gráficos (tortas, anillos y barras); cada una explica qué significa el número;
- las tarjetas con › abren la parte de la pestaña que corresponde.

El botón **Ocultar** lo deja en una línea, y la app recuerda la elección por pestaña. En el celular las tarjetas se deslizan hacia el lado.

**Tareas** muestra las tareas como tarjetas: borde azul para Trabajo, violeta para Personal, la fecha en color y 🔥 en las urgentes. En el escritorio, las vencidas van a la izquierda; lo de hoy y los próximos 3 días, a la derecha. En **Inicio**, el Pipeline volvió a ser una torta por etapa.

## Agente de tareas

Cuando dictas o escribes una tarea, el agente la piensa antes de guardarla, como la habrías pensado tú:
- **Corrige el dictado.** Por ejemplo, «Makov» → Muc-Off.
- **Arma la tarea.** Pone título, fecha, hora, área, categoría, prioridad y los pasos en orden.
- **Busca al proveedor** en tus contactos, en los proveedores de Compras y en Gmail (cotizaciones, facturas, firmas con teléfono). Si no lo encuentra, deja la ficha lista para crearla y te dice qué falta.
- **Si es un pedido**, revisa el stock de Bsale, los catálogos de proveedores y, si está habilitado, internet. Con eso sugiere productos, formatos y cantidades con su motivo, y deja el mensaje para el proveedor listo para WhatsApp.
- **Propone un evento** en el calendario si conviene (una llamada o una visita).

Nada se crea hasta que tocas **✓ Crear todo**. Antes puedes corregir cualquier campo y las cantidades.

**Cómo usarlo:**
- En **Nueva tarea**, toca **✨ Pensar con el agente**. Si dictas algo de 7 palabras o más, se activa solo.
- En una tarea ya guardada, toca **✨ Repensar con el agente**: la tarea original se reemplaza por la nueva.

**Configuración (opcional, en las Propiedades del script):**
- `TAREAS_MODELO`: el modelo que usa el agente. Por defecto `claude-opus-5-5`, el más inteligente, a unos centavos de dólar por tarea. Con `claude-haiku-5-5` cuesta mucho menos, pero piensa menos.
- `TAREAS_WEB` = `no`: desactiva la búsqueda en internet. Si la búsqueda web no está habilitada en tu cuenta de Anthropic, el agente sigue sin ella.

## ¿Botón + o Copiloto?

- **＋ (Nueva tarea):** algo que hay que hacer. El agente de tareas la piensa y la arma completa.
- **✨ Copiloto:** preguntas («¿cuántas Levo quedan en L?») y órdenes para cambiar datos:
  - «corrige la negociación de X»;
  - «esa venta ya terminó hace semanas, sácala del pipeline»;
  - «registra una garantía de Y».

  El Copiloto busca el registro y te muestra cada cambio (antes → después) para que lo apruebes con un toque. Puede:
  - cambiar la etapa de una negociación, con la fecha real del cierre;
  - ajustar el valor o la próxima acción;
  - agregar notas a la negociación o a la ficha del cliente;
  - crear tareas.

Si escribes una orden de este tipo en ＋, la app te ofrece mandarla al Copiloto.

## Postventa automática

Cuando una negociación pasa a **Ganada** (desde la app, el pipeline o el Copiloto), el script agenda el seguimiento que fideliza al cliente:

| Cuándo | Tarea |
|---|---|
| El día de la venta | Entrega y ajuste a medida |
| Día 2 | Registrar la garantía en Specialized y la bici en la bitácora |
| Día 7 | Llamar al cliente: cómo le va y dudas de uso |
| Día 30 | Invitarlo a la revisión gratuita (reapriete y ajuste) |
| Día 45 | Pedirle una foto o reseña para Redes, con su permiso |

- Si registras una venta antigua (con su fecha real), solo crea los pasos que aún no pasaron.
- Las tareas quedan a las 10:00 y aparecen en Hoy y en el Calendario.
- Se crean una sola vez por negociación.
- Se desactiva con la propiedad `POSTVENTA` = `no`.

## Campañas 1 a 1

En **Contactos → 📣 Campañas** eliges un objetivo:
- mantención de temporada;
- reactivar clientes;
- seguimiento de interesados;
- invitación a salida o test ride;
- foto o reseña.

La app arma la lista con tus perfiles y negocios, y un mensaje personal para cada cliente (con su nombre, su bici o su interés). Lo revisas, lo envías por WhatsApp con un toque y queda registrado en la ficha. La barra muestra el avance. Los mensajes siguen la política de la marca: asesoría y experiencia, nunca descuentos.

## Estudio: fotos atingentes

- **El agente mira las fotos antes de usarlas.** Para cada lámina reúne candidatas de estas fuentes:
  - tu Instagram;
  - el banco de Drive y tus carpetas extra;
  - las fotos oficiales de producto de specialized.com/cl;
  - las miniaturas de los videos de Specialized University;
  - Pexels, solo para paisajes.

  Las revisa con visión y les pone nota del 0 al 10. Descarta lo que no corresponde: bicis sin motor cuando se habla de e-bikes, bicis de niños o de ruta en temas de MTB, y fotos sin relación con el ciclismo (banderas, por ejemplo).
- **Si ninguna llega a 7, la lámina queda sin foto** y en «📸 Fotos que te pido» aparece qué sacar: bici, ángulo, lugar y luz. Con un toque se crea la tarea.
- **Carpetas de fotos:** en Redes → Estudio → «Carpetas de fotos» pegas el link de cualquier carpeta de Drive. Para usar las fotos de la cuenta de la tienda, comparte la carpeta con la cuenta dueña del script. El agente lee también las subcarpetas y usa sus nombres como contexto.
- **Biblioteca:** cada 12 horas se guardan en la hoja `Biblioteca` los videos nuevos de Specialized University y de Specialized (título, descripción y link), junto con las noticias de Pinkbike y Vital MTB. El agente de contenido los usa como base experta, sumados a un bloque de conocimiento técnico de MTB y e-MTB.
- **Configuración opcional:** la propiedad `ESTUDIO_MODELO` cambia el modelo que elige las fotos. Por defecto es `claude-opus-5-5`.
- **Versión:** en ⚙️ Ajustes → Versiones ves la versión de la app y la del script, y si falta actualizar.

## Ventas reales (Bsale)

Con `BSALE_TOKEN` en las propiedades del script, cada hora se copian las ventas de Bsale a la hoja `Bsale ventas`: boletas, facturas y notas de crédito (estas restan), con una fila por producto vendido. La primera vez trae los últimos 12 meses por partes. Para traerlos de una vez, ejecuta `sincronizarVentasBsale`.

Dónde se ve:
- **Compras → 📊 Ventas y rotación:**
  - ventas de hoy, la semana y el mes, comparadas con el mes anterior a la misma fecha y con el mismo mes del año pasado;
  - ticket promedio y ventas por mes (12 meses);
  - lo más vendido en 30 días;
  - **reponer pronto**: el stock alcanza para 30 días o menos según el ritmo de venta; con «＋ Pedido» el agente arma el pedido;
  - **stock quieto**: productos con stock y sin ventas en 90 días;
  - mejores clientes de los últimos 12 meses.
- **Inicio:** «Ventas del mes» usa las ventas reales de Bsale.
- **Ficha de cada cliente:** «🧾 Compras en tienda». Busca las compras por correo, teléfono o RUT.
- **Agentes:**
  - el Copiloto tiene `ventas_tienda` y `compras_cliente`;
  - el agente de tareas calcula los pedidos con las ventas reales;
  - el plan del día incluye ventas, qué reponer y el stock quieto.

## Nombres de los contactos de WhatsApp

Cuando un contacto llega solo con su número, el nombre se completa solo, en este orden:
1. **Tarjeta de WhatsApp:** el nombre de su perfil o el de tu agenda del teléfono (Meta la envía una vez al conectar; queda en la hoja «WA agenda»).
2. **El chat:** el agente lo busca en la conversación (cómo se presenta, cómo firma, lo que responde si le preguntas el nombre o cómo lo saludas tú).
3. **Contactos → 📇 Contactos sin guardar:** los que no tienen ninguna pista. Ahí escribes el nombre, se lo preguntas por WhatsApp con un toque (cuando responda, el agente lo guarda) o pides al agente que revise esos chats de nuevo.

Nunca se pisa un nombre que ya existe: solo se completan los que están vacíos o son un número.

## Chat en la ficha del contacto

En **Contactos**, al abrir un contacto, la pestaña **💬 Chat** (entre Resumen y Perfil) muestra toda la conversación de WhatsApp guardada: mensajes en vivo, el historial que compartió Meta y los chats importados. Debajo puedes clasificar al contacto con un toque (Cliente, Proveedor, Institución, Equipo, Otro o Ignorar).

## Depurar contactos de WhatsApp

**Contactos → Lista → 🧹 Depurar.** Primero muestra qué haría, sin cambiar nada. Al confirmar:
- **Se archivan:** quienes no están guardados en tu teléfono, los que no tuvieron conversación, los de conversación de un solo lado y los que consultaron, se les respondió y no volvieron a escribir.
- **El agente revisa** a los que están guardados y tuvieron una conversación de ida y vuelta: si se habló de comprar un producto o un servicio, abre la negociación en el Pipeline (aunque sea antigua; si ya compró, te pide confirmarlo); si no, los archiva.
- **No se tocan:** chats de los últimos 30 días, quien tiene una negociación abierta, proveedores, instituciones, equipo y contactos de correo.

Archivar no borra: quedan en el filtro «🗄️ Archivados» (hoja «Depuración» con el motivo) y vuelven solos si escriben de nuevo. «Restaurar archivados» lo deshace.

## Archivo de fotos

**Redes → Estudio → 📥 Subir fotos.** Elige una carpeta completa (por ejemplo, tu Google Fotos descargado, con subcarpetas) o fotos sueltas desde el iPhone. La app achica cada foto a 2048 px, la guarda en tu Drive (carpeta «Fotos subidas» del banco) y la anota en la hoja «Fotos». Si se corta, vuelve a elegir la misma carpeta: las ya subidas se saltan. Al terminar puedes borrar la copia de tu computador.

Cada 10 minutos la IA (Claude Haiku, ~US$0,0005 por foto) mira las fotos sin descripción y escribe qué se ve y sus etiquetas. Con eso el Estudio encuentra «Levo en sendero con barro» aunque el archivo se llame IMG_4821.jpg. Las carpetas de Drive que agregues en «Carpetas de fotos» se suman al archivo cada hora (y al agregarlas).

## Pestaña Chats

**Contactos → 💬 Chats** muestra todas las conversaciones de WhatsApp como en el teléfono: la más reciente arriba, con el último mensaje y la hora. Al tocar una se abre la conversación completa (en el computador, al lado; en el celular, a pantalla completa con «‹» para volver), con botones para abrir WhatsApp, ver la ficha y clasificar al contacto. Hay buscador por nombre, número o texto del mensaje, y un botón para ver también los archivados.

## Selección múltiple y acciones rápidas en Contactos

- **Lista:** cada contacto tiene una casilla a la izquierda (y una arriba para marcar todos los del filtro). Con contactos marcados aparece una barra: Archivar, Desarchivar, Etiquetar, Mover a grupo (tipo) y Eliminar. Los botones 🗄️ Archivar y ↩️ Desarchivar también están junto a 🧹 Depurar. Todo corre en segundo plano.
- **Ficha:** sobre «Próximo paso» hay botones pequeños: 💬 Ver chat, 🏷️ Etiquetar, 🗂️ Grupo, 🗄️ Archivar/↩️ Desarchivar, 🧠 Analizar y 🗑 Eliminar. Las flechas ‹ › arriba pasan al contacto anterior o siguiente (orden alfabético de la lista que estás viendo).
- **Depurar** se revisa en segundo plano: puedes cerrar la ventana y te avisa cuando está.
- **Chats:** botón «⏳ Sin responder» (el cliente escribió último) y punto verde en los que te escribieron en la última semana; desde la conversación puedes crear negocio o tarea, o pedir al agente que la analice. Desde una negociación, «💬 Ver chat».

## Agente comprador (Compras)

El buscador de Compras interpreta lo que escribes («pastillas para Levo 4», «lubricante para barro»), busca con varias consultas en los catálogos de todos los proveedores y de Specialized, cruza con tu stock, la rotación en Bsale, los clientes que lo pidieron y las promociones vigentes, y recomienda qué comprar, a quién y cuántas unidades. Cada recomendación tiene «＋ Tarea de pedido». La búsqueda simple aparece al tiro debajo. En «Ventas y rotación → Reponer pronto», el botón «🧠 Proveedores» lanza esta búsqueda.

## Estudio: menos fotos pedidas

El director creativo recibe el inventario de tu archivo de fotos (con la descripción de la IA) y el stock real de Bsale. Diseña con lo que existe: tus fotos, las oficiales de Specialized y stock para paisajes; acepta fotos coherentes aunque no sean exactas (nota 5 o más) y pide como máximo una foto por pieza. Las láminas sin foto se diseñan como texto, lista o dato.

## Venta perdida (cierre por pérdida)

Un solo lugar para avisar que una negociación se cayó: **❌ Perdida** en la negociación (también al arrastrarla en el pipeline, en el repaso rápido, en la ficha del contacto, en el panel de Chats y cuando el Copiloto propone marcarla perdida). Al confirmar:

- **Tareas**: se listan las pendientes de esa venta (las que llevan su código N-…, el `[id]` del contacto o su nombre) y se cancelan las marcadas. No toca la postventa de compras anteriores ni tareas de otra negociación.
- **Calendario**: el script busca los próximos 180 días de eventos que nombran al cliente (nombre y apellido, empresa o teléfono) y borra los marcados. Los que se repiten o son de calendarios ajenos se avisan para borrarlos a mano. Los recordatorios de tareas se van solos al borrar la tarea.
- **Agente**: se apaga la «idea de respuesta» y el cliente sale de «Esperan respuesta». Durante 180 días el agente no reabre la venta ni crea tareas salvo que el cliente vuelva a escribir después de la pérdida (entonces sí es una oportunidad nueva).
- **Cliente**: etiqueta «Venta perdida» y nota «❌ Venta perdida» en su historial con el resumen.
- **Reintento**: se sugiere según el motivo (Sin stock 1 mes, No respondió/Postergó 3, Precio/Otro 6, Compró en otro lado 12) y deja la tarea «♻️ Retomar a …» y la próxima acción en la negociación.
- **Tableros**: tasa de cierre, motivos de pérdida y pronóstico se recalculan solos con el estado «Perdida».

Ops del script (nivel 32): `eventosContacto` y `perderNegocio`.

## Etapas después del pago (seguimiento, entrega y postventa)

Una venta se da por **ganada cuando el cliente paga**, pero muchas veces hay que pedir la bici o armarla antes de entregarla. Por eso el pipeline sigue después del pago:

- **🏆 Ganada · seguimiento**: pagó y falta entregar. Al marcar Ganada la app pregunta la fecha de pago y si ya se la llevó. Si no, pide la entrega estimada y crea la tarea «📦 Entrega a … (pedir, armar y avisar)» y el próximo paso «📦 Coordinar la entrega».
- **✅ Entregada**: se la llevó. Desde la fecha real de entrega se agenda la postventa: registrar la garantía (día 1), llamada a los 7 días, revisión gratuita de los 30 días y foto o reseña a los 45.
- **🤝 Postventa**: a la semana de la entrega pasa sola (revisión diaria del script). Se ve en el pipeline hasta 90 días después de la venta.

Las tres cuentan como venta ganada en los tableros, con la **fecha del pago** (no la de entrega). Pasar directo a Entregada desde una etapa abierta registra también la fecha de ganada.

El agente ya no abre una negociación nueva cuando un cliente con una venta ganada en los últimos 120 días escribe por el saldo, el pedido, la entrega o la garantía: actualiza el próximo paso de esa venta. Si pide otro producto distinto, sí abre una nueva. En la pestaña Datos de cada negociación hay un botón para eliminar duplicados.

Las negociaciones abiertas que ya duplicaban una venta ganada (mismo cliente, o el mismo nombre guardado dos veces con casi el mismo producto) se unen solas: al abrir la app (una vez por sesión) y en la revisión periódica del script. Queda la nota «🔗 Negociación unida» en el historial del cliente.

Ops del script (nivel 33–34): `negocioBorrar`, `unirDuplicados`; `negocio` acepta `entrega` y `fechaGanada`.

## Inicio (diseño v2, pensado para 1920×1080)

En pantallas de computador (≥1600 px de ancho y ≥760 de alto) el tablero ocupa exactamente el alto disponible, en dos filas, sin bajar:
1. Ventas del mes (50 %) · Avisos post-it (20 %) · Pipeline (30 %).
2. Tareas de hoy · Agenda · Requieren atención · Instagram · Contactos.
Debajo, como complemento, las noticias en tarjetas con imagen de portada (del feed o de la imagen og:image de la nota).

- **Ventas**: solo lo boleteado, igual que «Ventas del mes» en Bsale: boletas y facturas menos notas de crédito. No suman notas de venta, cotizaciones, guías de despacho, pedidos web ni servicio técnico (`ex_bsvEsVenta_`).
- **Clima**: el widget de la franja del plan usa el pronóstico de yr.no (api.met.no): temperatura, máx/mín, lluvia en mm, viento, las próximas horas y mañana. Tocarlo abre el detalle.
- El Copiloto en computador está en el encabezado (botón «Copiloto»), sin botón flotante.

## Inicio (diseño v1)

El Inicio es un tablero tipo «bento» con módulos de distinto tamaño y forma:

- **Ventas del mes** (tarjeta principal, oscura): total del mes desde Bsale, comparación con el mes anterior a la misma fecha, barra de avance contra la meta (o contra el mes anterior completo si no hay meta) con la marca del ritmo necesario, gráfico acumulado día a día contra el mes anterior, y hoy/semana/proyección. La meta se fija tocando «Fijar meta» (se guarda en el script, propiedad `EX_META_VENTAS`, op `metaVentas`). Sin Bsale usa las negociaciones ganadas.
- **Avisos de la tienda** como post-it amarillo, siempre a la vista.
- Tareas de hoy (anillo + constancia de 2 semanas), Agenda (línea de tiempo y próximos días), Requieren atención, Pipeline (embudo por etapa), Contactos e Instagram.
- Complementario: clima y noticias.

Se quitaron del Inicio: sugerencias del asistente, mis próximas tareas, el radar y Specialized Chile (siguen en Hoy, Tareas y Compras).

## Conexiones y automatizaciones (nivel 37, app v51)

- **Buscador global** (Ctrl+K o ⌕ en el encabezado): contactos, negocios, tareas, avisos y secciones; Enter abre; la última opción le pasa la búsqueda al Copiloto.
- **Tareas ↔ Negocios ↔ Contactos**: las tareas que vienen de una negociación o un cliente muestran chips «🤝 negocio» / «👤 cliente» que los abren.
- **Agenda ↔ Contactos**: los eventos que nombran a un cliente abren su ficha.
- **Pipeline del Inicio**: torta por etapa; cada etapa abre Negocios filtrado por esa etapa (chip «Etapa: … ✕»).
- **Ventas → Compras**: «Ver ventas y rotación ›» en la tarjeta de ventas.
- **Bsale → Pipeline (automático)**: si quien compró (boleta o factura de los últimos 4 días) tiene una negociación abierta, el próximo paso pasa a «🧾 Compró en Bsale (…): ¿marcar Ganada?» y la compra queda en su historial. No se marca sola.
- Clima de yr.no también en Hoy. Estilo de tarjetas unificado en todas las pestañas.


## Diseño nuevo (propuesta, app v53) — se cambia en ⚙️ Ajustes → Diseño de la interfaz

Solo cambia la interfaz; los datos y funciones son los mismos. Con «Clásico» se vuelve al diseño anterior.
- Barra lateral agrupada: Día a día (Inicio, Hoy, Tareas, Calendario) · Ventas (Negocios, Contactos, Compras) · Marca (Redes, Proyectos).
- Bajo el título de cada pestaña, una línea que explica para qué sirve.
- Resumen de cada pestaña: una línea de aviso + 4 tarjetas con la misma anatomía (etiqueta · cifra · comparación · gráfico · pie). Las explicaciones están en la «i».
- Negocios: Pipeline abierto (barra por etapa, pronóstico, ticket, estancados) · Ganado este mes (barras por mes, % vs mes anterior, ciclo de venta) · Tasa de cierre 90 días (ganadas/perdidas, motivo de pérdida más común) · Requieren atención (monto en juego y los 3 más urgentes). Tablero de columnas más limpio.
- Contactos y Redes: el análisis detallado queda plegado («Mostrar ▾»), se recuerda abierto/cerrado.

## Un solo Cerebro con skills (nivel 39 · app v56)

Antes cada «agente» (Copiloto, agente de ventas, agente de tareas, comprador, fotos, estudio, plan del día, noticias, asistente) llamaba a Claude por su cuenta, con su propio modelo. Ahora todo pasa por **una sola puerta**: `ex_ia_(skill, cuerpo)` en `apps-script/Extras.gs`.

- **Catálogo `EX_SKILLS`** (9 skills): conversar, plan_dia, seguimiento, tareas, compras, contenido, noticias, fotos, director_arte. Cada skill tiene nombre, para qué sirve, cuándo se activa (automática o manual), dónde aparece en la app y su nivel (rápido = Haiku 5.5, experto = Sonnet 5.5).
- **La puerta** pone la política de marca, elige el modelo según la skill, reintenta si Claude está saturado (429/5xx), usa el respaldo automático en modelos no Haiku y **anota el consumo** por skill y día (`EX_USO_yyyy-MM-dd`, 35 días), en US$ según los precios de la API.
- **Modelos**: `CEREBRO_MODELO` (rápido) y `CEREBRO_EXPERTO` reemplazan a las propiedades sueltas. Las antiguas (`TAREAS_MODELO`, `COPILOTO_MODELO`, etc.) siguen teniendo prioridad si existen; la pestaña Cerebro muestra qué modelo usa cada skill.
- **Control**: las skills automáticas se pueden pausar (`EX_SKILLS_PAUSA`) y hay un tope diario en US$ para lo automático (`CEREBRO_TOPE_USD`); lo que pide el usuario siempre funciona.
- **Chat con carga progresiva**: el chat del Cerebro ve un índice corto de skills y, cuando el pedido calza, llama a `leer_skill` para cargar las instrucciones completas (tareas, compras, seguimiento, plan_dia, contenido, redes, semana) y las sigue con sus herramientas. No paga esas instrucciones en cada mensaje.
- **App**: nueva pestaña **Cerebro** (Inteligencia) con las skills, su consumo de 30 días, interruptores de pausa y tope; «Copiloto» pasa a llamarse **Cerebro**; **Guía de la app** (botón **?**, se muestra sola la primera vez en cada equipo) para que cualquiera del equipo entienda la app en un minuto.
- Operaciones nuevas: `skills` (estado y consumo) y `skillsConf` (`{pausa:[ids], tope:US$}`).

## Usuarios: Admin y Piso de venta (nivel 40 · app v57)

- **Cuentas**: Admin (todo, igual que antes) y Piso de venta. Se crean en ⚙️ Ajustes → Usuarios. Mientras no existan, la app funciona como siempre.
- **Servidor** (`app_extra_` en Extras.gs, puerta de entrada que llama WebApp): contraseñas con hash SHA-256 iterado y sal (`EX_USUARIOS`), sesión firmada HMAC-SHA256 (`EX_SES_SECRETO`) con versión por cuenta (cambiar la clave cierra sus sesiones), duración 30 días Admin / 14 días Piso, bloqueo de 10 min tras 6 intentos fallidos.
- **Permisos del Piso de venta** (lista blanca `EX_OPS_PISO`): sin ventas de Bsale de la tienda, metas, proveedores/costos, compras con IA, planillas de precios, gasto del Cerebro, ni acciones masivas (depurar, lotes, unir duplicados, importar). Sí: tareas, calendario, contactos y chats, negocios, redes, avisos (solo lectura), stock, Specialized y el chat del Cerebro sin las herramientas de cifras (`EX_TOOLS_SOLO_ADMIN`). De `global` se quitan compras, plan del Cerebro y fuentes; de `google`, los correos.
- **App**: pantalla de ingreso; el Piso de venta parte en **Hoy** (sin Inicio, Compras ni Cerebro) con un panel propio: 4 pasos para empezar, avisos, calendario del mes, rutina diaria (editable por dispositivo), clientes que esperan, seguimientos por etapa (sin montos), tareas, próximos 7 días, redes y contactos. Las tareas del área «Personal» no se muestran. Guía propia para el equipo. El Admin puede ver el Hoy del Piso desde Ajustes → Usuarios.
- **Si se olvida la clave Admin**: Apps Script → Configuración del proyecto → Propiedades del script → borrar `EX_USUARIOS` y volver a crearlas desde la app.
- **Límite conocido**: las acciones propias de WebApp (leer/guardar tareas) solo piden el link y la clave del dispositivo, no la sesión. Las tareas no tienen datos financieros.

## Diseño con menos texto (app v58)

- **Tareas → Tablero** (vista por defecto en el diseño nuevo): columnas Atrasadas · Hoy · Mañana · Esta semana · Después · Sin fecha. Tarjetas compactas con ícono de color por categoría (`CAT_ESTILO`), días de atraso, hora, subtareas, urgencia y avatar del cliente o negociación vinculada. Acciones de un toque: ✓ hecha, ↷ mañana / ↶ hoy (con Deshacer), ▶ foco. Arrastrar una tarjeta a otra columna la reprograma. «＋» en cada columna crea la tarea con esa fecha. Tecla **N** = nueva tarea.
- Una franja de una línea reemplaza los 4 recuadros de resumen de Tareas: avance de hoy, racha, carga de los próximos 7 días (cada barra abre el día) y pestañas.
- Contactos: los avisos largos pasan a una fila de indicadores compactos; los 8 indicadores quedan en una sola fila en pantallas grandes. Resúmenes por pestaña más bajos.

## Contactos y Redes con portada (app v59)

- Mismo lenguaje que el Hoy del Piso de venta: portada con el foco del día y acciones, 4 pasos «Empieza por aquí» y un mosaico de tarjetas que se tocan.
- **Contactos → Resumen** (`baseResumenV2`): dona por tipo y % con perfil; pasos Responder · A quién escribir · Clientes fríos · Sin guardar; tarjetas Esperan respuesta, Ciclo de vida (dona), A quién escribir, Contactos nuevos (8 semanas + chats y tiempo de respuesta), Listas inteligentes y Qué andan buscando (disciplinas).
- **Redes → Resumen** (`redesResumenV2`): seguidores con línea de alcance y anillo de constancia semanal; pasos Publicar hoy · Por grabar · Clientes desde IG · Banco de ideas; tarjetas Alcance 30 días (días con publicación marcados), Próximos 7 días (íconos por formato, ＋ para planificar), Flujo de contenido, Qué formato funciona, Cuándo publicar y Mejores publicaciones.
- El análisis completo anterior queda en «Más análisis» al final de cada portada (nada se perdió). El resumen de 4 recuadros de esas pestañas no se muestra cuando hay portada.

## Diseño sobrio (app v61)

Basado en un estudio visual de los 20 CRM de referencia (Linear, Attio, HubSpot Canvas, Fluent 2, Salesforce SLDS 2, Pipedrive, entre otros):
- **Íconos de línea en vez de emojis** en botones, pestañas, títulos y pasos (`iconizar`, `EMO_IC`, ~45 íconos nuevos en `ICONS`). Nunca toca el contenido escrito por personas (tareas, chats, avisos).
- **Superficies**: grises fríos, borde de 1px sin sombra, radio 12 en tarjetas y 8 en botones; fondo plano sin degradados; portadas planas.
- **Tipografía**: títulos de página 24px/650, tarjetas 14px/600, números 650.
- **Pestañas subrayadas** (estilo Linear/HubSpot) en vez de cápsulas; menú lateral con estado activo gris.
- **Avisos** como tarjeta sobria (sin post-it); **progreso** como número + barra fina en vez de anillos grandes; **avatares** en tonos tenues estables por nombre.
- Encabezado con íconos (buscar, ayuda, actualizar, ajustes); duplicados quitados en Contactos → Lista.

## Empezar mi día (app v64)

- Botón **Empezar mi día** en Hoy (Admin y Piso de venta), con el número de pendientes. Abre un pop-up que muestra una cosa a la vez: clientes que esperan respuesta, tareas atrasadas y de hoy, y negociaciones que necesitan un empujón.
- Cada tarea tiene: **Hecha**, **Posponer** (mañana, próximo lunes, en una semana u otra fecha), **Esperando respuesta** (cambia el estado y vuelve en 2 días), **Temporizador**, **Cancelar tarea** y **Saltar**.
- **Cancelar** cierra la tarea con la nota «❌ Cancelada el …» al inicio: queda en el historial pero no cuenta como hecha (`esCancelada`).
- Para el Piso de venta no se muestran montos de las negociaciones.

## Capa Dribbble (app v65)

Basada en el análisis de unos 300 diseños de Dribbble (búsquedas: crm, crm-dashboard, sales-dashboard, retail-dashboard, crm-mobile-app, task-management-app, daily-planner-app, pipeline-kanban, contact-profile, ai-assistant-dashboard).
- **Hoy**: portada oscura (`pv-hero hz`) con el saludo, una línea de foco, el botón blanco **Empezar mi día** como acción principal, acciones secundarias más chicas, anillo de avance del día (`hzAnillo`) y clima. «Empieza por aquí» pasa a ser una franja de números con divisores, sin cajas sueltas.
- **Empezar mi día**: título grande, **Hecha** a todo el ancho, Posponer · En espera · Temporizador parejos, Cancelar y Saltar como enlaces; cada paso entra deslizándose.
- **Negocios**: columnas en bandeja gris con una barra de color arriba; las etapas vacías se vuelven una franja vertical angosta (se abren al arrastrar). Tarjetas (`kc5`) con avatar, producto, monto destacado, próxima acción y «N d en etapa»; borde ámbar a los 7 días y rojo a los 14 o si requiere atención. El Piso de venta no ve montos.
- **Tareas**: la franja superior queda en una sola línea.
- **Cerebro**: recomendaciones con borde violeta. **Celular**: píldora detrás del ícono activo en la barra inferior.

## Empezar de cero (app v66 · script nivel 41)

- **Ajustes → 🧹 Empezar de cero** (solo Admin). Muestra la lista antes de hacer nada:
  - **Tareas pendientes**: marcadas por defecto las vencidas, las de hoy y las sin fecha; las futuras y las que se repiten quedan sin marcar. Se **archivan** (se cierran con la nota «🗄️ Archivada al empezar de cero…»; no cuentan como hechas).
  - **Negocios**: quedan los abiertos desde el monto que elijas (por defecto $1.000.000) y los **Ganados aún no entregados**; salen los abiertos más chicos o sin monto y los ya **Entregados / Postventa**. Se sacan con `negocioBorrar`, que deja anotado «🗑 Negociación eliminada» en la ficha del cliente. Las perdidas no se tocan.
  - **Mensajes anteriores**: guarda la fecha de inicio (`EX_INICIO`, op `inicio`, viene en `global.inicio`). «Clientes que esperan» solo cuenta ideas de respuesta desde esa fecha (`inicioApp`).
- Las tareas nuevas siguen saliendo solas de los mensajes de WhatsApp que llegan (agente) y de lo que se anote.

## Archivar negocios (app v68)

- **Archivar** = sacar del pipeline lo que ya no está activo. Se guarda como etapa Perdida con motivo «Archivada · fecha» (op `negocio`, permitida al Piso de venta), pero **no cuenta como venta perdida** (fuera de tasa de cierre y motivos) — `esArchivada(n)`. Filtro nuevo **🗄️ Archivadas**; desde la ficha se puede **Reabrir**.
- Botón **🗄️ Archivar** en las acciones de cada negocio abierto (Admin y Piso). **Eliminar** queda solo para el Admin (duplicados o errores).
- **Negocios → 🗄️ Limpiar** (Admin y Piso): lista con casillas; por defecto salen los abiertos **sin movimiento hace más de 21 días** o de **menos de $1.000.000** (el Piso no ve montos: solo días). Los ganados por entregar se quedan.
- **Empezar de cero** ahora archiva en vez de eliminar, con los mismos criterios.
- Las ventas **Entregadas** salen solas del tablero a los 30 días (antes se quedaban para siempre); Postventa a los 90.

## Proveedores fuera del pipeline, voz al Cerebro y registro de errores (app v69 · script nivel 42)

- **Proveedores**: las negociaciones cuyo contacto es **Proveedor** no aparecen en el pipeline ni en sus cifras (`negocios()` las filtra; `negociosTodos()` las incluye). Se ven en **Compras → 🤝 Con proveedores**. En el script, el agente ya no abre negociaciones a contactos Proveedor, Institución o Equipo.
- **Voz al Cerebro**: botón 🎙️ en el chat del Cerebro y chip «Dictar actualización». Si el navegador permite dictado (Chrome), transcribe en vivo y envía al terminar; si no (iPhone en modo app), usa el micrófono del teclado y luego enviar. El mensaje va con instrucciones (`VOZ_PREF`/`VOZ_INSTR`) para responder **Entendí / Voy a hacer** y proponer cada acción. La respuesta se lee en voz alta (botón **🔊 Escuchar**; se desactiva con `LS.vozLeer = 'no'`) y trae **Confirmar todo**, que aplica de una vez: crear tarea, nota en la ficha, cambio de etapa/valor/próxima acción, negociación nueva y **contacto nuevo** (`crear_contacto`, tipo nuevo en `proponer_accion`).
- **Último error**: los errores de pantalla se guardan (`LS.ultErr`) y se ven en Ajustes → 🐞 Último error, para diagnosticar.

## Cerebro con vocabulario de ciclismo y opciones de compra (app v70 · script nivel 43)

- `EX_GLOSARIO_BICI` va primero en las instrucciones del Cerebro: Di2 (y cómo lo escribe mal el dictado: «de dos», «D2»…), cables E-TUBE EW-SD50 (11 v) y EW-SD300 (12 v), AXS, modelos Specialized, repuestos comunes.
- Regla nueva: si una tarea es conseguir un repuesto o producto, el Cerebro busca en el mismo turno opciones de compra (stock de la tienda, catálogos de proveedores, planillas subidas y correos de proveedores) y las deja en el detalle de la tarea. Andes Industrial (Shimano) no tiene catálogo web abierto: para que aparezcan sus productos, sube su lista de precios como Google Sheets o CSV a la carpeta de Drive «Fuentes» (o conéctala en Inicio → Fuentes).
- La versión corta de esto también va en las instrucciones del dictado (`VOZ_INSTR`), así que funciona aunque el script aún no esté actualizado. El Piso de venta no tiene las herramientas de proveedores y costos.

## Dictado sin cortes ni repeticiones (app v71)

- El micrófono del Cerebro escucha frase por frase y se vuelve a encender solo en las pausas: no corta mientras piensas. Termina cuando tocas el micrófono otra vez (o a los 3 minutos) y recién ahí envía.
- En Android el navegador repetía el texto acumulado y el mensaje salía duplicado muchas veces; ahora cada frase se agrega una sola vez y el envío es único.

## Andes Industrial: confirmar que un repuesto existe (app v72 · script nivel 44)

- Herramienta nueva del Cerebro `buscar_andes` (`ex_andesBuscar_`): usa el buscador público de la web de Andes Industrial (el mismo que ve cualquier visitante, sin iniciar sesión) para confirmar si un producto Shimano o Continental existe en el distribuidor. Devuelve nombres de producto, **sin precios ni stock** (eso queda en el portal con la sesión de Gustavo). Caché de 6 horas.
- Regla: si el repuesto viene en variantes que solo cambian en un dato (largo de cable Di2, medida), el Cerebro propone el código y agrega a la tarea el paso para elegir la variante («medir en la bici el largo del cable actual antes de pedir a Andes»), sin inventar largos ni precios.
- Disponible para Admin y Piso de venta (no muestra costos).

## Enter en toda la app (app v73)

- Un solo manejador global (`botonPrincipal`): en un campo de una línea, **Enter** activa el botón principal de esa ventana o tarjeta. En un cuadro de texto de una ventana chica (detalle de actividad, nota, mensaje), en computador **Enter envía** y **Shift+Enter** hace salto de línea. En notas largas de las fichas de edición, Enter hace salto de línea y **Ctrl/⌘+Enter guarda**. En el celular los cuadros de texto siempre hacen salto de línea.
- Las ventanas emergentes abren con el cursor en el primer campo (en computador). Los botones principales muestran «↵» como pista.
- Los campos que ya tenían su propio Enter (agregar tarea, buscadores, Cerebro) no cambian.

## Ganada automática por lo que se anota (app v74)

- `senalGanada(texto)` detecta venta cerrada en lo que se registra en una negociación abierta: «confirmó la compra», «pagó la reserva / un monto de reserva», «abonó $…», «transfirió el pie», «compró la Levo», «se la lleva», «emitimos la boleta», «pagó el saldo». Ignora frases negadas o en futuro («va a pagar», «todavía no compra», «preguntó por formas de pago», «la compra el sábado»).
- `ganarPorTexto`: si hay señal, la negociación pasa sola a **Ganada · seguimiento** (fecha de hoy, entrega estimada en 3 días, tarea de entrega del script) con confeti y **Deshacer**. Aplica en la nota rápida de la ficha, en Registrar actividad, en la ronda de seguimiento y en Empezar mi día.
- Enter también activa el botón de los campos con micrófono/«+» (`.smart`).

## Cerebro más rápido y sin trabas (app v75 · script nivel 45)

- **Por qué fallaba**: el WebApp atiende las consultas de a una (candado del script). Si el Cerebro tarda mucho (varias herramientas una tras otra), la conexión del celular puede cortarse («Failed to fetch») y la consulta siguiente queda esperando hasta agotarse («candado»).
- **Script**: el Cerebro llama las herramientas que necesita **todas a la vez** en un mismo paso, y tiene un **tope de ~55 s**: pasado eso responde con lo que ya tiene (`tool_choice: none`).
- **App**: si el script está ocupado, se reintenta sola (hasta ~50 s para el Cerebro). Si se corta la conexión, el chat lo explica y muestra **↻ Reintentar**.
- **Dictado**: ya no repite la frase cuando Android la vuelve a entregar al reencender el micrófono, ni repite las palabras en que se unen dos frases.

## Calendario: Mes primero (app v76)

- La pestaña Calendario abre en **Mes** (antes Semana). Orden de las vistas: Mes · Semana · Año.
- En Mes va primero la grilla del mes (tocar un día abre su detalle) y debajo «Cifras del mes» con la comparación. El resumen de 4 tarjetas de la semana ya no se muestra en Mes ni Año.

## Enter también en el celular (app v77)

- En las ventanas chicas (Registrar actividad, notas, mensajes) **Enter envía también en el celular**. Las notas largas de las fichas siguen con salto de línea (⌘/Ctrl+Enter guarda).
- Android/iPhone: cuando el teclado está sugiriendo palabras, Enter llega como «salto de línea» (`beforeinput insertLineBreak`) y no como tecla; ahora eso también envía en esas ventanas. El teclado muestra la tecla «Enviar» (`enterkeyhint`).

## Cliente en cada tarea y contactos internos (app v78 · script nivel 46)

- **Tareas**: cada tarjeta del tablero (y cada fila de la lista) muestra arriba, en chico, el **cliente** relacionado (`clienteDeTarea`: el de la nota `[id]`, el de su negociación o el que se nombra en el texto).
- **Contactos internos**: los de tipo **Equipo** o cuyo nombre/empresa dice «Blackline» (ej. «Blackline Servicio Técnico») son comunicación interna. El agente ya no les crea negociaciones, tareas ni «espera respuesta» (`ex_esInterno_`; se pueden sumar nombres con la propiedad `CONTACTOS_INTERNOS`, separados por coma). En la app, sus negociaciones no aparecen en el pipeline y no salen en «Clientes que esperan».

## Productos de cada negociación (app v79 · script nivel 47)

- **Dónde**: ficha de la negociación → Resumen → «Productos que se negocian». Cada fila: nombre (editable), origen (Bsale / Manual / Encargo / Estimado, con SKU, stock y costo), cantidad − +, precio unitario con IVA (editable) y subtotal; ✕ quita; ✎ abre el detalle (nombre, cantidad, precio, costo neto, origen, SKU, nota).
- **Agregar**: «De Bsale» busca en el catálogo (precio y stock en vivo y, para el Admin, el **costo promedio** de Bsale `/variants/{id}/costs.json`); «A mano» agrega cualquier producto (por ejemplo un encargo). Si la negociación no tiene productos pero sí un producto anotado, ofrece agregarlo con un toque.
- **Cálculos**: total (con IVA) = valor de la negociación (se actualiza solo); para el Admin: costo, ganancia y margen sobre el precio sin IVA (los productos sin costo no cuentan, y se avisa). El Piso de venta ve solo el total y, si edita, los costos que había se conservan.
- **Guardado**: columna nueva Q «Productos (JSON)» de la hoja de negociaciones (`ex_itemsNeg_`). Las negociaciones nuevas con producto parten con ese producto como «Estimado».
- **Cerebro**: ve los productos en `ver_negociaciones` y los propone con `proponer_productos_negocio` (busca precio y SKU en Bsale; lo que no hay va como encargo). Se aprueban con un toque o con «Confirmar todo».

## Pesos chilenos y cliente escrito a mano (app v80 · script nivel 47)

- **Moneda**: el Cerebro tiene la regla de escribir todo en pesos chilenos ($1.234.567), nunca dólares. Al leer en voz alta, «$54.990» se dice «54990 pesos», «$9,0 M» «9,0 millones de pesos», «$180 mil» «180 mil pesos» (`decir` → `pesos`).
- **Nueva negociación / Datos**: el campo Cliente es un buscador (`ctoPickerHTML`/`bindCtoPicker`): busca por nombre, empresa, teléfono o correo mientras escribes, se elige con toque, flechas y Enter. Si el nombre no está, al guardar se **crea la ficha** (tipo Cliente) y se liga (`contactoDelPicker`); si es un teléfono, crea el contacto con ese número.

## De dónde vienen las ventas y asesoría a los 30 días (app v81 · script nivel 48)

- **Negocios → Resumen → «De dónde vienen las ventas»**: por origen (WhatsApp/agente, Instagram, Cerebro, web, a mano…): abiertas, ganadas, tasa de cierre (sin archivadas), ticket promedio (solo Admin) y días para cerrar (`origenNegHTML`).
- **Postventa**: la tarea de la revisión de los 30 días agrega «Asesoría (si no los tiene): …» con los accesorios típicos que no están entre los productos del negocio (casco, pedales, bolso/mochila, luces, tubeless, protecciones y, en e-bikes, cargador o batería extra). Nunca descuentos.

## Revisión general: eficiencia y diseño (app v82 · script nivel 48)

Revisión con tres análisis en paralelo (diseño y uso, eficiencia y errores, uso de datos y automatización).

**Eficiencia (app)**
- `enCurso`: las cargas de contactos, negociaciones e Instagram no se duplican si ya hay una en curso (el script atiende de a una consulta).
- `load()`: si llegan dos respuestas, gana la más nueva (`S.loadSeq`); al volver a la app se recarga como máximo una vez por minuto.
- Índices: `contactoPorId` usa un mapa; `interIdx` agrupa las interacciones por contacto y por negocio (`interDe`, `agenteDe`). Menos trabajo en cada pantalla con muchos contactos.

**Eficiencia (script)**
- El catálogo de Bsale ya no se sincroniza dentro de una consulta de la app (solo si está vacío o tiene más de 3 días); lo sincroniza la tarea de cada hora. Se lee una vez por ejecución.
- La base de contactos se lee una vez por ejecución (`ex_leerBase_` con memoria; se borra al escribir).
- Cachés: nunca se guarda JSON cortado (chats, correos de proveedores).
- Cerebro: desde los 40 s responde con lo que tiene y no corre más herramientas; respuestas más cortas (`max_tokens` 3000).

**Diseño**
- Celular: más espacio abajo para que los botones flotantes no tapen contenido; el «+» en Negocios abre un negocio nuevo; textos de «Empieza por aquí» sin cortes («Pendientes: 10 atrasadas · 2 de hoy»); acciones de la negociación en filas de 3; pestañas de la ficha deslizables; barra inferior con letra de 11 px.
- Cerebro: subtítulo en una línea, sugerencias en una fila deslizable, campo de texto más alto.
- Hoy en computador: las tarjetas no se estiran a la altura de la vecina. Contraste mayor en textos grises chicos. «N d» sin quiebre de línea.

## v83 · Conexión y Pipeline en Inicio
- «Sin conexión» aparece solo si de verdad no hay internet. Si el script está ocupado o responde con error, la app reintenta sola (≈2, 6 y 12 s) y, si sigue fallando, muestra «planilla ocupada · reintentar» (tocable; el detalle queda en Ajustes → último error).
- Al volver internet, la app recarga sola.
- Inicio en pantallas grandes: el Pipeline se compacta (y si hace falta oculta «Más cerca de cerrar») para que nada se monte; lo mismo con la tarjeta de ventas.

## v84 · Recompra de consumibles (script nivel 49)
- Contactos → Campañas → «🔁 Recompra de consumibles»: clientes a quienes por tiempo ya les toca reponer pastillas, cadena, cubiertas, sellante, lubricante, cassette o limpieza, según sus compras en Bsale.
- El intervalo de cada familia se calcula con tus clientes (mediana entre recompras, con al menos 6 casos); si hay pocos datos usa un valor estándar (pastillas 6 meses, cadena 9, cubiertas 10, sellante 4, lubricante 3, cassette 18, limpieza 4).
- Aparece quien pasó ese intervalo (hasta 2,5 veces; más que eso se da por perdido). Excluye «consumidor final», contactos internos y proveedores.
- Cada tarjeta muestra el stock de la tienda: el mismo producto, uno parecido, o «sin stock: conviene pedir antes de escribir».
- Mensaje listo y editable; lo envía una persona por WhatsApp o correo. Enviado u omitido queda guardado en el script (lo ven Admin y Piso) y no vuelve a aparecer hasta el próximo ciclo. Sin descuentos.
- El Cerebro tiene la herramienta `recompra_consumibles` («¿a quién le toca cambiar pastillas?»).

## v85 · Diagnóstico de conexión
- El aviso «sin conexión · ver por qué» se puede tocar: revisa si hay internet y si el script responde, y explica qué hacer según el mensaje que muestre Google al abrir el script (código pegado incompleto o duplicado, permisos pendientes o URL de implementación cambiada). Incluye botones para reintentar, cambiar el link y abrir el script.

## v86 · Enter en notas rápidas y «Ver chat» más certero
- Los cuadros rápidos (nota de la negociación, nota del contacto, pasos de una tarea) son formularios: Enter en el computador o «Enviar» en el teclado del celular siempre registran, sin depender del botón ＋.
- «Ver chat» busca la conversación por id del contacto, luego por teléfono y al final por nombre, y la abre aunque haya filtros o búsquedas activas en Chats. Si no existe, avisa en vez de quedar en la lista.

## v87 · Más rápido (script nivel 50)
- Guardar en segundo plano: archivar, mover de etapa, registrar actividad o nota, marcar «Hecho» el próximo paso, reagendar, clasificar un chat y nombrar un contacto se ven al instante. El script guarda detrás, de a uno y en orden; arriba aparece «guardando» mientras tanto.
- Si algo falla, el cambio se deshace en pantalla y aparece «Reintentar». Si intentas cerrar la app con cambios pendientes, el navegador avisa.
- Después de guardar, la app relee la planilla una sola vez (no en cada acción), y una lectura vieja ya no pisa un cambio recién hecho.
- Script: las notas y cambios de etapa actualizan solo la fila del contacto afectado (antes recontaba el historial completo de todos los contactos).

## v89 · Ventas del mes rediseñadas y fotos de noticias (script nivel 51)
- Tarjeta de ventas clara como el resto del Inicio: se destaca por la cifra grande y el acento azul, no por un fondo oscuro. A la derecha, Hoy / Esta semana / Proyección (con si queda sobre o bajo la referencia). Barra de avance verde cuando vas sobre el ritmo; la marca negra es el ritmo para llegar.
- Gráfico con valores en pesos en el eje, línea guía y punto al pasar el mouse, y un recuadro con el acumulado del día y el del mes anterior.
- Noticias de Google Noticias: el script pide el link original de la nota, así trae su foto de portada y al tocarla se abre directo. Si no hay foto, la tarjeta muestra el logo y nombre del medio.

## v90 · Redes renovado, Estudio que investiga y atajos de teclado (script nivel 52)
- **Resumen de Redes**: pulso en vivo de Instagram (seguidores, alcance e interacciones de hoy, se actualiza cada 5 minutos), «Lo que está funcionando» con las fotos reales de tus mejores publicaciones de 90 días (cuántas veces superaron tu alcance típico y por qué funcionaron), «Tus últimas publicaciones» comparadas con lo normal y «Qué aprendemos» con conclusiones y el siguiente paso. Script: op `igVivo` (las fotos de Instagram vencen, por eso se piden cada vez; caché de 5 min).
- **Estudio**: barra «¿Qué quieres crear hoy?» con ideas de un toque (Enter crea). Si el tema nombra un modelo Specialized, el script lee su ficha oficial en specialized.com/cl (descripción, destacados, componentes, tallas), la galería oficial del modelo (bici completa, motor, pantalla, link, etc.) y titulares de prensa; el Cerebro escribe con esos datos exactos y elige entre esas fotos. El editor muestra las fuentes consultadas y la pestaña «Fotos del modelo» al cambiar una foto.
- **Editor de piezas**: vista previa grande de la lámina; doble clic (o toque) la abre en pantalla completa con flechas, miniaturas y deslizar en el celular. ← → cambian de lámina.
- **Teclado en toda la app**: Esc cierra lo último abierto (visor → ventana → panel → Cerebro); Enter confirma; ? muestra los atajos; N nueva tarea; G + letra para ir a una sección (I inicio, H hoy, T tareas, C calendario, N negocios, O contactos, P compras, R redes, E cerebro).

## v91 · Estudio riguroso: investigación web, escritor experto y fotos exactas (script nivel 53)
- Nueva skill **Creativo de redes** (nivel experto, propiedad opcional `CREATIVO_MODELO`): escribe las piezas con esfuerzo alto y criterio de experto en redes (gancho con dato, una idea por lámina, beneficios traducidos al ciclista local, lámina útil para guardar, caption con gancho, valor, llamado y pregunta).
- Si la pieza nombra un modelo, antes de escribir se hace una **investigación web en vivo** (página oficial de lanzamiento, nota de prensa, 2 o 3 pruebas de medios reconocidos) contrastada con la ficha oficial de Chile; cada dato con su fuente y las dudas anotadas. Se guarda 24 h. Se puede apagar con la propiedad `ESTUDIO_WEB = no`.
- Corregido el conocimiento interno: la Levo 4 S-Works lleva motor S-Works 3.1 de 850 W (antes decía 2.2). La investigación manda sobre ese resumen.
- **Fotos exactas**: cada lámina de producto pide una vista (bici completa, motor, pantalla MasterMind, suspensión, SWAT…) y recibe esa foto oficial del modelo; no se mezclan fotos de otros modelos. Las fotos horizontales de la bici se muestran completas sobre su propia foto difuminada (sin cortar ruedas). Se evita el «Frameset» salvo que lo pidas.
- El editor muestra la investigación: fecha de lanzamiento, novedades verificadas, fuentes web y lo que conviene revisar.

## v92 · «Empezar mi día» sin esperas
- En «Tu día, paso a paso», Ya respondí, Hecha, Posponer, En espera, Cancelar tarea y Registrar pasan al instante a la siguiente; la planilla se guarda detrás, en orden (indicador «guardando» arriba). Si algo falla, se deshace y aparece «Reintentar».
- Lo mismo en el repaso de negociaciones («Guardar y siguiente»).

## v93 · Pipeline arreglado, arranque en una consulta y revisión visual (script nivel 54)
- **Pipeline horizontal otra vez**: el estilo de la ayuda de atajos (v90) usaba el mismo nombre que el tablero (`.kb`) y apilaba las columnas. Renombrado a `.atj`.
- Otros choques de nombres de estilo corregidos: la agenda del Inicio y la línea de actividad de las fichas (`.tl` → `.tline` en la agenda), el número de «Empezar mi día» y el gráfico de Seguimientos (`.pv-dn` → `.pv-cnt`), los colores del Kit de marca y los interruptores del Cerebro (`.sw` → `.swc`).
- **`tools/revisar.py`**: revisa la sintaxis de la app y del script y avisa de nombres de estilo definidos en dos lugares lejanos (para que no vuelva a pasar). Correr antes de cada publicación.
- **Abre más rápido**: op `arranque` del script entrega en una sola consulta extras, contactos, negocios, datos globales, contenido, Instagram, estrategia, leads y ventas de Bsale (antes 7 a 9 consultas en fila). Respeta los permisos de Piso parte por parte. Si el script es anterior, la app usa el método antiguo.
- Diseño: portada de «Hoy» clara como el resto (botón principal azul); barra de Negocios en el celular con el buscador a lo ancho; tarjetas del Calendario sin hueco; íconos parejos en la ficha de la negociación.

## v94 · «Tu día» renovado (script nivel 55)
- **Una tarjeta por cliente**: sus tareas, si espera respuesta y su negociación juntas (antes cada cosa era un paso aparte: 90+ pasos). Orden por prioridad (espera respuesta, valor de la negociación, tareas vencidas) y **foco de 12 tarjetas**; el resto queda «para después», con opción de seguir o pasarlas a la próxima semana.
- **Nunca aparecen**: el equipo (Tomás Allende, Isaías Godoy, Felipe Pizarro; propiedad `EQUIPO_NOMBRES`), proveedores, ignorados, archivados y silenciados. Al inicio ofrece archivar las tareas de ese tipo que ya existían.
- **«¿Qué pasó?» ejecuta**: el Cerebro (op `resolverPaso`) interpreta lo que escribes y la app lo aplica en toda la app: cerrar, eliminar o posponer tareas, mover o cerrar la negociación, ganada, próximo paso, tarea nueva, nota en la ficha, silenciar, clasificar. Pasa al instante a la siguiente tarjeta; se guarda detrás (con «Reintentar» si falla). Solo cambia el CRM: nunca escribe a clientes.
- **Botones rápidos**: Ya respondí · Todo listo · Mañana · Próx. semana · No compra · quitar · Silenciar · Eliminar tarea(s). Las casillas cierran tareas sueltas.
- **Silenciar contactos** (op `silenciar`, propiedad `EX_SILENCIO`): el agente sigue guardando sus mensajes pero no crea tareas, negociaciones ni «espera respuesta». Se quita desde la ficha («Quitar silencio»).
- **Agente**: proveedores y equipo nunca generan tareas ni «espera respuesta».
- **«Ya respondí» sincronizado**: se lee de la ficha (✅ Respondido), así vale igual en el Mac de la tienda y en el teléfono.

## v95 · «Tu día» realizable: limpieza automática y tiempo disponible (script nivel 56)
- **Limpieza automática al abrir** (una vez al día, con «Deshacer la limpieza»): archiva tareas del equipo, proveedores o silenciados; archiva tareas de clientes cuya negociación ya se cerró; une tareas repetidas del mismo cliente (texto parecido); pasa a «Sin fecha» las tareas vencidas hace más de 14 días que no son urgentes ni están en curso (siguen en Tareas). Descarta respuestas sugeridas de hace más de 10 días.
- Todo en **una sola consulta** (op `tareasLote`: cambia muchas tareas a la vez; columnas A, J, K, L y O, sin tocar fórmulas).
- **Portada**: cuántos pendientes había, cuántas tarjetas quedan, qué se resolvió solo y **¿cuánto tiempo tienes ahora?** (10 min · 30 min · 1 hora · Todo el foco): elige las tarjetas más importantes que caben en ese tiempo (estimación por tarjeta: responder 3 min, negociación 4, tarea pequeña 5 / mediana 15 / grande 40). Durante el recorrido muestra los minutos restantes.

## v96 · Tarjetas de «Tu día»: Ganada y teléfono a la vista
- Botón **Ganada** en cada tarjeta de cliente: marca la negociación como ganada (o crea la venta ganada si no había negociación), cierra sus tareas y lo da por respondido. Queda en seguimiento hasta la entrega, como siempre.
- **Teléfono visible** bajo el nombre (también en chats sin ficha completa, sacado del número de WhatsApp), con formato +56 9 XXXX XXXX; al tocarlo se copia para buscarlo en WhatsApp o en Bsale.

## v97 · Próximo paso sin fallas silenciosas y espacio en la hoja Tareas (script nivel 57)
- **Próximo paso**: se guarda al instante (en segundo plano) y la ventana se cierra; la tarea del calendario va aparte. Si la tarea no se puede crear, el próximo paso queda guardado igual y aparece un aviso con el motivo exacto. En ventas ganadas, entregadas o en postventa sugiere un paso de esa etapa (coordinar entrega, llamar, revisión de 30 días) en vez de «Enviar el primer mensaje».
- **Hoja Tareas llena**: tiene 397 filas (4 a 400) y las tareas hechas siguen ocupando la suya. El script informa cuántas filas hay usadas, hechas y libres (`tareasCap` en extras). Con menos de 25 libres aparece un aviso en Inicio, Hoy y Tareas; en Ajustes hay una tarjeta «Espacio en la hoja Tareas».
- **Liberar espacio** (op `liberarTareas`, solo Admin): copia las tareas hechas o canceladas cerradas hace más de 14 días a la hoja «Tareas archivadas» y deja su fila libre (solo columnas de datos; las fórmulas no se tocan). Las pendientes no se tocan.

## v98 · Cerebro en la cuenta Piso de venta (script nivel 58)
- El script ocultaba a Piso toda la información del agente, incluido si la clave existe; la app de Piso creía que faltaba ANTHROPIC_API_KEY y bloqueaba el Cerebro. Ahora el script le dice solo «activo sí/no» (sin modelo ni actividad) y la app de Piso, aun sin ese dato, deja preguntar: si de verdad faltara la clave, el script lo responde.

## v99 · Piso de venta sin restricciones de datos (script nivel 59)
- Piso de venta ve y hace lo mismo que Admin: Inicio, Compras, Cerebro, ventas de la tienda, costos, márgenes, proveedores, montos de negociaciones, avisos y eliminar negociaciones. El Cerebro le responde todo (todas sus herramientas).
- Solo queda reservado al Admin administrar la cuenta: claves y usuarios (`usuariosConf`), «Empezar de cero» (`inicio`) y «Liberar espacio» (`liberarTareas`). Piso conserva su Ajustes simple y su guía.
- Código: `pisoLimitado()` (app) y `ex_filtrarPiso_` / `ex_toolsRol_` (script) quedan como puntos únicos por si se quisiera volver a limitar.

## v100 · Piso de venta parte en «Hoy»
- Piso vuelve a no tener la pestaña Inicio: al abrir entra a «Hoy» y si algo lo manda a Inicio, va a Hoy. El resto de las secciones y datos siguen completos (v99).

## Empezar mi día sin errores de «candado» (app v101 · script nivel 60)

- **Causa**: el WebApp atiende de a una consulta (candado del script). Mientras la IA interpretaba «¿Qué pasó?» (5–50 s) o entraban mensajes de WhatsApp, los guardados de la tarjeta anterior (posponer, cerrar) esperaban y se agotaban: «otro proceso retuvo el candado demasiado tiempo».
- **Script**: `ex_sinCandado_` suelta el candado del script mientras se espera a Claude (en `ex_ia_`, solo en consultas de la app, no en tareas de fondo) y lo vuelve a tomar antes de seguir.
- **App**: `api()` reintenta sola los cambios (add/update/toggle/delete) hasta 4 veces (2,5 · 6 · 12 · 20 s) si el error es de candado u ocupado; `apiX` suma un 4.º reintento. Es seguro: si falla el candado, la consulta no se ejecutó.
- **Tu día**: posponer y eliminar tareas de un cliente van en una sola consulta (`tareasLote`) en vez de una por tarea (nivel ≥ 56).

## v102 · Revisor de tareas, reglas aprendidas, tope de gasto y Canva (script nivel 61)
- **Revisor de tareas** (skill `revisor`, modelo rápido; `REVISOR_MODELO` para cambiarlo): agrupa las tareas pendientes por cliente y las compara con WhatsApp (45 días), interacciones, negociaciones y Bsale (90 días). Cada tarea recibe un veredicto (resuelta, no aplica, duda o vigente), una confianza y una importancia de 0 a 100.
  - Con confianza ≥ 0,85 cierra las resueltas y archiva las que no aplican, con una nota «🤖 Cerrada por el revisor» en la tarea. Todo se puede deshacer en Tu día → «Ver».
  - Las dudas aparecen como preguntas de un toque al empezar el día («Sí, ya está» cierra la tarea).
  - La importancia ordena las tarjetas de Tu día (mezclada con el puntaje urgente/importante de siempre).
  - Corre de noche (3–7 AM) como lote de la API a mitad de precio; si no corrió, la app lo pide al abrir Tu día. Historial en la hoja «Revisor historial».
- **Reglas aprendidas**: cuando en «¿Qué pasó?» escribes una preferencia general, el Cerebro la guarda como regla (máximo 40, Ajustes → Reglas). El agente y el revisor las respetan siempre.
- **Gasto de la IA**: Ajustes → Gasto muestra el mes y permite fijar un tope (`CEREBRO_TOPE_MES_USD`). Al 80% aparece un aviso; al llegar al tope se pausan solo las tareas automáticas. Si se acaba el saldo de Anthropic, la app lo dice claro con el botón «Recargar saldo».
- **Conversaciones más rápidas**: el Cerebro usa hilos de mensajes (manda solo lo nuevo en cada turno); si un hilo vence, rehace la conversación solo.
- **Estudio**: búsqueda y lectura web de la versión nueva (filtra resultados antes de leerlos: más preciso y más barato).
- **Arribos de Bsale → tareas**: cuando llega stock de un producto que una negociación abierta está esperando, se crea la tarea «📦 Avisar a …: llegó …» (el mensaje lo mandas tú).
- **Canva (cuenta de la tienda)**: integración propia con OAuth. Propiedades `CANVA_CLIENT_ID` y `CANVA_CLIENT_SECRET`; Redirect URL `https://snowpv.github.io/Organizador/`. Con Canva conectado: Estudio → «🎨 Abrir en Canva» (sube las láminas y abre la portada como diseño editable), Kit de marca → «Traer de Canva», y Ajustes → «Ver diseños de la tienda».

## v103 · Avisos al celular, Bsale en tiempo real, analista y voz (script nivel 62)
- **Avisos push** (solo para ti; nunca se envía nada a clientes): respuesta de un cliente, venta cruzada con una negociación, llegada de stock esperado, dudas del revisor, informe del analista y resumen de la mañana (8:25, las 3 tareas más importantes). Silencio de 21:00 a 8:00. El ícono de la app muestra el número de pendientes.
  - Puesta en marcha: abrir el link del puente + `?llaves=1`, copiar `VAPID_PUBLIC`, `VAPID_PRIVATE` y `VAPID_SUB` (mailto:…) en las variables del Worker de Cloudflare; en las propiedades del script poner `PUENTE_URL` (link del puente con su clave). En iPhone, instalar la app en la pantalla de inicio (iOS 16.4+). Luego Ajustes → Avisos → Activar.
- **Bsale en tiempo real**: el puente recibe los webhooks de Bsale en `/bsale` y el script sincroniza ventas y stock al minuto. Se activa escribiendo a ayuda@bsale.app con el link y el RUT (botón «Copiar correo» en Ajustes). `BSALE_CPN` opcional para validar la empresa. Sin webhooks sigue funcionando la sincronización horaria.
- **Asesor**: las tareas rápidas (Haiku/Sonnet) pueden consultar a Opus cuando la decisión es difícil (paso a paso de tareas y copiloto). Si la API lo rechaza, se apaga solo (`EX_ASESOR_OFF`).
- **Analista semanal** (skill `analista`, `ANALISTA_MODELO`): los lunes sube ventas (430 días) y stock como CSV y ejecuta código para calcular tendencias, quiebres y productos lentos. Informe en Cerebro y en la hoja «Analista»; también responde preguntas.
- **Voz Blackline**: guía de estilo aprendida de tus últimos mensajes enviados. La usan seguimiento, conversar y contenido. Se edita en Ajustes → Voz y se regenera mensual si no la tocaste.
- **Reseñas Google**: con `GOOGLE_RESENA_URL`, las negociaciones entregadas muestran «⭐ Pedir reseña» (abre WhatsApp con el texto; lo envías tú).
- **App**: modo oscuro (Ajustes → Apariencia; CSS generado por `tools/oscuro.py`, volver a correrlo tras cambiar estilos), transiciones entre pestañas, deslizar tarjetas en Tu día (derecha = listo, izquierda = mañana), botón Atrás cierra ventanas, respaldo en IndexedDB cuando localStorage se llena.

### v104 · Sin avisos al teléfono
Por decisión de Gustavo, los avisos push quedaron apagados (`EX_PUSH_ON = false` en Extras.gs): el script no encola ni envía nada, borra suscripciones guardadas, la tarjeta «Avisos» salió de Ajustes, la app anula cualquier suscripción que haya quedado en el teléfono y el service worker ya no recibe avisos. Las rutas `/vapid` y `/push` del puente quedan sin uso (no hace falta configurar VAPID ni `PUENTE_URL`). Bsale en tiempo real, analista, voz y reseñas siguen igual.

### v106 · Celebración de los 10 años, aparte de las ventas
La invitación («¡10 años no pasan en vano…», BL Awards) y las respuestas sobre el evento no se mezclan con ventas:
- **Quiénes**: el script detecta a los invitados por el texto de la invitación y por el afiche enviado solo en la misma tanda (`ex_evEscanear_`, propiedad `EX_EVENTO`). Se revisa cada 10 minutos durante 3 días desde la última invitación.
- **Qué se aparta** (`ex_evEs_`): la invitación, el afiche, y de los invitados las confirmaciones y respuestas cortas («Confirmo!», «De ahí somos», «Excelente!») y todo lo que hable del evento por 45 días. Si el mensaje habla de productos, precios o taller, sigue como venta normal.
- **Efecto**: esos mensajes quedan en Interacciones como «🎉 Celebración 10 años» (no cuentan como último contacto, ni «sin respuesta», ni actividad de negocios), no despiertan al agente, no crean leads, y el agente recibe la instrucción de ignorar el evento. El revisor y la Voz Blackline tampoco los usan.
- **Limpieza**: al detectar invitados, cierra tareas y archiva negociaciones del evento que hubieran alcanzado a crearse (con nota) y saca esos chats de la cola del agente. Resultado en la propiedad `EX_EVENTO_RES`.
- Los mensajes siguen visibles en el chat de cada contacto.

## v107 · Diseño «Blackline»
- Nueva capa visual `body.ui3` (negro/blanco, acento rojo solo para urgencias, tarjetas suaves, barra inferior con desenfoque). Funciona en claro y oscuro.
- Se puede volver al diseño anterior en Ajustes → Apariencia → Diseño → «Anterior» (`LS.ui = 'v2'`).
- La fuente de Google ya no bloquea la carga inicial.
- Arreglo: la probabilidad de un negocio mostraba «NaN%» cuando una interacción traía fecha con hora.

## v108 · Puente rápido (Cloudflare D1)
- Ruta nueva `/api` en `whatsapp-puente/worker.js`. La app (Ajustes → «⚡ Puente rápido») envía por ahí solo las lecturas grandes (`state` y `arranque`).
- El puente guarda la última copia buena, comprimida, en D1 (enlace `DB`). La clave es la huella SHA-256 de la consulta completa (clave + sesión), así que nadie más puede recibirla.
- Si Apps Script está ocupado (candado), lento o caído, se entrega esa copia al instante y la app avisa «muestro la copia de las hh:mm».
- Un teléfono nuevo, sin copia local, abre al instante con `?cache=1`.
- Los cambios (agregar, editar, borrar) nunca pasan por el puente: van directo a la planilla, así no hay riesgo de duplicados.
- Si el puente no responde, la app vuelve sola a la planilla. Sin D1, el puente solo pasa las consultas.

## v109 · Cuatro pestañas y «Hoy · Ahora»
- La barra inferior pasa de 10 secciones a 4: **Hoy** (Ahora · Tareas · Calendario), **Ventas** (Negocios · Contactos · Compras), **Marca** (Contenido · Proyectos) y **Cerebro**. Arriba de cada pestaña hay un selector con sus secciones, y cada pestaña recuerda la última que usaste (`LS.ultSeg`).
- **Ahora** reemplaza Inicio + Hoy: destacado negro con las tarjetas de Tu día y el botón «Empezar», preguntas del revisor, 4 cifras (esperan, tareas o atrasadas, negocios, eventos), clima, agenda, clientes que esperan, tareas para hoy, hechas y avisos.
- **Botón +** único: Tarea, Negocio, Contacto, Idea, Aviso o Preguntar al Cerebro (el primero cambia según la pestaña). El encabezado queda con lupa y Ajustes; Guía, Copiloto y Actualizar salen de ahí (en el celular se actualiza deslizando hacia abajo).
- El título se achica al bajar y el selector queda fijo justo debajo.
- En los botones y títulos los emojis se reemplazan por íconos de línea; lo que escribe el equipo no se toca.
- Todo vive en `body.ui3`; con Ajustes → Apariencia → Diseño → «Anterior» vuelve la barra de antes.

## v110 · Más rápido al marcar tareas y pantallas más limpias
- **Marcar tareas**: cambia al instante y se guarda primero en el teléfono (`LS.bandeja`). Los envíos van en fila, uno a la vez (sin choques de «candado»), y tras varios cambios seguidos se recarga una sola vez. Si no hay señal o se cierra la app, el cambio se envía solo al volver.
- **Ahora** suma lo que tenía Inicio: aviso de nueva versión del script, ventas del mes de Bsale (cifra, comparación con el mismo día del mes pasado y barra con marca de ritmo; al tocarla se abre el detalle) y atajos a Producto, Fuentes, Plan de la semana y Logros.
- **Negocios y Contactos**: las acciones secundarias (Stock, Limpiar, Importar chats, Depurar, Archivar, Revisar correo…) pasan a un botón «…». «+ Nueva» y «+ Nuevo» los cubre el botón +.
- **Tareas**: cada grupo es un título y una sola lista con divisores; íconos y avatares en gris.
- Pipeline en escala de negro (guía de diseño), silueta de carga al abrir y listas largas que solo dibujan lo visible.
- La guía de bienvenida explica las 4 pestañas.

## v111 · Marca Blackline, Cerebro conversación primero
- Ícono de la app y pantalla de inicio con el logo Blackline de Canva (fondo negro). Ícono para iPhone (`apple-touch-icon.png`) y versión «maskable» para Android con margen seguro.
- Cerebro: arriba la pregunta, sugerencias y «Seguir la conversación»; el resumen de skills y consumo queda en una fila que lleva a «Consumo y control».
- Sugerencias del Cerebro sin ofertas ni promociones.
- Negocios: los puntos de etapa abierta van en escala de grises (ganadas y perdidas mantienen su color).
- Arreglos: carrusel de resumen ya no se corta en el borde; «undefined/undefined tareas» en Proyectos; interruptores activos visibles en modo oscuro.

## v118 · Colores de marca, tablero de potenciales y tareas que adelantan trabajo
- **Paleta corporativa** (negro, blanco y rojo Blackline) en claro y oscuro. Valores en `docs/DISENO.md`, sección 3.
- **Tablero de potenciales** en vez de la nube de puntos: probabilidad por cuándo toca, con nombres y montos.
- **Campo rápido** arriba en Hoy y en el botón +. Ejemplo: «mañana post con el horario de fiestas» crea la tarea para mañana en Marketing.
- **Tareas de publicación**: si la tarea pide un post, la app arma 6 diseños en formato Historia y Feed. Para horarios de feriado calcula los días (irrenunciables = cerrado) y deja «Por confirmar» lo que no sabe; sin ese dato no deja compartir ni programar. Nada se publica solo.
- **Saludos (v124)**: `tipoPost` separa saludo de horario. «Feliz Navidad», «buenos deseos» o «sin horarios / no que salgan los horarios» → `saludo`: sin filas, formato Feed, mensaje a la comunidad y la foto de la tienda de noche (`tienda-noche.jpg`, fuente `app`). Solo es `horario` si lo pide (horario, cerrado, «hasta las 13:00»). En el diseñador, Saludo / Horario cambia de uno a otro. Las horas ya confirmadas de las fiestas 2026 están en `HOR_ESP`.
- **Canva**: `op=canvaImportar` (Extras nivel 65) manda el diseño como PPTX editable y devuelve el enlace. Necesita las claves de Canva (planilla: **Organizador → Claves de Canva**, desde el nivel 66, porque Google bloquea la edición a mano con más de 50 propiedades); sin ellas, el botón descarga el archivo para subirlo a mano.

## v119 · Claves de Canva desde la planilla (script nivel 66)
- Menú **Organizador → Claves de Canva**: pide Client ID y Client Secret, los prueba con Canva antes de guardarlos y corrige si se pegan al revés. Motivo: Google bloquea la edición a mano de las propiedades con más de 50.
- En Canva la app se crea en canva.com/developers/apps, tipo «Anyone on Canva», y se deja sin enviar a revisión. Permisos: asset (leer y escribir), design:content (leer y escribir), design:meta, folder y profile (leer).

## v120 · Línea de tiempo de clientes potenciales
- Vuelve la línea de tiempo (días sin contacto × probabilidad) en vez del tablero de celdas de la v118, que no gustó.
- Los tramos siguen el ritmo real de la tienda: casi todos los clientes están entre 1 y 35 días, y la escala antigua hasta 3 meses los amontonaba.
- Se dibujan todos los clientes, sin taparse. Cada tramo muestra cantidad y monto, y abre su lista.
- «Se están enfriando»: probabilidad de 40 % o más y 8 días o más sin contacto, sin contar largo plazo. Solo muestra la lista; no crea tareas ni envía mensajes.

## v121 · Comparar semanas y meses (script nivel 67)
- Botón **Comparar semanas** bajo la línea de tiempo: clientes que se enfriaron, negocios nuevos, ganados (cantidad y monto) y perdidos, por semana o por mes. El período en curso se compara con los mismos días del anterior.
- **Se enfrió** = cliente en Cotización o Negociación que cumple 8 días sin mensajes de ninguno de los dos. Es distinto de «Se están enfriando», que usa la probabilidad de hoy y por eso no se puede reconstruir hacia atrás.
- `op=semanal` (solo Admin) lo calcula con la hoja Interacciones completa y el historial de cada negociación, así que las semanas anteriores ya aparecen. No crea tareas, no escribe en negociaciones y no cuenta la celebración de los 10 años.
- Hoja **Registro semanal**: una fila por semana. En juego y Al día son la foto que la app guarda una vez al día (queda la última de cada semana).
- **Qué pasó después**: compraron, volvieron a hablar, se perdieron o siguen sin contacto, con la lista de estos últimos.
- Perdidos se cuenta el día en que se marcó, así que una limpieza de negocios antiguos infla esa semana. Los archivados no cuentan.

## v122 · Inventario al instante (script nivel 68)
- La hoja **Bsale stock** suma la columna **Precio** (venta con IVA, lista principal). Se llena la primera vez que la app pide la copia y después cada 6 horas. Si Bsale no entrega precios, se conservan los anteriores.
- `op=inventario` (Admin y Piso) entrega catálogo, stock y precio; la app lo guarda en IndexedDB (unos 80 KB comprimidos) y pregunta cada media hora de uso solo si cambió algo. Sin costos ni márgenes.
- El Cerebro responde en el equipo, sin IA, las preguntas simples de stock, talla o precio (`invEntender` → `invResponder`). Si aparece una palabra que no está en el catálogo, una negación, dos tallas o algo de análisis, responde la IA como siempre. Botón **Preguntar al Cerebro** en cada respuesta.
- Después confirma en vivo hasta 40 variantes (`op=bsale` con `ids`) y corrige el dato. Siempre dice la hora y si quedó confirmado, confirmado en parte o sin confirmar.
- El bloque `INVENTARIO-INICIO … FIN` (categorías, sinónimos, medidas) es idéntico en `index.html` y `Extras.gs`: se cambia en los dos y `tools/revisar.py` lo comprueba. Ahora reconoce *hlmt* como casco y las bicicletas por su código `9xxxx-xxxx`.
- Bsale sigue siendo solo de lectura.
- **v123:** la copia se lee apenas abre la app (antes esperaba a que cargara la planilla, y una pregunta hecha en ese rato se iba a la IA). Si el equipo aún no tiene la copia, una pregunta de stock espera su llegada hasta 30 segundos y solo después pasa a la IA.

## v125 · Copia completa en Cloudflare (script nivel 69, puente etapa 4)
- **Decisión**: la base de datos pasa entera a Cloudflare D1 (cuenta de la tienda, plan gratis) y la planilla queda como archivo histórico. Gmail y Calendar solo se leen. El Panel de Control vive en otra cuenta y solo leerá del Organizador.
- **Etapa 1 (esta)**: el puente tiene un reloj cada 5 min (`scheduled` → `copiaTurno`). Pide la planilla por `op=copiaBase` en bloques de 200 filas y la guarda en `base_filas` (hoja, fila, fila como JSON), con control en `base_bloques`, avance en `base_hojas` y resumen en `base_estado` (`informe`, `error`, `gasto`).
- Solo lee la planilla. Tope de 80.000 filas escritas al día (el plan gratis da 100.000). Completa la primera copia, revisa cambios una vez al día entre 2:00 y 7:00.
- Al cerrar cada vuelta compara filas y letras por hoja; lo que no calza se copia de nuevo.
- **Seguridad**: el script guarda la huella de la llave del puente la primera vez (`EX_COPIA_LLAVE`) y solo responde a esa. Para emparejar de nuevo: borrar esa propiedad.
- No copia las Propiedades del script (ajustes y claves).
- **Etapa 2 (pendiente)**: tareas, clientes y negocios leen y escriben en D1. Necesita `WebApp.gs` sin claves. **Etapa 3**: chats, stock y Cerebro. **Etapa 4**: se apaga la planilla.
