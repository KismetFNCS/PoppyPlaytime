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
// =====================================================================================
const BAT_RECHARGE = 95;          // seconds for a spent bat to charge again
const BAT_COVER_NEAR = 9;         // how close Morsel has to be to you to cover you (m)
const BAT_WAKE_NEAR = 14;         // and how close, to bring you back
const BAT_LINES = {
  ready: ['Feel that? The bat\'s humming again. If that big lug gets his claws near you, I\'ll be there. Once.'],
  intro: ['This old thing? One good swing and it\'ll light up anything with wires in it. Him included. Only one, mind. Then it needs a rest.'],
  cover: ['(swinging with everything he has) GET - OFF - HIM!', 'Not today, you overgrown pincushion!', '(yelling) RUN, BUD! It won\'t hold him long!'],
  wake: ['(shaking you) Come on, come on... CLEAR! ...There you are. Don\'t do that to me again.', '(breathless) Bud! Bud. Breathe. Good. That was the last of the battery, so... careful, okay?'],
  empty: ['Bat\'s flat, bud. Give it a minute. Maybe two.']
};
const BatWork = {
  charge: 1, said: {}, coverT: 0, wake: null, safe: [], safeT: 0, lastHp: 100, hurtAgo: 99, prevInv: false, emptyCool: 0,
  tmp: V3.create(), tmp2: V3.create(),
  reset() {
    this.charge = 1; this.said = {}; this.coverT = 0; this.wake = null; this.safe.length = 0; this.safeT = 0; this.lastHp = 100; this.hurtAgo = 99; this.emptyCool = 0;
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
  const died = Game.onPlayerDied;
  Game.onPlayerDied = function (reason) { if (BatWork.rescue(reason)) return; return died.call(this, reason); };
})();
