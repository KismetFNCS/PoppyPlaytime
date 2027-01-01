// =====================================================================================
// EXPERIMENT 6-06 "THE SPOOLWRIGHT": hierarchical AI
//   Behavior tree (decides intent every 0.15 s)  ->  FSM (executes locomotion/animation)
//   FSM states: DORMANT, MENU_POSE, VENT_PATROL, EMERGE, STALK_LOCAL, LINE_OF_SIGHT_CHASE,
//               SEARCH, RETURN_TO_VENT, STUNNED, JUMPSCARE_EXECUTION
// Perception: sight cone + raycast LOS, hearing via EV.NOISE events, short-term memory.
// Locomotion: A* over NavGrid, path following, procedural 6-leg IK gait.
// =====================================================================================

const MSTATE = {
  DORMANT: 'DORMANT', MENU_POSE: 'MENU_POSE', VENT_PATROL: 'VENT_PATROL', EMERGE: 'EMERGE', STALK_LOCAL: 'STALK_LOCAL',
  LINE_OF_SIGHT_CHASE: 'LINE_OF_SIGHT_CHASE', SEARCH: 'SEARCH', RETURN_TO_VENT: 'RETURN_TO_VENT', STUNNED: 'STUNNED',
  JUMPSCARE_EXECUTION: 'JUMPSCARE_EXECUTION'
};
const BT = { SUCCESS: 1, FAILURE: 0, RUNNING: 2 };

// ---------- tiny behavior tree runtime ----------
function btSelector(children) { return { tick(ctx) { for (const c of children) { const r = c.tick(ctx); if (r !== BT.FAILURE) return r; } return BT.FAILURE; } }; }
function btSequence(children) { return { tick(ctx) { for (const c of children) { const r = c.tick(ctx); if (r !== BT.SUCCESS) return r; } return BT.SUCCESS; } }; }
function btCondition(fn) { return { tick(ctx) { return fn(ctx) ? BT.SUCCESS : BT.FAILURE; } }; }
function btAction(fn) { return { tick(ctx) { return fn(ctx); } }; }

