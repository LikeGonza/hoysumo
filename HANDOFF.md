# Vitalis · Documento de traspaso para el desarrollador (ChatGPT)

> Léelo entero antes de tocar código. Si algo no está claro, **pregunta antes de inventar**.

## 1. Roles
| Quién | Rol |
|---|---|
| **El usuario** | Dueño del producto. Decide qué se construye y su prioridad. Usa la app en su iPhone. |
| **Claude** | Jefe de proyecto y revisor. Define tareas, revisa cada entrega y da el visto bueno antes de publicar. |
| **ChatGPT (tú)** | Desarrollo. Implementas las tareas, las pruebas y entregas un informe claro. |

No eres "menos" en esto: trabajamos en equipo y la revisión existe para que el producto salga bien, no para fiscalizarte. Aun así, **ningún cambio se da por bueno hasta que Claude lo revise.**

## 2. Qué es Vitalis
Una app personal de salud y rendimiento: entreno (gimnasio + MMA), peso, sueño, suplementos con recordatorios, comida con foto y calorías, y, a medio plazo, una **IA de salud** que recopile todos los datos, detecte patrones y analice a corto, medio y largo plazo.

**Visión final:** un sistema sofisticado que entienda la salud del usuario a partir de todos los datos que él le dé, vea estancamientos y tendencias, estime cosas (calorías, gasto, recuperación) y le ayude a mejorar. **No es un producto médico**: nunca diagnostica; ante algo serio recomienda consultar a un profesional.

## 3. Restricciones (no negociables)
1. **Coste 0 €.** Nada de servicios de pago, ni APIs de pago, ni suscripciones. Todo gratis.
2. **Se usa en iPhone** (Safari / pantalla de inicio) y también en PC.
3. **Privacidad:** los datos de salud son del usuario. No subas datos personales al repositorio (es público), no pongas analíticas ni trackers, no mandes datos a terceros salvo lo explícito de abajo.
4. **Idioma de la interfaz: español.** Código y comentarios, en el idioma que prefieras, pero coherente.
5. **Diseño estilo iOS** (tipografía del sistema SF, listas agrupadas, controles segmentados, barra inferior translúcida) y **modo claro/noche** (automático + selector en Datos → Apariencia). Todo componente nuevo debe respetar ambos modos usando las variables CSS existentes (`--bg`, `--card`, `--ac`, `--ok`…). Nada de colores sueltos.
6. **No romper los datos existentes.** El usuario ya guarda datos reales. Cualquier cambio en el modelo de datos exige compatibilidad hacia atrás o migración, y que la copia de seguridad JSON siga funcionando.

## 4. Estado actual (todo funcionando y publicado)
- **Hoy:** checklist de suplementos por franjas, peso rápido, check-in diario (energía, ánimo, estrés, fatiga), resumen de comida, sueño/entreno y "lectura rápida" con reglas simples.
- **Entreno:** gimnasio (ejercicios, series kg×reps, última vez por ejercicio), MMA (enfoque, rounds), cardio; duración y RPE.
- **Cuerpo:** peso, cintura, % grasa, gráfica con media móvil de 7 días.
- **Comida:** foto → IA (Ollama) con alimentos/gramos/macros editables; búsqueda por nombre o código en Open Food Facts; entrada manual; "frecuentes"; objetivos diarios; registro por día.
- **Salud:** sueño (hora de acostarse/levantarse, calidad, regularidad) y gestión de suplementos.
- **Recordatorios:** genera un `.ics` con eventos diarios (mañana/tarde/noche) con alarma, para importar al Calendario del iPhone. UIDs fijos, así que reimportar actualiza sin duplicar.
- **Datos:** copia JSON, restaurar, CSV (peso, entrenos, sueño), "resumen para IA" (últimos 90 días), apariencia, configuración de la IA.
- **PWA:** manifest + service worker (red primero, caché de respaldo).

