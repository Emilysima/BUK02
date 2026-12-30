# Plantilla de Guion y Dirección Artística — Simulador 3D Isométrico (Estándar BUK / Bukplay SST)

*Usa esta plantilla en lenguaje natural. No necesitas escribir detalles técnicos de programación ni ángulos de cámara; describe la historia, lo que dice el narrador y qué debe decidir el alumno. Todo curso creado con este documento sigue las buenas prácticas de Bukplay SST para PC y teléfono.*

---

## 1. Datos generales del curso
- **Título del curso:** [Ej. Qué hacer en caso de derrame químico en planta]
- **Duración estimada (visible al inicio):** [Ej. 6 a 7 minutos]
- **Escenario 3D (descripción general):** [Ej. Planta industrial con piso limpio, escritorio de reporte, cartelera HDS, armario EPP, kit antiderrames y estación lavaojos]
- **Estilo visual:** Paleta **Bukplay SST** (Azul Buk `#0059FF`, Azul marino `#04047F`, Celeste `#71D6FF`, Crema SST `#FDFAF8`, Blanco `#FFFFFF`), personajes sencillos sin rostro con articulación completa.
- **Regla de aprobación SCORM 1.2:** Al completar todas las etapas, aprueba con `100%` y permite retomar exactamente donde quedó.

---

## 2. Portada
- **Logotipo:** `bukplay-sst-logo-white.svg` ubicado en la parte superior del panel izquierdo azul (`#04047F` → `#0059FF`).
- **Subtítulo corto (máx. ~40 palabras por pantalla):** [Ej. Enfrenta un derrame químico paso a paso. En cada escena te indicamos qué hacer y tú tomas las decisiones.]
- **Botón principal (texto que indica acción):** `Empezar simulación`
- **Datos al pie:** Duración estimada, cantidad de etapas e indicador de audio/música.

---

## 3. Estructura por Etapas (copia este bloque para cada etapa)

### ETAPA 1: [Título corto]
- **Texto de guía (barra inferior izquierda — indica qué falta para avanzar):** [Ej. Observa cómo se inicia el derrame y escucha los riesgos.]
- **Consigna breve / Una idea por escena:** Máximo ~40 palabras visibles por pantalla.

**Escena 1.1**
- **Qué pasa en 3D:** [Descripción de la acción del personaje y la escena]
- **Voz del narrador:** "[Texto exacto que leerá la voz y saldrá en subtítulos cortos, máx. 2 líneas]"
- **Efecto de sonido (opcional):** [Ej. `efecto-derrame`]

---

### ETAPA 2 a 7: [Estructura de decisión]
- **Texto de guía:** [Ej. Haz clic en el punto indicado y elige qué hacer primero.]
- **Pregunta / Consigna de decisión:** [Ej. El químico avanza hacia el drenaje. ¿Qué haces primero?]

**Opción A (Incorrecta):** [Texto corto de acción]
- **Qué pasa en 3D si la elige (consecuencia):** [Acción en 3D que muestra por qué falla]
- **Voz que corrige:** "[Explicación breve del porqué e invitación a intentar otra vez]"

**Opción B (Correcta):** [Texto corto de acción]
- **Qué pasa en 3D si la elige:** [Acción en 3D correcta]
- **Voz de refuerzo:** "¡Muy bien! [Explicación breve]"

*Interacciones especiales disponibles:*
- **Lista de verificación / Checklist:** Marcar condiciones antes de actuar (reiniciar opciones en cada intento si falla).
- **Tocar objeto o zona en escena 3D:** Indicar claramente qué elemento tocar con `.punto-clic` y mano animada.
- **Llamada o documento de referencia (ej. HDS):** Pantalla simulada de celular o tarjeta de documento con conectores tipo nodo.

---

### ETAPA FINAL (Resumen): Para recordar
- **Tarjetas de resumen (1 punto clave por cada etapa):**
  1. **[Título corto]:** [Frase clave breve]
  2. ...
- **Interacción en PC y teléfono:** Las tarjetas muestran el resumen al frente y giran `180°` **tanto al tocar/hacer clic como al pasar el cursor** (sin depender de `hover`), revelando su escena 3D en vivo.
- **Voz de cierre:** "¡Felicidades! [Mensaje final breve]"

