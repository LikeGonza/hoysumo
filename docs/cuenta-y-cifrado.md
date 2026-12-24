# Cuenta y cifrado · versión 2

## Uso y límites

Al crear la cuenta confirmamos el correo con un código. En los accesos ordinarios se usan correo y contraseña. La app muestra la clave de recuperación al configurar la primera copia y al renovarla. Hasta pulsar «Ya la he guardado», vuelve a mostrarla al abrir la app en ese perfil. Se puede copiar o descargar. Hay que guardarla fuera del móvil, en un sitio seguro. Para recuperar una copia sin contraseña hacen falta el acceso al correo y esa clave. Sin ambas vías de apertura no podemos recuperar el contenido.

La sesión y la clave de datos siguen dentro del registro local de cuenta por perfil. Un navegador desbloqueado o código malicioso que se ejecute en el origen podría leerlas. El cifrado protege el contenido de la copia frente a quien solo tiene acceso al almacenamiento remoto. No oculta el correo, tamaño, revisiones ni fechas. Las consultas voluntarias al Coach tienen un tratamiento separado. La clave personal de IA, el historial de escaneos, el entrenamiento en curso y las fotos de progreso quedan fuera de la copia.

## Clave pendiente y renovación

Guardamos la clave pendiente con AES-GCM e IV aleatorio dentro del registro local de sesión, sin añadir claves de almacenamiento. Se cifra con la clave de datos de esa sesión. Esto evita que aparezca en claro en el registro, pero quien controla el navegador desbloqueado también tiene acceso a la clave de datos. No se envía en la copia ni se exporta. Al confirmar se elimina la entrada pendiente. Borrar el almacenamiento o la sesión también la elimina.

En Ajustes, «Crear una clave nueva» verifica la contraseña con Auth y comprueba la revisión y la clave de datos antes de cambiar únicamente la envoltura de recuperación y la revisión. La clave anterior deja de abrir la copia remota actual. No revoca copias antiguas descargadas ni puede retirar una clave que siga visible en otro dispositivo sin conexión. Si se interrumpe la conexión tras confirmar el cambio en el servidor y antes de guardarlo localmente, vuelve a entrar con tu contraseña y genera otra clave.

El reenvío espera 60 segundos en la pantalla del código. Usamos resend para registro, recover para recuperación y otp sin alta para migración. El límite efectivo entre dispositivos lo aplica Auth. El alta ofrece acceso y recuperación sin indicar si el correo ya existe.

## Formato y derivación en WebCrypto

- Normalizamos el correo con trim y toLowerCase. Codificamos en UTF-8. La contraseña se usa exactamente como se escribió. No se guarda ni se envía. Mínimo de 8 caracteres en la app. Usar una frase larga y única. Supabase recibe una credencial derivada que permite iniciar sesión y debe tratarse como secreta.
- Dos derivaciones PBKDF2-HMAC-SHA-256 independientes de 600 000 iteraciones y 256 bits, codificadas en Base64 estándar. Las sales públicas deterministas son el prefijo literal `wm/account/v2/auth/` o `wm/account/v2/wrap/` seguido del correo normalizado. El primer resultado va a Auth. El segundo solo se usa localmente. El correo debe permanecer estable. Un cambio de correo requeriría actualizar ambas derivaciones. El servidor no puede imponer la longitud original ni impedir por sí solo el uso de una contraseña débil.
- Generamos 32 bytes aleatorios para la clave de datos. Conservamos el cifrado AES-GCM de 256 bits y la envoltura existente. Cada envoltura usa PBKDF2-HMAC-SHA-256 con 310 000 iteraciones adicionales para la vía de contraseña, sal aleatoria de 16 bytes e IV aleatorio de 12 bytes. La vía de recuperación usa la misma función de envoltura con un secreto independiente de 20 caracteres aleatorios de un alfabeto de 32, sin guiones y en mayúsculas. Cada vía tiene su propia sal e IV. Solo se suben envolturas, contenido cifrado y metadatos. No se cambia el formato de exportación.
- En `vault.v=2`, `pw` envuelve la clave de datos con el secreto local y `rk` con el secreto de recuperación. El cambio de contraseña verifica primero la contraseña actual. La recuperación verifica un código enviado al correo y abre la copia con la clave de recuperación.
- Auth y Postgres no comparten una transacción. Primero añadimos la nueva envoltura como `next` conservando las anteriores. Después actualizamos la credencial de Auth y por último consolidamos `pw`. Cada escritura exige la revisión leída. Un acceso posterior con la contraseña aceptada por Auth puede completar un cambio interrumpido. Si falla antes de cambiar Auth se intenta con la antigua y si falla después con la nueva. La recuperación sigue disponible. El contenido cifrado no se reescribe al cambiar contraseña. Cambiarla no revoca copias descargadas ni borra datos locales de otros móviles.
- Para cuentas antiguas, «Antes entraba con un código» pide un código sin crear usuario. Si hay copia v1 se abre con la contraseña de cifrado anterior y se conserva la clave de recuperación. Si se ha olvidado, se usa la vía de recuperación. Sin copia previa se crea la primera con una nueva clave. Si una copia fue borrada y ya no hay envoltura en el servidor, no podemos reconstruirla desde el correo.

