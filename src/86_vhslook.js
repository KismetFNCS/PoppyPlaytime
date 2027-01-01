// =====================================================================================
// THE TAPES, AS TAPES. Everything a tape shows is drawn as footage first (a full frame: a studio, an office, a home
// movie, a lab file) and then run through a VHS deck: the colour smears sideways and lags a few pixels behind the
// picture, the picture goes soft, the tape hisses with grain, the bottom lines tear where the heads switch, the
// tracking wanders, the odd dropout streaks across, and the deck writes its own green letters over the top.
//   OWNERS (TapeFaces / TAPE_SHELL): what the footage looks like
//     rich     (company training reels)   a bright studio: the company backdrop, a desk, key light, a name strip
//     company  (the same, plainer)         likewise
//     varga    (Dr. Varga's audio logs)    her office at night: tiles, a blind, a shelf of jars, the reel recorder
//                                          turning; the monster on her logs as grey security-camera footage
//     founders (the family films)          8 mm home movie put onto tape: warm and faded, the gate wobbling, dust,
//                                          a light leak, the date burnt in the corner
//     rnd      (R&D subject files)         a clinical file: a subject photo clipped to a folder, stamps, typed notes
//     harlan   (final transmissions)       a broadcast that should not be there: dark, cold, a station bug
//   The first second and a half of every tape is its leader: blue screen and PLAY, then the tape's own title card.
//   Faces nobody knows yet stay blacked out with a square (TapeFaces), as before.
// The subtitles sit low in the frame in white with a black edge, with the speaker's name, and without the stage
// directions in brackets (the voice acts those out).
// Source: [ASSUMED] the look of late-80s/early-90s consumer VHS (low chroma bandwidth, chroma delay, head-switching
// noise, dropouts) and of 8 mm home movies transferred to tape; all drawn in code, our own cast and company.
// =====================================================================================
// Colours of the sets, the leader and the deck's letters: #07090c #0b0d1a #0c1014 #101418 #1428b8 #1a110a #1a1338
//   #1a1410 #1a1614 #1a2230 #1d2420 #1e4a22 #205aa0 #2a160c #2a1a10 #2a1f57 #2a2420 #2a2622 #2a2a26 #2a2a2a #2a62c8
//   #2c2a28 #2c3430 #3a2416 #3a2a20 #3a2c20 #3a4a5a #3b2c78 #3c6e4a #4a2a14 #4a3322 #4a4440 #4a4642 #5a3420 #5a3c28
//   #5a4030 #5a4034 #5a4634 #5a4a3a #5a9a5a #60a0ff #60ff90 #6a1e18 #6a5040 #6a7472 #7a4a2a #8a2a22 #8a7a5a #8a7a60
//   #8a8070 #8a8680 #8aa8b8 #9a8a6a #a02020 #a8acb0 #b8955a #c8281e #c8417a #c87a3a #c8c4bc #c8d8e8 #c9a86a #d8b020
//   #d8ccb0 #d8ceb4 #d8d0b8 #ddd4c4 #e8c35a #e8dcc0 #e8e2d2 #e8fbe8 #eeeae0 #f0e0c0 #f0e8d8 #f1e6cf #f4f1e8 #fafaf2
//   #ff4040 #ff5040 #ffb040 #ffd040 #ffe070
// Nora Merriweather speaks on the family films in her own voice
Object.assign(SPEAKERS, { NORA: { name: 'NORA MERRIWEATHER  (FILM)', color: '#e8c35a', pitch: 240, wobble: 0.08 } });
Object.assign(VOICE_PROFILES, { NORA: { pitch: 1.12, rate: 0.95, volume: 0.85, want: 'f', age: 'young' } });
const VHS_W = 640, VHS_H = 360;
const VHSLook = {
  ready: false, S: null, s: null, soft: null, f: null, chroma: null, ch: null, noise: [], vig: null, sets: {}, seed: 1,
  mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.setAttribute('width', w); c.setAttribute('height', h); c._wantReal = true; return c; },
  init() {
    if (this.ready) return;
    this.ready = true;
    this.S = this.mk(VHS_W, VHS_H); this.s = this.S.getContext('2d');
    this.soft = this.mk(VHS_W / 2, VHS_H / 2); this.f = this.soft.getContext('2d');
    this.chroma = this.mk(VHS_W / 5, VHS_H / 2); this.ch = this.chroma.getContext('2d');
    // grain: four frames of it, picked at random each frame
    for (let k = 0; k < 4; k++) {
      const n = this.mk(VHS_W / 2, VHS_H / 2), c = n.getContext('2d'), img = c.createImageData(VHS_W / 2, VHS_H / 2), d = img.data;
      let s = 1234567 + k * 7919;
      for (let i = 0; i < d.length; i += 4) { s = (s * 1103515245 + 12345) & 0x7fffffff; const v = (s >> 8) & 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
      c.putImageData(img, 0, 0); this.noise.push(n);
    }
    // the corners darken, as on any old set
    this.vig = this.mk(VHS_W, VHS_H); const v = this.vig.getContext('2d'), g = v.createRadialGradient(VHS_W / 2, VHS_H / 2, VHS_H * 0.35, VHS_W / 2, VHS_H / 2, VHS_W * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(0,0,0,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0.62)'); v.fillStyle = g; v.fillRect(0, 0, VHS_W, VHS_H);
  },
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return (this.seed - 1) / 2147483646; },
  // the owner decides the look
  // the home movies are shot in three places
  home(tp) { return /CHRISTMAS|ROLL CALL/.test(tp.title) ? 'home' : /OPENING/.test(tp.title) ? 'square' : 'yard'; },
  kind(tp) { return tp.owner === 'varga' ? 'office' : tp.owner === 'founders' ? 'home' : tp.owner === 'rnd' ? 'file' : tp.owner === 'harlan' ? 'broadcast' : 'studio'; },

  // ---------------------------------------------------------------- the sets (drawn once each, kept)
  set(kind) {
    if (this.sets[kind]) return this.sets[kind];
    const cv = this.mk(VHS_W, VHS_H), c = cv.getContext('2d'); this.sets[kind] = cv;
    const W = VHS_W, H = VHS_H;
    let s = 99; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    if (kind === 'studio') {
      // a purple-blue cyclorama with a soft spotlight pool, the company mark big and soft behind, a desk in front
      let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1f57'); g.addColorStop(0.55, '#3b2c78'); g.addColorStop(1, '#1a1338'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      g = c.createRadialGradient(W * 0.5, H * 0.42, 20, W * 0.5, H * 0.45, W * 0.55); g.addColorStop(0, 'rgba(255,220,190,0.38)'); g.addColorStop(1, 'rgba(255,220,190,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      // the big cog-and-spool mark on the wall, left of frame
      c.save(); c.translate(W * 0.2, H * 0.36); c.globalAlpha = 0.5; c.fillStyle = '#e8c35a';
      for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillRect(-9, -76, 18, 20); }
      c.beginPath(); c.arc(0, 0, 62, 0, Math.PI * 2); c.fill(); c.fillStyle = '#3b2c78'; c.beginPath(); c.arc(0, 0, 34, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#c8417a'; c.fillRect(-30, -7, 60, 14); c.restore();
      c.globalAlpha = 1; c.fillStyle = 'rgba(244,241,232,0.5)'; c.font = 'bold 20px serif'; c.textAlign = 'center'; c.fillText('POSIE PLAYWRIGHT', W * 0.2, H * 0.36 + 100); c.font = 'italic 12px serif'; c.fillText('Toys that never stop being loved', W * 0.2, H * 0.36 + 118); c.textAlign = 'left';
      // coloured gels on the back wall
      for (const [x, col] of [[W * 0.78, 'rgba(70,160,255,0.22)'], [W * 0.93, 'rgba(255,80,140,0.2)']]) { g = c.createRadialGradient(x, H * 0.2, 4, x, H * 0.2, 120); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      // the desk: a wood top with a lip and a front panel with the company stripes
      g = c.createLinearGradient(0, H * 0.74, 0, H); g.addColorStop(0, '#7a4a2a'); g.addColorStop(0.08, '#5a3420'); g.addColorStop(1, '#2a160c'); c.fillStyle = g; c.fillRect(W * 0.28, H * 0.74, W * 0.6, H * 0.26);
      c.fillStyle = 'rgba(255,220,170,0.35)'; c.fillRect(W * 0.28, H * 0.74, W * 0.6, 2);
      for (const [y, col] of [[0.84, '#c8281e'], [0.87, '#2a62c8'], [0.9, '#e8c35a']]) { c.fillStyle = col; c.fillRect(W * 0.3, H * y, W * 0.56, 5); }
      // a coffee mug and a little toy on the desk
      c.fillStyle = '#ddd4c4'; c.fillRect(W * 0.78, H * 0.68, 20, 24); c.strokeStyle = '#ddd4c4'; c.lineWidth = 4; c.beginPath(); c.arc(W * 0.78 + 22, H * 0.68 + 11, 6, -1.2, 1.2); c.stroke();
      c.fillStyle = '#c8281e'; c.beginPath(); c.arc(W * 0.36, H * 0.71, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = '#f1e6cf'; c.fillRect(W * 0.36 - 7, H * 0.71 + 6, 14, 12);
    } else if (kind === 'office') {
      // a night office: green-grey tiles, a venetian blind with street light through it, a shelf of jars, a desk lamp
      c.fillStyle = '#1d2420'; c.fillRect(0, 0, W, H);
      for (let y = 0; y < H * 0.78; y += 18) for (let x = (y / 18) % 2 ? -12 : 0; x < W; x += 24) { const k = 0.85 + r() * 0.25; c.fillStyle = 'rgb(' + (52 * k | 0) + ',' + (66 * k | 0) + ',' + (58 * k | 0) + ')'; c.fillRect(x + 1, y + 1, 22, 16); }
      // the window and its blind
      c.fillStyle = '#0c1014'; c.fillRect(W * 0.66, H * 0.08, W * 0.26, H * 0.42);
      for (let i = 0; i < 16; i++) { const y = H * 0.08 + i * (H * 0.42 / 16); c.fillStyle = 'rgba(180,196,210,' + (0.35 + 0.15 * r()) + ')'; c.fillRect(W * 0.66, y, W * 0.26, H * 0.42 / 16 * 0.62); }
      c.strokeStyle = '#2a2a26'; c.lineWidth = 6; c.strokeRect(W * 0.66, H * 0.08, W * 0.26, H * 0.42);
      // the blind's light falling on the wall in stripes
      c.save(); c.globalAlpha = 0.12; c.fillStyle = '#c8d8e8'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(W * 0.02 + i * 14, H * 0.15 + i * 20); c.lineTo(W * 0.3 + i * 14, H * 0.1 + i * 20); c.lineTo(W * 0.3 + i * 14, H * 0.1 + i * 20 + 8); c.lineTo(W * 0.02 + i * 14, H * 0.15 + i * 20 + 8); c.fill(); } c.restore();
      // the shelf with specimen jars
      c.fillStyle = '#3a2c20'; c.fillRect(W * 0.03, H * 0.32, W * 0.22, 8);
      for (let i = 0; i < 5; i++) { const x = W * 0.04 + i * 27, h = 30 + r() * 18; c.fillStyle = 'rgba(160,200,150,0.35)'; c.fillRect(x, H * 0.32 - h, 20, h); c.fillStyle = 'rgba(220,240,220,0.35)'; c.fillRect(x + 3, H * 0.32 - h + 3, 3, h - 6); c.fillStyle = '#5a4a3a'; c.fillRect(x - 1, H * 0.32 - h - 5, 22, 5); c.fillStyle = 'rgba(' + (120 + r() * 80 | 0) + ',' + (90 + r() * 40 | 0) + ',80,0.7)'; c.beginPath(); c.arc(x + 10, H * 0.32 - h * 0.45, 6, 0, Math.PI * 2); c.fill(); }
      // a framed certificate
      c.fillStyle = '#5a4634'; c.fillRect(W * 0.34, H * 0.12, 70, 52); c.fillStyle = '#d8ceb4'; c.fillRect(W * 0.34 + 5, H * 0.12 + 5, 60, 42); c.fillStyle = '#8a7a5a'; for (let i = 0; i < 5; i++) c.fillRect(W * 0.34 + 12, H * 0.12 + 12 + i * 6, 46 - (i % 2) * 14, 2);
      // the desk, the lamp's pool of light, and the reel-to-reel recorder on it
      let g = c.createLinearGradient(0, H * 0.76, 0, H); g.addColorStop(0, '#4a3322'); g.addColorStop(1, '#1a110a'); c.fillStyle = g; c.fillRect(0, H * 0.76, W, H * 0.24);
      g = c.createRadialGradient(W * 0.12, H * 0.62, 6, W * 0.2, H * 0.8, W * 0.35); g.addColorStop(0, 'rgba(255,214,150,0.42)'); g.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#2a2622'; c.fillRect(W * 0.04, H * 0.52, 8, H * 0.25); c.save(); c.translate(W * 0.05, H * 0.52); c.rotate(-0.5); c.fillStyle = '#3c6e4a'; c.beginPath(); c.moveTo(-10, 0); c.lineTo(34, -8); c.lineTo(38, 18); c.lineTo(-6, 20); c.fill(); c.restore();
      c.fillStyle = '#2c2a28'; c.fillRect(W * 0.72, H * 0.66, 130, 62); c.fillStyle = '#4a4642'; c.fillRect(W * 0.72 + 4, H * 0.66 + 4, 122, 30);
      c.fillStyle = '#c8281e'; c.beginPath(); c.arc(W * 0.72 + 110, H * 0.66 + 50, 4, 0, Math.PI * 2); c.fill();
    } else if (kind === 'home') {
      // a parlour at Christmas, warm and dim: papered wall, a window, a tree with lights, a mantel
      let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a3c28'); g.addColorStop(1, '#2a1a10'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let x = 0; x < W; x += 22) { c.fillStyle = 'rgba(120,80,40,0.25)'; c.fillRect(x, 0, 8, H * 0.78); for (let y = 10; y < H * 0.78; y += 30) { c.fillStyle = 'rgba(200,150,90,0.2)'; c.beginPath(); c.arc(x + 15, y, 3, 0, Math.PI * 2); c.fill(); } }
      c.fillStyle = '#3a2416'; c.fillRect(0, H * 0.78, W, H * 0.22); c.fillStyle = 'rgba(200,140,80,0.3)'; c.fillRect(0, H * 0.78, W, 3);
      // the window, snow outside
      c.fillStyle = '#1a2230'; c.fillRect(W * 0.06, H * 0.1, W * 0.18, H * 0.4); c.fillStyle = 'rgba(230,240,255,0.6)'; for (let i = 0; i < 40; i++) c.fillRect(W * 0.06 + r() * W * 0.18, H * 0.1 + r() * H * 0.4, 2, 2);
      c.strokeStyle = '#e8dcc0'; c.lineWidth = 5; c.strokeRect(W * 0.06, H * 0.1, W * 0.18, H * 0.4); c.beginPath(); c.moveTo(W * 0.15, H * 0.1); c.lineTo(W * 0.15, H * 0.5); c.moveTo(W * 0.06, H * 0.3); c.lineTo(W * 0.24, H * 0.3); c.stroke();
      // the tree, lit
      c.fillStyle = '#1e4a22'; for (let i = 0; i < 4; i++) { const y = H * (0.2 + i * 0.13), w = 30 + i * 22; c.beginPath(); c.moveTo(W * 0.86, y - 24); c.lineTo(W * 0.86 + w, y + 40); c.lineTo(W * 0.86 - w, y + 40); c.fill(); }
      c.fillStyle = '#4a2a14'; c.fillRect(W * 0.86 - 8, H * 0.79, 16, 20);
      const cols = ['#ff5040', '#ffd040', '#60a0ff', '#60ff90'];
      for (let i = 0; i < 46; i++) { const y = H * 0.2 + r() * H * 0.55, w = 20 + (y - H * 0.2) * 0.42; const x = W * 0.86 + (r() - 0.5) * 2 * w * 0.85; g = c.createRadialGradient(x, y, 0, x, y, 7); g.addColorStop(0, cols[i % 4]); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 7, y - 7, 14, 14); }
      c.fillStyle = '#ffe070'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 5 : 12; c.lineTo(W * 0.86 + Math.cos(a) * rr, H * 0.15 + Math.sin(a) * rr); } c.fill();
      // presents under it
      for (const [x, col] of [[0.8, '#a02020'], [0.9, '#205aa0'], [0.85, '#d8b020']]) { c.fillStyle = col; c.fillRect(W * x - 18, H * 0.8, 36, 26); c.fillStyle = '#f0e0c0'; c.fillRect(W * x - 2, H * 0.8, 4, 26); }
      g = c.createRadialGradient(W * 0.5, H * 0.45, 20, W * 0.5, H * 0.5, W * 0.6); g.addColorStop(0, 'rgba(255,200,130,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    } else if (kind === 'yard') {
      // the freight yard on a bright day, faded: sky, the works behind, rails running away, a wagon
      let g = c.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, '#8aa8b8'); g.addColorStop(1, '#d8d0b8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#6a5040'; c.fillRect(W * 0.02, H * 0.18, W * 0.5, H * 0.4); c.fillStyle = '#5a4034'; c.fillRect(W * 0.3, H * 0.04, 26, H * 0.2); c.fillRect(W * 0.4, H * 0.08, 20, H * 0.16);
      for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(30,30,40,0.6)'; c.fillRect(W * 0.05 + i * 38, H * 0.28, 22, 30); }
      c.fillStyle = 'rgba(230,230,230,0.5)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(W * 0.31 + 13 + i * 9, H * 0.02 - i * 8, 10 + i * 4, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#e8c35a'; c.font = 'bold 18px serif'; c.fillText('MERRIWEATHER TOYS', W * 0.08, H * 0.24);
      c.fillStyle = '#8a8070'; c.fillRect(0, H * 0.58, W, H * 0.42);
      for (const x0 of [-0.3, 0.2]) { c.strokeStyle = '#4a4440'; c.lineWidth = 4; c.beginPath(); c.moveTo(W * (0.5 + x0), H); c.lineTo(W * (0.62 + x0 * 0.2), H * 0.58); c.stroke(); }
      for (let i = 0; i < 9; i++) { const y = H * 0.6 + i * i * 4.5; c.fillStyle = '#5a4030'; c.fillRect(W * 0.38 - i * 12, y, W * 0.22 + i * 24, 3 + i * 0.6); }
      c.fillStyle = '#8a2a22'; c.fillRect(W * 0.66, H * 0.38, W * 0.3, H * 0.24); c.fillStyle = '#6a1e18'; for (let i = 0; i < 6; i++) c.fillRect(W * 0.67 + i * 32, H * 0.4, 3, H * 0.2);
      c.fillStyle = '#1a1614'; for (const x of [0.7, 0.9]) { c.beginPath(); c.arc(W * x, H * 0.63, 12, 0, Math.PI * 2); c.fill(); }
    } else if (kind === 'square') {
      // the little village on its opening day: painted houses round a square, a bandstand, bunting
      let g = c.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, '#3a4a5a'); g.addColorStop(1, '#8a7a60'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const hc = ['#c8281e', '#2a62c8', '#e8c35a', '#5a9a5a', '#c87a3a'];
      for (let i = 0; i < 7; i++) { const x = i * 96 - 20, w = 80, h = 80 + (i % 3) * 18, y = H * 0.58 - h; c.fillStyle = hc[i % 5]; c.fillRect(x, y, w, h); c.fillStyle = '#3a2a20'; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + w / 2, y - 40); c.lineTo(x + w + 6, y); c.fill(); c.fillStyle = 'rgba(255,230,160,0.7)'; c.fillRect(x + 14, y + 20, 18, 18); c.fillRect(x + w - 32, y + 20, 18, 18); c.fillStyle = '#2a1a10'; c.fillRect(x + w / 2 - 10, y + h - 34, 20, 34); }
      c.strokeStyle = 'rgba(40,30,20,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, H * 0.12); c.quadraticCurveTo(W / 2, H * 0.3, W, H * 0.1); c.stroke();
      for (let i = 0; i < 24; i++) { const u = i / 23, x = u * W, y = H * 0.12 + Math.sin(u * Math.PI) * H * 0.16 - u * H * 0.02; c.fillStyle = hc[i % 5]; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.lineTo(x, y + 14); c.fill(); }
      c.fillStyle = '#9a8a6a'; c.fillRect(0, H * 0.58, W, H * 0.42); c.fillStyle = 'rgba(60,50,40,0.25)'; for (let i = 0; i < 20; i++) c.fillRect(0, H * 0.6 + i * 8, W, 1);
      c.fillStyle = '#f0e8d8'; c.fillRect(W * 0.82, H * 0.34, 8, H * 0.26); c.fillRect(W * 0.96, H * 0.34, 8, H * 0.26); c.fillStyle = '#c8281e'; c.beginPath(); c.moveTo(W * 0.78, H * 0.35); c.lineTo(W * 0.9, H * 0.22); c.lineTo(W * 1.02, H * 0.35); c.fill();
    } else if (kind === 'file') {
      // a clinical desk under strip light: a manila folder, a clip, stamps, a typed sheet
      c.fillStyle = '#2c3430'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(255,255,255,' + (r() * 0.03) + ')'; c.fillRect(r() * W, r() * H, 1 + r() * 3, 1); }
      c.save(); c.translate(W * 0.5, H * 0.52); c.rotate(-0.025);
      c.fillStyle = '#b8955a'; c.fillRect(-300, -160, 600, 330); c.fillStyle = '#c9a86a'; c.fillRect(-300, -176, 160, 20);
      c.fillStyle = '#e8e2d2'; c.fillRect(-40, -150, 320, 300);
      c.fillStyle = '#2a2a2a'; c.font = 'bold 13px monospace'; c.fillText('SUBJECT FILE', -24, -126); c.font = '11px monospace';
      for (let i = 0; i < 17; i++) { c.fillStyle = 'rgba(40,40,40,' + (0.55 + r() * 0.3) + ')'; c.fillRect(-24, -104 + i * 14, 120 + r() * 150, 4); }
      c.save(); c.translate(150, 96); c.rotate(-0.22); c.strokeStyle = 'rgba(190,30,30,0.8)'; c.lineWidth = 3; c.strokeRect(-70, -20, 140, 38); c.fillStyle = 'rgba(190,30,30,0.8)'; c.font = 'bold 20px monospace'; c.textAlign = 'center'; c.fillText('RESTRICTED', 0, 7); c.restore();
      // the paper clip at the photo's top
      c.strokeStyle = '#a8acb0'; c.lineWidth = 3; c.beginPath(); c.moveTo(-210, -168); c.lineTo(-210, -118); c.arc(-202, -118, 8, Math.PI, 0, true); c.lineTo(-194, -158); c.stroke();
      c.restore();
    } else {
      // broadcast: a cold dark room and a wall of dead monitors
      c.fillStyle = '#07090c'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.fillStyle = '#101418'; c.fillRect(20 + i * 154, 20 + j * 108, 140, 96); c.fillStyle = 'rgba(80,140,160,0.08)'; c.fillRect(28 + i * 154, 28 + j * 108, 124, 80); }
    }
    return cv;
  },

  // ---------------------------------------------------------------- a person on camera
  // who (PORTRAIT_PEOPLE), centred on cx with the chin at baseY and head height hs; t the tape clock; talking moves the
  // mouth; hide blacks the face out; look -1..1 where they glance
  person(c, who, cx, baseY, hs, t, talking, hide, look) {
    const P = PORTRAIT_PEOPLE[who]; if (!P) return;
    const col = (a, k, al) => 'rgba(' + Math.min(255, a[0] * k | 0) + ',' + Math.min(255, a[1] * k | 0) + ',' + Math.min(255, a[2] * k | 0) + ',' + (al === undefined ? 1 : al) + ')';
    const sk = P.skin, hair = P.hair, kid = !!P.child;
    const bob = Math.sin(t * 1.3) * hs * 0.015 + (talking ? Math.sin(t * 4.1) * hs * 0.01 : 0), tilt = Math.sin(t * 0.7) * 0.03 + (look || 0) * 0.04;
    const cy = baseY - hs * 0.55 + bob;
    c.save();
    // ---- the body: shoulders, the jacket or coat, its lapels, the shirt and tie
    const sw = hs * (kid ? 1.55 : 1.95), top = baseY + hs * 0.28;
    let g = c.createLinearGradient(cx - sw, 0, cx + sw, 0); g.addColorStop(0, col(P.suit, 0.55)); g.addColorStop(0.35, col(P.suit, 1.05)); g.addColorStop(1, col(P.suit, 0.6));
    c.fillStyle = g; c.beginPath(); c.moveTo(cx - sw * 1.2, VHS_H + 20); c.bezierCurveTo(cx - sw * 1.15, top + hs * 0.5, cx - sw * 0.7, top, cx - hs * 0.35, top - hs * 0.05);
    c.lineTo(cx + hs * 0.35, top - hs * 0.05); c.bezierCurveTo(cx + sw * 0.7, top, cx + sw * 1.15, top + hs * 0.5, cx + sw * 1.2, VHS_H + 20); c.fill();
    const coat = who === 'varga';
    // the shirt in the V of the jacket
    c.fillStyle = coat ? 'rgb(60,62,70)' : 'rgb(232,228,218)'; c.beginPath(); c.moveTo(cx - hs * 0.4, top - hs * 0.04); c.lineTo(cx, top + hs * 1.25); c.lineTo(cx + hs * 0.4, top - hs * 0.04); c.fill();
    if (P.tie) { c.fillStyle = col(P.tie, 1); c.beginPath(); c.moveTo(cx - hs * 0.09, top + hs * 0.05); c.lineTo(cx + hs * 0.09, top + hs * 0.05); c.lineTo(cx + hs * 0.13, top + hs * 1.1); c.lineTo(cx, top + hs * 1.25); c.lineTo(cx - hs * 0.13, top + hs * 1.1); c.fill(); c.fillStyle = col(P.tie, 0.7); c.fillRect(cx - hs * 0.1, top + hs * 0.02, hs * 0.2, hs * 0.12); }
    // lapels, with a crease of light along each
    if (!kid) for (const sx of [-1, 1]) {
      c.fillStyle = col(P.suit, sx < 0 ? 0.82 : 0.7); c.beginPath(); c.moveTo(cx + sx * hs * 0.4, top - hs * 0.04); c.lineTo(cx + sx * hs * 0.08, top + hs * 1.3); c.lineTo(cx + sx * hs * 0.55, top + hs * 0.55); c.lineTo(cx + sx * hs * 0.82, top + hs * 0.2); c.fill();
      c.strokeStyle = col(P.suit, 1.35, 0.6); c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx + sx * hs * 0.4, top - hs * 0.02); c.lineTo(cx + sx * hs * 0.1, top + hs * 1.24); c.stroke();
    }
    if (coat) { c.fillStyle = 'rgb(40,40,48)'; c.fillRect(cx - hs * 1.25, top + hs * 0.9, hs * 0.5, hs * 0.08); c.fillStyle = 'rgb(200,40,40)'; c.fillRect(cx - hs * 1.22, top + hs * 0.78, hs * 0.05, hs * 0.2); c.fillStyle = 'rgb(40,60,160)'; c.fillRect(cx - hs * 1.13, top + hs * 0.8, hs * 0.05, hs * 0.18); }
    // a badge on the chest for the staff
    if (!kid && who !== 'nora') { c.fillStyle = 'rgb(210,206,196)'; c.fillRect(cx + hs * 0.75, top + hs * 0.75, hs * 0.42, hs * 0.26); c.fillStyle = 'rgb(200,40,40)'; c.fillRect(cx + hs * 0.75, top + hs * 0.75, hs * 0.42, hs * 0.07); }
    // ---- the neck, the shadow under the jaw
    c.fillStyle = col(sk, 0.78); c.fillRect(cx - hs * 0.26, cy + hs * 0.55, hs * 0.52, top - cy - hs * 0.45);
    c.fillStyle = col(sk, 0.5, 0.6); c.beginPath(); c.ellipse(cx, cy + hs * 0.78, hs * 0.3, hs * 0.1, 0, 0, Math.PI * 2); c.fill();
    c.translate(cx, cy); c.rotate(tilt); c.translate(-cx, -cy);
    // ---- hair behind the head
    c.fillStyle = col(hair, 0.75);
    if (P.hairStyle === 'curls') for (let k = 0; k < 18; k++) { const a = Math.PI * (0.85 + k / 17 * 1.3); c.beginPath(); c.arc(cx + Math.cos(a) * hs * 0.98, cy + Math.sin(a) * hs * 1.05 + hs * 0.12, hs * 0.3, 0, Math.PI * 2); c.fill(); }
    if (P.hairStyle === 'bob' || P.hairStyle === 'pigtails') { c.beginPath(); c.ellipse(cx, cy + hs * 0.05, hs * 1.08, hs * 1.12, 0, 0, Math.PI * 2); c.fill(); }
    if (P.hairStyle === 'pigtails') for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * hs * 1.12, cy + hs * 0.45, hs * 0.24, hs * 0.55, sx * 0.3, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgb(200,50,70)'; c.fillRect(cx + sx * hs * 1.05 - hs * 0.1, cy + hs * 0.02, hs * 0.2, hs * 0.08); c.fillStyle = col(hair, 0.75); }
    // ---- the head: wider at the cheekbones, narrowing to the chin, lit from the upper left
    const head = () => { c.beginPath(); c.moveTo(cx, cy - hs * 1.02); c.bezierCurveTo(cx + hs * 0.62, cy - hs * 1.02, cx + hs * 0.86, cy - hs * 0.45, cx + hs * 0.8, cy + hs * 0.05); c.bezierCurveTo(cx + hs * 0.74, cy + hs * 0.55, cx + hs * 0.38, cy + hs * 0.95, cx, cy + hs * 0.98); c.bezierCurveTo(cx - hs * 0.38, cy + hs * 0.95, cx - hs * 0.74, cy + hs * 0.55, cx - hs * 0.8, cy + hs * 0.05); c.bezierCurveTo(cx - hs * 0.86, cy - hs * 0.45, cx - hs * 0.62, cy - hs * 1.02, cx, cy - hs * 1.02); };
    g = c.createRadialGradient(cx - hs * 0.32, cy - hs * 0.3, hs * 0.08, cx, cy, hs * 1.1);
    g.addColorStop(0, col(sk, 1.1)); g.addColorStop(0.55, col(sk, 0.96)); g.addColorStop(0.85, col(sk, 0.78)); g.addColorStop(1, col(sk, 0.6));
    c.fillStyle = g; head(); c.fill();
    // cheek warmth, the shadow down the far side, under the cheekbone
    c.fillStyle = 'rgba(210,110,100,' + (kid ? 0.28 : 0.14) + ')'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * hs * 0.46, cy + hs * 0.28, hs * 0.18, hs * 0.12, 0, 0, Math.PI * 2); c.fill(); }
    c.save(); head(); c.clip(); g = c.createLinearGradient(cx + hs * 0.2, 0, cx + hs * 0.85, 0); g.addColorStop(0, 'rgba(40,20,10,0)'); g.addColorStop(1, 'rgba(40,20,10,0.35)'); c.fillStyle = g; c.fillRect(cx, cy - hs * 1.1, hs, hs * 2.2); c.restore();
    // ears
    for (const sx of [-1, 1]) { c.fillStyle = col(sk, sx < 0 ? 0.9 : 0.7); c.beginPath(); c.ellipse(cx + sx * hs * 0.82, cy + hs * 0.05, hs * 0.12, hs * 0.21, sx * 0.1, 0, Math.PI * 2); c.fill(); c.fillStyle = col(sk, 0.55, 0.6); c.beginPath(); c.ellipse(cx + sx * hs * 0.83, cy + hs * 0.06, hs * 0.05, hs * 0.11, 0, 0, Math.PI * 2); c.fill(); }
    // ---- the eyes: lids, iris, pupil, catchlight; they blink, and they glance
    const blink = ((t + (who.length * 0.37)) % 3.9) < 0.11, gx = (look || 0) * hs * 0.04 + Math.sin(t * 0.37) * hs * 0.02;
    for (const sx of [-1, 1]) {
      const ex = cx + sx * hs * 0.31, ey = cy - hs * 0.1;
      c.fillStyle = col(sk, 0.72); c.beginPath(); c.ellipse(ex, ey + hs * 0.01, hs * 0.2, hs * 0.12, 0, 0, Math.PI * 2); c.fill();
      if (blink) { c.strokeStyle = col(sk, 0.45); c.lineWidth = hs * 0.025; c.beginPath(); c.moveTo(ex - hs * 0.15, ey); c.quadraticCurveTo(ex, ey + hs * 0.04, ex + hs * 0.15, ey); c.stroke(); }
      else {
        c.save(); c.beginPath(); c.ellipse(ex, ey, hs * 0.155, hs * 0.075, 0, 0, Math.PI * 2); c.clip();
        c.fillStyle = 'rgb(238,232,222)'; c.fillRect(ex - hs * 0.2, ey - hs * 0.1, hs * 0.4, hs * 0.2);
        const ic = who === 'nora' || who === 'child' || who === 'child4' ? [70, 110, 140] : who === 'harlan' ? [90, 100, 96] : [92, 64, 40];
        g = c.createRadialGradient(ex + gx, ey, 0, ex + gx, ey, hs * 0.07); g.addColorStop(0, col(ic, 0.6)); g.addColorStop(0.7, col(ic, 1.15)); g.addColorStop(1, col(ic, 0.5));
        c.fillStyle = g; c.beginPath(); c.arc(ex + gx, ey, hs * 0.068, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgb(10,8,8)'; c.beginPath(); c.arc(ex + gx, ey, hs * 0.03, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(ex - hs * 0.2, ey - hs * 0.1, hs * 0.4, hs * 0.05);
        c.restore();
        c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(ex + gx - hs * 0.025, ey - hs * 0.03, hs * 0.016, 0, Math.PI * 2); c.fill();
        c.strokeStyle = col(sk, 0.4); c.lineWidth = hs * 0.02; c.beginPath(); c.ellipse(ex, ey, hs * 0.155, hs * 0.075, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
      }
      // the brow
      c.strokeStyle = col(hair, 0.7); c.lineWidth = hs * 0.055; c.lineCap = 'round';
      const raise = talking ? Math.max(0, Math.sin(t * 2.3)) * hs * 0.03 : 0, frown = who === 'harlan' ? hs * 0.04 : 0;
      c.beginPath(); c.moveTo(ex - sx * hs * 0.17, ey - hs * 0.17 - raise + (sx > 0 ? 0 : 0)); c.quadraticCurveTo(ex, ey - hs * 0.24 - raise, ex + sx * hs * 0.19, ey - hs * 0.18 - raise + frown * 0.5); c.stroke();
      if (P.age > 0.5) { c.strokeStyle = col(sk, 0.62, 0.7); c.lineWidth = 1; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(ex + sx * hs * 0.2, ey + hs * 0.02 + k * hs * 0.05); c.lineTo(ex + sx * hs * 0.3, ey + hs * 0.06 + k * hs * 0.07); c.stroke(); } }
      if (P.glasses) { c.strokeStyle = 'rgb(36,30,26)'; c.lineWidth = hs * 0.035; c.beginPath(); c.ellipse(ex, ey, hs * 0.22, hs * 0.18, 0, 0, Math.PI * 2); c.stroke(); c.fillStyle = 'rgba(200,220,255,0.12)'; c.beginPath(); c.ellipse(ex - hs * 0.06, ey - hs * 0.06, hs * 0.08, hs * 0.04, -0.6, 0, Math.PI * 2); c.fill(); }
    }
    if (P.glasses) { c.strokeStyle = 'rgb(36,30,26)'; c.lineWidth = hs * 0.03; c.beginPath(); c.moveTo(cx - hs * 0.09, cy - hs * 0.12); c.quadraticCurveTo(cx, cy - hs * 0.17, cx + hs * 0.09, cy - hs * 0.12); c.stroke(); }
    // ---- the nose: a shadow down one side of the bridge, the nostrils, a glint on the tip
    c.strokeStyle = col(sk, 0.62, 0.8); c.lineWidth = hs * 0.035; c.beginPath(); c.moveTo(cx + hs * 0.06, cy - hs * 0.02); c.quadraticCurveTo(cx + hs * 0.1, cy + hs * 0.2, cx + hs * 0.11, cy + hs * 0.3); c.stroke();
    c.fillStyle = col(sk, 0.5, 0.85); for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * hs * 0.07, cy + hs * 0.33, hs * 0.04, hs * 0.022, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgba(255,240,220,0.3)'; c.beginPath(); c.arc(cx - hs * 0.01, cy + hs * 0.24, hs * 0.035, 0, Math.PI * 2); c.fill();
    // ---- the mouth: lips, and it opens in time with the words (teeth and the dark inside)
    const mo = talking ? (0.35 + 0.65 * Math.abs(Math.sin(t * 11.3) * Math.sin(t * 3.7 + 1))) * hs * 0.09 : 0, my = cy + hs * 0.55;
    if (P.beard === 'moustache') { c.fillStyle = col(hair, 0.8); c.beginPath(); c.moveTo(cx - hs * 0.3, my - hs * 0.05); c.quadraticCurveTo(cx, my - hs * 0.2, cx + hs * 0.3, my - hs * 0.05); c.quadraticCurveTo(cx, my - hs * 0.08, cx - hs * 0.3, my - hs * 0.05); c.fill(); }
    if (mo > 0.5) { c.fillStyle = 'rgb(40,14,14)'; c.beginPath(); c.ellipse(cx, my + mo * 0.3, hs * 0.2, mo * 0.6 + hs * 0.02, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(236,232,222,0.9)'; c.fillRect(cx - hs * 0.13, my - hs * 0.005, hs * 0.26, Math.min(mo * 0.35, hs * 0.03)); }
    const lip = P.female ? [176, 72, 82] : [sk[0] * 0.7, sk[1] * 0.5, sk[2] * 0.48];
    c.fillStyle = col(lip, 1); c.beginPath(); c.moveTo(cx - hs * 0.22, my); c.quadraticCurveTo(cx - hs * 0.08, my - hs * 0.07, cx, my - hs * 0.035); c.quadraticCurveTo(cx + hs * 0.08, my - hs * 0.07, cx + hs * 0.22, my); c.quadraticCurveTo(cx, my + hs * 0.01, cx - hs * 0.22, my); c.fill();
    c.fillStyle = col(lip, 0.9); c.beginPath(); c.moveTo(cx - hs * 0.2, my + mo * 0.5); c.quadraticCurveTo(cx, my + hs * 0.1 + mo, cx + hs * 0.2, my + mo * 0.5); c.quadraticCurveTo(cx, my + hs * 0.02 + mo * 0.55, cx - hs * 0.2, my + mo * 0.5); c.fill();
    if (P.age > 0.5) { c.strokeStyle = col(sk, 0.62, 0.6); c.lineWidth = 1.4; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(cx + sx * hs * 0.2, cy + hs * 0.32); c.quadraticCurveTo(cx + sx * hs * 0.32, cy + hs * 0.5, cx + sx * hs * 0.26, cy + hs * 0.66); c.stroke(); } }
    // ---- hair on top, then strands of light and dark through it
    c.fillStyle = col(hair, 1); c.beginPath();
    if (P.hairStyle === 'side' || P.hairStyle === 'slick') { c.moveTo(cx - hs * 0.86, cy - hs * 0.1); c.bezierCurveTo(cx - hs * 0.95, cy - hs * 0.95, cx - hs * 0.2, cy - hs * 1.25, cx + hs * 0.35, cy - hs * 1.12); c.bezierCurveTo(cx + hs * 0.85, cy - hs * 1.0, cx + hs * 0.92, cy - hs * 0.5, cx + hs * 0.84, cy - hs * 0.15); c.bezierCurveTo(cx + hs * 0.6, cy - hs * 0.72, cx - hs * 0.1, cy - hs * 0.78, cx - hs * 0.55, cy - hs * 0.62); c.lineTo(cx - hs * 0.78, cy - hs * 0.08); }
    else if (P.hairStyle === 'bun') { c.moveTo(cx - hs * 0.86, cy - hs * 0.05); c.bezierCurveTo(cx - hs * 0.95, cy - hs * 1.42, cx + hs * 0.95, cy - hs * 1.42, cx + hs * 0.86, cy - hs * 0.05); c.bezierCurveTo(cx + hs * 0.6, cy - hs * 0.82, cx - hs * 0.6, cy - hs * 0.82, cx - hs * 0.86, cy - hs * 0.05); c.moveTo(cx + hs * 0.34, cy - hs * 1.15); c.arc(cx, cy - hs * 1.18, hs * 0.34, 0, Math.PI * 2); }
    else if (P.hairStyle === 'curls') { c.ellipse(cx, cy - hs * 0.6, hs * 0.84, hs * 0.48, 0, Math.PI, Math.PI * 2); for (let k = 0; k < 11; k++) { const a = Math.PI * (1.05 + k / 10 * 0.9); c.moveTo(cx + Math.cos(a) * hs * 0.8 + hs * 0.26, cy + Math.sin(a) * hs * 0.86 - hs * 0.08); c.arc(cx + Math.cos(a) * hs * 0.8, cy + Math.sin(a) * hs * 0.86 - hs * 0.08, hs * 0.26, 0, Math.PI * 2); } }
    else { c.moveTo(cx - hs * 0.92, cy + hs * 0.1); c.bezierCurveTo(cx - hs * 1.02, cy - hs * 1.45, cx + hs * 1.02, cy - hs * 1.45, cx + hs * 0.92, cy + hs * 0.1); c.lineTo(cx + hs * 0.8, cy - hs * 0.35); c.bezierCurveTo(cx + hs * 0.3, cy - hs * 0.62, cx - hs * 0.3, cy - hs * 0.62, cx - hs * 0.8, cy - hs * 0.35); }
    c.fill();
    c.lineWidth = 1; for (let k = 0; k < 26; k++) { const a = Math.PI * (1.08 + k / 25 * 0.84), r0 = hs * 0.55, r1 = hs * (0.9 + (k % 3) * 0.04); c.strokeStyle = k % 3 ? col(hair, 1.22, 0.22) : col(hair, 0.5, 0.55); c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 - hs * 0.2); c.quadraticCurveTo(cx + Math.cos(a + 0.1) * (r1 - hs * 0.1), cy + Math.sin(a + 0.1) * r1 - hs * 0.15, cx + Math.cos(a + 0.2) * r1, cy + Math.sin(a + 0.2) * r1 * 0.95 - hs * 0.05); c.stroke(); }
    // not known yet: blacked out
    if (hide) { c.fillStyle = 'rgb(0,0,0)'; c.fillRect(cx - hs * 1.15, cy - hs * 1.28, hs * 2.3, hs * 2.3); }
    c.restore();
  },

  // ---------------------------------------------------------------- the footage for this moment of the tape
  scene(c, tp, t, talking) {
    const kind = this.kind(tp), line = VHS.line, who = tp.people ? tp.people[Math.min(line, tp.people.length - 1)] : null;
    const W = VHS_W, H = VHS_H, person = who && PORTRAIT_PEOPLE[who] && !who.startsWith('monster'), hide = person && !TapeFaces.revealed(who);
    // the camera: a slow push in on the studio and the office; handheld on the home movies
    const lt = t - (VHS.lineAt || 0), push = kind === 'home' ? 1.02 : 1 + Math.min(1, lt / 14) * 0.05;
    const hx = kind === 'home' ? Math.sin(t * 1.7) * 5 + Math.sin(t * 4.3) * 2 : 0, hy = kind === 'home' ? Math.sin(t * 1.3 + 1) * 4 + Math.sin(t * 5.1) * 1.5 : 0;
    c.save(); c.translate(W / 2 + hx, H / 2 + hy); c.scale(push, push); c.translate(-W / 2, -H / 2);
    if (!who || !person) {
      // creature footage, a hand on the bench, or the pack: the old footage, full frame, in the tape's own colours
      if (who) drawPortrait(c, 0, 0, W, H, who, t, talking, false);
      else c.drawImage(this.set(kind === 'home' ? this.home(tp) : kind), 0, 0);
      if (who && who.startsWith('monster') && (kind === 'office' || kind === 'broadcast' || kind === 'file')) this.cctv(c, t);
    } else {
      c.drawImage(this.set(kind === 'home' ? this.home(tp) : kind), 0, 0);
      const kid = !!PORTRAIT_PEOPLE[who].child, hs = kid ? 66 : 80, cx = kind === 'studio' ? W * 0.58 : kind === 'office' ? W * 0.46 : kind === 'file' ? W * 0.22 : W * 0.48;
      if (kind === 'file') {
        // the subject's photo clipped to the folder: a small square print, the person in it
        c.save(); c.translate(W * 0.22, H * 0.5); c.rotate(0.03); c.fillStyle = '#eeeae0'; c.fillRect(-100, -120, 200, 230); c.beginPath(); c.rect(-88, -108, 176, 176); c.clip();
        c.fillStyle = '#6a7472'; c.fillRect(-88, -108, 176, 176); this.person(c, who, 0, 46, 52, t, false, hide, 0); c.restore();
        c.fillStyle = '#2a2a2a'; c.font = '12px monospace'; c.fillText('PHOTO ON FILE', W * 0.22 - 60, H * 0.5 + 100);
      } else {
        // (studio and office: seen from the chest up behind the desk; home: closer, and the camera looks down at the children)
        const base = kind === 'home' ? H * 0.62 : H * 0.6;
        this.person(c, who, cx, base, hs, t, talking, hide, Math.sin(t * 0.21) * 0.5);
        if (kind === 'studio' || kind === 'office') { const d = this.set(kind); c.drawImage(d, 0, H * 0.74, W, H * 0.26, 0, H * 0.74, W, H * 0.26); }
        if (kind === 'office') this.reels(c, t);
      }
    }
    c.restore();
    // a lower-third name strip on the company reels the first few seconds of each line
    if (kind === 'studio' && person && lt < 5 && !hide) { const a = Math.min(1, lt * 3) * Math.min(1, (5 - lt) * 2); c.globalAlpha = a; c.fillStyle = 'rgba(200,40,30,0.92)'; c.fillRect(0, H * 0.62, 250, 30); c.fillStyle = 'rgba(20,16,40,0.9)'; c.fillRect(0, H * 0.62 + 30, 210, 18); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; c.fillText(who === 'host' ? 'YOUR TRAINING HOST' : (SPEAKERS[VHS.speakerFor(line)] || {}).name || '', 14, H * 0.62 + 20); c.font = '11px sans-serif'; c.fillStyle = '#e8c35a'; c.fillText('POSIE PLAYWRIGHT - SECTOR 06', 14, H * 0.62 + 43); c.globalAlpha = 1; }
  },
  // the reel recorder on Dr. Varga's desk, turning while she talks
  reels(c, t) {
    const x = VHS_W * 0.72 + 4, y = VHS_H * 0.66 + 4;
    for (const [dx, sp] of [[30, 1], [92, 1.3]]) {
      c.save(); c.translate(x + dx, y + 15); c.rotate(t * 2.2 * sp);
      c.fillStyle = '#8a8680'; c.beginPath(); c.arc(0, 0, 13, 0, Math.PI * 2); c.fill(); c.fillStyle = '#3a2a20'; c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#c8c4bc'; for (let k = 0; k < 3; k++) { c.rotate(Math.PI * 2 / 3); c.fillRect(-1.5, 2, 3, 7); } c.beginPath(); c.arc(0, 0, 2.5, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    c.strokeStyle = '#2a1a10'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 30, y + 28); c.lineTo(x + 92, y + 28); c.stroke();
    c.fillStyle = 'rgba(80,255,120,' + (0.5 + 0.5 * Math.abs(Math.sin(t * 9))) + ')'; c.fillRect(x + 56, y + 36, 4 + 10 * Math.abs(Math.sin(t * 7)), 3);
  },
  // grey, grainy security-camera footage: desaturated, a timestamp and a camera number
  cctv(c, t) {
    c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgb(128,128,128)'; c.globalAlpha = 0.85; c.fillRect(0, 0, VHS_W, VHS_H); c.restore();
    c.fillStyle = 'rgba(40,80,60,0.18)'; c.fillRect(0, 0, VHS_W, VHS_H);
    c.fillStyle = 'rgba(230,240,230,0.85)'; c.font = '14px monospace';
    c.fillText('CAM 06  SECTOR 06 / R&D', 20, VHS_H - 60); const s = Math.floor(t) % 60; c.fillText('02:' + String(14 + Math.floor(t / 60)).padStart(2, '0') + ':' + String(s).padStart(2, '0') + ' AM', VHS_W - 150, VHS_H - 60);
  },

  // ---------------------------------------------------------------- the first second and a half: blue screen, then the title card
  leader(c, tp, t) {
    const W = VHS_W, H = VHS_H, kind = this.kind(tp);
    if (t < 0.55) { c.fillStyle = '#1428b8'; c.fillRect(0, 0, W, H); return true; }
    if (t > 1.6) return false;
    if (kind === 'home') {
      // a film leader: the countdown ring
      c.fillStyle = '#d8ccb0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2420'; c.lineWidth = 3; c.beginPath(); c.arc(W / 2, H / 2, 120, 0, Math.PI * 2); c.moveTo(W / 2 - 160, H / 2); c.lineTo(W / 2 + 160, H / 2); c.moveTo(W / 2, H / 2 - 150); c.lineTo(W / 2, H / 2 + 150); c.stroke();
      const k = (t - 0.55) / 1.05; c.fillStyle = 'rgba(40,30,20,0.35)'; c.beginPath(); c.moveTo(W / 2, H / 2); c.arc(W / 2, H / 2, 120, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); c.fill();
      c.fillStyle = '#1a1410'; c.font = 'bold 130px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(3 - Math.min(2, Math.floor(k * 3))), W / 2, H / 2 + 6); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      return true;
    }
    // the company card: black, the mark, the tape's label and title, the warning line
    c.fillStyle = kind === 'broadcast' ? '#000' : '#0b0d1a'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H * 0.34); c.fillStyle = '#e8c35a'; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillRect(-5, -44, 10, 12); } c.beginPath(); c.arc(0, 0, 36, 0, Math.PI * 2); c.fill(); c.fillStyle = '#0b0d1a'; c.beginPath(); c.arc(0, 0, 19, 0, Math.PI * 2); c.fill(); c.fillStyle = '#c8417a'; c.fillRect(-17, -4, 34, 8); c.restore();
    c.textAlign = 'center'; c.fillStyle = '#f4f1e8'; c.font = 'bold 26px serif'; c.fillText('POSIE PLAYWRIGHT', W / 2, H * 0.58);
    c.font = '14px sans-serif'; c.fillStyle = '#e8c35a'; c.fillText(tp.label, W / 2, H * 0.66); c.fillStyle = '#f4f1e8'; c.font = 'bold 16px sans-serif'; c.fillText(tp.title, W / 2, H * 0.73);
    c.font = '10px sans-serif'; c.fillStyle = 'rgba(244,241,232,0.55)'; c.fillText('PROPERTY OF POSIE PLAYWRIGHT INC.  NOT FOR DUPLICATION OR BROADCAST', W / 2, H * 0.9); c.textAlign = 'left';
    return true;
  },

  // ---------------------------------------------------------------- the deck: from the footage to the screen
  deck(out, src, t, gl, kind) {
    const W = VHS_W, H = VHS_H, c = out, R = () => this.rnd();
    this.seed = (Math.floor(t * 30) * 7919 + 17) % 2147483647 || 1;
    // softness: through half size and back
    this.f.imageSmoothingEnabled = true; this.f.drawImage(src, 0, 0, W / 2, H / 2);
    c.imageSmoothingEnabled = true; c.globalCompositeOperation = 'copy'; c.drawImage(this.soft, 0, 0, W, H); c.globalCompositeOperation = 'source-over';
    // a little of the sharp picture back over it (the luma is sharper than the colour)
    c.globalAlpha = 0.45; c.drawImage(src, 0, 0); c.globalAlpha = 1;
    // the colour: smeared sideways to a fifth of the width, a few pixels late
    this.ch.imageSmoothingEnabled = true; this.ch.drawImage(src, 0, 0, W / 5, H / 2);
    c.globalCompositeOperation = 'color'; c.globalAlpha = 0.85; c.drawImage(this.chroma, 4, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // colour fringes on hard edges
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.06; c.drawImage(this.soft, 3, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // the tape's own wash: the home movies faded warm, the studio a touch too saturated, the rest cold
    c.fillStyle = kind === 'home' ? 'rgba(150,100,40,0.16)' : kind === 'studio' ? 'rgba(80,40,120,0.06)' : 'rgba(30,60,70,0.1)'; c.fillRect(0, 0, W, H);
    // the tracking wanders: the picture's top rows drag sideways, and the whole frame breathes a pixel
    const skew = 3 + gl * 14;
    for (let y = 0; y < 40; y += 4) { const dx = (1 - y / 40) * skew * Math.sin(t * 3 + y * 0.2); c.drawImage(c.canvas || out.canvas, 0, y, W, 4, dx, y, W, 4); }
    // head-switching: the last lines torn sideways with noise in them
    const hsY = H - 9; c.drawImage(c.canvas || out.canvas, 0, hsY, W, 9, 18 + R() * 20, hsY, W, 9);
    c.fillStyle = 'rgba(255,255,255,0.14)'; for (let i = 0; i < 14; i++) c.fillRect(R() * W, hsY + R() * 9, 10 + R() * 60, 1);
    c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, hsY, 14 + R() * 14, 9);
    // dropouts: now and then a bright streak where the oxide has worn off
    if (R() < 0.25 + gl) { const n = 1 + Math.floor(R() * 3); c.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < n; i++) c.fillRect(R() * W, R() * H, 20 + R() * 120, 1 + Math.floor(R() * 2)); }
    // the tear when the tape glitches (the old tracking tear, kept)
    if (gl > 0.05) {
      const n = 1 + Math.floor(gl * 6);
      for (let i = 0; i < n; i++) { const y = Math.floor(R() * H), h = 2 + Math.floor(R() * 14), dx = Math.floor((R() - 0.5) * 60 * gl); c.drawImage(c.canvas || out.canvas, 0, y, W, h, dx, y, W, h); }
      c.globalAlpha = gl * 0.5; c.fillStyle = '#fff'; for (let i = 0; i < 40 * gl; i++) c.fillRect(R() * W, R() * H, 1 + R() * 30, 1); c.globalAlpha = 1;
    }
    // grain
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = kind === 'home' ? 0.22 : 0.15; c.drawImage(this.noise[Math.floor(R() * 4)], 0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // the film's own dust and scratches on the home movies, and its light leak
    if (kind === 'home') {
      c.fillStyle = 'rgba(20,14,10,0.6)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(R() * W, R() * H, 0.6 + R() * 1.8, 0, Math.PI * 2); c.fill(); }
      if (R() < 0.3) { c.fillStyle = 'rgba(230,220,200,0.35)'; c.fillRect(R() * W, 0, 1, H); }
      const lk = 0.5 + 0.5 * Math.sin(t * 0.9); const g = c.createRadialGradient(W * 0.95, H * 0.1, 10, W * 0.95, H * 0.1, 260); g.addColorStop(0, 'rgba(255,140,60,' + (0.22 * lk) + ')'); g.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(0,0,0,' + (0.04 + 0.04 * R()) + ')'; c.fillRect(0, 0, W, H);
    }
    // interlace lines, a faint rolling bar, the darker corners
    c.fillStyle = 'rgba(0,0,0,0.14)'; for (let y = 0; y < H; y += 2) c.fillRect(0, y, W, 1);
    const by = ((t * 34) % (H + 60)) - 30; const g = c.createLinearGradient(0, by - 20, 0, by + 20); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, by - 20, W, 40);
    c.drawImage(this.vig, 0, 0);
  },
  // the deck's own letters over the picture: PLAY for a few seconds, the counter, SP; the date burnt into a home movie
  osd(c, tp, t) {
    const W = VHS_W, kind = this.kind(tp);
    c.font = 'bold 18px monospace'; c.textBaseline = 'top';
    const txt = (s, x, y, col) => { c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillText(s, x + 2, y + 2); c.fillStyle = col; c.fillText(s, x, y); };
    if (t < 4.5 && (t < 3.5 || Math.floor(t * 4) % 2)) { txt('PLAY', 26, 20, '#e8fbe8'); for (const [dx, col] of [[2, 'rgba(0,0,0,0.6)'], [0, '#e8fbe8']]) { c.fillStyle = col; c.beginPath(); c.moveTo(80 + dx, 23 + dx); c.lineTo(94 + dx, 30 + dx); c.lineTo(80 + dx, 37 + dx); c.fill(); } }
    const s = Math.floor(t), cnt = Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    if (t < 4.5) txt(cnt, W - 130, 20, '#e8fbe8');
    if (t < 4.5) txt('SP', W - 60, VHS_H - 46, '#e8fbe8');
    if (kind === 'home' && t > 1.6) { c.font = 'bold 17px monospace'; const d = /ROLL CALL/.test(tp.title) ? 'DEC 21 1963' : /CHRISTMAS/.test(tp.title) ? 'DEC 24 1963' : /OPENING/.test(tp.title) ? 'JUN 02 1962' : 'AUG 19 1961'; txt(d, W - 160, 52, '#ffb040'); }
    if (kind === 'studio' && t > 1.6) { c.globalAlpha = 0.5; c.font = 'bold 11px sans-serif'; txt('PP TRAINING', W - 102, 24, '#f4f1e8'); c.globalAlpha = 1; }
    if (kind === 'broadcast' && t > 1.6 && Math.floor(t * 2) % 2) { c.font = 'bold 13px monospace'; txt('LIVE', W - 76, 22, '#ff4040'); c.fillStyle = '#ff4040'; c.beginPath(); c.arc(W - 88, 29, 5, 0, Math.PI * 2); c.fill(); }
    c.textBaseline = 'alphabetic';
  },
  // the subtitle: white with a black edge, low in the frame, the speaker's name above it
  subs(c, tp, shown, line) {
    const text = shown.replace(/\([^)]*\)?\s*/g, '').trim(); if (!text) return;
    const W = VHS_W, H = VHS_H, who = VHS.speakerFor(line), sp = SPEAKERS[who] || {};
    c.font = 'bold 17px sans-serif'; c.textAlign = 'center';
    const words = text.split(' '), lines = []; let cur = '';
    for (const w of words) { const test = cur ? cur + ' ' + w : w; if (c.measureText(test).width > W - 110 && cur) { lines.push(cur); cur = w; } else cur = test; }
    if (cur) lines.push(cur);
    const last = lines.slice(-3), y0 = H - 30 - (last.length - 1) * 21;
    c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.9)';
    last.forEach((l, i) => { c.strokeText(l, W / 2, y0 + i * 21); c.fillStyle = '#fafaf2'; c.fillText(l, W / 2, y0 + i * 21); });
    if (sp.name) { c.font = 'bold 12px sans-serif'; c.strokeText(sp.name, W / 2, y0 - 22); c.fillStyle = sp.color || '#e8c35a'; c.fillText(sp.name, W / 2, y0 - 22); }
    c.textAlign = 'left';
  }
};

