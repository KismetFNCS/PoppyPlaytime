// =====================================================================================
// THE WARD (level 0, sector 0): the hospital wing where the chapter opens. You wake on the trauma ward floor.
//   TRAUMA WARD: twenty CRT monitors stacked on the far wall, every one of them one of the player's face
//     pictures, one his live eye. As you come round he talks over the intercom; the screens all snap to his eye;
//     and Rich speaks for the first time ("You talk too much."). Harlan laughs.
//   PREP ROOM (east of the ward): a glass containment vault, locked from the console. Inside, on its cradle, the
//     GRID FUSE. Open the coolant hatch on the back of the console and vent the liquid nitrogen into its
//     circuits: the lock dies and the vault lifts. Take the fuse.
//   CORRIDOR (up the short hall): at its end the BLAST DOORS, dead on the emergency grid. Their fuse box is
//     empty until you bring the fuse. Then the cable tutorial: latch a hand on the power node, walk the line
//     round both relays (it turns neon blue and pulses while it is looped), then fire the other hand into the
//     BLAST DOOR GRID. A snap, both hands let go, the doors grind open in three stages.
//   MORGUE (off the corridor, and through a crack from the ward): cold drawers, a sheeted gurney, and Harlan's
//     old valve radio. Tune it in.
//   WARD STORE (behind the blast doors): what he kept back there, and the FREIGHT LIFT up to A Better Place
//     (Chapter builds the car and runs the ride).
// The Surgeon: when the vault's lock freezes he is standing in the doorway behind the console, watching (look
// at him and he is gone). Once you have the fuse he walks his rounds; if he sees you he watches, then comes for
// you - slowly while you hold his eye, quickly when you look away - until you break his line of sight or hide.
// If he reaches you he lifts you to his face, whispers, and that is that (Ward.caught).
// =====================================================================================
const WARD = {
  hall: [14.5, -249, 34, -244.6, 3.6],          // x0, z0, x1, z1, height
  link: [22, -244.1, 24.4, -234.5, 3.2],
  ward: [16, -234, 32, -218, 5.0],
  prep: [32.5, -234, 44, -218, 4.2],
  morgue: [14.5, -244.1, 21.5, -234.5, 3.2],
  store: [34.5, -252, 44, -240, 4.0],
  blast: [-248.6, -246.6],                      // the blast doors, on the corridor's east wall (x 34.25)
  monitors: { x: 24, z: -219.0, cols: 5, rows: 4, dx: 1.18, dy: 0.86, y0: 0.78, live: 12, dead: 3 },
  fuse: [42.3, 1.02, -226.0],                   // the grid fuse on its cradle in the vault
  hatch: [39.55, 0.62, -225.8],                 // the coolant hatch on the back of the console
  radio: [20.3, 1.0, -236.0],
  route: [[24.0, -246.8], [30.5, -246.2], [23.2, -238.5], [19.5, -229.5], [28.5, -222], [24.2, -231.5], [37, -221], [37.5, -231]]
};
PICKUP_SPOTS.push(
  { kind: 'key', key: 'FUSE_W', label: 'FUSE', sector: 0, pos: WARD.fuse, lockIf: 'ward:vault' },
  { kind: 'note', note: NOTES.length, sector: 0, pos: [36.4, 1.02, -250.9], lock: 'WARD_BLAST' },
  { kind: 'collect', c: 37, label: 'SURGEON\'S PENLIGHT', sector: 0, pos: [42.6, 1.02, -250.6], lock: 'WARD_BLAST' }
);
while (COLLECT_TINT.length < 37) COLLECT_TINT.push([1.0, 1.0, 1.0]);
COLLECT_TINT.push([0.85, 0.95, 1.3]);
NOTES.push({ title: 'WARD 9 - NIGHT SISTER\'S BOOK', stamp: 'SEALED', text: 'The trauma ward was closed after the flood. The monitors were NOT switched off.\nThey are not on the mains. Nobody knows what they run on.\n\nThe spare grid fuse is locked in the prep-room vault. Mr. Smithers keeps it there. He says it is "for a friend".\n\nThe blast doors run on the emergency grid. Without that fuse nothing opens them. He says that is the point.\n\nThe tall one still does his rounds at night. Stay off the corridor after lights out.\n\n- Sister M.' });
UV_SECRETS.push(
  { sector: 0, pos: [33.74, 2.3, -244.9], yaw: Math.PI / 2, lines: ['ROUND BOTH RELAYS.', 'SEAT THE FUSE FIRST.'] },
  { sector: 0, pos: [16.26, 2.6, -226.0], yaw: -Math.PI / 2, lines: ['HE IS EVERY SCREEN.', 'DON\'T ANSWER HIM.'] }
);

