# Guías visuales de ejercicios — 04/12/2026

La versión 0.8.0 agrega fichas educativas para los 45 ejercicios incluidos: preparación, dos pasos de ejecución y un punto de atención propio. Las ilustraciones SVG originales muestran dos posiciones de un patrón; se comparten cuando dos variantes tienen una mecánica similar. Los textos especifican el accesorio y los apoyos de cada variante. No son una animación ni el dibujo exacto de todas las máquinas de gimnasio.

Se consultan en la rutina sin iniciarla, dentro del entrenamiento activo y en la biblioteca. El mapa anatómico anterior permanece en la biblioteca, identificado como tal.

Los agarres prono, supino y neutro tienen dibujos y una referencia explícita: codos flexionados, antebrazos hacia delante. El texto aclara que al elevar los brazos cambia la orientación respecto al suelo. La barra Z se describe como semisupinada cuando corresponde. Los ejercicios sin agarre relevante no muestran una recomendación de agarre.

## Datos personales

El contenido reside en `src/exercise-guides.ts` y se resuelve por ID y nombre del ejercicio. No hay migración de IndexedDB ni modificaciones a snapshots, rutinas, sesiones o notas. Los ejercicios personalizados o renombrados conservan sus instrucciones, sin recibir una ficha de otro movimiento. Las instrucciones personales añadidas a un ejercicio del catálogo aparecen junto a la guía.

## Referencias y autoría

Orientación de agarres: [NCSF — Gripping for Strength](https://www.ncsf.org/blog/19-grippingforstrength).

Se revisaron las fichas primarias de NASM para femoral tumbado y sentado, sentadilla búlgara, peso muerto rumano, press inclinado con mancuernas, press de banca, empuje en máquina, remo sentado, curl de bíceps, cruces de poleas, plancha, dead bug y elevaciones de talones; también las de ACE sobre elevación lateral y extensión de tríceps en polea. Los enlaces concretos están en `guideSources` y en las fichas que los utilizan. Se identifican como referencias del patrón base, porque algunos accesorios o variantes difieren. Los restantes esquemas son explicaciones originales; el ajuste concreto de una máquina se remite al fabricante.

No se copiaron fotos, vídeos ni ilustraciones de esas fuentes. Las figuras se construyeron con coordenadas y trazos SVG del proyecto. Su función es distinguir posiciones y orientar la lectura de las instrucciones, sin pretender sustituir una demostración presencial.
