// =====================================================================================
// SIDE QUESTS and the FOUR COLLECTIBLES. There are only four collectibles in the game now (the little lost toys
// are gone), and each one is earned: somebody asks you for something - three things lost somewhere on this
// floor - and when you have found all three they give you a figurine. Two are painted, two are solid gold.
//   THE HOSPITAL (after the PACK 4.0): Mr. Morsel's three stitching buttons  -> MR. MORSEL FIGURINE (painted)
//   THE STATION YARD (once Posie is safe):  three spilled film canisters       -> GOLDEN STARBY (gold)
//   THE FABRICATION LINE: Posie's three hair ribbons                         -> POSIE FIGURINE (painted)
//   THE SORTING HUB: Harlan's three burned-out vacuum tubes                  -> GOLDEN SCREEN-HEAD (gold)
// Where the three things lie is different every time you start a quest: anywhere you can walk to on that
// floor, well away from you (the nav grid finds the spots). Starby's arrow points at the nearest one.
// The figurine itself appears on the floor at your feet when the quest is done: pick it up (it is a normal
// collectible pickup, saved with your checkpoints).
// =====================================================================================
const SIDE_QUESTS = [
  { id: 'buttons', sector: 8, area: [14.8, -244.0, 44.0, -218.2], giver: 'THIMBLE', item: 'button', name: 'STITCHING BUTTON',
    when: () => typeof Prologue !== 'undefined' && Prologue.on() && Prologue.part === 3 && Cast.plush.mode === 'FOLLOW',
    intro: ['(patting his chest) Oh no. Oh no no no. Bud, my buttons! Three of them popped off when I was banging on that door. They\'re somewhere in this ward.',
            'Help me find them? I can\'t go round with my stuffing showing. It\'s undignified.'],
    found: ['That\'s one of mine!', 'Two! One more, bud.'],
    done: ['All three! You\'re a hero. Here - I\'ve been carving this for ages. It\'s me. Well. A better-looking me.'],
    reward: { c: 0, label: 'MR. MORSEL FIGURINE', fig: 'morsel', gold: false } },
  { id: 'reels', sector: 6, giver: 'THIMBLE', item: 'reel', name: 'FILM CANISTER',
    when: () => Game.stage === 5 && !(typeof Prologue !== 'undefined' && Prologue.on()) && typeof DeepWorks !== 'undefined' && DeepWorks.met,
    intro: ['Film canisters! One\'s spilled open over there. Somebody\'s home movies, all over the yard.',
            'Find all three tins and I bet there\'s something in it for us. There\'s always something in it.'],
    found: ['Another tin!', 'Two down. One left somewhere.'],
    done: ['All three reels. ...Hey, there\'s something in the last tin. Something gold. Bud, it\'s HIM. It\'s Starby!'],
    reward: { c: 1, label: 'GOLDEN STARBY', fig: 'star', gold: true } },
  { id: 'ribbons', sector: 7, giver: 'MARIGOLD', item: 'ribbon', name: 'HAIR RIBBON',
    when: () => Game.stage === 6,
    intro: ['(touching her hair) My ribbons... the belts tore them out when he carried me through here. Three of them. Red ones.',
            'Would you look for them? I know it is silly. I only want something that is still mine.'],
    found: ['(softly) That one is mine.', 'Only one more.'],
    done: ['All three. Thank you. ...Here. I made this a long time ago, to remember what I looked like. You keep it.'],
    reward: { c: 2, label: 'POSIE FIGURINE', fig: 'posie', gold: false } },
  { id: 'tubes', sector: 9, giver: 'RADIO', item: 'tube', name: 'VACUUM TUBE',
    when: () => Game.stage === 8,
    intro: ['(radio static) While you are down there. My old set in the hub burned out three valves. Vacuum tubes - glass, about so big. They glow when they are warm.',
            'Bring them in and I will make it worth your while. I always pay my debts, Rich.'],
    found: ['(over the radio) Careful with that one. It is older than you are.', 'Two. You are better at this than my staff ever were.'],
    done: ['(a warm hum on the radio) There. The old set sings again. Look down - I left you a present. Do not say I never gave you anything.'],
    reward: { c: 3, label: 'GOLDEN SCREEN-HEAD', fig: 'screen', gold: true } }
];
// the four figurines are ordinary collectible pickups, locked until their quest is done
for (const Q of SIDE_QUESTS) PICKUP_SPOTS.push({ kind: 'collect', c: Q.reward.c, label: Q.reward.label, sector: Q.sector, pos: [0, -40, 0], lockIf: 'quest:' + Q.id, fig: Q.reward.fig, gold: Q.reward.gold });

