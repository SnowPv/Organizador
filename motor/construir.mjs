/* Traductor: toma apps-script/WebApp.gs y Extras.gs tal cual y arma el módulo que corre en Cloudflare (salida/organizador.js).
   Los .gs siguen siendo la única fuente; aquí no se edita nada a mano. Qué hace:
   1. Apps Script espera las respuestas de internet «detenido»; Cloudflare no. Marca async/await toda función que, directa o
      indirectamente, sale a internet, espera un candado o usa Google, incluidos los forEach/map con llamadas adentro.
   2. Las variables globales que cambian (rol, memorias) pasan a ser propias de cada consulta: aquí hay varias a la vez.
   3. Aplica los pocos PARCHES de abajo. Si un parche o una construcción no calza, la construcción FALLA (no publica algo a medias). */
import { parse } from 'acorn';
import { ancestor, full } from 'acorn-walk';
import MagicString from 'magic-string';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const AQUI = new URL('.', import.meta.url).pathname;
const PARCHES = [
  // La clave la revisa el puente antes de pasar la consulta; el motor no tiene dirección pública.
  ["if (p.token !== APP_TOKEN) return app_json_({ ok: false, error: 'auth' });", ''],
  ["const APP_TOKEN = 'BORRADA';", ''],
  ["if (p.op === 'copiaBase') return ex_copiaBase_(p);", ''],
  ["if (p.op === 'googleOp') return ex_googleOp_(p);", ''],
  // El contenido de un archivo de Drive se pide al buscarlo.
  ['DriveApp.getFileById(f.id).getBlob()', 'DriveApp.getFileById(f.id, true).getBlob()'],
  // Aquí el reloj del servidor es UTC: estos dos usan la hora de la tienda.
  ["const hk = f.getDay() + ':' + f.getHours();", "const fl = horaLocal(f), hk = fl.getDay() + ':' + fl.getHours();"],
];
const SERVICIOS = ['SpreadsheetApp', 'PropertiesService', 'CacheService', 'LockService', 'UrlFetchApp', 'Utilities', 'ScriptApp', 'Session', 'Logger', 'ContentService',
  'GmailApp', 'CalendarApp', 'DriveApp', 'XmlService', 'MimeType'];
// Llamadas a servicios que hay que esperar.
const ESPERA = { UrlFetchApp: '*', GmailApp: '*', CalendarApp: ['getCalendarById', 'getCalendarsByName', 'createCalendar', 'getAllCalendars', 'getDefaultCalendar'], DriveApp: '*', SpreadsheetApp: ['openById'], Utilities: ['sleep'] };
// Métodos de objetos de Google (o candados) que hay que esperar, por nombre.
const METODOS = new Set(['tryLock', 'waitLock', 'getEvents', 'getEventById', 'deleteEvent', 'createEvent', 'createAllDayEvent', 'getFiles', 'getFolders', 'getFoldersByName', 'createFile', 'createFolder', 'getBlobRemoto']);
const LISTAS = new Set(['forEach', 'map', 'filter', 'some', 'every', 'find', 'findIndex', 'reduce', 'flatMap']);
const EXPORTAR = ['doPost', 'ex_tareaAgente', 'ex_tareaHoraria', 'ex_tareaBase', 'ex_bsaleProcesar', 'app_estado_', 'app_extra_', 'EX_NIVEL', 'EX_VERSION'];

