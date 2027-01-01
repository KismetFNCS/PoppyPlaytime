// =====================================================================================
// WHAT STANDS WHERE: each level's dressing (43_dressing.js: the rules; 43_dresskit.js: the props; 43_dressart.js: the
// pictures). Wall props are placed at a point on the wall with the wall's outward normal; anything that would be in
// the way of something you use, or inside a wall, leaves itself out.
// =====================================================================================
Object.assign(Dress, {
  gaps: [], hung: [], noPict: false,
  // a picture on a wall: it must really be flat on one, clear of what you use and of the other pictures
  hang(name, x, y, z, nx, nz, w, roll, h) {
    const A = DRESS_ART[name]; if (!A) { this.lost.push([this.S, 'no picture ' + name]); return this; } const P = A[4] && POSTERS[name]; if (P && this.wait) { this.wait.push([name, x, y, z, nx, nz, w, roll, h]); return this; } if (P) { w *= Math.sqrt(1.4824 * A[0] / A[1]); if (P.on === 'frame' || P.on === 'tin') roll = 0; } h = h || w * A[1] / A[0];
    const o = this._o || (this._o = V3.create()), d = this._d || (this._d = V3.create()), hit = this._h || (this._h = { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null }); V3.set(d, -nx, 0, -nz); let why = '';
    // here, or a little further along the wall: the first patch that is a wall, really flat, and free
    // (an even wall first; failing that one with battens or tiles, where it goes up on a backing board)
    for (const rough of [0.006, 0.05, 0.13]) for (const s of this.quick || this.SLIDE) {
      const X = x + nz * s, Z = z - nx * s; let t0 = 9, t1 = 0, bad = '';
      for (const [a, b] of [[0, 0], [-0.46, 0.44], [0.46, 0.44], [-0.46, -0.44], [0.46, -0.44]]) { V3.set(o, X + nx * 0.5 + nz * a * w, y + b * h, Z + nz * 0.5 - nx * a * w); if (!Physics.raycast(o, d, 0.8, LAYER.WORLD_STATIC, hit) || Math.abs(hit.t - 0.5) > 0.06) { bad = 'no wall ' + (hit.hit ? (hit.t - 0.5).toFixed(2) : ''); break; } }
      if (!bad) { for (const [a, b] of this.SPOTS) { const t = this.look(X + nx * 0.5 + nz * a * w * 1.04, y + b * h * 1.04, Z + nz * 0.5 - nx * a * w * 1.04, -nx, 0, -nz, 1.2); t0 = Math.min(t0, t); t1 = Math.max(t1, t); if (t1 - t0 > rough || t1 > 0.64) break; } if (t1 - t0 > rough || t1 > 0.64) bad = 'not flat'; }
      if (!bad) for (const k of this.keep) if ((k[0] < 0 || k[0] === this.S) && Math.hypot(k[1] - X, k[3] - Z) < k[4] * 0.75 + w / 2 && Math.abs(k[2] + 0.2 - y) < 0.7 + h / 2) { bad = 'use'; break; }
      if (!bad) for (const g of this.hung) if (g[0] === this.S && Math.hypot(g[1] - X, g[3] - Z) < (g[4] + w) / 2 + 0.04 && Math.abs(g[2] - y) < (g[5] + h) / 2 + 0.04 && g[6] === nx && g[7] === nz) { bad = 'picture'; break; }
      if (bad) { why = why || bad; continue; }
      this.hung.push([this.S, X, y, Z, w, h, nx, nz]); this.at(X + nx * (0.5 - t0), Z + nz * (0.5 - t0), Math.atan2(nx, nz), y); if (t1 - t0 > 0.012) { roll = 0; this.low(() => this.v(-w / 2 - 0.012, -h / 2 - 0.012, t0 - t1 - 0.002, w / 2 + 0.012, h / 2 + 0.012, 0, MAT.wood)); } if (P) this.mount(P.on, w, h); return this.q(name, 0, 0, P && P.on === 'frame' ? 0.014 : 0.009, w, h, 'f', roll);
    }
    this.lost.push([this.S, name, +x.toFixed(1), +z.toFixed(1), why]); return this;
  },
  SLIDE: [0, 0.12, -0.12, 0.24, -0.24, 0.36, -0.36, 0.5, -0.5, 0.65, -0.65, 0.8, -0.8, 1, -1, 1.25, -1.25, 1.5, -1.5, 1.8, -1.8],
  // many more posters: from every place already in use here, look all round and hang one wherever there is a free stretch
  // of wall. None comes twice in the same level, and none hangs close to another.
  more(S) {
    const R = makeRng(5150 + S * 17), MAX = [22, 20, 26, 26, 22, 24][S], used = new Set(this.decals.filter(d => d[0] === S).map(d => d[1])), all = Object.keys(POSTERS).filter(n => !used.has(n)), o = V3.create(), d = V3.create(), hit = { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null }, seeds = [];
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } const own = new Set(this.lost.filter(l => l[0] === S).map(l => l[1])); all.sort((a, b) => own.has(b) - own.has(a));
    for (const g of this.hung) if (g[0] === S) seeds.push([g[1] + g[6] * 1.5, g[2], g[3] + g[7] * 1.5]); for (const k of this.keep) if (k[0] === S) seeds.push([k[1], k[2] + 0.2, k[3]]);
    const spots = []; for (const [x, y, z] of seeds) for (let i = 0; i < 20; i++) { const a = (i + R() * 0.8) * 0.314; V3.set(o, x, y, z); V3.set(d, Math.cos(a), 0, Math.sin(a)); if (!Physics.raycast(o, d, 16, LAYER.WORLD_STATIC, hit) || hit.t < 1.2) continue; const nx = Math.round(hit.normal[0]), nz = Math.round(hit.normal[2]); if (Math.abs(nx) + Math.abs(nz) !== 1 || Math.abs(hit.normal[0] * nx + hit.normal[2] * nz) < 0.99) continue; const X = hit.point[0], Z = hit.point[2]; V3.set(o, X + nx * 0.6, y, Z + nz * 0.6); V3.set(d, 0, -1, 0); if (!Physics.raycast(o, d, 3.2, LAYER.WORLD_STATIC, hit) || hit.t < 0.9) continue; spots.push([X, y - hit.t + 1.72, Z, nx, nz]); }
    for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
    let n = 0; const lost = this.lost.length; this.quick = [0, 0.3, -0.3]; for (const [x, y, z, nx, nz] of spots) { if (n >= MAX || n >= all.length) break; if (this.hung.some(g => g[0] === S && Math.abs(g[2] - y) < 2 && Math.hypot(g[1] - x, g[3] - z) < (g[6] === nx && g[7] === nz ? 2.3 : 1.3))) continue; const k = this.hung.length; this.hang(all[n], x, y, z, nx, nz, 0.74 + R() * 0.26, (R() - 0.5) * 0.07); if (this.hung.length > k) n++; }
    this.quick = null; this.lost.length = lost; this.extra = (this.extra || []).concat([[S, n, spots.length]]); return this;
  },
  // what holds a poster up: a frame, screws through tin, or a few pins
  mount(on, w, h) {
    const a = w / 2, b = h / 2; this.low(() => {
      if (on === 'frame') { const M = this.pick([MAT.wood, MAT.wood, MAT.machIron, MAT.toyRed, MAT.toyBlue, MAT.oldBrass]), t = 0.042, z = 0.034; for (const k of [-1, 1]) { this.v(k * a - t / 2, -b - t / 2, 0, k * a + t / 2, b + t / 2, z, M); this.v(-a, k * b - t / 2, 0, a, k * b + t / 2, z - 0.003, M); } }
      else if (on === 'tin') { for (const k of [-1, 1]) for (const j of [-1, 1]) this.rod(k * (a - 0.03), j * (b - 0.03), 0.004, k * (a - 0.03), j * (b - 0.03), 0.017, 0.011, MAT.steel, 7, true); }
      else if (on === 'pin') { for (const [k, j] of [[-1, 1], [1, 1], [this.R() < 0.5 ? 1 : -1, -1]]) this.s(k * (a - 0.035), j * (b - 0.035), 0.016, 0.011, this.pick([MAT.toyRed, MAT.toyBlue, MAT.toyYellow]), 1, 1, 0.8, 7, 4); }
    });
  },
  // the same row of pictures along a wall from (x, z), a step apart
  row(list, x, y, z, nx, nz, w, step) { list.forEach((n, i) => { if (n) this.hang(n, x + nz * i * step, y + (i % 3 - 1) * 0.05, z - nx * i * step, nx, nz, w, ((i * 7) % 5 - 2) * 0.02); }); return this; },
  // a prop off the wall's own height (clocks, boards, boxes on the wall)
  spill(name, x, z, w, turn, h) { return this.floor(name, x, z, w, h || 0, turn || 0); }
});

