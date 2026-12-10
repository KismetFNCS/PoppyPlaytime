// =====================================================================================
// THE WARD: the old hospital wing off the east wall of the Drainage Catacombs (through the door past the sludge
// channel). Everything is inside the catacombs' sector 8, which is widened east to take it.
//   CORRIDOR: tiled, flooded, glass underfoot. At the end, the BLAST DOORS: fused shut on the emergency grid.
//     Harlan, over the radio: your old pack can't carry that load. This is the cable tutorial: latch a hand on
//     the power node, walk the line round both relays (it turns neon blue and pulses while it is looped), then
//     fire the other hand into the BLAST DOOR GRID. A snap, both hands let go, the doors grind open in three stages.
//   TRAUMA WARD (up the short hall): twenty CRT monitors stacked on the far wall. Nineteen show static, one his
//     eye. Walk in and he talks over the intercom; the screens all snap to his eye; and Rich speaks for the first
//     time ("You talk too much."). Harlan laughs.
//   PREP ROOM (east of the ward): a glass containment vault holds the PACK 4.0 in its cradle, locked from the
//     console. Open the coolant hatch on the back of the console and vent the liquid nitrogen into its circuits:
//     the lock dies and the vault lifts. Take the pack: it can carry the emergency grid.
//   MORGUE (off the corridor): cold drawers, a sheeted gurney, and Harlan's old valve radio. Tune it in.
//   WARD STORE (behind the blast doors): what he kept back there.
// Once you have the PACK 4.0, the Surgeon walks his rounds in the ward instead of the catacombs.
// =====================================================================================
const WARD = {
  door: [-247.6, -245.6],                       // catacombs east wall (x 14) -> the corridor
  hall: [14.5, -249, 34, -244.6, 3.6],          // x0, z0, x1, z1, height
  link: [22, -244.1, 24.4, -234.5, 3.2],
  ward: [16, -234, 32, -218, 5.0],
  prep: [32.5, -234, 44, -218, 4.2],
  morgue: [14.5, -244.1, 21.5, -234.5, 3.2],
  store: [34.5, -252, 44, -240, 4.0],
  blast: [-248.6, -246.6],                      // the blast doors, on the corridor's east wall (x 34.25)
  monitors: { x: 24, z: -219.0, cols: 5, rows: 4, dx: 1.18, dy: 0.86, y0: 0.78, live: 12, dead: 3 },
  pack: [42.3, 1.02, -226.0],                   // the PACK 4.0 on its cradle in the vault
  hatch: [39.55, 0.62, -225.8],                 // the coolant hatch on the back of the console
  radio: [20.3, 1.0, -236.0],
  route: [[24.0, -246.8], [30.5, -246.2], [23.2, -238.5], [19.5, -229.5], [28.5, -222], [24.2, -231.5], [37, -221], [37.5, -231]]
};
PICKUP_SPOTS.push(
  { kind: 'note', note: NOTES.length, sector: 8, pos: [36.4, 1.02, -250.9], lock: 'WARD_BLAST' },
  { kind: 'collect', c: 37, label: 'SURGEON\'S PENLIGHT', sector: 8, pos: [42.6, 1.02, -250.6], lock: 'WARD_BLAST' }
);
while (COLLECT_TINT.length < 37) COLLECT_TINT.push([1.0, 1.0, 1.0]);
COLLECT_TINT.push([0.85, 0.95, 1.3]);
NOTES.push({ title: 'WARD 9 - NIGHT SISTER\'S BOOK', stamp: 'SEALED', text: 'The trauma ward was closed after the flood. The monitors were NOT switched off.\nThey are not on the mains. Nobody knows what they run on.\n\nThe 4.0 frame in the prep room is Mr. Smithers\'s. Do not touch it. He says it is "for a friend".\n\nThe blast doors take more current than any pack we have. He says that is the point.\n\nThe tall one still does his rounds at night. Stay off the corridor after lights out.\n\n- Sister M.' });
UV_SECRETS.push(
  { sector: 8, pos: [33.74, 2.3, -244.9], yaw: Math.PI / 2, lines: ['ROUND BOTH RELAYS.', 'THE OLD PACK CAN\'T HOLD IT.'] },
  { sector: 8, pos: [16.26, 2.6, -226.0], yaw: -Math.PI / 2, lines: ['HE IS EVERY SCREEN.', 'DON\'T ANSWER HIM.'] }
);

