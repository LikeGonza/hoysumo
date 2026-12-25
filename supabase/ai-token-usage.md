# Estimar consumo por cuenta sin vincular peticiones

Solo para análisis interno autorizado. La vista `public.ai_token_daily` necesita PostgreSQL 15 o posterior. Aplicar el archivo completo `ai-token-usage.sql` únicamente tras revisión. La prueba `ai-token-usage.test.sql` usa datos ficticios y revierte los cambios en una base local desechable. La vista no expone usuarios, mensajes ni identificadores de petición.

## Cálculo para un día UTC y un tipo de petición

1. Leer las filas de la vista del día y tipo (chat o visión). Verificar `requests`, `complete_requests` y `complete_pct`. Con cero completas, el coste es desconocido. Las medianas y p95 sirven para detectar cargas largas, no para calcular totales.
2. Para cada modelo, obtener la tarifa oficial aplicable ese día, en la misma moneda por millón. Coste medio = (mean_input × tarifa de entrada + mean_billed_output × tarifa de salida) / 1 000 000. La salida ya incluye razonamiento. No volver a sumarlo. El cálculo simplificado usa entrada estándar, sin descuentos de caché, recargos por modalidad, herramientas u otros conceptos. Para tarifas diferenciadas hace falta más desglose.
3. Si hubo varios modelos, calcular una sola media por día y tipo, ponderada por peticiones completas: suma(coste medio del modelo × complete_requests) / suma(complete_requests). Si falta una tarifa o un modelo con tráfico carece de muestra, marcar la estimación como incompleta. No multiplicar el contador de la persona por cada modelo.
4. Dentro del servidor, multiplicar esa media por `ai_usage.n` de la cuenta en el mismo día y tipo. Sumar chat y visión, y después los días con cobertura. Usar unión izquierda desde ai_usage para detectar huecos. No persistir ni exportar identificadores en la vista. No hace falta unir peticiones individuales.

Ejemplo ficticio en USD. Dos modelos con 3 y 1 muestras completas y costes medios de 0,001 y 0,003 dan 0,0015 por chat. Con 4 chats y 2 fotos a 0,002 por foto, la estimación diaria es 0,010 USD. No son tarifas reales.

## Límites

- ai_hit incrementa n antes de llamar al proveedor. Puede contar errores sin coste. Una respuesta interrumpida puede tener coste parcial. Comparar la suma de n entre cuentas con requests y la cobertura completa. La vista mide solo intentos registrados. Fallos de escritura y el cambio de día UTC entre admisión y registro pueden causar diferencias.
- ai_usage elimina días anteriores a hoy UTC menos siete al registrar uso. La tabla de tokens conserva hasta 30 días con limpieza al insertar. Limitar el análisis a días coincidentes y cerrados. No reconstruir un mes por usuario a partir de días purgados.
- Es un promedio de grupo aplicado al volumen individual. No conocemos el modelo ni el tamaño real de cada petición por cuenta. No es una factura, un límite exacto ni una base para cobrar al usuario.
