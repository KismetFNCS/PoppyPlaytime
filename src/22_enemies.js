// =====================================================================================
// THE BELFRY PAIR (stage 6: the fabrication line, and THE BELFRY through the door in its west wall) - two old
// Guardian Angel toys, rebuilt into something else:
//
//   SCYTHE-HOUND SAMUEL ("Sam", experiment 1104) - a big tan spider-hound on six bandaged puppet legs that end
//     in scythe blades, a white party-mascot dog mask with a huge black grin, floppy ears, a party hat, pink moth
//     wings and a round sound-sensor in his chest. He is NOT blind: he SEES (a wide cone, line of sight, a lot
//     shorter when you crouch) AND he HEARS (crouched and still you are silent; crouch-walking carries 2.2 m,
//     walking 7.5 m, sprinting 17 m, and anything loud - a hand slamming, a crate, a door - carries its own way).
//     He growls, pants, ticks and giggles through the mask in a warped party-mascot voice.
//       REVEAL   in the fabrication line he crawls out with the LINE POWER fuse in his jaws, his head snaps round
//                to you, and he scuttles off through the Belfry door, which slams and locks behind him
//       ROOST    curled up asleep on a Belfry rafter until Clara wakes him; DROP: he comes down
//       HUNT     prowls the floor, stopping to listen; INVESTIGATE: goes to what he heard (or where Clara says)
//       CHASE    runs you down. Up close: the SCYTHE SLAM (blade raised high, brought down in front of him, then
//                stuck in the floor a moment) or the SWEEP (he crouches, the blade drops low, and he spins it
//                all the way round him at shin height: JUMP it). In the finale he POUNCES: a 0.9 s crouch, then a
//                leap at where you were standing that carries on 3.5 m past it
//       SEARCH   lost you: sniffs round where he last had you, then goes back to hunting
//       THRASH   a sonic blast from a Belfry amplifier within 14 m overloads his sensor: he runs blind to the
//                nearest standing pillar and smashes it to rubble
//       Hands never break him: they make him reel (STUNNED), and a short guard follows every stun.
//
//   CHERUBIN CLARA (experiment 1105) - the little Guardian Angel doll in the glass case. She is cherubs[0];
//     her whole story (freed, wound up, following you, riding a hand over the locked door, walking you onto the
//     pressure plate, the booth, the fight and the end) is run by 44_belfry.js.
// =====================================================================================
// THE REVEAL (the fabrication line): you walk in, the lights stutter, a pocket watch ticks somewhere, and your
// eyes are drawn to him crawling out along the floor by the inner wall; his head snaps round to you, and he
// is through the Belfry door in the west wall
const CHERUB_REVEAL = { sector: 7, from: [-5.5, -195.6], to: [-16.2, -195.4], trigger: -181.5 };
// where he sleeps: lying along the rafter nearest the door, over the south pews
const SAMUEL_ROOST = [-27.0, 10.3, -190.0];
// THE PACK: there is more than one of them - the line built more hounds on Samuel's frame. Samuel (Experiment
// 1104) and two more, Silas (1104-B) and Sadie (1104-C), each asleep along its own rafter. Only Samuel talks: the
// other two growl, tick and shriek. drop: how long after Samuel each one comes down off its rafter. pace / dmg:
// the two copies are a little slower and cut a little less deep than he does, so three at once stays fair
const SERAPH_PACK = [
  { name: 'SAMUEL', exp: '1104', roost: SAMUEL_ROOST, yaw: Math.PI / 2, drop: 0, pace: 1, dmg: 1 },
  { name: 'SILAS', exp: '1104-B', roost: [-35.0, 10.3, -202.0], yaw: -Math.PI / 2, drop: 1.6, pace: 0.88, dmg: 0.7 },
  { name: 'SADIE', exp: '1104-C', roost: [-21.0, 10.3, -206.0], yaw: Math.PI / 2, drop: 3.1, pace: 0.84, dmg: 0.7 }];
// Samuel's voice: a hound - growls, panting, ticking, and a giggle warped through a party-mascot voice box.
// A line whose direction starts (roaring / screaming ...) comes out LOUD.
const SERAPH_LINES = {
  reveal: '(a wet giggle round the fuse in his teeth) Hhh-hhh-hhh... new friend.',
  wake: '(a long yawn that curdles into a growl) ...mmmrrrr. Play time?',
  snore: ['(snoring, a little growl in it) ...mnnh... five more minutes...', '(asleep, his watch ticking) ...tick... tick... hhh...'],
  spot: [
    '(a squeaky party-horn giggle) Found you! Found you found you!',
    '(panting, the grin stretching) There\'s the guest. There\'s the GUEST.',
    '(a low growl through a sing-song voice box) Tag. You\'re it.'
  ],
  chase: [
    '(panting hard) Hhh. Hhh. Don\'t run. Running\'s my favourite.',
    '(the voice box warbling) Happy... happy... happy...',
    '(growling) Hold still for the picture.',
    '(a stretched-tape giggle) Party! Party! Party!',
    '(ticking, then a growl) Tick... tick... grrr.'
  ],
  hear: [
    '(sniffing, ears pricked) ...little shoes.',
    '(a soft panting giggle) Was that you? That was you.',
    '(the chest sensor whining) ...shhh. Listening.'
  ],
  search: [
    '(snuffling along the floor) Where\'d the guest go? Where\'d the guest gooo...',
    '(very quiet, ticking) Tick... tick... I can wait...',
    '(a sulky whine through the mask) No fair. No fair hiding.'
  ],
  stung: ['(a yelp, then a giggle) Ow! Ow. Again?', '(shaking his head, the hat flopping) Hnn. That tickled.', '(growling) Naughty.'],
  thrash: ['(screaming, clawing at his ears) LOUD! TOO LOUD! MAKE IT STOP!', '(screaming through the voice box) OFF! TURN IT OFF!'],
  blitz: ['(roaring) YOU HURT HER!', '(roaring, the mask buzzing) CLARA! CLARAAA!'],
  pounce: ['(a long rising growl) Mmmmine.', '(a giggle cut short) Hup—'],
  pinned: '(screaming, the voice box skipping) No no no NO— stuck— STUCK— Clara—',
  taken: '(whimpering as he is dragged up into the dark) ...not up there... not with HIM... not—'
};
const pickLine = L => L[Math.floor(gameRng() * L.length) % L.length];
// the floor states: where he can hear you, see you and come for you
const SAM_FLOOR = { HUNT: 1, INVESTIGATE: 1, CHASE: 1, SEARCH: 1, WINDUP: 1, STRIKE: 1, SWEEP_WIND: 1, SWEEP: 1, RECOVER: 1, LAND: 1, STUNNED: 1, THRASH: 1, POUNCE_WIND: 1 };
const SAM_CALM = { HUNT: 1, INVESTIGATE: 1, SEARCH: 1 };
const makeSeraph = (i) => ({ id: i, name: SERAPH_PACK[i].name, quiet: i > 0, pace: SERAPH_PACK[i].pace, dmg: SERAPH_PACK[i].dmg, pos: V3.create(), yaw: 0, state: 'DORMANT', timer: 0, sector: 19, active: false, eye: V3.create(), face: V3.create(),
  eyeGlow: 0.3, wing: 0, broken: false, sus: 0, last: V3.create(), lastT: 99, path: new Float32Array(400), pathLen: 0, pathIdx: 0, repath: 0,
  lunge: V3.create(), struck: false, hitFlash: 0, stun: 0, guard: 0, cool: 0, sweepCool: 0, pounceCool: 0, lineT: 0, barkT: 0, blitz: 0, fuse: false,
  pillar: -1, slams: 0, wander: V3.create(), wanderT: 0, listenT: 4, stepT: 0, tickT: 0, tock: false, searchT: 0, spoke: false,
  from: V3.create(), landAt: V3.create(), air: 0, dur: 1,
  trail: null, belly: false, crouch: 0, moveAmt: 0.3, alertAmt: 0, swing: 0, sweep: 0, head: 0, headPitch: 0, split: 0, listen: 0, seed: i * 2.3 });
// her two eyes on the player's cherub model (the GLB's own space: the button eye and the stitched one), where
// the red glow sits when she turns
const CLARA_EYES = [[-0.022, 1.03, 0.4], [0.085, 1.09, 0.33]];
// Clara's own record (the pose fields are drawDoll's; the rest is 44_belfry.js)
const makeClara = () => ({ sector: 7, pos: V3.create(), yaw: 0, state: 'CASE', timer: 0, friendly: false, dead: false, deadT: 0, fighting: false,
  scale: 0.9, hl: [-0.17, 0.36, -0.03], hr: [0.17, 0.36, -0.03], lean: 0, roll: 0, headYaw: 0, headPitch: 0, headRoll: 0, walkPh: 0, walkAmt: 0,
  fly: 0, keyAng: 0, keySpin: 0.8, redEye: 0, cracks: 0, wingsOff: false, hitFlash: 0, trail: [], vy: 0, from: V3.create(), to: V3.create(), panel: 0, work: 0, tug: 0, lineT: 0 });

