/* Organizador Blackline: el motor en Cloudflare (reemplaza a la planilla de Google y a Apps Script).
   No tiene dirección pública: solo el puente (whatsapp-puente) puede hablarle. */
import { DurableObject, WorkerEntrypoint } from 'cloudflare:workers';
import { Nucleo } from './nucleo.js';
import { PISO } from './hojas.js';
import { calculadas, fijarHoy } from './formulas.js';

const TZ = 'America/Santiago';
async function pide(url, init) {
  const r = await fetch(url, Object.assign({ signal: AbortSignal.timeout(280000) }, init)), h = {}; r.headers.forEach((v, k) => { h[k] = v; });
  return { status: r.status, headers: h, body: await r.arrayBuffer() };
}
// Ayudante para consultas que salen a internet más de 45 veces: cada uno trae su propio cupo.
export class Salida extends DurableObject { ir(url, init) { return pide(url, init); } }

export class Motor extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.n = null;
    ctx.blockConcurrencyWhile(async () => { this.n = this.nuevo(); });
  }
  nuevo() {
    const { ctx, env } = this;
    return new Nucleo({ sql: ctx.storage.sql, env, tz: TZ, idPlanilla: env.PLANILLA_ID || 'organizador', sombra: env.SOMBRA !== '0', ir: pide,
      ayudante: async (k, url, init) => { const q = new Request(url, init), cuerpo = q.body ? await q.arrayBuffer() : undefined, h = {}; q.headers.forEach((v, n) => { h[n] = v; }); return env.SALIDA.get(env.SALIDA.idFromName('s' + k)).ir(url, { method: q.method, headers: h, body: cuerpo, redirect: init.redirect }); },
      conector: (op, d) => this.google(op, d), alarma: ms => ctx.storage.setAlarm(ms) });
  }
  // Gmail, Calendar y Drive siguen en Google: un Apps Script chico los lee para el motor.
  async google(op, d) {
    const { env } = this; if (env.SOMBRA !== '0') throw new Error('Motor en prueba: sin conexión a Google.');
    if (!env.CONECTOR_URL || !env.CONECTOR_CLAVE) throw new Error('Falta conectar Gmail, Calendar y Drive (CONECTOR_URL y CONECTOR_CLAVE en Cloudflare).');
    this.n.libro.guardar();
    const r = await pide(env.CONECTOR_URL, { method: 'POST', redirect: 'follow', body: JSON.stringify({ clave: env.CONECTOR_CLAVE, op, d }) }), t = new TextDecoder().decode(r.body); let j;
    try { j = JSON.parse(t); } catch (e) { throw new Error('Google no respondió bien (' + r.status + ')'); }
    if (!j.ok) throw new Error(j.error || 'Google no pudo hacer ' + op); return j;
  }
  consulta(cuerpo) { return this.n.consulta(cuerpo); }
  async alarm() {
    const im = this.ctx.storage.kv.get('importar'); if (im) return this.importar(im);
    if (this.env.SOMBRA !== '0') return; await this.n.turno();
  }
  /* Trae la copia de la planilla que el puente dejó en D1. Va por tandas; cada una es un turno de la alarma. */
  async importar(im) {
    const st = this.ctx.storage, db = this.env.DB; this._im = this._im || null;
    if (!im || im === true || !this._im) { const L = (await db.prepare('SELECT n AS hoja, orden, f FROM base_hojas ORDER BY orden').all()).results; this._im = { L, i: 0, t: Date.now(), filas: 0 }; st.kv.put('importar', { t: Date.now() }); }
    const I = this._im, corte = Date.now() + 20000;
    while (I.i < I.L.length) {
      const h = I.L[I.i].hoja; let desde = -1, primera = true;
      for (;;) {
        const R = (await db.prepare('SELECT fila, d FROM base_filas WHERE hoja = ? AND fila > ? ORDER BY fila LIMIT 1000').bind(h, desde).all()).results;
        const F = R.map(x => [x.fila, JSON.parse(x.d)]); this.n.cargar({ n: h, orden: I.L[I.i].orden, piso: PISO.includes(h) ? I.L[I.i].f : 0 }, F, primera); primera = false; I.filas += F.length;
        if (R.length < 1000) break; desde = R[R.length - 1].fila;
      }
      this.n._cierra(); I.i++;
      if (Date.now() > corte) { await st.setAlarm(Date.now() + 100); return; }
    }
    this.n.terminar(); st.kv.delete('importar'); st.kv.put('importado', { t: Date.now(), ms: Date.now() - I.t, hojas: I.L.length, filas: I.filas }); this._im = null;
  }
  // Compara mis fórmulas con los valores que Google había calculado el día de la copia (p. ej. «2026-12-27T21:00:00Z»).
  formulas(dia) {
    const L = this.n.libro, R = {}; fijarHoy(new Date(dia));
    try {
      for (const [h, f, nf, c, nc] of [['Tareas', 4, 397, 1, 20], ['Config', 5, 60, 1, 25], ['Proyectos', 5, 20, 1, 14], ['Hábitos', 4, 40, 1, 36], ['Semana', 1, 32, 1, 9], ['Hoy', 9, 1, 4, 1]]) {
        const H = L.hoja(h); if (!H) continue; const V = H.leer(f, c, nf, nc), F = calculadas(L, h, f, c, V.map(r => r.slice())), o = R[h] = { iguales: 0, malas: 0, ej: [] };
        V.forEach((r, i) => r.forEach((v, j) => { const w = F[i][j], x = v instanceof Date ? +v : v, y = w instanceof Date ? +w : w; if (x === y || (typeof x === 'number' && typeof y === 'number' && Math.abs(x - y) < 1e-9)) { if (x !== '') o.iguales++; } else { o.malas++; if (o.ej.length < 12) o.ej.push([f + i, c + j, String(x).slice(0, 40), String(y).slice(0, 40)]); } }));
      }
    } finally { fijarHoy(null); }
    return R;
  }
  // Solo en prueba: contesta lo que se le deja escrito en la tabla motor_pruebas de D1.
  async pruebas() {
    const db = this.env.DB; if (this.env.SOMBRA === '0') return;
    await db.prepare('CREATE TABLE IF NOT EXISTS motor_pruebas (id INTEGER PRIMARY KEY AUTOINCREMENT, pide TEXT, dice TEXT, ms INTEGER, t INTEGER)').run();
    for (const x of (await db.prepare('SELECT id, pide FROM motor_pruebas WHERE dice IS NULL ORDER BY id LIMIT 10').all()).results) {
      const t = Date.now(); let r;
      try {
        const p = JSON.parse(x.pide);
        if (p.importar) { this._im = null; this.ctx.storage.kv.put('importar', true); await this.ctx.storage.setAlarm(Date.now() + 100); r = 'importando'; }
        else if (p.estado) r = JSON.stringify({ importado: this.ctx.storage.kv.get('importado'), importando: this.ctx.storage.kv.get('importar'), bytes: this.ctx.storage.sql.databaseSize, hojas: [...this.n.libro.hojas.values()].map(h => [h.n, h.total()]) });
        else if (p.formulas) r = JSON.stringify(this.formulas(p.formulas));
        else r = await this.n.consulta(JSON.stringify(p));
      } catch (e) { r = 'ERROR ' + (e && e.stack || e); }
      await db.prepare('UPDATE motor_pruebas SET dice = ?, ms = ?, t = ? WHERE id = ?').bind(String(r).slice(0, 1500000), Date.now() - t, t, x.id).run();
    }
  }
}
const casa = env => env.MOTOR.get(env.MOTOR.idFromName('blackline'));
export default class extends WorkerEntrypoint {
  consulta(cuerpo) { return casa(this.env).consulta(cuerpo); }           // lo llama el puente
  async fetch() { return new Response('No hay nada aquí.', { status: 404 }); }
  async scheduled() { await casa(this.env).pruebas(); }
}
