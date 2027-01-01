// =====================================================================================
// THE PALM VAULTS: a steel store on every level, shut by TWO hand scanners. The blue one on its left reads your blue
// hand, the red one on its right your red hand, and it wants both prints together: the first one read starts seven
// lamps over the shutter going out one by one, and the other hand has to be read before the last of them does.
// Behind the shutter is something the engineers kept for their own packs: an UPGRADE for the GrabPack.
// =====================================================================================
const Upgrades = {
  // what each one does to the pack (apply, heldFor, press and armour are read where the pack uses them)
  DEF: {
    reach: { name: 'LONG CABLE DRUM', say: 'your hands fly half as far again', col: [0.2, 0.5, 1.0] },
    battery: { name: 'BIG CAPACITOR', say: 'the CONDUIT holds its charge for 35 seconds', col: [0.3, 1.0, 0.4] },
    valve: { name: 'WIDE-BORE VALVE', say: 'the PRESSURE hand builds up almost twice as fast', col: [1.0, 0.75, 0.15] },
    padding: { name: 'PADDED HARNESS', say: 'everything that hits you hurts a third less', col: [0.85, 0.85, 0.9] },
    reel: { name: 'OILED WINCH', say: 'hands fly and reel in faster, and magnets haul you up quicker', col: [1.0, 0.25, 0.2] },
    legs: { name: 'SPRUNG SOLES', say: 'you run faster', col: [0.9, 0.35, 0.95] },
    lining: { name: 'FIRST-AID LINING', say: 'you heal twice as fast', col: [1.0, 0.5, 0.55] }
  },
  base: null,
  has(k) { return typeof Gear !== 'undefined' && Gear.pickups.some(p => p.kind === 'upgrade' && p.key === k && p.taken); },
  // the pack's own figures, set from what is fitted (only when that changes)
  sync() {
    const B = this.base || (this.base = { reach: FEEL.handReach, speed: FEEL.handSpeed, back: FEEL.handRetract, sprint: FEEL.sprintSpeed });
    const k = ['reach', 'battery', 'valve', 'padding', 'reel', 'legs', 'lining'].map(u => (this.has(u) ? 1 : 0)).join(''); if (k === this.key) return; this.key = k;
    FEEL.handReach = B.reach * (this.has('reach') ? 1.5 : 1); FEEL.handSpeed = B.speed * (this.has('reel') ? 1.35 : 1); FEEL.handRetract = B.back * (this.has('reel') ? 1.5 : 1);
    if (Math.abs(FEEL.sprintSpeed - B.sprint) < 0.01 || Math.abs(FEEL.sprintSpeed - B.sprint * 1.13) < 0.01) FEEL.sprintSpeed = B.sprint * (this.has('legs') ? 1.13 : 1);
    this.hold = this.has('battery') ? 35 : 20; this.press = this.has('valve') ? 0.95 : 1.7; this.armour = this.has('padding') ? 0.66 : 1; this.heal = this.has('lining') ? 2 : 1;
  },
  key: '', hold: 20, press: 1.7, armour: 1, heal: 1,
  take(p) {
    const D = this.DEF[p.key]; sfx('pickup'); sfx('clamp'); sfx('power'); Pip.react('stars', 3); Renderer.post.flash = 0.12; Player.addRecoil(0); Player.addRecoil(1);
    GrabPack.showHint('GRABPACK UPGRADE: ' + D.name + ' - ' + D.say); GrabPack.hintTimer = 6; this.sync();
    if (!this.said && HandWork.morsel()) { this.said = true; Dialogue.say('THIMBLE', 'Ooh, that\'s proper engineers\' stuff, that is. They only ever kept the good bits for their own packs. Yours now, bud!', DLG_BARK); }
    // it is yours from now on, whatever happens before the next save
    const i = Gear.pickups.indexOf(p), cp = Game.checkpoint; if (cp.valid && i >= 0) { cp.pickups[i] = 1; const V = Vaults.list.find(v => v.up === p.key); if (V) for (const r of V.scan) { const j = Level.receptacles.indexOf(r); if (j >= 0) cp.receptacles[j] = 1; } save('checkpoint', JSON.stringify(Game.serialize())); }
  },
  // one of them, turning slowly: a machined drum with its own colour round the middle, studs and a plug at each end
  draw(p, t) {
    if (!Sculpt.ready('up_part')) return; const c = this.DEF[p.key].col, R = RenderQueue, y = p.pos[1] + 0.02 * Math.sin(t * 2);
    let q = R.trs('up_part', MAT.paintMetal, p.pos[0], y, p.pos[2], t * 0.9, 0.35, 0, 1, 1, 1, true); if (q) { q.tint[0] = 0.1 + c[0] * 0.7; q.tint[1] = 0.1 + c[1] * 0.7; q.tint[2] = 0.1 + c[2] * 0.7; }
    q = R.trs('up_glow', MAT.screen, p.pos[0], y, p.pos[2], t * 0.9, 0.35, 0, 1, 1, 1, false); if (q) for (let i = 0; i < 3; i++) { q.tint[i] = c[i]; q.emis[i] = c[i] * (1.3 + 0.5 * Math.sin(t * 3.1)); }
    if (gameRng() < 0.3) { V3.set(this.v || (this.v = V3.create()), p.pos[0], y + 0.1, p.pos[2]); Lights.pulse(this.v, c[0], c[1], c[2], 1.1, 1.6, 0.1, 0); }
  }
};
(() => {
  const PI = Math.PI, S = MAT.steel, parts = {
    up_part: () => {
      const g = Tailor.make(), ring = (x, R, r, m) => g.tube(Array.from({ length: 30 }, (_, i) => [x, Math.cos(i / 30 * 2 * PI) * R, Math.sin(i / 30 * 2 * PI) * R]), r, m, true, 7), drum = (x0, x1, r, m) => g.sheet({ nu: 40, nv: 8, wrap: true, solid: true, mat: () => m, at: (u, v, o) => { const a = -u * 2 * PI, e = Math.min(v, 1 - v), q = r - 0.008 * (1 - smoothstep(0, 0.14, e)); o[0] = x0 + (x1 - x0) * v; o[1] = Math.cos(a) * q; o[2] = Math.sin(a) * q; return o; } });
      drum(-0.085, 0.085, 0.07, MAT.screen); drum(-0.12, -0.08, 0.082, S); drum(0.08, 0.12, 0.082, S); for (const s of [-1, 1]) { g.disc([s * 0.118, 0, 0], [s, 0, 0], 0.078, 0.014, S); g.disc([s * 0.134, 0, 0], [s, 0, 0], 0.038, 0.03, MAT.copper); g.disc([s * 0.152, 0, 0], [s, 0, 0], 0.02, 0.02, MAT.spiderIron); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; g.disc([s * 0.128, Math.cos(a) * 0.059, Math.sin(a) * 0.059], [s, 0, 0], 0.0085, 0.01, S); } }
      for (const x of [-0.05, 0.05]) ring(x, 0.072, 0.006, S);
      for (let i = 0; i < 4; i++) { const a = i / 4 * 2 * PI + 0.4, c = Math.cos(a), s = Math.sin(a); g.tube([[-0.1, c * 0.088, s * 0.088], [0.1, c * 0.088, s * 0.088]], 0.0075, MAT.oldBrass, false, 7); }
      g.tube([[-0.1, 0.085, 0.03], [-0.05, 0.125, 0.04], [0.05, 0.125, 0.04], [0.1, 0.085, 0.03]], 0.0075, MAT.rubberRed, false, 7);
      const m = g.mesh(); for (let i = 6; i < m.vertices.length; i += 7) if (m.vertices[i] === MAT.screen) m.vertices[i] = -1; return m;
    },
    up_glow: () => { const g = Tailor.make(); g.tube(Array.from({ length: 30 }, (_, i) => [0, Math.cos(i / 30 * 2 * PI) * 0.0725, Math.sin(i / 30 * 2 * PI) * 0.0725]), 0.0085, MAT.screen, true, 7); return g.mesh(); }
  };
  for (const k in parts) { SCULPTS[k] = parts[k]; SCULPT_ORDER.push(k); }
})();

