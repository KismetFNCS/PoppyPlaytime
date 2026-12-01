// =====================================================================================
// BANTER: the factory talks back. The first time you walk into each area your friends (Mr. Morsel, Posie,
// Starby), Harlan Smithers over the PA, or something in the walls have something to say; then, while you
// explore quietly, a new exchange every minute or so from that area's pool. Nothing plays during a chase,
// a scare, or over other dialogue.
// =====================================================================================
const BANTER = {
  0: {
    enter: [['THIMBLE', 'The Intake. This is where the trucks used to drop off the new toys. And the new... everything.'], ['PIP', 'The scanners still work. Blue hand on blue, red hand on red. Even I know that one.'], ['THIMBLE', 'Rich, you remember this place? You look like you remember this place.']],
    idle: [
      [['THIMBLE', 'Smell that? Machine oil and birthday cake. That\'s the Merriweather smell.']],
      [['PIP', 'Fun fact: the intake gate weighs four tons. Less fun fact: it closes very fast.']],
      [['USHER', '(over the PA) Welcome back to Merriweather Works. Please keep your hands inside the GrabPack at all times.']],
      [['THIMBLE', 'I used to ride the conveyor in here. Round and round. Best job I ever had.'], ['PIP', 'That was not a job, Morsel.'], ['THIMBLE', 'It was to ME.']]
    ]
  },
  1: {
    enter: [['THIMBLE', 'Reclamation Hall. Everything broken comes here to get fixed. Or... reclaimed.'], ['PIP', 'I am detecting a lot of old toys. And a lot of old stains.'], ['THIMBLE', 'Don\'t look at the stains, Starby.'], ['PIP', 'I have looked at the stains.']],
    idle: [
      [['THIMBLE', 'Those relay posts carry power if you loop a cable round them. Varga taught the night crew that trick.']],
      [['THIMBLE', 'Starby, you are a glorified nightlight. ...I\'m KIDDING. I\'m kidding! Don\'t do the sad noise.'], ['THIMBLE', '...He\'s doing the sad noise. I\'m sorry, Starby. You\'re the best light in the whole factory.']],
      [['PIP', 'Hands up if you think that crate just moved. ...I don\'t have hands. Morsel, put yours up for me.']],
      [['THIMBLE', 'Hear that hum? That\'s the hoist motor. Still running after all these years. Nobody turned it off.'], ['PIP', 'Nobody was LEFT to turn it off.']],
      [['USHER', '(over the PA) Reclamation reminds all staff: a toy that is broken is merely a toy that is waiting.']],
      [['CHERUB', '(deep and raspy, from inside the walls) ...tick... tock...'], ['THIMBLE', '(whispering) Nope. Didn\'t hear that. Moving on.']],
      [['THIMBLE', 'You know what I miss? Daylight. And sandwiches. Sandwiches in daylight.']]
    ]
  },
  2: {
    enter: [['PIP', 'Pressure Gallery. Mind the steam. And the... everything else.'], ['THIMBLE', 'Up in the rafters. See the red light? Don\'t look at it too long.'], ['THIMBLE', 'And if you hear ticking, Rich, you walk the OTHER way.']],
    idle: [
      [['THIMBLE', 'The smog at the back is lint and dye and worse. Mask on before you go in there.']],
      [['PIP', 'Every pipe in here is at a different pressure. I have counted them. I wish I hadn\'t.']],
      [['CHERUB', '(deep, very quiet, somewhere close) Shhh... the angel is sleeping. Let\'s not wake her. Not yet.']],
      [['THIMBLE', 'They used to test bounce-balls in here. Two hundred bounces a minute. Gave everybody headaches.'], ['PIP', 'And now?'], ['THIMBLE', 'Now it gives everybody nightmares. Progress.']],
      [['USHER', '(over the PA) The Pressure Gallery is a quiet floor. Do keep it that way, Mr. Loveitz.']],
      [['THIMBLE', 'If the angel comes down, find a locker. And stay in it longer than feels sensible.']]
    ]
  },
  3: {
    enter: [['THIMBLE', 'The Spool Foundry. This is where they made the thread. And the needles. And... it.'], ['PIP', 'My sensors say something enormous lives here.'], ['THIMBLE', 'Your sensors are very smart, Starby. Let\'s be quick.']],
    idle: [
      [['THIMBLE', 'See those spools? Each one of them is wound with a mile of thread. Every inch of it measured by hand.']],
      [['SPOOLWRIGHT', '(far away, humming a children\'s song through the vents) ...round and round the spool goes...'], ['PIP', '(very small) Please make it stop humming.']],
      [['THIMBLE', 'Rich, whatever you do down here, don\'t run unless it\'s already seen you.']],
      [['PIP', 'This floor still has a heartbeat. Thump. Thump. That is the press. I hope that is the press.']],
      [['USHER', '(over the PA) The foundry was my finest floor. Treat it with respect. Or it will treat you without any.']]
    ]
  },
  4: {
    enter: [['THIMBLE', 'The freight lift. Last stop before the Loom.'], ['PIP', 'The cables are holding. Probably. Mostly.']],
    idle: [[['THIMBLE', 'If this lift falls, I want you to know I always liked you best, Starby.'], ['PIP', 'I am the only one you talk to.'], ['THIMBLE', 'And you\'re my favourite!']]]
  },
  5: {
    enter: [['PIP', 'The Loom. The power nodes on the walls are the only weapon we have in here.'], ['THIMBLE', 'Latch, then strike. Latch, then strike. You can do this, Bud.']],
    idle: [[['THIMBLE', 'Every node burns out after one shock. Make them count!']], [['PIP', 'Its joints overheat when you shock it. I can hear them cracking. Keep going!']]]
  },
  6: {
    enter: [['PIP', 'The station yard. Under the main office. The trains still run, even with nobody on them.'], ['THIMBLE', 'Somebody\'s been up on those catwalks. Look - fresh handprints in the dust.']],
    idle: [
      [['THIMBLE', 'That office in the corner was the records office. Every transfer in this whole factory went through there.']],
      [['PIP', 'The shunter car runs on a timer. Count to eight after it passes and you are safe to cross.']],
      [['USHER', '(over the PA) The yard has been closed for some time. I find that I prefer it this way.']],
      [['THIMBLE', 'I don\'t like those screens over the lift. Feels like they\'re looking back.'], ['PIP', 'They ARE looking back. One of them just blinked.']],
      [['THIMBLE', 'The cable car used to take the bosses up to the high platform for meetings. Fancy, huh?'], ['PIP', 'And now it takes us.'], ['THIMBLE', 'We\'re the bosses now, Starby!']],
      [['CHERUB', '(raspy, echoing from a vent) ...all aboard... tick... tock...']]
    ]
  },
  7: {
    enter: [['THIMBLE', 'The Fabrication Line. Belts, stampers, presses. Stay off the belts unless you want to be a toy.'], ['PIP', 'I would not mind being a toy.'], ['THIMBLE', 'You ARE a toy, Starby.'], ['PIP', '...Oh. Oh, that explains a lot.']],
    idle: [
      [['THIMBLE', 'The end stampers come down every four seconds. I\'ve timed them. Twice. With my eyes shut.']],
      [['PIP', 'This line made four hundred toys an hour. Now it makes noise. Very loud noise.']],
      [['USHER', '(over the PA) Production targets for today: one. You, Mr. Loveitz. Do hold still.']],
      [['THIMBLE', 'Lovey used to work this line, you know. Fastest hands in the building. Gentlest too.']],
      [['MARIGOLD', 'Keep to the walkways. The belts carry you straight into the stampers. I watched it happen.']]
    ]
  },
  8: {
    enter: [['PIP', 'The drainage catacombs. Damp, dark and full of echoes.'], ['THIMBLE', 'Watch the water, Rich. You don\'t know what\'s under it. I don\'t know what\'s under it. Nobody wants to know.']],
    idle: [
      [['THIMBLE', 'These tunnels go under the whole factory. The old staff called them "the guts".']],
      [['PIP', 'The water is three degrees. I know because my battery is shivering.']],
      [['SPOOLWRIGHT', '(somewhere in the dark, in a child\'s voice) Ready or not... here I come.'], ['THIMBLE', '(barely a whisper) That was not a child. That was not a child.']],
      [['MARIGOLD', 'Hugsley used to carry the children through here when the floods came. On his shoulders, three at a time.']],
      [['USHER', '(through a dripping speaker) Mind your step. The drains remember everyone who slipped.']]
    ]
  },
  9: {
    enter: [['THIMBLE', 'The Sorting Hub. Every toy, every crate, every everything got sorted here.'], ['PIP', 'The containers move on a cycle. Watch the gaps.'], ['THIMBLE', 'And keep an eye out for a big red friend of mine. You\'ll know him when you see him.']],
    idle: [
      [['THIMBLE', 'The crusher at the end eats whatever doesn\'t get sorted in time. Don\'t be unsorted, Rich.']],
      [['PIP', 'Container number nineteen has been scratched from the inside. I am choosing not to think about it.']],
      [['USHER', '(over the PA) Sorting, Mr. Loveitz. Everything finds its proper bin in the end.']],
      [['THIMBLE', 'Chumley used to stand at the end of the tour and give every kid a hug. Biggest hugs in the world.'], ['PIP', 'And the teeth?'], ['THIMBLE', 'The teeth were for emergencies.']],
      [['SPOOLWRIGHT', '(from the far end of the hall) Chumley... are you hiding someone again?']]
    ]
  },
  10: {
    enter: [['PIP', 'The Core Vault. This is where it lives. This is where it ends.'], ['THIMBLE', 'I\'m right behind you, Bud. Well. Slightly behind. Behind enough.']],
    idle: [[['THIMBLE', 'Lure it onto the tracks and throw the switch! I\'ll do the throwing - you do the luring!']], [['PIP', 'The cores are overloading. Pull them out and the whole vault goes quiet.']]]
  },
  12: {
    enter: [['MARIGOLD', 'The Celestial Wing. The chapel. They held the children\'s choir here every Sunday.'], ['THIMBLE', 'And now the choir sings on its own. I hate it. I hate it so much.']],
    idle: [
      [['PIP', 'The searchlight is on a track. Watch its rhythm and step between the beams.']],
      [['MARIGOLD', 'I used to sit on the organ and watch them sing. The little ones always sang off key. It was perfect.']],
      [['USHER', '(from the pulpit speaker) Sing up, Mr. Loveitz. The angel likes a hymn.']]
    ]
  },
  13: {
    enter: [['THIMBLE', 'The Sunken Toybox. They flooded it after the accident. Never drained it.'], ['PIP', 'I am waterproof. Morsel is not. Rich is... partly.']],
    idle: [[['MARIGOLD', 'Don\'t rush the Puffers. They burst when they\'re startled. Like me, a little.']], [['THIMBLE', 'There are toys down there still waving at us. Under the water. Don\'t wave back.']]]
  },
  14: {
    enter: [['PIP', 'The Ghost Line. The trains run with nobody driving.'], ['THIMBLE', 'Except the conductors. The faceless ones. In the noses of the engines.']],
    idle: [[['THIMBLE', 'Walk, don\'t run. The engines can hear running. Don\'t ask me how.']], [['USHER', '(over the platform speakers) Mind the gap. Mind it very carefully.']]]
  },
  15: {
    enter: [['MARIGOLD', 'The Executive Suite. His office is at the end.'], ['THIMBLE', 'Harlan\'s office. Ooh, I\'d love to put a whoopee cushion on his chair.']],
    idle: [[['PIP', 'The Suits sweep the aisles with their lasers. Crouch under the beams.']], [['USHER', '(from every screen) You are walking on my carpet, Mr. Loveitz. Do wipe your feet.']]]
  },
  16: {
    enter: [['THIMBLE', 'The Salvage Yards. Where they threw away the ones they couldn\'t fix.'], ['PIP', 'There is a hand out here somewhere. A heavy one. I can feel it on my magnet.']],
    idle: [[['MARIGOLD', 'Some of the scrap still moves. Leave it alone and it leaves you alone. Mostly.']], [['THIMBLE', 'If I end up out here one day, promise you\'ll come and dig me out, Rich?']]]
  },
  17: {
    enter: [['MARIGOLD', 'The Heart. The reactor. It ends here, one way or another.'], ['THIMBLE', 'Whatever happens... it was really nice being your friend, Bud.']],
    idle: [[['PIP', 'The clamps. Three of them. Pull them and it all comes down.']]]
  }
};
const Banter = {
  seen: {}, idleT: 60, idx: {}, enterT: -1, pendingSector: -1,
  reset() { this.seen = {}; this.idleT = 60; this.idx = {}; this.enterT = -1; this.pendingSector = -1; },
  calm() { return Game.isGameplay() && state !== STATE.CHASE_SEQUENCE && !Game.chaseActive && Game.threat < 0.3 && !Boss.active && !Player.hidden && !Dialogue.busy() && !(typeof DeepWorks !== 'undefined' && DeepWorks.broadcastLocked()); },
  update(dt) {
    const sec = Streaming.current, B = BANTER[sec];
    if (!B || !Game.isGameplay()) return;
    // a new area: a conversation a few seconds after you walk in
    if (!this.seen[sec]) { if (this.pendingSector !== sec) { this.pendingSector = sec; this.enterT = 5; } this.enterT -= dt; if (this.enterT <= 0 && this.calm()) { this.seen[sec] = true; for (const [sp, line] of B.enter) Dialogue.say(sp, line); this.idleT = 55 + gameRng() * 25; } return; }
    // then the odd exchange while you explore
    this.idleT -= dt;
    if (this.idleT <= 0 && this.calm()) {
      this.idleT = 55 + gameRng() * 30;
      const i = this.idx[sec] || 0; this.idx[sec] = i + 1;
      for (const [sp, line] of B.idle[i % B.idle.length]) Dialogue.say(sp, line);
    }
  }
};
