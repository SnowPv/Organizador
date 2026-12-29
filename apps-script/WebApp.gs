/**
 * Organizador BlackLine · API para la app (PWA)
 * Pegar como un archivo NUEVO dentro del proyecto de Apps Script de tu Sheet
 * (Extensiones > Apps Script > "+" > Secuencia de comandos > nombre: WebApp).
 * No reemplaza nada de lo que ya tienes.
 */

// 1) CAMBIA esta clave por una frase larga y propia. La app te la pedirá una vez.
const APP_TOKEN = 'BORRADA';

const APP_HOJA_TAREAS = 'Tareas';
const APP_PRIMERA_FILA = 4;
const APP_ULTIMA_FILA = 400;
const APP_PROY_PRIMERA = 5;
const APP_PROY_ULTIMA = 24;
const APP_HAB_HOJA = 'Hábitos';
const APP_HAB_PRIMERA_FILA = 6;
const APP_HAB_COL_DIA1 = 3; // columna C = día 1 del mes
const APP_SEM_HOJA = 'Semana';
const APP_SEM_CHECK_PRIMERA = 8;
const APP_SEM_CHECK_ULTIMA = 13;
const APP_SEM_TABLA_PRIMERA = 17;
const APP_SEM_TABLA_ULTIMA = 29;

const APP_VERSION = '2026-09-29';

function doGet() {
  return app_json_({ ok: true, mensaje: 'API del organizador activa', version: APP_VERSION });
}

