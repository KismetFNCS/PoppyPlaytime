// =====================================================================================
// SUPPORTING CAST (original designs, genre-inspired):
//   THE USHER       - hooded, robed watcher on spindly black machine limbs; its face is a CRT lens
//                     showing one roving eye. Appears at vantage points and vanishes when confronted.
//   MARIGOLD        - cracked porcelain display doll (ash-blonde ringlets, mustard pinafore, one
//                     hollow socket, one amber glass eye) whose head follows you when you look away.
//   MISTER THIMBLE  - scorched plush bear slumped in the foundry; thimble cap, one glowing violet eye.
//   PIP             - pocket companion on the HUD: cog-shaped casing with an LED dot-matrix face that
//                     reacts to the game (talks with hints, cheers, panics, glitches).
// =====================================================================================
// CHARACTER PALETTE (UI CONTRACT addendum)
//   Usher screen bg #04121a, sclera #e8eef2, iris #3fd4a8, pupil #050608, static #c8d2dc, veins #a3172a
//   Pip casing #d9a63a, casing shadow #8a6420, screen #07090c, LED #f2f4f0, LED happy #7dff6a,
//   LED scared #b98cff, LED love #ff6aa8, antenna tip #ff3b2e
//   Source: [ASSUMED] original character colours chosen to differ from the reference characters
//   (teal-green iris instead of blue, cog casing instead of a star, green/violet LED moods).
// Lovey's fur: a touch of light on her own magenta fur material (MAT.furMagenta); the Prototype wears one of
// her arms, and she is back in Sunnyside Home at the end
const LOVEY_TINT = [1.15, 1.0, 1.12];
const CAST_COLORS = {
  screenBg: '#04121a', sclera: '#e8eef2', iris: '#3fd4a8', pupil: '#050608', static: '#c8d2dc', vein: '#a3172a',
  pipCase: '#d9a63a', pipShade: '#8a6420', pipScreen: '#07090c', led: '#f2f4f0', ledHappy: '#7dff6a',
  ledScared: '#b98cff', ledLove: '#ff6aa8', antenna: '#ff3b2e'
};

// Mister Thimble is a small plush: about a metre tall
const PLUSH_SCALE = 0.62;

// The Usher's opening briefing on the monitor above the intake gate
// (if you have not found out your name by the time you reach the Intake, Harlan tells you)
const USHER_NAME_LINES = [
  'Welcome back, Mr. Loveitz. ...Oh. You did not know? How sad. Richard Loveitz. Rich, to your friends. You had so few.',
  'You wrote that name on every form in this building. I kept them all.'
];
const USHER_MONITOR_LINES = [
  'Down you came. Welcome to Sector Six. Everything that broke in this factory was brought here to stay broken.',
  'There\'s a hand scanner beside the gate. You know what to do with it. You always did. ...I\'ll be watching.'
];

