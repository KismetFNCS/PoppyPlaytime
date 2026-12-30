// =====================================================================================
// BUDDY: Mr. Morsel's own mind. He is not glued to your heel. He walks with you for a while, then goes off on
// his own for a while, and back again:
//   - ROAMS: off round the place you are in, from one thing that takes his fancy to the next - a lever, a TV, a locker,
//     a sack hung in the roof, something shiny - and has a good look, a sniff or a poke at each. What he finds he
//     points out to you, with a wave and now and then a word. Walk off and he comes running after you
//   - LEADS: goes ahead to whatever you need next (an unpowered panel, the fuse you are hunting) at a pace you can
//     keep up with, stopping to wave you on when you lag
//   - FETCHES: stuck on an empty fuse box for a minute? he goes and finds the fuse and hands it to you
//   - OPENS: a locked door he can get through (the records office mail slot) - he squeezes in and unlocks it
// Anything dangerous (a chase, a threat, a boss, the Epxirtype seeing you) and he drops it and sticks close.
// =====================================================================================
// He does most of this quietly: a wave says "this way". When he does speak it is once for each thing (all barks: none
// of them ever wait behind another line).
const BUDDY_SPOKEN = { posie: 1, lift: 1, pull: 1 };
const BUDDY_LINES = {
  // (what he says over something he has found: once each a level)
  pickup: ['Psst. Bud. Over here. Something good.', 'Ooh, that\'s shiny. You want that? I\'d want that.'],
  tape: ['A tape! I love a tape. Put it on, put it on!', 'There\'s a tape over here, bud.'],
  critter: ['I smell stuffing. Up there, look. Somebody small.'],
  lever: ['Lever! I\'d pull it myself, but... arms.'],
  screen: ['Don\'t mind me. Just seeing what\'s on.'],
  behind: ['Wait for me! Little legs!'],
  posie: ['That\'s Posie\'s voice. The dark corner by the gate... I don\'t like that corner.'],
  lift: ['Lift\'s waiting! No rush. ...Some rush.'],
  give: ['Here! Found it under all that junk. You owe me a button.'],
  open: ['(a lot of squeezing) ...Got it! It\'s open!'],
  pull: ['You\'ve been at this a while. Let me get that lever.']
};
const Buddy = {
  t: 0, idleT: 0, sectorT: 0, lastSector: -1, cool: 25, stuckT: 0, waitT: 0, item: null, door: null,
  target: V3.create(), lastPos: V3.create(), tmp: V3.create(), tmp2: V3.create(),
  spot: null, stops: 0, been: [], look: 0, told: {}, runT: 0,
  owns(m) { return m === 'LEAD' || m === 'ROAM' || m === 'FETCH' || m === 'OPEN' || m === 'STAFF' || m === 'LEVER'; },
  helped: {}, said: {},
  reset() { this.idleT = 0; this.sectorT = 0; this.cool = 14; this.runT = 0; this.spot = null; this.been.length = 0; this.told = {}; this.item = null; this.door = null; this.lastSector = -1; this.helped = {}; this.said = {}; this.foe = null; this.lever = null; },
  calm() {
    return Game.isGameplay() && state === STATE.GAMEPLAY_ACTIVE && !Game.cutsceneActive() && !Game.talkLock && !Game.chaseActive && Game.threat < 0.25 && !Boss.active && !Player.hidden &&
      !(Monster.active && Monster.seesPlayer);
  },
  // true when it moved him this frame (otherwise he just follows you)
  update(dt, P) {
    const b = Player.body.pos, moving = Math.hypot(Player.body.vel[0], Player.body.vel[2]) > 0.6;
    this.idleT = moving ? 0 : this.idleT + dt;
    if (Streaming.current !== this.lastSector) { this.lastSector = Streaming.current; this.sectorT = 0; this.told = {}; this.been.length = 0; }
    this.sectorT += dt; this.cool -= dt;
    const dp = Math.hypot(b[0] - P.pos[0], b[2] - P.pos[2]);
    // (running somewhere: he comes along rather than wandering off)
    this.runT = Math.hypot(Player.body.vel[0], Player.body.vel[2]) > 4.6 ? this.runT + dt : Math.max(0, this.runT - dt * 2);
    P.riding = false;
    // a fight he can take on with his staff (not the Prototype - that is far too big for him)
    const brawl = Game.isGameplay() && !Game.chaseActive && !Boss.active && !Player.hidden;
    if (P.mode === 'STAFF') { if (!brawl) { this.end(P, true); return false; } return this.act(dt, P, dp); }
    if (P.mode === 'FOLLOW' && brawl && this.cool <= 0) { const f = this.findFoe(P); if (f) { this.start(P, 'STAFF', f.pos, 'staff', f); return this.act(dt, P, dp); } }
    if (!this.calm() || dp > 24 || Math.abs(b[1] - P.pos[1]) > 3.5 || P.hidden && P.mode !== 'OPEN') { if (this.owns(P.mode)) this.end(P, true); return false; }
    if (P.mode === 'FOLLOW') this.decide(P, dp);
    if (!this.owns(P.mode)) return false;
    return this.act(dt, P, dp);
  },
  // is there a way there, and not too long a one?
  reachable(P, to, max) {
    V3.set(this.tmp, to[0], P.pos[1], to[2]);
    if (Walker.clear(P.pos, this.tmp, 0.24)) return true;
    const L = Walker.route(P, to[0], to[2]); return L > 0 && L < (max || 26);
  },
  start(P, mode, pos, lines, extra) {
    P.mode = mode; V3.set(this.target, pos[0], P.pos[1], pos[2]); Walker.forget(P); this.t = 0; this.stuckT = 0; this.waitT = 0; V3.copy(this.lastPos, P.pos);
    this.look = 0; if (mode === 'FETCH') this.item = extra; if (mode === 'OPEN') this.door = extra; if (mode === 'STAFF') this.foe = extra; if (mode === 'LEVER') this.lever = extra;
    if (mode === 'STAFF') P.swingT = 0;
    // (only the moments that mean something are spoken, each once a run)
    const L = BUDDY_LINES[lines]; if (L && BUDDY_SPOKEN[lines] && !this.said[lines]) { if (Dialogue.say('THIMBLE', L[(gameRng() * L.length) | 0], DLG_BARK)) this.said[lines] = true; }
    P.wave = mode === 'LEAD' ? 1 : P.wave;
  },
  end(P, quiet) {
    if (this.item && this.item.carried) { this.item.carried = false; V3.set(this.item.pos, P.pos[0], this.item.pos[1], P.pos[2]); }
    P.mode = 'FOLLOW'; P.hidden = false; this.item = null; this.door = null; this.foe = null; this.lever = null; this.spot = null; Walker.forget(P); this.cool = quiet ? 7 + gameRng() * 5 : 10 + gameRng() * 12; this.idleT = 0;
  },
  // what you need next, on the ground in this area
  goal() {
    const sec = Streaming.current;
    if (Gear.fuseHunt) { const f = Gear.pickups.find(p => p.kind === 'key' && p.key === Gear.fuseHunt && !p.taken && p.sector === sec); if (f) return f.pos; }
    for (const r of Level.receptacles) {
      if (r.sector !== sec || r.powered) continue;
      if (r.needKey && !Gear.hasKey(r.needKey)) continue;
      return V3.set(this.tmp2, r.pos[0] + r.n[0] * 1.3, 0, r.pos[2] + r.n[2] * 1.3);
    }
    return null;
  },
  decide(P, dp) {
    if (this.cool > 0 || Dialogue.busy() || this.runT > 1.2) return;
    const b = Player.body.pos, sec = Streaming.current;
    // LEVER: you have been stuck in here a long time; he goes and pulls a lever you have not managed yet
    if (this.sectorT > 150 && this.idleT > 6 && !this.helped[sec]) {
      const lv = Level.levers.find(l => l.sector === sec && !l.pulled && !l.pair && l.action !== 'LOOM_BREAKER' && this.reachable(P, l.pos));
      if (lv) { this.helped[sec] = true; this.start(P, 'LEVER', [lv.pos[0] + lv.n[0] * 0.8, 0, lv.pos[2] + lv.n[2] * 0.8], 'pull', lv); return; }
    }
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
    // LEAD: there is something you need in here; every so often he goes on ahead to it (sooner if you are standing about)
    const g = this.goal();
    if (g && Game.time > (this.leadAt || 0) && Math.hypot(g[0] - b[0], g[2] - b[2]) > 4.5 && Math.abs(g[1] - P.pos[1]) < 1.6 && gameRng() < (this.idleT > 5 || this.sectorT > 80 ? 0.6 : 0.25) && this.reachable(P, g, 40)) { this.start(P, 'LEAD', g, 'lead'); return; }
    // ROAM: off for a look round
    if (dp < 9 && this.pick(P)) { this.stops = 2 + (gameRng() * 3 | 0); return; }
    this.cool = 4;
  },
  // ---------------------------------------------------------------- off on his own
  // everything in this place that might take his fancy: [what, x, y, z, which way he looks at it from (nx, nz), how much]
  interests(sec, P) {
    const o = [], add = (k, p, nx, nz, w, off, id) => o.push({ k, id: id || k + (p[0] | 0) + ',' + (p[2] | 0), look: p, x: p[0] + (nx || 0) * off, z: p[2] + (nz || 0) * off, w });
    for (const p of Gear.pickups) if (!p.taken && !p.carried && p.sector === sec && !p.hide && p.kind !== 'key' && !(p.lockIf && Gear.locked(p))) add('pickup', p.pos, 0, 0, 3, 0);
    for (const s of Plush.sacks) if (s.sector === sec && s.st < 1) add('critter', s.p.pos, 0, 0, 2.5, 0);
    for (const t of Level.tapes) if (t.sector === sec && !t.collected) add('tape', t.pos, 0, 0, 2.5, 0);
    for (const l of Level.levers) if (l.sector === sec && !l.pulled) add('lever', l.pos, l.n[0], l.n[2], 1.6, 0.95);
    for (const r of Level.receptacles) if (r.sector === sec && !r.powered) add('panel', r.pos, r.n[0], r.n[2], 1.2, 1.1);
    for (const t of Level.screens) if (t.sector === sec) add('screen', [t.x, t.y, t.z], -Math.sin(t.yaw), -Math.cos(t.yaw), 1.4, 1.5);
    for (const l of Level.lockers) if (l.sector === sec) add('locker', l.pos, -Math.sin(l.yaw || 0), -Math.cos(l.yaw || 0), 0.7, 1.0);
    for (const k of Level.breakables) if (k.sector === sec && !k.broken) { const dx = P.pos[0] - k.c[0], dz = P.pos[2] - k.c[2], n = k.h[0] < k.h[2] ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dz) || 1]; add(k.kind === 'gel' ? 'gel' : 'board', [k.c[0], k.c[1] - k.h[1], k.c[2]], n[0], n[1], 0.8, Math.min(k.h[0], k.h[2]) + 0.9); }
    return o;
  },
  // the next thing to go and look at (or just somewhere to stroll to); false if there is nowhere
  pick(P) {
    const b = Player.body.pos, sec = Streaming.current, L = [];
    for (const q of this.interests(sec, P)) {
      const dy = q.look[1] - P.pos[1], d = Math.hypot(q.x - b[0], q.z - b[2]);
      if (d > 17 || dy < -1.2 || dy > 3.2 || this.been.indexOf(q.id) >= 0 || Math.hypot(q.x - P.pos[0], q.z - P.pos[2]) < 1.2) continue;
      q.s = q.w * (0.4 + gameRng()) / (1 + d * 0.05); L.push(q);
    }
    L.sort((x, y) => y.s - x.s);
    for (let k = 0; k < Math.min(4, L.length); k++) {
      const q = L[k];
      if (!this.reachable(P, [q.x, 0, q.z])) continue;
      return this.off(P, q);
    }
    // nothing to look at: a stroll. Somewhere open a few metres off, ahead of you more often than behind
    for (let k = 0; k < 7; k++) {
      const a = (gameRng() < 0.6 ? Math.atan2(-Math.cos(Player.yaw), -Math.sin(Player.yaw)) + (gameRng() - 0.5) * 2 : gameRng() * Math.PI * 2), r = 4 + gameRng() * 7;
      V3.set(this.tmp2, b[0] + Math.cos(a) * r, P.pos[1], b[2] + Math.sin(a) * r);
      if (Level.sectorAt(this.tmp2[0], this.tmp2[2]) === sec && !Physics.pointInSolid(this.tmp2[0], this.tmp2[1] + 0.8, this.tmp2[2], LAYER.SOLID) && this.reachable(P, this.tmp2, 18)) return this.off(P, { k: 'stroll', id: '', x: this.tmp2[0], z: this.tmp2[2], look: null });
    }
    return false;
  },
  off(P, q) {
    this.start(P, 'ROAM', [q.x, 0, q.z], ''); this.spot = q; this.look = 0;
    if (q.id) { this.been.push(q.id); if (this.been.length > 14) this.been.shift(); }
    return true;
  },
  // what he does with each kind of thing once he is there (his acts are in Cast.ACTS)
  FANCY: { pickup: ['point', 'point', 'curious'], critter: ['sniff', 'lookout', 'point'], tape: ['curious', 'jig'], lever: ['curious', 'box', 'flex'], panel: ['sniff', 'shrug'], screen: ['curious', 'jig', 'belly', 'hips'], locker: ['sniff', 'curious', 'growl'], gel: ['sniff', 'sneeze', 'shake'], board: ['sniff', 'box', 'pounce'], stroll: ['lookout', 'stretch', 'wash', 'dust', 'pounce', 'sniff', 'jig'] },
  roam(dt, P, dp) {
    const q = this.spot, b = Player.body.pos;
    if (!q) { this.end(P); return false; }
    // you have gone on: after you, at a run
    if (dp > 13 || this.runT > 1.6 && dp > 6) {
      this.end(P); if (dp > 9 && !this.told.behind && gameRng() < 0.5 && Dialogue.chat([['THIMBLE', BUDDY_LINES.behind[0]]])) this.told.behind = true;
      return false;
    }
    if (!this.waitT) {
      if (this.walk(dt, P, dp > 8 ? 3.6 : 2.3, q.look && (q.k === 'pickup' || q.k === 'tape' || q.k === 'critter') ? 1.0 : 0.4)) { if (this.t > 22) this.end(P); return true; }
      if (P.mode !== 'ROAM') return false;
      this.waitT = 0.001; const F = this.FANCY[q.k] || this.FANCY.stroll; this.look = 0;
      const a = F[(gameRng() * F.length) | 0]; Cast.act(P, a); P.nextAct = 9;
    }
    // at it: facing it, one thing and then another; what he has found for you he shows you
    this.waitT += dt; Walker.stand(P, dt); P.walk = damp(P.walk, 0, 8, dt); P.speed = 0;
    if (q.look) { P.yaw += wrapAngle(Math.atan2(-(q.look[0] - P.pos[0]), -(q.look[2] - P.pos[2])) - P.yaw) * Math.min(1, dt * 5); P.headYaw = damp(P.headYaw, 0, 5, dt); }
    else P.headYaw = Math.sin(this.waitT * 1.3) * 0.8;
    const L = BUDDY_LINES[q.k];
    if (!this.look && this.waitT > 0.9) {
      this.look = 1;
      if (L && q.k !== 'behind' && !this.told[q.k] && dp < 12 && Dialogue.chat([['THIMBLE', L[(gameRng() * L.length) | 0]]])) { this.told[q.k] = true; P.wave = 1; }
    }
    const show = q.k === 'pickup' || q.k === 'tape' || q.k === 'critter';
    if (show && this.waitT > 3 && this.look < 2) { this.look = 2; P.wave = 1; }
    if (this.look === 1 && this.waitT > 3.4) { this.look = 2; const F = this.FANCY[q.k] || this.FANCY.stroll; Cast.act(P, F[(gameRng() * F.length) | 0]); }
    if (this.waitT > (show ? 7 : 4.2)) {
      if (--this.stops > 0 && dp < 10 && this.runT < 0.5) { const n = this.stops; this.waitT = 0; if (this.pick(P)) { this.stops = n; return true; } }
      this.end(P);
    }
    return true;
  },
  // something small near you he can whack with his staff (nothing that small hunts you in this chapter yet)
  findFoe(P) { return null; },
  // walk toward the target; false once there (or if there turns out to be no way)
  walk(dt, P, speed, near) {
    const r = Walker.go(P, this.target[0], this.target[1], this.target[2], speed, dt, near || 0.45), v = P.wk.v;
    P.speed = r > 0 ? v : 0; P.walk = damp(P.walk, r > 0 ? clamp(v / 4, 0, 1) : 0, 8, dt);
    if (r < 0) { this.end(P, true); return true; }
    return r > 0;
  },
  faceYou(dt, P) { const b = Player.body.pos; P.yaw = P.yaw + wrapAngle(Math.atan2(-(b[0] - P.pos[0]), -(b[2] - P.pos[2])) - P.yaw) * Math.min(1, dt * 4); },
  act(dt, P, dp) {
    this.t += dt;
    CharPhys.shove(P, P.pos, 0.32, dt);
    const b = Player.body.pos;
    if (P.mode === 'LEAD') {
      // on ahead, but never out of reach: he stops, turns and waves you on until you have caught up
      if (dp > 8.5) this.waitT = Math.max(this.waitT, 0.01); else if (dp < 4.5) this.waitT = 0;
      if (this.waitT > 0) {
        this.waitT += dt; Walker.stand(P, dt); P.speed = 0; P.walk = damp(P.walk, 0, 8, dt); this.faceYou(dt, P);
        if (this.waitT % 3 < dt) P.wave = 1;
        if (this.waitT > 10 || dp > 20) { this.leadAt = Game.time + 80; this.end(P); return false; }   // (you have other plans)
      } else if (!this.walk(dt, P, clamp(Math.hypot(Player.body.vel[0], Player.body.vel[2]) + 0.5, 2.8, 4.6)) && P.mode === 'LEAD') {
        this.faceYou(dt, P); this.look += dt; if (this.look % 3.5 < dt) P.wave = 1;
        if (this.look > 14) { this.leadAt = Game.time + 60; this.end(P); return true; }
      }
      if (Math.hypot(b[0] - this.target[0], b[2] - this.target[2]) < 2.6 || this.t > 45) this.end(P);
      return true;
    }
    if (P.mode === 'ROAM') return this.roam(dt, P, dp);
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
          if (!this.said.give) { const L = BUDDY_LINES.give; if (Dialogue.say('THIMBLE', L[(gameRng() * L.length) | 0], DLG_BARK)) this.said.give = true; } P.wave = 1;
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
          F.c.dead = true;
          Particles.burst(this.tmp, 24, 'debris'); sfx('shatter', this.tmp); sfx('thump', this.tmp); Player.addTrauma(0.08);
          this.swung = false; this.end(P); this.cool = 6;
        }
      }
      if (this.t > 12) { this.swung = false; this.end(P, true); }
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
          Dialogue.say('THIMBLE', BUDDY_LINES.open[0], DLG_BARK); P.wave = 1;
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