## Sincronización

Varios aparatos con la misma cuenta juntan sus datos solos, dato a dato, dentro de cada aparato (el servidor solo ve contenido cifrado).

- **Piezas.** `syncUnits` divide el estado en piezas con nombre: cada comida, entreno, noche, peso del día, toma de suplemento, día de hábito, ajuste. `syncBuild` lo recompone. Un campo nuevo de primer nivel se sincroniza entero sin tocar nada; si debe juntarse por partes, añadirlo a `SY_LIST`, `SY_MAP` o `SY_DEEP`.
- **Punto común.** En `hoysumo_cloud…_m` se guarda la huella de cada pieza en la última copia común y la hora de los cambios locales. Si solo cambió un lado, vale ese. Si cambiaron los dos, vale el último cambio (también entre borrar y editar). El agua se suma. Sin punto común (primer «Juntar los dos») se une todo y en los ajustes manda la nube.
- **Marcas que viajan cifradas con la copia.** `sm` (hora de los cambios de 30 días), `sv` (versión) y `sa` (versiones anteriores, para reconocer una subida cuya respuesta se perdió). Nunca entran en el estado de la app.
- **Cuándo.** Al abrir, al volver a la app, al recuperar internet y cada 10 segundos mientras se usa (cada minuto si lleva 5 sin tocarse). Primero se piden solo `iv` y `rev`; la copia entera se baja si cambió. Con un campo activo, una ventana abierta o el Coach respondiendo, se espera a la siguiente vuelta.
- **Escritura.** Cada subida exige la revisión y el `iv` conocidos. Si otro aparato se adelantó, se baja, se junta y se reintenta.
- **Pausas que siguen existiendo.** Copia borrada desde otro aparato, copia con otra clave, datos locales dañados, y copia restaurada sin querer reemplazar la nube. Un aparato vacío nunca reemplaza la nube.
- **Límites.** Dos ediciones del mismo registro no se mezclan: queda la última según el reloj de cada aparato. Las fotos de progreso, el entrenamiento en curso y el historial de escaneos no salen del aparato. Cerrar la app sin conexión retrasa la subida hasta la siguiente apertura.

El límite diario de IA no se sincroniza entre aparatos: lo cuenta el servidor por cuenta (`ai_hit`). La función `ai-quota` solo lee ese contador para la barra del Coach; hay que desplegarla aparte y, mientras no exista, la barra no aparece. Las dos funciones usan los mismos secretos de límites.

Pruebas en `tests-sync.js` (las ejecuta `tests.html`).

## Comprobaciones antes de publicar

1. Revisar la tabla existente de supabase/backups.sql, clave primaria por usuario, columna vault JSONB, revisión y políticas de acceso por auth.uid(). No requiere SQL adicional.
2. En Supabase Auth comprobar que están activos el proveedor de correo, el alta con contraseña y Confirm email. Revisar que la política acepta la credencial Base64 de 44 caracteres.
3. En las plantillas Confirm signup, Magic Link y Reset password incluir el código {{ .Token }}. La app pide el código en la misma pantalla. No basta con un enlace. Confirmar entrega y límites sin contratar nada.
4. Validar en un entorno de prueba el cambio de contraseña con sesión reciente, el alta de contraseña para usuarios sin contraseña y el restablecimiento con sesión de recuperación. Si Auth exige current_password adicional u otra verificación en esos flujos, detener la publicación y adaptar el cliente antes de continuar. No desactivar protecciones para forzar el paso.
5. Con dos navegadores y cuentas de prueba, verificar la migración con y sin copia, la contraseña incorrecta, recuperación, cambio, conflicto y borrado. Revisar el texto legal antes de publicar el paso de copia voluntaria a automática. No se han modificado los ajustes del proyecto.

Referencias de implementación: [Supabase Auth](https://supabase.com/docs/guides/auth/passwords), [plantillas de correo](https://supabase.com/docs/guides/auth/auth-email-templates), [verificar código](https://supabase.com/docs/reference/javascript/auth-verifyotp), [políticas de contraseña](https://supabase.com/docs/guides/auth/password-security) y [OWASP sobre PBKDF2](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).
