# Campos decimales y selectores

Inventario de plantillas con `inputmode="decimal"` en index.html al partir de main (654542b). Una plantilla puede generar varios campos.

| Vista y campo | Rango de interacción | Tratamiento |
|---|---|---|
| Hoy · peso rápido `qw` | Estrecho alrededor del último peso | Teclado actual, fuera de estos grupos |
| Entreno · carga en sesión `data-ses` y kilos de cada serie `data-p=exercises…kg` | Amplio | Teclado actual, fuera de estos grupos |
| Entreno · distancia `data-p=dist` | Amplio | Regla de 0,1 y saltos de 5 en km o mi |
| Cuerpo · `wk`, `ww`, `wb` | Estrecho alrededor de cada medida | Regla previa de 0,1, kg o lb para peso, cm para cintura y % para grasa |
| Ciclo · `cytemp` | Estrecho | Regla de 0,01 °C entre 35 y 38,5. Si falta el valor, empieza en 36,5 |
| Suplementos · `samt` y cuestionario `osa-*` | Amplio, especialmente mg y µg | Regla de 0,1 y saltos de 100 para mg, µg y ml o de 5 para otras unidades |
| Plato · `data-fp=items.*.g` | Amplio | Regla de 1 g y saltos de 50 g. Recalcula desde la base del alimento |
| Plato · `items.*.kcal` | Amplio | Regla de 1 kcal y saltos de 100 |
| Plato · `items.*.p`, `.c`, `.f` | Amplio | Regla de 0,1 g y saltos de 10 g |
| Producto sin código reconocido · `npk`, `npp`, `npc`, `npf` | Amplio para kcal, estrecho para macros por 100 g | Formulario de alta de productos, fuera del editor del plato |
| Compra · precio por unidad `shprice` | Amplio | Teclado actual, fuera de estos grupos |

Los nuevos selectores comparten el campo decimal interno `dialNumber` para Escribir. Aplicar confirma el valor en el formulario de origen. Cancelar descarta la edición. El ciclo mantiene su guardado inmediato al confirmar. Los valores propuestos al abrir son posiciones de la regla, no indicaciones de consumo. En suplementos sin cantidad, la posición inicial es 1 en la unidad del envase y no se escribe al abrir. Los alimentos manuales conservan los 100 g y los nutrientes en cero hasta que se indiquen.

La app no tenía preferencia de distancia. Se ofrece km o mi en el entrenamiento. Se usa la unidad del último registro de distancia o km en su ausencia. La distancia anterior del mismo deporte se propone en la unidad elegida y, sin ella, se parte de 5. Se guardan km con el campo existente dist y la preferencia distUnit en el entrenamiento. Una milla equivale a 1,609344 km, igual que en la importación. No se deduce la distancia de la unidad de peso ni se añaden claves de almacenamiento.
