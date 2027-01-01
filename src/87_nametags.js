// =====================================================================================
// SIDE QUEST: THE NAME TAGS. The Hollow Pines children on the missing posters (MISSING_KIDS) each wore a cardboard
// name tag on a string the day they were brought in. Eight of them are still lying about the chapter, one or two to
// a level, where each child was last seen by somebody. Pick one up ([E] TAKE THE NAME TAG) and Starby counts it;
// Posie or Mr. Morsel say a word over a few of them. Find all eight and Nora Merriweather's own tape turns up in
// your bag (VHS TAPES on the pause screen): the roll call she read out the night the children went missing.
// The tags are ordinary pickups (kind 'tag'), so checkpoints keep which ones you have.
// Colours: card #e6dcc4, band #b8281e, eyelet #a8a8a8, string #d8d0bc, ink #2a2420
// =====================================================================================
// where each tag lies: level, the child (MISSING_KIDS index), floor position (found on open floor, clear of walls)
const NAME_TAG_SPOTS = [
  [0, 4, [33.28, 0.02, -215.61]],     // the Ward: Samuel Oduya, last seen in the infirmary
  [1, 5, [160.2, 0.02, -254.6]],      // A Better Place: Ivy Calloway
  [1, 7, [174.23, 0.02, -200.79]],    // A Better Place: Nell Brannigan
  [2, 2, [23.77, 0.02, -69.43]],      // the Production Floor: Rosa Fairweather, last seen on the toy line
  [3, 6, [-13.6, 0.02, -123.7]],      // the Lower Lab: Henry Voss
  [4, 3, [-36.45, 0.02, -299.96]],    // the Core: Oliver Pike, last seen in the freight yard
  [5, 0, [-13.0, 0.02, -341.3]],      // Sunnyside Home: Tommy Ashford
  [5, 1, [-1.8, 0.02, -386.2]]        // Sunnyside Home: Mae Lindqvist, last seen in the dormitory
];
const NAME_TAG_TAPE = TAPES.length;
// Nora's roll call: the reward for finding every tag
TAPES.push({
  title: 'HOLLOW PINES - ROLL CALL', label: 'MERRIWEATHER FAMILY FILM', presenter: 'portrait', people: ['nora', 'nora', 'child', 'nora', 'nora', 'harlan'], pitch: 230,
  voices: ['NORA', 'NORA', 'CHILD', 'NORA', 'NORA', 'USHER'],
  lines: [
    '(Nora, very quietly, the camera on the table) The twenty-first of December. I am going to read the names, so that somebody has.',
    'Tommy Ashford. Mae Lindqvist. Rosa Fairweather. Oliver Pike. Samuel Oduya. Ivy Calloway. Henry Voss. Nell Brannigan.',
    '(a child, far off, on an older recording) Here! ...Here. Here, Miss Nora.',
    'Their tags came back in a box this morning. No letter. Just the tags, still on their strings. Gus says they have been moved to a better place.',
    'I made every one of those tags myself. I know whose handwriting is on them. If anybody finds this... they did not run away. Look for them.',
    '(the cold voice, close to the microphone) You should not have kept the camera, Mrs. Merriweather.'
  ],
  hijack: [
    'Eight little tags. You have been tidying up after me, Mr. Loveitz.',
    'She was right, of course. They never ran away. Nobody ever runs away from here.'
  ]
});
{ const tp = TAPES[NAME_TAG_TAPE]; tp.owner = 'founders'; tp.reveals = ['augustus', 'nora', 'child']; tp.voice = 'NORA'; }

