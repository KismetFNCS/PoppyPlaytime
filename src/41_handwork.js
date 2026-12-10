// =====================================================================================
// HAND WORK: what the three hands you have to FIND are for, all over the factory - far more than the hands you
// start with. Each spot below holds a lost toy, and Mister Thimble points every one out the first time you
// come near it.
//   MAGNET    - MAGNET PLATES high on the walls: lock on and it hauls you up onto a catwalk ledge
//             - fire it past a loose key, fuse, note or toy and it snatches it back to you (out of a gap,
//               off a ledge, from across the room)
//             - fire it at a green-marked crate and it drags the crate toward you
//   LANTERN   - PHOTO-EYES: brass sensors that wake only for a big bright flash. Burst the LANTERN near one
//               and the cache it watches rolls open
//             - its violet flash shows any hidden ink close by for a few seconds - no blacklight needed
//             - (and it blinds everything near it, as before)
//   STITCHER  - SEVERED CABLES hanging out of the walls, spitting sparks: sew the two ends back together and
//               the cache they feed powers up and opens
//             - (and it pins whatever it hits, as before)
// A cache is a steel box on the wall with a rolling shutter; a ledge is a short grating catwalk with a rail.
// Every spot sits on a stretch of bare wall checked clear of other props.
// =====================================================================================
const HW_SPOTS = [
  // MAGNET: plate over a ledge. x = the wall's face, side = which way the wall is (+1 east, -1 west), y = ledge
  { id: 'mFoundry', kind: 'ledge', sector: 3, x: 6, side: 1, z: -84, y: 3.6, c: 14, label: 'CLOCKWORK BIRD' },
  { id: 'mFab', kind: 'ledge', sector: 7, x: -14, side: -1, z: -188, y: 4.2, c: 15, label: 'TIN SOLDIER' },
  { id: 'mCore', kind: 'ledge', sector: 10, x: 16, side: 1, z: -318, y: 4.6, c: 16, label: 'TOY COMPASS' },
  // LANTERN: a photo-eye beside a cache
  { id: 'lFoundry', kind: 'eye', sector: 3, x: -6, side: -1, z: -53, c: 18, label: 'KALEIDOSCOPE' },
  { id: 'lCata', kind: 'eye', sector: 8, x: 14, side: 1, z: -243, c: 19, label: 'GLASS EYE MARBLE' },
  { id: 'lHub', kind: 'eye', sector: 9, x: -14, side: -1, z: -267, c: 20, label: 'PAPER PINWHEEL' },
  // STITCHER: a severed cable feeding a cache
  { id: 'sLoom', kind: 'seam', sector: 5, x: 12, side: 1, z: -128.2, c: 22, label: 'HARMONICA' },
  { id: 'sFab', kind: 'seam', sector: 7, x: 14, side: 1, z: -190, c: 23, label: 'JACK-IN-THE-BOX CRANK' },
  { id: 'sHub', kind: 'seam', sector: 9, x: 14, side: 1, z: -275, c: 24, label: 'RAG DOLL BUTTON' }
].filter(s => s.kind === 'ledge');   // (the LANTERN's photo-eyes and the STITCHER's seams are gone with those hands)
// the cache: a box on the wall, its shelf at CACHE_Y, CACHE_D deep, CACHE_W wide
const CACHE_Y = 0.86, CACHE_H = 0.62, CACHE_D = 0.4, CACHE_W = 0.74;
// where each spot's toy sits (n = the way out of the wall)
const hwToyPos = s => {
  const n = -s.side;
  if (s.kind === 'ledge') return [s.x + n * 0.5, s.y + 0.02, s.z - 0.85];
  return [s.x + n * 0.2, CACHE_Y + 0.04, s.kind === 'eye' ? s.z - 0.35 : s.z];
};
for (const s of HW_SPOTS) PICKUP_SPOTS.push({ kind: 'collect', c: s.c, label: s.label, sector: s.sector, pos: hwToyPos(s), lockIf: s.kind === 'ledge' ? null : 'work:' + s.id });
COLLECT_TINT.push([1.3, 1.05, 0.4], [0.55, 0.6, 0.65], [1.4, 1.2, 0.5], [1.2, 0.3, 0.4], [0.5, 1.2, 1.4], [0.9, 1.3, 1.5], [1.4, 0.6, 1.1], [0.95, 0.7, 0.45], [1.1, 0.85, 0.3], [0.9, 0.25, 0.3], [1.3, 1.3, 1.25], [1.4, 0.9, 0.55]);

