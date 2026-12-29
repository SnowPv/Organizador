/**
 * Organizador BlackLine · Puente de WhatsApp (Cloudflare Worker, plan gratuito)
 *
 * Dualhook, Telnyx o Meta envía cada mensaje a este Worker; el Worker responde
 * de inmediato y reenvía el mensaje a tu Apps Script, que lo guarda en el Sheet.
 * Apps Script no puede recibir los avisos de Meta directamente (responde con una redirección),
 * por eso existe este puente.
 *
 * Variables a configurar en Cloudflare (Settings → Variables and Secrets):
 *   APPS_SCRIPT_URL  el link /exec de tu Apps Script
 *   APP_TOKEN        la clave del organizador (la misma que usas en la app)
 *   VERIFY_TOKEN     una palabra secreta que inventas y pegas también en Meta («Verify token»)
 *   TELNYX_PUBLIC_KEY  (recomendado con Telnyx) la «Public Key» de tu cuenta Telnyx: valida que el aviso viene de Telnyx
 *   APP_SECRET       (opcional, solo con Meta directo) el «App secret» de tu app de Meta
 *   URL_KEY          (recomendado con Dualhook) clave larga al azar. Ponla al final del link del webhook:
 *                    https://TU-PUENTE.workers.dev/ESTA_CLAVE  (o ?k=ESTA_CLAVE). Sin ella, el aviso se rechaza.
 *   WABA_ID          (opcional) el identificador de tu cuenta de WhatsApp en Meta: solo se aceptan avisos de esa cuenta.
 *
 * Con Dualhook (coexistencia) Meta envía los avisos directo a este puente, en su formato estándar,
 * firmados con la app de Dualhook (por eso no se usa APP_SECRET): la seguridad es la clave secreta del link.
 */
import { WorkerEntrypoint } from 'cloudflare:workers';

/* ---------- Quién responde: la planilla de Google o el motor de Cloudflare ----------
 * El Worker «organizador-motor» (carpeta motor/) hace lo mismo que Apps Script, pero con la base en Cloudflare. No tiene dirección
 * pública: solo se llega por aquí, después de revisar la clave. Cuando termina la mudanza, el motor anota modo = motor en base_estado.
 */
