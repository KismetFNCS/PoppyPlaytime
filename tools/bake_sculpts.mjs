// Carves every sculpted mesh of the game once, here, and packs the results into assets/sculpts.bin, so the game
// only has to unpack them (carving them took a minute or more of every start, several on a small computer).
//
//   node tools/build.mjs && node tools/bake_sculpts.mjs && node tools/build.mjs
//
// Each mesh is filed under its recipe (SDF.key: its shapes, box, fineness and the carving code itself), so a sculpt
// changed since the last bake is simply carved by the game until this is run again; only meshes that aren't in the
// file yet are carved, the rest are kept. Needs the playwright package and its Chromium.
//
// The file: raw deflate of  [u32 length of a JSON table][the table][nine streams, a byte per vertex each]. The
// table: verts, far, and for each mesh key, v vertices, g grid size, h cell size, min corner, f its first entry in
// `far`. The meshes are Surface Nets - one vertex to a cell, one face to a crossed grid edge - so a vertex is
//   cell  how many cells after the last one (255: look in `far`, 32 bits each, at the end)
//   face  the faces written down with this cell: for the x, y and z edge 0 none, 1 or 2 which way round (base 3)
//   fx fy fz  where in the cell, in 63rds; n0 n1 its normal folded onto an octahedron, 0 to 255 (all as differences
//   from the vertex before);   mat  its material + 1
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), FILE = join(root, 'assets', 'sculpts.bin');
const STREAMS = ['cell', 'face', 'fx', 'fy', 'fz', 'n0', 'n1', 'mat'];

// in the page: carve one sculpt, hand back whatever it asked SDF.mesh for that isn't in `have`
function carve([name, have]) {
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
  const known = new Set(have), out = [], keys = [];
  SDF.baked = null; SDF.rec = [];
  // (what is filed already is not carved again: an empty mesh stands in for it)
  const mesh = SDF.mesh;
  SDF.key([], [0, 0, 0], [0, 0, 0], 0);   // (the carving code is read before it is wrapped)
  SDF.mesh = function (n, a, b, r) { const k = this.key(n, a, b, r); keys.push(k); return known.has(k) ? { vertices: new Float32Array(7), indices: new Uint16Array(3) } : mesh.call(this, n, a, b, r); };
  try { for (const q of SCULPTS[name].toString().matchAll(/PRIM\.(\w+)/g)) if (!PRIM[q[1]]) PRIM[q[1]] = { vertices: new Float32Array(7), indices: new Uint16Array(3) }; SCULPTS[name](); } finally { SDF.mesh = mesh; }
  for (const m of SDF.rec) {
    const N = m.cell.length, S = {}; for (const k of ['cell', 'face', 'fx', 'fy', 'fz', 'n0', 'n1', 'mat']) S[k] = new Uint8Array(N);
    const far = []; let c = -1; const last = [0, 0, 0, 0, 0];
    for (let i = 0; i < N; i++) {
      const d = m.cell[i] - c - 1; c = m.cell[i]; if (d < 255) S.cell[i] = d; else { S.cell[i] = 255; far.push(d + 1); }
      S.face[i] = m.face[i];
      ['fx', 'fy', 'fz'].forEach((k, a) => { const q = Math.round(m.frac[i * 3 + a] * 63); S[k][i] = (q - last[a]) & 63; last[a] = q; });
      let x = m.vertices[i * 7 + 3], y = m.vertices[i * 7 + 4], z = m.vertices[i * 7 + 5]; const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= l; y /= l;
      if (z < 0) { const ox = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = ox; }
      [x, y].forEach((v, a) => { const q = Math.round((v + 1) * 127.5); S['n' + a][i] = (q - last[3 + a]) & 255; last[3 + a] = q; });
      S.mat[i] = m.vertices[i * 7 + 6] + 1;
    }
    const s = {}; for (const k in S) s[k] = b64(S[k]);
    out.push({ key: m.key, v: N, g: [m.nx, m.ny, m.nz], h: m.h, min: m.min, far, s });
  }
  SDF.rec = null;
  return { keys, out };
}

const { chromium } = createRequire(import.meta.url)('playwright');
const t0 = Date.now(), have = {};
if (existsSync(FILE)) {
  const u = inflateRawSync(readFileSync(FILE)), tl = u.readUInt32LE(0), T = JSON.parse(u.subarray(4, 4 + tl)); let o = 4 + tl, v = 0;
  const S = {}; for (const k of STREAMS) { S[k] = u.subarray(o, o + T.verts); o += T.verts; }
  T.meshes.forEach((m, i) => { const s = {}; for (const k of STREAMS) s[k] = S[k].subarray(v, v + m.v); v += m.v; const e = i + 1 < T.meshes.length ? T.meshes[i + 1].f : T.far, far = []; for (let q = m.f; q < e; q++) far.push(u.readUInt32LE(o + q * 4)); have[m.key] = { ...m, far, s }; });
}
const browsers = [], open = async () => {   // (a browser each, so each has a processor to itself)
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); browsers.push(b);
  const p = await b.newPage({ viewport: { width: 160, height: 90 } }); p.setDefaultTimeout(180000);
  await p.goto(pathToFileURL(join(root, 'index.html')).href + '?nosplash', { waitUntil: 'commit' });
  await p.waitForFunction(() => typeof Loader !== 'undefined' && typeof SCULPT_ORDER !== 'undefined', null, { polling: 20 });
  await p.evaluate(() => { Loader.step = () => {}; });
  return p;
};
const pages = await Promise.all([0, 1, 2, 3].map(open)), order = await pages[0].evaluate(() => SCULPT_ORDER.slice());
const BIG = /head|chassis|gel_|mask|glove/, jobs = order.slice().sort((a, b) => BIG.test(b) - BIG.test(a)), used = {}, was = Object.keys(have); let fresh = 0;
await Promise.all(pages.map(async p => { while (jobs.length) { const n = jobs.shift(), r = await p.evaluate(carve, [n, was]); used[n] = r.keys; for (const m of r.out) if (!have[m.key]) { fresh++; for (const k of STREAMS) m.s[k] = Buffer.from(m.s[k], 'base64'); have[m.key] = m; } } }));
await Promise.all(browsers.map(b => b.close()));
const keys = [...new Set(order.flatMap(n => used[n]))], list = keys.map(k => have[k]); let far = [];
const meshes = list.map(({ s, far: q, ...m }) => { const f = far.length; far = far.concat(q); return { key: m.key, v: m.v, g: m.g, h: m.h, min: m.min, f }; });
const table = Buffer.from(JSON.stringify({ verts: list.reduce((a, m) => a + m.v, 0), far: far.length, meshes })), head = Buffer.alloc(4); head.writeUInt32LE(table.length);
const tail = Buffer.alloc(far.length * 4); far.forEach((q, i) => tail.writeUInt32LE(q, i * 4));
const raw = Buffer.concat([head, table, ...STREAMS.flatMap(k => list.map(m => m.s[k])), tail]), z = deflateRawSync(raw, { level: 9, memLevel: 9 });
writeFileSync(FILE, z);
if (process.argv.includes('--sizes')) for (const k of STREAMS) console.log(k, (deflateRawSync(Buffer.concat(list.map(m => m.s[k])), { level: 6 }).length / 1048576).toFixed(2));
console.log(order.length + ' sculpts, ' + list.length + ' meshes (' + fresh + ' new), ' + list.reduce((a, m) => a + m.v, 0) + ' vertices; ' + (raw.length / 1048576).toFixed(1) + ' MB packed to ' + (z.length / 1048576).toFixed(1) + ' MB in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
