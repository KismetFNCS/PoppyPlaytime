// =====================================================================================
// BANTER: the factory talks back - the ONE voice for quiet stretches. The first time you walk into each area
// your friends (Mr. Morsel, Posie), Harlan Smithers over the PA, or something in the walls say a couple of lines
// about it; then, while you explore quietly, the odd exchange from that area's pool. All of it is idle chatter
// (Dialogue.chat): it never queues behind anything, never plays during a chase, a scare, a boss or a scene, and
// any scene line cuts it off. Exchanges with Posie in them only play when she is actually with you.
// =====================================================================================
const BANTER = {
  0: {
    enter: [['THIMBLE', 'The Intake. Every new toy came in through here. Every new... everything.'],
      ['THIMBLE', 'Scanners still work. Blue hand on the blue one, red on the red. Don\'t ask me what happens if you mix them up.']],
    idle: [
      [['THIMBLE', 'Smell that? Machine oil and birthday cake. The Merriweather smell. It used to make me happy...']],
      [['USHER', '(over the PA) Welcome back to Merriweather Works. Please keep your hands inside the GrabPack at all times.'], ['THIMBLE', '(muttering) Where else would they be?']],
      [['THIMBLE', 'I used to ride that conveyor. Round and round. Best job I ever had.'], ['THIMBLE', '...Eleven years. Nobody ever told me to get off.']]
    ]
  },
  1: {
    enter: [['THIMBLE', 'Reclamation Hall. Broken things come here to get fixed. Or... reclaimed.'], ['THIMBLE', 'Don\'t look at the stains, Bud. I looked at the stains once.']],
    idle: [
      [['THIMBLE', 'Loop a cable round those relay posts and they carry power. Varga taught the night crew that trick.']],
      [['THIMBLE', 'Starby, you\'re a glorified nightlight. ...KIDDING. I\'m kidding! Don\'t do the sad fa—'], ['THIMBLE', '...He\'s doing the sad face. Sorry, Starby. Best light in the whole factory.']],
      [['THIMBLE', 'Hear that hum? The hoist. Still running. Nobody ever turned it off.'], ['MARIGOLD', 'Nobody was left to turn it off.']],
      [['USHER', '(over the PA) Reclamation reminds all staff: a broken toy is merely a toy that is waiting.']],
      [['SERAPH', '(deep and raspy, from inside the walls) ...tick... tick... I can smell the glue on your hands...'], ['THIMBLE', '(whispering) Nope. Didn\'t hear that. Walking.']]
    ]
  },
  2: {
    enter: [['THIMBLE', 'The Pressure Gallery. Mind the steam.'], ['THIMBLE', 'And if you hear ticking up in the rafters, Bud... that\'s Samuel\'s legs. Walk the OTHER way.']],
    idle: [
      [['THIMBLE', 'That smog at the back is lint and dye and worse. Mask on before you go in.']],
      [['SERAPH', '(a low pant, very close) I hear you, little toy-maker. Shhh... the Guardian Angel is asleep in her glass box. Let\'s not wake her. Not yet...']],
      [['THIMBLE', 'They tested bounce-balls in here. Two hundred bounces a minute. Everybody had headaches.'], ['MARIGOLD', 'And now everybody has nightmares.'], ['THIMBLE', '...Thank you, Posie.']],
      [['USHER', '(over the PA) The Gallery is a quiet floor, Mr. Loveitz. Do keep it that way.']],
      [['THIMBLE', 'If something comes down from up there, find a locker. Stay in it longer than feels sensible. Then longer.']]
    ]
  },
  3: {
    enter: [['THIMBLE', 'The Spool Foundry. Where they made the thread. And the needles. And... him.'], ['THIMBLE', 'Don\'t run unless he\'s already seen you. Running is how he finds you.']],
    idle: [
      [['SPOOLWRIGHT', '(far off, humming through the vents) ...round and round the spool goes...'], ['THIMBLE', '(very small) Please stop humming. Please stop humming...']],
      [['THIMBLE', 'Every spool down here holds a mile of thread. Every inch measured by hand. By little hands.']],
      [['USHER', '(over the PA) The foundry was my finest floor. Treat it with respect, or it will treat you without any.']],
      [['THIMBLE', 'That thump? That\'s the press. ...That\'s the press, right?']]
    ]
  },
  4: {
    enter: [['THIMBLE', 'The freight lift. Last stop before the Loom.'], ['THIMBLE', 'Cables are holding. Probably. Don\'t jump.']],
    idle: [[['THIMBLE', 'If this lift drops, I want you to know you were my favourite. ...You and Starby. Tied.']]]
  },
  5: {
    enter: [['THIMBLE', 'The Loom. Those power nodes on the walls are the only weapon we\'ve got.'], ['THIMBLE', 'Latch, then strike. Latch, then strike. You can do this, Bud.']],
    idle: [[['THIMBLE', 'Every node burns out after one shock. Make them count!']], [['THIMBLE', 'Its joints crack when you shock it. I can HEAR them. Keep going!']]]
  },
  6: {
    enter: [['THIMBLE', 'The station yard. Last place any of us saw daylight. Smells like rain and rust.'], ['THIMBLE', 'Fresh handprints on the catwalk. Big ones. ...Let\'s find Posie before Harlan finds us.']],
    idle: [
      [['THIMBLE', 'The records office in the corner. Every transfer in the whole factory went through there.']],
      [['THIMBLE', 'The shunter runs on a timer. Count eight after it passes, then cross.']],
      [['USHER', '(over the PA) The yard has been closed for some time. I find I prefer it this way.']],
      [['THIMBLE', 'Those screens over the lift... I don\'t like them. Feels like they\'re looking back.'], ['THIMBLE', '...One of them just blinked.']],
      [['SERAPH', '(raspy, echoing out of a vent) ...all aboard, little toy-maker... tick... tick...']]
    ]
  },
  7: {
    enter: [['THIMBLE', 'The Fabrication Line. Stay off the belts, unless you fancy being a toy.'], ['THIMBLE', 'Everything still running. Nothing on the line but us...']],
    idle: [
      [['THIMBLE', 'The end stampers come down every four seconds. I\'ve timed them. Twice. With my eyes shut.']],
      [['USHER', '(over the PA) Production target for today: one. You, Mr. Loveitz. Do hold still.']],
      [['MARIGOLD', 'Keep to the walkways. The belts carry you into the stampers. I watched it happen.'], ['THIMBLE', 'Posie...'], ['MARIGOLD', 'I am fine, Morsel. Walk.']],
      [['THIMBLE', 'Lovey worked this line, you know. Fastest hands in the building. Gentlest, too.']],
      [['THIMBLE', 'Posie, remember the employee picnic? When the cotton candy machine caught fire?'], ['MARIGOLD', 'I remember you putting it out with a jug of lemonade.'], ['THIMBLE', 'And it WORKED.'], ['MARIGOLD', 'Mostly.']]
    ]
  },
  8: {
    enter: [['MARIGOLD', 'The drainage catacombs. Everything this factory wanted to forget ran down here.'], ['THIMBLE', 'Watch the gel. It\'s pink, it\'s slick, and it is NOT strawberry.']],
    idle: [
      [['THIMBLE', 'The old staff called these tunnels the guts. ...I wish I didn\'t know why.']],
      [['SPOOLWRIGHT', '(somewhere in the dark, in a child\'s voice) Ready or not... here I come.'], ['THIMBLE', '(barely a whisper) That wasn\'t a child. That wasn\'t a child...']],
      [['MARIGOLD', 'Hugsley carried the children through here when the floods came. Three at a time, on his shoulders.'], ['THIMBLE', 'He never dropped one.'], ['MARIGOLD', 'No. He never did.']],
      [['USHER', '(through a dripping speaker) Mind your step. The drains remember everyone who slipped.']],
      [['MARIGOLD', 'Lovey hates it down here. Look at her. She hasn\'t let go of the wall once.']],
      [['THIMBLE', 'You know what I miss? The lunch whistle. Three short blasts and everybody laughing.'], ['MARIGOLD', 'You miss the pudding cups.'], ['THIMBLE', '...I miss the pudding cups.']]
    ]
  },
  9: {
    enter: [['THIMBLE', 'The Sorting Hub. When the intercom calls a colour, those containers move. Whether you\'re in the way or not.'], ['USHER', '(over the intercom) Sorting is a privilege. Please do not get sorted.']],
    idle: [
      [['THIMBLE', 'The crusher at the end eats anything that doesn\'t get sorted in time. Don\'t be unsorted, Bud.']],
      [['THIMBLE', 'Container nineteen\'s been scratched from the inside. I\'m choosing not to think about it.'], ['THIMBLE', '...I\'m thinking about it.']],
      [['THIMBLE', 'Chumley gave every kid on the tour a hug. Biggest hugs in the world.'], ['MARIGOLD', 'And the teeth?'], ['THIMBLE', 'The teeth were for emergencies.']],
      [['SPOOLWRIGHT', '(from the far end of the hall) Chumley... are you hiding someone again?']],
      [['MARIGOLD', 'We tried, you know. Petitions. Safety reports. Harlan filed them in the incinerator.'], ['THIMBLE', 'That\'s why it hates us. We wore the badge. Doesn\'t matter that we were trying to—'], ['MARIGOLD', 'It matters to me, Morsel.']]
    ]
  },
  10: {
    enter: [['MARIGOLD', 'The Core Vault. We sealed him in once. Harlan made us sign papers swearing we\'d never come back.'], ['THIMBLE', 'Funny how papers never stopped anything down here.'],
      ['SPOOLWRIGHT', '(from the cradle) There they are. My old co-workers. Did you miss the smell of the line?']],
    idle: [[['THIMBLE', 'Lure it onto the tracks, then throw the switch! You lure. I\'ll... cheer.']], [['THIMBLE', 'The cores are overloading. Pull them and the whole vault goes quiet.']]]
  },
  17: {
    enter: [['MARIGOLD', 'The Heart. Everything in this factory runs off that core. Him too.'], ['THIMBLE', 'Then this is where it ends. Lovey, you ready? ...Yeah. She\'s ready.']],
    idle: [[['THIMBLE', 'The clamps! Three of them. Pull them and it all comes down!']], [['THIMBLE', 'The ANCHOR\'s on the crate by the door. It pins him to the floor. Use it!']]]
  }
};
const Banter = {
  seen: {}, idleT: 60, idx: {}, enterT: -1, pendingSector: -1,
  reset() { this.seen = {}; this.idleT = 60; this.idx = {}; this.enterT = -1; this.pendingSector = -1; },
  calm() { return Game.isGameplay() && state !== STATE.CHASE_SEQUENCE && !Game.chaseActive && Game.threat < 0.3 && !Boss.active && !Player.hidden && Dialogue.canChat() && !(typeof DeepWorks !== 'undefined' && DeepWorks.broadcastLocked()); },
  // an exchange can play if everyone in it is here: Posie only once she is with you, Morsel only while he is
  castHere(lines) {
    for (const [sp] of lines) {
      if (sp === 'MARIGOLD' && !(typeof ClaraTalk !== 'undefined' && ClaraTalk.posieHere())) return false;
      if (sp === 'THIMBLE' && Cast.plush && Cast.plush.hidden) return false;
    }
    return true;
  },
  update(dt) {
    const sec = Streaming.current, B = BANTER[sec];
    if (!B || !Game.isGameplay()) return;
    // a new area: a couple of lines a few seconds after you walk in (retried until it can be said)
    if (!this.seen[sec]) {
      if (this.pendingSector !== sec) { this.pendingSector = sec; this.enterT = 5; }
      this.enterT -= dt;
      if (this.enterT <= 0 && this.calm()) {
        const lines = B.enter.filter(l => this.castHere([l]));
        if (!lines.length || Dialogue.chat(lines)) { this.seen[sec] = true; this.idleT = 60 + gameRng() * 30; }
      }
      return;
    }
    // then the odd exchange while you explore quietly
    this.idleT -= dt;
    if (this.idleT <= 0 && this.calm()) {
      const n = B.idle.length;
      for (let k = 0; k < n; k++) {
        const i = this.idx[sec] || 0; this.idx[sec] = i + 1;
        const ex = B.idle[i % n];
        if (!this.castHere(ex)) continue;
        if (Dialogue.chat(ex)) break;
      }
      this.idleT = 60 + gameRng() * 35;
    }
  }
};
