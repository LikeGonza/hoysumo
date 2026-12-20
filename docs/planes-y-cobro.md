# Planes y cobro

Diseño para revisión. Fuentes consultadas el 20 de diciembre de 2026. No se ha configurado ningún cobro, proveedor ni tabla. Hoy todo sigue gratis. Los importes, los meses y los límites visibles se definen en [planes.json](../web/planes.json) en la PR #163. Cambiar la pantalla no debe conceder ni quitar acceso.

## Qué compra cada persona

Mensual, trimestral y anual ofrecen el mismo acceso y cambian el periodo de facturación. Antes de comprar, iniciar sesión y comprobar si la cuenta ya tiene acceso. Si ya lo tiene, mostrar dónde se gestiona y evitar una segunda compra. La tienda debe confirmar el precio final, la divisa y la periodicidad antes de pagar. Si difieren del catálogo, corregir la presentación antes de ofrecer la compra.

## Registro en Supabase

Proponemos una tabla privada de suscripciones de origen y una tabla `entitlements` con **una sola fila efectiva por usuario**. La primera permite recordar dos compras simultáneas sin duplicar permisos. La segunda es lo que consulta el Coach.

| Campo en entitlements | Contenido |
| --- | --- |
| user_id | Identificador de la cuenta autenticada, clave primaria |
| plan | free, monthly, quarterly o annual |
| origin | apple, google o stripe, vacío si no hay suscripción |
| status | active, grace, canceled, expired o revoked |
| ends_at | Fin del acceso confirmado, en UTC, incluida solo la gracia reconocida |
| external_id | Referencia externa de la suscripción que aporta el acceso |
| verified_at | Última verificación con el proveedor, en UTC |

Activar RLS. Permitir a usuarios autenticados solo SELECT de su fila cuando `auth.uid() = user_id`. Revocar escritura a clientes y acceso anónimo. Exponer al cliente solo columnas necesarias mediante permisos de columna. Las referencias sensibles, incluidos tokens de compra, se conservan protegidas en el registro privado. Solo procesos de servidor verificados escriben. Probar con dos cuentas que ninguna lee o cambia datos ajenos. [RLS en Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security).

En el registro privado, la pareja origen e identificador externo es única. Vincular cada compra al usuario autenticado mediante una referencia opaca creada por el servidor. No aceptar una vinculación por correo o por un identificador de usuario enviado libremente. Excluir perfiles, medidas, conversaciones y fotos de los sistemas de pago.

## Verificar compras y renovaciones

Flujo propuesto para los tres proveedores. Verificar el origen antes de procesar. Guardar de forma duradera el identificador de evento por proveedor, responder pronto y procesar con reintentos. Un duplicado no vuelve a conceder acceso. Consultar el estado vigente, comprobar entorno, aplicación, producto y cuenta vinculada. Actualizar ambas tablas en una transacción por usuario. Un aviso atrasado no debe reactivar una compra revocada. Reconciliar periódicamente por si falta un evento.