function doPost(e) {
  let p = {};
  try { p = JSON.parse(e.postData.contents); } catch (err) { return app_json_({ ok: false, error: 'json' }); }
  if (p.token !== APP_TOKEN) return app_json_({ ok: false, error: 'auth' });

  const lock = LockService.getScriptLock();
  try {
    if (p.action !== 'state') lock.waitLock(20000);
    switch (p.action) {
      case 'state':      return app_json_(app_estado_());
      case 'add':        return app_json_(app_agregar_(p));
      case 'toggle':     return app_json_(app_marcar_(p));
      case 'update':     return app_json_(app_actualizar_(p));
      case 'delete':     return app_json_(app_borrar_(p));
      case 'addProject': return app_json_(app_agregarProyecto_(p));
      case 'habitToggle':      return app_json_(app_habitToggle_(p));
      case 'semanaChecklist':  return app_json_(app_semanaChecklist_(p));
      case 'semanaGuardar':    return app_json_(app_semanaGuardar_(p));
      case 'extra':       return app_json_(app_extra_(p));
      default:           return app_json_({ ok: false, error: 'accion desconocida: "' + p.action + '". Es probable que el link /exec sea de una version vieja del script: vuelve a Implementar > Administrar implementaciones > editar (lapiz) > Version: Nueva version.' });
    }
  } catch (err) {
    return app_json_({ ok: false, error: '[' + p.action + '] ' + String(err && err.message ? err.message : err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function app_json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function app_fecha_(v, tz) {
  return (v instanceof Date) ? Utilities.formatDate(v, tz, 'yyyy-MM-dd') : '';
}
function app_fechaHora_(v, tz) {
  return (v instanceof Date) ? Utilities.formatDate(v, tz, "yyyy-MM-dd'T'HH:mm") : '';
}
function app_num_(v) { return (typeof v === 'number') ? v : (v === '' || v == null ? 0 : Number(v) || 0); }

/* ---------- LECTURA ---------- */
function app_estado_() {
  const ss = SpreadsheetApp.getActive();
  const tz = ss.getSpreadsheetTimeZone();
  const hoy = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');

  // Tareas
  const sh = ss.getSheetByName(APP_HOJA_TAREAS);
  if (!sh) throw new Error('no encuentro la hoja "' + APP_HOJA_TAREAS + '"');
  const filas = sh.getRange(APP_PRIMERA_FILA, 1, APP_ULTIMA_FILA - APP_PRIMERA_FILA + 1, 15).getValues();
  const tareas = [];
  filas.forEach(function (r, i) {
    if (!r[1]) return;
    tareas.push({
      row: APP_PRIMERA_FILA + i, hecho: r[0] === true, tarea: r[1], area: r[2], categoria: r[3],
      proyecto: r[4], urgente: r[5], importante: r[6], cuadrante: r[7], tamano: r[8],
      limite: app_fecha_(r[9], tz), estado: r[10], cierre: app_fechaHora_(r[11], tz),
      puntos: app_num_(r[12]), alerta: r[13], notas: r[14]
    });
  });

  // Config: listas
  const cfg = ss.getSheetByName('Config');
  if (!cfg) throw new Error('no encuentro la hoja "Config"');
  const listas = cfg.getRange(5, 1, 56, 7).getValues(); // A:G filas 5..60
  const areas = [], categorias = [], tamanos = [], estados = [];
  listas.forEach(function (r) {
    if (r[0]) areas.push(r[0]);
    if (r[1]) categorias.push({ nombre: r[1], area: r[2] });
    if (r[4]) tamanos.push({ nombre: r[4], puntos: app_num_(r[5]) });
    if (r[6]) estados.push(r[6]);
  });
  const params = {};
  cfg.getRange(5, 8, 8, 2).getValues().forEach(function (r) { if (r[0]) params[r[0]] = r[1]; });

  // Indicadores (X:Y)
  const ind = {};
  cfg.getRange(5, 24, 30, 2).getValues().forEach(function (r) {
    if (!r[0]) return;
    ind[r[0]] = (r[1] instanceof Date) ? Utilities.formatDate(r[1], tz, 'yyyy-MM-dd') : r[1];
  });

  // Serie diaria (N:S)
  const dias = [];
  cfg.getRange(5, 14, 20, 6).getValues().forEach(function (r) {
    if (r[0] instanceof Date) dias.push({ fecha: app_fecha_(r[0], tz), completadas: app_num_(r[2]), meta: app_num_(r[3]), puntos: app_num_(r[4]), acumulado: app_num_(r[5]) });
  });

  // Niveles (K:L)
  const niveles = [];
  cfg.getRange(5, 11, 12, 2).getValues().forEach(function (r) { if (r[0] !== '' && r[1]) niveles.push({ nivel: r[0], nombre: r[1] }); });

  // Proyectos
  const shp = ss.getSheetByName('Proyectos');
  if (!shp) throw new Error('no encuentro la hoja "Proyectos"');
  const proyectos = [];
  shp.getRange(APP_PROY_PRIMERA, 1, APP_PROY_ULTIMA - APP_PROY_PRIMERA + 1, 14).getValues().forEach(function (r, i) {
    if (!r[0]) return;
    proyectos.push({
      row: APP_PROY_PRIMERA + i, nombre: r[0], area: r[1], categoria: r[2], objetivo: r[3], resultado: r[4],
      inicio: app_fecha_(r[5], tz), fin: app_fecha_(r[6], tz), tareas: app_num_(r[7]), hechas: app_num_(r[8]),
      avance: app_num_(r[9]), tiempo: r[11] === '' ? null : app_num_(r[11]), ritmo: r[12], dias: r[13] === '' ? null : app_num_(r[13])
    });
  });

  return {
    ok: true, hoy: hoy, tareas: tareas,
    config: { areas: areas, categorias: categorias, tamanos: tamanos, estados: estados, params: params, niveles: niveles },
    indicadores: ind, dias: dias, proyectos: proyectos,
    habitos: app_habitos_(), semana: app_semana_()
  };
}

function app_habitos_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(APP_HAB_HOJA);
  if (!sh) return null;
  const tz = SpreadsheetApp.getActive().getSpreadsheetTimeZone();
  const mesVal = sh.getRange(3, 2).getValue();
  const mes = (mesVal instanceof Date) ? Utilities.formatDate(mesVal, tz, 'MMMM yyyy') : String(mesVal || '');
  const anioMes = (mesVal instanceof Date) ? Utilities.formatDate(mesVal, tz, 'yyyy-MM') : '';
  const headerRow = sh.getRange(5, 1, 1, 40).getValues()[0];
  let dias = 0;
  while (headerRow[APP_HAB_COL_DIA1 - 1 + dias] === dias + 1) dias++;
  const colHechos = APP_HAB_COL_DIA1 + dias + 1;
  const colPct = colHechos + 1;
  const lastRow = sh.getLastRow();
  const habitos = [];
  for (let r = APP_HAB_PRIMERA_FILA; r <= lastRow; r++) {
    const nombre = sh.getRange(r, 1).getValue();
    if (!nombre) continue;
    const meta = Number(sh.getRange(r, 2).getValue()) || 0;
    const marcas = dias > 0 ? sh.getRange(r, APP_HAB_COL_DIA1, 1, dias).getValues()[0].map(function (v) { return v === true; }) : [];
    const hechos = Number(sh.getRange(r, colHechos).getValue()) || 0;
    const pctRaw = sh.getRange(r, colPct).getValue();
    const pct = typeof pctRaw === 'number' ? pctRaw : 0;
    habitos.push({ row: r, nombre: nombre, meta: meta, marcas: marcas, hechos: hechos, pct: pct });
  }
  return { mes: mes, anioMes: anioMes, dias: dias, habitos: habitos };
}

function app_semana_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(APP_SEM_HOJA);
  if (!sh) return null;
  const tz = SpreadsheetApp.getActive().getSpreadsheetTimeZone();
  const fSemana = app_fecha_(sh.getRange(3, 4).getValue(), tz);
  const hechas = Number(sh.getRange(4, 4).getValue()) || 0;
  const puntos = Number(sh.getRange(5, 4).getValue()) || 0;
  const checklist = [];
  for (let r = APP_SEM_CHECK_PRIMERA; r <= APP_SEM_CHECK_ULTIMA; r++) {
    const texto = sh.getRange(r, 3).getValue();
    if (!texto) continue;
    checklist.push({ row: r, texto: texto, hecho: sh.getRange(r, 2).getValue() === true });
  }
  const semanas = [];
  for (let r = APP_SEM_TABLA_PRIMERA; r <= APP_SEM_TABLA_ULTIMA; r++) {
    const fila = sh.getRange(r, 1, 1, 9).getValues()[0];
    if (!(fila[0] instanceof Date)) continue;
    semanas.push({
      row: r, fecha: app_fecha_(fila[0], tz), hechas: Number(fila[1]) || 0, puntos: Number(fila[2]) || 0,
      trabajo: Number(fila[3]) || 0, personal: Number(fila[4]) || 0,
      bien: fila[5] || '', mal: fila[6] || '', prioridades: fila[7] || '', energia: fila[8] === '' ? null : Number(fila[8])
    });
  }
  return { semanaDel: fSemana, hechas: hechas, puntos: puntos, checklist: checklist, semanas: semanas };
}

/* ---------- ESCRITURA ---------- */
function app_hoja_() { return SpreadsheetApp.getActive().getSheetByName(APP_HOJA_TAREAS); }

function app_verificar_(sh, row, esperada) {
  if (row < APP_PRIMERA_FILA || row > APP_ULTIMA_FILA) throw new Error('fila invalida');
  const actual = sh.getRange(row, 2).getValue();
  if (String(actual) !== String(esperada)) throw new Error('desincronizado: actualiza la app');
}

function app_agregar_(p) {
  const t = p.tarea || {};
  if (!t.tarea || !String(t.tarea).trim()) throw new Error('falta el texto de la tarea');
  const ss = SpreadsheetApp.getActive();
  const tz = ss.getSpreadsheetTimeZone();
  const sh = app_hoja_();
  if (!sh) throw new Error('no encuentro la hoja "' + APP_HOJA_TAREAS + '"');

  const col = sh.getRange(APP_PRIMERA_FILA, 2, APP_ULTIMA_FILA - APP_PRIMERA_FILA + 1, 1).getValues();
  let row = -1;
  for (let i = 0; i < col.length; i++) { if (col[i][0] === '') { row = APP_PRIMERA_FILA + i; break; } }
  if (row < 0) throw new Error('la hoja Tareas esta llena');

  let area = t.area, categoria = t.categoria;
  if (t.proyecto && (!area || !categoria)) {
    const shp = ss.getSheetByName('Proyectos');
    if (shp) {
      const pr = shp.getRange(APP_PROY_PRIMERA, 1, APP_PROY_ULTIMA - APP_PROY_PRIMERA + 1, 3).getValues();
      for (let i = 0; i < pr.length; i++) {
        if (pr[i][0] === t.proyecto) { area = area || pr[i][1]; categoria = categoria || pr[i][2]; break; }
      }
    }
  }
  let limite = '';
  if (t.limite) {
    try { limite = Utilities.parseDate(t.limite, tz, 'yyyy-MM-dd'); }
    catch (err) { throw new Error('la fecha "' + t.limite + '" no se pudo interpretar: ' + err.message); }
  }
  sh.getRange(row, 1, 1, 1).insertCheckboxes();
  sh.getRange(row, 1).setValue(false);
  sh.getRange(row, 2, 1, 6).setValues([[String(t.tarea).trim(), area || 'Trabajo', categoria || '', t.proyecto || '', t.urgente || 'No', t.importante || 'Sí']]);
  sh.getRange(row, 9).setValue(t.tamano || 'Pequeña');
  sh.getRange(row, 10).setValue(limite);
  sh.getRange(row, 11).setValue(t.estado || 'Pendiente');
  if (t.notas) sh.getRange(row, 15).setValue(t.notas);
  SpreadsheetApp.flush();
  return { ok: true, row: row };
}

function app_marcar_(p) {
  const sh = app_hoja_();
  app_verificar_(sh, p.row, p.tarea);
  sh.getRange(p.row, 1).setValue(p.hecho === true);
  // Al editar por script no se dispara el "onEdit" del Sheet, así que la fecha de cierre se escribe aquí.
  sh.getRange(p.row, 12).setValue(p.hecho === true ? new Date() : '');
  return { ok: true };
}

function app_actualizar_(p) {
  const tz = SpreadsheetApp.getActive().getSpreadsheetTimeZone();
  const sh = app_hoja_();
  app_verificar_(sh, p.row, p.tarea);
  const f = p.campos || {};
  if ('nuevoTexto' in f && String(f.nuevoTexto).trim()) sh.getRange(p.row, 2).setValue(String(f.nuevoTexto).trim());
  if ('area' in f) sh.getRange(p.row, 3).setValue(f.area);
  if ('categoria' in f) sh.getRange(p.row, 4).setValue(f.categoria);
  if ('proyecto' in f) sh.getRange(p.row, 5).setValue(f.proyecto);
  if ('urgente' in f) sh.getRange(p.row, 6).setValue(f.urgente);
  if ('importante' in f) sh.getRange(p.row, 7).setValue(f.importante);
  if ('tamano' in f) sh.getRange(p.row, 9).setValue(f.tamano);
  if ('limite' in f) sh.getRange(p.row, 10).setValue(f.limite ? Utilities.parseDate(f.limite, tz, 'yyyy-MM-dd') : '');
  if ('estado' in f) sh.getRange(p.row, 11).setValue(f.estado);
  if ('notas' in f) sh.getRange(p.row, 15).setValue(f.notas);
  return { ok: true };
}

function app_borrar_(p) {
  const sh = app_hoja_();
  app_verificar_(sh, p.row, p.tarea);
  // Solo se limpian las celdas de entrada; las fórmulas de las demás columnas no se tocan.
  sh.getRange(p.row, 2, 1, 6).clearContent();   // B:G
  sh.getRange(p.row, 9, 1, 4).clearContent();   // I:L
  sh.getRange(p.row, 15).clearContent();        // O
  sh.getRange(p.row, 1).setValue(false);
  return { ok: true };
}

function app_agregarProyecto_(p) {
  const pr = p.proyecto || {};
  if (!pr.nombre) throw new Error('falta el nombre del proyecto');
  const tz = SpreadsheetApp.getActive().getSpreadsheetTimeZone();
  const sh = SpreadsheetApp.getActive().getSheetByName('Proyectos');
  const col = sh.getRange(APP_PROY_PRIMERA, 1, APP_PROY_ULTIMA - APP_PROY_PRIMERA + 1, 1).getValues();
  let row = -1;
  for (let i = 0; i < col.length; i++) { if (col[i][0] === '') { row = APP_PROY_PRIMERA + i; break; } }
  if (row < 0) throw new Error('no quedan filas libres en Proyectos');
  const d = function (s) { return s ? Utilities.parseDate(s, tz, 'yyyy-MM-dd') : ''; };
  sh.getRange(row, 1, 1, 7).setValues([[pr.nombre, pr.area || 'Trabajo', pr.categoria || '', pr.objetivo || '', pr.resultado || '', d(pr.inicio), d(pr.fin)]]);
  return { ok: true, row: row };
}

function app_habitToggle_(p) {
  const sh = SpreadsheetApp.getActive().getSheetByName(APP_HAB_HOJA);
  if (!sh) throw new Error('no encuentro la hoja "' + APP_HAB_HOJA + '"');
  const row = Number(p.row), dia = Number(p.dia);
  if (!row || !dia) throw new Error('falta el habito o el dia');
  const nombreActual = sh.getRange(row, 1).getValue();
  if (String(nombreActual) !== String(p.nombre)) throw new Error('desincronizado: actualiza la app');
  const col = APP_HAB_COL_DIA1 + dia - 1;
  sh.getRange(row, col).setValue(p.valor === true);
  SpreadsheetApp.flush();
  return { ok: true };
}

function app_semanaChecklist_(p) {
  const sh = SpreadsheetApp.getActive().getSheetByName(APP_SEM_HOJA);
  if (!sh) throw new Error('no encuentro la hoja "' + APP_SEM_HOJA + '"');
  const row = Number(p.row);
  if (row < APP_SEM_CHECK_PRIMERA || row > APP_SEM_CHECK_ULTIMA) throw new Error('fila invalida');
  sh.getRange(row, 2).setValue(p.valor === true);
  return { ok: true };
}

function app_semanaGuardar_(p) {
  const sh = SpreadsheetApp.getActive().getSheetByName(APP_SEM_HOJA);
  if (!sh) throw new Error('no encuentro la hoja "' + APP_SEM_HOJA + '"');
  const row = Number(p.row);
  if (row < APP_SEM_TABLA_PRIMERA || row > APP_SEM_TABLA_ULTIMA) throw new Error('fila invalida');
  const f = p.campos || {};
  if ('bien' in f) sh.getRange(row, 6).setValue(f.bien);
  if ('mal' in f) sh.getRange(row, 7).setValue(f.mal);
  if ('prioridades' in f) sh.getRange(row, 8).setValue(f.prioridades);
  if ('energia' in f) sh.getRange(row, 9).setValue(f.energia === '' ? '' : Number(f.energia));
  return { ok: true };
}
