# WellMaxxing AI · Documento de traspaso para el desarrollador (ChatGPT)

> Léelo entero antes de tocar código. Si algo no está claro, **pregunta antes de inventar**. Este documento está al día a 2026-12-09.

## 1. Roles
| Quién | Rol |
|---|---|
| **El usuario** | Dueño del producto. Decide qué se construye y su prioridad. Usa la app en su iPhone. **No es técnico**: solo copia y pega lo que le des. |
| **Claude** | Jefe de proyecto y revisor. Define tareas, revisa cada entrega y da el visto bueno antes de publicar. |
| **ChatGPT (tú)** | Desarrollo. Implementas las tareas, las pruebas y entregas un informe claro. |

Trabajamos en equipo; la revisión existe para que el producto salga bien. **Ningún cambio se da por bueno hasta que Claude lo revise.**

### Cómo hablar con el usuario
- Español, frases cortas, sin jerga. Si necesitas que haga algo, dale **un solo paso cada vez, listo para copiar y pegar** (comandos en bloques de código). No le pidas decisiones técnicas: decide tú y explícalo en una línea.
- Al terminar una tarea, entrega un **INFORME PARA CLAUDE** (formato en la sección 7) que el usuario pueda copiar tal cual y pegar a Claude.

## 2. Qué es WellMaxxing AI
App personal de salud y rendimiento, gratis, pensada para iPhone (y PC): entreno de cualquier deporte, peso, sueño, suplementos con recordatorios, comida con foto→calorías, escáner de código de barras, análisis de producto (semáforo), lista de la compra, plan de comidas, Coach de IA que responde sobre el progreso, y cuestionario inicial que calcula objetivos. **No es un producto médico**: nunca diagnostica; ante algo serio recomienda un profesional.

## 3. Restricciones (no negociables)
1. **Coste 0 €.** Nada de servicios de pago, APIs de pago ni suscripciones.
2. **iPhone primero** (Safari / pantalla de inicio), también PC.
3. **Privacidad:** datos de salud solo en el dispositivo. Sin analíticas ni trackers. No subas datos personales, claves ni URLs privadas al repositorio (es público). Solo salen datos si el usuario activa Gemini, busca productos (Open Food Facts) o consulta Open Prices.
4. **Interfaz en español**, textos claros para personas no técnicas (nada de «TDEE», «1RM», «NOVA» sin explicar).
5. **Diseño estilo iOS** y **modo claro/noche**. Usa siempre las variables CSS existentes (`--bg --card --ac --ok --warn --bad --pur --mut --tx`). Nada de colores sueltos.
6. **No romper los datos existentes.** Todo cambio de modelo exige compatibilidad hacia atrás (a través de `norm()`), y la copia de seguridad debe seguir funcionando.

## 4. Estado actual (publicado en https://likegonza.github.io/hoysumo/)
Pestañas (ids internos entre paréntesis): **Hoy** (`hoy`), **Entreno** (`entreno`), **Peso** (`cuerpo`), **Comida** (`comida`), **Coach** (`coach`), **Sueño** (`salud`). Ajustes/datos con el engranaje (`datos`). Cuestionario inicial (`onb`) para usuarios nuevos.

