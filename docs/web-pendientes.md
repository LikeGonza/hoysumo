# Antes de publicar o cobrar

1. Gonza confirma el dominio y el correo profesional. Cambiar la URL de la app en el generador y ejecutar `node web/build.cjs` para regenerar el QR. Revisar la política y el contacto con Claude (#100 y #101).
2. Gonza valida qué incluye cada plan, los precios con impuestos, el ahorro real y si se ofrece el trimestral. En web/planes.json cada plan de pago tiene su propio enabled. Regenerar la web después de cambiarlo. Mejor valor es una propuesta para el anual. Verificarla antes de activar pagos.
3. Vista previa local con `?precios=M,T,A#plans` sustituyendo las letras por céntimos enteros positivos. No usar datos privados en la URL. No activa pagos. Sin parámetro no se muestran importes.
4. Gonza elige proveedor de pago. Revisar antes de cobrar la privacidad con ese proveedor, impuestos, renovación, cancelación, desistimiento y reembolsos.
5. Gonza aporta las fichas de tienda cuando existan. Sustituir los botones desactivados por enlaces e insignias oficiales. Claude coordina las ocho portadas pendientes (#102).
6. Solo añadir reseñas reales cuando Gonza disponga de ellas y pueda publicarlas.