---

## 4. Estándar Bukplay SST: Diseño Multidispositivo (PC y Teléfono)

### Principios de pantalla y márgenes
- **Diseño pensado en teléfono horizontal (~50% de escala respecto a PC):** Todo texto, botón e indicador debe leerse sin hacer zoom y sin recortarse ni en laptop ni en celular horizontal.
- **Aviso automático en móvil vertical (`#aviso-rotar`):** Si se abre en pantalla pequeña vertical, mostrar pantalla inicial pidiendo girar a horizontal con botón `Girar a horizontal` (pantalla completa + bloqueo a `landscape` con respaldo CSS `rotate(90deg)`) y opción `Continuar así`. **Importante:** `#aviso-rotar` debe vivir **fuera de `#escenario`** (directamente en `<body>`), nunca dentro de un contenedor con `transform: scale(...)`, para que `position: fixed` cubra el 100% de la pantalla del teléfono en tamaño real (`340px`, `.aviso-rotar-icono`, `h2`, `.aviso-rotar-acciones`).
- **Preportada con indicador de carga (`#overlay-iniciar-modulo`):** En archivos HTML autocontenidos, `#btn-iniciar-modulo` inicia deshabilitado (`.cargando`) con spinner circular, texto `"Cargando experiencia..."` y barra de progreso (`#barra-carga-modulo`), tanto en escritorio como en `#escenario.es-movil`. Al completarse la carga (`window.load` con respaldo de `2.5s`), la barra llega al `100%` y se oculta, desbloqueando `"Iniciar Módulo"` con animación *pop*.
- **Control de pantalla completa en barra inferior:** Botón `Pantalla` / `Salir` junto a los controles de audio para entrar o salir cómodamente desde móvil.
- **Márgenes libres:** Respetar aire alrededor de las barras y paneles; no pegar controles ni información crítica al borde inferior ni a las esquinas.
- **Una idea por pantalla:** Mantener bloques visuales limpios y un máximo aproximado de **40 palabras visibles** por pantalla.

### Paleta Oficial Bukplay SST (Color y Contraste)
- **Azul Buk (`#0059FF`):** Fondos de portada, títulos destacados, píldoras y botones principales con texto blanco (`#FFFFFF`).
- **Azul Marino (`#04047F`):** Texto principal (`--tinta`), encabezados y fondos profundos de portada.
- **Celeste (`#71D6FF`):** Exclusivo para **destacar cifras** (porcentaje de avance, insignias, numeración de tarjetas) siempre con texto en **Azul Marino (`#04047F`)**, **nunca texto blanco**.
- **Crema SST (`#FDFAF8`):** Fondo general del escenario y contenedores suaves de guía/opciones.
- **Blanco (`#FFFFFF`):** Cajas de apoyo, tarjetas resumen, checklists, barra superior e inferior.

### Logos Oficiales Bukplay SST (SVG vectorial)
- **Portada (sobre fondo Azul Buk/Marino):** `bukplay-sst-logo-white.svg` (en `#fdf2e7` y azul `#0059FF`).
- **Encabezado del curso (sobre barra blanca `#FFFFFF`):** `bukplay-sst-logo-blue.svg` (en `#0059FF` y `#fdf2e7`), ubicado a la izquierda junto a la píldora de etapa.

### Escala Tipográfica (lienzo `1920×1080` pensado para escalar a `1280×720` y teléfono horizontal)
- **Fuente oficial:** `Nunito Sans` (pesos `400`, `500`, `600`, `700`, `800` incrustados offline en `.woff2` para SCORM/Web).
- **Títulos principales (portada / cierre / resumen de etapa):** `40px` – `56px`.
- **Subtítulos y títulos de etapa/interacción:** `25px` – `30px`.
- **Cuerpo de lectura (opciones, listas, tarjetas, subtítulos):** `18px` – `25px`.
- **Mínimo absoluto (etiquetas, *eyebrows*, botones secundarios, badges):** `15px` – `18px` (evitar textos menores a `15px` para que en teléfono horizontal se mantengan legibles).

