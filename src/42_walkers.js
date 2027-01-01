// =====================================================================================
// WALKERS: how the friends get about. One way of walking for all of them:
//   Walker.go(P, x, y, z, speed, dt)     walk P to a point: straight there when the way is clear, round things by the
//                                        floor grid when it is not. Speeds up and slows down like something with weight,
//                                        steps round what it bumps into, hops when it is caught on an edge
//   Walker.follow(P, dt, o)              keep up with you: straight to you when he can see a way, else along the very steps
//                                        you took (doors, stairs, ramps and all), running when you run. Only if he has
//                                        truly lost you - and only where you can't see it happen - does he slip back in
//                                        behind you
// P is anything with pos, yaw (and CharPhys' own vy). P.wk is this file's own memory of him.
// =====================================================================================
const Walker = {
  a: V3.create(), b: V3.create(), d: V3.create(), o: V3.create(), hit: makeHit(), tp: V3.create(), path: new Float32Array(480),
  mem(P) { return P.wk || (P.wk = { v: 0, t: 0, n: 0, i: 0, way: new Float32Array(160), gx: 0, gz: 0, side: 1, sideT: 0, probe: 0, px: P.pos[0], pz: P.pos[2], stuck: 0, crumb: 0, lost: 0, direct: false }); },
  forget(P) { if (P.wk) { const W = P.wk; W.v = 0; W.t = 0; W.n = 0; W.stuck = 0; W.lost = 0; W.probe = 0; W.crumb = 0; W.direct = false; W.px = P.pos[0]; W.pz = P.pos[2]; } },

  // can a body of radius r walk straight from a to b? Nothing in the way at knee or chest height on either side of
  // him, floor all along, and no more climb than a stair gives
  clear(a, b, r) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dz);
    if (L < 0.05) return Math.abs(dy) < 0.8;
    if (Math.abs(dy) > 0.45 + L * 0.75) return false;
    const nx = -dz / L * r, nz = dx / L * r, len = Math.hypot(L, dy);
    V3.set(this.d, dx / len, dy / len, dz / len);
    for (const [s, h] of [[1, 0.5], [-1, 0.5], [0, 1.15]]) {
      V3.set(this.o, a[0] + nx * s, a[1] + h, a[2] + nz * s);
      if (Physics.raycast(this.o, this.d, len, LAYER.SOLID, this.hit)) return false;
    }
    V3.set(this.d, 0, -1, 0);
    for (let s = 0.9; s < L; s += 0.9) {
      V3.set(this.o, a[0] + dx * s / L, a[1] + dy * s / L + 0.6, a[2] + dz * s / L);
      if (!Physics.raycast(this.o, this.d, 1.5, LAYER.SOLID, this.hit)) return false;
    }
    return true;
  },
  grid(ax, az, bx, bz) { for (const g of NAV_GRIDS) if (g.blocked && g.index(ax, az) >= 0 && g.index(bx, bz) >= 0) return g; return null; },
  // the way by the floor grid, corner to corner (points he can walk straight between are cut out as he goes); 0 if none
  route(P, x, z) {
    const W = this.mem(P), g = this.grid(P.pos[0], P.pos[2], x, z);
    W.n = 0; W.i = 0;
    if (!g) return 0;
    const n = g.findPath(P.pos[0], P.pos[2], x, z, this.path, 240);
    if (!n) return 0;
    // keep every point where the way turns
    let k = 0, lx = 0, lz = 0, len = 0;
    for (let i = 0; i < n && k < 78; i++) {
      const X = this.path[i * 2], Z = this.path[i * 2 + 1], ux = i + 1 < n ? Math.sign(Math.round((this.path[i * 2 + 2] - X) * 10)) : 9, uz = i + 1 < n ? Math.sign(Math.round((this.path[i * 2 + 3] - Z) * 10)) : 9;
      if (i) len += Math.hypot(X - this.path[i * 2 - 2], Z - this.path[i * 2 - 1]);
      if (i && (ux !== lx || uz !== lz)) { W.way[k * 2] = X; W.way[k * 2 + 1] = Z; k++; }
      lx = ux; lz = uz;
    }
    W.way[k * 2] = x; W.way[k * 2 + 1] = z; W.n = k + 1;
    return Math.max(0.1, len);
  },

  // one step of walking with his weight in it: toward (x, z) at up to `speed`; ease: slow down over the last bit
  step(P, x, z, speed, dt, rem) {
    const W = this.mem(P);
    let dx = x - P.pos[0], dz = z - P.pos[2]; const d = Math.hypot(dx, dz) || 1e-6;
    dx /= d; dz /= d;
    // caught on something: round it to one side, then the other
    if (W.sideT > 0) { W.sideT -= dt; const c = Math.cos(1.15 * W.side), s = Math.sin(1.15 * W.side), ux = dx * c - dz * s; dz = dx * s + dz * c; dx = ux; }
    if (!Number.isFinite(dx + dz + rem)) { this.forget(P); return; }
    const want = Math.min(speed, Math.max(0.5, rem * 2.6));
    W.v = W.v < want ? Math.min(want, W.v + dt * 13) : Math.max(want, W.v - dt * 22);
    const st = Math.min(W.v * dt, Math.max(d, 0.001));
    CharPhys.move(P, P.pos, dx * st, dz * st, 0.28, dt);
    const turn = wrapAngle(Math.atan2(-dx, -dz) - P.yaw);
    P.yaw += turn * Math.min(1, dt * (W.v > 4 ? 11 : 8));
    // getting nowhere?
    W.probe += dt;
    if (W.probe > 0.45) {
      const went = Math.hypot(P.pos[0] - W.px, P.pos[2] - W.pz);
      if (went < W.v * W.probe * 0.3) {
        W.stuck += W.probe; W.side = -W.side; W.sideT = 0.45; W.t = 0;
        if (W.stuck > 0.8 && !(P.vy > 0.5)) P.vy = 5.2;   // a hop over the edge he is caught on
      } else W.stuck = Math.max(0, W.stuck - W.probe * 1.5);
      W.probe = 0; W.px = P.pos[0]; W.pz = P.pos[2];
    }
  },
  stand(P, dt) { const W = this.mem(P); W.v = Math.max(0, W.v - dt * 22); W.probe = 0; W.px = P.pos[0]; W.pz = P.pos[2]; W.stuck = Math.max(0, W.stuck - dt); W.sideT = 0; CharPhys.move(P, P.pos, 0, 0, 0.28, dt); },

  // walk to a point; how far is still to go (0 when there; -1 if there is no way)
  go(P, x, y, z, speed, dt, near) {
    const W = this.mem(P), d = Math.hypot(x - P.pos[0], z - P.pos[2]);
    if (d < (near || 0.4)) { this.stand(P, dt); return 0; }
    W.t -= dt;
    if (W.t <= 0 || Math.hypot(W.gx - x, W.gz - z) > 1.2) {
      W.t = 0.4; W.gx = x; W.gz = z;
      V3.set(this.a, x, y, z);
      if (this.clear(P.pos, this.a, 0.24)) { W.n = 0; W.none = false; }
      else W.none = !this.route(P, x, z);
    }
    let gx = x, gz = z, rem = d;
    if (W.n) {
      // cut the corner to the furthest turn he can walk straight to (looked at now and then), and tick off those he reaches
      while (W.i < W.n - 1 && Math.hypot(W.way[W.i * 2] - P.pos[0], W.way[W.i * 2 + 1] - P.pos[2]) < 0.45) W.i++;
      W.cutT = (W.cutT || 0) - dt;
      if (W.cutT <= 0) { W.cutT = 0.15; for (let k = Math.min(W.n - 1, W.i + 3); k > W.i; k--) { V3.set(this.a, W.way[k * 2], P.pos[1], W.way[k * 2 + 1]); if (this.clear(P.pos, this.a, 0.3)) { W.i = k; break; } } }
      gx = W.way[W.i * 2]; gz = W.way[W.i * 2 + 1]; rem = Math.hypot(gx - P.pos[0], gz - P.pos[2]);
      for (let k = W.i; k < W.n - 1; k++) rem += Math.hypot(W.way[k * 2 + 2] - W.way[k * 2], W.way[k * 2 + 3] - W.way[k * 2 + 1]);
    }
    this.step(P, gx, gz, speed, dt, rem);
    return W.none && W.stuck > 1.6 ? -1 : rem;
  },

  // could you see something standing at p?
  seen(p) {
    const e = Player.eyePos, f = Renderer.camFwd, dx = p[0] - e[0], dy = p[1] + 0.8 - e[1], dz = p[2] - e[2], l = Math.hypot(dx, dy, dz) || 1;
    if (l < 2) return true;
    if ((dx * f[0] + dy * f[1] + dz * f[2]) / l < 0.5 || l > 45) return false;
    return Physics.clearLine(e, V3.set(this.tp, p[0], p[1] + 0.8, p[2]));
  },
  // slip back in behind you: a spot on your own trail, out of your sight
  rejoin(P, force) {
    const C = Companion;
    if (!force && this.seen(P.pos)) return false;
    for (const dist of [4.5, 6, 8, 3.2, 10]) {
      const q = C.trailPoint(dist, this.b);
      if (!force && this.seen(q)) continue;
      V3.copy(P.pos, q); P.vy = 0; P.fell = false; this.forget(P); P.wk && (P.wk.crumb = 0);
      const b = Player.body.pos; P.yaw = Math.atan2(-(b[0] - q[0]), -(b[2] - q[2]));
      return true;
    }
    return false;
  },

  // keep up with you. o: gap (how close he comes), top (his fastest). Returns his speed
  follow(P, dt, o) {
    const W = this.mem(P), C = Companion, b = Player.body.pos, gap = o && o.gap || 2.0, top = o && o.top || 7.8;
    const dp = Math.hypot(b[0] - P.pos[0], b[2] - P.pos[2]), dy = b[1] - P.pos[1];
    if (P.fell || dp > 60) { this.rejoin(P, true); return 0; }
    // how fast you are really going (however you are being carried along)
    if (W.bx === undefined || Math.hypot(b[0] - W.bx, b[2] - W.bz) > 3) { W.bx = b[0]; W.bz = b[2]; }
    W.pv = damp(W.pv || 0, Math.min(8, Math.hypot(b[0] - W.bx, b[2] - W.bz) / Math.max(dt, 1e-4)), 9, dt); W.bx = b[0]; W.bz = b[2];
    W.look = (W.look || 0) - dt;
    if (W.look <= 0) {
      W.look = 0.13;
      W.direct = dp < 16 && Math.abs(dy) < 1.2 && this.clear(P.pos, b, 0.26);
      if (W.direct) { W.crumb = C.made; W.lost = 0; }
      else {
        // your newest footprint he can walk straight to from where he is
        const old = C.made - C.count + 1; if (W.crumb < old) W.crumb = 0;
        let ok = false;
        for (const s of [18, 12, 8, 5, 3, 2, 1, 0]) { const n = W.crumb + s; if (!W.crumb || n > C.made) continue; if (this.clear(P.pos, C.crumb(n, this.a), 0.24)) { W.crumb = n; ok = true; break; } }
        if (!ok) {
          for (let n = C.made; n >= old; n -= 2) { const c = C.crumb(n, this.a); if (Math.hypot(c[0] - P.pos[0], c[2] - P.pos[2]) < 13 && this.clear(P.pos, c, 0.24)) { W.crumb = n; ok = true; break; } }
        }
        W.lost = ok ? 0 : W.lost + 0.13;
      }
    }
    // lost you, or left far behind, or caught on something: back in where you can't see it
    if ((W.lost > 1.4 || W.stuck > 2.4 || dp > 26) && dp > 5 && this.rejoin(P, false)) return 0;
    if (W.lost > 0.3 || (!W.direct && !W.crumb)) {
      // no footprint in reach: by the floor grid
      const r = this.go(P, b[0], b[1], b[2], top, dt, gap); return r > 0 ? W.v : 0;
    }
    let gx, gz, rem;
    if (W.direct) { gx = b[0]; gz = b[2]; rem = dp; }
    else {
      let c = C.crumb(W.crumb, this.a);
      if (Math.hypot(c[0] - P.pos[0], c[2] - P.pos[2]) < 0.5 && W.crumb < C.made) { W.crumb++; c = C.crumb(W.crumb, this.a); }
      gx = c[0]; gz = c[2]; rem = Math.hypot(gx - P.pos[0], gz - P.pos[2]) + (C.made - W.crumb) * 0.35;
    }
    // hangs back a couple of steps; sets off again only once you have really moved away
    const go = rem - gap;
    if (go < (W.v > 0.2 ? 0.05 : 0.9)) { this.stand(P, dt); return W.v; }
    this.step(P, gx, gz, Math.min(top, Math.max(1.6, W.pv + Math.max(0, go - 0.4) * 1.5)), dt, go);
    return W.v;
  }
};

// the friends' own floor grids: the factory's (the Epxirtype's too), and A Better Place's
const NavVillage = Object.assign(Object.create(NavGrid), { x0: 119, z0: -288, wide: 71, deep: 92, searchId: 0 });
const NAV_GRIDS = [NavGrid, NavVillage];
