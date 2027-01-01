// =====================================================================================
// RED SMOKE SHUT-OFFS and KEYPADS
//   Red smoke: a cloud of the rose-red smog hangs across part of several floors, fed by vent grates in the
//   floor. It chokes you without the gas mask. Each cloud has its own shut-off on the wall nearby, on the side
//   you come in from - a red wheel VALVE on a pipe, a breaker SWITCH, or a big red BUTTON. Work it with [E]
//   (the valve turns, the switch throws, the button goes down) and that cloud dies away.
//   Keypads: a steel cage against a wall with something inside, locked by a keypad beside it. The four-digit
//   code is scrawled in glow-ink on a wall somewhere in the same room - you only see it under Starby's
//   blacklight [B]. Walk up to the keypad, [E], type the code on the number keys; [Backspace] rubs one out.
//   Colours: the smoke uses the existing smog colour; valve wheel and button red #c8281e, switch box grey
//   #6a6e72, keypad lamp green #3cd25a when it opens, red #dc3a2a for a wrong code.
// =====================================================================================
// Each cloud fills a room (or a corner of a hall) that has something in it: a gas-proof wall cabinet, sealed while
// the smoke is in the air, that comes unlocked when it clears. zone: x0, z0, x1, z1; grates; the shut-off: its kind,
// where it is and which way it faces; the cabinet: where, which way, and what is inside.
const SMOKE_ROOMS = [
  // A Better Place: the secret room behind the lodge (the tank in there has been leaking for years)
  { S: 1, zone: [171.7, -284.3, 185.9, -274.7], top: 3.2, grates: [[178.4, -277.2], [182.4, -281.2]], ctl: ['button', 183.7, 1.4, -271.9, 0, 1], box: [177.4, 1.2, -274.6, 0, -1], item: { kind: 'vhs', type: 10, label: 'TAPE' } },
  // the Production Floor: the stock racks in dispatch, its valve on the hall side of the racks
  { S: 2, zone: [-25.7, -109.7, -12.9, -95.0], top: 4, grates: [[-23.9, -98.6], [-17.6, -98.4], [-17.6, -106.4]], ctl: ['valve', -18.4, 1.3, -92.16, 0, -1], box: [-19.6, 1.2, -109.99, 0, 1], item: { kind: 'vhs', type: 11, label: 'TAPE' } },
  // the Lower Lab: the specimen store, its breaker out in the corridor
  { S: 3, zone: [-15.8, -139.8, -2.7, -128.2], top: 3.6, grates: [[-4.6, -133.8], [-10.0, -133.8]], ctl: ['switch', -2.35, 1.35, -134.6, 1, 0], box: [-4.4, 1.2, -128.15, 0, -1], item: { kind: 'vhs', type: 12, label: 'TAPE' } },
  // the Core: the generators in the south-west, the valve on a standpipe before them
  { S: 4, zone: [-32.0, -319.7, -22.2, -304.4], top: 4, grates: [[-27, -305.6], [-22.9, -310.5], [-27, -317]], ctl: ['valve', -21.2, 1.3, -303.6, 0, 1], box: [-26.8, 1.2, -319.98, 0, 1], item: { kind: 'vhs', type: 13, label: 'TAPE' } },
  // Sunnyside Home: the boiler room, its button outside by the door
  { S: 5, zone: [-11.8, -389.8, -4.2, -383.2], top: 3.2, grates: [[-9.9, -384.2], [-5.7, -384.6]], ctl: ['button', -6.5, 1.35, -382.85, 0, 1], box: [-11.84, 1.2, -384.9, 1, 0], item: { kind: 'vhs', type: 14, label: 'TAPE' } }
];
// the keypad puzzle:
//   CIPHER   (Fabrication Line) a glow-ink key, A=1 B=2 ... I=9, and a word scrawled under it: spell the word
//            in numbers. HIDE = 8 9 4 5
const KEYPAD_ROOMS = [];
// keypads set by hand on a door (not a safe): { sector, type, code, pos, n, door, quiet, ok }. The right code
// unlocks and opens the door; `quiet`: no word from Morsel about it; `ok`: the line shown when it opens
const KEYPAD_FIXED = [];
const KEYPAD_TIPS = {
  bells: ['', 'WRONG CODE - the night sister kept this code on the call bells in her office'],
  cipher: ['A is one, B is two... Somebody wrote a word under that letter key in glow-ink. Turn it into numbers, bud!', 'WRONG CODE - letters are numbers here: A=1, B=2... find the glow-ink word with the blacklight [B]']
};

