// =====================================================================================
// INVENTORY + NOTES: the pause screen shows the objective (top right) and four inventory tabs, switched with
// Q / E: KEYS (keys, fuses, the gas mask), VHS TAPES, NOTES (paper you have read) and HANDS.
// Notes are paper pickups in the world ([E] READ NOTE): reading one opens the pause screen on that note.
// =====================================================================================
const NOTES = [
  { title: 'CAUTION: RED SMOKE', stamp: 'RECEIVED', text: 'To all Pressure Gallery staff:\n\nThe red smoke at the back of the gallery is NOT steam. It is lint, dye and something from the drains we cannot name.\n\nMasks are kept in the intake. Put one on BEFORE you go in. If you start coughing, you have already stayed too long.\n\n- Floor Safety Office' },
  { title: 'INTAKE CARD: EXPERIMENT 1006', stamp: 'ACTIVE', text: 'Subject: 1006 (the floor staff call it "the jester").\nStatus: uncooperative. Repaired itself overnight. Again.\n\nIt hums when it is pleased. If you hear it humming, leave the floor.\nIt keeps what it takes. Even arms.' },
  { title: 'MEMO: TRANSFER REQUEST', stamp: 'DENIED', text: 'Request from: Lovey (Line 7)\nRequest: move Hugsley to Line 7 so the two of them can work together again.\n\nDecision: DENIED. Experiment 1006 does not tolerate company on its floors. Keep them apart.\n\n- H. Smithers' },
  { title: 'TRANSFER SHEET 06-114', stamp: 'APPROVED', text: 'Children transferred to Sector 06 for "extended play testing": 14.\n\nAuthorised: H. Smithers, Director.\nCountersigned: Supervisor O______\nEscorted to the lift by: Floor Supervisor R. L______\n\n(The rest of both names has been torn away. The second handwriting looks familiar.)' },
  { title: 'NEGATION COMPOUND - BLUEPRINT, PAGE 1', stamp: 'CLASSIFIED', text: 'Purpose: strip the compound out of a bonded host. The gel is what lets 1006 heal. The negation compound stops it.\n\nDelivery: a needle long enough to reach the core. The Grand Stitchery needles will do.\n\nWarning: without the gel it is only cloth and wire. Anything it ever hurt will know that.' },
  { title: 'SHIFT LOG - RECORDS OFFICE', stamp: 'NIGHT SHIFT', text: 'Night 3. The sets switched themselves on at 2 AM. All of them. The same tape on every screen, even the ones with no VCR.\n\nNight 4. Mr. Smithers says it is a wiring fault. Do not unplug anything.\n\nNight 5. I unplugged one. It kept playing.\n\nIf you are reading this up on the roof: stay off the catwalks after lights-out.' },
  { title: 'MAINTENANCE: DUCT 6-E', stamp: 'DO NOT OPEN', text: 'Crews keep reporting a ticking inside the east duct. Like something tapping the metal with a lot of very thin, very sharp legs.\n\nWe opened the grate once. Nothing in there but a chewed party hat and a lot of tan fur.\n\nIf you hear ticking in a vent, close the grate and walk away. Do not knock. It knocks back.' }
,
  { title: 'PERSONNEL FILE: LOVEITZ, R.', stamp: 'REASSIGNED', text: 'Name: LOVEITZ, Richard ("Rich")\nPosition: Floor Supervisor, Sector 06 - GrabPack field trials\nClearance: Blue\n\nNotes: Designed the launcher couplings for the second-generation pack. Trusted by the children. Escorts transfers to the lift.\n\nStatus: "reassigned" (see H. Smithers). Do not discuss.\n\n(The photo clipped to the corner is of you.)' }
];
const INV_TABS = ['KEYS', 'VHS TAPES', 'NOTES', 'HANDS', 'COLLECTIBLES'];

