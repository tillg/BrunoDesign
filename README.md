# BrunoDesign

A standard 3D persona plus a matching design system for explainer websites and videos.
Personas are built from three.js primitives, so they can be rebuilt in Blender for film work.

## Pages

| Page | Content |
|---|---|
| `personas.html` | 21 persona candidates with round logo, app icon and 1024 px icon export |
| `styles.html` | 17 colour and render style sets |
| `bruno.html` | Working copy of Bruno in Green Graphite: backpack and pole switches, walk cycle, turnaround |
| `design-system.html` | The Green Graphite design system: tokens, type, layout, components, Bruno rules |

## Files

- `common.js`, `common.css`: persona kit, styles, personas, shared page chrome
- `bruno.js`: Bruno working copy (persona, logo mark, walk cycle)
- `green-graphite.css`: design-system tokens (`--gg-*`) and components (`.gg-*`)
- `livereload.js`: reloads open pages on localhost when a file changes

## Run locally

```sh
python3 -m http.server 8731
open http://localhost:8731/personas.html
```
