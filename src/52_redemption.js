// ============================================================================================================
// CLARA AND THE PACK TURN. In the escape, Cherubin Clara and the Scythe-Hounds - Samuel and the two other hounds
// of his toy line, Silas and Sadie, all made out of Sunbeam House children - hear the children in the walls and
// turn on the factory. Clara slows the core from the inside (ten more seconds on the clock). The three hounds
// come back small: little toy pups (the player's own model, 'samuel_toy'), silent but for Samuel's few words.
// They drop out of a vent and follow you, hopping along the way you came, and when Harlan's body gets close they
// all fling themselves onto his television and cling on over the screen until he stumbles. Then they hop down
// and come after you again. (Without the toy model it is the old way: Samuel comes down once and pins him.)
// ============================================================================================================
// each pup: how far back along your trail it walks, its tint over the shared model (so the three read apart:
// Samuel as made, Silas a shade darker, Sadie a shade warmer) and its size
// (back and side: where it walks behind you - Samuel first, Silas and Sadie side by side behind him, so you
// see all three when you look round, not one in front of the other two)
const PUPS = [
  { name: 'SAMUEL', back: 1.5, side: 0, tint: [1, 1, 1], s: 1 },
  { name: 'SILAS', back: 2.3, side: -0.4, tint: [0.82, 0.78, 0.76], s: 0.93 },
  { name: 'SADIE', back: 2.3, side: 0.4, tint: [1.05, 0.92, 0.88], s: 0.88 }];

