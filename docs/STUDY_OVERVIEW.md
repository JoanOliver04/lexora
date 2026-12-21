# Read model de Hoy

LEX-6.1 añade una consulta de estudio sin escrituras. LEX-6.2 conecta esa
consulta a la interfaz de Hoy en `/{locale}/app`. La composición
entrega los puertos `dailyQueue` y `todayOverview`, la identidad verificada, la
zona IANA del perfil y el `Clock` del servidor. El consumidor llama a
`getTodayOverview` con un único instante de ese reloj. No se cachea entre usuarios.

## Recuentos

Todos los recuentos se expresan en **ítems de práctica**, no conceptos. Las dos
direcciones de un mismo concepto cuentan por separado. Un concepto compartido
por varios mazos no duplica sus ítems.

La consulta reutiliza `loadDailyQueue`: mismos candidatos, filtros y cupos que
`getDailyQueue`, sin cargar dos veces la biblioteca. Solo admite mazos activos
del curso, conceptos activos del mismo curso e ítems activos y habilitados.
`deckIds: null` selecciona todos; `[]`, ninguno. Se excluyen también los enlaces
entre cursos distintos del mismo dueño que el esquema permite.

| Campo | Significado |
|---|---|
| `dueReviews` | Todos los ítems Review vencidos, incluidos los ocultos por el límite. |
| `availableReviews` | Review vencidos que todavía caben en el cupo diario. |
| `learningDue` | Learning y Relearning vencidos; los pasos futuros no están disponibles. |
| `newAvailable` | Nuevos que caben en el cupo diario restante, con estado o sin él. |
| `difficultItems` | Difíciles en todo el alcance elegible, aunque aún no venzan o queden ocultos. |
| `availableCount` | Tamaño de la cola disponible: aprendizaje vencido + Review disponible + nuevos disponibles. |
| `hiddenDueReviews` | Review vencidos excluidos por el límite. |
| `hiddenNew` | Nuevos elegibles excluidos por el cupo. |
| `nextDueAt` | Próximo vencimiento futuro entre los candidatos. |

Los cupos conservan la semántica de FASE 5: la actividad del dueño en su día
local consume los límites; el filtro de mazos no reinicia el cupo. Los límites
de Review no recortan los pasos cortos de aprendizaje. La ventana diaria es
medianoche local a medianoche siguiente, con fin exclusivo; soporta días de
23 y 25 horas. Una cola vacía con `hiddenDueReviews > 0` tiene trabajo vencido.

## Difíciles

`isDifficultItem` centraliza la clasificación. Un ítem cumple si acumula al
menos tres lapsos o si dos de sus tres últimos intentos son `again`. `hard`
no equivale a fallo. Las dos condiciones no duplican el recuento.

Las valoraciones se leen de más reciente a más antigua, por `reviewed_at` y,
en caso de empate, `id` descendente. No se aplica la ventana de duraciones a
esta historia: un último intento antiguo sigue contando. Se ignoran registros
posteriores al instante de consulta. Si ya hay tres lapsos no hace falta leer
valoraciones para clasificar ese ítem.

## Estimación temporal

La estimación describe **una pasada por la cola disponible**, sin predecir
cuántas veces volverán a aparecer pasos cortos ni incluir trabajo oculto.

- Muestra: hasta las 100 duraciones válidas más recientes del dueño, en los
  últimos 30 días de 24 horas, hasta el instante del servidor inclusive.
  Se comparte entre cursos y mazos: mide el ritmo del usuario.
- Válida: positiva, finita y no superior a una hora, igual al máximo del esquema.
  Nulos y ceros no aportan una medida de tiempo.
- Con al menos cinco muestras: mediana; para una cantidad par, media de las
  dos centrales. Una pausa larga afecta menos que en una media global.
- Con menos de cinco: respaldo fijo de 30 segundos por intento. Es una
  aproximación inicial, no una medición del usuario.
- `totalMs = availableCount × perReviewMs`. Una cola vacía da cero.

`estimate.source` distingue `history` de `fallback`, y `sampleSize` indica
cuántas observaciones válidas hay. La presentación deberá expresar el tiempo
como aproximado. No hay un porcentaje de nivel académico ni una predicción
FSRS mezclada con actividad observada.

## Lecturas y pruebas

