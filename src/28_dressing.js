// =====================================================================================
// SET DRESSING: a dense, purely visual pass over every playable sector so the factory feels lived-in and
// abandoned - ceiling pipe runs with brackets, wall conduits and junction boxes, hanging cables, grime and
// rust streaks, toy debris and spilled parts, barrels and crate clusters in the corners, pools of Posie Gel,
// and faded factory posters. Everything hugs the walls and ceilings, never blocks a path, and keeps clear of
// doors and every puzzle object. Built once, deterministically, after the levels.
//   Poster palette: cream #efe3c4, faded rose #b8466a, teal #2a8f88, ink #1b1b1f.
// =====================================================================================
// how many Posie Gel pools (and wall runs) each floor gets
const GEL_DENSITY = { 0: 1, 1: 2, 2: 3, 3: 5, 5: 4, 6: 4, 7: 5, 8: 11, 9: 5, 10: 8, 17: 12 };
// what Sam's PRESS HERE standee says, one line per press: a cheery toy voice for three presses, then the tape
// drags and the real Scythe-Hound Samuel (the Parade Pal on the print) starts talking through the speaker - deep,
// raspy and quiet - until he roars RUN and the speaker blows. After that it is broken: it only stutters and loops
const CUTOUT_LINES = [
  ['CUTOUT', 'Hiya, hiya, HIYA! I\'m Samuel, the Parade Pal! Press me again - it TICKLES! Hee-hee-hee!'],
  ['CUTOUT', 'Wanna hear a joke? What\'s a hound dog\'s favourite time of day? PLAYTIME! What\'s yours? Woof-hee-hee!'],
  ['CUTOUT', 'Knock knock! Who\'s there? Tick. Tick who? Tick-tock, it\'s PLAYTIME o\'clock! HONK HONK!'],
  ['CUTOUT', '(the tape drags, slower and slower) Do you like new friends? We LOVE new friends... we love them so much... we keep them...'],
  ['SERAPH', '(deep and raspy, right up against the speaker) ...that isn\'t the tape anymore, little friend. That\'s me.'],
  ['SERAPH', '(quiet, slow) The last one pressed my button nine times. I counted every press. I\'m counting yours.'],
  ['SERAPH', '(roaring through the speaker until it crackles) ...run... RUN!']
];
const CUTOUT_BROKEN = [
  ['CUTOUT', '(crackling) Hiya, hi-hi-hi-hiya... I\'m S-S-S-Sam-Sam-S-Samuel... hi-hi-hiya...'],
  ['SERAPH', '(a slow, raspy breath through the dead speaker) ...still pressing?'],
  ['CUTOUT', '(static) ...press me again... it tick- tick- tick- tock...'],
  ['CUTOUT', '(a long electronic giggle that winds down like a dying toy)']
];
// ---------------------------------------------------------------------------------------------------
// CARDBOARD STANDEES: life-size promotional cutouts, die-cut round the printed art. Each one is a printed front,
// a corrugated edge you can see when you look at it side-on (pale card with a dark flute line through it), a
// plain brown back with stencilled shipping marks, a folding card easel strut, and beside it a printed card
// podium with a little speaker box and a big round red PRESS HERE button. Years in the dark have worn them:
// scuffed edges, a fold crease across the middle, tape over the tears, a water stain, a corner of the print
// peeling off.
//   samuel  SAMUEL THE PARADE PAL (the vintage mascot print of the Scythe-Hound) in the Sorting Hub entry hall
//   clara   CHERUBIN CLARA, YOUR LITTLE GUARDIAN ANGEL on the Fabrication Line, by the way in
// ---------------------------------------------------------------------------------------------------
// her recording: sweet and sing-song, then not quite right
Object.assign(SPEAKERS, { CUTOUT_CLARA: { name: 'CHERUBIN CLARA  (RECORDING)', color: '#f4a3a8', pitch: 820, wobble: 0.3 } });
Object.assign(VOICE_PROFILES, { CUTOUT_CLARA: { pitch: 1.8, rate: 1.04, volume: 0.75, want: 'f', age: 'young' } });
const CLARA_CUTOUT_LINES = [
  ['CUTOUT_CLARA', 'Hello, hello, little lamb! I\'m Cherubin Clara, your very own Guardian Angel! Press me again and I\'ll sing you a song!'],
  ['CUTOUT_CLARA', '(sing-song) Wind me up and hold me tight, I\'ll keep you safe all through the night... and the next night... and the next...'],
  ['CUTOUT_CLARA', 'Do you know why angels have wings? So they can always, ALWAYS find you! Wherever you hide! Hee-hee!'],
  ['CUTOUT_CLARA', '(the music box behind the voice slows down) A good little lamb stays in the fold. A good little lamb never, ever leaves. I keep all my lambs... forever and ever and ever and...'],
  ['CUTOUT_CLARA', '(the voice goes flat and clear, as if somebody else is reading it out) Subject eleven-oh-five. Forty turns of the key. Never forty-one.'],
  ['CUTOUT_CLARA', '(sweet again, much too fast) Count with me, lamb! Thirty-eight... thirty-nine... forty... forty-one... forty-tw- (something snaps inside the speaker)']
];
const CLARA_CUTOUT_BROKEN = [
  ['CUTOUT_CLARA', '(a music box, stuck on one note) ...ding... ding... ding...'],
  ['CUTOUT_CLARA', '(a whisper, very close to the speaker) ...I can see you through the cardboard, lamb.'],
  ['CUTOUT_CLARA', '(crackling) Guardian An- An- Angel... keep you... keep you... keep...'],
  ['CUTOUT_CLARA', '(a key turning, slowly: click... click... click...)']
];
// W x H of the board in metres (the print is 512 px wide); theme / dark tint the podium and its speaker box
const CUTOUT_KINDS = {
  samuel: { W: 1.5, H: 2.0, lines: CUTOUT_LINES, broken: CUTOUT_BROKEN, no: '1104', theme: [1.25, 0.34, 0.3], dark: [0.55, 0.12, 0.1] },
  clara: { W: 1.15, H: 1.7, lines: CLARA_CUTOUT_LINES, broken: CLARA_CUTOUT_BROKEN, no: '1105', theme: [0.42, 0.58, 1.2], dark: [0.14, 0.2, 0.45] }
};
// where they stand: sector, x, z, yaw (the way the print faces), kind
const CUTOUT_SPOTS = [[9, 5.4, -259.2, Math.PI - 0.3, 'samuel'], [7, 6.5, -178.3, 1.89, 'clara']];
// the podium beside the board (on the viewer's right): offsets and size in metres
const CUT_PODIUM = { side: 0.24, fwd: 0.26, w: 0.3, d: 0.28, h: 0.8, boxH: 0.2 };

