# Crea precios.json con los precios publicados por OpenCesta (ODbL 1.0).
# Uso: python precios/generar.py <carpeta con data/**/*.parquet> <precios.json>
import duckdb, json, math, re, sys, pathlib
src, out = sys.argv[1], sys.argv[2]
base = pathlib.Path(src).parent
EAN = dict(duckdb.sql(f"select sku,ean from read_parquet('{base}/catalog-mercadona.parquet') where ean is not null").fetchall()) if (base / 'catalog-mercadona.parquet').exists() else {}
CHAINS = [('mercadona', 'mad1', 'Mercadona'), ('dia', 'es-default', 'Dia'), ('ahorramas', 'madrid', 'Ahorramas')]
MALO = r"\b(empanad|rebozad|marinad|adobad|ali[ñn]ad|sabor|rellen|beb[eé]s?\b|infantil|potito|tarrito|gatos?\b|perros?\b|snack|lote\b|preparado para|crema de verduras|salsa|gel de|ambientador|mascarilla|deshidratad|liofiliz|en alm[ií]bar)"
PEOR = r"congelad|trocead|cortad|molid|microondas|vac[ií]o|cocid|al ajo|hierbas|sin gluten|sin lactosa|finas hierbas|picante|con verdura|bio\b|ecol[oó]gic|freidora"
def unit(f):
    f = (f or '').lower().strip()
    if f in ('kg', 'kilo', '1 kilo', 'kilo escurrido'): return 'kg'
    if f in ('l', 'litro', 'l.', '1 litro'): return 'l'
    return 'u'
q = duckdb.sql(f"select * from read_parquet('{src}/**/*.parquet',hive_partitioning=1,union_by_name=1)")
cols = q.columns; rows = [dict(zip(cols, r)) for r in q.fetchall()]
# De cada producto vale su precio más reciente (y si hay dos ese día, el más bajo), venga como venga ordenado el archivo.
rows.sort(key=lambda r: (str(r['sku']), r['unit_price'] or 0, str(r['display_name'])))
rows.sort(key=lambda r: str(r['date']), reverse=True)
prods, by, day, days = [], {}, '', []
for ci, (c, z, label) in enumerate(CHAINS):
    seen, own = {}, ''
    for r in rows:
        if r['chain'] != c or r['zone'] != z or not r['unit_price'] or r['sku'] in seen: continue
        seen[r['sku']] = r; own = max(own, str(r['date']))
    days.append(own); day = max(day, own)
    for r in sorted(seen.values(), key=lambda r: str(r['sku'])):
        ref, f = r['reference_price'], (r['reference_format'] or '').lower()
        u = unit(f)
        if ref and f in ('100 g', '100 ml', '100 gramos', '100 mililitros'): ref *= 10; u = 'l' if 'm' in f.replace('gramos','') else 'kg'
        name = re.sub(r'\s+', ' ', r['display_name']).strip()[:70]
        prods.append([ci, r['sku'], name, round(r['unit_price'], 2), round(ref, 2) if ref else 0, u if ref else ''] + ([EAN[r['sku']]] if ci == 0 and r['sku'] in EAN else []))
    by[ci] = [i for i, p in enumerate(prods) if p[0] == ci]
