/* El corazón del motor: junta las hojas, las propiedades, la memoria corta, los relojes y ejecuta el organizador.
   No depende de Cloudflare (recibe una base SQLite con .exec), así que se prueba también en el computador. */
import { createHash } from 'node:crypto';
import { Libro, empacar, deCopia, POR_BLOQUE } from './hojas.js';
import { ejecucion, Candados, pedido } from './google.js';
import * as APP from './salida/organizador.js';

const huella = s => createHash('sha256').update(String(s)).digest('hex').slice(0, 16);
// Claves que se guardan en Cloudflare (Settings → Variables and Secrets) y no en la base.
export const SECRETAS = /^(ANTHROPIC_API_KEY|BSALE_TOKEN|IG_TOKEN|CANVA_CLIENT_ID|CANVA_CLIENT_SECRET|PEXELS_KEY|GITHUB_TOKEN|CRM_TOKEN|OPENAI_API_KEY)$/;
const IDAS = 45;   // Cloudflare gratis permite 50 salidas a internet por consulta; pasado esto se usan ayudantes

export class Nucleo {
  /* op: { sql, env, tz, idPlanilla, sombra, ir(url, init), ayudante(n, url, init), conector(op, d), alarma(ms) } */
  constructor(op) {
    Object.assign(this, op); const q = this.sql; this.ahora = op.ahora || (() => Date.now());
    q.exec('CREATE TABLE IF NOT EXISTS props (k TEXT PRIMARY KEY, v TEXT, env TEXT) WITHOUT ROWID');
    q.exec('CREATE TABLE IF NOT EXISTS memoria (k TEXT PRIMARY KEY, v TEXT, exp INTEGER) WITHOUT ROWID');
    q.exec('CREATE TABLE IF NOT EXISTS relojes (id INTEGER PRIMARY KEY AUTOINCREMENT, fn TEXT, cada INTEGER, prox INTEGER, ult INTEGER, dur INTEGER, error TEXT)');
    q.exec('CREATE TABLE IF NOT EXISTS hechas (uid TEXT PRIMARY KEY, r TEXT, t INTEGER) WITHOUT ROWID'); this.enCurso = new Map();
    this.libro = new Libro(q, this.tz); this.candados = new Candados(); this.n = 0; this.activas = 0;
    this.P = new Map(q.exec('SELECT k, v, env FROM props').toArray().map(x => [x.k, x])); this.M = new Map();
    this.propiedades = this._propiedades(); this.memoria = this._memoria(); this.relojes = this._relojes();
  }
  _propiedades() {
    const S = this, P = this.P, deEnv = k => SECRETAS.test(k) && S.env[k] ? String(S.env[k]) : null;
    // Una clave que cambia sola (Instagram, Canva) queda en la base; si después se cambia a mano en Cloudflare, manda la nueva.
    const get = k => { const e = deEnv(k), p = P.get(k); return p && (!e || p.env === huella(e)) ? p.v : e; };
    const set = (k, v) => { v = String(v); if (get(k) === v) return; const e = deEnv(k), x = { k, v, env: e ? huella(e) : null }; P.set(k, x); S.sql.exec('INSERT OR REPLACE INTO props (k, v, env) VALUES (?, ?, ?)', k, v, x.env); };
    return { getProperty: k => get(k) ?? null, setProperty(k, v) { set(k, v); return this; }, setProperties(o) { for (const k in o) set(k, o[k]); return this; },
      deleteProperty(k) { if (P.delete(k)) S.sql.exec('DELETE FROM props WHERE k = ?', k); return this; },
      getKeys: () => [...new Set([...P.keys(), ...Object.keys(S.env).filter(k => deEnv(k))])], getProperties() { const o = {}; for (const k of this.getKeys()) o[k] = get(k); return o; } };
  }
  _memoria() {
    const S = this, M = this.M;
    const get = k => { let x = M.get(k); if (!x) { x = S.sql.exec('SELECT v, exp FROM memoria WHERE k = ?', k).toArray()[0]; if (!x) return null; M.set(k, x); } if (x.exp <= S.ahora()) { M.delete(k); S.sql.exec('DELETE FROM memoria WHERE k = ?', k); return null; } return x.v; };
    const put = (k, v, s) => { v = String(v); if (v.length > 100000) throw new Error('Argumento demasiado grande: value'); const x = { v, exp: S.ahora() + Math.min(21600, s || 600) * 1000 }; M.set(k, x); S.sql.exec('INSERT OR REPLACE INTO memoria (k, v, exp) VALUES (?, ?, ?)', k, v, x.exp); };
    const remove = k => { M.delete(k); S.sql.exec('DELETE FROM memoria WHERE k = ?', k); };
    return { get, put, remove, getAll: L => { const o = {}; for (const k of L) { const v = get(k); if (v !== null) o[k] = v; } return o; }, putAll(o, s) { for (const k in o) put(k, o[k], s); }, removeAll: L => L.forEach(remove) };
  }
  _relojes() {
    const S = this;
    return { lista: () => S.sql.exec('SELECT * FROM relojes ORDER BY prox').toArray(), borrar(id) { S.sql.exec('DELETE FROM relojes WHERE id = ?', id); },
      crear(fn, cada, tras) { if (typeof APP[fn] !== 'function') throw new Error('No existe la tarea ' + fn); S.sql.exec('INSERT INTO relojes (fn, cada, prox) VALUES (?, ?, ?)', fn, cada, S.ahora() + tras); S.despertar(); } };
  }
  despertar() { const r = this.sql.exec('SELECT min(prox) AS p FROM relojes').toArray()[0]; if (r && r.p && this.alarma) this.alarma(Math.max(r.p, this.ahora() + 500)); }