### Botones e Interacción Sin Fallas
- **Área táctil amplia:** Botones principales y de opción con altura mínima `68px–74px` (equivalente a `~45px` táctiles en teléfono horizontal) y buena separación (`14px–20px` entre opciones y controles).
- **Sin depender de `hover`:** Toda revelación o giro de tarjeta debe funcionar también con clic/tap.
- **Claridad de estados y acciones:** Textos verbales claros (`Empezar simulación`, `Siguiente`, `Anterior`, `Entendido`), sin indicar estados únicamente por color (combinar borde, ícono o check) y manteniendo botones en posición consistente en todas las etapas.
- **Navegación guiada y aparición de botones:** Los botones para avanzar de sección o cerrar popups de retroalimentación permanecen ocultos mientras suena el audio y aparecen automáticamente al terminar la locución.
- **Cabecera y barra inferior en franjas completas (`148px` de alto c/u):** Fondo blanco `#FFFFFF` de borde a borde (`1920px`). Cabecera con logo `bukplay-sst-logo-blue.svg` clicable (`88px` de alto, regresa a portada), título, tramos bicolores tipo línea de tiempo (indicador actual `.tramo.actual .tramo-progreso` en `#BB51B7`, desbloqueables como accesos directos al completar el curso), botón `Ayuda` y contador `X de N` con el mismo estilo de píldora. Barra inferior con los controles Phosphor (`Repetir`, `Pausa`/`Seguir` que cambia entre dos líneas y triángulo congelando locución, música, cortinas, subtítulos, timers y `animation-play-state: paused`, `Velocidad`, `Subtítulos` con `CC`, `Música` con `music-notes-simple` fill/tachado para música de fondo y cortinas, `Audio` global, `Pantalla`) a la izquierda y `← Anterior` / `Siguiente →` / `Finalizar ✓` a la derecha.

---

## 5. Dirección Artística 3D, Microanimaciones y Audio

### Escena 3D (Three.js)
- **Iluminación y materiales:** `NoToneMapping`, `SRGBColorSpace`, `PCFSoftShadowMap`, `HemisphereLight` (`1.2`), `AmbientLight` (`0.85–0.90`), `DirectionalLight` (`0.9`) y materiales mate (`roughness: 1.0`, `metalness: 0.0`).
- **Personajes articulados:** Silueta minimalista sin rostro con pivotes independientes en cadera, rodillas, hombros y codos para caminata natural, poses de acción (teléfono al oído, lectura, lavaojos) e *idle* aleatorio en reposo.
- **Burbujas de reacción 3D:** Cubos azules con `?` (duda) o `!` (alerta) flotando sobre el personaje.

### Microanimaciones (Estilo Anti-Slop) e Íconos
- **Íconos de interfaz:** Únicamente **Phosphor Icons (`weight="fill"`)** en SVG limpio.
- **Popups de microanimación:** Tarjetas blancas redondeadas (`20px`) con una sola capa de sombra plana (`#1E46B0` al `12%`), paleta azul monocromática, ≥ `25%–30%` de aire alrededor de la ilustración SVG, entrada escalonada (`cubic-bezier(0.22, 1, 0.36, 1)` sin `bounce`/`linear`) y sonido ligero `whoosh`. Permanecen visibles hasta la siguiente acción o clic en `Siguiente`.

### Audio Tonal Web Audio API, Música de Fondo, Ducking y Locución
- **Notas de menú (escala mayor ascendente):** Cada botón o ítem de menú dispara su nota sinusoidal suave (`Do4` `261.63 Hz` a `Do5` `523.25 Hz`, ganancia `0.09`, ataque `0.01s`, caída `0.28s`), respetando el botón global de **Audio**.
- **Música de fondo (`AudioBufferSourceNode`) y *ducking* automático:** Reproducción en loop continuo (`loopStart` / `loopEnd`, sin pausas silenciosas) a volumen base sutil (`0.032`). No suena mientras suenan cortinas de portada/sección; al iniciar el curso arranca desde `gain = 0` con *fade-in* de `1500 ms`. Durante cualquier locución baja suavemente (`~400 ms`) a `0.008` y regresa (`~700 ms`) a `0.032` al terminar.
- **Subtítulos:** Frase corta en **1 sola línea simultánea** (`~42 caracteres` / `6–8 palabras` por idea completa, sin palabras huérfanas ni conectores/artículos colgando al final de línea, y con signos de apertura `¿`, `¡`), centrada sobre la barra inferior y sincronizada mediante tabla de **`timestamps` reales en segundos** (`subtitulos-timestamps.json`, generada por detección acústica de tramos de voz con `ffmpeg silencedetect` para respetar pausas y silencios iniciales/finales; fallback `currentTime / duration`). Tamaño responsivo: **`28px`** en escritorio y **`38px`** en vista móvil (`#escenario.es-movil`). El curso debe entenderse completamente incluso sin sonido.