const HandWork = {
  spots: [], said: {}, tmp: V3.create(), tmp2: V3.create(), fetching: [],

  // ---------- build (from Level.build) ----------
  build(L) {
    this.spots = HW_SPOTS.map(s => {
      const n = -s.side, S = s.sector, w = s.x, sp = { s, n, done: false, open: 0, glow: 0, sew: 0, sparkT: gameRng(), col: null };
      // a box face at the wall: x from the wall face out to 'out' metres
      const box = (out0, out1, y0, y1, z0, z1, mat) => L.geom(S, Math.min(w + n * out0, w + n * out1), y0, z0, Math.max(w + n * out0, w + n * out1), y1, z1, mat);
      const solid = (out0, out1, y0, y1, z0, z1, mat) => L.solid(S, Math.min(w + n * out0, w + n * out1), y0, z0, Math.max(w + n * out0, w + n * out1), y1, z1, mat, SURFACE.METAL);
      const grab = (out0, out1, y0, y1, z0, z1) => { const c = Physics.addBox(Math.min(w + n * out0, w + n * out1), y0, z0, Math.max(w + n * out0, w + n * out1), y1, z1, LAYER.GRAB_RECEPTACLE, SURFACE.METAL, -1, false, S); c.kind = 'work'; c.ref = sp; return c; };
      if (s.kind === 'ledge') {
        // the catwalk ledge out from the wall, two braces under it, a rail along its open edge and ends
        const y = s.y, z0 = s.z - 1.5, z1 = s.z + 1.5;
        L.catwalk(S, Math.min(w, w + n * 1.5), z0, Math.max(w, w + n * 1.5), z1, y);
        for (const bz of [z0 + 0.3, z1 - 0.3]) for (let k = 0; k < 6; k++) { const t0 = k / 6, t1 = (k + 1) / 6; box(0.02 + t0 * 1.3, 0.02 + t1 * 1.3 + 0.06, y - 0.24 - (1 - t0) * 1.2, y - 0.24 - (1 - t1) * 1.2 + 0.08, bz - 0.04, bz + 0.04, MAT.steel); }
        box(1.44, 1.5, y, y + 1.05, z0, z1, MAT.hazard);
        box(1.44, 1.5, y + 0.98, y + 1.05, z0, z1, MAT.steel);
        for (let z = z0; z <= z1 + 0.01; z += 0.75) box(1.43, 1.51, y, y + 1.05, z - 0.03, z + 0.03, MAT.steel);
        for (const ez of [z0, z1 - 0.06]) { box(0, 1.5, y + 0.98, y + 1.05, ez, ez + 0.06, MAT.steel); box(0, 1.5, y + 0.45, y + 0.5, ez, ez + 0.06, MAT.steel); }
        // invisible end walls so you can't step off the narrow ends by accident; the open front is the way down
        L.solid(S, Math.min(w, w + n * 1.5), y, z0 - 0.05, Math.max(w, w + n * 1.5), y + 1.05, z0, MAT.steel, SURFACE.METAL, LAYER.PLAYER_ONLY, true);
        L.solid(S, Math.min(w, w + n * 1.5), y, z1, Math.max(w, w + n * 1.5), y + 1.05, z1 + 0.05, MAT.steel, SURFACE.METAL, LAYER.PLAYER_ONLY, true);
        // a crate on the ledge, a hazard lamp over it
        box(0.05, 0.75, y, y + 0.6, s.z + 0.35, s.z + 1.15, MAT.wood);
        L.hazardLamp(S, w + n * 0.2, y + 2.4, s.z + 0.8);
        // the MAGNET PLATE: a riveted steel square on the wall over the ledge, red and blue poles, a coil box
        const py = y + 2.5;
        box(0, 0.06, py - 0.55, py + 0.55, s.z - 0.55, s.z + 0.55, MAT.steel);
        box(0.06, 0.1, py - 0.48, py + 0.48, s.z - 0.48, s.z - 0.02, MAT.paint);
        box(0.06, 0.1, py - 0.48, py + 0.48, s.z + 0.02, s.z + 0.48, MAT.paint);
        box(0, 0.16, py + 0.58, py + 0.82, s.z - 0.3, s.z + 0.3, MAT.rustIron);
        L.pipeY(S, w + n * 0.08, s.z + 0.4, py + 0.82, Math.min(Level.sectors[S].max[1] || 9, py + 4), 0.035, MAT.cable);
        sp.col = grab(0, 0.16, py - 0.6, py + 0.6, s.z - 0.6, s.z + 0.6);
        sp.plate = V3.create(w + n * 0.1, py, s.z);
      } else {
        // the cache: back, sides, top housing (the shutter rolls up into it), shelf and a little status lamp
        const cz = s.kind === 'eye' ? s.z - 0.35 : s.z, z0 = cz - CACHE_W / 2, z1 = cz + CACHE_W / 2, y0 = CACHE_Y, y1 = CACHE_Y + CACHE_H;
        box(0, 0.04, y0, y1, z0, z1, MAT.rustIron);
        box(0, CACHE_D, y0 - 0.08, y0, z0, z1, MAT.steel);
        box(0, CACHE_D, y1, y1 + 0.16, z0 - 0.03, z1 + 0.03, MAT.steel);
        box(CACHE_D - 0.03, CACHE_D, y1 + 0.02, y1 + 0.14, z0, z1, MAT.hazard);
        box(0, CACHE_D, y0 - 0.08, y1, z0 - 0.04, z0, MAT.steel); box(0, CACHE_D, y0 - 0.08, y1, z1, z1 + 0.04, MAT.steel);
        box(0, 0.3, 0.04, y0 - 0.08, cz - 0.08, cz + 0.08, MAT.steel);   // the post under it
        solid(0, CACHE_D, y0 - 0.08, y1 + 0.16, z0 - 0.04, z1 + 0.04, MAT.steel);
        sp.cache = { cz, z0, z1 };
        if (s.kind === 'eye') {
          // the PHOTO-EYE: a brass box higher up, a deep hood round a dark glass lens, its wire down to the cache
          const ez = s.z + 0.55, ey = 2.35;
          box(0, 0.08, ey - 0.2, ey + 0.2, ez - 0.2, ez + 0.2, MAT.copper);
          L.pipeY(S, w + n * 0.05, ez - 0.14, CACHE_Y + CACHE_H + 0.1, ey - 0.2, 0.018, MAT.cable);
          sp.eye = V3.create(w + n * 0.2, ey, ez);
          sp.col = grab(0, 0.3, ey - 0.22, ey + 0.22, ez - 0.22, ez + 0.22);
        } else {
          // the SEVERED CABLE: a fat black cable out of a conduit box up the wall, cut through, its lower end
          // hanging into the top of the cache
          const top = Math.min((Level.sectors[S].max[1] || 6) - 0.1, 6);
          L.pipeY(S, w + n * 0.1, s.z, 2.5, top, 0.045, MAT.cable);
          box(0, 0.2, 2.75, 3.15, s.z - 0.16, s.z + 0.16, MAT.rustIron);
          L.pipeY(S, w + n * 0.1, s.z, y1 + 0.16, 1.95, 0.045, MAT.cable);
          sp.gap = [V3.create(w + n * 0.1, 2.5, s.z), V3.create(w + n * 0.1, 1.95, s.z)];
          sp.col = grab(0, 0.32, 1.9, 2.55, s.z - 0.2, s.z + 0.2);
        }
      }
      return sp;
    });
  },

  // ---------- state ----------
  reset() {
    for (const sp of this.spots) { sp.done = false; sp.open = 0; sp.glow = 0; sp.sew = 0; }
    this.said = {}; this.fetching.length = 0;
    for (const p of Gear.pickups) p.fetch = null;
  },
  // after a checkpoint load: a cache whose toy is gone stays open
  sync() {
    this.reset();
    for (const sp of this.spots) {
      const p = Gear.pickups.find(q => q.kind === 'collect' && q.c === sp.s.c);
      if (p && p.taken && sp.s.kind !== 'ledge') { sp.done = true; sp.open = 1; sp.glow = 1; sp.sew = 1; }
    }
  },
  isDone(id) { const sp = this.spots.find(q => q.s.id === id); return !!(sp && sp.done && sp.open > 0.75); },
  owned(id) { const i = handIdx(id); return i >= 0 && !!Gear.owned[i]; },

  // ---------- the hands ----------
  // a hand hit a plate, an eye or a cable (GrabPack.onImpact): true = handled
  handHit(h, sp) {
    if (!sp || h.side !== 1) { if (sp) this.wrongHand(sp, h.pos); return true; }
    const id = HAND_TYPES[Gear.cur].id, k = sp.s.kind;
    if (k === 'ledge') {
      if (id !== 'MAGNET') { this.wrongHand(sp, h.pos); return true; }
      const n = sp.n, s = sp.s;
      Player.zip = { from: V3.create(Player.body.pos[0], Player.body.pos[1], Player.body.pos[2]), mid: V3.create(s.x + n * 2.4, s.y + 0.6, s.z), to: V3.create(s.x + n * 0.85, s.y + 0.02, s.z), t: 0, dur: 1.25 };
      sfx('tether', h.pos); sfx('relay', h.pos); Particles.burst(h.pos, 16, 'spark'); Lights.pulse(h.pos, 0.6, 0.7, 1.0, 3, 4, 0.3, 0);
      sp.glow = 1; sp.done = true;
      GrabPack.showHint('MAGNET LOCK - it hauls you up');
      return true;
    }
    if (sp.done) { sfx('handHit', h.pos, SURFACE.METAL); return true; }
    if (k === 'seam') {
      if (id !== 'STITCHER') { this.wrongHand(sp, h.pos); return true; }
      sp.done = true; sp.sew = 0.001;
      sfx('clamp', h.pos); sfx('power', h.pos); Particles.burst(h.pos, 22, 'spark'); Lights.pulse(h.pos, 0.7, 0.5, 1.0, 3, 4, 0.4, 0);
      GrabPack.showHint('STITCHED - the cable is whole again and the cache below powers up');
      this.cheer(sp);
      return true;
    }
    // a photo-eye hit by anything but the LANTERN (the LANTERN's own burst is handled in flash())
    if (id !== 'LANTERN') this.wrongHand(sp, h.pos);
    return true;
  },
  wrongHand(sp, pos) {
    sfx('deny', pos);
    const k = sp.s.kind;
    GrabPack.showHint(k === 'ledge' ? 'MAGNET PLATE - only the MAGNET hand locks onto it' : k === 'seam' ? 'A SEVERED CABLE - only the STITCHER can sew the ends back together' : 'A PHOTO-EYE - it only wakes for a big bright flash. Burst the LANTERN hand near it');
  },
  // the LANTERN burst: wakes photo-eyes that can see it, and lights up hidden ink close by for a while
  flash(pos) {
    for (const sp of this.spots) {
      if (sp.s.kind !== 'eye' || sp.done || !Streaming.visible[sp.s.sector]) continue;
      if (V3.dist(sp.eye, pos) > 6.5 || !Physics.lineOfSight(pos, sp.eye, LAYER.WORLD_STATIC | LAYER.DOOR)) continue;
      sp.done = true; sp.glow = 1;
      sfx('relay', sp.eye); sfx('pipChirp', sp.eye); Lights.pulse(sp.eye, 0.4, 1.0, 0.5, 4, 3, 0.5, 0);
      GrabPack.showHint('THE PHOTO-EYE SAW THE FLASH - its cache is rolling open');
      this.cheer(sp);
    }
    for (const S of Gear.secrets) {
      const p = S.s.pos;
      if (Math.hypot(p[0] - pos[0], p[1] - pos[1], p[2] - pos[2]) < 7) S.flashT = 6;
    }
  },
  cheer(sp) {
    if (this.said['done' + sp.s.kind]) return;
    this.said['done' + sp.s.kind] = true;
    Dialogue.say('THIMBLE', sp.s.kind === 'seam' ? 'Ha! Sewn up neat as a hem. That\'s what a STITCHER\'s for, bud!' : 'Pow! Lit it right up. Those old photo-eyes never could resist a good flash.', DLG_BARK);
  },
  // MAGNET: a flying hand passing right by a loose pickup snatches it back to you
  // (radius: how close the hand's path - or, once it lands, the hand itself - has to come; it pulls through
  // gaps and from behind crates)
  magnetFetch(h, prev, radius) {
    if (h.side !== 1 || HAND_TYPES[Gear.cur].id !== 'MAGNET') return false;
    const a = prev, b = h.pos, abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2], ll = abx * abx + aby * aby + abz * abz || 1;
    let best = null, bd = radius || 0.55;
    for (const p of Gear.pickups) {
      if (p.taken || p.fetch || p.wall || p.kind === 'hand' || p.kind === 'mask' || p.restore || Gear.locked(p)) continue;
      if (Streaming.visible && !Streaming.visible[p.sector]) continue;
      const t = clamp(((p.pos[0] - a[0]) * abx + (p.pos[1] - a[1]) * aby + (p.pos[2] - a[2]) * abz) / ll, 0, 1);
      const d = Math.hypot(a[0] + abx * t - p.pos[0], a[1] + aby * t - p.pos[1], a[2] + abz * t - p.pos[2]);
      if (d < bd) { bd = d; best = p; }
    }
    {
      const p = best; if (!p) return false;
      p.fetch = { t: 0, from: V3.create(p.pos[0], p.pos[1], p.pos[2]) };
      this.fetching.push(p);
      sfx('tether', p.pos); Particles.burst(p.pos, 10, 'spark');
      GrabPack.showHint('MAGNET - got it! Reeling it in');
      if (!this.said.fetch) { this.said.fetch = true; Dialogue.say('THIMBLE', 'Ooh, it snatched it right out of the air! That MAGNET\'ll fetch anything loose, bud.', DLG_BARK); }
      return true;
    }
  },
  // MAGNET on a green-marked crate: it drags the crate toward you (stopping short of you and of walls)
  pullCrate(p, hdir) {
    if (p.t < 1) return;
    const ax = Math.abs(hdir[0]) > Math.abs(hdir[2]), sg = (ax ? hdir[0] : hdir[2]) > 0 ? -1 : 1;
    const half = ax ? p.hx : p.hz, side = ax ? p.hz : p.hx, toMe = ax ? (Player.body.pos[0] - p.x) * sg : (Player.body.pos[2] - p.z) * sg;
    let free = Math.min(2.6, toMe - half - 1.0);
    V3.set(this.tmp2, ax ? sg : 0, 0, ax ? 0 : sg);
    p.collider.enabled = false;
    const hit = this.hit || (this.hit = { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null });
    for (const o of [-0.85, 0, 0.85]) for (const y of [0.25, p.hgt - 0.15]) {
      V3.set(this.tmp, p.x + (ax ? sg * half : o * side), y, p.z + (ax ? o * side : sg * half));
      if (Physics.raycast(this.tmp, this.tmp2, Math.max(0.1, free) + 0.05, LAYER.SOLID, hit)) free = Math.min(free, hit.t - 0.05);
    }
    p.collider.enabled = true;
    V3.set(this.tmp, p.x, 0.6, p.z);
    if (free < 0.15) { sfx('thump', this.tmp); GrabPack.showHint('IT WON\'T COME ANY CLOSER'); return; }
    p.fx = p.x; p.fz = p.z; p.tx = p.x + (ax ? sg * free : 0); p.tz = p.z + (ax ? 0 : sg * free); p.t = 0;
    sfx('crateScrape', this.tmp); sfx('tether', this.tmp); Particles.burst(this.tmp, 10, 'debris'); EventBus.emit(EV.NOISE, p.x, 0.5, p.z, 9, 0);
    GrabPack.showHint('MAGNET - dragging the crate to you');
  },

  // ---------- update ----------
  update(dt) {
    const b = Player.body.pos, st = Streaming.current;
    for (const sp of this.spots) {
      if (sp.done && sp.s.kind !== 'ledge') {
        if (sp.s.kind === 'seam' && sp.sew < 1) sp.sew = Math.min(1, sp.sew + dt / 0.8);
        if (sp.s.kind !== 'seam' || sp.sew >= 1) {
          const was = sp.open; sp.open = Math.min(1, sp.open + dt / 1.4);
          if (was === 0 && sp.open > 0) { V3.set(this.tmp, sp.s.x - sp.s.side * 0.3, CACHE_Y + 0.4, sp.cache.cz); sfx('doorStart', this.tmp); }
        }
      }
      sp.glow = Math.max(sp.s.kind === 'ledge' ? 0 : (sp.done ? 1 : 0), sp.glow - dt * 1.5);
      // a severed cable spits sparks now and then
      if (sp.s.kind === 'seam' && !sp.done && Streaming.visible[sp.s.sector]) {
        sp.sparkT -= dt;
        if (sp.sparkT <= 0) {
          sp.sparkT = 0.25 + gameRng() * 1.4;
          Particles.burst(sp.gap[gameRng() < 0.5 ? 0 : 1], 3 + Math.floor(gameRng() * 5), 'spark');
          if (V3.dist(sp.gap[0], b) < 9) sfx('cableArc', sp.gap[0]);
        }
      }
      // Mister Thimble points it out the first time you come near
      if (sp.s.sector !== st || this.said[sp.s.id] || Game.cutsceneActive()) continue;
      const fx = sp.s.x - sp.s.side * 2, d = Math.hypot(b[0] - fx, b[2] - sp.s.z);
      if (d > 7) continue;
      this.said[sp.s.id] = true;
      const k = sp.s.kind, need = k === 'ledge' ? 'MAGNET' : k === 'eye' ? 'LANTERN' : 'STITCHER', have = this.owned(need);
      const lines = {
        ledge: have ? 'See that magnet plate up the wall, bud? Lock the MAGNET hand on it and it\'ll haul you right up onto that ledge.' : 'A magnet plate, way up there. Somebody kept something on that ledge... we\'d need a MAGNET hand.',
        eye: have ? 'That brass box with the glass eye - a photo-eye. Pop the LANTERN near it and the cache it watches should open.' : 'A photo-eye on the wall, and a locked cache. It only wakes up for a really bright flash. A LANTERN hand would do it.',
        seam: have ? 'Somebody cut that cable clean through! Sew it back with the STITCHER and that cache\'ll get its power back.' : 'A cut cable, still spitting. If we had a STITCHER we could sew the ends back together.'
      };
      Dialogue.say('THIMBLE', lines[k]);
    }
    // MAGNET fetches: the snatched pickup flies to you and goes straight into your pockets
    for (let i = this.fetching.length - 1; i >= 0; i--) {
      const p = this.fetching[i], F = p.fetch;
      if (!F || p.taken) { this.fetching.splice(i, 1); continue; }
      F.t = Math.min(1, F.t + dt / 0.55);
      const e = F.t * F.t * (3 - 2 * F.t), E = Player.eyePos, fw = Renderer.camFwd;
      V3.set(this.tmp, E[0] + fw[0] * 0.5, E[1] - 0.25, E[2] + fw[2] * 0.5);
      V3.lerp(p.pos, F.from, this.tmp, e); p.pos[1] += Math.sin(F.t * Math.PI) * 0.4;
      if (F.t >= 1) { p.fetch = null; this.fetching.splice(i, 1); Gear.take(p); }
    }
  },

  // ---------- drawing ----------
  submit(vis) {
    const R = RenderQueue, t = typeof Game !== 'undefined' ? Game.time : 0;
    const magnetOn = HAND_TYPES[Gear.cur] && HAND_TYPES[Gear.cur].id === 'MAGNET';
    for (const sp of this.spots) {
      const s = sp.s; if (!vis[s.sector]) continue;
      const n = sp.n;
      if (s.kind === 'ledge') {
        // the plate's poles glow faintly while you have the MAGNET on, brighter as it locks
        const g = Math.max(sp.glow, magnetOn ? 0.25 + 0.1 * Math.sin(t * 3) : 0);
        for (const [dz, col] of [[-0.25, [1.4, 0.18, 0.15]], [0.25, [0.2, 0.4, 1.5]]]) {
          const q = R.trs('box', MAT.paint, sp.plate[0] + n * 0.002, sp.plate[1], sp.plate[2] + dz, 0, 0, 0, 0.04, 0.96, 0.46, false);
          if (q) { q.tint[0] = col[0]; q.tint[1] = col[1]; q.tint[2] = col[2]; q.emis[0] = col[0] * g * 1.5; q.emis[1] = col[1] * g * 1.5; q.emis[2] = col[2] * g * 1.5; }
        }
        for (const dy of [-0.45, 0.45]) for (const dz of [-0.45, 0.45]) R.trs('sphereLow', MAT.steel, sp.plate[0] + n * 0.01, sp.plate[1] + dy, sp.plate[2] + dz, 0, 0, 0, 0.025, 0.025, 0.025, false);
        continue;
      }
      // the cache's shutter: steel slats that roll up into the housing; the status lamp red, then green
      const C = sp.cache, y0 = CACHE_Y, H = CACHE_H, up = sp.open * H, sx = s.x + n * (CACHE_D - 0.02);
      const vis1 = H - up;
      if (vis1 > 0.01) {
        const sh = R.trs('box', MAT.steel, sx, y0 + up + vis1 / 2, C.cz, 0, 0, 0, 0.025, vis1, CACHE_W - 0.02, false);
        if (sh) { sh.tint[0] = 0.62; sh.tint[1] = 0.6; sh.tint[2] = 0.56; }
        for (let y = y0 + up + 0.06; y < y0 + H - 0.02; y += 0.09) { const r = R.trs('box', MAT.rustIron, sx + n * 0.014, y, C.cz, 0, 0, 0, 0.006, 0.014, CACHE_W - 0.04, false); if (r) { r.tint[0] = 0.5; r.tint[1] = 0.45; r.tint[2] = 0.4; } }
      }
      const lp = R.trs('sphereLow', MAT.screen, s.x + n * (CACHE_D - 0.05), y0 + H + 0.08, C.z1 - 0.08, 0, 0, 0, 0.028, 0.028, 0.028, false);
      if (lp) { const on = sp.done; lp.tint[0] = on ? 0.3 : 1; lp.tint[1] = on ? 1 : 0.15; lp.tint[2] = on ? 0.35 : 0.1; lp.emis[0] = on ? 0.4 : 2.4; lp.emis[1] = on ? 2.6 : 0.3; lp.emis[2] = on ? 0.5 : 0.2; }
      if (s.kind === 'eye') {
        // the hood and the lens: dark red and half asleep, a slow pulse; green once it has seen the flash
        const E = sp.eye;
        // the player's triangle beacon when it has loaded (its eye is the lens); else a copper hood and a rim
        V3.set(this.tmp, E[0] - n * 0.12, E[1], E[2]); V3.set(this.tmp2, n, 0, 0);
        const own = Models.wall('beacon', this.tmp, this.tmp2, 0, sp.done ? 1.15 : 0.9);
        if (!own) {
          const hood = R.trs('cyl', MAT.copper, E[0] - n * 0.12, E[1], E[2], 0, 0, Math.PI / 2 * -n, 0.1, 0.16, 0.1, false);
          if (hood) { hood.tint[0] = 1.3; hood.tint[1] = 0.95; hood.tint[2] = 0.45; }
          const rim = R.trs('cyl', MAT.rubber, E[0] + n * 0.04, E[1], E[2], 0, 0, Math.PI / 2 * -n, 0.085, 0.012, 0.085, false);
          if (rim) { rim.tint[0] = rim.tint[1] = rim.tint[2] = 0.12; }
        }
        const pulse = sp.done ? 1 : 0.35 + 0.25 * Math.sin(t * 2.2);
        // (on your beacon the lens is a thin lit glass laid into its eye, not a ball stuck on the front)
        const lx = own ? -0.12 + Models.depth('beacon') + 0.002 : 0.035;
        const lens = R.trs('sphere', MAT.screen, E[0] + n * lx, E[1], E[2], 0, 0, 0, own ? 0.008 : 0.03, own ? 0.05 : 0.068, own ? 0.05 : 0.068, false);
        if (lens) { lens.tint[0] = sp.done ? 0.3 : 0.6; lens.tint[1] = sp.done ? 1 : 0.08; lens.tint[2] = sp.done ? 0.4 : 0.06; lens.emis[0] = sp.done ? 0.3 : 1.2 * pulse; lens.emis[1] = sp.done ? 2.4 : 0.1; lens.emis[2] = sp.done ? 0.5 : 0.08; }
      } else {
        // the cut ends: frayed copper strands poking out of each end; once stitched, a cable bridge bound with
        // purple thread loops
        const A = sp.gap[0], B = sp.gap[1];
        const ends = [[A, -1], [B, 1]];
        if (sp.sew < 1) for (const [P, dir] of ends) for (let k = 0; k < 6; k++) {
          const a = k / 6 * Math.PI * 2 + (dir > 0 ? 0.4 : 0), spread = 0.035 + (k % 2) * 0.02;
          V3.set(this.tmp, P[0], P[1], P[2]);
          V3.set(this.tmp2, P[0] + Math.cos(a) * spread, P[1] - dir * (0.07 + (k % 3) * 0.02), P[2] + Math.sin(a) * spread);
          const w2 = R.seg('cylLow', MAT.copper, this.tmp, this.tmp2, 0.005, false); if (w2) { w2.tint[0] = 1.5; w2.tint[1] = 0.9; w2.tint[2] = 0.45; }
        }
        if (sp.sew > 0) {
          const k = sp.sew;
          V3.set(this.tmp, A[0], A[1] + 0.02, A[2]); V3.set(this.tmp2, A[0], A[1] - (A[1] - B[1]) * k - 0.02, A[2]);
          const c = R.seg('cyl', MAT.rubber, this.tmp, this.tmp2, 0.04, false); if (c) { c.tint[0] = c.tint[1] = c.tint[2] = 0.2; }
          for (let i = 0; i < 6; i++) {
            const y = A[1] - (A[1] - B[1]) * (i + 0.5) / 6; if ((A[1] - y) > (A[1] - B[1]) * k) break;
            const q = R.push('torus', MAT.clothWine, false);
            if (q) { V3.set(this.tmp, A[0], y, A[2]); V3.set(this.tmp2, 0.25, 1, 0.15); V3.normalize(this.tmp2, this.tmp2); ringMatrix(q.model, this.tmp, this.tmp2, 0.05); q.tint[0] = 0.75; q.tint[1] = 0.3; q.tint[2] = 1.1; }
          }
        }
      }
    }
  }
};
