// =====================================================================================
// THE PLAYER'S OWN MODELS. Made by the player in Meshy, shrunk for the page (tools/shrink_models.mjs) and baked
// into index.html as base64 by tools/build.mjs (from assets/models/*.glb). Decoded at boot and rigged here:
//   GLOVES   the right-hand GrabPack hands. A two-joint finger rig (the knuckles, then the middle joints) with
//            the thumb kept off it: the fingers curl as the hand grips. One glove per hand:
//              PRESSURE            glove_mech       grey steel, the gauge on the back
//              NEGATION            gauntlet_arcane  dark steel, purple veins, the iris on the back (the new hand:
//                                                   an EMP that blacks the Prototype out)
//              SPRING              hand_cyber       purple, the circuit board on the back
//              CONDUIT  (empty)    glove_robotic    yellow, the grey blank-stare plate (glows green on ELECTRIC)
//              CONDUIT  ICE        glove_complete   yellow, ice-blue veins, the snowflake plate
//              CONDUIT  FIRE       gauntlet_mech    yellow, red veins, the flame plate
//            (the plain blue left hand, the red ROSE and the FLARE gun keep their sculpted models)
//   GRABPACK the GRABPACK 3.0 (the dual gauntlet pack you start with): its two forearm launchers cut out of it
//            (splitArms) are your first-person arms - the gloves go in their muzzles and the cable pays out of
//            them. The PACK 4.0 on the ward table, and once you wear it, its own two launchers instead
//   BIPEDS   the Surgeon (the drainage catacombs) and Harlan Smithers in the flesh - a coat on a steel frame
//            with his television for a head, his face on the screen (HarlanBody): an auto-rig read off each
//            body's own proportions (pelvis, chest, head, thighs, shins, upper arms, forearms), skinned on the
//            CPU and animated procedurally.
//   STARBY   the star on your left wrist (Gear.submitPip draws hand_blue as his body).
//   PUZZLES  the hand scanners (blue / red), the power sockets (blue), the CONDUIT charge sockets (green),
//            the power nodes (the arc boxes), the photo-eyes (the triangle beacons), the smoke shut-off
//            buttons, the fuses (the power cells) and the fuse boxes (the dial panel, camera_cart) - each in
//            place of the old blocky version.
//   PROPS    the yard lamps and power canisters, and Harlan's computer. The PACK 4.0 (the pack you find in
//            the hospital ward after you lose your hands) is loaded and waits for that level.
// Every model is optional: until it has loaded (or if it fails) the game draws what it always drew.
// =====================================================================================

// how each model is turned and sized. rot: 'glove' (fingers along +z, the back of the hand up, the thumb on
// +x), 'flip' (turned to face -z, the way the cast faces), 'none'. anchor: 'ground' (feet at y 0), 'center',
// 'back' (its back face at z 0, to hang on a wall facing +z), 'wrist' (a glove: its wrist end at z -0.13).
// size: its height ('h') or longest side ('ext')
const MODEL_DEFS = {
  // (the player's glove, GrabPack, Starby, puzzle-piece and prop models were taken out at the player's call: the
  // game's own built-in versions are drawn in their place)
  // the cast: the Surgeon and Harlan Smithers in the flesh (the screen-headed wanderer)
  // (limbs: his long arms hang down past his legs with their claws curled in at the thighs, so a cut by width
  // would give half of each leg to an arm: instead each part is found by how it joins the rest through the mesh,
  // from seed regions that can only be arm (out wide, or the upper arm beside the chest), leg (low and narrow)
  // or torso (the middle of the chest) - see surfaceLabels; in fractions of his height)
  // (head: his head hangs cocked far over to his left in the mesh, so a column up the middle would catch only half
  // of it - the rest would stay on the chest and tear when he turns his head. Instead: everything above his
  // collar inside this egg (c: centre, r: radii) is head, turning about piv, the top of his neck)
  surgeon: { rot: 'flip', h: 2.45, anchor: 'ground', rig: 'biped', limbs: {
    arm: [[0.2245, 0.184, 0.49], [0.13, 0.49, 0.673]], leg: [0.033, 0.1225, 0, 0.327], torso: [0.049, 0.53, 0.735] },
    head: { c: [0.127, 0.898, -0.016], r: [0.13, 0.114, 0.11], piv: [0.098, 0.804, -0.008], y0: 0.788, y1: 0.832 } },
  // (screen: a bowed picture tube of its own, 4:3 like the picture, set just in front of the model's dark glass -
  // panel: x0 x1 y0 y1 in metres; z the middle of it; bow: how far its edges and its top and bottom fall back.
  // rig 'cloak': the bones come in the file, made by tools/models/rig_harlan.py)
  wanderer: { rot: 'flip', h: 2.1, anchor: 'ground', rig: 'cloak', screen: { panel: [-0.1335, 0.1365, 1.7925, 2.004], z: -0.129, dome: 0.0075, glow: 1.1 } },
  // the same body simplified to a quarter of its triangles, for the spares racked in the Core Reactor's transfer
  // bay seen from a distance (its colour map is borrowed from the full model when it is drawn: see Reactor.lod)
  wanderer_lod: { rot: 'flip', h: 2.1, anchor: 'ground', rig: 'cloak', screen: { panel: [-0.1335, 0.1365, 1.7925, 2.004], z: -0.129, dome: 0.0075, glow: 1.1 } },
  // Cherubin Clara: the player's own rigged cherub doll ("Cherubs Prediction Rigged" by Unschooling with Fin,
  // CC-BY-4.0 - credited on the credits screen), baked to its rest pose with its skeleton's two strongest bones on
  // every vertex (rig 'skin'). Her overalls and tan pieces (bound at the wrong scale in the export) are re-fitted
  // to her rest pose and her body pulled in under the overalls where it poked through; only a ring of flowers
  // that could not be re-fitted is left out. yaw0: the rest pose stands a little turned (the line of
  // her front buttons), this squares her up. joints: the skeleton's pivots in the GLB's own space - hips, chest,
  // neck, left hip, knee, right hip, knee, left shoulder, elbow, right shoulder, elbow, then the left and right
  // wrists, then the head's root and its tip (the rest pose droops the head forward and over; Clara's pose stands
  // it up on that line)
  clara: { rot: 'flip', h: 1.1, anchor: 'ground', rig: 'skin', yaw0: -0.25, joints: [
    [0.009, 0.319, -0.006], [-0.002, 0.556, 0], [-0.007, 0.848, -0.004],
    [0.107, 0.379, -0.021], [0.163, 0.225, 0.01], [-0.094, 0.369, 0.013], [-0.124, 0.221, 0.084],
    [0.2, 0.867, -0.062], [0.281, 0.699, -0.074], [-0.188, 0.84, 0.087], [-0.288, 0.683, 0.077],
    [0.343, 0.57, -0.083], [-0.293, 0.54, 0.086], [-0.043, 1.013, 0.059], [-0.223, 1.479, 0.4]] },
  // Scythe-Hound Samuel: the player's own model (made in Meshy - the export is one mesh with no skeleton), rigged
  // here (rigHound) and posed by Enemies.drawHoundModel. yaw0 squares him up (the model stands turned 25 degrees
  // off its own axis). joints, in the GLB's own space: the middle of his body, the neck, the tip of his hat, the
  // root and the tip of his tail, then each leg - front left, front right, back left, back right (his own) - as
  // its hip, its low knee, its ankle (the white cuff where the scythe starts) and the scythe's point; eyes: just
  // inside each eye hole of the mask; nose: its tip. headYaw: the model's head looks 52 degrees off the line of
  // its body - the head bone turns it back so the mask faces where he walks
  samuel: { rot: 'flip', h: 2.8, anchor: 'ground', rig: 'hound', rough: 1, yaw0: 0.43, headYaw: -0.91, joints: {
    body: [0.02, -0.1, 0.0], neck: [-0.14, 0.18, 0.3], top: [-0.151, 0.95, 0.507], tail: [0.03, -0.1, -0.38], tailTip: [0.36, 0.11, -0.53],
    legs: [
      [[0.13, -0.14, 0.24], [0.25, -0.38, 0.52], [0.47, -0.25, 0.68], [0.564, -0.938, 0.807]],
      [[-0.25, -0.18, 0.09], [-0.47, -0.43, 0.24], [-0.72, -0.26, 0.4], [-0.873, -0.927, 0.39]],
      [[0.22, -0.22, -0.06], [0.4, -0.34, -0.14], [0.7, -0.26, -0.19], [0.868, -0.916, -0.183]],
      [[-0.06, -0.25, -0.24], [-0.08, -0.38, -0.37], [-0.26, -0.24, -0.62], [-0.229, -0.935, -0.787]]],
    eyes: [[-0.209, 0.32, 0.634], [-0.094, 0.34, 0.574]], nose: [-0.11, 0.23, 0.676] } },
  // the toy pup: what Samuel and the other two hounds become when they turn (the player's own model - a sitting
  // clown puppy in a party hat and ruff). Faces +z in its GLB, like Samuel
  // rig 'pup': ten bones from these joints, in the GLB's own space (it sits facing +z, its own left on +x)
  samuel_toy: { rot: 'flip', h: 0.78, anchor: 'ground', rough: 1, rig: 'pup', joints: {
    body: [0, -0.9, 0], neck: [0, -0.3, 0.02], hat: [0.03, 0.42, 0.06], ears: [[0.44, 0.25, 0.07], [-0.44, 0.25, 0.07]],
    legs: [[0.15, -0.48, 0.17], [-0.15, -0.48, 0.17]], hips: [[0.36, -0.66, -0.1], [-0.36, -0.66, -0.1]], tail: [0.3, -0.84, -0.36] } },
  // Oliver's real form: the jester toy he crawls out of the Jester Mech as (the player's own model, made in Meshy:
  // a patchwork red, blue and yellow jester doll in a T-pose, facing +z in its GLB)
  // rig 'doll': eleven bones, cut by where each vertex is in that pose
  oliver: { rot: 'flip', h: 1.25, anchor: 'ground', rough: 1, rig: 'doll' },
  // Harlan's own computer (his face on its screen)
  gaze: { rot: 'none', h: 0.85, anchor: 'ground', screen: { face: 1, y0: 0.4, y1: 0.98, x0: -0.62, x1: 0.4, pick: 'litGlass', glow: 0.55 } },
};
// where each pack's forearm launchers are, in the GLB's own units: its bounds (min corner, width), the middle of
// each launcher's wrist end (the +x one; the -x one mirrors it), and which triangles are the arm (by their middle)
const ARM_CUTS = {};   // (no GrabPack model now: the built-in launcher pipes stand in)
// where the furniture stands: [model, sector, x, y, z, yaw, box]. yaw turns the model's front (+z) to
// (sin yaw, 0, cos yaw); box: collider half-width / height / half-depth
const MODEL_PLACES = [];   // (none yet: each new level places its own furniture)


// the Surgeon's face, in his model's rest space (he is cocked hard to one side in the mesh): his two eye sockets
// (the doll mask's) and the middle of the wide mouth below them. In each socket a cluster of optic sensors - one
// big, two medium, a scatter of tiny ones - each a little black metal barrel with a red lens and a black pupil
// (dx, dy across the socket, r the lens radius)
const SURGEON_FACE = { eyes: [[0.247, 2.244, -0.2145], [0.368, 2.16, -0.2109]], mouth: [0.23, 2.077, -0.2],
  // each eye dish's outward facing (measured off the mesh: the face is domed, so the two look a little apart)
  norm: [[-0.232, -0.021, -0.972], [-0.022, -0.136, -0.99]],
  sensors: [
    [[0, 0, 0.0115], [0.021, 0.013, 0.0072], [-0.019, -0.01, 0.0065], [-0.016, 0.018, 0.0034], [0.019, -0.016, 0.003], [0.002, -0.023, 0.0027], [0.027, -0.002, 0.0024]],
    [[0, 0, 0.0105], [-0.018, 0.013, 0.0066], [0.016, -0.013, 0.006], [0.017, 0.015, 0.0032], [-0.02, -0.011, 0.0029], [0, 0.022, 0.0026], [-0.025, 0.002, 0.0023]]
  ] };
