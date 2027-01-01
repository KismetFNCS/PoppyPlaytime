// =====================================================================================
// GEAR: the swappable right hand, pickups, the gas mask, PIP's blacklight + hidden messages,
// and PIP mounted on the teal glove.
//
//   RIGHT HAND (the teal left hand never changes). tap [X] / pad Y for the next hand, or hold it (or [Tab]) for the hand wheel:
//     ROSE      your old hand. A plain hit staggers (1.3 s).
//     THUMPER   brass knuckle-buster. Heavy hit: 3.2 s stun, knock-back, knocks Clara (the cherub) flat.
//     STITCHER  steel needle fingers that pin whatever they hit in place (4.5 s; Clara 6 s).
//     LANTERN   violet lamp-hand: bursts with blinding light wherever it lands, stunning everything
//               within 7 m (Spoolwright 2.6 s, Samuel - the seraph - hides his face 6 s, Clara flees 5 s).
//   GAS MASK  you carry it from the start. [G] puts it on / takes it off: a dual-lens view with a
//             breathing rasp and breath fog. The back corner of the gallery is full of toxic lint smog.
//   BLACKLIGHT [B] switches PIP's lamp to ultraviolet: it reveals messages painted in invisible ink.
// =====================================================================================
const SWAP_TIME = 0.6;
// the hand wheel: slot centres sit this far out from its middle, as a fraction of its width (62vh)
const WHEEL_R = 0.37, WHEEL_VH = 62;
// the FLARE: shots per load, how long the empty gauge takes to go dark, and how long it takes to grow back
const FLARE_SHOTS = 5, FLARE_DRAIN = 0.8, FLARE_REFILL = 3.4;
const HAND_TYPES = [
  { id: 'ROSE', mat: MAT.glove, tint: [0.84, 0.075, 0.058], glow: null, stun: 1.3, cool: 0.18, desc: 'your old red hand - a solid slap that staggers; it carries power, clamps grab plates, and drags green-marked crates toward you' },
  // the right-hand designs follow the GrabPack hand reference sheet (no OMNI hand), all in solid paint:
  //   THUMPER grey steel with a big green gauge and riveted knuckle plates; STITCHER purple and mechanical with
  //   a rose circuit board; LANTERN mustard yellow with a little face plate; CONDUIT maroon with a green circuit
  //   board and a copper wrist socket; SPRING purple
  { id: 'THUMPER', name: 'PRESSURE', mat: MAT.paintMetal, tint: [0.44, 0.47, 0.38], glow: null, stun: 3.2, cool: 0.9, desc: 'fire it onto anything with the green hand mark, then hold fire to build pressure (green, yellow, a little red - it steams) and let go: smashes closed vents, glass, cracked panels and FROZEN gel, shoves crates away (hold back to yank them toward you) and staggers anything close' },
  { id: 'STITCHER', mat: MAT.paintMetal, tint: [0.34, 0.18, 0.6], glow: null, stun: 4.5, cool: 1.0, desc: 'needle fingers that pin whatever they hit' },
  { id: 'LANTERN', mat: MAT.paintMetal, tint: [0.95, 0.62, 0.12], glow: null, stun: 2.6, cool: 1.4, desc: 'bursts with blinding light where it lands' },
  // Act II hands (harder to find):
  //   CONDUIT   the grey blank-stare hand: fire it into a BEACON (flame, green bolt or snowflake - see
  //             ElementKit) or a live node and it holds that element for 20 s
  //   ANCHOR    (retired - see RETIRED_HANDS) the old harpoon hand
  { id: 'CONDUIT', mat: MAT.glove, tint: [0.86, 0.56, 0.12], glow: null, stun: 1.0, cool: 0.5, desc: 'fire it into a beacon and it holds that element for 20 s: the green bolt gives ELECTRIC (wakes a charge socket), the flame gives FIRE (burns rope bows off tied doors, and boards), the snowflake gives ICE (freezes rose gel - then break it with PRESSURE - and steam vents); fire or ice also stun monsters' },
  { id: 'ANCHOR', mat: MAT.rustIron, tint: [1.0, 0.95, 1.0], glow: null, stun: 4.5, cool: 1.6, desc: 'harpoons the Prototype and chains him to the floor for 4.5 s' },
  // Act III hands (our own designs):
  //   SPRING  (retired with the spring pads - see RETIRED_HANDS) the old coiled-piston jump hand
  //   FLARE   (retired - see RETIRED_HANDS) the old flare-launcher hand
  //           and stuns lurkers
  { id: 'SPRING', mat: MAT.paintMetal, tint: [0.38, 0.1, 0.78], glow: null, stun: 1.2, cool: 0.6, desc: 'fire it at a spring pad to launch yourself up and across' },
  { id: 'MAGNET', mat: MAT.paintMetal, tint: [0.82, 0.82, 0.85], glow: null, stun: 1.2, cool: 0.6, desc: 'locks onto magnet plates and zips you across gaps' },
  { id: 'FLARE', name: 'FLARE GUN', mat: MAT.plastic, tint: [0.5, 0.11, 0.058], glow: null, stun: 2.0, cool: 0.9, desc: 'a flare gun: fires burning pellets that set what they hit on fire - scatters creatures, stuns lurkers' },
  // NEGATION  the new hand (the player's own dark-steel gauntlet, purple veins, an iris on the back): an EMP in
  //           a fist. Fire it into the Prototype and every wire in him dies - he locks up for 6 s, even
  //           through stun immunity (then it needs 14 s to build again). Found on the Prototype's workbench
  //           in the Heart
  { id: 'NEGATION', mat: MAT.paintMetal, tint: [0.2, 0.18, 0.24], glow: null, stun: 6.0, cool: 2.0, desc: 'an EMP in a fist: fire it into the Prototype and every wire in him dies - he locks up for 6 s' },
];
const HAND_COUNT = HAND_TYPES.length;
// a hand's slot by its id ('SPRING' -> 6)
const handIdx = id => HAND_TYPES.findIndex(h => h.id === id);
// the hands you still have from the chapters before, on the right arm: the red hand, the PRESSURE hand (glass, vent
// covers, heavy crates) and the CONDUIT. With the BLUE hand on the left, that is the whole GrabPack 3.0.
const STARTER_HANDS = ['ROSE', 'THUMPER', 'CONDUIT'];
// hands the design leaves out of the chapter altogether: never placed, never owned, never shown
// (the PRESSURE hand is back on the wheel: you start with it, and it works on the green marks like the
// BLUE hand's pressure upgrade does)
// (and the MAGNET is gone: any hand locks on to the magnet plates now - see HandWork)
// (the ANCHOR too: the NEGATION is the Heart's boss-fight hand now)
// (and the NEGATION, at the player's call: its formula fills the blue hand's three tubes, green, only in the final fight)
const RETIRED_HANDS = new Set(['STITCHER', 'LANTERN', 'MAGNET', 'ANCHOR', 'NEGATION', 'SPRING', 'FLARE']);
// (they stay in HAND_TYPES - slots are looked up by index - but the wheel only lays out the rest, evenly round it)
const WHEEL_SLOTS = HAND_TYPES.map((h, i) => i).filter(i => !RETIRED_HANDS.has(HAND_TYPES[i].id));
const wheelAng = k => Math.max(0, WHEEL_SLOTS.indexOf(k)) / WHEEL_SLOTS.length * Math.PI * 2;
// keys, fuses, notes and lost toys lying in the levels: each level's module pushes its own while it builds
const PICKUP_SPOTS = [];
const COLLECT_TINT = [[0.6, 0.62, 0.68], [1.6, 1.3, 0.2], [1.2, 0.25, 0.25], [0.3, 0.6, 1.3], [0.3, 0.9, 0.4], [1.3, 1.0, 0.45], [1.5, 1.3, 0.4], [0.7, 0.7, 0.72], [1.2, 0.3, 0.9], [1.6, 1.4, 0.3], [0.2, 0.2, 0.22], [0.3, 0.5, 1.4], [1.3, 0.75, 0.85], [1.4, 1.05, 0.45], [0.8, 0.82, 0.86], [0.5, 0.8, 1.3], [1.4, 1.2, 0.9]];
const GAS_ZONES = [];
// the blacklight's hidden messages: each level's module pushes its own
const UV_SECRETS = [];

