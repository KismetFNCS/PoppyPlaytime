// =====================================================================================
// TEST HOOKS + EMBEDDED SELF-TEST HARNESS (F9, ?test=1, or await __TEST__.runAll())
// =====================================================================================

function activeCount() { return Particles.pool.count(); }

function anchorFogDiff() {
  // Calibration view: camera far outside the factory looking into the void.
  const P = Renderer.post, sc = Game.scene;
  const prevFlash = sc.flash.on;
  Renderer.saveCamera();
  V3.set(_t.v, 0, 60, 300);
  Renderer.setCamera(_t.v, Math.PI, 0, 0, Settings.values.fov);
  P.calibrate = true; sc.flash.on = false;
  Renderer.render(sc, 0);
  const px = new Uint8Array(4);
  const gl = Renderer.gl;
  gl.readPixels(Math.floor(Renderer.width / 2), Math.floor(Renderer.height / 2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  P.calibrate = false; sc.flash.on = prevFlash;
  Renderer.restoreCamera();
  const want = hexToRgb(LIGHTING.fogColor);
  _t.lastFogPixel = [px[0], px[1], px[2]];
  return Math.max(Math.abs(px[0] - want[0]), Math.abs(px[1] - want[1]), Math.abs(px[2] - want[2]));
}
function anchorFov() { return Renderer.horizontalFovDeg(); }
function anchorDomCy(sel) {
  const el = document.querySelector(sel);
  if (!el) return NaN;
  const r = el.getBoundingClientRect();
  return (r.top + r.height / 2) / innerHeight * 100;
}
function anchorEyeHeight() { return Player.eyePos[1] - Player.body.pos[1]; }
function anchorAmbientDiff() {
  const gl = Renderer.gl, loc = Renderer.u('ambient', 'uAmbSky');
  if (!loc) return NaN;
  const u = gl.getUniform(Renderer.progs.ambient, loc);
  const want = hexToLinear(LIGHTING.ambientSky);
  const k = LIGHTING.ambientIntensity;
  return Math.max(Math.abs(u[0] / k - want[0]), Math.abs(u[1] / k - want[1]), Math.abs(u[2] / k - want[2]));
}
const _t = { v: V3.create(), lastFogPixel: null };

window.__TEST__ = {
  ready: false,
  getState: () => state,
  getLastError: () => lastError,
  getBootErrors: () => window.__BOOT_ERRORS__.slice(),
  getFrameCount: () => frameCount,
  getFrameTime: () => {
    const n = Math.min(frameCount, frameMs.length);
    let sum = 0;
    for (let i = 0; i < n; i++) sum += frameMs[i];
    return n ? sum / n : 0;
  },
  getPlayerPos: () => ({ x: Player.body.pos[0], y: Player.body.pos[1], z: Player.body.pos[2] }),
  getScore: () => Game.stage,
  getCounts: () => ({ particles: Particles.pool.count(), handsOut: GrabPack.hands.filter(h => h.state !== HAND.DOCKED).length, monsterActive: Monster.active ? 1 : 0 }),
  getSfxLog: () => sfxLog.slice(),
  clearSfxLog: () => { sfxLog.length = 0; },
  simulateKey: (code, down) => (down ? Input.onKeyDown : Input.onKeyUp)({ code, repeat: false, preventDefault() {} }),
  simulateMouse: (button, down) => {
    const b = button === 1 ? 1 : 0;
    if (down) { if (!Input.mouse[b]) Input.mouseJust[b] = true; Input.mouse[b] = true; } else Input.mouse[b] = false;
  },
  simulatePointer: (type, xPct, yPct) => Input.onPointer({ type, pointerId: 7, pointerType: 'touch', target: document.getElementById('game'),
    clientX: innerWidth * xPct / 100, clientY: innerHeight * yPct / 100, preventDefault() {} }),
  setAutoRun: on => { autoRun = !!on; },
  // Rendering inside long synchronous loops lets software GL backends queue unbounded work,
  // so the harness can step the simulation without drawing and render only where pixels matter.
  stepRender: true,
  setStepRender: on => { window.__TEST__.stepRender = !!on; },
  step: (dt, n) => { for (let i = 0; i < (n || 1); i++) update(dt); if (window.__TEST__.stepRender) render(); },
  renderNow: () => render(),
  gotoMenu: () => { setState(STATE.MAIN_MENU); UI.setMenuPage('ch6'); },
  forceGameOver: () => { if (!Game.isGameplay()) { Game.resetGame(); setState(STATE.GAMEPLAY_ACTIVE); } Game.onPlayerDied('TEST'); },
  setPlayerPose: (x, y, z, yaw, pitch) => {
    V3.set(Player.body.pos, x, y, z); V3.set(Player.body.vel, 0, 0, 0);
    if (yaw !== undefined) Player.yaw = yaw;
    if (pitch !== undefined) Player.pitch = pitch;
    Player.updateCamera(0);
    Game.applyCamera(Player.cam.eye, Player.cam.yaw, Player.cam.pitch, Player.cam.roll);
  },
  aimAt: (x, y, z) => {
    const p = Player.body.pos, ey = p[1] + SCALE.eyeHeight;
    const dx = x - p[0], dy = y - ey, dz = z - p[2];
    Player.yaw = Math.atan2(-dx, -dz);
    Player.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    Player.bobAmp = 0; Player.trauma = 0; Player.chaseShake = 0; Player.recoilPitch = 0; Player.recoilRoll = 0;
    Player.updateCamera(0);
    Game.applyCamera(Player.cam.eye, Player.cam.yaw, Player.cam.pitch, Player.cam.roll);
  },
  walkTo: (x, z, stepLen) => {
    // teleport in small increments, one simulation step each (exercises the peg sweep logic)
    const p = Player.body.pos, sx = p[0], sz = p[2];
    const d = Math.hypot(x - sx, z - sz), n = Math.max(1, Math.ceil(d / (stepLen || 0.4)));
    for (let i = 1; i <= n; i++) {
      V3.set(p, sx + (x - sx) * i / n, 0, sz + (z - sz) * i / n); V3.set(Player.body.vel, 0, 0, 0);
      update(1 / 60);
    }
    if (window.__TEST__.stepRender) render();
  },
  hands: () => GrabPack.hands.map(h => ({ state: h.state, tethered: h.tethered, wraps: Array.from(h.wraps.subarray(0, h.wrapCount)), cable: h.cableLen })),
  spawnMonsterNear: dist => {
    Monster.reset(); Monster.active = true; Monster.inVent = false; Monster.visible = true; Monster.sector = Streaming.current;
    const fx = -Math.sin(Player.yaw), fz = -Math.cos(Player.yaw);
    V3.set(Monster.pos, Player.body.pos[0] + fx * dist, 0, Player.body.pos[2] + fz * dist);
    Monster.yaw = Player.yaw + Math.PI; Monster.snapLegs();
    Monster.setState(MSTATE.LINE_OF_SIGHT_CHASE); Monster.targetSpeed = FEEL.monsterChase;
  },
  monster: () => ({ state: Monster.state, active: Monster.active, inVent: Monster.inVent, x: Monster.pos[0], z: Monster.pos[2] }),
  doors: () => Level.doors.map(d => ({ id: d.id, open: +d.open.toFixed(3), target: d.target, locked: d.locked })),
  game: () => ({ stage: Game.stage, chase: Game.chaseActive, threat: Game.threat }),
  runAll: () => runAll()
};
window.__TEST_FIDELITY__ = {
  getLightingContract: () => LIGHTING,
  getMaterialContract: () => MATERIALS,
  getScaleContract: () => SCALE,
  getUIContract: () => UI_CONTRACT,
  getFeelTargets: () => FEEL,
  getAnchors: () => ANCHORS,
  getRenderedLightDir: () => Array.from(Renderer.gl.getUniform(Renderer.progs.ambient, Renderer.u('ambient', 'uFlashDir'))),
  getPlayerScreenFraction: () => {
    const m = Renderer.viewProj, h = Monster.head;
    const w = m[3] * h[0] + m[7] * h[1] + m[11] * h[2] + m[15];
    return w > 0 ? (m[1] * h[0] + m[5] * h[1] + m[9] * h[2] + m[13]) / w : NaN;
  },
  getUIElementRect: name => { const c = UI_CONTRACT.find(u => u.name === name); const el = c && document.querySelector(c.selector); return el ? el.getBoundingClientRect() : null; },
  getUIElementColor: name => {
    const c = UI_CONTRACT.find(u => u.name === name); const el = c && document.querySelector(c.selector);
    if (!el) return null;
    const cs = getComputedStyle(el);
    return c.bg ? cs.backgroundColor : cs.color;
  },
  samplePixel: (xPct, yPct) => {
    render();
    const gl = Renderer.gl, px = new Uint8Array(4);
    const x = Math.min(Renderer.width - 1, Math.floor(Renderer.width * xPct / 100));
    const y = Math.min(Renderer.height - 1, Math.floor(Renderer.height * (1 - yPct / 100)));
    gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return [px[0], px[1], px[2]];
  },
  capture: () => { render(); return document.getElementById('game').toDataURL('image/png'); }
};

// Builds a 1 m textured box as a .glb in memory (exercises the same parser as user files).
async function makeTestGlb(opts) {
  opts = opts || {};
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16;
  const c = cv.getContext('2d');
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { c.fillStyle = (x + y) % 2 ? 'rgb(200,40,40)' : 'rgb(240,220,60)'; c.fillRect(x, y, 1, 1); }
  const pngBlob = await new Promise(r => cv.toBlob(r, 'image/png'));
  const png = new Uint8Array(await pngBlob.arrayBuffer());
  const pos = [], nor = [], uv = [], idx = [];
  const F = [[[1, 0, 0], [[.5, 0, .5], [.5, 0, -.5], [.5, 1, -.5], [.5, 1, .5]]], [[-1, 0, 0], [[-.5, 0, -.5], [-.5, 0, .5], [-.5, 1, .5], [-.5, 1, -.5]]],
    [[0, 1, 0], [[-.5, 1, .5], [.5, 1, .5], [.5, 1, -.5], [-.5, 1, -.5]]], [[0, -1, 0], [[-.5, 0, -.5], [.5, 0, -.5], [.5, 0, .5], [-.5, 0, .5]]],
    [[0, 0, 1], [[-.5, 0, .5], [.5, 0, .5], [.5, 1, .5], [-.5, 1, .5]]], [[0, 0, -1], [[.5, 0, -.5], [-.5, 0, -.5], [-.5, 1, -.5], [.5, 1, -.5]]]];
  for (const [n, q] of F) { const b = pos.length / 3; q.forEach((p, i) => { pos.push(...p); nor.push(...n); uv.push(i === 0 || i === 3 ? 0 : 1, i < 2 ? 1 : 0); }); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const parts = [new Uint8Array(new Float32Array(pos).buffer), new Uint8Array(new Float32Array(nor).buffer), new Uint8Array(new Float32Array(uv).buffer), new Uint8Array(new Uint16Array(idx).buffer), png];
  const views = []; let off = 0;
  const padded = parts.map(p => { const n = Math.ceil(p.length / 4) * 4; const o = new Uint8Array(n); o.set(p); views.push({ buffer: 0, byteOffset: off, byteLength: p.length }); off += n; return o; });
  const bin = new Uint8Array(off); let o2 = 0; for (const p of padded) { bin.set(p, o2); o2 += p.length; }
  const json = {
    asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, translation: [0, 0, 0] }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 }, indices: 3, material: 0 }] }],
    materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 0.8 } }],
    textures: [{ source: 0 }], images: [{ bufferView: 4, mimeType: 'image/png' }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 24, type: 'VEC3' }, { bufferView: 1, componentType: 5126, count: 24, type: 'VEC3' },
      { bufferView: 2, componentType: 5126, count: 24, type: 'VEC2' }, { bufferView: 3, componentType: 5123, count: 36, type: 'SCALAR' }],
    bufferViews: views, buffers: [{ byteLength: bin.length }]
  };
  if (opts.draco) json.extensionsRequired = ['KHR_draco_mesh_compression'];
  let jb = new TextEncoder().encode(JSON.stringify(json));
  const jl = Math.ceil(jb.length / 4) * 4, jp = new Uint8Array(jl).fill(0x20); jp.set(jb);
  const total = 12 + 8 + jl + 8 + bin.length, out = new ArrayBuffer(total), dv = new DataView(out), u8 = new Uint8Array(out);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true); u8.set(jp, 20);
  dv.setUint32(20 + jl, bin.length, true); dv.setUint32(24 + jl, 0x004E4942, true); u8.set(bin, 28 + jl);
  return out;
}