let modoVisto = { v: '', t: 0 };
async function manda(env) {
  if (!env.MOTOR || !env.DB) return false;
  if (Date.now() - modoVisto.t > (modoVisto.v === 'mudando' ? 3000 : 20000)) {
    try { const f = await env.DB.prepare("SELECT v FROM base_estado WHERE k = 'modo'").first(); modoVisto = { v: (f && f.v) || 'google', t: Date.now() }; }
    catch (e) { if (!modoVisto.v) throw e; }   // sin D1 por un momento: sigue con lo último que se supo
  }
  if (modoVisto.v === 'mudando') throw new Error('mudanza en curso: vuelve a intentar en unos minutos');   // nadie cambia nada mientras se copia
  return modoVisto.v === 'motor';
}
function mismaClave(a, b) { a = String(a || ''); b = String(b || ''); if (!b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < b.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
// Envía una consulta (objeto con su clave) a quien corresponda y devuelve el texto de la respuesta.
async function preguntar(env, b, cuerpo) {
  if (await manda(env)) {
    if (!b || !mismaClave(b.token, env.APP_TOKEN)) return JSON.stringify({ ok: false, error: 'auth' });
    return env.MOTOR.consulta(JSON.stringify(Object.assign({}, b, { token: undefined })));
  }
  const r = await fetch(env.APPS_SCRIPT_URL, { method: 'POST', redirect: 'follow', body: cuerpo || JSON.stringify(b) });
  return r.text();
}
/* Lo que el motor necesita de Google (Gmail, Calendar, Drive y la mudanza). Solo lo puede llamar otro Worker de esta cuenta. */
export class Google extends WorkerEntrypoint {
  async pedir(que, d) {
    const { env } = this, f = await env.DB.prepare("SELECT v FROM base_estado WHERE k = 'llave'").first();
    const r = await fetch(env.APPS_SCRIPT_URL, { method: 'POST', redirect: 'follow', body: JSON.stringify({ token: env.APP_TOKEN, action: 'extra', op: 'googleOp', que, d, llave: f && f.v }) });
    return r.text();
  }
  // Avanza la copia de la planilla sin esperar la madrugada. «nueva» = empezar una vuelta. El motor la llama hasta que termina.
  async copiar(nueva) {
    const D = this.env.DB;
    if (nueva) await D.prepare("DELETE FROM base_estado WHERE k IN ('fin', 'turno', 'informe')").run();
    await copiaTurno(this.env, Date.now(), true);
    const E = {}; for (const x of (await D.prepare("SELECT k, v FROM base_estado WHERE k IN ('curso', 'fin', 'error', 'informe', 'gasto', 'turno')").all()).results) E[x.k] = x.v;
    return E;
  }
}
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname.replace(/\/+$/, '').endsWith('/api')) return rutaApi(req, env, ctx, url);   // la app pasa por aquí (lecturas rápidas)
    const extra = await rutasExtra(req, env, ctx, url);   // Bsale y avisos al teléfono
    if (extra) return extra;

    // Verificación inicial que hace Meta al registrar el webhook.
    if (req.method === 'GET') {
      if (url.searchParams.get('hub.mode') === 'subscribe') {
        return url.searchParams.get('hub.verify_token') === env.VERIFY_TOKEN
          ? new Response(url.searchParams.get('hub.challenge') || '', { status: 200 })
          : new Response('verify token incorrecto', { status: 403 });
      }
      // Prueba de punta a punta: abre el link del webhook agregando ?prueba=1 (solo con la clave correcta).
      if (url.searchParams.has('prueba')) {
        const txt = env.URL_KEY && !url.pathname.split('/').includes(env.URL_KEY)
          ? '✗ La clave al final del link no coincide con la variable URL_KEY de Cloudflare (revisa mayúsculas y espacios).'
          : await probar(env);
        return new Response('Prueba del puente (versión 2026-12-29)\n\n' + txt, { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
      return new Response('Organizador BlackLine: puente de WhatsApp activo ✓', { status: 200 });
    }
    if (req.method !== 'POST') return new Response('método no permitido', { status: 405 });

    const cuerpo = await req.text();
    if (env.APP_SECRET && !(await firmaValida(cuerpo, req.headers.get('x-hub-signature-256'), env.APP_SECRET))) {
      return new Response('firma inválida', { status: 401 });
    }
    if (env.TELNYX_PUBLIC_KEY && !(await firmaTelnyx(cuerpo, req.headers, env.TELNYX_PUBLIC_KEY))) {
      return new Response('firma de Telnyx inválida', { status: 401 });
    }
    if (env.URL_KEY && url.searchParams.get('k') !== env.URL_KEY && !url.pathname.split('/').includes(env.URL_KEY)) {
      return new Response('clave inválida', { status: 401 });
    }

    let payload;
    try { payload = JSON.parse(cuerpo); } catch (e) { return new Response('ok', { status: 200 }); }
    // Formato de Meta (Dualhook o Meta directo): solo avisos de WhatsApp Business y, si se configuró, de tu cuenta.
    if (payload && payload.object && payload.object !== 'whatsapp_business_account') return new Response('ok', { status: 200 });
    if (env.WABA_ID && Array.isArray(payload.entry) && payload.entry.some(e => String(e.id) !== String(env.WABA_ID))) {
      console.log('Aviso de otra cuenta de WhatsApp, ignorado');
      return new Response('ok', { status: 200 });
    }

    // Se reenvía a la planilla y se espera hasta 15 s. Si la planilla rechaza el aviso, se responde con error
    // para que Meta lo vuelva a enviar más tarde (reintenta por días): así no se pierden mensajes ni el historial.
    // Si la planilla tarda más, se responde «ok» y el reenvío sigue en segundo plano.
    // Con la base D1 enlazada, además queda una copia propia: la app ve el mensaje en segundos y, si la planilla falla, se reintenta.
    const copia = msgGuardar(env, payload, cuerpo);
    const envio = reenviar(env, payload);
    ctx.waitUntil(Promise.all([envio, copia]).then(([ok, id]) => ok && id ? msgEntregado(env, id) : null));
    ctx.waitUntil(msgReintentar(env));
    const res = await Promise.race([envio, new Promise(r => setTimeout(() => r('lento'), 15000))]);
    if (res === false) return new Response('la planilla no aceptó el aviso; reintentar', { status: 503 });
    return new Response('ok', { status: 200 });
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(copiaTurno(env)); }   // copia de la planilla en D1
};

async function probar(env) {
  const faltan = ['APPS_SCRIPT_URL', 'APP_TOKEN', 'VERIFY_TOKEN', 'URL_KEY'].filter(k => !env[k]);
  if (faltan.length) return '✗ Faltan variables en Cloudflare: ' + faltan.join(', ');
  if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(env.APPS_SCRIPT_URL)) return '✗ APPS_SCRIPT_URL no parece un link /exec de Apps Script.';
  try {
    const txt = await preguntar(env, { token: env.APP_TOKEN, action: 'extra', op: 'whatsapp', payload: {} });
    if (txt.includes('"ok":true')) return '✓ Todo bien: el puente llega a tu planilla. Ahora escribe a la tienda desde otro teléfono y revisa la app.';
    if (/token|clave|auth|autoriz/i.test(txt)) return '✗ La planilla rechazó la clave: revisa APP_TOKEN (debe ser la misma clave de la app).';
    if (/op desconocida|unknown/i.test(txt)) return '✗ El script no reconoce WhatsApp: actualiza Extras.gs y crea una Nueva versión de la implementación.';
    return '✗ Respuesta inesperada de la planilla (revisa el link y que la implementación sea «Cualquier persona»):\n' + txt.slice(0, 400);
  } catch (e) {
    return '✗ No se pudo conectar con Apps Script: ' + e.message;
  }
}

async function reenviar(env, payload) {
  for (let intento = 0; intento < 2; intento++) {
    try {
      const txt = await preguntar(env, { token: env.APP_TOKEN, action: 'extra', op: 'whatsapp', payload });
      if (txt.includes('"ok":true')) return true;
      console.log('Apps Script respondió:', txt.slice(0, 300));
    } catch (e) {
      console.log('Error al reenviar:', e.message);
    }
    await new Promise(res => setTimeout(res, 3000));
  }
  return false;
}

async function firmaValida(cuerpo, cabecera, secreto) {
  if (!cabecera || !cabecera.startsWith('sha256=')) return false;
  const clave = await crypto.subtle.importKey('raw', new TextEncoder().encode(secreto), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const firma = await crypto.subtle.sign('HMAC', clave, new TextEncoder().encode(cuerpo));
  const hex = [...new Uint8Array(firma)].map(b => b.toString(16).padStart(2, '0')).join('');
  const esperada = cabecera.slice(7);
  if (hex.length !== esperada.length) return false;
  let dif = 0;
  for (let i = 0; i < hex.length; i++) dif |= hex.charCodeAt(i) ^ esperada.charCodeAt(i);
  return dif === 0;
}

// Telnyx firma cada aviso con Ed25519 sobre «timestamp|cuerpo» (cabeceras telnyx-signature-ed25519 y telnyx-timestamp).
async function firmaTelnyx(cuerpo, headers, clavePublica) {
  const firma = headers.get('telnyx-signature-ed25519'), ts = headers.get('telnyx-timestamp');
  if (!firma || !ts || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const datos = new TextEncoder().encode(ts + '|' + cuerpo);
  for (const alg of [{ name: 'Ed25519' }, { name: 'NODE-ED25519', namedCurve: 'NODE-ED25519' }]) {
    try {
      const k = await crypto.subtle.importKey('raw', b64(clavePublica), alg, false, ['verify']);
      return await crypto.subtle.verify(alg.name === 'Ed25519' ? 'Ed25519' : alg, k, b64(firma), datos);
    } catch (e) { /* prueba el siguiente nombre del algoritmo */ }
  }
  return false;
}

/* ---------- Rutas extra del puente (v2026-12): Bsale y avisos al teléfono ----------
 *   POST /CLAVE/bsale   ← webhooks de Bsale (documentos y stock): se reenvían a la planilla.
 *   POST /CLAVE/push    ← la planilla pide enviar un aviso a tus teléfonos (cifrado Web Push + firma VAPID).
 *   GET  /CLAVE/vapid   → llave pública VAPID (la app la necesita para suscribirse).
 *   GET  /CLAVE?llaves=1 → genera un par de llaves VAPID nuevo para pegar en Cloudflare (VAPID_PUBLIC y VAPID_PRIVATE).
 * Variables nuevas: VAPID_PUBLIC, VAPID_PRIVATE (se generan con ?llaves=1) y VAPID_SUB (mailto:tu-correo, lo pide el estándar).
 */
async function rutasExtra(req, env, ctx, url) {
  const partes = url.pathname.split('/').filter(Boolean), ruta = partes[partes.length - 1] || '';
  const conClave = !!env.URL_KEY && (partes.includes(env.URL_KEY) || url.searchParams.get('k') === env.URL_KEY);
  const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json' } });
  if (!['bsale', 'push', 'vapid'].includes(ruta) && !(req.method === 'GET' && url.searchParams.has('llaves'))) return null;
  if (!conClave) return new Response('clave inválida', { status: 401 });
  if (req.method === 'GET' && url.searchParams.has('llaves')) {
    const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const pub = b64u(new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey))), jwk = await crypto.subtle.exportKey('jwk', k.privateKey);
    return new Response('Llaves nuevas para los avisos (cópialas en Cloudflare → Settings → Variables and Secrets, tipo Secret):\n\nVAPID_PUBLIC\n' + pub + '\n\nVAPID_PRIVATE\n' + jwk.d + '\n\nY agrega VAPID_SUB con el valor mailto:tu-correo (por ejemplo mailto:tienda@ejemplo.cl).\nCada vez que abres este link salen llaves distintas: usa un solo par. Si cambias las llaves, hay que volver a activar los avisos en cada teléfono.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
  if (ruta === 'vapid') return json({ publica: env.VAPID_PUBLIC || '' });
  if (req.method !== 'POST') return new Response('método no permitido', { status: 405 });
  if (ruta === 'bsale') {
    let aviso = {}; try { aviso = await req.json(); } catch (e) {}
    const envio = preguntar(env, { token: env.APP_TOKEN, action: 'extra', op: 'bsaleAviso', aviso }).catch(e => console.log('Bsale → planilla: ' + e.message));
    ctx.waitUntil(envio);
    return new Response('ok', { status: 200 });   // Bsale solo necesita saber que llegó
  }
  if (ruta === 'push') {
    if (!env.VAPID_PUBLIC || !env.VAPID_PRIVATE) return json({ error: 'faltan VAPID_PUBLIC y VAPID_PRIVATE en Cloudflare (ábrelas con ?llaves=1)' }, 400);
    let p; try { p = await req.json(); } catch (e) { return json({ error: 'cuerpo inválido' }, 400); }
    const subs = (p.subs || []).slice(0, 10), texto = JSON.stringify(p.aviso || {});
    const resultados = await Promise.all(subs.map(async s => {
      try { const r = await enviarPush(env, s, texto); return { endpoint: s.endpoint, status: r.status }; }
      catch (e) { return { endpoint: s.endpoint, status: 0, error: e.message }; }
    }));
    return json({ ok: true, resultados });
  }
  return null;
}

const b64u = a => btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const desB64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const unir = (...L) => { const t = new Uint8Array(L.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of L) { t.set(x, o); o += x.length; } return t; };
const txt = s => new TextEncoder().encode(s);
async function hmac(clave, datos) { const k = await crypto.subtle.importKey('raw', clave, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, datos)); }

// Firma VAPID (JWT ES256) para el servicio de push del teléfono (Apple, Google o Mozilla).
async function vapid(env, endpoint) {
  const pub = desB64u(env.VAPID_PUBLIC), aud = new URL(endpoint).origin;
  const jwk = { kty: 'EC', crv: 'P-256', d: env.VAPID_PRIVATE, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), ext: true };
  const k = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const cab = b64u(txt(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), cue = b64u(txt(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.VAPID_SUB || 'mailto:avisos@example.com' })));
  const firma = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, txt(cab + '.' + cue)));
  return 'vapid t=' + cab + '.' + cue + '.' + b64u(firma) + ', k=' + env.VAPID_PUBLIC;
}

