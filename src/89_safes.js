// =====================================================================================
// WALL SAFES: one escape puzzle more on each floor from A Better Place down. A steel safe bolted to a wall with a
// keypad beside it (the keypad system in src/38_puzzles.js). Its four-digit code is a word spelt in numbers: on another
// wall in the same room, in glow-ink that only Starby's blacklight [B] shows, someone wrote the key (A is 1, B is 2,
// and so on to I is 9) and a riddle with the word under it. Type the word as numbers and the safe swings open on a plush
// critter nobody has found yet (five new ones, our own designs, the same family as the other ten).
//   A Better Place   CAGE  3175   "where they kept us"
//   Production Floor FACE  6135   "what he wears"
//   Lower Lab        FADE  6145   "what the lights do"
//   The Core         DICE  4935   "how he plays"
//   Sunnyside Home   BEAD  2514   "what the doll lost"
// The walls were found on open floor with clear wall on both sides (see NAME_TAG_SPOTS for how); each is checked
// again with a ray when the level is built, and a safe whose wall is not there is left out.
// =====================================================================================
const SAFE_SPOTS = [
  { S: 1, w: [160.2, -259.0], n: [0, 1], word: 'CAGE', c: 60, riddle: 'WHERE THEY KEPT US:', clue: [155.4, -254.6], cn: [1, 0] },
  { S: 2, w: [26.0, -69.43], n: [-1, 0], word: 'FACE', c: 61, riddle: 'WHAT HE WEARS:', clue: [26.0, -66.43], cn: [-1, 0] },
  { S: 3, w: [-13.6, -127.85], n: [0, 1], word: 'FADE', c: 62, riddle: 'WHAT THE LIGHTS DO:', clue: [-16.0, -123.7], cn: [1, 0] },
  { S: 4, w: [-40.0, -299.96], n: [1, 0], word: 'DICE', c: 63, riddle: 'HOW HE PLAYS:', clue: [-40.0, -302.96], cn: [1, 0] },
  { S: 5, w: [10.0, -385.71], n: [-1, 0], word: 'BEAD', c: 64, riddle: 'WHAT THE DOLL LOST:', clue: [6.45, -390.0], cn: [0, 1] }
];
// the five new critters
PLUSH_KINDS.push(
  { name: 'WINKLE THE HEDGEHOG', body: [0.55, 0.42, 0.3], patch: [0.86, 0.74, 0.42], ears: 'round', tail: 'stub', nose: [0.2, 0.15, 0.13] },
  { name: 'BUTTONS THE LAMB', body: [0.93, 0.9, 0.84], patch: [0.55, 0.62, 0.8], ears: 'flop', tail: 'puff', nose: [0.35, 0.28, 0.3], earCol: [0.3, 0.27, 0.28] },
  { name: 'GRUB THE BADGER', body: [0.35, 0.35, 0.37], patch: [0.86, 0.72, 0.36], ears: 'round', tail: 'stub', nose: [0.15, 0.12, 0.12], earCol: [0.88, 0.86, 0.82] },
  { name: 'SPRAT THE SQUIRREL', body: [0.74, 0.38, 0.2], patch: [0.4, 0.58, 0.44], ears: 'tuft', tail: 'bush', nose: [0.2, 0.15, 0.13] },
  { name: 'COBBLE THE GOOSE', body: [0.9, 0.88, 0.82], patch: [0.74, 0.32, 0.3], ears: 'tuft', tail: 'none', extra: 'wings', nose: [0.9, 0.58, 0.2] }
);
Object.assign(PLUSH_OF, { 60: 10, 61: 11, 62: 12, 63: 13, 64: 14 });

const Safes = {
  pending: [], secrets: [],
  // the word as the keypad's code: A=1 ... I=9
  code(word) { return word.split('').map(ch => ch.charCodeAt(0) - 64).join(''); },
  build(L) {
    this.pending.length = 0; this.secrets.length = 0;
    for (const D of SAFE_SPOTS) {
      const S = D.S, [nx, nz] = D.n;
      // the wall, found again from a metre out
      const w = Puzzles.wall(D.w[0] + nx * 1.0, 1.4, D.w[1] + nz * 1.0, -nx, -nz, 2);
      if (!w || Math.abs(w.d - 1.0) > 0.25) continue;
      const ax = -nz, az = nx, wx = w.x, wz = w.z;
      const kp = { sector: S, type: 'cipher', code: this.code(D.word), open: false, wrong: 0, pos: V3.create(wx + nx * 0.05, 1.4, wz + nz * 0.05), n: V3.create(nx, 0, nz) };
      // the safe, 1.4 m along the wall: an open-fronted steel box (its door is drawn by Puzzles.submit)
      const cx = wx + ax * 1.4, cz = wz + az * 1.4;
      const box = (u0, u1, y0, y1, v0, v1) => { const xa = cx + ax * u0 + nx * v0, xb = cx + ax * u1 + nx * v1, za = cz + az * u0 + nz * v0, zb = cz + az * u1 + nz * v1; L.solid(S, Math.min(xa, xb), y0, Math.min(za, zb), Math.max(xa, xb), y1, Math.max(za, zb), MAT.steel, SURFACE.METAL); };
      box(-0.38, 0.38, 0.85, 0.9, 0, 0.42); box(-0.38, 0.38, 1.5, 1.55, 0, 0.42); box(-0.38, -0.34, 0.9, 1.5, 0, 0.42); box(0.34, 0.38, 0.9, 1.5, 0, 0.42);
      kp.safe = { pos: V3.create(cx + nx * 0.43, 1.2, cz + nz * 0.43), n: V3.create(nx, 0, nz), ang: 0 };
      const idx = Puzzles.keypads.length; Puzzles.keypads.push(kp);
      this.pending.push({ kind: 'collect', c: D.c, label: PLUSH_KINDS[PLUSH_OF[D.c]].name, sector: S, pos: [cx + nx * 0.22, 0.95, cz + nz * 0.22], lockIf: 'keypad:' + idx });
      // the clue in glow-ink: the key, the riddle, the word spaced out
      const cw = Puzzles.wall(D.clue[0] + D.cn[0] * 1.0, 1.9, D.clue[1] + D.cn[1] * 1.0, -D.cn[0], -D.cn[1], 2);
      if (cw) this.secrets.push({ sector: S, pos: [cw.x + D.cn[0] * 0.03, 1.9, cw.z + D.cn[1] * 0.03], yaw: Math.atan2(-D.cn[0], D.cn[1]), lines: ['A1  B2  C3  D4  E5', 'F6  G7  H8  I9', D.riddle, D.word.split('').join('   ')] });
    }
  },
  // the rewards and the clues go in last of all, with the pickups and hidden ink made from them
  add() { for (const p of this.pending) PICKUP_SPOTS.push(p); for (const s of this.secrets) UV_SECRETS.push(s); this.pending.length = 0; this.secrets.length = 0; }
};
(() => {
  const place = Puzzles.place;
  Puzzles.place = function (L) { const r = place.apply(this, arguments); Safes.build(L); return r; };
  const init = Gear.init;
  Gear.init = function () { NameTags.add(); Safes.add(); return init.apply(this, arguments); };
})();
