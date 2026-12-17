# nextjs-github-actions

Sitio estático de demostración hecho con **Next.js** (export estático) y publicado en
**GitHub Pages** mediante GitHub Actions.

Es la web de _Cauce_, una empresa ficticia de analítica operativa: cinco páginas
(inicio, servicios, precios, casos y contacto) más una 404, con menú responsive,
conmutador de precios, formulario validado en el navegador y animaciones de
aparición al hacer scroll. Todo el contenido y las cifras son inventados.

## Tecnologías

- Next.js 16 (App Router, `output: "export"`)
- React 19
- TypeScript
- pnpm
- GitHub Pages y GitHub Actions

## Requisitos

- Node.js 24 o superior (la versión está fijada en `.nvmrc`)
- pnpm (la versión exacta está en el campo `packageManager` de `package.json`;
  con `corepack enable` se usa esa automáticamente)
- Una cuenta de GitHub

## Desarrollo local

```bash
pnpm install
pnpm dev
```

Ojo: como hay `basePath`, el sitio en desarrollo vive en
http://localhost:3000/nextjs-github-actions/ (la raíz devuelve 404).

| Comando         | Qué hace                                                      |
| --------------- | ------------------------------------------------------------- |
| `pnpm dev`      | Servidor de desarrollo con recarga en caliente                |
| `pnpm build`    | Genera el sitio estático en `out/`                            |
| `pnpm lint`     | Revisa el código con ESLint                                   |
| `pnpm format`   | Formatea con Prettier (`pnpm format:check` solo comprueba)    |
| `pnpm test`     | Pruebas unitarias con Vitest (`src/lib/`)                     |
| `pnpm test:e2e` | Pruebas E2E con Playwright sobre `out/` (antes, `pnpm build`) |

Todo corre también en CI. Para las pruebas E2E en local hace falta el navegador de
Playwright, una sola vez: `pnpm exec playwright install chromium`.

## Páginas

| Ruta         | Contenido                                                                              |
| ------------ | -------------------------------------------------------------------------------------- |
| `/`          | Hero con un panel decorativo, ventajas, proceso, métricas y testimonio                 |
| `/servicios` | Cuatro bloques de servicio, integraciones y alcance                                    |
| `/precios`   | Conmutador mensual/anual, planes, tabla comparativa y FAQ de facturación               |
| `/casos`     | Tres casos de éxito (contexto, solución y resultado)                                   |
| `/contacto`  | Formulario validado en el navegador, datos de la oficina y FAQ                         |
| `404.html`   | Se genera desde `src/app/not-found.tsx`; GitHub Pages lo sirve ante rutas desconocidas |

## Estructura

```
├── next.config.ts            # export estático + basePath (¡edítalo antes de publicar!)
├── src/
│   ├── app/                  # cada carpeta con page.tsx = una ruta
│   │   ├── layout.tsx        # <html>, cabecera, pie, metadatos comunes y CSP
│   │   ├── page.tsx          # /
│   │   ├── servicios/        # /servicios
│   │   ├── precios/          # /precios
│   │   ├── casos/            # /casos
│   │   ├── contacto/         # /contacto
│   │   ├── not-found.tsx     # out/404.html
│   │   ├── globals.css       # hoja única: tokens, layout y componentes
│   │   └── icon.svg          # favicon
│   ├── components/
│   │   ├── cabecera.tsx      # menú + marca del enlace activo     ("use client")
│   │   ├── revelado.tsx      # aparición progresiva al hacer scroll ("use client")
│   │   ├── planes.tsx        # conmutador mensual / anual          ("use client")
│   │   ├── formulario-contacto.tsx  # validación del contacto      ("use client")
│   │   ├── anio.tsx          # año del pie, leído en el navegador  ("use client")
│   │   ├── caso.tsx          # ficha de caso: props + children para el relato
│   │   ├── marca.tsx         # logotipo + nombre
│   │   └── pie.tsx
│   └── lib/                  # lógica sin React, con sus pruebas unitarias
│       ├── metadatos.ts      # título, canónica y Open Graph de cada página
│       ├── formulario.ts     # reglas de validación del contacto
│       └── rutas.ts
├── e2e/                      # pruebas E2E (Playwright)
├── scripts/
│   └── servidor-pages.mjs    # sirve out/ como GitHub Pages para las E2E
├── pnpm-workspace.yaml       # ajustes de pnpm (dependencias opcionales, overrides)
├── .nvmrc                    # versión de Node (la usa también el workflow)
└── .github/
    ├── workflows/nextjs.yml  # valida, despliega y fusiona los PR de Dependabot
    └── dependabot.yml        # actualizaciones mensuales de dependencias y Actions
```

