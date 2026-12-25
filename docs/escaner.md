# Escáner de Comida y Compra

## Medición reproducible

Chromium local, 17 de diciembre de 2026. Cada celda cuenta lecturas que coinciden exactamente con el número conocido, 15 imágenes por formato. Ningún código equivocado aceptado en la batería final. Son imágenes sintéticas, no una tasa de éxito esperada con envases.

| Formato | Anterior | WASM | Histograma global | Final |
|---|---:|---:|---:|---:|
| EAN-13 | 10 | 12 | 12 | 14 |
| EAN-8 | 10 | 13 | 13 | 14 |
| UPC-A | 10 | 12 | 12 | 14 |
| UPC-E | 0 | 12 | 12 | 14 |
| Code128 numérico | 10 | 12 | 12 | 14 |
| **Total de 75** | **40** | **61** | **61** | **70** |

Antes de modificar el escáner se comparó el lector anterior (scanFile con PNG sin pérdida, cinco formatos y contenedor de 1280 px), el reader de zxing-wasm con los mismos formatos y su variante GlobalHistogram. Se usaron tryHarder, tryRotate, tryDownscale y un símbolo máximo. El histograma no mejoró la lectura. Se ensayó además promediar cinco filas y aplicar un umbral de 128. Se eligió esta variante como segundo intento solo si falla el original para preservar los detalles con luz irregular. La columna final mide el Worker de la app con la validación activada.

### Cómo repetir

- Desde la raíz, con el historial Git de la #128 y Python con Playwright y Chromium disponibles, ejecutar `python docs/medir-escaner.py`. No instala nada. El script recupera el JS antiguo de 0361b44 en memoria, intercepta las solicitudes y solo sirve archivos locales. Cada signo representa una imagen en el orden indicado abajo. Un signo + es lectura correcta, - es ausencia y X es número equivocado.
- Alternativa para el lector vigente, abrir `tests.html` desde localhost o HTTPS. Usa `scan-samples.js` y el Worker real. Exige todas las lecturas hasta 2 px y rechaza números incorrectos también a 3 px. El visor y el acceso al sensor se prueban aparte.
- Vectores EAN-13 8410000810004, EAN-8 96385074, UPC-A 036000291452, UPC-E 04252614 y Code128 C 12345678. Módulos generados a partir de patrones conocidos, sin usar el lector para escribirlos. Canvas de 560 × 300, barras de 120 px y módulo de 3 px salvo indicación. El ruido es aditivo con semilla fija 17.
- Orden de las imágenes: limpia 3, limpia 2, marco 1280 × 720 con módulos 3 y 4, barras de 32 px, giros de 6° y 15°, desenfoque CSS de 1 px con módulos 2, 3 y 4, ruido ±90, niveles 88/167 con desenfoque 1, giro de 10° con desenfoque 1 y ruido ±60, desenfoques de 2 y 3 px con módulo 4. En los cinco formatos falla la última condición. El canvas y los parámetros son propios. Los 10/13 iniciales del EAN-13 antiguo no reproducen exactamente los 7/13 de la medición previa de Claude.
- La prueba de desconexión sirvió la app desde localhost, esperó al service worker, comprobó sus tres recursos en vitalis-v2, cortó la red en Chromium y recargó antes de repetir los 75 casos. Resultado 70/75. La primera descarga requiere red. El service worker precarga los archivos al instalarse. El Worker y la instancia WASM solo se ejecutan al usar el escáner. La búsqueda posterior en Open Food Facts sigue necesitando red salvo producto local.

## Integración y licencias

[Paquete npm 3.1.9](https://www.npmjs.com/package/zxing-wasm/v/3.1.9). Solo reader, sin writer. JS sin modificar de dist/iife/reader/index.js (44 273 bytes) y dist/reader/zxing_reader.wasm (958 792 bytes). Worker propio de 1 265 bytes. Total de recursos del lector 1 004 330 bytes sin comprimir. Se retiran 375 364 bytes del lector antiguo, aumento neto de 628 966 bytes sin contar los cambios de HTML, pruebas, documentación ni licencias. MIT de Ze-Zheng Wu y Apache 2.0 de ZXing-C++ y su puente en barcode/. El Worker redefine locateFile para usar el WASM del mismo origen.

La cámara pide 1920 × 1080, trasera, con enfoque continuo y zoom moderado solo si se exponen. El recorte corresponde a la zona visible con object-fit cover. Se intenta cada 180 ms sin acumular fotogramas pendientes. El Worker convierte a gris. El visor muestra resolución del vídeo, enfoque continuo solo si se confirma y número de intentos. El botón de foto prueba imagen completa, centro, rotaciones y cambios de escala.

Los UPC-A representados como EAN-13 con cero inicial se normalizan a doce cifras. En UPC-E se recupera el número corto y se expande para comprobarlo. Se valida el dígito de control en EAN y UPC. Para Code128 se mantienen los códigos numéricos de 6 a 14 cifras y se exigen dos lecturas seguidas (dos decodificaciones de la foto cuando es estática). Buscar sigue requiriendo confirmación. La entrada manual mantiene su validación anterior.

## Pendiente en iPhone

En Safari y desde el icono instalado, probar un código pequeño, un envoltorio brillante y un bote curvo. Probar Comida y Compra. Comparar el número con el impreso antes de buscar. Anotar si lee en 10 segundos, si la vista se mueve o se congela y la línea del visor. Si falla, probar la foto. No hace falta enviar imágenes ni datos de cuenta. Quedan sin verificar la cámara física, el enfoque y el zoom reales, el rendimiento sostenido, VoiceOver y Android real.
