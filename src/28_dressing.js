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
// what Sam's PRESS HERE standee says, one line per press: a cheery toy recording, jokes and a safety tip. After
// the last one the old tape is worn out: it only stutters, slows down and loops bits of itself
const CUTOUT_LINES = [
  ['CUTOUT', 'Hiya, hiya, HIYA! I\'m Samuel, the Parade Pup! Press me again - it TICKLES! Hee-hee-hee!'],
  ['CUTOUT', 'Wanna hear a joke? What\'s a hound dog\'s favourite time of day? PLAYTIME! What\'s yours? Woof-hee-hee!'],
  ['CUTOUT', 'Knock knock! Who\'s there? Tick. Tick who? Tick-tock, it\'s PLAYTIME o\'clock! HONK HONK!'],
  ['CUTOUT', 'Parade Pup safety tip! Always hold a grown-up\'s hand, stay with your group, and never wander off on your own!'],
  ['CUTOUT', 'Every day\'s a parade at Merriweather Works! Wave your hands in the air - higher! HIGHER! Woo-hoo!'],
  ['CUTOUT', 'Thanks for being my pal today! Be safe, have fun, and come back soon! Hoo-RAY!']
];
const CUTOUT_BROKEN = [
  ['CUTOUT', '(crackling) Hiya, hi-hi-hi-hiya... I\'m S-S-S-Sam-Sam-Samuel... hi-hi-hiya...'],
  ['CUTOUT', '(the tape slows right down) Be... safe... have... fuuun...'],
  ['CUTOUT', '(static) ...tick-tock, it\'s play- play- play- PLAYTIME o\'clock...'],
  ['CUTOUT', '(a long, happy honk that winds down like a toy with tired batteries)']
];
// ---------------------------------------------------------------------------------------------------
// CARDBOARD STANDEES: life-size promotional cutouts, die-cut round the printed art. Each one is a printed front,
// a corrugated edge you can see when you look at it side-on (pale card with a dark flute line through it), a
// plain brown back with stencilled shipping marks, a folding card easel strut, and beside it a printed card
// podium with a little speaker box and a big round red PRESS HERE button. They are bright, glossy, friendly
// toy-company adverts, still in good shape: a little grain, a few light scuffs on the edge, one creased corner.
//   samuel  SAMUEL THE PARADE PUP: the plush party-puppy toy Samuel was sold as in the happy years (Sorting Hub)
//   clara   CHERUBIN CLARA, YOUR LITTLE GUARDIAN ANGEL: the angel doll's toy advert (Fabrication Line)
// ---------------------------------------------------------------------------------------------------
// her recording: sweet and sing-song, a lullaby and a little advice
Object.assign(SPEAKERS, { CUTOUT_CLARA: { name: 'CHERUBIN CLARA  (RECORDING)', color: '#f4a3a8', pitch: 820, wobble: 0.3 } });
Object.assign(VOICE_PROFILES, { CUTOUT_CLARA: { pitch: 1.8, rate: 1.04, volume: 0.75, want: 'f', age: 'young' } });
const CLARA_CUTOUT_LINES = [
  ['CUTOUT_CLARA', 'Hello, hello, little lamb! I\'m Cherubin Clara, your very own Guardian Angel! Press me again and I\'ll sing you a song!'],
  ['CUTOUT_CLARA', '(sing-song) Twinkle, twinkle, little light, Clara keeps you safe tonight! Close your eyes and count to three, and dream of all your friends... and me!'],
  ['CUTOUT_CLARA', 'Do you know why angels have wings? So they can fly down and help whenever somebody needs a friend! Hee-hee!'],
  ['CUTOUT_CLARA', 'Guardian Angel tip! Look both ways, tie your laces, share your toys, and always say please and thank you!'],
  ['CUTOUT_CLARA', 'Wind my little key and I\'ll dance for you! One, two, three... twirl! One, two, three... twirl!'],
  ['CUTOUT_CLARA', 'Sweet dreams, little lamb! Remember: a kind heart is the brightest light of all. Bye-bye!']
];
const CLARA_CUTOUT_BROKEN = [
  ['CUTOUT_CLARA', '(a music box, stuck on one note) ...ding... ding... ding...'],
  ['CUTOUT_CLARA', '(the tape slows down) Twin-kle... twin-kle... little... liiight...'],
  ['CUTOUT_CLARA', '(crackling) Guardian An- An- Angel... bye-bye... bye-bye...'],
  ['CUTOUT_CLARA', '(a tinny little tune that winds down and stops)']
];
// W x H of the board in metres (the print is 512 px wide); theme / dark tint the podium and its speaker box
const CUTOUT_KINDS = {
  samuel: { W: 1.5, H: 2.0, lines: CUTOUT_LINES, broken: CUTOUT_BROKEN, no: '1104', theme: [1.4, 1.02, 0.42], dark: [1.0, 0.36, 0.4] },
  clara: { W: 1.15, H: 1.7, lines: CLARA_CUTOUT_LINES, broken: CLARA_CUTOUT_BROKEN, no: '1105', theme: [0.66, 0.84, 1.3], dark: [1.15, 0.62, 0.8] }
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

  // ---- small shapes for the toy-advert art ----
  // a bubbly cloud edge: n bumps round an ellipse
  scallop(cx, cy, rx, ry, n, bump) {
    const p = new Path2D();
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!i) { p.moveTo(x, y); continue; }
      const am = (i - 0.5) / n * Math.PI * 2;
      p.quadraticCurveTo(cx + Math.cos(am) * rx * (1 + bump), cy + Math.sin(am) * ry * (1 + bump), x, y);
    }
    p.closePath(); return p;
  },
  // a heart, centred on (cx, cy), w wide
  heart(cx, cy, w) {
    const p = new Path2D(), s = w / 2;
    p.moveTo(cx, cy + s * 0.95);
    p.bezierCurveTo(cx - s * 1.25, cy + s * 0.1, cx - s * 0.95, cy - s * 0.95, cx, cy - s * 0.42);
    p.bezierCurveTo(cx + s * 0.95, cy - s * 0.95, cx + s * 1.25, cy + s * 0.1, cx, cy + s * 0.95);
    p.closePath(); return p;
  },
  // a four-point sparkle
  sparkle(c, x, y, r, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r);
    c.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y); c.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
    c.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y); c.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r); c.fill();
  },
  // a five-point star path
  star(cx, cy, r, rot) {
    const pts = []; for (let i = 0; i < 10; i++) { const a = (rot || 0) - Math.PI / 2 + i / 10 * Math.PI * 2, k = i % 2 ? 0.45 : 1; pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]); }
    return this.poly(pts);
  },
  // a rounded rectangle path
  rrect(x, y, w, h, r) { const p = new Path2D(); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); return p; },
  // confetti and sparkles scattered over an area
  confetti(c, x0, y0, x1, y1, n, cols) {
    for (let i = 0; i < n; i++) {
      const x = x0 + this.rnd() * (x1 - x0), y = y0 + this.rnd() * (y1 - y0), col = cols[i % cols.length];
      c.save(); c.translate(x, y); c.rotate(this.rnd() * 3);
      c.fillStyle = col; if (i % 3) { c.beginPath(); c.roundRect ? c.roundRect(-5, -2.5, 10, 5, 2) : c.rect(-5, -2.5, 10, 5); c.fill(); } else { c.beginPath(); c.arc(0, 0, 3.5, 0, 7); c.fill(); }
      c.restore();
    }
  },
  // big glossy cartoon eyes: a white eye, a coloured iris (bright at the bottom), a pupil, two sparkle highlights
  // and a dark lid line; lashes on the outer corner (side -1 = the viewer's left eye)
  eye(c, x, y, rx, ry, iris, irisD, side, lashes) {
    c.fillStyle = 'rgb(255,255,255)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill();
    c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.clip();
    const ir = rx * 0.8, iy = y + ry * 0.12, g = c.createRadialGradient(x, iy + ir * 0.5, ir * 0.1, x, iy, ir);
    g.addColorStop(0, iris); g.addColorStop(1, irisD);
    c.fillStyle = g; c.beginPath(); c.arc(x, iy, ir, 0, 7); c.fill();
    c.strokeStyle = 'rgba(10,10,30,0.55)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgb(16,16,32)'; c.beginPath(); c.arc(x, iy, ir * 0.48, 0, 7); c.fill();
    c.fillStyle = 'rgb(255,255,255)'; c.beginPath(); c.ellipse(x - ir * 0.38, iy - ir * 0.42, ir * 0.36, ir * 0.3, -0.4, 0, 7); c.fill();
    c.beginPath(); c.arc(x + ir * 0.42, iy + ir * 0.38, ir * 0.16, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(x + ir * 0.1, iy + ir * 0.62, ir * 0.3, 0, Math.PI); c.fill();
    c.restore();
    c.strokeStyle = 'rgb(22,18,18)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.stroke();
    c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    if (lashes) { c.lineWidth = 3.2; for (let k = 0; k < 3; k++) { const a = side < 0 ? Math.PI * (1.08 + k * 0.08) : Math.PI * (1.92 - k * 0.08), ex = x + Math.cos(a) * rx, ey = y + Math.sin(a) * ry; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + Math.cos(a) * 11 + side * 3, ey + Math.sin(a) * 11 - 3); c.stroke(); } }
  },

  // ---- SAMUEL THE PARADE PUP: the toy-era advert for the plush party-puppy, bouncing in a burst of confetti ----
  samuelPrint() {
    const W = 512, H = 683, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); this.seed = 1104;
    const ink = 'rgb(22,18,18)', tan = 'rgb(236,188,126)', tanD = 'rgb(198,138,82)', cream = 'rgb(255,238,206)', pink = 'rgb(255,150,172)', white = 'rgb(255,255,255)';
    const red = 'rgb(240,74,92)', yellow = 'rgb(255,212,74)', blue = 'rgb(92,168,246)', lilac = 'rgb(206,170,246)', fur = 'rgba(176,112,60,0.35)', furL = 'rgba(255,240,214,0.55)';
    const L = [];
    // the sunny backdrop: a bubbly cloud of sunbeams, confetti and sparkles
    L.push({ p: this.scallop(256, 322, 234, 232, 22, 0.07), f: 'rgb(255,234,150)', inkW: 4, d: c2 => {
      for (let i = 0; i < 24; i++) { const a0 = i / 24 * Math.PI * 2, a1 = a0 + Math.PI / 24; c2.fillStyle = i % 2 ? 'rgb(255,222,120)' : 'rgb(255,244,196)'; c2.beginPath(); c2.moveTo(256, 322); c2.arc(256, 322, 260, a0, a1); c2.closePath(); c2.fill(); }
      const g = c2.createRadialGradient(256, 300, 30, 256, 322, 240); g.addColorStop(0, 'rgba(255,255,240,0.75)'); g.addColorStop(1, 'rgba(255,255,240,0)'); c2.fillStyle = g; c2.fillRect(0, 0, W, H);
      this.confetti(c2, 30, 100, 480, 560, 70, [red, blue, lilac, 'rgb(110,214,150)', pink]);
      for (const [x, y, r] of [[70, 300, 14], [440, 280, 12], [110, 470, 10], [420, 470, 14], [180, 120, 9], [360, 130, 10]]) this.sparkle(c2, x, y, r, white);
    } });
    // three balloons, top right
    for (const [x, y, col] of [[408, 92, red], [464, 154, blue], [398, 170, yellow]]) {
      L.push({ p: this.ell(x, y, 30, 36), f: col, inkW: 3.5, d: c2 => { c2.fillStyle = 'rgba(255,255,255,0.6)'; c2.beginPath(); c2.ellipse(x - 11, y - 14, 7, 11, -0.5, 0, 7); c2.fill(); } });
      L.push({ p: this.poly([[x - 6, y + 40], [x + 6, y + 40], [x, y + 33]]), f: col, inkW: 2 });
    }
    // the NEW! starburst, top left
    L.push(Object.assign(this.burst(94, 104, 72, 14, 'rgb(255,92,120)'), { inkW: 4, d: c2 => {
      c2.strokeStyle = white; c2.lineWidth = 3; c2.setLineDash([6, 5]); c2.beginPath(); c2.arc(94, 104, 50, 0, 7); c2.stroke(); c2.setLineDash([]);
      this.label(c2, 'NEW!', 94, 84, 34, yellow, { inkW: 5 }); this.label(c2, 'PARADE', 94, 112, 18, white, { inkW: 3.5 }); this.label(c2, 'PUP!', 94, 134, 20, white, { inkW: 3.5 });
    } }));
    // tiny pastel fairy wings behind his shoulders, dotted with white
    for (const mir of [false, true]) {
      L.push({ p: this.ell(142, 338, 62, 40, -0.55), f: lilac, mir, inkW: 3.5, d: c2 => { c2.fillStyle = 'rgb(255,196,226)'; c2.beginPath(); c2.ellipse(150, 342, 40, 22, -0.55, 0, 7); c2.fill(); c2.fillStyle = white; for (const [x, y, r] of [[118, 322, 6], [140, 344, 4], [162, 326, 5]]) { c2.beginPath(); c2.arc(x, y, r, 0, 7); c2.fill(); } } });
      L.push({ p: this.ell(150, 416, 44, 30, 0.45), f: lilac, mir, inkW: 3.5, d: c2 => { c2.fillStyle = 'rgb(255,196,226)'; c2.beginPath(); c2.ellipse(156, 414, 26, 16, 0.45, 0, 7); c2.fill(); c2.fillStyle = white; c2.beginPath(); c2.arc(140, 420, 5, 0, 7); c2.fill(); } });
    }
    // four stubby soft legs: the back pair splayed out as curly felt legs with stitched seams, the front pair
    // as round little paws with pink toe beans
    for (const mir of [false, true]) {
      L.push({ p: this.line([[188, 520], [140, 548], [118, 528]]), f: tanD, line: 30, mir, hi: 'rgba(255,230,190,0.6)' });
      L.push({ p: this.ell(112, 524, 22, 18, -0.4), f: cream, mir, inkW: 3.5, d: c2 => { c2.fillStyle = pink; for (const [x, y] of [[104, 518], [114, 514], [123, 520]]) { c2.beginPath(); c2.arc(x, y, 3.6, 0, 7); c2.fill(); } c2.beginPath(); c2.ellipse(112, 529, 7, 5, 0, 0, 7); c2.fill(); } });
      L.push({ p: this.ell(214, 566, 32, 24), f: tan, mir, inkW: 3.5, d: c2 => {
        c2.fillStyle = cream; c2.beginPath(); c2.ellipse(214, 574, 22, 13, 0, 0, 7); c2.fill();
        c2.fillStyle = pink; for (const x of [202, 214, 226]) { c2.beginPath(); c2.arc(x, 568, 4, 0, 7); c2.fill(); } c2.beginPath(); c2.ellipse(214, 579, 9, 6, 0, 0, 7); c2.fill();
      } });
    }
    // the chubby round body with a cream tummy and a gold star badge
    L.push({ p: this.furBlob(256, 468, 106, 94, 34, 0.045), f: tan, inkW: 4, shade: [170, 380, 340, 560], d: c2 => {
      this.fur(c2, 256, 468, 98, 86, 120, fur, furL);
      c2.fillStyle = cream; c2.beginPath(); c2.ellipse(256, 488, 64, 62, 0, 0, 7); c2.fill();
      c2.save(); c2.translate(256, 440); c2.fillStyle = yellow; c2.strokeStyle = ink; c2.lineWidth = 2.5; c2.fill(this.star(0, 0, 20, 0)); c2.stroke(this.star(0, 0, 20, 0)); c2.restore();
      c2.fillStyle = 'rgba(255,255,255,0.7)'; c2.beginPath(); c2.arc(250, 434, 4, 0, 7); c2.fill();
    } });
    // the left paw waving, the right one holding the balloon strings
    L.push({ p: this.line([[200, 410], [138, 372]]), f: tan, line: 30, hi: 'rgba(255,236,200,0.6)' });
    L.push({ p: this.ell(128, 364, 24, 22), f: cream, inkW: 3.5, d: c2 => { c2.fillStyle = pink; for (const [x, y] of [[116, 356], [128, 351], [140, 356]]) { c2.beginPath(); c2.arc(x, y, 4, 0, 7); c2.fill(); } c2.beginPath(); c2.ellipse(128, 369, 9, 7, 0, 0, 7); c2.fill(); } });
    L.push({ p: this.line([[312, 410], [376, 396]]), f: tan, line: 30, hi: 'rgba(255,236,200,0.6)' });
    L.push({ p: this.ell(388, 392, 24, 22), f: cream, inkW: 3.5, d: c2 => { c2.fillStyle = pink; c2.beginPath(); c2.ellipse(388, 397, 9, 7, 0, 0, 7); c2.fill(); } });
    // the scalloped party collar: sky blue with white polka dots
    L.push({ p: this.scallop(256, 364, 78, 20, 12, 0.26), f: 'rgb(130,196,255)', inkW: 3.5, d: c2 => { c2.fillStyle = white; for (let k = 0; k < 7; k++) { c2.beginPath(); c2.arc(196 + k * 20, 372 + (k % 2) * 4, 3.5, 0, 7); c2.fill(); } } });
    // the big round fluffy head
    L.push({ p: this.furBlob(256, 252, 110, 100, 34, 0.04), f: tan, inkW: 4, shade: [170, 160, 340, 350], d: c2 => {
      this.fur(c2, 256, 236, 100, 70, 90, fur, furL);
      c2.fillStyle = cream; c2.beginPath(); c2.ellipse(256, 300, 66, 48, 0, 0, 7); c2.fill();
      // eyebrows, big shiny eyes, rosy cheeks, a round button nose and a happy open smile with a pink tongue
      c2.strokeStyle = 'rgb(120,72,40)'; c2.lineWidth = 4; c2.lineCap = 'round'; for (const x of [212, 300]) { c2.beginPath(); c2.arc(x, 214, 16, Math.PI * 1.2, Math.PI * 1.8); c2.stroke(); }
      this.eye(c2, 212, 248, 24, 29, 'rgb(176,112,62)', 'rgb(70,40,24)', -1, false);
      this.eye(c2, 300, 248, 24, 29, 'rgb(176,112,62)', 'rgb(70,40,24)', 1, false);
      c2.fillStyle = 'rgba(255,120,140,0.55)'; for (const x of [176, 336]) { c2.beginPath(); c2.ellipse(x, 296, 20, 12, 0, 0, 7); c2.fill(); }
      const mouth = new Path2D(); mouth.moveTo(224, 306); mouth.quadraticCurveTo(256, 316, 288, 306); mouth.quadraticCurveTo(286, 352, 256, 354); mouth.quadraticCurveTo(226, 352, 224, 306); mouth.closePath();
      c2.fillStyle = 'rgb(150,40,58)'; c2.fill(mouth);
      c2.save(); c2.clip(mouth); c2.fillStyle = 'rgb(255,128,150)'; c2.beginPath(); c2.ellipse(256, 346, 22, 15, 0, 0, 7); c2.fill(); c2.strokeStyle = 'rgba(200,70,100,0.8)'; c2.lineWidth = 2; c2.beginPath(); c2.moveTo(256, 336); c2.lineTo(256, 350); c2.stroke(); c2.restore();
      c2.strokeStyle = ink; c2.lineWidth = 3; c2.stroke(mouth);
      c2.beginPath(); c2.moveTo(256, 292); c2.lineTo(256, 309); c2.stroke();
      for (const s of [-1, 1]) { c2.beginPath(); c2.arc(256 + s * 36, 304, 6, s < 0 ? -0.3 : Math.PI * 0.8, s < 0 ? Math.PI * 0.2 : Math.PI * 1.3); c2.stroke(); }
      c2.fillStyle = 'rgb(40,28,30)'; c2.beginPath(); c2.moveTo(238, 280); c2.quadraticCurveTo(256, 268, 274, 280); c2.quadraticCurveTo(272, 296, 256, 297); c2.quadraticCurveTo(240, 296, 238, 280); c2.fill();
      c2.fillStyle = 'rgba(255,255,255,0.85)'; c2.beginPath(); c2.ellipse(250, 279, 6, 3.4, -0.2, 0, 7); c2.fill();
    } });
    // a red bow tie under his chin
    for (const mir of [false, true]) L.push({ p: this.poly([[256, 368], [222, 352], [218, 386]]), f: 'rgb(240,74,92)', mir, inkW: 3.5, d: c2 => { c2.fillStyle = 'rgba(255,255,255,0.8)'; c2.beginPath(); c2.arc(232, 368, 3.5, 0, 7); c2.fill(); } });
    L.push({ p: this.ell(256, 368, 10, 9), f: 'rgb(212,52,72)', inkW: 3 });
    // the long floppy ears with pink insides, and a fluffy forehead tuft
    const ear = new Path2D(); ear.moveTo(178, 190); ear.bezierCurveTo(130, 196, 112, 270, 120, 334); ear.bezierCurveTo(126, 372, 170, 372, 176, 334); ear.bezierCurveTo(182, 296, 186, 250, 204, 214); ear.closePath();
    for (const mir of [false, true]) L.push({ p: ear, f: tanD, mir, inkW: 4, shade: [110, 200, 210, 380], d: c2 => { c2.fillStyle = 'rgb(255,178,178)'; c2.beginPath(); c2.ellipse(150, 300, 14, 46, 0.1, 0, 7); c2.fill(); } });
    L.push({ p: this.furBlob(256, 160, 30, 18, 10, 0.3), f: tan, inkW: 3 });
    // the striped party hat with a fluffy yellow pom-pom
    L.push({ p: this.poly([[214, 172], [304, 158], [300, 50]]), f: red, inkW: 4, shade: [214, 100, 310, 100], d: c2 => {
      for (let k = 0; k < 4; k++) { const t0 = 0.12 + k * 0.22, t1 = t0 + 0.1, P = (t) => [[214 + (300 - 214) * t, 172 + (50 - 172) * t], [304 + (300 - 304) * t, 158 + (50 - 158) * t]];
        const [a0, b0] = P(t0), [a1, b1] = P(t1); c2.fillStyle = k % 2 ? white : yellow; c2.beginPath(); c2.moveTo(a0[0] - 6, a0[1]); c2.lineTo(b0[0] + 6, b0[1]); c2.lineTo(b1[0] + 6, b1[1]); c2.lineTo(a1[0] - 6, a1[1]); c2.closePath(); c2.fill(); }
      c2.fillStyle = white; for (const [x, y] of [[250, 140], [282, 100]]) { c2.beginPath(); c2.arc(x, y, 3, 0, 7); c2.fill(); }
    } });
    L.push({ p: this.furBlob(301, 46, 22, 22, 14, 0.22), f: yellow, inkW: 3, d: c2 => { c2.fillStyle = 'rgba(255,255,230,0.7)'; c2.beginPath(); c2.arc(294, 38, 7, 0, 7); c2.fill(); } });
    // the AGES 3+ badge
    L.push({ p: this.circ(452, 520, 32), f: white, inkW: 4, d: c2 => { c2.strokeStyle = blue; c2.lineWidth = 4; c2.beginPath(); c2.arc(452, 520, 25, 0, 7); c2.stroke(); this.label(c2, 'AGES', 452, 507, 10, blue, { inkW: 0 }); this.label(c2, '3+', 452, 527, 24, red, { inkW: 0 }); } });
    // the bottom banner and the company line, with the gold M roundel
    for (const e of this.banner(54, 458, 616, 60, red, 'rgb(196,44,64)')) L.push(e);
    L.push({ p: this.rrect(88, 648, 336, 28, 14), f: white, inkW: 3, d: c2 => { this.label(c2, 'MERRIWEATHER WORKS  •  EVERY DAY\'S A PARADE!', 268, 662, 12.5, 'rgb(196,44,64)', { inkW: 0, weight: 'bold', face: 'Georgia, serif', maxW: 290 }); } });
    L.push({ p: this.circ(92, 662, 20), f: yellow, inkW: 3, d: c2 => { this.label(c2, 'M', 92, 663, 22, red, { inkW: 0, face: 'Georgia, serif' }); } });
    this.print(c, W, L);
    // the balloon strings, down to his paw (only where there is card under them)
    c.save(); c.globalCompositeOperation = 'source-atop'; c.strokeStyle = ink; c.lineWidth = 1.8;
    for (const [x, y] of [[408, 132], [464, 194], [398, 210]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + 388) / 2 + 12, (y + 384) / 2, 388, 384); c.stroke(); }
    // little wave lines by the waving paw
    c.lineWidth = 3; c.lineCap = 'round'; for (const r of [36, 48]) { c.beginPath(); c.arc(128, 364, r, Math.PI * 1.05, Math.PI * 1.4); c.stroke(); }
    c.restore();
    this.label(c, 'SAMUEL', 256, 606, 40, 'rgb(255,230,120)', { shadow: 'rgb(120,20,30)', inkW: 6 });
    this.label(c, 'THE  PARADE  PUP!', 256, 634, 15, white, { inkW: 3.5 });
    this.wear(c, W, H);
    return cv;
  },

  // ---- CHERUBIN CLARA: the toy-era advert for the angel doll, hugging a big red heart in a cloud of stars ----
  claraPrint() {
    const W = 512, H = 757, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); this.seed = 1105;
    const ink = 'rgb(22,18,18)', blue = 'rgb(140,188,248)', blueD = 'rgb(92,146,226)', skin = 'rgb(255,222,198)', gold = 'rgb(255,204,72)', white = 'rgb(255,255,255)', red = 'rgb(236,64,84)', blond = 'rgb(255,214,110)', pink = 'rgb(255,150,180)';
    const L = [];
    // the pastel-pink cloud backdrop with soft rays, stars and sparkles
    L.push({ p: this.scallop(256, 352, 236, 250, 22, 0.07), f: 'rgb(255,214,232)', inkW: 4, d: c2 => {
      for (let i = 0; i < 24; i++) { const a0 = i / 24 * Math.PI * 2, a1 = a0 + Math.PI / 24; c2.fillStyle = i % 2 ? 'rgb(255,202,224)' : 'rgb(255,232,242)'; c2.beginPath(); c2.moveTo(256, 260); c2.arc(256, 260, 320, a0, a1); c2.closePath(); c2.fill(); }
      const g = c2.createRadialGradient(256, 250, 40, 256, 260, 220); g.addColorStop(0, 'rgba(255,248,210,0.9)'); g.addColorStop(1, 'rgba(255,248,210,0)'); c2.fillStyle = g; c2.fillRect(0, 0, W, H);
      for (const [x, y, r] of [[60, 300, 14], [454, 320, 12], [84, 470, 10], [430, 470, 14], [150, 130, 10], [376, 112, 9], [72, 390, 7], [448, 400, 8]]) this.sparkle(c2, x, y, r, white);
      for (const [x, y, r] of [[110, 560, 10], [404, 560, 10], [56, 220, 8]]) { c2.save(); c2.fillStyle = gold; c2.fill(this.star(x, y, r, 0.2)); c2.restore(); }
    } });
    // the HUGS INCLUDED! starburst, top right
    L.push(Object.assign(this.burst(424, 152, 70, 14, 'rgb(255,92,130)'), { inkW: 4, d: c2 => {
      c2.strokeStyle = white; c2.lineWidth = 3; c2.setLineDash([6, 5]); c2.beginPath(); c2.arc(424, 152, 48, 0, 7); c2.stroke(); c2.setLineDash([]);
      this.label(c2, 'HUGS', 424, 140, 26, white, { inkW: 4.5 }); this.label(c2, 'INCLUDED!', 424, 166, 15, gold, { inkW: 3.5 });
    } }));
    // fluffy white feather wings: round scalloped feathers in two soft rows
    const tips = [[40, 196], [36, 252], [46, 306], [66, 356], [96, 400], [134, 432], [180, 448], [222, 440]], wb = [226, 392];
    const wing = new Path2D(); wing.moveTo(228, 352); wing.bezierCurveTo(190, 280, 120, 200, 40, 196);
    for (let i = 1; i < tips.length; i++) { const [x0, y0] = tips[i - 1], [x1, y1] = tips[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = mx - wb[0], dy = my - wb[1], l = Math.hypot(dx, dy); wing.quadraticCurveTo(mx + dx / l * 22, my + dy / l * 22, x1, y1); }
    wing.closePath();
    const covert = sc => { const p = new Path2D(); const t = tips.map(([x, y]) => [wb[0] + (x - wb[0]) * sc, wb[1] + (y - wb[1]) * sc]); p.moveTo(wb[0], wb[1] - 30 * sc); p.lineTo(t[0][0], t[0][1]);
      for (let i = 1; i < t.length; i++) { const [x0, y0] = t[i - 1], [x1, y1] = t[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = mx - wb[0], dy = my - wb[1], l = Math.hypot(dx, dy); p.quadraticCurveTo(mx + dx / l * 18 * sc, my + dy / l * 18 * sc, x1, y1); }
      p.closePath(); return p; };
    const cov1 = covert(0.7), cov2 = covert(0.45);
    for (const mir of [false, true]) L.push({ p: wing, f: 'rgb(246,248,255)', mir, inkW: 4, shade: [40, 190, 220, 450], d: c2 => {
      c2.strokeStyle = 'rgba(150,170,210,0.7)'; c2.lineWidth = 2;
      for (const [x, y] of tips.slice(1, -1)) { c2.beginPath(); c2.moveTo(wb[0], wb[1]); c2.quadraticCurveTo((wb[0] + x) / 2 + 6, (wb[1] + y) / 2 - 8, x + 8, y - 6); c2.stroke(); }
      for (const [p, col] of [[cov1, 'rgb(252,252,255)'], [cov2, 'rgb(255,255,255)']]) { c2.fillStyle = col; c2.fill(p); c2.strokeStyle = 'rgba(150,170,210,0.8)'; c2.lineWidth = 2; c2.stroke(p); }
      this.sparkle(c2, 96, 300, 9, 'rgba(255,255,255,0.95)');
    } });
    // her little gold wind-up key, peeking over her shoulder
    const kc = [404, 300];
    L.push({ p: this.line([[330, 356], [396, 308]]), f: gold, line: 9, hi: 'rgba(255,248,200,0.8)' });
    L.push({ p: (() => { const p = new Path2D(); for (const s of [-1, 1]) { const x = kc[0] + 0.55 * 15 * s, y = kc[1] + 0.84 * 15 * s; p.moveTo(x + 14, y); p.arc(x, y, 14, 0, 7); } return p; })(), f: gold, inkW: 3, d: c2 => { c2.fillStyle = 'rgba(255,250,220,0.8)'; c2.beginPath(); c2.arc(kc[0] - 6, kc[1] - 18, 4, 0, 7); c2.fill(); } });
    // white socks and red shiny shoes under the dress
    for (const mir of [false, true]) {
      L.push({ p: this.rrect(222, 586, 24, 52, 10), f: white, mir, inkW: 3 });
      L.push({ p: this.ell(232, 646, 26, 15), f: red, mir, inkW: 3.5, d: c2 => { c2.fillStyle = 'rgba(255,255,255,0.7)'; c2.beginPath(); c2.ellipse(224, 640, 9, 4, -0.2, 0, 7); c2.fill(); } });
    }
    // the lace petticoat and the pastel-blue dress with gold buttons
    const lace = new Path2D(); lace.moveTo(132, 570); for (let i = 0; i <= 15; i++) { const x = 132 + i * 16.5; lace.lineTo(x - 8, 600); lace.arc(x, 600, 8.25, Math.PI, 0, true); } lace.lineTo(388, 570); lace.closePath();
    L.push({ p: lace, f: white, inkW: 3, d: c2 => { c2.strokeStyle = 'rgba(200,170,190,0.8)'; c2.lineWidth = 1.5; for (let i = 0; i < 15; i++) { c2.beginPath(); c2.arc(140 + i * 16.5, 596, 3.5, 0, 7); c2.stroke(); } } });
    const dress = new Path2D(); dress.moveTo(212, 350); dress.lineTo(300, 350); dress.bezierCurveTo(330, 420, 366, 510, 386, 582); dress.quadraticCurveTo(256, 604, 126, 582); dress.bezierCurveTo(146, 510, 182, 420, 212, 350); dress.closePath();
    L.push({ p: dress, f: blue, inkW: 4, shade: [150, 380, 380, 590], d: c2 => {
      c2.strokeStyle = blueD; c2.lineWidth = 3; for (const x of [176, 212, 300, 336]) { c2.beginPath(); c2.moveTo(256 + (x - 256) * 0.35, 420); c2.quadraticCurveTo(x, 510, x + (x - 256) * 0.35, 594); c2.stroke(); }
      c2.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 26; i++) { c2.beginPath(); c2.arc(150 + this.rnd() * 212, 420 + this.rnd() * 160, 3, 0, 7); c2.fill(); }
      c2.strokeStyle = white; c2.lineWidth = 7; c2.beginPath(); c2.moveTo(140, 556); c2.quadraticCurveTo(256, 576, 372, 556); c2.stroke();
    } });
    // puffed sleeves, then arms wrapped round the big red heart she is hugging
    for (const mir of [false, true]) L.push({ p: this.scallop(198, 376, 32, 27, 7, 0.18), f: blue, mir, inkW: 3.5, shade: [168, 350, 230, 404] });
    L.push({ p: this.heart(256, 476, 128), f: red, inkW: 4, shade: [200, 420, 310, 540], d: c2 => {
      c2.fillStyle = 'rgba(255,255,255,0.55)'; c2.beginPath(); c2.ellipse(222, 448, 16, 9, -0.6, 0, 7); c2.fill();
      this.label(c2, 'HUGS!', 256, 502, 17, white, { inkW: 3.5 });
    } });
    for (const mir of [false, true]) {
      const arm = new Path2D(); arm.moveTo(178, 384); arm.quadraticCurveTo(160, 446, 200, 486); arm.lineTo(214, 470); arm.quadraticCurveTo(190, 440, 204, 392); arm.closePath();
      L.push({ p: arm, f: skin, mir, inkW: 3.5, shade: [170, 380, 220, 490] });
      L.push({ p: this.ell(212, 482, 17, 15), f: skin, mir, inkW: 3.5 });
    }
    // the white Peter Pan collar with a little red bow
    for (const mir of [false, true]) L.push({ p: this.ell(234, 352, 26, 14, 0.25), f: white, mir, inkW: 3 });
    L.push({ p: this.heart(256, 364, 22), f: red, inkW: 2.5 });
    // her head: the bonnet behind, blonde curls, the face, the brim, a puff on top, the red flower and a halo
    L.push({ p: this.circ(256, 236, 122), f: blue, inkW: 4, shade: [140, 120, 370, 360] });
    for (const mir of [false, true]) for (let k = 0; k < 5; k++) { const x = 152 + (k % 2) * 10, y = 228 + k * 26; L.push({ p: this.circ(x, y, 20 - (k > 3 ? 3 : 0)), f: blond, mir, inkW: 3, d: c2 => { c2.strokeStyle = 'rgba(214,150,50,0.8)'; c2.lineWidth = 2; c2.beginPath(); c2.arc(x, y, 9, 0.5, 4); c2.stroke(); c2.fillStyle = 'rgba(255,250,220,0.8)'; c2.beginPath(); c2.arc(x - 6, y - 8, 3.5, 0, 7); c2.fill(); } }); }
    L.push({ p: this.circ(256, 252, 96), f: skin, inkW: 4, shade: [180, 170, 330, 350], d: c2 => {
      // a blonde fringe, soft brows, big sparkly blue eyes with long lashes, rosy cheeks and a sweet open smile
      c2.fillStyle = blond; for (const [x, r] of [[196, 30], [236, 32], [278, 32], [318, 30]]) { c2.beginPath(); c2.arc(x, 168, r, 0, 7); c2.fill(); }
      c2.strokeStyle = 'rgba(214,150,50,0.8)'; c2.lineWidth = 2; for (const x of [210, 256, 300]) { c2.beginPath(); c2.moveTo(x, 180); c2.quadraticCurveTo(x + 8, 192, x + 2, 200); c2.stroke(); }
      c2.strokeStyle = 'rgb(200,140,70)'; c2.lineWidth = 3.5; c2.lineCap = 'round'; for (const x of [216, 296]) { c2.beginPath(); c2.arc(x, 222, 18, Math.PI * 1.25, Math.PI * 1.75); c2.stroke(); }
      this.eye(c2, 216, 258, 25, 30, 'rgb(130,200,255)', 'rgb(36,96,210)', -1, true);
      this.eye(c2, 296, 258, 25, 30, 'rgb(130,200,255)', 'rgb(36,96,210)', 1, true);
      c2.fillStyle = 'rgba(255,120,150,0.5)'; for (const x of [184, 328]) { c2.beginPath(); c2.ellipse(x, 300, 19, 11, 0, 0, 7); c2.fill(); }
      c2.strokeStyle = 'rgb(200,120,100)'; c2.lineWidth = 2.5; c2.beginPath(); c2.arc(256, 286, 5, 0.3, Math.PI - 0.3); c2.stroke();
      const mouth = new Path2D(); mouth.moveTo(238, 304); mouth.quadraticCurveTo(256, 310, 274, 304); mouth.quadraticCurveTo(272, 328, 256, 329); mouth.quadraticCurveTo(240, 328, 238, 304); mouth.closePath();
      c2.fillStyle = 'rgb(196,60,84)'; c2.fill(mouth); c2.save(); c2.clip(mouth); c2.fillStyle = 'rgb(255,140,160)'; c2.beginPath(); c2.ellipse(256, 326, 12, 8, 0, 0, 7); c2.fill(); c2.restore();
      c2.strokeStyle = ink; c2.lineWidth = 2.5; c2.stroke(mouth);
    } });
    const brim = new Path2D(); brim.arc(256, 248, 112, Math.PI * 0.93, Math.PI * 2.07); brim.arc(256, 252, 94, Math.PI * 2.07, Math.PI * 0.93, true); brim.closePath();
    L.push({ p: brim, f: blue, inkW: 4, shade: [256, 140, 256, 240], d: c2 => { c2.strokeStyle = white; c2.lineWidth = 3; c2.setLineDash([5, 5]); c2.beginPath(); c2.arc(256, 250, 103, Math.PI * 1.0, Math.PI * 2.0); c2.stroke(); c2.setLineDash([]); } });
    L.push({ p: this.scallop(262, 130, 100, 34, 12, 0.14), f: blue, inkW: 4, shade: [262, 90, 262, 170] });
    L.push({ p: this.ell(294, 158, 22, 8, 0.45), f: 'rgb(96,190,110)', inkW: 2.5 });
    const fl = new Path2D(); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - 0.3, x = 320 + Math.cos(a) * 20, y = 136 + Math.sin(a) * 20; fl.moveTo(x + 15, y); fl.arc(x, y, 15, 0, 7); }
    L.push({ p: fl, f: red, inkW: 3, d: c2 => { c2.fillStyle = gold; c2.beginPath(); c2.arc(320, 136, 10, 0, 7); c2.fill(); c2.strokeStyle = ink; c2.lineWidth = 2; c2.stroke(); c2.fillStyle = 'rgba(255,220,220,0.6)'; c2.beginPath(); c2.arc(311, 125, 5, 0, 7); c2.fill(); } });
    const halo = new Path2D(); halo.ellipse(256, 58, 74, 18, 0, 0, Math.PI * 2); halo.ellipse(256, 58, 56, 9, 0, 0, Math.PI * 2, true);
    L.push({ p: halo, f: gold, inkW: 3.5, d: c2 => { c2.fillStyle = 'rgba(255,250,210,0.9)'; c2.beginPath(); c2.ellipse(220, 46, 12, 4, -0.1, 0, 7); c2.fill(); } });
    // the AGES 3+ badge
    L.push({ p: this.circ(66, 560, 32), f: white, inkW: 4, d: c2 => { c2.strokeStyle = blueD; c2.lineWidth = 4; c2.beginPath(); c2.arc(66, 560, 25, 0, 7); c2.stroke(); this.label(c2, 'AGES', 66, 547, 10, blueD, { inkW: 0 }); this.label(c2, '3+', 66, 567, 24, red, { inkW: 0 }); } });
    // the bottom banner and the company line, with the gold M roundel
    for (const e of this.banner(46, 466, 686, 62, blueD, 'rgb(60,108,190)')) L.push(e);
    L.push({ p: this.rrect(88, 722, 336, 28, 14), f: white, inkW: 3, d: c2 => { this.label(c2, 'MERRIWEATHER WORKS  •  HUGS INCLUDED!', 268, 736, 12.5, 'rgb(60,108,190)', { inkW: 0, weight: 'bold', face: 'Georgia, serif', maxW: 290 }); } });
    L.push({ p: this.circ(92, 736, 20), f: gold, inkW: 3, d: c2 => { this.label(c2, 'M', 92, 737, 22, 'rgb(60,108,190)', { inkW: 0, face: 'Georgia, serif' }); } });
    this.print(c, W, L);
    this.label(c, 'CHERUBIN CLARA', 256, 676, 36, 'rgb(255,232,130)', { shadow: 'rgb(30,50,110)', inkW: 6 });
    this.label(c, 'YOUR LITTLE GUARDIAN ANGEL!', 256, 704, 15, white, { inkW: 3.5 });
    this.wear(c, W, H);
    return cv;
  },

  // ---- light handling wear only: a fine print grain, a gloss sheen, a few rubbed spots on the die-cut edge and
  //      one softly creased corner ----
  wear(c, W, H) {
    const img = c.getImageData(0, 0, W, H), a = img.data, inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && a[(y * W + x) * 4 + 3] > 128;
    c.save(); c.globalCompositeOperation = 'source-atop';
    for (let k = 0; k < 4000; k++) { c.fillStyle = this.rnd() < 0.5 ? 'rgba(30,24,20,0.06)' : 'rgba(255,250,238,0.08)'; c.fillRect(this.rnd() * W, this.rnd() * H, 1.4, 1.4); }
    // the glossy sheen: a soft diagonal band of light
    const g = c.createLinearGradient(0, 0, W, H * 0.7); g.addColorStop(0.2, 'rgba(255,255,255,0)'); g.addColorStop(0.32, 'rgba(255,255,255,0.16)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(0.46, 'rgba(255,255,255,0.08)'); g.addColorStop(0.5, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let k = 0, n = 0; k < 6000 && n < 14; k++) {
      const x = (this.rnd() * W) | 0, y = (this.rnd() * H) | 0;
      if (!inside(x, y) || (inside(x - 6, y) && inside(x + 6, y) && inside(x, y - 6) && inside(x, y + 6))) continue;
      n++; c.fillStyle = 'rgba(214,190,150,0.45)'; c.beginPath(); c.ellipse(x, y, 1.5 + this.rnd() * 2.5, 1 + this.rnd() * 1.5, this.rnd() * 3, 0, 7); c.fill();
    }
    // a softly creased bottom-right corner
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(W - 70, H - 4); c.lineTo(W - 4, H - 64); c.stroke();
    c.strokeStyle = 'rgba(60,40,30,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(W - 72, H - 6); c.lineTo(W - 6, H - 66); c.stroke();
    c.restore();
  },
  // the back: the same silhouette in plain brown corrugated card with neutral stencilled shipping marks and tape
  back(front, kind) {
    const W = front.width, H = front.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); this.seed = 77 + H;
    c.drawImage(front, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgb(176,136,92)'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-atop';
    c.strokeStyle = 'rgba(110,80,50,0.22)'; c.lineWidth = 1.2; for (let x = 0; x < W; x += 5) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    // (the back is seen mirrored: write it so it reads the right way round from behind)
    c.translate(W, 0); c.scale(-1, 1);
    const K = CUTOUT_KINDS[kind], mx = W / 2, my = H * 0.46, stamp = 'rgba(50,34,22,0.8)', mono = { inkW: 0, weight: 'bold', face: 'Courier New, monospace' };
    c.strokeStyle = 'rgba(50,34,22,0.75)'; c.lineWidth = 3; c.strokeRect(mx - 120, my - 46, 240, 92);
    this.label(c, 'MERRIWEATHER DISPLAY CO.', mx, my - 26, 15, stamp, mono);
    this.label(c, 'STANDEE No. ' + K.no, mx, my, 15, stamp, mono);
    this.label(c, 'THIS SIDE TO WALL', mx, my + 24, 13, stamp, mono);
    c.setLineDash([8, 6]); c.strokeStyle = 'rgba(50,34,22,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(mx - 50, H * 0.36); c.lineTo(mx + 50, H * 0.36); c.stroke(); c.setLineDash([]);
    this.label(c, 'FOLD STRUT HERE', mx, H * 0.34, 11, 'rgba(50,34,22,0.7)', mono);
    // THIS WAY UP arrows and a HANDLE WITH CARE stamp
    c.fillStyle = 'rgba(50,34,22,0.7)'; for (const x of [mx - 26, mx + 26]) { c.beginPath(); c.moveTo(x, H * 0.6); c.lineTo(x + 12, H * 0.6 + 16); c.lineTo(x + 5, H * 0.6 + 16); c.lineTo(x + 5, H * 0.6 + 34); c.lineTo(x - 5, H * 0.6 + 34); c.lineTo(x - 5, H * 0.6 + 16); c.lineTo(x - 12, H * 0.6 + 16); c.closePath(); c.fill(); }
    this.label(c, 'THIS WAY UP', mx, H * 0.6 + 48, 12, stamp, mono);
    c.strokeStyle = 'rgba(50,34,22,0.6)'; c.lineWidth = 2; c.strokeRect(mx - 86, H * 0.72 - 14, 172, 28);
    this.label(c, 'HANDLE WITH CARE', mx, H * 0.72, 13, stamp, mono);
    c.fillStyle = 'rgba(232,214,150,0.55)'; c.fillRect(mx + 60, H * 0.18, 22, 90);
    return cv;
  },
  // the printed card podium front: bright and bubbly, a big rounded arrow up to the button, a little portrait with
  // real eyes, stars and the company name
  podium(kind) {
    const W = 128, H = 340, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); this.seed = 5 + W + kind.length;
    const clara = kind === 'clara', bg = clara ? 'rgb(150,196,250)' : 'rgb(255,206,80)', bg2 = clara ? 'rgb(255,190,214)' : 'rgb(255,150,160)', ink = 'rgb(22,18,18)', red = 'rgb(236,64,84)', white = 'rgb(255,255,255)';
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.fillStyle = bg2; for (let y = 140; y < H; y += 28) for (let x = (y / 28) % 2 ? 14 : 0; x < W; x += 28) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }
    const panel = this.rrect(8, 8, W - 16, 120, 18); c.fillStyle = white; c.fill(panel); c.strokeStyle = ink; c.lineWidth = 3; c.stroke(panel);
    const arrow = new Path2D(); arrow.moveTo(64, 14); arrow.lineTo(96, 44); arrow.lineTo(78, 44); arrow.lineTo(78, 62); arrow.arcTo(78, 66, 74, 66, 4); arrow.lineTo(54, 66); arrow.arcTo(50, 66, 50, 62, 4); arrow.lineTo(50, 44); arrow.lineTo(32, 44); arrow.closePath();
    c.lineJoin = 'round'; c.fillStyle = red; c.fill(arrow); c.stroke(arrow);
    this.label(c, 'PRESS', 64, 86, 26, red, { inkW: 3 });
    this.label(c, 'HERE!', 64, 113, 26, red, { inkW: 3 });
    c.fillStyle = white; c.beginPath(); c.arc(64, 188, 44, 0, 7); c.fill(); c.stroke();
    if (clara) {
      c.fillStyle = 'rgb(140,188,248)'; c.beginPath(); c.arc(64, 186, 34, 0, 7); c.fill(); c.stroke();
      c.fillStyle = 'rgb(255,214,110)'; for (const x of [38, 90]) { c.beginPath(); c.arc(x, 196, 9, 0, 7); c.fill(); c.stroke(); }
      c.fillStyle = 'rgb(255,222,198)'; c.beginPath(); c.arc(64, 194, 25, 0, 7); c.fill(); c.stroke();
      this.eye(c, 55, 192, 7.5, 9, 'rgb(130,200,255)', 'rgb(36,96,210)', -1, false); this.eye(c, 73, 192, 7.5, 9, 'rgb(130,200,255)', 'rgb(36,96,210)', 1, false);
      c.fillStyle = 'rgba(255,120,150,0.55)'; for (const x of [46, 82]) { c.beginPath(); c.arc(x, 204, 4, 0, 7); c.fill(); }
      c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.arc(64, 204, 5, 0.3, Math.PI - 0.3); c.stroke();
      c.fillStyle = red; c.beginPath(); c.arc(84, 162, 7, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = 'rgb(255,204,72)'; c.lineWidth = 3; c.beginPath(); c.ellipse(64, 150, 20, 5, 0, 0, 7); c.stroke();
    } else {
      c.fillStyle = 'rgb(198,138,82)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(64 + s * 27, 200, 8, 17, s * 0.2, 0, 7); c.fill(); c.stroke(); }
      c.fillStyle = 'rgb(236,188,126)'; c.beginPath(); c.arc(64, 190, 28, 0, 7); c.fill(); c.stroke();
      c.fillStyle = 'rgb(255,238,206)'; c.beginPath(); c.ellipse(64, 200, 16, 12, 0, 0, 7); c.fill();
      this.eye(c, 54, 186, 7, 8.5, 'rgb(176,112,62)', 'rgb(70,40,24)', -1, false); this.eye(c, 74, 186, 7, 8.5, 'rgb(176,112,62)', 'rgb(70,40,24)', 1, false);
      c.fillStyle = 'rgb(40,28,30)'; c.beginPath(); c.ellipse(64, 197, 5, 3.5, 0, 0, 7); c.fill();
      c.fillStyle = 'rgb(150,40,58)'; c.beginPath(); c.moveTo(56, 203); c.quadraticCurveTo(64, 216, 72, 203); c.closePath(); c.fill();
      c.fillStyle = red; c.beginPath(); c.moveTo(48, 168); c.lineTo(76, 162); c.lineTo(68, 134); c.closePath(); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke();
      c.fillStyle = 'rgb(255,212,74)'; c.beginPath(); c.arc(68, 132, 6, 0, 7); c.fill(); c.stroke();
    }
    for (const [x, y, r] of [[18, 150, 8], [110, 230, 7], [20, 232, 6], [108, 148, 6]]) this.sparkle(c, x, y, r, white);
    this.label(c, clara ? 'SING-ALONG' : 'TALKING', 64, 252, 15, 'rgb(255,232,130)', { inkW: 3.5 });
    this.label(c, clara ? 'ANGEL!' : 'PUP!', 64, 273, 17, 'rgb(255,232,130)', { inkW: 3.5 });
    const tag = this.rrect(10, 294, W - 20, 38, 14); c.fillStyle = white; c.fill(tag); c.strokeStyle = ink; c.lineWidth = 2.5; c.stroke(tag);
    this.label(c, 'MERRIWEATHER', 64, 306, 11, red, { inkW: 0, weight: 'bold', face: 'Georgia, serif' });
    this.label(c, 'WORKS', 64, 321, 11, red, { inkW: 0, weight: 'bold', face: 'Georgia, serif' });
    for (let k = 0; k < 1200; k++) { c.fillStyle = this.rnd() < 0.5 ? 'rgba(30,24,20,0.06)' : 'rgba(255,250,238,0.08)'; c.fillRect(this.rnd() * W, this.rnd() * H, 1.5, 1.5); }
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
    // a low albedo so the glossy pastel print keeps its colours in a flashlight beam up close, with a faint
    // self-glow (as if a display lamp catches it) so it still reads in the dark
    let it = AssetQueue.push(A.front, m, true); if (it) { it.tint[0] = 0.36; it.tint[1] = 0.355; it.tint[2] = 0.34; it.tint[3] = 0.3; }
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
    it = R.trs('cyl', MAT.plastic, P[0], PH + BH, P[2], q.yaw, 0, 0, 0.1, 0.015, 0.1, false); if (it) { it.tint[0] = 0.95; it.tint[1] = 0.93; it.tint[2] = 0.88; }
    const push = q.talkT > 0 && q.talkT > (q.talkMax || 0) - 0.25 ? -0.012 : 0;
    it = R.trs('cyl', MAT.lining, P[0], PH + BH + 0.012 + push, P[2], q.yaw, 0, 0, 0.08, 0.028, 0.08, false);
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
      q.talkT = q.talkMax = 2.5;
      return;
    }
    const step = q.step || 0;
    q.step = step + 1; q.talkT = q.talkMax = 2.2 + LINES[step][1].length * 0.04;
    if (q.step >= LINES.length) { q.broken = true; q.step = 0; Particles.burst(_dr.c, 6, 'spark'); }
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
