/* Imita los servicios de Google Apps Script que usa el organizador (SpreadsheetApp, UrlFetchApp, etc.) sobre la base del motor.
   Solo está lo que Extras.gs y WebApp.gs usan de verdad; pedir algo que no existe da un error claro en vez de callarse. */
import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, createHmac, randomUUID } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { formatear, leerFecha, pared, deLocal } from './tiempo.js';

export const ejecucion = new AsyncLocalStorage();       // cada consulta tiene la suya: {id, g (globales), motor, candados, idas}
export const $yo = () => { const e = ejecucion.getStore(); if (!e) throw new Error('Fuera de una consulta'); return e; };
const casa = () => $yo().motor;

// forEach/map/filter… cuando lo de adentro espera: uno por uno, en orden, como en Apps Script.
export async function $lista(L, que, f, ini) {
  const o = []; let ac = ini;
  for (let i = 0; i < L.length; i++) {
    if (!(i in L)) continue;
    if (que === 'reduce') { if (i === 0 && ini === undefined) ac = L[0]; else ac = await f(ac, L[i], i, L); continue; }
    const r = await f(L[i], i, L);
    if (que === 'map') o.push(r); else if (que === 'filter') { if (r) o.push(L[i]); } else if (que === 'flatMap') o.push(...[].concat(r));
    else if (que === 'some' && r) return true; else if (que === 'every' && !r) return false; else if (que === 'find' && r) return L[i]; else if (que === 'findIndex' && r) return i;
  }
  return { map: o, filter: o, flatMap: o, some: false, every: true, findIndex: -1, reduce: ac }[que];
}
// Un Date cuyos getHours/getDay… dan la hora de la tienda (el servidor trabaja en UTC).
export const horaLocal = d => pared(d, casa().tz);

