// =====================================================================================
// GAME: global state machine, director (objectives, actions, sub-states), checkpoints,
// jumpscare override, failure/victory flow, per-frame update and scene submission.
// =====================================================================================

const STATE = {
  BOOT_LOADING: 'BOOT_LOADING', MAIN_MENU: 'MAIN_MENU', SETTINGS_PANEL: 'SETTINGS_PANEL', CREDITS: 'CREDITS',
  CINEMATIC_VHS: 'CINEMATIC_VHS', GAMEPLAY_ACTIVE: 'GAMEPLAY_ACTIVE', INTERACTIVE_PUZZLE: 'INTERACTIVE_PUZZLE',
  CHASE_SEQUENCE: 'CHASE_SEQUENCE', JUMPSCARE: 'JUMPSCARE', PAUSED: 'PAUSED', FAILURE_STATE: 'FAILURE_STATE', VICTORY: 'VICTORY'
};
// Protocol aliases: MENU / PLAYING / PAUSED / GAME_OVER
STATE.MENU = STATE.MAIN_MENU; STATE.PLAYING = STATE.GAMEPLAY_ACTIVE; STATE.GAME_OVER = STATE.FAILURE_STATE;

// one per level (the Ward updates its own as you go)
const OBJECTIVES = [
  'THE WARD. Find a way out of the hospital wing. Harlan said to take what is in the prep-room vault, through the east door of the trauma ward.',
  'A BETTER PLACE. Get through the village gate. Its lock is an electric scanner - the beacon on the lookout tower still holds a bolt.',
  'THE PRODUCTION FLOOR. Get across the conveyor halls to the freight lift on the far side.',
  'THE LOWER LAB CORRIDORS. Find your way through the sub-basement to the freight lift.',
  'THE CORE REACTOR. Climb to the upper scaffolding.',
  'SUNNYSIDE HOME. Harlan said Oliver has them caged under the dome. Find them.'
];
// the death screen's line, white on the dead tape: sometimes your friends pulling you back up, sometimes
// something colder that was watching you go down (per cause of death, and the general ones)
const DEATH_LINES = {
  DEFAULT: [
    'Get up.',
    'Don\'t stay down. We need you.',
    'Find the orphans. They\'re still waiting.',
    'Not yet. Open your eyes.',
    'Somebody has to bring them home.',
    'Nobody leaves the Home. They just stop moving.',
    'You were so close. They always are.',
    'Merriweather Works thanks you for your contribution.',
    'It saw you first.',
    'Lie still. It\'s easier.',
    'Your heart was so loud.',
    'Another empty bed. Another name to forget.'
  ],
  CRUSHED: ['Timing. It\'s all timing.', 'Flat as a paper doll.'],
  SCALDED: ['The steam keeps its own rhythm.', 'Listen for the hiss next time.'],
  'THE SURGEON': ['He saw you look away.', 'Visiting hours are over.', 'Lie still. Doctor\'s orders.', 'He only hunts what he can see.']
};
// the death screen: black, a dead tape - snow, scanlines, a tracking band rolling down through it and the odd
// tear across it; the words shake with the picture
const FailTape = {
  cv: null, g: null, img: null, seed: 7,
  draw(t, dt) {
    if (!this.cv) { this.cv = document.getElementById('failCanvas'); if (!this.cv) return; this.g = this.cv.getContext('2d'); this.img = this.g.createImageData(this.cv.width, this.cv.height); }
    const W = this.cv.width, H = this.cv.height, d = this.img.data;
    const band = ((t * 0.42) % 1.4 - 0.2) * H, tear = Math.random() < 0.12 ? (Math.random() * H) | 0 : -999, tearH = 3 + (Math.random() * 9) | 0;
    // the picture comes in out of nothing over the first half second
    const k = clamp(t / 0.5, 0, 1);
    let s = this.seed = (this.seed * 1103515245 + 12345) >>> 0 || 1;
    for (let y = 0; y < H; y++) {
      const db = Math.abs(y - band), inBand = db < 14 ? 1 - db / 14 : 0, scan = (y & 1) ? 0.5 : 1;
      const torn = y >= tear && y < tear + tearH, streak = Math.random() < 0.015;
      const lift = (torn ? 120 : 0) + (streak ? 50 : 0) + inBand * 70;
      for (let x = 0; x < W; x++) {
        s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
        const n = (s >>> 24) / 255, v = (n * n * 30 + (n > 0.35 ? lift : lift * 0.2)) * scan * k, i = (y * W + x) * 4;
        d[i] = v; d[i + 1] = v * 0.94; d[i + 2] = v * 1.08; d[i + 3] = 255;
      }
    }
    this.g.putImageData(this.img, 0, 0);
    // the words jitter with the picture, and now and then jump
    const jump = Math.random() < 0.05, j = jump ? 9 : 1.6;
    const big = document.getElementById('failBig');
    if (big) {
      const dx = (Math.random() * 2 - 1) * j, dy = (Math.random() * 2 - 1) * j * 0.4, c = 1 + Math.random() * (jump ? 5 : 1.5);
      big.style.transform = 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px))';
      big.style.textShadow = c.toFixed(1) + 'px 0 rgba(255,40,80,0.55), ' + (-c).toFixed(1) + 'px 0 rgba(40,220,255,0.55)';
      big.style.opacity = (Math.random() < 0.04 ? 0.3 : 0.88 + Math.random() * 0.12) * clamp((t - 0.35) / 0.4, 0, 1);
    }
  },
  start() { }
};
// where each level starts (and its checkpoint puts you): the trauma ward floor where you wake, facing the
// monitor wall, then each level's arrival lift (Chapter builds the cars)
const CHECKPOINT_POSES = [
  { pos: [24.1, 0, -230.6], yaw: Math.PI }, { pos: [122.4, 0, -242.4], yaw: -Math.PI / 2 }, { pos: [0, 0, -53.3], yaw: 0 },
  { pos: [0, 0, -123.3], yaw: 0 }, { pos: [-16, 0, -263.3], yaw: 0 }, { pos: [-15, 0, -341.3], yaw: 0 }
];

let state = null;
const HANDLERS = {
  BOOT_LOADING: { enter() { UI.show('loading'); Splash.start(); }, exit() { UI.hide('loading'); }, update(dt) { Loader.step(); } },
  MAIN_MENU: {
    enter() { UI.show('menu'); Input.exitLock(); Monster.setMenuPose(); Game.menuTime = 0; Game.refreshContinue(); UI.setMenuPage(UI.menuBooted ? UI.menuPage : 'title'); UI.menuBooted = true; Renderer.post.fade = 0; },
    exit() { UI.hide('menu'); UI.hideMenuPages(); },
    update(dt) {
      if (Input.justPressed.has('ArrowDown') || Input.justPressed.has('KeyS') || Input.justPressed.has('ArrowRight') || Input.justPressed.has('KeyD')) UI.menuNav(1);
      if (Input.justPressed.has('ArrowUp') || Input.justPressed.has('KeyW') || Input.justPressed.has('ArrowLeft') || Input.justPressed.has('KeyA')) UI.menuNav(-1);
      if (Input.justPressed.has('Escape') || Input.justPressed.has('Backspace')) { if (UI.menuPage === 'ch6') { sfx('uiBack'); UI.setMenuPage('chapters'); } else if (UI.menuPage === 'chapters') { sfx('uiBack'); UI.setMenuPage('title'); } }
      if (Input.justPressed.has('Enter') || Input.justPressed.has('Space') || Input.padJust(0)) UI.menuActivate();
      Game.menuUpdate(dt);
    }
  },
  SETTINGS_PANEL: {
    enter() { UI.show('settings'); Input.exitLock(); Settings.buildUI(); },
    exit() { UI.hide('settings'); },
    update(dt) { if (!Settings.capturing && (Input.justPressed.has('Escape') || Input.padJust(1))) { Game.uiAction('settingsBack'); return; } Settings.navUpdate(); if (Game.settingsReturn === STATE.MAIN_MENU) Game.menuUpdate(dt); }
  },
  CREDITS: {
    enter() { UI.show('credits'); },
    exit() { UI.hide('credits'); },
    update(dt) { if (Input.justPressed.has('Escape') || Input.justPressed.has('Enter') || Input.padJust(1)) Game.uiAction('creditsBack'); Game.menuUpdate(dt); }
  },
  CINEMATIC_VHS: {
    enter() { UI.show('vhs'); Input.exitLock(); Renderer.post.vhsBoost = 0.6; },
    exit() { UI.hide('vhs'); Renderer.post.vhsBoost = 0; },
    update(dt) {
      // tapes play through on their own: no skipping
      VHS.update(dt);
      Audio.updateDrone(0.1, true);
    }
  },
  GAMEPLAY_ACTIVE: { enter(prev) { Game.enterGameplay(prev); }, exit(next) { Game.exitGameplay(next); }, update(dt) { Game.simulate(dt); } },
  INTERACTIVE_PUZZLE: { enter(prev) { Game.enterGameplay(prev); }, exit(next) { Game.exitGameplay(next); }, update(dt) { Game.simulate(dt); } },
  CHASE_SEQUENCE: { enter(prev) { Game.enterGameplay(prev); }, exit(next) { Game.exitGameplay(next); }, update(dt) { Game.simulate(dt); } },
  JUMPSCARE: { enter() { Game.beginJumpscare(); }, exit() {}, update(dt) { Game.updateJumpscare(dt); } },
  PAUSED: {
    enter() { UI.show('pause'); Input.exitLock(); Input.releaseAll(); if (Audio.ctx) Audio.updateChase(false); Inventory.pick = 0; Inventory.render(); },
    exit() { UI.hide('pause'); Inventory.focusNote = -1; Inventory.closeNote(); },
    update(dt) {
      // Esc with a note blown up full screen just puts the note down
      if (Inventory.openNote >= 0 && (Input.justPressed.has('Escape') || Input.padJust(1))) { sfx('uiBack'); Inventory.closeNote(); return; }
      if (Input.justPressed.has('Escape') || Input.justPressed.has('KeyP') || Input.padJust(9) || Input.padJust(1)) { Game.uiAction('resume'); return; }
      Inventory.update();
      Audio.updateDrone(Game.threat * 0.5, true);
    }
  },
  FAILURE_STATE: {
    enter() { UI.show('fail'); sfx('gameover'); sfx('deathTape'); Game.failTimer = 0; Input.exitLock(); Game.showGetUp(); FailTape.start(); },
    exit() { UI.hide('fail'); },
    update(dt) {
      Game.failTimer += dt;
      Renderer.post.fade = 1;
      FailTape.draw(Game.failTimer, dt);
      Renderer.post.redWave = Math.max(0, Renderer.post.redWave - dt * 0.8);
      if (Game.failTimer > FEEL.failCard || ((Input.justPressed.has('Enter') || Input.justPressed.has('Space') || Input.padJust(0)) && Game.failTimer > 0.4)) Game.uiAction('rewind');
    }
  },
  VICTORY: {
    enter() { UI.show('win'); sfx('victory'); Input.exitLock(); },
    exit() { UI.hide('win'); },
    update(dt) { if (Input.justPressed.has('Enter') || Input.justPressed.has('Space') || Input.justPressed.has('Escape') || Input.padJust(0)) Game.uiAction('winDone'); Game.menuUpdate(dt); }
  }
};
function setState(next) {
  if (next === state || !HANDLERS[next]) return;
  const prev = state;
  if (prev) HANDLERS[prev].exit(next);
  state = next;
  Game.state = next;
  HANDLERS[next].enter(prev);
}

const GAMEPLAY_STATES = new Set([STATE.GAMEPLAY_ACTIVE, STATE.INTERACTIVE_PUZZLE, STATE.CHASE_SEQUENCE]);