const Ward = {
  tmp: V3.create(), tmp2: V3.create(), m: M4.create(), m2: M4.create(),
  flags: {}, said: {}, cage: null, prompt: '', target: null, hatchOpen: 0, vent: -1, scene: -1, sync: 0, blastT: -1,
  build(L) {
    const S = 0, DH = SCALE.doorHeight, T = WARD;
    L.sector(S, 'THE WARD', 14.25, -252.25, 44.25, -217.75, 5.0);
    const tile = MAT.porcelain, floor = MAT.concrete, ceil = MAT.concrete;
    // ---------------------------------------------------------------- the corridor
    {
      const [x0, z0, x1, z1, h] = T.hall;
      L.room(S, x0, z0, x1, z1, h, floor, tile, ceil, { s: [[16, 17.8, DH], [22, 24.4, DH]], e: [[T.blast[0], T.blast[1], DH]] }, SURFACE.CONCRETE);
      // stagnant water down the middle, broken vials, a toppled wheelchair, a dado rail of green tile
      for (const [a, b] of [[15.2, 20.5], [21.5, 27.0], [28.4, 33.4]]) L.geom(S, a, 0, -248.2, b, 0.012, -245.4, MAT.screen);
      L.geom(S, x0, 1.05, z0, x1, 1.12, z0 + 0.03, MAT.clothTeal); L.geom(S, x0, 1.05, z1 - 0.03, x1, 1.12, z1, MAT.clothTeal);
      for (const [x, z] of [[18.2, -246.1], [19.0, -247.3], [25.6, -245.6], [26.1, -245.9], [32.2, -247.9]]) L.geom(S, x - 0.03, 0, z - 0.015, x + 0.03, 0.03, z + 0.015, MAT.plastic);
      L.solid(S, 20.4, 0, -248.9, 21.3, 0.55, -248.1, MAT.steel, SURFACE.METAL);
      L.builders[S].cylinder(20.85, -248.5, 0.25, 0.27, 0.36, 10, MAT.rubber);
      // the emergency grid: its power node on the north wall, two relays to loop the line round, the door's socket
      // with its breaker panel beside it (empty until you bring the fuse from the vault)
      this.src = L.powerSource(S, 26.6, 1.5, -248.95, 0, 1);
      // (both well out from the walls, so you can walk the line right round them)
      const R1 = L.peg(S, 28.6, -245.9, true, 'RELAY W1'), R2 = L.peg(S, 31.2, -247.7, true, 'RELAY W2');
      this.socket = L.receptacle(S, 33.95, 1.6, -245.95, -1, 0, true, [R1.id, R2.id], 'WARD_BLAST', 'BLAST DOOR GRID');
      this.socket.needKey = 'FUSE_W';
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
      // the heavy door at the hall end of the link (it stands open)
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
      // two big sets on stands either side of the vault, watching over the fuse
      this.bigTVs = [];
      for (const z of [-229.5, -222.5]) { L.solid(S, 43.05, 0, z - 0.75, 43.95, 0.8, z + 0.75, MAT.paintMetal, SURFACE.METAL); L.screen(S, 43.45, 0.8, z, Math.PI / 2, 1.6); this.bigTVs.push({ x: 43.45, y: 0.8, z, yaw: Math.PI / 2, sc: 1.6, ch: z < -225 ? 1 : 4 }); }
      // THE EYES (built to the player's reference): a tilted heap of big beige monitors against the west wall -
      // some on a white cart with a cream drive box, one on a steel cabinet, the rest held up on arms off a dark
      // rack - every screen one of the player's own face pictures, each zoomed and cropped its own way, each
      // looking its own way (and following you); a surgical lamp hangs to the right of them
      L.solid(S, 33.0, 0, -223.0, 33.95, 0.62, -221.55, MAT.paintMetal, SURFACE.METAL);              // the cart
      for (const y of [0.2, 0.41]) L.geom(S, 33.95, y, -222.95, 33.962, y + 0.012, -221.6, MAT.rubber);   // its drawer seams
      L.solid(S, 33.05, 0, -221.5, 33.95, 0.47, -220.9, MAT.steel, SURFACE.METAL);                  // a steel cabinet
      for (const z of [-224.1, -221.95, -219.75]) L.geom(S, 32.55, 0, z - 0.04, 32.63, 3.3, z + 0.04, MAT.steel);   // the rack's posts
      for (const y of [1.1, 2.1, 3.1]) L.geom(S, 32.55, y, -224.14, 32.65, y + 0.05, -219.71, MAT.steel);         // and its rails
      this.eyes = [];
      // [x, y, z (screen centre), screen width, turn, pitch, roll, eye zoom, eye pan x, pan y, look bias x, y, arm]
      const heap = [
        [33.35, 1.87, -220.43, 0.62, 0.38, -0.05, 0.04, 1.45, -0.12, 0.02, 0.5, 0.0, 1],
        [33.25, 2.40, -221.64, 0.62, 0.05, -0.30, -0.07, 2.3, -0.06, 0.12, 0.4, 0.5, 1],
        [33.08, 2.30, -222.30, 0.46, -0.05, -0.18, 0.0, 0.95, 0.0, 0.0, -0.2, 0.1, 1],
        [33.45, 1.71, -221.55, 0.50, 0.42, -0.08, -0.05, 2.1, 0.12, 0.0, 0.6, 0.0, 1],
        [33.15, 1.64, -222.07, 0.46, 0.05, -0.05, 0.02, 1.9, -0.22, 0.04, -0.6, 0.1, 1],
        [33.30, 1.73, -222.83, 0.54, -0.18, -0.28, 0.13, 1.7, 0.04, 0.34, 0.1, 0.6, 1],
        [33.60, 0.80, -221.40, 0.66, 0.32, 0.06, 0.06, 1.25, -0.04, 0.02, 0.3, -0.1, 0],
        [33.55, 0.97, -222.18, 0.60, 0.02, 0.10, -0.02, 2.9, 0.02, 0.0, 0.0, 0.0, 0],
        [33.20, 1.16, -222.67, 0.38, -0.30, 0.0, 0.04, 2.2, -0.2, -0.18, 0.5, 0.4, 1],
        [33.50, 1.21, -223.36, 0.38, -0.30, -0.05, -0.05, 0.95, 0.0, 0.0, -0.4, -0.1, 1],
        [33.00, 2.48, -220.62, 0.50, 0.25, -0.20, 0.05, 1.6, 0.1, -0.05, 0.3, 0.3, 1],
        [32.98, 1.20, -220.36, 0.50, 0.20, 0.02, -0.04, -1, 0, 0, 0, 0, 1],
        [32.95, 1.45, -222.40, 0.40, 2.6, 0.0, 0.03, -1, 0, 0, 0, 0, 1]];
      const KEYS = ['calm', 'sly', 'shock', 'many', 'calm', 'hunger', 'rage', 'calm', 'sly', 'shock', 'many'];
      let n = 0;
      for (const [x0, y0, z0, W0, turn, pitch, roll, Z, px, py, bx, by, arm] of heap) {
        // (laid out at 1:1 from the reference, then everything 30% bigger)
        const W = W0 * 1.3, x = x0 + 0.25, z = -221.9 + (z0 + 221.9) * 1.25, y = arm ? y0 * 1.12 + 0.05 : y0 + 0.05;
        const e = { x, y, z, W, yaw: -Math.PI / 2 + turn, pitch, roll, Z, px, py, bx, by, arm, ch: Z > 0 ? n++ : -1, E: M4.create() };
        if (e.ch >= 0) e.k = KEYS[e.ch % KEYS.length];
        M4.compose(e.E, x, y, z, e.yaw, pitch, roll, 1, 1, 1);
        this.eyes.push(e);
      }
      this.eyeCount = n;
      L.geom(S, 32.52, 0, -224.2, 32.55, 3.3, -219.6, MAT.rubber);                                   // the dark board behind the rack
      Physics.addBox(32.5, 0, -224.2, 34.15, 3.2, -219.6, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, S);
      L.light(S, 34.1, 1.65, -224.55, [0.85, 0.9, 1.0], 0.7, 4, 0, 'none', 0.15);                    // the surgical lamp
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
      // (the east wall is the freight lift's car: Chapter builds it)
      L.shelf(S, 38.0, -240.6, 42.0, -240.1, 2.4);
      L.crate(S, 36.2, -241.4, 0.9, 1);
      L.light(S, 39.0, 3.6, -246.0, LIGHTING.fillColor, 2.0, 8, 0, 'cage', 0.4);
    }
    if (L.navBlocks) L.navBlocks.push([41.2, -227.4, 43.4, -224.6]);
  },

  reset() {
    if (this.catchK && typeof Cine !== 'undefined') Cine.stop();
    this.flags = {}; this.said = {}; this.scene = -1; this.sync = 0; this.vent = -1; this.hatchOpen = 0; this.blastT = -1; this.pins = 0; this.wakeT = -1; this.catchK = null;
    if (this.link) { this.link.target = this.link.open = 1; this.link.locked = false; this.link.slam = false; }
    if (this.cage) this.cage.kp.open = false;
    if (this.blast) { this.blast.target = 0; this.blast.open = 0; this.blast.locked = true; }
  },
  // back from a checkpoint: what the save says you had done (the vault and the doors come back with it)
  restore() {
    this.flags.fuse = Gear.hasKey('FUSE_W');
    this.flags.vault = this.flags.fuse;
    if (this.cage) { this.cage.kp.open = this.flags.vault; this.cage.lift = this.flags.vault ? 1 : 0; }
    const r = this.socket;
    if (r && r.powered) { this.flags.blast = true; this.pins = 3; if (this.blast) this.blast.locked = false; }
    // past the opening: no wake-up, and he has already had his say
    if (Game.stage > 0 || this.flags.fuse) { this.scene = 2; this.said.enter = true; }
    const C = this.surgeon();
    if (C) C.gone = this.flags.fuse ? 6 : 1;
  },
  // a new game: you come round on the ward floor, looking up at the lamp
  wakeUp() { this.wakeT = 0; },
  holding() { return this.wakeT >= 0; },
  say(id, who, line) { if (this.said[id]) return; this.said[id] = true; Dialogue.say(who, line); },
  surgeon() { return typeof Models !== 'undefined' && Models.creatures ? Models.creatures.find(c => c.name === 'surgeon') : null; },
  inRoom(b, R) { return b[0] > R[0] && b[0] < R[2] && b[2] > R[1] && b[2] < R[3]; },
  // the Surgeon has reached you: he takes hold, lifts you to his face, whispers, and brings the blade down.
  // (Models.updateCreature calls this; false means no catch - god mode, a cutscene - and he just lunges)
  caught(C) {
    if (this.catchK || (typeof Admin !== 'undefined' && Admin.god) || Game.invulnerable || !Game.isGameplay() || Cine.holding()) return false;
    this.catchN = (this.catchN || 0) + 1;
    this.catchK = { C, t: 0, line: this.catchN % 3, said: false, liftT: -1, eatT: -1, eye: V3.create(), look: V3.create(), e: V3.create(), m: V3.create() };
    C.eyes0 = C.eyes || 0; C.eyes = 0; C.lock = 0; C.lift = 0; C.eat = 0;
    Dialogue.clear(); Player.snapTether(); Player.addTrauma(0.7);
    sfx('surgeonShing', C.pos); sfx('hurt');
    return true;
  },
  // he has started coming for you: Harlan tells you how to live through it, once
  hunted() { this.say('hunted', 'RADIO', '(a hiss of static) He\'s coming for you. Keep your eyes on him and back away... or get out of his sight and hide.'); },
  // CAUGHT: he has you by the collar, up in front of his face. His dead eye sockets stutter alight, a hard red
  // (the optic sensors behind the doll mask); his head stops cocking and locks onto you; he whispers. Then both
  // hands lift you up over his face, you dangling, him looking up at you with that wide doll grin - and he eats.
  // The camera rides it all from your eyes.
  updateCatch(dt) {
    const K = this.catchK, C = K.C, t0 = K.t; K.t += dt; const t = K.t;
    const fx = -Math.sin(C.yaw), fz = -Math.cos(C.yaw), F = SURGEON_FACE;
    // where his face is this frame: between the two lenses, and the mouth
    Models.surgeonAt(C, F.eyes[0], K.e); Models.surgeonAt(C, F.eyes[1], this.tmp);
    V3.lerp(K.e, K.e, this.tmp, 0.5); Models.surgeonAt(C, F.mouth, K.m);
    const fc = V3.lerp(this.tmp, K.e, K.m, 0.5);
    // the optic sensors stutter on (a dying tube's flicker) and hunt about, every lens on its own, whirring - then
    // all at once they snap round onto you, and his head stops cocking and holds
    C.eyes = Math.max(C.eyes0 || 0, t < 0.6 ? 0 : t < 1.0 ? (Math.sin(t * 61) > 0.2 - (t - 0.6) * 2.5 ? 1 : 0.15) * smoothstep(0.6, 0.85, t) : 1);
    if (t0 < 0.6 && t >= 0.6) { sfx('surgeonOptic', K.e); Player.addTrauma(0.25); }
    C.lock = smoothstep(1.55, 1.6, t);
    if (t0 < 1.55 && t >= 1.55) { sfx('surgeonLock', K.e); Player.addTrauma(0.4); }
    if (t0 < 0.45 && t >= 0.45) { C.breath = 1; sfx('surgeonWheeze', K.e); }
    if (!K.said && t > 1.9) {
      K.said = true;
      Dialogue.say('SURGEON', K.line === 0 ? '(whispering) Shhh. Out of bed again. We can\'t have that.' : K.line === 1 ? '(whispering) Hold still now. This won\'t take a moment.' : '(whispering) Visiting hours ended a long time ago.');
    }
    // once he has said his piece: up you go - then down his throat
    const talking = Dialogue.current || Dialogue.queue.length;
    if (K.liftT < 0 && K.said && ((!talking && t > 3.3) || t > 9)) { K.liftT = t; C.breath = 1; sfx('surgeonWheeze', K.e); sfx('surgeonSkitter', K.e); Player.addTrauma(0.35); }
    C.lift = K.liftT >= 0 ? smoothstep(K.liftT, K.liftT + 0.85, t) : 0;
    if (K.liftT >= 0 && K.eatT < 0 && t > K.liftT + 1.6) K.eatT = t;
    const eat = K.eatT >= 0 ? smoothstep(K.eatT, K.eatT + 0.4, t) : 0;
    C.eat = eat;
    // the camera: held in front of his face; lifted over it, looking down into the grin; then dropped into it
    const lift = C.lift, sway = Math.sin(t * 2.1) * 0.035 * lift;
    const ex = fc[0] + fx * (0.6 - lift * 0.14) + fz * sway, ey = fc[1] - 0.05 + lift * 0.55, ez = fc[2] + fz * (0.6 - lift * 0.14) - fx * sway;
    const plunge = eat * eat;
    V3.set(this.tmp2, ex + (K.m[0] + fx * 0.07 - ex) * plunge, ey + (K.m[1] + 0.1 - ey) * plunge, ez + (K.m[2] + fz * 0.07 - ez) * plunge);
    // (smoothed: his head jerks, your view shouldn't stutter with it)
    if (t0 === 0) { V3.copy(K.eye, this.tmp2); V3.copy(K.look, fc); }
    else {
      const k = Math.min(1, dt * (eat > 0 ? 30 : 7)), L = V3.lerp(this.tmp, fc, K.m, lift * 0.6 + eat * 0.4);
      L[1] -= eat * 0.25;
      V3.lerp(K.eye, K.eye, this.tmp2, k); V3.lerp(K.look, K.look, L, k);
    }
    if (t0 === 0) Cine.rush(K.eye, K.look, 0.3);
    else if (t > 0.3) { Cine.cut(K.eye, K.look); Cine.roll = sway * 2.2 + Math.sin(t * 17) * 0.01 * lift; if (lift > 0 && eat === 0) Cine.shake = Math.max(Cine.shake, 0.12); }
    if (K.eatT >= 0) {
      if (t0 < K.eatT + 0.26 && t >= K.eatT + 0.26) { sfx('surgeonBite', K.m); sfx('hurt'); Player.addTrauma(1); }
      Game.fadeIn = Math.max(Game.fadeIn, smoothstep(K.eatT + 0.2, K.eatT + 0.36, t));
      if (t > K.eatT + 1.1) { this.catchK = null; C.eyes = 0; Dialogue.clear(); Player.kill('THE SURGEON'); }
    }
  },

  // the blast-door socket closes the circuit: the doors grind open in three stages
  action(id) {
    if (id !== 'WARD_BLAST') return false;
    this.blastT = 0; this.flags.blast = true;
    Dialogue.say('RADIO', '(a burst of static) Listen to it scream. Told you that heap would hold together. Mostly.');
    UI.setObjective('THE WARD. The blast doors are open. Take the freight lift in the ward store up to A Better Place.');
    return true;
  },

  update(dt) {
    if (this.catchK) this.updateCatch(dt);
    const b = Player.body.pos, cur = Streaming.current;
    if (cur !== 0 || !Game.isGameplay()) { this.prompt = ''; this.target = null; }
    const here = cur === 0 && Game.isGameplay();
    // waking up: the dark, then the ward light swimming into view as you sit up off the floor
    if (this.wakeT >= 0) {
      this.wakeT += dt;
      const t = this.wakeT;
      Game.fadeIn = Math.max(Game.fadeIn, 1 - smoothstep(0.4, 2.8, t));
      Player.pitch = 0.62 * (1 - smoothstep(1.0, 3.2, t)); Player.roll = 0.12 * (1 - smoothstep(1.4, 3.2, t));
      if (t < 0.05) sfx('hurt', b);
      if (t > 3.3) { this.wakeT = -1; Player.roll = 0; }
    }
    // the corridor: Harlan on the radio about the doors; the tutorial once you have the fuse
    if (here && this.inRoom(b, WARD.hall) && b[0] > 15) this.say('enter', 'RADIO', '(radio static bursts) Don\'t bother with the security panel. Those blast doors are on the emergency grid, and the release levers rusted out years ago.');
    if (here && this.flags.fuse && !this.flags.blast && this.inRoom(b, WARD.hall) && b[0] > 24 && !this.said.tut) {
      this.said.tut = true;
      GrabPack.showHint('LATCH a hand on the POWER NODE, walk the line round BOTH RELAYS (it glows), then fire the other hand at the BLAST DOOR GRID');
    }
    // the trauma ward: the intercom, the twenty screens, and the first thing you say
    if (here && this.scene < 0 && this.wakeT < 0 && this.inRoom(b, [16.2, -232.6, 31.8, -218.2])) {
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
        // and, through the doorway behind the console, someone has come to see what the noise was
        const S = this.surgeon();
        if (S && !this.flags.glimpse) { this.flags.glimpse = true; S.gone = 0; V3.set(S.pos, 31.0, 0, -226.0); S.yaw = -Math.PI / 2; S.mode = 'GLIMPSE'; S.t = 0; S.watched2 = 0; S.speed = 0; sfx('surgeonWheeze', V3.set(this.tmp2, 31.0, 2.1, -226.0)); }
        Dialogue.say('USHER', '(over the intercom) Frozen solid. Listen to that glass go up. Go on, Mr. Loveitz. It is yours.');
      }
      if (this.vent > 3.2) this.vent = -1;
    }
    // the fuse out of the vault: the grid's whole problem, in one glass cartridge
    if (!this.flags.fuse && Gear.hasKey('FUSE_W')) {
      this.flags.fuse = true; sfx('fuseHum', Player.body.pos);
      Dialogue.clear();
      Dialogue.say('RADIO', 'A fuse. That is all it ever was, Mr. Loveitz. One little glass cartridge between you and the rest of my building.');
      Dialogue.say('RADIO', 'The blast doors are on the emergency grid. Seat it in their fuse box, loop the line round both relays, and give them everything that old pack has.');
      UI.setObjective('THE WARD. Take the fuse to the BLAST DOORS at the end of the corridor. Seat it in their fuse box, then latch a hand on the power node, loop the line round both relays and fire your other hand into the BLAST DOOR GRID.');
      const C = this.surgeon(); if (C) C.gone = 8;
    }
    // the blast doors: three heavy stages, then open
    if (this.blastT >= 0) {
      const t0 = this.blastT; this.blastT += dt;
      const P = V3.set(this.tmp, 34.25, 1.2, -247.6);
      for (const k of [0.2, 1.1, 2.0]) if (t0 < k && this.blastT >= k) { sfx('piston', P); sfx('steamBurst', P); Player.addTrauma(0.25); Particles.burst(P, 12, 'steam'); this.pins = (this.pins || 0) + 1; }
      if (t0 < 2.6 && this.blastT >= 2.6) { this.blast.locked = false; Doors.setOpen('WB', true); sfx('doorStart', P); }
      if (this.blastT > 3) this.blastT = -1;
    }
    if (here && this.flags.blast && this.inRoom(b, WARD.store)) this.say('store', 'RADIO', 'The freight lift goes up to the lounge. Go on. Somebody up there has been waiting a very long time to meet you.');
    // the Surgeon: not here until the fuse is out of the vault, then he walks his rounds
    const C = this.surgeon();
    if (C && !this.flags.fuse && C.mode !== 'GLIMPSE' && !C.glimpsed) C.gone = Math.max(C.gone, 1);
    if (here && !this.said.surgeon && C && C.gone <= 0 && Models.seen(C)) {
      this.say('surgeon', 'RADIO', '(very quietly) Ah. You have met my night porter. He does his rounds when the lights go down. Don\'t let him get his hands on you.');
    }
  },

  // [E] things: the coolant hatch, the nitrogen valve, the radio
  use(use, dt) {
    this.hatchOpen = damp(this.hatchOpen, this.flags.hatch ? 1 : 0, 4, dt);
    this.prompt = ''; this.target = null;
    if (Streaming.current !== 0 || !Game.isGameplay() || this.wakeT >= 0) return;
    const eye = Player.eyePos, f = Renderer.camFwd;
    const near = (p, r) => { V3.set(this.tmp, p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]); const d = V3.len(this.tmp); return d < r && (this.tmp[0] * f[0] + this.tmp[1] * f[1] + this.tmp[2] * f[2]) / (d || 1) > 0.6; };
    let act = null;
    if (!this.flags.vault && near(WARD.hatch, 2.0)) act = this.flags.hatch ? (this.vent < 0 ? ['[E] VENT THE LIQUID NITROGEN', 'vent'] : null) : ['[E] OPEN THE COOLANT HATCH', 'hatch'];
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
    // plain grey snow with one brighter rolling band (no red or blue)
    const roll = (Game.time * 30) | 0;
    for (let i = 0; i < d.length; i += 4) {
      const row = ((i >> 2) / 64) | 0, v = Math.min(255, ((Math.random() * 200) | 0) + ((row + roll) % 48 < 3 ? 40 : 0));
      d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
    }
    this.snowCtx.putImageData(this.snowImg, 0, 0);
  },
  // a flat picture on the wall at (x, y, z) facing -z (toward the room), w x h
  quad(asset, x, y, z, w, h) {
    const m = this.m; V3.set(this.tmp, x, y, z);
    basisMatrix(m, this.tmp, [1, 0, 0], [0, 1, 0], [0, 0, 1], w, h, 1);
    return AssetQueue.push(asset, m, false);
  },

  // HIS EYES: one little live channel per lit set in the heap, each one of the player's own face pictures
  // (HarlanTV's calm, sly, rage, shock, many and hunger - nothing painted by us), alive the way HarlanTV
  // animates it, zoomed and cropped the way that set's screen crops it, its eye drifting after you (and
  // glancing off, and blinking), under a light snow and scan lines. The rest of the monitors in the ward show
  // HarlanTV's shared channels of the same pictures.
  eyeChannels() {
    if (this.chans) return this.chans;
    if (typeof HarlanTV === 'undefined' || !HarlanTV.ready || typeof Gear === 'undefined' || !Gear.canvasQuad || !Renderer.gl || !this.eyes) return null;
    this.chans = [];
    for (const e of this.eyes) {
      if (e.ch < 0) continue;
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96;
      const ch = { e, k: e.k, U: { eyeX: 0, eyeY: 0, blink: 0 }, cv, c: cv.getContext('2d'), gx: e.bx, gy: e.by, glanceT: 2 + e.ch * 0.8, glanceUntil: -1, tx: 0, ty: 0, blinkT: 2 + e.ch * 0.9, blinkP: -1, blink: 0, ph: e.ch * 1.7 };
      this.paintChan(ch, 0);
      ch.asset = Gear.canvasQuad(cv, 'eyetv-' + e.ch, 1.4, false); ch.asset.materials[0].rough = 0.2;
      this.chans.push(ch);
    }
    this.chanI = 0; this.chanLast = Game.time;
    return this.chans;
  },
  // the set's picture: its face, its eye moved the way it is looking, zoomed and panned to its crop
  paintChan(ch, t) {
    const e = ch.e;
    ch.U.eyeX = -ch.gx * 2.4; ch.U.eyeY = ch.gy * 2.4; ch.U.blink = ch.blink;
    HarlanTV.paintChan(ch, t, 1 + (e.Z - 1) * 0.3, e.px * 0.5, e.py * 0.5);
  },
  // where each eye looks: its own lean, then toward you from its own set, now and then a glance off somewhere
  // else, and a blink; then three channels a frame are repainted and sent up
  updateChans(t) {
    const C = this.eyeChannels(); if (!C) return;
    const dt = clamp(t - this.chanLast, 0, 0.1); this.chanLast = t;
    const P = Player.eyePos, inPrep = P[0] > 32.4;
    for (const ch of C) {
      const e = ch.e, X = e.E, dx = P[0] - e.x, dy = P[1] - e.y, dz = P[2] - e.z, d = Math.hypot(dx, dy, dz) || 1;
      const lat = -(dx * X[0] + dy * X[1] + dz * X[2]) / d, up = (dx * X[4] + dy * X[5] + dz * X[6]) / d;
      let wx = inPrep ? e.bx * 0.45 + clamp(lat * 1.8, -1, 1) * 0.7 : e.bx, wy = inPrep ? e.by * 0.45 + clamp(-up * 1.8, -1, 1) * 0.7 : e.by;
      ch.glanceT -= dt;
      if (ch.glanceT <= 0) { ch.glanceT = 4 + gameRng() * 6; ch.glanceUntil = t + 0.7 + gameRng() * 0.9; ch.tx = (gameRng() - 0.5) * 2; ch.ty = (gameRng() - 0.5) * 1.4; }
      if (t < ch.glanceUntil) { wx = ch.tx; wy = ch.ty; }
      const k = Math.min(1, dt * (t < ch.glanceUntil ? 14 : 5));
      ch.gx += (clamp(wx, -1, 1) - ch.gx) * k; ch.gy += (clamp(wy, -1, 1) - ch.gy) * k;
      ch.blinkT -= dt;
      if (ch.blinkT <= 0 && ch.blinkP < 0) { ch.blinkP = 0; ch.blinkT = 3 + gameRng() * 5; }
      if (ch.blinkP >= 0) { ch.blinkP += dt / 0.28; ch.blink = Math.sin(Math.min(1, ch.blinkP) * Math.PI); if (ch.blinkP >= 1) { ch.blinkP = -1; ch.blink = 0; } }
    }
    const gl = Renderer.gl;
    for (let n = 0; n < 3; n++) {
      const ch = C[this.chanI]; this.chanI = (this.chanI + 1) % C.length;
      this.paintChan(ch, t);
      gl.bindTexture(gl.TEXTURE_2D, ch.asset.materials[0].tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, ch.cv);
    }
  },
  // one picture on the glass of a drawCRT set at (S.x, S.y, S.z) facing yaw, scale sc
  setQuad(S, asset, lift) {
    const cy = Math.cos(S.yaw), sy = Math.sin(S.yaw), fx = -sy, fz = -cy, sc = S.sc;
    const px = S.x - cy * 0.07 * sc + fx * (0.3 * sc + 0.012), pz = S.z + sy * 0.07 * sc + fz * (0.3 * sc + 0.012);
    M4.compose(this.m, px, S.y + 0.41 * sc, pz, S.yaw, 0, 0, 0.5 * sc, 0.44 * sc, 1);
    const q = AssetQueue.push(asset, this.m, false); if (q) q.tint[3] = lift;
    return q;
  },
  // a part of a heap monitor, in the monitor's own frame (screen centre at the origin, glass facing -z)
  mpart(e, mesh, mat, x, y, z, sx, sy, sz, k) {
    const it = RenderQueue.push(mesh, mat, false);
    if (!it) return null;
    M4.compose(this.m2, x, y, z, 0, 0, 0, sx, sy, sz); M4.multiply(it.model, e.E, this.m2);
    if (k) { it.tint[0] = k[0]; it.tint[1] = k[1]; it.tint[2] = k[2]; }
    return it;
  },
  submitEyes(R, t) {
    const C = this.chans, live = typeof Cast !== 'undefined' && Cast.screen, talk = live && typeof HarlanTV !== 'undefined' && HarlanTV.talking;
    const SHELL = [0.62, 0.6, 0.52], BODY = [0.52, 0.5, 0.44], TAIL = [0.42, 0.4, 0.36];
    for (const e of this.eyes || []) {
      const W = e.W, H = W * 0.75, k = W / 0.56;
      // the beige case: a thin front bezel, the deep tube housing and its tapered tail
      this.mpart(e, 'box', MAT.paintMetal, 0, 0, 0.06 * k, W + 0.07 * k, H + 0.07 * k, 0.12 * k, SHELL);
      this.mpart(e, 'box', MAT.paintMetal, 0, -0.01 * k, 0.29 * k, W * 0.88, H * 0.86, 0.34 * k, BODY);
      this.mpart(e, 'box', MAT.paintMetal, 0, -0.02 * k, 0.53 * k, W * 0.56, H * 0.56, 0.14 * k, TAIL);
      this.mpart(e, 'box', MAT.rubber, -(W / 2 - 0.02 * k), -(H / 2 + 0.018 * k), -0.002, 0.03 * k, 0.01 * k, 0.006, null);
      const led = this.mpart(e, 'box', MAT.screen, -(W / 2 - 0.06 * k), -(H / 2 + 0.018 * k), -0.002, 0.008 * k, 0.008 * k, 0.006, null);
      if (led) { led.emis[1] = e.ch >= 0 ? 1.4 : 0.1; led.emis[0] = 0.2; }
      // the glass's dark rim, then the picture (or a dead grey tube)
      const rim = this.mpart(e, 'box', MAT.screen, 0, 0, -0.002, W + 0.012, H + 0.012, 0.004, null);
      if (e.ch < 0) { if (rim) { const n = 0.05 + 0.03 * noise1(t * 20 + e.z); rim.emis[0] = n; rim.emis[1] = n; rim.emis[2] = n * 1.2; } }
      else if (C && C[e.ch]) {
        M4.compose(this.m2, 0, 0, -0.006, 0, 0, 0, W, H, 1); M4.multiply(this.m, e.E, this.m2);
        const q = AssetQueue.push(C[e.ch].asset, this.m, false); if (q) q.tint[3] = 0.12;
      }
      // the arm it hangs on, back to the rack
      if (e.arm) {
        V3.set(this.tmp, 0, 0, 0.45 * k); M4.transformPoint(this.tmp, e.E, this.tmp);
        V3.set(this.tmp2, 32.62, this.tmp[1] + 0.06, this.tmp[2]);
        R.segBox(MAT.steel, this.tmp, this.tmp2, 0.045);
      }
    }
    for (const e of this.bigTVs || []) { const a = talk ? Cast.screen : HarlanTV.chanAsset(e.ch); if (a) this.setQuad(e, a, 0.12); }
    // the cream drive box on the cart beside the big set, its slot and its lamp
    { const b = R.trs('box', MAT.paintMetal, 33.62, 0.74, -222.72, -Math.PI / 2 - 0.04, 0, 0, 0.36, 0.24, 0.5); if (b) { b.tint[0] = 0.74; b.tint[1] = 0.71; b.tint[2] = 0.6; } }
    R.trs('box', MAT.rubber, 33.875, 0.78, -222.72, -Math.PI / 2 - 0.04, 0, 0, 0.22, 0.02, 0.01, false);
    { const l = R.trs('box', MAT.screen, 33.875, 0.68, -222.6, -Math.PI / 2, 0, 0, 0.02, 0.012, 0.006, false); if (l) { l.emis[1] = 1.2; l.emis[0] = 0.25; } }
    // the surgical lamp: a round head in its housing on a jointed arm down from the ceiling, a cross brace over the glass
    {
      const lx = 34.1, ly = 1.65, lz = -224.55, yw = -Math.PI / 2 + 0.5;
      const h = R.trs('cyl', MAT.paintMetal, lx, ly, lz, yw, Math.PI / 2, 0, 0.27, 0.12, 0.27); if (h) { h.tint[0] = h.tint[1] = h.tint[2] = 0.42; }
      const fx = -Math.sin(yw), fz = -Math.cos(yw);
      const g = R.trs('cyl', MAT.screen, lx + fx * 0.062, ly, lz + fz * 0.062, yw, Math.PI / 2, 0, 0.21, 0.004, 0.21, false);
      if (g) { const f = 0.85 + 0.15 * noise1(t * 3); g.emis[0] = 0.75 * f; g.emis[1] = 0.8 * f; g.emis[2] = 0.85 * f; }
      for (const r of [0.78, -0.78]) R.trs('box', MAT.rubber, lx + fx * 0.07, ly, lz + fz * 0.07, yw, 0, r, 0.5, 0.02, 0.012, false);
      V3.set(this.tmp, lx - fx * 0.08, ly + 0.05, lz - fz * 0.08); V3.set(this.tmp2, lx - fx * 0.5, ly + 0.9, lz - fz * 0.5);
      R.segBox(MAT.steel, this.tmp, this.tmp2, 0.04);
      V3.set(this.tmp, this.tmp2[0], 4.2, this.tmp2[2]); R.seg('cyl', MAT.steel, this.tmp2, this.tmp, 0.03);
    }
  },
  submit(vis) {
    if (!vis[0]) return;
    if (Player.body.pos[0] > 10) this.updateChans(Game.time);
    this.submitEyes(RenderQueue, Game.time);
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
        // the dead set: dark, except while all twenty of him are talking to you
        if (i === M.dead && !this.sync) { const it = R.trs('box', MAT.screen, x, y, z + 0.004, 0, 0, 0, 0.84, 0.62, 0.005); if (it) it.tint[0] = it.tint[1] = it.tint[2] = 0.4; continue; }
        const asset = (this.sync || i === M.live) && live ? Cast.screen : HarlanTV.chanAsset(i * 5) || this.snow;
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