const VAULTS = [
  // the level, where on it to look for wall, and what is inside
  { S: 0, near: [44, -246.5], up: 'reach' },
  { S: 1, near: [176, -198], up: 'battery' },
  { S: 2, near: [26, -60], up: 'valve' },
  { S: 3, near: [-14, -124], up: 'padding' },
  { S: 4, near: [-16, -320], up: 'reel' },
  { S: 5, near: [-6, -390], up: 'lining' }
];
const Vaults = {
  list: [], said: {}, TIME: 7, u: 1.34, W: 1.86, tmp: V3.create(),
  // ---------- placement (from Level.build, after everything else has its place) ----------
  place(L) {
    this.list = [];
    VAULTS.forEach((D, i) => {
      if (!L.sectors[D.S]) return;
      const far = (w, m) => ElementKit.closets.every(C => Math.hypot(C.sp.w[0] - w[0], C.sp.w[2] - w[2]) > m) && HandWork.ledges.every(q => q.S !== D.S || q.y > 5 || Math.hypot(q.w[0] - w[0], q.w[1] - w[2]) > 3.6);
      const spots = ElementKit.findSpots(L, D.S, 1.95, 1.95).filter(s => far(s.w, 4.3)).sort((a, b) => Math.hypot(a.w[0] - D.near[0], a.w[2] - D.near[1]) - Math.hypot(b.w[0] - D.near[0], b.w[2] - D.near[1])), sp = spots[0];
      if (!sp) { console.warn('[vaults] no wall for a vault on level ' + D.S); return; }
      // the steel either side of the store, out to its own front, so that both scanners stand in its face
      for (const s of [-1, 1]) { const b = ElementKit.box(sp, s * EK.W, s * this.W, 0, EK.D, 0, EK.H); Physics.addBox(b[0], b[1], b[2], b[3], b[4], b[5], LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, D.S); }
      const C = ElementKit.addCloset(L, D.S, sp, 'SCAN', 300 + i), V = { i, S: D.S, up: D.up, C, sp, scan: [], t: 0, beep: 0 };
      for (const s of [0, 1]) { const p = ElementKit.local(sp, s ? this.u : -this.u, EK.D + 0.01, 1.35), r = L.receptacle(D.S, p[0], p[1], p[2], sp.n[0], sp.n[2], false, [], 'VAULT:' + i + ':' + s, s ? 'RED PRINT' : 'BLUE PRINT'); r.scanCol = s ? 'red' : 'blue'; r.vault = V; if (!r.collider.dynamic) { r.collider.dynamic = true; Physics.dynamicIds.push(r.collider.id); } V.scan.push(r); }
      const P = ElementKit.local(sp, 0, 0.3, 1.14); C.item = { kind: 'upgrade' };
      PICKUP_SPOTS.push({ kind: 'upgrade', key: D.up, label: Upgrades.DEF[D.up].name, sector: D.S, pos: [P[0], P[1], P[2]], lockIf: 'ekit:' + C.id });
      this.list.push(V);
    });
  },
  reset() { for (const V of this.list) { V.t = 0; V.beep = 0; } this.said = {}; },
  // after a load: both prints read, or the thing inside gone = open; one print alone = nothing
  sync() { for (const V of this.list) { V.t = 0; const a = V.scan[0], b = V.scan[1]; if ((a.powered && b.powered) || Upgrades.has(V.up)) { a.powered = b.powered = true; ElementKit.openNow(V.C); } else a.powered = b.powered = false; } },
  // Game.action 'VAULT:<i>:<0 blue, 1 red>': a print has been read
  action(id) {
    const [i, s] = id.split(':').map(Number), V = this.list.find(v => v.i === i); if (!V || V.C.open > 0 || V.C.opening) return;
    const o = V.scan[1 - s];
    if (o.powered) {
      V.t = 0; V.C.opening = true; sfx('unlock', V.scan[s].pos); sfx('grind', V.scan[s].pos); sfx('doorStart', V.scan[s].pos); Player.addTrauma(0.12);
      GrabPack.showHint('BOTH PRINTS READ - the vault opens'); return;
    }
    V.t = this.TIME; V.beep = 1;
    GrabPack.showHint((s ? 'RED PRINT READ. Now the BLUE scanner, on the left' : 'BLUE PRINT READ. Now the RED scanner, on the right') + ' - before the lamps go out!');
  },
  update(dt) {
    const b = Player.body.pos, st = Streaming.current; Upgrades.sync();
    for (const V of this.list) {
      if (V.t > 0 && !V.scan.some(r => r.scanPending)) {
        V.t -= dt; V.beep -= dt; if (V.beep <= 0 && V.t > 0) { V.beep = V.t < 2.5 ? 0.5 : 1; sfx('uiHover', V.scan[0].pos); }
        if (V.t <= 0) { V.t = 0; for (const r of V.scan) { r.powered = false; r.denyFlash = 1; } sfx('deny', V.scan[0].pos); if (st === V.S) GrabPack.showHint('TOO SLOW - it forgot the first print. Read one hand, then the other, straight after'); }
      }
      if (V.S === st && V.C.open === 0 && !V.C.opening && !this.said[V.i] && !Gear.handsLost && !Game.cutsceneActive() && HandWork.morsel()) {
        const P = ElementKit.local(V.sp, 0, EK.D + 1.4, 0, this.tmp); if (Math.hypot(b[0] - P[0], b[2] - P[2]) > 4.5) continue;
        this.said[V.i] = true; if (!this.said.how) { this.said.how = true; Dialogue.say('THIMBLE', 'Two scanners on one door, bud. Blue hand on the blue, red hand on the red, and be quick about it! It wants the both of \'em together.', DLG_TEACH); }
      }
    }
  },
  // over the shutter: the plate with the two hands' colours and the seven lamps running down between them
  submit(vis) {
    const R = RenderQueue, K = EK, t = Game.time;
    for (const V of this.list) {
      if (!vis[V.S]) continue;
      const sp = V.sp, yaw = Math.atan2(sp.n[0], sp.n[2]), open = V.C.open > 0 || V.C.opening, bx = (mat, u, y, v, sx, sy, sz, c, e) => { const p = ElementKit.local(sp, u, v, y, this.tmp), q = R.trs('box', mat, p[0], p[1], p[2], yaw, 0, 0, sx, sy, sz, false); if (q) { q.tint[0] = c[0]; q.tint[1] = c[1]; q.tint[2] = c[2]; if (e) for (let i = 0; i < 3; i++) q.emis[i] = c[i] * e; } };
      // its face: enamelled plate in two tones with a steel belt between them, riveted straps down the joints, a kick
      // plate, a hazard line along the top and a hood over each scanner
      const W = this.W, mid = (K.W + W) / 2, ww = W - K.W, A = [0.34, 0.42, 0.46], B = [0.62, 0.6, 0.52], ST = [0.75, 0.76, 0.8];
      for (const s of [-1, 1]) {
        bx(MAT.paintMetal, s * mid, 1.72, K.D / 2, ww, 1.56, K.D, B); bx(MAT.paintMetal, s * mid, 0.47, K.D / 2, ww, 0.94, K.D, A); bx(MAT.steel, s * mid, 0.95, K.D / 2 + 0.008, ww, 0.05, K.D + 0.016, ST);
        bx(MAT.steel, s * mid, 0.08, K.D / 2 + 0.012, ww, 0.16, K.D + 0.024, ST); bx(MAT.hazard, s * mid, K.H - 0.15, K.D / 2 + 0.006, ww, 0.1, K.D + 0.012, [1, 1, 1]);
        for (const u of [K.W + 0.035, W - 0.035]) { bx(MAT.steel, s * u, K.H / 2, K.D + 0.012, 0.07, K.H, 0.024, ST); for (let i = 0; i < 7; i++) { const p = ElementKit.local(sp, s * u, K.D + 0.026, 0.25 + i * 0.34, this.tmp); R.trs('sphereLow', MAT.steel, p[0], p[1], p[2], 0, 0, 0, 0.014, 0.014, 0.014, false); } }
        bx(MAT.steel, s * this.u, 1.99, K.D + 0.1, 0.66, 0.035, 0.2, ST); for (const u of [-0.31, 0.31]) bx(MAT.steel, s * this.u + u, 1.93, K.D + 0.06, 0.03, 0.1, 0.12, ST);
        bx(MAT.paintMetal, s * (K.W - 0.17), K.DH / 2, K.D + 0.008, 0.34, K.DH, 0.016, B); bx(MAT.hazard, s * (K.DW + 0.025), K.DH / 2, K.D + 0.018, 0.05, K.DH, 0.02, [1, 1, 1]);
      }
      bx(MAT.paintMetal, 0, K.DH + 0.19, K.D + 0.006, K.W * 2, 0.38, 0.012, B);
      const y = K.DH + 0.17; bx(MAT.paintMetal, 0, y, K.D + 0.022, 1.12, 0.17, 0.024, [0.06, 0.065, 0.075]);
      const n = open ? 7 : V.t > 0 ? Math.ceil(V.t / this.TIME * 7) : 0;
      for (let i = 0; i < 7; i++) { const on = i < n, c = open ? [0.3, 1, 0.35] : V.t > 0 && V.t < 2.5 ? [1, 0.2, 0.1] : [1, 0.7, 0.2], p = ElementKit.local(sp, (i - 3) * 0.1, K.D + 0.04, y, this.tmp), q = R.trs('sphereLow', MAT.screen, p[0], p[1], p[2], 0, 0, 0, 0.028, 0.028, 0.028, false); if (q) for (let k = 0; k < 3; k++) { q.tint[k] = c[k]; q.emis[k] = c[k] * (on ? 1.9 : 0.05); } }
      for (const s of [0, 1]) {
        const r = V.scan[s], c = s ? [0.95, 0.12, 0.08] : [0.1, 0.35, 1.0], u = s ? 1 : -1, e = r.powered ? 1.7 : 0.35 + 0.2 * Math.sin(t * 2.6 + s);
        bx(MAT.paintMetal, u * 0.47, y, K.D + 0.038, 0.1, 0.1, 0.02, c, e);
        // a strip in the hand's own colour under its hood and below it, lit full once the print has been read
        bx(MAT.screen, u * this.u, 1.955, K.D + 0.05, 0.56, 0.03, 0.03, c, e); bx(MAT.screen, u * this.u, 0.845, K.D + 0.02, 0.56, 0.03, 0.03, c, e);
      }
    }
  }
};
