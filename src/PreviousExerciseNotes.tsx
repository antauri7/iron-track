import { MessageSquareText } from "lucide-react";
import { dateLabel, type Session } from "./model";
import {
  previousExerciseNotes,
  exerciseNotesInSession,
} from "./tracking-engine";
export default function PreviousExerciseNotes({
  sessions,
  active,
  exerciseId,
}: {
  sessions: Session[];
  active: Session;
  exerciseId: string;
}) {
  const reference = previousExerciseNotes(sessions, active, exerciseId);
  return <ExerciseNoteSummary reference={reference} />;
}

export function ExerciseNoteSummary({
  reference,
}: {
  reference: ReturnType<typeof exerciseNotesInSession>;
}) {
  if (!reference) return null;
  return (
    <section
      className="previous-exercise-notes"
      aria-label="Anotaciones del entrenamiento anterior"
    >
      <div className="previous-notes-heading">
        <MessageSquareText size={18} />
        <strong>Lo que anotaste la última vez</strong>
      </div>
      <small>
        {dateLabel(reference.session.startedAt)} ·{" "}
        {reference.session.routineName}
      </small>
      <p className="previous-notes-preview">
        {reference.notes
          .map((note) => `${note.label}: ${note.text}`)
          .join("\n")}
      </p>
      <details>
        <summary>Ver anotaciones completas</summary>
        <small>Equipo registrado: {reference.equipment}</small>
        {reference.notes.map((note, i) => (
          <div className="previous-note" key={i}>
            <strong>{note.label}</strong>
            <p>{note.text}</p>
          </div>
        ))}
      </details>
    </section>
  );
}
