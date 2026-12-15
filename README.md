# GERCO · gerco.works

Portafolio bilingüe (inglés y español) de Gerson Ramírez, ingeniero de software enfocado en backend, integraciones, nube y ciberseguridad.

![Toma macro de las teclas GERCO](public/og.png)

La página se abre con un teclado mecánico ANSI de 61 teclas modelado en el navegador con Three.js, sin modelos ni texturas externas. Al desplazarte, la cámara se acerca a las teclas G, E, R, C y O, que después vuelan hasta el encabezado y se convierten en el logo. En el resto del sitio, cada título empieza con una tecla 3D.

## Características

- **Teclado procedural.** La geometría esculpida de cada tecla, las leyendas y la retroiluminación RGB se generan en código. El atlas de leyendas se dibuja con Geist al cargar la página.
- **Render fuera del hilo principal.** El hero transfiere su canvas a un Web Worker con `OffscreenCanvas`. Si el navegador no lo permite, la misma escena se ejecuta en el hilo principal.
- **Animación guiada por el scroll.** Lenis y GSAP ScrollTrigger convierten el desplazamiento en poses de cámara. En pantallas táctiles el navegador controla el desplazamiento de forma nativa.
- **Alternativas sin WebGL.** Con `prefers-reduced-motion` o sin WebGL2 se muestran teclas hechas con CSS, y el contenido es el mismo.
- **Bilingüe.** El inglés vive en `/` y el español en `/es/`, cada uno con su título, descripción, `hreflang` y datos estructurados. En `/` el idioma sigue la preferencia guardada o la del navegador, y el selector del encabezado cambia de URL sin recargar.
- **Legible sin JavaScript.** El build escribe el texto de todas las secciones dentro de cada HTML para los rastreadores que no ejecutan JavaScript. Ese bloque está oculto visualmente y React lo reemplaza al montar la página.
- **Sitio estático.** No usa servidor de aplicación. El correo abre el cliente del visitante.

## Tecnologías

React 19, TypeScript, Vite, Three.js con React Three Fiber, drei y postprocessing, GSAP, Lenis, Tailwind CSS 4, y las fuentes Geist y Geist Mono. Las pruebas usan Node y Playwright, y la medición de rendimiento usa Lighthouse.

## Requisitos del navegador

Para ver el hero en 3D, el navegador necesita WebGL2 con aceleración por hardware. Si la aceleración gráfica está desactivada, que en Chrome o Brave se cambia en `chrome://settings/system` o `brave://settings/system`, el navegador no ofrece WebGL y el sitio muestra la versión en CSS.

## Desarrollo local

Requiere Node.js 24 LTS y npm.

```sh
npm ci
npm run dev
```

Abre la dirección que muestre Vite. La rueda, el trackpad y el desplazamiento táctil controlan la animación, y Esc salta la presentación. Durante el inicio, las teclas físicas y el puntero también pulsan las teclas del modelo.

### Rutas útiles

| Ruta | Vista |
| --- | --- |
| `/` | Secuencia completa en inglés |
| `/es/` | Secuencia completa en español |
| `/?p=0` | Teclado RGB con notas y bolígrafo, sin la espera del arranque |
| `/?p=0&desk=clean` | Mismo encuadre con la mesa despejada |
| `/?desk=clean` | Recorrido completo con la mesa despejada |
| `/?p=0.6` | Toma macro GERCO |
| `/?p=0.8` | Vuelo de las cinco teclas al logo |
| `/?p=0.92` | Llegada de las teclas al encabezado |
| `/?p=0.93` | Aparición de la barra alrededor de las letras |
| `/?debug` | Panel de Leva y FPS, solo en desarrollo |
| `/?debug&p=0.6` | Ajustes con el progreso fijo |
| `/#about`, `/#experience`, `/#projects`, `/#skills`, `/#contact` | Entrada directa a una sección |

El parámetro `p` fija el progreso de la animación entre 0 y 1. Las poses de cámara y el ancho máximo del teclado en cada fase están en `src/hero/timeline.ts`. Los cambios hechos en Leva se pierden al recargar, así que para conservarlos hay que copiarlos a ese archivo.

