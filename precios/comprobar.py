# Controles antes de publicar precios nuevos. Uso: python precios/comprobar.py nuevo.json anterior.json
import json, os, statistics, sys
new, old = (json.load(open(f, encoding='utf8')) for f in sys.argv[1:3])
bad = []
def check(ok, msg):
    if not ok: bad.append(msg)
check(os.path.getsize(sys.argv[1]) < 4_000_000, 'archivo demasiado grande')
check(new['s'] == old['s'], 'han cambiado los supermercados')
check(new['d'] >= old['d'], f"datos más viejos que los que hay ({new['d']} < {old['d']})")
for c, name in enumerate(new['s']):
    a, b = (sum(p[0] == c for p in x['p']) for x in (new, old))
    check(a >= b * .7, f'{name}: {a} productos, antes {b}')
    f, g = (sum(v[1][c] >= 0 for v in x['g'].values()) for x in (new, old))
    check(f >= g * .85, f'{name}: {f} alimentos con precio, antes {g}')
    was = {p[1]: p[3] for p in old['p'] if p[0] == c}
    r = [p[3] / was[p[1]] for p in new['p'] if p[0] == c and was.get(p[1])]
    check(len(r) > 100 and .85 < statistics.median(r) < 1.15, f'{name}: precios muy distintos a los de antes')
check(all(0 < p[3] < 3000 and p[4] >= 0 and p[5] in ('kg', 'l', 'u', '') for p in new['p']), 'hay precios o unidades imposibles')
if bad: sys.exit('NO SE PUBLICA:\n- ' + '\n- '.join(bad))
print('Correcto:', new['d'], len(new['p']), 'productos', len(new['g']), 'alimentos')
