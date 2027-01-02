// =====================================================================================
// CRAWL VENTS: eleven more crawl spaces, one or two on every level. Each is a run of low steel ducting bolted along
// a wall at floor level, four metres long, its grates kicked out at both ends, a riser climbing from its middle
// to the ceiling and a caged bulb glowing inside. Hold [C] and you crawl in on hands and knees (the duct system in
// src/07_level.js: Level.ducts, Player.inDuct, Player.crawl).
//   HIDING   the Prototype is far too big to follow you in. Inside, he can only see you from the mouth of the duct,
//            and only while you are near that end; deeper in you are lost in the dark. He can still reach in and
//            take you if you lie in the mouth of it - the safe part is the middle. He will wait at one end: leave by
//            the other.
//   PAGES    the children who hid here kept a club, THE DUCT CLUB, and pinned one page of its rules inside every duct
//            (eleven pages, our own writing). Each page goes into your NOTES.
// The spots were found on open floor against plain wall, clear of doors, puzzles, pickups and the start of the level,
// with room to walk past on the open side (see CRAWL_SPOTS). Each is checked again with rays when the level is built,
// and a duct whose wall is not there, or whose floor is not clear, is left out (and so is its page).
// =====================================================================================
//   wall point [x, z], the wall's normal [nx, nz] (the side the duct stands on), level
const CRAWL_SPOTS = [
  { S: 0, w: [24.0, -219.65], n: [0, -1] },
  { S: 0, w: [34.15, -222.0], n: [1, 0] },
  { S: 1, w: [120.5, -261.0], n: [1, 0] },
  { S: 1, w: [158.0, -224.2], n: [0, 1] },
  { S: 2, w: [-22.4, -60.0], n: [-1, 0] },
  { S: 2, w: [-2.0, -92.15], n: [0, -1] },
  { S: 3, w: [-2.35, -150.0], n: [1, 0] },
  { S: 4, w: [-33.0, -270.15], n: [0, -1] },
  { S: 4, w: [5.58, -278.0], n: [-1, 0] },
  { S: 5, w: [-28.85, -368.0], n: [1, 0] },
  { S: 5, w: [-0.15, -350.0], n: [-1, 0] }
];
// the duct's size: half its length, the inside width out from the wall, the height inside, the steel's thickness
const CRAWL_DIM = { half: 2.0, inner: 1.1, h: 1.55, t: 0.1, mouth: 1.0, peek: 4.0 };

