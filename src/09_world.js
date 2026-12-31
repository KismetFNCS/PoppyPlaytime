// =====================================================================================
// WORLD SYSTEMS: particles, light flicker, doors, steam vents, triggers, sector streaming.
// =====================================================================================

const PARTICLE_MAX = 900;
const PKIND = { SPARK: 0, STEAM: 1, DUST: 2, DEBRIS: 3, EMBER: 4, FLAME: 5, PUFF: 6 };
// which of the sprite shader's looks each kind wears (see VS_PARTICLE), and floats per sprite vertex
const PLOOK = [2, 1, 0, 3, 5, 4, 1];
const SPRITE_F = 17;

const Particles = {
  pool: makePool(PARTICLE_MAX, () => ({
    pos: V3.create(), vel: V3.create(), life: 0, max: 1, size: 0.1, grow: 0, color: V3.create(), alpha: 1,
    rot: 0, spin: 0, kind: 0, drag: 0, gravity: 0, additive: true, seed: 0, lit: V3.create(1, 1, 1), litT: 0
  })),
  count: 0,
  dustAcc: 0,
  tmp: V3.create(),

  clear() { this.pool.clear(); this.count = 0; },

  spawn(kind, x, y, z) {
    const p = this.pool.spawn();
    if (!p) return null;
    V3.set(p.pos, x, y, z); V3.set(p.vel, 0, 0, 0);
    p.kind = kind; p.life = 0; p.rot = gameRng() * 6.28; p.spin = (gameRng() - 0.5) * 2; p.seed = gameRng(); p.litT = 0;
    switch (kind) {
      case PKIND.SPARK:
        p.max = 0.3 + gameRng() * 0.6; p.size = 0.006 + gameRng() * 0.006; p.grow = 0; p.alpha = 1; p.additive = true;
        { const h = 0.7 + gameRng() * 0.5; V3.set(p.color, 11.0 * h, 4.6 * h, 1.1 * h); } p.drag = 0.9; p.gravity = 9.8; break;
      case PKIND.STEAM:
        p.max = 1.2 + gameRng() * 0.9; p.size = 0.14; p.grow = 0.62; p.alpha = 0.32; p.additive = false; p.spin *= 0.4;
        V3.set(p.color, 0.3, 0.315, 0.33); p.drag = 1.7; p.gravity = -1.1; break;
      case PKIND.DUST:
        p.max = 4 + gameRng() * 4; p.size = 0.012 + gameRng() * 0.01; p.grow = 0; p.alpha = 0.6; p.additive = true;
        V3.set(p.color, 0.35, 0.33, 0.3); p.drag = 0.2; p.gravity = -0.01; break;
      case PKIND.DEBRIS:
        p.max = 1.6 + gameRng() * 1.4; p.size = 0.012 + gameRng() * gameRng() * 0.045; p.grow = 0; p.alpha = 1; p.additive = false; p.spin *= 7;
        { const h = 0.05 + gameRng() * 0.13; V3.set(p.color, h * 1.12, h, h * 0.86); } p.drag = 0.25; p.gravity = 9.8; break;
      case PKIND.EMBER:
        p.max = 0.9 + gameRng() * 1.1; p.size = 0.022 + gameRng() * 0.014; p.grow = -0.006; p.alpha = 1; p.additive = true;
        V3.set(p.color, 7.0, 2.6, 0.5); p.drag = 0.8; p.gravity = -0.7; break;
      case PKIND.FLAME:
        p.max = 0.35 + gameRng() * 0.3; p.size = 0.16 + gameRng() * 0.12; p.grow = 0.12; p.alpha = 0.9; p.additive = true; p.spin = 0;
        V3.set(p.color, 2.6, 2.4, 2.2); p.drag = 1.2; p.gravity = -2.2; break;
      case PKIND.PUFF:
        p.max = 1.3 + gameRng() * 1.2; p.size = 0.12; p.grow = 0.42; p.alpha = 0.34; p.additive = false; p.spin *= 0.4;
        V3.set(p.color, 0.42, 0.38, 0.33); p.drag = 2.6; p.gravity = -0.05; break;
    }
    return p;
  },

  // sparks, debris, embers, steam, flame or dust thrown out from a point. Anything that breaks raises a little dust
  burst(pos, n, type) {
    const kind = type === 'spark' ? PKIND.SPARK : type === 'debris' ? PKIND.DEBRIS : type === 'ember' ? PKIND.EMBER : type === 'flame' ? PKIND.FLAME : type === 'dust' ? PKIND.PUFF : PKIND.STEAM;
    for (let i = 0; i < n; i++) {
      const p = this.spawn(kind, pos[0], pos[1], pos[2]);
      if (!p) return;
      const sp = kind === PKIND.SPARK ? 1.5 + gameRng() * gameRng() * 8 : kind === PKIND.DEBRIS ? 1.2 + gameRng() * 4 : kind === PKIND.FLAME ? 0.3 + gameRng() * 0.7 : kind === PKIND.PUFF ? 0.4 + gameRng() * 1.4 : 0.6 + gameRng() * 1.8;
      V3.set(p.vel, (gameRng() - 0.5) * 2, gameRng() * 1.4 - 0.2, (gameRng() - 0.5) * 2);
      V3.normalize(p.vel, p.vel);
      V3.scale(p.vel, p.vel, sp);
      if (kind === PKIND.STEAM || kind === PKIND.PUFF || kind === PKIND.FLAME) V3.addScaled(p.pos, p.pos, p.vel, 0.05 + gameRng() * 0.06);
    }
    if (kind === PKIND.DEBRIS && n >= 8) this.burst(pos, Math.min(10, Math.round(n / 4)), 'dust');
  },

  // how much light falls on a puff or a chip: the lamps round it, your torch, a little of the dark. Done a few times a
  // second for each, not every frame
  light(p) {
    let r = 0.1, g = 0.1, b = 0.105; const L = Lights.visible, P = p.pos;
    for (let i = 0; i < L.count && i < 18; i++) {
      const l = L.items[i]; if (l.own) continue; const dx = l.pos[0] - P[0], dy = l.pos[1] - P[1], dz = l.pos[2] - P[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz), k = 1 - d / l.radius;
      if (k <= 0) continue; const w = k * k * l.current * 0.5; r += l.color[0] * w; g += l.color[1] * w; b += l.color[2] * w;
    }
    if (Player.flashOn) {
      const e = Player.cam.eye, f = Renderer.camFwd, dx = P[0] - e[0], dy = P[1] - e[1], dz = P[2] - e[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, c = (dx * f[0] + dy * f[1] + dz * f[2]) / d;
      if (c > 0.86 && d < 16) { const w = smoothstep(0.86, 0.97, c) * (1 - d / 16) * 0.55; r += w; g += w * 0.96; b += w * 0.9; }
    }
    const m = Math.max(r, g, b), k = m > 1.5 ? 1.5 / m : 1; V3.set(p.lit, r * k, g * k, b * k);
  },

  update(dt, camPos) {
    // ambient dust motes around the camera (visible inside the flashlight cone)
    this.dustAcc += dt * 18;
    while (this.dustAcc > 1) {
      this.dustAcc -= 1;
      const p = this.spawn(PKIND.DUST, camPos[0] + (gameRng() - 0.5) * 8, camPos[1] + (gameRng() - 0.5) * 3, camPos[2] + (gameRng() - 0.5) * 8);
      if (p) V3.set(p.vel, (gameRng() - 0.5) * 0.08, (gameRng() - 0.5) * 0.05, (gameRng() - 0.5) * 0.08);
    }
    let n = 0;
    const items = this.pool.items;
    for (let i = 0; i < items.length; i++) {
      const p = items[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.max) { p.active = false; continue; }
      p.vel[1] -= p.gravity * dt;
      const k = Math.exp(-p.drag * dt);
      p.vel[0] *= k; p.vel[1] *= k; p.vel[2] *= k;
      V3.addScaled(p.pos, p.pos, p.vel, dt);
      // the floor: sparks skip off it, chips clatter and stop turning
      if (p.pos[1] < 0.02 && p.vel[1] < 0) { p.pos[1] = 0.02; p.vel[1] *= p.kind === PKIND.SPARK ? -0.45 : -0.3; p.vel[0] *= 0.6; p.vel[2] *= 0.6; if (p.kind === PKIND.DEBRIS) p.spin *= 0.4; }
      p.size = Math.max(0.004, p.size + p.grow * dt);
      p.rot += p.spin * dt;
      if (!p.additive) { p.litT -= dt; if (p.litT <= 0) { p.litT = 0.12 + p.seed * 0.1; this.light(p); } }
      n++;
    }
    this.count = n + Lights.haloCount();
  },

  // Writes 6 vertices per sprite: center(3) corner(3: x, y, rot) color(4) size(1) look(3) velocity(3). Returns the count.
  writeStream(out) {
    SpriteWriter.out = out; SpriteWriter.n = 0;
    const items = this.pool.items;
    for (let i = 0; i < items.length && SpriteWriter.n < PARTICLE_MAX; i++) {
      const p = items[i];
      if (!p.active) continue;
      const t = p.life / p.max, look = PLOOK[p.kind];
      const fade = p.kind === PKIND.DUST ? Math.sin(t * Math.PI) : look === 1 ? smoothstep(0, 0.12, t) * (1 - smoothstep(0.55, 1, t)) : look === 3 ? 1 - smoothstep(0.8, 1, t) : look === 4 ? smoothstep(0, 0.15, t) * (1 - t) : look === 5 ? (1 - t) * (0.65 + 0.35 * Math.sin(p.seed * 40 + p.life * 23)) : 1 - t * t;
      const a = p.alpha * fade, c = p.color, l = p.lit;
      if (p.additive) SpriteWriter.put(p.pos[0], p.pos[1], p.pos[2], c[0], c[1], c[2], -a, p.size, p.rot, look, p.seed, t, p.vel);
      else SpriteWriter.put(p.pos[0], p.pos[1], p.pos[2], c[0] * l[0], c[1] * l[1], c[2] * l[2], a, p.size, p.rot, look, p.seed, t, p.vel);
    }
    if (Ending.st) FinaleArt.sprites();   // (the fires of the finale)
    Lights.writeHalos(PARTICLE_MAX);
    return SpriteWriter.n;
  }
};
// Allocation-free sprite emitter shared by particles and light halos.
const SpriteWriter = {
  out: null, n: 0,
  put(x, y, z, r, g, b, a, size, rot, look, seed, age, vel) {
    const out = this.out;
    for (let v = 0; v < 6; v++) {
      const o = (this.n * 6 + v) * SPRITE_F;
      out[o] = x; out[o + 1] = y; out[o + 2] = z;
      out[o + 3] = QUAD_CORNERS[v * 2]; out[o + 4] = QUAD_CORNERS[v * 2 + 1]; out[o + 5] = rot;
      out[o + 6] = r; out[o + 7] = g; out[o + 8] = b; out[o + 9] = a; out[o + 10] = size;
      out[o + 11] = look || 0; out[o + 12] = seed || 0; out[o + 13] = age || 0;
      out[o + 14] = vel ? vel[0] : 0; out[o + 15] = vel ? vel[1] : 0; out[o + 16] = vel ? vel[2] : 0;
    }
    this.n++;
  }
};
const QUAD_CORNERS = new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);

