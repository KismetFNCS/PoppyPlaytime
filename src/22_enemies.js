// =====================================================================================
// EARLY ENEMIES (before the Spoolwright shows itself) - two old Playtime-style toys:
//
//   CHUCKLES THE CHERUB - there is only ONE. A long furry caterpillar of armoured segments on thick, jointed
//     mechanical legs, steel spines down its back, the vintage jester face on a ribbed neck. One real arm in a
//     white glove dangles a pocket watch on a chain (you hear it ticking before you see him); his other "arm"
//     is one of his legs, a big bladed limb he walks on like a crutch and raises when he wakes.
//     He speaks deep, slow and raspy, mostly in a whisper - and ROARS when you wake him.
//       SIT    curled up asleep facing the wall in one of his lairs, the watch ticking, a backwards lullaby
//       ALERT  come within 5 m and his head SNAPS round 180 degrees, he roars and sirens (which brings
//              Seraphim Sam down from the rafters)
//       FLEE   he drops low and drags himself into the nearest vent. He never attacks you.
//       GONE   a while later he comes out of another lair further on. Smash him and he pulls himself back
//              together and returns later.
//     Acid puddles under the vents give away where he hides.
//
//   SERAPHIM SAM - a towering parade marionette: a cracked porcelain angel face in a dark hood, a tattered
//     purple-and-gold jester tunic hung with bells, six mechanical wings of rusted rods and brake lines
//     ending in tools (needles, scissors, saw blades), and a bundle of cables dragging down to a two-wheel rig.
//       PROWL  hangs from the rafters by its wings, silent but for metal scraping; you see its red eye
//       DROP   a Cherub's siren nearby, or your light held on its face for 2 s, brings it crashing down
//       CHASE  it rolls after you, scissors snapping, booming over its chest PA. Sprint, break line of sight
//              or get into a locker; a strike hurts badly, then it climbs back up
//       Your hands stun it for longer or shorter depending on the hand (charged hits the longest).
// =====================================================================================
// his lairs: he lives in THE BELFRY now (off the fabrication line's west wall), nowhere on the opening floors.
// sector, x, z, facing yaw (toward the wall), flee vent x, z
const CHERUB_LAIRS = [
  [19, -36.5, -196, Math.PI / 2, -43.6, -190],    // asleep on the clock dais, facing the great clock
  [19, -30, -212.4, 0, -30, -213.7],              // the north vent
  [19, -30, -179.6, Math.PI, -30, -178.3]         // the south vent
];
// THE REVEAL (the fabrication line): you walk in, the lights stutter, his watch starts ticking somewhere, and
// the view is drawn to him crawling out across the floor; he stops, his head snaps round to you, he roars and
// drags himself into the vent on the west wall
const CHERUB_REVEAL = { sector: 7, from: [-5.5, -195.6], to: [-16.2, -195.4], trigger: -181.5 };
// Chuckles' own voice: deep, slow and raspy; mostly quiet, a (roaring ...) line is LOUD
const CHERUB_LINES = {
  sleep: [
    '(low and raspy, barely a breath) ...tick... tock... tick... I can hear you counting too.',
    '(a deep, rattling whisper) Shhh. Don\'t wake me. You won\'t like me awake.',
    '(raspy, slow, half asleep) Every minute you spend down here... is a minute I get to keep.',
    '(a deep, wet breath) Closer... let me see what time you are.'
  ],
  wake: [
    '(roaring, the voice tearing) YOU\'RE LATE!',
    '(bellowing) TIME\'S UP!',
    '(roaring) I SAID... DON\'T... WAKE ME!'
  ],
  flee: [
    '(low, already somewhere in the walls) ...plenty of time. I have all of yours.',
    '(raspy, fading into the vent) Tick... tock...'
  ],
  vent: [
    '(deep, from inside the vent) ...I know where you\'re going. I got there first.',
    '(a raspy chuckle in the walls) Heh... heh... heh... I hear your heart. It\'s running fast.',
    '(whispering through the grate) The watch never stops. Neither do I.'
  ],
  broken: '(a roar breaking into static) YOU... BROKE... MY... CLOCK...'
};
const cherubLine = k => { const L = CHERUB_LINES[k]; return L[Math.floor(gameRng() * L.length) % L.length]; };
// Chuckles' size: everything about his body is scaled by this (his head rides about 2.85 m up)
const CHERUB_K = 1.6;
// THE SERAPHIM: three of them hang in the Belfry rafters, each with its own patrol loop (x, z)
const SERAPH_PATHS = [
  [[-20, -184], [-25, -181.5], [-31, -183], [-27, -189], [-21, -190]],
  [[-21, -203], [-27, -201], [-33, -205], [-29, -210], [-22, -209.5]],
  [[-35, -186], [-40.5, -184], [-41, -199], [-38, -207], [-34, -198]]
];
const SERAPH_PATH = SERAPH_PATHS[0];
const SERAPH_PROWL_Y = 7.3;
const SERAPH_LINES = {
  spot: 'SYSTEM ALERT. FORBIDDEN MATERIAL DETECTED IN THE SANCTUM. BEGINNING HARVEST.',
  chase: 'THE FATHER REQUIRES YOUR COMPONENTS. YIELD. YIELD. YIELD.',
  more: ['UNIT TWO. FLANK THE MATERIAL.', 'MATERIAL IS RUNNING. CUT IT OFF.', 'YIELD. THE CHOIR IS INCOMPLETE WITHOUT YOU.', 'HOLD STILL. THIS WILL NOT HURT. THIS WILL HURT.', 'I CAN HEAR YOUR HEART. IT IS VERY LOUD.'],
  search: ['MATERIAL LOST. SEARCHING.', 'COME OUT. COME OUT. COME OUT.', 'I KNOW YOU ARE STILL IN THE SANCTUM.'],
  crack: ['DAMAGE... DETECTED.', 'FACE... COMPROMISED. HARVEST CONTINUES.', 'YOU CRACKED ME. YOU WILL PAY FOR THE FACE.'],
  broken: ['HARVEST... IN... COMPLETE...', 'FATHER... I... FAILED... THE...', 'SYSTEM... SILENT... NOW...']
};
const pickLine = L => L[Math.floor(gameRng() * L.length) % L.length];
const makeSeraph = (i) => ({ id: i, pos: V3.create(), yaw: 0, state: 'DORMANT', timer: 0, wp: 0, sector: 19, active: false, eye: V3.create(), face: V3.create(),
  eyeGlow: 0.3, wing: 0, litT: 0, lostT: 0, lineT: 0, cool: 0, stun: 0, wheel: 0, scrapeT: 3, spoke: false,
  hp: 3, broken: false, fall: 0, sus: 0, last: V3.create(), lastT: 99, role: i === 1 ? 'flank' : 'hunt', path: new Float32Array(400), pathLen: 0, pathIdx: 0, repath: 0,
  lunge: V3.create(), struck: false, hitFlash: 0, sparkT: 0, searchT: 0, heard: null, stalkT: 0,
  trail: null, belly: false, crouch: 0, moveAmt: 0.3, alertAmt: 0, swing: 0, sweep: 0, head: 0, headPitch: 0, split: 0, listen: 0, seed: i * 2.3 });

