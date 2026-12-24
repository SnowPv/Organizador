# Guía de diseño Blackline

Reglas visuales del Organizador. **Todo cambio de interfaz debe seguirlas**: si algo nuevo no cabe en estas piezas, primero se amplía la guía y después se programa.

Maqueta de referencia: `docs/maqueta/index.html` (navegable, datos ficticios).

## 1. Principios
1. **Una acción principal por pantalla.** Lo demás va a un toque (hojas, menús «…»).
2. **El color es información.** Negro y blanco para todo; rojo solo cuando hay que actuar (atrasado, sin responder, en riesgo); verde solo para logros (ganada, sobre la meta).
3. **Primero la conclusión.** Cada tarjeta parte con la cifra o la frase que importa, no con una tabla.
4. **Íconos, no emojis.** Los emojis quedan solo dentro del contenido (mensajes, notas del usuario).
5. **Instantáneo.** Al tocar, el cambio se ve de inmediato y se guarda por detrás. Mientras carga: siluetas grises, no ruedas.
6. **Nunca hacer algo por el usuario hacia afuera.** Los mensajes sugeridos se muestran como «sugerencia · no enviada».

## 2. Navegación
Cuatro pestañas en la barra inferior. Cada una tiene un control segmentado de 3 opciones:

| Pestaña | Segmentos | Reemplaza a |
|---|---|---|
| **Hoy** | Ahora · Tareas · Calendario | Inicio, Hoy, Tareas, Calendario, Hábitos |
| **Ventas** | Negocios · Contactos · Compras | Negociaciones, Contactos, Compras |
| **Marca** | Contenido · Proyectos · Audiencia | Redes sociales, Proyectos |
| **Cerebro** | Preguntar · Trabaja solo · Informes | Cerebro |

- Arriba a la derecha hay solo dos botones: la **lupa** (busca en todo) y el **avatar** (abre Ajustes).
- Hay un solo botón flotante **+**, que abre «Crear»: tarea, negocio, contacto, idea o aviso. Se puede dictar.
- El rol Piso ve Hoy y Ventas.

## 3. Tokens
Desde la v117 la app usa **bento** (tarjetas de distinto tamaño que encajan) con tarjetas de **vidrio** sobre un **degradado** suave. Los valores viven en `<style id="ui5">` de `index.html`.

