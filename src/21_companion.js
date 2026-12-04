// =====================================================================================
// COMPANION: Mister Thimble talks to you (the silent player) while he follows you.
//   - breadcrumb trail he walks along
//   - ambient chatter, reactions to how you move (sprinting ahead, standing still and looking
//     around, killing the flashlight, bumping into things), stuck-puzzle hints, threat warnings
//     (he hides in the vents while the Spoolwright prowls), the Spoolwright's PA taunts
//   - AMBUSH: the scripted scene at the start of the foundry chase
//   - banter between Thimble and Marigold in the Loom once the Spoolwright is down
// =====================================================================================
const TRAIL_N = 96;

// (his idle chatter and each area's arrival talk live in BANTER (36_banter.js) - one voice for the quiet
// stretches, so nobody talks over anybody. What is here is what he says because something just HAPPENED.)
const COMPANION_LINES = {
  sprint: ['Bud— BUD! Legs! Mostly stuffing! Wait up!', 'Not so fast! I can\'t run with a needle this big—'],
  dark: ['Lights off? Okay. Okay... stay right behind me. I\'ve got my little lantern.'],
  idle: ['Anything? ...No? Then let\'s not stand still. Things find you down here when you stand still.'],
  bump: ['Ow— that was you, right? Not the wall moving?', 'Careful. The floors in here bite back.'],
  seraph: ['He\'s coming down— RUN! Find a locker!'],
  cherubs: ['Shh... hear that ticking? That\'s Samuel\'s scythe legs, on the pipes. He sees you AND he hears you. Low and quiet, Bud.'],
  threat: ['Shh— hear that? Scraping. It\'s following your cables...', 'Locker. NOW. I\'ll take the vents—'],
  safe: ['...Is it gone? It\'s gone. My seams nearly came undone.'],
  hintLever: ['That lever past the steam, up on the right wall. Clamp it, hold on, and drag it down. Hard.'],
  hintGate: ['The gate\'s dead without current. Latch the power node, loop the amber relays, then hit the receptacle.'],
  taunts: [
    'Run along the seams, little thread. My needles drop on the beat... and you are always half a beat late.',
    'Testing... testing. Is the old microphone still warm? Good. Do take the cutting room, employee. The shears are ever so gentle. (a wet chuckle) No. No, they aren\'t.',
    'I see you, little thread. I see the bear, too. Morsel, my boy... your head is sagging lower every time you cross my monitors.'
  ],
  ambush: [
    ['SPOOLWRIGHT', 'Well, well. The broken bear and the silent little employee. Back on MY floor.'],
    ['THIMBLE', 'Leave us alone. We worked here before you were ever stitched toge—'],
    ['SPOOLWRIGHT', 'You CLOCKED IN. You wore the badge. You tightened the straps on every toy he ruined. On ME.'],
    ['THIMBLE', 'That was Augustus! He\'s gone! Harlan\'s the one pulling your strings, and you KNOW it—'],
    ['SPOOLWRIGHT', 'Then I will start with his employees... and work my way up.'],
    ['THIMBLE', '(whispering) When my staff hits the floor, run. Don\'t look back for me.']
  ],
  banter: [
    ['MARIGOLD', '(staring into the pit) He was my brother. Oliver. Mother and Father took him in the winter I turned six.'],
    ['MARIGOLD', 'He was frightened of the dark. He slept with my nightlight. Then Smithers took him down to the workshop... and sent THAT back up.'],
    ['THIMBLE', 'Posie, I didn\'t know— I\'m sorry. I\'m so sorry.'],
    ['MARIGOLD', 'Don\'t be sorry, Morsel. Be quick. The lift is that way.']
  ]
};