// ---------- lights: flicker models + visible list for the renderer ----------
const Lights = {
  visible: { items: [], count: 0 },
  threatPos: V3.create(0, -100, 0), threatLevel: 0, globalDim: 1, blackout: 0,
  // soft fill carried with the camera so the gauntlets read when the flashlight points past them
  viewFill: { pos: V3.create(), color: hexToLinear(LIGHTING.flashColor), current: 0, base: 0.55, radius: 1.3, scatter: 0, fixture: 'none', sector: 0 },
  // red glow from the gas inside the Spoolwright's ribcage (linear RGB, deep red)
  // violet glow from Mister Thimble's eye while your flashlight is off (linear RGB)
  thimbleGlow: { pos: V3.create(), color: new Float32Array([1.0, 0.78, 0.5]), current: 0, base: 1.0, radius: 4.5, scatter: 0.15, fixture: 'none', sector: 0 },
  // short-lived light flashes (clamp sparks, shocks, Thimble's grounding burst)
  pulses: Array.from({ length: 8 }, () => ({ pos: V3.create(), color: new Float32Array(3), current: 0, base: 0, radius: 3, scatter: 0.2, fixture: 'none', sector: 0, t: 0, dur: 0, flicker: 0, alive: false })),
  pulse(pos, r, g, b, radius, intensity, dur, flicker) {
    let L = this.pulses[0];
    for (const p of this.pulses) { if (!p.alive) { L = p; break; } if (p.t / p.dur > L.t / L.dur) L = p; }
    V3.copy(L.pos, pos); L.color[0] = r; L.color[1] = g; L.color[2] = b;
    L.radius = radius; L.base = intensity; L.dur = dur; L.t = 0; L.flicker = flicker || 0; L.alive = true;
    L.sector = Level.sectorAt(pos[0], pos[2]);
  },
  // Posie's glowing teal left eye (linear RGB, teal)
  dollGlow: { pos: V3.create(), color: new Float32Array([0.1, 0.85, 0.8]), current: 0, base: 0.7, radius: 2.4, scatter: 0.3, fixture: 'none', sector: 0 },
  monsterGlow: { pos: V3.create(), color: new Float32Array([1.0, 0.07, 0.04]), current: 0, base: 1.8, radius: 2.8, scatter: 0.25, fixture: 'none', sector: 0 },
  update(dt, time, sectorVisible) {
    const list = this.visible;
    list.count = 0; if (Game.isGameplay()) Cine.light(list, dt);
    // two passes: the lamps of the sector you are standing in first, then the ones seen through its doorways (the
    // renderer stops at the quality preset's light budget, so a busy neighbour must not crowd out the room you're in)
    const here = Streaming.current, NL = Level.lightEntities.length;
    for (let j = 0; j < NL * 2; j++) {
      const L = Level.lightEntities[j % NL];
      if ((j < NL) !== (L.sector === here)) continue;
      let f = 1;
      switch (L.flicker) {
        case 1: f = noise1(time * 9 + L.phase) > 0.93 ? 0.25 : 0.96 + 0.04 * noise1(time * 60 + L.phase); break;
        case 2: { const n = noise1(time * 14 + L.phase); f = n > 0.2 ? 1 : n > -0.3 ? 0.1 : 0.55 + 0.45 * noise1(time * 80 + L.phase); break; }
        case 3: f = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(time * 4.2 + L.phase), 2); break;
        default: f = 1;
      }
      // the creature's presence browns out nearby lamps
      const dThreat = V3.dist(L.pos, this.threatPos);
      if (dThreat < 9) f *= 1 - this.threatLevel * (1 - dThreat / 9) * (0.5 + 0.5 * noise1(time * 30 + L.phase));
      if (L.pulse > 0) { f += L.pulse; L.pulse = Math.max(0, L.pulse - dt * 2); }
      L.current = L.enabled ? L.base * f * this.globalDim * (1 - this.blackout) : 0;
      if (sectorVisible[L.sector] && L.current > 0.01) {
        if (list.count >= list.items.length) list.items.push(null);
        list.items[list.count++] = L;
      }
    }
    const nLevel = list.count;
    const F = this.viewFill;
    F.current = Game.isGameplay() || state === STATE.PAUSED ? F.base : 0;
    if (F.current > 0) {
      V3.copy(F.pos, Player.cam.eye);
      V3.addScaled(F.pos, F.pos, Renderer.camUp, 0.08);
      V3.addScaled(F.pos, F.pos, Renderer.camFwd, 0.1);
      if (list.count >= list.items.length) list.items.push(null);
      list.items[list.count++] = F;
    }
    for (const L of this.pulses) {
      if (!L.alive) continue;
      L.t += dt;
      if (L.t >= L.dur) { L.alive = false; continue; }
      const k = 1 - L.t / L.dur;
      L.current = L.base * k * k * (L.flicker ? 0.55 + 0.45 * Math.sign(Math.sin(time * 47 + L.t * 31)) * (gameRng() > 0.3 ? 1 : 0.2) : 1);
      if (!sectorVisible[L.sector]) continue;
      if (list.count >= list.items.length) list.items.push(null);
      list.items[list.count++] = L;
    }
    const DG = this.dollGlow, DD = Cast.doll;
    if (false && DD.eyePos && sectorVisible[DD.sector] && (Game.isGameplay() || state === STATE.PAUSED)) {   // Posie's eye no longer glows
      V3.copy(DG.pos, DD.eyePos); DG.pos[2] += 0; DG.sector = DD.sector;
      DG.current = DG.base * (0.85 + 0.15 * Math.sin(time * 1.3)) * (1 - DD.blink * 0.8);
      if (list.count >= list.items.length) list.items.push(null);
      list.items[list.count++] = DG;
    }
    const TG = this.thimbleGlow, TP = Cast.plush;
    if (TP.mode === 'FOLLOW' && !TP.hidden && !Player.flashOn && sectorVisible[TP.sector] && Game.isGameplay()) {
      V3.set(TG.pos, TP.pos[0], 1.05, TP.pos[2]); TG.sector = TP.sector;
      TG.current = TG.base * (0.9 + 0.1 * Math.sin(time * 3));
      if (list.count >= list.items.length) list.items.push(null);
      list.items[list.count++] = TG;
    }
    const G = this.monsterGlow;
    const killing = Monster.kill.on && state === STATE.JUMPSCARE;
    if (Monster.visible && !Assets.slot('monster') && (Game.isGameplay() || killing)) {
      // during the kill the red glow sits between its face and yours, lighting the hands and the spike
      if (killing) { V3.copy(G.pos, Player.cam.eye); V3.addScaled(G.pos, G.pos, Renderer.camFwd, 0.55); G.pos[1] += 0.25; } else { Monster.bodyPoint(G.pos, 0, 2.0 + (Monster.riseNow || 0) * 0.6, -0.95); }
      // (his lamp: pale and warm; the burnt one still glows red from the inside)
      const C = G.color, z = killing || Monster.ruined; C[0] = 1; C[1] = z ? 0.07 : 0.78; C[2] = z ? 0.04 : 0.42; G.base = z ? 1.8 : 0.8;
      // (the drill: a work light on the bit instead, going red as it goes in)
      if (killing && Drill.on) { const b = Drill.bore; C[1] = 0.6 - 0.45 * b; C[2] = 0.36 - 0.3 * b; G.base = 1.15 + 0.7 * b + 1.6 * Drill.far; V3.copy(G.pos, Player.cam.eye); V3.addScaled(G.pos, G.pos, Drill.F, 2.0 * Drill.far); G.pos[1] += 0.7 * Drill.far; V3.addScaled(G.pos, G.pos, Drill.F, 0.12); V3.addScaled(G.pos, G.pos, Drill.Rt, 0.2); G.pos[1] += 0.34; }
      G.sector = Level.sectorAt(G.pos[0], G.pos[2]);
      G.current = sectorVisible[G.sector] ? G.base * (0.8 + 0.25 * Math.sin(time * 4.3) + 0.1 * Math.sin(time * 11)) : 0;
      if (G.current > 0) {
        if (list.count >= list.items.length) list.items.push(null);
        list.items[list.count++] = G;
      }
    }
    // nearest first: the renderer stops at the preset's light budget, so on a big floor the lamps round you must
    // win over the far ones (the view fill, the glows and pulses always; the sector you are in ahead of what you
    // see through its doorways). Distance is to the edge of each lamp's reach, so a lamp you stand inside leads
    const it = list.items, E = Player.cam.eye;
    for (let i = 0; i < list.count; i++) {
      const L = it[i];
      L.sortK = i >= nLevel ? -1 : (L.sector === here ? 0 : 1e4) + Math.max(0, Math.hypot(L.pos[0] - E[0], L.pos[1] - E[1], L.pos[2] - E[2]) - L.radius);
    }
    for (let i = 1; i < list.count; i++) { const L = it[i]; let j = i - 1; while (j >= 0 && it[j].sortK > L.sortK) { it[j + 1] = it[j]; j--; } it[j + 1] = L; }
  },
  haloCount() {
    let n = 0;
    for (let i = 0; i < this.visible.count; i++) if (this.visible.items[i].fixture !== 'none') n++;
    return n;
  },
  writeHalos(max) {
    for (let i = 0; i < this.visible.count && SpriteWriter.n < max; i++) {
      const L = this.visible.items[i];
      if (L.fixture === 'none') continue;
      const k = L.current * 0.05;
      const size = L.fixture === 'cage' ? 0.55 : L.fixture === 'bulb' ? 0.35 : 0.9;
      const lift = L.fixture === 'tubeX' || L.fixture === 'tubeZ' ? 0.12 : 0;
      SpriteWriter.put(L.pos[0], L.pos[1] + lift, L.pos[2], L.color[0] * k, L.color[1] * k, L.color[2] * k, -1, size, 0);
    }
  },
  // Fixture meshes are submitted to the render queue (emissive tube scales with current intensity)
  submitFixtures(sectorVisible) {
    for (let i = 0; i < Level.lightEntities.length; i++) {
      const L = Level.lightEntities[i];
      if (!sectorVisible[L.sector] || L.fixture === 'none') continue;
      const p = L.pos, e = L.current * 0.18;
      if (L.fixture === 'tubeX' || L.fixture === 'tubeZ') {
        const ax = L.fixture === 'tubeX';
        let it = RenderQueue.trs('box', MAT.steel, p[0], p[1] + 0.17, p[2], 0, 0, 0, ax ? 1.6 : 0.3, 0.08, ax ? 0.3 : 1.6, false);
        it = RenderQueue.trs('box', MAT.rubber, p[0], p[1] + 0.1, p[2], 0, 0, 0, ax ? 1.45 : 0.09, 0.07, ax ? 0.09 : 1.45, false);
        if (it) { it.emis[0] = L.color[0] * e * 4; it.emis[1] = L.color[1] * e * 4; it.emis[2] = L.color[2] * e * 4; }
      } else if (L.fixture === 'cage') {
        let it = RenderQueue.trs('sphereLow', MAT.rubber, p[0], p[1], p[2], 0, 0, 0, 0.12, 0.14, 0.12, false);
        if (it) { it.emis[0] = L.color[0] * e * 6; it.emis[1] = L.color[1] * e * 6; it.emis[2] = L.color[2] * e * 6; }
        RenderQueue.trs('torus', MAT.steel, p[0], p[1], p[2], 0, 0, 0, 0.15, 0.4, 0.15, false);
        RenderQueue.trs('cylLow', MAT.steel, p[0], p[1] - 0.2, p[2], 0, 0, 0, 0.07, 0.06, 0.07, false);
      } else if (L.fixture === 'bulb') {
        const it = RenderQueue.trs('sphereLow', MAT.rubber, p[0], p[1], p[2], 0, 0, 0, 0.07, 0.07, 0.07, false);
        if (it) { it.emis[0] = L.color[0] * e * 6; it.emis[1] = L.color[1] * e * 6; it.emis[2] = L.color[2] * e * 6; }
      }
    }
  }
};

