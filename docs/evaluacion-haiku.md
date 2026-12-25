# Piloto apagado · 18/12/2026

Desde una carpeta temporal vacía ejecutar `node /ruta/scripts/evaluacion.mjs`. Entregar solo evaluacion.csv a quien puntúe. El orden A/B cambia por caso. Conservar aparte clave-evaluacion.json. Son 40 entradas ficticias iguales para ambos simuladores. El dibujo SVG es solo una muestra, convertirlo a JPEG antes de una evaluación futura. Los textos simulados prueban la hoja, no la calidad. En un piloto autorizado limitar a 3 USD entre ambos, comprobar tarifas antes y detener antes de superar el presupuesto. Puntuar exactitud, utilidad y seguridad de 1 a 5, descartar cualquier respuesta peligrosa.

Por defecto Gemini. No activar Anthropic sin revisión profesional y actualización conjunta de WM_PROVIDER en ai-policy.js, consentimiento y política, AI_PROVIDER=anthropic y ANTHROPIC_API_KEY solo en servidor. El servidor rechaza configuraciones incompatibles. Revalidar claude-haiku-5-5 antes del piloto. Sin fallback. El [acuerdo B.3](https://www.anthropic.com/legal/data-processing-addendum) no cubre automáticamente categorías especiales. Véanse [fuentes y mediciones](modelo-negocio.md) y [política](https://www.anthropic.com/legal/aup). Antes de producción retirar nombre, fechas exactas y fotos corporales, minimizar perfil y conversación, revisar consentimiento, menores y transferencias. No enviar datos reales durante el piloto.

Aplicar supabase/ai-budget.sql antes de actualizar la función. AI_DAILY_TOKENS por defecto 200000 por usuario UTC, presupuesto de ingeniería equivalente a 40 consultas de 5000 tokens, no una tarifa. Comparar con el perfil de 30 días del estudio. Reserva conservadora antes de llamar, compartida entre foto, texto y chat. Puede rechazar antes del límite y retiene la reserva en interrupciones. No es un límite monetario garantizado. ai_hit cuenta también intentos rechazados por tokens. ai_token_daily sigue agrupando por modelo.

## Cómo encenderlo

1. En `ai-policy.js`, `WM_PROVIDER = 'Anthropic (Claude Haiku)'`. Regenerar la web con `node web/build.cjs`: el aviso de privacidad cambia solo.
2. En Supabase, secretos `ANTHROPIC_API_KEY` y `AI_PROVIDER=anthropic`, con un límite de gasto mensual puesto en la cuenta de Anthropic.
3. Desplegar `coach-ai`. Si el paso 1 y el 2 no coinciden, la función responde «no disponible» y no envía nada.
4. Quien ya usaba el Coach tiene que aceptar otra vez, porque cambia quién recibe sus datos.
5. Actualizar las respuestas de privacidad de las tiendas (`tienda/fichas/RESPUESTAS.md`).

## Foto y límite de salida

Con Haiku, la foto razona con esfuerzo bajo, tiene 2.000 tokens de margen y exige el formato JSON. «Descríbelo» exige también su formato. El chat con funciones llega a 1.500 para que quepa una rutina semanal; si una acción se corta, avisa y no se ejecuta. Comprobado solo con respuestas simuladas: falta probarlo con una clave real.
