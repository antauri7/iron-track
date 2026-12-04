# Documentación técnica

## Capas

- `src/model.ts`: entidades y utilidades de fecha. Fechas visibles DD/MM/AAAA; los cortes de día usan America/Mexico_City. Cargas internamente en kg.
- `src/seed.ts`: catálogo y seis rutinas sin datos personales. No incluye cargas de trabajo ni composición corporal del usuario.
- `src/storage.ts`: Dexie, versiones 1 a 3, validación Zod, formato de respaldo y descarga. Estado en `state` y datos binarios de imágenes en `photos`.
- `src/engine.ts`: funciones puras para volumen, series, aproximaciones, comparabilidad, progresión, tendencias y tiempos.
- `src/ui.tsx`: contexto y componentes de formulario; `metrics.tsx`, `charts.tsx` y `ExerciseVisual.tsx`: representación reutilizable.
- Pantallas en módulos independientes. `App.tsx` mantiene el estado y serializa las escrituras. La carga secundaria usa React.lazy.

## Modelos

Profile, Exercise, Planned, Routine, Session, SessionExercise, SetLog, Measurement, Recovery, Photo y Decision son modelos funcionales de esta versión. Algunos conceptos de la especificación se representan anidados: los parámetros de la rutina se copian dentro de SessionExercise; los segmentos de una descendente se anidan en SetLog.

No existe aún una entidad independiente para cada concepto del modelo completo solicitado. La interfaz de almacenamiento actual es local; una futura implementación remota debe separar repositorios, autenticación y autorización sin cambiar las reglas deportivas.

## Persistencia

Cada cambio del contexto produce una copia y se encola para escritura en IndexedDB. Las fotografías usan su propia tabla y las operaciones de restauración se ejecutan en una transacción de ambas tablas. No hay telemetría ni llamadas de API para las funciones principales.

El esquema v3 conserva datos v1/v2. Las nuevas fotografías se guardan como ArrayBuffer y tipo MIME para compatibilidad con WebKit; la lectura también admite Blob históricos. Futuras alteraciones de campos necesitan `.upgrade()` y pruebas con datos previos. No debe borrarse la base durante una actualización PWA.

Limitaciones: no hay resolución de conflictos entre dos pestañas editando al mismo tiempo; evita edición simultánea. La escritura completa del estado deberá normalizarse en tablas adicionales si crece mucho el historial. Un cierre inmediato antes de completar una operación del navegador puede impedir que el último cambio se persista.

## Respaldos

Formato `{app:'IRON TRACK',version:1,exportedAt,data,photos?}`. El validador comprueba tipos, límites, referencias de ejercicios de plantillas e IDs duplicados en colecciones principales. Rechaza múltiples sesiones activas. Se muestra una vista previa y se confirma el reemplazo. No se hace merge.

Fotos incluidas: data URL de imagen generado a partir del Blob local. Fotos omitidas: no se reemplaza la tabla de fotos al restaurar. Los respaldos actuales no están cifrados. No deben publicarse en Git.

## Estadísticas

- Efectivas: estados completados excepto calentamiento/aproximación.
- Series unilaterales: se usa el máximo de conteos por lado, sin sumar izquierda y derecha como dos series del músculo; el tonelaje sí incluye ambos lados registrados.
- Descendentes: una serie principal; todos sus segmentos añaden tonelaje.
- Mancuernas: ambas manos con peso individual multiplican por dos; registros de un lado no se duplican.
- Mapa: series directas, más 0.5 para músculos secundarios si se habilita. Es una heurística fija, no activación medida.
- e1RM: Epley y solo 1–10 repeticiones; no sustituye una prueba real.
- Estimación de duración: 3 s por repetición, descansos entre series, ejecución unilateral doble, 90 s por transición y 20 min generales. Debe refinarse antes de considerarse predicción personalizada.

## PWA

VitePWA genera precaché del código, CSS e iconos. No se cachean datos personales en el service worker: viven en IndexedDB. Las rutas hash no requieren reescrituras del servidor. `registerType:'prompt'` muestra actualización disponible y evita recargas no solicitadas.

## Calidad

Vitest prueba cálculos y persistencia con fake-indexeddb. Playwright usa el build real en Chromium y WebKit. El conjunto revisa sesión, snapshot, medidas, respaldo/restauración, offline y anchuras 360/390/430/768/1024/1440. No equivale a pruebas físicas de iPhone/Android, auditoría médica ni certificación de accesibilidad.

## Campos compatibles añadidos en 0.2.0

`SessionExercise.notes?` guarda el comentario general sin modificar series ni datos del ejercicio del catálogo. `State.sessionTrash?` conserva sesiones retiradas con su fecha de retirada. Ambos campos son opcionales: los estados y respaldos anteriores siguen siendo válidos sin transformación destructiva. No se cambia la versión de IndexedDB ni se borra ninguna tabla. La eliminación solo mueve el ID elegido, y restaurar devuelve el objeto original. Las estadísticas usan `sessions`, de modo que la Papelera queda excluida. Se impide restaurar una sesión activa si ya existe otra. Los respaldos JSON incluyen la Papelera cuando existe; los informes deportivos y CSV no cuentan sus sesiones.

## Seguimiento personal en 0.3.0