// VHS.draw: the footage, the deck, the letters, the words
(() => {
  const advance = VHS.advance, play = VHS.play;
  VHS.play = function (id, onDone) { const r = play.call(this, id, onDone); this.lineAt = 0; return r; };
  VHS.advance = function () { const l = this.line; const r = advance.call(this); if (this.line !== l) this.lineAt = this.time; return r; };
  VHS.draw = function () {
    const c = this.ctx, tp = this.tape, t = this.time;
    if (!c || !tp) return;
    const L = VHSLook; L.init();
    const s = L.s, kind = L.kind(tp), talking = this.chars < tp.lines[this.line].length || (this.voiced && Voices.active('vhs'));
    if (!L.leader(s, tp, t)) L.scene(s, tp, t, talking);
    L.deck(c, L.S, t, this.glitch, t < 1.6 ? 'studio' : kind);
    L.osd(c, tp, t);
    if (t > 1.2) L.subs(c, tp, tp.lines[this.line].slice(0, this.chars), this.line);
  };
  // Harlan (and Clara) breaking in: their own picture, through the same deck
  const hijack = VHS.drawHijack;
  VHS.drawHijack = function (t, who) {
    hijack.call(this, t, who);
    const L = VHSLook; if (!this.ctx) return; L.init();
    L.s.drawImage(this.canvas, 0, 0); L.deck(this.ctx, L.S, t, 0.15, 'broadcast');
  };
})();