const NameTags = {
  // a word over some of them (who, line), by child
  SAID: {
    3: [['MARIGOLD', '(a long silence) Oliver. That\'s his. That\'s his handwriting on it, not Nora\'s. He always wrote his own name.']],
    0: [['THIMBLE', 'Tommy Ashford. I knew a Tommy. He used to feed me his peas under the table.']],
    1: [['MARIGOLD', 'Mae had the bed by the window. She said the factory lights looked like a city.']]
  },
  added: false, tmp: V3.create(), tmp2: V3.create(),
  // put the tags into the level's pickups, last of all (so older saves keep their own pickups where they were)
  add() {
    if (this.added) return; this.added = true;
    for (const [S, k, p] of NAME_TAG_SPOTS) { const K = MISSING_KIDS[k]; PICKUP_SPOTS.push({ kind: 'tag', key: 'TAG:' + k, label: K[1], sector: S, pos: p }); }
  },
  all() { return Gear.pickups.filter(p => p.kind === 'tag'); },
  take(p) {
    p.taken = true; sfx('pickup'); sfx('cloth', p.pos); Pip.react('stars', 2);
    const k = +String(p.key).split(':')[1], K = MISSING_KIDS[k] || ['', p.label, 0, ''], all = this.all(), got = all.filter(q => q.taken).length;
    GrabPack.showHint('NAME TAG: ' + K[1] + ', AGE ' + K[2] + ' - last seen in ' + K[3] + '  (' + got + ' of ' + all.length + ')');
    const lines = this.SAID[k];
    if (lines) for (const [who, l] of lines) { if (who === 'THIMBLE' && Dialogue.noMorsel('ambient')) continue; Dialogue.say(who, l, DLG_BARK); }
    if (got === all.length && !Inventory.hasTape(NAME_TAG_TAPE)) {
      Inventory.keep('tapes', NAME_TAG_TAPE);
      GrabPack.showHint('ALL EIGHT NAME TAGS - a tape has turned up in your bag: HOLLOW PINES - ROLL CALL (pause screen, VHS TAPES)');
      sfx('checkpoint');
    }
  },
  // the tag on the floor: a cardboard tag with a red band and a steel eyelet, its string in a loop, turning slowly
  draw(R, p, t, bob) {
    const y = p.pos[1] + 0.06 + bob * 0.5, a = t * 0.8 + p.pos[0];
    const card = R.trs('box', MAT.porcelain, p.pos[0], y, p.pos[2], a, 0, 0.35, 0.11, 0.07, 0.005);
    if (card) { card.tint[0] = 1.12; card.tint[1] = 1.04; card.tint[2] = 0.86; }
    Cast.pt(this.tmp, p.pos, a, -0.035, 0.06 + bob * 0.5 + 0.018, 0);
    const band = R.trs('box', MAT.porcelain, this.tmp[0], this.tmp[1], this.tmp[2], a, 0, 0.35, 0.11, 0.018, 0.0062);
    if (band) { band.tint[0] = 1.35; band.tint[1] = 0.2; band.tint[2] = 0.16; }
    Cast.pt(this.tmp, p.pos, a, -0.045, 0.06 + bob * 0.5 + 0.026, 0);
    const ey = R.trs('sphereLow', MAT.steel, this.tmp[0], this.tmp[1], this.tmp[2], 0, 0, 0, 0.008, 0.008, 0.008);
    if (ey) { ey.tint[0] = ey.tint[1] = ey.tint[2] = 1.2; }
    // the string, a loop lying beside it
    for (let i = 0; i < 6; i++) {
      const u = i / 6 * Math.PI * 2, v = (i + 1) / 6 * Math.PI * 2, r = 0.05;
      V3.set(this.tmp, p.pos[0] + Math.cos(u + a) * r + Math.cos(a) * 0.09, p.pos[1] + 0.012, p.pos[2] + Math.sin(u + a) * r - Math.sin(a) * 0.09);
      const b = V3.set(this.tmp2, p.pos[0] + Math.cos(v + a) * r + Math.cos(a) * 0.09, p.pos[1] + 0.012, p.pos[2] + Math.sin(v + a) * r - Math.sin(a) * 0.09);
      const s = R.seg('cylLow', MAT.rubber, this.tmp, b, 0.0022, false); if (s) { s.tint[0] = 2.2; s.tint[1] = 2.05; s.tint[2] = 1.7; }
    }
  }
};
// the hooks: the tags go in before the pickups are made; taking one, and its prompt, are the tags' own
(() => {
  const init = Gear.init;
  Gear.init = function () { NameTags.add(); return init.apply(this, arguments); };
  const take = Gear.take;
  Gear.take = function (p) { if (p && p.kind === 'tag') { NameTags.take(p); return; } return take.apply(this, arguments); };
  const prompt = Gear.promptFor;
  Gear.promptFor = function (p) { return p && p.kind === 'tag' ? '[E] TAKE THE NAME TAG - ' + p.label : prompt.apply(this, arguments); };
})();
