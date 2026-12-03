// =====================================================================================
// ANNEXES: side wings off the Act I floors, so a floor is more than one hall and one door. Each one has its own
// puzzle, a bit of platforming, something to find and something wrong in the dark.
//   DYE VATS (off the Pressure Gallery, west wall): a pit of violet dye you cross on vat lids - fall in and it
//     drags you under (back to the landing, hurt). Carry the power cable from the node by the door across the lids,
//     round two relays, to the receptacle on the far balcony: the prize cage lifts. Toy heads bob in the dye
//     and turn to watch you.
//   TEST LANES (off the Reclamation Hall, east wall): a GrabPack test range. Smash the three glass targets at the
//     end of the lanes with charged PRESSURE shots to open the prize cage; shove the crate under the stock shelf
//     to climb up to what is hidden there. The crash-test dummies are never quite where you left them.
//   SPOOL STORE (off the Spool Foundry, west wall): a tall store room. Climb the crate stacks to the high catwalk
//     and wrench the lever at the end: the lights die, spools come down off the racks, and the cage opens.
// Every wing is inside its floor's sector (the sector bounds are widened to take it).
// =====================================================================================
const ANNEX_OPEN = {   // the doorways (shared by the floor's wall and the wing's wall)
  vats: { sector: 2, side: 'w', z0: -26.8, z1: -24.8 },
  lanes: { sector: 1, side: 'e', z0: -5.7, z1: -3.7 },
  store: { sector: 3, side: 'w', z0: -89.6, z1: -87.6 }
};
PICKUP_SPOTS.push(
  { kind: 'collect', c: 30, label: 'ROCKING HORSE', sector: 2, pos: [-20.0, 0.78, -45.0], lock: 'AX_VATS' },
  { kind: 'note', note: 9, sector: 2, pos: [-19.4, 0.78, -44.85], lock: 'AX_VATS' },
  { kind: 'collect', c: 31, label: 'TOY ROBOT', sector: 1, pos: [13.8, 0.05, -15.3], lockIf: 'annex:lanes' },
  { kind: 'collect', c: 32, label: 'MARBLE BAG', sector: 1, pos: [24.6, 1.48, -1.6] },
  { kind: 'note', note: 10, sector: 1, pos: [23.6, 1.48, -1.4] },
  { kind: 'collect', c: 33, label: 'WOODEN SPOOL DOLL', sector: 3, pos: [-18.9, 3.62, -78.6], lockIf: 'annex:store' },
  { kind: 'note', note: 11, sector: 3, pos: [-18.0, 3.62, -78.4], lockIf: 'annex:store' }
);
COLLECT_TINT.push([1.1, 0.55, 0.3], [0.35, 0.9, 0.45], [0.4, 0.55, 1.4], [1.3, 1.0, 0.65]);
NOTES.push(
  { title: 'DYE VATS - SAFETY CARD', stamp: 'CONDEMNED', text: 'Vats 1 to 9 drained for cleaning.\nVat 10 is NOT drained. Vat 10 is never drained.\n\nThe night shift say the dye moves on its own. It does not. Stop saying it.\n\nIf something in the vat looks at you, do not look back. Walk to the door. Do not run on the lids.\n\n- Floor Safety Office' },
  { title: 'TEST LANE LOG', stamp: 'PASSED', text: 'GrabPack field trial, lane 3.\nSubject: Floor Supervisor R. L.\n\nPressure hand: target glass broken at full charge - green, yellow, RED. Partial charge only cracks it.\n\nThe dummies were reset to the start line at 6 PM. At 6:20 they were halfway down the lanes. Nobody was in the room.\n\nWe have stopped resetting them.' },
  { title: 'STOREROOM INVENTORY', stamp: 'MISSING', text: 'Spools, large: 212\nSpools, small: 1,040\nDolls, spool type, finished: 0\nDolls, spool type, unfinished: 0\n\nThere were 60 unfinished dolls on rack C on Friday.\nOn Monday the rack was empty and every spool in the room had been rewound.\n\nWhoever is doing this: they are not ours to finish.' }
);
UV_SECRETS.push(
  { sector: 2, pos: [-23.98, 2.6, -36.5], yaw: -Math.PI / 2, lines: ['DON\'T LOOK AT THE HEADS.', 'CABLE ROUND BOTH RELAYS  >>>'] },
  { sector: 1, pos: [25.98, 2.4, -8.0], yaw: Math.PI / 2, lines: ['RED  =  BREAK.', 'SHOVE THE CRATE UNDER THE SHELF  >>>'] },
  { sector: 3, pos: [-19.98, 4.9, -84.0], yaw: -Math.PI / 2, lines: ['THE LEVER IS AT THE TOP.', 'SO IS SOMETHING ELSE.'] }
);