Los adaptadores usan la sesión normal y RLS, con filtros explícitos de dueño.
Las lecturas completas están paginadas en bloques de 500 filas y los filtros
de identificadores se dividen en grupos de 100. No se confía en la respuesta
por defecto de PostgREST, limitada a 1.000 filas. Un error en cualquier página
se propaga como `StudyError`; no se entrega un recuento parcial como éxito.

La consulta combina varias lecturas; no constituye un snapshot transaccional.
Una revisión concurrente puede cambiar las cifras entre lecturas. La sesión
volverá a consultar la cola, y la escritura conserva su control de revisión.
La búsqueda de las tres últimas valoraciones puede recorrer historia antigua
en varios bloques; no se añade materialización sin una medición que la justifique.

Los tests de dominio y aplicación corren con `pnpm test`. El test contra
PostgREST real se activa con `LEXORA_DB_TESTS=1`; rechaza cualquier destino que
no sea `localhost` o `127.0.0.1` en el puerto 54321. Usa contenido sintético y
clientes autenticados normales, sin `service_role`. Borra solo los cursos que
creó esa ejecución y sus datos en cascada; los usuarios de Auth y sus perfiles
de prueba permanecen, como en los E2E de registro.

En PowerShell, con Supabase local arrancado:

```powershell
$env:LEXORA_DB_TESTS = '1'
pnpm test tests/unit/study/today-supabase.integration.test.ts
Remove-Item Env:LEXORA_DB_TESTS
```

La CI ejecuta esa prueba en su trabajo de base de datos. Incluye 1.101
conceptos/ítems/estados, 1.005 repasos del día, historia antigua detrás de más
de 1.000 registros recientes, filtros de archivo y curso, y aislamiento A/B/anon.

## Dashboard y actividad — LEX-6.2

`getTodayDashboard` coordina el read model de recuentos, las lecturas de mazos
y última sesión, y el resumen de actividad. La página obtiene la identidad,
zona e instante desde `getStudyContextForCurrentUser()`; no recibe un dueño ni
un reloj del navegador. El componente de servidor carga datos dentro de
Suspense; la navegación, la recuperación de errores y las traducciones
se mantienen en presentación. La página conserva la protección SSR y el
curso activo del shell anterior.

La vista distingue trabajo disponible, cupos agotados con trabajo oculto,
próximo vencimiento futuro y biblioteca sin ítems elegibles. La consulta fallida
no se sustituye por cifras a cero. El error muestra una acción de reintento;
un filtro inválido se recupera volviendo a todos los mazos. El límite de Review
y el de nuevos nunca se presentan como «todo terminado».

### Siete días

La actividad corresponde al **curso completo**, no al filtro de mazos, y lo
explica la interfaz. Incluye hoy y los seis días locales anteriores. La ventana
se recorre por medianoches IANA: una semana con un cambio horario puede tener
167 o 169 horas. No se calcula como siete bloques fijos de 24 horas.

- Repasos: todos los intentos confirmados del curso y periodo, incluidos pasos
  cortos y primeras introducciones. Se deduplican por ID de log.
- Nuevas practicadas: ítems distintos cuyo estado previo era `new`, por día.
- Tiempo registrado: suma de duraciones válidas presentes; un cero explícito
  es una medición. Se indica cuando faltan duraciones en parte de los intentos.
- Historial: se incluye la actividad de ítems o conceptos archivados, mientras
  sus filas sigan existiendo. Los logs posteriores al instante del servidor
  no se cuentan.

La consulta filtra el curso a través de las relaciones entre log, ítem y
concepto, sin depender de que exista una sesión asociada. Sigue paginada en
500 filas. Usa los índices ya existentes; no se añade tabla agregada ni caché.

### Último filtro

Se lee la última `study_sessions.scope` del mismo dueño y curso, por
`started_at DESC, id DESC`. La representación usada es `{ deckIds: null }`
para todos los mazos o `{ deckIds: [UUID, ...] }` para un subconjunto. El objeto
vacío legado representa todos. Los UUID se normalizan y deduplican; se admite
un máximo de 100 identificadores por filtro. Un array vacío conserva su
significado de «ninguno» y no produce un enlace de restauración.

