// =====================================================================================
// ADMIN PANEL (for the developer / owner of this copy)
//   A small ADMIN button sits under the sound button. Click it to open the panel (the game pauses while it is
//   open). Hide the button from the panel; press ' (the apostrophe key - the easy one on a Chromebook), F9 or
//   Ctrl+Shift+A at any time to bring it back - or to hide it again. On a phone: Settings > Interface > ADMIN
//   BUTTON shows it again. Whether the button shows is remembered in this browser only.
//   Toggles: god mode, noclip flying, super speed, infinite cable, no hand cooldown, freeze every monster, hide
//   the HUD, hide your hands, full bright, a readout of where you are, skip every cutscene, skip every VHS tape
//   (that one is remembered in this browser). A game speed picker (a quarter speed to double).
//   Buttons: skip the cutscene now, skip the VHS tape now, unlock every hand and item, heal,
//   open every door, solve the puzzles in this area, stun the Epxirtype, beat the current boss, reveal every
//   secret, jump to any level or to a scene inside one, go to this level's way out, checkpoint where you stand,
//   back to the last checkpoint, bring Mr. Morsel to you, and try the death screen.
//   Colours: panel #241838, hover #3a2660, border #5c3f99, active #6a2fd0, hint #8a7aa6, accent #9b6bff,
//   section #9b8bb8, title #c9a8ff, button text #e9d7ff.
// =====================================================================================
const ADMIN_LEVELS = [
  [0, 'The Ward (opening)'], [1, 'A Better Place'], [2, 'The Production Floor'], [3, 'The Lower Lab Corridors'],
  [4, 'The Core Reactor'], [5, 'Sunnyside Home']
];
// ADMIN > SCENES: a point inside a level (the level, then what to do once it is built)
const ADMIN_SCENES = [
  ['ward', 'The opening: system control room (the overload)', 0, null],
  ['lp_ward', 'The Ward: no GrabPack (find out where it went)', 0, 'ward'],
  ['lp_drawer', 'The Ward: drawer 5 (getting your GrabPack back)', 0, 'drawer'],
  ['hh_station', 'The Ward: the cable-car station (Harlan is taken, into Starby)', 0, 'station'],
  ['ll_booth', 'The Lower Lab: the man behind the glass (interrogation)', 3, 'booth'],
  ['ll_taken', 'The Lower Lab: the Prototype takes Prewitt', 3, 'taken'],
  ['ll_capsule', 'The Lower Lab: the capsule trap', 3, 'capsule'],
  ['ll_over', 'The Lower Lab: the overcharge (cutscene)', 3, 'over'],
  ['ll_fit', 'The Lower Lab: the corridor, after (the Prototype unstable)', 3, 'fit'],
  ['rx_meet', 'Core Reactor: arriving with Harlan in Starby', 4, null],
  ['rx_bay', 'Core Reactor: the bay powered, choosing the body', 4, 'bay'],
  ['rx_rig', 'Core Reactor: wiring Starby to the console', 4, 'rig'],
  ['rx_transfer', 'Core Reactor: the transfer (cutscene)', 4, 'transfer'],
  ['rx_after', 'Core Reactor: after the transfer', 4, 'after'],
  ['cg_snatch', 'Sunnyside Home: off the lift (Harlan\'s betrayal, then Mr. Morsel is taken)', 5, null],
  ['hh_betray', 'Sunnyside Home: Harlan turns on you, and Oliver kills him', 5, 'betray'],
  ['cg_cages', 'Sunnyside Home: the cages (Mr. Morsel\'s death)', 5, 'cages'],
  ['cg_after', 'Sunnyside Home: after Mr. Morsel', 5, 'after'],
  ['es_winch', 'Sunnyside Home: the winches (free your friends)', 5, 'winch'],
  ['es_free', 'Sunnyside Home: Hugsley\'s lock and Lovey\'s bars', 5, 'free'],
  ['es_station', 'The Sunnyside Express: the station', 5, 'station'],
  ['es_chase', 'The Sunnyside Express: the chase', 5, 'chase'],
  ['es_aboard', 'The Sunnyside Express: he is aboard', 5, 'aboard'],
  ['en_crash', 'The end: after the crash, back in the Core', 4, 'crash'],
  ['en_climb', 'The end: he comes up through the floor (the climb)', 4, 'climb'],
  ['en_magnet', 'The end: halfway up the climb (the girder)', 4, 'magnet'],
  ['en_platform', 'The end: the last magnet plate, and he takes you', 4, 'platform'],
  ['en_doses', 'The end: the three doses', 4, 'doses'],
  ['en_fall', 'The end: the fall', 5, 'fall'],
  ['en_court', 'The end: Oliver, in the courtyard', 5, 'court'],
  ['en_out', 'The end: Posie drags you out', 5, 'out'],
  ['en_wake', 'The end: waking up', 5, 'wake'],
  ['en_mirror', 'The end: the mirror on the wall', 5, 'mirror']
];
const Admin = {
  god: false, noclip: false, speed: false, infCable: false, noCool: false, freeze: false, still: false, hideHud: false, skipScenes: false, skipTapes: false,
  hideHands: false, bright: false, showPos: false, posEl: null, posT: 0,
  timeScale: 1, open: false, pausedByMe: false, btn: null, panel: null, base: null, vy: 0,

  // the panel is the owner's alone: until the owner's code has been typed in on this browser there is no button and the keys
  // only ask for it. (The code itself is not in here, just what it boils down to.)
  OWNER: '1xwhunj19ux',
  boil(s) {
    let a = 0xdeadbeef ^ 77, b = 0x41c6ce57 ^ 77;
    for (let r = 0; r < 20000; r++) {
      for (let i = 0; i < s.length; i++) { const h = s.charCodeAt(i) + r % 251; a = Math.imul(a ^ h, 2654435761); b = Math.imul(b ^ h, 1597334677); }
      a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    }
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  },
  owner() { if (this.mine === undefined) { try { this.mine = this.boil(localStorage.getItem('ownerCode') || '') === this.OWNER; } catch (e) { this.mine = false; } } return this.mine; },
  // the box that asks for the code
  ask() {
    if (this.box) { this.unask(); return; }
    const d = this.box = document.createElement('form'); d.id = 'adminAsk';
    d.innerHTML = '<label><b>OWNER CODE</b> <input type="password" autocomplete="off" maxlength="16" spellcheck="false"></label><button>UNLOCK</button>';
    const inp = d.querySelector('input'); for (const ev of ['keydown', 'keyup', 'pointerdown', 'mousedown', 'click']) d.addEventListener(ev, e => { e.stopPropagation(); if (e.key === 'Escape') this.unask(); });
    d.addEventListener('submit', e => {
      e.preventDefault(); const c = inp.value.trim().toUpperCase();
      if (this.boil(c) !== this.OWNER) { inp.value = ''; d.querySelector('b').textContent = 'WRONG CODE'; return; }
      this.mine = true; try { localStorage.setItem('ownerCode', c); } catch (er) { /* private mode */ }
      this.unask(); this.showButton(true); this.show();
    });
    document.body.appendChild(d); Input.exitLock(); if (Game.isGameplay()) { Game.uiAction('pause'); this.askPaused = true; } inp.focus();
  },
  unask() { if (this.box) { this.box.remove(); this.box = null; } if (this.askPaused && !this.mine && state === STATE.PAUSED) Game.uiAction('resume'); this.pausedByMe = this.pausedByMe || this.askPaused && this.mine; this.askPaused = false; },
  init() {
    if (this.btn) return;
    try { this.skipTapes = localStorage.getItem('adminSkipTapes') === '1'; } catch (e) { /* private mode */ }
    this.base = { walk: FEEL.walkSpeed, sprint: FEEL.sprintSpeed, crouch: FEEL.crouchSpeed, cable: FEEL.cableMax };
    const st = document.createElement('style');
    st.textContent = `
      #adminBtn { position: fixed; right: 2vw; top: calc(2vh + 56px); z-index: 60; padding: 6px 10px; font: 12px monospace; letter-spacing: 0.1em;
        background: rgba(20,10,30,0.85); color: #e9d7ff; border: 1px solid #9b6bff; cursor: pointer; }
      #adminBtn.on { background: #6a2fd0; color: #fff; }
      #adminPanel { position: fixed; right: 2vw; top: calc(2vh + 92px); z-index: 61; width: min(340px, 92vw); max-height: 78vh; overflow-y: auto;
        background: rgba(12,8,20,0.94); color: #eee; border: 1px solid #9b6bff; font: 12px monospace; padding: 10px; display: none; box-shadow: 0 0 24px rgba(120,60,255,0.35); }
      #adminAsk { position: fixed; left: 50%; top: 40%; transform: translate(-50%, -50%); z-index: 90; display: flex; gap: 8px; align-items: center; padding: 14px 16px; font: 13px monospace; background: rgba(12,8,20,0.96); color: #eee; border: 1px solid #9b6bff; }
      #adminAsk input { width: 130px; margin-left: 8px; padding: 6px; font: 14px monospace; letter-spacing: 0.15em; text-transform: uppercase; background: #241838; color: #eee; border: 1px solid #5c3f99; }
      #adminAsk button { padding: 7px 10px; font: 12px monospace; background: #6a2fd0; color: #fff; border: 0; cursor: pointer; }
      #adminPanel .pick { display: grid; grid-template-columns: 1fr 1fr; gap: 0 4px; }
      #adminPanel h3 { margin: 0 0 6px; font-size: 13px; color: #c9a8ff; letter-spacing: 0.15em; }
      #adminPanel .sec { margin: 10px 0 4px; color: #9b8bb8; font-size: 11px; letter-spacing: 0.12em; }
      #adminPanel label { display: flex; align-items: center; gap: 8px; padding: 3px 0; cursor: pointer; }
      #adminPanel button { display: block; width: 100%; margin: 3px 0; padding: 6px; font: 12px monospace; background: #241838; color: #eee; border: 1px solid #5c3f99; cursor: pointer; text-align: left; }
      #adminPanel button:hover { background: #3a2660; }
      #adminPanel select { width: 100%; font: 12px monospace; background: #241838; color: #eee; border: 1px solid #5c3f99; padding: 4px; }
      #adminPanel .hint { color: #8a7aa6; font-size: 11px; margin-top: 8px; line-height: 1.4; }`;
    document.head.appendChild(st);
    const b = this.btn = document.createElement('button');
    b.id = 'adminBtn'; b.textContent = 'ADMIN'; b.title = "Admin panel (' or F9 shows / hides this button)";
    b.addEventListener('click', e => { e.stopPropagation(); this.toggle(); });
    document.body.appendChild(b);
    const p = this.panel = document.createElement('div');
    p.id = 'adminPanel';
    const tog = (key, label) => `<label><input type="checkbox" data-k="${key}"> ${label}</label>`;
    const act = (a, label) => `<button data-a="${a}">${label}</button>`;
    p.innerHTML = '<h3>ADMIN PANEL</h3>' +
      '<div class="sec">CHEATS</div>' +
      tog('god', 'God mode (nothing can hurt or catch you; bosses and monsters stay where they are and never come for you, but you can still hit and beat them)') + tog('noclip', 'Noclip / fly (Space up, C down, Shift fast)') +
      tog('speed', 'Super speed (x2.2)') + tog('infCable', 'Infinite cable') +
      tog('noCool', 'No hand cooldown') + tog('freeze', 'Freeze every monster') +
      tog('still', 'FREEZE THE GAME (everything and everyone stops dead; you can still walk and look around)') +
      '<div class="sec">GAME SPEED</div>' +
      '<select id="adminSpeed">' + [[0.25, 'A quarter speed'], [0.5, 'Half speed (slow motion)'], [1, 'Normal'], [1.5, 'One and a half'], [2, 'Double']].map(([v, n]) => `<option value="${v}"${v === 1 ? ' selected' : ''}>${n}</option>`).join('') + '</select>' +
      '<div class="sec">VIEW</div>' +
      tog('bright', 'Full bright (light every dark corner, thin the fog)') + tog('hideHud', 'Hide the HUD') +
      tog('hideHands', 'Hide your hands and the GrabPack (for screenshots)') + tog('showPos', 'Show where you are (x y z, level, facing)') +
      '<div class="sec">CUTSCENES</div>' +
      act('skipNow', 'Skip the cutscene playing now') + tog('skipScenes', 'Skip every cutscene automatically') +
      '<div class="sec">VHS TAPES</div>' +
      act('skipTape', 'Skip the VHS tape playing now') + tog('skipTapes', 'Skip every VHS tape automatically (it still counts as watched; remembered in this browser)') +
      '<div class="sec">GIVE</div>' +
      act('unlock', 'Unlock everything (all hands, keys, fuses, mask)') + act('heal', 'Full health') + act('secrets', 'Reveal every hidden message') +
      '<div class="sec">WORLD</div>' +
      act('doors', 'Open every door in this area') + act('solve', 'Solve the puzzles in this area') + act('stun', 'Stun the Epxirtype (30 s)') +
      act('boss', 'Beat the current boss') +
      '<div class="sec">JUMP TO</div>' +
      '<select id="adminLevel">' + ADMIN_LEVELS.map(([s, n]) => `<option value="${s}">${n}</option>`).join('') + '</select>' +
      act('go', 'Go there now') +
      '<div class="sec">SCENES</div>' +
      '<select id="adminScene">' + ADMIN_SCENES.map(([k, n]) => `<option value="${k}">${n}</option>`).join('') + '</select>' +
      act('scene', 'Play from there') +
      '<div class="sec">YOU</div>' +
      act('toExit', "Go to this level's way out (its freight lift)") + act('cpHere', 'Checkpoint here (dying or REWIND brings you back to this spot)') +
      act('cpBack', 'Back to the last checkpoint') + act('die', 'Try the death screen') +
      '<div class="sec">BRING TO YOU</div><div class="pick">' + Guests.LIST.map(([k, n]) => act('bring:' + k, n)).join('') + '</div>' + act('sendAway', 'Send them all away') +
      '<div class="sec">PANEL</div>' +
      act('hideBtn', "Hide the ADMIN button (' or F9 brings it back; on a phone: Settings > Interface)") + act('close', 'Close panel') +
      '<div class="hint">\' (apostrophe), F9 or Ctrl+Shift+A: show / hide the ADMIN button. On a phone: Settings &gt; Interface &gt; ADMIN BUTTON. Cheats stay on until you untick them.</div>';
    p.addEventListener('click', e => e.stopPropagation());
    p.addEventListener('change', e => {
      const k = e.target.dataset && e.target.dataset.k; if (k) this.set(k, e.target.checked);
      if (e.target.id === 'adminSpeed') { this.timeScale = +e.target.value || 1; toast('GAME SPEED: x' + this.timeScale); }
    });
    p.addEventListener('click', e => { const a = e.target.dataset && e.target.dataset.a; if (a) this.action(a); });
    document.body.appendChild(p);
    window.addEventListener('keydown', e => {
      if (e.repeat || (typeof Settings !== 'undefined' && Settings.capturing)) return;
      const t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      const quote = (e.code === 'Quote' || e.key === "'") && !e.ctrlKey && !e.altKey && !e.metaKey && !typing && !e.defaultPrevented;
      if (quote || e.code === 'F9' || (e.ctrlKey && e.shiftKey && e.code === 'KeyA')) { e.preventDefault(); if (!this.owner()) this.ask(); else this.showButton(!this.buttonShown()); }
    });
    this.showButton(this.buttonShown(), true);
  },
  buttonShown() { if (!this.owner()) return false; try { return localStorage.getItem('adminBtn') !== '0'; } catch (e) { return true; } },
  showButton(on, quiet) {
    if (!this.owner()) { if (this.btn) this.btn.style.display = 'none'; if (on && !quiet) this.ask(); return; }
    try { localStorage.setItem('adminBtn', on ? '1' : '0'); } catch (e) { /* private mode */ }
    if (this.btn) this.btn.style.display = on ? 'block' : 'none';
    if (!on) this.close();
    if (!quiet && typeof toast === 'function') toast(on ? "ADMIN button shown (' or F9 hides it)" : (typeof Input !== 'undefined' && (Input.touchActive || Input.isTouchDevice()) ? 'ADMIN button hidden - Settings > Interface > ADMIN BUTTON brings it back' : "ADMIN button hidden - press ' (or F9) to bring it back"));
  },
  toggle() { if (!this.owner()) { this.ask(); return; } if (this.open) this.close(); else this.show(); },
  show() {
    this.open = true; this.panel.style.display = 'block'; this.btn.classList.add('on');
    for (const el of this.panel.querySelectorAll('input[data-k]')) el.checked = !!this[el.dataset.k];
    const sp = document.getElementById('adminSpeed'); if (sp) sp.value = String(this.timeScale);
    Input.exitLock();
    if (Game.isGameplay()) { Game.uiAction('pause'); this.pausedByMe = true; }
  },
  close() {
    if (!this.open) return;
    this.open = false; this.panel.style.display = 'none'; this.btn.classList.remove('on');
    if (this.pausedByMe && state === STATE.PAUSED) Game.uiAction('resume');
    this.pausedByMe = false;
  },
  set(k, on) {
    this[k] = on;
    if (k === 'still') { Audio.held = on; const c = Audio.ctx; if (c) (on ? c.suspend() : c.resume()).catch(() => {}); toast(on ? 'The game is frozen' : 'The game runs again'); }
    if (k === 'god' && !on) Game.invulnerable = false;
    if (k === 'speed') { const f = on ? 2.2 : 1; FEEL.walkSpeed = this.base.walk * f; FEEL.sprintSpeed = this.base.sprint * f; FEEL.crouchSpeed = this.base.crouch * f; }
    if (k === 'showPos') this.posReadout(on);
    if (k === 'infCable') FEEL.cableMax = on ? 9999 : this.base.cable;
    if (k === 'freeze') {
      // passive enemies while FREEZE is on (the Epxirtype reads Admin.freeze itself). (God mode
      // only keeps you from harm: the bosses still fight, so you can still hit them and win)
    }
    if (k === 'hideHud') { const h = document.getElementById('hud'); if (h) h.style.visibility = on ? 'hidden' : 'visible'; }
    if (k === 'noclip') { this.vy = 0; Player.body.vel[1] = 0; }
    if (k === 'skipTapes') { try { localStorage.setItem('adminSkipTapes', on ? '1' : '0'); } catch (e) { /* private mode */ } if (on) this.skipTape(false); }
    toast((on ? 'ON: ' : 'OFF: ') + k.replace(/([A-Z])/g, ' $1').toUpperCase());
  },
  action(a) {
    if (a.startsWith('bring:')) { Guests.bring(a.slice(6)); return; }
    switch (a) {
      case 'sendAway': Guests.clear(); toast('They are gone'); break;
      case 'unlock':
        for (let i = 0; i < HAND_COUNT; i++) Gear.owned[i] = RETIRED_HANDS.has(HAND_TYPES[i].id) ? 0 : 1;
        Gear.hasMask = true; Gear.handsLost = false; LostPack.give();
        for (const p of Gear.pickups) p.taken = true;
        for (const t of Level.tapes) t.collected = true;
        toast('Unlocked every hand, key, fuse, note, tape and the gas mask'); break;
      case 'heal': Player.health = 100; toast('Full health'); break;
      case 'secrets': Gear.secretsFound.fill(1); toast('All hidden messages revealed'); break;
      case 'doors': {
        let n = 0;
        for (const d of Level.doors) { const S = Level.sectors[Streaming.current]; if (!S) continue; const cx = d.axis === 'x' ? d.line : (d.a + d.b) / 2, cz = d.axis === 'x' ? (d.a + d.b) / 2 : d.line; if (cx > S.min[0] - 2 && cx < S.max[0] + 2 && cz > S.min[2] - 2 && cz < S.max[2] + 2) { d.locked = false; Doors.setOpen(d.id, true); n++; } }
        toast('Opened ' + n + ' doors'); break;
      }
      case 'solve': {
        // power every circuit and throw every lever in the area you are in, in order, as if you had done it
        const sec = Streaming.current; let n = 0;
        for (const p of Gear.pickups) if (p.kind === 'key' && p.key.indexOf('FUSE') === 0) p.taken = true;
        for (const r of Level.receptacles) if (r.sector === sec && !r.powered) { r.powered = true; n++; try { Game.action(r.action); } catch (e) { /* keep going */ } }
        for (const l of Level.levers) if (l.sector === sec && !l.pulled) { l.pulled = true; l.wrench = 1; l.angle = LEVER_DOWN; n++; try { Game.action(l.action); } catch (e) { /* keep going */ } }
        for (const b of Level.breakables) if (b.sector === sec && !b.broken) Level.breakPanel(b);
        toast('Solved ' + n + ' puzzle pieces here'); break;
      }
      case 'stun': Monster.stunTimer = 30; Monster.flinchAmt = 1; toast('The Epxirtype is stunned for 30 s'); break;
      case 'boss':
        if (Boss.active && Boss.mode !== 'DEFEATED') { Boss.hp = 0; Boss.defeat(); toast('Boss fight finished'); }
        else toast('No boss fight running here');
        break;
      case 'go': { const st = +document.getElementById('adminLevel').value; this.close(); Game.startAtStage(st); toast('Jumped to ' + ADMIN_LEVELS.find(l => l[0] === st)[1]); break; }
      case 'skipNow': this.close(); this.skipScene(true); break;
      case 'skipTape': this.close(); this.skipTape(true); break;
      case 'scene': { const k = document.getElementById('adminScene').value; this.close(); this.scene(k); break; }
      case 'toExit': this.close(); this.toExit(); break;
      case 'cpHere': {
        if (!Game.isGameplay() && state !== STATE.PAUSED) { toast('Start a game first'); break; }
        Game.saveCheckpoint(Game.stage); V3.copy(Game.checkpoint.pos, Player.body.pos); Game.checkpoint.yaw = Player.yaw;
        toast('Checkpoint set where you stand'); break;
      }
      case 'cpBack': if (Game.checkpoint.valid) { this.close(); Game.restoreCheckpoint(); setState(STATE.GAMEPLAY_ACTIVE); toast('Back at the last checkpoint'); } else toast('No checkpoint yet'); break;
      case 'morsel': this.close(); this.bringMorsel(); break;
      case 'die': {
        this.close();
        if (!Game.isGameplay()) { toast('Start a game first'); break; }
        const g = this.god; this.god = false; Game.invulnerable = false; Game.onPlayerDied('admin'); this.god = g;
        break;
      }
      case 'hideBtn': this.showButton(false); break;
      case 'close': this.close(); break;
    }
  },

  // ADMIN > SCENES: build the level, then move the scene to its point (Harlan's body has to have loaded for the
  // Core Reactor's: the panel waits for it, a few seconds at most)
  scene(k) {
    const S = ADMIN_SCENES.find(s => s[0] === k); if (!S) return;
    Game.startAtStage(S[2]);
    if (!S[3]) { toast('Scene: ' + S[1]); return; }
    let tries = 0;
    const go = () => {
      if ((S[0].indexOf('en_') === 0 ? Ending : S[0].indexOf('lp_') === 0 ? LostPack : S[2] === 0 || S[3] === 'betray' ? HarlanHost : S[2] === 3 ? LowerLab : S[2] === 5 ? (S[0].indexOf('es_') === 0 ? Escape : Cages) : Reactor).jump(S[3])) { toast('Scene: ' + S[1]); return; }
      if (++tries > 60) { toast(S[2] === 5 ? 'The cast is still loading - try again in a moment' : "Harlan's body is still loading - try again in a moment"); return; }
      setTimeout(go, 250);
    };
    go();
  },
  // to the freight lift out of this level: inside its car, facing out of its gate
  toExit() {
    const L = CHAPTER_LEVELS[Game.stage], e = L && L.exit;
    if (!e || !Game.isGameplay()) { toast(L ? 'There is no lift out of this level' : 'Start a game first'); return; }
    const [x0, z0, x1, z1] = e.car, g = e.gate;
    V3.set(Player.body.pos, (x0 + x1) / 2, 0.05, (z0 + z1) / 2); V3.set(Player.body.vel, 0, 0, 0);
    Player.yaw = g === 'n' ? 0 : g === 's' ? Math.PI : g === 'w' ? Math.PI / 2 : -Math.PI / 2; Player.pitch = 0;
    toast('At the freight lift out of ' + L.name);
  },
  // Mr. Morsel at your side (on your right), following you
  bringMorsel() {
    if (!Game.isGameplay() || typeof Cast === 'undefined') { toast('Start a game first'); return; }
    const P = Cast.plush, b = Player.body.pos, rx = Math.cos(Player.yaw), rz = -Math.sin(Player.yaw);
    V3.set(P.pos, b[0] + rx * 0.9, b[1], b[2] + rz * 0.9); P.sector = Level.sectorAt(P.pos[0], P.pos[2]); P.talked = true; P.vy = 0;
    if (typeof Buddy !== 'undefined') Buddy.end(P, true); else { P.mode = 'FOLLOW'; P.hidden = false; }
    if (typeof Companion !== 'undefined') Companion.record(true);
    toast('Mr. Morsel is with you');
  },
  // the little readout of where you are (top left, under the FPS)
  posReadout(on) {
    if (on && !this.posEl) {
      const d = this.posEl = document.createElement('div');
      d.style.cssText = 'position:fixed;left:1vw;top:calc(1vh + 22px);z-index:59;font:12px monospace;color:#e9d7ff;background:rgba(20,10,30,0.7);padding:3px 6px;pointer-events:none;white-space:pre';
      document.body.appendChild(d);
    }
    if (this.posEl) this.posEl.style.display = on ? 'block' : 'none';
  },
  // end the VHS tape that is playing - full screen, or on a TV beside you - as if it had played to its end (its
  // ending still runs: back to the game, a face revealed, Harlan breaking into the screen)
  skipTape(manual) {
    let any = false;
    if (state === STATE.CINEMATIC_VHS && VHS.tape) { VHS.finish(); any = true; }
    else if (Game.tv && !Game.tv.hijack && VHS.tape) { Game.stopTv(); any = true; }
    if (manual) toast(any ? 'VHS tape skipped' : 'No VHS tape playing');
  },
  // end whatever scripted scene is holding you: the broadcast, the ambush, a lift ride, Harlan taking over a
  // screen, a tape on a TV - and the lines queued up for it
  skipScene(manual) {
    const any = Game.cutsceneActive() || Game.talkLock || !!Game.tv || (state === STATE.CINEMATIC_VHS && !!VHS.tape);
    if (state === STATE.CINEMATIC_VHS && VHS.tape) VHS.finish();
    if (any || manual) {
      Game.skipCutscene();
      if (Game.tv) Game.stopTv();
      Dialogue.reset();
    }
    if (manual) toast(any ? 'Cutscene skipped' : 'No cutscene playing - cleared the dialogue');
  },
  // called every gameplay frame
  tick(dt) {
    if (this.skipScenes && (Game.cutsceneActive() || Game.talkLock)) this.skipScene(false);
    if (this.showPos && this.posEl && (this.posT -= dt) <= 0) {
      this.posT = 0.2;
      const b = Player.body.pos, deg = Math.round(((-Player.yaw * 180 / Math.PI) % 360 + 360) % 360), L = CHAPTER_LEVELS[Game.stage];
      this.posEl.textContent = 'x ' + b[0].toFixed(2) + '  y ' + b[1].toFixed(2) + '  z ' + b[2].toFixed(2) + '\n' + (L ? L.name : 'level ' + Game.stage) + '  facing ' + deg + ' deg';
    }
    if (this.god) {
      Game.invulnerable = true; Player.health = 100; Player.hurtTimer = 0;
      // and nothing comes for you: the bosses sit where they are (Monster.godHeld) - but none of them are
      // stunned, so every hit still counts
    }
    if (this.noCool) for (const h of GrabPack.hands) h.cooldown = 0;
    // FREEZE makes every enemy passive: they stay where they are and never come for you, so you can finish
    // the level off at your own pace. God mode doesn't: everything still fights, it just can't hurt you
    if (this.freeze) {
      if (Monster.state === MSTATE.JUMPSCARE_EXECUTION) Monster.setState(MSTATE.STUNNED);
      Monster.stunTimer = Math.max(Monster.stunTimer, 0.3);
    }
  },
  // noclip: fly where you look; Space up, C / Ctrl down, Shift faster; no collisions, no gravity
  fly(P, dt) {
    const K = Input.keys, b = P.body, f = Renderer.camFwd, yaw = P.yaw;
    let fx = 0, fz = 0, up = 0;
    if (K.KeyW || K.ArrowUp) fz += 1; if (K.KeyS || K.ArrowDown) fz -= 1; if (K.KeyD) fx += 1; if (K.KeyA) fx -= 1;
    if (K.Space) up += 1; if (K.KeyC || K.ControlLeft) up -= 1;
    const sp = (K.ShiftLeft || K.ShiftRight ? 16 : 7) * dt, rx = Math.cos(yaw), rz = -Math.sin(yaw);
    b.pos[0] += (f[0] * fz + rx * fx) * sp; b.pos[1] += (f[1] * fz + up) * sp; b.pos[2] += (f[2] * fz + rz * fx) * sp;
    V3.set(b.vel, 0, 0, 0); b.grounded = true;
  }
};