const Puzzles = {
  shutoffs: [], keypads: [], cabinets: [], target: null, active: null, entry: '', flashT: 0, flashOk: false, said: {},
  tmp: V3.create(), tmp2: V3.create(), hit: { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null },

  // the nearest wall from (x, y, z) along (dx, dz): where it is and which way it faces
  wall(x, y, z, dx, dz, max) {
    V3.set(this.tmp, x, y, z); V3.set(this.tmp2, dx, 0, dz);
    if (!Physics.raycast(this.tmp, this.tmp2, max || 20, LAYER.SOLID, this.hit)) return null;
    return { x: this.hit.point[0], z: this.hit.point[2], nx: -dx, nz: -dz, d: this.hit.t };
  },
  // the smoke rooms: their clouds, shut-offs and cabinets (from Level.build, while the walls are still going up)
  build(L) {
    GAS_ZONES.length = 0; this.cabinets.length = 0;
    SMOKE_ROOMS.forEach((D, i) => {
      const S = D.S, [x0, z0, x1, z1] = D.zone, [kind, cx, cy, cz, nx, nz] = D.ctl, [bx, by, bz, mx, mz] = D.box;
      const zone = { sector: S, x0, z0, x1, z1, top: D.top, off: false, fade: 1, grates: D.grates, ctl: null };
      zone.ctl = { kind, sector: S, pos: V3.create(cx + nx * 0.05, cy, cz + nz * 0.05), n: V3.create(nx, 0, nz), t: 0, busy: false, zone };
      GAS_ZONES.push(zone);
      // the cabinet: an open-fronted steel box on the wall (submit draws its door)
      const w = 0.38, d = 0.42, B = (u0, u1, y0, y1, v0, v1) => { const X = [bx + mz * u0 + mx * v0, bx + mz * u1 + mx * v1], Z = [bz + mx * u0 + mz * v0, bz + mx * u1 + mz * v1]; L.solid(S, Math.min(X[0], X[1]), by + y0, Math.min(Z[0], Z[1]), Math.max(X[0], X[1]), by + y1, Math.max(Z[0], Z[1]), MAT.steel, SURFACE.METAL); };
      B(-w, w, -0.35, -0.3, 0, d); B(-w, w, 0.3, 0.35, 0, d); B(-w, -w + 0.04, -0.3, 0.3, 0, d); B(w - 0.04, w, -0.3, 0.3, 0, d); B(-w, w, -0.3, 0.3, 0, 0.03);
      const door = Physics.addBox(Math.min(bx + mz * w + mx * d, bx - mz * w + mx * (d + 0.04)), by - 0.35, Math.min(bz + mx * w + mz * d, bz - mx * w + mz * (d + 0.04)), Math.max(bx + mz * w + mx * d, bx - mz * w + mx * (d + 0.04)), by + 0.35, Math.max(bz + mx * w + mz * d, bz - mx * w + mz * (d + 0.04)), LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, S);
      this.cabinets.push({ sector: S, zone, door, i, safe: { pos: V3.create(bx + mx * (d + 0.01), by, bz + mz * (d + 0.01)), n: V3.create(mx, 0, mz), ang: 0 } });
      PICKUP_SPOTS.push(Object.assign({ sector: S, pos: [bx + mx * 0.22, by - 0.29, bz + mz * 0.22], lockIf: 'smoke:' + i }, D.item));
    });
  },
  cleared(i) { const c = this.cabinets[i]; return !!c && c.safe.ang > 0.6; },
  // called once the level geometry is built (the walls can be found with rays)
  place(L) {
    this.shutoffs.length = 0; this.keypads.length = 0;
    for (const f of KEYPAD_FIXED) this.keypads.push(Object.assign({}, f, { open: false, wrong: 0, pos: V3.create(f.pos[0], f.pos[1], f.pos[2]), n: V3.create(f.n[0], f.n[1], f.n[2]) }));
    for (const z of GAS_ZONES) if (z.ctl) this.shutoffs.push(z.ctl);
    for (const [S, type, code, c, label] of KEYPAD_ROOMS) {
      const sec0 = Level.sectors[S]; if (!sec0) continue; const sec = sec0.core || sec0;
      const cx = (sec.min[0] + sec.max[0]) / 2, len = sec.max[2] - sec.min[2], zk = sec.min[2] + len * 0.72;
      const w = this.wall(cx, 1.4, zk, 1, 0) || this.wall(cx, 1.4, zk, -1, 0);
      if (!w || Level.sectorAt(w.x + w.nx * 0.6, zk) !== S) continue;
      const kp = { sector: S, type, code, open: false, pos: V3.create(w.x + w.nx * 0.05, 1.4, zk), n: V3.create(w.nx, 0, w.nz), wrong: 0 };
      // the reward: a steel wall safe a little further along the same wall (not another cage) - an open-fronted
      // steel box bolted to the wall, its heavy door swinging out on the right code
      const cz = zk - 1.4, xa = w.x, xb = w.x + w.nx * 0.42, lo = Math.min(xa, xb), hi = Math.max(xa, xb);
      L.solid(S, lo, 0.85, cz - 0.38, hi, 0.9, cz + 0.38, MAT.steel, SURFACE.METAL);
      L.solid(S, lo, 1.5, cz - 0.38, hi, 1.55, cz + 0.38, MAT.steel, SURFACE.METAL);
      for (const zz of [cz - 0.38, cz + 0.34]) L.solid(S, lo, 0.9, zz, hi, 1.5, zz + 0.04, MAT.steel, SURFACE.METAL);
      kp.safe = { pos: V3.create(w.x + w.nx * 0.43, 1.2, cz), n: V3.create(w.nx, 0, w.nz), ang: 0 };
      PICKUP_SPOTS.push({ kind: 'collect', c, label, sector: S, pos: [w.x + w.nx * 0.22, 0.95, cz], lockIf: 'keypad:' + this.keypads.length });
      // the clue, in glow-ink on the opposite wall
      const o = this.wall(cx, 1.6, zk + 3, -w.nx, 0);
      if (o && type === 'cipher') UV_SECRETS.push({ sector: S, pos: [o.x + o.nx * 0.03, 1.9, zk + 3], yaw: Math.atan2(-o.nx, o.nz), lines: ['A1  B2  C3  D4  E5', 'F6  G7  H8  I9', 'WHAT YOU SHOULD DO:', 'H   I   D   E'] });
      this.keypads.push(kp);
    }
  },
  isOpen(i) { const k = this.keypads[i]; return !!(k && k.open); },
  reset() {
    for (const z of GAS_ZONES) { z.off = false; z.fade = 1; }
    for (const c of this.cabinets) { c.safe.ang = 0; c.door.enabled = true; }
    for (const c of this.shutoffs) { c.t = 0; c.busy = false; }
    for (const k of this.keypads) { k.open = false; k.wrong = 0; }
    this.active = null; this.entry = ''; this.target = null;
  },
  prompt() {
    if (this.active) return 'KEYPAD  [ ' + (this.entry + '____').slice(0, 4).split('').join(' ') + ' ]   type the code   [E] step away';
    const T = this.target; if (!T) return '';
    if (T.kp) return '[E] USE THE KEYPAD';
    return T.kind === 'valve' ? (LeftHand.gear ? '[E] TURN THE SEIZED VALVE - GEAR HAND' : '[E] TURN THE VALVE') : T.kind === 'switch' ? '[E] THROW THE SWITCH' : '[E] PRESS THE BUTTON';
  },
  update(dt, use) {
    const e = Player.eyePos, f = Renderer.camFwd, sec = Streaming.current;
    this.flashT = Math.max(0, this.flashT - dt);
    for (const k of this.keypads) if (k.safe) { const was = k.safe.ang; k.safe.ang = damp(k.safe.ang, k.open ? 1.9 : 0, 2.6, dt); if (was < 0.02 && k.safe.ang >= 0.02) sfx('doorStart', k.safe.pos); }
    // the gas cabinets: sealed while the smoke is in the air, and their doors swing out once it has thinned away
    for (const c of this.cabinets) { const z = c.zone; z.fade = clamp(z.fade + (z.off ? -dt / 5 : dt / 2), 0, 1); const was = c.safe.ang; c.safe.ang = damp(c.safe.ang, z.off && z.fade < 0.35 ? 1.9 : 0, 2.6, dt); if (was < 0.02 && c.safe.ang >= 0.02) { sfx('lockerOpen', c.safe.pos); c.door.enabled = false; } }
    // the shut-offs turning
    for (const c of this.shutoffs) if (c.busy) {
      c.t = Math.min(1, c.t + dt / (c.kind === 'button' ? 0.35 : c.gear ? 0.9 : 1.3));
      if (c.kind === 'valve' && gameRng() < dt * 6) sfx('creak', c.pos);
      if (c.t >= 1) {
        c.busy = false; c.zone.off = true;
        sfx(c.kind === 'button' ? 'power' : 'steamBurst', c.pos); sfx('click', c.pos);
        GrabPack.showHint('THE RED SMOKE DIES AWAY');
      }
    }
    // using a keypad: type on the number keys
    if (this.active) {
      const K = this.active, J = Input.justPressed;
      if (Math.hypot(e[0] - K.pos[0], e[2] - K.pos[2]) > 2.4 || !Game.isGameplay()) { this.active = null; this.entry = ''; return; }
      for (let d = 0; d <= 9; d++) if ((J.has('Digit' + d) || J.has('Numpad' + d)) && this.entry.length < 4) { this.entry += d; sfx('click', K.pos); }
      if (J.has('Backspace') && this.entry.length) { this.entry = this.entry.slice(0, -1); sfx('uiHover'); }
      if (this.entry.length === 4) {
        if (this.entry === K.code) {
          K.open = true; this.flashOk = true; this.flashT = 1; sfx('power', K.pos); if (!K.door) sfx('doorStart', K.pos);
          if (K.door) { const d = Level.doorById(K.door); if (d) { d.locked = false; Doors.setOpen(K.door, true); } }
          GrabPack.showHint(K.ok || 'ACCESS GRANTED - the cage lifts'); this.active = null; this.entry = '';
        } else {
          K.wrong++; this.flashOk = false; this.flashT = 0.8; sfx('deny', K.pos); this.entry = '';
          GrabPack.showHint(K.wrong >= 2 ? KEYPAD_TIPS[K.type][1] : 'WRONG CODE');
        }
      }
      if (use) { this.active = null; this.entry = ''; }
      return;
    }
    // what you are looking at, close enough to reach
    this.target = null;
    const look = (p, r) => { V3.set(this.tmp, p[0] - e[0], p[1] - e[1], p[2] - e[2]); const d = V3.len(this.tmp); return d < r && V3.dot(this.tmp, f) / d > 0.75; };
    for (const c of this.shutoffs) if (c.sector === sec && !c.zone.off && !c.busy && look(c.pos, 2.0)) { this.target = c; break; }
    if (!this.target) for (const k of this.keypads) if (k.sector === sec && !k.open && look(k.pos, 2.0)) { this.target = { kp: k }; break; }
    // Morsel points the keypads out
    for (const k of this.keypads) if (k.sector === sec && !k.open && !k.quiet && !this.said[k.code] && Math.hypot(e[0] - k.pos[0], e[2] - k.pos[2]) < 5) {
      this.said[k.code] = true;
      Dialogue.say('THIMBLE', 'A keypad on that cage. ' + KEYPAD_TIPS[k.type][0]);
    }
    if (use && this.target) {
      if (this.target.kp) { this.active = this.target.kp; this.entry = ''; sfx('uiClick'); }
      else if (this.target.kind === 'valve' && !LeftHand.canCrank()) {
        // rusted solid: only the GEAR hand's teeth bite into the wheel
        sfx('deny', this.target.pos); sfx('creak', this.target.pos);
        GrabPack.showHint('SEIZED SOLID - the wheel won\'t budge by hand. [' + Settings.keyName(Settings.bindOf('swapL')) + '] SWAP TO THE GEAR HAND and its teeth will bite into it');
        if (!this.said.valve) { this.said.valve = true; Dialogue.say('THIMBLE', 'That wheel\'s rusted solid, bud. Put the gear hand on it - those brass teeth\'ll chew right through the rust.', DLG_TEACH); }
      }
      else {
        this.target.busy = true; sfx(this.target.kind === 'button' ? 'click' : 'lever', this.target.pos);
        if (this.target.kind === 'valve' && LeftHand.gear) { this.target.gear = true; LeftHand.crank(1.0); }
      }
      this.target = null;
    }
  },
  // drawn in the world: the shut-offs, the floor grates, the keypads
  submit(vis) {
    const R = RenderQueue, t = Game.time;
    const frame = (n) => { V3.set(_pz.u, 0, 1, 0); V3.cross(_pz.r, _pz.u, n); V3.normalize(_pz.r, _pz.r); };
    const at = (p, n, x, y, z) => V3.set(_pz.p, p[0] + _pz.r[0] * x + n[0] * z, p[1] + y, p[2] + _pz.r[2] * x + n[2] * z);
    const box = (mat, p, n, x, y, z, sx, sy, sz, col, emis) => { at(p, n, x, y, z); const q = R.push('box', mat, true); if (q) { basisMatrix(q.model, _pz.p, _pz.r, _pz.u, n, sx, sy, sz); if (col) { q.tint[0] = col[0]; q.tint[1] = col[1]; q.tint[2] = col[2]; } if (emis) { q.emis[0] = emis[0]; q.emis[1] = emis[1]; q.emis[2] = emis[2]; } } return q; };
    for (const z of GAS_ZONES) {
      if (!z.grates || !vis[z.sector]) continue;
      for (const [gx, gz] of z.grates) {
        R.trs('box', MAT.grating, gx, 0.02, gz, 0, 0, 0, 0.9, 0.04, 0.9, false);
        for (let k = 0; k < 4; k++) R.trs('box', MAT.rubber, gx - 0.3 + k * 0.2, 0.045, gz, 0, 0, 0, 0.04, 0.01, 0.8, false);
      }
    }
    for (const c of this.shutoffs) {
      if (!vis[c.sector]) continue;
      const p = c.pos, n = c.n, on = !c.zone.off; frame(n);
      // a status lamp over it: red while the smoke runs, green once it is off
      box(MAT.screen, p, n, 0, 0.42, 0.05, 0.07, 0.07, 0.04, on ? [1, 0.2, 0.15] : [0.2, 1, 0.3], on ? [1.6, 0.18, 0.1] : [0.2, 1.4, 0.3]);
      if (c.kind === 'valve') {
        // a pipe up the wall with a red handwheel on a stem
        at(p, n, 0, -1.3, 0.1); V3.copy(_pz.q, _pz.p); _pz.q[1] += 2.8; R.seg('cyl', MAT.rustIron, _pz.p, _pz.q, 0.06);
        at(p, n, 0, 0, 0.1); V3.copy(_pz.q, _pz.p); V3.addScaled(_pz.q, _pz.q, n, 0.16); R.seg('cyl', MAT.steel, _pz.p, _pz.q, 0.02);
        at(p, n, 0, 0, 0.26);
        const w = R.push('torus', MAT.paint, true); if (w) { ringMatrix(w.model, _pz.p, n, 0.16); w.model[4] *= 0.8; w.model[5] *= 0.8; w.model[6] *= 0.8; w.tint[0] = 1.3; w.tint[1] = 0.2; w.tint[2] = 0.15; }
        const turn = c.t * Math.PI * 4;
        for (let k = 0; k < 3; k++) { const a = turn + k * Math.PI * 2 / 3; at(p, n, Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.26); V3.copy(_pz.q, _pz.p); at(p, n, 0, 0, 0.26); const sp = R.seg('cylLow', MAT.paint, _pz.p, _pz.q, 0.012, false); if (sp) { sp.tint[0] = 1.3; sp.tint[1] = 0.2; sp.tint[2] = 0.15; } }
      } else if (c.kind === 'switch') {
        // a grey breaker box with a red handle that throws down
        box(MAT.steel, p, n, 0, 0, 0.08, 0.34, 0.46, 0.16, [0.75, 0.77, 0.8]);
        box(MAT.hazard, p, n, 0, 0.17, 0.165, 0.3, 0.05, 0.01);
        const a = -0.9 + c.t * 1.8;
        at(p, n, 0, 0, 0.17); V3.copy(_pz.q, _pz.p); V3.addScaled(_pz.q, _pz.q, n, Math.cos(a) * 0.05); _pz.q[1] += Math.sin(-a) * 0.2;
        const hd = R.seg('cyl', MAT.paint, _pz.p, _pz.q, 0.025); if (hd) { hd.tint[0] = 1.3; hd.tint[1] = 0.2; hd.tint[2] = 0.15; }
      } else {
        // the player's rusty red button when it has loaded (it sinks into the wall as you press it); else a
        // yellow housing with a big red dome button that goes down
        V3.set(_pz.q, p[0] - n[0] * c.t * 0.04, p[1], p[2] - n[2] * c.t * 0.04);
        if (Models.wall('button_rusty', _pz.q, n, 0, 1)) continue;
        box(MAT.paint, p, n, 0, 0, 0.06, 0.32, 0.32, 0.12, [1.3, 1.05, 0.2]);
        at(p, n, 0, 0, 0.14 - c.t * 0.05);
        const b = R.push('sphere', MAT.paint, true); if (b) { basisMatrix(b.model, _pz.p, _pz.r, _pz.u, n, 0.1, 0.1, 0.06); b.tint[0] = 1.3; b.tint[1] = 0.16; b.tint[2] = 0.12; }
      }
    }
    for (const k of this.keypads) {
      if (!vis[k.sector]) continue;
      const p = k.pos, n = k.n; frame(n);
      box(MAT.steel, p, n, 0, 0, 0.03, 0.22, 0.32, 0.06, [0.55, 0.56, 0.6]);
      const flash = this === Puzzles && this.flashT > 0 && Math.sin(t * 30) > 0;
      const lamp = k.open ? [0.2, 1.4, 0.3] : flash ? (this.flashOk ? [0.2, 1.4, 0.3] : [1.6, 0.2, 0.15]) : this.active === k ? [0.5, 0.8, 0.5] : [0.08, 0.12, 0.08];
      box(MAT.screen, p, n, 0, 0.11, 0.065, 0.16, 0.05, 0.01, [0.3, 0.6, 0.3], lamp);
      for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) box(MAT.paint, p, n, -0.05 + q * 0.05, 0.05 - r * 0.05, 0.065, 0.038, 0.035, 0.012, [0.85, 0.85, 0.82]);
      // the safe's door, hinged on its left edge, with a dial and a handle
      if (k.safe) this.drawSafe(k.safe);
    }
    // the gas cabinets, a lamp on each door: red while it is sealed, green when it lets go
    for (const c of this.cabinets) {
      if (!vis[c.sector]) continue; this.drawSafe(c.safe); const on = !c.zone.off;
      box(MAT.screen, c.safe.pos, c.safe.n, 0, 0.42, -0.2, 0.09, 0.05, 0.05, on ? [1, 0.2, 0.15] : [0.2, 1, 0.3], on ? [1.6, 0.18, 0.1] : [0.2, 1.4, 0.3]);
    }
  },
  // a safe's (or a cabinet's) door on its left edge, with a dial, a handle and a hazard strip
  drawSafe(S2) {
    const R = RenderQueue, sn = S2.n; V3.set(_pz.u, 0, 1, 0); V3.cross(_pz.r, _pz.u, sn); V3.normalize(_pz.r, _pz.r);
    const a = S2.ang, ca = Math.cos(a), sa = Math.sin(a), r = _pz.r;
    V3.set(_pz.a, ca * r[0] + sa * sn[0], 0, ca * r[2] + sa * sn[2]); V3.set(_pz.b, -sa * r[0] + ca * sn[0], 0, -sa * r[2] + ca * sn[2]);
    const hx = S2.pos[0] - r[0] * 0.38, hz = S2.pos[2] - r[2] * 0.38;
    const part = (mat, u, v, w, sx, sy, sz, col) => {
      V3.set(_pz.p, hx + _pz.a[0] * u + _pz.b[0] * w, S2.pos[1] + v, hz + _pz.a[2] * u + _pz.b[2] * w);
      const q = R.push('box', mat, true); if (q) { basisMatrix(q.model, _pz.p, _pz.a, _pz.u, _pz.b, sx, sy, sz); if (col) { q.tint[0] = col[0]; q.tint[1] = col[1]; q.tint[2] = col[2]; } }
    };
    part(MAT.steel, 0.38, 0, 0.02, 0.76, 0.7, 0.05, [0.62, 0.64, 0.7]);
    part(MAT.rubber, 0.42, 0.05, 0.05, 0.14, 0.14, 0.02, null);
    part(MAT.steel, 0.42, 0.05, 0.065, 0.03, 0.12, 0.015, [1.1, 1.1, 1.1]);
    part(MAT.steel, 0.64, -0.12, 0.06, 0.04, 0.2, 0.03, [1.1, 1.1, 1.1]);
    part(MAT.hazard, 0.38, 0.3, 0.046, 0.7, 0.04, 0.01, null);
  }
};
const _pz = { r: V3.create(), u: V3.create(), p: V3.create(), q: V3.create(), m: M4.create(), a: V3.create(), b: V3.create() };
