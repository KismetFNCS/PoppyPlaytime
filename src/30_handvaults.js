// =====================================================================================
// HAND VAULT: the MAGNET hangs in a wire basket on the salvage hall's crane hoist. The hoist brake is
// spring-loaded: two levers on the back of the fence, and they only stay down if you wrench BOTH at once -
// clamp one with each hand and haul. Pull just one and it springs back up.
// After that: the stab site on the fabrication line, and the blood trail that leads to where Lovey hides.
// =====================================================================================
const HOIST = { x: -3.5, z: -14.5, top: 4.4, floor: 0.06, beamY: 6.4 };
// the fabrication line: where Lovey was stabbed, and where she crawled off to (LOVEY_HIDE)
const STAB_SITE = [-6.0, -178.6];

const HandVaults = {
  hoistY: HOIST.top, hoistDown: false, springT: 0, levers: [], hintT: 0,
  trail: [], said: {}, tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(),

  // ---------- build (called from Level.build) ----------
  build() {
    const L = Level;
    // MAGNET: a crane rail across the back of the hall, the hoist trolley, and the brake levers on the fence
    L.geom(1, -11.9, HOIST.beamY, HOIST.z - 0.16, 4.2, HOIST.beamY + 0.34, HOIST.z + 0.16, MAT.steel);
    L.geom(1, -11.9, HOIST.beamY - 0.04, HOIST.z - 0.22, 4.2, HOIST.beamY, HOIST.z + 0.22, MAT.hazard);
    L.geom(1, HOIST.x - 0.45, HOIST.beamY - 0.42, HOIST.z - 0.3, HOIST.x + 0.45, HOIST.beamY - 0.04, HOIST.z + 0.3, MAT.rustIron);
    L.builders[1].cylinder(HOIST.x, HOIST.z, HOIST.beamY - 0.66, HOIST.beamY - 0.42, 0.2, 10, MAT.steel);   // the chain drum
    this.levers = [L.lever(1, -4.8, 1.7, -12.2, 0, -1, 'HOIST'), L.lever(1, -2.2, 1.7, -12.2, 0, -1, 'HOIST')];
    for (const l of this.levers) l.pair = true;
    L.geom(1, -4.05, 1.25, -12.34, -2.95, 2.25, -12.16, MAT.steel);        // the brake box between them
    L.geom(1, -4.0, 2.05, -12.36, -3.0, 2.15, -12.34, MAT.hazard);
    L.geom(1, -3.52, 2.25, -12.3, -3.48, HOIST.beamY - 0.4, -12.26, MAT.cable);   // brake cable up to the rail
    L.hazardLamp(1, -3.5, 2.6, -12.3);
    L.light(7, STAB_SITE[0] + 0.5, 2.4, STAB_SITE[1], LIGHTING.emergencyColor, 1.8, 5.5, 3, 'cage', 0.4);   // a failing red lamp over the stab site
    // the blood trail on the fabrication line: from the stab site, west along the entrance strip, then south to
    // where she hides (never on the belts - they carried that part away)
    this.trail.length = 0;
    const pts = [[STAB_SITE[0], STAB_SITE[1]], [-11.8, -179.4], [-12.2, -185], [-12.6, -190], [LOVEY_HIDE[0] + 0.6, LOVEY_HIDE[1] + 0.4]];
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k], b = pts[k + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.55);
      for (let j = 0; j < n; j++) {
        const t = j / n, x = a[0] + (b[0] - a[0]) * t + (gameRng() - 0.5) * 0.3, z = a[1] + (b[1] - a[1]) * t + (gameRng() - 0.5) * 0.3;
        if (FAB_BELTS.some(B => z > B.z0 - 0.1 && z < B.z1 + 0.1)) continue;
        this.trail.push([x, z, 0.04 + gameRng() * 0.06, gameRng() * 3]);
      }
    }
  },

  // ---------- state ----------
  reset() {
    this.hoistY = HOIST.top; this.hoistDown = false; this.springT = 0; this.hintT = 0;
    this.said = {};
  },
  // after a checkpoint load: once the MAGNET is gone (or both levers are down) the basket stays down
  sync() {
    this.reset();
    const taken = id => Gear.pickups.some(p => p.kind === 'hand' && !p.restore && HAND_TYPES[p.type].id === id && p.taken);
    if (taken('MAGNET') || this.levers.every(l => l.pulled)) { this.hoistDown = true; this.hoistY = HOIST.floor; for (const l of this.levers) { l.pulled = true; l.wrench = 1; l.angle = LEVER_DOWN; } }
    if (taken('MAGNET')) this.said.MAGNET = this.said.MAGNETOpen = true;
    this.placePickups();
  },
  isOpen(id) { return id === 'hoist' ? this.hoistDown && this.hoistY < 0.3 : false; },
  placePickups() {
    for (const p of Gear.pickups) if (p.lockIf === 'vault:hoist') p.pos[1] = this.hoistY + 0.42;
  },
  mate(lv) { return this.levers.find(l => l !== lv && lv.pair && l.pair) || null; },
  capHint() {
    if (this.hintT > 0) return;
    this.hintT = 4;
    GrabPack.showHint('SPRING-LOADED BRAKE - clamp BOTH hoist levers, one with each hand, and pull them down together');
  },

  // a hoist lever was thrown (Game.action 'HOIST')
  leverThrown() {
    if (this.hoistDown || !this.levers.every(l => l.pulled)) return;
    this.hoistDown = true;
    V3.set(this.tmp, HOIST.x, HOIST.beamY - 0.4, HOIST.z);
    sfx('grind', this.tmp); sfx('creak', this.tmp);
    EventBus.emit(EV.NOISE, HOIST.x, 3, HOIST.z, 18, 0);
    GrabPack.showHint('BRAKE RELEASED - the hoist basket is coming down');
    Dialogue.say('THIMBLE', 'Down she comes! Both at once - that\'s the trick of it, Bud. Grab it before the brake bites again.');
    Dialogue.say('PIP', 'Clank-clank! That hand weighs more than I do!');
  },

  // ---------- per frame ----------
  update(dt) {
    this.hintT = Math.max(0, this.hintT - dt);
    const st = Streaming.current, gp = Game.isGameplay(), b = Player.body.pos, owned = id => Gear.owned[HAND_TYPES.findIndex(h => h.id === id)];
    // the hoist: one lever down on its own springs back after a moment
    const down = this.levers.filter(l => l.pulled).length;
    if (!this.hoistDown && down === 1) {
      this.springT += dt;
      if (this.springT > 1.4) {
        for (const l of this.levers) { l.pulled = false; l.wrench = 0; }
        sfx('snap', this.levers[0].pos); sfx('lever', this.levers[1].pos);
        GrabPack.showHint('THE BRAKE SPRANG BACK - both hoist levers have to go down together');
        this.springT = 0;
      }
    } else this.springT = 0;
    if (this.hoistDown && this.hoistY > HOIST.floor) {
      this.hoistY = Math.max(HOIST.floor, this.hoistY - dt * 1.3);
      if (this.hoistY === HOIST.floor) { V3.set(this.tmp, HOIST.x, 0.3, HOIST.z); sfx('thump', this.tmp); Particles.burst(this.tmp, 20, 'debris'); Player.addTrauma(0.15); }
    }
    this.placePickups();
    if (!gp) return;
    // what the others say about the hoist (once), and the Lovey memory on the fabrication line
    const say = (k, lines) => { if (this.said[k]) return; this.said[k] = true; for (const [w, t] of lines) Dialogue.say(w, t); };
    if (st === 1 && !owned('MAGNET') && (b[2] < -12.4 || Math.hypot(b[0] - HOIST.x, b[2] - HOIST.z) < 9)) say('MAGNET', [
      ['THIMBLE', 'Look up, Bud. That basket on the hoist - there\'s a MAGNET hand in it! Zips you across gaps, yanks steel crates, fetches things you can\'t reach.'],
      ['THIMBLE', 'Two brake levers on the back of that fence. Blue hand on one, red on the other - both down at once, and haul.']]);
    if (st === 7 && !Lovey.found && Math.hypot(b[0] - STAB_SITE[0], b[2] - STAB_SITE[1]) < 3.2) say('stab', [
      ['MARIGOLD', 'Right here. A few hours ago. We all stood and watched him put his blade through Lovey... and through Hugsley, when Hugsley tried to pull him off her.'],
      ['THIMBLE', '...The stuffing on the floor is still fresh. And it goes that way, into the dark.'],
      ['MARIGOLD', 'She could still be alive. Follow it - quietly. If she is hiding, she is frightened.']]);
  },
  // ---------- drawing ----------
  submit(vis) {
    const R = RenderQueue;
    if (vis[1]) this.drawHoist(R);
    if (vis[7] && !Lovey.found) this.drawStab(R);
  },
  drawHoist(R) {
    const x = HOIST.x, z = HOIST.z, y = this.hoistY, top = HOIST.beamY - 0.8, hook = y + 1.25, A = this.tmp, B = this.tmp2;
    // the chain: alternating links from the drum down to the hook
    for (let k = 0, h = top; h > hook; k++, h -= 0.1) { const L = R.push('torus', MAT.steel, false); if (L) M4.compose(L.model, x, h, z, k % 2 ? Math.PI / 2 : 0, 0, Math.PI / 2, 0.05, 0.3, 0.05); }
    R.trs('torus', MAT.rustIron, x, hook, z, 0, 0, Math.PI / 2, 0.11, 0.3, 0.11);
    // four slings to the basket corners
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { V3.set(A, x, hook - 0.08, z); V3.set(B, x + sx * 0.42, y + 0.72, z + sz * 0.42); R.seg('cyl', MAT.cable, A, B, 0.012); }
    // the wire basket: a grated floor, corner posts, rims and bars
    R.trs('box', MAT.grating, x, y + 0.03, z, 0, 0, 0, 0.9, 0.06, 0.9);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) R.trs('box', MAT.steel, x + sx * 0.43, y + 0.38, z + sz * 0.43, 0, 0, 0, 0.05, 0.72, 0.05);
    for (const s of [-1, 1]) {
      R.trs('box', MAT.steel, x + s * 0.43, y + 0.72, z, 0, 0, 0, 0.04, 0.04, 0.9); R.trs('box', MAT.steel, x, y + 0.72, z + s * 0.43, 0, 0, 0, 0.9, 0.04, 0.04);
      for (let k = -3; k <= 3; k++) { R.trs('box', MAT.steel, x + s * 0.43, y + 0.38, z + k * 0.12, 0, 0, 0, 0.015, 0.68, 0.015, false); R.trs('box', MAT.steel, x + k * 0.12, y + 0.38, z + s * 0.43, 0, 0, 0, 0.015, 0.68, 0.015, false); }
    }
    const tag = R.trs('box', MAT.hazard, x, y + 0.5, z + 0.44, 0, 0, 0, 0.3, 0.12, 0.01, false); if (tag) { tag.tint[0] = 1.3; tag.tint[1] = 1.2; tag.tint[2] = 1.0; }
  },
  drawStab(R) {
    // the stab site: a dark stain, a torn tuft of Hugsley's blue fur and a snapped needle tip, then the drops
    const [x, z] = STAB_SITE, red = it => { if (it) { it.tint[0] = 1.1; it.tint[1] = 0.06; it.tint[2] = 0.08; } return it; };
    red(R.trs('cyl', MAT.gel, x, 0.006, z, 0.4, 0, 0, 0.75, 0.004, 0.5, false));
    red(R.trs('cyl', MAT.gel, x + 0.5, 0.007, z - 0.3, 0, 0, 0, 0.28, 0.004, 0.22, false));
    const fur = R.trs('sphereLow', MAT.furBlue, x - 0.6, 0.05, z + 0.25, 0.7, 0, 0, 0.22, 0.05, 0.12); if (fur) { fur.tint[0] = 0.7; fur.tint[1] = 0.9; fur.tint[2] = 1.4; }
    R.trs('sphereLow', MAT.furBlue, x - 0.45, 0.04, z + 0.4, 0, 0, 0, 0.1, 0.04, 0.08);
    V3.set(this.tmp, x + 0.2, 0.02, z + 0.5); V3.set(this.tmp2, x + 0.75, 0.03, z + 0.62); R.seg('cyl', MAT.steel, this.tmp, this.tmp2, 0.012);
    for (const [dx, dz, r, rot] of this.trail) red(R.trs('cyl', MAT.gel, dx, 0.005, dz, rot, 0, 0, r * 1.4, 0.003, r, false));
  }
};
