# Apps de App Store y Google Play

Las dos apps llevan dentro la misma app web (`index.html`). `nativo.js` pone lo que el navegador da y una app no: avisos, compartir, guardar archivos y el botón Atrás.

## Qué hay
- `montar.mjs`: copia la app a `www/`. `npm run sync` la mete en Android e iOS.
- `probar.mjs`: prueba `nativo.js` con un móvil simulado en Chrome.
- `android/`, `ios/`: los proyectos. Identificador: `ai.wellmaxxing.app` (no se puede cambiar después de la primera subida).
- `fichas/`: textos, capturas y respuestas para las tiendas.
- `.github/workflows/compilar-apps.yml`: compila las dos en GitHub, sin firmar. Se lanza a mano con `gh workflow run compilar-apps.yml`.

## Diferencias con la web
- Los avisos los programa el móvil: funcionan sin conexión y no pasan por Supabase. Se renuevan al abrir la app. En iPhone caben 60: si no hay sitio para todos, los que sobran y las frases van con fecha (hasta 14 días) y hay que abrir la app para renovarlos.
- iPhone: hace falta iOS 16.4 o más (antes no se puede abrir la copia de la nube).
- Los datos de la web y los de la app no se mezclan solos: se pasan iniciando sesión con la misma cuenta.
- Cada mejora de la app necesita subir una versión nueva a las tiendas.

## Falta antes de publicar
1. Cuentas de Apple y Google (Gonza).
2. Compilar: hecho en GitHub el 25-12-2026, las dos sin errores. Falta la versión firmada.
3. Firma. La clave de Android va en `android/keystore.properties` y nunca se sube al repositorio.
4. Funciones de Supabase: hecho el 25-12-2026, ya aceptan a las apps.
5. Probar en un iPhone y un Android reales: cámara, avisos, copia y botón Atrás.
6. Correo y web de soporte en las fichas.
7. Que los enlaces de retos abran la app: hace falta el dominio propio, el Team ID de Apple y la huella de la firma de Android para publicar `/.well-known/apple-app-site-association` y `/.well-known/assetlinks.json`.