`/app?deck=UUID` admite parámetros repetidos para restaurar el alcance. Cada
ID debe ser un mazo activo del curso; un ID ajeno, archivado o malformado
produce un mensaje recuperable, sin mostrar información del mazo. La vista
por defecto muestra todos los mazos y ofrece acceso al último filtro si sigue
disponible. Sin sesiones previas, se indica que aún no existe un filtro anterior.

Desde LEX-6.3, **Empezar sesión** navega al selector de alcance cuando hay
trabajo disponible y conserva el filtro de Hoy. En vacío, espera o límites
agotados permanece deshabilitado con una explicación de la disponibilidad.

### Verificación visual

La vista usa los tokens y controles existentes, textos ES/EN, fechas inglesas
`en-GB`, objetivos táctiles de 44 px o más y estructura semántica. La actividad
diaria es una lista textual accesible, sin depender del color.
`tests/e2e/today.spec.ts` comprueba datos reales, filtros, recuperación con
teclado, escritorio y Poco F5 emulado, tema oscuro y texto ampliado al 200 %.
También guarda capturas con contenido sintético en `test-results/` (ignorado).
Los tests de presentación comprueban límites, espera, respaldo de estimación
y reintento; la navegación real se verifica en Playwright.

## Alcance y creación de sesión — LEX-6.3

`/{locale}/app/study` ofrece todos los mazos activos o un subconjunto del
curso activo. El selector acepta el filtro de Hoy; elegir una casilla cambia
al modo de subconjunto. Se exige al menos un UUID válido, con máximo 100,
normalización y deduplicación. Un mazo ajeno, de otro curso o archivado recibe
el mismo error recuperable, sin revelar información del recurso.

La disponibilidad previa corresponde al curso completo y la UI lo aclara.
`createStudySession` valida los mazos y recalcula la cola elegida con
`getDailyQueue` antes de insertar. Una cola vacía no crea una sesión; cambiar
de alcance no reinicia los cupos. Estas lecturas y el insert no constituyen
una reserva transaccional: otra revisión puede cambiar la disponibilidad,
que se vuelve a consultar al abrir la sesión.

El formulario conserva un UUID de petición generado en el servidor. Repetir
el mismo curso y alcance devuelve la sesión original; un envío concurrente
que pierde la PK relee esa fila bajo RLS. Cambiar la intención con el mismo
UUID da conflicto. Los errores conservan selección e ID; un listener nativo
evita que el reset automático de formularios de React cambie los radios
durante el commit. El estado pendiente deshabilita los controles y el envío.

La Server Action obtiene identidad verificada, curso activo, zona IANA y
`Clock` de la composición. Ignora dueño, curso y fecha aportados desde el
navegador. `StudySessionRepository` usa el cliente normal: crea únicamente
la fila `active`, con `{ deckIds }`, fecha del servidor, contadores cero y
`ended_at = null`. No guarda la cola ni escribe estados de memoria o logs.

`/{locale}/app/study/{sessionId}` autoriza por dueño antes de renderizar.
Un UUID ajeno devuelve HTTP 404 real; el streaming está limitado a la carga
del selector, no a un `loading.tsx` compartido que convertiría el 404 en 200.
La página muestra fecha, alcance y disponibilidad reconstruida desde la fila
guardada. Las sesiones no activas no se reactivan. LEX-6.3 entregó la
confirmación de preparación; LEX-6.4 añade el primer frente, descrito abajo.
No hay valoraciones ni controles de ciclo de vida en estas entregas.

Las pruebas cubren reintento, carrera, límites, selección inválida, cliente
anónimo y aislamiento entre dueños. La integración local demuestra que
memoria y logs permanecen intactos; el E2E verifica el flujo ES/EN, foco tras
error, campos falsificados ignorados, recarga sin duplicar y 404 ajeno.
Evidencia completa en [`evidence/LEX-6.3.md`](evidence/LEX-6.3.md).

## Renderer de contenido — LEX-6.4

La biblioteca y la sesión comparten `PracticeItemPrompt` y `PracticeItemAnswer`
en `library/presentation`. Componentes sin estado ni dependencias de Next.js:
reciben contenido tipado y etiquetas traducidas. Reconocimiento y recuperación
conservan su dirección guardada; un cloze conserva el enunciado y sus soluciones
ordenadas. No se deduce un marcador ni se transforma el texto de los huecos.
Todo el contenido se renderiza como texto escapado de React, no como HTML,
Markdown ejecutable, enlaces, audio o scripts. Saltos de línea y palabras largas
se conservan con ajuste de línea, también con zoom.