- **Hoy:** anillos de progreso, suplementos por franja, comida del día, agua, peso rápido, check-in diario, «Tu semana» (`weekCard`, racha), logros (`badges`), aviso de copia de seguridad (`backupCta`), guía de instalación en iPhone (`installCta`), lectura rápida (`insights`).
- **Entreno:** cualquier deporte (`SPORTS`; tipos fuerza/combate/resistencia). Fuerza con series kg×reps y «última vez»; plantillas (`S.tpl`), repetir último entreno, récords y progreso por ejercicio (`records`, `exSeries`), importar CSV de Hevy/Strong (`importWorkoutsCSV`).
- **Peso:** registro con cintura/% grasa, tarjeta «¿Cómo voy?» (`weightVerdict`), «Tu cuerpo» (`bodyCard`: IMC solo adultos, rango saludable, cintura/altura), análisis por periodos y gasto estimado (`analysisCard`, `tdeeEstimate`).
- **Comida:** tres sub-pestañas: **Registro** (foto→IA, buscar/escanear producto en Open Food Facts, manual, «Te falta hoy» `needCard`), **Compra** (`S.shop`: lista, precios por supermercado anotados por el usuario, comparador, precios de la comunidad vía Open Prices) y **Plan** (`planDays`: menú semanal escalado a las kcal objetivo; se guarda solo `S.plan={at,seed}`). Análisis de producto con semáforo, encaje con el objetivo y gramos recomendados (`assess`).
- **Coach:** chat con streaming; recibe un resumen compacto (`coachContext()`). Motores separados por función: `S.ai.vp` (fotos) y `S.ai.cp` (Coach) = `ollama` | `gemini` | `none`.
- **Sueño:** registro, hora ideal para acostarse (`bedTip`), recordatorios de suplementos y avisos de hábitos en `.ics` (`exics`, `exhabits`), gestión de suplementos.
- **Datos:** apariencia, perfil y objetivos, deportes, varias personas en el mismo móvil (`PROF/ACT/KEY`), configuración de IA, copia de seguridad (compartir a Archivos/iCloud, **cifrada con contraseña** AES-GCM, restaurar), CSV, resumen para otras IAs, compartir la app, privacidad, borrar todo.
- **PWA:** manifest + `sw.js` (red primero, caché de respaldo, solo recursos propios, caché `vitalis-v2`).
- **Tests:** `tests.html` (17 pruebas de funciones puras; no guarda nada). Ábrelo en el navegador: debe salir todo en verde.

## 5. Arquitectura
- **Repo:** `LikeGonza/hoysumo` (público), GitHub Pages desde `main`, carpeta raíz.
- **Archivos:** `index.html` (toda la app: HTML+CSS+JS, sin build ni dependencias), `sw.js`, `manifest.webmanifest`, `icon-*.png`, `barcode/` (lector local zxing-wasm 3.1.9, ver docs/escaner.md), `tests.html`, `HANDOFF.md`, `AGENTS.md`.
- **Sin frameworks, sin npm, sin build.** Decisión consciente. Si crece demasiado, **consulta antes** de modularizar y mantén que se sirva como estático.
- **Estado global `S`** en `localStorage`: `vitalis_v1` (persona principal) o `vitalis_p_<id>` (otras personas). Otras claves: `vitalis_theme`, `vitalis_profiles`, `vitalis_active`, `vitalis_bk` (fecha última copia), `vitalis_noinst`, `vitalis_prev` (copia previa a restaurar), `vitalis_corrupt_<ts>` (datos ilegibles conservados).
- **`norm(d)`** valida y normaliza TODO al cargar/restaurar/borrar (tipos, rangos, ids con `cid()`, fotos con regex estricta). Cualquier campo nuevo del modelo **debe añadirse a `norm`**.
- **Patrón de UI:** `V[nombre]()` devuelve el HTML; `render()` pinta (y llama a `afterRender()`); clics por delegación `data-act="..."` → objeto `A`; formularios de borrador con `data-p` (entreno) y `data-fp` (comida); cambios especiales con `data-act-change`; `noKeep` evita que `render()` restaure valores viejos de inputs.
- **Convenciones:** fechas `YYYY-MM-DD` locales (`today()`, `addDays()`); ids `uid()`; **escapa siempre texto de usuario con `esc()`**; gráficos SVG a mano (`lineChart`); toasts con `toast()`; `save()` devuelve bool.
- **Cuidado con TDZ:** el script es un solo bloque; `const/let` usados antes de definirse rompen toda la app (ya pasó dos veces). Tras cada cambio, recarga y mira la consola.

### Modelo de datos (resumen de `S`)
```
S = { v:1, created,
  weights:[{id,date,kg,waist?,bf?}],
  workouts:[{id,date,type:'gym'|'mma'|'cardio'(legacy),sport,name,dur,rpe,notes,
             exercises?:[{name,sets:[{kg,reps}]}], mma?:{focus,rounds}, dist?,hr?}],
  sleep:[{id,date,bed,wake,q}], checkins:[{id,date,energy?,mood?,stress?,soreness?}],
  supps:[{id,name,dose,slot,added}], suppLog:{date:{suppId:true}}, remind:{manana,tarde,noche},
  food:[{id,date,time,meal:'desayuno'|'comida'|'merienda'|'cena'|'snack',items:[{name,g,kcal,p,c,f,n100?}],photo?,src}],
  goals:{kcal,protein,carbs?,fat?}, profile:{done,sex,birthYear,height,weight,goal,pace,activity,daysWeek,sports[],sleepGoal,targetKg,name?},
  ai:{vp,cp,url,model,chatModel,gKey,gModel}, chat:[...≤40], prod:{código:{...}},
  water:{date:ml}, tpl:[{id,name,sport,exercises}], plan:{at,seed}|null,
  shop:{items:[{id,name,qty,done,code?,n100?}],store,stores[],prices:{nombre:{tienda:{p,d}}}} }
```

