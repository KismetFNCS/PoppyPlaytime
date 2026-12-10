// =====================================================================================
// HAND WORK: the GRAB PLATES high on the walls (once magnet plates - the MAGNET hand is gone, and the plates
// were refitted with a steel grab handle any GrabPack hand clamps onto). Fire either hand at one and the pack
// reels you up onto the catwalk ledge under it. Each ledge holds a lost toy, and Mister Thimble points every one
// out the first time you come near it.
// The red hand also gets a new job here: clamp it on a green-marked crate and it drags the crate toward you
// (the PRESSURE hand shoves them away).
// A ledge is a short grating catwalk with a rail. Every spot sits on a stretch of bare wall checked clear of
// other props.
// =====================================================================================
const HW_SPOTS = [
  // a grab plate over a ledge. x = the wall's face, side = which way the wall is (+1 east, -1 west), y = ledge
  { id: 'mFoundry', kind: 'ledge', sector: 3, x: 6, side: 1, z: -84, y: 3.6, c: 14, label: 'CLOCKWORK BIRD' },
  { id: 'mFab', kind: 'ledge', sector: 7, x: -14, side: -1, z: -188, y: 4.2, c: 15, label: 'TIN SOLDIER' },
  { id: 'mCore', kind: 'ledge', sector: 10, x: 16, side: 1, z: -318, y: 4.6, c: 16, label: 'TOY COMPASS' },
];
// where each spot's toy sits (n = the way out of the wall)
const hwToyPos = s => [s.x - s.side * 0.5, s.y + 0.02, s.z - 0.85];
for (const s of HW_SPOTS) PICKUP_SPOTS.push({ kind: 'collect', c: s.c, label: s.label, sector: s.sector, pos: hwToyPos(s), lockIf: null });
COLLECT_TINT.push([1.3, 1.05, 0.4], [0.55, 0.6, 0.65], [1.4, 1.2, 0.5], [1.2, 0.3, 0.4], [0.5, 1.2, 1.4], [0.9, 1.3, 1.5], [1.4, 0.6, 1.1], [0.95, 0.7, 0.45], [1.1, 0.85, 0.3], [0.9, 0.25, 0.3], [1.3, 1.3, 1.25], [1.4, 0.9, 0.55]);

