# Verificación — 25/11/2026

## Compilación

`npm run build`: aprobada. TypeScript estricto y build Vite con manifiesto, iconos y precaché. Build total aproximado: 1.1 MB sin comprimir. No quedaron avisos de bundles superiores a 500 kB tras dividir pantallas.

## Pruebas unitarias

`npm test`: 19 aprobadas. Cubren distribución de 113 series, volúmenes directos, snapshots, unilateralidad, descendentes, mancuernas, comparabilidad de equipos, doble progresión, aproximaciones, e1RM, temporizador, semana/fecha mexicana, persistencia, validación de respaldos, estimador de tiempo, tendencias y conservación de estado desde esquema v1 a v3.

## Pruebas funcionales

`npm run test:e2e`: 26 aprobadas, 13 en Chromium y 13 en WebKit. Incluyen registro y recuperación de sesión, snapshot tras editar plantilla, navegación y desbordes a 360/390/430/768/1024/1440 px, recarga offline, medidas parciales, exportación/restauración e importación inválida, recuperación e informes, fotografías locales y comparación.

La prueba de fotografías se amplió después de esa ejecución para incluir respaldo y restauración de sus datos binarios; se volvió a ejecutar de forma dirigida en ambos navegadores. Durante la primera ejecución se encontró un fallo Blob/IndexedDB en WebKit, corregido guardando ArrayBuffer y MIME. El formato de lectura mantiene compatibilidad con Blob previos.

## Otras comprobaciones

- `npm audit --audit-level=moderate`: sin vulnerabilidades reportadas al finalizar.
- Revisión visual mediante capturas de escritorio, móvil y entrenamiento activo.
- Inspección de recursos: no se incorporan capturas del usuario, fotos protegidas ni datos personales al build.
- El workflow de Pages se ejecutó correctamente en GitHub: validación y despliegue aprobados. Ejecución: https://github.com/antauri7/iron-track/actions/runs/45677935638
- Aplicación publicada y carga verificada en Opera: https://antauri7.github.io/iron-track/

## No verificado

Instalación en teléfonos físicos, actualización entre dos versiones de producción distintas, todas las variantes del entrenamiento, recuperación tras error de cuota, uso concurrente en pestañas y auditoría completa de accesibilidad. No se presentan como pruebas aprobadas.

## Actualización 0.1.1: iPhone y guardado de perfil

Se añadió una prueba de regresión al introducir estatura dígito por dígito y recuperar el perfil tras recargar. La simulación móvil usa 440 × 956 píxeles CSS y DPR 3, con orientación horizontal adicional; comprueba tamaño de texto, controles de 44 px, ausencia de desborde y cancelación de eventos de zoom sin bloquear el desplazamiento con un dedo. La confirmación de guardado solo aparece tras terminar las escrituras IndexedDB pendientes. No se ha probado físicamente un iPhone 17 Pro Max ni el zoom de accesibilidad del sistema.

## Actualización 0.2.0: sesiones y conservación del historial

Se añadieron cuatro pruebas unitarias para retirada/restauración íntegra de una sesión sin modificar otras tres, respaldos anteriores sin campos nuevos, comentarios y Papelera en respaldo, y prevención de dos sesiones activas. Se añadieron seis flujos funcionales ejecutados en Chromium y WebKit: retirar/restaurar la sesión vacía; cancelar sin alterar tres sesiones anteriores; comentarios por ejercicio tras navegación, recarga y lectura histórica; conservación como parcial; regreso arriba al navegar; cancelación de eventos de pellizco y doble toque conservando el desplazamiento. Los datos son sintéticos y viven en contextos de prueba aislados; no se leen ni modifican los registros del teléfono del usuario. El bloqueo del zoom de accesibilidad del sistema no está bajo control de una web.

## Actualización 0.3.0: bitácora y metas personales

28 pruebas unitarias y 54 funcionales aprobadas localmente en Chromium y WebKit. Las pruebas añadidas cubren conteo por días únicos, exclusión de sesiones vacías/en curso, fechas de semana al cambiar de año, reflexiones con contenido, validación de metas y respaldo con campos nuevos conservando sesiones anteriores. Los flujos verifican guardado tras recargar, creación/edición/archivo/reactivación de metas, exportación/restauración de reflexiones y anchos 360/390/440 con enlace al historial de la fecha. Se conserva el conjunto anterior de pruebas de sesiones, fotografías, offline y seguridad de restauración.

## Actualización 0.4.0: captura móvil y sustituciones

30 pruebas unitarias y 66 funcionales aprobadas en Chromium y WebKit. Nuevas regresiones: sustitución con conservación de datos previos y rutina base, registro unilateral, respaldo con snapshots y protección de series realizadas; Inicio evita ofrecer una segunda sesión tras registrar la de hoy; campos y opciones de captura contenidos y con fuente mínima de 16 px a 360/390/440. Se revisaron capturas WebKit con contexto móvil a 440×956 y DPR 3. La emulación no sustituye comprobar el teclado y el zoom de enfoque en un iPhone físico. Los registros de prueba son sintéticos y no se accede a los datos del teléfono.