const Companion = {
  trail: new Float32Array(TRAIL_N * 3), head: 0, count: 0,
  cool: 0, lineCool: { sprint: 0, dark: 0, idle: 0, bump: 0, threat: 0, hint: 0, seraph: 0, cherubs: 0 },
  ambientIdx: 0, calm: 0, tauntIdx: 0, tauntTimer: 60, stageTime: 0, lastStage: -1,
  idleTime: 0, lookAmt: 0, lastYaw: 0, darkTime: 0, hideTimer: 0, banterDone: false, loomGreeted: false,
  tmp: V3.create(),

  reset() {
    this.head = 0; this.count = 0;
    this.cool = 4; for (const k in this.lineCool) this.lineCool[k] = 0;
    this.calm = 0; this.tauntTimer = 60; this.stageTime = 0; this.lastStage = Game.stage;
    this.idleTime = 0; this.lookAmt = 0; this.lastYaw = Player.yaw; this.darkTime = 0; this.hideTimer = 0;
    this.banterDone = false; this.loomGreeted = false;
    this.record(true);
    Ambush.reset();
  },

  // drop a breadcrumb whenever the player has moved a little
  record(force) {
    const b = Player.body.pos, T = this.trail;
    if (!force && this.count > 0) {
      const i = ((this.head - 1 + TRAIL_N) % TRAIL_N) * 3;
      if (Math.hypot(b[0] - T[i], b[2] - T[i + 2]) < 0.35) return;
    }
    const i = this.head * 3;
    T[i] = b[0]; T[i + 1] = b[1]; T[i + 2] = b[2];
    this.head = (this.head + 1) % TRAIL_N; this.count = Math.min(TRAIL_N, this.count + 1);
  },
  // the point `dist` metres back along the trail from the player
  trailPoint(dist, out) {
    const b = Player.body.pos, T = this.trail;
    let px = b[0], py = b[1], pz = b[2], acc = 0;
    for (let k = 1; k <= this.count; k++) {
      const i = ((this.head - k + TRAIL_N) % TRAIL_N) * 3;
      const seg = Math.hypot(T[i] - px, T[i + 2] - pz);
      if (acc + seg >= dist && seg > 1e-4) {
        const f = (dist - acc) / seg;
        return V3.set(out, px + (T[i] - px) * f, py + (T[i + 1] - py) * f, pz + (T[i + 2] - pz) * f);
      }
      acc += seg; px = T[i]; py = T[i + 1]; pz = T[i + 2];
    }
    return V3.set(out, px, py, pz);
  },

  // Thimble's grounding burst: a ring of plasma sparks and a flickering violet light
  plasmaBurst(pos) {
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2;
      V3.set(this.tmp, pos[0] + Math.cos(a) * 0.6, pos[1] + 0.2, pos[2] + Math.sin(a) * 0.6);
      Particles.burst(this.tmp, 3, 'spark');
    }
    Lights.pulse(pos, 0.55, 0.12, 1.0, 7.5, 5.0, 1.1, 1);
  },
  // reactions are barks: dropped (not queued) if somebody is already talking; returns whether he said it
  sayLines(speaker, lines, opts) { let ok = false; for (const l of lines) ok = Dialogue.say(speaker, l, opts || DLG_BARK) || ok; if (ok) this.cool = 10; return ok; },
  ready() { return this.cool <= 0 && !Dialogue.busy(); },

  update(dt) {
    const P = Cast.plush;
    if (Act3.ending || (Act3.heart && Act3.heart.mode === 'DYING')) return;   // nobody chatters through the finale
    Ambush.update(dt);
    if (Game.stage !== this.lastStage) { this.lastStage = Game.stage; this.stageTime = 0; }
    this.stageTime += dt;
    this.cool -= dt;
    for (const k in this.lineCool) this.lineCool[k] -= dt;
    this.record(false);
    // below in the Loom he waits by Marigold
    if (Game.stage === 4 && P.mode !== 'LOOM' && !Ambush.active) {
      const s = Cast.PLUSH_LOOM; P.mode = 'LOOM'; P.hidden = false; V3.set(P.pos, s[0], 0, s[1]); P.yaw = s[2];
    }
    if (P.mode === 'LOOM') { this.updateLoom(); return; }
    if (P.mode === 'HIDE') { this.updateHide(dt); return; }
    if (P.mode !== 'FOLLOW' || Ambush.active || !Game.isGameplay()) return;
    const b = Player.body.pos, d = Math.hypot(b[0] - P.pos[0], b[2] - P.pos[2]);
    // the Spoolwright is close: warn, then hide in the vents
    const M = Monster;
    // (not while he stands holding Posie in A BETTER PLACE - Morsel stays out to watch that with you)
    const threat = M.active && M.visible && !M.inVent && !M.creeping && !Game.chaseActive && !(typeof Rescue !== 'undefined' && Rescue.scene) && V3.dist(M.pos, b) < 14;
    if (threat && this.lineCool.threat <= 0) {
      this.lineCool.threat = 30; Dialogue.clear(); this.sayLines('THIMBLE', COMPANION_LINES.threat, DLG_NONE);
      P.mode = 'HIDE'; P.hidden = true; this.hideTimer = 0;
      Particles.burst(P.pos, 8, 'debris');
      return;
    }
    // the seraph opening its wings, or cherubs creeping close
    const S = Enemies.seraphs.find(q => q.active && q.state === 'DROP') || Enemies.seraph;
    if (S.active && S.state === 'DROP' && this.lineCool.seraph <= 0) {
      this.lineCool.seraph = 25; this.sayLines('THIMBLE', COMPANION_LINES.seraph, DLG_CUT);
      P.mode = 'HIDE'; P.hidden = true; this.hideTimer = 0;
      return;
    }
    if (this.lineCool.cherubs <= 0 && Enemies.cherubs.some(c => !c.dead && c.state === 'SIT' && Streaming.visible[c.sector] && Math.hypot(c.pos[0] - b[0], c.pos[2] - b[2]) < 10)) {
      if (this.sayLines('THIMBLE', COMPANION_LINES.cherubs)) this.lineCool.cherubs = 60;
    }
    this.calm = threat || Enemies.danger() ? 0 : this.calm + dt;
    this.tauntTimer -= dt;
    // reactions to how you move
    const spd = Math.hypot(Player.body.vel[0], Player.body.vel[2]);
    if (spd < 0.3) { this.idleTime += dt; this.lookAmt += Math.abs(wrapAngle(Player.yaw - this.lastYaw)); } else { this.idleTime = 0; this.lookAmt = 0; }
    this.lastYaw = Player.yaw;
    this.darkTime = Player.flashOn ? 0 : this.darkTime + dt;
    if (!this.ready()) return;
    const C = COMPANION_LINES, LC = this.lineCool;
    if (this.darkTime > 1.2 && LC.dark <= 0) { LC.dark = 45; this.sayLines('THIMBLE', C.dark); return; }
    if (Player.sprinting && d > 6 && LC.sprint <= 0) { LC.sprint = 60; this.sayLines('THIMBLE', [C.sprint[(gameRng() * C.sprint.length) | 0]]); return; }
    if (Player.body.bumpSpeed > 3 && LC.bump <= 0) { LC.bump = 45; this.sayLines('THIMBLE', [C.bump[(gameRng() * C.bump.length) | 0]]); return; }
    if (this.idleTime > 8 && this.lookAmt > 1.2 && LC.idle <= 0) { LC.idle = 90; this.sayLines('THIMBLE', C.idle, DLG_AMBIENT); return; }
    // stuck on the gallery puzzle for a while: point at the next step
    if (Game.stage === 2 && this.stageTime > 45 && LC.hint <= 0) {
      const lever = Level.levers.find(l => l.action === 'L1');
      if (this.sayLines('THIMBLE', lever && !lever.pulled ? C.hintLever : C.hintGate, DLG_BARK)) LC.hint = 60;
      return;
    }
    // the Spoolwright taunts over the PA now and then
    if (this.tauntTimer <= 0 && !threat && (Game.stage === 2 || Game.stage === 3)) {
      const k = this.tauntIdx % C.taunts.length;
      const lines = [['SPOOLWRIGHT', C.taunts[k]]];
      if (k === 2) lines.push(['THIMBLE', '...My head is fine. ...Bud? Is my head fine?']);
      if (Dialogue.chat(lines)) { this.tauntIdx++; this.tauntTimer = 90 + gameRng() * 40; this.cool = 12; } else this.tauntTimer = 8;
      return;
    }
  },

  updateHide(dt) {
    const P = Cast.plush, M = Monster;
    const seraphOut = Enemies.seraphs.some(q => q.active && !q.broken && (q.state === 'CHASE' || q.state === 'DROP'));
    const gone = (!M.active || M.inVent || V3.dist(M.pos, Player.body.pos) > 22) && !seraphOut;
    this.hideTimer = gone ? this.hideTimer + dt : 0;
    if (this.hideTimer > 4 && !Player.hidden) {
      const back = this.trailPoint(3, this.tmp);
      V3.set(P.pos, back[0], 0, back[2]);
      P.mode = 'FOLLOW'; P.hidden = false;
      this.lineCool.threat = 20;
      this.sayLines('THIMBLE', COMPANION_LINES.safe);
    }
  },

  updateLoom() {
    const P = Cast.plush, b = Player.body.pos;
    const d = Math.hypot(b[0] - P.pos[0], b[2] - P.pos[2]);
    if (Game.stage === 4 && !this.loomGreeted && !Dialogue.busy() && !Boss.active) {
      this.loomGreeted = true;
      Dialogue.say('THIMBLE', 'We made it down! I\'ll stay out from under its feet. You show it what those gauntlets can do!');
    }
    if (Game.stage === 4 && Boss.mode === 'DEFEATED' && !this.banterDone && d < 7 && !Dialogue.busy()) {
      this.banterDone = true;
      for (const [who, line] of COMPANION_LINES.banter) Dialogue.say(who, line);
    }
  }
};

