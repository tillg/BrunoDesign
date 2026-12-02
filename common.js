/* Shared data + 3D kit for personas.html and styles.html.
   Every persona is built only from primitives (sphere, box, cylinder, cone, torus, lathe),
   the same way it would be blocked out in Blender. Requires three.js r128 (global THREE). */
(function () {
  "use strict";

  // ---------- style sets ----------
  const STYLES = [
    {
      id: "blueprint", name: "Workshop Blueprint", render: "line",
      mood: "Precise and engineered. Shows how things are built.",
      use: "Technical deep-dives, architecture, what happens inside a system",
      colors: { bg: "#0F2A4A", surface: "#163A64", ink: "#E8F1FF", primary: "#2F6FB5", secondary: "#7FB2E5", accent: "#FFC845", light: "#F4F8FF" },
      fonts: { display: "IBM Plex Mono", body: "IBM Plex Sans" },
      rules: ["Thin 1.5px strokes in ink on deep blue; fills only for accent highlights", "Dimension lines, dashed construction lines and mono labels that carry information", "Square corners; 90° and 45° angles only"],
      recipe: "Freestyle line render or Wireframe modifier with emission lines; flat blue world, no shading.",
      motion: "Lines draw on; parts slide apart into exploded views.",
      svg: { stroke: 1.5, radius: 0, dash: "5 4", fill: false }
    },
    {
      id: "clay", name: "Clay Studio", render: "clay",
      mood: "Soft, tactile and friendly. Feels handmade.",
      use: "Onboarding, consumer topics, anything that should feel approachable",
      colors: { bg: "#E4E2EE", surface: "#F4F3F9", ink: "#3B3552", primary: "#9C8CE0", secondary: "#7FCBB4", accent: "#FF9F80", light: "#FFFFFF" },
      fonts: { display: "Fredoka", body: "Nunito" },
      rules: ["Thick 3px rounded strokes, generous 18px corners", "Pastel fills, no pure black: ink is a deep plum", "Soft shadows instead of outlines"],
      recipe: "Principled BSDF roughness 1.0, subsurface 0.05, faint noise bump for fingerprints; one large soft area light.",
      motion: "Squash and stretch with slight overshoot; optional stop-motion at 12 fps.",
      svg: { stroke: 3, radius: 18, fill: true }
    },
    {
      id: "bauhaus", name: "Primary Geometry", render: "flat",
      mood: "Bold and graphic, like a Bauhaus poster.",
      use: "Abstract concepts, comparisons, data stories",
      colors: { bg: "#F2F0EB", surface: "#FFFFFF", ink: "#161616", primary: "#1F4E9E", secondary: "#E2B21C", accent: "#D63A2F", light: "#FAFAF7" },
      fonts: { display: "Archivo Black", body: "Jost" },
      rules: ["Circles, squares and triangles only; 4px black lines", "Primary colors on off-white, one color per object", "Asymmetric grid, oversized numbers"],
      recipe: "Toon BSDF with 2 bands (or Shader to RGB + constant Color Ramp); inverted-hull outline via Solidify with flipped normals.",
      motion: "Snappy linear moves, hard cuts, rotations in 90° steps.",
      svg: { stroke: 4, radius: 0, fill: true }
    },
    {
      id: "nightlab", name: "Night Lab", render: "glow",
      mood: "Futuristic and focused, a little mysterious.",
      use: "Security, AI, networks, data flows inside the machine",
      colors: { bg: "#0B0F1A", surface: "#141C2E", ink: "#D6E4FF", primary: "#22314F", secondary: "#3A4C74", accent: "#2EF2C8", light: "#FF5FD2" },
      fonts: { display: "Space Grotesk", body: "JetBrains Mono" },
      rules: ["Dark navy grounds with glowing teal and magenta lines", "Hologram wireframes; light comes from the objects", "Mono labels, 1px grids"],
      recipe: "Emission shaders + Bloom in Eevee; Wireframe modifier on a duplicate mesh; dark volumetric world.",
      motion: "Slow drifts, pulses travelling along paths, scan lines.",
      svg: { stroke: 1.5, radius: 6, fill: false, glow: true }
    },
    {
      id: "riso", name: "Riso Print", render: "riso", outline: "#2A3B8F",
      mood: "Playful and printed, with zine energy.",
      use: "Culture topics, workshops, team updates, social posts",
      colors: { bg: "#F5F5F0", surface: "#FFFFFF", ink: "#2A3B8F", primary: "#FF48B0", secondary: "#FFE45C", accent: "#00A39A", light: "#FFFFFF" },
      fonts: { display: "Bricolage Grotesque", body: "Space Mono" },
      rules: ["Two or three flat inks that overprint (multiply)", "Slight misregistration and grain", "Chunky grotesk headlines"],
      recipe: "Toon BSDF 2 bands + Freestyle lines in blue; compositor adds grain and a 2px channel offset.",
      motion: "Stepped 8 to 12 fps with jittery line boil.",
      svg: { stroke: 2.5, radius: 4, fill: true, misreg: true }
    },
    {
      id: "nordic", name: "Nordic Calm", render: "soft",
      mood: "Quiet, trustworthy and considered.",
      use: "Health, finance, process explanations for broad audiences",
      colors: { bg: "#E6ECE8", surface: "#F7F9F7", ink: "#2E3A3F", primary: "#8DA399", secondary: "#C9B79C", accent: "#D8A64A", light: "#FFFFFF" },
      fonts: { display: "Sora", body: "Manrope" },
      rules: ["Muted sage and birch on fog grey, lots of whitespace", "2px strokes, 10px corners, no outlines on 3D", "At most one mustard accent per frame"],
      recipe: "Principled BSDF roughness 0.8, soft HDRI, gentle AO; matte floor with contact shadow.",
      motion: "Slow ease-in-out, gentle camera dollies, nothing bounces.",
      svg: { stroke: 2, radius: 10, fill: true }
    },
    {
      id: "toon", name: "Toon Pop", render: "toon",
      mood: "Energetic cartoon with high contrast.",
      use: "Education for younger audiences, launches, short social clips",
      colors: { bg: "#CFEAFF", surface: "#FFFFFF", ink: "#1B1B2F", primary: "#FF7A1A", secondary: "#1FB5A8", accent: "#FFD23F", light: "#FFFFFF" },
      fonts: { display: "Baloo 2", body: "Nunito" },
      rules: ["Thick dark outlines, 3-band cel shading", "Saturated orange, teal and yellow on sky blue", "Speech bubbles and motion lines"],
      recipe: "Toon BSDF with 3 bands; Grease Pencil Line Art modifier at 3px; flat sky world.",
      motion: "Anticipation, overshoot, smear frames, holds.",
      svg: { stroke: 3.5, radius: 14, fill: true }
    },
    {
      id: "lowpoly", name: "Low-Poly Earth", render: "lowpoly",
      mood: "Crafted, natural and a bit game-like.",
      use: "Sustainability, logistics, geography, step-by-step journeys",
      colors: { bg: "#DCE7E0", surface: "#F2F6F3", ink: "#20302A", primary: "#3E8E5E", secondary: "#C98F3D", accent: "#4F9BD9", light: "#F6F1E3" },
      fonts: { display: "Outfit", body: "Outfit" },
      rules: ["Visible facets: 6 to 8 segments per circle", "Earthy green and ochre with a sky accent", "Angular icons, no curves"],
      recipe: "Low-segment primitives or planar Decimate; flat shading, roughness 0.9; sun lamp with hard shadows.",
      motion: "Hops, tile-to-tile moves, isometric camera.",
      svg: { stroke: 2, radius: 0, fill: true, angular: true }
    },
    {
      id: "signal", name: "Signal Clear", render: "smooth",
      mood: "Professional and clean, like a modern product UI.",
      use: "B2B, software products, internal training, customer decks",
      colors: { bg: "#F4F6F8", surface: "#FFFFFF", ink: "#1D2733", primary: "#2563EB", secondary: "#94A3B8", accent: "#FF6B5B", light: "#FFFFFF" },
      fonts: { display: "Plus Jakarta Sans", body: "IBM Plex Sans" },
      rules: ["White and graphite with one blue and a coral highlight", "1.5 to 2px strokes, 8px corners, UI-like cards", "Grid-aligned, sentence-case labels"],
      recipe: "Principled BSDF roughness 0.4, studio three-point light, white cyclorama, subtle AO.",
      motion: "UI-style easing (250 to 400 ms), crisp morphs between states.",
      svg: { stroke: 2, radius: 8, fill: true }
    },
    {
      id: "chalk", name: "Chalkboard", render: "chalk",
      mood: "Classroom, hand-drawn, step-by-step reasoning.",
      use: "Teaching, maths and logic, let-me-draw-it-for-you explainers",
      colors: { bg: "#1F3A33", surface: "#27463E", ink: "#F2F2EA", primary: "#F5D76E", secondary: "#8FD3E8", accent: "#F49AC1", light: "#FFFFFF" },
      fonts: { display: "Caveat", body: "Kalam" },
      rules: ["Dark green board, pastel chalk lines with rough edges", "Handwritten labels, drawn-on arrows and circles", "Erasures and smudges are allowed"],
      recipe: "Toon BSDF 2 bands; white Line Art with a noise modifier; board texture behind; Grease Pencil for annotations.",
      motion: "Write-on reveals, 2-frame line boil, wipe transitions.",
      svg: { stroke: 2.5, radius: 12, fill: false, rough: true }
    },
    {
      id: "inkpaper", name: "Ink & Paper", render: "flat",
      mood: "Black and white, editorial, timeless.",
      use: "Serious topics, print-like reports, explainers that must look calm and neutral",
      colors: { bg: "#F7F7F5", surface: "#FFFFFF", ink: "#111111", primary: "#FFFFFF", secondary: "#BDBDBD", accent: "#5E5E5E", light: "#FFFFFF" },
      fonts: { display: "DM Serif Display", body: "DM Sans" },
      rules: ["Black ink on white paper; greys only for depth, never for meaning", "2px ink lines, hatching or a single grey fill for shadows", "Color is a privilege: at most one spot color per whole video"],
      recipe: "Toon BSDF 2 bands in white/grey; Line Art modifier in black at 2px; white world, no colour management tricks (Standard view transform).",
      motion: "Calm cuts, line drawing reveals, paper-like slide transitions.",
      svg: { stroke: 2, radius: 2, fill: true }
    },
    {
      id: "comic", name: "Comic Strip", render: "comic", pattern: "radial-gradient(circle, rgba(230,57,70,.22) 1.6px, transparent 2px) 0 0/11px 11px, #FDF6C8",
      mood: "Loud, funny, panel by panel.",
      use: "Storytelling explainers, before/after stories, social clips with punchlines",
      colors: { bg: "#FDF6C8", surface: "#FFFFFF", ink: "#111111", primary: "#E63946", secondary: "#1D7FD0", accent: "#FFD000", light: "#FFFFFF" },
      fonts: { display: "Bangers", body: "Comic Neue" },
      rules: ["Very thick black outlines, flat 2-tone shading", "Ben-Day halftone dots in backgrounds and shadows", "Panels, speech balloons and sound words (POW, CLICK) as layout devices"],
      recipe: "Toon BSDF 2 bands; Line Art at 4px; compositor halftone (dot pattern via Mix by luminance) in shadows; flat paper world.",
      motion: "Panel-to-panel cuts, held poses, impact frames with burst shapes.",
      svg: { stroke: 3.5, radius: 6, fill: true, halftone: true }
    },
    {
      id: "inkcomic", name: "Ink Comic", render: "comic", pattern: "radial-gradient(circle, rgba(0,0,0,.16) 1.4px, transparent 1.8px) 0 0/9px 9px, #FFFFFF",
      mood: "Black-and-white comic: bold ink, grey screentones, punchlines.",
      use: "Story-driven explainers that should feel fun but stay neutral and print-friendly",
      colors: { bg: "#FFFFFF", surface: "#FFFFFF", ink: "#111111", primary: "#FFFFFF", secondary: "#C8C8C8", accent: "#7A7A7A", light: "#FFFFFF" },
      fonts: { display: "Bangers", body: "Patrick Hand" },
      rules: ["Black ink and white paper only; greys come from halftone screentones", "Very thick outlines, flat 2-tone shading, speed lines and sound words", "Panels, speech balloons and hand-lettered captions as layout"],
      recipe: "Toon BSDF 2 bands in white/grey; Line Art at 4px black; compositor halftone dots on the shadow band; Standard view transform, white world.",
      motion: "Panel-to-panel cuts, held poses, impact frames; ink line boil at 12 fps.",
      svg: { stroke: 3.5, radius: 6, fill: true, halftone: true, dot: "#111111" }
    },
    {
      id: "cad", name: "Technical CAD", render: "cad",
      mood: "Engineered, exact, product-like.",
      use: "Hardware, engineering, manufacturing, technical product explainers",
      colors: { bg: "#E8EBEE", surface: "#F8F9FA", ink: "#1E2326", primary: "#B9C0C7", secondary: "#56616B", accent: "#FF6A13", light: "#FFFFFF" },
      fonts: { display: "Chakra Petch", body: "IBM Plex Sans Condensed" },
      rules: ["Aluminium and gunmetal greys, safety orange only for the focus", "Black feature edges on shaded parts, dimension lines and callout numbers", "Condensed labels, units always written (mm, ms, kB)"],
      recipe: "Principled BSDF roughness 0.35, metallic 0.3; Freestyle with crease/silhouette edges only; neutral grey studio, orthographic close-ups.",
      motion: "Precise linear moves, exploded views, section cuts, camera on rails.",
      svg: { stroke: 1.5, radius: 2, fill: true, dims: true }
    },
    {
      id: "arch", name: "Architect Line", render: "arch", pattern: "linear-gradient(rgba(0,0,0,.055) 1px, transparent 1px) 0 0/20px 20px, linear-gradient(90deg, rgba(0,0,0,.055) 1px, transparent 1px) 0 0/20px 20px, #F7F7F5",
      mood: "Colourless and precise, like an architect's white model or construction drawing.",
      use: "Architecture, systems and structures, engineering concepts, anything about how parts fit together",
      colors: { bg: "#F7F7F5", surface: "#FFFFFF", ink: "#1A1A1A", primary: "#FFFFFF", secondary: "#DCDCDC", accent: "#6E6E6E", light: "#FFFFFF" },
      fonts: { display: "Josefin Sans", body: "Barlow" },
      rules: ["No colour: white volumes, black 1px edges, greys only for shadow and section fills", "Construction grid, dimension lines, dashed hidden edges, section hatching", "Thin condensed uppercase labels, units on every measure"],
      recipe: "White Principled BSDF roughness 1 (massing-model look), ambient occlusion on; Freestyle with silhouette + crease edges in black at 1px; overcast HDRI, white world, orthographic or axonometric camera.",
      motion: "Slow axonometric orbits, parts assembling floor by floor, section cuts sliding through.",
      svg: { stroke: 1, radius: 0, fill: false, dash: "4 3", dims: true }
    },
    {
      id: "graphite", name: "Red Graphite", render: "soft", from: "bear_design",
      mood: "Quiet and typographic: greyscale with one red accent.",
      use: "Writing-first explainers, documentation, knowledge-base articles",
      colors: { bg: "#FFFFFF", surface: "#F3F5F7", ink: "#2E3235", primary: "#E4E5E6", secondary: "#888888", accent: "#DD4C4F", light: "#FFFFFF" },
      fonts: { display: "Figtree", body: "Nunito Sans" },
      rules: ["Almost everything greyscale; the single red accent carries all meaning", "No boxes, no shadows: separate areas by a background change or a 1px hairline", "Headings not bold, on a 1.125 type scale; generous 1.75 line height"],
      recipe: "Principled BSDF roughness 0.8 in light greys, graphite #2E3235 for eyes and lines, red only on one prop; white world, soft area light.",
      motion: "Native-feeling 200 to 250 ms ease-out, no bounces, no page-level transitions.",
      svg: { stroke: 1, radius: 4, fill: true }
    },
    {
      id: "greengraphite", name: "Green Graphite", render: "soft", from: "bear_design",
      mood: "Quiet and typographic: greyscale with one deep green accent.",
      use: "Writing-first explainers, documentation, knowledge-base articles",
      colors: { bg: "#FFFFFF", surface: "#F3F5F7", ink: "#2E3235", primary: "#E4E5E6", secondary: "#888888", accent: "#2F6B4F", light: "#FFFFFF" },
      fonts: { display: "Figtree", body: "Nunito Sans" },
      rules: ["Almost everything greyscale; the single dark green accent carries all meaning", "No boxes, no shadows: separate areas by a background change or a 1px hairline", "Headings not bold, on a 1.125 type scale; generous 1.75 line height"],
      recipe: "Principled BSDF roughness 0.8 in light greys, graphite #2E3235 for eyes and lines, dark green #2F6B4F only on one prop; white world, soft area light.",
      motion: "Native-feeling 200 to 250 ms ease-out, no bounces, no page-level transitions.",
      svg: { stroke: 1, radius: 4, fill: true }
    }
  ];

  // ---------- personas (built from primitives) ----------
  const PI = Math.PI;
  const PERSONAS = [
    {
      id: "drip", name: "Drip", kind: "Water droplet", complexity: 1, baseRot: 0.35,
      why: "Water flows through pipes, processes and systems, so Drip can literally travel through whatever you explain.",
      personality: "Light, flexible, optimistic",
      moves: "The best squash and stretch of the set. Splits, merges, flows along paths.",
      watch: "No limbs: pointing needs props or arrows. Watch for utility-company associations.",
      tags: ["Processes", "Data flow", "Sustainability"],
      build(k) {
        const pts = [];
        for (let i = 0; i <= 28; i++) {
          const t = PI - (PI * i) / 28;
          pts.push([0.9 * Math.sin(t) * Math.sin(t / 2), Math.cos(t)]);
        }
        k.add(k.G.lathe(pts), "primary", { p: [0, 0.92, 0], s: [1, 0.9, 1] });
        k.eyes({ y: 0.88, z: 0.6, dx: 0.22, r: 0.1 });
        k.add(k.G.sphere(0.09), "accent", { p: [-0.38, 0.68, 0.56], s: [1.2, 0.6, 0.4] });
        k.add(k.G.sphere(0.09), "accent", { p: [0.38, 0.68, 0.56], s: [1.2, 0.6, 0.4] });
        k.add(k.G.torus(0.09, 0.022, PI), "ink", { p: [0, 0.66, 0.67], r: [0, 0, PI] });
        k.add(k.G.sphere(0.08), "light", { p: [-0.3, 1.25, 0.34], s: [1, 1.6, 0.5] });
      }
    },
    {
      id: "kubi", name: "Kubi", kind: "Building block", complexity: 1, baseRot: -0.5,
      why: "A block is data, a module, a package. Kubi can stack, multiply and snap together like the systems you describe.",
      personality: "Steady, modular, playful when it tumbles",
      moves: "Tumbles edge over edge, stacks, splits into copies, can wear its face on any side.",
      watch: "A plain box can read as a UI icon. The face carries all the emotion.",
      tags: ["Data", "Architecture", "Logistics"],
      build(k) {
        k.add(k.G.box(1.3, 1.3, 1.3), "primary", { p: [0, 0.95, 0] });
        k.add(k.G.box(0.35, 0.3, 0.45), "secondary", { p: [-0.35, 0.15, 0.05] });
        k.add(k.G.box(0.35, 0.3, 0.45), "secondary", { p: [0.35, 0.15, 0.05] });
        k.add(k.G.box(0.14, 0.42, 0.14), "secondary", { p: [-0.75, 0.95, 0] });
        k.add(k.G.box(0.14, 0.42, 0.14), "secondary", { p: [0.75, 0.95, 0] });
        k.eyes({ y: 1.12, z: 0.62, dx: 0.3, r: 0.12 });
        k.add(k.G.torus(0.12, 0.03, PI), "ink", { p: [0, 0.86, 0.66], r: [0, 0, PI] });
        k.add(k.G.box(0.3, 0.3, 0.3), "accent", { p: [0.15, 1.98, 0], r: [PI / 4, PI / 4, 0] });
      }
    },
    {
      id: "bolt", name: "Bolt", kind: "Helper robot", complexity: 2, baseRot: -0.35,
      why: "A machine that explains machines. Natural fit for software, automation and AI topics.",
      personality: "Helpful, curious, a bit literal",
      moves: "Hover bob, antenna lights up for ideas, the visor can show icons instead of eyes.",
      watch: "Robots are everywhere. Bolt needs one ownable detail, such as the visor shape or antenna color.",
      tags: ["Software", "AI", "Automation"],
      build(k) {
        k.add(k.G.sphere(0.78), "primary", { p: [0, 1.05, 0] });
        k.add(k.G.sphere(0.62), "ink", { p: [0, 1.12, 0.5], s: [1, 0.62, 0.55] });
        k.add(k.G.sphere(0.09), "light", { p: [-0.2, 1.14, 0.84] });
        k.add(k.G.sphere(0.09), "light", { p: [0.2, 1.14, 0.84] });
        k.add(k.G.cyl(0.025, 0.025, 0.35), "secondary", { p: [0, 1.95, 0] });
        k.add(k.G.sphere(0.09), "glow", { p: [0, 2.15, 0] });
        k.add(k.G.sphere(0.2), "secondary", { p: [-0.84, 0.95, 0], s: [0.8, 1.1, 0.8] });
        k.add(k.G.sphere(0.2), "secondary", { p: [0.84, 0.95, 0], s: [0.8, 1.1, 0.8] });
        k.add(k.G.cyl(0.1, 0.1, 0.05), "accent", { p: [0, 0.7, 0.69], r: [PI / 2, 0, 0] });
        k.add(k.G.cyl(0.35, 0.45, 0.18), "secondary", { p: [0, 0.2, 0] });
      }
    },
    {
      id: "pixel", name: "Pixel", kind: "Screen-face robot", complexity: 3, baseRot: -0.35, robot: true,
      why: "A walking monitor whose face is a screen: it can show icons, charts or code right where its face is.",
      personality: "Cheerful, eager, a little nerdy",
      moves: "Waves, walks on short legs, swaps its screen face for any symbol or expression.",
      watch: "Screen faces are easy to animate but can feel cold; keep rounded eyes and a smile as the default face.",
      tags: ["Software", "UI", "Digital services"],
      build(k) {
        k.add(k.G.box(1.0, 0.75, 0.6), "primary", { p: [0, 1.75, 0] });
        k.add(k.G.box(0.8, 0.55, 0.05), "ink", { p: [0, 1.75, 0.3] });
        k.add(k.G.box(0.12, 0.18, 0.03), "light", { p: [-0.18, 1.8, 0.33] });
        k.add(k.G.box(0.12, 0.18, 0.03), "light", { p: [0.18, 1.8, 0.33] });
        k.add(k.G.torus(0.1, 0.022, PI), "light", { p: [0, 1.64, 0.33], r: [0, 0, PI] });
        for (const s of [-1, 1]) k.add(k.G.cyl(0.08, 0.08, 0.1), "accent", { p: [s * 0.55, 1.75, 0], r: [0, 0, PI / 2] });
        k.add(k.G.cyl(0.02, 0.02, 0.25), "secondary", { p: [0.3, 2.24, 0] });
        k.add(k.G.sphere(0.06), "glow", { p: [0.3, 2.4, 0] });
        k.add(k.G.cyl(0.08, 0.08, 0.15), "secondary", { p: [0, 1.32, 0] });
        k.add(k.G.box(0.7, 0.6, 0.45), "primary", { p: [0, 0.98, 0] });
        k.add(k.G.box(0.3, 0.15, 0.03), "accent", { p: [0, 1.05, 0.24] });
        k.limb([-0.42, 1.15, 0], [-0.55, 0.8, 0.1], 0.06, "secondary");
        k.limb([0.42, 1.15, 0], [0.62, 1.45, 0.05], 0.06, "secondary");
        k.add(k.G.sphere(0.1), "accent", { p: [-0.57, 0.75, 0.11] });
        k.add(k.G.sphere(0.1), "accent", { p: [0.64, 1.5, 0.05] });
        k.limb([-0.18, 0.68, 0], [-0.18, 0.18, 0], 0.07, "secondary");
        k.limb([0.18, 0.68, 0], [0.18, 0.18, 0], 0.07, "secondary");
        k.add(k.G.box(0.22, 0.12, 0.32), "accent", { p: [-0.18, 0.06, 0.05] });
        k.add(k.G.box(0.22, 0.12, 0.32), "accent", { p: [0.18, 0.06, 0.05] });
      }
    },
    {
      id: "sprocket", name: "Sprocket", kind: "Sporty humanoid robot", complexity: 4, baseRot: -0.5, robot: true, full: true,
      why: "An athletic robot buddy: shows that technology can be energetic and human, not just efficient.",
      personality: "Energetic, loyal, playful",
      moves: "Runs, jumps, high fives; the glowing chest light pulses with excitement.",
      watch: "Humanoid robots drift toward sci-fi menace; keep the head round, eyes big and the visor friendly.",
      tags: ["Automation", "Fitness", "Teamwork"],
      build(k) {
        k.add(k.G.sphere(0.36), "primary", { p: [0, 1.75, 0] });
        k.add(k.G.sphere(0.3), "ink", { p: [0, 1.74, 0.25], s: [1, 0.7, 0.5] });
        k.add(k.G.sphere(0.07), "glow", { p: [-0.12, 1.76, 0.38], s: [1, 1, 0.5] });
        k.add(k.G.sphere(0.07), "glow", { p: [0.12, 1.76, 0.38], s: [1, 1, 0.5] });
        for (const s of [-1, 1]) k.add(k.G.cyl(0.12, 0.12, 0.08), "secondary", { p: [s * 0.37, 1.75, 0], r: [0, 0, PI / 2] });
        k.add(k.G.cone(0.06, 0.2), "accent", { p: [0, 2.17, 0] });
        k.add(k.G.sphere(0.38), "primary", { p: [0, 1.05, 0], s: [1, 1.2, 0.8] });
        k.add(k.G.cyl(0.08, 0.08, 0.04), "glow", { p: [0, 1.12, 0.3], r: [PI / 2, 0, 0] });
        k.add(k.G.sphere(0.22), "secondary", { p: [0, 0.62, 0], s: [1.2, 0.6, 0.9] });
        k.limb([-0.4, 1.3, 0], [-0.5, 1.0, 0.28], 0.07, "secondary");
        k.limb([0.4, 1.3, 0], [0.48, 1.05, -0.28], 0.07, "secondary");
        k.add(k.G.sphere(0.1), "light", { p: [-0.51, 0.97, 0.31] });
        k.add(k.G.sphere(0.1), "light", { p: [0.49, 1.02, -0.31] });
        k.limb([-0.15, 0.6, 0.05], [-0.18, 0.15, 0.28], 0.08, "secondary");
        k.limb([0.15, 0.6, -0.02], [0.2, 0.12, -0.22], 0.08, "secondary");
        k.add(k.G.sphere(0.12), "accent", { p: [-0.18, 0.08, 0.35], s: [1, 0.6, 1.7] });
        k.add(k.G.sphere(0.12), "accent", { p: [0.2, 0.06, -0.15], s: [1, 0.6, 1.7] });
      }
    },
    {
      id: "rollo", name: "Rollo", kind: "One-wheel can robot", complexity: 2, baseRot: -0.35, robot: true,
      why: "A small household robot that rolls up to things and points at them; simple, cute and very easy to animate.",
      personality: "Helpful, curious, a bit wobbly",
      moves: "Rolls and leans into curves, wobbles when it stops, grabs and holds props with its claws.",
      watch: "No legs: stairs and jumps need a gag (a ramp, a hop). Avoid looking like a trash can.",
      tags: ["Smart home", "Support", "Everyday tech"],
      build(k) {
        k.add(k.G.torus(0.22, 0.08), "ink", { p: [0, 0.3, 0], r: [0, PI / 2, 0] });
        k.add(k.G.cyl(0.1, 0.1, 0.18), "secondary", { p: [0, 0.3, 0], r: [0, 0, PI / 2] });
        k.add(k.G.box(0.5, 0.12, 0.2), "secondary", { p: [0, 0.56, 0] });
        k.add(k.G.cyl(0.42, 0.42, 0.8), "primary", { p: [0, 1.0, 0] });
        k.add(k.G.torus(0.42, 0.04), "accent", { p: [0, 0.8, 0], r: [PI / 2, 0, 0] });
        k.add(k.G.sphere(0.42), "light", { p: [0, 1.4, 0] });
        k.eyes({ y: 1.22, z: 0.4, dx: 0.15, r: 0.09 });
        k.add(k.G.sphere(0.06), "accent", { p: [-0.28, 1.08, 0.32], s: [1.2, 0.6, 0.4] });
        k.add(k.G.sphere(0.06), "accent", { p: [0.28, 1.08, 0.32], s: [1.2, 0.6, 0.4] });
        k.add(k.G.torus(0.1, 0.022, PI), "ink", { p: [0, 1.06, 0.42], r: [0, 0, PI] });
        k.limb([-0.44, 1.1, 0], [-0.65, 0.85, 0.15], 0.05, "secondary");
        k.limb([0.44, 1.1, 0], [0.66, 1.38, 0.1], 0.05, "secondary");
        k.add(k.G.torus(0.08, 0.025, PI * 1.5), "accent", { p: [-0.67, 0.8, 0.16] });
        k.add(k.G.torus(0.08, 0.025, PI * 1.5), "accent", { p: [0.68, 1.45, 0.1], r: [0, 0, PI] });
        k.add(k.G.cyl(0.015, 0.015, 0.25), "secondary", { p: [0, 1.93, 0] });
        k.add(k.G.sphere(0.06), "glow", { p: [0, 2.08, 0] });
      }
    },
    {
      id: "nova", name: "Nova", kind: "Hover robot", complexity: 3, baseRot: -0.35, robot: true,
      why: "A graceful guide robot: Nova presents each idea with an open hand, calm and precise.",
      personality: "Warm, composed, quietly confident",
      moves: "Glides and turns smoothly, presents with an open hand, the halo ring brightens when something matters.",
      watch: "Femininity comes only from proportions and gesture (oval head, slim neck, narrow waist); avoid hair, lashes or make-up clichés.",
      tags: ["Guidance", "Customer service", "AI assistants"],
      build(k) {
        k.add(k.G.sphere(0.34), "primary", { p: [0, 1.78, 0], s: [0.95, 1.1, 0.95] });
        k.add(k.G.sphere(0.28), "ink", { p: [0, 1.76, 0.22], s: [1, 0.75, 0.45] });
        k.add(k.G.torus(0.06, 0.018, PI), "glow", { p: [-0.1, 1.76, 0.35] });
        k.add(k.G.torus(0.06, 0.018, PI), "glow", { p: [0.1, 1.76, 0.35] });
        k.add(k.G.sphere(0.035), "accent", { p: [-0.18, 1.69, 0.31] });
        k.add(k.G.sphere(0.035), "accent", { p: [0.18, 1.69, 0.31] });
        for (const s of [-1, 1]) k.add(k.G.cyl(0.1, 0.1, 0.06), "secondary", { p: [s * 0.33, 1.78, 0], r: [0, 0, PI / 2] });
        k.add(k.G.torus(0.22, 0.025), "glow", { p: [0, 2.27, 0], r: [PI / 2 - 0.25, 0, 0] });
        k.add(k.G.cyl(0.05, 0.05, 0.15), "secondary", { p: [0, 1.38, 0] });
        k.add(k.G.sphere(0.3), "primary", { p: [0, 1.05, 0], s: [1, 1.3, 0.8] });
        k.add(k.G.sphere(0.05), "glow", { p: [0, 1.17, 0.23] });
        k.add(k.G.torus(0.23, 0.035), "accent", { p: [0, 0.82, 0], r: [PI / 2, 0, 0] });
        k.add(k.G.cone(0.26, 0.55), "primary", { p: [0, 0.52, 0], r: [PI, 0, 0] });
        k.add(k.G.torus(0.14, 0.03), "glow", { p: [0, 0.12, 0], r: [PI / 2, 0, 0] });
        k.limb([-0.3, 1.25, 0], [-0.5, 1.0, 0.15], 0.045, "secondary");
        k.limb([-0.5, 1.0, 0.15], [-0.62, 1.22, 0.32], 0.04, "secondary");
        k.add(k.G.sphere(0.07), "light", { p: [-0.64, 1.25, 0.34] });
        k.limb([0.3, 1.25, 0], [0.42, 0.92, 0.05], 0.045, "secondary");
        k.add(k.G.sphere(0.07), "light", { p: [0.43, 0.88, 0.06] });
      }
    },
    {
      id: "lumi", name: "Lumi", kind: "Light bulb", complexity: 2, baseRot: -0.3,
      why: "The idea itself. Lumi lights up at the exact moment the insight lands.",
      personality: "Bright, enthusiastic, quick",
      moves: "Glow on and off as a story beat, wobbles on its base, flickers when confused.",
      watch: "No limbs, so gestures come from tilt and glow. The idea bulb is a familiar cliché.",
      tags: ["Innovation", "Learning", "Energy"],
      build(k) {
        k.add(k.G.sphere(0.72), "glow", { p: [0, 1.4, 0], s: [1, 1.05, 1] });
        k.add(k.G.cyl(0.38, 0.32, 0.35), "secondary", { p: [0, 0.62, 0] });
        k.add(k.G.torus(0.36, 0.045), "ink", { p: [0, 0.72, 0], r: [PI / 2, 0, 0] });
        k.add(k.G.torus(0.34, 0.045), "ink", { p: [0, 0.58, 0], r: [PI / 2, 0, 0] });
        k.add(k.G.sphere(0.14), "ink", { p: [0, 0.42, 0], s: [1, 0.6, 1] });
        k.eyes({ y: 1.46, z: 0.66, dx: 0.22, r: 0.1 });
        k.add(k.G.torus(0.13, 0.025, PI), "ink", { p: [0, 1.26, 0.69], r: [0, 0, PI] });
      }
    },
    {
      id: "pingo", name: "Pingo", kind: "Penguin", complexity: 2, baseRot: -0.35,
      why: "Teamwork and resilience. The tuxedo look reads professional without being stiff.",
      personality: "Earnest, sociable, slightly clumsy",
      moves: "Waddle walk, belly slides between scenes, flipper waves and points.",
      watch: "Close to the Linux mascot. Keep proportions and colors clearly different.",
      tags: ["Teams", "Onboarding", "Resilience"],
      build(k) {
        k.add(k.G.sphere(0.75), "primary", { p: [0, 1.0, 0], s: [1, 1.3, 0.9] });
        k.add(k.G.sphere(0.6), "light", { p: [0, 0.92, 0.36], s: [1, 1.3, 0.6] });
        k.add(k.G.sphere(0.38), "light", { p: [0, 1.5, 0.47], s: [1.3, 0.9, 0.5] });
        k.eyes({ y: 1.56, z: 0.63, dx: 0.17, r: 0.07 });
        k.add(k.G.cone(0.08, 0.25), "accent", { p: [0, 1.42, 0.74], r: [PI / 2, 0, 0] });
        k.add(k.G.sphere(0.3), "primary", { p: [-0.75, 1.0, 0], s: [0.3, 1.1, 0.7], r: [0, 0, -0.3] });
        k.add(k.G.sphere(0.3), "primary", { p: [0.75, 1.0, 0], s: [0.3, 1.1, 0.7], r: [0, 0, 0.3] });
        k.add(k.G.sphere(0.17), "accent", { p: [-0.22, 0.06, 0.3], s: [1.2, 0.4, 1.6] });
        k.add(k.G.sphere(0.17), "accent", { p: [0.22, 0.06, 0.3], s: [1.2, 0.4, 1.6] });
      }
    },
    {
      id: "hoot", name: "Hoot", kind: "Owl", complexity: 3, baseRot: -0.3,
      why: "Wisdom and knowledge. The classic teacher figure everyone understands immediately.",
      personality: "Calm, wise, slightly nerdy",
      moves: "Head turns, big blinking eyes, a wing that points at things.",
      watch: "Feathers must stay flat shapes, never texture-heavy. Owls are common in edtech brands.",
      tags: ["Education", "Knowledge", "Research"],
      build(k) {
        k.add(k.G.sphere(0.8), "primary", { p: [0, 1.0, 0], s: [1, 1.15, 0.95] });
        k.add(k.G.sphere(0.6), "light", { p: [0, 0.85, 0.42], s: [1, 1.1, 0.6] });
        for (const s of [-1, 1]) {
          k.add(k.G.cyl(0.26, 0.26, 0.08), "light", { p: [s * 0.27, 1.35, 0.7], r: [PI / 2, 0, 0] });
          k.add(k.G.sphere(0.13), "ink", { p: [s * 0.27, 1.35, 0.76] });
          k.add(k.G.sphere(0.04), "light", { p: [s * 0.27 + 0.04, 1.4, 0.88] });
          k.add(k.G.cone(0.14, 0.35), "primary", { p: [s * 0.42, 1.95, 0], r: [0, 0, -s * 0.35] });
          k.add(k.G.sphere(0.35), "secondary", { p: [s * 0.8, 0.95, 0], s: [0.45, 1.1, 0.8], r: [0, 0, s * 0.15] });
          k.add(k.G.sphere(0.14), "accent", { p: [s * 0.25, 0.12, 0.45], s: [1.3, 0.5, 1] });
        }
        k.add(k.G.cone(0.09, 0.22), "accent", { p: [0, 1.17, 0.82], r: [PI / 2 + 0.5, 0, 0] });
      }
    },
    {
      id: "lumen", name: "Lumen", kind: "Lantern", complexity: 3, baseRot: -0.4,
      why: "A guide through the unknown that lights the next step. Good for walkthroughs and troubleshooting.",
      personality: "Warm, guiding, reassuring",
      moves: "Swings from its handle, glow strength marks emphasis, a light beam points at details.",
      watch: "A rigid object: emotion comes only from the face on the glass and the swing.",
      tags: ["Guidance", "Onboarding", "Troubleshooting"],
      build(k) {
        k.add(k.G.cyl(0.5, 0.55, 0.15), "secondary", { p: [0, 0.075, 0] });
        k.add(k.G.cyl(0.4, 0.4, 0.9), "glow", { p: [0, 0.6, 0] });
        for (const [x, z] of [[0.29, 0.29], [-0.29, 0.29], [0.29, -0.29], [-0.29, -0.29]])
          k.add(k.G.cyl(0.04, 0.04, 0.9), "ink", { p: [x, 0.6, z] });
        k.add(k.G.cyl(0.5, 0.45, 0.1), "secondary", { p: [0, 1.1, 0] });
        k.add(k.G.cone(0.48, 0.4), "secondary", { p: [0, 1.35, 0] });
        k.add(k.G.torus(0.2, 0.035, PI), "ink", { p: [0, 1.55, 0] });
        k.eyes({ y: 0.72, z: 0.36, dx: 0.14, r: 0.08 });
        k.add(k.G.torus(0.1, 0.022, PI), "ink", { p: [0, 0.54, 0.39], r: [0, 0, PI] });
      }
    },
    {
      id: "wal", name: "Wal", kind: "Whale", complexity: 3, baseRot: -0.75,
      why: "Scale and the big picture. Wal carries a lot, dives deep and surfaces with results.",
      personality: "Gentle giant, calm, reliable",
      moves: "Slow swim cycles, the spout as a eureka moment, dives into deep-dive sections.",
      watch: "A side-view character; frontal shots are weaker. Close to the Docker whale.",
      tags: ["Big data", "Deep dives", "Infrastructure"],
      build(k) {
        k.add(k.G.sphere(0.8), "primary", { p: [0, 0.95, 0], s: [1.5, 0.9, 0.95] });
        k.add(k.G.sphere(0.7), "light", { p: [0.1, 0.62, 0], s: [1.35, 0.6, 0.8] });
        k.add(k.G.cone(0.3, 0.7), "primary", { p: [-1.35, 1.1, 0], r: [0, 0, PI / 2] });
        for (const s of [-1, 1]) {
          k.add(k.G.sphere(0.3), "primary", { p: [-1.75, 1.2, s * 0.28], s: [0.6, 0.15, 1.2], r: [0, s * 0.4, 0] });
          k.add(k.G.sphere(0.25), "secondary", { p: [0.3, 0.55, s * 0.78], s: [0.9, 0.15, 0.5], r: [s * 0.5, 0, -0.3] });
          k.add(k.G.sphere(0.08), "ink", { p: [0.75, 1.0, s * 0.58] });
          k.add(k.G.sphere(0.03), "light", { p: [0.8, 1.04, s * 0.65] });
        }
        k.add(k.G.sphere(0.09), "accent", { p: [0.45, 1.85, 0] });
        k.add(k.G.sphere(0.07), "accent", { p: [0.3, 2.02, 0] });
        k.add(k.G.sphere(0.07), "accent", { p: [0.6, 2.02, 0] });
      }
    },
    {
      id: "schnecki", name: "Schnecki", kind: "Snail", complexity: 3, baseRot: -0.55,
      why: "Slow and steady: step-by-step progress. It carries its home along, like state or data.",
      personality: "Patient, thorough, unhurried",
      moves: "Glides along paths, retreats into its shell, eye stalks show curiosity.",
      watch: "Slowness can read negatively in topics about performance or speed.",
      tags: ["Step-by-step", "Persistence", "Migration"],
      build(k) {
        k.add(k.G.sphere(0.5), "secondary", { p: [0, 0.23, 0], s: [2.0, 0.45, 0.8] });
        k.add(k.G.sphere(0.28), "secondary", { p: [0.85, 0.55, 0], s: [1, 1.5, 1] });
        for (const s of [-1, 1]) {
          k.add(k.G.cyl(0.03, 0.03, 0.38), "secondary", { p: [0.9, 0.95, s * 0.1], r: [s * 0.15, 0, -0.2] });
          k.add(k.G.sphere(0.08), "ink", { p: [0.94, 1.14, s * 0.13] });
          k.add(k.G.torus(0.38, 0.13), "accent", { p: [-0.2, 0.95, s * 0.3] });
          k.add(k.G.torus(0.16, 0.08), "accent", { p: [-0.2, 0.95, s * 0.36] });
        }
        k.add(k.G.sphere(0.55), "primary", { p: [-0.2, 0.95, 0], s: [1, 1, 0.75] });
      }
    },
    {
      id: "fenn", name: "Fenn", kind: "Fox", complexity: 4, baseRot: -0.45,
      why: "Clever and quick. Fenn finds shortcuts and solves puzzles, which suits problem-solution stories.",
      personality: "Smart, nimble, a little cheeky",
      moves: "Ear flicks, tail swish, head tilt when thinking.",
      watch: "The most parts in this set and needs a tail rig. Some overlap with browser mascots.",
      tags: ["Problem solving", "Search", "Strategy"],
      build(k) {
        k.add(k.G.sphere(0.6), "primary", { p: [0, 0.7, 0], s: [1, 1.15, 0.9] });
        k.add(k.G.sphere(0.4), "light", { p: [0, 0.8, 0.33], s: [1, 1.2, 0.6] });
        k.add(k.G.sphere(0.45), "primary", { p: [0, 1.55, 0.05], s: [1.1, 0.95, 1] });
        k.add(k.G.sphere(0.25), "light", { p: [0, 1.4, 0.33], s: [1.4, 0.7, 0.8] });
        k.add(k.G.cone(0.2, 0.45), "primary", { p: [0, 1.45, 0.6], r: [PI / 2, 0, 0] });
        k.add(k.G.sphere(0.06), "ink", { p: [0, 1.45, 0.83] });
        for (const s of [-1, 1]) {
          k.add(k.G.cone(0.16, 0.38), "primary", { p: [s * 0.28, 2.0, 0], r: [0, 0, -s * 0.25] });
          k.add(k.G.sphere(0.13), "light", { p: [s * 0.2, 0.08, 0.45], s: [1, 0.6, 1.3] });
        }
        k.eyes({ y: 1.66, z: 0.43, dx: 0.2, r: 0.065 });
        k.add(k.G.sphere(0.3), "primary", { p: [0.55, 0.4, -0.2], s: [0.7, 0.6, 1.6], r: [0, 0.9, 0] });
        k.add(k.G.sphere(0.17), "light", { p: [0.95, 0.4, 0.12] });
      }
    },
    {
      id: "flitz", name: "Flitz", kind: "Sprinter hare", complexity: 4, baseRot: -0.6, full: true,
      why: "Speed and momentum. Flitz runs through a process from start to finish line, ideal for timelines and performance topics.",
      personality: "Fast, competitive, upbeat",
      moves: "Full run cycle, starting-block crouch, victory jump at the finish line.",
      watch: "Long ears and limbs need 10 or more bones; run cycles take the most animation time.",
      tags: ["Performance", "Timelines", "Goals"],
      build(k) {
        k.add(k.G.sphere(0.38), "primary", { p: [0, 1.0, 0], s: [1, 1.3, 0.85] });
        k.add(k.G.sphere(0.28), "light", { p: [0, 0.98, 0.2], s: [1, 1.3, 0.6] });
        k.add(k.G.sphere(0.32), "primary", { p: [0, 1.62, 0.05] });
        for (const s of [-1, 1]) k.add(k.G.sphere(0.1), "primary", { p: [s * 0.12, 2.1, -0.02], s: [1, 3.2, 0.6], r: [0, 0, -s * 0.15] });
        k.eyes({ y: 1.68, z: 0.33, dx: 0.12, r: 0.055 });
        k.add(k.G.sphere(0.045), "accent", { p: [0, 1.58, 0.37] });
        k.add(k.G.torus(0.27, 0.045), "accent", { p: [0, 1.8, 0.03], r: [PI / 2, 0, 0] });
        k.limb([-0.32, 1.25, 0], [-0.42, 1.0, 0.3], 0.07, "primary");
        k.limb([0.32, 1.25, 0], [0.4, 1.05, -0.3], 0.07, "primary");
        k.add(k.G.sphere(0.09), "light", { p: [-0.42, 0.98, 0.33] });
        k.add(k.G.sphere(0.09), "light", { p: [0.4, 1.03, -0.33] });
        k.limb([-0.16, 0.72, 0.05], [-0.2, 0.18, 0.28], 0.09, "primary");
        k.limb([0.16, 0.72, -0.02], [0.22, 0.14, -0.25], 0.09, "primary");
        k.add(k.G.sphere(0.12), "accent", { p: [-0.2, 0.1, 0.36], s: [1, 0.6, 1.8] });
        k.add(k.G.sphere(0.12), "accent", { p: [0.22, 0.07, -0.17], s: [1, 0.6, 1.8] });
        k.add(k.G.sphere(0.1), "light", { p: [0, 0.85, -0.35] });
      }
    },
    {
      id: "rocco", name: "Rocco", kind: "Coach dog", complexity: 4, baseRot: -0.35, full: true,
      why: "The friendly coach. Rocco trains the viewer step by step and celebrates every small win.",
      personality: "Motivating, loyal, energetic",
      moves: "Flexes, points, gives a thumbs-up paw, jogs on the spot, wags its tail.",
      watch: "Jersey, shorts and sneakers add parts; keep the outfit simple so it scales down.",
      tags: ["Training", "Teamwork", "Coaching"],
      build(k) {
        k.add(k.G.sphere(0.45), "secondary", { p: [0, 1.0, 0], s: [1, 1.15, 0.85] });
        k.add(k.G.sphere(0.4), "accent", { p: [0, 0.68, 0], s: [1.05, 0.5, 0.85] });
        k.add(k.G.sphere(0.38), "primary", { p: [0, 1.72, 0] });
        k.add(k.G.sphere(0.18), "light", { p: [0, 1.64, 0.33], s: [1.1, 0.85, 1.2] });
        k.add(k.G.sphere(0.07), "ink", { p: [0, 1.7, 0.53] });
        for (const s of [-1, 1]) k.add(k.G.sphere(0.14), "ink", { p: [s * 0.36, 1.68, 0], s: [0.6, 1.5, 0.4], r: [0, 0, s * 0.3] });
        k.eyes({ y: 1.82, z: 0.32, dx: 0.14, r: 0.06 });
        k.add(k.G.torus(0.33, 0.05), "accent", { p: [0, 1.9, 0], r: [PI / 2, 0, 0] });
        k.limb([-0.42, 1.25, 0], [-0.7, 1.35, 0], 0.09, "primary");
        k.limb([-0.7, 1.35, 0], [-0.68, 1.68, 0], 0.085, "primary");
        k.add(k.G.sphere(0.12), "light", { p: [-0.68, 1.74, 0] });
        k.limb([0.42, 1.25, 0], [0.55, 0.85, 0.1], 0.09, "primary");
        k.add(k.G.sphere(0.12), "light", { p: [0.56, 0.8, 0.12] });
        k.limb([-0.2, 0.6, 0], [-0.24, 0.15, 0.05], 0.1, "primary");
        k.limb([0.2, 0.6, 0], [0.24, 0.15, 0.05], 0.1, "primary");
        k.add(k.G.sphere(0.14), "light", { p: [-0.24, 0.08, 0.12], s: [1, 0.6, 1.6] });
        k.add(k.G.sphere(0.14), "light", { p: [0.24, 0.08, 0.12], s: [1, 0.6, 1.6] });
        k.add(k.G.cone(0.06, 0.3), "primary", { p: [0, 0.95, -0.45], r: [-1.0, 0, 0] });
      }
    },
    {
      id: "hops", name: "Hops", kind: "Jumping frog", complexity: 3, baseRot: -0.4, full: true,
      why: "Leaps from one idea to the next. Hops makes transitions between sections feel like a jump forward.",
      personality: "Springy, bold, a bit of a show-off",
      moves: "Crouch, huge leap with stretched legs, splash landing; very readable squash and stretch.",
      watch: "Mid-jump the long legs change the silhouette a lot; plan the jump poses as key frames.",
      tags: ["Transitions", "Agility", "Change"],
      build(k) {
        k.add(k.G.sphere(0.55), "primary", { p: [0, 0.65, 0], s: [1.1, 0.8, 1] });
        k.add(k.G.sphere(0.42), "light", { p: [0, 0.58, 0.3], s: [1.1, 0.8, 0.6] });
        for (const s of [-1, 1]) {
          k.add(k.G.sphere(0.17), "primary", { p: [s * 0.25, 1.06, 0.12] });
          k.add(k.G.sphere(0.12), "light", { p: [s * 0.25, 1.1, 0.22] });
          k.add(k.G.sphere(0.06), "ink", { p: [s * 0.25, 1.12, 0.32] });
          k.limb([s * 0.35, 0.55, 0.25], [s * 0.42, 0.12, 0.4], 0.06, "primary");
          k.add(k.G.sphere(0.1), "light", { p: [s * 0.42, 0.06, 0.45], s: [1.4, 0.4, 1.4] });
          k.add(k.G.sphere(0.25), "primary", { p: [s * 0.5, 0.35, -0.1], s: [0.7, 0.6, 1.3] });
          k.add(k.G.sphere(0.18), "secondary", { p: [s * 0.6, 0.05, 0.15], s: [1.3, 0.3, 2] });
        }
        k.add(k.G.torus(0.22, 0.02, PI), "ink", { p: [0, 0.82, 0.49], r: [0, 0, PI] });
        k.add(k.G.torus(0.42, 0.04), "accent", { p: [0, 0.9, 0], r: [PI / 2, 0, 0] });
      }
    },
    {
      id: "bruno", name: "Bruno", kind: "Mountain bear", complexity: 3, baseRot: -0.85, full: true, from: "bear_design",
      why: "At home in the mountains: Bruno hikes, climbs and skis through long explanations at a steady pace. Inspired by the bear_design theme.",
      personality: "Easygoing, dependable, outdoorsy",
      moves: "Hiking stride with trekking pole, scrambling and climbing on rocks, skiing downhill (skis and poles as swappable props).",
      watch: "Keep backpack, pole and skis as detachable props so Bruno also works without gear. No helmet or headband: the round ears are his silhouette.",
      tags: ["Documentation", "Endurance", "Outdoors"],
      build(k) {
        k.add(k.G.sphere(0.5), "primary", { p: [0, 0.95, 0], s: [1, 1.1, 0.9] });
        k.add(k.G.sphere(0.36), "light", { p: [0, 0.9, 0.27], s: [1, 1.15, 0.6] });
        k.add(k.G.sphere(0.4), "primary", { p: [0, 1.7, 0] });
        for (const s of [-1, 1]) k.add(k.G.sphere(0.13), "primary", { p: [s * 0.3, 2.02, 0], s: [1, 1, 0.6] });
        k.add(k.G.sphere(0.17), "light", { p: [0, 1.6, 0.33], s: [1.2, 0.85, 1] });
        k.add(k.G.sphere(0.065), "ink", { p: [0, 1.67, 0.49], s: [1.3, 0.9, 1] });
        k.eyes({ y: 1.8, z: 0.34, dx: 0.15, r: 0.055 });
        k.add(k.G.torus(0.3, 0.07), "accent", { p: [0, 1.36, 0.02], r: [PI / 2, 0, 0] });
        k.add(k.G.cone(0.1, 0.22), "accent", { p: [0.08, 1.24, 0.3], r: [0.3, 0, PI] });
        k.add(k.G.box(0.62, 0.66, 0.32), "secondary", { p: [0, 1.05, -0.56] });
        for (const s of [-1, 1]) k.add(k.G.box(0.08, 0.5, 0.05), "secondary", { p: [s * 0.22, 1.18, 0.35], r: [-0.45, 0, 0] });
        k.add(k.G.cyl(0.1, 0.1, 0.62), "accent", { p: [0, 1.44, -0.55], r: [0, 0, PI / 2] });
        k.limb([-0.45, 1.2, 0], [-0.55, 0.95, 0.25], 0.11, "primary");
        k.limb([0.45, 1.2, 0], [0.55, 0.9, -0.2], 0.11, "primary");
        k.add(k.G.sphere(0.13), "secondary", { p: [-0.55, 0.92, 0.32] });
        k.add(k.G.sphere(0.13), "secondary", { p: [0.56, 0.86, -0.25] });
        k.limb([-0.57, 1.25, 0.34], [-0.66, 0.02, 0.5], 0.022, "ink");
        k.limb([-0.22, 0.55, 0], [-0.25, 0.15, 0.12], 0.13, "primary");
        k.limb([0.22, 0.55, 0], [0.26, 0.15, -0.08], 0.13, "primary");
        k.add(k.G.box(0.26, 0.16, 0.38), "ink", { p: [-0.25, 0.08, 0.2] });
        k.add(k.G.box(0.26, 0.16, 0.38), "ink", { p: [0.26, 0.08, 0.0] });
        k.add(k.G.sphere(0.09), "primary", { p: [0, 0.75, -0.45] });
      }
    },
    {
      id: "summ", name: "Summ", kind: "Bumblebee", complexity: 2, baseRot: -0.35, insect: true,
      why: "Busy and productive: Summ collects bits of information like pollen and brings them back to the hive.",
      personality: "Busy, friendly, team-minded",
      moves: "Buzzing hover with fast wing flutter, zig-zag flight paths between topics, happy loops.",
      watch: "Keep the stinger tiny or drop it; wing flutter needs motion blur or smear frames to read.",
      tags: ["Collaboration", "Productivity", "Collecting data"],
      build(k) {
        k.add(k.G.sphere(0.6), "primary", { p: [0, 1.0, 0] });
        k.add(k.G.torus(0.53, 0.06), "ink", { p: [0, 0.75, 0], r: [PI / 2, 0, 0] });
        k.add(k.G.torus(0.41, 0.06), "ink", { p: [0, 0.56, 0], r: [PI / 2, 0, 0] });
        k.eyes({ y: 1.12, z: 0.53, dx: 0.2, r: 0.1 });
        k.add(k.G.sphere(0.07), "accent", { p: [-0.34, 0.98, 0.47], s: [1.2, 0.6, 0.4] });
        k.add(k.G.sphere(0.07), "accent", { p: [0.34, 0.98, 0.47], s: [1.2, 0.6, 0.4] });
        k.add(k.G.torus(0.09, 0.022, PI), "ink", { p: [0, 0.97, 0.58], r: [0, 0, PI] });
        for (const s of [-1, 1]) {
          k.add(k.G.sphere(0.35), "light", { p: [s * 0.45, 1.6, -0.2], s: [0.25, 0.9, 0.6], r: [0, 0, s * 0.5] });
          k.limb([s * 0.12, 1.55, 0.15], [s * 0.25, 1.9, 0.25], 0.025, "ink");
          k.add(k.G.sphere(0.06), "ink", { p: [s * 0.25, 1.92, 0.25] });
          k.add(k.G.sphere(0.1), "ink", { p: [s * 0.2, 0.43, 0.18], s: [1, 0.5, 1.3] });
        }
        k.add(k.G.cone(0.06, 0.15), "ink", { p: [0, 0.68, -0.6], r: [-2.2, 0, 0] });
      }
    },
    {
      id: "dotti", name: "Dotti", kind: "Ladybug", complexity: 3, baseRot: -0.45, insect: true,
      why: "A lucky charm that pays attention to detail: Dotti spots the small things, like bugs in a process.",
      personality: "Careful, kind, a little shy",
      moves: "Scuttles on six legs, opens its shell to fly, its spots can light up as a counter or checklist.",
      watch: "Six legs are fiddly to animate; a looping walk cycle reused everywhere keeps cost down.",
      tags: ["Quality", "Details", "Testing"],
      build(k) {
        k.add(k.G.sphere(0.6), "primary", { p: [0, 0.55, -0.05], s: [1, 0.65, 1.1] });
        k.add(k.G.torus(0.6, 0.015, PI), "ink", { p: [0, 0.55, -0.05], r: [0, PI / 2, 0], s: [1.1, 0.66, 1] });
        for (const [x, y, z] of [[-0.3, 0.866, -0.25], [0.3, 0.866, -0.25], [-0.25, 0.872, 0.2], [0.25, 0.872, 0.2]])
          k.add(k.G.sphere(0.11), "ink", { p: [x, y + 0.01, z], s: [1, 0.55, 1], r: [z * 0.9, 0, -x * 1.2] });
        k.add(k.G.sphere(0.32), "ink", { p: [0, 0.5, 0.62] });
        for (const s of [-1, 1]) {
          k.add(k.G.sphere(0.11), "light", { p: [s * 0.13, 0.58, 0.86] });
          k.add(k.G.sphere(0.055), "ink", { p: [s * 0.13, 0.59, 0.96] });
          k.limb([s * 0.1, 0.75, 0.7], [s * 0.22, 1.0, 0.85], 0.02, "ink");
          k.add(k.G.sphere(0.05), "accent", { p: [s * 0.22, 1.0, 0.85] });
          for (const z of [0.25, 0, -0.3]) k.limb([s * 0.4, 0.25, z], [s * 0.62, 0.04, z + 0.05], 0.035, "ink");
        }
        k.add(k.G.torus(0.07, 0.018, PI), "light", { p: [0, 0.42, 0.92], r: [0, 0, PI] });
      }
    },
    {
      id: "atlas", name: "Atlas", kind: "Strong ant", complexity: 4, baseRot: -0.4, insect: true, full: true,
      why: "Carries many times its own weight: Atlas lifts the heavy topic so the viewer doesn't have to.",
      personality: "Strong, hard-working, modest",
      moves: "Lifts and carries boxes (data, packages, tasks), marches in teams, flexes after a big lift.",
      watch: "Six limbs plus the load make it the busiest silhouette here; keep the prop simple.",
      tags: ["Logistics", "Teamwork", "Heavy lifting"],
      build(k) {
        k.add(k.G.sphere(0.35), "primary", { p: [0, 0.65, -0.35], s: [1, 1.1, 1.3] });
        k.add(k.G.sphere(0.22), "primary", { p: [0, 1.0, 0], s: [1, 1.3, 0.9] });
        k.add(k.G.sphere(0.32), "primary", { p: [0, 1.5, 0.05] });
        k.eyes({ y: 1.55, z: 0.32, dx: 0.13, r: 0.08 });
        k.add(k.G.torus(0.08, 0.02, PI), "ink", { p: [0, 1.42, 0.35], r: [0, 0, PI] });
        k.add(k.G.torus(0.28, 0.04), "accent", { p: [0, 1.66, 0.05], r: [PI / 2, 0, 0] });
        for (const s of [-1, 1]) {
          k.limb([s * 0.1, 1.75, 0.1], [s * 0.28, 2.0, 0.25], 0.022, "ink");
          k.add(k.G.sphere(0.06), "accent", { p: [s * 0.28, 2.0, 0.25] });
          k.limb([s * 0.2, 1.12, 0], [s * 0.42, 1.5, 0.05], 0.05, "primary");
          k.limb([s * 0.42, 1.5, 0.05], [s * 0.3, 1.95, 0.05], 0.045, "primary");
          k.limb([s * 0.2, 0.95, 0], [s * 0.42, 0.8, 0.12], 0.045, "primary");
          k.limb([s * 0.12, 0.82, 0], [s * 0.2, 0.1, 0.08], 0.06, "primary");
          k.add(k.G.sphere(0.1), "accent", { p: [s * 0.2, 0.06, 0.15], s: [1, 0.6, 1.6] });
        }
        k.add(k.G.box(0.55, 0.3, 0.4), "secondary", { p: [0, 2.1, 0.05] });
      }
    }
  ];

  // ---------- material + geometry kit ----------
  const GRAD = {};
  function gradientTex(steps) {
    if (GRAD[steps]) return GRAD[steps];
    const vals = steps === 2 ? [150, 255] : [105, 185, 255];
    const data = new Uint8Array(steps * 4);
    vals.forEach((v, i) => data.set([v, v, v, 255], i * 4));
    const t = new THREE.DataTexture(data, steps, 1, THREE.RGBAFormat);
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return (GRAD[steps] = t);
  }

  function makeKit(style) {
    const R = style.render, c = style.colors;
    const seg = R === "lowpoly" ? 7 : R === "line" ? 12 : R === "glow" ? 16 : 32;
    const hseg = Math.max(4, Math.round(seg * 0.7));
    const cache = {};
    function mat(role) {
      if (cache[role]) return cache[role];
      const col = new THREE.Color(role === "glow" ? c.accent : c[role]);
      const isGlow = role === "glow";
      const emissive = isGlow ? col.clone().multiplyScalar(0.35) : new THREE.Color(0);
      let m;
      if (R === "toon" || R === "riso" || R === "chalk" || R === "flat" || R === "comic") {
        m = new THREE.MeshToonMaterial({ color: col, gradientMap: gradientTex(R === "toon" ? 3 : 2), emissive });
      } else if (R === "lowpoly") {
        m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, metalness: 0, flatShading: true, emissive });
      } else if (R === "glow") {
        const bright = role === "accent" || role === "light" || isGlow;
        m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, metalness: 0.1, emissive: bright ? col.clone().multiplyScalar(0.85) : new THREE.Color(0) });
      } else if (R === "line") {
        const fill = role === "accent" || isGlow ? c.accent : role === "ink" || role === "light" ? c.ink : c.surface;
        m = new THREE.MeshBasicMaterial({ color: new THREE.Color(fill) });
      } else if (R === "arch") {
        m = new THREE.MeshStandardMaterial({ color: col, roughness: 1, metalness: 0 });
      } else if (R === "cad") {
        m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.25, emissive });
      } else {
        m = new THREE.MeshStandardMaterial({ color: col, roughness: R === "clay" ? 1 : R === "soft" ? 0.8 : 0.42, metalness: 0, emissive });
      }
      return (cache[role] = m);
    }
    const G = {
      sphere: (r) => new THREE.SphereGeometry(r, seg, hseg),
      box: (w, h, d) => new THREE.BoxGeometry(w, h, d),
      cyl: (rt, rb, h) => new THREE.CylinderGeometry(rt, rb, h, seg),
      cone: (r, h) => new THREE.ConeGeometry(r, h, seg),
      torus: (R0, r, arc) => new THREE.TorusGeometry(R0, r, Math.max(6, seg / 2), Math.round(seg * 1.5), arc || PI * 2),
      lathe: (pts) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg)
    };
    const group = new THREE.Group();
    let parts = 0;
    function add(geo, role, o) {
      o = o || {};
      const m = new THREE.Mesh(geo, mat(role));
      if (o.p) m.position.set(o.p[0], o.p[1], o.p[2]);
      if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]);
      if (o.s) m.scale.set(o.s[0], o.s[1], o.s[2]);
      (o.parent || group).add(m);
      parts++;
      return m;
    }
    function eyes(o) {
      for (const s of [-1, 1]) {
        add(G.sphere(o.r), "ink", { p: [s * o.dx, o.y, o.z] });
        add(G.sphere(o.r * 0.35), "light", { p: [s * o.dx + o.r * 0.3, o.y + o.r * 0.35, o.z + o.r * 0.75] });
        parts--; // highlight is part of the eye, not a separate modelling part
      }
    }
    function finish() {
      const meshes = [];
      group.traverse((o) => { if (o.isMesh) meshes.push(o); });
      const size = (m) => { m.geometry.computeBoundingSphere(); return m.geometry.boundingSphere.radius * Math.max(m.scale.x, m.scale.y, m.scale.z); };
      const outline = { toon: 0.04, riso: 0.028, chalk: 0.03, flat: 0.035, comic: 0.06, cad: 0.018, arch: 0.012 }[R];
      if (outline) {
        const om = new THREE.MeshBasicMaterial({ color: new THREE.Color(style.outline || c.ink), side: THREE.BackSide });
        meshes.forEach((m) => {
          const r = size(m);
          if (r < 0.06) return;
          const o = new THREE.Mesh(m.geometry, om);
          o.scale.setScalar(1 + outline / r);
          o.userData.outline = true;
          m.add(o);
        });
      }
      if (R === "glow" || R === "line") {
        const lm = new THREE.LineBasicMaterial({ color: new THREE.Color(R === "glow" ? c.accent : c.ink), transparent: true, opacity: R === "glow" ? 0.4 : 0.85 });
        meshes.forEach((m) => {
          if (size(m) < 0.06) return;
          m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 1), lm));
        });
      }
      if (R === "cad" || R === "arch") {
        const lm = new THREE.LineBasicMaterial({ color: new THREE.Color(c.ink), transparent: R === "arch", opacity: R === "arch" ? 0.8 : 1 });
        meshes.forEach((m) => { if (size(m) >= 0.06) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 25), lm)); });
      }
      return group;
    }
    // limb = one cylinder between two points with rounded ends (counts as one part)
    function limb(a, b, r, role, parent) {
      const A = new THREE.Vector3(a[0], a[1], a[2]), B = new THREE.Vector3(b[0], b[1], b[2]);
      const d = B.clone().sub(A);
      const m = add(G.cyl(r, r, d.length()), role, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], parent });
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      add(G.sphere(r), role, { p: a, parent }); add(G.sphere(r), role, { p: b, parent });
      parts -= 2;
      return m;
    }
    // named joint group (e.g. shoulder, hip) that parts can hang on via { parent }
    function pivot(name, p, r) {
      const g = new THREE.Group();
      g.name = name;
      g.position.set(p[0], p[1], p[2]);
      if (r) g.rotation.set(r[0], r[1], r[2]);
      group.add(g);
      return g;
    }
    return { G, add, eyes, limb, pivot, finish, group, partCount: () => parts };
  }

  function buildPersona(persona, style) {
    const k = makeKit(style);
    persona.build(k);
    return { group: k.finish(), parts: k.partCount() };
  }

  // ---------- viewer ----------
  const viewers = new Set();
  const reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let shadowTex = null;
  function getShadowTex() {
    if (shadowTex) return shadowTex;
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const g = cv.getContext("2d");
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(0,0,0,0.32)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return (shadowTex = new THREE.CanvasTexture(cv));
  }
  const LIGHTS = {
    toon: [0.45, 0.9], riso: [0.5, 0.8], chalk: [0.5, 0.8], flat: [0.55, 0.75],
    comic: [0.55, 0.8], cad: [0.6, 0.85], arch: [0.85, 0.45], clay: [0.8, 0.5], soft: [0.75, 0.55], smooth: [0.7, 0.7], lowpoly: [0.55, 0.85],
    glow: [0.35, 0.45], line: [1, 0]
  };

  // One shared WebGL renderer draws every viewer and copies the pixels into the card's 2D canvas.
  // Browsers cap WebGL contexts at about 16 per page, so one context per card does not scale.
  let shared = null;
  function sharedRenderer(w, h) {
    if (!shared) {
      shared = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      shared.setPixelRatio(1);
      shared.setClearColor(0x000000, 0);
      shared.setScissorTest(true);
      shared.userData = { w: 0, h: 0 };
    }
    if (w > shared.userData.w || h > shared.userData.h) {
      shared.userData.w = Math.max(w, shared.userData.w);
      shared.userData.h = Math.max(h, shared.userData.h);
      shared.setSize(shared.userData.w, shared.userData.h, false);
    }
    return shared;
  }
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  // opts.rot: fixed turntable angle (no auto swing), e.g. for turnaround views
  // opts.animate(root, t): called every frame to pose the model (e.g. a walk cycle)
  function mountViewer(canvas, opts) {
    opts = opts || {};
    const ctx = canvas.getContext("2d");
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    cam.position.set(0, 1.7, 7.6);
    cam.lookAt(0, 1.0, 0);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 0.6);
    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(3, 5, 4);
    scene.add(hemi, dir);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: getShadowTex(), transparent: true, depthWrite: false }));
    shadow.rotation.x = -PI / 2;
    shadow.position.y = 0.002;
    scene.add(shadow);
    const pivot = new THREE.Group();
    scene.add(pivot);
    const silMat = new THREE.MeshBasicMaterial({ color: 0x000000 });

    const v = {
      visible: false, parts: 0, base: 0, drag: 0, dragging: false, silhouette: false, phase: Math.random() * 6,
      set(style, persona) {
        while (pivot.children.length) {
          const old = pivot.children.pop();
          old.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
        }
        const built = buildPersona(persona, style);
        const box = new THREE.Box3().setFromObject(built.group);
        const ctr = box.getCenter(new THREE.Vector3());
        built.group.position.x -= ctr.x;
        built.group.position.z -= ctr.z;
        pivot.add(built.group);
        this.root = built.group;
        const w = Math.max(box.max.x - box.min.x, box.max.z - box.min.z);
        shadow.scale.set(w * 1.15, w * 1.15, 1);
        scene.background = style.pattern ? null : new THREE.Color(style.colors.bg);
        canvas.style.background = style.pattern || "";
        silMat.color.set(style.colors.ink);
        const L = LIGHTS[style.render] || [0.6, 0.8];
        hemi.intensity = L[0];
        dir.intensity = L[1];
        this.base = opts.rot !== undefined ? opts.rot : persona.baseRot || 0;
        this.parts = built.parts;
        this.render(performance.now() / 1000);
        return built.parts;
      },
      setSilhouette(on) {
        this.silhouette = on;
        scene.overrideMaterial = on ? silMat : null;
        shadow.visible = !on;
        this.render(performance.now() / 1000);
      },
      render(t) {
        const still = reduceMotion || opts.rot !== undefined;
        const auto = still ? 0 : Math.sin((t + this.phase) * 0.45) * 0.55;
        pivot.rotation.y = this.base + auto + this.drag;
        pivot.position.y = still ? 0 : Math.sin((t + this.phase) * 2) * 0.035;
        if (opts.animate && this.root && !reduceMotion) opts.animate(this.root, t);
        const W = canvas.width, H = canvas.height;
        if (!W || !H) return;
        const r = sharedRenderer(W, H), SH = r.userData.h;
        r.setViewport(0, 0, W, H);
        r.setScissor(0, 0, W, H);
        r.render(scene, cam);
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(r.domElement, 0, SH - H, W, H, 0, 0, W, H);
      }
    };
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * DPR);
      canvas.height = Math.round(h * DPR);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      v.render(performance.now() / 1000);
    }
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver((es) => es.forEach((e) => (v.visible = e.isIntersecting)), { rootMargin: "100px" }).observe(canvas);
    let lastX = 0;
    canvas.addEventListener("pointerdown", (e) => { v.dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", (e) => { if (!v.dragging) return; v.drag += (e.clientX - lastX) * 0.012; lastX = e.clientX; });
    const end = () => (v.dragging = false);
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    viewers.add(v);
    return v;
  }

  function loop(ms) {
    const t = ms / 1000;
    viewers.forEach((v) => { if (v.visible) v.render(t); });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ---------- flat SVG logo marks (100x100), colored by style role ----------
  const MARKS = {
    drip: '<path class="o" d="M50 18C62 36 72 48 72 62a22 22 0 0 1-44 0c0-14 10-26 22-44z" fill="{primary}"/><circle cx="42" cy="60" r="4" fill="{ink}"/><circle cx="58" cy="60" r="4" fill="{ink}"/><path d="M44 70q6 5 12 0" class="l"/><ellipse cx="40" cy="44" rx="3" ry="6" fill="{light}"/>',
    kubi: '<rect class="o" x="28" y="34" width="44" height="44" rx="3" fill="{primary}"/><rect class="o" x="45" y="15" width="10" height="10" fill="{accent}" transform="rotate(45 50 20)"/><circle cx="41" cy="52" r="4" fill="{ink}"/><circle cx="59" cy="52" r="4" fill="{ink}"/><path d="M44 62q6 6 12 0" class="l"/>',
    bolt: '<line x1="50" y1="34" x2="50" y2="22" class="l"/><circle class="o" cx="50" cy="20" r="5" fill="{accent}"/><circle class="o" cx="50" cy="56" r="24" fill="{primary}"/><rect x="33" y="46" width="34" height="16" rx="8" fill="{ink}"/><circle cx="43" cy="54" r="3" fill="{light}"/><circle cx="57" cy="54" r="3" fill="{light}"/>',
    pixel: '<line x1="64" y1="22" x2="64" y2="14" class="l"/><circle class="o" cx="64" cy="13" r="4" fill="{accent}"/><rect class="o" x="24" y="22" width="52" height="40" rx="6" fill="{primary}"/><rect x="30" y="28" width="40" height="28" rx="4" fill="{ink}"/><rect x="38" y="34" width="6" height="9" rx="2" fill="{light}"/><rect x="56" y="34" width="6" height="9" rx="2" fill="{light}"/><path d="M44 48q6 4 12 0" stroke="{light}" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect class="o" x="34" y="66" width="32" height="24" rx="4" fill="{primary}"/><rect x="44" y="72" width="12" height="5" rx="1" fill="{accent}"/>',
    sprocket: '<path class="o" d="M46 20l4-9 4 9z" fill="{accent}"/><rect class="o" x="20" y="36" width="10" height="22" rx="4" fill="{secondary}"/><rect class="o" x="70" y="36" width="10" height="22" rx="4" fill="{secondary}"/><circle class="o" cx="50" cy="46" r="24" fill="{primary}"/><rect x="33" y="38" width="34" height="18" rx="9" fill="{ink}"/><circle cx="43" cy="47" r="4" fill="{accent}"/><circle cx="57" cy="47" r="4" fill="{accent}"/><path class="o" d="M28 80q22-12 44 0v22H28z" fill="{primary}"/><circle cx="50" cy="86" r="4" fill="{accent}"/>',
    rollo: '<line x1="50" y1="22" x2="50" y2="13" class="l"/><circle class="o" cx="50" cy="12" r="4" fill="{accent}"/><path class="o" d="M30 36a20 15 0 0 1 40 0z" fill="{light}"/><rect class="o" x="30" y="36" width="40" height="38" rx="4" fill="{primary}"/><rect x="31.5" y="64" width="37" height="5" fill="{accent}"/><circle cx="42" cy="47" r="4" fill="{ink}"/><circle cx="58" cy="47" r="4" fill="{ink}"/><path d="M45 55q5 4 10 0" class="l"/><circle class="o" cx="50" cy="84" r="9" fill="{ink}"/><circle cx="50" cy="84" r="3" fill="{secondary}"/>',
    summ: '<line x1="44" y1="36" x2="38" y2="20" class="l"/><line x1="56" y1="36" x2="62" y2="20" class="l"/><circle cx="38" cy="19" r="3" fill="{ink}"/><circle cx="62" cy="19" r="3" fill="{ink}"/><ellipse class="o" cx="28" cy="38" rx="9" ry="14" fill="{light}" transform="rotate(-35 28 38)"/><ellipse class="o" cx="72" cy="38" rx="9" ry="14" fill="{light}" transform="rotate(35 72 38)"/><circle class="o" cx="50" cy="58" r="24" fill="{primary}"/><path d="M29 66q21 8 42 0" stroke="{ink}" stroke-width="5" fill="none"/><path d="M34 76q16 6 32 0" stroke="{ink}" stroke-width="5" fill="none"/><circle cx="42" cy="52" r="3.5" fill="{ink}"/><circle cx="58" cy="52" r="3.5" fill="{ink}"/><path d="M45 59q5 4 10 0" class="l"/>',
    dotti: '<line x1="45" y1="30" x2="38" y2="17" class="l"/><line x1="55" y1="30" x2="62" y2="17" class="l"/><circle cx="38" cy="16" r="3" fill="{accent}"/><circle cx="62" cy="16" r="3" fill="{accent}"/><circle class="o" cx="50" cy="38" r="13" fill="{ink}"/><circle cx="44" cy="36" r="3.5" fill="{light}"/><circle cx="56" cy="36" r="3.5" fill="{light}"/><path class="o" d="M24 64a26 22 0 0 1 52 0a26 18 0 0 1-52 0z" fill="{primary}"/><line x1="50" y1="43" x2="50" y2="82" stroke="{ink}" stroke-width="2.5"/><circle cx="38" cy="58" r="4.5" fill="{ink}"/><circle cx="62" cy="58" r="4.5" fill="{ink}"/><circle cx="37" cy="72" r="4" fill="{ink}"/><circle cx="63" cy="72" r="4" fill="{ink}"/>',
    atlas: '<rect class="o" x="30" y="12" width="40" height="16" rx="2" fill="{secondary}"/><line x1="36" y1="28" x2="36" y2="42" class="l"/><line x1="64" y1="28" x2="64" y2="42" class="l"/><circle class="o" cx="50" cy="50" r="15" fill="{primary}"/><path d="M36 45q14-6 28 0" stroke="{accent}" stroke-width="4" fill="none"/><circle cx="44" cy="51" r="3" fill="{ink}"/><circle cx="56" cy="51" r="3" fill="{ink}"/><path d="M45 57q5 3 10 0" class="l"/><ellipse class="o" cx="50" cy="75" rx="10" ry="9" fill="{primary}"/><ellipse class="o" cx="50" cy="93" rx="15" ry="10" fill="{primary}"/>',
    nova: '<ellipse cx="50" cy="14" rx="14" ry="4" fill="none" stroke="{accent}" stroke-width="3"/><rect class="o" x="21" y="34" width="9" height="18" rx="4" fill="{secondary}"/><rect class="o" x="70" y="34" width="9" height="18" rx="4" fill="{secondary}"/><ellipse class="o" cx="50" cy="43" rx="21" ry="24" fill="{primary}"/><rect x="34" y="34" width="32" height="18" rx="9" fill="{ink}"/><path d="M38 46q4-6 8 0M54 46q4-6 8 0" stroke="{accent}" stroke-width="3" fill="none" stroke-linecap="round"/><path class="o" d="M36 82q14-14 28 0l-14 18z" fill="{primary}"/>',
    lumi: '<circle class="o" cx="50" cy="42" r="21" fill="{accent}"/><rect class="o" x="40" y="62" width="20" height="14" rx="2" fill="{secondary}"/><line x1="40" y1="68" x2="60" y2="68" class="l"/><circle cx="43" cy="42" r="3.5" fill="{ink}"/><circle cx="57" cy="42" r="3.5" fill="{ink}"/><path d="M45 50q5 4 10 0" class="l"/>',
    pingo: '<ellipse class="o" cx="50" cy="56" rx="23" ry="29" fill="{primary}"/><ellipse cx="50" cy="63" rx="15" ry="19" fill="{light}"/><ellipse cx="50" cy="43" rx="14" ry="10" fill="{light}"/><circle cx="44" cy="42" r="3" fill="{ink}"/><circle cx="56" cy="42" r="3" fill="{ink}"/><path class="o" d="M46 48h8l-4 6z" fill="{accent}"/>',
    hoot: '<path class="o" d="M30 34l4-14 10 10zM70 34l-4-14-10 10z" fill="{primary}"/><ellipse class="o" cx="50" cy="56" rx="26" ry="28" fill="{primary}"/><circle class="o" cx="40" cy="48" r="10" fill="{light}"/><circle class="o" cx="60" cy="48" r="10" fill="{light}"/><circle cx="40" cy="48" r="5" fill="{ink}"/><circle cx="60" cy="48" r="5" fill="{ink}"/><path class="o" d="M46 58h8l-4 7z" fill="{accent}"/>',
    lumen: '<path d="M42 22a8 8 0 0 1 16 0" class="l"/><path class="o" d="M30 34L50 22L70 34z" fill="{secondary}"/><rect class="o" x="35" y="34" width="30" height="34" fill="{accent}"/><line x1="35" y1="34" x2="35" y2="68" class="l"/><line x1="65" y1="34" x2="65" y2="68" class="l"/><rect class="o" x="30" y="68" width="40" height="8" rx="2" fill="{secondary}"/><circle cx="44" cy="48" r="3" fill="{ink}"/><circle cx="56" cy="48" r="3" fill="{ink}"/><path d="M45 56q5 4 10 0" class="l"/>',
    wal: '<circle cx="56" cy="24" r="3.5" fill="{accent}"/><circle cx="50" cy="18" r="3" fill="{accent}"/><circle cx="62" cy="18" r="3" fill="{accent}"/><path class="o" d="M24 52l-10-10 2 18zM24 52l-10 10" fill="{primary}"/><ellipse class="o" cx="50" cy="54" rx="28" ry="18" fill="{primary}"/><path d="M30 60q20 12 46 0" fill="none" class="l"/><circle cx="66" cy="50" r="3.5" fill="{ink}"/>',
    schnecki: '<line x1="70" y1="54" x2="74" y2="34" class="l"/><line x1="76" y1="56" x2="82" y2="38" class="l"/><circle cx="74" cy="32" r="3.5" fill="{ink}"/><circle cx="82" cy="36" r="3.5" fill="{ink}"/><path class="o" d="M16 74h56a10 10 0 0 0 8-16l-6-4H16z" fill="{secondary}"/><circle class="o" cx="42" cy="50" r="22" fill="{primary}"/><path d="M42 50a5 5 0 1 1 5 5a11 11 0 1 1 11-11" fill="none" stroke="{accent}" stroke-width="4" stroke-linecap="round"/>',
    fenn: '<path class="o" d="M26 24l12 18-16 4zM74 24l-12 18 16 4z" fill="{primary}"/><path class="o" d="M22 44q28-14 56 0q-4 20-28 32q-24-12-28-32z" fill="{primary}"/><path d="M32 56q18 4 36 0q-6 14-18 20q-12-6-18-20z" fill="{light}"/><circle cx="40" cy="50" r="3.5" fill="{ink}"/><circle cx="60" cy="50" r="3.5" fill="{ink}"/><circle cx="50" cy="72" r="3.5" fill="{ink}"/>',
    flitz: '<line x1="10" y1="54" x2="22" y2="54" class="l"/><line x1="12" y1="64" x2="24" y2="64" class="l"/><ellipse class="o" cx="42" cy="28" rx="6" ry="16" fill="{primary}" transform="rotate(-10 42 28)"/><ellipse class="o" cx="58" cy="28" rx="6" ry="16" fill="{primary}" transform="rotate(10 58 28)"/><circle class="o" cx="50" cy="58" r="20" fill="{primary}"/><path d="M31 50q19-8 38 0" stroke="{accent}" stroke-width="6" fill="none"/><circle cx="43" cy="58" r="3" fill="{ink}"/><circle cx="57" cy="58" r="3" fill="{ink}"/><circle cx="50" cy="65" r="2.5" fill="{accent}"/>',
    rocco: '<circle class="o" cx="50" cy="52" r="22" fill="{primary}"/><ellipse class="o" cx="27" cy="54" rx="7" ry="14" fill="{ink}" transform="rotate(20 27 54)"/><ellipse class="o" cx="73" cy="54" rx="7" ry="14" fill="{ink}" transform="rotate(-20 73 54)"/><path d="M30 42q20-10 40 0" stroke="{accent}" stroke-width="6" fill="none"/><ellipse cx="50" cy="62" rx="11" ry="8" fill="{light}"/><circle cx="50" cy="58" r="3.5" fill="{ink}"/><circle cx="42" cy="49" r="3" fill="{ink}"/><circle cx="58" cy="49" r="3" fill="{ink}"/>',
    hops: '<circle class="o" cx="36" cy="38" r="10" fill="{primary}"/><circle class="o" cx="64" cy="38" r="10" fill="{primary}"/><ellipse class="o" cx="50" cy="60" rx="30" ry="20" fill="{primary}"/><circle cx="36" cy="38" r="6" fill="{light}"/><circle cx="64" cy="38" r="6" fill="{light}"/><circle cx="37" cy="39" r="3" fill="{ink}"/><circle cx="65" cy="39" r="3" fill="{ink}"/><path d="M36 60q14 10 28 0" class="l"/><path d="M22 52q28-8 56 0" stroke="{accent}" stroke-width="5" fill="none"/>',
    bruno: '<circle class="o" cx="31" cy="34" r="8" fill="{primary}"/><circle class="o" cx="69" cy="34" r="8" fill="{primary}"/><circle class="o" cx="50" cy="54" r="24" fill="{primary}"/><ellipse cx="50" cy="61" rx="11" ry="8" fill="{light}"/><ellipse cx="50" cy="57" rx="4" ry="3" fill="{ink}"/><circle cx="42" cy="49" r="3" fill="{ink}"/><circle cx="58" cy="49" r="3" fill="{ink}"/><path class="o" d="M30 74q20 9 40 0l-2 9q-18 7-36 0z" fill="{accent}"/>',
  };
  // Returns an inline SVG logo mark for a persona in a style (badge + figure).
  const markBody = (personaId, c, mark) => (mark || MARKS[personaId] || "").replace(/\{(\w+)\}/g, (_, r) => c[r]);
  const markCss = (cls, c) => "<style>." + cls + " .o{stroke:" + c.ink + ";stroke-width:2.5;stroke-linejoin:round}." + cls + " .l{stroke:" + c.ink + ";stroke-width:3;stroke-linecap:round;fill:none}</style>";

  // iPhone-style app icon: full-bleed square, figure enlarged, soft accent glow.
  // rounded=true for display (iOS corner radius); false for the 1024 px export (iOS applies its own mask).
  function appIcon(personaId, style, rounded, mark) {
    const c = style.colors, id = "ai-" + personaId + "-" + style.id + (rounded ? "-r" : "-s");
    const shape = rounded ? '<rect width="100" height="100" rx="22.5"/>' : '<rect width="100" height="100"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="' + id + '">' + shape + "</clipPath>" +
      '<radialGradient id="' + id + 'g" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="' + c.accent + '" stop-opacity=".38"/><stop offset="1" stop-color="' + c.accent + '" stop-opacity="0"/></radialGradient>' +
      markCss(id, c) + '</defs><g clip-path="url(#' + id + ')"><rect width="100" height="100" fill="' + c.bg + '"/><rect width="100" height="100" fill="url(#' + id + 'g)"/>' +
      '<g class="' + id + '" transform="translate(50 52) scale(1.12) translate(-50 -50)">' + markBody(personaId, c, mark) + "</g></g>" +
      (rounded ? '<rect x=".5" y=".5" width="99" height="99" rx="22" fill="none" stroke="rgba(0,0,0,.14)"/>' : "") + "</svg>";
  }

  function logo(personaId, style, mark) {
    const c = style.colors;
    const body = markBody(personaId, c, mark);
    const cid = "lc-" + personaId + "-" + style.id;
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="' + cid + '"><circle cx="50" cy="50" r="46"/></clipPath>' +
      "<style>." + cid + " .o{stroke:" + c.ink + ";stroke-width:2.5;stroke-linejoin:round}." + cid + " .l{stroke:" + c.ink + ";stroke-width:3;stroke-linecap:round;fill:none}</style></defs>" +
      '<circle cx="50" cy="50" r="46" fill="' + c.bg + '"/><g class="' + cid + '" clip-path="url(#' + cid + ')">' + body + "</g>" +
      '<circle cx="50" cy="50" r="46" fill="none" stroke="' + c.ink + '" stroke-width="3"/></svg>';
  }

  window.PersonaKit = {
    STYLES, PERSONAS, mountViewer, buildPersona, logo, appIcon,
    style: (id) => STYLES.find((s) => s.id === id) || STYLES[0],
    persona: (id) => PERSONAS.find((p) => p.id === id) || PERSONAS[0]
  };
})();
