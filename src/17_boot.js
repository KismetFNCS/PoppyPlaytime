// =====================================================================================
// BOOT: main loop, error resilience, resize/DPI, input wiring, lifecycle.
// =====================================================================================

let frameBad = 0, lastT = 0, autoRun = true, frameCount = 0, lastError = null;
const frameMs = new Float32Array(120);

function fatal(err) {
  lastError = String(err && err.stack ? err.stack : err);
  const el = document.getElementById('fatal');
  el.style.display = 'block';
  el.textContent = 'POSIE PLAYWRIGHT hit an error and stopped the tape:\n\n' + lastError;
}
window.onerror = function (msg, src, line) { if (!lastError) lastError = msg + ' @ ' + line; return false; };

// Protocol entry points
function resetGame() { Game.resetGame(); }

function update(dt) {
  if (Input.justPressed.has('KeyM') && !Game.isGameplay()) Game.toggleMute();
  HANDLERS[state].update(dt * (typeof Admin !== 'undefined' ? Admin.timeScale : 1));
  DebugOverlay.update(dt);
  FidelityOverlay.update(dt);
  Input.endFrame();
}

function render() {
  Game.render();
}

// VSync on: frames follow the display (requestAnimationFrame). Off: frames are scheduled as soon as the
// browser allows, up to the frame-rate limit.
let lastFrameAt = 0;
function scheduleFrame() {
  if (Settings.values.vsync || document.hidden) requestAnimationFrame(frame);
  else setTimeout(() => frame(performance.now()), 0);
}
// the FPS counter (top right, GRAPHICS > TOGGLE FPS COUNTER): real frames drawn, refreshed twice a second
let fpsFrames = 0, fpsAt = 0, fpsEl = null, fpsShown = '';
function countFps(now) {
  fpsFrames++;
  if (now - fpsAt < 500) return;
  const fps = Math.round(fpsFrames * 1000 / (now - fpsAt)); fpsFrames = 0; fpsAt = now;
  fpsEl = fpsEl || document.getElementById('hudFps');
  if (!fpsEl) return;
  const txt = Settings.values.fpsCounter ? 'FPS ' + fps : '';
  if (txt !== fpsShown) { fpsShown = txt; fpsEl.textContent = txt; fpsEl.classList.toggle('on', !!txt); }
}
// DYNAMIC RESOLUTION (GRAPHICS > DYNAMIC RESOLUTION, on by default): when the graphics card can't keep up
// (frames come slower than the target while the game's own work per frame is quick), the 3D image is drawn a
// step smaller - down to 60 % - and it steps back up once there is room again. The HUD stays sharp.
let dynEma = 16.7, dynCpu = 2, dynAt = 0, dynGood = 0;
let dynSlow = 0;
const AUTO_Q_KEYS = ['shadowQuality', 'postProcessing', 'vfxQuality', 'viewDistance'], AUTO_Q_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'EPIC'];
function autoQualityStep() {
  const V = Settings.values;
  let best = null, bi = 1;
  for (const k of AUTO_Q_KEYS) { const i = AUTO_Q_LEVELS.indexOf(V[k]); if (i > bi) { bi = i; best = k; } }
  if (!best) return false;
  V[best] = AUTO_Q_LEVELS[bi - 1]; Settings.apply();
  console.log('[perf] auto quality: ' + best + ' -> ' + V[best]);
  return true;
}
function dynRes(now, dtMs, cpuMs) {
  dynEma += (Math.min(100, dtMs) - dynEma) * 0.06; dynCpu += (cpuMs - dynCpu) * 0.06;
  if (now - dynAt < 1000) return;
  dynAt = now;
  const on = Settings.values.dynRes !== false && typeof Game !== 'undefined' && Game.isGameplay && Game.isGameplay();
  const cur = Renderer.dynScale || 1;
  if (!on) { if (cur !== 1) { Renderer.dynScale = 1; Renderer.allocTargets(); } dynGood = 0; return; }
  const target = Math.max(1000 / 58, Settings.frameBudget());
  // still slow with the resolution already down (or held up by the CPU, where fewer pixels do not help): one
  // notch off the heaviest of shadows, post-processing, effects and view distance, never below MEDIUM (not
  // written to the saved settings unless the player saves a change of their own)
  const floor = 0.5;
  if (dynEma > target * 1.25 && (cur <= floor + 1e-3 || dynCpu >= dynEma * 0.7)) { if (++dynSlow >= 3) { dynSlow = 0; autoQualityStep(); } }
  else dynSlow = 0;
  if (dynEma > target * 1.18 && dynCpu < dynEma * 0.7 && cur > floor) { Renderer.dynScale = Math.max(floor, +(cur - 0.1).toFixed(2)); Renderer.allocTargets(); dynGood = 0; }
  else if (dynEma < target * 1.04 && cur < 1) { if (++dynGood >= 4) { Renderer.dynScale = Math.min(1, +(cur + 0.05).toFixed(2)); Renderer.allocTargets(); dynGood = 0; } }
  else dynGood = 0;
}
function frame(now) {
  scheduleFrame();
  const budget = Settings.frameBudget();
  // (the limit allows a frame that comes a little early: a display whose frames wobble by a millisecond around
  // the limit would otherwise drop every other one)
  if (budget > 0 && now - lastFrameAt < budget * 0.8) return;
  lastFrameAt = now;
  countFps(now);
  let dt = (now - lastT) / 1000;
  lastT = now;
  if (dt > 0.1) dt = 0.1;
  if (dt < 0) dt = 0;
  const t0 = performance.now();
  try {
    if (typeof Audio !== 'undefined' && Audio.ctx) Audio.watch(dt);
    if (!Loader.done) Loader.step();
    // (behind the black loading screen the level is drawn but its clock stands still)
    if (Entering.hold()) Input.endFrame(); else if (autoRun && !Renderer.lost) { Guard.check(); update(dt); Guard.check(); }
    if (!Renderer.lost) render();
    frameBad = 0;
  } catch (err) {
    // one bad frame is skipped. A second of nothing else lets go of the scene; five of them, and there is nothing to
    // be done but say so (while it is still loading: at once)
    if (!Loader.done) fatal(err);
    else { Input.endFrame(); Guard.note('frame', err); frameBad++; if (frameBad === 60) Guard.release('frame', null); if (frameBad > 300) fatal(err); }
  }
  frameMs[frameCount % frameMs.length] = performance.now() - t0;
  frameCount++;
  dynRes(now, dt * 1000, frameMs[(frameCount - 1) % frameMs.length]);
}