const Enemies = {
  disabled: false,
  cherubs: [],
  seraphs: SERAPH_PACK.map((q, i) => makeSeraph(i)),
  get seraph() { return this.seraphs[0]; },
  tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(), hit: null, m: M4.create(), m2: M4.create(), watchFace: null, reveal: null,

  init() {
    this.cherubs.length = 0;
    this.cherubs.push(makeClara());
    this.hit = makeHit();
    // Samuel hears anything loud: a hand slamming into something, a crate, a door, a landing
    EventBus.on(EV.NOISE, (x, y, z, radius) => { for (const S of this.seraphs) this.hear(S, x, z, radius, false); });
    this.reset();
  },

  reset() {
    // the fabrication line reveal plays once; past it (a later checkpoint) it is already done
    this.reveal = { t: -1, done: Game.stage >= 7, look: V3.create() };
    for (const S of this.seraphs) {
      S.state = 'DORMANT'; S.timer = 0; S.active = false; S.sector = 19; S.broken = false; S.sus = 0; S.lastT = 99; S.pathLen = 0; S.hitFlash = 0;
      S.stun = 0; S.guard = 0; S.cool = 0; S.sweepCool = 0; S.pounceCool = 0; S.lineT = 0; S.barkT = 0; S.blitz = 0; S.fuse = false; S.pillar = -1; S.slams = 0;
      S.wing = 0; S.eyeGlow = 0.3; S.spoke = false; S.air = 0; S.trail = null; S.belly = false; S.crouch = 0; S.moveAmt = 0.3; S.alertAmt = 0;
      S.swing = 0; S.sweep = 0; S.head = 0; S.headPitch = 0; S.split = 0; S.listen = 0;
      const R = SERAPH_PACK[S.id]; V3.set(S.pos, R.roost[0], R.roost[1], R.roost[2]); S.yaw = R.yaw;
    }
    for (const c of this.cherubs) { c.dead = false; c.deadT = 0; }
    if (typeof Belfry !== 'undefined') Belfry.reset();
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
  // how far your footsteps carry this frame (metres): crouched and still you make no sound at all
  playerNoise() {
    if (Player.hidden) return 0;
    const v = Player.body.vel, sp = Math.hypot(v[0], v[2]);
    if (sp < 0.35) return Player.crouching ? 0 : 1.2;
    if (Player.crouching) return 2.2;
    return Player.sprinting && sp > FEEL.walkSpeed + 0.3 ? 17 : 7.5;
  },
  bark(S, line) { if (S.quiet || S.barkT > 0) return; if (Dialogue.say('SERAPH', line, DLG_BARK)) S.barkT = 9 + gameRng() * 5; },
  // a line from a hound: only Samuel has a voice (Silas and Sadie are silent)
  say(S, line, mode) { return S.quiet ? false : Dialogue.say('SERAPH', line, mode); },
  // something made a noise at (x, z) that carries 'radius' metres: if he is down on the floor and it reaches
  // him, he turns his sensor to it and goes to look ('player' = your own footsteps)
  hear(S, x, z, radius, player) {
    if (!S.active || !SAM_CALM[S.state] || S.sector !== 19 || !Streaming.visible[S.sector]) return;
    const d = Math.hypot(S.pos[0] - x, S.pos[2] - z);
    if (d > radius) return;
    // the further away, the rougher his guess
    const e = player ? Math.min(2.5, d * 0.12) : 0.6;
    V3.set(S.last, x + (gameRng() - 0.5) * e, 0, z + (gameRng() - 0.5) * e);
    S.listen = 1;
    if (S.state !== 'INVESTIGATE') { S.state = 'INVESTIGATE'; S.timer = 0; S.searchT = 0; sfx('monsterSniff', S.pos); if (player) this.bark(S, pickLine(SERAPH_LINES.hear)); }
  },
  // Clara calls out where you are from the booth: he goes straight there (and if he is already on you, keeps on)
  tell(x, z) {
    for (const S of this.seraphs) {
      if (!S.active || S.sector !== 19) continue;
      if (S.state === 'CHASE') { V3.set(S.last, x, 0, z); S.lastT = Math.min(S.lastT, 0.5); continue; }
      if (!SAM_CALM[S.state]) continue;
      V3.set(S.last, x, 0, z); S.sus = Math.max(S.sus, 0.6); S.listen = 1;
      S.state = 'INVESTIGATE'; S.timer = 0; S.searchT = 0;
    }
  },
  // wake him off his rafter (Clara: "Sam, darling. Wake up.")
  wake(S) {
    S = S || this.seraph;
    if (S.state !== 'ROOST') return;
    S.state = 'DROP'; S.timer = 0; S.vy = 0; S.belly = false;
    S.timer = -(SERAPH_PACK[S.id].drop || 0);
    if (!S.quiet) { sfx('seraphShriek', S.pos); Dialogue.say('SERAPH', SERAPH_LINES.wake, DLG_BARK); }
  },
  // put him to sleep on his rafter in the Belfry
  roost(S) {
    S = S || this.seraph;
    S.active = true; S.sector = 19; S.state = 'ROOST'; S.timer = 0; S.trail = null; S.fuse = !S.quiet; S.blitz = 0;
    const R = SERAPH_PACK[S.id]; V3.set(S.pos, R.roost[0], R.roost[1], R.roost[2]); S.yaw = R.yaw;
  },

  // Samuel shows himself, once, in the fabrication line: out along the floor with the LINE POWER fuse in his
  // jaws, a head-snap at you, and through the Belfry door, which slams and locks behind him
  updateReveal(dt, S) {
    const R = this.reveal || (this.reveal = { t: -1, done: false, look: V3.create() }), b = Player.body.pos;
    if (R.done) return false;
    if (R.t < 0) {
      if (typeof Belfry !== 'undefined' && (Belfry.won || Belfry.trapped)) { R.done = true; return false; }
      if (Game.stage !== 6 || Streaming.current !== CHERUB_REVEAL.sector || b[2] > CHERUB_REVEAL.trigger || !Game.isGameplay() || Game.chaseActive) return false;
      R.t = 0; S.active = true; S.sector = CHERUB_REVEAL.sector; S.state = 'REVEAL'; S.timer = 0; S.fuse = true; S.trail = null;
      V3.set(S.pos, CHERUB_REVEAL.from[0], 0, CHERUB_REVEAL.from[1]); S.yaw = Math.PI / 2;
      S.belly = true; S.crouch = 0.5; S.alertAmt = 0; S.head = 0.5; S.split = 0; S.eyeGlow = 0.4; S.wing = 0;
      Lights.flicker && Lights.flicker(1.2);
      sfx('watchTick', V3.set(this.tmp, S.pos[0], 1, S.pos[2]), true); Player.addTrauma(0.2);
      Player.lockTarget = R.look; Player.lockAmt = 0;
      Dialogue.say('THIMBLE', '(whispering) Bud. Bud. Don\'t move. ...By the wall. Under the belts.');
    }
    R.t += dt;
    V3.set(R.look, S.pos[0], 1.2, S.pos[2]);
    Player.lockAmt = R.t < 5.0 ? Math.min(0.12, Player.lockAmt + dt * 0.08) : Math.max(0, Player.lockAmt - dt * 0.3);
    S.tickT -= dt; if (S.tickT <= 0) { S.tickT = R.t > 2.6 ? 0.22 : 0.5; S.tock = !S.tock; V3.set(this.tmp, S.pos[0], 1.4, S.pos[2]); sfx('watchTick', this.tmp, S.tock); }
    this.eyeFromPose(S);
    if (R.t < 2.6) {
      // low on his belly, dragging himself along the floor with the fuse in his teeth, not looking at you
      S.pos[0] -= 1.0 * dt; S.moveAmt = 0.45; S.head = damp(S.head, 0.4, 2, dt);
      if (R.t - dt <= 0.8 && R.t > 0.8) sfx('breathRattle', S.pos);
    } else if (R.t < 4.6) {
      // he stops, rears up, and his head SNAPS round to you: blades up, the grin splitting
      if (R.t - dt < 2.6) {
        V3.set(this.tmp, S.pos[0], 2.6, S.pos[2]); sfx('headSnap', this.tmp); sfx('monsterSniff', this.tmp);
        Dialogue.say('SERAPH', SERAPH_LINES.reveal, DLG_NONE);
        Player.addTrauma(0.45); Pip.react('scared', 3);
        // the Belfry door grinds open on its own, for him
        Doors.setOpen('DB', true);
      }
      S.belly = false; S.crouch = damp(S.crouch, 0.15, 6, dt); S.moveAmt = 0; S.alertAmt = damp(S.alertAmt, 1, 8, dt); S.split = damp(S.split, 1, 10, dt); S.eyeGlow = 1.3;
      S.head = wrapAngle(Math.atan2(-(b[0] - S.pos[0]), -(b[2] - S.pos[2])) - S.yaw);
      S.head = clamp(S.head, -1.4, 1.4);
    } else {
      // and he is gone: low and fast, through the door, which slams behind him
      if (R.t - dt < 4.6) sfx('cherubFlee', V3.set(this.tmp, S.pos[0], 0.4, S.pos[2]));
      S.belly = true; S.alertAmt = damp(S.alertAmt, 0, 6, dt); S.split = damp(S.split, 0, 4, dt); S.head = damp(S.head, 0, 8, dt); S.moveAmt = 1;
      const tx = CHERUB_REVEAL.to[0] - 4, fx = tx - S.pos[0], fz = CHERUB_REVEAL.to[1] - S.pos[2], fd = Math.hypot(fx, fz);
      if (fd > 0.3) { const st = Math.min(fd, 6.5 * dt); S.pos[0] += fx / fd * st; S.pos[2] += fz / fd * st; S.yaw = Math.atan2(-fx, -fz); }
      if (S.pos[0] < -14.6) S.sector = 19;
      if (fd <= 0.3 || R.t > 9) {
        R.done = true; Player.lockTarget = null; Player.lockAmt = 0;
        const DB = Level.doorById('DB'); Doors.setOpen('DB', false, true); if (DB) DB.locked = true;
        sfx('doorSlam', V3.set(this.tmp, -14.25, 1.5, -195.4));
        this.roost(S);
        for (const Q of this.seraphs) if (Q !== S && !Q.active) this.roost(Q);
        Dialogue.say('THIMBLE', 'That was Samuel. Scythe-Hound Samuel... He went into the Belfry. He had the LINE POWER fuse in his MOUTH, bud. ...And he locked the door behind him.');
        if (typeof Banter !== 'undefined' && Banter.note) Banter.note('samuelSeen');
      }
    }
    return true;
  },
  update(dt) {
    if (this.disabled || !this.seraphs.length) return;
    const S = this.seraph;
    if (this.updateReveal(dt, S)) return;
    for (const Q of this.seraphs) this.updateSamuel(Q, dt);
    // the pack keeps out of each other's way (on the floor, a body's length apart)
    const L = this.seraphs;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const A = L[i], B = L[j];
      if (!A.active || !B.active || !SAM_FLOOR[A.state] || !SAM_FLOOR[B.state] || A.sector !== B.sector) continue;
      const dx = B.pos[0] - A.pos[0], dz = B.pos[2] - A.pos[2], d = Math.hypot(dx, dz) || 0.01;
      if (d < 2.4) { const k = (2.4 - d) * 0.5 / d; A.pos[0] -= dx * k; A.pos[2] -= dz * k; B.pos[0] += dx * k; B.pos[2] += dz * k; }
    }
  },
  // the roof comes in: the two copies bolt - across the floor to the nearest side wall and straight up it into
  // the dark (they come back, turned, in the escape: 52_redemption.js)
  flee(S) {
    if (!S || !S.active || S.state === 'TAKEN' || S.state === 'TAKEN_GONE' || S.state === 'FLEE') return;
    S.state = 'FLEE'; S.timer = 0; S.swing = 0; S.sweep = 0; S.blitz = 0; S.stun = 0;
    const B = typeof BELFRY !== 'undefined' ? BELFRY : null;
    if (!S.fleeTo) S.fleeTo = V3.create();
    V3.set(S.fleeTo, B ? (S.pos[0] < (B.x0 + B.x1) / 2 ? B.x0 + 0.9 : B.x1 - 0.9) : S.pos[0], 0, S.pos[2]);
    sfx('cherubFlee', S.pos);
  },
  // his eye (for seeing you, and the red glow): the draw puts it on the mask exactly; this keeps it about right
  // between draws (and while he is not drawn at all)
  eyeFromPose(S) {
    if (S.belly) Cast.pt(S.eye, S.pos, S.yaw, 0, 1.75, -0.9);
    else Cast.pt(S.eye, S.pos, S.yaw, 0, 2.95 - S.crouch * 0.55, -0.25);
    V3.copy(S.face, S.eye);
  },
  // can he see you? a wide cone in front, line of sight, about 24 m standing (11 crouched); never in a locker
  samuelSees(S, d) {
    if (Player.hidden || (typeof Admin !== 'undefined' && Admin.god)) return false;
    if (d > (Player.crouching ? 11 : 24)) return false;
    const eye = Player.eyePos, fx = -Math.sin(S.yaw + S.head * 0.6), fz = -Math.cos(S.yaw + S.head * 0.6), dx = eye[0] - S.eye[0], dz = eye[2] - S.eye[2], l = Math.hypot(dx, dz) || 1;
    if ((dx * fx + dz * fz) / l < (S.state === 'CHASE' ? -0.2 : 0.25) && d > 2.5) return false;
    return this.clearLine(S.eye, eye);
  },
  // the walking: along the nav grid round pillars and pews, straight at the target once it is close
  roll(S, tx, tz, sp, dt) {
    S.repath -= dt;
    if (S.repath <= 0 || !S.pathLen) { S.repath = 0.35; S.pathLen = NavGrid.findPath(S.pos[0], S.pos[2], tx, tz, S.path, 200); S.pathIdx = Math.min(1, S.pathLen - 1); }
    let gx = tx, gz = tz;
    if (S.pathLen > 1 && Math.hypot(tx - S.pos[0], tz - S.pos[2]) > 2.5) {
      while (S.pathIdx < S.pathLen - 1 && Math.hypot(S.path[S.pathIdx * 2] - S.pos[0], S.path[S.pathIdx * 2 + 1] - S.pos[2]) < 0.6) S.pathIdx++;
      gx = S.path[S.pathIdx * 2]; gz = S.path[S.pathIdx * 2 + 1];
    }
    return this.glide(S, gx, gz, sp, dt, true);
  },
  glide(S, tx, tz, sp, dt, face) {
    sp *= S.pace || 1;
    const gx = tx - S.pos[0], gz = tz - S.pos[2], gd = Math.hypot(gx, gz);
    if (gd > 0.05) {
      const st = Math.min(gd, sp * dt); S.pos[0] += gx / gd * st; S.pos[2] += gz / gd * st;
      if (face !== false) S.yaw += wrapAngle(Math.atan2(-gx, -gz) - S.yaw) * Math.min(1, dt * 6);
      S.moveAmt = damp(S.moveAmt, Math.min(1.2, sp / 4.5), 6, dt);
    }
    return gd;
  },
  turnTo(S, tx, tz, k, dt) { S.yaw += wrapAngle(Math.atan2(-(tx - S.pos[0]), -(tz - S.pos[2])) - S.yaw) * Math.min(1, dt * k); },

  updateSamuel(S, dt) {
    if (!S.active || S.state === 'DORMANT' || S.state === 'TAKEN_GONE') return;
    if (!Streaming.visible[S.sector] && S.state !== 'TAKEN') return;
    const b = Player.body.pos, B = typeof Belfry !== 'undefined' ? Belfry : null;
    S.timer += dt; S.cool = Math.max(0, S.cool - dt); S.sweepCool = Math.max(0, S.sweepCool - dt); S.pounceCool = Math.max(0, S.pounceCool - dt);
    S.guard = Math.max(0, S.guard - dt); S.hitFlash = Math.max(0, S.hitFlash - dt * 3); S.barkT -= dt; S.listen = Math.max(0, S.listen - dt * 0.8);
    S.blitz = Math.max(0, S.blitz - dt);
    this.eyeFromPose(S);
    // his pocket watch ticks whenever you are near (faster when he is after you)
    S.tickT -= dt;
    const dP = Math.hypot(b[0] - S.pos[0], b[2] - S.pos[2]);
    if (S.tickT <= 0 && dP < 16 && S.state !== 'TAKEN') { S.tickT = SAM_CALM[S.state] || S.state === 'ROOST' ? 0.55 : 0.28; S.tock = !S.tock; V3.set(this.tmp, S.pos[0], S.pos[1] + 2.2, S.pos[2]); sfx('watchTick', this.tmp, S.tock); }
    switch (S.state) {
      case 'ROOST':
        // asleep along the rafter: curled, breathing slow, the blades tucked under him
        S.belly = true; S.crouch = 0.9 + Math.sin(S.timer * 1.1 + S.id) * 0.06; S.moveAmt = 0; S.alertAmt = 0; S.wing = 0; S.eyeGlow = 0.12; S.headPitch = 0.5; S.head = Math.sin(S.timer * 0.4 + S.id) * 0.2;
        S.pos[1] = SERAPH_PACK[S.id].roost[1];
        return;
      case 'FLEE':
        // bolting: low and fast to the wall, then straight up it and gone
        S.belly = true; S.crouch = 0.3; S.alertAmt = 0; S.eyeGlow = 0.2; S.wing = 0;
        if (S.pos[1] < 0.05 && this.glide(S, S.fleeTo[0], S.fleeTo[2], 7.5, dt, true) > 0.5) return;
        S.pos[1] += dt * 6; S.moveAmt = 1.2; S.headPitch = 0.9;
        if (S.pos[1] > 13) { S.state = 'TAKEN_GONE'; S.active = false; }
        return;
      case 'DROP':
        // (the pack comes down one after another: a copy waits on its rafter for its turn)
        if (S.timer < 0) { S.belly = true; S.crouch = 0.6; S.headPitch = 0.3; S.head = Math.sin(S.timer * 3) * 0.4; S.pos[1] = SERAPH_PACK[S.id].roost[1]; return; }
        if (S.quiet && S.timer - dt < 0) sfx('seraphShriek', S.pos);
        // off the rafter: he unfolds, drops, and lands on all six with a crash
        S.belly = false; S.crouch = 0.4; S.wing = damp(S.wing, 1, 8, dt); S.eyeGlow = 1.5; S.headPitch = damp(S.headPitch, 0, 4, dt);
        S.vy = (S.vy || 0) + 22 * dt; S.pos[1] = Math.max(0, S.pos[1] - S.vy * dt);
        if (S.pos[1] <= 0) {
          S.pos[1] = 0; S.state = 'INVESTIGATE'; S.timer = 0; S.searchT = 0; V3.set(S.last, b[0], 0, b[2]); S.sus = 0.7; S.lineT = 4;
          sfx('seraphLand', S.pos); Particles.burst(S.pos, 30, 'debris'); Player.addTrauma(0.6);
          if (dP < 1.8 && !Player.hidden) this.hurt(20 * S.dmg, S.pos, 'CRUSHED BY SCYTHE-HOUND ' + S.name);
          GrabPack.showHint('SAMUEL SEES YOU AND HEARS YOU - crouch and keep still to go quiet; break his line of sight');
        }
        return;
      case 'REVEAL': return;
      case 'PINNED':
        // caught in the turning gears: he thrashes and screams, but cannot get out
        S.belly = false; S.alertAmt = 1; S.moveAmt = 1.2; S.swing = 0.5 + Math.sin(S.timer * 17) * 0.4; S.wing = 1; S.eyeGlow = 1.6 + Math.sin(S.timer * 30) * 0.6;
        S.head = Math.sin(S.timer * 11) * 0.7; S.split = 1; S.hitFlash = Math.max(S.hitFlash, 0.3 * (Math.sin(S.timer * 25) > 0 ? 1 : 0));
        return;
      case 'TAKEN':
        // in the arm's fist, being dragged up: limp, the blades dangling (Belfry moves him)
        S.belly = false; S.alertAmt = 0; S.moveAmt = 0.4 + Math.sin(S.timer * 9) * 0.3; S.swing = 0; S.sweep = 0; S.wing = 0.3; S.eyeGlow = damp(S.eyeGlow, 0.2, 1, dt); S.headPitch = 0.6;
        return;
    }
    // ---------------- down on the floor: hunting you ----------------
    const blitz = S.blitz > 0, finale = !!(B && B.phase === 3);
    const sees = this.samuelSees(S, dP);
    if (sees) { V3.set(S.last, b[0], 0, b[2]); S.lastT = 0; } else S.lastT += dt;
    // Clara's shriek: he knows exactly where you are, and he is coming
    if (blitz) { V3.set(S.last, b[0], 0, b[2]); S.lastT = 0; if (SAM_CALM[S.state]) { S.state = 'CHASE'; S.timer = 0; } }
    // he hears your feet
    if (SAM_CALM[S.state]) { const r = this.playerNoise(); if (r > 0) this.hear(S, b[0], b[2], r, true); }
    // he notices you a little at a time (all at once up close)
    if (SAM_CALM[S.state]) {
      if (sees) S.sus += dt * (dP < 6 ? 5 : 1.1 + 9 / dP) * (Player.crouching ? 0.6 : 1);
      else S.sus = Math.max(0, S.sus - dt * 0.25);
      if (S.sus >= 1 && sees) {
        S.state = 'CHASE'; S.timer = 0; sfx('seraphShriek', S.pos);
        if (!S.spoke) { S.spoke = true; this.say(S, pickLine(SERAPH_LINES.spot), DLG_BARK); S.barkT = 8; } else this.bark(S, pickLine(SERAPH_LINES.spot));
      }
    }
    // the wings, eyes and blades show his mood
    const hot = !SAM_CALM[S.state];
    S.wing = damp(S.wing, hot || blitz ? 1 : 0.15, 4, dt); S.eyeGlow = damp(S.eyeGlow, blitz ? 2.6 : hot ? 1.5 : 0.55 + S.sus * 0.6, 4, dt);
    S.alertAmt = damp(S.alertAmt, hot ? 1 : S.sus > 0.4 ? 0.6 : 0, 5, dt);
    if (S.state !== 'WINDUP' && S.state !== 'STRIKE' && S.state !== 'RECOVER' && S.state !== 'THRASH') S.swing = damp(S.swing, 0, 6, dt);
    if (S.state !== 'SWEEP' && S.state !== 'SWEEP_WIND') S.sweep = 0;
    if (S.state !== 'POUNCE_WIND' && S.state !== 'SWEEP_WIND') S.crouch = damp(S.crouch, 0, 5, dt);
    S.belly = false; S.headPitch = damp(S.headPitch, 0, 4, dt); S.split = damp(S.split, hot ? 0.8 : 0.1, 3, dt);
    const sp = (base) => base * (blitz ? 1.35 : 1);
    switch (S.state) {
      case 'HUNT': {
        // prowling the floor; every few seconds he stops dead and listens
        S.listenT -= dt;
        if (S.listenT < 0) {
          S.moveAmt = damp(S.moveAmt, 0, 6, dt); S.listen = 1; S.head = Math.sin(S.timer * 1.7) * 0.6;
          if (S.listenT < -1.6) S.listenT = 4 + gameRng() * 3;
          break;
        }
        S.head = damp(S.head, 0, 3, dt);
        S.wanderT -= dt;
        if (S.wanderT <= 0 || Math.hypot(S.wander[0] - S.pos[0], S.wander[2] - S.pos[2]) < 1.2) {
          S.wanderT = 7 + gameRng() * 4;
          if (B && B.wanderPoint) B.wanderPoint(S.wander); else V3.set(S.wander, -29 + (gameRng() - 0.5) * 20, 0, -196 + (gameRng() - 0.5) * 26);
        }
        this.roll(S, S.wander[0], S.wander[2], sp(1.9), dt);
        break;
      }
      case 'INVESTIGATE': {
        // straight to what he heard (or where Clara pointed), then a good sniff round
        const gd = Math.hypot(S.last[0] - S.pos[0], S.last[2] - S.pos[2]);
        if (gd > 1.0 && S.searchT <= 0) this.roll(S, S.last[0], S.last[2], sp(3.4), dt);
        else { S.searchT += dt; S.moveAmt = damp(S.moveAmt, 0.2, 4, dt); S.yaw += dt * 1.4; S.listen = 1; S.headPitch = 0.3; if (S.searchT > 2.6) { S.state = 'HUNT'; S.timer = 0; S.listenT = 2; } }
        if (S.timer > 14) { S.state = 'HUNT'; S.timer = 0; }
        break;
      }
      case 'CHASE': {
        if (S.lastT > 3.5 && !blitz) { S.state = 'SEARCH'; S.timer = 0; S.searchT = 0; this.bark(S, pickLine(SERAPH_LINES.search)); break; }
        S.lineT -= dt; if (S.lineT <= 0) { S.lineT = 9 + gameRng() * 6; this.bark(S, pickLine(SERAPH_LINES.chase)); }
        // cut you off where you are going
        const lead = S.lastT < 0.3 ? Math.min(0.8, dP / 8) : 0;
        const tx = S.lastT < 0.3 ? b[0] + Player.body.vel[0] * lead : S.last[0], tz = S.lastT < 0.3 ? b[2] + Player.body.vel[2] * lead : S.last[2];
        this.roll(S, tx, tz, sp(finale ? 4.6 : 5.0), dt);
        if (sees && dP < 3.0 && S.cool <= 0) {
          if (S.sweepCool <= 0 && (gameRng() < 0.4 || Player.crouching)) { S.state = 'SWEEP_WIND'; S.timer = 0; sfx('servoWhine', S.pos); sfx('legJoint', S.pos); if (B && B.tipOnce) B.tipOnce('sweep'); }
          else { S.state = 'WINDUP'; S.timer = 0; sfx('seraphStrike', S.pos); }
        } else if (finale && sees && dP > 4.5 && dP < 15 && S.pounceCool <= 0 && S.cool <= 0) {
          S.state = 'POUNCE_WIND'; S.timer = 0; sfx('protoWindUp', S.pos); sfx('monsterSniff', S.pos);
          this.say(S, pickLine(SERAPH_LINES.pounce), DLG_BARK);
          if (B && B.tipOnce) B.tipOnce('pounce');
        }
        break;
      }
      case 'SEARCH':
        // lost you: to where he last had you, then nose down, turning, sniffing
        if (sees && S.sus > 0.5) { S.state = 'CHASE'; S.timer = 0; break; }
        if (sees) S.sus += dt * 2;
        if (Math.hypot(S.last[0] - S.pos[0], S.last[2] - S.pos[2]) > 0.8 && S.searchT <= 0) this.roll(S, S.last[0], S.last[2], sp(2.8), dt);
        else { S.searchT += dt; S.moveAmt = damp(S.moveAmt, 0.15, 4, dt); S.yaw += dt * 1.5; S.headPitch = 0.45; S.listen = 1; }
        if (S.searchT > 4 || S.timer > 12) { S.state = 'HUNT'; S.timer = 0; S.sus = 0.2; }
        break;
      case 'WINDUP':
        // the blade goes up high over his head: you have a moment to get out of reach
        this.turnTo(S, b[0], b[2], 9, dt); S.moveAmt = damp(S.moveAmt, 0, 8, dt);
        S.swing = 0.03;
        if (S.timer > (blitz ? 0.5 : 0.72)) { S.state = 'STRIKE'; S.timer = 0; S.struck = false; V3.set(S.lunge, S.pos[0] - Math.sin(S.yaw) * 1.6, 0, S.pos[2] - Math.cos(S.yaw) * 1.6); }
        break;
      case 'STRIKE': {
        // down it comes, in front of him
        S.swing = Math.min(1, 0.03 + S.timer / 0.22);
        this.glide(S, S.lunge[0], S.lunge[2], 9, dt, false);
        if (!S.struck && S.swing > 0.55) {
          S.struck = true;
          const fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw), dx = b[0] - S.pos[0], dz = b[2] - S.pos[2];
          const ahead = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx);
          V3.set(this.tmp, S.pos[0] + fx * 2.2, 0.1, S.pos[2] + fz * 2.2);
          sfx('crash', this.tmp); Particles.burst(this.tmp, 18, 'debris'); Player.addTrauma(0.3);
          EventBus.emit(EV.NOISE, this.tmp[0], 0, this.tmp[2], 12, 0);
          if (ahead > -0.6 && ahead < 3.3 && side < 1.5 && !Player.hidden) { this.hurt(25 * S.dmg, S.pos, 'CUT DOWN BY SCYTHE-HOUND ' + S.name); const P = Renderer.post; P.fear = 1; P.redWave = 0.5; }
        }
        if (S.timer > 0.24) { S.state = 'RECOVER'; S.timer = 0; S.cool = 1.4; S.rec = 1.0; }
        break;
      }
      case 'SWEEP_WIND':
        // he drops low and the blade swings down by his feet: a sweep is coming - jump
        this.turnTo(S, b[0], b[2], 6, dt); S.moveAmt = damp(S.moveAmt, 0, 8, dt);
        S.crouch = damp(S.crouch, 0.7, 8, dt); S.sweep = 0.001;
        if (S.timer > (blitz ? 0.6 : 0.8)) { S.state = 'SWEEP'; S.timer = 0; S.struck = false; sfx('stab', S.pos); }
        break;
      case 'SWEEP': {
        // the blade goes all the way round him at shin height
        const prev = S.sweep; S.sweep = Math.min(1, S.timer / 0.55);
        if (!S.struck) {
          const dx = b[0] - S.pos[0], dz = b[2] - S.pos[2], rd = Math.hypot(dx, dz);
          // the blade's bearing round him and yours (the draw sweeps it from straight ahead, a full turn)
          const ang = wrapAngle(Math.atan2(-dx, -dz) - S.yaw), a0 = prev * Math.PI * 2, a1 = S.sweep * Math.PI * 2;
          let pa = ang; while (pa < 0) pa += Math.PI * 2;
          const crossed = pa >= a0 - 0.05 && pa <= a1 + 0.05;
          if (crossed && rd < 3.4 && !Player.hidden) {
            S.struck = true;
            if (!Player.body.grounded || b[1] > 0.4) GrabPack.showHint('YOU JUMPED IT');
            else { this.hurt(18 * S.dmg, S.pos, 'SWEPT OFF YOUR FEET BY SCYTHE-HOUND ' + S.name); Player.body.vel[1] = Math.max(Player.body.vel[1], 2.5); }
          }
        }
        if (S.timer > 0.6) { S.state = 'RECOVER'; S.timer = 0; S.cool = 1.6; S.sweepCool = 4.5; S.rec = 0.8; S.sweep = 0; }
        break;
      }
      case 'RECOVER':
        // over-reached: the blade stuck in the boards a moment, slow to turn
        S.moveAmt = damp(S.moveAmt, 0, 6, dt);
        if (S.timer > (S.rec || 0.9) * (blitz ? 0.6 : 1)) { S.state = S.lastT < 2 ? 'CHASE' : 'SEARCH'; S.timer = 0; S.searchT = 0; }
        break;
      case 'LAND':
        // a missed pounce: skidding, blades dug in
        S.moveAmt = damp(S.moveAmt, 0, 6, dt); S.crouch = damp(S.crouch, 0.3, 4, dt);
        if (S.timer > 1.3) { S.state = 'CHASE'; S.timer = 0; S.pounceCool = 2.4; }
        break;
      case 'POUNCE_WIND':
        // a deep crouch, wings up, the growl rising: he is about to jump at where you are standing
        this.turnTo(S, b[0], b[2], 8, dt); S.moveAmt = damp(S.moveAmt, 0, 8, dt);
        S.crouch = damp(S.crouch, 1, 6, dt); S.wing = 1; S.eyeGlow = 2.6; S.alertAmt = 1;
        if (S.timer > 0.9) {
          const dx = b[0] - S.pos[0], dz = b[2] - S.pos[2], l = Math.hypot(dx, dz) || 1;
          V3.copy(S.from, S.pos);
          V3.set(S.landAt, b[0] + dx / l * 3.5, 0, b[2] + dz / l * 3.5);
          if (B && B.keepIn) B.keepIn(S.landAt, true);
          S.dur = clamp(Math.hypot(S.landAt[0] - S.from[0], S.landAt[2] - S.from[2]) / 13, 0.45, 1.1);
          S.state = 'POUNCE'; S.timer = 0; S.struck = false; S.yaw = Math.atan2(-dx, -dz);
          sfx('seraphShriek', S.pos); Particles.burst(S.pos, 14, 'debris');
        }
        break;
      case 'POUNCE': {
        const u = Math.min(1, S.timer / S.dur);
        S.pos[0] = S.from[0] + (S.landAt[0] - S.from[0]) * u; S.pos[2] = S.from[2] + (S.landAt[2] - S.from[2]) * u;
        S.pos[1] = 4 * 2.1 * u * (1 - u); S.crouch = 0.2; S.moveAmt = 0; S.wing = 1;
        if (!S.struck && u > 0.5 && Math.hypot(b[0] - S.pos[0], b[2] - S.pos[2]) < 1.8 && b[1] < S.pos[1] + 2.0 && !Player.hidden) {
          S.struck = true; this.hurt(28 * S.dmg, S.pos, 'POUNCED ON BY SCYTHE-HOUND ' + S.name); const P = Renderer.post; P.fear = 1; P.redWave = 0.7;
        }
        if (u >= 1) {
          S.pos[1] = 0; sfx('seraphLand', S.pos); Particles.burst(S.pos, 34, 'debris'); Player.addTrauma(0.55);
          EventBus.emit(EV.NOISE, S.pos[0], 0, S.pos[2], 16, 0);
          if (B && B.pounceLanded && B.pounceLanded(S)) break;
          S.state = 'LAND'; S.timer = 0;
        }
        break;
      }
      case 'STUNNED':
        // reeling: wobbling on his legs, the eyes stuttering
        S.stun -= dt; S.moveAmt = damp(S.moveAmt, 0.6, 4, dt); S.eyeGlow = 0.2 + Math.abs(Math.sin(S.timer * 23)) * 0.8;
        S.head = Math.sin(S.timer * 7) * 0.5; S.headPitch = 0.3; S.alertAmt = 0.2;
        if (S.stun <= 0) { S.state = 'CHASE'; S.timer = 0; S.cool = 0.6; S.lastT = 0; V3.set(S.last, b[0], 0, b[2]); }
        break;
      case 'THRASH': {
        // his sensor overloaded: clawing at his ears, then a blind run at the nearest pillar to smash it
        const P = B && S.pillar >= 0 ? B.pillarSpot(S.pillar, this.tmp3, S.pos) : null;
        S.listen = 1; S.eyeGlow = 0.4 + Math.abs(Math.sin(S.timer * 19)) * 2;
        if (S.timer < 1.2 || !P) {
          S.head = Math.sin(S.timer * 13) * 0.9; S.headPitch = 0.4 + Math.sin(S.timer * 9) * 0.3; S.swing = 0.3 + Math.abs(Math.sin(S.timer * 8)) * 0.4; S.moveAmt = 1.1;
          if (!P && S.timer > 3.5) { S.state = 'STUNNED'; S.stun = 1.5; S.timer = 0; S.swing = 0; }
          break;
        }
        S.head = Math.sin(S.timer * 6) * 0.3; S.headPitch = 0;
        const gd = Math.hypot(P[0] - S.pos[0], P[2] - S.pos[2]);
        if (gd > 0.4 && S.slams === 0 && S.timer < 9) {
          this.roll(S, P[0], P[2], 6.0, dt); S.swing = 0;
          // blind: anything in the way gets trampled
          if (dP < 1.4 && !Player.hidden && S.cool <= 0) { S.cool = 1.5; this.hurt(12 * S.dmg, S.pos, 'TRAMPLED BY SCYTHE-HOUND ' + S.name); }
          S.slamT = 0;
        } else {
          // three blows, each brought down from high over his head
          const [px, pz] = B.pillarAt(S.pillar);
          this.turnTo(S, px, pz, 10, dt); S.moveAmt = damp(S.moveAmt, 0, 8, dt);
          S.slamT = (S.slamT || 0) + dt;
          const ph = S.slamT % 0.75;
          S.swing = ph < 0.5 ? 0.03 : Math.min(1, 0.03 + (ph - 0.5) / 0.18);
          if (ph >= 0.62 && ph - dt < 0.62) { S.slams++; B.smashPillar(S.pillar, S); }
          if (S.slams >= 3 || S.slamT > 3) { S.state = 'STUNNED'; S.stun = 2.2; S.timer = 0; S.slams = 0; S.pillar = -1; S.swing = 0; S.guard = 3; }
        }
        break;
      }
    }
    if (S.state !== 'POUNCE') S.pos[1] = 0;
    if (B && B.keepIn && S.state !== 'PINNED') B.keepIn(S.pos, false);
    // footfalls: the blades knocking the boards
    S.stepT -= dt * Math.max(0.2, S.moveAmt) * 2.4;
    if (S.stepT <= 0 && S.moveAmt > 0.25) { S.stepT = 1; sfx(S.moveAmt > 0.8 ? 'monsterStep' : 'legJoint', S.pos); }
    // you cannot walk through him
    if (dP < 1.2 && S.state !== 'POUNCE' && !Player.hidden) {
      const k = (1.2 - dP) / (dP || 1);
      Player.body.pos[0] += (b[0] - S.pos[0]) * k; Player.body.pos[2] += (b[2] - S.pos[2]) * k;
    }
  },
  // compatibility: an old name for Clara's "Sam!" - the nearest calm Samuel goes straight to where you are
  siren(pos) { const b = Player.body.pos; this.tell(b[0], b[2]); },
  // the sonic blast from an amplifier: within 14 m (and on the floor) it overloads his sensor and he thrashes
  overload(S, at, pillar) {
    if (!S.active || !SAM_FLOOR[S.state] || S.state === 'THRASH' || S.pos[1] > 0.3) return false;
    if (Math.hypot(S.pos[0] - at[0], S.pos[2] - at[2]) > 14) return false;
    S.state = 'THRASH'; S.timer = 0; S.slams = 0; S.pillar = pillar; S.swing = 0; S.sweep = 0; S.crouch = 0;
    sfx('seraphShriek', S.pos);
    this.say(S, pickLine(SERAPH_LINES.thrash), DLG_BARK);
    return true;
  },
  // a hand (or Lovey, or a blast) makes him reel. He is never broken by it - and while his guard is up after a
  // stun he only flinches
  stunSeraph(seconds, S) {
    S = S || this.seraph;
    if (!S.active || !SAM_FLOOR[S.state] || S.state === 'THRASH') return false;
    S.hitFlash = 1;
    if (S.guard > 0) return false;
    S.state = 'STUNNED'; S.stun = seconds; S.timer = 0; S.guard = seconds + 3; S.swing = 0; S.sweep = 0; S.crouch = 0;
    this.bark(S, pickLine(SERAPH_LINES.stung));
    return true;
  },
  // the LANTERN hand's burst
  burst(pos) {
    for (const S of this.seraphs) if (S.active && SAM_FLOOR[S.state] && V3.dist(S.pos, pos) < 9) this.stunSeraph(2.5, S);
    if (typeof Belfry !== 'undefined' && Belfry.burst) Belfry.burst(pos);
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
    // the Belfry's own targets first: Clara, the amplifiers, the transom over the door
    if (typeof Belfry !== 'undefined' && Belfry.handHit && Belfry.handHit(h, o, d, len, type, charged, tether, test)) return true;
    for (const S of this.seraphs) {
      if (!S.active || S.state === 'DORMANT' || S.state === 'TAKEN_GONE' || !Streaming.visible[S.sector]) continue;
      // his body, his chest and his head
      const fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw), Y = S.pos[1], lowB = S.belly ? 0.55 : 1.25 - S.crouch * 0.4;
      let hit = null;
      for (const [k, y, r] of [[-0.45, lowB, 0.75], [0.15, lowB + 0.9, 0.55], [0, -1, 0.42]]) {
        if (y < 0) V3.copy(this.tmp, S.eye); else V3.set(this.tmp, S.pos[0] + fx * k, Y + y, S.pos[2] + fz * k);
        if (test(this.tmp, r)) { hit = this.tmp; break; }
      }
      if (!hit) continue;
      V3.copy(h.pos, hit);
      if (S.state === 'ROOST') {
        sfx('handHitFlesh', hit); this.say(S, pickLine(SERAPH_LINES.snore), DLG_BARK);
        GrabPack.showHint('HE\'S ASLEEP. ...Maybe leave him that way');
        return true;
      }
      if (!SAM_FLOOR[S.state] || S.state === 'THRASH') { sfx('handHitFlesh', hit); Particles.burst(hit, 6, 'debris'); return true; }
      let st = type === 'STITCHER' ? 3 : type === 'THUMPER' ? 2.2 : type === 'LANTERN' ? 2.5 : Math.min(2, Gear.stunFor(h.side));
      if (charged) {
        GrabPack.release(tether, false);
        sfx('shock', hit); Particles.burst(hit, 36, 'spark');
        Lights.pulse(hit, 0.45, 0.85, 1.0, 6, 3.5, 0.5);
        st = 3.5;
      } else sfx(type === 'STITCHER' ? 'pin' : type === 'THUMPER' ? 'thump' : 'handHitFlesh', hit);
      Particles.burst(hit, 10, 'debris');
      const reeled = this.stunSeraph(st, S);
      GrabPack.showHint(reeled ? (charged ? 'SHOCKED - he reels for a while (hands only stun him: use the Belfry against him)' : 'HE REELS - hands only stun him. Get clear!') : 'HE SHRUGS IT OFF - he is still shaking off the last one');
      if (S.state === 'CHASE' || SAM_CALM[S.state]) { V3.copy(S.last, Player.body.pos); S.lastT = 0; if (SAM_CALM[S.state]) { S.state = 'CHASE'; S.timer = 0; } }
      return true;
    }
    return false;
  },

  danger() {
    const b = Player.body.pos;
    for (const S of this.seraphs) if (S.active && S.sector === 19 && SAM_FLOOR[S.state] && !SAM_CALM[S.state] && Math.hypot(S.pos[0] - b[0], S.pos[2] - b[2]) < 18) return true;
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
  // Samuel's pocket watch hanging at G (off his ruff) on a gold chain, swinging like a pendulum (angle from 'ph',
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
    for (const S of this.seraphs) if (S.active && vis[S.sector] && S.state !== 'TAKEN_GONE') { this.drawHound(R, S, t); if (S.fuse) this.drawFuse(R, S, t); }
  },
  // the LINE POWER fuse he carries crossways in his jaws: a glass barrel with brass caps and an amber glow
  drawFuse(R, S, t) {
    const hy = S.yaw + (S.head || 0), fx = -Math.sin(hy), fz = -Math.cos(hy), rx = Math.cos(hy), rz = -Math.sin(hy);
    const M = V3.set(_en.g, S.eye[0] + fx * 0.08, S.eye[1] - 0.24, S.eye[2] + fz * 0.08);
    V3.set(_en.a, M[0] - rx * 0.17, M[1], M[2] - rz * 0.17); V3.set(_en.b, M[0] + rx * 0.17, M[1], M[2] + rz * 0.17);
    let it = R.seg('cylLow', MAT.screen, _en.a, _en.b, 0.045, false);
    if (it) { it.tint[0] = 1.0; it.tint[1] = 0.6; it.tint[2] = 0.2; const g = 1.2 + Math.sin(t * 6) * 0.3; it.emis[0] = 1.6 * g; it.emis[1] = 0.8 * g; it.emis[2] = 0.15 * g; }
    for (const sg of [-1, 1]) {
      V3.set(_en.a, M[0] + rx * sg * 0.15, M[1], M[2] + rz * sg * 0.15); V3.set(_en.b, M[0] + rx * sg * 0.22, M[1], M[2] + rz * sg * 0.22);
      it = R.seg('cylLow', MAT.copper, _en.a, _en.b, 0.055, false); if (it) { it.tint[0] = 1.6; it.tint[1] = 1.2; it.tint[2] = 0.45; }
    }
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
    // the player's own Samuel once it has loaded (Models: 'samuel'); this sculpted one until then
    const SM = typeof Models !== 'undefined' ? Models.instance('samuel', o.id || 0) : null;
    if (SM && SM.rig) { this.drawHoundModel(R, o, t, SM); return; }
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
  // Samuel as the player's own model (rigHound). The body bone carries the crouch, the bob and the lean; the head
  // looks (head, headPitch); the tail wags. Each leg reaches from its hip to where its scythe's point should be
  // (ik: the upper leg to the ankle, bent up and out like a spider's, then the scythe straight on to the point):
  // on the floor when he walks - the diagonal pairs step together - and up for the attacks: the slam (his front
  // left scythe raised over his head and brought down in front of him), the sweep (he spins with it held out
  // flat) and the mantis guard (both front scythes raised in front of his face when he is alert). Same fields as
  // the sculpted one (see drawHound)
  drawHoundModel(R, o, t, A) {
    const rig = A.rig, M = Models, P = rig.piv, seed = o.seed || 0;
    const q = this._hm || (this._hm = { h: V3.create(), f: V3.create(), e: V3.create(), a: V3.create(), b: V3.create(), n: V3.create(), Ru: new Float32Array(9), Rb: new Float32Array(9) });
    const belly = !!o.belly, crouch = o.crouch || 0, moving = o.moveAmt != null ? o.moveAmt : 0.3, alert = clamp(o.alertAmt || 0, 0, 1), hf = o.hitFlash || 0;
    // SAMUEL's own way of moving keeps time like his pocket watch: each step lands on the beat and holds there
    // (the gait's phase lingers at the ends of the stride); while he is not on to you his head ticks round like a
    // watch hand, snapping to a new bearing each beat and holding it; stood waiting he taps his front scythes on
    // the floor, one and then the other; and his tail goes up stiff when he is alert
    const sw = o.swing || 0, swp = o.sweep || 0, g0 = t * 7 * Math.max(0.15, moving) + seed, gait = g0 + 0.36 * Math.sin(2 * g0);
    const calm = (1 - alert) * (sw > 0 || swp > 0 || belly ? 0 : 1), wait = calm * Math.max(0, 1 - moving * 6) * (1 - crouch);
    const bu = t / 1.15 + seed, beat = Math.floor(bu), sn = Math.min(1, (bu - beat) * 1.15 / 0.07);
    const rnd = n => { const x = Math.sin(n * 91.7 + 3.3) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
    const scan = (rnd(beat - 1) + (rnd(beat) - rnd(beat - 1)) * sn) * 0.42 * calm, cock = (rnd(beat + 49) + (rnd(beat + 50) - rnd(beat + 49)) * sn) * 0.12 * calm;
    const tu = t * 1.6 + seed, tapK = Math.floor(tu) % 2, tap = Math.sin(Math.PI * Math.min(1, (tu - Math.floor(tu)) / 0.35)) ** 2 * 0.16 * wait;
    const bm = _en.bm;
    M4.compose(bm, o.pos[0], o.pos[1], o.pos[2], o.yaw + (swp > 0 ? swp * Math.PI * 2 : 0), 0, 0, 1, 1, 1);
    // the body: down for the crouch and the crawl, a bob in step, nose down as he hunts; back as the slam rises,
    // then thrown forward into it
    const slamLean = sw > 0 ? (sw < 0.85 ? -0.12 * (1 - sw) : 0.18) : 0;
    const dy = -crouch * 0.45 - (belly ? 0.75 : 0) + Math.sin(gait * 2) * 0.035 * moving + Math.sin(t * 1.7 + seed) * 0.015;
    M.setBone(rig, 0, -1, -(alert * 0.07 + crouch * 0.05 + (belly ? 0.12 : 0)) - slamLean, 0, Math.sin(gait) * 0.025 * moving, 0, dy, 0);
    M.setBone(rig, 1, 0, (o.headPitch || 0) + (belly ? -0.25 : 0), rig.headYaw + (o.head || 0) + scan, Math.sin(t * 1.3 + seed) * 0.06 * (1 - calm) + cock);
    M.setBone(rig, 2, 0, 0.08 * Math.sin(t * 1.9 + seed) - alert * 0.35, Math.sin(t * (3 + alert * 6) + seed) * 0.35 * (0.4 + moving * 0.6) * (1 - alert * 0.7), 0);
    const Rb0 = rig.mats.subarray(0, 9), up = q.n;
    for (let k = 0; k < 4; k++) {
      const L = rig.legs[k], [L1, L2] = rig.len[k], front = k < 2, sx = k % 2 ? 1 : -1, ub = 3 + k * 2;
      const H = M.bonePoint(q.h, rig, 0, L[0]), F = q.f;
      // which way is out from his body at this hip (level)
      const ox = L[0][0] - P[0][0], oz = L[0][2] - P[0][2], ol = Math.hypot(ox, oz) || 1;
      let raised = false;
      if (front && k === 0 && sw > 0) {
        // the slam: the point goes up high over his head, then comes down hard in front of him
        const hi = 1 - sw; raised = sw < 0.85;
        V3.set(F, H[0] * 0.4, 0.05 + (H[1] + 1.75 - 0.05) * hi, H[2] - (0.3 + sw * 1.5));
      } else if (front && k === 0 && swp > 0) {
        // the sweep: held straight out to his left at knee height while he spins
        raised = true; V3.set(F, H[0] - 1.6, 0.55, H[2] - 0.5);
      } else if (front && alert > 0.3) {
        // the mantis guard
        raised = true; const g = Math.sin(t * 2.2 + sx) * 0.05;
        V3.set(F, H[0] * 0.6 + sx * 0.08, H[1] + 0.5 + g + (sx > 0 ? 0.1 : 0), H[2] - 0.95);
      } else {
        // walking: the diagonal pairs (front left with back right) step together - forward is -z
        const ph = gait + (k === 0 || k === 3 ? 0 : Math.PI);
        const step = Math.sin(ph) * 0.36 * moving, lift = Math.max(0, Math.cos(ph)) * 0.3 * moving, spread = crouch * 0.25 + (belly ? 0.35 : 0);
        V3.set(F, L[3][0] + ox / ol * spread, L[3][1] + lift + (front && k === tapK ? tap : 0), L[3][2] + oz / ol * spread - step);
      }
      // the ankle bends up and out (or forward, with the scythe raised)
      if (raised) V3.set(up, ox / ol * 0.4, 0.3, -1); else V3.set(up, ox / ol * 0.5, 1, oz / ol * 0.5);
      V3.normalize(up, up);
      const E = this.ik(H, F, L1, L2, up, q.e);
      // the upper leg: its rest line (hip to ankle, carried by the body) turned onto hip -> E
      V3.set(q.a, L[2][0] - L[0][0], L[2][1] - L[0][1], L[2][2] - L[0][2]); M.bonePoint(q.a, rig, 0, q.a, true); V3.normalize(q.a, q.a);
      V3.sub(q.b, E, H); V3.normalize(q.b, q.b);
      M.turnTo(q.Ru, q.a, q.b, Rb0); M.boneRT(rig, ub, q.Ru, H);
      // the scythe: its rest line (ankle to point, carried by the upper leg) turned onto E -> the point
      const U = q.Ru, fx = L[3][0] - L[2][0], fy = L[3][1] - L[2][1], fz = L[3][2] - L[2][2];
      V3.set(q.a, U[0] * fx + U[3] * fy + U[6] * fz, U[1] * fx + U[4] * fy + U[7] * fz, U[2] * fx + U[5] * fy + U[8] * fz); V3.normalize(q.a, q.a);
      V3.sub(q.b, F, E); V3.normalize(q.b, q.b);
      M.turnTo(q.Rb, q.a, q.b, q.Ru); M.boneRT(rig, ub + 1, q.Rb, E);
    }
    M.skin(A);
    const it = AssetQueue.push(A, bm, true);
    if (it) { it.tint[0] = 1 + hf * 2; it.tint[1] = it.tint[2] = 1 + hf * 0.3; }
    // where he sees from (and where the fuse sits in his grin: drawFuse works off it)
    const onBone = (out, b, p) => { M.bonePoint(out, rig, b, p); return M4.transformPoint(out, bm, out); };
    if (o.eye) { onBone(o.eye, 1, rig.eyes[0]); onBone(q.a, 1, rig.eyes[1]); V3.lerp(o.eye, o.eye, q.a, 0.5); }
    // no glow in the eye holes: the player's model has none (eyeGlow still drives the old procedural fallback)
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
    // the player's own cherub doll once it has loaded (Models: 'clara'); this sculpted one until then
    const CM = typeof Models !== 'undefined' ? Models.get('clara') : null;
    if (CM && CM.rig) { this.drawClaraModel(R, c, t, CM, bm, S, fly); return; }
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
    if (it) { it.model.set(hm); it.tint[0] = 0.6 + hf * 2; it.tint[1] = 0.4; it.tint[2] = 0.25; }
    it = Sculpt.ready('cherub_doll_head') ? R.push('cherub_doll_head', MAT.porcelain) : null;
    if (it) { it.model.set(hm); it.tint[0] = 1.05 + hf * 2; it.tint[1] = 1.0; it.tint[2] = 0.95; }
    // her neck
    Lb(_en.a, 0, 0.6, 0); Lh(_en.b, 0, -0.1, 0.0);
    it = R.seg('cylLow', MAT.clothCream, _en.a, _en.b, 0.035 * S, false); if (it) { it.tint[0] = 0.6; it.tint[1] = 0.4; it.tint[2] = 0.25; }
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
    this.dollWings(R, c, t, Lb, Ld, 0.05, 0.6, 0.1, S, fly);
    this.dollKey(R, c, t, Lb, Ld, 0.55, 0.1, S);
  },
  // the grey-white feathered wings: five long feathers a side and a row of short covert feathers over their
  //      roots, fanned up and back from her shoulder blades (wx, wy, wz: the right root, body-local)
  dollWings(R, c, t, Lb, Ld, wx, wy, wz, S, fly) {
    if (c.wingsOff) return;
    let it;
    for (const sx of [-1, 1]) {
      const flap = fly > 0.01 ? Math.sin(t * 22) * 0.45 * fly : Math.sin(t * 1.4 + sx) * 0.05;
      const RT = Lb(_en.a, sx * wx, wy, wz);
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
  },
  // the brass winding key in her back (ky, kz: where its shaft goes in, body-local), turning slowly (fast when she
  // is wound up)
  dollKey(R, c, t, Lb, Ld, ky, kz, S) {
    Lb(_en.a, 0, ky, kz); Lb(_en.b, 0, ky, kz + 0.09);
    let it = R.seg('cylLow', MAT.copper, _en.a, _en.b, 0.009 * S, false); if (it) { it.tint[0] = 1.6; it.tint[1] = 1.2; it.tint[2] = 0.42; }
    const ka = c.keyAng != null ? c.keyAng : t * 0.8;
    for (const sg of [-1, 1]) {
      Lb(_en.c, Math.cos(ka) * 0.05 * sg, ky + Math.sin(ka) * 0.05 * sg, kz + 0.1);
      Ld(_en.n, -Math.sin(ka), Math.cos(ka), 0);
      it = R.push('torus', MAT.copper, false); if (it) { ringMatrix(it.model, _en.c, _en.n, 0.042 * S); it.tint[0] = 1.7; it.tint[1] = 1.25; it.tint[2] = 0.45; }
    }
    it = R.trs('sphereLow', MAT.copper, _en.b[0], _en.b[1], _en.b[2], 0, 0, 0, 0.016 * S, 0.016 * S, 0.016 * S, false); if (it) { it.tint[0] = 1.6; it.tint[1] = 1.2; it.tint[2] = 0.42; }
  },
  // Clara as the player's cherub model (Models 'clara', skinned on the CPU): the same pose fields as drawDoll - the
  // hand targets are drawDoll's (from its shoulders at x +-0.105, y 0.6, arms 0.29 long), carried over to this
  // doll's own shoulders and arm length - and her wings, winding key, red eyes and cracks on top
  drawClaraModel(R, c, t, A, bm, S, fly) {
    const rig = A.rig, M = Models, P = rig.piv;
    const q = this._cm || (this._cm = { s: V3.create(), t: V3.create(), n: V3.create(), e: V3.create(), w: V3.create(), a: V3.create(), b: V3.create(), Ru: new Float32Array(9), Rf: new Float32Array(9), m: M4.create(), pts: null });
    // where her key goes in (the middle of her back, between the shoulder blades) and her two eyes, off the rest
    // mesh once: the back is the furthest-back point at that height, the eyes CLARA_EYES (the GLB's own space)
    if (!q.pts) {
      const y = P[1][1] + (P[7][1] - P[1][1]) * 0.45;
      let bz = P[1][2];
      for (const v of rig.rest) for (let i = 0; i < v.length; i += 8) if (Math.abs(v[i]) < 0.03 && Math.abs(v[i + 1] - y) < 0.025 && v[i + 2] > bz) bz = v[i + 2];
      q.pts = { back: [0, y, bz], eyes: CLARA_EYES.map(p => M.xfPoint(A, p)) };
    }
    // CLARA's own way of moving - she is clockwork. Her head does not glide after what she looks at: it ticks
    // there a notch at a time, quicker the faster her key turns (barely at all when she has run down), and each
    // notch lands with a little shiver. She toddles stiff-kneed, rocking from foot to foot, and each foot stops
    // dead where it lands. Stood still she sways on the spot like the dancer in a music box; and she nods her
    // words out in little clicks
    const ck = c._ck || (c._ck = { y: 0, p: 0, r: 0, py: 0, pp: 0, pr: 0, T: -9 });
    const spin = Math.abs(c.keySpin != null ? c.keySpin : 0.8), hz = Math.min(12, 2.5 + spin * 3);
    if (t - ck.T > 1 / hz || t < ck.T) { ck.py = ck.y; ck.pp = ck.p; ck.pr = ck.r; ck.y = c.headYaw || 0; ck.p = c.headPitch || 0; ck.r = c.headRoll || 0; ck.T = t; }
    const since = t - ck.T, nt = Math.min(1, since / 0.04) + Math.exp(-since * 35) * Math.sin(since * 80) * 0.22 * Math.min(1, since / 0.04);
    const D = typeof Dialogue !== 'undefined' ? Dialogue.current : null, talk = D && D.speaker === 'CHERUB' && !c.roll ? 1 : 0;
    const wa = (c.walkAmt || 0) * (1 - fly), ph0 = c.walkPh || 0, phq = ph0 + 0.42 * Math.sin(2 * ph0);
    const idle = Math.max(0, 1 - wa * 3) * (1 - fly) * (c.roll ? 0 : 1) * Math.min(1, spin / 0.6), sway = Math.sin(t * 0.85);
    const hY = ck.py + (ck.y - ck.py) * nt, hP = ck.pp + (ck.p - ck.pp) * nt + talk * (Math.floor(t * 6) % 2) * 0.07, hR = ck.pr + (ck.r - ck.pr) * nt - sway * 0.05 * idle;
    // the body: the toddle's rock onto the planted foot and the music box's sway, a breath in the chest, the head
    // where she looks, the legs walking or dangling while she flies
    M.setBone(rig, 0, -1, 0, Math.sin(phq) * 0.05 * wa, -Math.sin(phq) * 0.08 * wa, 0, (Math.abs(Math.cos(phq)) - 0.5) * 0.02 * wa, 0);
    M.setBone(rig, 1, 0, Math.sin(t * 1.6) * 0.02, sway * 0.07 * idle - Math.sin(phq) * 0.06 * wa, Math.sin(t * 0.85 + 1.3) * 0.035 * idle);
    // the head: first stood up straight off the rest pose's droop (its root-to-tip line turned onto the chest's
    // up), then turned where she looks
    M.setBone(rig, 2, 1, hP, hY, hR);
    {
      const h0 = P[13], h1 = P[14], o = 24, Mt = rig.mats;
      V3.set(q.a, h1[0] - h0[0], h1[1] - h0[1], h1[2] - h0[2]); V3.normalize(q.a, q.a); V3.set(q.b, 0, 1, 0);
      M.turnTo(q.Rf, q.a, q.b, [1, 0, 0, 0, 1, 0, 0, 0, 1]);
      // head = (look) * (stand up), both about the neck: R = Rlook * Rfix, t from the neck pivot
      const L = Mt.slice(o, o + 9), pv = P[2], to = M.bonePoint(q.s, rig, 2, pv);
      for (let c2 = 0; c2 < 3; c2++) for (let r = 0; r < 3; r++) q.Ru[c2 * 3 + r] = L[r] * q.Rf[c2 * 3] + L[3 + r] * q.Rf[c2 * 3 + 1] + L[6 + r] * q.Rf[c2 * 3 + 2];
      M.boneRT(rig, 2, q.Ru, to);
    }
    // the legs swing from the hip all but straight, and hold at each end of the stride
    for (const sd of [0, 1]) {
      const ph = phq + (sd ? Math.PI : 0);
      M.setBone(rig, 3 + sd * 2, 0, Math.sin(ph) * 0.4 * wa + fly * (0.25 + Math.sin(t * 3 + sd) * 0.12), 0, 0);
      M.setBone(rig, 4 + sd * 2, 3 + sd * 2, -Math.max(0, -Math.sin(ph + 0.6)) * 0.3 * wa - fly * 0.35, 0, 0);
    }
    // the arms: two-bone IK to the hand target, each bone turned the short way from its rest line onto the new one
    const Rc = rig.mats.subarray(12, 21);
    for (const sd of [0, 1]) {
      const sx = sd ? 1 : -1, h0 = (sd ? c.hr : c.hl) || [sx * 0.17, 0.36, -0.03], up = 7 + sd * 2, lo = 8 + sd * 2;
      // a hand hanging at her side swings stiffly against the leg on its side as she toddles
      const rest = Math.abs(h0[1] - 0.36) < 0.06 && Math.abs(h0[2] + 0.03) < 0.06 ? 1 : 0;
      const h = q.h || (q.h = [0, 0, 0]);
      h[0] = h0[0]; h[1] = h0[1] + rest * Math.abs(Math.sin(phq)) * 0.02 * wa; h[2] = h0[2] + rest * (sd ? -1 : 1) * Math.sin(phq) * 0.07 * wa;
      const S0 = P[up], E0 = P[lo], W0 = P[11 + sd];
      const L1 = Math.hypot(E0[0] - S0[0], E0[1] - S0[1], E0[2] - S0[2]), L2 = Math.hypot(W0[0] - E0[0], W0[1] - E0[1], W0[2] - E0[2]);
      const Sh = M.bonePoint(q.s, rig, 1, S0), k = (L1 + L2) / 0.29;
      V3.set(q.t, Sh[0] + (h[0] - sx * 0.105) * k, Sh[1] + (h[1] - 0.6) * k, Sh[2] + h[2] * k);
      V3.set(q.n, sx * 0.8, -0.3, 0.5); V3.normalize(q.n, q.n);
      const E = this.ik(Sh, q.t, L1, L2, q.n, q.e);
      V3.sub(q.w, q.t, E); V3.normalize(q.w, q.w); V3.set(q.w, E[0] + q.w[0] * L2, E[1] + q.w[1] * L2, E[2] + q.w[2] * L2);
      V3.set(q.a, E0[0] - S0[0], E0[1] - S0[1], E0[2] - S0[2]); M.bonePoint(q.a, rig, 1, q.a, true); V3.normalize(q.a, q.a);
      V3.sub(q.b, E, Sh); V3.normalize(q.b, q.b);
      M.turnTo(q.Ru, q.a, q.b, Rc); M.boneRT(rig, up, q.Ru, Sh);
      const fx = W0[0] - E0[0], fy = W0[1] - E0[1], fz = W0[2] - E0[2], U = q.Ru;
      V3.set(q.a, U[0] * fx + U[3] * fy + U[6] * fz, U[1] * fx + U[4] * fy + U[7] * fz, U[2] * fx + U[5] * fy + U[8] * fz); V3.normalize(q.a, q.a);
      V3.sub(q.b, q.w, E); V3.normalize(q.b, q.b);
      M.turnTo(q.Rf, q.a, q.b, q.Ru); M.boneRT(rig, lo, q.Rf, E);
    }
    M.skin(A);
    const it = AssetQueue.push(A, bm, true);
    const hf = c.hitFlash || 0;
    if (it) { it.tint[0] = 1 + hf * 2; it.tint[1] = it.tint[2] = 1 + hf * 0.3; }
    // the extras ride the bones: m = the body * the bone, then a rest point through it
    const onBone = (out, b, p) => { M.bonePoint(out, rig, b, p); return M4.transformPoint(out, bm, out); };
    const Lc = (out, x, y, z) => onBone(out, 1, [x, y, z]);
    const Ld = (out, x, y, z) => { V3.set(out, bm[0] * x + bm[4] * y + bm[8] * z, bm[1] * x + bm[5] * y + bm[9] * z, bm[2] * x + bm[6] * y + bm[10] * z); return V3.normalize(out, out); };
    const B = q.pts.back;
    this.dollWings(R, c, t, Lc, Ld, 0.06, B[1] + 0.05, B[2] - 0.01, S * 0.85, fly);
    this.dollKey(R, c, t, Lc, Ld, B[1] - 0.02, B[2] - 0.01, S);
    // the red glow in her eyes; cracks across her face as she takes damage
    const re = c.redEye || 0;
    if (re > 0.02) for (const e of q.pts.eyes) {
      onBone(_en.d, 2, e);
      const g = R.trs('sphereLow', MAT.screen, _en.d[0], _en.d[1], _en.d[2], 0, 0, 0, 0.024 * S, 0.024 * S, 0.024 * S, false);
      if (g) { g.tint[0] = 1; g.tint[1] = 0.08; g.tint[2] = 0.05; g.emis[0] = 4 * re; g.emis[1] = 0.25 * re; g.emis[2] = 0.12 * re; }
    }
    const e0 = q.pts.eyes[0];
    for (let kk = 0; kk < (c.cracks || 0); kk++) {
      onBone(_en.a, 2, [e0[0] * 0.3 + 0.02 - kk * 0.05, e0[1] + 0.09 - kk * 0.06, e0[2] - 0.005]);
      onBone(_en.b, 2, [e0[0] * 0.3 + 0.06 - kk * 0.06, e0[1] - 0.03 - kk * 0.05, e0[2] - 0.01]);
      R.seg('cylLow', MAT.rubber, _en.a, _en.b, 0.003 * S, false);
    }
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
