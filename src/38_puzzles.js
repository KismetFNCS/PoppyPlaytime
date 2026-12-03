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
//   #6a6e72, keypad lamp green #3cd25a when it opens, red #dc3a2a for a wrong code. Calendar paper #efe6cf,
//   header #7a2a1e, ink #3a3026, red pencil #c0281e; clock rim #2a2622, face #ece4d2, hands #1a1612.
// =====================================================================================
const SMOKE_SECTORS = [1, 7, 8, 13, 14, 15];
// each keypad is a different puzzle:
//   CIPHER   (Fabrication Line) a glow-ink key, A=1 B=2 ... I=9, and a word scrawled under it: spell the word
//            in numbers. HIDE = 8 9 4 5
//   CALENDAR (Sunken Toybox) a calendar page on the wall, one date circled in red, "the day the lights went
//            out": the month, then the day. OCTOBER 31 = 1 0 3 1
//   CLOCK    (Executive Suite) a big office clock, stopped dead; "every clock in here stopped when he left":
//            the hour, then the minutes. 9:47 = 0 9 4 7
const KEYPAD_ROOMS = [[7, 'cipher', '8945', 14, 'TIN WHISTLE'], [13, 'calendar', '1031', 15, 'GLASS MARBLE EYE'], [15, 'clock', '0947', 16, 'OLIVER\'S DRAWING']];
const KEYPAD_TIPS = {
  cipher: ['A is one, B is two... Somebody wrote a word under that letter key in glow-ink. Turn it into numbers, bud!', 'WRONG CODE - letters are numbers here: A=1, B=2... find the glow-ink word with the blacklight [B]'],
  calendar: ['A calendar with one day circled in red. The month, then the day - four numbers, I bet.', 'WRONG CODE - the circled day on the calendar: the month (two numbers), then the day'],
  clock: ['Every clock in this office stopped at the same time. Hours, then minutes...?', 'WRONG CODE - read the stopped clock: the hour (two numbers), then the minutes']
};