// ---------- doors ----------
const _dw = { a: V3.create(), b: V3.create() };
const Doors = {
  submitShutterX(d) {
    const H = d.height, bottom = d.open * H, h = H - bottom, w = d.b - d.a, cz = (d.a + d.b) / 2;
    if (h > 0.02) {
      RenderQueue.trs('box', MAT.rustIron, d.line, bottom + h / 2, cz, Math.PI / 2, 0, 0, w, h, d.thick * 0.6);
      for (let y = bottom + 0.15; y < H; y += 0.32) RenderQueue.trs('box', MAT.steel, d.line, y, cz, Math.PI / 2, 0, 0, w + 0.02, 0.05, d.thick * 0.75, false);
    }
  },
  update(dt) {
    for (const d of Level.doors) {
      const prev = d.open;
      const speed = d.target < d.open && d.slam ? d.slamSpeed : d.speed;
      if (d.open < d.target) d.open = Math.min(d.target, d.open + speed * dt);
      else if (d.open > d.target) d.open = Math.max(d.target, d.open - speed * dt);
      const moving = d.open !== prev;
      if (moving && !d.moving) sfx(d.key || d.style ? 'doorOpenWood' : d.slam ? 'doorSlam' : 'doorStart', doorCenter(d));
      if (!moving && d.moving && !d.key && !d.style) sfx('doorStop', doorCenter(d));
      if (d.rattle > 0) d.rattle = Math.max(0, d.rattle - dt);
      d.moving = moving;
      if (d.open >= d.target) d.slam = false;
      const c = d.collider;
      c.min[1] = d.open * d.height;
      c.enabled = d.open < 0.97;
    }
  },
  setOpen(id, open, slam) {
    const d = Level.doorById(id);
    if (!d) return;
    d.target = open ? 1 : 0;
    d.slam = !!slam;
    if (open) EventBus.emit(EV.DOOR_OPEN, d.a, 0, d.line, 0, 0);
  },
  // a keyed door is an office door: a panelled wooden door with a brass handle that swings open on its hinges
  submitOffice(d) {
    const R = RenderQueue, H = d.height, w = d.b - d.a, th = d.open * 1.75 + (d.rattle > 0 ? Math.sin(d.rattle * 90) * 0.012 : 0);
    const base = d.axis === 'z' ? 0 : -Math.PI / 2, yaw = base + th;
    const hx = d.axis === 'z' ? d.a : d.line, hz = d.axis === 'z' ? d.line : d.a;
    const ux = Math.cos(yaw), uz = -Math.sin(yaw), nx = -Math.sin(yaw), nz = -Math.cos(yaw);
    const at = (o, s, y, n) => { o[0] = hx + ux * s + nx * n; o[1] = y; o[2] = hz + uz * s + nz * n; return o; };
    at(_dw.a, w / 2, H / 2, 0);
    let it = R.trs('box', MAT.wood, _dw.a[0], _dw.a[1], _dw.a[2], yaw, 0, 0, w, H, 0.07); if (it) { it.tint[0] = 0.85; it.tint[1] = 0.68; it.tint[2] = 0.52; }
    // raised panels on both faces
    for (const n of [-0.04, 0.04]) for (const [py, ph] of [[H * 0.72, H * 0.36], [H * 0.27, H * 0.38]]) { at(_dw.a, w / 2, py, n); it = R.trs('box', MAT.wood, _dw.a[0], _dw.a[1], _dw.a[2], yaw, 0, 0, w * 0.72, ph, 0.02); if (it) { it.tint[0] = 0.7; it.tint[1] = 0.55; it.tint[2] = 0.42; } }
    // a frosted glass pane with the office lettering band, and the brass lever handle and keyhole plate
    for (const n of [-0.05, 0.05]) {
      at(_dw.a, w * 0.82, 1.0, n); it = R.trs('box', MAT.copper, _dw.a[0], _dw.a[1], _dw.a[2], yaw, 0, 0, 0.06, 0.2, 0.012); if (it) { it.tint[0] = 1.5; it.tint[1] = 1.15; it.tint[2] = 0.5; }
      at(_dw.a, w * 0.82, 1.04, n * 1.6); at(_dw.b, w * 0.69, 1.04 - (d.rattle > 0 ? Math.abs(Math.sin(d.rattle * 60)) * 0.04 : 0), n * 1.6);
      it = R.seg('cylLow', MAT.copper, _dw.a, _dw.b, 0.014); if (it) { it.tint[0] = 1.5; it.tint[1] = 1.15; it.tint[2] = 0.5; }
      at(_dw.a, w * 0.82, 0.93, n * 1.3); R.trs('box', MAT.rubber, _dw.a[0], _dw.a[1], _dw.a[2], yaw, 0, 0, 0.012, 0.035, 0.01, false);
    }
    for (const y of [0.3, H - 0.3]) { at(_dw.a, 0.02, y, 0); R.trs('cyl', MAT.copper, _dw.a[0], _dw.a[1], _dw.a[2], 0, 0, 0, 0.018, 0.08, 0.018); }
  },
  // a ward door: two leaves hinged on the jambs, swinging the same way (d.swing: -1 the other way). Each leaf a
  // cream-painted panel with steel kick plates low on both faces, a round wired-glass porthole in a chrome ring,
  // and a chrome push plate by its meeting edge
  submitWard(d) {
    const R = RenderQueue, H = d.height, w = d.b - d.a, lw = w / 2 - 0.01, th = d.open * 1.45 + (d.rattle > 0 ? Math.sin(d.rattle * 90) * 0.02 : 0);
    const sw = d.swing || 1, tx = d.axis === 'z' ? 1 : 0, tz = d.axis === 'z' ? 0 : 1, nx = d.axis === 'z' ? 0 : sw, nz = d.axis === 'z' ? -sw : 0;
    for (let k = 0; k < 2; k++) {
      const s = k === 0 ? 1 : -1, c = Math.cos(th), sn = Math.sin(th);
      const ux = tx * s * c + nx * sn, uz = tz * s * c + nz * sn, yaw = Math.atan2(-uz, ux);
      const hx = d.axis === 'z' ? (k === 0 ? d.a : d.b) : d.line, hz = d.axis === 'z' ? d.line : (k === 0 ? d.a : d.b);
      // (fx, fz: the leaf's face normal)
      const fx = -uz, fz = ux;
      const at = (u, n) => { _dw.a[0] = hx + ux * u + fx * n; _dw.a[2] = hz + uz * u + fz * n; return _dw.a; };
      at(lw / 2, 0);
      let it = R.trs('box', MAT.enamel, _dw.a[0], H / 2, _dw.a[2], yaw, 0, 0, lw, H - 0.02, 0.05); if (it) { it.tint[0] = 0.86; it.tint[1] = 0.92; it.tint[2] = 0.84; }
      for (const n of [-0.028, 0.028]) {
        at(lw / 2, n); R.trs('box', MAT.chrome, _dw.a[0], 0.17, _dw.a[2], yaw, 0, 0, lw - 0.04, 0.3, 0.006, false);
        at(lw * 0.5, n * 1.1);
        it = R.trs('sphereLow', MAT.screen, _dw.a[0], 1.6, _dw.a[2], yaw, 0, 0, 0.16, 0.16, 0.012, false); if (it) { it.tint[0] = 0.55; it.tint[1] = 0.62; it.tint[2] = 0.6; }
        at(lw * 0.5, n * 1.15); R.trs('torus', MAT.chrome, _dw.a[0], 1.6, _dw.a[2], yaw, Math.PI / 2, 0, 0.17, 0.08, 0.17, false);
        at(lw - 0.14, n * 1.1); R.trs('box', MAT.chrome, _dw.a[0], 1.15, _dw.a[2], yaw, 0, 0, 0.1, 0.32, 0.008, false);
      }
      // the wire mesh in the glass (two strands each way)
      for (const n of [-0.03, 0.03]) for (const o of [-0.06, 0.06]) {
        at(lw * 0.5 + o, n); R.trs('box', MAT.steel, _dw.a[0], 1.6, _dw.a[2], yaw, 0, 0, 0.004, 0.3, 0.004, false);
        at(lw * 0.5, n); R.trs('box', MAT.steel, _dw.a[0], 1.6 + o, _dw.a[2], yaw, 0, 0, 0.3, 0.004, 0.004, false);
      }
    }
  },
  submit(sectorVisible) {
    for (const d of Level.doors) {
      if (!sectorVisible[d.sectorA] && !sectorVisible[d.sectorB]) continue;
      if (d.key) { this.submitOffice(d); continue; }
      if (d.style === 'ward') { this.submitWard(d); continue; }
      // shutters on x-axis lines are drawn turned a quarter so they sit in their wall
      if (d.axis === 'x') { this.submitShutterX(d); continue; }
      const H = d.height, bottom = d.open * H, h = H - bottom;
      const w = d.b - d.a, cx = (d.a + d.b) / 2;
      if (h > 0.02) {
        RenderQueue.trs('box', MAT.rustIron, cx, bottom + h / 2, d.line, 0, 0, 0, w, h, d.thick * 0.6);
        // ribbed slats every 0.3 m
        for (let y = bottom + 0.15; y < H; y += 0.32) RenderQueue.trs('box', MAT.steel, cx, y, d.line, 0, 0, 0, w + 0.02, 0.05, d.thick * 0.75, false);
        const it = RenderQueue.trs('box', MAT.hazard, cx, bottom + 0.09, d.line, 0, 0, 0, w + 0.03, 0.18, d.thick * 0.8);
        if (it && d.locked) { it.emis[0] = 0.8; it.emis[1] = 0.05; it.emis[2] = 0.02; }
      }
      // roll drum above the opening
      const r = 0.16 + d.open * 0.22;
      const it2 = RenderQueue.push('cyl', MAT.steel, true);
      if (it2) M4.compose(it2.model, d.a, H + r + 0.05, d.line, 0, 0, -Math.PI / 2, r, w, r);
    }
  }
};
function doorCenter(d) { if (d.axis === 'x') { _dc[0] = d.line; _dc[2] = (d.a + d.b) / 2; } else { _dc[0] = (d.a + d.b) / 2; _dc[2] = d.line; } _dc[1] = 1.5; return _dc; }
const _dc = V3.create();