`practiceItemContentFrom` reutiliza la validación de dominio y acepta solo
los tres modos V1. El preview conserva su `<details>` nativo y muestra la
respuesta y, para cloze, la lista de soluciones al abrirlo. Los modos
reservados no producen un preview funcional.

`getStudySessionCard` autoriza primero la sesión con `getStudySession`,
reconstruye la cola con su curso y alcance guardados, y lee únicamente el
contenido del primer ítem disponible. No elige otro ítem al fallar una lectura.
`StudyCardRepository` consulta con RLS y filtros de dueño, curso, modo V1,
ítem activo/habilitado y concepto activo; un error de lectura o configuración
inválida se propaga a la frontera de error existente, nunca se finge una cola
vacía. Si el ítem deja de estar disponible entre lecturas, la UI ofrece recargar.

La sesión recibe una proyección explícita de modo, prompt y pista. Respuesta,
soluciones, configuración completa y metadata del ítem no pasan al renderer
ni al payload del cliente. La prueba de navegador comprueba ausencia de las
soluciones tanto en el DOM como en el HTML/RSC inicial. La pista es contenido
elegido por el usuario: no se intenta detectar si contiene una respuesta.

La consulta de elegibles filtra también `V1_PRACTICE_MODES`: un modo futuro
manualmente habilitado en la base no consume cupos ni aparece en Hoy o la sesión.
No hay estado de memoria nuevo, logs, avance de tarjeta ni mutación de la sesión
al consultar contenido. Sin trabajo disponible no hay frente; no se declara
completada una sesión por esa circunstancia. LEX-6.5 añade el revelado y la
elección local de valoración, descritos abajo. El preview no es un repaso.

Pruebas en aplicación, renderer, PostgREST local y navegador verifican los tres
modos, texto adverso, aislamiento A/B/anon, archivo/desactivación, contenido
malformado, frontend sin soluciones y lecturas sin escrituras. Evidencia en
[`evidence/LEX-6.4.md`](evidence/LEX-6.4.md). No cambian esquema ni scheduler.

## Revelado y valoraciones — LEX-6.5

`StudyCardView` muestra la instrucción de intentar recordar antes de revelar,
el prompt y la pista. No monta ni recibe respuesta, soluciones, ejemplo o
explicación del concepto en el payload inicial. Los cuatro controles y sus
descripciones son visibles, pero están deshabilitados hasta un reveal válido.

El formulario envía a `revealStudyCardAction` la sesión, el ítem, la revisión
y el instante de presentación que generó el servidor. El servidor obtiene la
identidad, la zona horaria y la hora actual del contexto verificado. Comprueba
la sesión, el alcance, la revisión y el contenido activo antes de revelar.

Desde LEX-23.16, `resolvePresentedCard` comprueba la primera tarjeta de la
cola tanto al revelar como al valorar. Si otra se ha adelantado por vencer
después de mostrar la pregunta, el servidor vuelve a consultar cuál era la
primera con ese límite de vencimiento. Solo admite un instante dentro de la
sesión, anterior al momento actual y sin otro repaso posterior en esa sesión.
Los cupos del día, el acceso y la revisión se comprueban con los datos actuales.
El repaso recién vencido queda disponible para el siguiente turno.

Durante la petición se bloquea el doble envío. Un fallo deja el frente y las
valoraciones deshabilitadas; la infraestructura tiene un mensaje de reintento
sin detalles privados. Si la cola cambió, se ofrece recargar desde servidor.
La respuesta válida usa el renderer compartido; ejemplo y explicación, si
existen, también son texto escapado. El foco se mueve al heading de respuesta;
tras error, al bloque de recuperación. No se revela información por regiones
ocultas o anuncios antes del éxito. No se interpreta HTML de ningún campo.

La elección `again/hard/good/easy` conserva los valores del dominio. Cada
botón tiene una explicación visible y referenciada por `aria-describedby`,
y `aria-pressed` señala la elección sin depender solo del color.
La elección era local en LEX-6.5; desde LEX-6.7 se envía para guardar según el
contrato descrito abajo. Cambiar de tarjeta o recargar reinicia reveal y elección,
no el repaso ya confirmado. No hay atajos globales. LEX-6.6 añade los intervalos.

