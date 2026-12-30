// =====================================================================================
// THE CARD GALLERY (sector 11): five small stages, one per sealed chapter, that the chapter select looks at.
// (The main menu itself is a still picture, #facade in shell.html: nothing 3D stands behind it.)
//   Card stage lights: blue #2a5fd0, pink #d04aa8, violet #8a3ad0, gold #c8a050, red #c0242a
// =====================================================================================
const TITLE_SECTOR = 11;
const CARD_ACTOR_X = [-12, -6, 0, 6, 12];
const CARD_LEAN = 0.25;   // + tilts a model forward toward the camera (-z)

const TitleScene = {
  build(L) {
    const S = TITLE_SECTOR;
    L.sector(S, 'CHAPTER CARDS', -20, 130, 20, 142, 12);
    const B = L.builders[S], g = (x0, y0, z0, x1, y1, z1, m) => L.geom(S, x0, y0, z0, x1, y1, z1, m);
    g(-20, -0.5, 130, 20, 0, 142, MAT.concrete);
    g(-16, 0, 141, 16, 9, 141.5, MAT.rubber);
    for (const x of CARD_ACTOR_X) { g(x - 0.9, 0, 134.8, x + 0.9, 0.35, 136.4, MAT.steel); g(x - 1.6, 0.35, 140.6, x + 1.6, 6, 141, MAT.canvas); }
    // each stage gets its own dim, dusty backdrop behind the toy
    CARD_ACTOR_X.forEach((x, i) => {
      // pipes up both sides and a run across the top on every stage
      for (const sx of [-1.35, 1.35]) B.cylinder(x + sx, 139.8, 0.35, 6, 0.1, 10, MAT.rustIron);
      g(x - 1.6, 4.3, 139.6, x + 1.6, 4.5, 139.9, MAT.steel);
      if (i === 0) {   // a toy-shop shelf of building blocks
        for (const y of [1.2, 2.2, 3.2]) { g(x - 1.2, y, 139.6, x + 1.2, y + 0.06, 140.6, MAT.wood); for (let k = 0; k < 5; k++) g(x - 1.05 + k * 0.48, y + 0.06, 140.0, x - 0.8 + k * 0.48, y + 0.31, 140.3, k % 2 ? MAT.paint : MAT.handTeal); }
      } else if (i === 1) {   // heavy stage curtains in folds
        for (let k = 0; k < 6; k++) { const cx = k < 3 ? x - 1.25 + k * 0.17 : x + 0.9 + (k - 3) * 0.17; g(cx, 0.35, 139.9 - (k % 2) * 0.08, cx + 0.16, 5.8, 140.3, MAT.clothWine); }
        g(x - 1.6, 5.3, 139.5, x + 1.6, 5.8, 140.3, MAT.clothWine);
      } else if (i === 2) {   // a big wall vent with slats and a grille
        g(x - 0.9, 1.4, 140.4, x + 0.9, 3.6, 140.6, MAT.rubber);
        for (let k = 0; k < 9; k++) g(x - 0.9, 1.45 + k * 0.24, 140.25, x + 0.9, 1.52 + k * 0.24, 140.45, MAT.grating);
      } else if (i === 3) {   // a bakery wall: ovens and a rack of loaves
        for (const ox of [-0.75, 0.75]) { g(x + ox - 0.55, 0.35, 139.7, x + ox + 0.55, 1.8, 140.6, MAT.steel); g(x + ox - 0.4, 0.6, 139.65, x + ox + 0.4, 1.4, 139.72, MAT.rubber); }
        g(x - 1.2, 2.6, 139.8, x + 1.2, 2.66, 140.6, MAT.wood);
        for (let k = 0; k < 6; k++) g(x - 1.05 + k * 0.38, 2.66, 140.0, x - 0.8 + k * 0.38, 2.84, 140.4, MAT.porcelain);
      } else {   // a workshop: a girder and hanging chains
        g(x - 1.6, 3.6, 139.7, x + 1.6, 3.9, 140.1, MAT.rustIron);
        for (const cx of [-0.9, -0.3, 0.5, 1.0]) g(x + cx - 0.02, 1.6 + Math.abs(cx), 139.85, x + cx + 0.02, 3.6, 139.9, MAT.steel);
      }
      // a dim coloured work light over each backdrop, matching the card's mood
      const hues = ['#2a5fd0', '#d04aa8', '#8a3ad0', '#c8a050', '#c0242a'];
      L.light(S, x, 4.0, 139.0, hues[i], 4, 6, 0.15, 'bulb', 0.4);
    });
  }
};

