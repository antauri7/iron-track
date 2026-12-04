import "fake-indexeddb/auto";
import { describe, it, expect } from "vitest";
import { seedRoutines, seedExercises, initialState } from "../src/seed";
import {
  createSession,
  physicalSets,
  tonnage,
  progression,
  warmup,
  e1rm,
  remaining,
  plannedVolume,
  comparable,
  weekRange,
} from "../src/engine";
import { blankSet } from "../src/model";
import { validateBackup, IronDB } from "../src/storage";
describe("programa y cálculos", () => {
  it("distribuye las 113 series en seis días", () =>
    expect(
      seedRoutines.map((r) => r.exercises.reduce((n, e) => n + e.sets, 0)),
    ).toEqual([18, 21, 17, 20, 21, 16]));
  it("calcula volúmenes directos sin confundir plan e historial", () => {
    expect(plannedVolume(seedRoutines, seedExercises, "Espalda")).toBe(20);
    expect(plannedVolume(seedRoutines, seedExercises, "Pecho")).toBe(18);
    expect(plannedVolume(seedRoutines, seedExercises, "Bíceps")).toBe(12);
    expect(plannedVolume(seedRoutines, seedExercises, "Tríceps")).toBe(10);
  });
  it("preserva el snapshot del programa", () => {
    const routine = structuredClone(seedRoutines[0]);
    const s = createSession(routine, seedExercises);
    routine.exercises[0].rest = 5;
    expect(s.exercises[0].plan.rest).toBe(180);
  });
  it("cuenta lados por pares sin duplicar series, y excluye aproximaciones", () => {
    const logs = [
      {
        ...blankSet(),
        status: "completada" as const,
        side: "izquierdo" as const,
      },
      {
        ...blankSet(),
        status: "completada" as const,
        side: "derecho" as const,
      },
      { ...blankSet("Aproximación"), status: "completada" as const },
    ];
    expect(physicalSets(logs)).toBe(1);
  });
  it("drop set suma tonelaje pero cuenta una sola serie", () => {
    const e = createSession(seedRoutines[0], seedExercises).exercises[0];
    e.sets = [
      {
        ...blankSet("Descendente"),
        status: "completada",
        weight: 100,
        reps: 8,
        segments: [{ weight: 70, reps: 5 }],
      },
    ];
    expect(physicalSets(e.sets)).toBe(1);
    expect(tonnage(e)).toBe(1150);
  });
  it("distingue peso por mancuerna", () => {
    const e = createSession(seedRoutines[2], seedExercises).exercises[0];
    e.sets = [{ ...blankSet(), weight: 20, reps: 10, status: "completada" }];
    e.weightMode = "por mancuerna";
    expect(tonnage(e)).toBe(400);
    e.sets[0].side = "derecho";
    expect(tonnage(e)).toBe(200);
  });
  it("no compara máquinas distintas", () => {
    const a = createSession(seedRoutines[0], seedExercises).exercises[0];
    const b = structuredClone(a);
    b.machine = "otra";
    expect(comparable(a, b)).toBe(false);
  });
  it("progresión requiere todas las series, RIR, técnica y ausencia de dolor", () => {
    const e = createSession(seedRoutines[2], seedExercises).exercises[0];
    e.sets.forEach((s) =>
      Object.assign(s, { weight: 30, reps: 8, rir: 2, status: "completada" }),
    );
    expect(progression(e, 2.5).increase).toBe(false);
    e.technique = true;
    expect(progression(e, 2.5).weight).toBe(32.5);
    e.pain = true;
    expect(progression(e, 2.5).increase).toBe(false);
    e.pain = false;
    e.sets[0].reps = 7;
    expect(progression(e, 2.5).increase).toBe(false);
  });
  it("calcula aproximaciones con redondeo y limita estimaciones de 1RM", () => {
    expect(warmup(100, 2.5)).toEqual([40, 60, 80]);
    expect(e1rm(100, 6)).toBe(120);
    expect(e1rm(100, 12)).toBeNull();
  });
  it("temporizador utiliza fecha absoluta y pausa persistible", () => {
    const rest = { end: 100000, target: 180, started: 0 };
    expect(remaining(rest, 40000)).toBe(60);
    expect(remaining(rest, 200000)).toBe(0);
    expect(remaining({ ...rest, remaining: 35 }, 200000)).toBe(35);
  });
  it("semana inicia en lunes incluso el domingo", () =>
    expect(weekRange("2026-11-29")).toEqual({
      start: "2026-11-23",
      end: "2026-11-30",
    }));
});
describe("persistencia y respaldos", () => {
  it("recupera una sesión activa guardada", async () => {
    const db = new IronDB("test-" + crypto.randomUUID());
    const value = initialState();
    value.sessions.push(createSession(seedRoutines[0], seedExercises));
    await db.state.put({ id: "main", value });
    db.close();
    await db.open();
    expect((await db.state.get("main"))!.value.sessions[0].status).toBe(
      "activa",
    );
    await db.delete();
  });
  it("valida un roundtrip y rechaza duplicados o esquemas inválidos", () => {
    const b = {
      app: "IRON TRACK",
      version: 1,
      exportedAt: new Date().toISOString(),
      data: initialState(),
    };
    expect(
      validateBackup(JSON.parse(JSON.stringify(b))).data.routines,
    ).toHaveLength(6);
    b.data.routines.push(b.data.routines[0]);
    expect(() => validateBackup(b)).toThrow();
    expect(() => validateBackup({ app: "otro" })).toThrow();
  });
});