const HandWork = {
  spots: [], said: {}, tmp: V3.create(), tmp2: V3.create(),

  // ---------- build (from Level.build) ----------
  build(L) {
    this.spots = HW_SPOTS.map(s => {
      const n = -s.side, S = s.sector, w = s.x, sp = { s, n, done: false, glow: 0, col: null };
      // a box face at the wall: x from the wall face out to 'out' metres
      const box = (out0, out1, y0, y1, z0, z1, mat) => L.geom(S, Math.min(w + n * out0, w + n * out1), y0, z0, Math.max(w + n * out0, w + n * out1), y1, z1, mat);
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
        // the GRAB PLATE: a steel backing square with a yellow-and-black hazard frame, a dark inset and a fat
        // steel grab handle bolted across it (drawn in submit), the old coil box above, its feed cable up the wall
        const py = y + 2.5;
        box(0, 0.06, py - 0.55, py + 0.55, s.z - 0.55, s.z + 0.55, MAT.steel);
        box(0, 0.16, py + 0.58, py + 0.82, s.z - 0.3, s.z + 0.3, MAT.rustIron);
        L.pipeY(S, w + n * 0.08, s.z + 0.4, py + 0.82, Math.min(Level.sectors[S].max[1] || 9, py + 4), 0.035, MAT.cable);
        sp.col = grab(0, 0.22, py - 0.6, py + 0.6, s.z - 0.6, s.z + 0.6);
        sp.plate = V3.create(w + n * 0.1, py, s.z);
      }
      return sp;
    });
  },

  // ---------- state ----------
  reset() {
    for (const sp of this.spots) { sp.done = false; sp.glow = 0; }
    this.said = {};
  },
  sync() { this.reset(); },
  isDone(id) { const sp = this.spots.find(q => q.s.id === id); return !!(sp && sp.done); },

  // ---------- the hands ----------
  // a hand hit a grab plate (GrabPack.onImpact): either hand, any hand on the right - the handle takes them all
  handHit(h, sp) {
    if (!sp) return true;
    const n = sp.n, s = sp.s;
    Player.zip = { from: V3.create(Player.body.pos[0], Player.body.pos[1], Player.body.pos[2]), mid: V3.create(s.x + n * 2.4, s.y + 0.6, s.z), to: V3.create(s.x + n * 0.85, s.y + 0.02, s.z), t: 0, dur: 1.25 };
    sfx('clamp', h.pos); sfx('tether', h.pos); Particles.burst(h.pos, 12, 'spark'); Lights.pulse(h.pos, 1.0, 0.8, 0.3, 3, 4, 0.3, 0);
    sp.glow = 1; sp.done = true;
    GrabPack.showHint('GRAB PLATE - the pack reels you up');
    return true;
  },
  // the red hand on a green-marked crate: it drags the crate toward you (stopping short of you and of walls)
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
    GrabPack.showHint('RED HAND - hauling the crate to you');
    if (!this.said.pull) { this.said.pull = true; Dialogue.say('THIMBLE', 'Ha! The red hand clamps on and drags it right over. Push with the PRESSURE hand, pull with the red one, bud.', DLG_BARK); }
  },

  // ---------- update ----------
  update(dt) {
    const b = Player.body.pos, st = Streaming.current;
    for (const sp of this.spots) {
      sp.glow = Math.max(0, sp.glow - dt * 1.5);
      // Mister Thimble points it out the first time you come near
      if (sp.s.sector !== st || this.said[sp.s.id] || Game.cutsceneActive()) continue;
      const fx = sp.s.x - sp.s.side * 2, d = Math.hypot(b[0] - fx, b[2] - sp.s.z);
      if (d > 7) continue;
      this.said[sp.s.id] = true;
      Dialogue.say('THIMBLE', 'See that grab plate up the wall, bud? Yellow frame, big handle. Fire a hand at it - either one - and the pack\'ll reel you right up onto that ledge.');
    }
  },

  // ---------- drawing ----------
  // the grab plate: a yellow-and-black striped frame round a dark inset, four bolts, and a thick steel D-handle
  // standing off it on two posts (it flashes warm as a hand clamps on)
  submit(vis) {
    const R = RenderQueue, t = typeof Game !== 'undefined' ? Game.time : 0;
    for (const sp of this.spots) {
      const s = sp.s; if (!vis[s.sector]) continue;
      const n = sp.n, P = sp.plate, g = sp.glow, x = P[0], y = P[1], z = P[2];
      const paint = (q, c, e) => { if (q) { q.tint[0] = c[0]; q.tint[1] = c[1]; q.tint[2] = c[2]; if (e) { q.emis[0] = c[0] * e; q.emis[1] = c[1] * e; q.emis[2] = c[2] * e; } } return q; };
      // the frame: eight stripes a side, alternating yellow and black
      for (let k = 0; k < 8; k++) {
        const col = k % 2 ? [0.08, 0.08, 0.08] : [1.5, 1.15, 0.15], o = -0.4375 + k * 0.125;
        paint(R.trs('box', MAT.paint, x - n * 0.035, y + 0.49, z + o, 0, 0, 0, 0.03, 0.1, 0.125, false), col);
        paint(R.trs('box', MAT.paint, x - n * 0.035, y - 0.49, z - o, 0, 0, 0, 0.03, 0.1, 0.125, false), col);
        paint(R.trs('box', MAT.paint, x - n * 0.035, y - o, z + 0.49, 0, 0, 0, 0.03, 0.125, 0.1, false), col);
        paint(R.trs('box', MAT.paint, x - n * 0.035, y + o, z - 0.49, 0, 0, 0, 0.03, 0.125, 0.1, false), col);
      }
      paint(R.trs('box', MAT.steel, x - n * 0.04, y, z, 0, 0, 0, 0.02, 0.86, 0.86, false), [0.3, 0.31, 0.33], g * 0.5);
      for (const dy of [-0.49, 0.49]) for (const dz of [-0.49, 0.49]) paint(R.trs('sphereLow', MAT.steel, x - n * 0.015, y + dy, z + dz, 0, 0, 0, 0.03, 0.03, 0.03, false), [0.8, 0.8, 0.82]);
      // the D-handle: two posts out of the plate and a thick bar across them, off the face so a hand closes round it
      for (const dz of [-0.26, 0.26]) { V3.set(this.tmp, x - n * 0.03, y, z + dz); V3.set(this.tmp2, x + n * 0.1, y, z + dz); paint(R.seg('cyl', MAT.steel, this.tmp, this.tmp2, 0.03, false), [0.75, 0.75, 0.78]); }
      V3.set(this.tmp, x + n * 0.1, y, z - 0.3); V3.set(this.tmp2, x + n * 0.1, y, z + 0.3);
      paint(R.seg('cyl', MAT.steel, this.tmp, this.tmp2, 0.034, false), [0.85 + g, 0.85 + g * 0.6, 0.88], g * 0.8);
      // a rubber grip sleeve on the bar, and a little amber lamp that blinks above it
      V3.set(this.tmp, x + n * 0.1, y, z - 0.14); V3.set(this.tmp2, x + n * 0.1, y, z + 0.14);
      paint(R.seg('cyl', MAT.rubber, this.tmp, this.tmp2, 0.04, false), [0.16, 0.16, 0.17]);
      const blink = 0.5 + 0.5 * Math.sin(t * 4 + z);
      paint(R.trs('sphereLow', MAT.screen, x + n * 0.0, y + 0.36, z, 0, 0, 0, 0.035, 0.035, 0.035, false), [1.0, 0.65, 0.15], 1.2 + blink * 1.5 + g * 3);
    }
  }
};