---

## 5B. Componentes Animados BUK (Ruta, Portadas de Sección, Transición y Sobreimpreso-1)

### 1. Ruta del curso (`¿Dónde te encuentras hoy?`)
- **Área completa entre barras:** Ocupa el `100%` del espacio entre cabecera y menú inferior (`1920 × 784px`).
- **Estructura y colores:** Fondo izquierdo Crema SST (`#FDFAF8`) con 3 capas superpuestas redondeadas a la izquierda (`border-top-left-radius` y `border-bottom-left-radius` de `56px`): Celeste (`#71D6FF`), Azul Buk (`#0059FF`) y Azul marino (`#04047F`), entrando escalonadas desde la derecha (`1.05s–1.25s`, `cubic-bezier(0.16, 1, 0.3, 1)`).
- **Elementos decorativos:** 4 chevrones redondeados al borde derecho entrando en cascada (`0.72s–1.20s`), alternando azul sólido `#0059FF` detrás y degradado translúcido con borde fino delante.
- **Lista de módulos e íconos Phosphor (`fill`):** Píldora superior contorneada con la norma (`NOM-...`), lista numerada `1..N` en celeste `#71D6FF` y texto blanco. El módulo ya cursado lleva `check-circle`; los pendientes llevan `lock`; el módulo actual se resalta suavemente con píldora `#0059FF` (`scaleX(0 → 1)` en `0.85s`) y al terminar el audio aparece el ícono `map-pin` con *fade-in* (`0.55s`) seguido de rebote elástico suave en loop (`2.2s infinite`).

### 2. Portada de sección (previa a cada sección `1..N`)
- **Composición:** Fondo sólido Azul Buk (`#0059FF`) ocupando el área entre barras (`1920 × 784px`), adaptado sin deformación.
- **Jerarquía tipográfica:** Píldora contorneada blanca `Sección X` (`38px`, borde `3px`), título grande blanco (`104px`, o `88px` si supera 26 caracteres) y flecha blanca Phosphor `arrow-right` (`96×96px`) en la esquina inferior izquierda.
- **Decoración derecha:** 5 rombos isométricos redondeados (`scale(1.22, 0.70) rotate(45)`, `rx="46"`) dispuestos en arco diagonal, alternando Celeste (`#71D6FF`) y Azul cobalto (`#0240C8`) con entrada escalonada desde la derecha.
- **Ritmo y transición:** Permanece en pantalla **`3.6s`** (sin locución ni subtítulos) y dispara la transición de cortina (`1.05s`) realizando el cambio limpio de contenido a los `580ms`.

### 3. Animación de transición (Cortina de 3 bandas)
- **Mecánica:** 3 bandas horizontales superpuestas (`#0059FF`, `#04047F` y `#FDFAF8`) con esquinas superiores redondeadas (`48px–52px`) que suben de abajo hacia arriba (`translateY(105%) → 0% → -110%` en `0.92s`, `cubic-bezier(0.22, 1, 0.36, 1)`) pasando **por detrás** de la cabecera (`z-index: 38`) y el menú inferior (`z-index: 36`) para revelar la nueva escena a mitad del recorrido (`420ms`).

