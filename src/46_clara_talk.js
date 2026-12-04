// =====================================================================================
// CLARA TALK: what Posie, Mr. Morsel and Cherubin Clara say to each other while Clara is with you in the
// Fabrication Line, up to the moment she springs her trap (the Belfry calls in; her monologue lives there).
//   ClaraTalk.moment(name)  one short scene exchange, played once per run of the stage (scene priority: it cuts
//                           off any idle chatter). Names: CASE_SEEN, FREED, KEY_WOUND, DOOR, PERCH, OVER, LEAD,
//                           TRAP (cuts off ANY line playing), CLARA_BROKEN. Returns true if it played.
//   ClaraTalk.banter(dt)    call every frame while she follows you: now and then (every 25-40 s, only when nobody
//                           is talking) one of the FOLLOW exchanges plays.
//   ClaraTalk.reset()       a new run of the stage (checkpoint, restart).
//   ClaraTalk.posieHere()   whether Posie is with you (lines of hers are skipped, or swapped for Morsel-only ones,
//                           when she is not).
// The history: Posie and Clara grew up together in SUNBEAM HOUSE, the orphans' wing under the toy floors.
// Clara was Matron's favourite - the "Guardian Angel" who sat up at night and told Matron which children got
// out of bed. Posie spent eleven nights in the Quiet Room because of her; a boy called Timmy Pike was taken
// downstairs and never came back up. Posie hates her. Clara hates Posie right back, sweetly. Morsel remembers
// the little girl who sewed his ear back on with her own hair ribbon: he likes her, and keeps noticing small
// things that are wrong with her.
// =====================================================================================
const CLARA_TALK = {
  // each moment: lines with Posie in them, and (alone) the lines to use when she is not with you
  CASE_SEEN: {
    with: [['CHERUB', '(crying, muffled through the glass) Hello? Is somebody there? Please... please don\'t leave me in here...'],
      ['THIMBLE', 'There\'s someone in that case! The plate says... "Experiment 1105. Guardian Ang—" Bud, she\'s CRYING!'],
      ['MARIGOLD', '(flat) Leave her.'],
      ['THIMBLE', 'Posie!'],
      ['MARIGOLD', 'I know that doll, Morsel. Leave her in the box.']],
    alone: [['CHERUB', '(crying, muffled through the glass) Hello? Is somebody there? Please... please don\'t leave me in here...'],
      ['THIMBLE', 'There\'s someone in that case! The plate says... "Experiment 1105. Guardian Ang—" Bud, she\'s CRYING!'],
      ['THIMBLE', 'We can\'t just leave her. Can we? ...We can\'t.']]
  },
  FREED: {
    with: [['CHERUB', '(gasping, then sweet as sugar) Oh! Oh, thank you, thank you! I thought I\'d be in there forever and ever.'],
      ['CHERUB', 'I\'m Clara. Cherubin Clara. I\'m a Guardian Angel! I keep the little ones safe.'],
      ['THIMBLE', 'Clara? Little Clara from Sunbeam House? You sewed my ear back on! With your own ribbon!'],
      ['CHERUB', 'Mister Morsel! You kept it! You still have my ribbon!'],
      ['MARIGOLD', 'Hello, Clara.'],
      ['CHERUB', '(the smile does not move) ...Posie. Still in one piece. How lovely. Matron always said you wouldn\'t be.'],
      ['MARIGOLD', 'Matron said a lot of things. Usually right after you told her something.'],
      ['CHERUB', 'I only ever told the truth, Posie. It isn\'t MY fault the truth got you sent to the Quiet Ro—'],
      ['THIMBLE', 'OKAY! Okay. Everybody\'s free, everybody\'s friends. ...Right?']],
    alone: [['CHERUB', '(gasping, then sweet as sugar) Oh! Oh, thank you, thank you! I thought I\'d be in there forever and ever.'],
      ['CHERUB', 'I\'m Clara. Cherubin Clara. I\'m a Guardian Angel! I keep the little ones safe.'],
      ['THIMBLE', 'Clara? Little Clara from Sunbeam House? You sewed my ear back on! With your own ribbon!'],
      ['CHERUB', 'Mister Morsel! You kept it! ...Is Posie with you?'],
      ['THIMBLE', 'Not right now.'],
      ['CHERUB', 'Oh. (a tiny pause) What a shame.']]
  },
  KEY_WOUND: {
    with: [['CHERUB', '(her key spins up with a whine) Ooh! That tickles! I feel all wound up and— hee. Hee-hee. Hee-hee-hee—'],
      ['CHERUB_COLD', '(a different voice, flat and grown-up, for one second) Thank you.'],
      ['CHERUB', '...Hee! Sorry! Hiccups!'],
      ['THIMBLE', 'Did... did anyone else see that?'],
      ['MARIGOLD', 'I did.']],
    alone: [['CHERUB', '(her key spins up with a whine) Ooh! That tickles! I feel all wound up and— hee. Hee-hee. Hee-hee-hee—'],
      ['CHERUB_COLD', '(a different voice, flat and grown-up, for one second) Thank you.'],
      ['CHERUB', '...Hee! Sorry! Hiccups!'],
      ['THIMBLE', 'Did... did anybody else see that? ...Starby? You saw that.']]
  },
  DOOR: {
    with: [['THIMBLE', 'Locked. Course it\'s locked. The Belfry\'s always locked.'],
      ['CHERUB', 'There\'s a little window over the door! Send one of your hands up there and I\'ll ride it over and open it from inside!'],
      ['MARIGOLD', 'And what is in there, Clara?'],
      ['CHERUB', 'Just bells, Posie. Only bells.']],
    alone: [['THIMBLE', 'Locked. Course it\'s locked. The Belfry\'s always locked.'],
      ['CHERUB', 'There\'s a little window over the door! Send one of your hands up there and I\'ll ride it over and open it from inside!']]
  },
  PERCH: {
    with: [['CHERUB', 'Up, up! Shoot your hand at the little window and I\'ll hold on tight!'], ['THIMBLE', 'Careful, Clara—'], ['CHERUB', 'I\'m always careful, Mister Morsel.']],
    alone: [['CHERUB', 'Up, up! Shoot your hand at the little window and I\'ll hold on tight!'], ['THIMBLE', 'Careful, Clara—'], ['CHERUB', 'I\'m always careful, Mister Morsel.']]
  },
  OVER: {
    with: [['CHERUB', '(from the other side, very quick) Got it! It\'s open! Come in, come in, come IN—'], ['CHERUB', '(sweeter) ...Sorry! I\'m just so excited to help.'], ['MARIGOLD', 'Of course you are.']],
    alone: [['CHERUB', '(from the other side, very quick) Got it! It\'s open! Come in, come in, come IN—'], ['CHERUB', '(sweeter) ...Sorry! I\'m just so excited to help.'], ['THIMBLE', '(uneasy) ...Heh. She\'s excited.']]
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
    with: [['MARIGOLD', 'I KNEW it—'], ['THIMBLE', '(very small) Clara?'], ['THIMBLE', 'I wanted to be wrong about you...']],
    alone: [['THIMBLE', '(very small) Clara? ...Clara, what are you doing?'], ['THIMBLE', 'I wanted to be wrong about you...']]
  },
  CLARA_BROKEN: {
    with: [['MARIGOLD', '(standing over the broken doll) There. Now you\'re quiet.'], ['THIMBLE', '...She sewed my ear on, Posie. With her own ribbon.'], ['MARIGOLD', 'I know, Morsel. I know.']],
    alone: [['THIMBLE', '(kneeling by the broken doll) She sewed my ear on once. With her own ribbon...'], ['THIMBLE', '...Let\'s go, Bud.']]
  },
  // while she follows: Posie needles her, she needles back, Morsel keeps the peace and keeps noticing things
  FOLLOW: [
    [['MARIGOLD', 'Walk in front of me, Clara.'], ['CHERUB', 'Why, Posie? Don\'t you trust me?'], ['MARIGOLD', 'No.']],
    [['CHERUB', 'Mister Morsel, your stitches are coming loose. I could fix them later. I\'m ever so good with a needle.'], ['THIMBLE', 'Aw, Clara. You\'re a sweetheart.'], ['MARIGOLD', '(quietly) Morsel. Do not let her near you with a needle.']],
    [['THIMBLE', 'Clara, how long were you stuck in that case?'], ['CHERUB', 'Oh... ever so long. Days and days and days.'], ['THIMBLE', 'Funny. There wasn\'t any dust on you. Not a spe—'], ['CHERUB', 'Isn\'t that LUCKY!']],
    [['CHERUB', '(humming a lullaby; her key ticks round in time, though nobody has wound it)'], ['THIMBLE', '(whispering) Bud. Her key\'s turning. Nobody\'s touched it since...'], ['THIMBLE', '...It\'s probably fine.']],
    [['MARIGOLD', 'You still wear the crest. Sunbeam House.'], ['CHERUB', 'Of course I do. Matron gave it to me. She never gave you one, did she, Posie?'], ['MARIGOLD', 'She gave me the Quiet Room. Eleven nights. Thanks to you.'], ['CHERUB', 'You were a very naughty girl.']],
    [['THIMBLE', 'Clara, you know you never blink?'], ['CHERUB', 'Dolls don\'t need to blink, silly.'], ['THIMBLE', 'Ha! No. No, I suppose not. ...I blink, though.']],
    [['CHERUB', 'Left here. Then right, past the big press. Then the little door.'], ['MARIGOLD', 'How do you know the way, Clara?'], ['CHERUB', 'Guardian Angels always know the way, Posie. It\'s in the name.']],
    [['MARIGOLD', 'Morsel. She told on Timmy Pike for hiding a torch under his pillow. They took Timmy downstairs.'], ['THIMBLE', 'Posie, that was years ago. She was a little girl, she didn\'t—'], ['CHERUB', '(sweetly, right behind them) I can hear you, you know.']],
    [['CHERUB', 'Do you still cry when there\'s thunder, Posie?'], ['MARIGOLD', 'Do you still bite, Clara?'], ['CHERUB', '(giggling) Only naughty children.']],
    [['THIMBLE', 'She\'s alright, Posie. She\'s just... a lot.'], ['MARIGOLD', 'She is exactly what she always was. That is what frightens me.'], ['CHERUB', '(sing-song, from behind) Talking about me agaaain?']],
    [['CHERUB', 'Samuel took your fuse up into the Belfry, you know. In his mouth. Like a dog with a bone.'], ['MARIGOLD', 'And you watched him do it.'], ['CHERUB', 'From my little glass box, Posie. What else could I do?'], ['MARIGOLD', 'Scream. You were always very good at screaming.']],
    // without Posie
    [['THIMBLE', 'You and Posie used to fight over the top bunk, didn\'t you?'], ['CHERUB', 'I never fought, Mister Morsel. I just told Matron who climbed out of bed at night.'], ['THIMBLE', '...Oh.']],
    [['CHERUB', 'Mister Morsel? Do you think I\'m a good girl?'], ['THIMBLE', 'Course I do, Clara!'], ['CHERUB', 'Good. Remember that.']],
    [['THIMBLE', 'If we hear that ticking, Clara, you get behind me. Samuel sees you, and he hears you. Don\'t let anyone tell you he\'s bli—'], ['CHERUB', 'Oh, I know, Mister Morsel. He and I are old friends.'], ['THIMBLE', '...Friends?'], ['CHERUB', '(quickly) Neighbours! I mean neighbours.']],
    [['THIMBLE', 'Clara... your eyes just went a funny colour. Red, for a second.'], ['CHERUB', 'It\'s the lights, silly. Everything down here is red.'], ['THIMBLE', '(to you, quietly) ...Is it?']]
  ]
};
const ClaraTalk = {
  said: {}, banterT: 30, idx: 0,
  reset() { this.said = {}; this.banterT = 30; this.idx = 0; },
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
  banter(dt) {
    this.banterT -= dt;
    if (this.banterT > 0 || !Dialogue.canChat() || !Game.isGameplay()) return;
    const P = CLARA_TALK.FOLLOW, n = P.length;
    for (let k = 0; k < n; k++) {
      const ex = P[(this.idx++) % n];
      if (!this.usable(ex)) continue;
      // the Posie-free exchanges are for when she is away; with her here, the ones with her in come first
      if (this.posieHere() && !ex.some(l => l[0] === 'MARIGOLD') && k < n - 1 && this.idx % 3 !== 0) continue;
      if (Dialogue.chat(ex)) break;
    }
    this.banterT = 25 + gameRng() * 15;
  }
};
