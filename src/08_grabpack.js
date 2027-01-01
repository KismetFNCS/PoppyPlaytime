// =====================================================================================
// LIFELINE: two launchable gauntlets (LEFT = TEAL, RIGHT = ROSE) with inertial flight,
// Verlet power cables, peg wrapping (2D sweep test in XZ) and circuit closure.
// =====================================================================================

const HAND = { DOCKED: 0, FLYING: 1, LATCHED: 2, RETRACTING: 3 };
const HAND_NAMES = ['TEAL', 'ROSE'];
const MAX_WRAPS = 16;

function makeHand(side) {
  const N = FEEL.cableNodes;
  return {
    side, state: HAND.DOCKED, pos: V3.create(), vel: V3.create(), prev: V3.create(), dir: V3.create(0, 0, -1),
    travelled: 0, latchTime: 0, latchKind: '', latchRef: null, latchNormal: V3.create(0, 0, 1), cooldown: 0,
    tethered: false, wraps: new Int32Array(MAX_WRAPS), wrapSign: new Int8Array(MAX_WRAPS), wrapCount: 0,
    cableLen: 0, recoil: 0, grip: 0, wrenchIdle: 0, prevPitch: 0, prevDist: 0,
    // Verlet cable
    nodes: new Float32Array(N * 3), old: new Float32Array(N * 3), pinned: new Int8Array(N), pinX: new Float32Array(N * 3),
    cableActive: false, energized: 0
  };
}

