// =====================================================================================
// HAND VAULTS: the three hands you came down here for are each locked away by a puzzle of its own.
//   THUMPER   hangs in a wire basket on the reclamation hall's crane hoist. The hoist brake is spring-loaded:
//             two levers on the back of the fence, and they only stay down if you wrench BOTH at once - clamp
//             one with each hand and haul. Pull just one and it springs back up.
//   LANTERN   sealed in a wax-latched display case in the pressure gallery. The wax only melts while all three
//             of the gallery's old gas lamps burn at the same time. Light them with FLARE pellets: each burns out
//             after LAMP_BURN seconds, and one is in the smog and one is high over the steam lever.
//   STITCHER  locked in the foundry safe behind four dials. The BLUE hand clicks a dial up, the RED hand clicks
//             it down. The combination is written in blacklight ink on the gallery wall. The Epxirtype creeps
//             in the foundry while you work, and the safe faces the dark: keep your eyes front.
// After the hands: the stab site on the fabrication line, and the blood trail that leads to where Lovey hides.
// =====================================================================================
const HOIST = { x: -3.5, z: -14.5, top: 4.4, floor: 0.06, beamY: 6.4 };
const VAULT_LAMPS = [
  { x: -9.78, y: 3.4, z: -35.6, nx: 1, nz: 0 },     // west wall, over the steam line
  { x: -7.0, y: 3.0, z: -47.78, nx: 0, nz: 1 },     // back wall, inside the lint smog
  { x: 9.78, y: 4.7, z: -40.4, nx: -1, nz: 0 }      // east wall, high over the steam lever
];
const LAMP_BURN = 30;
const VITRINE = { x: -6.0, z: -29.8 };
const SAFE = { x0: 0.1, x1: 1.5, z: -52.85, depth: 0.7, h: 1.5, dialY: 1.12, code: [1, 0, 0, 6], start: [7, 3, 5, 2] };
// the fabrication line: where Lovey was stabbed, and where she crawled off to (LOVEY_HIDE)
const STAB_SITE = [-6.0, -178.6];

