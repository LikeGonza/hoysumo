# WellMaxxing AI · Coste del Coach y suscripciones

**Corte del 16/12/2026.** Esta fecha de consulta se aplica a cada tarifa, límite y condición enlazada. Cálculos propios del mismo día. Importes de IA en USD, sin impuestos, por API directa estándar, sin descuentos, caché ni lotes. No hay gastos, cuentas nuevas, llamadas a modelos ni datos reales. Las cifras de uso son escenarios de prueba.

## Decisión propuesta

Mantener el registro local gratuito. Antes de vender el Coach, medir el consumo por petición y validar las condiciones de uso para datos sensibles y menores. Compararía primero Haiku 5.5 y Luna con Gemini 3.5 Flash-Lite como control. Son candidatos por precio, sin evidencia todavía de que igualen la calidad en alimentación, herramientas o español. Reservaría Sonnet para casos concretos con presupuesto disponible. **No ofrecería IA ilimitada**.

**Bloqueo previo al lanzamiento europeo.** Las [condiciones de Gemini](https://aistudio.google.com/docs/terms) exigen servicios de pago para ofrecer clientes en el EEE, Suiza y Reino Unido. También restringen aplicaciones dirigidas o susceptibles de ser usadas por menores de 18 y el asesoramiento médico. La app contempla usuarios desde 14 años y el sistema habla de medicina. Revisar elegibilidad, alcance real del Coach, textos y consentimiento antes de enviar perfiles. Una advertencia en pantalla por sí sola no resuelve esto. No se verificó la configuración de producción ni se propone activar facturación.

## Cuánto cuesta una respuesta

Entrada y salida por millón de tokens. Las cuatro columnas siguientes son USD **por petición**, no por suscripción. Última columna en peticiones normales por mes con todo el presupuesto anual prorrateado, sin fotos ni reintentos, suponiendo prudentemente 1 USD = 1 EUR para comparar, no como cotización. Para otro cambio, multiplicar el coste en dólares por los euros por dólar.

| Fuente oficial · 16/12/2026 | Entrada | Salida | Inicio 1190/400 | Normal 2463/400 | Largo 6288/1500 | Estrés 9000/1500 | Normales/mes |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Gemini 3.5 Flash-Lite](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite) | 0,30 | 2,50 | 0,001357 | 0,001739 | 0,005636 | 0,006450 | 336 |
| [Gemini 3.1 Flash-Lite](https://aistudio.google.com/docs/pricing#gemini-3.1-flash-lite) | 0,25 | 1,50 | 0,000897 | 0,001216 | 0,003822 | 0,004500 | 481 |
| [Gemini 3.8 Flash](https://aistudio.google.com/docs/pricing#gemini-3.8-flash) | 0,75 | 3,75 | 0,002393 | 0,003347 | 0,010341 | 0,012375 | 174 |
| [Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/pricing) | 0,10 | 0,50 | 0,000319 | 0,000446 | 0,001379 | 0,001650 | 1311 |
| [Claude Sonnet 5.5](https://platform.claude.com/docs/en/about-claude/pricing) | 2,00 | 10,00 | 0,006380 | 0,008926 | 0,027576 | 0,033000 | 65 |
| [GPT-6 Luna](https://developers.openai.com/api/docs/pricing) | 0,10 | 0,50 | 0,000319 | 0,000446 | 0,001379 | 0,001650 | 1311 |
| [GPT-6.1 Terra](https://developers.openai.com/api/docs/pricing) | 1,00 | 5,00 | 0,003190 | 0,004463 | 0,013788 | 0,016500 | 131 |
| [Mistral Small 4](https://docs.mistral.ai/models/mistral-small-4-0-26-03) | 0,15 | 0,60 | 0,000418 | 0,000609 | 0,001843 | 0,002250 | 960 |

Coste = (entrada × tarifa de entrada + salida facturable × tarifa de salida) / 1 000 000. Ejemplo de Gemini 3.5 Flash-Lite con los 4.500/400 iniciales de Claude, 0,002350 USD. Con la conversación sintética normal baja a 0,001739 USD. Un intercambio puede generar varias peticiones. El cobro se suma por cada una.

Haiku usa el tramo hasta 100.000 tokens de entrada. La [promoción de 3.8 Flash](https://aistudio.google.com/docs/models/gemini-3.8-flash) finaliza el 31/12/2026. Google anuncia 1,50/7,50 desde el 01/01/2027. Confirmar disponibilidad de 3.1 para proyectos nuevos antes de elegirlo. El precio publicado no garantiza acceso. El modelo por defecto del repositorio admite una sustitución mediante configuración de servidor. No conocemos el modelo efectivo desplegado.

## Medición reproducible

Base ed41f15, [cliente](../index.html) y [servidor](../supabase/functions/coach-ai/index.ts). En Chromium aislado, idioma español, intercepté srvAi en memoria antes de la red. Conté el JSON compacto UTF-8 de chatStream y geminiVision con tiktoken 0.14.0, o200k_base, en local. Es un **proxy**, no el tokenizador de Gemini, Claude o Mistral. Incluye la estructura JSON que el proveedor puede tratar de otra forma. No se midieron tokens generados ni razonamiento.

| Caso | Instrucción con perfil | Herramientas | Historial y pregunta | JSON total |
|---|---:|---:|---:|---:|
| Sin perfil, primera pregunta | 713 | 430 | 25 | 1190 |
| Perfil y un intercambio previo | 864 | 430 | 399 | 1715 |
| Perfil y tres intercambios | 864 | 430 | 1147 | 2463 |
| Tres intercambios extensos | 864 | 430 | 4972 | 6288 |

Los totales incluyen configuración y envoltorio. coachSystem() incorpora coachContext() y profileLine(), con objetivos, registros, alergias y datos variables. Perfil ficticio masculino de 175 cm, 75 kg, objetivo 73 kg, alergia al kiwi, sin otros registros. Pregunta repetida «¿Qué puedo cenar hoy después de entrenar?». Cada respuesta previa repite «Puedes preparar arroz con verduras y huevo. Ajusta la cantidad a tu apetito. » 20 veces o 95 en el caso largo. En el caso intermedio se incluyó una pareja de mensajes previos. La repetición controla longitud, no representa comportamiento humano. Conservar 4.500 y 9.000 como pruebas de sensibilidad, no como medias. 400 de salida sigue siendo una hipótesis.

El cliente toma hasta ocho mensajes recientes sin el hueco de respuesta y descarta los iniciales que no sean del usuario. El servidor permite hasta 41 contenidos, 40.000 caracteres de sistema, 60.000 combinados y hasta 20.000 de declaraciones aparte. Caracteres y tokens son unidades distintas. El chat pide 1.500 de salida y el servidor lo limita a 1.500. En visión el valor por defecto es 1.000. El cliente define COACH_TOOLS (apuntar_chequeo, crear_rutina, cambiar_objetivo). El servidor filtra sus declaraciones y separa el chat SSE de la foto JPEG con respuesta JSON estructurada.

**Fotos.** Medí 220 tokens de estructura con imagen vacía antes de validar, solo para aislar el texto y esquema. Una petición así no se acepta. El coste real depende de resolución y tokenización visual, no del tamaño Base64. Con 1.000 tokens visuales hipotéticos y 250 de salida, Gemini 3.5 costaría 0,000991 USD por foto. Revisar el [desglose de uso de Google](https://ai.google.dev/api/generate-content) para imagen, razonamiento, entrada en caché y salida. No sumar repetidamente los acumulados de streaming ni contar dos veces la caché.

### Qué añaden 30 días de actividad

Repetición local el 16/12/2026 con la misma pregunta, perfil, tres intercambios y tokenizador. Sustituí el único pesaje por 30 diarios (75 kg hoy y 0,1 kg más por día hacia atrás), 90 comidas (tres al día de 700 kcal y 40 g de proteína), 30 noches de 23:30 a 07:30 y 15 carreras de 40 minutos con esfuerzo 6 en días alternos, incluida hoy. Son datos sintéticos de prueba.

| Tokens estimados | Perfil inicial | Con 30 días | Aumento |
|---|---:|---:|---:|
| Texto tras DATOS DEL USUARIO | 217 | 553 | +336 (+154,8 %) |
| Instrucción completa, incluido el perfil | 864 | 1.200 | +336 (+38,9 %) |
| Petición completa | 2.463 | 2.799 | +336 (+13,6 %) |

Las filas son inclusivas. No se suman. coachContext() resume periodos y solo detalla hasta diez pesajes, siete noches y seis entrenos recientes. No envía las 90 comidas completas. A 400 tokens de salida, la estimación de Gemini 3.5 Flash-Lite pasa de 0,001739 a 0,001840 USD por petición. Es una comparación controlada, no una media de usuarios.

## Aptitud y tratamiento de datos

Compatibilidad documental consultada el 16/12/2026. No se verificó calidad con una clave. Español es una expectativa multilingüe salvo prueba específica. Exigir antes del cambio una batería sintética en español y los otros idiomas, una llamada válida de cada herramienta, rechazo de argumentos inválidos, una foto ambigua y una respuesta segura ante urgencias. Los demás proveedores necesitan adaptador de esquemas, eventos, imágenes y errores.

- **Google** · [3.5 Lite](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite), [3.1 Lite](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite) y [3.8 Flash](https://aistudio.google.com/docs/models/gemini-3.8-flash) admiten imagen y funciones. Hay cuota gratuita limitada en las tablas. Fuera de las excepciones regionales Google puede usar datos gratuitos para mejorar productos y prohíbe enviar información sensible. Para pago no usa el contenido para mejorar productos. En EEE, Suiza y Reino Unido se aplican las condiciones de datos de pago también a servicios gratuitos. [Control de abusos](https://aistudio.google.com/docs/usage-policies) de 55 días. No asumir borrado inmediato ni residencia europea.
- **Anthropic** · [Haiku y Sonnet](https://platform.claude.com/docs/en/about-claude/models/overview) admiten herramientas, visión y varios idiomas. [Sin entrenamiento comercial por defecto](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training). [Eliminación ordinaria de entradas y salidas de API en 30 días](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data), con excepciones por seguridad, ley y contrato. No se confirmó nivel gratuito permanente de API.
- **OpenAI** · [Luna](https://developers.openai.com/api/docs/models/gpt-6-luna) admite imágenes y funciones, sin nivel Free en su ficha. [Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) también admite imágenes y funciones. [Controles de datos](https://developers.openai.com/api/docs/guides/your-data) sin entrenamiento por defecto, registros de abuso normalmente hasta 30 días, estado de aplicación según endpoint. Usar store=false donde proceda, sin confundirlo con retención cero. No presupuestar créditos gratuitos.
- **Mistral** · [Small 4](https://docs.mistral.ai/models/mistral-small-4-0-26-03) combina imagen y funciones. No doy por garantizado el español del Coach. El [acuerdo de tratamiento](https://legal.mistral.ai/terms/data-processing-addendum) contempla entrenamiento salvo exclusión y moderación. Confirmar por escrito las condiciones del plan antes de tratar perfiles. No pude verificar plazo exacto ni cuota gratuita estable para este modelo. [Límites](https://help.mistral.ai/en/articles/698531-why-am-i-hitting-api-rate-limits-and-how-do-i-increase-them).

## ¿Se puede cambiar de proveedor sin cambiar el Coach?

**Consulta oficial del 16/12/2026 para cada enlace de este apartado.** Se examina la API integrada en una app ajena. Las edades de las cuentas personales de los asistentes no resuelven la edad del usuario final de la API. Revisión documental, sin dictamen jurídico ni acceso a acuerdos privados.

### Anthropic

- **Menores y UE.** [Política de uso, directrices adicionales](https://www.anthropic.com/legal/aup) y [guía para organizaciones que atienden a menores](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors). Contempla interacción directa con menores de 18. Exige cumplir la guía y la normativa. Identificar claramente la IA en la interfaz o al inicio de cada conversación. Incorporar controles de edad, filtrado, canales de aviso y seguimiento adaptados al riesgo. Edad mínima universal del usuario final de esta integración **no verificada**. [España figura entre las regiones admitidas](https://www.anthropic.com/supported-countries).
- **Salud.** La [política de alto riesgo](https://www.anthropic.com/legal/aup) incluye diagnóstico, triaje, interpretación de síntomas para indicar tratamiento y cambios de medicación o dosis. Exige revisión efectiva previa por una persona cualificada con capacidad para corregir y habilitación cuando proceda, además de informar del uso de IA. Mantener el Coach autónomo dentro de hábitos generales. Un mensaje de descargo no sustituye esa revisión.
- **Datos.** El [acuerdo de tratamiento, B.3](https://www.anthropic.com/legal/data-processing-addendum) no contempla categorías especiales. No dar por cubiertos el ciclo, las alergias o un resumen de salud asociado a una persona. Verificar por separado el alcance del contrato aplicable.

### OpenAI

- **Menores y UE.** El [acuerdo de servicios, restricciones y entidad contratante](https://openai.com/policies/services-agreement/) exige consentimiento del padre, madre o tutor para menores y contempla clientes del EEE. [España está admitida](https://help.openai.com/en/articles/5347006-openai-api-supported-countries-and-territories). La [guía de API para menores](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance) pide salvaguardas por edad, filtros, avisos comprensibles, seguimiento y escalado. Indica que no se deben procesar datos personales de menores de 13 años o por debajo de la edad de consentimiento digital aplicable sin implementar antes retención cero (ZDR). ZDR no sustituye el permiso ni el cumplimiento local. Elegibilidad de este proyecto para ZDR **no verificada**.
- **Salud.** Las [políticas de uso](https://openai.com/policies/usage-policies/) exigen participación adecuada de un profesional habilitado para consejo personalizado que requiera licencia. Prohíben fomentar dietas o ejercicio perjudiciales en menores. Revisar también las acciones de herramientas sobre objetivos de peso y alimentación.
- **Datos.** El [acuerdo de tratamiento, apartado 5 de datos transferidos](https://openai.com/policies/data-processing-addendum/) solo prevé información sensible introducida inesperadamente por el usuario en datos no estructurados. Insertar el perfil automáticamente en cada petición es deliberado, incluso si se convierte a texto libre.

### Mistral

- **Menores y UE.** Los [términos comerciales, restricciones, letra c](https://legal.mistral.ai/terms/commercial-terms-of-service/) excluyen datos personales de niños por debajo de 13 años o de la edad de consentimiento digital aplicable y exigen consentimiento parental o del tutor legalmente válido para menores. El [acuerdo de tratamiento](https://legal.mistral.ai/terms/data-processing-addendum/) identifica a un encargado francés y regula transferencias fuera del EEE. No encontré una exclusión general para España. Disponibilidad de cada plan concreto en España **no verificada**.
- **Salud y datos.** Su [política de uso, consejo profesional](https://legal.mistral.ai/terms/usage-policy/) exige cualificación adecuada incluso para orientación relacionada con la salud. No asumir que una advertencia o una revisión ocasional basta. Su [acuerdo, descripción del tratamiento](https://legal.mistral.ai/terms/data-processing-addendum/) tampoco contempla categorías especiales.

### Decisión para WellMaxxing AI

**Anthropic y OpenAI son los primeros candidatos para un Coach de hábitos generales.** No encontré en sus condiciones de API la prohibición general de Google para aplicaciones a las que probablemente accedan menores ni el mismo requisito territorial de servicio de pago. Esto no implica cuota gratuita ni residencia europea. Mistral también contempla a menores con condiciones, pero la amplitud de la restricción sanitaria hace más difícil encajar el Coach.

**Ninguno queda validado para sustituir directamente a Google con el perfil actual.** Antes de enviar datos reales, comprobar el contrato y el tratamiento de categorías especiales, la base aplicable y las transferencias según los artículos 6, 9 y 44 y siguientes del [RGPD publicado en el BOE](https://www.boe.es/buscar/doc.php?id=DOUE-L-2016-80807). El consentimiento de usuario por sí solo no amplía el contrato. Para un piloto, usar ejemplos ficticios. Para un modo general, retirar el resumen sensible y controlar también historial, texto libre, imágenes y herramientas. Si no se puede excluir esa información, mantener desactivado su envío hasta validar cobertura contractual y salvaguardas. El acceso desde 14 años de la app no autoriza automáticamente el Coach.

## Alcance de las cifras comerciales

Revisión de fuentes oficiales a 16/12/2026. Los enlaces de los dos apartados siguientes respaldan las tarifas estándar de Apple, Play, Stripe y Billing, los precios publicados en USD por Hevy y MacroFactor y el tipo general de IVA español. **No verificado** para WellMaxxing AI: admisión en Small Business, comisiones efectivas por país y medio de pago, IVA aplicable a cada operación, precios finales de competidores en tiendas españolas y liquidaciones reales. La paridad de divisas, el 25 % de presupuesto y los planes son supuestos propios.

## Precio al público y techo de IA

Escenario España con [IVA general del 21 %](https://sede.agenciatributaria.gob.es/static_files/Sede/Tema/IVA/IVA_reperc/Tipos_IVA_2026_26_02_2026.pdf) incluido. Neto de tienda = PVP / 1,21 × 0,85. Techo mensual = neto × 25 % / meses. Web = PVP / 1,21 − PVP × 2,2 % − 0,25 EUR por cobro, con las hipótesis de Stripe de abajo. Son márgenes antes de otros costes, devoluciones, impuestos sobre beneficios y soporte.

| PVP € / meses | Sin IVA | Neto tienda | Neto mensual | IA mensual | Neto web por cobro |
|---|---:|---:|---:|---:|---:|
| 6,99 / 1 | 5,7769 | 4,9103 | 4,9103 | 1,2276 | 5,3731 |
| 15,99 / 3 | 13,2149 | 11,2326 | 3,7442 | 0,9361 | 12,6131 |
| 39,99 / 12 | 33,0496 | 28,0921 | 2,3410 | 0,5853 | 31,9198 |
| 49,99 / 12 | 41,3140 | 35,1169 | 2,9264 | 0,7316 | 39,9643 |

El anual de 39,99 € es el peor por mes. Deja **0,5853 € al mes** para IA, unos 0,0195 € diarios en 30 días. Descuento del 52,3 % frente a doce mensualidades. Mantendría 6,99 y 15,99 y probaría **49,99 € anuales** (40,4 % de descuento) antes de fijar la tarifa. Si se conserva 39,99, usar su presupuesto para todos los planes. [Hevy Pro](https://www.hevyapp.com/) publica 2,99 USD/mes y 23,99 USD/año para entreno. [MacroFactor](https://help.macrofactorapp.com/en/articles/393-how-macrofactor-subscriptions-and-bundles-work) publica 71,99 USD/año para una app de nutrición o entreno. Comparación de alcance y moneda, sin inferir demanda ni equivalencia con precios españoles.

Los límites por defecto son 12 chats y 4 fotos el primer día, luego 40 y 15 por día y 900 peticiones globales diarias. Con Gemini 3.5, 40 normales y 15 fotos del ejemplo diarios durante 30 días rondarían 2,53 € frente al techo de 0,5853 €. Incluso 40 chats normales diarios en Haiku rondarían 0,536 € antes de fotos. Probaría internamente 5 chats normales y 2 fotos diarias en Gemini (0,32 €/mes en ese escenario). Cinco chats largos diarios ya pasarían de 0,84 € sin fotos. Para proteger el margen, presupuestar en tokens y reservar salida antes de enviar, además del límite global. La PR de medición no aplicará cortes nuevos.

## Cobro y distribución

- **Apple** · [Alta](https://developer.apple.com/programs/whats-included/) 99 USD/año o equivalente. [Suscripciones](https://developer.apple.com/app-store/subscriptions/) ordinarias con comisión del 30 % el primer año de cada suscriptor y 15 % después. [Small Business](https://developer.apple.com/app-store/small-business-program/) reduce al 15 % si se solicita y se cumplen requisitos, incluido el umbral de un millón USD de ingresos netos admisibles y cuentas vinculadas. Con 30 %, el anual de 39,99 deja solo 0,4820 €/mes para IA. [Reglas 3.1.1 y 3.1.3](https://developer.apple.com/app-store/review/guidelines/) para funciones digitales, compra integrada como vía estándar, restauración y condiciones específicas de acceso multiplataforma. No asumir permiso universal para enlazar un pago externo.
- **Google Play** · [Registro](https://support.google.com/googleplay/android-developer/answer/6112435) 25 USD una vez. [15 % en suscripciones autorrenovables](https://support.google.com/googleplay/android-developer/answer/112622). [Facturación Play](https://support.google.com/googleplay/android-developer/answer/9858738) como regla general para vender funciones digitales dentro de apps distribuidas por Play. Las alternativas regionales requieren comprobar elegibilidad, declaración, tarifas y condiciones. Una PWA empaquetada no queda exenta por ser web.
- **Web independiente** · [Stripe España](https://stripe.com/es/pricing) 1,5 % + 0,25 € por tarjeta estándar del EEE más [Billing](https://stripe.com/es/billing/pricing) al 0,7 % del volumen de facturación por uso. Otras tarjetas, conversión, disputas e impuestos automatizados pueden sumar costes. Con Stripe estándar el vendedor gestiona impuestos, facturas, consentimiento de renovación, bajas y reembolsos. Revisar [IVA de destino y ventanilla única](https://vat-one-stop-shop.ec.europa.eu/) para ventas europeas.
- **Ambas** · Empezaría por la PWA web cuando se autorice cobrar, después Play y por último iOS. Un único derecho de acceso por cuenta, verificación en servidor de eventos firmados y recibos, deduplicación, restauración y enlace de gestión al canal original para evitar dos suscripciones. Revisar reglas por territorio en la fecha de envío. Ninguna vía de cobro se activa en este estudio.

## Cómo validar antes de vender

Medir por petición al proveedor sin texto, fotos ni identificadores personales. Separar chat y visión, modelo y día, entrada, salida, razonamiento y caché. Informar cobertura de metadatos, mediana, percentil 95 y coste total por día. Comparar con facturas solo si existen y con agregados de cuentas activas. La medición anónima por sí sola no permite calcular consumo individual ni imponer presupuesto por usuario. El resto del 75 % no es beneficio garantizado. Revisar márgenes antes de cada cambio de modelo o tarifa.
