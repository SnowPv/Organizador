import re, colorsys, sys
P = '/home/user/Organizador/index.html'
html = open(P).read()
# ui5 (vidrio) trae sus propios valores oscuros en los tokens: no se convierte.
css = '\n'.join(re.findall(r'<style(?! id="ui5")[^>]*>(.*?)</style>', html, re.S))
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)

def parse(s):
    """Devuelve lista de (media|None, selector, declaraciones)."""
    out, i, n = [], 0, len(s)
    def bloque(i, media):
        while i < n:
            j = s.find('{', i); k = s.find('}', i)
            if j < 0 or (0 <= k < j):
                return k + 1 if k >= 0 else n
            pre = s[i:j].strip()
            if pre.startswith('@media') or pre.startswith('@supports') or pre.startswith('@container'):
                i = bloque(j + 1, pre if pre.startswith('@media') else media)
                continue
            if pre.startswith('@'):
                # @keyframes / @font-face: saltar bloque completo
                d, m = 1, j + 1
                while d and m < n:
                    if s[m] == '{': d += 1
                    elif s[m] == '}': d -= 1
                    m += 1
                i = m; continue
            k = s.find('}', j)
            out.append((media, pre, s[j + 1:k]))
            i = k + 1
        return i
    bloque(0, None)
    return out

def hex2rgb(h):
    h = h.lstrip('#')
    if len(h) in (3, 4): h = ''.join(c * 2 for c in h[:3])
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
def rgb2hex(r, g, b): return '#%02x%02x%02x' % tuple(max(0, min(255, round(x * 255))) for x in (r, g, b))
def mapa(rgb, modo):
    h, l, s = colorsys.rgb_to_hls(*rgb)
    if modo == 'fondo':
        if l < 0.3: return None                     # ya es oscuro (piezas oscuras a propósito)
        if l > 0.6:
            l2 = 0.105 + (1 - l) * 0.55; s2 = s * (0.55 if s > 0.2 else 1)
            return colorsys.hls_to_rgb(h, l2, s2)
        return colorsys.hls_to_rgb(h, max(0.32, l * 0.85), s * 0.9)   # colores medios (botones): casi igual
    if modo == 'borde':
        if l > 0.6: return colorsys.hls_to_rgb(h, 0.2 + (1 - l) * 0.4, s * 0.5)
        return None
    if modo == 'sombra':
        return colorsys.hls_to_rgb(h, 0.12, s * 0.5) if l > 0.88 else None
    if modo == 'texto':
        if l < 0.5: return colorsys.hls_to_rgb(h, min(0.93, 1.02 - l * 0.75), s * (0.85 if s > 0.3 else 1))
        return None
PROPS = {'background': 'fondo', 'background-color': 'fondo', 'background-image': 'fondo', 'color': 'texto', 'border': 'borde', 'border-color': 'borde', 'border-top': 'borde', 'border-bottom': 'borde', 'border-left': 'borde', 'border-right': 'borde', 'outline': 'borde', 'fill': 'texto', 'stroke': 'texto', 'box-shadow': 'sombra'}
HEX = re.compile(r'#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b')
RGBA = re.compile(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)')
def convertir(valor, modo):
    cambio = [False]
    def fh(m):
        r = mapa(hex2rgb(m.group(0)), modo)
        if r is None: return m.group(0)
        cambio[0] = True; return rgb2hex(*r)
    def fr(m):
        r, g, b = (int(m.group(k)) for k in (1, 2, 3)); a = m.group(4)
        if r > 230 and g > 230 and b > 230 and modo in ('fondo', 'borde', 'sombra'):
            cambio[0] = True; return 'rgba(22,27,36,%s)' % (a or '1')
        if r < 40 and g < 40 and b < 60 and a is not None and float(a) < 0.3 and modo in ('fondo', 'borde'):
            cambio[0] = True; return 'rgba(255,255,255,%s)' % a
        if modo == 'texto' and r < 90 and g < 90 and b < 110:
            cambio[0] = True; return 'rgba(230,233,239,%s)' % (a or '1')
        return m.group(0)
    v = HEX.sub(fh, valor)
    v = RGBA.sub(fr, v)
    v = re.sub(r'\b(white)\b', lambda m: (cambio.__setitem__(0, True), '#171c26')[1] if modo == 'fondo' else m.group(0), v)
    return v if cambio[0] else None

def pref(sel):
    partes = []
    for p in re.split(r',(?![^()]*\))', sel):
        p = p.strip()
        if not p: continue
        if p.startswith(':root'): p = ':root[data-oscuro]' + p[5:]
        elif p.startswith('html'): p = ':root[data-oscuro]' + p[4:]
        else: p = ':root[data-oscuro] ' + p
        partes.append(p)
    return ','.join(partes)

reglas = {}
for media, sel, decl in parse(css):
    if 'data-oscuro' in sel or '@' in sel: continue
    nuevas = []
    for d in decl.split(';'):
        if ':' not in d: continue
        k, v = d.split(':', 1); k = k.strip().lower(); v = v.strip()
        if k.startswith('--') or k not in PROPS: continue
        if 'var(' in v and not HEX.search(v) and 'rgb' not in v and 'white' not in v: continue
        c = convertir(v, PROPS[k])
        if c: nuevas.append('%s:%s' % (k, c))
    if nuevas:
        reglas.setdefault(media, []).append('%s{%s}' % (pref(sel), ';'.join(nuevas)))

VARS = ''':root[data-oscuro],:root[data-oscuro] .ui2{color-scheme:dark;--bg:#0f131a;--card:#171c26;--ink:#e6e9ef;--muted:#9aa4b2;--line:#2a3140;--soft:#1e2430;
--accent:#5b9bff;--accent-ink:#8ab8ff;--accent-soft:#16263d;--ok-ink:#5fd4a2;--warn-ink:#f2c14e;--bad-ink:#ff8a80;--info-ink:#8ab8ff;
--shadow-sm:0 1px 2px rgba(0,0,0,.4);--shadow-md:0 12px 32px -12px rgba(0,0,0,.7);--bd-card:1px solid #2a3140;
--s1:#1b3354;--s2:#22487a;--s3:#2f65aa;--s4:#4a8be0;--s5:#8ab8ff}
:root[data-oscuro] img,:root[data-oscuro] video{filter:none}
:root[data-oscuro] input,:root[data-oscuro] textarea,:root[data-oscuro] select{background:#12161f;color:var(--ink);border-color:#2a3140}
:root[data-oscuro] ::placeholder{color:#6b7485}
'''
out = ['/* Modo oscuro: generado desde los colores del modo claro (tools/oscuro.py). No editar a mano. */', VARS]
for media, L in reglas.items():
    if media: out.append(media + '{' + '\n'.join(L) + '}')
    else: out.extend(L)
bloque = '<style id="tema-oscuro">\n' + '\n'.join(out) + '\n</style>'
html = re.sub(r'<style id="tema-oscuro">.*?</style>', lambda m: bloque, html, flags=re.S) if 'id="tema-oscuro"' in html else html.replace('</head>', bloque + '\n</head>', 1)
open(P, 'w').write(html)
print('reglas:', sum(len(v) for v in reglas.values()), 'tamaño:', len(bloque))
