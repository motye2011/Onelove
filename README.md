# Mi más hermosa obsesión

Una experiencia web romántica de estética **Dark Romance**: negro profundo, borgoña, rojo vino, oro viejo, rosas victorianas, pétalos cayendo y música ambiental generada en el navegador.

La página está construida con HTML, CSS y JavaScript puros. No necesita instalación, compilación ni servidor.

## Cómo abrirla

Puedes abrir directamente `index.html` en cualquier navegador moderno.

Si quieres servirla localmente:

```bash
npx serve .
```

o

```bash
python -m http.server 8000
```

## Personalización rápida

### 1. Ajustes generales

Abre `js/config.js` y ajusta:

- `musicVolume`: volumen general de la música (de `0` a `1`).
- `petalDensity`: cantidad de pétalos (`0.6` menos, `1.4` más).

### 2. Los poemas

El poema principal está en `index.html`, dentro de `<div class="poem__text" id="poem-text">`. Cada frase está en un `<p class="poem__line">`.

La confesión final está en el párrafo `<p class="eternity__copy">`, dentro de la sección `#mil-vidas`.

El texto actual se conserva exactamente como fue escrito. Si haces cambios, mantén las etiquetas y modifica solo el contenido entre ellas.

### 3. Los nombres, la firma y otros textos

Todo el contenido editorial está directamente en `index.html`, así puedes adaptar cualquier frase sin tocar la lógica.

## Estructura

```text
dark-romance/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── config.js
│   └── main.js
└── assets/
    ├── favicon.svg
    ├── ornament.svg
    ├── rose-line.svg
    └── rose-vintage.webp
```

## Detalles técnicos

- Diseño responsive para móvil, tablet y escritorio.
- Animaciones con `IntersectionObserver`, `requestAnimationFrame` y transiciones CSS.
- Pétalos dibujados en `<canvas>` con densidad adaptativa y respeto por `prefers-reduced-motion`.
- Música ambiental generativa con Web Audio API: pads, textura de lluvia y campanas. No depende de archivos de audio externos.
- Navegación por tres capítulos, barra de progreso de lectura, luz que sigue al cursor y paralaje sutil.
- La pantalla de bienvenida bloquea el contenido hasta pulsar **Entrar**.
- Todos los botones y enlaces tienen estados accesibles.

## Créditos de arte

La rosa victoriana de `assets/rose-vintage.webp` es una adaptación cromática y recorte de la ilustración botánica **Rosa gallica regalis** de Pierre-Joseph Redouté, publicada en *Les Roses* (1817–1824). La obra original se encuentra en dominio público.

Fuente: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Redoute_-_Rosa_gallica_regalis.jpg)

Tipografías: **Cormorant Garamond** y **Cinzel**, cargadas desde Google Fonts con Georgia y Times New Roman como respaldo.

---

Hecho para una sola persona, en un pequeño universo que solo existe porque ella está en él.
