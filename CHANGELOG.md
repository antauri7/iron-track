# Cambios

## 0.7.0 — 04/12/2026

Consulta de rutinas sin iniciar una sesión ni activar relojes. Acceso «Ver rutina de hoy» en Inicio antes/durante/después del entrenamiento; acceso desde cada rutina y próximas sesiones. El día realizado conserva el snapshot de su registro. Resúmenes por ejercicio y notas generales proceden de la sesión anterior de esa misma rutina, con fecha y texto completo. Sin cambios del esquema ni reescritura de datos existentes.

## 0.6.1 — 03/12/2026

Resumen visible de anotaciones del entrenamiento anterior del mismo ejercicio junto al título de la sesión activa. Incluye fecha, rutina y notas generales/por serie; texto completo desplegable y contexto del equipo. No recupera notas más antiguas si la última sesión del ejercicio no tiene comentarios. Sin cambios de esquema ni modificaciones de registros existentes.

## 0.6.0 — 03/12/2026

Nueva identidad Kong Tracert Gym y logo de gorila verde/azul. Edición directa de cada ejercicio de la rutina, plantilla descendente 8/10/12, grupos de superseries con descanso por ronda, tramos visibles y corregibles en el historial y aclaración de repeticiones por lado. Patada de glúteo en máquina disponible en el catálogo. Datos locales y respaldos anteriores compatibles; ninguna rutina ni sesión existente se reemplaza automáticamente.

## 0.5.0 — 03/12/2026

Calentamiento previo al iniciar una sesión nueva: 5 minutos por defecto, opción de 7 minutos, ajustes de ±15/30 segundos y botón «Estoy listo». Al vencer o saltar el calentamiento comienza el tiempo real de entrenamiento, excluyendo la preparación. Recuperación al salir/volver y registro separado del calentamiento en el historial. Las sesiones anteriores y sus tiempos se conservan sin migración.

## 0.4.0 — 01/12/2026

Captura móvil con tamaño mínimo de 16 px, controles y columnas contenidos, y desplazamiento táctil vertical. Cambio de ejercicio visible y exclusivo de la sesión, con búsqueda, motivo y snapshots de los datos previos; registro por lado del reemplazo y compatibilidad con respaldos anteriores. Inicio muestra el entrenamiento de hoy registrado en lugar de proponer una segunda sesión.

## 0.3.1 — 28/11/2026

El historial recalcula el estado completada/parcial al guardar correcciones y espera la persistencia antes de cerrar el editor.

## 0.3.0 — 28/11/2026

Bitácora semanal privada con reflexiones e historial; metas personales de proceso editables y archivables; conteo por días únicos con trabajo real; vista semanal con acceso al historial de cada fecha; registro del último respaldo generado y generación rápida sin fotografías. Campos opcionales compatibles con estados y respaldos anteriores, sin modificar sesiones, rutinas ni fotografías existentes.

## 0.2.0 — 28/11/2026

Eliminación recuperable de sesiones desde Historial con confirmación y Papelera persistente. Cancelación de entrenamiento, con opción de conservar series como sesión parcial. Comentarios generales por ejercicio, guardados en sesión y visibles/editables en el historial. Navegación al inicio de cada sección, pestaña de progreso y ejercicio. Refuerzo del bloqueo de pellizco y doble toque en captura. Versión visible al pie. Compatibilidad con registros y respaldos anteriores mediante campos opcionales, sin borrar ni reinicializar IndexedDB.

## 0.1.2 — 25/11/2026

Corregido el ancho de los campos nativos de fecha y mes en Safari/iOS para mantenerlos dentro de sus tarjetas, incluido el inicio del ciclo en Mi Coach. Se conserva el selector nativo y el guardado automático.

## 0.1.1 — 25/11/2026

Corregida la escritura de valores numéricos con mínimo (como estatura); indicador real de guardado automático en Perfil; campos móviles de al menos 16 px para evitar zoom al enfocar; bloqueo de gestos de zoom de la interfaz; zonas seguras y controles de 44 px en iPhone Pro Max, incluidos modo instalado y orientación horizontal. El zoom de accesibilidad del sistema sigue bajo control de iOS. No se cambia el esquema ni se elimina información local.

Pruebas nuevas: estatura dígito a dígito, persistencia del perfil, viewport móvil 440 × 956 a escala 3, orientación horizontal, gestos y desplazamiento.

## 0.1.0 — 25/11/2026

Primera implementación local: React, TypeScript estricto, Vite, IndexedDB, PWA y diseño adaptable. Programa de 113 series, registro de sesiones, temporizador, calculadoras, rutinas versionadas en snapshots, progreso, medidas, fotos, mapa muscular, Coach de reglas, recuperación, informes y respaldo/restauración. Configuración inicial de pruebas y despliegue en Pages. Pendientes identificados en ROADMAP.md; primera publicación verificada en GitHub Pages.