const Redemption = {
  t: 0, said: false, pinned: false, tmp: V3.create(), tmp2: V3.create(),
  pups: [], trail: [], m: M4.create(), scr: { p: V3.create(), n: V3.create(), r: V3.create(), u: V3.create() },
  reset() { this.t = 0; this.said = false; this.pinned = false; this.pups.length = 0; this.trail.length = 0; },
  toy() { return typeof Models !== 'undefined' ? Models.get('samuel_toy') : null; },
  update(dt) {
    const E = typeof Act3 !== 'undefined' ? Act3.escape : null;
    if (Game.stage < 11) { if (this.t) this.reset(); return; }
    if (!E) return;
    this.t += dt;
    this.track();
    if (!this.said && this.t > 6) {
      this.said = true;
      E.t += 10;
      sfx('musicBox', Player.body.pos); sfx('watchTick', Player.body.pos);
      const pups = !!this.toy();
      if (pups) this.spawn();
      Dialogue.say('CHERUB_COLD', '(from a vent above you, the mask gone, her voice clear and grown-up) Rich. We can hear them. All of the Sunbeam House children, in the walls. They want it gone.');
      Dialogue.say('SERAPH', pups ? '(from a little toy pup at your heels - the same deep rumble, and for once the ticking is steady) Sunbeam... House... remembers. We burn it... for them.'
        : '(a deep rumble, and for once the ticking is steady) Sunbeam... House... remembers. We burn it... for them.');
      Dialogue.say('THIMBLE', 'Clara? Samuel? You\'re... helping us?');
      Dialogue.say('CHERUB_COLD', 'Not you. Them. I have slowed the core - ten more seconds. Do not waste them, sweetie. Samuel will deal with the tall one.');
      GrabPack.showHint(pups ? 'CLARA SLOWED THE CORE: +10 s - SAMUEL, SILAS AND SADIE ARE WITH YOU' : 'CLARA SLOWED THE CORE: +10 s');
    }
    // when Harlan's body gets close to you: the pups go for his screen (or, without them, Samuel comes down once)
    const HB = typeof HarlanBody !== 'undefined' ? HarlanBody : null;
    if (this.said && !this.pinned && HB && HB.C && HB.phase === 'HUNT' && HB.grace <= 0 && HB.grabT <= 0 && V3.dist(HB.C.pos, Player.body.pos) < 7.5) {
      this.pinned = true;
      HB.stun = 8; HB.sub = 'STUN';
      Dialogue.clear();
      if (this.pups.length) {
        for (let i = 0; i < this.pups.length; i++) { const P = this.pups[i]; P.mode = 'LEAP'; P.t = -i * 0.14; V3.copy(P.from, P.pos); }
        sfx('cherubFlee', this.pups[0].pos);
        Dialogue.say('SERAPH', '(three little toy hounds fling themselves onto the television and cling on over the screen) ...not... THIS... one.');
        Dialogue.say('USHER', '(the screen hissing under their paws) Samuel - get OFF me - I MADE you -');
        Dialogue.say('SERAPH', 'You... made... ALL of us. Go, little worker. GO.');
        GrabPack.showHint('SAMUEL, SILAS AND SADIE HAVE HARLAN\'S SCREEN COVERED - RUN');
      } else {
        const p = HB.C.pos;
        V3.set(this.tmp, p[0], 1.8, p[2]);
        sfx('seraphLand', this.tmp); Audio.boom(); Player.addTrauma(0.6);
        Particles.burst(this.tmp, 40, 'debris'); Particles.burst(this.tmp, 24, 'spark');
        Lights.pulse(this.tmp, 1, 0.45, 0.3, 9, 6, 0.6, 1);
        Dialogue.say('SERAPH', '(his scythe legs slam down round the television, pinning it to the floor) ...not... THIS... one.');
        Dialogue.say('USHER', '(the screen hissing under the blades) Samuel - get OFF me - I MADE you -');
        Dialogue.say('SERAPH', 'You... made... ALL of us. Go, little worker. GO.');
        GrabPack.showHint('SAMUEL IS HOLDING HARLAN - RUN');
      }
    }
    for (let i = 0; i < this.pups.length; i++) this.updatePup(this.pups[i], i, dt, HB);
  },

  // ---------------------------------------------------------------- the trail you leave (they follow it)
  track() {
    const p = Player.body.pos, T = this.trail, L = T[T.length - 1];
    if (L && Math.hypot(p[0] - L[0], p[2] - L[2]) < 0.3 && Math.abs(p[1] - L[1]) < 0.5) return;
    T.push([p[0], p[1], p[2]]);
    if (T.length > 80) T.shift();
  },
  // the point d metres back along the trail from where you stand (the oldest point, if the trail is shorter)
  trailPoint(out, d) {
    const T = this.trail, p = Player.body.pos;
    let cx = p[0], cy = p[1], cz = p[2];
    for (let i = T.length - 1; i >= 0; i--) {
      const q = T[i], seg = Math.hypot(q[0] - cx, q[2] - cz);
      if (seg >= d && seg > 1e-4) { const k = d / seg; return V3.set(out, cx + (q[0] - cx) * k, cy + (q[1] - cy) * k, cz + (q[2] - cz) * k); }
      d -= seg; cx = q[0]; cy = q[1]; cz = q[2];
    }
    return V3.set(out, cx, cy, cz);
  },

  // where pup P walks: its point on your trail, moved off to its side of the way you went
  walkTo(out, P) {
    const d = P.def;
    this.trailPoint(out, d.back);
    if (!d.side) return out;
    const n = this.trailPoint(this.tmp2, Math.max(0, d.back - 0.4)), dx = n[0] - out[0], dz = n[2] - out[2], L = Math.hypot(dx, dz);
    if (L > 1e-3) { out[0] += -dz / L * d.side; out[2] += dx / L * d.side; }
    return out;
  },
  // ---------------------------------------------------------------- the pups
  spawn() {
    this.pups.length = 0;
    for (let i = 0; i < PUPS.length; i++) {
      const P = { def: PUPS[i], pos: V3.create(), from: V3.create(), vel: V3.create(), yaw: 0, ph: i * 1.7, mv: 0, mode: 'DROP', t: -i * 0.4, cling: 0, landed: false };
      this.walkTo(P.pos, P);
      P.floor = P.pos[1]; P.pos[1] += 3.2;   // out of the vent above you
      const p = Player.body.pos; P.yaw = Math.atan2(-(p[0] - P.pos[0]), -(p[2] - P.pos[2]));
      this.pups.push(P);
    }
  },
  // Harlan's screen, in the world: its middle, the way it faces, its right and its up (through his head bone,
  // as his face card is placed - Models.harlanFace); his head and the way he faces if the model has no face point.
  // His placement is worked out here from where he stands (as HarlanBody.submit does), not taken from the last
  // frame he was drawn in - he may not have been drawn lately
  screen(HB) {
    const S = this.scr, A = Models.get('wanderer'), rig = A && A.rig, C = HB.C, W = this.hm || (this.hm = new Float32Array(16));
    if (rig && rig.face) {
      const c = Math.cos(C.yaw), s = Math.sin(C.yaw);
      W.fill(0); W[0] = c; W[2] = -s; W[5] = 1; W[8] = s; W[10] = c; W[12] = C.pos[0]; W[13] = C.pos[1]; W[14] = C.pos[2]; W[15] = 1;
      const M = rig.mats, o = 2 * 12, f = rig.face;
      const mp = (out, x, y, z, pt) => {
        const bx = M[o] * x + M[o + 3] * y + M[o + 6] * z + (pt ? M[o + 9] : 0), by = M[o + 1] * x + M[o + 4] * y + M[o + 7] * z + (pt ? M[o + 10] : 0), bz = M[o + 2] * x + M[o + 5] * y + M[o + 8] * z + (pt ? M[o + 11] : 0);
        out[0] = W[0] * bx + W[4] * by + W[8] * bz + (pt ? W[12] : 0); out[1] = W[1] * bx + W[5] * by + W[9] * bz + (pt ? W[13] : 0); out[2] = W[2] * bx + W[6] * by + W[10] * bz + (pt ? W[14] : 0);
        return out;
      };
      mp(S.p, f[0], f[1], f[2], true); mp(S.n, 0, 0, -1, false); mp(S.r, 1, 0, 0, false); mp(S.u, 0, 1, 0, false);
    } else {
      const y = C.yaw;
      V3.copy(S.p, HB.head); V3.set(S.n, -Math.sin(y), 0, -Math.cos(y)); V3.set(S.r, Math.cos(y), 0, -Math.sin(y)); V3.set(S.u, 0, 1, 0);
    }
    return S;
  },
  // where pup i holds on: Samuel up on top of the set, looking out at you; Silas and Sadie over the glass,
  // one on each half, facing into it
  spot(out, i, S) {
    if (i === 0) { V3.addScaled(out, S.p, S.u, 0.22); V3.addScaled(out, out, S.n, -0.1); return out; }
    const sd = i === 1 ? -1 : 1;
    V3.addScaled(out, S.p, S.u, -0.3); V3.addScaled(out, out, S.n, 0.17); V3.addScaled(out, out, S.r, sd * 0.13);
    return out;
  },
  updatePup(P, i, dt, HB) {
    P.t += dt;
    const p = Player.body.pos, T = this.tmp;
    switch (P.mode) {
      case 'DROP': {
        if (P.t < 0) return;
        // falling (out of the vent, or off Harlan's screen): a bit of air, then a bounce on landing
        P.vel[1] -= 16 * dt;
        P.pos[0] += P.vel[0] * dt; P.pos[1] += P.vel[1] * dt; P.pos[2] += P.vel[2] * dt;
        P.vel[0] = damp(P.vel[0], 0, 2, dt); P.vel[2] = damp(P.vel[2], 0, 2, dt);
        P.mv = damp(P.mv, 0, 6, dt);
        if (P.pos[1] <= P.floor) {
          P.pos[1] = P.floor;
          if (Math.abs(P.vel[1]) > 2.5) {
            P.vel[1] = -P.vel[1] * 0.3;
            if (!P.landed) {
              P.landed = true;
              sfx('cherubFlee', P.pos);
              V3.set(this.tmp2, P.pos[0], P.pos[1] + 0.3, P.pos[2]);
              Particles.burst(this.tmp2, 14, 'spark'); Particles.burst(this.tmp2, 8, 'dust');
              Lights.pulse(this.tmp2, 1, 0.82, 0.4, 3.5, 4, 0.5, 1);
            }
          } else { P.vel[1] = 0; P.mode = 'FOLLOW'; P.t = 0; }
        }
        return;
      }
      case 'FOLLOW': {
        this.walkTo(T, P);
        const dx = T[0] - P.pos[0], dz = T[2] - P.pos[2], d = Math.hypot(dx, dz);
        // left far behind (a door, a drop): back on your trail
        if (V3.dist(P.pos, p) > 16) { V3.copy(P.pos, T); P.floor = T[1]; return; }
        const sp = Math.min(d * 4, 7.5), step = Math.min(d, sp * dt);
        if (d > 1e-3) { P.pos[0] += dx / d * step; P.pos[2] += dz / d * step; }
        P.pos[1] = damp(P.pos[1], T[1], 10, dt); P.floor = P.pos[1];
        P.mv = damp(P.mv, clamp(step / Math.max(dt, 1e-4) / 3, 0, 1), 8, dt);
        // a hop every half metre or so
        P.ph += step / 0.42 * Math.PI;
        const ty = d > 0.08 ? Math.atan2(-dx, -dz) : Math.atan2(-(p[0] - P.pos[0]), -(p[2] - P.pos[2]));
        P.yaw += wrapAngle(ty - P.yaw) * Math.min(1, dt * 8);
        return;
      }
      case 'LEAP': {
        if (!HB || !HB.C) { P.mode = 'FOLLOW'; return; }
        const S = this.screen(HB), to = this.spot(this.tmp2, i, S);
        if (P.t < 0) { P.yaw += wrapAngle(Math.atan2(-(to[0] - P.pos[0]), -(to[2] - P.pos[2])) - P.yaw) * Math.min(1, dt * 12); return; }
        const k = Math.min(1, P.t / 0.55), e = k * k * (3 - 2 * k);
        P.pos[0] = P.from[0] + (to[0] - P.from[0]) * e;
        P.pos[2] = P.from[2] + (to[2] - P.from[2]) * e;
        P.pos[1] = P.from[1] + (to[1] - P.from[1]) * e + Math.sin(Math.PI * k) * 1.1;
        P.yaw += wrapAngle(Math.atan2(-(to[0] - P.from[0]), -(to[2] - P.from[2])) - P.yaw) * Math.min(1, dt * 12);
        if (k >= 1) {
          P.mode = 'CLING'; P.t = 0; P.cling = 0;
          sfx(i === 0 ? 'screenCrack' : 'cherubFlee', S.p);
          Particles.burst(S.p, 18, 'spark');
          if (i === 0) { Lights.pulse(S.p, 0.6, 0.8, 1, 4, 5, 0.4, 1); Player.addTrauma(0.2); }
        }
        return;
      }
      case 'CLING': {
        P.cling += dt;
        if (!HB || !HB.C || HB.phase !== 'HUNT' || HB.stun < 0.5 || P.cling > 8) {
          // hop down off him and come after you again
          const S = HB && HB.C ? this.screen(HB) : null;
          P.mode = 'DROP'; P.t = 0; P.landed = true; P.floor = HB && HB.C ? HB.C.pos[1] : p[1];
          if (S) V3.set(P.vel, S.n[0] * 2.2 + S.r[0] * (i - 1) * 1.2, 2.4, S.n[2] * 2.2 + S.r[2] * (i - 1) * 1.2);
          else V3.set(P.vel, 0, 2, 0);
          return;
        }
        const S = this.screen(HB);
        this.spot(P.pos, i, S);
        // scrabbling paws: a quick shiver over the glass (Samuel, up top, rocks and barks down at him)
        const w = Math.sin(P.cling * 31 + i * 2) * 0.012;
        V3.addScaled(P.pos, P.pos, S.r, w);
        P.yaw = i === 0 ? Math.atan2(-S.n[0], -S.n[2]) : Math.atan2(S.n[0], S.n[2]);
        if (P.cling > 0.6 && Math.floor(P.cling * 3.1 + i) !== Math.floor((P.cling - dt) * 3.1 + i) && (P.cling * 7 + i * 3) % 5 < 1) {
          V3.addScaled(this.tmp2, S.p, S.r, (gameRng() - 0.5) * 0.3);
          Particles.burst(this.tmp2, 5, 'spark');
        }
        return;
      }
    }
  },

  // ---------------------------------------------------------------- drawing (Cast.submit)
  submit() {
    if (!this.pups.length || Game.stage < 11 || typeof Act3 === 'undefined' || !Act3.escape) return;
    const A = this.toy();
    if (!A) return;
    const t = Game.time, m = this.m;
    for (let i = 0; i < this.pups.length; i++) {
      const P = this.pups[i];
      if (P.mode === 'DROP' && P.t < 0) continue;   // still up in the vent
      const s = P.def.s;
      let y = P.pos[1], pitch = 0, roll = Math.sin(t * 1.4 + i * 2.1) * 0.05, sx = s, sy = s;
      if (P.mode === 'FOLLOW') {
        const lift = Math.abs(Math.sin(P.ph));
        y += lift * 0.13 * P.mv;
        pitch = Math.cos(P.ph) * 0.16 * P.mv;
        sx = s * (1 + (1 - lift) * 0.05 * P.mv); sy = s * (1 - (1 - lift) * 0.08 * P.mv);
        roll += Math.sin(P.ph * 0.5) * 0.06 * P.mv;
      } else if (P.mode === 'LEAP') {
        const k = clamp(P.t / 0.55, 0, 1);
        pitch = P.t < 0 ? 0.1 : -0.5 + k * 0.4;
        if (P.t < 0) sy = s * 0.9;   // crouched, ready to spring
      } else if (P.mode === 'CLING') {
        pitch = i === 0 ? -0.15 + Math.sin(P.cling * 9) * 0.08 : -0.55;
        roll += Math.sin(P.cling * 23 + i) * 0.06;
      } else if (P.mode === 'DROP') {
        pitch = clamp(-P.vel[1] * 0.04, -0.3, 0.3);
      }
      M4.compose(m, P.pos[0], y, P.pos[2], P.yaw, pitch, roll, sx, sy, sx);
      const it = AssetQueue.push(A, m, true);
      if (it) { it.tint[0] = P.def.tint[0]; it.tint[1] = P.def.tint[1]; it.tint[2] = P.def.tint[2]; }
    }
  }
};
