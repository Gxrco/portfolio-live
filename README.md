# GERCO · gerco.works

Portafolio estático bilingüe de Gerson Ramírez. El teclado ANSI de 61 teclas se construye en el navegador con Three.js.

## Desarrollo

Usa Node.js 24 LTS y npm. Desde la raíz del proyecto ejecuta

```sh
npm ci
npm run dev
```

Abre la dirección que muestre Vite. La rueda, el trackpad y el desplazamiento táctil controlan la animación. Usa Esc para ir a la presentación. Durante el inicio, las teclas físicas y el puntero activan las teclas del modelo.

| Ruta | Vista |
| --- | --- |
| `/` | Secuencia completa |
| `/?p=0` | Teclado RGB con notas y bolígrafo, sin la espera del arranque |
| `/?p=0&desk=clean` | Mismo encuadre con la mesa despejada |
| `/?desk=clean` | Recorrido completo con la mesa despejada |
| `/?p=0.6` | Toma macro GERCO |
| `/?p=0.8` | Vuelo de las cinco teclas al logo |
| `/?p=0.92` | Llegada de las teclas al destino |
| `/?p=0.93` | Aparición de la barra alrededor de las letras |
| `/?debug` | Leva y FPS en desarrollo |
| `/?debug&p=0.6` | Ajustes con progreso fijo |
| `/#about`, `/#experience`, `/#projects`, `/#skills`, `/#contact` | Entrada directa |

El parámetro `p` acepta valores de 0 a 1. Para ajustar el ancho máximo del teclado en píxeles CSS, edita `camera.maxWidth` en `src/hero/timeline.ts`. Los cuatro valores corresponden al inicio, al acercamiento, a la toma macro y al alejamiento. Los ajustes K0–K3 de Leva controlan la altura de cámara. Los cambios de Leva duran hasta recargar. Para conservarlos, edita `src/hero/timeline.ts`.

## Contenido pendiente

- Añade una foto cuadrada en `public/me.jpg`. Mientras falte se muestra una composición con cinco teclas.
- Añade el CV en `public/Gerson_Ramirez_CV.pdf`. Usa una versión pública sin teléfono ni dirección. Los botones de descarga se habilitan cuando existe el archivo.

Reinicia Vite al añadir la foto o el PDF.

## Edición del perfil

Las URL de LinkedIn y GitHub y el correo están en `src/content/index.ts`. En `src/content/projects.ts` se definen el orden de los proyectos profesionales y públicos, las tecnologías y los enlaces a los repositorios. Cada identificador debe tener una ficha con título, etiqueta, resumen y secciones de detalle en `src/content/en.ts` y `src/content/es.ts`. Las fichas se abren desde `/#projects` y se cierran con Escape, el botón de cierre o un clic fuera de la ficha.

## Pruebas y publicación

```sh
npm test
npx playwright install chromium
npm run snapshots
npm run build
npm run preview
```

La prueba de Node valida la distribución, la geometría y la coreografía. Playwright abre una previsualización temporal en localhost, captura nueve poses y cinco secciones a 1440 × 900 y 390 × 844, prueba Escape, idioma, certificaciones, movimiento reducido y ausencia de WebGL. Guarda los PNG, la consola y el informe de Lighthouse en `snapshots/`. También regenera `public/og.png` a partir de la pose 0.6. Ejecuta el build después para incluir esa imagen en la distribución. Para repetir solo la medición de escritorio usa `npm run audit:desktop`. La auditoría usa el puerto local 9337 para Chromium.

Publica el contenido de `dist/` en la raíz del dominio. No se necesita ningún servicio de aplicación. La acción de correo abre el cliente del visitante y la función de copiar requiere HTTPS o localhost.

## Arquitectura

- `src/hero/layout.ts`, `keycapGeometry.ts` y `legendAtlas.ts` contienen los datos ANSI, la superficie esculpida y las máscaras tipográficas.
- `src/hero/Stage.tsx` conecta el DOM al worker de render. `Scene.tsx` contiene la cámara, las luces y los efectos compartidos con `HeroCanvas.tsx`, que se usa en depuración y si no hay transferencia de canvas.
- `src/lib/scroll.ts` sincroniza Lenis con ScrollTrigger. `src/hero/timeline.ts` calcula las poses a partir del progreso.
- `src/three-inline/` coordina el canvas transparente de las secciones. En escritorio usa vistas interactivas y en móvil pinta las mismas teclas en lienzos integrados en el texto para que se desplacen juntos.
- Consulta `DECISIONS.md` para las decisiones de encuadre, compatibilidad y rendimiento.
