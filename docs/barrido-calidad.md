# Barrido de calidad · base 1a01139

## Rendimiento local

Chromium de escritorio, 340 × 750, recursos locales interceptados, sin red externa. Una muestra por escenario, no un percentil ni una medida en móvil. Perfil sintético de 1.095 días con peso, sueño, agua, energía y suplemento diarios, ciclo cada 28 días, gimnasio en días alternos y tres comidas al día con un alimento cada una. Sin fotos. Estado serializado de unos 816.000 caracteres.

Tiempo en ms desde render hasta forzar el cálculo de diseño. Guardado síncrono de todo el estado justo después, sin esperar sincronización.

|Vista|Antes|Después|Guardar después|
|---|---:|---:|---:|
|Hoy|334|149|11|
|Entreno|77|59|11|
|Comida|45|31|9|
|Peso|103|41|11|
|Sueño|20|23|11|
|Ciclo|94|94|9|
|Suplementos|23|16|9|
|Coach|15|11|9|
|Ajustes|61|47|8|
|Legal|8|8|9|
|Plan|7|9|—|
|Compra|5|4|—|

Primera escritura 20 → 12 ms. Recarga hasta loadEventEnd 243 → 207 ms. El coste incluye cargar e interpretar la app, recuperar el estado y construir Hoy. No se puede atribuir toda la diferencia al cambio. La media móvil ahora recorre una ventana ordenada y el cruce de sueño y energía usa un índice. La apertura supera 150 ms y falta medir en teléfono antes de plantear dividir la carga. No se ha medido cada acción individual ni la presión de RAM real. Se simuló falta de cuota de almacenamiento.

## Recorridos

4.280 comprobaciones de vistas, subpasos y diálogos, no 4.280 pruebas independientes. Estado vacío y 730 días, diez idiomas, 340 y 375, claro y oscuro. Cuestionario por pasos, Hoy, registro, análisis, rutina, ejercicios, modos de Comida, compra, planes, catálogo, platos, guiado, escáner con cámara simulada, cuerpo, ciclo, ajustes, historial y legales. Coach sin sesión y con sesión ficticia, bandera de pago apagada. Medición de anchos y botones visibles. Revisión adicional de pestañas frente al engranaje y último botón visible frente a la barra inferior. Detección parcial de texto español por patrones. No equivale a revisión lingüística nativa, auditoría completa de contraste o recorrido manual de todas las ramas.

Importación desde el selector de un JSON sintético anterior a las funciones nuevas, con campo desconocido. Comprobados peso, gramos y campo adicional tras importar y después de intentar cargar JSON truncado y peso inválido. Sin datos reales. En servidor local se abrió 942aa13, se pidió actualizar el trabajador, se recargó la versión corregida en línea y luego sin conexión. Se mantuvo vitalis-v2 y cargaron la política y el registro guiado. No se simuló cortar la red a mitad de descarga.

No se reprodujo el navegador integrado de Claude. Las esperas fijas encontradas en las pruebas del escáner suman 50 ms, además del sondeo de idioma que finaliza al estar listo. No se acortaron sin comprobar la causa.