### Añadido después de este documento
- **Motores de IA separados** (`S.ai.vp` para fotos, `S.ai.cp` para el Coach): `ollama` (PC del usuario), `gemini` (clave gratuita del propio usuario, guardada solo en su dispositivo y excluida de la copia JSON) o `none`.
- **Coach** (pestaña nueva): chat con streaming que recibe un resumen compacto de los datos del usuario (`coachContext()`). Historial en `S.chat` (máx. 40). Con Gemini, ese resumen sale a Google: hay confirmación explícita al activarlo.
- **Escáner de códigos de barras** con `html5-qrcode.min.js` (librería de terceros incluida en el repo, Apache-2.0) + Open Food Facts; caché de productos en `S.prod`.
- **Datos** pasó a un botón de engranaje (arriba a la derecha) para hacer sitio al Coach.
- Revisión de código ya aplicada (normalización de datos con `norm()`, validaciones, service worker solo con recursos propios). Detalles en el historial de commits.
- Sin probar aún en iPhone real: cámara/escáner, Gemini (la API se probó solo con respuestas simuladas), importación del `.ics`.

## 5. Arquitectura
- **Repositorio:** `LikeGonza/vitalis` (público). Publicado con **GitHub Pages** desde la rama `main`, carpeta raíz: https://likegonza.github.io/vitalis/
- **Archivos:** `index.html` (toda la app: HTML + CSS + JS, sin build ni dependencias), `manifest.webmanifest`, `sw.js`, `icon-180/192/512.png`.
- **Sin frameworks, sin npm, sin build.** Es una decisión consciente (cero fricción, funciona offline). Si crece demasiado, se puede proponer dividir en módulos ES, pero **antes de hacerlo, consúltalo** y mantén que se sirva como estático.
- **Estado global:** variable `S`, persistida en `localStorage` bajo `vitalis_v1`. El tema, bajo `vitalis_theme`.
- **Patrón de UI:** `V[nombre]()` devuelve el HTML de cada pestaña; `render()` lo pinta; los clics se gestionan por delegación con `data-act="..."` y el objeto de acciones `A`; los formularios del borrador usan `data-p` (entreno) y `data-fp` (comida) con `setPath`. Los eventos de cambio especiales usan `data-act-change`.
- **Convenciones:** fechas `YYYY-MM-DD` en hora local (`today()`, `addDays()`); IDs con `uid()`; escapa siempre texto de usuario con `esc()`; los gráficos son SVG a mano y usan clases/variables CSS (`gt`, `gl`, `var(--ok)`).

### Modelo de datos (`S`)
```
S = {
  v: 1, created: ISO,
  weights:  [{ id, date, kg, waist?, bf? }],
  workouts: [{ id, date, type: 'gym'|'mma'|'cardio', name, dur, rpe, notes,
               exercises?: [{ name, sets: [{ kg, reps }] }],          // gym
               mma?: { focus, rounds } }],                             // mma
  sleep:    [{ id, date, bed:'HH:MM', wake:'HH:MM', q:1-5 }],          // date = día de despertar
  checkins: [{ id, date, energy?, mood?, stress?, soreness? }],        // 1-5
  supps:    [{ id, name, dose, slot: 'manana'|'tarde'|'noche' }],
  suppLog:  { 'YYYY-MM-DD': { [suppId]: true } },
  remind:   { manana:'HH:MM', tarde:'HH:MM', noche:'HH:MM' },
  food:     [{ id, date, time, meal: 'desayuno'|'comida'|'merienda'|'cena',
               items: [{ name, g, kcal, p, c, f }],
               photo?: dataURL miniatura, src: 'ia'|'off'|'manual' }],
  goals:    { kcal, protein },
  ai:       { url, model }
}
```

## 6. Entorno de la IA (importante)
- **Ollama** corre en el PC del usuario (Windows, ~8 GB de RAM, **sin GPU**: solo CPU, ~5-6 tokens/s). Modelo actual: `qwen2.5vl:3b` (visión). Un análisis de foto tarda ~20-60 s.
- La web (https) llama a Ollama a través de **Tailscale Serve** (URL https privada dentro de la red del usuario; **Funnel está desactivado a propósito**: no se expone a internet). El PC debe estar encendido y el iPhone con Tailscale activo.
- La dirección **no está en el repositorio**: la guarda cada dispositivo. Se puede configurar abriendo `https://likegonza.github.io/vitalis/#ai=<url-codificada>` (la app la guarda y limpia el hash). **No escribas esa URL en el código ni en commits.**
- Peticiones a Ollama: `POST {url}/api/chat` con `format` (JSON schema), `num_predict` y `repeat_penalty` acotados. Sin estos límites el modelo pequeño entra en bucle y tarda minutos. **No los quites.**
- Las estimaciones de calorías por foto tienen un error típico de ±25-30 %. La UI siempre las presenta como aproximadas y editables; mantén ese principio.

