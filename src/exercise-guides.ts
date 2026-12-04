import type { Exercise } from "./model";
import { seedExercises, gymAdditions } from "./seed";
export type Grip = "prono" | "supino" | "neutro";
export interface ExerciseInstruction {
  id: string;
  pattern: string;
  grip: Grip | null;
  setup: string;
  steps: [string, string];
  cue: string;
}
// Display-only educational content. Never replaces persisted exercise snapshots.
export const exerciseGuides: ExerciseInstruction[] = [
  {
    id: "ex-1",
    pattern: "squat",
    grip: "neutro",
    setup:
      "Apoya espalda y hombros en la Hack y coloca los pies firmes en la plataforma. Ajusta los topes antes de cargar.",
    steps: [
      "Flexiona rodillas y caderas siguiendo el carro.",
      "Empuja la plataforma para subir con control.",
    ],
    cue: "Mantén los talones apoyados y las rodillas orientadas con los pies; no rebotes abajo.",
  },
  {
    id: "ex-2",
    pattern: "proneCurl",
    grip: null,
    setup:
      "Túmbate boca abajo. Alinea las rodillas con el eje de la máquina y coloca el rodillo sobre la parte baja de las piernas, por encima de los talones.",
    steps: [
      "Dobla las rodillas acercando los talones a los glúteos.",
      "Baja el rodillo sin dejar caer las placas.",
    ],
    cue: "Mantén la pelvis sobre el apoyo; no levantes la cadera para terminar la repetición.",
  },
  {
    id: "ex-3",
    pattern: "splitSquat",
    grip: "neutro",
    setup:
      "Apoya el empeine trasero en un banco estable y adelanta el otro pie. Sostén las mancuernas a los lados si utilizas carga.",
    steps: [
      "Baja flexionando la pierna delantera y la rodilla trasera.",
      "Sube empujando principalmente con el pie delantero.",
    ],
    cue: "Busca una separación que te permita equilibrarte sin girar la pelvis. Registra las repeticiones de cada lado.",
  },
  {
    id: "ex-4",
    pattern: "legExtension",
    grip: null,
    setup:
      "Siéntate con la espalda apoyada. Alinea la rodilla con el eje y el rodillo sobre la parte baja de la espinilla.",
    steps: [
      "Estira las rodillas elevando el rodillo.",
      "Regresa despacio a la flexión inicial.",
    ],
    cue: "No despegues la cadera ni golpees el tope al extender.",
  },
  {
    id: "ex-5",
    pattern: "standingCurl",
    grip: null,
    setup:
      "De pie en la máquina unilateral, apoya el muslo según el equipo y coloca el rodillo detrás de la parte baja de la pierna.",
    steps: [
      "Dobla una rodilla llevando el talón hacia atrás.",
      "Vuelve sin mover el muslo hacia delante.",
    ],
    cue: "La flexión ocurre en la rodilla; evita arquear la espalda. Anota cada pierna por separado.",
  },
  {
    id: "ex-6",
    pattern: "calf",
    grip: "prono",
    setup:
      "Coloca la barra Smith sobre la parte alta de la espalda y el antepié en un escalón estable adecuado al equipo. Libera los seguros con control.",
    steps: [
      "Eleva los talones empujando con la parte delantera de los pies.",
      "Baja los talones de forma controlada.",
    ],
    cue: "No conviertas el movimiento en una sentadilla ni rebotes en la parte baja.",
  },
  {
    id: "ex-7",
    pattern: "pulldown",
    grip: "neutro",
    setup:
      "Ajusta el apoyo de muslos. Toma las asas paralelas con las palmas enfrentadas y siéntate con el tronco estable.",
    steps: [
      "Baja los codos hacia los costados acercando las asas a la parte alta del pecho.",
      "Permite que los brazos vuelvan arriba con control.",
    ],
    cue: "No tires detrás de la nuca ni te balancees para mover la carga.",
  },
  {
    id: "ex-8",
    pattern: "tbar",
    grip: "neutro",
    setup:
      "Asegura el extremo de la barra en su soporte. Sujeta el asa en V y lleva las caderas atrás, con rodillas ligeramente flexionadas.",
    steps: [
      "Acerca el asa al torso llevando los codos hacia atrás.",
      "Extiende los brazos manteniendo la inclinación del tronco.",
    ],
    cue: "No levantes el pecho en cada tirón. Si tu equipo tiene apoyo pectoral, úsalo y ajusta su altura.",
  },
  {
    id: "ex-9",
    pattern: "supportedRow",
    grip: "neutro",
    setup:
      "Túmbate boca abajo sobre un banco inclinado, pecho apoyado y pies estables. Deja las mancuernas bajo los hombros.",
    steps: [
      "Lleva los codos hacia atrás y acerca las mancuernas a los costados.",
      "Baja hasta recuperar la posición inicial con control.",
    ],
    cue: "Conserva el pecho sobre el banco; no subas el tronco para alcanzar más recorrido.",
  },
  {
    id: "ex-10",
    pattern: "pullover",
    grip: "prono",
    setup:
      "De pie frente a la polea alta, sujeta la barra y retrocede un poco. Inclina ligeramente el torso y mantén una pequeña flexión de codos.",
    steps: [
      "Lleva la barra en un arco desde arriba hacia los muslos.",
      "Vuelve arriba sin perder la posición del tronco.",
    ],
    cue: "Mantén casi constante el ángulo de los codos: no lo conviertas en un jalón ni en un empuje de tríceps.",
  },
  {
    id: "ex-11",
    pattern: "preacher",
    grip: "supino",
    setup:
      "Ajusta el asiento para apoyar la parte posterior de los brazos en el banco predicador. Toma los tramos inclinados de la barra Z.",
    steps: [
      "Flexiona los codos acercando la barra hacia los hombros.",
      "Baja con control sin golpear ni forzar el fondo.",
    ],
    cue: "No despegues los brazos del apoyo. La barra Z permite una posición semisupinada, menos girada que una barra recta.",
  },
  {
    id: "ex-12",
    pattern: "curlSeated",
    grip: "neutro",
    setup:
      "Siéntate con los pies apoyados y las mancuernas a los lados. Mantén los pulgares hacia arriba.",
    steps: [
      "Flexiona los codos sin girar las palmas hacia el techo.",
      "Baja las mancuernas de forma controlada.",
    ],
    cue: "No adelantes los hombros ni balancees el torso para terminar.",
  },
  {
    id: "ex-13",
    pattern: "skull",
    grip: "supino",
    setup:
      "Túmbate en un banco con los pies estables. Sujeta la barra Z sobre el pecho con los brazos elevados.",
    steps: [
      "Flexiona los codos llevando la barra cerca de la frente o detrás de la cabeza, en un recorrido cómodo.",
      "Extiende los codos para volver arriba.",
    ],
    cue: "Mantén los brazos relativamente estables y controla el descenso; no dejes caer la barra hacia la cara.",
  },
  {
    id: "ex-14",
    pattern: "pushdown",
    grip: "prono",
    setup:
      "Frente a una polea alta, toma la barra con las palmas hacia abajo y acerca los codos al torso.",
    steps: [
      "Estira los codos bajando la barra hacia los muslos.",
      "Deja que suba flexionando los codos con control.",
    ],
    cue: "No empujes con todo el cuerpo ni muevas los hombros hacia delante en cada repetición.",
  },
  {
    id: "ex-15",
    pattern: "inclinePress",
    grip: "prono",
    setup:
      "Ajusta un banco a una inclinación moderada. Apoya espalda y pies y coloca las mancuernas a los lados de la parte alta del pecho.",
    steps: [
      "Empuja las mancuernas hacia arriba hasta quedar sobre los hombros.",
      "Baja con control al punto inicial cómodo.",
    ],
    cue: "No choques las mancuernas ni arquees más la espalda para completar la repetición.",
  },
  {
    id: "ex-16",
    pattern: "benchPress",
    grip: "prono",
    setup:
      "Túmbate en el banco con pies firmes y espalda estable. Toma la barra con pulgares rodeándola y muñecas alineadas con los antebrazos.",
    steps: [
      "Baja la barra con control hacia el pecho, usando un recorrido cómodo.",
      "Empuja para volver sobre los hombros.",
    ],
    cue: "No rebotes sobre el pecho. Ajusta los seguros o utiliza ayuda para sacar y devolver cargas exigentes.",
  },
  {
    id: "ex-17",
    pattern: "flyMachine",
    grip: "neutro",
    setup:
      "Ajusta el asiento para que las asas o apoyos queden a la altura del pecho. Mantén la espalda sobre el respaldo.",
    steps: [
      "Acerca los brazos por delante del pecho siguiendo el arco de la máquina.",
      "Abre despacio hasta un estiramiento cómodo.",
    ],
    cue: "No lleves los brazos más atrás de lo que puedas controlar. Algunas máquinas usan apoyos de antebrazo en vez de asas.",
  },
  {
    id: "ex-18",
    pattern: "shoulderPress",
    grip: "prono",
    setup:
      "Siéntate en un banco con respaldo y pies firmes. Sujeta la barra delante de la cara con antebrazos bajo las manos.",
    steps: [
      "Empuja la barra por encima de la cabeza.",
      "Baja por delante hasta un punto cómodo.",
    ],
    cue: "Evita empujar detrás de la nuca y compensar con una gran extensión de la espalda.",
  },
  {
    id: "ex-19",
    pattern: "lateral",
    grip: "neutro",
    setup:
      "De pie con mancuernas a los lados, flexiona ligeramente los codos y estabiliza el tronco.",
    steps: [
      "Eleva los brazos hacia los lados hasta aproximadamente la altura de los hombros, si resulta cómodo.",
      "Baja por el mismo recorrido con control.",
    ],
    cue: "Guía con los brazos sin encoger los hombros ni lanzar las mancuernas. No fuerces los pulgares hacia abajo.",
  },
  {
    id: "ex-20",
    pattern: "reverseFly",
    grip: "neutro",
    setup:
      "Siéntate de cara al respaldo del peck deck inverso, con pecho apoyado y asas ajustadas a los hombros.",
    steps: [
      "Abre los brazos hacia los lados y atrás.",
      "Regresa al frente con control.",
    ],
    cue: "Conserva el pecho apoyado y no tires con una sacudida del tronco.",
  },
  {
    id: "ex-21",
    pattern: "hinge",
    grip: "prono",
    setup:
      "De pie con la barra cerca de los muslos y pies estables. Flexiona un poco las rodillas y conserva esa flexión durante la bajada.",
    steps: [
      "Lleva las caderas atrás dejando que la barra baje cerca de las piernas.",
      "Empuja con los pies y extiende la cadera para volver de pie.",
    ],
    cue: "Detén la bajada donde puedas mantener el tronco controlado; no necesitas tocar el suelo ni hiperextender al subir.",
  },
  {
    id: "ex-22",
    pattern: "seatedCurl",
    grip: null,
    setup:
      "Siéntate con la espalda apoyada. Alinea la rodilla con el eje, fija el apoyo de muslos y coloca el rodillo detrás de la parte baja de las piernas.",
    steps: [
      "Flexiona las rodillas llevando el rodillo hacia abajo y atrás.",
      "Vuelve con control sin levantar la cadera.",
    ],
    cue: "El apoyo de muslos debe estabilizarte sin presionar la articulación de la rodilla.",
  },
  {
    id: "ex-23",
    pattern: "sumo",
    grip: "neutro",
    setup:
      "Coloca los pies más separados que en tu sentadilla habitual y orienta las puntas ligeramente hacia fuera. Sostén la carga entre las piernas.",
    steps: [
      "Baja flexionando rodillas y caderas.",
      "Sube empujando con ambos pies.",
    ],
    cue: "Haz que las rodillas sigan la dirección de los pies; no fuerces una apertura que te quite estabilidad.",
  },
  {
    id: "ex-24",
    pattern: "kickback",
    grip: null,
    setup:
      "Coloca una tobillera en la polea baja y sujétate a un soporte. Estabiliza la pelvis y flexiona ligeramente la pierna de apoyo.",
    steps: [
      "Lleva la pierna conectada hacia atrás desde la cadera.",
      "Vuelve sin dejar que el cable tire de tu cuerpo.",
    ],
    cue: "No gires la pelvis ni arquees la zona lumbar para llevar la pierna más alto. Registra cada lado.",
  },
  {
    id: "ex-25",
    pattern: "calf",
    grip: null,
    setup:
      "Coloca el antepié en una superficie estable y sujétate si necesitas equilibrio. Si usas máquina, ajusta sus apoyos.",
    steps: [
      "Sube los talones extendiendo los tobillos.",
      "Baja con control dejando que los talones desciendan dentro de tu recorrido cómodo.",
    ],
    cue: "Mantén las rodillas estables y evita los rebotes.",
  },
  {
    id: "ex-26",
    pattern: "wideRow",
    grip: "prono",
    setup:
      "En la estación de remo, coloca pies y tronco estables. Toma la barra con palmas hacia abajo y un agarre más abierto que el cerrado.",
    steps: [
      "Lleva la barra hacia la parte alta del abdomen con los codos abiertos.",
      "Extiende los brazos con control.",
    ],
    cue: "Evita encoger los hombros o echar el torso hacia atrás para terminar el tirón.",
  },
  {
    id: "ex-27",
    pattern: "pulldown",
    grip: "prono",
    setup:
      "Ajusta el apoyo de muslos y toma la barra con palmas hacia delante al tener los brazos arriba. Usa una anchura cómoda.",
    steps: [
      "Baja los codos acercando la barra a la parte alta del pecho.",
      "Regresa arriba sin soltar de golpe la carga.",
    ],
    cue: "No lleves la barra detrás de la nuca ni conviertas cada repetición en un balanceo.",
  },
  {
    id: "ex-28",
    pattern: "seatedRow",
    grip: "neutro",
    setup:
      "Siéntate frente a la polea baja con pies apoyados y rodillas ligeramente flexionadas. Toma el asa en V con palmas enfrentadas.",
    steps: [
      "Lleva el asa hacia el abdomen acercando los codos a los costados.",
      "Extiende los brazos sin perder el control del tronco.",
    ],
    cue: "No te impulses con un vaivén de la espalda.",
  },
  {
    id: "ex-29",
    pattern: "inclinePullover",
    grip: "neutro",
    setup:
      "Orienta el banco inclinado hacia la polea alta y apoya el pecho. Toma la cuerda con las palmas enfrentadas; ajusta la distancia para liberar el recorrido.",
    steps: [
      "Lleva los brazos en un arco hacia los costados, manteniendo casi fijo el ángulo de los codos.",
      "Regresa hacia la polea con control.",
    ],
    cue: "El banco debe permitir el movimiento sin chocar con la cuerda. Si usas barra, el agarre será prono.",
  },
  {
    id: "ex-30",
    pattern: "inclineCurl",
    grip: "supino",
    setup:
      "Siéntate en un banco inclinado con la espalda apoyada. Deja los brazos a los lados y las palmas hacia delante.",
    steps: [
      "Flexiona los codos sin adelantar los brazos.",
      "Baja con control a un estiramiento cómodo.",
    ],
    cue: "No despegues la espalda del banco ni fuerces el hombro hacia atrás.",
  },
  {
    id: "ex-31",
    pattern: "preacher",
    grip: "prono",
    setup:
      "Apoya los brazos en el banco predicador y toma los tramos de la barra Z con las palmas orientadas hacia abajo.",
    steps: [
      "Flexiona los codos elevando la barra.",
      "Baja lentamente conservando los brazos en el apoyo.",
    ],
    cue: "Mantén las muñecas alineadas; utiliza una carga que no te obligue a doblarlas para subir.",
  },
  {
    id: "ex-32",
    pattern: "overheadTriceps",
    grip: "neutro",
    setup:
      "De espaldas a la polea baja, toma un asa y coloca el brazo junto a la cabeza. Estabiliza tronco y pies.",
    steps: [
      "Extiende el codo llevando la mano hacia arriba.",
      "Flexiona el codo dejando que la mano vuelva detrás de la cabeza.",
    ],
    cue: "Evita abrir las costillas o mover todo el brazo para levantar la carga. Registra cada lado.",
  },
  {
    id: "ex-33",
    pattern: "pushdown",
    grip: "neutro",
    setup:
      "Frente a la polea alta, toma una cuerda con palmas enfrentadas. Mantén los codos cerca del torso.",
    steps: [
      "Estira los codos bajando las manos hacia los costados.",
      "Regresa flexionando los codos con control.",
    ],
    cue: "Si eliges una barra en lugar de cuerda, usa agarre prono y anota el cambio para comparar la misma variante.",
  },
  {
    id: "ex-34",
    pattern: "inclinePress",
    grip: "prono",
    setup:
      "Coloca el banco inclinado bajo la Smith para que la barra baje hacia la parte alta del pecho. Comprueba el recorrido y fija los seguros.",
    steps: [
      "Empuja la barra hacia arriba siguiendo sus guías.",
      "Baja con control hasta un punto cómodo.",
    ],
    cue: "Ajusta primero la posición del banco; no fuerces los hombros para adaptarte a una trayectoria mal alineada.",
  },
  {
    id: "ex-35",
    pattern: "chestMachine",
    grip: "neutro",
    setup:
      "Ajusta el asiento para que las asas queden a la altura del pecho. Apoya la espalda y coloca los pies firmes.",
    steps: [
      "Empuja las asas hacia delante.",
      "Vuelve con control sin dejar que las placas golpeen.",
    ],
    cue: "La orientación de manos depende de las asas: usa las paralelas para neutro o las horizontales para prono.",
  },
  {
    id: "ex-36",
    pattern: "lowFly",
    grip: "neutro",
    setup:
      "Coloca las poleas abajo, toma un asa en cada mano y da un paso al frente con base estable. Mantén una pequeña flexión de codos.",
    steps: [
      "Acerca las manos en diagonal hacia delante y arriba, frente al pecho.",
      "Abre siguiendo el mismo arco con control.",
    ],
    cue: "No conviertas la apertura en un press doblando y estirando los codos en cada repetición.",
  },
  {
    id: "ex-37",
    pattern: "shoulderPress",
    grip: "prono",
    setup:
      "Siéntate con respaldo y pies estables. Coloca las mancuernas a los lados de los hombros, con antebrazos bajo las manos.",
    steps: [
      "Empuja hacia arriba hasta situarlas sobre los hombros.",
      "Baja con control hasta un punto cómodo.",
    ],
    cue: "No choques las mancuernas ni compenses arqueando la espalda. Si eliges palmas enfrentadas, anota la variante neutra.",
  },
  {
    id: "ex-38",
    pattern: "cableLateral",
    grip: "neutro",
    setup:
      "Coloca una polea baja a un lado y toma el asa con la mano más alejada. Mantén el codo ligeramente flexionado.",
    steps: [
      "Eleva el brazo hacia el lado hasta una altura cómoda, cerca de la del hombro.",
      "Baja con control sin que el cable tire del torso.",
    ],
    cue: "Evita inclinarte para ganar impulso. Registra por separado las repeticiones de cada brazo.",
  },
  {
    id: "ex-39",
    pattern: "bentFly",
    grip: "neutro",
    setup:
      "Lleva las caderas atrás, flexiona algo las rodillas y deja las mancuernas bajo el pecho. Mantén el tronco inclinado estable.",
    steps: [
      "Abre los brazos hacia los lados con codos ligeramente flexionados.",
      "Baja las mancuernas con control.",
    ],
    cue: "No te incorpores ni conviertas la apertura en un remo flexionando mucho los codos.",
  },
  {
    id: "ex-40",
    pattern: "crunch",
    grip: "neutro",
    setup:
      "Arrodíllate frente a la polea alta y sujeta la cuerda cerca de la cabeza. Mantén la cadera relativamente estable.",
    steps: [
      "Acerca las costillas a la pelvis flexionando el tronco.",
      "Vuelve despacio a la posición inicial.",
    ],
    cue: "No hagas todo el movimiento doblando la cadera ni tires con los brazos.",
  },
  {
    id: "ex-41",
    pattern: "plank",
    grip: null,
    setup:
      "Apoya antebrazos con codos bajo los hombros y las puntas de los pies en el suelo.",
    steps: [
      "Eleva la pelvis hasta alinear cabeza, tronco y piernas.",
      "Mantén la posición mientras respiras; termina apoyando las rodillas.",
    ],
    cue: "Evita hundir la zona lumbar o levantar demasiado la cadera. Registra el tiempo según tu planificación.",
  },
  {
    id: "ex-42",
    pattern: "pallof",
    grip: "neutro",
    setup:
      "Colócate de lado a una polea a la altura del pecho. Sostén el asa con ambas manos junto al esternón y separa los pies para estabilizarte.",
    steps: [
      "Extiende los brazos al frente sin girar hacia la polea.",
      "Vuelve las manos al pecho manteniendo la orientación del tronco.",
    ],
    cue: "Aquí resistes la rotación: no busques girar el cuerpo. Cambia de lado para trabajar ambas orientaciones.",
  },
  {
    id: "ex-43",
    pattern: "kneeRaise",
    grip: null,
    setup:
      "Sujétate a la estación o apoya los antebrazos en la silla de elevaciones. Empieza con el cuerpo estable y piernas hacia abajo.",
    steps: [
      "Eleva las rodillas hacia el tronco sin balancearte.",
      "Baja despacio hasta recuperar el control de la posición inicial.",
    ],
    cue: "No tomes impulso con las piernas ni dejes caer el cuerpo al bajar.",
  },
  {
    id: "ex-44",
    pattern: "deadbug",
    grip: null,
    setup:
      "Túmbate boca arriba con brazos hacia el techo y caderas y rodillas flexionadas. Estabiliza el tronco y respira.",
    steps: [
      "Aleja lentamente un brazo y la pierna contraria.",
      "Regresa al centro y alterna con el otro lado.",
    ],
    cue: "Acorta el recorrido si pierdes el control de la zona lumbar; no necesitas tocar el suelo.",
  },
  {
    id: "ex-glute-kick-machine",
    pattern: "kickback",
    grip: null,
    setup:
      "Ajusta el apoyo del tronco y coloca una pierna en el soporte de la máquina de patada. Sujeta las asas para estabilizarte.",
    steps: [
      "Empuja hacia atrás extendiendo la cadera según la trayectoria del equipo.",
      "Regresa sin dejar caer la carga.",
    ],
    cue: "No gires la pelvis ni arquees la espalda para empujar más lejos. Anota la carga y repeticiones de cada pierna.",
  },
];
const originals = [...seedExercises, ...gymAdditions];
export function guideFor(exercise: Exercise) {
  const original = originals.find((e) => e.id === exercise.id);
  if (!original || original.name !== exercise.name) return undefined;
  return exerciseGuides.find((guide) => guide.id === exercise.id);
}
export function personalInstruction(exercise: Exercise) {
  const original = originals.find((e) => e.id === exercise.id);
  return original?.instruction.trim() === exercise.instruction.trim()
    ? ""
    : exercise.instruction.trim();
}
export const guideSources = {
  grip: "https://www.ncsf.org/blog/19-grippingforstrength",
  proneCurl:
    "https://www.nasm.org/resource-center/exercise-library/lying-leg-curl",
  seatedCurl:
    "https://www.nasm.org/resource-center/exercise-library/seated-leg-curl",
  splitSquat:
    "https://www.nasm.org/resource-center/exercise-library/bulgarian-split-squat",
  hinge:
    "https://www.nasm.org/resource-center/exercise-library/romanian-deadlift-barbell",
  inclinePress:
    "https://www.nasm.org/resource-center/exercise-library/two-arm-incline-dumbbell-chest-press",
  benchPress:
    "https://www.nasm.org/resource-center/exercise-library/barbell-bench-press",
  chestMachine:
    "https://www.nasm.org/resource-center/exercise-library/chest-press-machine",
  seatedRow:
    "https://www.nasm.org/resource-center/exercise-library/seated-machine-row-close-grip",
  curlSeated:
    "https://www.nasm.org/resource-center/exercise-library/barbell-bicep-curl",
  lowFly:
    "https://www.nasm.org/resource-center/exercise-library/cable-crossover",
  plank: "https://www.nasm.org/resource-center/exercise-library/plank",
  deadbug: "https://www.nasm.org/resource-center/exercise-library/dead-bug",
  calf: "https://www.nasm.org/resource-center/exercise-library/leg-press-calf-raise",
  lateral:
    "https://www.acefitness.org/resources/everyone/exercise-library/26/lateral-raise/",
  pushdown:
    "https://www.acefitness.org/resources/everyone/exercise-library/185/triceps-pushdowns/",
} as Record<string, string>;
