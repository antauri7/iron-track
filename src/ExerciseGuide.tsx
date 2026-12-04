import "./exercise-guide.css";
import { useId } from "react";
import type { Exercise } from "./model";
import {
  guideFor,
  guideSources,
  personalInstruction,
  type Grip,
} from "./exercise-guides";
import MovementDiagram from "./MovementDiagram";

function GripHand({ kind, mirror = false }: { kind: Grip; mirror?: boolean }) {
  return (
    <g transform={mirror ? "translate(150 0) scale(-1 1)" : undefined}>
      {kind === "neutro" ? (
        <>
          <path
            d="M57 99V62q-5-20 4-25q8-2 10 15l6 25v22"
            fill="#284c63"
            stroke="#4bbce8"
            strokeWidth="3"
          />
          <path
            d="M62 60V24q0-10 7-10t7 10v43"
            fill="#B9F34B"
            stroke="#080c12"
            strokeWidth="2"
          />
          <path
            d="M55 69q-5-12 2-16q8-4 12 9l5 15"
            fill="#284c63"
            stroke="#4bbce8"
            strokeWidth="3"
          />
        </>
      ) : (
        <>
          <path
            d="M50 99V71l-14-20q-6-10 0-14q7-4 14 9V25q0-10 6-10q6 0 6 10v20-28q0-10 6-10q6 0 6 10v27-24q0-10 6-10q6 0 6 10v25-19q0-9 6-9q6 0 6 9v44q0 15-12 29"
            fill={kind === "supino" ? "#B9F34B" : "#284c63"}
            stroke="#4bbce8"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {kind === "supino" ? (
            <path
              d="M57 63q17-10 28 1 M58 75q12 8 24 0"
              fill="none"
              stroke="#304321"
              strokeWidth="2"
            />
          ) : (
            <g fill="#b5d8e8">
              <rect x="51" y="24" width="9" height="8" rx="3" />
              <rect x="63" y="17" width="9" height="8" rx="3" />
              <rect x="75" y="20" width="9" height="8" rx="3" />
              <rect x="87" y="26" width="9" height="8" rx="3" />
            </g>
          )}
        </>
      )}
    </g>
  );
}
export function GripGlossary({ recommended }: { recommended?: Grip }) {
  const id = useId();
  const entries: [Grip, string, string][] = [
    ["prono", "Prono", "Palmas hacia el suelo. Se ve el dorso."],
    ["supino", "Supino", "Palmas hacia el techo. Se ve la palma."],
    ["neutro", "Neutro", "Palmas enfrentadas y pulgares arriba."],
  ];
  return (
    <section className="grip-glossary" aria-label="Guía de agarres">
      <h4>¿Cómo van las manos?</h4>
      <p>
        Referencia: codos flexionados y antebrazos al frente. Al elevar los
        brazos cambia la orientación respecto al suelo, pero el agarre conserva
        su nombre.
      </p>
      <div className="grip-options">
        {entries.map(([kind, label, description]) => (
          <figure
            key={kind}
            className={kind === recommended ? "recommended" : ""}
          >
            <svg
              viewBox="0 0 150 108"
              role="img"
              aria-labelledby={`${id}-${kind}`}
            >
              <title id={`${id}-${kind}`}>
                {label}: {description}
              </title>
              <GripHand kind={kind} />
              {kind === "neutro" && <GripHand kind={kind} mirror />}
            </svg>
            <figcaption>
              <strong>{label}</strong>
              {kind === recommended && (
                <span className="grip-selected">En esta variante</span>
              )}
              <span>{description}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
export default function ExerciseGuide({ exercise }: { exercise: Exercise }) {
  const guide = guideFor(exercise);
  const own = personalInstruction(exercise);
  const source = guide && guideSources[guide.pattern];
  if (!guide)
    return (
      <div className="specific-guide">
        <h4>Tus instrucciones</h4>
        <p>
          {exercise.instruction ||
            "Todavía no hay instrucciones para este ejercicio personalizado."}
        </p>
        <details>
          <summary>Consultar tipos de agarre</summary>
          <GripGlossary />
        </details>
      </div>
    );
  return (
    <div className="specific-guide">
      <MovementDiagram pattern={guide.pattern} name={exercise.name} />
      <h4>Prepara la posición</h4>
      <p>{guide.setup}</p>
      <h4>Cómo realizarlo</h4>
      <ol>
        {guide.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <div className="guide-cue">
        <strong>En qué fijarte</strong>
        <p>{guide.cue}</p>
      </div>
      {guide.grip && <GripGlossary recommended={guide.grip} />}
      {own && (
        <div className="guide-personal">
          <h4>Tus instrucciones personales</h4>
          <p>{own}</p>
        </div>
      )}
      <small>
        Usa un recorrido que puedas controlar y detente si aparece dolor.
      </small>
      <details className="guide-sources">
        <summary>Referencias de la guía</summary>
        <p>
          Ilustraciones originales y esquemáticas. Las variantes de máquina o
          accesorios adaptan el patrón base; no representan un modelo de equipo
          concreto.
        </p>
        {source && (
          <a href={source} target="_blank" rel="noreferrer">
            Referencia del patrón base ·{" "}
            {source.includes("acefitness") ? "ACE" : "NASM"}
          </a>
        )}
        {guide.grip && (
          <a href={guideSources.grip} target="_blank" rel="noreferrer">
            Tipos de agarre · NCSF
          </a>
        )}
        {!source && (
          <p>
            Consulta la configuración del fabricante para los apoyos y la
            trayectoria de tu máquina.
          </p>
        )}
      </details>
    </div>
  );
}