// a set is worth drawing only on screen and near enough to read: the Ward alone has dozens of them, and its sector
// stays visible from the cable car and A Better Place
function crtInView(p, r, eye) { return V3.dist(p, eye) < 42 && Renderer.sphereVisible(p, r); }
// one television standing on (x, y, z), facing yaw: k is its kind (TVS, in 19_sculpt); its colour is one of the few
// that kind came in, by where it stands. Its picture is drawn separately (TVGlass)
function drawCRT(R, x, y, z, yaw, sc, k) {
  const T = TVS[k | 0], ok = Sculpt.ready(T.id + '_trim'); if (!ok) return;
  const C = T.shells[Math.abs(Math.round(x * 5 + z * 3)) % T.shells.length], it = R.trs(T.id + '_case', MAT[T.mat], x, y, z, yaw, 0, 0, sc, sc, sc);
  if (it) { it.tint[0] = C[0]; it.tint[1] = C[1]; it.tint[2] = C[2]; }
  const tr = R.trs(T.id + '_trim', MAT.rubber, x, y, z, yaw, 0, 0, sc, sc, sc); if (tr) tr.tint[0] = tr.tint[1] = tr.tint[2] = T.trim || 1.75; if (tr && T.cream) { tr.tint[1] *= 0.92; tr.tint[2] *= 0.74; }
  // the power lamp, once you are near enough to see it
  if (V3.dist(V3.set(_g.p3, x, y, z), Player.eyePos) < 7 * sc + 2) {
    const c = Math.cos(yaw), s = Math.sin(yaw), l = T.led, q = R.trs('sphereLow', MAT.plastic, x + (l[0] * c + l[2] * s) * sc, y + l[1] * sc, z + (-l[0] * s + l[2] * c) * sc, yaw, 0, 0, 0.004 * sc, 0.004 * sc, 0.003 * sc, false);
    if (q) { q.tint[0] = 0.5; q.tint[1] = q.tint[2] = 0.05; q.emis[0] = 2.6; q.emis[1] = 0.12; q.emis[2] = 0.08; }
  }
}
// which kind the n-th set is, when the level hasn't said: round all six, so no two in a row match
function tvKind(n) { return (n * 5 + 1) % TVS.length; }
// a picture on a set's glass: the same picture and material as the flat screen it was made for, on a tube that
// bulges toward you, so a lamp slides across it as you walk past. One curved mesh serves every set.
const TVGlass = {
  prim: null, m: M4.create(),
  mesh() {
    const n = 12, v = [], i = [];
    for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) {
      const x = a / n - 0.5, y = b / n - 0.5, u = x * 2, w = y * 2, B = TV.bulge, nx = 2 * u * (1 - w * w * 0.8) * B / (TV.w / 2), ny = 2 * w * (1 - u * u * 0.8) * B / (TV.h / 2), l = Math.hypot(nx, ny, 1);
      v.push(x, y, -(1 - u * u) * (1 - w * w * 0.8) * B - (1 - w * w) * 0.2 * B, nx / l, ny / l, -1 / l, 1 - a / n, 1 - b / n);
      if (a < n && b < n) { const p = b * (n + 1) + a; i.push(p, p + n + 1, p + 1, p + 1, p + n + 1, p + n + 2); }
    }
    return { vertices: new Float32Array(v), indices: new Uint16Array(i), node: M4.create(), gpu: null, tris: n * n * 2 };
  },
  // the asset, put on the curved mesh (kept on the flat one)
  of(asset) {
    if (asset.tube) return asset.tube;
    if (!this.prim) { this.prim = this.mesh(); Assets.upload({ materials: [], prims: [this.prim] }); }
    return (asset.tube = Object.assign({}, asset, { prims: [Object.assign({}, this.prim, { material: asset.materials[0] })] }));
  },
  put(asset, x, y, z, yaw, sc, lift, k, fwd) {
    if (!asset || !asset.ready) return null;
    const T = TVS[k | 0], c = Math.cos(yaw), s = Math.sin(yaw), lz = T.z * sc - (fwd || 0), lx = T.x * sc;
    M4.compose(this.m, x + lx * c + lz * s, y + T.y * sc, z - lx * s + lz * c, yaw, 0, 0, T.w * sc, T.h * sc, sc);
    const q = AssetQueue.push(this.of(asset), this.m, false); if (q) q.tint[3] = lift;
    return q;
  },
  // nothing to show yet: a dim, flickering tube
  snow(R, x, y, z, yaw, sc, n, k) {
    const T = TVS[k | 0], c = Math.cos(yaw), s = Math.sin(yaw), lz = T.z * sc, lx = T.x * sc;
    const q = R.trs('box', MAT.screen, x + lx * c + lz * s, y + T.y * sc, z - lx * s + lz * c, yaw, 0, 0, T.w * sc, T.h * sc, 0.01, false);
    if (q) { q.emis[0] = n * 0.8; q.emis[1] = n; q.emis[2] = n * 1.3; }
  }
};
const Game = {
  nameKnown: false,
  lampPos: V3.create(), lampSet: false, armPort: [V3.create(), V3.create()], armPortSet: [false, false], vmK: [1, 1], vmHit: makeHit(), handPort: [V3.create(), V3.create()], handPortSet: [false, false],
  state: null, stage: 0, time: 0, muted: false, threat: 0, aimHot: false, invulnerable: false,
  menuTime: 0, settingsReturn: STATE.MAIN_MENU, resumeState: STATE.GAMEPLAY_ACTIVE, failTimer: 0, jumpTimer: 0,
  hasSave: false, chaseActive: false, victoryTimer: -1, fadeIn: 0, failReason: '', talkLock: false, dialogueLock: true,
  fracture: new Float32Array([0, -100, 0, 0]), fractureAmt: 0,
  scene: null, aimHit: makeHit(), menuEye: V3.create(),
  checkpoint: {
    valid: false, stage: 0, pos: V3.create(0, 0, 5.5), yaw: 0, doors: new Float32Array(48), doorLocked: new Uint8Array(48),
    receptacles: new Uint8Array(64), levers: new Uint8Array(64), pegsLocked: new Uint8Array(64), tapes: new Uint8Array(16), pickups: new Uint8Array(32),
    triggers: new Uint8Array(32), steamActive: 1, monsterMode: 0,
    // morsel: Mr. Morsel was with you (he comes back with you); reactor: how far the transfer bay got (Reactor.flag);
    // cages: how far Sunnyside's cage scene got (Cages.flag)
    flags: { morsel: 0, reactor: 0, cages: 0, host: 0, lab: 0 }
  },

  init() {
    // sound always starts ON: a mute left over from an earlier session must never silence a new one
    this.muted = false; save('muted', '0');
    this.scene = {
      flash: { on: true, intensity: LIGHTING.flashIntensity, pos: V3.create(), dir: V3.create(0, 0, -1), tint: new Float32Array([1, 1, 1]) },
      shadows: true, sectorVisible: Streaming.visible, lights: Lights.visible, fogDensity: LIGHTING.fogDensity,
      fracture: this.fracture, fractureAmt: 0
    };
    EventBus.on(EV.POWER_ON, (x, y, z) => { this.pulseLightsNear(x, y, z, 1.5); });
    EventBus.on(EV.HAND_HIT, (x, y, z) => { this.aimHot = false; });
    UI.setMuteLabel();
  },

  isGameplay() { return GAMEPLAY_STATES.has(state); },

  refreshContinue() {
    const cp = loadJSON('checkpoint');
    this.hasSave = !!(cp && typeof cp.stage === 'number' && cp.stage >= 0 && cp.stage < CHECKPOINT_POSES.length);
    UI.el.btnContinue.disabled = !this.hasSave;
  },

  // ---------- UI actions ----------
  // LEVEL SELECT: jump straight to any level, with what you would be carrying by then
  startAtStage(st) {
    document.getElementById('levelPanel').classList.remove('on');
    this.resetGame();
    st = clamp(st | 0, 0, CHECKPOINT_POSES.length - 1);
    Gear.handsLost = false; Gear.hasMask = true;
    // the levels before this one are behind you: their fuses and keys are in your pocket
    for (const p of Gear.pickups) if (p.kind === 'key' && p.sector < st) p.taken = true;
    this.stage = st;
    this.pickMorsel = st >= 2;
    this.saveCheckpoint(st);
    this.pickMorsel = false;
    this.restoreCheckpoint();
    if (st === 0) Collapse.start(); else UI.showAreaTitle(CHAPTER_LEVELS[st].name);
    setState(STATE.GAMEPLAY_ACTIVE);
  },
  uiAction(act) {
    if (typeof act === 'string' && act.indexOf('level:') === 0) { sfx('tapeInsert'); this.startAtStage(parseInt(act.slice(6), 10)); return; }
    switch (act) {
      case 'new': this.startNewGame(); break;
      case 'continue': if (this.hasSave) this.continueGame(); break;
      case 'settings': this.settingsReturn = state === STATE.PAUSED ? STATE.PAUSED : STATE.MAIN_MENU; setState(STATE.SETTINGS_PANEL); break;
      case 'settingsBack': sfx('uiBack'); setState(this.settingsReturn); break;
      case 'credits': setState(STATE.CREDITS); break;
      case 'creditsBack': sfx('uiBack'); setState(STATE.MAIN_MENU); break;
      case 'quit': this.quit(); break;
      case 'resume': if (state === STATE.PAUSED) { setState(this.resumeState); Input.requestLock(); } break;
      case 'pause': if (this.isGameplay()) { this.resumeState = state; setState(STATE.PAUSED); } break;
      case 'checkpoint': if (state === STATE.PAUSED) { this.restoreCheckpoint(); setState(STATE.GAMEPLAY_ACTIVE); } break;
      case 'mainmenu': UI.menuPage = 'ch6'; setState(STATE.MAIN_MENU); break;
      case 'play': sfx('uiClick'); UI.setMenuPage('chapters'); break;
      case 'load': this.refreshContinue(); if (this.hasSave) this.continueGame(); else UI.setMenuPage('chapters'); break;
      case 'exitChapters': sfx('uiBack'); UI.setMenuPage('title'); break;
      case 'chapter6': sfx('tapeInsert'); UI.setMenuPage('ch6'); break;
      case 'levels': document.getElementById('levelPanel').classList.add('on'); break;
      case 'levelsBack': sfx('uiBack'); document.getElementById('levelPanel').classList.remove('on'); break;
      case 'lockedChapter': {
        sfx('deny');
        const b = UI.menuButtons()[UI.menuIndex];
        if (b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
        break;
      }
      case 'loadGame': if (state === STATE.PAUSED) { this.refreshContinue(); if (this.hasSave) this.continueGame(); } break;
      case 'mute': this.toggleMute(); break;
      case 'rewind': if (state === STATE.FAILURE_STATE) { this.restoreCheckpoint(); setState(STATE.GAMEPLAY_ACTIVE); } break;
      case 'winDone': if (state === STATE.VICTORY) setState(STATE.MAIN_MENU); break;
    }
  },
  // death screen: your allies shout you back onto your feet, then the checkpoint reloads
  showGetUp() {
    const own = DEATH_LINES[this.failReason], pool = own && Math.random() < 0.6 ? own : DEATH_LINES.DEFAULT;
    document.getElementById('failBig').textContent = pool[(Math.random() * pool.length) | 0];
    document.getElementById('failWho').textContent = '';
  },
  quit() {
    save('checkpoint', '');
    UI.el.menu.querySelector('.desc').textContent = 'Transmission ended. You can close this tab - or press NEW GAME to go back down.';
    try { window.close(); } catch (err) { /* browsers only close script-opened tabs */ }
  },
  toggleMute() {
    this.muted = !this.muted;
    Audio.init(); Audio.applyVolumes();
    if (this.muted) Voices.stop();
    UI.setMuteLabel();
    if (typeof toast === 'function') toast(this.muted ? 'SOUND OFF - press M or the SOUND button to turn it back on' : 'SOUND ON');
  },

  startNewGame() {
    this.resetGame(); Inventory.forget();
    // the chapter opens strapped to a gurney in the Ward's corridor (Collapse), then on the trauma ward floor
    this.saveCheckpoint(0);
    Collapse.start();
    VHS.play(0, () => { setState(STATE.GAMEPLAY_ACTIVE); });
    setState(STATE.CINEMATIC_VHS);
  },
  continueGame() {
    const cp = loadJSON('checkpoint');
    this.resetGame();
    if (cp) this.applySerialized(cp);
    this.restoreCheckpoint();
    setState(STATE.GAMEPLAY_ACTIVE);
  },

  // Resets every mutable gameplay field (the list is cross-checked against the declarations above)
  // replay a found tape from the pause screen's VHS TAPES tab; back to the pause screen when it ends
  watchTape(id) {
    if (!TAPES[id]) return;
    const back = state === STATE.PAUSED ? STATE.PAUSED : STATE.GAMEPLAY_ACTIVE;
    VHS.play(id, () => { setState(back); if (back === STATE.PAUSED) Inventory.render(); });
    setState(STATE.CINEMATIC_VHS);
  },
  // YOUR NAME: nobody uses it until you find it out - your own personnel file in the records office, the
  // records phone, or (if you miss both) Harlan on the Intake monitor
  revealName(src) {
    if (this.nameKnown) return;
    this.nameKnown = true; save('nameKnown', true);
    if (src === 'file') {
      GrabPack.showHint('PERSONNEL FILE: RICHARD "RICH" LOVEITZ - that is you');
      Dialogue.say('THIMBLE', 'Richard Loveitz. Rich. ...That\'s YOU, bud? You never told me your name. I\'d have stitched it on something.');
    }
    Pip.react('stars', 2.5);
  },
  resetGame() {
    // (Harlan has your name from the first scene: it is never hidden in this chapter)
    this.nameKnown = true; save('nameKnown', true);
    if (this.tv) { this.tv = null; if (VHS.tape) VHS.halt(); }
    this.stage = 0; this.time = 0; this.threat = 0; this.chaseActive = false; this.victoryTimer = -1; this.invulnerable = false;
    Boss.reset();
    this.fracture[0] = 0; this.fracture[1] = -100; this.fracture[2] = 0; this.fracture[3] = 0; this.fractureAmt = 0;
    this.failTimer = 0; this.jumpTimer = 0; this.fadeIn = 1;
    for (const d of Level.doors) { d.open = d.initialOpen; d.target = d.initialOpen; d.locked = false; d.slam = false; d.speed = 0.55; d.moving = false; d.collider.enabled = d.open < 0.97; d.collider.min[1] = d.open * d.height; }
    for (const r of Level.receptacles) { r.powered = false; r.denyFlash = 0; r.scanT = -1; r.scanPending = false; }
    for (const l of Level.levers) { l.pulled = false; l.wrench = 0; l.grab = null; l.angle = LEVER_UP; }
    for (const p of Level.pegs) { p.linked = false; p.locked = false; }
    for (const t of Level.tapes) t.collected = false;
    for (const t of Level.triggers) t.fired = false;
    for (const L of Level.lockers) { L.door = 0; L.doorTarget = 0; L.doorTimer = 0; L.occupied = false; }
    this.hidTip = false;
    Steam.setAll(true);
    Gear.reset(); HandWork.reset(); ElementKit.reset(); Ward.reset(); Collapse.reset(); Chapter.reset(); Reactor.reset(); Cages.reset(); HarlanHost.reset(); Escape.reset(); LowerLab.reset(); Plush.reset(); Flares.reset(); LeftHand.reset(); Squeeze.reset(); Inventory.reset(); Puzzles.reset(); Dread.reset();
    ProtoSounds.reset(); Models.reset();
    Level.resetBreakables();
    Lights.blackout = 0; Lights.threatLevel = 0;
    for (const L of Level.lightEntities) { L.pulse = 0; L.enabled = true; }
    GrabPack.reset();
    Particles.clear();
    Monster.reset();
    Cast.reset();
    EventBus.clear();
    sfxLog.length = 0;
    const pose = CHECKPOINT_POSES[0];
    V3.set(_g.v, pose.pos[0], pose.pos[1], pose.pos[2]);
    Player.reset(_g.v, pose.yaw);
    Player.flashOn = true;
    UI.setObjective(OBJECTIVES[0]);
    Renderer.post.fear = 0; Renderer.post.redWave = 0; Renderer.post.flash = 0; Renderer.post.fade = 0;
  },

  // ---------- checkpoints ----------
  saveCheckpoint(stage) {
    const cp = this.checkpoint;
    cp.valid = true; cp.stage = stage;
    const pose = CHECKPOINT_POSES[stage];
    V3.set(cp.pos, pose.pos[0], pose.pos[1], pose.pos[2]); cp.yaw = pose.yaw;
    for (let i = 0; i < Level.doors.length; i++) { cp.doors[i] = Level.doors[i].target; cp.doorLocked[i] = Level.doors[i].locked ? 1 : 0; }
    for (let i = 0; i < Level.receptacles.length; i++) cp.receptacles[i] = Level.receptacles[i].powered ? 1 : 0;
    for (let i = 0; i < Level.levers.length; i++) cp.levers[i] = Level.levers[i].pulled ? 1 : 0;
    for (let i = 0; i < Level.pegs.length; i++) cp.pegsLocked[i] = Level.pegs[i].locked ? 1 : 0;
    for (let i = 0; i < Level.tapes.length; i++) cp.tapes[i] = Level.tapes[i].collected ? 1 : 0;
    for (let i = 0; i < Level.triggers.length; i++) cp.triggers[i] = Level.triggers[i].fired ? 1 : 0;
    for (let i = 0; i < Gear.pickups.length; i++) cp.pickups[i] = Gear.pickups[i].taken ? 1 : 0;
    cp.steamActive = Level.steam.length && Level.steam[0].active ? 1 : 0;
    { const P = typeof Cast !== 'undefined' && Cast.plush; cp.flags.morsel = stage > 0 && ((P && !P.hidden) || this.pickMorsel) ? 1 : 0; }
    cp.flags.reactor = stage === 4 && typeof Reactor !== 'undefined' ? Reactor.flag() : 0;
    cp.flags.cages = stage === 5 && typeof Cages !== 'undefined' ? Cages.flag() : 0;
    cp.flags.escape = stage === 5 && typeof Escape !== 'undefined' ? Escape.flag() : 0;
    cp.flags.host = stage >= 1 || (typeof HarlanHost !== 'undefined' && HarlanHost.flag()) ? 1 : 0;
    cp.flags.lab = stage === 3 && typeof LowerLab !== 'undefined' ? LowerLab.flag() : 0;
    // (nothing stalks you from a checkpoint yet: the levels that set a stalker on you will say so here)
    cp.monsterMode = 0;
    if (stage > 0) { sfx('checkpoint'); EventBus.emit(EV.CHECKPOINT, 0, 0, 0, stage, 0); UI.vhsIcon('SAVING'); }
    save('checkpoint', JSON.stringify(this.serialize()));
  },
  serialize() {
    const cp = this.checkpoint;
    return {
      stage: cp.stage, doors: Array.from(cp.doors.subarray(0, Level.doors.length)), doorLocked: Array.from(cp.doorLocked.subarray(0, Level.doors.length)),
      receptacles: Array.from(cp.receptacles.subarray(0, Level.receptacles.length)), levers: Array.from(cp.levers.subarray(0, Level.levers.length)),
      pegsLocked: Array.from(cp.pegsLocked.subarray(0, Level.pegs.length)), tapes: Array.from(cp.tapes.subarray(0, Level.tapes.length)),
      triggers: Array.from(cp.triggers.subarray(0, Level.triggers.length)), steamActive: cp.steamActive, monsterMode: cp.monsterMode,
      pickups: Array.from(cp.pickups.subarray(0, Gear.pickups.length)), flags: { morsel: cp.flags.morsel, reactor: cp.flags.reactor, cages: cp.flags.cages, host: cp.flags.host | 0, lab: cp.flags.lab | 0, escape: cp.flags.escape | 0 }
    };
  },
  // Defensive parse of stored data: every field is range-checked; corrupt data falls back to stage 0.
  applySerialized(o) {
    const cp = this.checkpoint;
    const num = (v, lo, hi, d) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : d);
    const arr = (src, dst, n, hi) => { for (let i = 0; i < n; i++) dst[i] = Array.isArray(src) ? num(src[i], 0, hi, 0) : 0; };
    cp.stage = Math.round(num(o.stage, 0, CHECKPOINT_POSES.length - 1, 0));
    const pose = CHECKPOINT_POSES[cp.stage];
    V3.set(cp.pos, pose.pos[0], pose.pos[1], pose.pos[2]); cp.yaw = pose.yaw;
    arr(o.doors, cp.doors, Level.doors.length, 1); arr(o.doorLocked, cp.doorLocked, Level.doors.length, 1);
    arr(o.receptacles, cp.receptacles, Level.receptacles.length, 1); arr(o.levers, cp.levers, Level.levers.length, 1);
    arr(o.pegsLocked, cp.pegsLocked, Level.pegs.length, 1); arr(o.tapes, cp.tapes, Level.tapes.length, 1);
    arr(o.triggers, cp.triggers, Level.triggers.length, 1);
    arr(o.pickups, cp.pickups, Gear.pickups.length, 1);
    cp.steamActive = num(o.steamActive, 0, 1, 1); cp.monsterMode = num(o.monsterMode, 0, 2, 0);
    const fl = o.flags && typeof o.flags === 'object' ? o.flags : {};
    cp.flags.morsel = Math.round(num(fl.morsel, 0, 1, 0)); cp.flags.reactor = Math.round(num(fl.reactor, 0, 3, 0)); cp.flags.cages = Math.round(num(fl.cages, 0, 2, 0)); cp.flags.escape = Math.round(num(fl.escape, 0, 9, 0)); cp.flags.host = Math.round(num(fl.host, 0, 1, 0)); cp.flags.lab = Math.round(num(fl.lab, 0, 4, 0));
    cp.valid = true;
  },
  restoreCheckpoint() {
    if (this.tv) { this.tv = null; if (VHS.tape) VHS.halt(); }
    const cp = this.checkpoint;
    if (!cp.valid) { this.resetGame(); return; }
    // physics loops, hands, particles, AI and events are cleaned before state is re-applied
    GrabPack.reset();
    Particles.clear();
    Monster.reset();
    Cast.reset();
    EventBus.clear();
    this.chaseActive = false; this.invulnerable = false; this.victoryTimer = -1; this.threat = 0;
    this.stage = cp.stage;
    for (let i = 0; i < Level.doors.length; i++) {
      const d = Level.doors[i];
      d.target = cp.doors[i]; d.open = cp.doors[i]; d.locked = !!cp.doorLocked[i]; d.slam = false; d.moving = false; d.speed = 0.55;
      d.collider.enabled = d.open < 0.97; d.collider.min[1] = d.open * d.height;
    }
    for (let i = 0; i < Level.receptacles.length; i++) { Level.receptacles[i].powered = !!cp.receptacles[i]; Level.receptacles[i].denyFlash = 0; Level.receptacles[i].scanT = -1; Level.receptacles[i].scanPending = false; }
    for (let i = 0; i < Level.levers.length; i++) { const l = Level.levers[i]; l.pulled = !!cp.levers[i]; l.wrench = l.pulled ? 1 : 0; l.grab = null; l.angle = l.pulled ? LEVER_DOWN : LEVER_UP; }
    for (let i = 0; i < Level.pegs.length; i++) { Level.pegs[i].locked = !!cp.pegsLocked[i]; Level.pegs[i].linked = Level.pegs[i].locked; }
    for (let i = 0; i < Level.tapes.length; i++) Level.tapes[i].collected = !!cp.tapes[i];
    for (let i = 0; i < Level.triggers.length; i++) Level.triggers[i].fired = !!cp.triggers[i];
    for (let i = 0; i < Gear.pickups.length; i++) Gear.pickups[i].taken = !!cp.pickups[i];
    Gear.syncFromPickups(); HandWork.sync(); ElementKit.sync();
    UI.vhsIcon('LOADING');
    Steam.setAll(!!cp.steamActive);
    Lights.blackout = 0; Lights.threatLevel = 0;
    for (const L of Level.lightEntities) L.pulse = 0;
    for (const L of Level.lockers) { L.door = 0; L.doorTarget = 0; L.doorTimer = 0; L.occupied = false; }
    Player.reset(cp.pos, cp.yaw);
    Boss.reset(); ProtoSounds.reset(); Models.reset(); Chapter.reset(); Flares.reset();
    Reactor.restore(); Cages.restore(); HarlanHost.restore(); LowerLab.restore(); Escape.restore();
    // Mr. Morsel comes back with you if he was with you (beside you, on your right)
    if (cp.flags.morsel && cp.stage > 0 && typeof Cast !== 'undefined') {
      const P = Cast.plush, rx = Math.cos(cp.yaw), rz = -Math.sin(cp.yaw);
      V3.set(P.pos, cp.pos[0] + rx * 0.9, cp.pos[1], cp.pos[2] + rz * 0.9); P.sector = Level.sectorAt(P.pos[0], P.pos[2]); P.talked = true; P.vy = 0;
      if (typeof Buddy !== 'undefined') Buddy.end(P, true); else { P.mode = 'FOLLOW'; P.hidden = false; }
      if (typeof Companion !== 'undefined') Companion.record(true);
    }
    // whatever scene had the camera when you died lets go of it (the Surgeon's hold on you, a cutscene)
    Cine.stop(); Cine.roll = 0; Cine.shake = 0; Ward.catchK = null;
    if (cp.monsterMode === 1) Monster.activateStalker(2);
    if (cp.monsterMode === 2) Boss.arm(1.6);
    UI.setObjective(OBJECTIVES[Math.min(cp.stage, OBJECTIVES.length - 1)]);
    Renderer.post.redWave = 0; Renderer.post.fear = 0; Renderer.post.flash = 0;
    this.fadeIn = 1;
    this.fractureAmt = 0;
    Level.resetBreakables();
    Ward.restore();
    LeftHand.sync(); Squeeze.reset();
    sfxLog.push('restore');
  },

  // ---------- level actions (from receptacles, levers, triggers) ----------
  // each level's module answers its own (the Ward's blast doors, the Chapter levels' gates and lifts)
  action(id) {
    if (typeof id === 'string' && id.indexOf('EKIT:') === 0) { ElementKit.action(id.slice(5)); return; }
    if (!Ward.action(id)) Chapter.action(id);
  },

  pulseLightsNear(x, y, z, amount) {
    for (const L of Level.lightEntities) {
      const d = Math.hypot(L.pos[0] - x, L.pos[1] - y, L.pos[2] - z);
      if (d < 14) L.pulse = amount < 0 ? 0 : amount * (1 - d / 14);
      if (amount < 0 && d < 14) L.phase += 37;
    }
  },

  onCaught() {
    if (!this.isGameplay()) return;
    if (Admin.god || Admin.freeze) { Monster.stunTimer = 3; Monster.catchCooldown = 3; return; }   // admin: it can't take you
    setState(STATE.JUMPSCARE);
  },
  onPlayerDied(reason) {
    if (!this.isGameplay() || Admin.god) return;
    this.failReason = reason;
    Renderer.post.redWave = 0.6;
    setState(STATE.FAILURE_STATE);
  },

  // ---------- gameplay sub-state routing ----------
  enterGameplay(prev) {
    UI.show('hud');
    if (!GAMEPLAY_STATES.has(prev) && prev !== STATE.PAUSED) Input.requestLock();
  },
  exitGameplay(next) {
    if (!GAMEPLAY_STATES.has(next)) UI.hide('hud');
  },

  simulate(dt) {
    this.time += dt;
    Input.pollGamepad();
    // pause / mute / flashlight / hands / interact
    if (Input.justPressed.has('Escape') || Input.justPressed.has('KeyP') || Input.padJust(9)) { this.uiAction('pause'); return; }
    if (Input.justPressed.has('KeyM')) this.toggleMute();
    if (Input.justPressed.has('KeyF') || Input.padJust(3)) { Player.flashOn = !Player.flashOn; sfx('flashlight'); }
    const wasHidden = !!Player.hidden;
    // an important conversation (Dialogue.holding: who counts, and when) is a cutscene without a camera: you can
    // look around, but not move, fire or use anything until it is over. Never while something is after you, on a
    // live tether, in the air, or while a scene has the camera already
    const wasTalk = this.talkLock;
    this.talkLock = Dialogue.holding(this.dialogueLock !== false && state === STATE.GAMEPLAY_ACTIVE && this.threat < 0.3 && !Boss.active && !this.chaseActive && !this.hunted() &&
      !this.cutsceneActive() && !this.tv && !Player.hidden && !Player.zip && !Gear.wheelOpen && (wasTalk || Player.body.grounded));
    if (this.talkLock) { this.talkFace(dt, !wasTalk); if (Input.justPressed.has('Enter') || Input.padJust(1)) Dialogue.skip(); }
    this.talkT = this.talkLock ? (this.talkT || 0) + dt : 0; Dialogue.heldHint(this.talkT > 0.7);
    const usePressed = !this.talkLock && (Input.justPressed.has('KeyE') || Input.padJust(2));
    if (!Cine.holding() && !Ward.holding() && !Collapse.holding()) Player.handleLook(dt);
    if (Player.hidden) {
      // inside a locker: no movement, view limited to the slats
      const L = Player.hidden;
      Player.yaw = L.yaw + clamp(wrapAngle(Player.yaw - L.yaw), -0.65, 0.65);
      Player.pitch = clamp(Player.pitch, -0.35, 0.3);
      // (inside Chumley you crouch in his belly, looking out between the fangs)
      if (L.chum) V3.set(Player.body.pos, L.pos[0] - Math.sin(L.yaw) * 0.18, -0.62, L.pos[2] - Math.cos(L.yaw) * 0.18);
      else V3.set(Player.body.pos, L.pos[0] - Math.sin(L.yaw) * 0.12, 0, L.pos[2] - Math.cos(L.yaw) * 0.12);
      V3.set(Player.body.vel, 0, 0, 0);
      if (usePressed) this.leaveLocker();
    } else if (Ambush.active) {
      // pinned in place while the Spoolwright and Thimble have words
      V3.copy(Player.body.pos, Ambush.pin); V3.set(Player.body.vel, 0, 0, 0);
    } else if (Cine.holding() || Chapter.riding() || Ward.holding() || Collapse.holding()) {
      // a scripted camera shot, the lift ride, waking up: you stand still while it plays
      V3.set(Player.body.vel, 0, 0, 0); Player.sprinting = false;
    } else if (this.talkLock) {
      Player.body.vel[0] = 0; Player.body.vel[2] = 0; Player.sprinting = false;
    } else {
      Player.update(dt);
    }
    Player.updateCamera(dt, Settings.values.reduceMotion ? 0.3 : 1);
    Cine.update(dt);
    this.applyCamera(Player.cam.eye, Player.cam.yaw, Player.cam.pitch, Player.cam.roll);
    Player.updateFlashlight(dt);
    Puzzles.update(dt, usePressed && !Player.interactTarget);
    Dread.update(dt);
    Ward.use(usePressed && !Player.interactTarget && !Puzzles.target && !Puzzles.active, dt);
    Squeeze.use(usePressed && !Player.interactTarget && !Puzzles.target && !Puzzles.active && !Ward.target);
    Chapter.use(usePressed && !Player.interactTarget && !Puzzles.target && !Puzzles.active && !Ward.target && !Squeeze.target);
    LowerLab.use(usePressed && !Player.interactTarget && !Puzzles.target && !Puzzles.active && !Squeeze.target);
    Reactor.use(usePressed); HarlanHost.take(usePressed); Escape.use(usePressed);
    Level.updatePushables(dt);
    if (!Player.hidden && !wasHidden && !Ambush.active && !this.talkLock) {
      let f0 = Input.mouseJust[0] || Input.justPressed.has('KeyQ') || Input.padJust(6) || Input.padJust(4);
      let f1 = Input.mouseJust[1] || Input.justPressed.has('KeyR') || Input.padJust(7) || Input.padJust(5);
      // (the PRESSURE hand fires like any other: its palm clamps onto a green-marked target, and only then does
      // holding fire build the pressure and bring up the meter - see GrabPack.pressLatched)
      if (f0) GrabPack.fire(0, Player.cam); if (f1) GrabPack.fire(1, Player.cam);
      // keyed doors: walk up and press [E]; with the right key it unlocks and rolls up
      if (usePressed) for (const d of Level.doors) {
        if (!d.key || d.target === 1) continue;
        const cx = d.axis === 'x' ? d.line : (d.a + d.b) / 2, cz = d.axis === 'x' ? (d.a + d.b) / 2 : d.line;
        if (Math.hypot(Player.body.pos[0] - cx, Player.body.pos[2] - cz) > 2.2) continue;
        if (Gear.hasKey(d.key)) { Doors.setOpen(d.id, true); GrabPack.showHint('Unlocked with the ' + d.key.toLowerCase() + ' key.'); }
        else { sfx('doorLocked', doorCenter(d)); d.rattle = 0.4; GrabPack.showHint('It\'s locked.'); }
      }
      // crawl ducts: a nudge to crouch at the entrance
      for (const D of Level.ducts) if (!Player.crouching && Player.body.pos[0] > D.x0 - 0.9 && Player.body.pos[0] < D.x1 + 0.9 && Player.body.pos[2] > D.z0 - 0.9 && Player.body.pos[2] < D.z1 + 0.9 && GrabPack.hintTimer <= 0) GrabPack.showHint('A crawl duct - hold [C] to crouch and crawl through');
      const locker = Player.findLocker();
      const tape = locker ? null : Player.findInteract();
      if (locker && usePressed) this.enterLocker(locker);
      else if (tape && usePressed) { if (tape.kind) Gear.take(tape); else { this.playTape(tape); return; } }
    }
    Admin.tick(dt);
    this.updateLockers(dt);
    GrabPack.update(dt, Player.cam);
    Gear.update(dt); Flares.update(dt); HandWork.update(dt); ElementKit.update(dt); Ward.update(dt); Collapse.update(dt); Chapter.update(dt); Reactor.update(dt); Cages.update(dt); Escape.update(dt); LowerLab.update(dt); Plush.update(dt); VoiceLab.tick(); HarlanHost.update(dt); LeftHand.update(dt); Squeeze.update(dt);
    // Harlan's navy-and-dark-red tape grade: on while one of his scenes asks for it (post.navyWant), easing off after
    { const P = Renderer.post; P.navy = damp(P.navy || 0, P.navyWant || 0, 3, dt); P.navyWant = 0; }
    Doors.update(dt);
    // barred cages over caged pickups: once the lock is powered the bars slide up into the ceiling
    for (const C of Level.cages) {
      const r = C.lock && Level.receptacles.find(q => q.action === C.lock), dd = C.door && Level.doorById(C.door), open = (r && r.powered) || (dd && dd.target === 1) || (C.kp && C.kp.open);
      C.lift = damp(C.lift, open ? 1 : 0, 2, dt);
      if (C.col) C.col.enabled = C.lift < 0.6;
    }
    Steam.update(dt, this.time);
    Triggers.update(Player.body.pos);
    Monster.update(dt);
    // the Epxirtype walks the floor like anything else: it can't sink into walls or pews
    if (Monster.active && Monster.visible && !Monster.inVent && !Monster.airborne && !(Monster.kill && Monster.kill.on)) CharPhys.pushOut(Monster.pos, 0.55, 0.6, 2.2);
    EventBus.dispatch();
    if (!this.isGameplay()) return;   // the monster or a hazard handed control to an override state
    Cast.update(dt);
    Boss.update(dt);
    ProtoSounds.update(dt);
    Models.update(dt);
    if (!this.isGameplay()) return;   // the monster or a hazard handed control to an override state
    Streaming.update(Player.body.pos);
    Lights.update(dt, this.time, Streaming.visible);
    Particles.update(dt, Player.cam.eye);
    this.updateAim();
    this.updateThreat(dt);
    this.updatePuzzleVisuals(dt);
    if (this.victoryTimer > 0) {
      this.victoryTimer -= dt;
      if (this.victoryTimer <= 0) { Monster.reset(); VHS.play(2, () => setState(STATE.VICTORY)); setState(STATE.CINEMATIC_VHS); return; }
    }
    this.fadeIn = Math.max(0, this.fadeIn - dt * 1.6);
    Renderer.post.fade = this.fadeIn;
    Renderer.post.flash = Math.max(0, Renderer.post.flash - dt * 2);
    this.fractureAmt = Math.max(this.chaseActive ? 0.35 : 0, this.fractureAmt - dt * 0.05);
    // sub-state routing (no allocation; transitions only on change)
    const chase = this.chaseActive || Boss.active || Monster.state === MSTATE.LINE_OF_SIGHT_CHASE;
    const next = chase ? STATE.CHASE_SEQUENCE : GrabPack.tetheredHand() ? STATE.INTERACTIVE_PUZZLE : STATE.GAMEPLAY_ACTIVE;
    if (next !== state && this.isGameplay()) setState(next);
    Pip.update(dt);
    Dialogue.update(dt);
    this.updateTv(dt);
    UI.updateHud(dt);
  },

  enterLocker(L) {
    // if the creature is watching you right now, it will remember which locker you chose
    Monster.sawHide = Monster.active && !Monster.inVent && (Monster.seesPlayer || Monster.time - Monster.lastSeenTime < 0.8);
    if (L.chum) Monster.sawHide = false;   // nothing gets into Chumley
    GrabPack.reset();
    Player.hidden = L; Player.lockerTarget = null; L.occupied = true;
    L.doorTarget = 1; L.doorTimer = 0.35;
    Player.yaw = L.yaw; Player.pitch = 0;
    Player.flashOn = false;
    sfx(L.chum ? 'chumGulp' : 'lockerClose', L.pos);
    if (L.chum) { if (!this.chumTip) { this.chumTip = true; Pip.react('spooked', 2); } }
    else if (!this.hidTip) { this.hidTip = true; GrabPack.showHint('Starby dims his screen. Breathe quietly.'); }
  },
  leaveLocker() {
    const L = Player.hidden;
    if (!L) return;
    L.occupied = false; L.doorTarget = 1; L.doorTimer = 0.45;
    Player.hidden = null;
    V3.set(Player.body.pos, L.front[0], 0, L.front[2]); V3.set(Player.body.vel, 0, 0, 0);
    Player.yaw = L.yaw; Player.flashOn = true;
    Monster.sawHide = false;
    sfx(L.chum ? 'chumGulp' : 'lockerOpen', L.pos);
  },
  updateLockers(dt) {
    for (const L of Level.lockers) {
      if (L.doorTimer > 0) { L.doorTimer -= dt; if (L.doorTimer <= 0) L.doorTarget = 0; }
      L.door = damp(L.door, L.doorTarget, 9, dt);
    }
    // the creature sniffs at the locker you are hiding in
    const L = Player.hidden;
    if (L && Monster.active && !Monster.inVent && V3.distXZ(Monster.pos, L.front) < 2.2) {
      this.sniffTimer = (this.sniffTimer || 0) - dt;
      if (this.sniffTimer <= 0) { this.sniffTimer = 2.2; sfx('monsterSniff', L.front); Player.addTrauma(0.15); }
    }
  },
  submitLockers(vis) {
    const R = RenderQueue;
    for (const L of Level.lockers) {
      if (!vis[L.sector] || Player.hidden === L || L.chum) continue;
      const y = L.yaw, c = Math.cos(y), s = Math.sin(y), p = L.pos;
      const put = (mesh, mat, lx, ly, lz, sx, sy, sz, ry) => R.trs(mesh, mat, p[0] + lx * c + lz * s, ly, p[2] - lx * s + lz * c, y + (ry || 0), 0, 0, sx, sy, sz);
      put('box', MAT.steel, 0, 1.0, 0.28, 0.76, 2.0, 0.03);
      put('box', MAT.steel, -0.37, 1.0, 0, 0.03, 2.0, 0.6);
      put('box', MAT.steel, 0.37, 1.0, 0, 0.03, 2.0, 0.6);
      put('box', MAT.steel, 0, 2.02, 0, 0.78, 0.05, 0.62);
      put('box', MAT.steel, 0, 0.05, 0, 0.76, 0.1, 0.6);
      // door swings on its left hinge
      const a = L.door * 1.7;
      const hx = -0.36, hz = -0.3, dw = 0.72;
      const cx = hx + Math.cos(a) * dw / 2, cz = hz - Math.sin(a) * dw / 2;
      put('box', MAT.rustIron, cx, 1.02, cz, dw, 1.96, 0.03, a);
      for (let k = 0; k < 4; k++) {
        const vy = 1.55 + k * 0.07;
        const it = put('box', MAT.rubber, cx + Math.sin(a) * 0.017, vy, cz + Math.cos(a) * -0.017, dw * 0.6, 0.025, 0.012, a);
        if (it) it.castShadow = false;
      }
    }
  },

  // is something after you that the Prototype's threat level doesn't know about (the Surgeon doing his rounds)?
  hunted() {
    const C = HarlanHost.surgeonC && HarlanHost.surgeonC();
    if (!C || C.gone > 0 || C.puppet || C.sector !== Streaming.current) return false;
    return C.mode === 'CATCH' || C.mode !== 'FLEE' && V3.dist(C.pos, Player.body.pos) < 11;
  },
  // when a conversation takes hold, your eyes go to whoever is talking (if they are near and in sight). The moment
  // you look around yourself, it lets go of them
  talkFaceT: -1, talkEye: V3.create(),
  talkFace(dt, start) {
    if (start) this.talkFaceT = 0;
    if (this.talkFaceT < 0) return;
    this.talkFaceT += dt;
    if (this.talkFaceT > 1.6 || Math.abs(Input.lookDX) + Math.abs(Input.lookDY) > 3 || Math.hypot(Input.pad.rx, Input.pad.ry) > 0.2) { this.talkFaceT = -1; return; }
    const c = Dialogue.current, at = c && this.speakerAt(c.speaker, this.talkEye), e = Player.cam.eye;
    if (!at) return;
    const dx = at[0] - e[0], dy = at[1] - e[1], dz = at[2] - e[2], d = Math.hypot(dx, dz);
    if (d < 0.7 || d > 16 || !Physics.clearLine(e, at)) return;
    const k = 1 - Math.exp(-dt * 3.4 * smoothstep(0, 0.35, this.talkFaceT)), yaw = Math.atan2(-dx, -dz);
    Player.yaw += wrapAngle(yaw - Player.yaw) * k; Player.pitch += (clamp(Math.atan2(dy, d), -0.7, 0.7) - Player.pitch) * k;
  },
  // where a voice is coming from, when its owner is standing about in the level (null: over a speaker, or not here)
  speakerAt(who, out) {
    if (who === 'THIMBLE') { const P = Cast.plush; return P && !P.hidden && P.sector === Streaming.current ? V3.set(out, P.pos[0], P.pos[1] + 0.75, P.pos[2]) : null; }
    if (who === 'SPOOLWRIGHT') return Monster.active && Monster.visible ? V3.copy(out, Monster.head) : null;
    if (who === 'USHER' && Control.on() && Control.hack) return V3.set(out, CONTROL.crt[0], CONTROL.crt[1], CONTROL.crt[2]);
    if (who === 'HARLAN') { const C = HarlanHost.harlan && HarlanHost.harlan(); return C && !(C.gone > 0) && C.sector === Streaming.current ? V3.set(out, C.pos[0], C.pos[1] + 1.85, C.pos[2]) : null; }
    return null;
  },

  // scripted scenes that hold the player: waking up in the ward, a lift ride, a camera shot, the ambush, a squeeze
  cutsceneActive() {
    return Ambush.active || Cine.holding() || Chapter.riding() || Ward.holding() || Squeeze.holding() || Collapse.holding() || Reactor.holding() || Cages.holding() || HarlanHost.holding() || LowerLab.holding() || Escape.holding();
  },
  skipCutscene() {
    sfx('uiClick');
    if (Ambush.active) Ambush.skip();
    if (Chapter.riding()) Chapter.skip();
    if (Collapse.holding()) Collapse.skip();
    if (Control.op >= 0) { Dialogue.clear(true); Control.openingOver(); }
    if (Reactor.holding()) Reactor.skip();
    if (Cages.holding()) Cages.skip();
    if (HarlanHost.holding()) HarlanHost.skip();
    if (LowerLab.holding()) LowerLab.skip();
    if (Escape.holding()) Escape.skip();
  },
  // a found tape plays on the TV beside it while you stay in control; Harlan Smithers can then break into
  // that same screen. It plays through; walking away stops it.
  playTape(tape) {
    tape.collected = true; Inventory.keep('tapes', tape.tapeId);
    sfx('pickup');
    const T = TAPES[tape.tapeId];
    const tv = this.tv = { tp: tape, hijack: false, t: 0 };
    VHS.play(tape.tapeId, () => {
      if (this.tv !== tv) return;
      if (T && T.hijack) { tv.hijack = true; tv.t = 0; for (const l of T.hijack) Dialogue.say(T.hijackBy || 'USHER', l, DLG_TAPE); sfx('usherGlitch'); }
      else this.tv = null;
    });
  },
  updateTv(dt) {
    const tv = this.tv;
    if (!tv) return;
    tv.t += dt;
    const p = tv.tp.pos, b = Player.body.pos;
    if (Math.hypot(b[0] - p[0], b[2] - p[2]) > 16) { this.stopTv(); return; }
    if (!tv.hijack) VHS.update(dt);
    else { VHS.drawHijack(Game.time, TAPES[tv.tp.tapeId] && TAPES[tv.tp.tapeId].hijackBy); if ((!Dialogue.busy() && tv.t > 1.5) || tv.t > 30) { this.tv = null; return; } }
    // stream the tape canvas onto the TV screen at ~15 fps
    tv.frame = (tv.frame || 0) - dt;
    if (this.tvAsset && tv.frame <= 0) {
      tv.frame = 1 / 15;
      const gl = Renderer.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.tvAsset.materials[0].tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, VHS.canvas);
    }
  },
  stopTv() {
    const tv = this.tv;
    if (!tv) return;
    if (!tv.hijack && VHS.tape) VHS.finish(); else { this.tv = null; Dialogue.reset(); }
    if (this.tv === tv && !tv.hijack) this.tv = null;
  },

  // what the reticle is on: something a hand can work (a node, a scanner, a lever, a burner or coolant tank,
  // glass, a vent cover or a crate) locks the cursor, and the lock badge sits on its middle
  aimPoint: V3.create(),
  updateAim() {
    this.aimHot = false;
    if (Physics.raycast(Player.cam.eye, Renderer.camFwd, FEEL.handReach, LAYER.HAND, this.aimHit)) {
      const col = this.aimHit.collider, k = col.kind;
      // the green hand lock only shows on what the BLUE hand's pressure can shove or smash (crates, glass, vent covers,
      // cracked panels), and only while that hand is on your left arm - that is also where a charge can start
      this.aimHot = (Gear.pressOn(0) || Gear.pressOn(1)) && !Gear.handsLost && (!!Level.breakableFor(col) || !!Level.pushableFor(col));
      if (this.aimHot) {
        const R = col.ref;
        if (R && R.pos) V3.copy(this.aimPoint, R.pos);
        else V3.set(this.aimPoint, (col.min[0] + col.max[0]) / 2, (col.min[1] + col.max[1]) / 2, (col.min[2] + col.max[2]) / 2);
      }
    }
  },

  updateThreat(dt) {
    let th = 0;
    if (Monster.active && Monster.state !== MSTATE.DORMANT) {
      const d = V3.dist(Monster.pos, Player.body.pos);
      th = clamp(1 - (d - 2) / 22, 0, 1) * (Monster.inVent ? 0.55 : 1);
      if (Monster.state === MSTATE.LINE_OF_SIGHT_CHASE) th = Math.max(th, 0.75);
    }
    this.threat = damp(this.threat, th, 2.5, dt);
    Lights.threatLevel = Monster.inVent ? 0 : this.threat;
    const chase = state === STATE.CHASE_SEQUENCE;
    Player.chaseShake = damp(Player.chaseShake, chase ? 1 : this.threat > 0.7 ? 0.4 : 0, 3, dt);
    Renderer.post.fear = damp(Renderer.post.fear, this.threat, 3, dt);
    Audio.updateDrone(this.threat, true);
    Audio.updateChase(chase);
    Audio.updateEmitters(true, chase);
    Audio.updateListener(Player.cam.eye, Renderer.camFwd, Renderer.camUp);
  },

  updatePuzzleVisuals(dt) {
    for (const p of Level.pegs) {
      if (!p.light) continue;
      // a relay post is DARK until live power runs through it: wrapped by the powered cord (or locked into a
      // finished circuit) its lamp burns blue; pull the cord off it (or reel the hand in) and it cuts to black
      // that same frame - no fade
      const linked = p.linked || p.locked;
      const C = _g.relayOn;
      p.light.color[0] = C[0]; p.light.color[1] = C[1]; p.light.color[2] = C[2];
      p.light.base = linked ? (p.locked ? 2.2 : 2.0 + 0.35 * Math.sin(this.time * 5 + p.id)) : 0;
    }
    for (const r of Level.receptacles) {
      r.denyFlash = Math.max(0, r.denyFlash - dt * 2);
      if ((!r.requiresPower || r.charge) && r.scanT >= 0) {
        // a hand scanner reading a hand: the sweep runs, then it accepts (green smiley) or refuses (red X)
        r.scanT += dt;
        if (r.scanPending && r.scanT >= (r.scanOk ? SCAN_OK_TIME : SCAN_DENY_TIME)) {
          r.scanPending = false;
          if (r.scanOk) { r.powered = true; r.scanT = -1; sfx('scanner', r.pos); this.action(r.action); }
          else { r.scanT = 0; r.denyFlash = 1; sfx('deny', r.pos); }
        } else if (!r.scanPending && r.scanT > SCAN_DENY_HOLD) r.scanT = -1;      // the red X clears and it waits again
      }
      const reads = !r.requiresPower || r.charge, scanning = reads && r.scanT >= 0 && r.scanPending, refused = reads && r.scanT >= 0 && !r.scanPending;
      // the lamp: dim red while waiting, the scanner's own colour pulsing while it reads, bright red on a refusal,
      // solid steady green once accepted
      // (the electric scanner reads in its pads' cyan)
      if (scanning) { V3.copy(r.light.color, r.charge ? _g.relayOn : r.scanCol === 'blue' ? _g.scanBlue : _g.red); r.light.base = 1.6 + 0.8 * Math.sin(this.time * 30); }
      else if (refused) { V3.copy(r.light.color, _g.red); r.light.base = 2.2; }
      else { V3.copy(r.light.color, r.powered ? _g.linked : _g.red); r.light.base = r.powered ? 2.0 : 1.0 + r.denyFlash * 6; }
      // (a scanner can ask for its accepted glow to be kept low: the transfer console's, so its green doesn't
      // flood the bay)
      if (r.powered && r.okGlow !== undefined && !scanning && !refused) r.light.base *= r.okGlow;
    }
  },

  // ---------- camera ----------
  applyCamera(eye, yaw, pitch, roll) {
    // a cutscene shot (Cine) mixes over the player's view
    const o = this._cineOut || (this._cineOut = { eye: V3.create(), yaw: 0, pitch: 0, roll: 0 });
    // (in any of play's states: a creature that starts a chase mid-shot must not snap the view back)
    if (this.isGameplay() && Cine.mix(eye, yaw, pitch, roll, o)) { Renderer.setCamera(o.eye, o.yaw, o.pitch, o.roll, Cine.lens(Settings.values.fov)); return; }
    Renderer.setCamera(eye, yaw, pitch, roll, Settings.values.fov);
  },
  menuUpdate(dt) {
    this.menuTime += dt;
    const C = Level.menuCam, t = this.menuTime;
    // the factory title page shows the 3D factory exterior; the chapter screens show the Spoolwright
    if (UI.menuPage === 'title') {
      this.scene.fogDensity = TITLE_ATMOS.fogDensity; this.scene.atmos = TITLE_ATMOS;
      TitleScene.update(dt, t);
      if (typeof MenuTheme !== 'undefined') MenuTheme.keep();
      Audio.updateDrone(typeof MenuTheme !== 'undefined' && MenuTheme.on ? 0 : 0.15, true); Audio.updateChase(false); Audio.updateEmitters(false, false);
      Audio.updateListener(TitleScene.tmp, Renderer.camFwd, Renderer.camUp);
      return;
    }
    this.scene.fogDensity = LIGHTING.fogDensity; this.scene.atmos = null;
    V3.set(this.menuEye, C.pos[0] + Math.sin(t * 0.21) * 0.08, C.pos[1] + Math.sin(t * 0.33) * 0.04, C.pos[2]);
    this.applyCamera(this.menuEye, C.yaw + Math.sin(t * 0.17) * 0.02, C.pitch + Math.sin(t * 0.23) * 0.01, 0);
    Monster.update(dt);
    Streaming.visible.fill(0); Streaming.visible[3] = 1;
    Lights.threatLevel = 0;
    Lights.update(dt, this.time + t, Streaming.visible);
    Particles.update(dt, this.menuEye);
    if (typeof MenuTheme !== 'undefined') MenuTheme.keep();
    Audio.updateDrone(typeof MenuTheme !== 'undefined' && MenuTheme.on ? 0 : 0.25, true);
    Audio.updateChase(false);
    Audio.updateEmitters(false, false);
    Audio.updateListener(this.menuEye, Renderer.camFwd, Renderer.camUp);
  },

  // ---------- jumpscare override ----------
  beginJumpscare() {
    this.jumpTimer = 0;
    Input.releaseAll();
    GrabPack.reset();
    sfx('grab');
    this.killCue = 0;
    Player.addTrauma(0.8);
    Renderer.post.redWave = 0.1;
    Monster.jaw = 0.4; Monster.armReach = 1;
    Monster.kill.on = true; Monster.kill.grab = 0; Monster.kill.join = 0; Monster.kill.stab = 0; Monster.kill.wind = 0;
    this.placeJumpscareMonster(3.4); Monster.snapLegs();
    Player.lockTarget = Monster.head;
    Player.lockAmt = 0;
    this.fracture[0] = Player.cam.eye[0]; this.fracture[1] = Player.cam.eye[1]; this.fracture[2] = Player.cam.eye[2]; this.fracture[3] = 3; this.fractureAmt = 1;
  },
  placeJumpscareMonster(dist) {
    const fx = -Math.sin(Player.yaw), fz = -Math.cos(Player.yaw);
    Monster.yaw = Player.yaw + Math.PI;
    Monster.lean = 0;
    Monster.pos[0] = Player.eyePos[0] + fx * (dist + 0.8);
    Monster.pos[2] = Player.eyePos[2] + fz * (dist + 0.8);
    Monster.pos[1] = Math.max(0, Player.eyePos[1] - (Monster.kill.on ? 2.6 : 2.35));
    Monster.bodyPoint(Monster.head, 0, 3.18 + Monster.rise(), -0.8);
  },
  updateJumpscare(dt) {
    this.jumpTimer += dt;
    const t = this.jumpTimer;
    // 0-0.95 s: it walks up to you, claw raised out to the side, needles fanned
    // 0.85-1.2 s: its bony left hand grabs you and lifts you up to its face
    // 1.2-2.85 s: it laughs while slowly winding the claw back; the needles pinch into one spike
    // 2.9 s: it stabs; the screen cracks red and cuts to black
    const K = Monster.kill;
    const walk = smoothstep(0, 0.95, t);
    this.placeJumpscareMonster(3.4 - 1.65 * walk);   // stops at arm's length, looming over you
    Monster.speed = t < 0.95 ? 2.4 : 0;
    K.grab = smoothstep(0.85, 1.2, t);
    K.wind = smoothstep(1.25, 2.7, t);
    K.join = smoothstep(1.95, 2.6, t);
    K.stab = t < 2.9 ? 0 : smoothstep(2.9, 3.0, t);
    const laughing = t > 1.2 && t < 2.85;
    const ha = Math.abs(Math.sin((t - 1.2) * 13));
    // it holds dead still while it laughs: no bobbing, no head cocks - just the frozen grin staring at you
    Monster.headTilt = 0; Monster.jaw = 0.5; Monster.flinchAmt = 0;
    Monster.lookYaw = 0; Monster.lookPitch = 0; Monster.lookRoll = 0;
    Monster.animateLegs(dt, false);
    Player.lockAmt = Math.min(1, Player.lockAmt + dt * 9);
    Player.trauma = laughing ? 0.12 + 0.04 * ha : t < 0.85 ? 0.25 : t < 1.2 ? 0.9 : t > 2.9 ? 1 : 0.4;
    if (this.killCue === 0 && t > 1.2) { this.killCue = 1; sfx('laugh'); }
    if (this.killCue === 1 && t > 2.92) {
      this.killCue = 2; sfx('stab');
      this.fracture[0] = Player.cam.eye[0]; this.fracture[1] = Player.cam.eye[1]; this.fracture[2] = Player.cam.eye[2]; this.fracture[3] = 4; this.fractureAmt = 1;
    }
    Player.updateCamera(dt, Settings.values.reduceMotion ? 0.3 : 1);
    // it lifts you off your feet, up to its face
    Player.cam.eye[1] += 0.3 * smoothstep(0.9, 1.3, t);
    this.applyCamera(Player.cam.eye, Player.cam.yaw, Player.cam.pitch, Player.cam.roll);
    Player.updateFlashlight(dt);
    Renderer.post.redWave = t < 2.92 ? 0.12 + 0.08 * Math.sin(t * 13) : 1;
    Renderer.post.fear = 1;
    Renderer.post.flash = t > 0.88 && t < 0.95 ? 0.3 : t > 2.93 && t < 3.03 ? 0.6 : 0;
    Renderer.post.flashTint[0] = 1; Renderer.post.flashTint[1] = 0.05; Renderer.post.flashTint[2] = 0.02;
    Renderer.post.fade = smoothstep(FEEL.jumpscareLock - 0.25, FEEL.jumpscareLock, t);
    Lights.update(dt, this.time + t, Streaming.visible);
    Audio.updateChase(false);
    if (t >= FEEL.jumpscareLock) {
      Player.lockAmt = 0; Player.lockTarget = null; Player.trauma = 0;
      Monster.catchCooldown = 2; Monster.kill.on = false; Monster.flinchAmt = 0;
      setState(STATE.FAILURE_STATE);
    }
  },

  // ---------- scene submission (render side; reads simulation, never writes it) ----------
  submitScene() {
    RenderQueue.begin();
    AssetQueue.begin();
    const vis = Streaming.visible;
    Doors.submit(vis);
    Assets.submitProps(vis);
    Models.submit(vis);
    this.submitLockers(vis);
    Lights.submitFixtures(vis);
    this.submitPuzzles(vis);
    const q0 = RenderQueue.count;
    Monster.submit();
    Monster.scorch(q0);
    Cast.submit(vis);
    Gear.submit(vis); Flares.submit(vis); HandWork.submit(vis); Ward.submit(vis); Collapse.submit(vis); Chapter.submit(vis); Reactor.submit(vis); Cages.submit(vis); HarlanHost.submit(vis); Escape.submit(vis); LowerLab.submit(vis); Plush.submit(vis); Squeeze.submit(vis);
    Boss.submit(vis);
    // (the menu backdrop stays whole behind the settings panel when it was opened from the main menu)
    const overMenu = state === STATE.MAIN_MENU || (state === STATE.SETTINGS_PANEL && this.settingsReturn === STATE.MAIN_MENU);
    if (overMenu && UI.menuPage === 'title') TitleScene.submit();
    if (overMenu && UI.menuPage === 'chapters') ChapterCards.submitActors();
    this.lampSet = false; this.armPortSet[0] = this.armPortSet[1] = false; this.handPortSet[0] = this.handPortSet[1] = false;
    if ((this.isGameplay() || state === STATE.PAUSED || state === STATE.JUMPSCARE) && !Player.hidden && !(Cine.on && Cine.w > 0.25) && !Admin.hideHands) this.submitHands();
    if (this.isGameplay() || state === STATE.PAUSED) Gear.submitMaskView();
    CableMesh.build();
    const sc = this.scene;
    const menuLike = state === STATE.MAIN_MENU || state === STATE.SETTINGS_PANEL || state === STATE.CREDITS || state === STATE.VICTORY || state === STATE.BOOT_LOADING;
    if (menuLike) {
      // cinematic key light for the hero shot: from upper left, aimed at the creature's chest
      sc.flash.on = true; sc.flash.intensity = 34; sc.flash.tint[0] = 1; sc.flash.tint[1] = 1; sc.flash.tint[2] = 1;
      V3.set(sc.flash.pos, Level.menuCam.pos[0] - 1.6, Level.menuCam.pos[1] + 2.4, Level.menuCam.pos[2] + 0.6);
      V3.set(_g.v, Monster.pos[0], Monster.pos[1] + 1.6, Monster.pos[2]);
      V3.sub(sc.flash.dir, _g.v, sc.flash.pos); V3.normalize(sc.flash.dir, sc.flash.dir);
      LIGHTING.keyDir[0] = sc.flash.dir[0]; LIGHTING.keyDir[1] = sc.flash.dir[1]; LIGHTING.keyDir[2] = sc.flash.dir[2];
    } else {
      sc.flash.on = Player.flashOn;
      sc.flash.intensity = LIGHTING.flashIntensity * (1 - 0.6 * Math.max(0, noise1(this.time * 11) - 0.7) * this.threat);
      // the lamp stutters during the jumpscare so the mask reads in red emergency light, not a white-out
      if (state === STATE.JUMPSCARE) sc.flash.intensity *= noise1(this.jumpTimer * 45) > 0.1 ? 0.28 : 0.04;
      // (your lamp IS Starby: wired into the transfer console he shines on nothing but the panel)
      if (Reactor.docked && Cine.on) sc.flash.intensity *= 0.1;
      // PIP's lamp: white, or ultraviolet in blacklight mode
      if (Gear.blacklight) { sc.flash.tint[0] = 0.42; sc.flash.tint[1] = 0.16; sc.flash.tint[2] = 1.25; sc.flash.intensity *= 0.6; } else { sc.flash.tint[0] = 1; sc.flash.tint[1] = 1; sc.flash.tint[2] = 1; }
      // the beam comes from Starby's lamp on your left wrist (or from the shoulder when he isn't drawn)
      V3.copy(sc.flash.pos, this.lampSet ? this.lampPos : Player.flashPos);
      V3.copy(sc.flash.dir, Player.flashDir);
    }
    sc.shadows = Settings.values.flashlightShadows;
    sc.fractureAmt = this.fractureAmt;
  },

  // a clear pane or display case: only its steel frame and a few faint reflections are drawn, so you see
  // straight through it; once it has been hit, cracks spread from that spot (more of them after a second hit)
  drawGlass(b) {
    const R = RenderQueue, c = b.c, h = b.h, fr = 0.022;
    // the frame: every edge of the box
    for (const sy of [-1, 1]) for (const sz of [-1, 1]) R.trs('box', MAT.steel, c[0], c[1] + sy * h[1], c[2] + sz * h[2], 0, 0, 0, h[0] * 2 + fr * 2, fr * 2, fr * 2, false);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) R.trs('box', MAT.steel, c[0] + sx * h[0], c[1], c[2] + sz * h[2], 0, 0, 0, fr * 2, h[1] * 2, fr * 2, false);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) R.trs('box', MAT.steel, c[0] + sx * h[0], c[1] + sy * h[1], c[2], 0, 0, 0, fr * 2, fr * 2, h[2] * 2 + fr * 2, false);
    // faint diagonal reflections on each upright face wide enough to be a pane
    const line = (ax, sg, u0, v0, u1, v1, r, e) => {
      const ox = ax === 0 ? c[0] + sg * (h[0] + 0.004) : 0, oz = ax === 2 ? c[2] + sg * (h[2] + 0.004) : 0;
      if (ax === 0) { V3.set(_g.p0, ox, c[1] + v0, c[2] + u0); V3.set(_g.p1, ox, c[1] + v1, c[2] + u1); }
      else { V3.set(_g.p0, c[0] + u0, c[1] + v0, oz); V3.set(_g.p1, c[0] + u1, c[1] + v1, oz); }
      const q = R.seg('cylLow', MAT.porcelain, _g.p0, _g.p1, r, false);
      if (q) { q.tint[0] = q.tint[1] = q.tint[2] = 0.9; q.emis[0] = e; q.emis[1] = e; q.emis[2] = e * 1.15; }
    };
    for (const ax of b.dirty ? [] : [0, 2]) {
      const wu = ax === 0 ? h[2] : h[0];
      if (wu < 0.08) continue;
      for (const sg of [-1, 1]) {
        if ((ax === 0 ? h[0] : h[2]) < 0.05 && sg < 0) continue;   // a thin pane: its faces are the same sheet
        line(ax, sg, -wu * 0.75, h[1] * 0.1, -wu * 0.15, h[1] * 0.8, 0.0035, 0.05);
        line(ax, sg, -wu * 0.55, -h[1] * 0.3, wu * 0.1, h[1] * 0.55, 0.0025, 0.035);
        line(ax, sg, wu * 0.3, -h[1] * 0.75, wu * 0.7, -h[1] * 0.2, 0.003, 0.03);
      }
    }
    if (!b.cracks) return;
    // the face nearest where it was hit; the cracks lie flat on it and stop at the frame
    const p = b.hp, ax = Math.abs(p[0] - c[0]) / Math.max(h[0], 0.01) >= Math.abs(p[2] - c[2]) / Math.max(h[2], 0.01) ? 0 : 2;
    const sg = (p[ax] - c[ax]) >= 0 ? 1 : -1, wu = ax === 0 ? h[2] : h[0];
    const cu = clamp(ax === 0 ? p[2] - c[2] : p[0] - c[0], -wu * 0.8, wu * 0.8), cv = clamp(p[1] - c[1], -h[1] * 0.8, h[1] * 0.8);
    // hairlines: each runs out from the blow in short kinks, thinning as it goes, and some of them fork
    const two = b.cracks >= 2, n = two ? 17 : 9, ring = [], hs = (k) => { const q = Math.sin(k * 78.233 + 1.7) * 43758.5453; return q - Math.floor(q); };
    const run = (u, v, a, ln, r, st, k) => {
      for (let i = 0; i < st; i++) {
        a += (hs(k * 7 + i) - 0.5) * 0.62;
        const d = ln / st * (0.7 + hs(k * 5 + i) * 0.6), x = clamp(u + Math.cos(a) * d, -wu, wu), y = clamp(v + Math.sin(a) * d, -h[1], h[1]), f = 1 - i / st * 0.72;
        line(ax, sg, u, v, x, y, r * f, 0.1 + 0.2 * f);
        u = x; v = y; if (r > 0.0015 && i < 2) ring.push(u, v);
        if (r > 0.0015 && i === 1 && hs(k + 40) > 0.45) run(u, v, a + (hs(k + 50) > 0.5 ? 0.75 : -0.75), ln * 0.4, r * 0.55, 2, k + 60);
        if (Math.abs(u) >= wu || Math.abs(v) >= h[1]) break;
      }
    };
    for (let k = 0; k < n; k++) { while (ring.length < k * 4) ring.push(ring[ring.length - 2], ring[ring.length - 1]); run(cu, cv, k / n * Math.PI * 2 + (hs(k + 90) - 0.5) * 0.4, (0.3 + 0.75 * hs(k + 20)) * (two ? 1.7 : 1) * Math.min(wu, h[1]), two ? 0.0026 : 0.0022, 4, k); }
    while (ring.length < n * 4) ring.push(ring[ring.length - 2], ring[ring.length - 1]);
    // the broken rings between them, and the crushed star where it was struck
    for (let k = 0; k < n; k++) for (const o of two ? [0, 1] : [0]) { const j = (k + 1) % n, q = k * 4 + o * 2, w = j * 4 + o * 2; if (hs(k * 3 + o * 31) > 0.3) line(ax, sg, ring[q], ring[q + 1], ring[w], ring[w + 1], 0.0013, 0.16); }
    for (let k = 0; k < 9; k++) { const a = hs(k + 120) * 6.283, d = 0.02 + hs(k + 130) * 0.035; line(ax, sg, cu, cv, cu + Math.cos(a) * d, cv + Math.sin(a) * d, 0.0032, 0.34); }
  },
  // a closed steel vent cover: a frame, angled louvers and a screw in each corner
  drawVentCover(b) {
    const R = RenderQueue, c = b.c, h = b.h, alongX = h[0] >= h[2], w = alongX ? h[0] : h[2], yaw = alongX ? 0 : Math.PI / 2;
    const at = (u, v, out) => V3.set(_g.p0, c[0] + (alongX ? u : out), c[1] + v, c[2] + (alongX ? out : u));
    const col = (q, k) => { if (q) { q.tint[0] = 0.62 * k; q.tint[1] = 0.64 * k; q.tint[2] = 0.66 * k; } };
    // dark backing so it reads as a hole behind the slats
    let q = R.trs('box', MAT.rubber, c[0], c[1], c[2], yaw, 0, 0, w * 2 - 0.06, h[1] * 2 - 0.06, 0.02, false);
    for (const sv of [-1, 1]) { at(0, sv * (h[1] - 0.03), 0); col(R.trs('box', MAT.steel, _g.p0[0], _g.p0[1], _g.p0[2], yaw, 0, 0, w * 2, 0.06, 0.07, false), 1); }
    for (const su of [-1, 1]) { at(su * (w - 0.03), 0, 0); col(R.trs('box', MAT.steel, _g.p0[0], _g.p0[1], _g.p0[2], yaw, 0, 0, 0.06, h[1] * 2, 0.07, false), 1); }
    const n = Math.max(3, Math.floor((h[1] * 2 - 0.1) / 0.11));
    for (let k = 0; k < n; k++) {
      const v = -h[1] + 0.08 + (k + 0.5) * (h[1] * 2 - 0.16) / n;
      at(0, v, 0); q = R.trs('box', MAT.steel, _g.p0[0], _g.p0[1], _g.p0[2], yaw, 0.65, 0, w * 2 - 0.08, 0.012, 0.085, false); col(q, 0.8);
    }
    for (const su of [-1, 1]) for (const sv of [-1, 1]) for (const so of [-1, 1]) {
      at(su * (w - 0.035), sv * (h[1] - 0.035), so * 0.04);
      q = R.trs('sphere', MAT.steel, _g.p0[0], _g.p0[1], _g.p0[2], 0, 0, 0, 0.02, 0.02, 0.02, false); col(q, 1.3);
    }
  },
  // the CONDUIT's element sources, mounted on the wall beside a power node: a burner (a squat iron firebox with a
  // glowing grate and a flue) gives it FIRE, a coolant tank (a frosted blue cylinder in steel bands, breathing
  // cold vapour) gives it ICE
  // a CONDUIT beacon: the player's beacon model with its element's face (ElementKit)
  drawElementSource(o) { ElementKit.drawBeacon(o); },
  // a heavy wooden crate with steel corners and the green hand-scanner mark on its sides
  drawCrate(p) {
    const R = RenderQueue, H = p.hgt;
    let q = R.trs('box', MAT.wood, p.x, H / 2, p.z, 0, 0, 0, p.hx * 2, H, p.hz * 2);
    if (q) { q.tint[0] = 0.85; q.tint[1] = 0.78; q.tint[2] = 0.68; }
    for (const y of [0.08, H * 0.5, H - 0.08]) { q = R.trs('box', MAT.wood, p.x, y, p.z, 0, 0, 0, p.hx * 2 + 0.02, 0.1, p.hz * 2 + 0.02); if (q) { q.tint[0] = 0.5; q.tint[1] = 0.42; q.tint[2] = 0.34; } }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { q = R.trs('box', MAT.steel, p.x + sx * p.hx, H / 2, p.z + sz * p.hz, 0, 0, 0, 0.07, H + 0.01, 0.07); if (q) { q.tint[0] = q.tint[1] = q.tint[2] = 0.7; } }
    for (let f = 0; f < 4; f++) {
      const nx = f === 0 ? 1 : f === 1 ? -1 : 0, nz = f === 2 ? 1 : f === 3 ? -1 : 0;
      this.drawPressMark(p.x + nx * (p.hx + 0.012), H * 0.62, p.z + nz * (p.hz + 0.012), nx, nz, 1);
    }
  },
  // the green hand-scanner mark on everything the PRESSURE hand works on (crates, glass, vent covers, cracked
  // boards): a dark glass plate on the face (normal nx/nz) with a glowing green hand print, k = its size
  drawPressMark(x, y, z, nx, nz, k) {
    const R = RenderQueue, yaw = nx !== 0 ? Math.PI / 2 : 0, g = 0.6 + 0.25 * Math.sin(this.time * 2.2);
    R.trs('box', MAT.screen, x, y, z, yaw, 0, 0, 0.36 * k, 0.42 * k, 0.012, false);
    const glow = (lx, ly, sx, sy) => {
      const it = R.trs('box', MAT.screen, x + (nz !== 0 ? lx * k : nx * 0.008), y + ly * k, z + (nx !== 0 ? lx * k : nz * 0.008), yaw, 0, 0, sx * k, sy * k, 0.008, false);
      if (it) { it.tint[0] = 0.2; it.tint[1] = 1; it.tint[2] = 0.35; it.emis[0] = 0.15 * g; it.emis[1] = 1.4 * g; it.emis[2] = 0.35 * g; }
    };
    glow(0, -0.06, 0.13, 0.12);                                                    // palm
    for (let i = 0; i < 4; i++) glow(-0.048 + i * 0.032, 0.05 + (i === 1 || i === 2 ? 0.015 : 0), 0.022, 0.1 + (i === 1 || i === 2 ? 0.03 : 0));
    glow(nx > 0 || nz < 0 ? 0.085 : -0.085, -0.04, 0.03, 0.08);                    // thumb
  },
  // the mark on a breakable: on both broad faces - tucked into a lower corner of a pane so you still see through
  // it, up on the frame of a vent cover, in the middle of a cracked board
  breakableMark(b) {
    const c = b.c, h = b.h, alongX = h[0] >= h[2], w = alongX ? h[0] : h[2], d = alongX ? h[2] : h[0];
    const k = b.kind === 'glass' ? Math.min(0.5, w * 0.6, h[1] * 0.6) : b.kind === 'vent' ? Math.min(0.42, h[1] * 0.5, w * 0.5) : Math.min(0.7, h[1] * 0.7, w * 0.6);
    if (k < 0.12) return;
    const u = b.kind === 'glass' ? w - 0.2 * k - 0.05 : 0, v = b.kind === 'glass' ? -h[1] + 0.24 * k + 0.05 : b.kind === 'vent' ? h[1] - 0.22 * k - 0.04 : 0.2;
    for (const sg of [-1, 1]) {
      const o = d + (b.kind === 'vent' ? 0.045 : 0.012);
      if (alongX) this.drawPressMark(c[0] + u, c[1] + v, c[2] + sg * o, 0, sg, k);
      else this.drawPressMark(c[0] + sg * o, c[1] + v, c[2] + u, sg, 0, k);
    }
  },
  submitPuzzles(vis) {
    const R = RenderQueue, t = this.time;
    // things the PRESSURE hand breaks: cracked boards, closed vent covers and clear glass
    for (const b of Level.breakables) {
      if (b.broken || !vis[b.sector] || b.kind === 'gel') continue;   // (ElementKit draws the gel plugs)
      this.breakableMark(b);
      if (b.kind === 'glass') { this.drawGlass(b); continue; }
      if (b.kind === 'vent') { this.drawVentCover(b); continue; }
      const it = R.trs('box', MAT.screen, b.c[0], b.c[1], b.c[2], 0, 0, 0, b.h[0] * 2, b.h[1] * 2, b.h[2] * 2);
      if (it) { it.tint[0] = 0.55; it.tint[1] = 0.6; it.tint[2] = 0.62; it.emis[1] = 0.02; it.emis[2] = 0.03; }
      for (let k = 0; k < 7; k++) {
        const a = k * 0.9, ln = 0.5 + (k % 3) * 0.3, ax = b.h[0] > b.h[2];
        V3.set(_g.p0, b.c[0], b.c[1] + 0.2, b.c[2]);
        V3.set(_g.p1, b.c[0] + (ax ? Math.cos(a) * ln : 0), b.c[1] + 0.2 + Math.sin(a) * ln, b.c[2] + (ax ? 0 : Math.cos(a) * ln));
        if (ax) { _g.p0[2] -= b.h[2] + 0.01; _g.p1[2] -= b.h[2] + 0.01; } else { _g.p0[0] += b.h[0] + 0.01; _g.p1[0] += b.h[0] + 0.01; }
        const c = R.seg('cylLow', MAT.porcelain, _g.p0, _g.p1, 0.008, false); if (c) { c.emis[0] = 0.25; c.emis[1] = 0.25; c.emis[2] = 0.28; }
      }
    }
    for (const p of Level.pushables) if (vis[p.sector]) this.drawCrate(p);
    for (const o of Level.elements) if (vis[o.sector]) this.drawElementSource(o);
    ElementKit.submit(vis);
    Puzzles.submit(vis);
    Dread.submit(vis);
    // the bars themselves
    for (const C of Level.cages) {
      if (!vis[C.sector]) continue;
      if (C.lift > 0.98) continue;
      const y0 = C.lift * C.h;
      for (let x = C.x0; x <= C.x1 + 1e-3; x += 0.2) for (const z of [C.z0, C.z1]) R.trs('box', MAT.steel, x, y0 + C.h / 2, z, 0, 0, 0, 0.035, C.h, 0.035, false);
      for (let z = C.z0; z <= C.z1 + 1e-3; z += 0.2) for (const x of [C.x0, C.x1]) R.trs('box', MAT.steel, x, y0 + C.h / 2, z, 0, 0, 0, 0.035, C.h, 0.035, false);
      R.trs('box', MAT.rustIron, (C.x0 + C.x1) / 2, y0 + C.h, (C.z0 + C.z1) / 2, 0, 0, 0, C.x1 - C.x0 + 0.06, 0.06, C.z1 - C.z0 + 0.06);
    }
    // the ANCHOR's harpoon: a spike through the Epxirtype, chained to a bolt in the floor
    if (Monster.anchorT > 0 && Monster.visible) {
      V3.set(_g.p1, Monster.anchorAt[0] + 0.7, 0.05, Monster.anchorAt[2] + 0.7);
      R.seg('cylLow', MAT.steel, Monster.hitPoint, _g.p1, 0.018);
      for (let k = 1; k < 8; k++) { V3.lerp(_g.p0, Monster.hitPoint, _g.p1, k / 8); R.trs('torus', MAT.rustIron, _g.p0[0], _g.p0[1], _g.p0[2], k, k * 0.7, 0, 0.05, 0.3, 0.05, false); }
      R.trs('cyl', MAT.steel, _g.p1[0], 0, _g.p1[2], 0, 0, 0, 0.08, 0.12, 0.08);
    }
    // wall-mounted puzzle props are built in an explicit frame: n out of the wall, u up, r = u x n
    const frame = (n) => { V3.set(_g.u, 0, 1, 0); V3.cross(_g.r, _g.u, n); V3.normalize(_g.r, _g.r); return _g.r; };
    const plate = (mesh, mat, p, n, off, sx, sy, sz, shadow) => {
      const r = frame(n); V3.set(_g.p0, p[0] + n[0] * off, p[1], p[2] + n[2] * off);
      const it = R.push(mesh, mat, shadow !== false); if (it) basisMatrix(it.model, _g.p0, r, _g.u, n, sx, sy, sz); return it;
    };
    for (const s of Level.sources) {
      if (!vis[s.sector]) continue;
      const p = s.pos, n = s.n;
      // power node: the player's arc box on the wall at its full size and shape (once it has loaded) - its own
      // glass core is the node, nothing laid over it: alive it glows cyan, dead it goes dark, burnt it flickers
      // red. Else the old steel backplate in a hazard frame with copper coils round a glowing glass dome
      V3.set(_g.p2, p[0] + n[0] * NODE_BACK, p[1], p[2] + n[2] * NODE_BACK);
      const pulse = 2.5 + Math.sin(t * 5) * 1.0;
      const burn = s.burnt ? 0.5 + 0.4 * Math.max(0, noise1(t * 20 + s.id)) : 0;
      const arc = Models.wall('reactor_arc', _g.p2, n, -0.06, s.dead && !s.burnt ? 0.55 : 1,
        s.burnt ? burn * 0.12 : s.dead ? 0 : 0.006 * pulse, s.burnt ? 0.01 : s.dead ? 0 : 0.05 * pulse, s.burnt ? 0.005 : s.dead ? 0 : 0.07 * pulse);
      if (!arc) {
      plate('box', MAT.steel, p, n, -0.05, 1.0, 1.0, 0.12);
      for (const [dx, dy, w, h] of [[0, 0.47, 1.04, 0.07], [0, -0.47, 1.04, 0.07], [0.49, 0, 0.07, 1.0], [-0.49, 0, 0.07, 1.0]]) {
        const r = frame(n); V3.set(_g.p1, p[0] + r[0] * dx + n[0] * 0.02, p[1] + dy, p[2] + r[2] * dx + n[2] * 0.02);
        const it = R.push('box', MAT.hazard); if (it) basisMatrix(it.model, _g.p1, r, _g.u, n, w, h, 0.05);
      }
      for (let k = 0; k < 3; k++) { V3.set(_g.p1, p[0] + n[0] * (0.04 + k * 0.05), p[1], p[2] + n[2] * (0.04 + k * 0.05)); const c = R.push('torus', MAT.copper); if (c) ringMatrix(c.model, _g.p1, n, 0.3 - k * 0.05); }
      const it = R.trs('sphere', MAT.screen, p[0] + n[0] * 0.14, p[1], p[2] + n[2] * 0.14, 0, 0, 0, 0.17, 0.17, 0.17, false);
      if (it && s.dead && !s.burnt) { it.emis[0] = 0.02; it.emis[1] = 0.03; it.emis[2] = 0.05; }
      else if (it && s.burnt) { it.emis[0] = burn; it.emis[1] = 0.04; it.emis[2] = 0.02; }
      else if (it) { it.emis[0] = 0.08 * pulse; it.emis[1] = 0.75 * pulse; it.emis[2] = 1.0 * pulse; }
      V3.set(_g.p1, p[0] + n[0] * 0.02, p[1] - 0.62, p[2] + n[2] * 0.02);
      const jb = R.push('box', MAT.steel); if (jb) basisMatrix(jb.model, _g.p1, frame(n), _g.u, n, 0.3, 0.22, 0.14);
      }
      // the conduit up the wall: out of the arc box's top (or the old backplate's)
      V3.set(_g.p1, p[0] - n[0] * 0.04, p[1] + (arc ? 0.6 : 0.5), p[2] - n[2] * 0.04); V3.set(_g.p2, _g.p1[0], p[1] + 4.0, _g.p1[2]);
      R.seg('cylLow', MAT.rustIron, _g.p1, _g.p2, 0.07);
    }
    for (const r of Level.receptacles) {
      if (!vis[r.sector]) continue;
      const p = r.pos, n = r.n;
      if (r.needKey) {
        // the breaker panel beside it: once you have the fuse and come up to it, it is fitted for you - the door
        // swings open, the fuse goes into its clips, the door shuts and the handle throws
        const fr = frame(n), has = Gear.hasKey(r.needKey);
        V3.set(_g.p1, p[0] + fr[0] * 0.8, p[1] + 0.05, p[2] + fr[2] * 0.8);
        if (has && r.fitT === undefined && (r.powered || V3.distXZ(_g.p1, Player.body.pos) < 3.4)) r.fitT = r.powered ? t - 9 : t;
        if (!has) r.fitT = undefined;
        const fit = r.fitT === undefined ? -1 : t - r.fitT, fp = r.fitPrev === undefined ? fit : r.fitPrev; r.fitPrev = fit;
        if (fit >= 0 && fit < 4) {
          const at = k => fp < k && fit >= k;
          if (at(0.02)) sfx('lockerOpen', _g.p1); if (at(1.3)) { sfx('clamp', _g.p1); sfx('click', _g.p1); Particles.burst(_g.p1, 5, 'spark'); }
          if (at(1.85)) sfx('lockerClose', _g.p1); if (at(2.35)) { sfx('lever', _g.p1); sfx('fuseHum', _g.p1); }
        }
        const open = fit < 0 ? 0 : fit < 0.5 ? fit / 0.5 : fit < 1.85 ? 1 : fit < 2.3 ? 1 - (fit - 1.85) / 0.45 : 0;
        FuseBox.drawPanel(R, _g.p1, n, open, fit < 0.5 ? 0 : (fit - 0.5) / 0.8, fit >= 2.3, fit < 2.3 ? 0 : Math.min(1, (fit - 2.3) / 0.15), t);
      }
      // what each receptacle looks like, so you can tell them apart at a glance:
      //   ELECTRIC SCANNER (r.charge)      the mustard hazard plate: three cyan pads round a striped ring and a lamp
      //                                    (red, cyan while it reads, green once open) - only the CONDUIT hand in
      //                                    ELECTRIC mode works it
      //   POWER TERMINAL (r.cellKey)       a steel plate with a copper socket the POWER CELL slides into
      //   POWER SOCKET (a live cable)      the same copper socket, for the cable from a power node
      //   HAND SCANNER (needs no power)    the red or blue scanner cabinet: red reads your red hand, blue your blue
      // (a terminal model the player gave us is used when it has loaded: its hole sits on the receptacle, where the
      // hand lands - GrabPack.platePoint - its depth squashed flat to the wall)
      const elec = !!r.charge, cable = r.requiresPower && !elec && !r.cellKey;
      const sock = r.cellKey ? (parseInt(r.cellKey.slice(5), 10) % 2 ? 'switch_electric' : 'terminal_neon') : cable ? 'socket' : null;
      let own = null;
      if (sock && sock !== 'socket' && Models.get(sock)) {
        const back = SOCKET_FACE - Models.depth(sock), cell = !!r.cellKey;
        // a terminal wakes green once its cell has seated; the blue socket glows blue while powered
        const lit = r.powered && (!cell || r.cellT >= 1.6);
        V3.set(_g.p2, p[0] + n[0] * back, p[1], p[2] + n[2] * back);
        own = Models.wall(sock, _g.p2, n, 0.26, lit ? 1.15 : 0.9, lit ? (cell ? 0.02 : 0.01) : 0, lit ? (cell ? 0.1 : 0.05) : 0, lit ? (cell ? 0.02 : 0.07) : 0);
      }
      // the POWER CELL going into the terminal: lying in the socket with its top (handle and gauge) toward you, it
      // slides in 0.45 m over 1.1 s and seats with its glowing window still standing proud of the wall, then its core
      // wakes once the terminal takes it
      if (r.cellKey && r.powered) {
        const k = r.cellKey ? Math.min(1, Math.max(0, r.cellT) / 1.1) : 1, e = k * k * (3 - 2 * k), lit = !r.cellKey || r.cellT >= 1.6;
        const dIn = 0.1 - (1 - e) * 0.45; V3.set(_g.p2, p[0] - n[0] * dIn, p[1], p[2] - n[2] * dIn);
        PowerCell.draw(R, _g.p2, n, 0, lit ? 0.75 + 0.25 * Math.sin(t * 2.2 + p[0]) : 0.12, 1);
      }
      // the electric scanner: the reference's hazard plate (see Props.beacon 'TERM')
      if (elec) {
        const scanning = r.scanT >= 0 && r.scanPending, denied = r.scanT >= 0 && !r.scanPending;
        if (!Props.beacon(p, n, 'TERM', 0.66, t, r.powered && !denied, scanning ? 'scan' : denied ? 'deny' : null)) plate('box', MAT.steel, p, n, -0.04, 0.66, 0.66, 0.12);
        own = true;
      }
      // a power socket or terminal: the steel plate with its copper socket and lamp (Props.socket)
      if (!own && sock && Props.socket(p, n, t, r.powered && (!r.cellKey || r.cellT >= 1.6), !!r.cellKey)) own = true;
      if (!own && sock) plate('box', MAT.steel, p, n, -0.04, 0.85, 0.85, 0.12);
      if (sock && !own) {
        // the copper socket (every power socket, and a power terminal until its model loads): a round socket in a
        // copper collar with three contacts inside
        V3.set(_g.p1, p[0] + n[0] * 0.05, p[1], p[2] + n[2] * 0.05);
        const c = R.push('torus', MAT.copper); if (c) ringMatrix(c.model, _g.p1, n, 0.26);
        { const rr = frame(n); V3.scale(_g.e, _g.u, -1); const d = R.push('cyl', MAT.rubber, false); if (d) basisMatrix(d.model, p, rr, n, _g.e, 0.2, 0.06, 0.2); }   // the socket's dark recess (cylinder axis out of the wall)
        for (let k = 0; k < 3; k++) {
          const a = k / 3 * Math.PI * 2, rr = frame(n);
          V3.set(_g.p1, p[0] + rr[0] * Math.cos(a) * 0.1 + n[0] * 0.04, p[1] + Math.sin(a) * 0.1, p[2] + rr[2] * Math.cos(a) * 0.1 + n[2] * 0.04);
          const ct = R.trs('sphereLow', MAT.copper, _g.p1[0], _g.p1[1], _g.p1[2], 0, 0, 0, 0.025, 0.025, 0.025, false);
          if (ct && r.powered) { ct.emis[0] = 0.4; ct.emis[1] = 1.2; ct.emis[2] = 1.6; }
        }
      } else if (!sock && !elec) {
        // hand scanner: a dark housing with a glowing hand print and an LED bar on top, red or blue. Red reads
        // your red hand (right) and blue your blue hand (left), and nothing else
        const rr = frame(n), col = r.scanCol || 'blue';
        const S = Gear.scanAssets && Gear.scanAssets[col];
        const A = !S ? null : r.scanT >= 0 && r.scanPending ? S.scan[Math.min(5, Math.floor(r.scanT / (r.scanOk ? SCAN_OK_TIME : SCAN_DENY_TIME) * 6))] : r.scanT >= 0 ? S.deny : r.powered ? S.ok : S.idle;
        // the player's own scanner model when it has loaded: bright while it reads, red on a refusal, green once open
        const scanning = r.scanT >= 0 && r.scanPending, denied = r.scanT >= 0 && !r.scanPending;
        const sk = scanning ? 1.1 + 0.3 * Math.sin(t * 20) : r.powered ? 1.1 : 0.85 + 0.15 * Math.sin(t * 4);
        const G = !S ? null : scanning ? S.signScan[Math.floor(t * 12) % 8] : denied ? (Math.sin(t * 14) > -0.2 ? S.signDeny : S.signOff) : S.signOff;
        // on your model: nothing over it at rest, the sweep while it reads, an ERROR screen with a red X on a
        // refusal, the green smiley screen once it lets you through
        const FG = !S ? null : scanning ? S.glbScan[Math.min(5, Math.floor(r.scanT / (r.scanOk ? SCAN_OK_TIME : SCAN_DENY_TIME) * 6))] : denied ? S.glbDeny : r.powered ? S.glbOk : null;
        if (Models.scanner(col, p, n, sk, denied && Math.sin(t * 18) > -0.3, r.powered && !denied, FG, G)) own = true;
        // the scanner to the reference: the grey cabinet with its LED header, dot-grid screen, straps and switch
        else if (Props.scanner(p, n, col, scanning ? 'scan' : denied ? 'deny' : r.powered ? 'ok' : 'idle', scanning ? Math.floor(r.scanT / (r.scanOk ? SCAN_OK_TIME : SCAN_DENY_TIME) * 6) : 0, t)) own = true;
        else {
        V3.set(_g.p1, p[0] + n[0] * 0.03, p[1] + 0.02, p[2] + n[2] * 0.03);
        const box = R.push('box', MAT.steel); if (box) basisMatrix(box.model, _g.p1, rr, _g.u, n, 0.56, 0.68, 0.06);
        if (A) {
          V3.set(_g.p1, p[0] + n[0] * 0.064, p[1] + 0.02, p[2] + n[2] * 0.064);
          V3.scale(_g.d, rr, -1); V3.scale(_g.e, n, -1);
          basisMatrix(_g.m, _g.p1, _g.d, _g.u, _g.e, 0.5, 0.625, 1);
          const q = AssetQueue.push(A, _g.m, false);
          if (q) { const k = r.powered || r.scanT >= 0 ? 1 : 0.75 + 0.25 * Math.sin(t * 4); q.tint[0] = q.tint[1] = q.tint[2] = k; q.tint[3] = 0.05; }
        }
        }
      }
      // the status lamp's bulb (the light itself still shines over your models; the bulb only on the old ones)
      const lp = r.light.pos;
      const it2 = own ? null : R.trs('sphereLow', MAT.rubber, lp[0], lp[1], lp[2], 0, 0, 0, 0.07, 0.07, 0.07, false);
      if (it2) { const c = r.light.color, k = r.light.current * 0.6; it2.emis[0] = c[0] * k; it2.emis[1] = c[1] * k; it2.emis[2] = c[2] * k; }
    }
    for (const p of Level.pegs) {
      if (!vis[p.sector]) continue;
      // a relay post (a power pole the blue cable wraps round): your lamp post, its globe the relay's lamp -
      // dark until the powered cord is round it, then blue (see updatePuzzleVisuals)
      if (p.relay && p.light) {
        const c = p.light.color, g = clamp(p.light.current !== undefined ? p.light.current / 2.2 : 0, 0, 1);
        if (Models.pole(p.x, p.z, p.id * 1.7, g, c)) continue;
      }
      // (the old relay post: a steel pole with stacked porcelain insulators and a copper cap)
      R.trs('cyl', p.relay ? MAT.steel : MAT.hazard, p.x, 0, p.z, 0, 0, 0, p.radius * 0.7, p.height, p.radius * 0.7);
      R.trs('cyl', MAT.steel, p.x, 0, p.z, 0, 0, 0, p.radius + 0.12, 0.08, p.radius + 0.12);
      if (p.relay) {
        for (let k = 0; k < 4; k++) R.trs('torus', MAT.porcelain, p.x, p.height - 0.5 + k * 0.12, p.z, 0, 0, 0, p.radius + 0.06, 0.55, p.radius + 0.06);
        R.trs('cyl', MAT.copper, p.x, p.height, p.z, 0, 0, 0, p.radius * 0.9, 0.05, p.radius * 0.9);
        const it = R.trs('sphere', MAT.rubber, p.x, p.height + 0.12, p.z, 0, 0, 0, 0.13, 0.13, 0.13, false);
        if (it) { const c = p.light.color, k = p.light.current * 0.9; it.emis[0] = c[0] * k; it.emis[1] = c[1] * k; it.emis[2] = c[2] * k; }
      } else R.trs('torus', MAT.steel, p.x, 1.0, p.z, 0, 0, 0, p.radius + 0.03, 0.5, p.radius + 0.03);
    }
    for (const l of Level.levers) {
      if (!vis[l.sector] || l.style) continue;   // (a lever with a style draws itself)
      const p = l.pos, n = l.n, yaw = Math.atan2(n[0], n[2]);
      // while a hand is clamped on it the handle follows the wrench; otherwise it springs back or stays thrown
      const target = LEVER_UP + (LEVER_DOWN - LEVER_UP) * (l.pulled ? 1 : l.wrench);
      l.angle = l.grab ? target : damp(l.angle, target, 6, 1 / 60);
      // the lever to the reference: a red CLOSE drum between two cheeks, a bent steel U-frame and a ribbed red grip
      // (its knob where Level.leverKnob puts it, so the hand clamps right onto the grip)
      if (!Props.lever(V3.set(_g.p1, p[0] - n[0] * 0.02, p[1], p[2] - n[2] * 0.02), n, l.angle)) {
        R.trs('box', MAT.steel, p[0] - n[0] * 0.04, p[1], p[2] - n[2] * 0.04, yaw, 0, 0, 0.5, 0.7, 0.12);
        const hx = p[0] + n[0] * (0.1 + Math.sin(l.angle) * 0.5) , hy = p[1] + Math.cos(l.angle) * 0.5, hz = p[2] + n[2] * (0.1 + Math.sin(l.angle) * 0.5);
        R.trs('sphere', MAT.rubber, hx, hy, hz, 0, 0, 0, 0.09, 0.09, 0.09);
      }
      // progress gauge while it is being wrenched
      if (l.grab && !l.pulled) { const g = R.trs('box', MAT.screen, p[0] + n[0] * 0.03, p[1] - 0.29, p[2] + n[2] * 0.075, yaw, 0, 0, 0.36 * l.wrench + 0.01, 0.035, 0.02, false); if (g) { g.emis[0] = 2.2 * (1 - l.wrench); g.emis[1] = 2.2 * l.wrench; g.emis[2] = 0.2; } }
      const lamp = R.trs('sphereLow', MAT.rubber, p[0] + n[0] * 0.03, p[1] - 0.33, p[2] + n[2] * 0.03, 0, 0, 0, 0.035, 0.035, 0.035, false);
      if (lamp) { if (l.pulled) { lamp.emis[1] = 2.5; } else { lamp.emis[0] = 2.5; lamp.emis[1] = 0.6 + Math.sin(t * 6) * 0.5; } }
    }
    const customTape = Assets.slot('tape');
    // every tape sits on a VCR next to a big wood-cased CRT (Harlan Smithers is wired into all of them).
    // A tape you play runs on that set's screen; the others show his faces (the player's own pictures).
    if (!this.tvAsset && VHS.canvas && Gear.canvasQuad) { this.tvAsset = Gear.canvasQuad(VHS.canvas, 'tv-screen', 1.5, false); this.tvAsset.materials[0].rough = 0.2; }
    const eye = Player.eyePos;
    for (const tp of Level.tapes) {
      if (!vis[tp.sector]) continue;
      Level.mountTv(tp);   // (also settles where the tape and its pickup sit, drawn or not)
      if (!crtInView(tp.pos, 2.2, eye)) continue;
      // the set hangs on the wall on a heavy steel shelf-bracket; the VCR (and the tape, until you take it) sit
      // right beside it on the same shelf
      const M = Level.mountTv(tp), ty = M.yaw, SC = M.sc, nx = M.nx, nz = M.nz, rx = Math.cos(ty), rz = -Math.sin(ty), y = M.y;
      // the shelf, its front lip, two diagonal braces and the plates bolted to the wall
      const cx = M.wx + nx * M.depth / 2 + rx * 0.05, cz = M.wz + nz * M.depth / 2 + rz * 0.05;
      R.trs('box', MAT.steel, cx, y - 0.03, cz, ty, 0, 0, M.width, 0.06, M.depth);
      R.trs('box', MAT.hazard, cx + nx * M.depth / 2, y - 0.03, cz + nz * M.depth / 2, ty, 0, 0, M.width, 0.07, 0.03, false);
      // the VCR's riser box
      R.trs('box', MAT.wood, M.vcr[0], y + M.riser / 2, M.vcr[2], ty, 0, 0, 0.62, M.riser, 0.5);
      for (const sd of [-1, 1]) {
        const ox = rx * sd * (M.width / 2 - 0.2), oz = rz * sd * (M.width / 2 - 0.2);
        V3.set(_g.p0, M.wx + ox + nx * 0.04, y - 0.8, M.wz + oz + nz * 0.04); V3.set(_g.p1, M.wx + ox + nx * M.depth * 0.85, y - 0.07, M.wz + oz + nz * M.depth * 0.85);
        R.segBox(MAT.steel, _g.p0, _g.p1, 0.06);
        if (M.wall) R.trs('box', MAT.rustIron, M.wx + ox + nx * 0.015, y - 0.45, M.wz + oz + nz * 0.015, ty, 0, 0, 0.16, 0.9, 0.03, false);
        else { V3.set(_g.p0, cx + ox, 0, cz + oz); V3.set(_g.p1, cx + ox, y - 0.06, cz + oz); R.seg('cyl', MAT.steel, _g.p0, _g.p1, 0.05); }
      }
      const x = M.tv[0], z = M.tv[2];
      const kind = tp.tv === undefined ? (tp.tv = tvKind(Level.tapes.indexOf(tp))) : tp.tv; drawCRT(R, x, y, z, ty, SC, kind);
      const playing = this.tv && this.tv.tp === tp;
      // idle, the set shows one of Harlan's faces (the player's pictures); static until they have loaded
      const pic = playing && this.tvAsset ? this.tvAsset : HarlanTV.chanAsset(Math.round(x * 3 + z * 7));
      if (pic) TVGlass.put(pic, x, y, z, ty, SC, playing ? 0.15 : 0.12, kind); else TVGlass.snow(R, x, y, z, ty, SC, 0.12 + 0.08 * noise1(t * 40 + x), kind);
      const vx = M.vcr[0], vz = M.vcr[2], tsy = M.vcr[1];
      if (Sculpt.ready('vcr')) { const v = R.trs('vcr', MAT.rubber, vx, tsy, vz, ty, 0, 0, 1.15, 1.15, 1.15); if (v) { v.tint[0] = v.tint[1] = v.tint[2] = 1.6; } }
      // the VCR's clock blinks 12:00 (green while a tape plays)
      const lx = vx + rx * 0.16 + nx * 0.2, lz = vz + rz * 0.16 + nz * 0.2;
      const led = R.trs('box', MAT.screen, lx, tsy + 0.074, lz, ty, 0, 0, 0.11, 0.03, 0.004, false);
      if (led) { const on = playing ? 1 : (Math.sin(t * 4) > 0 ? 1 : 0.1); if (playing) { led.emis[1] = 1.8 * on; led.emis[0] = 0.2; } else { led.emis[0] = 1.8 * on; led.emis[1] = 0.25 * on; } }
      // the cable from the VCR to the back of the set, sagging over the shelf
      V3.set(_g.p0, vx + rx * 0.2 - nx * 0.15, tsy + 0.05, vz + rz * 0.2 - nz * 0.15); V3.set(_g.p1, (vx + x) / 2 - nx * 0.25, tsy + 0.02, (vz + z) / 2 - nz * 0.25);
      R.seg('cylLow', MAT.cable, _g.p0, _g.p1, 0.012, false);
      V3.set(_g.p0, x - rx * 0.4 * SC - nx * 0.3 * SC, tsy + 0.3, z - rz * 0.4 * SC - nz * 0.3 * SC); R.seg('cylLow', MAT.cable, _g.p1, _g.p0, 0.012, false);
      tp.vcr = tp.vcr || V3.create(); V3.set(tp.vcr, vx, tsy + 0.015, vz); tp.tvYaw = ty;
    }
    // the extra monitors (the records office rack): Harlan's faces, or the same tape when one plays in their room
    for (const S of Level.screens) {
      if (!vis[S.sector] || !crtInView(V3.set(_g.p3, S.x, S.y + 0.4 * S.sc, S.z), 0.8 * S.sc + 0.2, eye)) continue;
      drawCRT(R, S.x, S.y, S.z, S.yaw, S.sc, S.tv);
      const tape = this.tv && this.tv.tp.sector === S.sector && this.tvAsset, pic = tape || HarlanTV.chanAsset(Math.round(S.x * 3 + S.z * 7));
      if (pic) TVGlass.put(pic, S.x, S.y, S.z, S.yaw, S.sc, tape ? 0.15 : 0.12, S.tv); else TVGlass.snow(R, S.x, S.y, S.z, S.yaw, S.sc, 0.12 + 0.1 * noise1(t * 37 + S.z * 3), S.tv);
    }
    for (const tp of Level.tapes) {
      if (!vis[tp.sector] || tp.collected) continue;
      const vp = tp.vcr || tp.pos, ty = (tp.vcr ? vp[1] : tp.pos[1]) + 0.095, tx = vp[0], tz = vp[2], tyaw = (tp.tvYaw || 0) + 0.15;
      if (customTape) {
        M4.compose(_g.m, tx, ty + 0.03, tz, tyaw, 0, 0, 1, 1, 1);
        const ci = AssetQueue.push(customTape, _g.m, true);
        if (ci) { const g = 0.15 + 0.15 * Math.sin(t * 3); ci.emis[0] = g; ci.emis[1] = g * 0.7; ci.emis[2] = g * 0.2; }
        continue;
      }
      const g = 0.12 + 0.12 * Math.sin(t * 3);
      // the shell in its owner's colour (Harlan's black with grey accents)
      const TP = TAPES[tp.tapeId], sc = TapeFaces.shell(TP);
      const it = Sculpt.ready('vhs_tape') ? R.trs('vhs_tape', MAT.plastic, tx, ty, tz, tyaw, 0, 0, 1, 1, 1) : R.trs('box', MAT.plastic, tx, ty + 0.0125, tz, tyaw, 0, 0, 0.19, 0.025, 0.105);
      if (it) { it.tint[0] = sc[0]; it.tint[1] = sc[1]; it.tint[2] = sc[2]; it.emis[0] = g; it.emis[1] = g * 0.7; it.emis[2] = g * 0.2; }
      if (TP && TP.owner === 'harlan') for (const o of [-0.08, 0.08]) { const a = R.trs('box', MAT.plastic, tx + Math.cos(tyaw) * o, ty + 0.0125, tz - Math.sin(tyaw) * o, tyaw, 0, 0, 0.018, 0.027, 0.107); if (a) { a.tint[0] = a.tint[1] = 0.55; a.tint[2] = 0.58; } }
      // the masking-tape strip with the owner's name, laid along the top label, a little crooked
      const lab = Gear.tapeLabels && Gear.tapeLabels[(TP && TP.owner) || 'company'];
      if (lab) {
        const ly = tyaw + (((tp.tapeId * 37) % 11) - 5) * 0.012, cl = Math.cos(ly), sl = Math.sin(ly), cy0 = Math.cos(tyaw), sy0 = Math.sin(tyaw);
        V3.set(_g.fe, tx - sy0 * 0.033, ty + (Sculpt.ready('vhs_tape') ? 0.0268 : 0.0256), tz - cy0 * 0.033);
        V3.set(_g.fT, cl, 0, -sl); V3.set(_g.fU, sl, 0, cl); V3.set(_g.fN, 0, -1, 0);
        basisMatrix(_g.m, _g.fe, _g.fT, _g.fU, _g.fN, 0.13, 0.032, 1);
        const q = AssetQueue.push(lab, _g.m, false); if (q) { q.tint[3] = 0.04 + g * 0.25; }
      }
    }
  },

  // LIFELINE hands: docked in view at the muzzles, or out in the world
  submitHands() {
    const R = RenderQueue, cam = Player.cam, right = Renderer.camRight, up = Renderer.camUp, fwd = Renderer.camFwd;
    for (let s = 0; s < 2; s++) {
      const lost = Gear.handsLost;   // (no hands on the rails: the bare launcher pipes, nothing on them)
      const h = GrabPack.hands[s];
      // (where this side's arm, Starby and docked hand start in the draw queues: vmPull shrinks them toward
      // your eye if a wall is close)
      const q0 = RenderQueue.count, a0 = AssetQueue.count;
      const m = GrabPack.muzzle[s];
      const side = s === 0 ? -1 : 1;
      // ---- the GrabPack arm: ONE straight launcher pipe running from the bottom of the view up into the wrist,
      // in line with the hand like a forearm (no bends, no sagging hose). Its rest pose is worked out first and
      // the arm is drawn in every state; while a hand is out, its cable pays out of the end of this pipe.
      const docked = h.state === HAND.DOCKED;
      V3.copy(_g.hp, m);
      V3.addScaled(_g.hp, _g.hp, right, Player.swayX * 0.5 + side * 0.1);
      V3.addScaled(_g.hp, _g.hp, up, -Player.swayY * 0.5 - h.recoil * 0.03 + 0.05);
      V3.addScaled(_g.hp, _g.hp, fwd, h.recoil * 0.05 + 0.07);
      // docked: raised, fingers up and leaning in a little, backs of the gloves toward the camera
      V3.scale(_g.hf, fwd, VM_HAND[s].fwd); V3.addScaled(_g.hf, _g.hf, up, 0.95); V3.addScaled(_g.hf, _g.hf, right, -side * VM_HAND[s].lean); V3.normalize(_g.hf, _g.hf);
      V3.scale(_g.hu, fwd, -1);
      // the FLARE is held like a pistol, side-on: barrel pointing in toward the middle of the view, thumb up,
      // and its pipe runs straight on out of the round port at the back of the gun to the bottom-right corner
      const gunHeld = !lost && docked && s === 1 && HAND_TYPES[Gear.cur].id === 'FLARE' && Sculpt.ready('flare_gun');
      if (lost) { V3.addScaled(_g.hp, _g.hp, up, -0.05); V3.addScaled(_g.hp, _g.hp, right, side * 0.02); }
      // the FLARE is held like a pistol, big in the lower right: the barrels pointing FORWARD and in toward
      // what you are aiming at, the thumb straight up, its readout and grip pad on the side facing you
      if (gunHeld) {
        V3.copy(_g.hf, fwd); V3.addScaled(_g.hf, _g.hf, up, 0.04); V3.addScaled(_g.hf, _g.hf, right, -side * 0.14); V3.normalize(_g.hf, _g.hf);
        V3.copy(_g.hu, up);
        V3.addScaled(_g.hp, _g.hp, up, -0.045); V3.addScaled(_g.hp, _g.hp, fwd, 0.05); V3.addScaled(_g.hp, _g.hp, right, -side * 0.02);
      }
      // with the GrabPack arm model on, the hands ride a little higher so the arm shows below each one
      // (and the gloves scooted GP_ARM.hx to the right and GP_ARM.hy up on their own - the arm stays put, see the
      // cuff below - so each glove's wrist sits square on the end of its arm)
      // (on the drawn arm the hands ride higher too, so the nozzle, cage and collar show below each glove)
      if (!gunHeld && !this.armModel(s)) V3.addScaled(_g.hp, _g.hp, up, 0.065);
      if (!gunHeld && this.armModel(s)) { V3.addScaled(_g.hp, _g.hp, up, GP_ARM.lift + GP_ARM.hy); V3.addScaled(_g.hp, _g.hp, right, -side * 0.012 + GP_ARM.hx); }
      // swapping the right hand: it spins round in a circle (like a wheel, facing you), the arm dips out of view,
      // the new hand is fitted at the bottom and spins round as it comes back up, then stops
      const swapK = s === 1 && Gear.swapT > 0 ? clamp(1 - Gear.swapT / SWAP_TIME, 0, 1) : s === 0 ? LeftHand.swapK() : -1;
      let dip = 0, spin = 0;
      if (swapK >= 0) {
        dip = swapK < 0.3 ? 0 : swapK < 0.45 ? smoothstep(0, 1, (swapK - 0.3) / 0.15) : swapK < 0.6 ? 1 : 1 - smoothstep(0, 1, (swapK - 0.6) / 0.35);
        spin = swapK < 0.3 ? smoothstep(0, 1, swapK / 0.3) * Math.PI * 2 : swapK < 0.6 ? 0 : (1 - smoothstep(0, 1, (swapK - 0.6) / 0.4)) * Math.PI * 2;
      }
      if (dip > 0) { V3.addScaled(_g.hp, _g.hp, up, -dip * 0.5); V3.addScaled(_g.hp, _g.hp, right, side * dip * 0.05); }
      // the GEAR hand kicks back harder when it fires
      if (s === 0 && LeftHand.kick > 0) { V3.addScaled(_g.hp, _g.hp, fwd, -LeftHand.kick * 0.035); V3.addScaled(_g.hp, _g.hp, up, LeftHand.kick * 0.02); }
      if (spin > 0) {
        // rotate the hand's frame about the view direction (Rodrigues), so it turns like a wheel in front of you
        const c = Math.cos(spin * side), sn = Math.sin(spin * side), e = fwd;
        for (const v of [_g.hf, _g.hu]) {
          const kd = e[0] * v[0] + e[1] * v[1] + e[2] * v[2];
          V3.set(_g.e, v[0] * c + (e[1] * v[2] - e[2] * v[1]) * sn + e[0] * kd * (1 - c), v[1] * c + (e[2] * v[0] - e[0] * v[2]) * sn + e[1] * kd * (1 - c), v[2] * c + (e[0] * v[1] - e[1] * v[0]) * sn + e[2] * kd * (1 - c));
          V3.copy(v, _g.e);
        }
      }
      V3.cross(_g.r, _g.hu, _g.hf); V3.normalize(_g.r, _g.r); V3.cross(_g.u, _g.hf, _g.r); V3.normalize(_g.u, _g.u);
      this.vmK[s] = this.vmReach(cam.eye, _g.hp, _g.hf);
      // the wrist (Starby straps on just above it) and the socket the pipe plugs into: on a glove that is the
      // round port on the back of the hand by the wrist; on the FLARE it is the port at the back of the gun
      V3.addScaled(_g.wrist, _g.hp, _g.hf, -0.126 * VM_SCALE[2]);
      if (gunHeld) {
        // its pipe comes up from the bottom-right corner into the round socket at the back of the gun
        V3.addScaled(_g.port, _g.hp, _g.hf, -0.136 * VM_SCALE[2] * FLARE_VM); V3.addScaled(_g.port, _g.port, _g.u, -0.08 * VM_SCALE[1] * FLARE_VM);
        V3.copy(_g.pd, fwd); V3.addScaled(_g.pd, _g.pd, up, 0.3); V3.addScaled(_g.pd, _g.pd, right, -side * 0.12); V3.normalize(_g.pd, _g.pd);
      }
      else {
        // the arm runs FORWARD from the bottom corner, square under the upright hand: the glove stands straight
        // up off the tip of its cone nozzle (palm forward, like the reference), so the socket is at the heel
        V3.copy(_g.pd, fwd); V3.addScaled(_g.pd, _g.pd, up, ARM_PD[0]); V3.addScaled(_g.pd, _g.pd, right, -side * ARM_PD[1]); V3.normalize(_g.pd, _g.pd);
        V3.addScaled(_g.port, _g.wrist, _g.hf, -0.014 * VM_SCALE[2]); V3.addScaled(_g.port, _g.port, _g.u, 0.012 * VM_SCALE[1]);
        V3.addScaled(_g.port, _g.port, _g.pd, -0.03);
        // (each arm joined a touch to the right of the glove's wrist, the way the player's reference sits)
        V3.addScaled(_g.port, _g.port, right, ARM_SIZE[2] + ARM_OFF[s][0]); V3.addScaled(_g.port, _g.port, up, ARM_OFF[s][1]);
      }
      // the arm itself: the player's own GrabPack arm, cut out of their grabpack.glb (Models.splitArms) - its
      // wrist cuff on the glove's wrist (on the FLARE, on the round port at the back of the gun), running back
      // and down out of the bottom of the view nearly in line with the hand. It rides the same pose as the hand
      // (sway, recoil, the swap dip), and while a hand is out its cable pays out of the cuff. Until the model has
      // loaded, the drawn launcher pipe stands in.
      const ARM = this.armModel(s);
      if (ARM) {
        // (its cuff pushed GP_ARM.sink up over the glove's wrist, so the glove sits down inside it)
        if (gunHeld) { V3.copy(_g.ad, _g.pd); V3.addScaled(_g.aw, _g.port, _g.ad, 0.0375); }
        else {
          V3.scale(_g.ad, fwd, GP_ARM.f); V3.addScaled(_g.ad, _g.ad, up, GP_ARM.u); V3.addScaled(_g.ad, _g.ad, right, -side * GP_ARM.out); V3.normalize(_g.ad, _g.ad);
          // (turned most of the way onto the glove's own line, so the cuff runs straight on into its wrist)
          V3.scale(_g.ad, _g.ad, 1 - GP_ARM.line); V3.addScaled(_g.ad, _g.ad, _g.hf, GP_ARM.line); V3.normalize(_g.ad, _g.ad);
          V3.addScaled(_g.aw, _g.wrist, _g.ad, GP_ARM.sink); V3.addScaled(_g.aw, _g.aw, _g.hf, GP_ARM.hs || 0); V3.addScaled(_g.aw, _g.aw, _g.u, GP_ARM.back || 0); V3.addScaled(_g.aw, _g.aw, right, (GP_ARM.x || 0) - GP_ARM.hx); V3.addScaled(_g.aw, _g.aw, up, -GP_ARM.hy);
        }
        this.drawGlbArm(ARM, _g.aw, _g.ad, s, h);
        if (!gunHeld && !lost && GP_ARM.boot) this.drawGaiter(_g.aw, _g.ad, _g.wrist, _g.hf);
      } else { V3.copy(_g.aw, _g.port); V3.copy(_g.ad, _g.pd); this.drawArm(_g.port, _g.pd, s, gunHeld, _g.wrist, _g.hf); }
      V3.copy(this.armPort[s], _g.aw); this.armPortSet[s] = true;
      // Starby rides on the left arm just below the wrist, small, screen toward you (he is also the lamp)
      // (on the end of the arm at the lower left of the glove, facing you, his top point tipped toward the hand -
      // measured off the player's reference: about as wide as the palm, centred a little left of it at the wrist)
      if (s === 0) this.drawStarby(_g.aw, _g.ad, cam.eye, right, up, fwd);
      if (lost) { this.drawStub(_g.aw, _g.ad, s); this.vmPull(s, q0, a0, cam.eye); continue; }
      if (docked) {
        this.drawHand(_g.hp, _g.hf, _g.hu, s, 0.06 + h.grip * 0.85, gunHeld ? FLARE_VM : 1.0, false, h, true, VM_SCALE);
        this.vmPull(s, q0, a0, cam.eye);
      } else {
        this.vmPull(s, q0, a0, cam.eye);
        // on a power node or a scanner the hand goes all the way onto the dome / plate face (GrabPack.platePoint
        // slides h.pos there - their grab boxes stand proud of the visible parts), and the cable runs to it
        const onPlate = h.state === HAND.LATCHED && (h.latchKind === 'receptacle' || h.latchKind === 'source') && h.latchRef && h.latchRef.n;
        // out in the world: flying -> along velocity; latched -> palm pressed into the surface
        if (h.state === HAND.LATCHED) {
          // clamped: back of the hand out of the surface, fingers laid along it and curled shut around the edge
          const nrm = onPlate ? h.latchRef.n : h.latchNormal;
          if (Math.abs(nrm[1]) < 0.7) V3.set(_g.e, 0, 1, 0); else V3.copy(_g.e, Math.abs(h.dir[1]) < 0.95 ? h.dir : fwd);
          V3.addScaled(_g.e, _g.e, nrm, -V3.dot(_g.e, nrm));
          if (V3.len(_g.e) < 0.1) V3.copy(_g.e, right);
          V3.normalize(_g.e, _g.e);
          V3.addScaled(_g.hp, h.pos, nrm, 0.035);
          V3.addScaled(_g.hp, _g.hp, _g.e, -0.03);
          // on a scanner, a power node or the PRESSURE hand's green mark the hand lies flat, palm pressed to the
          // plate; anywhere else it clamps
          const press = h.latchKind === 'press', flat = h.latchKind === 'receptacle' || h.latchKind === 'source' || press;
          if (flat) V3.addScaled(_g.hp, _g.hp, nrm, -0.012);
          // (building pressure, it holds still on the mark: the steam jets out of its sides - Gear.pressureSteam)
          const sc = 1.15 * (1 + 0.08 * Math.max(0, 1 - h.latchTime * 8));
          this.setHandPort(s, _g.hp, _g.e, nrm, sc);   // (before drawing: drawHand reuses the scratch vectors)
          this.drawHand(_g.hp, _g.e, nrm, s, flat ? 0.03 : h.grip, sc, true, h, false);
        } else {
          V3.copy(_g.e, h.dir);
          if (V3.len(_g.e) < 0.5) V3.copy(_g.e, fwd);
          V3.copy(_g.c, Math.abs(_g.e[1]) > 0.9 ? right : _g.up);
          // a slight corkscrew in flight (Rodrigues rotation of the up reference about the flight direction)
          if (h.state === HAND.FLYING) {
            const ang = Math.sin(h.travelled * 0.9) * 0.6, c = Math.cos(ang), sn = Math.sin(ang), e = _g.e, u = _g.c;
            const kd = e[0] * u[0] + e[1] * u[1] + e[2] * u[2];
            const cx = e[1] * u[2] - e[2] * u[1], cy = e[2] * u[0] - e[0] * u[2], cz = e[0] * u[1] - e[1] * u[0];
            V3.set(_g.c, u[0] * c + cx * sn + e[0] * kd * (1 - c), u[1] * c + cy * sn + e[1] * kd * (1 - c), u[2] * c + cz * sn + e[2] * kd * (1 - c));
          }
          this.setHandPort(s, h.pos, _g.e, _g.c, 1.15);
          this.drawHand(h.pos, _g.e, _g.c, s, h.state === HAND.FLYING ? 0.05 : 0.35, 1.15, true, h, false);
        }
      }
    }
    // the hand wheel: real hand models float in a ring in front of you, the chosen one larger
    if (Gear.wheelOpen) {
      const keep = Gear.cur;
      for (const k of WHEEL_SLOTS) {
        if (!Gear.owned[k]) continue;
        // right over its slot's icon space on screen: the slot centre (WHEEL_R of a WHEEL_VH-tall wheel out from
        // the middle) lifted 2.5vh, turned into a point 0.72 m ahead through the projection
        const ang = wheelAng(k), D = 0.72, ty = 1 / Renderer.proj[5], rN = WHEEL_R * WHEEL_VH / 50;
        const ox = Math.sin(ang) * rN * D * ty, oy = (Math.cos(ang) * rN + 0.05) * D * ty;
        V3.copy(_g.hp, cam.eye); V3.addScaled(_g.hp, _g.hp, fwd, D); V3.addScaled(_g.hp, _g.hp, right, ox); V3.addScaled(_g.hp, _g.hp, up, oy - 0.045);
        V3.scale(_g.hf, up, 1); V3.addScaled(_g.hf, _g.hf, right, Math.sin(this.time * 2 + k) * 0.08); V3.normalize(_g.hf, _g.hf);
        V3.scale(_g.hu, fwd, -1);
        Gear.cur = k;
        this.drawHand(_g.hp, _g.hf, _g.hu, 1, 0.08, k === Gear.wheelSel ? 0.34 : 0.26, false, GrabPack.hands[1], true);
      }
      Gear.cur = keep;
    }
  },
  // Keeping the arms out of walls. The hands sit about 0.8 m in front of you, but you can stand 0.32 m from a
  // wall, so up close they used to sink into it. Anything scaled about your eye looks exactly the same on screen
  // (same place, same size), so when a wall is nearer than a hand reaches, that side's arm, Starby and docked
  // hand are shrunk toward the eye just enough to stay in front of it: nothing moves in view, nothing clips.
  // vmReach: how far (0.2..1) this side may reach - rays from the eye to the hand's middle and to its
  // fingertips (where it sits docked, even while it is out: its arm's cuff is there), a 6 cm gap kept
  vmReach(eye, hp, hf) {
    let k = 1;
    const go = (P) => {
      V3.sub(_g.p1, P, eye); const D = V3.len(_g.p1); if (D < 1e-3) return; V3.scale(_g.p1, _g.p1, 1 / D);
      if (Physics.raycast(eye, _g.p1, D + 0.08, LAYER.SIGHT, this.vmHit)) k = Math.min(k, (this.vmHit.t - 0.06) / (D + 0.04));
    };
    go(hp); V3.addScaled(_g.p2, hp, hf, 0.2); go(_g.p2);
    return clamp(k, 0.2, 1);
  },
  // vmPull: everything this side drew into the queues since q0 / a0, scaled by vmK about the eye (and the cable
  // end at the arm's cuff with it, so the cable still comes out of the pulled-in arm)
  vmPull(s, q0, a0, eye) {
    const k = this.vmK[s];
    if (k > 0.999) return;
    const sc = (m) => {
      for (let i = 0; i < 12; i++) if ((i & 3) !== 3) m[i] *= k;
      for (let i = 0; i < 3; i++) m[12 + i] = eye[i] + (m[12 + i] - eye[i]) * k;
    };
    for (let i = q0; i < RenderQueue.count; i++) sc(RenderQueue.items[i].model);
    for (let i = a0; i < AssetQueue.count; i++) sc(AssetQueue.items[i].matrix);
    const P = this.armPort[s]; for (let i = 0; i < 3; i++) P[i] = eye[i] + (P[i] - eye[i]) * k;
    // (Starby's lamp - the flashlight - comes in with him, so it never shines from inside the wall)
    if (s === 0 && this.lampSet) { const L = this.lampPos; for (let i = 0; i < 3; i++) L[i] = eye[i] + (L[i] - eye[i]) * k; }
  },
  // where the cable plugs into a hand that is out (the round port on the back of the glove by the wrist, as the
  // arm's pipe does while it is docked): CableMesh runs the cable right into it, so it never ends in the air
  setHandPort(s, pos, f, upRef, sc) {
    const P = this.handPort[s];
    V3.addScaled(_g.fu, upRef, f, -V3.dot(upRef, f)); if (V3.len(_g.fu) < 1e-4) V3.copy(_g.fu, Renderer.camUp); V3.normalize(_g.fu, _g.fu);
    V3.addScaled(P, pos, f, -0.082 * sc); V3.addScaled(P, P, _g.fu, 0.04 * sc);
    this.handPortSet[s] = true;
  },
  // One GrabPack arm: everything lies on a single straight line from the hand's socket P back along -hf (the
  // forearm), so nothing bends. From the hand: an orange connector ring flush on the socket, a bolted steel
  // coupling, then a black launcher tube built in three bolted sections, then a thick ribbed black hose running
  // on out of view. Along it: a hydraulic ram on the outside, and a bundle of red, yellow and blue wires held
  // down by clamps.
  // where a hand was torn off: the ragged end of the rubber sleeve, the cut copper leads sticking out of it,
  // spitting now and then
  drawStub(P, hf, s) {
    const R = RenderQueue, A = _arm, fwd = Renderer.camFwd, up = Renderer.camUp;
    V3.cross(A.c, hf, fwd); if (V3.len(A.c) < 0.1) V3.cross(A.c, hf, up); V3.normalize(A.c, A.c);
    V3.cross(A.u, A.c, hf); V3.normalize(A.u, A.u);
    const dark = q => { if (q) q.tint[0] = q.tint[1] = q.tint[2] = 0.16; return q; };
    V3.addScaled(A.b, P, hf, 0.026);
    dark(R.seg('cyl', MAT.rubber, P, A.b, 0.031, false));
    // the torn flaps, curled back a little, uneven
    for (let k = 0; k < 6; k++) {
      const a = k * 1.05 + s * 0.6, L = 0.014 + ((k * 7 + s * 3) % 5) * 0.005, ca = Math.cos(a), sa = Math.sin(a);
      V3.addScaled(A.a, P, hf, 0.024); V3.addScaled(A.a, A.a, A.c, ca * 0.027); V3.addScaled(A.a, A.a, A.u, sa * 0.027);
      V3.addScaled(A.b, A.a, hf, L); V3.addScaled(A.b, A.b, A.c, ca * L * 0.5); V3.addScaled(A.b, A.b, A.u, sa * L * 0.5);
      dark(R.seg('cyl', MAT.rubber, A.a, A.b, 0.006, false));
    }
    // the cut leads: three copper ends out of the middle, bent, one bare and glowing when it arcs
    const arc = Math.random() < 0.012;
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + 0.4 + s, ca = Math.cos(a), sa = Math.sin(a), L = 0.03 + k * 0.009;
      V3.addScaled(A.a, P, hf, 0.02); V3.addScaled(A.a, A.a, A.c, ca * 0.009); V3.addScaled(A.a, A.a, A.u, sa * 0.009);
      V3.addScaled(A.b, A.a, hf, L); V3.addScaled(A.b, A.b, A.c, ca * L * 0.45); V3.addScaled(A.b, A.b, A.u, sa * L * 0.45);
      const q = R.seg('cyl', MAT.paintMetal, A.a, A.b, 0.0038, false);
      if (q) { q.tint[0] = 0.95; q.tint[1] = 0.48; q.tint[2] = 0.2; if (arc && k === 1) { q.emis[0] = 2.5; q.emis[1] = 1.6; q.emis[2] = 0.8; } }
      if (arc && k === 1) { Particles.burst(A.b, 3, 'spark'); if (Math.random() < 0.35) sfx('shock', A.b); }
    }
  },
  // the player's GrabPack arm model with its wrist cuff at W, running up toward the hand along a; its top (+y)
  // turned as near the view's up as the arm's line allows (right-handed: across = top x along). A fired hand
  // kicks the whole arm back a touch.
  // the rubber boot that seals the glove into the arm: a dark ribbed sleeve from inside the cuff up over the
  // glove's wrist, so hand and arm read as one piece
  drawGaiter(W, a, wrist, hf) {
    const R = RenderQueue, A = _arm, r0 = GP_ARM_R * GP_ARM.sc * 0.92;
    V3.addScaled(A.a, W, a, -0.03); V3.addScaled(A.b, wrist, hf, 0.03);
    const q = R.seg('cyl', MAT.rubber, A.a, A.b, r0 * 0.86, false); if (q) { q.tint[0] = q.tint[1] = q.tint[2] = 0.16; }
    V3.sub(A.d, A.b, A.a); const L = V3.len(A.d); if (L < 1e-4) return; V3.scale(A.d, A.d, 1 / L);
    for (let k = 1; k <= 3; k++) {
      V3.addScaled(A.e, A.a, A.d, L * k / 4);
      const t = R.push('torus', MAT.rubber, false);
      if (t) { ringMatrix(t.model, A.e, A.d, r0 * (0.9 - k * 0.04)); t.model[4] *= 0.5; t.model[5] *= 0.5; t.model[6] *= 0.5; t.tint[0] = t.tint[1] = t.tint[2] = 0.22; }
    }
  },
  // the GrabPack arm you are wearing: the 3.0's launchers, until you put the PACK 4.0 on in the ward (then its
  // own); either one until the other has loaded
  // the GRABPACK 3.0's launchers, all chapter
  armModel(s) { return Models.get('gp3_arm' + s); },
  drawGlbArm(asset, W, a, s, h) {
    const up = Renderer.camUp, A = _arm;
    V3.addScaled(A.u, up, a, -V3.dot(up, a)); if (V3.len(A.u) < 1e-3) V3.copy(A.u, Renderer.camFwd); V3.normalize(A.u, A.u);
    V3.cross(A.c, A.u, a); V3.normalize(A.c, A.c);
    V3.addScaled(A.e, W, a, -(h && h.recoil ? h.recoil * 0.02 : 0));
    basisMatrix(_g.m, A.e, A.c, A.u, a, GP_ARM.sc, GP_ARM.sc, GP_ARM.sc);
    AssetQueue.push(asset, _g.m, false);
  },
  drawArm(P, hf, s, gun, W, G) {
    const R = RenderQueue, A = _arm, fwd = Renderer.camFwd, up = Renderer.camUp;
    V3.scale(A.d, hf, -1);
    V3.cross(A.c, A.d, fwd); if (V3.len(A.c) < 0.1) V3.cross(A.c, A.d, up); V3.normalize(A.c, A.c);   // across the pipe
    V3.cross(A.u, A.c, A.d); V3.normalize(A.u, A.u);                                                 // its other side axis
    const g = ARM_SIZE[0], gr = ARM_SIZE[1], at = (k, o) => V3.addScaled(o, P, A.d, k * g);
    const off = (k, ang, rad, o) => { at(k, o); V3.addScaled(o, o, A.c, Math.cos(ang) * rad * gr); return V3.addScaled(o, o, A.u, Math.sin(ang) * rad * gr); };
    const paint = (q, c) => { if (q && c) { q.tint[0] = c[0]; q.tint[1] = c[1]; q.tint[2] = c[2]; } return q; };
    const ring = (mat, k, rad, thick, c) => { at(k, A.e); const q = R.push('torus', mat, false); if (q) { ringMatrix(q.model, A.e, A.d, rad * gr); q.model[4] *= thick; q.model[5] *= thick; q.model[6] *= thick; paint(q, c); } return q; };
    const tube = (k0, k1, mat, rad, c, mesh) => { at(k0, A.a); at(k1, A.b); return paint(R.seg(mesh || 'cyl', mat, A.a, A.b, rad * gr, false), c); };
    const dots = (k, rad, n, a0, mat, c, sz) => { for (let i = 0; i < n; i++) { off(k, a0 + i * Math.PI * 2 / n, rad, A.e); paint(R.trs('sphereLow', mat, A.e[0], A.e[1], A.e[2], 0, 0, 0, sz * gr, sz * gr, sz * gr, false), c); } };
    // the launcher arm, from the glove back toward you (the player's side-by-side reference, in our own parts):
    //   the glove's wrist sits down in a CHROME MOUTH on a dark rubber wrist joint; a YELLOW CUFF ring studded
    //   with black bolt heads; right behind it the WIRE WRAP - red, blue and white leads wound round a dark core
    //   between two clamp rings; a ribbed chrome tube; the
    //   white HOUSING with its amber and blue lamps; then the black hose out of the bottom of the view.
    const BLACK = [0.06, 0.06, 0.065], CHROME = [0.74, 0.75, 0.79], DARK = [0.3, 0.3, 0.33], YEL = [1.25, 0.95, 0.18];
    // 'top' of the arm: your view's up, squared off against the arm's line; 'side' across it
    V3.addScaled(A.n, up, A.d, -V3.dot(up, A.d)); if (V3.len(A.n) < 1e-3) V3.copy(A.n, A.u); V3.normalize(A.n, A.n);
    V3.cross(A.s, A.d, A.n); V3.normalize(A.s, A.s);
    const lim = (k, t, sd, o) => { at(k, o); V3.addScaled(o, o, A.n, t * gr); return V3.addScaled(o, o, A.s, sd * gr); };
    // the wrist joint: a dark rubber boot from inside the glove's wrist down into the mouth, round the bend
    if (W && G && !gun) {
      V3.addScaled(A.a, W, G, -0.004); at(-0.012, A.b);
      paint(R.seg('cyl', MAT.rubber, A.a, A.b, 0.031, false), [0.16, 0.16, 0.17]);
      paint(R.trs('sphereLow', MAT.rubber, A.b[0], A.b[1], A.b[2], 0, 0, 0, 0.033, 0.033, 0.033, false), [0.16, 0.16, 0.17]);
      V3.lerp(A.e, A.a, A.b, 0.5); V3.sub(A.f, A.b, A.a); if (V3.len(A.f) > 1e-4) { V3.normalize(A.f, A.f); const q = R.push('torus', MAT.rubber, false); if (q) { ringMatrix(q.model, A.e, A.f, 0.031); q.model[4] *= 0.55; q.model[5] *= 0.55; q.model[6] *= 0.55; paint(q, [0.24, 0.24, 0.25]); } }
    }
    // the chrome mouth and its dark lip
    tube(-0.022, 0.01, MAT.paintMetal, 0.046, CHROME);
    ring(MAT.steel, -0.022, 0.044, 0.55, BLACK);
    // the yellow cuff, edged dark, a ring of black bolt heads round it
    tube(0.008, 0.044, MAT.paint, 0.054, YEL);
    ring(MAT.steel, 0.009, 0.053, 0.5, DARK); ring(MAT.steel, 0.043, 0.053, 0.5, DARK);
    dots(0.026, 0.054, 8, 0.2, MAT.rubber, BLACK, 0.0062);
    // the wire wrap straight on behind the cuff: red, blue and white leads wound round a dark core between two
    // chrome clamp rings
    tube(0.044, 0.118, MAT.rubber, 0.037, [0.12, 0.12, 0.13]);
    const LEADS = [[0.3, [0.95, 0.1, 0.08]], [2.39, [0.12, 0.3, 0.95]], [4.48, [0.92, 0.92, 0.9]]];
    for (const [a0, col] of LEADS) {
      off(0.05, a0, 0.042, A.a);
      for (let j = 1; j <= 9; j++) { const t = j / 9; off(0.05 + 0.062 * t, a0 + t * Math.PI * 1.8, 0.042, A.b); paint(R.seg('cylLow', MAT.plastic, A.a, A.b, 0.0075 * gr, false), col); V3.copy(A.a, A.b); }
    }
    tube(0.044, 0.053, MAT.paintMetal, 0.048, CHROME); tube(0.11, 0.12, MAT.paintMetal, 0.048, CHROME);
    // the drive ring behind the cuff: a dark toothed gear round the neck
    ring(MAT.steel, 0.047, 0.05, 0.75, DARK);
    for (let i = 0; i < 16; i++) {
      const ang = i * Math.PI / 8, ca = Math.cos(ang), sa = Math.sin(ang);
      off(0.047, ang, 0.056, A.e);
      V3.scale(_armT[0], A.c, -sa); V3.addScaled(_armT[0], _armT[0], A.u, ca);   // round the ring
      V3.scale(_armT[1], A.c, ca); V3.addScaled(_armT[1], _armT[1], A.u, sa);    // out from it
      const q = R.push('box', MAT.steel, false); if (q) { basisMatrix(q.model, A.e, _armT[0], _armT[1], A.d, 0.0075 * gr, 0.009 * gr, 0.011 * g); paint(q, [0.36, 0.36, 0.39]); }
    }
    // two hydraulic rams along the top flanks, cuff to housing: a clevis bolted to the tube at each end, the
    // dark barrel at the back with its chrome gland, the polished rod forward into the cuff's clevis
    for (const sd of [-1, 1]) {
      const T = 0.034, SD = 0.042 * sd;
      lim(0.052, T * 0.84, SD * 0.84, A.e); paint(R.trs('sphereLow', MAT.steel, A.e[0], A.e[1], A.e[2], 0, 0, 0, 0.0095 * gr, 0.0095 * gr, 0.0095 * gr, false), DARK);
      lim(0.262, T * 0.84, SD * 0.84, A.e); paint(R.trs('sphereLow', MAT.steel, A.e[0], A.e[1], A.e[2], 0, 0, 0, 0.0095 * gr, 0.0095 * gr, 0.0095 * gr, false), DARK);
      lim(0.054, T, SD, A.a); lim(0.158, T, SD, A.b); paint(R.seg('cylLow', MAT.paintMetal, A.a, A.b, 0.0045 * gr, false), [0.86, 0.87, 0.9]);
      lim(0.15, T, SD, A.a); lim(0.158, T, SD, A.b); paint(R.seg('cyl', MAT.paintMetal, A.a, A.b, 0.0108 * gr, false), CHROME);
      lim(0.158, T, SD, A.a); lim(0.26, T, SD, A.b); paint(R.seg('cyl', MAT.steel, A.a, A.b, 0.0092 * gr, false), [0.2, 0.2, 0.22]);
      // (its hose: a short black line from the barrel's back end into the housing)
      lim(0.255, T * 1.08, SD * 1.08, A.a); lim(0.3, T * 1.3, SD * 1.2, A.b); paint(R.seg('cylLow', MAT.rubber, A.a, A.b, 0.0035 * gr, false), BLACK);
    }
    // the ribbed chrome tube
    tube(0.12, 0.25, MAT.paintMetal, 0.044, CHROME);
    for (const k of [0.135, 0.155, 0.175, 0.195, 0.215, 0.235]) ring(MAT.steel, k, 0.044, 0.45, BLACK);
    // the white housing: a seam, clamp rings, two screws and the amber and blue lamps on its top
    tube(0.25, 0.42, MAT.plastic, 0.056, [0.93, 0.92, 0.89]);
    ring(MAT.steel, 0.252, 0.055, 0.6, DARK); ring(MAT.steel, 0.33, 0.056, 0.35, DARK); ring(MAT.steel, 0.418, 0.055, 0.6, DARK);
    lim(0.28, 0.056, 0, A.e); { const q = R.trs('sphereLow', MAT.lens, A.e[0], A.e[1], A.e[2], 0, 0, 0, 0.007 * gr, 0.007 * gr, 0.007 * gr, false); if (q) { paint(q, [1, 0.6, 0.2]); q.emis[0] = 1.6; q.emis[1] = 0.8; q.emis[2] = 0.2; } }
    lim(0.3, 0.056, 0, A.e); { const q = R.trs('sphereLow', MAT.lens, A.e[0], A.e[1], A.e[2], 0, 0, 0, 0.0065 * gr, 0.0065 * gr, 0.0065 * gr, false); if (q) { paint(q, [0.3, 0.6, 1]); q.emis[0] = 0.25; q.emis[1] = 0.6; q.emis[2] = 1.5; } }
    for (const k of [0.37, 0.39]) { lim(k, 0.055, 0.018, A.e); paint(R.trs('sphereLow', MAT.steel, A.e[0], A.e[1], A.e[2], 0, 0, 0, 0.0045 * gr, 0.0045 * gr, 0.0045 * gr, false), CHROME); }
    // the long hose, patched with grey tape here and there
    tube(0.42, 1.0, MAT.rubber, 0.042, [0.15, 0.15, 0.16]);
    for (const [k0, k1] of [[0.5, 0.54], [0.7, 0.75]]) tube(k0, k1, MAT.paint, 0.0436, [0.42, 0.42, 0.42]);
  },
  // Starby, strapped on top of the left arm just behind the wrist: he lies flat on the tube (his back on its
  // mount, never through it), top point toward the hand, screen up toward you. He is the flashlight, so the
  // lamp is moved onto him (in front of him, so his own casing never sits in its blinding first few centimetres).
  drawStarby(P, hf, eye, right, up, fwd) {
    const A = _arm, SA = STARBY_AT, S = SA.size, R = RenderQueue;
    V3.scale(A.d, hf, -1);
    // a little way back along the pipe from the hand, nudged up and in so his whole star stays in view
    V3.addScaled(A.s, P, A.d, SA.back); V3.addScaled(A.s, A.s, right, SA.across); V3.addScaled(A.s, A.s, up, SA.up);
    // he sits on top of the pipe, tipped up toward you on his mount so his star and screen face your eye
    V3.sub(A.e, eye, A.s); V3.normalize(A.e, A.e);
    V3.scale(A.n, up, SA.face[0]); V3.addScaled(A.n, A.n, A.e, SA.face[1]); V3.addScaled(A.n, A.n, right, SA.face[2]); V3.normalize(A.n, A.n);
    // a dark steel mounting saddle bolted to the top of the tube, hidden under him
    V3.addScaled(A.a, A.s, A.n, 0.044 * ARM_SIZE[1]); V3.addScaled(A.b, A.s, A.n, 0.064 * ARM_SIZE[1]);
    { const q = R.segBox(MAT.steel, A.a, A.b, 0.026, false); if (q) { q.tint[0] = q.tint[1] = q.tint[2] = 0.35; } }
    // his centre: the tube's radius, the post, then half his thickness
    V3.addScaled(A.s, A.s, A.n, 0.05 * ARM_SIZE[1] + 0.012 + 0.017 * S + 0.004);
    // his face's 'across' direction: the one line in his face that looks exactly level on your screen from
    // where he sits (perpendicular to his facing and to w = up*(P.fwd) - fwd*(P.up), P = him relative to your
    // eye), so his face always sits level however he is angled toward you
    V3.scale(A.e, A.d, -1);
    V3.sub(A.a, A.s, eye); const pf = V3.dot(A.a, fwd), pu = V3.dot(A.a, up);
    V3.scale(A.c, up, pf); V3.addScaled(A.c, A.c, fwd, -pu);
    V3.cross(A.b, A.c, A.n); V3.normalize(A.b, A.b); if (V3.dot(A.b, right) < 0) V3.scale(A.b, A.b, -1);
    // then rolled about his facing so his top leans left
    if (SA.roll) { V3.cross(A.c, A.n, A.b); V3.scale(A.b, A.b, Math.cos(SA.roll)); V3.addScaled(A.b, A.b, A.c, Math.sin(SA.roll)); }
    // (while he is wired up in the transfer console he is not on your wrist)
    if (!(typeof Reactor !== 'undefined' && Reactor.docked)) Gear.submitPip(A.s, A.e, A.n, A.b, S);
    // the lamp: on top of him and a little ahead, so the beam starts in front of his casing
    // (its beam starts out ahead of your hands, so it never puts a hot spot on your own glove)
    V3.copy(this.lampPos, A.s); V3.addScaled(this.lampPos, this.lampPos, up, 0.05); V3.addScaled(this.lampPos, this.lampPos, fwd, 0.5);
    this.lampSet = true;
  },
  // per-hand details in glove space (x across the hand, y out of the back of the hand, z toward the fingers)
  handFittings(id, model, r, u, f, s, lift, curl) {
    const R = RenderQueue, open = !(curl > 0.5), FJ = fingerJoints();
    const put = (mesh, mat, lx, ly, lz, sx, sy, sz, col, emis) => {
      V3.set(_g.e, lx, ly, lz); M4.transformPoint(_g.p2, model, _g.e);
      const q = R.push(mesh, mat, false);
      if (!q) return null;
      const V = _g.vs || VM_ONE;
      basisMatrix(q.model, _g.p2, r, u, f, sx * s * V[0], sy * s * V[1], sz * s * V[2]);   // cylinders and rings lie flat on the back of the hand
      if (col) { q.tint[0] = col[0]; q.tint[1] = col[1]; q.tint[2] = col[2]; }
      if (emis) { q.emis[0] = emis[0]; q.emis[1] = emis[1]; q.emis[2] = emis[2]; }
      q.tint[3] = lift;
      return q;
    };
    // (the back of the padded glove sits at about y 0.04); everything is painted, nothing glows
    const sock = (z, rr, col) => { put('cyl', MAT.rubber, 0, 0.041, z, rr, 0.006, rr, [0.45, 0.45, 0.45]); put('torus', MAT.copper, 0, 0.046, z, rr * 0.8, 0.004, rr * 0.8, col || [1.3, 0.85, 0.45]); put('cyl', MAT.steel, 0, 0.046, z, rr * 0.45, 0.003, rr * 0.45, [0.5, 0.5, 0.52]); };
    // world-space helpers for parts that follow the fingers: a point / a rod / a ring given in glove space
    const rs = s * (_g.vs || VM_ONE)[0], W0 = _g.fA || (_g.fA = V3.create()), W1 = _g.fB || (_g.fB = V3.create()), WD = _g.fC || (_g.fC = V3.create());
    const tint = (q, col, emis) => { if (q) { if (col) { q.tint[0] = col[0]; q.tint[1] = col[1]; q.tint[2] = col[2]; } if (emis) { q.emis[0] = emis[0]; q.emis[1] = emis[1]; q.emis[2] = emis[2]; } q.tint[3] = lift; } return q; };
    const rod = (mesh, mat, a, b, rad, col, emis) => {
      V3.set(_g.e, a[0], a[1], a[2]); M4.transformPoint(W0, model, _g.e);
      V3.set(_g.e, b[0], b[1], b[2]); M4.transformPoint(W1, model, _g.e);
      return tint(R.seg(mesh, mat, W0, W1, rad * rs, false), col, emis);
    };
    const ring = (mat, c, d, rad, thick, col, emis) => {
      V3.set(_g.e, c[0], c[1], c[2]); M4.transformPoint(W0, model, _g.e);
      V3.set(_g.e, c[0] + d[0], c[1] + d[1], c[2] + d[2]); M4.transformPoint(W1, model, _g.e);
      V3.sub(WD, W1, W0); V3.normalize(WD, WD);
      const q = R.push('torus', mat, false);
      if (q) { ringMatrix(q.model, W0, WD, rad * rs); q.model[4] *= thick; q.model[5] *= thick; q.model[6] *= thick; }
      return tint(q, col, emis);
    };
    const ball = (mat, c, rad, col, emis) => { V3.set(_g.e, c[0], c[1], c[2]); M4.transformPoint(W0, model, _g.e); return tint(R.trs('sphereLow', mat, W0[0], W0[1], W0[2], 0, 0, 0, rad * rs, rad * rs, rad * rs, false), col, emis); };
    const along = (F, j, t, up, out) => { const a = F.pts[j], b = F.pts[j + 1]; out = out || []; out[0] = a[0] + (b[0] - a[0]) * t; out[1] = a[1] + (b[1] - a[1]) * t + up; out[2] = a[2] + (b[2] - a[2]) * t; return out; };
    // every finger (and the thumb) with its three points: knuckle, joints, tip
    const digits = open ? FJ.fingers.concat([FJ.thumb]) : [];
    // a dark rubber cap over the end of each finger and the thumb
    // (smooth moulded plastic: the rubber material's grain reads as fuzz at this size)
    const caps = (col) => { const c = col || [0.1, 0.1, 0.11]; for (const F of digits) { const n = F.pts.length - 1, d = F.dirs[n - 1]; rod('cyl', MAT.plastic, along(F, n - 1, 0.3, 0), F.pts[n], F.w * 0.57, c); ball(MAT.plastic, [F.pts[n][0] - d[0] * 0.004, F.pts[n][1] - d[1] * 0.004, F.pts[n][2] - d[2] * 0.004], F.w * 0.57, c); ring(MAT.steel, along(F, n - 1, 0.3, 0), d, F.w * 0.55, 0.5, [0.9, 0.9, 0.93]); } };
    // (the new palm, in this mirrored glove space: the back at y 0.038, the knuckles at z 0.018, the heel at
    // z -0.132; its middle at x -0.01, the little-finger edge at x -0.075, the thumb-side edge at x 0.073 down
    // low; the heel dome and the port at x -0.025, z -0.1)
    // the palms, off the player's palm references (the palm face sits at about y -0.015, its middle at x -0.008,
    // z -0.062): the PRESSURE has a round steel grille plate - a thick rim and a waffle of crossed bars; the
    // CONDUIT a dark rusted plate with a raised steel coil spiralling into its middle, a little coil on the pad
    // of every fingertip and a dark band at every joint between its yellow segments
    if (id === 'THUMPER' || id === 'CONDUIT') {
      const PX = -0.008, PY = -0.015, PZ = -0.062;
      if (id === 'THUMPER') {
        put('cyl', MAT.paintMetal, PX, PY - 0.0012, PZ, 0.046, 0.0028, 0.046, [0.5, 0.52, 0.48]);
        put('torus', MAT.paintMetal, PX, PY - 0.0035, PZ, 0.044, 0.0075, 0.044, [0.74, 0.76, 0.71]);
        const RG = 0.038, D = 0.7071;
        for (const sg of [1, -1]) for (let i = -3; i <= 3; i++) {
          // bars along each diagonal, cut off at the rim
          const o = i * 0.0102, h = Math.sqrt(Math.max(0, RG * RG - o * o)) - 0.002, cx = PX - sg * D * o, cz = PZ + D * o;
          rod('cylLow', MAT.paintMetal, [cx - D * h, PY - 0.004, cz - sg * D * h], [cx + D * h, PY - 0.004, cz + sg * D * h], 0.0024, [0.68, 0.7, 0.65]);
        }
        for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; ball(MAT.paintMetal, [PX + Math.cos(a) * 0.05, PY - 0.001, PZ + Math.sin(a) * 0.05], 0.0042, [0.6, 0.62, 0.57]); }
      } else {
        put('cyl', MAT.paintMetal, PX, PY - 0.0012, PZ, 0.054, 0.0026, 0.056, [0.25, 0.18, 0.13]);
        put('torus', MAT.paintMetal, PX, PY - 0.003, PZ, 0.041, 0.0065, 0.041, [0.36, 0.34, 0.32]);
        let prev = null;
        for (let k = 0; k <= 84; k++) {
          const t = k / 84, a = t * Math.PI * 7, rr = 0.005 + 0.031 * t, q = [PX + Math.cos(a) * rr, PY - 0.0042, PZ + Math.sin(a) * rr];
          if (prev) rod('cylLow', MAT.paintMetal, prev, q, 0.0027, [0.72, 0.72, 0.74]);
          prev = q;
        }
        for (const F of digits) {
          const n = F.pts.length - 1, pad = along(F, n - 1, 0.62, -(F.th / 2 + 0.0008));
          ring(MAT.paintMetal, pad, [0, -1, 0], F.w * 0.34, 0.7, [0.7, 0.7, 0.72]);
          ring(MAT.paintMetal, pad, [0, -1, 0], F.w * 0.17, 0.7, [0.7, 0.7, 0.72]);
          for (let j = 1; j < n; j++) ring(MAT.rubber, F.pts[j], F.dirs[j], F.w * 0.5, 0.95, [0.12, 0.11, 0.1]);
        }
      }
    }
    if (id === 'THUMPER') {
      // the PRESSURE hand, off the player's render: weathered olive steel. Every finger sheathed in black ribbed
      // bellows up to its bare steel tip (an arch engraved on the back of each), a steel ring plate with a domed
      // bolt over the middle of each finger; the round gauge in the upper middle of the back (green, yellow and
      // red, its needle on your charge) in a dark welded collar, a welded seam sweeping under it from the thumb,
      // a big stepped steel disc over the heel with the port through its middle, and a knurled knob each side
      const BL = [0.075, 0.075, 0.08], ST = [0.78, 0.8, 0.7], DK = [0.2, 0.2, 0.19];
      for (const F of digits) {
        const n = F.pts.length - 1, thumb = F === FJ.thumb, top = F.th / 2;
        // the bellows: a black sleeve over every segment but the tip, ribbed all along
        for (let j = 0; j < n - 1; j++) {
          const d = F.dirs[j], ribs = j === 0 ? 5 : 3;
          rod('cyl', MAT.rubber, along(F, j, j === 0 ? 0.0 : 0.04, 0), along(F, j, 1.0, 0), F.w * 0.5, BL);
          for (let k = 0; k < ribs; k++) ring(MAT.rubber, along(F, j, 0.1 + 0.8 * k / (ribs - 1), 0), d, F.w * 0.47, 0.8, BL);
        }
        // the arch engraved on the back of the steel tip
        {
          const d = F.dirs[n - 1], c = along(F, n - 1, 0.22, top + 0.0003), aw = F.w * 0.3, ah = 0.42 * Math.hypot(F.pts[n][0] - F.pts[n - 1][0], F.pts[n][1] - F.pts[n - 1][1], F.pts[n][2] - F.pts[n - 1][2]);
          let prev = null;
          for (let k = 0; k <= 6; k++) {
            const t = k / 6 * Math.PI, q = [c[0] + Math.cos(t) * aw + d[0] * Math.sin(t) * ah, c[1] + d[1] * Math.sin(t) * ah, c[2] + d[2] * Math.sin(t) * ah];
            if (prev) rod('cylLow', MAT.rubber, prev, q, 0.0009, [0.16, 0.12, 0.08]);
            prev = q;
          }
        }
        if (!thumb) {
          // the ring plate on the back of the middle segment, a domed bolt in it
          const c = along(F, 1, 0.45, 0), sy = F.w * 0.5 + 0.001;
          put('cyl', MAT.paintMetal, c[0], c[1] + sy - 0.003, c[2], F.w * 0.4, 0.0042, F.w * 0.4, [0.5, 0.53, 0.43]);
          put('torus', MAT.paintMetal, c[0], c[1] + sy + 0.0012, c[2], F.w * 0.36, 0.009, F.w * 0.36, ST);
          put('sphere', MAT.paintMetal, c[0], c[1] + sy + 0.0012, c[2], F.w * 0.21, F.w * 0.14, F.w * 0.21, [0.62, 0.65, 0.55]);
        }
      }
      // the gauge: a dark welded collar, a steel housing, a bright bezel round a white face
      const GX = -0.01, GZ = -0.024;
      put('torus', MAT.paintMetal, GX, 0.0385, GZ, 0.032, 0.0045, 0.032, [0.32, 0.33, 0.29]);
      put('cyl', MAT.paintMetal, GX, 0.035, GZ, 0.031, 0.012, 0.031, [0.5, 0.52, 0.44]);
      put('torus', MAT.steel, GX, 0.047, GZ, 0.027, 0.0065, 0.027, [1.2, 1.22, 1.15]);
      put('cyl', MAT.porcelain, GX, 0.0472, GZ, 0.024, 0.0016, 0.024, [1.25, 1.25, 1.2]);
      // its face: the live dial (Gear.drawPressDial) - the same green / yellow / red arc as the gauge over your
      // reticle, filled to the same pressure, its needle on it, upright as you look down at the back of the hand
      if (Gear.pressDial) {
        Gear.drawPressDial(Gear.pressure, Gear.pressureHeld);
        const V = _g.vs || VM_ONE;
        V3.set(_g.fe, GX, 0.0495, GZ); M4.transformPoint(_g.p2, model, _g.fe);
        V3.scale(_g.v, u, -1);
        basisMatrix(_g.m, _g.p2, r, f, _g.v, 0.045 * s * V[0], 0.045 * s * V[2], 1);
        const q = AssetQueue.push(Gear.pressDial, _g.m, false); if (q) q.tint[3] = lift;
      }
      // the welded seam: a bead from the root of the thumb sweeping down under the gauge and out to the far edge
      {
        const P = [[0.052, -0.028], [0.034, -0.05], [0.012, -0.064], [-0.02, -0.066], [-0.05, -0.06], [-0.07, -0.056]];
        for (let k = 0; k < P.length - 1; k++) {
          const [x0, z0] = P[k], [x1, z1] = P[k + 1], L = Math.hypot(x1 - x0, z1 - z0), nb = Math.max(1, Math.round(L / 0.0042));
          for (let b = 0; b < nb; b++) { const t = b / nb; put('sphereLow', MAT.paintMetal, x0 + (x1 - x0) * t, 0.0382, z0 + (z1 - z0) * t, 0.0024, 0.0013, 0.0024, [0.5, 0.52, 0.44]); }
        }
      }
      // the heel disc: a broad steel disc in two steps over the dome, notched round its rim, the port through
      // the middle of it
      const DX = -0.025, DZ = -0.1;
      put('cyl', MAT.paintMetal, DX, 0.036, DZ, 0.034, 0.016, 0.034, ST);
      put('torus', MAT.paintMetal, DX, 0.052, DZ, 0.031, 0.0045, 0.031, [0.36, 0.37, 0.32]);
      put('cyl', MAT.paintMetal, DX, 0.052, DZ, 0.026, 0.004, 0.026, [0.86, 0.88, 0.76]);
      for (const [nx, nz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) put('box', MAT.rubber, DX + nx * 0.0305, 0.0522, DZ + nz * 0.0305, nz ? 0.008 : 0.0035, 0.0025, nx ? 0.008 : 0.0035, DK);
      put('torus', MAT.paintMetal, DX, 0.0562, DZ, 0.0125, 0.008, 0.0125, [0.66, 0.68, 0.58]);
      put('cyl', MAT.rubber, DX, 0.0545, DZ, 0.011, 0.0022, 0.011, [0.04, 0.04, 0.04]);
      // a knurled knob on each side: a short steel drum, ridged round its rim, a dark centre
      for (const [x0, x1, z] of [[0.066, 0.083, -0.086], [-0.068, -0.085, -0.082]]) {
        rod('cyl', MAT.paintMetal, [x0, 0.02, z], [x1, 0.02, z], 0.0115, ST);
        for (const t of [0.45, 0.8]) ring(MAT.paintMetal, [x0 + (x1 - x0) * t, 0.02, z], [x1 - x0, 0, 0], 0.0118, 0.9, [0.45, 0.47, 0.4]);
        rod('cyl', MAT.rubber, [x1, 0.02, z], [x1 + Math.sign(x1) * 0.0012, 0.02, z], 0.0048, DK);
      }
    } else if (id === 'MAGNET') {
      // the MAGNET: white with a big red-and-blue horseshoe electromagnet across the back - a bolted steel yoke,
      // a red NORTH pole and a blue SOUTH pole wound with copper coils, white N and S letters, a polarity
      // needle that swings; red caps on the first two fingers, blue on the last two, a steel knuckle bar
      // a big horseshoe: the bolted steel yoke across the knuckles and two broad poles down the back
      put('box', MAT.steel, 0, 0.045, 0.043, 0.076, 0.012, 0.018, [0.72, 0.72, 0.75]);
      for (const x of [-0.028, -0.009, 0.009, 0.028]) put('sphereLow', MAT.steel, x, 0.0515, 0.043, 0.0034, 0.0034, 0.0034, [1.3, 1.3, 1.3]);
      put('box', MAT.paint, -0.026, 0.047, 0.004, 0.022, 0.013, 0.062, [1.4, 0.12, 0.1]);
      put('box', MAT.paint, 0.026, 0.047, 0.004, 0.022, 0.013, 0.062, [0.12, 0.28, 1.4]);
      for (const x of [-0.026, 0.026]) for (const z of [0.026, 0.016, 0.006, -0.004]) put('box', MAT.copper, x, 0.0472, z, 0.0245, 0.0142, 0.0028, [1.4, 0.9, 0.45]);
      // steel pole shoes on the ends
      for (const x of [-0.026, 0.026]) put('box', MAT.steel, x, 0.047, -0.03, 0.024, 0.0145, 0.006, [0.85, 0.85, 0.88]);
      const W = [1.5, 1.5, 1.5], LY = 0.0542;
      // N on the red pole, S on the blue one (little white strokes)
      put('box', MAT.porcelain, -0.0315, LY, -0.014, 0.0022, 0.0008, 0.014, W); put('box', MAT.porcelain, -0.0205, LY, -0.014, 0.0022, 0.0008, 0.014, W);
      for (let k = 0; k < 4; k++) put('box', MAT.porcelain, -0.0295 + k * 0.0026, LY, -0.0085 - k * 0.0037, 0.003, 0.0008, 0.0034, W);
      put('box', MAT.porcelain, 0.026, LY, -0.0075, 0.01, 0.0008, 0.0022, W); put('box', MAT.porcelain, 0.026, LY, -0.014, 0.01, 0.0008, 0.0022, W); put('box', MAT.porcelain, 0.026, LY, -0.0205, 0.01, 0.0008, 0.0022, W);
      put('box', MAT.porcelain, 0.0215, LY, -0.0108, 0.0022, 0.0008, 0.0066, W); put('box', MAT.porcelain, 0.0305, LY, -0.0172, 0.0022, 0.0008, 0.0066, W);
      put('cyl', MAT.porcelain, 0, 0.0445, -0.05, 0.011, 0.0018, 0.011, [1.2, 1.2, 1.15]);
      const na = Math.sin(Game.time * 2.2) * 0.7; put('box', MAT.rubber, Math.sin(na) * 0.004, 0.0468, -0.05 + Math.cos(na) * 0.004, 0.0014, 0.0008, 0.009, [0.2, 0.2, 0.2]);
      FJ.fingers.forEach((F, i) => { if (!open) return; const n = F.pts.length - 1, c = i < 2 ? [1.3, 0.12, 0.1] : [0.12, 0.26, 1.3]; rod('cyl', MAT.paint, along(F, n - 1, 0.35, 0), F.pts[n], F.w * 0.57, c); ball(MAT.paint, F.pts[n], F.w * 0.56, c); });
    } else if (id === 'STITCHER') {
      // purple, mechanical: a circuit board on the back with rose traces and two chips
      put('box', MAT.rubber, 0, 0.042, 0.0, 0.044, 0.004, 0.056, [0.42, 0.3, 0.52]);
      for (const [x, z, w, d] of [[-0.013, 0.0, 0.0025, 0.044], [0.0, 0.011, 0.0025, 0.032], [0.013, -0.004, 0.0025, 0.04], [0.0, -0.017, 0.028, 0.0025], [0.006, 0.02, 0.015, 0.0025]]) put('box', MAT.paint, x, 0.0448, z, w, 0.0012, d, [1.3, 0.45, 0.75]);
      for (const [x, z] of [[-0.008, 0.014], [0.008, -0.013]]) put('box', MAT.steel, x, 0.0455, z, 0.009, 0.003, 0.009);
      sock(-0.045, 0.018);
    } else if (id === 'LANTERN') {
      // the LANTERN: a lamp of a hand. A polished chrome reflector dish on the back holding a big frosted bulb
      // inside a wire guard (it glows warm while the hand is ready to fire, dim while it recharges), a row of
      // little amber lights across the knuckles, chrome caps on the fingertips and cooling vents by the wrist
      const ready = GrabPack.hands[1].cooldown <= 0 ? 1 : 0.25, flick = ready * (0.85 + 0.15 * Math.sin(Game.time * 7.3) * Math.sin(Game.time * 3.1));
      const CH = [1.25, 1.25, 1.3];
      put('cyl', MAT.steel, 0, 0.039, 0.004, 0.036, 0.008, 0.036, [0.55, 0.55, 0.58]);
      put('cyl', MAT.steel, 0, 0.044, 0.004, 0.031, 0.006, 0.031, CH);
      put('torus', MAT.steel, 0, 0.05, 0.004, 0.032, 0.008, 0.032, CH);
      put('sphere', MAT.porcelain, 0, 0.056, 0.004, 0.021, 0.019, 0.021, [1.3, 1.2, 0.9], [2.2 * flick, 1.6 * flick, 0.55 * flick]);
      put('cyl', MAT.steel, 0, 0.074, 0.004, 0.006, 0.004, 0.006, CH);
      // the wire guard: two hoops over the bulb
      for (const [sx, sz] of [[1, 0], [0, 1]]) {
        for (let k = 0; k < 7; k++) {
          const a0 = k / 7 * Math.PI, a1 = (k + 1) / 7 * Math.PI, R0 = 0.027;
          rod('cylLow', MAT.steel, [Math.cos(a0) * R0 * sx, 0.05 + Math.sin(a0) * R0, 0.004 + Math.cos(a0) * R0 * sz], [Math.cos(a1) * R0 * sx, 0.05 + Math.sin(a1) * R0, 0.004 + Math.cos(a1) * R0 * sz], 0.0016, [1.0, 1.0, 1.05]);
        }
      }
      for (let k = 0; k < 4; k++) put('sphereLow', MAT.screen, -0.03 + k * 0.02, 0.044, 0.05, 0.004, 0.003, 0.004, [1, 0.7, 0.3], [1.4 * flick, 0.7 * flick, 0.12 * flick]);
      for (const F of FJ.fingers) { if (!open) break; const n = F.pts.length - 1; rod('cyl', MAT.paintMetal, along(F, n - 1, 0.55, 0), F.pts[n], F.w * 0.55, [0.86, 0.86, 0.9]); ball(MAT.paintMetal, F.pts[n], F.w * 0.54, [0.86, 0.86, 0.9]); }
      for (let k = 0; k < 4; k++) put('box', MAT.rubber, -0.018 + k * 0.012, 0.041, -0.05, 0.005, 0.003, 0.02, [0.16, 0.16, 0.17]);
    } else if (id === 'CONDUIT') {
      // the CONDUIT: mustard-olive with dark rubber fingertip caps, a tube along the back of every finger and
      // the thumb (held down by little steel clamps), a screen on the back of the hand and a big round black
      // port at the wrist. Empty, the tubes are grey and the screen shows a plain face; holding an element they
      // glow its colour and the screen shows its sign: electric green, fire orange, ice blue.
      const el = Gear.charge > 0 ? Gear.element : null, ec = CONDUIT_COL[el || 'NONE'];
      const pulse = el ? Math.min(1, Gear.charge / 5) * (0.8 + 0.2 * Math.sin(Game.time * 9)) : 0;
      const tcol = el ? ec : [0.42, 0.42, 0.44], tem = el ? [ec[0] * 1.4 * pulse, ec[1] * 1.4 * pulse, ec[2] * 1.4 * pulse] : [0, 0, 0];
      caps();
      for (const F of digits) {
        const top = F.th / 2 + 0.003, n = F.pts.length - 1, side = F === FJ.thumb ? 0 : 0.006;
        const p0 = F === FJ.thumb ? along(F, 0, 0.1, top) : [F.pts[0][0] + side, F.pts[0][1] + top - 0.002, F.pts[0][2] - (F === FJ.fingers[0] ? 0.034 : 0.003)];
        const p1 = along(F, n - 1, 0.32, top);
        p1[0] += side;
        rod('cylLow', el ? MAT.screen : MAT.plastic, p0, p1, 0.0045, el ? tcol : [0.5, 0.5, 0.52], tem);
        // a steel clamp over the tube at the first joint
        const c = along(F, 0, 0.98, top + 0.001); c[0] += side;
        put('box', MAT.steel, c[0], c[1], c[2], 0.012, 0.0065, 0.008, [0.32, 0.32, 0.34]);
      }
      // the screen: a steel bezel with the sign on a canvas behind glass
      put('box', MAT.steel, -0.014, 0.041, -0.03, 0.058, 0.008, 0.05, [0.34, 0.36, 0.38]);
      put('box', MAT.plastic, -0.014, 0.0452, -0.03, 0.052, 0.0012, 0.044, [0.06, 0.06, 0.07]);
      if (Gear.conduitAsset) {
        Gear.drawConduitScreen(el);
        V3.set(_g.e, -0.014, 0.0462, -0.03); M4.transformPoint(W0, model, _g.e);
        V3.scale(WD, u, -1);
        basisMatrix(_g.m, W0, r, f, WD, 0.05 * rs, 0.042 * rs, 1);
        const q = AssetQueue.push(Gear.conduitAsset, _g.m, false);
        if (q) { q.tint[3] = lift; }
      }
      // the big round black dial over the heel dome (the port), low on the little-finger side
      put('cyl', MAT.rubber, -0.025, 0.036, -0.1, 0.032, 0.018, 0.032, [0.13, 0.13, 0.14]);
      put('torus', MAT.rubber, -0.025, 0.054, -0.1, 0.024, 0.006, 0.024, [0.26, 0.26, 0.27]);
      put('cyl', MAT.rubber, -0.025, 0.0535, -0.1, 0.017, 0.002, 0.017, [0.08, 0.08, 0.09]);
      // a dark band down the thumb-side edge of the palm, three notched tabs set into the back beside it
      // (it stops above the rounded-off heel)
      put('box', MAT.rubber, 0.072, 0.012, -0.072, 0.005, 0.03, 0.062, [0.2, 0.21, 0.22]);
      for (const z of [-0.05, -0.074, -0.098]) put('box', MAT.rubber, 0.062, 0.0385, z, 0.016, 0.004, 0.0055, [0.2, 0.21, 0.22]);
    } else if (id === 'SPRING') {
      // the SPRING: bright violet, its workings out in the open. A dark gunmetal plate covers the back of the
      // hand, bolted at the corners, with glowing pink circuit traces and solder pads; a black coil spring runs
      // along the top of every finger and the thumb, from a pink ring round the knuckle to a pink ring round the
      // fingertip; a dark bolted cuff with a violet port at the wrist
      const PK = [1.0, 0.45, 1.0], PKE = [1.1, 0.3, 1.0], GM = [0.27, 0.27, 0.3], CO = [0.06, 0.06, 0.07];
      put('box', MAT.steel, 0.0, 0.04, 0.0, 0.092, 0.008, 0.086, GM);
      put('box', MAT.steel, 0.0, 0.04, 0.047, 0.078, 0.008, 0.012, GM);
      put('box', MAT.steel, 0.0, 0.039, -0.052, 0.074, 0.008, 0.026, GM);
      for (const [x, z] of [[-0.04, 0.037], [0.04, 0.037], [-0.04, -0.037], [0.04, -0.037], [-0.03, -0.058], [0.03, -0.058]]) { put('cyl', MAT.steel, x, 0.0442, z, 0.0058, 0.0022, 0.0058, [0.1, 0.1, 0.11]); put('cyl', MAT.steel, x, 0.0462, z, 0.0026, 0.0008, 0.0026, [0.4, 0.4, 0.42]); }
      for (const [x0, z0, x1, z1] of [[-0.024, 0.02, -0.024, -0.004], [-0.024, -0.004, -0.008, -0.016], [0.0, 0.026, 0.0, 0.004], [0.0, 0.004, 0.014, -0.008], [0.022, 0.022, 0.022, 0.006], [0.022, 0.006, 0.03, -0.004], [-0.012, 0.012, 0.012, 0.012], [-0.03, -0.03, 0.03, -0.03]]) {
        const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, dx = Math.abs(x1 - x0), dz = Math.abs(z1 - z0);
        put('box', MAT.paint, cx, 0.0444, cz, Math.max(dx, 0.0024), 0.0008, Math.max(dz, 0.0024), PK, PKE);
      }
      for (const [x, z] of [[-0.024, 0.02], [-0.008, -0.016], [0, 0.026], [0.014, -0.008], [0.022, 0.022], [0.03, -0.004], [-0.012, 0.012], [0.012, 0.012], [-0.03, -0.03], [0.03, -0.03]]) put('cyl', MAT.paint, x, 0.0446, z, 0.0036, 0.0008, 0.0036, PK, PKE);
      for (const F of digits) {
        const top = F.th / 2 + 0.0042, n = F.pts.length - 1;
        // the pink rings: round the knuckle and round the fingertip
        ring(MAT.paint, along(F, 0, 0.06, 0), F.dirs[0], F.w * 0.4, 0.5, PK, PKE);
        ring(MAT.paint, along(F, n - 1, 0.74, 0), F.dirs[n - 1], F.w * 0.38, 0.55, PK, PKE);
        // the coil: a black core with tight turns along it, segment by segment
        rod('cylLow', MAT.rubber, along(F, 0, 0.1, top), along(F, n - 1, 0.66, top), 0.0021, CO);
        for (let j = 0; j < n; j++) { const steps = j === 0 ? 4 : 3, t0 = j === 0 ? 0.12 : 0, t1 = j === n - 1 ? 0.62 : 1; for (let k = 0; k < steps; k++) ring(MAT.rubber, along(F, j, t0 + (t1 - t0) * (k + 0.5) / steps, top), F.dirs[j], 0.0056, 1.1, CO); }
      }
      put('cyl', MAT.steel, 0, 0.036, -0.077, 0.036, 0.012, 0.036, GM);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; put('cyl', MAT.steel, Math.cos(a) * 0.03, 0.048, -0.077 + Math.sin(a) * 0.03, 0.0035, 0.0015, 0.0035, [0.42, 0.42, 0.44]); }
      put('cyl', MAT.paintMetal, 0, 0.048, -0.077, 0.022, 0.004, 0.022, [0.38, 0.1, 0.78]);
      put('torus', MAT.paint, 0, 0.052, -0.077, 0.014, 0.006, 0.014, PK, PKE);
    }
  },
  // a right-arm hand lying loose in the world (a pickup, a hand in a cage): the very model you wear - the same
  // glove sculpt, steel linkage and per-hand fittings - with r / u / f as in drawHand (u out of the back of the
  // hand, f along the fingers)
  drawLooseHand(type, pos, u, f, s, shadow) {
    const HT = HAND_TYPES[type]; if (!HT) return;
    // the player's own glove for this hand, if there is one (a CONDUIT pickup holds no element yet)
    const own = Models.glove(HT.id, 0.1);
    if (own) {
      const r = V3.cross(_g.lr || (_g.lr = V3.create()), u, f); V3.normalize(r, r);
      basisMatrix(_g.m, pos, r, u, f, s, s, s); AssetQueue.push(own, _g.m, shadow); return;
    }
    const R = RenderQueue, gun = HT.id === 'FLARE' && Sculpt.ready('flare_gun'), gm = gun ? 'flare_gun' : 'glove_L_open';
    if (!Sculpt.ready(gm)) return;
    const r = V3.cross(_g.lr || (_g.lr = V3.create()), u, f); V3.normalize(r, r);
    const it = R.push(gm, HT.mat, shadow);
    if (!it) return;
    basisMatrix(it.model, pos, r, u, f, s, s, s); it.tint[0] = HT.tint[0]; it.tint[1] = HT.tint[1]; it.tint[2] = HT.tint[2]; it.tint[3] = 0;
    if (!gun && Sculpt.ready(gm + '_st')) { const st = R.push(gm + '_st', MAT.steel, shadow); if (st) { st.model.set(it.model); st.tint[0] = st.tint[1] = st.tint[2] = 1.3; st.tint[3] = 0; } }
    if (gun) { if (Sculpt.ready('flare_pad')) { const pq = R.push('flare_pad', MAT.rubber, shadow); if (pq) { pq.model.set(it.model); pq.tint[0] = 10; pq.tint[1] = 9.4; pq.tint[2] = 8.9; } } return; }
    const keep = _g.vs; _g.vs = VM_ONE;
    this.handFittings(HT.id, it.model, r, u, f, s, 0, 0);
    _g.vs = keep;
  },
  drawHand(pos, f, upRef, side, curl, scale, shadow, h, viewModel, vs) {
    const R = RenderQueue, HT = HAND_TYPES[Gear.cur], mat = side === 0 ? MAT.paintMetal : HT.mat;
    const V = vs || VM_ONE; _g.vs = V;   // per-axis scale (the first-person hands are a little wider)
    // withered, grimy gloves: darker than new
    const tr = side === 0 ? 0.14 : HT.tint[0], tg = side === 0 ? 0.24 : HT.tint[1], tb = side === 0 ? 0.72 : HT.tint[2];   // the left hand: always a worn, plain blue
    // right-handed basis (r = up x f) so back-face culling keeps the outside of the glove
    V3.cross(_g.r, upRef, f); V3.normalize(_g.r, _g.r);
    V3.cross(_g.u, f, _g.r); V3.normalize(_g.u, _g.u);
    const r = _g.r, u = _g.u, s = scale;
    // solid painted colours: the hands keep their own colour even carrying power (the cord turns blue instead);
    // only an ELECTRIC CONDUIT glows - green, through its grey plate
    const zap = side === 1 && HT.id === 'CONDUIT' && Gear.charge > 0 && Gear.element === 'SHOCK', glow = 0;
    const lift = 0;
    // custom gauntlet models: one per side, or a single model shared by both
    // (the player's own gloves come first on the right arm: Models.glove poses the fingers to this grip)
    const custom = (side === 1 ? Models.glove(HT.id, curl) : Models.glove('BLUE', curl)) || Assets.slot(side === 0 ? 'handLeft' : 'handRight') || Assets.slot(side === 0 ? 'handRight' : 'handLeft');
    if (custom) {
      // the old GrabPack's own blue and red hands ride turned on their sides in your view - thumbs up, palms in
      // (a roll about the fingers: the thumb, +x on the right glove and -x on the left, comes round to up). Out
      // on a plate or a wall they lie flat as usual
      const roll = viewModel && custom.def && (custom.def.hand === 'BLUE' || custom.def.hand === 'ROSE') ? (custom.def.left ? -1 : 1) * GLOVE_ROLL[custom.def.left ? 0 : 1] : 0;
      if (roll) {
        const c = Math.cos(roll), sn = Math.sin(roll);
        V3.set(_g.c, r[0] * c + u[0] * sn, r[1] * c + u[1] * sn, r[2] * c + u[2] * sn);
        V3.set(_g.d, u[0] * c - r[0] * sn, u[1] * c - r[1] * sn, u[2] * c - r[2] * sn);
        basisMatrix(_g.m, pos, _g.c, _g.d, f, s * V[0], s * V[1], s * V[2]);
      } else basisMatrix(_g.m, pos, r, u, f, s * V[0], s * V[1], s * V[2]);
      const it = AssetQueue.push(custom, _g.m, shadow);
      if (it) { it.tint[3] = lift; if (glow) { it.emis[0] = 0.15 * glow; it.emis[1] = 0.6 * glow; it.emis[2] = 0.9 * glow; } if (zap) { const fl = 0.7 + 0.3 * Math.sin(this.time * 17) * Math.sin(this.time * 5.3); it.emis[0] = 0.03 * fl; it.emis[1] = 0.32 * fl; it.emis[2] = 0.06 * fl; } }
      // the left: the GEAR hand's open back and brass gears, and the 4.0's three tubes (green only while they hold the formula)
      if (side === 0) LeftHand.fittings(_g.m, it, shadow);
      return;
    }
    // sculpted glove meshes (open / gripping), coloured per hand by the draw material
    // (with r = up x f the sculpt's x axis is mirrored, so each hand uses the opposite-handed sculpt)
    // the FLARE hand is a flare gun: barrel over the knuckles, two fingers curled as the trigger
    const gun = side === 1 && HT.id === 'FLARE' && Sculpt.ready('flare_gun');
    const gm = gun ? 'flare_gun' : (side === 0 ? 'glove_R_' : 'glove_L_') + (curl > 0.5 ? 'grip' : 'open');
    if (Sculpt.ready(gm)) {
      const it = R.push(gm, mat, shadow);
      if (it) {
        basisMatrix(it.model, pos, r, u, f, s * V[0], s * V[1], s * V[2]); it.tint[0] = tr; it.tint[1] = tg; it.tint[2] = tb; it.tint[3] = lift;
        // the steel knuckle linkage and rubber fingertip caps, drawn untinted so the steel stays steel
        if (!gun && Sculpt.ready(gm + '_st')) { const st = R.push(gm + '_st', MAT.steel, shadow); if (st) { st.model.set(it.model); st.tint[0] = st.tint[1] = st.tint[2] = 1.3; st.tint[3] = lift * 0.6; } }
        // the blue hand's three knuckle tubes (green only while they hold the formula in the final fight)
        if (side === 0 && !gun) LeftHand.fittingsSculpt(it.model, shadow);
        it.emis[0] = 0.12 * glow; it.emis[1] = 0.5 * glow; it.emis[2] = 0.8 * glow;
        // the FLARE's ammo readout: a green digit block and a round indicator glowing on the side display
        if (gun) {
          // its grip pad: dark grey rubber over the lower palm
          if (Sculpt.ready('flare_pad')) { const pq = R.push('flare_pad', MAT.rubber, shadow); if (pq) { pq.model.set(it.model); pq.tint[0] = 10; pq.tint[1] = 9.4; pq.tint[2] = 8.9; pq.tint[3] = lift; } }
          // the counter's screen (FLARE_COUNTER: lying on the slope behind the thumb, facing you): its local frame
          // carried into the world - T across, U up the screen, N out of it
          const FC = flareCounterFrame(), dn = 2 * FLARE_COUNTER.th - 0.0004;
          const wv = (out, l) => { V3.set(out, 0, 0, 0); V3.addScaled(out, out, r, l[0]); V3.addScaled(out, out, u, l[1]); return V3.addScaled(out, out, f, l[2]); };
          wv(_g.fT, FC.T); wv(_g.fN, FC.N); wv(_g.fU, FC.U);
          // the counter's screen: the live canvas (a green seven-segment shot count over a round eight-slice
          // gauge) laid in the sunk window, its left edge at +T as you look at it
          if (Gear.flareScreen) {
            const D = Gear.flareDisplay(); Gear.drawFlareScreen(D.n, D.lit, D.ready, D.blink);
            V3.set(_g.fe, FC.c[0] + FC.N[0] * (dn - 0.0003), FC.c[1] + FC.N[1] * (dn - 0.0003), FC.c[2] + FC.N[2] * (dn - 0.0003));
            M4.transformPoint(_g.p2, it.model, _g.fe);
            V3.scale(_g.v, _g.fN, -1);
            basisMatrix(_g.m, _g.p2, _g.fT, _g.fU, _g.v, 2 * (FLARE_COUNTER.w - 0.0042) * s * V[0], 2 * (FLARE_COUNTER.h - 0.0045) * s * V[1], 1);
            const q = AssetQueue.push(Gear.flareScreen, _g.m, false); if (q) q.tint[3] = lift;
          }
          // the maker's mark stamped along the side of the lower barrel
          if (Gear.flareMark) {
            V3.set(_g.fe, 0.0276, -0.004, 0.1); M4.transformPoint(_g.p2, it.model, _g.fe);
            V3.scale(_g.fT, r, -1);
            basisMatrix(_g.m, _g.p2, f, u, _g.fT, 0.1 * s * V[2], 0.024 * s * V[1], 1);
            const q = AssetQueue.push(Gear.flareMark, _g.m, false); if (q) q.tint[3] = lift;
          }
        }
        // the hand-specific fittings on the back of the right glove
        if (side === 1 && !gun) this.handFittings(HT.id, it.model, r, u, f, s, lift, curl);
      }
      return;
    }
    const mirror = side === 0 ? 1 : -1;   // thumb on the inside of each hand
    // wrist cuff with clamp rings
    V3.addScaled(_g.p0, pos, f, -0.115 * s); V3.addScaled(_g.p1, pos, f, -0.03 * s);
    const cuff = R.seg('cyl', mat, _g.p0, _g.p1, 0.04 * s, shadow);
    if (cuff) { cuff.tint[0] = cuff.tint[1] = cuff.tint[2] = 0.55; cuff.tint[3] = lift * 0.5; }
    for (let k = 0; k < 2; k++) {
      V3.addScaled(_g.p2, pos, f, (-0.1 + k * 0.045) * s);
      const ring = R.push('torus', MAT.copper, shadow);
      if (ring) { ringMatrix(ring.model, _g.p2, f, 0.041 * s); ring.model[4] *= 0.5; ring.model[5] *= 0.5; ring.model[6] *= 0.5; ring.tint[3] = lift; }
    }
    // padded palm (rounded) and a riveted knuckle plate on the back
    V3.addScaled(_g.p0, pos, f, 0.012 * s);
    let it = R.push('sphere', mat, shadow);
    if (it) { basisMatrix(it.model, _g.p0, r, u, f, 0.066 * s, 0.033 * s, 0.07 * s); it.tint[3] = lift; it.emis[0] = 0.12 * glow; it.emis[1] = 0.5 * glow; it.emis[2] = 0.8 * glow; }
    V3.addScaled(_g.p0, pos, u, 0.022 * s); V3.addScaled(_g.p0, _g.p0, f, 0.046 * s);
    it = R.push('box', MAT.copper, shadow);
    if (it) { basisMatrix(it.model, _g.p0, r, u, f, 0.07 * s, 0.009 * s, 0.018 * s); it.tint[3] = lift * 0.5; }
    // four jointed fingers, three phalanges each, fanned when open and curled when gripping
    for (let i = 0; i < 4; i++) {
      const L = HAND_FINGERS[i];
      const splay = (i - 1.5) * 0.15 * (1 - curl) * mirror;
      V3.scale(_g.d, f, Math.cos(splay)); V3.addScaled(_g.d, _g.d, r, Math.sin(splay));
      V3.addScaled(_g.p0, pos, f, 0.064 * s); V3.addScaled(_g.p0, _g.p0, r, (i - 1.5) * 0.03 * s * mirror);
      let ang = 0;
      for (let j = 0; j < 3; j++) {
        ang += curl * (j === 0 ? 0.95 : 1.15);
        V3.scale(_g.c, _g.d, Math.cos(ang)); V3.addScaled(_g.c, _g.c, u, -Math.sin(ang));
        V3.addScaled(_g.p1, _g.p0, _g.c, L[j] * s);
        const seg = R.seg('cyl', mat, _g.p0, _g.p1, (0.0165 - j * 0.0012) * s, shadow);
        if (seg) seg.tint[3] = lift;
        const kn = R.push('sphere', mat, shadow);
        if (kn) { const kr = (0.0165 - j * 0.0012) * s; M4.compose(kn.model, _g.p0[0], _g.p0[1], _g.p0[2], 0, 0, 0, kr, kr, kr); kn.tint[3] = lift; }
        V3.copy(_g.p0, _g.p1);
      }
      const tip = R.push('sphere', mat, shadow);
      if (tip) { const tr = 0.0141 * s; M4.compose(tip.model, _g.p0[0], _g.p0[1], _g.p0[2], 0, 0, 0, tr, tr, tr); tip.tint[3] = lift; }
    }
    // opposable thumb: two phalanges swinging from the side toward the palm as the grip closes
    V3.addScaled(_g.p0, pos, r, -mirror * 0.05 * s); V3.addScaled(_g.p0, _g.p0, u, -0.008 * s);
    V3.scale(_g.d, f, 0.62); V3.addScaled(_g.d, _g.d, r, -mirror * 0.72 * (1 - curl * 0.7)); V3.addScaled(_g.d, _g.d, u, -0.3 * curl); V3.normalize(_g.d, _g.d);
    for (let j = 0; j < 2; j++) {
      V3.addScaled(_g.p1, _g.p0, _g.d, (j === 0 ? 0.036 : 0.03) * s);
      const seg = R.seg('cyl', mat, _g.p0, _g.p1, 0.0175 * s, shadow);
      if (seg) seg.tint[3] = lift;
      V3.copy(_g.p0, _g.p1);
      V3.scale(_g.d, _g.d, 0.8); V3.addScaled(_g.d, _g.d, f, 0.25 + curl * 0.2); V3.addScaled(_g.d, _g.d, r, mirror * 0.25 * curl); V3.normalize(_g.d, _g.d);
    }
    const tip = R.push('sphere', mat, shadow);
    if (tip) { const tr = 0.016 * s; M4.compose(tip.model, _g.p0[0], _g.p0[1], _g.p0[2], 0, 0, 0, tr, tr, tr); tip.tint[3] = lift; }
  },

  render() {
    if (!Renderer.ok || state === STATE.BOOT_LOADING) return;
    // the chapter select: each card shows one of our characters, rendered live (one card per frame)
    const cards = (state === STATE.MAIN_MENU || (state === STATE.SETTINGS_PANEL && this.settingsReturn === STATE.MAIN_MENU)) && UI.menuPage === 'chapters' && ChapterCards.prepare();
    this.submitScene();
    if (cards) ChapterCards.light(this.scene);
    Renderer.render(this.scene, this.time + this.menuTime);
    if (cards) ChapterCards.capture();
  }
};
// the GrabPack hands in first person: a little wider and longer than in the world (x across, y back, z to fingers).
// Back on the first layout's proportions (1.28 / 1.15 / 1.2), then a tenth smaller at the player's call
const VM_SCALE = [1.15, 1.035, 1.08], VM_ONE = [1, 1, 1];
// Starby on the left launcher pipe, as on the first layout: how far back along the pipe from its port toward you,
// across (toward the middle of the view) and up; how far his eyes and smile sit off the middle of his screen
// (0: centred); his size
// low on the outer side of the wrist, clear of the palm (the first layout's spot); face: how his face is aimed
// (weights of up, toward your eye, right); roll: his top leaning left (radians; negative leans him right)
// (back on his old mount on the arm by the wrist, his face tipped up the old way, but bigger and rolled well over
// onto his side, top point to the left - the player's call against their reference)
// the launcher arms' size: [length, thickness] (a little bigger than the first build of this design, then a
// little thinner again at the player's call)
const ARM_SIZE = [1.15, 1.0, 0.014];   // (and [2]: how far right of the wrist each arm joins)
// each arm's own nudge where it joins its glove, [right, up] (left arm, right arm)
const ARM_OFF = [[0, 0], [0.014, 0.012]];   // (the right arm up a touch and further right: the player's pick)
const STARBY_AT = { back: 0.07, across: 0.03, up: 0.025, faceX: 0, size: 0.8, face: [0.5, 0.85, 0.25], roll: 0.7 };
// the GrabPack launchers and the docked hands, as on the first layout: each launcher's muzzle across, up and forward
// of your eye (x, y, z); the hand's fingers up, tipped forward this much (fwd) and leaning in toward the middle of
// the view this much (lean), the backs of the gloves toward you
// the drawn launcher arm's line from the heel of the glove back toward you: how much it climbs (up) and how far
// it swings out to the side over its run, against 1 forward - set so you see the side of the nozzle and cage
const ARM_PD = [0.24, 0.4];
// (pushed further out than before so the arms show coming in from the bottom corners, the fingertips just under
// the middle of the view, the hands standing straight up - matched against the player's side-by-side reference)
const VM_HAND = [
  { x: -0.3, y: -0.235, z: 0.6, fwd: 0.0, lean: 0.0 },   // the left (blue) hand
  { x: 0.3, y: -0.235, z: 0.6, fwd: 0.0, lean: 0.0 }     // the right (red) hand
];
// the GrabPack arms run from the bottom corners of the view up and in to the hands at about 30 degrees on screen,
// like the player's reference 304 (f, u, out: that direction; line: how far it is turned onto the glove's own
// line - 0, the hand stands up off the end of the arm). sink 0 and hs: the arm's end collar sits right on the
// glove's wrist, 2 cm up the hand, so the cuff is straight under the palm (pushed 6 cm on along the arm, as it
// was, it slid out sideways and crossed in front of the glove). back: the cuff slid that far over toward you,
// onto the back of the hand (the side of the glove you see), so the arm meets the back of the wrist. sc: the
// model's own size (the player asked for it back at this, not thicker). x: both arms scooted that far to the right
// of the view (the player's call, three times - 2 cm, 3 cm, then 2 cm more; the hands stay put, and at 9 cm the right
// glove hung off its cuff). hx, hy: then the gloves scooted 2.5 cm right and 1 cm up on
// their own (the arms stay put), so each wrist lands on the end of its arm's cuff (the player's call, checked in a
// render). boot: the rubber gaiter (off)
// (then, with the hands further out: the arms come in flatter from the sides, and each cuff is pushed up onto
// the heel of its glove, square under the wrist, so arm and hand read as one piece)
const GP_ARM = { sc: 1.85, sink: 0.02, hs: 0.03, back: 0.018, x: 0.0, lift: 0.03, hx: 0.025, hy: 0.0, f: 0.8, u: 0.3, out: 1.4, line: 0.0, boot: 0 }, GP_ARM_R = 0.041;
// how far the blue and red hands are turned on their sides in your view (radians; 1.57 is fully on edge).
// Replaces the single GLOVE_SIDEWAYS value with one per hand:
// 0.30 radians for the left hand (unchanged)
// 0.15 radians for the right hand (flattens the palm toward the camera)
const GLOVE_ROLL = [0.30, 0.15];
const FLARE_VM = 1.2;   // the FLARE gun is drawn this much bigger than the gloves in your hand
const _armT = [V3.create(), V3.create()];
const _arm = { a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(), u: V3.create(), n: V3.create(), s: V3.create(), f: V3.create() };
const _g = { aw: V3.create(), ad: V3.create(),
  port: V3.create(), wrist: V3.create(), pd: V3.create(), v: V3.create(), a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(), r: V3.create(), u: V3.create(),
  fe: V3.create(), fu: V3.create(), fT: V3.create(), fN: V3.create(), fU: V3.create(),
  m: M4.create(), hp: V3.create(), hf: V3.create(), hu: V3.create(), up: V3.create(0, 1, 0), p0: V3.create(), p1: V3.create(), p2: V3.create(), p3: V3.create(),
  idle: hexToLinear(PALETTE.relayIdle), linked: hexToLinear(PALETTE.relayLinked), red: hexToLinear(PALETTE.receptacleIdle), scanBlue: hexToLinear(PALETTE.scannerBlue),
  relayOn: hexToLinear(PALETTE.sourceGlow)
};
// hand scanners: how long the sweep reads a hand before it accepts / refuses, and how long the red X stays up
const SCAN_OK_TIME = 0.8, SCAN_DENY_TIME = 0.45, SCAN_DENY_HOLD = 1.5;
// Finger phalanx lengths (index, middle, ring, little), metres at scale 1.
// (the base glove's, off the player's red and blue hand sheets: short and chunky - see GLOVE in 19_sculpt.js)
const HAND_FINGERS = [[0.03, 0.028, 0.033], [0.036, 0.0313, 0.036], [0.03, 0.0257, 0.03], [0.0235, 0.021, 0.0257]];
// where the fingers and thumb of the OPEN right glove (the 'glove_L_open' sculpt, mirror -1) run, in glove
// space, worked out exactly as sculptGlove lays them: knuckle, two joints, tip (the thumb: base, joint, tip)
let _fingerJoints = null;
function fingerJoints() {
  if (_fingerJoints) return _fingerJoints;
  const m = -1, grip = 0.04, fingers = [], Gv = GLOVE;
  for (let i = 0; i < 4; i++) {
    const L = HAND_FINGERS[i]; let x = Gv.fx[i] * m, y = Gv.fy, z = Gv.zk, ang = 0;
    const yaw = (i - 1.5) * Gv.splay * (1 - grip) * m, pts = [[x, y, z]], dirs = [];
    for (let j = 0; j < 3; j++) {
      ang += grip * (j === 0 ? 1.1 : 1.25);
      const len = L[j], dx = Math.sin(yaw) * Math.cos(ang), dy = -Math.sin(ang), dz = Math.cos(yaw) * Math.cos(ang);
      x += dx * len; y += dy * len; z += dz * len; pts.push([x, y, z]); dirs.push([dx, dy, dz]);
    }
    fingers.push({ pts, dirs, w: Gv.fw[i], th: Gv.fth[i] });
  }
  const tdx = (Gv.tD[0] + grip * 0.85) * m, tdz = Gv.tD[2] - grip * 0.12, tdy = Gv.tD[1] - grip * 0.5, tl = Math.hypot(tdx, tdy, tdz);
  const d = [tdx / tl, tdy / tl, tdz / tl], a = [Gv.tA[0] * m, Gv.tA[1], Gv.tA[2]];
  const j1 = [a[0] + d[0] * Gv.tL[0], a[1] + d[1] * Gv.tL[0], a[2] + d[2] * Gv.tL[0]], tip = [j1[0] + d[0] * Gv.tL[1], j1[1] + d[1] * Gv.tL[1], j1[2] + d[2] * Gv.tL[1]];
  const thumb = { pts: [a, j1, tip], dirs: [d, d], w: Gv.tw, th: Gv.tth };
  _fingerJoints = { fingers, thumb };
  return _fingerJoints;
}
// the CONDUIT's element colours (tubes, screen): none = grey, electric = green, fire = orange, ice = blue
const CONDUIT_COL = { NONE: [0.62, 0.64, 0.62], SHOCK: [0.35, 1.0, 0.35], FIRE: [1.0, 0.42, 0.12], ICE: [0.35, 0.88, 1.0] };
// Torus (ring around local Y) oriented so its axis follows direction d, radius rad.
function ringMatrix(o, p, d, rad) {
  let hx = 0, hy = 1, hz = 0;
  if (Math.abs(d[1]) > 0.9) { hx = 1; hy = 0; }
  let xx = hy * d[2] - hz * d[1], xy = hz * d[0] - hx * d[2], xz = hx * d[1] - hy * d[0];
  const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
  const zx = xy * d[2] - xz * d[1], zy = xz * d[0] - xx * d[2], zz = xx * d[1] - xy * d[0];
  o[0] = xx * rad; o[1] = xy * rad; o[2] = xz * rad; o[3] = 0;
  o[4] = d[0] * rad; o[5] = d[1] * rad; o[6] = d[2] * rad; o[7] = 0;
  o[8] = zx * rad; o[9] = zy * rad; o[10] = zz * rad; o[11] = 0;
  o[12] = p[0]; o[13] = p[1]; o[14] = p[2]; o[15] = 1;
  return o;
}
// Model matrix from an orthonormal basis (columns r, u, f) scaled per axis.
function basisMatrix(o, p, r, u, f, sx, sy, sz) {
  o[0] = r[0] * sx; o[1] = r[1] * sx; o[2] = r[2] * sx; o[3] = 0;
  o[4] = u[0] * sy; o[5] = u[1] * sy; o[6] = u[2] * sy; o[7] = 0;
  o[8] = f[0] * sz; o[9] = f[1] * sz; o[10] = f[2] * sz; o[11] = 0;
  o[12] = p[0]; o[13] = p[1]; o[14] = p[2]; o[15] = 1;
  return o;
}

