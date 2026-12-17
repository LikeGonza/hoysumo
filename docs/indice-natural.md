# Índice natural · versión 1

Orientación propia de WellMaxxing AI sobre la composición declarada. No es una escala clínica ni un dictamen de seguridad. Un 10 significa que se ha alcanzado el techo de la fórmula. No certifica que un alimento sea perfecto, que carezca de aditivos o que sea adecuado para una alergia. La receta y el envase pueden cambiar. Revisar la etiqueta.

## Cómo se calcula

Se parte de 10, se aplican todos los ajustes y **al final** se limita a 0–10 y se redondea a una décima, con las mitades hacia arriba. Desde 8 se muestra «Poco procesado», salvo con NOVA 3 o 4. En esos casos se mantiene «Algo procesado» aunque las bonificaciones eleven la nota. Desde 5 hasta menos de 8 se muestra «Algo procesado» y por debajo de 5 «Muy procesado». El límite de la etiqueta no cambia la puntuación. Son etiquetas del índice, que mezcla formulación y nutrición. Pueden diferir de NOVA. Nutri-Score no suma ni resta.

| Señal | Ajuste |
|---|---|
| NOVA 1, 2, 3 o 4 | 0, −1, −3 o −5 |
| Sin NOVA | −1 si hay más de 5 ingredientes y −1 si hay algún aditivo. Se marca estimado, sin inventar un grupo NOVA |
| Conservantes | −1 cada uno, hasta −3 |
| Colorantes | −0,75 cada uno, hasta −2 |
| Edulcorantes artificiales | −1 cada uno, hasta −2. Lista limitada a E950, E951, E952, E954, E955, E961, E962 y E969 |
| Potenciadores del sabor | −1 cada uno, hasta −10 |
| Otros con función identificada | −0,25 cada uno, hasta −1 |
| Azúcares | −1,5 por encima de 12,5 g o −2,5 por encima de 22,5 g, sin sumar ambos |
| Saturadas y sal | −1 por encima de 5 g de saturadas y −1 por encima de 1,5 g de sal |
| Fibra y proteína | +0,5 con al menos 6 g de fibra y +0,5 con al menos 10 g de proteína |
| Número de ingredientes | +0,5 de 1 a 5, −1 con más de 15 |
| Análisis y etiquetas | −0,5 solo si figura en:palm-oil, +0,5 solo si figura en:organic |

Nutrientes por 100 g. Para la categoría en:beverages se muestran 100 ml y se dividen por dos los umbrales de azúcar, saturadas y sal. El tamaño del envase y la ración no modifican la nota. El botón de comida conserva el ajuste posterior en gramos existente, sin introducir conversiones de densidad.