/* ---------- Planilla ---------- */
// Google interpreta el texto que uno escribe en una celda: «123» queda número, «2026-12-28» queda fecha, 'texto queda texto
// y «+569…» también queda texto (comprobado con 21.000 filas reales de la planilla).
export function entrada(v, tz) {
  if (typeof v !== 'string') return v === undefined || v === null ? '' : v;
  if (v[0] === "'") return v.slice(1);
  if (v.length > 50000) throw new Error('Tu entrada contiene más del máximo de 50000 caracteres en una sola celda.');
  if (v.length > 25 || !/^[\d\-tfvTFV]/.test(v)) return v;
  const s = v.trim(); let m;
  if (/^-?\d{1,15}$/.test(s)) return Number(s);
  if (/^-?\d{1,12},\d+$/.test(s)) return Number(s.replace(',', '.'));
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) return Number(s.replace(/\./g, '').replace(',', '.'));
  if (/^(true|verdadero)$/i.test(s)) return true; if (/^(false|falso)$/i.test(s)) return false;
  if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s)) && m[2] >= 1 && m[2] <= 12 && m[3] >= 1 && m[3] <= 31) return deLocal(+m[1], +m[2], +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0), tz);
  if ((m = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})(?: (\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s)) && m[2] >= 1 && m[2] <= 12 && m[1] >= 1 && m[1] <= 31) return deLocal(+m[3], +m[2], +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0), tz);
  if ((m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(s)) && m[1] < 24 && m[2] < 60) return deLocal(1899, 12, 30, +m[1], +m[2], +(m[3] || 0), tz);
  return v;
}
const letra = s => [...s.toUpperCase()].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0);
class Rango {
  constructor(h, r, c, nr, nc) { if (!(r >= 1 && c >= 1 && nr >= 1 && nc >= 1)) throw new Error('El rango debe tener al menos 1 fila y 1 columna.'); Object.assign(this, { h, r: Math.floor(r), c: Math.floor(c), nr: Math.floor(nr), nc: Math.floor(nc) }); }
  getValues() { return this.h.leerCon(this.r, this.c, this.nr, this.nc); }
  getValue() { return this.h.leerCon(this.r, this.c, 1, 1)[0][0]; }
  getDisplayValues() { const tz = this.h.libro.tz; return this.getValues().map(r => r.map(v => v instanceof Date ? formatear(v, tz, 'dd/MM/yyyy') : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v))); }
  setValues(V) {
    if (V.length !== this.nr || V.some(r => r.length !== this.nc)) throw new Error('El número de filas o columnas de los datos no coincide con el rango: datos ' + V.length + '×' + (V[0] || []).length + ', rango ' + this.nr + '×' + this.nc + '.');
    const tz = this.h.libro.tz; this.h.escribir(this.r, this.c, V.map(r => r.map(v => entrada(v, tz)))); return this;
  }
  setValue(v) { const x = entrada(v, this.h.libro.tz); this.h.escribir(this.r, this.c, Array.from({ length: this.nr }, () => Array(this.nc).fill(x))); return this; }
  clearContent() { const t = this.h.total(), n = Math.min(this.nr, t - this.r + 1); if (n > 0) this.h.escribir(this.r, this.c, Array.from({ length: n }, () => Array(this.nc).fill(''))); return this; }
  createTextFinder(t) {
    let todo = false; const R = this, q = String(t).toLowerCase();
    const buscar = uno => { const o = []; R.h.recorrer(R.r, R.nr, (x, k) => { if (uno && o.length) return; for (let j = 0; j < R.nc; j++) { const v = x[R.c - 1 + j]; if (v === undefined || v === '') continue; const s = (v instanceof Date ? formatear(v, R.h.libro.tz, 'dd/MM/yyyy') : String(v)).toLowerCase(); if (todo ? s === q : s.includes(q)) o.push(new Rango(R.h, k, R.c + j, 1, 1)); } }); return o; };
    return { matchEntireCell(b) { todo = b; return this; }, findNext: () => buscar(true)[0] || null, findAll: () => buscar(false) };
  }
  getRow() { return this.r; } getColumn() { return this.c; } getNumRows() { return this.nr; } getNumColumns() { return this.nc; }
  setFontWeight() { return this; } insertCheckboxes() { return this; } setNumberFormat() { return this; } setWrap() { return this; } setBackground() { return this; }
}
class Pestana {
  constructor(h) { this.h = h; }
  getName() { return this.h.n; } getLastRow() { return this.h.ultima(); } getLastColumn() { return this.h.ultimaCol(); }
  getRange(r, c, nr, nc) {
    if (typeof r === 'string') { const m = /^([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?$/i.exec(r); if (!m) throw new Error('Rango no válido: ' + r); const c1 = letra(m[1]), r1 = +m[2]; return new Rango(this.h, r1, c1, m[4] ? +m[4] - r1 + 1 : 1, m[3] ? letra(m[3]) - c1 + 1 : 1); }
    return new Rango(this.h, r, c, nr === undefined ? 1 : nr, nc === undefined ? 1 : nc);
  }
  appendRow(L) { const tz = this.h.libro.tz; this.h.escribir(this.h.ultima() + 1, 1, [L.map(v => entrada(v, tz))]); return this; }
  deleteRow(i) { this.deleteRows(i, 1); return this; }
  deleteRows(i, n) { if (!(n >= 1)) throw new Error('El número de filas debe ser al menos 1.'); if (i > this.h.total()) throw new Error('Esas filas están fuera de los límites.'); this.h.borrarFilas(i, n); }
  insertRowAfter(i) { this.h.insertar(i); return this; }
  setFrozenRows() {} hideSheet() { return this; } setTabColor() { return this; } setColumnWidth() { return this; }
}
const LIBRO = {
  getId: () => casa().idPlanilla, getName: () => 'Organizador', getSpreadsheetTimeZone: () => casa().tz, toast() {},
  getSheetByName(n) { const h = casa().libro.hoja(n); return h ? new Pestana(h) : null; },
  getSheets: () => [...casa().libro.hojas.values()].map(h => new Pestana(h)),
  insertSheet(n) { return new Pestana(casa().libro.crear(n)); },
};
export const SpreadsheetApp = {
  getActive: () => LIBRO, flush() {}, getUi() { throw new Error('Los menús de la planilla ya no existen: usa la app.'); },
  async openById(id) {
    if (id === casa().idPlanilla) return LIBRO;
    const r = await casa().conector('planilla', { id }), tz = casa().tz;
    return { getId: () => id, getName: () => r.nombre, getSheets: () => r.hojas.map(h => ({ getName: () => h.n, getLastRow: () => h.f, getLastColumn: () => h.c, getRange: (a, b, nr, nc) => { const V = () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => ((h.v[a - 1 + i] || [])[b - 1 + j]) ?? '')); return { getValues: V, getDisplayValues: V }; } })) };
  },
};