// ---------- staged boot loader: synthesizes assets across frames so the bar advances ----------
const Loader = {
  phase: 0, layer: 0, done: false,
  step() {
    try {
      // loaded: wait for the opening credits to finish (or be skipped), then the main menu
      if (this.phase === 4) { if (Splash.over()) setState(STATE.MAIN_MENU); return; }
      if (this.phase === 0) { UI.setLoading(0.03, 'Building factory geometry...'); Level.build(); this.phase = 1; return; }
      if (this.phase === 1) {
        if (!Renderer.albedoData) Renderer.allocMaterialData();
        TexSynth.buildLayer(this.layer, Renderer.albedoData, Renderer.normalData);
        this.layer++;
        UI.setLoading(0.05 + 0.85 * this.layer / MATERIALS.length, 'Synthesizing material ' + this.layer + '/' + MATERIALS.length + ': ' + MATERIALS[this.layer - 1].name);
        if (this.layer >= MATERIALS.length) this.phase = 5;
        return;
      }
      if (this.phase === 5) {
        if (Sculpt.step()) this.phase = 2;
        UI.setLoading(0.9 + 0.05 * Sculpt.built / SCULPT_ORDER.length, 'Sculpting characters ' + Sculpt.built + '/' + SCULPT_ORDER.length + '...');
        return;
      }
      if (this.phase === 2) {
        UI.setLoading(0.95, 'Uploading to GPU...');
        Renderer.uploadMaterialArrays();
        Level.uploadBatches();
        Assets.uploadPending();
        Monster.init();
        Cast.init();
        Gear.init();
        if (Audio.ctx && !Audio.emittersBuilt) Audio.buildEmitters();
        this.phase = 3;
        return;
      }
      if (this.phase === 3) {
        UI.setLoading(1, 'Ready.');
        Admin.init();
        this.done = true;
        this.phase = 4;
        Splash.ready();
        if (Splash.over()) setState(STATE.MAIN_MENU);
        window.__TEST__.ready = true;
        Assets.loadStartup();
        Models.boot();
        if (/[?&]test=1/.test(location.search)) runAll();
      }
    } catch (err) { fatal(err); }
  }
};