g, falta = {}, []
for line in (pathlib.Path(__file__).parent / 'reglas.txt').read_text(encoding='utf8').splitlines():
    if not line.strip() or line[0] == '#': continue
    names, inc, exc, target, mode = line.rsplit('|', 4) if line.count('|') == 4 else (lambda a: (a[0], '|'.join(a[1:-3]), *a[-3:]))(line.split('|'))
    target = float(target); I = re.compile(r'^(' + inc + r')\b', re.I)
    X = re.compile('|'.join(x for x in exc.split(',') if x), re.I) if exc else None
    cand, todo = {}, {}
    for ci in by:
        L = []
        for i in by[ci]:
            _, _, n, p, ref, u = prods[i][:6]
            if not I.search(n) or (X and X.search(n)) or re.search(MALO, n, re.I) and not re.search(MALO, inc, re.I): continue
            if mode == 'k':
                # Lo que se paga por esa cantidad: a granel, lo justo; en malla o bandeja, envases enteros.
                if u == 'kg' and ref: L.append((i, target, ref * target if re.search('granel', n, re.I) else p * max(1, math.ceil(target / (p / ref) - .15)), ref))
            elif mode == 'u':
                m = re.search(r'(\d+)\s*(?:u|uds?|unid|unidad(?:es)?|rollos|bolsas|huevos)\b', n, re.I) or re.search(r'x\s?(\d+)|(\d+)\s*$', n)
                a = float(next(x for x in m.groups() if x)) if m else (p / ref if ref and u == 'u' else 0)
                if 'uevo' in n and a <= 2.6: a *= 12  # la referencia viene por docena
                if not a and target < 2: a = target  # una pieza suelta
                if a > 0: L.append((i, a, p, p / a))  # sin saber cuántas trae no se puede comparar
            elif ref: L.append((i, p / ref, p, ref))
        # Mejor el producto corriente: el troceado, congelado o especial solo si no hay otro.
        todo[ci] = L
        cand[ci] = [x for x in L if not re.search(PEOR, prods[x[0]][2], re.I) or re.search(PEOR, inc, re.I)] or L
    if not any(cand.values()): falta.append(names); continue
    # Tamaño de envase que permite comparar lo mismo en más supermercados, cerca del habitual.
    best = None
    for s in sorted({round(a, 3) for L in cand.values() for _, a, *_ in L}):
        if not target * .45 <= s <= target * 2.2: continue
        pick = {ci: min((x for x in L if abs(x[1] - s) <= s * .2), key=lambda x: x[2] / x[1], default=None) for ci, L in cand.items()}
        k = (-sum(1 for v in pick.values() if v), abs(s - target) / target)
        if best is None or k < best[0]: best = (k, pick)
    if not best: falta.append(names + ' (tamaño)'); continue
    # Donde no hay ese tamaño, lo que cuesta esa misma cantidad en el envase más parecido.
    val = [best[1].get(ci) for ci in range(len(CHAINS))]
    size = next(v[1] for v in val if v)
    for ci in range(len(CHAINS)):
        if val[ci] is None and cand[ci]:
            v = min(cand[ci], key=lambda x: abs(x[1] - target))
            if size * .7 <= v[1] <= size * 1.4: val[ci] = v
    # Un precio muy por encima del resto suele ser otro producto o un dato mal leído.
    low = min(v[3] for v in val if v)
    val = [v if v and v[3] <= low * 2.6 else None for v in val]
    for ci in range(len(CHAINS)):
        if val[ci] is None: val[ci] = min((x for x in todo[ci] if low * .5 <= x[3] <= low * 2.6 and size * .7 <= x[1] <= size * 1.4), key=lambda x: x[2] / x[1], default=None)
    # Hay alimentos con envases muy distintos en cada tienda: mejor el suyo que ninguno.
    if mode == 'g': val = [v or min((x for x in todo[ci] if low * .5 <= x[3] <= low * 2.6), key=lambda x: x[3], default=None) for ci, v in enumerate(val)]
    e = [round(target, 3) if mode == 'k' else 0, [v[0] if v else -1 for v in val]]
    for n in names.split(','): g[n] = e
# Mismo producto en Mercadona y Dia, ya emparejado por OpenCesta.
pos = {(p[0], p[1]): i for i, p in enumerate(prods)}; eq = []
if (base / 'equivalences.jsonl').exists():
    for l in open(base / 'equivalences.jsonl', encoding='utf8'):
        o = json.loads(l); a, b = pos.get((0, o['a']['sku'])), pos.get((1, o['b']['sku']))
        if a is not None and b is not None: eq.append([a, b])
json.dump({'e': eq, 'd': day, 'f': days, 's': [c[2] for c in CHAINS], 'p': prods, 'g': g}, open(out, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(day, len(prods), 'productos', len(g), 'alimentos'); print('SIN:', falta)