const SideQuests = {
  state: {}, tmp: V3.create(), tmp2: V3.create(), path: new Float32Array(400), seed: 1,
  reset() { this.state = {}; },
  isDone(id) { const s = this.state[id]; return !!(s && s.done); },
  // after a checkpoint load: a figurine you already have means its quest is done; anything half-done starts over
  sync() {
    for (const Q of SIDE_QUESTS) {
      const p = Gear.pickups.find(q => q.kind === 'collect' && q.lockIf === 'quest:' + Q.id);
      if (p && p.taken) this.state[Q.id] = { done: true, items: [], got: 3 };
      else delete this.state[Q.id];
    }
  },
  // three spots you can walk to on this floor, well apart and well away from you
  scatter(Q) {
    const b = Player.body.pos, s = Level.sectors[Q.sector], A = Q.area || [s.min[0] + 1, s.min[2] + 1, s.max[0] - 1, s.max[2] - 1], out = [];
    for (let tries = 0; tries < 160 && out.length < 3; tries++) {
      const x = A[0] + gameRng() * (A[2] - A[0]), z = A[1] + gameRng() * (A[3] - A[1]);
      const n = NavGrid.findPath(b[0], b[2], x, z, this.path, 200);
      if (n < 2) continue;
      const ex = this.path[(n - 1) * 2], ez = this.path[(n - 1) * 2 + 1];
      if (Math.hypot(ex - x, ez - z) > 1.2 || Level.sectorAt(ex, ez) !== Q.sector) continue;
      if (Q.area && !(ex > A[0] && ex < A[2] && ez > A[1] && ez < A[3])) continue;
      if (Math.hypot(ex - b[0], ez - b[2]) < 5 || out.some(o => Math.hypot(o[0] - ex, o[2] - ez) < 4.5)) continue;
      out.push([ex, 0.06, ez]);
    }
    return out;
  },
  update(dt) {
    if (!Game.isGameplay() || Game.cutsceneActive()) return;
    const b = Player.body.pos;
    for (const Q of SIDE_QUESTS) {
      let S = this.state[Q.id];
      if (S && S.done) continue;
      if (!Q.when() || Streaming.current !== Q.sector) continue;
      // offered: the first quiet moment on that floor, after a little while there
      if (!S) {
        S = this.state[Q.id] = { t: 0, items: null, got: 0, done: false };
      }
      if (!S.items) {
        S.t += dt;
        if (S.t < 12 || Dialogue.busy()) continue;
        S.items = this.scatter(Q).map(p => ({ pos: V3.create(p[0], p[1], p[2]), got: false, spin: gameRng() * 6 }));
        if (S.items.length < 3) { S.items = null; S.t = 6; continue; }
        for (const l of Q.intro) Dialogue.say(Q.giver, l);
        GrabPack.showHint('SIDE QUEST: find three ' + Q.name + 'S on this floor (' + Q.reward.label + ')');
        sfx('checkpoint');
        continue;
      }
      // picked up just by walking over them
      for (const it of S.items) {
        if (it.got || Math.hypot(it.pos[0] - b[0], it.pos[2] - b[2]) > 1.0) continue;
        it.got = true; S.got++;
        sfx('pickup', it.pos); Particles.burst(it.pos, 10, 'spark');
        if (S.got < 3) { GrabPack.showHint(Q.name + ' ' + S.got + ' OF 3'); Dialogue.say(Q.giver, Q.found[S.got - 1]); }
        else this.finish(Q, S);
      }
    }
  },
  finish(Q, S) {
    S.done = true;
    for (const l of Q.done) Dialogue.say(Q.giver, l);
    // the figurine on the floor in front of you
    const p = Gear.pickups.find(q => q.kind === 'collect' && q.lockIf === 'quest:' + Q.id);
    if (p) {
      const f = Renderer.camFwd, b = Player.body.pos, k = Math.hypot(f[0], f[2]) || 1;
      V3.set(p.pos, b[0] + f[0] / k * 1.3, 0.05, b[2] + f[2] / k * 1.3); p.sector = Level.sectorAt(p.pos[0], p.pos[2]);
      Particles.burst(p.pos, 24, 'spark');
    }
    sfx('checkpoint'); if (typeof Pip !== 'undefined') Pip.react('stars', 3);
    GrabPack.showHint('SIDE QUEST DONE - ' + Q.reward.label + ' (pick it up)');
  },
  // the nearest thing still to find, for Starby's arrow
  arrow() {
    const b = Player.body.pos;
    let best = null, bd = 1e9;
    for (const Q of SIDE_QUESTS) {
      const S = this.state[Q.id];
      if (!S || S.done || !S.items || Streaming.current !== Q.sector) continue;
      for (const it of S.items) { if (it.got) continue; const d = Math.hypot(it.pos[0] - b[0], it.pos[2] - b[2]); if (d < bd) { bd = d; best = it.pos; } }
    }
    return best;
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    const R = RenderQueue, t = Game.time;
    for (const Q of SIDE_QUESTS) {
      const S = this.state[Q.id];
      if (!S || S.done || !S.items || !vis[Q.sector]) continue;
      for (const it of S.items) {
        if (it.got) continue;
        const p = it.pos, bob = Math.sin(t * 2.2 + it.spin) * 0.03, ky = t * 1.3 + it.spin;
        this.drawItem(R, Q.item, p[0], p[1] + 0.12 + bob, p[2], ky, t);
        // a soft pulse of light under it so you can spot it across the room
        const g = R.trs('sphereLow', MAT.screen, p[0], p[1] + 0.02, p[2], 0, 0, 0, 0.16, 0.01, 0.16, false);
        if (g) { const k = 0.35 + 0.25 * Math.sin(t * 4 + it.spin); g.emis[0] = 1.0 * k; g.emis[1] = 0.85 * k; g.emis[2] = 0.4 * k; }
      }
    }
  },
  drawItem(R, kind, x, y, z, ky, t) {
    const tint = (it, r, g, b) => { if (it) { it.tint[0] = r; it.tint[1] = g; it.tint[2] = b; } return it; };
    if (kind === 'button') {
      // a big four-hole coat button, stood on its edge
      tint(R.trs('cyl', MAT.plastic, x, y, z, ky, Math.PI / 2, 0, 0.09, 0.025, 0.09, true), 1.3, 0.25, 0.25);
      tint(R.trs('torus', MAT.plastic, x, y, z, ky, Math.PI / 2, 0, 0.085, 0.085, 0.085, false), 1.0, 0.18, 0.18);
      for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tint(R.trs('cyl', MAT.rubber, x + Math.cos(ky) * a * 0.022, y + c * 0.022, z - Math.sin(ky) * a * 0.022, ky, Math.PI / 2, 0, 0.011, 0.03, 0.011, false), 0.15, 0.05, 0.05);
    } else if (kind === 'reel') {
      // a flat steel film tin, lid ajar, film curling out
      tint(R.trs('cyl', MAT.steel, x, y - 0.06, z, ky, 0, 0, 0.16, 0.035, 0.16, true), 0.85, 0.85, 0.9);
      tint(R.trs('cyl', MAT.steel, x + 0.05, y - 0.01, z, ky, 0, 0.35, 0.155, 0.012, 0.155, false), 0.7, 0.7, 0.75);
      tint(R.trs('torus', MAT.rubber, x - 0.03, y - 0.03, z + 0.02, ky, 0, 0, 0.12, 0.12, 0.12, false), 0.25, 0.2, 0.15);
    } else if (kind === 'ribbon') {
      // a red silk bow: two loops and two tails round a knot
      for (const s of [-1, 1]) {
        tint(R.trs('cone', MAT.clothWine, x + Math.cos(ky) * s * 0.07, y, z - Math.sin(ky) * s * 0.07, ky, 0, s * Math.PI / 2, 0.05, 0.09, 0.03, true), 1.5, 0.2, 0.25);
        tint(R.trs('box', MAT.clothWine, x + Math.cos(ky) * s * 0.03, y - 0.07, z - Math.sin(ky) * s * 0.03, ky, 0, s * 0.35, 0.025, 0.12, 0.008, false), 1.4, 0.18, 0.22);
      }
      tint(R.trs('sphereLow', MAT.clothWine, x, y, z, ky, 0, 0, 0.03, 0.03, 0.03, false), 1.2, 0.15, 0.2);
    } else {
      // a vacuum tube: a glass envelope with a warm filament, on a black bakelite base with pins
      tint(R.trs('cyl', MAT.rubber, x, y - 0.08, z, ky, 0, 0, 0.045, 0.04, 0.045, true), 0.25, 0.22, 0.2);
      const g = R.trs('cyl', MAT.screen, x, y + 0.02, z, ky, 0, 0, 0.04, 0.17, 0.04, false);
      if (g) { const k = 0.6 + 0.2 * Math.sin(t * 9); g.emis[0] = 1.6 * k; g.emis[1] = 0.6 * k; g.emis[2] = 0.15 * k; }
      tint(R.trs('sphereLow', MAT.screen, x, y + 0.11, z, 0, 0, 0, 0.04, 0.03, 0.04, false), 0.6, 0.65, 0.7);
    }
  },
  // the figurines: half a metre on a round plinth, gold or painted, turning slowly. x, y, z is the floor
  drawFigurine(R, fig, gold, x, y, z, ky, t) {
    const G = gold;
    const col = (it, r, g, b) => {
      if (!it) return it;
      if (G) { it.tint[0] = 1.65; it.tint[1] = 1.25; it.tint[2] = 0.42; const k = 0.06 + 0.04 * Math.sin(t * 3 + x); it.emis[0] = k * 1.2; it.emis[1] = k; it.emis[2] = k * 0.3; }
      else { it.tint[0] = r; it.tint[1] = g; it.tint[2] = b; }
      return it;
    };
    const mat = m => (G ? MAT.copper : m);
    const ca = Math.cos(ky), sa = Math.sin(ky), at = (lx, ly, lz) => [x + ca * lx + sa * lz, y + ly, z - sa * lx + ca * lz];
    const put = (mesh, m, lx, ly, lz, sx, sy, sz, r, g, b, yaw, pitch, roll, cast) => { const p = at(lx, ly, lz); return col(R.trs(mesh, mat(m), p[0], p[1], p[2], ky + (yaw || 0), pitch || 0, roll || 0, sx, sy, sz, !!cast), r, g, b); };
    // the plinth: a stepped round base with a brass name band
    const pl = R.trs('cyl', G ? MAT.copper : MAT.wood, x, y + 0.05, z, ky, 0, 0, 0.17, 0.1, 0.17, true); if (pl) { pl.tint[0] = G ? 1.2 : 0.55; pl.tint[1] = G ? 0.9 : 0.35; pl.tint[2] = G ? 0.35 : 0.2; }
    const bd = R.trs('cyl', MAT.copper, x, y + 0.085, z, ky, 0, 0, 0.175, 0.02, 0.175, false); if (bd) { bd.tint[0] = 1.5; bd.tint[1] = 1.15; bd.tint[2] = 0.45; }
    const y0 = 0.1;
    if (fig === 'morsel') {
      // a little stitched plush: pear body, round head, button eyes, stitched grin, his staff across his back
      put('sphere', MAT.canvas, 0, y0 + 0.12, 0, 0.1, 0.12, 0.09, 0.85, 0.7, 0.5, 0, 0, 0, true);
      put('sphere', MAT.canvas, 0, y0 + 0.29, 0, 0.085, 0.08, 0.08, 0.9, 0.75, 0.55, 0, 0, 0, true);
      for (const s of [-1, 1]) {
        put('cyl', MAT.rubber, s * 0.03, y0 + 0.3, 0.075, 0.016, 0.008, 0.016, 0.1, 0.1, 0.12, 0, Math.PI / 2, 0);
        put('sphereLow', MAT.canvas, s * 0.1, y0 + 0.16, 0, 0.035, 0.07, 0.035, 0.8, 0.65, 0.45, 0, 0, s * 0.5);
        put('sphereLow', MAT.canvas, s * 0.045, y0 + 0.02, 0.01, 0.04, 0.03, 0.05, 0.75, 0.6, 0.42);
      }
      put('box', MAT.rubber, 0, y0 + 0.255, 0.078, 0.06, 0.006, 0.004, 0.3, 0.1, 0.1);
      put('box', MAT.clothCream, 0.02, y0 + 0.34, 0.02, 0.07, 0.015, 0.09, 0.95, 0.92, 0.85, 0, 0, 0.3);   // his bandage
      put('cyl', MAT.steel, 0, y0 + 0.2, -0.09, 0.008, 0.36, 0.008, 0.8, 0.8, 0.85, 0, 0, 0.7);             // the needle staff
    } else if (fig === 'star') {
      // Starby: a five-point star with a round face, standing on one point
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2;
        put('cone', MAT.paint, Math.sin(a) * 0.09, y0 + 0.2 + Math.cos(a) * 0.09, 0, 0.05, 0.11, 0.03, 1.5, 1.2, 0.3, 0, 0, -a, true);
      }
      put('cyl', MAT.paint, 0, y0 + 0.2, 0, 0.08, 0.045, 0.08, 1.5, 1.2, 0.3, 0, Math.PI / 2, 0, true);
      put('cyl', MAT.screen, 0, y0 + 0.2, 0.024, 0.058, 0.004, 0.058, 0.2, 0.2, 0.2, 0, Math.PI / 2, 0);
      for (const s of [-1, 1]) put('sphereLow', MAT.paint, s * 0.022, y0 + 0.215, 0.03, 0.009, 0.012, 0.004, 0.1, 0.1, 0.1);
    } else if (fig === 'posie') {
      // Posie: a little porcelain doll in a long dress and a hooded cloak, one teal eye
      put('cone', MAT.clothWine, 0, y0 + 0.13, 0, 0.11, 0.26, 0.11, 0.55, 0.15, 0.25, 0, 0, 0, true);
      put('sphere', MAT.porcelain, 0, y0 + 0.31, 0, 0.065, 0.07, 0.065, 0.95, 0.9, 0.88, 0, 0, 0, true);
      put('sphere', MAT.clothWine, 0, y0 + 0.33, -0.012, 0.075, 0.075, 0.072, 0.35, 0.1, 0.18);                // the hood
      put('sphereLow', MAT.screen, 0.022, y0 + 0.315, 0.058, 0.013, 0.013, 0.006, 0.2, 0.9, 0.8);
      put('box', MAT.rubber, -0.022, y0 + 0.315, 0.06, 0.016, 0.004, 0.004, 0.1, 0.1, 0.1);
      for (const s of [-1, 1]) put('sphereLow', MAT.porcelain, s * 0.07, y0 + 0.2, 0.03, 0.02, 0.06, 0.02, 0.95, 0.9, 0.88, 0, 0, s * 0.3);
    } else {
      // Harlan's screen-head: an old CRT set on a coat collar, an eye on its glass
      put('box', MAT.clothCream, 0, y0 + 0.1, 0, 0.16, 0.2, 0.09, 0.25, 0.22, 0.2, 0, 0, 0, true);
      put('box', MAT.plastic, 0, y0 + 0.29, 0, 0.17, 0.14, 0.13, 0.8, 0.72, 0.55, 0, 0, 0, true);
      const sc = put('box', MAT.screen, 0, y0 + 0.29, 0.066, 0.12, 0.09, 0.004, 0.3, 0.3, 0.35);
      if (sc && !G) { sc.emis[0] = 0.2; sc.emis[1] = 0.3; sc.emis[2] = 0.9; }
      put('sphereLow', MAT.porcelain, 0, y0 + 0.29, 0.07, 0.03, 0.02, 0.006, 0.95, 0.95, 0.95);
      for (const s of [-1, 1]) put('cyl', MAT.steel, s * 0.04, y0 + 0.39, 0, 0.004, 0.08, 0.004, 0.6, 0.6, 0.6, 0, 0, s * 0.5);
    }
  }
};