Reveal es una lectura: no crea memoria, escribe logs o contadores ni avanza la
cola. Desde LEX-6.6 calcula únicamente el preview del scheduler
descrito abajo. Desde LEX-6.7 elegir un rating invoca una acción de guardado,
habilitada solo tras revelar y obtener un preview compatible. La recuperación
activa se solicita al usuario; no es una comprobación automática de si realmente
recordó la respuesta.

Pruebas de aplicación, acción y UI cubren autorizaciones, primer pendiente,
límites cambiados, sesión inactiva, pending/retry, selección local y foco. La
integración real y el E2E comprueban lecturas sin escrituras, payload inicial
sin contexto/soluciones, tres modos, texto seguro y rechazo al desactivar el
ítem antes de revelar. Evidencia en [`evidence/LEX-6.5.md`](evidence/LEX-6.5.md).

## Intervalos aproximados — LEX-6.6

Tras un reveal autorizado, la acción captura un único `Clock.now()` y llama a
`getRatingIntervalPreview` con el scheduler del contexto y `V1_SCHEDULER_CONFIG`,
los mismos utilizados por `reviewPracticeItem`/`confirmReview`. Lee memoria
del dueño e ítem; si no existe, crea un estado inicial hipotético en memoria,
sin `ensureLearningState`, insert, log o contador. Una versión incompatible
impide el cálculo y muestra un aviso; no hay migración implícita.

El payload incluye instante de cálculo, revisión (o nulo), flag de fuzz y
duración hasta el vencimiento por rating, no el snapshot de memoria completo.
La UI solo traduce y redondea esas duraciones; no calcula FSRS ni usa el reloj
del navegador. Cada cifra lleva `≈` y una explicación de que el intervalo al
guardar puede variar por otro instante, estado actualizado o fuzz.

El control «Mostrar intervalos aproximados» permite ocultarlos sin cambiar el
rating, solicitar otra lectura ni tocar configuración FSRS. Es un ajuste local
de esta tarjeta, reiniciado al recargar; no se simula una preferencia de cuenta
persistida. Solo aparece tras revelar. El guardado y avance se añaden en LEX-6.7.

El contrato real de `ts-fsrs@5.4.2` compara preview con `review` usando el mismo
estado, instante y configuración v1 con fuzz habilitado, en New, Learning,
Review y Relearning. Prueba también alta hipotética sin escrituras, versiones
incompatibles y estado original intacto. UI y E2E verifican traducción, ocultar/
mostrar y ausencia de intervalos en el frente. Evidencia en
[`evidence/LEX-6.6.md`](evidence/LEX-6.6.md).

## Guardado inmediato — LEX-6.7

El límite de servidor obtiene dueño, zona, reloj y configuración del servidor
(`saveStudyReviewRequest` desde LEX-6.8).
Al valorar se envían sesión, ítem, valoración, revisión observada, clave UUID
creada tras revelar y, cuando están disponibles, duración e instante de
presentación. `saveSessionReview` exige una sesión propia activa y valida la
tarjeta mostrada con las mismas reglas que el revelado. El reloj del servidor
determina cuándo se guarda el repaso y calcula el siguiente vencimiento.
Para memoria nueva, la revisión esperada es 1, nunca una revisión posterior
encontrada durante una carrera. El cálculo usa los puertos existentes y
`confirmReview` persiste memoria y log mediante la RPC atómica.

La clave se consulta antes de reconstruir la cola y después de detectar carreras.
Solo se reconoce un recibo del mismo ítem, sesión y rating. Así un reintento de
un repaso confirmado no crea otro log, aunque la tarjeta ya haya salido de la
cola. Un conflicto no sobrescribe memoria; la UI ofrece recargar desde servidor.

El formulario bloquea envíos repetidos tanto síncronamente como durante pending.
Mantiene tarjeta y respuesta mientras guarda; solo anuncia éxito después de la
confirmación. La revalidación actualiza el dashboard y la cola, sin avance
optimista. El recibo permanece visible al mostrar el siguiente frente o quedar
sin ítems disponibles. El foco pasa al nuevo frente o al estado de guardado.
Un error de infraestructura conserva la intención para reintentar el mismo
rating y clave, sin fingir guardado. No hay cola offline.