const Cast = {
  usher: {
    pos: V3.create(0, -50, 0), yaw: 0, headYaw: 0, state: 'HIDDEN', timer: 0, stareTime: 0, used: new Uint8Array(4),
    eyeX: 0, eyeY: 0, blink: 0, glitch: 0, perch: -1, sway: 0
  },
  doll: { pos: V3.create(10.6, 1.0, -6.6), eyePos: V3.create(0, -50, 0), yaw: Math.PI / 2, headYaw: 0, headPitch: 0, snapped: false, blink: 0, seen: true, tickCool: 0, sector: 1, met: false, farewell: false },
  plush: { pos: V3.create(3.0, 0, -27.5), yaw: 2.43, headYaw: 0, eyeGlow: 0.5, eyePulse: 0, talked: false, plugState: 0, plugTimer: 0, plug: 0, wave: 0, cheered: false, talking: false,
    mode: 'WAIT', sector: 2, hidden: false, walk: 0, phase: 0, ground: 0, groundIdle: 0, overload: 0 },
  // where Mister Thimble waits in the gallery, and where he stands by the shutter socket
  PLUSH_WAIT: [3.0, -27.5, 2.43], PLUSH_SHUTTER: [-3.6, -70.9, -2.84], PLUSH_LOOM: [-2.2, -107.4, Math.PI],
  plushCollider: null,
  // broken power socket on the shutter wall that Mister Thimble jams his needle staff into
  plushSocket: V3.create(-2.75, 0.62, -71.7), staff: { tip: V3.create(), top: V3.create(), paw: V3.create(), dir: V3.create() },
  screen: null, screenCanvas: null, screenCtx: null, screenTimer: 0,
  // the big flickering monitor above the intake gate: the Usher's opening briefing
  monitor: { active: true, said: false, on: true, onT: 0, t: 0, flick: 0, stage: 0, x: 0, y: 3.42, z: 0.45, sector: 0, sc: 1, computer: false }, monM: M4.create(),
  tmp: V3.create(), tmp2: V3.create(), m: M4.create(), m2: M4.create(), local: V3.create(),

  // Usher vantage points per stage: [x, z, facing yaw]
  PERCHES: [[-10.6, -21.6, -2.4], [8.6, -46.4, 0.7], [4.6, -88.8, 0.4]],

  init() {
    // CRT face: a dynamic canvas texture drawn through the textured G-buffer path
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192;
    if (typeof HarlanTV !== 'undefined') HarlanTV.init();
    this.screenCanvas = cv; this.screenCtx = cv.getContext('2d');
    this.drawScreen(0);
    const gl = Renderer.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    // mipmapped (rebuilt every time the face is redrawn): seen small, on Harlan's head across a room, the picture
    // averages down cleanly instead of sparkling and crawling (its scan lines aliased against the screen's pixels)
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // unit quad facing -Z (the Usher's forward), UV top-left origin
    const v = new Float32Array([
      -0.5, -0.5, 0, 0, 0, -1, 1, 1, 0.5, -0.5, 0, 0, 0, -1, 0, 1, 0.5, 0.5, 0, 0, 0, -1, 0, 0, -0.5, 0.5, 0, 0, 0, -1, 1, 0
    ]);
    const idx = new Uint16Array([0, 2, 1, 0, 3, 2]);
    const mat = { baseColor: new Float32Array([1, 1, 1, 1]), image: null, tex, rough: 0.7, metal: 0, emissive: new Float32Array(3), cutoff: -1, doubleSided: true, texEmissive: 1.15 };
    const asset = { name: 'usher-screen', prims: [{ vertices: v, indices: idx, node: M4.create(), material: mat, gpu: null, tris: 2 }], materials: [mat], fit: M4.create(), ready: true, size: V3.create(1, 1, 0) };
    Assets.upload(asset);
    mat.tex = tex;
    this.screen = asset;
  },
  // hand target on Thimble's staff (enabled only while the socket is overloading)
  makePlushCollider() {
    if (this.plushCollider) return;
    const c = Physics.addBox(-3.2, 0.4, -71.7, -2.8, 0.9, -71.3, LAYER.GRAB_RECEPTACLE, SURFACE.METAL, -1, true, 3);
    c.kind = 'staff'; c.ref = this.plush; c.enabled = false;
    this.plushCollider = c;
  },
  resetPlush() {
    const T = this.plush;
    T.headYaw = 0; T.eyeGlow = 0.5; T.eyePulse = 0; T.talked = false; T.plugState = 0; T.plugTimer = 0; T.plug = 0; T.wave = 0;
    T.cheered = false; T.talking = false; T.hidden = false; T.walk = 0; T.ground = 0; T.groundIdle = 0; T.overload = 0;
    // (Mr. Morsel is not in the new chapter's levels: he stays out of sight, and his companion brain idles)
    T.hidden = true; T.mode = 'WAIT'; T.sector = -1; V3.set(T.pos, 0, -50, 0);
    if (this.plushCollider) this.plushCollider.enabled = false;
    if (typeof Companion !== 'undefined') Companion.reset();
  },
  // context restore: rebuild the screen texture and quad
  reupload() { if (this.screen) { this.screen.prims[0].gpu = null; this.init(); } },

  reset() {
    const U = this.usher;
    U.state = 'HIDDEN'; U.timer = 0; U.stareTime = 0; U.used.fill(0); U.glitch = 0; U.perch = -1;
    V3.set(U.pos, 0, -50, 0);
    const D = this.doll; if (!D.eyePos) D.eyePos = V3.create(0, -50, 0); D.headYaw = 0; D.headPitch = 0; D.snapped = false; D.seen = true; D.tickCool = 0; D.met = false; D.farewell = false;
    const seat = MARIGOLD_SEATS[Math.min(Game.stage, MARIGOLD_SEATS.length - 1)];
    V3.set(D.pos, seat[0], seat[1], seat[2]); D.yaw = seat[3]; D.sector = Level.sectorAt(seat[0], seat[2]);
    this.resetPlush();
    Dialogue.reset();
    Pip.reset();
    // (the old intake monitor on its pole: not in chapter 6 - Harlan has the Ward's screens instead)
    const MO = this.monitor;
    MO.active = false; MO.said = false; MO.t = 0; MO.stage = Game.stage; MO.on = false; MO.onT = 0; MO.sector = -1;
  },

  update(dt) {
    this.updateUsher(dt);
    this.updateDoll(dt);
    if (!this.plush.hidden) { this.updatePlush(dt); Companion.update(dt); }
    this.updateMonitor(dt);
    this.updateHarlanLook(dt);
    // CRT face animation at ~15 fps
    this.screenTimer -= dt;
    const hsOn = this.harlanScreens.some(S => Streaming.visible[S.sector]);
    this.bodyT = Math.max(0, (this.bodyT || 0) - dt);
    if (this.screenTimer <= 0 && (this.usher.state !== 'HIDDEN' || this.monitor.active || hsOn || this.bodyT > 0 || (typeof Pip !== 'undefined' && Pip.current === 'harlan'))) {
      this.screenTimer = 1 / 15;
      this.drawScreen(Game.time);
      const gl = Renderer.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.screen.materials[0].tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.screenCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
  },

  updateUsher(dt) {
    const U = this.usher;
    const stagePerch = -1;   // (his old perches were in Act I: none in chapter 6 yet)
    if (U.state === 'HIDDEN' && stagePerch >= 0 && !U.used[stagePerch]) {
      const P = this.PERCHES[stagePerch];
      const sector = Level.sectorAt(P[0], P[1]);
      // only materialise when the player is in that sector but far away
      // Harlan Smithers has no body: he only ever speaks through the screens and the PA
      if (Streaming.current === sector && Math.hypot(Player.body.pos[0] - P[0], Player.body.pos[2] - P[1]) > 12) {
        U.used[stagePerch] = 1;
        Dialogue.say('USHER', USHER_LINES[stagePerch]);
        sfx('tapeGlitch');
      }
    }
    if (U.state === 'HIDDEN') return;
    U.timer += dt;
    U.sway += dt;
    const eye = Player.eyePos;
    const dx = eye[0] - U.pos[0], dz = eye[2] - U.pos[2], d = Math.hypot(dx, dz) || 1;
    const want = wrapAngle(Math.atan2(-dx, -dz) - U.yaw);
    U.headYaw = damp(U.headYaw, clamp(want, -1.1, 1.1), 3, dt);
    // pupil tracks the player relative to where the face points
    U.eyeX = damp(U.eyeX, clamp((want - U.headYaw) * 1.5, -1, 1), 6, dt);
    U.eyeY = damp(U.eyeY, clamp((eye[1] - 2.2) / d * 2, -1, 1), 6, dt);
    U.blink = Math.max(0, U.blink - dt * 6);
    if (gameRng() < dt * 0.25) U.blink = 1;
    if (U.state === 'WATCHING') {
      // the player stares straight at it or walks up to it -> it glitches out of existence
      V3.set(this.tmp, U.pos[0], 2.1, U.pos[2]);
      V3.sub(this.tmp2, this.tmp, Player.cam.eye); const dl = V3.len(this.tmp2); V3.scale(this.tmp2, this.tmp2, 1 / dl);
      const looking = V3.dot(this.tmp2, Renderer.camFwd) > Math.cos(9 * DEG) && Physics.lineOfSight(Player.cam.eye, this.tmp, LAYER.SIGHT);
      U.stareTime = looking ? U.stareTime + dt : Math.max(0, U.stareTime - dt * 0.5);
      if (U.stareTime > 0.7 || d < 7 || U.timer > 40) {
        U.state = 'VANISHING'; U.timer = 0; U.glitch = 1;
        sfx('usherGlitch', this.tmp);
        Pip.react('scared', 2.5);
        Player.addTrauma(0.25);
      }
    } else if (U.state === 'VANISHING') {
      U.glitch = 1;
      if (U.timer > 0.55) { U.state = 'HIDDEN'; U.used[U.perch] = 1; V3.set(U.pos, 0, -50, 0); }
    }
  },

  updateDoll(dt) {
    const D = this.doll;
    // relocate to the seat for the current stage while nobody can see her
    const seat = MARIGOLD_SEATS[Math.min(Game.stage, MARIGOLD_SEATS.length - 1)];
    const sector = Level.sectorAt(seat[0], seat[2]);
    V3.set(this.tmp2, seat[0], seat[1] + 0.5, seat[2]);
    V3.set(this.tmp, D.pos[0], D.pos[1] + 0.5, D.pos[2]);
    const offscreen = !Renderer.sphereVisible(this.tmp, 1.2) && !Renderer.sphereVisible(this.tmp2, 1.2);
    if ((D.pos[0] !== seat[0] || D.pos[2] !== seat[2]) && offscreen && V3.dist(Player.eyePos, this.tmp2) > 5) {
      V3.set(D.pos, seat[0], seat[1], seat[2]); D.yaw = seat[3]; D.headYaw = 0;
    }
    D.sector = Level.sectorAt(D.pos[0], D.pos[2]);
    if (!Streaming.visible[D.sector]) return;
    const near = Math.hypot(Player.body.pos[0] - D.pos[0], Player.body.pos[2] - D.pos[2]);
    if (!D.met && near < 6.5 && D.sector === 1) {
      D.met = true;
      Dialogue.say('MARIGOLD', 'There you are. I was beginning to think Harlan had locked you in the intake again.');
      Dialogue.say('MARIGOLD', 'Close the circuit for the door. Morsel and I will keep watch.');
    }
    if (D.sector === 4 && near < 3.5 && !D.farewell) {
      D.farewell = true;
      Dialogue.say('MARIGOLD', 'Down we go, then. Together, like always.');
    }
    const head = this.tmp;
    V3.set(head, D.pos[0], D.pos[1] + 0.62, D.pos[2]);
    const eye = Player.eyePos;
    const dx = eye[0] - head[0], dy = eye[1] - head[1], dz = eye[2] - head[2], d = Math.hypot(dx, dz) || 1;
    const targetYaw = clamp(wrapAngle(Math.atan2(-dx, -dz) - D.yaw), -1.6, 1.6);
    const targetPitch = clamp(Math.atan2(dy, d), -0.5, 0.6);
    V3.sub(this.tmp2, head, Player.cam.eye); V3.normalize(this.tmp2, this.tmp2);
    const watched = V3.dot(this.tmp2, Renderer.camFwd) > Math.cos(38 * DEG);
    D.tickCool = Math.max(0, D.tickCool - dt);
    if (!watched && d < 11) {
      // when nobody is looking, the head is already facing you
      if (Math.abs(targetYaw - D.headYaw) > 0.3) D.snapped = true;
      D.headYaw = targetYaw; D.headPitch = targetPitch;
    } else if (watched && D.snapped && D.tickCool <= 0) {
      D.snapped = false; D.tickCool = 4;
      sfx('dollTick', head);
      Pip.react('scared', 1.5);
    } else if (watched) {
      // under observation it only creeps a few degrees
      D.headYaw = damp(D.headYaw, targetYaw, 0.25, dt);
      D.headPitch = damp(D.headPitch, targetPitch, 0.25, dt);
    }
    D.blink = Math.max(0, D.blink - dt * 5);
    if (gameRng() < dt * 0.12) D.blink = 1;
  },

  // Mister Thimble is an ally. WAIT: standing in the gallery until you meet him. FOLLOW: walks along your
  // trail and chats (see Companion). HIDE: slipped into the vents while the Spoolwright prowls. SHUTTER: by
  // the foundry shutter, where he jams his needle staff into the socket. LOOM: waits by Marigold below.
  updatePlush(dt) {
    const P = this.plush;
    this.makePlushCollider();
    const eye = Player.eyePos, sk = this.plushSocket;
    const d = Math.hypot(eye[0] - P.pos[0], eye[2] - P.pos[2]);
    const ds = Level.doorById('DS');
    // his own mind first (lead the way, look around, fetch, open things); otherwise he follows you
    if (P.mode === 'FOLLOW' || Buddy.owns(P.mode)) { if (!Buddy.update(dt, P)) this.followPlayer(dt); }
    else P.walk = damp(P.walk, 0, 8, dt);
    P.sector = Level.sectorAt(P.pos[0], P.pos[2]);
    P.phase += dt * (2 + P.walk * 9 + Math.max(0, (P.speed || 0) - 4) * 1.9);
    // he looks at you; while plugging he glances at the socket
    const tx = P.plugState === 1 ? sk[0] : eye[0], tz = P.plugState === 1 ? sk[2] : eye[2];
    const want = clamp(wrapAngle(Math.atan2(-(tx - P.pos[0]), -(tz - P.pos[2])) - P.yaw), -1.3, 1.3);
    if (P.mode !== 'ROAM') P.headYaw = damp(P.headYaw, d < 16 || P.plugState === 1 ? want : 0, 3, dt);
    if (P.mode === 'WAIT' && Game.stage >= 2 && d < 8 && Streaming.visible[P.sector]) {
      P.talked = true; P.wave = 1; P.mode = 'FOLLOW';
      Dialogue.say('THIMBLE', 'There you are! Don\'t wander off like that - this place eats people who wander.');
      Pip.react('happy', 2);
    }
    if (P.mode === 'SHUTTER') this.updateShutter(dt, d, ds);
    // mouth flaps open only while his line is being spoken; otherwise the closed smile
    const c = Dialogue.current;
    P.talking = !!(c && c.speaker === 'THIMBLE' && Dialogue.chars < c.text.length && Math.sin(Game.time * 15) > -0.3);
    P.wave = Math.max(0, P.wave - dt * 0.45);
    P.eyePulse = Math.max(0, P.eyePulse - dt * 0.6);
    const pulse = P.plugState === 2 ? 0.6 + 0.5 * Math.sin(Game.time * 19) : P.plugState === 4 ? 0.3 + 0.3 * Math.sin(Game.time * 7) : 0;
    const dark = P.mode === 'FOLLOW' && !Player.flashOn ? 1.2 : 0;
    P.eyeGlow = damp(P.eyeGlow, 0.55 + 0.12 * Math.sin(Game.time * 2) + pulse + dark + P.eyePulse * 1.4, 6, dt);
    this.poseStaff();
    if (this.plushCollider) {
      // the grab target follows the staff between his paw and the socket
      const c = this.plushCollider, st = this.staff;
      c.enabled = P.mode === 'SHUTTER' && P.plugState === 2;
      for (let i = 0; i < 3; i++) { const mid = (st.paw[i] + st.tip[i]) * 0.5; c.min[i] = mid - 0.2; c.max[i] = mid + 0.2; }
    }
  },

  // with you: he keeps up however fast you go and whatever is in between (Walker.follow, 42_walkers.js); in the cable car
  // he rides beside you
  followPlayer(dt) {
    const P = this.plush, b = Player.body.pos;
    if (this.plushRides(P, dt)) return;
    const sp = Walker.follow(P, dt);
    if (sp < 0.2 && !(P.asideT > 0)) P.yaw = P.yaw + wrapAngle(Math.atan2(-(b[0] - P.pos[0]), -(b[2] - P.pos[2])) - P.yaw) * Math.min(1, dt * 3);
    // bump into him and he steps out of your way (he can't be walked through)
    CharPhys.shove(P, P.pos, 0.32, dt);
    P.speed = sp; P.walk = damp(P.walk, clamp(sp / 4, 0, 1), 8, dt);
  },
  // aboard the cable car with you: a place of his own by the rail, across from yours
  plushRides(P, dt) {
    const c = typeof CableCar !== 'undefined' && CableCar.riding();
    if (!c) { P.car = null; return false; }
    const b = Player.body.pos;
    if (P.car !== c) { P.car = c; P.seat = [b[0] - c.pos[0] > 0 ? -0.62 : 0.62, b[2] - c.pos[2] > 0 ? -0.7 : 0.7]; }
    P.pos[0] = c.pos[0] + P.seat[0]; P.pos[1] = c.pos[1]; P.pos[2] = c.pos[2] + P.seat[1]; P.vy = 0; P.walk = damp(P.walk, 0, 8, dt); P.speed = 0; Walker.forget(P);
    // out over the rail, then round at you, then out again
    const look = Math.sin(Game.time * 0.35) > -0.2 ? Math.atan2(0, -Math.sign(P.seat[1])) : Math.atan2(-(b[0] - P.pos[0]), -(b[2] - P.pos[2]));
    P.yaw += wrapAngle(look - P.yaw) * Math.min(1, dt * 2);
    return true;
  },

  // by the foundry shutter during the chase: plug the needle into the broken socket; the surge overloads
  // and you have to clamp onto his staff and ground it before the shutter will rise
  updateShutter(dt, d, ds) {
    const P = this.plush, sk = this.plushSocket;
    if (P.plugState === 0 && ds && ds.target === 1) {
      P.plugState = 3;
      if (!P.cheered) { P.cheered = true; Dialogue.say('THIMBLE', 'Ha! Good shot, friend! Now run!'); }
    }
    if (P.plugState === 0 && Game.chaseActive && d < 6) {
      P.plugState = 1; P.plugTimer = 0;
      Dialogue.say('THIMBLE', 'Hold on... one little jolt...');
    }
    if (P.plugState === 1) {
      P.plugTimer += dt;
      P.plug = smoothstep(0, 1, P.plugTimer / 0.9);
      if (P.plugTimer >= 0.9) {
        P.plugState = 2; P.plug = 1; P.eyePulse = 1; P.overload = 0;
        Particles.burst(sk, 22, 'spark');
        Companion.plasmaBurst(sk);
        Audio.boom();
        sfx('power', sk);
        Dialogue.say('THIMBLE', 'Ah! The voltage is too high - it\'s backing up into my stitches!');
        Dialogue.say('THIMBLE', 'Clamp onto my staff and hold on - ground it through your pack!');
        GrabPack.showHint('OVERLOAD - clamp a hand on Morsel\'s staff and HOLD to ground it');
        Pip.react('scared', 2);
      }
    }
    if (P.plugState === 2) {
      P.overload += dt;
      if (gameRng() < dt * 9) { Particles.burst(this.staff.paw, 3, 'spark'); if (gameRng() < 0.3) Lights.pulse(this.staff.paw, 0.55, 0.12, 1.0, 3.5, 2.0, 0.15, 1); }
      if (ds && ds.target === 1) { P.plugState = 3; P.plug = 0; }
    }
    if (P.plugState === 3) P.plug = damp(P.plug, 0, 4, dt);
  },
  // called by the gauntlet while it is clamped on the staff; returns true once the surge is grounded
  groundPlush(dt, held) {
    const P = this.plush;
    if (P.plugState !== 2) return true;
    if (held) { P.ground = Math.min(1, P.ground + dt / 1.4); P.groundIdle = 0; }
    else { P.ground = Math.max(0, P.ground - dt * 0.5); P.groundIdle += dt; }
    if (P.ground >= 1) {
      P.plugState = 4; P.eyePulse = 1;
      Particles.burst(this.plushSocket, 30, 'spark');
      Companion.plasmaBurst(this.plushSocket);
      Audio.boom();
      sfx('power', this.plushSocket);
      Game.action('L2');
      Dialogue.say('THIMBLE', 'Yes... yes, it\'s draining! Whew... my stitches almost blew out there. Good job, friend!');
      Pip.react('happy', 2.5);
      return true;
    }
    return P.groundIdle > 0.9;
  },

  // ---------- the opening monitor ----------
  updateMonitor(dt) {
    const M = this.monitor, U = this.usher;
    if (!M.active) return;
    if (Game.stage !== M.stage) { M.active = false; return; }
    if (!M.on) {
      // dark until you step off the lift and in towards it
      if (Game.isGameplay() && Player.body.pos[2] < 4.0) { M.on = true; M.onT = 0; M.t = 0; sfx('usherGlitch', V3.set(_cMouse.pts[0], M.x, M.y, M.z)); }
      return;
    }
    M.onT = Math.min(1, M.onT + dt * 1.4);
    M.t += dt;
    if (!M.said && M.t > (M.stage === 0 ? 1.4 : 1.2) && Game.isGameplay()) {
      M.said = true;
      // at the Intake he says your name, if you have not learned it yet
      if (M.stage === 0 && !Game.nameKnown) { for (const line of USHER_NAME_LINES) Dialogue.say('USHER', line); Game.revealName('usher'); }
      for (const line of USHER_MONITOR_LINES) Dialogue.say('USHER', line);
    }
    // its eye follows you around the lift; the picture tears now and then
    if (U.state === 'HIDDEN') {
      const e = Player.eyePos;
      U.eyeX = damp(U.eyeX, clamp((e[0] - M.x) / 3, -1, 1), 5, dt);
      U.eyeY = damp(U.eyeY, clamp((e[1] - M.y + 0.42) / 3, -1, 1), 5, dt);
      M.flick -= dt;
      // now and then he switches faces (a clean cut, no static)
      if (M.flick <= 0) { M.flick = 2.5 + gameRng() * 3.5; if (typeof HarlanTV !== 'undefined' && HarlanTV.ready) HarlanTV.kick(); }
      U.glitch = Math.max(0, U.glitch - dt);
      U.blink = Math.max(0, U.blink - dt * 5); if (gameRng() < dt * 0.25) U.blink = 1;
    }
  },
  submitMonitor() {
    const R = RenderQueue, MO = this.monitor;
    const x = MO.x, y = MO.y, z = MO.z, s = MO.sc;
    if (MO.computer) {
      // your Gaze model when it has loaded: Harlan's face on its glass
      const g = typeof Models !== 'undefined' ? Models.computer(x, z + 0.07) : null;
      if (g) {
        // (his face is on the model's own glass when that has been cut out - Models.splitScreen; else a card on it)
        if (!Models.screenOn(Models.get('gaze'))) { M4.compose(this.monM, g[0], g[1], g[2], Math.PI, 0, 0, g[3], g[4], 1); AssetQueue.push(this.screen, this.monM, false); }
        return;
      }
      // a chunky old office computer: deep CRT in a lavender-grey shell, a desktop case under it, keyboard
      // and mouse - the Usher lives in the screen
      const shell = (mesh, px, py, pz, sx, sy, sz, k) => { const it = R.trs(mesh, MAT.paint, px, py, pz, 0, 0, 0, sx, sy, sz); if (it) { it.tint[0] = 0.62 * k; it.tint[1] = 0.6 * k; it.tint[2] = 0.86 * k; } return it; };
      shell('box', x, y + 0.02, z - 0.05, 0.9, 0.78, 0.5, 1);            // the CRT shell
      shell('box', x, y + 0.02, z - 0.38, 0.62, 0.56, 0.3, 0.85);        // the tube's back
      shell('box', x, y - 0.42, z - 0.05, 0.42, 0.1, 0.28, 0.9);         // the neck stand
      shell('box', x, 0.86 + 0.13, z - 0.05, 1.05, 0.26, 0.62, 0.95);    // the desktop case
      R.trs('box', MAT.rubber, x + 0.22, 0.99, z + 0.265, 0, 0, 0, 0.34, 0.03, 0.01, false);   // drive slots
      R.trs('box', MAT.rubber, x + 0.22, 0.94, z + 0.265, 0, 0, 0, 0.34, 0.03, 0.01, false);
      for (const bx of [0.33, 0.39]) { const b = R.trs('sphereLow', MAT.paint, x + bx, y - 0.28, z + 0.205, 0, 0, 0, 0.02, 0.02, 0.01, false); if (b) { b.tint[0] = 0.8; b.tint[1] = 0.78; b.tint[2] = 0.9; } }
      const kb = shell('box', x, 0.885, z + 0.52, 0.84, 0.035, 0.26, 1);
      if (kb) M4.compose(kb.model, x, 0.885, z + 0.52, 0, 0.08, 0, 0.84, 0.035, 0.26);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) {
        const k = R.trs('box', MAT.paint, x - 0.36 + c * 0.055, 0.91 - r * 0.004, z + 0.44 + r * 0.05, 0, 0.08, 0, 0.042, 0.015, 0.038, false);
        if (k) { const red = c > 10 && r > 0, blue = (c < 2 && r > 1) || (c === 13 && r === 3); k.tint[0] = red ? 1.1 : blue ? 0.3 : 0.86; k.tint[1] = red ? 0.25 : blue ? 0.55 : 0.85; k.tint[2] = red ? 0.3 : blue ? 1.1 : 0.9; }
      }
      const sp = R.trs('box', MAT.wood, x - 0.03, 0.9, z + 0.62, 0, 0.08, 0, 0.36, 0.016, 0.04, false);
      shell('sphereLow', x + 0.62, 0.885, z + 0.5, 0.06, 0.03, 0.09, 1);  // mouse
      // the mouse cord: off the back of the mouse, across the desk and plugged into the side of the computer,
      // with a little slack loop
      {
        const P = _cMouse.pts, Q = [[0.62, 0.877, 0.452], [0.63, 0.866, 0.36], [0.66, 0.864, 0.24], [0.64, 0.866, 0.12], [0.58, 0.88, 0.04], [0.538, 0.93, -0.02]];
        for (let i = 0; i < Q.length; i++) V3.set(P[i], x + Q[i][0], Q[i][1], z + Q[i][2]);
        for (let i = 0; i < Q.length - 1; i++) R.seg('cylLow', MAT.cable, P[i], P[i + 1], 0.0055, false);
        R.trs('box', MAT.rubber, x + 0.532, 0.93, z - 0.02, 0, 0, 0, 0.012, 0.03, 0.045, false);   // the plug
      }
      M4.compose(this.monM, x, y + 0.02, z + 0.205, Math.PI, 0, 0, 0.7, 0.55, 1);
      AssetQueue.push(this.screen, this.monM, false);
      return;
    }
    this.drawHangingCrt(x, y, z, s, MO.on);
  },
  // a big old CRT hung on chains, tipped down toward you: a deep steel cabinet, a thick rubber bezel round the
  // glass, and the picture set flush in the bezel (housing and glass share one frame, so the picture can never
  // sink into the cabinet), 4:3 like the tape it plays; Harlan's face is on it
  drawHangingCrt(x, y, z, s, on) {
    const R = RenderQueue, MO = { on };
    const a = 0.16, ca = Math.cos(a), sa = Math.sin(a), M = _mon;
    V3.set(M.r, 1, 0, 0); V3.set(M.u, 0, ca, sa); V3.set(M.n, 0, -sa, ca);           // across, up, out toward you
    const at = (dx, dy, dz, o) => V3.set(o, x + M.r[0] * dx + M.u[0] * dy + M.n[0] * dz, y + M.u[1] * dy + M.n[1] * dz, z + M.u[2] * dy + M.n[2] * dz);
    const box = (mat, dx, dy, dz, sx, sy, sz, k) => { at(dx, dy, dz, M.p); const it = R.push('box', mat, false); if (it) { basisMatrix(it.model, M.p, M.r, M.u, M.n, sx, sy, sz); if (k) { it.tint[0] = it.tint[1] = it.tint[2] = k; } } return it; };
    box(MAT.steel, 0, 0, -0.1, 1.95 * s, 1.55 * s, 0.7 * s, 0.75);                    // the cabinet
    box(MAT.steel, 0, 0.02, -0.55 * s, 1.3 * s, 1.05 * s, 0.5 * s, 0.6);              // the tube's back
    for (const [dx, dy, sx, sy] of [[0, 0.68, 1.9, 0.18], [0, -0.68, 1.9, 0.18], [-0.88, 0, 0.16, 1.2], [0.88, 0, 0.16, 1.2]]) box(MAT.rubber, dx * s, dy * s, 0.26 * s, sx * s, sy * s, 0.06, 0.5);   // the bezel
    box(MAT.rubber, 0.78 * s, -0.7 * s, 0.27 * s, 0.1 * s, 0.05 * s, 0.02, 0.9);       // the power lamp's housing
    const lamp = box(MAT.screen, 0.78 * s, -0.7 * s, 0.285 * s, 0.05 * s, 0.025 * s, 0.01);
    if (lamp) { const on = MO.on ? 1 : 0.15; lamp.emis[0] = 0.3 * on; lamp.emis[1] = 1.8 * on; lamp.emis[2] = 0.4 * on; }
    // chains up to the ceiling from the cabinet's top corners
    for (const dx of [-0.75, 0.75]) { at(dx * s, 0.78 * s, -0.1, M.p); V3.set(M.q, M.p[0], M.p[1] + 1.2, M.p[2] - 0.1); R.seg('cylLow', MAT.steel, M.p, M.q, 0.018, false); }
    // the picture, flush in the bezel: the quad faces -z in its own space, so it is laid on (-across, up, -out)
    at(0, 0, 0.29 * s, M.p); V3.scale(M.q, M.r, -1); V3.scale(M.w, M.n, -1);
    basisMatrix(this.monM, M.p, M.q, M.u, M.w, 1.6 * s, 1.2 * s, 1);
    AssetQueue.push(this.screen, this.monM, false);
  },

  // ---------- Harlan's screens through the rest of the factory ----------
  // a hanging CRT at the far end of each floor below where he talks to you; whenever he starts a new line
  // your view swings round to the nearest one, so you look him in the face
  harlanScreens: [], hsBuilt: false, lookT: 0, lookScreen: null, lastUsherLine: null,
  buildHarlanScreens() {
    this.hsBuilt = true; this.harlanScreens.length = 0;
    // (the Fabrication Line and the Sorting Hub have no TV any more: there he breaks in through Starby's screen)
    for (const S of [8]) {
      const s0 = Level.sectors[S]; if (!s0) continue;
      const sec = s0.core || s0;   // (a widened sector keeps its hall's own box)
      let x = (sec.min[0] + sec.max[0]) / 2, z = sec.min[2] + 1.5, y = Math.min(Level.ceilingAt(x, z) - 1.5, 5.4), sc = 0.9;
      if (!(y > 2.8)) y = 2.8;
      this.harlanScreens.push({ sector: S, x, y, z, sc });
    }
    // the live set in the trauma ward's heap of monitors (drawn by Ward)
    if (typeof wardLiveScreen === 'function') { const L = wardLiveScreen(); if (L) this.harlanScreens.push({ sector: 0, x: L.x, y: L.y, z: L.z, sc: 1, noDraw: true }); }
  },
  // the screen to turn to: the nearest one in a sector you can see (the Intake / yard monitor too), preferring
  // one with a clear line to it
  nearestHarlanScreen() {
    const e = Player.eyePos, vis = Streaming.visible, tmp = this._hsTmp || (this._hsTmp = V3.create());
    let best = null, bs = 55;
    const consider = (S) => {
      if (!vis[S.sector]) return;
      const d = Math.hypot(S.x - e[0], S.y - e[1], S.z - e[2]);
      const toward = 0.5 / (d || 1);
      V3.set(tmp, S.x + (e[0] - S.x) * toward, S.y + (e[1] - S.y) * toward, S.z + (e[2] - S.z) * toward);
      const score = d + (S.sector === Streaming.current ? 0 : 6) + (Physics.lineOfSight(e, tmp, LAYER.SIGHT) ? 0 : 22);
      if (score < bs) { bs = score; best = S; }
    };
    for (const S of this.harlanScreens) consider(S);
    if (this.monitor.active && this.monitor.on) consider(this.monitor);
    return best;
  },
  submitHarlanScreens(vis) {
    if (!this.hsBuilt) this.buildHarlanScreens();
    if (!this.screen) return;
    for (const S of this.harlanScreens) if (vis[S.sector] && !S.noDraw) this.drawHangingCrt(S.x, S.y, S.z, S.sc, true);
  },
  updateHarlanLook(dt) {
    const c = Dialogue.current;
    // every new line of his turns your view to the nearest screen he is on. If you are busy when it starts (a
    // chase, a phone, a cutscene), the turn waits and happens as soon as you are free, while he is still talking
    if (c && c.speaker === 'USHER' && c !== this.lastUsherLine) {
      const free = Game.isGameplay() && state === STATE.GAMEPLAY_ACTIVE && !Game.chaseActive && !(Monster.active && Monster.seesPlayer) &&
        !Game.cutsceneActive() && !Player.hidden;
      if (free) {
        this.lastUsherLine = c;
        const S = this.nearestHarlanScreen();
        if (S) { this.lookScreen = S; this.lookT = 1.6; }
        else if (!/^\(over the PA\)/i.test(c.text || '') && typeof Pip !== 'undefined') Pip.harlanHack(c);
      }
    }
    if (this.lookT > 0 && this.lookScreen) {
      this.lookT -= dt;
      const S = this.lookScreen, e = Player.eyePos, dx = S.x - e[0], dy = S.y - e[1], dz = S.z - e[2];
      const yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(dy, Math.hypot(dx, dz));
      const k = Math.min(1, dt * 4.5);
      Player.yaw += wrapAngle(yaw - Player.yaw) * k;
      Player.pitch += (clamp(pitch, -1.2, 1.2) - Player.pitch) * k;
    }
  },

  // ---------- CRT face ----------
  drawScreen(t) {
    const c = this.screenCtx, W = 128, H = 96, U = this.usher, C = CAST_COLORS, MO = this.monitor;
    c.setTransform(this.screenCanvas.width / W, 0, 0, this.screenCanvas.height / H, 0, 0);   // drawn in 128 x 96 units
    // a dead screen (the Intake before you walk in): black glass; then the switch-on - a white line that
    // opens into rolling static before his face settles
    if (MO.active && !MO.on && Game.stage === MO.stage) { c.fillStyle = 'rgb(4,5,6)'; c.fillRect(0, 0, W, H); return; }
    if (MO.active && MO.onT < 0.55 && Game.stage === MO.stage) {
      c.fillStyle = 'rgb(4,5,6)'; c.fillRect(0, 0, W, H);
      const k = MO.onT / 0.55, h = Math.max(1, k * k * H);
      c.fillStyle = 'rgb(230,235,240)'; c.fillRect(0, (H - h) / 2, W, Math.min(h, 2 + k * 6));
      return;
    }
    c.fillStyle = C.screenBg; c.fillRect(0, 0, W, H);
    // his own faces (the player's eye pictures), alive and changing channel; the drawn eye below until they load
    if (typeof HarlanTV !== 'undefined' && HarlanTV.ready) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      HarlanTV.draw(c, 0, 0, this.screenCanvas.width, this.screenCanvas.height, U);
      return;
    }
    const cx = 64 + Math.sin(t * 0.7) * 2, cy = 50;
    const open = 1 - U.blink;
    // almond-shaped eye
    c.save();
    c.beginPath();
    c.ellipse(cx, cy, 44, 26 * open + 1, 0, 0, Math.PI * 2);
    c.clip();
    const g = c.createRadialGradient(cx, cy, 4, cx, cy, 46);
    g.addColorStop(0, C.sclera); g.addColorStop(1, C.static);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const ix = cx + U.eyeX * 18, iy = cy - U.eyeY * 8;
    // bloodshot veins creeping in from the corners
    c.strokeStyle = C.vein; c.lineWidth = 1;
    for (let k = 0; k < 9; k++) {
      const sx0 = k % 2 ? cx - 46 : cx + 46, sy0 = cy - 14 + (k * 7) % 28;
      c.beginPath(); c.moveTo(sx0, sy0);
      c.quadraticCurveTo((sx0 + ix) / 2 + Math.sin(k * 3) * 6, (sy0 + iy) / 2 + Math.cos(k * 2) * 8, ix + (sx0 > ix ? 20 : -20), iy + Math.sin(k) * 8);
      c.stroke();
    }
    c.fillStyle = C.iris; c.beginPath(); c.arc(ix, iy, 17, 0, Math.PI * 2); c.fill();
    c.strokeStyle = C.screenBg; c.lineWidth = 1;
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; c.beginPath(); c.moveTo(ix + Math.cos(a) * 8, iy + Math.sin(a) * 8); c.lineTo(ix + Math.cos(a) * 16, iy + Math.sin(a) * 16); c.stroke(); }
    c.fillStyle = C.pupil; c.beginPath(); c.arc(ix, iy, 7 + Math.sin(t * 3) * 1.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = C.sclera; c.fillRect(ix - 9, iy - 9, 4, 4);
    c.restore();
    // scanlines + rolling band
    c.fillStyle = 'rgba(0,0,0,0.35)';
    for (let y = 0; y < H; y += 2) c.fillRect(0, y, W, 1);
    c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(0, (t * 30) % H, W, 6);
  },

  // ---------- rendering ----------
  submit(vis) {
    // (Harlan Smithers has no body - he lives in the screens)
    if (vis[this.doll.sector]) this.submitDoll();
    if (this.monitor.active && vis[this.monitor.sector] && this.screen) this.submitMonitor();
    this.submitHarlanScreens(vis);
    if (!this.plush.hidden && vis[this.plush.sector]) this.submitPlush();
  },

  // local (x right, y up, z back) -> world for a root at p with yaw
  pt(out, p, yaw, x, y, z) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    out[0] = p[0] + x * c + z * s; out[1] = p[1] + y; out[2] = p[2] - x * s + z * c;
    return out;
  },

  submitUsher() {
    const U = this.usher, R = RenderQueue, p = U.pos, yaw = U.yaw;
    const sw = Math.sin(U.sway * 1.3) * 0.03, jit = U.glitch > 0 ? (gameRng() - 0.5) * 0.12 : 0;
    const a = this.tmp, b = this.tmp2;
    // spindly legs under the robe: thigh, shin, splayed claw toes
    for (const sx of [-1, 1]) {
      this.pt(a, p, yaw, sx * 0.16, 0.95, 0.05); this.pt(b, p, yaw, sx * 0.24, 0.5, -0.12);
      R.seg('cylLow', MAT.steel, a, b, 0.035);
      R.trs('sphereLow', MAT.steel, b[0], b[1], b[2], 0, 0, 0, 0.05, 0.05, 0.05);
      this.pt(a, p, yaw, sx * 0.22, 0.06, -0.02);
      R.seg('cylLow', MAT.steel, b, a, 0.028);
      for (let k = -1; k <= 1; k++) { this.pt(b, p, yaw, sx * 0.22 + k * 0.07, 0.01, -0.2); R.seg('cone', MAT.steel, a, b, 0.016); }
      this.pt(b, p, yaw, sx * 0.22, 0.02, 0.12); R.seg('cone', MAT.steel, a, b, 0.014);
    }
    // sculpted robe with a frayed hem, plus hanging strips that sway
    let it = R.push('us_robe', MAT.canvas);
    if (it) M4.compose(it.model, p[0] + jit, p[1], p[2], yaw, 0, Math.sin(U.sway * 0.8) * 0.015, 1, 1, 1);
    for (let i = 0; i < 14; i++) {
      const ang = i / 14 * Math.PI * 2, len = 0.35 + ((i * 37) % 11) / 22;
      const hx = Math.cos(ang) * 0.46, hz = Math.sin(ang) * 0.4;
      this.pt(a, p, yaw, hx, 0.5, hz);
      this.pt(b, p, yaw, hx * 1.08 + Math.sin(U.sway * 2 + i) * 0.03, 0.5 - len, hz * 1.08);
      it = R.push('box', MAT.canvas);
      if (it) { M4.segment(it.model, b, a, 1); it.model[0] *= 0.07; it.model[1] *= 0.07; it.model[2] *= 0.07; it.model[8] *= 0.012; it.model[9] *= 0.012; it.model[10] *= 0.012; M4.multiply(it.model, it.model, _cast.boxUp); }
    }
    // shoulders + arms: long black machine arms with clawed hands
    for (const sx of [-1, 1]) {
      this.pt(a, p, yaw, sx * 0.3, 1.85, 0.02);
      R.trs('sphereLow', MAT.canvas, a[0], a[1], a[2], yaw, 0, 0, 0.17, 0.14, 0.17);
      const reach = sx < 0 ? 0.25 + Math.sin(U.sway) * 0.05 : 0.05;
      this.pt(b, p, yaw, sx * 0.52, 1.35 + sw, -0.18 - reach);
      R.seg('cylLow', MAT.steel, a, b, 0.032);
      R.trs('sphereLow', MAT.steel, b[0], b[1], b[2], 0, 0, 0, 0.045, 0.045, 0.045);
      const elbow = V3.copy(_cast.e, b);
      this.pt(a, p, yaw, sx * 0.5, 0.9 + sw, -0.35 - reach * 1.6);
      R.seg('cylLow', MAT.steel, elbow, a, 0.026);
      for (let k = 0; k < 4; k++) {
        const fx = sx * 0.5 + (k - 1.5) * 0.035, fz = -0.42 - reach * 1.6;
        this.pt(b, p, yaw, fx, 0.72 + sw + Math.abs(k - 1.5) * 0.03, fz - 0.06);
        R.seg('cone', MAT.steel, a, b, 0.012);
      }
    }
    // hood with a peaked back, the CRT face recessed in the opening
    const hy = U.headYaw + yaw;
    // sculpted hood; the CRT sits in its opening inside a steel bezel
    this.pt(a, p, yaw, 0, 2.2, 0.02);
    M4.compose(this.m2, a[0] + jit, a[1], a[2], hy, 0.08, 0, 1, 1, 1);
    it = R.push('us_hood', MAT.canvas); if (it) it.model.set(this.m2);
    V3.set(this.local, 0, -0.03, -0.16); M4.transformPoint(b, this.m2, this.local);
    R.trs('box', MAT.steel, b[0], b[1], b[2], hy, 0.08, 0, 0.36, 0.28, 0.12);
    V3.set(this.local, 0, -0.03, -0.225); M4.transformPoint(b, this.m2, this.local);
    M4.compose(this.m, b[0], b[1], b[2], hy, 0.08, 0, 0.31, 0.23, 1);
    AssetQueue.push(this.screen, this.m, false);
  },

  submitDoll() {
    const D = this.doll, R = RenderQueue, p = D.pos, yaw = D.yaw;
    const a = this.tmp, b = this.tmp2;
    if (!Sculpt.ready('mg_body')) return;
    // her old dress always; down in the Deep Works she hides under a navy hooded cloak
    const hooded = Game.stage >= 5 && Game.stage <= 10;
    let it = R.push('mg_body', MAT.paint);
    if (it) { M4.compose(it.model, p[0], p[1], p[2], yaw, 0, 0, 1, 1, 1); it.tint[0] = 0.72; it.tint[1] = 0.84; it.tint[2] = 0.84; }
    if (hooded && Sculpt.ready('mg_cape')) { it = R.push('mg_cape', MAT.furBlue); if (it) { M4.compose(it.model, p[0], p[1], p[2], yaw, 0, 0, 1, 1, 1); it.tint[0] = 0.85; it.tint[1] = 0.92; it.tint[2] = 1.15; } }
    // her gold-orange wind-up key between the shoulder blades, turning slowly
    this.pt(a, p, yaw, 0, 0.4, 0.13);
    M4.compose(this.m, a[0], a[1], a[2], yaw, Math.PI / 2, Game.time * 0.8, 1, 1, 1);
    it = R.push('cylLow', MAT.copper); if (it) { M4.compose(it.model, a[0], a[1], a[2], yaw, Math.PI / 2, 0, 0.012, 0.09, 0.012); it.tint[0] = 1.3; it.tint[1] = 1.0; it.tint[2] = 0.45; }
    this.pt(b, p, yaw, 0, 0.4, 0.22);
    for (const s of [-1, 1]) { const bw = R.trs('torus', MAT.copper, b[0], b[1], b[2], yaw + Math.PI / 2, Game.time * 0.8 + s * 0.9, 0, 0.035, 0.3, 0.035, false); if (bw) { bw.tint[0] = 1.3; bw.tint[1] = 1.0; bw.tint[2] = 0.45; } }
    // sculpted head turns on the neck
    const hy = yaw + D.headYaw, hp = D.headPitch;
    // a big doll head on a slim little body
    this.pt(a, p, yaw, 0, 0.7, 0.03);
    M4.compose(this.m, a[0], a[1], a[2], hy, hp, 0.08, 1.24, 1.24, 1.24);
    it = R.push('mg_head', MAT.porcelain);
    if (it) it.model.set(this.m);
    if (hooded && Sculpt.ready('mg_hood')) { it = R.push('mg_hood', MAT.furBlue); if (it) { it.model.set(this.m); it.tint[0] = 0.85; it.tint[1] = 0.92; it.tint[2] = 1.15; } }
    // her LEFT eye: a realistic glass doll eye - white, a painted teal iris (no glow), a dark pupil and a
    // hard glint; the lid closes on blinks. The RIGHT socket stays an empty black void.
    const bl = 1 - D.blink * 0.9;
    const EL = (x, y, z) => { V3.set(this.local, x, y, z); return M4.transformPoint(b, this.m, this.local); };
    EL(-0.05, 0.013, -0.108);
    R.trs('sphere', MAT.porcelain, b[0], b[1], b[2], hy, hp, 0.08, 0.034, 0.034 * bl, 0.026, false);
    EL(-0.05, 0.013, -0.132);
    it = R.trs('sphere', MAT.porcelain, b[0], b[1], b[2], hy, hp, 0.08, 0.02, 0.02 * bl, 0.006, false);
    if (it) { it.tint[0] = 0.22; it.tint[1] = 0.7; it.tint[2] = 0.68; }   // painted teal iris, no glow
    V3.copy(D.eyePos, b);
    EL(-0.05, 0.013, -0.137);
    R.trs('sphereLow', MAT.rubber, b[0], b[1], b[2], hy, hp, 0.08, 0.008, 0.008 * bl, 0.003, false);
    EL(-0.058, 0.022, -0.14);
    it = R.trs('sphereLow', MAT.porcelain, b[0], b[1], b[2], 0, 0, 0, 0.004 * bl, 0.004 * bl, 0.004, false);
    if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 1.6; }
  },

  // where the needle staff is this frame (also used by the socket check)
  poseStaff() {
    const P = this.plush, p = P.pos, yaw = P.yaw, S = PLUSH_SCALE, st = this.staff, sk = this.plushSocket;
    if (P.mode === 'STAFF') {
      // swinging it like a bat, two-handed in his left paw: raised high, then whipped forward and down
      const a = (P.swingT || 0) > 0 ? 0.35 + (1 - P.swingT / 0.5) * 1.9 : 0.4, fx = -Math.sin(yaw), fz = -Math.cos(yaw), LEN = 1.4 * S;
      this.pt(st.paw, p, yaw, -0.55 * S, 1.2 * S, -0.15 * S);
      const vx = fx * Math.sin(a), vy = Math.cos(a), vz = fz * Math.sin(a);
      V3.set(st.dir, -vx, -vy, -vz);
      V3.set(st.top, st.paw[0] + vx * 0.95 * S, st.paw[1] + vy * 0.95 * S, st.paw[2] + vz * 0.95 * S);
      V3.set(st.tip, st.top[0] + st.dir[0] * LEN, st.top[1] + st.dir[1] * LEN, st.top[2] + st.dir[2] * LEN);
      return;
    }
    const e = P.plug;
    const rx = -0.66 * S, ry = 0.78 * S, rz = -0.18 * S, qx = -0.7 * S, qy = 1.25 * S, qz = 0.25 * S;
    const swing = Math.sin(P.phase) * 0.14 * P.walk * S;
    this.pt(st.paw, p, yaw, rx + (qx - rx) * e, ry + (qy - ry) * e + Math.sin(Game.time * 1.6) * 0.012 * S, rz + (qz - rz) * e + swing);
    V3.set(this.local, sk[0] - st.paw[0], sk[1] - st.paw[1], sk[2] - st.paw[2]);
    const reach = Math.hypot(this.local[0], this.local[1], this.local[2]) || 1;
    const dx = this.local[0] / reach * e, dy = -(1 - e) + this.local[1] / reach * e, dz = this.local[2] / reach * e;
    const dl = Math.hypot(dx, dy, dz) || 1;
    V3.set(st.dir, dx / dl, dy / dl, dz / dl);
    const below = 0.6 * S * (1 - e) + reach * e, LEN = 1.4 * S;
    V3.set(st.tip, st.paw[0] + st.dir[0] * below, st.paw[1] + st.dir[1] * below, st.paw[2] + st.dir[2] * below);
    V3.set(st.top, st.tip[0] - st.dir[0] * LEN, st.tip[1] - st.dir[1] * LEN, st.tip[2] - st.dir[2] * LEN);
  },

  // the broken socket box on the shutter wall (lamp red until it is powered, then violet)
  submitSocket() {
    const P = this.plush, R = RenderQueue, sk = this.plushSocket;
    R.trs('box', MAT.rustIron, sk[0], sk[1], sk[2] - 0.04, 0, 0, 0, 0.34, 0.42, 0.12, false);
    R.trs('box', MAT.hazard, sk[0], sk[1] + 0.25, sk[2] - 0.035, 0, 0, 0, 0.34, 0.06, 0.12, false);
    R.trs('box', MAT.rubber, sk[0], sk[1], sk[2] + 0.025, 0, 0, 0, 0.16, 0.16, 0.02, false);
    const it = R.trs('sphereLow', MAT.screen, sk[0] + 0.12, sk[1] + 0.15, sk[2] + 0.03, 0, 0, 0, 0.025, 0.025, 0.02, false);
    if (it) { const on = P.plugState >= 2 && P.plugState !== 3; it.emis[0] = on ? 0.5 * P.eyeGlow : 0.9; it.emis[1] = on ? 0.08 : 0.05; it.emis[2] = on ? 1.0 * P.eyeGlow : 0.03; }
  },
  // Morsel's plug staff (from top to plug end): a scuffed baseball on top, a dark collar, a knurled steel grip,
  // red and yellow wires wrapped round it and running down to a navy battery pack strapped on with gold-orange
  // tape, a grey lower shaft, and a black plug with two copper prongs at the bottom
  drawStaff(top, tip, S) {
    const R = RenderQueue, A = _cast.a || (_cast.a = V3.create()), B = _cast.b || (_cast.b = V3.create()), d = _cast.d || (_cast.d = V3.create()), side = _cast.s || (_cast.s = V3.create());
    V3.sub(d, tip, top); const L = V3.len(d) || 1; V3.scale(d, d, 1 / L);
    // a sideways vector (for the battery pack and the prongs)
    side[0] = d[2]; side[1] = 0; side[2] = -d[0]; if (Math.hypot(side[0], side[2]) < 0.2) V3.set(side, 1, 0, 0); V3.normalize(side, side);
    const at = (t, out, off) => { V3.addScaled(out, top, d, t * L); if (off) V3.addScaled(out, out, side, off); return out; };
    const seg = (mesh, mat, t0, t1, r, col, off) => { at(t0, A, off); at(t1, B, off); const it = mesh === 'box' ? R.segBox(mat, A, B, r) : R.seg(mesh, mat, A, B, r); if (it && col) { it.tint[0] = col[0]; it.tint[1] = col[1]; it.tint[2] = col[2]; } return it; };
    // the baseball, with a red stitched seam round it
    at(-0.01, A);
    let it = R.trs('sphere', MAT.porcelain, A[0], A[1], A[2], 0, 0, 0, 0.085 * S, 0.085 * S, 0.085 * S);
    if (it) { it.tint[0] = 1.25; it.tint[1] = 1.2; it.tint[2] = 1.1; }
    for (const tilt of [0.5, -0.5]) { V3.set(B, Math.sin(tilt), 0.3, Math.cos(tilt)); V3.normalize(B, B); const sm = R.push('torus', MAT.clothWine, false); if (sm) { ringMatrix(sm.model, A, B, 0.083 * S); sm.model[4] *= 0.25; sm.model[5] *= 0.25; sm.model[6] *= 0.25; sm.tint[0] = 2.2; sm.tint[1] = 0.4; sm.tint[2] = 0.4; } }
    seg('cyl', MAT.rubber, 0.03, 0.07, 0.04 * S);
    // the knurled grip: dark steel with tight ridges
    seg('cyl', MAT.steel, 0.07, 0.34, 0.032 * S, [0.45, 0.45, 0.5]);
    for (let k = 0; k < 9; k++) { at(0.09 + k * 0.028, A); const r = R.push('torus', MAT.steel, false); if (r) { ringMatrix(r.model, A, d, 0.034 * S); r.model[4] *= 0.3; r.model[5] *= 0.3; r.model[6] *= 0.3; r.tint[0] = r.tint[1] = r.tint[2] = 0.4; } }
    // wires wrapped round below the grip, then running down to the battery
    for (const [t, col] of [[0.35, [2.0, 0.25, 0.2]], [0.37, [2.0, 1.6, 0.25]], [0.39, [2.0, 0.25, 0.2]]]) { at(t, A); const w = R.push('torus', MAT.rubber, false); if (w) { ringMatrix(w.model, A, d, 0.036 * S); w.model[4] *= 0.4; w.model[5] *= 0.4; w.model[6] *= 0.4; w.tint[0] = col[0]; w.tint[1] = col[1]; w.tint[2] = col[2]; } }
    seg('cylLow', MAT.rubber, 0.3, 0.46, 0.008 * S, [2.0, 0.25, 0.2], 0.045 * S);
    seg('cylLow', MAT.rubber, 0.32, 0.47, 0.008 * S, [2.0, 1.6, 0.25], 0.055 * S);
    // the shaft runs on through the battery pack
    seg('cyl', MAT.steel, 0.34, 0.86, 0.026 * S, [0.85, 0.86, 0.9]);
    // the battery pack: a navy box strapped to the shaft with gold-orange tape
    seg('box', MAT.rubber, 0.42, 0.62, 0.075 * S, [0.4, 0.55, 1.1], 0.04 * S);
    for (const t of [0.46, 0.58]) seg('box', MAT.paint, t, t + 0.025, 0.08 * S, [1.3, 1.0, 0.4], 0.035 * S);
    // the plug: a black rubber body, a copper collar and two flat copper prongs
    seg('cyl', MAT.rubber, 0.86, 0.96, 0.042 * S);
    seg('cyl', MAT.copper, 0.85, 0.87, 0.045 * S, [1.4, 1.0, 0.5]);
    for (const o of [-0.016, 0.016]) seg('box', MAT.copper, 0.96, 1.04, 0.01 * S, [1.5, 1.1, 0.5], o * S);
  },
  // MR. MORSEL'S ACTS: little performances laid over the way he stands and walks. Each gives, for its time t (and k,
  // t as a fraction), where his two paws are (l, r: x y z in his own units; the shoulders are at 0.42, 1.33), and what
  // the rest of him does: hop, spin, lean (forward -), roll, side, sq (stretch +, squash -), hy hp hr (the head)
  ACTS: {
    // --- on his own time
    jig: [3.6, (t, q) => { const b = t * 5.2, u = Math.sin(b), h = Math.abs(Math.cos(b)); q.side = u * 0.16; q.hop = h * 0.13; q.sq = h * 0.1 - 0.05; q.roll = -u * 0.17; q.hr = u * 0.25; q.l = [-0.75, 1.15 + u * 0.55, -0.12]; q.r = [0.75, 1.15 - u * 0.55, -0.12]; if (t > 2.5) { q.spin = smoothstep(2.5, 3.3, t) * Math.PI * 2; q.l = [-0.95, 1.4, 0]; q.r = [0.95, 1.4, 0]; } }],
    stretch: [3.0, (t, q) => { const u = smoothstep(0, 1.1, t) * (1 - smoothstep(1.9, 2.3, t)), w = t > 2.2 ? Math.sin(t * 46) * (1 - smoothstep(2.3, 3, t)) : 0; q.l = [-0.5 + 0.1 * u, 0.7 + 1.45 * u, -0.05]; q.r = [0.5 - 0.1 * u, 0.7 + 1.45 * u, -0.05]; q.sq = 0.1 * u; q.lean = 0.16 * u; q.hp = 0.4 * u; q.roll = w * 0.05; q.hr = w * 0.12; }],
    box: [3.4, (t, q) => { const n = [0.5, 0.85, 1.4, 1.75, 2.35], pn = i => { const d = t - n[i]; return d > 0 && d < 0.3 ? Math.sin(d / 0.3 * Math.PI) : 0; }, L = Math.max(pn(0), pn(2)), R = Math.max(pn(1), pn(3)), H = pn(4); q.hop = Math.abs(Math.sin(t * 9)) * 0.05; q.lean = -0.12; q.spin = (R - L) * 0.4 + H * 0.9; q.l = [-0.24 + 0.14 * L, 1.32 + 0.06 * L, -0.42 - 0.62 * L]; q.r = [0.24 - 0.14 * R - 0.3 * H, 1.32 + 0.06 * R + 0.35 * H, -0.42 - 0.62 * R - 0.35 * H]; q.hp = -0.14; q.side = Math.sin(t * 4.5) * 0.06; }],
    flex: [2.6, (t, q) => { const u = smoothstep(0.1, 0.5, t), v = Math.sin(Math.max(0, t - 0.6) * 9) * 0.05; q.l = [-0.72, 1.5 + 0.25 * u + v, -0.1]; q.r = [0.72, 1.5 + 0.25 * u - v, -0.1]; q.sq = 0.05 * u; q.lean = 0.1; q.hy = Math.sin(t * 2.4) * 0.55; q.hp = 0.16; q.roll = v * 1.4; }],
    lookout: [3.4, (t, q) => { const u = Math.sin((t - 0.4) * 1.9); q.r = [0.2, 1.93, -0.36]; q.l = [-0.44, 0.92, -0.18]; q.lean = -0.18; q.hy = u * 0.75; q.spin = u * 0.3; q.sq = 0.05; q.hp = 0.05; }],
    belly: [2.4, (t, q) => { const u = Math.sin(t * 13); q.l = [-0.2, 0.92 + u * 0.07, -0.46 - Math.max(0, u) * 0.08]; q.r = [0.2, 0.92 - u * 0.07, -0.46 - Math.max(0, -u) * 0.08]; q.lean = 0.1; q.sq = -0.02 + Math.abs(u) * 0.03; q.hr = Math.sin(t * 3) * 0.12; q.hp = 0.1; }],
    dust: [2.4, (t, q) => { const u = Math.sin(t * 15), a = t < 1.2; q.r = a ? [-0.32, 1.2 + u * 0.12, -0.32] : [0.4, 0.75 + u * 0.1, -0.36]; q.l = a ? [-0.62, 0.95, -0.15] : [0.18, 1.2 + u * 0.12, -0.4]; q.hy = a ? 0.55 : -0.45; q.hp = -0.3; q.roll = a ? 0.05 : -0.05; }],
    sneeze: [2.3, (t, q) => { const u = smoothstep(0.1, 1.1, t) * (t < 1.2 ? 1 : 0), z = t > 1.2 ? Math.exp(-(t - 1.2) * 5) : 0; q.lean = 0.2 * u - 0.5 * z; q.hp = 0.5 * u - 0.7 * z; q.sq = 0.07 * u - 0.13 * z; q.hop = 0.1 * z; const y = 1.5 + 0.12 * u - 0.1 * z; q.l = [-0.15, y, -0.42]; q.r = [0.15, y, -0.42]; }],
    // --- the animal in him
    shake: [1.9, (t, q) => { const u = smoothstep(0, 0.2, t) * (1 - smoothstep(1.2, 1.9, t)), w = Math.sin(t * 34) * u; q.roll = w * 0.15; q.hr = -w * 0.38; q.spin = w * 0.12; q.lean = -0.12 * u; q.sq = -0.05 * u; q.lid = u; q.l = [-0.66 - w * 0.1, 0.72, -0.1]; q.r = [0.66 - w * 0.1, 0.72, -0.1]; }],
    sniff: [3.4, (t, q) => { const u = Math.sin(t * 2.1); q.lean = -0.36; q.sq = -0.08; q.hp = -0.05 + Math.abs(Math.sin(t * 15)) * 0.07; q.hy = u * 0.6; q.spin = u * 0.35; q.side = u * 0.1; q.l = [-0.5, 0.6, -0.42]; q.r = [0.5, 0.6, -0.42]; }],
    pounce: [2.7, (t, q) => { const c = smoothstep(0, 0.4, t) * (1 - smoothstep(1.35, 1.45, t)), j = t > 1.4 && t < 2.0 ? Math.sin((t - 1.4) / 0.6 * Math.PI) : 0, land = t > 2.0 ? Math.exp(-(t - 2.0) * 7) : 0; q.sq = -0.16 * c + 0.12 * j - 0.14 * land; q.lean = -0.3 * c - 0.12 * j; q.roll = Math.sin(t * 19) * 0.07 * c; q.hop = 0.42 * j; q.hp = 0.25 * c; const y = 0.72 + 1.0 * j, z = -0.42 - 0.3 * j; q.l = [-0.34, y, z]; q.r = [0.34, y, z]; }],
    wash: [3.6, (t, q) => { const u = Math.sin(t * 6.4), d = 0.5 + 0.5 * u; q.r = [0.2 - 0.06 * d, 1.62 + 0.34 * d, -0.42 + 0.12 * d]; q.l = [-0.36, 0.95, -0.36]; q.hp = -0.14 + 0.1 * u; q.hr = -0.22 - 0.08 * u; q.hy = 0.12; q.lid = 0.55 + 0.45 * d; q.sq = -0.05; q.lean = 0.03; }],
    curious: [2.6, (t, q) => { const u = smoothstep(0.1, 0.32, t) - 2 * smoothstep(1.2, 1.42, t) * (t < 2.3 ? 1 : 0.5); q.hr = 0.42 * u; q.hp = 0.08; q.lean = -0.13; q.l = [-0.34, 1.02, -0.38]; q.r = [0.34, 1.02, -0.38]; q.sq = 0.03; }],
    growl: [9, (t, q) => { const w = Math.sin(t * 31) * 0.012; q.lean = -0.27; q.sq = -0.07 + w; q.hp = 0.2; q.hr = w * 2; q.hy = Math.sin(t * 1.4) * 0.16; q.side = w; q.l = [-0.56, 0.98, -0.5 + w * 3]; q.r = [0.56, 0.98, -0.5 - w * 3]; }],
    // --- with what he is saying
    shrug: [1.6, (t, q) => { const u = Math.sin(clamp(t / 1.5, 0, 1) * Math.PI); q.l = [-0.86, 0.85 + 0.35 * u, -0.3]; q.r = [0.86, 0.85 + 0.35 * u, -0.3]; q.sq = 0.04 * u; q.hr = 0.3 * u; q.hp = 0.08; }],
    point: [1.8, (t, q) => { const j = t > 0.25 && t < 1.3 ? Math.sin(t * 16) * 0.05 : 0; q.r = [0.34, 1.42 + j, -0.98]; q.l = [-0.52, 0.95, 0.05]; q.lean = -0.14; q.spin = 0.25; q.hy = -0.15; }],
    alarm: [1.5, (t, q) => { const h = Math.max(0, Math.sin(clamp(t / 0.42, 0, 1) * Math.PI)), w = Math.sin(t * 24) * 0.07; q.hop = 0.22 * h; q.sq = 0.1 * h - 0.05 * (t > 0.42 ? Math.exp(-(t - 0.42) * 9) : 0); q.l = [-0.7, 1.95 + w, -0.15]; q.r = [0.7, 1.95 - w, -0.15]; q.hp = 0.12; }],
    hush: [2.0, (t, q) => { q.r = [0.05, 1.56, -0.5]; q.l = [-0.5, 0.95, -0.42 + Math.sin(t * 8) * 0.03]; q.lean = -0.24; q.sq = -0.07; q.hy = Math.sin(t * 3.1) * 0.3; q.hp = 0.12; }],
    heart: [2.4, (t, q) => { q.r = [-0.08, 1.16 + Math.sin(t * 2.6) * 0.02, -0.4]; q.l = [-0.5, 0.72, -0.16]; q.hp = -0.24; q.hr = 0.16; q.lean = -0.06; q.sq = -0.02; }],
    hips: [2.4, (t, q) => { q.l = [-0.46, 0.92, -0.04]; q.r = [0.46, 0.92, -0.04]; q.lean = 0.09; q.hp = 0.12 - Math.abs(Math.sin(t * 7)) * 0.1; q.hop = Math.max(0, Math.sin(t * 8)) * 0.02; q.hr = -0.12; }],
    // --- something happened
    cheer: [2.6, (t, q) => { const b = t * 6.2, h = Math.abs(Math.sin(b)); q.hop = h * 0.3; q.sq = h * 0.12 - 0.08 * (1 - h); q.l = [-0.62, 1.55 + h * 0.5, -0.1]; q.r = [0.62, 1.55 + h * 0.5, -0.1]; q.spin = smoothstep(1.5, 2.1, t) * Math.PI * 2; q.hp = 0.2; }],
    cower: [9, (t, q) => { const w = Math.sin(t * 43) * 0.02, pk = smoothstep(2.4, 2.7, t % 4.2) * (1 - smoothstep(3.5, 3.8, t % 4.2)); q.l = [-0.17, 1.72, -0.4]; q.r = [0.17 + pk * 0.2, 1.72 - pk * 0.22, -0.4]; q.sq = -0.13; q.lean = -0.16; q.roll = w; q.side = w * 0.6; q.hp = -0.18 + pk * 0.2; q.hy = pk * 0.35; }],
    panic: [9, (t, q) => { const u = Math.sin(t * 17); q.l = [-0.55, 1.95 + u * 0.2, -0.2]; q.r = [0.55, 1.95 - u * 0.2, -0.2]; q.lean = -0.2; q.hy = Math.sin(t * 5) * 0.35; q.hp = 0.15; }],
    // --- on the march: arms out like wings, banking
    plane: [3.0, (t, q) => { const u = Math.sin(t * 4.2); q.l = [-1.0, 1.36 + u * 0.24, 0.05]; q.r = [1.0, 1.36 - u * 0.24, 0.05]; q.roll = -u * 0.24; q.side = u * 0.1; q.lean = -0.14; q.hr = u * 0.2; q.hop = 0.03; }],
    skip: [2.2, (t, q) => { const h = Math.abs(Math.sin(t * 7)); q.hop = h * 0.15; q.sq = h * 0.07 - 0.03; q.spin = smoothstep(0.9, 1.5, t) * Math.PI * 2; q.l = [-0.8, 1.25 + h * 0.2, 0]; q.r = [0.8, 1.25 + h * 0.2, 0]; q.hp = 0.1; }]
  },
  act(P, name) { const A = this.ACTS[name]; if (A) P.act = { name, t: 0, d: A[0], f: A[1] }; },
  // picks what he does now and eases every part of him toward it (never a snap from one act to the next)
  plushAct(P, dt, still, D) {
    const q = {}, o = P.pose || (P.pose = { hop: 0, spin: 0, lean: 0, roll: 0, side: 0, sq: 0, hy: 0, hp: 0, hr: 0, w: 0, l: [-0.6, 0.62, -0.06], r: [0.62, 0.6, -0.12] }), T = Game.time;
    const free = still > 0.6 || P.walk > 0.05, says = D && D.speaker === 'THIMBLE';
    const M = typeof Monster !== 'undefined' ? Monster : null, near = M && M.active && M.visible && !M.inVent && V3.dist(M.pos, P.pos) < 13;
    if (near && free) { const w = P.walk > 0.35 ? 'panic' : 'cower'; if (!P.act || P.act.name !== w) this.act(P, w); }
    else if (M && M.active && M.visible && !M.inVent && free && P.walk < 0.35 && V3.dist(M.pos, P.pos) < 22) { if (!P.act || P.act.name !== 'growl') this.act(P, 'growl'); }
    else if (P.act && /panic|cower|growl/.test(P.act.name)) P.act = null;
    else if (says) {
      // the gesture goes with the words: chosen as the line starts, then another every few seconds of a long one
      if (P.line !== D) { P.line = D; P.lineT = 0; P.lineN = 0; }
      P.lineT -= dt;
      if (P.lineT <= 0 && free && P.walk < 0.4) {
        const x = D.text, n = P.lineN++;
        const a = n > 0 ? ['shrug', 'hips', 'point', 'belly'][(n + x.length) % 4] : /whisper|quiet|shh|hush/i.test(x) ? 'hush' : /sorry|miss(ed)? |friend|promise|thank|family|remember/i.test(x) ? 'heart' : /over there|that way|look|up there|this way|see that|behind/i.test(x) ? 'point' : /ha!|yes!|did it|got it|attaboy|nice/i.test(x) ? 'cheer' : /!/.test(x) ? 'alarm' : /\?/.test(x) ? (x.length % 2 ? 'curious' : 'shrug') : ['hips', 'point', 'belly', 'shrug', null][x.length % 5];
        if (a) this.act(P, a); P.lineT = 3.1;
      }
    } else {
      P.line = null;
      // the job sheet has moved on: that calls for a cheer
      if (UI.objective !== P.obj) { if (P.obj && free) this.act(P, 'cheer'); P.obj = UI.objective; P.nextAct = 7; }
      P.nextAct = (P.nextAct === undefined ? 4 : P.nextAct) - dt;
      if (!P.act && P.nextAct <= 0 && free) {
        const L = P.walk > 0.5 ? ['plane', 'skip'] : ['jig', 'sniff', 'lookout', 'shake', 'box', 'wash', 'stretch', 'pounce', 'belly', 'curious', 'flex', 'shake', 'dust', 'sneeze', 'sniff']; let i = Math.floor(gameRng() * L.length); if (L[i] === P.lastAct) i = (i + 1) % L.length;
        P.lastAct = L[i]; this.act(P, L[i]); P.nextAct = (P.walk > 0.5 ? 9 : 5) + gameRng() * 5;
      }
    }
    const A = P.act; let on = 0;
    if (A) {
      A.t += dt; const walkAct = A.name === 'plane' || A.name === 'skip' || A.name === 'panic';
      if (A.t >= A.d || !free || (!walkAct && A.name !== 'cheer' && P.walk > 0.6)) P.act = null;
      else { A.f(A.t, q); on = 1; }
    }
    // (a whole turn ends where it began)
    if (!q.spin && Math.abs(o.spin) > Math.PI) o.spin -= Math.PI * 2 * Math.sign(o.spin);
    const k = Math.min(1, dt * 15), k2 = Math.min(1, dt * 9);
    for (const c of ['hop', 'spin', 'lean', 'roll', 'side', 'sq']) o[c] += ((q[c] || 0) - o[c]) * (c === 'spin' ? k2 * 1.4 : k);
    for (const c of ['hy', 'hp', 'hr']) o[c] += ((q[c] || 0) - o[c]) * k2;
    // (his mouth stays sewn shut unless he means it: a grin when he is showing off, a snarl, a yawn, a sneeze)
    const an = on && P.act ? P.act.name : '', at = P.act ? P.act.t : 0;
    o.lid = q.lid || 0; o.mouth = /cheer|jig|flex|growl|pounce|plane/.test(an) ? 1 : an === 'panic' || (an === 'stretch' && at > 0.7 && at < 2.1) || (an === 'sneeze' && at > 0.5 && at < 1.5) ? 2 : 0;
    o.w += ((on && (q.l || q.r) ? 1 : 0) - o.w) * k2;
    if (q.l) for (let i = 0; i < 3; i++) o.l[i] += (q.l[i] - o.l[i]) * k; if (q.r) for (let i = 0; i < 3; i++) o.r[i] += (q.r[i] - o.r[i]) * k;
    return o;
  },
  submitPlush() {
    const P = this.plush, R = RenderQueue, S = PLUSH_SCALE; let p = P.pos, yaw = P.yaw;
    const a = this.tmp, b = this.tmp2, st = this.staff, sk = this.plushSocket;
    if (!Sculpt.ready('th_body')) return;
    // MR. MORSEL's own way of moving: he marches - chest out, head up, both arms swinging high in time with a
    // little hop on every step; he talks with his free paw (it comes up palm-up, then out to the side, on the
    // beats of what he is saying) and nods his words out; and stood about he fidgets - scratches his head, has a
    // good look round, rocks on his heels - one thing every few seconds
    const T = Game.time, dtD = Math.min(0.1, Math.max(0, T - (P.drawT || T))); P.drawT = T;
    const D = Dialogue.current, speaking = D && D.speaker === 'THIMBLE' && Dialogue.chars < D.text.length ? 1 : 0;
    P.spk = (P.spk || 0) + (speaking - (P.spk || 0)) * Math.min(1, dtD * 6);
    const inHand = P.plug > 0.02 || P.mode === 'SHUTTER' || P.plugState > 0 || P.mode === 'STAFF';
    const still = Math.max(0, 1 - P.walk * 3) * (inHand ? 0 : 1) * (1 - Math.min(1, P.wave * 3));
    const fu = T / 7.5, fk = Math.floor(fu), ff = (fu - fk) * 7.5, fh = Math.sin(fk * 57.3 + 1.7) * 43758.5453, kind = Math.floor((fh - Math.floor(fh)) * 3);
    const Q = this.plushAct(P, dtD, still, D), calm = 1 - Q.w;
    yaw += Q.spin; p = V3.set(this.plushP || (this.plushP = V3.create()), p[0] + Math.cos(P.yaw) * Q.side * S, p[1], p[2] - Math.sin(P.yaw) * Q.side * S);
    const env = calm * Math.min(1, ff / 0.35, Math.max(0, 2.4 - ff) / 0.35) * still * (1 - P.spk);
    const scratch = kind === 0 ? env : 0, lookRound = kind === 1 ? env : 0, rock = kind === 2 ? env : 0;
    // the breath and the march's hop; a side-to-side waddle in it (he is a plush, after all)
    const hop = Math.abs(Math.sin(P.phase));
    const bob = Math.sin(T * 1.6) * 0.012 + hop * 0.06 * P.walk + Q.hop, up = 1 + Q.sq;
    const waddle = Math.sin(P.phase) * 0.07 * P.walk;
    this.pt(a, p, yaw, 0, bob * S, 0);
    let it = R.push('th_body', MAT.furTan);
    if (it) M4.compose(it.model, a[0], a[1], a[2], yaw, 0.09 * P.walk + (1 - hop) * 0.03 * P.walk + Math.sin(ff * 4.5) * 0.05 * rock + Q.lean, waddle + Q.roll, S * (1 - Q.sq * 0.5), S * up, S * (1 - Q.sq * 0.5));
    const vs = it && R.push('th_vest', MAT.clothGreen); if (vs) { vs.model.set(it.model); vs.tint[0] = 1.08; vs.tint[1] = 0.9; vs.tint[2] = 1.25; }
    // his staff is slung across his back; it only comes into his left paw when he plugs it into something
    // arms: the left holds the staff (or hangs free while it is on his back), the right hangs relaxed and
    // waves when he greets you
    for (const sx of [-1, 1]) {
      // (the shoulders go where the body's lean, roll and stretch take them)
      const sh = 1.33 * up; this.pt(a, p, yaw, (sx * 0.42 - sh * Math.sin(Q.roll)) * S, (sh + sx * 0.42 * Math.sin(Q.roll) + bob) * S, sh * Math.sin(Q.lean) * S);
      if (sx < 0 && inHand) V3.copy(b, st.paw);
      else if (sx < 0) {
        const m = Math.sin(P.phase) * P.walk;
        const x = -0.6, y = 0.62 + Math.max(0, -m) * 0.12, z = -0.06 + m * 0.18, w = Q.w, l = Q.l;
        this.pt(b, p, yaw, (x + (l[0] - Q.roll * l[1] - x) * w) * S, (y + (l[1] * up - y) * w + bob) * S, (z + (l[2] + Q.lean * l[1] - z) * w) * S);
      } else {
        const w = Math.min(1, P.wave * 3), sw = Math.sin(T * 9) * 0.12 * w, m = -Math.sin(P.phase) * P.walk;
        // the talking paw: palm up in front of him, then out to the side, then down, a beat each
        const tb = T / 0.85, tk = Math.floor(tb), tf = Math.min(1, (tb - tk) / 0.25), sm = tf * tf * (3 - 2 * tf);
        const G = [[0.5, 1.0, -0.4], [0.78, 1.08, -0.12], [0.62, 0.72, -0.2]], g0 = G[(tk + 2) % 3], g1 = G[tk % 3];
        const tl = P.spk * still;
        let x = 0.62 - w * 0.05 + sw, y = 0.6 + w * 1.15 + Math.max(0, -m) * 0.12, z = -0.12 - w * 0.2 + m * 0.18;
        x += (g0[0] + (g1[0] - g0[0]) * sm - 0.62) * tl; y += (g0[1] + (g1[1] - g0[1]) * sm - 0.6) * tl; z += (g0[2] + (g1[2] - g0[2]) * sm + 0.12) * tl;
        // a scratch at the side of his head
        x += (0.4 - x) * scratch; y += (1.86 + Math.sin(T * 14) * 0.035 - y) * scratch; z += (-0.02 - z) * scratch;
        if (!inHand) { const w1 = Q.w * (1 - w), l = Q.r; x += (l[0] - Q.roll * l[1] - x) * w1; y += (l[1] * up - y) * w1; z += (l[2] + Q.lean * l[1] - z) * w1; }
        this.pt(b, p, yaw, x * S, (y + bob) * S, z * S);
      }
      // the paw sits 0.9 along the arm mesh
      V3.set(this.local, b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const k = 1 / 0.9;
      b[0] = a[0] + this.local[0] * k; b[1] = a[1] + this.local[1] * k; b[2] = a[2] + this.local[2] * k;
      it = R.push('th_arm', MAT.furTan);
      if (it) M4.segment(it.model, a, b, S * 0.85);
    }
    if (inHand) {
      this.drawStaff(st.top, st.tip, S);
      // a leather wrap where he grips it
      const n = st.dir;
      V3.set(a, st.paw[0] - n[0] * 0.09, st.paw[1] - n[1] * 0.09, st.paw[2] - n[2] * 0.09);
      V3.set(b, st.paw[0] + n[0] * 0.09, st.paw[1] + n[1] * 0.09, st.paw[2] + n[2] * 0.09);
      R.seg('cyl', MAT.rubber, a, b, 0.05 * S);
    } else {
      // on his back: the baseball over his right shoulder, the plug down by his left hip, held by two
      // leather loops on a strap
      const top = this.staffTop || (this.staffTop = V3.create()), tip = this.staffTip || (this.staffTip = V3.create());
      this.pt(top, p, yaw, 0.3 * S, (1.6 * up + bob) * S, (0.47 + 1.6 * Math.sin(Q.lean)) * S);
      this.pt(tip, p, yaw, -0.2 * S, (0.68 * up + bob) * S, (0.43 + 0.68 * Math.sin(Q.lean)) * S);
      this.drawStaff(top, tip, S);
      for (const t of [0.3, 0.68]) {
        V3.lerp(a, top, tip, t); V3.sub(b, tip, top); V3.normalize(b, b);
        const lp = R.push('torus', MAT.clothWine); if (lp) { ringMatrix(lp.model, a, b, 0.05 * S); lp.tint[0] = 0.7; lp.tint[1] = 0.45; lp.tint[2] = 0.3; }
      }
    }
    if ((P.plugState === 2 || P.plugState === 4) && Math.sin(Game.time * 23) > 0.6) {
      it = R.trs('sphereLow', MAT.screen, sk[0], sk[1], sk[2] + 0.05, 0, 0, 0, 0.05, 0.05, 0.05, false);
      if (it) { it.emis[0] = 0.8; it.emis[1] = 0.5; it.emis[2] = 1.6; }
    }
    // head: a friendly little tilt; the stitched smile parts into an open mouth only while he speaks
    // (held up while he marches, nodding while he talks, cocked into the scratch, turning to have a look round)
    const hy = yaw + P.headYaw * calm + Q.hy + Math.sin(ff * 2.6) * 0.65 * lookRound;
    const hp = 0.06 + Q.hp * 0.9 + 0.05 * P.walk - Math.abs(Math.sin(T * 7.5)) * 0.08 * P.spk + Math.sin(ff * 2.6 + 1) * 0.06 * lookRound;
    this.pt(a, p, yaw, (0.04 - 1.71 * Math.sin(Q.roll)) * S, (1.71 * up + bob) * S, (-0.02 + 1.71 * Math.sin(Q.lean)) * S);
    M4.compose(this.m, a[0], a[1], a[2], hy, hp, -0.14 + Math.sin(T * 1.1) * 0.03 - scratch * 0.16 + waddle * 0.4 + Q.hr + Q.roll * 0.5, S * 1.08, S, S);
    // he blinks; twice, now and then
    P.blinkT = (P.blinkT === undefined ? 2 : P.blinkT) - dtD; if (P.blinkT < -0.16) P.blinkT = gameRng() < 0.25 ? 0.12 : 1.6 + gameRng() * 3.5;
    this.morselHead(this.m, hy, { mouth: P.talking ? this.lips(T) : Q.mouth || 0, blink: P.blinkT < 0 ? Math.sin(-P.blinkT / 0.16 * Math.PI) : 0, lid: Q.lid || 0, life: 1, ears: this.morselEars(P, dtD, hop) });
  },
  // MR. MORSEL'S EARS. They say how he feels before he does: up when he is pleased or listening, laid flat back when
  // Oliver is about (from twice as far off as he starts to hide), drooping when he is sorry. They flop as he
  // marches, trail behind a turn of his head, and flick by themselves
  morselEars(P, dt, hop) {
    const E = P.ears || (P.ears = { b: [0.1, 0.1], u: [0.1, 0.2], vb: [0, 0], vu: [0, 0], fl: 2, yaw: 0 }), T = Game.time, A = P.act ? P.act.name : '';
    const M = typeof Monster !== 'undefined' ? Monster : null, md = M && M.active && !M.inVent ? V3.dist(M.pos, P.pos) : 99;
    let b = 0.14, u = 0.06, q = 0;
    if (A === 'cower' || A === 'panic') { b = 1.35; u = -0.3; q = 0.05; } else if (A === 'growl' || md < 26) { b = 1.05; u = 0.02; q = 0.012; }
    else if (A === 'heart' || A === 'hush') { b = 0.55; u = -0.6; } else if (/alarm|lookout|curious|sniff|cheer|point|pounce/.test(A)) { b = -0.2; u = 0.34; } else if (P.walk > 0.3) { b = 0.42; u = 0.02 + (0.5 - hop) * 0.35 * P.walk; }
    if (P.spk > 0.2) u += Math.sin(T * 7.5) * 0.07 * P.spk;
    const turn = wrapAngle(P.yaw + P.headYaw - E.yaw) / Math.max(dt, 0.008); E.yaw = P.yaw + P.headYaw;
    E.fl -= dt; let fi = -1; if (E.fl <= 0) { E.fl = 0.25 + gameRng() * gameRng() * 7; fi = gameRng() < 0.5 ? 0 : 1; }
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, tb = b + clamp(turn * s * 0.05, -0.35, 0.35) + Math.sin(T * 43 + i) * q, tu = u + (i ? 0.1 : 0) + Math.sin(T * 0.7 + i * 2) * 0.03;
      if (fi === i) E.vb[i] += 9;
      if (A === 'shake') E.vu[i] += Math.sin(T * 34 + i * 3) * 190 * dt;
      const h = Math.min(dt, 0.03); E.vb[i] += ((tb - E.b[i]) * 190 - E.vb[i] * 15) * h; E.vu[i] += ((tu - E.u[i]) * 170 - E.vu[i] * 12) * h;
      E.b[i] = clamp(E.b[i] + E.vb[i] * h, -0.5, 1.5); E.u[i] = clamp(E.u[i] + E.vu[i] * h, -0.95, 0.75);
    }
    return E;
  },
  // his mouth while he talks: dropping open, half shut, and closed on the odd beat, never in a steady flap
  lips(T) { const v = Math.sin(T * 19) + Math.sin(T * 11.3) * 0.7; return v > 0.25 ? 2 : v > -0.85 ? 1 : 0; },
  // his head at m (yawed hy): the mesh, both ears, and the glass eye with its lid (o: mouth 0 sewn shut / 1 grin / 2 open,
  // blink, lid, life 1-0, ears)
  morselHead(m, hy, o) {
    const R = RenderQueue, b = this.mhB || (this.mhB = V3.create()), l = this.mhL || (this.mhL = V3.create()), W = this.mhW || (this.mhW = M4.create()), S = PLUSH_SCALE;
    const mesh = ['th_head_shut', 'th_head_smile', 'th_head_talk'][o.mouth || 0];
    let it = Sculpt.ready(mesh) ? R.push(mesh, MAT.furTan) : null; if (it) it.model.set(m);
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, k = i ? 'th_ear_r' : 'th_ear_l', E = o.ears; it = Sculpt.ready(k) ? R.push(k, MAT.furTan) : null; if (!it) continue;
      M4.compose(W, s * 0.3, 0.165 - Math.max(0, E.b[i]) * 0.02, 0.03 + Math.max(0, E.b[i]) * 0.05, -s * E.b[i], 0, s * E.u[i], 1, 1, 1); M4.multiply(it.model, m, W);
    }
    const TL = (x, y, z) => { V3.set(l, x, y, z); return M4.transformPoint(b, m, l); }, ball = (mt, x, y, z, rx, ry, rz) => { TL(x, y, z); return R.trs('sphere', mt, b[0], b[1], b[2], hy, 0, 0, rx * S, ry * S, rz * S, false); };
    const X = -0.13, Y = 0.09, Z = -0.268, f = o.life;
    it = ball(MAT.porcelain, X, Y, Z, 0.083, 0.083, 0.075); if (it) { it.tint[0] = 1.12; it.tint[1] = 1.04; it.tint[2] = 0.84; }
    // the violet flower: four fat petals and a dark button
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI / 2 + 0.3, r = k < 4 ? 0.0215 : 0; it = ball(MAT.porcelain, X + Math.cos(a) * r, Y - 0.004 + Math.sin(a) * r, k < 4 ? Z - 0.068 : Z - 0.078, k < 4 ? 0.021 : 0.011, k < 4 ? 0.021 : 0.011, 0.009);
      if (it) { const d = k < 4 ? 1 : 0.35; it.tint[0] = 0.42 * d * (0.5 + 0.5 * f); it.tint[1] = 0.05 * d; it.tint[2] = 0.85 * d * (0.45 + 0.55 * f); it.emis[0] = 0.1 * f * d; it.emis[1] = 0.005 * f; it.emis[2] = 0.2 * f * d; }
    }
    it = ball(MAT.porcelain, X - 0.026, Y + 0.03, Z - 0.072, 0.009, 0.009, 0.005); if (it) it.tint[0] = it.tint[1] = it.tint[2] = 1.7;
    // the heavy lid: resting low over the top of the eye, down over all of it when he blinks
    const c = clamp(Math.max(o.blink, o.lid), 0, 1); ball(MAT.furTan, X, Y + 0.058 * (1 - c), Z + 0.012 - 0.018 * c, 0.09, 0.066 + 0.022 * c, 0.08);
  }
};
const _cast = {
  e: V3.create(),
  boxUp: (() => { const m = M4.create(); m[13] = 0.5; return m; })()
};

