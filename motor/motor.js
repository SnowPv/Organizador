/* Organizador Blackline: el motor en Cloudflare (reemplaza a la planilla de Google y a Apps Script).
   No tiene dirección pública: solo el puente (whatsapp-puente) puede hablarle. */
import { DurableObject, WorkerEntrypoint } from 'cloudflare:workers';
import { Nucleo } from './nucleo.js';
import { PISO } from './hojas.js';
import { calculadas, fijarHoy } from './formulas.js';

const TZ = 'America/Santiago', POR_GOOGLE = /^https:\/\/www\.specialized\.com\//;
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
  activo() { return !!this.ctx.storage.kv.get('activo'); }   // queda en true cuando termina la mudanza; antes no sale a internet ni corre tareas
  nuevo() {
    const { ctx, env } = this;
    return new Nucleo({ sql: ctx.storage.sql, env, tz: TZ, idPlanilla: env.PLANILLA_ID || 'organizador', sombra: !this.activo(), ir: (u, i) => POR_GOOGLE.test(u) ? this.webGoogle(u) : pide(u, i),
      ayudante: async (k, url, init) => { if (POR_GOOGLE.test(url)) return this.webGoogle(url); const q = new Request(url, init), cuerpo = q.body ? await q.arrayBuffer() : undefined, h = {}; q.headers.forEach((v, n) => { h[n] = v; }); return env.SALIDA.get(env.SALIDA.idFromName('s' + k)).ir(url, { method: q.method, headers: h, body: cuerpo, redirect: init.redirect }); },
      conector: (op, d) => this.google(op, d), alarma: ms => ctx.storage.setAlarm(ms) });
  }
  // Gmail, Calendar y Drive siguen en Google: el puente se los pide al Apps Script.
  async google(op, d) { if (!this.activo()) throw new Error('Motor en prueba: sin conexión a Google.'); this.n.libro.guardar(); return this.pedirGoogle(op, d); }
  async pedirGoogle(op, d) {
    const t = await this.env.PUENTE.pedir(op, d || {}); let j;
    try { j = JSON.parse(t); } catch (e) { throw new Error('Google no respondió bien'); }
    if (!j.ok) throw new Error(j.error || 'Google no pudo hacer ' + op); return j;
  }
  async webGoogle(url) { const r = await this.pedirGoogle('web', { url }); return { status: r.codigo, headers: { 'content-type': 'text/html; charset=utf-8' }, body: new TextEncoder().encode(r.t).buffer }; }
  consulta(cuerpo) { return this.n.consulta(cuerpo); }
  async alarm() {
    const im = this.ctx.storage.kv.get('importar'); if (im) return this.importar(im);
    if (this.ctx.storage.kv.get('mudanza')) return this.mudanza();
    if (this.activo()) await this.n.turno();
  }
  /* La mudanza, de una vez: deja quieto el script, trae lo último de la planilla, pasa la configuración y toma el mando.
     Si algo falla antes del final, todo vuelve a Google tal como estaba. Cada paso es un turno de la alarma. */
  async mudanza() {
    const kv = this.ctx.storage.kv, m = kv.get('mudanza'), db = this.env.DB, sigue = async x => { kv.put('mudanza', Object.assign(m, x)); await this.ctx.storage.setAlarm(Date.now() + 200); };
    const modo = v => db.prepare("INSERT OR REPLACE INTO base_estado (k, v) VALUES ('modo', ?)").bind(v).run();
    try {
      if (m.t && Date.now() - m.t > 40 * 60000) throw new Error('tardó más de 40 minutos');
      if (m.paso === 1) { await modo('mudando'); await new Promise(r => setTimeout(r, 21000)); const r = await this.pedirGoogle('mudar', { puente: m.puente }); kv.put('mudanza', Object.assign(m, { paso: 2, nueva: true, relojes: r.relojes })); return this.ctx.storage.setAlarm(Date.now() + m.espera); }   // que termine lo que el script tuviera a medias
      if (m.paso === 2) {
        const E = await this.env.PUENTE.copiar(!!m.nueva);
        if (E.fin && E.curso === '0') { const inf = JSON.parse(E.informe || '{}'); if (!inf.hojas || inf.malas.length) throw new Error('la copia no calzó: ' + E.informe); this._im = null; kv.put('importar', true); return sigue({ paso: 3, informe: inf }); }
        if (E.error) { m.fallas = (m.fallas || 0) + 1; if (m.fallas > 6) throw new Error('copia: ' + E.error); }
        return sigue({ nueva: false, vueltas: (m.vueltas || 0) + 1 });
      }
      if (m.paso === 3) {
        const im = kv.get('importado'); if (!im || im.filas !== m.informe.filas) throw new Error('entraron ' + (im && im.filas) + ' filas de ' + m.informe.filas);
        const r = await this.pedirGoogle('propiedades'); let n = 0;
        for (const k in r.props) { this.n.propiedades.setProperty(k, r.props[k]); n++; }
        const falta = r.claves.filter(k => this.n.propiedades.getProperty(k) === null && !/^EX_/.test(k));
        this.ctx.storage.sql.exec('DELETE FROM relojes');
        const min = 60000; for (const [fn, cada, tras] of [['ex_tareaAgente', 10, 2], ['ex_tareaHoraria', 60, 5], ['ex_tareaBase', 360, 9]]) this.ctx.storage.sql.exec('INSERT INTO relojes (fn, cada, prox) VALUES (?, ?, ?)', fn, cada * min, Date.now() + tras * min);
        await this.pedirGoogle('archivar');
        kv.put('activo', true); this.n.sombra = false; kv.delete('mudanza'); kv.put('mudado', { t: Date.now(), ms: Date.now() - m.t, props: n, falta, vueltas: m.vueltas }); await modo('motor'); this.n.despertar();
      }
    } catch (e) {
      kv.delete('mudanza'); kv.delete('activo'); kv.delete('importar'); this.n.sombra = true; this.ctx.storage.sql.exec('DELETE FROM relojes'); kv.put('mudado', { error: String(e && e.message || e), paso: m.paso, t: Date.now() });
      try { await this.pedirGoogle('volver'); } catch (x) { console.log('volver: ' + x.message); }
      await modo('google');
    }
  }
  // Devuelve el mando a Google. Lo que se cambió después de la mudanza queda solo en el motor.
  async volver() {
    const kv = this.ctx.storage.kv; await this.pedirGoogle('volver'); await this.env.DB.prepare("INSERT OR REPLACE INTO base_estado (k, v) VALUES ('modo', 'google')").run();
    kv.delete('activo'); kv.delete('mudanza'); this.n.sombra = true; return 'de vuelta en Google';
  }
  // Ensayo sin tocar nada: qué claves faltan, si Google contesta y qué sitios aceptan consultas desde Cloudflare.
  async ensayo(sitios) {
    const R = { sitios: {} }; try { const p = await this.pedirGoogle('propiedades'); R.props = Object.keys(p.props).length; R.claves = p.claves.map(k => [k, this.n.propiedades.getProperty(k) !== null]); } catch (e) { R.google = e.message; }
    for (const u of sitios || []) try { const t = Date.now(), r = await (POR_GOOGLE.test(u) ? this.webGoogle(u) : pide(u, { headers: { 'user-agent': 'Mozilla/5.0' } })); R.sitios[u] = [r.status, r.body.byteLength, Date.now() - t]; } catch (e) { R.sitios[u] = e.message; }
    return R;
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
    this.n.terminar(); st.kv.delete('importar'); if (st.kv.get('mudanza')) await st.setAlarm(Date.now() + 200); st.kv.put('importado', { t: Date.now(), ms: Date.now() - I.t, hojas: I.L.length, filas: I.filas }); this._im = null;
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
  // Contesta lo que el dueño de la cuenta deja escrito en la tabla motor_pruebas de D1. Ya con el mando, solo estado y volver.
  async pruebas() {
    const db = this.env.DB, activo = this.activo();
    await db.prepare('CREATE TABLE IF NOT EXISTS motor_pruebas (id INTEGER PRIMARY KEY AUTOINCREMENT, pide TEXT, dice TEXT, ms INTEGER, t INTEGER)').run();
    for (const x of (await db.prepare('SELECT id, pide FROM motor_pruebas WHERE dice IS NULL ORDER BY id LIMIT 10').all()).results) {
      const t = Date.now(); let r;
      try {
        const p = JSON.parse(x.pide);
        const kv = this.ctx.storage.kv, luego = () => this.ctx.storage.setAlarm(Date.now() + 100);
        if (p.estado) r = JSON.stringify({ activo, mudanza: kv.get('mudanza'), mudado: kv.get('mudado'), relojes: this.n.relojes.lista(), importado: kv.get('importado'), importando: kv.get('importar'), bytes: this.ctx.storage.sql.databaseSize, hojas: [...this.n.libro.hojas.values()].map(h => [h.n, h.total()]) });
        else if (p.volver) r = await this.volver();
        else if (activo || kv.get('mudanza')) throw new Error('el motor ya tiene el mando');
        else if (p.mudar) { kv.put('mudanza', { paso: 1, t, puente: p.puente, espera: p.espera ?? 180000 }); await luego(); r = 'mudando'; }
        else if (p.ensayo) r = JSON.stringify(await this.ensayo(p.sitios));
        else if (p.importar) { this._im = null; kv.put('importar', true); await luego(); r = 'importando'; }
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
  ensayar() { return casa(this.env).pruebas(); }                          // lo mismo, llamado a mano al probar en local
}