const GrabPack = {
  hands: [makeHand(0), makeHand(1)],
  muzzle: [V3.create(), V3.create()],
  hit: makeHit(),
  aimPoint: V3.create(),
  prevPlayerXZ: new Float32Array(2),
  pathPts: new Float32Array((MAX_WRAPS + 2) * 3),
  pathCum: new Float32Array(MAX_WRAPS + 2),
  tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(),
  hintTimer: 0, hint: '',

  reset() {
    for (const h of this.hands) this.dock(h);
    for (const p of Level.pegs) if (!p.locked) p.linked = false;
  },

  dock(h) {
    if (h.latchKind === 'lever' && h.latchRef) h.latchRef.grab = null;
    h.state = HAND.DOCKED; h.tethered = false; h.wrapCount = 0; h.cableActive = false; h.energized = 0;
    h.latchRef = null; h.latchKind = ''; h.travelled = 0; h.cooldown = 0; h.recoil = 0;
    V3.set(h.vel, 0, 0, 0);
    V3.copy(h.pos, this.muzzle[h.side]);
  },

  tetheredHand() {
    for (const h of this.hands) if (h.tethered) return h;
    return null;
  },

  // Muzzle positions follow the camera (view-model space -> world)
  updateMuzzles(cam) {
    for (let s = 0; s < 2; s++) {
      // the launchers sit out wide and low, pushed out in front of you, so both GrabPack arms show in view
      // (VM_HAND: across, up, forward - the first layout's spots)
      const x = VM_HAND[s].x, y = VM_HAND[s].y;
      const m = this.muzzle[s];
      V3.copy(m, cam.eye);
      // crawling: both hands drop toward the floor and pull back, reaching forward in turn with each shuffle
      const cr = Player.crawl || 0, reach = cr * Math.sin(Player.bobPhase + s * Math.PI) * Math.min(1, Player.bobAmp * 20);
      V3.addScaled(m, m, Renderer.camRight, x * (1 + 0.12 * cr));
      V3.addScaled(m, m, Renderer.camUp, y - 0.2 * cr + Math.max(0, reach) * 0.04);
      V3.addScaled(m, m, Renderer.camFwd, VM_HAND[s].z - 0.12 * cr + reach * 0.06);
      // squeezing through a crack: both hands drop down out of the view, and come back up once you are out
      const sq = Squeeze.lowerK || 0;
      if (sq > 0) { V3.addScaled(m, m, Renderer.camUp, -0.42 * sq); V3.addScaled(m, m, Renderer.camFwd, -0.12 * sq); }
      // the walk and jump bob of the GrabPack itself (Player.updateCamera)
      V3.addScaled(m, m, Renderer.camRight, Player.vmBobX || 0); V3.addScaled(m, m, Renderer.camUp, Player.vmBobY || 0);
    }
  },

  fire(side, cam) {
    const h = this.hands[side];
    // torn off in the collapse: nothing on the rails to fire
    if (Gear.handsLost) { if (!this.lostT || Game.time - this.lostT > 1.2) { this.lostT = Game.time; sfx('deny'); this.showHint(LostPack.gone ? 'YOUR GRABPACK IS GONE - it was taken off you in the collapse' : 'GRABPACK: SEVERED - no hands on the rails'); } return false; }
    if (h.cooldown > 0 || (side === 1 && Gear.swapT > 0) || (side === 0 && LeftHand.swapT > 0) || Squeeze.active) return false;
    if (h.state === HAND.LATCHED && h.tethered) { this.release(h, true); return true; }
    if (h.state !== HAND.DOCKED) return false;
    this.updateMuzzles(cam);
    // the FLARE hand never leaves your wrist: it fires a burning pellet down the barrel instead
    if (side === 1 && HAND_TYPES[Gear.cur].id === 'FLARE') {
      // empty, or still recharging: just a dry click
      if (!Gear.flareReady()) { sfx('click', this.muzzle[1]); h.cooldown = 0.3; return false; }
      const fwd0 = Renderer.camFwd;
      if (Physics.raycast(cam.eye, fwd0, 60, LAYER.HAND, this.hit)) V3.copy(this.aimPoint, this.hit.point); else V3.addScaled(this.aimPoint, cam.eye, fwd0, 60);
      Gear.fireFlare(this.muzzle[1], this.aimPoint); Gear.flareSpent();
      h.cooldown = Math.max(FEEL.handCooldown, HAND_TYPES[Gear.cur].cool); h.recoil = 1;
      return true;
    }
    // aim: ray from the eye through the crosshair, then fly from the muzzle toward the hit point
    const fwd = Renderer.camFwd;
    if (Physics.raycast(cam.eye, fwd, FEEL.handReach, LAYER.HAND, this.hit)) V3.copy(this.aimPoint, this.hit.point);
    else V3.addScaled(this.aimPoint, cam.eye, fwd, FEEL.handReach);
    V3.copy(h.pos, this.muzzle[side]);
    V3.sub(h.dir, this.aimPoint, h.pos);
    V3.normalize(h.dir, h.dir);
    V3.scale(h.vel, h.dir, FEEL.handSpeed);
    // add a share of the player's momentum (inertial launch)
    h.vel[0] += Player.body.vel[0] * 0.5; h.vel[2] += Player.body.vel[2] * 0.5;
    h.state = HAND.FLYING; h.travelled = 0; h.cooldown = side === 1 ? Math.max(FEEL.handCooldown, HAND_TYPES[Gear.cur].cool) : FEEL.handCooldown; h.recoil = 1; h.spin = 0;
    if (side === 0) LeftHand.onFire();
    this.seedCable(h);
    h.cableActive = true;
    sfx('handFire', h.pos);
    Particles.burst(h.pos, 4, 'steam');   // the pneumatic puff at launch
    EventBus.emit(EV.HAND_FIRE, h.pos[0], h.pos[1], h.pos[2], 9, side);
    EventBus.emit(EV.NOISE, h.pos[0], h.pos[1], h.pos[2], 9, 0);
    Player.addRecoil(side);
    return true;
  },

  release(h, playSound) {
    if (h.tethered) {
      for (const p of Level.pegs) if (!p.locked) p.linked = false;
    }
    if (h.latchKind === 'lever' && h.latchRef) h.latchRef.grab = null;
    h.tethered = false; h.wrapCount = 0; h.energized = 0;
    h.state = HAND.RETRACTING; h.latchRef = null; h.latchKind = ''; h.retractT = 0;
    if (playSound) sfx('retract', h.pos);
  },

  seedCable(h) {
    const N = FEEL.cableNodes, m = this.muzzle[h.side];
    for (let i = 0; i < N; i++) {
      h.nodes[i * 3] = m[0]; h.nodes[i * 3 + 1] = m[1]; h.nodes[i * 3 + 2] = m[2];
      h.old[i * 3] = m[0]; h.old[i * 3 + 1] = m[1]; h.old[i * 3 + 2] = m[2];
    }
  },

  update(dt, cam) {
    this.updateMuzzles(cam);
    for (const h of this.hands) {
      if (h.cooldown > 0) h.cooldown -= dt;
      h.recoil = Math.max(0, h.recoil - dt * 4);
      switch (h.state) {
        case HAND.DOCKED: V3.copy(h.pos, this.muzzle[h.side]); h.grip = damp(h.grip, 0, 10, dt); break;
        case HAND.FLYING: this.fly(h, dt); break;
        case HAND.LATCHED: this.latched(h, dt); break;
        case HAND.RETRACTING: this.retract(h, dt); break;
      }
    }
    this.updateWraps();
    for (const h of this.hands) {
      if (h.cableActive) this.simulateCable(h, dt);
      h.energized = damp(h.energized, h.tethered || h.latchKind === 'staff' ? 1 : 0, 6, dt);
    }
    // the pressure (and its meter) only lives while a pressure hand (the right PRESSURE hand, or the BLUE hand's
    // upgrade on the left) is clamped onto something
    const pressed = this.hands.some(q => q.state === HAND.LATCHED && q.latchKind === 'press');
    if ((Gear.pressureHeld || Gear.pressure > 0) && !pressed) { Gear.pressureHeld = false; Gear.pressure = 0; }
    if (this.hintTimer > 0) this.hintTimer -= dt;
  },

  fly(h, dt) {
    V3.copy(h.prev, h.pos);
    h.vel[1] -= FEEL.handGravity * dt;
    V3.addScaled(h.pos, h.pos, h.vel, dt);
    const stepLen = V3.dist(h.prev, h.pos);
    h.travelled += stepLen;
    V3.normalize(h.dir, h.vel);
    // swept collision along this step
    V3.sub(this.tmp, h.pos, h.prev);
    const len = V3.len(this.tmp);
    if (len > 1e-5) {
      V3.scale(this.tmp, this.tmp, 1 / len);
      // monster hitbox (sphere) first
      if (Monster.visible && Monster.hitTest(h.prev, this.tmp, len + 0.1)) {
        V3.copy(h.pos, Monster.hitPoint);
        if (h.side === 1 && Gear.handIs('FLARE')) Flares.at(h.pos);
        if (Boss.active && Boss.tryShock(h)) { h.state = HAND.RETRACTING; return; }
        if (h.side === 1 && Gear.cur === 4) Gear.elementBurst(h.pos);
        if (!Boss.active) Monster.fightBack(h); else { Monster.flinch(h.side); if (h.side === 1 && Gear.cur > 0) Monster.stunTimer = Math.max(Monster.stunTimer, HAND_TYPES[Gear.cur].stun * 0.35); }
        if (h.side === 1 && Gear.cur === 3) Gear.lanternBurst(h.pos);
        sfx('handHitFlesh', h.pos);
        Particles.burst(h.pos, 10, 'spark');
        h.state = HAND.RETRACTING; h.retractT = 0;
        return;
      }
      if (Physics.raycast(h.prev, this.tmp, len + 0.05, LAYER.HAND, this.hit)) {
        V3.copy(h.pos, this.hit.point);
        V3.copy(h.latchNormal, this.hit.normal);
        this.onImpact(h, this.hit.collider);
        return;
      }
    }
    if (h.travelled > FEEL.handReach) { h.state = HAND.RETRACTING; sfx('retract', h.pos); }
  },

  onImpact(h, col) {
    const kind = col.kind || 'world';
    // the fingers arrive open and snap shut around whatever they hit (see latched)
    h.state = HAND.LATCHED; h.latchTime = 0; h.latchKind = kind; h.latchRef = col.ref || null; h.grip = 0;
    sfx('clamp', h.pos);
    if (h.side === 1 && Gear.cur === 3) Gear.lanternBurst(h.pos);
    // clamping onto metal throws a spray of electric sparks and a quick blue-white flash
    if (col.surface === SURFACE.METAL || kind !== 'world') {
      Particles.burst(h.pos, 18, 'spark');
      Lights.pulse(h.pos, 0.55, 0.8, 1.0, 2.6, 2.2, 0.18, 0);
    }
    EventBus.emit(EV.HAND_HIT, h.pos[0], h.pos[1], h.pos[2], 10, h.side);
    EventBus.emit(EV.NOISE, h.pos[0], h.pos[1], h.pos[2], 10, 0);
    Particles.burst(h.pos, 12, 'spark');
    if (kind === 'source' && h.latchRef && (h.latchRef.burnt || h.latchRef.dead)) {
      h.latchKind = 'world';
      sfx('deny', h.pos);
      Particles.burst(h.pos, 8, 'spark');
      this.showHint(h.latchRef.burnt ? 'NODE BURNT OUT - find another live node' : 'NODE DEAD - no current in it right now');
      return;
    }
    // a MAGNET (HandWork): either hand locks on, and stays on while the winch hauls you up to it
    if (kind === 'work') { if (HandWork.handHit(h, h.latchRef)) { h.latchKind = 'haul'; return; } h.latchKind = 'world'; h.state = HAND.RETRACTING; h.retractT = 0; return; }
    // a CONDUIT beacon (its face says which: FIRE, ELECTRIC or ICE); only the CONDUIT can draw from it
    if (kind === 'element') {
      if (h.side === 1 && Gear.cur === 4 && h.latchRef) Gear.absorb(h.latchRef.el, h.pos);
      else { sfx('thump', h.pos); this.showHint('ONLY THE CONDUIT HAND CAN DRAW FROM THIS'); }
      h.latchKind = 'world'; h.state = HAND.RETRACTING; h.retractT = 0;
      return;
    }
    // a FIRE or ICE CONDUIT hand lets its whole charge go wherever it lands (except on a scanner: that reads the
    // hand and shows ERROR, and the charge stays in it)
    const scanner = kind === 'receptacle' && h.latchRef && (h.latchRef.charge || !h.latchRef.requiresPower);
    if (h.side === 1 && Gear.cur === 4 && kind !== 'source' && !scanner && Gear.elementBurst(h.pos)) { h.latchKind = 'world'; h.state = HAND.RETRACTING; h.retractT = 0; return; }
    // glass, vent covers and cracked boards; the heavy green-marked crates
    const brk = Level.breakableFor(col), crate = brk ? null : Level.pushableFor(col);
    const pressureHit = Gear.pressOn(h.side);
    // a plug of rose gel in a doorway: soft, it swallows the hit; frozen by the CONDUIT's ICE it is brittle,
    // and the PRESSURE hand can clamp on and blast it apart (below) before it thaws
    if (brk && brk.kind === 'gel' && !(brk.frozenT > 0 && pressureHit)) {
      ElementKit.gelHit(brk, h.pos);
      h.latchKind = 'world'; h.state = HAND.RETRACTING; h.retractT = 0;
      return;
    }
    // a rope-tied door or a roller shutter on an element closet
    if (kind === 'ekit') { ElementKit.handHit(h, h.latchRef); h.latchKind = 'world'; h.state = HAND.RETRACTING; h.retractT = 0; return; }
    if (brk || crate) {
      if (crate && h.side === 1 && HAND_TYPES[Gear.cur].id === 'ROSE') HandWork.pullCrate(crate, h.dir);
      else if (pressureHit) {
        // the BLUE hand's pressure upgrade (left, on the PACK 4.0): it clamps flat onto the green mark and stays. Only now does
        // holding fire build the pressure (the meter over the reticle comes up); letting go blasts it (pressLatched)
        h.latchKind = 'press'; h.latchRef = brk || crate; h.pressCrate = !brk; h.grip = 0;
        Gear.pressureHeld = false; Gear.pressure = 0;
        sfx('thump', h.pos); Particles.burst(h.pos, 5, 'steam');
        return;
      } else {
        sfx('thump', h.pos);
        this.showHint(crate ? 'TOO HEAVY - shove it with the PRESSURE hand, or drag it with the red hand' : brk.kind === 'glass' ? 'IT JUST BOUNCES OFF - the PRESSURE hand could crack it' : 'IT WON\'T BUDGE - the PRESSURE hand could burst it');
      }
      h.latchKind = 'world'; h.state = HAND.RETRACTING; h.retractT = 0;
      return;
    }
    // the FLARE hand: every impact bursts into a burning flare
    if (Flares.handImpact(h)) return;
    // CONDUIT: touching a live node stores its charge in the hand instead of running a cable
    if (kind === 'source' && h.side === 1 && Gear.cur === 4) {
      Gear.absorb('SHOCK', h.pos);
      h.state = HAND.RETRACTING; h.retractT = 0;
      return;
    }
    // the RED hand never goes on a power node: it is the circuit closer. Fired into a node it shorts out
    if (kind === 'source' && h.side === 1) {
      h.latchKind = 'world'; h.state = HAND.RETRACTING; h.retractT = 0;
      sfx('overload', h.pos); sfx('deny', h.pos); Particles.burst(h.pos, 30, 'spark'); Player.addTrauma(0.3);
      const P = Renderer.post; P.flash = 0.6; P.flashTint[0] = 1; P.flashTint[1] = 0.12; P.flashTint[2] = 0.1;
      this.showHint('SHORT CIRCUIT! Only the BLUE hand takes a power node - the RED hand closes the circuit at the receptacle');
      EventBus.emit(EV.DENY, h.pos[0], h.pos[1], h.pos[2], 0, 0);
      EventBus.emit(EV.NOISE, h.pos[0], h.pos[1], h.pos[2], 14, 0);
      return;
    }
    if (kind === 'source') {
      const other = this.hands[1 - h.side];
      if (other.tethered) this.release(other, false);
      h.tethered = true; h.wrapCount = 0;
      this.prevPlayerXZ[0] = Player.body.pos[0]; this.prevPlayerXZ[1] = Player.body.pos[2];
      sfx('tether', h.pos);
      this.showHint('TETHER LIVE - route the blue cable around the amber relays, then fire your RED hand into the receptacle');
    } else if (kind === 'staff') {
      // clamped onto Mister Thimble's needle staff: hold to ground the overload through the pack
      this.showHint('HOLD to ground the surge through your pack');
    } else if (kind === 'receptacle') {
      this.tryReceptacle(h, h.latchRef);
    } else if (kind === 'lever') {
      // clamp onto the handle: hold the fire button and drag the view down (or back away) to wrench it
      const lv = h.latchRef;
      if (!lv.pulled && !lv.grab) {
        lv.grab = h; h.wrenchIdle = 0; h.prevPitch = Player.pitch; h.prevDist = V3.dist(Player.eyePos, lv.pos);
        Level.leverKnob(lv, h.pos);
        this.showHint('HOLD to keep your grip - drag your view DOWN to wrench the lever');
      } else { h.latchKind = 'world'; sfx('handHit', h.pos, col.surface); }
    } else {
      sfx('handHit', h.pos, col.surface);
    }
  },

  tryReceptacle(h, r) {
    if (r.powered) { sfx('handHit', h.pos, SURFACE.METAL); return; }
    // an empty fuse box: nothing works until you have found the fuse
    if (r.needKey && !Gear.hasKey(r.needKey)) {
      r.denyFlash = 1; sfx('deny', r.pos);
      if (Gear.fuseHunt !== r.needKey) { Gear.fuseHunt = r.needKey; Gear.fuseHuntT = 0; }
      this.showHint('FUSE BOX EMPTY - find the fuse on this floor: listen for its buzz, follow the arrow on Starby\'s screen');
      EventBus.emit(EV.DENY, r.pos[0], r.pos[1], r.pos[2], 0, 0);
      return;
    }
    // a green power terminal (ElementKit's stores): it wants the floor's power cell in its slot
    if (r.cellKey) {
      if (!Gear.hasKey(r.cellKey)) {
        r.denyFlash = 1; sfx('deny', r.pos);
        if (Gear.fuseHunt !== r.cellKey) { Gear.fuseHunt = r.cellKey; Gear.fuseHuntT = 0; }
        this.showHint('POWER TERMINAL - THE SLOT IS EMPTY. Find the POWER CELL on this floor: follow the arrow on Starby\'s screen');
        EventBus.emit(EV.DENY, r.pos[0], r.pos[1], r.pos[2], 0, 0);
        return;
      }
      r.powered = true; r.cellT = 0; sfx('lockerOpen', r.pos);
      this.showHint('THE POWER CELL SLIDES INTO THE TERMINAL');
      return;
    }
    // the ELECTRIC SCANNER (the hazard plate with the cyan pads) reads one thing: the CONDUIT hand holding
    // ELECTRIC. Anything else fired into it - a blue or red hand, PRESSURE, the CONDUIT empty or holding FIRE or
    // ICE - it reads and then shows ERROR
    if (r.charge) {
      if (r.scanT >= 0) return;                                  // already reading, or the ERROR is still up
      const conduit = h.side === 1 && Gear.cur === handIdx('CONDUIT') && !Gear.handsLost;
      const ok = conduit && Gear.charge > 0 && Gear.element === 'SHOCK';
      r.scanT = 0; r.scanOk = ok; r.scanPending = true;
      sfx('scanSweep', r.pos);
      if (ok) { Gear.charge = 0; sfx('cableArc', r.pos); Particles.burst(r.pos, 20, 'spark'); return; }
      EventBus.emit(EV.DENY, r.pos[0], r.pos[1], r.pos[2], 0, 0);
      const el = Gear.element === 'FIRE' ? 'FIRE' : Gear.element === 'ICE' ? 'ICE' : '';
      this.showHint('ELECTRIC SCANNER - ERROR. ' + (!conduit ? 'It only reads the CONDUIT hand in ELECTRIC mode'
        : Gear.charge > 0 && el ? 'Your CONDUIT hand is holding ' + el + ' - it only takes ELECTRIC'
        : 'Your CONDUIT hand is empty - charge it at an ELECTRIC beacon (the green bolt) first'));
      return;
    }
    // a scanner that isn't live yet (the transfer console before the bay has power): it reads, and refuses
    if (r.gate && !r.gate()) {
      if (r.scanT < 0) { r.scanT = 0; r.scanOk = false; r.scanPending = true; sfx('scanSweep', r.pos); }
      if (r.gateHint) r.gateHint();
      return;
    }
    if (!r.requiresPower) {
      // HAND SCANNERS read a palm print, and only their own: the blue scanner your blue hand (left), the red
      // scanner your plain red hand (right). Every other hand - the GEAR on the left, PRESSURE or CONDUIT or any
      // other on the right - has no print it knows: it reads, then ERROR
      const red = r.scanCol === 'red';
      if (r.powered || r.scanT >= 0) return;                    // already accepted, or mid-scan
      const ok = red ? h.side === 1 && Gear.cur === handIdx('ROSE') && !Gear.handsLost : h.side === 0 && !LeftHand.needBlue();
      r.scanT = 0; r.scanOk = ok; r.scanPending = true;
      sfx('scanSweep', r.pos);
      if (!ok) {
        const swapR = Settings.keyName(Settings.bindOf('swapR')), swapL = Settings.keyName(Settings.bindOf('swapL'));
        let why;
        if (red && h.side === 0) why = 'RED SCANNER - ERROR. That is your blue hand: it only reads your RED hand (right)';
        else if (!red && h.side === 1) why = 'BLUE SCANNER - ERROR. That is your right hand: it only reads your BLUE hand (left)';
        else if (red) why = 'RED SCANNER - ERROR. The ' + (HAND_TYPES[Gear.cur].name || HAND_TYPES[Gear.cur].id) + ' hand has no print it knows. [' + swapR + '] SWAP BACK TO YOUR RED HAND';
        else why = 'BLUE SCANNER - ERROR. The GEAR hand has no palm plate, no print to read. [' + swapL + '] SWAP TO YOUR BLUE HAND';
        this.showHint(why);
        EventBus.emit(EV.DENY, r.pos[0], r.pos[1], r.pos[2], 0, 0);
      }
      return;
    }
    const t = this.tetheredHand();
    if (!t || t === h) {
      r.denyFlash = 1;
      sfx('deny', r.pos);
      this.showHint('NO CURRENT - latch a hand onto a power node first');
      EventBus.emit(EV.DENY, r.pos[0], r.pos[1], r.pos[2], 0, 0);
      return;
    }
    let linked = 0;
    for (let i = 0; i < r.requires.length; i++) if (this.isWrapped(t, r.requires[i])) linked++;
    if (linked < r.requires.length) {
      r.denyFlash = 1;
      sfx('deny', r.pos);
      this.showHint('CIRCUIT OPEN - relays linked ' + linked + ' / ' + r.requires.length);
      EventBus.emit(EV.DENY, r.pos[0], r.pos[1], r.pos[2], linked, r.requires.length);
      return;
    }
    // some circuits need more than the old pack can push (r.gate says no: a shower of sparks and the hand is thrown off)
    if (r.gate && !r.gate()) {
      r.denyFlash = 1; sfx('deny', r.pos); sfx('shock', r.pos); Particles.burst(r.pos, 30, 'spark');
      this.showHint(r.gateMsg || 'THE CIRCUIT WILL NOT HOLD');
      EventBus.emit(EV.DENY, r.pos[0], r.pos[1], r.pos[2], 0, 0);
      this.release(t, true);
      return;
    }
    r.powered = true;
    for (let i = 0; i < r.requires.length; i++) Level.pegs[r.requires[i]].locked = true;
    // the circuit closes with a sharp snap; both hands let go and the line goes back to black
    sfx('snap', r.pos); sfx('cableArc', r.pos);
    sfx('power', r.pos);
    Particles.burst(r.pos, 40, 'spark');
    EventBus.emit(EV.POWER_ON, r.pos[0], r.pos[1], r.pos[2], 0, 0);
    Game.action(r.action);
    this.release(t, false);
    this.showHint('CIRCUIT CLOSED');
  },

  isWrapped(h, pegId) {
    for (let i = 0; i < h.wrapCount; i++) if (h.wraps[i] === pegId) return true;
    return false;
  },

  // is this hand's fire input still held down?
  held(side) {
    const K = Input.keys, P = Input.pad.buttons;
    return side === 0 ? !!(Input.mouse[0] || K.KeyQ || P[6] || P[4]) : !!(Input.mouse[1] || K.KeyR || P[7] || P[5]);
  },

  wrench(h, dt) {
    const lv = h.latchRef;
    // the vault cores: the Prototype guards them - drag one with him close and not stunned, and he tears your
    // hand off it (stun him first: a light burst, a flare, ice, pressure, or Lovey)
    if (lv && lv.style === 'core' && Monster.active && Monster.visible && !Monster.inVent && Monster.stunTimer <= 0 && V3.distXZ(Monster.pos, lv.pos) < 6.5) {
      this.release(h, true); sfx('screech', Monster.pos); sfx('handHitFlesh', lv.pos); Player.addTrauma(0.35);
      Particles.burst(lv.pos, 14, 'spark');
      this.showHint('HE TORE YOUR HAND OFF THE CORE - stun him first, then pull');
      return;
    }
    const dPitch = h.prevPitch - Player.pitch, dist = V3.dist(Player.eyePos, lv.pos), dDist = dist - h.prevDist;
    h.prevPitch = Player.pitch; h.prevDist = dist;
    const before = lv.wrench;
    if (this.held(h.side)) {
      h.wrenchIdle = 0;
      lv.wrench = Math.min(1, lv.wrench + Math.max(0, dPitch) * 1.2 + Math.max(0, dDist) * 0.6 + dt * 0.55);
      Player.chaseShake = Math.max(Player.chaseShake, 0.12);
    } else {
      h.wrenchIdle += dt;
      lv.wrench = Math.max(0, lv.wrench - dt * 0.8);
      if (h.wrenchIdle > 0.9) { this.release(h, true); this.showHint('GRIP LOST - hold the button while you pull'); return; }
    }
    // a paired lever (a spring-loaded brake) stops a third of the way down unless its twin is being pulled too
    if (lv.pair) { const mate = lv.mate; if (mate && !mate.pulled && !mate.grab && lv.wrench > 0.34) { lv.wrench = 0.34; if (lv.capHint) lv.capHint(); else this.showHint('SPRING-LOADED - clamp BOTH levers, one with each hand, and pull them down together'); } }
    // a lever with no power behind it (the control room's backup grid before its fuse) gives a little and stops
    if (lv.stuck && lv.stuck() && lv.wrench > 0.18) { lv.wrench = 0.18; if (lv.capHint) lv.capHint(); }
    if (Math.floor(before * 4) !== Math.floor(lv.wrench * 4)) sfx('wrap', lv.pos);
    lv.angle = LEVER_UP + (LEVER_DOWN - LEVER_UP) * lv.wrench;
    Level.leverKnob(lv, h.pos);
    if (lv.wrench >= 1) {
      lv.pulled = true; lv.grab = null; lv.angle = LEVER_DOWN;
      Game.action(lv.action);
      sfx('lever', lv.pos);
      Particles.burst(lv.pos, 18, 'steam');
      EventBus.emit(EV.LEVER, lv.pos[0], lv.pos[1], lv.pos[2], 0, 0);
      Player.addTrauma(0.15);
      h.latchKind = 'world'; h.latchRef = null; h.latchTime = 0.3;
      this.showHint('LEVER THROWN');
    }
  },

  // small electrical arcs travelling along a cable stretched close to its limit
  arcCable(h, dt) {
    if (!h.tethered || h.cableLen < FEEL.cableMax * 0.82 || gameRng() > dt * 16) return;
    const N = FEEL.cableNodes, i = 1 + ((gameRng() * (N - 2)) | 0);
    V3.set(this.tmp3, h.nodes[i * 3], h.nodes[i * 3 + 1], h.nodes[i * 3 + 2]);
    Particles.burst(this.tmp3, 3, 'spark');
    if (gameRng() < 0.25) sfx('wrap', this.tmp3);
  },

  latched(h, dt) {
    h.latchTime += dt;
    this.arcCable(h, dt);
    const flat = h.latchKind === 'receptacle' || h.latchKind === 'source' || h.latchKind === 'press' || h.latchKind === 'haul';
    h.grip = damp(h.grip, flat ? 0 : 1, 24, dt);   // palm lies flat on scanners, nodes and the PRESSURE hand's marks
    // on a scanner or a power node the hand slides all the way onto the plate (their grab boxes stand well proud
    // of what you see): the hand, and the cable's end with it, sit on the plate face instead of hanging in the air
    if (this.platePoint(h, this.tmp3)) { const k = 1 - Math.exp(-dt * 30); V3.lerp(h.pos, h.pos, this.tmp3, k); }
    if (h.latchKind === 'haul') { if (!HandWork.hold(h)) this.release(h, true); return; }
    if (h.latchKind === 'press') { this.pressLatched(h, dt); return; }
    if (h.latchKind === 'lever' && h.latchRef) { this.wrench(h, dt); return; }
    if (h.latchKind === 'staff') {
      const held = this.held(h.side);
      h.energized = 1;
      if (held && gameRng() < dt * 14) Particles.burst(h.pos, 2, 'spark');
      if (Cast.groundPlush(dt, held)) { h.latchKind = 'world'; h.latchTime = 0.3; }
      return;
    }
    if (h.tethered) {
      if (h.cableLen > FEEL.cableMax) {
        this.release(h, false);
        sfx('snap', h.pos);
        Particles.burst(h.pos, 16, 'spark');
        EventBus.emit(EV.CABLE_SNAP, h.pos[0], h.pos[1], h.pos[2], 0, 0);
        this.showHint('CABLE OVERSTRETCHED - tether released');
      }
      return;
    }
    // a plain clamp holds on for a moment before letting go
    if (h.latchTime > 0.6) { h.state = HAND.RETRACTING; h.retractT = 0; sfx('retract', h.pos); }
  },

  // where a hand latched on a scanner or a power node sits: flat on the plate face, over its middle
  platePoint(h, out) {
    if (h.state !== HAND.LATCHED || (h.latchKind !== 'receptacle' && h.latchKind !== 'source')) return null;
    const P = h.latchRef;
    if (!P || !P.pos || !P.n) return null;
    // (on the player's arc box: its glass core at the front of the model, at its full depth)
    const arc = h.latchKind === 'source' && typeof Models !== 'undefined' ? Models.depth('reactor_arc') : 0;
    const dd = h.latchKind === 'source' ? (arc ? NODE_BACK + arc : 0.34) : 0.09;
    return V3.set(out, P.pos[0] + P.n[0] * dd, P.pos[1] - 0.02, P.pos[2] + P.n[2] * dd);
  },

  // the BLUE hand's pressure upgrade clamped onto a green-marked target (glass, a vent cover, a cracked board, a heavy crate).
  // Hold fire: the pressure builds from empty - green, yellow, then a little red - the hand holding still while steam
  // jets out of both its sides. Let go: the blast goes into it at that strength. Nobody holding the trigger: it lets go after a moment.
  pressLatched(h, dt) {
    const T = h.latchRef;
    const ok = T && !T.broken && !Gear.handsLost && Gear.pressOn(h.side) && V3.dist(Player.body.pos, h.pos) < FEEL.handReach + 1.5 && !(h.pressCrate && T.t < 1);
    if (!ok) { Gear.pressureHeld = false; Gear.pressure = 0; this.release(h, true); return; }
    if (this.held(h.side)) {
      if (!Gear.pressureHeld) { Gear.pressureHeld = true; Gear.pressure = 0; Gear.hissT = 0; sfx('steamBurst', h.pos); }
      Gear.pressure = Math.min(1, Gear.pressure + dt / Upgrades.press);
      Gear.pressureSteam(h, dt);
      return;
    }
    if (Gear.pressureHeld) { const shot = Gear.pressure; Gear.pressureHeld = false; Gear.pressure = 0; this.pressBlast(h, shot); return; }
    if (h.latchTime > 1.6) { this.release(h, true); this.showHint('HOLD FIRE while the hand is on the green mark - the pressure builds - then let go to blast'); }
    else if (this.hintTimer <= 0.5) this.showHint('HOLD FIRE to build the pressure, then let go');
  },
  // let go of the trigger: the blast. Glass cracks (a little at green, more at yellow, shatters in the red), vent
  // covers and cracked boards burst once the needle is past green, a crate is shoved away from you - or, if you
  // are pulling back (holding BACK) as you let go, the clamped hand yanks it toward you instead
  pressBlast(h, shot) {
    const T = h.latchRef;
    if (h.pressCrate) {
      const pull = !!(Input.keys.KeyS || Input.keys.ArrowDown || Input.pad.ly + Input.stick.y > 0.5);
      V3.copy(this.tmp2, h.dir); if (pull) V3.scale(this.tmp2, this.tmp2, -1);
      let cap;
      if (pull) {
        // never onto your own feet: stop it short of where you stand
        const ax = Math.abs(this.tmp2[0]) > Math.abs(this.tmp2[2]);
        cap = Math.abs(ax ? Player.body.pos[0] - T.x : Player.body.pos[2] - T.z) - (ax ? T.hx : T.hz) - 0.75;
      }
      Level.pushCrate(T, this.tmp2, shot, cap);
    } else Level.hitBreakable(T, shot, h.pos);
    if (shot >= 0.45) Gear.bellowsBlast(h.pos, shot, h.pressCrate ? null : T);
    else Particles.burst(h.pos, 6, 'steam');
    Player.addTrauma(0.08 + shot * 0.2);
    this.release(h, true);
    h.recoil = 0.6 + shot * 0.4;
  },

  retract(h, dt) {
    const m = this.muzzle[h.side];
    V3.sub(this.tmp, m, h.pos);
    const d = V3.len(this.tmp);
    // the winch spins up: slow off the mark, then fast
    h.retractT = (h.retractT || 0) + dt;
    const step = FEEL.handRetract * dt * (0.35 + Math.min(1, h.retractT * 2.8) * 0.9);
    h.grip = damp(h.grip, 0, 8, dt);
    if (d <= step + 0.05) { this.dock(h); h.recoil = 0.7; sfx('dock', m); return; }
    V3.addScaled(h.pos, h.pos, this.tmp, step / d);
    V3.scale(h.dir, this.tmp, -1 / d);
  },

  showHint(text) { this.hint = text; this.hintTimer = 3.2; },

  // ---------- peg wrapping (XZ plane) ----------
  updateWraps() {
    const h = this.tetheredHand();
    const px = Player.body.pos[0], pz = Player.body.pos[2];
    if (!h) { this.prevPlayerXZ[0] = px; this.prevPlayerXZ[1] = pz; return; }
    const ppx = this.prevPlayerXZ[0], ppz = this.prevPlayerXZ[1];
    // unwrap while the bend at the last wrap has flipped
    while (h.wrapCount > 0) {
      const w = Level.pegs[h.wraps[h.wrapCount - 1]];
      const bx = h.wrapCount > 1 ? Level.pegs[h.wraps[h.wrapCount - 2]].x : h.pos[0];
      const bz = h.wrapCount > 1 ? Level.pegs[h.wraps[h.wrapCount - 2]].z : h.pos[2];
      const s = Math.sign((w.x - bx) * (pz - w.z) - (w.z - bz) * (px - w.x));
      if (s !== 0 && s !== h.wrapSign[h.wrapCount - 1]) {
        h.wrapCount--;
        if (!w.locked && w.relay && !this.isWrapped(h, w.id)) w.linked = false;
      } else break;
    }
    // wrap: a peg swept by the segment (anchor -> player) between last and current positions
    for (let guard = 0; guard < 4 && h.wrapCount < MAX_WRAPS; guard++) {
      const ax = h.wrapCount > 0 ? Level.pegs[h.wraps[h.wrapCount - 1]].x : h.pos[0];
      const az = h.wrapCount > 0 ? Level.pegs[h.wraps[h.wrapCount - 1]].z : h.pos[2];
      const lastId = h.wrapCount > 0 ? h.wraps[h.wrapCount - 1] : -1;
      let best = -1, bestD = Infinity;
      for (let i = 0; i < Level.pegs.length; i++) {
        const p = Level.pegs[i];
        if (p.id === lastId) continue;
        const dA = Math.hypot(p.x - ax, p.z - az);
        if (dA < 0.35) continue;
        if (!pointInTri(p.x, p.z, ax, az, ppx, ppz, px, pz)) continue;
        if (dA < bestD) { bestD = dA; best = i; }
      }
      if (best < 0) break;
      const p = Level.pegs[best];
      const s = Math.sign((p.x - ax) * (pz - p.z) - (p.z - az) * (px - p.x));
      if (s === 0) break;
      h.wraps[h.wrapCount] = p.id; h.wrapSign[h.wrapCount] = s; h.wrapCount++;
      if (p.relay && !p.linked) { p.linked = true; sfx('relay', p.pos); EventBus.emit(EV.RELAY_LINK, p.x, 1, p.z, p.id, 0); }
      else sfx('wrap', p.pos);
    }
    this.prevPlayerXZ[0] = px; this.prevPlayerXZ[1] = pz;
  },

  // Build the anchor polyline hand -> wraps -> muzzle into pathPts; returns point count, sets cableLen.
  buildPath(h) {
    const P = this.pathPts;
    let n = 0;
    P[0] = h.pos[0]; P[1] = h.pos[1]; P[2] = h.pos[2]; n = 1;
    const m = this.muzzle[h.side];
    for (let i = 0; i < h.wrapCount; i++) {
      const peg = Level.pegs[h.wraps[i]];
      // offset the contact point outward from the bend
      const bx = P[(n - 1) * 3], bz = P[(n - 1) * 3 + 2];
      const nx = i + 1 < h.wrapCount ? Level.pegs[h.wraps[i + 1]].x : m[0];
      const nz = i + 1 < h.wrapCount ? Level.pegs[h.wraps[i + 1]].z : m[2];
      let ux = bx - peg.x, uz = bz - peg.z, ul = Math.hypot(ux, uz) || 1;
      let vx = nx - peg.x, vz = nz - peg.z, vl = Math.hypot(vx, vz) || 1;
      let ox = -(ux / ul + vx / vl), oz = -(uz / ul + vz / vl), ol = Math.hypot(ox, oz) || 1;
      P[n * 3] = peg.x + ox / ol * (peg.radius + 0.03);
      P[n * 3 + 1] = Math.min(1.05, peg.height - 0.1);
      P[n * 3 + 2] = peg.z + oz / ol * (peg.radius + 0.03);
      n++;
    }
    P[n * 3] = m[0]; P[n * 3 + 1] = m[1]; P[n * 3 + 2] = m[2]; n++;
    let L = 0;
    this.pathCum[0] = 0;
    for (let i = 1; i < n; i++) {
      L += Math.hypot(P[i * 3] - P[i * 3 - 3], P[i * 3 + 1] - P[i * 3 - 2], P[i * 3 + 2] - P[i * 3 - 1]);
      this.pathCum[i] = L;
    }
    h.cableLen = L;
    return n;
  },

  simulateCable(h, dt) {
    const N = FEEL.cableNodes, X = h.nodes, O = h.old;
    const np = this.buildPath(h);
    const total = Math.max(this.pathCum[np - 1], 0.05);
    // pins: node 0 = hand, last = muzzle, wraps at proportional indices
    h.pinned.fill(0);
    for (let k = 0; k < np; k++) {
      const idx = k === np - 1 ? N - 1 : Math.round(this.pathCum[k] / total * (N - 1));
      h.pinned[idx] = 1;
      h.pinX[idx * 3] = this.pathPts[k * 3]; h.pinX[idx * 3 + 1] = this.pathPts[k * 3 + 1]; h.pinX[idx * 3 + 2] = this.pathPts[k * 3 + 2];
    }
    // nearly taut: the cable runs almost straight from the arm to the hand, with only a slight hang
    const sag = h.tethered ? 1.0015 : FEEL.cableSag;
    // rest length per segment follows the pinned partition so wrapped spans stay taut
    const g = 9.81 * dt * dt;
    for (let i = 0; i < N; i++) {
      if (h.pinned[i]) continue;
      const ix = i * 3;
      const vx = (X[ix] - O[ix]) * 0.985, vy = (X[ix + 1] - O[ix + 1]) * 0.985, vz = (X[ix + 2] - O[ix + 2]) * 0.985;
      O[ix] = X[ix]; O[ix + 1] = X[ix + 1]; O[ix + 2] = X[ix + 2];
      X[ix] += vx; X[ix + 1] += vy - g; X[ix + 2] += vz;
    }
    for (let it = 0; it < FEEL.cableIters; it++) {
      for (let i = 0; i < N; i++) if (h.pinned[i]) { X[i * 3] = h.pinX[i * 3]; X[i * 3 + 1] = h.pinX[i * 3 + 1]; X[i * 3 + 2] = h.pinX[i * 3 + 2]; }
      // segment constraints between consecutive pins use the span's own rest length
      let spanStart = 0;
      for (let i = 1; i < N; i++) {
        if (!h.pinned[i] && i !== N - 1) continue;
        const a = spanStart, b = i;
        const span = Math.hypot(X[b * 3] - X[a * 3], X[b * 3 + 1] - X[a * 3 + 1], X[b * 3 + 2] - X[a * 3 + 2]);
        const rest = Math.max(span * sag, 0.001) / (b - a);
        for (let k = a; k < b; k++) {
          const i0 = k * 3, i1 = (k + 1) * 3;
          const dx = X[i1] - X[i0], dy = X[i1 + 1] - X[i0 + 1], dz = X[i1 + 2] - X[i0 + 2];
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
          const diff = (d - rest) / d;
          const p0 = h.pinned[k] ? 0 : (h.pinned[k + 1] ? 1 : 0.5), p1 = h.pinned[k + 1] ? 0 : (h.pinned[k] ? 1 : 0.5);
          X[i0] += dx * diff * p0; X[i0 + 1] += dy * diff * p0; X[i0 + 2] += dz * diff * p0;
          X[i1] -= dx * diff * p1; X[i1 + 1] -= dy * diff * p1; X[i1 + 2] -= dz * diff * p1;
        }
        spanStart = i;
      }
    }
    // floor + static geometry collision (push out along the shallowest axis)
    for (let i = 0; i < N; i++) {
      if (h.pinned[i]) continue;
      const ix = i * 3;
      if (X[ix + 1] < 0.03) X[ix + 1] = 0.03;
      const n = Physics.queryBox(X[ix] - 0.02, X[ix + 1] - 0.02, X[ix + 2] - 0.02, X[ix] + 0.02, X[ix + 1] + 0.02, X[ix + 2] + 0.02, LAYER.WORLD_STATIC);
      if (n > 0) {
        const c = Physics.colliders[Physics.scratch[0]];
        let best = Infinity, ax = 0, val = 0;
        // (out of a tall thing - a wall, a pillar - only sideways; never popped up over its top into a spike)
        const tall = c.max[1] - c.min[1] > 1.2;
        for (let k = 0; k < 6; k++) {
          const axis = k >> 1;
          if (tall && axis === 1) continue;
          const v = (k & 1 ? c.max[axis] + 0.03 : c.min[axis] - 0.03) - X[ix + axis];
          if (Math.abs(v) < best) { best = Math.abs(v); ax = axis; val = v; }
        }
        X[ix + ax] += val;
      }
    }
  }
};

