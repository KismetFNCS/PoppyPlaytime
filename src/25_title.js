// =====================================================================================
// TITLE SCENE: the Posie Playwright seen from the road at dusk - a real 3D set (sector 11),
// shown behind the factory title page before the chapter select.
//   Long warehouse blocks with sawtooth roofs, striped chimneys, a domed entrance hall with a round
//   window and arched doors, rows of porthole windows, a cracked road with a dashed line, and a glowing
//   amber-to-rose sky with drifting chimney smoke.
//   Sky colours (emissive bands): a golden sunset, gold #f2b84a fading up to amber #e2a03e, orange #d6784a and rose #962e46
//   Card stage lights: blue #2a5fd0, pink #d04aa8, violet #8a3ad0, gold #c8a050, red #c0242a
//   Floodlights #ffd27a. Emblem: a red P for Posie (#c8242c) on a cream (#efe3c4) badge with a gold rim, lit from below
// =====================================================================================
const TITLE_SECTOR = 11;
// golden hour: warm haze #e0a84a, a bright honey sky light #c79a52 and a warm ground bounce #6a4a28
const TITLE_ATMOS = { fogColor: '#e0a84a', fogDensity: 0.0012, ambientSky: '#c79a52', ambientGround: '#6a4a28', ambientIntensity: 1.7 };
const TITLE_CAM = { pos: V3.create(0, 1.7, 118), yaw: 0, pitch: 0.16 };
const CARD_ACTOR_X = [-12, -6, 0, 6, 12];
const CARD_LEAN = 0.25;   // + tilts a model forward toward the camera (-z)

// the factory palette (tints on the clean white PLASTIC material): butter-yellow paint, cream trim, red brick,
// terracotta roofs, mint copper domes, dark glass; the bunting in red, mint and cream
const TITLE_COLORS = {
  wall: [1.32, 1.02, 0.5], trim: [1.08, 1.0, 0.84], brick: [0.66, 0.2, 0.13], roof: [0.56, 0.2, 0.13],
  dome: [0.4, 0.82, 0.66], glass: [0.55, 0.6, 0.7], red: [1.3, 0.36, 0.28], mint: [0.55, 1.15, 0.9], cream: [1.25, 1.15, 0.9]
};
// smokestacks: brick ones built into the meshes [x, z, height, radius, banded], and coloured ones drawn with
// tints [x, z, radius, height, colour]
const TITLE_STACKS_STATIC = [[0, 34, 38, 3.2, 1], [-30, 30, 26, 1.6, 0], [-46, 32, 22, 1.4, 1], [-20, 28, 20, 1.2, 0], [28, 30, 28, 1.7, 1], [44, 32, 21, 1.3, 0], [56, 28, 24, 1.5, 0]];
const TITLE_STACKS_COLOR = [[-58, 24, 1.7, 20, [0.55, 1.3, 1.0]], [-42, 20, 1.3, 18, [1.6, 0.75, 0.62]], [-24, 22, 1.5, 24, [1.25, 1.18, 0.9]], [-14, 26, 1.2, 17, [0.55, 0.85, 1.3]],
  [18, 22, 1.8, 26, [0.55, 0.85, 1.35]], [32, 24, 1.4, 20, [1.6, 0.7, 0.6]], [46, 22, 1.5, 21, [0.6, 1.3, 1.0]], [60, 26, 1.6, 23, [1.3, 1.2, 0.75]]];
// title-only mesh pieces for the builder (material -1: each merged mesh is drawn with its own tint)
const _tq = { m: M4.create() };
const TitleMesh = {
  // a flat disc (or a slice of one, a0..a1) facing +z
  disc(B, cx, cy, z, r, seg, a0, a1) {
    a0 = a0 || 0; if (a1 === undefined) a1 = Math.PI * 2;
    const c = B.vert(cx, cy, z, 0, 0, 1, -1), ring = B.vertCount();
    for (let i = 0; i <= seg; i++) { const a = a0 + (a1 - a0) * i / seg; B.vert(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z, 0, 0, 1, -1); }
    for (let i = 0; i < seg; i++) B.tri(c, ring + i, ring + i + 1);
  },
  // a ring (torus) around the z axis: a window frame on a wall facing +z
  ringZ(B, cx, cy, z, R, r, segU, segV) {
    const base = B.vertCount();
    for (let j = 0; j <= segV; j++) {
      const v = j / segV * Math.PI * 2, cv = Math.cos(v), sv = Math.sin(v);
      for (let i = 0; i <= segU; i++) { const u = i / segU * Math.PI * 2, cu = Math.cos(u), su = Math.sin(u); B.vert(cx + (R + r * cv) * cu, cy + (R + r * cv) * su, z + r * sv, cv * cu, cv * su, sv, -1); }
    }
    for (let j = 0; j < segV; j++) for (let i = 0; i < segU; i++) { const a = base + j * (segU + 1) + i, b = a + segU + 1; B.tri(a, a + 1, b); B.tri(a + 1, b + 1, b); }
  },
  // one sawtooth roof tooth: a right-angled prism rising from (x0, y0) to (x1, y1), running from z0 to z1
  wedge(B, x0, x1, y0, y1, z0, z1) {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
    B.quad([x0, y0, z1], [x1, y1, z1], [x1, y1, z0], [x0, y0, z0], -dy / l, dx / l, 0, -1);
    B.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, -1);
    B.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x1, y1, z1], 0, 0, 1, -1);
    B.quad([x0, y0, z0], [x1, y1, z0], [x1, y0, z0], [x1, y0, z0], 0, 0, -1, -1);
  },
  // the top half of an ellipsoid (a dome) sitting on y = cy
  dome(B, cx, cy, cz, r, h, segU, segV) {
    const base = B.vertCount();
    for (let j = 0; j <= segV; j++) {
      const phi = j / segV * Math.PI / 2;
      for (let i = 0; i <= segU; i++) {
        const th = i / segU * Math.PI * 2, nx = Math.sin(phi) * Math.cos(th), ny = Math.cos(phi), nz = Math.sin(phi) * Math.sin(th);
        const gx = nx / r, gy = ny / h, gz = nz / r, L = Math.hypot(gx, gy, gz) || 1;
        B.vert(cx + nx * r, cy + ny * h, cz + nz * r, gx / L, gy / L, gz / L, -1);
      }
    }
    for (let j = 0; j < segV; j++) for (let i = 0; i < segU; i++) { const a = base + j * (segU + 1) + i, b = a + segU + 1; B.tri(a, a + 1, b); B.tri(a + 1, b + 1, b); }
  },
  // a box from point a to point b, w wide along the side vector s (a unit vector square to a->b) and h deep
  segBox(B, a, b, s, w, h) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz) || 1e-6;
    const nx = (uy * s[2] - uz * s[1]) / L, ny = (uz * s[0] - ux * s[2]) / L, nz = (ux * s[1] - uy * s[0]) / L, m = _tq.m;
    m[0] = s[0] * w; m[1] = s[1] * w; m[2] = s[2] * w; m[3] = 0;
    m[4] = nx * h; m[5] = ny * h; m[6] = nz * h; m[7] = 0;
    m[8] = ux; m[9] = uy; m[10] = uz; m[11] = 0;
    m[12] = (a[0] + b[0]) / 2; m[13] = (a[1] + b[1]) / 2; m[14] = (a[2] + b[2]) / 2; m[15] = 1;
    B.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, -1, m);
  }
};

