/* Las hojas de la antigua planilla, guardadas en la base SQLite del motor.
   Cada hoja son bloques de hasta 200 filas (un bloque = una fila de SQLite con JSON). Cambiar una celda reescribe un solo bloque:
   así las 91.000 filas caben de sobra en los topes gratis (100.000 escrituras y 5 millones de lecturas al día).
   Solo quedan en memoria las hojas usadas hace poco. */
import { calculadas, PISO } from './formulas.js';

export const POR_BLOQUE = 200;
const TOPE_MEMORIA = 14e6;   // letras de JSON abiertas a la vez (el motor tiene 128 MB)
const FECHA = '\u0001';

const guarda = v => v instanceof Date ? (isNaN(v) ? '' : FECHA + v.getTime()) : v === undefined || v === null || (typeof v === 'number' && !isFinite(v)) ? '' : v;
export const empacar = filas => JSON.stringify(filas.map(r => r.map(guarda)));
export const abrir = js => { const F = JSON.parse(js); for (const r of F) for (let i = 0; i < r.length; i++) { const v = r[i]; if (typeof v === 'string' && v.charCodeAt(0) === 1) r[i] = new Date(+v.slice(1)); } return F; };
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/;
export const deCopia = v => typeof v === 'string' && v.length === 24 && ISO.test(v) ? new Date(v) : v;   // la copia en D1 guardó las fechas como texto ISO

export class Libro {
  constructor(sql, tz) {
    this.sql = sql; this.tz = tz; this.hojas = new Map(); this.reloj = 0;
    sql.exec('CREATE TABLE IF NOT EXISTS hojas (n TEXT PRIMARY KEY, orden INTEGER, piso INTEGER DEFAULT 0)');
    sql.exec('CREATE TABLE IF NOT EXISTS bloques (hoja TEXT, id INTEGER, n INTEGER, d TEXT, PRIMARY KEY (hoja, id)) WITHOUT ROWID');
    for (const h of sql.exec('SELECT n, orden, piso FROM hojas ORDER BY orden').toArray()) this.hojas.set(h.n, new Hoja(this, h.n, h.piso));
    for (const b of sql.exec('SELECT hoja, id, n FROM bloques ORDER BY hoja, id').toArray()) { const h = this.hojas.get(b.hoja); if (h) h.bl.push({ id: b.id, n: b.n, fil: null, let: 0, sucio: false }); }
  }
  hoja(n) { return this.hojas.get(n) || null; }
  crear(n) {
    if (this.hojas.has(n)) throw new Error('Ya existe una hoja con el nombre «' + n + '».');
    const h = new Hoja(this, n, 0); this.hojas.set(n, h);
    this.sql.exec('INSERT INTO hojas (n, orden, piso) VALUES (?, ?, 0)', n, this.hojas.size); return h;
  }
  // Escribe en la base los bloques que cambiaron. Devuelve cuántos fueron.
  guardar() {
    let k = 0;
    for (const h of this.hojas.values()) if (h.sucia) {
      for (const id of h.borrados) { this.sql.exec('DELETE FROM bloques WHERE hoja = ? AND id = ?', h.n, id); k++; }
      h.borrados = [];
      for (const b of h.bl) if (b.sucio) { const d = empacar(b.fil); this.sql.exec('INSERT OR REPLACE INTO bloques (hoja, id, n, d) VALUES (?, ?, ?, ?)', h.n, b.id, b.fil.length, d); b.let = d.length; b.sucio = false; k++; }
      h.sucia = false;
    }
    return k;
  }
  // Suelta de la memoria las hojas que hace más tiempo no se usan.
  aliviar() {
    const L = [...this.hojas.values()].map(h => ({ h, l: h.bl.reduce((a, b) => a + (b.fil ? b.let : 0), 0) })).filter(x => x.l).sort((a, b) => a.h.uso - b.h.uso);
    let t = L.reduce((a, x) => a + x.l, 0);
    for (const x of L) { if (t <= TOPE_MEMORIA) break; if (x.h.sucia) continue; x.h.bl.forEach(b => { b.fil = null; }); t -= x.l; }
    return t;
  }
}