/* ---------- Propiedades, memoria corta y candados ---------- */
export const PropertiesService = { getScriptProperties: () => casa().propiedades };
export const CacheService = { getScriptCache: () => casa().memoria };
const candado = nombre => ({
  async tryLock(ms) { return casa().candados.tomar(nombre, $yo(), ms); },
  async waitLock(ms) { if (!(await casa().candados.tomar(nombre, $yo(), ms))) throw new Error('Se agotó el tiempo de espera del bloqueo: otro proceso lo tuvo ocupado demasiado tiempo.'); },
  releaseLock() { casa().candados.soltar(nombre, $yo()); }, hasLock() { return casa().candados.tiene(nombre, $yo()); },
});
export const LockService = { getScriptLock: () => candado('script'), getDocumentLock: () => candado('doc'), getUserLock: () => candado('usuario') };
export class Candados {
  constructor() { this.m = new Map(); }
  _c(n) { let c = this.m.get(n); if (!c) this.m.set(n, c = { de: null, fila: [] }); return c; }
  tiene(n, e) { return this._c(n).de === e; }
  tomar(n, e, ms) {
    const c = this._c(n); if (c.de === e) return Promise.resolve(true);
    if (!c.de) { c.de = e; return Promise.resolve(true); }
    return new Promise(ok => { const x = { e, ok, t: null }; x.t = setTimeout(() => { c.fila = c.fila.filter(y => y !== x); ok(false); }, Math.max(0, ms || 0)); c.fila.push(x); });
  }
  soltar(n, e) { const c = this._c(n); if (c.de !== e) return; const s = c.fila.shift(); c.de = s ? s.e : null; if (s) { clearTimeout(s.t); s.ok(true); } }
  soltarTodo(e) { for (const n of this.m.keys()) this.soltar(n, e); }
}

/* ---------- Utilidades ---------- */
const conSigno = b => Array.from(b, x => x > 127 ? x - 256 : x);
export const bytes = v => v instanceof Uint8Array ? v : Array.isArray(v) ? Uint8Array.from(v, x => x & 255) : Buffer.from(String(v), 'utf8');
export class Blob_ {
  constructor(d, tipo, nombre) { this.d = bytes(d); this.t = tipo || null; this.n = nombre || null; }
  getBytes() { return conSigno(this.d); } getContentType() { return this.t; } setContentType(t) { this.t = t; return this; } getName() { return this.n; } setName(n) { this.n = n; return this; }
  getDataAsString(cs) { return new TextDecoder(/8859|latin|1252/i.test(cs || '') ? 'windows-1252' : 'utf-8').decode(this.d); }
}
const enB64 = v => { const b = v instanceof Blob_ ? v.d : bytes(v); return Buffer.from(b.buffer, b.byteOffset, b.byteLength).toString('base64'); };
const ALG = { MD5: 'md5', SHA_1: 'sha1', SHA_256: 'sha256', SHA_512: 'sha512' };
export const Utilities = {
  DigestAlgorithm: { MD5: 'MD5', SHA_1: 'SHA_1', SHA_256: 'SHA_256', SHA_512: 'SHA_512' }, Charset: { UTF_8: 'UTF-8', US_ASCII: 'US-ASCII' },
  sleep: ms => new Promise(r => setTimeout(r, ms)), getUuid: () => randomUUID(),
  formatDate: formatear, parseDate: leerFecha,
  computeDigest: (a, v) => conSigno(createHash(ALG[a]).update(bytes(v)).digest()), computeHmacSha256Signature: (v, k) => conSigno(createHmac('sha256', bytes(k)).update(bytes(v)).digest()),
  base64Encode: enB64, base64EncodeWebSafe: v => enB64(v).replace(/\+/g, '-').replace(/\//g, '_'),
  base64Decode: s => conSigno(Buffer.from(String(s), 'base64')), base64DecodeWebSafe: s => conSigno(Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64')),
  newBlob: (d, t, n) => new Blob_(d, t, n),
  parseCsv(s, sep) {
    sep = sep || ','; const F = []; let f = [], x = '', q = false;
    for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === '"') { if (s[i + 1] === '"') { x += '"'; i++; } else q = false; } else x += c; } else if (c === '"') q = true; else if (c === sep) { f.push(x); x = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; f.push(x); F.push(f); f = []; x = ''; } else x += c; }
    if (x || f.length) { f.push(x); F.push(f); } return F;
  },
};
export const Logger = { log: (...a) => console.log(...a) };
export const ContentService = { MimeType: { JSON: 'application/json' }, createTextOutput: t => ({ texto: t, setMimeType() { return this; } }) };
export const MimeType = { GOOGLE_SHEETS: 'application/vnd.google-apps.spreadsheet', CSV: 'text/csv' };

