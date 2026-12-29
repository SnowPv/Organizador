/* Las fórmulas que tenía la planilla, rehechas una por una (Tareas, Config, Proyectos, Hábitos y Semana).
   Se calculan al leer, así que siempre están al día. Las que solo servían para la vista de la planilla (barras de color, columnas
   auxiliares P:R de Tareas) quedan vacías. */
import { ymd, deLocal, DIA } from './tiempo.js';

// Estas hojas tienen fórmulas hasta cierta fila: su «última fila» no baja de lo que marcaba la planilla.
export const PISO = ['Tareas', 'Config', 'Hábitos', 'Semana', 'Proyectos', 'Notas', 'Hoy', 'Dashboard'];
const mas = (f, n) => new Date(Date.parse(f + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const dow = f => new Date(f + 'T12:00:00Z').getUTCDay();
const dif = (a, b) => Math.round((Date.parse(a + 'T12:00:00Z') - Date.parse(b + 'T12:00:00Z')) / 864e5);
const num = v => typeof v === 'number' ? v : 0;

let AHORA = null; export const fijarHoy = d => { AHORA = d; };   // solo para las pruebas
export const hoyEs = tz => ymd(AHORA || new Date(), tz);

function tareas(L) {
  const tz = L.tz, H = L.hoja('Tareas'), C = L.hoja('Config'), hoy = hoyEs(tz); if (!H || !C) return [];
  const pts = C.leer(5, 5, 3, 2), mult = num(C.leer(6, 9, 1, 1)[0][0]);
  return H.leer(4, 1, 397, 12).map((r, i) => {
    const b = r[1] !== '', u = r[5] === 'Sí', im = r[6] === 'Sí', hecha = r[0] === true, f = r[9] instanceof Date ? ymd(r[9], tz) : '', dd = f ? dif(f, hoy) : null;
    const cuad = !b ? '' : u && im ? '1 · Hacer ya' : im ? '2 · Planificar' : u ? '3 · Delegar' : '4 · Eliminar';
    const p = pts.find(x => x[0] !== '' && String(x[0]).toLowerCase() === String(r[8]).toLowerCase());
    return { fila: 4 + i, b, hecha, area: r[2], proy: r[4], lim: f, cierre: r[11] instanceof Date ? ymd(r[11], tz) : '', cuad,
      puntos: hecha && b ? (p ? num(p[1]) : 0) * (cuad[0] === '1' ? mult : 1) : '',
      alerta: !b ? '' : hecha ? '✅ Hecha' : !f ? (r[9] === '' ? '⚪ Sin fecha' : '🟢 En plazo') : dd < 0 ? '🔴 Vencida' : dd === 0 ? '🟠 Hoy' : dd <= 3 ? '🟡 Pronto' : '🟢 En plazo' };
  });
}
const enRango = (t, a, b) => t.cierre && t.cierre >= a && t.cierre < b;
const suma = (T, f) => T.reduce((a, t) => a + (f(t) ? num(t.puntos) : 0), 0);
const cuenta = (T, f) => T.reduce((a, t) => a + (f(t) ? 1 : 0), 0);
function habiles(hoy, n) { const o = []; let d = mas(hoy, 1); while (o.length < n) { d = mas(d, -1); if (dow(d) % 6) o.push(d); } return o; }

function indicadores(L, T, C) {
  const hoy = hoyEs(L.tz), lun = mas(hoy, -((dow(hoy) + 6) % 7)), dom = mas(lun, 7), meta = num(C[0][8]), porNivel = num(C[2][8]) || 1;
  const cum = habiles(hoy, 60).map(d => cuenta(T, t => t.cierre === d) >= meta ? 1 : 0), dt = habiles(hoy, 1)[0];
  const desde = dt === hoy && cum[0] === 0 ? 1 : 0, k = cum.indexOf(0, desde), racha = k < 0 ? 60 : k - desde;
  const total = suma(T, () => true), nivel = Math.floor(total / porNivel) + 1;
  let nombre = 'Leyenda'; for (let i = 0; i < 9; i++) if (C[i][10] === Math.min(nivel, 9)) { nombre = C[i][11]; break; }
  const hechas = cuenta(T, t => t.hecha && enRango(t, lun, dom)), pend = t => t.b && !t.hecha, faltan = cuenta(T, t => pend(t) && t.lim && t.lim < dom);
  return [racha, lun, total, nivel, nombre, total - (nivel - 1) * porNivel, hechas, faltan, hechas + faltan === 0 ? 0 : hechas / (hechas + faltan), suma(T, t => enRango(t, lun, dom)),
    cuenta(T, pend), cuenta(T, t => pend(t) && t.lim && t.lim < hoy), cuenta(T, t => t.b), cuenta(T, t => t.hecha && t.cierre === hoy)];
}

// Pisa en V (rango que parte en fila r, columna c) las celdas que en la planilla eran fórmulas.
export function calculadas(L, hoja, r, c, V) {
  const nr = V.length, nc = nr ? V[0].length : 0, tz = L.tz, toca = (r1, r2, c1, c2) => r <= r2 && r + nr - 1 >= r1 && c <= c2 && c + nc - 1 >= c1;
  const pon = (f, k, v) => { if (f >= r && f < r + nr && k >= c && k < c + nc) V[f - r][k - c] = v; };
  const dia = f => deLocal(+f.slice(0, 4), +f.slice(5, 7), +f.slice(8, 10), 0, 0, 0, tz);
  if (hoja === 'Tareas' && (toca(4, 400, 8, 8) || toca(4, 400, 13, 14) || toca(4, 400, 16, 20))) {
    const hoy = hoyEs(tz), notas = toca(4, 400, 20, 20) && L.hoja('Notas') ? new Set(L.hoja('Notas').leer(1, 2, 300, 1).map(x => String(x[0]).toLowerCase()).filter(String)) : null;
    for (const t of tareas(L)) { if (t.fila < r || t.fila >= r + nr) continue; pon(t.fila, 8, t.cuad); pon(t.fila, 13, t.puntos); pon(t.fila, 14, t.alerta); pon(t.fila, 16, ''); pon(t.fila, 17, ''); pon(t.fila, 18, ''); pon(t.fila, 19, t.hecha && t.cierre === hoy ? t.fila : '');
      if (notas) pon(t.fila, 20, !t.b ? '' : notas.has(String(L.hoja('Tareas').leer(t.fila, 2, 1, 1)[0][0]).toLowerCase()) ? '📝 Ver detalle' : '➕ Crear detalle'); }
  } else if (hoja === 'Config' && toca(5, 64, 14, 25)) {
    const H = L.hoja('Config'), C = H.leer(5, 1, 14, 12), T = tareas(L), hoy = hoyEs(tz), meta = C[0][8];
    if (toca(5, 18, 14, 19)) for (let f = 5; f <= 18; f++) {
      const d = mas(hoy, f - 18);
      pon(f, 14, dia(d)); pon(f, 15, DIA[dow(d)].slice(0, 3) + ' ' + +d.slice(8)); pon(f, 16, cuenta(T, t => t.cierre === d)); pon(f, 17, meta);
      pon(f, 18, suma(T, t => t.cierre === d)); pon(f, 19, suma(T, t => t.cierre && t.cierre <= d));
    }
    if (toca(5, 64, 20, 22)) habiles(hoy, 60).forEach((d, i) => { const n = cuenta(T, t => t.cierre === d); pon(5 + i, 20, dia(d)); pon(5 + i, 21, n); pon(5 + i, 22, n >= num(meta) ? 1 : 0); });
    if (toca(5, 18, 25, 25)) indicadores(L, T, C).forEach((v, i) => pon(5 + i, 25, i === 1 ? dia(v) : v));
  } else if (hoja === 'Proyectos' && toca(5, 24, 8, 14)) {
    const T = tareas(L), P = L.hoja('Proyectos').leer(5, 1, 20, 7), hoy = hoyEs(tz);
    P.forEach((p, i) => {
      const f = 5 + i; if (p[0] === '') { for (let k = 8; k <= 14; k++) pon(f, k, ''); return; }
      const suyas = T.filter(t => String(t.proy).toLowerCase() === String(p[0]).toLowerCase()), n = suyas.length, h = cuenta(suyas, t => t.hecha), av = n ? h / n : 0;
      const ini = p[5] instanceof Date ? ymd(p[5], tz) : '', fin = p[6] instanceof Date ? ymd(p[6], tz) : '', tie = ini && fin ? Math.max(0, Math.min(1, dif(hoy, ini) / Math.max(1, dif(fin, ini)))) : '';
      pon(f, 8, n); pon(f, 9, h); pon(f, 10, av); pon(f, 11, ''); pon(f, 12, tie);
      pon(f, 13, av >= 1 ? '🏁 Completado' : tie === '' ? '-' : av >= tie ? '🟢 A tiempo' : av >= tie - 0.15 ? '🟡 Atento' : '🔴 Atrasado'); pon(f, 14, fin ? dif(fin, hoy) : '');
    });
  } else if (hoja === 'Hábitos' && (toca(4, 5, 3, 33) || toca(6, 200, 34, 36))) {
    const H = L.hoja('Hábitos'), m = H.leer(3, 2, 1, 1)[0][0], ini = m instanceof Date ? ymd(m, tz) : '';
    if (ini) for (let k = 0; k < 31; k++) { const d = mas(ini, k), esta = d.slice(0, 7) === ini.slice(0, 7); pon(5, 3 + k, esta ? k + 1 : ''); pon(4, 3 + k, esta ? DIA[dow(d)].slice(0, 2) : ''); }
    for (let f = Math.max(6, r); f < r + nr; f++) {
      const x = H.leer(f, 1, 1, 33)[0]; if (x[0] === '') { pon(f, 34, ''); pon(f, 35, ''); pon(f, 36, ''); continue; }
      const h = x.slice(2).filter(v => v === true).length; pon(f, 34, h); pon(f, 35, x[1] === '' ? '' : num(x[1]) === 0 ? 0 : Math.min(1, h / num(x[1]))); pon(f, 36, '');
    }
  } else if (hoja === 'Semana' && (toca(3, 5, 4, 4) || toca(17, 32, 1, 5))) {
    const H = L.hoja('Semana'), T = tareas(L), a0 = H.leer(17, 1, 1, 1)[0][0];
    if (toca(3, 5, 4, 4)) { const I = indicadores(L, T, L.hoja('Config').leer(5, 1, 14, 12)); pon(3, 4, dia(I[1])); pon(4, 4, I[6]); pon(5, 4, I[9]); }
    if (a0 instanceof Date) for (let i = 0; i < 16; i++) {
      const a = mas(ymd(a0, tz), 7 * i), b = mas(a, 7), f = 17 + i, en = t => enRango(t, a, b);
      if (i) pon(f, 1, dia(a)); pon(f, 2, cuenta(T, t => t.hecha && en(t))); pon(f, 3, suma(T, en)); pon(f, 4, cuenta(T, t => t.hecha && en(t) && t.area === 'Trabajo')); pon(f, 5, cuenta(T, t => t.hecha && en(t) && t.area === 'Personal'));
    }
  } else if (hoja === 'Hoy' && toca(9, 9, 4, 4)) pon(9, 4, cuenta(tareas(L), t => t.hecha && t.cierre === hoyEs(tz)));
  return V;
}
