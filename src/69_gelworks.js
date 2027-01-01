// =====================================================================================
// GELWORKS: what the rose gel does out in the levels, and what you do with it.
//   POOLS   - gel that has leaked across a floor. It grabs your boots: you wade at half speed and every step is
//             a loud squelch. FIRE burns a pool away for good; ICE sets it hard and slippery for a while.
//   WEBS    - ropes of it strung across a doorway. FIRE burns through them (or ICE, then a PRESSURE blast).
//   FALLS   - gel pouring from a broken pipe over a ledge. Soft, it is a slope nobody can stand on. Freeze it with
//             ICE and it is a staircase, until it thaws.
//   A SCOOP - a tap on a gel tank and a glass can to fill at it. Pour the can into a wound-down tin mouse and it
//             wakes up, runs in under the bars of a stock cage and lets the catch off from the inside; then the
//             scoop wears out and it winds down again. (It is how every toy in the building was woken.)
// The meshes are sculpted once and shared; everything here moves by tint, scale and colliders.
// Source: [ASSUMED] gel colours from ElementKit's plug (rose and orange-amber over a dark wine body; frozen pale
// blue), the mouse in tin red and cream paint, glass can with a steel lid.
// =====================================================================================
const GEL_ICE = 16;      // seconds a frozen pool or fall stays hard
const GEL_SPOTS = {
  // sector, x, z, radius across x, radius across z, turn
  pools: [
    [1, 183.4, -279.9, 1.0, 0.8, 0.4], [1, 176.9, -276.5, 0.75, 0.6, 2.0],
    [2, -17.3, -86.7, 1.15, 0.8, 0.7], [2, -16.4, -83.1, 0.7, 0.6, 2.4], [2, 16.8, -69.8, 0.95, 0.75, 1.2],
    [3, 0.75, -141.4, 0.75, 0.55, 0.2], [3, -0.95, -148.3, 0.8, 0.6, 1.7], [3, 0.7, -157.6, 0.8, 0.6, 2.9], [3, -3.7, -126.4, 0.8, 0.6, 0.9],
    [4, -33.9, -285.1, 1.2, 0.85, 1.5], [4, -31.6, -291.2, 0.9, 0.7, 0.3], [4, -25.9, -268.4, 0.9, 0.75, 2.2],
    [5, -9.9, -385.4, 0.8, 0.65, 0.5]
  ],
  // sector, x, z, along x (else along z), width, height
  webs: [[1, 158.3, -253.3, true, 1.2, 2.2], [2, 16, -57.7, false, 1.4, 2.2], [5, 0, -356.65, false, 1.5, 2.4]],
  // sector, the lip (x, z), which way it runs down (dx), height, length, width, the pipe's height over the lip
  falls: [[3, -7.6, -127.15, 1, 2.3, 3.5, 1.5, 1.5], [4, -30.82, -269.05, 1, 3.6, 4.6, 1.7, 2.4]],
  // sector, x, z, the way it faces (nx, nz)
  taps: [[2, -18.18, -85, 1, 0], [5, -8, -386.38, 0, 1]],
  // the stock cages: their box, the side with the door (its span along x or z), where the mouse waits and its run
  // (the last point but one is the hole under the bars, the last is the catch)
  cages: [
    { S: 2, x0: 22.6, x1: 25.98, z0: -109.98, z1: -106.9, door: { x: 22.6, a: -109.0, b: -107.9 }, hole: { z: -106.9, a: 24.0, b: 24.5 },
      run: [[15.9, -95.5], [21.9, -95.3], [24.0, -97.6], [24.25, -106.3], [24.25, -107.3], [23.0, -107.75]] },
    { S: 5, x0: -39.98, x1: -36.9, z0: -343.2, z1: -340.02, door: { z: -343.2, a: -38.9, b: -37.8 }, hole: { x: -36.9, a: -341.7, b: -341.2 },
      run: [[-35.1, -345.2], [-35.2, -342.2], [-36.3, -341.45], [-37.4, -341.45], [-37.65, -342.8]] }
  ]
};

