// =====================================================================================
// THE EPXIRTYPE'S EYES: rows of monitors it watches you through. Every screen shows one of the player's face
// pictures (sly, calm, hunger, many - see eyeCanvas):
//   SHUT     a thin blue crescent, the eye closed (nobody is looking)
//   WAKING   it opens: a dilating blue iris in a field of static (you have been noticed)
//   TRACKING a crimson eye ringed with red static (it is watching you right now)
//   SYNCED   every screen in the room a clean white ring at once (it owns this part of the grid - during
//            its hunts and the boss fight)
// Stand in front of a bank and it wakes, then tracks you. While a tracking or synced screen is close by,
// it reaches through the wiring into STARBY: the face goes dark and twitches, static crackles, and it can
// tell the Epxirtype where you are. Smash a screen with a hand to blind it.
// =====================================================================================
// sector, x, y, z, facing yaw (0 = screens face -z), count, spacing, scale
const WATCH_BANKS = [
  [6, -6.6, 5.4, -140.12, 0, 7, 2.2, 1.35],       // station yard: over the arrival lift
  [7, -3.0, 4.2, -215.85, Math.PI, 4, 2.0, 1.0],  // fabrication line: above the far door
  [9, -13.88, 4.4, -268, -Math.PI / 2, 5, 1.8, 1.0],  // sorting hub: west wall
  [10, -8.0, 7.0, -329.85, Math.PI, 9, 2.0, 1.5]  // core vault: the big wall it hunts you from
];
const WATCH_LINES = [
  '(from every screen, softly) ...there you are, Rich.',
  '(the screens flicker, all at once) Smile for me. You always smiled for the children.',
  '(a stolen voice from the monitors) I can see you. I can always see you down here.',
  '(the eyes turn to follow you) Keep walking, Rich. I want to watch you choose a door.'
];
const Watchers = {
  banks: [], hack: 0, assets: null, lineCool: 0, saidN: 0, seenT: 0, tmp: V3.create(), m: M4.create(),
  build() {
    this.banks.length = 0;
    for (const [sector, x, y, z, yaw, count, sp, sc] of WATCH_BANKS) {
      const rx = Math.cos(yaw), rz = -Math.sin(yaw), mons = [];
      for (let i = 0; i < count; i++) mons.push({ pos: V3.create(x + rx * sp * i, y + (i % 2) * 0.12 * sc, z + rz * sp * i), broken: false, phase: i * 0.37 });
      this.banks.push({ sector, yaw, sc, mons, watch: 0, state: 0, fx: -Math.sin(yaw), fz: -Math.cos(yaw) });
    }
  },
  reset() { for (const b of this.banks) { b.watch = 0; b.state = 0; for (const m of b.mons) m.broken = false; } this.hack = 0; this.lineCool = 0; this.saidN = 0; this.seenT = 0; },
  update(dt) {
    if (!Game.isGameplay()) { this.hack = Math.max(0, this.hack - dt * 2); return; }
    const eye = Player.eyePos, hunting = Game.chaseActive || Boss.active || (typeof DeepWorks !== 'undefined' && DeepWorks.vault && DeepWorks.vault.active) || (typeof Monster !== 'undefined' && Monster.state === MSTATE.LINE_OF_SIGHT_CHASE);
    let reach = 0;
    this.lineCool -= dt;
    for (const b of this.banks) {
      if (b.sector !== Streaming.current) { b.watch = 0; b.state = 0; continue; }
      // can any working screen of this bank see you?
      let best = 1e9;
      for (const m of b.mons) {
        if (m.broken) continue;
        const dx = eye[0] - m.pos[0], dz = eye[2] - m.pos[2], d = Math.hypot(dx, dz);
        if (d < 18 && (dx * b.fx + dz * b.fz) / (d || 1) > 0.2) best = Math.min(best, d);
      }
      const sees = best < 18 && !Player.hidden;
      b.watch = sees ? Math.min(6, b.watch + dt) : Math.max(0, b.watch - dt * 1.5);
      b.state = hunting && b.mons.some(m => !m.broken) ? 3 : b.watch > 2.4 ? 2 : b.watch > 0.6 ? 1 : 0;
      if (b.state >= 2 && best < 13) reach = 1;
      // tracking you for long enough: it speaks through the screens, and its attention sharpens the hunt
      if (b.state === 2 && b.watch > 4 && this.lineCool <= 0 && !Dialogue.busy()) {
        this.lineCool = 120; Dialogue.say('SPOOLWRIGHT', WATCH_LINES[this.saidN++ % WATCH_LINES.length], DLG_BARK); sfx('usherGlitch');
        Game.threat = Math.min(1, Game.threat + 0.15);
      }
    }
    // the hijack: Starby goes dark and crackles while a tracking screen is close
    this.hack = reach ? Math.min(1, this.hack + dt * 1.6) : Math.max(0, this.hack - dt * 0.8);
    if (this.hack > 0.5) { this.seenT -= dt; if (this.seenT <= 0) { this.seenT = 0.7 + gameRng() * 0.8; sfx('usherGlitch'); } }
  },
  // the four states' pictures, one each (portrait monitor screens) - the player's own face pictures:
  // shut = sly (the lid down over it), waking = calm, tracking = hunger (the red eye in its ring of teeth),
  // synced = many (every eye at once)
  eyeCanvas(st) {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 160;
    const c = cv.getContext('2d'), W = 128, H = 160;
    c.fillStyle = 'rgb(3,4,9)'; c.fillRect(0, 0, W, H);
    const k = ['sly', 'calm', 'hunger', 'many'][st], im = HarlanTV.img[k];
    if (im) {
      c.drawImage(im, (W - H) / 2, 0, H, H);
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.2;
      if (HarlanTV.red[k]) c.drawImage(HarlanTV.red[k], (W - H) / 2 + 1.5, 0, H, H);
      if (HarlanTV.blue[k]) c.drawImage(HarlanTV.blue[k], (W - H) / 2 - 1.5, 0, H, H);
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    // scanlines
    c.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
    return cv;
  },
  submit(vis) {
    const R = RenderQueue, t = Game.time;
    if (!this.assets && typeof Gear !== 'undefined' && Gear.canvasQuad && Renderer.gl && typeof HarlanTV !== 'undefined' && HarlanTV.ready) this.assets = [0, 1, 2, 3].map(k => Gear.canvasQuad(this.eyeCanvas(k), 'watch-eye-' + k, 1.6, false));
    for (const b of this.banks) {
      if (!vis[b.sector]) continue;
      const sc = b.sc, rx = Math.cos(b.yaw), rz = -Math.sin(b.yaw);
      // the rail they hang from
      const m0 = b.mons[0].pos, m1 = b.mons[b.mons.length - 1].pos;
      V3.set(_wt.a, m0[0] - rx * 0.6 - b.fx * 0.05, m0[1] + 0.52 * sc, m0[2] - rz * 0.6 - b.fz * 0.05); V3.set(_wt.b, m1[0] + rx * 0.6 - b.fx * 0.05, m0[1] + 0.52 * sc, m1[2] + rz * 0.6 - b.fz * 0.05);
      R.segBox(MAT.steel, _wt.a, _wt.b, 0.06);
      for (const m of b.mons) {
        const p = m.pos;
        // bracket, a chunky dark housing, and the screen
        V3.set(_wt.a, p[0] - b.fx * 0.05, m0[1] + 0.52 * sc, p[2] - b.fz * 0.05); V3.set(_wt.b, p[0] - b.fx * 0.05, p[1] + 0.38 * sc, p[2] - b.fz * 0.05);
        R.seg('cylLow', MAT.steel, _wt.a, _wt.b, 0.02);
        let it = R.trs('box', MAT.rubber, p[0] - b.fx * 0.06 * sc, p[1], p[2] - b.fz * 0.06 * sc, b.yaw, 0, 0, 0.58 * sc, 0.72 * sc, 0.16 * sc); if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 1.6; }
        if (m.broken) {
          it = R.trs('box', MAT.screen, p[0] + b.fx * 0.025 * sc, p[1], p[2] + b.fz * 0.025 * sc, b.yaw, 0, 0, 0.48 * sc, 0.6 * sc, 0.01, false);
          if (it && Math.sin(t * 23 + m.phase * 9) > 0.92) { it.emis[0] = 0.8; it.emis[1] = 0.6; it.emis[2] = 0.4; }
          continue;
        }
        // each screen lags its neighbours a little as the state changes, so the eyes ripple along the row
        let st = b.state; if (st === 1 && Math.sin(t * 2 + m.phase * 4) > 0.6) st = 0;
        if (this.assets) {
          M4.compose(this.m, p[0] + b.fx * 0.025 * sc, p[1], p[2] + b.fz * 0.025 * sc, b.yaw, 0, 0, 0.48 * sc, 0.6 * sc, 1);
          const q = AssetQueue.push(this.assets[st], this.m, false);
          if (q) { const k = st === 2 ? 0.75 + 0.25 * Math.sin(t * 9 + m.phase) : 0.85 + 0.15 * Math.sin(t * 31 + m.phase * 7); q.tint[0] = q.tint[1] = q.tint[2] = k; }
        }
      }
    }
  },
  // smash a screen with a hand: it goes dark for good
  handHit(h, o, d, len) {
    for (const b of this.banks) {
      if (b.sector !== Streaming.current) continue;
      for (const m of b.mons) {
        if (m.broken) continue;
        const px = m.pos[0] - o[0], py = m.pos[1] - o[1], pz = m.pos[2] - o[2];
        const tt = clamp(px * d[0] + py * d[1] + pz * d[2], 0, len);
        const qx = px - d[0] * tt, qy = py - d[1] * tt, qz = pz - d[2] * tt, r = 0.38 * b.sc;
        if (qx * qx + qy * qy + qz * qz > r * r) continue;
        m.broken = true; V3.copy(h.pos, m.pos);
        sfx('shatter', m.pos); Particles.burst(m.pos, 26, 'spark'); Particles.burst(m.pos, 12, 'debris');
        if (b.mons.every(q => q.broken)) GrabPack.showHint('THAT BANK IS BLIND NOW - it cannot watch you here');
        return true;
      }
    }
    return false;
  }
};
const _wt = { a: V3.create(), b: V3.create() };
