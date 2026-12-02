// =====================================================================================
// ACT III: THE UPPER WINGS (stages 10-17) - after the betrayal at the Core Vault
//   10 CELESTIAL WING   the Choir loft: a theatre-church of pews and stained glass. A blind Seraph hangs in the
//                       rafters sweeping a gold-orange searchlight; Choir masses lurk in the pews (ankle grab);
//                       a pack of rafter dolls skitters on the ceiling and shrieks if you run. SPRING hand + spring pad up
//                       to the loft, where the Epxirtype's old workshop is; pull the organ lever.
//   11 SUNKEN TOYBOX    flooded toy storage: walk the toy-block walkways. Puffers burst into rose gas if you rush
//                       them, Anglers snap from the deep pools, Leeches latch on while you wade, Drowned Outimals
//                       crawl after you (your light holds them). FLARE hand. Open both drain valves.
//   12 GHOST LINE       a dead subway station: two lines with Conductor engines that launch at any noise.
//                       Carry a power cable across both tracks to the platform gate.
//   13 EXECUTIVE SUITE  offices with walking empty Suits sweeping teal laser grids (crouch under them).
//                       Harlan Smithers' office: the executive key.
//   14 SALVAGE YARDS    scrap heaps, a Scrapling swarm (your light scares them, any hand pops one), a chasm you
//                       cross with the MAGNET hand on the gantry plates, then the crane lever.
//   15 THE HEART        the final showdown: three reactor clamps, Lovey and Morsel fight beside you, then the
//                       takedown - both hands into the Epxirtype's exposed core.
//   16 SELF-DESTRUCT    the reactor goes critical: run for the freight lift.
//   17 ENDING           outside at golden hour, the factory goes up while you watch with your friends.
//   Colours: stained glass gold-orange #f0a030, rose #c8285a, teal #1aa59a; seraph beam #ffb347;
//   rose gas #d0406e; conductor arcs #5ad0ff; laser grid #18d6c0; reactor rose #ff3c6e; fire #ff7a28.
// =====================================================================================
const A3 = { S: [12, 13, 14, 15, 16, 17, 18], Z: [-330, -380, -428, -474, -516, -566, -612, -624] };
const A3_OBJECTIVES = [
  'CELESTIAL WING. Stay out of the Seraph\'s searchlight and away from the pews. Run the pad circuit to power the spring pad, bounce up to the choir loft with the SPRING hand and pull the organ lever.',
  'SUNKEN TOYBOX. Keep to the toy blocks where you can. Don\'t rush the Puffers. Open both drain valves (the far one is boxed in behind a rotten panel - charge the PRESSURE hand and smash it).',
  'GHOST LINE. Quiet near the tracks - the Conductors hear you. The signal lever (west wall) holds both trains at red for a while. Run a cable from the node across both lines to the gate.',
  'EXECUTIVE SUITE. Crouch under the Suits\' laser grids. Harlan\'s desk drawer is on its own circuit: node on the west wall, round the relay, into the DESK LOCK behind his desk. Then take the executive key.',
  'SALVAGE YARDS. Your light scares the Scraplings. Power the gantry magnets, zip across the chasm with the MAGNET hand, then work the crane.',
  'THE HEART. Pull all three reactor clamps while Lovey and Morsel hold it off - then finish it.',
  'SELF-DESTRUCT. 40 SECONDS - RUN FOR THE FREIGHT LIFT!',
  'It is over.'
];
const A3_POSES = [
  { pos: [13, 0, -332.4], yaw: 0 }, { pos: [0, 0.8, -381.8], yaw: 0 }, { pos: [3, 0.95, -429.6], yaw: 0 },
  { pos: [0, 0, -475.8], yaw: 0 }, { pos: [0, 0, -517.8], yaw: 0 }, { pos: [0, 0, -567.8], yaw: 0 }, { pos: [0, 0, -567.8], yaw: 0 }
];
// A BETTER PLACE: where the Epxirtype stands in his old loft workshop holding Posie up by her head, and the live
// junction box on the east wall behind him that your hand closes the circuit through
const DEN = { x: 12.6, y: 4.3, z: -366.3, yaw: Math.PI, box: [15.84, 5.4, -364.4] };
// Posie, calling down from the loft while you work the chapel below
const POSIE_DEN_CALLS = [
  '(faint, from somewhere up in the loft) Rich? Rich! I am up here - he brought me up to his old workshop!',
  '(from the loft, her voice cracking) He keeps tidying around me. Smoothing my cloak. He calls it a better place. Rich, PLEASE.',
  '(from the loft, whispering as loud as she dares) There are stairs on the east wall. Quiet on them. He hears everything.',
  '(from the loft) He is singing to me. It is the shift whistle, Rich. He is singing me the shift whistle.'
];
const A3_OBJECTIVE_POSIE = 'CELESTIAL WING. The Epxirtype has Posie. She is calling from the choir loft - his old workshop, A BETTER PLACE. Get up there (stairs on the east wall, or the spring pad) and get her back.';
const A3_COL = { gold: '#f0a030', rose: '#c8285a', teal: '#1aa59a', beam: '#ffb347', gas: '#d0406e', arc: '#5ad0ff', laser: '#18d6c0', core: '#ff3c6e', fire: '#ff7a28' };

