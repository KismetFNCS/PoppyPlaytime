// =====================================================================================
// GUESTS: "bring to you" in the admin panel. Anyone in the cast, put down in front of you wherever you are: they stand
// there, turn to you and look at you, and never do you any harm. They are only company: no scene knows about them.
// =====================================================================================
const Guests = {
  LIST: [['morsel', 'MR. MORSEL'], ['posie', 'POSIE'], ['lovey', 'LOVEY'], ['hugsley', 'HUGSLEY'], ['oliver', 'OLIVER'], ['pups', "SAMUEL'S PUPS"], ['harlan', 'HARLAN'], ['surgeon', 'NIGHT PORTER'], ['proto', 'THE PROTOTYPE'], ['burnt', 'PROTOTYPE, BURNT']],
  // how far off they are put, and how much room each of them wants
  ROOM: { posie: [1.5, 0.5], oliver: [1.6, 0.5], pups: [1.8, 0.8], lovey: [3.2, 1.3], hugsley: [3.2, 1.3], harlan: [2.4, 0.8], surgeon: [2.8, 0.9], proto: [7.5, 2.4], burnt: [7.5, 2.4] },
  on: {}, q: V3.create(), d: V3.create(), hit: null, m: M4.create(),
  any() { for (const k in this.on) return true; return false; },
  // a clear bit of floor in front of you, or off to the side of that, or nearer
  spot(k) {
    const [far, r] = this.ROOM[k], e = Player.eyePos, b = Player.body.pos, h = this.hit || (this.hit = makeHit());
    for (const f of [1, 0.75, 0.5]) for (const a of [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2.2, -2.2, Math.PI]) {
      const y = Player.yaw + a, dx = -Math.sin(y), dz = -Math.cos(y), D = far * f, x = b[0] + dx * D, z = b[2] + dz * D;
      V3.set(this.d, dx, 0, dz); if (Physics.raycast(e, this.d, D + r * 0.6, LAYER.HAND, h)) continue;
      let hitAny = false; for (const o in this.on) { const g = this.on[o]; if (o !== k && Math.hypot(g.x - x, g.z - z) < r + this.ROOM[o][1]) hitAny = true; } if (hitAny) continue;
      V3.set(this.q, x, e[1], z); V3.set(this.d, 0, -1, 0); if (!Physics.raycast(this.q, this.d, 6, LAYER.HAND, h)) continue;
      return [x, e[1] - h.t, z];
    }
    return null;
  },
  bring(k) {
    if (!Player.body || !(Game.isGameplay() || state === STATE.PAUSED)) { toast('Start a game first'); return; }
    if (k === 'morsel') { Admin.bringMorsel(); return; }
    const name = this.LIST.find(l => l[0] === k)[1], big = k === 'proto' || k === 'burnt';
    if (Game.cutsceneActive() || (big && Monster.active && !this.on.proto && !this.on.burnt)) { toast(big && !Game.cutsceneActive() ? 'He is already here, and busy' : 'Not in the middle of a scene'); return; }
    if (big) { delete this.on.proto; delete this.on.burnt; }
    const at = this.spot(k); if (!at) { toast('No room here for ' + name); return; }
    const g = this.on[k] = { k, x: at[0], y: at[1], z: at[2], yaw: 0, t: 0, S: Game.stage }; g.yaw = Math.atan2(-(Player.body.pos[0] - g.x), -(Player.body.pos[2] - g.z));
    if (big) { LowerLab.proto(g.x, g.y, g.z, g.yaw); Monster.airborne = false; Monster.ruinAs = k === 'burnt'; Monster.lookAt = Player.cam.eye; }
    if (k === 'surgeon' || k === 'harlan') { const C = g.C = Models.makeCreature(k === 'harlan' ? 'wanderer' : 'surgeon', g.S, [[g.x, g.z]]); V3.set(C.pos, g.x, g.y, g.z); C.yaw = g.yaw; }
    toast(name + ' is here');
  },
  send(k) { if (k === 'proto' || k === 'burnt') { Monster.ruinAs = undefined; Monster.reset(); } delete this.on[k]; },
  clear() { for (const k in this.on) this.send(k); },
  reset() { if (this.on.proto || this.on.burnt) Monster.ruinAs = undefined; this.on = {}; },
  update(dt) {
    const b = Player.body.pos;
    for (const k in this.on) {
      const g = this.on[k]; if (g.S !== Game.stage) { this.send(k); continue; }
      const big = k === 'proto' || k === 'burnt'; if (big && (!Monster.active || !Monster.bossHold || Game.cutsceneActive())) { if (Monster.ruinAs !== undefined) Monster.ruinAs = undefined; delete this.on[k]; continue; }
      g.t += dt; const want = wrapAngle(Math.atan2(-(b[0] - g.x), -(b[2] - g.z)) - g.yaw);
      // (the head first; the body comes round when the neck has gone far enough)
      if (Math.abs(want) > 0.7) g.turn = 1; else if (Math.abs(want) < 0.12) g.turn = 0;
      if (g.turn) g.yaw += clamp(want, -1.6 * dt, 1.6 * dt); g.look = damp(g.look || 0, clamp(want, -0.9, 0.9), 5, dt);
      if (big) { Monster.yaw = g.yaw; Monster.lookAt = Player.cam.eye; }
      if (g.C) { g.C.yaw = g.yaw; g.C.head = g.look; g.C.t += dt; g.C.speed = 0; }
    }
  },
  submit(vis) {
    for (const k in this.on) {
      const g = this.on[k], T = Game.time; if (!vis[Level.sectorAt(g.x, g.z)]) continue;
      const E = Player.cam.eye, far = Math.hypot(E[0] - g.x, E[2] - g.z), pitch = h => clamp(Math.atan2(E[1] - g.y - h, far + 0.3), -0.5, 0.6);
      if (k === 'posie') FinaleArt.doll(g.x, g.y, g.z, g.yaw, g.look || 0, pitch(0.85), Math.sin(T * 1.1) * 0.01, 0);
      else if (k === 'lovey' || k === 'hugsley') { g.look3 = g.look3 || V3.create(); V3.set(g.look3, E[0], E[1] - 1.4, E[2]); const p = g.p || (g.p = { ph: 0, w: 0 }); p.x = g.x; p.y = g.y; p.z = g.z; p.yaw = g.yaw; p.look = g.look3; Escape.drawBig(k === 'lovey' ? 'lv' : 'hg', p, null); }
      else if (k === 'oliver') { const o = g.o || (g.o = {}); o.x = g.x; o.y = g.y; o.z = g.z; o.yaw = g.yaw; o.pitch = 0; o.roll = Math.sin(T * 0.9) * 0.03; o.hy = g.look || 0; o.hp = pitch(1.0) * 0.8; o.hr = Math.sin(T * 0.7) * 0.07; o.lit = 0.95; FinaleArt.oliver(o); }
      else if (k === 'pups') for (let i = 0; i < 3; i++) { const a = g.yaw + (i - 1) * 0.5, s = (i - 1) * 0.85; FinaleArt.pup(5 + i, { x: g.x + Math.cos(g.yaw) * s, y: g.y, z: g.z - Math.sin(g.yaw) * s, yaw: a, turn: (g.look || 0) * 0.6, nod: pitch(0.5) * 0.5, tilt: Math.sin(T * 0.6 + i * 2) * 0.12, hop: Math.max(0, Math.sin(T * 2.1 + i * 2.1) - 0.86) * 5, wag: 11, lit: 0.95 }); }
      else if (g.C) this.creature(g.C);
    }
  },
  // (a body of their own, so one of them can stand here while the real one does his rounds)
  creature(C) {
    const A = Models.instance(C.name, 9), real = Models.ready[C.name]; if (!A) return;
    Models.ready[C.name] = A;
    try {
      Models.pose(C, A); M4.compose(this.m, C.pos[0], C.pos[1], C.pos[2], C.yaw, 0, 0, 1, 1, 1);
      if (C.name === 'wanderer') Models.screenOn(A);
      AssetQueue.push(A, this.m, true); if (C.name === 'surgeon') Models.surgeonEyes(C, A);
    } finally { Models.ready[C.name] = real; }
  }
};