function resize() {
  const c = document.getElementById('game');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  Renderer.resize(c.clientWidth || innerWidth, c.clientHeight || innerHeight, dpr);
}

function init() {
  const canvas = document.getElementById('game');
  Settings.load();
  if (Settings.values.quality === 'MOBILE') SDF.resMul = 0.62;
  UI.init();
  VHS.init();
  FidelityOverlay.init();
  initAssetInput();
  Pip.init();
  Dialogue.init();
  buildPrimitives();
  CableMesh.init();
  RenderQueue.init();
  Renderer.setQuality(Settings.values.quality);
  Renderer.init(canvas);
  resize();
  Game.init();
  // input wiring
  Input.detectDevice();
  window.addEventListener('keydown', Input.onKeyDown);
  window.addEventListener('keyup', Input.onKeyUp);
  canvas.addEventListener('pointerdown', e => { Input.onPointer(e); if (e.pointerType !== 'touch') Input.onMouseDown(e); });
  window.addEventListener('pointerup', e => { Input.onPointer(e); if (e.pointerType !== 'touch') Input.onMouseUp(e); });
  window.addEventListener('pointermove', e => { Input.onPointer(e); if (e.pointerType !== 'touch') Input.onMouseMove(e); });
  window.addEventListener('pointercancel', e => Input.onPointer(e));
  document.getElementById('touchStick').addEventListener('pointerdown', e => { e.preventDefault(); Input.onPointer(e); });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('pointerlockchange', () => {
    Input.locked = document.pointerLockElement === canvas;
    // a lock that lands after you have already paused (it is granted a moment after it is asked for) would
    // swallow every click on the pause screen: hand it straight back
    if (Input.locked && !Game.isGameplay()) { Input.exitLock(); return; }
    if (!Input.locked && Game.isGameplay() && !Input.touchActive && autoRun) Game.uiAction('pause');
  });
  window.addEventListener('blur', () => { Input.releaseAll(); if (Game.isGameplay() && autoRun) Game.uiAction('pause'); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { Input.releaseAll(); if (Game.isGameplay() && autoRun) Game.uiAction('pause'); if (Audio.ctx) Audio.ctx.suspend(); }
    else if (Audio.ctx && Audio.ctx.state !== 'closed') Audio.ctx.resume().catch(() => {});
  });
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
}

// every part of the game, each in its own net (see GUARD)
function guardAll() {
  Guard.arm([['Admin', Admin], ['Guests', Guests], ['Ambush', Ambush], ['Bat', Bat], ['BatWork', BatWork], ['Sightings', Sightings], ['CrawlVents', CrawlVents], ['BetterPlace', BetterPlace], ['Bigs', Bigs], ['Boss', Boss], ['Buddy', Buddy], ['CableCar', CableCar], ['Cages', Cages], ['Cast', Cast], ['Chapter', Chapter], ['Cine', Cine], ['Climb', Climb], ['Collapse', Collapse], ['Companion', Companion], ['Control', Control], ['Dialogue', Dialogue], ['Doors', Doors], ['Dread', Dread], ['Dress', Dress], ['Drill', Drill], ['ElementKit', ElementKit], ['Ending', Ending], ['Escape', Escape], ['Express', Express], ['FailTape', FailTape], ['FinaleArt', FinaleArt], ['Flares', Flares], ['Foley', Foley], ['Gait', Gait], ['Gear', Gear], ['Gel', Gel], ['HandWork', HandWork], ['HarlanHost', HarlanHost], ['HarlanTV', HarlanTV], ['Injector', Injector], ['Inventory', Inventory], ['LeftHand', LeftHand], ['Lens', Lens], ['Lights', Lights], ['LostPack', LostPack], ['LowerLab', LowerLab], ['MenuTheme', MenuTheme], ['Models', Models], ['Morsel', Morsel], ['Particles', Particles], ['Pip', Pip], ['Plush', Plush], ['Posie', Posie], ['PowerCell', PowerCell], ['ProtoSounds', ProtoSounds], ['Puzzles', Puzzles], ['Reactor', Reactor], ['Ruin', Ruin], ['Squeeze', Squeeze], ['StarbyFace', StarbyFace], ['Steam', Steam], ['Streaming', Streaming], ['Triggers', Triggers], ['Upgrades', Upgrades], ['VHS', VHS], ['Vaults', Vaults], ['Ward', Ward], ['GrabPack', GrabPack], ['Monster', Monster]]);
}

function boot() {
  try {
    init();
    guardAll();
  } catch (err) {
    fatal(err);
    return;
  }
  setState(STATE.BOOT_LOADING);
  lastT = performance.now();
  requestAnimationFrame(frame);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
