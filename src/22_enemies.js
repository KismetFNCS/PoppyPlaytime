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
  // SCYTHE-HOUND SAMUEL (experiment 1104): a big tan spider-hound. A furry spider body (thorax and a round
  // striped abdomen that follows the path he has walked) carried on SIX long tan puppet legs - bolted joints,
  // dirty bandage wraps - each ending in a long curved black scythe blade; the front pair doubles as his arms.
  // Out of the front rises an upright brown furry torso with a round grey sound-sensor in the chest, a pair of
  // pink-purple moth wings sewn on behind the shoulders, a white pleated ruff, and on a short neck the dog head:
  // a white mask face (round hollow eyes, red cheeks, small black nose, a huge black toothy grin), long floppy
  // ears and a striped party hat with a pom-pom. His pocket watch hangs off the ruff.
  // Fields: pos (pos[1] = the floor he stands on), yaw, trail, belly, crouch, moveAmt, alertAmt, swing, sweep,
  // head, headPitch, split, hitFlash, wing (0 folded .. 1 spread), listen, eyeGlow, seed
  drawHound(R, o, t) {
    const Q = _hd, Y0 = o.pos[1], seed = o.seed || 0, yaw = o.yaw;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    if (!o.trail) o.trail = [];
    const tr = o.trail;
    if (!tr.length || Math.hypot(o.pos[0] - tr[0][0], o.pos[2] - tr[0][1]) > 0.12) { tr.unshift([o.pos[0], o.pos[2]]); if (tr.length > 40) tr.pop(); }
    const along = (d, out) => {
      let px = o.pos[0], pz = o.pos[2], left = d;
      for (let i = 0; i < tr.length; i++) {
        const qx = tr[i][0], qz = tr[i][1], l = Math.hypot(qx - px, qz - pz);
        if (l >= left && l > 1e-4) { out[0] = px + (qx - px) * left / l; out[1] = pz + (qz - pz) * left / l; return out; }
        left -= l; px = qx; pz = qz;
      }
      out[0] = px - fx * left; out[1] = pz - fz * left; return out;
    };
    const segs = this.segPts || (this.segPts = Array.from({ length: 4 }, () => [0, 0]));
    for (let k = 0; k < 4; k++) along(0.45 + k * 0.62, segs[k]);
    const segYaw = k => Math.atan2(-(segs[k][0] - segs[k + 1][0]), -(segs[k][1] - segs[k + 1][1]));
    const belly = !!o.belly, crouch = o.crouch || 0, moving = o.moveAmt != null ? o.moveAmt : 0.3, alert = clamp(o.alertAmt || 0, 0, 1);
    const far = V3.dist(o.pos, Player.eyePos) > 30, hf = o.hitFlash || 0;
    const bodyY = (belly ? 0.55 : 1.2) - crouch * 0.4, by = Y0 + bodyY + Math.sin(t * 7 + seed) * 0.03 * moving;
    const FUR = [1.08 + hf, 0.84, 0.6], TAN = [1.5 + hf, 1.17, 0.8];
    const tint = (it, c) => { if (it) { it.tint[0] = c[0]; it.tint[1] = c[1]; it.tint[2] = c[2]; } return it; };
    // ---- the spider body: the thorax, then a big round abdomen with dark bands and a smaller tail end ----
    const T = segs[0], s0 = segYaw(0), s1 = segYaw(1);
    tint(Sculpt.ready('cherub_seg') ? R.trs('cherub_seg', MAT.furLight, T[0], by, T[1], s0, 0, 0, 1.5, 1.4, 1.5) : null, FUR);
    const A1 = segs[1], A2 = segs[2];
    const ay = by + 0.12 + Math.sin(t * 2 + seed) * 0.03;
    tint(R.trs('sphere', MAT.furLight, A1[0], ay, A1[1], s1, 0.12, 0, 0.62, 0.52, 0.72), FUR);
    tint(R.trs('sphere', MAT.furLight, A2[0], ay - 0.08, A2[1], segYaw(2), 0.3, 0, 0.44, 0.4, 0.46), FUR);
    if (!far) for (const k of [-0.25, 0.12, 0.45]) {
      V3.set(Q.d, -Math.sin(s1), 0.1, -Math.cos(s1)); V3.normalize(Q.d, Q.d);
      V3.set(Q.a, A1[0] - Q.d[0] * k * 0.7, ay - k * 0.05, A1[1] - Q.d[2] * k * 0.7);
      const rr = 0.6 * Math.sqrt(Math.max(0.1, 1 - k * k)), band = R.push('torus', MAT.furLight, false);
      if (band) { ringMatrix(band.model, Q.a, Q.d, rr); band.model[4] *= 0.9; band.model[5] *= 0.9; band.model[6] *= 0.9; band.tint[0] = 0.55; band.tint[1] = 0.38; band.tint[2] = 0.26; }
    }
    // ---- the upright torso, leaning forward as he hunts ----
    const lean = 0.15 + alert * 0.2 + crouch * 0.3 + (belly ? 0.9 : 0), tall = 1 - crouch * 0.25;
    const ux = fx * Math.sin(lean), uy = Math.cos(lean), uz = fz * Math.sin(lean);
    const TB = V3.set(Q.tb, T[0] + fx * 0.15, by + 0.15, T[1] + fz * 0.15);
    const SH = V3.set(Q.sh, TB[0] + ux * 1.0 * tall, TB[1] + uy * 1.0 * tall, TB[2] + uz * 1.0 * tall);
    tint(R.trs('sphere', MAT.furLight, TB[0] + ux * 0.38, TB[1] + uy * 0.38, TB[2] + uz * 0.38, yaw, -lean, 0, 0.36, 0.48, 0.32), FUR);
    const CH = V3.set(Q.ch, TB[0] + ux * 0.78, TB[1] + uy * 0.78, TB[2] + uz * 0.78);
    tint(R.trs('sphere', MAT.furLight, CH[0], CH[1], CH[2], yaw, -lean, 0, 0.44, 0.4, 0.36), FUR);
    if (!far) for (let m = 0; m < 10; m++) {
      // shaggy tufts round the shoulders and down the sides
      const a = m / 10 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      V3.set(Q.a, CH[0] + rx * ca * 0.4 - fx * sa * 0.3, CH[1] + 0.12 + Math.abs(sa) * 0.05, CH[2] + rz * ca * 0.4 - fz * sa * 0.3);
      V3.set(Q.b, Q.a[0] + rx * ca * 0.14 - fx * sa * 0.1, Q.a[1] - 0.2, Q.a[2] + rz * ca * 0.14 - fz * sa * 0.1);
      tint(R.seg('cone', MAT.furLight, Q.a, Q.b, 0.09, false), FUR);
    }
    // the chest sensor: a round grey grille in a pale rim, a red pickup lens that pulses when he listens
    {
      V3.set(Q.d, fx * Math.cos(lean), -Math.sin(lean) * 0.3 + 0.1, fz * Math.cos(lean)); V3.normalize(Q.d, Q.d);
      V3.set(Q.a, CH[0] + Q.d[0] * 0.3, CH[1] + Q.d[1] * 0.3, CH[2] + Q.d[2] * 0.3);
      V3.set(Q.b, Q.a[0] + Q.d[0] * 0.06, Q.a[1] + Q.d[1] * 0.06, Q.a[2] + Q.d[2] * 0.06);
      let it = R.seg('cyl', MAT.grating, Q.a, Q.b, 0.21, false); if (it) { it.tint[0] = it.tint[1] = 1.15; it.tint[2] = 1.2; }
      it = R.push('torus', MAT.steel, false); if (it) { ringMatrix(it.model, Q.b, Q.d, 0.215); it.tint[0] = it.tint[1] = 2.4; it.tint[2] = 2.5; }
      it = R.push('torus', MAT.steel, false); if (it) { ringMatrix(it.model, Q.b, Q.d, 0.11); it.model[4] *= 0.6; it.model[5] *= 0.6; it.model[6] *= 0.6; it.tint[0] = it.tint[1] = 2.0; it.tint[2] = 2.1; }
      const L = o.listen || 0, pulse = 0.4 + L * (0.6 + 0.4 * Math.sin(t * 9));
      it = R.trs('sphereLow', MAT.screen, Q.b[0], Q.b[1], Q.b[2], 0, 0, 0, 0.055, 0.055, 0.055, false);
      if (it) { it.tint[0] = 1; it.tint[1] = 0.12; it.tint[2] = 0.08; it.emis[0] = 2.6 * pulse; it.emis[1] = 0.2 * pulse; it.emis[2] = 0.12 * pulse; }
    }
    // ---- the moth wings: pink-purple, a big rounded forewing and a smaller hindwing each side, sewn on behind
    //      his shoulders; folded back along his body, raised and spread when he hunts ----
    {
      const c = Math.cos(yaw), s = Math.sin(yaw), W = clamp(o.wing || 0, 0, 1), U = Q.u, N = Q.n, V = Q.v, root = Q.k, C = Q.c;
      const dirW = (out, lx, ly, lz) => V3.set(out, lx * c + lz * s, ly, -lx * s + lz * c);
      for (const sx of [-1, 1]) for (const fore of [true, false]) {
        const flap = Math.sin(t * (2 + W * 9) + sx + seed) * (0.04 + W * 0.12);
        const e = (fore ? 0.35 : 0.1) + W * (fore ? 0.65 : 0.45) + flap, sw = (fore ? 1.1 : 1.4) - W * (fore ? 0.7 : 0.6);
        const span = fore ? 0.62 : 0.44, chord = fore ? 0.34 : 0.28;
        dirW(U, sx * Math.cos(e) * Math.cos(sw), Math.sin(e), Math.cos(e) * Math.sin(sw));
        dirW(V, 0, 0, 1); const uv = V3.dot(U, V); V3.set(V, V[0] - U[0] * uv, V[1] - U[1] * uv, V[2] - U[2] * uv); V3.normalize(V, V);
        V3.cross(N, U, V); V3.normalize(N, N);
        V3.set(root, SH[0] - fx * 0.22 + rx * sx * 0.14, SH[1] - (fore ? 0.05 : 0.25), SH[2] - fz * 0.22 + rz * sx * 0.14);
        V3.set(C, root[0] + U[0] * span * 0.92, root[1] + U[1] * span * 0.92, root[2] + U[2] * span * 0.92);
        let it = this.basis(R, 'sphereLow', MAT.clothCream, C, U, N, V, span, 0.02, chord);
        if (it) { it.tint[0] = 0.98; it.tint[1] = 0.6; it.tint[2] = 0.92; }
        V3.set(Q.a, C[0] + U[0] * span * 0.1, C[1] + U[1] * span * 0.1, C[2] + U[2] * span * 0.1);
        it = this.basis(R, 'sphereLow', MAT.clothCream, Q.a, U, N, V, span * 0.92, 0.016, chord * 1.07);
        if (it) { it.tint[0] = 0.48; it.tint[1] = 0.26; it.tint[2] = 0.5; }
        it = this.basis(R, 'sphereLow', MAT.clothCream, C, U, N, V, span * 0.8, 0.024, chord * 0.78);
        if (it) { it.tint[0] = 1.05; it.tint[1] = 0.72; it.tint[2] = 1.0; }
        if (far) continue;
        for (const [a, b] of [[0.95, 0.0], [0.8, 0.55], [0.75, -0.55], [0.55, 0.85]]) {
          V3.set(Q.b, root[0] + U[0] * a * 1.75 * span + V[0] * b * chord, root[1] + U[1] * a * 1.75 * span + V[1] * b * chord, root[2] + U[2] * a * 1.75 * span + V[2] * b * chord);
          const vn = R.seg('cylLow', MAT.rubber, root, Q.b, 0.007, false); if (vn) { vn.tint[0] = 3.2; vn.tint[1] = 1.6; vn.tint[2] = 3.0; }
        }
        if (fore) {
          V3.set(Q.b, C[0] + U[0] * span * 0.22, C[1] + U[1] * span * 0.22, C[2] + U[2] * span * 0.22);
          this.basis(R, 'sphereLow', MAT.rubber, Q.b, U, N, V, 0.12, 0.03, 0.12);
          it = this.basis(R, 'sphereLow', MAT.paint, Q.b, U, N, V, 0.08, 0.036, 0.08); if (it) { it.tint[0] = 1.3; it.tint[1] = 0.85; it.tint[2] = 0.4; }
          this.basis(R, 'sphereLow', MAT.rubber, Q.b, U, N, V, 0.035, 0.042, 0.04);
        }
        R.trs('sphereLow', MAT.steel, root[0], root[1], root[2], 0, 0, 0, 0.06, 0.06, 0.06, false);
      }
    }
    // ---- six legs: the front pair from the shoulders (his scythe arms), the middle pair off the thorax, the
    //      back pair off the abdomen. A tripod gait: front-left, middle-right and back-left step together ----
    const gait = t * 7 * Math.max(0.15, moving) + seed;
    for (let pair = 0; pair < 3; pair++) for (const sx of [-1, 1]) {
      const syL = pair === 2 ? s1 : yaw, lfx = -Math.sin(syL), lfz = -Math.cos(syL), lrx = Math.cos(syL), lrz = -Math.sin(syL);
      const ph = gait + ((pair + (sx > 0 ? 1 : 0)) % 2) * Math.PI;
      const step = Math.sin(ph) * 0.4 * moving, lift = Math.max(0, Math.cos(ph)) * 0.3 * moving;
      const Hp = Q.h, F = Q.f, out = Q.o;
      V3.set(out, lrx * sx, 0, lrz * sx);
      let raised = false;
      if (pair === 0) {
        V3.set(Hp, SH[0] - ux * 0.22 + rx * sx * 0.34, SH[1] - uy * 0.22, SH[2] - uz * 0.22 + rz * sx * 0.34);
        const sw = o.swing || 0;
        if (sx < 0 && sw > 0) {
          // the scythe slam: raised high over his head, then brought down in front of him
          const up = 1 - sw; raised = sw < 0.85;
          V3.set(F, Hp[0] + fx * (0.6 + sw * 1.6) + out[0] * 0.3, Y0 + (2.9 * up + 0.05 * sw), Hp[2] + fz * (0.6 + sw * 1.6) + out[2] * 0.3);
        } else if (sx < 0 && o.sweep > 0) {
          // the low sweep: the blade swung flat round him at knee height
          const a = o.sweep * Math.PI * 2; raised = true;
          V3.set(F, T[0] + Math.sin(yaw + a) * -2.4, Y0 + 0.55, T[1] + Math.cos(yaw + a) * -2.4);
        } else if (alert > 0.3) {
          // mantis guard: both front blades held up in front of the chest
          raised = true;
          const g = Math.sin(t * 2.2 + sx) * 0.05;
          V3.set(F, Hp[0] + fx * 0.85 + out[0] * 0.25, Hp[1] + 0.35 + g + (sx > 0 ? 0.1 : 0), Hp[2] + fz * 0.85 + out[2] * 0.25);
        } else V3.set(F, T[0] + fx * (1.55 + step) + out[0] * 1.15, Y0 + lift, T[1] + fz * (1.55 + step) + out[2] * 1.15);
      } else {
        const P = pair === 1 ? T : A1, hy = pair === 1 ? by + 0.02 : ay - 0.05;
        V3.set(Hp, P[0] + out[0] * (pair === 1 ? 0.34 : 0.42), hy, P[1] + out[2] * (pair === 1 ? 0.34 : 0.42));
        const reach = 1.85 - crouch * 0.3, fwd = (pair === 1 ? 0.35 : -0.55) + step;
        V3.set(F, P[0] + out[0] * reach + lfx * fwd, Y0 + lift, P[1] + out[2] * reach + lfz * fwd);
      }
      this.houndLeg(R, Hp, F, out, raised, pair === 0 ? 1.2 : 1.25, pair === 0 ? 1.15 : 1.35, far, TAN, fx, fz);
    }
    // ---- the white pleated ruff, the neck, and the head ----
    const hy = yaw + (o.head || 0), hp = (o.headPitch != null ? o.headPitch : 0) + (belly ? -0.3 : 0);
    const HS = 2.6;
    V3.set(Q.a, SH[0] + ux * 0.08, SH[1] + uy * 0.08, SH[2] + uz * 0.08);
    V3.set(Q.b, SH[0] + ux * 0.42 + fx * 0.08, SH[1] + uy * 0.42, SH[2] + uz * 0.42 + fz * 0.08);
    tint(R.seg('cyl', MAT.furLight, Q.a, Q.b, 0.13, false), FUR);
    if (Sculpt.ready('cherub_ruff')) { const rf = R.push('cherub_ruff', MAT.porcelain); if (rf) M4.compose(rf.model, Q.a[0], Q.a[1] + 0.06, Q.a[2], hy, -lean * 0.5, 0, 2.2, 2.2, 2.2); }
    V3.set(Q.hd, Q.b[0] + fx * 0.06, Q.b[1] + 0.32, Q.b[2] + fz * 0.06);
    M4.compose(this.m, Q.hd[0], Q.hd[1], Q.hd[2], hy, hp, Math.sin(t * 1.3 + seed) * 0.08, HS, HS, HS);
    let it = Sculpt.ready('cherub_head') ? R.push('cherub_head', MAT.porcelain) : null;
    if (it) { it.model.set(this.m); it.tint[0] = 1.14 + hf * 1.2; it.tint[1] = 1.1 - hf * 0.4; it.tint[2] = 1.04 - hf * 0.4; }
    const Lh = (out, x, y, z) => { V3.set(_en.l, x, y, z); return M4.transformPoint(out, this.m, _en.l); };
    if ((o.split || 0) > 0.05) { Lh(Q.a, 0, 0.19, -0.08); Lh(Q.b, 0, -0.06, -0.2); R.seg('cylLow', MAT.rubber, Q.a, Q.b, 0.006 + o.split * 0.01, false); }
    // his eyes catch red when he is hunting
    const eg = o.eyeGlow || 0;
    if (eg > 0.5) for (const sx of [-1, 1]) {
      Lh(Q.a, sx * 0.07, 0.05, -0.16);
      const q = R.trs('sphereLow', MAT.screen, Q.a[0], Q.a[1], Q.a[2], 0, 0, 0, 0.03, 0.03, 0.03, false);
      if (q) { q.tint[0] = 1; q.tint[1] = 0.1; q.tint[2] = 0.06; q.emis[0] = 1.6 * (eg - 0.4); q.emis[1] = 0.1 * eg; q.emis[2] = 0.06 * eg; }
    }
    if (o.eye) Lh(o.eye, 0, 0.05, -0.19);
    // long floppy dog ears, hanging from the top of the head and swinging as he moves
    {
      const U = Q.u, N = Q.n, V = Q.v;
      for (const sx of [-1, 1]) {
        const sway = Math.sin(t * 2.1 + seed + sx) * 0.12 + Math.sin(gait) * 0.12 * moving + alert * 0.25;
        Lh(Q.a, sx * 0.17, 0.12, 0.01);
        Lh(Q.b, sx * (0.26 + sway * 0.3), -0.1, 0.0 + sway * 0.1);
        Lh(Q.c, sx * (0.28 + sway * 0.5), -0.33, 0.0 + sway * 0.18);
        const hrx = Math.cos(hy) * sx, hrz = -Math.sin(hy) * sx;
        for (const [P0, P1, w0] of [[Q.a, Q.b, 0.15], [Q.b, Q.c, 0.13]]) {
          V3.sub(U, P1, P0); const len = V3.len(U); V3.scale(U, U, 1 / (len || 1));
          V3.set(V, hrx * 0.8 + Math.sin(hy) * -0.3, 0, hrz * 0.8 + Math.cos(hy) * -0.3); const uv = V3.dot(U, V); V3.set(V, V[0] - U[0] * uv, V[1] - U[1] * uv, V[2] - U[2] * uv); V3.normalize(V, V);
          V3.cross(N, U, V); V3.normalize(N, N);
          V3.lerp(Q.k, P0, P1, 0.5);
          tint(this.basis(R, 'sphereLow', MAT.furLight, Q.k, U, N, V, len * 0.62, 0.04, w0), [0.78 + hf, 0.55, 0.36]);
        }
      }
    }
    // the party hat: a red cone with white stripes and a red pom-pom, tipped to one side
    {
      Lh(Q.a, 0.03, 0.15, 0.03); Lh(Q.b, 0.1, 0.5, 0.06);
      tint(R.seg('cone', MAT.lining, Q.a, Q.b, 0.33, false), [2.1, 0.55, 0.5]);
      V3.sub(Q.d, Q.b, Q.a); V3.normalize(Q.d, Q.d);
      if (!far) for (let i = 0; i < 3; i++) {
        const f = 0.2 + i * 0.25; V3.lerp(Q.c, Q.a, Q.b, f);
        const st = R.push('torus', MAT.plastic, false);
        if (st) { ringMatrix(st.model, Q.c, Q.d, 0.33 * (1 - f) * 0.9); st.model[4] *= 1.3; st.model[5] *= 1.3; st.model[6] *= 1.3; st.tint[0] = st.tint[1] = 0.95; st.tint[2] = 0.9; }
      }
      for (let k = 0; k < (far ? 1 : 6); k++) {
        const a = k * 1.9, r = k ? 0.05 : 0;
        const pp = R.trs('sphereLow', MAT.lining, Q.b[0] + Math.cos(a) * r, Q.b[1] + 0.06 + (k % 2) * 0.03, Q.b[2] + Math.sin(a) * r, 0, 0, 0, 0.085, 0.085, 0.085, false);
        tint(pp, [2.2, 0.5, 0.45]);
      }
    }
    // his pocket watch hanging off the front of the ruff on its chain
    if (!far) { Lh(Q.a, 0.06, -0.24, -0.12); this.pocketWatch(R, Q.a, hy, t * (2.2 + alert * 2.5) + seed, 0.3 + alert * 0.25, t, 1.3); }
  },
  // one of Samuel's legs from the hip H: a tan wooden thigh and shin with bolted joints and dirty bandage
  // wraps, ending in a long curved black scythe blade. On the ground F is the blade's point on the floor; when
  // 'raised' F is the ankle and the blade hangs down and forward from it. 'out' points away from his body
  houndLeg(R, H, F, out, raised, L1, L2, far, TAN, fx, fz) {
    const Q = _hd, Ak = Q.ak, Kn = Q.kn, B = Q.bend, BL = 0.7;
    if (raised) V3.copy(Ak, F);
    else {
      V3.set(Q.a, H[0] - F[0], 0, H[2] - F[2]); V3.normalize(Q.a, Q.a);
      V3.set(Ak, F[0] + Q.a[0] * 0.22, F[1] + BL * 0.85, F[2] + Q.a[2] * 0.22);
    }
    V3.set(B, out[0] * 0.4, 1, out[2] * 0.4);
    this.ik(H, Ak, L1, L2, B, Kn);
    // the ankle is pulled in to where the IK could reach
    V3.sub(Q.a, Ak, Kn); const dl = V3.len(Q.a); if (dl > L2) { V3.scale(Q.a, Q.a, L2 / dl); V3.add(Ak, Kn, Q.a); }
    let it = R.seg('cyl', MAT.wood, H, Kn, 0.075, false); if (it) { it.tint[0] = TAN[0]; it.tint[1] = TAN[1]; it.tint[2] = TAN[2]; }
    it = R.seg('cyl', MAT.wood, Kn, Ak, 0.058, false); if (it) { it.tint[0] = TAN[0]; it.tint[1] = TAN[1]; it.tint[2] = TAN[2]; }
    // bolted puppet joints: a steel disc on the hinge axis with a dark bolt head each side
    V3.sub(Q.a, Kn, H); V3.sub(Q.b, Ak, Kn); V3.cross(Q.ax, Q.a, Q.b);
    if (V3.len(Q.ax) < 1e-4) V3.set(Q.ax, fx, 0, fz); V3.normalize(Q.ax, Q.ax);
    for (const [P, r] of [[H, 0.1], [Kn, 0.11], [Ak, 0.085]]) {
      V3.set(Q.c, P[0] - Q.ax[0] * 0.07, P[1] - Q.ax[1] * 0.07, P[2] - Q.ax[2] * 0.07);
      V3.set(Q.d, P[0] + Q.ax[0] * 0.07, P[1] + Q.ax[1] * 0.07, P[2] + Q.ax[2] * 0.07);
      it = R.seg('cyl', MAT.steel, Q.c, Q.d, r, false); if (it) { it.tint[0] = it.tint[1] = 1.5; it.tint[2] = 1.55; }
      if (far) continue;
      V3.set(Q.c, P[0] - Q.ax[0] * 0.09, P[1] - Q.ax[1] * 0.09, P[2] - Q.ax[2] * 0.09);
      V3.set(Q.d, P[0] + Q.ax[0] * 0.09, P[1] + Q.ax[1] * 0.09, P[2] + Q.ax[2] * 0.09);
      R.seg('cylLow', MAT.rubber, Q.c, Q.d, r * 0.35, false);
    }
    // dirty bandage wraps round the knee and the ankle
    if (!far) {
      V3.normalize(Q.a, Q.a); V3.normalize(Q.b, Q.b);
      const wrap = (A0, A1, dir, f0, n, r) => {
        for (let i = 0; i < n; i++) {
          V3.lerp(Q.c, A0, A1, f0 + i * 0.045);
          const w = R.push('torus', MAT.clothCream, false);
          if (w) { ringMatrix(w.model, Q.c, dir, r * (1.05 + (i % 2) * 0.08)); w.model[4] *= 1.5; w.model[5] *= 1.5; w.model[6] *= 1.5; w.tint[0] = 1.0; w.tint[1] = 0.93; w.tint[2] = 0.8 - i * 0.04; }
        }
      };
      wrap(H, Kn, Q.a, 0.74, 4, 0.075);
      wrap(Kn, Ak, Q.b, 0.08, 3, 0.058);
      wrap(Kn, Ak, Q.b, 0.8, 2, 0.058);
    }
    // the scythe blade: a long flat black curve from the ankle to the point, bellied outward, with a bright edge
    const TIP = Q.tip;
    if (raised) {
      V3.set(TIP, Ak[0] + fx * 0.35 + out[0] * 0.05, Ak[1] - BL * 0.9, Ak[2] + fz * 0.35 + out[2] * 0.05);
    } else V3.copy(TIP, F);
    V3.sub(Q.d, TIP, Ak); const bl = V3.len(Q.d); V3.scale(Q.d, Q.d, 1 / (bl || 1));
    // bulge direction: outward from his body, square to the blade
    const bo = V3.dot(out, Q.d); V3.set(Q.e, out[0] - Q.d[0] * bo, out[1] - Q.d[1] * bo, out[2] - Q.d[2] * bo);
    if (V3.len(Q.e) < 1e-3) V3.set(Q.e, fx, 0, fz); V3.normalize(Q.e, Q.e);
    V3.cross(Q.n, Q.d, Q.e); V3.normalize(Q.n, Q.n);
    V3.copy(Q.p, Ak);
    const NB = far ? 3 : 6;
    for (let i = 1; i <= NB; i++) {
      const s = i / NB, bulge = Math.sin(s * Math.PI) * 0.26 * bl * (1 - s * 0.35);
      V3.set(Q.q, Ak[0] + Q.d[0] * bl * s + Q.e[0] * bulge, Ak[1] + Q.d[1] * bl * s + Q.e[1] * bulge, Ak[2] + Q.d[2] * bl * s + Q.e[2] * bulge);
      V3.sub(Q.u, Q.q, Q.p); const sl = V3.len(Q.u); V3.scale(Q.u, Q.u, 1 / (sl || 1));
      V3.cross(Q.v, Q.n, Q.u); V3.normalize(Q.v, Q.v);
      const wd = 0.1 * (1 - s * 0.82);
      V3.lerp(Q.c, Q.p, Q.q, 0.5);
      // offset so the outer (convex) edge stays on the curve and the blade's width sits inside it
      const sgn = V3.dot(Q.v, Q.e) > 0 ? -1 : 1;
      V3.set(Q.c, Q.c[0] + Q.v[0] * wd * 0.4 * sgn, Q.c[1] + Q.v[1] * wd * 0.4 * sgn, Q.c[2] + Q.v[2] * wd * 0.4 * sgn);
      let b = this.basis(R, 'box', MAT.steel, Q.c, Q.u, Q.n, Q.v, sl * 1.06, 0.022, wd);
      if (b) { b.tint[0] = 0.32; b.tint[1] = 0.3; b.tint[2] = 0.34; }
      if (!far) {
        // the honed edge
        V3.set(Q.c, Q.c[0] - Q.v[0] * wd * 0.5 * sgn, Q.c[1] - Q.v[1] * wd * 0.5 * sgn, Q.c[2] - Q.v[2] * wd * 0.5 * sgn);
        b = this.basis(R, 'box', MAT.steel, Q.c, Q.u, Q.n, Q.v, sl * 1.04, 0.012, 0.014);
        if (b) { b.tint[0] = b.tint[1] = 2.2; b.tint[2] = 2.3; }
      }
      V3.copy(Q.p, Q.q);
    }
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
    // a big chibi head: the tan cloth face, then the bonnet and curls over it
    const HSc = 1.22, hf = c.hitFlash || 0;
    M4.compose(lm, 0, 0.835, 0, c.headYaw || 0, c.headPitch || 0, c.headRoll || 0, HSc, HSc, HSc); M4.multiply(hm, bm, lm);
    const Lh = (out, x, y, z) => { V3.set(_en.l, x, y, z); return M4.transformPoint(out, hm, _en.l); };
    it = Sculpt.ready('cherub_doll_face') ? R.push('cherub_doll_face', MAT.clothCream) : null;
    if (it) { it.model.set(hm); it.tint[0] = 0.74 + hf * 2; it.tint[1] = 0.5; it.tint[2] = 0.32; }
    it = Sculpt.ready('cherub_doll_head') ? R.push('cherub_doll_head', MAT.porcelain) : null;
    if (it) { it.model.set(hm); it.tint[0] = 1.05 + hf * 2; it.tint[1] = 1.0; it.tint[2] = 0.95; }
    // her neck
    Lb(_en.a, 0, 0.6, 0); Lh(_en.b, 0, -0.1, 0.0);
    it = R.seg('cylLow', MAT.clothCream, _en.a, _en.b, 0.035 * S, false); if (it) { it.tint[0] = 0.74; it.tint[1] = 0.5; it.tint[2] = 0.32; }
    // the big red flower on the top-front of her bonnet: six petals round a yellow heart, and two leaves
    {
      const cx = -0.075, cy = 0.198, cz = -0.13, e2y = 0.62, e2z = 0.78, PS = S * HSc;
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * Math.PI * 2 + 0.3, ca = Math.cos(a) * 0.04, sa = Math.sin(a) * 0.04;
        Lh(_en.d, cx + ca, cy + sa * e2y, cz + sa * e2z);
        const p = R.trs('sphereLow', MAT.lining, _en.d[0], _en.d[1], _en.d[2], c.yaw + a, 0, 0, 0.034 * PS, 0.026 * PS, 0.034 * PS, false);
        if (p) { p.tint[0] = 2.4; p.tint[1] = 0.45; p.tint[2] = 0.42; }
      }
      Lh(_en.c, cx, cy + 0.01, cz - 0.006);
      it = R.trs('sphereLow', MAT.paint, _en.c[0], _en.c[1], _en.c[2], 0, 0, 0, 0.02 * PS, 0.02 * PS, 0.02 * PS, false); if (it) { it.tint[0] = 1.7; it.tint[1] = 1.4; it.tint[2] = 0.4; }
      for (const sg of [-1, 1]) {
        Lh(_en.d, cx + sg * 0.065, cy - 0.022, cz + 0.02);
        const lf = R.trs('sphereLow', MAT.clothGreen, _en.d[0], _en.d[1], _en.d[2], c.yaw + sg * 0.4, 0, sg * 0.5, 0.034 * PS, 0.01 * PS, 0.018 * PS, false);
        if (lf) { lf.tint[0] = 0.8; lf.tint[1] = 1.2; lf.tint[2] = 0.7; }
      }
    }
    // the red glow in her hollow eyes
    const re = c.redEye || 0;
    if (re > 0.02) for (const sx of [-1, 1]) {
      Lh(_en.d, sx * 0.06, 0.008, -0.11);
      const q = R.trs('sphereLow', MAT.screen, _en.d[0], _en.d[1], _en.d[2], 0, 0, 0, 0.02 * S, 0.024 * S, 0.014 * S, false);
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
      it = R.seg('cylLow', MAT.wood, SH, E, 0.024 * S, false); if (it) { it.tint[0] = 1.35; it.tint[1] = 1.1; it.tint[2] = 0.82; }
      it = R.trs('sphereLow', MAT.wood, E[0], E[1], E[2], 0, 0, 0, 0.026 * S, 0.026 * S, 0.026 * S, false); if (it) { it.tint[0] = 1.3; it.tint[1] = 1.05; it.tint[2] = 0.78; }
      it = R.seg('cylLow', MAT.wood, E, HD, 0.021 * S, false); if (it) { it.tint[0] = 1.35; it.tint[1] = 1.1; it.tint[2] = 0.82; }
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
      it = R.seg('cylLow', MAT.wood, HP, KN, 0.026 * S, false); if (it) { it.tint[0] = 1.35; it.tint[1] = 1.1; it.tint[2] = 0.82; }
      it = R.seg('cylLow', MAT.wood, KN, FT, 0.023 * S, false); if (it) { it.tint[0] = 1.35; it.tint[1] = 1.1; it.tint[2] = 0.82; }
      Ld(_en.d, 0, -0.15, -1); V3.set(_en.c, FT[0] + _en.d[0] * 0.035 * S, FT[1] - 0.012 * S, FT[2] + _en.d[2] * 0.035 * S);
      V3.set(_en.p1, _en.c[0] + _en.d[0] * 0.05 * S, _en.c[1] + _en.d[1] * 0.05 * S, _en.c[2] + _en.d[2] * 0.05 * S);
      it = R.seg('sphereLow', MAT.rubber, _en.c, _en.p1, 0.032 * S, false);
      if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 1.6; }
    }
    // the grey-white feathered wings: five long feathers a side and a row of short covert feathers over their
    //      roots, fanned up and back from her shoulder blades
    if (!c.wingsOff) for (const sx of [-1, 1]) {
      const flap = fly > 0.01 ? Math.sin(t * 22) * 0.45 * fly : Math.sin(t * 1.4 + sx) * 0.05;
      const RT = Lb(_en.a, sx * 0.05, 0.6, 0.1);
      for (let j = 0; j < 5; j++) {
        const a = 1.05 - j * 0.32 + flap + fly * 0.25, len = (0.44 - j * 0.045) * S;
        Ld(_en.d, sx * Math.cos(a) * 0.85, Math.sin(a), 0.42);
        V3.set(_en.c, RT[0] + _en.d[0] * len * 0.5, RT[1] + _en.d[1] * len * 0.5, RT[2] + _en.d[2] * len * 0.5);
        V3.set(_en.p1, _en.c[0] + _en.d[0] * len * 0.5, _en.c[1] + _en.d[1] * len * 0.5, _en.c[2] + _en.d[2] * len * 0.5);
        it = R.seg('sphereLow', MAT.clothCream, _en.c, _en.p1, (0.07 - j * 0.007) * S, false);
        if (it) { const g = 0.74 - j * 0.05; it.tint[0] = g * 0.9; it.tint[1] = g * 0.95; it.tint[2] = g * 1.12; }
        if (j < 4) {
          V3.set(_en.c, RT[0] + _en.d[0] * len * 0.22, RT[1] + _en.d[1] * len * 0.22, RT[2] + _en.d[2] * len * 0.22);
          V3.set(_en.p1, _en.c[0] + _en.d[0] * len * 0.2, _en.c[1] + _en.d[1] * len * 0.2, _en.c[2] + _en.d[2] * len * 0.2);
          it = R.seg('sphereLow', MAT.clothCream, _en.c, _en.p1, 0.05 * S, false);
          if (it) { it.tint[0] = it.tint[1] = 0.9; it.tint[2] = 0.96; }
        }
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
const _hd = {};
for (const k of ['a', 'b', 'c', 'd', 'e', 'h', 'f', 'o', 'k', 'u', 'n', 'v', 'p', 'q', 'ak', 'kn', 'bend', 'ax', 'tip', 'tb', 'sh', 'ch', 'hd']) _hd[k] = V3.create();
