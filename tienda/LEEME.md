# Apps de App Store y Google Play

Las dos apps llevan dentro la misma app web (`index.html`). `nativo.js` pone lo que el navegador da y una app no: avisos, compartir, guardar archivos y el botón Atrás.

## Qué hay
- `montar.mjs`: copia la app a `www/`. `npm run sync` la mete en Android e iOS.
- `probar.mjs`: prueba `nativo.js` con un móvil simulado en Chrome.
- `android/`, `ios/`: los proyectos. Identificador: `ai.wellmaxxing.app` (no se puede cambiar después de la primera subida).
- `fichas/`: textos, capturas y respuestas para las tiendas.
- `compilar-github.yml`: plantilla para compilar en GitHub, sin instalar nada en el PC.

## Diferencias con la web
- Los avisos los programa el móvil: funcionan sin conexión y no pasan por Supabase. Se renuevan al abrir la app; las frases del día se programan para 14 días.
- Los datos de la web y los de la app no se mezclan solos: se pasan iniciando sesión con la misma cuenta.
- Cada mejora de la app necesita subir una versión nueva a las tiendas.

## Falta antes de publicar
1. Cuentas de Apple y Google (Gonza).
2. Compilar. Android: GitHub o Android Studio. iPhone: GitHub (macOS) o un Mac.
3. Firma. La clave de Android va en `android/keystore.properties` y nunca se sube al repositorio.
4. Desplegar en Supabase `account-delete`, `coach-ai`, `feedback-send` y `price-share`: ya aceptan en el código a las apps (`capacitor://localhost`, `https://localhost`), pero no están desplegadas.
5. Probar en un iPhone y un Android reales: cámara, avisos, copia y botón Atrás.
6. Correo y web de soporte en las fichas.
