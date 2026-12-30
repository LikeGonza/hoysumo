# Respuestas para App Store y Google Play

Basadas en lo que hace la app hoy (25-12-2026). Si cambia qué se envía, se cambian aquí y en la política de privacidad.

## Lo básico
| | App Store | Google Play |
|---|---|---|
| Categoría | Salud y forma física | Salud y bienestar |
| Precio | Gratis, sin compras | Gratis, sin compras |
| Anuncios | No | No |
| Público | 18 años o más | 18 años o más |
| Privacidad | `https://wellmaxxing.app/privacidad` | igual |
| Soporte | `https://wellmaxxing.app/soporte` | igual |
| Borrar cuenta | Ajustes → Cuenta | `https://wellmaxxing.app/soporte#borrar` |
| Cifrado (Apple) | Solo el del propio sistema: exenta (ya marcado en el proyecto) | — |

## Datos que salen del móvil
Todo sirve para que la app funcione. Nada para publicidad ni para seguir a nadie.

| Dato | Cuándo | Apple | Google |
|---|---|---|---|
| Correo | Al crear cuenta | Correo, vinculado | Recogido, opcional |
| Identificador de cuenta | Al crear cuenta | ID de usuario, vinculado | Recogido, opcional |
| Resumen de salud y ejercicio | Al usar el Coach | Salud y Ejercicio, vinculados | Recogido, opcional |
| Fotos de comida | Al estimar un plato con IA | Fotos, vinculadas | Recogido, opcional |
| Mensajes al Coach | Al usarlo | Otro contenido, vinculado | Recogido, opcional |
| Sugerencias | Al enviarlas | Atención al cliente, sin vincular | Recogido, opcional |
| Apodo y puntos | Al entrar en el ranking | Otro contenido, vinculado | Recogido, opcional |
| Precios | Al compartirlos | Otro contenido, vinculado | Recogido, opcional |

- **Pasos:** se leen en el móvil para enseñarlos. No se guardan ni se envían: no cuentan como dato recogido.
- **Copia en la nube:** va cifrada desde el móvil y nadie más puede leerla. Google no pide declararla.
- **Fotos de progreso, ciclo y avisos:** no salen del móvil en estas apps. El Coach recibe el ciclo solo si se activa.
- **Se envía cifrado:** sí. **Se puede pedir el borrado:** sí.

## Declaración de salud de Google
Marcar: Actividad y ejercicio · Nutrición y control de peso · Seguimiento del periodo · Sueño. **Health Connect:** solo `READ_STEPS`, para enseñar los pasos del día y de la semana; hay que explicarlo en el formulario de permisos de salud. No es un producto sanitario.

## Salud de Apple (HealthKit)
Solo lectura de pasos. No se escribe nada, no se usa para publicidad ni se manda a la nube o al Coach. Al firmar hay que activar «HealthKit» en el identificador `ai.wellmaxxing.app`.

## Edad (cuestionarios)
Sin violencia, sexo, apuestas ni chat entre personas. Sí: información de salud y bienestar. El ranking enseña apodos: contarlo como contenido de usuarios.

## Nota para el revisor (en inglés)
> The app works fully without an account. To review the optional features (encrypted backup, monthly ranking, AI coach) please use the demo account provided in App Store Connect. The AI coach gives general wellness guidance, shows a medical disclaimer, and does not diagnose or prescribe. Steps are read from HealthKit (read only) and shown on the Today screen; they are never stored or sent. Health data is never used for advertising.

Falta crear la cuenta de demostración.

## Antes de enviar
1. **Coach:** con el servicio gratuito de Google, los datos pueden usarse para mejorar sus productos. Apple no deja usar así datos de salud y en Google contaría como «compartir». Hay que lanzar con un servicio de pago (Haiku) o con el Coach apagado. Las tablas de arriba suponen el de pago.
2. Las fichas no hablan del Coach a propósito. Se añade cuando esté decidido.
3. Correo de contacto: pendiente.

## Fichas y capturas
`node generar.mjs carpeta` crea, por idioma, `textos.txt`, 6 capturas de iPhone (1206×2622), 6 de iPad (2064×2752), 6 de Android (1080×1920) y el gráfico de Google (1024×500). Los textos están en `textos.json`. El icono de Google es `icono-512.png`.
