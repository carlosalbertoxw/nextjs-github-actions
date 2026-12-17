import type { Metadata } from "next";
import { Cabecera } from "@/components/cabecera";
import { Pie } from "@/components/pie";
import { Revelado } from "@/components/revelado";
import "./globals.css";

export const metadata: Metadata = {
  // Dominio público + basePath de next.config.ts. Next no añade el basePath a las
  // URL de los metadatos, así que va incluido aquí. La cuenta usa un dominio
  // propio; sin él sería https://<usuario>.github.io/<repo>/
  metadataBase: new URL("https://carlosalbertoxw.com/nextjs-github-actions/"),
  title: {
    default: "Cauce — Analítica operativa para equipos que deciden a diario",
    template: "%s — Cauce",
  },
  description:
    "Cauce conecta tus fuentes de datos y entrega métricas de operación listas para usar. Sitio de demostración con contenido ficticio.",
  // Empresa ficticia con datos de contacto inventados: no debe aparecer en buscadores.
  robots: { index: false },
};

// GitHub Pages no permite cabeceras HTTP, así que la CSP va en un <meta>. El
// export estático de Next escribe scripts en línea (el payload de RSC), por eso
// script-src necesita 'unsafe-inline'; aun así bloquea scripts de otros orígenes,
// objetos y cambios de <base>. frame-ancestors no funciona desde un <meta>.
// Solo en producción: el servidor de desarrollo de Next necesita eval.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

// Marca que hay JavaScript antes de pintar: el CSS solo oculta lo que se revela
// al hacer scroll, y convierte el menú móvil en desplegable, si existe esta clase.
const MARCAR_JS = "document.documentElement.classList.add('js')";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: el script del <head> añade la clase "js" a <html>
    // antes de hidratar, y React avisaría de la diferencia con el HTML generado.
    <html lang="es" suppressHydrationWarning>
      <head>
        {process.env.NODE_ENV === "production" && (
          <meta httpEquiv="Content-Security-Policy" content={CSP} />
        )}
        <script dangerouslySetInnerHTML={{ __html: MARCAR_JS }} />
      </head>
      <body>
        <Cabecera />
        <main id="contenido">{children}</main>
        <Pie />
        <Revelado />
      </body>
    </html>
  );
}