Pruebas de aplicación, acción, UI y Supabase local cubren autenticación, RLS,
revisiones, replay y carreras. El navegador comprueba pending, las cuatro
valoraciones, replay HTTP y persistencia al cerrar la pestaña confirmada.
Evidencia en [`evidence/LEX-6.7.md`](evidence/LEX-6.7.md).

## Recuperación de guardado — LEX-6.8

El guardado usa `POST /api/study/reviews` y un adaptador `review-request.ts` con
timeout de 15 segundos mediante `AbortController`. Se eligió un contrato HTTP
explícito para controlar la cancelación de la espera y el refresco; no se intenta
cancelar ni revertir una transacción que el servidor ya pueda haber confirmado.
El caso de uso, los filtros RLS y la RPC no cambian. El reveal continúa siendo
una Server Action de lectura, con recuperación de fallos de transporte.

El endpoint exige el Origin configurado en `NEXT_PUBLIC_SITE_URL`, no uno
derivado de Host o cabeceras reenviadas. Limita el cuerpo a 2048 bytes reales,
solo acepta el formato del formulario, rechaza campos obligatorios duplicados
y no reenvía metadatos adicionales. Verifica identidad en cada petición y
devuelve 401 si caducó. Todas sus respuestas llevan `private, no-store`.

El recibo se valida antes de usarlo: estructura, clave y rating deben coincidir.
Un timeout, desconexión o respuesta rota significa resultado desconocido, no
«repaso no guardado». Se conserva la tarjeta revelada y la misma intención
(clave, rating, revisión) mientras viva la pestaña. El botón de reintento usa
esos valores; no permite sustituir el rating ni afirma éxito. Solo un recibo
válido habilita `router.refresh()`. Mientras llega el frente actualizado, la
tarjeta confirmada sigue bloqueada y permite recargar si falla ese refresco.

La detección de conexión usa eventos del navegador como indicio, no como prueba
de acceso al servidor. Sin conexión se bloquean reveal y valoraciones. Perderla
durante el envío aborta la espera; reconectar solo habilita el reintento manual,
sin enviar nada automáticamente. Un conflicto confirmado exige recargar desde
servidor y descarta el reveal anterior, no sobrescribe progreso del otro
dispositivo. No hay localStorage, IndexedDB, service worker ni cola de repasos.

El intento pendiente no sobrevive a cerrar/recargar la pestaña. La UI lo advierte;
el progreso que el servidor ya confirmó sí permanece. No se implementa estudio
offline ni sincronización en segundo plano. Evidencia en
[`evidence/LEX-6.8.md`](evidence/LEX-6.8.md).

## Pasos cortos en la sesión — LEX-6.9

`DailyQueue.nextLearningDueAt` indica el próximo vencimiento futuro de
Learning/Relearning dentro del alcance ya autorizado. Se calcula con los mismos
candidatos filtrados, sin consultas adicionales. No sustituye `nextDueAt` ni
cambia el contrato de `TodayOverview`: un Review futuro puede vencer antes,
pero estar sujeto a otro cupo, y no debe presentarse como un paso corto.

La sesión captura un solo `Clock.now()` para construir su cola y calcular el
tiempo restante que recibe `StudyStepWait`. El aviso solo aparece con sesión
activa, cola vacía y algún paso corto futuro. Los minutos se redondean hacia
arriba para presentar una aproximación de la última comprobación; no se usa el
reloj del dispositivo ni se actualiza una cuenta atrás. Mientras haya otras
tarjetas disponibles, se sigue trabajando sin mostrar una espera.

«Comprobar pendientes» hace `router.refresh()` dentro de una transición, sin
crear sesión, escribir memoria o valorar nada. Reautoriza y reconstruye la cola.
Antes del vencimiento el ítem no se puede revelar ni valorar; en el instante
exacto entra con prioridad de aprendizaje, incluso con cupos New/Review agotados.
Al reaparecer se monta un frente sin respuesta y se requiere un reveal nuevo,
con la revisión vigente y una clave nueva para el siguiente repaso.

El enlace a Hoy permanece utilizable: no hay que quedarse esperando para
conservar lo guardado. Salir no marca la sesión como completada o pausada; no
se añade aquí ciclo de vida, resumen, temporizador, cola offline ni Realtime.
Pruebas de dominio, aplicación, Supabase real y navegador cubren ambas fases,
límites, reloj del navegador adelantado y reaparición del mismo ítem.
Evidencia en [`evidence/LEX-6.9.md`](evidence/LEX-6.9.md).