// Cifrado del mensaje según RFC 8291 (aes128gcm): solo el teléfono suscrito puede leerlo.
async function enviarPush(env, sub, mensaje) {
  const uaPub = desB64u(sub.keys.p256dh), auth = desB64u(sub.keys.auth);
  const par = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const compartido = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, par.privateKey, 256));
  const prkKey = await hmac(auth, compartido);
  const ikm = (await hmac(prkKey, unir(txt('WebPush: info\0'), uaPub, asPub, new Uint8Array([1])))).slice(0, 32);
  const sal = crypto.getRandomValues(new Uint8Array(16)), prk = await hmac(sal, ikm);
  const cek = (await hmac(prk, unir(txt('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, unir(txt('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
  const k = await crypto.subtle.importKey('raw', cek, { name: 'AES-GCM' }, false, ['encrypt']);
  const cifrado = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, unir(txt(mensaje), new Uint8Array([2]))));
  const cab = new Uint8Array(21); cab.set(sal, 0); new DataView(cab.buffer).setUint32(16, 4096); cab[20] = 65;
  return fetch(sub.endpoint, { method: 'POST', body: unir(cab, asPub, cifrado), headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high', Authorization: await vapid(env, sub.endpoint) } });
}

/* ---------- /api · la app pasa por el puente (etapa 2: lecturas rápidas con Cloudflare D1) ----------
 * La app (Ajustes → Puente rápido) envía aquí sus consultas; el puente las reenvía a tu Apps Script.
 * - Lecturas grandes (state y arranque): se guarda la última copia buena en D1, comprimida.
 *   Si Apps Script está ocupado (candado), lento o falla, se entrega esa copia al instante en vez del error.
 *   Con ?cache=1 se pide solo la copia guardada (la app la usa para abrir en un teléfono nuevo sin esperar).
 * - Escrituras (agregar, cambiar, borrar…): pasan directo, nunca se guardan ni se repiten.
 * - Seguridad: la copia se guarda bajo una huella (SHA-256) de la consulta completa, que incluye tu clave y
 *   tu sesión. Solo quien envía exactamente la misma consulta (misma clave y sesión) recibe esa copia.
 * Requiere una base D1 enlazada con el nombre DB (Settings → Bindings → D1 database). Sin ella, el puente
 * igual funciona, solo como paso directo.
 */
const API_CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', 'access-control-expose-headers': 'x-cache-t, x-motor' };
const API_LECTURA = b => b && (b.action === 'state' || (b.action === 'extra' && b.op === 'arranque'));
const API_OCUPADO = /mudanza|mudado|Cloudflare|bloqueo|lock|candado|ocupad|timeout|tiempo|service|servicio|invoked/i;
async function rutaApi(req, env, ctx, url) {
  const resp = (cuerpo, extra) => new Response(cuerpo, { status: 200, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8' }, API_CORS, { 'x-motor': modoVisto.v === 'motor' ? '1' : '0' }, extra || {}) });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: API_CORS });
  if (req.method === 'GET') return resp(JSON.stringify({ ok: true, puente: 'api', d1: !!env.DB, v: 3, motor: await manda(env).catch(() => false) }));
  if (req.method !== 'POST') return new Response('método no permitido', { status: 405, headers: API_CORS });
  if (!env.APPS_SCRIPT_URL) return resp(JSON.stringify({ ok: false, error: 'Falta APPS_SCRIPT_URL en Cloudflare' }));
  const cuerpo = await req.text();
  let b = null; try { b = JSON.parse(cuerpo); } catch (e) {}
  const guardar = !!env.DB && API_LECTURA(b);
  const k = guardar ? await huella(cuerpo) : '';
  if (guardar) await apiTabla(env).catch(e => console.log('D1: ' + e.message));
  if (url.searchParams.has('nuevos')) return msgNuevos(env, ctx, b, k, url, resp);
  if (guardar && url.searchParams.get('cache') === '1') {
    const c = await apiLeer(env, k).catch(() => null);
    return c ? resp(c.v, { 'x-cache-t': String(c.t) }) : resp(JSON.stringify({ ok: false, error: 'sin copia', sinCopia: true }));
  }
  let txt = '', j = null, red = false;
  try { txt = await preguntar(env, b, cuerpo); try { j = JSON.parse(txt); } catch (e) {} }
  catch (e) { red = true; txt = JSON.stringify({ ok: false, error: 'Puente: ' + e.message }); }
  if (guardar) {
    if (j && j.ok) ctx.waitUntil(apiGuardar(env, k, txt).catch(e => console.log('D1: ' + e.message)));
    else if (red || !j || API_OCUPADO.test(String(j.error || ''))) {
      // Apps Script ocupado o caído: se entrega la última copia buena (la app la marca como «copia de hh:mm»).
      const c = await apiLeer(env, k).catch(() => null);
      if (c) return resp(c.v, { 'x-cache-t': String(c.t) });
    } else if (j && j.sesion === false) ctx.waitUntil(env.DB.prepare('DELETE FROM api_cache WHERE k = ?').bind(k).run());
  }
  return resp(txt);
}
async function huella(s) { return b64u(new Uint8Array(await crypto.subtle.digest('SHA-256', txt(s)))); }
let apiTablaLista = false;
async function apiTabla(env) {
  if (apiTablaLista) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS api_cache (k TEXT PRIMARY KEY, v BLOB, h TEXT, t INTEGER)').run();
  apiTablaLista = true;
}
async function apiLeer(env, k) {
  const f = await env.DB.prepare('SELECT v, t FROM api_cache WHERE k = ?').bind(k).first();
  if (!f || !f.v) return null;
  if (Date.now() - f.t > 14 * 864e5) return null;   // más de 14 días: ya no sirve
  const datos = new Uint8Array(f.v instanceof ArrayBuffer ? f.v : (f.v.buffer ? f.v : Uint8Array.from(f.v)));
  const v = await new Response(new Blob([datos]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  return { v, t: f.t };
}
async function apiGuardar(env, k, v) {
  const h = await huella(v);
  const prev = await env.DB.prepare('SELECT h FROM api_cache WHERE k = ?').bind(k).first();
  if (prev && prev.h === h) { await env.DB.prepare('UPDATE api_cache SET t = ? WHERE k = ?').bind(Date.now(), k).run(); return; }
  const gz = new Uint8Array(await new Response(new Blob([v]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  if (gz.length > 1900000) return;   // D1 acepta hasta ~2 MB por fila
  await env.DB.prepare('INSERT OR REPLACE INTO api_cache (k, v, h, t) VALUES (?, ?, ?, ?)').bind(k, gz, h, Date.now()).run();
  // Limpieza ocasional de copias viejas (sesiones cerradas, claves cambiadas).
  if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM api_cache WHERE t < ?').bind(Date.now() - 30 * 864e5).run();
}

/* ---------- Mensajes al instante (etapa 3: Cloudflare D1 como copia propia de WhatsApp) ----------
 * Cada mensaje queda en D1 apenas llega, sin esperar a la planilla:
 *  - tabla «mensajes»: la app pregunta «¿qué hay de nuevo?» (POST /api?nuevos=<ms>) y lo ve en segundos.
 *  - tabla «pendientes»: el aviso completo, hasta que la planilla confirma que lo guardó. Si falló, se reintenta solo.
 * Solo recibe y guarda: nunca envía mensajes a nadie. Nada de esto puede frenar el paso a la planilla: si D1 falla
 * o llega a su límite diario, se anota en el registro y todo sigue como antes.
 * Permiso de lectura: quien pregunta debe enviar la misma consulta «state» que la planilla aceptó hace menos de un día.
 */
const MSG_RUIDO = /^(edit|errors|revoke|reaction|unsupported|system|request_welcome|ephemeral)$/, MSG_DIAS = 120;
let msgTablaLista = false;
async function msgTabla(env) {
  if (msgTablaLista) return;
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS mensajes (id TEXT PRIMARY KEY, tel TEXT, f INTEGER, yo INTEGER, t TEXT, tipo TEXT, nom TEXT, llego INTEGER) WITHOUT ROWID'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS mensajes_llego ON mensajes (llego)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS pendientes (id INTEGER PRIMARY KEY AUTOINCREMENT, cuerpo TEXT, t INTEGER, n INTEGER DEFAULT 0)')
  ]);
  msgTablaLista = true;
}
const msgTel = x => { if (Array.isArray(x)) x = x[0]; return String((x && x.phone_number) || x || '').replace(/\D/g, '').slice(-9); };
function msgTexto(m) {
  if (m.text && m.text.body) return m.text.body;
  if (m.button && m.button.text) return m.button.text;
  if (m.interactive) { const r = m.interactive.button_reply || m.interactive.list_reply; if (r) return r.title; }
  const media = m[m.type] || {};
  return media.caption || '[' + (m.type || 'mensaje') + ']';
}
// Saca los mensajes del aviso (formato de Meta o de Telnyx). El historial antiguo no se copia: ya está en la planilla.
function msgExtraer(p) {
  const L = [], add = (m, yo, tel, nom) => { if (m && m.id && tel.length === 9 && !MSG_RUIDO.test(String(m.type || ''))) L.push({ id: String(m.id), tel, f: (+m.timestamp || 0) * 1000 || Date.now(), yo: yo ? 1 : 0, t: String(msgTexto(m)).slice(0, 1000), tipo: String(m.type || ''), nom: yo ? '' : String(nom || '').slice(0, 80) }); };
  for (const en of (Array.isArray(p && p.entry) ? p.entry : [])) for (const ch of en.changes || []) {
    if (ch.field === 'history') continue;
    const v = ch.value || {}, propio = msgTel(v.metadata && v.metadata.display_phone_number), nombres = {};
    for (const c of v.contacts || []) if (c.wa_id) nombres[msgTel(c.wa_id)] = (c.profile && c.profile.name) || '';
    for (const m of v.messages || []) { const yo = ch.field === 'smb_message_echoes' || (!!propio && msgTel(m.from) === propio), tel = msgTel(yo ? m.to : m.from); add(m, yo, tel, nombres[tel]); }
    for (const m of v.message_echoes || []) add(m, true, msgTel(m.to));
  }
  const d = p && p.data, ev = String((d && d.event_type) || '');
  if (ev === 'message.received' || ev === 'message.echo') {
    const pl = d.payload || {}, c = pl.body || {}, yo = ev === 'message.echo' || pl.direction === 'outbound';
    const m = Object.assign({}, c, { id: c.foreign_id || pl.id || c.id, type: c.type || (pl.text ? 'text' : ''), timestamp: c.timestamp || Math.floor((Date.parse(pl.received_at || d.occurred_at || '') || Date.now()) / 1000) });
    if (!m.text && pl.text) m.text = { body: pl.text };
    add(m, yo, msgTel(yo ? pl.to : pl.from), pl.from && (pl.from.name || pl.from.profile_name));
  }
  return L;
}
// Devuelve el número del aviso guardado en «pendientes» (0 si no se guardó).
async function msgGuardar(env, payload, cuerpo) {
  if (!env.DB) return 0;
  try {
    await msgTabla(env);
    const L = msgExtraer(payload), t = Date.now(); if (!L.length) return 0;
    const ord = L.map(m => env.DB.prepare('INSERT OR IGNORE INTO mensajes (id, tel, f, yo, t, tipo, nom, llego) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(m.id, m.tel, m.f, m.yo, m.t, m.tipo, m.nom, t));
    if (cuerpo.length < 500000) ord.push(env.DB.prepare('INSERT INTO pendientes (cuerpo, t) VALUES (?, ?)').bind(cuerpo, t + 180000));   // 3 min de gracia para el envío normal
    const r = await env.DB.batch(ord);
    if (Math.random() < 0.01) await env.DB.prepare('DELETE FROM mensajes WHERE llego < ?').bind(t - MSG_DIAS * 864e5).run();
    return cuerpo.length < 500000 ? +r[r.length - 1].meta.last_row_id || 0 : 0;
  } catch (e) { console.log('D1 mensajes: ' + e.message); return 0; }
}
async function msgEntregado(env, id) { try { await env.DB.prepare('DELETE FROM pendientes WHERE id = ?').bind(id).run(); } catch (e) { console.log('D1 pendientes: ' + e.message); } }
// Avisos que la planilla no confirmó: se reenvían de a dos, esperando cada vez más entre intentos. La planilla ignora los repetidos.
async function msgReintentar(env) {
  if (!env.DB) return;
  try {
    await msgTabla(env);
    const r = await env.DB.prepare('SELECT id, cuerpo, n FROM pendientes WHERE t < ? ORDER BY t LIMIT 2').bind(Date.now()).all();
    for (const f of r.results || []) {
      if (f.n >= 30) { await msgEntregado(env, f.id); continue; }
      // Se aparta antes de enviar, para que otra visita simultánea no lo mande también.
      const mio = await env.DB.prepare('UPDATE pendientes SET n = n + 1, t = ? WHERE id = ? AND n = ?').bind(Date.now() + Math.min(60, 3 * (f.n + 1)) * 60000, f.id, f.n).run();
      if (mio.meta.changes && await reenviar(env, JSON.parse(f.cuerpo))) await msgEntregado(env, f.id);
    }
  } catch (e) { console.log('D1 reintento: ' + e.message); }
}
async function msgNuevos(env, ctx, b, k, url, resp) {
  const no = (error, extra) => resp(JSON.stringify(Object.assign({ ok: false, error }, extra || {})));
  if (!env.DB) return no('sin D1');
  if (!k || !b || b.action !== 'state') return no('consulta inválida');
  try {
    await msgTabla(env);
    const pase = await env.DB.prepare('SELECT t FROM api_cache WHERE k = ?').bind(k).first();
    if (!pase || Date.now() - pase.t > 864e5) return no('sin permiso', { sinCopia: true });
    const ahora = Date.now(), desde = Math.max(+url.searchParams.get('nuevos') || 0, ahora - 3 * 864e5);
    const r = await env.DB.prepare('SELECT id, tel, f, yo, t, tipo, nom, llego FROM mensajes WHERE llego > ? ORDER BY llego LIMIT 1000').bind(desde).all();
    const L = r.results || [];
    ctx.waitUntil(msgReintentar(env));
    return resp(JSON.stringify({ ok: true, hasta: L.length ? L[L.length - 1].llego : desde, m: L.map(({ llego, ...m }) => m) }));
  } catch (e) { console.log('D1 nuevos: ' + e.message); return no('D1: ' + e.message); }
}

/* ---------- Copia completa de la planilla (etapa 4: Cloudflare como base de datos) ----------
 * Un reloj (Cron, cada 5 minutos) pide la planilla de a bloques de 200 filas y la guarda en D1:
 *   base_filas (hoja, fila, d = la fila como JSON) · base_bloques (huella, filas y letras de cada bloque) · base_hojas (avance) · base_estado.
 * - Solo LEE la planilla. La primera vuelta copia todo; después, una revisión cada madrugada trae solo lo que cambió.
 * - Al terminar cada vuelta se compara lo guardado con lo que contó la planilla (filas y letras). Si una hoja no calza, se copia de nuevo.
 * - Plan gratis: se detiene al llegar a COPIA_TOPE filas escritas en el día y sigue al otro; así siempre queda cupo para los WhatsApp.
 * - La base trabaja el JSON directamente: este código casi no gasta proceso (el plan gratis da 10 ms por visita).
 * - Una hoja que desaparece de la planilla no se borra aquí: queda marcada con su fecha de baja.
 */
const COPIA_TOPE = 80000, COPIA_PEDIDOS = 4, COPIA_BLOQUE = 200;
async function copiaPedir(env, llave, x) {
  const r = await fetch(env.APPS_SCRIPT_URL, { method: 'POST', redirect: 'follow', body: JSON.stringify(Object.assign({ token: env.APP_TOKEN, action: 'extra', op: 'copiaBase', llave }, x)) });
  const t = await r.text(), i = t.indexOf(',"filas":[');
  let j; try { j = JSON.parse(i > 0 ? t.slice(0, i) + '}' : t); } catch (e) { throw new Error('respuesta inválida de la planilla'); }
  if (!j.ok) { const e = new Error(String(j.error || 'la planilla no respondió').slice(0, 200)); e.sinHoja = !!j.sinHoja; throw e; }
  return { j, t };
}
async function copiaTurno(env, ahora = Date.now(), forzar) {
  if (!env.DB || !env.APPS_SCRIPT_URL || (!forzar && await manda(env).catch(() => true))) return;   // tras la mudanza, la copia queda como archivo
  const D = env.DB, q = (sql, ...v) => D.prepare(sql).bind(...v), poner = (k, v) => q('INSERT OR REPLACE INTO base_estado (k, v) VALUES (?, ?)', k, String(v));
  let gasto = 0, E = {};
  const correr = async L => { const r = await D.batch(L); for (const x of r) gasto += (x.meta && x.meta.rows_written) || 0; return r; };
  const dia = new Date(ahora).toISOString().slice(0, 10);
  try {
    await D.batch([
      D.prepare('CREATE TABLE IF NOT EXISTS base_estado (k TEXT PRIMARY KEY, v TEXT) WITHOUT ROWID'),
      D.prepare('CREATE TABLE IF NOT EXISTS base_hojas (n TEXT PRIMARY KEY, orden INTEGER, f INTEGER, c INTEGER, b INTEGER DEFAULT 0, off INTEGER DEFAULT 0, hp TEXT DEFAULT \'\', lista INTEGER DEFAULT 0, t INTEGER, baja INTEGER) WITHOUT ROWID'),
      D.prepare('CREATE TABLE IF NOT EXISTS base_bloques (hoja TEXT, b INTEGER, h TEXT, n INTEGER, l INTEGER, t INTEGER, PRIMARY KEY (hoja, b)) WITHOUT ROWID'),
      D.prepare('CREATE TABLE IF NOT EXISTS base_filas (hoja TEXT, fila INTEGER, d TEXT, PRIMARY KEY (hoja, fila)) WITHOUT ROWID')
    ]);
    for (const x of (await D.prepare('SELECT k, v FROM base_estado').all()).results || []) E[x.k] = x.v;
    if (!E.llave) { E.llave = b64u(crypto.getRandomValues(new Uint8Array(36))); await poner('llave', E.llave).run(); }
    gasto = E.dia === dia ? +E.gasto || 0 : 0;
    if (gasto >= COPIA_TOPE || +E.turno > ahora) return;
    const enCurso = E.curso === '1', hora = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Santiago', hour: 'numeric', hourCycle: 'h23' }).format(ahora);
    if (!enCurso && E.fin && !(hora >= 2 && hora < 7 && ahora - E.fin > 18 * 36e5)) return;   // ya está completa: se revisa de madrugada
    await poner('turno', ahora + 240000).run();   // que dos vueltas no se pisen
    if (!enCurso) {
      const { j } = await copiaPedir(env, E.llave, { paso: 'indice' });
      if (!Array.isArray(j.hojas) || !j.hojas.length) throw new Error('la planilla no entregó sus hojas');
      const H = JSON.stringify(j.hojas);
      await correr([
        q("INSERT INTO base_hojas (n, orden, f, c, b, off, hp, lista, t) SELECT json_extract(value,'$.n'), key, json_extract(value,'$.f'), json_extract(value,'$.c'), 0, 0, '', 0, ?2 FROM json_each(?1) WHERE true ON CONFLICT(n) DO UPDATE SET orden = excluded.orden, f = excluded.f, c = excluded.c, b = 0, off = 0, hp = '', lista = 0, baja = NULL", H, ahora),
        q("UPDATE base_hojas SET lista = 1, baja = coalesce(baja, ?2) WHERE n NOT IN (SELECT json_extract(value,'$.n') FROM json_each(?1))", H, ahora),
        poner('curso', 1), poner('inicio', ahora), poner('repetida', 0)
      ]);
    }
    for (let i = 0; i < COPIA_PEDIDOS && gasto < COPIA_TOPE; i++) {
      const s = await D.prepare('SELECT n, b, off, hp FROM base_hojas WHERE lista = 0 ORDER BY orden LIMIT 1').first();
      if (!s) { await copiaRevisar(env, ahora, correr, q, poner, +E.repetida || 0); break; }
      const con = await q('SELECT b, h FROM base_bloques WHERE hoja = ? AND b >= ? AND b < ?', s.n, s.b, s.b + 10).all(), h = {};
      for (const x of con.results || []) h[x.b] = x.h;
      let R; try { R = await copiaPedir(env, E.llave, { paso: 'bloques', hoja: s.n, b: s.b, off: s.off, hp: s.hp, h }); }
      catch (e) { if (!e.sinHoja) throw e; await correr([q('UPDATE base_hojas SET lista = 1, baja = ? WHERE n = ?', ahora, s.n)]); continue; }
      const { j, t } = R, M = JSON.stringify(j.m || []), L = [];
      if ((j.m || []).length) L.push(
        q("DELETE FROM base_filas WHERE hoja = ?1 AND fila BETWEEN ?4 AND ?5 AND EXISTS (SELECT 1 FROM json_each(?3) z WHERE fila BETWEEN json_extract(z.value,'$.d') AND json_extract(z.value,'$.a')) AND fila NOT IN (SELECT json_extract(value,'$[0]') FROM json_each(?2,'$.filas'))", s.n, t, M, j.m[0].d, j.m[j.m.length - 1].a),
        q("INSERT INTO base_filas (hoja, fila, d) SELECT ?1, json_extract(value,'$[0]'), json_extract(value,'$[1]') FROM json_each(?2,'$.filas') WHERE true ON CONFLICT(hoja, fila) DO UPDATE SET d = excluded.d WHERE d <> excluded.d", s.n, t),
        q("INSERT OR REPLACE INTO base_bloques (hoja, b, h, n, l, t) SELECT ?1, json_extract(value,'$.b'), json_extract(value,'$.h'), json_extract(value,'$.n'), json_extract(value,'$.l'), ?3 FROM json_each(?2) WHERE json_extract(value,'$.fin') = 1", s.n, M, ahora));
      if (j.sig < 0) L.push(
        q('DELETE FROM base_filas WHERE hoja = ? AND fila > ?', s.n, j.f),
        q('DELETE FROM base_bloques WHERE hoja = ? AND b >= ?', s.n, Math.ceil(j.f / COPIA_BLOQUE)),
        q("UPDATE base_hojas SET lista = 1, b = 0, off = 0, hp = '', f = ?, c = ?, t = ? WHERE n = ?", j.f, j.c, ahora, s.n));
      else L.push(q('UPDATE base_hojas SET b = ?, off = ?, hp = ?, f = ?, c = ? WHERE n = ?', j.sig, j.off || 0, j.hp || '', j.f, j.c, s.n));
      await correr(L);
    }
    await D.batch([poner('dia', dia), poner('gasto', gasto), poner('turno', 0), poner('error', '')]);
  } catch (e) {
    console.log('Copia de la planilla: ' + e.message);
    try { await D.batch([poner('dia', dia), poner('gasto', gasto), poner('turno', 0), poner('error', new Date(ahora).toISOString() + ' ' + String(e.message).slice(0, 300))]); } catch (x) {}
  }
}
// Compara lo guardado con lo que contó la planilla en cada bloque. Las hojas que no calzan se copian enteras otra vez (hasta 2 veces por vuelta).
async function copiaRevisar(env, ahora, correr, q, poner, repetida) {
  const r = await env.DB.prepare('SELECT h.n, coalesce(p.n, 0) pn, coalesce(p.l, 0) pl, coalesce(d.n, 0) dn, coalesce(d.l, 0) dl FROM base_hojas h LEFT JOIN (SELECT hoja, sum(n) n, sum(l) l FROM base_bloques GROUP BY hoja) p ON p.hoja = h.n LEFT JOIN (SELECT hoja, count(*) n, sum(length(d)) l FROM base_filas GROUP BY hoja) d ON d.hoja = h.n WHERE h.baja IS NULL').all();
  const H = r.results || [], malas = H.filter(x => x.pn !== x.dn || x.pl !== x.dl);
  const informe = JSON.stringify({ t: ahora, hojas: H.length, filas: H.reduce((a, x) => a + x.dn, 0), malas: malas.map(x => x.n) });
  const L = [poner('informe', informe)];
  if (malas.length && repetida < 2) {
    L.push(poner('repetida', repetida + 1));
    const M = JSON.stringify(malas.map(x => x.n));
    L.push(q('DELETE FROM base_bloques WHERE hoja IN (SELECT value FROM json_each(?))', M), q("UPDATE base_hojas SET lista = 0, b = 0, off = 0, hp = '' WHERE n IN (SELECT value FROM json_each(?))", M));
  } else L.push(poner('curso', 0), poner('fin', ahora));
  await correr(L);
}
