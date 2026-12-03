// =====================================================================================
// JUMP PADS: old spring launch pads on the factory floors, each stamped with a big purple hand that points the
// way it throws you. Stand on one and fire the purple SPRING hand down into it: the pad punches you up and
// across the room onto a ledge you could never reach on foot - with a lost toy, a note or hidden ink up there.
//   - they need no power (the Celestial Wing's pads still do: those are Act3's)
//   - the purple hand on the pad points at where you land; chevrons on the floor point the same way
//   - the Pressure Gallery has one on each side, throwing you across to the ledge on the far wall
// Each ledge has a rail along its open edge with a gap where you land, so you can't walk off by accident.
// =====================================================================================
const JUMP_PADS = [
  // id, sector, pad x/z, ledge: wall x, side (+1 east wall, -1 west), z0..z1, y; land = where you come down
  { id: 'galW', sector: 2, pad: [3.0, -41.6], ledge: { x: -10, side: -1, z0: -44.4, z1: -38.8, y: 3.2 }, land: [-9.2, -41.6] },
  { id: 'galE', sector: 2, pad: [-3.0, -31.6], ledge: { x: 10, side: 1, z0: -36.0, z1: -30.0, y: 3.2 }, land: [9.2, -33.0] },
  { id: 'hall', sector: 1, pad: [-0.6, -10.4], ledge: { x: -12, side: -1, z0: -6.6, z1: -1.2, y: 3.6 }, land: [-11.2, -3.9] }
];
const PAD_DEPTH = 1.6;
// the rewards up on the ledges (picked up like any other: [E])
PICKUP_SPOTS.push(
  { kind: 'collect', c: 27, label: 'BOUNCY BALL', sector: 2, pos: [-9.45, 3.24, -43.7] },
  { kind: 'collect', c: 28, label: 'WIND-UP FROG', sector: 2, pos: [9.45, 3.24, -30.7] },
  { kind: 'collect', c: 29, label: 'PAPER CROWN', sector: 1, pos: [-11.45, 3.64, -1.9] },
  { kind: 'note', note: 8, sector: 2, pos: [9.86, 4.1, -35.1], wall: [-1, 0] }
);
COLLECT_TINT.push([1.5, 0.35, 0.55], [0.45, 1.25, 0.4], [1.5, 1.25, 0.35]);
NOTES.push({ title: 'MAINTENANCE: SPRING PADS', stamp: 'OUT OF SERVICE', text: 'The old launch pads on every floor are still live. Nobody can reach the stock ledges without them, so the night crew keep "losing" things up there.\n\nTo use one: stand on the pad, put on the purple SPRING hand and fire it straight down into the plate. The painted hand on the pad points where it throws you.\n\nDo NOT use them while the jester is on the floor. It watches where you land.\n\n- Floor Maintenance' });
// hidden ink up on the ledges (a blacklight or a LANTERN flash shows it)
UV_SECRETS.push(
  { sector: 2, pos: [-9.98, 4.25, -40.0], yaw: -Math.PI / 2, lines: ['>>> THE PURPLE HANDS POINT', 'WHERE THE PADS THROW YOU'] },
  { sector: 2, pos: [9.98, 4.3, -31.8], yaw: Math.PI / 2, lines: ['THE GATE FUSE IS IN', 'THE CRATE BY THE SHELF  <<<'] },
  { sector: 1, pos: [-11.98, 4.6, -4.6], yaw: -Math.PI / 2, lines: ['EVERY FLOOR HAS A PAD.', 'LOOK FOR THE PURPLE HAND.'] }
);