- **Apple.** Recibir App Store Server Notifications V2. Validar el JWS de signedPayload y los datos firmados de transacción y renovación mediante la biblioteca oficial y las raíces de confianza de Apple. Verificar el entorno y el identificador de la app. Usar originalTransactionId para seguir renovaciones y cotejar el estado con la API de servidor. [Notificación firmada](https://developer.apple.com/documentation/appstoreservernotifications/signedpayload) y [biblioteca de servidor](https://developer.apple.com/videos/play/wwdc2023/10143/).
- **Google Play.** Usar Pub/Sub con entrega autenticada. Verificar firma, emisor, audiencia, caducidad e identidad de la cuenta de servicio del JWT. El mensaje RTDN solo indica que algo cambió. Consultar purchases.subscriptionsv2.get con el paquete y el token de compra antes de conceder acceso. Gestionar sustituciones de token y confirmación de compras nuevas. [Autenticación Pub/Sub](https://cloud.google.com/pubsub/docs/authenticate-push-subscriptions), [RTDN](https://developer.android.com/google/play/billing/rtdn-reference) y [consulta de suscripción](https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.subscriptionsv2/get).
- **Stripe en la web.** Verificar Stripe-Signature sobre el cuerpo original sin transformar, con el secreto del endpoint del entorno correspondiente y tolerancia temporal. Consultar la suscripción y la factura. Nunca conceder acceso por la redirección de éxito. [Webhooks y firma](https://docs.stripe.com/webhooks).

**Restaurar compras.** Con sesión iniciada, recuperar las compras de la tienda y verificarlas otra vez en servidor. En web, consultar la suscripción vinculada a la cuenta. Si pertenece a otra cuenta, bloquear el traslado y ofrecer revisión. Si se paga por dos vías, tomar el derecho vigente con fin más lejano, sin sumar días ni cuotas. Mostrar ambos cobros y cómo cancelar el sobrante. No cancelar ni reembolsar automáticamente. Si uno se revoca, recalcular con el otro.

**Cancelación e impago.** Si se cancela la renovación, mantener el periodo pagado hasta su fin. En un fallo de cobro respetar únicamente la gracia confirmada por el proveedor. Al vencer o revocarse, volver a gratis si no hay otro derecho. Conservar los registros de la app. Si la verificación falla por red, respetar el último plazo confirmado y reintentar sin ampliar fechas. Borrar la cuenta de la app no garantiza la cancelación en tienda. Informar antes del borrado y definir cómo gestionar obligaciones de conservación y compras vigentes.

## Acceso al Coach y presupuesto

Hoy `AI_PAID_ONLY` y `activePlan` están en false. En el futuro, sustituir el valor fijo en [coach-ai](../supabase/functions/coach-ai/index.ts) por la comprobación de la fila efectiva del usuario de la sesión verificada. Exigir producto válido, estado con derecho y fecha futura. Revalidar si la comprobación está desactualizada. Sin derecho y con la puerta activa, responder `plan_requerido` antes de llamar al proveedor. Si falla la consulta, devolver un error temporal, sin ofrecer comprar de nuevo. El cliente solo informa. Ni el JSON público, ni una copia restaurada, ni la configuración de IA propia autorizan el uso del servidor.

| Situación | Chat y Descríbelo juntos por día | Fotos por día |
| --- | ---: | ---: |
| Hoy, primeras 24 horas de cuenta | 12 | 4 |
| Hoy, resto de cuentas | 40 | 15 |
| Futuro gratis (acordado con Gonza el 20/12/2026) | 10 | 2 |
| Futuro de pago (acordado con Gonza el 20/12/2026) | 40 | 8 |

Los valores actuales son predeterminados del código. No hemos comprobado las variables de producción. Mantener el límite inicial más bajo mientras corresponda y explicarlo antes de comprar. Aplicar en servidor el mínimo entre límites del plan y controles operativos. Mantener el tope global diario de 900 solicitudes. El presupuesto previsto de 200 000 tokens al día por usuario suma ambos tipos en [ai-budget.sql](../supabase/ai-budget.sql). Comprobar que la migración está aplicada antes de depender de ella. Reservar antes de la llamada, ajustar con el consumo medido y probar dos peticiones simultáneas. Distinguir agotamiento de cuota y falta de plan. Cambiar de tienda no reinicia los contadores. Contrastar automáticamente la configuración de servidor con el catálogo antes de publicar. No prometer disponibilidad ilimitada.

## Antes de activar, en orden

1. Confirmar con asesoría la forma jurídica, actividad, fiscalidad e IVA. Si procede como autónomo en España, tramitar el alta censal y en Seguridad Social antes del inicio. [AEAT, modelo 036](https://sede.agenciatributaria.gob.es/Sede/censos/plazo-presentacion-modelo-306-037.html) y [Seguridad Social, trabajo autónomo](https://portal.seg-social.gob.es/wps/portal/importass/importass/Colectivos/trabajo%2Bautonomo/guia?changeLanguage=es).
2. Preparar dominio, correo de soporte, teléfono y domicilio profesional válidos. Revisar la ficha pública antes de enviarla. Apple muestra datos de contacto de comerciantes en la UE. Google exige información de contacto y dirección pública a quienes monetizan. Comprobar qué campos se publican según el tipo de cuenta. [Apple, comerciantes en la UE](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/) y [Google Play, información pública](https://support.google.com/googleplay/android-developer/answer/13634081?hl=en).
3. Abrir y verificar Apple Developer y Google Play Console cuando se vayan a distribuir las aplicaciones. Configurar Stripe solo para la venta web prevista. Completar contratos de pago, cuenta bancaria y formularios fiscales que solicite cada canal.
4. Aprobar límites, productos, divisas y territorios. Revisar con asesoría los términos sobre precio con IVA, renovación, duración, cancelación, restauración, desistimiento, reembolsos, impago y eliminación de cuenta. En privacidad, documentar finalidades, base jurídica, proveedores, transferencias, identificadores, plazos y derechos. No publicar todavía textos contractuales.
5. Implementar derechos, eventos, restauración y cuotas. Probar en entornos de prueba compras repetidas, firmas inválidas, eventos desordenados, cambio de móvil, doble pago, expiración, caída de proveedor y recuperación.
6. Verificar productos y permisos de las tiendas, conciliación y atención al cliente. Activar solo con aprobación expresa tras validar servidor, compra y restauración extremo a extremo. Preparar reversión que detenga ventas y respete derechos ya pagados.

**No verificado para este proyecto.** Situación fiscal personal, fechas exigibles, formularios concretos, admisión de las apps, reglas actuales para enlazar cobros externos por territorio, comisiones, gracia por tienda, condiciones de devolución, requisitos de dominio y redacción legal definitiva. Los nombres de tablas, reglas de conciliación y límites futuros son propuestas. No se han creado cuentas ni probado transacciones.
