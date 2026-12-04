import { test, expect, type Page } from "@playwright/test";
import { initialState, seedRoutines, seedExercises } from "../../src/seed";
import { createSession } from "../../src/engine";
import type { Session } from "../../src/model";
async function enter(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Crear mi espacio" }).click();
  await page.goto("/#/perfil");
  await expect(page.getByTestId("save-status")).toHaveText(
    "Cambios guardados en este dispositivo",
  );
}
function legacySessions() {
  return Array.from({ length: 3 }, () => {
    const s = createSession(seedRoutines[2], seedExercises);
    s.status = "completada";
    s.endedAt = s.startedAt;
    for (const ex of s.exercises)
      for (const set of ex.sets)
        Object.assign(set, {
          weight: 40,
          reps: 8,
          rir: 2,
          status: "completada",
        });
    return s;
  });
}
async function seed(page: Page, sessions: Session[]) {
  await page.evaluate(async (sessions) => {
    await new Promise<void>((resolve, reject) => {
      const open = indexedDB.open("iron-track");
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result,
          tx = db.transaction("state", "readwrite"),
          store = tx.objectStore("state");
        const get = store.get("main");
        get.onsuccess = () => {
          const row = get.result;
          row.value.sessions = sessions;
          delete row.value.sessionTrash;
          store.put(row);
        };
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      };
    });
  }, sessions);
  await page.reload();
}
async function read(page: Page) {
  return page.evaluate(
    async () =>
      new Promise<any>((resolve, reject) => {
        const o = indexedDB.open("iron-track");
        o.onsuccess = () => {
          const db = o.result;
          const r = db.transaction("state").objectStore("state").get("main");
          r.onsuccess = () => {
            resolve(r.result.value);
            db.close();
          };
          r.onerror = () => reject(r.error);
        };
      }),
  );
}
test("elimina la sesión vacía sin alterar tres sesiones reales y permite recuperarla", async ({
  page,
}) => {
  await enter(page);
  const real = legacySessions(),
    empty = createSession(seedRoutines[2], seedExercises);
  await seed(page, [...real, empty]);
  await page.goto("/#/historial");
  const emptyCard = page
    .locator("section.card")
    .filter({ hasText: "0 series efectivas · 0 kg" });
  await emptyCard.getByRole("button", { name: /Eliminar sesión/ }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: "Volver", exact: true }).click();
  expect((await read(page)).sessions).toHaveLength(4);
  await emptyCard.getByRole("button", { name: /Eliminar sesión/ }).click();
  await page
    .getByRole("button", { name: "Mover a Papelera", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Papelera (1)", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText(
    "Sesión enviada a Papelera",
  );
  await page.reload();
  let stored = await read(page);
  expect(stored.sessions).toEqual(real);
  expect(stored.sessionTrash[0].session).toEqual(empty);
  await page.getByRole("button", { name: "Papelera (1)", exact: true }).click();
  await page.getByRole("button", { name: /Recuperar sesión/ }).click();
  await expect(
    page.getByRole("button", { name: "Papelera (0)", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Sesión recuperada");
  stored = await read(page);
  expect(stored.sessions).toEqual([...real, empty]);
});
test("cancelar sesión iniciada conserva el historial previo y libera una nueva rutina", async ({
  page,
}) => {
  await enter(page);
  const real = legacySessions();
  await seed(page, real);
  await page.goto("/#/entrenar");
  await page
    .getByRole("button", { name: "Iniciar entrenamiento", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Estoy listo", exact: true }).click();
  await page
    .getByRole("button", { name: "Cancelar entrenamiento", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Seguir entrenando", exact: true })
    .click();
  await expect(page.getByLabel("Peso serie 1", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Cancelar entrenamiento", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Cancelar y mover a Papelera", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Vamos a entrenar." }),
  ).toBeVisible();
  const stored = await read(page);
  expect(stored.sessions).toEqual(real);
  expect(stored.sessionTrash).toHaveLength(1);
  await page
    .getByRole("button", { name: "Iniciar entrenamiento", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Estoy listo", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Cancelar entrenamiento", exact: true }),
  ).toBeVisible();
});
test("comentarios generales se conservan al cambiar de ejercicio, recargar e ir al historial", async ({
  page,
}) => {
  await enter(page);
  await page.goto("/#/entrenar");
  await page
    .getByRole("button", { name: "Iniciar entrenamiento", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Estoy listo", exact: true }).click();
  const text = "Equipo alternativo; ejecución unilateral de prueba";
  await page
    .getByLabel("Comentarios generales del ejercicio", { exact: true })
    .fill(text);
  await page
    .getByRole("button", { name: "Siguiente ejercicio", exact: true })
    .click();
  await expect(
    page.getByLabel("Comentarios generales del ejercicio", { exact: true }),
  ).toHaveValue("");
  await page.getByRole("button", { name: "Anterior", exact: true }).click();
  await expect(
    page.getByLabel("Comentarios generales del ejercicio", { exact: true }),
  ).toHaveValue(text);
  await page.reload();
  await expect(
    page.getByLabel("Comentarios generales del ejercicio", { exact: true }),
  ).toHaveValue(text);
  await page
    .getByRole("button", { name: "Finalizar sesión", exact: true })
    .click();
  await page.getByRole("button", { name: "Guardar y finalizar" }).click();
  await page.goto("/#/historial");
  await page.getByRole("button", { name: "Ver y editar", exact: true }).click();
  await expect(
    page.getByLabel("Comentarios generales · Sentadilla Hack", { exact: true }),
  ).toHaveValue(text);
});
test("cancelación con series ofrece conservarlas como parcial", async ({
  page,
}) => {
  await enter(page);
  await page.goto("/#/entrenar");
  await page
    .getByRole("button", { name: "Iniciar entrenamiento", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Estoy listo", exact: true }).click();
  await page.getByLabel("Peso serie 1", { exact: true }).fill("40");
  await page.getByLabel("Repeticiones serie 1", { exact: true }).fill("8");
  await page.getByLabel("RIR serie 1", { exact: true }).fill("2");
  await page.getByLabel("Completar serie 1", { exact: true }).click();
  await page
    .getByRole("button", { name: "Cancelar entrenamiento", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Conservar como sesión parcial", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Vamos a entrenar." }),
  ).toBeVisible();
  const stored = await read(page);
  expect(stored.sessions[0].status).toBe("parcial");
  expect(stored.sessions[0].exercises[0].sets[0].weight).toBe(40);
  expect(stored.sessions[0].exercises[0].sets[0].status).toBe("completada");
  expect(stored.sessionTrash ?? []).toHaveLength(0);
});
test("navegación y cambio de ejercicio regresan al inicio", async ({
  page,
}) => {
  await page.setViewportSize({ width: 440, height: 956 });
  await enter(page);
  await page.goto("/#/entrenar");
  await expect(
    page.getByRole("heading", { name: "Vamos a entrenar." }),
  ).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 1200));
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await page
    .locator("nav")
    .getByRole("link", { name: "Coach", exact: true })
    .click();
  await expect(page.getByRole("heading", { name: "Mi Coach." })).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page
    .locator("nav")
    .getByRole("link", { name: "Entrenar", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Iniciar entrenamiento", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Estoy listo", exact: true }).click();
  await page
    .getByRole("button", { name: "Siguiente ejercicio", exact: true })
    .click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});
test("bloqueo táctil del entrenamiento evita pellizcos y doble toque, no desplazamiento", async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:4173",
    viewport: { width: 440, height: 956 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await enter(page);
  await page.goto("/#/entrenar");
  await page
    .getByRole("button", { name: "Iniciar entrenamiento", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Estoy listo", exact: true }).click();
  await expect(page.locator(".exercise-title")).toBeVisible();
  const result = await page.evaluate(() => {
    const target = document.querySelector(".exercise-title")!;
    const dispatch = (type: string, count: number) => {
      const e = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(e, "touches", { value: Array(count).fill({}) });
      Object.defineProperty(e, "changedTouches", {
        value: [{ clientX: 100, clientY: 200 }],
      });
      target.dispatchEvent(e);
      return e.defaultPrevented;
    };
    const pinch = dispatch("touchstart", 2),
      scroll = dispatch("touchmove", 1);
    dispatch("touchend", 0);
    const doubleTap = dispatch("touchend", 0);
    return {
      pinch,
      scroll,
      doubleTap,
      action: getComputedStyle(target).touchAction,
    };
  });
  expect(result.pinch).toBe(true);
  expect(result.scroll).toBe(false);
  expect(result.doubleTap).toBe(true);
  expect(result.action).toBe("pan-y");
  await context.close();
});

test("correcciones recalculan parcial y completada sin alterar otras sesiones", async ({
  page,
}) => {
  await enter(page);
  const sessions = legacySessions();
  sessions[0].status = "parcial";
  sessions[0].exercises[0].sets[0].status = "pendiente";
  sessions[0].startedAt = new Date(Date.now() + 1000).toISOString();
  await seed(page, sessions);
  await page.goto("/#/historial");
  await page
    .getByRole("button", { name: "Ver y editar", exact: true })
    .first()
    .click();
  await page
    .getByLabel("Estado histórico", { exact: true })
    .first()
    .selectOption("completada");
  await page
    .getByRole("button", { name: "Guardar correcciones", exact: true })
    .click();
  await expect(page.locator("form.modal")).toHaveCount(0);
  let stored = await read(page);
  expect(stored.sessions[0].status).toBe("completada");
  expect(stored.sessions.slice(1)).toEqual(sessions.slice(1));
  await page.reload();
  await page
    .getByRole("button", { name: "Ver y editar", exact: true })
    .first()
    .click();
  await page
    .getByLabel("Estado histórico", { exact: true })
    .first()
    .selectOption("omitida");
  await page
    .getByRole("button", { name: "Guardar correcciones", exact: true })
    .click();
  await expect(page.locator("form.modal")).toHaveCount(0);
  stored = await read(page);
  expect(stored.sessions[0].status).toBe("parcial");
  expect(stored.sessions.slice(1)).toEqual(sessions.slice(1));
});

test("sustituir guarda la excepción sin modificar rutina ni sesiones anteriores", async ({
  page,
}) => {
  await enter(page);
  const real = legacySessions();
  const active = createSession(seedRoutines[0], seedExercises);
  const replacement = seedExercises.find(
    (ex) => ex.unilateral && ex.id !== active.exercises[0].exercise.id,
  )!;
  await seed(page, [...real, active]);
  const routineBefore = (await read(page)).routines;
  await page.goto("/#/sesion");
  await page.getByLabel("Peso serie 1", { exact: true }).fill("55");
  await page
    .getByRole("button", {
      name: "Cambiar ejercicio por esta sesión",
      exact: true,
    })
    .click();
  await page
    .getByLabel("Ejercicio alternativo", { exact: true })
    .selectOption(replacement.id);
  await page
    .getByLabel("Motivo del cambio", { exact: true })
    .fill("Todos los bancos ocupados");
  await page
    .getByRole("button", { name: "Usar solo en esta sesión", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: replacement.name, exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Peso serie 1", { exact: true })).toHaveValue(
    "",
  );
  await page.reload();
  const stored = await read(page);
  expect(stored.routines).toEqual(routineBefore);
  expect(stored.sessions.slice(0, 3)).toEqual(real);
  expect(stored.sessions[3].exercises[0].substitutions[0].sets[0].weight).toBe(
    55,
  );
  expect(stored.sessions[3].exercises[0].substitutions[0].reason).toBe(
    "Todos los bancos ocupados",
  );
  await page.goto("/#/historial");
  await page
    .locator("section.card")
    .filter({
      has: page.getByRole("heading", { name: active.routineName, exact: true }),
    })
    .getByRole("button", { name: "Ver y editar", exact: true })
    .click();
  await expect(
    page.getByText("Excepción de esta sesión · ver cambios"),
  ).toBeVisible();
});

test("inicio muestra lo registrado hoy y vuelve a ofrecer entrenar al día siguiente", async ({
  page,
}) => {
  await enter(page);
  const sessions = legacySessions();
  await seed(page, sessions);
  await page.goto("/#/");
  await expect(
    page.getByRole("button", { name: "Iniciar entrenamiento", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Ver entrenamiento de hoy", exact: true })
    .click();
  await expect(page).toHaveURL(/historial\?fecha=/);
  expect((await read(page)).sessions).toEqual(sessions);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  for (const s of sessions) s.startedAt = yesterday.toISOString();
  await seed(page, sessions);
  await page.goto("/#/");
  await expect(
    page.getByRole("button", { name: "Ver entrenamiento de hoy", exact: true }),
  ).toHaveCount(0);
});

for (const width of [360, 390, 440]) {
  test(`registro fijo sin desborde ni campos pequeños en ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 956 });
    await enter(page);
    await seed(page, [createSession(seedRoutines[0], seedExercises)]);
    await page.goto("/#/sesion");
    await page
      .getByText("Técnica, equipo y sustitución", { exact: false })
      .click();
    await page.getByText("Opciones ·", { exact: false }).first().click();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);
    const controls = page.locator(
      'input:not([type="checkbox"]), select, textarea',
    );
    for (const el of await controls.all()) {
      if (!(await el.isVisible())) continue;
      expect(
        await el.evaluate((node) =>
          parseFloat(getComputedStyle(node).fontSize),
        ),
      ).toBeGreaterThanOrEqual(16);
      const box = await el.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
    }
    for (const label of [
      "Peso serie 1",
      "Repeticiones serie 1",
      "RIR serie 1",
    ]) {
      const input = page.getByLabel(label, { exact: true });
      await input.fill("8");
      await expect.poll(() => page.evaluate(() => scrollX)).toBe(0);
    }
    await page
      .getByRole("button", {
        name: "Cambiar ejercicio por esta sesión",
        exact: true,
      })
      .click();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);
  });
}

test("edita ejercicios y métodos para próximas sesiones sin reescribir tres registros", async ({
  page,
}) => {
  await enter(page);
  const real = legacySessions(),
    active = createSession(seedRoutines[0], seedExercises);
  await seed(page, [...real, active]);
  await page.goto("/#/entrenar");
  await page
    .getByRole("button", { name: "Editar", exact: true })
    .first()
    .click();
  await page
    .getByLabel("Ejercicio de la posición 1", { exact: true })
    .selectOption("ex-glute-kick-machine");
  await page
    .getByLabel("Descendente 8/10/12 en posición 1", { exact: true })
    .check();
  await page
    .getByLabel("Superserie de la posición 1", { exact: true })
    .selectOption("A");
  await page
    .getByLabel("Superserie de la posición 2", { exact: true })
    .selectOption("A");
  await page.getByLabel("Series", { exact: true }).nth(0).fill("3");
  await page.getByLabel("Series", { exact: true }).nth(1).fill("3");
  await page
    .getByRole("button", { name: "Guardar nueva versión", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Editar rutina", exact: true }),
  ).toHaveCount(0);
  await page.reload();
  const stored = await read(page);
  expect(stored.sessions).toEqual([...real, active]);
  expect(stored.routines[0].version).toBe(2);
  expect(stored.routines[0].exercises[0].exerciseId).toBe(
    "ex-glute-kick-machine",
  );
  expect(stored.routines[0].exercises[0].dropSet).toBe(true);
  expect(stored.routines[0].exercises[1].superset).toBe("A");
});

test("descendente visible conserva tramos y permite corregirlos en historial", async ({
  page,
}) => {
  await enter(page);
  const real = legacySessions(),
    active = createSession(seedRoutines[0], seedExercises);
  await seed(page, [...real, active]);
  await page.goto("/#/sesion");
  await page
    .getByRole("button", { name: "Usar descendente 8/10/12", exact: true })
    .first()
    .click();
  await page.getByLabel("Peso serie 1", { exact: true }).fill("30");
  await expect(
    page.getByLabel("Carga tramo 2 serie 1", { exact: true }),
  ).toHaveValue("24");
  await expect(
    page.getByLabel("Carga tramo 3 serie 1", { exact: true }),
  ).toHaveValue("18");
  await page.getByLabel("RIR serie 1", { exact: true }).fill("2");
  await page.getByLabel("Completar serie 1", { exact: true }).click();
  await page
    .getByRole("button", { name: "Finalizar sesión", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Guardar y finalizar", exact: true })
    .click();
  await page.goto("/#/historial");
  await page
    .locator("section.card")
    .filter({
      has: page.getByRole("heading", { name: active.routineName, exact: true }),
    })
    .getByRole("button", { name: "Ver y editar", exact: true })
    .click();
  await page
    .getByLabel("Carga descendente histórica 0-0-0", { exact: true })
    .fill("25");
  await page
    .getByRole("button", { name: "Guardar correcciones", exact: true })
    .click();
  await expect(page.locator("form.modal")).toHaveCount(0);
  await page.reload();
  const state = await read(page);
  expect(state.sessions.slice(0, 3)).toEqual(real);
  expect(state.sessions[3].exercises[0].sets[0].segments).toEqual([
    { weight: 25, reps: 10 },
    { weight: 18, reps: 12 },
  ]);
});

test("marca nueva y captura unilateral se ven sin desborde", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enter(page);
  await expect(page).toHaveTitle("Kong Tracert Gym");
  await expect(page.locator(".mobile-brand")).toContainText("KONG TRACERT");
  const active = createSession(seedRoutines[0], seedExercises);
  active.exercises[0].exercise = structuredClone(
    seedExercises.find((ex) => ex.unilateral)!,
  );
  active.exercises[0].sets = [
    structuredClone(active.exercises[0].sets[0]),
    structuredClone(active.exercises[0].sets[1]),
  ];
  active.exercises[0].sets[0].side = "izquierdo";
  active.exercises[0].sets[1].side = "derecho";
  await seed(page, [active]);
  await page.goto("/#/sesion");
  await expect(
    page.getByText("Repeticiones por lado", { exact: true }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
});

test("superserie enlaza ejercicios y espera la ronda para iniciar descanso", async ({
  page,
}) => {
  await enter(page);
  const routine = structuredClone(seedRoutines[0]);
  routine.exercises = routine.exercises.slice(0, 2);
  routine.exercises.forEach((p) => {
    p.superset = "A";
    p.sets = 3;
  });
  const active = createSession(routine, seedExercises);
  await seed(page, [active]);
  await page.goto("/#/sesion");
  await expect(
    page.getByRole("heading", { name: "Superserie A", exact: true }),
  ).toBeVisible();
  async function completeFirst() {
    await page.getByLabel("Peso serie 1", { exact: true }).fill("30");
    await page.getByLabel("Repeticiones serie 1", { exact: true }).fill("8");
    await page.getByLabel("RIR serie 1", { exact: true }).fill("2");
    await page.getByLabel("Completar serie 1", { exact: true }).click();
  }
  await completeFirst();
  expect((await read(page)).sessions[0].rest).toBeUndefined();
  await page
    .locator(".superset-panel")
    .getByRole("button", {
      name: active.exercises[1].exercise.name,
      exact: true,
    })
    .click();
  await completeFirst();
  await expect
    .poll(async () => Boolean((await read(page)).sessions[0].rest))
    .toBe(true);
});

test("resumen superior cambia por ejercicio y conserva notas completas sin reescribir registros", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enter(page);
  const prior = createSession(
    seedRoutines[0],
    seedExercises,
    new Date(Date.now() - 86400000).toISOString(),
  );
  prior.status = "completada";
  prior.exercises[0].machine = "Máquina alternativa";
  prior.exercises[0].notes =
    "El banco estaba ocupado. " + "Anotación larga del ejercicio. ".repeat(30);
  prior.exercises[0].sets[0].notes = "Trabajé cada pierna por separado";
  prior.exercises[1].notes = "Ajustar asiento a posición 4";
  const active = createSession(seedRoutines[0], seedExercises);
  await seed(page, [prior, active]);
  await page.goto("/#/sesion");
  const summary = page.getByRole("region", {
    name: "Anotaciones del entrenamiento anterior",
    exact: true,
  });
  await expect(summary).toBeVisible();
  await expect(summary.locator(".previous-notes-preview")).toContainText(
    "El banco estaba ocupado.",
  );
  await summary.getByText("Ver anotaciones completas", { exact: true }).click();
  await expect(summary.locator(".previous-note").last()).toContainText(
    "Trabajé cada pierna por separado",
  );
  await expect(summary).toContainText("Equipo registrado: Máquina alternativa");
  const titleBox = await page.locator(".exercise-title").boundingBox(),
    summaryBox = await summary.boundingBox();
  expect(summaryBox!.y).toBeGreaterThan(titleBox!.y);
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await page.getByLabel("Ir a ejercicio", { exact: true }).selectOption("1");
  await expect(summary).toContainText("Ajustar asiento a posición 4");
  await expect(summary.locator("details")).not.toHaveAttribute("open", "");
  expect((await read(page)).sessions).toEqual([prior, active]);
});

test("no muestra anotaciones de otra fecha si la sesión anterior del ejercicio no tenía notas", async ({
  page,
}) => {
  await enter(page);
  const old = createSession(
    seedRoutines[0],
    seedExercises,
    new Date(Date.now() - 172800000).toISOString(),
  );
  old.status = "completada";
  old.exercises[0].notes = "Nota antigua que no corresponde";
  const prior = createSession(
    seedRoutines[0],
    seedExercises,
    new Date(Date.now() - 86400000).toISOString(),
  );
  prior.status = "completada";
  const active = createSession(seedRoutines[0], seedExercises);
  await seed(page, [old, prior, active]);
  await page.goto("/#/sesion");
  await expect(page.locator(".exercise-title")).toBeVisible();
  await expect(
    page.getByRole("region", {
      name: "Anotaciones del entrenamiento anterior",
      exact: true,
    }),
  ).toHaveCount(0);
});

async function previewSetup(page: Page, sessions: Session[]) {
  await page.clock.setFixedTime(new Date("2026-12-04T18:00:00Z"));
  await enter(page);
  await seed(page, sessions);
  await page.evaluate(
    async () =>
      new Promise<void>((resolve) => {
        const open = indexedDB.open("iron-track");
        open.onsuccess = () => {
          const db = open.result,
            tx = db.transaction("state", "readwrite"),
            store = tx.objectStore("state"),
            get = store.get("main");
          get.onsuccess = () => {
            const row = get.result;
            row.value.routines.forEach((r: any, i: number) => {
              if (i === 0) r.day = 5;
              else if (r.day === 5) r.archived = true;
            });
            store.put(row);
          };
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
        };
      }),
  );
  await page.goto("/#/");
  await page.reload();
  await expect(
    page.getByRole("link", { name: "Ver rutina de hoy", exact: true }),
  ).toBeVisible();
}

test("consulta del día antes de entrenar muestra notas de la misma rutina sin crear sesión ni reloj", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const prior = createSession(
    seedRoutines[0],
    seedExercises,
    "2026-12-01T18:00:00Z",
  );
  prior.status = "parcial";
  prior.exercises[0].notes = "Anotación de esta misma rutina";
  const other = createSession(
    seedRoutines[0],
    seedExercises,
    "2026-12-03T18:00:00Z",
  );
  other.status = "parcial";
  other.routineId = "otra";
  other.exercises[0].notes = "Nota de otra rutina que no corresponde";
  await previewSetup(page, [prior, other]);
  const before = await read(page);
  await page
    .getByRole("link", { name: "Ver rutina de hoy", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Consulta antes de entrenar",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator(".previous-notes-preview").first()).toContainText(
    "Anotación de esta misma rutina",
  );
  await expect(
    page.getByText("Nota de otra rutina que no corresponde", { exact: true }),
  ).toHaveCount(0);
  await expect(page.locator(".session-clock")).toHaveCount(0);
  await expect(page.getByRole("timer")).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await page.clock.setFixedTime(new Date("2026-12-04T18:01:00Z"));
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "Consulta antes de entrenar",
      exact: true,
    }),
  ).toBeVisible();
  expect(await read(page)).toEqual(before);
});

test("consulta del día realizado conserva el snapshot aunque se haya editado la plantilla", async ({
  page,
}) => {
  const prior = createSession(
    seedRoutines[0],
    seedExercises,
    "2026-12-01T18:00:00Z",
  );
  prior.status = "parcial";
  prior.exercises[0].notes = "Nota de la sesión pasada";
  const done = createSession(
    seedRoutines[0],
    seedExercises,
    "2026-12-04T17:00:00Z",
  );
  done.status = "completada";
  done.endedAt = "2026-12-04T17:40:00Z";
  done.exercises.forEach((ex) =>
    ex.sets.forEach((set) =>
      Object.assign(set, { weight: 30, reps: 8, rir: 2, status: "completada" }),
    ),
  );
  await previewSetup(page, [prior, done]);
  await page.evaluate(
    async () =>
      new Promise<void>((resolve) => {
        const o = indexedDB.open("iron-track");
        o.onsuccess = () => {
          const db = o.result,
            tx = db.transaction("state", "readwrite"),
            store = tx.objectStore("state"),
            get = store.get("main");
          get.onsuccess = () => {
            const row = get.result;
            row.value.routines[0].name = "Plantilla modificada después";
            row.value.routines[0].version = 2;
            row.value.routines[0].exercises[0].exerciseId = "ex-2";
            store.put(row);
          };
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
        };
      }),
  );
  await page.reload();
  const before = await read(page);
  await page
    .getByRole("link", { name: "Ver rutina de hoy", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Entrenamiento registrado",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator(".page-heading h1")).toHaveText(
    done.routineName + ".",
  );
  await expect(page.locator(".routine-preview-exercise h2").first()).toHaveText(
    done.exercises[0].exercise.name,
  );
  await expect(page.locator(".previous-notes-preview").first()).toContainText(
    "Nota de la sesión pasada",
  );
  await expect(
    page.getByRole("link", {
      name: "Ver registro completo en el historial",
      exact: true,
    }),
  ).toBeVisible();
  expect(await read(page)).toEqual(before);
});

test("consultar una rutina en curso no reinicia el calentamiento ni cambia sus registros", async ({
  page,
}) => {
  const active = createSession(
    seedRoutines[0],
    seedExercises,
    "2026-12-04T17:59:00Z",
  );
  active.warmup = {
    startedAt: Date.parse(active.startedAt),
    end: Date.parse("2026-12-04T18:04:00Z"),
    target: 300,
  };
  await previewSetup(page, [active]);
  const before = await read(page);
  await page
    .getByRole("link", { name: "Ver rutina de hoy", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Consulta del entrenamiento en curso",
      exact: true,
    }),
  ).toBeVisible();
  await page.clock.setFixedTime(new Date("2026-12-04T18:01:00Z"));
  expect(await read(page)).toEqual(before);
  await page.goto("/#/rutina/no-existe");
  await expect(
    page.getByText("No se encontró esta rutina o sesión.", { exact: true }),
  ).toBeVisible();
  expect(await read(page)).toEqual(before);
});
