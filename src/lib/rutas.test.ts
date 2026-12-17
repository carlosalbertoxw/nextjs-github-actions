import { describe, expect, it } from "vitest";
import { normalizar } from "./rutas";

describe("normalizar", () => {
  it("quita la barra final que añade trailingSlash", () => {
    expect(normalizar("/precios/")).toBe("/precios");
    expect(normalizar("/legal/aviso//")).toBe("/legal/aviso");
  });

  it("deja la raíz como /", () => {
    expect(normalizar("/")).toBe("/");
  });
});
