// =====================================================================================
// ELEMENT KIT: the CONDUIT's beacons and the things they open, on six floors.
// A BEACON is the player's own triangle beacon model (beacon.glb) bolted to a wall with a lit face over its
// dial: a FLAME (fire), a green LIGHTNING bolt (electric) or a SNOWFLAKE (ice). Fire the CONDUIT into it and
// the hand drinks that element in for 20 s. Each of the six floors has two of them - never all three - and
// two steel closets built against its walls, each shut by what one of those elements undoes:
//   FIRE  - double doors whose two handles are tied together with a big rope bow: burn it and it goes up in
//           flames, burns away, and the doors swing open
//   ICE   - a doorway plugged with rose gel: freeze it with ICE and for GEL_FREEZE seconds it is brittle -
//           swap to the PRESSURE hand, clamp on and blast it apart before it thaws soft again
//   ELECTRIC - a steel roller shutter with an ELECTRIC SCANNER beside it (the hazard plate with cyan pads): fire
//           the CONDUIT hand holding ELECTRIC into it, it reads the jolt, its lamp goes green, and the shutter
//           rolls up. Any other hand, or the CONDUIT holding FIRE or ICE, reads as ERROR
// The two closets chain: the first element's closet holds the floor's second beacon, and the second element's
// closet holds what the floor is hiding (EK_STORE): a fuse you need to leave, or one of the story's notes.
// POWER TERMINALS (two more floors): the same steel store with its roller shutter, worked by the green terminal
// on the wall beside it. Its slot is empty: the floor's POWER CELL stands on a steel stand somewhere else on the
// floor, sealed in a glass case only the PRESSURE hand can crack. Crack it, take the cell, fire a hand into the
// terminal, the cell slides into the slot, the terminal lights up and the shutter rolls up on the floor's lift
// fuse. Placement is automatic: stretches of bare outer wall on that floor, checked clear of
// props, doors and other wall fixtures, kept close together so the puzzle reads as one corner of the room.
// =====================================================================================
// the CONDUIT floors: each level's two beacons and the stores they open (near: where on the floor to look for
// wall first, else its first power node, else its middle). A Better Place's gate scanner already uses the bolt,
// so its stores take flame and snowflake
const ELEMENT_FLOORS = [
  { sector: 1, els: ['FIRE', 'ICE'], near: [172, -202] },
  { sector: 2, els: ['SHOCK', 'FIRE'], near: [24, -80] },
  { sector: 3, els: ['ICE', 'SHOCK'], near: [13.5, -148] },
  { sector: 4, els: ['SHOCK', 'ICE'], near: [-37.5, -306] },
  { sector: 5, els: ['FIRE', 'SHOCK'], near: [7.5, -378] }
];
// the power-terminal floors (a store, its green terminal, and the power cell somewhere else on the floor)
const CELL_FLOORS = [2, 4];
// where on each of those floors to look for the terminal's wall first
const CELL_NEAR = { 2: [-24, -100], 4: [5.5, -306] };
// how long frozen gel stays brittle before it goes soft again (seconds)
const GEL_FREEZE = 14;
// the closet: half its width, its depth out from the wall, height, the doorway's half-width and height
const EK = { W: 0.85, D: 1.15, H: 2.5, DW: 0.5, DH: 2.1, th: 0.08, beacon: 1.5 };
// the second store on each floor, and the power-terminal stores. There are only five notes in the whole game and
// each one is a piece of the story: the night sister's book in the Ward, the programme review in A Better
// Place's secret room, and these three. Every other store holds something you need to get on: a lift fuse.
const EK_NOTE0 = NOTES.length;
NOTES.push(
  { title: 'PRODUCTION ORDER 06-OMNI', stamp: 'VOID', text: 'One unit only. Not for the line.\n\nThe Omni Hand takes every charge a beacon gives - flame, bolt and frost - and holds all three at once. Mr. Smithers wants it fitted to a pack and walking by the end of the month.\n\nFloor Supervisor Loveitz will not sign the coupling sheet. He says a hand that can hold everything will want to.\n\nORDER VOIDED after the night of the transfer. The unit went down to the containment wing in a sealed crate.\nIt is not to come back up.\nMr. Smithers is not to be told where it went.' },
  { title: 'CORE REACTOR - CONTAINMENT LOG', stamp: 'BREACH', text: 'We sealed 1006 in the test capsule under the core and ran the reactor past the red line. The heat was meant to burn the compound out of him.\n\nIt burned the lab instead.\n\nThree days later he came up through the floor grating. Burned black down one side, still smiling. He asked the night crew for the children. By name. Every one of them.\n\nThe core has run hot ever since. He sits by it.\nHe says the warmth reminds him of being held.' },
  { title: 'SUNNYSIDE HOME - ROLL CALL', stamp: 'FINAL', text: 'Fourteen beds. Fourteen names on the doors.\n\nThe transfer sheet says they went up to Sector 06 for "extended play testing". They did not come back to their beds.\n\nIf anyone ever comes for them: the children were told to wait under the dome, where it is warm, and to be good, and to keep quiet.\n\nThey are still waiting.\nThey have been very good.\n\nPlease. Somebody find them.' }
);
// what the second store on each floor holds (ELEMENT_FLOORS order)
const EK_STORE = [
  { kind: 'key', key: 'FUSE_ABP', label: 'FUSE' },        // A Better Place: the freight lift's fuse
  { kind: 'note', note: EK_NOTE0 },                        // the Production Floor: the Omni Hand's order
  { kind: 'key', key: 'FUSE_L3', label: 'LIFT FUSE' },    // the Lower Lab: the freight lift's fuse
  { kind: 'note', note: EK_NOTE0 + 1 },                    // the Core Reactor: 1006 and the capsule
  { kind: 'note', note: EK_NOTE0 + 2 }                     // Sunnyside Home: the children
];
// what the power-terminal stores hold (CELL_FLOORS order): that floor's lift fuse
const EK_CELL_STORE = [{ kind: 'key', key: 'FUSE_L2', label: 'LIFT FUSE' }, { kind: 'key', key: 'FUSE_L4', label: 'LIFT FUSE' }];

