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
| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--bg` | #F6F6F7 | #0B0B0D | fondo |
| `--card` | #FFFFFF | #151518 | tarjetas, listas |
| `--ink` | #111114 | #F2F2F4 | texto, botón principal |
| `--mut` | #6B6B76 | #9A9AA5 | texto secundario |
| `--line` | #E7E7EA | #26262B | bordes y divisores |
| `--soft` | #F0F0F2 | #1E1E22 | rellenos suaves, chips |
| `--red` / `--redbg` | #E0262F / #FDECEC | #FF4D55 / #3A1518 | urgente |
| `--ok` / `--okbg` | #1F8A4C / #E7F5EC | #4CC17E / #132A1D | logrado |
| `--amb` / `--ambbg` | #B26A00 / #FFF4E0 | #F0B04A / #2E2310 | pregunta, por revisar |

No se permite ningún otro color fuera de esta tabla. Los gráficos usan `--ink` en distintas opacidades (1, .78, .6, .4, .25) y rojo solo para la serie en alerta.

**Letra:** Inter, con cifras tabulares (`font-feature-settings:"tnum"`). Hay 6 tamaños:
| Nombre | Tamaño / peso | Uso |
|---|---|---|
| Título | 32 / 800 | título de pestaña |
| Cifra | 40 / 800 | el número principal de una tarjeta |
| Sección | 17 / 700 | encabezado de sección |
| Cuerpo | 15 / 600 (títulos de fila) · 15 / 400 | texto |
| Meta | 13 / 500 | datos secundarios |
| Mini | 12 / 600 | etiquetas y chips |

**Esquinas:** 10 (chips y etiquetas), 16 (tarjetas y listas), 24 (destacado y hojas). Los botones son de pastilla (altura / 2).
**Sombras:** solo 3: ninguna (listas), suave (tarjetas, `0 1px 2px`) y flotante (barra inferior, botón +, hojas).
**Espacios:** múltiplos de 4. Margen lateral de 16 y separación entre secciones de 22.
**Toque mínimo:** 44 px.

## 4. Piezas (componentes)
1. **Encabezado**: título, subtítulo de una línea, lupa y avatar.
2. **Segmentado**: 3 opciones, fijo arriba al hacer scroll.
3. **Destacado** (fondo `--ink`): una sola por pantalla, con la acción principal.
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
15. **Silueta de carga**: bloques grises con la forma del contenido.

## 5. Textos
- Tú, frases cortas, verbos al inicio («Empezar», «Mover etapa»).
- Montos: `$4,9 M`, `$950 mil`. Fechas: «hoy», «ayer», «jue 17».
- No usar MAYÚSCULAS ni subrayados decorativos.

## 6. Cómo verificar un cambio
- `python3 tools/revisar.py`: sintaxis.
- Capturas del antes y el después, en celular claro, celular oscuro y computador.
- Que no aparezcan colores, tamaños o sombras nuevos fuera de la sección 3.