const Annex = {
  tmp: V3.create(), tmp2: V3.create(), heads: [], dummies: [], lanes: [], cages: {}, flags: {}, said: {}, spools: [],
  build(L) {
    const DH = SCALE.doorHeight;
    this.heads.length = 0; this.dummies.length = 0; this.lanes.length = 0; this.spools.length = 0;
    // widen the three floors' sectors to take their wings (the props and puzzle placers keep using the hall's own box: s.core)
    const widen = (S, x0, z0, x1, z1) => { const s = L.sectors[S]; if (!s) return; if (!s.core) s.core = { min: V3.create(s.min[0], s.min[1], s.min[2]), max: V3.create(s.max[0], s.max[1], s.max[2]) }; s.min[0] = Math.min(s.min[0], x0); s.min[2] = Math.min(s.min[2], z0); s.max[0] = Math.max(s.max[0], x1); s.max[2] = Math.max(s.max[2], z1); };
    widen(2, -24, -48, 10, -24); widen(1, -12, -24, 26, 0); widen(3, -20, -92, 6, -48);

    // ---------------------------------------------------------------- DYE VATS
    {
      const S = 2, X0 = -24, X1 = -10.5, Z0 = -46, Z1 = -24.5;
      L.room(S, X0, Z0, X1, Z1, 6.0, MAT.concrete, MAT.rustIron, MAT.concrete, { e: [[ANNEX_OPEN.vats.z0, ANNEX_OPEN.vats.z1, DH]] }, SURFACE.CONCRETE);
      // the landing by the door, the curb round the vat, the dye
      L.solid(S, -14.6, 0, -29.2, X1, 0.4, -29.0, MAT.hazard, SURFACE.METAL);
      L.solid(S, -14.6, 0, -29.2, -14.4, 0.4, Z1, MAT.hazard, SURFACE.METAL);
      L.geom(S, X0, 0.28, Z0, -14.6, 0.3, Z1, MAT.gel);
      L.geom(S, -14.6, 0.28, Z0, X1, 0.3, -29.2, MAT.gel);
      // the lids you cross (all 0.75 high): start, stepping stones, two relay islands, the far balcony
      const lid = (x0, z0, x1, z1) => { L.solid(S, x0, 0, z0, x1, 0.75, z1, MAT.rustIron, SURFACE.METAL); L.geom(S, x0 - 0.02, 0.72, z0 - 0.02, x1 + 0.02, 0.77, z1 + 0.02, MAT.hazard); };
      L.solid(S, -14.35, 0, -28.4, -13.8, 0.38, -25.4, MAT.steel, SURFACE.METAL);   // a step up from the landing
      lid(-16.0, -28.6, -14.4, -25.4);
      lid(-18.6, -28.0, -17.2, -26.6);
      lid(-21.6, -29.0, -20.2, -27.6);
      lid(-22.9, -31.8, -21.5, -30.4);
      lid(-22.9, -34.6, -21.5, -33.2);
      lid(-23.75, -38.2, -21.2, -36.0);
      lid(-19.6, -38.0, -18.2, -36.6);
      lid(-16.6, -39.6, -15.2, -38.2);
      lid(-16.6, -43.2, -14.4, -41.0);
      lid(-23.75, -45.75, -17.9, -42.6);
      this.vatsSrc = L.powerSource(S, -13.2, 1.5, -24.55, 0, -1);
      const R1 = L.peg(S, -22.5, -37.1, true, 'RELAY V1'), R2 = L.peg(S, -15.5, -42.1, true, 'RELAY V2');
      L.receptacle(S, -23.95, 2.35, -44.2, 1, 0, true, [R1.id, R2.id], 'AX_VATS', 'PRIZE CAGE');
      L.cage(S, -21.1, -45.7, -18.6, -44.2, 2.2, 'AX_VATS', null, true);
      // pipes, a gantry over the vat, lights (one of them dead), a vent high on the north wall
      L.pipeX(S, X0, X1, 5.4, -30, 0.2); L.pipeX(S, X0, X1, 5.0, -40, 0.14, MAT.copper);
      L.pipeZ(S, Z0, Z1, 5.6, -17, 0.16);
      for (let x = -22; x <= -13; x += 1.5) L.geom(S, x - 0.05, 5.0, Z0, x + 0.05, 5.1, Z1, MAT.steel);
      L.light(S, -12.4, 4.2, -26.5, LIGHTING.fillColor, 2.2, 7, 0, 'cage', 0.4);
      L.light(S, -19, 4.6, -33, [0.7, 0.3, 1.0], 2.6, 10, 1, 'none', 0.5);
      L.light(S, -20.5, 3.4, -44, LIGHTING.hazardColor, 2.4, 6, 0, 'cage', 0.5);
      L.hazardLamp(S, -10.85, 3.6, -27.8);
      L.vent(S, -17, 5.94, -44, 0, 0);
      // NPCs keep out of the dye (Giblet waits on the landing)
      if (L.navBlocks) L.navBlocks.push([X0, Z0, -14.4, Z1], [-14.4, Z0, X1, -29.0]);
      // toy heads floating in the dye
      for (const [x, z] of [[-19.5, -31.5], [-17.5, -34.2], [-20.3, -40.5], [-13.2, -35.0], [-12.0, -42.5], [-18.4, -29.8]]) this.heads.push({ x, z, y: 0.3, ph: gameRng() * 6, yaw: gameRng() * 6, bob: 0 });
    }

    // ---------------------------------------------------------------- TEST LANES
    {
      const S = 1, X0 = 12.5, X1 = 26, Z0 = -16, Z1 = -0.5;
      L.room(S, X0, Z0, X1, Z1, 7.0, MAT.wood, MAT.paint, MAT.concrete, { w: [[ANNEX_OPEN.lanes.z0, ANNEX_OPEN.lanes.z1, DH]] }, SURFACE.WOOD);
      // three lanes divided by low walls, a firing line, a glass target at the end of each lane
      for (const z of [-12.6, -9.2]) L.solid(S, 16.5, 0, z - 0.1, 25.0, 1.1, z + 0.1, MAT.paint, SURFACE.WOOD);
      L.geom(S, 16.0, 0.005, -15.8, 16.25, 0.012, -6.0, MAT.hazard);
      for (let i = 0; i < 3; i++) {
        const zc = -14.3 + i * 3.4;
        const b = L.breakable(S, 25.6, 0.6, zc - 0.9, 25.8, 2.4, zc + 0.9, 'glass');
        Level.namedPanels['lane' + i] = b; this.lanes.push(b);
        L.geom(S, 25.8, 0.4, zc - 1.0, 25.98, 2.6, zc + 1.0, MAT.rustIron);
        L.light(S, 24.6, 3.0, zc, LIGHTING.hazardColor, 1.6, 4, 0, 'cage', 0.35);
        // a crash-test dummy in every lane
        this.dummies.push({ x: 18 + i * 0.6, z: zc + 0.4, yaw: -Math.PI / 2, home: [18 + i * 0.6, zc + 0.4], moved: 0, cool: 6 + i * 3 });
      }
      // the prize cage in the corner behind the firing line, opened when all three targets are broken
      const C = L.cage(S, 13.0, -15.8, 14.6, -14.8, 1.4, null, null, true); C.kp = { open: false }; this.cages.lanes = C;
      // the stock shelf up in the corner (1.45 high: too high to jump to from the floor) and the crate you shove under it
      L.solid(S, 22.4, 0, -3.2, 25.75, 1.45, -0.75, MAT.wood, SURFACE.WOOD);
      L.geom(S, 22.38, 1.43, -3.22, 25.77, 1.47, -0.73, MAT.hazard);
      L.pushable(S, 23.4, -6.6, 0.55, 0.55, 0.375, 'laneCrate');
      L.light(S, 19, 6.2, -8, LIGHTING.fillColor, 2.6, 12, 1, 'bulb', 0.5);
      L.light(S, 24, 3.4, -2, [1.0, 0.85, 0.6], 1.6, 4, 0, 'cage', 0.4);
      L.pipeX(S, X0, X1, 6.4, -1.2, 0.18); L.pipeZ(S, Z0, Z1, 6.1, 25.6, 0.14, MAT.copper);
      L.desk(S, 14.0, -11.6, true);
      L.locker(S, 13.0, -1.2, Math.PI);
      L.hazardLamp(S, 12.85, 3.6, -6.5);
    }

    // ---------------------------------------------------------------- SPOOL STORE
    {
      const S = 3, X0 = -20, X1 = -6.5, Z0 = -91.75, Z1 = -77.5;
      L.room(S, X0, Z0, X1, Z1, 7.5, MAT.grating, MAT.concrete, MAT.steel, { e: [[ANNEX_OPEN.store.z0, ANNEX_OPEN.store.z1, DH]] }, SURFACE.METAL);
      // the crate stacks up the south wall: 0.75, 1.5, 2.25, 3.0 - then the catwalk at 3.6 along the west wall
      const crate = (x0, x1, top) => { L.solid(S, x0, 0, -91.6, x1, top, -90.2, MAT.wood, SURFACE.WOOD); L.geom(S, x0, top - 0.04, -91.62, x1, top + 0.01, -90.18, MAT.hazard); };
      crate(-10.6, -9.2, 0.75); crate(-12.6, -11.2, 1.5); crate(-14.6, -13.2, 2.25); crate(-16.6, -15.2, 3.0);
      L.catwalk(S, -19.85, -91.6, -17.4, -77.65, 3.6);
      L.rail(S, -17.4, -89.8, -17.4, -77.65, 3.6);
      // spool racks along the north wall and down the middle
      for (const x of [-15.5, -12.5, -9.5]) { L.solid(S, x - 1.1, 0, -79.2, x + 1.1, 2.6, -77.7, MAT.rustIron, SURFACE.METAL); for (let k = 0; k < 3; k++) L.builders[S].cylinder(x - 0.6 + k * 0.6, -78.45, 2.6, 3.2, 0.26, 10, MAT.furViolet); }
      L.solid(S, -14.5, 0, -86.0, -10.5, 1.8, -84.6, MAT.rustIron, SURFACE.METAL);
      for (let k = 0; k < 5; k++) L.builders[S].cylinder(-14 + k * 0.85, -85.3, 1.8, 2.3, 0.3, 10, k % 2 ? MAT.clothWine : MAT.furViolet);
      L.lever(S, -19.9, 4.6, -79.2, 1, 0, 'AX_SPOOL');
      L.cage(S, -19.6, -79.1, -17.6, -77.8, 4.9, null, null, true).kp = { open: false };
      this.cages.store = Level.cages[Level.cages.length - 1];
      L.light(S, -13, 6.8, -84, LIGHTING.fillColor, 2.2, 11, 1, 'bulb', 0.45);
      L.light(S, -18.6, 5.6, -84, LIGHTING.hazardColor, 1.8, 6, 0, 'cage', 0.4);
      L.pipeZ(S, Z0, Z1, 6.9, -7.2, 0.2); L.pipeX(S, X0, X1, 6.6, -90.8, 0.14, MAT.copper);
      L.hazardLamp(S, -6.85, 3.6, -86.2);
      this.storeLever = Level.levers[Level.levers.length - 1];
    }
  },

  reset() { this.flags = {}; this.said = {}; this.spools.length = 0; if (this.cages.lanes) this.cages.lanes.kp.open = false; if (this.cages.store) this.cages.store.kp.open = false; for (const d of this.dummies) { d.x = d.home[0]; d.z = d.home[1]; d.moved = 0; } },
  isOpen(id) { return !!this.flags[id]; },
  inVats(b) { return b[0] < -10.5 && b[0] > -24 && b[2] < -24.5 && b[2] > -46 && !(b[0] > -14.4 && b[2] > -29.0); },
  say(id, who, line) { if (this.said[id]) return; this.said[id] = true; Dialogue.say(who, line); },

  update(dt) {
    const b = Player.body.pos, cur = Streaming.current;
    // DYE VATS: the dye drags you under
    if (cur === 2 && this.inVats(b) && b[1] < 0.2 && Game.isGameplay() && !Admin.noclip) {
      sfx('gelSquelch', b); sfx('crash', b); Player.addTrauma(0.5); Renderer.post.redWave = Math.max(Renderer.post.redWave, 0.5);
      V3.set(b, -12.3, 0.05, -26.6); V3.set(Player.body.vel, 0, 0, 0);
      if (!Game.invulnerable) DeepWorks.hurt(20, 'DRAGGED UNDER THE DYE', null, true);
      GrabPack.showHint('THE DYE PULLED YOU UNDER - stay on the lids');
      this.say('vatFall', 'THIMBLE', 'BUD! Okay - okay, you\'re out. Something had your ankle. Stay ON the lids.');
    }
    if (cur === 2 && b[0] < -10.6 && b[2] < -24.6) this.say('vats', 'THIMBLE', 'A dye vat room... the lids are the only way across. And bud? Don\'t look at the heads.');
    if (!this.flags.vats && Level.receptacles.some(r => r.action === 'AX_VATS' && r.powered)) {
      this.flags.vats = true;
      Lights.blackout = 0.85; this.vatsDark = 2.6; sfx('screech', V3.set(this.tmp, -18, 1, -36)); sfx('power', b);
      Dialogue.say('THIMBLE', 'The cage is up! ...Why did the lights go? Why are they all LOOKING at us?');
    }
    if (this.vatsDark > 0) { this.vatsDark -= dt; if (this.vatsDark <= 0) Lights.blackout = 0; }
    // the heads bob, and turn to face you when you are in the room
    for (const h of this.heads) {
      h.ph += dt; h.bob = Math.sin(h.ph * 1.3) * 0.06;
      if (cur === 2 && b[0] < -10.5) { const want = Math.atan2(b[0] - h.x, b[2] - h.z); h.yaw += wrapAngle(want - h.yaw) * Math.min(1, dt * (this.flags.vats ? 3 : 0.6)); }
    }

    // TEST LANES: three targets
    if (!this.flags.lanes && this.lanes.length && this.lanes.every(q => q.broken)) {
      this.flags.lanes = true; this.cages.lanes.kp.open = true;
      sfx('power', V3.set(this.tmp, 25, 1, -15)); sfx('doorStart', this.tmp);
      Dialogue.say('THIMBLE', 'All three! The prize cage is open - that\'s how they tested these packs, huh? Red means break.');
    }
    if (cur === 1 && b[0] > 12.6) this.say('lanes', 'THIMBLE', 'A test range! Glass targets at the end of the lanes - I bet the PRESSURE hand at full charge does it. And... those dummies. Were they facing us before?');
    // the dummies creep down the lanes while you aren't looking
    if (cur === 1 && b[0] > 12.5) {
      const fwd = Renderer.camFwd;
      for (const d of this.dummies) {
        d.cool -= dt;
        const dx = d.x - b[0], dz = d.z - b[2], dl = Math.hypot(dx, dz) || 1, look = (dx * fwd[0] + dz * fwd[2]) / dl;
        if (d.cool <= 0 && look < 0.2 && dl > 3) {
          d.cool = 5 + gameRng() * 6;
          if (d.moved < 4) { d.x = Math.min(24.5, d.x + 1.4); d.moved++; }
          d.yaw = Math.atan2(-(b[0] - d.x), -(b[2] - d.z));
          sfx('legJoint', V3.set(this.tmp, d.x, 1, d.z));
          if (d.moved === 2) this.say('dummy', 'THIMBLE', 'That one MOVED. I saw - well, I didn\'t see. That\'s the problem.');
        }
      }
    }

    // SPOOL STORE: the lever at the top of the catwalk
    if (!this.flags.store && this.storeLever && this.storeLever.pulled) {
      this.flags.store = true; this.cages.store.kp.open = true;
      Lights.blackout = 0.9; this.storeDark = 3.2; sfx('power', b); sfx('bells', V3.set(this.tmp, -9, 2, -80));
      for (let k = 0; k < 6; k++) { const x = -15.5 + (k % 3) * 3; this.spools.push({ x, y: 3.0, z: -79.6 - (k > 2 ? 0.5 : 0), vy: 0, vz: -1.5 - gameRng() * 2, t: k * 0.35, spin: 0, zmin: x > -14.8 && x < -10.2 ? -84.2 : -89.9 }); }
      Dialogue.say('THIMBLE', 'Lights - LIGHTS! ...Those were bells. That was HIS bells. Grab what\'s in the cage and let\'s go.');
    }
    if (this.storeDark > 0) { this.storeDark -= dt; if (this.storeDark <= 0) Lights.blackout = 0; }
    for (const s of this.spools) {
      if (s.t > 0) { s.t -= dt; continue; }
      if (s.y > 0.3) { s.vy -= 9.8 * dt; s.y = Math.max(0.3, s.y + s.vy * dt); if (s.y <= 0.3) { sfx('thump', V3.set(this.tmp, s.x, 0.3, s.z)); s.vy = 0; } }
      else if (Math.abs(s.vz) > 0.05) { s.z = Math.max(s.zmin, s.z + s.vz * dt); if (s.z <= s.zmin) s.vz = 0; s.vz *= Math.exp(-dt * 0.9); }
      s.spin += s.vz * dt * 3;
    }
    if (cur === 3 && b[0] < -6.6 && b[2] < -77.6) this.say('store', 'THIMBLE', 'A store room. That catwalk goes all the way up - and there\'s a lever at the top. Climb the crates, bud.');
  },

  submit(vis) {
    const R = RenderQueue, t = Game.time;
    if (vis[2]) for (const h of this.heads) {
      // a toy head half sunk in the dye: pale face, two button eyes, a stitched smile
      const y = h.y + h.bob, sy = Math.sin(h.yaw), cy = Math.cos(h.yaw);
      const it = R.trs('sphere', MAT.porcelain, h.x, y, h.z, h.yaw, 0, 0, 0.26, 0.24, 0.26); if (it) { it.tint[0] = 0.85; it.tint[1] = 0.78; it.tint[2] = 0.8; }
      for (const sd of [-1, 1]) { const e = R.trs('sphereLow', MAT.rubber, h.x + sy * 0.22 + cy * sd * 0.09, y + 0.07, h.z + cy * 0.22 - sy * sd * 0.09, 0, 0, 0, 0.04, 0.04, 0.03); if (e && this.flags.vats) { e.emis[0] = 0.8; e.emis[1] = 0.05; e.emis[2] = 0.1; } }
      const m = R.trs('box', MAT.rubber, h.x + sy * 0.24, y - 0.05, h.z + cy * 0.24, h.yaw, 0, 0, 0.12, 0.012, 0.01); if (m) { m.tint[0] = 0.3; m.tint[1] = 0.05; m.tint[2] = 0.08; }
    }
    if (vis[1]) for (const d of this.dummies) {
      // a crash-test dummy: yellow-and-black body, round head with the target mark, stiff arms
      const it = R.trs('box', MAT.plastic, d.x, 0.95, d.z, d.yaw, 0, 0, 0.38, 0.6, 0.24); if (it) { it.tint[0] = 1.3; it.tint[1] = 1.05; it.tint[2] = 0.25; }
      R.trs('box', MAT.rubber, d.x, 0.45, d.z, d.yaw, 0, 0, 0.34, 0.9, 0.2);
      const hd = R.trs('sphere', MAT.plastic, d.x, 1.5, d.z, d.yaw, 0, 0, 0.15, 0.17, 0.15); if (hd) { hd.tint[0] = 1.3; hd.tint[1] = 1.05; hd.tint[2] = 0.25; }
      const fx = -Math.sin(d.yaw), fz = -Math.cos(d.yaw);
      const mk = R.trs('cyl', MAT.rubber, d.x + fx * 0.14, 1.5, d.z + fz * 0.14, d.yaw, Math.PI / 2, 0, 0.06, 0.02, 0.06); if (mk) { mk.tint[0] = 0.1; mk.tint[1] = 0.1; mk.tint[2] = 0.1; }
      for (const sd of [-1, 1]) R.trs('box', MAT.plastic, d.x + Math.cos(d.yaw) * sd * 0.26, 1.0, d.z - Math.sin(d.yaw) * sd * 0.26, d.yaw, 0, 0, 0.09, 0.55, 0.09);
    }
    if (vis[3]) for (const s of this.spools) {
      if (s.t > 0) continue;
      R.trs('cyl', MAT.furViolet, s.x - 0.3, s.y, s.z, 0, 0, Math.PI / 2, 0.28, 0.6, 0.28);
      R.trs('cyl', MAT.wood, s.x - 0.34, s.y, s.z, 0, 0, Math.PI / 2, 0.34, 0.06, 0.34);
      R.trs('cyl', MAT.wood, s.x + 0.28, s.y, s.z, 0, 0, Math.PI / 2, 0.34, 0.06, 0.34);
    }
  }
};