### 4. Sobreimpreso-1 (Estilo estándar sobre fotos/secuencias a lienzo completo)
- **Contenedor (`sobreimpreso-1`):** Rectángulo Crema SST (`#FDFAF8`) de `108px` de alto, `padding: 14px 44px 14px 14px`, `gap: 24px` y **`border-radius: 36px`** (esquinas suavemente redondeadas, **no** píldora `999px`), posicionado en la esquina inferior izquierda por encima de la línea de subtítulos (`left: 72px; bottom: 118px;`) o en la parte superior central cuando precede una pregunta de decisión.
- **Ícono y tipografía:** Cuadrado redondeado Azul Buk (`#0059FF`, `80×80px`, **`border-radius: 22px`** concéntrico con el exterior) con ícono Phosphor **Bold** blanco (`44×44px`) y texto `34px` en Azul marino (`#04047F`, `font-weight: 700`).
- **Coreografía de entrada y salida:** Nace como una barrita vertical corta (`24px`) con borde `#0059FF` (`6px`), se expande suavemente hacia la derecha revelando ícono y texto (`0.68s`, `cubic-bezier(0.22, 1, 0.36, 1)`), y al salir o ser reemplazado por otro sobreimpreso se contrae suavemente de regreso a la barrita vertical antes de desaparecer (`0.46s`).

### 5. Preguntas de Decisión y Retroalimentación (`Lista media pantalla Azul Buk`)
- **Escenario y sobreimpreso previo:** Foto de fondo a pantalla completa (`kb-s04`). Durante la locución introductoria puede mostrarse el sobreimpreso en la parte superior central (`.en-superior`) con crecimiento continuo sutil (`scale(1.12) → scale(1.28)`), y al concluir el audio entra el bloque de pregunta.
- **Bloque de pregunta y opciones ampliado (×2):** Contenedor `.s04-pregunta-wrap` (`max-width: 1580px`, `padding: 36px 48px`) entrando desde la derecha con `efecto-ui` y fuerte desaceleración final (`0.95s`, `cubic-bezier(0.06, 0.96, 0.14, 1)`). Título `48px`, opciones `36px` (`min-height: 102px`) y badges de letra `56×56px`.
- **Sonidos e interacción:** `efecto-hover` al posar el cursor sobre opciones activas; al seleccionar una opción suena `efecto-acierto` o `efecto-alerta` según corresponda, seguido de `efecto-whoosh` (`+90ms`) al desplegar la retroalimentación.
- **Capa de retroalimentación (`Lista media pantalla Azul Buk`):**
  - **Fondo:** Oscurecido y difuminado (`.s04-backdrop` + `desenfocado` en la foto).
  - **Panel lateral:** `#0059FF` entrando desde la derecha (`width: 64%`), esquinas izquierdas redondeadas (`56px`) con borde izquierdo Azul marino `#04047F` (`22px`).
  - **Estados e íconos Phosphor Bold:** Respuesta incorrecta con píldora amarilla `#FFCA05` (texto `#04047F`) e ícono de error (`x-circle` Bold); respuesta correcta con píldora verde `#01AA4F` (texto `#FFFFFF`) e ícono de éxito (`check-circle` Bold) animado (`exitoPopAnim`).
  - **Tipografía, animación escalonada y audio:** Padding interno amplio (`54px 84px 50px 84px` en `1920×1080` con `overflow-y: auto`), título `46px` (`line-height: 1.25`), divisor horizontal animado (`scaleX`), párrafo `34px` (`line-height: 1.6`, `max-width: 60ch`, `text-align: justify`), **subtítulos ocultos** durante la retroalimentación, barra de progreso de audio en cyan (`#71D6FF`, excepción al acento `#BB51B7` usado en `.tramo.actual`, `popup1` y puntos interactivos vistos), divisor y botón (`28px`, `padding: 20px 44px`, empujado abajo con `margin-top: auto; padding-top: 36px;`) deshabilitado hasta terminar el audio/lectura.
  - **Reintento en opciones erradas:** Al cerrar una retroalimentación incorrecta con `Intentar otra vez`, la opción elegida queda marcada en gris desaturado y deshabilitada (`.opcion-incorrecta-usada`).

---

## 6. Compilación, Optimización de Peso y Entrega
- **Regla obligatoria de compresión (sin pérdida visible/audible):**
  - **Imágenes/fotografías:** Redimensionar a un máximo de `1920px` de ancho (`scale='min(1920,iw)':-2`) y comprimir en **WebP (`libwebp`, calidad `78`, `compression_level 6`)** antes de incrustarlas.
  - **Audios de locución (voz):** Comprimir en **MP3 Mono (`-ac 1 -ar 44100 -b:a 48k`)** (nitidez total de voz con menos de la mitad de peso).
  - **Música / *logo reveals*:** Comprimir en **MP3 Estéreo (`-ar 44100 -b:a 80k`)**.