// =====================================================================================
// CHAPTER CARDS: each card in the chapter select is a live window onto one of our own characters,
// rendered by the engine. One card is re-rendered per frame (round robin) and copied into its canvas.
//   1 Cherubin Clara   2 Scythe-Hound Samuel   3 Mr. Morsel   4 Posie   5 Harlan Smithers   6 the Epxirtype
// =====================================================================================
const CARD_SHOTS = [
  // eye, yaw, pitch, sectors to show, look-at (for the key light)
  // each chapter has its own colour mood (key-light tint): blue, pink, crimson-violet, teal-lime, deep red, white
  // chapters 1-5: original toys on the gallery stages (teal wind-up rabbit, lanky pink marionette, violet owl,
  // bread-dough baker, the needle claw); chapter 6: the Epxirtype himself
  // close-up portraits that fill the card: a tilted head; a low angle looking up; an extreme face close-up;
  // a head thrown back laughing; the claw reaching down into the lens (aim is derived from eye -> at)
  { eye: [-11.95, 1.45, 134.1], sec: [11], at: [-12.15, 1.5, 135.6], tint: [0.75, 1.05, 1.45], aim: true },
  { eye: [-6, 2.08, 134.75], sec: [11], at: [-6, 2.52, 135.6], tint: [1.7, 0.6, 1.15], aim: true },
  { eye: [0, 1.44, 133.75], sec: [11], at: [0, 1.42, 135.6], tint: [1.15, 0.6, 1.7], aim: true },
  { eye: [6.1, 1.25, 134.25], sec: [11], at: [6, 1.4, 135.6], tint: [1.2, 1.1, 1.0], aim: true },
  { eye: [12.05, 1.45, 134.4], sec: [11], at: [12.1, 1.55, 135.3], tint: [1.6, 0.25, 0.2], aim: true },
  { eye: [0.85, 2.3, -146.0], sec: [3], at: [0.95, 2.75, -151.0], tint: [1, 1, 1], aim: true }
];
const ChapterCards = {
  k: 0, canvases: null, saved: null, tmp: V3.create(), active: -1,
  init() {
    const cards = document.querySelectorAll('#chapterPage .card');
    this.canvases = [];
    cards.forEach(c => {
      const cv = document.createElement('canvas'); cv.className = 'cv'; cv.width = 160; cv.height = 360;
      c.insertBefore(cv, c.firstChild);
      const svg = c.querySelector('svg'); if (svg) svg.style.display = 'none';
      this.canvases.push(cv);
    });
  },
  // set the camera and the stage for this frame's card; returns false when nothing should be drawn
  prepare() {
    if (!this.canvases) this.init();
    const k = this.k = (this.k + 1) % CARD_SHOTS.length, S = CARD_SHOTS[k];
    this.active = k;
    V3.set(this.tmp, S.eye[0], S.eye[1], S.eye[2]);
    let yaw = S.yaw, pitch = S.pitch;
    if (S.aim) { const dx = S.at[0] - S.eye[0], dy = S.at[1] - S.eye[1], dz = S.at[2] - S.eye[2]; yaw = Math.atan2(-dx, -dz); pitch = Math.atan2(dy, Math.hypot(dx, dz)); }
    Game.applyCamera(this.tmp, yaw, pitch, 0);
    Streaming.visible.fill(0); for (const s of S.sec) Streaming.visible[s] = 1;
    // chapter 6: the Epxirtype turns to face you, holding Posie up by her head
    Monster.cardHold = k === 5;
    if (k === 5) { this.savedYaw = Monster.yaw; Monster.yaw = Math.atan2(-(S.eye[0] - Monster.pos[0]), -(S.eye[2] - Monster.pos[2])); Monster.lookYaw = 0; Monster.lookPitch = 0; Monster.lookRoll = 0; }
    Lights.update(0, Game.time + Game.menuTime, Streaming.visible);
    return true;
  },
  // the gallery toys (drawn only while the chapter select is open)
  submitActors() {
    // sealed chapters: the toys hold perfectly still (t is frozen)
    const R = RenderQueue, t = 0, z = 135.6, base = 0.35;
    const put = (name, x, y, yaw, sc, tr, tg, tb, pitch, roll) => {
      if (!Sculpt.ready(name)) return null;
      const it = R.push(name, MAT.paint);
      if (it) { M4.compose(it.model, x, y, z, yaw, pitch || 0, roll || 0, sc, sc, sc); if (tr) { it.tint[0] = tr; it.tint[1] = tg; it.tint[2] = tb; } }
      return it;
    };
    // 1: Tinker Tom bobs on his spring as the key in his back turns
    let x = CARD_ACTOR_X[0], bob = Math.abs(Math.sin(t * 5)) * 0.03;
    put('card_rabbit', x, base + bob, -0.3 + Math.sin(t * 0.6) * 0.05, 0.82, 0, 0, 0, 0, 0.12);   // head cocked, peering in
    for (const s of [-1, 1]) { const k = R.trs('torus', MAT.copper, x + s * 0.06, base + bob + 0.86 * 0.82, z + 0.36, t * 3, 0, Math.PI / 2, 0.06, 0.25, 0.06, false); if (k) { k.tint[0] = 1.3; k.tint[1] = 1.0; k.tint[2] = 0.45; } }
    // 2: Stilts Sally sways on her strings under the crossbar
    x = CARD_ACTOR_X[1]; const sw = Math.sin(t * 1.4) * 0.04;
    put('card_sally', x, base, sw, 0.78, 0, 0, 0, 0, sw * 0.5);   // looming over you
    const bar = R.trs('box', MAT.wood, x, base + 3.4 * 0.78, z, sw, 0, 0, 1.4, 0.05, 0.05); if (bar) bar.castShadow = false;
    for (const p of [[-0.6 * 0.78, 1.5 * 0.78], [0.6 * 0.78, 1.5 * 0.78], [0, 3.1 * 0.78], [-0.08, 1.2 * 0.78], [0.08, 1.2 * 0.78]]) {
      R.seg('cylLow', MAT.cable, V3.set(this.tmp, x + p[0], base + p[1], z), V3.create(x + p[0] * 0.9, base + 3.4 * 0.78, z), 0.003, false);
    }
    // 3: Hootsworth's glassy amber eyes and a hard head tilt
    x = CARD_ACTOR_X[2]; const tilt = Math.sin(t * 0.7) * 0.12;
    const owl = put('card_owl', x, base, 0, 0.85, 0, 0, 0, 0, 0.08 + tilt * 0.3);   // facing you square-on, a slight head cock
    if (owl) for (const s of [-1, 1]) {
      // dull amber glass eyes seated inside the brass rims: placed through the owl's own transform so they
      // tilt with the head instead of floating off it (no glow)
      const ow = 0.08 + tilt * 0.3, oy = 0, sc = 0.85;
      V3.set(this.tmp2 || (this.tmp2 = V3.create()), s * 0.15, 1.26, -0.4); M4.transformPoint(this.tmp, owl.model, this.tmp2);
      const e = R.trs('sphere', MAT.porcelain, this.tmp[0], this.tmp[1], this.tmp[2], oy, 0, ow, 0.092 * sc, 0.092 * sc, 0.05 * sc, false);
      if (e) { e.tint[0] = 1.1; e.tint[1] = 0.7; e.tint[2] = 0.25; }
      V3.set(this.tmp2, s * 0.15, 1.26, -0.445); M4.transformPoint(this.tmp, owl.model, this.tmp2);
      R.trs('sphere', MAT.rubber, this.tmp[0], this.tmp[1], this.tmp[2], oy, 0, ow, 0.03 * sc, 0.05 * sc, 0.012 * sc, false);
    }
    // 4: Doughbert squishes as he breathes
    x = CARD_ACTOR_X[3]; const sq = 1 + Math.sin(t * 3) * 0.025;
    const d = put('card_dough', x, base, -0.15, 0.85, 1.45, 1.2, 0.95, -CARD_LEAN * 0.35, 0.08);   // thrown back, laughing
    if (d) { d.model[0] *= sq; d.model[5] /= sq; d.model[10] *= sq; }
    // 5: the needle claw flexes; a red ember glows in the palm
    x = CARD_ACTOR_X[4];
    put('card_claw', x + 0.1, base + 0.2, Math.sin(t * 0.8) * 0.1, 0.9, 0.62, 0.6, 0.58, -CARD_LEAN * 2.4, 0);   // reaching down into the lens (gunmetal grey)
    const ge = R.trs('sphereLow', MAT.screen, x + 0.1, base + 0.95 * 0.9, z - 0.06, 0, 0, 0, 0.04, 0.04, 0.02, false); if (ge) { ge.emis[0] = 2.5 * (0.7 + 0.3 * Math.sin(t * 4)); ge.emis[1] = 0.2; ge.emis[2] = 0.1; }
  },
  // a key light from the upper left onto the actor
  light(sc) {
    const S = CARD_SHOTS[this.active];
    sc.flash.on = true; sc.flash.intensity = 30; sc.flash.tint[0] = S.tint[0]; sc.flash.tint[1] = S.tint[1]; sc.flash.tint[2] = S.tint[2];
    V3.set(sc.flash.pos, S.eye[0] - 0.8, S.eye[1] + 1.2, S.eye[2]);
    V3.set(this.tmp, S.at[0], S.at[1], S.at[2]);
    V3.sub(sc.flash.dir, this.tmp, sc.flash.pos); V3.normalize(sc.flash.dir, sc.flash.dir);
  },
  // copy the centre strip of the frame into the card, then put everyone back
  capture() {
    if (Monster.cardHold) { Monster.cardHold = false; if (this.savedYaw !== undefined) Monster.yaw = this.savedYaw; }
    const cv = this.canvases[this.active], src = Renderer.gl.canvas;
    if (cv) {
      const h = src.height, w = Math.min(src.width, Math.round(h * cv.width / cv.height));
      const c = cv.getContext('2d'), W = cv.width, H = cv.height;
      c.drawImage(src, (src.width - w) / 2, 0, w, h, 0, 0, W, H);
      // old-photo atmosphere: low haze, dust motes, scratches, grain and a heavy vignette
      let gr = c.createLinearGradient(0, H * 0.55, 0, H);
      gr.addColorStop(0, 'rgba(120,110,100,0)'); gr.addColorStop(1, 'rgba(120,110,100,0.32)');
      c.fillStyle = gr; c.fillRect(0, 0, W, H);
      let rnd = 1 + this.active * 7919;
      const rand = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; };
      for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(235,225,205,' + (0.08 + rand() * 0.25) + ')'; const r = 0.4 + rand() * 1.4; c.beginPath(); c.arc(rand() * W, rand() * H, r, 0, Math.PI * 2); c.fill(); }
      c.strokeStyle = 'rgba(230,220,200,0.16)'; c.lineWidth = 1;
      for (let i = 0; i < 4; i++) { const x = rand() * W; c.beginPath(); c.moveTo(x, rand() * H * 0.3); c.lineTo(x + (rand() - 0.5) * 8, H * (0.6 + rand() * 0.4)); c.stroke(); }
      const img = c.getImageData(0, 0, W, H), d = img.data;
      for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 22; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
      c.putImageData(img, 0, 0);
      gr = c.createRadialGradient(W / 2, H * 0.42, H * 0.12, W / 2, H * 0.5, H * 0.7);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.75)');
      c.fillStyle = gr; c.fillRect(0, 0, W, H);
    }
  }
};
