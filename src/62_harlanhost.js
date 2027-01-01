// =====================================================================================
// HARLAN IN STARBY: the arc of Harlan Smithers from the end of the Ward to Sunnyside Home.
//   THE STATION (end of the Ward): his television-headed body is waiting on the cable-car platform. He wants to
//     ride across with you; the body is failing. The lights stutter and die, and in three pops of light the
//     Surgeon is standing behind him, then has him, then both are gone. When the lights come back the platform
//     is empty but for sparks. Then Starby's little screen fills with his face: he has jumped into the toy on
//     your wrist.
//   THE RIDE (A Better Place, the Production Floor, the Lower Lab, down to the Core): he rides in Starby and does
//     Starby's jobs himself - his face on the screen whenever he talks; the blacklight on when you pass hidden
//     ink; the flashlight on when it is too dark to see; a nudge toward the objective when you have been stuck
//     a while; and what he remembers of each place.
//   THE CORE (57_reactor.js): you wire Starby into the transfer console and he runs down the wire into body number
//     six. He pays you with nothing: the NEGATION RESERVE is empty, and he says somebody has been very thorough.
//   THE BETRAYAL (Sunnyside Home): he is waiting at the foot of the lift, and he has come to kill you himself. The
//     cradles, the scanners, every door in the place wants living hands, and yours are the only pair left. He has
//     you by the throat; Mr. Morsel goes for his knees with the staff and is kicked across the floor. Then the
//     lights die, and in three pops of light Oliver is standing over Mr. Morsel, then has him. Harlan drops you.
//     Oliver comes in under the arch with Mr. Morsel dangling from one hand, says Harlan's own words back to him in
//     Harlan's own voice, laughs, and tells him he won't be surviving the next minute. Harlan had the formula all
//     along: he goes for Oliver with the injector, and loses the hand that holds it. Then he tries to jump back
//     into Starby. He almost makes it. The body is dropped in front of you.
//   THE FORMULA: the injector has skidded to your feet. Take it: three doses, for the blue hand's three tubes.
// Checkpoints keep it in Game.checkpoint.flags.host (1: he is in Starby).
// =====================================================================================
const HOST = {
  // the station: where his body waits (on the platform, by the boarding gate, facing the door you come in by)
  stand: [55.4, -240.4], yaw: Math.PI / 2,
  // where the Surgeon is in the first pop of light (behind him, between him and the rock)
  surgeon: [56.6, -241.5],
  // Sunnyside: where he waits at the foot of the lift, facing it
  sunny: [-15.0, -346.6],
  // the betrayal: where you are held, where his body falls, where the injector stops
  held: [-15.0, -344.4], fallen: [-14.5, -346.5], injector: [-15.0, -345.75]
};
// what he says when he turns the blacklight on, the flashlight on, a nudge after you've been stuck a while,
// and what he remembers of each place (A Better Place, the Production Floor, the Lower Lab)
const HOST_UV = [
  'Hold still. There is writing on that wall only the lamp can see. Let me.',
  'Ink. Somebody wrote here and didn\'t want the day shift reading it. Lamp on.',
  'Wait - the blacklight. There. You were about to walk straight past it.'
];
const HOST_DARK = [
  'You can\'t see a thing, and neither can I. Light.',
  'It\'s black as a pocket in here. I\'ll put the lamp on.',
  'Lamp. Don\'t argue with me, I can see your feet better than you can.'
];
const HOST_HINT = [
  'You\'ve been going round in circles, Mr. Loveitz. Let me look at the job sheet.',
  'If you\'re stuck, say so. I can read the board from in here.',
  'Stop. Breathe. Here is what we are supposed to be doing.',
  'Thirty years running this place. Let me save you a few minutes.'
];
const HOST_LORE = {
  1: ['This village was my idea, you know. Somewhere for the children to sleep that didn\'t look like a factory. It still looks like a factory.',
      'They painted every door a different colour so nobody would get lost. Nobody got lost. They just didn\'t come back.',
      'Mind the houses with the boards over the windows. Those were the quiet rooms.'],
  2: ['The Production Floor. Two thousand toys a shift, and every one of them checked by hand. My hand, for a while.',
      'Hear that belt? It hasn\'t stopped in thirty years. Nobody remembers where the switch is.',
      'They built the big ones up here. The ones that were meant to hug back.'],
  3: ['The Lower Lab. I signed the papers for every room on this corridor. I never once came down to look.',
      'Smell that? Formaldehyde and burnt rubber. That\'s what the future smelled like, in our day.',
      'Oliver was the first one through these doors. He walked in on his own two feet.']
};

// the injector: a steel gun with the three glass vials of the formula side by side on its back
const Injector = {
  P: [0, 1, 2, 3].map(() => V3.create()), X: V3.create(),
  // p its middle, f the way its needle points, u the way the vials face, k its size, g how brightly they glow
  draw(p, f, u, k, g) {
    const R = RenderQueue, [A, B, C, D] = this.P, X = V3.cross(this.X, f, u); V3.normalize(X, X);
    const at = (o, a, b, c) => V3.set(o, p[0] + (f[0] * a + u[0] * b + X[0] * c) * k, p[1] + (f[1] * a + u[1] * b + X[1] * c) * k, p[2] + (f[2] * a + u[2] * b + X[2] * c) * k);
    const rod = (m, a0, b0, c0, a1, b1, c1, r, col, e) => { const it = R.seg('cylLow', m, at(A, a0, b0, c0), at(B, a1, b1, c1), r * k, false); if (it && col) { it.tint[0] = col[0]; it.tint[1] = col[1]; it.tint[2] = col[2]; } if (it && e) { it.emis[0] = e[0]; it.emis[1] = e[1]; it.emis[2] = e[2]; } return it; };
    rod(MAT.steel, -0.12, 0, 0, 0.1, 0, 0, 0.026, [0.9, 0.92, 0.95]);
    rod(MAT.steel, 0.1, 0, 0, 0.14, 0, 0, 0.014, [1.1, 1.1, 1.1]);
    rod(MAT.steel, 0.14, 0, 0, 0.26, 0, 0, 0.0035, [1.4, 1.4, 1.4]);
    rod(MAT.rubber, -0.07, -0.01, 0, -0.1, -0.13, 0, 0.019, [0.2, 0.2, 0.2]);
    rod(MAT.steel, -0.12, 0, 0, -0.17, 0, 0, 0.007, [1, 1, 1]); rod(MAT.steel, -0.17, 0, -0.03, -0.17, 0, 0.03, 0.007, [1, 1, 1]);
    for (let i = -1; i <= 1; i++) {
      rod(MAT.screen, -0.06, 0.036, i * 0.034, 0.055, 0.036, i * 0.034, 0.0135, [0.15, 1.0, 0.35], [0.05 * g, 1.0 * g, 0.22 * g]);
      for (const a of [-0.068, 0.055]) rod(MAT.steel, a, 0.036, i * 0.034, a + 0.013, 0.036, i * 0.034, 0.0165, [0.8, 0.8, 0.82]);
    }
  }
};

