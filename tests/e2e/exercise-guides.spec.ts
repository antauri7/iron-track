import { test, expect } from "@playwright/test";

test("guías específicas, agarres y diagramas caben en iPhone y conservan la consulta sin sesiones", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Crear mi espacio" }).click();
  await page.goto("/#/biblioteca");
  await page.getByLabel("Buscar ejercicios").fill("agarre prono");
  const card = page
    .locator(".card")
    .filter({
      has: page.getByRole("heading", {
        name: "Jalón al pecho con agarre prono",
        exact: true,
      }),
    });
  await card
    .getByText("Ver guía visual e instrucciones", { exact: true })
    .click();
  await expect(
    card.getByText("Prepara la posición", { exact: true }),
  ).toBeVisible();
  await expect(
    card.getByRole("img", {
      name: "Jalón al pecho con agarre prono: posición inicial",
    }),
  ).toBeVisible();
  await expect(card.locator(".recommended")).toContainText("Prono");
  await expect(
    card.getByText(
      "No lleves la barra detrás de la nuca ni conviertas cada repetición en un balanceo.",
    ),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByLabel("Buscar ejercicios").fill("Femoral");
  for (const name of [
    "Femoral tumbado",
    "Femoral sentado",
    "Femoral unilateral",
  ]) {
    const c = page
      .locator(".card")
      .filter({ has: page.getByRole("heading", { name, exact: true }) });
    await c
      .getByText("Ver guía visual e instrucciones", { exact: true })
      .click();
    await expect(
      c.getByRole("img", { name: `${name}: posición inicial` }),
    ).toBeVisible();
  }
  await page.goto("/#/entrenar");
  await page
    .getByRole("link", { name: "Ver rutina", exact: true })
    .first()
    .click();
  await page
    .getByText("Ver instrucciones del ejercicio", { exact: true })
    .first()
    .click();
  await expect(
    page.getByText("Prepara la posición", { exact: true }).first(),
  ).toBeVisible();
  const sessions = await page.evaluate(
    async () =>
      new Promise<number>((resolve, reject) => {
        const request = indexedDB.open("iron-track");
        request.onsuccess = () => {
          const db = request.result;
          const get = db.transaction("state").objectStore("state").get("main");
          get.onsuccess = () => {
            resolve(get.result.value.sessions.length);
            db.close();
          };
          get.onerror = () => reject(get.error);
        };
      }),
  );
  expect(sessions).toBe(0);
  await page.goto("/#/entrenar");
  await page
    .getByRole("button", { name: "Iniciar entrenamiento", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Estoy listo", exact: true }).click();
  await page
    .getByText("Técnica, equipo y sustitución", { exact: true })
    .click();
  await expect(
    page.getByText("Prepara la posición", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: "Sentadilla Hack: posición inicial" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "/tmp/kong-exercise-guide-mobile.png",
    fullPage: true,
  });
});
