// =====================================================================================
// SQUEEZE SPACES: cracks in the walls just wide enough to sidle through
//   A split in a wall where the building has shifted: a dark slit a body wide, broken tiles and concrete
//   round its edges, rubble at its foot. Walk up to either side and [E] SQUEEZE THROUGH: you turn side-on
//   to the wall and shuffle through in short steps, the walls scraping your shoulders and the pack, your
//   breath loud in the dark, and come out facing the room on the other side. Mr. Morsel squeezes in after
//   you. The hands stay docked on the way through.
//   Each spot is two floor points, one either side of a solid wall (a: [x, z], b: [x, z]); the crack is
//   drawn where the line between them meets the wall's two faces (found with a ray).
//   The crack itself is rock: the building was cut into the hillside, and where the wall split it opened on
//   the stone behind it, so the way through is a narrow crevice of broken rock, jagged slabs either side,
//   boulders wedged overhead and spilling out into the room at both mouths, like a fissure in a cliff.
//   Going in, both hands drop down out of the view (there is no room to hold them up) and come back up
//   once you are out the other side.
//   Colours: the slit is the near-black rubber; the crevice is the chasm's rock, tinted a little per stone.
// =====================================================================================
const SQUEEZE_SPOTS = [
  // the morgue's south wall into the trauma ward: the tiles split where the ceiling came down
  { id: 'morgue', sector: 0, a: [18.7, -235.35], b: [18.7, -233.15] }
];
const SQUEEZE_TIME = 3.4;