/* ---------- Internet ---------- */
class Respuesta {
  constructor(s, h, b) { this.s = s; this.h = h; this.b = new Uint8Array(b); }
  getResponseCode() { return this.s; } getHeaders() { return this.h; } getAllHeaders() { return this.h; }
  getContentText(cs) { const m = cs || (/charset=([\w-]+)/i.exec(this.h['content-type'] || '') || [])[1] || 'utf-8'; let d; try { d = new TextDecoder(/8859-1|latin1/i.test(m) ? 'windows-1252' : m); } catch (e) { d = new TextDecoder(); } return d.decode(this.b); }
  getContent() { return conSigno(this.b); } getBlob() { return new Blob_(this.b, (this.h['content-type'] || '').split(';')[0] || null); }
}
export function pedido(url, o) {
  o = o || {}; const h = {}; for (const k in o.headers || {}) h[k] = String(o.headers[k]);
  const met = String(o.method || (o.payload !== undefined && o.payload !== null ? 'post' : 'get')).toUpperCase(); let cuerpo;
  const p = o.payload;
  if (p !== undefined && p !== null && met !== 'GET') {
    if (p instanceof Blob_) { cuerpo = p.d; if (p.t) h['Content-Type'] = p.t; }
    else if (typeof p === 'string') { cuerpo = p; h['Content-Type'] = o.contentType || 'application/x-www-form-urlencoded'; }
    else if (Array.isArray(p) || p instanceof Uint8Array) { cuerpo = bytes(p); if (o.contentType) h['Content-Type'] = o.contentType; }
    else if (Object.values(p).some(v => v instanceof Blob_)) { cuerpo = new FormData(); for (const k in p) if (p[k] instanceof Blob_) cuerpo.append(k, new Blob([p[k].d], { type: p[k].t || 'application/octet-stream' }), p[k].n || k); else cuerpo.append(k, String(p[k])); }
    else { cuerpo = new URLSearchParams(Object.entries(p).map(([k, v]) => [k, String(v)])).toString(); h['Content-Type'] = o.contentType || 'application/x-www-form-urlencoded'; }
  }
  if (o.contentType && cuerpo !== undefined && !(cuerpo instanceof FormData)) h['Content-Type'] = o.contentType;
  if (!Object.keys(h).some(k => k.toLowerCase() === 'user-agent')) h['User-Agent'] = 'Mozilla/5.0 (compatible; Google-Apps-Script)';
  return { url, init: { method: met, headers: h, body: cuerpo, redirect: o.followRedirects === false ? 'manual' : 'follow' } };
}
async function ir(url, o) {
  const m = casa();
  if (/^https:\/\/drive\.google\.com\/thumbnail/.test(url)) { const r = await m.conector('miniatura', { url }); return new Respuesta(r.codigo, { 'content-type': r.tipo }, bytes(Buffer.from(r.b64 || '', 'base64'))); }
  const p = pedido(url, o), r = await m.salir($yo(), p.url, p.init), h = r.headers, x = new Respuesta(r.status, h, r.body);
  if (r.status >= 400 && !(o && o.muteHttpExceptions)) throw new Error('Request failed for ' + new URL(url).origin + ' returned code ' + r.status + '. Truncated server response: ' + x.getContentText().slice(0, 300));
  return x;
}
export const UrlFetchApp = { fetch: (url, o) => ir(url, o), fetchAll: L => Promise.all(L.map(x => typeof x === 'string' ? ir(x) : ir(x.url, x))) };