// ---------- steam vents ----------
const Steam = {
  update(dt, time) {
    for (const s of Level.steam) {
      // frozen by the ICE CONDUIT: capped in ice, no jet, until it thaws
      if (s.frozenT > 0) { s.frozenT -= dt; s.burst = damp(s.burst, 0, 12, dt); continue; }
      const t = ((time + s.phase) % s.period + s.period) % s.period;
      const on = s.active && t < s.period * s.duty;
      s.burst = damp(s.burst, on ? 1 : 0, 10, dt);
      if (s.burst > 0.2) {
        s.emitAcc += dt * 26 * s.burst;
        while (s.emitAcc > 1) {
          s.emitAcc -= 1;
          const p = Particles.spawn(PKIND.STEAM, s.pos[0] + (gameRng() - 0.5) * 0.3, s.pos[1] + 0.1, s.pos[2] + (gameRng() - 0.5) * 0.3);
          if (p) V3.set(p.vel, (gameRng() - 0.5) * 0.8, 4.5 + gameRng() * 2.5, (gameRng() - 0.5) * 0.8);
        }
        // scald the player standing in the jet
        const pp = Player.body.pos;
        if (Math.abs(pp[0] - s.pos[0]) < 0.75 && Math.abs(pp[2] - s.pos[2]) < 0.75 && pp[1] < 2.2) Player.scald(s.pos, dt);
      }
    }
  },
  setAll(active) { for (const s of Level.steam) s.active = active; }
};

