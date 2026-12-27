# Precios de supermercados

`precios.json` es una base de datos derivada de [OpenCesta](https://github.com/ruvelro/opencesta), publicada con licencia [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Esta versión derivada se ofrece con la misma licencia. La licencia afecta solo a los datos de esta carpeta.

- Cadenas: Mercadona (zona de Madrid), Dia y Ahorramas (Madrid). Las demás no publican precios que se puedan leer con permiso.
- `reglas.txt` dice qué producto corresponde a cada alimento de la app. `generar.py` crea el archivo.

Para actualizar: descargar `prices.tar.gz`, `equivalences.jsonl` y `catalog-mercadona.parquet` de la última versión en una carpeta, descomprimir y ejecutar `python precios/generar.py <carpeta>/data precios/precios.json` (necesita `duckdb`).