// the eleven pages of the Duct Club's rules, one to a duct, in the order you find them going down
const CRAWL_NOTE0 = NOTES.length;
NOTES.push(
  { title: 'DUCT CLUB - PAGE 1 OF 11', stamp: 'DUCT CLUB', text: 'RULE 1: Crawl on your KNEES, not your feet. Feet are loud.\n\nThe nurses can\'t fit in here. We checked. Sister M. got stuck up to her elbows trying to reach Tommy and said a word we are not allowed to write.\n\nMEMBERS:\nHenry Voss (boss, because he is oldest)\nIvy Calloway\nTommy Ashford\n\nIf you found this you can join. Write your name under ours.\n\nSamuel O. (I can write my name)' },
  { title: 'DUCT CLUB - PAGE 2 OF 11', stamp: 'DUCT CLUB', text: 'RULE 2: Count to ONE HUNDRED before you come out.\n\nThe tall one waits. He is patient like a cat at a mousehole. He stands at the end of the duct so still you think he has gone.\n\nTommy came out at sixty. They put him back in the bed with the straps for three days.\n\nCount to a hundred. Slowly. Elephants count.' },
  { title: 'DUCT CLUB - PAGE 3 OF 11', stamp: 'DUCT CLUB', text: 'RULE 3: No crying in the ducts. It goes all the way along the pipes and comes out in the offices.\n\nMae cries very quietly, so Mae is allowed.\n\nNEW MEMBER: Mae Lindqvist (7). She is the smallest so she goes first into the new ones to see if they go anywhere.' },
  { title: 'DUCT CLUB - PAGE 4 OF 11', stamp: 'DUCT CLUB', text: 'The ducts in the pretend town go behind all the shops. You can see into the bakery from the back. The bread is made of plaster. I bit one.\n\nRosa says the town isn\'t real because the sky is painted on. I climbed the ladder by the clock and touched it. It is cold and it is made of boards.\n\nThe grown-ups on the posters all smile the same smile. Don\'t look at them too long.\n\n- Ivy' },
  { title: 'DUCT CLUB - PAGE 5 OF 11', stamp: 'DUCT CLUB', text: 'RULE 4: Don\'t touch the hot ones. The pipes on the toy floor bite, and the burn stays for a week.\n\nRULE 4 AND A HALF: If you hear the machines stop all at once, everybody stop too. It means somebody is listening.\n\nNEW MEMBER: Rosa Fairweather (9). She knows how the conveyor works. She says the toys go round and round and nobody ever takes them off.' },
  { title: 'DUCT CLUB - PAGE 6 OF 11', stamp: 'DUCT CLUB', text: 'RULE 5: If the clicking comes, lie flat and breathe small.\n\nThe clicking is HIM, moving in the big pipes up in the roof. He can\'t get down into the little ones. He is too tall now.\n\nHenry says he was somebody before. Henry says you can tell from how he tilts his head when you talk, like he is trying to remember the word for something.\n\nI don\'t want to know the word.' },
  { title: 'DUCT CLUB - PAGE 7 OF 11', stamp: 'DUCT CLUB', text: 'RULE 6: Never go past the yellow lines down here.\n\nNell went past them to look at the glass rooms. She came back white. She says there are shapes in the tanks, shapes like people, and they are asleep.\n\nI hope they are asleep.\n\nNEW MEMBER: Nell Brannigan (9). She is brave but she should not be.' },
  { title: 'DUCT CLUB - PAGE 8 OF 11', stamp: 'DUCT CLUB', text: 'RULE 7: If the lights go red, STAY IN.\n\nWhen the red comes the whole place hums and the floor gets warm under your hands. Oliver says it is the heart of the factory and it is beating, and the grown-ups feed it.\n\nNEW MEMBER: Oliver Pike (10). He was in the freight yard before. He knows which trains go up.' },
  { title: 'DUCT CLUB - PAGE 9 OF 11', stamp: 'DUCT CLUB', text: 'Henry isn\'t boss any more.\n\nThey came for him in the night for "special testing". He didn\'t cry. He winked at us from the trolley like it was a joke.\n\nIvy is boss now. She made a new rule and everybody voted yes.\n\nRULE 8: We don\'t stop looking for Henry.' },
  { title: 'DUCT CLUB - PAGE 10 OF 11', stamp: 'DUCT CLUB', text: 'RULE 9: At Sunnyside you are allowed to come out.\n\nNora says so. She makes cocoa with the skin on top and lets us sleep with the lamp on and she never counts us like the others do. She just knows our names.\n\nBut we are keeping this duct. Just in case.\n\nJUST IN CASE is the most important rule of all.' },
  { title: 'DUCT CLUB - PAGE 11 OF 11', stamp: 'DUCT CLUB', text: 'LAST RULE.\n\nIf you are reading this and you are a grown-up, you are too big for the club.\n\nBut you fitted anyway. You crawled all the way in here on your knees like us. So maybe you are one of us after all.\n\nPlease find us. Please get us out.\n\n- THE DUCT CLUB\nIvy, Mae, Rosa, Samuel, Nell, Oliver, Tommy\nand Henry, always' }
);

