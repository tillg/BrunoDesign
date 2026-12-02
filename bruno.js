/* Bruno working copy: own copy of the Bruno persona, its logo mark and the Green Graphite style.
   Edit freely here; personas.html and styles.html keep using the originals in common.js.
   Uses the 3D kit, logo and app icon helpers from common.js (window.PersonaKit). */
(function () {
  "use strict";
  const PI = Math.PI;

  // stretch a unit-height cylinder so it runs from point a to point b (used for the trekking pole)
  function between(mesh, a, b) {
    const A = new THREE.Vector3(a[0], a[1], a[2]), B = new THREE.Vector3(b[0], b[1], b[2]);
    const d = B.clone().sub(A);
    mesh.position.copy(A).add(B).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    mesh.scale.set(1, d.length(), 1);
  }

  const STYLE =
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
    };

  const PERSONA =
{
      id: "brunodev", name: "Bruno", kind: "Mountain bear", complexity: 3, baseRot: -0.85, full: true, from: "bear_design",
      why: "At home in the mountains: Bruno hikes, climbs and skis through long explanations at a steady pace. Inspired by the bear_design theme.",
      personality: "Easygoing, dependable, outdoorsy",
      moves: "Hiking stride with trekking pole, scrambling and climbing on rocks, skiing downhill (skis and poles as swappable props).",
      watch: "Keep backpack, pole and skis as detachable props so Bruno also works without gear. No helmet or headband: the round ears are his silhouette.",
      tags: ["Documentation", "Endurance", "Outdoors"],
      options: { backpack: true, pole: true },
      // Arms and legs hang on pivots (shoulder / hip) so they can be posed and animated.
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
        if (this.options.backpack) {
          k.add(k.G.box(0.62, 0.66, 0.32), "secondary", { p: [0, 1.05, -0.56] });
          for (const s of [-1, 1]) k.add(k.G.box(0.08, 0.5, 0.05), "secondary", { p: [s * 0.22, 1.18, 0.35], r: [-0.45, 0, 0] });
          k.add(k.G.cyl(0.1, 0.1, 0.62), "accent", { p: [0, 1.44, -0.55], r: [0, 0, PI / 2] });
        }
        // arms: pivot at the shoulder, rest pose = left forward (holds the pole), right back
        const armL = k.pivot("armL", [-0.45, 1.2, 0]);
        k.limb([0, 0, 0], [-0.1, -0.25, 0.25], 0.11, "primary", armL);
        k.add(k.G.sphere(0.13), "secondary", { p: [-0.1, -0.28, 0.32], parent: armL });
        const armR = k.pivot("armR", [0.45, 1.2, 0]);
        k.limb([0, 0, 0], [0.1, -0.3, -0.2], 0.11, "primary", armR);
        k.add(k.G.sphere(0.13), "secondary", { p: [0.11, -0.34, -0.25], parent: armR });
        // legs: pivot at the hip, straight down; the static stride comes from the pivot rotation
        const legL = k.pivot("legL", [-0.22, 0.55, 0], [-0.29, 0, 0]);
        k.limb([0, 0, 0], [-0.03, -0.4, 0], 0.13, "primary", legL);
        k.add(k.G.box(0.26, 0.16, 0.38), "ink", { p: [-0.03, -0.47, 0.08], parent: legL });
        const legR = k.pivot("legR", [0.22, 0.55, 0], [0.2, 0, 0]);
        k.limb([0, 0, 0], [0.04, -0.4, 0], 0.13, "primary", legR);
        k.add(k.G.box(0.26, 0.16, 0.38), "ink", { p: [0.04, -0.47, 0.08], parent: legR });
        k.add(k.G.sphere(0.09), "primary", { p: [0, 0.75, -0.45] });
        // trekking pole: free object between ground tip and grip, so it can be planted while walking
        if (this.options.pole) {
          const pole = k.add(k.G.cyl(0.022, 0.022, 1), "ink");
          pole.name = "pole";
          between(pole, [-0.66, 0.02, 0.5], [-0.57, 1.37, 0.34]);
        }
      },
      // walk cycle: one full step pair per 1.1 s, legs ±26°, right arm ±17°, left arm driven by the pole, 3.5 cm bob
      walk(root, t) {
        const f = (t * 2 * PI) / 1.1, s = Math.sin(f), c = Math.cos(f), g = (n) => root.getObjectByName(n);
        const pose = (sv, cv) => {
          g("legL").rotation.x = -0.45 * sv;
          g("legR").rotation.x = 0.45 * sv;
          g("armL").rotation.x = 0.3 * sv;
          g("armR").rotation.x = -0.3 * sv;
          root.position.y = 0.035 * Math.abs(cv);
          root.rotation.z = 0.03 * sv;
        };
        const pole = g("pole");
        if (!pole) { pose(s, c); return; }
        // pole has a fixed length: 1.08 from tip to grip plus 0.14 above the paw.
        // Planted (c >= 0): the tip sits on the ground and slides back exactly like the right foot
        // (diagonal gait: left pole with right foot); the left arm angle is solved so the pole fits.
        // Swing (c < 0): the arm eases forward, the pole tilt eases from the back angle to the front
        // angle and swings outward just enough to keep the tip 0 to 6 cm above the ground.
        const L = 1.08, DX = -0.08, R = Math.sqrt(L * L - DX * DX), OFF = -0.17;
        const V = (x, y, z) => new THREE.Vector3(x, y, z);
        const gripAt = () => {
          root.updateMatrixWorld(true);
          return root.worldToLocal(g("armL").localToWorld(V(-0.1, -0.24, 0.33)));
        };
        // ground height in root space at the tip, including the small sideways sway of the body
        const ground = () => 0.01 - root.position.y - (-0.63) * Math.sin(root.rotation.z);
        const plant = (sv, cv) => {
          pose(sv, cv);
          root.updateMatrixWorld(true);
          const tz = root.worldToLocal(g("legR").localToWorld(V(0.04, -0.55, 0.08))).z + OFF, ty = ground();
          const at = (th) => { g("armL").rotation.x = th; const gr = gripAt(); return { gr, d: Math.hypot(DX, gr.y - ty, gr.z - tz) }; };
          let lo = -0.9, hi = 0.9;
          for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (at(m).d < L) hi = m; else lo = m; }  // larger angle = paw further back and down = closer to the tip
          const th = (lo + hi) / 2, gr = at(th).gr;
          return { th, gr, dir: V(DX, ty - gr.y, tz - gr.z).setLength(L) };
        };
        const aOf = (d) => Math.atan2(-d.z, -d.y);
        const end = plant(1, 0), start = plant(-1, 0);  // end and start of the planted phase
        const dirAt = (a, b) => V(DX, -R * Math.cos(a), -R * Math.sin(a)).applyAxisAngle(V(0, 0, 1), -b);
        let grip, dir;
        if (c >= 0) ({ gr: grip, dir } = plant(s, c));
        else {
          pose(s, c);
          const u = (((f - PI / 2) % (2 * PI)) + 2 * PI) % (2 * PI) / PI, e = u * u * (3 - 2 * u);
          g("armL").rotation.x = end.th + (start.th - end.th) * e;
          grip = gripAt();
          const a = aOf(end.dir) + (aOf(start.dir) - aOf(end.dir)) * e, clear = ground() + 0.06 * Math.sin(PI * u);
          let b = 0;
          while (b < 0.8 && grip.y + dirAt(a, b).y < clear) b += 0.01;
          dir = dirAt(a, b);
        }
        const tip = grip.clone().add(dir), top = grip.clone().addScaledVector(dir, -0.14 / L);
        between(pole, [tip.x, tip.y, tip.z], [top.x, top.y, top.z]);
      }
    };

  // flat logo mark, 100x100, {role} placeholders are filled from STYLE.colors
  const MARK = '<circle class="o" cx="31" cy="34" r="8" fill="{primary}"/><circle class="o" cx="69" cy="34" r="8" fill="{primary}"/><circle class="o" cx="50" cy="54" r="24" fill="{primary}"/><ellipse cx="50" cy="61" rx="11" ry="8" fill="{light}"/><ellipse cx="50" cy="57" rx="4" ry="3" fill="{ink}"/><circle cx="42" cy="49" r="3" fill="{ink}"/><circle cx="58" cy="49" r="3" fill="{ink}"/><path class="o" d="M30 74q20 9 40 0l-2 9q-18 7-36 0z" fill="{accent}"/>';

  window.Bruno = { STYLE, PERSONA, MARK };
})();
