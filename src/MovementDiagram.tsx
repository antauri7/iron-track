import { useId } from "react";

type Point = [number, number];
type Pose = {
  head: Point;
  shoulder: Point;
  hip: Point;
  knee: Point;
  foot: Point;
  elbow: Point;
  hand: Point;
  otherKnee?: Point;
  otherFoot?: Point;
  otherElbow?: Point;
  otherHand?: Point;
};
type Scene = {
  start: Pose;
  end: Pose;
  equipment?: string;
  support?: string;
  front?: boolean;
};
const stand: Pose = {
  head: [80, 30],
  shoulder: [80, 52],
  hip: [80, 113],
  knee: [82, 153],
  foot: [82, 192],
  elbow: [85, 84],
  hand: [85, 114],
};
const sit: Pose = {
  ...stand,
  hip: [80, 116],
  knee: [119, 116],
  foot: [125, 173],
};
const bent: Pose = {
  ...stand,
  head: [119, 58],
  shoulder: [105, 74],
  hip: [65, 117],
  knee: [91, 151],
  foot: [79, 192],
  elbow: [111, 104],
  hand: [116, 136],
};
const supine: Pose = {
  head: [38, 100],
  shoulder: [57, 110],
  hip: [111, 110],
  knee: [138, 144],
  foot: [138, 185],
  elbow: [75, 78],
  hand: [63, 57],
};
const incline: Pose = {
  ...supine,
  head: [52, 65],
  shoulder: [61, 86],
  hip: [90, 131],
  knee: [129, 132],
  foot: [139, 181],
  elbow: [86, 68],
  hand: [83, 43],
};
const front: Pose = {
  ...stand,
  shoulder: [90, 55],
  hip: [90, 116],
  knee: [72, 154],
  foot: [64, 192],
  otherKnee: [108, 154],
  otherFoot: [116, 192],
  elbow: [64, 86],
  hand: [59, 115],
  otherElbow: [116, 86],
  otherHand: [121, 115],
};
const prone: Pose = {
  head: [140, 94],
  shoulder: [121, 103],
  hip: [76, 113],
  knee: [42, 119],
  foot: [15, 147],
  elbow: [131, 132],
  hand: [148, 126],
};
function sceneFor(pattern: string): Scene {
  switch (pattern) {
    case "squat":
    case "sumo":
      return {
        start: stand,
        end: {
          ...stand,
          head: [91, 71],
          shoulder: [91, 93],
          hip: [63, 139],
          knee: [108, 153],
          foot: [82, 192],
          elbow: [97, 119],
          hand: [89, 142],
        },
        equipment: pattern === "squat" ? "hack" : "weight",
      };
    case "splitSquat":
      return {
        start: {
          ...stand,
          knee: [105, 152],
          foot: [114, 192],
          otherKnee: [44, 139],
          otherFoot: [25, 129],
        },
        end: {
          ...stand,
          head: [80, 65],
          shoulder: [80, 87],
          hip: [80, 143],
          knee: [115, 148],
          foot: [114, 192],
          otherKnee: [42, 176],
          otherFoot: [25, 129],
          elbow: [85, 116],
          hand: [85, 145],
        },
        equipment: "weight",
        support: "M12 137h28v6H12z M17 143v49",
      };
    case "proneCurl":
      return {
        start: prone,
        end: { ...prone, foot: [31, 78] },
        equipment: "roller",
        support: "M39 125L125 108 M50 123v69 M120 111v81",
      };
    case "standingCurl":
      return {
        start: stand,
        end: { ...stand, knee: [80, 153], foot: [42, 138] },
        equipment: "roller",
        support: "M113 80v112 M113 81h27",
      };
    case "legExtension":
      return {
        start: sit,
        end: { ...sit, foot: [159, 116] },
        equipment: "roller",
        support: "M63 65v62h62 M74 127v65",
      };
    case "seatedCurl":
      return {
        start: { ...sit, foot: [159, 116] },
        end: sit,
        equipment: "roller",
        support: "M63 65v62h62 M74 127v65",
      };
    case "calf":
      return {
        start: { ...stand, foot: [82, 190] },
        end: {
          ...stand,
          head: [80, 19],
          shoulder: [80, 41],
          hip: [80, 102],
          knee: [82, 142],
          foot: [91, 183],
          elbow: [85, 73],
          hand: [85, 103],
        },
        support: "M70 195h39v9H70z",
      };
    case "pulldown":
      return {
        start: { ...sit, elbow: [96, 23], hand: [115, 8] },
        end: { ...sit, elbow: [105, 86], hand: [117, 57] },
        equipment: "highCable",
        support: "M67 126h61 M75 126v66 M96 109h27",
      };
    case "tbar":
      return {
        start: bent,
        end: { ...bent, elbow: [78, 78], hand: [87, 103] },
        equipment: "tbar",
      };
    case "supportedRow":
      return {
        start: { ...bent, elbow: [105, 111], hand: [106, 146] },
        end: { ...bent, elbow: [68, 80], hand: [85, 110] },
        equipment: "weight",
        support: "M55 131L114 73 M68 117v75",
      };
    case "seatedRow":
    case "wideRow":
      return {
        start: { ...sit, elbow: [113, 63], hand: [153, 70] },
        end: { ...sit, elbow: [66, 88], hand: [100, 91] },
        equipment: "lowCable",
        support: "M65 127h37 M75 127v65",
      };
    case "pullover":
      return {
        start: { ...bent, elbow: [137, 59], hand: [163, 39] },
        end: { ...bent, elbow: [92, 107], hand: [83, 144] },
        equipment: "highCable",
      };
    case "inclinePullover":
      return {
        start: { ...bent, elbow: [137, 59], hand: [163, 39] },
        end: { ...bent, elbow: [92, 107], hand: [83, 144] },
        equipment: "highCable",
        support: "M55 131L114 73 M68 117v75",
      };
    case "preacher":
      return {
        start: { ...sit, elbow: [114, 86], hand: [141, 119] },
        end: { ...sit, elbow: [114, 86], hand: [119, 48] },
        equipment: "weight",
        support: "M98 78l51 45 M120 102v90 M62 127h40",
      };
    case "curlSeated":
    case "inclineCurl":
      return {
        start: sit,
        end: { ...sit, elbow: [85, 84], hand: [107, 56] },
        equipment: "weight",
        support:
          pattern === "inclineCurl"
            ? "M59 59L76 129h40 M76 129v63"
            : "M62 63v64h55 M72 127v65",
      };
    case "skull":
      return {
        start: { ...supine, elbow: [58, 71], hand: [58, 29] },
        end: { ...supine, elbow: [58, 71], hand: [25, 86] },
        equipment: "bar",
        support: "M22 120h99 M35 120v72 M110 120v72",
      };
    case "pushdown":
      return {
        start: { ...stand, elbow: [87, 86], hand: [117, 65] },
        end: { ...stand, elbow: [87, 86], hand: [91, 121] },
        equipment: "highCable",
      };
    case "inclinePress":
      return {
        start: incline,
        end: { ...incline, elbow: [78, 51], hand: [95, 18] },
        equipment: "weight",
        support: "M38 76L83 145h45 M82 145v47",
      };
    case "benchPress":
      return {
        start: supine,
        end: { ...supine, elbow: [57, 70], hand: [57, 28] },
        equipment: "bar",
        support: "M22 120h99 M35 120v72 M110 120v72",
      };
    case "chestMachine":
      return {
        start: { ...sit, elbow: [75, 85], hand: [103, 64] },
        end: { ...sit, elbow: [114, 57], hand: [151, 59] },
        equipment: "weight",
        support: "M63 59v68h60 M74 127v65",
      };
    case "shoulderPress":
      return {
        start: {
          ...front,
          elbow: [48, 65],
          hand: [48, 32],
          otherElbow: [132, 65],
          otherHand: [132, 32],
        },
        end: {
          ...front,
          elbow: [68, 24],
          hand: [76, 8],
          otherElbow: [112, 24],
          otherHand: [104, 8],
        },
        front: true,
        equipment: "weight",
        support: "M70 126h40 M78 126v66",
      };
    case "lowFly":
      return {
        start: front,
        end: {
          ...front,
          elbow: [73, 75],
          hand: [87, 60],
          otherElbow: [107, 75],
          otherHand: [93, 60],
        },
        front: true,
        equipment: "lowCable",
      };
    case "flyMachine":
    case "reverseFly":
      return {
        start: {
          ...front,
          elbow: [40, 65],
          hand: [19, 53],
          otherElbow: [140, 65],
          otherHand: [161, 53],
        },
        end: {
          ...front,
          elbow: [73, 75],
          hand: [87, 60],
          otherElbow: [107, 75],
          otherHand: [93, 60],
        },
        front: true,
        equipment: "weight",
        support: "M70 126h40 M78 126v66",
      };
    case "lateral":
    case "cableLateral":
      return {
        start: front,
        end: {
          ...front,
          elbow: [48, 60],
          hand: [14, 67],
          otherElbow: [132, 60],
          otherHand: [166, 67],
        },
        front: true,
        equipment: pattern === "lateral" ? "weight" : "lowCable",
      };
    case "hinge":
      return {
        start: { ...stand, hand: [87, 116] },
        end: { ...bent, elbow: [108, 111], hand: [111, 151] },
        equipment: "bar",
      };
    case "kickback":
      return {
        start: stand,
        end: { ...stand, knee: [46, 145], foot: [21, 173] },
        equipment: "ankleCable",
        support: "M117 82v110 M117 82h32",
      };
    case "overheadTriceps":
      return {
        start: { ...stand, elbow: [86, 20], hand: [61, 53] },
        end: { ...stand, elbow: [86, 20], hand: [93, 4] },
        equipment: "lowCable",
      };
    case "bentFly":
      return {
        start: { ...bent, otherElbow: [103, 108], otherHand: [101, 140] },
        end: {
          ...bent,
          elbow: [136, 79],
          hand: [166, 75],
          otherElbow: [81, 64],
          otherHand: [54, 49],
        },
        equipment: "weight",
      };
    case "crunch":
      return {
        start: {
          ...sit,
          knee: [111, 166],
          foot: [70, 190],
          elbow: [113, 72],
          hand: [92, 47],
        },
        end: {
          ...sit,
          head: [110, 95],
          shoulder: [98, 111],
          hip: [79, 141],
          knee: [111, 166],
          foot: [70, 190],
          elbow: [125, 122],
          hand: [119, 94],
        },
        equipment: "highCable",
      };
    case "plank":
      return {
        start: {
          head: [139, 94],
          shoulder: [120, 109],
          hip: [77, 134],
          knee: [56, 164],
          foot: [17, 184],
          elbow: [126, 177],
          hand: [153, 189],
        },
        end: {
          head: [139, 94],
          shoulder: [120, 109],
          hip: [77, 134],
          knee: [48, 158],
          foot: [17, 184],
          elbow: [126, 177],
          hand: [153, 189],
        },
      };
    case "pallof":
      return {
        start: { ...stand, elbow: [98, 79], hand: [106, 60] },
        end: { ...stand, elbow: [117, 55], hand: [151, 55] },
        equipment: "sideCable",
      };
    case "kneeRaise":
      return {
        start: { ...stand, elbow: [102, 20], hand: [114, 4] },
        end: {
          ...stand,
          knee: [122, 115],
          foot: [126, 154],
          elbow: [102, 20],
          hand: [114, 4],
        },
        support: "M84 3h58 M141 3v189",
      };
    case "deadbug":
      return {
        start: {
          ...supine,
          knee: [111, 63],
          foot: [156, 63],
          elbow: [57, 75],
          hand: [57, 38],
          otherKnee: [116, 68],
          otherFoot: [157, 68],
        },
        end: {
          ...supine,
          knee: [139, 126],
          foot: [174, 145],
          elbow: [29, 103],
          hand: [7, 110],
          otherKnee: [111, 63],
          otherFoot: [156, 63],
          otherElbow: [57, 75],
          otherHand: [57, 38],
        },
      };
    default:
      return { start: stand, end: stand };
  }
}
function Figure({
  pose: p,
  equipment,
  support,
}: {
  pose: Pose;
  equipment?: string;
  support?: string;
}) {
  const point = (v: Point) => v.join(",");
  const limb = (points: Point[], color: string, key: string) => (
    <polyline
      key={key}
      points={points.map(point).join(" ")}
      fill="none"
      stroke={color}
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
  return (
    <>
      <path d="M8 199H177" stroke="#334155" strokeWidth="2" />
      {support && (
        <path
          d={support}
          fill="none"
          stroke="#64748b"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {equipment?.includes("Cable") && (
        <>
          <path d="M177 10V192" stroke="#475569" strokeWidth="5" />
          <path
            d={`M177 ${equipment === "highCable" ? 10 : equipment === "sideCable" ? 60 : 190}L${equipment === "ankleCable" ? point(p.foot) : point(p.hand)}`}
            stroke="#4bbce8"
            strokeWidth="2"
          />
        </>
      )}
      {equipment === "hack" && (
        <path d="M45 30L24 174 M55 192h68" stroke="#64748b" strokeWidth="6" />
      )}
      {p.otherKnee &&
        limb([p.hip, p.otherKnee, p.otherFoot!], "#52798a", "far-leg")}
      {p.otherElbow &&
        limb([p.shoulder, p.otherElbow, p.otherHand!], "#52798a", "far-arm")}
      {limb([p.shoulder, p.hip, p.knee, p.foot], "#90a7bc", "body")}
      {limb([p.shoulder, p.elbow, p.hand], "#B9F34B", "arm")}
      <circle cx={p.head[0]} cy={p.head[1]} r="12" fill="#90a7bc" />
      {[p.hip, p.knee, p.elbow].map((v, i) => (
        <circle key={i} cx={v[0]} cy={v[1]} r="3" fill="#080c12" />
      ))}
      {["weight", "bar", "tbar"].includes(equipment || "") && (
        <g stroke="#4bbce8" strokeWidth="5" strokeLinecap="round">
          <path d={`M${p.hand[0] - 11} ${p.hand[1]}h22`} />
          <path
            d={`M${p.hand[0] - 11} ${p.hand[1] - 7}v14 M${p.hand[0] + 11} ${p.hand[1] - 7}v14`}
          />
          {p.otherHand && (
            <path d={`M${p.otherHand[0] - 8} ${p.otherHand[1]}h16`} />
          )}
        </g>
      )}
      {equipment === "tbar" && (
        <path
          d={`M${point(p.hand)}L165 195`}
          stroke="#4bbce8"
          strokeWidth="4"
        />
      )}
      {equipment === "roller" && (
        <circle cx={p.foot[0]} cy={p.foot[1]} r="8" fill="#4bbce8" />
      )}
    </>
  );
}
export default function MovementDiagram({
  pattern,
  name,
}: {
  pattern: string;
  name: string;
}) {
  const id = useId();
  const scene = sceneFor(pattern);
  const reverse = pattern === "reverseFly";
  const poses = reverse ? [scene.end, scene.start] : [scene.start, scene.end];
  return (
    <figure className="movement-diagram">
      <div className="movement-poses">
        {poses.map((pose, i) => (
          <div key={i}>
            <span>
              {i === 0
                ? "1 · Posición inicial"
                : pattern === "plank"
                  ? "2 · Mantén la posición"
                  : "2 · Movimiento"}
            </span>
            <svg
              viewBox="0 0 185 210"
              role="img"
              aria-labelledby={`${id}-${i}`}
            >
              <title id={`${id}-${i}`}>
                {name}:{" "}
                {i === 0 ? "posición inicial" : "posición de movimiento"}
              </title>
              <Figure
                pose={pose}
                equipment={scene.equipment}
                support={scene.support}
              />
            </svg>
          </div>
        ))}
      </div>
      <figcaption>
        Esquema del patrón de movimiento. El equipo y el recorrido pueden
        variar; sigue los pasos de esta ficha para tu variante.
      </figcaption>
    </figure>
  );
}