const Inventory = {
  tab: 0, pick: 0, focusNote: -1, openNote: -1,
  // notes you have read and tapes you have found stay in the index for good: dying, reloading a checkpoint or
  // continuing never takes them back out (only a NEW GAME starts the record over)
  kept: null,
  keep(kind, id) {
    const K = this.keptAll();
    if (K[kind].indexOf(id) < 0) { K[kind].push(id); save('keptLore', JSON.stringify(K)); }
  },
  keptAll() { if (!this.kept) { const k = loadJSON('keptLore'); this.kept = { notes: (k && k.notes) || [], tapes: (k && k.tapes) || [] }; } return this.kept; },
  forget() { this.kept = { notes: [], tapes: [] }; save('keptLore', JSON.stringify(this.kept)); },
  hasNote(n) { return this.keptAll().notes.indexOf(n) >= 0 || Gear.pickups.some(p => p.kind === 'note' && p.note === n && p.taken); },
  hasTape(id) { return this.keptAll().tapes.indexOf(id) >= 0 || Level.tapes.some(t => t.tapeId === id && t.collected); },
  reset() { this.tab = 0; this.focusNote = -1; this.closeNote(); },
  // a note blown up to fill the screen: click it (or press Esc) to put it back down
  showNote(n) {
    const N = NOTES[n], el = document.getElementById('noteFull'); if (!N || !el) return;
    this.openNote = n; sfx('pickup');
    el.querySelector('h3').textContent = N.title; el.querySelector('.stamp').textContent = N.stamp; el.querySelector('.body').textContent = N.text;
    el.style.display = 'flex'; el.scrollTop = 0;
    if (!el.hooked) { el.hooked = true; el.addEventListener('click', () => { sfx('uiBack'); this.closeNote(); }); }
  },
  closeNote() { this.openNote = -1; const el = document.getElementById('noteFull'); if (el) el.style.display = 'none'; },
  // [E] on a note: open the pause screen straight onto it
  readNote(id) {
    sfx('pickup');
    this.keep('notes', id);
    this.tab = 2; this.focusNote = id;
    GrabPack.showHint('NOTE: ' + NOTES[id].title + '  (kept in your inventory - pause to read it again)');
    if (Game.isGameplay()) Game.uiAction('pause');
  },
  // pause-screen input: Q / E cycle the tabs, up / down move through the buttons, Enter picks one
  update() {
    const J = Input.justPressed;
    if (this.openNote >= 0) {
      const el = document.getElementById('noteFull');
      if (el) { if (J.has('PageDown') || J.has('ArrowDown') || J.has('KeyS')) el.scrollTop += el.clientHeight * 0.4; if (J.has('PageUp') || J.has('ArrowUp') || J.has('KeyW')) el.scrollTop -= el.clientHeight * 0.4; }
      if (J.has('Enter') || J.has('Space') || Input.padJust(0)) { sfx('uiBack'); this.closeNote(); }
      return;
    }
    if (J.has('KeyQ') || Input.padJust(4)) { this.tab = (this.tab + INV_TABS.length - 1) % INV_TABS.length; this.focusNote = -1; sfx('uiHover'); this.render(); }
    if (J.has('KeyE') || Input.padJust(5)) { this.tab = (this.tab + 1) % INV_TABS.length; this.focusNote = -1; sfx('uiHover'); this.render(); }
    // Page Up / Page Down scroll a long list or note
    const lst = document.getElementById('invList');
    if (lst) { if (J.has('PageDown')) lst.scrollTop += lst.clientHeight * 0.8; if (J.has('PageUp')) lst.scrollTop -= lst.clientHeight * 0.8; }
    const btns = document.querySelectorAll('#pause .mbtn');
    let mv = 0;
    if (J.has('ArrowDown') || J.has('KeyS') || Input.padJust(13)) mv = 1;
    if (J.has('ArrowUp') || J.has('KeyW') || Input.padJust(12)) mv = -1;
    if (mv) { this.pick = (this.pick + mv + btns.length) % btns.length; sfx('uiHover'); }
    for (let i = 0; i < btns.length; i++) btns[i].classList.toggle('sel', i === this.pick);
    if ((J.has('Enter') || J.has('Space') || Input.padJust(0)) && btns[this.pick]) { sfx('uiClick'); Game.uiAction(btns[this.pick].getAttribute('data-act')); }
  },
  render() {
    const ob = document.getElementById('pauseObjText'); if (ob) ob.textContent = UI.objective || '';
    const pr = document.getElementById('pausePrompts');
    if (pr) { const pads = navigator.getGamepads && Array.from(navigator.getGamepads() || []).some(g => g); UI.setPrompts(pr, [[pads ? '(' + Settings.padName('b') + ') BACK' : Input.isTouchDevice() ? '< BACK' : '[ESC] BACK', 'Escape']]); }
    const tabs = document.getElementById('invTabs'), list = document.getElementById('invList');
    if (!tabs || !list) return;
    // the list scrolls with the mouse wheel (the game swallows the wheel everywhere else)
    if (!list.wheelHooked) { list.wheelHooked = true; list.addEventListener('wheel', e => { e.stopPropagation(); e.preventDefault(); list.scrollTop += e.deltaY; }, { passive: false }); }
    tabs.innerHTML = '<span class="qe">Q</span>' + INV_TABS.map((t, i) => '<span data-tab="' + i + '" class="' + (i === this.tab ? 'on' : '') + '">' + t + '</span>').join('') + '<span class="qe">E</span>';
    // the tabs can be clicked as well as switched with Q / E
    for (const sp of tabs.querySelectorAll('span[data-tab]')) sp.addEventListener('click', () => { const i = +sp.getAttribute('data-tab'); if (i !== this.tab) { this.tab = i; this.focusNote = -1; sfx('uiHover'); this.render(); } });
    list.textContent = '';
    const item = (name, sub) => { const d = document.createElement('div'); d.className = 'it'; d.textContent = name; if (sub) { const i = document.createElement('i'); i.textContent = '  -  ' + sub; d.appendChild(i); } list.appendChild(d); };
    const T = INV_TABS[this.tab];
    if (T === 'KEYS') {
      if (Gear.hasMask) item('GAS MASK', '[G] to put it on or take it off');
      let fuses = 0;
      for (const p of Gear.pickups) if (p.kind === 'key' && p.taken) {
        if (p.key.indexOf('FUSE') === 0) fuses++;
        else if (p.key.indexOf('CELL') === 0) { const C = ElementKit.cellStore(p.key); if (!C || !C.socket.powered) item('POWER CELL', 'fits the green power terminal on its floor'); }
        else item(p.label, 'opens a locked door');
      }
      if (fuses) item('FUSES x ' + fuses, 'each one fits a gate fuse box');
      if (!list.children.length) item('NOTHING YET');
    } else if (T === 'VHS TAPES') {
      // click a tape to watch it again
      // your own tapes' colour: purple or orange
      { const b = document.createElement('div'); b.className = 'it tape'; b.textContent = 'YOUR TAPES (RICH): ' + (TapeFaces.richOrange() ? 'ORANGE' : 'PURPLE') + '   [CLICK TO SWITCH]'; b.addEventListener('click', () => { TapeFaces.toggleRich(); sfx('uiClick'); this.render(); }); list.appendChild(b); }
      const seen = new Set();
      for (const t of Level.tapes.concat(this.keptAll().tapes.map(id => ({ tapeId: id })))) if (this.hasTape(t.tapeId) && TAPES[t.tapeId] && !seen.has(t.tapeId)) { seen.add(t.tapeId); item(TAPES[t.tapeId].title, (TAPES[t.tapeId].label || '') + '   [CLICK TO WATCH]'); const el = list.lastChild; el.classList.add('tape');
        { const sc = TapeFaces.shell(TAPES[t.tapeId]), chip = document.createElement('i'); chip.style.cssText = 'display:inline-block;width:1.6em;height:0.9em;margin-right:0.6em;vertical-align:middle;border:1px solid rgba(255,255,255,0.35);background:rgb(' + sc.map(v => Math.min(255, (v * 255) | 0)).join(',') + ')' + (TAPES[t.tapeId].owner === 'harlan' ? ';box-shadow:inset 0 0 0 3px rgb(150,150,155)' : ''); el.insertBefore(chip, el.firstChild); } el.addEventListener('click', () => { sfx('tapeInsert'); Game.watchTape(t.tapeId); }); }
      if (list.children.length <= 1) item('NO TAPES FOUND YET');
    } else if (T === 'NOTES') {
      const got = []; for (let n = 0; n < NOTES.length; n++) if (this.hasNote(n)) got.push(n);
      const order = this.focusNote >= 0 ? [this.focusNote].concat(got.filter(n => n !== this.focusNote)) : got;
      for (const n of order) {
        const N = NOTES[n], d = document.createElement('div'); d.className = 'note';
        d.title = 'Click to read full screen';
        d.addEventListener('click', () => this.showNote(n));
        const h = document.createElement('h4'); h.textContent = N.title; d.appendChild(h);
        const st = document.createElement('span'); st.className = 'stamp'; st.textContent = N.stamp; d.appendChild(st);
        d.appendChild(document.createTextNode(N.text));
        list.appendChild(d);
      }
      if (!list.children.length) item('NO NOTES READ YET');
    } else if (T === 'COLLECTIBLES') {
      const all = Gear.pickups.filter(p => p.kind === 'collect'), got = all.filter(p => p.taken);
      item('PLUSH CRITTERS FOUND: ' + got.length + ' / ' + all.length);
      for (const p of all) item(p.taken ? p.label : '? ? ?', p.taken ? 'zipped belly, button eye, sewn-on patch' : 'still zipped away somewhere');
    } else {
      item('BLUE HAND (LEFT)', 'always on your left arm: grabs, carries power from the nodes');
      for (let i = 0; i < HAND_COUNT; i++) if (Gear.owned[i]) item((HAND_TYPES[i].name || HAND_TYPES[i].id) + (i === Gear.cur ? '  (ON YOUR RIGHT ARM)' : ''), HAND_TYPES[i].desc || (i === 0 ? 'the red hand: closes circuits at receptacles' : ''));
      const ups = Gear.pickups.filter(p => p.kind === 'upgrade'), fit = ups.filter(p => p.taken); item('UPGRADES FITTED: ' + fit.length + ' / ' + ups.length, 'the engineers kept them in the palm vaults, and up high');
      for (const p of fit) item(p.label, Upgrades.DEF[p.key].say);
    }
  }
};
