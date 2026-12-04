# Golden Panda · Invitación general (plantilla de venta)

HTML/CSS/JS estático: se abre con doble clic en `index.html` (file://) o se publica tal cual. Sin build, sin npm, sin módulos ES; solo scripts clásicos con `defer` y rutas relativas. GSAP 3.12.5 + ScrollTrigger vienen de cdnjs (con SRI); si no cargan, la página se ve completa sin animar.

## Animaciones

Archivos nuevos (≈ 53 KB entre los cuatro, sin contar GSAP):

- `css/scroll-animations.css` y `js/scroll-animations.js`: entradas con scroll.
- `css/scenes.css` y `js/scenes.js`: apertura, escena fijada, parallax, flip, confeti y transiciones.

Qué hace cada bloque:

- **Apertura**: sobre azul/dorado con "Golden Panda" y "Toca para abrir". Solapa 3D, carta que sube, confeti dorado y zoom a la portada. Scroll bloqueado y resto de la página en `inert` mientras está activa. No hay audio en esta plantilla, así que no arranca música (si algún día se agrega, engánchala al clic de `#intro-btn`).
- **Escena fijada** (pin + scrub en la portada): el título queda fijo, la portada se oscurece y entran "Nuestra propuesta", el título, la primera frase del párrafo y las 3 cifras. Todo se lee del HTML de la sección "about" (no está escrito en el JS). Solo si la portada cabe en pantalla (alto ≥ 800 px escritorio, ≥ 700 px celular) y sin dispositivo de gama baja.
- **Entradas con scroll** (reemplazan a `.reveal-*` mientras GSAP está activo): portada (etiqueta, título con destello que cruza, subtítulo, botones), título de sección palabra por palabra, tarjetas de estadísticas, tarjetas de servicios (con zoom de foto), pasos del proceso (icono con rebote, conectores que se dibujan), CTA (trazos dorados que se dibujan, botón de WhatsApp con pulso) y pie.
- **Parallax**: rombos, destellos y anillos tras cada sección (4 en escritorio, 2 en celular, 1 en gama baja).
- **Separadores**: filigrana dorada que se dibuja al entrar a Servicios, Proceso y Contacto.
- **Profundidad**: las tarjetas de servicios se desplazan/escalan levemente con el scroll.
- **Confeti**: canvas propio (72/48/24 partículas) al abrir el sobre y al tocar "Escribinos por WhatsApp" (el enlace no se bloquea). Colores del `:root` (dorados, blanco, crema).
- **Flip**: marcador `data-flip` para contadores tipo tablero. Esta plantilla no tiene cuenta regresiva, así que hoy no actúa sobre nada (queda listo; las cifras de estadísticas siguen contándose con `main.js`).

Convivencia con lo existente: `css/animations.css` (`.reveal-up/left/right/fade/scale`, `.delay-N`) y el IntersectionObserver de `main.js` siguen intactos y son el fallback. Con `html.anim-on` el CSS viejo se apaga para esos elementos y los anima GSAP (respetando `delay-N`). El contador de `.stat-number`, el tilt de planes, los modales, `nav.js` y los keyframes de la portada (blobs, partículas, flecha) no se tocaron.

Reglas: solo transform/opacity (desenfoque únicamente en títulos de escritorio), `once: true`, `will-change` solo durante la animación. Con `prefers-reduced-motion` o sin GSAP no se activa nada. Modo ahorro / gama baja (`saveData`, ≤ 2 GB, ≤ 2 núcleos) recorta o apaga lo pesado. Al girar el celular o cambiar el ancho se recalcula todo (`ScrollTrigger.refresh()` + `gsap.matchMedia`). Si JS/GSAP no cargan en 4.5 s, un vigilante en el `<head>` quita la pantalla de apertura.

## Desactivar

Todo: primera línea de `js/scroll-animations.js`:

```js
const ANIMACIONES_ACTIVAS = false;
```

Por bloque: constantes al inicio de `js/scenes.js` (`false` apaga solo ese bloque):

```js
const APERTURA     = true;   // sobre de apertura
const ESCENAS      = true;   // portada fijada con scroll
const PARALLAX     = true;   // capas decorativas
const FLIP         = true;   // contador tipo tablero ([data-flip])
const CONFETI      = true;   // confeti en canvas
const TRANSICIONES = true;   // títulos por palabras, separadores, profundidad de tarjetas
```

## Reutilizar en otra página

1. Copia los 4 archivos.
2. En `index.html`: enlaza los dos CSS después de `components.css`; copia el script del vigilante del `<head>`, el sprite SVG (`i-star`, `i-diamond`, `i-ring`, `i-seal`) y el bloque `#intro`; agrega al final `<script defer>` en este orden: `scenes.js`, gsap, ScrollTrigger, `scroll-animations.js`.
3. Usa las mismas clases (`.hero-title`, `.hero-tag`, `.about-text`, `.stat-item`, `.service-card`, `.process-step`, `.cta-inner`, `.btn-whatsapp`, `.section-header`) o ajusta los selectores en las funciones por sección (`hero`, `about`, `servicios`, `proceso`, `contacto`, `pie`) y en `PXD` (parallax). Las funciones cuyo bloque no exista se omiten.
4. Los colores salen de las variables de `:root` (`--c-gold`, `--c-primary`, `--c-dark`…); no hay colores nuevos.
