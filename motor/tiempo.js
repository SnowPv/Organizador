// Fechas en la zona horaria de la tienda, rápidas: el desfase se calcula una vez por hora de reloj y se recuerda.
const memo = new Map(), fmt = new Map();
export function desfase(ms, tz) {
  const k = tz + Math.floor(ms / 900000); let d = memo.get(k); if (d !== undefined) return d;
  let f = fmt.get(tz); if (!f) fmt.set(tz, f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
  const p = {}; for (const x of f.formatToParts(new Date(ms))) p[x.type] = +x.value;
  const s = Math.floor(ms / 1000) * 1000; d = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - s;
  if (memo.size > 60000) memo.clear(); memo.set(k, d); return d;
}
export const pared = (d, tz) => new Date(d.getTime() + desfase(d.getTime(), tz));        // sus getUTC* dan la hora local
export function deLocal(y, m, d, h, mi, s, tz) { const u = Date.UTC(y, m - 1, d, h || 0, mi || 0, s || 0); let t = u - desfase(u, tz); t = u - desfase(t, tz); return new Date(t); }
export const ymd = (d, tz) => pared(d, tz).toISOString().slice(0, 10);
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DIA_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function formatear(d, tz, f) {
  if (!(d instanceof Date) || isNaN(d)) throw new Error('formatDate: fecha inválida');
  const p = pared(d, tz), dos = n => String(n).padStart(2, '0');
  return f.replace(/'([^']*)'|yyyy|yy|MMMM|MMM|MM|M|dd|d|EEEE|EEE|E|HH|H|mm|m|ss|s|SSS|u|Z|XXX/g, (x, lit) => {
    if (lit !== undefined) return lit || "'";
    switch (x) {
      case 'yyyy': return String(p.getUTCFullYear()); case 'yy': return dos(p.getUTCFullYear() % 100);
      case 'MMMM': return MES_EN[p.getUTCMonth()]; case 'MMM': return MES_EN[p.getUTCMonth()].slice(0, 3); case 'MM': return dos(p.getUTCMonth() + 1); case 'M': return String(p.getUTCMonth() + 1);
      case 'dd': return dos(p.getUTCDate()); case 'd': return String(p.getUTCDate());
      case 'EEEE': return DIA_EN[p.getUTCDay()]; case 'EEE': case 'E': return DIA_EN[p.getUTCDay()].slice(0, 3);
      case 'HH': return dos(p.getUTCHours()); case 'H': return String(p.getUTCHours()); case 'mm': return dos(p.getUTCMinutes()); case 'm': return String(p.getUTCMinutes());
      case 'ss': return dos(p.getUTCSeconds()); case 's': return String(p.getUTCSeconds()); case 'SSS': return String(p.getUTCMilliseconds()).padStart(3, '0');
      case 'u': return String(p.getUTCDay() || 7);
      default: { const o = desfase(d.getTime(), tz) / 60000, a = Math.abs(o); return (o < 0 ? '-' : '+') + dos(Math.floor(a / 60)) + (x === 'XXX' ? ':' : '') + dos(a % 60); }
    }
  });
}
export function leerFecha(s, tz, f) {
  const orden = [], re = f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'([^']*)'/g, '$1').replace(/yyyy|MM|dd|HH|mm|ss/g, x => { orden.push(x); return x === 'yyyy' ? '(\\d{4})' : '(\\d{1,2})'; });
  const m = new RegExp('^\\s*' + re).exec(String(s)); if (!m) throw new Error('Unparseable date: "' + s + '"');
  const o = {}; orden.forEach((k, i) => { o[k] = +m[i + 1]; });
  return deLocal(o.yyyy || 1970, o.MM || 1, o.dd || 1, o.HH, o.mm, o.ss, tz);
}
export { MES, DIA };