Desde la v118 la paleta es la **corporativa**: negro, blanco y el rojo Blackline (#DA2132).

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--bg` | #EDECEA | #0A0A0B | base del fondo |
| `--m1` … `--m5` | grises #D3D1CF, #C6C4C2, blanco y rojo muy lavado #EBC3C3, #EBD6D5 | grafitos #26262A, #141416, #232327 y rojo profundo #5C0F19, #3A0B12 | manchas del degradado. Solo en el fondo |
| `--gl` / `--gl2` | blanco 55 % / 50 % | blanco 8 % / 9 % | vidrio de tarjetas / de botones y campos |
| `--bd` | blanco 85 % | blanco 18 % | borde del vidrio |
| `--veil` | #FAF9F8 80 % | #1B1B1E 80 % | piezas que flotan sobre el contenido |
| `--solid` | #FAF9F8 | #1B1B1E | hojas, menús y avisos |
| `--ink` | #111113 | #FFFFFF | texto, botón principal |
| `--muted` | #47464A | #C9C8CC | texto secundario |
| `--line` / `--soft` | tinta 12 % / 7 % | blanco 12 % / 9 % | divisores / rellenos y chips |
| `--brand` / `--dot5` | #A5101D / #DA2132 | #FF9A9F / #FF3B4A | texto urgente / punto o marca urgente |
| `--act1` → `--act2` | #DA2132 → #A30F1C | igual | la tarjeta roja de acción |
| `--ok4` / `--okbg4` | #0B5A30 / verde 12 % | #6FDC9B / verde 14 % | logrado |
| `--amb4` / `--ambbg4` | #6B4000 / ámbar 40 % | #FFCB7D / ámbar 12 % | pregunta, por revisar |

No se permite ningún otro color fuera de esta tabla. Los gráficos usan `--ink` en distintas opacidades (`--s1` a `--s5`) y rojo solo para la serie en alerta.

**Vidrio, con medida**
- El texto va siempre con `--ink` o `--muted`: contraste mínimo 4,5:1 (texto grande, 3:1) incluso sobre la mancha más intensa.
- El desenfoque real (`backdrop-filter`) va solo en piezas que flotan (encabezado, segmentado, barra inferior) y, en computador, en las tarjetas. En el celular las tarjetas son translúcidas sin desenfoque, para que el scroll no se trabe.
- Una tarjeta dentro de otra no lleva sombra y usa esquina de 16.
- Hojas, ventanas y menús usan `--solid`.
- Ajustes → Apariencia → Tarjetas: **Vidrio** o **Sólido** (clase `solido`). El sistema con «reducir transparencia» activa Sólido solo.

**Bento**
- Rejilla `.b5` de 4 columnas en computador y 2 en celular, separación de 14. Tarjeta `.g5` con `c2 c3 c4` (ancho), `r2 r3` (alto) y `m2` (ancho completo en celular).
- Una sola tarjeta roja por pantalla (`.act5`) y es la acción del momento.
- Cada tarjeta responde una pregunta: título corto, una cifra o un gráfico y una línea. Sin huecos: si sobra media fila, la última tarjeta la ocupa.

**Letra:** Inter, con cifras tabulares (`font-feature-settings:"tnum"`). Hay 7 tamaños:
| Nombre | Tamaño / peso | Uso |
|---|---|---|
| Acción | 76 / 800 | solo el número de la tarjeta roja de Hoy |
| Título | 32 / 800 | título de pestaña |
| Cifra | 40 / 800 | el número principal de una tarjeta |
| Sección | 17 / 700 | encabezado de sección |
| Cuerpo | 15 / 600 (títulos de fila) · 15 / 400 | texto |
| Meta | 13 / 500 | datos secundarios |
| Mini | 12 / 600 | etiquetas y chips |

**Esquinas:** 10 (etiquetas), 16 (tarjetas dentro de otra), 26 (tarjetas de vidrio y hojas). Los botones son de pastilla (altura / 2).
**Sombras:** solo 3: ninguna (listas y tarjetas interiores), `--sh5` (tarjetas de vidrio) y `--sh-f` (barra inferior, botón +, hojas).
**Espacios:** múltiplos de 4. Margen lateral de 16 y separación entre secciones de 22.
**Toque mínimo:** 44 px.

## 4. Piezas (componentes)
1. **Encabezado**: título, subtítulo de una línea, lupa y avatar.
2. **Segmentado**: 3 opciones, fijo arriba al hacer scroll.
3. **Tarjeta de acción** (roja): una sola por pantalla, con la acción principal.
4. **Tarjeta de cifra**: etiqueta, cifra grande, comparación (▲ verde / ▼ rojo) y una barra de avance con marca de ritmo.
5. **Lista**: filas de 56 px o más, con divisor de 1 px. Cada fila tiene: ícono, avatar o círculo; título de una línea; meta de una línea; dato a la derecha o etiqueta.
6. **Fila de tarea**: círculo para completar (cambio inmediato) y el texto, que abre el detalle.
7. **Etiqueta**: gris por defecto, roja, verde o ámbar según el principio 2.
8. **Chips de filtro**: van en una fila con scroll horizontal y muestran el conteo.
9. **Pregunta** (ámbar): pregunta, accesos al cliente y a la tarea, y respuestas Sí / No.
10. **Línea de tiempo**: hora, barra vertical (roja si es urgente), título y detalle.
11. **Hoja inferior**: título, botón ✕ y, al final, 1 o 2 acciones (la principal a la derecha).
12. **Barra apilada**: para el pipeline y la distribución por canal.
13. **Interruptor**: para activar o pausar los agentes.
14. **Estado vacío**: frase en negrita, explicación breve y una acción.
15. **Línea de tiempo de clientes potenciales** (`mapaTile`, `ltDibujar`): eje horizontal = días sin contacto en 5 tramos (0–3 días · 4–7 días · 1–2 semanas · 2–4 semanas · más de un mes); franjas = probabilidad (Alta 40 % o más, Media 15–39 %, Baja menos de 15 %); tamaño = monto. Rojo = te toca hoy, tinta = en seguimiento, contorno = largo plazo. Ningún círculo tapa a otro y los más importantes llevan su nombre; si no caben, la franja crece. Los títulos de tramo y de franja abren la lista. La zona roja «Se enfrían» (probabilidad alta y más de una semana sin contacto) lleva a una lista para actuar.
    - **Comparar semanas** (`semHTML`, clase `.sm5`): se abre desde la línea de tiempo. Primero la conclusión en una frase, después la tabla del período en curso contra los mismos días del anterior, las barras (solo la actual en tinta plena) y qué pasó con los que se enfriaron. Verde o rojo según si el cambio conviene, no según si sube o baja, y siempre con ▲ o ▼.
    - **Respuesta de inventario** (`invHTML`, clase `.iv5`; Cerebro y buscador de stock): primero el total, después cada modelo con su precio a la derecha y una pastilla gris por talla o color con sus unidades en negrita. Al pie, la hora del dato y si está confirmado con Bsale (verde solo cuando lo está).
16. **Tablero de ventas** (`tablero5`): el título de cada gráfico dice la conclusión.
17. **Barra de seguimiento** (`.cad5`): los 5 pasos 3 · 8 · 18 · 45 · 90 días y en cuál va el cliente.
18. **Silueta de carga**: bloques grises con la forma del contenido.
19. **Campo rápido** (`rapidaHTML`): primera pieza de Hoy · Ahora y de «Crear». Se escribe o dicta en una línea, la app entiende fecha, tipo y persona, y muestra lo que entendió antes de guardar.
20. **Acción sugerida** (`data-tacc`): botón chico en la tarea cuando la app puede adelantar el trabajo («Ver diseños», «Preparar pedido»). Nunca se ejecuta sola.
21. **Diseñador de publicaciones** (`abrirAviso`): vista previa grande, tira de estilos, selector Historia / Feed y campos editables. Lo que falta se marca «Por confirmar» y bloquea compartir o programar. Un saludo no muestra datos ni horarios; Saludo / Horario se cambia con el mismo selector de píldoras.

## 5. Textos
- Tú, frases cortas, verbos al inicio («Empezar», «Mover etapa»).
- Montos: `$4,9 M`, `$950 mil`. Fechas: «hoy», «ayer», «jue 17».
- No usar MAYÚSCULAS ni subrayados decorativos.

## 6. Cómo verificar un cambio
- `python3 tools/revisar.py`: sintaxis.
- Capturas del antes y el después, en celular claro, celular oscuro y computador.
- Que no aparezcan colores, tamaños o sombras nuevos fuera de la sección 3.