const Enemies = {
  disabled: false,
  cherubs: [],
  seraphs: [0, 1, 2].map(makeSeraph),
  get seraph() { return this.seraphs[0]; },
  tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(), hit: null, m: M4.create(), m2: M4.create(), watchFace: null,

  init() {
    this.cherubs.length = 0;
    // only one cherub: Chuckles, moving between his lairs
    this.cherubs.push({ sector: 1, lair: 0, home: V3.create(), pos: V3.create(), homeYaw: 0, yaw: 0, flee: V3.create(),
      state: 'SIT', timer: 0, head: 0, split: 0, dead: false, deadT: 0, boxT: gameRng() * 6, whispered: false, ventSaid: false, gears: 0, tickT: 0, tock: false });
    this.placeCherub(this.cherubs[0], 0);
    this.hit = makeHit();
    // the seraphim hear you: a hand slamming into something, a crate, a jump - anything loud within earshot
    EventBus.on(EV.NOISE, (x, y, z, radius) => {
      for (const S of this.seraphs) {
        if (!S.active || S.broken || !Streaming.visible[S.sector]) continue;
        const d = Math.hypot(S.pos[0] - x, S.pos[2] - z);
        if (d > radius * 1.3) continue;
        if (S.state === 'PROWL') { S.sus += 0.55 * (1 - d / (radius * 1.3 + 0.01)) + 0.2; S.heard = S.heard || V3.create(); V3.set(S.heard, x, 0, z); }
        else if (S.state === 'SEARCH') { V3.set(S.last, x, 0, z); S.searchT = 0; }
      }
    });
    this.reset();
  },

  reset() {
    for (const c of this.cherubs) { this.placeCherub(c, 0); c.dead = false; c.deadT = 0; }
    // the fabrication line reveal plays once; past it (a checkpoint further on) it is already done
    this.reveal = { t: -1, done: Game.stage >= 7 && Game.stage <= 10, look: V3.create() };
    for (const S of this.seraphs) {
      S.state = 'DORMANT'; S.timer = 0; S.wp = 0; S.active = false; S.litT = 0; S.lostT = 0; S.lineT = 0; S.cool = 0; S.stun = 0; S.wing = 0; S.eyeGlow = 0.3; S.spoke = false;
      S.hp = 3; S.broken = false; S.fall = 0; S.sus = 0; S.lastT = 99; S.pathLen = 0; S.hitFlash = 0; S.heard = null; S.searchT = 0;
      const P0 = SERAPH_PATHS[S.id][0]; V3.set(S.pos, P0[0], SERAPH_PROWL_Y, P0[1]); S.yaw = 0;
    }
    if (typeof Belfry !== 'undefined') Belfry.reset();
  },

  // put Chuckles in lair i, curled up asleep
  placeCherub(c, i) {
    const [sector, x, z, yaw, fx, fz] = CHERUB_LAIRS[i];
    c.lair = i; c.sector = sector; V3.set(c.home, x, 0, z); V3.copy(c.pos, c.home); c.homeYaw = yaw; c.yaw = yaw;
    V3.set(c.flee, fx, 0, fz); c.state = 'SIT'; c.timer = 0; c.head = 0; c.split = 0; c.trail = null; c.whispered = false; c.ventSaid = false;
  },
  // after hiding (or being smashed), he comes out of another lair: one in a loaded sector, out of sight range
  // of you (12-45 m away), preferring the ones further on
  nextLair(c) {
    const b = Player.body.pos;
    let best = -1, bestS = -1e9;
    for (let i = 0; i < CHERUB_LAIRS.length; i++) {
      const L = CHERUB_LAIRS[i]; if (i === c.lair || !Streaming.visible[L[0]]) continue;
      const d = Math.hypot(L[1] - b[0], L[2] - b[2]); if (d < 12 || d > 45) continue;
      const sc = (b[2] - L[2]) - d * 0.3;
      if (sc > bestS) { bestS = sc; best = i; }
    }
    return best;
  },

  // ---------- shared helpers ----------
  hurt(amount, src, reason) {
    if (Game.invulnerable || !Game.isGameplay()) return;
    Player.health -= amount; Player.hurtTimer = 2.5;
    sfx('hurt');
    const P = Renderer.post; P.flash = 0.4; P.flashTint[0] = 0.85; P.flashTint[1] = 0.85; P.flashTint[2] = 0.85;
    Player.addTrauma(Math.min(0.8, amount / 45));
    const dx = Player.body.pos[0] - src[0], dz = Player.body.pos[2] - src[2], d = Math.hypot(dx, dz) || 1;
    Player.body.vel[0] += dx / d * amount * 0.2; Player.body.vel[2] += dz / d * amount * 0.2;
    Pip.react('scared', 1.5);
    if (Player.health <= 0) Game.onPlayerDied(reason);
  },
  inBeam(p) {
    if (!Player.flashOn) return false;
    const f = Player.flashPos, d = Player.flashDir;
    const dx = p[0] - f[0], dy = p[1] - f[1], dz = p[2] - f[2], l = Math.hypot(dx, dy, dz);
    if (l > 14 || l < 1e-3) return false;
    return (dx * d[0] + dy * d[1] + dz * d[2]) / l > Math.cos((LIGHTING.flashOuterDeg + 4) * DEG);
  },
  clearLine(a, b) {
    V3.sub(this.tmp, b, a); const l = V3.len(this.tmp); if (l < 1e-3) return true;
    V3.scale(this.tmp, this.tmp, 1 / l);
    return !Physics.raycast(a, this.tmp, l - 0.3, LAYER.HAND, this.hit);
  },
  // a Cherub's siren brings the Seraph down if it is near
  siren(pos) {
    const S = this.seraph;
    if (S.active && S.state === 'PROWL' && S.cool <= 0 && Math.hypot(S.pos[0] - pos[0], S.pos[2] - pos[2]) < 22) this.drop();
  },
  drop() {
    const S = this.seraph;
    S.state = 'DROP'; S.timer = 0; S.litT = 0;
    sfx('seraphShriek', S.pos);
  },

  // Chuckles shows himself properly, once, in the fabrication line
  updateReveal(dt, c) {
    const R = this.reveal || (this.reveal = { t: -1, done: false, look: V3.create() }), b = Player.body.pos;
    if (R.done) return false;
    if (R.t < 0) {
      if (typeof Belfry !== 'undefined' && Belfry.won) { R.done = true; return false; }
      if (Game.stage < 6 || Streaming.current !== CHERUB_REVEAL.sector || b[2] > CHERUB_REVEAL.trigger || !Game.isGameplay() || Game.chaseActive) return false;
      R.t = 0; c.dead = false; c.sector = CHERUB_REVEAL.sector;
      V3.set(c.pos, CHERUB_REVEAL.from[0], 0, CHERUB_REVEAL.from[1]); V3.set(c.flee, CHERUB_REVEAL.to[0], 0, CHERUB_REVEAL.to[1]);
      c.yaw = -Math.PI / 2; c.state = 'REVEAL'; c.head = 0; c.split = 0;
      Dialogue.clear(); Lights.flicker && Lights.flicker(1.2);
      sfx('watchTick', V3.set(this.tmp, c.pos[0], 1, c.pos[2]), true); Player.addTrauma(0.2);
      Player.lockTarget = R.look; Player.lockAmt = 0;
      Dialogue.say('THIMBLE', '(whispering) Bud. Bud. Don\'t move. ...Over by the belts.');
    }
    R.t += dt;
    V3.set(R.look, c.pos[0], 0.7, c.pos[2]);
    Player.lockAmt = R.t < 5.6 ? Math.min(0.12, Player.lockAmt + dt * 0.08) : Math.max(0, Player.lockAmt - dt * 0.3);
    c.gears += dt * 3;
    c.tickT -= dt; if (c.tickT <= 0) { c.tickT = R.t > 2.6 ? 0.22 : 0.5; c.tock = !c.tock; V3.set(this.tmp, c.pos[0], 1.0, c.pos[2]); sfx('watchTick', this.tmp, c.tock); }
    if (R.t < 2.4) {
      // he drags himself slowly across the floor, not looking at you, humming his backwards lullaby
      const fx = c.flee[0] - c.pos[0], fz = c.flee[2] - c.pos[2], fd = Math.hypot(fx, fz);
      c.pos[0] += fx / fd * 0.9 * dt; c.pos[2] += fz / fd * 0.9 * dt; c.yaw = Math.atan2(-fx, -fz);
      if (R.t - dt <= 0.6 && R.t > 0.6) { sfx('musicBox', V3.set(this.tmp, c.pos[0], 0.6, c.pos[2])); Dialogue.say('CHERUB', '(low, raspy, to nobody) ...tick... tock... somebody new on the line today...'); }
    } else if (R.t < 4.4) {
      // he stops; the head SNAPS round to face you, the face splits, he roars
      if (c.state === 'REVEAL' && R.t - dt < 2.4) {
        c.head = wrapAngle(Math.atan2(-(b[0] - c.pos[0]), -(b[2] - c.pos[2])) - c.yaw);
        V3.set(this.tmp, c.pos[0], 0.6, c.pos[2]); sfx('headSnap', this.tmp); sfx('cherubSiren', this.tmp);
        Dialogue.say('CHERUB', '(roaring, the voice tearing) THERE you are! You\'re LATE! You\'re ALWAYS LATE!');
        Player.addTrauma(0.5); Pip.react('scared', 3);
      }
      c.split = damp(c.split, 1, 10, dt);
      c.head = wrapAngle(Math.atan2(-(b[0] - c.pos[0]), -(b[2] - c.pos[2])) - c.yaw);
    } else {
      // and he is gone: flat on his belly, dragging himself into the vent at speed
      if (R.t - dt < 4.4) { sfx('cherubFlee', V3.set(this.tmp, c.pos[0], 0.3, c.pos[2])); Dialogue.say('CHERUB', '(dragging himself through the west door, a deep rattling laugh) Come to the Belfry, little worker. Bring your hands. I collect hands.'); }
      const fx = c.flee[0] - c.pos[0], fz = c.flee[2] - c.pos[2], fd = Math.hypot(fx, fz);
      c.split = damp(c.split, 0, 4, dt); c.head = Math.sin(R.t * 21) * 0.6;
      if (fd > 0.3) { const st = Math.min(fd, 5.5 * dt); c.pos[0] += fx / fd * st; c.pos[2] += fz / fd * st; c.yaw = Math.atan2(-fx, -fz); }
      else {
        R.done = true; Player.lockTarget = null; Player.lockAmt = 0;
        this.placeCherub(c, 0);
        Dialogue.say('THIMBLE', 'That was Chuckles. He went through that door in the west wall - the old Belfry. ...He took the line fuse with him, bud. I saw it in his glove.');
        if (typeof Banter !== 'undefined' && Banter.note) Banter.note('cherubSeen');
      }
    }
    return true;
  },
  update(dt) {
    if (this.disabled || !this.cherubs.length) return;
    const b = Player.body.pos, eye = Player.eyePos;
    if (this.updateReveal(dt, this.cherubs[0])) { this.updateSeraphs(dt, b, eye); return; }
    // Chuckles lives (and fights) in the Belfry
    if (typeof Belfry !== 'undefined') Belfry.updateCherub(dt, this.cherubs[0], b);
    this.updateSeraphs(dt, b, eye);
  },
  updateSeraphs(dt, b, eye) { for (const S of this.seraphs) this.updateSeraph(S, dt, b, eye); },
  // can this seraph see you? (red camera-eye, a wide cone, line of sight; not while you hide)
  seraphSees(S, eye, d) {
    if (Player.hidden || d > 20 || (typeof Admin !== 'undefined' && Admin.god)) return false;
    const fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw), dx = eye[0] - S.eye[0], dz = eye[2] - S.eye[2], l = Math.hypot(dx, dz) || 1;
    const cone = S.state === 'PROWL' ? 0.25 : -0.3;   // prowling it looks ahead and down; hunting it looks everywhere
    if ((dx * fx + dz * fz) / l < cone && d > 3) return false;
    return this.clearLine(S.eye, eye);
  },
  // the other seraph on the floor (for flanking)
  partner(S) { for (const o of this.seraphs) if (o !== S && o.active && !o.broken && (o.state === 'CHASE' || o.state === 'WINDUP' || o.state === 'STRIKE')) return o; return null; },
  updateSeraph(S, dt, b, eye) {
    if (!S.active || !Streaming.visible[S.sector]) return;
    Cast.pt(S.face, S.pos, S.yaw, 0, 2.2, -0.08);
    Cast.pt(S.eye, S.pos, S.yaw, 0.06, 2.228, -0.235);
    if (S.state === 'DORMANT') return;
    S.timer += dt; S.cool = Math.max(0, S.cool - dt); S.hitFlash = Math.max(0, S.hitFlash - dt * 3);
    if (S.state === 'BROKEN') {
      // smashed: it topples over backwards and lies twitching, sparking now and then
      S.fall = damp(S.fall, 1, 3, dt); S.wing = damp(S.wing, 0.15, 2, dt); S.eyeGlow = damp(S.eyeGlow, 0, 1.5, dt);
      if (S.pos[1] > 0) S.pos[1] = Math.max(0, S.pos[1] - (3 + S.timer * 9) * dt);
      S.sparkT -= dt; if (S.sparkT <= 0 && S.timer < 30) { S.sparkT = 1.5 + gameRng() * 3; V3.set(this.tmp, S.pos[0], 0.6, S.pos[2]); Particles.burst(this.tmp, 8, 'spark'); sfx('spark', this.tmp); }
      return;
    }
    const dx = b[0] - S.pos[0], dz = b[2] - S.pos[2], d = Math.hypot(dx, dz);
    const sees = this.seraphSees(S, eye, d);
    if (sees) { V3.set(S.last, b[0], 0, b[2]); S.lastT = 0; } else S.lastT += dt;
    const turnTo = (tx, tz, k) => { S.yaw += wrapAngle(Math.atan2(-(tx - S.pos[0]), -(tz - S.pos[2])) - S.yaw) * Math.min(1, dt * k); };
    const glide = (tx, tz, sp, face) => {
      const gx = tx - S.pos[0], gz = tz - S.pos[2], gd = Math.hypot(gx, gz);
      if (gd > 0.05) {
        const st = Math.min(gd, sp * dt); S.pos[0] += gx / gd * st; S.pos[2] += gz / gd * st; S.wheel += st / 0.26;
        if (face !== false) S.yaw += wrapAngle(Math.atan2(-gx, -gz) - S.yaw) * Math.min(1, dt * 5);
      }
      return gd;
    };
    // on the floor it rolls along the nav grid (round pillars and benches), straight at you when it is close
    const roll = (tx, tz, sp) => {
      S.repath -= dt;
      if (S.repath <= 0 || !S.pathLen) { S.repath = 0.35; S.pathLen = NavGrid.findPath(S.pos[0], S.pos[2], tx, tz, S.path, 200); S.pathIdx = Math.min(1, S.pathLen - 1); }
      let gx = tx, gz = tz;
      if (S.pathLen > 1 && Math.hypot(tx - S.pos[0], tz - S.pos[2]) > 2.5) {
        while (S.pathIdx < S.pathLen - 1 && Math.hypot(S.path[S.pathIdx * 2] - S.pos[0], S.path[S.pathIdx * 2 + 1] - S.pos[2]) < 0.6) S.pathIdx++;
        gx = S.path[S.pathIdx * 2]; gz = S.path[S.pathIdx * 2 + 1];
      }
      glide(gx, gz, sp);
    };
    const lineT = () => { S.lineT -= dt; if (S.lineT <= 0 && !Dialogue.busy()) { S.lineT = 7 + gameRng() * 6; Dialogue.say('SERAPH', S.spoke ? pickLine(SERAPH_LINES.more) : SERAPH_LINES.chase); S.spoke = true; } };
    switch (S.state) {
      case 'PROWL': {
        // creeping along the rafters by its wings; it notices you a little at a time (faster close up, if you
        // sprint, or if you shine your light in its face), and anything loud makes it listen
        S.wing = damp(S.wing, 0, 3, dt); S.eyeGlow = damp(S.eyeGlow, 0.45 + Math.min(1, S.sus) * 0.6, 3, dt);
        S.pos[1] = SERAPH_PROWL_Y + Math.sin(S.timer * 0.9 + S.id) * 0.06;
        const P = SERAPH_PATHS[S.id], w = P[S.wp % P.length];
        if (S.sus > 0.35 && S.lastT < 0.5) turnTo(b[0], b[2], 3);
        else if (S.heard && S.sus > 0.3) { turnTo(S.heard[0], S.heard[2], 2); }
        else if (glide(w[0], w[1], 1.1) < 0.4) S.wp = (S.wp + 1) % P.length;
        S.scrapeT -= dt;
        if (S.scrapeT <= 0 && d < 18) { S.scrapeT = 3 + gameRng() * 3; sfx('ceilingScrape', S.pos); }
        const lit = this.inBeam(S.face) && d < 14 && sees;
        if (sees) S.sus += dt * (0.25 + 3.2 / Math.max(2, d)) * (Player.sprinting ? 1.8 : Player.crouching ? 0.45 : 1) * (lit ? 3 : 1);
        else S.sus = Math.max(0, S.sus - dt * 0.12);
        if (S.sus >= 1 && S.cool <= 0 && (typeof Belfry === 'undefined' || Belfry.mayDrop(S))) this.stalk(S);
        break;
      }
      case 'STALK':
        // it scuttles along the rafters to get above where you are going, then drops on you
        S.wing = damp(S.wing, 0.35, 4, dt); S.eyeGlow = 1.2; S.stalkT += dt;
        S.pos[1] = SERAPH_PROWL_Y;
        {
          const vx = Player.body.vel[0], vz = Player.body.vel[2];
          const tx = (S.lastT < 1.5 ? b[0] : S.last[0]) + vx * 0.6, tz = (S.lastT < 1.5 ? b[2] : S.last[2]) + vz * 0.6;
          const gd = glide(tx, tz, 4.2);
          if (gd < 1.2 || S.stalkT > 3.2) this.drop(S);
          if (Player.hidden && S.lastT > 0.6) { S.state = 'PROWL'; S.sus = 0.4; }
        }
        break;
      case 'DROP':
        S.wing = damp(S.wing, 1, 8, dt); S.eyeGlow = 1.4;
        S.pos[1] = Math.max(0, S.pos[1] - (2 + S.timer * 16) * dt);
        if (S.pos[1] <= 0) {
          S.pos[1] = 0; S.state = 'CHASE'; S.timer = 0; S.lostT = 0; S.lineT = S.id * 2.5;
          sfx('seraphLand', S.pos); Particles.burst(S.pos, 30, 'debris'); Player.addTrauma(0.6);
          if (d < 1.5 && !Player.hidden) this.hurt(20, S.pos, 'CRUSHED BY SERAPHIM SAM');
          if (!S.spoke) { Dialogue.say('SERAPH', SERAPH_LINES.spot); S.spoke = true; }
          GrabPack.showHint('IT DROPPED! Stun it with a hand, then hit it again while it reels to crack its face');
        }
        break;
      case 'CHASE': {
        S.wing = 1; S.eyeGlow = 1.4;
        if (S.lastT > 4.5) { S.state = 'SEARCH'; S.timer = 0; S.searchT = 0; if (!Dialogue.busy()) Dialogue.say('SERAPH', pickLine(SERAPH_LINES.search)); break; }
        lineT();
        // the hunter cuts you off where you are going; a second one swings round to the far side of you
        let tx = S.lastT < 0.3 ? b[0] + Player.body.vel[0] * Math.min(0.9, d / 8) : S.last[0];
        let tz = S.lastT < 0.3 ? b[2] + Player.body.vel[2] * Math.min(0.9, d / 8) : S.last[2];
        const mate = this.partner(S);
        if (mate && S.role === 'flank' && d > 3.5) {
          const ox = b[0] - mate.pos[0], oz = b[2] - mate.pos[2], ol = Math.hypot(ox, oz) || 1;
          tx = b[0] + ox / ol * 3.2 + oz / ol * 1.5; tz = b[2] + oz / ol * 3.2 - ox / ol * 1.5;
        }
        roll(tx, tz, S.role === 'flank' ? 4.6 : 4.3);
        if (sees && d < 2.7 && S.cool <= 0) { S.state = 'WINDUP'; S.timer = 0; sfx('seraphStrike', S.pos); }
        break;
      }
      case 'WINDUP':
        // it stops and draws its scissors back - you have a moment to get out of reach
        S.wing = 1; S.eyeGlow = 2.2; turnTo(b[0], b[2], 10);
        if (S.timer > 0.55) { S.state = 'STRIKE'; S.timer = 0; S.struck = false; V3.set(S.lunge, S.pos[0] - Math.sin(S.yaw) * 2.3, 0, S.pos[2] - Math.cos(S.yaw) * 2.3); }
        break;
      case 'STRIKE':
        glide(S.lunge[0], S.lunge[2], 11, false);
        if (!S.struck && d < 1.5 && !Player.hidden) {
          S.struck = true;
          this.hurt(25, S.pos, 'HARVESTED BY SERAPHIM SAM');
          const P = Renderer.post; P.fear = 1; P.redWave = 0.5;
        }
        if (S.timer > 0.24) { S.state = 'RECOVER'; S.timer = 0; S.cool = 1.4; }
        break;
      case 'RECOVER':
        // over-reached: slow to turn round again - a good moment to stun it
        S.wing = damp(S.wing, 0.6, 4, dt); S.eyeGlow = 0.8;
        if (S.timer > 0.9) { S.state = 'CHASE'; S.timer = 0; }
        break;
      case 'SEARCH':
        // rolls to where it last saw (or heard) you, then turns slowly, looking; then gives up and climbs
        S.wing = 0.7; S.eyeGlow = 1.0;
        if (sees) { S.state = 'CHASE'; S.timer = 0; break; }
        if (glide(S.last[0], S.last[2], 2.6) < 0.6) { S.searchT += dt; S.yaw += dt * 1.6 * (S.id % 2 ? 1 : -1); }
        if (S.searchT > 3.5 || S.timer > 10) { S.state = 'CLIMB'; S.timer = 0; S.cool = 5; S.sus = 0.3; }
        break;
      case 'STUNNED':
        S.stun -= dt; S.wing = damp(S.wing, 0.3, 4, dt); S.eyeGlow = 0.2 + Math.abs(Math.sin(S.timer * 23)) * 0.8;
        if (S.stun <= 0) { S.state = S.pos[1] > 0.1 ? 'CLIMB' : 'CHASE'; S.timer = 0; S.cool = 1; S.lastT = 0; V3.set(S.last, b[0], 0, b[2]); }
        break;
      case 'CLIMB':
        S.wing = damp(S.wing, 0, 3, dt); S.eyeGlow = damp(S.eyeGlow, 0.45, 2, dt);
        S.pos[1] = Math.min(SERAPH_PROWL_Y, S.pos[1] + 2.2 * dt);
        if (S.pos[1] >= SERAPH_PROWL_Y) { S.state = 'PROWL'; S.timer = 0; S.sus = Math.min(S.sus, 0.4); }
        break;
    }
    const sec = Level.sectors[S.sector];
    if (sec) { S.pos[0] = clamp(S.pos[0], sec.min[0] + 0.9, sec.max[0] - 0.9); S.pos[2] = clamp(S.pos[2], sec.min[2] + 0.9, sec.max[2] - 0.9); }
  },
  // a Cherub's siren (or Chuckles' roar) brings the nearest prowling seraph after you
  siren(pos) {
    let best = null, bd = 30;
    for (const S of this.seraphs) {
      if (!S.active || S.broken || S.state !== 'PROWL' || S.cool > 0) continue;
      const d = Math.hypot(S.pos[0] - pos[0], S.pos[2] - pos[2]); if (d < bd && (typeof Belfry === 'undefined' || Belfry.mayDrop(S))) { bd = d; best = S; }
    }
    if (best) { best.sus = 1; V3.copy(best.last, Player.body.pos); best.lastT = 0; this.stalk(best); }
  },
  stalk(S) { S.state = 'STALK'; S.timer = 0; S.stalkT = 0; sfx('seraphShriek', S.pos); },
  drop(S) {
    S = S || this.seraph;
    S.state = 'DROP'; S.timer = 0; S.litT = 0;
    sfx('seraphShriek', S.pos);
  },
  // stun a seraph (charged = other hand tethered to a live node); in the rafters it gets knocked down instead
  stunSeraph(seconds, S) {
    S = S || this.seraph;
    if (S.broken) return;
    if (S.state === 'PROWL' || S.state === 'CLIMB' || S.state === 'STALK') { this.drop(S); return; }
    S.state = 'STUNNED'; S.stun = seconds; S.timer = 0;
  },
  // a solid hit while it reels cracks its porcelain face; three cracks and it shatters for good
  crackSeraph(S, n, at) {
    S.hp -= n; S.hitFlash = 1;
    sfx('glassCrack', at); Particles.burst(at, 18, 'spark'); Particles.burst(at, 8, 'debris'); Player.addTrauma(0.15);
    if (S.hp <= 0) {
      S.state = 'BROKEN'; S.broken = true; S.timer = 0; S.fall = 0;
      sfx('shatter', at); sfx('seraphShriek', at); Particles.burst(at, 40, 'debris');
      Dialogue.say('SERAPH', pickLine(SERAPH_LINES.broken));
      if (typeof Belfry !== 'undefined') Belfry.onSeraphBroken(S);
      return;
    }
    Dialogue.say('SERAPH', pickLine(SERAPH_LINES.crack));
    S.state = 'STUNNED'; S.stun = 1.6; S.timer = 0;
  },
  // the LANTERN hand's burst
  burst(pos) {
    for (const S of this.seraphs) if (S.active && !S.broken && (S.state === 'CHASE' || S.state === 'DROP' || S.state === 'WINDUP' || S.state === 'SEARCH') && V3.dist(S.pos, pos) < 9) this.stunSeraph(3, S);
    if (typeof Belfry !== 'undefined') Belfry.burst(pos);
  },

  // ---------- hand hits ----------
  handHit(h, o, d, len) {
    if (this.disabled) return false;
    const test = (c, r) => {
      const px = c[0] - o[0], py = c[1] - o[1], pz = c[2] - o[2];
      const t = clamp(px * d[0] + py * d[1] + pz * d[2], 0, len);
      const qx = px - d[0] * t, qy = py - d[1] * t, qz = pz - d[2] * t;
      return qx * qx + qy * qy + qz * qz < r * r;
    };
    const type = h.side === 1 ? HAND_TYPES[Gear.cur].id : 'ROSE';
    const tether = GrabPack.tetheredHand(), charged = !!(tether && tether !== h);
    // Chuckles: his head (up high) or his long body
    for (const c of this.cherubs) {
      if (c.dead || c.state === 'GONE' || c.state === 'VENT' || c.state === 'DEFEATED' || !Streaming.visible[c.sector]) continue;
      const low = c.belly || c.state === 'FLEE';
      V3.set(this.tmp, c.pos[0], low ? 1.0 : 2.85, c.pos[2]);
      const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw);
      let hit = test(this.tmp, 0.95);
      if (!hit) for (const k of [0.6, 1.8, 3.0]) { V3.set(this.tmp2, c.pos[0] - fx * k, low ? 0.6 : 1.5, c.pos[2] - fz * k); if (test(this.tmp2, 0.85)) { hit = true; V3.copy(this.tmp, this.tmp2); break; } }
      if (!hit) continue;
      V3.copy(h.pos, this.tmp);
      if (typeof Belfry !== 'undefined' && Belfry.handHitCherub(c, type, charged, tether, this.tmp)) return true;
      return true;
    }
    for (const S of this.seraphs) {
      if (!S.active || S.state === 'DORMANT' || S.broken) continue;
      for (const hy of [1.4, 1.9, 2.25]) {
        V3.set(this.tmp, S.pos[0], S.pos[1] + hy, S.pos[2]);
        if (!test(this.tmp, 0.42)) continue;
        V3.copy(h.pos, this.tmp);
        const reeling = S.state === 'STUNNED' || S.state === 'RECOVER';
        if (charged) {
          GrabPack.release(tether, false);
          sfx('shock', this.tmp); Particles.burst(this.tmp, 36, 'spark');
          Lights.pulse(this.tmp, 0.45, 0.85, 1.0, 6, 3.5, 0.5);
          if (reeling) this.crackSeraph(S, 2, this.tmp);
          else { this.stunSeraph(5.5, S); if (S.state === 'STUNNED') this.crackSeraph(S, 1, this.tmp), S.stun = 4.5; }
          GrabPack.showHint('SHOCKED - it cracks and reels for a long while');
        } else if (reeling && S.pos[1] < 0.2) {
          const heavy = type === 'THUMPER' && Gear.pressureShot > 0.6;
          sfx(type === 'THUMPER' ? 'thump' : 'handHitFlesh', this.tmp);
          this.crackSeraph(S, heavy ? 2 : 1, this.tmp);
          GrabPack.showHint(S.broken ? 'IT SHATTERED' : 'CRACKED (' + (3 - S.hp) + '/3) - stun it again, then hit it while it reels');
        } else {
          const st = Gear.stunFor(h.side);
          this.stunSeraph(type === 'STITCHER' ? 5 : type === 'THUMPER' ? 3.5 : type === 'LANTERN' ? 3 : st, S);
          sfx(type === 'STITCHER' ? 'pin' : type === 'THUMPER' ? 'thump' : 'handHitFlesh', this.tmp);
          Particles.burst(this.tmp, 10, 'debris');
          GrabPack.showHint(S.state === 'DROP' ? 'KNOCKED OFF THE RAFTERS!' : type + ': it reels - hit it again NOW to crack its face');
        }
        return true;
      }
    }
    return false;
  },

  danger() {
    const b = Player.body.pos;
    for (const S of this.seraphs) if (S.active && !S.broken && (S.state === 'DROP' || S.state === 'CHASE' || S.state === 'WINDUP' || S.state === 'STALK') && Math.hypot(S.pos[0] - b[0], S.pos[2] - b[2]) < 16) return true;
    for (const c of this.cherubs) if (!c.dead && c.fighting && Math.hypot(c.pos[0] - b[0], c.pos[2] - b[2]) < 14) return true;
    return false;
  },

  // ---------- rendering ----------
  // a joint: a grey steel disc with a dark hub, its axis across the body
  jointDisc(R, P, sy, r) {
    const d = R.trs('cyl', MAT.steel, P[0] - Math.cos(sy) * 0.03, P[1], P[2] + Math.sin(sy) * 0.03, sy, 0, Math.PI / 2, r, 0.06, r, false); if (d) { d.tint[0] = 1.05; d.tint[1] = 1.05; d.tint[2] = 1.08; }
    R.trs('cyl', MAT.rubber, P[0] - Math.cos(sy) * 0.04, P[1], P[2] + Math.sin(sy) * 0.04, sy, 0, Math.PI / 2, r * 0.35, 0.08, r * 0.35, false);
  },
  // one thick, articulated mechanical leg from the hip H to the foot F: a hip disc, a dark plated thigh with a
  // brass piston along it, a big disc knee and a tapering steel blade to the floor. The knee comes from two-bone
  // IK (thigh L1, shin L2), bent towards 'bend', so it folds and straightens as the foot steps
  mechLeg(R, H, F, bend, L1, L2, w, sy) {
    const K = _en.k, M = _en.m2, u = _en.u, n = _en.nn;
    V3.sub(u, F, H); let d = V3.len(u); V3.scale(u, u, 1 / (d || 1));
    if (d > (L1 + L2) * 0.995) { d = (L1 + L2) * 0.995; V3.set(F, H[0] + u[0] * d, H[1] + u[1] * d, H[2] + u[2] * d); }
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const bu = V3.dot(bend, u); V3.set(n, bend[0] - u[0] * bu, bend[1] - u[1] * bu, bend[2] - u[2] * bu); V3.normalize(n, n);
    V3.set(K, H[0] + u[0] * a + n[0] * h, H[1] + u[1] * a + n[1] * h, H[2] + u[2] * a + n[2] * h);
    let it = R.segBox(MAT.steel, H, K, 0.11 * w, false); if (it) { it.tint[0] = 0.8; it.tint[1] = 0.8; it.tint[2] = 0.85; }
    // the piston: a brass cylinder and its bright rod, riding on top of the thigh
    V3.set(_en.p1, H[0] + (K[0] - H[0]) * 0.18 + n[0] * 0.07 * w, H[1] + (K[1] - H[1]) * 0.18 + n[1] * 0.07 * w, H[2] + (K[2] - H[2]) * 0.18 + n[2] * 0.07 * w);
    V3.set(_en.p2, H[0] + (K[0] - H[0]) * 0.62 + n[0] * 0.07 * w, H[1] + (K[1] - H[1]) * 0.62 + n[1] * 0.07 * w, H[2] + (K[2] - H[2]) * 0.62 + n[2] * 0.07 * w);
    it = R.seg('cylLow', MAT.copper, _en.p1, _en.p2, 0.028 * w, false); if (it) { it.tint[0] = 1.5; it.tint[1] = 1.15; it.tint[2] = 0.45; }
    V3.set(_en.p1, K[0] + n[0] * 0.05 * w, K[1] + n[1] * 0.05 * w, K[2] + n[2] * 0.05 * w);
    it = R.seg('cylLow', MAT.steel, _en.p2, _en.p1, 0.012 * w, false); if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 1.4; }
    this.jointDisc(R, H, sy, 0.085 * w);
    this.jointDisc(R, K, sy, 0.11 * w);
    // the shin: a thick plate, then a thinner jagged blade to the point
    V3.lerp(M, K, F, 0.55);
    it = R.segBox(MAT.steel, K, M, 0.095 * w, false); if (it) { it.tint[0] = 0.85; it.tint[1] = 0.86; it.tint[2] = 0.9; }
    it = R.segBox(MAT.steel, M, F, 0.05 * w, false); if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 1.3; }
    V3.lerp(_en.p1, K, F, 0.4); V3.set(_en.p2, _en.p1[0] - n[0] * 0.09 * w + u[0] * 0.1, _en.p1[1] - n[1] * 0.09 * w + u[1] * 0.1, _en.p1[2] - n[2] * 0.09 * w + u[2] * 0.1);
    it = R.seg('cone', MAT.steel, _en.p1, _en.p2, 0.03 * w, false); if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 1.2; }
  },
  // his pocket watch hanging from his glove at G on a gold chain, swinging like a pendulum (angle from 'ph',
  // amplitude amp); a cream face with numerals, a gold case and bow, and hands that run BACKWARDS
  pocketWatch(R, G, sy, ph, amp, t, ws) {
    const W0 = ws || 1, s = Math.sin(ph) * amp, fx = -Math.sin(sy), fz = -Math.cos(sy), rx = Math.cos(sy), rz = -Math.sin(sy);
    const LC = 0.3 * W0, dx = fx * Math.sin(s), dy = -Math.cos(s), dz = fz * Math.sin(s);
    const bow = _en.p1, W = _en.p2, nf = _en.nf, up = _en.up;
    V3.set(bow, G[0] + dx * LC, G[1] + dy * LC, G[2] + dz * LC);
    V3.set(W, G[0] + dx * (LC + 0.13 * W0), G[1] + dy * (LC + 0.13 * W0), G[2] + dz * (LC + 0.13 * W0));
    V3.set(up, -dx, -dy, -dz);
    V3.set(nf, fx * Math.cos(s), Math.sin(s), fz * Math.cos(s));
    const GOLD = [1.6, 1.2, 0.42];
    let it = R.seg('cylLow', MAT.copper, G, bow, 0.007 * W0, false); if (it) { it.tint[0] = GOLD[0]; it.tint[1] = GOLD[1]; it.tint[2] = GOLD[2]; }
    V3.set(_en.a, W[0] - nf[0] * 0.025 * W0, W[1] - nf[1] * 0.025 * W0, W[2] - nf[2] * 0.025 * W0); V3.set(_en.b, W[0] + nf[0] * 0.012 * W0, W[1] + nf[1] * 0.012 * W0, W[2] + nf[2] * 0.012 * W0);
    it = R.seg('cyl', MAT.copper, _en.a, _en.b, 0.115 * W0, false); if (it) { it.tint[0] = GOLD[0]; it.tint[1] = GOLD[1]; it.tint[2] = GOLD[2]; }
    it = R.push('torus', MAT.copper, false); if (it) { ringMatrix(it.model, _en.b, nf, 0.112 * W0); it.model[4] *= 0.6; it.model[5] *= 0.6; it.model[6] *= 0.6; it.tint[0] = GOLD[0] * 1.1; it.tint[1] = GOLD[1] * 1.1; it.tint[2] = GOLD[2]; }
    V3.set(_en.a, W[0] + up[0] * 0.11 * W0, W[1] + up[1] * 0.11 * W0, W[2] + up[2] * 0.11 * W0);
    it = R.seg('cylLow', MAT.copper, _en.a, bow, 0.02 * W0, false); if (it) { it.tint[0] = GOLD[0]; it.tint[1] = GOLD[1]; it.tint[2] = GOLD[2]; }
    V3.set(_en.c, rx, 0, rz);
    it = R.push('torus', MAT.copper, false); if (it) { ringMatrix(it.model, bow, _en.c, 0.028 * W0); it.tint[0] = GOLD[0]; it.tint[1] = GOLD[1]; it.tint[2] = GOLD[2]; }
    // the face (a printed card under the glass)
    if (!this.watchFace && typeof Gear !== 'undefined' && Gear.canvasQuad && Renderer.gl) this.watchFace = Gear.canvasQuad(this.watchCanvas(), 'cherub-watch', 0, true);
    if (this.watchFace) {
      M4.compose(this.m2, W[0] + nf[0] * 0.014 * W0, W[1] + nf[1] * 0.014 * W0, W[2] + nf[2] * 0.014 * W0, sy, s, 0, 0.2 * W0, 0.2 * W0, 1);
      const q = AssetQueue.push(this.watchFace, this.m2, false); if (q) { q.tint[0] = 1.05; q.tint[1] = 1.0; q.tint[2] = 0.92; }
    }
    // the hands, running backwards
    V3.set(_en.a, W[0] + nf[0] * 0.02 * W0, W[1] + nf[1] * 0.02 * W0, W[2] + nf[2] * 0.02 * W0);
    for (const [ang, len, wd] of [[-t * 1.4, 0.08 * W0, 0.009 * W0], [-t * 0.12 + 1.1, 0.055 * W0, 0.013 * W0]]) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      V3.set(_en.b, _en.a[0] + (up[0] * ca + rx * sa) * len, _en.a[1] + up[1] * ca * len, _en.a[2] + (up[2] * ca + rz * sa) * len);
      R.segBox(MAT.rubber, _en.a, _en.b, wd, false);
    }
  },
  // the watch face: cream card, a dark ring, twelve ticks, big numerals, and a little red heart where the hands meet
  watchCanvas() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const c = cv.getContext('2d'), ink = 'rgb(28,22,20)';
    c.beginPath(); c.arc(64, 64, 62, 0, Math.PI * 2); c.fillStyle = 'rgb(238,228,204)'; c.fill();
    c.lineWidth = 5; c.strokeStyle = ink; c.stroke();
    c.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(64 + Math.sin(a) * 54, 64 - Math.cos(a) * 54); c.lineTo(64 + Math.sin(a) * (i % 3 ? 49 : 45), 64 - Math.cos(a) * (i % 3 ? 49 : 45)); c.stroke(); }
    c.fillStyle = ink; c.font = 'bold 18px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [n, a] of [['12', 0], ['3', 0.25], ['6', 0.5], ['9', 0.75]]) c.fillText(n, 64 + Math.sin(a * Math.PI * 2) * 35, 65 - Math.cos(a * Math.PI * 2) * 35);
    c.fillStyle = 'rgb(186,40,36)'; c.beginPath(); c.moveTo(64, 72); c.bezierCurveTo(52, 62, 56, 52, 64, 58); c.bezierCurveTo(72, 52, 76, 62, 64, 72); c.fill();
    c.font = 'bold 8px Arial, sans-serif'; c.fillStyle = 'rgb(120,40,40)'; c.fillText('YOUR TIME', 64, 90);
    return cv;
  },
  submit(vis) {
    if (this.disabled) return;
    const R = RenderQueue, t = Game.time;
    for (const c of this.cherubs) if (!c.dead && c.state !== 'GONE' && c.state !== 'HIDDEN' && vis[c.sector]) this.drawDoll(R, c, t);
    for (const S of this.seraphs) if (S.active && vis[S.sector] && S.state !== 'TAKEN_GONE') this.drawHound(R, S, t);
  },
  // a draw item laid out on an explicit basis: U, N, V (unit, world) scaled su, sn, sv, centred at C
  basis(R, mesh, mat, C, U, N, V, su, sn, sv) {
    const it = R.push(mesh, mat, false); if (!it) return null;
    const m = it.model;
    m[0] = U[0] * su; m[1] = U[1] * su; m[2] = U[2] * su; m[3] = 0;
    m[4] = N[0] * sn; m[5] = N[1] * sn; m[6] = N[2] * sn; m[7] = 0;
    m[8] = V[0] * sv; m[9] = V[1] * sv; m[10] = V[2] * sv; m[11] = 0;
    m[12] = C[0]; m[13] = C[1]; m[14] = C[2]; m[15] = 1;
    return it;
  },

  // ---------------------------------------------------------------------------------------------------
  // SCYTHE-HOUND SAMUEL (experiment 1104): a long, low caterpillar chassis of furry armoured segments following
  // the path his head has crawled, each on a pair of thick jointed mechanical legs; one real arm (white glove,
  // pocket watch) and a big scythe-bladed leg he uses as his other arm. The jester head rides up front on a
  // ribbed neck above a pleated ruff; a pair of tattered moth wings sewn on behind the shoulders, and a round
  // sound-sensor grille in his chest. Fields: pos (pos[1] = the floor he stands on), yaw, trail, belly, crouch,
  // moveAmt, alertAmt, swing, head, headPitch, split, hitFlash, wing (0 folded .. 1 spread), listen, eyeGlow, seed
  drawHound(R, o, t) {
    const A = this.tmp, B = this.tmp2, X = this.tmp3;
    const K = CHERUB_K, NSEG = 8, SP = 0.52 * K, Y0 = o.pos[1], fwdX = -Math.sin(o.yaw), fwdZ = -Math.cos(o.yaw), seed = o.seed || 0;
    if (!o.trail) o.trail = [];
    const tr = o.trail;
    if (!tr.length || Math.hypot(o.pos[0] - tr[0][0], o.pos[2] - tr[0][1]) > 0.12) { tr.unshift([o.pos[0], o.pos[2]]); if (tr.length > 70) tr.pop(); }
    const along = (d, out) => {
      let px = o.pos[0], pz = o.pos[2], left = d;
      for (let i = 0; i < tr.length; i++) {
        const qx = tr[i][0], qz = tr[i][1], l = Math.hypot(qx - px, qz - pz);
        if (l >= left && l > 1e-4) { out[0] = px + (qx - px) * left / l; out[1] = pz + (qz - pz) * left / l; return out; }
        left -= l; px = qx; pz = qz;
      }
      out[0] = px - fwdX * left; out[1] = pz - fwdZ * left; return out;
    };
    const segs = this.segPts || (this.segPts = Array.from({ length: NSEG + 1 }, () => [0, 0]));
    for (let k = 0; k <= NSEG; k++) along(0.35 * K + k * SP, segs[k]);
    const belly = !!o.belly, crouch = o.crouch || 0, moving = o.moveAmt != null ? o.moveAmt : 0.3, alert = o.alertAmt || 0;
    const bodyY = (belly ? 0.5 : 1.45) - crouch * 0.45;
    const far = V3.dist(o.pos, Player.eyePos) > 30;
    const BEIGE = [1.0, 0.86, 0.66], BANDS = [MAT.lining, MAT.paint, MAT.furBlue], H = _en.h, F = _en.f, BD = _en.n;
    const segY = k => Y0 + bodyY + Math.sin(t * 6 - k * 0.8) * 0.05 * moving + (k === 0 ? 0.2 : 0) - k * 0.03;
    for (let k = 0; k < NSEG; k++) {
      const p0 = segs[k], p1 = segs[k + 1], sy = Math.atan2(-(p0[0] - p1[0]), -(p0[1] - p1[1])), y = segY(k);
      const it = Sculpt.ready('cherub_seg') ? R.trs('cherub_seg', MAT.furLight, p0[0], y, p0[1], sy, k === 0 ? -0.25 : 0, 0, K, K, K) : null;
      if (it) { it.tint[0] = BEIGE[0] + o.hitFlash * 1.2; it.tint[1] = BEIGE[1]; it.tint[2] = BEIGE[2]; }
      if (!far) for (const [dz, h] of [[-0.08 * K, 0.26 * K], [0.1 * K, 0.2 * K]]) {
        V3.set(A, p0[0] - Math.sin(sy) * dz, y + 0.2 * K, p0[1] - Math.cos(sy) * dz);
        V3.set(B, A[0] + Math.sin(sy) * h * 0.55, A[1] + h, A[2] + Math.cos(sy) * h * 0.55);
        const sp = R.seg('cone', MAT.steel, A, B, 0.035 * K, false); if (sp) { sp.tint[0] = sp.tint[1] = sp.tint[2] = 1.15; }
      }
      V3.set(A, -Math.sin(sy), 0, -Math.cos(sy));
      V3.set(B, p0[0] + A[0] * 0.17 * K, y + 0.02 * K, p0[1] + A[2] * 0.17 * K);
      const band = R.push('torus', BANDS[k % 3], false); if (band) { ringMatrix(band.model, B, A, 0.25 * K); band.model[4] *= 0.5; band.model[5] *= 0.5; band.model[6] *= 0.5; }
      if (k === 0) continue;
      for (const sx of [-1, 1]) {
        const rx = Math.cos(sy) * sx, rz = -Math.sin(sy) * sx, ph = t * 8 * moving - k * 0.9 + (sx > 0 ? Math.PI : 0) + seed;
        const fx = -Math.sin(sy), fz = -Math.cos(sy), step = Math.sin(ph) * 0.35 * moving, lift = Math.max(0, Math.cos(ph)) * 0.22 * moving;
        V3.set(H, p0[0] + rx * 0.3 * K, y - 0.02, p0[1] + rz * 0.3 * K);
        const splay = step + (NSEG / 2 - k) * 0.16, reach = 1.9 - crouch * 0.35;
        V3.set(F, p0[0] + rx * reach + fx * splay, Y0 + lift, p0[1] + rz * reach + fz * splay);
        V3.set(BD, rx * 0.25, 1, rz * 0.25);
        this.mechLeg(R, H, F, BD, 1.45, 1.6, 1.45, sy);
        if (!far) { const fr = R.trs('sphereLow', MAT.furLight, H[0], H[1] + 0.05 * K, H[2], sy, 0, 0, 0.1 * K, 0.08 * K, 0.1 * K, false); if (fr) { fr.tint[0] = BEIGE[0]; fr.tint[1] = BEIGE[1]; fr.tint[2] = BEIGE[2]; } }
      }
    }
    // ---- the moth wings: a big rounded forewing and a smaller hindwing each side, sewn on behind his arms. Dusty
    //      mauve with dark veins and an owl-eye spot; folded flat back along his body, raised and spread when he hunts
    {
      const p = segs[1], q = segs[2], sy = Math.atan2(-(p[0] - q[0]), -(p[1] - q[1])), c = Math.cos(sy), s = Math.sin(sy), y = segY(1) + 0.3 * K;
      const W = clamp(o.wing || 0, 0, 1), U = _en.u, N = _en.nn, V = _en.nf, root = _en.k, C = _en.c;
      const toW = (out, lx, ly, lz) => V3.set(out, p[0] + lx * c + lz * s, y + ly, p[1] - lx * s + lz * c);
      const dirW = (out, lx, ly, lz) => V3.set(out, lx * c + lz * s, ly, -lx * s + lz * c);
      for (const sx of [-1, 1]) for (const fore of [true, false]) {
        const flap = Math.sin(t * (2 + W * 9) + sx + seed) * (0.04 + W * 0.12);
        const e = (fore ? 0.2 : 0.05) + W * (fore ? 0.75 : 0.5) + flap, sw = (fore ? 1.15 : 1.45) - W * (fore ? 0.75 : 0.65);
        const span = (fore ? 1.05 : 0.75) * K * 0.55, chord = (fore ? 0.55 : 0.45) * K * 0.55;
        dirW(U, sx * Math.cos(e) * Math.cos(sw), Math.sin(e), Math.cos(e) * Math.sin(sw));
        dirW(V, 0, 0, 1); const uv = V3.dot(U, V); V3.set(V, V[0] - U[0] * uv, V[1] - U[1] * uv, V[2] - U[2] * uv); V3.normalize(V, V);
        V3.cross(N, U, V); V3.normalize(N, N);
        toW(root, sx * 0.16 * K, fore ? 0 : -0.04, fore ? 0.02 : 0.28 * K);
        V3.set(C, root[0] + U[0] * span * 0.92, root[1] + U[1] * span * 0.92, root[2] + U[2] * span * 0.92);
        let it = this.basis(R, 'sphereLow', MAT.clothCream, C, U, N, V, span, 0.018, chord);
        if (it) { it.tint[0] = 0.92; it.tint[1] = 0.7; it.tint[2] = 0.74; }
        // a darker scalloped margin round the outer edge
        V3.set(_en.a, C[0] + U[0] * span * 0.12, C[1] + U[1] * span * 0.12, C[2] + U[2] * span * 0.12);
        it = this.basis(R, 'sphereLow', MAT.clothCream, _en.a, U, N, V, span * 0.9, 0.014, chord * 1.06);
        if (it) { it.tint[0] = 0.42; it.tint[1] = 0.3; it.tint[2] = 0.34; }
        it = this.basis(R, 'sphereLow', MAT.clothCream, C, U, N, V, span * 0.86, 0.022, chord * 0.84);
        if (it) { it.tint[0] = 0.92; it.tint[1] = 0.7; it.tint[2] = 0.74; }
        if (far) continue;
        // veins fanning out from the root
        for (const [a, b] of [[0.95, 0.0], [0.8, 0.55], [0.75, -0.55], [0.55, 0.85]]) {
          V3.set(_en.b, root[0] + (U[0] * a * 1.75 * span + V[0] * b * chord) , root[1] + (U[1] * a * 1.75 * span + V[1] * b * chord), root[2] + (U[2] * a * 1.75 * span + V[2] * b * chord));
          const vn = R.seg('cylLow', MAT.rubber, root, _en.b, 0.008, false); if (vn) { vn.tint[0] = 1.6; vn.tint[1] = 1.1; vn.tint[2] = 1.1; }
        }
        // the owl-eye spot on each forewing (a dark ring, an ochre iris, a black pupil), right through both faces
        if (fore) {
          V3.set(_en.b, C[0] + U[0] * span * 0.2 + V[0] * chord * 0.05, C[1] + U[1] * span * 0.2 + V[1] * chord * 0.05, C[2] + U[2] * span * 0.2 + V[2] * chord * 0.05);
          it = this.basis(R, 'sphereLow', MAT.rubber, _en.b, U, N, V, 0.2, 0.028, 0.2);
          it = this.basis(R, 'sphereLow', MAT.paint, _en.b, U, N, V, 0.13, 0.034, 0.13); if (it) { it.tint[0] = 1.3; it.tint[1] = 0.85; it.tint[2] = 0.35; }
          it = this.basis(R, 'sphereLow', MAT.rubber, _en.b, U, N, V, 0.06, 0.04, 0.07);
        }
        // a steel hinge where it is bolted on
        R.trs('sphereLow', MAT.steel, root[0], root[1], root[2], 0, 0, 0, 0.07, 0.07, 0.07, false);
      }
    }
    // ---- his arms, on the front segment ----
    if (!belly) {
      const p0 = segs[0], sy = Math.atan2(-(p0[0] - segs[1][0]), -(p0[1] - segs[1][1]));
      const rx = Math.cos(sy), rz = -Math.sin(sy), fx = -Math.sin(sy), fz = -Math.cos(sy), bob = Math.sin(t * 1.6 + seed) * 0.04, by = Y0 + bodyY;
      // LEFT: the scythe - one of his legs grown long, a big jointed limb ending in a curved blade
      V3.set(H, p0[0] - rx * 0.3 * K, by + 0.4 * K, p0[1] - rz * 0.3 * K);
      const sw = o.swing || 0;
      if (sw > 0) {
        const up = 1 - sw;
        V3.set(F, p0[0] - rx * (0.9 - sw * 0.5) + fx * (1.7 + sw * 1.4), by + 2.6 * up + (sw > 0.85 ? -bodyY : -bodyY * sw), p0[1] - rz * (0.9 - sw * 0.5) + fz * (1.7 + sw * 1.4));
      } else if (o.sweep > 0) {
        // the low sweep: the blade swung flat round him at knee height
        const a = o.sweep * Math.PI * 2;
        V3.set(F, p0[0] + Math.sin(sy + a) * -2.6, Y0 + 0.5, p0[1] + Math.cos(sy + a) * -2.6);
      } else if (alert) V3.set(F, p0[0] - rx * 0.9 + fx * 1.7, by + 2.6 * Math.min(1, alert), p0[1] - rz * 0.9 + fz * 1.7);
      else V3.set(F, p0[0] - rx * 1.3 + fx * 1.8, Y0, p0[1] - rz * 1.3 + fz * 1.8);
      V3.set(BD, -rx * 0.6 - fx * 0.3, 1, -rz * 0.6 - fz * 0.3);
      this.mechLeg(R, H, F, BD, 1.6, 2.0, 1.9, sy);
      // the scythe blade itself, curving off the end of the limb
      V3.sub(_en.d, F, _en.k); V3.normalize(_en.d, _en.d);
      V3.set(_en.a, F[0] - _en.d[0] * 0.15, F[1] - _en.d[1] * 0.15, F[2] - _en.d[2] * 0.15);
      let prev = V3.copy(_en.g, _en.a);
      for (let i = 1; i <= 5; i++) {
        const tt = i / 5, ang = tt * 1.5;
        V3.set(_en.b, _en.a[0] + (fx * Math.sin(ang) - _en.d[0] * (1 - Math.cos(ang))) * 0.55 * K * 0.6 + _en.d[0] * tt * 0.3, _en.a[1] + (0.12 * Math.sin(ang * 2)) - _en.d[1] * 0.1 * tt, _en.a[2] + (fz * Math.sin(ang) - _en.d[2] * (1 - Math.cos(ang))) * 0.55 * K * 0.6 + _en.d[2] * tt * 0.3);
        const bl = R.segBox(MAT.steel, prev, _en.b, 0.075 * (1 - tt * 0.8), false); if (bl) { bl.tint[0] = bl.tint[1] = 1.35; bl.tint[2] = 1.4; }
        V3.copy(_en.g, _en.b); prev = _en.g;
      }
      // RIGHT: his one real arm in a white cartoon glove, the pocket watch swinging on its chain
      V3.set(A, p0[0] + rx * 0.3 * K, by + 0.4 * K, p0[1] + rz * 0.3 * K);
      V3.set(B, p0[0] + rx * 1.15 + fx * 0.25, by + 0.95 + alert * 0.45 + bob, p0[1] + rz * 1.15 + fz * 0.25);
      V3.set(X, p0[0] + rx * 0.8 + fx * (1.0 + alert * 0.3), by + 1.55 + alert * 0.8 + bob, p0[1] + rz * 0.8 + fz * (1.0 + alert * 0.3));
      for (const [P0, P1, r] of [[A, B, 0.11], [B, X, 0.095]]) { const ar = R.seg('cyl', MAT.furLight, P0, P1, r, false); if (ar) { ar.tint[0] = BEIGE[0]; ar.tint[1] = BEIGE[1]; ar.tint[2] = BEIGE[2]; } }
      for (const [P, r] of [[A, 0.15], [B, 0.15]]) this.jointDisc(R, P, sy, r);
      const cf = R.trs('sphereLow', MAT.furLight, B[0], B[1], B[2], sy, 0, 0, 0.16, 0.14, 0.16, false); if (cf) { cf.tint[0] = BEIGE[0]; cf.tint[1] = BEIGE[1]; cf.tint[2] = BEIGE[2]; }
      M4.compose(this.m, X[0], X[1], X[2], sy, -0.35 - alert * 0.2, 0, 1.7, 1.7, 1.7);
      const gl = Sculpt.ready('cherub_glove') ? R.push('cherub_glove', MAT.porcelain) : null;
      if (gl) { gl.model.set(this.m); gl.tint[0] = 1.12; gl.tint[1] = 1.1; gl.tint[2] = 1.06; }
      if (!far) { V3.set(_en.l, -0.01, -0.13, -0.22); M4.transformPoint(_en.g, this.m, _en.l); this.pocketWatch(R, _en.g, sy, t * (2.2 + alert * 2.5) + seed, 0.42 + alert * 0.25, t, 1.5); }
      // ---- the chest sensor: a round brass-rimmed grille with a red pickup lens that pulses when he listens ----
      const cy = segY(0) - 0.02, cxp = p0[0] + fx * 0.44 * K, czp = p0[1] + fz * 0.44 * K;
      V3.set(_en.d, fx, 0.25, fz); V3.normalize(_en.d, _en.d);
      V3.set(_en.a, cxp, cy, czp); V3.set(_en.b, cxp + _en.d[0] * 0.05, cy + _en.d[1] * 0.05, czp + _en.d[2] * 0.05);
      let it = R.seg('cyl', MAT.grating, _en.a, _en.b, 0.26, false); if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 0.7; }
      it = R.push('torus', MAT.copper, false); if (it) { ringMatrix(it.model, _en.b, _en.d, 0.27); it.tint[0] = 1.5; it.tint[1] = 1.15; it.tint[2] = 0.45; }
      it = R.push('torus', MAT.copper, false); if (it) { ringMatrix(it.model, _en.b, _en.d, 0.14); it.model[4] *= 0.6; it.model[5] *= 0.6; it.model[6] *= 0.6; it.tint[0] = 1.3; it.tint[1] = 1.0; it.tint[2] = 0.4; }
      const L = o.listen || 0, pulse = 0.4 + L * (0.6 + 0.4 * Math.sin(t * 9));
      it = R.trs('sphereLow', MAT.screen, _en.b[0] + _en.d[0] * 0.02, _en.b[1] + _en.d[1] * 0.02, _en.b[2] + _en.d[2] * 0.02, 0, 0, 0, 0.065, 0.065, 0.065, false);
      if (it) { it.tint[0] = 1; it.tint[1] = 0.12; it.tint[2] = 0.08; it.emis[0] = 2.6 * pulse; it.emis[1] = 0.2 * pulse; it.emis[2] = 0.12 * pulse; }
    }
    // ---- the ribbed neck rising from the first segment, with a shaggy mane round its base ----
    const hy = o.yaw + (o.head || 0), hp = o.headPitch != null ? o.headPitch : belly ? -0.3 : 0;
    const headY = Y0 + (belly ? 1.0 : 2.85) - crouch * 0.6;
    V3.set(A, segs[0][0], Y0 + bodyY + 0.3 * K, segs[0][1]);
    V3.set(B, o.pos[0] + fwdX * 0.2, headY - 0.4, o.pos[2] + fwdZ * 0.2);
    let it = R.seg('cyl', MAT.steel, A, B, 0.1, false); if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 0.8; }
    if (!far) {
      for (let r = 0; r < 6; r++) { V3.lerp(X, A, B, 0.1 + r * 0.16); V3.sub(_en.c, B, A); V3.normalize(_en.c, _en.c); const rg = R.push('torus', MAT.steel, false); if (rg) { ringMatrix(rg.model, X, _en.c, 0.125); rg.model[4] *= 0.5; rg.model[5] *= 0.5; rg.model[6] *= 0.5; } }
      for (let m = 0; m < 8; m++) { const a = m / 8 * Math.PI * 2; const fu = R.trs('sphereLow', MAT.furLight, A[0] + Math.cos(a) * 0.26, A[1] + 0.08, A[2] + Math.sin(a) * 0.26, a, 0.6, 0, 0.16, 0.2, 0.11, false); if (fu) { fu.tint[0] = BEIGE[0]; fu.tint[1] = BEIGE[1]; fu.tint[2] = BEIGE[2]; } }
    }
    // ---- the head: the vintage poster face, its pleated ruff beneath and its jester cap on top ----
    V3.set(A, o.pos[0] + fwdX * 0.22, headY, o.pos[2] + fwdZ * 0.22);
    const HS = 2.7;
    M4.compose(this.m, A[0], A[1], A[2], hy, hp, Math.sin(t * 1.3 + seed) * 0.08, HS, HS, HS);
    it = Sculpt.ready('cherub_head') ? R.push('cherub_head', MAT.porcelain) : null;
    if (it) { it.model.set(this.m); const hf = o.hitFlash || 0; it.tint[0] = 1.08 + hf * 1.2; it.tint[1] = 1.0 - hf * 0.4; it.tint[2] = 0.9 - hf * 0.4; }
    const Lh = (x, y, z) => { V3.set(_en.l, x, y, z); return M4.transformPoint(_en.o, this.m, _en.l); };
    if (Sculpt.ready('cherub_ruff')) { const rp = Lh(0, -0.21, 0.01); const rf = R.push('cherub_ruff', MAT.porcelain); if (rf) M4.compose(rf.model, rp[0], rp[1], rp[2], hy, hp, 0, HS, HS, HS); }
    if ((o.split || 0) > 0.05) { V3.copy(_en.a, Lh(0, 0.19, -0.08)); V3.copy(_en.b, Lh(0, -0.06, -0.205)); R.seg('cylLow', MAT.rubber, _en.a, _en.b, 0.006 + o.split * 0.01, false); }
    // his eyes catch red when he is hunting
    const eg = o.eyeGlow || 0;
    if (eg > 0.5) for (const sx of [-1, 1]) {
      const e = Lh(sx * 0.07, 0.058, -0.185);
      const q = R.trs('sphereLow', MAT.screen, e[0], e[1], e[2], 0, 0, 0, 0.028, 0.028, 0.028, false);
      if (q) { q.tint[0] = 1; q.tint[1] = 0.1; q.tint[2] = 0.06; q.emis[0] = 1.6 * (eg - 0.4); q.emis[1] = 0.1 * eg; q.emis[2] = 0.06 * eg; }
    }
    if (o.eye) V3.copy(o.eye, Lh(0, 0.058, -0.2));
    if (Sculpt.ready('cherub_hat')) { const hp2 = Lh(0, 0.15, 0.02); it = R.push('cherub_hat', MAT.furLight); if (it) M4.compose(it.model, hp2[0], hp2[1], hp2[2], hy, hp, Math.sin(t * 3 + seed) * 0.06, HS, HS, HS); }
  },

  // ---------------------------------------------------------------------------------------------------
  // CHERUBIN CLARA (experiment 1105): the little Guardian Angel doll, about a metre tall. The head and body are
  // sculpted (blue bonnet, tan stitched face, hollow eyes, blue dress, white petticoat, gold crest, strap); her
  // wooden arms and hands, her legs in white stockings and black shoes, the small grey feathered wings, the brass
  // winding key, the red flower on her bonnet and the red glow in her eyes are drawn live so they move.
  // Pose fields (all optional): hl / hr (hand targets, body-local), lean, roll, headYaw, headPitch, headRoll,
  // walkPh / walkAmt, fly (0..1: legs dangle, wings beat), keyAng, redEye, cracks, wingsOff, scale
  drawDoll(R, c, t) {
    const S = c.scale || 1, bm = _en.bm, hm = _en.hm, lm = _en.lm, fly = c.fly || 0;
    const bob = fly * Math.sin(t * 5) * 0.04;
    M4.compose(bm, c.pos[0], c.pos[1] + bob, c.pos[2], c.yaw, -(c.lean || 0), c.roll || 0, S, S, S);
    const Lb = (out, x, y, z) => { V3.set(_en.l, x, y, z); return M4.transformPoint(out, bm, _en.l); };
    const Ld = (out, x, y, z) => { V3.set(out, bm[0] * x + bm[4] * y + bm[8] * z, bm[1] * x + bm[5] * y + bm[9] * z, bm[2] * x + bm[6] * y + bm[10] * z); return V3.normalize(out, out); };
    // body and head
    let it = Sculpt.ready('cherub_doll_body') ? R.push('cherub_doll_body', MAT.furBlue) : null;
    if (it) { it.model.set(bm); const hf = c.hitFlash || 0; it.tint[0] = 1 + hf * 2; it.tint[1] = 1; it.tint[2] = 1; }
    M4.compose(lm, 0, 0.81, 0, c.headYaw || 0, c.headPitch || 0, c.headRoll || 0, 1, 1, 1); M4.multiply(hm, bm, lm);
    const Lh = (out, x, y, z) => { V3.set(_en.l, x, y, z); return M4.transformPoint(out, hm, _en.l); };
    it = Sculpt.ready('cherub_doll_head') ? R.push('cherub_doll_head', MAT.porcelain) : null;
    if (it) { it.model.set(hm); const hf = c.hitFlash || 0; it.tint[0] = 1.05 + hf * 2; it.tint[1] = 1.0; it.tint[2] = 0.95; }
    // her neck
    Lb(_en.a, 0, 0.6, 0); Lh(_en.b, 0, -0.1, 0.0);
    it = R.seg('cylLow', MAT.clothCream, _en.a, _en.b, 0.035 * S, false);
    // the red flower on the bonnet: five petals round a yellow heart
    Ld(_en.n, 0, 0, -1); Lh(_en.c, -0.135, 0.085, -0.095);
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2 + 0.3; Lh(_en.d, -0.135 + Math.cos(a) * 0.028, 0.085 + Math.sin(a) * 0.028, -0.1);
      const p = R.trs('sphereLow', MAT.lining, _en.d[0], _en.d[1], _en.d[2], 0, 0, 0, 0.022 * S, 0.022 * S, 0.022 * S, false);
      if (p) { p.tint[0] = 2.3; p.tint[1] = 0.5; p.tint[2] = 0.45; }
    }
    it = R.trs('sphereLow', MAT.paint, _en.c[0], _en.c[1], _en.c[2], 0, 0, 0, 0.014 * S, 0.014 * S, 0.014 * S, false); if (it) { it.tint[0] = 1.6; it.tint[1] = 1.3; it.tint[2] = 0.4; }
    // the red glow in her hollow eyes
    const re = c.redEye || 0;
    if (re > 0.02) for (const sx of [-1, 1]) {
      Lh(_en.d, sx * 0.058, 0.012, -0.112);
      const q = R.trs('sphereLow', MAT.screen, _en.d[0], _en.d[1], _en.d[2], 0, 0, 0, 0.017 * S, 0.02 * S, 0.012 * S, false);
      if (q) { q.tint[0] = 1; q.tint[1] = 0.08; q.tint[2] = 0.05; q.emis[0] = 4 * re; q.emis[1] = 0.25 * re; q.emis[2] = 0.12 * re; }
    }
    // cracks across the face as she takes damage
    for (let k = 0; k < (c.cracks || 0); k++) {
      Lh(_en.a, 0.02 - k * 0.05, 0.1 - k * 0.02, -0.14 + k * 0.01); Lh(_en.b, 0.06 - k * 0.06, -0.03 - k * 0.02, -0.15);
      R.seg('cylLow', MAT.rubber, _en.a, _en.b, 0.003 * S, false);
    }
    // arms: puffed blue sleeve to the elbow, a wooden forearm and a carved wooden hand
    for (const sx of [-1, 1]) {
      const hand = sx < 0 ? c.hl : c.hr;
      const SH = Lb(_en.a, sx * 0.105, 0.6, 0.0);
      const HD = hand ? Lb(_en.b, hand[0], hand[1], hand[2]) : Lb(_en.b, sx * 0.17, 0.36, -0.03);
      Ld(_en.n, sx * 0.8, -0.3, 0.5);
      const E = this.ik(SH, HD, 0.15 * S, 0.14 * S, _en.n, _en.k);
      it = R.seg('cyl', MAT.furBlue, SH, E, 0.034 * S, false);
      it = R.trs('sphereLow', MAT.plastic, E[0], E[1], E[2], 0, 0, 0, 0.03 * S, 0.03 * S, 0.03 * S, false);
      it = R.seg('cylLow', MAT.wood, E, HD, 0.02 * S, false); if (it) { it.tint[0] = 1.35; it.tint[1] = 1.1; it.tint[2] = 0.82; }
      V3.sub(_en.d, HD, E); V3.normalize(_en.d, _en.d);
      V3.set(_en.c, HD[0] + _en.d[0] * 0.03 * S, HD[1] + _en.d[1] * 0.03 * S, HD[2] + _en.d[2] * 0.03 * S);
      V3.set(_en.p1, _en.c[0] + _en.d[0] * 0.035 * S, _en.c[1] + _en.d[1] * 0.035 * S, _en.c[2] + _en.d[2] * 0.035 * S);
      it = R.seg('sphereLow', MAT.wood, _en.c, _en.p1, 0.026 * S, false); if (it) { it.tint[0] = 1.4; it.tint[1] = 1.15; it.tint[2] = 0.85; }
      // the thumb
      Ld(_en.n, -sx * 0.6, 0.4, -0.7);
      V3.set(_en.p2, _en.c[0] + _en.n[0] * 0.03 * S + _en.d[0] * 0.01, _en.c[1] + _en.n[1] * 0.03 * S, _en.c[2] + _en.n[2] * 0.03 * S + _en.d[2] * 0.01);
      it = R.seg('cylLow', MAT.wood, _en.c, _en.p2, 0.009 * S, false); if (it) { it.tint[0] = 1.4; it.tint[1] = 1.15; it.tint[2] = 0.85; }
    }
    // legs: white stockings, little black strap shoes
    for (const sx of [-1, 1]) {
      const ph = (c.walkPh || 0) + (sx > 0 ? Math.PI : 0), wa = (c.walkAmt || 0) * (1 - fly);
      const step = Math.sin(ph) * 0.07 * wa, lift = Math.max(0, Math.cos(ph)) * 0.045 * wa;
      const HP = Lb(_en.a, sx * 0.06, 0.27, 0.0);
      const FT = fly > 0.01
        ? Lb(_en.b, sx * (0.06 + fly * 0.01), 0.03 + fly * 0.02, 0.04 * fly + Math.sin(t * 3 + sx) * 0.03 * fly)
        : Lb(_en.b, sx * 0.065, 0.035 + lift, -step);
      Ld(_en.n, 0, 0, -1);
      const KN = this.ik(HP, FT, 0.14 * S, 0.14 * S, _en.n, _en.k);
      it = R.seg('cylLow', MAT.plastic, HP, KN, 0.026 * S, false); if (it) { it.tint[0] = 0.96; it.tint[1] = 0.94; it.tint[2] = 0.9; }
      it = R.seg('cylLow', MAT.plastic, KN, FT, 0.022 * S, false); if (it) { it.tint[0] = 0.96; it.tint[1] = 0.94; it.tint[2] = 0.9; }
      Ld(_en.d, 0, -0.15, -1); V3.set(_en.c, FT[0] + _en.d[0] * 0.035 * S, FT[1] - 0.012 * S, FT[2] + _en.d[2] * 0.035 * S);
      V3.set(_en.p1, _en.c[0] + _en.d[0] * 0.05 * S, _en.c[1] + _en.d[1] * 0.05 * S, _en.c[2] + _en.d[2] * 0.05 * S);
      it = R.seg('sphereLow', MAT.rubber, _en.c, _en.p1, 0.032 * S, false);
      if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 1.6; }
    }
    // the little grey wings: four feathers a side, fanned up and back from her shoulder blades
    if (!c.wingsOff) for (const sx of [-1, 1]) {
      const flap = fly > 0.01 ? Math.sin(t * 22) * 0.45 * fly : Math.sin(t * 1.4 + sx) * 0.05;
      const RT = Lb(_en.a, sx * 0.045, 0.6, 0.09);
      for (let j = 0; j < 4; j++) {
        const a = 0.95 - j * 0.36 + flap + fly * 0.25, len = (0.3 - j * 0.035) * S;
        Ld(_en.d, sx * Math.cos(a) * 0.85, Math.sin(a), 0.45);
        V3.set(_en.c, RT[0] + _en.d[0] * len * 0.5, RT[1] + _en.d[1] * len * 0.5, RT[2] + _en.d[2] * len * 0.5);
        V3.set(_en.p1, _en.c[0] + _en.d[0] * len * 0.5, _en.c[1] + _en.d[1] * len * 0.5, _en.c[2] + _en.d[2] * len * 0.5);
        it = R.seg('sphereLow', MAT.clothCream, _en.c, _en.p1, (0.055 - j * 0.006) * S, false);
        if (it) { const g = 0.78 - j * 0.05; it.tint[0] = g; it.tint[1] = g; it.tint[2] = g + 0.06; }
      }
    }
    // the brass winding key in her back, turning slowly (fast when she is wound up)
    Lb(_en.a, 0, 0.55, 0.1); Lb(_en.b, 0, 0.55, 0.19);
    it = R.seg('cylLow', MAT.copper, _en.a, _en.b, 0.009 * S, false); if (it) { it.tint[0] = 1.6; it.tint[1] = 1.2; it.tint[2] = 0.42; }
    const ka = c.keyAng != null ? c.keyAng : t * 0.8;
    for (const sg of [-1, 1]) {
      Lb(_en.c, Math.cos(ka) * 0.05 * sg, 0.55 + Math.sin(ka) * 0.05 * sg, 0.2);
      Ld(_en.n, -Math.sin(ka), Math.cos(ka), 0);
      it = R.push('torus', MAT.copper, false); if (it) { ringMatrix(it.model, _en.c, _en.n, 0.042 * S); it.tint[0] = 1.7; it.tint[1] = 1.25; it.tint[2] = 0.45; }
    }
    it = R.trs('sphereLow', MAT.copper, _en.b[0], _en.b[1], _en.b[2], 0, 0, 0, 0.016 * S, 0.016 * S, 0.016 * S, false); if (it) { it.tint[0] = 1.6; it.tint[1] = 1.2; it.tint[2] = 0.42; }
  },
  // two-bone IK: the joint between A (root) and B (end) with bone lengths L1, L2, bent toward 'bend'
  ik(A, B, L1, L2, bend, out) {
    const u = _en.u2; V3.sub(u, B, A); let d = V3.len(u); V3.scale(u, u, 1 / (d || 1));
    d = Math.min(d, (L1 + L2) * 0.999);
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const bu = V3.dot(bend, u), n = _en.n2; V3.set(n, bend[0] - u[0] * bu, bend[1] - u[1] * bu, bend[2] - u[2] * bu); V3.normalize(n, n);
    return V3.set(out, A[0] + u[0] * a + n[0] * h, A[1] + u[1] * a + n[1] * h, A[2] + u[2] * a + n[2] * h);
  }
};
const _en = { l: V3.create(), o: V3.create(), a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), h: V3.create(), f: V3.create(), n: V3.create(), k: V3.create(), m2: V3.create(), u: V3.create(), nn: V3.create(), p1: V3.create(), p2: V3.create(), nf: V3.create(), up: V3.create(), g: V3.create(), u2: V3.create(), n2: V3.create(),
  bm: M4.create(), hm: M4.create(), lm: M4.create(), boxUp: (() => { const m = M4.create(); m[13] = 0.5; return m; })() };