const HandVaults = {
  hoistY: HOIST.top, hoistDown: false, springT: 0, levers: [], hintT: 0,
  lamps: [], vitrineOpen: false, vitrineLift: 0,
  dials: [], safeOpen: false, safeDoor: 0, safeCol: null,
  trail: [], said: {}, tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(),

  // ---------- build (called from Level.build) ----------
  build() {
    const L = Level;
    // THUMPER: a crane rail across the back of the hall, the hoist trolley, and the brake levers on the fence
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
    // LANTERN: three wall gas lamps (each with its own light, dark until lit) and the display case on its plinth
    this.lamps = VAULT_LAMPS.map(d => {
      const ex = d.nx ? 0.05 : 0.12, ez = d.nz ? 0.05 : 0.12, cx = d.x - d.nx * 0.04, cz = d.z - d.nz * 0.04;
      L.geom(2, cx - ex, d.y - 0.3, cz - ez, cx + ex, d.y + 0.3, cz + ez, MAT.rustIron);   // the wall plate
      const light = L.light(2, d.x + d.nx * 0.45, d.y + 0.35, d.z + d.nz * 0.45, LIGHTING.hazardColor, 4.5, 9, 0, 'none', 0.8);
      light.enabled = false;
      return { d, lit: 0, light, flick: gameRng() * 10 };
    });
    L.solid(2, VITRINE.x - 0.48, 0, VITRINE.z - 0.48, VITRINE.x + 0.48, 0.95, VITRINE.z + 0.48, MAT.wood, SURFACE.WOOD);
    L.geom(2, VITRINE.x - 0.52, 0.95, VITRINE.z - 0.52, VITRINE.x + 0.52, 1.0, VITRINE.z + 0.52, MAT.steel);
    L.light(2, VITRINE.x + 0.4, 2.6, VITRINE.z, LIGHTING.hazardColor, 2.4, 4.5, 0, 'cage', 0.5);   // the exhibit lamp over the case
    // STITCHER: a free-standing safe, open box (back, sides, top, base) with a door slab collider in front
    const z0 = SAFE.z - SAFE.depth, S = SAFE;
    L.solid(3, S.x0, 0, z0, S.x1, S.h, z0 + 0.1, MAT.steel, SURFACE.METAL);
    L.solid(3, S.x0, 0, z0, S.x0 + 0.1, S.h, S.z, MAT.steel, SURFACE.METAL);
    L.solid(3, S.x1 - 0.1, 0, z0, S.x1, S.h, S.z, MAT.steel, SURFACE.METAL);
    L.solid(3, S.x0, S.h - 0.1, z0, S.x1, S.h, S.z, MAT.steel, SURFACE.METAL);
    L.solid(3, S.x0, 0, z0, S.x1, 0.32, S.z, MAT.steel, SURFACE.METAL);
    this.safeCol = Physics.addBox(S.x0, 0, S.z, S.x1, S.h, S.z + 0.12, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, 3);
    this.dials = [0, 1, 2, 3].map(i => {
      const x = S.x0 + 0.24 + i * 0.307, dl = { i, x, v: S.start[i], ang: 0 };
      const c = Physics.addBox(x - 0.13, S.dialY - 0.13, S.z + 0.08, x + 0.13, S.dialY + 0.13, S.z + 0.3, LAYER.GRAB_RECEPTACLE, SURFACE.METAL, -1, true, 3);
      c.kind = 'dial'; c.ref = dl; dl.col = c;
      return dl;
    });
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
    for (const L of this.lamps) { L.lit = 0; L.light.enabled = false; }
    this.vitrineOpen = false; this.vitrineLift = 0;
    for (const d of this.dials) { d.v = SAFE.start[d.i]; d.ang = d.v; d.col.enabled = true; }
    this.safeOpen = false; this.safeDoor = 0; if (this.safeCol) this.safeCol.enabled = true;
    this.said = {};
  },
  // after a checkpoint load: a vault whose hand is gone (or whose levers are both down) stays open
  sync() {
    this.reset();
    // (the LANTERN case now holds Posie's music box and the safe the needle case: collectibles 12 and 13)
    const taken = id => id === 'LANTERN' ? Gear.pickups.some(p => p.kind === 'collect' && p.c === 12 && p.taken) : id === 'STITCHER' ? Gear.pickups.some(p => p.kind === 'collect' && p.c === 13 && p.taken)
      : Gear.pickups.some(p => p.kind === 'hand' && !p.restore && HAND_TYPES[p.type].id === id && p.taken);
    if (taken('THUMPER') || this.levers.every(l => l.pulled)) { this.hoistDown = true; this.hoistY = HOIST.floor; for (const l of this.levers) { l.pulled = true; l.wrench = 1; l.angle = LEVER_DOWN; } }
    if (taken('LANTERN')) { this.vitrineOpen = true; this.vitrineLift = 1; for (const L of this.lamps) L.lit = 1e9; }
    if (taken('STITCHER')) { this.safeOpen = true; this.safeDoor = 1; this.safeCol.enabled = false; for (const d of this.dials) { d.v = d.ang = SAFE.code[d.i]; d.col.enabled = false; } }
    for (const id of ['THUMPER', 'LANTERN', 'STITCHER']) if (taken(id)) this.said[id] = this.said[id + 'Open'] = true;
    this.placePickups();
  },
  isOpen(id) { return id === 'hoist' ? this.hoistDown && this.hoistY < 0.3 : id === 'lamps' ? this.vitrineLift > 0.8 : id === 'safe' ? this.safeDoor > 0.7 : false; },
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

  // a hand hit one of the safe dials: blue (left) clicks it up, red (right) clicks it down
  turnDial(d, side) {
    if (this.safeOpen) return;
    d.v = (d.v + (side === 0 ? 1 : 9)) % 10;
    V3.set(this.tmp, d.x, SAFE.dialY, SAFE.z + 0.1);
    sfx('click', this.tmp); sfx('relay', this.tmp);
    Particles.burst(this.tmp, 4, 'spark');
    GrabPack.showHint('SAFE DIALS:  ' + this.dials.map(q => q.v).join('  ') + '     (BLUE hand = up, RED hand = down)');
    if (this.dials.every(q => q.v === SAFE.code[q.i])) {
      this.safeOpen = true;
      for (const q of this.dials) q.col.enabled = false;
      sfx('override', this.tmp); sfx('doorStart', this.tmp);
      GrabPack.showHint('SAFE OPEN');
      Dialogue.say('THIMBLE', '(whispering) One, oh, oh, six... it\'s open. His needle case - the one he sewed us up with. Grab it and don\'t you dare turn round slow.');
    }
  },

  // a FLARE pellet's path this frame: lamps catch fire, dials take a knock (counts as the red hand)
  pelletHit(o, d, len, out) {
    const near = (x, y, z, r) => { const px = x - o[0], py = y - o[1], pz = z - o[2], t = clamp(px * d[0] + py * d[1] + pz * d[2], 0, len); const qx = px - d[0] * t, qy = py - d[1] * t, qz = pz - d[2] * t; if (qx * qx + qy * qy + qz * qz > r * r) return false; V3.set(out, o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t); return true; };
    const st = Streaming.current;
    if (st === 2) for (const L of this.lamps) { const p = L.d; if (near(p.x + p.nx * 0.3, p.y + 0.1, p.z + p.nz * 0.3, 0.5)) { this.lightLamp(L); return true; } }
    if (st === 3 && !this.safeOpen) for (const q of this.dials) if (near(q.x, SAFE.dialY, SAFE.z + 0.12, 0.15)) { this.turnDial(q, 1); return true; }
    return false;
  },
  lightLamp(L) {
    if (this.vitrineOpen) return;
    const was = L.lit > 0;
    L.lit = LAMP_BURN;
    const p = L.d; V3.set(this.tmp, p.x + p.nx * 0.3, p.y + 0.2, p.z + p.nz * 0.3);
    sfx('lanternBurst', this.tmp); Particles.burst(this.tmp, 20, 'ember');
    const n = this.lamps.filter(q => q.lit > 0).length;
    if (!was) GrabPack.showHint('GAS LAMP LIT  (' + n + ' of 3) - each one burns for ' + LAMP_BURN + ' seconds');
    if (n === 3) {
      this.vitrineOpen = true;
      V3.set(this.tmp, VITRINE.x, 1.2, VITRINE.z);
      sfx('steamBurst', this.tmp); sfx('override', this.tmp);
      GrabPack.showHint('THE WAX SEAL MELTS - the case is open');
      Dialogue.say('MARIGOLD', 'All three are burning... the wax is running. That is my music box. Oliver wound it for me every night. Take it - please.');
      for (const q of this.lamps) q.lit = 1e9;   // once the seal is gone the lamps are left burning
    }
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
    // the lamps burn down; the case lid lifts once the seal has melted
    for (const L of this.lamps) {
      if (L.lit > 0 && L.lit < 1e8) {
        L.lit -= dt;
        if (L.lit <= 0) { L.lit = 0; V3.set(this.tmp, L.d.x, L.d.y, L.d.z); sfx('steamBurst', this.tmp); if (st === 2) GrabPack.showHint('A GAS LAMP WENT OUT - all three have to burn together'); }
      }
      L.flick += dt;
      L.light.enabled = L.lit > 0;
      L.light.base = 4.5 * (0.85 + 0.15 * Math.sin(L.flick * 13) * Math.sin(L.flick * 7.3));
      if (L.lit > 0 && st === 2 && gameRng() < dt * 6) { V3.set(this.tmp, L.d.x + L.d.nx * 0.3, L.d.y + 0.35, L.d.z + L.d.nz * 0.3); Particles.burst(this.tmp, 1, 'ember'); }
    }
    if (this.vitrineOpen) this.vitrineLift = Math.min(1, this.vitrineLift + dt * 0.6);
    // the safe door swings open; the dials spin to their numbers
    if (this.safeOpen) { this.safeDoor = Math.min(1, this.safeDoor + dt * 0.8); if (this.safeDoor > 0.3) this.safeCol.enabled = false; }
    for (const d of this.dials) { let diff = d.v - d.ang; if (diff > 5) diff -= 10; if (diff < -5) diff += 10; d.ang += diff * Math.min(1, dt * 12); d.ang = (d.ang + 10) % 10; }
    if (!gp) return;
    // what the others say about each vault (once each), and the Lovey memory on the fabrication line
    const say = (k, lines) => { if (this.said[k]) return; this.said[k] = true; for (const [w, t] of lines) Dialogue.say(w, t); };
    if (st === 1 && !owned('THUMPER') && (b[2] < -12.4 || Math.hypot(b[0] - HOIST.x, b[2] - HOIST.z) < 9)) say('THUMPER', [
      ['THIMBLE', 'Look up, Bud. That basket on the hoist - there\'s a THUMPER hand in it. Brass knuckles. Hits like a dropped piano.'],
      ['THIMBLE', 'The brake\'s spring-loaded. Two levers on the back of that fence - both down at the same time, one in each hand. Hold \'em and haul.'],
      ['THIMBLE', 'Blue hand on one, red hand on the other, then pull down! I believe in you!']]);
    if (st === 2 && !this.vitrineOpen && b[2] < -26) say('LANTERN', [
      ['MARIGOLD', 'That case on the plinth... my music box is in there. Wax-sealed. The curators only ever opened it when all three gallery lamps were burning.'],
      ['THIMBLE', 'Three old gas lamps, and you\'ve got a hand that shoots fire. Light \'em fast, Bud - down here they don\'t burn for long.'],
      ['THIMBLE', 'One by the steam, one in the smog, one way up high. Hot hot hot!']]);
    if (st === 3 && !this.safeOpen && Math.hypot(b[0] - 0.8, b[2] - SAFE.z) < 4.2) {
      say('STITCHER', [
        ['THIMBLE', '(whispering) That safe... the floor boss kept his needle case in there. Blue hand turns a dial up, red hand turns it down. Four numbers.'],
        ['THIMBLE', '(whispering) And keep your eyes front, Bud. The safe faces the dark. It only moves when you look away.']]);
      if (!this.codeKnown()) say('STITCHERcode', [['THIMBLE', 'The fella who ran this floor wrote his numbers in glow-ink. Turn Starby\'s blacklight on [B] - try the gallery walls!']]);
    }
    if (st === 2 && this.codeKnown()) say('code', [
      ['THIMBLE', 'Glow-ink! FOUNDRY SAFE... one, zero, zero, six!'],
      ['MARIGOLD', 'One thousand and six. That was his number, once they had taken his name. Experiment 1006.']]);
    if (st === 7 && !Lovey.found && Math.hypot(b[0] - STAB_SITE[0], b[2] - STAB_SITE[1]) < 3.2) say('stab', [
      ['MARIGOLD', 'Right here. A few hours ago. We all stood and watched him put his blade through Lovey... and through Hugsley, when Hugsley tried to pull him off her.'],
      ['MARIGOLD', 'Oliver... why? She only wanted to be with Hugsley again. You used to carry her picture in your pocket.'],
      ['THIMBLE', 'Hugsley went down fighting, bud. Fell off the end of the belts into the dark. I can still hear the sound he made.'],
      ['THIMBLE', '...The stuffing on the floor is still fresh. And it goes that way, into the dark.'],
      ['MARIGOLD', 'Then she got up and crawled away. She could still be alive. Follow it - quietly. If she is hiding, she is frightened.']]);
  },
  codeKnown() { const i = UV_SECRETS.findIndex(s => s.lines[0] === 'FOUNDRY SAFE:'); return i >= 0 && !!Gear.secretsFound[i]; },

  // ---------- drawing ----------
  submit(vis) {
    const R = RenderQueue, t = performance.now() / 1000;
    if (vis[1]) this.drawHoist(R);
    if (vis[2]) this.drawLamps(R, t);
    if (vis[3]) this.drawSafe(R);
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
  drawLamps(R, t) {
    for (const L of this.lamps) {
      const d = L.d, yaw = Math.atan2(d.nx, d.nz), ox = d.x + d.nx * 0.3, oz = d.z + d.nz * 0.3;
      R.trs('box', MAT.steel, d.x + d.nx * 0.15, d.y - 0.05, d.z + d.nz * 0.15, yaw, 0, 0, 0.05, 0.05, 0.3);   // the arm
      const bowl = R.trs('cyl', MAT.copper, ox, d.y, oz, 0, 0, 0, 0.13, 0.08, 0.13); if (bowl) { bowl.tint[0] = 1.4; bowl.tint[1] = 1.05; bowl.tint[2] = 0.45; }
      const glass = R.trs('cyl', MAT.lens, ox, d.y + 0.22, oz, 0, 0, 0, 0.085, 0.18, 0.085); if (glass) { glass.tint[0] = 0.9; glass.tint[1] = 0.85; glass.tint[2] = 0.7; }
      R.trs('cyl', MAT.steel, ox, d.y + 0.42, oz, 0, 0, 0, 0.12, 0.025, 0.12);
      if (L.lit > 0) {
        const f = 0.8 + 0.2 * Math.sin(t * 17 + L.flick) * Math.sin(t * 9.1);
        const fl = R.trs('sphereLow', MAT.screen, ox, d.y + 0.18, oz, 0, 0, 0, 0.05 * f, 0.1 * f, 0.05 * f, false); if (fl) { fl.emis[0] = 7; fl.emis[1] = 3.6; fl.emis[2] = 0.8; }
        const co = R.trs('sphereLow', MAT.screen, ox, d.y + 0.14, oz, 0, 0, 0, 0.025, 0.05, 0.025, false); if (co) { co.emis[0] = 5; co.emis[1] = 5; co.emis[2] = 3; }
      }
    }
    // the display case: a brass-framed wire cage over a velvet cushion, lifting away once the wax has run
    const x = VITRINE.x, z = VITRINE.z, lift = this.vitrineLift * 1.05, y0 = 1.0 + lift;
    R.trs('box', MAT.clothWine, x, 1.04, z, 0, 0, 0, 0.6, 0.08, 0.6);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = R.trs('box', MAT.copper, x + sx * 0.42, y0 + 0.4, z + sz * 0.42, 0, 0, 0, 0.04, 0.8, 0.04); if (p) { p.tint[0] = 1.4; p.tint[1] = 1.05; p.tint[2] = 0.45; } }
    const lid = R.trs('box', MAT.copper, x, y0 + 0.82, z, 0, 0, 0, 0.9, 0.05, 0.9); if (lid) { lid.tint[0] = 1.4; lid.tint[1] = 1.05; lid.tint[2] = 0.45; }
    for (const s of [-1, 1]) for (let k = -3; k <= 3; k++) { R.trs('box', MAT.steel, x + s * 0.42, y0 + 0.4, z + k * 0.12, 0, 0, 0, 0.012, 0.78, 0.012, false); R.trs('box', MAT.steel, x + k * 0.12, y0 + 0.4, z + s * 0.42, 0, 0, 0, 0.012, 0.78, 0.012, false); }
    if (lift > 0.02) for (const s of [-1, 1]) R.trs('cyl', MAT.steel, x + s * 0.42, 1.0 + lift * 0.5, z, 0, 0, 0, 0.02, lift * 0.5, 0.02);
    // the wax seal on the latch, running as it melts, and three status bulbs on the plinth (one per lamp)
    const melt = this.vitrineLift, wax = R.trs('sphereLow', MAT.paint, x + 0.45, y0 + 0.05 - melt * 0.4, z, 0, 0, 0, 0.07, 0.06 * (1 - melt * 0.7) + 0.01, 0.07);
    if (wax) { wax.tint[0] = 1.5; wax.tint[1] = 0.12; wax.tint[2] = 0.1; }
    this.lamps.forEach((L, i) => {
      const warn = L.lit > 0 && L.lit < 8 && L.lit < 1e8 && Math.sin(t * 14) < 0;
      const bl = R.trs('sphereLow', MAT.screen, x + 0.49, 0.72, z - 0.25 + i * 0.25, 0, 0, 0, 0.04, 0.04, 0.04, false);
      if (bl) { if (L.lit > 0 && !warn) { bl.emis[0] = 3; bl.emis[1] = 1.6; bl.emis[2] = 0.3; } else { bl.emis[0] = 0.15; bl.emis[1] = 0.05; bl.emis[2] = 0.02; } }
    });
  },
  drawSafe(R) {
    const S = SAFE, hx = S.x0, hz = S.z + 0.06, a = -this.safeDoor * 1.85, ca = Math.cos(a), sa = Math.sin(a);
    // a door-local point (x along the door from the hinge, y up, z out of its face) -> world
    const P = (lx, ly, lz, out) => V3.set(out, hx + lx * ca + lz * sa, ly, hz - lx * sa + lz * ca);
    const W = S.x1 - S.x0, A = this.tmp, tint = (it, c) => { if (it) { it.tint[0] = c[0]; it.tint[1] = c[1]; it.tint[2] = c[2]; } return it; };
    const green = [0.55, 0.85, 0.6], brass = [1.4, 1.05, 0.45];
    P(W / 2, S.h / 2, 0, A); tint(R.trs('box', MAT.steel, A[0], A[1], A[2], a, 0, 0, W, S.h, 0.12), green);
    P(W / 2, S.h - 0.18, 0.065, A); tint(R.trs('box', MAT.copper, A[0], A[1], A[2], a, 0, 0, 0.5, 0.08, 0.01, false), brass);
    for (const ly of [0.3, S.h - 0.3]) { P(-0.02, ly, 0.02, A); R.trs('cyl', MAT.steel, A[0], A[1], A[2], 0, 0, 0, 0.035, 0.12, 0.035); }
    // the handle wheel
    P(W / 2, 0.55, 0.09, A); tint(R.trs('torus', MAT.copper, A[0], A[1], A[2], a, Math.PI / 2, 0, 0.12, 0.25, 0.12), brass);
    for (let k = 0; k < 3; k++) { const r = k * Math.PI / 3 + this.safeDoor * 3; P(W / 2, 0.55, 0.09, A); R.trs('box', MAT.copper, A[0], A[1], A[2], a, 0, r, 0.22, 0.02, 0.02, false); }
    // four dials: a knob with a white pointer and ten ticks round it (the brass tick is zero, at the top)
    for (const d of this.dials) {
      const lx = d.x - S.x0;
      P(lx, S.dialY, 0.1, A); R.trs('cyl', MAT.rubber, A[0], A[1], A[2], a, Math.PI / 2, 0, 0.09, 0.05, 0.09);
      const th = Math.PI / 2 - d.ang * Math.PI / 5;
      P(lx + Math.cos(th) * 0.05, S.dialY + Math.sin(th) * 0.05, 0.13, A); tint(R.trs('box', MAT.porcelain, A[0], A[1], A[2], a, 0, th, 0.07, 0.016, 0.01, false), [1.3, 1.3, 1.3]);
      for (let k = 0; k < 10; k++) { const tk = Math.PI / 2 - k * Math.PI / 5; P(lx + Math.cos(tk) * 0.12, S.dialY + Math.sin(tk) * 0.12, 0.07, A); tint(R.trs('box', k ? MAT.steel : MAT.copper, A[0], A[1], A[2], a, 0, tk, k ? 0.025 : 0.04, 0.01, 0.008, false), k ? [1.2, 1.2, 1.2] : brass); }
    }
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
