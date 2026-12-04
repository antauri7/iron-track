import { describe, it, expect } from "vitest";
import { seedExercises, gymAdditions } from "../src/seed";
import {
  exerciseGuides,
  guideFor,
  personalInstruction,
} from "../src/exercise-guides";
const exercises = [...seedExercises, ...gymAdditions];
describe("instrucciones visuales de solo consulta", () => {
  it("cubre todo el catálogo con preparación y consejos distintos", () => {
    expect(exerciseGuides).toHaveLength(exercises.length);
    expect(new Set(exerciseGuides.map((g) => g.setup)).size).toBe(
      exercises.length,
    );
    expect(new Set(exerciseGuides.map((g) => g.cue)).size).toBe(
      exercises.length,
    );
    for (const exercise of exercises) {
      const guide = guideFor(exercise);
      expect(guide, exercise.name).toBeDefined();
      expect(guide!.steps).toHaveLength(2);
      expect(guide!.setup).not.toContain("Ajusta el equipo a tu cuerpo.");
    }
  });
  it("distingue agarres y las tres variantes de femoral", () => {
    expect(guideFor(exercises.find((e) => e.id === "ex-14")!)?.grip).toBe(
      "prono",
    );
    expect(guideFor(exercises.find((e) => e.id === "ex-7")!)?.grip).toBe(
      "neutro",
    );
    expect(guideFor(exercises.find((e) => e.id === "ex-11")!)?.grip).toBe(
      "supino",
    );
    expect(
      new Set(
        ["ex-2", "ex-5", "ex-22"].map(
          (id) => guideFor(exercises.find((e) => e.id === id)!)?.pattern,
        ),
      ).size,
    ).toBe(3);
  });
  it("no asigna una guía inventada a ejercicios personalizados o renombrados", () => {
    expect(guideFor({ ...exercises[0], id: "personalizado" })).toBeUndefined();
    expect(
      guideFor({ ...exercises[0], name: "Otro ejercicio" }),
    ).toBeUndefined();
  });
  it("conserva instrucciones personales y snapshots sin modificarlos", () => {
    const exercise = {
      ...exercises[0],
      instruction: "Mi entrenador pide esta variante.",
    };
    const before = JSON.stringify(exercise);
    expect(personalInstruction(exercise)).toBe(exercise.instruction);
    expect(guideFor(exercise)).toBeDefined();
    expect(JSON.stringify(exercise)).toBe(before);
    expect(personalInstruction(exercises[0])).toBe("");
  });
});