const TitleScene = {
  chimneys: [], smokeAcc: 0, tmp: V3.create(), tmp2: V3.create(),

  build(L) {
    const S = TITLE_SECTOR;
    L.sector(S, 'POSIE PLAYWRIGHT', -70, 20, 70, 140, 40);
    const B = L.builders[S], g = (x0, y0, z0, x1, y1, z1, m) => L.geom(S, x0, y0, z0, x1, y1, z1, m);
    // ground and the road leading to the gates (the dashes sit a clear 2 cm proud of the asphalt so they
    // never flicker against it far down the road)
    g(-70, -0.5, 20, 70, 0, 140, MAT.concrete);
    g(-4, 0, 60, 4, 0.02, 140, MAT.rubber);
    for (let z = 64; z < 140; z += 5) g(-0.12, 0.02, z, 0.12, 0.04, z + 2.4, MAT.hazard);
    for (const x of [-4.2, 4.0]) g(x, 0, 60, x + 0.2, 0.15, 140, MAT.concrete);
    // the factory itself (walls, trim, brick, roofs, glass, dome) is built once as tinted meshes on clean
    // plastic in buildMeshes() and drawn in submit(); only the smokestack tops are noted here for the smoke
    for (const [x, z, h] of TITLE_STACKS_STATIC) this.chimneys.push([x, h + 0.8, z]);
    // fences and lamp posts by the road
    for (let z = 64; z < 136; z += 8) for (const x of [-6, 6]) { g(x - 0.06, 0, z - 0.06, x + 0.06, 4.2, z + 0.06, MAT.steel); g(x - 0.4, 4.1, z - 0.1, x + 0.4, 4.25, z + 0.1, MAT.steel); }
    for (const x of [-6, 6]) L.light(S, x, 4.0, 96, LIGHTING.hazardColor, 3.5, 14, 0, 'bulb', 0.3);
    // the chapter-card gallery: five small stages behind the title camera, one per chapter
    g(-16, 0, 141, 16, 9, 141.5, MAT.rubber);
    for (const x of CARD_ACTOR_X) { g(x - 0.9, 0, 134.8, x + 0.9, 0.35, 136.4, MAT.steel); g(x - 1.6, 0.35, 140.6, x + 1.6, 6, 141, MAT.canvas); }
    // each stage gets its own dim, dusty backdrop behind the toy
    CARD_ACTOR_X.forEach((x, i) => {
      // pipes up both sides and a run across the top on every stage
      for (const sx of [-1.35, 1.35]) B.cylinder(x + sx, 139.8, 0.35, 6, 0.1, 10, MAT.rustIron);
      g(x - 1.6, 4.3, 139.6, x + 1.6, 4.5, 139.9, MAT.steel);
      if (i === 0) {   // a toy-shop shelf of building blocks
        for (const y of [1.2, 2.2, 3.2]) { g(x - 1.2, y, 139.6, x + 1.2, y + 0.06, 140.6, MAT.wood); for (let k = 0; k < 5; k++) g(x - 1.05 + k * 0.48, y + 0.06, 140.0, x - 0.8 + k * 0.48, y + 0.31, 140.3, k % 2 ? MAT.paint : MAT.handTeal); }
      } else if (i === 1) {   // heavy stage curtains in folds
        for (let k = 0; k < 6; k++) { const cx = k < 3 ? x - 1.25 + k * 0.17 : x + 0.9 + (k - 3) * 0.17; g(cx, 0.35, 139.9 - (k % 2) * 0.08, cx + 0.16, 5.8, 140.3, MAT.clothWine); }
        g(x - 1.6, 5.3, 139.5, x + 1.6, 5.8, 140.3, MAT.clothWine);
      } else if (i === 2) {   // a big wall vent with slats and a grille
        g(x - 0.9, 1.4, 140.4, x + 0.9, 3.6, 140.6, MAT.rubber);
        for (let k = 0; k < 9; k++) g(x - 0.9, 1.45 + k * 0.24, 140.25, x + 0.9, 1.52 + k * 0.24, 140.45, MAT.grating);
      } else if (i === 3) {   // a bakery wall: ovens and a rack of loaves
        for (const ox of [-0.75, 0.75]) { g(x + ox - 0.55, 0.35, 139.7, x + ox + 0.55, 1.8, 140.6, MAT.steel); g(x + ox - 0.4, 0.6, 139.65, x + ox + 0.4, 1.4, 139.72, MAT.rubber); }
        g(x - 1.2, 2.6, 139.8, x + 1.2, 2.66, 140.6, MAT.wood);
        for (let k = 0; k < 6; k++) g(x - 1.05 + k * 0.38, 2.66, 140.0, x - 0.8 + k * 0.38, 2.84, 140.4, MAT.porcelain);
      } else {   // a workshop: a girder and hanging chains
        g(x - 1.6, 3.6, 139.7, x + 1.6, 3.9, 140.1, MAT.rustIron);
        for (const cx of [-0.9, -0.3, 0.5, 1.0]) g(x + cx - 0.02, 1.6 + Math.abs(cx), 139.85, x + cx + 0.02, 3.6, 139.9, MAT.steel);
      }
      // a dim coloured work light over each backdrop, matching the card's mood
      const hues = ['#2a5fd0', '#d04aa8', '#8a3ad0', '#c8a050', '#c0242a'];
      L.light(S, x, 4.0, 139.0, hues[i], 4, 6, 0.15, 'bulb', 0.4);
    });
    // low golden sun from behind the camera, washing the whole facade so every detail reads
    L.light(S, -34, 24, 92, '#ffd27a', 34, 48, 0, 'none', 0);
    L.light(S, 0, 26, 96, '#ffd27a', 40, 48, 0, 'none', 0);
    L.light(S, 34, 24, 92, '#ffd27a', 34, 48, 0, 'none', 0);
    // floodlights along the forecourt washing the facades evenly (inverse-square lights from 40 m away barely
    // reach the walls, which left them a flat, muddy ochre)
    for (const x of [-52, -37, -22, 22, 37, 52]) L.light(S, x, 6.5, 69, '#ffd27a', 52, 24, 0, 'none', 0);
    L.light(S, 0, 4.5, 68.5, '#ffd27a', 34, 18, 0, 'none', 0);
    // the dusk light on the facade
    L.light(S, 0, 16, 74, '#f2b84a', 28, 48, 0, 'none', 0);
    L.light(S, 0, 8, 66, '#f2b84a', 10, 14, 0, 'none', 0);   // floodlight up onto the M emblem
    L.light(S, -26, 10, 66, '#e2a03e', 14, 34, 0, 'none', 0); L.light(S, 26, 10, 66, '#e2a03e', 14, 34, 0, 'none', 0);
    L.light(S, -46, 10, 64, '#d6784a', 12, 30, 0, 'none', 0);
    L.light(S, 46, 10, 64, '#962e46', 12, 30, 0, 'none', 0);
  },

  // camera, lights and smoke while the title page is showing
  update(dt, t) {
    const C = TITLE_CAM;
    V3.set(this.tmp, C.pos[0] + Math.sin(t * 0.13) * 0.6, C.pos[1] + Math.sin(t * 0.21) * 0.08, C.pos[2] - Math.min(6, t * 0.4));
    Game.applyCamera(this.tmp, C.yaw + Math.sin(t * 0.11) * 0.015, C.pitch, 0);
    Streaming.visible.fill(0); Streaming.visible[TITLE_SECTOR] = 1;
    Lights.threatLevel = 0;
    // a clean picture for the postcard view: no chroma smear, colour fringe or heavy grain on the title
    Renderer.post.clean = 1;
    Lights.update(dt, t, Streaming.visible);
    this.smokeAcc += dt * 14;
    while (this.smokeAcc > 1) {
      this.smokeAcc -= 1;
      const c = this.chimneys[(gameRng() * this.chimneys.length) | 0];
      const p = Particles.spawn(PKIND.STEAM, c[0] + (gameRng() - 0.5), c[1], c[2] + (gameRng() - 0.5));
      if (p) { V3.set(p.vel, 0.8 + gameRng() * 0.6, 1.6 + gameRng(), 0); p.size = 1.4; p.grow = 2.4; p.max = 5; p.alpha = 0.3; V3.set(p.color, 0.3, 0.22, 0.22); }
    }
    Particles.update(dt, this.tmp);
  },
  // one painted golden-hour sky (a smooth gradient with soft clouds and the sun's glow), drawn as a single
  // glowing backdrop far behind the factory
  skyCanvas() {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
    const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgb(214,128,40)'); g.addColorStop(0.35, 'rgb(240,176,52)'); g.addColorStop(0.7, 'rgb(255,214,90)'); g.addColorStop(1, 'rgb(255,236,150)');
    c.fillStyle = g; c.fillRect(0, 0, 512, 256);
    // the sun's glow low behind the stacks
    const sg = c.createRadialGradient(290, 205, 4, 290, 205, 170);
    sg.addColorStop(0, 'rgba(255,250,215,0.95)'); sg.addColorStop(0.25, 'rgba(255,236,160,0.5)'); sg.addColorStop(1, 'rgba(255,220,120,0)');
    c.fillStyle = sg; c.fillRect(0, 0, 512, 256);
    // soft, smoky clouds drifting across the upper sky
    let r = 7;
    const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    for (let i = 0; i < 70; i++) {
      const x = rnd() * 560 - 24, y = rnd() * 120 + 6, rad = 18 + rnd() * 46;
      const cg = c.createRadialGradient(x, y, 2, x, y, rad);
      const a = 0.12 + rnd() * 0.12;
      cg.addColorStop(0, 'rgba(190,104,40,' + a + ')'); cg.addColorStop(1, 'rgba(190,104,40,0)');
      c.fillStyle = cg; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 1600; i++) { c.fillStyle = 'rgba(120,70,20,' + (rnd() * 0.05) + ')'; c.fillRect(rnd() * 512, rnd() * 256, 2, 1); }
    return cv;
  },
  // the factory as a handful of merged meshes (material -1, so each draws in one call with its own tint on
  // the clean PLASTIC material). Built once; kept in PRIM so a lost WebGL context re-uploads them.
  buildMeshes() {
    const TM = TitleMesh, mk = () => makeMeshBuilder();
    const W = mk(), T = mk(), K = mk(), F = mk(), G = mk(), GL = mk(), D = mk(), BR = mk(), BM = mk(), BC = mk();
    // ---- the two long warehouse wings: painted walls, a brick plinth, cream pilasters and cornice, round
    // portholes below and tall sash windows above, and a sawtooth roof with glazed north lights
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? -62 : 12, x1 = side < 0 ? -12 : 62, fz = 56;
      W.box(x0, 0, 40.5, x1, 9, fz);
      K.box(x0 - 0.06, 0, fz - 0.15, x1 + 0.06, 1.5, fz + 0.22);
      T.box(x0 - 0.08, 1.5, fz - 0.1, x1 + 0.08, 1.68, fz + 0.3);
      T.box(x0, 2.95, fz - 0.05, x1, 3.1, fz + 0.16);
      K.box(x0, 8.0, fz - 0.05, x1, 8.45, fz + 0.12);
      T.box(x0 - 0.12, 8.45, fz - 0.25, x1 + 0.12, 8.75, fz + 0.4);
      T.box(x0 - 0.2, 8.75, fz - 0.4, x1 + 0.2, 9.05, fz + 0.5);
      // pilasters from the hall outward every 6.4 m, and one at the far corner
      const pil = [];
      for (let k = 0; ; k++) { const px = side * (12.3 + k * 6.4); if (Math.abs(px) > 61.2) break; pil.push(px); }
      pil.push(side * 61.7);
      for (const px of pil) T.box(px - 0.32, 1.68, fz - 0.05, px + 0.32, 8.0, fz + 0.24);
      let lit = side > 0 ? 1 : 0;
      for (let i = 0; i + 1 < pil.length; i++) {
        const a = pil[i], b = pil[i + 1], w = Math.abs(b - a), n = Math.max(1, Math.round(w / 3.2));
        for (let k = 0; k < n; k++) {
          const cx = a + (b - a) * (k + 0.5) / n;
          // round porthole: cream ring, dark glass
          TM.ringZ(T, cx, 4.15, fz + 0.12, 0.62, 0.1, 20, 6);
          TM.disc(G, cx, 4.15, fz + 0.08, 0.6, 20);
          // tall window with a sill, a frame and a glazing cross; every third pane has the lights on inside
          T.box(cx - 0.8, 6.12, fz - 0.05, cx + 0.8, 6.26, fz + 0.3);
          T.box(cx - 0.72, 6.26, fz - 0.05, cx - 0.6, 7.88, fz + 0.16);
          T.box(cx + 0.6, 6.26, fz - 0.05, cx + 0.72, 7.88, fz + 0.16);
          T.box(cx - 0.6, 7.76, fz - 0.05, cx + 0.6, 7.88, fz + 0.16);
          T.box(cx - 0.035, 6.26, fz - 0.05, cx + 0.035, 7.76, fz + 0.13);
          T.box(cx - 0.6, 6.98, fz - 0.05, cx + 0.6, 7.04, fz + 0.13);
          ((lit++ % 3) === 0 ? GL : G).box(cx - 0.6, 6.26, fz - 0.05, cx + 0.6, 7.76, fz + 0.08);
        }
      }
      // sawtooth roof: sloped teeth rising toward +x, each with a glazed vertical face
      for (let x = x0; x < x1 - 0.1; x += 4) {
        const xe = Math.min(x + 4, x1), top = 9.05 + 2.6 * (xe - x) / 4;
        TM.wedge(F, x, xe, 9.05, top, 40.6, 55.6);
        G.box(xe, 9.15, 40.7, xe + 0.08, top - 0.15, 55.5);
      }
      // scalloped bunting between the window rows: red, mint and cream in turn
      for (let x = -60; x <= 60; x += 2.4) {
        if (Math.sign(x) !== side || Math.abs(x) < 12.5) continue;
        const k = ((Math.round(x / 2.4) % 3) + 3) % 3;
        (k === 0 ? BR : k === 1 ? BM : BC).sphere(x, 5.5, fz + 0.22, 1, 12, 8, -1, 1.2, 0.55, 0.24);
      }
    }
    // ---- brick towers with mint domes on the left wing, stepped gable fronts with rose windows on the right
    for (const x of [-56, -40, -26]) {
      K.box(x - 2.1, 0, 47.9, x + 2.1, 13, 52.1);
      T.box(x - 2.3, 12.6, 47.7, x + 2.3, 13.0, 52.3);
      TM.dome(D, x, 13.0, 50, 2.0, 1.9, 16, 6);
    }
    for (const x of [22, 36, 50]) {
      W.box(x - 6, 9.0, 56.12, x + 6, 16.0, 56.42);
      W.box(x - 3.5, 16.0, 56.12, x + 3.5, 17.2, 56.42);
      T.box(x - 6.1, 15.9, 56.06, x + 6.1, 16.1, 56.52); T.box(x - 3.6, 17.15, 56.06, x + 3.6, 17.4, 56.52);
      T.box(x - 6.1, 9.05, 56.06, x - 5.8, 15.9, 56.5); T.box(x + 5.8, 9.05, 56.06, x + 6.1, 15.9, 56.5);
      TM.ringZ(K, x, 12.9, 56.5, 1.4, 0.2, 28, 8);
      TM.disc(GL, x, 12.9, 56.48, 1.32, 28);
      T.box(x - 1.3, 12.85, 56.42, x + 1.3, 12.95, 56.58); T.box(x - 0.05, 11.6, 56.42, x + 0.05, 14.2, 56.58);
    }
    // ---- water towers on the roofs (cream tanks, red bands, mint caps), clear of the brick towers
    for (const x of [-48, -33, 24, 52]) {
      W.cylinder(x, 48, 9, 13, 2.6, 20, -1);
      K.cylinder(x, 48, 11.4, 11.9, 2.66, 20, -1);
      D.cone(x, 48, 13, 14.8, 2.85, 20, -1);
    }
    // ---- the domed entrance hall: painted walls, brick base, three arched doorways with fanlights, round
    // windows over the side doors, a red frieze and a cream cornice; a mint drum and dome with cream ribs
    const hz = 58;
    W.box(-12, 0, 44, 12, 7, hz);
    for (const [a, b] of [[-12.06, -9.08], [-5.92, -1.58], [1.58, 5.92], [9.08, 12.06]]) { K.box(a, 0, hz - 0.1, b, 0.9, hz + 0.22); T.box(a, 0.9, hz - 0.1, b, 1.02, hz + 0.26); }
    for (const px of [-11.7, -3.75, 3.75, 11.7]) T.box(px - 0.3, 1.02, hz - 0.05, px + 0.3, 6.6, hz + 0.24);
    K.box(-12, 6.6, hz - 0.05, 12, 7.0, hz + 0.12);
    T.box(-12.5, 7.0, hz - 0.3, 12.5, 7.4, hz + 0.5);
    const zA = V3.create(0, 0, 1), pa = V3.create(), pb = V3.create();
    for (const x of [-7.5, 0, 7.5]) {
      G.box(x - 1.4, 0, hz - 0.1, x + 1.4, 2.9, hz + 0.06);
      TM.disc(GL, x, 2.9, hz + 0.06, 1.4, 16, 0, Math.PI);
      T.box(x - 1.58, 0, hz - 0.05, x - 1.4, 2.9, hz + 0.2); T.box(x + 1.4, 0, hz - 0.05, x + 1.58, 2.9, hz + 0.2);
      for (let i = 0; i < 10; i++) {
        const t0 = Math.PI * i / 10, t1 = Math.PI * (i + 1) / 10;
        V3.set(pa, x + Math.cos(t0) * 1.49, 2.9 + Math.sin(t0) * 1.49, hz + 0.08); V3.set(pb, x + Math.cos(t1) * 1.49, 2.9 + Math.sin(t1) * 1.49, hz + 0.08);
        TM.segBox(T, pa, pb, zA, 0.26, 0.18);
      }
      K.box(x - 0.22, 4.22, hz - 0.05, x + 0.22, 4.66, hz + 0.28);
      T.box(x - 1.4, 2.84, hz - 0.05, x + 1.4, 2.96, hz + 0.14); T.box(x - 0.06, 0, hz - 0.05, x + 0.06, 2.84, hz + 0.14);
      if (x !== 0) { TM.ringZ(T, x, 5.55, hz + 0.12, 0.7, 0.11, 20, 6); TM.disc(GL, x, 5.55, hz + 0.08, 0.66, 20); }
    }
    D.cylinder(0, 50.5, 7.4, 12.4, 7.4, 40, -1);
    T.cylinder(0, 50.5, 12.4, 12.8, 7.6, 40, -1);
    T.cylinder(0, 50.5, 7.4, 7.7, 7.55, 40, -1);
    TM.dome(D, 0, 12.8, 50.5, 6.6, 5.4, 32, 10);
    const sd = V3.create();
    for (let r = 0; r < 12; r++) {
      const ph = r / 12 * Math.PI * 2; V3.set(sd, Math.cos(ph), 0, -Math.sin(ph));
      for (let i = 0; i < 7; i++) {
        const t0 = i / 7 * Math.PI / 2 * 0.92, t1 = (i + 1) / 7 * Math.PI / 2 * 0.92;
        V3.set(pa, Math.sin(ph) * 6.66 * Math.cos(t0), 12.8 + 5.45 * Math.sin(t0), 50.5 + Math.cos(ph) * 6.66 * Math.cos(t0));
        V3.set(pb, Math.sin(ph) * 6.66 * Math.cos(t1), 12.8 + 5.45 * Math.sin(t1), 50.5 + Math.cos(ph) * 6.66 * Math.cos(t1));
        TM.segBox(T, pa, pb, sd, 0.22, 0.16);
      }
    }
    T.cylinder(0, 50.5, 17.9, 19.4, 1.25, 16, -1);
    TM.dome(D, 0, 19.4, 50.5, 1.45, 1.2, 16, 5);
    // ---- the smaller brick smokestacks along the skyline (cream caps and bands); the big striped one in the
    // middle gets its candy colours in submit()
    for (const [x, z, h, r, striped] of TITLE_STACKS_STATIC) {
      if (x === 0) { T.cylinder(x, z, h, h + 0.6, r + 0.3, 24, -1); continue; }
      K.cylinder(x, z, 0, h, r, 18, -1);
      T.cylinder(x, z, h, h + 0.6, r + 0.3, 18, -1);
      if (striped) for (let y = 3; y < h - 1; y += 4) T.cylinder(x, z, y, y + 1, r + 0.06, 18, -1);
    }
    const parts = { W, T, K, F, G, GL, D, BR, BM, BC };
    for (const k in parts) { PRIM['title_' + k] = parts[k].finish(); if (Renderer.ok) Renderer.meshes['title_' + k] = Renderer.uploadMesh(PRIM['title_' + k]); }
    this.meshesBuilt = true;
  },
  submit() {
    const R = RenderQueue;
    if (!this.meshesBuilt && Renderer.ok) this.buildMeshes();
    if (!this.skyAsset && Gear.canvasQuad) this.skyAsset = Gear.canvasQuad(this.skyCanvas(), 'title-sky', 2.6, false);
    // the sky sits at z 16: close enough that its top edge stays inside the 120 m far plane (at z 8 the upper
    // sky was clipped away into a flat band across the top of the screen)
    if (this.skyAsset) { M4.compose(this.m || (this.m = M4.create()), 0, 66, 16, 0, 0, 0, 440, 180, 1); AssetQueue.push(this.skyAsset, this.m, false); }
    const P = (mesh, x, y, z, sx, sy, sz, c, pitch) => { const it = R.trs(mesh, MAT.plastic, x, y, z, 0, pitch || 0, 0, sx, sy, sz); if (it) { it.tint[0] = c[0]; it.tint[1] = c[1]; it.tint[2] = c[2]; } return it; };
    if (this.meshesBuilt) {
      const C = TITLE_COLORS;
      const M = (n, c) => {
        if (!Renderer.meshes['title_' + n]) return null;
        const it = R.push('title_' + n, n === 'G' || n === 'GL' ? MAT.screen : MAT.plastic);
        if (it) { M4.identity(it.model); it.tint[0] = c[0]; it.tint[1] = c[1]; it.tint[2] = c[2]; }
        return it;
      };
      M('W', C.wall); M('T', C.trim); M('K', C.brick); M('F', C.roof); M('D', C.dome); M('G', C.glass);
      M('BR', C.red); M('BM', C.mint); M('BC', C.cream);
      // warm light in some of the windows: the night shift is still on
      const gl = M('GL', C.glass); if (gl) { gl.emis[0] = 0.85; gl.emis[1] = 0.46; gl.emis[2] = 0.14; }
    }
    // colourful smokestacks along the skyline (mint, salmon, cream, slate blue) with a soot-dark lip
    for (const [x, z, r, h, col] of TITLE_STACKS_COLOR) {
      P('cyl', x, 0, z, r, h, r, [col[0] * 0.72, col[1] * 0.72, col[2] * 0.72]);
      P('cyl', x, h - 1.6, z, r + 0.04, 1.6, r + 0.04, [col[0] * 0.3, col[1] * 0.27, col[2] * 0.26]);
      P('cyl', x, h, z, r + 0.28, 0.6, r + 0.28, TITLE_COLORS.trim);
    }
    // the big stack behind the dome: bold red-and-yellow candy stripes (one radius, so no band overlaps another)
    for (let y = 0; y < 38; y += 4) { P('cyl', 0, y, 34, 3.25, 2, 3.25, [1.3, 0.3, 0.24]); P('cyl', 0, y + 2, 34, 3.25, 2, 3.25, [1.35, 1.1, 0.34]); }
    // a gold finial on the dome's lantern
    P('sphere', 0, 20.9, 50.5, 0.42, 0.42, 0.42, [1.5, 1.1, 0.4]);
    // the Merriweather Works emblem on the drum: a cream badge (with a boss behind it, so it sits on the drum),
    // a gold rim and a bold red P for Posie: a straight stem and a round bowl (the bowl is short straight runs
    // round a half circle, with a ball at every joint so it reads as one smooth stroke)
    const ex = 0, ey = 10.1, ez = 58.2, sc = 0.58;
    P('cyl', ex, ey, ez - 0.9, 3.4 * sc, 0.9, 3.4 * sc, TITLE_COLORS.trim, Math.PI / 2);
    P('cyl', ex, ey, ez, 3.7 * sc, 0.25, 3.7 * sc, [1.2, 1.12, 0.95], Math.PI / 2);
    P('torus', ex, ey, ez + 0.1, 3.75 * sc, 1.2 * sc, 3.75 * sc, [1.5, 1.15, 0.42], Math.PI / 2);
    const Mk = [[-1.1, -1.95, -1.1, 2.0], [-1.1, 2.0, 0.15, 2.0], [0.15, 0.1, -1.1, 0.1]];
    for (let i = 0; i < 7; i++) {
      const a0 = Math.PI / 2 - Math.PI * i / 7, a1 = Math.PI / 2 - Math.PI * (i + 1) / 7;
      Mk.push([0.15 + 1.0 * Math.cos(a0), 1.05 + 0.95 * Math.sin(a0), 0.15 + 1.0 * Math.cos(a1), 1.05 + 0.95 * Math.sin(a1)]);
    }
    for (const [x0, y0, x1, y1] of Mk) {
      V3.set(this.tmp, ex + x0 * sc, ey + y0 * sc, ez + 0.35); V3.set(this.tmp2, ex + x1 * sc, ey + y1 * sc, ez + 0.35);
      const it = R.seg('cyl', MAT.plastic, this.tmp, this.tmp2, 0.5 * sc);
      if (it) { it.tint[0] = 1.1; it.tint[1] = 0.12; it.tint[2] = 0.12; }
      for (const e of [this.tmp, this.tmp2]) P('sphereLow', e[0], e[1], e[2], 0.5 * sc, 0.5 * sc, 0.5 * sc, [1.1, 0.12, 0.12]);
    }
  }
};