describe("fechas, tendencias y estimación", () => {
  it("respeta fecha mexicana durante una noche UTC del día siguiente", async () => {
    const { dayKey } = await import("../src/model");
    expect(dayKey("2026-11-26T02:00:00.000Z")).toBe("2026-11-25");
  });
  it("el estimador reacciona a más series y a unilateralidad", async () => {
    const { estimateMinutes } = await import("../src/engine");
    const r = structuredClone(seedRoutines[0]);
    const baseline = estimateMinutes(r, seedExercises);
    r.exercises[0].sets += 5;
    expect(estimateMinutes(r, seedExercises)).toBeGreaterThan(baseline);
  });
  it("no concluye una tendencia con una sola sesión", async () => {
    const { detectTrend } = await import("../src/engine");
    const e = createSession(seedRoutines[0], seedExercises).exercises[0];
    expect(detectTrend([e])).toBe("insuficiente");
  });
  it("detecta descenso repetido solo con condiciones confirmadas", async () => {
    const { detectTrend } = await import("../src/engine");
    const e = createSession(seedRoutines[0], seedExercises).exercises[0];
    e.technique = true;
    e.sets.forEach((s) =>
      Object.assign(s, { status: "completada", weight: 100, reps: 8, rir: 2 }),
    );
    const a = structuredClone(e),
      b = structuredClone(e);
    a.sets.forEach((s) => (s.weight = 80));
    b.sets.forEach((s) => (s.weight = 90));
    expect(detectTrend([a, b, e])).toBe("descenso");
    a.technique = false;
    expect(detectTrend([a, b, e])).toBe("insuficiente");
  });
  it("conserva datos al abrir una base v1 con el esquema v3", async () => {
    const { default: Dexie } = await import("dexie");
    const name = "migration-" + crypto.randomUUID();
    const old = new Dexie(name);
    old.version(1).stores({ state: "id", photos: "id,date,view" });
    await old.table("state").put({ id: "main", value: initialState() });
    old.close();
    const db = new IronDB(name);
    expect((await db.state.get("main"))!.value.routines).toHaveLength(6);
    expect(db.verno).toBe(3);
    await db.delete();
  });
  it("todos los grupos principales coinciden con el programa solicitado", () => {
    const expected = {
      Espalda: 20,
      Pecho: 18,
      Cuádriceps: 15,
      Hombros: 15,
      Isquiotibiales: 13,
      Bíceps: 12,
      Tríceps: 10,
      Pantorrillas: 8,
    };
    for (const [m, n] of Object.entries(expected))
      expect(
        plannedVolume(
          seedRoutines,
          seedExercises,
          m as import("../src/model").Muscle,
        ),
      ).toBe(n);
  });
});