const Standee = {
  // a seeded random so every standee is worn the same way every time
  seed: 7,
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; },
  ell(cx, cy, rx, ry, rot) { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, rot || 0, 0, Math.PI * 2); return p; },
  circ(cx, cy, r) { const p = new Path2D(); p.arc(cx, cy, r, 0, Math.PI * 2); return p; },
  // a shaggy, furry outline: an ellipse with a ragged edge of little tufts
  furBlob(cx, cy, rx, ry, n, jag, rot) {
    const p = new Path2D(), c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    for (let i = 0; i <= n * 2; i++) {
      const a = i / (n * 2) * Math.PI * 2, k = i % 2 ? 1 : 1 - jag, x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
      const X = cx + x * c - y * s, Y = cy + x * s + y * c;
      if (i) p.lineTo(X, Y); else p.moveTo(X, Y);
    }
    p.closePath(); return p;
  },
  // a crescent blade from A to the point T, bellied out to one side (sgn), base width w
  blade(ax, ay, tx, ty, w, sgn) {
    const dx = tx - ax, dy = ty - ay, L = Math.hypot(dx, dy), nx = -dy / L * sgn, ny = dx / L * sgn;
    const p = new Path2D();
    p.moveTo(ax + nx * w * 0.5, ay + ny * w * 0.5);
    p.quadraticCurveTo(ax + dx * 0.5 + nx * L * 0.42, ay + dy * 0.5 + ny * L * 0.42, tx, ty);
    p.quadraticCurveTo(ax + dx * 0.55 + nx * L * 0.16, ay + dy * 0.55 + ny * L * 0.16, ax - nx * w * 0.5, ay - ny * w * 0.5);
    p.closePath(); return p;
  },
  poly(pts) { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p; },
  line(pts) { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); return p; },
  // print every shape: first a fat white die-cut border round the lot, then the colours, details and ink lines.
  // e: { p: Path2D, f: fill colour, line: stroke width (a stroked limb instead of a fill), mir: drawn mirrored,
  //      d: (c) => details drawn clipped inside it, shade: [x0, y0, x1, y1] light-to-dark across it, inkW }
  print(c, W, list) {
    const each = (e, fn) => { c.save(); if (e.mir) { c.translate(W, 0); c.scale(-1, 1); } fn(); c.restore(); };
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const e of list) each(e, () => {
      c.strokeStyle = c.fillStyle = 'rgb(246,242,232)';
      if (e.line) { c.lineWidth = e.line + 18; c.stroke(e.p); } else { c.fill(e.p); c.lineWidth = 18; c.stroke(e.p); }
    });
    for (const e of list) each(e, () => {
      if (e.line) {
        c.strokeStyle = 'rgb(22,18,18)'; c.lineWidth = e.line + 5; c.stroke(e.p);
        c.strokeStyle = e.f; c.lineWidth = e.line; c.stroke(e.p);
        if (e.hi) { c.strokeStyle = e.hi; c.lineWidth = e.line * 0.3; c.save(); c.translate(-e.line * 0.18, -e.line * 0.18); c.stroke(e.p); c.restore(); }
        return;
      }
      c.fillStyle = e.f; c.fill(e.p);
      c.save(); c.clip(e.p);
      if (e.shade) {
        const [x0, y0, x1, y1] = e.shade, g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, 'rgba(255,250,240,0.22)'); g.addColorStop(0.45, 'rgba(255,250,240,0)'); g.addColorStop(1, 'rgba(30,10,10,0.32)');
        c.fillStyle = g; c.fillRect(-W, -W, W * 3, W * 4);
      }
      if (e.d) e.d(c);
      c.restore();
      if (e.inkW !== 0) { c.strokeStyle = 'rgb(22,18,18)'; c.lineWidth = e.inkW || 3; c.stroke(e.p); }
    });
  },
  // short fur strokes over an area, in a darker and a lighter shade
  fur(c, cx, cy, rx, ry, n, dark, light) {
    c.lineWidth = 1.6;
    for (let i = 0; i < n; i++) {
      const a = this.rnd() * Math.PI * 2, r = Math.sqrt(this.rnd()), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r, l = 5 + this.rnd() * 7, d = 1.2 + (this.rnd() - 0.5) * 0.9;
      c.strokeStyle = i % 3 ? dark : light; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(d + (x < cx ? 0.5 : -0.5)) * l * 0.6, y + Math.sin(d) * l); c.stroke();
    }
  },
  // text with an ink outline (and an optional drop shadow), centred
  label(c, s, x, y, size, fill, opt) {
    opt = opt || {};
    c.save(); c.font = (opt.weight || '900') + ' ' + size + 'px ' + (opt.face || 'Impact, "Arial Black", sans-serif'); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (opt.rot) { c.translate(x, y); c.rotate(opt.rot); x = 0; y = 0; }
    if (opt.shadow) { c.fillStyle = opt.shadow; c.fillText(s, x + size * 0.07, y + size * 0.07); }
    c.lineJoin = 'round'; c.strokeStyle = opt.ink || 'rgb(22,18,18)'; c.lineWidth = opt.inkW != null ? opt.inkW : size * 0.16; const mw = opt.maxW || 1e4; if (c.lineWidth > 0) c.strokeText(s, x, y, mw);
    c.fillStyle = fill; c.fillText(s, x, y, mw); c.restore();
  },
  // a scroll banner with folded-back ends between x0 and x1, centred on y (height h), in colour col
  banner(x0, x1, y, h, col, back) {
    const tail = h * 0.55, list = [];
    for (const sx of [-1, 1]) {
      const ex = sx < 0 ? x0 : x1, ix = ex - sx * h * 0.6;
      list.push({ p: this.poly([[ix, y - h * 0.2], [ex + sx * tail, y - h * 0.2], [ex + sx * (tail - h * 0.35), y + h * 0.3], [ex + sx * tail, y + h * 0.8], [ix, y + h * 0.8]]), f: back });
      list.push({ p: this.poly([[ex, y + h * 0.5], [ix, y + h * 0.8], [ix, y + h * 0.5]]), f: 'rgb(40,20,18)' });
    }
    const p = new Path2D(); p.moveTo(x0, y - h * 0.5); p.quadraticCurveTo((x0 + x1) / 2, y - h * 0.62, x1, y - h * 0.5); p.lineTo(x1, y + h * 0.5); p.quadraticCurveTo((x0 + x1) / 2, y + h * 0.38, x0, y + h * 0.5); p.closePath();
    list.push({ p, f: col, shade: [0, y - h * 0.5, 0, y + h * 0.5] });
    return list;
  },
  // a starburst badge
  burst(cx, cy, r, n, col) {
    const pts = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, k = i % 2 ? 0.8 : 1; pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]); }
    return { p: this.poly(pts), f: col, shade: [cx - r, cy - r, cx + r, cy + r] };
  },

  // ---- SAMUEL THE PARADE PAL: the vintage mascot print of the scythe-hound, waving a parade pennant ----
  samuelPrint() {
    const W = 512, H = 683, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); this.seed = 1104;
    const ink = 'rgb(22,18,18)', tan = 'rgb(218,174,118)', brown = 'rgb(156,98,58)', brownD = 'rgb(116,70,40)', fur = 'rgba(80,46,24,0.55)', furL = 'rgba(236,196,150,0.5)';
    const pink = 'rgb(222,146,206)', purple = 'rgb(112,58,126)', white = 'rgb(246,242,232)', red = 'rgb(206,44,40)', black = 'rgb(26,24,28)';
    const L = [];
    // the moth wings behind his shoulders (left, then mirrored): a big forewing and a smaller hindwing
    const wing = new Path2D(); wing.moveTo(222, 392); wing.bezierCurveTo(170, 300, 60, 232, 34, 300); wing.bezierCurveTo(14, 360, 70, 420, 214, 410); wing.closePath();
    const hind = new Path2D(); hind.moveTo(222, 418); hind.bezierCurveTo(140, 420, 44, 450, 58, 520); hind.bezierCurveTo(76, 570, 170, 520, 226, 440); hind.closePath();
    const wingD = (c2, fore) => {
      const ry = fore ? 400 : 430;
      c2.save(); c2.translate(222, ry); c2.scale(0.84, 0.82); c2.translate(-222, -ry); c2.fillStyle = pink; c2.fill(fore ? wing : hind); c2.restore();
      c2.strokeStyle = purple; c2.lineWidth = 2.2;
      for (const [x, y] of fore ? [[52, 300], [80, 262], [130, 270], [70, 360]] : [[70, 500], [100, 458], [150, 500]]) { c2.beginPath(); c2.moveTo(222, ry); c2.quadraticCurveTo((222 + x) / 2, ry - 18, x, y); c2.stroke(); }
      if (fore) { for (const [r, col] of [[24, purple], [17, 'rgb(226,170,70)'], [8, black]]) { c2.fillStyle = col; c2.beginPath(); c2.arc(96, 322, r, 0, 7); c2.fill(); } c2.fillStyle = white; c2.beginPath(); c2.arc(92, 318, 3, 0, 7); c2.fill(); }
      else { c2.fillStyle = purple; for (const [x, y] of [[90, 492], [120, 470]]) { c2.beginPath(); c2.arc(x, y, 7, 0, 7); c2.fill(); } }
    };
    for (const mir of [false, true]) { L.push({ p: hind, f: purple, mir, d: c2 => wingD(c2, false) }); L.push({ p: wing, f: purple, mir, d: c2 => wingD(c2, true) }); }
    // six tan puppet legs ending in black scythe blades: back and middle pairs mirrored, the front two as arms
    // (the right front one raised, waving a parade pennant)
    const legs = [];
    for (const mir of [false, true]) {
      legs.push([[[196, 556], [92, 470], [52, 566]], mir, [26, 652]]);
      legs.push([[[200, 536], [70, 418], [30, 506]], mir, [10, 590]]);
    }
    legs.push([[[206, 462], [128, 410], [118, 512]], false, [150, 572]]);
    legs.push([[[306, 462], [402, 420], [446, 318]], false, [478, 252]]);
    for (const [pts, mir, tip] of legs) {
      L.push({ p: this.line(pts), f: tan, line: 17, mir, hi: 'rgba(255,236,200,0.5)' });
      const [ax, ay] = pts[2], [kx, ky] = pts[1];
      // the blade bellies away from the knee
      const sgn = ((tip[0] - ax) * (ky - ay) - (tip[1] - ay) * (kx - ax)) > 0 ? -1 : 1;
      L.push({ p: this.blade(ax, ay, tip[0], tip[1], 20, sgn), f: black, mir, inkW: 2.5,
        d: c2 => { const dx = tip[0] - ax, dy = tip[1] - ay, l = Math.hypot(dx, dy), nx = -dy / l * sgn, ny = dx / l * sgn; c2.strokeStyle = 'rgba(200,200,210,0.85)'; c2.lineWidth = 2.2; c2.beginPath(); c2.moveTo(ax + nx * 8, ay + ny * 8); c2.quadraticCurveTo(ax + dx * 0.5 + nx * l * 0.36, ay + dy * 0.5 + ny * l * 0.36, tip[0], tip[1]); c2.stroke(); } });
    }
    // the parade pennant hooked on his raised blade
    L.push({ p: this.line([[466, 268], [470, 150]]), f: 'rgb(120,80,44)', line: 5 });
    L.push({ p: this.poly([[470, 152], [396, 174], [470, 198]]), f: red, d: c2 => { this.label(c2, 'HOORAY!', 444, 175, 12, white, { inkW: 0, rot: 0.1 }); } });
    // the spider body behind him, then his upright torso with the chest sensor
    L.push({ p: this.furBlob(256, 556, 112, 50, 26, 0.12), f: brown, shade: [256, 506, 256, 606], d: c2 => this.fur(c2, 256, 556, 104, 44, 160, fur, furL) });
    L.push({ p: this.furBlob(256, 446, 84, 108, 24, 0.08), f: brown, shade: [180, 360, 330, 540], d: c2 => {
      c2.fillStyle = 'rgb(196,140,92)'; c2.beginPath(); c2.ellipse(256, 470, 50, 72, 0, 0, 7); c2.fill();
      this.fur(c2, 256, 446, 80, 104, 220, fur, furL);
      // the chest sensor: a pale ring, a dark dotted grille, an inner ring and a red lens
      c2.fillStyle = 'rgb(206,206,212)'; c2.beginPath(); c2.arc(256, 428, 37, 0, 7); c2.fill(); c2.strokeStyle = ink; c2.lineWidth = 2.5; c2.stroke();
      c2.fillStyle = 'rgb(104,106,114)'; c2.beginPath(); c2.arc(256, 428, 29, 0, 7); c2.fill(); c2.stroke();
      c2.fillStyle = 'rgb(40,40,46)'; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i * i + j * j < 11) { c2.beginPath(); c2.arc(256 + i * 7, 428 + j * 7, 1.8, 0, 7); c2.fill(); }
      c2.strokeStyle = 'rgb(206,206,212)'; c2.lineWidth = 3; c2.beginPath(); c2.arc(256, 428, 14, 0, 7); c2.stroke();
      c2.fillStyle = red; c2.beginPath(); c2.arc(256, 428, 8, 0, 7); c2.fill(); c2.fillStyle = white; c2.beginPath(); c2.arc(253, 425, 2.5, 0, 7); c2.fill();
    } });
    // the ruff
    const ruff = new Path2D(); for (let k = 0; k <= 36; k++) { const a = k / 36 * Math.PI * 2, r = k % 2 ? 1 : 0.7; const x = 256 + Math.cos(a) * 118 * r, y = 346 + Math.sin(a) * 34 * r; k ? ruff.lineTo(x, y) : ruff.moveTo(x, y); } ruff.closePath();
    L.push({ p: ruff, f: white, shade: [256, 312, 256, 380], d: c2 => { c2.strokeStyle = 'rgba(120,110,100,0.6)'; c2.lineWidth = 1.4; for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; c2.beginPath(); c2.moveTo(256 + Math.cos(a) * 30, 346 + Math.sin(a) * 9); c2.lineTo(256 + Math.cos(a) * 112, 346 + Math.sin(a) * 32); c2.stroke(); } } });
    // the head: brown fur, the long floppy ears, then the white mask face
    L.push({ p: this.furBlob(256, 250, 96, 92, 26, 0.07), f: brown, shade: [180, 170, 330, 340], d: c2 => this.fur(c2, 256, 250, 90, 86, 120, fur, furL) });
    const ear = new Path2D(); ear.moveTo(196, 186); ear.bezierCurveTo(150, 200, 110, 300, 118, 388); ear.bezierCurveTo(124, 420, 160, 420, 170, 380); ear.bezierCurveTo(182, 320, 196, 260, 214, 214); ear.closePath();
    for (const mir of [false, true]) L.push({ p: ear, f: brownD, mir, shade: [110, 200, 210, 400], d: c2 => { c2.fillStyle = 'rgb(176,116,74)'; c2.beginPath(); c2.ellipse(150, 320, 14, 60, 0.15, 0, 7); c2.fill(); this.fur(c2, 150, 300, 40, 100, 50, fur, furL); } });
    L.push({ p: this.ell(256, 258, 76, 82), f: white, shade: [200, 180, 320, 340], d: c2 => {
      // round hollow eyes, a little black dog nose, red cheeks, the huge toothy grin and a crack
      for (const x of [226, 286]) { c2.fillStyle = black; c2.beginPath(); c2.arc(x, 236, 20, 0, 7); c2.fill(); c2.strokeStyle = 'rgb(70,64,64)'; c2.lineWidth = 2; c2.beginPath(); c2.arc(x, 236, 16, 0.6, 2.4); c2.stroke(); }
      c2.fillStyle = black; c2.beginPath(); c2.moveTo(242, 266); c2.quadraticCurveTo(256, 260, 270, 266); c2.quadraticCurveTo(268, 280, 256, 282); c2.quadraticCurveTo(244, 280, 242, 266); c2.fill();
      c2.fillStyle = white; c2.beginPath(); c2.ellipse(251, 267, 4, 2.2, 0, 0, 7); c2.fill();
      c2.fillStyle = 'rgb(214,64,58)'; for (const x of [202, 310]) { c2.beginPath(); c2.arc(x, 282, 14, 0, 7); c2.fill(); }
      c2.fillStyle = black; c2.beginPath(); c2.moveTo(196, 284); c2.quadraticCurveTo(256, 306, 316, 284); c2.quadraticCurveTo(300, 344, 256, 346); c2.quadraticCurveTo(212, 344, 196, 284); c2.fill();
      c2.fillStyle = white; c2.strokeStyle = 'rgb(120,110,100)'; c2.lineWidth = 1;
      for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9, x = 202 + t * 108, y = 284 + Math.sin(t * Math.PI) * 11; c2.beginPath(); c2.rect(x - 5.5, y + 1, 11, 11); c2.fill(); c2.stroke(); }
      for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7, x = 216 + t * 80, y = 334 + Math.sin(t * Math.PI) * 8; c2.beginPath(); c2.rect(x - 5, y - 12, 10, 10); c2.fill(); c2.stroke(); }
      c2.strokeStyle = 'rgb(60,52,50)'; c2.lineWidth = 1.6; c2.beginPath(); c2.moveTo(290, 180); c2.lineTo(298, 196); c2.lineTo(292, 206); c2.lineTo(302, 222); c2.stroke();
    } });
    // the party hat: a red cone with white stripes, tipped over, with a red pom-pom
    L.push({ p: this.poly([[200, 186], [300, 168], [318, 66]]), f: red, shade: [200, 120, 320, 120], d: c2 => { c2.strokeStyle = white; c2.lineWidth = 12; for (let k = 0; k < 4; k++) { const t = 0.18 + k * 0.22; const ax = 200 + (318 - 200) * t, ay = 186 + (66 - 186) * t, bx = 300 + (318 - 300) * t, by = 168 + (66 - 168) * t; c2.beginPath(); c2.moveTo(ax - 10, ay + 4); c2.lineTo(bx + 10, by - 2); c2.stroke(); } } });
    L.push({ p: this.furBlob(320, 62, 22, 22, 14, 0.25), f: red, d: c2 => { c2.fillStyle = 'rgba(255,220,210,0.5)'; for (let k = 0; k < 8; k++) { c2.beginPath(); c2.arc(312 + this.rnd() * 14, 54 + this.rnd() * 14, 2.5, 0, 7); c2.fill(); } } });
    // the starburst badge, top left
    L.push(Object.assign(this.burst(92, 104, 70, 16, 'rgb(242,198,64)'), { d: c2 => {
      c2.strokeStyle = red; c2.lineWidth = 3; c2.beginPath(); c2.arc(92, 104, 48, 0, 7); c2.stroke();
      this.label(c2, 'HE\'S A', 92, 80, 15, red, { inkW: 0 }); this.label(c2, 'PARADE', 92, 102, 22, white, { inkW: 4 }); this.label(c2, 'PAL!', 92, 127, 24, white, { inkW: 4 });
    } }));
    // the bottom banner: SAMUEL - THE PARADE PAL - and the company line
    for (const e of this.banner(54, 458, 616, 60, red, 'rgb(150,28,26)')) L.push(e);
    L.push({ p: this.poly([[92, 650], [420, 650], [408, 676], [104, 676]]), f: 'rgb(242,232,206)', d: c2 => { this.label(c2, 'MERRIWEATHER WORKS  •  EVERY DAY\'S A PARADE!', 256, 663, 12.5, 'rgb(150,28,26)', { inkW: 0, weight: 'bold', face: 'Georgia, serif', maxW: 290 }); } });
    this.print(c, W, L);
    this.label(c, 'SAMUEL', 256, 606, 40, 'rgb(250,226,120)', { shadow: 'rgb(60,10,10)', inkW: 6 });
    this.label(c, 'THE  PARADE  PAL!', 256, 634, 15, white, { inkW: 3.5 });
    // bolts and bandage wraps on the limbs, over everything they touch
    for (const [pts, mir] of legs) {
      c.save(); if (mir) { c.translate(W, 0); c.scale(-1, 1); }
      for (const [i, f] of [[0, 0.72], [0, 0.82], [1, 0.14], [1, 0.24], [1, 0.84]]) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f, l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * 11, ny = (x1 - x0) / l * 11;
        c.strokeStyle = ink; c.lineWidth = 7; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x - nx, y - ny); c.lineTo(x + nx, y + ny); c.stroke();
        c.strokeStyle = 'rgb(236,228,206)'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - nx * 0.9, y - ny * 0.9); c.lineTo(x + nx * 0.9, y + ny * 0.9); c.stroke();
      }
      for (const [k, [x, y]] of pts.entries()) { c.fillStyle = 'rgb(196,196,202)'; c.beginPath(); c.arc(x, y, k ? 9 : 10, 0, 7); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
      c.restore();
    }
    this.wear(c, W, H, { crease: 0.53, tape: [[160, 520, 0.4], [380, 360, -0.7]], stain: [300, 600, 70], peel: [452, 640] });
    return cv;
  },

  // ---- CHERUBIN CLARA: the Guardian Angel promo, standing in a sunburst with her hands clasped ----
  claraPrint() {
    const W = 512, H = 757, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); this.seed = 1105;
    const ink = 'rgb(22,18,18)', blue = 'rgb(58,98,176)', blueD = 'rgb(34,60,120)', tanF = 'rgb(214,170,122)', tanA = 'rgb(206,160,110)', gold = 'rgb(232,190,70)', white = 'rgb(246,242,232)', red = 'rgb(206,44,48)', blond = 'rgb(240,206,104)', black = 'rgb(26,24,28)';
    const L = [];
    // the sunburst halo behind her
    const sun = [], R0 = 214; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, r = R0 * (i % 2 ? 0.93 : 1); sun.push([256 + Math.cos(a) * r, 262 + Math.sin(a) * r]); }
    L.push({ p: this.poly(sun), f: 'rgb(250,226,150)', d: c2 => {
      for (let i = 0; i < 32; i++) { const a0 = i / 32 * Math.PI * 2, a1 = a0 + Math.PI / 32; c2.fillStyle = i % 2 ? 'rgb(248,214,120)' : 'rgb(252,238,190)'; c2.beginPath(); c2.moveTo(256, 262); c2.arc(256, 262, 230, a0, a1); c2.closePath(); c2.fill(); }
      c2.strokeStyle = gold; c2.lineWidth = 5; c2.beginPath(); c2.arc(256, 262, 196, 0, 7); c2.stroke();
      c2.strokeStyle = 'rgba(200,150,60,0.6)'; c2.lineWidth = 2; c2.beginPath(); c2.arc(256, 262, 186, 0, 7); c2.stroke();
    } });
    // the grey-white feather wings, swept up and out from behind her shoulders: long primaries with scalloped
    // tips, then two rows of rounded coverts near the shoulder
    const tips = [[30, 172], [42, 234], [56, 292], [76, 348], [102, 398], [136, 438], [176, 462], [222, 454]], wb = [224, 396];
    const wing = new Path2D(); wing.moveTo(226, 356); wing.bezierCurveTo(186, 292, 118, 204, 30, 172);
    for (let i = 1; i < tips.length; i++) { const [x0, y0] = tips[i - 1], [x1, y1] = tips[i]; wing.quadraticCurveTo((x0 + x1) / 2 - 15, (y0 + y1) / 2 + 9, x1, y1); }
    wing.closePath();
    const covert = sc => { const p = new Path2D(); p.moveTo(226, 360); let [px, py] = [226 + (30 - 226) * sc, 356 + (172 - 356) * sc - 24 * sc]; p.lineTo(px, py);
      for (let i = 1; i < tips.length; i++) { const x = wb[0] + (tips[i][0] - wb[0]) * sc, y = wb[1] + (tips[i][1] - wb[1]) * sc; p.quadraticCurveTo((px + x) / 2 - 10 * sc, (py + y) / 2 + 7 * sc, x, y); px = x; py = y; }
      p.closePath(); return p; };
    const cov1 = covert(0.68), cov2 = covert(0.42);
    for (const mir of [false, true]) L.push({ p: wing, f: 'rgb(214,214,222)', mir, shade: [40, 170, 220, 460], d: c2 => {
      for (let i = 0; i + 1 < tips.length; i++) { c2.fillStyle = i % 2 ? 'rgb(236,236,242)' : 'rgb(224,224,232)'; c2.beginPath(); c2.moveTo(wb[0], wb[1]); c2.lineTo(tips[i][0], tips[i][1]); c2.lineTo(tips[i + 1][0], tips[i + 1][1]); c2.closePath(); c2.fill(); }
      c2.strokeStyle = 'rgba(110,110,128,0.75)'; c2.lineWidth = 1.6;
      for (const [x, y] of tips.slice(1, -1)) { c2.beginPath(); c2.moveTo(wb[0], wb[1]); c2.quadraticCurveTo((wb[0] + x) / 2 + 8, (wb[1] + y) / 2 - 10, x + 6, y - 4); c2.stroke(); }
      for (const [p, col] of [[cov1, 'rgb(240,240,246)'], [cov2, 'rgb(250,250,252)']]) { c2.fillStyle = col; c2.fill(p); c2.strokeStyle = 'rgba(110,110,128,0.8)'; c2.lineWidth = 1.8; c2.stroke(p); }
    } });
    // the brass winding key sticking out of her back, over her left shoulder
    const kd = [0.845, -0.536], kn = [0.536, 0.845], kc = [426, 292];
    L.push({ p: this.line([[330, 354], [414, 300]]), f: 'rgb(206,152,60)', line: 9, hi: 'rgba(255,236,170,0.7)' });
    L.push({ p: (() => { const p = new Path2D(); for (const s of [-1, 1]) { const x = kc[0] + kn[0] * 15 * s, y = kc[1] + kn[1] * 15 * s; p.moveTo(x + 15, y); p.arc(x, y, 15, 0, 7); } p.moveTo(kc[0] + 9, kc[1]); p.arc(kc[0], kc[1], 9, 0, 7); return p; })(), f: 'rgb(214,160,64)', inkW: 2.5, shade: [400, 270, 450, 320], d: c2 => {
      c2.fillStyle = 'rgb(130,90,30)'; for (const s of [-1, 1]) { c2.beginPath(); c2.arc(kc[0] + kn[0] * 17 * s, kc[1] + kn[1] * 17 * s, 5.5, 0, 7); c2.fill(); }
      c2.fillStyle = 'rgba(255,240,190,0.7)'; c2.beginPath(); c2.arc(kc[0] - 9, kc[1] - 13, 3, 0, 7); c2.fill();
    } });
    L.push({ p: this.ell(412 - kd[0] * 4, 301 - kd[1] * 4, 7, 10, Math.atan2(kd[1], kd[0])), f: 'rgb(184,130,48)', inkW: 2 });
    // little tan legs and black strap shoes under the petticoat
    for (const mir of [false, true]) {
      L.push({ p: this.poly([[226, 616], [246, 616], [244, 668], [228, 668]]), f: tanA, mir });
      L.push({ p: this.ell(232, 676, 24, 14), f: black, mir, d: c2 => { c2.strokeStyle = 'rgba(200,200,210,0.6)'; c2.lineWidth = 2; c2.beginPath(); c2.ellipse(228, 670, 12, 5, 0, 3.4, 5.6); c2.stroke(); } });
    }
    // the lace petticoat showing at the hem
    const lace = new Path2D(); lace.moveTo(128, 590); for (let i = 0; i <= 16; i++) { const x = 128 + i * 16; lace.lineTo(x - 8, 622); lace.arc(x, 622, 8, Math.PI, 0, true); } lace.lineTo(384, 590); lace.closePath();
    L.push({ p: lace, f: white, d: c2 => { c2.strokeStyle = 'rgba(140,130,120,0.6)'; c2.lineWidth = 1.2; for (let i = 0; i < 16; i++) { c2.beginPath(); c2.arc(136 + i * 16, 616, 3, 0, 7); c2.stroke(); } } });
    // the long blue coat-dress
    const dress = new Path2D(); dress.moveTo(210, 352); dress.lineTo(302, 352); dress.bezierCurveTo(330, 420, 370, 520, 392, 604); dress.quadraticCurveTo(256, 624, 120, 604); dress.bezierCurveTo(142, 520, 182, 420, 210, 352); dress.closePath();
    L.push({ p: dress, f: blue, shade: [150, 400, 380, 600], d: c2 => {
      c2.strokeStyle = blueD; c2.lineWidth = 3; for (const x of [180, 214, 298, 332]) { c2.beginPath(); c2.moveTo(256 + (x - 256) * 0.3, 380); c2.quadraticCurveTo(x, 500, x + (x - 256) * 0.35, 610); c2.stroke(); }
      c2.strokeStyle = 'rgb(30,50,100)'; c2.lineWidth = 2; c2.beginPath(); c2.moveTo(256, 366); c2.lineTo(256, 612); c2.stroke();
      c2.fillStyle = white; for (let i = 0; i < 5; i++) { c2.beginPath(); c2.arc(264, 392 + i * 40, 5, 0, 7); c2.fill(); c2.strokeStyle = ink; c2.lineWidth = 1.2; c2.stroke(); }
      // the black strap, left shoulder to right hip
      c2.strokeStyle = black; c2.lineWidth = 11; c2.beginPath(); c2.moveTo(206, 356); c2.quadraticCurveTo(270, 440, 336, 520); c2.stroke();
      c2.strokeStyle = 'rgba(200,200,210,0.4)'; c2.lineWidth = 2; c2.beginPath(); c2.moveTo(206, 352); c2.quadraticCurveTo(270, 436, 336, 516); c2.stroke();
      // the gold crown crest
      c2.fillStyle = gold; c2.strokeStyle = ink; c2.lineWidth = 2.2; c2.beginPath(); c2.moveTo(200, 420); c2.lineTo(206, 394); c2.lineTo(216, 410); c2.lineTo(226, 388); c2.lineTo(236, 410); c2.lineTo(246, 394); c2.lineTo(252, 420); c2.closePath(); c2.fill(); c2.stroke();
      c2.fillStyle = red; for (const [x, y] of [[206, 392], [226, 386], [246, 392]]) { c2.beginPath(); c2.arc(x, y, 4, 0, 7); c2.fill(); c2.stroke(); }
      c2.fillStyle = 'rgb(255,240,190)'; c2.fillRect(204, 412, 44, 4);
    } });
    // puffed sleeves, then tan arms down to the hands clasped in front of her
    for (const mir of [false, true]) {
      L.push({ p: this.ell(200, 372, 30, 26, -0.3), f: blue, mir, shade: [170, 350, 230, 400] });
      const arm = new Path2D(); arm.moveTo(186, 380); arm.quadraticCurveTo(178, 450, 232, 486); arm.lineTo(244, 472); arm.quadraticCurveTo(204, 446, 210, 384); arm.closePath();
      L.push({ p: arm, f: tanA, mir, shade: [180, 380, 250, 490] });
    }
    L.push({ p: this.ell(256, 482, 24, 20), f: tanA, d: c2 => { c2.strokeStyle = 'rgba(90,50,24,0.7)'; c2.lineWidth = 1.6; for (const x of [246, 254, 262]) { c2.beginPath(); c2.moveTo(x, 470); c2.lineTo(x + 2, 492); c2.stroke(); } } });
    // the white collar
    L.push({ p: (() => { const p = new Path2D(); p.moveTo(212, 344); p.quadraticCurveTo(236, 378, 256, 360); p.quadraticCurveTo(276, 378, 300, 344); p.closePath(); return p; })(), f: white });
    // her head: the blue bonnet behind, blonde curls, the tan face, then the brim and the beret puff on top
    L.push({ p: this.circ(256, 236, 124), f: blue, shade: [140, 120, 370, 360] });
    for (const mir of [false, true]) for (let k = 0; k < 5; k++) { const x = 150 + (k % 2) * 10, y = 232 + k * 26; L.push({ p: this.circ(x, y, 20 - (k > 3 ? 3 : 0)), f: blond, mir, inkW: 2.2, d: c2 => { c2.strokeStyle = 'rgba(170,120,40,0.7)'; c2.lineWidth = 1.5; c2.beginPath(); c2.arc(x, y, 9, 0.5, 4); c2.stroke(); } }); }
    L.push({ p: this.circ(256, 252, 96), f: tanF, shade: [180, 170, 330, 350], d: c2 => {
      // big round hollow eyes, small red lips, a stitched seam down one cheek and a little blush
      for (const x of [220, 292]) { c2.fillStyle = black; c2.beginPath(); c2.arc(x, 248, 28, 0, 7); c2.fill(); c2.strokeStyle = 'rgb(84,60,44)'; c2.lineWidth = 3; c2.beginPath(); c2.arc(x, 248, 29, 0, 7); c2.stroke(); c2.strokeStyle = 'rgba(90,90,100,0.6)'; c2.lineWidth = 2; c2.beginPath(); c2.arc(x, 250, 21, 0.4, 2.6); c2.stroke(); }
      c2.fillStyle = 'rgba(220,110,100,0.35)'; for (const x of [196, 316]) { c2.beginPath(); c2.ellipse(x, 296, 15, 9, 0, 0, 7); c2.fill(); }
      c2.fillStyle = red; c2.beginPath(); c2.moveTo(242, 312); c2.quadraticCurveTo(249, 302, 256, 308); c2.quadraticCurveTo(263, 302, 270, 312); c2.quadraticCurveTo(256, 326, 242, 312); c2.fill(); c2.strokeStyle = ink; c2.lineWidth = 1.5; c2.stroke();
      c2.strokeStyle = 'rgb(60,36,24)'; c2.lineWidth = 1.6; c2.beginPath(); c2.moveTo(330, 214); c2.quadraticCurveTo(338, 250, 330, 300); c2.stroke();
      for (let i = 0; i < 6; i++) { const y = 220 + i * 14, x = 333 + Math.sin(i) * 2; c2.beginPath(); c2.moveTo(x - 6, y - 3); c2.lineTo(x + 6, y + 3); c2.stroke(); }
    } });
    const brim = new Path2D(); brim.arc(256, 248, 112, Math.PI * 0.93, Math.PI * 2.07); brim.arc(256, 252, 94, Math.PI * 2.07, Math.PI * 0.93, true); brim.closePath();
    L.push({ p: brim, f: blue, shade: [256, 140, 256, 240], d: c2 => { c2.strokeStyle = blueD; c2.lineWidth = 2; c2.beginPath(); c2.arc(256, 250, 103, Math.PI * 1.0, Math.PI * 2.0); c2.stroke(); } });
    L.push({ p: this.ell(262, 128, 132, 44, -0.08), f: blue, shade: [262, 84, 262, 172], d: c2 => { c2.fillStyle = blueD; c2.beginPath(); c2.arc(262, 88, 8, 0, 7); c2.fill(); } });
    // the red flower on the top-front of the bonnet
    const fl = new Path2D(); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - 0.3, x = 318 + Math.cos(a) * 20, y = 136 + Math.sin(a) * 20; fl.moveTo(x + 15, y); fl.arc(x, y, 15, 0, 7); }
    L.push({ p: this.ell(290, 158, 22, 8, 0.45), f: 'rgb(70,140,70)', inkW: 2 });
    L.push({ p: fl, f: red, inkW: 2.4, d: c2 => { c2.fillStyle = gold; c2.beginPath(); c2.arc(318, 136, 10, 0, 7); c2.fill(); c2.strokeStyle = ink; c2.lineWidth = 2; c2.stroke(); c2.fillStyle = 'rgba(255,200,200,0.45)'; c2.beginPath(); c2.arc(310, 126, 5, 0, 7); c2.fill(); } });
    // the top ribbon and the bottom banner
    for (const e of this.banner(150, 362, 34, 34, 'rgb(242,232,206)', 'rgb(200,184,150)')) L.push(e);
    for (const e of this.banner(46, 466, 712, 62, blue, blueD)) L.push(e);
    this.print(c, W, L);
    this.label(c, 'MERRIWEATHER WORKS', 256, 32, 17, 'rgb(34,60,120)', { inkW: 0, weight: 'bold', face: 'Georgia, serif' });
    this.label(c, 'CHERUBIN CLARA', 256, 700, 38, 'rgb(250,226,120)', { shadow: 'rgb(16,24,60)', inkW: 6 });
    this.label(c, 'YOUR LITTLE GUARDIAN ANGEL!', 256, 730, 16, white, { inkW: 3.5 });
    this.wear(c, W, H, { crease: 0.48, tape: [[120, 300, 0.5], [404, 560, -0.3]], stain: [180, 650, 60], peel: [60, 720] });
    return cv;
  },

  // ---- the years of wear: grain, scuffed edges showing the card, a fold crease, tape, a stain, peeling ----
  wear(c, W, H, o) {
    const img = c.getImageData(0, 0, W, H), a = img.data, inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && a[(y * W + x) * 4 + 3] > 128;
    c.save(); c.globalCompositeOperation = 'source-atop';
    // halftone-ish print grain
    for (let k = 0; k < 9000; k++) { c.fillStyle = this.rnd() < 0.5 ? 'rgba(30,24,20,0.16)' : 'rgba(255,250,238,0.14)'; c.fillRect(this.rnd() * W, this.rnd() * H, 1.4, 1.4); }
    // scuffed edges: find spots on the die-cut edge and rub the print off down to the brown card
    for (let k = 0, n = 0; k < 8000 && n < 56; k++) {
      const x = (this.rnd() * W) | 0, y = (this.rnd() * H) | 0;
      if (!inside(x, y) || (inside(x - 7, y) && inside(x + 7, y) && inside(x, y - 7) && inside(x, y + 7))) continue;
      n++;
      c.fillStyle = 'rgba(176,138,92,' + (0.5 + this.rnd() * 0.4) + ')'; c.beginPath(); c.ellipse(x, y, 2.5 + this.rnd() * 5, 1.5 + this.rnd() * 3, this.rnd() * 3, 0, 7); c.fill();
      c.fillStyle = 'rgba(250,246,236,0.5)'; c.beginPath(); c.arc(x + 2, y + 1, 1.5, 0, 7); c.fill();
    }
    // the fold crease across it, with flakes of print gone along it
    const cy = H * o.crease;
    const g = c.createLinearGradient(0, cy - 14, 0, cy + 14); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, 'rgba(40,24,12,0.28)'); g.addColorStop(0.55, 'rgba(255,250,240,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, cy - 14, W, 28);
    c.strokeStyle = 'rgba(50,30,16,0.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, cy); for (let x = 0; x <= W; x += 16) c.lineTo(x, cy + (this.rnd() - 0.5) * 3); c.stroke();
    for (let k = 0; k < 26; k++) { c.fillStyle = 'rgba(176,138,92,0.8)'; c.fillRect(this.rnd() * W, cy - 2 + this.rnd() * 4, 2 + this.rnd() * 6, 1.5 + this.rnd() * 2); }
    // a water stain: a pale, tide-marked blotch
    const [sx, sy, sr] = o.stain;
    const sg = c.createRadialGradient(sx, sy, sr * 0.2, sx, sy, sr); sg.addColorStop(0, 'rgba(140,110,60,0.1)'); sg.addColorStop(0.85, 'rgba(120,90,50,0.16)'); sg.addColorStop(0.95, 'rgba(90,60,30,0.38)'); sg.addColorStop(1, 'rgba(90,60,30,0)');
    c.fillStyle = sg; c.beginPath(); for (let i = 0; i <= 24; i++) { const an = i / 24 * Math.PI * 2, r = sr * (0.85 + this.rnd() * 0.2); c.lineTo(sx + Math.cos(an) * r, sy + Math.sin(an) * r * 0.8); } c.fill();
    // tape patches over the tears: a ragged tear line under a strip of yellowed tape
    for (const [tx, ty, rot] of o.tape) {
      c.save(); c.translate(tx, ty); c.rotate(rot);
      c.strokeStyle = 'rgba(40,24,14,0.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-26, 0); for (let x = -26; x <= 26; x += 6) c.lineTo(x, (this.rnd() - 0.5) * 6); c.stroke();
      c.fillStyle = 'rgba(232,214,150,0.5)'; c.fillRect(-12, -36, 24, 72);
      c.strokeStyle = 'rgba(170,140,80,0.6)'; c.lineWidth = 1; c.strokeRect(-12, -36, 24, 72);
      c.fillStyle = 'rgba(255,255,240,0.3)'; c.fillRect(-8, -34, 4, 68);
      c.restore();
    }
    // a peeling corner: the print lifted off, the brown fluted card under it, and the curled-up flap of paper
    const [px, py] = o.peel;
    c.fillStyle = 'rgb(168,128,84)'; c.beginPath(); c.moveTo(px - 26, py - 14); c.lineTo(px + 20, py - 24); c.lineTo(px + 26, py + 22); c.lineTo(px - 18, py + 20); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(110,80,50,0.7)'; c.lineWidth = 1.5; for (let x = px - 24; x < px + 26; x += 5) { c.beginPath(); c.moveTo(x, py - 22); c.lineTo(x + 2, py + 22); c.stroke(); }
    c.fillStyle = 'rgb(232,226,212)'; c.strokeStyle = 'rgba(80,60,40,0.7)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(px - 26, py - 14); c.quadraticCurveTo(px - 8, py - 40, px + 20, py - 24); c.quadraticCurveTo(px - 4, py - 22, px - 26, py - 14); c.fill(); c.stroke();
    c.restore();
  },
  // the back: the same silhouette in plain brown corrugated card, stencilled marks, tape and a marker scrawl
  back(front, kind) {
    const W = front.width, H = front.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); this.seed = 77 + H;
    c.drawImage(front, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgb(160,122,80)'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-atop';
    c.strokeStyle = 'rgba(96,68,42,0.28)'; c.lineWidth = 1.2; for (let x = 0; x < W; x += 5) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let k = 0; k < 14; k++) { c.fillStyle = 'rgba(70,48,28,' + (0.08 + this.rnd() * 0.12) + ')'; c.beginPath(); c.ellipse(this.rnd() * W, this.rnd() * H, 10 + this.rnd() * 30, 6 + this.rnd() * 16, this.rnd() * 3, 0, 7); c.fill(); }
    // (the back is seen mirrored: write it so it reads the right way round from behind)
    c.translate(W, 0); c.scale(-1, 1);
    const K = CUTOUT_KINDS[kind], mx = W / 2, my = H * 0.46, stamp = 'rgba(50,34,22,0.8)', mono = { inkW: 0, weight: 'bold', face: 'Courier New, monospace' };
    c.strokeStyle = 'rgba(50,34,22,0.75)'; c.lineWidth = 3; c.strokeRect(mx - 120, my - 46, 240, 92);
    this.label(c, 'MERRIWEATHER DISPLAY CO.', mx, my - 26, 15, stamp, mono);
    this.label(c, 'STANDEE No. ' + K.no, mx, my, 15, stamp, mono);
    this.label(c, 'THIS SIDE TO WALL', mx, my + 24, 13, stamp, mono);
    c.setLineDash([8, 6]); c.strokeStyle = 'rgba(50,34,22,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(mx - 50, H * 0.36); c.lineTo(mx + 50, H * 0.36); c.stroke(); c.setLineDash([]);
    this.label(c, 'FOLD STRUT HERE', mx, H * 0.34, 11, 'rgba(50,34,22,0.7)', mono);
    c.fillStyle = 'rgba(232,214,150,0.55)'; c.fillRect(mx - 70, H * 0.62, 140, 22); c.fillRect(mx + 60, H * 0.18, 22, 90);
    const marker = { inkW: 0, weight: 'bold', face: '"Comic Sans MS", "Marker Felt", cursive', rot: -0.12 };
    if (kind === 'clara') { this.label(c, 'SHE MOVED.', mx - 10, H * 0.72, 30, 'rgba(24,20,26,0.85)', marker); this.label(c, 'don\'t wind it', mx + 20, H * 0.77, 16, 'rgba(24,20,26,0.75)', marker); }
    else this.label(c, 'RETURN TO PROMO DEPT.', mx - 10, H * 0.72, 17, 'rgba(24,20,26,0.85)', marker);
    return cv;
  },
  // the printed card podium front: PRESS HERE with an arrow up to the button, a little portrait, the company
  podium(kind) {
    const W = 128, H = 340, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); this.seed = 5 + W + kind.length;
    const clara = kind === 'clara', bg = clara ? 'rgb(58,98,176)' : 'rgb(196,46,40)', bg2 = clara ? 'rgb(34,60,120)' : 'rgb(150,28,26)', ink = 'rgb(22,18,18)';
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.fillStyle = bg2; for (let y = 140; y < H; y += 24) c.fillRect(0, y, W, 10);
    c.fillStyle = 'rgb(242,232,206)'; c.fillRect(8, 8, W - 16, 118);
    c.strokeStyle = ink; c.lineWidth = 3; c.strokeRect(8, 8, W - 16, 118);
    c.fillStyle = 'rgb(206,44,40)'; c.beginPath(); c.moveTo(64, 14); c.lineTo(94, 44); c.lineTo(76, 44); c.lineTo(76, 62); c.lineTo(52, 62); c.lineTo(52, 44); c.lineTo(34, 44); c.closePath(); c.fill(); c.stroke();
    this.label(c, 'PRESS', 64, 82, 26, 'rgb(206,44,40)', { inkW: 3 });
    this.label(c, 'HERE!', 64, 110, 26, 'rgb(206,44,40)', { inkW: 3 });
    c.fillStyle = 'rgb(250,226,150)'; c.beginPath(); c.arc(64, 186, 42, 0, 7); c.fill(); c.stroke();
    if (clara) {
      c.fillStyle = 'rgb(58,98,176)'; c.beginPath(); c.arc(64, 184, 33, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgb(214,170,122)'; c.beginPath(); c.arc(64, 192, 24, 0, 7); c.fill(); c.stroke();
      c.fillStyle = 'rgb(26,24,28)'; for (const x of [55, 73]) { c.beginPath(); c.arc(x, 190, 7, 0, 7); c.fill(); }
      c.fillStyle = 'rgb(206,44,48)'; c.beginPath(); c.arc(64, 205, 3, 0, 7); c.fill(); c.beginPath(); c.arc(82, 160, 7, 0, 7); c.fill(); c.stroke();
    } else {
      c.fillStyle = 'rgb(156,98,58)'; c.beginPath(); c.arc(64, 190, 30, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgb(246,242,232)'; c.beginPath(); c.ellipse(64, 192, 22, 24, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = 'rgb(26,24,28)'; for (const x of [56, 72]) { c.beginPath(); c.arc(x, 186, 5.5, 0, 7); c.fill(); }
      c.beginPath(); c.moveTo(50, 198); c.quadraticCurveTo(64, 214, 78, 198); c.quadraticCurveTo(64, 204, 50, 198); c.fill();
      c.fillStyle = 'rgb(206,44,40)'; c.beginPath(); c.moveTo(52, 166); c.lineTo(78, 162); c.lineTo(70, 136); c.closePath(); c.fill(); c.stroke();
    }
    this.label(c, clara ? 'SING-ALONG' : 'TALKING', 64, 250, 15, 'rgb(250,226,120)', { inkW: 3 });
    this.label(c, clara ? 'ANGEL!' : 'PAL!', 64, 270, 15, 'rgb(250,226,120)', { inkW: 3 });
    this.label(c, 'MERRIWEATHER', 64, 306, 12, 'rgb(242,232,206)', { inkW: 0, weight: 'bold', face: 'Georgia, serif' });
    this.label(c, 'WORKS', 64, 322, 12, 'rgb(242,232,206)', { inkW: 0, weight: 'bold', face: 'Georgia, serif' });
    for (let k = 0; k < 2500; k++) { c.fillStyle = this.rnd() < 0.5 ? 'rgba(30,24,20,0.2)' : 'rgba(255,250,238,0.15)'; c.fillRect(this.rnd() * W, this.rnd() * H, 1.5, 1.5); }
    c.fillStyle = 'rgba(176,138,92,0.8)'; for (let k = 0; k < 14; k++) { const x = this.rnd() < 0.5 ? this.rnd() * 6 : W - this.rnd() * 6; c.fillRect(x, this.rnd() * H, 3, 4 + this.rnd() * 10); }
    return cv;
  },
  // upload a canvas as a die-cut (or plain) card quad, with mipmaps so it does not shimmer at a distance
  asset(cv, name, cut) {
    const a = Gear.canvasQuad(cv, name, 0, cut), gl = Renderer.gl;
    a.materials[0].rough = 0.92;
    gl.bindTexture(gl.TEXTURE_2D, a.materials[0].tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    return a;
  },
  build(kind) {
    const f = kind === 'clara' ? this.claraPrint() : this.samuelPrint();
    return { front: this.asset(f, kind + '-standee', true), back: this.asset(this.back(f, kind), kind + '-standee-back', true), podium: this.asset(this.podium(kind), kind + '-podium', false) };
  },
  // a model matrix from explicit axes: X, Y, Z (unit, world) scaled sx, sy, sz, centred at C
  axes(m, C, X, Y, Z, sx, sy, sz) {
    m[0] = X[0] * sx; m[1] = X[1] * sx; m[2] = X[2] * sx; m[3] = 0;
    m[4] = Y[0] * sy; m[5] = Y[1] * sy; m[6] = Y[2] * sy; m[7] = 0;
    m[8] = Z[0] * sz; m[9] = Z[1] * sz; m[10] = Z[2] * sz; m[11] = 0;
    m[12] = C[0]; m[13] = C[1]; m[14] = C[2]; m[15] = 1;
    return m;
  },
  // the standee's frame: r (its local +x), the leaned-back up axis, the back normal (local +z), the floor point
  frame(q) {
    const F = _st, ln = q.lean || 0, cl = Math.cos(ln), sl = Math.sin(ln), fx = -Math.sin(q.yaw), fz = -Math.cos(q.yaw);
    V3.set(F.r, Math.cos(q.yaw), 0, -Math.sin(q.yaw));
    V3.set(F.f, fx, 0, fz);
    V3.set(F.up, -fx * sl, cl, -fz * sl);
    V3.set(F.bk, -fx * cl, -sl, -fz * cl);
    V3.set(F.base, q.x, 0.004, q.z);
    return F;
  },
  // the podium's floor centre (beside the board, on the viewer's right, a little in front)
  podiumBase(q, out) {
    const K = CUTOUT_KINDS[q.kind], s = K.W / 2 + CUT_PODIUM.side, fx = -Math.sin(q.yaw), fz = -Math.cos(q.yaw), rx = Math.cos(q.yaw), rz = -Math.sin(q.yaw);
    return V3.set(out, q.x - rx * s + fx * CUT_PODIUM.fwd, 0, q.z - rz * s + fz * CUT_PODIUM.fwd);
  },
  // the centre of the top of the red button
  buttonPos(q, out) {
    this.podiumBase(q, out); out[1] = CUT_PODIUM.h + CUT_PODIUM.boxH + 0.035;
    return out;
  },
  // colliders: the board (with its strut) and the podium, as boxes round their footprints
  collide(q) {
    const F = this.frame(q), K = CUTOUT_KINDS[q.kind], pts = [];
    for (const s of [-1, 1]) for (const b of [-0.04, 0.55]) pts.push([q.x + F.r[0] * s * K.W * 0.42 - F.f[0] * b, q.z + F.r[2] * s * K.W * 0.42 - F.f[2] * b]);
    const box = (pp, h) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pp) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } Physics.addBox(x0, 0, z0, x1, h, z1, LAYER.WORLD_STATIC, SURFACE.WOOD, -1, false, q.sector); };
    box(pts, K.H * 0.95);
    const P = this.podiumBase(q, _st.c), hw = CUT_PODIUM.w / 2 + 0.03;
    box([[P[0] - hw, P[2] - hw], [P[0] + hw, P[2] + hw]], CUT_PODIUM.h + CUT_PODIUM.boxH);
  },
  // draw one standee
  draw(R, q, A, t) {
    const K = CUTOUT_KINDS[q.kind], F = this.frame(q), m = _st.m, C = _st.c, W = K.W, H = K.H, TH = 0.02;
    V3.set(_st.nb, -F.bk[0], -F.bk[1], -F.bk[2]);
    // the printed front, the corrugated edge (layers of bare card with the dark flute line in the middle), the back
    const at = (d) => V3.set(C, F.base[0] + F.up[0] * H / 2 + F.bk[0] * d, F.base[1] + F.up[1] * H / 2 + F.bk[1] * d, F.base[2] + F.up[2] * H / 2 + F.bk[2] * d);
    at(0); this.axes(m, C, F.r, F.up, F.bk, W, H, 1);
    let it = AssetQueue.push(A.front, m, true); if (it) { it.tint[0] = 0.66; it.tint[1] = 0.64; it.tint[2] = 0.6; }
    for (const [d, k] of [[0.12, 1.3], [0.25, 1.25], [0.38, 1.2], [0.5, 0.4], [0.62, 1.15], [0.75, 1.1], [0.88, 1.05]]) {
      at(TH * d); this.axes(m, C, F.r, F.up, F.bk, W, H, 1);
      it = AssetQueue.push(A.back, m, false); if (it) { it.tint[0] = k; it.tint[1] = k * 0.95; it.tint[2] = k * 0.88; }
    }
    at(TH); this.axes(m, C, F.r, F.up, F.bk, W, H, 1);
    it = AssetQueue.push(A.back, m, false); if (it) { it.tint[0] = 0.82; it.tint[1] = 0.78; it.tint[2] = 0.72; }
    // the folding easel strut: a card flap hinged on the back two thirds up, out to the floor behind, a strip
    // of tape over the hinge
    const hy = H * 0.6;
    V3.set(_st.a, F.base[0] + F.up[0] * hy + F.bk[0] * (TH + 0.004), F.base[1] + F.up[1] * hy + F.bk[1] * TH, F.base[2] + F.up[2] * hy + F.bk[2] * (TH + 0.004));
    V3.set(_st.b, q.x - F.f[0] * (0.42 + H * 0.12), 0.01, q.z - F.f[2] * (0.42 + H * 0.12));
    V3.sub(_st.u, _st.a, _st.b); const sl = V3.len(_st.u); V3.scale(_st.u, _st.u, 1 / sl);
    V3.cross(_st.n, F.r, _st.u); V3.normalize(_st.n, _st.n);
    V3.lerp(C, _st.a, _st.b, 0.5);
    it = R.push('box', MAT.clothCream, false); if (it) { this.axes(it.model, C, F.r, _st.u, _st.n, 0.2, sl, 0.008); it.tint[0] = 0.78; it.tint[1] = 0.6; it.tint[2] = 0.42; }
    it = R.push('box', MAT.clothCream, false); if (it) { V3.set(C, _st.a[0] - _st.u[0] * 0.03, _st.a[1] - _st.u[1] * 0.03, _st.a[2] - _st.u[2] * 0.03); this.axes(it.model, C, F.r, _st.u, _st.n, 0.24, 0.07, 0.011); it.tint[0] = 1.05; it.tint[1] = 0.98; it.tint[2] = 0.72; }
    // the printed card podium, its speaker box with a round grille, and the big red button on top
    const P = this.podiumBase(q, _st.p), PH = CUT_PODIUM.h, BH = CUT_PODIUM.boxH;
    it = R.trs('box', MAT.clothCream, P[0], PH / 2, P[2], q.yaw, 0, 0, CUT_PODIUM.w, PH, CUT_PODIUM.d, true); if (it) { it.tint[0] = K.theme[0] * 0.66; it.tint[1] = K.theme[1] * 0.66; it.tint[2] = K.theme[2] * 0.66; }
    V3.set(C, P[0] + F.f[0] * (CUT_PODIUM.d / 2 + 0.003), PH / 2, P[2] + F.f[2] * (CUT_PODIUM.d / 2 + 0.003));
    V3.set(_st.y, 0, 1, 0);
    V3.set(_st.nf, -F.f[0], 0, -F.f[2]); this.axes(m, C, F.r, _st.y, _st.nf, CUT_PODIUM.w, PH, 1);
    it = AssetQueue.push(A.podium, m, false); if (it) { it.tint[0] = 0.76; it.tint[1] = 0.74; it.tint[2] = 0.7; }
    it = R.trs('box', MAT.plastic, P[0], PH + BH / 2, P[2], q.yaw, 0, 0, CUT_PODIUM.w + 0.06, BH, CUT_PODIUM.d + 0.04, true); if (it) { it.tint[0] = K.dark[0] * 1.4; it.tint[1] = K.dark[1] * 1.4; it.tint[2] = K.dark[2] * 1.4; }
    V3.set(_st.a, P[0] + F.f[0] * (CUT_PODIUM.d / 2 + 0.02), PH + BH * 0.5, P[2] + F.f[2] * (CUT_PODIUM.d / 2 + 0.02));
    V3.set(_st.b, _st.a[0] + F.f[0] * 0.012, _st.a[1], _st.a[2] + F.f[2] * 0.012);
    it = R.seg('cyl', MAT.grating, _st.a, _st.b, 0.075, false); if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 0.55; }
    it = R.push('torus', MAT.plastic, false); if (it) { ringMatrix(it.model, _st.b, F.f, 0.078); it.tint[0] = 0.85; it.tint[1] = 0.82; it.tint[2] = 0.76; }
    // the button: a white collar, then the red cap - lit while it talks, a slow glow waiting, dark once broken
    it = R.trs('cyl', MAT.plastic, P[0], PH + BH, P[2], q.yaw, 0, 0, 0.085, 0.015, 0.085, false); if (it) { it.tint[0] = 0.95; it.tint[1] = 0.93; it.tint[2] = 0.88; }
    const push = q.talkT > 0 && q.talkT > (q.talkMax || 0) - 0.25 ? -0.012 : 0;
    it = R.trs('cyl', MAT.lining, P[0], PH + BH + 0.012 + push, P[2], q.yaw, 0, 0, 0.066, 0.025, 0.066, false);
    if (it) { const lit = q.broken ? 0.05 : q.talkT > 0 ? 1.2 + 0.6 * Math.sin(t * 20) : 0.35 + 0.25 * Math.sin(t * 3); it.tint[0] = 1.6; it.tint[1] = 0.5; it.tint[2] = 0.45; it.emis[0] = 1.6 * lit; it.emis[1] = 0.08 * lit; it.emis[2] = 0.06 * lit; }
  }
};
const _st = { m: M4.create(), c: V3.create(), a: V3.create(), b: V3.create(), u: V3.create(), n: V3.create(), p: V3.create(), y: V3.create(), nb: V3.create(), nf: V3.create(),
  r: V3.create(), f: V3.create(), up: V3.create(), bk: V3.create(), base: V3.create() };