// who is loaded first: Harlan's computer, Harlan himself, the Ward's night porter, then the rows of spare bodies
const MODEL_FIRST = ['gaze', 'wanderer', 'surgeon', 'wanderer_lod'];
const Models = {
  ready: Object.create(null), tried: Object.create(null), loading: false, booted: false, errors: [],
  places: [], creatures: [], tmp: V3.create(), tmp2: V3.create(), m: M4.create(), frame: [0, 0, 0, 0, 0],

  get(name) { const a = this.ready[name]; return a && a.ready ? a : null; },
  // everyone the opening scenes put in front of you is in (or has failed to come: then nobody waits for them)
  castIn() { return this.booted || !this.loading || MODEL_FIRST.every(n => this.tried[n]); },

  // ---------------------------------------------------------------- boot: decode, fit, rig, upload
  async boot() {
    if (this.loading || this.booted || typeof document === 'undefined') return;
    this.loading = true;
    // the ones the first scenes need come first (MODEL_FIRST), and each is on its feet the moment it is in: nobody
    // waits for the rest
    const ord = n => { const i = MODEL_FIRST.indexOf(n); return i < 0 ? 99 : i; };
    const els = Array.from(document.querySelectorAll('script.glb-model')).sort((a, b) => ord(a.dataset.name) - ord(b.dataset.name));
    for (const el of els) {
      const name = el.dataset.name, def = MODEL_DEFS[name];
      if (!def) continue;
      try {
        const bin = atob(el.textContent.trim()), n = bin.length, buf = new Uint8Array(n);
        for (let i = 0; i < n; i++) buf[i] = bin.charCodeAt(i);
        const asset = await GLB.build(buf.buffer, name + '.glb');
        this.bake(asset, def);
        if (def.screen) { try { this.splitScreen(asset, def.screen); } catch (e) { console.warn('[models] ' + name + ' screen: ' + e.message); } }
        if (def.rig === 'glove') this.rigGlove(asset, def);
        else if (def.rig === 'biped') this.rigBiped(asset, def);
        else if (def.rig === 'cloak') this.rigCloak(asset, def);
        else if (def.rig === 'skin') this.rigSkin(asset, def);
        else if (def.rig === 'hound') this.rigHound(asset, def);
        else if (def.rig === 'pup') this.rigPup(asset, def);
        else if (def.rig === 'doll') this.rigDoll(asset);
        if (Renderer.ok) Assets.upload(asset);
        asset.ready = true; asset.def = def; this.tried[name] = 1;
        this.ready[name] = asset;
        if (ARM_CUTS[name]) { try { this.splitArms(asset, ARM_CUTS[name]); } catch (e) { console.warn('[models] ' + name + ' arms: ' + e.message); } }
      } catch (err) {
        this.tried[name] = 1; this.errors.push(name + ': ' + (err && err.message ? err.message : err));
        console.warn('[models] ' + name + ': ' + (err && err.message ? err.message : err));
      }
      // give the frame back between models so the menu keeps running
      await new Promise(r => setTimeout(r, 0));
    }
    this.loading = false; this.booted = true;
  },
  // the first-person GrabPack arms, cut out of the player's own pack models (ARM_CUTS: the 3.0 and the 4.0):
  // each forearm launcher without the model's own hands (the gloves go on the end), moved so the middle of its
  // wrist end is the origin. +z runs up the arm toward the hand, +y is the arm's top.
  // The GLB's +x arm is the one on your left (<pre>0), its -x arm the right (<pre>1).
  splitArms(asset, cut) {
    // back to the GLB's own units
    const RMIN = cut.min, mn = asset.min, k = asset.size[0] / cut.w, C = cut.cuff;
    for (const sd of [0, 1]) {
      const sg = sd === 0 ? 1 : -1;
      const W = [mn[0] + (C[0] * sg - RMIN[0]) * k, mn[1] + (C[1] - RMIN[1]) * k, mn[2] + (C[2] - RMIN[2]) * k];
      const prims = [], lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (const pr of asset.prims) {
        const v = pr.vertices, ix = pr.indices, raw = (i, a) => (v[i * 8 + a] - mn[a]) / k + RMIN[a];
        const map = new Map(), verts = [], idx = [];
        for (let t = 0; t + 2 < ix.length; t += 3) {
          const a = ix[t], b = ix[t + 1], c = ix[t + 2];
          const cx = (raw(a, 0) + raw(b, 0) + raw(c, 0)) / 3 * sg, cy = (raw(a, 1) + raw(b, 1) + raw(c, 1)) / 3, cz = (raw(a, 2) + raw(b, 2) + raw(c, 2)) / 3;
          if (!cut.keep(cx, cy, cz)) continue;
          for (const q of [a, b, c]) {
            let n = map.get(q);
            if (n === undefined) {
              n = verts.length / 8; map.set(q, n);
              for (let j = 0; j < 8; j++) { const x = v[q * 8 + j] - (j < 3 ? W[j] : 0); verts.push(x); if (j < 3) { if (x < lo[j]) lo[j] = x; if (x > hi[j]) hi[j] = x; } }
            }
            idx.push(n);
          }
        }
        if (idx.length) prims.push({ vertices: new Float32Array(verts), indices: verts.length / 8 < 65536 ? new Uint16Array(idx) : new Uint32Array(idx), node: M4.create(), material: pr.material, gpu: null, tris: idx.length / 3 });
      }
      if (!prims.length) continue;
      const A = { name: cut.pre + sd, prims, materials: asset.materials, min: V3.create(lo[0], lo[1], lo[2]), max: V3.create(hi[0], hi[1], hi[2]), size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], fit: M4.create(), ready: true };
      if (Renderer.ok) Assets.upload(A);
      this.ready[A.name] = A;
    }
  },
  // turn, size and anchor the model once, straight into its vertices (its fit is left as identity), so the
  // rigs and the placements all work in plain metres
  bake(asset, def) {
    const X = def.rot === 'glove' ? [-1, 0, 0] : def.rot === 'flip' ? [-1, 0, 0] : [1, 0, 0];
    const Y = def.rot === 'glove' ? [0, 0, 1] : [0, 1, 0];
    const Z = def.rot === 'glove' ? [0, 1, 0] : def.rot === 'flip' ? [0, 0, -1] : [0, 0, 1];
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity], p = this.tmp;
    // (yaw0: a turn about the GLB's own up axis first, for a model that stands a little turned)
    const yc = Math.cos(def.yaw0 || 0), ys = Math.sin(def.yaw0 || 0);
    const tr = (out, v, i, node) => {
      V3.set(p, v[i], v[i + 1], v[i + 2]); M4.transformPoint(p, node, p);
      if (ys) { const x = p[0]; p[0] = x * yc + p[2] * ys; p[2] = -x * ys + p[2] * yc; }
      out[0] = X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2]; out[1] = X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2]; out[2] = X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2];
      return out;
    };
    const q = [0, 0, 0];
    for (const pr of asset.prims) for (let i = 0; i < pr.vertices.length; i += 8) { tr(q, pr.vertices, i, pr.node); for (let k = 0; k < 3; k++) { if (q[k] < mn[k]) mn[k] = q[k]; if (q[k] > mx[k]) mx[k] = q[k]; } }
    const ext = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]];
    const s = def.h ? def.h / (ext[1] || 1) : (def.ext || 1) / (Math.max(ext[0], ext[1], ext[2]) || 1);
    const c = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
    const off = def.anchor === 'ground' ? [c[0], mn[1], c[2]] : def.anchor === 'back' || def.anchor === 'wrist' ? [c[0], c[1], mn[2]] : c;
    const sh = def.anchor === 'wrist' ? [0, 0.004, -0.13] : [0, 0, 0];
    // (kept, so points given in the model's own space - a rigged model's joints - can be carried the same way)
    asset.xf = { X, Y, Z, off, s, sh, yc, ys };
    for (const pr of asset.prims) {
      const v = pr.vertices, nm = pr.node;
      for (let i = 0; i < v.length; i += 8) {
        tr(q, v, i, nm);
        const nx = v[i + 3], ny = v[i + 4], nz = v[i + 5];
        // the node's rotation for the normal (its translation does not matter; Meshy exports scale 1)
        let ax = nm[0] * nx + nm[4] * ny + nm[8] * nz, ay = nm[1] * nx + nm[5] * ny + nm[9] * nz, az = nm[2] * nx + nm[6] * ny + nm[10] * nz;
        if (ys) { const x = ax; ax = x * yc + az * ys; az = -x * ys + az * yc; }
        v[i] = (q[0] - off[0]) * s + sh[0]; v[i + 1] = (q[1] - off[1]) * s + sh[1]; v[i + 2] = (q[2] - off[2]) * s + sh[2];
        let ox = X[0] * ax + Y[0] * ay + Z[0] * az, oy = X[1] * ax + Y[1] * ay + Z[1] * az, oz = X[2] * ax + Y[2] * ay + Z[2] * az;
        const l = Math.hypot(ox, oy, oz) || 1; v[i + 3] = ox / l; v[i + 4] = oy / l; v[i + 5] = oz / l;
      }
      pr.node = M4.create();
    }
    for (let k = 0; k < 3; k++) { asset.min[k] = (mn[k] - off[k]) * s + sh[k]; asset.max[k] = (mx[k] - off[k]) * s + sh[k]; }
    asset.fit = M4.create();
    asset.size = [ext[0] * s, ext[1] * s, ext[2] * s];
    // Meshy's colour maps carry the lighting; keep them a touch rough so the game's own lights read on them
    for (const m of asset.materials) { m.rough = Math.max(m.rough, 0.62); m.metal = Math.min(m.metal, 0.35); }
    // (rough: a fur model gets no shine at all - a gloss on fur reads as pale, washed-out patches under a lamp)
    if (def.rough) for (const m of asset.materials) { m.rough = def.rough; m.metal = 0; }
  },

  // ---------------------------------------------------------------- TV glass
  // Find a model's screen glass and cut it out of the mesh into a prim of its own whose UVs span the screen
  // (left to right, top to bottom as you look at it) and whose material is Harlan's live face, self-lit like a
  // tube. Nothing is laid over the model: the face is on the model's own glass, behind its own bezel and hood.
  //   face  +1 / -1: the way the screen faces (+z or -z)
  //   y0 y1 (x0 x1 | w): where to look, in fractions of the height (and width, about the middle)
  //   pick  'darkGlass': the glass is the paler of two dark tones (a dark screen in a black bezel);
  //         'litGlass': the glass is whatever is not the shell's plain pale plastic (a lit picture)
  // the screen glass in a model: the triangles in the search box that face the screen's way, can be seen
  // from in front (a coarse depth buffer - so the inside of a TV box or a hood never counts) and look like
  // glass; then the rectangle they make. Pure: vertices, indices and a texture lookup in, the glass out
  findGlass(V, I, col, mn, mx, S) {
    const h = mx[1] - mn[1], wd = mx[0] - mn[0], mid = (mn[0] + mx[0]) / 2, dz = (mx[2] - mn[2]) || 1;
    const rx0 = S.w ? mid - wd * S.w / 2 : mid + wd * S.x0 / 2, rx1 = S.w ? mid + wd * S.w / 2 : mid + wd * S.x1 / 2;
    const ry0 = mn[1] + h * S.y0, ry1 = mn[1] + h * S.y1;
    // what can be seen from in front, cell by cell (nearer = smaller depth)
    const GW = 128, GH = clamp(Math.round(GW * (ry1 - ry0) / (rx1 - rx0)), 32, 192), zb = new Float32Array(GW * GH).fill(Infinity);
    const gx = x => (x - rx0) / (rx1 - rx0) * GW, gy = y => (ry1 - y) / (ry1 - ry0) * GH, dep = z => -S.face * z;
    for (let k = 0; k < I.length; k += 3) {
      const a = I[k] * 8, b = I[k + 1] * 8, c = I[k + 2] * 8;
      const x0 = gx(V[a]), y0 = gy(V[a + 1]), x1 = gx(V[b]), y1 = gy(V[b + 1]), x2 = gx(V[c]), y2 = gy(V[c + 1]);
      const ca = Math.max(0, Math.floor(Math.min(x0, x1, x2))), cb = Math.min(GW - 1, Math.ceil(Math.max(x0, x1, x2)));
      const ra = Math.max(0, Math.floor(Math.min(y0, y1, y2))), rb = Math.min(GH - 1, Math.ceil(Math.max(y0, y1, y2)));
      if (ca > cb || ra > rb) continue;
      const den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
      if (Math.abs(den) < 1e-9) continue;
      const d0 = dep(V[a + 2]), d1 = dep(V[b + 2]), d2 = dep(V[c + 2]);
      for (let r = ra; r <= rb; r++) for (let q = ca; q <= cb; q++) {
        const px = q + 0.5, py = r + 0.5, l0 = ((y1 - y2) * (px - x2) + (x2 - x1) * (py - y2)) / den, l1 = ((y2 - y0) * (px - x2) + (x0 - x2) * (py - y2)) / den, l2 = 1 - l0 - l1;
        if (l0 < -1e-4 || l1 < -1e-4 || l2 < -1e-4) continue;
        const d = l0 * d0 + l1 * d1 + l2 * d2, o = r * GW + q;
        if (d < zb[o]) zb[o] = d;
      }
    }
    const seen = (X, Y, Z) => { const q = gx(X) | 0, r = gy(Y) | 0; return q < 0 || r < 0 || q >= GW || r >= GH || dep(Z) <= zb[r * GW + q] + dz * 0.025; };
    // every visible triangle facing the screen's way in the search box: its centroid, area, depth and colour
    const tri = [];
    for (let k = 0; k < I.length; k += 3) {
      const a = I[k] * 8, b = I[k + 1] * 8, c = I[k + 2] * 8;
      const ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1e-12;
      if (nz / nl * S.face < 0.55) continue;
      const X = (V[a] + V[b] + V[c]) / 3, Y = (V[a + 1] + V[b + 1] + V[c + 1]) / 3, Z = (V[a + 2] + V[b + 2] + V[c + 2]) / 3;
      if (X < rx0 || X > rx1 || Y < ry0 || Y > ry1 || !seen(X, Y, Z)) continue;
      const q = col((V[a + 6] + V[b + 6] + V[c + 6]) / 3, (V[a + 7] + V[b + 7] + V[c + 7]) / 3);
      const L = 0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2], M = Math.max(q[0], q[1], q[2]), sat = M ? (M - Math.min(q[0], q[1], q[2])) / M : 0;
      tri.push({ k, X, Y, Z, A: nl / 2, L, sat });
    }
    // which of them are glass
    let pick;
    if (S.pick === 'darkGlass') {
      // the dark grey tones (not dark red cloth) split in two (Otsu): the glass is whichever side covers more
      // (a black bezel round paler glass, or dark glass among paler trim)
      const dk = tri.filter(t => t.L < 90 && t.sat < 0.4), hist = new Float64Array(90);
      for (const t of dk) hist[t.L | 0] += t.A;
      let tot = 0, sum = 0; for (let i = 0; i < 90; i++) { tot += hist[i]; sum += i * hist[i]; }
      let wB = 0, sB = 0, best = -1, thr = 40;
      for (let i = 0; i < 90; i++) { wB += hist[i]; if (!wB || wB >= tot) continue; sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / (tot - wB), b = wB * (tot - wB) * (mB - mF) * (mB - mF); if (b > best) { best = b; thr = i; } }
      let lo = 0; for (let i = 0; i <= thr; i++) lo += hist[i];
      pick = lo > tot - lo ? t => t.L <= thr && t.sat < 0.4 : t => t.L > thr && t.L < 90 && t.sat < 0.4;
    } else pick = t => t.sat > 0.45 || t.L > 195 || t.L < 60;
    const g = tri.filter(pick), gA = g.reduce((s, t) => s + t.A, 0);
    // enough glass by area (a low-poly screen is a handful of big triangles)
    if (g.length < 3 || gA < (rx1 - rx0) * (ry1 - ry0) * 0.04) throw new Error('no glass found');
    // the glass rectangle: where nearly all of the glass's area lies, on each axis (its corners, not just centres); and its depth
    const pts = [];
    for (const t of g) for (let j = 0; j < 3; j++) { const o = I[t.k + j] * 8; pts.push({ X: V[o], Y: V[o + 1], Z: V[o + 2], A: t.A }); }
    const pct = (key, f) => { const a = pts.slice().sort((p, q) => p[key] - q[key]), tot = a.reduce((s, t) => s + t.A, 0); let acc = 0; for (const t of a) { acc += t.A; if (acc >= tot * f) return t[key]; } return a[a.length - 1][key]; };
    const bx0 = pct('X', 0.01), bx1 = pct('X', 0.99), by0 = pct('Y', 0.01), by1 = pct('Y', 0.99), zm = pct('Z', 0.5), bw = bx1 - bx0, bh = by1 - by0;
    if (bw <= 0 || bh <= 0) throw new Error('flat glass');
    const tol = bh * 0.08, ix = bw * 0.06, iy = bh * 0.06;
    const take = new Set();
    for (const t of tri) {
      if (t.X < bx0 || t.X > bx1 || t.Y < by0 || t.Y > by1 || Math.abs(t.Z - zm) > tol * 2.5) continue;
      const inner = t.X > bx0 + ix && t.X < bx1 - ix && t.Y > by0 + iy && t.Y < by1 - iy && Math.abs(t.Z - zm) < tol;
      if (pick(t) || inner) take.add(t.k);
    }
    return { take, bx0, bx1, by0, by1, zm };
  },
  // a picture tube made to measure (S.panel): a bowed 4:3 grid with rounded corners, the whole picture across it
  panelScreen(asset, S) {
    const [x0, x1, y0, y1] = S.panel, NX = 12, NY = 9, v = [], ix = [], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const u = i / NX * 2 - 1, w = j / NY * 2 - 1, a = u * Math.sqrt(1 - w * w * 0.09), b = w * Math.sqrt(1 - u * u * 0.09);
      // (seen from -z, so the picture's left is on +x)
      const nx = -2 * S.dome * a * (1 - b * b) / hw, ny = -2 * S.dome * b * (1 - a * a) / hh, nl = Math.hypot(nx, ny, 1);
      v.push(cx - a * hw, cy - b * hh, S.z + S.dome * (1 - (1 - a * a) * (1 - b * b)), -nx / nl, -ny / nl, -1 / nl, (u + 1) / 2, (w + 1) / 2);
      if (i < NX && j < NY) { const o = j * (NX + 1) + i; ix.push(o, o + NX + 1, o + 1, o + 1, o + NX + 1, o + NX + 2); }
    }
    const mat = { baseColor: new Float32Array([0.02, 0.02, 0.025, 1]), image: null, tex: null, rough: 0.12, metal: 0, emissive: new Float32Array(3), cutoff: -1, doubleSided: true, texEmissive: S.glow || 1 };
    asset.prims.push({ vertices: Float32Array.from(v), indices: Uint16Array.from(ix), node: M4.create(), material: mat, gpu: null, tris: ix.length / 3 });
    asset.materials.push(mat); asset.screenMat = mat; asset.screenBox = [x0, x1, y0, y1, S.z];
  },
  splitScreen(asset, S) {
    if (S.panel) { this.panelScreen(asset, S); return; }
    const pr = asset.prims.find(q => q.material && q.material.image);
    if (!pr) return;
    const im = pr.material.image, W = im.width, H = im.height;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0);
    const T = cx.getImageData(0, 0, W, H).data;
    const col = (u, v) => { const o = (clamp((v * H) | 0, 0, H - 1) * W + clamp((u * W) | 0, 0, W - 1)) * 4; return [T[o], T[o + 1], T[o + 2]]; };
    const V = pr.vertices, I = pr.indices, G = this.findGlass(V, I, col, asset.min, asset.max, S);
    let { take, bx0, bx1, by0, by1, zm } = G;
    // inset: only the middle of the dark front is the picture tube - the rim of it stays the set's own dark glass
    // and bezel, so the face sits IN the screen instead of covering the whole front of the TV
    if (S.inset) {
      const ix = (bx1 - bx0) * S.inset[0], iy = (by1 - by0) * S.inset[1], x0 = bx0 + ix, x1 = bx1 - ix, y0 = by0 + iy, y1 = by1 - iy, kept = new Set();
      let nx0 = 1e9, nx1 = -1e9, ny0 = 1e9, ny1 = -1e9;
      for (const k of take) {
        let cx = 0, cy = 0; for (let j = 0; j < 3; j++) { cx += V[I[k + j] * 8] / 3; cy += V[I[k + j] * 8 + 1] / 3; }
        if (cx < x0 || cx > x1 || cy < y0 || cy > y1) continue;
        kept.add(k);
        for (let j = 0; j < 3; j++) { const X = V[I[k + j] * 8], Y = V[I[k + j] * 8 + 1]; nx0 = Math.min(nx0, X); nx1 = Math.max(nx1, X); ny0 = Math.min(ny0, Y); ny1 = Math.max(ny1, Y); }
      }
      if (kept.size > 8) { take = kept; bx0 = Math.max(nx0, x0); bx1 = Math.min(nx1, x1); by0 = Math.max(ny0, y0); by1 = Math.min(ny1, y1); }
    }
    const bw = bx1 - bx0, bh = by1 - by0;
    // the glass's own prim: its vertices copied, their UVs across the screen (the face canvas: top row v 0).
    // lift: brought that far out toward the viewer - the set's own dark glass left round the picture lies within a
    // few mm of it and showed through the face in flickering patches (z-fighting)
    const map = new Map(), nv = [], ni = [], keep = [], lift = (S.lift || 0) * S.face;
    for (let k = 0; k < I.length; k += 3) {
      if (!take.has(k)) { keep.push(I[k], I[k + 1], I[k + 2]); continue; }
      for (let j = 0; j < 3; j++) {
        const o = I[k + j];
        let n = map.get(o);
        if (n === undefined) {
          n = nv.length / 8; map.set(o, n);
          const X = V[o * 8], Y = V[o * 8 + 1];
          nv.push(X, Y, V[o * 8 + 2] + lift, V[o * 8 + 3], V[o * 8 + 4], V[o * 8 + 5],
            clamp(S.face > 0 ? (X - bx0) / bw : (bx1 - X) / bw, 0, 1), clamp((by1 - Y) / bh, 0, 1));
        }
        ni.push(n);
      }
    }
    pr.indices = I instanceof Uint32Array ? Uint32Array.from(keep) : Uint16Array.from(keep);
    // (dark until the face canvas is hooked up: screenOn)
    const mat = { baseColor: new Float32Array([0.02, 0.02, 0.025, 1]), image: null, tex: null, rough: 0.12, metal: 0, emissive: new Float32Array(3), cutoff: -1, doubleSided: false, texEmissive: S.glow || 1 };
    const sp = { vertices: Float32Array.from(nv), indices: nv.length / 8 > 65535 ? Uint32Array.from(ni) : Uint16Array.from(ni), node: M4.create(), material: mat, gpu: null, tris: ni.length / 3 };
    asset.prims.push(sp); asset.materials.push(mat);
    asset.screenMat = mat; asset.screenBox = [bx0, bx1, by0, by1, zm];
  },
  // the glass shows whatever Harlan's screens show (Cast's live face canvas); false until both are up
  screenOn(A) {
    const M = A && A.screenMat;
    if (!M) return false;
    // (somebody is looking at it: Cast keeps the picture moving)
    if (typeof Cast !== 'undefined') Cast.bodyT = 0.4;
    if (!M.tex && typeof Cast !== 'undefined' && Cast.screen && Cast.screen.materials[0].tex) { M.tex = Cast.screen.materials[0].tex; M.baseColor.fill(1); }
    return !!M.tex;
  },

  // ---------------------------------------------------------------- rigs
  // every rigged vertex follows two bones, b0 and b1, with weight w on b1 (linear blend skinning). The bones'
  // transforms (rotation R, 9 numbers, then the translation, 3) sit in asset.rig.mats, 12 per bone
  newRig(asset, bones) {
    const n = asset.prims.reduce((a, pr) => a + pr.vertices.length / 8, 0);
    const rig = { bones, b0: new Uint8Array(n), b1: new Uint8Array(n), w: new Float32Array(n), rest: asset.prims.map(pr => Float32Array.from(pr.vertices)), mats: new Float32Array(bones * 12), key: '' };
    for (let b = 0; b < bones; b++) { rig.mats[b * 12] = rig.mats[b * 12 + 4] = rig.mats[b * 12 + 8] = 1; }
    asset.rig = rig;
    return rig;
  },
  // the glove: bone 0 the palm, 1 the fingers past the knuckles, 2 the fingers past the middle joints.
  // The thumb (out on +x, low on the hand) stays with the palm
  rigGlove(asset, def) {
    const rig = this.newRig(asset, 3), mn = asset.min, mx = asset.max, len = mx[2] - mn[2], wid = mx[0] - mn[0];
    // (a left hand has its thumb on -x)
    const sd = def && def.left ? -1 : 1;
    const k1 = mn[2] + len * 0.56, k2 = mn[2] + len * 0.77, band = len * 0.035, xThumb = sd * wid * 0.2 + (mn[0] + mx[0]) / 2, zThumb = mn[2] + len * 0.7;
    rig.k1 = k1; rig.k2 = k2; rig.py = (mn[1] + mx[1]) / 2;
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    let j = 0;
    for (const pr of asset.prims) for (let i = 0; i < pr.vertices.length; i += 8, j++) {
      const x = pr.vertices[i], z = pr.vertices[i + 2];
      const thumb = sd * (x - xThumb) > 0 && z < zThumb ? 0 : 1;
      // (the two joints' blend bands never overlap, so past the middle joints s1 is already 1)
      const s1 = sm(k1 - band, k1 + band, z) * thumb, s2 = sm(k2 - band, k2 + band, z) * thumb;
      if (s2 > 0.001) { rig.b0[j] = 1; rig.b1[j] = 2; rig.w[j] = s2; }
      else { rig.b0[j] = 0; rig.b1[j] = 1; rig.w[j] = s1; }
    }
  },
  // the biped: measured off the body. 0 pelvis, 1 chest, 2 head, 3/4 left thigh/shin, 5/6 right thigh/shin,
  // 7/8 left upper arm/forearm, 9/10 right upper arm/forearm ('left' is the body's own left: +x after the turn)
  // which part of the body each vertex is (Int8Array: 0 arm, 1 leg, 2 torso, -1 none reached), by how it joins
  // the rest through the mesh: vertices sharing a position are welded, then each takes the part of the nearest
  // seed vertex measured along the surface (Dijkstra from every seed at once). L: def.limbs - arm: [[min |x|,
  // y0, y1], ...], leg: [min |x|, max |x|, y0, y1], torso: [max |x|, y0, y1], all in fractions of the height H
  surfaceLabels(asset, L, H) {
    let n = 0;
    for (const pr of asset.prims) n += pr.vertices.length / 8;
    const pos = new Float32Array(n * 3), weld = new Int32Array(n), key = new Map();
    let m = 0, base = 0, k = 0;
    for (const pr of asset.prims) for (let i = 0; i < pr.vertices.length; i += 8, k++) {
      const x = pr.vertices[i], y = pr.vertices[i + 1], z = pr.vertices[i + 2], kk = Math.round(x * 2e4) + ',' + Math.round(y * 2e4) + ',' + Math.round(z * 2e4);
      let w = key.get(kk);
      if (w === undefined) { w = m++; key.set(kk, w); pos[w * 3] = x; pos[w * 3 + 1] = y; pos[w * 3 + 2] = z; }
      weld[k] = w;
    }
    // the edges, as lists per welded vertex
    const deg = new Int32Array(m + 1);
    const edges = (f) => { base = 0; for (const pr of asset.prims) { const ix = pr.indices; for (let t = 0; t < ix.length; t += 3) for (let e = 0; e < 3; e++) { const a = weld[base + ix[t + e]], b = weld[base + ix[t + (e + 1) % 3]]; if (a !== b) f(a, b); } base += pr.vertices.length / 8; } };
    edges((a, b) => { deg[a + 1]++; deg[b + 1]++; });
    for (let i = 0; i < m; i++) deg[i + 1] += deg[i];
    const nb = new Int32Array(deg[m]), fill = deg.slice(0, m);
    edges((a, b) => { nb[fill[a]++] = b; nb[fill[b]++] = a; });
    // the seeds
    const lab = new Int8Array(m).fill(-1), D = new Float64Array(m).fill(Infinity), heap = [];
    const push = (d, v) => { heap.push(d, v); let i = heap.length / 2 - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p * 2] <= heap[i * 2]) break; for (let q = 0; q < 2; q++) { const t = heap[p * 2 + q]; heap[p * 2 + q] = heap[i * 2 + q]; heap[i * 2 + q] = t; } i = p; } };
    const pop = () => {
      const d = heap[0], v = heap[1], lastV = heap.pop(), lastD = heap.pop();
      if (heap.length) { heap[0] = lastD; heap[1] = lastV; let i = 0; const N = heap.length / 2;
        for (;;) { const l = i * 2 + 1, r = l + 1; let s = i; if (l < N && heap[l * 2] < heap[s * 2]) s = l; if (r < N && heap[r * 2] < heap[s * 2]) s = r; if (s === i) break; for (let q = 0; q < 2; q++) { const t = heap[s * 2 + q]; heap[s * 2 + q] = heap[i * 2 + q]; heap[i * 2 + q] = t; } i = s; } }
      return [d, v];
    };
    for (let v = 0; v < m; v++) {
      const ax = Math.abs(pos[v * 3]) / H, y = pos[v * 3 + 1] / H;
      let l = -1;
      for (const a of L.arm) if (ax > a[0] && y > a[1] && y < a[2]) l = 0;
      if (ax > L.leg[0] && ax < L.leg[1] && y > L.leg[2] && y < L.leg[3]) l = 1;
      if (ax < L.torso[0] && y > L.torso[1] && y < L.torso[2]) l = 2;
      if (l >= 0) { lab[v] = l; D[v] = 0; push(0, v); }
    }
    while (heap.length) {
      const [d, u] = pop();
      if (d > D[u]) continue;
      for (let e = deg[u]; e < deg[u + 1]; e++) {
        const v = nb[e], nd = d + Math.hypot(pos[v * 3] - pos[u * 3], pos[v * 3 + 1] - pos[u * 3 + 1], pos[v * 3 + 2] - pos[u * 3 + 2]);
        if (nd < D[v]) { D[v] = nd; lab[v] = lab[u]; push(nd, v); }
      }
    }
    const out = new Int8Array(n);
    for (let i = 0; i < n; i++) out[i] = lab[weld[i]];
    return out;
  },
  rigBiped(asset, def) {
    const rig = this.newRig(asset, 11), H = asset.max[1], all = [];
    for (const pr of asset.prims) for (let i = 0; i < pr.vertices.length; i += 8) all.push(pr.vertices[i], pr.vertices[i + 1], pr.vertices[i + 2]);
    const n = all.length / 3;
    const part = def && def.limbs ? this.surfaceLabels(asset, def.limbs, H) : null;
    // the torso's half width: the inner part of the chest band
    const chest = [];
    for (let i = 0; i < n; i++) { const y = all[i * 3 + 1]; if (y > H * 0.58 && y < H * 0.7) chest.push(Math.abs(all[i * 3])); }
    chest.sort((a, b) => a - b);
    const tw = Math.max(H * 0.06, chest.length ? chest[Math.floor(chest.length * 0.55)] : H * 0.1);
    const hipY = H * 0.47, kneeY = H * 0.25, neckY = H * 0.81, shY = H * 0.77, armX = tw * 1.12;
    // the legs' centre lines and the arms' lowest points (the hands), side by side
    const legX = [0, 0], legN = [0, 0], tip = [[0, H, 0], [0, H, 0]];
    for (let i = 0; i < n; i++) {
      const x = all[i * 3], y = all[i * 3 + 1], z = all[i * 3 + 2], sd = x > 0 ? 0 : 1;
      if (y < H * 0.18 && Math.abs(x) < armX * 1.3) { legX[sd] += x; legN[sd]++; }
      if ((part ? part[i] === 0 : Math.abs(x) > armX && y > H * 0.08) && y < shY && y < tip[sd][1]) tip[sd] = [x, y, z];
    }
    for (let sd = 0; sd < 2; sd++) legX[sd] = legN[sd] ? legX[sd] / legN[sd] : (sd ? -1 : 1) * tw * 0.5;
    const zc = (asset.min[2] + asset.max[2]) / 2;
    const piv = rig.piv = [];
    piv[0] = [0, hipY, zc]; piv[1] = [0, H * 0.6, zc]; piv[2] = [0, neckY, zc];
    const hd = def && def.head;
    if (hd) piv[2] = [hd.piv[0] * H, hd.piv[1] * H, hd.piv[2] * H];
    piv[3] = [legX[0], hipY, zc]; piv[4] = [legX[0], kneeY, zc]; piv[5] = [legX[1], hipY, zc]; piv[6] = [legX[1], kneeY, zc];
    for (let sd = 0; sd < 2; sd++) {
      const sx = sd ? -1 : 1, sh = [sx * tw * 0.92, shY, zc], t = tip[sd][1] < shY - H * 0.1 ? tip[sd] : [sx * tw * 1.6, H * 0.42, zc];
      piv[7 + sd * 2] = sh; piv[8 + sd * 2] = [(sh[0] + t[0]) / 2, (sh[1] + t[1]) / 2, (sh[2] + t[2]) / 2 + H * 0.01];
      rig['hand' + sd] = t;
    }
    rig.H = H; rig.tw = tw;
    // the face: the front of the head (the body faces -z) - Harlan's screen goes here
    let fx0 = Infinity, fx1 = -Infinity, fy0 = Infinity, fy1 = -Infinity, fz0 = Infinity;
    for (let i = 0; i < n; i++) { const x = all[i * 3], y = all[i * 3 + 1], z = all[i * 3 + 2]; if (y > neckY + H * 0.02 && Math.abs(x) < tw * 1.3) { fx0 = Math.min(fx0, x); fx1 = Math.max(fx1, x); fy0 = Math.min(fy0, y); fy1 = Math.max(fy1, y); fz0 = Math.min(fz0, z); } }
    rig.face = isFinite(fz0) ? [(fx0 + fx1) / 2, (fy0 + fy1) / 2, fz0 - 0.004] : [0, H * 0.9, asset.min[2]];
    rig.faceW = isFinite(fz0) ? (fx1 - fx0) * 0.62 : 0.3; rig.faceH = isFinite(fz0) ? (fy1 - fy0) * 0.5 : 0.22;
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const set = (j, a, b, w) => { rig.b0[j] = a; rig.b1[j] = b; rig.w[j] = w; };
    let j = 0;
    for (const pr of asset.prims) for (let i = 0; i < pr.vertices.length; i += 8, j++) {
      const x = pr.vertices[i], y = pr.vertices[i + 1], z = pr.vertices[i + 2], sd = x > 0 ? 0 : 1, ax = Math.abs(x);
      if (hd && y > hd.y0 * H && ((x / H - hd.c[0]) / hd.r[0]) ** 2 + ((y / H - hd.c[1]) / hd.r[1]) ** 2 + ((z / H - hd.c[2]) / hd.r[2]) ** 2 < 1) set(j, 1, 2, sm(hd.y0 * H, hd.y1 * H, y));
      else if (part ? part[j] === 0 : ax > armX && y < shY + H * 0.05 && y > rig['hand' + sd][1] - H * 0.06) {
        // an arm: along the line from the shoulder to the hand
        const s0 = piv[7 + sd * 2], h = rig['hand' + sd], dx = h[0] - s0[0], dy = h[1] - s0[1], dz = h[2] - s0[2], L2 = dx * dx + dy * dy + dz * dz || 1;
        const t = ((x - s0[0]) * dx + (y - s0[1]) * dy + (z - s0[2]) * dz) / L2;
        const up = 7 + sd * 2, lo = 8 + sd * 2;
        if (t < 0.15) set(j, 1, up, sm(-0.05, 0.15, t) * sm(armX, armX * 1.25, ax));
        else set(j, up, lo, sm(0.42, 0.58, t));
      } else if (y > neckY - H * 0.03 && ax < tw * 1.3) set(j, 1, 2, sm(neckY - H * 0.03, neckY + H * 0.03, y));
      else if (y < hipY + H * 0.04) {
        // a leg: the thigh, blending into the pelvis at the hip and into the shin at the knee
        const th = 3 + sd * 2, sh = 4 + sd * 2;
        if (y > kneeY + H * 0.04) set(j, 0, th, 1 - sm(hipY - H * 0.04, hipY + H * 0.04, y));
        else set(j, th, sh, 1 - sm(kneeY - H * 0.04, kneeY + H * 0.04, y));
      } else set(j, 0, 1, sm(H * 0.54, H * 0.64, y));
    }
  },
  // Harlan's body: the biped's eleven bones, then the cloak (11, and its hem 12) and the feet (13, 14). The two bones
  // and the weight of every point come in the file (_BONE: b0, b1, weight 0-255, part)
  rigCloak(asset, def) {
    const rig = this.newRig(asset, 15), J = [[0, 0.987, 0], [0, 1.26, 0], [0, 1.701, 0], [0.15, 1.09, 0.02], [0.23, 0.685, -0.045], [-0.15, 1.09, 0.02], [-0.23, 0.685, -0.045],
      [0.32, 1.47, 0.07], [0.362, 1.075, 0.05], [-0.32, 1.47, 0.07], [-0.362, 1.075, 0.05], [0, 1.3, 0.17], [0, 0.72, 0.2], [0.245, 0.16, 0.095], [-0.245, 0.16, 0.095]];
    let j = 0;
    for (const pr of asset.prims) {
      const B = pr.bones, n = pr.vertices.length / 8;
      // (the picture tube, which has none, rides on the set)
      for (let i = 0; i < n; i++, j++) if (B) { rig.b0[j] = Math.round(B[i * 4]); rig.b1[j] = Math.round(B[i * 4 + 1]); rig.w[j] = B[i * 4 + 2] / 255; } else { rig.b0[j] = rig.b1[j] = 2; rig.w[j] = 0; }
      pr.bones = null;
    }
    rig.piv = J; rig.H = asset.max[1]; rig.tw = 0.2; rig.hand0 = [0.4, 0.5, -0.02]; rig.hand1 = [-0.38, 0.5, -0.02];
    rig.face = [0, 1.89, -0.167]; rig.faceW = 0.262; rig.faceH = 0.195;
    rig.ang = new Float32Array(45); rig.cloak = { t: -1, a: 0, va: 0, b: 0, vb: 0 };
    for (let b = 0; b < 15; b++) this.setBone(rig, b, b === 0 ? -1 : [0, 0, 1, 0, 3, 0, 5, 1, 7, 1, 9, 1, 11, 4, 6][b], 0, 0, 0);
  },
  // the cloak hangs from his shoulders whatever the rest of him does: straight down when he stoops, pushed out by a
  // leg that swings back, a beat behind every move; and his feet stay flat to the floor
  hang(rig) {
    const C = rig.cloak, a = rig.ang, T = Game.time, dt = T - C.t, lean = a[0] + a[3], back = Math.max(0, -Math.min(a[9], a[15])), kick = Math.max(0, -Math.min(a[9] + a[12], a[15] + a[18]) - 0.3);
    const wa = clamp(-lean * 0.85, -0.9, 1.1) - back * 0.6 - Math.min(0.5, kick * 0.12) + Math.sin(T * 0.8) * 0.012, wb = -kick * 0.3 - back * 0.25 + Math.sin(T * 1.1 + 1) * 0.02;
    if (C.t < 0 || dt > 0.4 || dt < 0) { C.a = wa; C.b = wb; C.va = C.vb = 0; }
    else if (dt > 0) for (let n = Math.ceil(dt / 0.02), h = dt / n, i = 0; i < n; i++) { C.va += ((wa - C.a) * 60 - C.va * 9) * h; C.a += C.va * h; C.vb += ((wb - C.a * 0.25 + wa * 0.25 - C.b) * 45 - C.vb * 6.5) * h; C.b += C.vb * h; }
    C.t = T;
    this.setBone(rig, 11, 1, C.a, 0, -a[5] * 0.7); this.setBone(rig, 12, 11, C.b, 0, 0);
    for (let sd = 0; sd < 2; sd++) this.setBone(rig, 13 + sd, 4 + sd * 2, clamp(-(a[0] + a[9 + sd * 6] + a[12 + sd * 6]), -0.6, 1.1), 0, 0);
  },
  // the bones' transforms: R = Ry(yaw) Rx(pitch) Rz(roll) about the bone's pivot, after its parent's
  setBone(rig, b, parent, pitch, yaw, roll, tx, ty, tz) {
    if (rig.ang) { rig.ang[b * 3] = pitch; rig.ang[b * 3 + 1] = yaw || 0; rig.ang[b * 3 + 2] = roll || 0; }
    const M = rig.mats, o = b * 12, pv = rig.piv ? rig.piv[b] : [0, rig.py, b === 1 ? rig.k1 : rig.k2];
    const cx = Math.cos(pitch), sx = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw), cz = Math.cos(roll), sz = Math.sin(roll);
    // Ry * Rx * Rz, column-major 3x3
    const r00 = cy * cz + sy * sx * sz, r10 = cx * sz, r20 = -sy * cz + cy * sx * sz;
    const r01 = -cy * sz + sy * sx * cz, r11 = cx * cz, r21 = sy * sz + cy * sx * cz;
    const r02 = sy * cx, r12 = -sx, r22 = cy * cx;
    // local: p' = R (p - pv) + pv + t
    const lt0 = pv[0] - (r00 * pv[0] + r01 * pv[1] + r02 * pv[2]) + (tx || 0);
    const lt1 = pv[1] - (r10 * pv[0] + r11 * pv[1] + r12 * pv[2]) + (ty || 0);
    const lt2 = pv[2] - (r20 * pv[0] + r21 * pv[1] + r22 * pv[2]) + (tz || 0);
    if (parent < 0) { M[o] = r00; M[o + 1] = r10; M[o + 2] = r20; M[o + 3] = r01; M[o + 4] = r11; M[o + 5] = r21; M[o + 6] = r02; M[o + 7] = r12; M[o + 8] = r22; M[o + 9] = lt0; M[o + 10] = lt1; M[o + 11] = lt2; return; }
    const P = parent * 12, a = (i, j) => M[P + j * 3 + i], loc = [r00, r10, r20, r01, r11, r21, r02, r12, r22];
    for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) M[o + c * 3 + r] = a(r, 0) * loc[c * 3] + a(r, 1) * loc[c * 3 + 1] + a(r, 2) * loc[c * 3 + 2];
    for (let r = 0; r < 3; r++) M[o + 9 + r] = a(r, 0) * lt0 + a(r, 1) * lt1 + a(r, 2) * lt2 + M[P + 9 + r];
  },
  // a point in the GLB's own space carried the way bake() carried the vertices
  xfPoint(asset, p) {
    const f = asset.xf, x = p[0] * f.yc + p[2] * f.ys, y = p[1], z = -p[0] * f.ys + p[2] * f.yc, o = [0, 0, 0];
    for (let k = 0; k < 3; k++) o[k] = (f.X[k] * x + f.Y[k] * y + f.Z[k] * z - f.off[k]) * f.s + f.sh[k];
    return o;
  },
  // a model baked from a rigged one (Clara): its own skeleton's two strongest bones per vertex, already mapped to
  // the biped's eleven (rigBiped's numbering), and its joints for the pivots (def.joints; then the two wrists)
  rigSkin(asset, def) {
    const rig = this.newRig(asset, 11);
    let j = 0;
    for (const pr of asset.prims) {
      const B = pr.bones, n = pr.vertices.length / 8;
      for (let i = 0; i < n; i++, j++) if (B) { rig.b0[j] = Math.round(B[i * 3]); rig.b1[j] = Math.round(B[i * 3 + 1]); rig.w[j] = B[i * 3 + 2]; }
      pr.bones = null;
    }
    rig.piv = def.joints.map(p => this.xfPoint(asset, p));
    for (let b = 0; b < 11; b++) this.setBone(rig, b, b === 0 ? -1 : b === 1 || b === 3 || b === 5 ? 0 : b === 2 || b === 7 || b === 9 ? 1 : b - 1, 0, 0, 0);
  },
  // Samuel: eleven bones read off the joints in his def. 0 the body, 1 the head (from the neck), 2 the tail, then
  // for each leg (front left, front right, back left, back right) its upper leg - the thigh and the shin as one
  // piece from the hip to the ankle cuff - and its scythe (from the ankle to the point). Each vertex goes to the
  // part it lies nearest, measured against how thick that part is (the body a fat capsule from the tail's root to
  // the neck, the head round the line up to the hat's tip, the legs and tail thin ones), and blends into its
  // parent across the joint
  rigHound(asset, def) {
    const rig = this.newRig(asset, 11), J = def.joints, X = p => this.xfPoint(asset, p), s = asset.xf.s;
    const body = X(J.body), neck = X(J.neck), top = X(J.top), tail = X(J.tail), tip = X(J.tailTip), legs = J.legs.map(L => L.map(X));
    rig.piv = [body, neck, tail];
    for (const L of legs) rig.piv.push(L[0], L[2]);
    const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    rig.legs = legs; rig.len = legs.map(L => [d3(L[0], L[2]), d3(L[2], L[3])]);
    rig.eyes = J.eyes.map(X); rig.nose = X(J.nose); rig.headYaw = def.headYaw || 0;
    // the distance from p to the segment a-b, and how far p lies along it past a
    let along = 0;
    const seg = (p, a, b) => {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz) || 1;
      const t = ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy + (p[2] - a[2]) * uz) / L; along = t;
      const c = Math.min(L, Math.max(0, t)) / L;
      return Math.hypot(p[0] - a[0] - ux * c, p[1] - a[1] - uy * c, p[2] - a[2] - uz * c);
    };
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const set = (j, a, b, w) => { rig.b0[j] = a; rig.b1[j] = b; rig.w[j] = w; };
    const p = [0, 0, 0];
    let j = 0;
    for (const pr of asset.prims) for (let i = 0; i < pr.vertices.length; i += 8, j++) {
      p[0] = pr.vertices[i]; p[1] = pr.vertices[i + 1]; p[2] = pr.vertices[i + 2];
      let best = seg(p, tail, neck) / (0.34 * s), kind = 0, leg = 0;
      const dh = seg(p, neck, top) / (0.42 * s); if (dh < best) { best = dh; kind = 1; }
      const dt = seg(p, tail, tip) / (0.16 * s); if (dt < best) { best = dt; kind = 2; }
      for (let k = 0; k < 4; k++) {
        const L = legs[k], d = Math.min(seg(p, L[0], L[1]), seg(p, L[1], L[2]), seg(p, L[2], L[3])) / (0.1 * s);
        if (d < best) { best = d; kind = 3; leg = k; }
      }
      if (kind === 0) set(j, 0, 0, 0);
      else if (kind === 1) { seg(p, neck, top); set(j, 0, 1, sm(-0.05 * s, 0.07 * s, along)); }
      else if (kind === 2) { seg(p, tail, tip); set(j, 0, 2, sm(-0.02 * s, 0.08 * s, along)); }
      else {
        const L = legs[leg], up = 3 + leg * 2;
        seg(p, L[0], L[1]);
        if (along < 0.1 * s) set(j, 0, up, sm(-0.03 * s, 0.08 * s, along));
        else { seg(p, L[2], L[3]); set(j, up, up + 1, sm(-0.03 * s, 0.03 * s, along)); }
      }
    }
    for (let b = 0; b < 11; b++) this.setBone(rig, b, b < 3 ? (b ? 0 : -1) : (b % 2 ? 0 : b - 1), 0, 0, 0);
  },
  // a baked vertex (vertices v at i) back in the GLB's own space: xfPoint undone
  unXf(asset, v, i, out) {
    const f = asset.xf, q0 = (v[i] - f.sh[0]) / f.s + f.off[0], q1 = (v[i + 1] - f.sh[1]) / f.s + f.off[1], q2 = (v[i + 2] - f.sh[2]) / f.s + f.off[2];
    const x = f.X[0] * q0 + f.X[1] * q1 + f.X[2] * q2, y = f.Y[0] * q0 + f.Y[1] * q1 + f.Y[2] * q2, z = f.Z[0] * q0 + f.Z[1] * q1 + f.Z[2] * q2;
    out[0] = x * f.yc - z * f.ys; out[1] = y; out[2] = x * f.ys + z * f.yc;
    return out;
  },
  // the toy pup: 0 the body, 1 the head (the ruff stays on the body), 2 the party hat, 3/4 the ears, 5/6 the
  // front legs, 7/8 the haunches, 9 the tail (pairs: the GLB's +x side first). Each vertex goes by where it lies
  // on the sitting pup (in the GLB's own space, where it is about 1.9 tall), blended across each joint
  rigPup(asset, def) {
    const rig = this.newRig(asset, 10), J = def.joints, X = p => this.xfPoint(asset, p);
    rig.piv = [J.body, J.neck, J.hat, J.ears[0], J.ears[1], J.legs[0], J.legs[1], J.hips[0], J.hips[1], J.tail].map(X);
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const set = (j, a, b, w) => { rig.b0[j] = a; rig.b1[j] = b; rig.w[j] = w; };
    const g = [0, 0, 0];
    let j = 0;
    for (const pr of asset.prims) for (let i = 0; i < pr.vertices.length; i += 8, j++) {
      this.unXf(asset, pr.vertices, i, g);
      const x = g[0], y = g[1], z = g[2], ax = Math.abs(x), sd = x > 0 ? 0 : 1;
      if (y > -0.34) {
        if (y > 0.36 && ax < 0.3) set(j, 1, 2, sm(0.36, 0.46, y));                     // the hat
        else if (ax > 0.4 && y < 0.33) set(j, 1, 3 + sd, sm(0.4, 0.46, ax));           // an ear
        else set(j, 0, 1, sm(-0.34, -0.26, y));                                         // the head, over the ruff
      } else if (x > 0.2 && z < -0.26 && y < -0.48) set(j, 0, 9, sm(-0.27, -0.34, z));  // the tail
      else if (ax < 0.26 && z > 0.08 && y < -0.46) set(j, 0, 5 + sd, sm(-0.46, -0.6, y)); // a front leg
      else if (ax >= 0.26 && y < -0.48) set(j, 0, 7 + sd, sm(0.26, 0.38, ax) * sm(-0.48, -0.64, y)); // a haunch (a wide blend: it bends without folding)
      else set(j, 0, 0, 0);
    }
    for (let b = 0; b < 10; b++) this.setBone(rig, b, b === 0 ? -1 : b >= 2 && b <= 4 ? 1 : 0, 0, 0, 0);
  },
  // Oliver's doll, standing with its arms out, 1.25 m, facing -z: 0 hips, 1 head, 2/3 its right arm (+x), 4/5 its left,
  // 6/7 right leg, 8/9 left leg, 10 chest
  rigDoll(asset) {
    const rig = this.newRig(asset, 11); rig.piv = [[0, 0.42, 0], [0, 0.73, 0], [0.115, 0.65, 0], [0.29, 0.65, 0], [-0.115, 0.65, 0], [-0.29, 0.65, 0], [0.07, 0.4, 0], [0.07, 0.24, 0], [-0.07, 0.4, 0], [-0.07, 0.24, 0], [0, 0.47, 0]];
    const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, set = (j, a, b, w) => { rig.b0[j] = a; rig.b1[j] = b; rig.w[j] = w; }; let j = 0;
    for (const pr of asset.prims) for (let i = 0; i < pr.vertices.length; i += 8, j++) {
      const x = pr.vertices[i], y = pr.vertices[i + 1], ax = Math.abs(x), s = x > 0 ? 0 : 1;
      if (ax > 0.1 && y > 0.52 && y < 0.77 && !(ax < 0.2 && y > 0.74)) { if (ax < 0.22) set(j, 10, 2 + s * 2, sm(0.1, 0.17, ax)); else set(j, 2 + s * 2, 3 + s * 2, sm(0.26, 0.33, ax)); }
      else if (y > 0.69) set(j, 10, 1, sm(0.69, 0.78, y));
      else if (y > 0.4) set(j, 0, 10, sm(0.41, 0.53, y));
      else if (y > 0.31) set(j, 0, 6 + s * 2, sm(0.41, 0.33, y));
      else set(j, 6 + s * 2, 7 + s * 2, sm(0.28, 0.2, y));
    }
    for (let b = 0; b < 11; b++) { rig.mats.fill(0, b * 12, b * 12 + 12); rig.mats[b * 12] = rig.mats[b * 12 + 4] = rig.mats[b * 12 + 8] = 1; }
  },
  // o: cp cy cr the chest (pitch back, turn, tilt), hp hy hr the head, tl tr / kl kr the thighs and knees, r l where its
  // hands are in the world (M: where the doll is); without them they hang
  poseDoll(A, o, M) {
    const g = A.rig, I = [1, 0, 0, 0, 1, 0, 0, 0, 1], w = this.dw || (this.dw = Array.from({ length: 6 }, () => V3.create())), [S, H, K, d, e, P] = w, R = this.dR || (this.dR = [new Float32Array(9), new Float32Array(9)]);
    this.setBone(g, 0, -1, 0, 0, 0); this.setBone(g, 10, 0, o.cp || 0, o.cy || 0, o.cr || 0); this.setBone(g, 1, 10, o.hp || 0, o.hy || 0, o.hr || 0);
    this.setBone(g, 6, 0, o.tr || 0, 0, -(o.sp || 0)); this.setBone(g, 7, 6, o.kr || 0, 0, 0); this.setBone(g, 8, 0, o.tl || 0, 0, o.sp || 0); this.setBone(g, 9, 8, o.kl || 0, 0, 0);
    for (const s of [1, -1]) {
      const b = s > 0 ? 2 : 4, t = s > 0 ? o.r : o.l; this.bonePoint(S, g, 10, g.piv[b]);
      if (t) { const x = t[0] - M[12], y = t[1] - M[13], z = t[2] - M[14]; V3.set(H, M[0] * x + M[1] * y + M[2] * z, M[4] * x + M[5] * y + M[6] * z, M[8] * x + M[9] * y + M[10] * z); } else this.bonePoint(H, g, 10, V3.set(d, s * 0.2, 0.3, -0.06));
      this.bonePoint(P, g, 10, V3.set(d, s * 0.7, 0.1, 0.55), true); Bones.knee(K, S, H, 0.175, 0.2, P);
      V3.set(e, s, 0, 0); V3.sub(d, K, S); V3.normalize(d, d); this.turnTo(R[0], e, d, I); this.boneRT(g, b, R[0], S);
      V3.sub(d, H, K); V3.normalize(d, d); this.turnTo(R[1], e, d, I); this.boneRT(g, b + 1, R[1], K);
    }
    this.skin(A);
  },
  // a bone's transform straight from its rotation R (3x3, column-major, in the rig's space) and where its pivot
  // ends up
  boneRT(rig, b, R, to) {
    const M = rig.mats, o = b * 12, pv = rig.piv[b];
    for (let k = 0; k < 9; k++) M[o + k] = R[k];
    for (let r = 0; r < 3; r++) M[o + 9 + r] = to[r] - (R[r] * pv[0] + R[3 + r] * pv[1] + R[6 + r] * pv[2]);
  },
  // where bone b's current transform carries rest point p (dir: a direction - no translation)
  bonePoint(out, rig, b, p, dir) {
    const M = rig.mats, o = b * 12, x = p[0], y = p[1], z = p[2];
    for (let r = 0; r < 3; r++) out[r] = M[o + r] * x + M[o + 3 + r] * y + M[o + 6 + r] * z + (dir ? 0 : M[o + 9 + r]);
    return out;
  },
  // out = (the shortest turn taking unit a onto unit b) * R0, all 3x3 column-major
  turnTo(out, a, b, R0) {
    const vx = a[1] * b[2] - a[2] * b[1], vy = a[2] * b[0] - a[0] * b[2], vz = a[0] * b[1] - a[1] * b[0], c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const k = c > -0.999 ? 1 / (1 + c) : 0;
    // I + [v]x + [v]x^2 k
    const T = [1 - (vy * vy + vz * vz) * k, vz + vx * vy * k, -vy + vx * vz * k,
      -vz + vx * vy * k, 1 - (vx * vx + vz * vz) * k, vx + vy * vz * k,
      vy + vx * vz * k, -vx + vy * vz * k, 1 - (vx * vx + vy * vy) * k];
    for (let c2 = 0; c2 < 3; c2++) for (let r = 0; r < 3; r++) out[c2 * 3 + r] = T[r] * R0[c2 * 3] + T[3 + r] * R0[c2 * 3 + 1] + T[6 + r] * R0[c2 * 3 + 2];
    return out;
  },
  // deform the vertices into the current pose and send them to the GPU
  skin(asset) {
    const rig = asset.rig, M = rig.mats, gl = Renderer.gl;
    if (rig.cloak) this.hang(rig);
    let j = 0;
    for (let pi = 0; pi < asset.prims.length; pi++) {
      const pr = asset.prims[pi], v = pr.vertices, rv = rig.rest[pi];
      for (let i = 0; i < v.length; i += 8, j++) {
        const w = rig.w[j], a = rig.b0[j] * 12, b = rig.b1[j] * 12, w0 = 1 - w;
        const x = rv[i], y = rv[i + 1], z = rv[i + 2], nx = rv[i + 3], ny = rv[i + 4], nz = rv[i + 5];
        for (let r = 0; r < 3; r++) {
          const pa = M[a + r] * x + M[a + 3 + r] * y + M[a + 6 + r] * z + M[a + 9 + r];
          const pb = M[b + r] * x + M[b + 3 + r] * y + M[b + 6 + r] * z + M[b + 9 + r];
          v[i + r] = pa * w0 + pb * w;
          v[i + 3 + r] = (M[a + r] * nx + M[a + 3 + r] * ny + M[a + 6 + r] * nz) * w0 + (M[b + r] * nx + M[b + 3 + r] * ny + M[b + 6 + r] * nz) * w;
        }
      }
      if (pr.gpu && gl) { gl.bindBuffer(gl.ARRAY_BUFFER, pr.gpu.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, v); }
    }
  },
  // copy k (1, 2, ...) of a rigged model with its own vertices, vertex buffer and bone matrices, so several can
  // stand in different poses in the same frame (the Belfry's pack of Scythe-Hounds: skin() writes the model's
  // one buffer, so without this every hound would take the last one's pose). The texture, the index buffer, the
  // rest pose and the weights are shared. k 0 is the model itself
  instance(name, k) {
    const A = this.get(name);
    if (!A || !A.rig || !k) return A;
    const L = A.inst || (A.inst = []), gl = Renderer.gl;
    let I = L[k];
    // (made again if the model's own buffers were made again, after a lost WebGL context)
    if (I && I.src === A.prims[0].gpu) return I;
    I = Object.assign({}, A, { inst: null, rig: Object.assign({}, A.rig, { mats: Float32Array.from(A.rig.mats) }) });
    // (each copy moves its own cloak)
    if (A.rig.cloak) { I.rig.ang = Float32Array.from(A.rig.ang); I.rig.cloak = { t: -1, a: 0, va: 0, b: 0, vb: 0 }; }
    I.prims = A.prims.map(pr => {
      const q = Object.assign({}, pr, { vertices: Float32Array.from(pr.vertices) });
      if (pr.gpu && gl) {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        const vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, q.vertices, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
        gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, pr.gpu.ibo);
        gl.bindVertexArray(null);
        q.gpu = { vao, vbo, ibo: pr.gpu.ibo, count: pr.gpu.count, type: pr.gpu.type };
      }
      return q;
    });
    I.src = A.prims[0].gpu;
    return (L[k] = I);
  },

  // ---------------------------------------------------------------- gloves
  // the glove for the right hand of this type (CONDUIT: by the element it holds), posed to this grip
  glove(id, curl) {
    if (!this.booted && !this.loading) return null;
    let name = null;
    for (const k in MODEL_DEFS) if (MODEL_DEFS[k].hand === id && !MODEL_DEFS[k].el) { name = k; break; }
    const A = name ? this.get(name) : null;
    if (!A || !A.rig) return A;
    const c = Math.max(0, Math.min(1, curl || 0)), key = c.toFixed(2);
    if (A.rig.key !== key) {
      A.rig.key = key;
      this.setBone(A.rig, 0, -1, 0, 0, 0);
      this.setBone(A.rig, 1, 0, c * 1.2, 0, 0);
      this.setBone(A.rig, 2, 1, c * 1.35, 0, 0);
      this.skin(A);
    }
    return A;
  },

  // ---------------------------------------------------------------- the level: colliders now, models later
  build(L) {
    this.places.length = 0;
    for (const [name, sector, x, y, z, yaw, box] of MODEL_PLACES) {
      const m = M4.create(), c = Math.cos(yaw), s = Math.sin(yaw);
      // Ry(yaw), column-major: the model's +z goes to (sin yaw, 0, cos yaw)
      m[0] = c; m[2] = -s; m[5] = 1; m[8] = s; m[10] = c; m[12] = x; m[13] = y; m[14] = z;
      const P = { name, sector, m, pos: V3.create(x, y, z) };
      if (box) Physics.addBox(x - box[0], y, z - box[2], x + box[0], y + box[1], z + box[2], LAYER.WORLD_STATIC, SURFACE.METAL, -1, false, sector);
      this.places.push(P);
    }
    // the Surgeon walks his rounds in the Ward (Ward keeps him away until you have the fuse)
    // and Harlan in the flesh, the television on his shoulders: only ever out when a scene walks him (Collapse)
    const H = this.makeCreature('wanderer', 0, [[30.5, -248.4]]); H.hold = true; H.gone = 1;
    this.creatures = [this.makeCreature('surgeon', 0, WARD.route), H];
  },
  makeCreature(name, sector, route) {
    const [x, z] = route[0];
    return { name, sector, route, wp: 1, pos: V3.create(x, 0, z), yaw: 0, mode: 'PATROL', t: 0, ph: 0, speed: 0, head: 0, headP: 0,
      look: 0, watched: 0, gone: 0, sndT: 2, twitch: 0, lunge: 0, path: new Float32Array(400), pathLen: 0, pathIdx: 0, repath: 0, goal: V3.create(x, 0, z) };
  },
  reset() {
    for (const C of this.creatures) {
      const [x, z] = C.route[0];
      V3.set(C.pos, x, 0, z); C.wp = 1; C.mode = 'PATROL'; C.t = 0; C.gone = C.hold ? 1 : 0; C.watched = 0; C.lunge = 0; C.pathLen = 0; C.puppet = null;
      C.eyes = 0; C.lock = 0; C.lift = 0; C.eat = 0;
    }
  },

  // ---------------------------------------------------------------- the creatures
  update(dt) {
    if (!Game.isGameplay()) return;
    for (const C of this.creatures) if (Streaming.visible[C.sector] && this.get(C.name)) this.updateCreature(C, dt);
  },
  // walk along the nav grid toward (tx, tz); returns the distance left
  walk(C, tx, tz, sp, dt) {
    C.repath -= dt;
    if (C.repath <= 0 || !C.pathLen) { C.repath = 0.6; C.pathLen = NavGrid.findPath(C.pos[0], C.pos[2], tx, tz, C.path, 200); C.pathIdx = Math.min(1, C.pathLen - 1); }
    let gx = tx, gz = tz;
    if (C.pathLen > 1 && Math.hypot(tx - C.pos[0], tz - C.pos[2]) > 1.5) {
      while (C.pathIdx < C.pathLen - 1 && Math.hypot(C.path[C.pathIdx * 2] - C.pos[0], C.path[C.pathIdx * 2 + 1] - C.pos[2]) < 0.6) C.pathIdx++;
      gx = C.path[C.pathIdx * 2]; gz = C.path[C.pathIdx * 2 + 1];
    }
    const dx = gx - C.pos[0], dz = gz - C.pos[2], d = Math.hypot(dx, dz);
    if (d > 0.05) {
      const st = Math.min(d, sp * dt); C.pos[0] += dx / d * st; C.pos[2] += dz / d * st;
      C.yaw += wrapAngle(Math.atan2(-dx, -dz) - C.yaw) * Math.min(1, dt * 4);
      C.speed = damp(C.speed, sp, 5, dt);
    } else C.speed = damp(C.speed, 0, 6, dt);
    return Math.hypot(tx - C.pos[0], tz - C.pos[2]);
  },
  // is the player looking at it (and can see it)?
  seen(C) {
    const e = Player.eyePos, f = Renderer.camFwd;
    V3.set(this.tmp, C.pos[0], C.pos[1] + 1.6, C.pos[2]);
    const dx = this.tmp[0] - e[0], dy = this.tmp[1] - e[1], dz = this.tmp[2] - e[2], l = Math.hypot(dx, dy, dz) || 1;
    if ((dx * f[0] + dy * f[1] + dz * f[2]) / l < 0.82 || l > 30) return false;
    return Physics.clearLine(e, this.tmp);
  },
  updateCreature(C, dt) {
    const b = Player.body.pos, dP = Math.hypot(b[0] - C.pos[0], b[2] - C.pos[2]);
    // a scene moving him by hand (Collapse: the Doctor wheeling your gurney)
    if (C.puppet) { C.puppet(C, dt); return; }
    if (C.hold) { C.gone = 1; return; }
    C.t += dt; C.sndT -= dt; C.twitch = Math.max(0, C.twitch - dt);
    if (C.gone > 0) { C.gone -= dt; if (C.gone <= 0) { const [x, z] = C.route[(C.wp + 2) % C.route.length]; V3.set(C.pos, x, 0, z); C.mode = 'PATROL'; } return; }
    const seen = this.seen(C);
    C.watched = seen ? C.watched + dt : Math.max(0, C.watched - dt * 0.5);
    const toYaw = Math.atan2(-(b[0] - C.pos[0]), -(b[2] - C.pos[2]));
    const headTo = (k) => { C.head = damp(C.head, Math.max(-1.1, Math.min(1.1, wrapAngle(toYaw - C.yaw))), k, dt); };
    if (C.name === 'surgeon') {
      // THE SURGEON: eight feet of him, stooped, the porcelain face cocked. He walks his rounds with a thud and
      // a drag; when he sees you (or you him) he stops dead and watches, his ventilator wheezing; then he comes
      // for you - slowly while you keep your eyes on him, quicker the moment you look away. Break his line of
      // sight long enough, or hide, and he loses you and goes back to his round. If he reaches you he takes
      // hold of you (Ward.caught plays it out). Without a catch (god mode) he lunges and skitters off.
      if (C.sndT <= 0) { C.sndT = (C.mode === 'STALK' ? 1.8 : 3) + gameRng() * 3; C.breath = 1; sfx('surgeonWheeze', V3.set(this.tmp, C.pos[0], 2.1, C.pos[2])); }
      C.breath = Math.max(0, (C.breath || 0) - dt * 0.55);
      // can he see you? (from his head, a clear line, not hidden in a locker)
      V3.set(this.tmp, C.pos[0], 2.0, C.pos[2]);
      const sees = !Player.hidden && dP < 22 && Physics.clearLine(this.tmp, Player.eyePos);
      const limp = () => {
        // the limp: the dragged half of the stride takes longer than the long one
        const dph = dt * C.speed * 2.4 * (Math.sin(C.ph) > 0 ? 1.3 : 0.72);
        C.ph += dph;
        if (Math.sin(C.ph) * Math.sin(C.ph - dph) < 0) sfx('surgeonStep', C.pos);
      };
      const grab = () => {
        C.yaw = toYaw; C.t = 0;
        if (typeof Ward !== 'undefined' && Ward.caught(C)) { C.mode = 'CATCH'; return; }
        C.mode = 'LUNGE'; C.lunge = 0; sfx('surgeonShing', C.pos);
      };
      switch (C.mode) {
        case 'PATROL': {
          const [tx, tz] = C.route[C.wp];
          if (this.walk(C, tx, tz, 1.05, dt) < 0.8) C.wp = (C.wp + 1) % C.route.length;
          limp();
          headTo(1.5); C.head *= dP < 16 ? 1 : 0.2;
          if ((seen && dP < 18) || (sees && dP < 9)) { C.mode = 'WATCH'; C.t = 0; sfx('surgeonShing', V3.set(this.tmp, C.pos[0], 1.4, C.pos[2])); C.twitch = 0.4; }
          break;
        }
        case 'WATCH':
          C.speed = damp(C.speed, 0, 6, dt); headTo(8);
          C.yaw += wrapAngle(toYaw - C.yaw) * Math.min(1, dt * 0.8);
          if (gameRng() < dt * 0.8) C.twitch = 0.25;
          if (dP < 1.9 && !Player.hidden) grab();
          else if (!sees && C.t > 2.5) { C.mode = 'PATROL'; C.t = 0; }
          else if (C.t > 1.8) { C.mode = 'STALK'; C.t = 0; C.lost = 0; sfx('surgeonShing', V3.set(this.tmp, C.pos[0], 1.4, C.pos[2])); if (typeof Ward !== 'undefined') Ward.hunted(); }
          break;
        case 'STALK': {
          // slow while you watch him, quick when you don't
          C.lost = sees ? 0 : (C.lost || 0) + dt;
          this.walk(C, b[0], b[2], seen ? 1.2 : 2.5, dt);
          limp(); headTo(8);
          if (dP < 1.6 && !Player.hidden) grab();
          else if (Player.hidden || C.lost > 4) { C.mode = 'PATROL'; C.t = 0; C.wp = (C.wp + 1) % C.route.length; sfx('surgeonSkitter', C.pos); }
          else if (C.t > 28) { C.mode = 'FLEE'; C.t = 0; C.wp = (C.wp + 3) % C.route.length; sfx('surgeonSkitter', C.pos); }
          break;
        }
        case 'CATCH':
          // Ward.caught plays it out (his eyes, the line, the lift, the bite); he just holds still and turns to you
          C.speed = 0; headTo(10);
          break;
        case 'LUNGE':
          C.lunge = Math.min(1, C.t / 0.25); C.speed = 0; headTo(10);
          if (C.t > 0.9) { C.mode = 'FLEE'; C.t = 0; C.lunge = 0; C.wp = (C.wp + 3) % C.route.length; sfx('surgeonSkitter', C.pos); }
          break;
        case 'GLIMPSE':
          // standing in a doorway, watching you (Ward sets this up); look at him and he is down on all fours and gone
          C.speed = 0; headTo(6); C.yaw += wrapAngle(toYaw - C.yaw) * Math.min(1, dt * 2);
          C.watched2 = seen ? (C.watched2 || 0) + dt : 0;
          if (C.watched2 > 0.6 || C.t > 7) { C.mode = 'FLEE'; C.t = 0; C.twitch = 0.4; C.wp = 3; sfx('surgeonSkitter', C.pos); C.glimpsed = true; }
          break;
        case 'FLEE': {
          // down on all fours, skittering away to the far end of his round, then he is gone a while
          const [tx, tz] = C.route[C.wp];
          C.ph += dt * 9;
          if (this.walk(C, tx, tz, 6.5, dt) < 1 || C.t > 5) { C.gone = C.glimpsed && typeof Ward !== 'undefined' && !Ward.flags.fuse ? 1 : 18 + gameRng() * 10; C.glimpsed = false; }
          break;
        }
      }
      // his optic sensors: dark on his rounds and when he runs; when he is on to you they light and hunt about,
      // then snap onto you and stay there while he can see you (lose him and they go back to hunting)
      if (C.mode !== 'CATCH') {
        const on = C.mode === 'WATCH' || C.mode === 'STALK' || C.mode === 'GLIMPSE' || C.mode === 'LUNGE';
        C.eyes = damp(C.eyes || 0, on ? 0.75 : 0, on ? 5 : 1.5, dt);
        const lockOn = on && sees && !(C.mode === 'WATCH' && C.t < 0.8);
        const was = C.lock || 0;
        C.lock = lockOn ? Math.min(1, was + dt * 16) : Math.max(0, was - dt * 2.5);
        if (lockOn && was < 0.05 && C.eyes > 0.2 && dP < 16) sfx('surgeonLock', V3.set(this.tmp, C.pos[0], 2.2, C.pos[2]));
        if (C.mode === 'WATCH' && C.t - dt < 0.05 && C.t >= 0.05) sfx('surgeonOptic', V3.set(this.tmp, C.pos[0], 2.2, C.pos[2]));
      }
    }
  },
  // THE SURGEON's own way of moving: a thud and a drag - his right leg takes a long stride and the left one is
  // dragged after it on its toe, the hip dropping on that side; his right hand held up in front of his chest
  // the way a surgeon holds a scrubbed hand, the left hanging with its blades trailing; watching you, both hands
  // come up and go still but for the fingers' twitch, and his head cocks in sharp little jerks, like a bird
  // listening, and holds there. His chest heaves with each wheeze of the ventilator. Running he goes down on
  // all fours; lunging, both arms shoot out
  poseSurgeon(C, A) {
    if (C.mode === 'CATCH') { this.poseSurgeonCatch(C, A); return; }
    const rig = A.rig, t = Game.time, ph = C.ph, H = rig.H, flee = C.mode === 'FLEE', watch = C.mode === 'WATCH' || C.mode === 'GLIMPSE';
    const mv = Math.min(1, C.speed / 1.05), lunge = C.lunge, br = C.breath || 0;
    const tw = C.twitch > 0 ? Math.sin(t * 60) * 0.25 : 0, sw = Math.sin(ph), long = sw > 0 ? 1 : 0;
    // the hip drops on the dragging side while that leg trails
    const hipRoll = flee ? 0 : (long ? -0.075 : 0.05) * mv;
    const bob = flee ? 0 : (Math.abs(Math.cos(ph)) * 0.035 - (long ? 0 : 0.022)) * H * mv;
    this.setBone(rig, 0, -1, flee ? -0.9 : 0, sw * 0.06 * mv, hipRoll, 0, bob - (flee ? H * 0.22 : 0), 0);
    // the chest: the stoop, lifting with each breath of the ventilator, rolled against the limp
    const inhale = br > 0 ? Math.sin(Math.min(1, (1 - br) * 2.2) * Math.PI) * 0.07 : 0;
    this.setBone(rig, 1, 0, -0.36 - lunge * 0.25 + inhale + Math.sin(t * 1.1) * 0.012 + (flee ? -0.4 : 0), -sw * 0.08 * mv, -hipRoll * 0.7);
    // the head: snapped to a new cock every second or so and held (quicker while he watches you)
    const per = watch ? 0.85 : 1.7, u = t / per + (C.seed || 0), k = Math.floor(u), f = (u - k) * per;
    const rnd = n => { const x = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
    const sn = Math.min(1, f / 0.08), cock = (rnd(k - 1) + (rnd(k) - rnd(k - 1)) * sn) * (watch ? 0.55 : 0.3);
    this.setBone(rig, 2, 1, 0.25 + tw * 0.4 + (watch ? rnd(k + 7) * 0.12 * sn : 0), C.head + (watch ? 0 : cock * 0.4), 0.32 + cock + tw);
    // the legs: a long stride on the right (5/6), a short drag on the left (3/4) - its knee hardly bends
    const legA = flee ? 0.9 : 0.42;
    for (let sd = 0; sd < 2; sd++) {
      const s = sd ? -1 : 1, drag = !flee && sd === 0;
      const swing = sw * s * legA * mv * (flee ? 1 : drag ? 0.55 : 1.15);
      const knee = -Math.max(0, -Math.sin(ph + (sd ? Math.PI : 0) + 0.6)) * (drag ? 0.28 : 1.05) * mv - (drag ? 0.12 * mv : 0);
      this.setBone(rig, 3 + sd * 2, 0, swing + (flee ? 0.9 : 0) + (drag ? -0.08 * mv : 0), 0, 0);
      this.setBone(rig, 4 + sd * 2, 3 + sd * 2, knee - (flee ? 1.2 : 0), 0, 0);
    }
    // the arms (7/8 left, 9/10 right): up in front of him, or out for the lunge, or down to run on
    for (let sd = 0; sd < 2; sd++) {
      const s = sd ? -1 : 1;
      // how far this hand is held up: the right always (more when he watches), the left only while he watches
      const up = flee || lunge > 0.05 ? 0 : sd === 1 ? 1 : watch ? 1 : 0;
      const fid = up ? (Math.sin(t * 23 + sd * 2) * Math.max(0, Math.sin(t * 1.7 + sd)) ** 4) * 0.06 : 0;
      const hang = -sw * s * 0.3 * mv * (1 - up);
      const upper = hang + up * (watch ? 0.5 : 0.38) + lunge * 1.35 + (flee ? 1.4 : 0) + Math.sin(t * 0.9 + sd) * 0.03;
      const fore = 0.25 + (1 - up) * mv * 0.15 + up * (watch ? 1.65 : 1.5) + lunge * 0.35 + fid;
      this.setBone(rig, 7 + sd * 2, 1, upper, 0, s * (0.04 + lunge * 0.3 - up * 0.16));
      this.setBone(rig, 8 + sd * 2, 7 + sd * 2, fore, 0, 0);
    }
    this.skin(A);
  },
  // HOLDING YOU: his right hand has you by the collar, up at his face; he leans in, chest heaving with the
  // ventilator, his head cocking in slow, curious jerks - until his eyes light (C.lock): then it snaps round and
  // holds dead still on you. C.lift: both hands take you up over his face, his head tipping back to watch you
  // go; C.eat: he straightens and his head lunges up at you, mouth first.
  poseSurgeonCatch(C, A) {
    const rig = A.rig, t = Game.time, br = C.breath || 0, lock = C.lock || 0, lift = C.lift || 0, eat = C.eat || 0;
    const inhale = br > 0 ? Math.sin(Math.min(1, (1 - br) * 2.2) * Math.PI) * 0.06 : 0;
    this.setBone(rig, 0, -1, 0, 0, 0, 0, 0, 0);
    const chest = -0.5 + inhale * (1 - lift) + lift * 0.28 - eat * 0.12;
    this.setBone(rig, 1, 0, chest, 0, 0);
    // the head: a new cock every 0.7 s, snapped to and held; once locked on, square to you and still
    const u = t / 0.7, k = Math.floor(u), f = (u - k) * 0.7, sn = Math.min(1, f / 0.07);
    const rnd = n => { const x = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
    const cock = (rnd(k - 1) + (rnd(k) - rnd(k - 1)) * sn) * 0.5 * (1 - lock);
    const look = -chest + 0.05 + lift * 0.62 + eat * 0.35 + Math.sin(t * 9) * 0.015 * (1 - lock);
    this.setBone(rig, 2, 1, look, C.head * (1 - lock), (0.32 + cock) * (1 - lock * 0.7));
    for (let sd = 0; sd < 2; sd++) { this.setBone(rig, 3 + sd * 2, 0, 0, 0, 0); this.setBone(rig, 4 + sd * 2, 3 + sd * 2, 0, 0, 0); }
    // right hand (9/10): out in front at your collar, then up high with you
    this.setBone(rig, 9, 1, 1.3 + lift * 1.15 - eat * 0.25, 0, -0.22 - lift * 0.1);
    this.setBone(rig, 10, 9, 0.5 - lift * 0.25 + Math.sin(t * 19) * 0.02, 0, 0);
    // left hand (7/8, the blades): hanging, twitching - then up under you too
    const tw = Math.sin(t * 23) * Math.max(0, Math.sin(t * 1.3)) ** 4 * 0.08;
    this.setBone(rig, 7, 1, 0.35 + lift * 1.85 - eat * 0.2, 0, 0.1 + lift * 0.18);
    this.setBone(rig, 8, 7, 0.5 + tw + lift * 0.3, 0, 0);
    this.skin(A);
  },
  // the creature's pose this frame, then its skin
  pose(C, A) {
    if (C.name === 'surgeon' && A.rig.H) { this.poseSurgeon(C, A); return; }
    // (a scene poses him itself)
    if (C.act) { C.act(A.rig, (b, q, x, y, z, u) => this.setBone(A.rig, b, q, x, y, z, 0, u || 0, 0)); this.skin(A); return; }
    const rig = A.rig, t = Game.time, ph = C.ph, mv = Math.min(1, C.speed / 1.4), sur = C.name === 'surgeon';
    const flee = sur && C.mode === 'FLEE', tw = C.twitch > 0 ? Math.sin(t * 60) * 0.25 : 0;
    const sw = Math.sin(ph), cw = Math.cos(ph), breathe = Math.sin(t * 1.3) * 0.02;
    const H = rig.H;
    // the pelvis: the stride's bob; low and pitched forward on all fours when he runs
    const bob = Math.abs(cw) * 0.03 * H * mv;
    this.setBone(rig, 0, -1, flee ? -0.9 : 0, sw * 0.08 * mv, 0, 0, bob - (flee ? H * 0.22 : 0), 0);
    // the chest: his stoop, the breathing, the counter-twist against the stride
    const stoop = sur ? -0.32 - C.lunge * 0.25 : -0.08;
    this.setBone(rig, 1, 0, stoop + breathe + (flee ? -0.4 : 0), -sw * 0.12 * mv, 0);
    // the head: turned to you, cocked (the surgeon), the screen tilting (the wanderer)
    this.setBone(rig, 2, 1, (sur ? 0.25 : 0.05) + tw * 0.4, C.head, sur ? 0.35 + tw : Math.sin(t * 0.7) * 0.12);
    // the legs
    const legA = flee ? 0.9 : 0.42;
    for (let sd = 0; sd < 2; sd++) {
      const s = sd ? -1 : 1, swing = sw * s * legA * mv;
      this.setBone(rig, 3 + sd * 2, 0, swing + (flee ? 0.9 : 0), 0, 0);
      this.setBone(rig, 4 + sd * 2, 3 + sd * 2, -Math.max(0, -Math.sin(ph * 1 + (sd ? Math.PI : 0) + 0.6)) * 0.9 * mv - (flee ? 1.2 : 0), 0, 0);
    }
    // the arms: hanging, swinging against the legs; out and forward when he lunges; reaching down when he runs
    for (let sd = 0; sd < 2; sd++) {
      const s = sd ? -1 : 1, swing = -sw * s * 0.35 * mv;
      const reach = C.lunge * 1.3 + (flee ? 1.4 : 0);
      this.setBone(rig, 7 + sd * 2, 1, swing + reach + Math.sin(t * 0.9 + sd) * 0.03, 0, s * (0.04 + C.lunge * 0.3));
      this.setBone(rig, 8 + sd * 2, 7 + sd * 2, 0.25 + mv * 0.2 + C.lunge * 0.4 + (sur ? Math.sin(t * 3.1 + sd) * 0.05 : 0), 0, 0);
    }
    this.skin(A);
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    for (const P of this.places) {
      if (!vis[P.sector]) continue;
      const A = this.get(P.name);
      if (A) AssetQueue.push(A, P.m, true);
    }
    for (const C of this.creatures) {
      if (C.gone > 0 || !vis[C.sector]) continue;
      const A = this.get(C.name);
      if (!A || V3.dist(C.pos, Player.body.pos) > 45) continue;
      this.pose(C, A);
      const m = this.m, c = Math.cos(C.yaw), s = Math.sin(C.yaw);
      // Ry(yaw); the model already faces -z, so its forward is (-sin yaw, 0, -cos yaw) like the rest of the cast
      m[0] = c; m[1] = 0; m[2] = -s; m[3] = 0; m[4] = 0; m[5] = 1; m[6] = 0; m[7] = 0; m[8] = s; m[9] = 0; m[10] = c; m[11] = 0; m[12] = C.pos[0]; m[13] = C.pos[1]; m[14] = C.pos[2]; m[15] = 1;
      if (C.name === 'wanderer') this.screenOn(A);
      AssetQueue.push(A, m, true);
      if (C.name === 'surgeon' && V3.dist(C.pos, Renderer.camPos) < 16) this.surgeonEyes(C, A);
    }
  },
  // a point on the Surgeon's head (p: in the model's rest space, SURGEON_FACE) where his posed head carries it,
  // in the world
  surgeonAt(C, p, out) {
    const A = this.get(C.name);
    if (!A || !A.rig) return V3.set(out, C.pos[0], 2.1, C.pos[2]);
    this.bonePoint(out, A.rig, 2, p);
    const c = Math.cos(C.yaw), s = Math.sin(C.yaw), x = out[0], z = out[2];
    // Ry(yaw), as submit places him
    out[0] = c * x + s * z + C.pos[0]; out[1] += C.pos[1]; out[2] = -s * x + c * z + C.pos[2];
    return out;
  },
  // the middle of a creature's face in the world: the Surgeon's eyes, the glass of Harlan's television
  faceAt(C, out) {
    const A = this.get(C.name);
    if (C.name === 'surgeon' || !A || !A.rig || !A.rig.face) return this.surgeonAt(C, SURGEON_FACE.eyes[0], out);
    return this.surgeonAt(C, A.rig.face, out);
  },
  // his optic sensors: the clusters in his eye sockets (SURGEON_FACE.sensors). C.eyes 0..1 how hot the red lenses
  // burn (dead dark glass at 0); C.lock 0..1: at 0 every lens jerks about on its own, hunting, at 1 they have
  // all snapped round onto you
  surgeonEyes(C, A) {
    const F = SURGEON_FACE, k = C.eyes || 0, lock = C.lock || 0, R = RenderQueue, t = Game.time;
    const w = this.eyeW || (this.eyeW = { p: V3.create(), f: V3.create(), u: V3.create(), r: V3.create(), a: V3.create(), c: V3.create(), q: V3.create(), b: V3.create() });
    const rig = A.rig, cy = Math.cos(C.yaw), sy = Math.sin(C.yaw);
    const hash = n => { const x = Math.sin(n * 91.345 + 7.13) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
    // where each sensor sits in its dish (in the dish's own plane, a hair proud of it), worked out once
    if (!F.pts) {
      F.pts = [];
      for (let si = 0; si < 2; si++) {
        const c = F.eyes[si], n = F.norm[si], t1 = V3.normalize(V3.create(), V3.cross(V3.create(), n, [0, 1, 0])), t2 = V3.cross(V3.create(), t1, n);
        for (const [dx, dy, r] of F.sensors[si]) F.pts.push({ si, r, p: [0, 1, 2].map(k => c[k] + (dx * t1[k] + dy * t2[k]) * 1.1 + n[k] * 0.002) });
      }
    }
    // each dish's facing in the world this frame
    const fw = w.fw || (w.fw = [V3.create(), V3.create()]);
    for (let si = 0; si < 2; si++) { this.bonePoint(w.q, rig, 2, F.norm[si], true); V3.set(fw[si], cy * w.q[0] + sy * w.q[2], w.q[1], -sy * w.q[0] + cy * w.q[2]); V3.normalize(fw[si], fw[si]); }
    let i = 0;
    for (const P of F.pts) {
      i++;
      const r = P.r;
      this.surgeonAt(C, P.p, w.p);
      V3.copy(w.f, fw[P.si]); V3.set(w.u, 0, 1, 0); V3.cross(w.r, w.f, w.u); V3.normalize(w.r, w.r); V3.cross(w.u, w.r, w.f);
      // hunting: a new heading every so often, snapped to in a few hundredths of a second (each lens its own)
      const rate = 3.5 + (i % 5) * 1.3, u = t * rate + i * 3.7, kk = Math.floor(u), sn = Math.min(1, (u - kk) / 0.12);
      const ay = (hash(kk * 2 + i) * (1 - sn) + hash((kk + 1) * 2 + i) * sn) * 0.8 * (1 - lock), ap = (hash(kk * 2 + i + 50) * (1 - sn) + hash((kk + 1) * 2 + i + 50) * sn) * 0.6 * (1 - lock);
      V3.copy(w.a, w.f); V3.addScaled(w.a, w.a, w.r, Math.tan(ay)); V3.addScaled(w.a, w.a, w.u, Math.tan(ap)); V3.normalize(w.a, w.a);
      // locked: straight at your eyes
      if (lock > 0) { V3.sub(w.c, Renderer.camPos, w.p); V3.normalize(w.c, w.c); V3.lerp(w.a, w.a, w.c, lock); V3.normalize(w.a, w.a); }
      // the barrel: black metal, set back into the socket, a bezel ring round its mouth
      V3.addScaled(w.b, w.p, w.a, -r * 1.2); V3.addScaled(w.c, w.p, w.a, r * 0.3);
      const hs = R.seg('cyl', MAT.steel, w.b, w.c, r * 1.32, false);
      if (hs) { hs.tint[0] = hs.tint[1] = hs.tint[2] = 0.13; }
      const bz = R.push('torus', MAT.steel, false);
      if (bz) { ringMatrix(bz.model, w.c, w.a, r * 1.3); bz.tint[0] = bz.tint[1] = bz.tint[2] = 0.22; }
      // the lens: red glass, burning when he is on
      V3.addScaled(w.q, w.p, w.a, r * 0.2);
      const ln = R.trs('sphere', MAT.screen, w.q[0], w.q[1], w.q[2], 0, 0, 0, r, r, r, false);
      if (ln) { ln.tint[0] = 0.16 + 0.84 * k; ln.tint[1] = ln.tint[2] = 0.02 + 0.02 * k; ln.emis[0] = 3.6 * k; ln.emis[1] = 0.12 * k; ln.emis[2] = 0.05 * k; }
      // the pupil: a black dot in the middle of the lens
      V3.addScaled(w.q, w.q, w.a, r * 0.8);
      const pr = r * 0.4, pu = R.trs('sphereLow', MAT.rubber, w.q[0], w.q[1], w.q[2], 0, 0, 0, pr, pr, pr, false);
      if (pu) { pu.tint[0] = pu.tint[1] = pu.tint[2] = 0.02; }
    }
  },
  // Harlan's face on the television his body wears: the head bone carries the screen's centre, across, up and
  // out; the picture is the same one his hanging screens show (Cast.screen)
  harlanFace(C, rig, world) {
    const S = typeof Cast !== 'undefined' ? Cast.screen : null;
    if (!S || !S.ready || !rig.face) return null;
    const M = rig.mats, o = 2 * 12, f = rig.face, w = this.fw || (this.fw = { p: V3.create(), r: V3.create(), u: V3.create(), n: V3.create(), q: V3.create(), m: M4.create() });
    const mp = (out, x, y, z, pt) => {
      // through the head bone (pt: a point, else a direction), then the body's placement
      const bx = M[o] * x + M[o + 3] * y + M[o + 6] * z + (pt ? M[o + 9] : 0), by = M[o + 1] * x + M[o + 4] * y + M[o + 7] * z + (pt ? M[o + 10] : 0), bz = M[o + 2] * x + M[o + 5] * y + M[o + 8] * z + (pt ? M[o + 11] : 0);
      out[0] = world[0] * bx + world[4] * by + world[8] * bz + (pt ? world[12] : 0);
      out[1] = world[1] * bx + world[5] * by + world[9] * bz + (pt ? world[13] : 0);
      out[2] = world[2] * bx + world[6] * by + world[10] * bz + (pt ? world[14] : 0);
      return out;
    };
    mp(w.p, f[0], f[1], f[2], true); mp(w.r, 1, 0, 0, false); mp(w.u, 0, 1, 0, false); mp(w.n, 0, 0, -1, false);
    // the picture faces -z in its own space: laid on (-across, up, -out), a hair in front of the glass
    V3.addScaled(w.p, w.p, w.n, 0.006); V3.scale(w.q, w.n, -1);
    const rr = V3.scale(this.tmp2, w.r, -1);
    basisMatrix(w.m, w.p, rr, w.u, w.q, rig.faceW, rig.faceH, 1);
    const it = AssetQueue.push(S, w.m, false);
    // the picture rolls and fizzes harder while you are looking at him
    if (it) { const k = 0.85 + Math.abs(Math.sin(Game.time * 23)) * (C.watched > 0 ? 0.35 : 0.1); it.tint[0] = it.tint[1] = it.tint[2] = k; }
    return it;
  },
  // a wall-mounted puzzle piece: model `name` at its full size and shape (never squashed), its back on the wall
  // at p (facing n), lifted dy; k its brightness. depth(name): how far its front stands out from its back
  depth(name) { const A = this.get(name); return A ? A.size[2] : 0; },
  wall(name, p, n, dy, k, er, eg, eb) {
    const A = this.get(name);
    if (!A) return null;
    const m = this.m, Y = [0, 1, 0], X = V3.cross(this.tmp2, Y, n); V3.normalize(X, X);
    V3.set(this.tmp, p[0], p[1] + (dy || 0), p[2]);
    basisMatrix(m, this.tmp, X, Y, n, 1, 1, 1);
    const it = AssetQueue.push(A, m, true);
    if (it) { it.tint[0] = it.tint[1] = it.tint[2] = k === undefined ? 1 : k; it.emis[0] = er || 0; it.emis[1] = eg || 0; it.emis[2] = eb || 0; }
    return it;
  },
  // the fuse box beside a fuse-locked socket: your dial panel (camera_cart) standing against the wall at p facing
  // n, 0.75 m tall, its proportions kept (scaled evenly, never squashed); it warms amber once the fuse is in
  fuseBox(p, n, has, t) {
    const A = this.get('camera_cart');
    if (!A) return false;
    const sc = 0.75 / A.size[1], m = this.m, Y = [0, 1, 0], X = V3.cross(this.tmp2, Y, n); V3.normalize(X, X);
    // (the model is anchored on the ground at its middle: half its depth out from the wall)
    const d = A.size[2] * 0.5 * sc + 0.01;
    V3.set(this.tmp, p[0] + n[0] * d, p[1] - 0.42, p[2] + n[2] * d);
    basisMatrix(m, this.tmp, X, Y, n, sc, sc, sc);
    const it = AssetQueue.push(A, m, true);
    if (it) {
      it.tint[0] = it.tint[1] = it.tint[2] = has ? 1.05 : 0.85;
      if (has) { const k = 0.8 + 0.2 * Math.sin(t * 4); it.emis[0] = 0.06 * k; it.emis[1] = 0.03 * k; }
    }
    return true;
  },
  // a fuse lying loose: the power cell, turning slowly, its window glowing
  // Harlan's computer: your Gaze model on the main-office desk (top at y 0.86), facing you. x, z is where his
  // face goes; the model sits off-centre so its CRT, not the keyboard, lines up there. Returns the picture's
  // frame [cx, cy, cz, w, h] for Cast to lay Harlan's face on (the glass rectangle found on the model, a few mm
  // off it; before that is found, measured off the model by hand), or null
  computer(x, z) {
    const A = this.get('gaze');
    if (!A) return null;
    const H = A.def.h, m = this.m, ox = 0.11 * H;
    M4.identity(m); m[12] = x + ox; m[13] = 0.86; m[14] = z;
    AssetQueue.push(A, m, true);
    const f = this.frame, B = A.screenBox;
    if (B) { f[0] = m[12] + (B[0] + B[1]) / 2; f[1] = 0.86 + (B[2] + B[3]) / 2; f[2] = z + B[4] + 0.005; f[3] = (B[1] - B[0]) * 1.04; f[4] = (B[3] - B[2]) * 1.04; }
    else { f[0] = x; f[1] = 0.86 + 0.68 * H; f[2] = z + 0.012 * H + 0.004; f[3] = 0.52 * H; f[4] = 0.4 * H; }
    return f;
  },
  // a cell seated in a powered socket at p (facing n): the BATTERY (yellow and black) in the green socket, the
  // blue POWER CELL in the blue one. Its base sunk 40 % into the hole, the rest standing out of the wall, its
  // label facing up; it hums with a slow glow
  seated(name, p, n, glow, out) {
    const A = this.get(name);
    if (!A) return false;
    const m = this.m, U = [0, 1, 0], X = V3.cross(this.tmp2, U, n); V3.normalize(X, X); V3.scale(X, X, -1);
    const H = A.def.h, sink = H * 0.4 - (out || 0);
    V3.set(this.tmp, p[0] - n[0] * sink, p[1] - H * 0.0, p[2] - n[2] * sink);
    basisMatrix(m, this.tmp, X, n, U, 1, 1, 1);
    const it = AssetQueue.push(A, m, true);
    if (it) { const g = glow || 0; it.emis[0] = name === 'battery' ? 0.2 * g : 0.02 * g; it.emis[1] = name === 'battery' ? 0.17 * g : 0.16 * g; it.emis[2] = name === 'battery' ? 0.02 * g : 0.22 * g; }
    return true;
  },
  // a power pole (a relay post the blue cable wraps round): your lamp post, standing on the floor at (x, z), POLE_H
  // tall, its pole thickened by POLE_W. Its globe is the light: g is its glow (0 dark .. 1 full), col its colour
  pole(x, z, yaw, g, col, out) {
    const A = this.get('lamppost');
    if (!A) return null;
    const k = POLE_H / A.def.h, w = k * POLE_W, m = this.m, c = Math.cos(yaw) * w, s = Math.sin(yaw) * w;
    m[0] = c; m[1] = 0; m[2] = -s; m[3] = 0; m[4] = 0; m[5] = k; m[6] = 0; m[7] = 0; m[8] = s; m[9] = 0; m[10] = c; m[11] = 0; m[12] = x; m[13] = 0; m[14] = z; m[15] = 1;
    const it = AssetQueue.push(A, m, true);
    // (one material: the glow lifts the whole post a touch, the globe gets the rest below)
    if (it) { it.emis[0] = col[0] * g * 0.04; it.emis[1] = col[1] * g * 0.04; it.emis[2] = col[2] * g * 0.04; }
    // the globe lit from inside: a glowing ball just inside the model's glass
    const gy = POLE_H * 0.915, gr = POLE_H * 0.052 * POLE_W;
    const b = RenderQueue.trs('sphere', MAT.screen, x, gy, z, 0, 0, 0, gr, gr, gr, false);
    if (b) { b.emis[0] = col[0] * g * 2.4; b.emis[1] = col[1] * g * 2.4; b.emis[2] = col[2] * g * 2.4; b.tint[0] = b.tint[1] = b.tint[2] = 0.12 + g * 0.88; }   // unlit: a dead dark globe
    return out ? V3.set(out, x, gy, z) : true;
  },
  // a model standing on the floor at pos, turned to yaw (the POWER CELL waiting to be picked up)
  standing(name, pos, yaw, glow) {
    const A = this.get(name);
    if (!A) return false;
    const m = this.m, c = Math.cos(yaw), s = Math.sin(yaw);
    m[0] = c; m[1] = 0; m[2] = -s; m[3] = 0; m[4] = 0; m[5] = 1; m[6] = 0; m[7] = 0; m[8] = s; m[9] = 0; m[10] = c; m[11] = 0; m[12] = pos[0]; m[13] = pos[1]; m[14] = pos[2]; m[15] = 1;
    const it = AssetQueue.push(A, m, true);
    if (it) { it.emis[0] = 0.02 * glow; it.emis[1] = 0.16 * glow; it.emis[2] = 0.22 * glow; }
    return true;
  },
  // the hand scanner housing (Level receptacles that read a hand): your blue or red scanner model on the wall
  // at p facing n; k is its brightness, deny flashes it red, ok tints it green
  // F: a see-through symbol in the model's own hand bay (the scan sweep, the red X, the green smiley), or null to
  // leave the model just as it is; G: the sign plate over the display window up top
  scanner(col, p, n, k, deny, ok, F, G) {
    const A = this.get(col === 'red' ? 'scanner_device' : 'scanner_blue');
    if (!A) return false;
    const m = this.m, Y = [0, 1, 0], X = V3.cross(this.tmp2, Y, n); V3.normalize(X, X);
    basisMatrix(m, p, X, Y, n, 1, 1, 1);
    const it = AssetQueue.push(A, m, true);
    if (it) {
      // the housing keeps its own colours now: the face does the talking (only a faint flush of red or green)
      it.tint[0] = k * (deny ? 1.15 : ok ? 0.92 : 1); it.tint[1] = k * (deny ? 0.8 : ok ? 1.08 : 1); it.tint[2] = k * (deny ? 0.8 : ok ? 0.92 : 1);
      if (deny) it.emis[0] = 0.12; else if (ok) it.emis[1] = 0.08;
    }
    if (F) {
      // inside the hand bay (measured off the models: 72% of the width, 42% of the height, centred 4% below the
      // middle)
      // (the X and the smiley fill the bay edge to edge like a lit screen; the sweep sits over the model's hand)
      // (52% of the depth: in front of the raised hand relief in the bay, which tops out near 49%, and well behind
      // the bay's rim at 90%, so the screen covers the relief and the rim frames it)
      const w = F.full ? A.size[0] * 0.73 : A.size[0] * 0.56, h = F.full ? A.size[1] * 0.43 : w, d = A.size[2] * 0.52;
      V3.set(this.tmp, p[0] + n[0] * d, p[1] - A.size[1] * 0.041, p[2] + n[2] * d);
      const NX = V3.scale(this.tmp3 || (this.tmp3 = V3.create()), X, -1), NZ = V3.scale(this.tmp4 || (this.tmp4 = V3.create()), n, -1);
      basisMatrix(m, this.tmp, NX, Y, NZ, w, h, 1);
      const q = AssetQueue.push(F, m, false);
      if (q) { q.tint[0] = q.tint[1] = q.tint[2] = 1.1; q.tint[3] = 0.05; }
    }
    if (G) {
      // the sign plate up top: on the red housing it sits right over the painted SCANNING, so that only shows
      // (and moves) while a hand is being read
      // (both housings have the word painted into the recessed display window up top: measured off the models,
      // the window is 77% of the width and 14% of the height, centred 39% up; the red one paints it on the panel
      // sunk to 82% of the depth, the blue one on the glass in front, at 94%)
      const sw = A.size[0] * 0.77, sh = A.size[1] * 0.138, d = A.size[2] * (col === 'red' ? 0.836 : 0.955);
      V3.set(this.tmp, p[0] + n[0] * d, p[1] + A.size[1] * 0.388, p[2] + n[2] * d);
      const NX = V3.scale(this.tmp3 || (this.tmp3 = V3.create()), X, -1), NZ = V3.scale(this.tmp4 || (this.tmp4 = V3.create()), n, -1);
      basisMatrix(m, this.tmp, NX, Y, NZ, sw, sh, 1);
      const q = AssetQueue.push(G, m, false);
      if (q) { q.tint[0] = q.tint[1] = q.tint[2] = 1; q.tint[3] = 0.05; }
    }
    return true;
  }
};

// the Surgeon and the Screen Wanderer: wheeze, thud-and-drag, the scalpel's shing, skittering; TV static
Object.assign(SFX, {
  surgeonWheeze(t, pos) {
    const out = Audio.dest(pos, 'sfx', 3, 0.9);
    // a ventilator: a filtered breath in, a click, a longer breath out
    Audio.noise(t, 0.9, 0.12, 900, 'bandpass', out, 3);
    Audio.noise(t + 0.95, 0.04, 0.1, 3000, 'bandpass', out, 8);
    Audio.noise(t + 1.0, 1.3, 0.1, 600, 'bandpass', out, 2);
    Audio.tone(t + 1.0, 'sawtooth', 70, 55, 1.2, 0.03, out, 0.3);
  },
  surgeonStep(t, pos) {
    const out = Audio.dest(pos, 'sfx', 3, 1.1);
    Audio.tone(t, 'sine', 70, 38, 0.25, 0.4, out); Audio.noise(t, 0.08, 0.18, 400, 'lowpass', out);
    // the other foot drags behind
    Audio.noise(t + 0.12, 0.45, 0.06, 1800, 'bandpass', out, 1.5);
  },
  surgeonShing(t, pos) {
    const out = Audio.dest(pos, 'sfx', 3, 0.8);
    Audio.ring(t, [Audio.vary(3800), Audio.vary(5600), Audio.vary(7900)], 0.7, 0.05, out);
    Audio.noise(t, 0.18, 0.09, 6500, 'highpass', out);
  },
  // his optic sensors coming on: relay clicks, then a thin electric whine climbing as the lenses heat
  surgeonOptic(t, pos) {
    const out = Audio.dest(pos, 'sfx', 3, 0.8);
    for (let i = 0; i < 4; i++) Audio.noise(t + i * 0.07 + Math.random() * 0.03, 0.012, 0.14, 2600, 'bandpass', out, 6);
    Audio.tone(t + 0.05, 'sawtooth', 160, 1500, 0.55, 0.05, out, 0.08);
    Audio.tone(t + 0.05, 'sine', 3200, 4100, 0.6, 0.02, out, 0.2);
    Audio.tone(t + 0.3, 'square', 60, 60, 0.35, 0.025, out, 0.02);
    // the lenses hunting: a chatter of tiny servos, each jerk its own little whine
    for (let i = 0; i < 14; i++) {
      const s = t + 0.35 + i * 0.065 + Math.random() * 0.04, f = Audio.vary(1400 + Math.random() * 1600);
      Audio.tone(s, 'square', f, f * (Math.random() < 0.5 ? 1.4 : 0.7), 0.04, 0.012, out, 0.004);
      Audio.noise(s, 0.008, 0.06, 4200, 'bandpass', out, 8);
    }
  },
  // every lens snaps onto you at once: one hard mechanical clack, the servos' whine cut dead, a low hum after
  surgeonLock(t, pos) {
    const out = Audio.dest(pos, 'sfx', 3, 0.8);
    Audio.noise(t, 0.02, 0.5, 3000, 'bandpass', out, 3);
    Audio.noise(t + 0.004, 0.05, 0.3, 900, 'bandpass', out, 2);
    Audio.tone(t, 'square', 2400, 600, 0.05, 0.05, out, 0.002);
    Audio.tone(t + 0.02, 'sine', 55, 52, 0.9, 0.08, out, 0.05);
    Audio.tone(t + 0.02, 'sawtooth', 110, 108, 0.7, 0.018, out, 0.08);
  },
  // the bite: a wet snap of the jaw, crunching, a heavy thud
  surgeonBite(t, pos) {
    const out = Audio.dest(pos, 'sfx', 2, 0.6);
    Audio.tone(t, 'sine', 120, 38, 0.35, 0.5, out, 0.005);
    Audio.noise(t, 0.09, 0.45, 1800, 'bandpass', out, 1.5);
    for (let i = 0; i < 6; i++) Audio.noise(t + 0.04 + i * 0.045 + Math.random() * 0.02, 0.025, 0.3, Audio.vary(3500), 'highpass', out);
    Audio.noise(t + 0.06, 0.5, 0.2, 420, 'bandpass', out, 4);
  },
  surgeonSkitter(t, pos) {
    const out = Audio.dest(pos, 'sfx', 3, 0.9);
    for (let k = 0; k < 14; k++) Audio.noise(t + k * 0.055 + gameRng() * 0.02, 0.03, 0.16, 2500 + gameRng() * 2000, 'bandpass', out, 4);
    Audio.tone(t, 'sawtooth', 220, 120, 0.4, 0.04, out);
  },
  wandererStatic(t, pos) {
    const out = Audio.dest(pos, 'sfx', 2.5, 1);
    Audio.noise(t, 0.6, 0.07, 4200, 'bandpass', out, 0.6);
    Audio.tone(t, 'sine', 15700, 15700, 0.6, 0.006, out);
    Audio.tone(t + 0.2, 'square', 60, 60, 0.2, 0.02, out);
  },
  // the NEGATION's pulse: a deep thump, a falling electric whine, every relay in the room clicking off
  negationPulse(t, pos) {
    const out = Audio.dest(pos, 'sfx', 5, 0.5);
    Audio.tone(t, 'sine', 120, 30, 0.8, 0.6, out);
    Audio.tone(t, 'sawtooth', 2400, 60, 0.9, 0.08, out);
    Audio.noise(t, 0.5, 0.25, 900, 'lowpass', out);
    for (let k = 0; k < 6; k++) Audio.noise(t + 0.15 + k * 0.07, 0.02, 0.12, 3500, 'bandpass', out, 6);
  },
  wandererShuffle(t, pos) {
    const out = Audio.dest(pos, 'sfx', 2.5, 1.2);
    Audio.noise(t, 0.5, 0.06, 1200, 'bandpass', out, 1.2); Audio.noise(t + 0.55, 0.4, 0.05, 1000, 'bandpass', out, 1.2);
  }
});