`State.weeklyReviews?`, `State.processGoals?` y `State.backupInfo?` son campos opcionales. Las reflexiones se identifican por lunes de la semana y no generan sesiones. Las metas cuentan días únicos de sesiones finalizadas/parciales con alguna serie efectiva completada, días de medición con valores o semanas de reflexión con contenido. Las semanas inicial y final de una meta pueden ser parciales. Las metas no alteran planes ni prescriben ejercicio. La Papelera, sesiones vacías y sesiones activas se excluyen del avance deportivo.

Los respaldos siguen usando formato versión 1 con campos opcionales validados. El registro de respaldo indica cuándo se generó la copia y si contiene fotografías; no demuestra dónde se guardó físicamente el archivo ni implica sincronización. No hay borrado, cambio de tablas ni migración destructiva. Los estados y respaldos anteriores se admiten sin campos nuevos.


## Sustituciones en 0.4.0

`SessionExercise.substitutions` es opcional. Conserva snapshots del ejercicio, plan, series, equipo, convención de carga, notas, técnica y dolor previos, con motivo y fecha de sustitución. Estos snapshots no suman volumen ni progreso; el ejercicio actual identifica el trabajo real. El reemplazo mantiene la prescripción de series/reps/RIR/descanso, prepara lados según su definición y deja cargas en blanco. No reasigna un ejercicio con series ya completadas. Ninguna sustitución modifica la plantilla ni las sesiones anteriores. El campo se valida en respaldos y Papelera, sin migrar ni reinicializar IndexedDB.

Inicio detecta sesiones no activas de la fecha local de hoy con al menos una serie completada y abre el historial en lugar de crear otra. Una sesión activa sigue ofreciendo continuar. El acceso manual desde Entrenar permanece disponible.


## Calentamiento previo en 0.5.0

`createSessionWithWarmup` se usa solo al iniciar desde Inicio/Entrenar. `createSession` conserva la semántica anterior para registros manuales y sesiones existentes. `Session.warmup` es opcional y almacena `startedAt`, `end`, `target` y, tras terminar, `finishedAt` en milisegundos. `finishWarmup` es idempotente y fija `Session.startedAt` al vencimiento o a la salida anticipada. Los informes de duración siguen usando startedAt/endedAt y excluyen la preparación. Si se vuelve tarde, se recupera el vencimiento real; el cronómetro de entrenamiento ya incluye el tiempo posterior. Los ajustes se serializan en IndexedDB y muestran estado de guardado. Respaldos y Papelera aceptan el campo opcional sin cambiar la versión de esquema.

## Kong Tracert Gym · 0.6.0

La identidad visual cambia sin cambiar el origen, el scope de la PWA ni el nombre de IndexedDB `iron-track`. Los respaldos nuevos usan `Kong Tracert Gym`; se aceptan también los de `IRON TRACK` en formato 1. Los iconos nuevos tienen nombres propios para actualizar las cachés sin confundir los anteriores.

La edición de rutinas permite sustituir cada posición manteniendo la prescripción y creando una nueva versión. `Planned.dropSet` y `Planned.superset` son opcionales: no se reescriben snapshots de sesiones previas. El preset descendente prepara 8/10/12 con reducciones del 20/40 % sobre la carga inicial; `SetLog.dropPreset` identifica la ayuda automática. Al editar manualmente tramos se desactiva esa ayuda, conservando las cargas reales. Los tramos forman parte de la misma serie física y suman su tonelaje una vez. Los grupos A/B/C requieren dos o más ejercicios con igual número de rondas. El descanso automático espera la ronda completa, incluidos ambos lados cuando corresponde. La patada de glúteo en máquina se incorpora al catálogo por ID estable sin sustituir ejercicios o rutinas existentes.


## Anotaciones anteriores en 0.6.1

`previousExerciseNotes` deriva un resumen de la última sesión no activa anterior que contiene el mismo ID de ejercicio. El equipo y la convención de carga no filtran las notas: las referencias numéricas siguen usando `comparable` por separado. Si la última sesión del ejercicio no tiene notas, no se reutilizan las de otra más antigua. Se incluyen comentarios generales y por serie, con identificación del lado; las apariciones repetidas del ejercicio en una sesión se etiquetan por bloque. La consulta no modifica datos y no consulta Papelera. El panel compacto de tres líneas está junto al título del ejercicio y permite desplegar el texto completo con fecha/rutina/equipo. Se restablece al cambiar de ejercicio.


## Consulta de rutina en 0.7.0

`/rutina/:routineId` presenta el plan actual; `?sesion=:id` presenta exclusivamente el snapshot de ese registro. Se valida la pertenencia de la sesión a la rutina y no se consulta Papelera. La vista no usa mutate, createSession, efectos ni temporizadores. Inicio enlaza al registro de hoy si existe (prioridad a sesión activa del día); en otro caso al plan previsto. Los accesos de Entrenar y Próximas sesiones consultan el plan sin iniciarlo.

`previousRoutineSession` encuentra la sesión no activa de la misma rutina anterior al registro seleccionado o al momento de consulta. `exerciseNotesInSession` reúne las anotaciones de ese registro por ejercicio, sin buscar en otras rutinas ni fechas si un ejercicio carece de notas. El mismo componente compacto se reutiliza en sesión activa y consulta. Las referencias numéricas de entrenamiento permanecen independientes y no se modifican.
