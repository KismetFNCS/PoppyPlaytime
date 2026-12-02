// =====================================================================================
// DREAD: the psychological horror layer. While it is quiet - no chase, no boss, nobody talking - a dread
// slowly builds: faster in the dark (flashlight off), faster when your friends are far away, and it eases
// when they are close or something actually happens. The higher it is, the more often small wrong things
// happen around you, never twice the same in a row:
//   GLIMPSE   a tall thin dark figure stands at the edge of your view down the room; look straight at it and
//             it is gone (it never comes closer, and it never hurts you)
//   WHISPER   your name, breathed from just behind you (once you know your own name)
//   STEPS     footsteps behind you, keeping time with yours, that stop a moment after you stop
//   MIMIC     Mr. Morsel's voice calling for you from far off - while Mr. Morsel is standing right beside you
//   LIGHTS    every light in the room dies for a few seconds, then comes back as if nothing happened
// None of it is ever explained.
// =====================================================================================
const DREAD_MIMIC = [['(from somewhere far behind you) Bud? Buuud? Where\'d you go?', '...That wasn\'t me. Bud. That wasn\'t me.'],
  ['(from down the hall, in Morsel\'s voice) Over here, Rich! I found the way out! Come quick!', '...I\'m right here. I\'ve been right here the whole time.'],
  ['(through the wall, in Morsel\'s voice) Help... it\'s got me... help me, Rich...', 'Don\'t listen to it. Don\'t you DARE go toward it.']];