function pointInTri(px, pz, ax, az, bx, bz, cx, cz) {
  const d1 = (px - bx) * (az - bz) - (ax - bx) * (pz - bz);
  const d2 = (px - cx) * (bz - cz) - (bx - cx) * (pz - cz);
  const d3 = (px - ax) * (cz - az) - (cx - ax) * (pz - az);
  const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos) && Math.abs(d1) + Math.abs(d2) + Math.abs(d3) > 1e-9;
}

// ---------- cable tube mesh stream (2 cables, ring of 6 per node) ----------
const CableMesh = {
  ring: 8, vertexData: null, indexData: null, vertexCount: 0, indexCount: 0,
  ranges: [{ offset: 0, count: 0, emis: new Float32Array(3) }, { offset: 0, count: 0, emis: new Float32Array(3) }],
  t: V3.create(), n: V3.create(), b: V3.create(), helper: V3.create(0, 1, 0),
  init() {
    const N = FEEL.cableNodes, R = this.ring;
    this.vertexData = new Float32Array(2 * N * R * VERT_FLOATS);
    const idx = [];
    for (let c = 0; c < 2; c++) {
      const base = c * N * R;
      for (let i = 0; i < N - 1; i++) for (let k = 0; k < R; k++) {
        const a = base + i * R + k, b = base + i * R + (k + 1) % R, a2 = a + R, b2 = b + R;
        idx.push(a, b, a2, b, b2, a2);
      }
    }
    this.indexData = new Uint16Array(idx);
    this.perCable = (N - 1) * R * 6;
  },
  build() {
    const N = FEEL.cableNodes, R = this.ring, V = this.vertexData;
    this.vertexCount = 2 * N * R;
    this.indexCount = 0;
    for (let c = 0; c < 2; c++) {
      const h = GrabPack.hands[c], rg = this.ranges[c];
      rg.offset = c * this.perCable;
      rg.count = h.cableActive ? this.perCable : 0;
      // a live cable glows, but stays a cable; looped round a relay (a circuit being closed) the whole line goes
      // neon blue and pulses (0.8 Hz)
      const loop = h.tethered && h.wrapCount > 0 ? 1 : 0;
      h.loopGlow = loop ? damp(h.loopGlow || 0, 1, 6.7, 1 / 60) : 0;   // (cut off: black at once)
      // the other hand's cord, shot out while this one is on a live node, runs blue too until it links (when the
      // circuit closes both let go and the line goes back to black)
      const o = GrabPack.hands[1 - c], carry = !h.tethered && o.tethered && h.cableActive ? 1 : 0;
      h.carryGlow = carry ? damp(h.carryGlow || 0, 1, 9, 1 / 60) : 0;
      const e = Math.max(h.energized, h.carryGlow) * (1 + Math.max(h.loopGlow, h.carryGlow * 0.6) * (1.4 + 0.8 * Math.sin((typeof Game !== 'undefined' ? Game.time : 0) * Math.PI * 1.6)));
      rg.emis[0] = 0.31 * e * 1.7; rg.emis[1] = 0.77 * e * 1.7; rg.emis[2] = 1.0 * e * 1.7;   // (unlit: plain black)
      if (!h.cableActive) continue;
      this.indexCount += rg.count;
      const radius = 0.017;
      // the cable is drawn STRAIGHT along its path (hand -> any pegs it is wrapped round -> the arm's own port),
      // with only a slight hang in each run, not from the floppy rope simulation: it shoots out dead straight
      // and never zig-zags or loops back on itself
      const np = GrabPack.buildPath(h), PP = GrabPack.pathPts;
      const P0 = typeof Game !== 'undefined' && Game.armPortSet && Game.armPortSet[c] ? Game.armPort[c] : null;
      // and at the other end it plugs into the port on the back of the hand, wherever the hand is drawn
      const H0 = typeof Game !== 'undefined' && Game.handPortSet && Game.handPortSet[c] ? Game.handPort[c] : null;
      const Q = this.q || (this.q = new Float32Array(64)), QC = this.qc || (this.qc = new Float32Array(22));
      for (let k = 0; k < np * 3; k++) Q[k] = PP[k];
      if (P0) { Q[(np - 1) * 3] = P0[0]; Q[(np - 1) * 3 + 1] = P0[1]; Q[(np - 1) * 3 + 2] = P0[2]; }
      if (H0) { Q[0] = H0[0]; Q[1] = H0[1]; Q[2] = H0[2]; }
      QC[0] = 0;
      for (let k = 1; k < np; k++) QC[k] = QC[k - 1] + Math.hypot(Q[k * 3] - Q[k * 3 - 3], Q[k * 3 + 1] - Q[k * 3 - 2], Q[k * 3 + 2] - Q[k * 3 - 1]);
      const total = Math.max(QC[np - 1], 0.01), X = this.line || (this.line = new Float32Array(N * 3));
      const hang = h.state === HAND.FLYING ? 0 : h.tethered ? 0.006 : 0.012;
      let k = 0;
      for (let i = 0; i < N; i++) {
        const d = i / (N - 1) * total;
        while (k < np - 2 && QC[k + 1] < d) k++;
        const span = Math.max(QC[k + 1] - QC[k], 1e-5), u = clamp((d - QC[k]) / span, 0, 1);
        X[i * 3] = Q[k * 3] + (Q[k * 3 + 3] - Q[k * 3]) * u;
        X[i * 3 + 1] = Q[k * 3 + 1] + (Q[k * 3 + 4] - Q[k * 3 + 1]) * u - Math.sin(u * Math.PI) * Math.min(0.3, span * hang);
        X[i * 3 + 2] = Q[k * 3 + 2] + (Q[k * 3 + 5] - Q[k * 3 + 2]) * u;
      }
      // ring frames carried along the cable (parallel transport), so it stays a round cable and never twists
      // into a flat ribbon where it turns
      for (let i = 0; i < N; i++) {
        const i0 = Math.max(0, i - 1), i1 = Math.min(N - 1, i + 1);
        V3.set(this.t, X[i1 * 3] - X[i0 * 3], X[i1 * 3 + 1] - X[i0 * 3 + 1], X[i1 * 3 + 2] - X[i0 * 3 + 2]);
        if (V3.len(this.t) < 1e-5) V3.set(this.t, 0, 0, 1);
        V3.normalize(this.t, this.t);
        if (i === 0) {
          V3.set(this.helper, Math.abs(this.t[1]) > 0.9 ? 1 : 0, Math.abs(this.t[1]) > 0.9 ? 0 : 1, 0);
          V3.cross(this.n, this.t, this.helper); V3.normalize(this.n, this.n);
        } else {
          const d = V3.dot(this.n, this.t);
          V3.addScaled(this.n, this.n, this.t, -d);
          if (V3.len(this.n) < 1e-4) { V3.set(this.helper, Math.abs(this.t[1]) > 0.9 ? 1 : 0, Math.abs(this.t[1]) > 0.9 ? 0 : 1, 0); V3.cross(this.n, this.t, this.helper); }
          V3.normalize(this.n, this.n);
        }
        V3.cross(this.b, this.t, this.n);
        for (let k = 0; k < R; k++) {
          const a = (k / R) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
          const nx = this.n[0] * ca + this.b[0] * sa, ny = this.n[1] * ca + this.b[1] * sa, nz = this.n[2] * ca + this.b[2] * sa;
          const o = ((c * N + i) * R + k) * VERT_FLOATS;
          V[o] = X[i * 3] + nx * radius; V[o + 1] = X[i * 3 + 1] + ny * radius; V[o + 2] = X[i * 3 + 2] + nz * radius;
          V[o + 3] = nx; V[o + 4] = ny; V[o + 5] = nz; V[o + 6] = MAT.cable;
        }
      }
    }
  }
};