Las páginas son componentes de servidor: se renderizan una vez al construir. Solo los
componentes marcados con `"use client"` envían JavaScript al navegador.

### Metadatos, noindex y CSP

- **Cada página** exporta `metadatosDePagina()` (`src/lib/metadatos.ts`), que fija el título,
  la descripción, la URL canónica y Open Graph. `metadataBase` en `layout.tsx` lleva el
  dominio y el `basePath`, porque Next no añade el `basePath` a esas URL.
- **No se indexa**: el layout pone `noindex` en todo el sitio, porque la empresa y sus datos
  de contacto son ficticios.
- **Funciona sin JavaScript**: un script en el `<head>` añade la clase `js` a `<html>`, y
  el CSS solo oculta lo que aparece al hacer scroll, o convierte el menú móvil en
  desplegable, cuando esa clase existe.
- **CSP**: GitHub Pages no permite cabeceras HTTP, así que la política va en un `<meta>` del
  layout, solo en producción. El export estático escribe scripts en línea (el payload de
  RSC), por eso `script-src` necesita `'unsafe-inline'`; aun así bloquea scripts de otros
  orígenes. No hay atributos `style`: las alturas del gráfico de la portada están en
  `globals.css`.

### El formulario de contacto

GitHub Pages es hosting estático: no hay servidor que reciba el POST. El formulario valida
y confirma en el navegador, a modo de demostración. Para recibir los mensajes de verdad,
apunta el `action` a un servicio externo (Formspree, Basin, Getform…), añádelo a
`form-action` en la CSP de `src/app/layout.tsx` y quita el `preventDefault()` y el
`console.info` de [src/components/formulario-contacto.tsx](src/components/formulario-contacto.tsx).

## Publicar en GitHub Pages

### 1. Ajusta `next.config.ts`

```ts
const nextConfig: NextConfig = {
  output: "export",
  basePath: "/nextjs-github-actions", // = nombre del repositorio
  trailingSlash: true,
  images: { unoptimized: true },
};
```

- `output: "export"` genera HTML estático en `out/`.
- `basePath` prefija rutas y assets (`/_next/…`). Debe coincidir con el nombre del
  repositorio. Si el repo se llama `<usuario>.github.io`, quítalo.
- `trailingSlash` genera `precios/index.html`, que Pages sirve como `/precios/`.
- `images.unoptimized` es obligatorio: la optimización de imágenes necesita un servidor.

Cambia también `metadataBase` en `src/app/layout.tsx` (dominio + `basePath`), `SITIO` en
`e2e/sitio.spec.ts` y `base` en `playwright.config.ts`.

### 2. Sube el repositorio

```bash
git init -b main
git add .
git commit -m "Sitio estático con Next.js"
git remote add origin https://github.com/TU-USUARIO/nextjs-github-actions.git
git push -u origin main
```

### 3. Activa Pages

En GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

GitHub ofrece ahí una plantilla de workflow para Next.js; **no hace falta usarla**, el
repositorio ya incluye [.github/workflows/nextjs.yml](.github/workflows/nextjs.yml). En
cada `push` a `main`, el job `build` instala las dependencias con pnpm, pasa el lint, el
formato y las pruebas unitarias, construye el export estático y ejecuta las pruebas E2E
sobre él; `deploy` lo publica. En los pull requests solo corre `build`, sin desplegar.

### 4. Merge automático de Dependabot

Dependabot propone las actualizaciones una vez al mes: parches y menores juntos en un PR,
y cada versión mayor en el suyo. Cuando `build` pasa en un PR de parches o menores de npm, el job
`dependabot` lo fusiona con squash y lanza el despliegue de `main`. Las mayores se quedan
abiertas para revisarlas a mano.

Para que nada se fusione con el CI en rojo, `main` necesita una regla
(**Settings → Rules → Rulesets**) que exija el check `build`. Conviene activar también
**Automatically delete head branches** en **Settings → General**.

## Licencia

[MIT](LICENSE)
