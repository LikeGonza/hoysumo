# Comparar precios en WellMaxxing AI sin coste adicional

16 de diciembre de 2026 · España y UE · Propuesta para revisión de Gonza y Claude

**Decisión recomendada.** Mejorar la consulta de Open Prices por código de barras y las aportaciones voluntarias de price-share. Mostrar cada procedencia por separado. Empezar con productos envasados en euros, tienda identificada y fecha conocida. Si falta información, dejar un hueco. Evitar cualquier promesa de cobertura nacional, stock o precio en caja.

Solo investigación documental y lectura del repositorio. Sin extracción de catálogos, contactos, altas ni pruebas de producción. Las descripciones de terceros son declaraciones públicas, no auditorías de sus sistemas ni de sus permisos.

## De dónde salen los precios

| Servicio | Evidencia pública | Qué queda sin confirmar |
|---|---|---|
| [CUCO](https://cucoapp.com/aviso-legal) | Declara usar catálogos públicos en línea y normalizar por cantidad. | Técnica exacta, acuerdos y alcance territorial. Su interpretación jurídica no autoriza a terceros. |
| [Soysuper](https://soysuper.com/about/preguntas-frecuentes) | [OCU](https://www.ocu.org/consumo-familia/supermercados/consejos/como-usar-el-comparador-de-cesta-online) describe precios de tiendas online por código postal. Su [división profesional](https://solutions.soysuper.com/es) ofrece rastreo. | Método y contrato de cada cadena en el comparador de consumo. |
| [Cestómetro](https://www.cestometro.com/) | Declara capturas diarias de webs públicas en horas valle y límites de frecuencia. La portada anuncia lista de espera. | Cobertura efectiva, estabilidad y licencias. |
| [2-Super](https://es.linkedin.com/company/2super) | La empresa declara extracción automatizada propia y actualización diaria. | Condiciones por cadena y disponibilidad de los datos para terceros. |
| [RadarSuper](https://radarsuper.com/como-hacemos-radarsuper) | Describe programas que consultan tiendas online y seguimiento de folletos. Distingue el último precio conocido por fecha. | Permisos sobre catálogos y folletos y correspondencia con cada tienda física. |

No encontré evidencia suficiente para atribuir a los cinco comparadores una API oficial gratuita, convenios generales, tickets escaneados o aportaciones de consumidores como fuente principal. Pueden coexistir métodos no publicados.

## Qué tenemos y dónde falla una comparación

Revisión de [index.html](../index.html), [price-share](../supabase/functions/price-share/index.ts) y [esquema](../supabase/prices.sql) en la base 6b6a6f4. No se comprobó que la función desplegada coincida con esta versión.

- Open Food Facts identifica productos. [Open Prices](https://prices.openfoodfacts.org/api/docs) aporta observaciones de precios. Ya se solicitan hasta ocho recientes por código y se muestran hasta cinco. Se aceptan registros sin moneda y se formatean como euros. Exigir EUR explícito antes de comparar. Filtrar por localidad y fecha antes de recortar resultados cuando la API lo permita.
- price-share recibe nombre, tienda, importe y código opcional al compartir. La función usa la cuenta, comprueba un límite de 40 registros en 24 horas y consulta hasta 500 filas de 60 días. Agrupa por tienda y devuelve mediana, participantes y fecha más reciente. Una mediana histórica no equivale al precio de esa fecha. Con una aportación tampoco hay corroboración.
- La consulta admite clave de nombre y código juntos. Un nombre común puede mezclar tamaños o variantes. Separar coincidencia exacta de aproximada. No sumar dos veces la misma observación ni mezclar precios locales, online, de socio y ofertas condicionadas.

## Alternativas

| Vía | Coste y permisos | Fiabilidad y decisión |
|---|---|---|
| Acuerdo con cadena o API oficial | Solo viable si existe permiso de reutilización comercial, cuota gratuita suficiente y sin facturación automática. No verifiqué una oferta así para las cadenas estudiadas. | Buena trazabilidad si incluye tienda, formato, vigencia y promociones. Esperar documentación explícita. |
| Datos abiertos de Open Prices | Consulta sin compra de datos. [Licencia ODbL y campos](https://huggingface.co/datasets/openfoodfacts/open-prices). Atribuir y enlazar licencia. | Tickets y otras pruebas aportadas por colaboradores. Cobertura desigual. Consultar bajo demanda y mantener separados los resultados. |
| Precios escritos por usuarios | Coste incremental cero mientras quepan en el plan gratuito actual. Consentimiento informado para compartir, controles de abuso y borrado. | Útiles en tiendas locales. Riesgo de errores, datos antiguos y manipulación. Mostrar fecha y número de personas. |
| Lectura de tickets en el móvil | Posible con reconocimiento local sin API de pago. Exige desarrollo, revisión de licencia y pruebas de rendimiento. | Los conceptos abreviados, descuentos y lotes requieren confirmación manual. Posponer. |
| Copia de webs, endpoints internos o folletos | Sin coste de licencia demostrado ni autorización verificada. Mantenimiento, bloqueos y posibles gastos de infraestructura. | Cambios frecuentes y sesgo geográfico. Descartar en esta fase. |

## Condiciones legales antes de ampliar

1. **Webs y contratos.** Revisar por fuente las condiciones de uso y redistribución, especialmente si la app ofrece planes de pago. El [TJUE, C-30/14](https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX%3A62014CA0030) admite que pueden existir límites contractuales incluso fuera de la protección de la Directiva de bases de datos, sujetos al derecho aplicable. El [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html) define robots.txt como indicaciones para rastreadores. Una ruta permitida o un archivo ausente no otorgan licencia. No se han auditado las condiciones ni robots.txt de cada cadena.
2. **Bases de datos.** Un importe aislado es un dato factual. La inversión sustancial en obtener, verificar o presentar un catálogo puede proteger el conjunto. Riesgo tanto por partes sustanciales como por extracciones menores repetidas y sistemáticas en los supuestos del [artículo 133 de la Ley de Propiedad Intelectual](https://www.boe.es/buscar/act.php?id=BOE-A-1996-8930#a133). Evitar copiar fotos, descripciones y diseños.
3. **Datos abiertos.** Mostrar «Precios de Open Prices · Open Food Facts · ODbL» con enlace a [la licencia](https://opendatacommons.org/licenses/odbl/1-0/). Evaluar las obligaciones de compartir una base derivada antes de distribuirla o usarla públicamente. Mantener la consulta separada reduce el riesgo, sin eximir automáticamente de obligaciones. No importar evidencias, imágenes ni identificadores. Respetar límites y detener consultas ante 429.
4. **Privacidad.** El identificador de cuenta vinculado a compras sigue siendo dato personal. Aplicar [RGPD, arts. 5, 6, 7, 9, 13, 17, 25 y 32](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX%3A32016R0679). Informar de finalidad, base jurídica, destinatarios, conservación y retirada. Compartir desactivado por defecto y separable del uso privado. Nunca vincular alergias, ciclo o Coach a los precios. Evitar inferencias de salud. Sin GPS preciso, tarjetas, números de socio ni tickets completos. Si se estudia OCR, procesar localmente y compartir solo campos revisados. Verificar reglas de acceso, borrado efectivo y caducidad de filas. Filtrar a 60 días no borra los datos. Ocultar resultados comunitarios de grupos muy pequeños para reducir reidentificación.

## Piloto propuesto, pendiente de aprobación

- **Primero, calidad.** Conservar en el móvil los precios privados. Consultar solo al solicitarlo. Exigir código y formato equivalentes, moneda, canal, tienda o zona aproximada y fecha. Separar promociones. Para comparar alternativas, mostrar €/kg, €/l o €/unidad con magnitudes compatibles.
- **Después, confianza.** Como umbral inicial propuesto, mostrar observaciones de hasta 14 días en la comparación y las anteriores como históricas. Proponer un mínimo de tres cuentas distintas para mostrar agregados comunitarios. Rotular la mediana con su intervalo. Ningún umbral garantiza exactitud ni anonimato.
- **Cesta.** Comparar totales únicamente sobre productos comunes y cantidades equivalentes. Indicar cuántos faltan por tienda. Un artículo sin dato nunca vale cero. Mostrar por separado transporte y condiciones desconocidas.
- **Límite económico.** Sin tarjeta, créditos, OCR remoto, intermediarios ni tareas periódicas. Mantener el plan gratuito. Limitar solicitudes, reutilizar consultas brevemente y desactivar el acceso remoto al acercarse a los límites. Si se agota la cuota o no hay red, conservar la lista y los precios locales. Revisar consumo antes de ampliar.
- **Prueba antes de publicar.** Usar casos controlados de distinta moneda, falta de fecha, mismo nombre con distinto tamaño, tienda de otra zona, duplicados, promociones, cesta incompleta, retirada del consentimiento y fallo de red. Medir cobertura y frescura reales antes de fijar umbrales definitivos. No hay medición actual de cobertura en España.

**Pendiente de visto bueno.** Autorizar únicamente la primera fase de calidad y atribución si se acepta el enfoque. Este informe no modifica la app ni autoriza recopilar datos.