const Dread = {
  level: 0, nextT: 40, last: '', ghost: null, steps: 0, stepT: 0, stepFrom: V3.create(), lightsT: 0, tmp: V3.create(), tmp2: V3.create(),
  reset() { this.level = 0; this.nextT = 40; this.last = ''; this.ghost = null; this.steps = 0; this.lightsT = 0; },
  quiet() {
    return Game.isGameplay() && state === STATE.GAMEPLAY_ACTIVE && !Game.chaseActive && Game.threat < 0.15 && !Boss.active && !Player.hidden && !Dialogue.busy() &&
      !(Monster.active && Monster.visible) && !(typeof DeepWorks !== 'undefined' && DeepWorks.vault && DeepWorks.vault.active) && !Game.cutsceneActive();
  },
  update(dt) {
    const b = Player.body.pos;
    const P = Cast.plush, friend = (P && !P.hidden && Math.hypot(P.pos[0] - b[0], P.pos[2] - b[2]) < 7) || (Lovey.active && Math.hypot(Lovey.pos[0] - b[0], Lovey.pos[2] - b[2]) < 8);
    if (this.quiet()) this.level = Math.min(1, this.level + dt * (0.006 + (Player.flashOn ? 0 : 0.012) + (friend ? 0 : 0.008)));
    else this.level = Math.max(0, this.level - dt * 0.05);
    if (friend) this.level = Math.max(0, this.level - dt * 0.002);
    this.updateGhost(dt); this.updateSteps(dt);
    if (this.lightsT > 0) { this.lightsT -= dt; Lights.blackout = this.lightsT > 0.4 ? 0.85 + 0.15 * Math.sin(Game.time * 40) : 0; }
    this.nextT -= dt * (0.4 + this.level * 1.6);
    if (this.nextT > 0 || !this.quiet() || this.level < 0.25) return;
    this.nextT = 30 + gameRng() * 35;
    const pick = ['GLIMPSE', 'WHISPER', 'STEPS', 'MIMIC', 'LIGHTS'].filter(k => k !== this.last && (k !== 'WHISPER' || Game.nameKnown) && (k !== 'MIMIC' || (P && !P.hidden && Math.hypot(P.pos[0] - b[0], P.pos[2] - b[2]) < 6)));
    const k = pick[(gameRng() * pick.length) | 0]; if (!k) return;
    this.last = k; this.level = Math.max(0, this.level - 0.3);
    if (k === 'GLIMPSE') this.startGhost();
    else if (k === 'WHISPER') { this.behind(1.4, this.tmp); sfx('whisper', this.tmp); if (Settings.values.subtitles) GrabPack.showHint('(a whisper, right behind you)  ...Rich...'); }
    else if (k === 'STEPS') { this.steps = 4 + ((gameRng() * 3) | 0); this.stepT = 0.6; }
    else if (k === 'MIMIC') { const L = DREAD_MIMIC[(gameRng() * DREAD_MIMIC.length) | 0]; Dialogue.say('THIMBLE', L[0]); Dialogue.say('THIMBLE', L[1]); this.behind(18, this.tmp); sfx('voiceBlip', this.tmp); }
    else if (k === 'LIGHTS') { this.lightsT = 3.2; sfx('drone', Player.eyePos); sfx('creak', this.behind(6, this.tmp)); }
  },
  // a point behind you at distance d
  behind(d, out) { const f = Renderer.camFwd, e = Player.eyePos; return V3.set(out, e[0] - f[0] * d, e[1] - 0.2, e[2] - f[2] * d); },
  // the figure: off to one side of your view, far down the room, with a clear line to it
  startGhost() {
    const e = Player.eyePos, yaw = Player.yaw + (gameRng() < 0.5 ? 1 : -1) * (0.55 + gameRng() * 0.25), d = 12 + gameRng() * 8;
    const x = e[0] - Math.sin(yaw) * d, z = e[2] - Math.cos(yaw) * d;
    if (Level.sectorAt(x, z) !== Streaming.current) return;
    V3.set(this.tmp, x, 1.6, z);
    if (!Physics.lineOfSight(e, this.tmp, LAYER.SIGHT)) return;
    this.ghost = { pos: V3.create(x, 0, z), t: 0, yaw: Math.atan2(-(e[0] - x), -(e[2] - z)) };
  },
  updateGhost(dt) {
    const G = this.ghost; if (!G) return;
    G.t += dt;
    const e = Player.eyePos, f = Renderer.camFwd;
    V3.set(this.tmp, G.pos[0] - e[0], 1.5 - e[1], G.pos[2] - e[2]);
    const d = V3.len(this.tmp), look = V3.dot(this.tmp, f) / (d || 1);
    // looked at, walked toward, or left too long: gone, with a breath of static
    if (look > 0.965 || d < 7 || G.t > 5 || !this.quiet()) { if (look > 0.965) { sfx('staticBurst', G.pos); Player.addTrauma(0.12); } this.ghost = null; }
  },
  updateSteps(dt) {
    if (this.steps <= 0) return;
    const moving = Math.hypot(Player.body.vel[0], Player.body.vel[2]) > 0.6;
    this.stepT -= dt;
    if (this.stepT <= 0) {
      this.stepT = moving ? 0.48 : 0.7;
      sfx('footstep', this.behind(4.5 + gameRng(), this.tmp));
      if (!moving) this.steps -= 2; else this.steps--;
    }
  },
  submit(vis) {
    const G = this.ghost; if (!G || !vis[Streaming.current]) return;
    const R = RenderQueue, x = G.pos[0], z = G.pos[2], c = Math.cos(G.yaw), s = Math.sin(G.yaw);
    const pt = (lx, y, lz) => V3.set(this.tmp2, x + lx * c + lz * s, y, z - lx * s + lz * c);
    const dark = (q) => { if (q) { q.tint[0] = q.tint[1] = q.tint[2] = 0.03; } return q; };
    // very tall and thin, shoulders hunched, arms hanging to its knees, the brim of a hat
    pt(0, 0.2, 0); V3.copy(this.tmp, this.tmp2); pt(0, 2.3, 0); dark(R.seg('cylLow', MAT.rubber, this.tmp, this.tmp2, 0.13, false));
    dark(R.trs('sphereLow', MAT.rubber, this.tmp2[0], 2.52, this.tmp2[2], G.yaw, 0, 0, 0.17, 0.2, 0.17, false));
    dark(R.trs('cyl', MAT.rubber, this.tmp2[0], 2.66, this.tmp2[2], G.yaw, 0.1, 0, 0.34, 0.02, 0.34, false));
    for (const sx of [-1, 1]) {
      pt(sx * 0.22, 2.2, 0); V3.copy(this.tmp, this.tmp2); pt(sx * 0.3, 0.75, -0.05); dark(R.seg('cylLow', MAT.rubber, this.tmp, this.tmp2, 0.045, false));
      pt(sx * 0.09, 0.2, 0); V3.copy(this.tmp, this.tmp2); pt(sx * 0.1, 0, 0); dark(R.seg('cylLow', MAT.rubber, this.tmp, this.tmp2, 0.06, false));
    }
    // two pinpricks of eye, barely there
    for (const sx of [-1, 1]) { pt(sx * 0.06, 2.55, -0.16); const q = R.trs('sphereLow', MAT.screen, this.tmp2[0], this.tmp2[1], this.tmp2[2], 0, 0, 0, 0.012, 0.012, 0.012, false); if (q) { q.emis[0] = 0.9; q.emis[1] = 0.85; q.emis[2] = 0.7; } }
  }
};