const CrawlVents = {
  built: [], pending: [], added: false, wasIn: false, told: false, tmp: V3.create(), tmp2: V3.create(),
  hit: { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null },
  ray(x, y, z, dx, dy, dz, m) { V3.set(this.tmp, x, y, z); V3.set(this.tmp2, dx, dy, dz); return Physics.raycast(this.tmp, this.tmp2, m, LAYER.SOLID, this.hit) ? this.hit.t : -1; },

  // from Level.build (after Puzzles.place): check every spot again and build the ducts that still fit
  build(L) {
    this.built.length = 0; this.pending.length = 0;
    const D = CRAWL_DIM, H = D.half;
    CRAWL_SPOTS.forEach((P, i) => {
      const S = P.S, [nx, nz] = P.n, ax = -nz, az = nx;
      // the wall, found again from a metre out at knee and shoulder height
      const w1 = Puzzles.wall(P.w[0] + nx * 1.0, 0.5, P.w[1] + nz * 1.0, -nx, -nz, 2), w2 = Puzzles.wall(P.w[0] + nx * 1.0, 1.3, P.w[1] + nz * 1.0, -nx, -nz, 2);
      if (!w1 || !w2 || Math.abs(w1.d - 1.0) > 0.3 || Math.abs(w2.d - 1.0) > 0.3) return;
      const wx = Math.abs(nx) > 0.5 ? P.w[0] + nx * (1.0 - Math.max(w1.d, w2.d)) : P.w[0], wz = Math.abs(nz) > 0.5 ? P.w[1] + nz * (1.0 - Math.max(w1.d, w2.d)) : P.w[1];
      // the floor along it must be clear: nothing standing in the way from end to end, and a metre beyond each end
      for (const v of [0.2, 0.65, 1.15]) for (const y of [0.3, 1.0]) if (this.ray(wx + nx * v - ax * (H + 1.0), y, wz + nz * v - az * (H + 1.0), ax, 0, az, 2 * H + 2.0) >= 0) return;
      // the ceiling over it (for the riser)
      const up = this.ray(wx + nx * 0.4, D.h + 0.2, wz + nz * 0.4, 0, 1, 0, 8);
      this.make(L, S, wx, wz, nx, nz, up < 0 ? 0 : D.h + 0.2 + up);
      const note = CRAWL_NOTE0 + i;
      this.pending.push({ kind: 'note', note, sector: S, wall: [nx, nz], pos: [wx + nx * 0.06, 0.85, wz + nz * 0.06] });
      this.built.push({ S, wx, wz, nx, nz, ax, az, note });
    });
  },

  // one duct. u runs along the wall (-half to +half), v out from the wall, y up from the floor
  make(L, S, wx, wz, nx, nz, ceil) {
    const D = CRAWL_DIM, H = D.half, IN = D.inner, HT = D.h, T = D.t, ax = -nz, az = nx;
    const box = (u0, u1, y0, y1, v0, v1, mat, solid) => {
      const xa = wx + ax * u0 + nx * v0, xb = wx + ax * u1 + nx * v1, za = wz + az * u0 + nz * v0, zb = wz + az * u1 + nz * v1;
      if (solid) L.solid(S, Math.min(xa, xb), y0, Math.min(za, zb), Math.max(xa, xb), y1, Math.max(za, zb), mat, SURFACE.METAL);
      else L.geom(S, Math.min(xa, xb), y0, Math.min(za, zb), Math.max(xa, xb), y1, Math.max(za, zb), mat);
    };
    const OUT = IN + T;
    // the shell: its open-sided front wall and its roof (both solid), a steel liner over the room's wall behind it
    box(-H, H, 0, HT + T, IN, OUT, MAT.corrug, true);
    box(-H, H, HT, HT + T, 0, OUT, MAT.corrug, true);
    box(-H, H, 0, HT, 0, 0.04, MAT.steel);
    // the floor inside: a steel grating, and ribs across the underside of the roof
    box(-H, H, 0, 0.02, 0.04, IN, MAT.grating);
    for (let k = 0; k < 5; k++) { const u = -H + (k + 0.5) * (2 * H / 5); box(u - 0.025, u + 0.025, HT - 0.05, HT, 0.04, IN, MAT.rustIron); }
    // the seams on the outside, every metre: flat steel bands up the front and over the roof, a row of bolts on each
    for (let u = -H + 1; u < H - 0.5; u += 1) {
      box(u - 0.03, u + 0.03, 0, HT + T, OUT, OUT + 0.02, MAT.steel);
      box(u - 0.03, u + 0.03, HT + T, HT + T + 0.02, 0, OUT + 0.02, MAT.steel);
      for (let y = 0.2; y < HT; y += 0.35) box(u - 0.012, u + 0.012, y - 0.012, y + 0.012, OUT + 0.02, OUT + 0.035, MAT.rustIron);
    }
    // a hazard-striped kick plate along its foot, and a stencilled service plate by its middle
    box(-H, H, 0, 0.14, OUT, OUT + 0.012, MAT.hazard);
    box(-0.32, 0.32, 0.95, 1.25, OUT, OUT + 0.01, MAT.rubber);
    box(-0.28, 0.28, 0.99, 1.21, OUT + 0.01, OUT + 0.014, MAT.hazard);
    // the mouths: a steel frame standing proud round each end (two posts and a lintel), the bolt holes where the grate was
    for (const s of [-1, 1]) {
      const u0 = s < 0 ? -H - 0.06 : H, u1 = s < 0 ? -H : H + 0.06;
      box(u0, u1, 0, HT + T + 0.04, 0, 0.1, MAT.steel);
      box(u0, u1, 0, HT + T + 0.04, IN - 0.02, OUT + 0.03, MAT.steel);
      box(u0, u1, HT - 0.06, HT + T + 0.04, 0, OUT + 0.03, MAT.steel);
      for (const y of [0.25, 0.75, 1.25]) box(u0 - 0.004 * s, u1 + 0.004 * s, y - 0.02, y + 0.02, IN - 0.06, IN - 0.02, MAT.rubber);
    }
    // the grates: one kicked out flat on the floor beyond the +u end, the other propped against the wall past the -u end
    box(H + 0.25, H + 1.1, 0.01, 0.045, 0.12, IN - 0.08, MAT.grating);
    box(H + 0.25, H + 1.1, 0.01, 0.02, 0.1, 0.14, MAT.steel);
    box(-H - 1.15, -H - 0.3, 0, 1.0, 0.02, 0.06, MAT.grating);
    box(-H - 1.15, -H - 0.3, 0.96, 1.0, 0.02, 0.07, MAT.steel);
    // the riser: a square duct climbing from the roof to the ceiling, banded every metre or so
    if (ceil > HT + T + 0.6) {
      const top = Math.min(ceil - 0.02, 9);
      box(-0.35, 0.35, HT + T, top, 0.04, 0.74, MAT.corrug);
      for (let y = HT + T + 0.5; y < top - 0.2; y += 1.2) box(-0.38, 0.38, y, y + 0.06, 0.02, 0.77, MAT.steel);
    }
    // a caged bulb inside, dim and unsteady, so you can see the way through
    L.light(S, wx + nx * (IN * 0.55), HT - 0.18, wz + nz * (IN * 0.55), LIGHTING.fillColor, 0.75, 2.8, 1, 'bulb', 0.2);
    // the crawl space itself (Player crawls in it), and the floor in and around it kept clear of props
    const xa = wx - ax * H + nx * 0.04, xb = wx + ax * H + nx * IN, za = wz - az * H + nz * 0.04, zb = wz + az * H + nz * IN;
    L.ducts.push({ sector: S, x0: Math.min(xa, xb), z0: Math.min(za, zb), x1: Math.max(xa, xb), z1: Math.max(za, zb), y0: 0, crawlVent: true });
    for (let u = -H - 1.2; u <= H + 1.21; u += 0.8) Dress.gaps.push([S, wx + ax * u + nx * 0.6, 0, wz + az * u + nz * 0.6, 0.9]);
  },

  // the pages go into the pickups last of all (after the name tags and the safes' critters)
  add() { if (this.added) return; this.added = true; for (const p of this.pending) PICKUP_SPOTS.push(p); },

  // the crawl vent you are in right now (null if none)
  inside() {
    if (!Player.inDuct) return null;
    const p = Player.body.pos;
    for (const B of this.built) {
      const u = (p[0] - B.wx) * B.ax + (p[2] - B.wz) * B.az, v = (p[0] - B.wx) * B.nx + (p[2] - B.wz) * B.nz;
      if (Math.abs(u) < CRAWL_DIM.half + 0.3 && v > -0.2 && v < CRAWL_DIM.inner + 0.3) return { B, u };
    }
    return null;
  },
  // how far you are from the nearer mouth, and where that mouth is
  mouth(I) {
    const B = I.B, s = I.u >= 0 ? 1 : -1, H = CRAWL_DIM.half;
    return { d: H - Math.abs(I.u), x: B.wx + B.ax * s * (H + 0.3) + B.nx * 0.6, z: B.wz + B.az * s * (H + 0.3) + B.nz * 0.6 };
  },

  // the first crawl in: a word on how the ducts work; a clank of the steel every time you go in
  update() {
    const I = this.inside(), now = !!I;
    if (now && !this.wasIn) {
      sfx('ventClick', Player.body.pos);
      if (!this.told) { this.told = true; GrabPack.showHint('HIDING IN A DUCT - the Prototype can\'t follow you in here. Keep to the middle: he can still reach into the ends.'); }
    }
    this.wasIn = now;
  },
  reset() { this.wasIn = false; }
};