export class Hoja {
  constructor(libro, n, piso) { this.libro = libro; this.n = n; this.piso = piso || 0; this.bl = []; this.borrados = []; this.sucia = false; this.uso = 0; }
  filasDe(b) {
    if (!b.fil) { const r = this.libro.sql.exec('SELECT d FROM bloques WHERE hoja = ? AND id = ?', this.n, b.id).toArray()[0]; if (!r) throw new Error('Falta un bloque de «' + this.n + '»'); b.fil = abrir(r.d); b.let = r.d.length; }
    this.uso = ++this.libro.reloj; return b.fil;
  }
  total() { let t = 0; for (const b of this.bl) t += b.fil ? b.fil.length : b.n; return t; }
  // Recorre las filas desde..hasta (base 1). f(filaReal o undefined, número)
  recorrer(desde, n, f) {
    let base = 0;
    for (const b of this.bl) {
      const t = b.fil ? b.fil.length : b.n;
      if (base + t >= desde && base < desde + n - 1 + 1) { const F = this.filasDe(b); for (let i = Math.max(0, desde - 1 - base); i < t && base + i + 1 < desde + n; i++) f(F[i], base + i + 1); }
      base += t; if (base >= desde + n - 1) return;
    }
  }
  ultima() {
    let base = this.total();
    for (let k = this.bl.length - 1; k >= 0; k--) {
      const F = this.filasDe(this.bl[k]); base -= F.length;
      for (let i = F.length - 1; i >= 0; i--) if (F[i].some(v => v !== '' && v != null)) return Math.max(this.piso, base + i + 1);
    }
    return this.piso;
  }
  ultimaCol() { let m = 0; this.recorrer(1, this.total(), r => { for (let i = r.length - 1; i >= m; i--) if (r[i] !== '' && r[i] != null) { m = i + 1; break; } }); return m; }
  leer(r, c, nr, nc) {
    const V = Array.from({ length: nr }, () => Array(nc).fill(''));
    this.recorrer(r, nr, (x, k) => { const o = V[k - r]; for (let j = 0; j < nc; j++) { const v = x[c - 1 + j]; if (v !== undefined && v !== null) o[j] = v; } });
    return V;
  }
  leerCon(r, c, nr, nc) { return calculadas(this.libro, this.n, r, c, this.leer(r, c, nr, nc)); }
  crecer(hasta) {
    let t = this.total();
    while (t < hasta) {
      let b = this.bl[this.bl.length - 1];
      if (!b || (b.fil ? b.fil.length : b.n) >= POR_BLOQUE) { b = { id: Math.max(0, ...this.bl.map(x => x.id), ...this.borrados) + 1, n: 0, fil: [], let: 0, sucio: true }; this.bl.push(b); }
      const F = this.filasDe(b), k = Math.min(POR_BLOQUE - F.length, hasta - t); for (let i = 0; i < k; i++) F.push([]); t += k; b.sucio = true;
    }
    this.sucia = true;
  }
  escribir(r, c, V) {
    if (!V.length) return;
    this.crecer(r + V.length - 1);
    let base = 0;
    for (const b of this.bl) {
      const t = b.fil ? b.fil.length : b.n;
      if (base + t >= r && base < r + V.length - 1 + 1) {
        const F = this.filasDe(b); let toco = false;
        for (let i = Math.max(0, r - 1 - base); i < t && base + i + 1 < r + V.length; i++) {
          const x = F[i], o = V[base + i + 1 - r];
          for (let j = 0; j < o.length; j++) { const k = c - 1 + j; let v = o[j]; if (v === undefined || v === null) v = ''; if (v === '' && k >= x.length) continue; while (x.length < k) x.push(''); if (x[k] !== v) { x[k] = v; toco = true; } }
          while (x.length && x[x.length - 1] === '') x.pop();
        }
        if (toco) { b.sucio = true; this.sucia = true; }
      }
      base += t; if (base >= r + V.length - 1) return;
    }
  }
  borrarFilas(desde, n) {
    let base = 0; const queda = [];
    for (const b of this.bl) {
      const t = b.fil ? b.fil.length : b.n, a = Math.max(0, desde - 1 - base), z = Math.min(t, desde - 1 + n - base);
      if (a < z) { const F = this.filasDe(b); F.splice(a, z - a); b.sucio = true; if (!F.length) this.borrados.push(b.id); }
      if (!(b.fil && !b.fil.length)) queda.push(b);
      base += t;
    }
    this.bl = queda; this.sucia = true;
  }
  insertar(despuesDe) {
    let base = 0;
    if (despuesDe >= this.total()) return this.crecer(despuesDe + 1);
    for (const b of this.bl) { const t = b.fil ? b.fil.length : b.n; if (despuesDe <= base + t) { this.filasDe(b).splice(despuesDe - base, 0, []); b.sucio = true; this.sucia = true; return; } base += t; }
  }
}
export { PISO };