/* ---------- XML (solo lo que usa la lista de videos de YouTube) ---------- */
export const XmlService = {
  getNamespace: (p, u) => ({ p, u: u || p }),
  parse(s) {
    const raiz = { n: '', a: {}, h: [], t: '' }, pila = [raiz], ent = x => x.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[e] ?? m));
    for (const m of String(s).matchAll(/<!\[CDATA\[([\s\S]*?)\]\]>|<(\/?)([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|<[!?][^>]*>|([^<]+)/g)) {
      const top = pila[pila.length - 1];
      if (m[1] !== undefined) top.t += m[1]; else if (m[6] !== undefined) top.t += ent(m[6]);
      else if (m[3]) { if (m[2]) pila.pop(); else { const e = { n: m[3], a: {}, h: [], t: '' }; for (const a of (m[4] || '').matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) e.a[a[1]] = ent(a[2] ?? a[3]); top.h.push(e); if (!m[5]) pila.push(e); } }
    }
    const el = e => ({ getName: () => e.n.split(':').pop(), getText: () => e.t, getValue: () => e.t, getNamespace: () => ({ p: '', u: '' }), getAttribute: k => k in e.a ? { getValue: () => e.a[k] } : null,
      getChildren: (n, ns) => e.h.filter(x => !n || calza(x, n, ns)).map(el), getChild: (n, ns) => { const x = e.h.find(y => calza(y, n, ns)); return x ? el(x) : null; }, getChildText: (n, ns) => { const x = e.h.find(y => calza(y, n, ns)); return x ? x.t : null; } });
    const calza = (x, n, ns) => { const [a, b] = x.n.includes(':') ? x.n.split(':') : ['', x.n]; return b === n && a === ((ns && ns.p && ns.p !== ns.u) ? ns.p : ''); };
    return { getRootElement: () => el(raiz.h[0]) };
  },
};

/* ---------- Relojes ---------- */
export const ScriptApp = {
  getOAuthToken: () => '', getProjectTriggers: () => casa().relojes.lista().map(t => ({ id: t.id, getHandlerFunction: () => t.fn, getUniqueId: () => t.id })), deleteTrigger: t => casa().relojes.borrar(t.id),
  newTrigger(fn) { let cada = 0, tras = 0; const b = { timeBased: () => b, everyMinutes(n) { cada = n * 6e4; return b; }, everyHours(n) { cada = n * 36e5; return b; }, after(ms) { tras = ms; return b; }, create() { casa().relojes.crear(fn, cada, tras || cada); return b; } }; return b; },
};
export const Session = { getEffectiveUser: () => ({ getEmail: () => casa().propiedades.getProperty('EX_CUENTA') || '' }) };