## 6. Entorno de la IA
- **Ollama** en el PC del usuario (Windows, ~8 GB RAM, **sin GPU**, ~5 tok/s). Modelos: `qwen2.5vl:3b` (visión), `qwen2.5:3b` (chat). Accesible desde el iPhone por **Tailscale Serve** (https, solo dentro de la red del usuario; **Funnel apagado a propósito**). La URL no está en el repo: cada dispositivo la guarda (`#ai=<url>` en el enlace la configura y limpia el hash). **No escribas esa URL en código ni commits.**
- Las peticiones a Ollama llevan `format` (JSON schema), `num_predict` y `repeat_penalty` acotados: **no los quites** (sin ellos el modelo entra en bucle y tarda minutos).
- **Gemini** (nube de Google): clave gratuita del propio usuario, guardada solo en `S.ai.gKey` y excluida de las copias. Se probó solo con respuestas simuladas.
- Las calorías por foto tienen un error típico de ±25–30 %: la UI las presenta como aproximadas y editables. Mantén ese principio.

## 7. Cómo trabajar (flujo)
1. Una **rama por tarea** (`feat/...`, `fix/...`) y **Pull Request** contra `main`. **Nunca push directo a `main`** (se publica solo a producción).
2. Commits pequeños y descriptivos.
3. Antes de entregar, pasa la lista de comprobación de abajo.
4. Entrega este **INFORME PARA CLAUDE** (el usuario lo copia y pega):
   ```
   TAREA: <nombre>
   RAMA/PR: <enlace>
   QUÉ CAMBIA Y POR QUÉ: <3-6 líneas>
   CÓMO LO PROBÉ: <pasos concretos y resultados>
   QUÉ NO PUDE PROBAR: <honesto>
   RIESGOS / DUDAS: <lista>
   ARCHIVOS TOCADOS: <lista>
   ```
5. Claude revisa y pide cambios o da el OK; el usuario decide cuándo se fusiona. Si te bloqueas, **dilo**: mejor «no pude verificar X» que asumir que funciona.

### Lista de comprobación antes de abrir un PR
- [ ] Sin errores en consola al cargar y al recorrer todas las pestañas (Hoy, Entreno, Peso, Comida→Registro/Compra/Plan, Coach, Sueño, Datos).
- [ ] `tests.html` en verde; añade pruebas si tocas `norm`, `calcPlan`, `assess` o cálculos.
- [ ] Probado a 375 px de ancho en modo claro **y** noche (sin desbordes horizontales).
- [ ] Datos antiguos siguen cargando (prueba con una copia JSON anterior) y la copia/restaurar funciona.
- [ ] Todo texto de usuario pasa por `esc()`; campos nuevos validados en `norm()`.
- [ ] Nada de datos personales, claves, URLs privadas o tokens en el código.
- [ ] Nada que cueste dinero ni dependa de un servicio de pago.
- [ ] Textos en español claro, sin faltas ni jerga.

## 8. Riesgos y deuda conocida
- **Nunca probado en un iPhone real** (cámara/escáner, `.ics`, compartir a Archivos, instalación en pantalla de inicio, Tailscale). Todo se verificó en un navegador emulando móvil.
- **Open Food Facts / Open Prices no verificados en vivo** desde el entorno de desarrollo.
- **`localStorage` ~5 MB**: las miniaturas de foto lo llenan. Pendiente migrar a IndexedDB con migración sin pérdida.
- **Sin sincronización entre dispositivos** (solo copia manual, cifrable). Cambiar de móvil = guardar copia y restaurar.
- Las «insights» y el análisis de producto son reglas simples, no IA; el plan de comidas es un menú de ejemplo con 15 recetas fijas.
- No hay precios de supermercados en tiempo real: no existe API gratuita oficial. Los precios son los que anota el usuario más los de la comunidad.
- Gemini solo probado con respuestas simuladas.

