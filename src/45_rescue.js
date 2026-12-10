// =====================================================================================
// A BETTER PLACE (stage 5): the shanty village across the chasm under the station yard, where Posie is.
//   You hear her calling from across the gap. The red-yellow-blue cable car (33_cablecar.js) leaves from the
//   yard's east platform, out through the wall, over the rock spires and down past two pylons to the far
//   landing on a stone shelf. Between the shelf and the village: a crevice, and the village's wooden palisade
//   with its festival arch, A BETTER PLACE in a child's letters, two giant toy-soldier hands either side.
//   GATE       the drawbridge is the gate. Two spring-loaded counterweight winches on the palisade, either side
//              of it, across the crevice: clamp one with each hand and pull BOTH back together. It drops.
//   VILLAGE    open to roam: a dead carousel in the square (its generator is the live node), a toy clinic and
//              a schoolhouse behind locked doors, a puppet stage with a crawl duct under it, a slide tower,
//              the nursery. Giblet's glowing blue trail runs from the gate to the nursery door.
//   POSIE      locked in a barred cage in the nursery, talking to you through the barred window. The nursery's
//              fuse box needs a FUSE (in the toy clinic: its key is in the schoolhouse; the schoolhouse key fell
//              down the crawl duct under the puppet stage), then current from the carousel generator, routed
//              round both relay lamp posts. When the circuit closes the door rolls up, the cage lifts, the
//              village lights come on and the carousel turns; she comes with you.
//   SECRETS    a squeeze crack in the shelf's north rock face into a little grotto; the slide tower's top; the
//              puppet stage. (Notes and lost toys in each.)
// Colours: rock is the new 'rock' material; string-light bulbs use the carnival red #e03a2e, yellow #f2c230,
// blue #3a7ae0 and teal #32c8b4 as emissive tints; Giblet's trail glows cyan-blue #3ac8ff.
// =====================================================================================
const BP_S = 20;
const BP = {
  shelf: [78, -200, 96, -140],            // the stone shelf with the far landing (x0, z0, x1, z1), top y 0
  land: [80, 94],                         // the landing platform (x), z -176..-166, top 0.35, car slot through it
  slot: [-173.5, -170.5],                 // the cable car's slot through both stations (z)
  crev: [96, 101],                        // the crevice between the shelf and the palisade (x)
  wallX: [101.5, 102.5],                  // the palisade
  gate: [-173.5, -166.5],                 // the gate opening (z) - the drawbridge closes it
  village: [102.5, -206, 142, -134],
  carousel: [121, -170, 5.2],
  nursery: [128, -178, 140, -160],
  cage: [135.6, -169.0],
  clinic: [104, -206, 114, -196],
  school: [128, -206, 140, -194],
  stage: [104, -142, 116, -134],
  tower: [134, -146, 140, -138]
};
const RESCUE = { cage: BP.cage, box: [127.85, 1.6, -173.0] };
const RESCUE_OBJECTIVE = 'A BETTER PLACE. Posie is locked in a cage in the nursery. Its fuse box needs a FUSE - then run a live cable from the carousel generator round both relay lamp posts and into it.';
const BP_GATE_OBJECTIVE = 'A BETTER PLACE. The drawbridge is the gate: clamp both counterweight winches on the palisade - one with each hand - and pull them back together.';
// Posie calling across the chasm before you get there
const RESCUE_CALLS = [
  '(far away, echoing up out of the chasm) Hello? HELLO? Is someone up there? Help me!',
  '(faint, from across the gap) Over here! Across the chasm - the cable car! Please hurry!',
  '(a thin voice, echoing) He locked me in. In a cage. With a ribbon on it. ...Please be you.',
  '(from far off, rattling bars) Let me OUT! ...Somebody! Take the cable car!',
  '(quietly, carried on the draught) I can see your light from here. Keep coming.'
];
// through the nursery's barred window, once you find her
const RESCUE_HINTS = [
  '(through the bars) The fuse box by the door. It is empty - he took the fuse to the TOY CLINIC.',
  '(rattling the cage) The clinic is locked. Its key is in the SCHOOLHOUSE - and the schoolhouse key fell under the PUPPET STAGE. I watched it go.',
  '(pressing her face to the bars) The carousel generator still has current. Round the lamp posts, Rich - both of them - then into the box.',
  '(quietly) I am still here. I am not going anywhere. ...Literally.'
];
// notes and pickups for the village (the inventory builds its lists from these tables)
const BP_NOTE0 = NOTES.length;
NOTES.push(
  { title: 'A BETTER PLACE - VISITOR NOTICE', stamp: 'POSTED', text: 'Welcome, friend! A Better Place is open all day and all night.\n\nThe front gate is a drawbridge. It is held up by the two counterweight winches on the wall. They are spring-loaded: one alone will not move it. Pull BOTH together.\n\nNo grown-ups past the carousel.' },
  { title: 'TOY CLINIC - WORK ORDER 6', stamp: 'URGENT', text: 'Took the big fuse out of the nursery box so the cage stays shut while I am away.\nKept it here on the bench. Do NOT give it to the small one.\n\nGenerator on the carousel still live - mind the lamp posts, they take the line round the square.\n\n- P.' },
  { title: 'A DRAWING, IN CRAYON', stamp: 'FOUND', text: '(A tall figure with long needle fingers, holding a small one up to a lamp. Underneath, in a careful hand:)\n\nHE SAYS IT IS A BETTER PLACE.\nHE SAYS NOBODY EVER LEAVES.\nI AM GOING TO LEAVE.' }
);
PICKUP_SPOTS.push(
  { kind: 'key', key: 'SCHOOLHOUSE', label: 'SCHOOLHOUSE KEY', sector: BP_S, pos: [113.4, 0.25, -138.4] },
  { kind: 'key', key: 'CLINIC', label: 'TOY CLINIC KEY', sector: BP_S, pos: [137.0, 1.0, -196.9] },
  { kind: 'key', key: 'FUSE_BP', label: 'FUSE', sector: BP_S, pos: [109.0, 1.02, -204.9] },
  { kind: 'note', note: BP_NOTE0, sector: BP_S, pos: [83.5, 0.97, -164.8] },
  { kind: 'note', note: BP_NOTE0 + 1, sector: BP_S, pos: [110.2, 1.02, -205.0] },
  { kind: 'note', note: BP_NOTE0 + 2, sector: BP_S, pos: [84.6, 0.03, -204.0] },
  { kind: 'collect', c: 14, label: 'CARNIVAL TICKET', sector: BP_S, pos: [82.8, 0.05, -204.6] },
  { kind: 'collect', c: 15, label: 'TIN DRUM', sector: BP_S, pos: [137.0, 4.25, -143.5] },
  { kind: 'collect', c: 16, label: 'GLASS EYE MARBLE', sector: BP_S, pos: [110.0, 1.85, -135.6] }
);
// carnival string-light colours (linear tints for the bulbs)
const BP_BULBS = [[2.6, 0.35, 0.25], [2.6, 1.9, 0.3], [0.35, 0.9, 2.6], [0.3, 2.2, 1.8]];

