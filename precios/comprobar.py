# Controles antes de publicar precios nuevos. Uso: python precios/comprobar.py nuevo.json anterior.json
import json, os, statistics, sys
new, old = (json.load(open(f, encoding='utf8')) for f in sys.argv[1:3])
bad = []
def check(ok, msg):
    if not ok: bad.append(msg)
check(os.path.getsize(sys.argv[1]) < 4_000_000, 'archivo demasiado grande')
check(new['s'] == old['s'], 'han cambiado los supermercados')
check(new['d'] >= old['d'], f"datos más viejos que los que hay ({new['d']} < {old['d']})")
for name, d, e in zip(new['s'], new.get('f', []), old.get('f', [])): check(d >= e, f'{name}: precios del {d}, y ya hay del {e}')
for c, name in enumerate(new['s']):
    a, b = (sum(p[0] == c for p in x['p']) for x in (new, old))
    check(a >= b * .7, f'{name}: {a} productos, antes {b}')
    f, g = (sum(v[1][c] >= 0 for v in x['g'].values()) for x in (new, old))
    check(f >= g * .85, f'{name}: {f} alimentos con precio, antes {g}')
    was = {p[1]: p[3] for p in old['p'] if p[0] == c}
    r = [p[3] / was[p[1]] for p in new['p'] if p[0] == c and was.get(p[1])]
    check(len(r) > 100 and .85 < statistics.median(r) < 1.15, f'{name}: precios muy distintos a los de antes')
# Los enlaces entre alimentos y productos tienen que llevar a un producto de ese supermercado.
P, S = new['p'], len(new['s'])
to = lambda i, c: isinstance(i, int) and 0 <= i < len(P) and P[i][0] == c
rotos = [n for n, v in new['g'].items() if len(v[1]) != S or any(i != -1 and not to(i, c) for c, i in enumerate(v[1]))]
check(not rotos, f'{len(rotos)} alimentos llevan a un producto que no es: {rotos[:3]}')
malas = [x for x in new['e'] if not (len(x) == 2 and to(x[0], 0) and to(x[1], 1))]
check(not malas, f'{len(malas)} parejas de productos rotas: {malas[:3]}')
check(len(new['e']) >= len(old['e']) * .7, f"{len(new['e'])} parejas de productos, antes {len(old['e'])}")
for name, d in zip(new['s'], new.get('f', [])):
    if d < new['d']: print(f'Aviso: {name} tiene precios del {d}, los demás del', new['d'])
check(all(0 < p[3] < 3000 and p[4] >= 0 and p[5] in ('kg', 'l', 'u', '') for p in new['p']), 'hay precios o unidades imposibles')
if bad: sys.exit('NO SE PUBLICA:\n- ' + '\n- '.join(bad))
print('Correcto:', new['d'], len(new['p']), 'productos', len(new['g']), 'alimentos')