const HarlanHost = {
  // the betrayal: hs its beat (-1 not running), ht seconds into it, hb his body (drawn by the scene), inj the injector,
  // neg you have the formula, prompt (HUD)
  neg: false, hs: -1, ht: 0, h0: false, hb: null, inj: null, prompt: '', eye: V3.create(), star: 0,
  ws: 0, wt: 0, bt: 0, q: null, qi: 0, q0: false, qt: 0,
  bo: -1, sparkT: 0, said: {}, lastLine: null, flickT: 40, uvAuto: 0, uvI: 0, darkT: 0, darkI: 0, flashAuto: -1,
  flashCool: 0, lightT: 0, lightK: 1, objText: '', objT: 0, hintI: 0, stageT: 0, stageOf: -1, loreI: 0,
  tmp: V3.create(), tmp2: V3.create(), t3: V3.create(), homeS: 0,

  reset() {
    this.ws = 0; this.wt = 0; this.bt = 0; this.q = null; this.bo = -1; this.said = {}; this.lastLine = null;
    this.flickT = 40; this.uvAuto = 0; this.darkT = 0; this.flashAuto = -1; this.flashCool = 0; this.objT = 0;
    this.stageT = 0; this.stageOf = -1; this.loreI = 0; this.sparkT = 0;
    this.neg = false; this.hs = -1; this.hb = null; this.inj = null; this.prompt = ''; this.star = 0; this.spent = false;
    if (typeof Lights !== 'undefined') Lights.blackout = 0;
  },
  // after a checkpoint load: a checkpoint past the station has him in Starby already
  restore() {
    this.reset();
    const f = Game.checkpoint && Game.checkpoint.flags;
    if ((f && f.host) || Game.stage >= 1) this.ws = 9;
    if (Game.stage === CAGES.S && f && f.cages >= 1) { this.bt = 9; this.neg = true; this.lay(); }
  },
  flag() { return this.ws >= 9 ? 1 : 0; },
  harlan() { return typeof Models !== 'undefined' && Models.creatures ? Models.creatures.find(c => c.name === 'wanderer') : null; },
  surgeonC() { return typeof Models !== 'undefined' && Models.creatures ? Models.creatures.find(c => c.name === 'surgeon') : null; },
  ready() { return typeof Models !== 'undefined' && !!Models.get('wanderer'); },
  // he is riding in Starby: from the station to the transfer in the Core
  inStarby() {
    const s = Game.stage;
    return (s === 0 && this.ws >= 9) || (s >= 1 && s <= 3) || (s === 4 && typeof Reactor !== 'undefined' && Reactor.st < 8);
  },
  holding() { return (this.ws >= 2 && this.ws < 4) || (this.bt >= 1 && this.bt < 9); },
  // the formula: in the blue hand once you have taken the injector off the floor
  negation() { return this.neg; },
  say(id, who, line, o) { if (this.said[id]) return false; this.said[id] = true; Dialogue.say(who, line, o); return true; },

  // ---------------------------------------------------------------- a little script runner
  run(steps) { this.q = steps; this.qi = 0; this.q0 = false; this.qt = 0; },
  tickQ(dt) {
    const s = this.q && this.q[this.qi];
    if (!s) { this.q = null; return; }
    if (!this.q0) { this.q0 = true; this.qt = 0; if (s.fn) s.fn.call(this); if (s.say) for (const [w, l, o] of s.say) Dialogue.say(w, l, o); }
    this.qt += dt;
    const done = !(s.say && Dialogue.busy()) && !(s.wait && this.qt < s.wait) && !(s.until && !s.until.call(this));
    if (done || this.qt > (s.max || 60)) { this.qi++; this.q0 = false; }
  },
  yawTo(a, b) { return Math.atan2(-(b[0] - a[0]), -(b[2] - a[2])); },

  // ---------------------------------------------------------------- his body as a puppet (the station, Sunnyside)
  wake(C, S, x, z, yaw) {
    C.act = null; C.puppet = (c, dt) => this.puppet(c, dt); C.gone = 0; C.sector = S; C.mode = 'PUPPET'; C.lunge = 0; C.head = 0;
    C.twitch = 0; C.speed = 0; C.ph = C.ph || 0; V3.set(C.pos, x, 0, z); C.yaw = yaw; C.hold = false;
  },
  puppet(C, dt) {
    const b = Player.body.pos, toP = this.yawTo(C.pos, b), dP = Math.hypot(b[0] - C.pos[0], b[2] - C.pos[2]);
    C.twitch = Math.max(0, (C.twitch || 0) - dt);
    C.sndT = (C.sndT || 0) - dt;
    if (C.sndT <= 0) { C.sndT = 3 + gameRng() * 4; sfx('wandererStatic', V3.set(this.t3, C.pos[0], 1.9, C.pos[2])); if (gameRng() < 0.5) C.twitch = 0.35; }
    C.speed = damp(C.speed || 0, 0, 6, dt);
    // Sunnyside: when he calls Oliver he lifts his screen to the dark under the dome
    const up = this.bt >= 3 && this.bt < 9;
    C.yaw += wrapAngle(toP - C.yaw) * Math.min(1, dt * (up ? 1 : 3));
    const look = dP < 9 ? clamp(wrapAngle(toP - C.yaw), -1, 1) : 0;
    C.head = damp(C.head || 0, look, 3, dt);
    C.lunge = damp(C.lunge || 0, this.bo > 3.5 && this.bo < 4.6 ? 0.6 + 0.3 * Math.sin(Game.time * 31) : 0, 10, dt);
    if (this.bo > 2.0 && this.bo < 4.6) C.twitch = 1;
    // you can't walk through him
    if (dP < 0.55 && dP > 0.001 && Math.abs(b[1] - C.pos[1]) < 1.5) { const k = (0.55 - dP) / dP; b[0] += (b[0] - C.pos[0]) * k; b[2] += (b[2] - C.pos[2]) * k; }
  },
  head(C) { return V3.set(this.tmp, C.pos[0], 1.85, C.pos[2]); },

  // ---------------------------------------------------------------- the station at the end of the Ward
  station(dt) {
    const b = Player.body.pos, C = this.harlan();
    if (this.ws === 0) {
      // his body is there when you come through the door (he was waiting for you)
      if (!C || !this.ready() || !Streaming.visible[CHASM_SECTOR] || (typeof Collapse !== 'undefined' && Collapse.holding())) return;
      this.wake(C, CHASM_SECTOR, HOST.stand[0], HOST.stand[1], HOST.yaw);
      this.ws = 1;
    }
    if (this.ws === 1) {
      // (still ours? a scene in the Ward that had him since has let go of him: he is put back on his spot)
      if (C && !C.puppet && this.ready()) this.wake(C, CHASM_SECTOR, HOST.stand[0], HOST.stand[1], HOST.yaw);
      if (C && C.gone > 0) C.gone = 0;
      const onPlat = Streaming.current === CHASM_SECTOR && b[0] > 46.6 && b[0] < 58.6 && b[2] > PLAT_Z0 && b[2] < PLAT_Z1 + 0.5;
      if (onPlat && Game.isGameplay() && !Chapter.riding() && !(CableCar.riding && CableCar.riding())) this.stationTalk();
      return;
    }
  },
  stationTalk() {
    this.ws = 2;
    Dialogue.clear();
    this.run([
      { say: [['HARLAN', '(the television on his shoulders crackles awake) Mr. Loveitz. You found the way out. I did wonder if you would.'],
              ['THIMBLE', 'Bud, it\'s HIM. The tray-pusher. Keep your hands up!'],
              ['HARLAN', 'Relax. I came to ride across with you. There\'s a village on the far side, and I would rather not walk the dark alone in this body. It\'s failing.'],
              ['HARLAN', 'Every joint grinds. The signal slips. If it slips for good while he\'s still doing his rounds—']] },
      { fn() { this.ws = 3; this.bo = 0; const C = this.harlan(); if (C) { Cine.rush(V3.copy(this.tmp2, Player.cam.eye), this.head(C), 0.8); } }, until() { return this.bo < 0; }, max: 20 },
      { wait: 0.7 },
      { fn() { if (typeof Pip !== 'undefined') Pip.harlanHack({}); }, wait: 0.9 },
      { say: [['HARLAN', '(tinny and close - out of the little speaker on your wrist) ...Don\'t scream. It\'s me.'],
              ['THIMBLE', '...Harlan? Where ARE you?'],
              ['HARLAN', 'Look down. In your little star. It has a radio, a lamp and a battery. It will do.'],
              ['THIMBLE', 'Get OUT of Starby!'],
              ['HARLAN', 'And go where? He took the body apart in the dark like a clock. I jumped. This was the nearest thing with a wire in it.'],
              ['HARLAN', 'Below the factory there\'s a place where the company kept spare bodies. The Core. Carry me there, and I\'ll make it worth your while.'],
              ['HARLAN', 'Until then I see what Starby sees. Better, probably. I\'ll mind the lamp, the blacklight and the job sheet. You keep walking.']] },
      { fn() { this.ws = 9; UI.setObjective('THE CABLE CAR. Ride it across the chasm to A BETTER PLACE. Harlan is riding in STARBY now.'); } }
    ]);
  },
  // the Surgeon takes him. The lights stutter and die; a pop: it is standing right behind him. A hand comes over his
  // shoulder, he is lifted off the floor by the neck, kicking; the dark, and the sound of him coming apart; then
  // what is left is dragged down the platform by the legs, claws screeching on the boards, until the dark has him
  blackout(dt) {
    const t0 = this.bo, t = (this.bo += dt), at = s => t0 < s && t >= s, C = this.harlan(), S = this.surgeonC(), T = Game.time, X = HOST.stand[0], Z = HOST.stand[1];
    const yw = HOST.yaw, fx = -Math.sin(yw), fz = -Math.cos(yw), rx = Math.cos(yw), rz = -Math.sin(yw), P = (o, f, r, y) => V3.set(o, X + fx * f + rx * r, y, Z + fz * f + rz * r);
    const E = this.be || (this.be = [V3.create(), V3.create(), V3.create()]), lift = smoothstep(4.5, 6.2, t), buzz = Math.sin(T * 51) * Math.sin(T * 17.3) > 0.15;
    Lights.blackout = t < 1.7 ? (Math.sin(t * 47) > 0.2 ? 0.85 : 0.15) : t < 2.2 ? 0.97 : t < 2.62 ? 0.05 : t < 3.75 ? 0.97 : t < 8.1 ? (buzz ? 0.12 : 0.62) : t < 10.3 ? 0.98 : t < 13.6 ? (buzz ? 0.2 : 0.7) : t < 14.6 ? 0.97 : Math.max(0, 0.97 - (t - 14.6) * 1.4);
    const hp = V3.set(E[2], X, 1.85 + 0.75 * lift, Z);
    if (at(0.05)) { sfx('click', hp); Cine.rush(P(E[0], 2.5, 0.35, 1.6), P(E[1], 0, 0, 1.75), 0.9); }
    if (at(0.5)) sfx('surgeonWheeze', P(this.t3, -2.5, 0, 2.1));
    if (at(1.1)) Dialogue.say('THIMBLE', '(a whisper; he is staring past Harlan, into the dark) ...Bud. Behind him.', DLG_FORCE);
    // the first pop: standing behind him, a head and a half taller, looking down
    if (at(1.8) && S) {
      this.homeS = S.sector; S.gone = 0; S.sector = CHASM_SECTOR; S.mode = 'WATCH'; S.speed = 0; S.lunge = 0; S.lift = S.lock = S.eat = 0; S.head = 0; P(S.pos, -0.95, 0.1, 0); S.yaw = yw;
      S.puppet = (c, d) => { c.twitch = Math.max(0, (c.twitch || 0) - d); };
    }
    if (at(2.2)) { sfx('surgeonOptic', P(this.t3, -1, 0, 2.4)); sfx('staticBurst', hp); Player.addTrauma(0.35); }
    if (at(2.9)) { Dialogue.clear(true); Dialogue.say('HARLAN', '(the static jumping) No. No, not y—', DLG_FORCE); }
    // the hand, and up he goes
    if (at(3.7)) {
      sfx('surgeonShing', hp); sfx('grab', hp); Player.addTrauma(0.6); Dialogue.clear(true); Cine.cut(P(E[0], 1.9, -1.35, 0.75), P(E[1], -0.1, 0, 2.0)); Cine.shake = 0.8;
      if (S) { S.mode = 'CATCH'; S.lock = 1; P(S.pos, -0.62, -0.28, 0); }
      if (C) C.act = (g, b) => {
        const q = Game.time, k = Math.sin(q * 13), l = Math.sin(q * 11.3 + 1), up = smoothstep(4.5, 6.2, this.bo);
        b(0, -1, 0.12 + 0.1 * k * up, 0.12 * l, 0.05 * k, up * 0.72); b(1, 0, 0.14 + 0.05 * l, 0.12 * k, 0.05 * l); b(2, 1, 0.3 + 0.12 * l, 0.3 * k, 0.22 * Math.sin(q * 7));
        for (let i = 0; i < 2; i++) { const m = i ? -1 : 1, u = Math.sin(q * 12 + i * 2.6); b(3 + i * 2, 0, (0.35 + 0.55 * u) * up, 0, m * 0.06); b(4 + i * 2, 3 + i * 2, -(0.5 + 0.45 * Math.sin(q * 12 + i * 2.6 - 1)) * up, 0, 0); b(7 + i * 2, 1, 1.1 + 0.8 * up + 0.35 * Math.sin(q * 9 + i * 1.9), 0, m * (0.25 - 0.2 * up)); b(8 + i * 2, 7 + i * 2, 1.15 + 0.35 * u, 0, 0); }
      };
    }
    if (S && t > 3.7 && t < 8.1) S.lift = lift;
    if (at(4.6)) { sfx('servoWhine', hp); sfx('grind', hp); }
    if (at(5.3)) { sfx('scream', hp); sfx('staticBurst', hp); }
    if (at(6.3)) { sfx('surgeonWheeze', hp); Cine.rush(P(E[0], 1.25, 0.75, 1.75), P(E[1], -0.2, 0, 2.55), 1.4); }
    if (t > 4.2 && t < 8.1 && gameRng() < dt * 11) { Particles.burst(hp, 7, 'spark'); sfx('cableArc', hp); Lights.pulse(hp, 0.6, 0.75, 1.0, 7, 5, 0.2, 0); }
    if (at(7.5)) { sfx('surgeonShing', hp); Player.addTrauma(0.6); }
    // the dark: only the sound of it
    if (at(8.1)) { sfx('metalCrush', hp); sfx('shatter', hp); Particles.burst(hp, 26, 'spark'); Player.addTrauma(0.9); }
    if (at(8.6)) sfx('boneCrack', hp); if (at(9.1)) sfx('metalCrush', hp); if (at(9.6)) sfx('collapse', hp);
    // (on the floor by the time there is light again)
    if (at(8.9)) {
      if (C) C.pos[0] = X - 0.3;
      if (C) { C.yaw = -Math.PI / 2; C.act = (g, b) => {
        const q = Game.time; b(0, -1, -1.5, 0.05 * Math.sin(q * 5), 0, -0.79); b(1, 0, 0.3, 0.1 * Math.sin(q * 4), 0); b(2, 1, 0.95 + 0.08 * Math.sin(q * 21), 0.2 * Math.sin(q * 3), 0.2);
        for (let i = 0; i < 2; i++) { const m = i ? -1 : 1, u = Math.sin(q * 6 + i * 2.8); b(3 + i * 2, 0, 0.05, 0, m * -0.05); b(4 + i * 2, 3 + i * 2, -0.12, 0, 0); b(7 + i * 2, 1, 2.45 + 0.3 * u, 0, m * 0.2); b(8 + i * 2, 7 + i * 2, 0.3 - 0.25 * u, 0, 0); }
      }; }
    }
    // dragged away by the legs, toward the Ward, his arms out to you
    if (at(10.2)) {
      Cine.cut(V3.set(E[0], X + 1.55, 0.62, Z + 0.35), V3.set(E[1], X - 1.2, 0.45, Z)); sfx('crateScrape', hp); sfx('staticBurst', hp);
      if (S) { S.mode = 'PATROL'; S.lift = S.lock = 0; S.yaw = Math.PI / 2; S.ph = 0; S.head = 0; }
    }
    if (t > 10.2 && t < 13.7) {
      const u = t - 10.2, d = u * 0.55 + u * u * 0.52;
      if (C) { V3.set(C.pos, X - 0.3 - d, 0, Z); C.head = 0; } if (S) { V3.set(S.pos, X - 2.35 - d, 0, Z + 0.15); S.speed = 1.3; S.ph += dt * 5.2; }
      if (gameRng() < dt * 9) { V3.set(this.t3, X + 0.9 - d, 0.06, Z + (gameRng() - 0.5) * 0.9); Particles.burst(this.t3, 5, 'spark'); Lights.pulse(this.t3, 1.0, 0.7, 0.4, 4, 2, 0.12, 0); if (gameRng() < 0.4) sfx('glassScrape', this.t3); }
      if (at(11.0)) sfx('scream', C ? C.pos : hp); if (at(12.4)) sfx('surgeonWheeze', S ? S.pos : hp); if (at(13.0)) sfx('wandererStatic', C ? C.pos : hp);
    }
    if (at(13.7)) {
      if (C) { C.act = null; C.puppet = null; C.gone = 1; C.hold = true; }
      if (S) { S.puppet = null; S.gone = 30; S.sector = this.homeS; S.mode = 'PATROL'; S.lunge = 0; S.speed = 0; }
      sfx('doorSlam', V3.set(this.t3, 44.0, 1.0, -242.4)); this.sparkAt = [X, Z]; this.sparkT = 7;
    }
    if (at(14.1)) sfx('surgeonSkitter', V3.set(this.t3, 44.5, 0.5, -242.4));
    if (at(14.7)) Cine.release(1.0);
    if (t > 15.5) { this.bo = -1; Lights.blackout = 0; this.ws = 4; }
  },

  // ---------------------------------------------------------------- the formula, into the blue hand's tubes
  giveNegation() {
    this.neg = true;
    LeftHand.formula = 3; LeftHand.kick = 1;
    const e = Player.eyePos;
    V3.set(this.t3, e[0], e[1] - 0.35, e[2]);
    sfx('piston', this.t3); sfx('power', this.t3); sfx('checkpoint', this.t3);
    Lights.pulse(this.t3, 0.25, 1.0, 0.35, 2.6, 2.4, 1.6, 0.2);
    Particles.burst(this.t3, 8, 'steam');
    GrabPack.showHint('THE NEGATION FORMULA: it fills your BLUE hand\'s three tubes. Three doses - for Oliver.');
  },

  // ---------------------------------------------------------------- Sunnyside Home: the betrayal
  // Cages asks before the snatch: true while he is still talking (it waits for him)
  betrayFirst() {
    if (this.bt >= 9) return false;
    // once he has started, the snatch waits for him to finish (his last line calls it)
    if (this.bt >= 1) return true;
    const C = this.harlan();
    if (!C || !this.ready() || C.gone > 0 || C.sector !== CAGES.S) { this.bt = 9; return false; }
    if (this.bt === 0) this.betray();
    return true;
  },
  betray() {
    const C = this.harlan(), P = Cages.plush(), b = Player.body.pos;
    this.bt = 1; this.hs = -1; this.star = 0;
    Dialogue.clear();
    // the scene draws his body itself from here on
    if (C) { C.puppet = null; C.gone = 1; C.hold = true; }
    this.hb = { x: HOST.sunny[0], y: 0, z: HOST.sunny[1], yaw: Math.PI, pitch: 0, roll: 0, p: this.pose({}), scr: 0 };
    // Mr. Morsel: beside you, on your right
    if (P) { P.hidden = true; P.mode = 'CAGED'; }
    Cages.mo = { p: V3.create(-13.7, 0, -344.9), y: 0, yaw: this.yawTo([-13.7, 0, -344.9], [this.hb.x, 0, this.hb.z]), up: 0, lift: 0, staff: 1 };
    V3.set(b, HOST.held[0], 0, HOST.held[1]); V3.set(Player.body.vel, 0, 0, 0); Player.yaw = 0; Player.pitch = 0;
    V3.set(this.eye, HOST.held[0], 1.62, HOST.held[1]);
    UI.setObjective('');
    this.beat(0);
  },
  // his standing pose with changes (a: the arms' pitch, f: the forearms', out: how far they spread; h, hy: the set's
  // pitch and turn; c: the chest; l, k: legs and knees)
  pose(o) {
    return { chest: o.c === undefined ? -0.06 : o.c, hp: o.h === undefined ? 0.03 : o.h, hy: o.hy || 0, hr: o.hr || 0, arm: o.a || [0.05, 0.05], fore: o.f || [0.55, 0.55], ar: o.out === undefined ? 0.03 : o.out, leg: o.l || [0, 0], knee: o.k || [0, 0], dy: o.dy || 0, pp: o.pp || 0 };
  },
  // ease his pose toward q
  toPose(q, k) { const p = this.hb.p; for (const n in q) { if (Array.isArray(q[n])) { for (let i = 0; i < 2; i++) p[n][i] += (q[n][i] - p[n][i]) * k; } else p[n] += (q[n] - p[n]) * k; } },
  // the middle of his set, in the world
  hhead(o) { const h = this.hb, s = Math.sin(h.yaw), c = Math.cos(h.yaw); return V3.set(o, h.x - s * 0.04, h.y + 1.86, h.z - c * 0.04); },
  // his right hand (the one with the injector), near enough
  hhand(o) {
    const h = this.hb, a = h.p.arm[1] + h.p.chest, f = a + h.p.fore[1], s = Math.sin(h.yaw), c = Math.cos(h.yaw), fw = 0.31 * Math.sin(a) + 0.33 * Math.sin(f), y = 1.5 - 0.31 * Math.cos(a) - 0.33 * Math.cos(f), x = 0.26;
    return V3.set(o, h.x + x * c - s * fw, h.y + y, h.z - x * s - c * fw);
  },
  walkH(x, z, sp, dt) {
    const h = this.hb, dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz), m = Math.min(d, sp * dt);
    if (d < 0.02) { h.p.leg[0] *= 0.85; h.p.leg[1] *= 0.85; return true; }
    h.x += dx / d * m; h.z += dz / d * m; h.ph = (h.ph || 0) + m * 4.2;
    const s = Math.sin(h.ph); h.p.leg = [s * 0.3, -s * 0.3]; h.p.knee = [-Math.max(0, -Math.sin(h.ph + 0.6)) * 0.5, -Math.max(0, Math.sin(h.ph + 0.6)) * 0.5];
    if (Math.sin(h.ph) * Math.sin(h.ph - m * 4.2) < 0) sfx('wandererShuffle', V3.set(this.t3, h.x, 0, h.z));
    return false;
  },
  beat(n) { this.hs = n; this.ht = 0; this.h0 = false; },
  // your own eyes, held: from (eye) toward a point, easing round to it
  look(p, k, roll) {
    V3.copy(Cine.eye, this.eye); V3.copy(Cine.focus, p); Cine.S = null; Cine.moveDur = 0; Cine.track = null; Cine.on = true; Cine.w = 1; Cine.wTarget = 1;
    const [y, q] = Cine.aim(this.eye, p); Cine.yaw += wrapAngle(y - Cine.yaw) * k; Cine.pitch += (q - Cine.pitch) * k; Cine.roll += ((roll || 0) - Cine.roll) * k;
  },
  tickBetray(dt) {
    const B = this.BEATS[this.hs]; if (!B) return;
    const t0 = this.ht, t = (this.ht += dt), at = s => t0 < s && t >= s;
    if (!this.h0) { this.h0 = true; if (B.start) B.start.call(this); if (B.say) for (const [w, l] of B.say) Dialogue.say(w, l, DLG_FORCE); }
    if (B.tick) B.tick.call(this, t, dt, at);
    if (Monster.active) Cages.walkProto(dt);
    if (t >= B.d && !(B.talk && Dialogue.busy() && t < B.d + 40)) { if (this.hs + 1 < this.BEATS.length) this.beat(this.hs + 1); else this.betrayed(); }
  },
  // a little light where the scene needs it
  fill(x, y, z, r, i, warm) { Lights.pulse(V3.set(this.t4 || (this.t4 = V3.create()), x, y, z), warm ? 1.0 : 0.62, warm ? 0.76 : 0.74, warm ? 0.5 : 0.95, r, i, 0.1, 0); },
  // Oliver's hands in this scene: Mr. Morsel by the scruff in the left, the claw where the scene puts it
  hold(y) {
    const M = Monster, mo = Cages.mo; if (!mo) return;
    const L = [-1.15, (y === undefined ? 2.35 : y), -1.0], w = Math.sin(Game.time * 1.7) * 0.05;
    M.cine = M.cine || {};
    M.cine.l = [L[0] + w, L[1], L[2], L[0] + w, L[1] - 0.6, L[2] - 0.05, 0.9];
    M.bodyPoint(this.t3, L[0] + w, L[1], L[2]);
    V3.copy(mo.p, this.t3); mo.y = this.t3[1] - 1.42; mo.lift = 0.45; mo.yaw = M.yaw + Math.PI + Math.sin(Game.time * 0.9) * 0.3; mo.staff = 0; mo.held = 1;
  },
  clawTo(w, join, tip) {
    const M = Monster, L = Cages.local(this.tmp, w), g = tip || 0.4, d = Math.hypot(L[0], L[2]) || 1;
    M.cine = M.cine || {};
    M.cine.r = [L[0] + 0.1, L[1] + 0.12, L[2] + g, L[0], L[1], L[2] - 0.15, join];
  },
  BEATS: [
    // 0. he is waiting for you
    { d: 1.6, talk: true, say: [['HARLAN', '(waiting at the foot of the lift, his new hands folded) There you are. I told you I knew a quicker way down.'],
        ['THIMBLE', 'Harlan! Where are the—'],
        ['HARLAN', 'Through the arch. All of them, in cages under the glass. I kept my word, Mr. Loveitz. I would like you to remember that.']],
      start() { Cine.rush(this.eye, this.hhead(this.tmp2), 0.9); }, tick(t, dt) { this.toPose(this.pose({}), dt * 4); if (t > 1) this.look(this.hhead(this.tmp2), dt * 3); } },
    // 1. what he wants. He comes closer while he says it
    { d: 4, talk: true, say: [['HARLAN', 'You see, a body only gets a man so far. Every door down here, every cradle, every scanner, still wants living hands. And there is only the one pair left.'],
        ['THIMBLE', '(very small) ...Bud. Back up.'],
        ['HARLAN', 'I am sorry. I do mean it. A body that won\'t rot, and a factory with nobody left in it to give me orders. All I need is what\'s on the end of your arms.']],
      tick(t, dt) {
        this.walkH(-15, -345.42, 0.22, dt); this.look(this.hhead(this.tmp2), dt * 5);
        this.toPose({ arm: [0.05, 0.05], fore: [0.6 + Math.sin(t) * 0.05, 0.6], hp: -0.02, chest: -0.08 }, dt * 3);
        if (Math.floor(t / 2.6) !== Math.floor((t - dt) / 2.6)) sfx('wandererStatic', this.hhead(this.t3));
      } },
    // 2. his hands close on your throat and you leave the floor
    { d: 4.4, talk: true, say: [['HARLAN', '(right against you, the static roaring) Hold still. Hold STILL. It only hurts if you fight it.']],
      start() { sfx('grab', this.eye); sfx('servoWhine', this.eye); sfx('staticBurst', this.eye); Player.addTrauma(0.7); Cine.shake = 1.2; if (typeof Pip !== 'undefined') Pip.react('spooked', 6); },
      tick(t, dt, at) {
        const k = Math.min(1, t / 0.35), e = k * k * (3 - 2 * k);
        V3.set(this.eye, -15 + Math.sin(t * 9) * 0.012, 1.62 + 0.3 * e, HOST.held[1] - 0.3 * e);
        this.toPose({ arm: [1.42, 1.42], fore: [0.12, 0.12], ar: -0.1, chest: -0.12, hp: -0.02 + Math.sin(t * 27) * 0.02, hr: 0.12 * Math.sin(t * 1.7) }, Math.min(1, dt * 14));
        this.look(this.hhead(this.tmp2), Math.min(1, dt * 9), Math.sin(t * 2.3) * 0.09);
        Cine.shake = Math.max(Cine.shake, 0.35); this.choke = 1;
        if (at(0.7) || at(1.5) || at(2.2) || at(2.8) || at(3.3) || at(3.8)) sfx('heartbeat', this.eye);
        if (at(1.2)) sfx('creak', this.eye);
      } },
    // 3. Mr. Morsel and his staff, down by his knees; and Harlan's boot
    { d: 3.0, say: [['THIMBLE', 'LET! HIM! GO!']],
      start() { const mo = Cages.mo; V3.set(mo.p, -14.42, 0, -345.0); mo.yaw = this.yawTo(mo.p, [this.hb.x, 0, this.hb.z]); mo.sw = null; },
      tick(t, dt, at) {
        const mo = Cages.mo; this.choke = 1;
        V3.set(this.eye, -15 + Math.sin(t * 9) * 0.012, 1.92, HOST.held[1] - 0.3);
        if (at(0.03) || at(0.69) || at(1.35)) { mo.sw = null; Bat.swing(mo, this.hb, null, 1.45); }
        if (at(0.28) || at(0.94) || at(1.6)) { sfx('metalHit', mo.p); sfx('clamp', mo.p); Cine.shake = 0.5; this.hb.p.chest -= 0.05; }
        // the kick: he goes tumbling across the boards on his back
        if (at(2.0)) { sfx('thump', mo.p); sfx('boneCrack', mo.p); this.kickT = 0; }
        const kt = Math.max(0, t - 2.0), u = Math.min(1, kt / 0.55);
        this.hb.p.leg[0] = t > 1.75 && t < 2.5 ? Math.sin((t - 1.75) / 0.75 * Math.PI) * 1.1 : 0; this.hb.p.knee[0] = -0.2 * this.hb.p.leg[0];
        if (kt > 0) { mo.p[0] = -14.42 + 1.75 * u; mo.p[2] = -345.0 + 0.2 * u; mo.y = Math.sin(u * Math.PI) * 0.45; mo.pitch = Math.min(1, u * 1.2) * 1.25; if (mo.staff) { mo.staff = 0; mo.sw = null; Cages.staffAt = [-13.9, -345.4]; Bat.toss(-13.9, 0, -345.4, 0.6, 0.7); } if (at(2.55)) { sfx('collapse', mo.p); sfx('thump', mo.p); } if (at(2.6)) sfx('batRoll', mo.p); }
        this.fill(-13.9, 2.3, -344.3, 4.5, 1.5, true);
        V3.set(this.tmp2, mo.p[0] * 0.8 - 15 * 0.2, 0.75 + mo.y, mo.p[2] - 0.2);
        this.look(this.tmp2, Math.min(1, dt * 7), 0.12); Cine.shake = Math.max(Cine.shake, 0.25);
      } },
    // 4. the lights go. Something is standing behind Mr. Morsel
    { d: 5.2, start() { for (const l of Cages.entry) sfx('click', l.pos); Dialogue.clear(); this.choke = 1; },
      tick(t, dt, at) {
        const mo = Cages.mo, M = Monster, p1 = t > 2.0 && t < 2.12, p2 = t > 2.95 && t < 3.05, p3 = t > 3.7 && t < 3.84;
        this.choke = t < 4.6 ? 0.8 : 0;
        Lights.blackout = t < 0.9 ? (Math.sin(t * 47) > 0.2 ? 0.8 : 0.1) : p1 || p2 || p3 ? 0 : 0.975;
        if (at(0.5)) Dialogue.say('HARLAN', '(his grip going slack, his screen lifting toward the dark) ...No. Not yet. I\'m not finished.', DLG_FORCE);
        if (at(0.7)) sfx('bells', V3.set(this.t3, -12.4, 5, -347));
        if (at(1.5)) { Cages.puppet(-11.55, -345.75, this.yawTo([-11.55, 0, -345.75], mo.p)); M.riseNow = -0.1; M.hunch = 0.3; sfx('protoStep', M.pos); }
        if (t > 1.5) {
          M.lookAt = V3.set(Cages.look, mo.p[0], 0.9, mo.p[2]); M.snapTimer = 0;
          if (t < 3.5) { const g = Math.min(1, Math.max(0, (t - 2.4) / 0.5)); V3.set(this.t3, mo.p[0], 1.5 - 0.45 * g, mo.p[2]); const L = Cages.local(this.tmp, this.t3); M.cine = { r: null, l: [L[0] - 0.1, L[1] + 1.5 * (1 - g) + 0.15, L[2] + 0.2, L[0], L[1], L[2] - 0.05, g] }; }
          else this.hold(1.75);
        }
        if (at(2.0) || at(2.95) || at(3.7)) { sfx('staticBurst', this.eye); }
        if (at(3.3)) { sfx('grab', mo.p); Dialogue.clear(true); Dialogue.say('THIMBLE', 'BUD—!', DLG_FORCE); }
        if (at(3.35)) { mo.pitch = 0; }
        if (at(4.5)) sfx('bells', V3.set(this.t3, -13, 7, -350));
        V3.set(this.eye, -15, 1.92, HOST.held[1] - 0.3);
        V3.set(this.tmp2, -12.5, 1.0 + (t > 1.9 ? 0.7 : 0), -345.2); this.look(this.tmp2, Math.min(1, dt * 5), 0.06);
        this.toPose({ arm: [1.15, 1.15], fore: [0.35, 0.35], hp: 0.35, hy: -0.5, chest: 0.05 }, dt * 2);
      } },
    // 5. he lets go of you. You are on the floor, looking up at his back; and it comes in under the arch
    { d: 5.4, talk: true, start() {
        const h = this.hb; h.x = -15.55; h.z = -345.65; h.yaw = 0; h.p = this.pose({ a: [0.5, 0.5], f: [0.9, 0.9], out: 0.12, h: 0.12 });
        Cages.puppet(-15, -353.4, Math.PI); Monster.lean = -0.9; Monster.hunch = 1.3; Monster.riseNow = -0.8; Cages.mTo = [-15, -348.35, 1.15];
        this.dropT = 0; sfx('thump', this.eye); sfx('land', this.eye); Cine.shake = 1.1; Cages.mo.pitch = 0;
      },
      tick(t, dt, at) {
        const M = Monster, k = Math.min(1, t / 0.4), e = k * k;
        // he is too tall for the arch: he comes through under it with his neck stretched out, and stands up on your side of it
        if (M.pos[2] < -348.7) M.bow(-0.9, 1.3, dt); else M.bow(0, 0.25, dt, 1.9);
        this.choke = 0;
        this.fill(-14.0, 3.4, -346.6, 6, 1.1, true);
        V3.set(this.eye, -15 + 0.75 * e, 1.92 - 1.4 * e, HOST.held[1] - 0.3 + 0.95 * e);
        Lights.blackout = Math.max(0.34, 0.975 - t * 0.5) + (Math.sin(t * 31) > 0.94 ? 0.3 : 0);
        this.hold(); M.lookAt = this.hhead(Cages.look);
        M.cine.r = [0.95, 1.7, -0.5, 1.2, 1.0, -0.9, 0];
        V3.set(this.tmp2, -14.95, 2.15, -347.6); this.look(this.tmp2, Math.min(1, dt * 6), -0.1 * (1 - k));
        this.toPose(this.pose({ a: [0.35, 0.35], f: [1.0, 1.0], out: 0.1, h: 0.25, c: 0.06 }), dt * 3);
        if (at(0.9)) sfx('bells', M.pos);
        if (at(2.2)) Dialogue.say('SPOOLWRIGHT', '(in Harlan\'s voice) A body that won\'t rot. And nobody left to give me orders.', DLG_FORCE);
        if (at(4.4)) sfx('laugh', M.pos);
      } },
    // 6. Harlan talks. It does him no good
    { d: 1.5, talk: true, say: [['HARLAN', '(backing away, both hands up) Oliver. Oliver, listen to me. The hands. I was getting them for you. We can share it. All of it.'],
        ['SPOOLWRIGHT', 'You signed my papers, Harlan. Every room on that corridor. You never once came down to look.']],
      tick(t, dt) {
        const M = Monster; Lights.blackout = 0.34 + (Math.sin(t * 29) > 0.95 ? 0.3 : 0); M.bow(0, 0.4, dt, 1.9);
        this.fill(-14.0, 3.4, -346.6, 6, 1.1, true);
        if (t < 6) this.walkH(-15.5, -345.4, 0.12, dt); this.hold(); M.lookAt = this.hhead(Cages.look); M.cine.r = [0.95, 1.7, -0.5, 1.2, 1.0, -0.9, 0];
        this.toPose({ arm: [1.0, 1.0], fore: [1.1, 1.1], ar: 0.14, hp: 0.28, hy: 0.06 * Math.sin(t * 5), chest: 0.08 }, dt * 4);
        V3.set(this.tmp2, -15.0, 2.05, -347.4); this.look(this.tmp2, dt * 3, -0.05);
      } },
    // 7. his face, over Harlan's shoulder
    { d: 2.4, talk: true, say: [['SPOOLWRIGHT', 'You won\'t be surviving the night. You won\'t be surviving the next minute.']],
      start() { const M = Monster; V3.set(this.tmp, -14.35, 2.15, -345.1); M.bodyPoint(this.tmp2, 0, Proto.HY + M.riseNow, -0.74); Cine.cut(this.tmp, this.tmp2); Cine.fov = 46; },
      tick(t, dt, at) {
        const M = Monster; Lights.blackout = 0.24; this.hold(); M.lookAt = this.hhead(Cages.look); M.cine.r = [0.95, 1.7, -0.5, 1.2, 1.0, -0.9, 0];
        Lights.pulse(V3.set(this.t3, -14.0, 2.6, -346.4), 1.0, 0.78, 0.55, 5, 0.9, 0.1, 0);
        M.lookRoll = damp(M.lookRoll || 0, 0.3, 1.5, dt);
        if (at(1.4)) sfx('laugh', M.pos);
      } },
    // 8. the thing he has had in his coat the whole time
    { d: 4.6, start() { V3.set(this.tmp, -12.55, 1.75, -345.0); V3.set(this.tmp2, -14.95, 1.95, -346.4); Cine.cut(this.tmp, this.tmp2); Cine.fov = 66; this.inj = { mode: 'HAND', g: 0 }; Dialogue.clear(); Dialogue.say('HARLAN', '(his hand coming out of his coat, green light in it) Three doses! I only ever needed ONE!', DLG_FORCE); sfx('servoWhine', this.hhead(this.t3)); },
      tick(t, dt, at) {
        const M = Monster, h = this.hb; Lights.blackout = 0.22; M.bow(-0.3, 0.85, dt, 1.6); this.hold(); M.lookAt = this.hhead(Cages.look); this.fill(-13.2, 2.9, -344.6, 5, 1.3);
        const up = Math.min(1, t / 0.6), go = clamp((t - 1.9) / 0.35, 0, 1), caught = t > 2.3;
        if (this.inj && this.inj.mode === 'HAND') this.inj.g = up * (0.7 + 0.2 * Math.sin(t * 9));
        this.toPose(caught ? { arm: [0.6, 1.75], fore: [1.2, 0.05], chest: 0.12, hp: 0.3, hr: Math.sin(t * 31) * 0.1 } : go > 0 ? { arm: [0.4, 1.9], fore: [0.8, 0.0], chest: -0.25, hp: 0.35 } : { arm: [0.8, 1.15], fore: [1.0, 1.5], chest: 0.02, hp: 0.25, ar: 0.02 }, Math.min(1, dt * (go > 0 ? 16 : 6)));
        if (go > 0 && !caught) this.walkH(-15, -346.25, 3.4, dt);
        const hand = this.hhand(V3.create());
        if (t < 1.9) M.cine.r = [0.95, 1.7, -0.5, 1.2, 1.0, -0.9, 0];
        else { const c = clamp((t - 1.95) / 0.33, 0, 1), g = [0.95 + 0 * c, 0, 0]; const L = Cages.local(this.tmp, hand); M.cine.r = [0.95 + (L[0] + 0.12 - 0.95) * c, 1.7 + (L[1] + 0.2 - 1.7) * c, -0.5 + (L[2] + 0.42 + 0.5) * c, L[0], L[1], L[2] - 0.2, c * 0.4]; }
        if (at(1.9)) sfx('protoWindUp', M.pos);
        if (at(2.3)) { sfx('clamp', hand); sfx('metalCrush', hand); Cine.shake = 0.8; Dialogue.clear(true); }
        if (at(2.75)) {
          // the wrist goes; the injector flies out of it, over to where you are lying
          sfx('boneCrack', hand); sfx('shock', hand); sfx('scream', hand); Particles.burst(hand, 18, 'spark'); Cine.shake = 1;
          this.inj = { mode: 'FLY', p: V3.create(hand[0], hand[1], hand[2]), v: V3.create((HOST.injector[0] - hand[0]) / 0.8, 2.6, (HOST.injector[1] - hand[2]) / 0.8), g: 0.85, sp: 0 };
        }
        if (at(3.2)) Dialogue.say('THIMBLE', '(dangling, hoarse) He had it! He had it the whole TIME!', DLG_FORCE);
      } },
    // 9. the only door left open to him is on your wrist
    { d: 5.2, start() {
        V3.set(this.eye, -14.45, 0.52, -343.75); V3.set(this.tmp2, -15, 1.9, -346.6); Cine.cut(this.eye, this.tmp2); Dialogue.clear();
        Dialogue.say('HARLAN', '(his set wrenching round to you) Loveitz! The star! Hold it up! Let me back in, let me IN—', DLG_FORCE); this.star = 1; this.hb.p.hy = 0;
      },
      tick(t, dt, at) {
        const M = Monster, h = this.hb; Lights.blackout = 0.28; M.bow(-0.3, 0.85, dt, 1.6); this.hold(); M.lookAt = this.hhead(Cages.look); this.fill(-13.6, 1.6, -344.2, 5, 1.2);
        // he twists round as far as his neck will go; the claw goes back, and through the set
        const w = clamp((t - 2.2) / 0.8, 0, 1), s = clamp((t - 3.3) / 0.1, 0, 1);
        h.yaw += (2.2 * Math.min(1, t / 0.8) - h.yaw) * Math.min(1, dt * 5);
        if (t < 3.35) this.toPose({ arm: [1.5, 0.9], fore: [0.1, 1.4], ar: 0.1, chest: -0.12, hp: 0.1, hr: 0.1 * Math.sin(t * 9) }, dt * 8);
        else { this.toPose({ arm: [0.05, 0.02], fore: [0.1, 0.1], chest: 0.02, hp: 0.05, hr: 0 }, dt * 7); h.y = 0.42 * smoothstep(3.6, 4.6, t); h.scr = t < 4.0 ? 1 : 2; }
        const H = this.hhead(V3.create()), L = Cages.local(this.tmp, H);
        const bx = L[0] + 0.55, by = L[1] + 0.95, bz = L[2] + 1.0, k = s;
        M.cine.r = [0.95 + (bx - 0.95) * w + (L[0] + 0.06 - bx) * k * w, 1.7 + (by - 1.7) * w + (L[1] + 0.08 - by) * k * w, -0.5 + (bz + 0.5) * w + (L[2] + 0.4 - bz) * k * w, L[0], L[1], L[2] - 0.3, 0.3 + 0.7 * w];
        if (at(2.2)) sfx('protoWindUp', M.pos);
        if (at(0.9) || at(1.8) || at(2.6)) sfx('usherGlitch', this.eye);
        if (at(3.32)) { sfx('stab', H); sfx('glassShatter', H); sfx('shock', H); sfx('staticBurst', this.eye); Particles.burst(H, 40, 'spark'); Particles.burst(H, 16, 'debris'); Cine.shake = 1.3; Dialogue.clear(); this.star = 2; Lights.pulse(H, 0.8, 0.9, 1.0, 7, 6, 0.35, 0); }
        if (at(4.0)) { sfx('bossDown', H); this.star = 3; }
        V3.set(this.tmp2, -15, 1.95 + 0.25 * smoothstep(3.5, 4.6, t), -346.6); this.look(this.tmp2, Math.min(1, dt * 5), 0);
      } },
    // 10. his own words, in his own voice, and then the floor
    { d: 4.8, talk: true, say: [['SPOOLWRIGHT', '(in Harlan\'s voice) I am sorry. I do mean it.']],
      tick(t, dt, at) {
        const M = Monster, h = this.hb, dr = clamp((t - 3.6) / 0.55, 0, 1); Lights.blackout = 0.28; M.bow(-0.35, 0.9, dt, 1.6); this.fill(-13.6, 1.8, -344.2, 5, 1.0); this.hold(); h.scr = 2;
        if (t < 3.6) { h.y = 0.42 + 0.02 * Math.sin(t * 2); const L = Cages.local(this.tmp, this.hhead(this.t3)); M.lookAt = this.hhead(Cages.look); M.cine.r = [L[0] + 0.06, L[1] + 0.08, L[2] + 0.4, L[0], L[1], L[2] - 0.3, 1]; M.lookRoll = damp(M.lookRoll || 0, -0.35, 2, dt); }
        else { M.cine.r = [0.95, 1.9, -0.6, 1.2, 1.0, -0.9, 0.2]; this.fallen(dr); M.lookAt = V3.set(Cages.look, h.x, 0.2, h.z); }
        if (at(2.6)) sfx('laugh', M.pos);
        if (at(4.1)) { sfx('collapse', V3.set(this.t3, h.x, 0.1, h.z)); sfx('metalCrush', this.t3); Cine.shake = 0.9; Particles.burst(this.t3, 10, 'spark'); this.star = 0; }
        V3.set(this.tmp2, -14.8, t < 3.6 ? 2.75 : 2.0, -346.7); this.look(this.tmp2, dt * 3, 0);
      } },
    // 11. he bends down to look at you. Then he takes Mr. Morsel away into the dark
    { d: 7.4, talk: true, start() { Dialogue.say('SPOOLWRIGHT', '(every voice, very softly) You, I am keeping for last.', DLG_FORCE); },
      tick(t, dt, at) {
        const M = Monster, dn = smoothstep(0.1, 1.3, t) * (1 - smoothstep(3.6, 4.4, t)); this.hold(2.2);
        M.lean = -0.6 * dn; M.hunch = 0.3 + 0.85 * dn; M.lookAt = V3.copy(Cages.look, this.eye); M.cine.r = [1.0, 1.3, -0.9, 1.1, 0.4, -1.3, 0];
        if (at(3.2)) sfx('breathRattle', M.pos);
        if (at(4.2)) { Cages.mTo = [-15.4, -356.5, 2.6]; sfx('bells', M.pos); }
        if (at(5.0)) Dialogue.say('THIMBLE', '(being carried off into the dark) Bud! BUD!', DLG_FORCE);
        Lights.blackout = t < 4.4 ? 0.28 : Math.min(0.95, 0.28 + (t - 4.4) * 0.7);
        M.bodyPoint(this.tmp2, 0, 3.2 + M.riseNow, -0.7); if (t > 4.4) V3.set(this.tmp2, -15, 1.8, -350); this.look(this.tmp2, dt * 4, 0);
      } }
  ],
  // his body going down on its back, the dead set turned up at the roof: k 0 .. 1
  fallen(k) {
    const h = this.hb, e = k * k;
    h.y = 0.42 * (1 - e) + 0.2 * e; h.pitch = 1.45 * e; h.yaw = 2.2 - 0.15 * e; h.x = -15 + (HOST.fallen[0] + 15) * e; h.z = -346.25 + (HOST.fallen[1] + 346.25) * e;
    h.p = this.pose({ a: [0.05 - 0.15 * e, 0.02 + 0.5 * e], f: [0.1, 0.1 + 0.4 * e], out: 0.1 + 0.4 * e, h: 0.05 + 0.1 * e, hy: 0.35 * e, l: [0.25 * e, 0.05 * e], k: [-0.55 * e, -0.1 * e] });
  },
  // the body on the floor and nothing more (a checkpoint after it, or the scene skipped)
  lay() { this.hb = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, p: this.pose({}), scr: 2 }; this.fallen(1); this.hs = -1; this.star = 0; },
  // the end of it: Mr. Morsel is gone, Harlan is dead, and the injector is on the floor in front of you
  betrayed() {
    this.bt = 9; this.q = null; this.choke = 0; this.lay(); Lights.blackout = 0;
    this.inj = { mode: 'FLOOR', p: V3.create(HOST.injector[0], 0.05, HOST.injector[1]), g: 0.8 };
    Cages.staffAt = Cages.staffAt || [-13.9, -345.4];
    const b = Player.body.pos; V3.set(b, -14.7, 0, -343.9); Player.yaw = 0; Player.pitch = -0.42;
    if (Monster.kill) Monster.cine = null;
    if (typeof Pip !== 'undefined') { Pip.harlanLine = null; Pip.react('cry', 4); }
    Cages.taken(false);
    UI.setObjective('SUNNYSIDE HOME. Harlan is dead - and he had the NEGATION FORMULA all along. It is on the floor in front of you. Take it.');
  },
  // [E] on the injector
  take(press) {
    this.prompt = '';
    const I = this.inj; if (!I || I.mode !== 'FLOOR' || !Game.isGameplay() || Cine.holding()) return;
    const b = Player.body.pos;
    if (Math.hypot(b[0] - I.p[0], b[2] - I.p[2]) > 2.1) return;
    this.prompt = '[E] TAKE THE NEGATION FORMULA';
    if (!press) return;
    this.inj = null; this.prompt = ''; this.giveNegation(); sfx('pickup');
    Cages.objective(); Game.saveCheckpoint(CAGES.S);
  },
  submit(vis) {
    const h = this.hb;
    if (Game.stage !== CAGES.S || !vis[CAGES.S]) return;
    if (h && this.ready() && typeof Reactor !== 'undefined' && Reactor.mats()) {
      const I = Models.instance('wanderer', 6);
      if (I && I.rig) {
        const tw = h.scr === 1 ? Math.sin(Game.time * 47) * 0.2 : 0, p = h.p;
        Models.screenOn && Models.get('wanderer') && Models.screenOn(Models.get('wanderer'));
        Reactor.screen(I, h.scr === 1 ? Reactor.snowMats[Math.floor(Game.time * 14) % 2] : h.scr === 2 ? Reactor.deadMat : null);
        if (!(h.scr === 2 && h.posed === p)) { Reactor.poseI(I, tw ? Object.assign({}, p, { hr: p.hr + tw, chest: p.chest + tw * 0.2 }) : p); h.posed = this.hs < 0 ? p : null; }
        M4.compose(this.mm || (this.mm = M4.create()), h.x, h.y, h.z, h.yaw, h.pitch, h.roll, 1, 1, 1);
        AssetQueue.push(I, this.mm, true);
      }
    }
    const I = this.inj;
    if (I) {
      const f = this.i1 || (this.i1 = V3.create()), u = this.i2 || (this.i2 = V3.create());
      if (I.mode === 'HAND') { this.hhand(this.t3); V3.set(f, -Math.sin(h.yaw), 0.05, -Math.cos(h.yaw)); V3.set(u, 0, 1, 0); }
      else if (I.mode === 'FLY') { V3.copy(this.t3, I.p); V3.set(f, Math.cos(I.sp) * 0.9, Math.sin(I.sp * 1.3) * 0.4, Math.sin(I.sp)); V3.normalize(f, f); V3.set(u, 0, 1, 0.1); }
      else { V3.copy(this.t3, I.p); V3.set(f, 0.8, 0, 0.6); V3.set(u, 0, 1, 0); }
      Injector.draw(this.t3, f, u, 1.25, I.g * (I.mode === 'FLOOR' ? 0.8 + 0.2 * Math.sin(Game.time * 3) : 1));
      if (I.g > 0.1) Lights.pulse(this.t3, 0.1, 1.0, 0.3, 3.0, 1.6 * I.g, 0.12, 0);
    }
    // Starby, held up in front of you: his face trying to come through
    if (this.star && Cine.on) {
      const cy = Math.cos(Cine.yaw), sy = Math.sin(Cine.yaw), cp = Math.cos(Cine.pitch), sp = Math.sin(Cine.pitch), T = this.sv || (this.sv = [0, 1, 2, 3, 4].map(() => V3.create()));
      const F = V3.set(T[0], -sy * cp, sp, -cy * cp), X = V3.set(T[1], cy, 0, -sy), U = V3.cross(T[2], X, F), P = T[3], k = Math.min(1, this.star === 1 ? this.ht / 0.3 : 1);
      V3.copy(P, Cine.eye); V3.addScaled(P, P, F, 0.42); V3.addScaled(P, P, X, -0.2); V3.addScaled(P, P, U, -0.3 + 0.2 * k);
      V3.scale(T[4], F, -1);
      Gear.submitPip(P, U, T[4], X, 0.9);
    }
    if (this.hs >= 5) { const R = Renderer.post; R.fear = (R.fear || 0) * 0.35; R.hurt = (R.hurt || 0) * 0.5; }
    // his grip on your throat: the edges closing in
    if (this.choke > 0 && this.hs >= 0) { const R = Renderer.post; R.hurt = Math.max(R.hurt || 0, 0.17 * this.choke + 0.05 * Math.sin(Game.time * 7)); R.fear = Math.max(R.fear || 0, 0.25 * this.choke); }
  },
  sunnyside(HOST_DT) {
    const C = this.harlan();
    if (this.bt === 0 && typeof Cages !== 'undefined' && Cages.st === 0 && C && this.ready() && C.mode !== 'PUPPET' && Streaming.visible[CAGES.S]) {
      this.wake(C, CAGES.S, HOST.sunny[0], HOST.sunny[1], 0);
    }
    if (this.hs >= 0) this.tickBetray(HOST_DT);
    const I = this.inj;
    if (I && I.mode === 'FLY') {
      I.sp += HOST_DT * 14; I.v[1] -= 9.8 * HOST_DT; V3.addScaled(I.p, I.p, I.v, HOST_DT);
      if (I.p[1] < 0.05) { I.p[1] = 0.05; if (I.v[1] < -1) sfx('metalHit', I.p); I.v[1] = 0; I.v[0] *= 0.9; I.v[2] *= 0.9; I.sp -= HOST_DT * 12; if (Math.hypot(I.v[0], I.v[2]) < 0.15) { V3.set(I.p, HOST.injector[0], 0.05, HOST.injector[1]); I.mode = 'FLOOR'; } }
    }
    if (this.star && typeof Pip !== 'undefined') { const s = this.star; if (s === 1 && Math.sin(Game.time * 19) + Math.sin(Game.time * 7) > -0.4) { Pip.harlanLine = Pip.harlanLine || {}; Pip.harlanTail = 0.15; } else if (s === 3) { Pip.harlanLine = null; Pip.mood = 'cry'; Pip.moodTimer = 1; } }
  },

  // ---------------------------------------------------------------- riding in Starby: what he does for you
  ride(dt) {
    // his face on Starby's screen for as long as he is in there; every half minute or so Starby fights his way back
    // up for a couple of seconds, scared, and is pushed under again
    const c = Dialogue.current, mine = c && c.speaker === 'HARLAN';
    this.flickT -= dt;
    if (mine) { this.flickT = Math.max(this.flickT, 6); if (c !== this.lastLine) { this.lastLine = c; sfx('staticBurst'); sfx('pipWhir'); } }
    if (typeof Pip !== 'undefined') {
      if (this.flickT > 0) { if (!Pip.harlanLine) { Pip.harlanLine = mine ? c : {}; sfx('usherGlitch'); } Pip.harlanTail = 0.4; }
      else if (this.flickT < -2.4) { this.flickT = 26 + gameRng() * 22; }
      else if (Pip.harlanLine) { Pip.harlanLine = null; Pip.harlanTail = 0; Pip.mood = 'spooked'; Pip.moodTimer = 2.4; sfx('staticBurst'); }
    }
    if (!Game.isGameplay() || Game.cutsceneActive() || Game.chaseActive) return;
    const quiet = !Dialogue.busy() && !LowerLab.busy();
    if (Game.stage === 0) return;
    // the blacklight: on as you pass hidden ink you haven't read; back off a while after
    if (Gear.secrets) {
      if (this.uvAuto > 0) { this.uvAuto -= dt; if (this.uvAuto <= 0 && Gear.blacklight) { Gear.blacklight = false; sfx('uiClick'); GrabPack.showHint('HARLAN: BLACKLIGHT OFF'); } }
      else if (!Gear.blacklight) {
        const e = Player.eyePos;
        for (let i = 0; i < Gear.secrets.length; i++) {
          const s = Gear.secrets[i].s;
          if (Gear.secretsFound[i] || s.sector !== Streaming.current || this.said['uv' + i]) continue;
          if (Math.hypot(s.pos[0] - e[0], s.pos[1] - e[1], s.pos[2] - e[2]) > 5.5) continue;
          this.said['uv' + i] = true; Gear.blacklight = true; this.uvAuto = 10; sfx('uiClick'); sfx('pipWhir');
          GrabPack.showHint('HARLAN: BLACKLIGHT ON - hidden ink glows in the beam');
          if (quiet) Dialogue.say('HARLAN', HOST_UV[this.uvI++ % HOST_UV.length], DLG_AMBIENT);
          break;
        }
      }
    }
    // the flashlight: on when it's too dark to see (turn it off yourself and he leaves it a while)
    this.flashCool = Math.max(0, this.flashCool - dt);
    if (this.flashAuto >= 0 && !Player.flashOn) { this.flashAuto = -1; this.flashCool = 90; }
    this.lightT -= dt;
    if (this.lightT <= 0) { this.lightT = 0.5; this.lightK = this.lightHere(); }
    if (!Player.flashOn && this.flashCool <= 0 && this.lightK < 0.06) {
      this.darkT += dt;
      if (this.darkT > 1.5) {
        this.darkT = 0; Player.flashOn = true; this.flashAuto = 0; sfx('flashlight'); sfx('pipWhir');
        GrabPack.showHint('HARLAN: FLASHLIGHT ON');
        if (quiet && !this.said['dark' + Game.stage]) { this.said['dark' + Game.stage] = true; Dialogue.say('HARLAN', HOST_DARK[this.darkI++ % HOST_DARK.length], DLG_AMBIENT); }
      }
    } else this.darkT = 0;
    // a nudge when you've been on the same job a long while
    const obj = UI.objective || '';
    if (obj !== this.objText) { this.objText = obj; this.objT = 0; }
    this.objT += dt;
    if (this.objT > 150 && quiet && obj) {
      this.objT = 0;
      Dialogue.say('HARLAN', HOST_HINT[this.hintI++ % HOST_HINT.length], DLG_AMBIENT);
      GrabPack.showHint('HARLAN: ' + obj);
    }
    // what he remembers of the place, when it's quiet
    if (this.stageOf !== Game.stage) { this.stageOf = Game.stage; this.stageT = 0; this.loreI = 0; }
    this.stageT += dt;
    const L = HOST_LORE[Game.stage];
    if (L && this.loreI < L.length && this.stageT > 45 + this.loreI * 85 && quiet && !(Monster.active && Monster.seesPlayer)) Dialogue.say('HARLAN', L[this.loreI++], DLG_AMBIENT);
  },
  // how lit it is where you stand: the level's lights in this part of the factory, by how close they are
  lightHere() {
    const e = Player.eyePos, list = Level.lightEntities;
    let k = 0;
    for (let i = 0; i < list.length; i++) {
      const L = list[i];
      if (L.sector !== Streaming.current || !(L.current > 0.01)) continue;
      const d = Math.hypot(L.pos[0] - e[0], L.pos[1] - e[1], L.pos[2] - e[2]), r = L.radius || 6;
      if (d < r) { const f = 1 - d / r; k += L.current * f * f; }
    }
    return k;
  },

  // ---------------------------------------------------------------- every frame
  update(dt) {
    if (this.q) this.tickQ(dt);
    if (this.bo >= 0) this.blackout(dt);
    if (this.sparkT > 0) {
      const s0 = this.sparkT; this.sparkT -= dt;
      if (Math.floor(s0 * 1.6) !== Math.floor(this.sparkT * 1.6) && this.sparkAt) {
        V3.set(this.t3, this.sparkAt[0] + (gameRng() - 0.5) * 0.4, 0.15, this.sparkAt[1] + (gameRng() - 0.5) * 0.4);
        Particles.burst(this.t3, 5, 'spark'); sfx('cableArc', this.t3);
      }
    }
    if (Game.stage === 0 && this.ws < 9) this.station(dt);
    if (Game.stage === CAGES.S) this.sunnyside(dt);
    if (this.inStarby()) this.ride(dt);
    if (this.negation() && LeftHand.formula < 3 && !this.spent) LeftHand.formula = 3;
  },
  // ADMIN > SCENES: 'station' - on the platform by the cable car with his body waiting (after Game.startAtStage(0))
  jump(k) {
    const C = this.harlan();
    if (k === 'betray') {
      if (!C || !this.ready() || !Cages.ready() || Game.stage !== CAGES.S) return false;
      Dialogue.clear(true); Cages.reset(); this.reset(); this.ws = 9; __adminPose(-15, -343.9, 0); this.betray(); return true;
    }
    if (k !== 'station' || !C || !this.ready()) return false;
    if (typeof Ward !== 'undefined' && Ward.flags) Ward.flags.fuse = true;
    LostPack.give(); Dialogue.clear(true); this.q = null; this.bo = -1; this.ws = 0;
    __adminPose(48.2, -240.9, -Math.PI / 2);
    return true;
  },
  skip() {
    if (this.ws >= 2 && this.ws < 9) {
      this.q = null; this.bo = -1; Lights.blackout = 0; Dialogue.clear(true);
      const C = this.harlan(); if (C) { C.puppet = null; C.gone = 1; C.hold = true; }
      const S = this.surgeonC(); if (S && S.puppet) { S.puppet = null; S.gone = 30; S.sector = this.homeS; S.mode = 'PATROL'; }
      if (Cine.holding()) Cine.release(0.4);
      this.ws = 9;
      UI.setObjective('THE CABLE CAR. Ride it across the chasm to A BETTER PLACE. Harlan is riding in STARBY now.');
    }
    if (this.bt >= 1 && this.bt < 9) {
      Dialogue.clear(true); this.betrayed(); Dialogue.clear(true);
    }
  }
};
