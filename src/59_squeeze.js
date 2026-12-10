// =====================================================================================
// SQUEEZE SPACES: cracks in the walls just wide enough to sidle through
//   A split in a wall where the building has shifted: a dark slit a body wide, broken tiles and concrete
//   round its edges, rubble at its foot. Walk up to either side and [E] SQUEEZE THROUGH: you turn side-on
//   to the wall and shuffle through in short steps, the walls scraping your shoulders and the pack, your
//   breath loud in the dark, and come out facing the room on the other side. Mr. Morsel squeezes in after
//   you. The hands stay docked on the way through.
//   Each spot is two floor points, one either side of a solid wall (a: [x, z], b: [x, z]); the crack is
//   drawn where the line between them meets the wall's two faces (found with a ray).
//   Colours: the slit is the near-black rubber, the broken edges and the rubble plain concrete, tinted.
// =====================================================================================
const SQUEEZE_SPOTS = [
  // the morgue's north wall into the trauma ward: the tiles split where the ceiling came down (once you
  // carry the 4.0 - before that the wing keeps you in the ward)
  { id: 'morgue', sector: 8, a: [18.7, -235.35], b: [18.7, -233.15], gate: () => !(typeof Prologue !== 'undefined' && Prologue.on() && Prologue.part < 3) }
];
const SQUEEZE_TIME = 3.4;

const Squeeze = {
  active: null, t: 0, prompt: '', target: null, stepT: 0, said: false,
  tmp: V3.create(), tmp2: V3.create(), hit: { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null },
  spots: [],
  build() {
    this.spots = SQUEEZE_SPOTS.map(s => ({ s, faces: null }));
  },
  reset() { this.active = null; this.t = 0; this.prompt = ''; this.target = null; },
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
    sfx('crateScrape', V3.set(this.tmp, T.from[0], 1.2, T.from[1]));
    GrabPack.showHint('SQUEEZING THROUGH...');
  },
  update(dt) {
    const A = this.active;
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
      sfx('crateScrape', this.tmp); if (gameRng() < 0.5) sfx('creak', this.tmp);
      Player.addTrauma(0.05); Particles.burst(this.tmp, 3, 'debris');
    }
    if (k > 0.3 && k < 0.34 && !this.caught) { this.caught = true; sfx('metalHit', Player.body.pos); }   // the pack snags on the edge
    if (this.t >= SQUEEZE_TIME) {
      this.active = null; this.caught = false;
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

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    const R = RenderQueue;
    for (const S of this.spots) {
      if (!vis[S.s.sector]) continue;
      for (const F of this.faces(S)) {
        const ky = Math.atan2(F.nx, F.nz), tx = Math.cos(ky), tz = -Math.sin(ky);   // (box local x runs along the wall)
        const at = (u, y, o) => [F.x + tx * u + F.nx * o, y, F.z + tz * u + F.nz * o];
        // the slit: near-black, a body wide, narrowing at the top and bottom
        for (const [y, h, w] of [[0.95, 1.5, 0.36], [1.9, 0.5, 0.24], [2.3, 0.4, 0.12], [0.12, 0.24, 0.26]]) {
          const p = at(0, y, 0.004); const q = R.trs('box', MAT.rubber, p[0], p[1], p[2], ky, 0, 0, w, h, 0.03, false);
          if (q) { q.tint[0] = q.tint[1] = q.tint[2] = 0.08; }
        }
        // broken edges: jagged chunks of the wall's skin, pushed out a little, all round the slit
        let sd = S.s.id.length * 977 + (F.nx > 0 ? 13 : 7);
        const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < 14; i++) {
          const side = i % 2 ? 1 : -1, y = 0.15 + (i >> 1) * 0.34 + r() * 0.12, half = y < 0.3 ? 0.13 : y > 2.0 ? 0.07 + (2.5 - y) * 0.1 : 0.18;
          const p = at(side * (half + 0.03 + r() * 0.04), y, 0.02 + r() * 0.03);
          const q = R.trs('box', MAT.concrete, p[0], p[1], p[2], ky + (r() - 0.5) * 0.4, (r() - 0.5) * 0.5, (r() - 0.5) * 0.8, 0.06 + r() * 0.08, 0.08 + r() * 0.1, 0.03 + r() * 0.04, false);
          if (q) { const g = 0.72 + r() * 0.25; q.tint[0] = g; q.tint[1] = g * 0.98; q.tint[2] = g * 0.95; }
        }
        // a crack running up the wall above it, and rubble at its foot
        for (let i = 0; i < 4; i++) { const p = at((r() - 0.5) * 0.12, 2.55 + i * 0.22, 0.006); const q = R.trs('box', MAT.rubber, p[0], p[1], p[2], ky, 0, (r() - 0.5) * 0.9, 0.025, 0.26, 0.01, false); if (q) { q.tint[0] = q.tint[1] = q.tint[2] = 0.2; } }
        for (let i = 0; i < 6; i++) {
          const p = at((r() - 0.5) * 0.9, 0.04, 0.12 + r() * 0.35);
          const q = R.trs('box', MAT.concrete, p[0], p[1], p[2], r() * 6, r() * 0.6, r() * 0.6, 0.06 + r() * 0.1, 0.05 + r() * 0.06, 0.07 + r() * 0.09, true);
          if (q) { const g = 0.6 + r() * 0.3; q.tint[0] = g; q.tint[1] = g; q.tint[2] = g * 0.96; }
        }
      }
    }
  }
};
