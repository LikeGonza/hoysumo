# Auditoría visual de la app

Base `2efc241`. Revisión local en Chromium con datos ficticios. Alta indica que una acción resulta difícil de encontrar o entender. Media indica confusión, información cortada o una zona táctil insuficiente. Baja indica una mejora de presentación.

| Pantalla | Qué se veía | Gravedad | Resolución |
|---|---|---|---|
| Suplementos, historial | Cada nombre añadía una línea a la fila | Media | Dos etiquetas y +N. El nombre accesible conserva fecha, estado y todos los nombres marcados. |
| Entreno, registro | El acceso al historial y la tarjeta vacía repetían el mismo mensaje | Media | Se conserva el acceso y la segunda tarjeta solo aparece cuando hay entrenos. |
| Entreno, últimos registros | El deporte se repetía junto al título, los singulares fallaban y RPE no explicaba la escala | Media | Fecha aparte, singular y plural, volumen identificado y esfuerzo sobre diez. Se mantiene el borrado. |
| Entreno, deportes | El botón para editar deportes medía 43 por 44 px | Media | Mínimo de 44 por 44 px. |
| Historial, detalle y edición | Fecha técnica y un signo diminuto como única pista para volver | Media | Fecha larga local y botón Volver. |
| Comida, resumen | Activar quedaba en medio de la explicación del entrenamiento | Media | Recuadro con texto y botón diferenciados. |
| Comida, Descríbelo y foto | Al abrir el panel aparecía un contorno cuadrado pegado al contenido | Media | Separación, foco redondeado y espacio antes del aviso. |
| Plan y compra | Escribir el número, añadir supermercado y consultar precios parecían texto | Media | Botones secundarios con fondo, icono y espacio. |
| Escáner | El final de la ayuda para escribir el código no cabía | Media | Texto breve. Se mantiene el nombre accesible del campo. |
| Suplementos | Sugerir cantidad parecía otra instrucción del formulario | Media | Acción secundaria con icono y fondo. |
| Coach | Borrar conversación parecía texto suelto | Media | Botón secundario con papelera. No cambia la voz del Coach. |
| Ajustes | El total de registros flotaba entre tarjetas y podía aparecer en español | Media | Tarjeta con icono y recuento traducido. |
| Avisos | Contador separado del botón y título del formulario al mismo nivel que las etiquetas | Media | Contador junto a la acción y título destacado en la hoja. |
| Ajustes, vibración y compartir | Dos explicaciones ocupaban espacio y repetían información | Baja | Fila sin subtítulo y tarjeta de compartir con título y botón. Se completó la privacidad antes de retirar la nota. |
| Cuestionario, cuenta y legales | Leer condiciones y volver parecían enlaces sin contenedor | Media | Fondo e icono o indicador de retorno. |
| Ajustes, IA propia | Se podían confundir modelos y dirección del equipo con campos obligatorios | Alta | Una clave oculta y una prueba. Las configuraciones antiguas con dirección solo ofrecen desactivar. |
| Hoy | Muchos bloques con la misma prioridad al llenar el perfil | Baja | Resuelto por decisión de Gonza (2026-12-19). Hoy empieza con los accesos a comida y entreno. Si ya hay sesión se muestra Ver entreno. |
| Comida, Plan | Escáner, plan y compra comparten una pantalla larga | Baja | Resuelto por decisión de Gonza (2026-12-19). Orden de Plan, lista de la compra y escáner de productos. |
| Cuestionario | La comparación inicial y la proyección ocupan pantallas enteras | Baja | Resuelto por decisión de Gonza (2026-12-19). Decidido, se mantiene la comparación y la proyección en pantallas separadas. |

## Alcance y límites

- Se renderizaron por separado los pasos del cuestionario, Hoy, registro, rutina, análisis, ejercicios y marcas, Comida y sus paneles, Guiado, catálogo, platos, Plan, compra y escáner, peso, sueño, ciclo, suplementos, Coach, Ajustes con grupos desplegados, avisos y legales. Se probaron vistas vacías y con datos cuando procedía. Sesión del Coach simulada, cámara denegada y confirmación de borrado cancelada. No se hicieron peticiones a proveedores.
- Diez idiomas, 340 y 375 px y ambos temas. Se midieron el ancho de página o diálogo y los botones y resúmenes visibles. Estas mediciones no detectan por sí solas todos los solapes ni validan el contraste.
- Inspección visual a 340 px en montajes y capturas individuales. Se compararon el historial de tomas, entrenos recientes, detalle y edición de sueño, resumen de Comida, paneles de foto y descripción, escáner, Plan y compra, Coach, Ajustes, avisos, acceso legal, privacidad en la app y web, y pasos del cuestionario. En IA propia se compararon español noche y árabe claro. Se revisaron también vistas de Hoy, peso y ciclo.
- No se inspeccionó a ojo cada combinación, cada rama del cuestionario ni cada pantalla tras desplazarse hasta el final. No se verificaron el cuadro nativo de confirmación de iOS, VoiceOver, tacto, cámara, cuenta, avisos o clave reales. La comprobación de la clave utilizó una respuesta simulada. Las traducciones requieren revisión nativa, especialmente árabe, ruso, chino y noruego.