const Puzzles = {
  shutoffs: [], keypads: [], target: null, active: null, entry: '', flashT: 0, flashOk: false, said: {},
  tmp: V3.create(), tmp2: V3.create(), hit: { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null },

  // the nearest wall from (x, y, z) along (dx, dz): where it is and which way it faces
  wall(x, y, z, dx, dz, max) {
    V3.set(this.tmp, x, y, z); V3.set(this.tmp2, dx, 0, dz);
    if (!Physics.raycast(this.tmp, this.tmp2, max || 20, LAYER.SOLID, this.hit)) return null;
    return { x: this.hit.point[0], z: this.hit.point[2], nx: -dx, nz: -dz, d: this.hit.t };
  },
  // called once the level geometry is built (the walls can be found with rays)
  place(L) {
    this.shutoffs.length = 0; this.keypads.length = 0;
    const kinds = ['valve', 'switch', 'button'];
    SMOKE_SECTORS.forEach((S, i) => {
      const sec0 = Level.sectors[S]; if (!sec0) return; const sec = sec0.core || sec0;
      const cx = (sec.min[0] + sec.max[0]) / 2, len = sec.max[2] - sec.min[2];
      const zc = sec.min[2] + len * 0.45, hz = Math.min(2.4, len * 0.12);
      // how far the floor really runs across at that point
      const wl = this.wall(cx, 1.0, zc, -1, 0), wr = this.wall(cx, 1.0, zc, 1, 0);
      if (!wl || !wr) return;
      const zone = { sector: S, x0: wl.x + 0.3, z0: zc - hz, x1: wr.x - 0.3, z1: zc + hz, off: false, ctl: null };
      // the shut-off: on the left-hand wall, a couple of metres before the cloud on the way in
      const zs = zone.z1 + 2.0, w = this.wall(cx, 1.3, zs, -1, 0) || this.wall(cx, 1.3, zs, 1, 0);
      if (!w || Level.sectorAt(w.x + w.nx * 0.5, zs) !== S) return;
      zone.ctl = { kind: kinds[i % 3], sector: S, pos: V3.create(w.x + w.nx * 0.12, 1.3, zs), n: V3.create(w.nx, 0, w.nz), t: 0, busy: false, zone };
      // the vent grates feeding it
      zone.grates = [[zone.x0 + (zone.x1 - zone.x0) * 0.3, zc], [zone.x0 + (zone.x1 - zone.x0) * 0.7, zc + hz * 0.4]];
      GAS_ZONES.push(zone);
      this.shutoffs.push(zone.ctl);
    });
    for (const [S, type, code, c, label] of KEYPAD_ROOMS) {
      const sec0 = Level.sectors[S]; if (!sec0) continue; const sec = sec0.core || sec0;
      const cx = (sec.min[0] + sec.max[0]) / 2, len = sec.max[2] - sec.min[2], zk = sec.min[2] + len * 0.72;
      const w = this.wall(cx, 1.4, zk, 1, 0) || this.wall(cx, 1.4, zk, -1, 0);
      if (!w || Level.sectorAt(w.x + w.nx * 0.6, zk) !== S) continue;
      const kp = { sector: S, type, code, open: false, pos: V3.create(w.x + w.nx * 0.05, 1.4, zk), n: V3.create(w.nx, 0, w.nz), wrong: 0, clue: null };
      // the cage: against the same wall, a little further along
      const cz = zk - 1.4, inX = w.x + w.nx * 0.55;
      const C = L.cage(S, Math.min(w.x + w.nx * 0.1, w.x + w.nx * 1.0), cz - 0.45, Math.max(w.x + w.nx * 0.1, w.x + w.nx * 1.0), cz + 0.45, 1.6, null, null, true);
      C.kp = kp; kp.cage = C;
      PICKUP_SPOTS.push({ kind: 'collect', c, label, sector: S, pos: [inX, 0.05, cz], lockIf: 'keypad:' + this.keypads.length });
      // the clue, on the opposite wall
      const o = this.wall(cx, 1.6, zk + 3, -w.nx, 0);
      if (o) {
        const yaw = Math.atan2(-o.nx, o.nz);
        if (type === 'cipher') UV_SECRETS.push({ sector: S, pos: [o.x + o.nx * 0.03, 1.9, zk + 3], yaw, lines: ['A1  B2  C3  D4  E5', 'F6  G7  H8  I9', 'WHAT YOU SHOULD DO:', 'H   I   D   E'] });
        else {
          kp.clue = { pos: V3.create(o.x + o.nx * 0.03, 1.75, zk + 3), n: V3.create(o.nx, 0, o.nz) };
          UV_SECRETS.push({ sector: S, pos: [w.x + w.nx * 0.03, 2.05, zk + 0.9], yaw: Math.atan2(-w.nx, w.nz), lines: type === 'calendar' ? ['THE DAY THE LIGHTS WENT OUT', 'MONTH  -  THEN THE DAY'] : ['EVERY CLOCK STOPPED WHEN HE LEFT', 'HOUR  -  THEN THE MINUTES'] });
        }
      }
      this.keypads.push(kp);
    }
  },
  // the calendar page and the stopped clock, painted once onto canvases
  assets: {},
  clueAsset(type) {
    if (this.assets[type] !== undefined) return this.assets[type];
    if (typeof Gear === 'undefined' || !Gear.canvasQuad || !Renderer.gl) return null;
    const cv = document.createElement('canvas'), c = cv.getContext('2d');
    if (type === 'calendar') {
      cv.width = 360; cv.height = 460;
      c.fillStyle = '#efe6cf'; c.fillRect(0, 0, 360, 460);
      c.fillStyle = '#7a2a1e'; c.fillRect(0, 0, 360, 70);
      c.fillStyle = '#efe6cf'; c.font = 'bold 34px Georgia, serif'; c.textAlign = 'center'; c.fillText('OCTOBER  1958', 180, 48);
      c.fillStyle = '#3a3026'; c.font = 'bold 15px Georgia, serif';
      ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((d, i) => c.fillText(d, 30 + i * 50, 96));
      c.font = '20px Georgia, serif';
      for (let d = 1; d <= 31; d++) { const k = d + 2, col = k % 7, row = (k / 7) | 0; c.fillText(String(d), 30 + col * 50, 130 + row * 52); }
      // the 31st, circled hard in red pencil, and a scrawl under the grid
      const k = 33, cx = 30 + (k % 7) * 50, cy = 124 + ((k / 7) | 0) * 52;
      c.strokeStyle = '#c0281e'; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, cy, 22, 18, -0.2, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(cx + 1, cy - 1, 24, 17, 0.15, 0, Math.PI * 1.7); c.stroke();
      c.fillStyle = '#c0281e'; c.font = 'italic 19px Georgia, serif'; c.fillText('the lights went out', 180, 445);
    } else {
      cv.width = 300; cv.height = 300;
      c.fillStyle = '#2a2622'; c.beginPath(); c.arc(150, 150, 148, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ece4d2'; c.beginPath(); c.arc(150, 150, 130, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2a2622'; c.font = 'bold 26px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let h = 1; h <= 12; h++) { const a = h / 12 * Math.PI * 2; c.fillText(String(h), 150 + Math.sin(a) * 104, 150 - Math.cos(a) * 104); }
      for (let m = 0; m < 60; m++) { const a = m / 60 * Math.PI * 2, r0 = m % 5 ? 122 : 116; c.fillRect(150 + Math.sin(a) * r0 - 1, 150 - Math.cos(a) * r0 - 1, 2, 2); }
      // stopped at 9:47: a crack across the glass
      const hand = (a, len, wdt) => { c.strokeStyle = '#1a1612'; c.lineWidth = wdt; c.lineCap = 'round'; c.beginPath(); c.moveTo(150, 150); c.lineTo(150 + Math.sin(a) * len, 150 - Math.cos(a) * len); c.stroke(); };
      hand((9 + 47 / 60) / 12 * Math.PI * 2, 64, 8); hand(47 / 60 * Math.PI * 2, 98, 5);
      c.fillStyle = '#1a1612'; c.beginPath(); c.arc(150, 150, 8, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(60, 70); c.lineTo(140, 140); c.lineTo(200, 160); c.lineTo(250, 230); c.moveTo(140, 140); c.lineTo(120, 220); c.stroke();
    }
    this.assets[type] = Gear.canvasQuad(cv, 'clue-' + type, 0.15, false);
    return this.assets[type];
  },
  isOpen(i) { const k = this.keypads[i]; return !!(k && k.open); },
  reset() {
    for (const z of GAS_ZONES) z.off = false;
    for (const c of this.shutoffs) { c.t = 0; c.busy = false; }
    for (const k of this.keypads) { k.open = false; k.wrong = 0; }
    this.active = null; this.entry = ''; this.target = null;
  },
  prompt() {
    if (this.active) return 'KEYPAD  [ ' + (this.entry + '____').slice(0, 4).split('').join(' ') + ' ]   type the code   [E] step away';
    const T = this.target; if (!T) return '';
    if (T.kp) return '[E] USE THE KEYPAD';
    return T.kind === 'valve' ? '[E] TURN THE VALVE' : T.kind === 'switch' ? '[E] THROW THE SWITCH' : '[E] PRESS THE BUTTON';
  },
  update(dt, use) {
    const e = Player.eyePos, f = Renderer.camFwd, sec = Streaming.current;
    this.flashT = Math.max(0, this.flashT - dt);
    // the shut-offs turning
    for (const c of this.shutoffs) if (c.busy) {
      c.t = Math.min(1, c.t + dt / (c.kind === 'button' ? 0.35 : 1.3));
      if (c.kind === 'valve' && gameRng() < dt * 6) sfx('creak', c.pos);
      if (c.t >= 1) {
        c.busy = false; c.zone.off = true;
        sfx(c.kind === 'button' ? 'power' : 'steamBurst', c.pos); sfx('click', c.pos);
        GrabPack.showHint('THE RED SMOKE DIES AWAY');
        if (!Dialogue.busy()) Dialogue.say('THIMBLE', c.kind === 'valve' ? 'Righty tighty! The smoke\'s thinning out.' : c.kind === 'switch' ? 'That did it - the vents are shutting down!' : 'Big red button! I LOVE a big red button.');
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
          K.open = true; this.flashOk = true; this.flashT = 1; sfx('power', K.pos); sfx('doorStart', K.pos);
          GrabPack.showHint('ACCESS GRANTED - the cage lifts'); this.active = null; this.entry = '';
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
    for (const k of this.keypads) if (k.sector === sec && !k.open && !this.said[k.code] && Math.hypot(e[0] - k.pos[0], e[2] - k.pos[2]) < 5) {
      this.said[k.code] = true;
      Dialogue.say('THIMBLE', 'A keypad on that cage. ' + KEYPAD_TIPS[k.type][0]);
    }
    if (use && this.target) {
      if (this.target.kp) { this.active = this.target.kp; this.entry = ''; sfx('uiClick'); }
      else { this.target.busy = true; sfx(this.target.kind === 'button' ? 'click' : 'lever', this.target.pos); }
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
        // a yellow housing with a big red dome button that goes down
        box(MAT.paint, p, n, 0, 0, 0.06, 0.32, 0.32, 0.12, [1.3, 1.05, 0.2]);
        at(p, n, 0, 0, 0.14 - c.t * 0.05);
        const b = R.push('sphere', MAT.paint, true); if (b) { basisMatrix(b.model, _pz.p, _pz.r, _pz.u, n, 0.1, 0.1, 0.06); b.tint[0] = 1.3; b.tint[1] = 0.16; b.tint[2] = 0.12; }
      }
    }
    for (const k of this.keypads) {
      if (!vis[k.sector] || !k.clue) continue;
      const A = this.clueAsset(k.type); if (!A) continue;
      const n = k.clue.n; V3.set(_pz.u, 0, 1, 0); V3.cross(_pz.r, n, _pz.u); V3.scale(_pz.q, n, -1);
      const w = k.type === 'calendar' ? 0.72 : 0.62, h = k.type === 'calendar' ? 0.92 : 0.62;
      basisMatrix(_pz.m, k.clue.pos, _pz.r, _pz.u, _pz.q, w, h, 1);
      AssetQueue.push(A, _pz.m, false);
    }
    for (const k of this.keypads) {
      if (!vis[k.sector]) continue;
      const p = k.pos, n = k.n; frame(n);
      box(MAT.steel, p, n, 0, 0, 0.03, 0.22, 0.32, 0.06, [0.55, 0.56, 0.6]);
      const flash = this === Puzzles && this.flashT > 0 && Math.sin(t * 30) > 0;
      const lamp = k.open ? [0.2, 1.4, 0.3] : flash ? (this.flashOk ? [0.2, 1.4, 0.3] : [1.6, 0.2, 0.15]) : this.active === k ? [0.5, 0.8, 0.5] : [0.08, 0.12, 0.08];
      box(MAT.screen, p, n, 0, 0.11, 0.065, 0.16, 0.05, 0.01, [0.3, 0.6, 0.3], lamp);
      for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) box(MAT.paint, p, n, -0.05 + q * 0.05, 0.05 - r * 0.05, 0.065, 0.038, 0.035, 0.012, [0.85, 0.85, 0.82]);
    }
  }
};
const _pz = { r: V3.create(), u: V3.create(), p: V3.create(), q: V3.create(), m: M4.create() };
