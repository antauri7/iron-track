import { type State, type Session, type ProcessGoal, dayKey } from "./model";
import { physicalSets, weekRange } from "./engine";
export function shiftDate(date: string, days: number) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export const hasRecordedWork = (s: Session) =>
  s.status !== "activa" && s.exercises.some((e) => physicalSets(e.sets) > 0);
export function trainingDates(sessions: Session[], start: string, end: string) {
  return [
    ...new Set(
      sessions
        .filter(hasRecordedWork)
        .map((s) => dayKey(s.startedAt))
        .filter((d) => d >= start && d <= end),
    ),
  ].sort();
}
export function goalProgress(state: State, goal: ProcessGoal) {
  let dates: string[];
  if (goal.metric === "trainingDays")
    dates = trainingDates(state.sessions, goal.start, goal.end);
  else if (goal.metric === "measurementDays")
    dates = [
      ...new Set(
        state.measurements
          .filter((m) => Object.keys(m.values).length > 0)
          .map((m) => m.date)
          .filter((d) => d >= goal.start && d <= goal.end),
      ),
    ];
  else
    dates = [
      ...new Set(
        (state.weeklyReviews ?? [])
          .filter((r) =>
            [r.wins, r.challenge, r.nextStep].some((t) => t.trim()),
          )
          .map((r) => r.weekStart)
          .filter(
            (d) =>
              d >= weekRange(goal.start).start &&
              d <= weekRange(goal.end).start,
          ),
      ),
    ];
  return {
    count: dates.length,
    percent: Math.min(100, Math.round((dates.length / goal.target) * 100)),
    complete: dates.length >= goal.target,
  };
}
export function weekDays(state: State, date: string) {
  const { start } = weekRange(date);
  return Array.from({ length: 7 }, (_, i) => {
    const date = shiftDate(start, i),
      day = (i + 1) % 7;
    return {
      date,
      planned: state.routines.some((r) => !r.archived && r.day === day),
      sessions: state.sessions.filter(
        (s) => hasRecordedWork(s) && dayKey(s.startedAt) === date,
      ).length,
    };
  });
}

/** Latest earlier workout containing this exercise, even if its machine changed.
 * Empty notes in that workout deliberately hide older, potentially stale notes.
 */
export function previousExerciseNotes(
  sessions: Session[],
  active: Session,
  exerciseId: string,
) {
  const previous = sessions
    .filter(
      (s) =>
        s.id !== active.id &&
        s.status !== "activa" &&
        Date.parse(s.startedAt) < Date.parse(active.startedAt),
    )
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
    .find((s) => s.exercises.some((ex) => ex.exercise.id === exerciseId));
  return previous ? exerciseNotesInSession(previous, exerciseId) : null;
}

export function exerciseNotesInSession(previous: Session, exerciseId: string) {
  const matches = previous.exercises.filter(
    (ex) => ex.exercise.id === exerciseId,
  );
  const notes: { label: string; text: string }[] = [];
  matches.forEach((ex, block) => {
    const prefix = matches.length > 1 ? `Bloque ${block + 1} · ` : "";
    if (ex.notes?.trim())
      notes.push({ label: `${prefix}Ejercicio`, text: ex.notes.trim() });
    ex.sets.forEach((set, index) => {
      if (set.notes.trim())
        notes.push({
          label: `${prefix}Serie ${index + 1}${set.side === "ambos" ? "" : set.side === "izquierdo" ? " · izquierda" : " · derecha"}`,
          text: set.notes.trim(),
        });
    });
  });
  return notes.length
    ? {
        session: previous,
        notes,
        equipment: [
          ...new Set(
            matches.map((ex) => ex.machine.trim() || ex.exercise.equipment),
          ),
        ].join(" · "),
      }
    : null;
}

export function previousRoutineSession(
  sessions: Session[],
  routineId: string,
  before = new Date().toISOString(),
  excludeId?: string,
) {
  return sessions
    .filter(
      (s) =>
        s.routineId === routineId &&
        s.id !== excludeId &&
        s.status !== "activa" &&
        Date.parse(s.startedAt) < Date.parse(before),
    )
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))[0];
}