const Squeeze = {
  active: null, t: 0, prompt: '', target: null, stepT: 0, said: false, lowerK: 0,
  tmp: V3.create(), tmp2: V3.create(), hit: { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null },
  spots: [],
  build() {
    this.spots = SQUEEZE_SPOTS.map(s => ({ s, faces: null }));
  },
  reset() { this.active = null; this.t = 0; this.prompt = ''; this.target = null; this.lowerK = 0; },
  // where the line a -> b meets the wall, from each side: the crack's two faces (worked out once, by ray)
  faces(S) {
    if (S.faces) return S.faces;
    const { a, b } = S.s, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
    const out = [];
    for (const [p, sx, sz] of [[a, dx / L, dz / L], [b, -dx / L, -dz / L]]) {
      V3.set(this.tmp, p[0], 1.2, p[1]); V3.set(this.tmp2, sx, 0, sz);
      if (Physics.raycast(this.tmp, this.tmp2, L + 0.5, LAYER.SOLID, this.hit)) out.push({ x: this.hit.point[0], z: this.hit.point[2], nx: -sx, nz: -sz });
      else out.push({ x: p[0] + sx * L * 0.5, z: p[1] + sz * L * 0.5, nx: -sx, nz: -sz });
    }
    S.faces = out;
    return out;
  },
  // [E] by a crack: start the squeeze
  use(use) {
    this.prompt = ''; this.target = null;
    if (this.active || !Game.isGameplay() || Gear.wheelOpen) return;
    const b = Player.body.pos, f = Renderer.camFwd, sec = Streaming.current;
    for (const S of this.spots) {
      if (S.s.sector !== sec || (S.s.gate && !S.s.gate())) continue;
      for (const [from, to] of [[S.s.a, S.s.b], [S.s.b, S.s.a]]) {
        const dx = from[0] - b[0], dz = from[1] - b[2];
        if (Math.hypot(dx, dz) > 1.4) continue;
        // looking at the wall the crack is in
        const wx = to[0] - b[0], wz = to[1] - b[2], wl = Math.hypot(wx, wz) || 1;
        if ((wx * f[0] + wz * f[2]) / wl < 0.45) continue;
        this.prompt = '[E] SQUEEZE THROUGH'; this.target = { S, from, to };
        if (use) this.start(this.target);
        return;
      }
    }
  },
  start(T) {
    const b = Player.body.pos;
    for (const h of GrabPack.hands) if (h.state !== HAND.DOCKED) GrabPack.release(h, false);
    this.active = T; this.t = 0; this.stepT = 0.25; this.prompt = '';
    const dx = T.to[0] - T.from[0], dz = T.to[1] - T.from[1], L = Math.hypot(dx, dz) || 1;
    this.dir = [dx / L, dz / L];
    // side-on to the wall: the crack runs past your right shoulder
    this.sideYaw = Math.atan2(-this.dir[1], this.dir[0]);
    this.endYaw = Math.atan2(-this.dir[0], -this.dir[1]);
    this.startYaw = Player.yaw;
    // the path: from where you stand to the mouth, through, and a step out of the far side
    const from = V3.create(b[0], b[1], b[2]), to = V3.create(T.to[0], b[1], T.to[1]);
    const mid = V3.create((T.from[0] + T.to[0]) / 2, b[1], (T.from[1] + T.to[1]) / 2);
    // (a quadratic through the mid point: the control point is pushed out so the curve passes through it)
    V3.set(mid, 2 * mid[0] - (from[0] + to[0]) / 2, b[1], 2 * mid[2] - (from[2] + to[2]) / 2);
    // sidling: short shuffles with a pause between them (a staircase that still always moves forward)
    const n = 7;
    Player.zip = { t: 0, dur: SQUEEZE_TIME, from, mid, to, ease: u => clamp(u - Math.sin(u * Math.PI * 2 * n) / (Math.PI * 2 * n) * 0.85, 0, 1) };
    sfx('squeezeIn', V3.set(this.tmp, T.from[0], 1.2, T.from[1]));
    GrabPack.showHint('SQUEEZING THROUGH...');
  },
  update(dt) {
    const A = this.active;
    // the hands: down as you go in, up again a moment after you are out
    this.lowerK += ((A ? 1 : 0) - this.lowerK) * Math.min(1, dt * (A ? 5 : 2.6));
    if (this.lowerK < 0.002) this.lowerK = 0;
    if (!A) return;
    this.t += dt;
    const k = clamp(this.t / SQUEEZE_TIME, 0, 1);
    // turn side-on going in, face the room coming out
    const want = k < 0.82 ? this.sideYaw : this.endYaw, rate = k < 0.15 ? 7 : k < 0.82 ? 12 : 6;
    Player.yaw += wrapAngle(want - Player.yaw) * Math.min(1, dt * rate);
    Player.pitch += (-0.05 - Player.pitch) * Math.min(1, dt * 5);
    // the scrape of each shuffle, the pack catching, your breath
    this.stepT -= dt;
    if (this.stepT <= 0 && k < 0.95) {
      this.stepT = SQUEEZE_TIME / 7;
      V3.copy(this.tmp, Player.body.pos); this.tmp[1] = 1.2;
      sfx('squeezeOn', this.tmp); if (gameRng() < 0.3) sfx('creak', this.tmp);
      Player.addTrauma(0.05); Particles.burst(this.tmp, 3, 'debris');
    }
    if (k > 0.3 && k < 0.34 && !this.caught) { this.caught = true; sfx('metalHit', Player.body.pos); }   // the pack snags on the edge
    if (this.t >= SQUEEZE_TIME) {
      this.active = null; this.caught = false; sfx('squeezeOut', Player.body.pos);
      if (Player.zip) Player.zip = null;
      // Mr. Morsel comes through after you (he's half your size)
      const P = Cast.plush;
      if (P && !P.hidden && P.mode === 'FOLLOW') {
        V3.set(P.pos, A.to[0] + this.dir[0] * 0.3 + this.dir[1] * 0.7, 0, A.to[1] + this.dir[1] * 0.3 - this.dir[0] * 0.7);
        P.sector = Level.sectorAt(P.pos[0], P.pos[2]);
        if (!this.said) { this.said = true; Dialogue.say('THIMBLE', '(wriggling out of the crack after you) Ow - ow - my stitches! Next time we take the door, bud. If there\'s a door.'); }
      }
    }
  },
  holding() { return !!this.active; },

  // the crevice: a list of stones [x, y, z, yaw, pitch, roll, sx, sy, sz, tint, mesh], worked out once per spot.
  // At each mouth two broken slabs of bedrock stand either side of the opening, leaning in so the gap narrows
  // toward the top like a split in a cliff, more slabs jammed above them up to the ceiling, flakes of stone
  // pushed out through the plaster round about, and scree spilled across the floor.
  rocks(S) {
    if (S.rocks) return S.rocks;
    const F = this.faces(S), A = F[0], B = F[1];
    const cx = (A.x + B.x) / 2, cz = (A.z + B.z) / 2;
    let dx = B.x - A.x, dz = B.z - A.z;
    const T = Math.hypot(dx, dz);
    if (T > 0.01) { dx /= T; dz /= T; } else { dx = -A.nx; dz = -A.nz; }
    const lx = -dz, lz = dx;
    const at = (u, s) => [cx + dx * u + lx * s, cz + dz * u + lz * s];
    let sd = S.s.id.length * 7919 + 31;
    const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const out = [];
    // (a slab's local x runs along the wall, its z out of it toward the room on side m; roll leans it sideways)
    const slab = (m, u, s, y, roll, sx, sy, sz, mesh) => {
      const p = at(u, s), yaw = Math.atan2(m * dx, m * dz);
      out.push([p[0], y, p[1], yaw + (r() - 0.5) * 0.16, (r() - 0.5) * 0.08, roll, sx, sy, sz, 0.58 + r() * 0.24, mesh || 'crag_slab']);
    };
    for (const m of [-1, 1]) {
      const uf = m * T / 2;
      // the jambs: the opening is a body wide at the floor and pinches in overhead
      for (const side of [-1, 1]) {
        const sx = 1.05 + r() * 0.2;
        slab(m, uf + m * (0.1 + r() * 0.05), side * (0.36 + 0.46 * sx), -0.04, -side * (0.07 + r() * 0.03), sx, 1.32 + r() * 0.12, 1.0 + r() * 0.2);
      }
      // stone jammed over the top of the split, up into the ceiling
      for (const side of [-1, 1]) slab(m, uf + m * (0.06 + r() * 0.05), side * (0.22 + r() * 0.1), 2.35 + r() * 0.15, side * (1.15 + r() * 0.25), 0.7 + r() * 0.15, 0.55 + r() * 0.1, 0.9);
      // broken stone pushing out through the plaster round the jambs
      for (let i = 0; i < 4; i++) {
        const side = i % 2 ? 1 : -1;
        slab(m, uf + m * 0.02, side * (1.5 + (i >> 1) * 0.4 + r() * 0.15), -0.05, side * (r() - 0.3) * 0.3, (i < 2 ? 0.6 : 0.42) + r() * 0.15, (i < 2 ? 0.55 : 0.28) + r() * 0.15, 0.45);
      }
      // scree on the floor
      for (let i = 0; i < 6; i++) {
        const p = at(uf + m * (0.3 + r() * 0.7), (r() - 0.5) * 1.6);
        out.push([p[0], -0.03, p[1], r() * 6, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5, 0.1 + r() * 0.12, 0.06 + r() * 0.07, 0.1 + r() * 0.1, 0.5 + r() * 0.25, 'chasm_rock_lo']);
      }
    }
    S.rocks = out;
    return out;
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    const R = RenderQueue, e = Player.eyePos;
    for (const S of this.spots) {
      if (!vis[S.s.sector]) continue;
      // the stone of the crevice: grey bedrock with a little warmth in it
      for (const k of this.rocks(S)) {
        if (!Sculpt.ready(k[10])) continue;
        V3.set(this.tmp, k[0], k[1] + 0.95 * k[7], k[2]);
        if (V3.dist(this.tmp, e) > 40 || !Renderer.sphereVisible(this.tmp, 1.1 * Math.max(k[6], k[7], k[8]) + 0.4)) continue;
        const q = R.trs(k[10], MAT.rock, k[0], k[1], k[2], k[3], k[4], k[5], k[6], k[7], k[8], true);
        if (q) { q.tint[0] = k[9] * 0.84; q.tint[1] = k[9] * 0.82; q.tint[2] = k[9] * 0.8; }
      }
      // (inside, the dark slit would be in your face: the stone is all there is)
      if (this.active && this.active.S === S) continue;
      for (const F of this.faces(S)) {
        const ky = Math.atan2(F.nx, F.nz), tx = Math.cos(ky), tz = -Math.sin(ky);   // (box local x runs along the wall)
        const at = (u, y, o) => [F.x + tx * u + F.nx * o, y, F.z + tz * u + F.nz * o];
        // the slit: near-black, a body wide, narrowing at the top and bottom
        for (const [y, h, w] of [[1.1, 2.2, 0.8], [2.4, 0.5, 0.5], [0.06, 0.12, 0.8]]) {
          const p = at(0, y, 0.004); const q = R.trs('box', MAT.rubber, p[0], p[1], p[2], ky, 0, 0, w, h, 0.03, false);
          if (q) { q.tint[0] = q.tint[1] = q.tint[2] = 0.08; }
        }
        // hairline cracks running out across the plaster from where the stone broke through
        let sd = S.s.id.length * 613 + (F.nx > 0 ? 5 : 3);
        const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < 8; i++) {
          const side = i % 2 ? 1 : -1, y = 1.4 + r() * 1.5, w = 0.25 + r() * 0.35;
          const p = at(side * (1.2 + w * 0.45 + r() * 0.3), y, 0.003);
          const q = R.trs('box', MAT.rubber, p[0], p[1], p[2], ky, 0, side * (0.9 + r() * 1.2), 0.012, w, 0.004, false);
          if (q) { q.tint[0] = q.tint[1] = q.tint[2] = 0.3; }
        }
      }
    }
  }
};