// =====================================================================================
// CHAPTER CARDS: each card in the chapter select is a live window onto one of our own characters,
// rendered by the engine. One card is re-rendered per frame (round robin) and copied into its canvas.
//   1 Cherubin Clara   2 Scythe-Hound Samuel   3 Mr. Morsel   4 Posie   5 Harlan Smithers   6 the Epxirtype
// =====================================================================================
const CARD_SHOTS = [
  // eye, yaw, pitch, sectors to show, look-at (for the key light)
  // each chapter has its own colour mood (key-light tint): blue, pink, crimson-violet, teal-lime, deep red, white
  // chapters 1-5: original toys on the gallery stages (teal wind-up rabbit, lanky pink marionette, violet owl,
  // bread-dough baker, the needle claw); chapter 6: the Epxirtype himself
  // close-up portraits that fill the card: a tilted head; a low angle looking up; an extreme face close-up;
  // a head thrown back laughing; the claw reaching down into the lens (aim is derived from eye -> at)
  { eye: [-11.95, 1.45, 134.1], sec: [11], at: [-12.15, 1.5, 135.6], tint: [0.75, 1.05, 1.45], aim: true },
  { eye: [-6, 2.08, 134.75], sec: [11], at: [-6, 2.52, 135.6], tint: [1.7, 0.6, 1.15], aim: true },
  { eye: [0, 1.44, 133.75], sec: [11], at: [0, 1.42, 135.6], tint: [1.15, 0.6, 1.7], aim: true },
  { eye: [6.1, 1.25, 134.25], sec: [11], at: [6, 1.4, 135.6], tint: [1.2, 1.1, 1.0], aim: true },
  { eye: [12.05, 1.45, 134.4], sec: [11], at: [12.1, 1.55, 135.3], tint: [1.6, 0.25, 0.2], aim: true },
  { eye: [0.85, 2.3, -146.0], sec: [3], at: [0.95, 2.75, -151.0], tint: [1, 1, 1], aim: true }
];
const ChapterCards = {
  k: 0, canvases: null, saved: null, tmp: V3.create(), active: -1,
  init() {
    const cards = document.querySelectorAll('#chapterPage .card');
    this.canvases = [];
    cards.forEach(c => {
      const cv = document.createElement('canvas'); cv.className = 'cv'; cv.width = 160; cv.height = 360;
      c.insertBefore(cv, c.firstChild);
      const svg = c.querySelector('svg'); if (svg) svg.style.display = 'none';
      this.canvases.push(cv);
    });
  },
  // set the camera and the stage for this frame's card; returns false when nothing should be drawn
  prepare() {
    if (!this.canvases) this.init();
    const k = this.k = (this.k + 1) % CARD_SHOTS.length, S = CARD_SHOTS[k];
    this.active = k;
    V3.set(this.tmp, S.eye[0], S.eye[1], S.eye[2]);
    let yaw = S.yaw, pitch = S.pitch;
    if (S.aim) { const dx = S.at[0] - S.eye[0], dy = S.at[1] - S.eye[1], dz = S.at[2] - S.eye[2]; yaw = Math.atan2(-dx, -dz); pitch = Math.atan2(dy, Math.hypot(dx, dz)); }
    Game.applyCamera(this.tmp, yaw, pitch, 0);
    Streaming.visible.fill(0); for (const s of S.sec) Streaming.visible[s] = 1;
    // chapter 6: the Epxirtype turns to face you, holding Posie up by her head
    Monster.cardHold = k === 5;
    if (k === 5) { this.savedYaw = Monster.yaw; Monster.yaw = Math.atan2(-(S.eye[0] - Monster.pos[0]), -(S.eye[2] - Monster.pos[2])); Monster.lookYaw = 0; Monster.lookPitch = 0; Monster.lookRoll = 0; }
    Lights.update(0, Game.time + Game.menuTime, Streaming.visible);
    return true;
  },
  // the gallery toys (drawn only while the chapter select is open)
  submitActors() {
    // sealed chapters: the toys hold perfectly still (t is frozen)
    const R = RenderQueue, t = 0, z = 135.6, base = 0.35;
    const put = (name, x, y, yaw, sc, tr, tg, tb, pitch, roll) => {
      if (!Sculpt.ready(name)) return null;
      const it = R.push(name, MAT.paint);
      if (it) { M4.compose(it.model, x, y, z, yaw, pitch || 0, roll || 0, sc, sc, sc); if (tr) { it.tint[0] = tr; it.tint[1] = tg; it.tint[2] = tb; } }
      return it;
    };
    // 1: Tinker Tom bobs on his spring as the key in his back turns
    let x = CARD_ACTOR_X[0], bob = Math.abs(Math.sin(t * 5)) * 0.03;
    put('card_rabbit', x, base + bob, -0.3 + Math.sin(t * 0.6) * 0.05, 0.82, 0, 0, 0, 0, 0.12);   // head cocked, peering in
    for (const s of [-1, 1]) { const k = R.trs('torus', MAT.copper, x + s * 0.06, base + bob + 0.86 * 0.82, z + 0.36, t * 3, 0, Math.PI / 2, 0.06, 0.25, 0.06, false); if (k) { k.tint[0] = 1.3; k.tint[1] = 1.0; k.tint[2] = 0.45; } }
    // 2: Stilts Sally sways on her strings under the crossbar
    x = CARD_ACTOR_X[1]; const sw = Math.sin(t * 1.4) * 0.04;
    put('card_sally', x, base, sw, 0.78, 0, 0, 0, 0, sw * 0.5);   // looming over you
    const bar = R.trs('box', MAT.wood, x, base + 3.4 * 0.78, z, sw, 0, 0, 1.4, 0.05, 0.05); if (bar) bar.castShadow = false;
    for (const p of [[-0.6 * 0.78, 1.5 * 0.78], [0.6 * 0.78, 1.5 * 0.78], [0, 3.1 * 0.78], [-0.08, 1.2 * 0.78], [0.08, 1.2 * 0.78]]) {
      R.seg('cylLow', MAT.cable, V3.set(this.tmp, x + p[0], base + p[1], z), V3.create(x + p[0] * 0.9, base + 3.4 * 0.78, z), 0.003, false);
    }
    // 3: Hootsworth's glassy amber eyes and a hard head tilt
    x = CARD_ACTOR_X[2]; const tilt = Math.sin(t * 0.7) * 0.12;
    const owl = put('card_owl', x, base, 0, 0.85, 0, 0, 0, 0, 0.08 + tilt * 0.3);   // facing you square-on, a slight head cock
    if (owl) for (const s of [-1, 1]) {
      // dull amber glass eyes seated inside the brass rims: placed through the owl's own transform so they
      // tilt with the head instead of floating off it (no glow)
      const ow = 0.08 + tilt * 0.3, oy = 0, sc = 0.85;
      V3.set(this.tmp2 || (this.tmp2 = V3.create()), s * 0.15, 1.26, -0.4); M4.transformPoint(this.tmp, owl.model, this.tmp2);
      const e = R.trs('sphere', MAT.porcelain, this.tmp[0], this.tmp[1], this.tmp[2], oy, 0, ow, 0.092 * sc, 0.092 * sc, 0.05 * sc, false);
      if (e) { e.tint[0] = 1.1; e.tint[1] = 0.7; e.tint[2] = 0.25; }
      V3.set(this.tmp2, s * 0.15, 1.26, -0.445); M4.transformPoint(this.tmp, owl.model, this.tmp2);
      R.trs('sphere', MAT.rubber, this.tmp[0], this.tmp[1], this.tmp[2], oy, 0, ow, 0.03 * sc, 0.05 * sc, 0.012 * sc, false);
    }
    // 4: Doughbert squishes as he breathes
    x = CARD_ACTOR_X[3]; const sq = 1 + Math.sin(t * 3) * 0.025;
    const d = put('card_dough', x, base, -0.15, 0.85, 1.45, 1.2, 0.95, -CARD_LEAN * 0.35, 0.08);   // thrown back, laughing
    if (d) { d.model[0] *= sq; d.model[5] /= sq; d.model[10] *= sq; }
    // 5: the needle claw flexes; a red ember glows in the palm
    x = CARD_ACTOR_X[4];
    put('card_claw', x + 0.1, base + 0.2, Math.sin(t * 0.8) * 0.1, 0.9, 0.62, 0.6, 0.58, -CARD_LEAN * 2.4, 0);   // reaching down into the lens (gunmetal grey)
    const ge = R.trs('sphereLow', MAT.screen, x + 0.1, base + 0.95 * 0.9, z - 0.06, 0, 0, 0, 0.04, 0.04, 0.02, false); if (ge) { ge.emis[0] = 2.5 * (0.7 + 0.3 * Math.sin(t * 4)); ge.emis[1] = 0.2; ge.emis[2] = 0.1; }
  },
  // a key light from the upper left onto the actor
  light(sc) {
    const S = CARD_SHOTS[this.active];
    sc.flash.on = true; sc.flash.intensity = 30; sc.flash.tint[0] = S.tint[0]; sc.flash.tint[1] = S.tint[1]; sc.flash.tint[2] = S.tint[2];
    V3.set(sc.flash.pos, S.eye[0] - 0.8, S.eye[1] + 1.2, S.eye[2]);
    V3.set(this.tmp, S.at[0], S.at[1], S.at[2]);
    V3.sub(sc.flash.dir, this.tmp, sc.flash.pos); V3.normalize(sc.flash.dir, sc.flash.dir);
  },
  // copy the centre strip of the frame into the card, then put everyone back
  capture() {
    if (Monster.cardHold) { Monster.cardHold = false; if (this.savedYaw !== undefined) Monster.yaw = this.savedYaw; }
    const cv = this.canvases[this.active], src = Renderer.gl.canvas;
    if (cv) {
      const h = src.height, w = Math.min(src.width, Math.round(h * cv.width / cv.height));
      const c = cv.getContext('2d'), W = cv.width, H = cv.height;
      c.drawImage(src, (src.width - w) / 2, 0, w, h, 0, 0, W, H);
      // old-photo atmosphere: low haze, dust motes, scratches, grain and a heavy vignette
      let gr = c.createLinearGradient(0, H * 0.55, 0, H);
      gr.addColorStop(0, 'rgba(120,110,100,0)'); gr.addColorStop(1, 'rgba(120,110,100,0.32)');
      c.fillStyle = gr; c.fillRect(0, 0, W, H);
      let rnd = 1 + this.active * 7919;
      const rand = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; };
      for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(235,225,205,' + (0.08 + rand() * 0.25) + ')'; const r = 0.4 + rand() * 1.4; c.beginPath(); c.arc(rand() * W, rand() * H, r, 0, Math.PI * 2); c.fill(); }
      c.strokeStyle = 'rgba(230,220,200,0.16)'; c.lineWidth = 1;
      for (let i = 0; i < 4; i++) { const x = rand() * W; c.beginPath(); c.moveTo(x, rand() * H * 0.3); c.lineTo(x + (rand() - 0.5) * 8, H * (0.6 + rand() * 0.4)); c.stroke(); }
      const img = c.getImageData(0, 0, W, H), d = img.data;
      for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 22; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
      c.putImageData(img, 0, 0);
      gr = c.createRadialGradient(W / 2, H * 0.42, H * 0.12, W / 2, H * 0.5, H * 0.7);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.75)');
      c.fillStyle = gr; c.fillRect(0, 0, W, H);
    }
  }
};