const LEG_COUNT = 6;
const Monster = {
  state: MSTATE.DORMANT, stateTime: 0, active: false, scripted: false, visible: false,
  pos: V3.create(0, 0, 0), vel: V3.create(), yaw: 0, speed: 0, targetSpeed: 0,
  ventIndex: 0, ventTarget: 0, ventProgress: 0, ventFrom: V3.create(), ventTo: V3.create(), inVent: true,
  emergeFrom: V3.create(), emergeTo: V3.create(),
  lastSeen: V3.create(), lastSeenTime: -99, seesPlayer: false, noisePos: V3.create(), noiseTime: -99, noiseLoud: 0,
  path: new Float32Array(400), pathLen: 0, pathIdx: 0, repathTimer: 0, pathGoal: V3.create(),
  btTimer: 0, tree: null, intent: '', time: 0, stunTimer: 0, lostTimer: 0, roarCooldown: 0, clickTimer: 0,
  hitPoint: V3.create(), head: V3.create(), chest: V3.create(), eye: V3.create(),
  // kill animation: grab (both hands close round you), join (needle fingers pinch into one spike), stab (-1 wind-up .. 1 thrust)
  kill: { on: false, grab: 0, join: 0, stab: 0, wind: 0 },
  legs: [], bodyBob: 0, lean: 0, armReach: 0, jaw: 0, headTilt: 0, flinchAmt: 0, breathe: 0,
  // the head tracks you in sudden, jerky snaps (and cocks sideways now and then)
  lookYaw: 0, lookPitch: 0, lookRoll: 0, snapTimer: 0,
  // the foundry reveal: frozen while watched, jerking closer in a new twisted pose whenever you look away
  creeping: false, unseenT: 0, creepCool: 0, bellT: 0, trophyFrom: 0, trophyTo: 0, anchorT: 0, anchorCool: 0, anchorAt: V3.create(), negateCool: 0,
  catchCooldown: 0, sector: -1, sightRange: 26,
  tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(), hipW: V3.create(), kneeW: V3.create(), m: M4.create(),

  init() {
    this.legs.length = 0;
    // hip offsets (local: x right, z back) and rest foot offsets
    const hips = [[-0.45, 0.05, -0.35], [0.45, 0.05, -0.35], [-0.55, 0, 0.15], [0.55, 0, 0.15], [-0.5, -0.05, 0.75], [0.5, -0.05, 0.75]];
    const feet = [[-1.55, -1.3], [1.55, -1.3], [-2.0, 0.2], [2.0, 0.2], [-1.6, 1.7], [1.6, 1.7]];
    for (let i = 0; i < LEG_COUNT; i++) {
      this.legs.push({
        hip: V3.create(hips[i][0], 1.35 + hips[i][1], hips[i][2]), rest: V3.create(feet[i][0], 0, feet[i][1]),
        foot: V3.create(), from: V3.create(), to: V3.create(), t: 1, stepping: false, group: (i === 0 || i === 3 || i === 4) ? 0 : 1,
        a: 1.35, b: 2.0   // (a long shin, so his knees stand up above his hips)
      });
    }
    const M = this;
    this.tree = btSelector([
      btSequence([btCondition(() => M.state === MSTATE.JUMPSCARE_EXECUTION), btAction(() => BT.RUNNING)]),
      btSequence([btCondition(() => M.stunTimer > 0), btAction(() => { M.setState(MSTATE.STUNNED); return BT.RUNNING; })]),
      // shocked off: it slinks back into the vents for a while and leaves you alone
      btSequence([btCondition(() => M.retreatTimer > 0 && !M.inVent && !M.scripted && !M.boss), btAction(() => M.doReturn())]),
      btSequence([btCondition(() => M.canCatch()), btAction(() => { M.setState(MSTATE.JUMPSCARE_EXECUTION); return BT.SUCCESS; })]),
      btSequence([btCondition(() => !!Player.hidden && M.sawHide && !M.inVent), btAction(() => M.doLockerHunt())]),
      btSequence([btCondition(() => M.scripted && !Player.hidden), btAction(() => M.doChase(true))]),
      btSequence([btCondition(() => M.seesPlayer), btAction(() => M.doChase(false))]),
      btSequence([btCondition(() => M.time - M.noiseTime < 6), btAction(() => M.doStalk())]),
      btSequence([btCondition(() => !M.inVent && M.time - M.lastSeenTime < 7), btAction(() => M.doSearch())]),
      btSequence([btCondition(() => !M.inVent), btAction(() => M.doReturn())]),
      btAction(() => M.doPatrol())
    ]);
    EventBus.on(EV.NOISE, (x, y, z, radius) => M.hear(x, y, z, radius));
  },

  reset() {
    this.state = MSTATE.DORMANT; this.stateTime = 0; this.active = false; this.scripted = false; this.visible = false;
    this.inVent = true; this.pathLen = 0; this.pathIdx = 0; this.stunTimer = 0; this.lostTimer = 0; this.speed = 0;
    this.noiseTime = -99; this.lastSeenTime = -99; this.seesPlayer = false; this.catchCooldown = 0; this.flinchAmt = 0; this.sawHide = false;
    this.creeping = false; this.unseenT = 0; this.creepCool = 0; this.bellT = 0; this.anchorT = 0; this.anchorCool = 0; this.negateCool = 0;
    this.kill.on = false; this.kill.grab = 0; this.kill.join = 0; this.kill.stab = 0; this.kill.wind = 0;
    this.boss = false; this.bossHold = false; this.airborne = false; this.bossSpeed = 0; this.stunImmune = 0; this.retreatAfterStun = false; this.retreatTimer = 0;
    this.jaw = 0; this.armReach = 0; this.lean = 0; this.time = 0; this.btTimer = 0; this.ventProgress = 0; this.roarCooldown = 0;
    this.cine = null; this.lookAt = null; this.hideBody = false; this.tuck = 1; this.hunch = 0; this.kT = -9; this.sizeTo = 0; this.whole = false; this.perch = null;
    this.ruined = false; this.ruinArms = null; this.groundAt = null;
    V3.set(this.pos, 0, -50, 0); V3.set(this.vel, 0, 0, 0);
    for (const l of this.legs) { l.stepping = false; l.t = 1; }
  },

  setState(s) {
    if (this.state === s) return;
    const prev = this.state;
    this.state = s; this.stateTime = 0;
    if (s === MSTATE.LINE_OF_SIGHT_CHASE && prev !== MSTATE.LINE_OF_SIGHT_CHASE && this.roarCooldown <= 0) { sfx('screech', this.pos); sfx('protoWindUp', this.pos); this.roarCooldown = 6; }
    if (s === MSTATE.EMERGE) { sfx('ventBurst', this.pos); Particles.burst(this.emergeFrom, 24, 'debris'); }
    if (s === MSTATE.JUMPSCARE_EXECUTION) Game.onCaught();
  },

  // Activate in vents for a sector (stalker mode)
  activateStalker(sector) {
    this.reset();
    this.active = true; this.sector = sector;
    this.ventIndex = this.nearestVent(Player.body.pos, true, sector);
    V3.copy(this.pos, Level.vents[this.ventIndex].pos);
    this.inVent = true;
    this.setState(MSTATE.VENT_PATROL);
    this.pickVentTarget();
  },

  // Scripted chase: drop out of a given vent and hunt the player relentlessly
  startScriptedChase(ventId) {
    this.reset();
    this.active = true; this.scripted = true;
    const v = Level.vents[ventId];
    this.sector = v.sector;
    this.ventIndex = ventId;
    V3.copy(this.emergeFrom, v.pos);
    V3.set(this.emergeTo, v.exit[0], 0, v.exit[2]);
    V3.copy(this.pos, v.pos);
    this.yaw = Math.atan2(-(Player.body.pos[0] - v.exit[0]), -(Player.body.pos[2] - v.exit[2]));
    this.inVent = false;
    this.snapLegs();
    this.setState(MSTATE.EMERGE);
  },

  // Scripted chase straight from where he stands (walking in through a door, or after a scene) - no vent drop
  startChaseFrom(pos) {
    const keep = V3.create(pos[0], 0, pos[2]);
    this.reset();
    this.active = true; this.scripted = true; this.inVent = false; this.visible = true;
    V3.copy(this.pos, keep);
    this.sector = Level.sectorAt(keep[0], keep[2]);
    this.yaw = Math.atan2(-(Player.body.pos[0] - keep[0]), -(Player.body.pos[2] - keep[2]));
    V3.copy(this.lastSeen, Player.body.pos); this.lastSeenTime = this.time; this.seesPlayer = true;
    this.snapLegs();
    this.setState(MSTATE.LINE_OF_SIGHT_CHASE);
  },
  // (the Spoolwright no longer appears in the menu backdrop: he is revealed later in the chapter)
  setMenuPose() {
    this.reset();
    this.active = true; this.visible = true; this.inVent = false;
    V3.copy(this.pos, Level.menuMonster.pos);
    this.yaw = Math.atan2(Level.menuCam.pos[0] - this.pos[0], Level.menuCam.pos[2] - this.pos[2]) + Math.PI;
    this.sector = Level.sectorAt(this.pos[0], this.pos[2]);
    this.snapLegs();
    this.state = MSTATE.MENU_POSE;
  },

  nearestVent(p, inSector, sector) {
    let best = 0, bd = Infinity;
    for (let i = 0; i < Level.vents.length; i++) {
      const v = Level.vents[i];
      if (inSector && v.sector !== sector) continue;
      const d = V3.dist2(v.pos, p);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  },
  pickVentTarget() {
    const candidates = Level.vents.length;
    let t = this.ventIndex, guard = 0;
    while ((t === this.ventIndex || Level.vents[t].sector !== this.sector) && guard++ < 20) t = Math.floor(gameRng() * candidates);
    this.ventTarget = t;
    V3.copy(this.ventFrom, Level.vents[this.ventIndex].pos);
    V3.copy(this.ventTo, Level.vents[t].pos);
    this.ventProgress = 0;
  },

  hear(x, y, z, radius) {
    if (!this.active || this.state === MSTATE.MENU_POSE || this.state === MSTATE.DORMANT) return;
    const d = Math.hypot(x - this.pos[0], z - this.pos[2]);
    const mult = this.inVent ? 1.35 : 1.0;
    if (d < radius * mult) {
      V3.set(this.noisePos, x, 0, z);
      this.noiseTime = this.time;
      this.noiseLoud = radius;
    }
  },

  canCatch() {
    if (!this.active || this.inVent || this.catchCooldown > 0 || Game.invulnerable || Player.hidden) return false;
    if (typeof Admin !== 'undefined' && (Admin.god || Admin.freeze)) return false;   // admin: it can't take you
    if (this.state === MSTATE.EMERGE || this.state === MSTATE.STUNNED || this.state === MSTATE.MENU_POSE) return false;
    const d = V3.distXZ(this.pos, Player.body.pos);
    return d < FEEL.monsterCatch + 0.35 + (this.k - 1) * 0.6 && Math.abs(Player.body.pos[1] - this.pos[1]) < 2.0;
  },

  perceive() {
    this.seesPlayer = false;
    if (this.inVent || !this.active || Player.hidden) return;
    const eye = Player.eyePos;
    V3.set(this.head, this.pos[0], this.pos[1] + 2.2, this.pos[2]);
    const d = V3.dist(this.head, eye);
    const range = Player.flashOn ? this.sightRange : this.sightRange * 0.65;
    if (d > range) return;
    const ps = Level.sectorAt(Player.body.pos[0], Player.body.pos[2]);
    const ms = Level.sectorAt(this.pos[0], this.pos[2]);
    if (ps !== ms && !Streaming.visible[ms]) return;
    // view cone 150 deg unless very close
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
    const dx = eye[0] - this.pos[0], dz = eye[2] - this.pos[2], dl = Math.hypot(dx, dz) || 1;
    if (d > 4 && (fx * dx + fz * dz) / dl < Math.cos(75 * DEG)) return;
    // crouching in darkness halves sight range
    if (Player.crouching && !Player.flashOn && d > 6) return;
    if (!Physics.lineOfSight(this.head, eye, LAYER.SIGHT)) return;
    this.seesPlayer = true;
    V3.copy(this.lastSeen, Player.body.pos);
    this.lastSeenTime = this.time;
  },

  // it saw the player climb into a locker: walk to it, rip the door open
  doLockerHunt() {
    const L = Player.hidden;
    if (this.state === MSTATE.EMERGE) return BT.RUNNING;
    this.setState(MSTATE.LINE_OF_SIGHT_CHASE);
    V3.copy(this.pathGoal, L.front);
    this.targetSpeed = FEEL.monsterStalk * 1.2;
    if (V3.distXZ(this.pos, L.front) < 1.3) { L.doorTarget = 1; this.catchCooldown = 0; Game.onCaught(); }
    return BT.RUNNING;
  },
  // ---------- BT actions ----------
  doChase(scripted) {
    if (this.inVent) { this.beginEmerge(Player.body.pos); return BT.RUNNING; }
    if (this.state === MSTATE.EMERGE) return BT.RUNNING;
    this.setState(MSTATE.LINE_OF_SIGHT_CHASE);
    V3.copy(this.pathGoal, scripted ? Player.body.pos : this.lastSeen);
    // rubber-band speed for scripted chases keeps pressure without being unfair
    let sp = FEEL.monsterChase;
    if (this.boss) sp = this.bossSpeed;
    else if (scripted) {
      const d = V3.distXZ(this.pos, Player.body.pos);
      sp = d > 14 ? 8.8 : d > 7 ? 6.9 : d < 3.5 ? Math.min(FEEL.monsterChase, Math.max(5.0, Player.horizontalSpeed() * 0.99)) : 6.2;
    }
    this.targetSpeed = sp;
    return BT.RUNNING;
  },
  doStalk() {
    if (this.inVent) {
      // travel through the duct network toward the vent nearest the noise, then emerge
      const vi = this.nearestVent(this.noisePos, true, this.sector);
      if (this.state !== MSTATE.VENT_PATROL || this.ventTarget !== vi) {
        this.setState(MSTATE.VENT_PATROL);
        if (vi !== this.ventIndex) { this.ventTarget = vi; V3.copy(this.ventFrom, this.pos); V3.copy(this.ventTo, Level.vents[vi].pos); this.ventProgress = 0; }
        else this.beginEmerge(this.noisePos);
      }
      return BT.RUNNING;
    }
    if (this.state === MSTATE.EMERGE) return BT.RUNNING;
    this.setState(MSTATE.STALK_LOCAL);
    V3.copy(this.pathGoal, this.noisePos);
    this.targetSpeed = FEEL.monsterStalk;
    return BT.RUNNING;
  },
  doSearch() {
    if (this.state === MSTATE.EMERGE) return BT.RUNNING;
    this.setState(MSTATE.SEARCH);
    V3.copy(this.pathGoal, this.lastSeen);
    this.targetSpeed = FEEL.monsterStalk * 0.8;
    return BT.RUNNING;
  },
  doReturn() {
    if (this.state === MSTATE.EMERGE) return BT.RUNNING;
    if (this.state !== MSTATE.RETURN_TO_VENT) {
      this.setState(MSTATE.RETURN_TO_VENT);
      this.ventIndex = this.nearestVent(this.pos, true, this.sector);
    }
    const v = Level.vents[this.ventIndex];
    V3.set(this.pathGoal, v.exit[0], 0, v.exit[2]);
    this.targetSpeed = FEEL.monsterPatrol;
    if (V3.distXZ(this.pos, v.exit) < 0.8) {
      this.inVent = true; this.visible = false;
      V3.copy(this.pos, v.pos);
      sfx('ventEnter', v.pos);
      this.setState(MSTATE.VENT_PATROL);
      this.pickVentTarget();
    }
    return BT.RUNNING;
  },
  doPatrol() {
    if (this.state !== MSTATE.VENT_PATROL) { this.setState(MSTATE.VENT_PATROL); this.pickVentTarget(); }
    return BT.RUNNING;
  },

  beginEmerge(towards) {
    if (this.state === MSTATE.EMERGE) return;
    const v = Level.vents[this.ventIndex];
    V3.copy(this.emergeFrom, v.pos);
    V3.set(this.emergeTo, v.exit[0], 0, v.exit[2]);
    this.yaw = Math.atan2(-(towards[0] - v.exit[0]), -(towards[2] - v.exit[2]));
    this.inVent = false;
    V3.copy(this.pos, v.pos);
    this.snapLegs();
    this.setState(MSTATE.EMERGE);
  },

  // Fighting back outside the boss fight: you can only stun it, never finish it.
  //   charged hit (your other hand tethered to a live node): a shock that stuns it for 3.5 s, and a
  //   stalker then slinks back into the vents; plain hit: a 1.3 s stagger, then 4 s before it can be
  //   staggered again; otherwise just a flinch.
  fightBack(h) {
    if (this.state === MSTATE.JUMPSCARE_EXECUTION || this.state === MSTATE.MENU_POSE) return 'none';
    const t = GrabPack.tetheredHand();
    if (t && t !== h) {
      GrabPack.release(t, false);
      this.stunTimer = 3.5; this.flinchAmt = 1; this.jaw = 1; this.stunImmune = 5; this.retreatAfterStun = true;
      this.setState(MSTATE.STUNNED);
      sfx('shock', this.hitPoint); sfx('monsterHurt', this.pos);
      Particles.burst(this.hitPoint, 40, 'spark'); Particles.burst(this.hitPoint, 12, 'ember');
      Lights.pulse(this.hitPoint, 0.45, 0.85, 1.0, 6, 3.5, 0.5);
      const P = Renderer.post; P.flash = 0.3; P.flashTint[0] = 0.4; P.flashTint[1] = 0.85; P.flashTint[2] = 1.0;
      Player.addTrauma(0.3);
      Pip.react('happy', 2);
      GrabPack.showHint('SHOCKED! It is stunned - move! (you can only finish it in the Loom)');
      return 'shock';
    }
    // NEGATION: an EMP through every wire in it - it locks up for 6 s (even through stun immunity), its purple
    // light gone dead; the gauntlet then needs 14 s to build the next pulse
    if (h.side === 1 && HAND_TYPES[Gear.cur].id === 'NEGATION') {
      if (this.negateCool > 0) { GrabPack.showHint('NEGATION: still building the pulse - ' + Math.ceil(this.negateCool) + ' s'); }
      else {
        this.negateCool = 14; this.stunTimer = Math.max(this.stunTimer, 6); this.flinchAmt = 1; this.setState(MSTATE.STUNNED);
        sfx('negationPulse', this.hitPoint); sfx('monsterHurt', this.pos); Player.addTrauma(0.45);
        Particles.burst(this.hitPoint, 40, 'spark');
        Lights.pulse(this.hitPoint, 0.7, 0.3, 1.0, 9, 5, 0.7);
        const P = Renderer.post; P.flash = 0.35; P.flashTint[0] = 0.65; P.flashTint[1] = 0.3; P.flashTint[2] = 1.0;
        GrabPack.showHint('NEGATED! Every wire in it is dead for 6 s');
        return 'negate';
      }
    }
    // ANCHOR: a harpoon spike through it, chained to the floor - it cannot move for 4.5 s (even through stun immunity)
    if (h.side === 1 && HAND_TYPES[Gear.cur].id === 'ANCHOR' && this.anchorCool <= 0) {
      this.anchorT = 4.5; this.anchorCool = 9; this.stunTimer = Math.max(this.stunTimer, 4.5); this.flinchAmt = 1;
      V3.copy(this.anchorAt, this.pos); this.setState(MSTATE.STUNNED);
      sfx('pin', this.pos); sfx('monsterHurt', this.pos); Player.addTrauma(0.35);
      Particles.burst(this.hitPoint, 20, 'spark');
      GrabPack.showHint('ANCHORED! It is chained to the floor for 4.5 s');
      return 'anchor';
    }
    if (this.stunImmune <= 0) {
      // the stun depends on the hand: ROSE 1.3 s, the GEAR hand (left, on the PACK 4.0) 2.2 s and a knock-back
      const type = h.side === 1 ? HAND_TYPES[Gear.cur].id : 'ROSE', st = Gear.stunFor(h.side);
      this.stunTimer = st; this.flinchAmt = 1; this.stunImmune = st + 2.5;
      this.setState(MSTATE.STUNNED);
      sfx('monsterHurt', this.pos);
      if (type === 'THUMPER' || type === 'GEAR') {
        const dx = this.pos[0] - Player.body.pos[0], dz = this.pos[2] - Player.body.pos[2], d = Math.hypot(dx, dz) || 1;
        this.pos[0] += dx / d * 1.6; this.pos[2] += dz / d * 1.6; sfx('thump', this.pos); Player.addTrauma(0.3);
      }
      if (type === 'STITCHER') { sfx('pin', this.pos); Particles.burst(this.hitPoint, 14, 'spark'); }
      GrabPack.showHint(type === 'ROSE' ? 'STAGGERED! A charged hand or a stronger hand stuns it for longer' : type + ': stunned for ' + st.toFixed(1) + ' s');
      return 'stagger';
    }
    this.flinch(h.side);
    return 'flinch';
  },

  flinch(side) {
    if (this.state === MSTATE.JUMPSCARE_EXECUTION || this.state === MSTATE.MENU_POSE) return;
    this.stunTimer = 0.55; this.flinchAmt = 1;
    sfx('monsterHurt', this.pos);
  },

  // Ray vs head/body spheres (MONSTER_HITBOX layer)
  hitTest(o, d, maxLen) {
    if (!this.visible) return false;
    const spheres = _mh.spheres;
    V3.set(spheres[0], this.pos[0], this.pos[1] + 1.5 * this.k, this.pos[2]);
    V3.copy(spheres[1], this.head);
    const radii = _mh.radii;
    for (let i = 0; i < 2; i++) {
      V3.sub(this.tmp, o, spheres[i]);
      const b = V3.dot(this.tmp, d), c = V3.dot(this.tmp, this.tmp) - radii[i] * radii[i] * this.k * this.k;
      const disc = b * b - c;
      if (disc < 0) continue;
      const t = -b - Math.sqrt(disc);
      if (t >= 0 && t <= maxLen) { V3.addScaled(this.hitPoint, o, d, t); return true; }
    }
    return false;
  },

  // ---------- update ----------
  update(dt) {
    this.time += dt;
    this.catchCooldown = Math.max(0, this.catchCooldown - dt);
    this.roarCooldown = Math.max(0, this.roarCooldown - dt);
    this.stunTimer = Math.max(0, this.stunTimer - dt);
    this.anchorCool = Math.max(0, this.anchorCool - dt); this.negateCool = Math.max(0, this.negateCool - dt);
    if (this.anchorT > 0) { this.anchorT -= dt; this.pos[0] = this.anchorAt[0]; this.pos[2] = this.anchorAt[2]; this.stunTimer = Math.max(this.stunTimer, 0.1); }
    this.stunImmune = Math.max(0, this.stunImmune - dt);
    this.retreatTimer = Math.max(0, this.retreatTimer - dt);
    this.flinchAmt = damp(this.flinchAmt, 0, 5, dt);
    this.stateTime += dt;
    if (!this.active) { this.visible = false; return; }
    if (this.creeping) { this.updateCreep(dt); return; }
    // the bells on its hat jingle softly while it moves, and stay silent when it is still
    this.bellT -= dt;
    if (this.visible && this.speed > 1 && this.bellT <= 0) { this.bellT = 0.45; sfx('bells', this.head); }
    if (this.state === MSTATE.MENU_POSE) { this.animateIdle(dt); this.visible = true; return; }
    if (this.state === MSTATE.JUMPSCARE_EXECUTION) { this.visible = true; return; }
    if (this.bossHold) { this.visible = !this.inVent; this.animateIdle(dt); this.animateLegs(dt, this.airborne); return; }

    this.perceive();
    this.btTimer -= dt;
    if (this.btTimer <= 0) { this.btTimer = 0.15; this.tree.tick(this); }

    switch (this.state) {
      case MSTATE.VENT_PATROL: this.updateVent(dt); break;
      case MSTATE.EMERGE: this.updateEmerge(dt); break;
      case MSTATE.STUNNED:
        this.targetSpeed = 0; this.locomote(dt, false);
        if (this.stunTimer <= 0) { const back = this.retreatAfterStun && !this.scripted && !this.boss; this.retreatAfterStun = false; if (back) this.retreatTimer = 9; this.setState(back ? MSTATE.RETURN_TO_VENT : MSTATE.STALK_LOCAL); }
        break;
      default: this.locomote(dt, true); break;
    }
    // chained by the ANCHOR: nothing moves it off the spot (STUNNED still slides it to a stop)
    if (this.anchorT > 0) { this.pos[0] = this.anchorAt[0]; this.pos[2] = this.anchorAt[2]; this.speed = 0; }
    this.visible = !this.inVent;
    this.sector = Level.sectorAt(this.pos[0], this.pos[2]);
    // clicking vocalization rate scales with aggression
    this.clickTimer -= dt;
    if (this.clickTimer <= 0) {
      const aggressive = this.state === MSTATE.LINE_OF_SIGHT_CHASE;
      this.clickTimer = aggressive ? 0.12 + gameRng() * 0.15 : 0.35 + gameRng() * 0.9;
      sfx(this.inVent ? 'ventClick' : 'click', this.pos);
    }
    Lights.threatPos[0] = this.pos[0]; Lights.threatPos[1] = this.pos[1] + 1.5; Lights.threatPos[2] = this.pos[2];
  },

  updateVent(dt) {
    this.inVent = true;
    const dist = Math.max(0.1, V3.dist(this.ventFrom, this.ventTo));
    this.ventProgress = Math.min(1, this.ventProgress + dt * 4.2 / dist);
    V3.lerp(this.pos, this.ventFrom, this.ventTo, this.ventProgress);
    if (this.ventProgress >= 1) {
      this.ventIndex = this.ventTarget;
      if (this.time - this.noiseTime < 6) this.beginEmerge(this.noisePos);
      else this.pickVentTarget();
    }
  },

  updateEmerge(dt) {
    const t = clamp(this.stateTime / 1.1, 0, 1);
    const e = t * t * (3 - 2 * t);
    V3.lerp(this.pos, this.emergeFrom, this.emergeTo, e);
    this.pos[1] = (1 - e) * Math.max(0, this.emergeFrom[1] - 1.6);
    this.lean = 0.6 * (1 - e);
    this.animateLegs(dt, true);
    if (t >= 1) { this.pos[1] = 0; this.snapLegs(); this.setState(this.scripted ? MSTATE.LINE_OF_SIGHT_CHASE : MSTATE.STALK_LOCAL); this.btTimer = 0; }
  },

  // admin GOD MODE: it stays put wherever it is - no chasing, no turning to track you - but it can still be
  // hit, shocked, stunned and beaten (the boss fights play out around it). Scripted scenes still move it.
  godHeld() { return typeof Admin !== 'undefined' && Admin.god && !Game.cutsceneActive() && !(typeof Ambush !== 'undefined' && Ambush.active) && !Cine.holding(); },
  locomote(dt, move) {
    if (this.godHeld()) {
      this.speed = damp(this.speed, 0, 8, dt); this.vel[0] = 0; this.vel[2] = 0; this.pos[1] = 0;
      this.lean = damp(this.lean, 0.05, 4, dt); this.armReach = damp(this.armReach, 0.2, 3, dt);
      this.animateLegs(dt, false); this.animateIdle(dt);
      return;
    }
    // repath on a timer or when the goal drifts
    this.repathTimer -= dt;
    if (move && (this.repathTimer <= 0 || this.pathLen === 0)) {
      this.repathTimer = this.state === MSTATE.LINE_OF_SIGHT_CHASE ? 0.25 : 0.5;
      this.pathLen = NavGrid.findPath(this.pos[0], this.pos[2], this.pathGoal[0], this.pathGoal[2], this.path, 200);
      this.pathIdx = Math.min(1, this.pathLen - 1);
    }
    let tx = this.pathGoal[0], tz = this.pathGoal[2];
    const direct = this.state === MSTATE.LINE_OF_SIGHT_CHASE && V3.distXZ(this.pos, Player.body.pos) < 3.2 && this.seesPlayer;
    if (!direct && this.pathLen > 0) {
      while (this.pathIdx < this.pathLen - 1 && Math.hypot(this.path[this.pathIdx * 2] - this.pos[0], this.path[this.pathIdx * 2 + 1] - this.pos[2]) < 0.7) this.pathIdx++;
      tx = this.path[this.pathIdx * 2]; tz = this.path[this.pathIdx * 2 + 1];
    }
    const dx = tx - this.pos[0], dz = tz - this.pos[2], d = Math.hypot(dx, dz);
    const want = move && d > 0.25 ? this.targetSpeed : 0;
    this.speed = damp(this.speed, want, want > this.speed ? 3.5 : 6, dt);
    if (d > 0.05) {
      const desiredYaw = Math.atan2(-dx, -dz);
      this.yaw += wrapAngle(desiredYaw - this.yaw) * (1 - Math.exp(-7 * dt));
    }
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
    this.vel[0] = fx * this.speed; this.vel[2] = fz * this.speed;
    const nx = this.pos[0] + this.vel[0] * dt, nz = this.pos[2] + this.vel[2] * dt;
    // keep the body out of solid cells (slide per axis)
    const ix = NavGrid.index(nx, this.pos[2]);
    if (ix >= 0 && !NavGrid.isBlocked(ix)) this.pos[0] = nx;
    const iz = NavGrid.index(this.pos[0], nz);
    if (iz >= 0 && !NavGrid.isBlocked(iz)) this.pos[2] = nz;
    this.pos[1] = 0;
    // reached a stalk/search goal: hold and scan
    if (d < 0.6 && this.pathIdx >= this.pathLen - 1 && (this.state === MSTATE.STALK_LOCAL || this.state === MSTATE.SEARCH)) {
      this.noiseTime = Math.min(this.noiseTime, this.time - 4.5);
    }
    this.lean = damp(this.lean, this.state === MSTATE.LINE_OF_SIGHT_CHASE ? 0.32 : 0.05, 4, dt);
    this.armReach = damp(this.armReach, this.state === MSTATE.LINE_OF_SIGHT_CHASE ? 1 : 0.2, 3, dt);
    this.animateLegs(dt, false);
    this.animateIdle(dt);
  },

  animateIdle(dt) {
    this.breathe += dt;
    this.bodyBob = Math.sin(this.breathe * (1.4 + this.speed * 1.6)) * (0.04 + this.speed * 0.02);
    this.headTilt = Math.sin(this.breathe * 0.7) * 0.25 + noise1(this.breathe * 2.3) * 0.15;
    // spasms: every few seconds a joint jerks hard - the head wrenches over, a shoulder hitches, the spine
    // cracks - then settles; more often while it hunts you
    const near = this.visible && V3.distXZ(this.pos, Player.body.pos) < 20;
    this.twitchT = (this.twitchT === undefined ? 2 : this.twitchT) - dt;
    if (this.twitchT <= 0) {
      this.twitchT = (this.state === MSTATE.LINE_OF_SIGHT_CHASE ? 0.7 : 1.4) + gameRng() * 3.2;
      this.twitch = 1; this.twitchAx = gameRng() < 0.5 ? -1 : 1; this.twitchPart = Math.floor(gameRng() * 3);
      if (near) sfx(this.twitchPart === 2 ? 'boneCrack' : 'legJoint', this.head);
    }
    this.twitch = Math.max(0, (this.twitch || 0) - dt * 3.5);
    const tw = this.twitch * this.twitch * this.twitchAx;
    if (this.twitchPart === 0) this.headTilt += tw * 0.7;
    this.shrug = this.twitchPart === 1 ? tw : 0;
    this.spineJerk = this.twitchPart === 2 ? tw : 0;
    // a wet, rattling breath every few seconds when you are close enough to hear it
    this.breathT = (this.breathT || 3) - dt;
    if (this.breathT <= 0) { this.breathT = 3.5 + gameRng() * 3; if (near && this.state !== MSTATE.LINE_OF_SIGHT_CHASE) sfx('breathRattle', this.head); }
    // its machinery: a clockwork tick while it hunts quietly, steam venting from its back, gears grinding,
    // and its jaw clicking when it is close
    const hunting = this.state === MSTATE.STALK_LOCAL || this.state === MSTATE.SEARCH;
    this.tickT = (this.tickT || 0.8) - dt;
    if (this.tickT <= 0) { this.tickT = 0.8; if (near && hunting) sfx('protoTick', this.pos); }
    this.ventT = (this.ventT || 7) - dt;
    if (this.ventT <= 0) { this.ventT = 7 + gameRng() * 6; if (near && !Cine.holding()) { sfx('protoVent', this.head); Particles.burst(this.head, 6, 'steam'); } }
    this.grindT = (this.grindT || 5) - dt;
    if (this.grindT <= 0) { this.grindT = 4 + gameRng() * 5; if (near && Math.abs(this.turnRate || 0) > 0.8) sfx('protoGrind', this.pos); else if (near && gameRng() < 0.35) sfx(gameRng() < 0.5 ? 'protoClicks' : 'protoGrind', this.head); }
    this.updateLook(dt);
    this.jaw = damp(this.jaw, this.state === MSTATE.LINE_OF_SIGHT_CHASE ? 0.7 + 0.3 * noise1(this.breathe * 8) : 0.12 + 0.1 * noise1(this.breathe), 6, dt);
  },

  // ---------- foundry reveal ----------
  startCreep() {
    this.reset();
    this.active = true; this.visible = true; this.inVent = false; this.creeping = true; this.sector = 3;
    V3.set(this.pos, 0.6, 0, -69.2);
    this.yaw = 0;
    this.lookRoll = 0.9; this.headTilt = 0.4; this.lean = 0.25; this.armReach = 0.3;
    this.snapLegs();
    this.creepCool = 1.2;
  },
  updateCreep(dt) {
    const eye = Player.cam.eye;
    this.bodyPoint(this.head, 0, Proto.HY + this.rise(), -0.74);
    V3.sub(this.tmp, this.head, eye);
    const l = V3.len(this.tmp) || 1;
    const seen = V3.dot(this.tmp, Renderer.camFwd) / l > 0.6 && Physics.clearLine(eye, this.head);
    this.unseenT = seen ? 0 : this.unseenT + dt;
    this.creepCool -= dt;
    const b = Player.body.pos, d = V3.distXZ(this.pos, b);
    if (!seen && this.unseenT > 0.3 && this.creepCool <= 0) this.creepJerk(d);
    if (d < 5.6 || (d < 7.5 && this.unseenT > 2.5)) {
      for (const t of Level.triggers) if (t.action === 'startChase') t.fired = true;
      Game.action('startChase');
    }
  },
  // out of sight it jerks closer into a new, twisted pose; the bells jingle as it moves
  creepJerk(d) {
    const b = Player.body.pos;
    const dx = b[0] - this.pos[0], dz = b[2] - this.pos[2], l = Math.hypot(dx, dz) || 1;
    const step = Math.max(0, Math.min(d - 4.4, 2.2 + gameRng() * 1.4));
    this.pos[0] = clamp(this.pos[0] + dx / l * step + (gameRng() - 0.5) * 1.6, -4.4, 4.4);
    this.pos[2] += dz / l * step;
    this.yaw = Math.atan2(-(b[0] - this.pos[0]), -(b[2] - this.pos[2])) + (gameRng() - 0.5) * 0.7;
    this.lookYaw = (gameRng() - 0.5) * 0.8; this.lookPitch = (gameRng() - 0.5) * 0.5;
    this.lookRoll = (gameRng() < 0.5 ? -1 : 1) * (0.5 + gameRng() * 1.0);
    this.headTilt = (gameRng() - 0.5) * 1.2; this.lean = -0.15 + gameRng() * 0.6; this.armReach = gameRng();
    this.bodyBob = (gameRng() - 0.5) * 0.2;
    this.snapLegs();
    this.creepCool = 0.55;
    sfx('bells', this.head); sfx('headSnap', this.head);
  },
  creepToChase() {
    this.creeping = false; this.scripted = true; this.active = true; this.inVent = false; this.sector = 3;
    this.setState(MSTATE.LINE_OF_SIGHT_CHASE);
  },

  // His head is a machine's: it goes round on worm gears, first across, then up or down, then a few degrees over to
  // one side, and each of them in notches with a hard stop, a small kick back at the end, and dead still between.
  // sv: where the gears have got to (yaw, pitch, roll)
  sv: [0, 0, 0], svT: -9, svN: 0, svK: 0, svV: [0, 0, 0],
  servo() {
    const now = Game.time, dt = now - this.svT, S = this.sv, V = this.svV, want = [this.lookYaw, this.lookPitch, clamp(this.lookRoll, -1.2, 1.2) * 0.26]; this.svT = now;
    if (Game.state === STATE.MAIN_MENU || dt < 0 || dt > 0.5) { for (let i = 0; i < 3; i++) { S[i] = V[i] = want[i]; } this.svN = 0; return; }
    if (dt === 0) return;
    this.svN -= dt; this.svK = Math.max(0, this.svK - dt * 14);
    if (this.svN <= 0) {
      const N = [0.13, 0.1, 0.07]; let i = 0; while (i < 3 && Math.abs(want[i] - V[i]) < N[i] * 0.55) i++;
      if (i < 3) {
        const e = want[i] - V[i], far = Math.abs(e) > N[i] * 4 ? 2 : 1; V[i] += Math.sign(e) * Math.min(Math.abs(e), N[i] * far); this.svA = i; this.svK = Math.sign(e); this.svN = 0.075;
        if (this.visible && V3.dist(this.head, Player.cam.eye) < 16) sfx('gearNotch', this.head);
      } else this.svN = 0.05;
    }
    for (let i = 0; i < 3; i++) { const e = V[i] - S[i], st = 5.2 * dt; S[i] += Math.abs(e) < st ? e : Math.sign(e) * st; }
  },
  // the head does not turn smoothly: it holds still, then SNAPS to look straight at you, sometimes cocked
  // sideways; while it is talking it snaps far more often
  updateLook(dt) {
    // (a cutscene can give it something else to stare at: Monster.lookAt, a world point)
    const eye = state === STATE.MAIN_MENU ? Game.menuEye : this.lookAt || Player.cam.eye;
    const dx = eye[0] - this.head[0], dy = eye[1] - this.head[1], dz = eye[2] - this.head[2];
    const ty = clamp(wrapAngle(Math.atan2(-dx, -dz) - this.yaw), -1.5, 1.5);
    const tp = clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.7, 0.7);
    const talking = Dialogue.current && Dialogue.current.speaker === 'SPOOLWRIGHT';
    // each time a new stolen voice takes over the line it is saying, its head wrenches over hard, as if
    // something else had got hold of it (timed off the recording; off the subtitles when there is none)
    if (talking) {
      const L = Dialogue.current;
      if (!L.cuts) { L.cuts = Voices.stolenCuts(L.text); L.cutI = -1; }
      const pr = Voices.clipProgress(), at = pr >= 0 ? pr : Math.min(1, Dialogue.chars / Math.max(1, L.text.length));
      let k = -1; while (k + 1 < L.cuts.length && at >= L.cuts[k + 1]) k++;
      if (k > L.cutI || (L.cutI === -1 && at > 0.005 && !L.took)) {
        L.cutI = Math.max(L.cutI, k); L.took = true;
        this.twitch = 1; this.twitchPart = 0; this.twitchAx = -(this.twitchAx || 1);
        this.snapTimer = 0; this.voiceJerk = 1;
      }
    }
    this.voiceJerk = Math.max(0, (this.voiceJerk || 0) - dt * 4);
    this.snapTimer -= dt;
    if (this.snapTimer <= 0) {
      const big = Math.abs(ty - this.lookYaw) + Math.abs(tp - this.lookPitch) > 0.25 || gameRng() < 0.3;
      this.lookYaw = ty + (gameRng() - 0.5) * 0.08; this.lookPitch = tp;
      this.lookRoll = this.voiceJerk > 0.9 ? this.twitchAx * (0.7 + gameRng() * 0.4)
        : gameRng() < (talking ? 0.35 : 0.2) ? (gameRng() < 0.5 ? -1 : 1) * (0.4 + gameRng() * 0.6) : 0;
      this.snapTimer = talking ? 0.7 + gameRng() * 0.9 : 1.3 + gameRng() * 2.4;
      if (big && this.visible && V3.dist(this.head, eye) < 14 && state !== STATE.MAIN_MENU) sfx('headSnap', this.head);
    }
  },

  // ---------- how big he is ----------
  // He is drawn at the size he was sculpted (about 14 feet to the top of his hood) and then the whole of him is
  // scaled up from his feet: BASE makes him 7.5 m tall (24 and a half feet), BURNT (Ruin) 8.9 m (29 feet).
  // Under a low ceiling he is only as big as he can fold himself into the room. k: his size now (bodyPoint and
  // Cages.local work in it, so a hand he is given still goes where it was put)
  k: 1, kd: 1, kT: -9, kAt: V3.create(), sizeTo: 0,
  BASE: 1.73, BURNT: 2.05, FOLD: 2.95,
  // in front of a staged camera he is drawn smaller, as in any film: at his full size he would fill every picture that
  // has somebody else in it. (sizeTo: a scene says for itself; whole: it wants all of him)
  SHOT: 1.3, SHOT_B: 1.46, shotWas: false, whole: false,
  size() {
    const g = this.groundAt ? this.groundAt(this.pos[0], this.pos[2]) : 0, room = Level.ceilingAt(this.pos[0], this.pos[2]) - (Number.isFinite(g) ? g : 0);
    this.room = room;
    const shot = Cine.on && Cine.w > 0.5 && !this.whole, full = this.ruined ? this.BURNT : this.BASE, want = this.kill.on ? 1.22 : Math.min(this.sizeTo || (shot ? (this.ruined ? this.SHOT_B : this.SHOT) : full), Math.max(0.95, room / this.FOLD)), dt = Game.time - this.kT, cut = shot && !this.shotWas && Cine.w >= 1; this.shotWas = shot;
    if (dt < 0 || dt > 0.6 || cut || V3.distXZ(this.pos, this.kAt) > 2.5) { const was = this.k; this.k = want; if (cut && Math.abs(was - want) > 0.05 && this.legs && this.snapLegs) this.snapLegs(); } else this.k = damp(this.k, want, shot ? 3.2 : 0.9, dt);
    this.kT = Game.time; V3.copy(this.kAt, this.pos);
    return this.k;
  },
  // from the overcharge in the Lower Lab onward he is the burnt one (ruinAs: a test, or a scene, says which)
  burnt() { return this.ruinAs !== undefined ? this.ruinAs : Game.state !== STATE.MAIN_MENU && typeof LowerLab !== 'undefined' && LowerLab.hurt(); },
  // he folds himself down (lean below 0: his front goes down and his long neck comes forward)
  bow(lean, hunch, dt, rate) { this.lean = damp(this.lean, lean, rate || 2.6, dt); this.hunch = damp(this.hunch || 0, hunch, rate || 2.6, dt); },
  // a world point -> where it is while he is being drawn at his sculpted size, and back
  un(p, o) { for (let i = 0; i < 3; i++) o[i] = this.pos[i] + (p[i] - this.pos[i]) / this.kd; return o; },
  up(p) { for (let i = 0; i < 3; i++) p[i] = this.pos[i] + (p[i] - this.pos[i]) * this.kd; return p; },

  // world-space rest position for a leg's foot
  footHome(l, out) {
    if (this.perch) return this.perch(l, out);   // (83_climb.js: he is on a wall)
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
    // (tuck: a scene can have him draw his legs in under him to fit a tight space)
    const tk = (this.tuck || 1) * (1 + this.drop * 0.45) * this.k, lx = l.rest[0] * tk, lz = l.rest[2] * tk;
    out[0] = this.pos[0] + lx * c + lz * s + this.vel[0] * 0.22;
    out[2] = this.pos[2] - lx * s + lz * c + this.vel[2] * 0.22;
    out[1] = this.groundAt ? this.groundAt(out[0], out[2]) : 0;   // (a scene on a stair says how high the floor is)
    return out;
  },
  snapLegs() {
    for (const l of this.legs) { this.footHome(l, l.foot); if (!this.groundAt) l.foot[1] = Math.max(0, this.pos[1]); l.t = 1; l.stepping = false; }
  },
  animateLegs(dt, airborne) {
    const stepDur = clamp(0.32 - this.speed * 0.025, 0.14, 0.32) * (0.6 + 0.4 * this.k);
    const groupStepping = _mh.groupStepping;
    groupStepping[0] = 0; groupStepping[1] = 0;
    for (const l of this.legs) if (l.stepping) groupStepping[l.group] = 1;
    for (const l of this.legs) {
      this.footHome(l, this.tmp);
      if (airborne) { V3.lerp(l.foot, l.foot, this.tmp, 1 - Math.exp(-10 * dt)); l.foot[1] = Math.max(0, this.pos[1] + 0.2); continue; }
      if (l.stepping) {
        l.t = Math.min(1, l.t + dt / stepDur);
        V3.lerp(l.foot, l.from, l.to, l.t);
        if (this.perch) { const u = Math.sin(l.t * Math.PI) * 0.4 * this.k; l.foot[0] += -Math.sin(this.yaw) * -u; l.foot[2] += -Math.cos(this.yaw) * -u; }
        else l.foot[1] = (this.groundAt ? l.foot[1] : 0) + Math.sin(l.t * Math.PI) * (0.25 + this.speed * 0.05) * this.k;
        if (l.t >= 1) { l.stepping = false; l.foot[1] = this.groundAt ? l.to[1] : 0; if (this.visible) { sfx('protoStep', l.foot); if (gameRng() < 0.4) sfx('legJoint', l.foot); if (gameRng() < 0.1) sfx('creak', l.foot); } }
      } else {
        const d = this.perch ? V3.dist(l.foot, this.tmp) : V3.distXZ(l.foot, this.tmp);
        if (d > (0.55 + this.speed * 0.08) * this.k && !groupStepping[1 - l.group]) {
          l.stepping = true; l.t = 0; V3.copy(l.from, l.foot); V3.copy(l.to, this.tmp);
          groupStepping[l.group] = 1;
          // the leg lifts on a hydraulic hiss and a servo whine
          if (this.visible && gameRng() < 0.55) sfx('servoWhine', l.foot);
        }
      }
    }
  },

  // ---------- rendering (pushes primitives to the RenderQueue) ----------
  bodyPoint(out, lx, ly, lz) {
    // local -> world with yaw and lean (pitch forward)
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
    const cp = Math.cos(this.lean), sp = Math.sin(this.lean);
    const y0 = ly - 1.35, z0 = lz;
    const yr = y0 * cp - z0 * sp, zr = y0 * sp + z0 * cp, k = this.k;
    out[0] = this.pos[0] + (lx * c + zr * s) * k;
    out[1] = this.pos[1] + (1.35 + yr + this.bodyBob) * k;
    out[2] = this.pos[2] + (zr * c - lx * s) * k;
    return out;
  },

  // how far the long spine lifts the torso, arms and head above the base: he towers when he stands,
  // and hunches down to your level for the kill
  // (what is bolted to the chassis: it hardly tips when he folds himself up, it sinks down between his legs, so his
  // back bends over it instead of going into it)
  drop: 0,
  low(out, lx, ly, lz) { const L = this.lean, y = this.bodyBob; this.lean = L * 0.32; this.bodyBob = y - this.drop; this.bodyPoint(out, lx, ly, lz); this.lean = L; this.bodyBob = y; return out; },
  rise() {
    if (this.kill.on) { this.drop = damp(this.drop, 0, 5, 1 / 60); return 0.1; }
    // he ducks under low ceilings instead of putting his hood through them
    const g = this.groundAt ? this.groundAt(this.pos[0], this.pos[2]) : 0, room = (Level.ceilingAt(this.pos[0], this.pos[2]) - (Number.isFinite(g) ? g : 0)) / this.kd;
    this.riseNow = damp(this.riseNow === undefined ? 0.5 : this.riseNow, Math.max(clamp(room - 4.35, -0.95, 0.5) - (this.hunch || 0), -1.35), 3, 1 / 60);
    this.drop = clamp(-this.riseNow * 0.62 - 0.1 - Math.min(0, this.lean) * 0.3, -0.2, 0.5);
    return this.riseNow;
  },
  submit(jumpscare) {
    // (hideBody: a cutscene is looking out through its eyes, so only its arm is drawn, by the scene)
    if (!this.visible || this.hideBody) return;
    this.ruined = this.burnt();
    const R = RenderQueue, n0 = R.count, k = this.kd = this.size(), p = this.pos;
    this.k = 1; try { this.draw(jumpscare); } finally { this.k = k; }
    for (let i = n0; i < R.count; i++) { const m = R.items[i].model; for (let j = 0; j < 12; j++) if (j % 4 !== 3) m[j] *= k; for (let j = 0; j < 3; j++) m[12 + j] = p[j] + (m[12 + j] - p[j]) * k; }
    this.up(this.head); this.up(this.chest);
    if (this.ruined) { this.up(Ruin.eyeAt); this.up(Ruin.brainAt); for (const j in Ruin.joints) this.up(Ruin.joints[j]); }
  },
  draw(jumpscare) {
    // (after the overcharge there is not much of him left: 66_ending.js draws that)
    if (this.ruined && Sculpt.ready('rn_chassis')) { Ruin.draw(this); return; }
    const yaw = this.yaw, lean = this.lean, R = RenderQueue;
    // a custom .glb in the "monster" slot replaces the whole procedural body
    const custom = Assets.slot('monster');
    if (custom) {
      M4.compose(this.m, this.pos[0], this.pos[1] + this.bodyBob, this.pos[2], yaw, lean * 0.5 + this.flinchAmt * 0.15, Math.sin(this.headTilt) * 0.05, 1, 1, 1);
      AssetQueue.push(custom, this.m, true);
      V3.set(_mh.local, 0, custom.size[1] * 0.86, -custom.size[2] * 0.3);
      M4.transformPoint(this.head, this.m, _mh.local);
      return;
    }
    const B = this.tmp, H = this.tmp2, X = this.tmp3;
    // ---- chassis, trunk, lamp and coat; then the arms he took, hanging off the front of him (79_proto.js) ----
    let it; Proto.body(this); this.trophyFrom = R.count; Proto.limbs(this); this.trophyTo = R.count;
    // ---- neck: segmented cable bundle up to the mask ----
    this.bodyPoint(B, 0, 2.56 + this.rise(), -0.47);
    const hx = 0;   // the neck holds still; only the mask moves
    this.bodyPoint(this.head, hx, Proto.HY + this.rise() + this.flinchAmt * 0.2, -0.74); Proto.neck(B, this.head, _mh.hoodM);
    {
      // the mask turns up to ~30 degrees inside the hood; anything past that, the hood goes too
      this.servo(); const my = clamp(this.sv[0], -0.55, 0.55), mp = clamp(this.sv[1], -0.35, 0.35);
      // (he looks DOWN at what is below him; the menu's picture keeps the tipped-back pose it was framed with)
      const dn = Game.state === STATE.MAIN_MENU ? -1 : 1;
      const hoodYaw = yaw + (this.sv[0] - my), hoodPitch = -0.15 + lean * 0.5 + dn * (this.sv[1] - mp), rl = this.sv[2];
      this.submitHead(this.head, hoodYaw, hoodPitch, rl * 0.45, Proto.HEAD, hoodYaw + my, hoodPitch + dn * mp, rl);
    }
    // ---- arms: long thin machine arms ending in needle fingers ----
    if (this.kill.on) { this.submitKillArms(); return this.submitLegs(); }
    // a cutscene posing its arms (Monster.cine): r = the claw [hand x, y, z, target x, y, z, join], l = the bony
    // hand [hand x, y, z, target x, y, z, grab], all in its own body frame (see Cages.local)
    if (this.cine) {
      const r = this.cine.r, l = this.cine.l;
      if (r) this.drawKillArm(1, r[0], r[1], r[2], r[3], r[4], r[5], r[6], false);
      if (l) this.drawKillArm(-1, l[0], l[1], l[2], l[3], l[4], l[5], 0, true, l[6]);
      return this.submitLegs();
    }
    for (const side of [-1, 1]) {
      this.bodyPoint(B, side * Proto.SH[0], Proto.SH[1] + this.rise(), Proto.SH[2]);
      const reach = this.armReach, rs = this.rise(), tall = side > 0 ? smoothstep(-0.35, 0.35, rs) * (1 - reach) : 0, brt = Math.sin(this.breathe * 1.3 + side) * 0.03;
      // elbow and wrist in body-local space; on the chapter-6 card his right hand is raised in front of him,
      // holding Posie up by the top of her head
      const hold = this.cardHold && side === 1, cy = 2.25 + this.rise();
      const ex = hold ? 0.8 : side * (0.82 - reach * 0.17 + tall * 0.06), ey = hold ? cy - 0.05 : 2.02 + rs * 0.72 + reach * 0.43 + brt * 2 + (this.shrug || 0) * side * 0.22 + tall * 0.05, ez = hold ? -0.75 : -0.62 - reach * 0.98;
      const hlx = hold ? 0.5 : lerp(side * (0.86 - reach * 0.51), 1.32 + brt, tall), hly = hold ? cy + 0.55 : lerp(1.5 + rs * 0.2 + brt + reach * 0.85, 2.42 + rs + brt * 2, tall), hlz = hold ? -1.2 : lerp(-1.18 - reach * 1.27, -1.12, tall);
      this.bodyPoint(H, ex, ey, ez);
      Proto.sleeve(B, H, side);
      this.bodyPoint(X, hlx, hly, hlz);
      Proto.fore(H, X);
      R.trs('sphere', MAT.copper, H[0], H[1], H[2], 0, 0, 0, 0.075, 0.075, 0.075);
      R.trs('sphereLow', MAT.copper, X[0], X[1], X[2], 0, 0, 0, 0.055, 0.055, 0.055);
      this.needleHand(side, hlx, hly, hlz, ex, ey, ez, hold ? 0.15 : reach, tall);
      if (hold) {
        // Posie dangles from his grip by her head, facing you
        const D = Cast.doll, sp = V3.create(D.pos[0], D.pos[1], D.pos[2]), sy = D.yaw, shy = D.headYaw, shp = D.headPitch;
        this.bodyPoint(D.pos, hlx, hly - 0.42 - 0.7 * 1.0, hlz - 0.1);
        D.yaw = this.yaw; D.headYaw = 0; D.headPitch = 0.1;
        Cast.submitDoll();
        V3.copy(D.pos, sp); D.yaw = sy; D.headYaw = shy; D.headPitch = shp;
      }
    }
    this.submitLegs();
  },

  // the kill: it walks up with its claw raised, its bony left hand grabs you and lifts you to its face, it
  // laughs while slowly winding the claw back (needles pinching into one spike), then stabs
  // he is scorched all over: every part is darkened, soot-blackened and faded toward burnt brown, with only
  // hints of the old rose / teal / gold left; the grimy porcelain mask keeps a little more of its pale colour.
  // Emissive parts (the eye, the gas glow) are untouched.
  scorch(from) {
    if (this.ruined) return;   // (he does his own burning)
    const Q = RenderQueue;
    for (let i = from; i < Q.count; i++) {
      // the stolen arms keep some of their colour: faded, and dark with soot
      const t = Q.items[i].tint, mask = Q.items[i].mat === MAT.porcelain, arm = i >= this.trophyFrom && i < this.trophyTo;
      // (unevenly: some pieces caught it worse than others)
      const uneven = 0.86 + 0.28 * Math.abs(Math.sin((i - from) * 12.9898));
      if (Q.items[i].mesh.charCodeAt(0) === 112 && Q.items[i].mesh.startsWith('pt_')) { t[0] *= 0.88; t[1] *= 0.86; t[2] *= 0.86; continue; }
      if (Q.items[i].mesh === 'sp_bell') { t[0] *= 0.8; t[1] *= 0.72; t[2] *= 0.6; continue; }   // (79_proto.js: made that way)
      if (arm) {
        // (the fur's own colour fades too, not just the tint laid over it: worked out from what you would see)
        const b = this.matBase(Q.items[i].mat), r = t[0] * b[0], g = t[1] * b[1], u = t[2] * b[2], l = 0.35 * r + 0.45 * g + 0.2 * u, k = 0.12, d = 0.98 * uneven;
        t[0] = (r + (l * 1.04 - r) * k) * d / b[0]; t[1] = (g + (l * 0.97 - g) * k) * d / b[1]; t[2] = (u + (l * 0.9 - u) * k) * d / b[2];
        continue;
      }
      const lum = 0.3 * t[0] + 0.5 * t[1] + 0.2 * t[2], mix = mask ? 0.55 : 0.8, dark = mask ? 0.5 : 0.38 * uneven;
      t[0] = (t[0] + (lum * 1.0 - t[0]) * mix) * dark;
      t[1] = (t[1] + (lum * 0.78 - t[1]) * mix) * dark;
      t[2] = (t[2] + (lum * 0.58 - t[2]) * mix) * dark;
    }
  },
  // a material's own colour, as light (linear), from its entry in the material table
  matBase(m) {
    const C = this.baseCache || (this.baseCache = {});
    if (!C[m]) { const n = Object.keys(MAT).find(k => MAT[k] === m), e = MATERIALS.find(q => q.name === n), h = e ? parseInt(e.base.slice(1), 16) : 0x808080; C[m] = [16, 8, 0].map(q => Math.max(0.02, Math.pow(((h >> q) & 255) / 255, 2.2))); }
    return C[m];
  },
  // a long mechanical needle hand: a steel wrist hub, then four long chrome finger rods, each in three
  // segments linked by polished ball joints and ending in a fine needle, plus one longer thumb needle.
  // (hand and elbow given in body-local coordinates)
  needleHand(side, hx, hy, hz, ex, ey, ez, reach, tall) {
    const R = RenderQueue, L = _mh.kl;
    let dx = hx - ex, dy = hy - ey, dz = hz - ez;
    const dl = Math.hypot(dx, dy, dz) || 1; dx /= dl; dy /= dl; dz /= dl;
    // the fingers droop toward the floor unless it is reaching for you
    const droop = 0.75 * (1 - reach) * (1 - 2.1 * (tall || 0));
    let fx = dx, fy = dy - droop, fz = dz; const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
    let lx = -fz, lz = fx; const ll = Math.hypot(lx, lz) || 1; lx /= ll; lz /= ll;
    this.bodyPoint(L.a, hx, hy, hz);
    const chrome = q => { if (q) { q.tint[0] = 3.6; q.tint[1] = 3.5; q.tint[2] = 3.4; } return q; };
    // the back of the hand: a grimy steel plate, pointed toward the wrist, its knuckle bar across the front
    {
      const wf = _mh.wf, wr = _mh.wr, wu = _mh.wu, c = Math.cos(this.yaw), sn = Math.sin(this.yaw);
      // body-local (fx, fy, fz) and (lx, 0, lz) -> world directions
      V3.set(wf, fx * c + fz * sn, fy, -fx * sn + fz * c); V3.set(wr, (lx * c + lz * sn) * -side, 0, (-lx * sn + lz * c) * -side);
      V3.cross(wu, wf, wr); if (wu[1] < 0) { V3.scale(wu, wu, -1); V3.scale(wr, wr, -1); } V3.cross(wr, wu, wf);
      V3.addScaled(_mh.ha, L.a, wf, 0.03);
      const pl = Sculpt.ready('sp_palm') ? R.push('sp_palm', MAT.steel) : null;
      if (pl) { basisMatrix(pl.model, _mh.ha, wr, wu, wf, 1.35, 1.35, 1.35); pl.tint[0] = 1.25; pl.tint[1] = 1.18; pl.tint[2] = 1.12; }
      else { const it = R.trs('box', MAT.steel, L.a[0], L.a[1], L.a[2], this.yaw + Math.atan2(-fx, -fz), Math.asin(clamp(fy, -1, 1)), 0, 0.075, 0.035, 0.07); if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 1.6; } }
      // red wires coming out of the plate's slots and running back up the forearm
      for (let k = -1; k <= 1; k++) {
        V3.addScaled(_mh.hb, _mh.ha, wr, k * 0.03); V3.addScaled(_mh.hb, _mh.hb, wu, 0.03);
        this.bodyPoint(L.c, ex + (hx - ex) * 0.45, ey + (hy - ey) * 0.45 + 0.05 + k * 0.012, ez + (hz - ez) * 0.45);
        const w = R.seg('cylLow', MAT.rubber, _mh.hb, L.c, 0.008); if (w) { w.tint[0] = 4.2; w.tint[1] = 0.55; w.tint[2] = 0.5; }
      }
    }
    const SEG = [0.3, 0.34, 0.4];
    for (let f = 0; f < 5; f++) {
      const thumb = f === 4, off = thumb ? -1.9 * side : (f - 1.5);
      // now and then a needle finger curls in sharply on its own and lets go again, like a spider testing the
      // air; while it talks they ripple, one after another
      const talk = Dialogue.current && Dialogue.current.speaker === 'SPOOLWRIGHT' ? 1 : 0;
      const curl = (Math.max(0, Math.sin(this.breathe * (1.7 + f * 0.53) + f * 2.1 + side * 1.3)) ** 14 * 0.32
        + talk * Math.max(0, Math.sin(this.breathe * 9 - f * 0.9 + side)) ** 6 * 0.14) * (1 - reach * 0.8);
      let px = hx + lx * off * 0.045 + fx * 0.05, py = hy + fy * 0.05 + (thumb ? 0.03 : 0), pz = hz + lz * off * 0.045 + fz * 0.05;
      this.bodyPoint(L.b, px, py, pz);
      chrome(R.trs('sphere', MAT.steel, L.b[0], L.b[1], L.b[2], 0, 0, 0, 0.038, 0.034, 0.038));
      for (let j = 0; j < 3; j++) {
        // each joint fans a touch wider and bends a little further down
        const fan = off * (0.05 + j * 0.03) * (1 - reach * 0.6), bend = j * (0.1 * (1 - reach * 0.7) + curl);
        let sx = fx + lx * fan, sy = fy - bend, sz = fz + lz * fan; const sl = Math.hypot(sx, sy, sz) || 1;
        const len = SEG[j] * (thumb ? 1.25 : 1);
        const nx = px + sx / sl * len, ny = py + sy / sl * len, nz = pz + sz / sl * len;
        this.bodyPoint(L.b, px, py, pz); this.bodyPoint(L.c, nx, ny, nz);
        chrome(R.seg(j === 2 ? 'cone' : 'cyl', MAT.steel, L.b, L.c, j === 2 ? 0.013 : 0.015));
        if (j < 2) chrome(R.trs('sphere', MAT.steel, L.c[0], L.c[1], L.c[2], 0, 0, 0, 0.032, 0.032, 0.032));
        px = nx; py = ny; pz = nz;
      }
    }
  },
  submitKillArms() {
    if (Drill.on) return Drill.arms(this);
    const K = this.kill, L = _mh.kl;
    // where your eyes are in its local space
    const ce = this.un(Player.cam.eye, _mh.ce), cy = ce[1] - this.pos[1] - this.bodyBob, cz = -Math.hypot(ce[0] - this.pos[0], ce[2] - this.pos[2]);
    // right: the claw hand (raised out to the side -> wound back -> thrust into the camera)
    // a short draw-back (no big wind-up), then the flat-fingered stab
    let hx = 0.95 + (0.7 - 0.95) * K.wind, hy = cy + 0.2 + 0.12 * K.wind, hz = cz + 1.3 + 0.15 * K.wind;
    if (K.stab > 0) { hx += (0.03 - hx) * K.stab; hy += (cy + 0.12 - hy) * K.stab; hz += (cz + 0.32 - hz) * K.stab; }
    this.drawKillArm(1, hx, hy, hz, 0, cy, cz, K.join, false);
    // left: the bony grabbing hand that clamps beside your head
    const gx = -0.8 + 0.42 * K.grab, gy = cy - 0.5 + 0.68 * K.grab, gz = cz + 1.0 - 0.52 * K.grab;
    this.drawKillArm(-1, gx, gy, gz, 0, cy, cz, 0, true, K.grab);
  },
  drawKillArm(side, hx, hy, hz, cx, cy, cz, join, bony, grab) {
    const R = RenderQueue, B = this.tmp, H = this.tmp2, X = this.tmp3, L = _mh.kl;
    const sx = this.ruined ? 0.3 : Proto.SH[0], sy = this.ruined ? 2.39 : Proto.SH[1];
    this.bodyPoint(B, side * sx, sy + this.rise(), -0.47);
    this.bodyPoint(X, hx, hy, hz);
    this.bodyPoint(H, (side * sx + hx) * 0.5 + side * 0.3, (sy + this.rise() + hy) * 0.5 - 0.12, (-0.47 + hz) * 0.5 + 0.08);
    if (!this.ruined) Proto.sleeve(B, H, side);
    else { R.trs('sphere', MAT.clothWine, B[0], B[1], B[2], 0, 0, 0, 0.1, 0.1, 0.1); R.seg('cyl', MAT.steel, B, H, 0.045); R.seg('box', MAT.steel, B, H, 0.06); V3.lerp(L.a, B, H, 0.1); V3.lerp(L.b, B, H, 0.9); L.a[1] -= 0.07; L.b[1] -= 0.06; R.seg('cylLow', MAT.copper, L.a, L.b, 0.022); Ruin.wires(H, 3, 0.35, side * 2); }
    R.trs('sphere', MAT.copper, H[0], H[1], H[2], 0, 0, 0, 0.075, 0.075, 0.075);
    Proto.fore(H, X);
    // (the burnt one: his claws, spread, shut round your head, or pressed together to go in)
    if (this.ruined) {
      this.bodyPoint(L.a, cx, cy, cz); V3.sub(L.b, L.a, X); V3.normalize(L.b, L.b); V3.set(L.c, 0, 1, 0);
      Proto.claw(X, L.b, L.c, bony ? 0.22 + 0.5 * (grab || 0) : 0.2 * (1 - join) + 0.02, side, 1.05, 1 - (join || 0)); return;
    }
    // palm plate and knuckles, oriented toward your face
    let dx = cx - hx, dy = cy - hy, dz = cz - hz;
    const dl = Math.hypot(dx, dy, dz) || 1; dx /= dl; dy /= dl; dz /= dl;
    let lx = -dz, lz = dx; const ll = Math.hypot(lx, lz) || 1; lx /= ll; lz /= ll;
    this.bodyPoint(L.b, hx + dx * 0.05, hy + dy * 0.05, hz + dz * 0.05);
    let it = R.trs('sphere', bony ? MAT.porcelain : MAT.steel, L.b[0], L.b[1], L.b[2], this.yaw + Math.atan2(-dx, -dz), 0, 0, 0.085, 0.04, 0.085);
    for (let f = -2; f <= 2; f++) {
      const spread = f * (1 - join);
      // knuckle
      const kx = hx + dx * 0.1 + lx * spread * 0.035, ky = hy + dy * 0.1 + 0.01, kz = hz + dz * 0.1 + lz * spread * 0.035;
      this.bodyPoint(L.a, kx, ky, kz);
      { const kb = R.trs('sphere', MAT.steel, L.a[0], L.a[1], L.a[2], 0, 0, 0, 0.034, 0.03, 0.034); if (kb) { kb.tint[0] = 2.2; kb.tint[1] = 2.2; kb.tint[2] = 2.3; } }
      // mid joint and tip: long needle blades fanned out; grabbing fingers curl in around your head; joined
      // needles all meet at a single spike point
      let mx = kx + dx * 0.16 + lx * spread * 0.05, my = ky + dy * 0.16 + 0.05, mz = kz + dz * 0.16 + lz * spread * 0.05;
      let tx = kx + dx * 0.42 + lx * spread * 0.11, ty = ky + dy * 0.42 + Math.abs(spread) * -0.02, tz = kz + dz * 0.42 + lz * spread * 0.11;
      if (bony) {
        const g = grab || 0;
        // fingers wrap past the side of your head (toward the edge of view), not into the lens
        const side2 = Math.sign(hx - cx) || -1;
        const wx = cx + side2 * (0.22 + f * 0.035), wy = cy + 0.22 - f * 0.05, wz = cz - 0.04;
        tx += (wx - tx) * g * 0.8; ty += (wy - ty) * g * 0.8; tz += (wz - tz) * g * 0.8;
        mx += (kx + (wx - kx) * 0.45 - mx) * g; my += (ky + (wy - ky) * 0.45 + 0.04 - my) * g; mz += (kz + (wz - kz) * 0.45 - mz) * g;
      }
      if (join > 0) {
        // the stab: the fingers press together side by side into a flat blade of parallel needles (they don't
        // wind into one spike) and drive straight in
        const tight = f * 0.022;
        const sx = hx + dx * 0.62 + lx * tight, sy = hy + dy * 0.62, sz = hz + dz * 0.62 + lz * tight;
        tx += (sx - tx) * join; ty += (sy - ty) * join; tz += (sz - tz) * join;
        const qx = hx + dx * 0.3 + lx * tight, qy = hy + dy * 0.3 + 0.01, qz = hz + dz * 0.3 + lz * tight;
        mx += (qx - mx) * join; my += (qy - my) * join; mz += (qz - mz) * join;
      }
      this.bodyPoint(L.b, mx, my, mz);
      this.bodyPoint(L.c, tx, ty, tz);
      R.seg('cylLow', bony ? MAT.porcelain : MAT.steel, L.a, L.b, bony ? 0.016 : 0.013);
      { const mb = R.trs('sphere', MAT.steel, L.b[0], L.b[1], L.b[2], 0, 0, 0, 0.028, 0.028, 0.028); if (mb) { mb.tint[0] = 2.2; mb.tint[1] = 2.2; mb.tint[2] = 2.3; } }
      const nd = R.seg('cone', MAT.steel, L.b, L.c, bony ? 0.014 : 0.012);
      if (nd && !bony) { nd.tint[0] = 2.2; nd.tint[1] = 2.2; nd.tint[2] = 2.3; }
    }
  },

  // ---- legs: plated femur with a copper piston, heavy knee joint, blade foot, red tendon cables ----
  submitLegs() {
    const yaw = this.yaw;
    for (const l of this.legs) {
      this.low(this.hipW, l.hip[0], l.hip[1], l.hip[2]);
      const side = l.hip[0] < 0 ? -1 : 1;
      const foot = this.un(l.foot, _mh.ft);
      this.solveKnee(this.hipW, foot, l.a, l.b, side, this.kneeW);
      const hip = this.hipW, knee = this.kneeW;
      if (this.ruined) { const i = this.legs.indexOf(l), o = Ruin.legs[i] || (Ruin.legs[i] = { h: V3.create(), k: V3.create() }); V3.copy(o.h, hip); V3.copy(o.k, knee); }
      Proto.leg(hip, knee, foot, side, yaw); if (this.ruined) V3.copy(Ruin.legs[this.legs.indexOf(l)].k, knee);
    }
  },

  // the hood, hat and neck stay with the body; only the porcelain mask turns and snaps inside the hood
  // (if it has to look further than the mask can turn, the hood snaps round too)
  submitHead(p, yaw, pitch, roll, scale, maskYaw, maskPitch, maskRoll) {
    const R = RenderQueue, s = scale;
    if (maskYaw === undefined) { maskYaw = yaw; maskPitch = pitch; maskRoll = roll; }
    const customHead = Assets.slot('monsterHead');
    if (customHead) {
      M4.compose(this.m, p[0], p[1], p[2], yaw, pitch, roll, 1, 1, 1);
      AssetQueue.push(customHead, this.m, true);
      return;
    }
    const m = this.m, mh = _mh.hoodM;
    M4.compose(mh, p[0], p[1], p[2], yaw, pitch, roll, s, s, s);
    M4.compose(m, p[0], p[1], p[2], maskYaw, maskPitch, maskRoll, s, s, s);
    let it;
    if (Sculpt.ready('sp_mask')) {
      // sculpted porcelain mask (carved sockets, grin, teeth, cracks) inside a torn canvas hood
      // the grin never moves: it is carved into the porcelain. Grimy, yellowed and stained.
      it = R.push('sp_mask', MAT.porcelain); if (it) { it.model.set(m); it.tint[0] = 1; it.tint[1] = 1; it.tint[2] = 1.02; }
      it = Sculpt.ready('pt_crk') ? R.push('pt_crk', MAT.paleBone, false) : null; if (it) { it.model.set(m); it.tint[0] = 0.66; it.tint[1] = 0.69; it.tint[2] = 0.76; }
    } else {
      R.trs('sphere', MAT.porcelain, p[0], p[1], p[2], yaw, pitch, roll, 0.34 * s, 0.42 * s, 0.31 * s);
    }
    // both sockets are dark; the one on the viewer's left holds one small orange ring of an iris round a dead grey
    // pupil (the same eye he still has at the end: Ruin.drawHead)
    for (const q of [0.144, -0.144]) { this.headLocal(m, q, 0.11, PLATE.z(-0.17), this.tmp3); R.trs('sphere', MAT.rubber, this.tmp3[0], this.tmp3[1], this.tmp3[2], maskYaw, maskPitch, maskRoll, 0.09 * s, 0.12 * s, 0.02 * s, false); }
    this.headLocal(m, 0.137, 0.1, PLATE.z(-0.236), this.eye);
    it = R.trs('sphere', MAT.screen, this.eye[0], this.eye[1], this.eye[2], maskYaw, maskPitch, maskRoll, 0.027 * s, 0.027 * s, 0.013 * s, false);
    if (it) { const fl = 0.92 + 0.08 * Math.sin(Game.time * 31); it.tint[0] = 1; it.tint[1] = 0.42; it.tint[2] = 0.08; it.emis[0] = 1.1 * fl; it.emis[1] = 0.34 * fl; it.emis[2] = 0.05; }
    for (const [z, q, l] of [[-0.244, 0.0155, 0.3], [-0.2535, 0.0065, 0.02]]) {
      this.headLocal(m, 0.137, 0.1, PLATE.z(-0.236) + 0.236 + z, this.tmp3); it = R.trs('sphere', MAT.rubber, this.tmp3[0], this.tmp3[1], this.tmp3[2], maskYaw, maskPitch, maskRoll, q * s, q * s, q * 0.55 * s, false);
      if (it) it.tint[0] = it.tint[1] = it.tint[2] = l;
    }
    // the hood and its hat as one piece: rose / teal / gold patchwork with the battered harlequin top hat sewn on
    if (Sculpt.ready('sp_hood')) { it = R.push('sp_hood', MAT.clothWine); if (it) { it.model.set(mh); it.tint[0] = 0.95; it.tint[1] = 0.92; it.tint[2] = 0.92; } }
    // the three tails of the cap flop and swing (simulated chains), each ending in a brass bell
    this.hatTails(mh, s, yaw);
  },
  // FLOPPY HAT: each tail is a chain of points simulated in world space (verlet): gravity pulls it down, a soft
  // spring pulls it back toward its sewn shape, and it can't pass through his head. Walking, snapping the head
  // round or pouncing makes the tails whip and swing; the bells ride on the ends.
  hatTails(mh, s, yaw) {
    const R = RenderQueue, now = performance.now() / 1000, HT = _mh.hat;
    let dt = HT.last ? Math.min(0.05, now - HT.last) : 0; HT.last = now;
    if (HT.owner !== this) { HT.owner = this; HT.init = false; }
    this.headLocal(mh, 0, 0.03, 0.12, _mh.hc);   // collision centre: the middle of the hood
    const keys = ['up', 'left', 'right'], N = HAT_SEGS;
    for (let t = 0; t < 3; t++) {
      const k = keys[t], ch = HT.tails[t], P = HAT_TIPS[k];
      // the rest shape: the tail centreline resampled into N+1 points from the end of its sewn stub
      for (let i = 0; i <= N; i++) {
        const u = 0.28 / (P.length - 1) + (i / N) * (1 - 0.28 / (P.length - 1)), f = u * (P.length - 1), j = Math.min(P.length - 2, Math.floor(f)), w = f - j;
        const x = P[j][0] + (P[j + 1][0] - P[j][0]) * w, y = P[j][1] + (P[j + 1][1] - P[j][1]) * w, z = P[j][2] + (P[j + 1][2] - P[j][2]) * w;
        this.headLocal(mh, x + HAT_O[0], y + HAT_O[1], z + HAT_O[2], ch.rest[i]);
      }
      if (!HT.init || V3.dist(ch.p[0], ch.rest[0]) > 2) for (let i = 0; i <= N; i++) { V3.copy(ch.p[i], ch.rest[i]); V3.copy(ch.q[i], ch.rest[i]); }
      if (dt > 0) {
        const spring = 1 - Math.exp(-dt * 13), g = 9.8 * 0.35 * dt * dt;
        V3.copy(ch.p[0], ch.rest[0]); V3.copy(ch.q[0], ch.rest[0]);
        for (let i = 1; i <= N; i++) {
          const p = ch.p[i], q = ch.q[i], r = ch.rest[i], k2 = spring * (1.15 - i / N * 0.75);
          const vx = (p[0] - q[0]) * 0.94, vy = (p[1] - q[1]) * 0.94, vz = (p[2] - q[2]) * 0.94;
          V3.copy(q, p);
          p[0] += vx + (r[0] - p[0]) * k2; p[1] += vy - g + (r[1] - p[1]) * k2; p[2] += vz + (r[2] - p[2]) * k2;
        }
        // keep each link its rest length, and keep the tail out of his head
        for (let it = 0; it < 3; it++) for (let i = 1; i <= N; i++) {
          const a = ch.p[i - 1], b = ch.p[i], L = V3.dist(ch.rest[i - 1], ch.rest[i]);
          const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], d = Math.hypot(dx, dy, dz) || 1e-4, c = (d - L) / d;
          if (i === 1) { b[0] -= dx * c; b[1] -= dy * c; b[2] -= dz * c; }
          else { a[0] += dx * c * 0.5; a[1] += dy * c * 0.5; a[2] += dz * c * 0.5; b[0] -= dx * c * 0.5; b[1] -= dy * c * 0.5; b[2] -= dz * c * 0.5; }
          const hc = _mh.hc, ex = b[0] - hc[0], ey = b[1] - hc[1], ez = b[2] - hc[2], ed = Math.hypot(ex, ey, ez), rr = 0.5 * s;
          if (ed < rr && ed > 1e-4) { b[0] = hc[0] + ex / ed * rr; b[1] = hc[1] + ey / ed * rr; b[2] = hc[2] + ez / ed * rr; }
        }
      }
      Proto.tail(t, ch.p, s, yaw);
      const e = ch.p[N], d = ch.p[N - 1], ux = e[0] - d[0], uy = e[1] - d[1], uz = e[2] - d[2], ul = Math.hypot(ux, uy, uz) || 1;
      V3.set(_mh.ha, e[0] + ux / ul * 0.07 * s, e[1] + uy / ul * 0.07 * s, e[2] + uz / ul * 0.07 * s);
      const st = R.seg('cylLow', MAT.copper, e, _mh.ha, 0.016 * s); if (st) { st.tint[0] = 1.7; st.tint[1] = 1.35; st.tint[2] = 0.6; }
      if (Sculpt.ready('sp_bell')) {
        // the bell hangs from the stem and swings with how fast the tip is moving
        const sw = clamp((e[0] - ch.q[N][0]) * 18, -0.8, 0.8), sp = clamp((e[2] - ch.q[N][2]) * 18, -0.8, 0.8);
        const bl = R.trs('sp_bell', MAT.copper, _mh.ha[0] + ux / ul * 0.05 * s, _mh.ha[1] + uy / ul * 0.05 * s - 0.03 * s, _mh.ha[2] + uz / ul * 0.05 * s, yaw, sp, -sw, s * 1.45, s * 1.45, s * 1.45);
        if (bl) { bl.tint[0] = 1.7; bl.tint[1] = 1.35; bl.tint[2] = 0.6; }
      }
    }
    HT.init = true;
  },
  headLocal(m, x, y, z, out) { V3.set(_mh.local, x, y, z); return M4.transformPoint(out, m, _mh.local); },

  solveKnee(hip, foot, a, b, side, out) {
    V3.sub(this.tmp3, foot, hip);
    let d = V3.len(this.tmp3);
    d = clamp(d, 0.2, a + b - 0.01);
    V3.normalize(this.tmp3, this.tmp3);
    const a1 = (a * a + d * d - b * b) / (2 * d);
    const h = Math.sqrt(Math.max(0, a * a - a1 * a1));
    // pole: up and outward from the body
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
    _mh.pole[0] = side * c * 0.6; _mh.pole[1] = 1; _mh.pole[2] = -side * s * 0.6;
    const pd = V3.dot(_mh.pole, this.tmp3);
    V3.addScaled(_mh.pole, _mh.pole, this.tmp3, -pd);
    V3.normalize(_mh.pole, _mh.pole);
    out[0] = hip[0] + this.tmp3[0] * a1 + _mh.pole[0] * h;
    out[1] = hip[1] + this.tmp3[1] * a1 + _mh.pole[1] * h;
    out[2] = hip[2] + this.tmp3[2] * a1 + _mh.pole[2] * h;
    return out;
  }
};
const HAT_SEGS = 7;
const _mh = {
  hoodM: M4.create(),
  hat: { last: 0, init: false, owner: null, tails: [0, 1, 2].map(() => ({ p: [...Array(HAT_SEGS + 1)].map(() => V3.create()), q: [...Array(HAT_SEGS + 1)].map(() => V3.create()), rest: [...Array(HAT_SEGS + 1)].map(() => V3.create()) })) },
  hc: V3.create(), ha: V3.create(), hb: V3.create(), wf: V3.create(), wr: V3.create(), wu: V3.create(),
  dir: V3.create(), sr: V3.create(), sf: V3.create(), sc: V3.create(),
  kl: { a: V3.create(), b: V3.create(), c: V3.create() }, ce: V3.create(), ft: V3.create(),
  boxUp: (() => { const m = M4.create(); m[13] = 0.5; return m; })(),
  groupStepping: new Uint8Array(2), spheres: [V3.create(), V3.create()], radii: new Float32Array([1.0, 0.6]), local: V3.create(), pole: V3.create(),
  centerY: (() => { const m = M4.create(); m[13] = -0.5; return m; })(),
  hoodOffset: (() => { const m = M4.create(); m[13] = -0.15; return m; })()
};
