import { test, expect } from "@playwright/test";
test("asistencia de texto y teclados numéricos conservan notas y cargas decimales", async ({
  page,
}) => {
  await page.setViewportSize({ width: 440, height: 956 });
  await page.goto("/");
  await page.getByRole("button", { name: "Crear mi espacio" }).click();
  await page.goto("/#/perfil");
  await expect(page.getByLabel("Estatura", { exact: true })).toHaveAttribute(
    "inputmode",
    "numeric",
  );
  await expect(
    page.getByLabel("Experiencia de entrenamiento", { exact: true }),
  ).toHaveAttribute("autocorrect", "on");
  await page.goto("/#/entrenar");
  await page
    .getByRole("button", { name: "Editar", exact: true })
    .first()
    .click();
  const numberFields = page.locator('input[type="number"]');
  for (const field of await numberFields.all())
    await expect(field).toHaveAttribute("inputmode", "numeric");
  await page.getByRole("button", { name: "Cerrar", exact: true }).click();
  await page
    .getByRole("button", { name: "Iniciar entrenamiento", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Estoy listo", exact: true }).click();
  const notes = page.getByLabel("Comentarios generales del ejercicio", {
    exact: true,
  });
  await expect(notes).toHaveAttribute("autocorrect", "on");
  await expect(notes).toHaveAttribute("spellcheck", "true");
  await expect(notes).toHaveAttribute("autocapitalize", "sentences");
  const weight = page.getByLabel("Peso serie 1", { exact: true });
  await expect(weight).toHaveAttribute("inputmode", "decimal");
  await expect(
    page.getByLabel("Repeticiones serie 1", { exact: true }),
  ).toHaveAttribute("inputmode", "numeric");
  await weight.fill("32.5");
  await notes.fill("La máquina estaba ocupada, utilicé otra.");
  await page.getByLabel("Repeticiones serie 1", { exact: true }).fill("8");
  await page.reload();
  await expect(weight).toHaveValue("32.5");
  await expect(notes).toHaveValue("La máquina estaba ocupada, utilicé otra.");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