describe("papelera y compatibilidad con sesiones antiguas", () => {
  it("retira solo la sesión elegida y permite restaurarla íntegra", async () => {
    const { moveSessionToTrash, restoreSession } =
      await import("../src/engine");
    const state = initialState();
    state.sessions = Array.from({ length: 3 }, () => {
      const s = createSession(seedRoutines[2], seedExercises);
      s.status = "completada";
      s.endedAt = s.startedAt;
      s.exercises[0].sets[0] = {
        ...s.exercises[0].sets[0],
        weight: 40,
        reps: 8,
        rir: 2,
        status: "completada",
      };
      return s;
    });
    const originals = structuredClone(state.sessions);
    const accidental = createSession(seedRoutines[2], seedExercises);
    state.sessions.push(accidental);
    moveSessionToTrash(state, accidental.id);
    expect(state.sessions).toEqual(originals);
    expect(state.sessionTrash![0].session).toEqual(accidental);
    restoreSession(state, accidental.id);
    expect(state.sessions).toEqual([...originals, accidental]);
    expect(state.sessionTrash).toHaveLength(0);
    moveSessionToTrash(state, "missing");
    expect(state.sessions).toHaveLength(4);
  });
  it("acepta respaldos anteriores sin comentarios ni papelera y preserva tres sesiones", () => {
    const data = initialState();
    data.sessions = Array.from({ length: 3 }, () => {
      const s = createSession(seedRoutines[0], seedExercises);
      s.status = "completada";
      return s;
    });
    const old = validateBackup({
      app: "IRON TRACK",
      version: 1,
      exportedAt: new Date().toISOString(),
      data,
    });
    expect(old.data.sessions).toEqual(data.sessions);
    expect(old.data.sessionTrash).toBeUndefined();
  });
  it("incluye comentarios y papelera en el roundtrip de un respaldo", async () => {
    const { moveSessionToTrash } = await import("../src/engine");
    const data = initialState();
    const s = createSession(seedRoutines[0], seedExercises);
    s.exercises[0].notes = "Equipo alternativo de prueba";
    data.sessions.push(s);
    moveSessionToTrash(data, s.id);
    const backup = validateBackup(
      JSON.parse(
        JSON.stringify({
          app: "IRON TRACK",
          version: 1,
          exportedAt: new Date().toISOString(),
          data,
        }),
      ),
    );
    expect(backup.data.sessionTrash![0].session.exercises[0].notes).toBe(
      "Equipo alternativo de prueba",
    );
    expect(backup.data.sessions).toHaveLength(0);
  });
  it("no restaura una segunda sesión activa ni pierde su copia", async () => {
    const { moveSessionToTrash, restoreSession } =
      await import("../src/engine");
    const data = initialState();
    const a = createSession(seedRoutines[0], seedExercises);
    data.sessions.push(a);
    moveSessionToTrash(data, a.id);
    data.sessions.push(createSession(seedRoutines[1], seedExercises));
    expect(() => restoreSession(data, a.id)).toThrow();
    expect(data.sessionTrash![0].session.id).toBe(a.id);
    expect(data.sessions).toHaveLength(1);
  });
});