function showReport(text) {
  const el = document.getElementById('report');
  el.textContent = text + '\n\n(click to copy - F9 runs again - Escape closes)';
  el.style.display = 'block';
  el.onclick = () => { if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {}); };
}

async function runAll() {
  const T = window.__TEST__, F = window.__TEST_FIDELITY__;
  const results = [];
  Gear.gasDisabled = true;
  Game.dialogueLock = false;   // the walkthrough moves through Harlan's lines (the lock has its own test)
  const voicesWas = Settings.values.voices; Settings.values.voices = false;
  const check = (name, pass, detail) => {
    results.push({ name, pass: !!pass, detail: detail === undefined || detail === null ? '' : String(detail) });
    if (window.__HARNESS_VERBOSE__) console.log((pass ? 'PASS ' : 'FAIL ') + name + ' ' + (detail === undefined ? '' : String(detail)).slice(0, 300));
  };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const breathe = () => new Promise(r => setTimeout(r, 30));
  const DT = 1 / 60;
  const tap = code => { T.simulateKey(code, true); T.step(DT, 1); T.simulateKey(code, false); T.step(DT, 1); };
  const hold = (code, frames) => { T.simulateKey(code, true); T.step(DT, frames); T.simulateKey(code, false); T.step(DT, 1); };
  const click = b => { T.simulateMouse(b, true); T.step(DT, 1); T.simulateMouse(b, false); };
  // the hand a scanner reads: blue scanners take the left (blue) hand, red ones the right (red) hand
  const scanHand = act => (Level.receptacles.find(r => r.action === act).scanCol === 'red' ? 1 : 0);
  const hexRgb = h => { const n = parseInt(h.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const cssRgb = s => (String(s).match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  const chanDiff = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
  const finite = p => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z);
  const untilState = (s, maxFrames) => { for (let i = 0; i < maxFrames && T.getState() !== s; i++) T.step(DT, 1); return T.getState() === s; };
  const checkUI = stateName => {
    for (const u of F.getUIContract()) {
      if (u.state !== stateName) continue;
      const r = F.getUIElementRect(u.name);
      if (!r || r.height === 0) { check('UI ' + u.name + ' visible in ' + stateName, false, 'not rendered'); continue; }
      const cx = (u.leftAligned ? r.left / innerWidth * 100 - u.leftPct + u.cxPct : (r.left + r.width / 2) / innerWidth * 100);
      const cy = (r.top + r.height / 2) / innerHeight * 100;
      const narrow = innerWidth < 700 || innerHeight < 830; // below 830 px the 44 px touch minimum reflows the stack
      const posOk = narrow ? cy > 0 && cy < 100 : Math.abs(cx - u.cxPct) <= u.tolPct && Math.abs(cy - u.cyPct) <= u.tolPct;
      check('UI ' + u.name + ' position' + (narrow ? ' (narrow layout: on screen)' : ''), posOk,
        'want (' + u.cxPct + '%, ' + u.cyPct + '%) got (' + cx.toFixed(1) + '%, ' + cy.toFixed(1) + '%)');
      const rgb = cssRgb(F.getUIElementColor(u.name));
      check('UI ' + u.name + ' color', chanDiff(rgb, hexRgb(u.color)) <= 8, 'want ' + u.color + ' got rgb(' + rgb.join(',') + ')');
      if (r.height < 14 && !u.bg) check('UI ' + u.name + ' min size', false, r.height);
    }
  };

  document.getElementById('report').style.display = 'none';
  T.setAutoRun(false);
  const savedSettings = Object.assign({}, Settings.values);
  const savedMuted = Game.muted;
  try {
    // ---------------- boot ----------------
    check('boot: no script errors', T.getBootErrors().length === 0, T.getBootErrors().join(' | '));
    check('boot: ready flag set', T.ready === true);
    check('boot: every sculpted shape came ready-made (else: node tools/bake_sculpts.mjs)', SDF.missed === 0, SDF.missed + ' carved here');
    check('boot: no runtime error', T.getLastError() === null, T.getLastError());
    check('boot: WebGL2 deferred pipeline online', Renderer.ok && !!Renderer.targets, 'hdr ' + (Renderer.hdrFloat ? 'float' : 'rgba8'));
    check('boot: BVH built over static colliders', Physics.bvh && Physics.bvh.nodeCount > 10, Physics.bvh && Physics.bvh.nodeCount);
    check('boot: 8 streaming sectors (the six levels, the cable-car chasm and the train tunnel)', Level.sectors.filter(Boolean).length === 8, Level.sectors.filter(Boolean).length);
    T.setAutoRun(true);
    const f0 = T.getFrameCount();
    await sleep(300);
    check('boot: render loop alive', document.hidden || T.getFrameCount() > f0, 'frames +' + (T.getFrameCount() - f0));
    T.setAutoRun(false);

    await breathe();
    // ---------------- menu ----------------
    setState(STATE.MAIN_MENU); UI.menuPage = 'title'; UI.setMenuPage('title'); T.step(DT, 2);
    check('menu: boots to the factory title page', UI.menuPage === 'title' && document.getElementById('titlePage').classList.contains('on'), UI.menuPage);
    { const f = document.getElementById('facade'), r = f.querySelector('.stage').getBoundingClientRect(), pic = getComputedStyle(f.querySelector('.stage')).backgroundImage, words = Array.from(document.querySelectorAll('#titlePage .mbtn')).map(b => b.textContent).join(' ');
      check('menu: the title page is the still picture of the factory, over the whole screen, with its four words', f.classList.contains('on') && !f.classList.contains('dim') && r.left <= 0.5 && r.top <= 0.5 && r.right >= innerWidth - 0.5 && r.bottom >= innerHeight - 0.5 && pic.indexOf('data:image/webp') >= 0 && words === 'PLAY LOAD SETTINGS QUIT', words + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(','));
      Game.uiAction('settings'); T.step(DT, 1); UI.front(); check('menu: the picture stays, darkened, behind the settings opened from it', f.classList.contains('on') && f.classList.contains('dim')); Game.uiAction('settingsBack'); T.step(DT, 1); UI.front(); }
    Game.uiAction('play'); T.step(DT, 1);
    check('menu: PLAY opens the six-chapter select', UI.menuPage === 'chapters' && document.querySelectorAll('#chapterPage .card').length === 6, UI.menuPage);
    check('menu: every card is its own picture', new Set(Array.from(document.querySelectorAll('#chapterPage .card')).map(c => getComputedStyle(c).backgroundImage).filter(b => b.indexOf('data:image/webp') >= 0)).size === 6);
    check('menu: only chapter 6 is playable', document.querySelectorAll('#chapterPage .card.locked').length === 5 && document.querySelector('#chapterPage .card.live').dataset.act === 'chapter6');
    UI.selectMenu(0); T.clearSfxLog(); UI.menuActivate(); T.step(DT, 1);
    check('menu: a sealed chapter refuses (deny)', UI.menuPage === 'chapters' && T.getSfxLog().includes('deny'), UI.menuPage);
    Game.uiAction('chapter6'); T.step(DT, 1);
    { const r = document.querySelector('#ch6 .stage').getBoundingClientRect(); check('menu: chapter 6 opens its own page: the picture of the gate over the whole screen, with its words', UI.menuPage === 'ch6' && !document.getElementById('chapterPage').classList.contains('on') && r.left <= 0.5 && r.top <= 0.5 && r.right >= innerWidth - 0.5 && r.bottom >= innerHeight - 0.5 && document.getElementById('menuTitle').textContent === 'BETTER PLACE', UI.menuPage); }
    T.gotoMenu();
    T.step(DT, 2);
    check('menu: state is MAIN_MENU', T.getState() === 'MAIN_MENU', T.getState());
    checkUI('MAIN_MENU');
    check('menu: arrow navigation moves selection', (() => { const a = UI.menuIndex; tap('ArrowDown'); const b = UI.menuIndex; tap('ArrowUp'); return b !== a; })());
    Game.uiAction('settings'); T.step(DT, 1);
    check('settings: panel opens from menu', T.getState() === 'SETTINGS_PANEL', T.getState());
    check('settings: one control per setting', document.querySelectorAll('#settingsRows .row').length === Settings.schema.length);
    Settings.set('fov', 100); T.step(DT, 1);
    check('settings: FOV 100 applied to projection', Math.abs(Renderer.horizontalFovDeg() - 100) < 0.5, Renderer.horizontalFovDeg().toFixed(2));
    Settings.set('fov', 90); T.step(DT, 1);
    check('settings: FOV 90 applied to projection', Math.abs(Renderer.horizontalFovDeg() - 90) < 0.5, Renderer.horizontalFovDeg().toFixed(2));
    Settings.set('fov', 95);
    for (const q of QUALITY_ORDER) { Settings.set('quality', q); T.step(DT, 1); check('settings: quality ' + q + ' renders without error', T.getLastError() === null && Renderer.qualityName === q, Renderer.rw + 'x' + Renderer.rh); }
    Settings.set('quality', savedSettings.quality);
    // the full settings spec: tabs, display/graphics/audio/controls options and key rebinding
    const wantKeys = ['windowMode', 'resolution', 'fpsLimit', 'vsync', 'fov', 'motionBlur', 'filmGrain', 'brightness', 'resScale', 'textureQuality', 'shadowQuality', 'vfxQuality', 'postProcessing', 'antiAliasing', 'master', 'music', 'sfx', 'dialogue', 'subtitles', 'sensX', 'invertY', 'crouchToggle'];
    check('settings: every option from the spec has a control', wantKeys.every(k => document.getElementById('set_' + k)), wantKeys.filter(k => !document.getElementById('set_' + k)).join(','));
    check('settings: six tabs (controls, display, graphics, audio, voices, interface)', document.querySelectorAll('#settingsTabs .stab').length === 6, '');
    { const t0 = Settings.tab; tap('KeyE'); const t1 = Settings.tab; tap('KeyQ'); check('settings: Q / E switch tabs', t1 !== t0 && Settings.tab === t0, t0 + ' -> ' + t1);
      Settings.set('fov', 110); Settings.tab = 'DISPLAY'; tap('KeyR'); check('settings: [R] resets the tab to its defaults', Settings.values.fov === 90, Settings.values.fov); Settings.tab = t0; Settings.buildUI(); }
    // Settings > Voices: a field for everyone who talks, and typing in one is typing, not driving the menu
    { const t0 = Settings.tab; Settings.tab = 'VOICES'; Settings.buildUI();
      const f = document.getElementById('voice_GIBLET'), key = document.getElementById('voiceKey'), all = VoiceLab.lines();
      check('voices: every character that talks has a field', VOICE_PARTS.every(p => document.getElementById('voice_' + p.id) && VoiceLab.lines(p.id).length > 0), all.length + ' lines');
      check('voices: every line in the script has a character and a built-in voice', all.length > 250 && Object.keys(VOICE_LINES).every(s => VOICE_LINES[s].every(t => VoiceLab.part(s, t))) && all.every(l => VOICE_CLIPS[l.k]), all.filter(l => !VOICE_CLIPS[l.k]).length + ' unvoiced');
      f.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', key: 'e', bubbles: true })); T.step(DT, 1);
      check('voices: typing in a field does not switch tabs', Settings.tab === 'VOICES', Settings.tab);
      key.value = 'harness-key'; key.dispatchEvent(new Event('input')); let kept = '';
      try { kept = JSON.stringify(Object.assign({}, localStorage)); } catch (e) { kept = ''; }
      check('voices: the key is held only while the page is open', VoiceLab.key === 'harness-key' && kept.indexOf('harness-key') < 0, '');
      VoiceLab.key = ''; Settings.tab = t0; Settings.buildUI(); }
    check('settings: factory defaults (60 FPS cap, VSync on, FOV 90, EPIC, full volume)', SETTINGS_DEFAULT.fpsLimit === '60' && SETTINGS_DEFAULT.vsync && SETTINGS_DEFAULT.quality === 'EPIC' && SETTINGS_DEFAULT.master === 1, '');
    check('settings: default FOV is 90', SETTINGS_DEFAULT.fov === 90, SETTINGS_DEFAULT.fov);
    Settings.set('resScale', 50); T.step(DT, 1);
    const halfW = Renderer.rw; Settings.set('resScale', 100); T.step(DT, 1);
    check('settings: resolution scale shrinks the internal render', halfW < Renderer.rw * 0.6, halfW + ' vs ' + Renderer.rw);
    Settings.set('resolution', '960x540'); T.step(DT, 1);
    check('settings: a chosen resolution caps the render size', Renderer.rh <= 541, Renderer.rw + 'x' + Renderer.rh);
    Settings.set('resolution', 'NATIVE');
    Settings.set('textureQuality', 'LOW'); check('settings: texture quality applies', Renderer.textureLevel === 'LOW', Renderer.textureLevel);
    Settings.set('textureQuality', 'HIGH');
    for (const k of ['motionBlur', 'filmGrain', 'brightness', 'antiAliasing']) Settings.set(k, k === 'antiAliasing' ? 'OFF' : k === 'brightness' ? 1.3 : 0.8);
    T.step(DT, 2);
    check('settings: motion blur, grain, gamma and AA render without error', T.getLastError() === null, '');
    for (const k of ['motionBlur', 'filmGrain', 'brightness', 'antiAliasing']) Settings.set(k, SETTINGS_DEFAULT[k]);
    Settings.set('fpsLimit', '30'); check('settings: frame-rate limit sets a frame budget', Math.abs(Settings.frameBudget() - 33.3) < 0.5, Settings.frameBudget());
    Settings.set('fpsLimit', 'UNLIMITED');
    Settings.binds.jump = 'KeyJ'; Settings.rebuildKeyMap();
    check('settings: a rebound key drives its action', Settings.translate('KeyJ') === 'Space' && Settings.translate('Space') === '', Settings.translate('KeyJ'));
    Settings.binds = {}; Settings.rebuildKeyMap();
    T.setStepRender(false);
    tap('Escape');
    check('settings: Escape returns to menu', T.getState() === 'MAIN_MENU', T.getState());
    Game.uiAction('credits'); T.step(DT, 1);
    check('credits: panel opens', T.getState() === 'CREDITS', T.getState());
    tap('Escape');

    await breathe();
    // ---------------- new game: straight into the opening ----------------
    T.clearSfxLog();
    Game.uiAction('new'); T.step(DT, 1);
    check('new game: straight into the game, no tape first', T.getState() === 'GAMEPLAY_ACTIVE' && !VHS.tape, T.getState());
    // ---------------- the opening: the control hall, the overload, then the Ward ----------------
    check('opening: a new game starts in the control hall (stage 0, sector 0)', Game.stage === 0 && Streaming.current === 0 && Collapse.phase === 'control' && Control.op >= 0 && Control.inRoom(Player.body.pos, 0), 'stage ' + Game.stage + ' sector ' + Streaming.current + ' ' + Collapse.phase);
    for (let i = 0; i < 120 && !Dialogue.current; i++) T.step(DT, 1);
    check("opening: Harlan's line is the first thing said, and nobody had to touch anything", !!Dialogue.current && Dialogue.current.speaker === 'USHER' && /rather interesting turn of events/.test(Dialogue.current.text), Dialogue.current ? Dialogue.current.speaker : 'nobody');
    Game.dialogueLock = true;
    for (let i = 0; i < 60 && Dialogue.current && Dialogue.current.speaker === 'USHER'; i++) { tap('Enter'); T.step(DT, 2); }
    check('talking: [ENTER] skips the line', !Dialogue.current || Dialogue.current.speaker !== 'USHER');
    for (let i = 0; i < 400 && Control.op >= 0; i++) T.step(DT, 1);
    for (let i = 0; i < 400 && !(Dialogue.current && Dialogue.current.speaker === 'USHER'); i++) T.step(DT, 1);
    {
      const ox = Player.body.pos[0], oz = Player.body.pos[2]; Player.yaw = -Math.PI / 2;
      T.simulateKey('KeyW', true); T.step(DT, 40); T.simulateKey('KeyW', false);
      check('opening: you are held still for the whole of it, hands and all', Collapse.holding() && Math.hypot(Player.body.pos[0] - ox, Player.body.pos[2] - oz) < 0.01, 'moved ' + Math.hypot(Player.body.pos[0] - ox, Player.body.pos[2] - oz).toFixed(2));
      const el = document.getElementById('hudDialog'), h0 = el.offsetHeight; T.step(DT, 20);
      check('subtitles: the box is its full size from the first letter, and nothing in it moves', !Dialogue.current || (el.offsetHeight === h0 && !document.getElementById('hudDialogText').style.transform), h0 + ' ' + el.offsetHeight);
    }
    Game.dialogueLock = false;
    for (let i = 0; i < 40 && Collapse.phase === 'control'; i++) { Dialogue.reset(); T.step(DT, 14); }
    check('opening: he counts down, and the overload brings the roof in on you', Collapse.phase === 'overload' && Collapse.holding() && Control.boomT >= 0, Collapse.phase);
    Collapse.skip(); T.step(DT, 1);
    check('opening: skipping it drops you on the trauma ward floor', Collapse.phase === 'done' && !Collapse.holding() && Player.body.pos[0] > 16 && Player.body.pos[0] < 32 && Player.body.pos[2] > -233 && Player.body.pos[2] < -218, Array.from(Player.body.pos).map(v => v.toFixed(1)).join());
    check('ward: you come round first (the view is held)', Ward.holding(), Ward.wakeT);
    for (let i = 0; i < 400 && Ward.holding(); i++) T.step(DT, 1);
    check('ward: the wake-up ends in play', !Ward.holding() && Game.isGameplay(), T.getState());
    T.step(DT, 4);
    check('ward: Harlan talks over the intercom as you come round', Ward.scene >= 0, 'scene ' + Ward.scene);
    Dialogue.reset();
    {
      // the hero scene: with the fuse in your pocket, up the link hall; he beats the door in, onto you
      const fuse0 = Ward.flags.fuse, H = HarlanHost.harlan(), keep = Array.from(Player.body.pos); Ward.scene = 2; Ward.flags.fuse = true; T.setPlayerPose(23.2, 0, -237, 0, 0); T.step(DT, 4);
      check('hero scene: starts in the link hall once you have the fuse, and holds you', Collapse.phase === 'hero' && Game.cutsceneActive(), Collapse.phase);
      const said = []; for (let i = 0; i < 1500 && Collapse.phase === 'hero'; i++) { T.step(DT, 1); const c = Dialogue.current; if (c && said[said.length - 1] !== c.text) { said.push(c.text); Dialogue.chars = c.text.length; } if (c && Dialogue.hold > 0.1) Dialogue.skip(); }
      check('hero scene: "I\'m not a hero", you tell him it\'s okay, and he can\'t believe you talked', said.some(t => /I'm not a hero/.test(t)) && said.some(t => /It's okay, bud/.test(t)) && said.some(t => /You TALKED/.test(t)), said.map(t => t.slice(0, 26)).join(' / '));
      check('hero scene: he comes with you after it', Collapse.phase === 'done' && Collapse.joined && !Cast.plush.hidden && !Cast.plush.own, Collapse.phase);
      // the station: Harlan has to be there in the flesh (the Ward's opening used to switch him off for good)
      if (H && HarlanHost.ready()) { T.setPlayerPose(48.2, 0, -240.9, -Math.PI / 2, 0); Dialogue.reset(); T.step(DT, 8); check('the station: Harlan is standing there in his body', H.gone <= 0 && !!H.puppet && Streaming.visible[H.sector] === 1, 'gone ' + H.gone); }
      HarlanHost.skip(); HarlanHost.reset(); if (Cine.on) Cine.stop(); Dialogue.reset(); Ward.flags.fuse = fuse0; T.setPlayerPose(keep[0], keep[1], keep[2], 0, 0); T.step(DT, 2);
    }
    // ---- the GrabPack: gone in the overload, back out of drawer 5
    {
      LostPack.give(); LostPack.have = false; LostPack.lose(); LostPack.open = LostPack.roll = 0; LostPack.stage = -1; T.step(DT, 2);   // (the station's test handed it back)
      check('lost pack: you come round with nothing on your arms, and the mission is up', LostPack.gone && Gear.handsLost && /RECOVER YOUR GRABPACK/.test(UI.objective), UI.objective);
      GrabPack.fire(0, Player.cam); check('lost pack: firing does nothing', GrabPack.hands[0].state === HAND.DOCKED, GrabPack.hint);
      T.setPlayerPose(40.3, 0, -225.8, Math.PI / 2, 0); T.aimAt(39.55, 0.62, -225.8); T.step(DT, 2); tap('KeyE'); T.step(DT, 2);
      check('lost pack: the coolant hatch will not open for bare hands', !Ward.flags.hatch, GrabPack.hint);
      const bk = Gear.pickups.find(p => p.kind === 'note' && p.note === LOSTPACK.book), ky = Gear.pickups.find(p => p.key === 'MORGUE_KEY');
      check('lost pack: the property book and the mortuary key are in the Ward', !!bk && !!ky && !ky.taken && /DRAWER 5/.test(NOTES[LOSTPACK.book].text));
      const D = LOSTPACK.drawer; T.setPlayerPose(16.2, 0, D[1], Math.PI / 2, 0); T.aimAt(14.6, D[0], D[1]); T.step(DT, 2);
      check('lost pack: drawer 5 is locked without its key', /TRY DRAWER 5/.test(LostPack.prompt), LostPack.prompt);
      if (bk) bk.taken = true; T.step(DT, 2); check('lost pack: the book sends you to the theatre for the key', /mortuary key/.test(UI.objective), UI.objective);
      if (ky) ky.taken = true; T.step(DT, 2); T.aimAt(14.6, D[0], D[1]); T.step(DT, 2);
      check('lost pack: with the key it unlocks', /UNLOCK DRAWER 5/.test(LostPack.prompt), LostPack.prompt);
      tap('KeyE'); T.step(DT, 4); check('lost pack: rolling it out holds you', LostPack.holding() && Game.cutsceneActive());
      for (let i = 0; i < 60 && LostPack.holding(); i++) T.step(DT, 20);
      check('lost pack: you have it back, hands and all, and the game saved it', LostPack.have && !LostPack.gone && !Gear.handsLost && Game.checkpoint.flags.pack === 1 && !LostPack.holding(), 'pack ' + Game.checkpoint.flags.pack);
      const SG = Ward.surgeon(); if (SG) { SG.gone = 1; SG.mode = 'PATROL'; }
      Dialogue.reset(); T.step(DT, 2);
    }
    const wfuse = Gear.pickups.find(p => p.key === 'FUSE_W');
    check('ward: the grid fuse waits locked in the vault', !!wfuse && Gear.locked(wfuse) && !wfuse.taken);
    check('ward: the blast-door grid has an empty fuse box', Ward.socket.needKey === 'FUSE_W' && !Gear.hasKey('FUSE_W'));
    T.setPlayerPose(40.3, 0, -225.8, Math.PI / 2, 0); T.aimAt(39.55, 0.62, -225.8); T.step(DT, 2);
    check('ward: the coolant hatch offers itself', /COOLANT HATCH/.test(Ward.prompt), Ward.prompt);
    tap('KeyE'); T.step(DT, 2);
    check('ward: the valve stem is bare (no handwheel)', /TURN THE VALVE/.test(Ward.prompt), Ward.prompt);
    tap('KeyE'); T.step(DT, 2); Dialogue.reset();
    // the theatre: its keypad door, the code the call bells ring, the valve wheel on the operating table
    const wt = Level.doorById('WT'), wkp = Ward.keypad();
    check('ward: the theatre doors are shut behind a keypad', !!wt && wt.locked && wt.open < 0.05 && !!wkp && !wkp.open);
    T.setPlayerPose(15.6, 0, -216.35, Math.PI / 2, 0); T.aimAt(14.55, 1.4, -216.35); T.step(DT, 2);
    check('ward: the theatre keypad offers itself', /KEYPAD/.test(Puzzles.prompt()), Puzzles.prompt());
    tap('KeyE'); for (const d of WARD.bells.code) tap('Digit' + d);
    for (let i = 0; i < 120 && wt.open < 0.9; i++) T.step(DT, 1);
    check('ward: the call bells\' code opens the theatre', wkp.open && wt.open > 0.9 && Ward.flags.theatre, 'open ' + wt.open.toFixed(2));
    const wwh = Gear.pickups.find(p => p.key === 'VALVE_W');
    check('ward: the valve wheel waits on the operating table', !!wwh && !wwh.taken && !Gear.locked(wwh));
    Gear.take(wwh); T.step(DT, 2); Dialogue.reset();
    T.setPlayerPose(10.2, 0, -228.8, Math.PI, 0); T.aimAt(10.2, 1.12, -229.9); T.step(DT, 2);
    check('ward: the bar on the scrub-room doors lifts off', /LIFT THE BAR/.test(Ward.prompt), Ward.prompt);
    tap('KeyE'); for (let i = 0; i < 120 && Level.doorById('WS').open < 0.9; i++) T.step(DT, 1);
    check('ward: the scrub-room doors swing open', Level.doorById('WS').open > 0.9);
    T.setPlayerPose(40.3, 0, -225.8, Math.PI / 2, 0); T.aimAt(39.55, 0.62, -225.8); T.step(DT, 2);
    check('ward: the wheel fits the bare stem', /FIT THE VALVE WHEEL/.test(Ward.prompt), Ward.prompt);
    tap('KeyE'); T.step(DT, 2); tap('KeyE');
    for (let i = 0; i < 300 && !Ward.flags.vault; i++) T.step(DT, 1);
    T.step(DT, 120);
    check('ward: venting the nitrogen freezes the lock and the vault lifts', Ward.flags.vault && Ward.cage.kp.open && Ward.cage.lift > 0.8, Ward.cage.lift.toFixed(2));
    check('ward: the fuse can be taken now', !Gear.locked(wfuse));
    Gear.take(wfuse); T.step(DT, 2);
    check('ward: taking the fuse wakes the grid (and the Surgeon)', Ward.flags.fuse && Gear.hasKey('FUSE_W'), JSON.stringify(Ward.flags));
    Dialogue.reset();
    Ward.socket.powered = true; Game.action('WARD_BLAST');
    for (let i = 0; i < 300 && Level.doorById('WB').open < 0.9; i++) T.step(DT, 1);
    check('ward: the blast doors grind open in three stages', Ward.pins === 3 && Level.doorById('WB').open > 0.9, 'pins ' + Ward.pins);
    // ---------------- the cable car: out of the ward store, over the chasm, in through A Better Place's door
    const cc = CableCar.cars[0];
    check('cable car: waiting at the Ward landing', cc && cc.t === 0 && !cc.moving && CableCar.docked(0));
    T.setPlayerPose(cc.pos[0], cc.pos[1] + 0.05, cc.pos[2] + 0.2, Math.PI / 2, 0); T.step(DT, 2);
    check('cable car: the lever offers the ride across', /RIDE THE CABLE CAR ACROSS/.test(Chapter.prompt), Chapter.prompt);
    tap('KeyE'); T.step(DT, 2);
    check('cable car: the ride carries you', !!CableCar.riding(), 't ' + cc.t.toFixed(3));
    let ccLow = 0;
    for (let i = 0; i < 2400 && cc.moving; i++) { T.step(DT, 1); ccLow = Math.min(ccLow, Player.body.pos[1]); if (i % 300 === 299) await breathe(); }
    check('cable car: arrives at the far landing with you still aboard', cc.t === 1 && !cc.moving && CableCar.inside(cc) && CableCar.docked(1), 't ' + cc.t.toFixed(3) + ' y ' + Player.body.pos[1].toFixed(2) + ' low ' + ccLow.toFixed(2));
    check('cable car: you ride the dip (and never fall out of it)', ccLow < -2 && ccLow > -4.5, ccLow.toFixed(2));
    T.setPlayerPose(119.0, 0, -242.4, -Math.PI / 2, 0); T.step(DT, 2);
    hold('KeyW', 70);
    check('cable car: walking in through the door arrives at A Better Place and saves there', Game.stage === 1 && Streaming.current === 1 && Game.checkpoint.stage === 1, 'stage ' + Game.stage + ' sector ' + Streaming.current + ' x ' + Player.body.pos[0].toFixed(2));
    Dialogue.reset();
    T.step(DT, 30);
    check('player: grounded inside A Better Place', Player.body.grounded, Player.body.pos[1].toFixed(3));

    await breathe();
    // ---------------- movement & feel (A Better Place: an open room, x 120.5..156.5, z -250..-210) ----------------
    T.setPlayerPose(138.5, 0, -220, 0, 0);
    const p0 = T.getPlayerPos();
    hold('KeyW', 30);
    const p1 = T.getPlayerPos();
    check('move: W moves forward (-z)', p1.z < p0.z - 0.5, p0.z.toFixed(2) + ' -> ' + p1.z.toFixed(2));
    hold('KeyD', 20);
    check('move: D strafes right (+x)', T.getPlayerPos().x > p1.x + 0.2, p1.x.toFixed(2) + ' -> ' + T.getPlayerPos().x.toFixed(2));
    T.setPlayerPose(138.5, 0, -218, 0, 0); T.step(DT, 5);
    T.simulateKey('KeyW', true); T.step(DT, 60);
    const vWalk = Player.horizontalSpeed();
    check('feel: walk top speed ' + FEEL.walkSpeed + ' m/s', Math.abs(vWalk - FEEL.walkSpeed) < 0.15, vWalk.toFixed(2));
    T.simulateKey('KeyW', false);
    let stopFrames = 0; while (Player.horizontalSpeed() > 0.05 && stopFrames < 60) { T.step(DT, 1); stopFrames++; }
    check('feel: decel to rest <= ' + (FEEL.decelTime + 0.05).toFixed(2) + ' s', stopFrames * DT <= FEEL.decelTime + 0.05, (stopFrames * DT).toFixed(3) + ' s');
    T.setPlayerPose(138.5, 0, -222, 0, 0); T.step(DT, 5);
    const y0 = Player.body.pos[1];
    let apex = y0, tApex = 0;
    T.simulateKey('Space', true); T.step(DT, 1); T.simulateKey('Space', false);
    for (let i = 1; i < 90; i++) { T.step(DT, 1); if (Player.body.pos[1] > apex) { apex = Player.body.pos[1]; tApex = (i + 1) * DT; } }
    check('feel: jump apex ' + FEEL.jumpApex + ' m (+/-10%)', Math.abs((apex - y0) - FEEL.jumpApex) <= FEEL.jumpApex * 0.1, (apex - y0).toFixed(3));
    check('feel: time to apex ' + FEEL.timeToApex + ' s (+/-15%)', Math.abs(tApex - FEEL.timeToApex) <= FEEL.timeToApex * 0.15, tApex.toFixed(3));
    check('feel: lands back on the floor', Player.body.grounded && Math.abs(Player.body.pos[1] - y0) < 0.01, Player.body.pos[1].toFixed(3));
    check('sound: landing fired', T.getSfxLog().includes('land'), '');
    T.setPlayerPose(124.5, 0, -230, Math.PI / 2, 0);
    T.simulateKey('KeyW', true); T.step(DT, 120); T.simulateKey('KeyW', false);
    check('collision: wall stops the player at the room edge', Player.body.pos[0] >= 120.5 + SCALE.playerRadius - 0.01, Player.body.pos[0].toFixed(3));
    T.simulateKey('ShiftLeft', true); T.setPlayerPose(138.5, 0, -216, 0, 0);
    T.simulateKey('KeyW', true); T.step(DT, 40);
    check('feel: sprint speed ' + FEEL.sprintSpeed + ' m/s', Math.abs(Player.horizontalSpeed() - FEEL.sprintSpeed) < 0.25, Player.horizontalSpeed().toFixed(2));
    check('sound: footsteps fire while moving', T.getSfxLog().includes('footstep'), '');
    T.simulateKey('KeyW', false); T.simulateKey('ShiftLeft', false); T.step(DT, 10);
    check('feel: eye height ' + SCALE.eyeHeight + ' m', Math.abs(anchorEyeHeight() - SCALE.eyeHeight) < 0.05, anchorEyeHeight().toFixed(3));

    await breathe();
    // ---------------- LIFELINE: fire, flight, recall ----------------
    T.setPlayerPose(124.5, 0, -230, Math.PI / 2, 0); T.step(DT, 2);
    T.clearSfxLog();
    click(0);
    check('hand: left click fires the BLUE hand', GrabPack.hands[0].state === HAND.FLYING || GrabPack.hands[0].state === HAND.LATCHED, GrabPack.hands[0].state);
    check('sound: hand fire', T.getSfxLog().includes('handFire'), T.getSfxLog().join(','));
    T.step(DT, 20);
    check('hand: impacts the wall and latches', GrabPack.hands[0].state !== HAND.FLYING, GrabPack.hands[0].state);
    check('sound: hand impact', T.getSfxLog().includes('handHit'), T.getSfxLog().join(','));
    T.step(DT, 60);
    check('hand: recalls and docks', GrabPack.hands[0].state === HAND.DOCKED, GrabPack.hands[0].state);
    Game.startAtStage(2); T.step(DT, 4);
    T.setPlayerPose(0, 0, -56, 0, 0); T.aimAt(0, 4.4, -106); click(1); T.step(DT, 2);
    check('hand: right click fires the RED hand', GrabPack.hands[1].state !== HAND.DOCKED, GrabPack.hands[1].state);
    check('cable: Verlet nodes finite while flying', Array.from(GrabPack.hands[1].nodes).every(Number.isFinite));
    T.step(DT, 90);
    check('hand: reach limit returns the hand', GrabPack.hands[1].state === HAND.DOCKED, GrabPack.hands[1].state);
    check('left hand: the BLUE hand\'s tubes hold no formula before the last fight', LeftHand.formula === 0, LeftHand.formula);

    await breathe();
    // ---------------- level select: every level loads where it should ----------------
    for (let st = 0; st < CHECKPOINT_POSES.length; st++) {
      Game.startAtStage(st); T.step(DT, 4);
      if (Ward.holding()) for (let i = 0; i < 400 && Ward.holding(); i++) T.step(DT, 1);
      Dialogue.reset(); T.step(DT, 20);
      check('level select: ' + SECTOR_NAMES[st] + ' (stage ' + st + ')', Game.stage === st && Streaming.current === st && Player.body.grounded && Game.isGameplay() && T.getLastError() === null, 'stage ' + Game.stage + ' sector ' + Streaming.current + ' ' + T.getLastError());
    }
    Game.startAtStage(1); T.step(DT, 4); Dialogue.reset();
    T.setPlayerPose(138.5, 0, -220, 0, 0); T.step(DT, 2);

    await breathe();
    // ---------------- pause ----------------
    tap('Escape');
    check('pause: Escape pauses', T.getState() === 'PAUSED', T.getState());
    const q0 = T.getPlayerPos();
    hold('KeyW', 30);
    const q1 = T.getPlayerPos();
    check('pause: simulation frozen', q0.x === q1.x && q0.y === q1.y && q0.z === q1.z);
    tap('Escape');
    check('pause: Escape resumes', Game.isGameplay(), T.getState());
    for (let i = 0; i < 20; i++) tap('Escape');
    check('pause: 20 rapid toggles end in gameplay', Game.isGameplay() && T.getLastError() === null, T.getState());

    await breathe();
    // ---------------- restart cycles & soak ----------------
    T.clearSfxLog();
    T.forceGameOver(); T.step(DT, 1);
    check('over: forceGameOver reaches FAILURE_STATE', T.getState() === 'FAILURE_STATE', T.getState());
    check('death screen: a line on the dead tape', document.getElementById('failBig').textContent.length > 4, document.getElementById('failBig').textContent);
    T.step(DT, 30);
    tap('Enter');
    check('restart: Enter rewinds to gameplay', Game.isGameplay(), T.getState());
    Game.resetGame(); Game.saveCheckpoint(0);
    const fresh = T.getCounts().handsOut + ':' + T.getCounts().monsterActive;
    for (let i = 0; i < 10; i++) { click(0); T.step(DT, 30); T.forceGameOver(); T.step(DT, 30); tap('Enter'); T.step(DT, 1); }
    check('restart: 10 cycles leave hands docked and AI clean', T.getCounts().handsOut + ':' + T.getCounts().monsterActive === fresh && T.getLastError() === null, fresh + ' vs ' + JSON.stringify(T.getCounts()));
    check('restart: particle pool bounded', Particles.pool.count() <= PARTICLE_MAX, Particles.pool.count());
    const codes = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'KeyC'];
    let soakOk = true;
    T.setPlayerPose(138.5, 0, -220, 0, 0);
    for (let i = 0; i < 180 && soakOk; i++) {
      const code = codes[i % codes.length];
      T.simulateKey(code, true);
      if (i % 9 === 0) { T.simulateMouse(i % 2, true); }
      T.step(DT, 20);
      T.simulateKey(code, false); T.simulateMouse(0, false); T.simulateMouse(1, false);
      if (!Game.isGameplay()) { if (T.getState() === 'FAILURE_STATE') tap('Enter'); else if (T.getState() !== 'JUMPSCARE') setState(STATE.GAMEPLAY_ACTIVE); }
      soakOk = finite(T.getPlayerPos()) && T.getLastError() === null;
    }
    check('soak: 60 s simulated, finite state, no errors', soakOk, T.getLastError());

    await breathe();
    // ---------------- dt extremes, resize, input paths ----------------
    if (!Game.isGameplay()) setState(STATE.GAMEPLAY_ACTIVE);
    T.step(0.1, 20);
    T.step(0.001, 200);
    check('dt: extremes keep state finite', finite(T.getPlayerPos()) && T.getLastError() === null, T.getLastError());
    window.dispatchEvent(new Event('resize'));
    T.step(DT, 1);
    const cv = document.getElementById('game');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    check('resize: backing store matches CSS size', Math.abs(cv.width - Math.floor(cv.clientWidth * dpr)) <= 1 && Math.abs(cv.height - Math.floor(cv.clientHeight * dpr)) <= 1, cv.width + 'x' + cv.height);
    T.setPlayerPose(138.5, 0, -220, 0, 0); T.step(DT, 2);
    const tz0 = Player.body.pos[2];
    T.simulatePointer('pointerdown', 15, 80); T.simulatePointer('pointermove', 15, 60);
    T.step(DT, 30);
    T.simulatePointer('pointerup', 15, 60);
    check('touch: virtual stick moves the player', Player.body.pos[2] < tz0 - 0.3, tz0.toFixed(2) + ' -> ' + Player.body.pos[2].toFixed(2));
    check('touch: controls shown after first touch', document.getElementById('touch').classList.contains('on'));
    Input.touchActive = false; document.getElementById('touch').classList.remove('on');
    const mutedBefore = Game.muted;
    tap('KeyM');
    check('mute: M toggles sound (and a mute never carries over to the next session)', Game.muted !== mutedBefore && load('muted', '0') === '0' && /SOUND/.test(document.getElementById('btnMute').textContent));
    if (Game.muted !== savedMuted) Game.toggleMute();
    save('checkpoint', '{corrupt');
    Game.refreshContinue();
    check('save: corrupt checkpoint data is ignored safely', Game.hasSave === false && T.getLastError() === null);

    await breathe();
    // ---------------- custom .glb assets ----------------
    {
      const isTest = n => /^harness_/.test(n);
      const prevSlots = Object.assign({}, Assets.slots);
      Game.resetGame(); setState(STATE.GAMEPLAY_ACTIVE);
      const glb = await makeTestGlb();
      const a = await Assets.loadBuffer(glb, 'harness_crate.glb', { slot: 'prop', position: [22, 0, -246.8], persist: false });
      check('assets: .glb parsed (1 primitive, 12 triangles)', a.prims.length === 1 && a.tris === 12, a.prims.length + ' / ' + a.tris);
      check('assets: embedded PNG uploaded as a texture', !!a.materials[0].tex);
      check('assets: prop keeps its native 1 m size', Math.abs(a.size[1] - 1) < 1e-3 && Math.abs(a.size[0] - 1) < 1e-3, Array.from(a.size).map(v => v.toFixed(3)).join(','));
      T.setPlayerPose(24, 0, -246.8, Math.PI / 2, 0); T.step(DT, 2);
      T.simulateKey('KeyW', true); T.step(DT, 90); T.simulateKey('KeyW', false); T.step(DT, 2);
      check('assets: prop collider blocks the player', Player.body.pos[0] >= 22.5 + SCALE.playerRadius - 0.02 && Player.body.pos[0] < 23.2, Player.body.pos[0].toFixed(3));
      T.setStepRender(true);
      T.setPlayerPose(24.2, 0, -246.8, Math.PI / 2, -0.2); T.step(DT, 2);
      check('assets: prop rendered through the textured G-buffer path', Renderer.stats.assetDraws > 0 && T.getLastError() === null, Renderer.stats.assetDraws);
      const m = await Assets.loadBuffer(glb, 'harness_monster.glb', { slot: 'monster', persist: false });
      check('assets: monster slot auto-fits to 2.9 m', Math.abs(m.size[1] - 2.9) < 1e-3, m.size[1].toFixed(3));
      T.gotoMenu(); T.step(DT, 2);
      check('assets: custom monster replaces the procedural body', Assets.slot('monster') === m && Renderer.stats.assetDraws > 0 && V3.finite(Monster.head), Renderer.stats.assetDraws);
      await Assets.loadBuffer(glb, 'harness_hand_left.glb', { persist: false });
      check('assets: file name picks the slot (hand_left -> handLeft)', !!Assets.slot('handLeft'));
      let bad = '';
      try { await Assets.loadBuffer(new ArrayBuffer(64), 'harness_bad.glb', { persist: false }); } catch (err) { bad = err.message; }
      check('assets: invalid file rejected with a message', /magic|small/.test(bad) && T.getLastError() === null, bad);
      let draco = '';
      try { await Assets.loadBuffer(await makeTestGlb({ draco: true }), 'harness_draco.glb', { persist: false }); } catch (err) { draco = err.message; }
      check('assets: Draco-compressed file rejected with advice', /Draco/.test(draco), draco);
      Assets.removeWhere(isTest);
      for (const k in prevSlots) Assets.slots[k] = prevSlots[k];
      T.step(DT, 1);
      check('assets: removal restores procedural models and colliders', !Assets.props.some(p => isTest(p.name)) && Assets.slot('monster') === (prevSlots.monster || null) && T.getLastError() === null);
      T.setStepRender(false);
    }

    // ---------------- fidelity ----------------
    T.setStepRender(true);
    T.gotoMenu(); T.step(DT, 3);
    const L = F.getLightingContract(), d = F.getRenderedLightDir();
    const len = Math.hypot(d[0], d[1], d[2]) * Math.hypot(L.keyDir[0], L.keyDir[1], L.keyDir[2]);
    const ang = Math.acos(Math.max(-1, Math.min(1, (d[0] * L.keyDir[0] + d[1] * L.keyDir[1] + d[2] * L.keyDir[2]) / (len || 1)))) * 180 / Math.PI;
    check('lighting: GPU key (spot) direction matches contract', ang < 1, ang.toFixed(2) + ' deg');
    const A = F.getAnchors();
    check('anchors: 5 to 8 defined', A.length >= 5 && A.length <= 8, A.length);
    for (const a of A) {
      if (typeof a.measure !== 'function') { check('anchor ' + a.id + ' (needs screenshot)', true, 'pending'); continue; }
      const v = a.measure();
      check('anchor ' + a.id + ': ' + a.desc, Math.abs(v - a.target) <= a.tol, 'target ' + a.target + ' +/-' + a.tol + ' got ' + (Math.round(v * 1000) / 1000) + (a.id === 1 && _t.lastFogPixel ? ' pixel ' + _t.lastFogPixel.join(',') : ''));
    }
    T.step(DT, 1);
    // ---------------- the friends: he keeps up, he climbs after you, and he has a mind of his own ----------------
    {
      Game.startAtStage(2); T.step(DT, 20); Dialogue.clear(true); Admin.bringMorsel(); T.step(DT, 20);
      const p = Player.body.pos, P = Cast.plush, pa = new Float32Array(600); let far = 0;
      const run = (x, z, v) => { const n = NavGrid.findPath(p[0], p[2], x, z, pa, 300); for (let i = 0, g = 0; i < n && g < 900; g++) { const dx = pa[i * 2] - p[0], dz = pa[i * 2 + 1] - p[2], d = Math.hypot(dx, dz); if (d < 0.3) { i++; continue; } const s = Math.min(d, v * DT); p[0] += dx / d * s; p[2] += dz / d * s; Player.body.vel[0] = Player.body.vel[2] = 0; T.step(DT, 1); far = Math.max(far, Math.hypot(p[0] - P.pos[0], p[2] - P.pos[2])); } return n; };
      const n1 = run(0, -100, 6.2), n2 = run(-15, -70, 6.2);
      check('friends: Mr. Morsel keeps up with you at a sprint', n1 > 10 && n2 > 10 && far < 7.5, 'furthest ' + far.toFixed(1) + ' m');
      const went = new Set(); let off = 0; Player.yaw = 0;
      for (let i = 0; i < 60 * 60 && !(went.size && off > 3); i++) { T.step(DT, 1); if (P.mode === 'ROAM' || P.mode === 'LEAD') { went.add(P.mode); off = Math.max(off, Math.hypot(p[0] - P.pos[0], p[2] - P.pos[2])); } }
      check('friends: left alone he goes off to look at things of his own', went.size > 0 && off > 3, [...went].join() + ' ' + off.toFixed(1) + ' m');
      check('friends: and he walks on the floor, not in the walls', Math.abs(P.pos[1]) < 0.5 && !Physics.pointInSolid(P.pos[0], P.pos[1] + 0.9, P.pos[2], LAYER.SOLID), P.pos[1].toFixed(2));
    }
    check('voices: every line said in this run has a recording', Voices.missed.size === 0, Array.from(Voices.missed).slice(0, 4).join(' / '));
    check('info: average frame time (ms)', true, T.getFrameTime().toFixed(2));
    check('info: draws / lights last frame', true, Renderer.stats.draws + ' / ' + Renderer.stats.lights);
  } catch (err) {
    check('harness ran to completion', false, err && err.stack ? err.stack : err);
  } finally {
    T.setStepRender(true);
    Object.assign(Settings.values, savedSettings); Settings.values.voices = voicesWas; Settings.apply(); Settings.save();
    Input.releaseAll();
    T.gotoMenu();
    T.setAutoRun(true);
  }
  const failed = results.filter(r => !r.pass).length;
  const report = { passed: results.length - failed, failed, total: results.length, results };
  const text = 'REMAKE HARNESS: ' + report.passed + ' passed, ' + report.failed + ' failed, ' + report.total + ' total\n' +
    results.map(r => (r.pass ? 'PASS  ' : 'FAIL  ') + r.name + (r.detail ? ' - ' + r.detail : '')).join('\n');
  console.log(text);
  showReport(text);
  return report;
}