// ---------- triggers ----------
const Triggers = {
  update(pos) {
    for (const t of Level.triggers) {
      if (t.once && t.fired) continue;
      const inside = pos[0] >= t.min[0] && pos[0] <= t.max[0] && pos[2] >= t.min[2] && pos[2] <= t.max[2];
      if (inside && !t.fired) { t.fired = true; Game.action(t.action); }
      else if (!inside && !t.once) t.fired = false;
    }
  }
};

// ---------- sector streaming: portal visibility through open doors ----------
const Streaming = {
  visible: new Uint8Array(24), current: 0,
  update(pos) {
    const s = Level.sectorAt(pos[0], pos[2]);
    if (s >= 0) this.current = s;
    this.visible.fill(0);
    this.visible[this.current] = 1;
    // flood through open portals (two hops so long sight lines through consecutive doors work)
    for (let hop = 0; hop < 2; hop++) {
      for (const d of Level.portals) {
        if (d.open < 0.02 || d.sectorA === d.sectorB) continue;
        if (this.visible[d.sectorA] && !this.visible[d.sectorB]) this.visible[d.sectorB] = 2;
        else if (this.visible[d.sectorB] && !this.visible[d.sectorA]) this.visible[d.sectorA] = 2;
      }
      for (let i = 0; i < this.visible.length; i++) if (this.visible[i] === 2) this.visible[i] = 1;
    }
    return this.visible;
  },
  forceAll(on) { this.visible.fill(on ? 1 : 0); }
};