describe("metas de proceso y bitácora", () => {
  it("cuenta días reales una vez; excluye sesiones vacías y activas", async () => {
    const { trainingDates, goalProgress } =
      await import("../src/tracking-engine");
    const state = initialState();
    const completed = createSession(
      seedRoutines[0],
      seedExercises,
      "2026-11-25T18:00:00.000Z",
    );
    completed.status = "parcial";
    Object.assign(completed.exercises[0].sets[0], {
      status: "completada",
      weight: 40,
      reps: 8,
      rir: 2,
    });
    const duplicate = structuredClone(completed);
    duplicate.id = crypto.randomUUID();
    const empty = createSession(
      seedRoutines[0],
      seedExercises,
      "2026-11-26T18:00:00.000Z",
    );
    empty.status = "completada";
    const active = structuredClone(completed);
    active.id = crypto.randomUUID();
    active.startedAt = "2026-11-27T18:00:00.000Z";
    active.status = "activa";
    state.sessions = [completed, duplicate, empty, active];
    expect(trainingDates(state.sessions, "2026-11-23", "2026-11-29")).toEqual([
      "2026-11-25",
    ]);
    expect(
      goalProgress(state, {
        id: "g",
        title: "Objetivo de prueba",
        metric: "trainingDays",
        target: 2,
        start: "2026-11-23",
        end: "2026-11-29",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }).count,
    ).toBe(1);
  });
  it("cuenta mediciones por día y reflexiones semanales con contenido", async () => {
    const { goalProgress } = await import("../src/tracking-engine");
    const state = initialState();
    state.measurements = [
      {
        id: "m1",
        date: "2026-11-28",
        values: { Peso: 70 },
        method: "prueba",
        notes: "",
      },
      {
        id: "m2",
        date: "2026-11-28",
        values: { Cintura: 80 },
        method: "prueba",
        notes: "",
      },
      { id: "m3", date: "2026-11-29", values: {}, method: "prueba", notes: "" },
    ];
    const base = {
      id: "g",
      title: "Meta",
      metric: "measurementDays" as const,
      target: 2,
      start: "2026-11-28",
      end: "2026-12-10",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    expect(goalProgress(state, base).count).toBe(1);
    state.weeklyReviews = [
      {
        id: "r",
        weekStart: "2026-11-23",
        wins: "Una mejora",
        challenge: "",
        nextStep: "",
        updatedAt: new Date().toISOString(),
      },
      {
        id: "r2",
        weekStart: "2026-11-30",
        wins: " ",
        challenge: "",
        nextStep: "",
        updatedAt: new Date().toISOString(),
      },
    ];
    expect(goalProgress(state, { ...base, metric: "reviewWeeks" }).count).toBe(
      1,
    );
  });
  it("construye la semana sin fallar en el cambio de año", async () => {
    const { weekDays, shiftDate } = await import("../src/tracking-engine");
    const days = weekDays(initialState(), "2027-01-01");
    expect(days[0].date).toBe("2026-12-28");
    expect(days[6].date).toBe("2027-01-03");
    expect(shiftDate("2026-12-31", 1)).toBe("2027-01-01");
  });
  it("respaldos nuevos conservan metas, bitácora y datos previos", () => {
    const data = initialState();
    const session = createSession(seedRoutines[0], seedExercises);
    data.sessions.push(session);
    const original = structuredClone(data.sessions);
    data.weeklyReviews = [
      {
        id: "r",
        weekStart: "2026-11-23",
        wins: "Avance",
        challenge: "Equipo ocupado",
        nextStep: "Planear mejor",
        updatedAt: new Date().toISOString(),
      },
    ];
    data.processGoals = [
      {
        id: "g",
        title: "Meta personal",
        metric: "trainingDays",
        target: 4,
        start: "2026-11-23",
        end: "2026-12-20",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    data.backupInfo = {
      generatedAt: new Date().toISOString(),
      includesPhotos: false,
    };
    const parsed = validateBackup(
      JSON.parse(
        JSON.stringify({
          app: "IRON TRACK",
          version: 1,
          exportedAt: new Date().toISOString(),
          data,
        }),
      ),
    );
    expect(parsed.data.sessions).toEqual(original);
    expect(parsed.data.weeklyReviews).toEqual(data.weeklyReviews);
    expect(parsed.data.processGoals).toEqual(data.processGoals);
    expect(parsed.data.backupInfo).toEqual(data.backupInfo);
  });
  it("rechaza metas con fechas o cantidades inválidas y semanas duplicadas", () => {
    const data = initialState();
    const base = {
      id: "g",
      title: "Meta",
      metric: "trainingDays" as const,
      target: 4,
      start: "2026-12-20",
      end: "2026-11-23",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    data.processGoals = [base];
    const b = {
      app: "IRON TRACK",
      version: 1,
      exportedAt: new Date().toISOString(),
      data,
    };
    expect(() => validateBackup(b)).toThrow();
    data.processGoals = [];
    data.weeklyReviews = [
      {
        id: "r",
        weekStart: "2026-11-23",
        wins: "A",
        challenge: "",
        nextStep: "",
        updatedAt: new Date().toISOString(),
      },
      {
        id: "r2",
        weekStart: "2026-11-23",
        wins: "B",
        challenge: "",
        nextStep: "",
        updatedAt: new Date().toISOString(),
      },
    ];
    expect(() => validateBackup(b)).toThrow();
  });
});

describe("sustituciones por sesión", () => {
  it("conserva lo capturado, prepara lados y mantiene rutina y respaldo", async () => {
    const { substituteExercise } = await import("../src/engine");
    const data = initialState();
    const originalRoutines = structuredClone(data.routines);
    const s = createSession(data.routines[0], data.exercises);
    const current = s.exercises[0];
    current.sets[0].weight = 62;
    current.notes = "Banco ocupado";
    current.machine = "Banco 2";
    const before = structuredClone(current);
    const replacement = data.exercises.find(
      (ex) => ex.unilateral && ex.id !== current.exercise.id,
    )!;
    s.exercises[0] = substituteExercise(current, replacement, "Equipo ocupado");
    expect(current).toEqual(before);
    expect(s.exercises[0].sets).toHaveLength(current.plan.sets * 2);
    expect(s.exercises[0].sets.every((set) => set.weight === null)).toBe(true);
    expect(s.exercises[0].substitutions![0].sets).toEqual(before.sets);
    expect(s.exercises[0].substitutions![0].machine).toBe("Banco 2");
    expect(s.exercises[0].notes).toBe("Banco ocupado");
    expect(data.routines).toEqual(originalRoutines);
    data.sessions.push(s);
    const parsed = validateBackup(
      JSON.parse(
        JSON.stringify({
          app: "IRON TRACK",
          version: 1,
          exportedAt: new Date().toISOString(),
          data,
        }),
      ),
    );
    expect(parsed.data.sessions).toEqual(data.sessions);
  });
  it("no reasigna series ya realizadas a otro ejercicio", async () => {
    const { substituteExercise } = await import("../src/engine");
    const current = createSession(seedRoutines[0], seedExercises).exercises[0];
    current.sets[0].status = "completada";
    const before = structuredClone(current);
    expect(() =>
      substituteExercise(
        current,
        seedExercises.find((ex) => ex.id !== current.exercise.id)!,
        "Ocupado",
      ),
    ).toThrow(/ya tiene series/);
    expect(current).toEqual(before);
  });
});

describe("calentamiento previo", () => {
  it("separa el inicio real y termina una sola vez", async () => {
    const { createSessionWithWarmup, finishWarmup, adjustWarmup } =
      await import("../src/engine");
    const start = Date.parse("2026-12-01T18:00:00Z");
    const s = createSessionWithWarmup(seedRoutines[0], seedExercises, start);
    expect(s.warmup!.end).toBe(start + 300000);
    adjustWarmup(s, 30, start + 60000);
    expect(s.warmup!.end).toBe(start + 330000);
    expect(finishWarmup(s, start + 90000)).toBe(true);
    expect(s.startedAt).toBe(new Date(start + 90000).toISOString());
    expect(s.warmup!.startedAt).toBe(start);
    const completed = structuredClone(s);
    expect(finishWarmup(s, start + 600000)).toBe(false);
    adjustWarmup(s, 30, start + 600000);
    expect(s).toEqual(completed);
  });
  it("al volver tarde inicia desde el vencimiento y conserva sesiones antiguas", async () => {
    const { createSessionWithWarmup, finishWarmup, adjustWarmup } =
      await import("../src/engine");
    const start = Date.now();
    const s = createSessionWithWarmup(seedRoutines[0], seedExercises, start);
    adjustWarmup(s, 420, start + 1000, true);
    const end = s.warmup!.end;
    finishWarmup(s, end + 120000);
    expect(Date.parse(s.startedAt)).toBe(end);
    const old = createSession(seedRoutines[0], seedExercises);
    const before = structuredClone(old);
    expect(finishWarmup(old, end)).toBe(false);
    expect(old).toEqual(before);
  });
  it("incluye calentamiento en respaldo sin cambiar los registros previos", async () => {
    const { createSessionWithWarmup } = await import("../src/engine");
    const data = initialState();
    const old = createSession(seedRoutines[0], seedExercises);
    old.status = "completada";
    data.sessions.push(
      old,
      createSessionWithWarmup(seedRoutines[1], seedExercises),
    );
    const parsed = validateBackup(
      JSON.parse(
        JSON.stringify({
          app: "IRON TRACK",
          version: 1,
          exportedAt: new Date().toISOString(),
          data,
        }),
      ),
    );
    expect(parsed.data.sessions).toEqual(data.sessions);
  });
});

describe("rutinas personalizadas y métodos", () => {
  it("prepara 8/10/12 sin duplicar series físicas y calcula los tramos", async () => {
    const { prepareDropSet } = await import("../src/engine");
    const s = createSession(seedRoutines[0], seedExercises);
    const ex = s.exercises[0],
      set = ex.sets[0];
    set.weight = 30;
    prepareDropSet(set);
    set.rir = 2;
    set.status = "completada";
    expect(set.segments).toEqual([
      { weight: 24, reps: 10 },
      { weight: 18, reps: 12 },
    ]);
    expect(physicalSets(ex.sets)).toBe(1);
    expect(tonnage(ex)).toBe(696);
    const before = structuredClone(set);
    prepareDropSet(set);
    expect(set).toEqual(before);
  });
  it("aplica plantilla descendente a cada lado y conserva el snapshot", () => {
    const routine = structuredClone(seedRoutines[0]);
    routine.exercises[0].exerciseId = seedExercises.find(
      (ex) => ex.unilateral,
    )!.id;
    routine.exercises[0].dropSet = true;
    routine.exercises[0].superset = "A";
    const s = createSession(routine, seedExercises);
    expect(s.exercises[0].sets[0].side).toBe("izquierdo");
    expect(s.exercises[0].sets[1].side).toBe("derecho");
    expect(
      s.exercises[0].sets.every(
        (set) => set.type === "Descendente" && set.reps === 8,
      ),
    ).toBe(true);
    delete routine.exercises[0].dropSet;
    expect(s.exercises[0].plan.dropSet).toBe(true);
  });
  it("descansa una superserie solo después de completar la ronda y ambos lados", async () => {
    const { supersetRoundComplete } = await import("../src/engine");
    const routine = structuredClone(seedRoutines[0]);
    routine.exercises = routine.exercises.slice(0, 2);
    routine.exercises[1].exerciseId = seedExercises.find(
      (ex) => ex.unilateral,
    )!.id;
    routine.exercises.forEach((p) => {
      p.superset = "A";
    });
    const s = createSession(routine, seedExercises);
    s.exercises[0].sets[0].status = "completada";
    expect(supersetRoundComplete(s, 0, 0)).toBe(false);
    s.exercises[1].sets[0].status = "completada";
    expect(supersetRoundComplete(s, 1, 0)).toBe(false);
    s.exercises[1].sets[1].status = "completada";
    expect(supersetRoundComplete(s, 1, 1)).toBe(true);
  });
  it("acepta respaldos de ambas identidades y conserva los métodos", () => {
    const data = initialState();
    data.routines[0].exercises[0].dropSet = true;
    data.routines[0].exercises[0].superset = "B";
    data.sessions.push(createSession(data.routines[0], data.exercises));
    for (const app of ["IRON TRACK", "Kong Tracert Gym"]) {
      const parsed = validateBackup(
        JSON.parse(
          JSON.stringify({
            app,
            version: 1,
            exportedAt: new Date().toISOString(),
            data,
          }),
        ),
      );
      expect(parsed.data.sessions).toEqual(data.sessions);
      expect(parsed.data.routines).toEqual(data.routines);
    }
  });
});

describe("anotaciones anteriores del ejercicio", () => {
  it("usa la última sesión del ejercicio aunque haya cambiado el equipo y reúne notas por serie", async () => {
    const { previousExerciseNotes } = await import("../src/tracking-engine");
    const prior = createSession(
      seedRoutines[0],
      seedExercises,
      "2026-12-01T18:00:00Z",
    );
    prior.status = "parcial";
    prior.exercises[0].notes = "Banco ocupado";
    prior.exercises[0].machine = "Máquina alternativa";
    prior.exercises[0].sets[0].notes = "Fue unilateral";
    prior.exercises[0].sets[0].side = "izquierdo";
    const active = createSession(
      seedRoutines[0],
      seedExercises,
      "2026-12-03T18:00:00Z",
    );
    const records = [prior, active],
      before = structuredClone(records);
    const result = previousExerciseNotes(
      records,
      active,
      active.exercises[0].exercise.id,
    )!;
    expect(result.session.id).toBe(prior.id);
    expect(result.equipment).toBe("Máquina alternativa");
    expect(result.notes).toEqual([
      { label: "Ejercicio", text: "Banco ocupado" },
      { label: "Serie 1 · izquierda", text: "Fue unilateral" },
    ]);
    expect(records).toEqual(before);
  });
  it("no recupera una nota antigua si el entrenamiento anterior no tenía anotaciones", async () => {
    const { previousExerciseNotes } = await import("../src/tracking-engine");
    const old = createSession(
      seedRoutines[0],
      seedExercises,
      "2026-11-28T18:00:00Z",
    );
    old.status = "completada";
    old.exercises[0].notes = "Nota vieja";
    const last = createSession(
      seedRoutines[0],
      seedExercises,
      "2026-12-01T18:00:00Z",
    );
    last.status = "completada";
    last.exercises[0].notes = "   ";
    const active = createSession(
      seedRoutines[0],
      seedExercises,
      "2026-12-03T18:00:00Z",
    );
    expect(
      previousExerciseNotes(
        [old, last, active],
        active,
        active.exercises[0].exercise.id,
      ),
    ).toBeNull();
    last.exercises[0].exercise.id = "otro";
    expect(
      previousExerciseNotes(
        [old, last, active],
        active,
        active.exercises[0].exercise.id,
      )!.session.id,
    ).toBe(old.id);
  });
});

describe("consulta de rutina y notas de su sesión anterior", () => {
  it("selecciona la misma rutina y respeta el momento del registro consultado", async () => {
    const { previousRoutineSession, exerciseNotesInSession } =
      await import("../src/tracking-engine");
    const old = createSession(
      seedRoutines[0],
      seedExercises,
      "2026-12-01T18:00:00Z",
    );
    old.status = "parcial";
    old.exercises[0].notes = "Nota de la rutina correcta";
    const other = createSession(
      seedRoutines[0],
      seedExercises,
      "2026-12-02T18:00:00Z",
    );
    other.status = "completada";
    other.routineId = "otra-rutina";
    other.exercises[0].notes = "No mezclar esta nota";
    const selected = createSession(
      seedRoutines[0],
      seedExercises,
      "2026-12-03T18:00:00Z",
    );
    selected.status = "completada";
    const records = [old, other, selected],
      before = structuredClone(records);
    const previous = previousRoutineSession(
      records,
      selected.routineId,
      selected.startedAt,
      selected.id,
    )!;
    expect(previous.id).toBe(old.id);
    expect(
      exerciseNotesInSession(previous, selected.exercises[0].exercise.id)!
        .notes[0].text,
    ).toBe("Nota de la rutina correcta");
    expect(records).toEqual(before);
  });
  it("no vuelve a otra fecha si la última sesión de la rutina no tiene notas", async () => {
    const { previousRoutineSession, exerciseNotesInSession } =
      await import("../src/tracking-engine");
    const old = createSession(
      seedRoutines[0],
      seedExercises,
      "2026-12-01T18:00:00Z",
    );
    old.status = "completada";
    old.exercises[0].notes = "Nota antigua";
    const last = createSession(
      seedRoutines[0],
      seedExercises,
      "2026-12-02T18:00:00Z",
    );
    last.status = "parcial";
    const previous = previousRoutineSession(
      [old, last],
      old.routineId,
      "2026-12-03T18:00:00Z",
    )!;
    expect(previous.id).toBe(last.id);
    expect(
      exerciseNotesInSession(previous, last.exercises[0].exercise.id),
    ).toBeNull();
    expect(
      previousRoutineSession(
        [old, last],
        "inexistente",
        "2026-12-03T18:00:00Z",
      ),
    ).toBeUndefined();
  });
});
