// =====================================================================================
// SIGHTINGS: the Prototype, as he was before the Lower Lab burnt him, seen at a distance. He is not hunting you yet;
// he is watching. On A Better Place, the Production Floor and the Lower Lab (until the overcharge), once you have been
// on the floor a while and all is quiet, he can be standing across the hall when you look up: still, his head turned
// to you, the lights near him stuttering. Hold his gaze and after a few seconds he turns and walks off out of sight.
// Walk toward him, or look away and back, and he is gone. He never touches you (he stands in bossHold: no chase, no
// catch). Two at most on a floor, a couple of minutes apart.
//   WHERE: found on the spot, not placed by hand: a clear stretch of floor 16 to 30 m ahead of you, inside the way
//   you are looking, in the same level, with a clear line from your eyes to his head and room around him.
// =====================================================================================
const SIGHT = { first: 75, gap: 140, max: 2, near: 11, hold: 5.5, leave: 3.2, far0: 16, far1: 30 };
const Sightings = {
  on: null, t: 0, quiet: 0, cool: 0, done: {}, said: {}, hit: null, a: V3.create(), b: V3.create(), d: V3.create(),
  reset() { if (this.on) this.end(true); this.on = null; this.t = 0; this.quiet = 0; this.cool = 0; this.done = {}; this.said = {}; },
  // is this a floor where he is still himself, and free to wander?
  floorOk() {
    const S = Game.stage;
    if (S === 1 || S === 2) return true;
    if (S === 3) return typeof LowerLab !== 'undefined' && !LowerLab.hurt() && LowerLab.st === 0;
    return false;
  },
  calm() {
    return Game.isGameplay() && state === STATE.GAMEPLAY_ACTIVE && !Game.cutsceneActive() && !Game.chaseActive && Game.threat < 0.2 && !Game.hunted() && !Game.talkLock &&
      !Monster.active && !Boss.active && !Player.hidden && !Player.zip && !Game.tv && !Dialogue.busy() && !(typeof Guests !== 'undefined' && Guests.any()) && !Admin.freeze;
  },
  // a clear bit of floor ahead, in sight, with room for him
  find() {
    const e = Player.eyePos, b = Player.body.pos, h = this.hit || (this.hit = makeHit()), S = Level.sectorAt(b[0], b[2]);
    for (const a of [0, 0.25, -0.25, 0.45, -0.45, 0.6, -0.6]) for (const D of [24, 20, 28, 17, 30]) {
      const y = Player.yaw + a, dx = -Math.sin(y), dz = -Math.cos(y), x = b[0] + dx * D, z = b[2] + dz * D;
      if (Level.sectorAt(x, z) !== S) continue;
      // the floor there (no higher than a storey above or below you)
      V3.set(this.a, x, b[1] + 3, z); V3.set(this.d, 0, -1, 0);
      if (!Physics.raycast(this.a, this.d, 8, LAYER.SOLID, h) || h.normal[1] < 0.9) continue;
      const fy = b[1] + 3 - h.t; if (Math.abs(fy - b[1]) > 4) continue;
      // headroom for all of him, and room round him
      V3.set(this.a, x, fy + 0.2, z); V3.set(this.d, 0, 1, 0); if (Physics.raycast(this.a, this.d, 6.5, LAYER.SOLID, h)) continue;
      let cramped = false;
      for (let k = 0; k < 6 && !cramped; k++) { const q = k / 6 * Math.PI * 2; V3.set(this.a, x, fy + 1.5, z); V3.set(this.d, Math.cos(q), 0, Math.sin(q)); if (Physics.raycast(this.a, this.d, 2.2, LAYER.SOLID, h)) cramped = true; }
      if (cramped) continue;
      // you can see his head from where you stand
      V3.set(this.b, x, fy + 4.2, z); if (!Physics.clearLine(e, this.b)) continue;
      V3.set(this.b, x, fy + 1.2, z); if (!Physics.clearLine(e, this.b)) continue;
      return [x, fy, z];
    }
    return null;
  },
  start(at) {
    const b = Player.body.pos, yaw = Math.atan2(-(b[0] - at[0]), -(b[2] - at[2]));
    LowerLab.proto(at[0], at[1], at[2], yaw); const M = Monster;
    M.airborne = false; M.ruinAs = false; M.lookAt = Player.cam.eye; M.catchCooldown = 999;
    this.on = { x: at[0], y: at[1], z: at[2], px: at[0], pz: at[2], t: 0, seen: 0, away: 0, leaving: -1, lx: 0, lz: 0, S: Game.stage };
    this.done[Game.stage] = (this.done[Game.stage] || 0) + 1; this.cool = SIGHT.gap;
    Game.pulseLightsNear(at[0], 3, at[2], -1);
    sfx('protoClicks', M.pos, 0.5);
  },
  // he goes: walking away when you have had your look, or simply not there any more
  end(now) {
    const M = Monster; this.on = null;
    if (now) { M.catchCooldown = 0; M.ruinAs = undefined; M.reset(); return; }
  },
  update(dt) {
    if (!Game.isGameplay()) return;
    this.cool = Math.max(0, this.cool - dt);
    const O = this.on, M = Monster;
    if (!O) {
      if (!this.floorOk() || (this.done[Game.stage] || 0) >= SIGHT.max) { this.quiet = 0; return; }
      this.quiet = this.calm() ? this.quiet + dt : Math.max(0, this.quiet - dt * 2);
      if (this.quiet < SIGHT.first || this.cool > 0) return;
      // (not every quiet moment: a try every so often while it stays quiet)
      this.t -= dt; if (this.t > 0) return; this.t = 2.5;
      const at = this.find(); if (at) this.start(at);
      return;
    }
    // someone else wants him (a scene, a chase, the level's own script): he is theirs
    if (O.S !== Game.stage || !M.active || !M.bossHold || Game.cutsceneActive() || Game.chaseActive) {
      // (still standing where we left him: nobody else has him, so he goes; moved: a scene has taken him over)
      const ours = M.active && M.bossHold && Math.hypot(M.pos[0] - O.px, M.pos[2] - O.pz) < 0.3;
      if (ours) this.end(true); else { this.on = null; if (M.catchCooldown > 100) M.catchCooldown = 0; if (M.ruinAs === false) M.ruinAs = undefined; }
      return;
    }
    O.t += dt; M.catchCooldown = 999;
    const e = Player.cam.eye, b = Player.body.pos, dx = M.pos[0] - e[0], dz = M.pos[2] - e[2], d = Math.hypot(dx, dz);
    V3.set(this.b, M.pos[0], M.pos[1] + 3.2, M.pos[2]); V3.sub(this.d, this.b, e); V3.normalize(this.d, this.d);
    const looking = V3.dot(this.d, Renderer.camFwd) > Math.cos(30 * DEG) && Physics.clearLine(e, this.b);
    if (looking) { O.seen += dt; O.away = 0; Renderer.post.fear = Math.max(Renderer.post.fear || 0, 0.35); if (O.seen > 0.4 && !this.said[O.S]) { this.said[O.S] = true; Pip.react('scared', 3); if (typeof Cast !== 'undefined' && Cast.plush && !Cast.plush.hidden && V3.dist(Cast.plush.pos, b) < 10 && !Dialogue.noMorsel('ambient')) Dialogue.say('THIMBLE', '(barely a whisper) Don\'t. Move. He\'s only looking. He\'s only looking...', DLG_BARK); } }
    else O.away += dt;
    // you came at him, or turned your back on him: gone, the lights stuttering where he stood
    if (d < SIGHT.near || (O.seen > 0.3 && O.away > 1.2 && O.leaving < 0) || O.t > 30) { Game.pulseLightsNear(M.pos[0], 3, M.pos[2], -1); this.end(true); return; }
    if (O.leaving < 0 && O.seen > SIGHT.hold) {
      // he has had his look: he turns and walks off, away from you
      // (only as far as the floor goes that way: short of the next wall)
      const h = this.hit; V3.set(this.a, M.pos[0], M.pos[1] + 1.5, M.pos[2]); V3.set(this.d, dx / d, 0, dz / d);
      const room = Physics.raycast(this.a, this.d, 9, LAYER.SOLID, h) ? Math.max(0, h.t - 2.4) : 9;
      O.leaving = 0; O.lx = M.pos[0] + dx / d * room; O.lz = M.pos[2] + dz / d * room; M.lookAt = null; sfx('protoTick', M.pos, 0.6);
    }
    if (O.leaving >= 0) {
      O.leaving += dt; LowerLab.step(O.lx, O.lz, 2.2, dt);
      if (O.leaving > SIGHT.leave) { Game.pulseLightsNear(M.pos[0], 3, M.pos[2], -1); this.end(true); }
    }
    if (O.leaving < 0) { M.yaw += wrapAngle(Math.atan2(-(b[0] - M.pos[0]), -(b[2] - M.pos[2])) - M.yaw) * Math.min(1, dt * 1.5); M.lookAt = Player.cam.eye; }
    if (this.on) { this.on.px = M.pos[0]; this.on.pz = M.pos[2]; }
  }
};
