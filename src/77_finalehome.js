// =====================================================================================
// THE FINALE in Sunnyside Home (75_finale.js runs it: st 20-25 of Ending; 76_finaleart.js draws it).
//   20 THE FALL out of the broken dome. 21 THE COURTYARD: Oliver, out of the wreck of himself, on his elbows across
//   the glass. 22 THE WAY OUT: Posie has you by the shoulders, and the whole place comes down over you. 23 WAKING UP
//   in the spring bed: yellow sleeves, black gloves, the hand mirror. 24 the walk to the mirror on the wall. 25 all
//   of them, behind you, in the glass. Black. The credits.
// =====================================================================================
FIN.bed = [-26.35, -387.2]; FIN.sit = [-25.95, 1.36, -387.2]; FIN.glass = [-18.55, -386.9];

Object.assign(Ending, {
  ol: null, ps5: null, block: null, mir5: null, wk: null,
  // the courtyard as it is after the fall: the dome broken, the wreck of him on its back in the middle of it
  set5() {
    const M = Monster, H = FIN.hulk; FinaleArt.hole5 = 1; this.alarm(5); this.fl5.forEach((l, i) => { l.base = i === 2 ? 3.4 : 2.6; });
    LowerLab.proto(H[0], H[1], H[2], 0.95); M.active = M.visible = true; M.bossHold = true; M.airborne = true; M.lean = 1.42; M.hunch = 0.5; M.jaw = 0.8; M.tuck = 0.9; M.groundAt = () => 0; Ruin.reset(); Ruin.dark = 1; Ruin.head.own = true; Ruin.head.pitch = 0.5; Ruin.head.yaw = 0.5; Ruin.head.roll = 0.35; for (let i = 0; i < 3; i++) Ruin.veins[i] = 1;
    this.ol = { x: -15.2, y: 0.9, z: -369.9, yaw: -0.05, pitch: -1.0, roll: 0, hide: true }; this.ps5 = null; this.block = null; this.pilV = 0; this.crawlD = 0;
  },
  hulkStill() { const M = Monster; M.active = M.visible = false; M.hideBody = true; /* (FinaleArt.wreck draws him) */ M.bossHold = true; M.speed = 0; M.airborne = true; M.lean = 1.42; V3.copy(M.pos, FIN.hulk); M.armReach = 0; M.spineJerk = 0; M.shrug = 0; Ruin.dark = 1; Ruin.eyeK = 0; },

  // ---------------------------------------------------------------- 20: the fall
  s20(dt, t) {
    const at = s => this.at(s), L = FIN.land, f0 = 0.55, T1 = 1.5, u = clamp((t - f0) / T1, 0, 1), K = this.look;
    if (!this.b) { this.beat('fall'); this.set5(); Monster.visible = false; Player.flashOn = false; Lens.crack(1.1); this.say20 = 0; }
    const x = lerp(-12.9, L[0], u), y = lerp(20.9, 0.3, u * u), z = lerp(-369.4, L[1], u);
    this.pov(x, y, z, V3.set(K, lerp(-13.7, -14, u), 27, lerp(-368.2, -368.6, u)), 1, 0.5 + t * 0.75); Cine.fov = 86; Cine.shake = Math.max(Cine.shake, 0.9);
    if (t < f0) this.black(1, dt); else if (u < 1) this.black(1 - (t - f0) / 0.22, dt);
    if (at(f0)) { sfx('glassShatter', null); sfx('collapse', V3.set(this.a, -14, 21, -368)); }
    if (t > f0 && t < f0 + T1 && gameRng() < dt * 40) FinaleArt.chunk(x + (gameRng() - 0.5) * 5, y + 1 + gameRng() * 3, z + (gameRng() - 0.5) * 5, 0, -8 * u, 0, 0.05 + gameRng() * 0.2, 0, gameRng() < 0.7 ? MAT.enamel : MAT.steel);
    if (at(f0 + 1.0)) { sfx('crash', V3.set(this.a, ...FIN.hulk)); sfx('metalCrush', this.a); }
    if (at(f0 + T1)) { sfx('thump', null); sfx('crash', null); sfx('boneCrack', null); this.quake(1); Renderer.post.flash = 0.6; Renderer.post.flashTint[0] = Renderer.post.flashTint[1] = Renderer.post.flashTint[2] = 1; Particles.burst(V3.set(this.a, x, 0.1, z), 20, 'debris'); }
    if (t > f0 + T1 + 0.06) { this.black(1, dt); Cine.roll = 0; }
    if (at(2.9)) sfx('earRing', null); if (at(3.3) || at(4.4) || at(5.5)) sfx('heartbeat', null); if (at(4.0)) sfx('glassScrape', V3.set(this.a, -16, 0.2, -372));
    if (t > 6.0) this.go(21);
  },

  // ---------------------------------------------------------------- 21: the courtyard
  s21(dt, t) {
    const L = FIN.land, T = Game.time, O = this.ol, K = this.look, at = s => this.at(s); let b = this.b, k = this.bt;
    if (!b) {
      if (!FinaleArt.hole5) this.set5(); Monster.visible = false; FinaleArt.scorch.length = 0;
      this.run([
        { b: 'still', wait: 4.2 }, { b: 'stir', wait: 3.4 }, { b: 'out', wait: 3.0 }, { b: 'crawl', wait: 5.6 },
        { b: 'point', say: [['SPOOLWRIGHT', '(his own voice, small) You. You were supposed to be in the room. With the others. That day.'], ['SPOOLWRIGHT', '(his own voice, small) They all stayed. Your friends stayed. You should have died with them.']], wait: 0.5 },
        { b: 'hit', wait: 2.6 },
        { b: 'stop', say: [['MARIGOLD', 'That\'s enough. Oliver. STOP.']], wait: 1.9 },
        { b: 'love', say: [['SPOOLWRIGHT', '(his own voice, breaking) Posie... you\'re all the family I ever had. I did all of this for you. I love you.']], wait: 1 },
        { b: 'cold', say: [['MARIGOLD', 'No. You love somebody you made up. She lives in your head, and she never once told you no.']], wait: 1.6 },
        { b: 'beg', say: [['SPOOLWRIGHT', '(his own voice, breaking) Don\'t... don\'t make me go by myself. Please. It\'s dark. Posie, I don\'t like the dark.']], wait: 1 },
        { b: 'turn', say: [['MARIGOLD', '...I know you don\'t.']], wait: 1.6 },
        { b: 'dark', wait: 4.4 }, { fn() { this.go(22); } }
      ]); this.tickQ(0); b = this.b; k = this.bt;
    }
    this.hulkStill(); this.rumble5(dt, 0.4);
    const s0 = smoothstep(0, 3, t), br = Math.sin(T * 1.5) * 0.012; Lens.soft = 1 - smoothstep(0.5, 5, t); Lens.tun = 0.34 * (1 - smoothstep(1, 7, t)) + 0.05;
    if (b === 'still' && k < 2.4) this.black(1 - k / 2.4, dt);
    // ---- him
    const P = this.ps5; let yawTo = 0;
    const lie = (x, y, z, pitch) => { O.tip = 0; O.x = x; O.y = y; O.z = z; O.pitch = pitch; };
    O.hide = false; O.hr = Math.sin(T * 1.1) * 0.06; O.cy = O.cr = 0; O.tl = O.tr = 0; O.kl = O.kr = 0; O.sp = 0.06;
    const tremble = Math.sin(T * 31) * 0.012 + Math.sin(T * 19) * 0.01, edge = [-15.2, 0.72, -371.54];
    if (b === 'still') { lie(-15.2, 0.25, -370.5, -0.75); O.r = O.l = null; O.hide = true; }
    else if (b === 'stir') {
      // the ribs give, twice; then a small hand over the edge of them, and another
      if (k > 0.5 && k - dt <= 0.5 || k > 1.3 && k - dt <= 1.3) { sfx('metalHit', V3.set(this.a, ...edge)); sfx('creak', this.a); Particles.burst(this.a, 10, 'spark'); this.quake(0.08); }
      const u = smoothstep(1.4, 3.2, k), g = smoothstep(1.7, 2.1, k), g2 = smoothstep(2.4, 2.8, k); lie(-15.2, 0.22 + 0.14 * u, -370.6 - 0.08 * u, lerp(-1.25, -0.72, u)); O.hide = k < 1.35; O.cp = 0.25; O.hp = 0.5 * u - 0.2;
      O.r = V3.set(this.c, edge[0] - 0.2, edge[1] - 0.35 * (1 - g) + 0.05 * Math.sin(g * 3.1), edge[2] + 0.12); O.l = V3.set(this.d, edge[0] + 0.24, edge[1] - 0.45 * (1 - g2), edge[2] + 0.12);
      if (k > 2.05 && k - dt <= 2.05 || k > 2.75 && k - dt <= 2.75) sfx('tinSqueak', V3.set(this.a, ...edge));
    } else if (b === 'out') {
      // over the side, head first, and down on to the boards
      const u = smoothstep(0, 1.7, k), v = smoothstep(1.3, 2.3, k); lie(-15.2 + 0.05 * v, lerp(lerp(0.36, 0.76, u), 0.12, v * v), lerp(lerp(-370.68, -371.15, u), -372.0, v), lerp(lerp(-0.72, -1.8, u), -1.57, v)); O.cp = 0.3 + 0.2 * v; O.hp = 0.3 + 0.35 * v; O.tl = -0.2 * u; O.tr = 0.15 * u;
      if (v < 0.4) { O.r = V3.set(this.c, edge[0] - 0.2, lerp(edge[1], 0.45, v), edge[2] - 0.35 * u); O.l = V3.set(this.d, edge[0] + 0.24, lerp(edge[1], 0.38, v), edge[2] - 0.45 * u); } else { O.r = V3.set(this.c, O.x - 0.25, 0.07, O.z - 1.02); O.l = V3.set(this.d, O.x + 0.25, 0.07, O.z - 0.95); }
      if (k > 2.2 && k - dt <= 2.2) { sfx('thump', V3.set(this.a, O.x, 0.1, O.z - 0.8)); sfx('glassScrape', this.a); this.quake(0.06); Particles.burst(this.a, 8, 'debris'); }
    } else {
      // on his elbows over the glass, dragging the rest of him
      if (b === 'crawl') { const v = 0.2 + 0.95 * Math.pow(Math.max(0, Math.sin(k * 3.6)), 1.4); this.crawlD = Math.min(3.42, this.crawlD + v * dt); if (this.at0(k, dt, 0.44, 1.745)) { sfx('glassScrape', V3.set(this.a, O.x, 0.1, O.z - 0.9)); sfx('tinSqueak', this.a); } }
      const d = this.crawlD, st = b === 'stop' && k > 0.95 || b === 'love' || b === 'cold' || b === 'beg' || b === 'turn' || b === 'dark', z = -372.0 - d, x = lerp(-15.15, -15.02, d / 3.42);
      lie(x, 0.12, z, -Math.PI / 2); O.cp = 0.42 + 0.04 * Math.sin(k * 3.6); O.hp = 0.72; O.hy = 0; O.tl = Math.sin(d * 6.3) * 0.16; O.tr = -O.tl; O.roll = Math.sin(d * 6.3) * 0.08;
      const hand = (o, s) => { const u = ((d / 0.52 + (s > 0 ? 0 : 0.5)) % 1), sw = u > 0.68 ? (u - 0.68) / 0.32 : 0, rel = u > 0.68 ? lerp(0.68, 1.04, smoothstep(0, 1, sw)) : 1.04 - 0.36 * (u / 0.68); return V3.set(o, O.x + s * 0.24, 0.06 + 0.12 * Math.sin(sw * Math.PI), O.z - rel); };
      O.r = hand(this.c, 1); O.l = hand(this.d, -1);
      const E = Cine.eye;
      if (b === 'point' || b === 'hit' || b === 'stop' && !st) {
        const u = b === 'point' ? smoothstep(0, 1.1, k) : 1; O.cp = 0.42 + 0.34 * u; O.hp = 0.78; O.roll = -0.1 * u; O.l = V3.set(this.d, O.x - 0.26, 0.07, O.z - 0.8);
        V3.set(this.c, lerp(this.c[0], E[0] + 0.1, u), lerp(0.06, E[1] + 0.06, u) + tremble, lerp(O.z - 0.95, E[2] + 0.5, u) + tremble); O.r = this.c;
        if (b === 'hit') {
          // three blows with no strength left in them
          let h = 0; for (const q of [0.35, 1.05, 1.85]) { const m = k - q; if (m > -0.25 && m < 0.35) h = Math.max(h, m < 0 ? -0.6 * smoothstep(-0.25, -0.08, m) : 1 - smoothstep(0.08, 0.35, m)); if (k >= q && k - dt < q) { sfx('handHitFlesh', null); this.quake(0.14 - q * 0.03); } }
          O.r[2] += h > 0 ? -0.33 * h : -0.25 * h; O.r[1] += 0.12 * Math.max(0, -h) - 0.03 * h;
        }
        if (b === 'stop') { O.hy = 0.5 * smoothstep(0.2, 0.6, k); O.r[1] = lerp(O.r[1], 0.1, smoothstep(0.1, 0.6, k)); }
      } else if (st) {
        // over on his back, twisted, one arm under him: the block took him on the side of the head
        const r = b === 'stop' ? smoothstep(0.95, 1.5, k) : 1, e = b === 'dark' ? smoothstep(0.4, 1.5, k) : 0, m = b === 'beg' ? 1 : b === 'turn' ? 1 - 0.3 * smoothstep(0, 2, k) : 0.55; O.pitch = -Math.PI / 2 * (1 - r); O.roll = 0; O.tip = 1.36 * r; O.yaw = -0.05 - 0.16 * r; O.x += 0.3 * r; O.z += -0.72 * r; O.y = 0.12 + 0.03 * r + 0.05 * Math.sin(r * Math.PI); O.cp = lerp(0.42, 0.22, r); O.cy = -0.2 * r; O.hp = lerp(0.72, 0.04, r) + 0.3 * e; O.hy = -0.38 * r * (1 - e); O.hr = -0.3 * r * (1 - 0.4 * e); O.tl = 0.55 * r; O.kl = -0.9 * r; O.tr = 0.16 * r; O.kr = -0.5 * r;
        const p = P || { x: -12.8, z: -376.4 }; const sx = O.x - 0.56, sz = O.z - 0.04, rx = p.x - sx, rz = p.z - sz, rl = Math.hypot(rx, rz) || 1, q = 0.36 * m * (1 - e);
        O.r = V3.set(this.c, sx + 0.06 + rx / rl * q, lerp(0.07, 0.3 + 0.2 * m, 1 - e) + tremble * (1 - e) * 1.4, sz - 0.12 + rz / rl * q); O.l = V3.set(this.d, sx + 0.12, 0.05, sz - 0.34);
        if (b === 'dark' && k > 1.45 && k - dt <= 1.45) sfx('thump', O.rh || this.a, { vol: 0.3 });
      }
    }
    // ---- her
    if (b === 'stop' && !P) { this.ps5 = { x: -12.3, y: 0, z: -375.4, yaw: 0.6, hy: 0, hp: -0.1, lean: 0 }; }
    const S = this.ps5;
    if (S) {
      const look = Math.atan2(-(O.x - S.x), -(O.z - 0.7 - S.z)); let w = 0;
      if (b === 'stop') { const u = smoothstep(0, 0.9, k); S.x = lerp(-11.4, -12.75, u); S.z = lerp(-375.2, -376.3, u); w = 1 - u; S.yaw = look; S.lean = -0.16 * Math.sin(clamp((k - 0.45) / 0.5, 0, 1) * Math.PI) - 0.04; S.hp = -0.12; }
      else if (b === 'love') { S.yaw += wrapAngle(look - S.yaw) * Math.min(1, dt * 3); S.hp = damp(S.hp, -0.25, 2, dt); S.lean = 0; }
      else if (b === 'cold') { const u = smoothstep(3.6, 5.2, k); S.yaw = look + 2.3 * u; S.hy = -0.55 * u; S.hp = lerp(-0.25, 0.02, u); w = 4 * u * (1 - u) * 0.6; }
      else if (b === 'beg') { S.hy = damp(S.hy, 0.15, 1.2, dt); S.hp = damp(S.hp, -0.2, 1.2, dt); }
      else if (b === 'turn') { S.hy = damp(S.hy, k < 1.8 ? 0.75 : 0, 2, dt); S.hp = damp(S.hp, -0.32, 1.2, dt); }
      else if (b === 'dark') { S.hy = damp(S.hy, 0, 1.4, dt); S.hp = damp(S.hp, -0.45, 1, dt); }
      S.y = Math.abs(Math.sin(t * 11)) * 0.035 * w; S.roll = Math.sin(t * 11) * 0.06 * w;
      if (b === 'stop' && w > 0.05 && Math.abs(Math.sin(t * 11)) < Math.abs(Math.sin((t - dt) * 11)) && Math.abs(Math.sin(t * 11)) < 0.15) sfx('dollTick', V3.set(this.a, S.x, 0.05, S.z));
      // the block: out of her hands, end over end, into the side of his head
      if (b === 'stop' && k > 0.6 && !this.block) { this.block = { p: V3.set(V3.create(), S.x - 0.2, 0.62, S.z), a: 0, t: 0 }; sfx('cloth', this.block.p); }
      const B = this.block; if (B) { B.t += dt; if (B.t < 0.38) { const u = B.t / 0.38, h = O.head || this.a; V3.set(B.p, lerp(S.x - 0.2, h[0] + 0.1, u), lerp(0.62, 0.3, u) + 0.35 * Math.sin(u * Math.PI), lerp(S.z, h[2], u)); B.a += dt * 16; } else if (!B.hit) { B.hit = true; sfx('thump', B.p); sfx('tinSqueak', B.p); sfx('monsterHurt', B.p, { vol: 0.25 }); B.v = V3.set(V3.create(), 0.6, 1.9, -0.7); this.quake(0.05); } else if (!B.rest) { B.v[1] -= 9 * dt; V3.addScaled(B.p, B.p, B.v, dt); B.a += dt * 7; if (B.p[1] < 0.09 && B.v[1] < 0) { B.p[1] = 0.085; if (B.v[1] > -0.8) { B.rest = true; B.a = 0; } else { B.v[1] *= -0.35; B.v[0] *= 0.6; B.v[2] *= 0.6; sfx('metalTap', B.p); } } } }
    }
    // ---- what you see: on your back, your head up off the boards
    const lift = b === 'still' ? smoothstep(2.0, 4.0, k) : 1, ex = L[0], ey = 0.3 + 0.13 * lift + br, ez = L[1] - 0.05 * lift; let rate = 2.2, fov = 66;
    if (b === 'still') { V3.set(K, lerp(-14, -15.3, lift), lerp(19, 1.0, lift), lerp(-369.4, -371.2, lift)); rate = 1.6; }
    else if (b === 'stir') { V3.set(K, -15.35, 0.95, -371.2); fov = 56; }
    else if (b === 'out') { V3.set(K, O.x, Math.max(0.5, O.y), O.z - 0.8); fov = 52; }
    else if (b === 'crawl') { V3.set(K, O.x, 0.36, O.z - 0.9); fov = lerp(54, 62, k / 5); }
    else if (b === 'point' || b === 'hit') { V3.set(K, O.x + 0.02, 0.44, O.z - 0.9); fov = 58; }
    else if (b === 'stop') { if (k < 0.75) V3.set(K, S.x, 0.6, S.z); else V3.copy(K, O.head || K); rate = 5; fov = 56; }
    else if (b === 'love') { if (O.head) V3.set(K, O.head[0] + 0.12, O.head[1] + 0.03, O.head[2]); fov = 40; }
    else if (b === 'cold') { V3.set(K, S.x, 0.62, S.z); fov = 40; rate = 3; }
    else if (b === 'beg') { if (O.head) V3.set(K, O.head[0] + 0.1, O.head[1] + 0.04, O.head[2]); fov = 34; rate = 3; }
    else if (b === 'turn') { V3.set(K, S.x - 0.15, 0.6, S.z); fov = 42; rate = 3; }
    else { if (O.head) V3.set(K, O.head[0] + 0.15, 0.16, O.head[2]); fov = lerp(44, 38, k / 4); }
    this.pov(ex, ey, ez, K, t < 0.1 ? 1 : Math.min(1, dt * rate), 0.1 * Math.sin(T * 0.4) + 0.12); this.fv5 = damp(this.fv5 || 66, fov, 3, dt); Cine.fov = this.fv5; if (t < 0.1) Cine.setLight(2.1, 1.5, [1.0, 0.76, 0.54], [1, 0.45, 0.16]);
    // (the last of its current, jumping about in the open chest)
    if ((b === 'stir' || b === 'out' || b === 'crawl' && k < 2.5) && gameRng() < dt * 5) { V3.set(this.a, -15.2 + (gameRng() - 0.5) * 1.2, 0.95, -370.9 + (gameRng() - 0.5) * 0.4); Lights.pulse(this.a, 1, 0.62, 0.32, 5.5, 2.6, 0.22, 0); if (gameRng() < 0.5) { Particles.burst(this.a, 5, 'spark'); sfx('spark', this.a, { vol: 0.35 }); } }
    if (b === 'dark') Lens.tun = 0.05 + 0.25 * smoothstep(1, 4, k);
  },
  // true each time a clock passes a + n * every
  at0(k, dt, a, every) { return Math.floor((k - a) / every) !== Math.floor((k - dt - a) / every); },
  // the Home coming down: something every few seconds, more and more of it
  rumble5(dt, k) {
    this.boomT -= dt; if (this.boomT > 0) return; this.boomT = lerp(3.4, 0.75, k) * (0.6 + gameRng() * 0.8); const a = gameRng() * 6.28, r = 4 + gameRng() * 9, x = -15 + Math.cos(a) * r, z = -368 + Math.sin(a) * r * 0.8, E = Cine.eye;
    if (Math.hypot(x - E[0], z - E[2]) < 2.6 || this.st === 21 && x > -18.4 && x < -11.2 && z < -369) return; if (gameRng() < 0.3 + 0.5 * k) FinaleArt.chunk(x, 20.5, z, 0, -1, 0, 0.3 + gameRng() * 0.9 * (0.5 + k), 0, gameRng() < 0.4 ? MAT.steel : MAT.concrete);
    sfx(gameRng() < 0.4 ? 'collapse' : gameRng() < 0.5 ? 'pipeGroan' : 'creak', V3.set(this.a, x, 8, z)); this.quake(0.08 + 0.3 * k * gameRng()); if (gameRng() < k) Particles.burst(V3.set(this.a, x, 12, z), 14, 'ember');
  },

  // ---------------------------------------------------------------- 22: the way out
  s22(dt, t) {
    const A = FIN.land, B = FIN.drag, T = Game.time, K = this.look, at = s => this.at(s), F = FinaleArt; let b = this.b, k = this.bt;
    if (!b) {
      if (!F.hole5) this.set5(); Monster.visible = false; Lens.soft = 0; this.dg = 0; this.pilT = -1; this.boomT = 1; const O = this.ol; if (O.hide) { O.hide = false; Object.assign(O, { x: -15.4, y: 0.12, z: -375.3, pitch: 0, yaw: -0.2, tip: 1.36, roll: 0, cp: 0.22, cy: -0.2, hp: 0.34, hy: 0, hr: -0.18, tl: 0.3, kl: -0.5, tr: 0.1, r: V3.set(V3.create(), -15.1, 0.05, -375.9), l: V3.set(V3.create(), -15.7, 0.06, -375.8) }); } else { O.r = V3.copy(V3.create(), O.r || A); O.l = V3.copy(V3.create(), O.l || A); }
      this.run([
        { b: 'lift', say: [['MARIGOLD', 'Up. Up, you have to... all right. All right, I\'ve got you.']], wait: 2.4 },
        { b: 'drag', say: [['MARIGOLD', 'You\'re so heavy... keep your eyes open. Keep them open!']], wait: 4.4 },
        { b: 'fall', say: [['MARIGOLD', 'Look at me. Not up there. At me. Rich, stay with me. You promised to get us out.']], wait: 5.4 },
        { b: 'slur', say: [['MARIGOLD', '(her voice box slurring) Stay... awake... stay with... us...']], wait: 3.2 },
        { b: 'out', wait: 2.6 }, { fn() { this.goto(4); } }
      ]); this.tickQ(0); b = this.b; k = this.bt;
    }
    this.hulkStill(); const how = b === 'lift' ? 0.45 : b === 'drag' ? 0.7 : 1; this.rumble5(dt, how); Cine.shake = Math.max(Cine.shake, 0.22 + 0.3 * how);
    // in heaves, a step at a time
    const hv = Math.pow(Math.max(0, Math.sin(t * 2.9)), 1.6); if (b !== 'lift') this.dg = Math.min(1, this.dg + dt * hv * 0.115); if (b !== 'lift' && this.at0(t, dt, 0.54, Math.PI * 2 / 2.9)) { sfx('cloth', null); sfx('glassScrape', V3.set(this.a, Cine.eye[0], 0.05, Cine.eye[2]), { vol: 0.4 }); }
    const dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, d = this.dg, x = A[0] + dx * d, z = A[1] + dz * d, y = 0.36 + 0.07 * hv + (b === 'lift' ? -0.06 * (1 - smoothstep(0.6, 2, k)) : 0);
    // the pillar: a crack like a gun, and then all of it, over you, very slowly at first
    if (b === 'fall' && this.pilT < 0 && k > 0.5) { this.pilT = 0; sfx('boneCrack', V3.set(this.a, -15, 1, -366)); sfx('metalCrush', this.a); sfx('creak', this.a); this.quake(0.35); Particles.burst(this.a, 24, 'debris'); }
    if (this.pilT >= 0 && F.pil < 1.5) {
      this.pilT += dt; this.pilV += dt * (0.16 + 1.15 * Math.sin(F.pil)); F.pil = Math.min(1.5, F.pil + this.pilV * dt); if (gameRng() < dt * 12) F.chunk(-15 + (gameRng() - 0.5) * 2, 1.4, -366 - gameRng(), (gameRng() - 0.5) * 3, 2, -1, 0.2, 0, MAT.wood);
      if (F.pil >= 1.5) { sfx('collapse', V3.set(this.a, -15, 0.3, -378)); sfx('crash', this.a); sfx('metalCrush', this.a); sfx('thump', null); this.quake(1); for (let i = 0; i < 7; i++) { V3.set(this.a, -14.6 + (gameRng() - 0.5) * 2, 0.4, -368 - i * 2.2); Particles.burst(this.a, 16, 'debris'); Particles.burst(this.a, 8, 'steam'); F.chunk(this.a[0], 0.6, this.a[2], (gameRng() - 0.5) * 6, 3 + gameRng() * 3, (gameRng() - 0.5) * 4, 0.2 + gameRng() * 0.3, 0, MAT.wood); } Lights.pulse(V3.set(this.a, -14.6, 1.2, -380), 1, 0.55, 0.2, 12, 8, 0.8, 0); }
    }
    // Posie, over your head: she bends to you when she talks
    const c = Dialogue.current, talk = c && c.speaker === 'MARIGOLD' && Dialogue.chars < c.text.length ? 1 : 0, q = this.lk5 = damp(this.lk5 || 0, b === 'slur' || b === 'out' ? 1 : b === 'fall' ? 0.75 * (this.pilT > 0.7 && this.pilT < 3 ? 0.15 : 1) : 0.25 + 0.3 * talk, 2.4, dt), yb = Math.atan2(ux, uz);   // (she faces your feet)
    this.ps5 = { x: x + ux * (0.5 - 0.08 * q), y: 0.03 * hv, z: z + uz * (0.5 - 0.08 * q), yaw: yb, hy: Math.sin(T * 2.3) * 0.06, hp: -0.62 - 0.3 * q, lean: -0.22 - 0.2 * q + 0.16 * hv * (b === 'lift' ? 0.4 : 1), roll: Math.sin(t * 2.9) * 0.05 };
    // your eyes: the hole in the roof, the pillar, her
    const pw = this.pw5 = damp(this.pw5 || 0, this.pilT > 0.15 && F.pil < 1.5 ? 1 : 0, 3, dt), el = lerp(lerp(1.0, 1.4, q), 0.62, pw), ax = lerp(-ux, (-15 - x) / 13, pw), az = lerp(-uz, (-366 - z) / 13, pw), al = Math.hypot(ax, az) || 1; V3.set(K, x + ax / al * Math.cos(el) * 3, y + Math.sin(el) * 3, z + az / al * Math.cos(el) * 3);
    this.pov(x, y, z, K, t < 0.1 ? 1 : Math.min(1, dt * 2.6), 0.07 * Math.sin(t * 2.9) + (b === 'lift' ? 0.12 * (1 - smoothstep(0, 2, k)) : 0)); Cine.fov = 78; if (t < 0.1) Cine.setLight(1.2, 1.2, [1.0, 0.72, 0.46], [1, 0.45, 0.16]);
    Lens.tun = b === 'lift' ? 0.12 : b === 'drag' ? 0.12 + 0.05 * Math.sin(t) : b === 'fall' ? 0.2 : b === 'slur' ? 0.25 + 0.5 * smoothstep(0, 5, k) : 0.75 + 0.25 * smoothstep(0, 1.2, k); Lens.soft = b === 'slur' ? 0.25 : b === 'out' ? 0.5 : 0;
    if (b === 'out') { this.black(smoothstep(0.7, 1.8, k), dt); if (this.at0(k, dt, 0.3, 1.1)) sfx('heartbeat', null); } else if (b === 'slur' && this.at0(k, dt, 0.4, 1.2)) sfx('heartbeat', null);
  },

  // ---------------------------------------------------------------- 23: waking up
  setRoom() {
    const F = FinaleArt; F.hole5 = 0; F.pil = 0; this.alarm(0); this.fl5.forEach(l => { l.base = 0; }); Monster.active = Monster.visible = false; Monster.hideBody = false; this.ol = null; this.block = null; Player.flashOn = false; LostPack.gone = true; Gear.handsLost = true; Player.speedMul = 0.42; Player.eyeUp = 0.44;
    const E = Escape, big = (x, z, yaw, lean) => ({ x, z, y: 0, yaw, ph: 0, lean, look: V3.create(), hop: 0 });
    this.wk = { me: { x: FIN.sit[0], y: 0, z: FIN.sit[2], yaw: -Math.PI / 2, bare: true, hip: 0.52, legs: [V3.set(V3.create(), -24.98, 0.62, -387.38), V3.set(V3.create(), -24.96, 0.62, -387.02)], pole: [0, 1, 0], toe: 1.2, l: V3.create(), r: V3.create(), curl: 0 },
      pups: [{ x: -24.1, y: 0, z: -387.75, yaw: 1.2 }, { x: -23.6, y: 0, z: -387.2, yaw: 1.55 }, { x: -24.75, y: 0, z: -388.5, yaw: 0.9 }], hug: big(-21.6, -384.4, 1.15, 0.75), lov: big(-20.6, -388.1, 1.75, 0.8) };
    for (const p of [this.wk.hug, this.wk.lov]) V3.set(p.look, FIN.sit[0], 0, FIN.sit[2]); this.ps5 = { x: -24.3, y: 0.55, z: -386.2, yaw: Math.atan2(2.0, 1.0), hy: 0, hp: 0, lean: 0 }; this.mir5 = null; Lens.vis = 0; this.pushed = 0;
  },
  s23(dt, t) {
    const T = Game.time, K = this.look, at = s => this.at(s); let b = this.b, k = this.bt;
    if (!b) {
      this.setRoom(); this.run([
        { b: 'black', wait: 3.0 },
        { b: 'open', say: [['PUPS', '(in high unison) They\'re waking up! They\'re waking up!']], wait: 3.6 },
        { b: 'near', say: [['MARIGOLD', 'Shh. Give them room. ...Rich? You\'re safe. It\'s over. Take it slowly.']], wait: 1.2 },
        { b: 'sit', wait: 3.0 }, { b: 'hands', wait: 4.6 },
        { b: 'show', say: [['MARIGOLD', 'There\'s something I have to show you. Please don\'t be frightened.']], wait: 0.6 },
        { b: 'mirror', wait: 3.4 },
        { b: 'why', say: [['MARIGOLD', 'There wasn\'t enough of you left to mend. We had the suit. We had one good shell. I had to decide quickly, and I\'m sorry.'], ['MARIGOLD', 'Can you walk? It isn\'t easy, waking up in another body. I should know.']], wait: 0.4 },
        { b: 'push', until() { return this.pushed; }, max: 6 },
        { b: 'smash', wait: 3.0 },
        { b: 'calm', say: [['MARIGOLD', 'It\'s all right! It\'s all right. They\'re only scared. We all were, the first time.'], ['MARIGOLD', 'We\'re here. All of us who are left. We\'re a family, Rich. That\'s what a family does.']], wait: 0.6 },
        { b: 'stand', wait: 2.6 }, { fn() { this.go(24); } }
      ]); this.tickQ(0); b = this.b; k = this.bt;
    }
    const W = this.wk, me = W.me, [bx, bz] = FIN.bed, S = FIN.sit, P = this.ps5, br = Math.sin(T * 1.25) * 0.014, up = b === 'sit' ? smoothstep(0.2, 2.2, k) : ['black', 'open', 'near'].includes(b) ? 0 : 1, sd = b === 'stand' ? smoothstep(0.2, 2.2, k) : 0;
    if (b === 'black') { this.black(1, dt); if (at(0.9) || at(2.0)) sfx('heartbeat', null); if (at(2.3)) sfx('creak', V3.set(this.a, bx, 0.4, bz)); if (at(0.4)) Lens.brT = 3.6; Lens.vis = Math.max(Lens.vis, 0.001); }
    else { Lens.vis = 1; }
    if (b === 'open') { const q = k % 1.9; this.black(k < 1.5 ? 1 - 0.75 * Math.sin(clamp(k / 1.2, 0, 1) * Math.PI) : 1 - (k - 1.5) / 0.9, dt); }
    Lens.soft = b === 'open' ? 0.7 * (1 - smoothstep(1.5, 3.6, k)) : 0;
    // ---- your eyes
    const y0 = 0.74 + br * 0.5 + 0.03 * Math.exp(-k * 1.5) * Math.sin(k * 11) * (b === 'sit' ? 1 : 0), ex = lerp(lerp(bx, S[0], up), -24.2, sd), ey = lerp(lerp(y0, S[1] + br, up), 2.05, sd), ez = lerp(bz, S[2], up); let rate = 2.6, fov = 68;
    if (b === 'black' || b === 'open') V3.set(K, bx + 0.9, 3.4, bz + 0.12 * Math.sin(t * 0.7)); else if (b === 'near') V3.set(K, -24.7, 1.25, -386.55);
    else if (b === 'sit') V3.set(K, -23.4, lerp(1.6, 0.95, up), -387.0); else if (b === 'hands') { V3.set(K, ex + 0.62, ey - 0.27, ez); fov = 62; }
    else if (b === 'show') V3.set(K, P.x, P.y + 0.7, P.z); else if (b === 'mirror' || b === 'why' || b === 'push') { const m = this.mir5; if (m) V3.set(K, lerp(m.p[0], P.x, b === 'why' ? 0.22 : 0.06), m.p[1] + 0.02, lerp(m.p[2], P.z, b === 'why' ? 0.22 : 0.06)); fov = 54; }
    else if (b === 'smash') { if (k < 0.85) V3.set(K, -24.6, 0.5, -388.6); else V3.set(K, -21.2, 1.4, -386.0); rate = 5; } else if (b === 'calm') V3.set(K, k < 5.5 ? P.x : -21.4, k < 5.5 ? P.y + 0.68 : 1.3, k < 5.5 ? P.z : -386.4); else if (b === 'stand') V3.set(K, -17, 1.6, -386.9);
    this.pov(ex, ey, ez, K, t < 0.1 ? 1 : Math.min(1, dt * rate), b === 'sit' ? Math.sin(k * 2.4) * 0.06 * (1 - up) : Math.sin(T * 0.5) * 0.012 + 0.05 * Math.sin(sd * Math.PI)); this.fv5 = t < 0.1 ? 68 : damp(this.fv5, fov, 3, dt); Cine.fov = this.fv5; if (t < 0.1) Cine.setLight(0.9, 0.9, [1.0, 0.86, 0.62], [0.5, 0.62, 0.9]);
    if (b === 'sit' && k > 0.3 && k - dt <= 0.3) { sfx('creak', null); sfx('cloth', null); }
    // ---- your body: the legs along the bed, and the hands coming up in front of you
    const fw = Math.cos(Cine.pitch), H1 = b === 'hands' ? smoothstep(0, 0.9, k) * (1 - smoothstep(4.0, 4.6, k)) : 0, tw = Math.sin(T * 6.1) * 0.006;
    me.x = ex - 0.02; me.z = ez; me.hip = lerp(0.52, 1.06, sd); me.lean = 0; me.curl = b === 'hands' ? ((k > 1.5 && k < 2.2) || (k > 2.9 && k < 3.7) ? 1 : 0) : 0; if (b === 'hands' && (this.at0(k, dt, 1.5, 1.4) && k < 3.2)) sfx('cloth', null);
    me.hideArms = up < 0.5; const rest = (o, q) => V3.set(o, lerp(ex + 0.52, ex + 0.1, sd), lerp(0.66, 0.95, sd), ez + q * lerp(0.36, 0.46, sd));
    for (const q of [-1, 1]) { const o = q > 0 ? me.r : me.l; rest(o, q); V3.lerp(o, o, V3.set(this.d, ex + 0.44, ey - 0.27 + q * 0.012 + tw, ez + q * 0.15), H1); } me.point = H1 > 0.4 ? V3.set(this.f, 0.62, 0.75, 0) : null; if (me.point) V3.normalize(me.point, me.point);
    if (sd > 0) { me.legs = null; me.pole = null; me.toe = 0; } me.show = up > 0.35;
    // ---- hers: up on the crate, then the mirror in her hands
    let py = Math.atan2(-(ex - P.x), -(ez - P.z)); P.yaw += wrapAngle(py - P.yaw) * Math.min(1, dt * 4); P.hp = clamp(Math.atan2(ey - (P.y + 0.7), Math.hypot(ex - P.x, ez - P.z)), -0.5, 0.6) * 0.8; P.hy = Math.sin(T * 0.7) * 0.05; P.lean = b === 'near' ? -0.2 * smoothstep(0, 1.2, k) : b === 'show' ? 0.12 : 0; P.roll = 0;
    const m = this.mir5, mk = b === 'show' ? smoothstep(1.2, 2.4, k) : 1, home = V3.set(this.e, lerp(P.x + 0.1, -25.12, 0.0 + mk), 0.98 + 0.24 * mk, lerp(P.z - 0.1, -386.98, mk));
    if (['show', 'mirror', 'why', 'push'].includes(b)) {
      if (!m) { this.mir5 = { p: V3.copy(V3.create(), home), d: V3.create(), k: 1.15, ux: 0 }; sfx('pickup', home); } const M5 = this.mir5; V3.copy(M5.p, home); M5.p[1] += Math.sin(T * 3.1) * 0.005; V3.set(M5.d, ex - M5.p[0], ey - M5.p[1], ez - M5.p[2]); M5.off = 0.12 * Math.sin(T * 0.6); M5.blank = mk < 0.3;
      if (b === 'show' && mk < 0.2) { M5.d[1] -= 2; }
      if (b === 'mirror' && this.at0(k, dt, 0.8, 1.3)) sfx('heartbeat', null);
      P.x = lerp(-24.3, -24.72, mk); P.y = lerp(0.55, 0.47, mk); P.z = lerp(-386.2, -386.72, mk);
    }
    if (b === 'push') { this.prompt = '[E] PUSH IT AWAY'; if (Input.justPressed.has('KeyE') || Input.mouseJust[0] || Input.padJust(2)) this.pushed = 1; }
    if (b === 'smash') {
      const M5 = this.mir5; if (M5) { if (!M5.v) { M5.v = V3.set(V3.create(), 1.0, 1.9, -3.4); sfx('thump', M5.p); sfx('cloth', null); this.quake(0.12); } M5.v[1] -= 9 * dt; V3.addScaled(M5.p, M5.p, M5.v, dt); M5.ux = (M5.ux || 0) + dt * 9; V3.set(M5.d, Math.cos(k * 9), 0.6, Math.sin(k * 9)); M5.blank = true;
        if (M5.p[1] < 0.12) { V3.copy(this.a, M5.p); sfx('shatter', this.a); sfx('glassShatter', this.a); for (let i = 0; i < 12; i++) FinaleArt.chunk(M5.p[0], 0.15, M5.p[2], (gameRng() - 0.5) * 3, 1 + gameRng() * 2.4, (gameRng() - 0.5) * 3, 0.03 + gameRng() * 0.05, 0, MAT.enamel); this.mir5 = null; } }
      me.r[0] = lerp(me.r[0], ex + 0.7, 1 - smoothstep(0.1, 0.8, k)); me.r[1] = lerp(me.r[1], ey - 0.25, 1 - smoothstep(0.1, 0.8, k)); me.r[2] = lerp(me.r[2], ez - 0.35, smoothstep(0, 0.18, k) * (1 - smoothstep(0.25, 0.9, k)));
      const j = Math.exp(-k * 3) * Math.min(1, k * 14); P.lean = 0.42 * j; P.x = -24.72 + 0.25 * smoothstep(0, 0.4, k); if (k > 0.3 && k - dt <= 0.3) sfx('pipScared', V3.set(this.a, -24, 0.3, -387.8)); if (k > 1.0 && k - dt <= 1.0) sfx('loveyGrowl', V3.set(this.a, W.lov.x, 1.8, W.lov.z)); if (k > 1.5 && k - dt <= 1.5) sfx('loveySnarl', V3.set(this.a, W.hug.x, 1.8, W.hug.z));
      for (const p of W.pups) { p.back = j; p.hop = 0.8 * j; }
    }
    for (const p of [W.hug, W.lov]) p.snarl = b === 'smash' && k > 0.9 || b === 'calm' && k < 2.0;
    this.pups(dt, b === 'open' ? 1 : b === 'smash' ? -1 : 0.25, ex, ey, ez);
    if (sd > 0) { P.x = lerp(P.x, -22.6, sd * 0.1); P.y = Math.max(0, P.y - dt * 0.9); }
  },
  // the pups: they look at you, they bounce when they are glad (glad: 1 very, -1 they shrink back)
  pups(dt, glad, x, y, z) {
    const T = Game.time; this.wk.pups.forEach((p, i) => { const want = Math.atan2(-(x - p.x), -(z - p.z)); p.yaw += wrapAngle(want - p.yaw) * Math.min(1, dt * 5); if (glad >= 0) { p.hop = Math.max(0, Math.sin(T * 8 + i * 2.1)) * glad; p.back = damp(p.back || 0, 0, 2, dt); } p.nod = 0.35 + 0.1 * Math.sin(T * 2 + i); p.tilt = 0.25 * Math.sin(T * 0.9 + i * 2); p.wag = 5 + 12 * Math.max(0, glad); });
  },

  // ---------------------------------------------------------------- 24: on your feet; the mirror is on the far wall
  s24(dt, t) {
    const b = Player.body.pos, W = this.wk, me = W.me, G = FIN.glass, T = Game.time, P = this.ps5;
    if (!this.b) { this.beat('walk'); if (!W) { this.setRoom(); return void (this.b = ''); } V3.set(b, -24.2, 0, -387.2); V3.set(Player.body.vel, 0, 0, 0); Player.yaw = -Math.PI / 2; Player.pitch = -0.02; Player.updateCamera(0); Cine.release(0.4); Lens.vis = 1; Lens.soft = 0; this.objective(); this.wph = 0; this.wst = 0; me.bare = false; me.legs = null; me.pole = null; me.toe = 0; me.point = null; me.l = me.r = null; me.hip = 1.06; me.curl = 1; me.show = true; me.hideArms = false; }
    Player.speedMul = 0.42; Player.eyeUp = 0.44; Player.flashOn = false; Player.crouching = false; const sp = Math.hypot(Player.body.vel[0], Player.body.vel[2]);
    this.wph += sp * dt * 3.1; if (Math.floor(this.wph / Math.PI) !== this.wst) { this.wst = Math.floor(this.wph / Math.PI); sfx('bigStep', V3.set(this.a, b[0], 0.05, b[2])); Player.addTrauma(0.05); }
    this.mine(dt, sp); this.follow24(dt, b, t);
    if (t > 7) this.bark('come', 'MARIGOLD', 'One foot, and then the other. That\'s it. We\'ve got you.');
    if (Math.hypot(b[0] - G[0], b[2] - G[1]) < 1.25 || b[0] > G[0] - 0.35 || t > 45) { this.go(25); V3.copy(this.e0, Player.cam.eye); this.y0 = Player.yaw; }
  },
  // your own body, for the mirror
  mine(dt, sp) { const me = this.wk.me, b = Player.body.pos; me.x = b[0]; me.y = 0; me.z = b[2]; me.yaw = Player.yaw; me.w = damp(me.w || 0, clamp(sp / 1.2, 0, 1), 6, dt); me.ph = this.wph; me.hp = Player.pitch * 0.8; me.hy = 0; me.hr = Math.sin(Game.time * 1.25) * 0.02; me.lean = -0.03 + Math.sin(Game.time * 1.25) * 0.008; me.face = 0.55; },
  // they come along with you to the glass, each to a place of its own behind you
  follow24(dt, b, t) {
    const W = this.wk, P = this.ps5, go = (p, x, z, sp, look) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), m = Math.min(d, sp * dt); if (d > 0.04) { p.x += dx / d * m; p.z += dz / d * m; } p.w = damp(p.w || 0, d > 0.08 ? 1 : 0, 7, dt); p.ph = (p.ph || 0) + m * 0.95; const y = d > 0.3 ? Math.atan2(-dx, -dz) : Math.atan2(-(look[0] - p.x), -(look[2] - p.z)); p.yaw += wrapAngle(y - p.yaw) * Math.min(1, dt * 4); return d; };
    const M = V3.set(this.d, FIN.mirrorX, 0, -386.9), near = clamp((b[0] + 22.6) / 3, 0, 1);
    for (const [p, x, z] of [[W.hug, -21.3, -385.0], [W.lov, -21.15, -388.45]]) { if (near > 0.1) go(p, x, z, 1.5, M); V3.set(p.look, near > 0.6 ? FIN.mirrorX : b[0], 0, near > 0.6 ? -386.9 : b[2]); p.lean = damp(p.lean, 0.62, 1, dt); }
    const d = go(P, lerp(-22.4, -19.55, near), lerp(-386.0, -386.0, near), 1.5, near > 0.6 ? M : b); P.y = Math.max(0, P.y - dt * 1.2) + (d > 0.08 ? Math.abs(Math.sin(t * 11)) * 0.02 : 0); P.lean = 0; P.roll = d > 0.08 ? Math.sin(t * 11) * 0.05 : 0; P.hp = 0.3; P.hy = 0;
    W.pups.forEach((p, i) => { const e = go(p, lerp(-22.8 + i * 0.4, -19.5 - i * 0.12, near), [-387.95, -388.2, -385.75][i] + (1 - near) * 0.1, 1.9, near > 0.6 ? M : b); p.hop = e > 0.1 ? Math.abs(Math.sin(t * 8 + i)) * 0.8 : Math.max(0, Math.sin(t * 5 + i * 2)) * 0.12; p.nod = 0.4; p.tilt = 0.25 * Math.sin(t * 0.9 + i * 2); p.wag = 10; });
  },

  // ---------------------------------------------------------------- 25: the mirror
  s25(dt, t) {
    const G = FIN.glass, k = smoothstep(0, 1.6, t), e = V3.lerp(this.e, this.e0, V3.set(this.v, G[0], 2.06, G[1]), k), b = Player.body.pos, W = this.wk, at = s => this.at(s), T = Game.time; if (!this.b) { this.beat('look'); UI.setObjective(''); }
    V3.set(b, e[0], 0, e[2]); Player.yaw = lerp(this.y0, this.y0 + wrapAngle(-Math.PI / 2 - this.y0), k); Player.pitch = 0; this.wph += dt * 2.6 * (1 - k); this.mine(dt, 0.7 * (1 - k)); this.follow24(dt, V3.set(this.f, G[0], 0, G[1]), t);
    const tilt = smoothstep(3.4, 4.6, t) * (1 - smoothstep(6.2, 7.4, t)); W.me.hr = 0.16 * tilt; W.me.hp = -0.06 * tilt;
    this.pov(e[0], e[1] + Math.sin(T * 1.25) * 0.01, e[2], V3.set(this.look, 2 * FIN.mirrorX - e[0], 2.0, e[2]), t < 0.05 ? 0.2 : Math.min(1, dt * 3.4), 0.1 * tilt); Cine.fov = lerp(75, 60, smoothstep(0.5, 6, t)); if (at(0.02)) Cine.setLight(1.15, 1.0, [1.0, 0.86, 0.62], [0.5, 0.62, 0.9]);
    if (at(3.0)) sfx('cloth', null); if (at(7.2)) Dialogue.say('MARIGOLD', 'There you are.', DLG_FORCE);
    if (at(4.4) || at(5.6) || at(6.8) || at(8.0) || at(9.2)) sfx('heartbeat', null);
    // and out, between one breath and the next
    if (t > 11 && !Dialogue.busy() || t > 16) { this.end(); }
  },
  end() { Dialogue.clear(true); Lens.clear(); Cine.stop(); Player.eyeUp = 0; Player.speedMul = 1; this.st = 0; this.want = 0; this.done = true; Monster.reset(); save('finished', '1'); Renderer.post.fade = Game.fadeIn = 1; setState(STATE.VICTORY); }
});

const FinaleHome = {
  skip(s) {
    const E = Ending; if (s === 20) E.go(21); else if (s === 21) E.go(22); else if (s === 22) E.goto(4); else if (s === 23) { if (!E.wk) E.setRoom(); E.mir5 = null; Lens.vis = 1; E.ps5.y = 0; E.go(24); } else if (s === 25) E.end();
  },
  jump(k) {
    const E = Ending; if (k === 'court') { E.set5(); E.go(21); } else if (k === 'out') { E.set5(); E.go(22); } else if (k === 'mirror') { E.setRoom(); this.skip(23); }
  }
};