const DressLevels = {
  // how much stronger the lamps a level was built with burn now (and how much further they reach): its big rooms were
  // black. Lamps that machines and scenes drive themselves (readers, lifts, the interrogation lamp) are left alone.
  LAMPS: [null, null, [2.1, 1.3], [1.9, 1.35], [2.4, 1.35], [3.4, 1.55]],
  build(D, L) {
    for (const l of L.lightEntities) { const k = this.LAMPS[l.sector]; if (!k || l.grid || l.base < 0.85 || l.base > 3.2 || l === LowerLab.lamp || l.color[0] > l.color[1] * 3 || l.color[1] > l.color[0] * 2.4) continue; l.base *= k[0]; l.radius *= k[1]; }
    D.hung.length = 0; D.keep.push(...D.gaps);
    for (const S of [0, 1, 2, 3, 4, 5]) { D.on(L, S); D.survey(L, S); D.wait = []; this['L' + S](D, L, S); const late = D.wait; D.wait = null; D.survey(L, S); for (const a of late) D.hang(...a); D.more(S); } D.near = D.nv = D.far = null;
  },

  // ---------------------------------------------------------------- 0: the Ward (it is well furnished: what it lacked was paper)
  L0(D) {
    const W = WARD, [hx0, hz0, hx1, hz1] = W.hall;
    D.row(['wStop', 'sQuiet'], 18.6, 1.9, hz0, 0, 1, 0.5, 1.4); D.hang('pEar', 21.6, 1.75, hz0, 0, 1, 0.8, 0.02); D.hang('anatomy', 24.0, 1.8, hz0, 0, 1, 0.8, -0.02); D.hang('hands', 16.6, 1.3, hz0, 0, 1, 1.0);
    D.hang('sWash', 19.8, 1.9, hz1, 0, -1, 0.9); D.hang('pLost', 26.4, 1.75, hz1, 0, -1, 0.8, 0.03); D.hang('exit', 29.4, 2.7, hz1, 0, -1, 0.7); D.hang('pAsk', 28.6, 1.7, hz1, 0, -1, 0.8);
    D.spill('gelSmear', 20.2, -246.4, 0.8, Math.PI / 2 + 0.1); D.spill('paws', 23.2, -241.2, 0.7, 0); D.spill('gelSmear', 23.3, -237.2, 0.8, 0.06);
    const [lx0, lz0, lx1, lz1] = W.link; D.hang('eyes', lx0, 1.8, -241.0, 1, 0, 0.6, 0.02); D.hang('hands', lx1, 1.5, -240.2, -1, 0, 1.1); D.hang('pHugDay', lx0, 1.75, -237.6, 1, 0, 0.8, -0.03); D.hang('sQuiet', lx1, 1.9, -236.6, -1, 0, 0.8);
    const [wx0, wz0, wx1, wz1] = W.ward; D.row(['pEatUp', 'kSun', 'kHouse', 'kFam'], wx0, 1.95, -219.6, 1, 0, 0.72, 0.95); D.row(['kPosie', 'kHim', 'sWash'], 28.4, 1.95, wz1, 0, -1, 0.62, 0.95); D.row(['anatomy', 'eyes'], 27.0, 1.95, wz0, 0, 1, 0.72, 1.0); D.hang('clock', wx1, 2.7, -222.6, -1, 0, 0.42); D.hang('pTall', wx1, 1.95, -230.6, -1, 0, 0.78, 0.02);
    const [px0, pz0, px1, pz1] = W.prep; D.row(['xray', 'xray', 'xray'], 35.0, 1.95, pz1, 0, -1, 0.5, 0.56); D.hang('formula', 38.8, 1.95, pz1, 0, -1, 1.5); D.hang('sWash', px0, 1.95, -221.4, 1, 0, 0.9); D.hang('anatomy', 39.6, 1.95, pz0, 0, 1, 0.8); D.hang('wGel', px1, 1.95, -231.0, -1, 0, 0.44);
    const [rx0, rz0, rx1, rz1] = W.recovery; D.row(['kSun', 'pSleepTight', 'kTrain', 'kHouse'], rx1, 1.95, -212.6, -1, 0, 0.7, 1.0); D.row(['kPosie', 'kHim', 'kFam'], rx0, 1.95, -200.0, 1, 0, 0.6, 0.8); D.hang('tally', rx0, 1.9, -204.8, 1, 0, 0.9); D.hang('pStitch', 20.0, 1.95, rz1, 0, -1, 0.8);
    const [ox0, oz0, ox1, oz1] = W.office; D.hang('map', 30.4, 1.9, oz1, 0, -1, 1.2); D.hang('pBeds', ox1, 1.8, -211.0, -1, 0, 0.78, 0.02); D.hang('clock', ox1, 2.6, -214.2, -1, 0, 0.4);
    const [tx0, tz0, tx1, tz1] = W.theatre; D.row(['xray', 'xray'], tx0, 1.95, -219.0, 1, 0, 0.56, 0.62); D.hang('anatomy', tx0, 1.95, -224.4, 1, 0, 0.85); D.hang('formula', 6.0, 2.0, tz1, 0, -1, 1.6); D.spill('gelSplat', 8.6, -222.4, 2.4, 0.7);
    const [mx0, mz0, mx1, mz1] = W.morgue; D.hang('wStop', mx1, 1.95, -238.0, -1, 0, 0.42); D.hang('paper2', mx0, 1.95, -237.4, 1, 0, 0.3); D.spill('gelSplat', 18.0, -239.2, 1.6, 2);
    const [sx0, sz0, sx1, sz1] = W.scrub; D.hang('sWash', 7.4, 1.95, sz0, 0, 1, 0.9); D.hang('hands', sx0, 1.9, -238.0, 1, 0, 0.9);
    const [vx0, vz0, vx1, vz1] = W.store; D.hang('wBolt', 40.0, 1.9, vz0, 0, 1, 0.44); D.hang('paper1', 41.0, 1.9, vz0, 0, 1, 0.26); D.hang('wGel', vx0, 1.9, -248.6, 1, 0, 0.44);
  },

  // ---------------------------------------------------------------- 1: A Better Place (the square and its streets)
  L1(D) {
    const sq = [170.5, -242.4];
    // the market round the dry fountain, benches facing it, tubs of tin flowers, letter boxes at the doors
    D.at(162.6, -246.6, 1.0).stall(0); D.at(162.4, -238.6, 1.9).stall(1); D.at(178.8, -247.6, -0.9).stall(2);
    for (const [a, r] of [[0.5, 5.2], [2.2, 5.2], [3.7, 5.4], [5.4, 5.2]]) D.at(sq[0] + Math.sin(a) * r, sq[1] + Math.cos(a) * r, a + Math.PI).bench(1.7);
    for (const [x, z, k] of [[156.4, -252.5, 0], [160.4, -252.5, 1], [164.4, -252.6, 2], [167.4, -252.4, 4], [172.6, -252.4, 0], [181.6, -252.4, 2], [154.6, -232.7, 0], [160.6, -232.6, 2], [166.8, -232.6, 4], [173.0, -232.6, 0], [179.4, -232.6, 2], [184.6, -238.9, 0], [184.4, -246.4, 2]]) D.at(x, z, k).tub(k);
    for (const [x, z, m] of [[155.4, -252.2, MAT.toyRed], [163.2, -252.2, MAT.toyBlue], [157.6, -232.9, MAT.toyYellow], [176.2, -232.9, MAT.toyMint]]) D.at(x, z, z < -240 ? 0 : Math.PI).mailbox(m);
    // the play yard and the lane outside the wall
    D.at(160.2, -205.2, 0.6).horse(); D.at(165.2, -216.6, 2.2).trike(); D.at(172.4, -215.6, 0.4).blocks(9); D.at(163.4, -211.2, 0).ball(0, 0, 0.26, MAT.toyBlue); D.at(177.6, -209.6, 1).table(0.55, 4, MAT.toyRed); D.spill('hop', 169.0, -208.6, 1.1, 0.2);
    D.at(155.6, -219.8, 0).fence(2.4); D.at(181.0, -221.8, 0).fence(4.0); D.at(183.2, -212.4, Math.PI / 2).fence(3.0);
    for (const [x, z] of [[146.6, -248.6], [146.0, -249.5], [147.2, -236.0]]) D.at(x, z, x).drum([MAT.toyBlue, MAT.rustIron, MAT.toyRed][Math.round(x) % 3]);
    D.at(146.4, -234.8, 0.3).heap(5); D.at(145.2, -251.4, -0.4).trolley(true); D.at(155.4, -248.8, 0.6).heap(5); D.at(183.6, -236.2, 0.2).heap(4); D.at(155.0, -236.6, 1.2).truck();
    D.washing([156.0, 4.6, -252.8], [155.0, 4.4, -232.4]); D.washing([166.6, 4.9, -252.8], [165.0, 4.7, -232.2]); D.washing([181.0, 4.7, -252.4], [182.4, 4.5, -232.2]);
    D.garland([158.0, 5.6, -232.0], [171.0, 5.2, -242.4], 0.5); D.garland([171.0, 5.2, -242.4], [184.0, 5.6, -232.0], 0.5); D.garland([171.0, 5.2, -242.4], [162.0, 5.7, -253.0], 0.5, 'stars'); D.garland([171.0, 5.2, -242.4], [181.0, 5.7, -253.0], 0.5, 'stars');
    // what they were sold, chalked and pasted on the walls and the paving
    for (const [n, x, z, nz] of [['pCircus', 160.2, -253.2, 1], ['pPuppet', 165.4, -253.2, 1], ['pDance', 172.0, -253.2, 1], ['pExpress', 183.2, -253.2, 1], ['pStrong', 156.0, -231.8, -1], ['kSun', 163.0, -231.8, -1], ['pWish', 174.4, -231.8, -1], ['pBetter', 180.0, -231.8, -1]]) D.hang(n, x, 1.6, z, 0, nz, 0.78, (x % 3 - 1) * 0.02);
    for (const [n, x, z, w, t] of [['paws', 166.2, -246.6, 0.8, 1.0], ['hop', 175.4, -236.6, 1.0, 0.7], ['rust', 158.4, -243.2, 2.2, 0.4], ['tyre', 151.0, -242.4, 0.8, 1.57], ['oil', 183.6, -243.0, 1.8, 0], ['gelSmear', 183.0, -249.4, 0.8, 0.5]]) D.spill(n, x, z, w, t);
    D.at(168.2, -238.6, 0).papers(9, 2.6); D.at(159.0, -247.4, 0).papers(7, 2.0);
    // the lodge
    D.at(174.2, -262.2, 0.3).fallen(MAT.wood); D.at(184.4, -262.4, 0).tub(1, 0.28); D.hang('map', 170.45, 1.7, -262.6, 1, 0, 1.3); D.hang('pWanted', 170.45, 1.7, -265.4, 1, 0, 0.8);
    D.hang('formula', 178.4, 1.7, -284.4, 0, 1, 1.5); D.row(['xray', 'xray'], 174.0, 1.7, -284.4, 0, 1, 0.5, 0.56); D.hang('wGel', 186.0, 1.7, -276.6, -1, 0, 0.42);
  },

  // ---------------------------------------------------------------- 2: the Production Floor
  L2(D, L, S) {
    const X = 26, N = -110, Z = -52, H = 12;
    // the building: steel posts, girts between them, ducts and a cable tray under the roof, fans high in the walls
    for (let z = -57.5; z > -108; z -= 6.4) { D.face(-X, z, 1, 0).pier(H); D.face(X, z, -1, 0).pier(H); }
    for (const x of [-23.4, -11.6, -5.2, 5.0, 12.4]) D.face(x, Z, 0, -1).pier(H); for (const x of [-20, -13, -6, 5.4, 15, 22]) D.face(x, N, 0, 1).pier(H);
    for (const y of [6.0, 9.0]) for (const s of [-1, 1]) { D.at(s * (X - 0.09), -81, Math.PI / 2, y); D.v(-29, -0.09, -0.06, 29, 0.09, 0.06, MAT.rustIron, 0.02); }
    D.at(-13.6, -81, Math.PI / 2, 10.7).duct(57, 0.95, true); D.at(13.6, -81, Math.PI / 2, 10.7).duct(57, 0.95, true); D.at(0, -60.4, 0, 9.4).duct(50, 0.7, true); D.at(1.0, -81, Math.PI / 2, 8.4).tray(56, 3.6);
    for (const z of [-60.8, -73.6, -99.2]) { D.face(-X, z, 1, 0, 8.0).fan(0.95); D.face(X, z, -1, 0, 8.0).fan(0.95); }
    for (const [x, z] of [[-2.2, -92], [9, -52]]) { D.at(x, z + (z < -60 ? 0.15 : 0), z < -60 ? 0 : Math.PI, 4.9).horn(); }
    // the lamps' shades
    for (const l of L.lightEntities) if (l.sector === S && l.fixture === 'cage' && l.pos[1] > 3.5 && l.pos[1] < 8) D.at(l.pos[0], l.pos[2], 0).shade(l.pos[1] + 0.06, l.pos[1] < 5 || Math.abs(l.pos[2] + 76.2) < 1 ? H : H, 0.44, l.pos[1] > 6.5 ? MAT.panelOlive : MAT.toyMint);
    // the overhead line: half-made plush going round for ever
    for (const s of [-1, 1]) { const x = s * 5.6; D.at(x, -77, Math.PI / 2, 3.52); D.b(-13.6, 0, -0.05, 13.6, 0.03, 0.05, MAT.steel); D.b(-13.6, 0.03, -0.012, 13.6, 0.13, 0.012, MAT.steel); D.b(-13.6, 0.13, -0.05, 13.6, 0.16, 0.05, MAT.steel); let k = 0; for (let z = -64.4; z > -90; z -= 1.42, k++) { if (z < -74.6 && z > -77.8) continue; D.at(x, z, (k * 1.9) % 0.6 - 0.3 + (s > 0 ? -Math.PI / 2 : Math.PI / 2)); if (k % 6 === 4) { D.rod(0, 3.1, 0, 0, 3.52, 0, 0.008, MAT.steel, 4); D.B.torus(0, 0, 0, 0.06, 0.01, 10, 5, MAT.steel, D.sub(0, 3.06, 0, 0, Math.PI / 2, 0), 4.2); } else D.shell(2.42, 3.52, k * 2 + (s > 0 ? 1 : 0), 0.86); } for (const z of [-65, -70.4, -82, -88.6]) { D.at(x, z, 0); D.rod(0, 3.6, 0, 0, H, 0, 0.016, MAT.steel, 5); } }
    // the loading bay: three doors, their signs, the floor's paint, what was waiting to go
    D.face(-20.2, Z, 0, -1).dock(1); D.face(-15.4, Z, 0, -1).dock(2); D.face(8.4, Z, 0, -1).dock(3); D.hang('sLoading', -8.6, 3.5, Z, 0, -1, 3.0); D.hang('exit', -2.6, 3.4, Z, 0, -1, 0.9); D.hang('fire', 3.0, 1.9, Z, 0, -1, 0.3);
    for (const [x, n] of [[-20.2, 'f1'], [-15.4, 'f2'], [8.4, 'f3']]) { D.spill('fKeep', x, -54.6, 2.4, 0); D.spill(n, x, -56.8, 0.8, 0); D.at(x, -55.2, 0); for (const s of [-1.6, 1.6]) D.b(s - 0.05, 0.004, -2.2, s + 0.05, 0.012, 2.6, MAT.toyYellow); }
    D.spill('tyre', -11.2, -58.6, 1.1, 0.3); D.spill('tyre', 5.4, -59.0, 1.1, -0.25); D.spill('oil', -14.2, -59.4, 2.0, 1);
    D.at(-4.4, -56.8, 0.4).trolley(true); D.face(-10.4, Z, 0, -1).truck(); D.face(4.0, Z, 0, -1).extinguisher(); D.at(11.8, -54.2, 0.2).heap(5); D.at(-20.0, -60.6, 0.7).heap(5); D.at(13.2, -58.4, 1.2).drum(MAT.rustIron); D.at(12.4, -59.0, 0.2).drum(MAT.toyBlue); D.at(13.7, -59.9, 0.8).drum(MAT.rustIron, true); D.at(3.4, -58.2, 0).papers(8, 1.8);
    // the walkway: two painted lines from the lift down through the hall
    D.at(0, -73.2, 0); for (const s of [-1, 1]) D.b(s * 1.6 - 0.05, 0.004, -18.4, s * 1.6 + 0.05, 0.011, 18.2, MAT.toyYellow); D.at(0, -99.4, 0); for (const s of [-1, 1]) D.b(s * 1.6 - 0.05, 0.004, -7.2, s * 1.6 + 0.05, 0.011, 7.0, MAT.toyYellow); for (const z of [-62, -80, -90]) D.spill('fArrow', 0, z, 0.9, Math.PI / 2);
    // west wall, under the catwalk: a fitter's bench, racks of parts, gas, a clock
    D.face(-X, -67.4, 1, 0).workbench(2.6); D.face(-X, -71.6, 1, 0).rack(1.7, 2.2, 'parts'); D.face(-X, -74.2, 1, 0).rack(1.7, 2.2, 'boxes'); D.face(-X, -77.7, 1, 0).bottles(4); D.face(-X, -78.8, 1, 0).extinguisher(); D.face(-X, -80.2, 1, 0, 2.6).clock(); D.face(-X, -81.4, 1, 0).elec(0.9, 1.2, 3.8); D.face(-X, -94.2, 1, 0).elec(1.0, 1.3, 9); D.face(-X, -104.6, 1, 0).rack(1.8, 2.3, 'toys'); D.face(-X, -106.9, 1, 0).truck();
    D.hang('pTwo', -X, 1.75, -64.6, 1, 0, 0.95, 0.02); D.hang('pFaster', -X, 1.75, -87.0, 1, 0, 0.95, -0.02); D.hang('wHand', -X, 1.9, -82.9, 1, 0, 0.5); D.hang('pChew', -X, 1.75, -96.0, 1, 0, 0.95, 0.03); D.hang('pTested', -X, 1.75, -97.4, 1, 0, 0.95, -0.02);
    // east wall
    D.face(X, -65.2, -1, 0).rack(1.9, 2.2, 'parts'); D.face(X, -68.0, -1, 0).workbench(2.4); D.face(X, -71.1, -1, 0).bottles(3); D.face(X, -72.3, -1, 0).reel(); D.face(X, -87.6, -1, 0).elec(0.9, 1.2, 3.8); D.face(X, -94.6, -1, 0).elec(1.1, 1.4, 9); D.face(X, -98.4, -1, 0).rack(2.4, 2.3, 'toys'); D.face(X, -104.0, -1, 0).rack(2.0, 2.3, 'boxes');
    D.hang('pMoved', X, 1.75, -79.0, -1, 0, 0.95, 0.02); D.hang('pBelt', X, 1.75, -90.2, -1, 0, 0.95, -0.02); D.hang('pLips', X, 1.75, -106.4, -1, 0, 0.95, 0.02); D.hang('pHeard', X, 1.75, -104.9, -1, 0, 0.95, -0.03);
    // at the machines: control stands, bins of parts, stools, oil on the floor
    for (const [x, z] of [[-13.5, -68], [-13.5, -81], [13.5, -72], [13.5, -85]]) { const s = x < 0 ? 1 : -1; D.at(x + s * 1.9, z + 1.6, s * 0.5).stand(); D.at(x + s * 2.6, z - 0.9, 0.1).partsBin(0.95, 0.75); D.spill('oil', x - 0.6, z + 1.9, 1.8, x); D.at(x - s * 2.3, z + 0.6, 0.3).drum(MAT.panelOlive); D.at(x - s * 2.3, z - 0.4, 0.3).drum(MAT.rustIron); }
    D.at(-11.2, -85.6, 1.5).trolley(true); D.at(11.0, -65.6, 1.4).trolley(true); D.at(3.6, -66.4, 0.3).partsBin(); D.at(-3.4, -87.4, -0.2).partsBin(); D.at(-3.2, -76.2, 0.4).bin(MAT.panelOlive); D.at(3.2, -76.4, 1.2).chair(MAT.toyRed); D.spill('gelSplat', 2.6, -88.6, 1.8, 2); D.spill('rust', -4.6, -80.6, 2.4, 0.6); D.at(-18.6, -73.0, 0.2).heap(5); D.at(18.6, -79.0, 0.2).heap(4); D.at(-17.2, -66.6, 0.6).mop();
    // the wall between the halls
    for (const x of [-11, 11]) { D.at(x, -91.72, 0, 4.0).q('sDispatch', 0, 0, 0.004, 2.7, 0, 'f'); D.at(x, -92.17, Math.PI, 4.0).q('sConveyor', 0, 0, 0.004, 2.7, 0, 'f'); }
    D.hang('sSafe', 0, 2.4, -91.85, 0, 1, 2.6); D.row(['pSmiles', 'pSnag', 'pNight'], -5.6, 1.75, -91.85, 0, 1, 0.95, 1.1); D.hang('pSeven', 4.4, 1.75, -91.85, 0, 1, 0.95, 0.02); D.face(5.9, -91.85, 0, 1, 2.7).clock(); D.face(-1.9, -91.85, 0, 1).extinguisher(); D.face(-16.2, -91.85, 0, 1).rack(1.8, 2.3, 'parts'); D.face(-21.4, -91.85, 0, 1).elec(0.9, 1.2, 6); D.face(17.4, -91.85, 0, 1).rack(2.4, 2.3, 'toys'); D.face(20.4, -91.85, 0, 1).cupboard(MAT.panelOlive, true); D.face(22.2, -91.85, 0, 1).basin();
    // dispatch: a wall map of where they went, weighing, tying up, the rubbish
    D.hang('map', -9.4, 2.1, N, 0, 1, 2.4); D.face(-4.4, N, 0, 1).rack(1.6, 2.3, 'boxes'); D.face(12.4, N, 0, 1).rack(2.0, 2.3, 'toys'); D.hang('sDispatch', 10.0, 3.6, N, 0, 1, 2.6); D.face(16.6, N, 0, 1).cupboard(MAT.panelOlive); D.hang('pDispatch', 18.6, 1.75, N, 0, 1, 0.95, 0.02); D.face(-23.6, N, 0, 1).filing(4, 2); D.hang('pMonth', -12.0, 1.75, N, 0, 1, 0.95);
    D.at(14, -97.5, 0); D.carton(-0.4, 0.95, 0, 0.42, 0.32, 0.36, 0.2, true); D.toybox(0.1, 0.95, 0.05, 0, 0.24, 0.3); D.toybox(0.42, 0.95, -0.06, 3, 0.24, -0.4); D.q('paper1', 0.05, 0.955, 0.3, 0.2, 0, 't', 0.3); D.at(14, -101, 0); D.carton(0.36, 0.95, 0, 0.46, 0.3, 0.38, -0.15); D.drumlet(-0.5, 0.95, -0.1, MAT.toyYellow); D.toybox(-0.12, 0.95, 0.04, 2, 0.24, 0.2);
    D.at(11.8, -99.2, 1.2).chair(MAT.toyBlue); D.at(16.4, -99.0, 0.3).trolley(true); D.at(-10.8, -99.6, 0.5).trolley(true); D.at(-11.4, -96.4, 0.2).heap(5); D.at(8.0, -103.4, 0.7).heap(5); D.at(-6.4, -103.0, 0.2).papers(10, 2.4); D.at(10.4, -95.6, 0).papers(8, 2.0); D.spill('tyre', 17.6, -100.6, 1.1, 0.15); D.spill('tyre', -7.0, -97.6, 1.1, 0.5); D.spill('fArrow', 0, -96.5, 0.9, Math.PI / 2);
    // the foreman's office
    D.hang('sForeman', 15.85, 2.55, -57.7, -1, 0, 1.2); D.hang('punch', 15.85, 1.5, -56.1, -1, 0, 0.62); D.face(15.85, -55.2, -1, 0, 2.3).clock(); D.face(16.15, -54.9, 1, 0, 1.65).board(1.5, 0.9); D.face(21.0, Z, 0, -1).filing(4, 1); D.face(21.6, Z, 0, -1).filing(4, -1); D.face(22.2, Z, 0, -1).filing(3, 2); D.at(21.3, -58.3, Math.PI - 0.3).chair(); D.hang('map', 23.8, 2.0, Z, 0, -1, 1.2); D.hang('pSuggest', X, 1.75, -57.1, -1, 0, 0.75); D.at(18.2, -56.0, 0).papers(9, 1.3); D.at(24.6, -59.9, 0).bin(); D.at(17.0, -59.9, 0.4).tub(1);
  },

  // ---------------------------------------------------------------- 3: the Lower Lab
  L3(D) {
    const C = 2.35, H = 4.5, W = -16, E = 16;
    // the corridor: a sign over every door, notices, charts, what was dropped on the way to the lift
    for (const [n, x, z] of [['sSpecimen', -1, -132.7], ['sObserve', -1, -142.7], ['sRecords', -1, -156.7], ['sCapsule', 1, -138.5], ['sSurgery', 1, -146.7], ['sStaff', 1, -156.7]]) D.hang(n, x * C, 2.78, z, -x, 0, 1.36);
    D.hang('pWave', -C, 1.65, -130.2, 1, 0, 0.8, 0.02); D.hang('sQuiet', C, 1.75, -130.4, -1, 0, 0.8); D.hang('anatomy', C, 1.65, -133.0, -1, 0, 0.8, -0.02); D.hang('wGel', C, 1.75, -135.8, -1, 0, 0.44); D.hang('hands', C, 1.35, -141.2, -1, 0, 1.0); D.hang('pShh', -C, 1.65, -140.4, 1, 0, 0.8, 0.03); D.hang('eyes', C, 1.7, -144.0, -1, 0, 0.6); D.hang('sWash', C, 1.75, -148.6, -1, 0, 0.8); D.hang('pClean', -C, 1.65, -146.2, 1, 0, 0.8, -0.02); D.hang('tally', -C, 1.4, -151.6, 1, 0, 1.0); D.hang('wStop', C, 1.75, -154.6, -1, 0, 0.44); D.hang('pGloves', C, 1.65, -160.6, -1, 0, 0.8, 0.02); D.hang('hands', -C, 1.4, -161.6, 1, 0, 1.1); D.hang('pGel', -C, 1.65, -158.9, 1, 0, 0.8);
    D.face(-C, -137.2, 1, 0).extinguisher(); D.face(C, -152.8, -1, 0).extinguisher(); D.face(-C, -144.8, 1, 0, 2.6).clock(); D.at(-1.75, -154.0, 1.35).wheelchair(); D.face(C, -143.0, -1, 0).radiator(1.0); D.face(-C, -160.4, 1, 0).radiator(1.0); D.at(-1.9, -139.0, 0.4).drip(); D.at(1.95, -159.0, 0.2).bin(MAT.panelWhite);
    for (const [z, x, t] of [[-140.4, 1.1, 0.35], [-143.3, 0.5, 0.05], [-146.3, 0.45, -0.1], [-149.3, 0.7, 0.05], [-152.3, 0.5, 0.12], [-155.3, 0.2, 0.02], [-158.3, 0.2, -0.05], [-161.3, 0.3, 0.06], [-164.3, 0.1, 0.02]]) D.spill('gelSmear', x, z, 0.95, t);
    D.at(-0.8, -147.6, 0).papers(8, 1.4); D.at(0.4, -159.6, 0).papers(6, 1.4); D.spill('gelSplat', 1.0, -138.9, 1.5, 0.4); D.spill('paws', -1.1, -150.0, 0.7, 0.05);
    // the north lobby: a waiting room
    for (const x of [-4.6, 4.6]) D.at(x, -122.4, 0).tub(1, 0.28); D.face(-6.4, -122, 0, -1).radiator(1.2); D.hang('pAtom', -8.0, 1.7, -122, 0, -1, 0.9, 0.02); D.hang('pFirst', -11.0, 1.7, -122, 0, -1, 0.9, -0.02); D.hang('pSeams', -14.4, 1.7, -122, 0, -1, 0.9); D.hang('pLast', 6.0, 1.7, -122, 0, -1, 0.9); D.hang('pNever', 14.4, 1.7, -122, 0, -1, 0.9, -0.02); D.face(9.8, -122, 0, -1, 2.7).clock(); D.at(9.6, -123.6, 0.2).chair(null, true); D.at(11.4, -123.7, 2.4).chair(null, true); D.face(12.0, -122, 0, -1).filing(4, 2); D.face(12.6, -122, 0, -1).filing(4, -1); D.hang('exit', 3.2, 3.3, -122, 0, -1, 0.8);
    D.face(-16, -124.6, 1, 0, 1.6).board(1.4, 0.9); D.hang('sQuiet', 5.2, 2.0, -127.85, 0, 1, 1.0); D.hang('map', 14.4, 1.8, -127.85, 0, 1, 1.4); D.at(5.4, -126.9, 0.9).wheelchair(); D.at(0.4, -125.6, 0).papers(8, 2.0); D.at(-11.6, -125.4, 0).papers(5, 1.0); D.at(14.6, -126.4, 0).bin();
    // the specimen store
    D.at(-3.4, -131.0, 0.3).vat(2.1); D.at(-5.2, -128.8, 0.3).vat(2.1); D.at(-3.4, -136.8, 0.3).vat(2.0); D.at(-4.4, -136.4, 0.3).vat(2.0); D.face(-9.6, -128.15, 0, -1).labBench(3.2); D.hang('anatomy', -12.4, 1.8, -128.15, 0, -1, 0.9); D.hang('plan', -7.0, 1.9, -128.15, 0, -1, 1.0); D.face(-9.4, -139.85, 0, 1).labBench(3.0, false); D.hang('wGel', -7.2, 1.8, -139.85, 0, 1, 0.46); D.row(['xray', 'xray'], -12.4, 1.75, -139.85, 0, 1, 0.5, 0.56); D.spill('gelSplat', -8.2, -133.8, 2.0, 1); D.at(-10.4, -133.9, 0).papers(6, 1.4); D.at(-7.0, -138.0, 1).fallen(MAT.steel);
    // observation: the recorders, the log
    for (let i = 0; i < 3; i++) D.face(-7.6 + i * 0.86, -151.85, 0, 1).mainframe(i + 1); D.face(-5.6, -140.15, 0, -1, 1.65).board(1.8, 0.95, ['paper2', 'kHim', 'paper1', 'plan', 'paper3', 'kPosie']); D.face(-3.4, -140.15, 0, -1).filing(4, 1); D.face(-2.65, -145.6, -1, 0).cupboard(MAT.panelOlive, true); D.hang('pMask', -2.65, 1.65, -150.6, -1, 0, 0.75); D.face(-2.65, -141.4, -1, 0, 2.6).clock(); D.at(-5.2, -147.4, 0).papers(9, 1.6); D.at(-3.4, -151.0, 0).bin();
    // records
    D.at(-4.4, -153.4, 0.3).heap(5); D.at(-13.2, -156.6, 0.2).trolley(true); D.hang('map', -9.0, 1.9, -152.15, 0, -1, 1.5); D.face(-6.0, -152.15, 0, -1, 1.7).board(1.6, 0.95, ['paper2', 'paper2', 'paper1', 'paper2', 'paper3', 'plan']); D.face(-2.65, -153.6, -1, 0).filing(4, 3); D.face(-2.65, -161.4, -1, 0, 2.6).clock(); D.face(-2.65, -159.2, -1, 0).cupboard(MAT.panelOlive); D.at(-8.6, -160.2, 0).papers(16, 2.6); D.at(-7.6, -156.6, 0).papers(12, 2.0); D.at(-9.6, -161.8, 1).fallen(); D.face(-8.0, -163.85, 0, 1).ladder(3.2); D.at(-12.0, -153.2, 0.2).heap(4); D.at(-4.0, -163.0, 0).bin();
    // the capsule room's walls
    D.hang('formula', 10.6, 2.0, -139.85, 0, 1, 2.0); D.hang('wBolt', E, 1.9, -131.4, -1, 0, 0.5); D.hang('wStop', E, 1.9, -132.1, -1, 0, 0.5); D.row(['xray', 'xray', 'xray'], 7.4, 1.8, -139.85, 0, 1, 0.5, 0.56); D.hang('anatomy', E, 1.75, -139.0, -1, 0, 0.8); D.hang('sCapsule', 12.6, 3.2, -139.85, 0, 1, 1.6); D.spill('scorch', 10.4, -134.2, 3.6, 0); D.at(13.8, -138.6, 0).papers(7, 1.2); D.face(E, -133.6, -1, 0).elec(0.8, 1.2, H);
    // surgery
    D.at(5.6, -143.4, 0.25).privacy(1.8); D.at(12.8, -141.3, 2.6).wheelchair(); D.face(5.0, -140.15, 0, -1).basin(); D.face(6.8, -140.15, 0, -1, 1.65).xray(3); D.hang('anatomy', 8.6, 1.75, -140.15, 0, -1, 0.85); D.hang('eyes', 9.6, 1.75, -140.15, 0, -1, 0.62); D.face(11.0, -140.15, 0, -1).cupboard(null, true); D.at(10.4, -147.9, 0.1).drip(); D.spill('gelSplat', 8.6, -145.7, 2.4, 0.6); D.spill('gelSmear', 5.4, -146.3, 0.95, 1.5); D.face(12.6, -151.85, 0, 1).labBench(3.0); D.at(3.4, -150.4, 0.2).trolley(); D.at(3.3, -148.4, 0).bin(MAT.enamel); D.hang('sWash', 5.0, 2.1, -140.15, 0, -1, 0.0001 + 0.9); D.at(6.8, -148.8, 1).fallen(MAT.chrome);
    // the staff office
    D.face(6.0, -152.15, 0, -1, 1.65).board(2.0, 0.95); D.hang('pSpecimen', 8.4, 1.65, -152.15, 0, -1, 0.8, 0.02); D.hang('pHarlan', 9.6, 1.65, -152.15, 0, -1, 0.8, -0.02); D.face(11.2, -152.15, 0, -1, 2.6).clock(); D.face(12.4, -152.15, 0, -1).cupboard(MAT.panelOlive); D.face(13.4, -152.15, 0, -1).filing(4, 1); D.face(14.0, -152.15, 0, -1).filing(4, -1); D.at(12.2, -157.4, 0.2).table(0.7, 0, MAT.wood); D.at(12.9, -156.4, 2.6).chair(MAT.toyRed); D.at(12.6, -158.7, 0.6).chair(MAT.toyBlue); D.at(13.2, -158.6, 1).fallen(MAT.toyRed); D.at(12.8, -163.4, 0).bench(1.8); D.hang('pDoor', 12.6, 1.75, -163.85, 0, 1, 0.8, 0.02); D.hang('pFlame', 14.0, 1.75, -163.85, 0, 1, 0.8, -0.02); D.at(5.4, -157.6, 0).papers(10, 1.8); D.at(4.2, -160.8, 0).tub(1); D.at(10.0, -161.6, 0).bin(); D.face(C + 0.3, -154.6, 1, 0).radiator(1.0);
    // the south lobby
    D.face(-9, -164.15, 0, -1).radiator(1.2); D.hang('pSteps', -13.6, 1.7, -164.15, 0, -1, 0.9, 0.02); D.hang('pDonor', -5.0, 1.7, -164.15, 0, -1, 0.9, -0.03); D.hang('exit', 3.6, 3.2, -164.15, 0, -1, 0.8); D.hang('map', 8.4, 1.8, -164.15, 0, -1, 1.3); D.hang('fKeep', -2.4, 2.4, -170, 0, 1, 0.01 + 1.2); D.at(-13.6, -167.6, 0.4).trolley(true); D.at(-14.8, -169.2, 0).drum(MAT.panelWhite); D.at(-14.1, -169.3, 1).drum(MAT.rustIron); D.at(11.8, -168.6, 0.3).heap(5); D.at(13.8, -166.4, 1.9).wheelchair(); D.face(-8.6, -170, 0, 1).rack(2.2, 2.2, 'jars'); D.face(-5.6, -170, 0, 1).cupboard(); D.spill('gelSplat', 0.3, -166.0, 1.8, 2); D.at(6.2, -166.6, 0).papers(8, 1.6); D.at(4.6, -164.9, 0).tub(1, 0.28);
  },

  // ---------------------------------------------------------------- 4: the Core Reactor
  L4(D, L, S) {
    const W = -40, E = 8, N = -320, Z = -262;
    for (let z = -273.6; z > -318; z -= 7.4) { D.face(W, z, 1, 0).pier(22); D.face(E, z, -1, 0).pier(z > -287 ? 5.5 : 22); }
    for (const x of [-29.6, -21.4, -10.6, -2.4]) D.face(x, Z, 0, -1).pier(20); for (const x of [-34.4, -25.2, -20.0, -5.2, 3.6]) D.face(x, N, 0, 1).pier(20);
    // the pipes that feed it: three round the walls, valves and gauges at hand height
    for (const [y, r, m] of [[2.55, 0.16, MAT.rustIron], [3.2, 0.24, MAT.toyMint], [3.95, 0.12, MAT.copper], [18.4, 0.5, MAT.rustIron], [20, 0.3, MAT.steel]]) { D.face(-3.2, Z, 0, -1, y).pipe(10.4, r, m); D.face(-24.4, Z, 0, -1, y).pipe(12.4, r, m); D.face(-16, N, 0, 1, y < 4 ? y + 1.2 : y).pipe(47, r, m); D.face(W, -295, 1, 0, y).pipe(49, r, m); D.face(E, -303, -1, 0, y).pipe(33, r, m); }
    for (const [x, z, nx, nz] of [[W, -299.4, 1, 0], [E, -299.0, -1, 0], [E, -312.6, -1, 0], [-26.6, Z, 0, -1], [-6.4, Z, 0, -1]]) { D.face(x, z, nx, nz, 1.35).pipe(2.2, 0.1, MAT.rustIron, 0); D.rod(-1.1, 0, 0.17, -1.1, 1.2, 0.17, 0.1, MAT.rustIron, 10); D.rod(1.1, 0, 0.17, 1.1, -1.35, 0.17, 0.1, MAT.rustIron, 10); }
    for (const l of L.lightEntities) if (l.sector === S && l.fixture === 'cage' && l.pos[1] === 10) D.at(l.pos[0], l.pos[2], 0).shade(l.pos[1] + 0.06, 30, 0.6, MAT.panelOlive);
    // the north side: the old computers that watch it, their desk, the switchgear
    for (let i = 0; i < 8; i++) D.face(-28.6 + i * 0.86, Z, 0, -1).mainframe(i); D.at(-25.4, -264.6, Math.PI).console(3.2); D.at(-25.0, -266.4, 0.4).chair(); D.at(-26.6, -266.8, 1).fallen(); D.at(-24.0, -267.2, 0).papers(12, 2.4); D.face(-12.4, Z, 0, -1).elec(1.0, 1.4, 6); D.face(-9.2, Z, 0, -1).elec(1.0, 1.4, 6); D.face(-7.9, Z, 0, -1).elec(0.8, 1.2, 6); D.face(-4.8, Z, 0, -1).bottles(4, [MAT.toyBlue, MAT.toyMint]); D.face(-0.6, Z, 0, -1).rack(2.2, 2.3, 'parts'); D.face(1.6, Z, 0, -1).extinguisher(); D.hang('sCore', -13.0, 4.9, Z, 0, -1, 0.01 + 2.6); D.hang('exit', -18.6, 3.4, Z, 0, -1, 0.9); D.hang('pDial', -19.6, 1.75, Z, 0, -1, 0.95);
    // the west side: coolant
    D.hang('sCoolant', W, 4.9, -285.2, 1, 0, 2.6); D.face(W, -275.4, 1, 0).elec(1.0, 1.4, 8); D.face(W, -278.2, 1, 0).console(1.8, MAT.panelOlive); D.hang('wBolt', W, 1.9, -276.4, 1, 0, 0.5); D.at(-37.6, -285.3, 0.2).drum(MAT.toyBlue); D.at(-38.4, -285.8, 0.8).drum(MAT.toyBlue); D.at(-37.8, -291.6, 0.8).drum(MAT.rustIron, true); D.hang('pHat', W, 1.75, -297.6, 1, 0, 0.95, 0.02); D.face(W, -316.6, 1, 0).rack(2.0, 2.3, 'boxes'); D.face(W, -314.4, 1, 0).extinguisher(); D.spill('oil', -33.4, -286.0, 3.0, 1); D.spill('rust', -34.6, -280.4, 2.6, 2);
    D.at(-33.2, -284.8, 0.3).stand(); D.at(-33.4, -290.6, 0.6).stand();
    // the south: stores, a fitter's bench, the generators
    D.face(-36.6, N, 0, 1).workbench(2.6); D.face(-31.8, N, 0, 1).rack(2.4, 2.3, 'parts'); D.face(-29.4, N, 0, 1).bottles(5); D.hang('sGen', -27.2, 5.6, N, 0, 1, 2.6); D.face(-22.6, N, 0, 1).elec(1.2, 1.5, 9); D.face(-3.2, N, 0, 1).cupboard(MAT.panelOlive, true); D.face(-1.4, N, 0, 1).rack(2.2, 2.3, 'boxes'); D.face(1.6, N, 0, 1).workbench(2.2); D.hang('pPower', 5.4, 1.75, N, 0, 1, 0.95, 0.02); D.hang('wBolt', -20.9, 1.9, N, 0, 1, 0.5);
    D.at(-22.4, -308.2, 0.2).stand(); D.at(-22.4, -314.4, 0.4).stand(); D.spill('oil', -27.0, -310.5, 3.2, 0.5); D.spill('oil', -25.0, -305.4, 2.0, 2); D.at(-32.6, -310.6, 0.6).drum(MAT.rustIron); D.at(-33.4, -311.2, 0.6).drum(MAT.panelOlive); D.at(-33.0, -306.6, 0.8).heap(5);
    // the east: under the stairs and on past them
    D.face(E, -290.4, -1, 0).elec(1.0, 1.4, 9); D.face(E, -292.6, -1, 0).bottles(4); D.face(E, -294.6, -1, 0).workbench(1.7); D.face(E, -308.6, -1, 0).rack(2.0, 2.3, 'parts'); D.face(E, -301.4, -1, 0).reel(); D.hang('pCold', E, 1.75, -314.8, -1, 0, 0.95, 0.02); D.hang('wStop', E, 1.9, -288.6, -1, 0, 0.5); D.hang('pAlone', E, 1.75, -316.2, -1, 0, 0.95, -0.02);
    // the open floor: cables run to it, barrels, cases, a crossing marked round the plinth
    const cab = (x0, z0, x1, z1, k) => { D.at(0, 0); for (let i = 0; i < k; i++) { const P = []; for (let t = 0; t <= 9; t++) { const u = t / 9, w = Math.sin(u * 7 + i * 1.7) * 0.5 * Math.sin(u * Math.PI) + (i - k / 2) * 0.16; P.push([x0 + (x1 - x0) * u + (Math.abs(z1 - z0) > Math.abs(x1 - x0) ? w : 0), 0.035, z0 + (z1 - z0) * u + (Math.abs(z1 - z0) > Math.abs(x1 - x0) ? 0 : w)]); } D.run(P, 0.03 + (i % 3) * 0.008, i % 4 === 2 ? MAT.toyYellow : MAT.cable, 6); } };
    cab(-24.6, -262.6, -20.2, -286.0, 5); cab(-10.4, -262.6, -13.6, -285.0, 4); cab(7.4, -290.6, -9.8, -292.0, 5); cab(-22.0, -318.6, -18.4, -296.8, 4); cab(-39.0, -276.0, -21.8, -288.6, 3);
    for (const [x, z, t] of [[-16, -299.6, 0], [-16, -282.6, 0], [-7.6, -291, 1.57], [-24.4, -291, 1.57]]) D.spill('fKeep', x, z, 3.0, t); D.spill('scorch', -9.4, -297.2, 4.0, 1); D.spill('scorch', -19.0, -281.0, 3.4, 2); D.spill('gelSplat', -21.4, -299.8, 2.4, 2); D.spill('gelSmear', -4.6, -293.0, 1.0, 1.2); D.spill('rust', -2.0, -284.0, 3.0, 1);
    D.at(-28.4, -278.2, 0.4).heap(5); D.at(-1.4, -274.4, 0.6).heap(5); D.at(-6.8, -279.2, 0.3).trolley(true); D.at(-8.6, -307.4, 0.9).trolley(true); D.at(0.4, -312.4, 0.2).heap(4); D.at(-1.6, -297.0, 0.4).drum(MAT.panelOlive); D.at(-0.8, -296.4, 0.4).drum(MAT.rustIron); D.at(-2.4, -295.8, 0.9).drum(MAT.toyRed, true); D.at(3.0, -307.0, 0.3).partsBin(1.4, 1.0); D.at(-12.6, -312.0, 0.3).partsBin(1.4, 1.0); D.at(-31.4, -302.6, 0.2).trolley(true); D.at(-6.4, -311.2, 0).papers(10, 2.6); D.at(-29.6, -293.4, 0).rubble(14, 1.4); D.at(5.4, -288.4, 0).rubble(12, 1.0);
    for (const [x, z] of [[-22.2, -285.0], [-9.8, -297.2]]) D.at(x, z, 0.3).hoist(2.6, 5.74);
    // the control room
    D.hang('sControl', -30.85, 2.85, -265.9, 1, 0, 1.4); D.face(-31.15, -268.9, -1, 0).mainframe(1); D.face(-31.15, -263.9, -1, 0).filing(4, 2); D.face(-37.0, Z, 0, -1, 1.7).board(1.6, 0.9, ['plan', 'paper1', 'paper2', 'paper3']); D.hang('formula', -34.4, 1.95, Z, 0, -1, 1.5); D.face(-32.6, Z, 0, -1, 2.6).clock(); D.at(-34.4, -264.6, 0.2).chair(); D.at(-36.2, -267.6, 2.9).chair(); D.hang('pHum', W, 1.75, -263.8, 1, 0, 0.8); D.at(-35.2, -266.2, 0).papers(10, 1.8); D.at(-32.0, -269.2, 0).bin();
  },

  // ---------------------------------------------------------------- 5: Sunnyside Home
  L5(D, L, S) {
    const N = -390, Z = -340, W = -40, E = 10;
    // (room for the scenes: the lawn under the dome and the way in to it stay clear of anything solid)
    D.keep.push([S, -15, 0, -361, 7.6], [S, -15, 0, -349, 4.6], [S, -15.6, 0, -373, 3.2], [S, -15, 0, -344, 3.4]);
    // the entry
    D.hang('mural', -27.4, 3.3, Z, 0, -1, 7.4); D.hang('sHome', -15, 4.7, Z, 0, -1, 4.6); D.hang('pTea', -11.6, 1.75, Z, 0, -1, 0.95, 0.02); D.hang('pChoo', 1.0, 1.75, Z, 0, -1, 0.95, -0.02); D.hang('pBedHug', 2.3, 1.75, Z, 0, -1, 0.95, 0.02); D.hang('pSeek', 3.6, 1.75, Z, 0, -1, 0.95); D.row(['kSun', 'kHouse', 'kPosie', 'kFam', 'kTrain', 'kHim'], -4.4, 2.35, Z, 0, -1, 0.62, 0.9); D.face(-19.2, Z, 0, -1, 2.7).clock(); D.face(5.8, Z, 0, -1).rack(2.0, 1.6, 'toys', MAT.toyBlue); D.face(8.2, Z, 0, -1).chest(); D.face(E, -343.4, -1, 0).radiator(1.6); D.hang('pBrush', E, 1.75, -345.6, -1, 0, 0.95, 0.02); D.at(6.6, -343.8, 0.4).horse(); D.at(3.4, -344.6, 0.3).table(0.6, 4); D.spill('rug', 3.6, -344.4, 3.4, 0); D.spill('rug', -28.0, -346.0, 3.6, 0.4); D.at(-37.6, -341.0, 0.5).tub(0, 0.34); D.at(-22.8, -346.8, 0.8).trike(); D.at(-29.0, -346.4, 0).blocks(9); D.at(-26.4, -345.2, 0).ball(0, 0, 0.24, MAT.toyYellow); D.at(-34.6, -346.6, 0).rings(0, 0); D.hang('hands', W, 1.2, -345.0, 1, 0, 1.0); D.face(W, -347.2, 1, 0).chest(MAT.toyBlue); D.at(-8.0, -345.6, 0).papers(7, 1.6); D.spill('gelSmear', -13.0, -345.4, 1.0, 0.2);
    for (const [a, b] of [[[-19.5, 5.2, -348], [-39.6, 5.0, -342]], [[-10.5, 5.2, -348], [9.6, 5.0, -342]], [[-19.5, 5.2, -348], [-20, 5.4, -340.2]], [[-10.5, 5.2, -348], [-10, 5.4, -340.2]]]) D.garland(a, b, 0.6);
    // the courtyard: bunting from the dome's legs to the pillar, paper stars, toys round the edge, a chalked game
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4, x = -15 + Math.cos(a) * 13.4, z = -366 + Math.sin(a) * 13.4; D.garland([x, 7.4, z], [-15 + Math.cos(a) * 0.8, 9.4, -366 + Math.sin(a) * 0.8], 1.2, i % 2 ? 'stars' : ''); }
    D.spill('hop', -18.6, -351.4, 1.3, 1.2); D.spill('hop', -4.0, -367.6, 1.3, 0.3); D.at(-26.8, -368.8, 0.7).trike(); D.at(-3.0, -374.0, 2.0).horse(); D.at(-4.8, -363.4, 0).blocks(10); D.at(-25.6, -365.0, 0).ball(0, 0, 0.3, MAT.toyBlue); D.at(-10.6, -376.4, 0).ball(0, 0, 0.26, MAT.toyYellow); D.at(-26.4, -374.0, 0.2).bench(1.9); D.at(-13.0, -379.6, 0).bench(1.9); D.at(-2.6, -371.4, 1.57).bench(1.9); D.at(-18.4, -380.4, 0.3).table(0.7, 5, MAT.toyMint); for (const [x, z, k] of [[-27.6, -354.6, 0], [-27.8, -371.6, 2], [-27.8, -379.6, 4], [-2.0, -346.6, 0], [-1.4, -365.6, 2], [-3.0, -381.6, 0], [-14.6, -381.8, 4]]) D.at(x, z, k).tub(k, 0.32); D.at(-21.4, -378.0, 0).papers(8, 2.0); D.spill('paws', -12.6, -374.8, 1.0, 0.4); D.spill('gelSplat', -6.2, -366.6, 2.0, 0.4);
    // the dormitory's front: their pictures, height marks, the sign
    D.hang('sDorm', -28.85, 2.85, -356.4, 1, 0, 1.6); D.hang('sDorm', -28.85, 2.85, -375.4, 1, 0, 1.6); D.row(['kSun', 'kHouse', 'kFam', 'kPosie', 'kTrain', 'kHim', 'kSun', 'kPosie'], -28.85, 1.5, -359.0, 1, 0, 0.7, 0.95); D.hang('pRules', -28.85, 1.75, -368.8, 1, 0, 0.95, 0.02); D.hang('pSays', -28.85, 1.75, -370.2, 1, 0, 0.95, -0.02); D.hang('hands', -28.85, 1.0, -372.4, 1, 0, 1.0); D.hang('pBath', -28.85, 1.75, -353.0, 1, 0, 0.95); D.hang('mural', -28.85, 3.45, -365.4, 1, 0, 5.2);
    // the dormitory
    D.hang('sQuiet', -34.4, 2.4, -383.85, 0, 1, 1.0); D.row(['kSun', 'kPosie', 'kFam'], -33.0, 1.7, -383.85, 0, 1, 0.6, 0.9); D.face(-37.6, -383.85, 0, 1).radiator(1.4); D.face(-34.4, -383.85, 0, 1).chest(MAT.toyMint); D.hang('kHim', W, 1.75, -354.6, 1, 0, 0.6, 0.03); D.hang('kHouse', W, 1.75, -358.7, 1, 0, 0.6, -0.03); D.hang('tally', W, 1.6, -362.9, 1, 0, 0.8); D.hang('kTrain', W, 1.75, -371.4, 1, 0, 0.6, 0.02); D.hang('kFam', W, 1.75, -375.8, 1, 0, 0.6, -0.02); D.hang('kPosie', -29.15, 1.75, -363.0, -1, 0, 0.6, 0.02); D.hang('kSun', -29.15, 1.75, -367.2, -1, 0, 0.6, 0.02); D.hang('hands', -29.15, 1.1, -371.2, -1, 0, 0.9); D.face(-31.4, -350.15, 0, -1).chest(MAT.toyYellow); D.hang('pGoodnight', -38.4, 1.75, -350.15, 0, -1, 0.85); D.face(-37.0, -350.15, 0, -1, 2.7).clock();
    D.at(-33.4, -363.2, 0.7).trike(); D.at(-35.6, -371.4, 0).blocks(8); D.at(-33.0, -355.4, 0).rings(0, 0); D.at(-34.8, -377.8, 0).ball(0, 0, 0.22, MAT.toyRed); D.at(-34.6, -367.6, 0.5).table(0.55, 4, MAT.toyBlue); D.at(-34.2, -358.6, 0).papers(6, 1.4); D.garland([-39.8, 4.1, -356], [-29.2, 4.1, -362], 0.4, 'stars'); D.garland([-39.8, 4.1, -372], [-29.2, 4.1, -366], 0.4, 'stars'); D.garland([-39.8, 4.1, -380], [-29.2, 4.1, -374], 0.4);
    // the classroom
    D.at(5, -348.2, Math.PI, 1.65).q('board', 0, 0, 0.006, 5.8, 1.26, 'f'); D.hang('sClass', -0.15, 2.85, -356.65, -1, 0, 1.6); D.hang('abc', 5.0, 2.72, -348.15, 0, -1, 8.4); D.face(E, -351.6, -1, 0).rack(1.8, 1.7, 'books', MAT.wood); D.face(E, -354.0, -1, 0).chest(MAT.toyPurple); D.face(E, -357.0, -1, 0).radiator(1.4); D.row(['kSun', 'kHim', 'kFam', 'kTrain'], E, 1.75, -358.6, -1, 0, 0.62, 0.86); D.hang('map', E, 2.4, -353.4, -1, 0, 1.4); D.hang('anatomy', 0.15, 1.75, -350.4, 1, 0, 0.8); D.hang('pLetter', 0.15, 1.75, -352.0, 1, 0, 0.8, 0.02); D.row(['kPosie', 'kHouse', 'kHim'], 0.15, 1.6, -359.6, 1, 0, 0.62, 0.9); D.face(9.0, -348.15, 0, -1, 2.2).clock(); D.at(5.0, -349.2, Math.PI).chair(null); D.at(5, -350.4, 0); D.clutter(1.6, 0.9, 0.95, 'phone'); D.at(8.8, -362.6, 0.4).horse(); D.spill('rug', 8.2, -361.6, 2.4, 0); D.at(1.2, -362.2, 0).blocks(6); D.at(1.2, -354.4, 0).papers(8, 1.2);
    // the maintenance room and the boiler room
    D.hang('sBoiler', -8.0, 2.62, -382.85, 0, 1, 1.0); D.row(['tally', 'kHim'], -26.85, 1.5, -384.4, 1, 0, 0.7, 0.9); D.hang('hands', -25.2, 1.4, -383.15, 0, -1, 0.9); D.face(-23.0, -383.15, 0, -1).elec(0.7, 1.0, 3.2); D.at(-18.2, -384.2, 0).drum(MAT.rustIron); D.face(-26.0, N, 0, 1).mop(); D.at(-21.4, -386.0, 0).papers(6, 1.2); D.spill('oil', -20.6, -387.6, 1.6, 1);
    D.face(-5.4, N, 0, 1).truck(); D.face(-4.15, -385.0, -1, 0).elec(0.7, 1.0, 3.2); D.at(-11.4, -389.2, 0.4).drum(MAT.rustIron); D.at(-5.0, -388.6, 0).rubble(26, 0.6, MAT.rubber); D.hang('wHand', -11.85, 1.9, -385.0, 1, 0, 0.4); D.hang('sNoSmoke', -10.6, 2.2, -383.15, 0, -1, 0.9); D.spill('oil', -8.4, -385.2, 1.8, 2);
    // the south hall, on the way to the train
    D.hang('pParade', E, 1.75, -373.0, -1, 0, 0.95, 0.02); D.hang('mural', 3.6, 3.4, N, 0, 1, 7.4); D.face(1.0, N, 0, 1).chest(MAT.toyRed); D.face(3.0, N, 0, 1).rack(2.0, 1.7, 'toys', MAT.toyYellow); D.face(6.0, N, 0, 1).rack(1.8, 1.7, 'books', MAT.wood); D.face(-1.6, N, 0, 1).radiator(1.4); D.at(5.4, -384.2, 0.3).table(0.6, 4, MAT.toyRed); D.at(1.4, -380.4, 0.4).heap(5); D.at(7.6, -375.0, 1.1).trolley(true); D.hang('exit', E, 4.0, -369.4, -1, 0, 1.1); D.hang('pBand', E, 1.75, -365.6, -1, 0, 0.95); D.spill('rug', 5.2, -384.2, 3.0, 0); D.at(2.4, -372.4, 0).papers(9, 2.0); D.spill('tyre', 6.0, -369.4, 1.0, 1.57);
    D.face(-30.0, N, 0, 1).rack(2.2, 2.2, 'boxes'); D.at(-34.0, -387.4, 0.4).heap(5); D.at(-37.6, -386.8, 0.4).trolley(true); D.hang('pFamily', -34.6, 1.75, N, 0, 1, 0.95, 0.03); D.hang('hands', W, 1.3, -387.0, 1, 0, 1.1);
  }
};
