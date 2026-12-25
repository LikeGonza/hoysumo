# Estimación de comida por texto

Solo se envía la descripción de hasta 300 caracteres como contenido, además de la autenticación habitual de coach-ai. No se incluyen perfil, historial, fotos ni herramientas. El usuario debe evitar datos personales en el texto. Se descartan campos adicionales y alimentos inválidos. El servidor aplica ai_hit y ai_token_usage como chat. La respuesta JSON se mide antes del filtrado. El límite es de 12 alimentos y 5000 kcal por alimento en la respuesta original.

## Ajustes locales aproximados

Son decisiones de diseño sin fuente oficial, no medidas de un restaurante. Porción pequeña ×0,75, normal ×1 y grande ×1,25. Las unidades se redondean a la media unidad más cercana (mínimo 0,5) antes de calcular nutrientes. Los gramos y mililitros mantienen décimas. El ajuste manual modifica la cantidad de esa porción. La energía, sus extremos y los macros escalan desde la base, sin acumular redondeos. Mucha salsa o aceite aumenta un 15 % la energía y sus extremos para toda la comida. Se asigna el extra a grasa usando una equivalencia aproximada de 9 kcal por gramo. No se estima el tipo real de salsa. No se verifica la composición ni la ausencia de alérgenos.

Añadir pasa la estimación al borrador. Guardar comida guarda los valores centrales y permite reutilizar los alimentos desde Frecuentes. Las unidades y ml se mantienen separados de los gramos. El texto y el rango no se guardan. El 422 «estimacion» indica que no se obtuvo ningún alimento válido. El cliente no puede diferenciar texto sin comida de una respuesta del modelo descartada por validación.
