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
// (and how each one moves - see posePup: head, how its ears sit, its tail's wag, how much bounce it has)
const PUPS = [
  { name: 'SAMUEL', back: 1.7, side: 0, tint: [1, 1, 1], s: 1, head: 0.04, ear: 0.05, wag: 0.32, hz: 1.5, bounce: 1, tilt: 0.12, shy: 0 },
  { name: 'SILAS', back: 2.7, side: -0.5, tint: [0.82, 0.78, 0.76], s: 0.93, head: -0.16, ear: -0.08, wag: 0.16, hz: 0.9, bounce: 0.8, tilt: 0.06, shy: 1 },
  { name: 'SADIE', back: 2.7, side: 0.5, tint: [1.05, 0.92, 0.88], s: 0.88, head: 0.1, ear: 0.2, wag: 0.5, hz: 3.1, bounce: 1.3, tilt: 0.32, shy: 0 }];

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
    V3.addScaled(out, S.p, S.u, -0.34); V3.addScaled(out, out, S.n, 0.2); V3.addScaled(out, out, S.r, sd * 0.17);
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
  // one pup's pose on its own skinned copy of the toy (its rig: Models.rigPup). Each moves its own way, from its
  // PUPS entry: Samuel steady, head up, a slow proud wag, and when he speaks his head barks the words out; Silas
  // shy - head low, ears down, glancing round at the dark; Sadie all bounce - ears up, head cocked at everything,
  // her tail going like a metronome. Their ears and hats are on springs: they flop on every hop and swing out
  // on the turns. Leaping, ears and tails stream back and the front paws reach; clinging to Harlan's screen
  // the paws scrabble at the glass
  posePup(P, i, A, mvK) {
    const rig = A.rig, M = Models, d = P.def, t = Game.time + i * 1.37, mode = P.mode, mv = P.mv * mvK;
    const dt = clamp(Game.time - (P.lastT === undefined ? Game.time : P.lastT), 0, 0.05); P.lastT = Game.time;
    const S = P.spr || (P.spr = { eL: d.ear, eLv: 0, eR: d.ear, eRv: 0, hp: 0, hpv: 0, hr: 0, hrv: 0, yaw: P.yaw });
    const turn = dt > 0 ? clamp(wrapAngle(P.yaw - S.yaw) / dt, -8, 8) : 0; S.yaw = P.yaw;
    // which way it is going up or down (the springs feel it)
    let vy = 0;
    if (mode === 'FOLLOW') vy = Math.cos(P.ph) * Math.sign(Math.sin(P.ph) || 1) * mv * d.bounce;
    else if (mode === 'DROP') vy = clamp(P.vel[1] / 5, -1.5, 1.5);
    else if (mode === 'LEAP') vy = P.t > 0 ? Math.cos(Math.PI * clamp(P.t / 0.55, 0, 1)) : 0;
    // the head: where it looks, how it holds itself
    const p = Player.body.pos, toYou = wrapAngle(Math.atan2(-(p[0] - P.pos[0]), -(p[2] - P.pos[2])) - P.yaw);
    let hp = d.head, hy = 0, hr = 0;
    const idle = 1 - clamp(mv * 2, 0, 1);
    if (mode === 'FOLLOW') {
      hp += -0.09 * Math.cos(P.ph * 2) * mv;
      hy = clamp(toYou, -0.9, 0.9) * idle * (d.shy ? 0.4 : 0.8);
      if (d.shy) hy += Math.sin(t * 0.63) * 0.55 * (0.4 + idle * 0.6);   // Silas keeps looking round at the dark
      // a cock of the head now and then (Sadie at everything)
      const cock = Math.max(0, Math.sin(t * (0.5 + d.tilt))) ** 6;
      hr = (Math.sin(t * 0.37 + i) > 0 ? 1 : -1) * d.tilt * (0.3 + cock * 1.6) * (0.4 + idle * 0.6);
    } else if (mode === 'LEAP') { hp = P.t < 0 ? -0.1 : 0.28; hy = 0; }
    else if (mode === 'DROP') { hp = 0.22; hr = Math.sin(t * 9) * 0.06; }
    else if (mode === 'CLING') {
      if (i === 0) { hp = -0.32 + Math.sin(t * 10.5) * 0.13; hy = Math.sin(t * 1.3) * 0.25; }   // up top, barking down
      else { hp = 0.05; hr = Math.sin(t * 17 + i) * 0.22; }                                        // worrying at the glass
    }
    // Samuel saying his few words: the head barks them out
    const D = typeof Dialogue !== 'undefined' ? Dialogue.current : null;
    if (i === 0 && D && D.speaker === 'SERAPH') hp -= Math.abs(Math.sin(t * 9.5)) * 0.14;
    M.setBone(rig, 0, -1, 0, 0, 0);
    M.setBone(rig, 1, 0, hp, hy, hr);
    // the ears (springs): flop down on the way up, fly out on the way down and on the outside of a turn
    let eT = d.ear - vy * 0.42, eP = 0;
    if (mode === 'LEAP' && P.t > 0) { eT = 0.55; eP = -0.7; }
    if (mode === 'CLING') { eT = d.ear + 0.25 + Math.sin(t * 13 + i) * 0.25; }
    const kE = 140, cE = 7;
    S.eLv += (kE * (eT + turn * 0.05 - S.eL) - cE * S.eLv) * dt; S.eL += S.eLv * dt;
    S.eRv += (kE * (eT - turn * 0.05 - S.eR) - cE * S.eRv) * dt; S.eR += S.eRv * dt;
    S.eL = clamp(S.eL, -0.25, 1.1); S.eR = clamp(S.eR, -0.25, 1.1);
    // (bone 3 is the ear on the GLB's +x side - after the turn, the pup's -x: out is a negative roll)
    M.setBone(rig, 3, 1, eP + Math.sin(t * 2.1) * 0.03, 0, -S.eL);
    M.setBone(rig, 4, 1, eP + Math.sin(t * 2.3) * 0.03, 0, S.eR);
    // the hat: a spring on top of the head, wobbling behind every hop and turn
    const kH = 90, cH = 5;
    S.hpv += (kH * (-vy * 0.22 - hp * 0.3 - S.hp) - cH * S.hpv) * dt; S.hp += S.hpv * dt;
    S.hrv += (kH * (-turn * 0.04 - hr * 0.6 - S.hr) - cH * S.hrv) * dt; S.hr += S.hrv * dt;
    M.setBone(rig, 2, 1, clamp(S.hp, -0.45, 0.45), 0, clamp(S.hr, -0.45, 0.45));
    // the legs: front paws paddle with each hop, the haunches push off
    let fl = 0, fr = 0, hl = 0, hrr = 0;
    if (mode === 'FOLLOW') {
      fl = 0.42 * Math.sin(P.ph) * mv; fr = 0.42 * Math.sin(P.ph + 0.7) * mv;
      hl = hrr = -0.22 * Math.sin(P.ph - 0.5) * mv;
      // Sadie lifts a paw at you when she stops
      if (i === 2 && idle > 0.8) fl += Math.max(0, Math.sin(t * 0.9)) ** 8 * 0.9;
    } else if (mode === 'LEAP') { fl = fr = P.t < 0 ? -0.15 : 1.05; hl = hrr = P.t < 0 ? 0.25 : -0.65; }
    else if (mode === 'DROP') { fl = fr = 0.55 + vy * 0.2; hl = hrr = -0.3; }
    else if (mode === 'CLING') {
      if (i === 0) { fl = 0.55 + Math.sin(t * 8) * 0.15; fr = 0.55 + Math.sin(t * 8 + 2) * 0.15; }
      else { fl = 0.8 + Math.sin(t * 19) * 0.35; fr = 0.8 + Math.sin(t * 19 + Math.PI) * 0.35; hl = hrr = -0.2 + Math.sin(t * 19) * 0.1; }
    }
    M.setBone(rig, 5, 0, -fl, 0, mode === 'DROP' ? 0.18 : 0);
    M.setBone(rig, 6, 0, -fr, 0, mode === 'DROP' ? -0.18 : 0);
    M.setBone(rig, 7, 0, -hl, 0, 0);
    M.setBone(rig, 8, 0, -hrr, 0, 0);
    // the tail: each pup's own wag, quicker on the move, flat out on Harlan's screen, streaming back in a leap
    const wagHz = d.hz * (1 + mv * 0.8) * (mode === 'CLING' ? 2.2 : 1), wagA = d.wag * (mode === 'CLING' ? 1.5 : 1);
    const tp = mode === 'LEAP' && P.t > 0 ? 0.55 : d.shy ? -0.1 : 0.05;
    M.setBone(rig, 9, 0, tp, 0, Math.sin(t * wagHz * Math.PI * 2) * wagA);
    M.skin(A);
  },
  submit() {
    if (!this.pups.length || Game.stage < 11 || typeof Act3 === 'undefined' || !Act3.escape) return;
    if (!this.toy()) return;
    const t = Game.time, m = this.m;
    for (let i = 0; i < this.pups.length; i++) {
      const P = this.pups[i];
      if (P.mode === 'DROP' && P.t < 0) continue;   // still up in the vent
      const A = Models.instance('samuel_toy', i);
      if (!A) continue;
      const s = P.def.s, rigged = !!A.rig;
      let y = P.pos[1], pitch = 0, roll = Math.sin(t * 1.4 + i * 2.1) * 0.04, sx = s, sy = s;
      if (P.mode === 'FOLLOW') {
        // the hop (whole-body: up, a squash as it lands, a forward rock) - its legs and ears do the rest
        const lift = Math.abs(Math.sin(P.ph)), b = P.def.bounce;
        y += lift * 0.13 * P.mv * b;
        pitch = Math.cos(P.ph) * (rigged ? 0.09 : 0.16) * P.mv;
        sx = s * (1 + (1 - lift) * 0.05 * P.mv * b); sy = s * (1 - (1 - lift) * 0.08 * P.mv * b);
        roll += Math.sin(P.ph * 0.5) * 0.06 * P.mv;
      } else if (P.mode === 'LEAP') {
        const k = clamp(P.t / 0.55, 0, 1);
        pitch = P.t < 0 ? 0.1 : -0.5 + k * 0.4;
        if (P.t < 0) sy = s * 0.88;   // crouched, ready to spring
      } else if (P.mode === 'CLING') {
        pitch = i === 0 ? -0.1 : -0.55;
        roll += Math.sin(P.cling * 23 + i) * 0.05;
      } else if (P.mode === 'DROP') {
        pitch = clamp(-P.vel[1] * 0.04, -0.3, 0.3);
      }
      if (rigged) this.posePup(P, i, A, 1);
      M4.compose(m, P.pos[0], y, P.pos[2], P.yaw, pitch, roll, sx, sy, sx);
      const it = AssetQueue.push(A, m, true);
      if (it) { it.tint[0] = P.def.tint[0]; it.tint[1] = P.def.tint[1]; it.tint[2] = P.def.tint[2]; }
    }
  }
};