## 7. Cómo trabajar (flujo)
1. Trabaja en una **rama** por tarea (`feat/...`, `fix/...`) y abre **Pull Request** contra `main`. **No hagas push directo a `main`**: `main` se publica automáticamente a producción.
2. Commits pequeños y descriptivos, en español o inglés pero coherentes.
3. Cada PR debe incluir: qué cambia y por qué, cómo se probó (pasos concretos), qué **no** se pudo probar, y capturas si toca la interfaz (claro y noche, ancho de iPhone ~375 px).
4. Claude revisa el PR (corrección, compatibilidad de datos, diseño, coste 0 €, privacidad) y pide cambios o da el OK. El usuario decide cuándo se fusiona.
5. Si te bloqueas o ves un riesgo, **dilo claramente**. Es mejor "no he podido verificar X" que asumir que funciona.

### Lista de comprobación antes de abrir un PR
- [ ] Sin errores en consola; `new Function` sobre el script no falla.
- [ ] Probado en ancho móvil (375 px) en modo claro **y** noche.
- [ ] Datos antiguos de `localStorage` siguen cargando (prueba con una copia JSON anterior).
- [ ] Copia de seguridad/restaurar y exportaciones siguen funcionando.
- [ ] Nada de datos personales, claves, URLs privadas o tokens en el código.
- [ ] Nada que cueste dinero ni dependa de un servicio externo de pago.
- [ ] Textos en español, sin faltas.

## 8. Riesgos y deuda conocida (para que no te sorprendan)
- **Nunca probado en un iPhone real**: todo se verificó en un navegador emulando móvil. Cualquier comportamiento específico de Safari/iOS es una incógnita (importar `.ics`, cámara, instalación en pantalla de inicio, Tailscale).
- **Open Food Facts no se pudo verificar** desde el entorno de desarrollo (sin red). La búsqueda tiene tiempo de espera de 15 s y mensaje de error.
- **`localStorage` tiene un tope (~5 MB)**. Las miniaturas de foto lo irán llenando. Pendiente decidir migración a **IndexedDB** (con migración sin pérdida de datos).
- **Datos solo en el dispositivo**: sin sincronización móvil ↔ PC. Si el usuario borra datos de Safari, los pierde (mitigado con copia manual).
- Las **"insights"** actuales son reglas simples, no IA.
- `OLLAMA_HOST=0.0.0.0` hace que Ollama acepte conexiones de la red local. Aceptable en casa, no en redes públicas.

## 9. Backlog priorizado (propuesta de Claude; el usuario puede reordenar)
1. **Verificación en iPhone real y correcciones** (importar `.ics`, cámara, PWA, modo noche, Tailscale). *Primero esto.*
2. **Sincronización móvil ↔ PC, a coste 0 €.** Evaluar opciones y proponer antes de implementar (p. ej. servidor mínimo en el PC accesible por Tailscale con almacenamiento en archivo, o sincronización mediante archivo de copia). Debe ser cifrable/privado y no perder datos.
3. **Almacenamiento robusto:** migrar a IndexedDB con migración automática y backup previo.
4. **Importar Apple Health** (export XML → sueño, pasos, pulsaciones, peso) sin subir nada a terceros; procesar en el navegador.
5. **Panel de análisis:** tendencias a corto/medio/largo plazo (peso vs calorías vs sueño vs carga de entreno), estancamientos, regularidad, gasto energético estimado (TDEE) y objetivos calculados.
6. **IA de salud (Ollama texto):** informes periódicos y chat que use el "resumen para IA" ya existente. Salidas prudentes, sin diagnósticos, con aviso de consulta médica cuando proceda.
7. **Mejoras de entreno:** plantillas de rutina, récords personales, progresión, carga de MMA.
8. **Recordatorios:** además del Calendario, valorar `ntfy.sh` (gratis) si hace falta algo más fiable.
9. **Calidad:** tests (al menos de cálculos: medias móviles, sueño, escalado de macros), accesibilidad (VoiceOver, tamaños táctiles), rendimiento.