const JumpPads = {
  pads: [], tmp: V3.create(), tmp2: V3.create(), u: V3.create(), f: V3.create(), saidAny: false,
  build(L) {
    this.pads = JUMP_PADS.map(s => {
      const S = s.sector, [px, pz] = s.pad, lg = s.ledge, n = -lg.side, w = lg.x, y = lg.y;
      const p = { s, sector: S, pos: V3.create(px, 0.12, pz), to: V3.create(s.land[0], y + 0.05, s.land[1]), squash: 0, glow: 0, said: false };
      // the pad: a low steel drum you can stand on (the plate itself is the hand's target)
      L.solid(S, px - 0.5, 0, pz - 0.5, px + 0.5, 0.12, pz + 0.5, MAT.steel, SURFACE.METAL, LAYER.SOLID, true);
      const c = Physics.addBox(px - 0.62, 0.0, pz - 0.62, px + 0.62, 0.2, pz + 0.62, LAYER.GRAB_RECEPTACLE, SURFACE.METAL, -1, false, S);
      c.kind = 'pad'; c.ref = p; p.col = c;
      // the ledge out from the wall: grating deck, braces, a rail along the open edge with a gap where you land
      const xa = Math.min(w, w + n * PAD_DEPTH), xb = Math.max(w, w + n * PAD_DEPTH), edge = w + n * PAD_DEPTH;
      L.catwalk(S, xa, lg.z0, xb, lg.z1, y);
      const box = (o0, o1, y0, y1, z0, z1, mat) => L.geom(S, Math.min(w + n * o0, w + n * o1), y0, z0, Math.max(w + n * o0, w + n * o1), y1, z1, mat);
      for (let bz = lg.z0 + 0.4; bz <= lg.z1 - 0.3; bz += 1.8) for (let k = 0; k < 6; k++) { const t0 = k / 6, t1 = (k + 1) / 6; box(0.02 + t0 * 1.4, 0.02 + t1 * 1.4 + 0.06, y - 0.24 - (1 - t0) * 1.3, y - 0.24 - (1 - t1) * 1.3 + 0.08, bz - 0.04, bz + 0.04, MAT.steel); }
      const gap0 = s.land[1] - 1.2, gap1 = s.land[1] + 1.2;
      for (const [z0, z1] of [[lg.z0, gap0], [gap1, lg.z1]]) {
        if (z1 - z0 < 0.1) continue;
        L.solid(S, Math.min(edge, edge - n * 0.06), y, z0, Math.max(edge, edge - n * 0.06), y + 1.05, z1, MAT.hazard, SURFACE.METAL);
        L.geom(S, Math.min(edge, edge - n * 0.08), y + 0.98, z0, Math.max(edge, edge - n * 0.08), y + 1.06, z1, MAT.steel);
      }
      // gap posts with hazard caps, so the landing gap reads from the floor
      for (const gz of [gap0, gap1]) { L.geom(S, Math.min(edge, edge - n * 0.1), y, gz - 0.05, Math.max(edge, edge - n * 0.1), y + 1.3, gz + 0.05, MAT.steel); L.geom(S, Math.min(edge, edge - n * 0.12), y + 1.3, gz - 0.07, Math.max(edge, edge - n * 0.12), y + 1.42, gz + 0.07, MAT.hazard); }
      // the narrow ends: invisible walls so you don't step off sideways
      L.solid(S, xa, y, lg.z0 - 0.05, xb, y + 1.05, lg.z0, MAT.steel, SURFACE.METAL, LAYER.PLAYER_ONLY, true);
      L.solid(S, xa, y, lg.z1, xb, y + 1.05, lg.z1 + 0.05, MAT.steel, SURFACE.METAL, LAYER.PLAYER_ONLY, true);
      // crates and a lamp up there, a pipe running along the wall over it
      box(0.05, 0.8, y, y + 0.7, lg.z1 - 1.0, lg.z1 - 0.15, MAT.wood);
      box(0.1, 0.6, y + 0.7, y + 1.1, lg.z1 - 0.9, lg.z1 - 0.4, MAT.wood);
      L.light(S, w + n * 0.6, y + 2.0, (lg.z0 + lg.z1) / 2, [0.75, 0.45, 1.0], 2.2, 5.5, 0, 'cage', 0.4);
      L.pipeZ(S, lg.z0, lg.z1, y + 2.3, w + n * 0.12, 0.06, MAT.copper);
      return p;
    });
  },
  reset() { for (const p of this.pads) { p.squash = 0; p.said = false; } this.saidAny = false; },
  // the SPRING hand hits a pad: you have to be on it (or right beside it) to be thrown
  handHit(h, p) {
    if (!p) return false;
    const b = Player.body.pos, d = Math.hypot(b[0] - p.pos[0], b[2] - p.pos[2]);
    if (!(HAND_TYPES[Gear.cur] && HAND_TYPES[Gear.cur].id === 'SPRING') || h.side !== 1) {
      sfx('handHit', h.pos, SURFACE.METAL);
      GrabPack.showHint('SPRING PAD - put on the purple SPRING hand, stand on the pad and fire it into the plate');
      return true;
    }
    if (d > 1.7 || b[1] > 0.9) {
      sfx('deny', h.pos);
      GrabPack.showHint('Stand ON the pad first, then fire the SPRING hand down into it');
      return true;
    }
    p.squash = 1;
    sfx('steamBurst', p.pos);
    V3.set(b, p.pos[0], Math.max(b[1], 0.13), p.pos[2]);
    this.launch(p.to);
    Particles.burst(p.pos, 18, 'steam');
    if (!this.saidAny) { this.saidAny = true; Dialogue.say('THIMBLE', 'WHEEEE - I mean... nice launch, bud. Where did it throw you?'); }
    return true;
  },
  // an exact throw onto the target: up at the player's own gravity to an apex just under the ceiling's reach,
  // then down at the faster falling gravity, with the sideways speed that covers the distance in that time
  launch(to) {
    const b = Player.body, g = FEEL.gravity, gf = FEEL.gravity * FEEL.fallMult;
    const apex = Math.max(b.pos[1], to[1]) + 0.7, up = apex - b.pos[1], down = apex - to[1];
    const vy = Math.sqrt(2 * g * up), T = vy / g + Math.sqrt(2 * down / gf);
    b.vel[0] = (to[0] - b.pos[0]) / T; b.vel[2] = (to[2] - b.pos[2]) / T; b.vel[1] = vy; b.grounded = false;
    Player.launchT = T; sfx('blast', b.pos); Player.addTrauma(0.3);
  },
  update(dt) {
    const b = Player.body.pos, spring = HAND_TYPES[Gear.cur] && HAND_TYPES[Gear.cur].id === 'SPRING';
    for (const p of this.pads) {
      p.squash = Math.max(0, p.squash - dt * 2.2);
      p.glow = damp(p.glow, spring ? 1 : 0.25, 4, dt);
      if (!p.said && Streaming.current === p.sector && Math.hypot(b[0] - p.pos[0], b[2] - p.pos[2]) < 4.5 && !Dialogue.busy()) {
        p.said = true;
        if (spring) Dialogue.say('THIMBLE', 'A spring pad! See the purple hand on it? Stand on it and fire your SPRING hand down - it points where you\'ll land!');
        else Dialogue.say('THIMBLE', 'That\'s an old spring pad - the purple hand means the SPRING hand. Switch to it and fire it into the plate while you stand on it.');
      }
    }
  },
  // the purple handprint painted on every pad: a flat decal, fingers to the top of the canvas
  print: null,
  printQuad() {
    if (this.print) return this.print;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d');
    c.clearRect(0, 0, 256, 256);
    const col = 'rgb(150,42,215)';
    c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
    // palm
    c.beginPath(); c.ellipse(132, 170, 58, 62, 0, 0, Math.PI * 2); c.fill();
    c.fillRect(80, 150, 104, 60);
    // four fingers and the thumb, slightly splayed
    for (const [x0, y0, x1, y1, w] of [[92, 140, 70, 56, 27], [118, 128, 112, 30, 29], [146, 128, 152, 34, 28], [172, 140, 190, 70, 25], [78, 190, 30, 140, 28]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    // worn paint: knock specks out of it and scuff the edges
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 260; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = Math.random() < 0.85 ? 0.8 + Math.random() * 1.6 : 3 + Math.random() * 4; c.globalAlpha = 0.4 + Math.random() * 0.6; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    this.print = Gear.canvasQuad(cv, 'pad-handprint', 0.06, true);
    return this.print;
  },
  // a square spring pad: a worn teal steel frame with rivets and side hinges round a dark mesh plate, the purple
  // handprint on it pointing where you fly, chevrons on the floor pointing the same way
  submit(vis) {
    const R = RenderQueue, t = Game.time, PQ = Gear.canvasQuad ? this.printQuad() : null;
    const TEAL = [0.12, 0.46, 0.48], DARK = [0.2, 0.2, 0.22];
    for (const p of this.pads) {
      if (!vis[p.sector]) continue;
      const x = p.pos[0], z = p.pos[2], sq = p.squash, top = 0.12 - sq * 0.06 + Math.sin(Math.min(1, sq * 1.4) * Math.PI) * 0.09;
      const dx = p.to[0] - x, dz = p.to[2] - z, dl = Math.hypot(dx, dz) || 1, fx = dx / dl, fz = dz / dl, yaw = Math.atan2(fx, fz);
      const at = (lx, lz) => { this.tmp2[0] = x + fz * lx + fx * lz; this.tmp2[2] = z - fx * lx + fz * lz; return this.tmp2; };
      // the base it sits in, and the springs showing under the plate when it fires
      R.trs('box', MAT.steel, x, 0.03, z, yaw, 0, 0, 1.42, 0.06, 1.42);
      if (sq > 0.02) for (const [lx, lz] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) { const q = at(lx, lz); for (let k = 0; k < 3; k++) R.trs('torus', MAT.steel, q[0], 0.06 + (top - 0.08) * (k + 0.5) / 3, q[2], 0, 0, 0, 0.09, 0.4, 0.09); }
      // the dark plate (mesh) and the frame round it: four bars, rivets, hinge brackets on two sides
      const pl = R.trs('box', MAT.grating, x, top - 0.035, z, yaw, 0, 0, 1.2, 0.05, 1.2); if (pl) { pl.tint[0] = DARK[0]; pl.tint[1] = DARK[1]; pl.tint[2] = DARK[2]; }
      for (const [lx, lz, sx, sz] of [[0, 0.65, 1.4, 0.12], [0, -0.65, 1.4, 0.12], [0.65, 0, 0.12, 1.2], [-0.65, 0, 0.12, 1.2]]) {
        const q = at(lx, lz), b = R.trs('box', MAT.paintMetal, q[0], top - 0.02, q[2], yaw, 0, 0, sx, 0.075, sz); if (b) { b.tint[0] = TEAL[0]; b.tint[1] = TEAL[1]; b.tint[2] = TEAL[2]; }
      }
      for (const [lx, lz] of [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65], [0, 0.65], [0, -0.65], [0.65, 0], [-0.65, 0]]) { const q = at(lx, lz); R.trs('sphereLow', MAT.steel, q[0], top + 0.02, q[2], 0, 0, 0, 0.018, 0.012, 0.018); }
      for (const sd of [-1, 1]) for (const lz of [-0.35, 0.35]) { const q = at(sd * 0.74, lz); const b = R.trs('box', MAT.steel, q[0], top - 0.03, q[2], yaw, 0, 0, 0.08, 0.05, 0.16); if (b) { b.tint[0] = 0.3; b.tint[1] = 0.3; b.tint[2] = 0.32; } }
      // the handprint
      if (PQ) {
        V3.set(this.tmp, x, top + 0.002, z);
        V3.set(this.u, fz, 0, -fx); V3.set(this.f, fx, 0, fz); V3.set(this.tmp2, 0, -1, 0);
        basisMatrix(Gear.m, this.tmp, this.u, this.f, this.tmp2, 1.0, 1.0, 1);
        const q = AssetQueue.push(PQ, Gear.m, false);
        if (q && q.emis) { const k = p.glow * (0.6 + 0.4 * Math.sin(t * 4)); q.emis[0] = 0.35 * k; q.emis[1] = 0.08 * k; q.emis[2] = 0.55 * k; }
      }
      // little purple lamps in the corners light up while you have the SPRING hand on
      for (const [lx, lz] of [[-0.56, -0.56], [0.56, -0.56], [-0.56, 0.56], [0.56, 0.56]]) {
        const q = at(lx, lz), g = R.trs('sphereLow', MAT.screen, q[0], top + 0.01, q[2], 0, 0, 0, 0.028, 0.018, 0.028, false);
        if (g) { const k = p.glow * (0.7 + 0.3 * Math.sin(t * 5)); g.emis[0] = 1.1 * k; g.emis[1] = 0.3 * k; g.emis[2] = 2.0 * k; g.tint[0] = 0.4; g.tint[1] = 0.2; g.tint[2] = 0.6; }
      }
      // chevrons painted on the floor in front of it, pointing the same way
      for (let k = 0; k < 3; k++) {
        const d = 1.15 + k * 0.45;
        for (const sd of [-1, 1]) {
          const cx = x + fx * d + fz * sd * 0.13, cz = z + fz * d - fx * sd * 0.13;
          const ch = R.trs('box', MAT.paint, cx, 0.012, cz, yaw + sd * 0.7, 0, 0, 0.06, 0.006, 0.34, false);
          if (ch) { ch.tint[0] = 0.55; ch.tint[1] = 0.25; ch.tint[2] = 0.8; }
        }
      }
    }
  }
};