const Ward = {
  tmp: V3.create(), tmp2: V3.create(), m: M4.create(), m2: M4.create(),
  flags: {}, said: {}, cage: null, prompt: '', target: null, hatchOpen: 0, vent: -1, scene: -1, sync: 0, blastT: -1,
  build(L) {
    const S = 8, DH = SCALE.doorHeight, T = WARD;
    // widen the catacombs to take the wing (the catacombs' own props keep the hall's box: s.core)
    const s = L.sectors[S];
    if (s) { if (!s.core) s.core = { min: V3.create(s.min[0], s.min[1], s.min[2]), max: V3.create(s.max[0], s.max[1], s.max[2]) }; s.max[0] = Math.max(s.max[0], 44.5); }
    const tile = MAT.porcelain, floor = MAT.concrete, ceil = MAT.concrete;
    // ---------------------------------------------------------------- the corridor
    {
      const [x0, z0, x1, z1, h] = T.hall;
      L.room(S, x0, z0, x1, z1, h, floor, tile, ceil, { w: [[T.door[0], T.door[1], DH]], s: [[16, 17.8, DH], [22, 24.4, DH]], e: [[T.blast[0], T.blast[1], DH]] }, SURFACE.CONCRETE);
      // stagnant water down the middle, broken vials, a toppled wheelchair, a dado rail of green tile
      for (const [a, b] of [[15.2, 20.5], [21.5, 27.0], [28.4, 33.4]]) L.geom(S, a, 0, -248.2, b, 0.012, -245.4, MAT.screen);
      L.geom(S, x0, 1.05, z0, x1, 1.12, z0 + 0.03, MAT.clothTeal); L.geom(S, x0, 1.05, z1 - 0.03, x1, 1.12, z1, MAT.clothTeal);
      for (const [x, z] of [[18.2, -246.1], [19.0, -247.3], [25.6, -245.6], [26.1, -245.9], [32.2, -247.9]]) L.geom(S, x - 0.03, 0, z - 0.015, x + 0.03, 0.03, z + 0.015, MAT.plastic);
      L.solid(S, 20.4, 0, -248.9, 21.3, 0.55, -248.1, MAT.steel, SURFACE.METAL);
      L.builders[S].cylinder(20.85, -248.5, 0.25, 0.27, 0.36, 10, MAT.rubber);
      // the emergency grid: its power node on the north wall, two relays to loop the line round, the door's socket
      this.src = L.powerSource(S, 26.6, 1.5, -248.95, 0, 1);
      const R1 = L.peg(S, 29.0, -245.3, true, 'RELAY W1'), R2 = L.peg(S, 31.4, -248.3, true, 'RELAY W2');
      this.socket = L.receptacle(S, 33.95, 1.6, -245.35, -1, 0, true, [R1.id, R2.id], 'WARD_BLAST', 'BLAST DOOR GRID');
      this.socket.gate = () => this.flags.pack;
      this.socket.gateMsg = 'THE OLD PACK CAN\'T HOLD THE EMERGENCY GRID - it threw your hand off. You need more pressure';
      // the blast doors: heavy, striped, their locking pins fused into the frame
      this.blast = L.door('WB', S, S, 'x', 34.25, T.blast[0], T.blast[1], DH, false);
      this.blast.locked = true; this.blast.speed = 0.22;
      // (its three fused locking pins are drawn in submit: they retract one per piston stage)
      L.light(S, 30.5, 3.2, -246.8, LIGHTING.hazardColor, 2.2, 6, 0, 'cage', 0.4);
      L.light(S, 18.5, 3.35, -246.8, [0.62, 0.85, 0.78], 1.6, 6, 2, 'none', 0.35);
      L.tube(S, 24.0, 3.58, -246.8, true, 1);
      L.hazardLamp(S, 33.7, 2.7, -244.95);
    }
    // ---------------------------------------------------------------- the hall up to the trauma ward
    {
      const [x0, z0, x1, z1, h] = T.link;
      L.room(S, x0, z0, x1, z1, h, floor, tile, ceil, { n: [[x0, x1, DH]], s: [[x0, x1, DH]] }, SURFACE.CONCRETE);
      L.geom(S, 22.5, 0, -243.6, 23.9, 0.012, -236.0, MAT.screen);
      // the heavy door at the hall end of the link: open, until Harlan slams it on Mr. Morsel (Collapse)
      this.link = L.door('WL', S, S, 'z', -244.35, x0, x1, DH, true);
      L.light(S, 23.2, 3.0, -239.5, [0.62, 0.85, 0.78], 1.2, 5, 3, 'none', 0.3);
    }
    // ---------------------------------------------------------------- the trauma ward
    {
      const [x0, z0, x1, z1, h] = T.ward, M = T.monitors;
      L.room(S, x0, z0, x1, z1, h, floor, tile, ceil, { n: [[22, 24.4, DH]], e: [[-227, -225, DH]] }, SURFACE.CONCRETE);
      // the monitor wall: a steel rack of twenty sets, five across and four high
      const w = M.cols * M.dx + 0.3;
      L.solid(S, M.x - w / 2, 0, M.z, M.x + w / 2, M.y0 + M.rows * M.dy, z1, MAT.steel, SURFACE.METAL);
      for (let r = 0; r < M.rows; r++) for (let c = 0; c < M.cols; c++) {
        const x = M.x + (c - (M.cols - 1) / 2) * M.dx, y = M.y0 + r * M.dy;
        L.geom(S, x - 0.52, y - 0.39, M.z - 0.1, x + 0.52, y + 0.39, M.z, MAT.rubber);              // the set's bezel
        L.geom(S, x + 0.34, y - 0.33, M.z - 0.11, x + 0.4, y - 0.29, M.z - 0.1, MAT.steel);           // its knob
      }
      // the operating table you would have woken on, its lamp, a tray, a drip stand, gurneys on their sides
      L.solid(S, 23.6, 0, -228.2, 24.6, 0.86, -225.8, MAT.paintMetal, SURFACE.METAL);
      L.geom(S, 23.55, 0.86, -228.0, 24.65, 0.92, -226.0, MAT.clothCream);
      L.geom(S, 23.5, 4.3, -227.5, 24.7, 4.36, -226.5, MAT.steel);
      L.solid(S, 25.4, 0, -226.4, 26.0, 0.95, -225.9, MAT.steel, SURFACE.METAL);
      L.pipeY(S, 22.8, -225.6, 0, 1.9, 0.02, MAT.steel);
      L.solid(S, 17.2, 0, -231.5, 19.2, 0.75, -230.7, MAT.paintMetal, SURFACE.METAL);
      L.solid(S, 28.6, 0, -224.0, 30.6, 0.75, -223.2, MAT.paintMetal, SURFACE.METAL);
      L.shelf(S, 16.1, -223.0, 16.6, -219.0, 2.2);
      L.shelf(S, 31.4, -233.8, 31.9, -230.0, 2.2);
      L.geom(S, 20.0, 0, -232.0, 22.4, 0.012, -229.6, MAT.screen); L.geom(S, 26.2, 0, -230.5, 29.0, 0.012, -228.6, MAT.screen);
      L.light(S, 24.1, 4.2, -227.0, [0.9, 0.95, 1.0], 3.2, 7, 0, 'none', 0.55);
      L.light(S, 24.0, 4.5, -223.5, [0.5, 0.85, 1.0], 2.2, 8, 0, 'none', 0.15);
      L.light(S, 18.0, 4.6, -232.5, [0.62, 0.85, 0.78], 1.2, 6, 3, 'none', 0.3);
    }
    // ---------------------------------------------------------------- the prep room and its containment vault
    {
      const [x0, z0, x1, z1, h] = T.prep;
      L.room(S, x0, z0, x1, z1, h, floor, tile, ceil, { w: [[-227, -225, DH]] }, SURFACE.CONCRETE);
      // the console (Harlan's set on top of it), its coolant line running back to the wall
      L.solid(S, 38.4, 0, -226.9, 39.4, 1.0, -224.7, MAT.steel, SURFACE.METAL);
      L.pipeX(S, 39.4, 41.0, 0.35, -225.2, 0.07, MAT.copper);
      L.pipeY(S, 40.95, -225.2, 0.35, 4.2, 0.07, MAT.copper);
      // the vault: a barred glass case on a plinth, the cradle inside
      L.solid(S, 41.3, 0, -227.3, 43.3, 0.12, -224.7, MAT.steel, SURFACE.METAL);
      L.solid(S, 41.85, 0.12, -226.5, 42.75, 0.9, -225.5, MAT.paintMetal, SURFACE.METAL);
      this.cage = L.cage(S, 41.3, -227.3, 43.3, -224.7, 2.5, null, null, true); this.cage.kp = { open: false };
      // overturned trolleys, a cabinet, steel sinks along the north wall
      L.solid(S, 33.2, 0, -233.6, 35.6, 0.9, -232.9, MAT.steel, SURFACE.METAL);
      L.solid(S, 43.2, 0, -221.5, 43.9, 1.9, -219.0, MAT.paintMetal, SURFACE.METAL);
      L.solid(S, 34.0, 0, -219.6, 36.4, 0.75, -218.6, MAT.paintMetal, SURFACE.METAL);
      L.light(S, 42.3, 3.4, -226.0, [0.66, 0.9, 1.0], 2.6, 6, 0, 'none', 0.5);
      L.light(S, 36.0, 3.6, -222.0, [0.62, 0.85, 0.78], 1.4, 7, 2, 'none', 0.3);
      L.light(S, 36.6, 2.6, -226.0, [0.85, 0.9, 1.0], 1.6, 5, 0, 'none', 0.2);
      L.hazardLamp(S, 43.8, 2.8, -227.8);
      // two big sets on stands either side of the vault, watching over the PACK 4.0
      for (const z of [-229.5, -222.5]) { L.solid(S, 43.05, 0, z - 0.75, 43.95, 0.8, z + 0.75, MAT.paintMetal, SURFACE.METAL); L.screen(S, 43.45, 0.8, z, Math.PI / 2, 1.6); }
      // a heap of old sets against the west wall, every screen an eye (HE IS EVERY SCREEN) - they follow you
      this.eyes = [];
      for (const [z, y, sc, dy] of [[-223.0, 0, 0.92, 0.06], [-221.9, 0, 0.92, -0.04], [-220.8, 0, 0.92, 0.1], [-222.45, 0.76, 0.85, -0.12], [-221.35, 0.76, 0.85, 0.08], [-221.9, 1.46, 0.75, 0.02]]) {
        const e = { x: 32.95, y, z, yaw: -Math.PI / 2 + dy, sc, ph: z * 7.3 + y * 3 };
        L.screen(S, e.x, e.y, e.z, e.yaw, e.sc); this.eyes.push(e);
      }
      Physics.addBox(32.5, 0, -223.6, 33.35, 2.1, -220.2, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, S);
    }
    // ---------------------------------------------------------------- the morgue
    {
      const [x0, z0, x1, z1, h] = T.morgue;
      L.room(S, x0, z0, x1, z1, h, floor, tile, ceil, { n: [[16, 17.8, DH]] }, SURFACE.CONCRETE);
      // nine cold-storage doors in the west wall
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) {
        const z = -242.4 + k * 1.15, y = 0.45 + r * 0.82;
        L.geom(S, x0, y - 0.36, z - 0.52, x0 + 0.06, y + 0.36, z + 0.52, MAT.steel);
        L.geom(S, x0 + 0.06, y + 0.12, z - 0.18, x0 + 0.1, y + 0.16, z + 0.18, MAT.paintMetal);
      }
      // a gurney with a sheet over it (just a sheet), the drain, the desk with the radio on it
      L.solid(S, 17.6, 0, -239.6, 18.4, 0.82, -237.6, MAT.paintMetal, SURFACE.METAL);
      L.geom(S, 17.55, 0.82, -239.5, 18.45, 0.98, -237.7, MAT.clothCream);
      L.geom(S, 17.75, 0.98, -239.2, 18.25, 1.08, -238.2, MAT.clothCream);
      L.builders[S].cylinder(18.0, -241.8, 0, 0.012, 0.18, 12, MAT.grating);
      L.solid(S, 19.6, 0, -236.6, 21.4, 0.95, -235.0, MAT.wood, SURFACE.WOOD);
      L.light(S, 18.0, 3.0, -238.5, [0.81, 0.91, 0.88], 1.4, 6, 3, 'none', 0.35);
    }
    // ---------------------------------------------------------------- the ward store, behind the blast doors
    {
      const [x0, z0, x1, z1, h] = T.store;
      L.room(S, x0, z0, x1, z1, h, floor, MAT.concrete, ceil, { w: [[T.blast[0], T.blast[1], DH]] }, SURFACE.CONCRETE);
      L.solid(S, 35.6, 0, -251.6, 37.4, 0.98, -250.4, MAT.wood, SURFACE.WOOD);
      L.solid(S, 41.8, 0, -251.6, 43.6, 0.98, -250.2, MAT.steel, SURFACE.METAL);
      L.shelf(S, 43.4, -248.0, 43.9, -241.0, 2.4);
      L.shelf(S, 38.0, -240.6, 42.0, -240.1, 2.4);
      L.crate(S, 36.2, -241.4, 0.9, 1);
      L.light(S, 39.0, 3.6, -246.0, LIGHTING.fillColor, 2.0, 8, 0, 'cage', 0.4);
    }
    if (L.navBlocks) L.navBlocks.push([41.2, -227.4, 43.4, -224.6]);
  },

  reset() {
    this.flags = {}; this.said = {}; this.scene = -1; this.sync = 0; this.vent = -1; this.hatchOpen = 0; this.blastT = -1; this.pins = 0; this.broken = false;
    if (this.link) { this.link.target = this.link.open = 1; this.link.locked = false; this.link.slam = false; }
    if (this.cage) this.cage.kp.open = false;
    if (this.blast) { this.blast.target = 0; this.blast.open = 0; this.blast.locked = true; }
    const C = this.surgeon();
    if (C && C.route === WARD.route) { C.route = SURGEON_ROUTE; C.wp = 1; V3.set(C.pos, SURGEON_ROUTE[0][0], 0, SURGEON_ROUTE[0][1]); }
  },
  say(id, who, line) { if (this.said[id]) return; this.said[id] = true; Dialogue.say(who, line); },
  surgeon() { return typeof Models !== 'undefined' && Models.creatures ? Models.creatures.find(c => c.name === 'surgeon') : null; },
  inWing(b) { return b[0] > 14.3 && b[2] < -217.8 && b[2] > -252.2; },
  inRoom(b, R) { return b[0] > R[0] && b[0] < R[2] && b[2] > R[1] && b[2] < R[3]; },

  // the blast-door socket closes the circuit: the doors grind open in three stages
  action(id) {
    if (id !== 'WARD_BLAST') return false;
    this.blastT = 0; this.flags.blast = true;
    Dialogue.say('RADIO', '(a burst of static) Listen to it scream. Told you that heap would hold together. Mostly.');
    return true;
  },

  update(dt) {
    const b = Player.body.pos, cur = Streaming.current;
    if (cur !== 8 || !Game.isGameplay()) { this.prompt = ''; this.target = null; }
    const inWing = cur === 8 && this.inWing(b);
    // the corridor: Harlan on the radio about the doors
    // (back in the corridor with the new pack: before the collapse he never gets the chance)
    if (inWing && this.flags.pack && this.inRoom(b, WARD.hall) && b[0] > 15) this.say('enter', 'RADIO', '(radio static bursts) Don\'t bother with the security panel. Those blast doors are on the emergency grid, and the release levers rusted out years ago.');
    if (inWing && b[0] > 27 && this.inRoom(b, WARD.hall) && !this.flags.pack && !this.said.doorTry) { this.said.doorTry = true; GrabPack.showHint('BLAST DOORS: fused shut on the emergency grid - find a high-pressure pack'); }
    if (inWing && this.flags.pack && this.inRoom(b, WARD.hall) && b[0] > 24 && !this.said.tut) {
      this.said.tut = true;
      GrabPack.showHint('LATCH a hand on the POWER NODE, walk the line round BOTH RELAYS (it glows), then fire the other hand at the BLAST DOOR GRID');
    }
    // the trauma ward: the intercom, the twenty screens, and the first thing you say
    // (only if you somehow walked in without the collapse: normally Collapse plays the ward and its wake-up instead)
    if (inWing && this.scene < 0 && (typeof Collapse === 'undefined' || Collapse.phase === '') && this.inRoom(b, [16.2, -232.6, 31.8, -218.2])) {
      this.scene = 0;
      Dialogue.clear();
      Dialogue.say('USHER', '(over the intercom) Look what the dark dragged into my trauma ward. Bleeding on my floor, and not one of your little toys to hold.');
      Dialogue.say('USHER', 'Twenty screens, Mr. Loveitz. Every one of them is me. You can\'t hide from a man who is the walls.');
      Dialogue.say('RICH', 'You talk too much.');
      Dialogue.say('USHER', '(a soft, honestly amused chuckle) ...There you are. I did wonder if there was anyone left in there.');
      Dialogue.say('USHER', 'The prep room is through the east door. Take what is in the vault. I will be watching. All twenty of me.');
    }
    if (this.scene >= 0 && this.scene < 2) {
      const c = Dialogue.current;
      if (this.scene === 0 && c && /^Twenty screens/.test(c.text)) { this.scene = 1; this.sync = 1; sfx('usherGlitch', V3.set(this.tmp, 24, 2.4, -219)); sfx('staticBurst', this.tmp); }
      if (this.scene === 1 && !c && !Dialogue.queue.length) { this.scene = 2; this.syncT = 2.5; }
    }
    if (this.scene === 2 && this.syncT > 0) { this.syncT -= dt; if (this.syncT <= 0) { this.sync = 0; sfx('staticBurst', V3.set(this.tmp, 24, 2.4, -219)); } }
    // the nitrogen: a white roar out of the hatch, frost on everything, the console dies and the vault lifts
    if (this.vent >= 0) {
      this.vent += dt;
      const h = WARD.hatch;
      if (Math.floor(this.vent * 10) !== Math.floor((this.vent - dt) * 10)) Particles.burst(V3.set(this.tmp, h[0] + 0.15, h[1] + 0.1, h[2]), 10, 'steam');
      if (this.vent > 1.4 && !this.flags.vault) {
        this.flags.vault = true; this.cage.kp.open = true;
        sfx('shock', V3.set(this.tmp, 38.9, 1.2, -225.8)); Particles.burst(this.tmp, 30, 'spark'); sfx('doorStart', V3.set(this.tmp2, 42.3, 1.2, -226));
        GrabPack.showHint('THE LOCK FROZE AND FAILED - the vault is open');
        if (Cast.plush && Cast.plush.mode === 'REUNION') Dialogue.say('USHER', '(over the intercom) Frozen solid. Listen to that glass go up. Go on, Mr. Loveitz. It is yours.');
        else Dialogue.say('THIMBLE', 'It FROZE! Bud, the glass is going up - that\'s a pack in there. A really... ugly pack.');
      }
      if (this.vent > 3.2) this.vent = -1;
    }
    // the blast doors: three heavy stages, then open
    if (this.blastT >= 0) {
      const t0 = this.blastT; this.blastT += dt;
      const P = V3.set(this.tmp, 34.25, 1.2, -247.6);
      for (const k of [0.2, 1.1, 2.0]) if (t0 < k && this.blastT >= k) { sfx('piston', P); sfx('steamBurst', P); Player.addTrauma(0.25); Particles.burst(P, 12, 'steam'); this.pins = (this.pins || 0) + 1; }
      if (t0 < 2.6 && this.blastT >= 2.6) { this.blast.locked = false; Doors.setOpen('WB', true); sfx('doorStart', P); }
      if (this.blastT > 3) this.blastT = -1;
    }
    // the Surgeon: once you carry the 4.0, he does his rounds here while you are in the wing
    const C = this.surgeon();
    if (C) {
      const want = inWing && this.flags.pack ? WARD.route : SURGEON_ROUTE;
      if (C.route !== want && (C.gone > 0 || V3.dist(C.pos, b) > 14) && !(C.mode === 'WATCH' || C.mode === 'LUNGE')) {
        C.route = want; C.wp = 1; V3.set(C.pos, want[0][0], 0, want[0][1]); C.mode = 'PATROL'; C.gone = want === WARD.route ? 6 : 0; C.pathLen = 0;
      }
    }
    if (this.flags.pack && inWing && !this.said.surgeon && C && C.route === WARD.route && C.gone <= 0 && Models.seen(C)) this.say('surgeon', 'THIMBLE', 'Bud... the tall one followed us up here. Don\'t run at him. Don\'t let him get close, either.');
  },

  // [E] things: the coolant hatch, the nitrogen valve, the pack in the cradle, the radio
  use(use, dt) {
    this.hatchOpen = damp(this.hatchOpen, this.flags.hatch ? 1 : 0, 4, dt);
    this.prompt = ''; this.target = null;
    if (typeof Prologue !== 'undefined' && Prologue.use(use, this)) return;
    if (Streaming.current !== 8 || !Game.isGameplay() || Player.body.pos[0] < 14.3) return;
    const eye = Player.eyePos, f = Renderer.camFwd;
    const near = (p, r) => { V3.set(this.tmp, p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]); const d = V3.len(this.tmp); return d < r && (this.tmp[0] * f[0] + this.tmp[1] * f[1] + this.tmp[2] * f[2]) / (d || 1) > 0.6; };
    let act = null;
    if (!this.flags.vault && near(WARD.hatch, 2.0)) act = this.flags.hatch ? (this.vent < 0 ? ['[E] VENT THE LIQUID NITROGEN', 'vent'] : null) : ['[E] OPEN THE COOLANT HATCH', 'hatch'];
    else if (this.flags.vault && !this.flags.pack && this.cage.lift > 0.8 && near(WARD.pack, 2.2)) act = ['[E] TAKE THE PACK 4.0', 'pack'];
    else if (!this.flags.radio && near(WARD.radio, 2.2)) act = ['[E] TUNE THE RADIO', 'radio'];
    if (!act) return;
    this.prompt = act[0]; this.target = act[1];
    if (!use) return;
    switch (act[1]) {
      case 'hatch':
        this.flags.hatch = true; sfx('lockerOpen', V3.set(this.tmp, ...WARD.hatch)); sfx('steamBurst', this.tmp);
        this.say('hatch', 'RADIO', 'That\'s the coolant line. Liquid nitrogen. Open it into the console and the lock\'s circuits freeze solid. Don\'t put your face in it.');
        break;
      case 'vent':
        this.vent = 0; sfx('steamBurst', V3.set(this.tmp, ...WARD.hatch)); sfx('ventBurst', this.tmp); Player.addTrauma(0.15);
        break;
      case 'pack':
        this.flags.pack = true; sfx('clamp', Player.body.pos); sfx('power', Player.body.pos); Player.addTrauma(0.3);
        // your hands back: the 4.0 knows them (the collapse tore the old ones off the rails)
        if (Gear.handsLost) { Gear.handsLost = false; Gear.packShowT = 1.2; for (const h of GrabPack.hands) GrabPack.dock(h); sfx('dock', Player.body.pos); }
        LeftHand.onPack(); sfx('gearRatchet', Player.body.pos);
        GrabPack.showHint('GRABPACK REINITIALIZED: PACK 4.0 - RED HAND RE-EQUIPPED, SCRAP GEAR HAND ON THE LEFT RAIL (it can carry the emergency grid)');
        Dialogue.clear();
        Dialogue.say('RADIO', 'There. I call it the 4.0. Honestly? It\'s whatever scrap and hose I could tear out of the maintenance closets before the lower floors flooded.');
        Dialogue.say('RADIO', 'Half a roll of electrical tape is holding the frame together, so don\'t look too closely. It still knows your hands. And it pushes more pressure than that old rig ever did.');
        Dialogue.say('RADIO', 'Now go back to those blast doors. Loop the line round both relays and give them everything it\'s got.');
        Dialogue.say('RICH', '(quietly) ...There you are.');
        // the link door grinds back up, and Mr. Morsel comes through it
        if (this.link) { this.link.locked = false; Doors.setOpen('WL', true); }
        { const P = Cast.plush;
          if (P && P.mode === 'REUNION') {
            P.hidden = false; P.mode = 'FOLLOW'; V3.set(P.pos, 23.2, 0, -242.6); P.sector = 8; P.wave = 1;
            Dialogue.say('THIMBLE', '(running in, out of breath) BUD! Bud, I heard the door go up, I - are you okay? I banged on that thing till my stitches came loose!');
            Dialogue.say('THIMBLE', '(quieter) Your hands... He took your hands. That\'s - okay. Okay. That thing on your back looks like a toaster had a bad day, but it works. We keep going.');
          } }
        if (typeof Prologue !== 'undefined' && Prologue.on()) { Prologue.saveHere(3); Prologue.objective(); }
        break;
      case 'radio':
        this.flags.radio = true; sfx('staticBurst', V3.set(this.tmp, ...WARD.radio)); sfx('click', this.tmp);
        Dialogue.clear();
        Dialogue.say('RADIO', '(static, then his voice, thin and far away) ...is this thing on? The morgue set. Of course you found the morgue set. You always did like the quiet rooms.');
        Dialogue.say('RADIO', 'They kept the ones who didn\'t make it down here. I signed for every one. Small signatures. Very neat.');
        Dialogue.say('RADIO', '(the static swells) Don\'t open the drawers, Rich. Not because of what\'s in them. Because of what isn\'t, any m— (the signal drops)');
        break;
    }
  },

  // the static on the nineteen screens: a little canvas of snow, refreshed a dozen times a second
  initStatic() {
    if (this.snow || typeof Renderer === 'undefined' || !Renderer.gl) return;
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48;
    this.snowCv = cv; this.snowCtx = cv.getContext('2d'); this.snowImg = this.snowCtx.createImageData(64, 48);
    const gl = Renderer.gl, tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    this.drawSnow();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const v = new Float32Array([-0.5, -0.5, 0, 0, 0, -1, 1, 1, 0.5, -0.5, 0, 0, 0, -1, 0, 1, 0.5, 0.5, 0, 0, 0, -1, 0, 0, -0.5, 0.5, 0, 0, 0, -1, 1, 0]);
    const mat = { baseColor: new Float32Array([1, 1, 1, 1]), image: null, tex, rough: 0.2, metal: 0, emissive: new Float32Array(3), cutoff: -1, doubleSided: true, texEmissive: 0.55 };
    const asset = { name: 'ward-static', prims: [{ vertices: v, indices: new Uint16Array([0, 2, 1, 0, 3, 2]), node: M4.create(), material: mat, gpu: null, tris: 2 }], materials: [mat], fit: M4.create(), ready: true, size: V3.create(1, 1, 0) };
    Assets.upload(asset); mat.tex = tex;
    this.snow = asset; this.snowT = 0;
  },
  drawSnow() {
    const d = this.snowImg.data;
    // red and blue snow: each speck leans red or blue (a few white), rolling bands of each colour
    const roll = (Game.time * 30) | 0;
    for (let i = 0; i < d.length; i += 4) {
      const v = (Math.random() * 210) | 0, row = ((i >> 2) / 64) | 0, c = Math.random(), rb = (row + roll) % 48 < 3, bb = (row + roll + 21) % 48 < 3;
      let r = c < 0.46 ? v : c < 0.92 ? v * 0.22 : v, g = c < 0.92 ? v * 0.2 : v, b = c < 0.46 ? v * 0.28 : v;
      if (rb) r += 60; if (bb) b += 60;
      d[i] = Math.min(255, r); d[i + 1] = Math.min(255, g); d[i + 2] = Math.min(255, b); d[i + 3] = 255;
    }
    this.snowCtx.putImageData(this.snowImg, 0, 0);
  },
  // a flat picture on the wall at (x, y, z) facing -z (toward the room), w x h
  quad(asset, x, y, z, w, h) {
    const m = this.m; V3.set(this.tmp, x, y, z);
    basisMatrix(m, this.tmp, [1, 0, 0], [0, 1, 0], [0, 0, 1], w, h, 1);
    return AssetQueue.push(asset, m, false);
  },

  // the eye on each screen of the heap: a glowing white, a red iris that turns to follow you, a slow blink
  submitEyes(R, t) {
    const P = Player.eyePos;
    for (const e of this.eyes || []) {
      const cy = Math.cos(e.yaw), sy = Math.sin(e.yaw), fx = -sy, fz = -cy, sc = e.sc;
      const cx = e.x - cy * 0.07 * sc + fx * (0.3 * sc + 0.012), cz = e.z + sy * 0.07 * sc + fz * (0.3 * sc + 0.012), cyy = e.y + 0.41 * sc;
      const dx = P[0] - cx, dyy = P[1] - cyy, dz = P[2] - cz, d = Math.hypot(dx, dyy, dz) || 1;
      const ox = clamp((dx * cy - dz * sy) / d * 1.6, -1, 1), oy = clamp(dyy / d * 1.6, -1, 1);
      const bl = Math.sin(t * 0.7 + e.ph) > 0.985 ? 0.12 : 1, fl = 0.85 + 0.15 * noise1(t * 23 + e.ph);
      const w = R.trs('cyl', MAT.screen, cx, cyy, cz, e.yaw, Math.PI / 2, 0, 0.19 * sc, 0.004, 0.13 * sc * bl, false);
      if (w) { w.emis[0] = 0.62 * fl; w.emis[1] = 0.58 * fl; w.emis[2] = 0.52 * fl; }
      if (bl < 1) continue;
      const ix = cx + cy * ox * 0.07 * sc + fx * 0.005, iz = cz - sy * ox * 0.07 * sc + fz * 0.005, iy = cyy + oy * 0.045 * sc;
      const ir = R.trs('cyl', MAT.screen, ix, iy, iz, e.yaw, Math.PI / 2, 0, 0.065 * sc, 0.004, 0.065 * sc, false);
      if (ir) { ir.emis[0] = 0.85 * fl; ir.emis[1] = 0.1 * fl; ir.emis[2] = 0.06 * fl; }
      R.trs('cyl', MAT.rubber, ix + fx * 0.005, iy, iz + fz * 0.005, e.yaw, Math.PI / 2, 0, 0.03 * sc, 0.004, 0.03 * sc, false);
    }
  },
  submit(vis) {
    if (vis[8]) this.submitEyes(RenderQueue, Game.time);
    if (!vis[8]) return;
    const R = RenderQueue, t = Game.time, b = Player.body.pos, near = b[0] > 10;
    // the twenty sets: snow, his eye, one dead; all twenty of him while he talks to you
    if (near) {
      this.initStatic();
      if (this.snow) {
        this.snowT = (this.snowT || 0) - 1 / 60;
        if (this.snowT <= 0) { this.snowT = 1 / 12; this.drawSnow(); const gl = Renderer.gl; gl.bindTexture(gl.TEXTURE_2D, this.snow.materials[0].tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, this.snowCv); }
      }
      const M = WARD.monitors, live = typeof Cast !== 'undefined' && Cast.screen;
      for (let r = 0; r < M.rows; r++) for (let c = 0; c < M.cols; c++) {
        const i = r * M.cols + c, x = M.x + (c - (M.cols - 1) / 2) * M.dx, y = M.y0 + r * M.dy, z = M.z - 0.105;
        // the dead set: dark from the start, unless the collapse is playing - then it's alive until the tray goes through it
        const collapsing = typeof Collapse !== 'undefined' && Collapse.phase !== '';
        if (i === M.dead && (collapsing ? this.broken : !this.sync)) { const it = R.trs('box', MAT.screen, x, y, z + 0.004, 0, 0, 0, 0.84, 0.62, 0.005); if (it) it.tint[0] = it.tint[1] = it.tint[2] = 0.4; continue; }
        const asset = (this.sync || i === M.live) && live ? Cast.screen : this.snow;
        if (asset) this.quad(asset, x, y, z, 0.84, 0.62);
      }
    }
    // Harlan's set on the prep-room console: your Gaze model, his face on its glass
    const G = typeof Models !== 'undefined' && Models.get('gaze');
    if (G && b[0] > 24) {
      const m = this.m2, sh = this.vent >= 0 ? Math.sin(t * 70) * 0.004 : 0;
      M4.identity(m); m[0] = 0; m[2] = 1; m[8] = -1; m[10] = 0; m[12] = 38.9 + sh; m[13] = 1.0; m[14] = -225.8 + 0.11 * G.def.h;
      const it = AssetQueue.push(G, m, true);
      if (it && this.flags.vault) it.tint[0] = it.tint[1] = it.tint[2] = 0.7;
      Models.screenOn(G);
    }
    // the coolant hatch on the back of the console, swinging open; frost on its pipe
    {
      // (flush on the console's back face at x 39.4: a dark recess, the valve stem and wheel, the hatch over them,
      // hinged on its south edge)
      const h = WARD.hatch, a = this.hatchOpen * 1.7, fx = 39.4;
      if (this.hatchOpen > 0.02) { const k = R.trs('box', MAT.rubber, fx + 0.003, h[1], h[2], 0, 0, 0, 0.005, 0.44, 0.44); if (k) k.tint[0] = k.tint[1] = k.tint[2] = 0.3; }
      const v = R.trs('cyl', MAT.copper, fx + 0.02, h[1], h[2], 0, 0, Math.PI / 2, 0.05, 0.03, 0.05);
      if (v && this.flags.hatch) { v.tint[0] = 0.85; v.tint[1] = 0.95; v.tint[2] = 1.15; }
      const w = R.trs('cyl', MAT.hazard, fx + 0.038, h[1], h[2], 0, t * (this.vent >= 0 ? 8 : 0), Math.PI / 2, 0.1, 0.012, 0.1); if (w) w.emis[0] = w.emis[1] = w.emis[2] = 0;
      const it = R.trs('box', MAT.paintMetal, fx + 0.065 + Math.sin(a) * 0.24, h[1], h[2] + 0.24 - Math.cos(a) * 0.24, -a, 0, 0, 0.025, 0.48, 0.48);
      if (it) { it.tint[0] = 0.55; it.tint[1] = 0.62; it.tint[2] = 0.7; }
    }
    // the blast doors' three locking pins across the frame, fused in; each piston stage slams one back into the jamb
    for (let k = 0; k < 3; k++) {
      const out = this.flags.blast ? (k < (this.pins || 0) ? 0 : 1) : 1, len = 0.35 + (WARD.blast[1] - WARD.blast[0] + 0.35) * out;
      const it = R.trs('box', MAT.rustIron, 33.72, 0.5 + k * 0.8, WARD.blast[1] + 0.35 - len / 2, 0, 0, 0, 0.22, 0.14, len);
      if (it) it.tint[0] = it.tint[1] = it.tint[2] = 0.8;
    }
    // the PACK 4.0 in its cradle (your Steamhand model), until you take it
    if (!this.flags.pack && typeof Models !== 'undefined') Models.wall('grabpack', V3.set(this.tmp, WARD.pack[0], WARD.pack[1] - 0.12, WARD.pack[2]), V3.set(this.tmp2, -1, 0, 0), 0, 1);
    // the morgue radio: a walnut valve set, its dial glowing; the dial flickers once it is tuned in
    {
      const q = WARD.radio;
      const it = R.trs('box', MAT.wood, q[0], q[1] + 0.16, q[2], Math.PI / 2, 0, 0, 0.46, 0.32, 0.2); if (it) { it.tint[0] = 0.75; it.tint[1] = 0.5; it.tint[2] = 0.32; }
      const g = R.trs('box', MAT.clothCream, q[0] - 0.101, q[1] + 0.2, q[2] - 0.08, Math.PI / 2, 0, 0, 0.2, 0.18, 0.005); if (g) { g.tint[0] = 0.5; g.tint[1] = 0.42; g.tint[2] = 0.3; }
      const d = R.trs('cyl', MAT.screen, q[0] - 0.101, q[1] + 0.2, q[2] + 0.12, 0, 0, Math.PI / 2, 0.06, 0.006, 0.06);
      if (d) { const k = this.flags.radio ? 0.7 + 0.3 * Math.sin(t * 13) * Math.sin(t * 3.1) : 0.35; d.emis[0] = 1.6 * k; d.emis[1] = 0.9 * k; d.emis[2] = 0.25 * k; }
      for (const dz of [0.05, 0.17]) R.trs('cyl', MAT.rubber, q[0] - 0.105, q[1] + 0.06, q[2] + dz, 0, 0, Math.PI / 2, 0.025, 0.02, 0.025);
    }
  }
};
