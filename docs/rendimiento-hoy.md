# Rendimiento de Hoy

Desde la raíz, ejecuta `python docs/medir-hoy.py` con Python, Playwright y Chromium disponibles. Para repetir el antes, usa en otra carpeta el index.html de 45f8b97 con el mismo script y tests.html de esta rama. El navegador sirve los archivos locales por interceptación, bloquea solicitudes externas y desactiva el service worker.

## Método

Chromium 159.0.8154.6, español, 340 × 750. Perfil sintético compartido con tests.html con 1.095 días de peso, comidas, sueño, ánimo, agua y tomas, entrenos alternos, ciclo e historial de escaneos. Diez recargas por nivel. Tras preparar el estado, aplicamos la ralentización de CPU por CDP. Medimos con performance.now() el primer render() de Hoy con ese perfil en cada documento y el siguiente inmediato. Excluimos navegación, preparación y pintura posterior. El frío se refiere al perfil recién cargado en la página, sin reiniciar el proceso del navegador.

## Resultados en ms

| CPU | Estado | Antes mediana | Antes máximo | Después mediana | Después máximo |
|---|---|---:|---:|---:|---:|
| ×1 | Frío | 51,2 | 196,3 | 22,1 | 134,5 |
| ×1 | Caliente | 44,3 | 61,8 | 19,0 | 42,6 |
| ×4 | Frío | 257,2 | 331,7 | 144,8 | 190,3 |
| ×4 | Caliente | 275,0 | 367,6 | 151,9 | 165,3 |
| ×6 | Frío | 542,9 | 681,3 | 310,4 | 395,2 |
| ×6 | Caliente | 381,5 | 774,7 | 233,2 | 312,4 |

Las medianas cumplen las metas. A ×4 también las cumplen los máximos. En escritorio el máximo en frío sigue por encima de 100 ms. La primera llamada incluye crear los controles y actualizar el DOM por primera vez con el perfil grande. No aislamos la causa exacta de ese pico. Las cifras dependen de la máquina y no son directamente comparables con los 149 ms del barrido anterior.

## Dónde se iba el tiempo

Media de diez llamadas aisladas en ms a ×1, en el orden del script. Los bloques se solapan y el calentamiento del motor influye, por lo que no se deben sumar.

| Bloque | Antes | Después |
|---|---:|---:|
| Semana | 33,71 | 1,74 |
| Logros | 9,71 | 0,97 |
| Racha | 6,68 | 0,94 |
| Resumen de tendencias | 3,94 | 2,81 |
| Anillos | 0,19 | 0,18 |
| Comida | 0,06 | 0,03 |
| Frase | 0,02 | 0,02 |

Antes se buscaba cada día de la racha en varias listas hasta tres veces por pantalla. Ahora semana y logros comparten un conjunto de fechas y una racha por renderizado. Agua y suplementos siguen sumando a la racha sin alterar la cuenta de días de logros. Reutilizamos los pesos ordenados y calculamos solo las dos medias necesarias, respetando los huecos.

## Comprobaciones

Comparamos el HTML de Hoy con una captura de 45f8b97 a fecha fija, excluyendo los avisos de instalación y copia que dependen del dispositivo. También comprobamos el límite de 300 ms para generar el HTML sin ralentización. Los 40 pares de capturas a 340 px coinciden byte a byte, con perfil vacío y lleno en diez idiomas, claro y noche. Revisamos las hojas de comparación. Sin pruebas en iPhone físico, VoiceOver ni cámara real.
