import type { Metadata } from "next";

type Pagina = {
  // Sin el sufijo " — Cauce", que añade la plantilla de layout.tsx. La portada
  // pasa el título completo con `absoluto`.
  titulo: string;
  absoluto?: boolean;
  descripcion: string;
  // Ruta pública con la barra final de `trailingSlash`, sin el basePath:
  // `metadataBase` (layout.tsx) ya lo incluye.
  ruta: string;
};

// Título, descripción, URL canónica y Open Graph de una página. Open Graph va
// completo en cada página porque Next no combina ese objeto con el del layout.
export function metadatosDePagina({
  titulo,
  absoluto = false,
  descripcion,
  ruta,
}: Pagina): Metadata {
  const tituloCompleto = absoluto ? titulo : `${titulo} — Cauce`;

  return {
    title: absoluto ? { absolute: titulo } : titulo,
    description: descripcion,
    alternates: { canonical: ruta },
    openGraph: {
      type: "website",
      locale: "es_ES",
      siteName: "Cauce",
      title: tituloCompleto,
      description: descripcion,
      url: ruta,
    },
    twitter: { card: "summary", title: tituloCompleto, description: descripcion },
  };
}
