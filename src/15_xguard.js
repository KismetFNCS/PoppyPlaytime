// =====================================================================================
// GUARD: nothing that goes wrong in one part of the game may stop the rest of it.
// Every part's update and drawing is run inside its own net: if it throws, the error is written to the console, that
// part sits the frame out, and everything else carries on. If the same part keeps failing, whatever scene it is holding
// you in is let go, so you are never left standing in front of a picture that has stopped. And before each frame the
// numbers you stand on are looked at: one that is no number any more is put back to the last good one.
// =====================================================================================
const Guard = {
  notes: [], fails: {}, good: V3.create(), had: false, last: '',
  PLAYER: { trauma: 0, chaseShake: 0, bobAmp: 0, bobPhase: 0, landDip: 0, landVel: 0, roll: 0, yaw: 0, pitch: 0, crouch: 0, breathPh: 0, breath: 0, winded: 0, eyeUp: 0, vmAir: 0, vmBobX: 0, vmBobY: 0, recoilPitch: 0, recoilRoll: 0, swayX: 0, swayY: 0, lockAmt: 0, acc: 0, health: 100, speedMul: 1, climb: 0 },
  note(name, err) {
    const s = name + ': ' + String(err && err.stack ? err.stack : err); lastError = s;
    const F = this.fails[name] || (this.fails[name] = { n: 0, at: -9, run: 0 }), now = performance.now();
    F.run = now - F.at < 400 ? F.run + 1 : 1; F.at = now; F.n++;
    if (s !== this.last) { this.last = s; console.error('[guard] ' + s); this.notes.push(s.slice(0, 600)); if (this.notes.length > 12) this.notes.shift(); }
    return F.run;
  },
  // the same part, a second and a half on end: let go of whatever it was doing
  release(name, o) {
    try { if (name !== 'Player' && o && o.skip && o.skip.length < 1) o.skip(); } catch (e) { /* (then by hand) */ }
    try { Cine.stop(); Dialogue.clear(true); Lights.blackout = 0; Game.fadeIn = 0; Monster.cine = null; Monster.ruinArms = null; Player.zip = null; Player.lockAmt = 0; } catch (e) { /* (nothing to let go of yet) */ }
  },
  arm(list) {
    for (const [name, o] of list) for (const k of ['update', 'submit', 'tick', 'draw', 'render', 'lampTick']) {
      const f = o && o[k]; if (typeof f !== 'function' || f.guarded) continue;
      const g = function (...a) { try { return f.apply(this, a); } catch (e) { if (Guard.note(name + '.' + k, e) === 90) Guard.release(name, o); } };
      g.guarded = true; o[k] = g;
    }
  },
  // the numbers you stand on
  check() {
    const P = Player, b = P.body, ok = V3.finite;
    if (ok(b.pos)) { if (b.grounded && !P.zip) { V3.copy(this.good, b.pos); this.had = true; } }
    else { this.note('position', new Error('no number: ' + [...b.pos].join(', '))); V3.copy(b.pos, this.had ? this.good : Game.checkpoint.pos); V3.copy(P.prevPos, b.pos); P.zip = null; V3.set(b.vel, 0, 0, 0); }
    if (!ok(b.vel)) V3.set(b.vel, 0, 0, 0);
    if (!ok(P.cam.eye)) { V3.copy(P.cam.eye, b.pos); P.cam.eye[1] += SCALE.eyeHeight; }
    if (!Number.isFinite(P.cam.yaw)) P.cam.yaw = 0; if (!Number.isFinite(P.cam.pitch)) P.cam.pitch = 0; if (!Number.isFinite(P.cam.roll)) P.cam.roll = 0;
    for (const k in this.PLAYER) if (P[k] !== undefined && typeof P[k] === 'number' && !Number.isFinite(P[k])) { this.note('player ' + k, new Error('no number')); P[k] = this.PLAYER[k]; }
    if (typeof Cast !== 'undefined' && Cast.plush && Cast.plush.pos) { const p = Cast.plush; if (!ok(p.pos)) { this.note('friend', new Error('no number')); V3.copy(p.pos, b.pos); p.vy = 0; p.wk = null; } if (!Number.isFinite(p.yaw)) p.yaw = 0; if (!Number.isFinite(p.vy || 0)) p.vy = 0; }
    if (Monster.pos && !ok(Monster.pos)) { this.note('monster', new Error('no number')); V3.copy(Monster.pos, b.pos); Monster.pos[2] += 30; Monster.active = false; }
    if (Cine.eye && !ok(Cine.eye)) { this.note('camera', new Error('no number')); Cine.stop(); V3.copy(Cine.eye, P.cam.eye); Cine.yaw = P.yaw; Cine.pitch = 0; }
    if (!Number.isFinite(Cine.yaw)) Cine.yaw = P.yaw; if (!Number.isFinite(Cine.pitch)) Cine.pitch = 0; if (!Number.isFinite(Cine.roll)) Cine.roll = 0;
  }
};