  // Todo lo que corre pasa por aquí: cada consulta con sus propias variables; al terminar se guarda lo que cambió y se sueltan los candados.
  async correr(nombre, f) {
    const e = { id: ++this.n, nombre, motor: this, g: APP.GLOBALES(), idas: 0, eventos: new Map() }; this.activas++;
    try { return await ejecucion.run(e, async () => { try { return await f(); } finally { if (e.eventos.size) await this.conector('eventosCambiar', { L: [...e.eventos.values()] }); } }); }
    finally { try { this.libro.guardar(); } finally { this.candados.soltarTodo(e); this.activas--; if (!this.activas) this.libro.aliviar(); } }
  }
  // Si la app reenvía un cambio (se cortó internet y no supo si llegó), trae el mismo «uid»: se devuelve la respuesta anterior sin repetirlo.
  async consulta(cuerpo) {
    let uid = ''; if (cuerpo.includes('"uid"')) try { uid = String(JSON.parse(cuerpo).uid || '').slice(0, 60); } catch (e) {}
    if (!uid) return this._consulta(cuerpo);
    if (this.enCurso.has(uid)) return this.enCurso.get(uid);
    const x = this.sql.exec('SELECT r FROM hechas WHERE uid = ?', uid).toArray()[0]; if (x) return x.r;
    const pr = this._consulta(cuerpo).then(r => { if (r.startsWith('{"ok":true')) this.sql.exec('INSERT OR REPLACE INTO hechas (uid, r, t) VALUES (?, ?, ?)', uid, r.length < 200000 ? r : '{"ok":true}', this.ahora()); return r; }).finally(() => this.enCurso.delete(uid));
    this.enCurso.set(uid, pr); return pr;
  }
  async _consulta(cuerpo) { const r = await this.correr('consulta', () => APP.doPost({ postData: { contents: cuerpo }, parameter: {} })); return r.texto; }
  async salir(e, url, init) {
    if (this.sombra) throw new Error('Motor en prueba: sin salida a internet.');
    this.libro.guardar();   // antes de esperar a otro servidor, lo hecho queda guardado
    return ++e.idas > IDAS ? this.ayudante(Math.floor((e.idas - IDAS - 1) / IDAS), url, init) : this.ir(url, init);
  }
  // Corre las tareas programadas que ya tocan. Una falla queda anotada y no detiene a las demás.
  async turno() {
    const t = this.ahora();
    for (const r of this.sql.exec('SELECT * FROM relojes WHERE prox <= ? ORDER BY prox', t).toArray()) {
      if (r.cada) this.sql.exec('UPDATE relojes SET prox = ? WHERE id = ?', Math.max(r.prox + r.cada, t + r.cada / 2), r.id); else this.sql.exec('DELETE FROM relojes WHERE id = ?', r.id);
      const a = this.ahora(); let err = null;
      try { await this.correr(r.fn, () => APP[r.fn]()); } catch (x) { err = String(x && x.message || x).slice(0, 500); console.log('Reloj ' + r.fn + ': ' + err); }
      if (r.cada) this.sql.exec('UPDATE relojes SET ult = ?, dur = ?, error = ? WHERE id = ?', a, this.ahora() - a, err, r.id);
    }
    this.sql.exec('DELETE FROM memoria WHERE exp <= ?', t); this.sql.exec('DELETE FROM hechas WHERE t < ?', t - 7 * 864e5); this.despertar();
  }
  // Carga una hoja completa desde la copia: filas = [[número de fila, [valores]], …] en orden, por tandas.
  cargar(hoja, filas, primera) {
    const q = this.sql;
    if (primera) { q.exec('DELETE FROM bloques WHERE hoja = ?', hoja.n); q.exec('INSERT OR REPLACE INTO hojas (n, orden, piso) VALUES (?, ?, ?)', hoja.n, hoja.orden, hoja.piso || 0); this._c = { id: 1, F: [], sig: 1 }; }
    const c = this._c, sale = () => { q.exec('INSERT INTO bloques (hoja, id, n, d) VALUES (?, ?, ?, ?)', hoja.n, c.id++, c.F.length, empacar(c.F)); c.F = []; };
    for (const [n, d] of filas) { while (c.sig < n) { c.F.push([]); c.sig++; if (c.F.length === POR_BLOQUE) sale(); } const r = d.map(deCopia); while (r.length && (r[r.length - 1] === '' || r[r.length - 1] === null)) r.pop(); c.F.push(r); c.sig++; if (c.F.length === POR_BLOQUE) sale(); }
    this._cierra = () => { if (c.F.length) sale(); };
  }
  terminar() { this._cierra && this._cierra(); this._c = this._cierra = null; this.libro = new Libro(this.sql, this.tz); }
}
export { APP, pedido };