const Gel = {
  pools: [], webs: [], falls: [], taps: [], cages: [], can: 0, pour: null, prompt: '', target: null, said: {}, squelchT: 0, slide: false,
  tmp: V3.create(), a: V3.create(), b: V3.create(),

  // ---------------------------------------------------------------- the level geometry (from Level.build)
  build(L) {
    this.pools = GEL_SPOTS.pools.map(([S, x, z, rx, rz, yaw]) => ({ S, x, z, rx, rz, yaw, ice: 0, burn: -1, gone: false }));
    this.webs = GEL_SPOTS.webs.map(([S, x, z, ax, w, h]) => {
      const b = ax ? L.breakable(S, x - w / 2, 0, z - 0.14, x + w / 2, h, z + 0.14, 'gel') : L.breakable(S, x - 0.14, 0, z - w / 2, x + 0.14, h, z + w / 2, 'gel');
      b.frozenT = 0; const W = { S, x, z, ax, w, h, b, burn: -1 }; b.web = W; return W;
    });
    this.falls = GEL_SPOTS.falls.map(([S, x, z, dx, h, len, w, up]) => {
      const F = { S, x, z, dx, h, len, w, up, ice: 0, steps: [], block: null, n: Math.ceil(h / 0.33) };
      const box = (u0, u1, y1) => Physics.addBox(Math.min(x + dx * u0, x + dx * u1), 0, z - w / 2, Math.max(x + dx * u0, x + dx * u1), y1, z + w / 2, LAYER.WORLD_STATIC, SURFACE.CONCRETE, -1, true, S);
      F.block = box(0, len * 0.8, h * 0.95);
      for (let i = 0; i < F.n; i++) { const c = box(len * i / F.n, len * (i + 1) / F.n, h * (1 - i / F.n)); c.enabled = false; F.steps.push(c); }
      // the broken pipe it comes from: down out of the roof, an elbow, a torn mouth over the lip
      const px = x - dx * 0.55, y = h + up;
      L.pipeY(S, px, z, y, y + 6 > 29 ? 29.9 : S === 3 ? 4.5 : y + 6, 0.17); L.pipeX(S, Math.min(px, x - dx * 0.1), Math.max(px, x - dx * 0.1), y, z, 0.17);
      L.builders[S].torus(px, y + 0.35, z, 0.18, 0.045, 16, 6, MAT.steel);
      L.light(S, x + dx * len * 0.45, h * 0.75 + 0.9, z + 0.9, [1.0, 0.42, 0.45], 1.1, 4.5, 0, 'none', 0.25);
      return F;
    });
    this.taps = GEL_SPOTS.taps.map(([S, x, z, nx, nz]) => {
      // a gauge glass of gel up the tank, the brass tap under it, a slatted stand for the can
      const p = (o, s) => [x + nx * o + nz * s, z + nz * o + nx * s];
      const bx = (o0, o1, s0, s1, y0, y1, m, solid) => { const a = p(o0, s0), b = p(o1, s1); (solid ? L.solid(S, Math.min(a[0], b[0]), y0, Math.min(a[1], b[1]), Math.max(a[0], b[0]), y1, Math.max(a[1], b[1]), m, SURFACE.METAL) : L.geom(S, a[0], y0, a[1], b[0], y1, b[1], m)); };
      bx(-0.12, 0.06, -0.16, 0.16, 1.32, 2.2, MAT.steel); bx(0.06, 0.075, -0.1, 0.1, 1.38, 2.14, MAT.gel);
      bx(-0.1, 0.2, -0.035, 0.035, 1.12, 1.19, MAT.copper); bx(0.13, 0.2, -0.03, 0.03, 1.0, 1.12, MAT.copper); bx(0.02, 0.06, -0.1, 0.1, 1.17, 1.22, MAT.rubberRed);
      bx(0.0, 0.36, -0.2, 0.2, 0.0, 0.6, MAT.steel, true); bx(-0.01, 0.37, -0.21, 0.21, 0.6, 0.63, MAT.grating);
      const q = p(0.165, 0);
      return { S, x: q[0], z: q[1], nx, nz, y: 0.63, fill: -1 };
    });
    this.cages = GEL_SPOTS.cages.map((D, i) => {
      const S = D.S, H = 2.5, bar = (x, z, y0) => L.pipeY(S, x, z, y0 || 0, H, 0.016, MAT.steel);
      // two walls of bars on a steel frame, a mesh roof, a low hole knocked through the bottom of one of them
      const side = (alongX, c, a, b, gap, hole) => {
        const g = (u0, u1, y0, y1, m) => alongX ? L.geom(S, u0, y0, c - 0.03, u1, y1, c + 0.03, m) : L.geom(S, c - 0.03, y0, u0, c + 0.03, y1, u1, m);
        for (let u = a + 0.02; u <= b; u += 0.14) { if (gap && u > gap.a && u < gap.b) continue; const lo = hole && u > hole.a && u < hole.b ? 0.5 : 0; alongX ? bar(u, c, lo) : bar(c, u, lo); }
        g(a, b, H - 0.06, H, MAT.steel);
        const runs = [[a, b]]; const cut = q => { const r = runs.pop(); runs.push([r[0], q.a], [q.b, r[1]]); };
        if (gap) cut(gap); if (hole) cut(hole);
        for (const [u0, u1] of runs) { g(u0, u1, 0, 0.07, MAT.steel); g(u0, u1, 1.1, 1.15, MAT.steel); }
        if (hole) { g(hole.a - 0.03, hole.b + 0.03, 0.46, 0.52, MAT.steel); g(hole.a - 0.03, hole.b + 0.03, 1.1, 1.15, MAT.steel); }
        const solid = (u0, u1, y0) => alongX ? L.solid(S, u0, y0, c - 0.04, u1, H, c + 0.04, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true) : L.solid(S, c - 0.04, y0, u0, c + 0.04, H, u1, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
        if (gap) { solid(a, gap.a, 0); solid(gap.b, b, 0); solid(gap.a, gap.b, 2.2); g(gap.a, gap.b, 2.14, 2.2, MAT.steel); g(gap.a - 0.05, gap.a, 0, 2.2, MAT.steel); g(gap.b, gap.b + 0.05, 0, 2.2, MAT.steel); } else solid(a, b, 0);
      };
      const d = D.door, h = D.hole;
      side(true, S === 2 ? D.z1 : D.z0, D.x0, D.x1, d.z !== undefined ? d : null, h.z !== undefined ? h : null);
      side(false, S === 2 ? D.x0 : D.x1, D.z0, D.z1, d.x !== undefined ? d : null, h.x !== undefined ? h : null);
      L.geom(S, D.x0, H, D.z0, D.x1, H + 0.04, D.z1, MAT.grating);
      const door = d.x !== undefined ? Physics.addBox(d.x - 0.05, 0, d.a, d.x + 0.05, 2.14, d.b, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, S) : Physics.addBox(d.a, 0, d.z - 0.05, d.b, 2.14, d.z + 0.05, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, S);
      // what the cage keeps: cartons, a crate with the find on it
      const cx = S === 2 ? 25.2 : -39.2, cz = S === 2 ? -109.1 : -340.9;
      L.crate(S, cx, cz, 0.7, 1); L.geom(S, cx - 0.35, 0, S === 2 ? cz + 0.75 : cz - 1.35, cx + 0.3, 0.42, S === 2 ? cz + 1.3 : cz - 0.8, MAT.canvas);
      L.light(S, (D.x0 + D.x1) / 2, 2.2, (D.z0 + D.z1) / 2, [1.0, 0.8, 0.55], 1.1, 4, 0, 'none', 0.25);
      this.loot(S, GEL_LOOT.cages[i], [cx, 0.72, cz], 'gel:' + i);
      const r0 = D.run[0], r1 = D.run[1];
      return { S, D, door, i, open: 0, m: { st: 0, t: 0, k: 1, x: r0[0], z: r0[1], yaw: Math.atan2(-(r1[0] - r0[0]), -(r1[1] - r0[1])) + 0.5, life: 0, key: 0, sp: 0, by: 0, step: 0 } };
    });
    GEL_SPOTS.falls.forEach((f, i) => this.loot(f[0], GEL_LOOT.falls[i], f[0] === 3 ? [-13.6, 2.32, -127.2] : [-37.2, 3.62, -265.2], null));
    this.loot(1, GEL_LOOT.webs[0], [160.2, 0.77, -258.1], null); this.loot(5, GEL_LOOT.webs[1], [5.0, 0.98, -350.4], null);
  },
  loot(S, item, pos, lockIf) { if (item) PICKUP_SPOTS.push(Object.assign({ sector: S, pos, lockIf }, item)); },

  // ---------------------------------------------------------------- state
  reset() {
    for (const p of this.pools) { p.ice = 0; p.burn = -1; p.gone = false; }
    for (const w of this.webs) { w.burn = -1; w.b.frozenT = 0; }
    for (const f of this.falls) this.harden(f, 0);
    for (const t of this.taps) t.fill = -1;
    for (const c of this.cages) this.wound(c);
    this.can = 0; this.pour = null; this.said = {}; this.prompt = ''; this.target = null; this.slide = false;
  },
  wound(c) { const m = c.m, r = c.D.run; c.open = 0; c.door.enabled = true; m.st = 0; m.t = 0; m.k = 1; m.x = r[0][0]; m.z = r[0][1]; m.yaw = Math.atan2(-(r[1][0] - m.x), -(r[1][1] - m.z)) + 0.5; m.life = 0; m.sp = 0; },
  // after a checkpoint is loaded: a cage whose find has been taken stands open, its mouse wound down inside
  sync() {
    for (const c of this.cages) if (Gear.pickups.some(p => p.lockIf === 'gel:' + c.i && p.taken) && c.m.st < 5) { const r = c.D.run, e = r[r.length - 1]; c.open = 1; c.door.enabled = false; c.m.st = 6; c.m.t = 99; c.m.x = e[0]; c.m.z = e[1]; }
  },
  isOpen(i) { const c = this.cages[i]; return !!c && c.open > 0.5; },
  harden(f, sec) {
    f.ice = sec; const on = sec > 0; for (const c of f.steps) c.enabled = on;
    // (never close it round you: the soft slope only comes back once you are clear of it)
    f.block.enabled = !on && !this.on(f, 0.35);
  },
  on(f, pad) { const b = Player.body.pos, u = (b[0] - f.x) * f.dx; return u > -pad * 0.5 && u < f.len * 0.8 + pad && Math.abs(b[2] - f.z) < f.w / 2 + pad && b[1] < f.h - 0.05; },

  // the CONDUIT let its element go at pos: returns how much it touched
  burst(el, pos) {
    let n = 0; const cold = el === 'ICE';
    for (const p of this.pools) {
      if (p.gone || p.burn >= 0 || Math.hypot(pos[0] - p.x, pos[2] - p.z) > Math.max(p.rx, p.rz) + 0.9 || pos[1] > 1.4) continue;
      n++; V3.set(this.tmp, p.x, 0.15, p.z);
      if (cold) { p.ice = GEL_ICE; sfx('iceBurst', this.tmp); Particles.burst(this.tmp, 14, 'steam'); }
      else { p.burn = 0; sfx('flameBurst', this.tmp); sfx('gelSizzle', this.tmp); }
    }
    for (const w of this.webs) {
      if (w.b.broken || w.burn >= 0) continue;
      const dx = Math.max(0, Math.abs(pos[0] - w.b.c[0]) - w.b.h[0]), dz = Math.max(0, Math.abs(pos[2] - w.b.c[2]) - w.b.h[2]);
      if (Math.hypot(dx, dz) > 1.2 || pos[1] > w.h + 0.6) continue;
      n++; V3.set(this.tmp, w.x, 1.1, w.z);
      if (cold) { w.b.frozenT = GEL_FREEZE; sfx('iceBurst', this.tmp); Particles.burst(this.tmp, 16, 'steam'); GrabPack.showHint('FROZEN SOLID - clamp the PRESSURE hand on and blast it before it thaws'); }
      else { w.burn = 0; sfx('flameBurst', this.tmp); sfx('gelSizzle', this.tmp); Lights.pulse(this.tmp, 1.0, 0.5, 0.15, 5, 4, 1.2, 0); GrabPack.showHint('THE STRANDS SHRIVEL IN THE HEAT'); }
    }
    for (const f of this.falls) {
      const u = (pos[0] - f.x) * f.dx; if (u < -0.8 || u > f.len + 0.9 || Math.abs(pos[2] - f.z) > f.w / 2 + 0.9 || pos[1] > f.h + 0.8) continue;
      n++; V3.set(this.tmp, f.x + f.dx * f.len * 0.5, f.h * 0.5, f.z);
      if (cold) { this.harden(f, GEL_ICE); sfx('iceBurst', this.tmp); sfx('iceCreak', this.tmp); for (let k = 0; k < 4; k++) { V3.set(this.b, f.x + f.dx * f.len * (0.15 + k * 0.23), f.h * (0.85 - k * 0.23), f.z); Particles.burst(this.b, 9, 'steam'); } GrabPack.showHint('IT SETS LIKE A STAIRCASE - climb it before it thaws'); }
      else { sfx('gelSizzle', this.tmp); GrabPack.showHint('MORE POURS DOWN IN ITS PLACE - fire won\'t stop this. Freeze it'); }
    }
    return n;
  },
  // a hand thrown at a web (from ElementKit.gelHit); true when it was one of ours
  hit(b) {
    if (!b.web) return false;
    GrabPack.showHint(b.frozenT > 0 ? 'FROZEN SOLID - clamp the PRESSURE hand on and blast it before it thaws' : 'ROPES OF GEL - your hand comes back sticky. Burn it: FIRE in the CONDUIT (the flame beacon)');
    if (this.tell('web')) Dialogue.say('THIMBLE', 'Ropes of the stuff, right across the door. Gel burns, bud. Find the beacon with the flame on it.', DLG_TEACH);
    return true;
  },
  // a word from whoever is with you, once
  tell(k, who) {
    if (who) k += 'P'; if (this.said[k]) return false; const P = Cast.plush, b = Player.body.pos;
    if (!who && !(P && !P.hidden && Math.hypot(P.pos[0] - b[0], P.pos[2] - b[2]) < 14)) return false;
    if (who && !Escape.riding()) return false;
    return this.said[k] = true;
  },

  // ---------------------------------------------------------------- [E]: the tap and the mouse
  use(pressed) {
    this.prompt = ''; this.target = null;
    if (!Game.isGameplay() || this.pour) return;
    const S = Streaming.current, e = Player.eyePos, f = Renderer.camFwd;
    const look = (x, y, z, r) => { V3.set(this.tmp, x - e[0], y - e[1], z - e[2]); const d = V3.len(this.tmp); return d < r && V3.dot(this.tmp, f) / d > 0.8; };
    for (const t of this.taps) if (t.S === S && t.fill < 0 && !this.can && look(t.x, 0.85, t.z, 2.1)) {
      this.prompt = '[E] FILL THE CAN'; if (pressed) { t.fill = 0; sfx('gearRatchet', V3.set(this.tmp, t.x, 1.1, t.z)); if (this.tell('tap')) Dialogue.say('THIMBLE', 'Careful with that. It\'s not paint. It\'s what they woke us up with.', DLG_BARK); }
    }
    for (const c of this.cages) if (c.S === S && c.m.st === 0 && look(c.m.x, 0.3, c.m.z, 2.3)) {
      this.prompt = this.can ? '[E] POUR IN THE GEL' : 'A TIN MOUSE, RUN DOWN. Its tank is dry';
      if (!this.can) if (this.tell('dry')) Dialogue.say('THIMBLE', 'Oh, look at him. Dry as a bone. Somebody ought to fill him up, bud. There\'ll be a tap on one of the tanks.', DLG_BARK);
      if (pressed && this.can) { this.can = 0; this.pour = { c, t: 0 }; sfx('gelPour', V3.set(this.tmp, c.m.x, 0.5, c.m.z)); }
    }
  },

  // ---------------------------------------------------------------- per frame
  update(dt) {
    const b = Player.body.pos, S = Streaming.current, live = Game.isGameplay();
    // the pools under your feet
    this.squelchT -= dt; let slide = false;
    for (const p of this.pools) {
      if (p.burn >= 0) {
        p.burn += dt; if (p.S === S && gameRng() < dt * 26) { V3.set(this.tmp, p.x + (gameRng() - 0.5) * p.rx * 1.5, 0.1, p.z + (gameRng() - 0.5) * p.rz * 1.5); Particles.burst(this.tmp, 1, gameRng() < 0.7 ? 'flame' : 'ember'); if (gameRng() < 0.3) Particles.burst(this.tmp, 1, 'steam'); }
        if (p.burn > 2.4) { p.burn = -1; p.gone = true; } continue;
      }
      if (p.ice > 0) p.ice = Math.max(0, p.ice - dt);
      if (p.gone || p.S !== S || !live || b[1] > 0.4) continue;
      const c = Math.cos(p.yaw), s = Math.sin(p.yaw), dx = b[0] - p.x, dz = b[2] - p.z, u = (dx * c - dz * s) / p.rx, v = (dx * s + dz * c) / p.rz;
      if (u * u + v * v > 0.85) continue;
      if (p.ice > 0) { slide = true; continue; }
      Player.gelT = 0.18;
      if (this.tell('pool')) Dialogue.say('THIMBLE', 'Eugh, mind your feet! That stuff grabs hold.', DLG_BARK);
      const mv = Math.hypot(Player.body.vel[0], Player.body.vel[2]);
      if (mv > 0.4 && this.squelchT <= 0) { this.squelchT = 0.52; V3.set(this.tmp, b[0], 0.05, b[2]); sfx('gelSquelch', this.tmp); EventBus.emit(EV.NOISE, b[0], 0, b[2], 11, 0); }
    }
    if (slide !== this.slide) { this.slide = slide; Player.traction = slide ? 0.12 : 1; }
    // webs: shrivelling, or thawing
    for (const w of this.webs) {
      if (w.b.broken) continue;
      if (w.burn >= 0) {
        w.burn += dt; const k = w.burn / 1.9;
        if (w.S === S && gameRng() < dt * 40) { const o = (gameRng() - 0.5) * w.w; V3.set(this.tmp, w.x + (w.ax ? o : 0), w.h * (0.1 + gameRng() * 0.85 * (1 - k * 0.6)), w.z + (w.ax ? 0 : o)); Particles.burst(this.tmp, 1, gameRng() < 0.65 ? 'flame' : gameRng() < 0.6 ? 'ember' : 'steam'); }
        if (k >= 1) { w.b.broken = true; w.b.collider.enabled = false; V3.set(this.tmp, w.x, 0.3, w.z); sfx('gelSquelch', this.tmp); }
      } else if (w.b.frozenT > 0) { w.b.frozenT = Math.max(0, w.b.frozenT - dt); if (!w.b.frozenT && w.S === S) GrabPack.showHint('IT THAWED - freeze it again'); }
      else if (w.S === S && live && Math.hypot(b[0] - w.x, b[2] - w.z) < 3.4) if (this.tell('web')) Dialogue.say('THIMBLE', 'Ropes of the stuff, right across the door. Gel burns, bud. Find the beacon with the flame on it.', DLG_TEACH);
    }
    // falls: they hold while they are frozen, creak at the end, and go
    for (const f of this.falls) {
      if (f.ice > 0) {
        const was = f.ice; f.ice = Math.max(0, f.ice - dt); V3.set(this.tmp, f.x + f.dx * f.len * 0.5, f.h * 0.5, f.z);
        if (was > 3 && f.ice <= 3 && f.S === S) { sfx('iceCreak', this.tmp); if (this.on(f, 0.2)) GrabPack.showHint('IT\'S GOING SOFT'); }
        if (!f.ice) { this.harden(f, 0); if (f.S === S) { sfx('gelSquelch', this.tmp); sfx('gelPour', this.tmp); } }
      } else {
        const on = this.on(f, 0.3); f.block.enabled = !on;
        if (on && f.S === S) { Player.gelT = 0.2; b[0] += f.dx * dt * 1.5; }
        if (f.S === S && live && !on && Math.hypot(b[0] - (f.x + f.dx * f.len), b[2] - f.z) < 5) if (this.tell('fall')) Dialogue.say('THIMBLE', 'It\'s pouring right over the edge up there. Freeze that, bud, and you\'ve got yourself some stairs.', DLG_BARK);
      }
      if (Streaming.visible[f.S] && f.ice <= 0 && gameRng() < dt * 5) { V3.set(this.tmp, f.x - f.dx * 0.05, f.h + 0.15, f.z + (gameRng() - 0.5) * 0.3); if (gameRng() < 0.25 && f.S === S) sfx('gelDrip', this.tmp); }
    }
    // the can filling under the tap: then it is in your hands
    for (const t of this.taps) if (t.fill >= 0) {
      const was = t.fill; t.fill += dt; V3.set(this.tmp, t.x, 0.8, t.z);
      if (was < 0.35 && t.fill >= 0.35) sfx('gelPour', this.tmp);
      if (t.fill > 2.5) { t.fill = -1; this.can = 1; sfx('pickup'); sfx('metalTap', this.tmp); GrabPack.showHint('A CAN OF ROSE GEL - somebody could use a scoop of this'); }
    }
    // pouring it in
    if (this.pour) {
      const P = this.pour, m = P.c.m; P.t += dt;
      if (P.t > 2.3) { this.pour = null; m.st = 1; m.t = 0; sfx('metalTap', V3.set(this.tmp, m.x, 0.4, m.z)); }
    }
    for (const c of this.cages) this.mouse(c, dt, S);
  },
  // the mouse: 0 run down, 1 shivering awake, 2 running, 3 working the catch, 4 coming out to look at you, 5 pleased
  // with itself, 6 wound down again
  mouse(c, dt, S) {
    const m = c.m, r = c.D.run, P = V3.set(this.a, m.x, 0.2, m.z); if (m.st === 0) return;
    const was = m.t; m.t += dt; m.key += dt * (m.st === 6 ? 0 : m.st === 1 ? 4 * clamp(m.t, 0, 1) : m.st === 2 ? 13 : 5);
    const near = S === c.S, at = s => was < s && m.t >= s;
    const turn = (x, z, k) => { const w = Math.atan2(-(x - m.x), -(z - m.z)); m.yaw += wrapAngle(w - m.yaw) * Math.min(1, dt * k); };
    if (m.st < 6) m.life = damp(m.life, 1, 1.6, dt);
    if (m.st === 1) {
      if (at(0.5) || at(1.0) || at(1.3)) sfx('dollTick', P);
      if (at(1.5)) { sfx('tinSqueak', P); if (this.tell('wake')) Dialogue.say('THIMBLE', 'One scoop. That\'s all it ever took. One scoop, and there\'s somebody home.', DLG_BARK); if (this.tell('wake', true)) Dialogue.say('MARIGOLD', 'That was the first thing I ever felt, you know. Cold. And then everything, all at once.', DLG_BARK); }
      if (m.t > 1.5) turn(Player.body.pos[0], Player.body.pos[2], 5);
      if (m.t > 3.2) { m.st = 2; m.t = 0; m.k = 1; sfx('tinSqueak', P); }
    } else if (m.st === 2 || m.st === 4) {
      const q = m.st === 4 ? [(c.D.door.x !== undefined ? c.D.door.x - 0.9 : (c.D.door.a + c.D.door.b) / 2), (c.D.door.z !== undefined ? c.D.door.z - 0.9 : (c.D.door.a + c.D.door.b) / 2)] : r[m.k];
      const dx = q[0] - m.x, dz = q[1] - m.z, d = Math.hypot(dx, dz), v = m.st === 4 ? 1.1 : 3.1;
      m.sp = damp(m.sp, v * clamp(0.35 + d, 0, 1), 5, dt); turn(q[0], q[1], 9);
      const s = Math.min(d, m.sp * dt); if (d > 1e-4) { m.x += dx / d * s; m.z += dz / d * s; }
      m.step -= dt; if (m.step <= 0) { m.step = 0.16; if (near) sfx('tinWheel', P); }
      if (d < 0.08) { if (m.st === 4) { m.st = 5; m.t = 0; m.sp = 0; } else if (++m.k >= r.length) { m.st = 3; m.t = 0; m.sp = 0; } }
    } else if (m.st === 3) {
      const D = c.D.door; turn(D.x !== undefined ? D.x : (D.a + D.b) / 2, D.z !== undefined ? D.z : (D.a + D.b) / 2, 8);
      if (at(0.5) || at(0.8) || at(1.1)) sfx('metalTap', P);
      if (at(1.5)) { sfx('lever', P); c.door.enabled = false; if (near) GrabPack.showHint('IT LET THE CATCH OFF FROM THE INSIDE'); }
      if (m.t > 2.4) { m.st = 4; m.t = 0; sfx('tinSqueak', P); }
    } else if (m.st === 5) {
      turn(Player.body.pos[0], Player.body.pos[2], 4);
      if (at(1.0) || at(4.0)) sfx('tinSqueak', P);
      if (m.t > 9) { m.st = 6; m.t = 0; }
    } else if (m.st === 6) {
      m.life = damp(m.life, 0, 0.9, dt);
      if (at(0.2) || at(0.7) || at(1.4) || at(2.4)) sfx('dollTick', P);
      if (at(2.8)) { if (this.tell('dry2')) Dialogue.say('THIMBLE', 'And there he goes. One scoop doesn\'t last. They gave Oliver a whole tank.', DLG_BARK); if (this.tell('dry2', true)) Dialogue.say('MARIGOLD', 'Good night, little one. You did so well.', DLG_BARK); }
    }
    if (m.st >= 3 && !c.door.enabled) c.open = damp(c.open, 1, 2.4, dt);
  },

  // ---------------------------------------------------------------- drawn
  // the colour of a piece of gel: soft rose, hard pale blue, or charring; k varies it a little
  tint(q, ice, burn, k) {
    if (!q) return q; const w = ice > 0 && (ice > 3 || Math.sin(Game.time * 13) < 0);
    if (burn > 0) { const h = clamp(1 - burn, 0, 1); q.tint[0] = 0.25 + h; q.tint[1] = 0.12 + h * 0.4; q.tint[2] = 0.1 + h * 0.4; q.emis[0] = 0.9 * h + 0.1; q.emis[1] = 0.28 * h; q.emis[2] = 0.04; }
    else if (w) { q.tint[0] = 0.62; q.tint[1] = 0.92; q.tint[2] = 1.3; q.emis[0] = 0.02; q.emis[1] = 0.05; q.emis[2] = 0.09; }
    else { q.tint[0] = 1.25 + k * 0.12; q.tint[1] = 0.62 + k * 0.1; q.tint[2] = 0.62; q.emis[0] = 0.05; q.emis[1] = 0.012; q.emis[2] = 0.014; }
    return q;
  },
  submit(vis) {
    const R = RenderQueue, t = Game.time;
    for (const p of this.pools) {
      if (p.gone || !vis[p.S]) continue; const k = p.burn >= 0 ? clamp(1 - p.burn / 2.4, 0.05, 1) : 1, br = p.ice > 0 ? 0 : Math.sin(t * 0.9 + p.x) * 0.06;
      this.tint(R.trs('gel_pool', MAT.gel, p.x, 0.0, p.z, p.yaw, 0, 0, p.rx * (0.6 + 0.4 * k), (1 + br) * k, p.rz * (0.6 + 0.4 * k), false), p.ice, p.burn >= 0 ? p.burn / 2.4 + 0.01 : 0, Math.sin(p.x * 7));
    }
    for (const w of this.webs) {
      if (w.b.broken || !vis[w.S]) continue; const k = w.burn >= 0 ? clamp(w.burn / 1.9, 0, 1) : 0;
      this.tint(R.trs('gel_web', MAT.gel, w.x, 0, w.z, w.ax ? 0 : Math.PI / 2, 0, 0, w.w / 1.4, w.h / 2.2 * (1 - k * k * 0.75), 1 - k * 0.5), w.b.frozenT, k > 0 ? k + 0.01 : 0, 0);
    }
    for (const f of this.falls) {
      if (!vis[f.S]) continue;
      this.tint(R.trs('gel_fall', MAT.gel, f.x, 0, f.z, f.dx > 0 ? 0 : Math.PI, 0, 0, f.len / 4, f.h / 3, f.w / 1.6), f.ice, 0, 0.4);
      // the stream out of the pipe: a rope of it, swaying, thick and thin; hanging icicle-still once it is frozen
      const y0 = f.h + f.up, X = f.x - f.dx * 0.06;
      for (let i = 0; i < 5; i++) {
        const g = u => f.ice > 0 ? Math.sin(i * 2.1) * 0.03 : Math.sin(t * 2.1 + u * 5) * 0.035 * u, a0 = i / 5, a1 = (i + 1) / 5;
        V3.set(this.a, X + g(a0), y0 - (f.up - 0.02) * a0, f.z + g(a0 + 2) * 0.6); V3.set(this.b, X + g(a1), y0 - (f.up - 0.02) * a1, f.z + g(a1 + 2) * 0.6);
        this.tint(R.seg('cyl', MAT.gel, this.a, this.b, 0.125 - i * 0.012 + 0.018 * Math.sin(i * 1.9 - (f.ice > 0 ? 0 : t * 5)), true), f.ice, 0, i % 2 ? 1 : -0.5);
      }
      this.tint(R.trs('sphere', MAT.gel, X, y0, f.z, 0, 0, 0, 0.17, 0.15, 0.17, true), f.ice, 0, 0.5);
    }
    for (const T of this.taps) {
      if (!vis[T.S]) continue; const k = T.fill >= 0 ? clamp((T.fill - 0.4) / 1.8, 0, 1) : 0;
      if (!this.can) this.drawCan(T.x, T.y, T.z, 0, k);
      if (T.fill > 0.35 && T.fill < 2.25) { V3.set(this.a, T.x, 1.01, T.z); V3.set(this.b, T.x, T.y + 0.02 + k * 0.2, T.z); this.tint(R.seg('cylLow', MAT.gel, this.a, this.b, 0.014 + 0.004 * Math.sin(t * 21), false), 0, 0, 1); }
    }
    for (const c of this.cages) if (vis[c.S]) { this.drawDoor(c); this.drawMouse(c); }
    if (this.pour) {
      // the can tipped over the funnel on its back
      const P = this.pour, m = P.c.m, k = smoothstep(0.1, 0.8, P.t) * (1 - smoothstep(1.9, 2.3, P.t));
      const rx = Math.cos(m.yaw), rz = -Math.sin(m.yaw), px = m.x + rx * 0.2, pz = m.z + rz * 0.2;
      this.drawCan(px, 0.62, pz, -k * 1.9, clamp(1 - (P.t - 0.7) / 1.3, 0, 1), m.yaw);
      if (P.t > 0.75 && P.t < 2.0) { V3.set(this.a, m.x + rx * 0.045, 0.69, m.z + rz * 0.045); V3.set(this.b, m.x, 0.5, m.z); this.tint(R.seg('cylLow', MAT.gel, this.a, this.b, 0.013, false), 0, 0, 1); }
    }
  },
  // the can: a glass jar in a steel cage with a wire handle, `k` full, tipped by `roll`
  drawCan(x, y, z, roll, k, yaw) {
    const R = RenderQueue, m = this._cm || (this._cm = M4.create()), q = this._cq || (this._cq = M4.create()), o = this._co || (this._co = M4.create()); M4.compose(m, x, y, z, yaw || 0, 0, roll, 1, 1, 1);
    const part = (mesh, mat, px, py, pz, sx, sy, sz, c) => { const it = R.push(mesh, mat, true); if (!it) return null; M4.compose(o, px, py, pz, 0, 0, 0, sx, sy, sz); M4.multiply(q, m, o); it.model.set(q); if (c) { it.tint[0] = c[0]; it.tint[1] = c[1]; it.tint[2] = c[2]; } return it; };
    if (k > 0.02) this.tint(part('cyl', MAT.gel, 0, 0.014, 0, 0.078, 0.21 * k, 0.078), 0, 0, 0.5);
    part('cyl', MAT.steel, 0, 0, 0, 0.09, 0.014, 0.09, [0.8, 0.8, 0.85]); part('cyl', MAT.steel, 0, 0.23, 0, 0.09, 0.03, 0.09, [0.8, 0.8, 0.85]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; part('cylLow', MAT.steel, Math.cos(a) * 0.086, 0.01, Math.sin(a) * 0.086, 0.006, 0.22, 0.006, [0.7, 0.7, 0.75]); }
    part('torus', MAT.steel, 0, 0.26, 0, 0.05, 0.05, 0.05, [0.7, 0.7, 0.75]);
  },
  drawDoor(c) {
    // the cage's own door: a frame of bars hinged at one end, swinging out
    const R = RenderQueue, D = c.D.door, w = D.b - D.a, ax = D.z !== undefined, a = smoothstep(0, 1, c.open) * 1.75;
    const hx = ax ? D.a : D.x, hz = ax ? D.z : D.a, ux = ax ? Math.cos(a) : -Math.sin(a), uz = ax ? -Math.sin(a) : Math.cos(a), yaw = Math.atan2(-uz, ux);
    const at = (u, y, sx, sy, sz, m) => R.trs('box', m || MAT.steel, hx + ux * u, y, hz + uz * u, yaw, 0, 0, sx, sy, sz);
    at(0.03, 1.07, 0.05, 2.1, 0.05); at(w - 0.03, 1.07, 0.05, 2.1, 0.05); for (const y of [0.05, 1.12, 2.09]) at(w / 2, y, w, 0.05, 0.05);
    for (let u = 0.15; u < w - 0.08; u += 0.14) R.trs('cylLow', MAT.steel, hx + ux * u, 0.05, hz + uz * u, 0, 0, 0, 0.014, 2.05, 0.014);
    const lk = at(w - 0.1, 0.92, 0.16, 0.22, 0.09, MAT.rustIron); if (lk) lk.tint[0] = 1.2;
  },
  drawMouse(c) {
    const R = RenderQueue, m = c.m, t = Game.time, L = m.life, run = m.sp > 0.3 ? 1 : 0, sh = m.st === 1 && m.t < 1.5 ? Math.sin(t * 55) * 0.02 * clamp(m.t, 0, 1) : 0;
    const by = run * Math.abs(Math.sin(t * 17)) * 0.012, nod = (1 - L) * 0.42 + (m.st === 5 ? Math.sin(t * 7) * 0.06 : 0);
    const M = this._mm || (this._mm = M4.create()), q = this._mq || (this._mq = M4.create()), o = this._mo || (this._mo = M4.create());
    M4.compose(M, m.x + sh, by, m.z, m.yaw, run * 0.03 * Math.sin(t * 17), sh * 3, 1.25, 1.25, 1.25);
    const part = (mesh, mat, px, py, pz, yw, pt, rl, sx, sy, sz, col, emis) => { const it = R.push(mesh, mat, true); if (!it) return; M4.compose(o, px, py, pz, yw, pt, rl, sx, sy, sz); M4.multiply(q, M, o); it.model.set(q); if (col) { it.tint[0] = col[0]; it.tint[1] = col[1]; it.tint[2] = col[2]; } if (emis) { it.emis[0] = emis[0]; it.emis[1] = emis[1]; it.emis[2] = emis[2]; } };
    const V = c.S === 5 ? [0.55, 0.85, 1.25] : [1, 1, 1];
    part('tin_mouse', MAT.toyRed, 0, 0, 0, 0, 0, 0, 1, 1, 1, V);
    // its head on a pin at the neck: it hangs when it has run down
    part('tin_mouse_head', MAT.toyRed, 0, 0.2, -0.14, 0, -nod, m.st === 5 ? Math.sin(t * 2.2) * 0.18 : 0, 1, 1, 1, V);
    const cy = Math.cos(-nod), sy = Math.sin(-nod), eye = (x) => { const y = 0.05, z = -0.092; part('sphereLow', MAT.lens, x, 0.2 + y * cy - z * sy, -0.14 + y * sy + z * cy, 0, 0, 0, 0.019, 0.022, 0.015, [0.06 + L, 0.05 + L * 0.35, 0.05 + L * 0.4], [1.5 * L, 0.38 * L, 0.45 * L]); };
    eye(-0.04); eye(0.04);
    // the wind-up key on its side, the wheels, a wire tail
    part('torus', MAT.copper, 0.15, 0.19, 0.03, m.key, Math.PI / 2, 0, 0.032, 0.032, 0.032, [1.4, 1.1, 0.5]); part('cylLow', MAT.copper, 0.1, 0.19, 0.03, 0, 0, -Math.PI / 2, 0.008, 0.045, 0.008, [1.4, 1.1, 0.5]);
    for (const x of [-0.1, 0.1]) for (const z of [-0.09, 0.11]) part('cyl', MAT.rubber, x < 0 ? -0.118 : 0.096, 0.045, z, 0, 0, -Math.PI / 2, 0.045, 0.022, 0.045);
    let px = 0, py = 0.13, pz = 0.2; for (let i = 0; i < 5; i++) { const nx = px + Math.sin(t * (run ? 13 : 2) * L + i) * 0.02 * (0.3 + L), ny = py + 0.028, nz = pz + 0.05; part('sphereLow', MAT.rubber, (px + nx) / 2, (py + ny) / 2, (pz + nz) / 2, 0, 0.5, 0, 0.009, 0.009, 0.034); px = nx; py = ny; pz = nz; }
  }
};
// what is found behind the gel (a loose tape: kind 'vhs', type = the tape; see VHS in 13_vhs_ui.js)
const GEL_LOOT = {
  webs: [{ kind: 'vhs', type: 3, label: 'TAPE' }, { kind: 'vhs', type: 5, label: 'TAPE' }],
  falls: [{ kind: 'vhs', type: 7, label: 'TAPE' }, { kind: 'vhs', type: 8, label: 'TAPE' }],
  cages: [{ kind: 'vhs', type: 9, label: 'TAPE' }, { kind: 'vhs', type: 4, label: 'TAPE' }]
};

// ---------------------------------------------------------------- the sculpts
(() => {
  const G = MAT.gel, rnd = s => { let k = s; return () => { k = (k * 16807) % 2147483647; return k / 2147483647; }; };
  const parts = {
    // a pool 1 m in radius: thick in the middle, lobes running out of it, a few lumps not yet settled
    gel_pool: () => {
      const r = rnd(77), n = [{ t: 'ell', c: [0, 0, 0], r: [0.78, 0.055, 0.74], m: G, n: [0.012, 5] }];
      for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + r() * 0.4, d = 0.56 + r() * 0.24, q = 0.14 + r() * 0.13; n.push({ t: 'ell', c: [Math.cos(a) * d, 0, Math.sin(a) * d], r: [q, 0.035 + r() * 0.02, q * (0.7 + r() * 0.5)], m: G, k: 0.09 }); }
      for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = r() * 0.5; n.push({ t: 'ell', c: [Math.cos(a) * d, 0.035, Math.sin(a) * d], r: [0.09 + r() * 0.08, 0.035 + r() * 0.03, 0.08 + r() * 0.07], m: G, k: 0.07 }); }
      return SDF.mesh(n, [-1.05, -0.02, -1.05], [1.05, 0.14, 1.05], 120);
    },
    // ropes of it across a doorway 1.4 by 2.2 m: strands pulled between the jambs and the lintel, webbed where they
    // meet, beads sliding down them, a skirt of it along the sill
    gel_web: () => {
      const r = rnd(4242), n = [], W = 0.72, H = 2.2, strand = (a, b, q, sag) => { let p = a; for (let i = 1; i <= 4; i++) { const u = i / 4, w = Math.sin(u * Math.PI) * sag, c = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - w, a[2] + (b[2] - a[2]) * u]; const t0 = 1 - 0.55 * Math.sin((u - 0.25) * Math.PI), t1 = 1 - 0.55 * Math.sin(u * Math.PI); n.push({ t: 'cap', a: p, b: c, r: q * t0, r2: q * t1, m: G, k: 0.055 }); p = c; } };
      for (let i = 0; i < 9; i++) strand([-W, 0.25 + i * 0.22 + r() * 0.1, (r() - 0.5) * 0.12], [W, 0.2 + ((i * 5) % 9) * 0.22 + r() * 0.12, (r() - 0.5) * 0.12], 0.05 + r() * 0.035, 0.1 + r() * 0.1);
      for (let i = 0; i < 5; i++) strand([-0.55 + i * 0.27 + r() * 0.06, H, 0], [-0.6 + ((i * 3) % 5) * 0.29, 0.05, (r() - 0.5) * 0.15], 0.05 + r() * 0.03, 0);
      for (let i = 0; i < 14; i++) n.push({ t: 'ell', c: [(r() - 0.5) * 1.1, 0.2 + r() * 1.7, (r() - 0.5) * 0.08], r: [0.045 + r() * 0.04, 0.07 + r() * 0.06, 0.04 + r() * 0.03], m: G, k: 0.07 });
      for (let i = 0; i < 6; i++) { const y = 0.15 + i * 0.4; for (const s of [-1, 1]) n.push({ t: 'ell', c: [s * W, y + r() * 0.15, 0], r: [0.1 + r() * 0.06, 0.2 + r() * 0.1, 0.11 + r() * 0.05], m: G, k: 0.09 }); }
      for (let i = 0; i < 6; i++) n.push({ t: 'ell', c: [-0.6 + i * 0.24, 0.02, (r() - 0.5) * 0.12], r: [0.19, 0.07 + r() * 0.06, 0.2 + r() * 0.08], m: G, k: 0.09 });
      return SDF.mesh(n, [-0.84, -0.01, -0.36], [0.84, 2.3, 0.36], 150);
    },
    // a fall 3 m high, 4 m long and 1.6 m wide: it comes over the lip at x 0 and runs down to x 4 in rolls, each
    // one a rough step, with tongues of it down the sides and a spread at the foot
    gel_fall: () => {
      const r = rnd(911), n = [], N = 10;
      for (let i = 0; i < N; i++) {
        const x = (i + 0.5) / N * 4, y = 3 * (1 - (i + 0.5) / N) + 0.1;
        n.push({ t: 'box', c: [x - 0.1, y * 0.5 - 0.1, 0], h: [0.34, Math.max(0.05, y * 0.5 - 0.04), 0.5 + r() * 0.1], rr: 0.12, m: G, k: 0.2 });
        // the rolls: two or three swells side by side, none of them level with the next
        const c = 2 + (r() < 0.45 ? 1 : 0); let z = -0.62;
        for (let j = 0; j < c; j++) { const w = (1.24 / c) * (0.8 + r() * 0.4); n.push({ t: 'ell', c: [x + (r() - 0.5) * 0.2, y - 0.05 + (r() - 0.5) * 0.1, clamp(z + w / 2, -0.5, 0.5)], r: [0.22 + r() * 0.1, 0.13 + r() * 0.06, w * 0.62], m: G, k: 0.13 }); z += w; }
        for (const s of [-1, 1]) if (r() < 0.8) n.push({ t: 'cap', a: [x, y - 0.1, s * 0.56], b: [x + 0.1 + r() * 0.25, Math.max(0.05, y * (0.1 + r() * 0.4)), s * (0.64 + r() * 0.1)], r: 0.07 + r() * 0.04, r2: 0.06 + r() * 0.07, m: G, k: 0.12 });
      }
      // long tongues that ran on over the rolls, fat at the tip
      for (let i = 0; i < 9; i++) { const x = r() * 3.1, l = 0.45 + r() * 0.5, z = (r() - 0.5) * 1.0, h = u => 3 * (1 - u / 4) + 0.12; n.push({ t: 'cap', a: [x, h(x) + 0.02, z], b: [x + l, h(x + l) + 0.03, z + (r() - 0.5) * 0.2], r: 0.05, r2: 0.09 + r() * 0.05, m: G, k: 0.1 }); }
      n.push({ t: 'ell', c: [-0.15, 3.0, 0], r: [0.42, 0.13, 0.56], m: G, k: 0.16 });
      for (let i = 0; i < 9; i++) n.push({ t: 'ell', c: [3.7 + r() * 0.75, 0.0, (r() - 0.5) * 1.3], r: [0.2 + r() * 0.16, 0.08 + r() * 0.05, 0.18 + r() * 0.14], m: G, k: 0.13 });
      return SDF.mesh(n, [-0.62, -0.02, -0.84], [4.75, 3.28, 0.84], 170);
    },
    // the tin mouse: two pressed halves with the seam between them, a cream belly, painted spots, a brass funnel on
    // its back that takes the gel. The nose points -z, the wheels go on at y 0.045
    tin_mouse: () => SDF.mesh([
      { t: 'ell', c: [0, 0.14, 0.03], r: [0.098, 0.105, 0.185], m: -1 },
      { t: 'ell', c: [0, 0.095, 0.02], r: [0.09, 0.07, 0.17], m: MAT.clothCream, k: 0.004 },
      { t: 'box', c: [0, 0.14, 0.03], h: [0.0035, 0.111, 0.19], rr: 0.003, m: MAT.steel, k: 0.001 },
      { t: 'ell', c: [0, 0.14, 0.03], r: [0.094, 0.1, 0.18], m: -1 },
      { t: 'box', c: [0, 0.05, -0.09], h: [0.1, 0.007, 0.007], rr: 0.002, m: MAT.steel }, { t: 'box', c: [0, 0.05, 0.11], h: [0.1, 0.007, 0.007], rr: 0.002, m: MAT.steel },
      { t: 'cyl', c: [0, 0.262, 0.03], r: 0.024, h: 0.026, m: MAT.copper, k: 0.002 }, { t: 'tor', c: [0, 0.29, 0.03], R: 0.038, r: 0.007, m: MAT.copper, k: 0.012 }, { t: 'sph', c: [0, 0.3, 0.03], r: 0.03, op: 's', k: 0.003, sm: MAT.copper },
      ...[[0.075, 0.19, 0.1], [-0.078, 0.185, 0.09], [0.083, 0.16, -0.03], [-0.082, 0.165, -0.05], [0.06, 0.2, 0.17], [-0.05, 0.21, 0.16]].map(c => ({ t: 'sph', c, r: 0.021, m: MAT.clothCream, k: 0.001 }))
    ], [-0.13, 0.0, -0.19], [0.13, 0.32, 0.25], 128),
    tin_mouse_head: () => SDF.mesh([
      { t: 'ell', c: [0, 0.03, -0.045], r: [0.074, 0.07, 0.085], m: -1 },
      { t: 'cap', a: [0, 0.02, -0.08], b: [0, 0.005, -0.15], r: 0.045, r2: 0.018, m: -1, k: 0.025 },
      { t: 'sph', c: [0, 0.006, -0.172], r: 0.018, m: MAT.rubber, k: 0.002 },
      { t: 'cap', a: [0, 0.02, 0.0], b: [0, 0.0, 0.05], r: 0.03, m: MAT.steel, k: 0.004 },
      ...[-1, 1].flatMap(s => [
        { t: 'cyl', c: [s * 0.072, 0.115, -0.012], r: 0.056, h: 0.008, rr: 0.004, rot: [s * -0.35, Math.PI / 2, 0], m: -1, k: 0.006 },
        { t: 'cyl', c: [s * 0.071, 0.115, -0.02], r: 0.04, h: 0.005, rr: 0.002, rot: [s * -0.35, Math.PI / 2, 0], m: MAT.furMagenta, k: 0.001 },
        { t: 'box', c: [s * 0.012, -0.03, -0.135], h: [0.0085, 0.013, 0.003], rr: 0.002, m: MAT.porcelain, k: 0.001 },
        { t: 'cap', a: [s * 0.02, 0.006, -0.15], b: [s * 0.1, 0.02, -0.14], r: 0.0028, m: MAT.steel }, { t: 'cap', a: [s * 0.02, 0.0, -0.15], b: [s * 0.1, -0.012, -0.14], r: 0.0028, m: MAT.steel }
      ])
    ], [-0.14, -0.07, -0.2], [0.14, 0.19, 0.09], 128)
  };
  for (const k in parts) { SCULPTS[k] = parts[k]; SCULPT_ORDER.push(k); }
})();