// (the old "WATCH YOUR TIME AROUND CHERUBS!" warning poster kind; it is no longer put up anywhere)
const CHERUB_POSTER = 3 + MISSING_KIDS.length;
const Dressing = {
  gels: [], drips: [], posters: [], assets: null, cutouts: [], cutAssets: null, cables: [],
  // pipes, ducts, conduit and hanging cables through every factory room: a big square duct along one long
  // wall near the ceiling (flanges and hanger straps), a bundle of three pipes on brackets along the other,
  // grey electrical conduit with junction boxes and switch drops on the end walls, and cables sagging
  // across the ceiling (drawn live, so they hang in a curve)
  utilities(L) {
    this.cables.length = 0;
    for (const [x0, z0, x1, z1, h, id] of L.roomBoxes || []) {
      if (id === undefined || id === 11 || h < 3.9) continue;
      const S = id, alongX = (x1 - x0) >= (z1 - z0), rnd = makeRng(id * 977 + 13);
      const dy = Math.max(3.4, h - 0.8), dw = 0.7, dh = 0.5;
      const run = (a0, a1, fn) => { for (let a = a0; a < a1; a += 2.4) fn(a); };
      // the duct
      if (alongX) {
        const z = z0 + 0.45;
        L.geom(S, x0 + 0.3, dy, z - dw / 2, x1 - 0.3, dy + dh, z + dw / 2, MAT.steel);
        run(x0 + 1, x1 - 0.5, x => { L.geom(S, x, dy - 0.03, z - dw / 2 - 0.03, x + 0.08, dy + dh + 0.03, z + dw / 2 + 0.03, MAT.rustIron); L.geom(S, x + 0.02, dy + dh, z - 0.02, x + 0.06, h, z + 0.02, MAT.steel); });
      } else {
        const x = x0 + 0.45;
        L.geom(S, x - dw / 2, dy, z0 + 0.3, x + dw / 2, dy + dh, z1 - 0.3, MAT.steel);
        run(z0 + 1, z1 - 0.5, z => { L.geom(S, x - dw / 2 - 0.03, dy - 0.03, z, x + dw / 2 + 0.03, dy + dh + 0.03, z + 0.08, MAT.rustIron); L.geom(S, x - 0.02, dy + dh, z + 0.02, x + 0.02, h, z + 0.06, MAT.steel); });
      }
      // three pipes on brackets along the opposite long wall
      const py = Math.min(h - 1.6, Math.max(3.4, h * 0.62)), mats = [MAT.copper, MAT.steel, MAT.rustIron];
      for (let k = 0; k < 3; k++) {
        const r = 0.07 + k * 0.025, off = 0.2 + k * 0.22, y = py + k * 0.06;
        if (alongX) L.geom(S, x0 + 0.2, y - r, z1 - off - r, x1 - 0.2, y + r, z1 - off + r, mats[k]);
        else L.geom(S, x1 - off - r, y - r, z0 + 0.2, x1 - off + r, y + r, z1 - 0.2, mats[k]);
      }
      if (alongX) run(x0 + 1.2, x1 - 0.5, x => L.geom(S, x, py - 0.14, z1 - 0.8, x + 0.06, py - 0.1, z1, MAT.steel));
      else run(z0 + 1.2, z1 - 0.5, z => L.geom(S, x1 - 0.8, py - 0.14, z, x1, py - 0.1, z + 0.06, MAT.steel));
      // grey electrical conduit along the two end walls at 2.7 m, junction boxes, and a drop to a switch box
      for (const end of [0, 1]) {
        const cy = 2.7;
        if (alongX) {
          const x = end ? x1 - 0.06 : x0 + 0.06, sgn = end ? -1 : 1;
          L.geom(S, x - 0.03, cy, z0 + 0.6, x + 0.03, cy + 0.05, z1 - 0.6, MAT.steel);
          for (let z = z0 + 2; z < z1 - 1; z += 5) { L.geom(S, x - 0.02 + sgn * 0.02, cy - 0.12, z - 0.12, x + sgn * 0.1, cy + 0.14, z + 0.12, MAT.rustIron); if (rnd() < 0.5) { L.geom(S, x - 0.02, 1.4, z - 0.02, x + 0.02, cy - 0.12, z + 0.02, MAT.steel); L.geom(S, x - 0.02 + sgn * 0.02, 1.25, z - 0.08, x + sgn * 0.08, 1.45, z + 0.08, MAT.hazard); } }
        } else {
          const z = end ? z1 - 0.06 : z0 + 0.06, sgn = end ? -1 : 1;
          L.geom(S, x0 + 0.6, cy, z - 0.03, x1 - 0.6, cy + 0.05, z + 0.03, MAT.steel);
          for (let x = x0 + 2; x < x1 - 1; x += 5) { L.geom(S, x - 0.12, cy - 0.12, z - 0.02 + sgn * 0.02, x + 0.12, cy + 0.14, z + sgn * 0.1, MAT.rustIron); if (rnd() < 0.5) { L.geom(S, x - 0.02, 1.4, z - 0.02, x + 0.02, cy - 0.12, z + 0.02, MAT.steel); L.geom(S, x - 0.08, 1.25, z - 0.02 + sgn * 0.02, x + 0.08, 1.45, z + sgn * 0.08, MAT.hazard); } }
        }
      }
      // cables sagging across the ceiling, every 6-9 m
      const len = alongX ? x1 - x0 : z1 - z0;
      for (let a = 3 + rnd() * 3; a < len - 2; a += 6 + rnd() * 3) {
        const y = h - 0.25, sag = 0.5 + rnd() * 0.7;
        if (alongX) this.cables.push({ sector: S, a: V3.create(x0 + a, y, z0 + 0.3), b: V3.create(x0 + a + (rnd() - 0.5) * 1.5, y, z1 - 0.3), sag, mat: rnd() < 0.3 ? MAT.copper : MAT.cable });
        else this.cables.push({ sector: S, a: V3.create(x0 + 0.3, y, z0 + a), b: V3.create(x1 - 0.3, y, z0 + a + (rnd() - 0.5) * 1.5), sag, mat: rnd() < 0.3 ? MAT.copper : MAT.cable });
      }
    }
  },
  submitCables(vis) {
    const R = RenderQueue;
    for (const c of this.cables) {
      if (!vis[c.sector]) continue;
      for (let k = 0; k < 8; k++) {
        const u0 = k / 8, u1 = (k + 1) / 8;
        V3.lerp(_dr.a, c.a, c.b, u0); _dr.a[1] -= Math.sin(u0 * Math.PI) * c.sag;
        V3.lerp(_dr.b, c.a, c.b, u1); _dr.b[1] -= Math.sin(u1 * Math.PI) * c.sag;
        R.seg('cylLow', c.mat, _dr.a, _dr.b, 0.022, false);
      }
    }
  },
  // PRESSURE hand targets: a clear display case over one of the hidden toys (crack it open), two heavy
  // green-marked crates sat on top of two more (shove them off; the first is in the hall where you find the hand), and a closed vent cover over the Station
  // Yard's east crawl duct (burst it to get at the maintenance log inside)
  pressureProps(L) {
    for (const [S, x, z, name] of [[2, 8.6, -25.4, 'caseA']]) {
      L.namedPanels[name] = L.breakable(S, x - 0.28, 0.05, z - 0.28, x + 0.28, 0.8, z + 0.28, 'glass');
      L.geom(S, x - 0.32, 0, z - 0.32, x + 0.32, 0.05, z + 0.32, MAT.steel);
    }
    L.pushable(1, 10.8, -22.6, 0.5, 0.5, 0.55, 'crateA');
    L.pushable(5, 10.6, -108.0, 0.5, 0.5, 0.55, 'crateB');
    L.breakable(6, 12.9, 0, -158.62, 13.9, 1.3, -158.5, 'vent');
  },
  build(L) {
    this.gels.length = 0; this.drips.length = 0; this.posters.length = 0; this.cutouts.length = 0;
    this.utilities(L);
    this.pressureProps(L);
    // the two promotional standees, propped up well into the game (never at the start), each under its own
    // little display light
    for (const [S, x, z, yaw, kind] of CUTOUT_SPOTS) {
      const q = { sector: S, x, z, yaw, lean: 0.08, kind, step: 0, talkT: 0, talkMax: 0, broken: false };
      this.cutouts.push(q);
      Standee.collide(q);
      L.light(S, x - Math.sin(yaw) * 1.6, 3.0, z - Math.cos(yaw) * 1.6, LIGHTING.flashColor, 2.2, 5, 0, 'bulb', 0.25);
    }
    // the subject-file tapes: Samuel's in the Pressure Gallery, the second hand catalogue in the hub
    L.desk(2, 8.0, -46.6, true); L.tape(2, 8.0, 1.0, -46.6, 8);
    L.desk(9, -6.5, -258.8, true); L.tape(9, -6.5, 1.0, -258.8, 9);
    let seed = 1337;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    // keep-outs: doors, levers, receptacles, sources, pegs, tapes, lockers, vents, pickups
    const keep = [];
    for (const d of Level.doors) { const c = d.collider; keep.push([(c.min[0] + c.max[0]) / 2, (c.min[2] + c.max[2]) / 2, Math.max(c.max[0] - c.min[0], c.max[2] - c.min[2]) / 2 + 1.6]); }
    for (const a of [Level.levers, Level.receptacles, Level.sources, Level.tapes, Level.lockers, Level.vents]) for (const o of a) { const p = o.pos || [o.x, 0, o.z]; keep.push([p[0], p[2], 1.6]); }
    for (const p of Level.pegs) keep.push([p.x, p.z, 1.2]);
    for (const p of PICKUP_SPOTS) keep.push([p.pos[0], p.pos[2], 1.4]);
    const clear = (x, z) => keep.every(k => Math.hypot(x - k[0], z - k[1]) > k[2]);
    const SECTORS = [1, 2, 3, 5, 6, 7, 8, 9, 10, 17];
    for (const S of SECTORS) {
      const sec = Level.sectors[S]; if (!sec) continue;
      const B = sec.core || sec, x0 = B.min[0], x1 = B.max[0], z0 = B.min[2], z1 = B.max[2], h = Math.min(sec.h, Level.ceilingAt((x0 + x1) / 2, (z0 + z1) / 2));
      if (!(h > 3)) continue;
      // ceiling pipe runs along both long walls with hanging brackets, and cross-runs
      for (const [x, r, m] of [[x0 + 0.7, 0.16, MAT.rustIron], [x0 + 1.15, 0.09, MAT.copper], [x1 - 0.8, 0.2, MAT.steel]]) {
        L.pipeZ(S, z0 + 0.3, z1 - 0.3, h - 0.55, x, r, m);
        for (let z = z0 + 1.5; z < z1 - 1; z += 3.2) L.geom(S, x - 0.03, h - 0.55, z - 0.03, x + 0.03, h, z + 0.03, MAT.steel);
      }
      for (let z = z0 + 6; z < z1 - 3; z += 11 + rnd() * 4) L.pipeX(S, x0 + 0.3, x1 - 0.3, h - 0.95 - rnd() * 0.3, z, 0.12, rnd() < 0.5 ? MAT.rustIron : MAT.steel);
      // along each side wall: vertical conduits, junction boxes, grime streaks, debris and corner clutter
      for (const side of [-1, 1]) {
        const wx = side < 0 ? x0 + 0.12 : x1 - 0.12;
        for (let z = z0 + 1.2; z < z1 - 1.2; z += 1.6 + rnd() * 2.4) {
          if (!clear(wx, z)) continue;
          const r = rnd();
          if (r < 0.28) {   // vertical conduit with a junction box
            L.pipeY(S, wx + side * -0.06, z, 0, h - 0.4, 0.05, MAT.steel);
            const by = 1.2 + rnd() * 1.2;
            L.geom(S, wx - 0.16, by, z - 0.2, wx + 0.16, by + 0.4, z + 0.2, rnd() < 0.5 ? MAT.steel : MAT.paint);
          } else if (r < 0.5) {   // rust / grime streak down the wall
            const top = h * (0.5 + rnd() * 0.45);
            L.geom(S, wx - 0.02 * side - 0.01, top - 1.5 - rnd() * 2, z - 0.15 - rnd() * 0.3, wx - 0.02 * side + 0.01, top, z + 0.15, rnd() < 0.5 ? MAT.burnt : MAT.rustIron);
          } else if (r < 0.66) {   // a stack of small crates against the wall
            const s = 0.45 + rnd() * 0.3, cx = wx - side * (s / 2 + 0.05);
            L.geom(S, cx - s / 2, 0, z - s / 2, cx + s / 2, s, z + s / 2, MAT.wood);
            if (rnd() < 0.5) L.geom(S, cx - s * 0.35, s, z - s * 0.35, cx + s * 0.35, s * 1.7, z + s * 0.35, MAT.wood);
          } else if (r < 0.78) {   // a barrel or two
            const cx = wx - side * 0.42;
            L.builders[S].cylinder(cx, z, 0, 0.9, 0.3, 12, rnd() < 0.5 ? MAT.rustIron : MAT.hazard);
            L.builders[S].cylinder(cx, z, 0.88, 0.92, 0.32, 12, MAT.steel);
          } else if (r < 0.9) {   // spilled toy parts: little colourful blocks and a doll arm
            for (let k = 0; k < 4; k++) {
              const px = wx - side * (0.3 + rnd() * 0.8), pz = z + (rnd() - 0.5) * 1.2, ps = 0.06 + rnd() * 0.1;
              L.geom(S, px - ps, 0, pz - ps, px + ps, ps * 1.4, pz + ps, [MAT.handTeal, MAT.handRose, MAT.paint, MAT.porcelain][k % 4]);
            }
          } else {   // a hanging cable loop from the ceiling
            const cx = wx - side * 0.6;
            L.pipeY(S, cx, z, h - 2.2 - rnd() * 1.2, h, 0.025, MAT.cable);
          }
          // a faded poster now and then
          // (half of them are missing-children posters, each one a different Hollow Pines child)
          if (rnd() < 0.14) this.posters.push({ sector: S, x: wx - side * 0.05, y: 1.7 + rnd() * 0.4, z, yaw: side < 0 ? -Math.PI / 2 : Math.PI / 2, kind: rnd() < 0.5 ? 3 + ((rnd() * MISSING_KIDS.length) | 0) : (rnd() * 3) | 0 });
        }
      }
      // corner clutter
      for (const [cx, cz] of [[x0 + 0.9, z0 + 0.9], [x1 - 0.9, z0 + 0.9], [x0 + 0.9, z1 - 0.9], [x1 - 0.9, z1 - 0.9]]) {
        if (!clear(cx, cz)) continue;
        L.builders[S].cylinder(cx, cz, 0, 0.95, 0.32, 12, MAT.rustIron);
        L.geom(S, cx - 0.5, 0, cz - 0.15, cx - 0.05, 0.45, cz + 0.3, MAT.wood);
      }
      // Posie Gel everywhere, but how much depends on the floor: a trace in the clean upper floors, more the
      // deeper you go, the drains thick with it, the Heart drowning in it. Pools on
      // the floor by the walls, and runs of it oozing down the walls from the pipes.
      const dens = GEL_DENSITY[S] || 0;
      for (let k = 0; k < dens; k++) {
        const side = rnd() < 0.5 ? -1 : 1, gx = side < 0 ? x0 + 0.9 + rnd() : x1 - 0.9 - rnd(), gz = z0 + 2 + rnd() * (z1 - z0 - 4);
        if (clear(gx, gz)) this.gels.push({ sector: S, x: gx, z: gz, r: 0.5 + rnd() * 0.8 + dens * 0.03, ph: rnd() * 6 });
        if (rnd() < 0.6) { const wz = z0 + 1.5 + rnd() * (z1 - z0 - 3); if (clear(side < 0 ? x0 : x1, wz)) this.drips.push({ sector: S, x: side < 0 ? x0 + 0.13 : x1 - 0.13, z: wz, top: Math.min(h - 0.6, 2.2 + rnd() * 2.5), w: 0.12 + rnd() * 0.2, ph: rnd() * 6, side }); }
      }
    }
  },
  // a sloppy, chunky pile of Posie Gel: a wet glossy base pool, heaped lumps, and bubbles swelling and popping,
  // rose with orange streaks
  gelPile(R, x, z, r, ph, t) {
    let it = R.trs('sphere', MAT.gel, x, 0, z, ph, 0, 0, r * 1.45, 0.035, r * 1.1, false);
    if (it) { it.tint[0] = 1.2; it.tint[1] = 0.6; it.tint[2] = 0.3; }        // the thin orange-amber rim
    it = R.trs('sphere', MAT.gel, x, 0.005, z, ph, 0, 0, r * 1.3, 0.06, r, false);
    if (it) { it.tint[0] = 0.62; it.tint[1] = 0.16; it.tint[2] = 0.28; }      // the dark wine body
    for (let k = 0; k < 7; k++) {
      const a = ph * 3 + k * 2.4, d = r * (0.2 + (k % 3) * 0.25), lx = x + Math.cos(a) * d, lz = z + Math.sin(a) * d * 0.8;
      const s = r * (0.28 - (k % 3) * 0.05), h = s * (0.5 + 0.08 * Math.sin(t * 1.3 + k + ph));
      it = R.trs('sphere', MAT.gel, lx, h * 0.3, lz, a, 0, 0, s, h, s * 0.9, false);
      if (it) { const o = k % 3 === 1; it.tint[0] = o ? 0.85 : 0.6; it.tint[1] = o ? 0.25 : 0.15; it.tint[2] = o ? 0.32 : 0.27; }
    }
    for (let k = 0; k < 3; k++) {
      const bp = (t * 0.5 + k * 0.33 + ph) % 1, br = Math.sin(bp * Math.PI) * r * 0.14;
      const a = ph + k * 2.1, bx = x + Math.cos(a) * r * 0.5, bz = z + Math.sin(a) * r * 0.4;
      it = R.trs('sphereLow', MAT.gel, bx, 0.06 + br * 0.4, bz, 0, 0, 0, br, br, br, false);
      if (it) { it.tint[0] = 0.75; it.tint[1] = 0.22; it.tint[2] = 0.32; }
    }
  },
  // gel oozing down a wall from a pipe: a thick glossy run that sags and swells, pooling at the bottom
  gelDrip(R, d, t) {
    const sag = 0.5 + 0.5 * Math.sin(t * 0.7 + d.ph);
    let it = R.trs('sphere', MAT.gel, d.x, d.top * 0.5, d.z, 0, 0, 0, 0.04, d.top * 0.5, d.w, false);
    if (it) { it.tint[0] = 0.6; it.tint[1] = 0.15; it.tint[2] = 0.27; }
    for (let k = 0; k < 3; k++) {
      const y = d.top * (0.25 + k * 0.28) - sag * 0.1, w = d.w * (0.5 + 0.3 * ((k + 1) % 2));
      it = R.trs('sphereLow', MAT.gel, d.x - d.side * 0.02, y, d.z + (k - 1) * d.w * 0.3, 0, 0, 0, 0.05, 0.09 + sag * 0.05, w * 0.6, false);
      if (it) { it.tint[0] = 0.75; it.tint[1] = 0.2; it.tint[2] = 0.3; }
    }
    it = R.trs('sphere', MAT.gel, d.x - d.side * 0.15, 0, d.z, 0, 0, 0, 0.28, 0.04, d.w * 1.6, false);
    if (it) { it.tint[0] = 0.62; it.tint[1] = 0.16; it.tint[2] = 0.28; }
  },
  // [E] on the PRESS HERE button: the next line - silly, then goofy, then wrong, then RUN... and then it breaks
  // Posie Gel: standing in it drags at your feet and it stings - you do not want to walk through it
  updateGel(dt) {
    const b = Player.body, sec = Streaming.current;
    if (!b.grounded || Admin.noclip) return;
    for (const g of this.gels) {
      if (g.frozenT > 0) g.frozenT -= dt;
      if (g.sector !== sec || g.burnt || g.frozenT > 0) continue;
      if (Math.hypot(b.pos[0] - g.x, b.pos[2] - g.z) > g.r * 0.85) continue;
      Player.gelT = 0.45;
      this.gelHurt = (this.gelHurt || 0) - dt;
      if (this.gelHurt <= 0) { this.gelHurt = 0.6; DeepWorks.hurt(4, 'SWALLOWED BY THE GEL', null, true); sfx('gelSquelch', b.pos); }
      return;
    }
  },
  updatePress(use, dt) {
    this.updateGel(dt);
    this.pressTarget = null;
    for (const q of this.cutouts) {
      q.talkT = Math.max(0, (q.talkT || 0) - dt);
      if (q.sector !== Streaming.current) continue;
      Standee.buttonPos(q, _dr.c);
      const d = V3.dist(_dr.c, Player.eyePos);
      if (d > 2.4) continue;
      V3.sub(_dr.a, _dr.c, Player.eyePos); V3.normalize(_dr.a, _dr.a);
      if (V3.dot(_dr.a, Renderer.camFwd) < 0.75) continue;
      this.pressTarget = q;
    }
    const q = this.pressTarget;
    if (!q || !use || q.talkT > 0) return;
    const K = CUTOUT_KINDS[q.kind], LINES = K.lines, BROKEN = K.broken;
    Standee.buttonPos(q, _dr.c);
    sfx('click', _dr.c);
    // the recording is a bark: it never talks over anybody (or cuts a scene line) - while someone else is
    // speaking the button just clicks, and the tape stays where it was
    const L = q.broken ? BROKEN[q.step % BROKEN.length] : LINES[q.step || 0];
    if (!Dialogue.say(L[0], L[1], DLG_BARK)) { q.talkT = q.talkMax = 0.4; return; }
    sfx('relay', _dr.c);
    if (q.broken) {
      q.step++;
      sfx('usherGlitch', _dr.c); Particles.burst(_dr.c, 12, 'spark'); q.talkT = q.talkMax = 2.5;
      return;
    }
    const step = q.step || 0;
    q.step = step + 1; q.talkT = q.talkMax = 2.2 + LINES[step][1].length * 0.04;
    if (q.step >= LINES.length) { q.broken = true; q.step = 0; sfx('overload', _dr.c); Particles.burst(_dr.c, 30, 'spark'); Lights.pulse(_dr.c, 1, 0.2, 0.1, 4, 3, 0.4, 0); }
  },
  posterCanvas(kind) {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 176;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgb(214,200,168)'; c.fillRect(0, 0, 128, 176);
    const ink = 'rgb(27,27,31)', rose = 'rgb(184,70,106)', teal = 'rgb(42,143,136)';
    c.textAlign = 'center';
    if (kind === 0) { c.fillStyle = rose; c.fillRect(0, 0, 128, 40); c.fillStyle = 'rgb(239,227,196)'; c.font = 'bold 18px sans-serif'; c.fillText('SAFETY', 64, 27); c.fillStyle = ink; c.font = 'bold 13px sans-serif'; c.fillText('HANDS STAY', 64, 80); c.fillText('ON THE PACK', 64, 98); c.beginPath(); c.arc(64, 135, 22, 0, 7); c.strokeStyle = teal; c.lineWidth = 5; c.stroke(); }
    else if (kind === 1) { c.fillStyle = teal; c.fillRect(0, 0, 128, 176); c.fillStyle = 'rgb(239,227,196)'; c.font = 'bold 16px sans-serif'; c.fillText('SMILE!', 64, 40); c.font = '11px sans-serif'; c.fillText("YOU'RE ON THE LINE", 64, 60); c.beginPath(); c.arc(64, 112, 34, 0, 7); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(52, 104, 5, 0, 7); c.arc(76, 104, 5, 0, 7); c.fill(); c.beginPath(); c.arc(64, 116, 18, 0.2, Math.PI - 0.2); c.lineWidth = 4; c.strokeStyle = ink; c.stroke(); }
    else if (kind >= 3) {
      const [who, name, age, seen] = MISSING_KIDS[(kind - 3) % MISSING_KIDS.length];
      c.fillStyle = 'rgb(150,30,36)'; c.fillRect(0, 0, 128, 22); c.fillStyle = 'rgb(239,227,196)'; c.font = 'bold 15px sans-serif'; c.fillText('MISSING', 64, 17);
      c.fillStyle = ink; c.font = 'bold 10px sans-serif'; c.fillText('HAVE YOU SEEN THIS CHILD?', 64, 34);
      c.fillStyle = 'rgb(40,36,32)'; c.fillRect(27, 40, 74, 90);
      drawPortrait(c, 30, 43, 68, 84, who, 0, false);
      c.fillStyle = ink; c.font = 'bold 10px sans-serif'; c.fillText(name, 64, 142);
      c.font = '9px sans-serif'; c.fillText('AGE ' + age + ' - LAST SEEN: ' + seen, 64, 154); c.fillText('HOLLOW PINES HOME', 64, 166);
    }
    else if (kind === 2) { c.fillStyle = 'rgb(239,227,196)'; c.fillRect(0, 0, 128, 176); c.fillStyle = rose; c.font = 'bold 30px serif'; c.fillText('M', 64, 60); c.fillStyle = ink; c.font = 'bold 12px sans-serif'; c.fillText('MERRIWEATHER', 64, 92); c.fillText('TOY WORKS', 64, 108); c.font = '9px sans-serif'; c.fillText('EVERY TOY COMES HOME', 64, 140); }
    // age it: stains, tears and fading
    for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(60,40,20,' + (Math.random() * 0.08) + ')'; c.fillRect(Math.random() * 128, Math.random() * 176, 3, 3); }
    c.fillStyle = 'rgba(80,60,30,0.25)'; c.fillRect(0, 150 + Math.random() * 20, 128, 30);
    c.clearRect(100 + Math.random() * 20, 0, 30, 20);
    return cv;
  },
  submit(vis) {
    this.submitCables(vis);
    const R = RenderQueue, t = Game.time;
    if (!this.assets && typeof Gear !== 'undefined' && Gear.canvasQuad && Renderer.gl) { this.assets = [...Array(CHERUB_POSTER).keys()].map(k => { const a = Gear.canvasQuad(this.posterCanvas(k), 'poster' + k, 0, false); a.materials[0].rough = 0.9; return a; }); }
    if (this.assets) for (const p of this.posters) {
      if (!vis[p.sector]) continue;
      M4.compose(_dr.m, p.x, p.y, p.z, p.yaw, 0, 0, 0.62, 0.85, 1);
      const q = AssetQueue.push(this.assets[p.kind], _dr.m, false); if (q) { q.tint[0] = 0.75; q.tint[1] = 0.72; q.tint[2] = 0.66; }
    }
    for (const g of this.gels) {
      if (!vis[g.sector]) continue;
      // burnt away by the FIRE CONDUIT: just a black scorch; frozen by the ICE one: a pale crust over it
      if (g.burnt) { const q = R.trs('sphere', MAT.burnt, g.x, 0, g.z, g.ph, 0, 0, g.r * 1.2, 0.012, g.r, false); if (q) { q.tint[0] = 0.25; q.tint[1] = 0.22; q.tint[2] = 0.2; } continue; }
      Dressing.gelPile(R, g.x, g.z, g.r, g.ph, t);
      if (g.frozenT > 0) { const q = R.trs('sphere', MAT.porcelain, g.x, 0.02, g.z, g.ph, 0, 0, g.r * 1.42, 0.09, g.r * 1.12, false); if (q) { q.tint[0] = 0.75; q.tint[1] = 0.9; q.tint[2] = 1.1; q.emis[0] = 0.02; q.emis[1] = 0.05; q.emis[2] = 0.08; } }
    }
    for (const d of this.drips) if (vis[d.sector]) Dressing.gelDrip(R, d, t);
    // the cardboard standees (their art is printed once, the first time they are drawn)
    if (!this.cutAssets && typeof Gear !== 'undefined' && Gear.canvasQuad && Renderer.gl) this.cutAssets = { samuel: Standee.build('samuel'), clara: Standee.build('clara') };
    if (this.cutAssets) for (const q of this.cutouts) if (vis[q.sector]) Standee.draw(R, q, this.cutAssets[q.kind], t);
  }
};
const _dr = { m: M4.create(), a: V3.create(), b: V3.create(), c: V3.create() };
