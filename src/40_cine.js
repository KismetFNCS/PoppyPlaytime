// =====================================================================================
// CINE: a scripted camera for in-game cutscenes. A scene sets shots - a hard cut, a fast rush from wherever
// the view is now, or a tracking shot that keeps a moving target framed - and the camera holds the player
// still while it runs. Releasing blends back to the player's own view.
//   Cine.cut(eye, look)            jump straight to a shot
//   Cine.rush(eye, look, time)     fly from the current view to a shot (eased: fast start, soft landing)
//   Cine.track(eye, targetFn)      hold the eye still and keep turning to follow targetFn()
//   Cine.release(time)             blend back to the player's view and hand control back
// Game.applyCamera() mixes this in; Game.cutsceneActive() reports it so HUD prompts and screen turns wait.
// =====================================================================================
const Cine = {
  on: false, w: 0, wTarget: 0, wRate: 4,
  eye: V3.create(), yaw: 0, pitch: 0, roll: 0,
  from: V3.create(), fromYaw: 0, fromPitch: 0,
  to: V3.create(), toYaw: 0, toPitch: 0,
  moveT: 0, moveDur: 0, track: null, shake: 0,
  fov: 0,                       // this shot's lens in degrees across (0: the player's own setting)
  last: { eye: V3.create(), yaw: 0, pitch: 0 },
  tmp: V3.create(),

  aim(eye, look) {
    const dx = look[0] - eye[0], dy = look[1] - eye[1], dz = look[2] - eye[2];
    return [Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz))];
  },
  begin() { this.on = true; this.wTarget = 1; },
  cut(eye, look) {
    this.begin(); this.track = null; this.w = 1; this.fov = 0;
    V3.copy(this.eye, eye); const [y, p] = this.aim(eye, look); this.yaw = y; this.pitch = p; this.roll = 0;
    V3.copy(this.to, eye); this.toYaw = y; this.toPitch = p; this.moveDur = 0;
  },
  rush(eye, look, time) {
    const wasOn = this.on && this.w > 0.99;
    this.begin(); this.track = null;
    // from the current view (the player's if no shot is up yet)
    if (wasOn) { V3.copy(this.from, this.eye); this.fromYaw = this.yaw; this.fromPitch = this.pitch; }
    else { V3.copy(this.from, this.last.eye); this.fromYaw = this.last.yaw; this.fromPitch = this.last.pitch; }
    this.w = 1;
    V3.copy(this.to, eye); const [y, p] = this.aim(eye, look); this.toYaw = y; this.toPitch = p;
    this.moveT = 0; this.moveDur = Math.max(0.05, time);
    V3.copy(this.eye, this.from); this.yaw = this.fromYaw; this.pitch = this.fromPitch;
  },
  follow(eye, targetFn) {
    this.begin(); this.w = 1; this.moveDur = 0;
    V3.copy(this.eye, eye); this.track = targetFn;
    const t = targetFn(); if (t) { const [y, p] = this.aim(eye, t); this.yaw = y; this.pitch = p; }
  },
  release(time) { this.wTarget = 0; this.wRate = 1 / Math.max(0.05, time || 0.6); this.track = null; },
  lens(own) { return this.on && this.fov ? own + (this.fov - own) * this.w * this.w * (3 - 2 * this.w) : own; },
  stop() { this.on = false; this.fov = 0; this.w = 0; this.wTarget = 0; this.track = null; },
  // true while a scene holds the camera (the player can't move or look)
  holding() { return this.on && this.wTarget > 0; },

  update(dt) {
    if (!this.on) return;
    if (this.moveDur > 0 && this.moveT < this.moveDur) {
      this.moveT = Math.min(this.moveDur, this.moveT + dt);
      const k = this.moveT / this.moveDur, e = 1 - Math.pow(1 - k, 3);   // fast out, soft landing
      V3.lerp(this.eye, this.from, this.to, e);
      this.yaw = this.fromYaw + wrapAngle(this.toYaw - this.fromYaw) * e;
      this.pitch = this.fromPitch + (this.toPitch - this.fromPitch) * e;
    }
    if (this.track) {
      const t = this.track();
      if (t) { const [y, p] = this.aim(this.eye, t), k = Math.min(1, dt * 5); this.yaw += wrapAngle(y - this.yaw) * k; this.pitch += (p - this.pitch) * k; }
    }
    this.shake = Math.max(0, this.shake - dt * 2);
    if (this.wTarget > this.w) this.w = Math.min(this.wTarget, this.w + dt * 6);
    else if (this.wTarget < this.w) { this.w = Math.max(this.wTarget, this.w - dt * this.wRate); if (this.w <= 0) this.stop(); }
  },
  // mix the scene camera over the player's: called from Game.applyCamera
  mix(eye, yaw, pitch, roll, out) {
    V3.copy(this.last.eye, eye); this.last.yaw = yaw; this.last.pitch = pitch;
    if (!this.on || this.w <= 0) return false;
    const w = this.w * this.w * (3 - 2 * this.w), s = this.shake;
    V3.lerp(out.eye, eye, this.eye, w);
    if (s > 0) { out.eye[0] += (Math.random() - 0.5) * s * 0.08; out.eye[1] += (Math.random() - 0.5) * s * 0.08; }
    out.yaw = yaw + wrapAngle(this.yaw - yaw) * w;
    out.pitch = pitch + (this.pitch - pitch) * w;
    out.roll = roll * (1 - w) + this.roll * w;
    return true;
  }
};