// ---------------------------------------------------------------- sounds
// thick gel running out of a pipe or a can: a low glug that comes in lumps
SFX.gelPour = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 4, 0.6);
  Audio.noise(t, 1.6, 0.16, 420, 'lowpass', out);
  for (let i = 0; i < 11; i++) { const s = t + i * 0.14 + Math.random() * 0.07, f = 150 + Math.random() * 150; Audio.tone(s, 'sine', f, f * 1.9, 0.09, 0.2, out, 0.02); Audio.noise(s, 0.08, 0.16, 700, 'lowpass', out); }
};
SFX.gelDrip = function (t, pos) { const out = Audio.dest(pos, 'sfx', 3, 0.8), f = 240 + Math.random() * 160; Audio.tone(t, 'sine', f, f * 2.1, 0.07, 0.14, out, 0.01); Audio.noise(t, 0.05, 0.1, 900, 'lowpass', out); };
SFX.gelSizzle = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 5, 0.5); Audio.noise(t, 1.9, 0.2, 5200, 'highpass', out); Audio.noise(t, 1.7, 0.14, 1500, 'bandpass', out, 1.5);
  for (let i = 0; i < 16; i++) Audio.noise(t + Math.random() * 1.7, 0.015, 0.4, 2400 + Math.random() * 2600, 'bandpass', out, 3);
};
SFX.iceCreak = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 5, 0.5);
  for (let i = 0; i < 7; i++) { const s = t + i * 0.11 + Math.random() * 0.08; Audio.noise(s, 0.02, 0.5, 3000 + Math.random() * 1800, 'bandpass', out, 4); Audio.tone(s, 'triangle', 700 + Math.random() * 500, 260, 0.06, 0.1, out); }
  Audio.tone(t, 'sawtooth', 96, 61, 0.7, 0.05, out, 0.1);
};
SFX.tinSqueak = function (t, pos) { const out = Audio.dest(pos, 'sfx', 4, 0.7); for (const [d, a, b] of [[0, 1700, 2500], [0.12, 2300, 1900], [0.21, 2100, 3000]]) { Audio.tone(t + d, 'triangle', a, b, 0.08, 0.16, out, 0.01); Audio.tone(t + d, 'sine', a * 2.02, b * 2.02, 0.06, 0.04, out, 0.01); } };
SFX.tinWheel = function (t, pos) { const out = Audio.dest(pos, 'sfx', 3, 0.9); Audio.noise(t, 0.03, 0.16, 2600 + Math.random() * 900, 'bandpass', out, 5); Audio.ring(t, [1480 + Math.random() * 120, 3350], 0.05, 0.03, out); };
SFX.metalTap = function (t, pos) { const out = Audio.dest(pos, 'sfx', 4, 0.7); Audio.noise(t, 0.012, 0.6, 3000, 'bandpass', out, 2); Audio.ring(t, [980 + Math.random() * 90, 2310, 4120], 0.16, 0.1, out); };
