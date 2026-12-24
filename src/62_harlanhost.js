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
//   THE CORE (57_reactor.js): you carry him to the transfer bay, he is pulled down the wire out of Starby into
//     body number six and powers himself on - and pays you with the NEGATION UPGRADE: the formula, loaded into
//     the blue hand's three tubes.
//   THE BETRAYAL (Sunnyside Home): he is waiting at the foot of the lift. He walks you to the arch, tells you the
//     orphans are through it - and calls Oliver down on you. The lights die and Mr. Morsel is taken (61_cages.js).
// Checkpoints keep it in Game.checkpoint.flags.host (1: he is in Starby).
// =====================================================================================
const HOST = {
  // the station: where his body waits (on the platform, by the boarding gate, facing the door you come in by)
  stand: [55.4, -240.4], yaw: Math.PI / 2,
  // where the Surgeon is in the first pop of light (behind him, between him and the rock)
  surgeon: [56.6, -241.5],
  // Sunnyside: where he waits at the foot of the lift, facing it
  sunny: [-15.0, -346.6]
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

const HarlanHost = {
  ws: 0, wt: 0, bt: 0, q: null, qi: 0, q0: false, qt: 0,
  bo: -1, sparkT: 0, said: {}, lastLine: null, flickT: 40, uvAuto: 0, uvI: 0, darkT: 0, darkI: 0, flashAuto: -1,
  flashCool: 0, lightT: 0, lightK: 1, objText: '', objT: 0, hintI: 0, stageT: 0, stageOf: -1, loreI: 0,
  tmp: V3.create(), tmp2: V3.create(), t3: V3.create(), homeS: 0,

  reset() {
    this.ws = 0; this.wt = 0; this.bt = 0; this.q = null; this.bo = -1; this.said = {}; this.lastLine = null;
    this.flickT = 40; this.uvAuto = 0; this.darkT = 0; this.flashAuto = -1; this.flashCool = 0; this.objT = 0;
    this.stageT = 0; this.stageOf = -1; this.loreI = 0; this.sparkT = 0;
    if (typeof Lights !== 'undefined') Lights.blackout = 0;
  },
  // after a checkpoint load: a checkpoint past the station has him in Starby already
  restore() {
    this.reset();
    const f = Game.checkpoint && Game.checkpoint.flags;
    if ((f && f.host) || Game.stage >= 1) this.ws = 9;
    if (Game.stage === CAGES.S && f && f.cages >= 1) this.bt = 9;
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
  // the formula stays in the blue hand once he has given it to you (the Core after the transfer, and after)
  negation() { return Game.stage >= 5 || (Game.stage === 4 && typeof Reactor !== 'undefined' && Reactor.st >= 9 && Reactor.gaveNeg); },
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
    C.puppet = (c, dt) => this.puppet(c, dt); C.gone = 0; C.sector = S; C.mode = 'PUPPET'; C.lunge = 0; C.head = 0;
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
      { fn() { this.ws = 3; this.bo = 0; const C = this.harlan(); if (C) { Cine.rush(V3.copy(this.tmp2, Player.cam.eye), this.head(C), 0.8); } }, until() { return this.bo < 0; }, max: 12 },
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
  // the blackout: the lights stutter and die; three pops of light; he is taken
  blackout(dt) {
    const t0 = this.bo, t = (this.bo += dt), at = s => t0 < s && t >= s, C = this.harlan(), S = this.surgeonC();
    const pop1 = t > 2.15 && t < 2.32, pop2 = t > 3.55 && t < 3.66, pop3 = t > 4.75 && t < 4.84;
    Lights.blackout = t < 0.9 ? (Math.sin(t * 47) > 0.2 ? 0.8 : 0.1) : t < 6.4 ? (pop1 || pop2 || pop3 ? 0 : 0.97) : Math.max(0, 0.97 - (t - 6.4) * 1.3);
    const hp = C ? this.head(C) : V3.set(this.tmp, HOST.stand[0], 1.85, HOST.stand[1]);
    if (at(0.05)) sfx('click', hp);
    if (at(0.35)) sfx('surgeonWheeze', V3.set(this.t3, HOST.surgeon[0], 2.1, HOST.surgeon[1]));
    if (at(1.1)) Dialogue.say('THIMBLE', '(a whisper; he is staring past Harlan, into the dark) ...Bud. Behind him.', DLG_FORCE);
    // the Surgeon: standing behind him in the first pop, his hands on him in the second, gone in the third
    if (at(1.6) && S) {
      this.homeS = S.sector; S.gone = 0; S.sector = CHASM_SECTOR; S.mode = 'WATCH'; S.speed = 0; S.lunge = 0;
      V3.set(S.pos, HOST.surgeon[0], 0, HOST.surgeon[1]); S.yaw = this.yawTo(S.pos, C ? C.pos : Player.body.pos);
      S.puppet = (c, d) => { c.speed = 0; c.twitch = Math.max(0, (c.twitch || 0) - d); c.lunge = this.bo > 3.4 ? Math.min(1, (this.bo - 3.4) / 0.2) : 0; };
    }
    if (at(2.15)) { sfx('surgeonOptic', V3.set(this.t3, HOST.surgeon[0], 2.4, HOST.surgeon[1])); sfx('staticBurst', hp); Player.addTrauma(0.3); }
    if (at(2.9)) { Dialogue.clear(); Dialogue.say('HARLAN', '(the static jumping) No. No, not y—', DLG_FORCE); }
    if (at(3.45) && S) { V3.set(S.pos, HOST.stand[0] + 0.85, 0, HOST.stand[1] - 0.55); S.yaw = this.yawTo(S.pos, C ? C.pos : Player.body.pos); S.twitch = 0.4; }
    if (at(3.5)) { sfx('surgeonShing', hp); sfx('grab', hp); Player.addTrauma(0.4); }
    if (at(3.7)) { sfx('scream', hp); sfx('staticBurst', hp); Dialogue.clear(); }
    if (at(4.1)) { sfx('collapse', hp); sfx('shock', hp); Particles.burst(hp, 22, 'spark'); Player.addTrauma(0.6); }
    // both gone by the third pop; the body is dragged off into the dark, back toward the Ward
    if (at(4.7)) {
      if (C) { C.puppet = null; C.gone = 1; C.hold = true; }
      if (S) { S.puppet = null; S.gone = 30; S.sector = this.homeS; S.mode = 'PATROL'; S.lunge = 0; }
      this.sparkAt = [HOST.stand[0], HOST.stand[1]]; this.sparkT = 7;
    }
    if (at(5.1)) sfx('surgeonSkitter', V3.set(this.t3, 45.5, 0.5, -242.4));
    if (at(5.9)) sfx('collapse', V3.set(this.t3, 44.0, 0.5, -242.4));
    if (at(7.0)) Cine.release(1.0);
    if (t > 7.4) { this.bo = -1; Lights.blackout = 0; this.ws = 4; }
  },

  // ---------------------------------------------------------------- the NEGATION UPGRADE (given in the Core)
  giveNegation() {
    if (typeof Reactor !== 'undefined') Reactor.gaveNeg = true;
    LeftHand.formula = 3; LeftHand.kick = 1;
    const e = Player.eyePos;
    V3.set(this.t3, e[0], e[1] - 0.35, e[2]);
    sfx('piston', this.t3); sfx('power', this.t3); sfx('checkpoint', this.t3);
    Lights.pulse(this.t3, 0.25, 1.0, 0.35, 2.6, 2.4, 1.6, 0.2);
    Particles.burst(this.t3, 8, 'steam');
    GrabPack.showHint('NEGATION UPGRADE: the formula fills your BLUE hand\'s three tubes. Three doses - for Oliver.');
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
    const C = this.harlan();
    this.bt = 1;
    Dialogue.clear();
    Cine.rush(V3.copy(this.tmp2, Player.cam.eye), this.head(C), 0.9);
    this.run([
      { say: [['HARLAN', '(waiting at the foot of the lift, his new hands folded) There you are. I told you I knew a quicker way up.'],
              ['THIMBLE', 'Harlan! Where are the—'],
              ['HARLAN', 'Through the arch. All of them, in cages under the glass. The doll too. I kept my word, Mr. Loveitz.']] },
      { fn() { this.bt = 3; const C2 = this.harlan(); if (C2) { C2.twitch = 1; sfx('wandererStatic', this.head(C2)); } }, wait: 0.6 },
      { say: [['HARLAN', '(his screen tilts up, to the dark under the dome) And now I keep my other one. OLIVER! He\'s here! The hands, the formula, the little star - everything you asked for!'],
              ['THIMBLE', '(very small) ...Harlan. What did you do?'],
              ['HARLAN', 'Made a deal. A body that won\'t rot, and a factory with nobody left in it to give me orders. You would have done the same. It\'s nothing personal.']] },
      { wait: 0.4 },
      { fn() { this.bt = 9; if (typeof Cages !== 'undefined' && Cages.st === 0) Cages.snatch(); } }
    ]);
  },
  sunnyside() {
    const C = this.harlan();
    if (this.bt === 0 && typeof Cages !== 'undefined' && Cages.st === 0 && C && this.ready() && C.mode !== 'PUPPET' && Streaming.visible[CAGES.S]) {
      this.wake(C, CAGES.S, HOST.sunny[0], HOST.sunny[1], 0);
    }
    // once the lights die he walks off into the dark
    if (this.bt >= 9 && C && C.mode === 'PUPPET' && C.sector === CAGES.S && (Cages.st >= 2 || (Cages.st === 1 && Cages.ct > 1.0))) { C.puppet = null; C.gone = 1; C.hold = true; C.mode = 'GONE'; }
    if (Cages.st === 2 && this.bt >= 9 && this.said.gone !== true && Game.isGameplay() && !Dialogue.busy()) this.say('gone', 'HARLAN', '(somewhere up in the dark, already walking away) Goodbye, Mr. Loveitz.');
  },

  // ---------------------------------------------------------------- riding in Starby: what he does for you
  ride(dt) {
    // his face on Starby whenever he talks
    const c = Dialogue.current;
    if (c && c.speaker === 'HARLAN' && c !== this.lastLine && typeof Pip !== 'undefined') { this.lastLine = c; Pip.harlanHack(c); }
    if (!Game.isGameplay() || Game.cutsceneActive() || Game.chaseActive) return;
    const quiet = !Dialogue.busy() && !LowerLab.busy();
    // now and then his face flickers up on the screen, to remind you who is in there
    this.flickT -= dt;
    if (this.flickT <= 0) { this.flickT = 45 + gameRng() * 40; if (quiet && typeof Pip !== 'undefined') Pip.harlanHack({}); }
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
    if (Game.stage === CAGES.S) this.sunnyside();
    if (this.inStarby()) this.ride(dt);
    if (this.negation() && LeftHand.formula < 3 && !this.spent) LeftHand.formula = 3;
  },
  // ADMIN > SCENES: 'station' - on the platform by the cable car with his body waiting (after Game.startAtStage(0))
  jump(k) {
    const C = this.harlan();
    if (k !== 'station' || !C || !this.ready()) return false;
    if (typeof Ward !== 'undefined' && Ward.flags) Ward.flags.fuse = true;
    Dialogue.clear(); this.q = null; this.bo = -1; this.ws = 0;
    __adminPose(48.2, -240.9, -Math.PI / 2);
    return true;
  },
  skip() {
    if (this.ws >= 2 && this.ws < 9) {
      this.q = null; this.bo = -1; Lights.blackout = 0; Dialogue.clear();
      const C = this.harlan(); if (C) { C.puppet = null; C.gone = 1; C.hold = true; }
      const S = this.surgeonC(); if (S && S.puppet) { S.puppet = null; S.gone = 30; S.sector = this.homeS; S.mode = 'PATROL'; }
      if (Cine.holding()) Cine.release(0.4);
      this.ws = 9;
      UI.setObjective('THE CABLE CAR. Ride it across the chasm to A BETTER PLACE. Harlan is riding in STARBY now.');
    }
    if (this.bt >= 1 && this.bt < 9) {
      this.q = null; Dialogue.clear(); this.bt = 9;
      if (typeof Cages !== 'undefined' && Cages.st === 0) Cages.snatch();
    }
  }
};
