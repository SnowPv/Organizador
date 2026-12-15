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
        return new Response('Prueba del puente (versión 2026-12-09)\n\n' + txt, { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8' } });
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
    const envio = reenviar(env, payload);
    ctx.waitUntil(envio);
    const res = await Promise.race([envio, new Promise(r => setTimeout(() => r('lento'), 15000))]);
    if (res === false) return new Response('la planilla no aceptó el aviso; reintentar', { status: 503 });
    return new Response('ok', { status: 200 });
  }
};

async function probar(env) {
  const faltan = ['APPS_SCRIPT_URL', 'APP_TOKEN', 'VERIFY_TOKEN', 'URL_KEY'].filter(k => !env[k]);
  if (faltan.length) return '✗ Faltan variables en Cloudflare: ' + faltan.join(', ');
  if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(env.APPS_SCRIPT_URL)) return '✗ APPS_SCRIPT_URL no parece un link /exec de Apps Script.';
  try {
    const r = await fetch(env.APPS_SCRIPT_URL, { method: 'POST', redirect: 'follow', body: JSON.stringify({ token: env.APP_TOKEN, action: 'extra', op: 'whatsapp', payload: {} }) });
    const txt = await r.text();
    if (txt.includes('"ok":true')) return '✓ Todo bien: el puente llega a tu planilla. Ahora escribe a la tienda desde otro teléfono y revisa la app.';
    if (/token|clave|auth|autoriz/i.test(txt)) return '✗ La planilla rechazó la clave: revisa APP_TOKEN (debe ser la misma clave de la app).';
    if (/op desconocida|unknown/i.test(txt)) return '✗ El script no reconoce WhatsApp: actualiza Extras.gs y crea una Nueva versión de la implementación.';
    return '✗ Respuesta inesperada de la planilla (revisa el link y que la implementación sea «Cualquier persona»):\n' + txt.slice(0, 400);
  } catch (e) {
    return '✗ No se pudo conectar con Apps Script: ' + e.message;
  }
}

async function reenviar(env, payload) {
  const cuerpo = JSON.stringify({ token: env.APP_TOKEN, action: 'extra', op: 'whatsapp', payload });
  for (let intento = 0; intento < 2; intento++) {
    try {
      const r = await fetch(env.APPS_SCRIPT_URL, { method: 'POST', body: cuerpo, redirect: 'follow' });
      const txt = await r.text();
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
    const envio = fetch(env.APPS_SCRIPT_URL, { method: 'POST', redirect: 'follow', body: JSON.stringify({ token: env.APP_TOKEN, action: 'extra', op: 'bsaleAviso', aviso }) }).then(r => r.text()).catch(e => console.log('Bsale → planilla: ' + e.message));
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
const API_CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', 'access-control-expose-headers': 'x-cache-t' };
const API_LECTURA = b => b && (b.action === 'state' || (b.action === 'extra' && b.op === 'arranque'));
const API_OCUPADO = /bloqueo|lock|candado|ocupad|timeout|tiempo|service|servicio|invoked/i;
async function rutaApi(req, env, ctx, url) {
  const resp = (cuerpo, extra) => new Response(cuerpo, { status: 200, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8' }, API_CORS, extra || {}) });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: API_CORS });
  if (req.method === 'GET') return resp(JSON.stringify({ ok: true, puente: 'api', d1: !!env.DB }));
  if (req.method !== 'POST') return new Response('método no permitido', { status: 405, headers: API_CORS });
  if (!env.APPS_SCRIPT_URL) return resp(JSON.stringify({ ok: false, error: 'Falta APPS_SCRIPT_URL en Cloudflare' }));
  const cuerpo = await req.text();
  let b = null; try { b = JSON.parse(cuerpo); } catch (e) {}
  const guardar = !!env.DB && API_LECTURA(b);
  const k = guardar ? await huella(cuerpo) : '';
  if (guardar) await apiTabla(env);
  if (guardar && url.searchParams.get('cache') === '1') {
    const c = await apiLeer(env, k);
    return c ? resp(c.v, { 'x-cache-t': String(c.t) }) : resp(JSON.stringify({ ok: false, error: 'sin copia', sinCopia: true }));
  }
  let txt = '', j = null, red = false;
  try { const r = await fetch(env.APPS_SCRIPT_URL, { method: 'POST', redirect: 'follow', body: cuerpo }); txt = await r.text(); try { j = JSON.parse(txt); } catch (e) {} }
  catch (e) { red = true; txt = JSON.stringify({ ok: false, error: 'Puente: ' + e.message }); }
  if (guardar) {
    if (j && j.ok) ctx.waitUntil(apiGuardar(env, k, txt).catch(e => console.log('D1: ' + e.message)));
    else if (red || !j || API_OCUPADO.test(String(j.error || ''))) {
      // Apps Script ocupado o caído: se entrega la última copia buena (la app la marca como «copia de hh:mm»).
      const c = await apiLeer(env, k);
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