(() => {
  const place = Puzzles.place;
  Puzzles.place = function (L) { const r = place.apply(this, arguments); CrawlVents.build(L); return r; };
  const init = Gear.init;
  Gear.init = function () { CrawlVents.add(); return init.apply(this, arguments); };
  // inside a crawl vent he only takes you if you are lying in its mouth, right in front of him
  const canCatch = Monster.canCatch;
  Monster.canCatch = function () {
    const I = CrawlVents.inside();
    if (I) { const m = CrawlVents.mouth(I); if (m.d > CRAWL_DIM.mouth || Math.hypot(this.pos[0] - m.x, this.pos[2] - m.z) > 1.6) return false; }
    return canCatch.call(this);
  };
  // and he only sees you in one from close by its mouth, while you are near that end: deeper in, the dark hides you
  const perceive = Monster.perceive;
  Monster.perceive = function () {
    const lx = this.lastSeen[0], ly = this.lastSeen[1], lz = this.lastSeen[2], lt = this.lastSeenTime;
    perceive.call(this);
    if (!this.seesPlayer) return;
    const I = CrawlVents.inside(); if (!I) return;
    const m = CrawlVents.mouth(I);
    if (m.d < CRAWL_DIM.mouth * 1.6 && Math.hypot(this.pos[0] - m.x, this.pos[2] - m.z) < CRAWL_DIM.peek) return;
    this.seesPlayer = false; V3.set(this.lastSeen, lx, ly, lz); this.lastSeenTime = lt;
  };
})();
