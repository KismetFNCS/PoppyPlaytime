// =====================================================================================
// CLARA TALK: what Posie, Mr. Morsel and Cherubin Clara say at the few moments that need it while Clara is with
// you in the Fabrication Line, up to the moment she springs her trap (the Belfry calls in; her monologue lives
// there). Each moment is one to three lines, said on purpose; nobody chats in between.
//   ClaraTalk.moment(name)  one short scene beat, played once per run of the stage (scene priority). Names:
//                           CASE_SEEN, FREED, KEY_WOUND, DOOR, PERCH, OVER, LEAD, TRAP (cuts off ANY line
//                           playing), CLARA_BROKEN. Returns true if it played.
//   ClaraTalk.banter(dt)    kept for callers; it says nothing (there is no idle chatter while she follows you).
//   ClaraTalk.reset()       a new run of the stage (checkpoint, restart).
//   ClaraTalk.posieHere()   whether Posie is with you (the moment uses its Posie-free lines when she is not).
// The history: Posie and Clara grew up together in SUNBEAM HOUSE, the orphans' wing under the toy floors.
// Clara was Matron's favourite - the "Guardian Angel" who told Matron which children got out of bed. Posie
// spent eleven nights in the Quiet Room because of her. Posie hates her; Clara hates Posie right back, sweetly.
// Morsel remembers the little girl who sewed his ear back on with her own hair ribbon: he likes her, and keeps
// noticing small things that are wrong with her.
// =====================================================================================
const CLARA_TALK = {
  // each moment: the lines with Posie there, and (alone) the lines to use when she is not with you
  CASE_SEEN: {
    with: [['CHERUB', '(crying, muffled through the glass) Hello? Is somebody there? Please... please don\'t leave me in here...'],
      ['THIMBLE', 'There\'s someone in that case! The plate says... "Experiment 1105. Guardian Ang—" Bud, she\'s CRYING!'],
      ['MARIGOLD', '(flat) I know that doll, Morsel. Leave her in the box.']],
    alone: [['CHERUB', '(crying, muffled through the glass) Hello? Is somebody there? Please... please don\'t leave me in here...'],
      ['THIMBLE', 'The plate says... "Experiment 1105. Guardian Ang—" Bud, she\'s CRYING. We can\'t just leave her...']]
  },
  FREED: {
    with: [['CHERUB', '(sweet as sugar) Oh, thank you, thank you! I\'m Clara. Cherubin Clara. I keep the little ones safe!'],
      ['THIMBLE', 'Little Clara from Sunbeam House? You sewed my ear back on! With your own ribbon!'],
      ['CHERUB', '(the smile does not move) ...And Posie. Still in one piece. Matron always said you wouldn\'t be.']],
    alone: [['CHERUB', '(sweet as sugar) Oh, thank you, thank you! I\'m Clara. Cherubin Clara. I keep the little ones safe!'],
      ['THIMBLE', 'Little Clara from Sunbeam House? You sewed my ear back on! With your own ribbon!'],
      ['CHERUB', 'Mister Morsel! ...Is Posie with you? (a tiny pause) No? What a shame.']]
  },
  KEY_WOUND: {
    with: [['CHERUB', '(her key spins up with a whine) Ooh! That tickles! I feel all wound up and— hee. Hee-hee—'],
      ['CHERUB_COLD', '(a different voice, flat and grown-up, for one second) Thank you.'],
      ['THIMBLE', 'Did... did anyone else hear that?']],
    alone: [['CHERUB', '(her key spins up with a whine) Ooh! That tickles! I feel all wound up and— hee. Hee-hee—'],
      ['CHERUB_COLD', '(a different voice, flat and grown-up, for one second) Thank you.'],
      ['THIMBLE', '...Starby? You heard that too.']]
  },
  DOOR: {
    with: [['CHERUB', 'There\'s a little window over the door! Send one of your hands up there and I\'ll ride it over and open it from inside!'],
      ['MARIGOLD', 'And what is in there, Clara?'],
      ['CHERUB', 'Just bells, Posie. Only bells.']],
    alone: [['CHERUB', 'There\'s a little window over the door! Send one of your hands up there and I\'ll ride it over and open it from inside!']]
  },
  PERCH: {
    with: [['CHERUB', 'Up, up! Shoot your hand at the little window and I\'ll hold on tight!'], ['THIMBLE', 'Careful, Clara...']],
    alone: [['CHERUB', 'Up, up! Shoot your hand at the little window and I\'ll hold on tight!'], ['THIMBLE', 'Careful, Clara...']]
  },
  OVER: {
    with: [['CHERUB', '(from the other side, very quick) Got it! It\'s open! Come in, come in, come IN—'], ['CHERUB', '(sweeter) ...Sorry! I\'m just so excited to help.']],
    alone: [['CHERUB', '(from the other side, very quick) Got it! It\'s open! Come in, come in, come IN—'], ['CHERUB', '(sweeter) ...Sorry! I\'m just so excited to help.']]
  },
  LEAD: {
    with: [['CHERUB', 'This way! The fuse is just through here. Mind the floor, it\'s a teeny bit... wobbly.'],
      ['MARIGOLD', 'Stop. Why does she know where the plate i—'],
      ['CHERUB', '(right over her) Hurry, hurry! Before Samuel wakes up!']],
    alone: [['CHERUB', 'This way! The fuse is just through here. Mind the floor, it\'s a teeny bit... wobbly.'],
      ['THIMBLE', 'Clara? How do you know there\'s a—'],
      ['CHERUB', '(right over him) Hurry, hurry! Before Samuel wakes up!']]
  },
  TRAP: {
    with: [['MARIGOLD', 'I KNEW it—'], ['THIMBLE', '(very small) Clara? ...I wanted to be wrong about you...']],
    alone: [['THIMBLE', '(very small) Clara? ...I wanted to be wrong about you...']]
  },
  CLARA_BROKEN: {
    with: [['MARIGOLD', '(standing over the broken doll) There. Now you\'re quiet.'], ['THIMBLE', '...She sewed my ear on, Posie. With her own ribbon...']],
    alone: [['THIMBLE', '(kneeling by the broken doll) She sewed my ear on once. With her own ribbon...']]
  }
};
const ClaraTalk = {
  said: {},
  reset() { this.said = {}; },
  // Posie is with you: on her feet behind you in the yard, riding Lovey, or near enough to talk
  posieHere() {
    const D = typeof Cast !== 'undefined' ? Cast.doll : null;
    if (!D || D.hidden) return false;
    if (typeof Rescue !== 'undefined' && Game.stage === 5) return Rescue.posie === 'FOLLOW';
    if (typeof Lovey !== 'undefined' && Lovey.carrying && Lovey.carrying()) return true;
    return D.sector >= 0 && Math.hypot(D.pos[0] - Player.body.pos[0], D.pos[2] - Player.body.pos[2]) < 16;
  },
  morselHere() { return !(typeof Cast !== 'undefined' && Cast.plush && Cast.plush.hidden); },
  // the lines of an exchange that can be said by whoever is here
  usable(lines) {
    const posie = this.posieHere(), morsel = this.morselHere();
    for (const [sp] of lines) { if (sp === 'MARIGOLD' && !posie) return false; if (sp === 'THIMBLE' && !morsel) return false; }
    return true;
  },
  moment(name, opts) {
    const M = CLARA_TALK[name];
    if (!M || name === 'FOLLOW') return false;
    if (this.said[name] && !(opts && opts.again)) return false;
    let lines = this.posieHere() ? M.with : M.alone;
    if (!this.morselHere()) lines = lines.filter(l => l[0] !== 'THIMBLE');
    if (!lines.length) return false;
    this.said[name] = true;
    if (name === 'TRAP') Dialogue.clear();
    for (let i = 0; i < lines.length; i++) Dialogue.say(lines[i][0], lines[i][1], i === 0 && name === 'TRAP' ? DLG_CUT : DLG_NONE);
    return true;
  },
  // (no idle chatter while she follows: the moments above are all anyone says)
  banter(dt) { /* intentionally silent */ }
};
