import { textEntryProps } from "./text-entry";
import { useState } from "react";
import type { SessionExercise } from "./model";
import { substituteExercise } from "./engine";
import { useApp, Field } from "./ui";

export default function SubstituteExercise({
  current,
  onClose,
  onApply,
}: {
  current: SessionExercise;
  onClose: () => void;
  onApply: (exercise: SessionExercise) => Promise<void>;
}) {
  const { state, notify } = useApp();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [reason, setReason] = useState("Equipo ocupado");
  const [saving, setSaving] = useState(false);
  const hasCompleted = current.sets.some((s) => s.status === "completada");
  const alternatives = state.exercises
    .filter(
      (ex) =>
        ex.id !== current.exercise.id &&
        `${ex.name} ${ex.muscle} ${ex.equipment}`
          .toLocaleLowerCase("es")
          .includes(query.toLocaleLowerCase("es")),
    )
    .sort(
      (a, b) =>
        Number(b.muscle === current.exercise.muscle) -
          Number(a.muscle === current.exercise.muscle) ||
        a.name.localeCompare(b.name),
    );
  const replacement = state.exercises.find((ex) => ex.id === selected);
  return (
    <div className="modal-backdrop">
      <form
        className="modal substitution-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="substitution-title"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!replacement || saving || hasCompleted) return;
          setSaving(true);
          try {
            await onApply(substituteExercise(current, replacement, reason));
          } catch (error) {
            notify(
              error instanceof Error
                ? error.message
                : "No se pudo cambiar el ejercicio.",
            );
          } finally {
            setSaving(false);
          }
        }}
      >
        <h2 id="substitution-title">Cambiar ejercicio por hoy</h2>
        <p>
          En lugar de <strong>{current.exercise.name}</strong>. La rutina base
          se conserva.
        </p>
        {hasCompleted ? (
          <p className="alert">
            Este ejercicio ya tiene series realizadas. Para conservarlas con el
            equipo correcto, cambia un ejercicio que aún no hayas realizado.
          </p>
        ) : (
          <>
            <Field label="Buscar alternativa">
              <input
                {...textEntryProps}
                aria-label="Buscar alternativa"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Nombre, músculo o equipo"
              />
            </Field>
            <Field label="Ejercicio alternativo">
              <select
                aria-label="Ejercicio alternativo"
                required
                value={selected}
                onChange={(event) => setSelected(event.target.value)}
              >
                <option value="">Elige un ejercicio</option>
                {alternatives.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name} · {ex.muscle}
                  </option>
                ))}
              </select>
            </Field>
            {!alternatives.length && (
              <p>No hay coincidencias. Prueba otro nombre o equipo.</p>
            )}
            <small>
              Primero aparecen ejercicios del mismo grupo muscular. Revisa la
              técnica y el equipo antes de elegir.
            </small>
            <Field label="Motivo del cambio">
              <textarea
                {...textEntryProps}
                aria-label="Motivo del cambio"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Equipo ocupado, máquina no disponible…"
              />
            </Field>
            {replacement && (
              <div className="substitution-preview">
                <strong>{replacement.name}</strong>
                <p>
                  {replacement.equipment} ·{" "}
                  {replacement.unilateral
                    ? "Registro por lado"
                    : "Registro bilateral"}
                </p>
                <p>
                  {current.plan.sets} series · {current.plan.min}–
                  {current.plan.max} reps · RIR {current.plan.rir} ·{" "}
                  {current.plan.rest} s
                </p>
              </div>
            )}
            <p>
              Se conserva el objetivo de series, repeticiones y descanso. Las
              cargas empiezan en blanco; los datos que ya capturaste quedan en
              el registro del cambio.
            </p>
          </>
        )}
        <div className="actions">
          <button type="button" disabled={saving} onClick={onClose}>
            Volver sin cambiar
          </button>
          {!hasCompleted && (
            <button className="primary" disabled={saving || !replacement}>
              {saving ? "Guardando…" : "Usar solo en esta sesión"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