## Ciclo de vida de sesión — LEX-6.10

`changeStudySession` autoriza la sesión por propietario y valida la intención.
El dominio permite active → paused/completed/abandoned y paused → active/abandoned.
Repetir el estado objetivo es idempotente, sin renovar `ended_at`; completed y
abandoned nunca se reabren. Leer una sesión, salir o cerrar la pestaña no cambia
su estado. Una interrupción conserva lo que el servidor ya confirmó.

El repositorio actualiza con condición por propietario, ID y estado observado.
Si otro dispositivo cambió ese estado, no sobrescribe y pide comprobar la sesión.
Pausar y reanudar conservan `ended_at = null`; los estados terminales reciben
el instante del servidor, nunca anterior a `started_at`. El alcance y los logs
no cambian. Reanudar verifica acceso al curso y reconstruye los pendientes
vigentes; no reproduce el orden visual, reveal ni intención antiguos.

Completar exige volver a consultar una cola sin tarjetas disponibles. No
significa que no haya pasos futuros o repasos ocultos por límites; el mensaje
de cierre lo aclara. Para detenerse antes se puede pausar o abandonar. No se
incluyen resúmenes o contadores finales en este cambio.

Hoy enlaza siempre a la preparación, incluso sin trabajo disponible. Allí se
listan como máximo las diez sesiones activas/pausadas más recientes del curso
actual. Una sesión anterior sigue accesible por su URL autorizada. Las sesiones
terminales no aparecen en esa lista. No hay Realtime ni reanudación automática.

La UI bloquea las transiciones mientras hay un repaso pendiente o con resultado
desconocido, incluida la recarga de estado que podría descartar su intención.
Mientras cambia la sesión se bloquean los controles de tarjeta. El servidor
sigue siendo la barrera frente a otros dispositivos: la migración
`20261016120000_session_commit_guard.sql` bloquea la fila de sesión antes de
memoria/log, después del replay. Una pausa/cierre que ganó rechaza commits
nuevos; un repaso que ganó se confirma antes de cambiar el estado. Se conserva
la RPC `SECURITY INVOKER`, RLS, firma y vocabulario anteriores.

Despliegue futuro: aplicar la migración antes de habilitar estos controles.
Rollback: deshabilitar los controles y restaurar la función de
`20260911190000_commit_review_idempotency.sql` si se necesita retirar la guarda;
no borrar sesiones, estados ni logs. Se mantienen las políticas de dueño y sus
límites documentados en ADR-006. Evidencia en
[`evidence/LEX-6.10.md`](evidence/LEX-6.10.md).

## Resumen de sesión — LEX-6.11

Una sesión pausada, completada o abandonada muestra `SessionSummaryView`.
`getStudySessionSummary` verifica identidad y sesión antes de leer su historial;
no consulta ni muestra un resumen durante una sesión activa. El puerto nuevo
`SessionHistoryRepository` devuelve solo ID de log, ítem, rating, fase previa y
duración. El adaptador filtra dueño, sesión y `reviewed_at <= Clock.now()`, con
orden por ID y páginas de 500 mediante el lector existente. La proyección JSON
extrae únicamente la fase de `state_before`; no carga contenido de tarjetas ni
envía snapshots de memoria al navegador.

`summarizeSessionReviews` distingue eventos confirmados de ítems nuevos únicos:
un mismo ítem puede repasarse varias veces, pero se introduce una vez. La fase
New del snapshot previo identifica la introducción. Un snapshot legado sin fase
reconocida no se clasifica como New y la UI avisa del recuento incompleto.
Los IDs repetidos no duplican eventos, ratings ni duración. La distribución de
las cuatro valoraciones suma exactamente el número de repasos contados.

La duración registrada suma solo enteros de 0 a 3.600.000 ms presentes en logs.
Cero registrado no equivale a dato ausente. Si no hay duraciones, muestra «No
registrado»; si solo hay algunas, indica cuántos repasos cubren. Los segundos se
redondean solo para presentar la suma. No se resta `started_at` de `ended_at`,
no se cuentan pausas y no se usa el fallback de estimación de Hoy. El transporte
actual de valoraciones sigue enviando duración nula; esta tarea no introduce un
cronómetro ni inventa tiempos para registros anteriores.

