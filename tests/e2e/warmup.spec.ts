import { test, expect, type Page } from "@playwright/test";
async function start(page: Page) {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Crear mi espacio" }).click();
  await page.goto("/#/entrenar");
  await page
    .getByRole("button", { name: "Iniciar entrenamiento", exact: true })
    .first()
    .click();
  await expect(page.getByRole("timer")).toHaveText("05:00");
}
async function read(page: Page) {
  return page.evaluate(
    async () =>
      new Promise<any>((resolve) => {
        const open = indexedDB.open("iron-track");
        open.onsuccess = () => {
          const db = open.result;
          const request = db
            .transaction("state")
            .objectStore("state")
            .get("main");
          request.onsuccess = () => {
            resolve(request.result.value);
            db.close();
          };
        };
      }),
  );
}
test("calentamiento ajustable se conserva y listo inicia el cronómetro desde cero", async ({
  page,
}) => {
  await page.setViewportSize({ width: 440, height: 956 });
  await start(page);
  await expect(page.getByLabel("Peso serie 1", { exact: true })).toHaveCount(0);
  await page.clock.fastForward(60000);
  await expect(page.getByRole("timer")).toHaveText("04:00");
  await page
    .getByRole("button", {
      name: "Agregar 30 segundos de calentamiento",
      exact: true,
    })
    .click();
  await expect(page.getByRole("timer")).toHaveText("04:30");
  await page
    .getByRole("button", {
      name: "Quitar 15 segundos de calentamiento",
      exact: true,
    })
    .click();
  await expect(page.getByRole("timer")).toHaveText("04:15");
  await page.getByRole("button", { name: "7 minutos", exact: true }).click();
  await expect(page.getByRole("timer")).toHaveText("07:00");
  await expect(page.getByTestId("warmup-save-status")).toHaveText(
    "Calentamiento guardado",
  );
  await page.reload();
  await expect(page.getByRole("timer")).toHaveText("07:00");
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await page.getByRole("button", { name: "Estoy listo", exact: true }).click();
  await expect(page.locator(".session-clock")).toHaveText("00:00");
  const s = (await read(page)).sessions[0];
  expect(Date.parse(s.startedAt) - s.warmup.startedAt).toBeGreaterThanOrEqual(
    60000,
  );
  expect(Date.parse(s.startedAt)).toBe(s.warmup.finishedAt);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Tu calentamiento." }),
  ).toHaveCount(0);
  await expect(page.getByLabel("Peso serie 1", { exact: true })).toBeVisible();
});
test("al vencer empieza automáticamente y excluye los cinco minutos de preparación", async ({
  page,
}) => {
  await start(page);
  await page.clock.fastForward(305000);
  await expect(page.locator(".session-clock")).toHaveText("00:05");
  const s = (await read(page)).sessions[0];
  expect(Date.parse(s.startedAt)).toBe(s.warmup.end);
  expect(s.warmup.finishedAt - s.warmup.startedAt).toBe(300000);
});
test("al regresar después del vencimiento recupera el inicio real", async ({
  page,
}) => {
  await start(page);
  await page.goto("/#/perfil");
  await expect(page.getByRole("heading", { name: "Mi perfil." })).toBeVisible();
  await page.clock.fastForward(310000);
  await page.goto("/#/sesion");
  await expect(page.locator(".session-clock")).toHaveText("00:10");
  const s = (await read(page)).sessions[0];
  expect(Date.parse(s.startedAt)).toBe(s.warmup.end);
});
test("cancelar durante calentamiento no crea trabajo realizado", async ({
  page,
}) => {
  await start(page);
  await page
    .getByRole("button", { name: "Cancelar entrenamiento", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Cancelar y mover a Papelera", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Vamos a entrenar." }),
  ).toBeVisible();
  const state = await read(page);
  expect(state.sessions).toHaveLength(0);
  expect(state.sessionTrash).toHaveLength(1);
  expect(
    state.sessionTrash[0].session.exercises
      .flatMap((ex: any) => ex.sets)
      .every((set: any) => set.status === "pendiente"),
  ).toBe(true);
});
