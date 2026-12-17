import { describe, expect, it } from "vitest";
import { metadatosDePagina } from "./metadatos";

describe("metadatosDePagina", () => {
  it("deja el título a la plantilla del layout y completa Open Graph", () => {
    const metadatos = metadatosDePagina({
      titulo: "Precios",
      descripcion: "Tres planes.",
      ruta: "/precios/",
    });

    expect(metadatos.title).toBe("Precios");
    expect(metadatos.alternates?.canonical).toBe("/precios/");
    expect(metadatos.openGraph).toMatchObject({
      title: "Precios — Cauce",
      description: "Tres planes.",
      url: "/precios/",
      locale: "es_ES",
    });
  });

  it("usa el título tal cual en la portada", () => {
    const metadatos = metadatosDePagina({
      titulo: "Cauce — Portada",
      absoluto: true,
      descripcion: "Inicio.",
      ruta: "/",
    });

    expect(metadatos.title).toEqual({ absolute: "Cauce — Portada" });
    expect(metadatos.openGraph?.title).toBe("Cauce — Portada");
  });
});