Los cortes «alto» y la regla de bebidas proceden de [Food.pm de Open Food Facts](https://github.com/openfoodfacts/openfoodfacts-server/blob/main/lib/ProductOpener/Food.pm#L160) y su [comparación estricta](https://github.com/openfoodfacts/openfoodfacts-server/blob/main/lib/ProductOpener/Food.pm#L2053-L2074). No se reproduce el sistema completo de OFF ni sus exenciones por categorías. «Muy alto» es un segundo corte propio basado en los 22,5 g de la función assess existente. Los puntos, topes, bonificaciones, aproximación sin NOVA y etiquetas son decisiones de diseño. No son umbrales médicos ni recomendaciones de EFSA o de la UE.

## Aditivos

Extracto de la [taxonomía de OFF](https://github.com/openfoodfacts/openfoodfacts-server/blob/main/taxonomies/additives.txt), nombres en inglés. La función es una posible función tecnológica, no una confirmación de su uso en esa receta. Al aparecer varias funciones se elige una, por orden de conservante, colorante, edulcorante, potenciador, emulsionante, espesante, antioxidante, estabilizante, soporte, humectante y secuestrante. Para E270/E330 se presenta regulación de acidez, E450/E500/E503 gasificante y E621–625, E627, E631 y E635 potenciador. Referencia de clasificación y nombres en el [Reglamento 1333/2008, anexos I y II](https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX%3A02008R1333-20260818).

Las etiquetas repetidas solo cuentan una vez. Si aparecen la familia y su subtipo romano no se duplica la penalización. En E150 (a–d), E160 (a–f), E322 (incluida la variante a), E331, E332, E333, E421, E471 y E472 (a–f) también se agrupan los subtipos entre sí, incluso sin el código padre. Se conservan los códigos y se aplica una sola vez la mayor penalización conocida antes de los topes. E150 y E160 cuentan como colorantes. Un código sin función verificada queda visible sin penalización y reduce la confianza. Estas cuatro excepciones y sus subtipos tampoco restan puntos. El criterio es evitar equiparar automáticamente estas funciones comunes con un grado alto de procesamiento.

| Código | Nombre y razón para la excepción |
|---|---|
| E300 | Ácido ascórbico. Se usa como antioxidante y también es vitamina C. |
| E322 | Lecitinas. Emulsionantes que también se encuentran en alimentos. El origen puede importar para alergias. |
| E330 | Ácido cítrico. La regulación de acidez por sí sola no distingue bien el grado de procesamiento. |
| E440 | Pectinas. Se utilizan para dar textura y están presentes en frutas. |

Contraste individual con los registros E300, E322, E330 y E440 de la taxonomía anterior, [EFSA sobre aditivos y presencia natural de E300, E322 y E440](https://www.efsa.europa.eu/en/topics/topic/food-additives) y [EFSA sobre E330](https://www.efsa.europa.eu/en/call/open-call-food-additives-analytical-data-and-use-levels-food-and-beverages-intended-human). Las fuentes identifican las sustancias. No avalan la puntuación ni certifican el origen industrial de un lote.

## Confianza y recomendación

Sin texto de ingredientes, lista de aditivos, azúcares, saturadas o sal se indica qué falta y no hay número. Tampoco se calcula si faltan a la vez NOVA y el recuento de ingredientes. Una lista explícitamente vacía no equivale a una lista ausente. Si no consta sal se admite sodio × 2,5. Si faltan kcal se admite energía en kJ dividida por 4,184. Nunca se puntúa un campo ausente como si valiera cero.

Se muestra ≈ y el aviso de datos incompletos si falta NOVA, el recuento, energía, proteínas, carbohidratos, grasa o fibra, hay clases desconocidas, datos truncados, indicadores de error o completitud declarada inferior a 0,5. No es una probabilidad. El redondeo no elimina la incertidumbre.

La nota no depende del perfil. Primero se comprueban nombre e ingredientes por separado, etiquetas y trazas con el detector local. Un aviso da prioridad a revisar la etiqueta. Después se considera la disponibilidad de datos, la nota, la energía que queda en la fecha elegida frente a 100 g o 100 ml, el objetivo y la proteína registrada. Un resultado incompleto no recibe «Buena opción». No se evalúan dosis ni tratamientos.

## Ejemplos reales de Open Food Facts

Consulta del 17 de diciembre de 2026, misma fecha para las fuentes anteriores. Lecturas de la API pública por código y cálculo local en Chromium. No se verificaron los envases ni la web desplegada. Los nombres, marcas y códigos de esos registros no se publican en este documento; se conservan fuera del repositorio. Los registros son colaborativos y cambian con el tiempo.

| Tipo de producto | Nota | Operación antes de limitar y redondear |
|---|---:|---|
| Copos de avena integral | 10,0 | 10 + 0,5 fibra + 0,5 proteína + 0,5 por un ingrediente |
| Pan de molde integral industrial | 5,5 | 10 − 5 NOVA 4 + 0,5 fibra |
| Refresco de cola con azúcar | ≈ 2,8 | 10 − 5 NOVA 4 − 0,75 E150d − 1,5 por 10,9 g de azúcares en 100 ml. Sin fibra informada |
| Galleta rellena de chocolate | 0,0 | 10 − 5 NOVA 4 − 0,5 E500 y E503 − 2,5 azúcar − 1 saturadas − 1 por 17 ingredientes − 0,5 palma |
| Salsa pesto de albahaca | 2,8 | 10 − 5 NOVA 4 − 0,25 E270 − 1 saturadas − 1 sal |
| Crema de cacao y avellanas | 1,0 | 10 − 5 NOVA 4 − 2,5 azúcar − 1 saturadas − 0,5 palma. E322 exento |
| Agua aromatizada con limón | ≈ 5,5 | 10 − 5 NOVA 4 + 0,5 por cinco ingredientes. E330 exento. Sin fibra informada |
| Ficha con datos de nutrición incompletos | Sin nota | Sin datos de azúcares ni saturadas. No se presupone que sean cero |

El buscador por nombre respondió HTTP 503 al tratar de completar las categorías solicitadas. Los casos fijos de tests.html son simulaciones independientes de los registros reales. Cubren yogur natural, aceite de oliva, refresco, galletas, pan integral, atún al natural, cereal azucarado y snack.

## Datos y límites

© [Open Food Facts y sus colaboradores](https://world.openfoodfacts.org/data), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). El extracto de taxonomía y los datos derivados de OFF mantienen esa licencia. Atribución en Términos y privacidad → Fuentes de datos. Para el navegador se usa el parámetro [User-Agent de OFF](https://openfoodfacts.github.io/documentation/docs/Product-Opener/v2/images/post-cgi-product_image_crop.pl/) con nombre, versión y URL. La identificación por parámetro no se comprobó en los registros de producción de OFF.

Una consulta por búsqueda o código no guardado, con fields. La ficha no consulta a una IA ni solicita datos de la empresa. Se separan país de venta, lugar de fabricación y origen declarado. El código de barras no determina la procedencia. No se conserva el JSON completo ni el embalaje sin uso. Se guarda un resumen acotado por código dentro de S.prod, hasta 200 productos. Una ficha antigua puede carecer de campos o quedar desactualizada. Solo se puede recuperar sin red lo guardado en el dispositivo.

Antes de publicar, revisar con un profesional la presentación de puntuaciones asociadas a marcas, la atribución y las obligaciones de reutilización. La escala no ha sido validada científicamente. Las alternativas por categoría, el historial de escaneos, la comparación y las fotos quedan para otra fase.