## Contenido

- **Textos.** Están en `src/content/en.ts` y `src/content/es.ts`, incluidos el título y la descripción de cada idioma (`seoTitle` y `seoDescription`).
- **Enlaces y correo.** Están en `src/content/index.ts`.
- **Proyectos.** `src/content/projects.ts` define el orden, las tecnologías y los enlaces a repositorios. Cada identificador necesita su ficha en los dos archivos de idioma. Las fichas se abren en un diálogo desde `/#projects`.
- **Foto (opcional).** Si existe `public/me.jpg` (cuadrada), aparece en «Sobre mí». Si no, se muestra una composición de cinco teclas.
- **CV (opcional).** Si existe `public/Gerson_Ramirez_CV.pdf`, el botón del encabezado y el de Contacto lo descargan. Si no, el encabezado enlaza a LinkedIn. El PDF tiene que ser una versión pública, sin teléfono ni dirección.

Reinicia Vite después de añadir la foto o el PDF, porque su existencia se comprueba al arrancar.

## Pruebas

```sh
npm test
npx playwright install chromium
npm run snapshots
```

- `npm test` valida la distribución del teclado, la geometría, la coreografía del scroll, las fichas en los dos idiomas y los enlaces.
- `npm run snapshots` hace el build y abre una previsualización local con Playwright. Captura nueve poses y cinco secciones a 1440 × 900 y 390 × 844, y comprueba Escape, el cambio de idioma, las certificaciones, el movimiento reducido y la versión sin WebGL. Guarda las capturas, la consola y el informe de Lighthouse en `snapshots/`, y regenera `public/og.png` a partir de la pose 0.6.
- `npm run audit:desktop` repite solo la medición de Lighthouse en escritorio. Usa el puerto local 9337.

## Publicación

```sh
npm run build
npm run preview
```

Publica el contenido de `dist/` en la raíz del dominio. Cualquier hosting estático sirve. El botón para copiar el correo necesita HTTPS, o localhost durante el desarrollo.

El build genera `dist/index.html` y `dist/es/index.html` con el plugin `seo-pages` de `vite.config.ts`, que usa `scripts/seo.ts`. `public/robots.txt` y `public/sitemap.xml` apuntan a `https://www.gerco.works`. Actualiza `lastmod` en el sitemap cuando cambie el contenido. `vercel.json` añade la cabecera `X-Content-Type-Options`.

## Arquitectura

| Ruta | Responsabilidad |
| --- | --- |
| `src/hero/layout.ts`, `keycapGeometry.ts`, `legendAtlas.ts` | Distribución ANSI, superficie esculpida de las teclas y atlas de leyendas |
| `src/hero/Stage.tsx`, `render.worker.tsx` | Conexión del DOM con el worker de render |
| `src/hero/Scene.tsx`, `HeroCanvas.tsx` | Cámara, luces y efectos. `HeroCanvas` se usa en depuración y cuando no se puede transferir el canvas |
| `src/hero/timeline.ts`, `src/lib/scroll.ts` | Poses calculadas a partir del progreso y sincronización de Lenis con ScrollTrigger |
| `src/three-inline/` | Teclas de las secciones: vistas interactivas en escritorio y lienzos integrados en el texto en móvil |
| `src/sections/`, `src/components/` | Secciones y componentes de la interfaz |
| `scripts/seo.ts` | Metadatos, JSON-LD y texto estático de cada idioma para el build |

Las decisiones de encuadre, compatibilidad, rendimiento y contenido se explican en [`DECISIONS.md`](DECISIONS.md).

## Créditos

- Fuentes [Geist y Geist Mono](https://vercel.com/font) de Vercel, con licencia SIL Open Font License, servidas mediante Fontsource.
- La carpeta `.claude/skills/unslop` contiene [unslop](https://github.com/heydamir/unslop), de Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), con licencia CC BY 4.0. Se usó para revisar el diseño de las secciones.

Este repositorio no incluye una licencia de código abierto.