const Rescue = {
  tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(), m: M4.create(),
  scene: null, done: false, posie: 'HELD', callT: 4, callN: 0, hintT: 9, hintN: 0, met: false,
  cageLift: 0, bridge: 0, sign: null, signM: null, strands: [], drips: [], lamps: [], lit: 0, winchT: 0, winches: null,

  // ---------------------------------------------------------------- build (called from DeepWorks.buildYard)
  build(L) {
    const S = BP_S;
    L.sector(S, 'A BETTER PLACE', 14, -212, 144, -128, 30);
    // you can see straight through the hole in the yard wall into the cavern (and back)
    this.portal = { open: 1, sectorA: 6, sectorB: S }; Level.portals.push(this.portal);
    const rock = (x0, y0, z0, x1, y1, z1) => L.solid(S, x0, y0, z0, x1, y1, z1, MAT.rock, SURFACE.CONCRETE);
    const deco = (x0, y0, z0, x1, y1, z1, m) => L.geom(S, x0, y0, z0, x1, y1, z1, m);
    // a rock spire: stacked, shrinking, jittered blocks from the abyss floor to its top
    const spire = (x, z, top, r) => {
      let y = -42, k = 0;
      while (y < top) {
        const h = 3 + ((k * 7 + x) % 3), rr = r * (1 - 0.55 * (y + 42) / (top + 42)), jx = Math.sin(k * 2.3 + x) * 0.4, jz = Math.cos(k * 1.7 + z) * 0.4;
        rock(x - rr + jx, y, z - rr * 0.8 + jz, x + rr + jx, Math.min(top, y + h), z + rr * 0.8 + jz);
        y += h; k++;
      }
    };
    // ---- the cavern: rock walls all round, a rock roof with hanging spikes, the abyss far below ----
    rock(14, -44, -212, 144, -42, -128);                                  // the abyss floor (you never reach it)
    rock(14, 30, -212, 144, 32, -128);                                    // the roof
    rock(14, -42, -212, 144, 30, -208);                                   // north wall
    rock(14, -42, -132, 144, 30, -128);                                   // south wall
    rock(142, -42, -208, 144, 30, -132);                                  // east wall
    rock(13.6, -42, -208, 14, 30, -176.2); rock(13.6, -42, -139.8, 14, 30, -132);   // west wall beside the yard
    rock(13.6, -42, -176.2, 14, -0.6, -139.8); rock(13.6, 9.2, -176.2, 14, 30, -139.8);
    for (let i = 0; i < 26; i++) {
      const x = 20 + ((i * 37) % 118), z = -205 + ((i * 53) % 72), l = 2 + (i % 5) * 1.3, w = 0.6 + (i % 3) * 0.35;
      deco(x - w, 30 - l, z - w, x + w, 30, z + w, MAT.rock); deco(x - w * 0.5, 30 - l * 1.6, z - w * 0.5, x + w * 0.5, 30 - l, z + w * 0.5, MAT.rock);
    }
    // the narrow stone ledge outside the yard wall, split by the car's slot
    rock(14, -6, -178, 17.4, 0.35, BP.slot[0]); rock(14, -6, BP.slot[1], 17.4, 0.35, -165.5);
    L.rail(S, 17.3, -178, 17.3, BP.slot[0] - 0.1, 0.35); L.rail(S, 17.3, BP.slot[1] + 0.1, 17.3, -165.5, 0.35);
    deco(14, 0.35, -178.05, 17.4, 0.38, -177.95, MAT.hazard);
    // rock spires out in the chasm (the cable car threads between them) and an arch it passes under
    for (const [x, z, top, r] of [[24, -186, 4, 3.2], [28, -158, -3, 3.6], [36, -195, 9, 4], [44, -150, 2, 3], [47, -184, -8, 2.4],
      [58, -192, 6, 3.5], [60, -156, -5, 3.2], [70, -185, -2, 2.8], [72, -148, 7, 3.4], [33, -140, 12, 3.6], [66, -202, 14, 4]]) spire(x, z, top, r);
    spire(52, -181.5, 13, 1.8); spire(52, -162.5, 13, 1.8);
    rock(50, 12, -182.5, 54, 14.5, -161.5);
    for (let k = 0; k < 6; k++) deco(50.5 + k * 0.5, 11.4 - (k % 2) * 0.6, -178 + k * 2.6, 51 + k * 0.5, 12, -177 + k * 2.6, MAT.rock);
    // ---- the stone shelf and the far landing ----
    const [sx0, sz0, sx1, sz1] = BP.shelf;
    rock(sx0, -8, sz0, sx1, 0, sz1);
    for (let z = sz0; z < sz1; z += 3.2) rock(sx0 - 1.2 - ((z * 7) % 2) * 0.6, -14, z, sx0, -0.4 - ((z * 3) % 2), z + 3.2);   // a ragged cliff edge
    const [lx0, lx1] = BP.land;
    L.solid(S, lx0, 0, -176, lx1, 0.35, BP.slot[0], MAT.concrete, SURFACE.CONCRETE);
    L.solid(S, lx0, 0, BP.slot[1], lx1, 0.35, -166, MAT.concrete, SURFACE.CONCRETE);
    deco(lx0, 0.35, BP.slot[0] - 0.08, lx1, 0.38, BP.slot[0], MAT.hazard); deco(lx0, 0.35, BP.slot[1], lx1, 0.38, BP.slot[1] + 0.08, MAT.hazard);
    L.solid(S, lx1 + 0.2, 0, BP.slot[0], lx1 + 0.8, 1.3, BP.slot[1], MAT.rustIron, SURFACE.METAL);          // buffer stop
    deco(lx1 + 0.1, 0.6, BP.slot[0] + 0.3, lx1 + 0.2, 1.0, BP.slot[1] - 0.3, MAT.hazard);
    // the station's canopy on four posts, a lamp under it
    for (const x of [lx0 + 1, lx1 - 1]) for (const z of [-175.6, -166.4]) L.pipeY(S, x, z, 0.35, 6.4, 0.12, MAT.steel);
    deco(lx0 + 0.6, 6.4, -176, lx1 - 0.6, 6.6, -166, MAT.rustIron);
    L.light(S, 87, 5.6, -168.5, LIGHTING.flashColor, 2.6, 9, 1, 'cage', 0.35);
    // the ticket booth on the shelf, its notice on the counter
    L.solid(S, 82, 0, -165, 85.2, 0.95, -164.6, MAT.wood, SURFACE.WOOD);
    L.solid(S, 82, 0, -162.2, 85.2, 2.6, -162, MAT.wood, SURFACE.WOOD);
    L.solid(S, 81.8, 0, -165, 82, 2.6, -162, MAT.wood, SURFACE.WOOD); L.solid(S, 85.2, 0, -165, 85.4, 2.6, -162, MAT.wood, SURFACE.WOOD);
    deco(81.6, 2.6, -165.4, 85.6, 2.8, -161.8, MAT.rubberBlue);
    deco(82.4, 1.9, -165.05, 84.8, 2.3, -165.0, MAT.lining);
    L.light(S, 83.6, 2.3, -163.6, LIGHTING.hazardColor, 1.2, 3.5, 2, 'bulb', 0.25);
    // the squeeze crack in the shelf's north rock face, and the little grotto behind it
    rock(78, 0, -200.6, 96, 9, -200); rock(78, 0, -207, 78.6, 4, -200.6); rock(90.4, 0, -207, 91, 4, -200.6);
    rock(78, -1, -207, 91, 0, -200.6); rock(78, 4, -207, 91, 4.6, -200.6); rock(78, 0, -207.6, 91, 4, -207);
    deco(84.2, 0, -200.62, 84.5, 2.6, -200.58, MAT.burnt);
    L.light(S, 84.6, 1.4, -204.2, PALETTE.scannerBlue, 0.9, 4, 0, 'none', 0.25);
    if (!SQUEEZE_SPOTS.some(q => q.id === 'grotto')) SQUEEZE_SPOTS.push({ id: 'grotto', sector: S, a: [84.35, -198.6], b: [84.35, -202.2] });
    // a mist glow rising out of the abyss
    L.light(S, 40, -20, -172, PALETTE.scannerBlue, 2.2, 26, 0, 'none', 0.2);
    L.light(S, 64, -20, -152, PALETTE.scannerBlue, 1.8, 26, 0, 'none', 0.2);
    // ---- the crevice (no floor) and the palisade with the gate ----
    rock(BP.crev[0], -14, -206, BP.crev[1], -9, -134);
    const [wx0, wx1] = BP.wallX;
    L.solid(S, wx0, 0, -206, wx1, 7, BP.gate[0], MAT.wood, SURFACE.WOOD);
    L.solid(S, wx0, 0, BP.gate[1], wx1, 7, -134, MAT.wood, SURFACE.WOOD);
    rock(wx0 - 0.5, -9, -206, 142, 0, -134);                              // the village's ground
    for (let z = -205.6; z < -134; z += 0.62) { if (z > BP.gate[0] - 0.3 && z < BP.gate[1] + 0.3) continue; deco(wx0 - 0.08, 0, z, wx0, 7.4 + ((z * 13) % 0.6), z + 0.46, MAT.wood); }
    // toy blocks nailed into the wall: red, yellow, blue, teal
    for (let i = 0; i < 40; i++) {
      const z = -204 + (i * 1.73) % 68, y = 0.6 + ((i * 7) % 11) * 0.55, s = 0.35 + (i % 3) * 0.12;
      if (z > BP.gate[0] - 3 && z < BP.gate[1] + 3) continue;
      deco(wx0 - 0.1 - s, y, z, wx0 - 0.1, y + s, z + s, [MAT.lining, MAT.paint, MAT.rubberBlue, MAT.handTeal][i % 4]);
    }
    // the arch: two towers and a lintel over the gate, the big sign on its face (drawn in submit)
    L.solid(S, 100.8, 0, BP.gate[0] - 2.4, 103.2, 11, BP.gate[0], MAT.wood, SURFACE.WOOD);
    L.solid(S, 100.8, 0, BP.gate[1], 103.2, 11, BP.gate[1] + 2.4, MAT.wood, SURFACE.WOOD);
    L.solid(S, 100.8, 8, BP.gate[0], 103.2, 9.4, BP.gate[1], MAT.wood, SURFACE.WOOD);
    for (const z of [BP.gate[0] - 1.2, BP.gate[1] + 1.2]) { deco(100.6, 11, z - 1.4, 103.4, 11.3, z + 1.4, MAT.lining); deco(101.2, 11.3, z - 0.9, 102.8, 12.6, z + 0.9, MAT.paint); }
    for (const [z0, z1, m] of [[BP.gate[0] - 2.4, BP.gate[0] - 1.6, MAT.lining], [BP.gate[0] - 1.6, BP.gate[0] - 0.8, MAT.paint], [BP.gate[0] - 0.8, BP.gate[0], MAT.rubberBlue],
      [BP.gate[1], BP.gate[1] + 0.8, MAT.rubberBlue], [BP.gate[1] + 0.8, BP.gate[1] + 1.6, MAT.paint], [BP.gate[1] + 1.6, BP.gate[1] + 2.4, MAT.lining]]) deco(100.7, 0, z0, 100.8, 8, z1, m);
    // the toy-soldier hands, one on each tower, frozen mid-grab
    for (const zc of [BP.gate[0] - 1.2, BP.gate[1] + 1.2]) {
      deco(99.6, 4.6, zc - 0.9, 100.8, 5.2, zc + 0.9, MAT.lining);                               // the red cuff
      deco(99.4, 5.2, zc - 0.8, 100.2, 7.2, zc + 0.8, MAT.paintMetal);                           // the palm
      for (let f = 0; f < 4; f++) { const z = zc - 0.6 + f * 0.4; deco(98.9, 7.2, z - 0.14, 99.5, 7.6, z + 0.14, MAT.paintMetal); deco(98.6, 6.5, z - 0.13, 99.0, 7.4, z + 0.13, MAT.paintMetal); }
      deco(98.9, 5.4, zc + (zc < -170 ? 0.8 : -1.1), 99.5, 6.2, zc + (zc < -170 ? 1.1 : -0.8), MAT.paintMetal);
      for (let f = 0; f < 4; f++) deco(99.35, 7.15, zc - 0.62 + f * 0.4, 99.45, 7.25, zc - 0.58 + f * 0.4, MAT.steel);
    }
    L.light(S, 99.8, 6.5, BP.gate[0] - 1.2, LIGHTING.hazardColor, 2.2, 8, 1, 'none', 0.3);
    L.light(S, 99.8, 6.5, BP.gate[1] + 1.2, LIGHTING.hazardColor, 2.2, 8, 1, 'none', 0.3);
    // the two counterweight winches on the wall face, either side of the gate (pulled from across the crevice)
    const wa = L.lever(S, 101.3, 1.7, BP.gate[0] - 4.2, -1, 0, 'BP_WINCH'), wb = L.lever(S, 101.3, 1.7, BP.gate[1] + 4.2, -1, 0, 'BP_WINCH');
    wa.pair = wb.pair = true; wa.mate = wb; wb.mate = wa;
    wa.capHint = wb.capHint = () => GrabPack.showHint('SPRING-LOADED WINCH - clamp BOTH winches, one hand on each, and pull them back together');
    this.winches = [wa, wb];
    for (const lv of this.winches) {
      const z = lv.pos[2];
      deco(101.25, 0.5, z - 0.7, 101.5, 3.0, z + 0.7, MAT.rustIron);
      L.builders[S].cylinder(100.9, z, 3.2, 3.5, 0.9, 14, MAT.rustIron);                          // the gear drum
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; deco(100.9 + Math.cos(a) * 0.95 - 0.08, 3.2, z + Math.sin(a) * 0.95 - 0.08, 100.9 + Math.cos(a) * 0.95 + 0.08, 3.5, z + Math.sin(a) * 0.95 + 0.08, MAT.steel); }
      deco(100.85, 3.5, z - 0.06, 100.95, 8.6, z + 0.06, MAT.cable);                               // its chain up to the arch
    }
    // the drawbridge (the gate): a dynamic collider, up (closing the gate) or down (over the crevice)
    this.bridgeCol = Physics.addBox(0, 0, 0, 0.1, 0.1, 0.1, LAYER.WORLD_STATIC, SURFACE.WOOD, -1, true, S);
    // ---- inside the village ----
    // the square: cobbles, the dead carousel on its platform, its generator booth (the live node)
    const [cx, cz, cr] = BP.carousel;
    L.solid(S, cx - cr, 0, cz - cr, cx + cr, 0.45, cz + cr, MAT.wood, SURFACE.WOOD, LAYER.WORLD_STATIC, true);
    L.builders[S].cylinder(cx, cz, 0, 0.45, cr, 28, MAT.wood);
    L.builders[S].cylinder(cx, cz, 0.45, 7.0, 0.35, 12, MAT.paint);
    L.solid(S, cx - 0.4, 0.45, cz - 0.4, cx + 0.4, 7, cz + 0.4, MAT.paint, SURFACE.METAL, LAYER.WORLD_STATIC, true);
    L.solid(S, 111.6, 0, -180.4, 114.4, 2.3, -178.2, MAT.steel, SURFACE.METAL);
    deco(111.5, 2.3, -180.5, 114.5, 2.45, -178.1, MAT.hazard);
    this.gen = L.powerSource(S, 113, 1.4, -178.2, 0, 1);
    // the relay lamp posts the line goes round, and the nursery's fuse box
    const r1 = L.peg(S, 115.2, -161.6, true, 'RELAY 1'), r2 = L.peg(S, 125.8, -161.2, true, 'RELAY 2');
    this.box = L.receptacle(S, RESCUE.box[0], RESCUE.box[1], RESCUE.box[2], -1, 0, true, [r1.id, r2.id], 'BP_NURSERY', 'NURSERY');
    this.box.needKey = 'FUSE_BP';
    // the nursery: pastel walls, a shutter door the circuit raises, a barred window you can see her through
    const [nx0, nz0, nx1, nz1] = BP.nursery, NH = 3.6;
    L.solid(S, nx0, 0, nz0, nx0 + 0.2, NH, -170.5, MAT.paint, SURFACE.WOOD);
    L.solid(S, nx0, 0, -167.5, nx0 + 0.2, NH, -164.6, MAT.paint, SURFACE.WOOD);
    L.solid(S, nx0, 0, -162.4, nx0 + 0.2, NH, nz1, MAT.paint, SURFACE.WOOD);
    L.solid(S, nx0, 0, -164.6, nx0 + 0.2, 0.9, -162.4, MAT.paint, SURFACE.WOOD); L.solid(S, nx0, 2.2, -164.6, nx0 + 0.2, NH, -162.4, MAT.paint, SURFACE.WOOD);
    for (let z = -164.4; z < -162.4; z += 0.25) L.solid(S, nx0 + 0.07, 0.9, z, nx0 + 0.13, 2.2, z + 0.05, MAT.steel, SURFACE.METAL);   // the window bars
    L.solid(S, nx0, 2.8, -170.5, nx0 + 0.2, NH, -167.5, MAT.paint, SURFACE.WOOD);
    L.solid(S, nx1 - 0.2, 0, nz0, nx1, NH, nz1, MAT.paint, SURFACE.WOOD);
    L.solid(S, nx0, 0, nz0, nx1, NH, nz0 + 0.2, MAT.paint, SURFACE.WOOD); L.solid(S, nx0, 0, nz1 - 0.2, nx1, NH, nz1, MAT.paint, SURFACE.WOOD);
    L.solid(S, nx0 - 0.3, NH, nz0 - 0.3, nx1 + 0.3, NH + 0.25, nz1 + 0.3, MAT.lining, SURFACE.WOOD);
    for (let z = nz0; z < nz1; z += 1.2) deco(nx0 - 0.03, 0.2, z, nx0, NH - 0.2, z + 0.12, z % 2.4 < 1.2 ? MAT.clothCream : MAT.handTeal);   // painted stripes
    L.door('BP_NURSE', S, S, 'x', nx0 + 0.1, -170.5, -167.5, 2.8, false);
    // inside: cots in a row, a rocking horse, alphabet blocks, a mobile; the cage in the middle
    for (const z of [-176.5, -162.5]) for (const x of [131, 134, 137]) { deco(x - 0.5, 0.3, z - 0.75, x + 0.5, 0.38, z + 0.75, MAT.wood); for (const dx of [-0.48, 0.48]) for (const dz of [-0.72, 0.72]) deco(x + dx - 0.03, 0, z + dz - 0.03, x + dx + 0.03, 0.85, z + dz + 0.03, MAT.wood); deco(x - 0.45, 0.38, z - 0.7, x + 0.45, 0.45, z + 0.7, MAT.clothCream); }
    deco(129.2, 0, -175.6, 130.6, 0.12, -175.4, MAT.wood); deco(129.5, 0.12, -175.7, 130.3, 0.75, -175.3, MAT.lining); deco(129.3, 0.75, -175.65, 129.7, 1.05, -175.35, MAT.lining);
    for (let i = 0; i < 6; i++) deco(129.4 + i * 0.36, 0, -161.0 + (i % 2) * 0.2, 129.7 + i * 0.36, 0.3, -160.7 + (i % 2) * 0.2, [MAT.lining, MAT.paint, MAT.rubberBlue][i % 3]);
    this.cageCol = Physics.addBox(BP.cage[0] - 1.1, 0, BP.cage[1] - 1.1, BP.cage[0] + 1.1, 2.3, BP.cage[1] + 1.1, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, S);
    this.nurseL = L.light(S, 134, 3.0, -169, LIGHTING.flashColor, 1.6, 9, 0, 'none', 0.3);
    // a crayon drawing taped by the cage (the note pickup is the paper itself)
    // the toy clinic (locked: CLINIC key): walls, a shelf of broken toys, the workbench with the fuse
    const shanty = (x0, z0, x1, z1, h, wall, roof, door) => {
      const T = 0.18;
      L.solid(S, x0, 0, z0, x1, h, z0 + T, wall, SURFACE.WOOD);
      L.solid(S, x0, 0, z0, x0 + T, h, z1, wall, SURFACE.WOOD); L.solid(S, x1 - T, 0, z0, x1, h, z1, wall, SURFACE.WOOD);
      L.solid(S, x0, 0, z1 - T, door[0], h, z1, wall, SURFACE.WOOD); L.solid(S, door[1], 0, z1 - T, x1, h, z1, wall, SURFACE.WOOD);
      L.solid(S, door[0], 2.4, z1 - T, door[1], h, z1, wall, SURFACE.WOOD);
      L.solid(S, x0 - 0.4, h, z0 - 0.4, x1 + 0.4, h + 0.2, z1 + 0.5, roof, SURFACE.METAL);
      for (let x = x0 + 0.3; x < x1; x += 0.6) deco(x, h + 0.2, z0 - 0.4, x + 0.1, h + 0.28, z1 + 0.5, roof);
    };
    const [kx0, kz0, kx1, kz1] = BP.clinic;
    shanty(kx0, kz0, kx1, kz1, 3.4, MAT.handTeal, MAT.rustIron, [107.5, 109.1]);
    const kd = L.door('BP_CLINIC', S, S, 'z', kz1 - 0.09, 107.5, 109.1, 2.4, false); kd.key = 'CLINIC';
    L.solid(S, 107.6, 0, -205.6, 111.6, 0.95, -204.3, MAT.wood, SURFACE.WOOD);
    deco(107.55, 0.95, -205.65, 111.65, 1.0, -204.25, MAT.wood);
    L.shelf(S, 104.3, -205.6, 106.8, -205.1, 2.4);
    for (let i = 0; i < 5; i++) deco(104.5 + i * 0.45, 0.9 + (i % 2) * 0.8, -205.5, 104.8 + i * 0.45, 1.2 + (i % 2) * 0.8, -205.2, [MAT.furViolet, MAT.furBlue, MAT.plastic, MAT.furTan, MAT.lining][i]);
    L.light(S, 109.4, 2.9, -201, LIGHTING.fillColor, 1.6, 6, 2, 'bulb', 0.3);
    // the schoolhouse (locked: SCHOOLHOUSE key): rows of little desks, a chalkboard, the clinic key and a tape
    const [hx0, hz0, hx1, hz1] = BP.school;
    shanty(hx0, hz0, hx1, hz1, 3.8, MAT.lining, MAT.rubberBlue, [133, 134.6]);
    const hd = L.door('BP_SCHOOL', S, S, 'z', hz1 - 0.09, 133, 134.6, 2.4, false); hd.key = 'SCHOOLHOUSE';
    deco(129, 1.0, -205.8, 139, 2.6, -205.75, MAT.rubber); deco(128.95, 0.95, -205.85, 139.05, 1.0, -205.7, MAT.wood);
    for (const x of [130.5, 133, 135.5]) for (const z of [-202.5, -200.3]) { L.solid(S, x - 0.45, 0, z - 0.3, x + 0.45, 0.62, z + 0.3, MAT.wood, SURFACE.WOOD); deco(x - 0.2, 0, z + 0.4, x + 0.2, 0.36, z + 0.7, MAT.wood); }
    L.solid(S, 136.2, 0, -197.6, 138.2, 0.95, -196.4, MAT.wood, SURFACE.WOOD);
    L.tape(S, 131.2, 0.98, -197.2, 7);
    L.solid(S, 130.6, 0, -197.7, 131.8, 0.95, -196.7, MAT.steel, SURFACE.METAL);
    L.light(S, 134, 3.2, -200, LIGHTING.fillColor, 1.5, 7, 1, 'bulb', 0.3);
    // the puppet stage, with the crawl duct running under it (the schoolhouse key lies at its end)
    const [px0, pz0, px1, pz1] = BP.stage, PH = 1.8;
    L.duct(S, 106, -140.6, 114, -139.2, 'w', -140.6, -139.2, MAT.wood, PH);
    L.solid(S, px0, 0, pz0, px1, PH, -140.7, MAT.wood, SURFACE.WOOD);
    L.solid(S, px0, 0, -139.1, px1, PH, pz1, MAT.wood, SURFACE.WOOD);
    L.solid(S, 114.1, 0, -140.7, px1, PH, -139.1, MAT.wood, SURFACE.WOOD);
    L.solid(S, px0, PH, -140.7, 105.9, PH + 0.05, -139.1, MAT.wood, SURFACE.WOOD);
    L.stairs(S, px1, px1 + 1.6, -136, -139.6, 0, PH, MAT.wood);
    deco(px0, PH, pz1 - 0.2, px1, PH + 3.6, pz1, MAT.rubber);                                     // the backdrop
    for (const x of [px0 + 0.2, px1 - 0.4]) deco(x, PH, pz0 + 0.2, x + 0.2, PH + 3.4, pz1 - 0.2, MAT.lining);   // proscenium posts
    deco(px0 + 0.2, PH + 3.2, pz0 + 0.2, px1 - 0.2, PH + 3.6, pz0 + 0.5, MAT.lining);
    for (const x of [px0 + 0.4, px1 - 1.4]) deco(x, PH, pz0 + 0.3, x + 1.0, PH + 3.2, pz0 + 0.42, MAT.clothWine);  // curtains
    L.light(S, 110, 4.4, -138.5, LIGHTING.emergencyColor, 1.8, 7, 2, 'none', 0.35);
    // the slide tower: a wooden tower with stairs up to a platform, a slide tube spiralling off it
    const [tx0, tz0, tx1, tz1] = BP.tower, TY = 4.2;
    for (const x of [tx0, tx1 - 0.3]) for (const z of [tz0, tz1 - 0.3]) L.solid(S, x, 0, z, x + 0.3, TY, z + 0.3, MAT.wood, SURFACE.WOOD);
    L.catwalk(S, tx0, tz0, tx1, tz1, TY);
    L.rail(S, tx0, tz0, tx1, tz0, TY); L.rail(S, tx1, tz0, tx1, tz1, TY); L.rail(S, tx0, tz1, tx1, tz1, TY);
    L.stairs(S, tx0 - 1.6, tx0, -134.4, tz0 + 0.4, 0, TY, MAT.wood);
    deco(tx0 - 0.2, TY + 2.4, tz0 - 0.2, tx1 + 0.2, TY + 2.6, tz1 + 0.2, MAT.lining);
    for (const x of [tx0, tx1 - 0.2]) for (const z of [tz0, tz1 - 0.2]) deco(x, TY, z, x + 0.2, TY + 2.4, z + 0.2, MAT.paint);
    L.light(S, 137, TY + 2.0, -142, LIGHTING.hazardColor, 1.6, 7, 1, 'bulb', 0.3);
    // scrap shanties and junk round the edges (solid, to make lanes): crates, drums, a broken swing frame
    for (const [x0, z0, x1, z1, h, m] of [[104, -192, 110, -184, 3.0, MAT.rustIron], [104, -158, 110, -150, 3.2, MAT.rubberBlue], [128, -190, 134, -184, 2.8, MAT.paint],
      [116, -206, 124, -200, 3.6, MAT.rustIron], [118, -146, 126, -140, 2.6, MAT.lining]]) {
      L.solid(S, x0, 0, z0, x1, h, z1, m, SURFACE.METAL);
      L.solid(S, x0 - 0.3, h, z0 - 0.3, x1 + 0.3, h + 0.15, z1 + 0.3, MAT.rustIron, SURFACE.METAL);
    }
    for (const [x, z, s, n] of [[111, -188, 1.0, 2], [115, -153, 0.9, 1], [127.5, -150, 1.1, 2], [139, -190, 1.0, 1], [106, -181, 0.8, 1], [139.5, -156, 1.0, 2]]) L.crate(S, x, z, s, n);
    for (const [x, z] of [[103.4, -186], [110.8, -146], [126.4, -153], [140.6, -186.6]]) L.tank(S, x, z, 0.4, 1.0);
    for (const z of [-196, -192.2]) { L.pipeY(S, 120, z, 0, 3.0, 0.07, MAT.rustIron); L.pipeY(S, 124, z, 0, 3.0, 0.07, MAT.rustIron); }
    L.pipeX(S, 120, 124, 3.0, -196, 0.07, MAT.rustIron); L.pipeX(S, 120, 124, 3.0, -192.2, 0.07, MAT.rustIron);
    // the square's lamps (dim until the power is back) and the carousel's own light
    this.lamps = [L.light(S, cx, 6.2, cz, LIGHTING.flashColor, 4.6, 20, 0, 'none', 0.4), L.light(S, 108, 4.5, -170, LIGHTING.hazardColor, 3.0, 14, 2, 'none', 0.3),
      L.light(S, 122, 4.5, -192, LIGHTING.flashColor, 2.8, 14, 1, 'none', 0.3), L.light(S, 122, 4.5, -150, LIGHTING.flashColor, 2.8, 14, 1, 'none', 0.3)];
    // the string lights throw a warm glow of their own round the square (one pool per pole) and along the palisade
    for (const [x, z] of [[108, -182], [108, -158], [134, -182], [134, -157], [112, -170], [126.8, -179.2]]) this.lamps.push(L.light(S, (x + cx) / 2, 5.0, (z + cz) / 2, LIGHTING.hazardColor, 2.2, 12, 1, 'none', 0.3));
    for (const z of [-196, -184, -156, -144]) this.lamps.push(L.light(S, 104.5, 5.4, z, LIGHTING.hazardColor, 1.2, 10, 1, 'none', 0.3));
    this.lampBase = this.lamps.map(l => l.base);
    // carnival string lights: from the carousel's top out to poles round the square, and along the palisade
    this.strands.length = 0;
    const poles = [[108, -182], [108, -158], [134, -182], [134, -157], [112, -170], [126.8, -179.2]];
    for (const [x, z] of poles) { L.pipeY(S, x, z, 0, 5.4, 0.08, MAT.steel); deco(x - 0.12, 5.4, z - 0.12, x + 0.12, 5.6, z + 0.12, MAT.lining); }
    for (const [x, z] of poles) this.strands.push({ a: V3.create(cx, 6.8, cz), b: V3.create(x, 5.4, z), n: 12, sag: 0.9 });
    this.strands.push({ a: V3.create(101.0, 9.6, BP.gate[0] - 2.4), b: V3.create(101.0, 9.6, BP.gate[1] + 2.4), n: 14, sag: 0.6 });
    this.strands.push({ a: V3.create(103, 6.8, -204), b: V3.create(103, 6.8, -176), n: 16, sag: 1.2 }, { a: V3.create(103, 6.8, -164), b: V3.create(103, 6.8, -136), n: 16, sag: 1.2 });
    this.strands.push({ a: V3.create(lx0 + 1, 6.3, -166.4), b: V3.create(lx1 - 1, 6.3, -166.4), n: 10, sag: 0.4 }, { a: V3.create(lx0 + 1, 6.3, -175.6), b: V3.create(lx1 - 1, 6.3, -175.6), n: 10, sag: 0.4 });
    // Giblet's trail: glowing blue drips from the landing, over the bridge, through the square to the nursery door
    this.drips.length = 0;
    const trail = [[88, -168.8], [93, -169.4], [97, -170.2], [100, -169.6], [104, -170.4], [108, -169.2], [112, -166.4], [116, -164.2], [121, -163.6], [125, -165.2], [127, -168.2]];
    for (let i = 0; i < trail.length - 1; i++) for (let k = 0; k < 3; k++) {
      const f = (k + (i * 0.37) % 0.5) / 3, x = lerp(trail[i][0], trail[i + 1][0], f) + Math.sin(i * 3 + k) * 0.25, z = lerp(trail[i][1], trail[i + 1][1], f) + Math.cos(i * 5 + k) * 0.25;
      this.drips.push([x, z, 0.06 + ((i + k) % 3) * 0.03, i * 0.7 + k]);
    }
  },

  // ---------------------------------------------------------------- state
  reset() {
    this.scene = null; this.done = false; this.posie = 'HELD'; this.met = false; this.cageLift = 0; this.bridge = 0; this.winchT = 0; this.lit = 0;
    this.callT = 4; this.callN = 0; this.hintT = 9; this.hintN = 0; this.gateSaid = false;
    if (this.cageCol) this.cageCol.enabled = true;
    if (this.gen) { this.gen.dead = false; }
    this.placeBridge();
  },
  active() { return !!this.scene; },
  powered() { return !!(this.box && this.box.powered); },
  gateOpen() { return !!(this.winches && this.winches[0].pulled && this.winches[1].pulled); },
  action(id) {
    if (id === 'BP_WINCH') {
      if (this.gateOpen()) {
        sfx('doorStart', this.winches[0].pos); sfx('lever', this.winches[1].pos); Player.addTrauma(0.35);
        GrabPack.showHint('THE DRAWBRIDGE IS DOWN');
        Dialogue.say('THIMBLE', 'There she goes! Mind the gap, bud - and mind whatever lives in there.');
        UI.setObjective(RESCUE_OBJECTIVE);
      } else GrabPack.showHint('ONE WINCH HELD - now the other one, with your other hand, together');
      return true;
    }
    if (id === 'BP_NURSERY') { this.free(); return true; }
    return false;
  },
  // where Morsel should lead you while you have not found her yet
  leadPoint(out) {
    const b = Player.body.pos;
    if (b[0] < 20) return V3.set(out, 12.4, 0.35, -169.4);                    // the cable car's platform
    if (b[0] < 101 && !this.gateOpen()) return V3.set(out, 95.2, 0, -170);   // the edge of the crevice
    return V3.set(out, 126.2, 0, -168.5);                                     // the nursery door
  },
  // Posie belongs to this scene for the whole of stage 5: in the cage, stepping out, or following you
  ownsDoll(dt) {
    if (Game.stage !== 5) return false;
    const D = Cast.doll;
    if (this.posie === 'HELD') {
      // in her cage, holding the bars, watching you through them
      D.sector = BP_S; V3.set(D.pos, BP.cage[0] + Math.sin(Game.time * 0.4) * 0.25, 0, BP.cage[1] + Math.cos(Game.time * 0.31) * 0.3);
      const b = Player.eyePos;
      D.yaw = D.yaw + wrapAngle(Math.atan2(-(b[0] - D.pos[0]), -(b[2] - D.pos[2])) - D.yaw) * Math.min(1, dt * 2);
      D.headYaw = damp(D.headYaw, 0, 3, dt); D.headPitch = damp(D.headPitch, 0.05, 3, dt);
    } else if (this.posie === 'OUT') this.stepOut(D, dt);
    else this.follow(D, dt);
    D.blink = Math.max(0, D.blink - dt * 5); if (gameRng() < dt * 0.15) D.blink = 1;
    return true;
  },

  // ---------------------------------------------------------------- update (from DeepWorks.update, stage 5)
  update(dt) {
    const b = Player.body.pos;
    // the village only streams in from the east half of the yard (you can only see it through the hole in the
    // east wall), on the cable car, or once you are over there
    if (this.portal) this.portal.open = (Streaming.current === BP_S || b[0] > -4 || CableCar.riding()) ? 1 : 0;
    // falling into the chasm or the crevice: you wake on the nearest ledge, shaken
    if (b[0] > 14 && b[1] < -6 && Level.sectorAt(b[0], b[2]) === BP_S) {
      const x = b[0] < 50 ? 16.2 : b[0] < 96.5 ? 88 : 95, z = b[0] < 50 ? -167 : b[0] < 96.5 ? -167.5 : -160;
      V3.set(Player.body.pos, x, 0.5, z); V3.set(Player.body.vel, 0, 0, 0);
      Player.addTrauma(0.8); sfx('land', Player.body.pos); Renderer.post.flash = Math.max(Renderer.post.flash || 0, 0.6);
      GrabPack.showHint('YOU FELL - the chasm has no bottom you would want to find');
    }
    this.updateBridge(dt);
    this.lit = damp(this.lit, this.powered() ? 1 : 0, 0.8, dt);
    for (let i = 0; i < this.lamps.length; i++) this.lamps[i].base = this.lampBase[i] * (0.4 + 0.6 * this.lit);
    if (this.nurseL) this.nurseL.base = 1.0 + 0.6 * this.lit;
    // the cage: lifts when the circuit closes
    this.cageLift = damp(this.cageLift, this.posie === 'HELD' ? 0 : 1, 2.2, dt);
    if (this.cageCol) this.cageCol.enabled = this.cageLift < 0.5;
    if (Game.stage !== 5 || (typeof Prologue !== 'undefined' && Prologue.on())) return;
    // a restored checkpoint with the nursery already powered: she is already out with you
    if (this.powered() && this.posie === 'HELD' && !this.scene) { this.posie = 'FOLLOW'; this.done = true; DeepWorks.met = true; V3.set(Cast.doll.pos, 132, 0, -169); }
    if (this.done || DeepWorks.broadcastLocked()) return;
    const inYard = Streaming.current === 6 || Streaming.current === BP_S;
    if (!this.met) {
      // her voice across the chasm
      this.callT -= dt;
      if (inYard && this.callT <= 0 && !Dialogue.busy()) { this.callT = 28; Dialogue.say('MARIGOLD', RESCUE_CALLS[this.callN++ % RESCUE_CALLS.length]); Pip.react('sonar', 2.5); }
      // across the crevice: the gate objective, once
      if (Streaming.current === BP_S && b[0] > 80 && !this.gateSaid && !this.gateOpen()) { this.gateSaid = true; UI.setObjective(BP_GATE_OBJECTIVE); UI.showAreaTitle && UI.showAreaTitle('A BETTER PLACE'); }
      // close to the nursery's window: she sees you
      if (Streaming.current === BP_S && b[0] > 118 && Math.abs(b[2] - BP.cage[1]) < 12) this.meet();
      return;
    }
    if (this.scene) { this.scene.t += dt; if (this.scene.mode === 'FREE') this.updateFree(dt); return; }
    // a nudge now and then while you work at it
    this.hintT -= dt;
    if (this.hintT <= 0 && !Dialogue.busy() && Streaming.current === BP_S && Math.hypot(b[0] - BP.cage[0], b[2] - BP.cage[1]) < 26) {
      this.hintT = 40;
      const n = !Gear.hasKey('FUSE_BP') ? (Gear.hasKey('CLINIC') ? 0 : 1) : 2;
      Dialogue.say('MARIGOLD', RESCUE_HINTS[Math.max(n, this.hintN++ > 4 ? 3 : n)]);
    }
  },
  meet() {
    this.met = true;
    Dialogue.clear();
    sfx('dollTick', Cast.doll.pos); Pip.react('happy', 2);
    Dialogue.say('MARIGOLD', '(gripping the bars of the cage) Rich? RICH! You came across. ...Do not look at the ribbon. He tied it on the lock like a present.');
    Dialogue.say('MARIGOLD', 'He calls this place A Better Place. Nobody ever leaves it. The door and the cage both run off the fuse box by the door - and he took the fuse.');
    Dialogue.say('MARIGOLD', RESCUE_HINTS[0]);
    Dialogue.say('MARIGOLD', RESCUE_HINTS[1]);
    Dialogue.say('THIMBLE', 'A key under a stage, a key in a school, a fuse in a clinic. This place loves a locked door, bud.');
    UI.setObjective(RESCUE_OBJECTIVE);
    this.hintT = 50;
  },
  // the circuit closes: the door rolls up, the cage lifts, the lights and the carousel come back
  free() {
    if (this.posie !== 'HELD') return;
    this.met = true;
    Doors.setOpen('BP_NURSE', true);
    this.scene = { mode: 'FREE', t: 0 };
    this.posie = 'OUT';
    sfx('doorStart', Cast.doll.pos); sfx('cableStart', Cast.doll.pos); Player.addTrauma(0.25);
    Dialogue.clear();
    Dialogue.say('MARIGOLD', '(the cage clanks up off the floor) Oh - OH. The lights! Rich, look at the lights...');
    Dialogue.say('THIMBLE', 'The carousel is turning! I always wanted a go on one of those. ...Not now. Obviously. Not now.');
  },
  stepOut(D, dt) {
    D.sector = BP_S;
    const tx = 130.4, tz = -168.6, dx = tx - D.pos[0], dz = tz - D.pos[2], d = Math.hypot(dx, dz);
    if (this.scene && this.scene.t > 1.2 && d > 0.1) { const sp = Math.min(d, 1.6 * dt); D.pos[0] += dx / d * sp; D.pos[2] += dz / d * sp; D.yaw = Math.atan2(-dx, -dz); }
    D.headPitch = damp(D.headPitch, 0, 3, dt);
  },
  updateFree() {
    const Q = this.scene;
    if (Q.t > 4.2) this.finish();
  },
  finish() {
    const Dl = Cast.doll;
    if (this.posie !== 'FOLLOW') { if (this.posie === 'HELD' || Math.hypot(Dl.pos[0] - 130.4, Dl.pos[2] + 168.6) > 2) V3.set(Dl.pos, 130.4, 0, -168.6); this.posie = 'FOLLOW'; }
    this.scene = null; this.done = true;
    DeepWorks.met = true;
    const P = Cast.plush;
    if (P.mode === 'HIDE') { P.mode = 'FOLLOW'; P.hidden = false; Companion.trailPoint(2.4, this.tmp); V3.copy(P.pos, this.tmp); P.vy = 0; }
    P.wave = 1; Pip.react('happy', 2);
    Dialogue.say('MARIGOLD', 'You came for me. ...Back over on the cable car - the yard gate needs current. The node is in the signal box by the west wall.');
    UI.setObjective('A BETTER PLACE. Take Posie back over the chasm on the cable car. Then, in the yard: ' + OBJECTIVE_YARD_GATE.replace('STATION YARD. ', ''));
    if (typeof Companion !== 'undefined') Companion.record(true);
  },
  // the skip button: jump to the end of the freeing
  skip() {
    if (!this.scene) return false;
    Dialogue.clear(); this.finish();
    return true;
  },

  // ---------------------------------------------------------------- the drawbridge
  placeBridge() {
    if (!this.bridgeCol) return;
    const c = this.bridgeCol;
    if (this.bridge > 0.98) DeepWorks.setBox(c, (BP.crev[0] - 0.2 + BP.wallX[0] - 0.4) / 2, -0.12, (BP.gate[0] + BP.gate[1]) / 2, (BP.wallX[0] - 0.4 - BP.crev[0] + 0.2) / 2, 0.12, (BP.gate[1] - BP.gate[0]) / 2 - 0.1);
    else DeepWorks.setBox(c, BP.wallX[0] - 0.25, 0, (BP.gate[0] + BP.gate[1]) / 2, 0.15, 5.6, (BP.gate[1] - BP.gate[0]) / 2);
  },
  updateBridge(dt) {
    const want = this.gateOpen() ? 1 : 0, was = this.bridge;
    // it drops slowly at first (the counterweights taking up), then thumps down
    this.bridge = want ? Math.min(1, this.bridge + dt * (0.12 + this.bridge * 0.9)) : Math.max(0, this.bridge - dt * 0.6);
    if (was < 1 && this.bridge >= 1) { sfx('doorSlam', V3.set(this.tmp, 98.5, 0, -170)); Player.addTrauma(0.3); Particles.burst(this.tmp, 20, 'debris'); }
    if ((was > 0.98) !== (this.bridge > 0.98)) this.placeBridge();
  },

  // ---------------------------------------------------------------- Posie, after
  // she walks with you: a few steps behind Morsel on your trail; out of sight and far behind, she catches up.
  // On the cable car she rides in the yellow car beside you.
  follow(Dl, dt) {
    const b = Player.body.pos;
    const car = typeof CableCar !== 'undefined' && CableCar.riding && CableCar.riding();
    if (car) { V3.set(Dl.pos, car.pos[0] - 0.55, car.pos[1], car.pos[2] - 0.5); Dl.vy = 0; Dl.sector = Level.sectorAt(Dl.pos[0], Dl.pos[2]); return; }
    const target = Companion.trailPoint(4.0, this.tmp);
    const dx = target[0] - Dl.pos[0], dz = target[2] - Dl.pos[2], dist = Math.hypot(dx, dz);
    const dp = Math.hypot(b[0] - Dl.pos[0], b[2] - Dl.pos[2]);
    V3.set(this.tmp2, Dl.pos[0] - Player.eyePos[0], 0.6, Dl.pos[2] - Player.eyePos[2]);
    const seen = V3.dot(this.tmp2, Renderer.camFwd) / (Math.hypot(this.tmp2[0], this.tmp2[2]) || 1) > 0.35;
    if ((dp > 12 && !seen) || dp > 26 || Dl.fell || Dl.pos[1] < -2) {
      const back = Companion.trailPoint(5.0, this.tmp2);
      V3.copy(Dl.pos, back); Dl.vy = 0; Dl.fell = false;
      if (Dl.pos[1] < -1) V3.set(Dl.pos, b[0], b[1], b[2]);
    } else if (dist > 0.3 && dp > 2.6) {
      const sp = Math.min(dist * 2.0, dp > 7 ? 5.8 : 3.6);
      CharPhys.move(Dl, Dl.pos, dx / dist * sp * dt, dz / dist * sp * dt, 0.28, dt);
      Dl.yaw = Dl.yaw + wrapAngle(Math.atan2(-dx, -dz) - Dl.yaw) * Math.min(1, dt * 6);
    } else {
      CharPhys.move(Dl, Dl.pos, 0, 0, 0.28, dt);
      Dl.yaw = Dl.yaw + wrapAngle(Math.atan2(-(b[0] - Dl.pos[0]), -(b[2] - Dl.pos[2])) - Dl.yaw) * Math.min(1, dt * 2.5);
    }
    CharPhys.shove(Dl, Dl.pos, 0.3, dt);
    Dl.sector = Level.sectorAt(Dl.pos[0], Dl.pos[2]);
    const want = clamp(wrapAngle(Math.atan2(-(Player.eyePos[0] - Dl.pos[0]), -(Player.eyePos[2] - Dl.pos[2])) - Dl.yaw), -1.2, 1.2);
    Dl.headYaw = damp(Dl.headYaw, want, 3, dt); Dl.headPitch = damp(Dl.headPitch, -0.1, 3, dt);
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    if (!vis[BP_S]) return;
    const R = RenderQueue, t = Game.time, a = this.tmp, c = this.tmp3;
    // the big sign over the gate: A BETTER PLACE in a child's painted letters, ringed with bulbs
    if (!this.sign && typeof Gear !== 'undefined' && Gear.canvasQuad) this.sign = Gear.canvasQuad(this.signCanvas(), 'better-place-sign', 0.22, false);
    const gz = (BP.gate[0] + BP.gate[1]) / 2;
    if (this.sign) { const m = this.signM || (this.signM = M4.create()); V3.set(a, 100.7, 10.2, gz); basisMatrix(m, a, [0, 0, -1], [0, 1, 0], [1, 0, 0], 10.5, 2.9, 1); AssetQueue.push(this.sign, m, false); }
    for (let k = 0; k < 22; k++) {
      const f = k / 21, z = gz - 5.4 + f * 10.8, on = this.lit > 0.5 || ((k + Math.floor(t * 3)) % 4 !== 0);
      for (const y of [8.65, 11.75]) { const bl = R.trs('sphereLow', MAT.screen, 100.6, y, z, 0, 0, 0, 0.07, 0.07, 0.07, false); if (bl) { const col = BP_BULBS[k % 4], g = on ? 0.5 + 0.5 * this.lit : 0.05; bl.emis[0] = col[0] * g; bl.emis[1] = col[1] * g; bl.emis[2] = col[2] * g; } }
    }
    // the drawbridge: up against the gate, or down over the crevice; its chains up to the arch
    const ang = (1 - this.bridge) * Math.PI / 2, len = 5.6, hx = BP.wallX[0] - 0.35;
    const mx = hx - Math.cos(ang) * len / 2, my = Math.sin(ang) * len / 2;
    R.trs('box', MAT.wood, mx, my - 0.06, gz, 0, 0, -ang, len, 0.22, BP.gate[1] - BP.gate[0] - 0.3);
    for (let k = -2; k <= 2; k++) R.trs('box', MAT.steel, mx, my + 0.07, gz + k * 1.3, 0, 0, -ang, len, 0.04, 0.12);
    for (const dz of [-2.9, 2.9]) {
      V3.set(a, hx - Math.cos(ang) * len, Math.sin(ang) * len, gz + dz); V3.set(c, 101.2, 8.4, gz + dz);
      R.seg('cylLow', MAT.cable, a, c, 0.05);
    }
    // the carousel: canopy, scalloped edge, horses on brass poles - dead and still, or lit and turning
    const [cx, cz, cr] = BP.carousel, spin = this.spinA = (this.spinA || 0) + (this.lit * 0.45) * (1 / 60);
    const cone = R.trs('cone', MAT.paintMetal, cx, 7.0, cz, spin, 0, 0, cr + 0.4, 1.8, cr + 0.4);
    if (cone) { cone.tint[0] = 0.75; cone.tint[1] = 0.12; cone.tint[2] = 0.1; }
    for (let k = 0; k < 16; k++) {
      const an = spin + k / 16 * Math.PI * 2, x = cx + Math.cos(an) * (cr + 0.3), z = cz + Math.sin(an) * (cr + 0.3);
      const sc = R.trs('box', MAT.paintMetal, x, 6.85, z, -an, 0, 0, 0.3, 0.4, 2.05); if (sc) { const y = k % 2 ? [0.9, 0.65, 0.08] : [0.1, 0.25, 0.75]; sc.tint[0] = y[0]; sc.tint[1] = y[1]; sc.tint[2] = y[2]; }
      const bl = R.trs('sphereLow', MAT.screen, x, 6.55, z, 0, 0, 0, 0.07, 0.07, 0.07, false); if (bl) { const col = BP_BULBS[k % 4], g = 0.04 + this.lit * 0.9; bl.emis[0] = col[0] * g; bl.emis[1] = col[1] * g; bl.emis[2] = col[2] * g; }
    }
    for (let k = 0; k < 6; k++) {
      const an = spin + k / 6 * Math.PI * 2, x = cx + Math.cos(an) * (cr - 1.3), z = cz + Math.sin(an) * (cr - 1.3), bob = Math.sin(t * 2 + k) * 0.25 * this.lit;
      V3.set(a, x, 0.45, z); V3.set(c, x, 6.2, z); R.seg('cylLow', MAT.copper, a, c, 0.04);
      const tn = [[0.9, 0.85, 0.8], [0.85, 0.2, 0.15], [0.2, 0.35, 0.85], [0.9, 0.7, 0.1]][k % 4];
      const body = R.trs('box', MAT.paintMetal, x, 1.6 + bob, z, -an, 0, 0, 0.3, 0.42, 1.1); if (body) { body.tint[0] = tn[0]; body.tint[1] = tn[1]; body.tint[2] = tn[2]; }
      const fx = Math.cos(an + Math.PI / 2), fz = Math.sin(an + Math.PI / 2);
      const head = R.trs('box', MAT.paintMetal, x + fx * 0.6, 2.05 + bob, z + fz * 0.6, -an, 0, 0, 0.22, 0.55, 0.3); if (head) { head.tint[0] = tn[0]; head.tint[1] = tn[1]; head.tint[2] = tn[2]; }
      for (const s of [-1, 1]) for (const e of [-1, 1]) { V3.set(a, x + fx * e * 0.4 + Math.cos(an) * s * 0.1, 1.45 + bob, z + fz * e * 0.4 + Math.sin(an) * s * 0.1); V3.set(c, a[0], 0.95 + bob, a[2]); R.seg('cylLow', MAT.paintMetal, a, c, 0.04); }
    }
    // the string lights: dark but for a few, until the power is back
    for (let s = 0; s < this.strands.length; s++) {
      const S = this.strands[s], sw = Math.sin(t * 0.7 + s) * 0.08;
      for (let k = 0; k < S.n; k++) {
        const f = (k + 0.5) / S.n;
        V3.set(a, lerp(S.a[0], S.b[0], f) + sw * 0.4, lerp(S.a[1], S.b[1], f) - Math.sin(f * Math.PI) * S.sag, lerp(S.a[2], S.b[2], f) + sw);
        const live = this.lit > 0.5 || ((k * 7 + s * 3) % 5 === 0 && Math.sin(t * 7 + k) > -0.4);
        const bl = R.trs('sphereLow', MAT.screen, a[0], a[1], a[2], 0, 0, 0, 0.06, 0.075, 0.06, false);
        if (bl) { const col = BP_BULBS[(k + s) % 4], g = live ? 0.3 + 0.7 * Math.max(this.lit, 0.3) : 0.03; bl.emis[0] = col[0] * g; bl.emis[1] = col[1] * g; bl.emis[2] = col[2] * g; }
        if (k < S.n - 1) { const f2 = (k + 1.5) / S.n; V3.set(c, lerp(S.a[0], S.b[0], f2) + sw * 0.4, lerp(S.a[1], S.b[1], f2) - Math.sin(f2 * Math.PI) * S.sag, lerp(S.a[2], S.b[2], f2) + sw); R.seg('cylLow', MAT.cable, a, c, 0.008, false); }
      }
    }
    // Giblet's trail: drips of glowing blue fluid that pulse faintly
    for (const [x, z, r, ph] of this.drips) {
      const d = R.trs('cyl', MAT.gel, x, 0.012, z, ph, 0, 0, r, 0.008, r * 0.8, false);
      if (d) { const g = 0.6 + 0.4 * Math.sin(t * 1.7 + ph); d.tint[0] = 0.25; d.tint[1] = 0.75; d.tint[2] = 1.2; d.emis[0] = 0.15 * g; d.emis[1] = 0.65 * g; d.emis[2] = 1.1 * g; }
    }
    // Posie's cage: steel bars with a ribbon tied on the lock, lifting into the roof when she is freed
    const lift = this.cageLift * 2.4, [qx, qz] = BP.cage;
    for (let k = 0; k < 9; k++) {
      const f = k / 8 * 2.2 - 1.1;
      for (const [x, z] of [[qx + f, qz - 1.1], [qx + f, qz + 1.1], [qx - 1.1, qz + f], [qx + 1.1, qz + f]]) { V3.set(a, x, lift, z); V3.set(c, x, lift + 2.3, z); R.seg('cylLow', MAT.steel, a, c, 0.025); }
    }
    R.trs('box', MAT.steel, qx, lift + 2.32, qz, 0, 0, 0, 2.3, 0.08, 2.3);
    for (const y of [0.05, 1.15]) R.trs('box', MAT.rustIron, qx, lift + y, qz, 0, 0, 0, 2.26, 0.06, 2.26);
    const rb = R.trs('box', MAT.lining, qx - 1.15, lift + 1.0, qz + 0.3, 0, 0, 0.3, 0.06, 0.24, 0.2); if (rb) rb.tint[0] = 1.3;
    if (lift < 2) { V3.set(a, qx, lift + 2.35, qz); V3.set(c, qx, 3.6, qz); R.seg('cylLow', MAT.cable, a, c, 0.02); }
  },
  signCanvas() {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 280; const c = cv.getContext('2d');
    c.fillStyle = 'rgb(226,212,184)'; c.fillRect(0, 0, 1024, 280);
    // grime: water stains, soot along the bottom, flaking paint
    for (let i = 0; i < 1600; i++) { c.fillStyle = 'rgba(90,64,40,' + (Math.random() * 0.08) + ')'; c.fillRect(Math.random() * 1024, Math.random() * 280, 2 + Math.random() * 40, 1 + Math.random() * 2); }
    const gr = c.createLinearGradient(0, 180, 0, 280); gr.addColorStop(0, 'rgba(30,20,14,0)'); gr.addColorStop(1, 'rgba(30,20,14,0.55)'); c.fillStyle = gr; c.fillRect(0, 180, 1024, 100);
    // painted letters, a different colour each, wobbling up and down like a child did them
    const word = 'A BETTER PLACE', cols = ['rgb(200,38,30)', 'rgb(232,176,30)', 'rgb(36,84,190)', 'rgb(40,170,150)'];
    const face = '"Comic Sans MS", "Chalkboard SE", "Marker Felt", sans-serif';
    c.font = 'bold 150px ' + face; c.textBaseline = 'middle';
    const fit = Math.min(150, Math.floor(150 * 940 / Math.max(1, c.measureText(word).width)));
    c.font = 'bold ' + fit + 'px ' + face;
    let x = (1024 - c.measureText(word).width) / 2;
    for (let i = 0; i < word.length; i++) {
      const ch = word[i], w = c.measureText(ch).width;
      c.save(); c.translate(x + w / 2, 140 + Math.sin(i * 1.7) * 10); c.rotate(Math.sin(i * 2.3) * 0.12);
      c.fillStyle = cols[i % cols.length]; c.fillText(ch, -w / 2, 0);
      c.restore(); x += w;
    }
    c.fillStyle = 'rgba(120,20,16,0.8)'; for (const dx of [210, 520, 800]) c.fillRect(dx, 205, 7, 30 + (dx % 23));
    return cv;
  }
};