// =====================================================================================
// DIALOGUE: speaker-labelled lines with typewriter text and per-character voices
// =====================================================================================
const SPEAKERS = {
  MARIGOLD: { name: 'POSIE PLAYWRIGHT', color: '#e8c35a', pitch: 430, wobble: 0.1 },
  USHER: { name: 'HARLAN SMITHERS  (PA)', color: '#3fd4a8', pitch: 105, wobble: 0.04 },
  THIMBLE: { name: 'MR. MORSEL', color: '#b98cff', pitch: 170, wobble: 0.25 },
  PIP: { name: 'STARBY', color: '#7dff6a', pitch: 620, wobble: 0.15 },
  SPOOLWRIGHT: { name: 'THE EPXIRTYPE', color: '#ff3b2e', pitch: 72, wobble: 0.35 },
  // Cherubin Clara: a sweet little doll's voice through a toy voice box... and, once the mask is off, a
  // cold, clear, grown-up one (CHERUB_COLD)
  CHERUB: { name: 'CHERUBIN CLARA', color: '#f4a3a8', pitch: 560, wobble: 0.18 },
  CHERUB_COLD: { name: 'CHERUBIN CLARA', color: '#ff3b2e', pitch: 300, wobble: 0.02 },
  CUTOUT: { name: 'SAMUEL THE PARADE PAL  (RECORDING)', color: '#e8c35a', pitch: 760, wobble: 0.4 },
  STAFF: { name: 'OLD RECORDING', color: '#3fd4a8', pitch: 150, wobble: 0.08 },
  CHILD: { name: 'A CHILD  (RECORDING)', color: '#7dff6a', pitch: 520, wobble: 0.2 },
  // Scythe-Hound Samuel (experiment 1104): the tan spider-hound in the dog mask, deep and raspy
  SERAPH: { name: 'SCYTHE-HOUND SAMUEL', color: '#ff3b2e', pitch: 70, wobble: 0.5 },
  // Harlan over an old valve radio (the morgue set): the subtitles shake with the static
  RADIO: { name: 'HARLAN SMITHERS  (RADIO)', color: '#3fd4a8', pitch: 105, wobble: 0.04, jitter: 2.2 },
  // you: Rich Loveitz, who hardly ever says a word
  RICH: { name: 'RICH LOVEITZ', color: '#e8e4de', pitch: 140, wobble: 0.03 },
  // Harlan in the room with you (the stretcher, the trauma ward): no screen, no speaker
  HARLAN: { name: 'HARLAN SMITHERS', color: '#3fd4a8', pitch: 100, wobble: 0.03 },
  // Alden Prewitt, Director of Subject Welfare: an old man, hoarse and frightened (the Lower Lab)
  PREWITT: { name: 'ALDEN PREWITT', color: '#c9c0a6', pitch: 165, wobble: 0.12 },
  // (the same man with the sack on his head: his recordings are muffled by the cloth)
  PREWITT_SACK: { name: 'ALDEN PREWITT', color: '#c9c0a6', pitch: 150, wobble: 0.12 },
  // the Surgeon (the Ward's night porter): a wet whisper through his ventilator, only when he has hold of you
  SURGEON: { name: 'THE SURGEON', color: '#e8e4de', pitch: 80, wobble: 0.3, jitter: 1.2 }
};
// subtitles for damaged toys, old tapes and distorted radio jitter and pulse (the master doc: amplitude 1-3 px,
// scale pulse 2-8 Hz); living voices stay clean
SPEAKERS.CUTOUT.jitter = 1.6; SPEAKERS.STAFF.jitter = 1.0;
// Source: [ASSUMED] speaker label colours reuse documented cast/VHS palette entries (#e8c35a, #3fd4a8, #b98cff, #7dff6a, #ff3b2e).
// Spoken voices (the browser's speech synthesis), shaped per character. Stage directions in brackets are
// not read out; a "(whispering)" line is spoken softer and slower.
const VOICE_PROFILES = {
  // gentle pitch/rate shaping on the most natural voice of the right kind: extreme settings sound robotic
  THIMBLE: { pitch: 1.12, rate: 0.98, volume: 0.9, want: 'm', age: 'young' },
  MARIGOLD: { pitch: 1.3, rate: 0.9, volume: 0.85, want: 'f', age: 'young' },
  USHER: { pitch: 0.82, rate: 0.9, volume: 0.85, want: 'm', age: 'old' },
  PIP: { pitch: 1.5, rate: 1.12, volume: 0.8, want: 'f', age: 'young' },
  SPOOLWRIGHT: { pitch: 0.55, rate: 0.84, volume: 1.0, want: 'm', age: 'old' },
  // Clara: a sweet, bright little girl's voice... and the cold, clear, grown-up one under it
  CHERUB: { pitch: 1.6, rate: 1.0, volume: 0.8, want: 'f', age: 'young' },
  CHERUB_COLD: { pitch: 0.95, rate: 0.8, volume: 0.95, want: 'f', age: 'old' },
  // the cheery toy recording on the PRESS HERE cutout
  CUTOUT: { pitch: 1.75, rate: 1.12, volume: 0.8, want: 'f', age: 'young' },
  STAFF: { pitch: 0.9, rate: 0.95, volume: 0.75, want: 'm', age: 'old' },
  CHILD: { pitch: 1.55, rate: 0.95, volume: 0.7, want: 'f', age: 'young' },
  // Samuel: deep, slow and raspy, and mostly QUIET - a line marked (roaring ...) comes out at full volume
  SERAPH: { pitch: 0.1, rate: 0.72, volume: 0.5, want: 'm', age: 'old' },
  RADIO: { pitch: 0.82, rate: 0.9, volume: 0.75, want: 'm', age: 'old' },
  RICH: { pitch: 0.92, rate: 0.86, volume: 0.8, want: 'm', age: 'young' },
  HARLAN: { pitch: 0.8, rate: 0.88, volume: 0.95, want: 'm', age: 'old' },
  PREWITT: { pitch: 1.02, rate: 0.98, volume: 0.85, want: 'm', age: 'old' },
  PREWITT_SACK: { pitch: 0.96, rate: 0.98, volume: 0.75, want: 'm', age: 'old' },
  SURGEON: { pitch: 0.55, rate: 0.78, volume: 0.7, want: 'm', age: 'old' }
};
// a line whose stage direction starts with roaring / bellowing / shouting / screaming is spoken at full volume
const LOUD_LINE = /^\((roar|bellow|shout|scream)/i;
// a line whose direction says they scream or shriek (anywhere in the brackets), or that is one long AAAH: they
// really scream (SFX.voiceScream), not just say the words louder
const SCREAM_LINE = /\([^)]*\b(scream|shriek)|\bA{3,}H/i;
// the voices on the VHS tapes: Dr. Varga's logs and R&D files (calm, precise, a little tired), the founder's
// family film (warm and proud), and the orientation reel's host (bright and sing-song, as training films are)
Object.assign(SPEAKERS, {
  VARGA: { name: 'DR. ILSE VARGA  (TAPE)', color: '#3fd4a8', pitch: 200, wobble: 0.06 },
  AUGUSTUS: { name: 'AUGUSTUS MERRIWEATHER  (FILM)', color: '#e8c35a', pitch: 150, wobble: 0.08 },
  TAPE_HOST: { name: 'TRAINING TAPE', color: '#e8c35a', pitch: 330, wobble: 0.1 }
});
Object.assign(VOICE_PROFILES, {
  VARGA: { pitch: 0.98, rate: 0.9, volume: 0.9, want: 'f', age: 'old' },
  AUGUSTUS: { pitch: 0.86, rate: 0.92, volume: 0.9, want: 'm', age: 'old' },
  TAPE_HOST: { pitch: 1.22, rate: 1.04, volume: 0.85, want: 'f', age: 'young' }
});
// the Epxirtype speaks in stolen voices, hopping between them mid-sentence
const MIMIC_CAST = ['MARIGOLD', 'THIMBLE', 'USHER', 'SPOOLWRIGHT', 'SERAPH', 'CHERUB'];
// a line that is about Starby, and is not kind to him
const STARBY_ADDRESSED = /starby|that star|your star|the star|little light|night-?light|glow-?stick|plastic star/i;
const STARBY_KIND = /not a novelty|don't listen|i'm sorry|best light|a good one/i;
const STARBY_INSULT = /useless|stupid|dumb|cheap|junk|broken|novelty|toy|shut up|annoying|nightlight|bulb|piece of|trash|batteries not/i;
// before you find out who you are, nobody uses your name
function nameless(speaker, text) {
  const who = speaker === 'USHER' || speaker === 'STAFF' ? 'employee' : speaker === 'THIMBLE' ? 'bud' : speaker === 'SPOOLWRIGHT' || speaker === 'SERAPH' ? 'little worker' : speaker === 'CHERUB' || speaker === 'CHERUB_COLD' ? 'sweetie' : 'friend';
  return text.replace(/\bMr\.? Loveitz\b/g, speaker === 'USHER' ? 'employee' : who).replace(/\bR\. Loveitz\b/g, 'R. L-something').replace(/\bRichard\b/g, who).replace(/\bRich\b/g, who);
}
const VOICE_MALE = /david|mark|guy|ryan|christopher|eric|daniel|george|brian|andrew|davis|tony|fred|alex|tom|james|william|liam|oliver|thomas|arthur|male|man\b/i;
const VOICE_FEMALE = /zira|aria|jenny|sonia|libby|michelle|samantha|karen|moira|tessa|victoria|emma|ava|ana\b|susan|hazel|serena|kate|fiona|joanna|salli|kimberly|ivy|female|woman/i;
// words written one way and said another. Mr. Morsel's "I'm not a her—" is him breaking off in the middle of "hero",
// so it is said "I'm not a here—" (tools/voices/render.py keeps the same list)
const SAID_AS = [[/\bnot a her\b/gi, 'not a here']];
const saidAs = t => { for (const [a, b] of SAID_AS) t = t.replace(a, b); return t; };
const Voices = {
  ok: typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined',
  // owner: who started what is being spoken ('dialogue' or 'vhs'), so a tape only stops its own voice
  list: [], startedAt: -1, picked: {}, owner: null,
  init() {
    if (!this.ok) return;
    const load = () => { this.list = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); this.picked = {}; };
    load();
    speechSynthesis.onvoiceschanged = load;
  },
  // rank the installed voices: neural / "natural" / online voices first, then the well-known quality ones
  quality(v) {
    let q = 0;
    if (/natural|neural|online|premium|enhanced/i.test(v.name)) q += 10;
    if (/google|microsoft|siri|apple/i.test(v.name)) q += 4;
    if (/en[-_](us|gb)/i.test(v.lang)) q += 1;
    if (/espeak|robot|whisper|novelty|zarvox|bad news|bells|cellos|trinoids|bubbles/i.test(v.name)) q -= 30;
    return q;
  },
  voiceFor(speaker) {
    if (!this.list.length) return null;
    if (this.picked[speaker] !== undefined) return this.picked[speaker];
    const P = VOICE_PROFILES[speaker] || VOICE_PROFILES.THIMBLE;
    const used = new Set(Object.values(this.picked));
    let best = null, bestQ = -1e9;
    for (const v of this.list) {
      let q = this.quality(v);
      const m = VOICE_MALE.test(v.name), f = VOICE_FEMALE.test(v.name);
      if (P.want === 'm' && m) q += 6; if (P.want === 'f' && f) q += 6;
      if (P.want === 'm' && f) q -= 8; if (P.want === 'f' && m) q -= 8;
      if (P.age === 'old' && /en[-_]gb/i.test(v.lang)) q += 2;   // a clipped, older-sounding accent for the staff
      if (used.has(v)) q -= 3;   // give different characters different voices where possible
      if (q > bestQ) { bestQ = q; best = v; }
    }
    this.picked[speaker] = best;
    return best;
  },
  enabled() { return (this.ok || this.hasClips()) && Settings.values.voices && !Game.muted && Settings.values.master > 0.01; },
  // ---- recorded character voices (tools/voices renders every line ahead of time into VOICE_CLIPS) ----
  // mode: 'clip' while a recording plays, 'tts' while the browser's speech is used for a line with no recording
  mode: null, src: null, clipEnd: 0, pending: false, req: 0, bufs: new Map(),
  hasClips() { return typeof VOICE_CLIPS !== 'undefined'; },
  // the same key the renderer uses: FNV-1a over speaker|text, stage directions and punctuation dropped
  clipKey(speaker, text) {
    const t = (speaker + '|' + saidAs(text).replace(/\([^)]*\)/g, ' ').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim());
    let h = 0x811c9dc5;
    for (const ch of t) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  },
  // decode a recording ahead of time (a line is decoded the moment it is queued, not when it starts: decoding
  // when it starts is what made the voice come in late behind its subtitle and its moment)
  decoding: new Map(),
  // (own: this line in the player's own voice, from Settings > Voices. A character with its own voice never slips
  // back into the built-in one half way through a scene: if the recording won't play, the line stays a subtitle)
  decode(k, own, again) {
    if (own && !this.bufs.has(own.key)) {
      const busy = this.decoding.get(own.key);
      if (busy) return busy;
      const pr = (own.make ? VoiceLab.make(own) : VoiceLab.load(own.key, own.speaker, own.text)).then(buf => {
        this.decoding.delete(own.key);
        if (buf) this.keep(own.key, buf);
        return buf;
      });
      this.decoding.set(own.key, pr);
      return pr;
    }
    if (own) k = own.key;
    const have = this.bufs.get(k);
    if (have) { this.bufs.delete(k); this.bufs.set(k, have); return Promise.resolve(have); }   // (most recently used last)
    const busy = this.decoding.get(k);
    if (busy) return busy;
    const b64 = VOICE_CLIPS[k];
    if (!b64 || typeof Audio === 'undefined' || !Audio.ctx) return null;
    let pr;
    try {
      const bin = atob(b64), bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      pr = Audio.ctx.decodeAudioData(bytes.buffer).then(buf => {
        this.decoding.delete(k); this.good = true; this.keep(k, buf);
        return buf;
      }, () => {
        // (one that fails is tried once more: a decoder short of memory for a moment must not cost a character its
        // voice. Only a browser that can play none of them is written off)
        this.decoding.delete(k); this.bad = (this.bad || 0) + 1;
        if (!this.good && this.bad > 3) this.noOpus = true;
        return again || this.noOpus ? null : this.decode(k, null, true);
      });
    } catch (e) { return null; }
    this.decoding.set(k, pr);
    return pr;
  },
  keep(k, buf) {
    this.bufs.set(k, buf);
    while (this.bufs.size > 64) this.bufs.delete(this.bufs.keys().next().value);
  },
  // how the player's own voices want this line said: null (the built-in voice), a recording to play ({key}), one to
  // make first ({key, make}), or nothing but its subtitle ({mute})
  ownLine(speaker, text) { return typeof VoiceLab !== 'undefined' && Audio.ctx ? VoiceLab.plan(speaker, text) : null; },
  // how long a line waits for its sound before it goes on without it (ms)
  patience: 6000, missed: new Set(),
  // a line was queued: have its recording ready by the time it is spoken
  prefetch(speaker, text) {
    if (this.hasClips() && speaker !== 'PIP' && !VOICE_CLIPS[this.clipKey(speaker, text)]) this.missed.add(speaker + '|' + text);   // (none ever should be: the harness looks)
    if (!this.enabled()) return;
    const k = this.clipKey(speaker, text), own = this.ownLine(speaker, text);
    if (own) { if (!own.mute) this.decode(k, own); return; }
    if (!this.hasClips() || this.noOpus) return;
    if (VOICE_CLIPS[k] && !this.bufs.has(k)) this.decode(k);
  },
  playClip(speaker, text, opts) {
    if (!this.hasClips() || typeof Audio === 'undefined' || !Audio.ctx) return false;
    const k = this.clipKey(speaker, text);
    let own = this.ownLine(speaker, text);
    if (own && own.mute) { VoiceLab.gap(); return 'mute'; }
    if (!own && !VOICE_CLIPS[k]) return false;
    const req = ++this.req, vol = opts && opts.vol !== undefined ? opts.vol : 1;
    this.mode = 'clip'; this.pending = true; this.clipEnd = 0;
    this.startedAt = performance.now(); this.owner = (opts && opts.owner) || 'dialogue';
    this.patience = own && own.make ? VoiceLab.LIVE_WAIT : 6000;
    const start = (buf) => {
      if (req !== this.req) return;
      if (!buf && own) {
        // the player's own voice for it won't come: the built-in one says it, so the line is still heard (unless
        // SETTINGS > VOICES asks for subtitles only)
        const std = Settings.values.lineGaps !== 'text' && VOICE_CLIPS[k] ? this.decode(k) : null;
        own = null; VoiceLab.gap();
        if (std) { std.then(b => start(b)); return; }
        this.pending = false; this.mode = null; this.owner = null; this.startedAt = -1; return;
      }
      if (!buf) { this.pending = false; this.mode = null; this.speakTTS(speaker, text, opts); return; }   // this browser can't play it
      const ctx = Audio.ctx, src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = buf; g.gain.value = clamp(vol, 0, 1.5);
      // (somebody on the far side of toughened glass)
      let end = g; if (this.glass && speaker === 'SPOOLWRIGHT') { end = ctx.createBiquadFilter(); end.type = 'lowpass'; end.frequency.value = 1300; g.gain.value *= 1.3; g.connect(end); }
      src.connect(g); end.connect(Audio.buses.voice);
      src.onended = () => { try { end.disconnect(); g.disconnect(); } catch (e) { /* gone */ } };
      const t = ctx.currentTime + 0.005;
      src.start(t); this.src = src; this.pending = false; this.clipEnd = t + buf.duration;
    };
    const have = this.bufs.get(own ? own.key : k);
    if (have) { start(have); return true; }
    const pr = this.decode(k, own);
    if (!pr) { this.pending = false; this.mode = null; return false; }
    if (own && own.make) setTimeout(() => { if (this.pending) start(null); }, VoiceLab.LIVE_WAIT);
    pr.then(buf => { if (this.pending || req !== this.req) start(buf); });
    return true;
  },
  utter(text, speaker, whisper, jitter, loud, vol) {
    const P0 = VOICE_PROFILES[speaker] || VOICE_PROFILES.THIMBLE;
    // a roared line: same voice, a touch higher and faster, at full volume
    const P = loud ? { pitch: P0.pitch + 0.15, rate: P0.rate * 1.15, volume: 1, want: P0.want } : P0;
    const u = new SpeechSynthesisUtterance(text);
    // a little natural variation from phrase to phrase instead of one flat contour
    u.pitch = clamp(P.pitch + jitter * 0.06, 0.1, 2); u.rate = clamp(P.rate * (whisper ? 0.85 : 1) * (1 + jitter * 0.03), 0.5, 1.6);
    u.volume = clamp(P.volume * Settings.values.master * Settings.values.dialogue * (whisper ? 0.5 : 1) * (vol === undefined ? 1 : vol), 0, 1);
    const v = this.voiceFor(speaker); if (v) u.voice = v;
    return u;
  },
  // opts: { owner: 'vhs', vol: 0..1 } (a tape on a TV is quieter the further away you stand)
  speak(speaker, text, opts) {
    if (!this.enabled()) return false;
    this.stop();
    const how = this.playClip(speaker, text, opts);
    if (how) return how === 'mute' ? 'mute' : 'clip';
    return this.speakTTS(speaker, text, opts) ? 'tts' : false;
  },
  speakTTS(speaker, text, opts) {
    if (!this.ok) return false;
    const vol = opts && opts.vol;
    const whisper = /^\(whisper/i.test(text), loud = LOUD_LINE.test(text);
    // stage directions in brackets are not read; a dash at the very end is the speaker cutting himself off (the
    // voice just stops there); other dashes become pauses; ellipses stay as hesitations, and one at the very end
    // trails off - the last phrase slower and quieter
    const trail = /\.\.\.\s*$/.test(text);
    // only the words, said the way they are punctuated - never the punctuation itself: stage directions out,
    // dashes and dot-dot-dots become pauses, quotes and stray symbols go, and a run of ?! becomes the one
    // mark the voice uses for its tone
    const clean = saidAs(text).replace(/\([^)]*\)/g, '').replace(/\s*\u2014\s*$/, '').replace(/\s\u2014\s|\u2014|\u2013|\s-\s|--/g, ', ')
      .replace(/\.{2,}|\u2026/g, ', ').replace(/["\u201c\u201d*_~#\[\]{}<>|\\/]/g, ' ').replace(/([?!])[?!.]+/g, '$1')
      .replace(/\s*,\s*([,.?!])/g, '$1').replace(/^[\s,]+|[\s,]+$/g, '').replace(/\s+/g, ' ').trim();
    if (!clean) return false;
    try {
      // (a line the browser's speech gets stuck on - it reports "speaking" and says nothing - must not hold the
      // conversation up: it is let go after about as long as the line takes to say, plus a little)
      this.ttsCap = (clean.length / 10 + 2.5) * 1000;
      const flushed = speechSynthesis.speaking || speechSynthesis.pending;
      if (flushed) speechSynthesis.cancel();
      // (some browsers drop an utterance queued in the same moment as a cancel: those are queued a beat later)
      const queue = [], say = u => queue.push(u);
      // speak phrase by phrase so each sentence gets its own contour (and the Epxirtype can change voice)
      const parts = clean.match(/[^.,!?;]+[.,!?;]*/g) || [clean];
      let who = speaker, k = Math.floor(Math.random() * MIMIC_CAST.length);
      for (let i = 0; i < parts.length; i++) {
        const t = parts[i].trim(); if (!t) continue;
        if (speaker === 'SPOOLWRIGHT') {
          // stolen voices: a different victim every phrase or two, always ending in his own
          if (i === parts.length - 1) who = 'SPOOLWRIGHT';
          else if (i === 0 || Math.random() < 0.7) { k = (k + 1 + Math.floor(Math.random() * 2)) % MIMIC_CAST.length; who = MIMIC_CAST[k]; }
          const u = this.utter(t, who, whisper, Math.sin(i * 2.7) * 1.5, false, vol);
          u.onstart = () => { if (typeof sfx === 'function') sfx('usherGlitch'); };
          say(u);
        } else {
          const u = this.utter(t, speaker, whisper, Math.sin(i * 1.9 + text.length), loud, vol);
          if (trail && i === parts.length - 1) { u.rate = clamp(u.rate * 0.78, 0.5, 1.6); u.volume *= 0.6; u.pitch = clamp(u.pitch - 0.06, 0.1, 2); }
          say(u);
        }
      }
      const req = this.req, go = () => { if (req === this.req) for (const u of queue) speechSynthesis.speak(u); };
      if (flushed) setTimeout(go, 40); else go();
      this.startedAt = performance.now(); this.owner = (opts && opts.owner) || 'dialogue'; this.mode = 'tts';
      return queue.length > 0;
    } catch (e) { /* speech unavailable */ return false; }
  },
  // speaking (or about to: queued phrases count); with an owner, only if that owner started it
  // how far the recording playing now has got (0..1), or -1 when none is (a line in the browser's own speech)
  clipProgress() {
    if (this.mode !== 'clip' || !this.src || !this.src.buffer || typeof Audio === 'undefined' || !Audio.ctx) return -1;
    const d = this.src.buffer.duration || 1;
    return clamp((Audio.ctx.currentTime - (this.clipEnd - d)) / d, 0, 1);
  },
  // seconds of the recording still to come (0: none playing)
  left() { return this.mode === 'clip' && !this.pending && this.src && Audio.ctx ? Math.max(0, this.clipEnd - Audio.ctx.currentTime) : 0; },
  // the next moment (on the audio clock) the voice draws breath: the first tenth of a second of quiet in the recording
  // from here on, no more than `within` s away - or, with no such pause, the quietest moment in that stretch
  pauseIn(within) {
    const b = this.src && this.src.buffer; if (!b || this.mode !== 'clip' || !Audio.ctx) return 0;
    const d = b.getChannelData(0), sr = b.sampleRate, now = b.duration - (this.clipEnd - Audio.ctx.currentTime), w = Math.floor(sr * 0.02);
    let top = 0, run = 0, best = 1e9, bestAt = 0;
    for (let i = 0; i < d.length; i += 37) { const v = Math.abs(d[i]); if (v > top) top = v; }
    for (let i = Math.floor((now + 0.03) * sr), n = Math.min(d.length, Math.floor((now + within) * sr)); i + w < n; i += w) {
      let m = 0; for (let j = i; j < i + w; j += 3) { const v = Math.abs(d[j]); if (v > m) m = v; }
      if (m < top * 0.05) { if (++run >= 5) return Audio.ctx.currentTime + i / sr - now; } else run = 0;
      if (m < best) { best = m; bestAt = i / sr - now; }
    }
    return bestAt > 0 ? Audio.ctx.currentTime + bestAt : 0;
  },
  // where in a line of the Prototype's a new stolen voice takes over, as fractions of the words said: it is cut
  // the way tools/voices/render.py cuts it (stolen_pieces) - at its punctuation, and every few words inside a
  // long clause, never leaving a piece of one or two words on its own. A line in one borrowed voice ("in
  // Posie's voice") or in its own has none
  stolenCuts(text) {
    if (/^\((in \w+'s voice|[^)]*\bown voice)/i.test(text)) return [];
    const say = text.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim(), out = [];
    for (const part of say.split(/(?<=[,.;:?!])\s+/)) {
      let w = part.split(' ').filter(Boolean);
      while (w.length > 6) { const n = w.length > 8 ? 4 : 3; out.push(w.slice(0, n).join(' ')); w = w.slice(n); }
      if (w.length) out.push(w.join(' '));
    }
    const merged = [];
    for (const q of out) {
      if (merged.length && q.split(' ').length < 3 && !/[?!.]$/.test(merged[merged.length - 1])) merged[merged.length - 1] += ' ' + q;
      else merged.push(q);
    }
    const total = merged.reduce((n, q) => n + q.length + 1, 0) || 1, cuts = [];
    let at = 0;
    for (let i = 0; i < merged.length - 1; i++) { at += merged[i].length + 1; cuts.push(at / total); }
    return cuts;
  },
  active(owner) {
    if (this.startedAt <= 0 || (owner && this.owner !== owner)) return false;
    if (this.mode === 'clip') return this.pending ? performance.now() - this.startedAt < this.patience : Audio.ctx.currentTime < this.clipEnd;
    const el = performance.now() - this.startedAt;
    if (el < 120) return true;   // (the deferred phrases haven't been handed to the speech engine yet)
    return this.ok && (speechSynthesis.speaking || speechSynthesis.pending) && el < (this.ttsCap || 20000);
  },
  stop() {
    if (this.ok) { try { if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
    if (this.src) { try { this.src.stop(); } catch (e) { /* already ended */ } this.src = null; }
    this.req++; this.pending = false; this.mode = null; this.startedAt = -1; this.owner = null;
  },
  // stop only what this owner started (leaving anyone else's line alone)
  stopOwn(owner) { if (this.owner === owner) this.stop(); }
};
Voices.init();

// =====================================================================================
// DIALOGUE: one speaker at a time, subtitled and voiced.
//   Dialogue.say(speaker, text, opts)   (opts may be left out; a bare `true` is the old "force" flag)
//     opts.prio  'scene'   (default) a line the moment needs. It CUTS OFF idle chatter mid-word (the chatterer's
//                          subtitle ends in a dash and the voice stops) and drops any chatter still waiting.
//                          Other scene lines are not cut: they queue in order behind each other.
//                'bark'    a quick reaction to something that just happened (a puzzle step, a hit, a hint): dropped
//                          if anyone is already talking; cut off by any scene line.
//                'ambient' idle banter: never queues behind anything - dropped if anyone is talking, something is
//                          waiting, a scripted scene holds the floor, or the last line ended under CHAT_GAP s ago.
//     opts.cut   true: also cut off a SCENE line that is playing (somebody talks over them).
//     opts.force true: speak even while a scripted scene holds the floor (Dialogue.scriptOnly).
//   Dialogue.chat([[speaker, text], ...])  an ambient exchange: all of it plays, or none of it does.
//   Dialogue.canChat()                     whether idle chatter may start now.
//   Dialogue.clear()                       a scripted moment takes over: the line being spoken is cut off, the
//                                          queue is dropped.
//   VHS TAPES have the floor: from the moment a tape starts playing until it ends, the tape (and the voice that
//   breaks into its screen) is the only thing talking. Dialogue.tapeStart() cuts off the line being spoken and
//   drops any chatter; while it plays, scene lines are HELD (they play once the tape ends) and barks and idle
//   chatter are refused; after it ends nobody remarks on it (barks and chatter stay refused for TAPE_QUIET s).
//   Lines said with opts.tape (the tape's own voices) are the exception.
//   In the TEXT: a line ending in an em dash is the speaker cutting HIMSELF off - the voice stops dead there and
//   the next line comes straight in; ' — ' inside a line is a break in the thought; '...' at the end trails off
//   (the voice slows and fades on the last phrase and the line hangs a moment longer).
// Queued lines from an earlier stage are dropped when the stage changes.
//   HOLDING YOU: an important conversation acts like a cutscene without a camera - you can look around, but your
//   feet and hands wait until it is over (Dialogue.holding(), asked by Game.simulate). Important is: Harlan
//   talking to you, a scene line in more than one part, or a long one. A short remark, a bark, chatter, anything
//   said with opts.walk, and everything said while you are chased, hunted, on a live tether or in a scene that
//   already has the camera is walk-and-talk: it plays while you carry on.
//   CUTTING OFF: a voice that has to give way stops at its next pause (Voices.pauseIn), never inside a word, and
//   one with a couple of seconds left simply finishes first. Only opts.cut and clear(true) break it dead.
// =====================================================================================
const DLG_WALK = { walk: true }, DLG_HOLD = { hold: true };
const DLG_HARLAN = { USHER: 1, HARLAN: 1, RADIO: 1 };
const DLG_FORCE = { force: true }, DLG_NONE = {}, DLG_BARK = { prio: 'bark' }, DLG_AMBIENT = { prio: 'ambient' }, DLG_CUT = { cut: true }, DLG_TAPE = { tape: true, force: true };
const Dialogue = {
  queue: [], current: null, chars: 0, acc: 0, hold: 0, el: null, nameEl: null, textEl: null, shown: '',
  CHAT_GAP: 7, quietT: 99, frame: 0, stage: -1,
  // VHS: scene lines waiting for the tape to end; seconds since the last tape ended
  held: [], TAPE_QUIET: 8, tapeT: 99,
  init() {
    this.el = document.getElementById('hudDialog'); this.nameEl = document.getElementById('hudDialogName'); this.textEl = document.getElementById('hudDialogText');
    const s = this.skipEl = document.getElementById('hudDialogSkip');
    if (s) s.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (Game.talkLock) this.skip(); });
  },
  // while a line has you standing still to listen: how to get past it
  heldHint(on) {
    if (this.heldOn === on || !this.skipEl) return;
    this.heldOn = on; this.el.classList.toggle('held', on);
    if (on) this.skipEl.textContent = Input.isTouchDevice() ? 'TAP HERE TO SKIP' : navigator.getGamepads && Array.from(navigator.getGamepads() || []).some(g => g) ? '[ENTER] OR (B) TO SKIP' : '[ENTER] TO SKIP';
  },
  tapeOn() { return typeof VHS !== 'undefined' && !!VHS.tape; },
  canChat() { return !this.scriptOnly && !this.current && !this.queue.length && this.quietT > this.CHAT_GAP && !this.tapeOn() && this.tapeT > this.TAPE_QUIET; },
  // a tape starts: it gets the floor. The line being spoken is cut off, chatter is dropped, and scene lines that
  // were waiting are held until it ends
  tapeStart() {
    for (const q of this.queue) if (q.prio === 'scene' && this.held.length < 12) this.held.push(q);
    this.queue.length = 0;
    if (this.current && !this.current.tape) { if (this.current.prio === 'scene' && !this.current.cutAt) this.cutOff(); else this.endLine(); }
    this.tapeT = 0;
  },
  // the tape is over: the held scene lines (from this stage) play now; nobody comments on what was on it
  tapeEnd() {
    this.tapeT = 0;
    const st = typeof Game !== 'undefined' ? Game.stage : 0;
    for (const q of this.held) if (q.stage === st && this.queue.length < 40) this.queue.push(q);
    this.held.length = 0;
  },
  // returns true if the line was taken (played, queued, or held until a tape ends)
  say(speaker, text, opts) {
    const o = opts === true ? DLG_FORCE : (opts || DLG_NONE), prio = o.prio || 'scene';
    // a tape is playing: only the tape talks. Scene lines wait for it; barks and chatter are dropped
    if (!o.tape && this.tapeOn()) {
      if (prio !== 'scene' || this.held.length >= 12) return false;
      if (typeof Game !== 'undefined' && !Game.nameKnown) text = nameless(speaker, text);
      if (speaker === 'PIP') return false;
      this.held.push({ speaker, text, prio, walk: !!o.walk, hold: !!o.hold, frame: this.frame, stage: typeof Game !== 'undefined' ? Game.stage : 0 });
      Voices.prefetch(speaker, text);
      return true;
    }
    // and just after one, nobody pipes up about it
    if (!o.tape && prio !== 'scene' && this.tapeT < this.TAPE_QUIET) return false;
    // a scripted scene can hold the floor: nothing else is queued while it plays
    if (this.scriptOnly && !o.force) return false;
    if (prio === 'ambient' && !o.group && !this.canChat()) return false;
    if (prio === 'bark' && this.busy()) return false;
    // STARBY does not talk: he feels it, and his screen and his servos show it
    if (speaker === 'PIP') { if (typeof Pip !== 'undefined') Pip.emote(text); return true; }
    if (typeof Game !== 'undefined' && !Game.nameKnown) text = nameless(speaker, text);
    const last = this.queue.length ? this.queue[this.queue.length - 1] : this.current;
    if (last && last.speaker === speaker && last.text === text) return false;
    if (prio === 'scene') {
      // the scene wants the floor: chatter waiting its turn is dropped, chatter being spoken stops mid-word
      if (this.queue.length) this.queue = this.queue.filter(q => q.prio === 'scene');
      const c = this.current;
      if (c && !c.cutAt && o.cut && c.frame !== this.frame) this.cutOff(true);
      else if (c && !c.cutAt && c.prio !== 'scene') this.cutOff();
    }
    if (this.queue.length >= 40) return false;
    this.queue.push({ speaker, text, prio, tape: !!o.tape, walk: !!o.walk, hold: !!o.hold, frame: this.frame, stage: typeof Game !== 'undefined' ? Game.stage : 0 });
    Voices.prefetch(speaker, text);
    return true;
  },
  chat(lines) {
    if (!this.canChat() || !lines || !lines.length) return false;
    let first = true;
    for (const [sp, line] of lines) { this.say(sp, line, first ? { prio: 'ambient' } : { prio: 'ambient', group: true }); first = false; }
    return true;
  },
  // stop the line being spoken. hard: dead, where the voice (or, with voices off, the typing) has got to, ending it
  // in a dash. Otherwise it is let go gently: with little left it just finishes, else it stops at its next pause
  cutOff(hard) {
    const c = this.current; if (!c || c.cutAt) return;
    if (!hard) {
      const left = Voices.left();
      if (c.voiced === 'clip' && left > 0) {
        if (left < this.LET_FINISH) return;
        if (c.endAt) return;
        const at = Voices.pauseIn(this.LET_FINISH);
        if (at > 0) { c.endAt = at; return; }
      } else if (c.voiced !== 'clip' && this.chars > c.text.length * 0.55) return;
    }
    let n = this.chars;
    if (c.spokeAt && Voices.active('dialogue')) n = Math.min(n, this.spokenIndex(c.text, Math.floor((performance.now() - c.spokeAt) / 1000 * 14.5)));
    else if (this.chars >= c.text.length) { this.endLine(); return; }   // all said already, just hanging on screen
    if (n >= c.text.length - 2) { this.endLine(); return; }
    const head = c.text.slice(0, Math.max(3, n)).replace(/[\s,.;:!?—-]+$/, '');
    // cut before a word of it was said (only its stage direction reached): there is nothing to break off
    if (head.replace(/\s*\([^)]*\)?\s*/g, '').length < 2) { Voices.stopOwn('dialogue'); this.endLine(); return; }
    c.text = head + '—'; c.cutAt = true; this.chars = c.text.length; this.hold = 0;
    Voices.stopOwn('dialogue');
  },
  LET_FINISH: 2.4,
  // the pause has come: the voice stops there, and so does the subtitle (at the last whole phrase it reached)
  letGo() {
    const c = this.current, pr = Math.max(0, Voices.clipProgress());
    let n = clamp(Math.round(c.text.length * pr), 3, c.text.length);
    const p = c.text.slice(0, n + 6).search(/[,.;:!?—][^,.;:!?—]*$/); if (p > n - 14 && p > 2) n = p;
    c.text = c.text.slice(0, n).replace(/[\s,.;:!?—-]+$/, '') + '—'; c.cutAt = true; c.endAt = 0; this.chars = c.text.length; this.hold = 0.1;
    Voices.stopOwn('dialogue');
  },
  // ---- the cutscene that is only somebody talking ----
  // is what is being said now worth standing still for?
  weighty() {
    const c = this.current; if (!c || c.prio !== 'scene' || c.tape || c.walk) return false;
    if (c.hold || c.speaker === 'USHER' || c.speaker === 'HARLAN' && c.text.length > 60) return true;
    let n = 1, len = c.text.length;
    for (const q of this.queue) if (q.prio === 'scene' && !q.walk) { n++; len += q.text.length; }
    return n >= 2 ? len > 70 : len > (DLG_HARLAN[c.speaker] ? 80 : 125);
  },
  // (latched: once a conversation has you it keeps you to its end, however short its last line is)
  holdOn: false,
  holding(allowed) {
    if (!allowed) { this.holdOn = false; return false; }
    const c = this.current;
    if (!c) { if (!this.queue.length || this.queue[0].prio !== 'scene') this.holdOn = false; return this.holdOn; }
    if (c.walk || c.prio !== 'scene' || c.tape) this.holdOn = false;
    else if (!this.holdOn) this.holdOn = this.weighty();
    return this.holdOn;
  },
  // where in the line's text the voice is after n spoken characters (stage directions are not spoken)
  spokenIndex(text, n) {
    let i = 0, k = 0;
    while (i < text.length && k < n) {
      if (text[i] === '(') { const e = text.indexOf(')', i); i = e < 0 ? text.length : e + 1; while (text[i] === ' ') i++; continue; }
      i++; k++;
    }
    return i;
  },
  endLine() { this.current = null; this.quietT = 0; },
  // a scripted moment taking over: drop what was waiting; the line being spoken stops at its next pause (hard: dead)
  clear(hard) { this.queue.length = 0; this.cutOff(hard); },
  // hard stop (new game, death, loading a checkpoint, leaving a tape)
  reset() { this.queue.length = 0; this.held.length = 0; this.current = null; this.scriptOnly = false; this.quietT = this.CHAT_GAP - 3; Voices.stop(); this.render(); },
  // skip the line being spoken; a second press soon after skips the rest of the conversation
  skip() {
    const now = performance.now();
    if (now - (this.lastSkip || -1e9) < 700) this.queue.length = 0;
    this.lastSkip = now;
    this.endLine(); Voices.stop(); this.render();
  },
  // (a tape playing counts: whoever waits for a quiet moment waits for the tape to end)
  busy() { return !!this.current || this.queue.length > 0 || this.tapeOn(); },
  update(dt) {
    this.frame++;
    if (!this.current) this.quietT += dt;
    if (!this.tapeOn()) this.tapeT += dt;
    // a new stage: anything still waiting from the last one is dropped
    if (typeof Game !== 'undefined' && Game.stage !== this.stage) { this.stage = Game.stage; if (this.queue.length) this.queue = this.queue.filter(q => q.stage === this.stage); }
    if (!this.current && this.queue.length) {
      this.current = this.queue.shift(); this.chars = 0; this.acc = 0; this.hold = 0;
      this.current.voiced = Voices.speak(this.current.speaker, this.current.text); this.current.spokeAt = performance.now();
      // (and the line after it starts decoding now, so it can come straight in)
      if (this.queue.length) Voices.prefetch(this.queue[0].speaker, this.queue[0].text);
      // a line about Starby: a kind one cheers him up, a rude one makes him droop (as it is said, not before)
      if (typeof Pip !== 'undefined' && STARBY_ADDRESSED.test(this.current.text)) { if (STARBY_KIND.test(this.current.text)) Pip.react('soft', 2.5); else if (STARBY_INSULT.test(this.current.text)) Pip.insulted(); }
      sfx('voiceBed', null, { who: this.current.speaker, dur: 1.2 + this.current.text.length * 0.055, loud: LOUD_LINE.test(this.current.text) });
      if (SCREAM_LINE.test(this.current.text)) sfx('voiceScream', null, { who: this.current.speaker, dur: 1.5 });
    }
    const c = this.current;
    if (c) {
      const sp = SPEAKERS[c.speaker];
      // a recorded line runs on the audio clock, not the frame clock: the subtitle keeps a step ahead of the
      // voice, is all there the moment the voice stops, and the line ends a breath after it - however slowly
      // the frames are coming (typing at a fixed rate per frame let a line on a slow machine hang on seconds
      // after its voice had finished, and the whole scene drifted later and later behind what was happening)
      if (c.endAt && !c.cutAt && (Voices.mode !== 'clip' || Audio.ctx.currentTime >= c.endAt)) this.letGo();
      const clipLine = !c.cutAt && c.voiced === 'clip' && Voices.mode === 'clip' && Voices.owner === 'dialogue';
      if (clipLine && !Voices.pending && Voices.clipEnd > 0 && this.chars < c.text.length) {
        const pr = Voices.clipProgress(), want = Voices.active('dialogue') ? Math.ceil(c.text.length * Math.min(1, pr * 1.12 + 0.04)) : c.text.length;
        if (want > this.chars) { this.chars = want; if (c.text[this.chars - 1] === '(') { const e = c.text.indexOf(')', this.chars); this.chars = e < 0 ? c.text.length : e + 1; } }
      }
      if (c.cutAt) {
        // cut off: the broken-off line hangs a beat, then whoever cut in takes over
        this.hold += dt; if (this.hold > 0.4) this.endLine();
      } else if (clipLine && this.chars >= c.text.length) {
        const selfCut = /—\s*$/.test(c.text), trail = /\.\.\.\s*$/.test(c.text);
        const breath = selfCut ? 0.05 : trail ? 0.7 : 0.3, shown = (performance.now() - c.spokeAt) / 1000;
        const over = Voices.pending ? -1 : Audio.ctx.currentTime - Voices.clipEnd;
        this.hold += dt;
        if ((over > breath || (Voices.pending && shown > Voices.patience / 1000 + 0.5)) && shown > Math.min(1.6 + c.text.length * 0.035, 0.9 + c.text.length * 0.02)) this.endLine();
      } else if (this.chars < c.text.length) {
        this.acc += dt * 34;
        while (this.acc >= 1 && this.chars < c.text.length) {
          if (c.text[this.chars] === '(') { const e = c.text.indexOf(')', this.chars); this.chars = e < 0 ? c.text.length : e + 1; while (c.text[this.chars] === ' ') this.chars++; continue; }
          const ch = c.text[this.chars++];
          this.acc -= ch === '.' || ch === ',' || ch === '?' || ch === '!' || ch === '—' ? 5 : 1;
          if (/[a-z]/i.test(ch) && this.chars % 2 === 0 && !Voices.active()) sfx('voiceBlip', null, sp.pitch * (1 + sp.wobble * Math.sin(this.chars * 2.3)) * ('aeiou'.indexOf(ch.toLowerCase()) >= 0 ? 1.15 : 1));
        }
      } else {
        this.hold += dt;
        // a line the speaker cuts off himself ends the moment the voice does; a trailing-off one hangs longer
        const selfCut = /—\s*$/.test(c.text), trail = /\.\.\.\s*$/.test(c.text);
        const base = selfCut ? 0.2 : 1.6 + c.text.length * 0.035 + (trail ? 0.8 : 0);
        if (this.hold > base && !(Voices.active() && this.hold < base + 14)) this.endLine();
      }
    }
    this.render();
    // a radio or a broken toy: the words shake and swell with the voice
    const jt = c && SPEAKERS[c.speaker] && SPEAKERS[c.speaker].jitter || 0;
    if (this.textEl && (jt || this.jit)) {
      this.jit = jt;
      if (!jt) this.textEl.style.transform = '';
      else {
        const amp = jt * (0.45 + 0.55 * Math.abs(Math.sin(Game.time * 7.3) * Math.sin(Game.time * 2.9))), hz = 2 + jt * 2;
        this.textEl.style.transform = 'translate(' + ((Math.random() - 0.5) * amp * 2).toFixed(1) + 'px,' + ((Math.random() - 0.5) * amp).toFixed(1) + 'px) scale(' + (1 + Math.sin(Game.time * hz * 6.283) * 0.018 * jt).toFixed(3) + ')';
      }
    }
  },
  render() {
    if (!this.el) return;
    const c = this.current;
    // only what is said: stage directions like "(whispering)" stay in the script for the voice, never on screen
    const txt = c ? c.text.slice(0, this.chars).replace(/\s*\([^)]*\)?\s*/g, ' ').trim() : '';
    const key = c ? c.speaker + txt : '';
    if (key === this.shown) return;
    this.shown = key;
    const showDlg = !!c && Settings.values.subtitles !== false;
    this.el.style.display = showDlg ? 'block' : 'none';
    // a hint line under a subtitle would print on top of it: lift the hint above the subtitle box while one shows
    if (this.el.parentNode && this.shownDlg !== showDlg) { this.shownDlg = showDlg; this.el.parentNode.classList.toggle('talking', showDlg); }
    if (!c) return;
    const sp = SPEAKERS[c.speaker];
    this.nameEl.textContent = sp.name; this.nameEl.style.color = sp.color;
    this.textEl.textContent = txt;
  }
};

// Posie's (Marigold's) seat per story stage, moved only while out of sight: off the map until the ending puts her in Sunnyside Home (Stage D)
const MARIGOLD_SEATS = [[200, 0, 200, 0]];
const USHER_LINES = [
  'You were not scheduled for this floor.',
  'Every toy returns to the line. Eventually.',
  'Run, then. The foundry remembers its children.'
];

// =====================================================================================
// PIP: HUD companion with an LED dot-matrix face (16 x 12 LEDs)
// =====================================================================================
const PIP_W = 32, PIP_H = 24;   // Starby's dotted LED matrix (fine dots, like a pixel display)
const Pip = {
  canvas: null, ctx: null, mood: 'smile', moodTimer: 0, blink: 0, talk: 0, time: 0, lastHint: '', grid: new Uint8Array(PIP_W * PIP_H),
  init() {
    this.canvas = document.getElementById('pipCanvas');
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    // the LED face shown on PIP's device on the teal glove: just the round screen, transparent outside
    this.faceCanvas = document.createElement('canvas'); this.faceCanvas.width = 256; this.faceCanvas.height = 256;
    this.faceCtx = this.faceCanvas.getContext('2d', { willReadFrequently: true });
    // the face set: smile (safe), soft (puzzle done), boot (dotted ring: saving / starting up), stars (a find),
    // sunny (flashlight on), spooked (a scare), grimace (danger), sad (a mistake), battery (carrying power,
    // green), uv (blacklight sunglasses, violet), hacked (the Epxirtype's monitors have taken it over)
    EventBus.on(EV.POWER_ON, () => this.react('soft', 3));
    EventBus.on(EV.DENY, () => this.react('sad', 2));
    EventBus.on(EV.RELAY_LINK, () => this.react('wink', 1.2));
    EventBus.on(EV.CHECKPOINT, () => this.react('boot', 2.5));
    EventBus.on(EV.CABLE_SNAP, () => this.react('spooked', 1.5));
  },
  reset() { this.mood = 'smile'; this.moodTimer = 0; this.talk = 0; this.lastHint = ''; },
  react(mood, secs) { this.mood = mood; this.moodTimer = secs; this.sound(mood); },
  // his mechanical voice for each feeling
  sound(mood) {
    const S = { happy: 'pipHappy', stars: 'pipHappy', cool: 'pipHappy', love: 'pipHappy', soft: 'pipHappy', sad: 'pipSad', cry: 'pipSad',
      angry: 'pipAngry', grimace: 'pipAngry', scared: 'pipScared', spooked: 'pipScared', panic: 'pipScared', dizzy: 'pipWhir', curious: 'pipCurious', sonar: 'pipCurious' };
    sfx(S[mood] || 'pipChirp');
  },
  // anything once written for him to say: he feels it instead (face + servo sounds)
  emote(text) {
    const s = text.toLowerCase(); let m = 'happy';
    if (/sorry|poor |they took|never came back|i miss|sad|didn't make it|don't like it|blood/.test(s)) m = 'cry';
    else if (/how dare|leave (him|her|us|them) alone|liar|lying|you monster|stop it/.test(s)) m = 'angry';
    else if (/run|hide|get off|warning|careful|watch out|coming|leeches|shh|teeth|scared|afraid/.test(s)) m = 'spooked';
    else if (/\?/.test(s)) m = 'curious';
    else if (/did it|nice|hit|got it|one!|hello|yay|click|beep/.test(s)) m = 'stars';
    this.mood = m; this.moodTimer = Math.min(3.5, 1.2 + text.length * 0.02);
    this.sound(m); this.talk = 0.8;
  },
  // Harlan Smithers breaks in through Starby's screen (where there is no TV for him): his face on the round glass,
  // rolling and glitching, for as long as his line lasts, then Starby shakes it off
  harlanLine: null, harlanTail: 0,
  harlanHack(line) { this.harlanLine = line; this.harlanTail = 0.5; sfx('staticBurst'); sfx('pipWhir'); },
  // somebody was rude about him: a sad wobbling whine and a teary screen
  insulted() { this.mood = 'cry'; this.moodTimer = 3.2; sfx('pipInsulted'); },
  // derive the current expression from the game state; event reactions override for a while
  update(dt) {
    if (!this.ctx) return;
    this.time += dt;
    this.moodTimer -= dt;
    // little moments: sleepy after standing still a long while, dizzy when you get hurt, cool after shaking off
    // a chase, angry once the Epxirtype lets go of his screen
    const b = Player.body, still = Math.hypot(b.vel[0], b.vel[2]) < 0.15 && Game.isGameplay() && !Dialogue.busy();
    this.idleT = still ? (this.idleT || 0) + dt : 0;
    if (this.lastHp !== undefined && Player.health < this.lastHp - 6 && state !== STATE.FAILURE_STATE) { this.mood = 'dizzy'; this.moodTimer = 1.6; }
    this.lastHp = Player.health;
    if (this.lastState === STATE.CHASE_SEQUENCE && state === STATE.GAMEPLAY_ACTIVE) { this.mood = 'cool'; this.moodTimer = 3; }
    this.lastState = state;
    let mood = this.moodTimer > 0 ? this.mood : 'smile';
    // flashlight just switched on: the sun face for a moment
    if (Player.flashOn !== this.lastFlash) { if (Player.flashOn && this.lastFlash !== undefined && this.moodTimer <= 0) { this.mood = 'sunny'; this.moodTimer = 1.4; mood = 'sunny'; } this.lastFlash = Player.flashOn; }
    const carrying = GrabPack.hands.some(h => h.tethered && h.energized > 0.05) || (typeof Gear !== 'undefined' && Gear.charge > 0);
    const harlanOn = this.harlanLine && (Dialogue.current === this.harlanLine || (this.harlanTail -= dt) > 0);
    if (this.harlanLine && !harlanOn) { this.harlanLine = null; this.mood = 'angry'; this.moodTimer = 1.8; sfx('staticBurst'); }
    if (state === STATE.JUMPSCARE || state === STATE.FAILURE_STATE) mood = 'panic';
    else if (harlanOn) mood = 'harlan';
    else if (state === STATE.CHASE_SEQUENCE) mood = 'panic';
    else if (this.moodTimer <= 0 && Game.threat > 0.55) mood = 'grimace';
    else if (state === STATE.VICTORY) mood = 'love';
    else if (this.moodTimer <= 0 && typeof Gear !== 'undefined' && Gear.blacklight) mood = 'uv';
    else if (this.moodTimer <= 0 && carrying) mood = 'battery';
    // LOADING while a checkpoint saves or loads (instead of a cassette on the HUD)
    else if (document.getElementById('hudVhs') && document.getElementById('hudVhs').classList.contains('on')) mood = 'loading';
    // ARROW: hunting a fuse (or lost for a while with nothing done) - an arrow turns to point the way
    else if (this.moodTimer <= 0 && this.arrowTarget(dt)) mood = 'arrow';
    // SONAR: something worth picking up (a hand, key, note or tape) is close by and out of sight
    else if (this.moodTimer <= 0 && this.sonarNear()) mood = 'sonar';
    else if (this.moodTimer <= 0 && this.idleT > 30) mood = 'sleepy';
    if (GrabPack.hintTimer > 0 && GrabPack.hint !== this.lastHint) { this.lastHint = GrabPack.hint; this.talk = Math.min(2.2, GrabPack.hint.length * 0.045); }
    if (GrabPack.hintTimer <= 0) this.lastHint = '';
    this.talk = Math.max(0, this.talk - dt);
    if (this.talk > 0 && (mood === 'smile' || mood === 'sad' || mood === 'soft' || mood === 'sonar' || mood === 'battery' || mood === 'boot')) mood = 'talk';
    this.blink = Math.max(0, this.blink - dt * 7);
    if (gameRng() < dt * 0.3) this.blink = 1;
    this.current = mood;
    this.draw(mood);
  },
  // when Starby speaks, his face follows what he is saying
  lineFace(text) {
    const s = text.toLowerCase(); let m = null;
    if (/sorry|poor |they took|never came back|i miss|so sad|didn't make it/.test(s)) m = 'cry';
    else if (/how dare|leave (him|her|us|them) alone|liar|lying|you monster|stop it/.test(s)) m = 'angry';
    else if (/we did it|told you|nailed it|too easy|nice one|piece of cake/.test(s)) m = 'cool';
    else if (/\?$/.test(s.trim()) && s.length < 90) m = 'curious';
    if (m && this.moodTimer <= 0.3) { this.mood = m; this.moodTimer = Math.min(4, 1.5 + text.length * 0.03); }
  },
  // where Starby's arrow should point, if anywhere: the fuse you are hunting (anywhere on the floor), or - once
  // you have been wandering a minute without getting anywhere - whatever you need next in this area (shown
  // for 6 s out of every 14, so his other faces still get a look in). Sets this.arrowAng (0 = straight ahead,
  // + = to your left) and this.arrowDist.
  arrowTarget(dt) {
    if (!Game.isGameplay() || Gear.handsLost) return false;
    const key = Game.stage + '/' + (UI.el.hudObjText ? UI.el.hudObjText.textContent.length : 0);
    if (key !== this.arrowKey) { this.arrowKey = key; this.lostT = 0; }
    this.lostT = (this.lostT || 0) + dt;
    let tp = null;
    if (Gear.fuseHunt) { const f = Gear.pickups.find(p => p.kind === 'key' && p.key === Gear.fuseHunt && !p.taken && !p.carried); if (f) tp = f.pos; }
    if (!tp && this.lostT > 60 && (this.lostT % 14) < 6 && typeof Buddy !== 'undefined') tp = Buddy.goal();
    if (!tp) return false;
    const b = Player.body.pos, dx = tp[0] - b[0], dz = tp[2] - b[2], d = Math.hypot(dx, dz);
    if (d < 1.6) return false;
    this.arrowAng = wrapAngle(Math.atan2(-dx, -dz) - Player.yaw); this.arrowDist = d;
    return true;
  },
  sonarNear() {
    this.sonarT = (this.sonarT || 0) - 1 / 60;
    if (this.sonarT > 0) return this.sonarHit;
    this.sonarT = 0.5;
    if (!Game.isGameplay()) { this.sonarHit = false; return false; }
    const e = Player.body.pos, far = this.sonarHit ? 10.5 : 8.5, near = this.sonarHit ? 2.2 : 2.8;
    let hit = false;
    for (const p of Gear.pickups) { if (p.taken || p.sector !== Streaming.current) continue; const d = Math.hypot(p.pos[0] - e[0], p.pos[2] - e[2]); if (d < far && d > near) { hit = true; break; } }
    if (!hit) for (const t of Level.tapes) { if (t.collected || t.sector !== Streaming.current) continue; const d = Math.hypot(t.pos[0] - e[0], t.pos[2] - e[2]); if (d < far && d > near) { hit = true; break; } }
    // once on it holds for a couple of seconds, so the face never flickers between two expressions
    if (hit) this.sonarHold = 2.5; else this.sonarHold = (this.sonarHold || 0) - 0.5;
    this.sonarHit = hit || this.sonarHold > 0;
    return this.sonarHit;
  },
  setDot(x, y) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < PIP_W && y < PIP_H) this.grid[y * PIP_W + x] = 1; },
  // drawing helpers on the 32 x 24 dot grid
  dline(x0, y0, x1, y1) { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) this.setDot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); },
  darc(cx, cy, rx, ry, a0, a1, n, skip) { for (let i = 0; i <= n; i++) { if (skip && i % skip) continue; const a = a0 + (a1 - a0) * i / n; this.setDot(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); } },
  dbox(x0, y0, x1, y1) { this.dline(x0, y0, x1, y0); this.dline(x0, y1, x1, y1); this.dline(x0, y0, x0, y1); this.dline(x1, y0, x1, y1); },
  compose(mood) {
    const g = this.grid; g.fill(0);
    if (mood === 'happy') mood = 'soft'; else if (mood === 'scared') mood = 'spooked';
    const t = this.time, blinkShut = this.blink > 0.5, CX = 15.5;
    // tally-mark eyes: two vertical lines of dots
    const eyes = (h, y0, w) => { for (const ex of [11, 20]) for (let y = 0; y < h; y++) for (let k = 0; k < (w || 1); k++) this.setDot(ex + k - (w > 1 ? 0.5 : 0), y0 + y); };
    const smile = (x0, x1, y0, depth) => { for (let x = x0; x <= x1; x++) { const u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2); this.setDot(x, y0 + depth * (1 - u * u)); } };
    if (mood === 'hacked') {
      // taken over: almost black, the ghost of its eyes twitching about (no static noise)
      const jx = Math.round((gameRng() - 0.5) * 4), jy = Math.round((gameRng() - 0.5) * 2);
      for (const ex of [11 + jx, 20 + jx]) for (let y = 6; y < 11; y += 2) this.setDot(ex, y + jy);
      return;
    }
    if (mood === 'loading' || mood === 'boot') {
      // a faint dotted ring round the face (a bright head spins round it while loading) and a soft smile
      for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2, lit = mood === 'boot' ? k % 2 === 0 : (((k - Math.floor(t * 30)) % 36) + 36) % 36 < 14; if (lit) this.setDot(CX + Math.cos(a) * 13, 11.5 + Math.sin(a) * 10.5); }
      if (mood === 'boot') { eyes(4, 7); smile(11, 20, 14, 2); }
      else for (let x = 9; x < 9 + Math.floor((t * 8) % 14); x++) this.setDot(x, 12);
      return;
    }
    if (mood === 'arrow') {
      // a bold arrow pointing the way (up = straight ahead), with a little row of dots under it that fills up
      // as you get closer
      const a = this.arrowAng || 0, ux = -Math.sin(a), uy = -Math.cos(a), px = -uy, py = ux, cx = CX, cy = 10.5;
      const line = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2); for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; this.setDot(x, y); this.setDot(x + px * 0.6, y + py * 0.6); } };
      const tx = cx + ux * 7, ty = cy + uy * 7;
      line(cx - ux * 6, cy - uy * 6, tx, ty);
      for (const s2 of [1, -1]) { const ca = Math.cos(2.5), sa = Math.sin(2.5) * s2; line(tx, ty, tx + (ux * ca - uy * sa) * 5.5, ty + (ux * sa + uy * ca) * 5.5); }
      const near = Math.max(1, Math.min(5, 6 - Math.ceil((this.arrowDist || 30) / 8))), blinkOn = Math.floor(t * 4) % 2 === 0;
      for (let k = 0; k < 5; k++) if (k < near - 1 || (k === near - 1 && blinkOn)) this.setDot(CX - 4 + k * 2, 21);
      return;
    }
    if (mood === 'sonar') {
      for (let k = 0; k < 2; k++) { const r = ((t * 8 + k * 6) % 12) + 1; this.darc(CX, 11.5, r * 1.2, r, 0, Math.PI * 2, 40, 2); }
      for (const [x, y] of [[15, 11], [16, 11], [15, 12], [16, 12]]) this.setDot(x, y);
      return;
    }
    if (mood === 'love') {
      const heart = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
      for (let y = 0; y < heart.length; y++) for (let x = 0; x < 7; x++) if (heart[y][x] === '1') for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) this.setDot(9 + x * 2 + a, 5 + y * 2 + b);
      return;
    }
    if (mood === 'uv') {
      // BLACKLIGHT: violet goggle-ring eyes whose pupils sweep side to side scanning for hidden ink, a little
      // "o" of concentration, and a scan line rolling down the screen
      const sw = Math.sin(t * 2.4) * 1.6;
      for (const ex of [10, 21]) { this.darc(ex, 8, 4, 3.6, 0, Math.PI * 2, 22); this.setDot(ex + sw, 8); this.setDot(ex + sw + 1, 8); this.setDot(ex + sw, 9); this.setDot(ex + sw + 1, 9); }
      this.dline(14, 7, 17, 7);
      this.darc(CX, 17, 1.8, 1.6, 0, Math.PI * 2, 10);
      const sy = Math.floor((t * 9) % PIP_H); for (let x = 1; x < PIP_W - 1; x += 2) this.setDot(x, sy);
      return;
    }
    if (mood === 'sleepy') {
      // idle too long: heavy half-shut eyes, a slow yawn, and little z's drifting up out of the corner
      this.dline(8, 9, 13, 9); this.dline(18, 9, 23, 9); this.dline(9, 8, 12, 8); this.dline(19, 8, 22, 8);
      const y = Math.sin(t * 0.9); if (y > 0.6) this.darc(CX, 16, 2.6, 2.2 * y, 0, Math.PI * 2, 16); else this.dline(13, 16, 18, 16);
      for (let k = 0; k < 2; k++) { const f = ((t * 0.5 + k * 0.5) % 1), x = 24 + f * 3 + k, yy = 9 - f * 7; if (yy > 0) { this.dline(x, yy, x + 2, yy); this.dline(x + 2, yy, x, yy + 2); this.dline(x, yy + 2, x + 2, yy + 2); } }
      return;
    }
    if (mood === 'cool') {
      // a job well done: white sunglasses with a glint running across them, and a sideways smirk
      for (const x0 of [6, 17]) { for (let y = 6; y <= 9; y++) for (let x = x0; x <= x0 + 8; x++) if (!(y === 9 && (x === x0 || x === x0 + 8))) this.setDot(x, y); }
      this.dline(14, 7, 17, 7);
      const gx = 4 + ((t * 14) % 26); for (let y = 6; y <= 9; y++) this.grid[Math.floor(y) * PIP_W + Math.floor(gx - y + 6)] = 0;
      for (let x = 13; x <= 22; x++) { const u = (x - 13) / 9; this.setDot(x, 16 + 1.6 * u * u - 0.4); }
      return;
    }
    if (mood === 'dizzy') {
      // knocked about: spiral eyes turning and a wobbly mouth
      for (const ex of [10, 21]) for (let k = 0; k < 18; k++) { const a = k * 0.62 + t * 7 * (ex < 16 ? 1 : -1), r = 0.6 + k * 0.22; this.setDot(ex + Math.cos(a) * r, 8 + Math.sin(a) * r * 0.9); }
      for (let x = 9; x <= 22; x++) this.setDot(x, 17 + Math.sin(x * 1.3 + t * 9) * 1.2);
      return;
    }
    if (mood === 'angry') {
      // furious: eyes slammed into hard slants and a jagged, gritted line of a mouth
      this.dline(7, 4, 13, 8); this.dline(7, 5, 13, 9); this.dline(24, 4, 18, 8); this.dline(24, 5, 18, 9);
      this.dline(10, 9, 12, 9); this.dline(19, 9, 21, 9);
      for (let x = 8; x <= 23; x++) this.setDot(x, 16 + ((x % 2) ? -1 : 1) * 0.9);
      return;
    }
    if (mood === 'curious') {
      // something interesting: one eye wide open, the other squinting, and a question mark
      for (let y = 4; y <= 11; y++) { this.setDot(10, y); this.setDot(11, y); }
      this.dline(18, 8, 22, 7);
      this.dline(12, 16, 18, 16);
      this.darc(26, 6, 2.2, 2, -Math.PI, Math.PI * 0.4, 10); this.dline(27, 8, 26, 10); this.setDot(26, 12.5);
      return;
    }
    if (mood === 'cry') {
      // heartbroken: drooping eyes, a trembling frown, and tears that run down and drip off the screen
      this.dline(8, 6, 13, 8); this.dline(23, 6, 18, 8);
      for (let x = 10; x <= 21; x++) { const u = (x - CX) / 5.5; this.setDot(x, 19 - 3 * (1 - u * u) + (Math.sin(t * 30 + x) > 0.7 ? 0.5 : 0)); }
      for (const ex of [11, 20]) { const f = (t * 0.8 + ex * 0.13) % 1; for (let k = 0; k < 3; k++) this.setDot(ex, 10 + f * 12 + k); }
      return;
    }
    if (mood === 'battery') {
      // carrying power: a green battery grin filling and draining as the charge pulses
      eyes(5, 4);
      this.dbox(8, 13, 23, 19); this.dline(24, 15, 24, 17);
      const lvl = Math.floor(((t * 3) % 1) * 5) + 1;
      for (let k = 0; k < lvl; k++) for (let y = 15; y <= 17; y++) { this.setDot(10 + k * 3, y); this.setDot(11 + k * 3, y); }
      return;
    }
    if (mood === 'sunny') {
      // the flashlight face: bar eyes over a round sun ringed with little rays
      eyes(5, 4);
      this.darc(CX, 16, 3, 3, 0, Math.PI * 2, 16);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + t * 0.8; this.setDot(CX + Math.cos(a) * 5, 16 + Math.sin(a) * 4.6); this.setDot(CX + Math.cos(a) * 6.4, 16 + Math.sin(a) * 5.8); }
      return;
    }
    if (mood === 'stars') {
      // starry-eyed: bright double bars with sparkles, and a wide dots-and-dashes grin
      eyes(8, 3, 2);
      for (const [x, y] of [[8, 3], [23, 3], [8, 11], [23, 11]]) { this.setDot(x, y); this.setDot(x - 1, y); this.setDot(x + 1, y); this.setDot(x, y - 1); this.setDot(x, y + 1); }
      for (let x = 7; x <= 24; x++) { const u = (x - CX) / 8.5; if (x % 3 !== 0) this.setDot(x, 14 + 4 * (1 - u * u)); }
      this.dline(9, 14, 22, 14);
      return;
    }
    if (mood === 'spooked' || mood === 'surprised') {
      // overload: four little stress dashes, wide eyes, a big grid mouth frozen open
      for (const [x, y] of [[5, 4], [8, 2], [23, 2], [26, 4]]) { this.setDot(x, y); this.setDot(x + (x < 16 ? -1 : 1), y - 1); }
      eyes(6, 4);
      this.dbox(9, 13, 22, 20);
      for (let x = 11; x < 22; x += 2) this.dline(x, 14, x, 19);
      this.dline(10, 16.5, 21, 16.5);
      return;
    }
    if (mood === 'grimace' || mood === 'threat' || mood === 'panic') {
      // danger: eyes angled down toward the middle over a tight brick-pattern grit
      this.dline(8, 5, 12, 8); this.dline(8, 6, 12, 9); this.dline(23, 5, 19, 8); this.dline(23, 6, 19, 9);
      this.dbox(8, 14, 23, 18);
      this.dline(9, 16, 22, 16);
      for (let x = 11; x < 23; x += 3) this.dline(x, 14, x, 16);
      for (let x = 9.5; x < 23; x += 3) this.dline(x, 16, x, 18);
      return;
    }
    if (mood === 'sad') {
      // a mistake: eye lines tilted down and out, an upside-down arc
      this.dline(12, 5, 10, 10); this.dline(19, 5, 21, 10);
      for (let x = 10; x <= 21; x++) { const u = (x - CX) / 5.5; this.setDot(x, 19 - 3 * (1 - u * u)); }
      return;
    }
    // smile / soft / wink / talk
    if (blinkShut) { this.dline(9, 8, 13, 8); this.dline(18, 8, 22, 8); }
    else if (mood === 'soft') { this.dline(9, 8, 13, 7); this.dline(18, 7, 22, 8); }
    else if (mood === 'wink') { for (let y = 5; y <= 10; y++) this.setDot(11, y); this.dline(18, 8, 22, 8); }
    else eyes(6, 4, 2);
    if (mood === 'soft') smile(12, 19, 14, 2);
    else if (mood === 'talk') { for (let x = 8; x <= 23; x++) this.setDot(x, 16 + Math.sin(x * 0.9 + t * 18) * (1.2 + Math.abs(Math.sin(t * 7)) * 1.4)); }
    else { smile(9, 22, 13, 4); smile(9, 22, 14, 4); }   // a big bold U smile, two dots thick
  },
  draw(mood) {
    const c = this.ctx, W = this.canvas.width, H = this.canvas.height;
    c.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2 + 4, R = W * 0.46;
    // the yellow star casing with two buttons and a speaker grille, and the round black screen
    c.fillStyle = 'rgb(236,192,40)'; c.strokeStyle = 'rgb(170,120,20)'; c.lineWidth = 3; c.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? R * 0.52 : R; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgb(110,200,90)'; c.beginPath(); c.arc(cx + R * 0.36, cy - R * 0.36, 3, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(230,90,60)'; c.beginPath(); c.arc(cx + R * 0.47, cy - R * 0.26, 3, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(150,100,20)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(cx - R * 0.5 + (k % 3) * 5 + Math.floor(k / 3) * 2.5, cy + R * 0.5 + Math.floor(k / 3) * 5, 1.4, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgb(120,122,126)'; c.beginPath(); c.arc(cx, cy, R * 0.47, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(8,9,10)'; c.beginPath(); c.arc(cx, cy, R * 0.41, 0, Math.PI * 2); c.fill();
    this.compose(mood);
    const color = this.moodColor(mood);
    const sx = R * 0.7 / PIP_W, sy = R * 0.56 / PIP_H, ox = cx - (PIP_W - 1) * sx / 2, oy = cy - (PIP_H - 1) * sy / 2;
    const jitter = mood === 'panic' ? (Math.sin(this.time * 50) > 0 ? 1 : -1) : 0;
    c.fillStyle = color;
    for (let y = 0; y < PIP_H; y++) for (let x = 0; x < PIP_W; x++) if (this.grid[y * PIP_W + x]) c.fillRect(ox + x * sx - 0.6 + jitter, oy + y * sy - 0.6, 1.3, 1.3);
    this.drawFace(color, jitter, mood);
  },
  // white dots normally; green for the battery, violet for the blacklight shades, a sick red when hacked
  moodColor(mood) {
    if (mood === 'battery') return 'rgb(120,255,120)';
    if (mood === 'arrow') return 'rgb(150,255,205)';
    if (mood === 'uv') return 'rgb(196,120,255)';
    if (mood === 'hacked') return gameRng() < 0.5 ? 'rgb(255,70,70)' : 'rgb(140,30,30)';
    if (mood === 'love') return 'rgb(255,120,170)';
    if (mood === 'angry') return 'rgb(255,120,90)';
    if (mood === 'cry') return 'rgb(150,200,255)';
    return 'rgb(236,242,240)';
  },
  drawFace(color, jitter, mood) {
    const c = this.faceCtx; if (!c) return;
    // Harlan takes over the glass: the set changes channel off Starby's face and his own picture comes up,
    // cropped round to fit the screen
    const harlanNow = mood === 'harlan';
    if (harlanNow && !this.wasHarlan && typeof HarlanTV !== 'undefined') HarlanTV.kick();
    this.wasHarlan = harlanNow;
    if (harlanNow && typeof HarlanTV !== 'undefined' && HarlanTV.ready) {
      c.clearRect(0, 0, 256, 256);
      c.save(); c.beginPath(); c.arc(128, 128, 127, 0, Math.PI * 2); c.clip();
      HarlanTV.draw(c, 0, 0, 256, 256, typeof Cast !== 'undefined' ? Cast.usher : null);
      c.restore();
      return;
    }
    // every other face is drawn in the style of the player's star model (cream bars and a flat smile), and
    // StarbyFace paints it onto the model's own screen; the little utility screens keep their lit dots
    if (typeof StarbyFace !== 'undefined' && !StarbyFace.DOTS[mood] && mood !== 'harlan') {
      // now and then he glances to one side
      const tNow = this.time || 0;
      if (!(this.glanceUntil > tNow - 6)) { this.glanceUntil = tNow + 4 + gameRng() * 5; this.glanceTo = 0; }
      if (tNow > this.glanceUntil - 1.3 && tNow < this.glanceUntil) this.glanceTo = this.glanceTo || (gameRng() < 0.5 ? -0.07 : 0.07);
      else if (tNow >= this.glanceUntil) { this.glanceTo = 0; this.glanceUntil = tNow + 4 + gameRng() * 5; }
      // (his eyes and smile rest centred on his screen - STARBY_AT.faceX - and glance from there)
      this.glanceX = (this.glanceX || 0) + ((this.glanceTo || 0) + (typeof STARBY_AT !== 'undefined' ? STARBY_AT.faceX : 0) - (this.glanceX || 0)) * 0.25;
      const bg = StarbyFace.bg;
      c.clearRect(0, 0, 256, 256);
      c.save(); c.beginPath(); c.arc(128, 128, 127, 0, Math.PI * 2); c.clip();
      c.fillStyle = 'rgb(' + (bg[0] | 0) + ',' + (bg[1] | 0) + ',' + (bg[2] | 0) + ')'; c.fillRect(0, 0, 256, 256);
      StarbyFace.draw(c, mood, mood === 'smile' || mood === 'talk' || mood === 'sunny' ? 'rgb(255,176,70)' : color, this);   // (his own warm amber LEDs)
      c.restore();
      return;
    }
    if (mood === 'harlan' && typeof Cast !== 'undefined' && Cast.screenCanvas) {
      // Harlan's CRT face fills the round glass: rolling, tearing, with scan lines and a sick green cast
      c.clearRect(0, 0, 256, 256);
      c.save(); c.beginPath(); c.arc(128, 128, 127, 0, Math.PI * 2); c.clip();
      c.fillStyle = 'rgb(4,6,5)'; c.fillRect(0, 0, 256, 256);
      const roll = (this.time * 90) % 256, tear = gameRng() < 0.18 ? (gameRng() - 0.5) * 40 : 0;
      c.globalAlpha = 0.92; c.drawImage(Cast.screenCanvas, -36 + tear, 20, 328, 246); c.globalAlpha = 1;
      c.fillStyle = 'rgba(40,255,140,0.10)'; c.fillRect(0, 0, 256, 256);
      c.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = 0; y < 256; y += 4) c.fillRect(0, y, 256, 2);
      c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(0, roll, 256, 18);
      if (gameRng() < 0.25) { c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, gameRng() * 256, 256, 3); }
      c.restore();
      return;
    }
    // an opaque black glass screen (fills the whole texture) with a faint grid of unlit dots, then the lit ones
    c.clearRect(0, 0, 256, 256);
    c.save(); c.beginPath(); c.arc(128, 128, 127, 0, Math.PI * 2); c.clip();   // round glass: the corners are cut away
    c.fillStyle = 'rgba(6,7,8,1)'; c.fillRect(0, 0, 256, 256);
    const sx = 212 / PIP_W, sy = 170 / PIP_H, ox = 128 - (PIP_W - 1) * sx / 2, oy = 128 - (PIP_H - 1) * sy / 2;
    c.fillStyle = 'rgba(255,255,255,0.05)';
    for (let y = 0; y < PIP_H; y++) for (let x = 0; x < PIP_W; x++) if (!this.grid[y * PIP_W + x]) c.fillRect(ox + x * sx - 1.2, oy + y * sy - 1.2, 2.4, 2.4);
    // lit dots: chunky, with a soft glow round each so the face reads from arm's length
    // (fat dots that merge into bold strokes, so the face still reads when the screen is small on your wrist)
    c.fillStyle = color; c.shadowColor = color; c.shadowBlur = 10;
    for (let y = 0; y < PIP_H; y++) for (let x = 0; x < PIP_W; x++) if (this.grid[y * PIP_W + x]) { c.beginPath(); c.arc(ox + x * sx + jitter * 2, oy + y * sy, sx * 0.78, 0, Math.PI * 2); c.fill(); }
    c.shadowBlur = 0;
    // a soft glare across the glass
    c.fillStyle = 'rgba(255,255,255,0.06)'; c.beginPath(); c.ellipse(92, 68, 60, 22, -0.4, 0, Math.PI * 2); c.fill();
    c.restore();
  }
};
const _mon = { r: V3.create(), u: V3.create(), n: V3.create(), p: V3.create(), q: V3.create(), w: V3.create() };
const _cMouse = { pts: [V3.create(), V3.create(), V3.create(), V3.create(), V3.create(), V3.create()] };
