// =====================================================================================
// BUDDY: Mr. Morsel's own mind. He is not glued to your heel: while things are calm he
//   - LEADS: walks ahead to whatever you need next (an unpowered panel, the fuse you are hunting, the lift once
//     it has power, the dark corner Posie is calling from) and waits there, waving you over
//   - EXPLORES: when you stop for a while he wanders off a few metres and pokes at things, looking about
//   - FETCHES: stuck on an empty fuse box for a minute? he goes and finds the fuse and hands it to you
//   - OPENS: a locked door he can get through (the records office mail slot) - he squeezes in and unlocks it
// Anything dangerous (a chase, a threat, a boss, the Epxirtype seeing you) and he drops it and sticks close.
// =====================================================================================
// (all of these are barks - a reaction to what he is doing right now - except the wall and explore mutters,
// which are idle chatter: none of them ever wait in line behind somebody else's line)
const BUDDY_LINES = {
  lead: ['This way, Bud!', 'Here. I think this is the one we need.', 'Follow me! I know where we\'re going. Mostly.', 'Over here! Look, look—'],
  posie: ['That\'s Posie\'s voice. The dark corner by the gate. ...I don\'t like that corner.'],
  lift: ['Lift\'s waiting! No rush. ...Some rush.'],
  explore: [
    'Somebody left their lunch in here. A long time ago. It\'s... moving a little.',
    'Ooh, a button. I won\'t press it. ...I really want to press it.',
    'All this dust. I could knit a whole new me out of it.',
    'This crate says MORSELS on it. Not me. Different thing. I checked. Twice.',
    'I remember this corner. Somebody cried here. ...Probably me.',
    'Just rust and an old glove over here. Not one of ours. ...I hope.'
  ],
  fetch: ['Hang on, I think I saw it! Wait here!', 'Stay put! I\'m small, I can get in there!'],
  give: ['Here! Found it under all that junk. You owe me a button.', 'Got it! It was right where nobody ever looks.'],
  open: ['Locked? Not for long. I fit through the mail slot!', 'Hold on... (a lot of squeezing) ...got it! It\'s open!'],
  staff: ['HEY! Get away from my friend!', 'Oh, you want some of THIS?', 'Not on my watch, you porcelain pest!'],
  staffHit: ['HOME RUN!', 'And STAY down!', 'Ha! Still got it.', 'That\'s for my button eye!'],
  vent: ['I\'ll take the vents. I\'m faster in the walls. See you up ahead!', 'Shortcut! Don\'t wait up.', 'Into the walls I go! Keep walking.'],
  wall: ['(from somewhere inside the wall) It\'s really dusty in he— (a sneeze)', '(muffled, through the wall) I can hear you walking! Keep going!', '(inside the vent) Something just ran past me. A rat. Probably a rat...', '(from the ducts above) I can see you through the grate! Hi!'],
  pop: ['Ta-da! Told you I\'d find a shortcut.', '(climbing out of a vent) Phew. Did you miss me?', 'Made it! Only got stuck twice.'],
  ride: ['Wait for me— ...made it! Don\'t look down.', 'Room for one more! Scoot over.'],
  lever: ['You\'ve been at this a while. Let me get that lever.', 'I\'ll pull this one. You look like you need a break.']
};
const Buddy = {
  t: 0, idleT: 0, sectorT: 0, lastSector: -1, cool: 25, stuckT: 0, waitT: 0, item: null, door: null,
  target: V3.create(), lastPos: V3.create(), tmp: V3.create(), tmp2: V3.create(),
  owns(m) { return m === 'LEAD' || m === 'EXPLORE' || m === 'FETCH' || m === 'OPEN' || m === 'STAFF' || m === 'VENT' || m === 'LEVER'; },
  ventCool: 80, wallT: 0, helped: {},
  reset() { this.idleT = 0; this.sectorT = 0; this.cool = 25; this.item = null; this.door = null; this.lastSector = -1; this.ventCool = 80; this.helped = {}; this.foe = null; this.lever = null; },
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
    this.ventCool -= dt;
    // riding a cable car with you: he hops in too and rides along
    const car = typeof CableCar !== 'undefined' && CableCar.cars && CableCar.cars.find(c => c.moving && CableCar.inside(c));
    if (car) {
      if (this.owns(P.mode)) this.end(P, true);
      if (!P.riding) { P.riding = true; Dialogue.say('THIMBLE', BUDDY_LINES.ride[(gameRng() * BUDDY_LINES.ride.length) | 0], DLG_BARK); }
      V3.set(P.pos, car.pos[0] + 0.45, car.pos[1], car.pos[2] + 0.4); P.hidden = false; P.walk = damp(P.walk, 0, 8, dt);
      return true;
    }
    P.riding = false;
    // a fight he can take on with his staff (not the Prototype - that is far too big for him)
    const brawl = Game.isGameplay() && !Game.chaseActive && !Boss.active && !Player.hidden;
    if (P.mode === 'STAFF') { if (!brawl) { this.end(P, true); return false; } return this.act(dt, P, dp); }
    if (P.mode === 'FOLLOW' && brawl && this.cool <= 0) { const f = this.findFoe(P); if (f) { this.start(P, 'STAFF', f.pos, 'staff', f); return this.act(dt, P, dp); } }
    if (P.mode === 'VENT') { if (!Game.isGameplay()) { P.hidden = false; this.end(P, true); return false; } return this.act(dt, P, dp); }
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
    if (mode === 'FETCH') this.item = extra; if (mode === 'OPEN') this.door = extra; if (mode === 'STAFF') this.foe = extra; if (mode === 'LEVER') this.lever = extra;
    if (mode === 'STAFF') P.swingT = 0; if (mode === 'VENT') { this.wallT = 6; this.ventDur = 18 + gameRng() * 12; }
    const L = BUDDY_LINES[lines]; if (L && (mode !== 'EXPLORE' || gameRng() < 0.35)) Dialogue.say('THIMBLE', L[(gameRng() * L.length) | 0], mode === 'EXPLORE' ? DLG_AMBIENT : DLG_BARK);
    P.wave = mode === 'LEAD' ? 1 : P.wave;
  },
  end(P, quiet) {
    if (this.item && this.item.carried) { this.item.carried = false; V3.set(this.item.pos, P.pos[0], this.item.pos[1], P.pos[2]); }
    P.mode = 'FOLLOW'; P.hidden = false; this.item = null; this.door = null; this.foe = null; this.lever = null; this.cool = quiet ? 12 : 22 + gameRng() * 18; this.idleT = 0;
  },
  // what you need next, on the ground in this area
  goal() {
    const sec = Streaming.current;
    if (Gear.fuseHunt) { const f = Gear.pickups.find(p => p.kind === 'key' && p.key === Gear.fuseHunt && !p.taken && p.sector === sec); if (f) return f.pos; }
    if (Game.stage === 5 && typeof DeepWorks !== 'undefined') {
      if (DeepWorks.liftLive) return V3.set(this.tmp2, 0, 0, -145.4);
      if (!DeepWorks.met && !Rescue.scene) return V3.set(this.tmp2, 6.4, 0, -166.2);   // toward the dark corner where she is calling from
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
    // LEVER: you have been stuck in here a long time; he goes and pulls a lever you have not managed yet
    if (this.sectorT > 150 && this.idleT > 6 && !this.helped[sec]) {
      const lv = Level.levers.find(l => l.sector === sec && !l.pulled && !l.pair && l.action !== 'LOOM_BREAKER' && this.reachable(P, l.pos));
      if (lv) { this.helped[sec] = true; this.start(P, 'LEVER', [lv.pos[0] + lv.n[0] * 0.8, 0, lv.pos[2] + lv.n[2] * 0.8], 'lever', lv); return; }
    }
    // VENT: now and then, while you are on the move, he takes a shortcut through the walls and pops out ahead
    if (this.ventCool <= 0 && this.idleT < 1 && dp < 6) { this.ventCool = 70 + gameRng() * 50; this.start(P, 'VENT', P.pos, 'vent'); return; }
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
        this.start(P, 'LEAD', g, Game.stage === 5 && DeepWorks.liftLive ? 'lift' : Game.stage === 5 && !DeepWorks.met ? 'posie' : 'lead');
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
  // something small near you he can whack with his staff: an Act II cherub, a rafter doll that has come down,
  // a scrapling - close to you, and not too far from him
  findFoe(P) {
    const b = Player.body.pos, near = (q, r) => Math.hypot(q[0] - b[0], q[2] - b[2]) < r && Math.hypot(q[0] - P.pos[0], q[2] - P.pos[2]) < 11;
    for (const c of Enemies.cherubs) if (!c.dead && c.state !== 'GONE' && c.sector !== 19 && Streaming.visible[c.sector] && c.pos[1] < 2.2 && near(c.pos, 7)) return { kind: 'cherub', c, pos: c.pos };
    if (typeof Act3 !== 'undefined') {
      for (const c of Act3.cherubs || []) if (!c.dead && c.pos[1] < 2.2 && near(c.pos, 7)) return { kind: 'a3cherub', c, pos: c.pos };
      for (const c of Act3.scraps || []) if (!c.dead && near(c.pos, 6)) return { kind: 'scrap', c, pos: c.pos };
    }
    return null;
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
          const L = BUDDY_LINES.give; Dialogue.say('THIMBLE', L[(gameRng() * L.length) | 0], DLG_BARK); P.wave = 1;
          this.end(P);
        }
      }
      if (this.t > 40) this.end(P, true);
      return true;
    }
    if (P.mode === 'STAFF') {
      // staff off his back and swinging like a bat: run at it, wind up, whack
      const F = this.foe;
      if (!F || F.c.dead || F.c.state === 'GONE') { this.end(P, true); return false; }
      V3.set(this.target, F.pos[0], 0, F.pos[2]);
      P.swingT = Math.max(0, (P.swingT || 0) - dt);
      if (Math.hypot(F.pos[0] - P.pos[0], F.pos[2] - P.pos[2]) > 1.3) this.walk(dt, P, 4.4);
      else {
        this.faceYou(dt, P); P.yaw = Math.atan2(-(F.pos[0] - P.pos[0]), -(F.pos[2] - P.pos[2]));
        if (P.swingT <= 0 && !this.swung) { P.swingT = 0.5; this.swung = true; sfx('handSwap', P.pos); }
        if (this.swung && P.swingT < 0.22) {
          V3.set(this.tmp, F.pos[0], Math.max(0.6, F.pos[1]), F.pos[2]);
          if (F.kind === 'a3cherub') Act3.breakCherub(F.c); else F.c.dead = true;
          Particles.burst(this.tmp, 24, 'debris'); sfx('shatter', this.tmp); sfx('thump', this.tmp); Player.addTrauma(0.08);
          Dialogue.say('THIMBLE', BUDDY_LINES.staffHit[(gameRng() * BUDDY_LINES.staffHit.length) | 0], DLG_BARK);
          this.swung = false; this.end(P); this.cool = 6;
        }
      }
      if (this.t > 12) { this.swung = false; this.end(P, true); }
      return true;
    }
    if (P.mode === 'VENT') {
      // a few steps to the wall, then gone into it; his voice comes out of the walls now and then; later he
      // climbs out of a vent somewhere up ahead of you
      if (this.t < 1.6) { V3.set(this.target, P.pos[0] + Math.sin(P.yaw) * -1, 0, P.pos[2] + Math.cos(P.yaw) * -1); this.walk(dt, P, 2.4); return true; }
      if (!P.hidden) { P.hidden = true; sfx('ventClick', P.pos); }
      this.wallT -= dt;
      if (this.wallT <= 0) { this.wallT = 20 + gameRng() * 12; Dialogue.say('THIMBLE', BUDDY_LINES.wall[(gameRng() * BUDDY_LINES.wall.length) | 0], DLG_AMBIENT); }
      if (this.t > this.ventDur && Game.threat < 0.4) {
        // out of a vent ahead of you: along your facing, just short of the wall (or 7 m out)
        const e = Player.eyePos, f = Renderer.camFwd;
        V3.set(this.tmp, e[0], 0.6, e[2]); V3.set(this.tmp2, f[0], 0, f[2]); V3.normalize(this.tmp2, this.tmp2);
        let d = 7; if (Physics.raycast(this.tmp, this.tmp2, 9, LAYER.SOLID, _bud.hit)) d = Math.max(1.5, _bud.hit.t - 0.8);
        const x = b[0] + this.tmp2[0] * d, z = b[2] + this.tmp2[2] * d;
        if (Level.sectorAt(x, z) === Streaming.current) V3.set(P.pos, x, 0, z); else V3.copy(P.pos, Companion.trailPoint(3, this.tmp));
        P.hidden = false; P.yaw = Math.atan2(-(b[0] - P.pos[0]), -(b[2] - P.pos[2]));
        V3.set(this.tmp, P.pos[0], 0.7, P.pos[2]); sfx('ventBurst', this.tmp); Particles.burst(this.tmp, 12, 'debris');
        Dialogue.say('THIMBLE', BUDDY_LINES.pop[(gameRng() * BUDDY_LINES.pop.length) | 0], DLG_BARK); P.wave = 1;
        this.end(P);
      }
      return true;
    }
    if (P.mode === 'LEVER') {
      const lv = this.lever;
      if (!lv || lv.pulled) { this.end(P, true); return false; }
      if (!this.walk(dt, P, 3.4)) {
        this.waitT += dt; P.yaw = Math.atan2(-(lv.pos[0] - P.pos[0]), -(lv.pos[2] - P.pos[2])); P.wave = 1;
        if (this.waitT > 1.2) { lv.pulled = true; lv.wrench = 1; lv.angle = LEVER_DOWN; sfx('lever', lv.pos); Game.action(lv.action); this.end(P); }
      }
      if (this.t > 25) this.end(P, true);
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
          Dialogue.say('THIMBLE', BUDDY_LINES.open[1], DLG_BARK); P.wave = 1;
          this.end(P);
        }
      }
      if (this.t > 30) this.end(P, true);
      return true;
    }
    return false;
  }
};
const _bud = { hit: { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null } };
