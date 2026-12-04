import ExerciseGuide from "./ExerciseGuide";
import { NavLink, useParams, useSearchParams } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { dateLabel, dayKey } from "./model";
import { physicalSets } from "./engine";
import {
  exerciseNotesInSession,
  previousRoutineSession,
} from "./tracking-engine";
import { ExerciseNoteSummary } from "./PreviousExerciseNotes";
import { Card, Empty, useApp } from "./ui";

export default function RoutinePreview() {
  const { state } = useApp();
  const { routineId = "" } = useParams();
  const [params] = useSearchParams();
  const sessionId = params.get("sesion");
  const selected = sessionId
    ? state.sessions.find(
        (s) => s.id === sessionId && s.routineId === routineId,
      )
    : undefined;
  const routine = state.routines.find((r) => r.id === routineId);
  if ((sessionId && !selected) || (!selected && !routine))
    return (
      <>
        <Empty>No se encontró esta rutina o sesión.</Empty>
        <NavLink className="button" to="/">
          Volver a Inicio
        </NavLink>
      </>
    );
  const previous = previousRoutineSession(
    state.sessions,
    routineId,
    selected?.startedAt,
    selected?.id,
  );
  const rows = selected
    ? selected.exercises.map((ex) => ({
        exercise: ex.exercise,
        plan: ex.plan,
        log: ex,
      }))
    : routine!.exercises.map((plan) => ({
        exercise: state.exercises.find((ex) => ex.id === plan.exerciseId),
        plan,
        log: undefined,
      }));
  const name = selected?.routineName ?? routine!.name;
  const version = selected?.version ?? routine!.version;
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow accent">TU RUTINA · SOLO CONSULTA</p>
          <h1>
            {name}
            <span className="accent">.</span>
          </h1>
          <p>
            {rows.length} ejercicios ·{" "}
            {rows.reduce((n, row) => n + row.plan.sets, 0)} series · versión{" "}
            {version}
          </p>
        </div>
        <NavLink className="button" to="/">
          Volver a Inicio
        </NavLink>
      </div>
      <Card className="routine-preview-info">
        <BookOpen className="accent" size={22} />
        <div>
          <h2>
            {selected
              ? selected.status === "activa"
                ? "Consulta del entrenamiento en curso"
                : "Entrenamiento registrado"
              : "Consulta antes de entrenar"}
          </h2>
          <p>
            {selected
              ? `Registro del ${dateLabel(selected.startedAt)} · ${selected.status}.`
              : "Puedes revisar todos los ejercicios sin iniciar el calentamiento ni el tiempo de sesión."}
          </p>
          <small>
            {selected
              ? "Esta pantalla conserva la planificación de ese registro y no inicia ni reinicia sus relojes."
              : "Abrir esta pantalla no crea una sesión ni pone en marcha ningún cronómetro."}
          </small>
        </div>
      </Card>
      <Card>
        <h2>Anotaciones de la sesión pasada</h2>
        {previous ? (
          <>
            <p>
              {dateLabel(previous.startedAt)} · {previous.routineName} · versión{" "}
              {previous.version}
            </p>
            <small>
              Los comentarios de cada ejercicio aparecen debajo de su nombre. Se
              consulta únicamente la sesión anterior de esta misma rutina.
            </small>
            {previous.notes.trim() && (
              <details>
                <summary>Notas generales de esa sesión</summary>
                <p className="preview-notes-text">{previous.notes}</p>
              </details>
            )}
          </>
        ) : (
          <p>Todavía no hay una sesión anterior guardada de esta rutina.</p>
        )}
      </Card>
      <div className="routine-preview-list">
        {rows.map(({ exercise, plan, log }, index) => (
          <Card key={index} className="routine-preview-exercise">
            <p className="eyebrow accent">
              EJERCICIO {index + 1}
              {exercise ? ` · ${exercise.muscle}` : ""}
            </p>
            <h2>
              {exercise?.name ?? "Ejercicio no disponible en el catálogo"}
            </h2>
            <p>
              {exercise?.equipment}
              {exercise?.unilateral ? " · Repeticiones por cada lado" : ""}
            </p>
            {previous && exercise && (
              <ExerciseNoteSummary
                reference={exerciseNotesInSession(previous, exercise.id)}
              />
            )}
            <div className="badges">
              <span>
                {plan.sets} series · {plan.min}–{plan.max} reps
                {exercise?.unilateral ? " por lado" : ""}
              </span>
              <span>RIR {plan.rir}</span>
              <span>{plan.rest} s descanso</span>
            </div>
            {plan.dropSet && (
              <p className="accent">
                Descendente 8/10/12 · −20 % y −40 % del peso inicial
              </p>
            )}
            {plan.superset && (
              <p className="accent">
                Superserie {plan.superset} · comparte ronda con los demás
                ejercicios del grupo
              </p>
            )}
            {log && (
              <small>
                Este registro: {physicalSets(log.sets)} series efectivas
                realizadas.
              </small>
            )}
            {log?.notes?.trim() && (
              <details>
                <summary>Anotaciones de esta sesión</summary>
                <p className="preview-notes-text">{log.notes}</p>
              </details>
            )}
            {exercise?.instruction && (
              <details>
                <summary>Ver instrucciones del ejercicio</summary>
                <ExerciseGuide exercise={exercise} />
              </details>
            )}
          </Card>
        ))}
      </div>
      <div className="actions">
        <NavLink className="button" to="/entrenar">
          Ver mis rutinas
        </NavLink>
        {selected && selected.status !== "activa" && (
          <NavLink
            className="button"
            to={`/historial?fecha=${dayKey(selected.startedAt)}`}
          >
            Ver registro completo en el historial
          </NavLink>
        )}
      </div>
    </>
  );
}