El segundo bloque reconsulta la cola para el curso y alcance guardados y muestra
disponibles ahora, vencidos ocultos por límite, nuevos fuera de cupo y si hay
vencimientos futuros. Son pendientes actuales, no una instantánea del cierre ni
un porcentaje de aprendizaje. Editar/archivar contenido puede cambiarlos sin
alterar el resumen histórico. Si el curso/configuración o zona no permiten
consultarlos, se preserva el historial con un aviso, nunca con ceros inventados.
Con una zona inválida la fecha de inicio se presenta en ISO UTC explícito.

Un fallo de infraestructura muestra un error y permite actualizar manualmente;
una lectura fallida no se presenta como sesión sin repasos. El refresco vuelve al
servidor sin escrituras, sondeo automático, nueva sesión, reanudación o cambios
de lifecycle. El estado de sesión, memoria y logs quedan intactos. No se usan
los contadores opcionales de la fila de sesión ni una caché compartida.

Mensajes ES/EN y pruebas de dominio, aplicación, ruta, presentación y Supabase
real cubren duración parcial, datos legados, más de 1.000 eventos, RLS B/anon y
persistencia tras pausa/cierre. Evidencia:
[`evidence/LEX-6.11.md`](evidence/LEX-6.11.md).

## Teclado y semántica accesible — LEX-6.12

La tarjeta explica en ES/EN los atajos disponibles: Espacio revela y 1–4
corresponden a Otra vez/Difícil/Bien/Fácil. `useStudyShortcuts` escucha solo su
elemento raíz, no el documento. Al salir de la tarjeta dejan de actuar; tampoco
interceptan botones, enlaces, inputs, casillas, otros controles o contenido
editable. Ignoran repetición de una tecla mantenida, composición IME, eventos
cancelados y modificadores. No hay atajo de edición ni nuevos ajustes globales.

Cada atajo activa el botón nativo correspondiente, con `aria-keyshortcuts` y
comprobación de `:disabled`, incluidos fieldsets ancestros. Mantiene formularios,
rating, recibo, revisión e idempotencia existentes. Antes de revelar o sin preview
compatible no guarda; durante guardado, cambio de sesión u offline permanece
bloqueado. Un reintento incierto solo admite la misma valoración, no crea una
intención distinta. No calcula memoria ni acumula operaciones offline.

Tab, Mayús+Tab, Intro y Espacio conservan su comportamiento nativo en los
controles. Frente y respuesta reciben foco programático, sin añadir pasos de
tabulación: sus headings describen respectivamente el prompt/instrucción y la
respuesta autorizada. El contenido de respuesta no está presente en DOM, payload
inicial ni árbol accesible antes del reveal. No se convierte toda la tarjeta en
una región live: el estado de guardado anuncia solo mensajes breves y completos.

El siguiente frente toma el foco tras confirmación; si no queda tarjeta, lo toma
el estado de guardado. Pausa/cierre enfocan el heading del resumen, y un error de
cambio de sesión enfoca el bloque de recuperación. Actualizar el resumen no roba
el foco: su botón usa `aria-disabled` y guarda de activación durante pending, en
vez de perder foco por `disabled`. Una consulta manual no reanuda ni guarda.

Se reutilizan los targets de al menos 44 px del sistema de controles, el foco
visible y el CSS global de `prefers-reduced-motion`; no se añade animación.
Los tests de navegador comprueban tamaños y duración reducida efectiva, recorrido
con teclado ES/EN, árbol accesible, desconexión, guardado retenido y persistencia
real. La emulación móvil y las aserciones del árbol accesible no equivalen a
una prueba en teléfono físico o a escuchar un lector de pantalla real; esa
validación manual sigue pendiente. Evidencia:
[`evidence/LEX-6.12.md`](evidence/LEX-6.12.md).

LEX-6.13 amplía las comprobaciones a viewport estrecho y texto CSS al 200 %.
Las listas del resumen reservan ancho automático a las cifras, con texto
restante divisible, para evitar solapamientos sin cambiar datos ni semántica.
La matriz de pruebas incluye colisión de texto, no solo overflow de página.
La aceptación física sigue pendiente; evidencia y guía local en
[`evidence/LEX-6.13.md`](evidence/LEX-6.13.md).