// =====================================================================================
// AMBUSH: the Spoolwright drops in at the start of the foundry chase. You can't move; it
// and Thimble trade words, then Thimble slams his needle into the floor, the purple blast
// stuns it, and the chase is on.
// =====================================================================================
const Ambush = {
  active: false, t: 0, pin: V3.create(), spot: V3.create(), look: V3.create(), prevInv: false, held: false,

  reset() {
    if (this.active) { Player.lockAmt = 0; Player.lockTarget = null; Monster.bossHold = false; }
    this.active = false; this.t = 0; this.held = false;
  },

  start() {
    const P = Cast.plush;
    this.active = true; this.t = 0; this.held = false;
    V3.copy(this.pin, Player.body.pos);
    this.prevInv = Game.invulnerable; Game.invulnerable = true;
    // it lands a few metres ahead, between you and the shutter, facing you
    Player.yaw = 0;
    V3.set(this.spot, this.pin[0] * 0.3, 0, this.pin[2] - 4.6);
    V3.copy(Monster.emergeTo, this.spot);
    // Thimble steps in front of you, staff raised, facing the drop
    V3.set(P.pos, this.pin[0] + 1.1, 0, this.pin[2] - 1.7);
    P.yaw = Player.yaw; P.mode = 'CUTSCENE'; P.hidden = false; P.walk = 0;
    V3.copy(this.look, Monster.pos);
    Player.lockTarget = this.look; Player.lockAmt = 0;
    Dialogue.clear();
    for (const [who, line] of COMPANION_LINES.ambush) Dialogue.say(who, line);
  },

  update(dt) {
    if (!this.active) return;
    this.t += dt;
    const M = Monster, P = Cast.plush;
    // once it has dropped out of the vent it stays put, glaring at you
    if (M.state !== MSTATE.EMERGE && !this.held) { this.held = true; M.bossHold = true; }
    if (this.held) { M.pos[0] = damp(M.pos[0], this.spot[0], 3, dt); M.pos[2] = damp(M.pos[2], this.spot[2], 3, dt); }
    if (this.held) M.yaw = M.yaw + wrapAngle(Math.atan2(-(this.pin[0] - M.pos[0]), -(this.pin[2] - M.pos[2])) - M.yaw) * Math.min(1, dt * 4);
    // the camera turns toward whoever is speaking
    const c = Dialogue.current;
    if (c && c.speaker === 'THIMBLE') V3.set(Cast.tmp2, P.pos[0], 1.0, P.pos[2]); else V3.copy(Cast.tmp2, M.head);
    for (let i = 0; i < 3; i++) this.look[i] = damp(this.look[i], Cast.tmp2[i], 3, dt);
    Player.lockAmt = Math.min(0.9, Player.lockAmt + dt * 2);
    P.yaw = P.yaw + wrapAngle(Math.atan2(-(M.pos[0] - P.pos[0]), -(M.pos[2] - P.pos[2])) - P.yaw) * Math.min(1, dt * 4);
    P.wave = c && c.speaker === 'THIMBLE' ? 0.35 : P.wave;
    if ((this.t > 3 && !Dialogue.busy()) || this.t > 40) this.blast(false);
  },
  skip() { if (this.active) this.blast(true); },

  // Thimble drives the needle into the floor: a purple blast blinds and stuns the Spoolwright
  blast(skipped) {
    const P = Cast.plush, M = Monster;
    this.active = false;
    if (skipped) Dialogue.clear();
    V3.set(Cast.tmp, P.pos[0], 0.2, P.pos[2]);
    Particles.burst(Cast.tmp, 46, 'spark');
    Particles.burst(Cast.tmp, 14, 'ember');
    sfx('shock', Cast.tmp); sfx('power', Cast.tmp);
    const post = Renderer.post; post.flash = 0.7; post.flashTint[0] = 0.75; post.flashTint[1] = 0.3; post.flashTint[2] = 1.0;
    Game.pulseLightsNear(P.pos[0], 1, P.pos[2], 2.0);
    Companion.plasmaBurst(Cast.tmp);
    Audio.boom();
    M.bossHold = false; M.stunTimer = 3.0; M.flinchAmt = 1;
    Player.addTrauma(0.5); Player.lockAmt = 0; Player.lockTarget = null;
    Game.invulnerable = this.prevInv;
    // he takes the vents to the shutter and waits there
    const s = Cast.PLUSH_SHUTTER; P.mode = 'SHUTTER'; V3.set(P.pos, s[0], 0, s[1]); P.yaw = s[2]; P.plugState = 0; P.plug = 0;
    Dialogue.say('THIMBLE', 'RUN! I\'ll meet you at the shutter!', DLG_CUT);
    GrabPack.showHint('RUN! Get to the shutter - Morsel will meet you there (or wrench the high lever)');
    Pip.react('scared', 2);
  }
};