const ElementKit = {
  closets: [], beacons: [], said: {}, faces: null, tmp: V3.create(), tmp2: V3.create(), hit: null,

  // ---------- placement (from Level.placeElementSources, after the level's colliders are built) ----------
  place(L) {
    this.closets.length = 0; this.beacons.length = 0;
    this.hit = this.hit || { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null };
    ELEMENT_FLOORS.forEach((F, fi) => {
      const S = F.sector; if (!L.sectors[S]) return;
      const spots = this.findSpots(L, S);
      // seed: the spot nearest the floor's first power node (where you are already working); then the nearest
      // spots at least 3.8 m from everything picked
      const q = L.sources.find(s => s.sector === S), sec = L.sectors[S];
      const sx = F.near ? F.near[0] : q ? q.pos[0] : (sec.min[0] + sec.max[0]) / 2, sz = F.near ? F.near[1] : q ? q.pos[2] : (sec.min[2] + sec.max[2]) / 2;
      spots.sort((a, b) => Math.hypot(a.w[0] - sx, a.w[2] - sz) - Math.hypot(b.w[0] - sx, b.w[2] - sz));
      const pick = [];
      for (const sp of spots) { if (pick.length >= 3) break; if (pick.every(o => Math.hypot(o.w[0] - sp.w[0], o.w[2] - sp.w[2]) > 3.8)) pick.push(sp); }
      if (pick.length < 3) { console.warn('[elementkit] sector ' + S + ': only ' + pick.length + ' wall spots'); return; }
      const [e1, e2] = F.els;
      // the open beacon (first element), the first closet (opened by it) holding the second beacon, and the
      // second closet (opened by that) holding the note
      this.beacons.push(this.addBeacon(L, S, pick[0], e1, null));
      const c1 = this.addCloset(L, S, pick[1], e1, fi * 2);
      this.beacons.push(c1.beacon = this.addBeacon(L, S, pick[1], e2, c1));
      const c2 = this.addCloset(L, S, pick[2], e2, fi * 2 + 1);
      this.stock(c2, EK_STORE[fi], this.local(pick[2], 0, 0.32, 1.02));
    });
    // the power terminals: the store (and its green terminal) near where you work, the cell 6+ m away on the
    // same floor, as near to 12 m off as the walls allow
    CELL_FLOORS.forEach((S, i) => {
      if (!L.sectors[S]) return;
      const away = sp => this.closets.every(C => Math.hypot(C.sp.w[0] - sp.w[0], C.sp.w[2] - sp.w[2]) > 4.2);
      const wide = this.findSpots(L, S, 2.1).filter(away), all = this.findSpots(L, S).filter(away);
      const q = L.sources.find(s => s.sector === S), sec = L.sectors[S];
      const nr = CELL_NEAR[S], sx = nr ? nr[0] : q ? q.pos[0] : (sec.min[0] + sec.max[0]) / 2, sz = nr ? nr[1] : q ? q.pos[2] : (sec.min[2] + sec.max[2]) / 2;
      wide.sort((a, b) => Math.hypot(a.w[0] - sx, a.w[2] - sz) - Math.hypot(b.w[0] - sx, b.w[2] - sz));
      const st = wide[0];
      const far = st && all.filter(sp => Math.hypot(sp.w[0] - st.w[0], sp.w[2] - st.w[2]) > 6).sort((a, b) => Math.abs(Math.hypot(a.w[0] - st.w[0], a.w[2] - st.w[2]) - 12) - Math.abs(Math.hypot(b.w[0] - st.w[0], b.w[2] - st.w[2]) - 12))[0];
      if (!st || !far) { console.warn('[elementkit] sector ' + S + ': no room for a power terminal'); return; }
      const C = this.addCloset(L, S, st, 'CELL', 100 + i);
      this.stock(C, EK_CELL_STORE[i], this.local(st, 0, 0.32, 1.02));
      // the cell stands on a steel stand a little out from its wall, sealed in a glass case: a PRESSURE job
      // (and where the floor has a flight of magnet plates, up on its top ledge)
      const up = HandWork.cellLedge('cell' + i), Q = up ? up.at : this.local(far, 0, 0.62, 0), y0 = up ? up.y0 : far.y0, CW = 0.24, ST = up ? 0.5 : 0.86;
      C.stand = { x: Q[0], y: y0, z: Q[2], h: ST, w: CW, yaw: up ? up.yaw : Math.atan2(far.n[0], far.n[2]) };
      Physics.addBox(Q[0] - 0.2, y0, Q[2] - 0.2, Q[0] + 0.2, y0 + ST, Q[2] + 0.2, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, S);
      const gc = L.breakable(S, Q[0] - CW, y0 + ST, Q[2] - CW, Q[0] + CW, y0 + ST + 0.52, Q[2] + CW, 'glass');
      L.namedPanels['cellcase' + i] = gc; C.stand.glass = gc;
      PICKUP_SPOTS.push({ kind: 'key', key: C.socket.cellKey, label: 'POWER CELL', sector: S, pos: [Q[0], y0 + ST + 0.02, Q[2]], lockIf: 'panel:cellcase' + i });
    });
  },
  // put a store's contents on its little shelf (shut in until the store opens)
  stock(C, item, P) {
    C.item = item; if (item.kind === 'note') C.note = item.note;
    PICKUP_SPOTS.push(Object.assign({ sector: C.sector, pos: [P[0], P[1], P[2]], lockIf: 'ekit:' + C.id }, item));
  },
  // the store a power cell opens, from its key
  cellStore(key) { return this.closets.find(C => C.socket && C.socket.cellKey === key) || null; },
  // a point in a spot's own frame: u along the wall, v out of it, y up from its floor
  local(sp, u, v, y, o) {
    o = o || V3.create();
    return V3.set(o, sp.w[0] + sp.t[0] * u + sp.n[0] * v, sp.y0 + y, sp.w[2] + sp.t[2] * u + sp.n[2] * v);
  },
  // an axis-aligned box from two corners given in a spot's frame
  box(sp, u0, u1, v0, v1, y0, y1) {
    const a = this.local(sp, u0, v0, y0, V3.create()), b = this.local(sp, u1, v1, y1, V3.create());
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])];
  },
  // stretches of bare wall round the floor's outer walls: a straight wall at least 2.9 m wide behind, the floor
  // flat, 2.6 m of headroom, and nothing in the 2.9 x 2.3 m in front of it (props, rails, doors, fixtures)
  // (reach: how far along the wall to its right it must also be clear and straight - a power terminal needs more)
  findSpots(L, S, reach, left) {
    const R2 = Math.max(1.45, reach || 0), L2 = Math.max(1.45, left || 0);
    const sec = L.sectors[S], out = [], hit = this.hit, P = this.tmp, D = this.tmp2;
    const ray = (x, y, z, dx, dy, dz, len, mask) => { V3.set(P, x, y, z); V3.set(D, dx, dy, dz); return Physics.raycast(P, D, len, mask || LAYER.SOLID, hit) ? hit.t : -1; };
    const fixtures = [L.receptacles, L.sources, L.levers, L.elements, L.lockers, L.tapes, L.steam, L.vents];
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const tx = nz, tz = -nx;
      const along0 = nx ? sec.min[2] : sec.min[0], along1 = nx ? sec.max[2] : sec.max[0];
      const edge = nx > 0 ? sec.min[0] : nx < 0 ? sec.max[0] : nz > 0 ? sec.min[2] : sec.max[2];
      for (let a = along0 + 2.2; a <= along1 - 2.2; a += 0.75) {
        const sx = nx ? edge + nx * 2.4 : a, sz = nz ? edge + nz * 2.4 : a;
        if (L.sectorAt(sx, sz) !== S) continue;
        // the floor in front of it
        const fd = ray(sx, 2.0, sz, 0, -1, 0, 3.0); if (fd < 0) continue;
        const y0 = 2.0 - fd; if (Math.abs(y0) > 0.6) continue;
        // the wall: straight back from here, the same distance at both ends of the closet and at three heights
        const wd = ray(sx, y0 + 1.2, sz, -nx, 0, -nz, 3.2); if (wd < 0 || !(hit.normal[0] * nx + hit.normal[2] * nz > 0.9)) continue;
        let ok = true;
        for (const u of [-L2, -1.45, 0, 1.45, R2]) for (const hy of [0.4, 1.4, 2.45]) {
          const d = ray(sx + tx * u, y0 + hy, sz + tz * u, -nx, 0, -nz, 3.2);
          if (d < 0 || Math.abs(d - wd) > 0.06) { ok = false; break; }
        }
        if (!ok) continue;
        const wx = sx - nx * wd, wz = sz - nz * wd;
        // headroom
        if (ray(wx + nx * 0.6, y0 + 0.3, wz + nz * 0.6, 0, 1, 0, 2.4) >= 0) continue;
        // clear in front: rays along the wall at several depths and heights, and out from the wall
        for (const v of [0.12, 0.6, 1.1, 1.7, 2.3]) for (const hy of [0.25, 1.1, 2.0]) {
          if (ray(wx + nx * v - tx * (L2 + 0.05), y0 + hy, wz + nz * v - tz * (L2 + 0.05), tx, 0, tz, 0.1 + L2 + R2, LAYER.SOLID | LAYER.GRAB_RECEPTACLE) >= 0) { ok = false; break; }
        }
        if (!ok) continue;
        for (const u of [0.05 - L2, -1.4, 0, 1.4, R2 - 0.05]) if (ray(wx + tx * u + nx * 0.05, y0 + 1.0, wz + tz * u + nz * 0.05, nx, 0, nz, 2.3, LAYER.SOLID | LAYER.GRAB_RECEPTACLE) >= 0) { ok = false; break; }
        if (!ok) continue;
        // away from doors (their whole span) and from every other wall fixture
        if (L.doors.some(d => { const cx = d.axis === 'z' ? clamp(wx, Math.min(d.a, d.b), Math.max(d.a, d.b)) : d.line, cz = d.axis === 'z' ? d.line : clamp(wz, Math.min(d.a, d.b), Math.max(d.a, d.b)); return Math.hypot(wx - cx, wz - cz) < 2.8 || Math.hypot(wx + tx * R2 - cx, wz + tz * R2 - cz) < 1.6; })) continue;
        if (fixtures.some(arr => arr && arr.some(o => o.pos && Math.hypot(o.pos[0] - wx, o.pos[2] - wz) < 2.4))) continue;
        out.push({ w: V3.create(wx, y0, wz), n: V3.create(nx, 0, nz), t: V3.create(tx, 0, tz), y0 });
      }
    }
    return out;
  },
  addBeacon(L, S, sp, el, closet) {
    const y = 1.45;
    const o = L.elementSource(S, sp.w[0], sp.y0 + y, sp.w[2], sp.n[0], sp.n[2], el);
    o.kit = true; o.closet = closet;
    return o;
  },
  addCloset(L, S, sp, el, id) {
    const K = EK, C = { id, sector: S, sp, el, open: 0, opening: false, burnT: -1, rollT: 0, cols: [], blocker: null, gel: null, socket: null, beacon: null, note: -1, item: null, stand: null };
    const solid = (u0, u1, v0, v1, y0, y1) => { const b = this.box(sp, u0, u1, v0, v1, y0, y1); const c = Physics.addBox(b[0], b[1], b[2], b[3], b[4], b[5], LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, S); C.cols.push(c); return c; };
    solid(-K.W, -K.W + K.th, 0, K.D, 0, K.H); solid(K.W - K.th, K.W, 0, K.D, 0, K.H);       // the sides
    solid(-K.W, K.W, 0, K.D, K.H - 0.1, K.H);                                              // the roof
    solid(-K.W, -K.DW, K.D - K.th, K.D, 0, K.H); solid(K.DW, K.W, K.D - K.th, K.D, 0, K.H); // the jambs
    solid(-K.DW, K.DW, K.D - K.th, K.D, K.DH, K.H);                                        // the header
    if (el === 'ICE') {
      // the gel plug fills the doorway and bulges out past it (a breakable: the PRESSURE hand's latch-and-blast
      // works on it once it is frozen)
      const b = this.box(sp, -K.DW, K.DW, K.D - 0.22, K.D + 0.14, 0, K.DH);
      C.gel = C.blocker = L.breakable(S, b[0], b[1], b[2], b[3], b[4], b[5], 'gel');
      C.gel.frozenT = 0; C.gel.kit = C;
    } else {
      const b = this.box(sp, -K.DW, K.DW, K.D - K.th - 0.02, K.D + 0.03, 0, K.DH);
      C.blocker = Physics.addBox(b[0], b[1], b[2], b[3], b[4], b[5], LAYER.WORLD_STATIC, el === 'FIRE' ? SURFACE.WOOD : SURFACE.METAL, -1, true, S);
      C.blocker.kind = 'ekit'; C.blocker.ref = C;
      if (el === 'SHOCK' || el === 'CELL') {
        // SHOCK: the electric scanner on the wall beside the shutter (it reads the CONDUIT holding ELECTRIC);
        // CELL: the green power terminal, its slot waiting for the floor's power cell
        const p = this.local(sp, K.W + (el === 'CELL' ? 0.62 : 0.5), 0, 1.3);
        const r = L.receptacle(S, p[0], p[1], p[2], sp.n[0], sp.n[2], true, [], 'EKIT:' + id, el === 'CELL' ? 'POWER TERMINAL' : 'SHUTTER');
        if (el === 'SHOCK') r.charge = true;
        else { r.cellKey = 'CELL_' + id; r.cellT = -1; }
        if (!r.collider.dynamic) { r.collider.dynamic = true; Physics.dynamicIds.push(r.collider.id); }
        C.socket = r;
      }
    }
    this.closets.push(C);
    return C;
  },

  // ---------- state ----------
  reset() {
    this.said = {};
    for (const C of this.closets) {
      C.open = 0; C.opening = false; C.burnT = -1; C.rollT = 0;
      if (C.blocker && C.el !== 'ICE') C.blocker.enabled = true;
      if (C.gel) C.gel.frozenT = 0;
      if (C.socket) { C.socket.powered = false; if (C.socket.cellKey) C.socket.cellT = -1; }
    }
  },
  sync() {
    // after a checkpoint load: a closet whose contents are gone, or whose beacon has been used, stays open
    for (const C of this.closets) {
      const opened = C.gel ? C.gel.broken : C.socket ? C.socket.powered : false;
      const noteTaken = !!C.item && Gear.pickups.some(p => p.lockIf === 'ekit:' + C.id && p.taken);
      if (opened || noteTaken) { this.openNow(C); if (C.socket && C.socket.cellKey && C.socket.powered) C.socket.cellT = 9; }
    }
  },
  openNow(C) { C.open = 1; C.opening = false; C.burnT = 2; C.rollT = 1; if (C.blocker && C.el !== 'ICE') C.blocker.enabled = false; if (C.gel && !C.gel.broken) { C.gel.broken = true; C.gel.collider.enabled = false; } },
  isOpen(id) { const C = this.closets.find(c => c.id === +id); return !!C && (C.gel ? C.gel.broken : C.open > 0.7); },

  // ---------- the hands ----------
  // Game.action 'EKIT:<id>': a charge socket by a shutter was powered
  action(id) {
    const C = this.closets.find(c => c.id === +id); if (!C || C.opening || C.open > 0) return;
    C.opening = true; sfx('grind', C.socket.pos); sfx('doorStart', C.socket.pos);
    GrabPack.showHint('THE SHUTTER ROLLS UP');
  },
  // a hand landing on a rope-tied door or a shutter without the element that opens it
  handHit(h, C) {
    if (!C) return;
    sfx('thump', h.pos);
    if (C.el === 'FIRE') GrabPack.showHint(C.burnT >= 0 ? 'IT\'S BURNING - stand back' : 'TIED SHUT WITH A ROPE BOW - burn it: charge the CONDUIT at a FIRE beacon (the flame face)');
    else if (C.el === 'CELL') GrabPack.showHint('STEEL SHUTTER - its green POWER TERMINAL is empty: find the POWER CELL (it is up on a ledge, over the magnet plates) and fire a hand into the terminal');
    else if (C.el === 'SCAN') { GrabPack.showHint('PALM VAULT - it wants both your prints at once: blue hand on the blue scanner, red hand on the red one'); return; }
    else GrabPack.showHint('STEEL SHUTTER - the ELECTRIC SCANNER beside it (the yellow plate) reads only the CONDUIT hand in ELECTRIC mode: charge it at the green-bolt beacon');
    this.tell(C);
  },
  // a gel plug hit by a hand that is not a PRESSURE blast on frozen gel
  gelHit(b, pos) {
    sfx('handHitFlesh', pos); sfx('gelSquelch', pos);
    if (Gel.hit(b)) return;
    GrabPack.showHint(b.frozenT > 0 ? 'FROZEN SOLID - swap to the PRESSURE hand, clamp on and blast it before it thaws'
      : 'ROSE GEL - it just swallows the hit. Freeze it with the CONDUIT (ICE beacon, the snowflake) first');
    if (b.kit) this.tell(b.kit);
  },
  // the CONDUIT let its element go at pos (Gear.elementBurst): FIRE lights rope bows, ICE freezes gel plugs
  burst(el, pos) {
    let n = 0;
    for (const C of this.closets) {
      if (C.open > 0 || C.opening) continue;
      const P = this.local(C.sp, 0, EK.D + 0.06, 1.15, this.tmp);
      if (V3.dist(P, pos) > 1.9) continue;
      if (el === 'FIRE' && C.el === 'FIRE' && C.burnT < 0) {
        C.burnT = 0; n++; sfx('flameBurst', P); Lights.pulse(P, 1.0, 0.5, 0.15, 5, 4, 0.6, 0);
        GrabPack.showHint('THE ROPE GOES UP IN FLAMES');
        if (!this.said.burn) { this.said.burn = true; Dialogue.say('THIMBLE', 'Whoa - look at it go! Give it a second to burn through, bud.', DLG_BARK); }
      } else if (el === 'FIRE' && C.el === 'ICE') { sfx('steamHiss', P); GrabPack.showHint('THE GEL JUST HISSES - fire won\'t shift it. It needs ICE'); n++; }
      else if (el === 'ICE' && C.el === 'ICE' && C.gel && !C.gel.broken) {
        C.gel.frozenT = GEL_FREEZE; n++; sfx('iceBurst', P); Particles.burst(P, 20, 'steam');
        GrabPack.showHint('FROZEN SOLID - swap to the PRESSURE hand and blast it apart before it thaws (' + GEL_FREEZE + ' s)');
        if (!this.said.freeze) { this.said.freeze = true; Dialogue.say('THIMBLE', 'Now, quick - the PRESSURE hand! Clamp on, build it up and let it go. Frozen gel shatters like glass.', DLG_TEACH); }
      } else if (el === 'ICE' && C.el === 'FIRE') { GrabPack.showHint('FROST ON THE ROPE - that won\'t untie it. It needs FIRE'); n++; }
    }
    return n;
  },
  // Thimble explains each kind of lock once
  tell(C) {
    const k = 'k' + C.el; if (this.said[k]) return; this.said[k] = true;
    const line = C.el === 'FIRE' ? 'Somebody tied those doors shut with a great big bow. Rope burns, bud - find the beacon with the flame on it.'
      : C.el === 'ICE' ? 'That\'s rose gel, plugging the whole doorway. Freeze it with the snowflake beacon, then smash it with the PRESSURE hand before it goes soft.'
        : C.el === 'CELL' ? 'A shutter on a power terminal, and the terminal\'s slot is empty. There\'s a power cell on this floor somewhere, bud, up high, over those magnets. Starby can sniff it out.'
          : 'A shutter with a scanner on it. The beacon with the green lightning bolt - charge up and let the scanner read the jolt.';
    Dialogue.say('THIMBLE', line, DLG_TEACH);
  },

  // ---------- per frame ----------
  update(dt) {
    const b = Player.body.pos, st = Streaming.current;
    for (const C of this.closets) {
      // the rope burns for 1.8 s, then the doors swing open
      if (C.burnT >= 0 && C.burnT < 2) {
        C.burnT += dt;
        if (Streaming.visible[C.sector] && gameRng() < 0.6) { const P = this.local(C.sp, (gameRng() - 0.5) * 0.3, EK.D + 0.08, 1.05 + gameRng() * 0.25, this.tmp); Particles.burst(P, 1, gameRng() < 0.8 ? 'flame' : 'ember'); if (gameRng() < 0.2) Particles.burst(P, 1, 'steam'); }
        if (C.burnT < 1.8) { const P = this.local(C.sp, 0, EK.D + 0.3, 1.15, this.tmp); Lights.pulse(P, 1.0, 0.5, 0.12, 1.6 + gameRng(), 3, 0.05, 0); }
        if (C.burnT >= 1.8 && !C.opening && C.open === 0) { C.opening = true; sfx('creak', this.local(C.sp, 0, EK.D, 1.0, this.tmp)); GrabPack.showHint('THE ROPE BURNS AWAY - the doors swing open'); }
      }
      // a power cell sliding into its terminal: when it has seated, the terminal wakes and the shutter goes
      const r = C.socket;
      if (r && r.cellKey && r.powered && r.cellT >= 0 && r.cellT < 9) {
        const was = r.cellT; r.cellT += dt;
        if (was < 1.1 && r.cellT >= 1.1) { sfx('clamp', r.pos); sfx('click', r.pos); Particles.burst(r.pos, 6, 'spark'); }
        if (was < 1.6 && r.cellT >= 1.6) { sfx('power', r.pos); sfx('fuseHum', r.pos); Lights.pulse(r.pos, 0.5, 1.0, 0.3, 2.5, 3, 0.4, 0); Game.action(r.action); }
      }
      if (C.opening) {
        C.open = Math.min(1, C.open + dt / (C.el === 'SHOCK' || C.el === 'CELL' || C.el === 'SCAN' ? 1.4 : 0.9));
        if (C.open > 0.5 && C.blocker && C.blocker.enabled) C.blocker.enabled = false;
        if (C.open >= 1) C.opening = false;
      }
      // frozen gel thaws back to soft
      if (C.gel && !C.gel.broken && C.gel.frozenT > 0) {
        C.gel.frozenT = Math.max(0, C.gel.frozenT - dt);
        if (C.gel.frozenT === 0) { const P = this.local(C.sp, 0, EK.D, 1.0, this.tmp); sfx('steamHiss', P); if (st === C.sector) GrabPack.showHint('THE GEL THAWED - soft again. Freeze it and be quicker'); }
      }
      if (C.gel && C.gel.broken && C.open < 1) C.open = 1;
      // Thimble points the closets out the first time you come near
      if (C.el !== 'SCAN' && C.sector === st && !this.said['near' + C.id] && !Game.cutsceneActive()) {
        const P = this.local(C.sp, 0, EK.D + 1.2, 0, this.tmp);
        if (Math.hypot(b[0] - P[0], b[2] - P[2]) < 4.5 && C.open === 0) { this.said['near' + C.id] = true; this.tell(C); }
      }
    }
  },

  // ---------- drawing ----------
  // the beacon faces: round lit canvases, one per element, laid over the beacon's dial
  // Source: [ASSUMED] beacon face colours, matching the CONDUIT's own screen: electric rgb(92,207,85) (#5ccf55),
  // fire rgb(226,85,42) (#e2552a), ice rgb(92,198,226) (#5cc6e2); cream sign rgb(255,247,232) (#fff7e8); dark
  // face ink electric rgb(47,107,42) (#2f6b2a), fire rgb(122,42,16) (#7a2a10), ice rgb(42,106,128) (#2a6a80);
  // rim rgb(40,42,46) (#282a2e)
  face(el) {
    if (!this.faces) this.faces = {};
    if (this.faces[el] !== undefined) return this.faces[el];
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const c = cv.getContext('2d'), cx = 64, cy = 64;
    const bg = { SHOCK: 'rgb(92,207,85)', FIRE: 'rgb(226,85,42)', ICE: 'rgb(92,198,226)' }[el];
    const ec = { SHOCK: 'rgb(47,107,42)', FIRE: 'rgb(122,42,16)', ICE: 'rgb(42,106,128)' }[el], ink = 'rgb(255,247,232)';
    c.beginPath(); c.arc(cx, cy, 62, 0, Math.PI * 2); c.fillStyle = 'rgb(40,42,46)'; c.fill();
    c.beginPath(); c.arc(cx, cy, 55, 0, Math.PI * 2); c.fillStyle = bg; c.fill();
    c.fillStyle = ink; c.strokeStyle = ink; c.lineCap = 'round';
    c.beginPath();
    if (el === 'FIRE') { c.moveTo(cx, cy - 40); c.bezierCurveTo(cx + 32, cy - 10, cx + 32, cy + 32, cx, cy + 34); c.bezierCurveTo(cx - 32, cy + 32, cx - 32, cy - 4, cx - 11, cy - 19); c.quadraticCurveTo(cx - 6, cy - 4, cx, cy - 40); c.fill(); }
    else if (el === 'SHOCK') { c.moveTo(cx + 7, cy - 40); c.lineTo(cx - 21, cy + 4); c.lineTo(cx - 2, cy + 4); c.lineTo(cx - 9, cy + 38); c.lineTo(cx + 23, cy - 8); c.lineTo(cx + 4, cy - 8); c.closePath(); c.fill(); }
    else { c.lineWidth = 7; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.moveTo(cx - Math.cos(a) * 38, cy - Math.sin(a) * 38); c.lineTo(cx + Math.cos(a) * 38, cy + Math.sin(a) * 38); } c.stroke(); c.beginPath(); c.arc(cx, cy, 17, 0, Math.PI * 2); c.fill(); }
    // its little face
    c.fillStyle = ec; c.fillRect(cx - 10, cy + 2, 5, 7); c.fillRect(cx + 5, cy + 2, 5, 7);
    c.strokeStyle = ec; c.lineWidth = 3.5; c.beginPath(); c.arc(cx, cy + 11, 8, 0.2, Math.PI - 0.2); c.stroke();
    this.faces[el] = Gear.canvasQuad ? Gear.canvasQuad(cv, 'beacon-' + el, 1.0, true) : null;
    return this.faces[el];
  },
  // a beacon on the wall (Game.submitPuzzles draws every element source through here)
  drawBeacon(o) {
    const R = RenderQueue, n = o.n, A = Models.get('beacon'), t = Game.time, m = _ek.m;
    const X = V3.cross(_ek.x, _ek.up, n); V3.normalize(X, X);
    const col = { SHOCK: [0.36, 0.81, 0.33], FIRE: [0.89, 0.33, 0.16], ICE: [0.36, 0.78, 0.89] }[o.el];
    const k = EK.beacon, P = o.pos;
    let front = 0.06;
    if (A) {
      basisMatrix(m, P, X, _ek.up, n, k, k, k);
      const it = AssetQueue.push(A, m, true);
      if (it) { it.emis[0] = col[0] * 0.04; it.emis[1] = col[1] * 0.04; it.emis[2] = col[2] * 0.04; }
      front = Models.depth('beacon') * k + 0.004;
    } else if (Props.beacon(P, n, o.el, 0.7, t)) {
      // (no beacon model: the reference's hazard plate - see Props.beacon - with its own emblem in the core)
      front = -1;
    } else {
      // (no beacon model: a signal lamp of our own) a grey steel backplate bolted to the wall, a yellow-painted
      // drum standing out of it, a steel bezel round a dark dial, the conduit that feeds it running down into the
      // floor
      const yaw = Math.atan2(n[0], n[2]), dn = V3.set(_ek.b, 0, -1, 0);
      let q = R.trs('box', MAT.paintMetal, P[0] + n[0] * 0.025, P[1], P[2] + n[2] * 0.025, yaw, 0, 0, 0.66, 0.66, 0.05);
      if (q) { q.tint[0] = 0.5; q.tint[1] = 0.52; q.tint[2] = 0.55; }
      for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        V3.addScaled(_ek.p, P, X, u * 0.27); _ek.p[1] += v * 0.27; V3.addScaled(_ek.p, _ek.p, n, 0.055);
        R.trs('sphereLow', MAT.steel, _ek.p[0], _ek.p[1], _ek.p[2], 0, 0, 0, 0.02, 0.02, 0.02, false);
      }
      V3.addScaled(_ek.p, P, n, 0.05);
      q = R.push('cyl', MAT.paint, true); if (q) { basisMatrix(q.model, _ek.p, X, n, dn, 0.25, 0.13, 0.25); q.tint[0] = 1.45; q.tint[1] = 1.12; q.tint[2] = 0.25; }
      V3.addScaled(_ek.p, P, n, 0.175);
      q = R.push('cyl', MAT.rubber, false); if (q) basisMatrix(q.model, _ek.p, X, n, dn, 0.19, 0.012, 0.19);
      V3.addScaled(_ek.p, P, n, 0.18);
      q = R.push('torus', MAT.paintMetal, false); if (q) { basisMatrix(q.model, _ek.p, X, n, dn, 0.215, 0.215, 0.215); q.tint[0] = 0.7; q.tint[1] = 0.72; q.tint[2] = 0.75; }
      V3.addScaled(_ek.p, P, n, 0.03); _ek.p[1] -= 0.33; V3.copy(_ek.a, _ek.p); _ek.a[1] = 0;
      R.seg('cylLow', MAT.rustIron, _ek.a, _ek.p, 0.035, false);
      front = 0.195;
    }
    // the face over its dial, softly pulsing
    const F = front < 0 ? null : this.face(o.el);
    if (F) {
      V3.addScaled(_ek.p, P, n, front); V3.scale(_ek.b, n, -1);
      const d = 0.175 * k;
      basisMatrix(m, _ek.p, X, _ek.up, _ek.b, d, d, 1);
      const q = AssetQueue.push(F, m, false);
      if (q) { const g = 0.85 + 0.15 * Math.sin(t * 3 + P[0]); q.tint[0] = q.tint[1] = q.tint[2] = g; }
    }
    // the light it throws on the wall round it
    if (gameRng() < 0.5) { V3.addScaled(_ek.p, P, n, 0.5); Lights.pulse(_ek.p, col[0], col[1], col[2], 1.4, 2.6, 0.08, 0); }
    if (o.el === 'FIRE' && gameRng() < 0.08) { V3.addScaled(_ek.p, P, n, Math.abs(front) + 0.05); Particles.burst(_ek.p, 1, 'spark'); }
    if (o.el === 'ICE' && gameRng() < 0.05) { V3.addScaled(_ek.p, P, n, Math.abs(front) + 0.05); _ek.p[1] -= 0.25; Particles.burst(_ek.p, 1, 'steam'); }
  },
  // the power cell's stand: a weighted steel foot, a square column with a hazard collar, and a top plate with a
  // rubber mat and a cradle ring the cell stands in; the glass case over it draws itself (a Level breakable).
  // A little lamp on the column glows blue while the cell is still on it.
  drawStand(R, S, t) {
    const x = S.x, y = S.y, z = S.z, h = S.h, yw = S.yaw;
    const box = (mat, cy, sx, sy, sz, col) => { const q = R.trs('box', mat, x, y + cy, z, yw, 0, 0, sx, sy, sz); if (q && col) { q.tint[0] = col[0]; q.tint[1] = col[1]; q.tint[2] = col[2]; } return q; };
    box(MAT.paintMetal, 0.04, 0.5, 0.08, 0.5, [0.28, 0.29, 0.31]);
    box(MAT.steel, h * 0.5, 0.28, h - 0.1, 0.28, [0.62, 0.63, 0.66]);
    box(MAT.hazard, h * 0.72, 0.3, 0.07, 0.3);
    box(MAT.steel, h - 0.02, 0.5, 0.04, 0.5, [0.7, 0.71, 0.75]);
    box(MAT.rubber, h + 0.005, 0.42, 0.01, 0.42, [0.14, 0.14, 0.15]);
    const ring = R.push('torus', MAT.steel, false);
    if (ring) { ringMatrix(ring.model, V3.set(_ek.p, x, y + h + 0.02, z), PC_UP, 0.1); ring.tint[0] = 0.55; ring.tint[1] = 0.56; ring.tint[2] = 0.6; }
    const has = S.glass && !Gear.pickups.some(p => p.taken && p.key && p.key.indexOf('CELL') === 0 && Math.abs(p.pos[0] - x) < 0.05 && Math.abs(p.pos[2] - z) < 0.05);
    const c = Math.cos(yw), sn = Math.sin(yw);
    const lamp = R.trs('sphereLow', MAT.screen, x + sn * 0.145, y + h * 0.45, z + c * 0.145, 0, 0, 0, 0.02, 0.02, 0.02, false);
    if (lamp) { const k = has ? 1.2 + 0.5 * Math.sin(t * 3) : 0.05; lamp.tint[0] = 0.3; lamp.tint[1] = 0.8; lamp.tint[2] = 1.0; lamp.emis[0] = 0.2 * k; lamp.emis[1] = 1.0 * k; lamp.emis[2] = 1.5 * k; }
  },
  submit(vis) {
    const R = RenderQueue, K = EK, t = Game.time;
    for (const C of this.closets) {
      if (!vis[C.sector]) continue;
      if (C.stand) this.drawStand(R, C.stand, t);
      const sp = C.sp, yaw = Math.atan2(sp.n[0], sp.n[2]);
      // a box given in the closet's frame
      const bx = (mat, u0, u1, v0, v1, y0, y1, col, emis) => {
        const p = this.local(sp, (u0 + u1) / 2, (v0 + v1) / 2, (y0 + y1) / 2, _ek.p);
        const q = R.trs('box', mat, p[0], p[1], p[2], yaw, 0, 0, Math.abs(u1 - u0), Math.abs(y1 - y0), Math.abs(v1 - v0));
        if (q && col) { q.tint[0] = col[0]; q.tint[1] = col[1]; q.tint[2] = col[2]; }
        if (q && emis) { q.emis[0] = emis[0]; q.emis[1] = emis[1]; q.emis[2] = emis[2]; }
        return q;
      };
      // the steel closet: sides, roof, jambs and header, a hazard stripe and a lamp in the element's colour
      const steel = [0.62, 0.63, 0.66], dark = [0.32, 0.33, 0.35];
      bx(MAT.steel, -K.W, -K.W + K.th, 0, K.D, 0, K.H, steel); bx(MAT.steel, K.W - K.th, K.W, 0, K.D, 0, K.H, steel);
      bx(MAT.steel, -K.W, K.W, 0, K.D, K.H - 0.1, K.H, dark);
      bx(MAT.steel, -K.W, -K.DW, K.D - K.th, K.D, 0, K.H, steel); bx(MAT.steel, K.DW, K.W, K.D - K.th, K.D, 0, K.H, steel);
      bx(MAT.steel, -K.DW, K.DW, K.D - K.th, K.D, K.DH, K.H, steel);
      bx(MAT.hazard, -K.W, K.W, K.D - 0.01, K.D + 0.01, K.H - 0.2, K.H - 0.1);
      bx(MAT.steel, -K.W + K.th, K.W - K.th, 0.02, 0.06, 0, K.H - 0.1, dark);                  // its back panel
      bx(MAT.steel, -K.W + K.th, K.W - K.th, 0, K.D - K.th, 0, 0.04, dark);                    // its floor plate
      const lc = { SHOCK: [0.36, 0.81, 0.33], FIRE: [0.89, 0.33, 0.16], ICE: [0.36, 0.78, 0.89], CELL: [0.85, 0.8, 0.2], SCAN: [0.8, 0.8, 0.85] }[C.el], on = C.open > 0 ? 0.3 : 1.2 + 0.4 * Math.sin(t * 3);
      if (C.el !== 'SCAN') bx(MAT.screen, -0.08, 0.08, K.D, K.D + 0.04, K.DH + 0.12, K.DH + 0.26, lc, [lc[0] * on, lc[1] * on, lc[2] * on]);
      // the little shelf its contents sit on
      if (C.item) bx(MAT.wood, -0.3, 0.3, 0.06, 0.45, 0.94, 0.98, [0.7, 0.55, 0.4]);
      if (C.el === 'FIRE') this.drawRopeDoors(C, bx);
      else if (C.el === 'SHOCK' || C.el === 'CELL' || C.el === 'SCAN') {
        // the roller shutter: slats that roll up into a drum under the header
        const up = C.open * K.DH, h = K.DH - up;
        if (h > 0.02) for (let y = up; y < K.DH - 0.01; y += 0.12) bx(C.el === 'SCAN' ? MAT.paintMetal : MAT.steel, -K.DW, K.DW, K.D - 0.05, K.D - 0.01, y, Math.min(K.DH, y + 0.11), y + 0.12 > K.DH ? dark : [0.55, 0.56, 0.58]);
        bx(MAT.rustIron, -K.DW, K.DW, K.D - 0.16, K.D - 0.02, K.DH - 0.14, K.DH, [0.5, 0.45, 0.4]);
      } else if (C.gel && !C.gel.broken) this.drawGel(C, bx);
    }
  },
  // FIRE: two wooden doors, a steel pull handle on each, and a fat rope bow tied round both handles
  drawRopeDoors(C, bx) {
    const K = EK, R = RenderQueue, sp = C.sp, sw = C.open * 1.35, wood = [0.78, 0.58, 0.4];
    for (const s of [-1, 1]) {
      // each door hinges at its outer jamb and swings out into the room
      const hu = s * K.DW, w = K.DW, a = sw;
      const cu = hu - s * Math.cos(a) * w / 2, cv = K.D + Math.sin(a) * w / 2;
      const p = this.local(sp, cu, cv, K.DH / 2, _ek.p);
      const yaw = Math.atan2(sp.n[0], sp.n[2]) + s * a;
      const q = R.trs('box', MAT.wood, p[0], p[1], p[2], yaw, 0, 0, w - 0.01, K.DH - 0.02, 0.06); if (q) { q.tint[0] = wood[0]; q.tint[1] = wood[1]; q.tint[2] = wood[2]; }
      // the handle: a vertical steel bar near the middle edge
      const hu2 = hu - s * Math.cos(a) * (w - 0.1), hv = K.D + Math.sin(a) * (w - 0.1) + Math.cos(a) * 0.06;
      this.local(sp, hu2, hv, 0.9, _ek.a); this.local(sp, hu2, hv, 1.4, _ek.b);
      const hb = R.seg('cyl', MAT.steel, _ek.a, _ek.b, 0.018, false); if (hb) { hb.tint[0] = hb.tint[1] = hb.tint[2] = 0.85; }
    }
    // the rope bow round both handles: a wrap of loops, two big loops and two tails; it blackens, shrinks and
    // drops away as it burns
    if (C.burnT >= 1.8 || C.open > 0) return;
    const b = Math.max(0, C.burnT), k = 1 - Math.min(1, b / 1.8), char = Math.min(1, b / 1.2);
    const rope = [1.45 - char * 1.3, 1.2 - char * 1.1, 0.75 - char * 0.7], glow = b > 0 ? 1.5 * (1 - char * 0.5) : 0;
    const v = K.D + 0.1, y = 1.15;
    const ring = (u, yy, r, ax) => { const q = R.push('torus', MAT.wood, false); if (q) { this.local(sp, u, v, yy, _ek.p); ringMatrix(q.model, _ek.p, ax, r); q.model[4] *= 0.55; q.model[5] *= 0.55; q.model[6] *= 0.55; q.tint[0] = rope[0]; q.tint[1] = rope[1]; q.tint[2] = rope[2]; if (glow) { q.emis[0] = glow; q.emis[1] = glow * 0.35; q.emis[2] = 0.05; } } };
    // the rope across from handle to handle, and the wrap round it in the gap (rings round the line)
    this.local(sp, -K.DW + 0.1, v - 0.04, y, _ek.a); this.local(sp, K.DW - 0.1, v - 0.04, y, _ek.p);
    { const q = R.seg('cyl', MAT.wood, _ek.a, _ek.p, 0.03 * k + 0.008, false); if (q) { q.tint[0] = rope[0]; q.tint[1] = rope[1]; q.tint[2] = rope[2]; if (glow) { q.emis[0] = glow; q.emis[1] = glow * 0.35; q.emis[2] = 0.05; } } }
    V3.copy(_ek.x, sp.t);
    for (let i = -3; i <= 3; i++) ring(i * 0.04, y, 0.07 * k + 0.012, _ek.x);
    // the bow's two loops and tails, facing you
    V3.copy(_ek.b, sp.n);
    if (k > 0.15) {
      for (const s of [-1, 1]) {
        const q = R.push('torus', MAT.wood, false);
        if (q) { this.local(sp, s * 0.17 * k, v + 0.02, y + 0.04, _ek.p); ringMatrix(q.model, _ek.p, _ek.b, 0.13 * k); q.model[0] *= 1.4; q.model[1] *= 1.4; q.model[2] *= 1.4; q.tint[0] = rope[0]; q.tint[1] = rope[1]; q.tint[2] = rope[2]; if (glow) { q.emis[0] = glow; q.emis[1] = glow * 0.35; q.emis[2] = 0.05; } }
        this.local(sp, s * 0.03, v + 0.02, y - 0.02, _ek.a); this.local(sp, s * 0.16 * k, v + 0.03, y - 0.42 * k, _ek.p);
        const tl = R.seg('cyl', MAT.wood, _ek.a, _ek.p, 0.024, false); if (tl) { tl.tint[0] = rope[0]; tl.tint[1] = rope[1]; tl.tint[2] = rope[2]; if (glow) { tl.emis[0] = glow; tl.emis[1] = glow * 0.35; } }
      }
      const kn = R.trs('sphereLow', MAT.wood, this.local(sp, 0, v + 0.03, y, _ek.p)[0], _ek.p[1], _ek.p[2], 0, 0, 0, 0.06 * k + 0.012, 0.06 * k + 0.012, 0.06 * k + 0.012, false);
      if (kn) { kn.tint[0] = rope[0]; kn.tint[1] = rope[1]; kn.tint[2] = rope[2]; }
    }
    // flames licking up off it while it burns
    if (b > 0) for (let i = 0; i < 5; i++) {
      const ph = Game.time * 9 + i * 1.7, fl = 0.5 + 0.5 * Math.sin(ph);
      const f = R.trs('sphereLow', MAT.screen, this.local(sp, (i - 2) * 0.07, v + 0.06, y + 0.08 + fl * 0.12, _ek.p)[0], _ek.p[1], _ek.p[2], 0, 0, 0, 0.04 * k + 0.02, (0.1 + fl * 0.08) * (0.4 + k), 0.04 * k + 0.02, false);
      if (f) { f.tint[0] = 1; f.tint[1] = 0.55; f.tint[2] = 0.15; f.emis[0] = 4.5; f.emis[1] = 1.6 + fl; f.emis[2] = 0.2; }
    }
  },
  // ICE: the gel plug - a lumpy mound of pink-orange rose gel filling the doorway, glossy and slowly
  // breathing; frozen it goes pale blue and still, and flickers back to pink in its last seconds
  drawGel(C, bx) {
    const R = RenderQueue, sp = C.sp, K = EK, t = Game.time, g = C.gel, fz = g.frozenT > 0;
    const warn = fz && g.frozenT < 3 && Math.sin(t * 14) > 0;
    // (soft: the Posie gel of the floor piles - a dark wine body with rose and orange-amber lumps)
    const soft = !fz || warn, br = fz ? 0 : 0.03 * Math.sin(t * 1.3 + sp.w[0]);
    const body = soft ? [0.85, 0.3, 0.42] : [0.55, 0.78, 1.05], emis = soft ? [0.1, 0.035, 0.03] : [0.05, 0.12, 0.2];
    bx(MAT.gel, -K.DW + 0.02, K.DW - 0.02, K.D - 0.2, K.D + 0.02, 0.02, K.DH - 0.04, body, emis);
    const blobs = [[-0.3, 0.35, 0.3], [0.25, 0.3, 0.34], [0, 0.85, 0.36], [-0.28, 1.35, 0.28], [0.3, 1.25, 0.3], [0.02, 1.8, 0.27], [-0.18, 0.08, 0.22], [0.2, 1.95, 0.2]];
    blobs.forEach(([u, y, r], i) => {
      const col = soft ? (i % 2 ? [1.35, 0.72, 0.32] : [1.15, 0.45, 0.55]) : (i % 2 ? [0.7, 0.9, 1.15] : [0.62, 0.86, 1.15]);
      const p = this.local(sp, u, K.D + 0.02, y, _ek.p), rr = r * (1 + br);
      const q = R.trs('sphere', MAT.gel, p[0], p[1], p[2], 0, 0, 0, rr, rr * 1.05, rr * 0.55);
      if (q) { q.tint[0] = col[0]; q.tint[1] = col[1]; q.tint[2] = col[2]; q.emis[0] = emis[0]; q.emis[1] = emis[1]; q.emis[2] = emis[2]; }
    });
    // drips down the front while it is soft; frost spikes once it is frozen
    if (!fz) for (let i = 0; i < 3; i++) { const p = this.local(sp, -0.35 + i * 0.35, K.D + 0.15, 0.6 + ((t * 0.3 + i * 0.37) % 1) * -0.5 + 0.5, _ek.p); const d = R.trs('sphereLow', MAT.gel, p[0], p[1], p[2], 0, 0, 0, 0.035, 0.06, 0.035, false); if (d) { d.tint[0] = 1.2; d.tint[1] = 0.6; d.tint[2] = 0.3; } }
    else for (let i = 0; i < 7; i++) { this.local(sp, -0.4 + i * 0.13, K.D + 0.1, 0.3 + (i % 3) * 0.6, _ek.a); this.local(sp, -0.4 + i * 0.13 + 0.03, K.D + 0.2, 0.38 + (i % 3) * 0.6, _ek.b); const s = R.seg('cylLow', MAT.porcelain, _ek.a, _ek.b, 0.012, false); if (s) { s.tint[0] = 0.85; s.tint[1] = 0.95; s.tint[2] = 1.1; s.emis[2] = 0.15; } }
  }
};
const _ek = { m: M4.create(), x: V3.create(), up: V3.create(0, 1, 0), p: V3.create(), a: V3.create(), b: V3.create() };
