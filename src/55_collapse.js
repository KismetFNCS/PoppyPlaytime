// =====================================================================================
// THE COLLAPSE: where you lose the GrabPack (the master doc's prologue, the fall, the stretcher, the trauma
// ward and the wake-up). It starts in the mainframe control room (Prologue) when you throw the backup grid.
//   OVERLOAD: Harlan is on the big monitor: he finds you on his backup grid. Mr. Morsel shouts back at him. "Three... two..." - the grid
//     blows, the hydraulic ram under the ceiling shears off and comes down across your cables: both hands are
//     torn off the pack and pinned under it on the rubble, and the floor drops you into the dark.
//     (The control room is never seen again; the wreck of your hands stays there.)
//   STRETCHER: flat on your back, in the hospital wing's corridor. Harlan himself - the screen-headed body - wheels you up the hall. Mr. Morsel
//     runs after you; Harlan seals the link door in his face (three heavy stages) and the pounding fades.
//   THE TRAUMA WARD: the questioning (where is the Omni Hand?), the tray thrown through a monitor (that screen
//     dies), the calm coming back. "Rest." Black.
//   WAKE-UP: you sit up on the operating table with nothing on the rails (GRABPACK: SEVERED). Twenty screens,
//     one dead. Your first words. The vault in the prep room (Ward) holds the PACK 4.0; taking it gives you your
//     hands back, opens the link door and brings Mr. Morsel back.
// Skippable like every scene; plays once per run of the stage (a reload puts everything back).
// =====================================================================================
const COLLAPSE = {
  // the hydraulic ram on its ceiling rail in the control room, across the aisle in front of the terminal; it
  // comes down with its north end (a) low, on your hands
  ram: { a: [17.05, -254.3], b: [17.05, -250.9], r: 0.3, y: 4.62, w: 0.66, e: 0.86, ceil: 5.2 },
  pin: [[17.3, 0.4, -253.05], [17.32, 0.47, -252.25]],          // the wrists of your two old hands, under it
  look: [15.3, 2.95, -252.6],                                   // the big monitor
  path: [[19.7, -246.75], [23.2, -246.75], [23.2, -245.3], [23.2, -236.5], [23.05, -229.6], [22.95, -227.5]],
  doorZ: -241.5,                                                // the gurney past here (Harlan through too): the link door slams behind it
  harlanRoom: [21.9, -227.75],                                  // where he stands over you in the ward
  tray: [25.18, 0.78, -219.12],                                 // the screen the tray goes through (the dead one)
  table: [24.1, 1.42, -227.0],                                  // your eye, sitting up on the operating table
  wake: [24.1, -229.15],                                        // where you stand up
  morsel: [23.2, -246.9]                                        // where Mr. Morsel is left, on the far side of the door
};

