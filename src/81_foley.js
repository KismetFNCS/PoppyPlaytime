// FOLEY: sounds that were recorded instead of made ======================================
// The clips are baked into the file (97_foley_data.js), a few takes of each, and opened a little at a time once there is
// an audio engine to open them with. Foley.play(name, t, out, {vol, rate, vary, at, dur, lp}) plays one: never the same
// take twice running, never at quite the same pitch. It says no (null) while a clip is not open yet, and then whatever
// asked falls back on the made-up sound it had before.
// =====================================================================================
const Foley = {
  bufs: Object.create(null), last: Object.create(null), started: false, open: 0, total: 0,
  load() {
    if (this.started || !Audio.ctx || typeof FOLEY_CLIPS === 'undefined') return; this.started = true;
    const Q = []; for (const k in FOLEY_CLIPS) { this.bufs[k] = []; FOLEY_CLIPS[k].forEach((b, i) => Q.push([k, i, b])); } this.total = Q.length;
    const next = () => {
      const q = Q.shift(); if (!q) return; let p;
      try { const bin = atob(q[2]), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); p = Audio.ctx.decodeAudioData(a.buffer); } catch (e) { return setTimeout(next, 20); }
      p.then(b => { this.bufs[q[0]].push(b); this.open++; }, () => {}).then(() => setTimeout(next, 4));
    };
    for (let i = 0; i < 3; i++) next();
  },
  has(n) { this.load(); const b = this.bufs[n]; return !!(b && b.length); },
  play(n, t, out, o) {
    if (!this.has(n)) return null; o = o || {};
    const B = this.bufs[n], c = Audio.ctx; let i = Math.floor(Math.random() * B.length); if (B.length > 1 && i === this.last[n]) i = (i + 1) % B.length; this.last[n] = i;
    const s = c.createBufferSource(), g = c.createGain(), v = o.vary === undefined ? 0.05 : o.vary; s.buffer = B[i]; s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * v); g.gain.value = o.vol === undefined ? 1 : o.vol;
    let f = null; if (o.lp || o.hp) { f = c.createBiquadFilter(); f.type = o.lp ? 'lowpass' : 'highpass'; f.frequency.value = o.lp || o.hp; s.connect(f); f.connect(g); } else s.connect(g);
    g.connect(out || Audio.buses.sfx); const at = o.at || 0;
    if (o.dur) { g.gain.setValueAtTime(g.gain.value, t + Math.max(0, o.dur - 0.08)); g.gain.linearRampToValueAtTime(0.0001, t + o.dur); s.start(t, at, o.dur + 0.02); } else s.start(t, at);
    Audio.release(s, g, f); return s;
  },
  // while he is after you he laughs, off and on, wherever he is
  laughT: 6,
  tick(dt) {
    const M = Monster, on = M.active && M.visible && !M.kill.on && Game.isGameplay() && !Dialogue.current && !(Cine.on && Cine.w > 0.5) && (Game.chaseActive || LowerLab.rs >= 2 && LowerLab.rs <= 6 || Ending.st >= 12 && Ending.st <= 13 || M.state === MSTATE.LINE_OF_SIGHT_CHASE);
    if (!on) { this.laughT = Math.max(this.laughT, 3); return; }
    this.laughT -= dt; if (this.laughT < 0) { this.laughT = 9 + Math.random() * 8; sfx('laugh', M.head, Math.random() < 0.3 ? 'long' : 0); }
  }
};
{
  const old = SFX.laugh;
  // his own laugh (kind: 'long' the one that goes on and on, 'short' the one that hits)
  SFX.laugh = (t, pos, kind) => { const out = pos ? Audio.dest(pos, 'scare', 7, 0.7) : Audio.buses.scare; return Foley.play(kind === 'long' ? 'laughLong' : kind === 'short' ? 'laughShort' : 'laugh', t, out, { vol: 0.95, vary: 0.02 }) || old(t); };
}