## 9. Backlog priorizado (el usuario puede reordenar)
1. **Verificación en iPhone real y correcciones.** *Primero esto.* Pide al usuario, paso a paso, que pruebe: instalar en pantalla de inicio, escáner, foto, guardar copia a Archivos, importar `.ics`.
2. **Ajustes de IA simples** para no técnicos: un único bloque «Activar IA» (Google gratis con clave / mi ordenador) y lo avanzado en «Opciones avanzadas»; avisar si se pulsa «Foto» sin IA configurada.
3. **Horas editables** en los avisos de hábitos (`exhabits`) y explicar «Racha» y «Logros».
4. **Sincronización cifrada entre móviles a coste 0 €.** Proponer opciones antes de implementar (p. ej. Cloudflare Workers + KV con cifrado de extremo a extremo; la clave nunca sale del dispositivo). Crear cuentas/servicios requiere permiso explícito del usuario.
5. **Almacenamiento robusto:** IndexedDB con migración automática y backup previo.
6. **Importar Apple Health** (export.xml: sueño, pasos, FC reposo, peso) procesado en el navegador.
7. **Informe semanal automático** con el Coach (guardado en el historial).
8. **Más recetas y plan de compra** a partir del plan; plantillas con progresión sugerida.
9. **Fotos de progreso** (cuidado con el límite de almacenamiento).
10. **Avisos push reales** (ntfy.sh o Web Push) además del Calendario.
11. **Calidad:** más tests, accesibilidad (VoiceOver, tamaños táctiles), rendimiento.

## 10. Prompt de arranque (para el usuario)
Ver `CHATGPT_PROMPT.md` en la raíz del repositorio (listo para copiar y pegar).

## Marca y compatibilidad
La marca visible es **WellMaxxing AI**. Desde el 2026-12-10 el repositorio y el enlace son `hoysumo` (antes `vitalis`; el enlace antiguo da 404). Los datos siguen a salvo porque localStorage se guarda por dominio. Conserva los identificadores de almacenamiento, cifrado, caché y calendario. El importador admite copias anteriores con el prefijo `vitalis-`. Las nuevas copias se llaman `hoysumo-AAAA-MM-DD.json`.

### Correos de acceso previstos
Nombre del remitente: **WellMaxxing AI**. Asunto para ambas plantillas: **Tu código de acceso a WellMaxxing AI**. Pendientes de configurar en Supabase.

**Confirm sign up**
```html
<h2>Bienvenido a WellMaxxing AI</h2>
<p>Vuelve a la app y escribe estos seis dígitos para confirmar tu correo:</p>
<p><strong>{{ .Token }}</strong></p>
<p>El código caduca en 10 minutos y se puede usar una sola vez.</p>
<p>Si prefieres entrar desde el navegador, <a href="{{ .ConfirmationURL }}">confirma tu correo y abre WellMaxxing AI</a>.</p>
<p>Si no has solicitado este acceso, puedes ignorar el mensaje.</p>
```

**Magic link or OTP**
```html
<h2>Entra en WellMaxxing AI</h2>
<p>Vuelve a la app y escribe estos seis dígitos para entrar en tu cuenta:</p>
<p><strong>{{ .Token }}</strong></p>
<p>El código caduca en 10 minutos y se puede usar una sola vez.</p>
<p>Si prefieres entrar desde el navegador, <a href="{{ .ConfirmationURL }}">abre WellMaxxing AI con este enlace</a>.</p>
<p>Si no has solicitado este acceso, puedes ignorar el mensaje.</p>
```

## Renombrado a WellMaxxing AI (2026-12-15)
- La app se llama ahora **WellMaxxing AI** (antes HOYsumo). Paleta: turquesa `#00E5B0` (oscuro) y `#007A5E` / `#00C49A` (claro), azul noche `#081426`, tarjetas `#142338`, blanco suave `#F5F9FA`. El logo es un corazón turquesa liso con «XX» debajo (`logo-wellmaxxing.svg`, `logo-icono.svg`).
- **No se renombró lo interno**: el repositorio y la URL de GitHub Pages siguen siendo `hoysumo`, y las claves de localStorage (`vitalis_*`, `hoysumo_*`), la caché `vitalis-v2` y `vitalisEnc` no cambian, para no romper los datos de quien ya usa la app.
- El naranja `#ff9500` se mantiene solo como color de aviso, no como acento.
- Los textos de marca deben pasar por el traductor en los 10 idiomas, como el resto.

