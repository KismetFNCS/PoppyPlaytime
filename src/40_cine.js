// =====================================================================================
// CINE: a scripted camera for in-game cutscenes. A scene sets shots - a hard cut, a fast rush from wherever
// the view is now, or a tracking shot that keeps a moving target framed - and the camera holds the player
// still while it runs. Releasing blends back to the player's own view.
//   Cine.cut(eye, look)            jump straight to a shot
//   Cine.rush(eye, look, time)     fly from the current view to a shot (eased: fast start, soft landing)
//   Cine.track(eye, targetFn)      hold the eye still and keep turning to follow targetFn()
//   Cine.shot({eye, look, ...})    a directed shot: places given as points or as functions (so it can ride with a
//                                  moving face), a slow dolly from eye/look to eye2/look2 over d seconds, a lens (fov,
//                                  fov2), a lean (roll, roll2), how alive the camera is (hand), how closely it turns
//                                  after what it looks at (lag), and its own light on the subject (key, rim, tint)
//   Cine.release(time)             blend back to the player's view and hand control back
// Every shot breathes a little, as a camera on someone's shoulder does, and a soft key light and a cold light from
// behind go with it, so faces read however dark the room is.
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
  tmp: V3.create(), S: null, st: 0, hand: 1, at: V3.create(), focus: V3.create(), e1: V3.create(), e2: V3.create(), l1: V3.create(), l2: V3.create(),
  // the light that goes with the shot: a key from beside the camera and a rim from behind the subject
  key: 2.0, rim: 2.3, lum: 0,
  lamps: [0, 1].map(i => ({ pos: V3.create(), color: new Float32Array(i ? [0.55, 0.72, 1.0] : [1.0, 0.86, 0.7]), current: 0, base: 0, radius: i ? 4 : 5, scatter: 0, fixture: 'none', sector: 0, own: true })),
  own: [[1.0, 0.86, 0.7], [0.55, 0.72, 1.0]],
  // face: 1 holds the key beside the lens instead of up over the subject (somebody leaning right down over you)
  face: 0,
  setLight(key, rim, tint, rtint, face) { this.face = face || 0; this.key = 2.0 * (key === undefined ? 1 : key); this.rim = 2.3 * (rim === undefined ? 1 : rim); this.lamps[0].color.set(tint || this.own[0]); this.lamps[1].color.set(rtint || this.own[1]); },
  // (called by Lights: they come first in its list, so a crowded room can't push them out)
  light(list, dt) {
    const on = this.on && this.wTarget > 0 ? 1 : 0; this.lum = damp(this.lum, on, on ? 14 : 5, dt); if (this.lum < 0.02) return;
    const e = this.eye, f = this.focus, d = this.d || (this.d = V3.create()), A = this.lamps[0], B = this.lamps[1]; V3.sub(d, f, e); const L = V3.len(d) || 1; V3.scale(d, d, 1 / L);
    const h = Math.hypot(d[0], d[2]) || 1, rx = -d[2] / h, rz = d[0] / h, s = this.keySide || -1, n = Math.min(1.5, L * 0.6);
    V3.set(A.pos, f[0] - d[0] * n + rx * 0.95 * s, f[1] - d[1] * n + 0.75, f[2] - d[2] * n + rz * 0.95 * s); if (this.face) V3.set(A.pos, e[0] + rx * 0.3 * s, e[1] + 0.06, e[2] + rz * 0.3 * s); V3.set(B.pos, f[0] + d[0] * 0.95 - rx * 0.85 * s, f[1] + d[1] * 0.95 + 0.95, f[2] + d[2] * 0.95 - rz * 0.85 * s);
    const k = this.lum * (1 - Lights.blackout) * Lights.globalDim; A.current = this.key * k; B.current = this.rim * k;
    for (const q of this.lamps) { if (q.current <= 0.01) continue; q.sector = Streaming.current; if (list.count >= list.items.length) list.items.push(null); list.items[list.count++] = q; }
  },

  aim(eye, look) {
    const dx = look[0] - eye[0], dy = look[1] - eye[1], dz = look[2] - eye[2];
    return [Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz))];
  },
  begin() { this.on = true; this.wTarget = 1; this.S = null; },
  cut(eye, look) {
    this.begin(); this.track = null; this.w = 1; this.fov = 0; this.hand = 1; this.keySide = 0; this.setLight(); V3.copy(this.focus, look);
    V3.copy(this.eye, eye); const [y, p] = this.aim(eye, look); this.yaw = y; this.pitch = p; this.roll = 0;
    V3.copy(this.to, eye); this.toYaw = y; this.toPitch = p; this.moveDur = 0;
  },
  // a directed shot (see the top)
  shot(o) {
    this.begin(); this.track = null; this.w = 1; this.moveDur = 0; this.S = o; this.st = 0; this.hand = o.hand === undefined ? 1 : o.hand; this.keySide = o.side || 0; this.setLight(o.key, o.rim, o.tint, o.rtint); this.frame(0);
  },
  _p(q, out) { const v = typeof q === 'function' ? q(out) : q; if (v && v !== out) V3.set(out, v[0], v[1], v[2]); return out; },
  frame(dt) {
    const o = this.S, k = o.d ? clamp((this.st - (o.wait || 0)) / o.d, 0, 1) : 0, e = o.ease === 'in' ? k * k : o.ease === 'out' ? 1 - (1 - k) * (1 - k) : k * k * (3 - 2 * k);
    this._p(o.eye, this.e1); if (o.eye2) V3.lerp(this.e1, this.e1, this._p(o.eye2, this.e2), e); V3.copy(this.eye, this.e1);
    this._p(o.look, this.l1); if (o.look2) V3.lerp(this.l1, this.l1, this._p(o.look2, this.l2), e);
    if (!this.st) V3.copy(this.at, this.l1); else V3.lerp(this.at, this.at, this.l1, 1 - Math.exp(-dt * (o.lag || 6)));
    const [y, p] = this.aim(this.eye, this.at); this.yaw = y; this.pitch = p; V3.copy(this.focus, this._p(o.subject || this.at, this.l2));
    this.fov = (o.fov || 0) + (o.fov2 ? (o.fov2 - o.fov) * e : 0); this.roll = (o.roll || 0) + ((o.roll2 === undefined ? o.roll || 0 : o.roll2) - (o.roll || 0)) * e; this.st += dt;
  },
  rush(eye, look, time) {
    const wasOn = this.on && this.w > 0.99;
    this.begin(); this.track = null;
    // from the current view (the player's if no shot is up yet)
    if (wasOn) { V3.copy(this.from, this.eye); this.fromYaw = this.yaw; this.fromPitch = this.pitch; }
    else { V3.copy(this.from, this.last.eye); this.fromYaw = this.last.yaw; this.fromPitch = this.last.pitch; }
    this.w = 1; this.hand = 1; V3.copy(this.focus, look); if (!wasOn) { this.keySide = 0; this.setLight(); }
    V3.copy(this.to, eye); const [y, p] = this.aim(eye, look); this.toYaw = y; this.toPitch = p;
    this.moveT = 0; this.moveDur = Math.max(0.05, time);
    V3.copy(this.eye, this.from); this.yaw = this.fromYaw; this.pitch = this.fromPitch;
  },
  follow(eye, targetFn) {
    this.begin(); this.w = 1; this.moveDur = 0;
    V3.copy(this.eye, eye); this.track = targetFn;
    this.hand = 1; this.setLight(); const t = targetFn(); if (t) { V3.copy(this.focus, t); const [y, p] = this.aim(eye, t); this.yaw = y; this.pitch = p; }
  },
  release(time) { this.wTarget = 0; this.wRate = 1 / Math.max(0.05, time || 0.6); this.track = null; this.S = null; },
  lens(own) { return this.on && this.fov ? own + (this.fov - own) * this.w * this.w * (3 - 2 * this.w) : own; },
  stop() { this.on = false; this.fov = 0; this.w = 0; this.wTarget = 0; this.track = null; this.S = null; this.keySide = 0; },
  // true while a scene holds the camera (the player can't move or look)
  holding() { return this.on && this.wTarget > 0; },

  update(dt) {
    if (!this.on) return;
    if (this.moveDur > 0 && this.moveT < this.moveDur) {
      this.moveT = Math.min(this.moveDur, this.moveT + dt);
      const k = this.moveT / this.moveDur, j = k * k * (3 - 2 * k), e = this.moveDur < 0.5 ? 1 - Math.pow(1 - k, 3) : 1 - (1 - j) * (1 - j * 0.6);   // (a snap goes at once; a move gathers, then lands softly)
      V3.lerp(this.eye, this.from, this.to, e);
      this.yaw = this.fromYaw + wrapAngle(this.toYaw - this.fromYaw) * e;
      this.pitch = this.fromPitch + (this.toPitch - this.fromPitch) * e;
    }
    if (this.S) this.frame(dt);
    if (this.track) {
      const t = this.track();
      if (t) { V3.copy(this.focus, t); const [y, p] = this.aim(this.eye, t), k = Math.min(1, dt * 5); this.yaw += wrapAngle(y - this.yaw) * k; this.pitch += (p - this.pitch) * k; }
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
    // the hand that holds it: slow drift, a breath, small corrections; and a knock is a knock to the whole camera
    const T = Game.time, h = this.hand * w * ((this.fov || 75) / 75), sh = s * w * 0.03, q = T * 23;
    out.eye[0] += (noise1(T * 0.31 + 7) * 0.014 + noise1(q) * sh) * (h + (s > 0 ? 1 : 0)); out.eye[1] += (noise1(T * 0.37 + 31) * 0.012 + Math.sin(T * 1.7) * 0.003 + noise1(q + 50) * sh) * (h + (s > 0 ? 1 : 0)); out.eye[2] += noise1(T * 0.29 + 67) * 0.012 * h;
    out.yaw = yaw + wrapAngle(this.yaw - yaw) * w + (noise1(T * 0.42 + 3) * 0.0085 + noise1(T * 1.3 + 90) * 0.003) * h + noise1(q + 9) * sh * 0.55;
    out.pitch = pitch + (this.pitch - pitch) * w + (noise1(T * 0.47 + 19) * 0.007 + noise1(T * 1.5 + 40) * 0.0025) * h + noise1(q + 70) * sh * 0.55;
    out.roll = roll * (1 - w) + this.roll * w + noise1(T * 0.33 + 55) * 0.006 * h + noise1(q + 130) * sh * 0.5;
    return true;
  }
};