## 10. Prompt de arranque (para el usuario)
> Eres el desarrollador de Vitalis. Lee `HANDOFF.md` del repositorio `LikeGonza/vitalis` completo. Claude es el jefe de proyecto y revisa tus entregas. Confirma que lo has entendido resumiéndome en 10 líneas las restricciones y el flujo de trabajo, y propón un plan para la tarea 1 del backlog antes de escribir código.

## Añadido después (2.ª tanda)
- **Cuestionario inicial** (`V.onb`, `calcPlan`): perfil → kcal/proteína objetivo (Mifflin-St Jeor, menores sin déficit). Se guarda en `S.profile`.
- **Deportes** (`SPORTS`, `mySports`, campo `sport` en entrenos; `type` legacy se mantiene).
- **Análisis de producto** (`assess`, `assessHtml`): semáforo, encaje con el objetivo y gramos recomendados. Es una regla orientativa, no consejo médico.
- **Lista de la compra** (`S.shop`, `normShop`, `shopHtml`): precios anotados por el usuario por supermercado + comparador; Open Prices (comunidad) solo como referencia. No existe API gratuita oficial de precios de supermercados.
- **Pestañas** renombradas: Cuerpo→Peso (con tarjeta «¿Cómo voy?», `weightVerdict`), Salud→Sueño. Los ids internos (`cuerpo`, `salud`) no cambian.
- **Copia de seguridad**: hoja de compartir (Archivos/iCloud), aviso si pasan 14 días (`vitalis_bk`), `navigator.storage.persist()`.
- Pendiente (ver backlog): sincronización cifrada/cuentas, Apple Health, plantillas de entreno.

## Backlog de ideas (priorizado)
1. Cuentas + sincronización cifrada de extremo a extremo (backend gratis, p. ej. Cloudflare Workers + KV/D1; la clave nunca sale del dispositivo).
2. Migrar `localStorage` → IndexedDB (límite ~5 MB con fotos).
3. Plantillas de entreno y progresión (sobrecarga progresiva sugerida, récords por ejercicio, gráfica por ejercicio).
4. Recetas/plan de comidas semanal según objetivo y lista de la compra generada desde el plan.
5. Medidas corporales y fotos de progreso (comparador antes/después).
6. Importar Apple Health (export.xml: pasos, FC reposo, sueño) y Hevy/Strong (CSV).
7. Avisos push reales (Web Push o ntfy.sh) además del Calendario.
8. Informe semanal automático con el Coach (resumen guardado en el historial).
9. Modo familia: varios perfiles locales en el mismo móvil.
10. Tests automáticos de `calcPlan`, `assess`, `norm`, `weightVerdict`.
11. Rachas y logros (suplementos, entrenos, sueño regular).
12. Código de barras sin conexión (caché de productos frecuentes) y precios de la comunidad guardados.

## Añadido (3.ª tanda)
- Agua (`S.water`), resumen semanal (`weekCard`), racha (`streak`), logros derivados (`badges`, sin guardar nada), «Te falta hoy» (`needCard`).
- Rutinas de entreno (`S.tpl`), repetir último entreno, progreso por ejercicio (`exSeries`).
- Plan de comidas semanal (`RECIPES`, `planDays`; solo se guarda `S.plan={at,seed}`; las raciones se escalan a las kcal objetivo).
- «Tu cuerpo» (`bodyCard`: IMC, rango saludable, cintura/altura), hora ideal de dormir (`bedTip`).
- Varias personas en el mismo móvil: claves `vitalis_profiles`, `vitalis_active`, datos en `vitalis_p_<id>` (`PROF`, `ACT`, `KEY`); cambiar recarga la página.
- Avisos de hábitos en .ics (`exhabits`), guía de instalación en iPhone (`installCta`).
- Seguridad: `norm()` coacciona tipos y `cid()` limpia ids (las copias importadas no pueden inyectar HTML).
- Tests: abre `tests.html` (solo funciones puras; no guarda nada). Ejecútalo antes de cada PR. Añade casos ahí cuando toques `norm`, `calcPlan`, `assess`.
- Copia cifrada con contraseña (`exenc`, AES-GCM + PBKDF2 250k) e importación CSV de Hevy/Strong (`importWorkoutsCSV`).