- **Archivo autónomo:** Compilar con el script correspondiente incrustando tipografía `Nunito Sans`, CSS, JS/Three.js, logos SVG en vector, fotos WebP y audios MP3 en Base64 para operar offline.
- **SCORM 1.2 (`.zip`):** Solo `imsmanifest.xml` e `index.html` en la raíz, guardando `lesson_location`, `session_time`, reportando `completed` con calificación `100` al finalizar, y **bloqueando siempre los indicadores `.tramo`** hasta completar el recorrido (`recorridoCompletado`).
- **Antes de publicar (lista de verificación):** Recorrer completo en PC y teléfono sin hacer zoom ni cortes, probar fallo y reintento (respuestas sin marcar), cerrar a mitad y retomar donde quedó, y validar en SCORM Cloud.

---

## 7. Catálogo Oficial de Etiquetas para Guiones (Modo Template)

Cuando el cliente entregue un guion nuevo (de cualquier tema), puedes marcar cada bloque con estas etiquetas entre paréntesis (o por colores) para que se construya con la misma interfaz, animaciones y controles BUK:

### Inicio y estructura
- **`(anteportada)`**: Capa azul oscuro traslúcida con botón central **`Iniciar Módulo`**; mantiene pausadas las animaciones y el audio de la portada hasta que el usuario hace clic.
- **`(portada)`**: Pantalla principal con logo Bukplay SST, etiqueta, título, botón **`Comenzar`** (manito `2×` aparece al terminar el audio), datos del módulo y tarjetas inclinadas a la derecha.
- **`(ruta)`**: Pantalla *"¿Dónde te encuentras hoy?"* con lista numerada de módulos, íconos Phosphor (`check-circle`, `lock`, `map-pin` animado) y enlace directo al módulo actual desde su título (sin manito encima; la manito queda en `Siguiente`).
- **`(portada de sección)`**: Placa azul Buk con rombos decorativos con flotación sutil (`psFlotarRombo`) y flecha + transición de 3 bandas horizontales.

### Bloques de contenido e interacción
- **`(idea fuerza)`**: Cápsula blanca (`sobreimpreso-1`) con ícono azul que se expande y contrae sincronizada con la locución (derecha, centro o superior).
- **`(botón continuar escena)`**: Botón grande azul a la derecha (`2×`) con manito (`2×`) que aparece al finalizar el audio de la escena.
- **`(puntos interactivos)`**: Botones cuadrados azules con doble onda de destello sobre una fotografía (cambian a estado visto en `#BB51B7` al revisarse).
- **`(popup 1)`**: Ventana horizontal sobre fondo desenfocado con recorte de foto arriba (`430px` de alto), barra de progreso del audio en `#BB51B7` y botón de continuar (subtítulos siempre por encima).
- **`(ventana logro inspección)`**: Tarjeta blanca central con los íconos completados arriba al terminar los puntos; si el usuario revisa un punto mientras suena su audio, el audio se pausa y se reanuda donde quedó al cerrar.
- **`(tarjetas reversibles expansibles)`** *(estilo Ruta 1)*: Tarjetas sobre cielo animado que entran escalonadas con manito en el primer botón (`Toca para ver criterios`, altura igual a `Siguiente`). Al hacer clic, la cara azul gira 3D a cara blanca del mismo tamaño y luego se expande suavemente con `efecto-whoosh` llenando el área útil (sin scroll), mostrando criterios con íconos; al cerrar, el contenido se desvanece, la tarjeta regresa a su tamaño original y gira de vuelta con sonido de *flip*, marcando el botón como revisado en `#BB51B7`. El botón `Ir al checkpoint` (misma altura que `Siguiente`, con `map-pin` animado) se activa al revisar todas las tarjetas y muestra la manito.
- **`(ventana carrusel de bloques)`** *(estilo Ruta 3)*: Bloques base con ícono y título grande que abren un modal fijo (sin re-animar el contenedor externo al cambiar de tarjeta). Cada ítem se anima por dentro (ícono grande a la izquierda y texto justificado en peso regular a la derecha), navegado con botones circulares sin texto Anterior/Siguiente, indicador de puntos (`#BB51B7` activo / gris inactivo), sonido `whoosh` al cambiar, manito inicial sobre `Siguiente` y botón `Cerrar` al completar todos los ítems.

