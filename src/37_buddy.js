// =====================================================================================
// BUDDY: Mr. Morsel's own mind. He is not glued to your heel: while things are calm he
//   - LEADS: walks ahead to whatever you need next (an unpowered panel, the fuse you are hunting, the lift once
//     it has power, the stairs up to where Posie is calling from) and waits there, waving you over
//   - EXPLORES: when you stop for a while he wanders off a few metres and pokes at things, looking about
//   - FETCHES: stuck on an empty fuse box for a minute? he goes and finds the fuse and hands it to you
//   - OPENS: a locked door he can get through (the records office mail slot) - he squeezes in and unlocks it
// Anything dangerous (a chase, a threat, a boss, the Epxirtype seeing you) and he drops it and sticks close.
// =====================================================================================
const BUDDY_LINES = {
  lead: ['This way, bud! Over here!', 'Here - I think this is the one we need.', 'Follow me! I know where we\'re going. Mostly.', 'Over here! Look, look!'],
  stairs: ['The stairs, bud! Posie\'s voice is coming from up high.'],
  lift: ['The lift\'s waiting! Whenever you\'re ready. No rush. ...Some rush.'],
  explore: [
    'Huh. Somebody left their lunch in here. In nineteen ninety-something.',
    'Ooh, a button. I won\'t press it. ...I really want to press it.',
    'Look at all this dust. I could knit a whole new me out of it.',
    'This crate says "MORSELS" on it. Not me. Different thing. I checked.',
    'I remember this corner. Somebody cried here. ...Probably me.',
    'Nothing over here but rust and an old glove. Not one of ours.'
  ],
  fetch: ['Hang on, bud - I think I saw it! Wait here!', 'Stay put! I\'m small, I can get in there!'],
  give: ['Here you go! Found it under all that junk. You owe me a button.', 'Got it! It was right where nobody ever looks. Which is everywhere, down here.'],
  open: ['Locked? Not for long. I fit through the mail slot!', 'Hold on... (a lot of squeezing) ...got it! It\'s open!']
};
const Buddy = {
  t: 0, idleT: 0, sectorT: 0, lastSector: -1, cool: 25, stuckT: 0, waitT: 0, item: null, door: null,
  target: V3.create(), lastPos: V3.create(), tmp: V3.create(), tmp2: V3.create(),
  owns(m) { return m === 'LEAD' || m === 'EXPLORE' || m === 'FETCH' || m === 'OPEN'; },
  reset() { this.idleT = 0; this.sectorT = 0; this.cool = 25; this.item = null; this.door = null; this.lastSector = -1; },
  calm() {
    return Game.isGameplay() && state === STATE.GAMEPLAY_ACTIVE && !Game.chaseActive && Game.threat < 0.25 && !Boss.active && !Player.hidden &&
      !(Monster.active && Monster.seesPlayer) && !(typeof DeepWorks !== 'undefined' && DeepWorks.broadcastLocked());
  },
  // true when it moved him this frame (otherwise he just follows you)
  update(dt, P) {
    const b = Player.body.pos, moving = Math.hypot(Player.body.vel[0], Player.body.vel[2]) > 0.6;
    this.idleT = moving ? 0 : this.idleT + dt;
    if (Streaming.current !== this.lastSector) { this.lastSector = Streaming.current; this.sectorT = 0; }
    this.sectorT += dt; this.cool -= dt;
    const dp = Math.hypot(b[0] - P.pos[0], b[2] - P.pos[2]);
    if (!this.calm() || dp > 20 || P.hidden && P.mode !== 'OPEN') { if (this.owns(P.mode)) this.end(P, true); return false; }
    if (P.mode === 'FOLLOW') this.decide(P, dp);
    if (!this.owns(P.mode)) return false;
    return this.act(dt, P, dp);
  },
  reachable(P, to) {
    V3.set(this.tmp, P.pos[0], 0.5, P.pos[2]); V3.set(this.tmp2, to[0], 0.5, to[2]);
    return Physics.lineOfSight(this.tmp, this.tmp2, LAYER.SIGHT);
  },
  start(P, mode, pos, lines, extra) {
    P.mode = mode; V3.set(this.target, pos[0], 0, pos[2]); this.t = 0; this.stuckT = 0; this.waitT = 0; V3.copy(this.lastPos, P.pos);
    if (mode === 'FETCH') this.item = extra; if (mode === 'OPEN') this.door = extra;
    const L = BUDDY_LINES[lines]; if (L && (mode !== 'EXPLORE' || gameRng() < 0.35)) Dialogue.say('THIMBLE', L[(gameRng() * L.length) | 0]);
    P.wave = mode === 'LEAD' ? 1 : P.wave;
  },
  end(P, quiet) {
    if (this.item && this.item.carried) { this.item.carried = false; V3.set(this.item.pos, P.pos[0], this.item.pos[1], P.pos[2]); }
    P.mode = 'FOLLOW'; P.hidden = false; this.item = null; this.door = null; this.cool = quiet ? 12 : 22 + gameRng() * 18; this.idleT = 0;
  },
  // what you need next, on the ground in this area
  goal() {
    const sec = Streaming.current;
    if (Gear.fuseHunt) { const f = Gear.pickups.find(p => p.kind === 'key' && p.key === Gear.fuseHunt && !p.taken && p.sector === sec); if (f) return f.pos; }
    if (Game.stage === 5 && typeof DeepWorks !== 'undefined') {
      if (DeepWorks.liftLive) return V3.set(this.tmp2, 0, 0, -145.4);
      if (!DeepWorks.met) return V3.set(this.tmp2, 10.3, 0, -166.6);   // the foot of the catwalk stairs
    }
    for (const r of Level.receptacles) {
      if (r.sector !== sec || r.powered) continue;
      if (r.needKey && !Gear.hasKey(r.needKey)) continue;
      return V3.set(this.tmp2, r.pos[0] + r.n[0] * 1.3, 0, r.pos[2] + r.n[2] * 1.3);
    }
    return null;
  },
  decide(P, dp) {
    if (this.cool > 0 || Dialogue.busy() || Game.stage === 4) return;
    const b = Player.body.pos, sec = Streaming.current;
    // OPEN: hunting the yard fuse, it is behind the locked records office, and you still have no key
    if (Gear.fuseHunt === 'FUSE_Y' && Gear.fuseHuntT > 75 && !Gear.hasKey('OFFICE')) {
      const d = Level.doorById('DY_OFF');
      if (d && d.locked !== false && d.target !== 1) { this.start(P, 'OPEN', [8.4, 0, -143.8], 'open', d); return; }
    }
    // FETCH: stuck on an empty fuse box for a while; he goes and gets it, if he can reach it
    if (Gear.fuseHunt && Gear.fuseHuntT > 60) {
      const f = Gear.pickups.find(p => p.kind === 'key' && p.key === Gear.fuseHunt && !p.taken && !p.carried && p.sector === sec);
      if (f && this.reachable(P, f.pos)) { this.start(P, 'FETCH', f.pos, 'fetch', f); return; }
    }
    // LEAD: you have stood about for a while, or been in here a long time; show the way
    if (this.idleT > 9 || (this.sectorT > 80 && this.idleT > 3)) {
      const g = this.goal();
      if (g && Math.hypot(g[0] - b[0], g[2] - b[2]) > 4 && this.reachable(P, g)) {
        this.start(P, 'LEAD', g, Game.stage === 5 && DeepWorks.liftLive ? 'lift' : Game.stage === 5 && !DeepWorks.met ? 'stairs' : 'lead');
        return;
      }
    }
    // EXPLORE: you have stopped; he wanders over to something nearby and has a look
    if (this.idleT > 4.5 && dp < 5) {
      for (let k = 0; k < 6; k++) {
        const a = gameRng() * Math.PI * 2, r = 2.5 + gameRng() * 2.5;
        V3.set(this.tmp, b[0] + Math.cos(a) * r, 0, b[2] + Math.sin(a) * r);
        if (Level.sectorAt(this.tmp[0], this.tmp[2]) === sec && this.reachable(P, this.tmp)) { this.start(P, 'EXPLORE', this.tmp, 'explore'); return; }
      }
      this.cool = 6;
    }
  },
  // walk toward the target; false once there
  walk(dt, P, speed) {
    const dx = this.target[0] - P.pos[0], dz = this.target[2] - P.pos[2], dist = Math.hypot(dx, dz);
    if (dist < 0.45) { CharPhys.move(P, P.pos, 0, 0, 0.3, dt); P.walk = damp(P.walk, 0, 8, dt); return false; }
    const sp = Math.min(speed, dist * 3);
    CharPhys.move(P, P.pos, dx / dist * sp * dt, dz / dist * sp * dt, 0.3, dt);
    P.yaw = P.yaw + wrapAngle(Math.atan2(-dx, -dz) - P.yaw) * Math.min(1, dt * 8);
    P.walk = damp(P.walk, clamp(sp / 4, 0, 1), 8, dt);
    // stuck on something: give up
    this.stuckT += dt;
    if (this.stuckT > 1.4) { if (V3.dist(P.pos, this.lastPos) < 0.25) { this.end(P, true); return false; } this.stuckT = 0; V3.copy(this.lastPos, P.pos); }
    return true;
  },
  faceYou(dt, P) { const b = Player.body.pos; P.yaw = P.yaw + wrapAngle(Math.atan2(-(b[0] - P.pos[0]), -(b[2] - P.pos[2])) - P.yaw) * Math.min(1, dt * 4); },
  act(dt, P, dp) {
    this.t += dt;
    CharPhys.shove(P, P.pos, 0.32, dt);
    const b = Player.body.pos;
    if (P.mode === 'LEAD') {
      if (!this.walk(dt, P, 3.4)) {
        this.faceYou(dt, P); this.waitT += dt;
        if (this.waitT > 3 && Math.sin(this.waitT * 0.8) > 0.98) P.wave = 1;
      }
      if (Math.hypot(b[0] - this.target[0], b[2] - this.target[2]) < 2.6 || this.t > 30) this.end(P);
      return true;
    }
    if (P.mode === 'EXPLORE') {
      if (!this.walk(dt, P, 2.2)) {
        // a good look round: the head sweeps side to side, a crouch to peer at the floor
        this.waitT += dt; P.headYaw = Math.sin(this.waitT * 1.6) * 1.0;
        if (this.waitT > 5.5) this.end(P);
      }
      if (dp > 7) this.end(P, true);
      return true;
    }
    if (P.mode === 'FETCH') {
      const it = this.item;
      if (!it || it.taken) { this.end(P, true); return false; }
      if (!it.carried) {
        V3.set(this.target, it.pos[0], 0, it.pos[2]);
        if (!this.walk(dt, P, 4.0)) { it.carried = true; sfx('pickup', P.pos); }
      } else {
        // bring it back, carried up in his paws
        V3.set(this.target, b[0], 0, b[2]);
        V3.set(it.pos, P.pos[0], 0.75, P.pos[2]);
        this.walk(dt, P, 4.0);
        if (dp < 1.7) {
          it.carried = false; Gear.take(it);
          const L = BUDDY_LINES.give; Dialogue.say('THIMBLE', L[(gameRng() * L.length) | 0]); P.wave = 1;
          this.end(P);
        }
      }
      if (this.t > 40) this.end(P, true);
      return true;
    }
    if (P.mode === 'OPEN') {
      const d = this.door;
      if (!d) { this.end(P, true); return false; }
      if (!this.walk(dt, P, 3.6)) {
        this.waitT += dt;
        P.hidden = this.waitT > 0.6 && this.waitT < 3.2;   // he squeezes in through the slot...
        if (this.waitT > 0.6 && this.waitT - dt <= 0.6) sfx('ventClick', P.pos);
        if (this.waitT > 3.2) {                           // then unlocks it from inside
          d.locked = false; d.key = null; Doors.setOpen(d.id, true); sfx('doorStart', P.pos);
          Dialogue.say('THIMBLE', BUDDY_LINES.open[1]); P.wave = 1;
          this.end(P);
        }
      }
      if (this.t > 30) this.end(P, true);
      return true;
    }
    return false;
  }
};