const Act3 = {
  built: false, tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(), m: M4.create(),
  seraph: null, choirs: [], cherubs: [], puffers: [], anglers: [], outimals: [], leeches: 0, leechT: 0, water: 0.55, drain: 0,
  trains: [], suits: [], scraps: [], flares: [], springs: [], magnets: [], gas: [], heart: null, escape: null, ending: null,
  grab: 0, betrayal: -1,

  // ---------------------------------------------------------------- build
  build(L) {
    const DW = 1.3, DH = SCALE.doorHeight, S = A3.S, Z = A3.Z;
    const names = ['CELESTIAL WING', 'SUNKEN TOYBOX', 'GHOST LINE', 'EXECUTIVE SUITE', 'SALVAGE YARDS', 'THE HEART', 'FREIGHT LIFT'];
    const H = [16, 9, 8, 5.5, 14, 18, 6];
    for (let i = 0; i < 7; i++) {
      const x0 = i === 6 ? -4 : -16, x1 = i === 6 ? 4 : 16;
      L.sector(S[i], names[i], x0, Z[i + 1], x1, Z[i], H[i]);
      const n = i < 6 ? [[-DW, DW, DH]] : [];
      const sOpen = i === 0 ? [[11.8, 14.4, DH]] : [[-DW, DW, DH]];
      const fl = [MAT.wood, MAT.concrete, MAT.concrete, MAT.wood, MAT.concrete, MAT.grating, MAT.grating][i];
      const wl = [MAT.paint, MAT.rustIron, MAT.concrete, MAT.paint, MAT.rustIron, MAT.steel, MAT.steel][i];
      L.room(S[i], x0, Z[i + 1], x1, Z[i], H[i], fl, wl, MAT.steel, { s: sOpen, n }, i === 0 || i === 3 ? SURFACE.WOOD : SURFACE.CONCRETE);
    }
    L.door('D10', 10, S[0], 'z', -330, 11.8, 14.4, DH, false);
    for (let i = 0; i < 6; i++) L.door('D' + (11 + i), S[i], S[i + 1], 'z', Z[i + 1], -DW, DW, DH, false);
    const ex = Level.doorById('D14'); if (ex) ex.key = 'EXEC';   // suite -> salvage needs Harlan's key
    this.springs.length = 0; this.magnets.length = 0;
    this.buildCelestial(L); this.buildToybox(L); this.buildGhost(L); this.buildSuite(L); this.buildSalvage(L); this.buildHeart(L); this.buildLift(L);
    this.built = true;
  },
  // a pad or plate the SPRING / MAGNET hand reacts to
  pad(kind, sector, x, y, z, to, list) {
    const c = Physics.addBox(x - 0.6, y - 0.1, z - 0.6, x + 0.6, y + 0.12, z + 0.6, LAYER.GRAB_RECEPTACLE, SURFACE.METAL, -1, false, sector);
    const p = { kind, sector, pos: V3.create(x, y, z), to: V3.create(to[0], to[1], to[2]), collider: c };
    c.kind = kind; c.ref = p;
    list.push(p);
    return p;
  },
  plate(sector, x, y, z, to) {
    const c = Physics.addBox(x - 0.5, y - 0.5, z - 0.12, x + 0.5, y + 0.5, z + 0.12, LAYER.GRAB_RECEPTACLE, SURFACE.METAL, -1, false, sector);
    const p = { kind: 'magnet', sector, pos: V3.create(x, y, z), to: V3.create(to[0], to[1], to[2]), collider: c };
    c.kind = 'magnet'; c.ref = p;
    this.magnets.push(p);
    return p;
  },

  // ---------- 10 CELESTIAL WING ----------
  buildCelestial(L) {
    const S = 12, z0 = -330, z1 = -380;
    // pews: two blocks either side of the aisle, rows with gaps between them
    for (let r = 0; r < 9; r++) {
      const z = -338 - r * 3;
      for (const [a, b] of [[-14, -2.2], [2.2, 9.6]]) {
        L.solid(S, a, 0, z - 0.35, b, 0.5, z + 0.35, MAT.wood, SURFACE.WOOD);
        L.solid(S, a, 0.5, z + 0.2, b, 1.15, z + 0.35, MAT.wood, SURFACE.WOOD);
        L.geom(S, a - 0.1, 0, z - 0.4, a + 0.05, 1.25, z + 0.4, MAT.wood); L.geom(S, b - 0.05, 0, z - 0.4, b + 0.1, 1.25, z + 0.4, MAT.wood);
      }
    }
    // stained glass windows down both side walls, and the great rose window over the altar
    const glass = [A3_COL.gold, A3_COL.rose, A3_COL.teal];
    for (let i = 0; i < 6; i++) {
      const z = -336 - i * 7.5;
      for (const x of [-15.9, 15.9]) {
        L.geom(S, x - 0.06, 3.5, z - 1.4, x + 0.06, 10.5, z + 1.4, MAT.screen);
        L.geom(S, x - 0.1, 3.3, z - 1.55, x + 0.1, 3.5, z + 1.55, MAT.steel); L.geom(S, x - 0.1, 10.5, z - 1.55, x + 0.1, 10.7, z + 1.55, MAT.steel);
        L.light(S, x * 0.88, 7, z, glass[i % 3], 3.2, 10, 0, 'none', 0.6);
      }
    }
    L.light(S, 0, 11, -377, A3_COL.rose, 5, 16, 0, 'none', 0.7);
    for (const z of [-342, -356, -370]) L.light(S, 0, 9.4, z, A3_COL.gold, 2.2, 9, 1, 'none', 0.5);
    // altar stage, organ pipes along the north wall, the loft (balcony) along the east wall
    L.solid(S, -10, 0, -379.9, 10, 0.8, -372, MAT.wood, SURFACE.WOOD);
    // three broad steps up to the altar from the aisle (each riser low enough to walk up)
    for (const [z0, z1, top] of [[-371.0, -370.4, 0.27], [-371.6, -371.0, 0.54], [-372.0, -371.6, 0.8]]) L.solid(S, -4, 0, z0, 4, top, z1, MAT.wood, SURFACE.WOOD);
    for (let i = 0; i < 15; i++) { if (Math.abs(-8 + i * 1.15) < 1.8) continue; const x = -8 + i * 1.15, h = 6 + Math.sin(i * 0.7) * 2.5 + (7 - Math.abs(i - 7)) * 0.5; L.builders[S].cylinder(x, -379.4, 0.8, 0.8 + h, 0.22 + (i % 3) * 0.04, 12, MAT.copper); }
    L.solid(S, 9.8, 4.0, -372, 16, 4.3, -346, MAT.wood, SURFACE.WOOD);
    L.solid(S, 9.8, 4.3, -372, 10.0, 5.3, -361, MAT.wood, SURFACE.WOOD); L.solid(S, 9.8, 4.3, -357, 10.0, 5.3, -346, MAT.wood, SURFACE.WOOD);   // the loft rail, with a gap you bounce through
    for (let z = -346; z >= -372; z -= 2.6) L.geom(S, 9.85, 0, z - 0.12, 10.1, 4.0, z + 0.12, MAT.wood);
    // the Epxirtype's old workshop up in the loft: a bench, spools, a lamp, a tape on a TV
    L.solid(S, 13.5, 4.3, -370, 15.6, 5.2, -366.5, MAT.wood);
    for (let k = 0; k < 4; k++) L.builders[S].cylinder(11 + k * 0.9, -369.8, 4.3, 4.9, 0.25, 12, MAT.furViolet);
    L.light(S, 14, 6.4, -368, LIGHTING.fillColor, 2.4, 6, 2, 'bulb', 0.3);
    L.solid(S, 11.4, 4.3, -360.95, 13.0, 4.95, -360.05, MAT.wood, SURFACE.WOOD);   // a worktable for the tape and its set
    L.tape(S, 12.2, 5.0, -360.5, 5);
    // the spring pad is dead until you run the pad circuit: from the node on the east wall, round both brass
    // relays in front of the altar, into the socket on the west wall - right past the Choir's pews
    L.powerSource(S, 15.85, 1.5, -367, -1, 0);
    const ra = L.peg(S, 5, -368.6, true, 'RELAY'), rb = L.peg(S, -5, -368.6, true, 'RELAY');
    L.receptacle(S, -15.75, 1.6, -367, 1, 0, true, [ra.id, rb.id], 'A_SPRINGCAGE', 'PAD CIRCUIT');
    L.lever(S, 15.85, 5.6, -352, -1, 0, 'A_ORGAN');
    // a staircase up the east wall to the loft, so Lovey, Morsel and Posie can follow you up (you can bounce)
    for (let k = 0; k < 13; k++) {
      const z0 = -333.7 - k * 0.95, top = (k + 1) * 0.33;
      L.solid(S, 14.2, 0, z0 - 0.95, 15.95, top, z0, MAT.wood, SURFACE.WOOD);
      L.geom(S, 14.2, top - 0.03, z0 - 0.95, 14.26, top + 0.9, z0 - 0.9, MAT.wood);   // balusters
    }
    L.geom(S, 14.18, 1.2, -345.9, 14.24, 1.28, -333.7, MAT.wood);   // handrail (low end)
    // iron bars over the way out: they lift once the pad circuit is closed
    L.cage(S, -1.5, -379.75, 1.5, -379.55, 3.0, 'A_SPRINGCAGE', 'D11', true);
    // the spring pad by the east wall that bounces you up into the loft
    L.geom(S, 6.8, 0, -358.1, 8.4, 0.12, -356.7, MAT.hazard);
    this.pad('spring', S, 7.6, 0.12, -357.4, [13.2, 4.3, -359], this.springs);
    // lights: candelabra lamps along the aisle, gloom elsewhere
    for (let z = -336; z >= -372; z -= 9) { L.light(S, 0, 3, z, A3_COL.gold, 2.2, 7, 1, 'bulb', 0.4); }
    // the Seraph, rafter dolls and choir masses
    this.seraph = { pos: V3.create(0, 11.5, -356), beam: V3.create(0, 0, -356), ang: 0, hold: 0, dive: 0, see: 0, light: L.light(S, 0, 0.6, -356, A3_COL.beam, 9, 6, 0, 'none', 0.9) };
    this.choirs = [[-9, -344.6], [5.5, -353.6], [-6, -362.6], [6.5, -365.6], [-12, -350.6], [3, -341.6], [-3.5, -368.6]].map(([x, z]) => ({ home: V3.create(x, 0, z), pos: V3.create(x, 0, z), stun: 0, lunge: 0, yaw: 0 }));
    // THE CHOIR proper: two tiers of choir masses on risers across the altar either side of the way out, facing
    // the pews, swaying and singing; their heads follow you down the aisle
    this.choirStand = [];
    for (const [z, y] of [[-374.6, 0.8], [-376.6, 1.25]]) for (const x of [-8.4, -5.9, -3.4, 3.4, 5.9, 8.4]) this.choirStand.push({ pos: V3.create(x + (y > 1 ? 0.6 : 0), y, z), yaw: Math.PI, ph: x * 1.7 + z });
    this.hymnT = 2;
    // four rafter dolls on the ceiling (cracked porcelain baby heads on steel legs), and three little ones with poppies growing out of their heads
    this.cherubs = [0, 1, 2, 3].map(i => ({ pos: V3.create(-8 + i * 5, 10.2, -340 - i * 8), ang: i * 1.3, shriek: 0, baby: false }))
      .concat([[-6, -347.65], [4.5, -353.65], [-9, -359.65]].map(([x, z], i) => ({ pos: V3.create(x, 1.3, z), perch: V3.create(x, 1.3, z), ang: i * 2.1 + 0.7, shriek: 0, baby: true })));
  },

  // ---------- 11 SUNKEN TOYBOX ----------
  buildToybox(L) {
    const S = 13;
    // toy-block walkways (dry) winding through the flood
    const blocks = [[-1.5, -383, 1.5, -380], [-1.5, -389, 4, -383], [2, -395, 6, -389], [-6, -399, 4, -395], [-7, -406, -3, -399], [-5, -412, 2, -406], [0, -418, 6, -412], [-2, -424, 2, -418], [-2, -428, 2, -424]];
    const cols = [MAT.handRose, MAT.handTeal, MAT.paint, MAT.handRose, MAT.handTeal, MAT.paint, MAT.handRose, MAT.handTeal, MAT.paint];
    blocks.forEach((b, i) => { L.solid(S, b[0], 0, b[1], b[2], 0.8, b[3], cols[i], SURFACE.WOOD); L.solid(S, b[0] - 0.45, 0, b[1] - 0.45, b[2] + 0.45, 0.42, b[3] + 0.45, MAT.wood, SURFACE.WOOD); });
    // drain valves (levers) at either end of the room, the FLARE hand on a toy chest
    L.solid(S, 12, 0, -400, 15.9, 0.8, -396, MAT.wood); L.solid(S, 11.5, 0, -400.5, 15.9, 0.42, -395.5, MAT.wood, SURFACE.WOOD);
    L.lever(S, 15.85, 1.6, -398, -1, 0, 'T_DRAIN_A');
    L.solid(S, -15.9, 0, -418, -12, 0.8, -414, MAT.wood); L.solid(S, -12.6, 0, -418, -11.5, 0.42, -414, MAT.wood, SURFACE.WOOD);
    L.lever(S, -15.85, 1.6, -416, 1, 0, 'T_DRAIN_B');
    // the second valve is boxed in behind a cracked, waterlogged panel: blast it open with BELLOWS
    L.solid(S, -15.9, 0.8, -418.2, -12.4, 3.2, -418.0, MAT.rustIron, SURFACE.METAL); L.solid(S, -15.9, 0.8, -414.0, -12.4, 3.2, -413.8, MAT.rustIron, SURFACE.METAL);
    L.solid(S, -15.9, 3.2, -418.2, -12.4, 3.35, -413.8, MAT.rustIron, SURFACE.METAL);
    L.namedPanels.valveB = L.breakable(S, -12.55, 0.8, -418.0, -12.4, 3.2, -414.0);
    // drowned props: a toppled giant teddy, a half-sunk carousel, floating blocks, a broken jack-in-the-box
    L.solid(S, 9, 0, -428, 13.5, 1.4, -425.5, MAT.furViolet); L.geom(S, 12.6, 1.4, -427.4, 13.6, 2.3, -426.2, MAT.furViolet);
    L.builders[S].cylinder(-12, -394, 0, 0.5, 2.2, 16, MAT.paint); L.builders[S].cylinder(-12, -394, 0.5, 3.6, 0.15, 8, MAT.copper);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; L.geom(S, -12 + Math.cos(a) * 1.7 - 0.25, 0.5, -394 + Math.sin(a) * 1.7 - 0.25, -12 + Math.cos(a) * 1.7 + 0.25, 1.4, -394 + Math.sin(a) * 1.7 + 0.25, k % 2 ? MAT.handRose : MAT.handTeal); }
    for (const [x, z, c] of [[6, -385, MAT.handTeal], [-4, -392, MAT.paint], [9, -405, MAT.handRose], [-8, -416, MAT.paint], [4, -426, MAT.handTeal]]) L.geom(S, x - 0.35, 0.3, z - 0.35, x + 0.35, 1.0, z + 0.35, c);
    L.solid(S, 13.6, 0, -385, 15.6, 1.6, -383, MAT.wood); L.geom(S, 14.1, 1.6, -384.5, 15.1, 2.6, -383.5, MAT.handRose);
    // stacks of soggy toy crates, a sunken carousel horse, giant drowned blocks
    for (const [x, z, s, n] of [[-12, -386, 1.2, 2], [11, -388, 1.0, 3], [-10, -410, 1.4, 1], [10, -420, 1.1, 2], [13, -408, 0.9, 1]]) L.crate(S, x, z, s, n);
    L.builders[S].cylinder(-9, -392, 0, 3.5, 0.12, 8, MAT.copper);
    for (const z of [-384, -396, -408, -420]) L.light(S, 0, 7.6, z, A3_COL.teal, 3.0, 12, 1, 'cage', 0.5);
    L.emergency(S, 14.5, 4, -385); L.emergency(S, -14.5, 4, -425);
    this.puffers = [[-8, -390], [7, -402], [-3, -414], [9, -415], [-11, -421], [3, -386], [-9, -408], [5, -422]].map(([x, z], i) => ({ pos: V3.create(x, 0.9, z), home: V3.create(x, 0.9, z), ph: i * 1.7, burst: 0 }));
    this.anglers = [[9, -394], [-9, -404], [8, -424]].map(([x, z]) => ({ pos: V3.create(x, 0, z), rise: 0, snap: 0, stun: 0, light: L.light(S, x, 1.4, z, A3_COL.beam, 2.4, 4, 0, 'none', 0.6) }));
    this.outimals = [[-12, -400], [12, -412], [-12, -422]].map(([x, z]) => ({ pos: V3.create(x, 0, z), home: V3.create(x, 0, z), yaw: 0, held: 0 }));
    // two big leech swarms wallowing through the flood (the little leeches that latch on come from them)
    this.swarms = [[8, -398], [-6, -418]].map(([x, z], i) => ({ pos: V3.create(x, 0, z), home: V3.create(x, 0, z), ph: i * 2.3, yaw: 0 }));
  },

  // ---------- 12 GHOST LINE ----------
  buildGhost(L) {
    const S = 14;
    // platforms (raised) north and south, two sunken track beds between them
    L.solid(S, -16, 0, -437, 16, 0.9, -428, MAT.concrete, SURFACE.CONCRETE);
    L.solid(S, -16, 0, -474, 16, 0.9, -465, MAT.concrete, SURFACE.CONCRETE);
    L.solid(S, -16, 0, -452, 16, 0.9, -449.5, MAT.concrete, SURFACE.CONCRETE);   // the island between the lines
    for (const z of [-443, -458]) { DeepWorks.rails(S, -16, 16, z); L.geom(S, -16, 0.9, z - 0.05, 16, 0.92, z + 0.05, MAT.hazard); }
    // concrete steps down off each platform edge (and up onto the island) at both ends and in the middle
    const box = (x0, y1, za, zb) => L.solid(S, x0 - 1.1, 0, Math.min(za, zb), x0 + 1.1, y1, Math.max(za, zb), MAT.concrete, SURFACE.CONCRETE);
    const steps = (zEdge, dir) => { for (const x of [-13, 0, 13]) { box(x, 0.6, zEdge, zEdge + dir * 0.55); box(x, 0.3, zEdge + dir * 0.55, zEdge + dir * 1.1); } };
    steps(-437, -1); steps(-449.5, 1); steps(-452, -1); steps(-465, 1);
    for (const z of [-437, -449.5, -452, -465]) L.geom(S, -16, 0.9, z - 0.15, 16, 0.92, z + 0.15, MAT.hazard);
    for (const x of [-15.9, 15.9]) for (const z of [-443, -458]) L.geom(S, x - 0.05, 0, z - 2.4, x + 0.05, 4.2, z + 2.4, MAT.rubber);
    // tiled pillars, benches, a dead ticket booth
    for (let x = -12; x <= 12; x += 6) { L.solid(S, x - 0.35, 0.9, -432.5, x + 0.35, 8, -431.8, MAT.porcelain); L.solid(S, x - 0.35, 0.9, -469.5, x + 0.35, 8, -468.8, MAT.porcelain); }
    for (const x of [-8, 8]) { L.solid(S, x - 1.2, 0.9, -435, x + 1.2, 1.35, -434.4, MAT.wood); }
    L.solid(S, 10, 0.9, -473.8, 14, 3.2, -470, MAT.wood);
    // power: node on the south platform, the gate's receptacle on the north wall beside the exit
    L.powerSource(S, -14, 2.2, -428.3, 0, -1);
    L.receptacle(S, 3.5, 2.0, -473.75, 0, 1, true, [], 'G_GATE', 'GATE POWER');
    for (const x of [-10, 0, 10]) { L.peg(S, x, -450.7, true, ''); }
    for (let x = -12; x <= 12; x += 8) { L.tube(S, x, 7.9, -432, true, 2); L.tube(S, x, 7.9, -469, true, 1); }
    this.trains = [-443, -458].map((z, i) => ({ z, x: -40, dir: i ? -1 : 1, speed: 0, wait: 5 + i * 4, alerted: false, horn: false, light: L.light(S, -40, 2, z, A3_COL.arc, 6, 9, 3, 'none', 0.5) }));
    // the signal box: a lever on the west wall that throws both lines to red - the Conductors hold for 25 s
    L.solid(S, -16, 0.9, -436.5, -14.6, 3.2, -434.5, MAT.wood); L.lever(S, -14.55, 2.2, -435.5, 1, 0, 'G_SIGNAL');
    this.signalLamp = L.light(S, -14.4, 3.1, -435.5, PALETTE.relayLinked, 0, 4, 0, 'bulb', 0.4);   // the signal lamp
    // platform clutter: bins, a timetable board, a collapsed luggage trolley, posters
    for (const x of [-12, 4, 12]) { L.builders[S].cylinder(x, -429.2, 0.9, 1.7, 0.3, 10, MAT.steel); }
    L.geom(S, -4, 2.2, -428.15, 2, 4.0, -428.05, MAT.screen); L.geom(S, -4.1, 2.1, -428.2, 2.1, 2.2, -428.0, MAT.steel);
    L.solid(S, 7, 0.9, -472.5, 9.5, 1.6, -471, MAT.rustIron); L.geom(S, 6.8, 0.9, -472.6, 7, 2.2, -470.9, MAT.steel);
    for (const x of [-10, -2, 6]) L.geom(S, x - 0.8, 1.6, -473.95, x + 0.8, 3.4, -473.85, MAT.canvas);
  },

  // ---------- 13 EXECUTIVE SUITE ----------
  buildSuite(L) {
    const S = 15;
    // carpet runner up the central aisle, ceiling tiles and strip lights
    L.geom(S, -1.6, 0, -515, 1.6, 0.02, -475, MAT.clothWine);
    for (let z = -478; z >= -512; z -= 8) { L.light(S, -8, 5.2, z, LIGHTING.fillColor, 3.0, 8, z === -494 ? 2 : 0, 'tubeX', 0.2); L.light(S, 8, 5.2, z, LIGHTING.fillColor, 3.0, 8, 0, 'tubeX', 0.2); }
    // RECEPTION (just inside the door): a long desk off to the right, waiting chairs on the left, a dead plant
    L.solid(S, 4, 0, -480.5, 9.5, 1.05, -479.2, MAT.wood); L.geom(S, 4, 1.05, -480.6, 9.5, 1.12, -479.1, MAT.paint);
    L.geom(S, 6, 1.12, -480.2, 6.7, 1.6, -479.9, MAT.screen); L.geom(S, 6.1, 1.12, -480.5, 6.6, 1.15, -479.6, MAT.steel);
    for (let i = 0; i < 4; i++) { const x = -9 + i * 1.3; L.solid(S, x - 0.5, 0, -478.5, x + 0.5, 0.45, -477.6, MAT.clothTeal); L.geom(S, x - 0.5, 0.45, -477.7, x + 0.5, 1.1, -477.5, MAT.clothTeal); }
    // THE CUBICLE FARM: two blocks of cubicles either side of the aisle, low partitions you can crouch behind
    const cube = (x0, z0, side) => {
      const x1 = x0 + 4.2 * side, xa = Math.min(x0, x1), xb = Math.max(x0, x1);
      L.solid(S, xa, 0, z0 - 0.08, xb, 1.3, z0 + 0.08, MAT.vest);                    // back partition
      L.solid(S, side > 0 ? xb - 0.16 : xa, 0, z0 - 3.4, side > 0 ? xb : xa + 0.16, 1.3, z0, MAT.vest);   // side partition (wall side)
      L.geom(S, xa, 1.3, z0 - 0.1, xb, 1.36, z0 + 0.1, MAT.steel);
      const dx = (xa + xb) / 2;
      L.solid(S, dx - 1.2, 0, z0 - 0.9, dx + 1.2, 0.76, z0 - 0.15, MAT.wood);          // desk
      L.geom(S, dx - 0.3, 0.76, z0 - 0.6, dx + 0.3, 1.2, z0 - 0.25, MAT.porcelain);   // computer
      L.geom(S, dx - 0.24, 0.82, z0 - 0.62, dx + 0.24, 1.15, z0 - 0.6, MAT.screen);
      L.geom(S, dx + 0.5, 0.76, z0 - 0.5, dx + 0.9, 0.8, z0 - 0.25, MAT.canvas);      // papers
      L.solid(S, dx - 0.3, 0, z0 - 1.7, dx + 0.3, 0.5, z0 - 1.1, MAT.rubber);          // chair
      L.geom(S, dx - 0.3, 0.5, z0 - 1.75, dx + 0.3, 1.05, z0 - 1.65, MAT.rubber);
    };
    for (const z of [-485, -492, -499]) { cube(-2.2, z, -1); cube(-7.6, z, -1); cube(2.2, z, 1); cube(7.6, z, 1); }
    // filing cabinets, a printer and water coolers against the side walls
    for (const z of [-484, -491, -498]) for (const x of [-15.55, 15.55]) L.solid(S, x - 0.4, 0, z - 0.3, x + 0.4, 1.3, z + 0.3, MAT.steel);
    L.solid(S, 14.6, 0, -505.2, 15.8, 1.0, -504.2, MAT.porcelain);
    for (const [x, z] of [[-15.2, -480], [15.2, -480]]) { L.solid(S, x - 0.25, 0, z - 0.25, x + 0.25, 1.1, z + 0.25, MAT.steel); L.builders[S].cylinder(x, z, 1.1, 1.5, 0.16, 10, MAT.screen); }
    for (const [x, z] of [[-3.2, -482.5], [3.2, -482.5], [-12, -503.5]]) { L.builders[S].cylinder(x, z, 0, 0.5, 0.25, 10, MAT.paint); L.geom(S, x - 0.4, 0.5, z - 0.05, x + 0.4, 1.4, z + 0.05, MAT.handTeal); L.geom(S, x - 0.05, 0.5, z - 0.4, x + 0.05, 1.4, z + 0.4, MAT.handTeal); }
    // HARLAN'S OFFICE: a glass wall across the floor with a door gap, bookcases, a rug, his huge desk, a CRT wall
    L.solid(S, -16, 0, -506.2, -1.1, 3.2, -506.0, MAT.screen); L.solid(S, 1.1, 0, -506.2, 16, 3.2, -506.0, MAT.screen);
    for (let x = -15; x <= 15; x += 2) if (Math.abs(x) > 1.2) L.geom(S, x - 0.04, 0, -506.25, x + 0.04, 3.2, -505.95, MAT.steel);
    L.geom(S, -16, 3.2, -506.25, 16, 3.35, -505.95, MAT.steel);
    for (const x of [-1.15, 1.15]) L.geom(S, x - 0.08, 0, -506.3, x + 0.08, 3.2, -505.9, MAT.steel);
    L.geom(S, -5, 0, -514, 5, 0.025, -508, MAT.lining);                                      // the rug
    L.solid(S, -4, 0, -513.5, 4, 0.85, -511.8, MAT.wood); L.geom(S, -4.1, 0.85, -513.6, 4.1, 0.92, -511.7, MAT.clothWine);
    L.solid(S, -0.6, 0, -515.0, 0.6, 1.3, -514.2, MAT.clothWine);                           // his chair
    for (let i = 0; i < 9; i++) { const x = -2.75 + (i % 3) * 1.1, y = 1.2 + Math.floor(i / 3) * 0.95; L.geom(S, x, y, -515.9, x + 0.95, y + 0.8, -515.4, MAT.screen); }
    for (let x = -15; x <= 15; x += 2.2) if (Math.abs(x) > 3.6) L.solid(S, x - 0.4, 0, -515.7, x + 0.4, 1.4, -515.0, MAT.steel);   // steel lockers
    for (const x of [-15.6, 15.6]) for (const z of [-508, -511.5]) { L.solid(S, x - 0.35, 0, z - 1.4, x + 0.35, 2.6, z + 1.4, MAT.wood); for (let k = 0; k < 4; k++) L.geom(S, x - 0.3, 0.4 + k * 0.55, z - 1.3, x + 0.3, 0.7 + k * 0.55, z + 1.3, k % 2 ? MAT.clothWine : MAT.clothTeal); }
    L.light(S, 0, 3.0, -510, LIGHTING.hazardColor, 2.4, 7, 1, 'bulb', 0.4);
    // Harlan keeps the executive key in a desk drawer on its own lock circuit: node on the west wall, round the
    // relay in the aisle, through the office door, into the DESK LOCK on the lockers behind the desk
    L.powerSource(S, -15.85, 1.5, -495.5, 1, 0);
    const er = L.peg(S, 0, -496, true, 'RELAY');
    L.receptacle(S, 7.0, 1.1, -514.95, 0, 1, true, [er.id], 'E_DESK', 'DESK LOCK');
    // the Suits pace the aisles and the office
    this.suits = [[0, -481.5, 1.2], [-9, -488.6, -0.8], [9, -488.6, 2.4], [-9, -495.6, 0.6], [9, -502.6, 1.9], [5.5, -509, 0]].map(([x, z, ph]) => ({ pos: V3.create(x, 0, z), yaw: 0, ph, fire: 0, flash: 0 }));
  },

  // ---------- 14 SALVAGE YARDS ----------
  buildSalvage(L) {
    const S = 16;
    // scrap heaps: piles of wrecked crates and car shells
    for (const [x, z, w, h] of [[-11, -522, 3.5, 2.6], [10, -524, 4, 3.4], [-12, -531, 2.5, 1.8], [12, -532, 3, 2.2], [-10, -553, 4, 3], [9, -556, 3.5, 2.5], [-3, -560, 2, 1.6]]) {
      L.solid(S, x - w, 0, z - w * 0.7, x + w, h, z + w * 0.7, MAT.rustIron, SURFACE.METAL);
      L.geom(S, x - w * 0.6, h, z - w * 0.4, x + w * 0.5, h + 0.9, z + w * 0.3, MAT.steel);
    }
    // the chasm across the whole yard (z -537..-546): no floor, a long drop
    L.navBlocks.push([-16, -546, 16, -537]);
    this.chasm = { z0: -546, z1: -537 };
    // gantry over the chasm with magnet plates, landing ledge
    L.solid(S, -16, 7, -536.6, 16, 7.4, -536.2, MAT.steel, SURFACE.METAL);
    for (const x of [-15.6, 15.6]) L.geom(S, x - 0.2, 0, -536.6, x + 0.2, 7, -536.2, MAT.steel);
    // the gantry magnets are dead until you power them from the node across the scrap heaps
    L.powerSource(S, 15.85, 1.5, -526, -1, 0);
    const rs = L.peg(S, 2, -530.5, true, 'RELAY');
    L.receptacle(S, -15.75, 1.6, -531.5, 1, 0, true, [rs.id], 'S_MAGCAGE', 'GANTRY MAGNETS');
    this.plate(S, 0, 4.2, -536.75, [0, 0, -548.5]);
    this.plate(S, -6, 4.2, -536.75, [-6, 0, -548.5]);
    // crane and the scrap barricade in front of the exit
    L.builders[S].cylinder(13, -561, 0, 12, 0.5, 12, MAT.paint);
    L.solid(S, 9, 12, -562, 14, 12.6, -560, MAT.paint);
    this.barricade = L.solid(S, -2.4, 0, -565.6, 2.4, 3.4, -564.6, MAT.rustIron, SURFACE.METAL);
    L.lever(S, 12.4, 1.5, -558.9, 0, 1, 'S_CRANE');
    L.crate(S, -6.0, -528.0, 0.9, 1);   // the ANCHOR hand lies on this scrap crate
    for (let z = -520; z >= -562; z -= 10) { L.light(S, -12, 10, z, LIGHTING.hazardColor, 4, 16, 0, 'cage', 0.5); L.light(S, 12, 10, z, LIGHTING.fillColor, 4, 16, z === -540 ? 3 : 0, 'cage', 0.5); }
    this.scraps = [];
    for (let i = 0; i < 14; i++) this.scraps.push({ pos: V3.create(-12 + (i % 7) * 4, 0, i < 7 ? -526 - (i % 3) * 3 : -551 - (i % 3) * 4), yaw: 0, state: 'ROAM', t: gameRng() * 3, dead: false, flee: 0 });
  },

  // ---------- 15 THE HEART ----------
  buildHeart(L) {
    const S = 17, cz = -589;
    // the reactor in the middle: a cradle ring and a glowing rose core
    L.solid(S, -2.2, 0, cz - 2.2, 2.2, 1.2, cz + 2.2, MAT.steel, SURFACE.METAL);
    L.navBlocks.push([-2.4, cz - 2.4, 2.4, cz + 2.4]);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; L.builders[S].cylinder(Math.cos(a) * 3, cz + Math.sin(a) * 3, 0, 14, 0.25, 10, MAT.copper); }
    this.heartLight = L.light(S, 0, 4, cz, A3_COL.core, 10, 22, 2, 'none', 0.9);
    // three reactor clamps on pillars, four vents, cover pillars, a catwalk ring
    const clamps = [[-11, -578], [11, -582], [0, -605]];
    clamps.forEach(([x, z], i) => { L.solid(S, x - 0.8, 0, z - 0.8, x + 0.8, 3.2, z + 0.8, MAT.steel, SURFACE.METAL); L.lever(S, x, 1.6, z + (i === 2 ? 0.82 : 0), i === 2 ? 0 : (x < 0 ? 1 : -1), i === 2 ? 1 : 0, 'H_CLAMP'); });
    for (const [x, z] of [[-8, -596], [8, -598], [-6, -572], [6, -571]]) L.solid(S, x - 0.6, 0, z - 0.6, x + 0.6, 6, z + 0.6, MAT.concrete);
    // four thick rubber mats on the floor beside the cover pillars: the only safe ground when the reactor surges
    this.heartMats = [[-8, -593.6], [8, -595.6], [-6, -574.6], [6, -573.6]];
    for (const [x, z] of this.heartMats) { L.geom(S, x - 0.85, 0, z - 0.85, x + 0.85, 0.05, z + 0.85, MAT.rubber); L.geom(S, x - 0.88, 0, z - 0.88, x + 0.88, 0.02, z + 0.88, MAT.hazard); }
    this.heartVents = [L.vents.length, L.vents.length + 1, L.vents.length + 2, L.vents.length + 3];
    L.vent(S, -15.8, 1.2, -585, 1, 0); L.vent(S, 15.8, 1.2, -592, -1, 0); L.vent(S, -15.8, 1.2, -600, 1, 0); L.vent(S, 15.8, 1.2, -575, -1, 0);
    for (const [x, z] of [[-12, -570], [12, -570], [-12, -606], [12, -606]]) L.emergency(S, x, 8, z);
    for (let k = 0; k < 4; k++) L.light(S, Math.cos(k * 1.57) * 9, 14, cz + Math.sin(k * 1.57) * 9, A3_COL.core, 4, 16, 1, 'cage', 0.5);
  },
  // ---------- 16 THE FREIGHT LIFT (escape) ----------
  buildLift(L) {
    const S = 18;
    L.geom(S, -3.9, 0, -623.9, 3.9, 0.12, -612.2, MAT.grating);
    for (let x = -3.6; x <= 3.6; x += 1.2) L.geom(S, x - 0.04, 0, -623.8, x + 0.04, 6, -623.7, MAT.steel);
    L.light(S, 0, 5.4, -618, LIGHTING.hazardColor, 4, 9, 2, 'cage', 0.4);
    L.trigger(-3.5, -623, 3.5, -615, 'A3_LIFT');
  },

  // ---------------------------------------------------------------- state
  reset() {
    this.betrayal = -1; this.grab = 0; this.leeches = 0; this.leechT = 0; this.drain = 0; this.water = 0.55;
    this.gas.length = 0; this.flares.length = 0; this.ending = null; this.escape = null;
    if (Game.scene && Game.scene.atmos) { Game.scene.atmos = null; Game.scene.fogDensity = LIGHTING.fogDensity; }
    this.heart = { clamps: 0, mode: 'WAIT', t: 0, hits: [false, false], hp: 6, loveyHit: false }; this.gibs = null; this.crawlers = null;
    if (this.seraph) { this.seraph.hold = 0; this.seraph.dive = 0; this.seraph.see = 0; }
    // the Epxirtype snatches Posie as it escapes the Core Vault; she is his until you free her in A BETTER PLACE
    this.posieTaken = Game.stage === 10; this.den = null; this.denDone = false; this.posieCallT = 18; this.posieCall = 0; this.scene = null;
    this.swarm = 0; this.biteT = 0; this.posie = null; this.posieDone = false; this.posieSaid = false; this.morselRebel = false; for (const c of this.cherubs) { c.down = 0; if (c.perch) V3.copy(c.pos, c.perch); else c.pos[1] = 10.2; c.dead = false; }
    if (this.seraph) { this.seraph.weak = false; this.seraph.broken = false; if (this.seraph.light) this.seraph.light.base = 9; }
    for (const c of this.choirs) { V3.copy(c.pos, c.home); c.stun = 0; c.lunge = 0; }
    for (const p of this.puffers) { V3.copy(p.pos, p.home); p.burst = 0; }
    for (const a of this.anglers) { a.rise = 0; a.snap = 0; a.stun = 0; }
    for (const o of this.outimals) { V3.copy(o.pos, o.home); o.held = 0; }
    this.trains.forEach((t, i) => { t.x = -40 * t.dir; t.speed = 0; t.wait = 5 + i * 4; t.alerted = false; t.horn = false; });
    for (const s of this.suits) { s.fire = 0; s.flash = 0; }
    for (const s of this.scraps) { s.dead = false; s.state = 'ROAM'; s.flee = 0; }
    if (this.barricade) this.barricade.enabled = true;
  },
  restore() {
    this.reset();
    const st = Game.stage;
    const a = DeepWorks.leverBy('T_DRAIN_A'), b = DeepWorks.leverBy('T_DRAIN_B');
    if ((a && a.pulled && b && b.pulled) || st > 11) { this.drain = 1; this.water = -0.3; }
    if (this.powered('A_SPRINGCAGE') && this.seraph) this.seraph.weak = true;
    const cr = DeepWorks.leverBy('S_CRANE'); if ((cr && cr.pulled) || st > 14) { this.barricade.enabled = false; }
    if (st === 15) this.startHeart();
    if (st === 16) { this.heart.mode = 'DONE'; this.startEscape(); }
  },
  objective(st) { return A3_OBJECTIVES[st - 10] || ''; },
  pose(st) { return A3_POSES[st - 10]; },
  // stage change: objective, checkpoint, the right companions
  setStage(st) {
    Game.stage = st; UI.setObjective(this.objective(st));
    Game.saveCheckpoint(st);
  },

  // ---------------------------------------------------------------- betrayal (Core Vault end)
  // Harlan opens the cradle. The camera rushes up to his face on the nearest vault screen while he thanks you;
  // a heavy switch thunks and he lets it out. CUT to the cradle: the Epxirtype cracks free, drops, and scuttles
  // for the far door - snatching Posie off Lovey's shoulder on the way past. CUT back to Harlan, smiling.
  betray() {
    this.betrayal = 0; this.scene = 'betray'; this.posieTaken = false;
    Dialogue.clear();
    const S = this.vaultScreen();
    this.harlanShot = S;
    Cine.rush(S.eye, S.look, 0.7); Cine.shake = 0.4;
    sfx('tapeGlitch'); sfx('usherGlitch');
    Dialogue.say('USHER', '(every screen in the vault flickers on at once) Thank you. You did exactly what I needed.');
    Dialogue.say('USHER', 'Containment was never the plan. A cradle is only a cage until someone opens it.');
    Dialogue.say('USHER', '(he reaches for something just off the screen) Release.');
  },
  // the vault screen nearest you, and where the camera sits to look Harlan in the eye
  vaultScreen() {
    const e = Player.eyePos;
    let best = null, bd = 1e9;
    for (const [x, y, z, yaw] of [[-15.75, 6.2, -311, -Math.PI / 2], [15.75, 6.2, -311, Math.PI / 2], [0, 4.6, -292.35, 0]]) {
      const d = Math.hypot(x - e[0], z - e[2]); if (d < bd) { bd = d; best = [x, y, z, yaw]; }
    }
    const [x, y, z, yaw] = best, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    return { eye: V3.create(x + fx * 3.3, y - 0.15, z + fz * 3.3), look: V3.create(x, y, z) };
  },
  // ---------------------------------------------------------------- actions
  action(id) {
    switch (id) {
      case 'A_ORGAN':
        Doors.setOpen('D11', true); sfx('power', Player.body.pos); if (Game.stage < 11) this.setStage(11);
        if (this.seraph && !this.seraph.broken) this.breakSeraph();
        Dialogue.say('MARIGOLD', 'The organ is breathing again - listen to it shake the rafters. Down into the toybox.');
        return true;
      case 'T_DRAIN_A': case 'T_DRAIN_B': {
        const a = DeepWorks.leverBy('T_DRAIN_A'), b = DeepWorks.leverBy('T_DRAIN_B');
        sfx('steamBurst', Player.body.pos);
        if (a.pulled && b.pulled && this.drain === 0) {
          this.drain = 0.001; sfx('grind', Player.body.pos);
          Dialogue.say('THIMBLE', 'Listen to that gurgle! The water is going down!');
        } else Dialogue.say('MARIGOLD', a.pulled ? 'One valve open. The other one is boxed in on the far wall - that panel looks rotten enough to blast.' : 'One valve open. Find the other one.');
        return true;
      }
      case 'G_SIGNAL':
        this.signalT = 25; sfx('lever', Player.body.pos); sfx('ventClick', Player.body.pos);
        for (const T of this.trains) if (T.speed === 0) T.wait = Math.max(T.wait, 25);
        Dialogue.say('THIMBLE', 'Both signals at red! The Conductors have to wait - but not for long. Move!');
        return true;
      case 'E_DESK':
        sfx('power', Player.body.pos); sfx('doorStart', Player.body.pos);
        Dialogue.say('MARIGOLD', 'That was his desk drawer. Harlan always did keep the important things under lock and current.');
        return true;
      case 'G_GATE':
        Doors.setOpen('D13', true); this.setStage(13);
        Dialogue.say('MARIGOLD', 'Through! Quickly, before the next train comes.');
        return true;
      case 'S_CRANE':
        sfx('piston', Player.body.pos); this.barricade.enabled = false; this.craneT = 0.001;
        Doors.setOpen('D15', true); this.setStage(15);
        this.startHeart();
        return true;
      case 'A_SPRINGCAGE':
        // the circuit lights the spring pad, lifts the bars over the exit and opens the door - and the surge
        // runs up into the Seraph's lamp: it is sparking now, and one good hit will smash it
        sfx('power', Player.body.pos); sfx('doorStart', Player.body.pos);
        Doors.setOpen('D11', true); if (Game.stage < 11) this.setStage(11);
        if (this.seraph) this.seraph.weak = true;
        Dialogue.say('THIMBLE', 'The bars are up and the door is open! And look - the surge went right up into its lamp!');
        Dialogue.say('MARIGOLD', 'Its light is sparking. One good hit with a hand and it is blind for good.');
        return true;
      case 'S_MAGCAGE':
        sfx('power', Player.body.pos);
        Dialogue.say('MARIGOLD', 'The gantry magnets are live. Lock on and let them pull you over.');
        return true;
      case 'H_CLAMP': this.clampOut(); return true;
      case 'A3_LIFT': if (this.escape && !this.ending) this.startEnding(); return true;
    }
    return false;
  },

  // ---------------------------------------------------------------- hands
  powered(action) { const r = Level.receptacles.find(q => q.action === action); return !!(r && r.powered); },
  handIs(id) { return HAND_TYPES[Gear.cur] && HAND_TYPES[Gear.cur].id === id; },
  // called from the GrabPack when a hand hits something; true = handled (the hand comes straight back)
  handImpact(h, kind) {
    if (h.side !== 1) return false;
    if ((kind === 'spring' || kind === 'magnet') && !this.powered(kind === 'spring' ? 'A_SPRINGCAGE' : 'S_MAGCAGE')) {
      sfx('deny', h.pos); h.state = HAND.RETRACTING; h.retractT = 0;
      GrabPack.showHint(kind === 'spring' ? 'SPRING PAD - no power. Run the pad circuit past the pews first' : 'MAGNET PLATE - dead. Power the gantry magnets first');
      return true;
    }
    if (this.handIs('SPRING') && kind === 'spring' && h.latchRef) { this.launch(h.latchRef.to); h.state = HAND.RETRACTING; h.retractT = 0; return true; }
    if (this.handIs('MAGNET') && kind === 'magnet' && h.latchRef) {
      Player.zip = { from: V3.clone ? V3.create(Player.body.pos[0], Player.body.pos[1], Player.body.pos[2]) : null, mid: V3.create(h.latchRef.pos[0], h.latchRef.pos[1] - 1.7, h.latchRef.pos[2] + 0.4), to: h.latchRef.to, t: 0, dur: 1.3 };
      Player.zip.from = V3.create(Player.body.pos[0], Player.body.pos[1], Player.body.pos[2]);
      sfx('tether', h.pos); h.state = HAND.RETRACTING; h.retractT = 0;
      GrabPack.showHint('MAGNET LOCK - zipping across');
      return true;
    }
    if (this.handIs('FLARE')) { this.flareAt(h.pos); h.state = HAND.RETRACTING; h.retractT = 0; return true; }
    return false;
  },
  // your friends fight back: Morsel blasts cherubs with his needle staff, Lovey swats them, and Posie asks to be
  // put down, hops off Lovey's shoulder and smashes them herself - then Lovey scoops her back up
  alliesFight(dt, live) {
    const floor = live.filter(c => c.pos[1] < Player.body.pos[1] + 2.5 && this.swarm > 0 && !(c.down > 0));
    const nearest = (p, r) => { let best = null, bd = r; for (const c of floor) { const d = Math.hypot(c.pos[0] - p[0], c.pos[2] - p[2]); if (d < bd) { bd = d; best = c; } } return best; };
    // Morsel
    const P = Cast.plush;
    this.morselCd = Math.max(0, (this.morselCd || 0) - dt);
    if (P.mode === 'FOLLOW' && P.sector === 12 && this.morselCd <= 0) {
      const c = nearest(P.pos, 6);
      if (c) {
        this.morselCd = 2.6; Companion.plasmaBurst(c.pos); this.breakCherub(c);
        if (!this.morselRebel) { this.morselRebel = true; Dialogue.say('THIMBLE', 'Finally! FINALLY I can rebel! Back to the rafters with you!'); }
      }
    }
    // Lovey
    if (Lovey.active && !(Lovey.hurtT > 0) && Lovey.mode === 'FOLLOW' && Lovey.cool <= 0 && Lovey.sector === 12) {
      const c = nearest(Lovey.pos, 9);
      if (c) { Lovey.mode = 'CHARGE'; Lovey.target = { kind: 'a3cherub', c, pos: c.pos }; sfx('cherubFlee', Lovey.pos); }
    }
    // Posie (her walking and fighting runs in updatePosie, every frame, wherever you are)
    this.posieTargets = floor;
  },
  // Posie on foot: as you enter the Choir she asks Lovey to put her down; she walks with you through the chapel,
  // smashes any cherub that comes down, and when you head on (or after a long while) Lovey lifts her back up
  updatePosie(dt) {
    const D = Cast.doll, Q = this.posie, b = Player.body.pos;
    if (!Q) {
      if (Lovey.active && !this.posieDone && !this.posieTaken && !this.denDone && Streaming.current === 12 && Game.stage === 10 && this.betrayal < 0 && b[2] < -334) {
        this.posie = { mode: 'ASK', t: 0, from: V3.create(), to: V3.create() };
        Dialogue.say('MARIGOLD', 'Lovey, put me down. Please - I can walk this one. I want to help.');
        Dialogue.say('THIMBLE', 'Easy, Posie! Those rafter dolls scream at anything that moves.');
        Dialogue.say('MARIGOLD', 'Then they will have to scream at me.');
      }
      return;
    }
    Q.t += dt;
    D.sector = Level.sectorAt(D.pos[0], D.pos[2]);
    if (Q.mode === 'ASK') { if (Q.t > 1.2) { Q.mode = 'HOP'; Q.t = 0; Lovey.seat(Q.from); V3.set(Q.to, Lovey.pos[0] + Math.cos(Lovey.yaw) * 0.9, Lovey.pos[1], Lovey.pos[2] - Math.sin(Lovey.yaw) * 0.9); sfx('footstep', Q.from); } return; }
    if (Q.mode === 'HOP' || Q.mode === 'LIFT') {
      const k = Math.min(1, Q.t / (Q.mode === 'HOP' ? 0.55 : 0.75));
      if (Q.mode === 'LIFT') Lovey.seat(Q.to);
      V3.lerp(D.pos, Q.from, Q.to, k); D.pos[1] += Math.sin(k * Math.PI) * 0.7;
      if (k >= 1) {
        if (Q.mode === 'HOP') { Q.mode = 'DOWN'; Q.t = 0; D.vy = 0; sfx('land', D.pos); }
        else { this.posie = null; this.posieDone = true; }
      }
      return;
    }
    if (Q.mode === 'DOWN') {
      // leaving the chapel (or the level being won): back up onto Lovey's shoulder
      if (Streaming.current !== 12 || Game.stage >= 11 && b[2] < -376) { Q.mode = 'RETURN'; Q.t = 0; return; }
      const T = this.posieTargets || [];
      let c = null, bd = 12; for (const k of T) { const d = Math.hypot(k.pos[0] - D.pos[0], k.pos[2] - D.pos[2]); if (d < bd && !k.dead) { bd = d; c = k; } }
      if (c) {
        const dx = c.pos[0] - D.pos[0], dz = c.pos[2] - D.pos[2], d = Math.hypot(dx, dz) || 1;
        D.yaw = Math.atan2(-dx, -dz);
        if (d > 0.6) CharPhys.move(D, D.pos, dx / d * 4.2 * dt, dz / d * 4.2 * dt, 0.22, dt);
        else { this.breakCherub(c); sfx('handHit', c.pos, SURFACE.WOOD); if (!this.posieSaid) { this.posieSaid = true; Dialogue.say('MARIGOLD', 'They had this coming! Every last one of them!'); } }
      } else {
        // walk with you, a couple of steps behind
        const tp = Companion.trailPoint(2.2, this.tmp3), dx = tp[0] - D.pos[0], dz = tp[2] - D.pos[2], d = Math.hypot(dx, dz);
        const dp = Math.hypot(b[0] - D.pos[0], b[2] - D.pos[2]);
        if (dp > 18) { V3.copy(D.pos, tp); D.vy = 0; }
        else if (d > 0.4 && dp > 1.6) { CharPhys.move(D, D.pos, dx / d * Math.min(4, d * 2) * dt, dz / d * Math.min(4, d * 2) * dt, 0.22, dt); D.yaw = Math.atan2(-dx, -dz); }
        else { CharPhys.move(D, D.pos, 0, 0, 0.22, dt); D.yaw = Math.atan2(-(b[0] - D.pos[0]), -(b[2] - D.pos[2])); }
      }
      CharPhys.shove(D, D.pos, 0.22, dt);
      return;
    }
    if (Q.mode === 'RETURN') {
      const dx = Lovey.pos[0] - D.pos[0], dz = Lovey.pos[2] - D.pos[2], d = Math.hypot(dx, dz) || 1;
      D.yaw = Math.atan2(-dx, -dz);
      if (d > 1.1 && Q.t < 6) CharPhys.move(D, D.pos, dx / d * 3.6 * dt, dz / d * 3.6 * dt, 0.22, dt);
      else { Q.mode = 'LIFT'; Q.t = 0; V3.copy(Q.from, D.pos); Dialogue.say('MARIGOLD', 'Alright, alright - up I go. Thank you, Lovey.'); }
    }
  },
  posieDown() { return !!this.posie && this.posie.mode !== 'ASK'; },
  breakSeraph() {
    const S = this.seraph; if (!S || S.broken) return;
    S.broken = true; S.see = 0; S.hold = 0; this.swarm = 0;
    if (S.light) S.light.base = 0;
    V3.set(this.tmp, S.pos[0], S.pos[1] - 0.6, S.pos[2]);
    sfx('shatter', this.tmp); sfx('seraphShriek', this.tmp); Particles.burst(this.tmp, 50, 'spark'); Particles.burst(this.tmp, 20, 'debris');
    Player.addTrauma(0.4);
    Dialogue.say('THIMBLE', 'HA! Its light is out! It can\'t see a thing now!');
  },
  // a cherub smashed to pieces (by your hand, Lovey, Morsel or Posie): it stays broken
  breakCherub(c, at) {
    c.dead = true; c.down = 0;
    V3.copy(this.tmp3, at || c.pos);
    sfx('shatter', c.pos); sfx('cherubFlee', c.pos); Particles.burst(c.pos, c.baby ? 14 : 24, 'debris');
    if (c.baby) Particles.burst(c.pos, 8, 'ember');   // poppy petals
  },
  launch(to) {
    const b = Player.body, T = 1.15, ga = FEEL.gravity * 1.3;
    const dx = to[0] - b.pos[0], dy = to[1] - b.pos[1], dz = to[2] - b.pos[2];
    b.vel[0] = dx / T; b.vel[2] = dz / T; b.vel[1] = (dy + 0.5 * ga * T * T) / T; b.grounded = false;
    Player.launchT = T; sfx('blast', b.pos); Player.addTrauma(0.3);
    Particles.burst(b.pos, 12, 'steam');
  },
  flareAt(pos) {
    this.flares.push({ pos: V3.create(pos[0], pos[1], pos[2]), t: 7 });
    sfx('lanternBurst', pos); Particles.burst(pos, 26, 'ember');
    Lights.pulse(pos, 1.0, 0.45, 0.15, 7, 6, 7, 2);
    // small creatures scatter from the fire
    for (const s of this.scraps) if (!s.dead && V3.dist(s.pos, pos) < 9) { s.state = 'FLEE'; s.flee = 6; }
    if (V3.dist(Player.body.pos, pos) < 12) this.leeches = 0;
    for (const o of this.outimals) if (V3.dist(o.pos, pos) < 8) o.held = 6;
    for (const a of this.anglers) if (V3.dist(a.pos, pos) < 8) a.stun = 6;
    for (const c of this.choirs) if (V3.dist(c.pos, pos) < 6) c.stun = 6;
    // the Epxirtype hates fire too: caught near the flames it recoils
    if (Monster.active && Monster.visible && V3.dist(Monster.pos, pos) < 3) { Monster.stunTimer = Math.max(Monster.stunTimer, 1.5); Monster.flinchAmt = 1; }
  },
  // creature hits along a flying hand's path
  handHit(h, o, d, len) {
    const test = (c, r) => { const px = c[0] - o[0], py = c[1] - o[1], pz = c[2] - o[2]; const t = clamp(px * d[0] + py * d[1] + pz * d[2], 0, len); const qx = px - d[0] * t, qy = py - d[1] * t, qz = pz - d[2] * t; return qx * qx + qy * qy + qz * qz < r * r; };
    const st = Streaming.current;
    if (st === 12 && this.seraph && this.seraph.weak && !this.seraph.broken) { V3.set(this.tmp, this.seraph.pos[0], this.seraph.pos[1] - 0.6, this.seraph.pos[2]); if (test(this.tmp, 1.6)) { this.breakSeraph(); V3.copy(h.pos, this.tmp); return true; } }
    if (st === 12) for (const c of this.cherubs) { if (c.dead || c.pos[1] > 3 + Player.body.pos[1]) continue; if (test(c.pos, c.baby ? 0.4 : 0.55)) { this.breakCherub(c, h.pos); V3.copy(h.pos, c.pos); return true; } }
    if (st === 12) for (const c of this.choirs) { V3.set(this.tmp, c.pos[0], 0.6, c.pos[2]); if (test(this.tmp, 0.9)) { c.stun = 5; this.grab = 0; sfx('shatter', this.tmp); V3.copy(h.pos, this.tmp); return true; } }
    if (st === 13) {
      for (const p of this.puffers) if (p.burst <= 0) { if (test(p.pos, 0.55)) { this.pop(p); V3.copy(h.pos, p.pos); return true; } }
      for (const a of this.anglers) { V3.set(this.tmp, a.pos[0], 0.6 + a.rise * 1.6, a.pos[2]); if (a.rise > 0.2 && test(this.tmp, 0.6)) { a.stun = 5; a.rise = 0; sfx('handHitFlesh', this.tmp); V3.copy(h.pos, this.tmp); return true; } }
      if (this.leeches > 0) { this.leeches--; sfx('cherubFlee', Player.body.pos); }
    }
    if (st === 16) for (const s of this.scraps) { if (s.dead) continue; V3.set(this.tmp, s.pos[0], 0.4, s.pos[2]); if (test(this.tmp, 0.8)) {
      // the hit smashes it, and the shock knocks over any others right beside it
      for (const o of this.scraps) if (!o.dead && o !== s && Math.hypot(o.pos[0] - s.pos[0], o.pos[2] - s.pos[2]) < 1.3) { o.dead = true; V3.set(this.tmp2, o.pos[0], 0.4, o.pos[2]); Particles.burst(this.tmp2, 12, 'debris'); } s.dead = true; Particles.burst(this.tmp, 18, 'debris'); sfx('shatter', this.tmp); V3.copy(h.pos, this.tmp); return true; } }
    return false;
  },
  pop(p) {
    p.burst = 1;
    this.gas.push({ pos: V3.create(p.pos[0], 1.2, p.pos[2]), t: 7 });
    sfx('steamBurst', p.pos); Particles.burst(p.pos, 30, 'steam');
    Lights.pulse(p.pos, 0.8, 0.25, 0.45, 5, 4, 1.2, 0);
  },

  // ---------------------------------------------------------------- update
  update(dt) {
    if (!this.built) return;
    if (this.betrayal >= 0) this.updateBetrayal(dt);
    if (this.ending) { this.updateEnding(dt); return; }
    for (let i = this.flares.length - 1; i >= 0; i--) { const f = this.flares[i]; f.t -= dt; if (gameRng() < dt * 12) Particles.burst(f.pos, 2, 'ember'); if (f.t <= 0) this.flares.splice(i, 1); }
    if (!Game.isGameplay()) return;
    const sec = Streaming.current;
    if (this.den) this.updateDen(dt); else if (sec === 12) this.updateDenWatch(dt);
    if (sec === 12 && !this.den) this.updateCelestial(dt);
    if (Lovey.active && !this.posieTaken && !this.den) this.updatePosie(dt);
    if (sec === 13 || this.drain > 0) this.updateToybox(dt, sec === 13);
    if (sec === 14) this.updateGhost(dt);
    if (sec === 15) this.updateSuite(dt);
    if (sec === 16) this.updateSalvage(dt);
    if (sec === 17 || sec === 18) this.updateHeart(dt);
    if (this.escape) this.updateEscape(dt);
    // stage advances by walking into the next wing
    const st = Game.stage;
    if (st === 11 && sec === 14 && Player.body.pos[2] < -430) this.setStage(12);
    if (st === 13 && sec === 16 && Player.body.pos[2] < -518) this.setStage(14);

  },
  kill(reason) { DeepWorks.kill(reason); },
  playerMoving() { return Math.hypot(Player.body.vel[0], Player.body.vel[2]) > 0.6; },

  updateBetrayal(dt) {
    const b0 = this.betrayal; this.betrayal += dt;
    const M = Monster, b = this.betrayal, at = t => b0 < t && b >= t;
    // 0 - 6.2: on Harlan's face; at 5.0 the switch thunks and the cradle starts to crack
    if (at(5.0)) { sfx('lever', Player.body.pos); sfx('power', Player.body.pos); Audio.boom(); Player.addTrauma(0.3); Cine.shake = 0.6; }
    if (b < 7.4) {
      // the cradle cracks open: sparks, shaking, the creature twitching free
      if (b > 5 && gameRng() < dt * 14) { V3.set(this.tmp, (gameRng() - 0.5) * 3, 1 + gameRng() * 3, -313 + (gameRng() - 0.5) * 2); Particles.burst(this.tmp, 6, 'spark'); }
      Player.addTrauma(dt * 0.25);
      M.visible = true; M.active = true; M.bossHold = true; M.airborne = true; M.pos[0] = 0; M.pos[2] = -313; M.yaw = Math.PI * 0.85;
      M.pos[1] = 1.3 + Math.sin(b * 9) * 0.05 * (b > 5 ? 2 : 1); M.lean = -0.3 + Math.sin(b * 13) * 0.05 * (b > 5 ? 3 : 1);
      // Lovey stands guard with Posie on her shoulder, between the cradle and the far door
      if (Lovey.active) { V3.set(Lovey.pos, 5.6, 0, -320.5); Lovey.yaw = Math.atan2(-(0 - 5.6), -(-313 + 320.5)); Lovey.sector = 10; Lovey.mode = 'FOLLOW'; Lovey.walk = 0; }
    }
    // 6.2: CUT to the cradle
    if (at(6.2)) {
      V3.set(this.tmp, -7.5, 2.5, -318.5);
      Cine.follow(this.tmp, () => { V3.set(this.tmp2, M.pos[0], 2.3, M.pos[2]); return this.tmp2; });
      sfx('overload', M.pos); Player.addTrauma(0.5);
    }
    if (b >= 7.4 && b < 12) {
      // it drops out of the cradle broken and glitching - flickering, pulsing red, jerking - and scuttles low,
      // first at Lovey (it rips Posie off her shoulder) and then for the far door
      if (at(7.4)) { Doors.setOpen('D10', true); Audio.boom(); sfx('bossDown', M.pos); Particles.burst(M.pos, 30, 'spark'); }
      M.airborne = false; M.pos[1] = 0; M.bossHold = false;
      const snatched = this.posieTaken, tx = snatched ? 13 : 5.2, tz = snatched ? -333 : -319.2;
      const dx = tx - M.pos[0], dz = tz - M.pos[2], d = Math.hypot(dx, dz) || 1, v = 7.5 * dt;
      if (d > 0.2) { M.pos[0] += dx / d * Math.min(v, d) + (gameRng() - 0.5) * 0.05; M.pos[2] += dz / d * Math.min(v, d) + (gameRng() - 0.5) * 0.05; }
      M.speed = 7; M.yaw = M.yaw + wrapAngle(Math.atan2(-dx, -dz) - M.yaw) * Math.min(1, dt * 8);
      M.lean = 0.7 + Math.sin(b * 23) * 0.1; M.bodyBob = -0.45; M.jaw = Math.abs(Math.sin(b * 17));
      M.visible = gameRng() > 0.12;
      if (gameRng() < dt * 8) { Lights.pulse(M.head, 1.0, 0.15, 0.2, 6, 4, 0.3, 0); sfx('tapeGlitch', M.pos); }
      if (!snatched && d < 1.4) {
        // the snatch: its claw closes round Posie's head and lifts her off Lovey's shoulder
        this.posieTaken = true; M.cardHold = true; sfx('handHit', M.pos); Player.addTrauma(0.4);
        if (Lovey.active) { Lovey.swingT = 0.6; Lovey.hurtT = 0.8; }
        Dialogue.clear();
        Dialogue.say('MARIGOLD', '(screaming as she is torn away) LOVEY! RICH - HELP ME!');
        Dialogue.say('SPOOLWRIGHT', '(glitching, scuttling low, her hanging from his fist) Broken... b-broken... but not FINISHED. And not ALONE.');
        Dialogue.say('SPOOLWRIGHT', 'There is gel in the wings above. And a better place for this one. Come and see it, little employee.');
      }
    }
    // 12: CUT back to Harlan's screen
    if (at(12)) {
      M.visible = false; M.active = false; M.boss = false; M.cardHold = false;
      if (!this.posieTaken) this.posieTaken = true;
      const S = this.harlanShot || this.vaultScreen();
      Cine.cut(S.eye, S.look); sfx('usherGlitch');
      Dialogue.say('USHER', 'Run along, then. He has the doll - think of her as an incentive. The wings upstairs have been waiting for visitors.');
    }
    if (b >= 12) M.visible = false;
    // 18.5: back to you
    if (at(18.5)) {
      Cine.release(0.8);
      Dialogue.say('THIMBLE', 'He took Posie! He TOOK her! Through the far door - after him, Bud, now!');
      if (Lovey.active) Lovey.patT = 1;
    }
    if (b >= 19.5) this.endBetrayal();
  },
  endBetrayal() {
    const M = Monster;
    M.visible = false; M.active = false; M.boss = false; M.cardHold = false; M.bossHold = false; M.airborne = false;
    this.betrayal = -1; this.scene = null; this.posieTaken = true;
    if (Cine.holding()) Cine.release(0.5);
    Doors.setOpen('D10', true);
    Game.invulnerable = false; Game.chaseActive = false;
    this.setStage(10);
    UI.setObjective(A3_OBJECTIVE_POSIE);
  },
  // the skip button during a scene: jump to its end state
  skipScene() {
    Dialogue.clear();
    if (this.scene === 'betray') this.endBetrayal();
    else if (this.scene === 'den') this.endDen();
  },

  // ---------------------------------------------------------------- A BETTER PLACE
  // the Epxirtype's old workshop up in the choir loft, made over into a nursery for the one toy he means to keep:
  // he stands in it holding Posie up by her head. A live line from the workshop lamp arcs into him - the shock
  // locks his whole arm, the claw springs open and he drops her by accident - and he flees off the loft.
  updateDenWatch(dt) {
    if (!this.posieTaken || this.denDone || this.den || Game.stage !== 10) return;
    const b = Player.body.pos;
    // Posie calling down from the loft while you work the chapel
    this.posieCallT -= dt;
    if (this.posieCallT <= 0 && !Dialogue.busy() && this.posieCall < POSIE_DEN_CALLS.length) { Dialogue.say('MARIGOLD', POSIE_DEN_CALLS[this.posieCall++]); this.posieCallT = 26; }
    // up in the loft and close to the workshop: the scene
    if (b[1] > 3.6 && b[0] > 10.2 && b[2] < -350.5 && b[2] > -372) this.beginDen();
  },
  beginDen() {
    const M = Monster, D = DEN;
    this.den = { t: 0 }; this.scene = 'den';
    Dialogue.clear();
    UI.showAreaTitle && UI.showAreaTitle('A BETTER PLACE');
    M.active = true; M.visible = true; M.boss = false; M.bossHold = true; M.airborne = false; M.cardHold = true;
    V3.set(M.pos, D.x, D.y, D.z); M.yaw = D.yaw; M.lean = 0.1; M.jaw = 0; M.stunTimer = 0;
    M.sector = 12;
    Game.invulnerable = true;
    // look past him from where you came up, then closer
    V3.set(this.tmp, Player.eyePos[0], Player.eyePos[1], Player.eyePos[2]);
    V3.set(this.tmp2, D.x, D.y + 2.4, D.z);
    Cine.rush(this.tmp, this.tmp2, 0.6);
    sfx('cherubFlee', M.pos); Audio.boom && Audio.boom();
    Dialogue.say('SPOOLWRIGHT', '(in Posie\'s own voice, sweet and small) Rich? Rich, is that you? ...(then his own) Welcome. Welcome to a better place.');
    Dialogue.say('SPOOLWRIGHT', 'No shifts. No whistles. No Harlan. No one ever leaves a better place. She will be the first to stay. Forever.');
    Dialogue.say('MARIGOLD', '(dangling from his fist, kicking) Rich - the lamp line! The live wire behind the lamp - USE IT!');
  },
  updateDen(dt) {
    const Q = this.den, M = Monster, D = DEN, t0 = Q.t; Q.t += dt; const t = Q.t, at = k => t0 < k && t >= k;
    if (at(1.2)) { V3.set(this.tmp, D.x - 2.6, D.y + 1.9, D.z + 3.4); V3.set(this.tmp2, D.x, D.y + 2.2, D.z); Cine.rush(this.tmp, this.tmp2, 1.4); }
    // he sways, holding her up to the light; the jaw works with his words
    if (t < 12.5) { M.pos[0] = D.x; M.pos[2] = D.z; M.pos[1] = D.y; M.yaw = D.yaw; M.lean = 0.1 + Math.sin(t * 1.3) * 0.04; M.jaw = Dialogue.current && Dialogue.current.speaker === 'SPOOLWRIGHT' ? Math.abs(Math.sin(t * 9)) * 0.6 : 0.1; }
    // 10.6: a side shot - him, Posie, and the live junction box on the wall behind his shoulder
    if (at(10.6)) { V3.set(this.tmp, 10.5, 6.2, -360.6); V3.set(this.tmp2, 14.2, 5.9, -365.4); Cine.rush(this.tmp, this.tmp2, 0.9); }
    // 11.3: your blue hand shoots past the camera into the box; 11.75 it slams home and the box sparks
    if (at(11.3)) { Q.hand = 0; V3.set(Q.from = Q.from || V3.create(), Player.eyePos[0] + 0.3, Player.eyePos[1] - 0.4, Player.eyePos[2]); sfx('handFire', Q.from); }
    if (Q.hand !== undefined && Q.hand < 1) Q.hand = Math.min(1, Q.hand + dt / 0.45);
    if (at(11.75)) { V3.set(this.tmp, DEN.box[0], DEN.box[1], DEN.box[2]); sfx('handHit', this.tmp); sfx('power', this.tmp); Particles.burst(this.tmp, 24, 'spark'); Lights.pulse(this.tmp, 0.5, 0.8, 1.0, 8, 4, 0.4, 0); }
    // 12.5: the circuit - the current leaps from the box, down the lamp line and into his raised steel hand
    if (at(12.5)) {
      sfx('overload', M.pos); sfx('handHit', M.pos); Audio.boom && Audio.boom();
      const P = Renderer.post; P.flash = 1; P.flashTint[0] = 0.5; P.flashTint[1] = 0.8; P.flashTint[2] = 1;
      Lights.pulse(M.head, 0.5, 0.8, 1.0, 14, 7, 1.4, 0); Cine.shake = 1;
      Dialogue.clear();
      Dialogue.say('SPOOLWRIGHT', '(convulsing, every joint locked) GHH- GAAAHH! My HAND - no - the DOLL - !');
    }
    if (t >= 12.5 && t < 14.6) {
      // the shock: arcs from the lamp to him, his whole body locked and jerking
      M.lean = Math.sin(t * 61) * 0.25; M.jaw = 1; M.pos[0] = D.x + (gameRng() - 0.5) * 0.06;
      if (gameRng() < dt * 30) { V3.set(this.tmp, D.x + (gameRng() - 0.5) * 1.2, D.y + 1 + gameRng() * 2.4, D.z + (gameRng() - 0.5) * 1.2); Particles.burst(this.tmp, 5, 'spark'); }
      if (gameRng() < dt * 10) Lights.pulse(M.head, 0.5, 0.8, 1.0, 6, 5, 0.15, 0);
    }
    // 13.1: the claw springs open and she falls
    if (at(13.1)) {
      M.cardHold = false; this.posieTaken = false;
      const Dl = Cast.doll; V3.set(Dl.pos, D.x + 0.35, D.y + 1.4, D.z + 1.0); Dl.yaw = D.yaw; Dl.sector = 12; Dl.vy = 0;
      this.posieFall = 1; sfx('cherubFlee', Dl.pos);
    }
    if (this.posieFall) {
      const Dl = Cast.doll; Dl.vy -= 12 * dt; Dl.pos[1] += Dl.vy * dt;
      if (Dl.pos[1] <= D.y) { Dl.pos[1] = D.y; this.posieFall = 0; sfx('land', Dl.pos); Particles.burst(Dl.pos, 8, 'debris'); }
    }
    // 14.6: he flees - over the loft rail and down into the dark
    if (t >= 14.6 && t < 17.2) {
      if (at(14.6)) { Dialogue.say('SPOOLWRIGHT', '(backing off, smoking, hissing) This was MY place. MINE. You ruin everything you touch, employee!'); sfx('cherubFlee', M.pos); }
      const k = (t - 14.6) / 2.6, tx = 9.0, tz = -359;
      M.pos[0] = lerp(D.x, tx, Math.min(1, k * 1.4)); M.pos[2] = lerp(D.z, tz, Math.min(1, k * 1.4));
      M.pos[1] = D.y + (k > 0.7 ? -(k - 0.7) * 14 : Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.6);
      M.yaw = Math.atan2(-(tx - D.x), -(tz - D.z)); M.lean = 0.8; M.bodyBob = -0.45; M.jaw = 1;
      if (k > 0.95) M.visible = false;
    }
    if (at(17.2)) {
      M.visible = false; M.active = false; M.bossHold = false;
      Cine.release(0.8);
      Dialogue.say('MARIGOLD', '(scrambling up, shaking) You came. You actually came for me.');
      Dialogue.say('MARIGOLD', 'He kept calling it a better place. Look at it, Rich. It is a cage with a ribbon on it.');
      Dialogue.say('THIMBLE', 'Sparks and all, Bud - nice shot! C\'mon, kid. Let\'s get you back to Lovey and get OUT of this birdhouse.');
    }
    if (t >= 18.2) this.endDen();
  },
  endDen() {
    const M = Monster, D = DEN;
    M.visible = false; M.active = false; M.bossHold = false; M.cardHold = false; M.boss = false;
    this.den = null; this.denDone = true; this.scene = null; this.posieTaken = false; this.posieFall = 0;
    if (Cine.holding()) Cine.release(0.5);
    Game.invulnerable = false;
    const Dl = Cast.doll; if (Dl.pos[1] > D.y + 0.05 || Dl.sector !== 12) { V3.set(Dl.pos, D.x + 0.35, D.y, D.z + 1.0); Dl.sector = 12; }
    // she walks with you (and fights) until you leave the chapel, then Lovey lifts her back up
    if (Lovey.active) { this.posie = { mode: 'DOWN', t: 0, from: V3.create(), to: V3.create() }; this.posieDone = false; }
    UI.setObjective(this.objective(10));
  },
  // A BETTER PLACE: the workshop made over into a nursery - a painted sign, a barred cot with a ribbon on it,
  // candles on the bench, crayon drawings pinned up - and the live junction box with its line to the lamp.
  // During the scene: your hand's cable to the box and the arc that jumps from it into the Epxirtype.
  submitDen(t) {
    const R = RenderQueue, D = DEN, B = D.box, a = _a3.n1, b = _a3.n2;
    // the junction box: a grey steel case with a hazard band and a red pilot lamp, its line running to the lamp
    R.trs('box', MAT.steel, B[0], B[1], B[2], 0, 0, 0, 0.12, 0.5, 0.42);
    R.trs('box', MAT.hazard, B[0] - 0.065, B[1] + 0.17, B[2], 0, 0, 0, 0.02, 0.06, 0.4);
    const pl = R.trs('sphereLow', MAT.screen, B[0] - 0.07, B[1] - 0.15, B[2] + 0.13, 0, 0, 0, 0.025, 0.025, 0.025);
    if (pl) { pl.emis[0] = 3; pl.emis[1] = 0.2; pl.emis[2] = 0.1; }
    V3.set(a, B[0] - 0.05, B[1] + 0.25, B[2]); V3.set(b, 15.84, 6.9, -366.2); R.seg('cyl', MAT.rubber, a, b, 0.018);
    V3.set(a, 14.0, 6.9, -368); R.seg('cyl', MAT.rubber, b, a, 0.018);
    V3.set(b, 14.0, 6.55, -368); R.seg('cyl', MAT.rubber, a, b, 0.012);
    if (Game.stage < 10) return;
    // the sign: a board on two posts behind him, A BETTER PLACE painted in a careful, childish hand
    if (!this.denSign && typeof Gear !== 'undefined' && Gear.canvasQuad) this.denSign = Gear.canvasQuad(this.denSignCanvas(), 'den-sign', 0.15, false);
    for (const x of [11.75, 13.45]) R.trs('box', MAT.wood, x, D.y + 1.05, -371.55, 0, 0, 0, 0.07, 2.1, 0.07);
    R.trs('box', MAT.wood, 12.6, D.y + 2.0, -371.5, 0, 0, 0, 2.2, 0.66, 0.05);
    if (this.denSign) { const m = this.denM || (this.denM = M4.create()); V3.set(a, 12.6, D.y + 2.0, -371.47); basisMatrix(m, a, [-1, 0, 0], [0, 1, 0], [0, 0, -1], 2.1, 0.6, 1); AssetQueue.push(this.denSign, m, false); }
    // a barred cot with a pink ribbon tied on the rail - a cage with a ribbon on it
    const cx = 11.0, cz = -368.6;
    R.trs('box', MAT.wood, cx, D.y + 0.32, cz, 0, 0, 0, 0.7, 0.06, 1.1);
    for (const [px, pz] of [[-0.33, -0.53], [0.33, -0.53], [-0.33, 0.53], [0.33, 0.53]]) R.trs('box', MAT.wood, cx + px, D.y + 0.45, cz + pz, 0, 0, 0, 0.06, 0.9, 0.06);
    for (const y of [0.88, 0.5]) { R.trs('box', MAT.wood, cx - 0.33, D.y + y, cz, 0, 0, 0, 0.05, 0.05, 1.06); R.trs('box', MAT.wood, cx + 0.33, D.y + y, cz, 0, 0, 0, 0.05, 0.05, 1.06); R.trs('box', MAT.wood, cx, D.y + y, cz - 0.53, 0, 0, 0, 0.66, 0.05, 0.05); R.trs('box', MAT.wood, cx, D.y + y, cz + 0.53, 0, 0, 0, 0.66, 0.05, 0.05); }
    for (let k = -4; k <= 4; k++) { R.trs('cyl', MAT.steel, cx - 0.33, D.y + 0.5, cz + k * 0.11, 0, 0, 0, 0.012, 0.38, 0.012); R.trs('cyl', MAT.steel, cx + 0.33, D.y + 0.5, cz + k * 0.11, 0, 0, 0, 0.012, 0.38, 0.012); }
    { const mt = R.trs('box', MAT.plastic, cx, D.y + 0.39, cz, 0, 0, 0, 0.58, 0.08, 0.98); if (mt) mt.tint.set([0.85, 0.75, 0.8, 0]); }
    { const rb = R.trs('box', MAT.plastic, cx + 0.35, D.y + 0.88, cz + 0.2, 0, 0, 0.6, 0.03, 0.16, 0.07); if (rb) rb.tint.set([1.1, 0.35, 0.55, 0]); const rc = R.trs('box', MAT.plastic, cx + 0.35, D.y + 0.88, cz + 0.2, 0, 0, -0.6, 0.03, 0.16, 0.07); if (rc) rc.tint.set([1.1, 0.35, 0.55, 0]); }
    // candles along the front of the bench, flickering
    for (let k = 0; k < 5; k++) {
      const x = 13.75 + k * 0.38, z = -366.75 + (k & 1) * 0.08, h = 0.12 + (k % 3) * 0.05;
      R.trs('cyl', MAT.paint, x, 5.2, z, 0, 0, 0, 0.025, h, 0.025);
      const fl = 0.8 + 0.2 * Math.sin(t * (11 + k * 2.3) + k), f = R.trs('sphereLow', MAT.screen, x, 5.2 + h + 0.03, z, 0, 0, 0, 0.012, 0.03 * fl, 0.012);
      if (f) { f.emis[0] = 3.2 * fl; f.emis[1] = 1.6 * fl; f.emis[2] = 0.3; }
    }
    // crayon drawings pinned up along the bench's back edge
    for (let k = 0; k < 3; k++) { const d = R.trs('box', MAT.paint, 13.85 + k * 0.6, 5.55, -369.9, 0, 0, (k - 1) * 0.08, 0.42, 0.32, 0.01); if (d) d.tint.set([1.25, 1.2, 1.05, 0]); }
    // the scene: your cable flying to the box, then the arc into him
    const Q = this.den;
    if (!Q || Q.hand === undefined || Q.t > 14.8) return;
    V3.set(b, B[0] - 0.08, B[1], B[2]); V3.lerp(a, Q.from, b, Q.hand);
    R.seg('cyl', MAT.rubber, Q.from, a, 0.016);
    { const h = R.trs('sphere', MAT.plastic, a[0], a[1], a[2], 0, 0, 0, 0.09, 0.09, 0.09); if (h) h.tint.set([0.28, 0.4, 1.1, 0]); }
    if (Q.t < 12.5) return;
    const M = Monster, hx = M.head[0], hy = M.head[1] - 0.2, hz = M.head[2];
    for (let br = 0; br < 3; br++) {
      V3.set(a, B[0] - 0.08, B[1] + 0.1, B[2]); const N = 9;
      for (let i = 1; i <= N; i++) {
        const k = i / N, j = i === N ? 0 : 0.28 * Math.sin(k * Math.PI) * (br ? 0.7 : 1);
        V3.set(b, lerp(B[0], hx, k) + (gameRng() - 0.5) * j, lerp(B[1], hy, k) + (gameRng() - 0.5) * j + Math.sin(k * Math.PI) * 0.4, lerp(B[2], hz, k) + (gameRng() - 0.5) * j);
        const sg = R.seg('cyl', MAT.screen, a, b, br ? 0.006 : 0.013);
        if (sg) { sg.emis[0] = 1.4 * (br ? 2 : 4); sg.emis[1] = 3.3 * (br ? 2 : 4); sg.emis[2] = 4 * (br ? 2 : 4); }
        V3.copy(a, b);
      }
    }
  },
  denSignCanvas() {
    const cv = document.createElement('canvas'); cv.width = 640; cv.height = 180; const c = cv.getContext('2d');
    c.fillStyle = 'rgb(236,226,204)'; c.fillRect(0, 0, 640, 180);
    for (let i = 0; i < 900; i++) { c.fillStyle = 'rgba(120,90,60,' + (Math.random() * 0.06) + ')'; c.fillRect(Math.random() * 640, Math.random() * 180, 2 + Math.random() * 30, 1); }
    // painted letters, a different colour each, wobbling up and down like a child did them
    const word = 'A BETTER PLACE', cols = ['rgb(200,40,90)', 'rgb(240,160,48)', 'rgb(26,165,154)', 'rgb(110,70,170)'];
    c.font = 'bold 92px "Comic Sans MS", "Chalkboard SE", "Marker Felt", sans-serif'; c.textBaseline = 'middle';
    let x = 20 + (640 - 40 - c.measureText(word).width) / 2;
    for (let i = 0; i < word.length; i++) {
      const ch = word[i], w = c.measureText(ch).width;
      c.save(); c.translate(x + w / 2, 92 + Math.sin(i * 1.7) * 7); c.rotate(Math.sin(i * 2.3) * 0.12);
      c.fillStyle = cols[i % cols.length]; c.fillText(ch, -w / 2, 0);
      c.restore(); x += w;
    }
    // drips running down from a few of the letters, and a little heart
    c.fillStyle = 'rgba(200,40,90,0.85)'; for (const dx of [140, 330, 505]) c.fillRect(dx, 120, 5, 22 + (dx % 17));
    c.beginPath(); c.moveTo(600, 150); c.bezierCurveTo(585, 132, 570, 150, 600, 170); c.bezierCurveTo(630, 150, 615, 132, 600, 150); c.fill();
    return cv;
  },
  updateCelestial(dt) {
    const S = this.seraph, b = Player.body.pos, t = Game.time;
    // the searchlight sweeps a slow figure-eight over the pews; under the loft you are in its shadow
    S.ang += dt * 0.7;
    const tx = Math.sin(S.ang) * 10, tz = -356 + Math.sin(S.ang * 1.7) * 14;
    if (S.hold > 0) { S.hold -= dt; V3.set(this.tmp, b[0], 0, b[2]); }
    else V3.set(this.tmp, tx, 0, tz);
    S.beam[0] = damp(S.beam[0], this.tmp[0], S.hold > 0 ? 5 : 2, dt); S.beam[2] = damp(S.beam[2], this.tmp[2], S.hold > 0 ? 5 : 2, dt);
    S.light.pos[0] = S.beam[0]; S.light.pos[2] = S.beam[2];
    const inLoft = b[1] > 3.5, shaded = (b[0] > 9.8 && b[2] < -346 && b[2] > -372) || inLoft;
    const lit = !S.broken && !shaded && Math.hypot(b[0] - S.beam[0], b[2] - S.beam[2]) < 2.1;
    S.see = lit ? S.see + dt : Math.max(0, S.see - dt * 2);
    // the searchlight doesn't kill: it calls the rafter dolls down off the ceiling onto whoever stands in it
    if (S.see > 0.35 && !(this.swarm > 0)) { this.swarm = 7; sfx('cherubSiren', V3.set(this.tmp, b[0], 6, b[2])); Player.addTrauma(0.3); GrabPack.showHint('THE LIGHT CALLED THE RAFTER DOLLS DOWN - get out of the beam and hit them!'); }
    this.swarm = Math.max(0, (this.swarm || 0) - dt);
    // cherubs on the ceiling. Called down, they drop to whatever floor you are on and scuttle after you; they
    // bite (it hurts, it doesn't kill outright), they bump into each other and the pews, and any hand, Lovey,
    // Morsel or Posie can smash them for good
    let bite = 0;
    const live = this.cherubs.filter(c => !c.dead);
    for (const c of live) {
      if (c.down > 0) c.down -= dt;
      if (this.swarm > 0 && !(c.down > 0)) {
        const dx = b[0] - c.pos[0], dz = b[2] - c.pos[2], d = Math.hypot(dx, dz) || 1;
        c.pos[1] = damp(c.pos[1], b[1] + (c.baby ? 0.35 : 0.55), 5, dt);
        const sp = c.baby ? 3.6 : 4.4;
        if (d > 0.75) { c.pos[0] += dx / d * sp * dt; c.pos[2] += dz / d * sp * dt; } else if (Math.abs(c.pos[1] - b[1]) < 1.2) bite += c.baby ? 0.5 : 1;
        // they can't pass through each other or the pews and walls
        for (const o of live) { if (o === c || o.pos[1] > 3 + b[1]) continue; const ox = c.pos[0] - o.pos[0], oz = c.pos[2] - o.pos[2], od = Math.hypot(ox, oz); if (od < 0.6 && od > 1e-4) { c.pos[0] += ox / od * (0.6 - od) * 0.5; c.pos[2] += oz / od * (0.6 - od) * 0.5; } }
        V3.set(this.tmp3, c.pos[0], c.pos[1] - 0.5, c.pos[2]); CharPhys.pushOut(this.tmp3, 0.3, 0.1, 0.9); c.pos[0] = this.tmp3[0]; c.pos[2] = this.tmp3[2];
        continue;
      }
      if (c.baby) {
        // the little ones sit on the pew backs, poppies nodding, until the light calls them
        c.pos[1] = damp(c.pos[1], c.perch[1], 2, dt); c.pos[0] = damp(c.pos[0], c.perch[0], 2, dt); c.pos[2] = damp(c.pos[2], c.perch[2], 2, dt); c.ang += dt * 0.3;
      } else {
        // the big ones crawl upside down across the rafters, low enough to see in the window light
        c.pos[1] = damp(c.pos[1], 10.2, 1.5, dt);
        c.ang += dt * 0.6; c.pos[0] = damp(c.pos[0], Math.sin(c.ang) * 12, 1.5, dt); c.pos[2] = damp(c.pos[2], -356 + Math.cos(c.ang * 0.8) * 18, 1.5, dt);
      }
      c.shriek = Math.max(0, c.shriek - dt);
      const cd = Math.hypot(b[0] - c.pos[0], b[2] - c.pos[2]);
      if (!S.broken && c.shriek <= 0 && !inLoft && ((Player.sprinting && cd < 9) || (!Player.crouching && this.playerMoving() && cd < 4))) {
        c.shriek = 6; S.hold = 2.2; sfx('cherubShriek', c.pos); Player.addTrauma(0.25);
      }
    }
    if (bite > 0) {
      this.biteT = (this.biteT || 0) + dt * bite;
      if (this.biteT > 0.5) { this.biteT = 0; sfx('cherubBite', b); Player.addTrauma(0.15); DeepWorks.hurt(7, 'TORN APART BY THE RAFTER DOLLS'); }
    }
    this.alliesFight(dt, live);
    // the choir sings: a slow, thin, slightly wrong hymn rising from the stand every few seconds
    this.hymnT = (this.hymnT || 2) - dt;
    if (this.hymnT <= 0) { this.hymnT = 5.5 + gameRng() * 3; V3.set(this.tmp3, 0, 2.2, -375.6); sfx('choirHymn', this.tmp3); }
    // the choir masses lunge from the pews and pin your ankles; fire a hand at one to make it let go
    for (const c of this.choirs) {
      c.stun = Math.max(0, c.stun - dt);
      const d = Math.hypot(b[0] - c.pos[0], b[2] - c.pos[2]);
      c.yaw = Math.atan2(-(b[0] - c.pos[0]), -(b[2] - c.pos[2]));
      if (c.stun <= 0 && d < 2.3 && this.grab <= 0 && b[1] < 1) { this.grab = 3.2; c.lunge = 1; sfx('screech', c.pos); Player.addTrauma(0.6); S.hold = 3; GrabPack.showHint('THE CHOIR HAS YOUR ANKLES - hit it with a hand!'); }
      c.lunge = Math.max(0, c.lunge - dt * 0.6);
    }
    if (this.grab > 0) { this.grab -= dt; Player.speedMul = 0; if (this.grab <= 0) this.grab = 0; }
    const sp = Player.sprinting;
    if (sp && !inLoft && gameRng() < dt * 0.4) S.hold = Math.max(S.hold, 1.2);
  },

  updateToybox(dt, here) {
    const b = Player.body.pos;
    if (this.drain > 0 && this.drain < 1) {
      this.drain = Math.min(1, this.drain + dt / 6);
      this.water = lerp(0.55, -0.3, this.drain);
      if (this.drain >= 1) { Doors.setOpen('D12', true); sfx('doorStart', Player.body.pos); }
    }
    if (!here) return;
    const wet = this.water > 0.05 && b[1] < this.water - 0.1;
    if (wet) Player.speedMul = Math.min(Player.speedMul, 0.6 * (1 - this.leeches * 0.15));
    // leeches latch on while you wade; four of them drag you under
    // the leech swarms wander the water; wading near one, the leeches come much faster
    let nearSwarm = false;
    for (const w of this.swarms || []) {
      w.ph += dt * 0.25;
      const tx = w.home[0] + Math.sin(w.ph) * 4, tz = w.home[2] + Math.cos(w.ph * 0.7) * 3, dx = tx - w.pos[0], dz = tz - w.pos[2];
      w.pos[0] += dx * Math.min(1, dt * 0.6); w.pos[2] += dz * Math.min(1, dt * 0.6); if (Math.hypot(dx, dz) > 0.05) w.yaw = Math.atan2(-dx, -dz);
      if (Math.hypot(b[0] - w.pos[0], b[2] - w.pos[2]) < 3.5) nearSwarm = true;
    }
    if (wet) { this.leechT += dt * (nearSwarm ? 2.2 : 1); if (this.leechT > 1.4) { this.leechT = 0; this.leeches++; sfx('cherubBite', b); Player.addTrauma(0.2); if (this.leeches === 1) GrabPack.showHint('LEECHES! Fire a hand to knock them off - get out of the water'); } }
    else { this.leechT = 0; if (this.leeches > 0 && gameRng() < dt * 0.6) this.leeches--; }
    if (this.leeches >= 3) { this.leeches = 0; DeepWorks.hurt(30, 'DRAGGED UNDER BY LEECHES'); GrabPack.showHint('The leeches drag at you - get up on the blocks!'); }
    // puffers drift; rush at one and it ruptures into rose gas
    for (const p of this.puffers) {
      if (p.burst > 0) continue;
      p.ph += dt; p.pos[0] = p.home[0] + Math.sin(p.ph * 0.4) * 1.5; p.pos[2] = p.home[2] + Math.cos(p.ph * 0.3) * 1.5; p.pos[1] = Math.max(this.water, 0) + 0.45 + Math.sin(p.ph) * 0.12;
      const d = V3.dist(p.pos, Player.eyePos);
      const fast = Math.hypot(Player.body.vel[0], Player.body.vel[2]) > 3.4;
      if (d < 3.2 && fast) this.pop(p);
    }
    let inGas = false;
    for (let i = this.gas.length - 1; i >= 0; i--) {
      const g = this.gas[i]; g.t -= dt;
      if (gameRng() < dt * 14) { V3.set(this.tmp, g.pos[0] + (gameRng() - 0.5) * 4, 0.6 + gameRng() * 1.5, g.pos[2] + (gameRng() - 0.5) * 4); const q = Particles.spawn(PKIND.STEAM, this.tmp[0], this.tmp[1], this.tmp[2]); if (q) { q.size = 1.2; q.grow = 1.6; q.max = 3; q.alpha = 0.35; V3.set(q.color, 0.85, 0.25, 0.45); } }
      if (Math.hypot(b[0] - g.pos[0], b[2] - g.pos[2]) < 3.2) inGas = true;
      if (g.t <= 0) this.gas.splice(i, 1);
    }
    if (inGas && !Gear.maskOn) { this.gasT = (this.gasT || 0) + dt; Player.addTrauma(dt * 0.4); if (this.gasT > 0.8) { this.gasT = 0; DeepWorks.hurt(14, 'CHOKED ON ROSE GAS'); } }
    else this.gasT = Math.max(0, (this.gasT || 0) - dt);
    // anglers rise from the deep pools when something moves close, then snap
    for (const a of this.anglers) {
      a.stun = Math.max(0, a.stun - dt);
      const d = Math.hypot(b[0] - a.pos[0], b[2] - a.pos[2]);
      const want = a.stun > 0 || this.drain >= 1 ? 0 : d < 5.5 ? 1 : 0;
      a.rise = damp(a.rise, want, 3, dt);
      a.light.pos[1] = 0.6 + a.rise * 1.9;
      a.light.base = a.stun > 0 || this.drain >= 1 ? 0 : 2.4;
      if (a.rise > 0.8 && a.stun <= 0 && ((d < 2.6 && this.playerMoving()) || d < 1.5)) { a.snap = 1; a.stun = 3; a.rise = 0; DeepWorks.hurt(40, 'TAKEN BY AN ANGLER'); sfx('handHitFlesh', b); Player.addTrauma(0.6); }
    }
    // drowned outimals crawl after you through the water; your light holds them still
    for (const o of this.outimals) {
      o.held = Math.max(0, o.held - dt);
      V3.set(this.tmp, o.pos[0] - Player.eyePos[0], 0.5 - Player.eyePos[1], o.pos[2] - Player.eyePos[2]);
      const dl = V3.len(this.tmp) || 1, lit = Player.flashOn && V3.dot(this.tmp, Renderer.camFwd) / dl > 0.9 && dl < 12;
      if (lit || this.water < 0.1) o.held = Math.max(o.held, 0.2);
      const dx = b[0] - o.pos[0], dz = b[2] - o.pos[2], d = Math.hypot(dx, dz) || 1;
      o.yaw = Math.atan2(-dx, -dz);
      if (o.held <= 0 && wet) { o.pos[0] += dx / d * 2.0 * dt; o.pos[2] += dz / d * 2.0 * dt; }
      if (d < 0.9 && o.held <= 0) { o.held = 3; DeepWorks.hurt(30, 'PULLED DOWN BY A DROWNED TOY'); Player.addTrauma(0.5); }
    }
  },

  updateGhost(dt) {
    const b = Player.body.pos;
    this.signalT = Math.max(0, (this.signalT || 0) - dt);
    if (this.signalLamp) this.signalLamp.base = this.signalT > 0 ? 3 : 0;
    // the lever springs back when the hold runs out, so you can throw it again
    if (this.signalT <= 0) { const sl = DeepWorks.leverBy('G_SIGNAL'); if (sl && sl.pulled && !sl.grab) { sl.pulled = false; sl.wrench = 0; } }
    const loud = Player.sprinting || !Player.body.grounded || GrabPack.hands.some(h => h.state === HAND.FLYING);
    for (const T of this.trains) {
      T.light.pos[2] = T.z; T.light.pos[0] = T.x;
      if (T.speed === 0) {
        if (this.signalT > 0) { T.wait = Math.max(T.wait, 0.5); continue; }   // held at red
        T.wait -= dt;
        // the Conductor hears you near its line and comes early, much faster
        if (loud && Math.abs(b[2] - T.z) < 13 && T.wait > 0.8) { T.wait = 0.8; T.alerted = true; sfx('trainHorn', V3.set(this.tmp, -14 * T.dir, 2, T.z)); }
        if (T.wait <= 0) { T.speed = T.alerted ? 21 : 12; T.x = -26 * T.dir; T.horn = false; }
      } else {
        T.x += T.dir * T.speed * dt;
        if (!T.horn && Math.abs(T.x) < 20) { T.horn = true; sfx('trainRush', V3.set(this.tmp, T.x, 2, T.z)); }
        if (gameRng() < dt * 18) { V3.set(this.tmp, T.x + T.dir * 1.5, 2.6, T.z); Particles.burst(this.tmp, 3, 'spark'); }
        const head = T.x, tail = T.x - T.dir * 13, lo = Math.min(head, tail), hi = Math.max(head, tail);
        if (Math.abs(b[2] - T.z) < 1.6 && b[0] > lo - 0.4 && b[0] < hi + 0.4 && b[1] < 3) { this.kill('HIT BY THE GHOST LINE'); return; }
        if (Math.abs(T.x) > 32) { T.speed = 0; T.wait = 3 + gameRng() * 3; T.alerted = false; }
      }
    }
  },

  updateSuite(dt) {
    const b = Player.body.pos;
    for (const s of this.suits) {
      s.ph += dt * 0.75; s.yaw = Math.sin(s.ph) * 1.5;
      s.flash = Math.max(0, s.flash - dt * 4);
      // the laser grid: a fan in front of the suit at chest and head height - crouch to pass under
      const dx = b[0] - s.pos[0], dz = b[2] - s.pos[2], d = Math.hypot(dx, dz);
      if (d > 9 || d < 0.3) continue;
      const fwdX = -Math.sin(s.yaw), fwdZ = -Math.cos(s.yaw);
      const cosA = (dx * fwdX + dz * fwdZ) / d;
      if (cosA > Math.cos(0.42) && Player.crouch < 0.6 && Physics.lineOfSight(V3.set(this.tmp, s.pos[0], 1.5, s.pos[2]), Player.eyePos, LAYER.SIGHT)) {
        s.fire += dt;
        if (s.fire > 0.3) { s.flash = 1; sfx('blast', s.pos); s.fire = -1.0; DeepWorks.hurt(34, 'GUNNED DOWN BY A SUIT'); GrabPack.showHint('The Suit fired - CROUCH [C] under its laser grid'); }
      } else s.fire = Math.min(0, s.fire + dt);
    }
    if (Game.stage === 13 && !this.officeTalk && b[2] < -506) {
      this.officeTalk = true;
      Dialogue.say('USHER', '(from every screen in the office) You found my office. Sit, if you like. The chair is still warm.');
      Dialogue.say('USHER', 'The creature is in the Heart now, where I can finally finish it. And you... you are going to help me whether you mean to or not.');
      Dialogue.say('MARIGOLD', 'His key - on the desk. Take it. We are going to finish this ourselves.');
    }
  },

  updateSalvage(dt) {
    const b = Player.body.pos;
    // fall into the chasm
    if (b[2] < this.chasm.z1 && b[2] > this.chasm.z0 && b[1] < 0.05 && !Player.zip) { this.kill('FELL INTO THE SALVAGE PIT'); return; }
    let close = 0;
    for (const s of this.scraps) {
      if (s.dead) continue;
      s.t += dt; s.flee = Math.max(0, s.flee - dt);
      const dx = b[0] - s.pos[0], dz = b[2] - s.pos[2], d = Math.hypot(dx, dz) || 1;
      // flashlight on them makes the swarm scatter
      V3.set(this.tmp, s.pos[0] - Player.eyePos[0], 0.3 - Player.eyePos[1], s.pos[2] - Player.eyePos[2]);
      const dl = V3.len(this.tmp) || 1;
      if (Player.flashOn && V3.dot(this.tmp, Renderer.camFwd) / dl > 0.93 && dl < 8) { s.flee = Math.max(s.flee, 1.5); }
      let vx = 0, vz = 0, sp = 0;
      if (s.flee > 0) { vx = -dx / d; vz = -dz / d; sp = 4.5; }
      else if (d < 12 && Math.sign(s.pos[2] - this.chasm.z1) === Math.sign(b[2] - this.chasm.z1)) { vx = dx / d; vz = dz / d; sp = 2.3; }
      else { vx = Math.sin(s.t * 0.7 + s.pos[0]); vz = Math.cos(s.t * 0.5); sp = 0.8; }
      s.pos[0] = clamp(s.pos[0] + vx * sp * dt, -15.5, 15.5); s.pos[2] += vz * sp * dt;
      // never into the pit
      if (s.pos[2] < this.chasm.z1 + 0.5 && s.pos[2] > this.chasm.z1 - 4) s.pos[2] = this.chasm.z1 + 0.5;
      if (s.pos[2] > this.chasm.z0 - 0.5 && s.pos[2] < this.chasm.z0 + 4 && s.pos[2] < this.chasm.z1) s.pos[2] = this.chasm.z0 - 0.5;
      s.yaw = Math.atan2(-vx, -vz);
      if (d < 1.0) { close++; s.bite = (s.bite || 0) - dt; if (s.bite <= 0) { s.bite = 1.4; s.flee = 0.9; sfx('cherubBite', s.pos); Player.addTrauma(0.12); DeepWorks.hurt(5, 'TORN APART BY SCRAPLINGS', null, true); } }
    }

  },

  // ---------------------------------------------------------------- the final showdown
  startHeart() {
    const H = this.heart; if (H.mode !== 'WAIT') return;
    H.mode = 'INTRO'; H.t = 0;
  },
  updateHeart(dt) {
    const H = this.heart, M = Monster;
    H.t += dt;
    if (H.mode === 'INTRO' && Streaming.current === 17) {
      if (!H.said) {
        H.said = true;
        Dialogue.say('USHER', '(over the reactor PA) Welcome to the Heart. Overload it and the whole factory goes with it. I wonder which of you breaks first.');
        Dialogue.say('THIMBLE', 'Three clamps hold the reactor shut - pull them and the surge will fry it! Lovey, keep it busy!');
      }
      if (H.t > 3) {
        M.startScriptedChase(this.heartVents[0]);
        M.boss = true; M.bossHold = false; M.bossSpeed = 4.4;
        H.mode = 'FIGHT'; H.t = 0;
        Game.chaseActive = true;
      }
    }
    if (H.mode === 'FIGHT') {
      M.bossSpeed = 4.6 + H.clamps * 0.5;
      // REACTOR SURGES: every so often (more often with each clamp pulled) the floor is electrified for a
      // moment - a hum and blue sparks for two seconds first. Only the rubber mats are safe. Lure him off the
      // mats when it comes and the surge stuns him: the time to pull a clamp
      const mats = this.heartMats || [], onMat = (p) => mats.some(([x, z]) => Math.abs(p[0] - x) < 0.9 && Math.abs(p[2] - z) < 0.9);
      H.surgeT = (H.surgeT === undefined ? 12 : H.surgeT) - dt;
      if (H.surgeT <= 2 && !H.warned) {
        H.warned = true; sfx('overload', V3.set(this.tmp, 0, 1, -589)); sfx('seraphHum', this.tmp);
        GrabPack.showHint('REACTOR SURGE COMING - get onto a rubber mat!');
        if (!H.surgeTold) { H.surgeTold = true; Dialogue.say('MARIGOLD', 'The floor - it is going to surge! The black mats, Rich, stand on the mats!'); }
      }
      if (H.surgeT <= 2 && H.surgeT > 0 && gameRng() < dt * 30) { V3.set(this.tmp, (gameRng() - 0.5) * 28, 0.05, -589 + (gameRng() - 0.5) * 34); Particles.burst(this.tmp, 3, 'spark'); }
      if (H.surgeT <= 0) {
        H.surgeT = Math.max(7, 15 - H.clamps * 3); H.warned = false; H.surge = 1.6; H.surgeHit = false;
        sfx('shock', V3.set(this.tmp, 0, 1, -589)); sfx('overload', this.tmp); Player.addTrauma(0.4);
        const P = Renderer.post; P.flash = 0.45; P.flashTint[0] = 0.4; P.flashTint[1] = 0.75; P.flashTint[2] = 1.0;
        if (M.active && M.visible && !onMat(M.pos)) { M.stunTimer = Math.max(M.stunTimer, 3.6); M.flinchAmt = 1; sfx('monsterHurt', M.pos); GrabPack.showHint('THE SURGE CAUGHT HIM - pull a clamp, NOW!'); }
      }
      if (H.surge > 0) {
        H.surge -= dt;
        for (let k = 0; k < 6; k++) { V3.set(this.tmp, (gameRng() - 0.5) * 30, 0.08, -589 + (gameRng() - 0.5) * 36); if (!onMat(this.tmp)) Particles.burst(this.tmp, 2, 'spark'); }
        Lights.pulse(V3.set(this.tmp2, 0, 0.5, -589), 0.4, 0.7, 1.0, 3, 18, 0.1, 0);
        if (!H.surgeHit && Player.body.grounded && !onMat(Player.body.pos) && !Game.invulnerable) { H.surgeHit = true; DeepWorks.hurt(30, 'FRIED BY THE REACTOR SURGE'); }
      }
      // Lovey and Morsel fight beside you (Lovey's own slam is in Lovey.update)
      if (Cast.plush.mode === 'FOLLOW' && M.active && !M.inVent && V3.dist(M.pos, Cast.plush.pos) < 3 && (this.morselCd = (this.morselCd || 0) - dt) <= 0) {
        this.morselCd = 16; M.stunTimer = Math.max(M.stunTimer, 2); Companion.plasmaBurst(Cast.plush.pos); sfx('shock', M.pos);
      }
    }
    if (H.mode === 'SWARM') {
      // it fights them off: thrashing, flinging toys across the room - but there are too many
      M.bossHold = true; M.stunTimer = 2; M.active = true; M.visible = true; M.inVent = false;
      M.pos[0] = damp(M.pos[0], 0, 2, dt); M.pos[2] = damp(M.pos[2], -585.6, 2, dt);
      M.lean = Math.sin(H.t * 7) * 0.35; M.jaw = Math.abs(Math.sin(H.t * 9)); M.lookYaw = Math.sin(H.t * 5) * 0.9;
      this.updateSwarm(dt, M);
      if (H.t > 9) {
        H.mode = 'TAKEDOWN'; H.t = 0; H.hits[0] = H.hits[1] = false; H.hp = 1;
        Dialogue.say('THIMBLE', 'It\'s buried in them! Lovey, hold it - Posie, now! Partner - BOTH HANDS, into its core!');
        Dialogue.say('MARIGOLD', 'Together, like always. Finish it!');
        GrabPack.showHint('FINAL BLOW: fire BOTH hands into its exposed core');
        // Lovey pins it, Morsel braces with his staff
        if (Lovey.active) { V3.set(Lovey.pos, 1.6, 0, -584.4); Lovey.yaw = Math.atan2(-(M.pos[0] - 1.6), -(M.pos[2] + 584.4)); Lovey.mode = 'FOLLOW'; Lovey.swingT = 3; Lovey.cool = 99; }
        const P = Cast.plush; if (P) { V3.set(P.pos, -1.6, 0, -584.2); P.yaw = Math.atan2(-(M.pos[0] + 1.6), -(M.pos[2] + 584.2)); }
      }
    }
    if (H.mode === 'TAKEDOWN' && this.crawlers) this.updateSwarm(dt, M);
    if (H.mode === 'TAKEDOWN') {
      // pinned in the cradle, its core exposed: both hands into the core finishes it
      M.bossHold = true; M.stunTimer = 2; M.active = true; M.visible = true; M.inVent = false;
      M.pos[0] = damp(M.pos[0], 0, 3, dt); M.pos[2] = damp(M.pos[2], -585.6, 3, dt);
      if (H.hits[0] && H.hits[1]) this.finish();
    }
    if (H.mode === 'DYING') {
      // THIRD AND LAST DEFEAT: it shakes itself to pieces in the surge - then it is RIPPED APART: mask, hood,
      // coat, every leg and bell flung across the Heart in a burst of stuffing and sparks
      M.bossHold = true; M.jaw = 1; M.lean = damp(M.lean, -0.6, 2, dt);
      if (H.t < 1.4) { M.pos[0] += (gameRng() - 0.5) * 0.08; M.pos[2] += (gameRng() - 0.5) * 0.08; M.lookRoll = Math.sin(H.t * 40) * 0.4; }
      if (gameRng() < dt * 25) { V3.set(this.tmp, M.pos[0] + (gameRng() - 0.5), 1.5 + gameRng() * 2, M.pos[2] + (gameRng() - 0.5)); Particles.burst(this.tmp, 5, 'spark'); }
      if (H.t > 1.4 && !this.gibs) this.ripApart();
      if (this.gibs) this.updateGibs(dt);
      if (H.t > 4.2) { M.active = false; M.boss = false; H.mode = 'DONE'; this.startEscape(); }
    }
    if (this.gibs && H.mode !== 'DYING') this.updateGibs(dt);
  },
  // every broken toy in the walls: they pour out of the four vents, crawl across the floor and climb onto it;
  // it flings some off, they crawl straight back
  startSwarm() {
    const kinds = ['a3_scrapling', 'a3_leechling', 'doll_head', 'a3_scrapling', 'a3_leechling'];
    this.crawlers = [];
    for (let i = 0; i < 22; i++) {
      const v = Level.vents[this.heartVents[i % 4]];
      this.crawlers.push({ mesh: kinds[i % kinds.length], pos: V3.create(v.exit[0], 0.3, v.exit[2]), vel: V3.create(), delay: i * 0.25, on: false, off: V3.create((gameRng() - 0.5) * 0.9, 0.4 + gameRng() * 2.4, (gameRng() - 0.5) * 0.9), fly: 0, yaw: 0 });
    }
    for (const id of this.heartVents) sfx('ventBurst', Level.vents[id].pos);
  },
  updateSwarm(dt, M) {
    for (const c of this.crawlers) {
      if (c.delay > 0) { c.delay -= dt; continue; }
      if (c.fly > 0) {
        // flung off: tumbling through the air, landing, then crawling back
        c.fly -= dt; c.vel[1] -= 9.8 * dt; V3.addScaled(c.pos, c.pos, c.vel, dt);
        if (c.pos[1] < 0.15) { c.pos[1] = 0.15; c.vel[1] = 0; c.vel[0] *= 0.5; c.vel[2] *= 0.5; }
        continue;
      }
      if (c.on) {
        c.pos[0] = M.pos[0] + c.off[0] + Math.sin(Game.time * 9 + c.off[1] * 7) * 0.04; c.pos[1] = M.pos[1] + c.off[1]; c.pos[2] = M.pos[2] + c.off[2];
        if (this.heart.mode === 'SWARM' && gameRng() < dt * 0.35) {
          c.on = false; c.fly = 1.2; const a = gameRng() * Math.PI * 2; V3.set(c.vel, Math.cos(a) * 6, 4, Math.sin(a) * 6);
          sfx('shatter', c.pos); Particles.burst(c.pos, 8, 'debris');
        } else if (gameRng() < dt * 1.5) { Particles.burst(c.pos, 2, 'debris'); if (gameRng() < 0.2) sfx('cherubBite', c.pos); }
        continue;
      }
      const dx = M.pos[0] - c.pos[0], dz = M.pos[2] - c.pos[2], d = Math.hypot(dx, dz) || 1;
      c.yaw = Math.atan2(-dx, -dz);
      if (d < 1.1) { c.on = true; sfx('cherubBite', c.pos); }
      else { c.pos[0] += dx / d * 4.2 * dt; c.pos[2] += dz / d * 4.2 * dt; c.pos[1] = 0.15 + Math.abs(Math.sin(Game.time * 14 + c.off[0] * 9)) * 0.08; }
    }
  },
  submitSwarm(R) {
    for (const c of this.crawlers) {
      if (c.delay > 0 || !Sculpt.ready(c.mesh)) continue;
      const sc = c.mesh === 'doll_head' ? 0.9 : c.mesh === 'a3_scrapling' ? 0.9 : 1.2, spin = c.fly > 0 ? Game.time * 9 : 0;
      const it = R.trs(c.mesh, c.mesh === 'doll_head' ? MAT.porcelain : c.mesh === 'a3_leechling' ? MAT.gel : MAT.handTeal, c.pos[0], c.pos[1], c.pos[2], c.yaw + spin, c.on ? 0.8 : spin, 0, sc, sc, sc);
      if (it && c.mesh === 'doll_head') { it.tint[0] = 0.9; it.tint[1] = 0.85; it.tint[2] = 0.8; }
    }
  },
  // tear the Epxirtype apart into flying pieces (each drawn with its own sculpt, tumbling, bouncing, settling)
  ripApart() {
    const M = Monster, c = M.chest, h = M.head;
    M.visible = false;
    if (this.crawlers) for (const k of this.crawlers) { k.on = false; k.fly = 2; const a = gameRng() * Math.PI * 2; V3.set(k.vel, Math.cos(a) * 7, 5, Math.sin(a) * 7); }
    sfx('collapse', c); sfx('shatter', c); sfx('screech', h); sfx('bossDown', c); Audio.boom(); Player.addTrauma(1);
    for (let k = 0; k < 6; k++) { V3.set(this.tmp, c[0] + (gameRng() - 0.5), c[1] - 0.6 + gameRng(), c[2] + (gameRng() - 0.5)); Particles.burst(this.tmp, 30, 'debris'); Particles.burst(this.tmp, 14, 'spark'); }
    const P = Renderer.post; P.flash = 0.9; P.flashTint[0] = 1; P.flashTint[1] = 0.35; P.flashTint[2] = 0.5;
    const parts = [
      ['sp_mask', MAT.porcelain, h, 1.26, [0.9, 0.87, 0.8]], ['sp_hood', MAT.clothWine, h, 1.26, [0.74, 0.66, 0.6]], ['sp_coat', MAT.clothWine, c, 1, [0.9, 0.74, 0.64]],
      ['sp_body', MAT.furViolet, M.pos, 0.8, [0.72, 0.66, 0.62]]
    ];
    for (let k = 0; k < 4; k++) parts.push(['sp_femur', MAT.steel, M.pos, 1.1, [1, 1, 1]], ['sp_tibia', MAT.steel, M.pos, 1.1, [1, 1, 1]]);
    for (let k = 0; k < 3; k++) parts.push(['sp_bell', MAT.copper, h, 1.8, [1.7, 1.35, 0.6]]);
    for (let k = 0; k < 6; k++) parts.push(['sphere', k % 2 ? MAT.furViolet : MAT.furBlue, c, 0.18, [0.8, 0.75, 0.8]]);
    this.gibs = parts.map(([mesh, mat, at, sc, tint], i) => {
      const a = i * 2.39996 + gameRng(), up = 4 + gameRng() * 5, out = 3 + gameRng() * 5;
      return { mesh, mat, sc, tint, p: V3.create(at[0], Math.max(0.6, at[1] - (mesh === 'sp_body' ? 1.0 : 0)), at[2]), v: V3.create(Math.cos(a) * out, up, Math.sin(a) * out),
        r: V3.create(gameRng() * 6, gameRng() * 6, gameRng() * 6), w: V3.create((gameRng() - 0.5) * 12, (gameRng() - 0.5) * 12, (gameRng() - 0.5) * 12), rest: false };
    });
  },
  updateGibs(dt) {
    for (const g of this.gibs) {
      if (g.rest) continue;
      g.v[1] -= 9.8 * dt;
      V3.addScaled(g.p, g.p, g.v, dt); V3.addScaled(g.r, g.r, g.w, dt);
      if (Math.abs(g.p[0]) > 15.5) { g.p[0] = Math.sign(g.p[0]) * 15.5; g.v[0] *= -0.4; }
      if (g.p[2] > -568 || g.p[2] < -610) { g.p[2] = clamp(g.p[2], -610, -568); g.v[2] *= -0.4; }
      const floor = g.mesh === 'sphere' ? g.sc : 0.15;
      if (g.p[1] < floor) {
        g.p[1] = floor; if (g.v[1] < -1.5) sfx('thump', g.p);
        g.v[1] *= -0.3; g.v[0] *= 0.6; g.v[2] *= 0.6; V3.scale(g.w, g.w, 0.5);
        if (Math.hypot(g.v[0], g.v[1], g.v[2]) < 0.4) g.rest = true;
      }
    }
  },
  submitGibs(R) {
    for (const g of this.gibs) {
      if (g.mesh !== 'sphere' && !Sculpt.ready(g.mesh)) continue;
      const it = R.trs(g.mesh, g.mat, g.p[0], g.p[1], g.p[2], g.r[0], g.r[1], g.r[2], g.sc, g.sc, g.sc);
      if (it) { it.tint[0] = g.tint[0] * 0.6; it.tint[1] = g.tint[1] * 0.55; it.tint[2] = g.tint[2] * 0.5; }
    }
  },
  clampOut() {
    const H = this.heart, M = Monster;
    if (H.mode !== 'FIGHT') return;
    H.clamps++; H.hp = Math.max(1, H.hp - 1);
    sfx('overload', Player.body.pos); Player.addTrauma(0.5); Audio.boom();
    const P = Renderer.post; P.flash = 0.5; P.flashTint[0] = 1; P.flashTint[1] = 0.25; P.flashTint[2] = 0.45;
    if (M.active && !M.inVent) { M.stunTimer = 3; M.flinchAmt = 1; }
    if (H.clamps >= 3) {
      // the surge wakes every broken toy in the walls: they come crawling out of the vents and pipes and swarm it
      H.mode = 'SWARM'; H.t = 0; H.hp = 2; this.startSwarm();
      Dialogue.clear();
      Dialogue.say('MARIGOLD', 'Listen... the vents. Something is coming out of the walls.');
      Dialogue.say('THIMBLE', 'It\'s the toys! Every toy it ever broke - they\'re coming for it!');
      Dialogue.say('SPOOLWRIGHT', '(thrashing) GET OFF - get OFF me - I made you - I MADE you -');
    } else Dialogue.say('MARIGOLD', H.clamps === 1 ? 'One clamp! The reactor is screaming!' : 'Two! One more!');
  },
  // a hand reached the Epxirtype during the takedown
  takedownHit(side) {
    const H = this.heart;
    if (!H || H.mode !== 'TAKEDOWN') return false;
    H.hits[side] = true; sfx('shock', Monster.pos); Particles.burst(Monster.hitPoint, 20, 'spark');
    return true;
  },
  finish() {
    const H = this.heart;
    H.mode = 'DYING'; H.t = 0;
    // everyone strikes at once: Lovey's swat, Morsel's purple blast, Posie's needle, your two hands
    if (Lovey.active) { Lovey.swingT = 0.6; sfx('boom'); }
    if (Cast.plush) Companion.plasmaBurst(Monster.chest);
    sfx('bossDown', Monster.pos); Audio.boom(); Player.addTrauma(1);
    const P = Renderer.post; P.flash = 1; P.flashTint[0] = 1; P.flashTint[1] = 0.6; P.flashTint[2] = 0.5;
    Dialogue.clear();
    Dialogue.say('SPOOLWRIGHT', '(its own voice at last, very small) ...it was... so... cold...');
    Dialogue.say('THIMBLE', 'Lovey - pull! PULL! Tear it apart so it can never sew itself back together!');
    Game.chaseActive = false; Game.invulnerable = true;
  },
  startEscape() {
    this.escape = { t: 40, boomT: 0 };
    Game.invulnerable = false;
    Doors.setOpen('D16', true);
    this.setStage(16);
    Dialogue.say('USHER', '(the screens bursting one by one) What have you DONE - the core - you have killed us ALL -');
    Dialogue.say('MARIGOLD', 'The whole factory is going to blow! The freight lift - north door - RUN!');
    sfx('klaxon', Player.body.pos);
  },
  updateEscape(dt) {
    const E = this.escape;
    E.t -= dt; E.boomT -= dt;
    Lights.threatLevel = 1;
    if (E.boomT <= 0) {
      E.boomT = 0.7 + gameRng() * 1.2;
      V3.set(this.tmp, Player.body.pos[0] + (gameRng() - 0.5) * 16, 3 + gameRng() * 8, Player.body.pos[2] + (gameRng() - 0.5) * 16);
      Particles.burst(this.tmp, 30, 'ember'); Particles.burst(this.tmp, 20, 'debris');
      Lights.pulse(this.tmp, 1, 0.5, 0.2, 10, 8, 0.8, 2);
      Audio.boom(); Player.addTrauma(0.35);
    }
    GrabPack.showHint('SELF-DESTRUCT: ' + Math.max(0, Math.ceil(E.t)) + ' s');
    if (E.t <= 0 && !this.ending) { this.escape = null; this.kill('THE FACTORY WENT UP WITH YOU INSIDE'); }
  },
  // the lift rises; cut outside to golden hour as the factory explodes
  startEnding() {
    this.escape = null;
    this.ending = { t: 0 };
    Game.invulnerable = true; Game.chaseActive = false;
    Game.stage = 17; UI.setObjective(this.objective(17));
    save('checkpoint', '');
    sfx('doorSlam', Player.body.pos);
    Dialogue.clear();
  },
  // THE ENDING, in three movements:
  //   1. BETRAYAL at the freight lift: you collapse; Posie tells you what she found - the transfer sheets were
  //      countersigned by Supervisor Oliver (the man they turned into the Epxirtype), and the children were
  //      escorted down by R. Loveitz: you, Rich. She pulls the emergency brake: the lift rises with her and Lovey
  //      while your floor sinks into the sub-level.
  //   2. ESCAPE (4:30): with Mr. Morsel, up through the flooded maintenance shafts, the toy recycling furnace,
  //      and the broken intake fan (both hands on the axle, reverse it, out through the glass skylight).
  //   3. Out into the SNOW as the factory goes up; then the ending tape and Harlan's post-credits upload.
  updateEnding(dt) {
    const E = this.ending, b = Player.body.pos;
    E.t += dt;
    E.phase = E.phase || 'betray';
    if (E.phase === 'betray') {
      if (!E.said) {
        E.said = true;
        Dialogue.say('MARIGOLD', 'Stay down. Please... just stay down.');
        Dialogue.say('MARIGOLD', 'I found the transfer sheets in the vault. Fourteen children sent down to Sector 06. Countersigned: Supervisor Oliver.');
        Dialogue.say('MARIGOLD', 'Oliver. The prototype. That thing in the vault was a man once - he signed us away, and then they made him into IT.');
        Dialogue.say('MARIGOLD', 'And the man who walked us down to him? "Escorted by R. Loveitz." That is you, Rich. You held my hand all the way down.');
        Dialogue.say('THIMBLE', 'Posie - what are you DOING? That\'s our Bud! That\'s RICH!');
        Dialogue.say('MARIGOLD', 'Lovey. We are going up. He stays down here, with everything else he helped make.');
        sfx('hurt', b); Player.addTrauma(0.5);
      }
      // you collapse to the floor of the lift cage
      const c = clamp(E.t / 1.4, 0, 1);
      V3.set(this.tmp, b[0], 0.35 + 1.25 * (1 - c), b[2]);
      Game.applyCamera(this.tmp, Player.yaw, 0.3 * c, 0.55 * c);
      Renderer.post.hurt = 0.5 + 0.2 * Math.sin(E.t * 5);
      if (E.t > 5 && (!Dialogue.busy() || E.t > 45)) {
        // she pulls the emergency brake: the lift goes up without you, and your floor drops
        E.phase = 'sink'; E.t0 = E.t;
        sfx('lever', b); sfx('klaxon', b); sfx('collapse', b); Player.addTrauma(0.9);
        GrabPack.showHint('EMERGENCY BRAKE - the lift rises without you. The floor gives way.');
        Lovey.active = false;
      }
      return;
    }
    if (E.phase === 'sink') {
      const k = E.t - E.t0;
      V3.set(this.tmp, b[0], 0.35 - k * 1.2, b[2]);
      Game.applyCamera(this.tmp, Player.yaw, 0.3 - k * 0.2, 0.55);
      Renderer.post.fade = Game.fadeIn = clamp(k / 2.5, 0, 1);
      if (k > 2.8) { E.phase = 'escape'; E.t0 = E.t; E.seg = -1; }
      return;
    }
    if (E.phase === 'escape') {
      // the escape, told in the dark as the clock runs down from 4:30
      Renderer.post.fade = Game.fadeIn = 1;
      const k = E.t - E.t0, SEGS = [
        ['FLOODED MAINTENANCE SHAFTS', 'This way, Bud - through the shafts! Duck the crane hooks, mind the pink mist!', ['steamBurst', 'ventBurst']],
        ['TOY RECYCLING FURNACE', 'Furnace! Up the emergency ladders - don\'t touch the rails, they\'re white-hot!', ['blast', 'lanternBurst']],
        ['BROKEN INTAKE FAN', 'The fan! Both hands on the axle - reverse it! NOW - through the skylight!', ['grind', 'shatter']]
      ], seg = Math.min(SEGS.length - 1, Math.floor(k / 4.2));
      const left = Math.max(12, Math.round(270 - k / (4.2 * SEGS.length) * 258));
      GrabPack.showHint('ESCAPE  ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') + '   -   ' + SEGS[seg][0]);
      if (seg !== E.seg) { E.seg = seg; Dialogue.say('THIMBLE', SEGS[seg][1]); for (const n of SEGS[seg][2]) sfx(n, b); Player.addTrauma(0.3); }
      if (k > 4.2 * SEGS.length) { E.phase = 'outside'; E.t0 = E.t; Dialogue.clear(); }
      return;
    }
    // out into the snow
    const t = E.t - E.t0;
    if (!E.outside) {
      E.outside = true; Renderer.post.fade = 0; Game.fadeIn = 0;
      Game.scene.atmos = TITLE_ATMOS; Game.scene.fogDensity = TITLE_ATMOS.fogDensity;
      sfx('shatter', b);
      Dialogue.say('THIMBLE', 'Snow... real snow, Bud. We made it. We actually made it.');
      Dialogue.say('THIMBLE', 'There it goes. All of it. Goodbye, Merriweather.');
    }
    V3.set(this.tmp, 0, 1.7, 112 - Math.min(10, t * 0.6));
    Game.applyCamera(this.tmp, 0, 0.16, 0);
    Streaming.visible.fill(0); Streaming.visible[11] = 1;
    Lights.threatLevel = 0; Lights.update(dt, Game.time, Streaming.visible);
    if (gameRng() < dt * (t < 6 ? 6 : 2.5)) {
      V3.set(this.tmp2, (gameRng() - 0.5) * 100, 6 + gameRng() * 22, 30 + gameRng() * 26);
      Particles.burst(this.tmp2, 40, 'ember'); Particles.burst(this.tmp2, 26, 'debris');
      Lights.pulse(this.tmp2, 1, 0.5, 0.2, 40, 30, 1.2, 2); Audio.boom();
    }
    for (let k = 0; k < 3; k++) {
      const p = Particles.spawn(PKIND.STEAM, (gameRng() - 0.5) * 90, 10 + gameRng() * 10, 36 + gameRng() * 20);
      if (p) { V3.set(p.vel, 0.6, 3 + gameRng() * 2, 0); p.size = 3; p.grow = 3; p.max = 8; p.alpha = 0.4; V3.set(p.color, 0.12, 0.08, 0.07); }
    }
    // falling snow round the camera
    for (let k = 0; k < 6; k++) {
      const p = Particles.spawn(PKIND.STEAM, this.tmp[0] + (gameRng() - 0.5) * 24, this.tmp[1] + 6 + gameRng() * 4, this.tmp[2] - 2 - gameRng() * 18);
      if (p) { V3.set(p.vel, 0.4 + (gameRng() - 0.5) * 0.6, -1.4 - gameRng() * 0.6, 0); p.size = 0.05; p.grow = 0; p.max = 7; p.alpha = 0.9; V3.set(p.color, 0.95, 0.96, 1.0); }
    }
    Particles.update(dt, this.tmp);
    if (t > 11 && !E.tape) { E.tape = true; VHS.play(2, () => setState(STATE.VICTORY)); setState(STATE.CINEMATIC_VHS); }
  },

  // ---------------------------------------------------------------- render
  submit(vis) {
    if (!this.built) return;
    const R = RenderQueue, t = Game.time;
    if (this.ending) { this.submitEnding(); return; }
    if (vis[12]) this.submitDen(t);
    // spring pads and magnet plates
    for (const p of this.springs) if (vis[p.sector]) { const it = R.trs('cyl', MAT.copper, p.pos[0], p.pos[1], p.pos[2], 0, 0, 0, 0.6, 0.08, 0.6); for (let k = 0; k < 3; k++) R.trs('torus', MAT.steel, p.pos[0], p.pos[1] - 0.05 - k * 0.05, p.pos[2], 0, 0, 0, 0.55 - k * 0.05, 0.4, 0.55 - k * 0.05); }
    for (const p of this.magnets) if (vis[p.sector]) { R.trs('box', MAT.steel, p.pos[0], p.pos[1], p.pos[2], 0, 0, 0, 1.0, 1.0, 0.2); const r = R.trs('box', MAT.hazard, p.pos[0], p.pos[1], p.pos[2] - 0.11, 0, 0, 0, 0.7, 0.7, 0.02, false); }
    // fires: a cluster of flickering flame tongues that grow, burn and die down
    for (const f of this.flares) {
      const life = Math.min(1, f.t / 2) * Math.min(1, (7 - f.t) * 3 + 0.3);
      for (let k = 0; k < 5; k++) {
        const a = k * 1.256 + f.pos[0], fl = 0.7 + 0.3 * Math.sin(t * (13 + k * 3) + k), h = (0.35 + (k === 0 ? 0.25 : 0)) * fl * life;
        const it = R.trs('sphereLow', MAT.screen, f.pos[0] + Math.cos(a) * 0.12 * (k ? 1 : 0), f.pos[1] + h * 0.5, f.pos[2] + Math.sin(a) * 0.12 * (k ? 1 : 0), 0, 0, 0, 0.09 * life + 0.02, h * 0.6 + 0.02, 0.09 * life + 0.02, false);
        if (it) { const g = 3.2 * fl; it.emis[0] = g; it.emis[1] = g * (k ? 0.38 : 0.6); it.emis[2] = g * 0.08; }
      }
    }
    if (vis[12]) this.submitCelestial(R, t);
    if (vis[13]) this.submitToybox(R, t);
    if (vis[14]) this.submitGhost(R, t);
    if (vis[15]) this.submitSuite(R, t);
    if (vis[16]) this.submitSalvage(R, t);
    if (vis[17]) this.submitHeart(R, t);
  },
  submitCelestial(R, t) {
    const S = this.seraph;
    // the Seraph: a blind face, iron wings and the chest searchlight, the beam drawn down to its spot
    if (Sculpt.ready('seraph_face')) { const f = R.trs('seraph_face', MAT.porcelain, S.pos[0], S.pos[1] + 0.9, S.pos[2], Math.PI, 0.4, 0, 1.2, 1.2, 1.2); }
    if (Sculpt.ready('seraph_tunic')) R.trs('seraph_tunic', MAT.clothWine, S.pos[0], S.pos[1] - 1.2, S.pos[2], Math.PI, 0, 0, 1.3, 1.3, 1.3);
    if (Sculpt.ready('a3_wing')) for (const sx of [-1, 1]) { const flap = Math.sin(t * 1.3) * 0.15; R.trs('a3_wing', MAT.rustIron, S.pos[0] + sx * 0.4, S.pos[1] + 0.2, S.pos[2], sx < 0 ? Math.PI : 0, 0, sx * (0.25 + flap), 1.5, 1.5, 1.5); }
    V3.set(this.tmp, S.pos[0], S.pos[1] - 0.6, S.pos[2]);
    const lamp = R.trs('sphere', MAT.screen, this.tmp[0], this.tmp[1], this.tmp[2], 0, 0, 0, 0.3, 0.3, 0.3, false);
    if (lamp && S.broken) { lamp.emis[0] = 0.05; lamp.emis[1] = 0.02; lamp.emis[2] = 0; lamp.tint[0] = lamp.tint[1] = lamp.tint[2] = 0.2; }
    else if (lamp) { const fl = S.weak ? (gameRng() < 0.3 ? 0.3 : 1) : 1; lamp.emis[0] = 4 * fl; lamp.emis[1] = 2.4 * fl; lamp.emis[2] = 0.7 * fl; if (S.weak && gameRng() < 0.1) Particles.burst(this.tmp, 2, 'spark'); }
    if (S.broken) return this.submitCherubs(R, t);
    V3.set(this.tmp2, S.beam[0], 0.05, S.beam[2]);
    const beam = R.seg('cylLow', MAT.screen, this.tmp, this.tmp2, 0.05, false); if (beam) { beam.emis[0] = 1.4; beam.emis[1] = 0.8; beam.emis[2] = 0.25; }
    const spot = R.trs('cyl', MAT.screen, S.beam[0], 0.02, S.beam[2], 0, 0, 0, 1.6, 0.01, 1.6, false); if (spot) { const g = S.hold > 0 ? 1.4 : 0.8; spot.emis[0] = g; spot.emis[1] = g * 0.6; spot.emis[2] = g * 0.18; }
    this.submitCherubs(R, t);
    for (const c of this.choirs) {
      if (!Sculpt.ready('a3_choir')) break;
      // standing up between the pews, big enough to see over them; they rear up when they lunge
      const lunge = c.lunge, rise = lunge * 0.35 + Math.sin(t * 2 + c.home[0]) * 0.03;
      const it = R.trs('a3_choir', MAT.porcelain, c.pos[0], rise, c.pos[2], c.yaw, lunge * 0.4, 0, 1.12, 1.12, 1.12);
      if (it) { it.tint[0] = 0.85; it.tint[1] = 0.8; it.tint[2] = 0.74; }
    }
    // the choir stand: wooden risers under them, and the singers swaying as they sing, turning to watch you
    if (this.choirStand && Sculpt.ready('a3_choir')) {
      for (const [z, y] of [[-374.6, 0.8], [-376.6, 1.25]]) for (const sx of [-1, 1]) { const q = R.trs('box', MAT.wood, sx * 6.1, (y + 0.8) / 2, z, 0, 0, 0, 7.4, y - 0.8 + 0.02 + (y > 1 ? 0.45 : 0.02), 1.6); if (q) { q.tint[0] = 0.55; q.tint[1] = 0.42; q.tint[2] = 0.36; } }
      const b = Player.body.pos;
      for (const c of this.choirStand) {
        const want = Math.atan2(-(b[0] - c.pos[0]), -(b[2] - c.pos[2]));
        c.yaw = c.yaw + wrapAngle(Math.PI + clamp(wrapAngle(want - Math.PI), -0.7, 0.7) - c.yaw) * 0.05;
        const sway = Math.sin(t * 1.3 + c.ph) * 0.06, bob = Math.abs(Math.sin(t * 2.6 + c.ph)) * 0.04;
        const it = R.trs('a3_choir', MAT.porcelain, c.pos[0], c.pos[1] + bob, c.pos[2], c.yaw, 0.06, sway, 0.82, 0.82, 0.82);
        if (it) { it.tint[0] = 0.9; it.tint[1] = 0.84; it.tint[2] = 0.78; }
      }
      // a dim gold wash over the stand so you can see them from the pews
      Lights.pulse(V3.set(this.tmp, 0, 3.2, -373.5), 1.0, 0.72, 0.4, 2.2, 9, 0.05, 0);
    }
  },
  submitCherubs(R, t) {
    for (const c of this.cherubs) {
      if (c.dead) continue;
      const onFloor = c.pos[1] < 3 + Player.body.pos[1], sc = c.baby ? 0.5 : 0.8, up = onFloor ? 1 : -1;
      if (Sculpt.ready('doll_head')) R.trs('doll_head', MAT.porcelain, c.pos[0], c.pos[1] - (onFloor ? 0 : 0.4), c.pos[2], c.ang, onFloor ? 0 : Math.PI, 0, sc, sc, sc);
      for (let k = 0; k < 4; k++) { const a = k * 1.57 + t * 6; V3.set(this.tmp, c.pos[0], c.pos[1] - 0.3 * sc / 0.8, c.pos[2]); V3.set(this.tmp2, c.pos[0] + Math.cos(a) * 0.5 * sc, c.pos[1] - 0.05, c.pos[2] + Math.sin(a) * 0.5 * sc); R.seg('cylLow', MAT.steel, this.tmp, this.tmp2, 0.015); }
      if (c.baby) {
        // a poppy growing out of the top of its little head: a green stem, red petals, a black middle
        const hy = c.pos[1] + up * 0.42, sway = Math.sin(t * 3 + c.ang) * 0.06;
        V3.set(this.tmp, c.pos[0], c.pos[1] + up * 0.3, c.pos[2]); V3.set(this.tmp2, c.pos[0] + sway, hy, c.pos[2]);
        const st = R.seg('cylLow', MAT.handTeal, this.tmp, this.tmp2, 0.012); if (st) { st.tint[0] = 0.4; st.tint[1] = 1.2; st.tint[2] = 0.4; }
        for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + c.ang; const p = R.trs('sphere', MAT.handRose, this.tmp2[0] + Math.cos(a) * 0.06, hy + up * 0.02, this.tmp2[2] + Math.sin(a) * 0.06, a, 0, 0, 0.07, 0.02, 0.05); if (p) { p.tint[0] = 2.2; p.tint[1] = 0.25; p.tint[2] = 0.2; } }
        R.trs('sphereLow', MAT.rubber, this.tmp2[0], hy + up * 0.035, this.tmp2[2], 0, 0, 0, 0.025, 0.02, 0.025);
      }
    }
  },
  submitToybox(R, t) {
    // the flood: a dark, murky surface
    if (this.water > -0.25) { const w = R.trs('box', MAT.screen, 0, this.water - 0.02, -404, 0, 0, 0, 32, 0.04, 48, false); if (w) { w.tint[0] = 0.25; w.tint[1] = 0.5; w.tint[2] = 0.45; w.emis[0] = 0.01; w.emis[1] = 0.035; w.emis[2] = 0.035; } }
    if (Sculpt.ready('a3_puffer')) for (const p of this.puffers) { if (p.burst > 0) continue; const sw = 1 + Math.sin(p.ph * 2) * 0.05; R.trs('a3_puffer', MAT.handRose, p.pos[0], p.pos[1], p.pos[2], p.ph * 0.3, 0, 0, sw, sw, sw); }
    for (const g of this.gas) { const it = R.trs('sphereLow', MAT.screen, g.pos[0], 1.1, g.pos[2], 0, 0, 0, 3, 1.2, 3, false); if (it) { it.tint[0] = 0.8; it.tint[1] = 0.25; it.tint[2] = 0.45; const k = Math.min(1, g.t / 2) * 0.35; it.emis[0] = k; it.emis[1] = k * 0.25; it.emis[2] = k * 0.45; } }
    for (const a of this.anglers) {
      if (a.rise < 0.05 || !Sculpt.ready('a3_angler')) continue;
      const top = 0.3 + a.rise * 1.9;
      V3.set(this.tmp, a.pos[0], this.water - 0.3, a.pos[2]); V3.set(this.tmp2, a.pos[0], top, a.pos[2] + 0.2);
      // the stitched canvas neck, swaying a little as it rises
      for (let k = 0; k < 5; k++) {
        V3.lerp(this.tmp3, this.tmp, this.tmp2, k / 5); V3.lerp(_a3.n1, this.tmp, this.tmp2, (k + 1) / 5);
        this.tmp3[0] += Math.sin(t * 2 + k) * 0.04 * k; _a3.n1[0] += Math.sin(t * 2 + k + 1) * 0.04 * (k + 1);
        const nk = Sculpt.ready('a3_angler_neck') ? R.push('a3_angler_neck', MAT.canvas) : null;
        if (nk) { M4.segment(nk.model, this.tmp3, _a3.n1, 0.17 - k * 0.012); nk.tint[0] = 0.7; nk.tint[1] = 0.62; nk.tint[2] = 0.48; }
      }
      const yaw = Math.atan2(-(Player.body.pos[0] - a.pos[0]), -(Player.body.pos[2] - a.pos[2]));
      const hd = R.trs('a3_angler', MAT.canvas, a.pos[0], top + 0.15, a.pos[2] + 0.2, yaw, 0.2, 0, 1.3, 1.3, 1.3);
      if (hd) {
        hd.tint[0] = 0.7; hd.tint[1] = 0.62; hd.tint[2] = 0.48;
        // the lure bulb glows warm gold and flickers
        V3.set(_a3.n1, 0, 0.4, -0.8); M4.transformPoint(_a3.n2, hd.model, _a3.n1);
        const g = 2.5 + Math.sin(t * 9 + a.pos[0]) * 0.6, bl = R.trs('sphere', MAT.screen, _a3.n2[0], _a3.n2[1], _a3.n2[2], 0, 0, 0, 0.07, 0.07, 0.07, false);
        if (bl) { bl.emis[0] = g * 1.6; bl.emis[1] = g * 1.1; bl.emis[2] = g * 0.3; }
        if (a.light) { a.light.pos[0] = _a3.n2[0]; a.light.pos[1] = _a3.n2[1]; a.light.pos[2] = _a3.n2[2]; }
      }
    }
    if (Sculpt.ready('a3_outimal')) for (const o of this.outimals) { const it = R.trs('a3_outimal', MAT.furLight, o.pos[0], Math.min(0, this.water - 0.25), o.pos[2], o.yaw, 0, Math.sin(t * 3) * 0.05, 1.3, 1.3, 1.3); if (it) { it.tint[0] = 0.75; it.tint[1] = 0.72; it.tint[2] = 0.6; } }
    // leeches clinging to you show at the bottom of the view
    if (Sculpt.ready('a3_leech')) for (const w of this.swarms || []) { const it = R.trs('a3_leech', MAT.gel, w.pos[0], this.water - 0.55 + Math.sin(t * 1.5 + w.ph) * 0.05, w.pos[2], w.yaw, 0, Math.sin(t + w.ph) * 0.05, 1.1, 1.1, 1.1); if (it) { const g = 0.25 + 0.15 * Math.sin(t * 3 + w.ph); it.emis[0] = g; it.emis[1] = g * 0.1; it.emis[2] = g * 0.5; } }
    if (this.leeches > 0 && Sculpt.ready('a3_leechling')) for (let k = 0; k < this.leeches; k++) {
      const e = Player.cam.eye, f = Renderer.camFwd, rt = Renderer.camRight, up = Renderer.camUp;
      V3.copy(this.tmp, e); V3.addScaled(this.tmp, this.tmp, f, 0.5); V3.addScaled(this.tmp, this.tmp, up, -0.42); V3.addScaled(this.tmp, this.tmp, rt, -0.3 + k * 0.2);
      R.trs('a3_leechling', MAT.gel, this.tmp[0], this.tmp[1], this.tmp[2], Player.yaw + k, 0.6, Math.sin(t * 9 + k) * 0.3, 0.6, 0.6, 0.6, false);
    }
  },
  submitGhost(R, t) {
    for (const T of this.trains) {
      if (T.speed === 0 && Math.abs(T.x) > 25) continue;
      const yaw = T.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
      if (Sculpt.ready('a3_conductor')) { const it = R.trs('a3_conductor', MAT.rustIron, T.x, 0.1, T.z, yaw, 0, 0, 1, 1, 1); if (it) { it.tint[0] = 0.55; it.tint[1] = 0.78; it.tint[2] = 0.62; } }
      for (let c = 1; c <= 2; c++) { const cx = T.x - T.dir * (2.4 + c * 5.2); R.trs('box', MAT.steel, cx, 1.6, T.z, 0, 0, 0, 4.9, 2.8, 2.5); for (let w = -1; w <= 1; w++) { const it = R.trs('box', MAT.screen, cx + w * 1.4, 2.2, T.z - 1.27, 0, 0, 0, 0.9, 0.7, 0.02, false); if (it) { it.emis[0] = 0.15; it.emis[1] = 0.3; it.emis[2] = 0.4; } } }
      if (gameRng() < 0.3) { V3.set(this.tmp, T.x + T.dir * 0.5, 2.6, T.z - 1.2); V3.set(this.tmp2, this.tmp[0] + (gameRng() - 0.5) * 2, this.tmp[1] + gameRng(), this.tmp[2] - gameRng()); const a = R.seg('cylLow', MAT.screen, this.tmp, this.tmp2, 0.012, false); if (a) { a.emis[0] = 0.8; a.emis[1] = 2.2; a.emis[2] = 3; } }
    }
  },
  submitSuite(R, t) {
    for (const s of this.suits) {
      if (Sculpt.ready('a3_suit')) { const su = R.trs('a3_suit', MAT.vest, s.pos[0], 0, s.pos[2], s.yaw, 0, Math.sin(t * 2 + s.ph) * 0.02, 1, 1, 1); if (su) { su.tint[0] = 0.42; su.tint[1] = 0.42; su.tint[2] = 0.46; }
      // blue electric arcs crawling over the suit
      if (gameRng() < 0.35) { V3.set(this.tmp, s.pos[0] + (gameRng() - 0.5) * 0.8, 0.3 + gameRng() * 1.4, s.pos[2] + (gameRng() - 0.5) * 0.4); V3.set(this.tmp2, this.tmp[0] + (gameRng() - 0.5) * 0.3, this.tmp[1] + (gameRng() - 0.5) * 0.3, this.tmp[2]); const a = R.seg('cylLow', MAT.screen, this.tmp, this.tmp2, 0.006, false); if (a) { a.emis[0] = 0.8; a.emis[1] = 2.2; a.emis[2] = 3; } } }
      // the sweeping teal laser grid: three beams in a fan at chest and head height
      for (const y of [1.25, 1.65]) for (let k = -1; k <= 1; k++) {
        const a = s.yaw + k * 0.3;
        V3.set(this.tmp, s.pos[0], 1.75, s.pos[2]); V3.set(this.tmp2, s.pos[0] - Math.sin(a) * 7, y, s.pos[2] - Math.cos(a) * 7);
        const b = R.seg('cylLow', MAT.screen, this.tmp, this.tmp2, 0.008, false); if (b) { b.emis[0] = 0.1; b.emis[1] = 1.6; b.emis[2] = 1.4; }
      }
      if (s.flash > 0) { const f = R.trs('sphereLow', MAT.screen, s.pos[0] + 0.3, 1.2, s.pos[2] - 0.4, 0, 0, 0, 0.12, 0.12, 0.12, false); if (f) { f.emis[0] = 4 * s.flash; f.emis[1] = 3 * s.flash; f.emis[2] = 1 * s.flash; } }
    }
  },
  submitSalvage(R, t) {
    if (Sculpt.ready('a3_scrapling')) for (const s of this.scraps) { if (s.dead) continue; const hop = Math.abs(Math.sin(t * 12 + s.pos[0])) * 0.05; R.trs('a3_scrapling', MAT.handTeal, s.pos[0], hop, s.pos[2], s.yaw, 0, 0, 1.2, 1.2, 1.2); }
    // the crane hook and the barricade it lifts
    const lift = this.barricade && !this.barricade.enabled ? Math.min(1, (this.craneT = (this.craneT || 0) + 1 / 60) / 3) : 0;
    R.trs('box', MAT.rustIron, 0, 1.7 + lift * 8, -565.1, 0, 0, 0, 4.8, 3.4, 1.0);
    V3.set(this.tmp, 0, 12.3, -561); V3.set(this.tmp2, 0, 3.4 + lift * 8, -565.1); R.seg('cylLow', MAT.steel, this.tmp, this.tmp2, 0.03);
  },
  submitHeart(R, t) {
    const H = this.heart, cz = -589;
    if (this.gibs) this.submitGibs(R);
    if (this.crawlers) this.submitSwarm(R);
    const pulse = 1 + Math.sin(t * (2 + H.clamps * 2)) * 0.25 + H.clamps * 0.4;
    const core = R.trs('sphere', MAT.screen, 0, 3.2, cz, t * 0.4, 0, 0, 1.4, 1.4, 1.4, false); if (core) { core.emis[0] = 2.2 * pulse; core.emis[1] = 0.25 * pulse; core.emis[2] = 0.6 * pulse; }
    for (let k = 0; k < 3; k++) R.trs('torus', MAT.copper, 0, 3.2, cz, t * (0.3 + k * 0.2), k * 1.05, 0, 2.0 + k * 0.25, 0.6, 2.0 + k * 0.25);
    if (this.heartLight) this.heartLight.base = 10 * pulse;
    // the exposed core in the Epxirtype's chest during the takedown
    if (H.mode === 'TAKEDOWN' && Monster.visible) { const c = Monster.chest; const it = R.trs('sphere', MAT.screen, c[0], c[1] - 0.15, c[2], 0, 0, 0, 0.28, 0.28, 0.28, false); if (it) { const g = 2 + Math.sin(t * 12); it.emis[0] = g; it.emis[1] = g * 0.2; it.emis[2] = g * 0.4; } }
  },
  submitEnding() {
    const R = RenderQueue, t = this.ending.t - 2;
    if (t < 0) return;
    TitleScene.submit();
    // the whole skyline burning: fire glow behind the buildings
    for (let k = 0; k < 9; k++) { const it = R.trs('sphereLow', MAT.screen, -48 + k * 12, 10 + Math.sin(t * 3 + k) * 2, 44, 0, 0, 0, 7, 6 + Math.sin(t * 5 + k) * 1.5, 3, false); if (it) { const g = Math.min(1, t / 3) * (1.6 + Math.sin(t * 7 + k) * 0.4); it.emis[0] = 3 * g; it.emis[1] = 1.0 * g; it.emis[2] = 0.2 * g; } }
    // your friends on the road, watching
    const P = Cast.plush;
    if (Sculpt.ready('lv_body')) { const it = R.trs('lv_body', MAT.furMagenta, 2.2, 0, 104, Math.PI, 0, 0, 1, 1, 1); if (it) { it.tint[0] = LOVEY_TINT[0]; it.tint[1] = LOVEY_TINT[1]; it.tint[2] = LOVEY_TINT[2]; } const h = R.trs('lv_head', MAT.furMagenta, 2.2, 2.94, 104, Math.PI, 0.1, 0.12, 1.5, 1.5, 1.5); if (h) { h.tint[0] = LOVEY_TINT[0]; h.tint[1] = LOVEY_TINT[1]; h.tint[2] = LOVEY_TINT[2]; } }
    if (Sculpt.ready('th_body')) R.trs('th_body', MAT.burnt, -1.4, 0, 105, Math.PI, 0, 0, 1, 1, 1);
  }
};
// the upper wings extend the story's objectives and checkpoint spots (stages 10-16)
OBJECTIVES.splice(10, OBJECTIVES.length - 10, ...A3_OBJECTIVES);
for (let i = 0; i < A3_POSES.length; i++) CHECKPOINT_POSES[10 + i] = A3_POSES[i];
const _a3 = { n1: V3.create(), n2: V3.create() };
