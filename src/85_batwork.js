// =====================================================================================
// WHAT MR. MORSEL'S BAT IS FOR. While he walks with you and the bat is whole and charged, it does two things, and
// then it needs time to charge again (the battery on its side hums back up over about a minute and a half):
//   COVER: the Prototype is on you and about to take you (Monster.canCatch). If Morsel is close by, he throws himself
//     in between and drives the prongs into its leg: a crack of blue light, it staggers back stunned for 3.5 s, and
//     you run. Never in a scripted grab, a boss fight or a cutscene: those always play out.
//   WAKE: the factory itself kills you (scalding steam, the red smog). If Morsel is close by, the
//     screen stays black a moment, your heart stops and starts, he shocks you back and you come to a few steps back
//     from where it happened with under half your health.
// Both use the same charge, so after one you are on your own until it is back. The charge shows on Starby's wrist
// screen as a short hint when it is full again; the first time it is full Morsel tells you what it is for.
// Once the bat is broken (Bat.broken) it does neither.
// THE BAT BREAKS (the Lower Lab): the overcharge that burns Oliver black runs back up through every wire on the floor,
//   the bat's too. Once that is over and Morsel is with you again, the battery on its side splits, the barrel tears
//   open and the prongs fall off. He limps from then on (he took the jolt through his arms) and the bat is a stub he
//   still swings. He pulls the battery's core out and clips it onto your pack:
// THE SALVAGED CORE: five sparks. With the CONDUIT on your wrist, empty, and a dead ELECTRIC SCANNER or POWER SOCKET
//   within a few steps, the core tops the CONDUIT up with ELECTRIC by itself, one spark each time.
// Both are kept in checkpoints (flags.bat, flags.cells). Starting at the Core or later: the bat is already broken.
// =====================================================================================
const BAT_RECHARGE = 95;          // seconds for a spent bat to charge again
const BAT_COVER_NEAR = 9;         // how close Morsel has to be to you to cover you (m)
const BAT_WAKE_NEAR = 14;         // and how close, to bring you back
const BAT_CELLS = 5;              // sparks in the salvaged core
const BAT_LINES = {
  ready: ['Feel that? The bat\'s humming again. If that big lug gets his claws near you, I\'ll be there. Once.'],
  intro: ['This old thing? One good swing and it\'ll light up anything with wires in it. Him included. Only one, mind. Then it needs a rest.'],
  cover: ['(swinging with everything he has) GET - OFF - HIM!', 'Not today, you overgrown pincushion!', '(yelling) RUN, BUD! It won\'t hold him long!'],
  wake: ['(shaking you) Come on, come on... CLEAR! ...There you are. Don\'t do that to me again.', '(breathless) Bud! Bud. Breathe. Good. That was the last of the battery, so... careful, okay?'],
  empty: ['Bat\'s flat, bud. Give it a minute. Maybe two.'],
  breaks: [
    ['THIMBLE', '(his paws shaking) Ow. Ow ow ow. That jolt went right up my arms, bud. And the bat... oh no. No no no.'],
    ['THIMBLE', '(quietly) It\'s cooked. The whole battery split right open. I made this thing out of a baseball and a fire alarm, you know.'],
    ['THIMBLE', 'Here. The core\'s still warm. I\'ll clip it on your pack. Five good sparks in it, maybe. It\'ll wake up a dead scanner for that hand of yours.'],
    ['THIMBLE', '(trying to smile) And I\'ve still got the handle. I can still hit things with a handle.']
  ],
  spark: ['Go on, the core\'s got a spark for that.', 'That\'s my battery in there. Make it count.']
};
const BatWork = {
  charge: 1, cells: 0, pre: 0, sparkCool: 0, breakT: -1, LIMP: { top: 4.4 }, said: {}, coverT: 0, wake: null, safe: [], safeT: 0, lastHp: 100, hurtAgo: 99, prevInv: false, emptyCool: 0,
  tmp: V3.create(), tmp2: V3.create(),
  reset() {
    const pre = !!this.pre; this.charge = 1; this.cells = pre ? BAT_CELLS : 0; this.sparkCool = 0; this.breakT = pre ? 99 : -1; Bat.broken = pre; this.said = {}; this.coverT = 0; this.wake = null; this.safe.length = 0; this.safeT = 0; this.lastHp = 100; this.hurtAgo = 99; this.emptyCool = 0;
  },
  // Morsel, if he is walking with you, whole and close enough
  morsel(near) {
    if (typeof Cast === 'undefined' || !Cast.plush) return null;
    const P = Cast.plush;
    // (with you, or ducked into a vent nearby while the Prototype is about: he comes out for this)
    const hiding = P.mode === 'HIDE';
    if (P.hidden && !hiding || !(P.mode === 'FOLLOW' || hiding || Buddy.owns(P.mode))) return null;
    if (typeof Dialogue !== 'undefined' && Dialogue.noMorsel('scene')) return null;
    if (Bat.broken) return null;
    const b = Player.body.pos;
    if (Math.hypot(b[0] - P.pos[0], b[2] - P.pos[2]) > near || Math.abs(b[1] - P.pos[1]) > 3) return null;
    return P;
  },
  // out of his hiding place and at your side (he goes back into the vents when the danger is still there)
  out(P) { if (P.mode === 'HIDE') { P.mode = 'FOLLOW'; P.hidden = false; Companion.lineCool.threat = Math.min(Companion.lineCool.threat, 8); Companion.hideTimer = 0; } },
  ready() { return this.charge >= 1 && !Bat.broken; },
  say(kind) {
    const L = BAT_LINES[kind]; if (!L || Dialogue.noMorsel('ambient')) return;
    Dialogue.say('THIMBLE', L[Math.floor(gameRng() * L.length) % L.length], kind === 'cover' || kind === 'wake' ? DLG_FORCE : DLG_BARK);
  },
  // called from Monster.canCatch when it could take you: true if Morsel stops it
  guard() {
    const M = Monster;
    if (!this.ready() || !Game.isGameplay() || !GAMEPLAY_STATES.has(state)) return false;
    if (M.scripted || M.boss || Boss.active || Game.cutsceneActive() || Cine.holding()) return false;
    const P = this.morsel(BAT_COVER_NEAR); if (!P) return false;
    this.charge = 0; this.coverT = 0.42;
    this.out(P);
    // he throws himself in between: to a point just in front of you, toward it
    const b = Player.body.pos, dx = M.pos[0] - b[0], dz = M.pos[2] - b[2], d = Math.hypot(dx, dz) || 1;
    this.from = this.from || V3.create(); this.to = this.to || V3.create();
    V3.copy(this.from, P.pos); V3.set(this.to, b[0] + dx / d * 1.1, P.pos[1], b[2] + dz / d * 1.1);
    P.yaw = Math.atan2(-dx, -dz);
    // the stagger starts now (canCatch must say no this very frame); the light and the noise come with the swing
    M.stunTimer = Math.max(M.stunTimer, 3.5); M.flinchAmt = 1; M.jaw = 1; M.catchCooldown = Math.max(M.catchCooldown || 0, 4.5); M.stunImmune = Math.max(M.stunImmune || 0, 6);
    M.retreatAfterStun = true; M.setState(MSTATE.STUNNED);
    V3.set(this.tmp, M.pos[0], M.pos[1] + 1.3, M.pos[2]);
    Bat.swing(P, this.tmp, () => {
      const h = M.hitPoint && V3.len(M.hitPoint) > 0.1 ? M.hitPoint : this.tmp;
      sfx('shock', h); sfx('monsterHurt', M.pos);
      Particles.burst(h, 46, 'spark'); Particles.burst(h, 14, 'ember');
      Lights.pulse(h, 0.45, 0.85, 1.0, 7, 3.5, 0.5);
      const F = Renderer.post; F.flash = 0.32; F.flashTint[0] = 0.4; F.flashTint[1] = 0.85; F.flashTint[2] = 1.0;
      Player.addTrauma(0.35);
      // it is shoved back a little, off you
      const e = Math.hypot(M.pos[0] - Player.body.pos[0], M.pos[2] - Player.body.pos[2]) || 1;
      M.pos[0] += (M.pos[0] - Player.body.pos[0]) / e * 1.4; M.pos[2] += (M.pos[2] - Player.body.pos[2]) / e * 1.4;
    }, 1.35);
    Pip.react('happy', 2);
    GrabPack.showHint('MR. MORSEL\'S BAT - it is stunned. RUN!');
    this.say('cover');
    return true;
  },
  // called instead of Game.onPlayerDied: true if he brings you back
  rescue(reason) {
    // (only the factory's own dangers: anything with a will of its own that kills you has its scene to play)
    if (!reason || !/SCALD|SMOG|STEAM|FELL|FALL|CRUSH|DROWN|GEL/i.test(reason) || this.wake) return false;
    if (!this.ready() || !Game.isGameplay() || !GAMEPLAY_STATES.has(state) || Admin.god) return false;
    if (Game.cutsceneActive() || Boss.active) return false;
    const P = this.morsel(BAT_WAKE_NEAR); if (!P) return false;
    const to = this.safeSpot(); if (!to) return false;
    this.charge = 0;
    this.prevInv = Game.invulnerable; Game.invulnerable = true;
    this.wake = { t: 0, to: V3.create(to[0], to[1], to[2]), beats: 0, shocked: false };
    Player.health = 1; V3.set(Player.body.vel, 0, 0, 0);
    Renderer.post.redWave = 0.5;
    Input.releaseAll();
    return true;
  },
  // a few steps back from where it happened: a place you stood, on the ground and unhurt, some seconds ago
  safeSpot() {
    const S = this.safe, n = S.length; if (!n) return null;
    // (the newest few are too close to whatever killed you)
    return S[Math.max(0, n - 4)];
  },
  update(dt) {
    if (!Game.isGameplay()) return;
    // the charge comes back
    if (this.charge < 1) {
      this.charge = Math.min(1, this.charge + dt / BAT_RECHARGE);
      if (this.charge >= 1 && !Bat.broken && this.morsel(30)) { GrabPack.showHint('MR. MORSEL\'S BAT IS CHARGED AGAIN'); this.say('ready'); }
    } else if (!this.said.intro && Game.stage >= 2 && this.morsel(6) && Buddy.calm() && !Dialogue.busy()) { this.said.intro = true; this.say('intro'); }
    // his leap in, while the swing winds up
    if (this.coverT > 0 && this.from) {
      const P = Cast.plush; this.coverT = Math.max(0, this.coverT - dt); const k = smoothstep(0.42, 0.05, this.coverT);
      V3.lerp(P.pos, this.from, this.to, k);
    }
    // where you have stood safely (grounded, not hurt for a while, nothing after you this very moment)
    const hp = Player.health; if (hp < this.lastHp - 0.01) this.hurtAgo = 0; else this.hurtAgo += dt; this.lastHp = hp;
    this.safeT -= dt;
    if (this.safeT <= 0 && !this.wake) {
      this.safeT = 0.75;
      const b = Player.body.pos;
      if (Player.body.grounded && this.hurtAgo > 2.5 && !Player.hidden && !Player.zip && GAMEPLAY_STATES.has(state)) {
        const last = this.safe[this.safe.length - 1];
        if (!last || Math.hypot(last[0] - b[0], last[2] - b[2]) > 0.6 || Math.abs(last[1] - b[1]) > 0.5) { this.safe.push(V3.create(b[0], b[1], b[2])); if (this.safe.length > 10) this.safe.shift(); }
      }
    }
    if (this.wake) this.waking(dt);
    this.breaking(dt);
    this.topUp(dt);
  },
  // the overcharge has been through the Lower Lab: the bat goes, once Morsel is back by you and nothing is going on
  breaking(dt) {
    if (Bat.broken && (this.breakT < 0 || this.breakT > 6.5)) return;
    if (this.breakT < 0) {
      const over = Game.stage > 3 || (Game.stage === 3 && typeof LowerLab !== 'undefined' && LowerLab.hurt());
      if (!over || this.wake) return;
      if (Game.cutsceneActive() || Cine.holding() || Game.chaseActive || Game.threat > 0.3 || Dialogue.busy() || !this.morsel(6) || Cast.plush.hidden) return;
      this.breakT = 0;
    }
    const t0 = this.breakT; this.breakT += dt; const t = this.breakT, at = k => t0 < k && t >= k, P = Cast.plush;
    if (!P) return;
    V3.set(this.tmp, P.pos[0], P.pos[1] + 1.0, P.pos[2]);
    // it crackles, it spits, the battery splits with a bang and a flash
    if (at(0.05)) { sfx('cableArc', this.tmp); if (P.bat) P.bat.lit = 1; Particles.burst(this.tmp, 10, 'spark'); }
    if (at(0.6)) { sfx('cableArc', this.tmp); if (P.bat) P.bat.lit = 1; Particles.burst(this.tmp, 14, 'spark'); }
    if (at(1.1)) {
      Bat.broken = true; if (P.bat) P.bat.lit = 1;
      sfx('shock', this.tmp); sfx('metalHit', this.tmp); sfx('batRoll', P.pos);
      Particles.burst(this.tmp, 40, 'spark'); Particles.burst(this.tmp, 16, 'ember'); Particles.burst(this.tmp, 10, 'steam');
      Lights.pulse(this.tmp, 0.5, 0.85, 1.0, 6, 3, 0.5);
      const F = Renderer.post; F.flash = 0.35; F.flashTint[0] = 0.5; F.flashTint[1] = 0.85; F.flashTint[2] = 1.0;
      Player.addTrauma(0.25); Pip.react('scared', 2);
      for (const [who, line] of BAT_LINES.breaks) Dialogue.say(who, line, DLG_FORCE);
    }
    if (at(6)) { this.cells = BAT_CELLS; sfx('clamp', Player.body.pos); GrabPack.showHint('MORSEL\'S BATTERY CORE - clipped to your pack: ' + BAT_CELLS + ' sparks for an empty CONDUIT at a dead scanner or socket'); }
  },
  // the salvaged core: an empty CONDUIT, a dead scanner or socket close by, and it gives the hand a spark
  topUp(dt) {
    this.sparkCool = Math.max(0, this.sparkCool - dt);
    if (!Bat.broken || this.cells <= 0 || this.sparkCool > 0 || state !== STATE.GAMEPLAY_ACTIVE) return;
    const H = HAND_TYPES[Gear.cur]; if (!H || H.id !== 'CONDUIT' || Gear.charge > 0) return;
    const b = Player.body.pos, S = Streaming.current; let near = null;
    for (const r of Level.receptacles) {
      if (r.powered || r.sector !== S || !(r.charge || (r.requiresPower && !r.cellKey))) continue;
      if (Math.hypot(r.pos[0] - b[0], r.pos[2] - b[2]) < 6.5 && Math.abs(r.pos[1] - b[1] - 1.2) < 2.5) { near = r; break; }
    }
    if (!near) return;
    this.cells--; this.sparkCool = 4;
    V3.set(this.tmp, b[0], b[1] + 1.1, b[2]);
    Gear.absorb('SHOCK', this.tmp);
    GrabPack.showHint('BATTERY CORE: the CONDUIT holds ELECTRIC - ' + this.cells + (this.cells === 1 ? ' spark' : ' sparks') + ' left');
    if (!this.said.spark && this.morsel(12)) { this.said.spark = true; this.say('spark'); }
  },
  // black, your heart, the shock, and you come round
  waking(dt) {
    const W = this.wake; W.t += dt;
    const b = Player.body.pos;
    V3.copy(b, W.to); V3.set(Player.body.vel, 0, 0, 0); Player.health = Math.max(Player.health, 1);
    if (W.t < 2.6) Game.fadeIn = 1;
    // two heartbeats in the dark, slow and faint
    if (W.beats === 0 && W.t > 0.5) { W.beats = 1; sfx('heartbeat', Player.body.pos, 0.35); }
    if (W.beats === 1 && W.t > 1.55) { W.beats = 2; sfx('heartbeat', Player.body.pos, 0.25); }
    if (W.t > 1.1 && !W.said) { W.said = true; this.say('wake'); }
    // the shock: a blue-white flash through the black
    if (!W.shocked && W.t > 2.4) {
      W.shocked = true;
      const F = Renderer.post; F.flash = 0.9; F.flashTint[0] = 0.55; F.flashTint[1] = 0.85; F.flashTint[2] = 1.0;
      V3.set(this.tmp, b[0], b[1] + 1, b[2]); sfx('shock', this.tmp); Player.addTrauma(0.6);
      // he is there, kneeling by you
      const P = Cast.plush; if (P) { this.out(P); const f = -Math.sin(Player.yaw), g = -Math.cos(Player.yaw); V3.set(P.pos, b[0] + f * 1.0, b[1], b[2] + g * 1.0); P.yaw = Player.yaw + Math.PI; }
    }
    if (W.t > 2.5) { Player.health = 45; Renderer.post.hurt = Math.max(Renderer.post.hurt || 0, 0.5); }
    if (W.t > 3.4) { Game.invulnerable = this.prevInv; this.wake = null; GrabPack.showHint('MR. MORSEL BROUGHT YOU BACK - the bat needs to charge'); Pip.react('scared', 2); }
  }
};
// the hooks: the Prototype's catch and your death ask the bat first
(() => {
  const canCatch = Monster.canCatch;
  Monster.canCatch = function () { if (!canCatch.call(this)) return false; return !BatWork.guard(); };
  // the broken bat and the core's sparks ride along in the checkpoint
  const save = Game.saveCheckpoint;
  Game.saveCheckpoint = function (stage) { const f = this.checkpoint.flags; f.bat = Bat.broken ? 1 : 0; f.cells = BatWork.cells; return save.call(this, stage); };
  const ser = Game.serialize;
  Game.serialize = function () { const o = ser.call(this); if (o && o.flags) { o.flags.bat = this.checkpoint.flags.bat | 0; o.flags.cells = this.checkpoint.flags.cells | 0; } return o; };
  const apply = Game.applySerialized;
  Game.applySerialized = function (o) {
    const r = apply.call(this, o), fl = o && o.flags && typeof o.flags === 'object' ? o.flags : {}, f = this.checkpoint.flags;
    // (a save from before the bat could break: at the Core or later it has already gone, with a full core)
    const old = typeof fl.bat !== 'number';
    f.bat = old ? (this.checkpoint.stage >= 4 ? 1 : 0) : (fl.bat ? 1 : 0);
    f.cells = old ? (f.bat ? BAT_CELLS : 0) : clamp(Math.round(Number(fl.cells) || 0), 0, BAT_CELLS);
    return r;
  };
  const restore = Game.restoreCheckpoint;
  Game.restoreCheckpoint = function () {
    const r = restore.apply(this, arguments), f = this.checkpoint.flags;
    if (this.checkpoint.valid) { Bat.broken = !!f.bat; BatWork.cells = f.cells | 0; BatWork.breakT = Bat.broken ? 99 : -1; }
    return r;
  };
  // starting at a level from the level list: at the Core or later the bat is already broken
  const start = Game.startAtStage;
  Game.startAtStage = function (st) { BatWork.pre = (st | 0) >= 4 ? 1 : 0; try { return start.call(this, st); } finally { BatWork.pre = 0; } };
  const died = Game.onPlayerDied;
  Game.onPlayerDied = function (reason) { if (BatWork.rescue(reason)) return; return died.call(this, reason); };
})();
