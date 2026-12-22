<p align="center"><img src="docs/images/bruno-walk.gif" width="300" alt="Bruno, the mountain bear, walking with backpack and trekking pole"></p>

<p align="center">
  <img src="docs/images/bruno-logo.svg" width="120" alt="Bruno round logo">
  &nbsp;&nbsp;
  <img src="docs/images/bruno-app-icon.svg" width="120" alt="Bruno app icon">
</p>

<h1 align="center">BrunoDesign</h1>

<p align="center">A standard 3D persona plus a matching design system for explainer websites and videos.</p>

<p align="center"><b>Live:</b> <a href="https://tillg.github.io/BrunoDesign/">tillg.github.io/BrunoDesign</a></p>

Personas are built only from three.js primitives (spheres, boxes, cylinders, cones, rings), so they can be rebuilt in Blender for film work. The chosen persona is **Bruno**, a mountain bear, in the **Green Graphite** style: greyscale with one deep green accent, derived from the bear_design spec.

## Pages

### Persona casting: `personas.html`

21 candidates (animals, robots, insects, full-body sporty characters). Each has a live 3D model, a round logo, an iPhone app icon with a 1024 px export, and can be shown in any style set.

![Persona casting page](docs/images/personas.png)

### Style sets: `styles.html`

17 complete looks, each with a palette by role, a type pairing, 2D diagram rules, a 3D render recipe and motion notes. Pick a persona to preview it in every style.

![Style sets page](docs/images/styles.png)

### Bruno: `bruno.html`

The working copy of Bruno in Green Graphite: switches for backpack and trekking pole, a walk cycle in which the pole is planted in step with the opposite foot, a four-view turnaround and the palette.

![Bruno page](docs/images/bruno-page.png)

### Design system: `design-system.html`

The Green Graphite design system: principles, colour tokens for light and dark, type scale, spacing and layout, live components with their code, Bruno and imagery rules, accessibility contrast table and a starter page.

![Design system page](docs/images/design-system.png)

### Multilingual pages (draft): `languages.html`

A demo page in English (`languages.html`), German (`de/languages.html`) and partly French (`fr/languages.html`): one page per language, joined by a language switch and `hreflang` links. Structure and rules: section "Languages" in `design-system.html`.

## Voice

Bruno speaks German and English, rendered locally with Qwen3-TTS (mlx-audio), cloned from the chosen references in `voice/ref-long/`. Use it like `say -o`:

```sh
voice/say.py -l de -o clip.wav "Hallo, ich bin Bruno."
```

Listening tests: `voice/index.html`. Research: `docs/voice-research.md`.

## Files

- `common.js`, `common.css`: persona kit, styles, personas, shared page chrome
- `bruno.js`: Bruno working copy (persona, logo mark, walk cycle)
- `green-graphite.css`: design-system tokens (`--gg-*`) and components (`.gg-*`)
- `gg-lang.js`: remembers the chosen language and hints at a page in the visitor's language
- `livereload.js`: reloads open pages on localhost when a file changes
- `docs/images/`: README illustrations, Bruno logo and app icon as SVG

## Run locally

```sh
python3 -m http.server 8731
open http://localhost:8731/personas.html
```

## Publishing

Every push to `main` deploys the pages to GitHub Pages (`.github/workflows/pages.yml`): the HTML, CSS and JS in the root plus `docs/`, `voice/` and the language folders `de/` and `fr/`, without the Python scripts and the source WAVs. `index.html` forwards to `bruno.html`.
