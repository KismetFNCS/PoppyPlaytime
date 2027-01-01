// =====================================================================================
// PROCEDURAL MATERIAL SYNTHESIS
// Generates, once at boot, a 2D texture array per channel group:
//   albedo array: rgb = detail albedo (multiplied by the MATERIALS base color in the shader),
//                 a   = material-specific mask (concrete: crack distance field; emissive mats: emission mask)
//   normal array: rgb = tangent-space normal from a Sobel of the height field, a = roughness multiplier
// =====================================================================================

const TEX_SIZE = 256;

const TexSynth = {
  // Tileable lattice value noise with integer period.
  latticeHash(ix, iy, period, seed) {
    ix = ((ix % period) + period) % period; iy = ((iy % period) + period) % period;
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    n = n ^ (n >>> 16);
    return (n >>> 0) / 4294967295;
  },
  valueNoise(x, y, period, seed) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = this.latticeHash(xi, yi, period, seed), b = this.latticeHash(xi + 1, yi, period, seed);
    const c = this.latticeHash(xi, yi + 1, period, seed), d = this.latticeHash(xi + 1, yi + 1, period, seed);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  },
  // fbm over [0,1)^2 texture coordinates, tileable.
  fbm(s, t, baseFreq, octaves, seed, gain) {
    let sum = 0, amp = 0.5, norm = 0, f = baseFreq;
    const g = gain === undefined ? 0.5 : gain;
    for (let o = 0; o < octaves; o++) {
      sum += amp * this.valueNoise(s * f, t * f, f, seed + o * 31);
      norm += amp; amp *= g; f *= 2;
    }
    return sum / norm;
  },
  // Anisotropic tileable fbm: integer base frequencies per axis keep both axes seamless.
  valueNoiseA(x, y, px, py, seed) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const x0 = ((xi % px) + px) % px, x1 = ((xi + 1) % px + px) % px, y0 = ((yi % py) + py) % py, y1 = ((yi + 1) % py + py) % py;
    const big = 65536;
    const a = this.latticeHash(x0, y0, big, seed), b = this.latticeHash(x1, y0, big, seed);
    const c = this.latticeHash(x0, y1, big, seed), d = this.latticeHash(x1, y1, big, seed);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  },
  fbmA(s, t, fx, fy, octaves, seed) {
    let sum = 0, amp = 0.5, norm = 0;
    for (let o = 0; o < octaves; o++) {
      const m = 1 << o;
      sum += amp * this.valueNoiseA(s * fx * m, t * fy * m, fx * m, fy * m, seed + o * 31);
      norm += amp; amp *= 0.5;
    }
    return sum / norm;
  },
  // Tileable Worley noise: returns [F1, F2] in cell units for a grid of `cells` per side.
  _w: new Float32Array(2),
  worley(s, t, cells, seed) {
    const x = s * cells, y = t * cells, xi = Math.floor(x), yi = Math.floor(y);
    let f1 = 9, f2 = 9;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const cx = xi + ox, cy = yi + oy;
      const wx = ((cx % cells) + cells) % cells, wy = ((cy % cells) + cells) % cells;
      let n = wx * 73856093 ^ wy * 19349663 ^ seed * 83492791;
      n = Math.imul(n ^ (n >>> 15), 2246822507); n ^= n >>> 13;
      const px = cx + ((n >>> 0) % 1000) / 1000, py = cy + (((n >>> 10) >>> 0) % 1000) / 1000;
      const d = Math.hypot(px - x, py - y);
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
    }
    this._w[0] = f1; this._w[1] = f2;
    return this._w;
  },

  // Each recipe writes rgb (0-1 floats), height (0-1), mask (0-1), roughMul (0-2) per texel.
  recipes: {
    concrete(s, t, out) {
      const blot = TexSynth.fbm(s, t, 4, 5, 11);
      const grain = TexSynth.fbm(s, t, 64, 2, 12);
      const stain = TexSynth.fbmA(s, t, 8, 1, 3, 13); // vertical streaks
      const w = TexSynth.worley(s, t, 6, 14);
      const edge = w[1] - w[0];
      const crackNoise = TexSynth.fbm(s, t, 16, 3, 15);
      const crackDist = clamp(edge * 2.2 + (crackNoise - 0.5) * 0.25, 0, 1);
      let g = 0.62 + blot * 0.32 + (grain - 0.5) * 0.12 - Math.max(0, stain - 0.55) * 0.5;
      const pits = TexSynth.valueNoise(s * 128, t * 128, 128, 16) > 0.93 ? 0.7 : 1;
      g *= pits;
      out[0] = g; out[1] = g * 0.985; out[2] = g * 0.96;
      out[3] = 0.55 + blot * 0.2 + grain * 0.1 - (pits < 1 ? 0.15 : 0);
      out[4] = crackDist;
      out[5] = 0.9 + stain * 0.2;
    },
    rustIron(s, t, out) {
      const brushed = TexSynth.fbmA(s, t, 3, 192, 3, 21);
      const seamX = Math.min(Math.abs((s * 4) % 1 - 0), Math.abs((s * 4) % 1 - 1));
      const seamY = Math.min(Math.abs((t * 4) % 1 - 0), Math.abs((t * 4) % 1 - 1));
      const seam = Math.min(seamX, seamY);
      const rivetU = (s * 4) % 1, rivetV = (t * 32) % 1;
      const rivet = Math.hypot((Math.min(rivetU, 1 - rivetU) - 0.06) * 8, (rivetV - 0.5)) < 0.22 ? 1 : 0;
      const rust = smoothstep(0.48, 0.66, TexSynth.fbm(s, t, 6, 5, 22) + TexSynth.fbm(s, t, 32, 2, 23) * 0.15 - 0.07);
      let g = 0.72 + brushed * 0.25;
      out[0] = g * lerp(1, 1.35, rust); out[1] = g * lerp(1, 0.78, rust); out[2] = g * lerp(1, 0.5, rust);
      if (seam < 0.012) { out[0] *= 0.35; out[1] *= 0.35; out[2] *= 0.35; }
      out[3] = 0.5 + brushed * 0.08 - (seam < 0.012 ? 0.3 : 0) + rivet * 0.35 + rust * 0.08;
      out[4] = 1;
      out[5] = lerp(0.8, 1.55, rust);
    },
    hazard(s, t, out) {
      const stripe = ((s + t) * 6) % 1 < 0.5 ? 1 : 0;
      const wear = TexSynth.fbm(s, t, 16, 4, 31);
      const chipped = wear > 0.68 ? 1 : 0;
      const y = stripe && !chipped ? 1.0 : 0.07;
      out[0] = y; out[1] = y; out[2] = y;
      out[3] = 0.5 + (chipped ? -0.15 : 0) + wear * 0.05;
      out[4] = stripe && !chipped ? 1 : 0;
      out[5] = chipped ? 1.4 : 1;
    },
    grating(s, t, out) {
      const u = (s * 16) % 1, v = (t * 16) % 1;
      const bar = u < 0.22 || v < 0.22;
      const grime = TexSynth.fbm(s, t, 8, 4, 41);
      const g = bar ? 0.85 + grime * 0.2 : 0.06;
      out[0] = g; out[1] = g; out[2] = g;
      out[3] = bar ? 0.9 : 0.1;
      out[4] = 1;
      out[5] = 0.9 + grime * 0.3;
    },
    porcelain(s, t, out) {
      const w = TexSynth.worley(s, t, 5, 51);
      const crack = clamp((w[1] - w[0]) * 14, 0, 1);
      const speck = TexSynth.valueNoise(s * 128, t * 128, 128, 52) > 0.97 ? 0.75 : 1;
      const soft = TexSynth.fbm(s, t, 4, 3, 53);
      const g = (0.92 + soft * 0.08) * speck * lerp(0.35, 1, crack);
      out[0] = g; out[1] = g * 0.99; out[2] = g * 0.97;
      out[3] = 0.6 + crack * 0.4;
      out[4] = 1;
      out[5] = crack < 0.5 ? 2.5 : 1;
    },
    fur(s, t, out) {
      // directional strand strokes + canvas stitch seams
      const strands = TexSynth.fbmA(s, t, 96, 8, 4, 61);
      const clump = TexSynth.fbm(s, t, 8, 3, 62);
      const seamV = Math.abs(((s * 4) % 1) - 0.5);
      const stitch = seamV < 0.02 && ((t * 48) % 1) < 0.55;
      const crossSt = seamV < 0.06 && Math.abs(((t * 48) % 1) - 0.5 - (s * 4 % 1 - 0.5) * 6) < 0.08;
      let g = 0.55 + strands * 0.45 + (clump - 0.5) * 0.25;
      if (stitch || crossSt) g = 1.15;
      out[0] = g; out[1] = g; out[2] = g;
      out[3] = strands * 0.8 + clump * 0.2 + (stitch ? 0.3 : 0);
      out[4] = 1;
      out[5] = 1.05;
    },
    steel(s, t, out) {
      const brushed = TexSynth.fbmA(s, t, 2, 128, 3, 71);
      const panel = ((s * 2) % 1 < 0.008 || (t * 2) % 1 < 0.008) ? 0.4 : 1;
      const g = (0.75 + brushed * 0.25) * panel;
      out[0] = g; out[1] = g; out[2] = g;
      out[3] = 0.5 + brushed * 0.05 - (panel < 1 ? 0.2 : 0);
      out[4] = 1;
      out[5] = 0.8 + brushed * 0.4;
    },
    plastic(s, t, out) {
      const scratches = TexSynth.fbmA(s, t, 64, 4, 2, 81) > 0.75 ? 0.82 : 1;
      const seam = Math.abs(((t * 3) % 1) - 0.5) < 0.01 ? 0.5 : 1;
      const g = 0.92 * scratches * seam + TexSynth.fbm(s, t, 8, 2, 82) * 0.08;
      out[0] = g; out[1] = g; out[2] = g;
      out[3] = 0.5 - (seam < 1 ? 0.2 : 0);
      out[4] = 1;
      out[5] = scratches < 1 ? 1.5 : 1;
    },
    // worn, filthy work-glove coating: grime blotches, oil smears, scuffed lighter wear, dirt-packed seams
    glove(s, t, out) {
      const grime = smoothstep(0.42, 0.72, TexSynth.fbm(s, t, 5, 5, 281));
      const oil = smoothstep(0.55, 0.75, TexSynth.fbmA(s, t, 9, 3, 4, 282));
      const scuff = TexSynth.fbmA(s, t, 48, 4, 2, 283) > 0.72 ? 1 : 0;
      const pore = TexSynth.fbm(s, t, 64, 2, 284);
      const seam = Math.abs(((t * 4) % 1) - 0.5) < 0.012 ? 1 : 0;
      let g = (0.8 + pore * 0.05) * (1 - grime * 0.3) * (1 - oil * 0.2) * (seam ? 0.55 : 1) + scuff * 0.03;
      out[0] = g * lerp(1, 0.85, grime); out[1] = g * lerp(1, 0.8, grime); out[2] = g * lerp(1, 0.68, grime);
      out[3] = 0.5 + pore * 0.12 - seam * 0.25 - scuff * 0.06 + grime * 0.05;
      out[4] = 1;
      out[5] = lerp(1.05, 1.45, grime) - oil * 0.45 + scuff * 0.2;
    },
    // Posie Gel: lumpy, bubbly, glossy - rose with orange streaks, dark pits between the bubbles
    gelBlobs(s, t, out) {
      const b = TexSynth.fbm(s, t, 9, 4, 391), cells = TexSynth.fbmA(s, t, 18, 2, 3, 392);
      const bub = smoothstep(0.55, 0.8, cells), streak = smoothstep(0.5, 0.75, TexSynth.fbm(s, t, 4, 3, 393));
      out[0] = 0.62 + 0.25 * streak + bub * 0.12; out[1] = 0.22 + 0.32 * streak * 0.6; out[2] = 0.3 - 0.12 * streak;
      const pit = 1 - smoothstep(0.2, 0.35, cells) * 0.0;
      out[0] *= 0.7 + b * 0.4; out[1] *= 0.7 + b * 0.4; out[2] *= 0.7 + b * 0.4;
      out[3] = 0.3 + bub * 0.6 + b * 0.2;
      out[4] = 1;
      out[5] = 0.12 + (1 - bub) * 0.25;
    },
    cable(s, t, out) {
      const rib = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 24);
      const g = 0.7 + rib * 0.3;
      out[0] = g; out[1] = g; out[2] = g;
      out[3] = rib;
      out[4] = 1;
      out[5] = 1;
    },
    wood(s, t, out) {
      const plank = Math.floor(s * 5);
      const grain = TexSynth.fbmA(s, t, 80, 4, 4, 91 + plank);
      const rings = 0.5 + 0.5 * Math.sin((grain * 18 + s * 30) * 1.0);
      const seam = (s * 5) % 1 < 0.025 ? 0.3 : 1;
      const g = (0.6 + rings * 0.25 + grain * 0.2) * seam;
      out[0] = g; out[1] = g * 0.95; out[2] = g * 0.88;
      out[3] = 0.5 + rings * 0.1 - (seam < 1 ? 0.3 : 0);
      out[4] = 1;
      out[5] = 1;
    },
    paint(s, t, out) {
      const peel = TexSynth.fbm(s, t, 6, 5, 101);
      const exposed = peel > 0.62;
      const grime = TexSynth.fbmA(s, t, 8, 2, 3, 102);
      const band = (t % 0.25) < 0.012 ? 0.55 : 1; // horizontal panel joints
      let g = exposed ? 0.42 + TexSynth.fbm(s, t, 64, 2, 103) * 0.15 : 0.85 + peel * 0.15;
      g *= (1 - Math.max(0, grime - 0.5) * 0.7) * band;
      out[0] = g; out[1] = exposed ? g * 0.98 : g; out[2] = exposed ? g * 1.05 : g;
      out[3] = exposed ? 0.4 : 0.55;
      out[4] = 1;
      out[5] = exposed ? 1.15 : 0.95;
    },
    copper(s, t, out) {
      const brushed = TexSynth.fbmA(s, t, 3, 192, 3, 111);
      const patina = smoothstep(0.55, 0.7, TexSynth.fbm(s, t, 8, 4, 112));
      const g = 0.8 + brushed * 0.2;
      out[0] = g * lerp(1, 0.45, patina); out[1] = g * lerp(1, 1.0, patina); out[2] = g * lerp(1, 0.85, patina);
      out[3] = 0.5 + brushed * 0.05;
      out[4] = 1;
      out[5] = lerp(1, 2.2, patina);
    },
    lens(s, t, out) {
      const dx = (s % 0.5) * 2 - 0.5, dy = (t % 0.5) * 2 - 0.5;
      const r = Math.hypot(dx, dy) * 2;
      const iris = 0.6 + 0.4 * Math.sin(Math.atan2(dy, dx) * 24) * smoothstep(0.2, 0.8, r);
      const g = r < 0.18 ? 0.15 : iris;
      out[0] = g; out[1] = g; out[2] = g;
      out[3] = 1 - r * 0.3;
      out[4] = r < 0.18 ? 0.1 : 1;
      out[5] = 1;
    },
    cloth(s, t, out) {
      // plain weave + slubs + frayed tears
      const wu = Math.sin(s * Math.PI * 2 * 96), wv = Math.sin(t * Math.PI * 2 * 96);
      const over = (Math.floor(s * 96) + Math.floor(t * 96)) % 2 === 0;
      const weave = over ? 0.5 + 0.5 * Math.abs(wu) : 0.5 + 0.5 * Math.abs(wv);
      const slub = TexSynth.fbmA(s, t, 4, 64, 3, 131);
      const tear = TexSynth.fbm(s, t, 6, 4, 132) > 0.7 ? 1 : 0;
      const g = (0.62 + weave * 0.28 + (slub - 0.5) * 0.25) * (tear ? 0.35 : 1);
      out[0] = g; out[1] = g; out[2] = g;
      out[3] = weave * 0.6 + slub * 0.3 - tear * 0.3;
      out[4] = 1;
      out[5] = 1.05;
    },
    glass(s, t, out) {
      const smudge = TexSynth.fbm(s, t, 4, 3, 141);
      const g = 0.9 + smudge * 0.1;
      out[0] = g; out[1] = g; out[2] = g;
      out[3] = 0.5;
      out[4] = 1;
      out[5] = 0.7 + smudge * 0.8;
    },
    burnt(s, t, out) {
      const strands = TexSynth.fbmA(s, t, 96, 8, 4, 151);
      const char = smoothstep(0.5, 0.68, TexSynth.fbm(s, t, 5, 5, 152));
      const embers = TexSynth.valueNoise(s * 64, t * 64, 64, 153) > 0.985 ? 1 : 0;
      let g = (0.5 + strands * 0.5) * lerp(1, 0.08, char) * (TexSynth.worley(s, t, 9, 154)[1] - TexSynth.worley(s, t, 9, 154)[0] < 0.04 ? 0.4 : 1);
      out[0] = g * (1 + embers * 0.6); out[1] = g * lerp(1, 0.9, char); out[2] = g * lerp(1, 0.85, char);
      out[3] = strands * 0.7 - char * 0.4;
      out[4] = 1;
      out[5] = lerp(1, 1.6, char);
    },
    // aged porcelain: two-scale crazing, yellowed stains, grime packed into the cracks, chips
    porcelainAged(s, t, out) {
      const w1 = TexSynth.worley(s, t, 7, 161), e1 = w1[1] - w1[0];
      const w2 = TexSynth.worley(s, t, 22, 162), e2 = w2[1] - w2[0];
      const craze = clamp(1 - smoothstep(0.0, 0.05, e1) * 0.85 - (1 - smoothstep(0.0, 0.035, e2)) * 0.35, 0, 1);
      const stain = TexSynth.fbm(s, t, 5, 5, 163);
      const drip = TexSynth.fbmA(s, t, 9, 1, 3, 164);
      const chip = TexSynth.fbm(s, t, 12, 3, 165) > 0.72 ? 1 : 0;
      const crack = 1 - smoothstep(0.0, 0.05, e1);
      let g = (0.86 + stain * 0.14) * (1 - crack * 0.82) * (1 - (1 - smoothstep(0.0, 0.035, e2)) * 0.25) * (chip ? 0.55 : 1);
      g *= 1 - Math.max(0, drip - 0.55) * 0.9;
      out[0] = g; out[1] = g * (0.97 - stain * 0.05); out[2] = g * (0.9 - stain * 0.12);
      out[3] = 0.6 + craze * 0.4 - (chip ? 0.25 : 0);
      out[4] = 1;
      out[5] = crack > 0.5 ? 2.2 : 0.75 + stain * 0.5;
    },
    // shaggy plush fur: long soft strands that flow in waves, lighter tips catching the light, gentle clumping
    // between the locks, no bald patches
    furShag(s, t, out) {
      const wave = Math.sin(t * 9 + TexSynth.fbm(s, t, 3, 2, 191) * 6) * 0.04;
      const strands = TexSynth.fbmA(s + wave, t, 190, 7, 4, 192);
      const fine = TexSynth.fbmA(s + wave * 1.5, t, 380, 12, 2, 193);
      const lock = TexSynth.worley(s, t * 0.6, 7, 194), between = clamp(lock[0] * 1.6, 0, 1);
      const tips = smoothstep(0.62, 0.9, strands);
      let g = (0.5 + strands * 0.42 + fine * 0.12) * (1 - between * 0.28) + tips * 0.16;
      out[0] = g; out[1] = g; out[2] = g;
      out[3] = strands * 0.6 + fine * 0.25 + (1 - between) * 0.3;
      out[4] = 1;
      out[5] = 0.95 - tips * 0.15;
    },
    // matted fur: directional strands, clumps, bald patches, dried stains
    furMatted(s, t, out) {
      const strands = TexSynth.fbmA(s, t, 128, 10, 4, 171);
      const clump = TexSynth.worley(s, t, 10, 172), cl = clamp(clump[0] * 1.4, 0, 1);
      const stain = smoothstep(0.55, 0.75, TexSynth.fbm(s, t, 4, 4, 173));
      const bald = TexSynth.fbm(s, t, 7, 3, 174) > 0.74 ? 1 : 0;
      let g = (0.45 + strands * 0.55) * (1 - cl * 0.45) * (1 - stain * 0.55);
      if (bald) g = 0.35 + strands * 0.15;
      out[0] = g * (1 - stain * 0.1); out[1] = g * (1 - stain * 0.3); out[2] = g * (1 - stain * 0.35);
      out[3] = strands * 0.55 + (1 - cl) * 0.45 - bald * 0.3;
      out[4] = 1;
      out[5] = 1.0 + stain * 0.3;
    },
    // oily gunmetal: brushed base, scratches, oil streaks, rust bleeding from seams
    steelGrime(s, t, out) {
      const brushed = TexSynth.fbmA(s, t, 2, 128, 3, 181);
      const scratch = TexSynth.fbmA(s, t, 96, 3, 2, 182) > 0.78 ? 1 : 0;
      const oil = smoothstep(0.5, 0.7, TexSynth.fbmA(s, t, 6, 2, 4, 183));
      const rust = smoothstep(0.62, 0.78, TexSynth.fbm(s, t, 8, 5, 184));
      const panel = ((s * 2) % 1 < 0.008 || (t * 2) % 1 < 0.008) ? 1 : 0;
      let g = (0.7 + brushed * 0.25 + scratch * 0.25) * (1 - oil * 0.55) * (panel ? 0.35 : 1);
      out[0] = g * lerp(1, 1.4, rust); out[1] = g * lerp(1, 0.75, rust); out[2] = g * lerp(1, 0.5, rust);
      out[3] = 0.5 + brushed * 0.05 + scratch * 0.08 - panel * 0.2 + rust * 0.1;
      out[4] = 1;
      out[5] = lerp(0.75, 1.5, Math.max(rust, oil * 0.5)) - scratch * 0.2;
    },
    // rotting cloth: weave, mould blooms, damp tide marks, holes
    clothRot(s, t, out) {
      const over = (Math.floor(s * 110) + Math.floor(t * 110)) % 2 === 0;
      const weave = over ? 0.5 + 0.5 * Math.abs(Math.sin(s * Math.PI * 220)) : 0.5 + 0.5 * Math.abs(Math.sin(t * Math.PI * 220));
      const mould = smoothstep(0.58, 0.72, TexSynth.fbm(s, t, 6, 5, 191));
      const tide = Math.abs(TexSynth.fbmA(s, t, 3, 6, 3, 192) - 0.5) < 0.03 ? 1 : 0;
      const hole = TexSynth.fbm(s, t, 10, 3, 193) > 0.76 ? 1 : 0;
      let g = (0.6 + weave * 0.3) * (1 - mould * 0.5) * (tide ? 0.6 : 1) * (hole ? 0.1 : 1);
      out[0] = g * (1 - mould * 0.15); out[1] = g * (1 + mould * 0.05); out[2] = g * (1 - mould * 0.2);
      out[3] = weave * 0.6 - hole * 0.5 + mould * 0.1;
      out[4] = 1;
      out[5] = 1.0 + mould * 0.2;
    },
    // inside-out lining: satin weave sheen, glue stains, pulled threads and torn seam allowances
    lining(s, t, out) {
      const sheen = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 140 + TexSynth.fbmA(s, t, 6, 30, 2, 201) * 6);
      const glue = smoothstep(0.6, 0.75, TexSynth.fbm(s, t, 7, 4, 202));
      const pulled = TexSynth.fbmA(s, t, 200, 4, 2, 203) > 0.82 ? 1 : 0;
      const seam = Math.abs(((s * 3) % 1) - 0.5) < 0.012 ? 1 : 0;
      const stitch = seam && ((t * 60) % 1) < 0.5;
      let g = (0.7 + sheen * 0.3) * (1 - glue * 0.55) * (pulled ? 0.6 : 1);
      if (stitch) g = 1.1;
      out[0] = g; out[1] = stitch ? g : g * (1 - glue * 0.2); out[2] = stitch ? g * 0.9 : g * (1 - glue * 0.25);
      out[3] = sheen * 0.3 + (seam ? 0.6 : 0) - pulled * 0.2;
      out[4] = 1;
      out[5] = 0.8 + glue * 0.6;
    },
    // weathered enamel-painted steel: orange-peel in the paint, chipped and scraped edges showing bare metal,
    // rust blooming out of the chips, scratches, grime packed into the low spots and a dull, worn sheen
    paintedMetal(s, t, out) {
      const peel = TexSynth.fbm(s, t, 48, 2, 501);
      const wear = TexSynth.fbm(s, t, 6, 4, 502);
      const chip = smoothstep(0.64, 0.7, wear);
      const rust = smoothstep(0.58, 0.66, wear) * smoothstep(0.45, 0.7, TexSynth.fbm(s, t, 22, 3, 505)) * (1 - chip);
      const scratch = TexSynth.fbmA(s * 0.3, t, 4, 180, 2, 503) > 0.84 ? 1 : 0;
      const grime = smoothstep(0.45, 0.8, TexSynth.fbm(s, t, 9, 3, 504));
      const streak = smoothstep(0.6, 0.85, TexSynth.fbmA(s * 6, t * 0.6, 3, 2, 2, 506));
      let r = (0.9 + peel * 0.04) * (1 - grime * 0.32) * (1 - streak * 0.12), g = r, bl = r;
      if (chip || scratch) { r = 1.08; g = 1.05; bl = 1.0; }
      r = lerp(r, 0.62, rust); g = lerp(g, 0.38, rust); bl = lerp(bl, 0.22, rust);
      out[0] = r; out[1] = g; out[2] = bl;
      out[3] = 0.5 + peel * 0.03 - chip * 0.1 - scratch * 0.04 + rust * 0.03;
      out[4] = 1;
      out[5] = 0.85 + grime * 0.6 + streak * 0.2 + (chip || scratch ? 0.35 : 0) + rust * 0.9;
    },
    // a big enamelled sheet: flat and even, a little handled. Faint runs down it, a few scuffs, dirt gathered in clouds
    panel(s, t, out) {
      const cloud = TexSynth.fbm(s, t, 3, 4, 531), run = smoothstep(0.58, 0.85, TexSynth.fbmA(s, t, 26, 2, 3, 532)), peel = TexSynth.fbm(s, t, 56, 2, 533);
      const scuff = TexSynth.fbmA(s, t, 5, 90, 2, 534) > 0.88 ? 1 : 0, g = 0.99 - smoothstep(0.42, 0.85, cloud) * 0.2 - run * 0.1 - scuff * 0.1 + peel * 0.03;
      out[0] = g; out[1] = g * 0.995; out[2] = g * 0.98;
      out[3] = 0.5 + peel * 0.03 + cloud * 0.03;
      out[4] = 1; out[5] = 0.88 + run * 0.3 + scuff * 0.35;
    },
    // the hands' moulded shell after years of work: the colour rubbed bright where it is handled, grime sunk in the
    // low clouds, long smears, scratches through to brighter paint, chips knocked out down to the black rubber
    gloveShell(s, t, out) {
      const f = TexSynth.fbm(s, t, 6, 5, 551), g0 = TexSynth.fbm(s, t, 80, 2, 552), wear = smoothstep(0.52, 0.7, TexSynth.fbm(s, t, 10, 4, 553));
      const grime = smoothstep(0.46, 0.7, f), smear = smoothstep(0.55, 0.8, TexSynth.fbmA(s, t, 14, 4, 4, 556));
      const sc = smoothstep(0.76, 0.84, TexSynth.fbmA(s, t, 6, 110, 2, 554)) * smoothstep(0.34, 0.56, TexSynth.fbm(s, t, 7, 2, 557));
      const c0 = TexSynth.fbm(s, t, 26, 4, 555) + (f - 0.5) * 0.35, chip = smoothstep(0.742, 0.76, c0), rim = smoothstep(0.7, 0.742, c0) * (1 - chip);
      let g = 0.74 + wear * 0.13 + (g0 - 0.5) * 0.1; g *= (1 - grime * 0.42) * (1 - smear * 0.24); g = g + sc * 0.24 + rim * 0.12; g = lerp(g, 0.16, chip);
      out[0] = g; out[1] = g * lerp(1, 0.96, grime); out[2] = g * lerp(1, 0.88, grime);
      out[3] = 0.5 + g0 * 0.05 - sc * 0.05 - chip * 0.13 + wear * 0.02; out[4] = 1; out[5] = 0.98 + grime * 0.38 - wear * 0.3 - sc * 0.1 + chip * 0.2;
    },
    // power-floated concrete: cloudy, stained, drag marks, no stones and no cracks
    slab(s, t, out) {
      const c = TexSynth.fbm(s, t, 4, 5, 541), g0 = TexSynth.fbm(s, t, 64, 2, 542), st = smoothstep(0.55, 0.75, TexSynth.fbm(s, t, 7, 3, 543)), drag = smoothstep(0.7, 0.9, TexSynth.fbmA(s, t, 60, 3, 2, 544));
      const g = 0.72 + c * 0.34 + (g0 - 0.5) * 0.1 - st * 0.2 - drag * 0.08;
      out[0] = g; out[1] = g; out[2] = g * 0.985; out[3] = 0.5 + c * 0.05 + g0 * 0.05; out[4] = 1; out[5] = 0.8 + c * 0.35 - st * 0.25 + drag * 0.2;
    },
    // factory brick in stretcher bond: every brick its own shade, soft joints, soot running down it, old cream paint
    // left on it in ragged patches, a few bricks spalled
    brick(s, t, out) {
      const R = 24, C = 8, v = t * R, iv = Math.floor(v), u = s * C + (iv % 2) * 0.5, iu = Math.floor(u) % C, fu = u - Math.floor(u), fv = v - iv;
      const e = Math.min(Math.min(fu, 1 - fu) * 3, fv, 1 - fv), wob = TexSynth.fbm(s, t, 48, 2, 611), joint = smoothstep(0.05 + wob * 0.05, 0.16, e);
      const id = TexSynth.latticeHash(iu, iv, R, 612), id2 = TexSynth.latticeHash(iu, iv, R, 613), grain = TexSynth.fbm(s, t, 64, 3, 614);
      const soot = smoothstep(0.42, 0.8, TexSynth.fbmA(s, t, 7, 2, 4, 615)), patch = TexSynth.fbm(s, t, 5, 5, 616) + (grain - 0.5) * 0.2, cream = smoothstep(0.6, 0.63, patch) * joint;
      const spall = id2 > 0.95 ? smoothstep(0.45, 0.6, TexSynth.fbm(s, t, 20, 2, 617)) : 0;
      let g = (0.5 + id * 0.26 + (grain - 0.5) * 0.24) * (1 - soot * 0.42) * (1 - spall * 0.3);
      let r = g * 1.04, gg = g * (0.95 - id2 * 0.08), b = g * (0.94 - id2 * 0.1);
      const m = 0.4 + wob * 0.1 - soot * 0.12; r = lerp(m * 0.86, r, joint); gg = lerp(m, gg, joint); b = lerp(m * 1.12, b, joint);
      const cp = (0.92 + (grain - 0.5) * 0.2) * (1 - soot * 0.45); r = lerp(r, cp * 0.86, cream); gg = lerp(gg, cp, cream); b = lerp(b, cp, cream);
      out[0] = r; out[1] = gg; out[2] = b;
      out[3] = 0.25 + joint * 0.4 + grain * 0.12 - spall * 0.22 + cream * 0.04; out[4] = 1; out[5] = 1 - cream * 0.2 + soot * 0.05;
    },
    // corrugated sheet: sixteen ribs a repeat, a lapped joint with its row of bolts, rust creeping down from it
    corrug(s, t, out) {
      const rib = 0.5 + 0.5 * Math.cos(s * 16 * Math.PI * 2), lap = t < 0.018 ? 1 : 0, below = 1 - t, n = TexSynth.fbm(s, t, 6, 5, 621), run = TexSynth.fbmA(s, t, 32, 2, 3, 622);
      const bolt = Math.hypot(((s * 8) % 1 - 0.5) * 2, (t - 0.035) * 32) < 0.24 ? 1 : 0, rust = smoothstep(0.5, 0.72, n * 0.55 + run * 0.35 + (below > 0.8 ? 0 : 0.1) + (t < 0.25 ? (0.25 - t) * 0.9 : 0));
      let g = 0.74 + rib * 0.16 + (n - 0.5) * 0.18; g *= lap ? 0.45 : 1; g *= 1 - bolt * 0.35;
      out[0] = lerp(g, g * 0.86, rust); out[1] = lerp(g, g * 0.5, rust); out[2] = lerp(g, g * 0.3, rust);
      out[3] = 0.2 + rib * 0.6 + bolt * 0.12 - lap * 0.12; out[4] = 1; out[5] = 0.9 + rust * 0.8;
    },
    // painted plaster: rolled paint gone chalky, tide marks where the damp came through, blisters peeled to the
    // grey render, hairline settling cracks here and there
    plaster(s, t, out) {
      const c = TexSynth.fbm(s, t, 4, 5, 631), f = TexSynth.fbm(s, t, 72, 2, 632), damp = TexSynth.fbm(s, t, 3, 4, 633), peel = TexSynth.fbm(s, t, 9, 5, 634), run = TexSynth.fbmA(s, t, 18, 2, 3, 635);
      const off = smoothstep(0.665, 0.675, peel), rim = smoothstep(0.64, 0.665, peel) * (1 - off), tide = Math.max(0, 1 - Math.abs(damp - 0.56) * 34), wet = smoothstep(0.56, 0.7, damp);
      const w = TexSynth.worley(s, t, 4, 636), hair = (1 - smoothstep(0.0, 0.012, w[1] - w[0])) * smoothstep(0.5, 0.6, c);
      let g = 0.84 + (c - 0.5) * 0.18 + (f - 0.5) * 0.07 - wet * 0.16 - tide * 0.12 - smoothstep(0.6, 0.85, run) * 0.13 + rim * 0.08; g = lerp(g, 0.5 + f * 0.12, off); g *= 1 - hair * 0.45;
      out[0] = g; out[1] = g * lerp(1, 0.965, wet); out[2] = g * lerp(lerp(1, 0.88, Math.max(wet, tide)), 1.12, off);
      out[3] = 0.55 + f * 0.05 + rim * 0.12 - off * 0.2 - hair * 0.2; out[4] = 1; out[5] = 1.02 - wet * 0.25;
    },
    // cardboard: the flutes showing faintly through the liner, scuffs, damp spots
    card(s, t, out) {
      const fl = 0.5 + 0.5 * Math.sin(t * 64 * Math.PI * 2), c = TexSynth.fbm(s, t, 5, 4, 641), fib = TexSynth.fbmA(s, t, 90, 6, 3, 642), sp = smoothstep(0.62, 0.74, TexSynth.fbm(s, t, 8, 4, 643));
      const g = (0.8 + (c - 0.5) * 0.2 + (fib - 0.5) * 0.16 + fl * 0.008) * (1 - sp * 0.26);
      out[0] = g; out[1] = g * 0.985; out[2] = g * 0.95; out[3] = 0.5 + fl * 0.01 + fib * 0.05 + (c - 0.5) * 0.3; out[4] = 1; out[5] = 1 - sp * 0.1;
    },
    // moulded plastic: almost smooth, a faint swirl from the mould, a few light scuffs; very glossy
    plastic(s, t, out) {
      const swirl = TexSynth.fbm(s, t, 3, 3, 511);
      const scuff = TexSynth.fbmA(s, t, 60, 2, 2, 512) > 0.9 ? 1 : 0;
      const g = 0.95 + swirl * 0.04 - scuff * 0.05;
      out[0] = g; out[1] = g; out[2] = g;
      out[3] = 0.5 + swirl * 0.01;
      out[4] = 1;
      out[5] = 0.7 + scuff * 0.8;
    },
    // glazed hospital wall tiles: a 6 x 6 grid of square tiles a repeat, each its own faint shade, a soft bevel
    // down into grimy grout, fine crazing in the glaze, a few chipped corners and lost tiles, damp tide stains
    wardTile(s, t, out) {
      const N = 6, u = s * N, v = t * N, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv;
      const e = Math.min(fu, 1 - fu, fv, 1 - fv);
      const grout = e < 0.035 ? 1 : 0, bevel = smoothstep(0.035, 0.12, e);
      const id = TexSynth.latticeHash(iu, iv, N, 601);
      const lost = id > 0.975 ? 1 : 0;
      const chip = !lost && e < 0.22 && TexSynth.fbm(s, t, 24, 2, 602) > 0.73 ? 1 : 0;
      const w = TexSynth.worley(s, t, 14, 603), craze = 1 - smoothstep(0.0, 0.03, w[1] - w[0]);
      const stain = TexSynth.fbm(s, t, 3, 4, 604), drip = TexSynth.fbmA(s, t, 10, 1, 3, 605);
      let g = 0.9 + (id - 0.5) * 0.14 - craze * 0.07;
      g *= 1 - Math.max(0, stain - 0.5) * 0.55 - Math.max(0, drip - 0.6) * 0.7;
      let r = g, gg = g, b = g;
      // (the grout, and the bare render where a tile has come away: a dirty warm grey under the green; a chip
      // shows the paler body of the tile)
      if (grout || lost) { r = 0.4; gg = 0.36; b = 0.3; } else if (chip) { r = g * 1.1; gg = g * 1.04; b = g * 0.95; }
      out[0] = r; out[1] = gg; out[2] = b;
      out[3] = grout || lost ? 0.12 : 0.3 + bevel * 0.55 - chip * 0.2;
      out[4] = 1;
      out[5] = grout || lost ? 2.6 : chip ? 1.8 : 0.5 + craze * 0.4 + Math.max(0, stain - 0.5);
    },
    // old chequered linoleum: 2 x 2 squares a repeat, cream and a dark green-grey, faint marbling, thin dark
    // seams, a dull grey path worn into it, scuffs and specks of dirt
    lino(s, t, out) {
      const u = s * 2, v = t * 2, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv;
      const dark = (iu + iv) % 2, seam = Math.min(fu, 1 - fu, fv, 1 - fv) < 0.007 ? 1 : 0;
      const marble = TexSynth.fbm(s, t, 6, 4, 611), wear = smoothstep(0.45, 0.78, TexSynth.fbm(s, t, 2, 3, 612));
      const scuff = TexSynth.fbmA(s, t, 40, 6, 2, 613) > 0.82 ? 1 : 0;
      const speck = TexSynth.valueNoise(s * 160, t * 160, 160, 614) > 0.94 ? 1 : 0;
      let r = dark ? 0.34 : 1.0, g = dark ? 0.45 : 0.95, b = dark ? 0.41 : 0.82;
      const mv = 0.88 + marble * 0.2; r *= mv; g *= mv; b *= mv;
      r = lerp(r, 0.6, wear * 0.45); g = lerp(g, 0.58, wear * 0.45); b = lerp(b, 0.53, wear * 0.45);
      if (scuff) { r *= 0.72; g *= 0.72; b *= 0.72; }
      if (speck || seam) { r *= 0.35; g *= 0.35; b *= 0.33; }
      out[0] = r; out[1] = g; out[2] = b;
      out[3] = 0.5 + marble * 0.05 - seam * 0.25;
      out[4] = 1;
      out[5] = 0.7 + wear * 0.6 + scuff * 0.3 + seam * 0.8;
    },
    // worn chrome and stainless: fine brushing, light scratches, dull water spots, a little pitting (no panel
    // lines: these go on small parts)
    chromeWorn(s, t, out) {
      const brushed = TexSynth.fbmA(s, t, 2, 160, 3, 621);
      const scratch = TexSynth.fbmA(s, t, 3, 140, 2, 622) > 0.86 ? 1 : 0;
      const spot = smoothstep(0.62, 0.76, TexSynth.fbm(s, t, 12, 3, 623));
      const pit = TexSynth.valueNoise(s * 128, t * 128, 128, 624) > 0.965 ? 1 : 0;
      const g = (0.84 + brushed * 0.14) * (1 - spot * 0.28) * (pit ? 0.5 : 1) + scratch * 0.08;
      out[0] = g; out[1] = g; out[2] = g;
      out[3] = 0.5 + brushed * 0.03 - pit * 0.15;
      out[4] = 1;
      out[5] = 0.7 + spot * 1.4 + pit * 1.2 - scratch * 0.2;
    },
    // old vinyl upholstery: a fine pebbled grain, a few cracked dry patches where the paler colour underneath
    // shows, shiny worn places and grime
    vinyl(s, t, out) {
      const w1 = TexSynth.worley(s, t, 48, 631), grain = clamp(w1[0] * 1.4, 0, 1);
      const w2 = TexSynth.worley(s, t, 6, 632);
      const crack = (1 - smoothstep(0.0, 0.045, w2[1] - w2[0] + (TexSynth.fbm(s, t, 20, 2, 633) - 0.5) * 0.05)) * smoothstep(0.45, 0.6, TexSynth.fbm(s, t, 3, 3, 634));
      const shine = smoothstep(0.5, 0.8, TexSynth.fbm(s, t, 4, 3, 635)), grime = TexSynth.fbm(s, t, 9, 3, 636);
      const g = (0.5 + grain * 0.1) * (1 + shine * 0.15) * (1 - Math.max(0, grime - 0.55) * 0.6);
      const c = lerp(g, 1.0, crack);
      out[0] = c; out[1] = c; out[2] = c;
      out[3] = 0.55 + grain * 0.12 - crack * 0.3;
      out[4] = 1;
      out[5] = 0.9 - shine * 0.45 + crack * 1.0;
    },
    // his face: white porcelain that has been through a fire. One picture laid flat over the whole plate from in front (x, y:
    // where on the face; his live eye is at +x): soot and brown dirt over ALL of it in one soft cloud, near black at the
    // temple beside the live eye, brown over the brow, thinning to dirty grey and the white of the glaze on the far side and
    // under the nose, mottled and peppered all over. The teeth stay the palest thing on him, each one drawn: dark between
    // them, the gum coming down in points, brown at the root, a smear or two
    scorched(s, t, out) {
      const Z = TexSynth, x = (s < 0.5 ? s : s - 1) / 1.13, y = (t < 0.5 ? t : t - 1) / 1.13, ax = Math.abs(x), rr = Math.hypot(x, y * 0.98);
      const big = Z.fbm(s, t, 4, 5, 644) - 0.5, mid = Z.fbm(s, t, 13, 4, 645) - 0.5, grit = Z.fbm(s, t, 64, 3, 646) - 0.5, dust = Z.valueNoise(s * 256, t * 256, 256, 647) - 0.5, pep = Z.fbm(s, t, 56, 3, 650);
      const blob = (cx, cy, rx, ry, a, b) => 1 - smoothstep(a, b, Math.hypot((x - cx) / rx, (y - cy) / ry) + mid * 0.35);
      const sock = Math.max(blob(0.144, 0.11, 0.116, 0.152, 0.95, 1.4), blob(-0.144, 0.11, 0.116, 0.152, 0.95, 1.2) * 0.6);
      // the line of the upper lip: below it are the teeth; round the bottom of them his lower lip
      const lip = ax < 0.165 ? -0.116 : ax < 0.265 ? lerp(-0.108, -0.043, (ax - 0.165) / 0.1) : lerp(-0.043, 0.07, clamp((ax - 0.265) / 0.07, 0, 1)), teeth = (1 - smoothstep(lip - 0.006, lip, y)) * (1 - smoothstep(0.332, 0.339, rr)), chin = smoothstep(0.332, 0.342, rr) * (1 - smoothstep(-0.12, 0.16, y));
      let d = 0.53 + big * 1.15 + mid * 0.95 + 0.26 * smoothstep(-0.25, 0.42, x * 0.9 + y * 0.45);
      d += blob(0.31, 0.13, 0.13, 0.24, 0.2, 1.3) * 0.5 + blob(0.09, 0.32, 0.28, 0.085, 0.2, 1.6) * 0.27 + sock * 0.15 + smoothstep(0.335, 0.39, rr) * (1 - chin) * 0.14;
      d -= blob(-0.3, 0.06, 0.11, 0.24, 0.2, 1.7) * 0.3 + blob(-0.22, 0.23, 0.09, 0.08, 0.3, 1.6) * 0.34 + blob(-0.02, -0.06, 0.2, 0.06, 0.2, 1.7) * 0.3 + blob(-0.15, 0.31, 0.1, 0.05, 0.1, 1.7) * 0.18;
      d = lerp(d, 0.36 + big * 0.9 + mid * 0.7 + 0.24 * smoothstep(-0.02, 0.3, x), chin);
      // one dirty ramp, no edges in it: glaze, smoke, brown, char
      const h = clamp(d + grit * 0.26 + dust * 0.06, 0, 1.1), a1 = smoothstep(0.06, 0.48, h), a2 = smoothstep(0.38, 0.8, h), a3 = smoothstep(0.7, 1.02, h);
      let r = 0.9, g = 0.895, b = 0.9; const mix = (k, R, G, B) => { r = lerp(r, R, k); g = lerp(g, G, k); b = lerp(b, B, k); };
      mix(a1 * 0.9, 0.35, 0.318, 0.305); mix(a2 * 0.94, 0.135, 0.083, 0.06); mix(a3 * 0.92, 0.03, 0.025, 0.023);
      // (soot in the pores)
      const sp = smoothstep(0.54, 0.86, pep + mid * 0.3); mix(sp * 0.62 * (1 - teeth), 0.05, 0.04, 0.036);
      if (teeth > 0) {
        // which tooth: the upper row by where it stands (sp_mask, 19_sculpt.js), the lower one by its angle
        const E = [0, 0.063, 0.122, 0.178, 0.2275, 0.2685, 0.3015, 0.34], B0 = [-0.276, -0.264, -0.244, -0.216, -0.18, -0.13, -0.075], T0 = [-0.128, -0.128, -0.122, -0.099, -0.072, -0.041, -0.002];
        let q = 0; while (q < 6 && ax > E[q + 1]) q++;
        const low = smoothstep(B0[q] + 0.004, B0[q] - 0.006, y), f = (Math.atan2(x, -y) + 1.12) / 0.1495, fr = f - Math.round(f), u = clamp((ax - E[q]) / (E[q + 1] - E[q]), 0, 1) * 2 - 1;
        const gap = lerp(1 - smoothstep(0.0012, 0.0062, Math.min(ax - E[q], E[q + 1] - ax)), 1 - smoothstep(0.002, 0.008, (0.5 - Math.abs(fr)) * 0.0475), low), gum = Math.max((1 - low) * smoothstep(-0.0045, 0.0025, y - T0[q] + 0.02 * u * u * u * u), low * smoothstep(0.318, 0.324, rr + 0.05 * fr * fr));
        const root = lerp(1 - smoothstep(0.0, 0.05, T0[q] - y), smoothstep(0.27, 0.32, rr), low), own = hash1(q + (x > 0 ? 9 : 0) + Math.round(f) * low), run = Z.fbmA(s, t, 90, 9, 2, 652) - 0.5;
        const st = clamp(smoothstep(0.16, 0.42, big + mid * 0.9 + 0.1) * 0.5 + root * 0.4 + (own > 0.72 ? 0.2 : 0) + smoothstep(0.16, 0.34, x) * 0.14 + run * 0.35 + grit * 0.25, 0, 1), sm = smoothstep(0.6, 0.86, pep) * 0.4 + blob(0.03, -0.235, 0.05, 0.05, 0.2, 1.3) * smoothstep(0.0, 0.25, mid + grit * 0.5) * 0.38;
        mix(teeth, lerp(0.95, 0.4, st) * (1 - sm), lerp(0.935, 0.315, st) * (1 - sm), lerp(0.88, 0.245, st) * (1 - sm));
        mix(teeth * gum, 0.42 + mid * 0.35, 0.15 + mid * 0.16, 0.155 + mid * 0.16); mix(teeth * gap * 0.94 * (1 - gum * 0.5), 0.028, 0.014, 0.012);
      }
      const v = 0.96 + (grit * 0.55 + mid * 0.5) * (1 - teeth * 0.8) + dust * 0.12; out[0] = r * v; out[1] = g * v; out[2] = b * v;
      out[3] = 0.5 + grit * 0.1 * (1 - teeth * 0.9) - sp * 0.05 * (1 - teeth);
      out[4] = 1;
      out[5] = 0.62 + a2 * 0.4 + a3 * 0.1 - teeth * 0.28;
    },
    // blue paint laid thick on leather and cloth: crazed all over, flaked off in scabs to the brown under it, scuffed pale
    jesterBlue(s, t, out) {
      const F = TexSynth, big = F.fbm(s, t, 4, 4, 741), gr = F.fbm(s, t, 30, 3, 742), w = F.worley(s, t, 15, 743), w2 = F.worley(s, t, 5, 744), run = F.fbmA(s, t, 16, 3, 3, 745);
      const e = w[1] - w[0], crack = (1 - smoothstep(0, 0.045, e)) * smoothstep(0.42, 0.68, big + (gr - 0.5) * 0.4) * 0.8, fold = (1 - smoothstep(0, 0.03, w2[1] - w2[0])) * smoothstep(0.55, 0.8, big) * 0.3, fl = smoothstep(0.615, 0.655, F.fbm(s, t, 7, 5, 746) + (e < 0.14 ? 0.05 : 0)), sc = smoothstep(0.6, 0.8, run) * 0.4, soot = smoothstep(0.5, 0.78, F.fbm(s, t, 3, 3, 747));
      let r = 0.05, g = 0.165, b = 0.32; const k = 0.62 + big * 0.7; r *= k; g *= k; b *= k; const mix = (q, R, G, B) => { r = lerp(r, R, q); g = lerp(g, G, q); b = lerp(b, B, q); };
      mix(sc, 0.3, 0.34, 0.36); mix(fl, 0.13 + gr * 0.06, 0.075 + gr * 0.03, 0.045); mix(Math.max(crack, fold), 0.03, 0.025, 0.022); mix(soot * 0.75, 0.025, 0.024, 0.026);
      const v = 0.8 + gr * 0.4; out[0] = r * v; out[1] = g * v; out[2] = b * v; out[3] = 0.6 - fl * 0.2 - crack * 0.35 - fold * 0.2 + gr * 0.12; out[4] = 1; out[5] = 0.8 + fl * 0.35 + soot * 0.3 - sc * 0.4;
    },
    // his legs: red-brown primer over cast iron, chipped to black metal, bleeding orange, greasy
    spiderIron(s, t, out) {
      const F = TexSynth, big = F.fbm(s, t, 4, 4, 751), gr = F.fbm(s, t, 34, 3, 752), ch = F.fbm(s, t, 9, 5, 753), run = F.fbmA(s, t, 24, 3, 3, 754), rs = F.fbm(s, t, 6, 4, 755);
      const chip = smoothstep(0.52, 0.56, ch), rust = smoothstep(0.5, 0.72, rs) * (0.5 + gr), gre = smoothstep(0.52, 0.75, run) * 0.8, dark = smoothstep(0.55, 0.3, big) * 0.6;
      let r = 0.24, g = 0.085, b = 0.055; const mix = (q, R, G, B) => { r = lerp(r, R, q); g = lerp(g, G, q); b = lerp(b, B, q); };
      mix(chip, 0.075, 0.07, 0.07); mix(clamp(rust, 0, 1) * 0.75, 0.36, 0.13, 0.04); mix(gre, 0.028, 0.024, 0.022); mix(dark, 0.03, 0.026, 0.026);
      const sc = F.valueNoise(s * 20, t * 220, 20, 756) > 0.93 && chip > 0.5 ? 0.35 : 0; mix(sc, 0.5, 0.48, 0.46);
      const v = 0.75 + gr * 0.5; out[0] = r * v; out[1] = g * v; out[2] = b * v; out[3] = 0.62 - chip * 0.16 + gr * 0.16 + rust * 0.1; out[4] = 1; out[5] = 0.95 - chip * 0.3 - gre * 0.35 + rust * 0.7;
    },
    // his iron: charcoal paint over cast metal, worn to grey on the high places, chipped bright, oily, a little rust
    machIron(s, t, out) {
      const F = TexSynth, big = F.fbm(s, t, 4, 4, 781), gr = F.fbm(s, t, 36, 3, 782), ch = F.fbm(s, t, 11, 5, 783), run = F.fbmA(s, t, 22, 3, 3, 784), rs = F.fbm(s, t, 7, 4, 785);
      const wear = smoothstep(0.52, 0.72, big) * 0.6, chip = smoothstep(0.62, 0.65, ch), rust = smoothstep(0.62, 0.78, rs) * (0.4 + gr), oil = smoothstep(0.55, 0.78, run) * 0.75;
      let r = 0.115, g = 0.12, b = 0.13; const mix = (q, R, G, B) => { r = lerp(r, R, q); g = lerp(g, G, q); b = lerp(b, B, q); };
      mix(wear, 0.24, 0.245, 0.255); mix(chip * 0.8, 0.42, 0.41, 0.4); mix(clamp(rust, 0, 1) * 0.75, 0.2, 0.075, 0.032); mix(smoothstep(0.5, 0.7, F.fbm(s, t, 3, 4, 787)) * 0.6, 0.15, 0.072, 0.036); mix(oil, 0.03, 0.028, 0.028); mix(smoothstep(0.52, 0.74, F.fbm(s, t, 5, 5, 788)) * 0.75, 0.028, 0.025, 0.024);
      const sc = F.valueNoise(s * 20, t * 220, 20, 786) > 0.94 ? 0.35 : 0; mix(sc, 0.5, 0.49, 0.48);
      const v = 0.78 + gr * 0.44; out[0] = r * v; out[1] = g * v; out[2] = b * v; out[3] = 0.6 - chip * 0.14 + gr * 0.12 + rust * 0.08; out[4] = 1; out[5] = 0.95 - chip * 0.25 - oil * 0.35 + rust * 0.6;
    },
    // cloth that has been through the fire, whatever colour it was: brown filth in the folds, the weave worn pale on the
    // ridges, fine cracks where it has baked hard, and black where it burned, with a rim of ash
    charRag(s, t, out) {
      const F = TexSynth, wv = Math.sin(s * 6.2832 * 58) * Math.sin(t * 6.2832 * 58) * 0.5 + 0.5, wr = F.fbmA(s, t, 5, 11, 4, 791), rid = 1 - Math.abs(wr * 2 - 1), big = F.fbm(s, t, 3, 4, 792), gr = F.fbm(s, t, 30, 3, 793), bn = F.fbm(s, t, 4, 5, 794) + (gr - 0.5) * 0.16, w = F.worley(s, t, 11, 795);
      const filth = smoothstep(0.3, 0.6, F.fbm(s, t, 6, 5, 796)), char = smoothstep(0.515, 0.6, bn), ash = smoothstep(0.47, 0.52, bn) * (1 - char), ck = (1 - smoothstep(0, 0.03, w[1] - w[0])) * smoothstep(0.38, 0.55, big), pale = smoothstep(0.84, 0.97, rid) * (1 - filth * 0.7), sp = F.valueNoise(s * 96, t * 96, 96, 797) > 0.95 ? 0.6 : 0;
      const k = (0.26 + rid * 0.46) * (0.5 + big * 0.6) * (0.84 + wv * 0.16); let r = k * 1.02, g = k, b = k * 0.96; const mix = (q, R, G, B) => { r = lerp(r, R, q); g = lerp(g, G, q); b = lerp(b, B, q); };
      r *= 1 - filth * 0.42; g *= 1 - filth * 0.58; b *= 1 - filth * 0.7; mix(pale * 0.45, 0.95, 0.9, 0.82); mix(ash * 0.5, 0.42, 0.33, 0.25); mix(char * 0.93, 0.05, 0.042, 0.038); mix(Math.max(ck * 0.8, sp), 0.04, 0.032, 0.028); if (char > 0.5) { const q = gr > 0.62 ? 0.5 : 0; mix(q, 0.14, 0.12, 0.11); }
      out[0] = Math.min(1, r); out[1] = Math.min(1, g); out[2] = Math.min(1, b); out[3] = rid * 0.62 + wv * 0.08 + gr * 0.16 - ck * 0.22 - char * 0.12; out[4] = 1; out[5] = 1.05 - pale * 0.3 - ck * 0.1;
    },
    // plush that has melted and set: folds like the bark of a tree, black down in the cracks, ash on the tops of them, and
    // raw where it came away
    barkSkin(s, t, out) {
      const F = TexSynth, a = F.fbmA(s, t, 4, 9, 5, 831), b = F.fbmA(s, t, 9, 5, 4, 832), big = F.fbm(s, t, 3, 4, 833), gr = F.fbm(s, t, 40, 3, 834), r1 = 1 - Math.abs(a * 2 - 1), r2 = 1 - Math.abs(b * 2 - 1), fold = r1 * 0.62 + r2 * 0.38, w = F.worley(s, t, 9, 835);
      const ck = smoothstep(0.84, 0.97, r1) * 0.9 + smoothstep(0.88, 0.98, r2) * 0.6 + (1 - smoothstep(0, 0.05, w[1] - w[0])) * 0.45, hi = smoothstep(0.66, 0.36, fold), raw = smoothstep(0.5, 0.64, big) * 0.75, moss = smoothstep(0.5, 0.36, big);
      let r = 0.215, g = 0.19, l = 0.16; const mix = (q, R, G, B) => { r = lerp(r, R, q); g = lerp(g, G, q); l = lerp(l, B, q); };
      mix(hi * 0.8, 0.44, 0.4, 0.33); mix(moss * 0.3, 0.2, 0.195, 0.15); mix(raw, 0.36, 0.16, 0.13); mix(raw * hi * 0.5, 0.55, 0.29, 0.24); mix(Math.min(1, ck), 0.022, 0.018, 0.016); mix(smoothstep(0.6, 0.72, gr) * 0.5, 0.05, 0.043, 0.038);
      const v = 0.78 + gr * 0.44; out[0] = Math.min(1, r * v); out[1] = Math.min(1, g * v); out[2] = Math.min(1, l * v); out[3] = 0.8 - Math.min(1, ck) * 0.55 - fold * 0.3 + gr * 0.12; out[4] = 1; out[5] = 1.02 - raw * 0.12 + ck * 0.05;
    },
    // his ribs and forearms: bone gone the colour of smoke, black in the cracks, scorched in patches
    charBone(s, t, out) {
      TexSynth.recipes.oldBone(s, t, out); const F = TexSynth, bn = F.fbm(s, t, 4, 5, 801) + (F.fbm(s, t, 32, 2, 802) - 0.5) * 0.14, brown = smoothstep(0.42, 0.6, bn), char = smoothstep(0.59, 0.68, bn), run = smoothstep(0.55, 0.8, F.fbmA(s, t, 20, 3, 3, 803)); let [r, g, b] = out; const mix = (q, R, G, B) => { r = lerp(r, R, q); g = lerp(g, G, q); b = lerp(b, B, q); };
      mix(0.3, 0.4, 0.32, 0.23); mix(brown * 0.75, 0.3, 0.19, 0.1); mix(run * 0.55, 0.16, 0.1, 0.06); mix(char * 0.9, 0.05, 0.042, 0.036); out[0] = r; out[1] = g; out[2] = b; out[3] -= char * 0.06; out[5] = 0.85 + char * 0.35;
    },
    // red paint on iron, cooked: blistered off to the metal, rust under the edges, soot over all of it
    charPlate(s, t, out) {
      const F = TexSynth, big = F.fbm(s, t, 4, 5, 811), gr = F.fbm(s, t, 34, 3, 812), pe = big + (gr - 0.5) * 0.2, off = smoothstep(0.55, 0.575, pe), rim = smoothstep(0.5, 0.55, pe) * (1 - off), soot = smoothstep(0.42, 0.72, F.fbm(s, t, 5, 4, 813)), run = smoothstep(0.55, 0.8, F.fbmA(s, t, 18, 3, 3, 814)), w = F.worley(s, t, 9, 815), ck = (1 - smoothstep(0, 0.02, w[1] - w[0])) * (1 - off), sc = F.valueNoise(s * 16, t * 190, 16, 816) > 0.95 ? 1 : 0;
      let r = 0.27, g = 0.045, b = 0.034; const mix = (q, R, G, B) => { r = lerp(r, R, q); g = lerp(g, G, q); b = lerp(b, B, q); }; mix(rim * 0.8, 0.13, 0.05, 0.022); mix(off, 0.075, 0.066, 0.064); mix(off * smoothstep(0.5, 0.7, gr) * 0.8, 0.17, 0.065, 0.025); mix(ck * 0.7, 0.05, 0.02, 0.016); mix(run * 0.5, 0.06, 0.03, 0.02); mix(sc * 0.5, 0.36, 0.33, 0.3); mix(soot * 0.72, 0.032, 0.027, 0.025);
      const v = 0.8 + gr * 0.4; out[0] = r * v; out[1] = g * v; out[2] = b * v; out[3] = 0.6 - off * 0.16 + rim * 0.06 - ck * 0.12 + gr * 0.1; out[4] = 1; out[5] = 0.9 + soot * 0.4 + rim * 0.3 - sc * 0.3;
    },
    // old cloth that has been rained on, burnt and slept in: wrinkles, a coarse weave, shiny grease on the high places
    oldRag(s, t, out) {
      const F = TexSynth, wv = Math.sin(s * 6.2832 * 58) * Math.sin(t * 6.2832 * 58) * 0.5 + 0.5, wr = F.fbmA(s, t, 5, 11, 4, 761), big = F.fbm(s, t, 3, 4, 762), gr = F.fbm(s, t, 28, 3, 763), rid = 1 - Math.abs(wr * 2 - 1), soot = smoothstep(0.48, 0.72, F.fbm(s, t, 5, 4, 764));
      let k = (0.3 + rid * 0.62) * (0.5 + big * 0.75) * (0.82 + wv * 0.18); const pale = smoothstep(0.82, 0.97, rid) * 0.35; k = lerp(k, 1.1, pale) * (1 - soot * 0.72);
      out[0] = Math.min(1, k * 1.05); out[1] = Math.min(1, k); out[2] = Math.min(1, k * 0.96); out[3] = rid * 0.7 + wv * 0.08 + gr * 0.14; out[4] = 1; out[5] = 1.05 - pale * 0.9 + soot * 0.1;
    },
    oldBone(s, t, out) {
      const F = TexSynth, g1 = F.fbmA(s, t, 6, 26, 4, 771), big = F.fbm(s, t, 4, 4, 772), pit = F.fbm(s, t, 34, 2, 773), w = F.worley(s, t, 7, 774), ck = (1 - smoothstep(0, 0.035, w[1] - w[0])) * smoothstep(0.4, 0.6, big), dirt = smoothstep(0.5, 0.74, F.fbm(s, t, 7, 5, 775)), p = pit > 0.72 ? 1 : 0;
      let r = 0.78 + g1 * 0.4, g = 0.74 + g1 * 0.38, b = 0.66 + g1 * 0.36; const mix = (q, R, G, B) => { r = lerp(r, R, q); g = lerp(g, G, q); b = lerp(b, B, q); }; mix(dirt * 0.78, 0.22, 0.13, 0.08); mix(Math.max(ck, p * 0.6), 0.08, 0.05, 0.035); mix(smoothstep(0.6, 0.35, big) * 0.5, 0.3, 0.2, 0.14);
      out[0] = Math.min(1, r); out[1] = Math.min(1, g); out[2] = Math.min(1, b); out[3] = 0.6 + g1 * 0.2 - ck * 0.4 - p * 0.2; out[4] = 1; out[5] = 0.8 + dirt * 0.5;
    },
    // Posie's face, painted: half a metre a repeat, the middle of her head at the middle of it (0, 0 is the wrap)
    dollSkin(s, t, out) {
      const x = (s > 0.5 ? s - 1 : s) * 0.5, y = (t > 0.5 ? t - 1 : t) * 0.5, F = TexSynth, cl = F.fbm(s, t, 4, 4, 701), gr = F.fbm(s, t, 26, 3, 702);
      let r = 0.86, g = 0.84, b = 0.83; const mix = (k, R, G, B) => { r = lerp(r, R, k); g = lerp(g, G, k); b = lerp(b, B, k); }, spot = (px, py, a, c) => Math.max(0, 1 - Math.hypot((x - px) / a, (y - py) / c));
      // old grime in the glaze, darker toward the crown and the jaw
      mix(smoothstep(0.36, 0.7, cl) * 0.62, 0.5, 0.43, 0.39); mix(smoothstep(0.5, 0.75, F.fbm(s, t, 9, 4, 706)) * 0.4, 0.34, 0.27, 0.24); mix(smoothstep(0.07, 0.22, y) * (0.3 + cl * 0.6), 0.42, 0.34, 0.31); mix(smoothstep(-0.15, -0.23, y) * 0.45, 0.45, 0.35, 0.31);
      // blush, the raw red round the good eye, the shadow under the other
      mix(Math.min(1, spot(-0.14, -0.115, 0.075, 0.055) * 1.3) * 0.5, 0.85, 0.36, 0.32); mix(spot(0, -0.12, 0.05, 0.035) * 0.55, 0.8, 0.4, 0.36);
      const e = Math.hypot((x + 0.1) / 1.0, (y + 0.055) / 0.96), e2 = Math.hypot(x - 0.1, y + 0.055); mix(smoothstep(0.088, 0.05, e) * 0.72, 0.6, 0.2, 0.16); mix(smoothstep(0.062, 0.05, e) * 0.6, 0.3, 0.09, 0.08); mix(smoothstep(0.1, 0.056, e2) * 0.7, 0.24, 0.16, 0.12);
      // little pits and specks, stubble of hair glued along her parting
      const pit = F.valueNoise(s * 128, t * 128, 128, 703) > 0.955 && gr > 0.46 ? 1 : 0; if (pit) mix(0.7, 0.14, 0.09, 0.08);
      const st = smoothstep(0.1, 0.2, y - x * 0.4) * (F.valueNoise(s * 180, t * 70, 90, 704) > 0.55 ? 1 : 0); mix(st * 0.55, 0.2, 0.07, 0.06);
      const w = F.worley(s, t, 13, 705), cz = (1 - smoothstep(0, 0.03, w[1] - w[0])) * smoothstep(0.42, 0.6, cl); mix(cz * 0.6, 0.35, 0.12, 0.1);
      const v = 0.93 + gr * 0.14; out[0] = r * v; out[1] = g * v; out[2] = b * v; out[3] = 0.6 + gr * 0.04 - pit * 0.12 - cz * 0.1; out[4] = 1; out[5] = 0.75 + smoothstep(0.42, 0.75, cl) * 0.8 + st * 0.5;
    },
    // her hair: strand beside strand, all but black at the roots, bright red where it hangs
    dollHair(s, t, out) {
      const F = TexSynth, f = F.fbmA(s, t, 74, 5, 3, 711), c = F.fbmA(s, t, 13, 4, 3, 712), hi = smoothstep(0.58, 0.78, F.fbmA(s, t, 40, 5, 2, 713)), k = (0.18 + f * 0.95) * (0.4 + c * 1.05);
      out[0] = Math.min(1, k * (1 + hi * 0.3)); out[1] = k * (0.72 + hi * 1.0); out[2] = k * (0.75 + hi * 0.5); out[3] = f * 0.8 + c * 0.2; out[4] = 1; out[5] = 1.15 - hi * 0.45;
    },
    // the cloak: coarse tarpaulin-heavy wool, faded in big patches, dusty, worn pale on the folds, a little moth
    dollCloth(s, t, out) {
      const F = TexSynth, wv = F.valueNoise(s * 128, t * 128, 128, 725), big = F.fbm(s, t, 3, 4, 721), brush = F.fbmA(s, t, 5, 14, 4, 722), dust = F.fbm(s, t, 9, 4, 723);
      const k = (0.86 + wv * 0.14) * (0.38 + big * 0.62) * (0.66 + brush * 0.62) * 1.25, d = smoothstep(0.54, 0.82, dust) * 0.22, wear = smoothstep(0.6, 0.82, brush) * 0.18, dark = smoothstep(0.44, 0.24, big) * 0.55;
      let r = k, g = k, b = k; r = lerp(r, 0.95, wear + d * 0.8); g = lerp(g, 0.78, wear + d * 0.7); b = lerp(b, 0.62, wear + d * 0.55); r *= 1 - dark; g *= 1 - dark; b *= 1 - dark;
      out[0] = Math.min(1, r); out[1] = Math.min(1, g); out[2] = Math.min(1, b); out[3] = wv * 0.08 + brush * 0.5 + big * 0.3; out[4] = 1; out[5] = 1.0;
    },
    // the skirt: pleats, washed-out stripes, brown runs down it, and the dirt that has climbed up from the hem. One
    // repeat is 0.45 m: t runs up it from the floor, s across it from its middle
    dollDress(s, t, out) {
      const F = TexSynth, x = (s > 0.5 ? s - 1 : s) * 0.4545, y = t * 0.4545, wv = Math.sin(s * 6.2832 * 80) * Math.sin(t * 6.2832 * 80) * 0.5 + 0.5, pl = F.fbmA(s, t, 30, 2, 3, 731), cl = F.fbm(s, t, 5, 4, 732), rag = F.fbmA(s, t, 34, 3, 3, 733);
      let r = 0.66, g = 0.65, b = 0.63; const mix = (k, R, G, B) => { r = lerp(r, R, k); g = lerp(g, G, k); b = lerp(b, B, k); };
      const sp = 0.5 + 0.5 * Math.sin(s * 6.2832 * 16); mix(smoothstep(0.55, 0.75, sp) * 0.5, 0.66, 0.44, 0.42); mix(smoothstep(0.4, 0.75, pl) * 0.45, 0.45, 0.41, 0.38); mix(smoothstep(0.45, 0.72, cl) * 0.45, 0.5, 0.42, 0.33);
      // brown runs from the waist
      for (const [px, y0, w] of [[0.052, 0.13, 0.013], [0.03, 0.2, 0.009], [-0.035, 0.16, 0.008], [-0.06, 0.09, 0.011], [0.12, 0.15, 0.012], [-0.13, 0.18, 0.01]]) { const d = Math.abs(x - px - Math.sin(y * 60 + px * 90) * 0.003) / w; mix(clamp(1.35 - d, 0, 1) * smoothstep(y0 - 0.02, y0 + 0.03, y + (rag - 0.5) * 0.05) * 0.72, 0.31, 0.13, 0.09); }
      for (const [px, py, q] of [[0.018, 0.255, 0.012], [-0.075, 0.24, 0.009], [0.085, 0.21, 0.01]]) mix(clamp(1.6 - Math.hypot(x - px, (y - py) * 0.6) / q, 0, 1) * 0.6, 0.33, 0.16, 0.11);
      // the hem's dirt
      const h = y + (rag - 0.5) * 0.11 + (cl - 0.5) * 0.04; mix(smoothstep(0.27, 0.15, h) * 0.82, 0.24, 0.23, 0.22); mix(smoothstep(0.17, 0.1, h) * 0.88, 0.07, 0.066, 0.066);
      const v = 0.86 + wv * 0.16; out[0] = r * v; out[1] = g * v; out[2] = b * v; out[3] = pl * 0.55 + wv * 0.18; out[4] = 1; out[5] = 1.0;
    },
    rubber(s, t, out) {
      const n = TexSynth.fbm(s, t, 32, 3, 121);
      const g = 0.8 + n * 0.2;
      out[0] = g; out[1] = g; out[2] = g;
      out[3] = n * 0.4;
      out[4] = 1;
      out[5] = 1;
    }
  },

  // Material index -> recipe name and normal strength. Order matches MATERIALS.
  layerPlan: [
    ['concrete', 3.0], ['rustIron', 4.0], ['hazard', 2.0], ['grating', 6.0], ['porcelainAged', 3.5], ['furMatted', 6.5],
    ['furMatted', 6.5], ['steelGrime', 2.5], ['glove', 3.0], ['glove', 3.0], ['cable', 3.0], ['wood', 3.0],
    ['paint', 2.5], ['copper', 2.0], ['lens', 1.0], ['rubber', 1.5],
    ['furShag', 5.0], ['clothRot', 3.5], ['glass', 0.5], ['furMatted', 5.0], ['furMatted', 4.5], ['clothRot', 3.5], ['lining', 3.0], ['clothRot', 3.0], ['clothRot', 3.0], ['gelBlobs', 4.0], ['furMatted', 4.5], ['clothRot', 3.0], ['furShag', 6.0],
    ['paintedMetal', 1.2], ['plastic', 0.6], ['clothRot', 2.5], ['furMatted', 3.5], ['paintedMetal', 1.0],
    ['concrete', 5.0], ['rubber', 0.5],
    ['paint', 2.5], ['paint', 2.5], ['paint', 2.5], ['paint', 2.5], ['paint', 2.5],
    ['lens', 1.0],
    ['wardTile', 3.0], ['lino', 1.5], ['chromeWorn', 1.0], ['paintedMetal', 1.4], ['vinyl', 2.5],
    ['panel', 0.8], ['panel', 0.8], ['slab', 1.2], ['panel', 0.8], ['gloveShell', 1.1],
    ['brick', 2.6], ['corrug', 2.4], ['plaster', 1.6], ['wardTile', 1.7], ['card', 0.9],
    ['scorched', 1.1], ['dollSkin', 0.9], ['dollHair', 2.0], ['dollCloth', 1.5], ['dollDress', 1.6], ['dollHair', 2.0],
    ['jesterBlue', 2.4], ['spiderIron', 2.2], ['oldRag', 2.4], ['oldRag', 2.4], ['oldBone', 2.0],
    ['machIron', 2.0], ['charRag', 2.6], ['charRag', 2.6], ['charRag', 2.6], ['charBone', 2.2], ['copper', 2.0], ['charPlate', 2.2], ['furShag', 5.0], ['furShag', 6.0], ['plastic', 0.6], ['plastic', 0.6], ['plastic', 0.6], ['barkSkin', 5.0], ['clothRot', 3.5]
  ],
  // The same surface in another colour is one picture: only the different ones are worked out and sent to the graphics
  // chip, and each material is told which of them is its own (MATERIALS[i].layer)
  layers: [],
  plan() {
    this.layers.length = 0; const seen = new Map();
    this.layerPlan.forEach((p, i) => { const k = p[0] + '|' + p[1] + (i === 6 ? '|b' : ''); if (!seen.has(k)) { seen.set(k, this.layers.length); this.layers.push(i); } MATERIALS[i].layer = seen.get(k); });
  },

  // Synthesizes one layer into the given Uint8Array slices.
  buildLayer(layer, albedo, normal) {
    const which = this.layers[layer], N = TEX_SIZE, plan = this.layerPlan[which], recipe = this.recipes[plan[0]], strength = plan[1];
    const base = layer * N * N * 4;
    const height = new Float32Array(N * N);
    const out = new Float32Array(6);
    const seedShift = which === 6 ? 0.37 : 0; // blue fur uses a shifted domain so it differs from violet
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const s = ((x + 0.5) / N + seedShift) % 1, t = (y + 0.5) / N;
      recipe(s, t, out);
      const i = base + (y * N + x) * 4;
      albedo[i] = clamp(out[0], 0, 1) * 255; albedo[i + 1] = clamp(out[1], 0, 1) * 255; albedo[i + 2] = clamp(out[2], 0, 1) * 255;
      albedo[i + 3] = clamp(out[4], 0, 1) * 255;
      height[y * N + x] = out[3];
      normal[i + 3] = clamp(out[5] * 127.5, 0, 255);
    }
    // Sobel height -> tangent-space normal (wraps at edges for seamless tiling)
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const xm = (x + N - 1) % N, xp = (x + 1) % N, ym = (y + N - 1) % N, yp = (y + 1) % N;
      const hl = height[y * N + xm], hr = height[y * N + xp], hd = height[ym * N + x], hu = height[yp * N + x];
      const hdl = height[ym * N + xm], hdr = height[ym * N + xp], hul = height[yp * N + xm], hur = height[yp * N + xp];
      const dx = (hdr + 2 * hr + hur) - (hdl + 2 * hl + hul);
      const dy = (hul + 2 * hu + hur) - (hdl + 2 * hd + hdr);
      let nx = -dx * strength, ny = -dy * strength, nz = 1;
      const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const i = base + (y * N + x) * 4;
      normal[i] = (nx * 0.5 + 0.5) * 255; normal[i + 1] = (ny * 0.5 + 0.5) * 255; normal[i + 2] = (nz * 0.5 + 0.5) * 255;
    }
  }
};
TexSynth.plan();
