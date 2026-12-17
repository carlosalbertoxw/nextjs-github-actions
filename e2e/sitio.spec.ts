import { expect, test as base, type Page } from "@playwright/test";

// Rutas tal como se publican, relativas a baseURL (playwright.config.ts).
const RUTAS = {
  inicio: "./",
  servicios: "servicios/",
  precios: "precios/",
  casos: "casos/",
  contacto: "contacto/",
};

// URL publica de la portada: la canonica de cada pagina cuelga de aqui.
const SITIO = "https://carlosalbertoxw.com/nextjs-github-actions/";

// Cualquier error en la consola del navegador hace fallar la prueba, incluidas
// las violaciones de la CSP y los recursos que no cargan.
const test = base.extend<{ errores: string[] }>({
  errores: [
    async ({ page }, use) => {
      const errores: string[] = [];
      page.on("console", (mensaje) => {
        if (mensaje.type() === "error")
          errores.push(`${mensaje.text()} [${mensaje.location().url}]`);
      });
      page.on("pageerror", (error) => errores.push(error.message));
      await use(errores);
      expect(errores, "errores en la consola del navegador").toEqual([]);
    },
    { auto: true },
  ],
});

const menu = (page: Page) => page.getByRole("navigation", { name: "Navegación principal" });

test("la portada se ve completa y no se indexa", async ({ page }) => {
  await page.goto(RUTAS.inicio);

  const titulo = page.getByRole("heading", { level: 1 });
  await expect(titulo).toHaveText("Tus datos dejan de vivir en hojas de cálculo.");
  await expect(titulo).toHaveCSS("opacity", "1");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITIO);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", SITIO);
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
});

test("el menú lleva a cada página y marca la actual", async ({ page, baseURL }) => {
  await page.goto(RUTAS.inicio);

  for (const [nombre, ruta] of [
    ["Servicios", RUTAS.servicios],
    ["Precios", RUTAS.precios],
    ["Casos", RUTAS.casos],
    ["Contacto", RUTAS.contacto],
  ]) {
    await menu(page).getByRole("link", { name: nombre, exact: true }).click();

    await expect(page).toHaveURL(new URL(ruta, baseURL).href);
    await expect(page).toHaveTitle(
      new RegExp(`^${nombre === "Casos" ? "Casos de éxito" : nombre}`),
    );
    await expect(menu(page).getByRole("link", { name: nombre, exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITIO + ruta);
  }
});

test.describe("en el móvil", () => {
  test.use({ viewport: { width: 375, height: 800 } });

  test("el menú se abre con el botón y se cierra con Escape", async ({ page }) => {
    await page.goto(RUTAS.inicio);
    const boton = page.getByRole("button", { name: "Abrir menú" });
    const enlace = menu(page).getByRole("link", { name: "Precios", exact: true });

    await expect(enlace).toBeHidden();
    await boton.click();
    await expect(enlace).toBeVisible();
    await expect(page.getByRole("button", { name: "Cerrar menú" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    await page.keyboard.press("Escape");
    await expect(enlace).toBeHidden();
  });
});

test("el conmutador de precios cambia a facturación anual", async ({ page }) => {
  await page.goto(RUTAS.precios);
  const plan = page.locator(".plan").first();

  await expect(plan).toContainText("290");
  await expect(plan).toContainText("Facturado mensualmente");

  await page.getByRole("button", { name: /Anual/ }).click();

  await expect(plan).toContainText("232");
  await expect(plan).toContainText("Facturado anualmente");
  await expect(page.getByRole("button", { name: /Anual/ })).toHaveAttribute("aria-pressed", "true");
});

test("el formulario de contacto valida y confirma", async ({ page, baseURL }) => {
  await page.goto(RUTAS.contacto);
  const enviar = page.getByRole("button", { name: "Enviar consulta" });

  await enviar.click();
  await expect(page.getByText("Escribe tu nombre.")).toBeVisible();
  await expect(page.getByText("Escribe un correo válido.")).toBeVisible();
  await expect(page.getByLabel("Nombre y apellidos")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByLabel("Nombre y apellidos")).toBeFocused();

  await page.getByLabel("Nombre y apellidos").fill("  Ana López");
  await page.getByLabel("Correo de trabajo").fill("ana@ejemplo.com");
  await page.getByLabel("¿Qué quieres medir?").fill("Las entregas a tiempo");
  await page.getByLabel("Acepto que me contacten").check();
  await enviar.click();

  await expect(page.getByRole("status")).toContainText("Gracias, Ana.");
  await expect(page).toHaveURL(new URL(RUTAS.contacto, baseURL).href);
});

test("una ruta desconocida responde 404 con la página propia", async ({ page, errores }) => {
  const respuesta = await page.goto("no-existe/ni-esto");

  expect(respuesta?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Esta página no existe");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);

  // Los enlaces funcionan aunque la 404 se sirva en una ruta anidada.
  await page.getByRole("link", { name: "Volver al inicio" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Tus datos dejan de vivir en hojas de cálculo.",
  );

  // El navegador registra el 404 del documento; es justo lo que se prueba.
  const sinEl404 = errores.filter((texto) => !texto.includes("404"));
  errores.splice(0, errores.length, ...sinEl404);
});

test.describe("sin JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("el contenido que se revela al hacer scroll se ve igual", async ({ page }) => {
    await page.goto(RUTAS.precios);

    await expect(page.locator(".plan").first()).toHaveCSS("opacity", "1");
    await expect(page.locator(".plan").first()).toContainText("290");
  });

  test.describe("en el móvil", () => {
    test.use({ viewport: { width: 375, height: 800 } });

    test("el menú se muestra desplegado", async ({ page }) => {
      await page.goto(RUTAS.inicio);

      await expect(menu(page).getByRole("link", { name: "Contacto", exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Abrir menú" })).toBeHidden();
    });
  });
});