## Actualización 0.5.0: calentamiento previo

33 pruebas unitarias y 74 funcionales en Chromium/WebKit. Nuevos casos: 5 minutos iniciales, preset de 7, suma/resta de segundos, guardado antes de recargar, «Estoy listo», transición automática, recuperación tras vencer fuera de la sección, cancelación y respaldo compatible. Se verifica que el inicio real excluya el calentamiento y que las sesiones anteriores sin el campo nuevo permanezcan iguales. Revisión visual móvil WebKit a 440×956, DPR 3. No se ha probado físicamente el modo instalado en un iPhone.


## Actualización 0.6.0: Kong Tracert Gym

37 pruebas unitarias aprobadas. Conjunto de 80 pruebas funcionales aprobado en Chromium/WebKit; tras añadir la prueba de superseries, cuatro comprobaciones enfocadas de descendentes y superseries también aprobadas (82 casos totales en CI). Se verifican edición persistente sin reescribir tres sesiones anteriores, cálculo y corrección histórica de tramos, conteo de series/tonelaje, respaldo de ambas identidades y reposo de la ronda con ambos lados. Revisión visual móvil de Inicio, editor y captura a 440×956 en WebKit. Sin acceso a datos del teléfono.


## Actualización 0.6.1: resumen de anotaciones

39 pruebas unitarias y cuatro regresiones funcionales enfocadas aprobadas en Chromium/WebKit. Las pruebas nuevas verifican selección de la sesión correcta, notas generales/por serie, cambio de máquina, ausencia de notas antiguas cuando la última sesión no tiene comentarios, desplegado del texto completo, cambio de ejercicio y ausencia de desborde a 390 px. Comparación exacta de los registros antes/después: sin reescritura. CI ejecuta el conjunto completo de 86 casos funcionales.

## Actualización 0.7.0: consulta sin iniciar entrenamiento

41 pruebas unitarias y 92 funcionales aprobadas en Chromium/WebKit. Nuevas regresiones: consulta antes de entrenar sin crear sesión, notas de la misma rutina excluyendo otros entrenamientos que comparten ejercicio, consulta después de entrenar con snapshot pese a cambios de plantilla, conservación exacta del estado y del calentamiento activo, ruta inválida y ausencia de desborde a 390 px. Revisión visual WebKit a 390×844 de Inicio y consulta con anotaciones. Sin migraciones de esquema ni acceso a los registros del teléfono.

## Guías visuales v0.8.0 — 04/12/2026

- `npm test`: 45 pruebas aprobadas. Cobertura de los 45 ejercicios, variantes de agarre y femoral, respeto a ejercicios personalizados e instrucciones personales, y conservación de snapshots.
- `npm run test:e2e`: 94 pruebas aprobadas en Chromium y WebKit. La nueva prueba abre guías en biblioteca, consulta y sesión activa, verifica lectura sin crear sesiones y ausencia de desborde horizontal a 390 px.
- Tras integrar los estilos, la prueba nueva se repitió en ambos navegadores: 2 aprobadas. Revisión de captura móvil del entrenamiento y sus diagramas, manos, textos y campos.
- `npm run build` y validación de lockfile mediante `npm ci --ignore-scripts --dry-run --no-audit --no-fund`: aprobadas.
- Sin cambios de esquema, almacenamiento, snapshots ni lógica del entrenamiento.

## Escritura y teclados v0.8.1 — 05/12/2026

- Todos los campos de texto libre solicitan autocorrección, revisión ortográfica y mayúscula inicial en español. Las sugerencias y predicciones finales dependen del teclado y las preferencias del dispositivo; la app no incorpora otro servicio de escritura.
- Campos numéricos compartidos: teclado decimal para cargas/medidas y numérico para enteros. Se completó la configuración del editor de rutinas, tiempo disponible y repeticiones históricas. Los números desactivan autocorrección y autocompletado de texto.
- `npm test`: 45 aprobadas. Build de producción aprobado. Prueba nueva en Chromium y WebKit: 2 aprobadas, con revisión de atributos, editor de rutina, notas acentuadas, peso de 32.5, recuperación tras recarga y ancho de iPhone.
- El teclado físico del sistema y sus predicciones no pueden verificarse con Playwright; se verifican las solicitudes HTML al navegador. Referencias: [autocorrect](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/autocorrect), [inputmode](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode).
- Sin cambios de base de datos ni migración de registros.

## Tabla de registro v0.8.2 — 05/12/2026

- Encabezados y campos alineados: peso azul, repeticiones verde y RIR violeta. Se conservan etiquetas, unidades, nombres accesibles y foco visible; la identificación no depende solo del color.
- Revisión visual con valores 32.5 / 12 / 2 a 360, 440 y 1200 px, sin desborde horizontal. Compilación aprobada y 44 pruebas de teclado y gestión de sesiones aprobadas en Chromium y WebKit.
- Cambio de presentación; no se modifican registros, cálculos ni almacenamiento.