### Evaluaciones y preguntas (animación en 3 etapas sincronizada con audio)
- **`(fórmula interactiva)`**: Caja animada al centro que se desplaza arriba a la izquierda y actualiza sus variables en vivo al elegir opciones, hasta mostrar el resultado al hacer clic.
- **`(pregunta lateral)`**: Bloque blanco a la derecha en **3 etapas**: (1) solo etiqueta superior, (2) crece hacia abajo elásticamente con la pregunta al locutarse, (3) vuelve a crecer al terminar la pregunta para mostrar las opciones.
- **`(caja de resultado)`**: Contenedor con borde según nivel/rango, cálculo realizado, acción obligatoria y botones de recalcular o avanzar.
- **`(pregunta central)`**: Bloque blanco centrado con la misma animación en **3 etapas** y desaturación de respuestas incorrectas ya probadas.
- **`(checkpoint con tarjetas inferiores)`** *(estilo Checkpoints)*: Sobre fondo azul animado, el contenedor de pregunta permanece pegado al menú superior con ícono `map-pin-simple-area` y onda expansiva en loop; las opciones aparecen como tarjetas en la parte inferior con peso tipográfico ligero, línea decorativa estática `#BB51B7` en la base (sin hueco inferior al elevarse) y letra identificadora (`A`, `B`, `C`) con aumento elástico en *hover*.
- **`(retroalimentación lateral)`**: Panel azul Buk entrando desde la derecha (`Lista media pantalla`) sobre fondo desenfocado, con píldora verde/amarilla, línea de tiempo del audio, subtítulos ocultos y botón grande (`38px`).

### Cierre
- **`(cierre con insignia)`**: Confeti de marca, `(idea fuerza)` inicial y escudo/medalla central que se desplaza a la derecha (al cargar esta diapositiva se reporta `completed` + `100` en SCORM).
- **`(pila de documentos)`**: Carrusel en pila que arma las tarjetas progresivamente una por una al ritmo del audio (sin botón "Abrir", título centrado verticalmente con `margin: auto 0`); al terminar aparecen suavemente las flechas y la manito al 50% (`96×96px`, la cual desaparece al hacer clic en los botones).

### Interfaz fija (siempre presente)
- **Cabecera:** Logo (regresa a portada), título, indicadores `.tramo` con línea de tiempo, botón `Ayuda` y contador `X de Y`.
- **Barra inferior:** `Repetir`, `Pausa`, `Velocidad`, `Subtítulos`, `Audio/Silencio`, `Pantalla`, `Anterior` y `Siguiente` (que cambia a **`Salir del curso`** en el cierre para cerrar ventana y finalizar SCORM).

---

## 8. Flujo de Revisión Web, GitHub y Exportación SCORM

1. **Durante el desarrollo y revisión:**
   - Los indicadores de avance `.tramo` en la cabecera se mantienen **desbloqueados** para navegar libremente entre secciones y revisar cada cambio en vista previa local (`localhost:4173`) o web.
2. **Cuando indiques que todo está listo para publicar y entregar:**
   - **Paso 1 — Versión Web:** Se compila la versión web con los indicadores `.tramo` **desbloqueados**.
   - **Paso 2 — Subida a GitHub:** Se te pregunta **cuál es la URL/repositorio de GitHub** destino y se sube allí el `index.html` web.
   - **Paso 3 — Versión SCORM 1.2 (`.zip`):** Se **bloquean los indicadores `.tramo`** (`if (!recorridoCompletado) return;` hasta `recorridoCompletado === true`), se recompila con `scorm.js` (que busca `API` en `window`, `parent` y cadena `opener`, mantiene `cmi.core.exit = 'suspend'` mientras está incompleto, envía `session_time` cada 30s y reporta `completed` + `100` al cargar el Cierre) y se empaqueta `index.html` + `imsmanifest.xml` en el `.zip` SCORM 1.2.
   - **Paso 4 — Retorno a modo edición:** Se dejan nuevamente desbloqueados los `.tramo` en el código fuente local para futuras iteraciones.