const Collapse = {
  phase: '', steps: null, si: 0, st0: false, wt: 0, open: {}, tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(), m: M4.create(),
  fall: 0, fallV: 0, fallen: false, fly: -1, bt: -1, g: null, pound: 0, tray: -1, fadeK: 0, prevInv: false, sparkT: 0,

  reset() {
    this.phase = ''; this.steps = null; this.si = 0; this.st0 = false; this.wt = 0; this.open = {};
    this.fall = 0; this.fallV = 0; this.fallen = false; this.fly = -1; this.bt = -1; this.g = null; this.pound = 0; this.tray = -1; this.fadeK = 0; this.saidHands = false;
    if (typeof HarlanBody !== 'undefined') { HarlanBody.puppet = null; HarlanBody.away = false; HarlanBody.flick = 0; }
  },
  // a scene is running that holds the player (the wake-up hands control back before its last lines)
  holding() { return this.phase !== '' && this.phase !== 'done' && this.phase !== 'awake'; },
  done() { return this.phase === 'done' || this.phase === 'awake'; },

  // ---------------------------------------------------------------- the script, one step at a time
  // a step says its lines and waits for them to finish, waits a while, or waits until something is true;
  // `open` marks a gate the gurney is waiting at
  run(dt) {
    const st = this.steps && this.steps[this.si];
    if (!st) return;
    if (!this.st0) { this.st0 = true; this.wt = 0; if (st.fn) st.fn.call(this); if (st.say) for (const [s, l] of st.say) Dialogue.say(s, l); }
    this.wt += dt;
    const idle = !Dialogue.current && !Dialogue.queue.length;
    const ok = st.say ? idle && this.wt > 0.3 : st.wait !== undefined ? this.wt >= st.wait : st.until ? st.until.call(this) : true;
    if (ok || this.wt > (st.max || 70)) { if (st.open) this.open[st.open] = true; this.si++; this.st0 = false; }
  },

  start() {
    const b = Player.body.pos;
    this.phase = 'overload'; this.si = 0; this.st0 = false; this.open = {};
    this.prevInv = !!Game.invulnerable; Game.invulnerable = true;
    for (const h of GrabPack.hands) GrabPack.dock(h);
    if (typeof HarlanBody !== 'undefined') HarlanBody.away = true;   // he is on the intercom now; his body comes for you in the dark
    Dialogue.clear();
    sfx('klaxon', V3.set(this.tmp, 23, 4.6, -252.6)); sfx('overload', this.tmp);
    const eye = Player.cam.eye, L = COLLAPSE.look;
    Cine.rush(V3.copy(this.tmp2, eye), V3.set(this.tmp, L[0], L[1], L[2]), 0.9);
    const H = 'HARLAN', U = 'USHER', T = 'THIMBLE';
    this.steps = [
      { say: [[U, '(the intercom crackles) Well now. This is a rather interesting turn of events.']] },
      { say: [[T, 'Harlan! I\'d know that crackly voice anywhere! You\'re supposed to be rotting down here with the rest of the junk!']] },
      { say: [[U, 'Rotting? I built the floors you crawl on, little one. I always knew there was a backup grid down here. I just never thought you would be the one clever enough to switch it on.']] },
      { say: [[T, 'We\'re shutting your playground down, Harlan! The factory\'s dead! There\'s nothing left down here for you to experiment on!']] },
      { say: [[U, '(dropping to a whisper) You talk about endings as if you get to write them. Every pipe, every wire, every floor in this place is mine. Forcing a system overload. Three... two...']] },
      { fn() { this.phase = 'boom'; this.bt = -1e-4; }, until() { return this.phase === 'black'; }, max: 8 },
      { fn() { this.blackStart(); }, wait: 1.5 },
      { fn() { sfx('land', Player.body.pos); sfx('crash', Player.body.pos); sfx('heartbeat', null); }, wait: 1.6 },
      { fn() { this.stretcherStart(); },
        say: [[H, 'Look what the collapse dragged into my ward. Broken. Bleeding on my floor. And cut clean off from your precious little toys.'],
              [H, '(he pulls a strap tight) Did you really think you could play the hero without getting your hands dirty? Don\'t close your eyes just yet. We have a great deal of work to do.']], open: 'corner' },
      { until() { return this.g && this.g.seg >= 1; } },
      { say: [[T, '(far behind, echoing down the hall) Harlan! Harlan, you leave him alone! He\'s not one of your experiments!'],
              [H, '(quietly, to himself) Ah. The little one followed. Of course he did.'],
              [H, 'Hold still. This part is going to be loud.']], open: 'door' },
      { fn() { this.g.boost = 1; Dialogue.say(T, '(running, closer) Harlan! Stop! Stop the stretcher!'); }, until() { return this.g.slammed; }, max: 20 },
      { say: [[T, '(behind the steel) Harlan—']] },
      { wait: 1.0 },
      { say: [[H, 'He\'ll tire himself out. They always do. That door is rated for a freight loader. His little fists will give out long before the hinges do.'],
              [H, 'Now. Where were we.']], open: 'park' },
      { until() { return this.g.parked; }, max: 30 },
      // the trauma ward
      { fn() { this.phase = 'room'; this.g.roomT = 0; },
        say: [[H, 'Before we begin, I need you to answer a question. And I need you to be honest with me, because I will know if you are not.'],
              [H, 'The Omni Hand. Where is it?']] },
      { fn() { sfx('heartbeat', null); }, wait: 2.2 },
      { say: [[H, 'Don\'t insult me by playing dead. You were carrying its signature when the collapse pulled you out of the sub-levels. The hand that opens everything. Every lock, every grid, every door.'],
              [H, 'It was in the containment wing, and now it isn\'t, and you are the only thing down here I can\'t account for.'],
              [H, '(the calm cracking) Answer me. Where. Is. The. Omni Hand.']] },
      { fn() { sfx('heartbeat', null); }, wait: 1.4 },
      { fn() { this.tray = 0; }, wait: 1.2 },
      { say: [[H, '(shouting) Do you have any idea what that hand cost me? I built this place from the sub-floor up, and they took it from me. All of it. And the one thing I kept, the one thing that was mine, is gone, and you are going to tell me where it is!']] },
      { wait: 1.3 },
      { fn() { this.g.calm = 1; },
        say: [[H, '(quiet again, almost embarrassed) No. No, that\'s not how this works. Forgive me. I\'ve been awake for a very long time, and I am not at my best.'],
              [H, 'You\'re no good to me dead. And you\'re no good to me unconscious. We\'ll do this properly. The way I was trained.'],
              [H, '(softly, almost kind) Rest. When you wake up, we\'ll try again. And this time, you\'ll have had time to think about your answer.']] },
      { fn() { this.phase = 'out'; this.fadeK = 0; sfx('heartbeat', null); }, wait: 2.6 },
      // waking up
      { fn() { this.wakeStart(); }, wait: 2.4 },
      { fn() { this.wakeLook(); }, wait: 1.8 },
      { say: [[U, '(intercom static) You\'ve lost a litre of blood. Exhaustion, dehydration, contusions, two cracked ribs.']] },
      { fn() { Ward.sync = 1; sfx('usherGlitch', V3.set(this.tmp, 24, 2.4, -219)); sfx('staticBurst', this.tmp); },
        say: [[U, 'Rest assured, you are in excellent hands. Don\'t look so frightened by your empty brackets. I kept your toys safe from the wreckage. Well. Something better than your toys.'],
              [U, 'But if you want to leave this room, it will cost you. Let\'s see how far those soft human fingers can pull you before the dark notices you\'re completely unarmed.']] },
      { wait: 0.8 },
      { say: [['RICH', '(hoarse, barely above a whisper) You talk too much.']] },
      { wait: 1.4 },
      { say: [[U, '(a soft, honestly amused chuckle) There it is. I was wondering how long the silence would last. Good. You\'ll need that. You\'ll need all of it.'],
              [U, 'The prep room is through the east door. What\'s in the vault is yours, if you can get it open.']] },
      { fn() { this.finishWake(); } }
    ];
  },

  // ---------------------------------------------------------------- the pieces of it
  blackStart() {
    this.phase = 'black'; this.fadeK = 1;
    sfx('ventBurst', Player.body.pos); sfx('crateScrape', Player.body.pos);
    // where things are when the lights come back: Mr. Morsel left behind in the corridor, you on a gurney
    this.parkMorsel();
    const w = COLLAPSE.wake;
    V3.set(Player.body.pos, w[0], 0, w[1]); V3.set(Player.body.vel, 0, 0, 0);
  },
  parkMorsel() {
    const P = typeof Cast !== 'undefined' && Cast.plush;
    if (!P) return;
    P.mode = 'REUNION'; P.hidden = true; V3.set(P.pos, COLLAPSE.morsel[0], 0, COLLAPSE.morsel[1]); P.sector = 8; P.yaw = 0; P.walk = 0;
  },
  stretcherStart() {
    this.phase = 'stretcher';
    const p = COLLAPSE.path;
    this.g = { seg: 0, s: 0, v: 0, boost: 0, slammed: false, parked: false, pos: V3.set(V3.create(), p[0][0], 0, p[0][1]), dir: V3.set(V3.create(), 1, 0, 0), roomT: -1, calm: 0 };
    if (typeof HarlanBody !== 'undefined') { HarlanBody.away = false; HarlanBody.puppet = (C, dt) => this.puppetHarlan(C, dt); }
  },
  wakeStart() {
    this.phase = 'wake'; this.fadeK = 1; this.g = null;
    if (typeof HarlanBody !== 'undefined') { HarlanBody.puppet = null; HarlanBody.away = true; }
    Renderer.post.hurt = Math.max(Renderer.post.hurt || 0, 0.8);
    const T = COLLAPSE.table;
    Cine.cut(V3.set(this.tmp, T[0], T[1], T[2]), V3.set(this.tmp2, 24.0, 2.2, -219.2));
    sfx('heartbeat', null);
  },
  wakeLook() {
    // you, on your feet by the table, looking down at the empty rails
    this.phase = 'awake';
    const w = COLLAPSE.wake;
    V3.set(Player.body.pos, w[0], 0, w[1]); V3.set(Player.body.vel, 0, 0, 0);
    Player.yaw = Math.PI; Player.pitch = -0.72; Player.updateCamera(0);
    Cine.release(1.1);
    sfx('shock', Player.body.pos);
    GrabPack.showHint('GRABPACK: SEVERED - no hands on the rails. You are on your own');
  },
  finishWake() {
    this.phase = 'done';
    Game.invulnerable = this.prevInv;
    Ward.scene = 2; Ward.syncT = 2.5;
    UI.setObjective('ESCAPE THE WARD BARE-HANDED - open the vault in the prep room');
    if (typeof Prologue !== 'undefined' && Prologue.on()) Prologue.saveHere(2);
  },
  // the hands come off: both docked hands torn away, flying to where they will lie pinned
  sever() {
    Gear.handsLost = true;
    if (Gear.wheelOpen) Gear.closeWheel(true);
    for (const h of GrabPack.hands) GrabPack.dock(h);
    this.fly = 0;
    const eye = Cine.eye, f = Renderer.camFwd, r = Renderer.camRight, u = Renderer.camUp;
    this.flyFrom = [0, 1].map(s => { const p = V3.copy(V3.create(), eye); V3.addScaled(p, p, f, 0.55); V3.addScaled(p, p, u, -0.32); V3.addScaled(p, p, r, s ? 0.3 : -0.3); return p; });
    sfx('snap', Player.body.pos); sfx('cableArc', Player.body.pos); sfx('shock', Player.body.pos); sfx('hurt', Player.body.pos);
    for (const p of this.flyFrom) Particles.burst(p, 16, 'spark');
    Player.addTrauma(1); Renderer.post.flash = 0.6; Renderer.post.hurt = 1;
  },
  // skip: straight to waking up on the table, everything that happened having happened
  skip() {
    if (!this.holding()) return;
    if (!Gear.handsLost) { Gear.handsLost = true; for (const h of GrabPack.hands) GrabPack.dock(h); }
    this.fall = 1; this.fallen = true; this.fly = -1; this.tray = -1;
    const d = Level.doorById('WL'); if (d) { d.target = 0; d.open = 0; d.locked = true; }
    this.parkMorsel();
    if (typeof HarlanBody !== 'undefined') { HarlanBody.puppet = null; HarlanBody.away = true; HarlanBody.flick = 0; }
    Ward.broken = true; Ward.sync = 0;
    Dialogue.clear(); Cine.stop(); Lights.blackout = 0;
    Renderer.post.fade = Game.fadeIn = 0;
    const w = COLLAPSE.wake;
    V3.set(Player.body.pos, w[0], 0, w[1]); V3.set(Player.body.vel, 0, 0, 0); Player.yaw = Math.PI; Player.pitch = -0.3; Player.updateCamera(0);
    GrabPack.showHint('GRABPACK: SEVERED - no hands on the rails. You are on your own');
    this.steps = null; this.finishWake();
  },

  // ---------------------------------------------------------------- every frame
  // the red warning on the HUD while you have no hands on the rails
  hud(on) {
    if (!this.hudEl) {
      if (!on) return;
      const e = this.hudEl = document.createElement('div');
      e.id = 'severedHud'; e.textContent = 'GRABPACK: SEVERED';
      e.style.cssText = 'position:fixed;left:50%;bottom:16vh;transform:translateX(-50%);z-index:30;font:bold 13px monospace;letter-spacing:0.25em;' +
        'color:rgba(255,70,60,0.95);text-shadow:0 0 8px rgba(255,30,20,0.8);padding:4px 12px;border:1px solid rgba(255,70,60,0.6);background:rgba(30,0,0,0.45);pointer-events:none;display:none';
      document.body.appendChild(e);
    }
    const show = on && Math.sin(Game.time * 5) > -0.35;
    if (this.hudOn !== show) { this.hudOn = show; this.hudEl.style.display = show ? 'block' : 'none'; }
  },
  update(dt) {
    this.hud(!!Gear.handsLost && Game.isGameplay() && !this.holding());
    if (Streaming.current !== 8 || !Game.isGameplay()) return;
    const b = Player.body.pos;
    if (this.phase === '' || this.phase === 'done') { this.ambient(dt); return; }
    this.run(dt);
    // the overload blowing: alarms, the lights stuttering, the ram coming down, your hands, the floor
    if (this.phase === 'overload') { Lights.blackout = Math.sin(Game.time * 23) > 0.6 ? 0.5 : 0; }
    if (this.phase === 'boom') {
      const t0 = this.bt; this.bt += dt; const t = this.bt, at = k => t0 < k && t >= k;
      Lights.blackout = Math.sin(t * 31) > 0.2 ? 0.75 : 0.1;
      if (at(0)) { sfx('blast', V3.set(this.tmp, 19, 4.8, -252.6)); sfx('overload', this.tmp); Cine.shake = 1; Player.addTrauma(0.6); for (let i = 0; i < 4; i++) Particles.burst(V3.set(this.tmp, 16.8 + i * 1.6, 4.9, -253.8 + i * 0.7), 14, 'spark'); Particles.burst(V3.set(this.tmp, 15.4, 2.9, -252.6), 20, 'spark'); }
      if (at(0.12)) Dialogue.say('THIMBLE', '(screaming) The ceiling\'s coming down! Bud, jump!');
      if (at(0.75)) { sfx('creak', V3.set(this.tmp, 17.05, 4.7, -252.6)); sfx('metalHit', this.tmp); this.fallV = 0.01; }
      if (this.fallV > 0 && !this.fallen) {
        this.fallV += dt * 9.8; this.fall = Math.min(1, this.fall + this.fallV * dt / (COLLAPSE.ram.y - COLLAPSE.ram.w));
        if (this.fall >= 1) { this.fallen = true; sfx('crash', V3.set(this.tmp, 17.05, 0.7, -252.6)); sfx('metalHit', this.tmp); Particles.burst(this.tmp, 30, 'debris'); Cine.shake = 1; Player.addTrauma(0.8); this.sever(); Cine.rush(Cine.eye, V3.set(this.tmp2, 17.3, 0.35, -252.65), 0.18); }
      }
      if (at(2.05)) { sfx('collapse', Player.body.pos); Player.addTrauma(1); V3.copy(this.tmp, Cine.eye); this.tmp[1] -= 1.3; Cine.rush(this.tmp, V3.set(this.tmp2, this.tmp[0] + 0.6, this.tmp[1] - 2, this.tmp[2] + 0.2), 0.7); Cine.roll = 0.5; }
      if (t > 2.05) { this.fadeK = Math.min(1, (t - 2.05) / 0.55); }
      if (t > 2.75) { this.phase = 'black'; Lights.blackout = 0; Cine.roll = 0; }
    }
    if (this.fly >= 0) this.fly += dt * 2.6;
    if (this.phase === 'stretcher' || this.phase === 'room') this.updateGurney(dt);
    // the fades: to black and back
    if (this.phase === 'black' || this.phase === 'out') this.fadeK = Math.min(1, this.fadeK + dt * 1.2);
    else if (this.phase === 'stretcher' || this.phase === 'room' || this.phase === 'wake' || this.phase === 'awake') this.fadeK = Math.max(0, this.fadeK - dt * 0.55);
    if (this.phase !== 'overload') Renderer.post.fade = Game.fadeIn = Math.max(Game.fadeIn, this.fadeK);
    if (this.phase === 'wake' || this.phase === 'awake') Renderer.post.hurt = Math.max(Renderer.post.hurt || 0, 0.35 * this.fadeK + 0.25);
    // Harlan over you on the stretcher and in the trauma ward: his navy-and-dark-red tape grade
    if (this.phase === 'stretcher' || this.phase === 'room') Renderer.post.navyWant = 1;
    // the pounding on the far side of the link door, fading as you go
    if (this.pound > 0) {
      const p0 = this.pound; this.pound -= dt;
      if (Math.floor(p0 / 0.62) !== Math.floor(this.pound / 0.62)) sfx('metalHit', V3.set(this.tmp, 23.2, 1.2, -244.6), { vol: clamp(this.pound / 9, 0.15, 1) });
    }
    // the tray, across the room into a screen
    if (this.tray >= 0) {
      const t0 = this.tray; this.tray += dt;
      if (t0 === 0) sfx('crateScrape', V3.set(this.tmp, 22.2, 1.3, -227.4));
      if (t0 < 0.45 && this.tray >= 0.45) {
        const T = COLLAPSE.tray; V3.set(this.tmp, T[0], T[1], T[2]);
        sfx('glassShatter', this.tmp); sfx('shock', this.tmp); sfx('staticBurst', this.tmp); Particles.burst(this.tmp, 24, 'spark'); Particles.burst(this.tmp, 16, 'debris');
        Ward.broken = true; if (typeof HarlanBody !== 'undefined') HarlanBody.flick = 1.4; Player.addTrauma(0.3);
      }
      if (this.tray > 1.2) this.tray = -1;
    }
  },
  // after it: your old hands spitting the odd spark under the ram; one look at them and you know
  ambient(dt) {
    if (!this.fallen) return;
    this.sparkT -= dt;
    if (this.sparkT <= 0) { this.sparkT = 1.2 + gameRng() * 2.5; const p = COLLAPSE.pin[gameRng() < 0.5 ? 0 : 1]; Particles.burst(V3.set(this.tmp, p[0], p[1] + 0.05, p[2] - 0.12), 4, 'spark'); if (V3.distXZ(this.tmp, Player.body.pos) < 7) sfx('shock', this.tmp, { vol: 0.25 }); }
    const b = Player.body.pos;
    if (Ward.flags.pack && !this.saidHands && Math.hypot(b[0] - 17.9, b[2] + 252.6) < 2.2) {
      this.saidHands = true; GrabPack.showHint('YOUR OLD HANDS - pinned under the ram. They are not coming out');
      if (Cast.plush && Cast.plush.mode === 'FOLLOW') Dialogue.say('THIMBLE', '(softly) Your old hands... Don\'t look at them, bud. The new ones are uglier, but they\'re yours now.');
    }
  },

  // the gurney: along the path, waiting at the gates for Harlan to finish what he's saying, fast through the door
  updateGurney(dt) {
    const G = this.g, P = COLLAPSE.path;
    if (!G) return;
    if (this.phase === 'stretcher' && !G.parked) {
      const gate = G.seg === 0 ? 'corner' : G.seg === 1 ? 'door' : G.seg >= 3 ? 'park' : null;
      const a = P[G.seg], bb = P[G.seg + 1], len = Math.hypot(bb[0] - a[0], bb[1] - a[1]);
      const left = len - G.s, waiting = gate && !this.open[gate];
      const want = G.boost ? 1.75 : waiting ? Math.min(0.75, Math.max(0, left - 0.4) * 0.9) : 0.85;
      G.v = damp(G.v, want, G.boost ? 2.5 : 1.6, dt);
      G.s += G.v * dt;
      if (G.s >= len) {
        if (G.seg + 1 >= P.length - 1) { G.s = len; G.parked = true; G.v = 0; }
        else { G.s -= len; G.seg++; }
      }
      const A = P[G.seg], B = P[G.seg + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
      const k = Math.min(1, G.s / L);
      V3.set(G.pos, A[0] + (B[0] - A[0]) * k, 0, A[1] + (B[1] - A[1]) * k);
      // the heading turns smoothly round the corners
      const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L;
      G.dir[0] = damp(G.dir[0], dx, 5, dt); G.dir[2] = damp(G.dir[2], dz, 5, dt); V3.normalize(G.dir, G.dir);
      if (G.boost && G.seg >= 2 && G.seg <= 3 && G.pos[2] > COLLAPSE.doorZ && !G.slammed) {
        G.slammed = true; G.boost = 0;
        const d = Level.doorById('WL'); if (d) { Doors.setOpen('WL', false, true); d.locked = true; }
        for (const [k2, dl] of [[0, 0], [1, 0.3], [2, 0.6]]) setTimeout(() => { if (this.phase === 'stretcher') { sfx('piston', V3.set(this.tmp3, 23.2, 1.5, -244.35)); sfx('doorSlam', this.tmp3); Cine.shake = Math.max(Cine.shake, 0.35 + k2 * 0.15); } }, dl * 1000);
        this.pound = 9;
      }
      // the wheels squeak; the ceiling goes by
      if (G.v > 0.2 && Math.sin(Game.time * 9) > 0.995) sfx('creak', G.pos, { vol: 0.3 });
    }
    // the camera: your head on the pillow end, looking up and back at him
    const d = G.dir, head = V3.set(this.tmp, G.pos[0] - d[0] * 0.72, 1.08 + Math.sin(Game.time * 7.3) * 0.006 * Math.min(1, G.v), G.pos[2] - d[2] * 0.72);
    // what you are looking at: him (his screen), or the set the tray is flying into; the eyes follow, never snap
    const C = typeof HarlanBody !== 'undefined' && HarlanBody.C, T = COLLAPSE.tray;
    if (this.tray >= 0 && this.tray < 1.0) V3.set(this.tmp2, T[0], T[1] + 0.25, T[2]);
    else if (C) V3.set(this.tmp2, C.pos[0], 1.86, C.pos[2]); else V3.set(this.tmp2, head[0] - d[0] * 1.5, 2.2, head[2] - d[2] * 1.5);
    if (!G.look) G.look = V3.copy(V3.create(), this.tmp2);
    const k = Math.min(1, dt * (this.tray >= 0 && this.tray < 0.5 ? 9 : 4));
    for (let i = 0; i < 3; i++) G.look[i] += (this.tmp2[i] - G.look[i]) * k;
    Cine.cut(head, G.look);
  },
  // Harlan pushing (behind your head), then standing over you, then turning on the screens
  puppetHarlan(C, dt) {
    const G = this.g;
    if (!G) return;
    C.sector = 8; C.down = 0; C.lunge = 0; C.twitch = Math.max(0, (C.twitch || 0) - dt);
    HarlanBody.flick = Math.max(0, (HarlanBody.flick || 0) - dt);
    let tx, tz, face;
    if (this.phase === 'stretcher') {
      tx = G.pos[0] - G.dir[0] * 1.5; tz = G.pos[2] - G.dir[2] * 1.5; face = Math.atan2(-G.dir[0], -G.dir[2]);
      V3.set(C.pos, tx, 0, tz); C.speed = G.v; C.run = G.boost ? 0.4 : 0;
    } else {
      const R = COLLAPSE.harlanRoom; tx = R[0]; tz = R[1];
      const dx = tx - C.pos[0], dz = tz - C.pos[2], dd = Math.hypot(dx, dz);
      if (dd > 0.03) { const st = Math.min(dd, dt * 0.9); C.pos[0] += dx / dd * st; C.pos[2] += dz / dd * st; C.speed = 0.9; } else C.speed = 0;
      // toward you; toward the screens while he throws
      face = this.tray >= 0 && this.tray < 1.0 ? Math.PI : -Math.PI / 2;
      C.run = 0;
    }
    C.yaw += wrapAngle(face - C.yaw) * Math.min(1, dt * 6);
    C.ph = (C.ph || 0) + dt * (1.2 + C.speed * 4.2);
    C.head = damp(C.head || 0, this.phase === 'room' ? 0.15 : 0, 3, dt);
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    if (!vis[8]) return;
    const R = RenderQueue, K = COLLAPSE.ram;
    // the hydraulic ram: under the ceiling on its brackets, then falling, then lying on the rubble (and your hands)
    if (Player.body.pos[2] > -249.4 && !this.holding()) { /* (the control room is sealed off: nothing of it shows from outside) */ }
    else {
    const f = this.fall, e = f * f * (3 - 2 * f), A = K.a, B = K.b;
    const ya = K.y + (K.w - K.y) * e, yb = K.y + (K.e - K.y) * e, tilt = Math.sin(Math.min(1, f * 1.4) * Math.PI) * 0.15;
    const dx = B[0] - A[0], dz = B[1] - A[1], len = Math.hypot(dx, dz) || 1, ux = dx / len, uz = dz / len, px = -uz, pz = ux, yaw = Math.atan2(-uz, ux);
    V3.set(this.tmp, A[0] + px * tilt, ya, A[1] + pz * tilt); V3.set(this.tmp2, B[0] - px * tilt * 0.4, yb, B[1] - pz * tilt * 0.4);
    R.seg('cyl', MAT.steel, this.tmp, this.tmp2, K.r, true);
    // its hazard collars and end caps
    for (const u of [0.06, 0.32, 0.68, 0.94]) {
      V3.lerp(this.tmp3, this.tmp, this.tmp2, u); const a = V3.copy(V3.create(), this.tmp3); a[0] -= ux * 0.05; a[2] -= uz * 0.05; const b2 = V3.copy(V3.create(), this.tmp3); b2[0] += ux * 0.05; b2[2] += uz * 0.05;
      R.seg('cyl', u === 0.06 || u === 0.94 ? MAT.rustIron : MAT.hazard, a, b2, K.r + 0.02, false);
    }
    // the ceiling brackets it hangs from (sheared and hanging once it has come down)
    for (const u of [0.1, 0.5, 0.9]) {
      const x = A[0] + dx * u, z = A[1] + dz * u;
      if (!this.fallen) R.trs('box', MAT.rustIron, x, K.ceil - 0.3, z, yaw, 0, 0, 0.12, 0.6, 0.5, false);
      else R.trs('box', MAT.rustIron, x, K.ceil - 0.12, z, yaw, 0, 0.3, 0.12, 0.2, 0.5, false);
    }
    }
    // your old hands: flying off the rails, then pinned
    const BL = typeof Models !== 'undefined' && Models.glove ? Models.glove('BLUE', 0.35) : null, RD = typeof Models !== 'undefined' && Models.glove ? Models.glove('ROSE', 0.55) : null;
    if (this.fly >= 0 || this.fallen) {
      const k = this.fly < 0 ? 1 : Math.min(1, this.fly);
      for (let s = 0; s < 2; s++) {
        const A = s ? RD : BL, pin = COLLAPSE.pin[s];
        const to = V3.set(this.tmp3, pin[0], pin[1], pin[2]);
        let pos = to;
        if (k < 1 && this.flyFrom) { pos = V3.lerp(V3.create(), this.flyFrom[s], to, k * k); pos[1] += Math.sin(k * Math.PI) * 0.35; }
        // lying palm down, fingers out from under the ram (a little twist each); spinning while they fly
        const sp = (1 - k) * 7 * (s ? 1 : -1), yaw = Math.PI / 2 + (s ? 0.35 : -0.25) + sp;
        const fx = Math.sin(yaw), fz = Math.cos(yaw), F = V3.set(V3.create(), fx, 0, fz), U = V3.set(V3.create(), 0, 1, 0), Rr = V3.cross(V3.create(), U, F);
        if (A) {
          basisMatrix(this.m, pos, Rr, U, F, 1, 1, 1);
          const it = AssetQueue.push(A, this.m, true);
          if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 0.62; }
        } else R.trs('box', s ? MAT.paint : MAT.paintMetal, pos[0] + 0.12, pos[1], pos[2], yaw, 0, 0, 0.14, 0.06, 0.26, true);
        // the torn cable, out of the back of each wrist
        if (k >= 1) { V3.set(this.tmp, pin[0] - 0.08, pin[1] + 0.02, pin[2] - 0.05); V3.set(this.tmp2, pin[0] - 0.34, pin[1] + 0.04, pin[2] - 0.12); R.seg('cyl', MAT.rubber, this.tmp, this.tmp2, 0.018, false); }
      }
    }
    // the gurney (and the tray he throws)
    const G = this.g;
    if (G && (this.phase === 'stretcher' || this.phase === 'room' || this.phase === 'out')) {
      const yaw = Math.atan2(G.dir[0], G.dir[2]), c = G.pos;
      R.trs('box', MAT.steel, c[0], 0.78, c[2], yaw, 0, 0, 0.68, 0.05, 1.95, true);
      const mt = R.trs('box', MAT.clothCream, c[0], 0.86, c[2], yaw, 0, 0, 0.62, 0.1, 1.86, false); if (mt) { mt.tint[0] = 0.8; mt.tint[1] = 0.78; mt.tint[2] = 0.72; }
      const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);
      for (const sd of [-1, 1]) R.trs('box', MAT.steel, c[0] + rx * sd * 0.36, 1.0, c[2] + rz * sd * 0.36, yaw, 0, 0, 0.03, 0.03, 1.5, false);
      for (const a of [-0.85, 0.85]) for (const sd of [-1, 1]) {
        const x = c[0] + fx * a + rx * sd * 0.28, z = c[2] + fz * a + rz * sd * 0.28;
        R.trs('box', MAT.steel, x, 0.42, z, yaw, 0, 0, 0.035, 0.72, 0.035, false);
        R.trs('sphereLow', MAT.rubber, x, 0.07, z, 0, 0, 0, 0.07, 0.07, 0.07, false);
      }
      for (const a of [-0.35, 0.2, 0.7]) { const st = R.trs('box', MAT.rubber, c[0] + fx * a, 0.93, c[2] + fz * a, yaw, 0, 0, 0.66, 0.025, 0.07, false); if (st) st.tint[0] = st.tint[1] = st.tint[2] = 0.3; }
    }
    if (this.tray >= 0 && this.tray < 0.45) {
      const k = this.tray / 0.45, T = COLLAPSE.tray, H = COLLAPSE.harlanRoom;
      const x = H[0] + 0.3 + (T[0] - H[0] - 0.3) * k, y = 1.35 + (T[1] - 1.35) * k + Math.sin(k * Math.PI) * 0.6, z = H[1] + 0.3 + (T[2] - H[1] - 0.3) * k;
      R.trs('box', MAT.steel, x, y, z, k * 9, k * 3, 0, 0.46, 0.025, 0.32, true);
    }
  }
};
