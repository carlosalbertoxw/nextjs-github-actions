// Sirve un build estatico como lo hace GitHub Pages, para las pruebas E2E:
//   node scripts/servidor-pages.mjs <carpeta> <base> <puerto>
//
// - Todo cuelga de <base> (p. ej. /mi-repo/), como un sitio de proyecto.
// - /ruta/ sirve ruta/index.html; /ruta sin barra redirige con 301 si es carpeta.
// - /ruta sirve ruta.html si existe (Pages admite URLs sin extension).
// - Lo que no existe responde 404 con el 404.html del sitio.
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { basename, dirname, extname, join, resolve, sep } from "node:path";

const [carpeta = "dist", base = "/", puerto = "4173"] = process.argv.slice(2);
const raiz = resolve(carpeta);

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const esArchivo = async (ruta) => (await stat(ruta).catch(() => null))?.isFile() ?? false;
const esCarpeta = async (ruta) => (await stat(ruta).catch(() => null))?.isDirectory() ?? false;

function enviar(respuesta, estado, archivo) {
  respuesta.writeHead(estado, {
    "Content-Type": TIPOS[extname(archivo)] ?? "application/octet-stream",
  });
  createReadStream(archivo).pipe(respuesta);
}

async function resolver(camino) {
  // Evita salir de la carpeta del build con ../
  const destino = resolve(join(raiz, camino));
  if (destino !== raiz && !destino.startsWith(raiz + sep)) return null;

  if (camino.endsWith("/")) {
    const indice = join(destino, "index.html");
    return (await esArchivo(indice)) ? { archivo: indice } : null;
  }
  if (await esArchivo(destino)) return { archivo: destino };
  if (await esCarpeta(destino)) return { redirigir: `${camino}/` };
  if (await esArchivo(`${destino}.html`)) return { archivo: `${destino}.html` };

  // Solo para builds hechos en Windows: Next exporta ahi los segmentos de RSC
  // como carpetas (casos/__next.casos/__PAGE__.txt) en lugar del archivo plano
  // que pide el navegador (casos/__next.casos.__PAGE__.txt). El build de CI, en
  // Linux, genera el nombre plano y GitHub Pages lo sirve sin este rodeo.
  const segmento = basename(destino).match(/^__next\.([^.]+)\.(.+)\.txt$/);
  if (segmento) {
    const enCarpetas = join(
      dirname(destino),
      `__next.${segmento[1]}`,
      `${segmento[2].replaceAll(".", sep)}.txt`,
    );
    if (await esArchivo(enCarpetas)) return { archivo: enCarpetas };
  }
  return null;
}

createServer(async (peticion, respuesta) => {
  const { pathname, search } = new URL(peticion.url, "http://localhost");

  if (`${pathname}/` === base) {
    respuesta.writeHead(301, { Location: `${base}${search}` }).end();
    return;
  }

  const encontrado = pathname.startsWith(base)
    ? await resolver(decodeURIComponent(pathname.slice(base.length - 1)))
    : null;

  if (encontrado?.redirigir) {
    respuesta.writeHead(301, { Location: `${base.slice(0, -1)}${encontrado.redirigir}${search}` });
    respuesta.end();
  } else if (encontrado) {
    enviar(respuesta, 200, encontrado.archivo);
  } else if (await esArchivo(join(raiz, "404.html"))) {
    enviar(respuesta, 404, join(raiz, "404.html"));
  } else {
    respuesta.writeHead(404).end("404");
  }
}).listen(Number(puerto), () => {
  console.log(`Sirviendo ${raiz} en http://localhost:${puerto}${base}`);
});