export function traducir(src, { exportar = EXPORTAR, parches = PARCHES } = {}) {
  for (const [a, b] of parches) { const n = src.split(a).length - 1; if (n !== 1) throw new Error('El parche no calza (' + n + ' veces): ' + a.slice(0, 80)); src = src.replace(a, () => b); }
  const ast = parse(src, { ecmaVersion: 2023, locations: true });
  const esFn = n => /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(n.type);
  const linea = n => 'línea ' + n.loc.start.line;

  // --- Alcances: qué nombre se declara dónde
  const alc = new Map(), padre = new Map();           // nodo función/bloque -> {nombres: Map(nombre -> decl)}
  const nuevo = n => { if (!alc.has(n)) alc.set(n, new Map()); return alc.get(n); };
  const patron = (p, f) => { if (!p) return; if (p.type === 'Identifier') f(p); else if (p.type === 'ObjectPattern') p.properties.forEach(x => patron(x.value || x.argument, f)); else if (p.type === 'ArrayPattern') p.elements.forEach(x => patron(x, f)); else if (p.type === 'AssignmentPattern') patron(p.left, f); else if (p.type === 'RestElement') patron(p.argument, f); };
  const esAlc = n => n.type === 'Program' || esFn(n) || /^(BlockStatement|ForStatement|ForInStatement|ForOfStatement|CatchClause|SwitchStatement)$/.test(n.type);
  const cadena = [];
  (function camina(n, pa) {
    if (!n || typeof n.type !== 'string') return;
    padre.set(n, pa);
    const esA = esAlc(n);
    if (n.type === 'FunctionDeclaration') { const s = cadena[cadena.length - 1]; nuevo(s).set(n.id.name, { fn: n }); }
    if (esA) { nuevo(n); cadena.push(n); }
    if (esFn(n)) n.params.forEach((p, i) => patron(p, id => nuevo(n).set(id.name, { param: i, de: n })));
    if (n.type === 'CatchClause') patron(n.param, id => nuevo(n).set(id.name, {}));
    if (n.type === 'VariableDeclaration') {
      let s = cadena.length - 1; if (n.kind === 'var') while (s > 0 && !esFn(cadena[s])) s--;
      for (const d of n.declarations) patron(d.id, id => nuevo(cadena[s]).set(id.name, d.id === id && d.init && esFn(d.init) ? { fn: d.init } : { v: d, k: n.kind }));
    }
    for (const k in n) { if (k === 'loc') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => camina(x, n)); else if (v && typeof v.type === 'string') camina(v, n); }
    if (esA) cadena.pop();
  })(ast, null);
  const busca = id => { for (let n = id; n; n = padre.get(n)) { const m = alc.get(n); if (m && m.has(id.name)) return { d: m.get(id.name), s: n }; } return null; };
  const fnDe = n => { for (n = padre.get(n); n && !esFn(n); n = padre.get(n)); return n; };

  // --- Qué llamadas se esperan (punto fijo)
  const asinc = new Set(), espera = new Set(), param = new Set(), envolver = new Map();
  const llamadas = []; full(ast, n => { if (n.type === 'CallExpression') llamadas.push(n); });
  const fnArg = a => { if (!a) return null; if (esFn(a)) return a; if (a.type === 'Identifier') { const b = busca(a); return b && b.d.fn || null; } return null; };
  const decide = c => {
    const f = c.callee;
    if (esFn(f)) return asinc.has(f);
    if (f.type === 'Identifier') {
      const b = busca(f); if (!b) return false;
      if (b.d.fn) return asinc.has(b.d.fn);
      if ('param' in b.d) return param.has(b.d.de.start + ':' + b.d.param);
      return false;
    }
    if (f.type === 'MemberExpression' && !f.computed) {
      const o = f.object, m = f.property.name;
      if (o.type === 'Identifier' && ESPERA[o.name] && !busca(o)) return ESPERA[o.name] === '*' || ESPERA[o.name].includes(m);
      if (METODOS.has(m)) return true;
      if (m === 'setDescription' && src.slice(o.start, o.end).startsWith('DriveApp')) return true;
      if (LISTAS.has(m) && fnArg(c.arguments[0]) && asinc.has(fnArg(c.arguments[0]))) { envolver.set(c, m); return true; }
    }
    return false;
  };
  for (let cambio = true; cambio;) {
    cambio = false;
    for (const c of llamadas) {
      if (!espera.has(c) && decide(c)) { espera.add(c); cambio = true; const F = fnDe(c); if (!F) throw new Error('Llamada que espera fuera de una función, ' + linea(c)); if (!asinc.has(F)) asinc.add(F); }
      // función async pasada como argumento a una función propia: allá dentro se espera al llamarla
      if (c.callee.type === 'Identifier') { const b = busca(c.callee); if (b && b.d.fn) c.arguments.forEach((a, i) => { const g = fnArg(a); if (g && asinc.has(g)) { const k = b.d.fn.start + ':' + i; if (!param.has(k)) { param.add(k); cambio = true; } } }); }
    }
  }
  // --- Usos que no se saben traducir: mejor fallar
  for (const g of asinc) {
    const p = padre.get(g); if (g.type === 'FunctionDeclaration' || p.type === 'VariableDeclarator') continue;
    if (p.type === 'CallExpression' && (p.callee === g || envolver.has(p) || p.callee.type === 'Identifier' && busca(p.callee)?.d.fn)) continue;
    throw new Error('Función que espera en un lugar que no sé traducir (' + p.type + '), ' + linea(g));
  }
  full(ast, n => { if (n.type !== 'Identifier') return; const p = padre.get(n); if (!p) return; const b = busca(n); if (!b || !b.d.fn || !asinc.has(b.d.fn) || b.d.fn.id === n) return;
    if (p.type === 'CallExpression' && (p.callee === n || envolver.has(p) || p.callee.type === 'Identifier')) return;
    if ((p.type === 'VariableDeclarator' && p.id === n) || (p.type === 'MemberExpression' && p.property === n && !p.computed) || (p.type === 'Property' && p.key === n && !p.computed && p.value !== n) || (p.type === 'UnaryExpression' && p.operator === 'typeof')) return;
    throw new Error('«' + n.name + '» espera y se usa sin llamarla, ' + linea(n)); });

  // --- Globales que cambian
  const glob = alc.get(ast), mut = new Set();
  const raiz = n => { while (n.type === 'MemberExpression') n = n.object; return n; };
  full(ast, n => { const t = n.type === 'AssignmentExpression' ? n.left : n.type === 'UpdateExpression' ? n.argument : null; if (!t || t.type !== 'Identifier') return; const b = busca(t); if (b && b.s === ast) mut.add(t.name); });
  // --- Escribe
  const s = new MagicString(src), inic = [];
  for (const g of asinc) s.prependRight(g.start, 'async ');
  for (const c of [...espera].sort((a, b) => (a.end - a.start) - (b.end - b.start))) {   // de adentro hacia afuera
    if (envolver.has(c)) { const f = c.callee; s.prependRight(c.start, '(await $lista('); s.overwrite(f.object.end, c.arguments[0].start, ", '" + envolver.get(c) + "', "); s.appendLeft(c.end, ')'); }
    else { s.prependRight(c.start, '(await '); s.appendLeft(c.end, ')'); }
  }
  full(ast, n => {
    if (n.type !== 'Identifier' || !mut.has(n.name)) return; const p = padre.get(n);
    if ((p.type === 'MemberExpression' && p.property === n && !p.computed) || (p.type === 'Property' && p.key === n && !p.shorthand)) return;
    const b = busca(n); if (!b || b.s !== ast) return;
    if (p.type === 'VariableDeclarator' && p.id === n) return;
    if (p.type === 'Property' && p.shorthand) throw new Error('Global abreviada, ' + linea(n));
    s.overwrite(n.start, n.end, '$yo().g.' + n.name);
  });
  for (const n of ast.body) if (n.type === 'VariableDeclaration' && n.declarations.some(d => mut.has(d.id.name))) {
    if (!n.declarations.every(d => mut.has(d.id.name) && (!d.init || d.init.type === 'Literal'))) throw new Error('Global mixta, ' + linea(n));
    n.declarations.forEach(d => inic.push(d.id.name + ': ' + (d.init ? d.init.raw : 'undefined'))); s.overwrite(n.start, n.end, '/* ' + n.declarations.map(d => d.id.name).join(', ') + ': propia de cada consulta */');
  }
  for (const c of llamadas) if (c.callee.type === 'MemberExpression' && c.callee.property.name === 'sort') { const g = fnArg(c.arguments[0]); if (g && asinc.has(g)) throw new Error('Orden que espera, ' + linea(c)); }
  const cod = "// Generado por construir.mjs a partir de apps-script/*.gs. No editar.\n/* eslint-disable */\nimport { " + SERVICIOS.join(', ') + ", horaLocal, $lista, $yo } from '../google.js';\n" + s.toString() +
    '\nexport const GLOBALES = () => ({ ' + inic.join(', ') + ' });\nexport { ' + exportar.join(', ') + ' };\n';
  return { cod, info: { funciones: glob.size, asinc: asinc.size, espera: espera.size, globales: [...mut] } };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const extras = readFileSync(AQUI + '../apps-script/Extras.gs', 'utf8'), corte = extras.indexOf('/* ---------- Conector para el motor de Cloudflare');
  if (corte < 0) throw new Error('No encuentro la sección del conector en Extras.gs');
  const src = readFileSync(AQUI + '../apps-script/WebApp.gs', 'utf8') + '\n' + extras.slice(0, corte);   // el conector corre solo en Google
  const { cod, info } = traducir(src);
  mkdirSync(AQUI + 'salida', { recursive: true });
  writeFileSync(AQUI + 'salida/organizador.js', cod);
  parse(cod, { ecmaVersion: 2023, sourceType: 'module' });
  console.log('Listo:', JSON.stringify(info), Math.round(cod.length / 1024) + ' KB');
}
