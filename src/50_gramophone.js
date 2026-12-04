// THE LOBBY GRAMOPHONE: a wind-up record player on a side table under the main office in the station yard,
// with a worn 78 of "It's Playwright" still on the platter. [E] drops the needle and the theme plays out of the
// horn, in the room; [E] again lifts the arm and the turntable winds down to a stop.
const Gramophone = {
  sector: 6, pos: V3.create(-2.4, 0.75, -145.72), on: false, pending: false, target: null,
  spin: 0, rate: 0, arm: 0, src: null, gain: null, crackle: null, tmp: V3.create(),

  reset() { this.halt(true); this.spin = 0; this.rate = 0; this.arm = 0; this.target = null; this.pending = false; },

  // the side table it stands on (built with the yard)
  build(L) {
    const x = this.pos[0], z = this.pos[2];
    L.solid(this.sector, x - 0.36, 0, z - 0.33, x + 0.36, 0.72, z + 0.33, MAT.wood, SURFACE.WOOD);
    L.geom(this.sector, x - 0.4, 0.72, z - 0.37, x + 0.4, 0.75, z + 0.37, MAT.wood);
    L.light(this.sector, x + 0.1, 1.85, z + 0.35, LIGHTING.fillColor, 1.6, 3.6, 0, 'bulb', 0.35);   // a bare bulb over it
  },

  play() {
    const A = Audio;
    if (!A.ctx || !A.ready) return;
    if (!MenuTheme.buf) { this.pending = true; MenuTheme.prepare(); GrabPack.showHint('The needle skates on the dust... try again in a moment.'); return; }
    const ctx = A.ctx, t = ctx.currentTime + 0.45;
    sfx('gramoDrop', this.pos);
    const out = A.dest(this.pos, 'sfx', 2.4, 1.25);
    // the horn: no lows, no highs, a honk in the middle, and a little room
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 260; hp.Q.value = 0.7;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; lp.Q.value = 0.8;
    const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 1250; pk.Q.value = 1.2; pk.gain.value = 5;
    this.gain = ctx.createGain(); this.gain.gain.setValueAtTime(0.0001, t); this.gain.gain.linearRampToValueAtTime(1.1, t + 0.25);
    hp.connect(lp); lp.connect(pk); pk.connect(this.gain); this.gain.connect(out);
    const s = ctx.createBufferSource(); s.buffer = MenuTheme.buf; s.loop = true; s.loopStart = 0; s.loopEnd = MenuTheme.loopEnd || MenuTheme.buf.duration;
    s.playbackRate.setValueAtTime(0.82, t); s.playbackRate.linearRampToValueAtTime(1, t + 0.5);   // the platter coming up to speed
    s.connect(hp); s.start(t);
    // the surface noise of the record itself, under the music
    const c = ctx.createBufferSource(), cf = ctx.createBiquadFilter(), cg = ctx.createGain();
    c.buffer = A.noiseBuf; c.loop = true; cf.type = 'bandpass'; cf.frequency.value = 2400; cf.Q.value = 0.6; cg.gain.value = 0.018;
    c.connect(cf); cf.connect(cg); cg.connect(this.gain); c.start(t);
    this.src = s; this.crackle = c; this.on = true; this.pending = false;
  },
  // lift the arm: the turntable runs down like a dying tape (or cuts at once, on a reset)
  halt(now) {
    this.on = false; this.pending = false;
    if (!this.src || !Audio.ctx) { this.src = null; return; }
    const t = Audio.ctx.currentTime, s = this.src, c = this.crackle, g = this.gain, d = now ? 0.05 : 1.5;
    try {
      if (!now) { sfx('gramoLift', this.pos); s.playbackRate.cancelScheduledValues(t); s.playbackRate.setValueAtTime(s.playbackRate.value, t); s.playbackRate.linearRampToValueAtTime(0.06, t + d); }
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0.0001, t + d);
      s.stop(t + d + 0.05); c.stop(t + d + 0.05);
    } catch (e) { /* already stopped */ }
    this.src = null; this.crackle = null; this.gain = null;
  },

  update(use, dt) {
    this.target = null;
    this.rate = damp(this.rate, this.on ? 1 : 0, this.on ? 3 : 1.4, dt);
    this.spin += this.rate * dt * Math.PI * 2 * 1.3;      // 78 rpm
    this.arm = damp(this.arm, this.on ? 1 : 0, 4, dt);
    if (this.pending && MenuTheme.buf) this.play();
    if (this.on && Streaming.current !== this.sector && V3.dist(this.pos, Player.body.pos) > 30) this.halt(false);
    if (!Game.isGameplay() || Streaming.current !== this.sector) return;
    const eye = Player.eyePos;
    if (V3.dist(this.pos, eye) > 2.6) return;
    V3.sub(this.tmp, this.pos, eye); V3.normalize(this.tmp, this.tmp);
    if (V3.dot(this.tmp, Renderer.camFwd) < 0.55) return;
    this.target = this;
    if (use) { if (this.on || this.pending) this.halt(false); else this.play(); }
  },

  submit(vis) {
    if (!vis[this.sector]) return;
    const R = RenderQueue, x = this.pos[0], y = this.pos[1], z = this.pos[2], a = this.tmp;
    R.trs('box', MAT.wood, x, y + 0.085, z, 0, 0, 0, 0.44, 0.17, 0.44);                    // the cabinet
    R.trs('box', MAT.copper, x, y + 0.172, z, 0, 0, 0, 0.42, 0.006, 0.42);                 // brass top plate
    R.trs('cyl', MAT.rubber, x, y + 0.175, z, this.spin, 0, 0, 0.18, 0.012, 0.18);          // the platter and the record
    const lab = R.trs('cyl', MAT.paint, x, y + 0.188, z, this.spin, 0, 0, 0.055, 0.002, 0.055);
    if (lab) { lab.tint[0] = 0.62; lab.tint[1] = 0.12; lab.tint[2] = 0.1; }               // oxblood label
    // a scuff on the label shows it turning
    R.trs('box', MAT.canvas, x + Math.cos(this.spin) * 0.03, y + 0.19, z - Math.sin(this.spin) * 0.03, this.spin, 0, 0, 0.03, 0.002, 0.008);
    // the tone arm: from its pivot at the back corner to the needle, raised off the record when stopped
    const px = x + 0.16, pz = z - 0.15, py = y + 0.2;
    V3.set(a, px, py, pz);
    const nx = x + 0.04 + 0.06 * (1 - this.arm), nz = z + 0.06, ny = y + 0.193 + 0.045 * (1 - this.arm);
    R.seg('cylLow', MAT.steel, a, V3.set(_gr.b, nx, ny + 0.012, nz), 0.008);
    R.trs('box', MAT.steel, nx, ny + 0.006, nz, 0.6, 0, 0, 0.025, 0.018, 0.035);           // the sound box
    R.trs('cyl', MAT.copper, px, y + 0.175, pz, 0, 0, 0, 0.022, 0.03, 0.022);
    // the horn: a brass neck up from the back, flaring out over the table towards the room
    V3.set(_gr.c, x - 0.12, y + 0.18, z - 0.16); V3.set(_gr.d, x - 0.1, y + 0.42, z - 0.12);
    R.seg('cylLow', MAT.copper, _gr.c, _gr.d, 0.022);
    V3.set(_gr.e, x - 0.02, y + 0.72, z + 0.18);
    R.seg('cone', MAT.copper, _gr.e, _gr.d, 0.25);
    // the crank on the side, turning slowly while it plays
    const ca = this.spin * 0.25, cx = x + 0.23, cy = y + 0.09;
    V3.set(_gr.c, cx, cy, z); V3.set(_gr.d, cx + 0.05, cy + Math.sin(ca) * 0.06, z + Math.cos(ca) * 0.06);
    R.seg('cylLow', MAT.steel, _gr.c, _gr.d, 0.006);
    R.trs('cyl', MAT.wood, _gr.d[0], _gr.d[1] - 0.02, _gr.d[2], 0, 0, 0, 0.012, 0.045, 0.012);
  }
};
const _gr = { b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create() };

Object.assign(SFX, {
  // the needle settling into the groove: a soft thump, a scratch and the lead-in crackle
  gramoDrop(t, pos) {
    const out = Audio.dest(pos, 'sfx', 2, 1.3);
    Audio.tone(t, 'sine', 140, 70, 0.08, 0.12, out);
    Audio.noise(t, 0.05, 0.12, 3800, 'bandpass', out, 1.5);
    for (let i = 0; i < 6; i++) Audio.noise(t + 0.06 + i * 0.055 + Math.random() * 0.02, 0.012, 0.05, 2600, 'highpass', out);
  },
  // the arm lifting off: a scrape and the click of the rest
  gramoLift(t, pos) {
    const out = Audio.dest(pos, 'sfx', 2, 1.3);
    Audio.noise(t, 0.12, 0.08, 2200, 'bandpass', out, 2);
    Audio.ring(t + 0.15, [1900, 4100], 0.06, 0.05, out);
  }
});