const Gear = {
  owned: new Uint8Array(HAND_COUNT), cur: 0, charge: 0, swapT: 0, swapTo: 0, handsLost: false, fuseHunt: null, fuseHuntT: 0, fuseT: 0,
  wheelOpen: false, wheelSel: 0, wheelV: new Float32Array(2), holdT: 0, wheelDom: -2,
  hasMask: true, maskOn: false, maskT: 0, maskShowT: 0, packShowT: 0, breathT: 0, gasT: 0, coughT: 0, gasHinted: false, gasDisabled: false,
  blacklight: false, secretsFound: new Uint8Array(UV_SECRETS.length),
  pickups: [], secrets: [], pellets: [], pipAsset: null, pipTimer: 0, overlay: null, gasOverlay: null,
  tmp: V3.create(), m: M4.create(),

  init() {
    for (const p of PICKUP_SPOTS) Plush.adopt(p);
    this.pickups = PICKUP_SPOTS.filter(p => !(p.kind === 'hand' && !p.restore && RETIRED_HANDS.has(HAND_TYPES[p.type || 0].id))).map(p => ({ fig: p.fig || null, gold: !!p.gold, note: p.note === undefined ? -1 : p.note, wall: p.wall || null, kind: p.kind, type: p.type || 0, key: p.key || null, label: p.label || '', restore: !!p.restore, c: p.c || 0, lock: p.lock || null, lockIf: p.lockIf || null, hide: !!p.hide, found: p.found || null, sector: p.sector, pos: V3.create(p.pos[0], p.pos[1], p.pos[2]), taken: false }));
    this.secrets = UV_SECRETS.map(s => ({ s, asset: this.textQuad(s.lines), reveal: 0 }));
    // (the puzzle rooms and other modules add hidden messages while the level builds: size the record to all of them)
    if (this.secretsFound.length !== UV_SECRETS.length) this.secretsFound = new Uint8Array(UV_SECRETS.length);
    // PIP's face on the teal glove uses the HUD companion canvas as a live texture
    if (Pip.faceCanvas) this.pipAsset = this.canvasQuad(Pip.faceCanvas, 'pip-face', 1.2, true);
    // the CONDUIT's little screen: a canvas redrawn whenever the element it holds changes
    this.conduitCanvas = document.createElement('canvas'); this.conduitCanvas.width = 128; this.conduitCanvas.height = 116;
    this._cscreen = undefined; this.drawConduitScreen(null, true);
    this.drawConduitScreen(null, 'edge'); this.conduitEdge = this.canvasQuad(this.conduitCanvas, 'conduit-edge', 0, true); this.drawConduitScreen(null, true);
    this.conduitAsset = this.canvasQuad(this.conduitCanvas, 'conduit-screen', 0.75, true);
    // the FLARE gun's maker's mark: raised lettering, a darker shade of its own orange with a light edge
    { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 72; const c = cv.getContext('2d');
      c.clearRect(0, 0, 512, 72); c.font = 'bold 50px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 7; c.strokeStyle = 'rgba(96,34,14,0.95)'; c.strokeText('POSIE PLAYWRIGHT', 256, 37);
      c.fillStyle = 'rgba(255,222,184,0.98)'; c.fillText('POSIE PLAYWRIGHT', 256, 37);
      this.flareMark = this.canvasQuad(cv, 'flare-mark', 0, true); }
    // the FLARE's ammo counter screen: a seven-segment digit over a round eight-slice gauge, redrawn as they change
    this.flareCanvas = document.createElement('canvas'); this.flareCanvas.width = 148; this.flareCanvas.height = 200;
    this._fkey = ''; this.drawFlareScreen(FLARE_SHOTS, 8, true);
    this.flareScreen = this.canvasQuad(this.flareCanvas, 'flare-screen', 1.5, false); this.flareScreen.materials[0].rough = 0.2;
    // the PRESSURE hand's dial: the very same arc as the gauge over your reticle, laid on the back of the glove
    this.pressCanvas = document.createElement('canvas'); this.pressCanvas.width = this.pressCanvas.height = 128;
    this._pkey = ''; this.drawPressDial(0, false);
    this.pressDial = this.canvasQuad(this.pressCanvas, 'pressure-dial', 0.55, true);
    // (mip-mapped: the dial is a few pixels across on screen, and without mips its ticks and needle shimmer
    // and break up into noise as the hand moves)
    { const gl = Renderer.gl; gl.bindTexture(gl.TEXTURE_2D, this.pressDial.materials[0].tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); }
    // a strip of masking tape on top of every world VHS with its owner's name in black marker
    this.tapeLabels = {};
    for (const [own, name] of Object.entries(TAPE_LABEL_NAMES)) this.tapeLabels[own] = this.canvasQuad(this.tapeLabelCanvas(name, own), 'tape-label-' + own, 0, true);
    for (const k in this.tapeLabels) this.tapeLabels[k].materials[0].rough = 0.92;
    this.hugsleyCard = this.canvasQuad(this.tapeLabelCanvas('HUGSLEY', 'tea'), 'hugsley-card', 0, true); this.hugsleyCard.materials[0].rough = 0.92;
    // hand scanner faces: a dark glass panel with a hand print and a segmented LED bar on top, in red and in blue:
    // waiting, six frames of the scan sweep, WRONG HAND (the print goes red with an X) and ACCEPTED (a flat green
    // smiley, no glow)
    this.scanAssets = {};
    const face = (col, mode, k) => { const a = this.canvasQuad(this.scannerCanvas(col, mode, k), 'scan-' + col + '-' + mode + (k || 0), 1.6, false); a.materials[0].rough = 0.95; return a; };
    for (const col of ['red', 'blue']) this.scanAssets[col] = { idle: face(col, 'idle'), scan: [0, 1, 2, 3, 4, 5].map(k => face(col, 'scan', k)), deny: face(col, 'deny'), ok: face(col, 'ok') };
    // the sign plate over the scanner: dark until a hand is on it, then SCANNING flashes with a light running
    // through it (eight frames), DENIED in red on a refusal
    const sign = (col, mode, k) => { const a = this.canvasQuad(this.scanSignCanvas(col, mode, k), 'scansign-' + col + '-' + mode + (k || 0), mode === 'off' ? 0 : 2.4, false); a.materials[0].rough = 0.9; return a; };
    // and for your scanner models: only the symbols, see-through, laid in the model's own hand bay (the model
    // shows as it is the rest of the time): the scan sweep (six frames), the red X, the green smiley
    // (the X and the smiley are whole screens that cover the bay; the sweep is see-through over the model's hand)
    const glb = (col, mode, k) => { const full = mode !== 'scan', a = this.canvasQuad(this.scanSymbolCanvas(col, mode, k), 'scanglb-' + col + '-' + mode + (k || 0), full ? 1.7 : 2.2, !full); a.materials[0].rough = 0.9; a.full = full; return a; };
    for (const col of ['red', 'blue']) Object.assign(this.scanAssets[col], { glbScan: [0, 1, 2, 3, 4, 5].map(k => glb(col, 'scan', k)), glbDeny: glb(col, 'deny'), glbOk: glb(col, 'ok') });
    for (const col of ['red', 'blue']) Object.assign(this.scanAssets[col], { signOff: sign(col, 'off'), signScan: [0, 1, 2, 3, 4, 5, 6, 7].map(k => sign(col, 'scan', k)), signDeny: sign(col, 'deny') });
    this.overlay = document.getElementById('maskOverlay');
    this.gasOverlay = document.getElementById('gasOverlay');
    this.reset();
  },
  reset() {
    this.starters();
    this.cur = 0; this.swapT = 0; this.wheelOpen = false; this.holdT = 0; this.charge = 0; this.element = null; this.fuseHunt = null; this.fuseHuntT = 0;
    for (const p of this.pickups) p.carried = false;
    this.hasMask = true; this.maskOn = false; this.maskT = 0; this.gasT = 0; this.gasHinted = false;
    this.blacklight = false; this.secretsFound.fill(0); this.handsLost = false;
    for (const p of this.pickups) p.taken = false;
    this.pellets.length = 0;
    this.flareAmmo = FLARE_SHOTS; this.flareReloadT = -1;
  },
  // can this hand clamp onto a green mark and build pressure? the left BLUE hand once it has its pressure
  // upgrade, the right PRESSURE hand always
  pressOn(side) { return side === 0 ? LeftHand.pressing() : (!this.handsLost && HAND_TYPES[this.cur].id === 'THUMPER' && !(this.swapT > 0)); },
  // is this point in the flashlight's cone (the blacklight shows hidden ink only where it shines)?
  inBeam(p) {
    if (!Player.flashOn) return false;
    const f = Player.flashPos, d = Player.flashDir;
    const dx = p[0] - f[0], dy = p[1] - f[1], dz = p[2] - f[2], l = Math.hypot(dx, dy, dz);
    if (l > 14 || l < 1e-3) return false;
    return (dx * d[0] + dy * d[1] + dz * d[2]) / l > Math.cos((LIGHTING.flashOuterDeg + 4) * DEG);
  },
  handIs(id) { return !!HAND_TYPES[this.cur] && HAND_TYPES[this.cur].id === id; },
  starters() { this.owned.fill(0); for (let i = 0; i < HAND_COUNT; i++) if (STARTER_HANDS.includes(HAND_TYPES[i].id)) this.owned[i] = 1; },
  // after a checkpoint restore: what you own follows from which pickups are gone
  syncFromPickups() {
    this.starters(); this.hasMask = true;   // you start with the gas mask
    for (const p of this.pickups) if (p.taken && p.kind === 'hand') this.owned[p.type] = 1;
    if (!this.owned[this.cur]) this.cur = 0;
  },
  type() { return HAND_TYPES[this.cur]; },

  // ---------- textured quads (canvas -> texture) ----------
  // masking tape: creamy beige crepe paper with torn ends, a little see-through at the edges, and a name
  // written across it in a fat felt-tip, slightly crooked, the way someone labels a tape in a hurry
  tapeLabelCanvas(name, seed) {
    const W = 512, H = 112, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    let h = 0; for (const ch of seed + name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
    c.clearRect(0, 0, W, H);
    // the strip outline: straight long edges, ragged torn ends
    c.beginPath(); c.moveTo(18, 10);
    for (let x = 18; x <= W - 18; x += 24) c.lineTo(x, 10 + rnd() * 1.5);
    for (let y = 10; y <= H - 10; y += 6) c.lineTo(W - 14 - rnd() * 10, y);
    for (let x = W - 18; x >= 18; x -= 24) c.lineTo(x, H - 10 - rnd() * 1.5);
    for (let y = H - 10; y >= 10; y -= 6) c.lineTo(8 + rnd() * 10, y);
    c.closePath();
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#cdb27a'); g.addColorStop(0.5, '#d9c08a'); g.addColorStop(1, '#c4a76e');
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    // crepe creases running across the strip, plus a little grime
    for (let x = 0; x < W; x += 3) { c.fillStyle = 'rgba(120,96,54,' + (0.03 + rnd() * 0.06).toFixed(3) + ')'; c.fillRect(x, 0, 1, H); }
    for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(90,70,40,' + (0.05 + rnd() * 0.08).toFixed(3) + ')'; c.beginPath(); c.arc(rnd() * W, rnd() * H, 1 + rnd() * 5, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = 'rgba(150,120,70,0.35)'; c.lineWidth = 2; c.strokeRect(0, 11, W, H - 22);
    // the name in marker: a slight tilt, letters a touch uneven, ink bleeding at the stroke ends
    c.translate(W / 2, H / 2 + 3); c.rotate((rnd() - 0.5) * 0.06);
    const size = Math.min(64, Math.floor(860 / Math.max(6, name.length)));
    c.font = 'bold ' + size + 'px "Permanent Marker", "Marker Felt", "Comic Sans MS", "Chalkboard SE", "Segoe Print", "Trebuchet MS", "DejaVu Sans", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(name).width, sx = Math.min(1, (W - 70) / w);
    c.scale(sx, 1);
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = 'rgba(18,16,20,0.55)'; c.lineWidth = size * 0.12; c.strokeText(name, 0, 0);
    let x = -w / 2;
    for (const ch of name) { const cw = c.measureText(ch).width; c.save(); c.translate(x + cw / 2, (rnd() - 0.5) * 4); c.rotate((rnd() - 0.5) * 0.09); c.fillStyle = c.strokeStyle = 'rgba(14,12,16,0.94)'; c.lineWidth = size * 0.07; c.strokeText(ch, 0, 0); c.fillText(ch, 0, 0); c.restore(); x += cw; }
    c.restore();
    return cv;
  },

  canvasQuad(cv, name, emissive, cutout) {
    const gl = Renderer.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const v = new Float32Array([-0.5, -0.5, 0, 0, 0, -1, 1, 1, 0.5, -0.5, 0, 0, 0, -1, 0, 1, 0.5, 0.5, 0, 0, 0, -1, 0, 0, -0.5, 0.5, 0, 0, 0, -1, 1, 0]);
    const idx = new Uint16Array([0, 2, 1, 0, 3, 2]);
    const mat = { baseColor: new Float32Array([1, 1, 1, 1]), image: null, tex, rough: 0.3, metal: 0, emissive: new Float32Array(3), cutoff: cutout ? 0.5 : -1, doubleSided: true, texEmissive: emissive };
    const asset = { name, prims: [{ vertices: v, indices: idx, node: M4.create(), material: mat, gpu: null, tris: 2 }], materials: [mat], fit: M4.create(), ready: true, size: V3.create(1, 1, 0), canvas: cv };
    Assets.upload(asset);
    mat.tex = tex;
    return asset;
  },
  scanSymbolCanvas(col, mode, k) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 256, 256);
    const C = mode === 'deny' ? 'rgb(255,40,32)' : mode === 'ok' ? 'rgb(70,230,95)' : col === 'red' ? 'rgb(255,60,46)' : 'rgb(60,165,255)';
    c.strokeStyle = C; c.fillStyle = C; c.lineCap = 'round'; c.lineJoin = 'round';
    if (mode === 'ok' || mode === 'deny') {
      // a whole screen over the bay: dark glass, faint scan lines, lit from inside
      c.fillStyle = 'rgb(7,9,11)'; c.fillRect(0, 0, 256, 256);
      const g = c.createRadialGradient(128, 118, 10, 128, 118, 150);
      g.addColorStop(0, mode === 'ok' ? 'rgba(70,230,95,0.22)' : 'rgba(255,40,32,0.26)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, 256, 256);
      c.fillStyle = 'rgba(255,255,255,0.035)'; for (let y = 0; y < 256; y += 6) c.fillRect(0, y, 256, 2);
      c.strokeStyle = 'rgb(40,42,46)'; c.lineWidth = 6; c.strokeRect(3, 3, 250, 250);
      c.strokeStyle = C; c.fillStyle = C;
    }
    if (mode === 'ok') {
      // the big flat green smiley
      c.lineWidth = 15; c.beginPath(); c.arc(128, 122, 86, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.ellipse(99, 98, 12, 19, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(157, 98, 12, 19, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(128, 126, 52, 0.18 * Math.PI, 0.82 * Math.PI); c.stroke();
      c.font = 'bold 22px monospace'; c.textAlign = 'center'; c.fillText('ACCEPTED', 128, 238);
      return cv;
    }
    if (mode === 'deny') {
      // the error: a fat red X and the word under it
      c.shadowColor = C; c.shadowBlur = 16;
      c.lineWidth = 26; c.beginPath(); c.moveTo(64, 44); c.lineTo(192, 172); c.moveTo(192, 44); c.lineTo(64, 172); c.stroke();
      c.font = 'bold 30px monospace'; c.textAlign = 'center'; c.fillText('ERROR', 128, 226);
      return cv;
    }
    // reading: the outline of a hand, a bright bar sweeping down it, short ticks marching at the sides
    const rr = (x, y, w, h, r) => { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    c.lineWidth = 7; c.beginPath();
    rr(82, 128, 92, 100, 26);
    const fx = [84, 106, 128, 150], fh = [70, 84, 80, 62];
    for (let i = 0; i < 4; i++) rr(fx[i], 128 - fh[i] + 8, 20, fh[i] + 10, 10);
    c.stroke();
    c.save(); c.translate(176, 176); c.rotate(0.6); c.beginPath(); rr(-6, -34, 20, 62, 10); c.stroke(); c.restore();
    const y = 34 + (k / 5) * 196;
    c.fillStyle = 'rgb(255,255,255)'; c.fillRect(34, y - 3, 188, 6);
    c.fillStyle = C; c.fillRect(34, y - 9, 188, 4); c.fillRect(34, y + 5, 188, 4);
    for (let i = 0; i < 6; i++) { const ty = 30 + ((i * 40 + k * 14) % 200); c.fillRect(14, ty, 12, 5); c.fillRect(230, ty, 12, 5); }
    return cv;
  },
  scanSignCanvas(col, mode, k) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 76;
    const c = cv.getContext('2d');
    const rgb = mode === 'deny' ? [255, 38, 30] : col === 'red' ? [255, 52, 40] : [40, 150, 255];
    const C = a => 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')';
    // a scuffed black plate with a thin bezel; unlit it shows nothing at all
    c.fillStyle = 'rgb(12,12,14)'; c.fillRect(0, 0, 256, 76);
    c.strokeStyle = 'rgb(46,47,52)'; c.lineWidth = 4; c.strokeRect(2, 2, 252, 72);
    let sd = 31 + (k || 0); const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,' + (r() * 0.04) + ')'; c.fillRect(r() * 256, r() * 76, 1 + r() * 8, 1); }
    if (mode === 'off') return cv;
    c.font = 'bold 38px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (mode === 'deny') {
      c.fillStyle = C(0.25); c.fillRect(6, 6, 244, 64);
      c.shadowColor = C(1); c.shadowBlur = 14; c.fillStyle = C(1); c.fillText('DENIED', 128, 39);
      return cv;
    }
    // SCANNING: the letters dim, a bright band sweeping across them, the dots counting, LEDs chasing below
    const x = 10 + (k / 7) * 236;
    const g = c.createLinearGradient(x - 50, 0, x + 50, 0);
    g.addColorStop(0, C(0)); g.addColorStop(0.5, C(0.55)); g.addColorStop(1, C(0));
    c.fillStyle = g; c.fillRect(6, 6, 244, 64);
    c.shadowColor = C(1); c.shadowBlur = 10; c.fillStyle = C(0.8);
    c.fillText('SCANNING' + '.'.repeat(k % 4), 128, 34);
    c.shadowBlur = 16; c.fillStyle = 'rgba(255,255,255,0.9)'; c.fillRect(x - 2, 8, 4, 58);
    c.shadowBlur = 6;
    for (let i = 0; i < 12; i++) { c.fillStyle = (i + k) % 4 === 0 ? C(1) : C(0.18); c.fillRect(20 + i * 19, 63, 12, 4); }
    return cv;
  },
  scannerCanvas(col, mode, k) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320;
    const c = cv.getContext('2d');
    const rgb = mode === 'deny' ? [255, 38, 30] : mode === 'ok' ? [70, 225, 95] : col === 'red' ? [255, 52, 40] : [40, 150, 255];
    const C = a => 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')';
    const glow = mode !== 'ok';                                  // ACCEPTED is flat, solid green: no glow
    // scuffed dark housing with a bevelled bezel and corner screws (the same scuffs on every frame)
    c.fillStyle = 'rgb(26,27,30)'; c.fillRect(0, 0, 256, 320);
    c.strokeStyle = 'rgb(70,72,78)'; c.lineWidth = 10; c.strokeRect(5, 5, 246, 310);
    c.strokeStyle = 'rgb(12,12,14)'; c.lineWidth = 4; c.strokeRect(14, 14, 228, 292);
    let sd = 77; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 260; i++) { c.fillStyle = 'rgba(255,255,255,' + (r() * 0.05) + ')'; c.fillRect(r() * 256, r() * 320, 1 + r() * 6, 1); }
    c.fillStyle = 'rgb(90,92,96)';
    for (const [x, y] of [[20, 20], [236, 20], [20, 300], [236, 300]]) { c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill(); }
    // segmented LED bar across the top: part lit while waiting, filling while it scans, full when it decides
    const segs = 8, lit = mode === 'idle' ? 3 : mode === 'scan' ? 2 + k : segs;
    for (let i = 0; i < segs; i++) {
      const x = 34 + i * 24;
      c.fillStyle = 'rgb(18,18,20)'; c.fillRect(x - 2, 30, 22, 22);
      c.shadowColor = C(1); c.shadowBlur = glow && i < lit ? 12 : 0;
      c.fillStyle = i < lit ? C(1) : C(0.14); c.fillRect(x, 32, 18, 18);
    }
    c.shadowBlur = 0;
    // the glass well, faintly lit from inside
    c.fillStyle = 'rgb(10,11,13)'; c.fillRect(34, 66, 188, 232);
    if (glow) { const g = c.createRadialGradient(128, 190, 10, 128, 190, 120); g.addColorStop(0, C(mode === 'idle' ? 0.22 : 0.32)); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(34, 66, 188, 232); }
    const label = t => { c.shadowBlur = 0; c.font = 'bold 16px monospace'; c.fillStyle = C(mode === 'ok' ? 1 : 0.85); c.textAlign = 'center'; c.fillText(t, 128, 293); };
    if (mode === 'ok') {
      // a big flat green smiley
      c.fillStyle = C(1); c.strokeStyle = C(1); c.lineWidth = 10; c.lineCap = 'round';
      c.beginPath(); c.arc(128, 178, 72, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.ellipse(103, 158, 9, 14, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(153, 158, 9, 14, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(128, 182, 42, 0.18 * Math.PI, 0.82 * Math.PI); c.stroke();
      label('ACCEPTED');
      return cv;
    }
    // the hand print: palm, four fingers and a thumb, outlined with scan lines through it
    const hand = () => {
      c.beginPath();
      const rr = (x, y, w, h, r) => { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
      rr(84, 178, 92, 96, 26);
      const fx = [86, 108, 130, 152], fh = [62, 74, 70, 54];
      for (let i = 0; i < 4; i++) rr(fx[i], 178 - fh[i] + 8, 20, fh[i] + 10, 10);
      c.save(); c.translate(176, 222); c.rotate(0.6); rr(-6, -30, 20, 58, 10); c.restore();
    };
    c.shadowColor = C(1); c.shadowBlur = 18; c.lineWidth = 4; c.strokeStyle = C(0.95);
    hand(); c.stroke();
    c.save(); hand(); c.clip();
    c.fillStyle = C(mode === 'deny' ? 0.55 : mode === 'scan' ? 0.34 : 0.28); c.fillRect(0, 0, 256, 320);
    c.shadowBlur = 0; c.fillStyle = C(0.55);
    for (let y = 100; y < 290; y += 7) c.fillRect(0, y, 256, 2);
    c.restore();
    if (mode === 'scan') {
      // the sweep: a bright bar with a soft trail, moving down the print
      const y = 96 + k * 36;
      const g = c.createLinearGradient(0, y - 40, 0, y + 4); g.addColorStop(0, C(0)); g.addColorStop(1, C(0.45));
      c.fillStyle = g; c.fillRect(38, y - 40, 180, 44);
      c.shadowColor = C(1); c.shadowBlur = 14; c.fillStyle = 'rgba(255,255,255,0.95)'; c.fillRect(38, y, 180, 4); c.shadowBlur = 0;
      label('SCANNING...');
    } else if (mode === 'deny') {
      // a big red X over the print
      c.shadowColor = C(1); c.shadowBlur = 10; c.strokeStyle = C(1); c.lineWidth = 16; c.lineCap = 'round';
      c.beginPath(); c.moveTo(70, 112); c.lineTo(186, 256); c.moveTo(186, 112); c.lineTo(70, 256); c.stroke();
      label('WRONG HAND');
    } else label('PLACE HAND');
    return cv;
  },
  textQuad(lines) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 512, 192);
    c.fillStyle = 'rgba(214,190,255,1)';
    c.font = 'bold 46px "Comic Sans MS", "Segoe Print", cursive';
    c.textAlign = 'center';
    lines.forEach((l, i) => { c.save(); c.translate(256, 70 + i * 66); c.rotate((i % 2 ? 1 : -1) * 0.03); c.fillText(l, 0, 0); c.restore(); });
    // dripping smears
    c.fillRect(120, 90, 4, 40); c.fillRect(380, 150, 3, 30);
    return this.canvasQuad(cv, 'uv-secret', 0, true);
  },

  // ---------- per-frame ----------
  update(dt) {
    this.updatePellets(dt);
    this.updateFlareAmmo(dt);
    const J = Input.justPressed;
    // swap the right hand (the teal hand never swaps)
    let dir = 0;
    // HAND WHEEL: hold [Tab] (or hold [X] / pad Y) to open it, aim with the mouse or stick, release to equip.
    // A quick tap of [X] still cycles to the next hand.
    const K = Input.keys, held = !!(K.Tab || K.KeyX || Input.pad.buttons[3]);
    if (held) {
      this.holdT += dt;
      if (!this.wheelOpen && !this.handsLost && (K.Tab || this.holdT > 0.22)) this.openWheel();
    } else if (this.holdT > 0) {
      if (this.wheelOpen) this.closeWheel(true);
      else if (!this.handsLost) dir = 1;
      this.holdT = 0;
    }
    // (the scroll wheel no longer swaps hands: one notch of a free-spinning wheel fired off several swaps)
    Input.wheel = 0;
    if (dir) this.cycle(dir);
    if (this.swapT > 0) {
      this.swapT -= dt;
      // the old hand spins as it drops out of view; at the bottom the new one is fitted and rises
      if (this.swapT < SWAP_TIME / 2 && this.cur !== this.swapTo) { this.cur = this.swapTo; sfx('dock', Player.body.pos); Particles.burst(GrabPack.muzzle[1], 8, 'steam'); Player.addTrauma(0.04); }
    }
    this.updateFuses(dt);
    if (J.has('KeyG') && this.hasMask) this.toggleMask();
    if (J.has('KeyB') && LostPack.gone) GrabPack.showHint('STARBY IS GONE - you only have your penlight ([F])');
    else if (J.has('KeyB')) { this.blacklight = !this.blacklight; sfx('uiClick'); GrabPack.showHint(this.blacklight ? 'STARBY: BLACKLIGHT ON - hidden ink glows in the beam' : 'STARBY: FLASHLIGHT'); }
    this.maskT = damp(this.maskT, this.maskOn ? 1 : 0, this.maskOn ? 4 : 8, dt);
    this.maskShowT = Math.max(0, (this.maskShowT || 0) - dt);
    if (this.charge > 0) { this.charge -= dt; if (this.charge <= 0) { this.charge = 0; this.element = null; GrabPack.showHint('CONDUIT: the stored ' + 'charge has drained away'); } }
    this.updateGas(dt);
    this.updateSecrets(dt);
    this.updateOverlays(dt);
    this.updateWheelDom();
    // PIP's face texture on the glove
    this.pipTimer -= dt;
    if (this.pipAsset && this.pipTimer <= 0) {
      this.pipTimer = 1 / 12;
      const gl = Renderer.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.pipAsset.materials[0].tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.pipAsset.canvas);
    }
    if (typeof StarbyFace !== 'undefined' && StarbyFace.ready) StarbyFace.update(dt, Pip.faceCanvas);
  },
  // fuses you have not found hum and give off a slow amber pulse; once you have tried the empty fuse box,
  // Starby points at it (his compass face) and Morsel will go and fetch it if you stay stuck
  updateFuses(dt) {
    if (this.fuseHunt) { const f = this.pickups.find(p => p.kind === 'key' && p.key === this.fuseHunt); if (!f || f.taken) this.fuseHunt = null; else this.fuseHuntT += dt; }
    this.fuseT -= dt;
    if (this.fuseT > 0 || !Game.isGameplay()) return;
    this.fuseT = 1.3;
    const e = Player.body.pos;
    for (const p of this.pickups) {
      if (p.kind !== 'key' || p.key.indexOf('FUSE') !== 0 || p.taken || p.carried || p.sector !== Streaming.current) continue;
      const d = Math.hypot(p.pos[0] - e[0], p.pos[2] - e[2]), hunt = this.fuseHunt === p.key;
      if (d < (hunt ? 18 : 11)) sfx('fuseHum', p.pos);
      Lights.pulse(V3.set(this.tmp, p.pos[0], p.pos[1] + 0.25, p.pos[2]), 1.0, 0.55, 0.12, hunt ? 4.5 : 2.6, hunt ? 1.6 : 0.9, 1.1, 0.2);
    }
  },
  openWheel() {
    this.wheelOpen = true; this.wheelV[0] = 0; this.wheelV[1] = 0;
    this.wheelSel = this.swapT > 0 ? this.swapTo : this.cur;
    sfx('uiHover');
  },
  closeWheel(equip) {
    this.wheelOpen = false;
    if (equip && this.owned[this.wheelSel] && this.wheelSel !== (this.swapT > 0 ? this.swapTo : this.cur)) this.equip(this.wheelSel);
  },
  // the look input steers the wheel while it is open (the camera holds still)
  wheelAim(dx, dy) {
    const v = this.wheelV;
    v[0] = clamp(v[0] + dx, -120, 120); v[1] = clamp(v[1] + dy, -120, 120);
    const l = Math.hypot(v[0], v[1]);
    if (l < 30) return;
    // slots go clockwise from the top; pick the nearest slot you own
    const ang = Math.atan2(v[0], -v[1]);
    let best = -1, bd = 1e9;
    for (const k of WHEEL_SLOTS) { if (!this.owned[k]) continue; const d = Math.abs(wrapAngle(ang - wheelAng(k))); if (d < bd) { bd = d; best = k; } }
    if (best >= 0 && best !== this.wheelSel) { this.wheelSel = best; sfx('uiHover'); }
  },
  updateWheelDom() {
    let key = -1;
    if (this.wheelOpen) { key = this.wheelSel; for (let k = 0; k < HAND_COUNT; k++) key = key * 2 + this.owned[k]; }
    if (key === this.wheelDom) return;
    this.wheelDom = key;
    const w = document.getElementById('handWheel'); if (!w) return;
    // one slot per hand type, spaced round the circle clockwise from the top
    if (w.querySelectorAll('.slot').length !== WHEEL_SLOTS.length) {
      w.querySelectorAll('.slot').forEach(e => e.remove());
      for (const k of WHEEL_SLOTS) {
        const d = document.createElement('div'); d.className = 'slot';
        const a = wheelAng(k);
        d.style.left = (50 + Math.sin(a) * WHEEL_R * 100).toFixed(1) + '%'; d.style.top = (50 - Math.cos(a) * WHEEL_R * 100).toFixed(1) + '%';
        d.append(document.createElement('i'), document.createElement('span'));
        w.insertBefore(d, w.querySelector('.desc'));
      }
    }
    w.style.display = this.wheelOpen ? 'block' : 'none';
    const slots = w.querySelectorAll('.slot');
    for (let j = 0; j < slots.length; j++) {
      const i = WHEEL_SLOTS[j];
      slots[j].classList.toggle('sel', i === this.wheelSel);
      slots[j].classList.toggle('locked', !this.owned[i]);
      slots[j].querySelector('span').textContent = this.owned[i] ? (HAND_TYPES[i].name || HAND_TYPES[i].id) : '? ? ?';
    }
    const c = w.querySelector('.desc'); if (c) c.textContent = this.owned[this.wheelSel] ? HAND_TYPES[this.wheelSel].desc : '';
  },
  equip(n) {
    const h = GrabPack.hands[1];
    if (h.state !== HAND.DOCKED) GrabPack.release(h, false);
    this.swapTo = n; this.swapT = SWAP_TIME;
    sfx('handSwap');
    GrabPack.showHint('R HAND: ' + (HAND_TYPES[n].name || HAND_TYPES[n].id) + ' - ' + HAND_TYPES[n].desc);
  },
  cycle(dir) {
    let n = (this.swapT > 0 ? this.swapTo : this.cur);
    for (let k = 0; k < HAND_COUNT; k++) { n = (n + dir + HAND_COUNT) % HAND_COUNT; if (this.owned[n]) break; }
    if (n === (this.swapT > 0 ? this.swapTo : this.cur)) { if (this.ownedCount() < 2) GrabPack.showHint('Only the ROSE hand so far - find more hands'); return; }
    this.equip(n);
  },
  ownedCount() { let c = 0; for (const o of this.owned) c += o; return c; },
  toggleMask() {
    this.maskOn = !this.maskOn;
    sfx(this.maskOn ? 'maskOn' : 'maskOff');
    this.breathT = 0.6;
  },

  // ---------- pickups ----------
  // a caged pickup opens when the receptacle named by its lock has been powered
  locked(p) { if (p.lockIf && p.lockIf.indexOf('plush:') === 0) return !Plush.landed(+p.lockIf.slice(6)); if (p.lockIf && p.lockIf.indexOf('gel:') === 0) return !Gel.isOpen(+p.lockIf.slice(4)); if (p.lockIf && p.lockIf.indexOf('smoke:') === 0) return !Puzzles.cleared(+p.lockIf.slice(6)); if (p.lockIf && p.lockIf.indexOf('ward:') === 0) return !Ward.flags[p.lockIf.slice(5)]; if (p.lockIf && p.lockIf.indexOf('ekit:') === 0) return !ElementKit.isOpen(p.lockIf.slice(5));
    if (p.lockIf && p.lockIf.indexOf('work:') === 0) return !HandWork.isDone(p.lockIf.slice(5)); if (p.lockIf && p.lockIf.indexOf('panel:') === 0) { const b = Level.namedPanels[p.lockIf.slice(6)]; return !!(b && !b.broken); } if (p.lockIf && p.lockIf.indexOf('keypad:') === 0) return !Puzzles.isOpen(+p.lockIf.slice(7)); if (p.lockIf && p.lockIf.indexOf('push:') === 0) { const c = Level.namedPush[p.lockIf.slice(5)]; return !!(c && !c.moved); } if (!p.lock) return false; const r = Level.receptacles.find(q => q.action === p.lock); return !(r && r.powered); },
  nearestPickup() {
    let best = null, bd = 2.4;
    for (const p of this.pickups) {
      if (p.taken || p.carried || this.locked(p)) continue;
      const d = V3.dist(p.pos, Player.eyePos);
      if (d > bd) continue;
      V3.sub(this.tmp, p.pos, Player.eyePos); V3.normalize(this.tmp, this.tmp);
      if (V3.dot(this.tmp, Renderer.camFwd) < 0.55) continue;
      best = p; bd = d;
    }
    return best;
  },
  hasKey(k) { return this.pickups.some(p => p.kind === 'key' && p.key === k && p.taken); },
  promptFor(p) { return p.kind === 'vhs' ? '[E] TAKE THE TAPE' : p.kind === 'note' ? '[E] READ NOTE' : p.kind === 'collect' ? '[E] PICK UP ' + p.label : p.kind === 'key' ? '[E] TAKE ' + p.label : p.kind === 'upgrade' ? '[E] FIT THE ' + p.label : p.kind === 'mask' ? '[E] TAKE GAS MASK' : p.restore ? '[E] TAKE YOUR GRABPACK HANDS' : '[E] TAKE ' + (HAND_TYPES[p.type].name || HAND_TYPES[p.type].id + ' HAND'); },
  take(p) {
    p.taken = true;
    // a loose tape: it goes in your bag, and you watch it from the pause screen's VHS TAPES tab
    if (p.kind === 'vhs') { const T = TAPES[p.type]; Inventory.keep('tapes', p.type); sfx('pickup'); Pip.react('stars', 2.5); GrabPack.showHint('TAPE FOUND: ' + (T ? T.title : '') + ' - watch it under VHS TAPES on the pause screen'); return; }
    if (p.kind === 'upgrade') { Upgrades.take(p); return; }
    if (p.kind === 'note') { Inventory.readNote(p.note); if (p.note === 7) Game.revealName('file'); return; }
    if (p.kind === 'collect') {
      sfx('pickup'); Pip.react('stars', 2);
      const all = this.pickups.filter(q => q.kind === 'collect'), got = all.filter(q => q.taken).length;
      GrabPack.showHint('COLLECTIBLE: ' + p.label + (p.gold ? ' (GOLD)' : '') + '  (' + got + ' of ' + all.length + ')');
      if (p.c === 12) { Dialogue.say('MARIGOLD', '(very quietly) My music box. Oliver used to wind it for me every night, before... before all of it.'); Dialogue.say('MARIGOLD', 'He kept it. All this time, up here, he kept it wound.'); }
      return;
    }
    sfx('pickup');
    if (p.kind === 'key') {
      GrabPack.showHint(p.found ? p.found : p.key.indexOf('FUSE') === 0 ? 'FOUND: A FUSE - it fits the empty fuse box by this floor\'s gate'
        : p.key.indexOf('CELL') === 0 ? 'FOUND: A POWER CELL - it fits the green power terminal by this floor\'s store shutter'
          : 'FOUND: ' + p.label + ' - it opens a locked door somewhere');
      Pip.react('stars', 2.5);
      return;
    }
    if (p.restore) {
      this.handsLost = false; this.packShowT = 1.2;
      sfx('dock', Player.body.pos);
      GrabPack.showHint('HANDS ON - teal on the left, rose on the right. Look at something and fire');
      Dialogue.say('PIP', 'Click! Click! Hello, hands! I missed you two.');
    } else if (p.kind === 'mask') {
      this.hasMask = true; this.maskShowT = 2.2;
      GrabPack.showHint('GAS MASK - press [G] to put it on or take it off');
    } else {
      this.owned[p.type] = 1;
      this.swapTo = p.type; this.swapT = SWAP_TIME;
      GrabPack.showHint('NEW HAND: ' + (HAND_TYPES[p.type].name || HAND_TYPES[p.type].id) + ' - ' + HAND_TYPES[p.type].desc + '  (tap [X] to swap, hold for the hand wheel)');
    }
    Pip.react('stars', 2.5);
  },

  // ---------- FLARE: five shots, then the counter empties and recharges ----------
  // Each shot takes one off the green counter (5, 4, 3, 2, 1, 0). At 0 the round gauge loses its slices one by
  // one, then grows them back slice by slice while the counter climbs 0, 1, 2, 3, 4, 5 - only then can it fire.
  flareReady() { return this.flareAmmo > 0 && this.flareReloadT < 0; },
  flareSpent() {
    this.flareAmmo = Math.max(0, this.flareAmmo - 1);
    if (this.flareAmmo === 0) this.flareReloadT = 0;
  },
  // what the screen shows right now: the digit, how many of the 8 slices are lit, and whether it is ready
  flareDisplay() {
    const t = this.flareReloadT;
    if (t < 0) return { n: this.flareAmmo, lit: 8, ready: this.flareAmmo > 0, blink: -1 };
    if (t < FLARE_DRAIN) return { n: 0, lit: 8 - Math.min(8, Math.floor(t / FLARE_DRAIN * 9)), ready: false, blink: -1 };
    const k = Math.min(1, (t - FLARE_DRAIN) / FLARE_REFILL), lit = Math.min(8, Math.floor(k * 8 + 0.0001));
    return { n: Math.min(FLARE_SHOTS, Math.floor(k * FLARE_SHOTS + 0.0001)), lit, ready: false, blink: lit < 8 ? lit : -1 };
  },
  updateFlareAmmo(dt) {
    if (this.flareReloadT < 0) return;
    const was = this.flareDisplay();
    this.flareReloadT += dt;
    const now = this.flareDisplay();
    const at = GrabPack.muzzle ? GrabPack.muzzle[1] : Player.body.pos;
    if (this.flareReloadT >= FLARE_DRAIN + FLARE_REFILL) { this.flareReloadT = -1; this.flareAmmo = FLARE_SHOTS; sfx('click', at); sfx('relay', at); return; }
    // a soft tick as each slice grows back and each number comes up
    if (now.n !== was.n || (now.lit > was.lit && this.flareReloadT > FLARE_DRAIN)) sfx('click', at);
  },
  // the PRESSURE dial: cream enamel in a dark steel ring, and over its top the HUD arc band for band - green to
  // half, yellow to 85 %, red to the end - an empty track that fills in colour as the pressure builds, the needle
  // on it. In the red the face flashes
  drawPressDial(p, held) {
    const fill = held ? clamp(p, 0, 1) : 0, red = held && fill >= 0.85, bl = red && (Math.floor((typeof Game !== 'undefined' ? Game.time : 0) * 8) & 1);
    const key = Math.round(fill * 40) + '/' + (bl ? 1 : 0);
    if (key === this._pkey) return;
    this._pkey = key;
    // bold and simple, so it still reads when it is only a few pixels across: a dark steel bezel, a cream face,
    // one thick band over the top (an empty groove that fills green, yellow, red), five fat ticks and a big needle
    const cv = this.pressCanvas, c = cv.getContext('2d'), cx = 64, cy = 72, R0 = 38;
    c.clearRect(0, 0, 128, 128);
    c.fillStyle = 'rgb(46,48,52)'; c.beginPath(); c.arc(64, 64, 63, 0, Math.PI * 2); c.fill();
    c.fillStyle = bl ? 'rgb(255,200,186)' : 'rgb(232,226,208)'; c.beginPath(); c.arc(64, 64, 54, 0, Math.PI * 2); c.fill();
    const ang = q => Math.PI + q * Math.PI;
    c.lineCap = 'butt'; c.lineWidth = 17;
    c.strokeStyle = 'rgb(196,190,174)'; c.beginPath(); c.arc(cx, cy, R0, ang(0), ang(1)); c.stroke();
    for (const [a, b, col] of [[0, 0.5, '62,200,84'], [0.5, 0.85, '236,198,36'], [0.85, 1, '222,50,36']]) {
      const f = Math.min(Math.max(fill, a), b);
      if (f > a) { c.strokeStyle = 'rgb(' + col + ')'; c.beginPath(); c.arc(cx, cy, R0, ang(a), ang(f)); c.stroke(); }
    }
    c.strokeStyle = 'rgb(38,36,34)'; c.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { const a = ang(i / 4); c.beginPath(); c.moveTo(cx + Math.cos(a) * (R0 - 13), cy + Math.sin(a) * (R0 - 13)); c.lineTo(cx + Math.cos(a) * (R0 + 9), cy + Math.sin(a) * (R0 + 9)); c.stroke(); }
    // the needle, from the hub out to the pressure
    const na = ang(held ? fill : 0.02);
    c.strokeStyle = 'rgb(150,22,16)'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx - Math.cos(na) * 8, cy - Math.sin(na) * 8); c.lineTo(cx + Math.cos(na) * (R0 + 4), cy + Math.sin(na) * (R0 + 4)); c.stroke();
    c.fillStyle = 'rgb(28,28,30)'; c.beginPath(); c.arc(cx, cy, 8, 0, Math.PI * 2); c.fill();
    if (this.pressDial) {
      const gl = Renderer.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.pressDial.materials[0].tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
  },
  drawFlareScreen(n, lit, ready, blink) {
    const bl = blink >= 0 && (Math.floor((typeof Game !== 'undefined' ? Game.time : 0) * 6) & 1) ? blink : -1;
    const key = n + '/' + lit + '/' + (ready ? 1 : 0) + '/' + bl;
    if (key === this._fkey) return;
    this._fkey = key;
    const cv = this.flareCanvas, c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const on = ready ? 'rgb(96,255,120)' : 'rgb(70,220,96)', ghost = 'rgba(70,200,90,0.09)';
    c.fillStyle = 'rgb(4,14,7)'; c.fillRect(0, 0, W, H);
    // faint scan lines
    c.fillStyle = 'rgba(80,255,110,0.035)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2);
    // the seven-segment digit: unlit segments stay faintly visible like a real LCD
    const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg' }[n] || '';
    const dx = W / 2, top = 14, dw = 50, dh = 84, t = 11, half = dh / 2;
    const segs = { a: [dx - dw / 2 + t / 2, top, dw - t, t], g: [dx - dw / 2 + t / 2, top + half - t / 2, dw - t, t], d: [dx - dw / 2 + t / 2, top + dh - t, dw - t, t],
      f: [dx - dw / 2, top + t / 2, t, half - t / 2], b: [dx + dw / 2 - t, top + t / 2, t, half - t / 2],
      e: [dx - dw / 2, top + half, t, half - t / 2], c: [dx + dw / 2 - t, top + half, t, half - t / 2] };
    const seg = (r, lit) => {
      const [x, y, w, h] = r, cut = Math.min(w, h) / 2;
      c.beginPath();
      if (w > h) { c.moveTo(x, y + h / 2); c.lineTo(x + cut, y); c.lineTo(x + w - cut, y); c.lineTo(x + w, y + h / 2); c.lineTo(x + w - cut, y + h); c.lineTo(x + cut, y + h); }
      else { c.moveTo(x + w / 2, y); c.lineTo(x + w, y + cut); c.lineTo(x + w, y + h - cut); c.lineTo(x + w / 2, y + h); c.lineTo(x, y + h - cut); c.lineTo(x, y + cut); }
      c.closePath(); c.fillStyle = lit ? on : ghost; c.shadowColor = lit ? 'rgba(90,255,120,0.9)' : 'transparent'; c.shadowBlur = lit ? 8 : 0; c.fill();
    };
    for (const k of 'abcdefg') seg(segs[k], SEG.includes(k));
    c.shadowBlur = 0;
    // the round gauge: eight pie slices with dark spokes between them, inside a thin ring
    const cx = W / 2, cy = 148, R = 40, a0 = -Math.PI / 2;
    c.lineWidth = 3; c.strokeStyle = 'rgba(80,230,100,0.55)'; c.beginPath(); c.arc(cx, cy, R + 4, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 8; i++) {
      const lt = i < lit || i === bl;
      c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, a0 + i * Math.PI / 4, a0 + (i + 1) * Math.PI / 4); c.closePath();
      c.fillStyle = lt ? (i === bl ? 'rgba(96,255,120,0.55)' : on) : ghost;
      c.shadowColor = lt ? 'rgba(90,255,120,0.8)' : 'transparent'; c.shadowBlur = lt ? 6 : 0; c.fill();
    }
    c.shadowBlur = 0; c.strokeStyle = 'rgb(4,14,7)'; c.lineWidth = 4;
    for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 4; c.beginPath(); c.moveTo(cx - Math.cos(a) * (R + 1), cy - Math.sin(a) * (R + 1)); c.lineTo(cx + Math.cos(a) * (R + 1), cy + Math.sin(a) * (R + 1)); c.stroke(); }
    c.fillStyle = 'rgb(4,14,7)'; c.beginPath(); c.arc(cx, cy, 5, 0, Math.PI * 2); c.fill();
    if (this.flareScreen) {
      const gl = Renderer.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.flareScreen.materials[0].tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    }
  },

  // ---------- FLARE: burning pellets ----------
  fireFlare(from, to) {
    const d = V3.sub(V3.create(), to, from); V3.normalize(d, d);
    this.pellets.push({ pos: V3.create(from[0], from[1], from[2]), vel: V3.create(d[0] * 32, d[1] * 32 + 1.2, d[2] * 32), t: 0 });
    sfx('blast', from); sfx('lanternBurst', from); Player.addTrauma(0.12);
    Particles.burst(from, 10, 'ember'); Lights.pulse(from, 1.0, 0.5, 0.15, 4, 3, 0.15, 0);
  },
  updatePellets(dt) {
    const o = this.tmp, d = this.tmp3 || (this.tmp3 = V3.create());
    for (let i = this.pellets.length - 1; i >= 0; i--) {
      const P = this.pellets[i]; P.t += dt;
      P.vel[1] -= 4.5 * dt;
      const step = V3.len(P.vel) * dt; V3.copy(o, P.pos); V3.scale(d, P.vel, 1 / (V3.len(P.vel) || 1));
      if (gameRng() < dt * 40) Particles.burst(P.pos, 1, 'ember');
      let hit = false;
      const fake = { pos: V3.create(), side: 1, state: HAND.FLYING, prev: o };
      // creatures first (the Epxirtype, Clara the cherub and Samuel the seraph, every Act III creature), then the world
      const M = Monster;
      if (M.active && M.visible && !M.inVent) {
        const px = M.hitPoint[0] - o[0], py = M.hitPoint[1] - o[1], pz = M.hitPoint[2] - o[2], t = clamp(px * d[0] + py * d[1] + pz * d[2], 0, step);
        if (Math.hypot(px - d[0] * t, py - d[1] * t, pz - d[2] * t) < 0.9) { V3.addScaled(fake.pos, o, d, t); M.stunTimer = Math.max(M.stunTimer, 2.4); M.flinchAmt = 1; sfx('monsterHurt', M.pos); hit = true; }
      }
      if (!hit && Physics.raycast(o, d, step + 0.05, LAYER.HAND, GrabPack.hit)) { V3.copy(fake.pos, GrabPack.hit.point); hit = true; }
      if (hit || P.t > 3) {
        const at = hit ? fake.pos : P.pos;
        Flares.at(at);
        Particles.burst(at, 30, 'ember'); Particles.burst(at, 10, 'spark');
        this.pellets.splice(i, 1);
        continue;
      }
      V3.addScaled(P.pos, P.pos, P.vel, dt);
    }
  },

  // ---------- gas ----------
  inGas(p) {
    // (the smog hugs the floor: up on a ledge you are above it)
    for (const z of GAS_ZONES) if ((!z.off || z.fade > 0.4) && p[0] > z.x0 && p[0] < z.x1 && p[2] > z.z0 && p[2] < z.z1 && p[1] < (z.top || 3.0)) return z;
    return null;
  },
  updateGas(dt) {
    const b = Player.body.pos, z = Game.isGameplay() && !Player.hidden ? this.inGas(b) : null;
    if (z && !this.maskOn && !this.gasDisabled) {
      this.gasT += dt;
      if (!this.gasHinted) { this.gasHinted = true; GrabPack.showHint(this.hasMask ? 'TOXIC LINT SMOG - put on your gas mask [G]!' : 'TOXIC LINT SMOG - get out, find a gas mask!'); }
      this.coughT -= dt;
      if (this.coughT <= 0) { this.coughT = 1.2 + gameRng() * 0.6; sfx('cough'); Player.addTrauma(0.15); }
      if (this.gasT > 1.0 && !Game.invulnerable) {
        Player.health -= 7 * dt; Player.hurtTimer = 2;
        if (Player.health <= 0) Game.onPlayerDied('CHOKED ON THE SMOG');
      }
    } else this.gasT = Math.max(0, this.gasT - dt * 2);
    // breathing through the filters
    if (this.maskOn && Game.isGameplay()) {
      this.breathT -= dt;
      const fast = Player.sprinting || state === STATE.CHASE_SEQUENCE;
      if (this.breathT <= 0) { this.breathT = fast ? 1.8 : 3.4; sfx('maskBreath'); }
    }
    // the smog itself: drifting puffs
    for (const zz of GAS_ZONES) {
      const F = zz.fade === undefined ? (zz.off ? 0 : 1) : zz.fade; if (F <= 0 || !Streaming.visible[zz.sector]) continue;
      // it wells up out of the grates in thick curling heads, hot red at the mouth...
      if (zz.grates && !zz.off) for (const g of zz.grates) if (gameRng() < dt * 9) this.smoke(g[0] + (gameRng() - 0.5) * 0.5, 0.12, g[1] + (gameRng() - 0.5) * 0.5, 0.34, 0.75, 3.4, 0.62, true, 0.9 + gameRng() * 0.6);
      // and it hangs about the room in banks: heavy and dark low down, thinner and brighter over your head
      if (gameRng() > dt * 9 * F * Math.max(1, Math.min(4, (zz.x1 - zz.x0) * (zz.z1 - zz.z0) / 45))) continue;
      const y = Math.pow(gameRng(), 1.6) * Math.min(3, (zz.top || 3) - 0.6), hi = y / 3;
      this.smoke(zz.x0 + gameRng() * (zz.x1 - zz.x0), 0.25 + y, zz.z0 + gameRng() * (zz.z1 - zz.z0), 0.8, 0.5 + gameRng() * 0.4, 5.5, 0.5 - hi * 0.2, false, 0);
    }
  },
  smoke(x, y, z, size, grow, life, alpha, hot, up) {
    const q = Particles.spawn(PKIND.STEAM, x, y, z); if (!q) return;
    q.size = size; q.grow = grow; q.max = life * (0.8 + gameRng() * 0.4); q.alpha = alpha; q.spin = (gameRng() - 0.5) * 0.5; q.gravity = hot ? -0.35 : -0.03; q.drag = 0.7;
    V3.set(q.vel, (gameRng() - 0.5) * 0.35, up, (gameRng() - 0.5) * 0.35);
    const k = 0.75 + gameRng() * 0.4; if (hot) V3.set(q.color, 0.62 * k, 0.045 * k, 0.03 * k); else V3.set(q.color, 0.36 * k, 0.022 * k, 0.022 * k);
  },

  // ---------- blacklight secrets ----------
  updateSecrets(dt) {
    for (let i = 0; i < this.secrets.length; i++) {
      const S = this.secrets[i], p = S.s.pos;
      // the blacklight beam on it - or a LANTERN flash close by in the last few seconds
      if (S.flashT > 0) S.flashT -= dt;
      const lit = (S.flashT > 0 && Streaming.visible[S.s.sector]) || (this.blacklight && Player.flashOn && Streaming.visible[S.s.sector] && this.inBeam(V3.set(this.tmp, p[0], p[1], p[2])));
      S.reveal = damp(S.reveal, lit ? 1 : 0, 5, dt);
      if (S.reveal > 0.8 && !this.secretsFound[i] && V3.dist(this.tmp, Player.eyePos) < 7) {
        this.secretsFound[i] = 1;
        let n = 0; for (const f of this.secretsFound) n += f;
        Pip.react('stars', 3);
        sfx('pipChirp');
        GrabPack.showHint('SECRET FOUND ' + n + ' / ' + this.secrets.length);
      }
    }
  },

  // ---------- overlays (mask lenses, smog tint) ----------
  updateOverlays() {
    if (this.overlay) {
      const v = this.maskT;
      // putting it on, you watch the 3D inside of the mask come down; the lens view only appears once it is
      // fully on your face. Taking it off, the lens view lifts away.
      const on = this.maskOn, show = (on ? v >= 0.93 : v > 0.04) && (Game.isGameplay() || state === STATE.PAUSED);
      this.overlay.style.display = show ? 'block' : 'none';
      if (show) {
        const e = on ? 0 : 1 - v;
        this.overlay.style.opacity = on ? clamp((v - 0.93) / 0.05, 0, 1).toFixed(2) : '1';
        this.overlay.style.transform = 'translateY(' + (e * -105).toFixed(1) + '%) rotate(' + (e * 3).toFixed(2) + 'deg) scale(' + (1 + e * 0.08).toFixed(3) + ')';
        const fog = this.overlay.querySelector('.fog');
        if (fog) fog.style.opacity = (Math.max(0, Math.sin(Game.time * (Player.sprinting ? 3.4 : 1.85))) * 0.35).toFixed(2);
      }
    }
    if (this.gasOverlay) {
      const g = clamp(this.gasT * 0.35, 0, 0.55) * (this.maskOn ? 0 : 1);
      this.gasOverlay.style.opacity = g.toFixed(2);
    }
  },

  // ---------- hand stats ----------
  stunFor(side) { return side === 1 ? HAND_TYPES[this.cur].stun : LeftHand.stun(); },
  effectFor(side) { return side === 1 ? HAND_TYPES[this.cur].id : 'ROSE'; },
  // the PRESSURE hand's charged hit: shatters cracked panels, closed vents and glass, throws enemies back
  pressure: 0, pressureHeld: false, pressureShot: 0,
  // the PRESSURE hand clamped on and building: it holds dead still on the mark, and from half pressure white
  // steam jets out of the vents on BOTH SIDES of the hand (left and right of the knuckles, sideways along the
  // surface it is clamped to) - a thin wisp at first, hard jets in the red (past 85 %), with a hiss
  pressureSteam(h, dt) {
    const p = this.pressure, n = h.latchNormal;
    if (p < 0.5) { this.hissT = 0; return; }
    const red = p >= 0.85;
    // the hand's own frame on the surface (as Game.submitHands lays it): fingers along e, its sides along lat
    const e = this._pe || (this._pe = V3.create()), lat = this._pl || (this._pl = V3.create());
    if (Math.abs(n[1]) < 0.7) V3.set(e, 0, 1, 0); else V3.copy(e, Math.abs(h.dir[1]) < 0.95 ? h.dir : Renderer.camFwd);
    V3.addScaled(e, e, n, -V3.dot(e, n)); if (V3.len(e) < 0.1) V3.copy(e, Renderer.camRight); V3.normalize(e, e);
    V3.cross(lat, e, n); V3.normalize(lat, lat);
    this.steamAcc = (this.steamAcc || 0) + dt * (red ? 70 : 14);
    while (this.steamAcc > 1) {
      this.steamAcc -= 1;
      const sd = gameRng() < 0.5 ? -1 : 1, j = (gameRng() - 0.5) * 0.03;
      // the vent: 9 cm out to that side of the middle of the hand, a little up the back of it
      const ox = h.pos[0] + lat[0] * sd * 0.09 + n[0] * 0.05 + e[0] * (0.01 + j), oy = h.pos[1] + lat[1] * sd * 0.09 + n[1] * 0.05 + e[1] * (0.01 + j), oz = h.pos[2] + lat[2] * sd * 0.09 + n[2] * 0.05 + e[2] * (0.01 + j);
      const sp = Particles.spawn(PKIND.STEAM, ox, oy, oz);
      if (!sp) break;
      sp.size = red ? 0.03 : 0.02; sp.grow = red ? 0.4 : 0.22; sp.max = 0.45 + gameRng() * 0.3; sp.alpha = red ? 0.55 : 0.32; V3.set(sp.color, 0.88, 0.9, 0.92);
      // jetting straight out sideways, a little off the surface, rising as it slows
      const v = (red ? 1.6 : 0.8) + gameRng() * 0.5, spread = (gameRng() - 0.5) * 0.25;
      V3.set(sp.vel, lat[0] * sd * v + n[0] * 0.25 + e[0] * spread, lat[1] * sd * v + n[1] * 0.25 + e[1] * spread + 0.15, lat[2] * sd * v + n[2] * 0.25 + e[2] * spread);
    }
    if (!red) { this.hissT = 0; return; }
    this.hissT = (this.hissT || 0) - dt;
    if (this.hissT <= 0) { this.hissT = 0.42; sfx('steamBurst', h.pos); }
  },
  bellowsBlast(pos, charge, skip) {
    const ch = charge === undefined ? 0.6 : charge;
    sfx('blast', pos); Player.addTrauma(0.25);
    Particles.burst(pos, 24, 'steam'); Particles.burst(pos, 10, 'debris');
    // the burst also catches anything breakable close by (a pane beside the one you hit cracks too)
    for (const b of Level.breakables) {
      if (b === skip || b.broken) continue;
      const dx = Math.max(0, Math.abs(pos[0] - b.c[0]) - b.h[0]), dy = Math.max(0, Math.abs(pos[1] - b.c[1]) - b.h[1]), dz = Math.max(0, Math.abs(pos[2] - b.c[2]) - b.h[2]);
      if (Math.hypot(dx, dy, dz) < 1.2) Level.hitBreakable(b, ch, pos);
    }
    if (Monster.active && Monster.visible && V3.dist(Monster.pos, pos) < 3.2) {
      const dx = Monster.pos[0] - Player.body.pos[0], dz = Monster.pos[2] - Player.body.pos[2], d = Math.hypot(dx, dz) || 1;
      Monster.pos[0] += dx / d * 1.4; Monster.pos[2] += dz / d * 1.4; Monster.stunTimer = Math.max(Monster.stunTimer, 1.8); Monster.flinchAmt = 1;
    }
  },
  // ---------- the CONDUIT's elements ----------
  // it drinks in whatever it touches: a live node (SHOCK - the only thing a charge socket takes), a burner (FIRE)
  // or a coolant tank (ICE), and holds it for 20 seconds
  element: null, conduitCanvas: null, conduitAsset: null, conduitEdge: null, flareMark: null,
  flareAmmo: 5, flareReloadT: -1, flareCanvas: null, flareScreen: null, _fkey: '',
  absorb(el, pos) {
    this.element = el; this.charge = Upgrades.hold;
    const c = CONDUIT_COL[el];
    Lights.pulse(pos, c[0], c[1], c[2], 3.5, 3, 0.45, 0);
    sfx(el === 'SHOCK' ? 'tether' : el === 'FIRE' ? 'flameBurst' : 'iceBurst', pos);
    Particles.burst(pos, 16, el === 'ICE' ? 'steam' : 'spark');
    GrabPack.showHint(el === 'SHOCK' ? 'CONDUIT: ELECTRIC (' + Upgrades.hold + ' s) - fire it into a CHARGE SOCKET'
      : el === 'FIRE' ? 'CONDUIT: FIRE (' + Upgrades.hold + ' s) - fire it at a rope bow to burn it away (or at boards, a monster)'
      : 'CONDUIT: ICE (' + Upgrades.hold + ' s) - fire it at rose gel to freeze it, then break it with the PRESSURE hand (or freeze a steam vent)');
  },
  // a FIRE or ICE CONDUIT hand landing: it lets the whole charge go at once
  elementBurst(pos) {
    const el = this.element; if (!el || el === 'SHOCK' || !(this.charge > 0)) return false;
    this.charge = 0; this.element = null;
    const near = (x, z, r) => Math.hypot(x - pos[0], z - pos[2]) < r;
    const kit = ElementKit.burst(el, pos) + Gel.burst(el, pos); let hit = kit;
    if (el === 'FIRE') {
      sfx('flameBurst', pos); Particles.burst(pos, 16, 'flame'); Particles.burst(pos, 22, 'ember'); Particles.burst(pos, 10, 'spark'); Particles.burst(pos, 6, 'steam'); Lights.pulse(pos, 1.0, 0.45, 0.1, 7, 5, 0.7, 0);
      for (const b of Level.breakables) {
        if (b.broken || b.kind !== 'panel') continue;
        const dx = Math.max(0, Math.abs(pos[0] - b.c[0]) - b.h[0]), dy = Math.max(0, Math.abs(pos[1] - b.c[1]) - b.h[1]), dz = Math.max(0, Math.abs(pos[2] - b.c[2]) - b.h[2]);
        if (Math.hypot(dx, dy, dz) < 1.4) { Level.breakPanel(b); hit++; }
      }
      if (hit && !kit) GrabPack.showHint('IT GOES UP IN FLAMES');
    } else {
      sfx('iceBurst', pos); Particles.burst(pos, 26, 'steam'); Particles.burst(pos, 14, 'spark'); Lights.pulse(pos, 0.45, 0.85, 1.0, 6, 5, 0.7, 0);
      for (const v of Level.steam) if (near(v.pos[0], v.pos[2], 3.2)) { v.frozenT = 15; hit++; }
      if (hit && !kit) GrabPack.showHint('FROZEN SOLID - for now');
    }
    if (Monster.active && Monster.visible && V3.dist(Monster.pos, pos) < 3.6) { Monster.stunTimer = Math.max(Monster.stunTimer, el === 'ICE' ? 3.2 : 2.2); Monster.flinchAmt = 1; }
    return true;
  },
  // the screen: a rounded panel in the element's colour with its sign and a little face; plain grey with a
  // flat face when empty
  // Source: [ASSUMED] screen colours: bezel #3a3d40; empty panel #c3c8c4 with a face disc #d8dcd8 and grey ink
  // #6b706d; electric #5ccf55, fire #e2552a, ice #5cc6e2, each with a cream sign #fff7e8 and a darker face of
  // its own (electric #2f6b2a, fire #7a2a10, ice #2a6a80)
  drawConduitScreen(el, force) {
    const key = el || 'NONE';
    if (!force && key === this._cscreen) return;
    this._cscreen = key;
    const cv = this.conduitCanvas, c = cv.getContext('2d'), W = cv.width, H = cv.height;
    c.clearRect(0, 0, W, H);
    const bg = { NONE: '#c3c8c4', SHOCK: '#5ccf55', FIRE: '#e2552a', ICE: '#5cc6e2' }[key];
    // a shield: broad across the top with its corners cut off, drawing in to a flat foot
    const shield = m => { const X = q => m + (W - 2 * m) * q, Y = q => m + (H - 2 * m) * q; c.beginPath(); c.moveTo(X(0.16), Y(0)); c.lineTo(X(0.84), Y(0)); c.lineTo(X(1), Y(0.17)); c.lineTo(X(0.87), Y(0.93)); c.lineTo(X(0.8), Y(1)); c.lineTo(X(0.2), Y(1)); c.lineTo(X(0.13), Y(0.93)); c.lineTo(X(0), Y(0.17)); c.closePath(); };
    c.fillStyle = 'rgb(74,77,82)'; shield(1); c.fill(); c.fillStyle = 'rgb(24,25,28)'; shield(W * 0.045); c.fill();
    if (force === 'edge') return;
    c.fillStyle = bg; c.beginPath(); c.roundRect(W * 0.17, H * 0.12, W * 0.66, H * 0.7, 11); c.fill();
    const ink = key === 'NONE' ? '#6b706d' : '#fff7e8';
    c.fillStyle = ink; c.strokeStyle = key === 'NONE' ? '#6b706d' : '#7a2a10'; c.lineWidth = 4; c.lineCap = 'round';
    const cx = W / 2, cy = H / 2 + 2;
    if (key === 'NONE') {
      c.beginPath(); c.arc(cx, cy, 30, 0, Math.PI * 2); c.fillStyle = '#d8dcd8'; c.fill();
      c.fillStyle = ink; c.fillRect(cx - 14, cy - 8, 6, 6); c.fillRect(cx + 8, cy - 8, 6, 6); c.fillRect(cx - 10, cy + 10, 20, 4);
    } else {
      c.beginPath();
      if (key === 'FIRE') { c.moveTo(cx, cy - 38); c.bezierCurveTo(cx + 30, cy - 10, cx + 30, cy + 30, cx, cy + 32); c.bezierCurveTo(cx - 30, cy + 30, cx - 30, cy - 4, cx - 10, cy - 18); c.quadraticCurveTo(cx - 6, cy - 4, cx, cy - 38); }
      else if (key === 'SHOCK') { c.moveTo(cx + 6, cy - 38); c.lineTo(cx - 20, cy + 4); c.lineTo(cx - 2, cy + 4); c.lineTo(cx - 8, cy + 36); c.lineTo(cx + 22, cy - 8); c.lineTo(cx + 4, cy - 8); c.closePath(); }
      if (key !== 'ICE') c.fill();
      else { c.strokeStyle = ink; c.lineWidth = 6; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.moveTo(cx - Math.cos(a) * 34, cy - Math.sin(a) * 34); c.lineTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34); } c.stroke(); c.beginPath(); c.arc(cx, cy, 16, 0, Math.PI * 2); c.fillStyle = ink; c.fill(); }
      // a little smile
      const ec = key === 'ICE' ? '#2a6a80' : key === 'SHOCK' ? '#2f6b2a' : '#7a2a10';
      c.fillStyle = ec; c.fillRect(cx - 9, cy + 2, 4, 6); c.fillRect(cx + 5, cy + 2, 4, 6);
      c.strokeStyle = ec; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy + 10, 7, 0.2, Math.PI - 0.2); c.stroke();
    }
    if (this.conduitAsset) {
      const gl = Renderer.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.conduitAsset.materials[0].tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    }
  },
  // the Lantern hand's blinding burst (also fired when it hits a wall)
  lanternBurst(pos) {
    Lights.pulse(pos, 0.75, 0.55, 1.0, 9, 9, 0.7, 0);
    Particles.burst(pos, 30, 'spark');
    sfx('lanternBurst', pos);
    const P = Renderer.post; P.flash = 0.25; P.flashTint[0] = 0.8; P.flashTint[1] = 0.65; P.flashTint[2] = 1.0;
    if (Monster.active && Monster.visible && V3.dist(Monster.pos, pos) < 7 && !Boss.active) { Monster.stunTimer = Math.max(Monster.stunTimer, 2.6); Monster.setState(MSTATE.STUNNED); }
    else if (Boss.active && V3.dist(Monster.pos, pos) < 7) Monster.stunTimer = Math.max(Monster.stunTimer, 1.2);
  },

  // ---------- rendering ----------
  // a VHS tape lying flat, in its owner's colours with its label on (`g`: how much it glints)
  drawTape(id, tx, ty, tz, tyaw, g) {
    const R = RenderQueue;
    // the shell in its owner's colour (Harlan's black with grey accents)
    const TP = TAPES[id], sc = TapeFaces.shell(TP);
    const it = Sculpt.ready('vhs_tape') ? R.trs('vhs_tape', MAT.plastic, tx, ty, tz, tyaw, 0, 0, 1, 1, 1) : R.trs('box', MAT.plastic, tx, ty + 0.0125, tz, tyaw, 0, 0, 0.19, 0.025, 0.105);
    if (it) { it.tint[0] = sc[0]; it.tint[1] = sc[1]; it.tint[2] = sc[2]; it.emis[0] = g; it.emis[1] = g * 0.7; it.emis[2] = g * 0.2; }
    if (TP && TP.owner === 'harlan') for (const o of [-0.08, 0.08]) { const a = R.trs('box', MAT.plastic, tx + Math.cos(tyaw) * o, ty + 0.0125, tz - Math.sin(tyaw) * o, tyaw, 0, 0, 0.018, 0.027, 0.107); if (a) { a.tint[0] = a.tint[1] = 0.55; a.tint[2] = 0.58; } }
    // the masking-tape strip with the owner's name, laid along the top label, a little crooked
    const lab = Gear.tapeLabels && Gear.tapeLabels[(TP && TP.owner) || 'company'];
    if (lab) {
      const ly = tyaw + (((id * 37) % 11) - 5) * 0.012, cl = Math.cos(ly), sl = Math.sin(ly), cy0 = Math.cos(tyaw), sy0 = Math.sin(tyaw);
      V3.set(_gt.fe, tx - sy0 * 0.033, ty + (Sculpt.ready('vhs_tape') ? 0.0268 : 0.0256), tz - cy0 * 0.033);
      V3.set(_gt.fT, cl, 0, -sl); V3.set(_gt.fU, sl, 0, cl); V3.set(_gt.fN, 0, -1, 0);
      basisMatrix(_gt.m, _gt.fe, _gt.fT, _gt.fU, _gt.fN, 0.13, 0.032, 1);
      const q = AssetQueue.push(lab, _gt.m, false); if (q) { q.tint[3] = 0.04 + g * 0.25; }
    }
  },
  submit(vis) {
    const R = RenderQueue, t = Game.time;
    // flare pellets: a white-hot core in an orange glow
    for (const P of this.pellets) {
      const c = R.trs('sphereLow', MAT.screen, P.pos[0], P.pos[1], P.pos[2], 0, 0, 0, 0.05, 0.05, 0.05, false); if (c) { c.emis[0] = 6; c.emis[1] = 4; c.emis[2] = 1.5; }
      const g = R.trs('sphereLow', MAT.screen, P.pos[0], P.pos[1], P.pos[2], 0, 0, 0, 0.12, 0.12, 0.12, false); if (g) { g.emis[0] = 2.5; g.emis[1] = 0.8; g.emis[2] = 0.1; }
    }
    for (const p of this.pickups) {
      // (a hidden pickup is drawn where it sits by the module that owns it)
      if (p.taken || !vis[p.sector] || p.hide) continue;
      // still zipped up in its sack (Plush draws the sack, and the plush as it falls out)
      if (p.lockIf && p.lockIf.indexOf('plush:') === 0 && !Plush.landed(+p.lockIf.slice(6))) continue;
      const bob = p.carried ? 0 : Math.sin(t * 2 + p.pos[0]) * 0.03;
      if (p.kind === 'note') {
        // a sheet of aged paper: pinned flat to a wall, or lying on a desk / the floor, with a few ruled lines
        const w = p.wall, P = p.pos, yaw = w ? Math.atan2(w[0], w[1]) : 0.35 + p.note;
        const sheet = w ? R.trs('box', MAT.porcelain, P[0], P[1], P[2], yaw, 0, 0, 0.21, 0.29, 0.004) : R.trs('box', MAT.porcelain, P[0], P[1], P[2], yaw, 0, 0, 0.21, 0.004, 0.29);
        if (sheet) { sheet.tint[0] = 1.25; sheet.tint[1] = 1.12; sheet.tint[2] = 0.86; }
        for (let k = 0; k < 5; k++) {
          const off = 0.09 - k * 0.04, c = Math.cos(yaw), sn = Math.sin(yaw);
          const ln = w ? R.trs('box', MAT.rubber, P[0] + w[0] * 0.004, P[1] + off, P[2] + w[1] * 0.004, yaw, 0, 0, 0.15, 0.006, 0.002, false)
            : R.trs('box', MAT.rubber, P[0] + sn * off, P[1] + 0.003, P[2] + c * off, yaw, 0, 0, 0.15, 0.002, 0.006, false);
          if (ln) { ln.tint[0] = 0.5; ln.tint[1] = 0.45; ln.tint[2] = 0.4; }
        }
        if (w) R.trs('sphereLow', MAT.paint, P[0] + w[0] * 0.01, P[1] + 0.12, P[2] + w[1] * 0.01, 0, 0, 0, 0.012, 0.012, 0.012, false);
        continue;
      }
      if (p.kind === 'upgrade') { Upgrades.draw(p, t); continue; }
      if (p.kind === 'vhs') { this.drawTape(p.type, p.pos[0], p.pos[1], p.pos[2], p.pos[0] * 3.7, 0.12 + 0.12 * Math.sin(t * 3)); continue; }
      if (p.kind === 'key' && p.key.indexOf('CELL') === 0) {
        // the POWER CELL standing on its stand (in its glass case until that is cracked), its core pulsing - brighter
        // while you are hunting it
        PowerCell.draw(R, p.pos, PC_UP, 0.6, 0.75 + 0.25 * Math.sin(t * 3) + (Gear.fuseHunt === p.key ? 0.3 : 0), 1);
        continue;
      }
      if (p.kind === 'key' && p.key.indexOf('FUSE') === 0) {
        // a real cartridge fuse (not the power cell), turning slowly and bobbing, half as big again so you can
        // see it from across the room; its filament glows brighter while you are hunting it
        FuseBox.drawFuse(R, V3.set(this.tmp, p.pos[0], p.pos[1] + 0.14 + bob, p.pos[2]), t * 1.2, 0.75 + 0.25 * Math.sin(t * 7) + (Gear.fuseHunt === p.key ? 0.35 : 0), 1.5);
      } else if (p.kind === 'key') {
        // an old brass key on a loop of string with a paper tag, turning slowly
        const ky = t * 1.2;
        const it = Sculpt.ready('key_brass') ? R.trs('key_brass', MAT.copper, p.pos[0], p.pos[1] + 0.1 + bob, p.pos[2], ky, 0, 0.25, 1.6, 1.6, 1.6) : null;
        if (it) { it.tint[0] = 1.45; it.tint[1] = 1.12; it.tint[2] = 0.5; }
        Cast.pt(this.tmp, p.pos, ky, -0.06, 0.1 + bob, 0);
        const tg = R.trs('box', MAT.porcelain, this.tmp[0], this.tmp[1] - 0.04, this.tmp[2], ky, 0, 0.3, 0.07, 0.045, 0.004); if (tg) { tg.tint[0] = 1.1; tg.tint[1] = 1.0; tg.tint[2] = 0.8; }
      } else if (p.kind === 'collect') {
        // a plush critter sitting up on the floor, turning slowly (no bob: it sits where it landed)
        Plush.draw(R, p.c, p.pos[0], p.pos[1] + 0.005, p.pos[2], t * 0.7, 1);
      } else if (p.restore) { this.drawPackPickup(p.pos[0], p.pos[1], p.pos[2], bob); }
      else if (p.kind === 'hand') {
        // the same model you wear when it is on your arm (glove, steel linkage, its own fittings), standing on
        // its wrist with the fingers up and turning slowly so you see the back of it
        const a = t * 0.8, hp = this.tmp; V3.set(hp, p.pos[0], p.pos[1] + 0.06 + bob, p.pos[2]);
        const hu = this.hu || (this.hu = V3.create()), hf = this.hf || (this.hf = V3.create());
        V3.set(hu, Math.sin(a), 0.18, Math.cos(a)); V3.normalize(hu, hu);
        V3.set(hf, -hu[0] * 0.18, 1, -hu[2] * 0.18); V3.normalize(hf, hf);
        Game.drawLooseHand(p.type, hp, hu, hf, 1.25, true);
      } else {
        // the gas mask, turning slowly on the desk
        this.drawMask(p.pos[0], p.pos[1] + 0.14 + bob, p.pos[2], t * 0.6, 1.3);
      }
      // a soft glint so you notice it
      const g = R.trs('sphereLow', MAT.screen, p.pos[0], p.pos[1] + 0.3 + bob, p.pos[2], 0, 0, 0, 0.015, 0.015, 0.015, false);
      if (g) { g.emis[0] = 1.2; g.emis[1] = 1.1; g.emis[2] = 0.8; }
    }
    // hidden ink, glowing only in the blacklight beam
    for (const S of this.secrets) {
      if (S.reveal < 0.03 || !vis[S.s.sector]) continue;
      const p = S.s.pos;
      S.asset.materials[0].texEmissive = 3.5 * S.reveal;
      M4.compose(this.m, p[0], p[1], p[2], S.s.yaw, 0, 0, 2.2, 0.82, 1);
      AssetQueue.push(S.asset, this.m, false);
    }
  },
  // the gas mask model (front facing -z): sculpted face piece plus glassy lenses
  drawMask(x, y, z, yaw, sc, basis) {
    const R = RenderQueue;
    if (!Sculpt.ready('gasmask')) return;
    const it = R.push('gasmask', MAT.handRose);
    if (!it) return;
    it.tint[0] = it.tint[1] = it.tint[2] = 1;   // (its colours are its own: brick-red rubber, blue snout, ochre canisters)
    if (basis) it.model.set(basis); else M4.compose(it.model, x, y, z, yaw, 0, 0, sc, sc, sc);
    // CLEAR lenses: the lens holes stay open (you see straight through to the strap at the back, like real glass);
    // only a thin dark metal edge just inside each rim. Nothing on the mask glows
    const M = it.model;
    for (const sx of [-1, 1]) {
      // the lens edge: a thin metal ring seated in the rim (torus axis along local y, so turn it to face -z)
      V3.set(this.tmp, sx * 0.054, 0.04, -0.098); M4.transformPoint(this.tmp, M, this.tmp);
      const ring = R.push('torus', MAT.steel, false);
      if (ring) {
        V3.set(this.tmp2 || (this.tmp2 = V3.create()), -M[8], -M[9], -M[10]); V3.normalize(this.tmp2, this.tmp2);
        ringMatrix(ring.model, this.tmp, this.tmp2, 0.0385 * Math.hypot(M[0], M[1], M[2]));
        ring.model[4] *= 0.35; ring.model[5] *= 0.35; ring.model[6] *= 0.35;
        ring.tint[0] = 0.42; ring.tint[1] = 0.42; ring.tint[2] = 0.44; ring.emis[0] = 0; ring.emis[1] = 0; ring.emis[2] = 0;
      }
    }
  },
  // your GrabPack in the crate at the start: the pack with its cable drum, both hoses and both hands
  drawPackPickup(x, y, z, bob) {
    const R = RenderQueue, yb = y + 0.1 + bob, A = 0.3, ca = Math.cos(A), sa = Math.sin(A);
    // local pack frame (x right, z toward the hands' side = -z world), turned by A
    const P = (lx, ly, lz) => V3.create(x + lx * ca + lz * sa, yb + ly, z - lx * sa + lz * ca);
    const box = (mat, lx, ly, lz, sx, sy, sz, tint) => { const c = P(lx, ly, lz); const it = R.trs('box', mat, c[0], c[1], c[2], A, 0, 0, sx, sy, sz); if (it && tint) { it.tint[0] = tint[0]; it.tint[1] = tint[1]; it.tint[2] = tint[2]; } return it; };
    // the main housing: a dented rust-iron body under a steel lid, with rivets and a back plate
    box(MAT.rustIron, 0, 0.14, 0, 0.44, 0.3, 0.26);
    box(MAT.steel, 0, 0.33, 0, 0.46, 0.08, 0.28);
    box(MAT.steel, 0, 0.16, 0.14, 0.4, 0.26, 0.02);
    for (const lx of [-0.19, 0.19]) for (const ly of [0.04, 0.26]) { const c = P(lx, ly, -0.135); R.trs('sphereLow', MAT.copper, c[0], c[1], c[2], 0, 0, 0, 0.012, 0.012, 0.012, false); }
    // the battery box strapped to the side: dark casing, hazard stripe, red and black terminals
    box(MAT.rubber, 0.31, 0.12, 0.02, 0.16, 0.22, 0.2);
    box(MAT.hazard, 0.31, 0.2, -0.081, 0.162, 0.04, 0.005);
    for (const [lx, col] of [[0.27, [2.2, 0.2, 0.15]], [0.35, [0.15, 0.15, 0.15]]]) { const c = P(lx, 0.25, 0.02); const t = R.trs('cyl', MAT.copper, c[0], c[1], c[2], 0, 0, 0, 0.018, 0.03, 0.018, false); if (t) { t.tint[0] = col[0]; t.tint[1] = col[1]; t.tint[2] = col[2]; } }
    { const c = P(0.31, 0.21, -0.105); const led = R.trs('sphereLow', MAT.screen, c[0], c[1], c[2], 0, 0, 0, 0.012, 0.012, 0.012, false); if (led) { led.emis[0] = 0.2; led.emis[1] = 1.6; led.emis[2] = 0.3; } }
    // the cable drum across the top: a spool with wound cable and copper flanges
    { const c = P(0, 0.45, 0.02); const it = R.push('cyl', MAT.cable); if (it) M4.compose(it.model, c[0], c[1], c[2], A, 0, -Math.PI / 2, 0.1, 0.34, 0.1); }
    for (const lx of [-0.17, 0.17]) { const c = P(lx, 0.45, 0.02); const r = R.push('torus', MAT.copper); if (r) M4.compose(r.model, c[0], c[1], c[2], A, 0, Math.PI / 2, 0.13, 0.3, 0.13); }
    for (let k = -3; k <= 3; k++) { const c = P(k * 0.042, 0.45, 0.02); const r = R.push('torus', MAT.cable, false); if (r) M4.compose(r.model, c[0], c[1], c[2], A, 0, Math.PI / 2, 0.105, 0.35, 0.105); }
    // a pressure gauge on the lid
    { const c = P(-0.12, 0.38, -0.08); R.trs('cyl', MAT.steel, c[0], c[1], c[2], 0, 0, 0, 0.045, 0.02, 0.045, false); const f = R.trs('cyl', MAT.porcelain, c[0], c[1] + 0.012, c[2], 0, 0, 0, 0.036, 0.006, 0.036, false); if (f) { f.tint[0] = 1.2; f.tint[1] = 1.15; f.tint[2] = 1.0; } }
    // two corrugated hoses out of the front that bend upward, each holding its gauntlet up with the fingers to
    // the sky and the palm facing you
    for (const sx of [-1, 1]) {
      const sxp = P(sx * 0.18, 0.12, -0.13), elbow = P(sx * 0.4, 0.02, -0.34), wrist = P(sx * 0.46, 0.4, -0.38);
      for (const [p0, p1] of [[sxp, elbow], [elbow, wrist]]) {
        R.seg('cyl', MAT.rubber, p0, p1, 0.035);
        const d = V3.sub(V3.create(), p1, p0); V3.normalize(d, d);
        for (let k = 1; k < 4; k++) { V3.lerp(this.tmp, p0, p1, k / 4); const r = R.push('torus', MAT.steel, false); if (r) ringMatrix(r.model, this.tmp, d, 0.042); }
      }
      R.trs('sphere', MAT.rubber, elbow[0], elbow[1], elbow[2], 0, 0, 0, 0.045, 0.045, 0.045);
      // a hose clamp and the launcher collar at the wrist
      { const c = R.push('torus', MAT.copper, false); if (c) ringMatrix(c.model, wrist, V3.create(0, 1, 0), 0.05); }
      const gm = sx < 0 ? 'glove_R_open' : 'glove_L_open';
      if (Sculpt.ready(gm)) {
        const h = R.push(gm, sx < 0 ? MAT.handTeal : MAT.handRose);
        if (h) {
          const f = V3.create(0, 1, 0), u = V3.create(sa, 0, ca), r = V3.cross(V3.create(), u, f);
          const hp = V3.create(wrist[0], wrist[1] + 0.12, wrist[2]);
          basisMatrix(h.model, hp, r, u, f, 1.0, 1.0, 1.0);
          if (sx < 0) { h.tint[0] = 0.38; h.tint[1] = 0.5; h.tint[2] = 1.0; } else { h.tint[0] = 0.6; h.tint[1] = 0.44; h.tint[2] = 0.44; }
          const st = Sculpt.ready(gm + '_st') ? R.push(gm + '_st', MAT.steel) : null; if (st) { st.model.set(h.model); st.tint[0] = st.tint[1] = st.tint[2] = 1.3; }
        }
      }
    }
    // padded shoulder straps looping over the top with buckles
    for (const sx of [-1, 1]) {
      box(MAT.canvas, sx * 0.12, 0.2, 0.17, 0.06, 0.4, 0.02, [0.7, 0.6, 0.5]);
      box(MAT.canvas, sx * 0.12, 0.42, 0.11, 0.06, 0.02, 0.12, [0.7, 0.6, 0.5]);
      box(MAT.steel, sx * 0.12, 0.08, 0.185, 0.07, 0.05, 0.012);
    }
  },

  // the mask in your view: held up to look at when you first find it, then lowered onto your face
  submitMaskView() {
    const show = this.maskShowT > 0 ? Math.min(1, this.maskShowT) : 0;
    const putOn = this.maskOn && this.maskT < 0.93 ? 1 - this.maskT : 0;
    if (!show && !putOn) return;
    const eye = Player.cam.eye, f = Renderer.camFwd, u = Renderer.camUp;
    const r = V3.cross(this.tmp2 || (this.tmp2 = V3.create()), u, f);
    if (show) {
      // held out at arm's length, lenses toward you
      V3.copy(this.tmp, eye); V3.addScaled(this.tmp, this.tmp, f, 0.58); V3.addScaled(this.tmp, this.tmp, u, -0.05 + Math.sin(Game.time * 2) * 0.01);
      // local z along your view, so the lens side (-z) faces you; (r, u, f) is right-handed
      basisMatrix(this.m, this.tmp, r, u, f, 1.15, 1.15, 1.15);
      this.drawMask(0, 0, 0, 0, 1, this.m);
    } else {
      // coming down from above over your eyes: you see the hollow inside of the face piece
      V3.copy(this.tmp, eye); V3.addScaled(this.tmp, this.tmp, f, 0.12 + putOn * 0.2); V3.addScaled(this.tmp, this.tmp, u, putOn * 0.4);
      // flipped (x and z together, still right-handed) so the hollow back faces you
      V3.scale(this.tmp3 || (this.tmp3 = V3.create()), r, -1);
      const fb = V3.scale(V3.create(), f, -1);
      basisMatrix(this.m, this.tmp, this.tmp3, u, fb, 1.6, 1.6, 1.6);
      this.drawMask(0, 0, 0, 0, 1, this.m);
    }
  },
  // PIP strapped to the back of the teal glove's wrist, facing you (called from Game.submitHands)
  submitPip(pos, up0, toCam0, right0, sc) {
    const S = sc || 1;
    const R = RenderQueue, Y = [0.82, 0.48, 0.06];
    // a clean orthonormal frame so the screen sits flat against the casing
    const toCam = V3.normalize(_gear.n, toCam0), right = _gear.r;
    V3.addScaled(right, right0, toCam, -V3.dot(right0, toCam)); V3.normalize(right, right);
    const up = V3.cross(_gear.u, toCam, right);
    const col = (it) => { if (it) { it.tint[0] = Y[0]; it.tint[1] = Y[1]; it.tint[2] = Y[2]; } return it; };
    const at = (x, y, z, o) => { V3.copy(o, pos); V3.addScaled(o, o, right, x * S); V3.addScaled(o, o, up, y * S); V3.addScaled(o, o, toCam, z * S); return o; };
    // STARBY in your own star model, once it has loaded: his sculpted face shows while he is content, and his
    // round screen lights up over it whenever he has something to show you (a reaction, the radar, a warning)
    const SB = typeof Models !== 'undefined' ? Models.get('hand_blue') : null;
    if (SB) {
      const k = 0.22 * S / SB.def.h;
      V3.scale(_gear.d, right, -1); V3.scale(_gear.b, toCam, -1);   // the model faces -z: its -z onto you
      basisMatrix(this.m, pos, _gear.d, up, _gear.b, k, k, k);
      AssetQueue.push(SB, this.m, false);
      // his faces are painted straight onto the model's own screen (StarbyFace); the floating screen below is
      // only for a model whose screen could not be found
      if (typeof StarbyFace !== 'undefined' && StarbyFace.build(SB)) return;
      // (it covers the model's own round screen exactly: Harlan's hack shows his picture right across the glass)
      if (this.pipAsset && Pip.current !== 'smile') {
        const SR = 0.052, front = SB.size[2] * 0.5 * k + 0.002;
        V3.addScaled(_gear.c, pos, toCam, front); V3.addScaled(_gear.c, _gear.c, up, -0.014 * S);
        const bk = R.push('cyl', MAT.rubber, false);
        if (bk) { V3.addScaled(this.tmp, _gear.c, toCam, -0.003); basisMatrix(bk.model, this.tmp, up, toCam, right, SR * S, 0.003, SR * S); bk.tint[0] = bk.tint[1] = bk.tint[2] = 0.25; }
        V3.scale(this.tmp, toCam, -1);
        basisMatrix(this.m, _gear.c, _gear.d, up, this.tmp, SR * 2 * S, SR * 2 * S, 1);
        const q = AssetQueue.push(this.pipAsset, this.m, false);
        if (q) { q.tint[0] = q.tint[1] = q.tint[2] = Pip.current === 'harlan' ? 0.8 : 0.55; q.tint[3] = 0; }
      }
      return;
    }
    // GLOWBY (Starby), after the player's model sheets (sculptGlowby): the yellow front half, the cream back half and
    // the silver trim, one point straight up; his face on the round black glass sunk into his front
    if (Sculpt.ready('glowby_front')) {
      const Gw = GLOWBY, M = this.m;
      basisMatrix(M, pos, right, up, toCam, S, S, S);
      const front = R.push('glowby_front', MAT.plastic, false); if (front) { front.model.set(M); col(front); }
      const back = R.push('glowby_back', MAT.plastic, false); if (back) { back.model.set(M); back.tint[0] = 1.0; back.tint[1] = 0.93; back.tint[2] = 0.76; }
      const trim = R.push('glowby_trim', MAT.plastic, false); if (trim) { trim.model.set(M); trim.tint[0] = 0.7; trim.tint[1] = 0.71; trim.tint[2] = 0.74; }
      // the face: on the glass at the bottom of the screen's well, level as you look at him
      if (this.pipAsset) {
        at(0, 0, Gw.front - Gw.sink + 0.0008, _gear.c);
        V3.scale(_gear.d, right, -1); V3.scale(this.tmp, toCam, -1);
        basisMatrix(M, _gear.c, _gear.d, up, this.tmp, Gw.screen * 2 * S, Gw.screen * 2 * S, 1);
        const q = AssetQueue.push(this.pipAsset, M, false);
        if (q) { q.tint[0] = q.tint[1] = q.tint[2] = Pip.current === 'harlan' ? 0.8 : 0.55; q.tint[3] = 0; }   // dark glass: only the lit dots show
      }
      // the speaker grille's holes: four short rows in a triangle
      const g = Gw.grille, cg = Math.cos(g[2]), sg = Math.sin(g[2]);
      for (let row = 0; row < 4; row++) for (let k = 0; k <= row; k++) {
        const lx = (k - row / 2) * 0.0058, ly = 0.0085 - row * 0.0052, x = g[0] + lx * cg - ly * sg, y = g[1] + lx * sg + ly * cg;
        at(x, y, Gw.front + 0.0027, _gear.c);
        R.trs('sphereLow', MAT.rubber, _gear.c[0], _gear.c[1], _gear.c[2], 0, 0, 0, 0.0017 * S, 0.0017 * S, 0.0017 * S, false);
      }
      // the two side buttons on his right point: a little blue one, and a bigger red one with a play sign
      for (const [b, c] of [[Gw.blue, [0.2, 0.55, 1.0]], [Gw.red, [1.0, 0.22, 0.26]]]) {
        at(b[0], b[1], Gw.front - 0.0006, _gear.c);
        const it = R.push('cyl', MAT.plastic, false);
        V3.scale(_gear.b, up, -1);   // (right, out of his face, down: a right-handed frame for the button's drum)
        if (it) { basisMatrix(it.model, _gear.c, right, toCam, _gear.b, b[2] * S, 0.0026 * S, b[2] * S); it.tint[0] = c[0]; it.tint[1] = c[1]; it.tint[2] = c[2]; }
        at(b[0], b[1], Gw.front + 0.0018, _gear.c);
        const cap = R.push('sphereLow', MAT.plastic, false);
        if (cap) { basisMatrix(cap.model, _gear.c, right, up, toCam, b[2] * 0.92 * S, b[2] * 0.92 * S, 0.0017 * S); cap.tint[0] = c[0]; cap.tint[1] = c[1]; cap.tint[2] = c[2]; }
      }
      at(Gw.red[0] + 0.0008, Gw.red[1], Gw.front + 0.0036, _gear.c);
      const play = R.push('cone', MAT.rubber, false);
      if (play) { V3.scale(_gear.b, toCam, -1); basisMatrix(play.model, _gear.c, up, right, _gear.b, 0.0042 * S, 0.0046 * S, 0.0004 * S); play.tint[0] = play.tint[1] = play.tint[2] = 0.3; }
    }
  }
};
// FLARES: where a FLARE pellet (or the FLARE hand itself) lands it bursts into a little fire that burns for 7 s -
// a cluster of flickering flame tongues that grow, burn and die down. The Prototype hates fire: caught near the
// flames he recoils.
const Flares = {
  list: [],
  reset() { this.list.length = 0; },
  at(pos) {
    this.list.push({ pos: V3.create(pos[0], pos[1], pos[2]), t: 7 });
    sfx('lanternBurst', pos); Particles.burst(pos, 26, 'ember');
    Lights.pulse(pos, 1.0, 0.45, 0.15, 7, 6, 7, 2);
    if (Monster.active && Monster.visible && V3.dist(Monster.pos, pos) < 3) { Monster.stunTimer = Math.max(Monster.stunTimer, 1.5); Monster.flinchAmt = 1; }
  },
  // the FLARE hand: any impact bursts into a flare and the hand comes straight back
  handImpact(h) {
    if (h.side !== 1 || !Gear.handIs('FLARE')) return false;
    this.at(h.pos); h.state = HAND.RETRACTING; h.retractT = 0;
    return true;
  },
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) { const f = this.list[i]; f.t -= dt; if (gameRng() < dt * 12) Particles.burst(f.pos, 2, 'ember'); if (f.t <= 0) this.list.splice(i, 1); }
  },
  submit() {
    const R = RenderQueue, t = Game.time;
    for (const f of this.list) {
      const life = Math.min(1, f.t / 2) * Math.min(1, (7 - f.t) * 3 + 0.3);
      for (let k = 0; k < 5; k++) {
        const a = k * 1.256 + f.pos[0], fl = 0.7 + 0.3 * Math.sin(t * (13 + k * 3) + k), h = (0.35 + (k === 0 ? 0.25 : 0)) * fl * life;
        const it = R.trs('sphereLow', MAT.screen, f.pos[0] + Math.cos(a) * 0.12 * (k ? 1 : 0), f.pos[1] + h * 0.5, f.pos[2] + Math.sin(a) * 0.12 * (k ? 1 : 0), 0, 0, 0, 0.09 * life + 0.02, h * 0.6 + 0.02, 0.09 * life + 0.02, false);
        if (it) { const g = 3.2 * fl; it.emis[0] = g; it.emis[1] = g * (k ? 0.38 : 0.6); it.emis[2] = g * 0.08; }
      }
    }
  }
};

const _gear = { n: V3.create(), r: V3.create(), u: V3.create(), a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), u2: V3.create() };
const _gt = { m: M4.create(), fe: V3.create(), fT: V3.create(), fU: V3.create(), fN: V3.create() };
