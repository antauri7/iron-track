import type { SetLog } from "./model";
import { Field, Num, fromKg, toKg } from "./ui";
export default function DropSetEditor({
  set,
  index,
  unit,
  edit,
}: {
  set: SetLog;
  index: number;
  unit: "kg" | "lb";
  edit: (fn: (set: SetLog) => void) => void;
}) {
  return (
    <div className="drop-editor">
      <strong>
        Serie descendente ·{" "}
        {[set.reps ?? "—", ...set.segments.map((segment) => segment.reps)].join(
          " + ",
        )}{" "}
        reps
      </strong>
      <small>
        La carga inicial está en la fila de arriba. Los tramos siguientes forman
        parte de la misma serie.
      </small>
      {set.dropPreset && (
        <small>
          Al ingresar la carga inicial se calculan −20 % y −40 % de ese peso.
          Puedes corregir cada tramo para adaptarlo a tu máquina.
        </small>
      )}
      {set.segments.map((segment, j) => (
        <div className="drop-segment" key={j}>
          <span>Tramo {j + 2}</span>
          <Field label={`Carga (${unit})`}>
            <Num
              label={`Carga tramo ${j + 2} serie ${index + 1}`}
              value={
                set.weight === null && segment.weight === 0
                  ? null
                  : fromKg(segment.weight, unit)
              }
              onChange={(value) =>
                edit((s) => {
                  delete s.dropPreset;
                  s.segments[j].weight = toKg(value, unit) ?? 0;
                })
              }
            />
          </Field>
          <Field label="Reps">
            <Num
              label={`Reps tramo ${j + 2} serie ${index + 1}`}
              value={segment.reps}
              min={1}
              step="1"
              max={1000}
              onChange={(value) =>
                edit((s) => {
                  delete s.dropPreset;
                  s.segments[j].reps = value ?? 1;
                })
              }
            />
          </Field>
          <button
            aria-label={`Quitar tramo ${j + 2} serie ${index + 1}`}
            onClick={() =>
              edit((s) => {
                delete s.dropPreset;
                s.segments.splice(j, 1);
              })
            }
          >
            Quitar
          </button>
        </div>
      ))}
      <button
        onClick={() =>
          edit((s) => {
            delete s.dropPreset;
            s.segments.push({ weight: 0, reps: 1 });
          })
        }
      >
        Agregar tramo
      </button>
    </div>
  );
}