/* ---------- Gmail, Calendar y Drive: siguen en Google y se piden al conector ---------- */
const con = (op, d) => casa().conector(op, d);
export const GmailApp = {
  getInboxUnreadCount: async () => (await con('gmailSinLeer', {})).n,
  async search(q, ini, max) {
    const r = await con('gmail', { q, ini: ini || 0, max: max || 50, cab: /deliveredto/.test(q) ? ['Delivered-To', 'X-Forwarded-To', 'X-Forwarded-For'] : null });
    return r.hilos.map(h => ({ getId: () => h.id, getFirstMessageSubject: () => h.asunto, getMessages: () => h.m.map(m => ({ getId: () => m.id, getFrom: () => m.de, getTo: () => m.para, getCc: () => m.cc, getReplyTo: () => m.resp, getSubject: () => m.asunto, getDate: () => new Date(m.f), getPlainBody: () => m.txt, getHeader: k => (m.cab || {})[k] || '' })) }));
  },
};
const evento = (cal, e) => {
  const cambio = c => { const y = $yo(); let p = y.eventos.get(cal + e.id); if (!p) y.eventos.set(cal + e.id, p = { cal, id: e.id, c: {} }); Object.assign(p.c, c); };   // se mandan juntos al terminar la consulta
  return { getId: () => e.id, getTitle: () => e.t, getDescription: () => e.d || '', getLocation: () => e.l || '', getStartTime: () => new Date(e.i), getEndTime: () => new Date(e.f), isAllDayEvent: () => !!e.td, isRecurringEvent: () => !!e.r, getMyStatus: () => e.no ? 'NO' : 'YES', getGuestList: () => (e.g || []).map(x => ({ getEmail: () => x.e, getName: () => x.n })),
    deleteEvent: () => { $yo().eventos.delete(cal + e.id); return con('eventoBorrar', { cal, id: e.id }); }, setTitle(t) { e.t = t; cambio({ t }); }, setTime(a, b) { e.i = +a; e.f = +b; cambio({ i: +a, f: +b }); }, setDescription(d) { e.d = d; cambio({ d }); }, setColor(c) { cambio({ color: c }); }, removeAllReminders() { cambio({ sinAvisos: 1 }); }, addPopupReminder(m) { cambio({ aviso: m }); } };
};
const calendario = c => ({ getId: () => c.id, getName: () => c.n, getColor: () => c.color || '', isHidden: () => !!c.oculto, isOwnedByMe: () => !!c.mio,
  getEvents: async (a, b) => (await con('eventos', { cal: c.id, i: +a, f: +b })).eventos.map(e => evento(c.id, e)), getEventById: async id => { const r = await con('evento', { cal: c.id, id }); return r.evento ? evento(c.id, r.evento) : null; },
  createEvent: async (t, a, b, o) => evento(c.id, (await con('eventoCrear', { cal: c.id, t, i: +a, f: +b, d: (o || {}).description || '' })).evento), createAllDayEvent: async (t, a, o) => evento(c.id, (await con('eventoCrear', { cal: c.id, t, i: +a, td: 1, d: (o || {}).description || '' })).evento) });
export const CalendarApp = {
  Color: { PURPLE: 'PURPLE' }, EventColor: { RED: '11', BLUE: '9', YELLOW: '5', GRAY: '8' }, GuestStatus: { NO: 'NO' },
  async getAllCalendars() { const y = $yo(); return (y.cals || (y.cals = (await con('calendarios', {})).cals)).map(calendario); },
  async getCalendarById(id) { const y = $yo(); if (!y.cals) y.cals = (await con('calendarios', {})).cals; const c = y.cals.find(x => x.id === id); return c ? calendario(c) : null; },
  async getCalendarsByName(n) { return (await this.getAllCalendars()).filter(c => c.getName() === n); }, async getDefaultCalendar() { return calendario((await con('calendarios', {})).cals.find(c => c.principal)); },
  async createCalendar(n) { const r = await con('calendarioCrear', { n }); $yo().cals = null; return calendario(r.cal); },
};
const recorre = L => { let i = 0; return { hasNext: () => i < L.length, next: () => { if (i >= L.length) throw new Error('No hay más'); return L[i++]; } }; };
const archivo = f => ({ getId: () => f.id, getName: () => f.n, getMimeType: () => f.m, getDescription: () => f.d || '', getDateCreated: () => new Date(f.f), getLastUpdated: () => new Date(f.u || f.f), getUrl: () => f.url || '', setDescription: d => con('archivoTexto', { id: f.id, d }), getBlob: () => new Blob_(Buffer.from(f.b64 || '', 'base64'), f.m, f.n) });
const carpeta = c => ({ getId: () => c.id, getName: () => c.n, getUrl: () => c.url || '', getFiles: async () => recorre((await con('archivos', { id: c.id })).L.map(archivo)), getFolders: async () => recorre((await con('carpetas', { id: c.id })).L.map(carpeta)), getFoldersByName: async n => recorre((await con('carpetas', { id: c.id, n })).L.map(carpeta)),
  createFolder: async n => carpeta((await con('carpetaCrear', { id: c.id, n })).c), createFile: async b => archivo((await con('archivoCrear', { id: c.id, n: b.n, tipo: b.t, b64: enB64(b) })).a) });
export const DriveApp = {
  getFolderById: async id => carpeta((await con('carpeta', { id })).c), getFoldersByName: async n => recorre((await con('carpetas', { n })).L.map(carpeta)), createFolder: async n => carpeta((await con('carpetaCrear', { n })).c),
  // Con «datos» trae también el contenido. Sin eso no consulta nada: solo sirve para cambiar la descripción.
  getFileById: async (id, datos) => archivo(datos ? (await con('archivo', { id, datos: 1 })).a : { id }),
};
