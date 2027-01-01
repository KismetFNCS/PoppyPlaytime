// =====================================================================================
// VHS TRANSMISSION ARCHIVE + UI (menus, settings, HUD, debug and fidelity overlays)
// =====================================================================================
// VHS TRANSMISSION PALETTE (UI CONTRACT addendum)
//   backdrop #101a33 -> #05070f, title bar #1b2a52, logo cog #e8c35a, mascot thread #c8417a,
//   mascot body #f1e6cf, text #f4f1e8, chroma red #ff2d55, chroma cyan #2de2ff, timecode #9fe8a8,
//   waveform #6fd3ff, tracking noise #ffffff
//   Source: [ASSUMED] 1990s corporate training-tape look (navy gradient, saturated chroma fringes).
const VHS_COLORS = {
  bgTop: '#101a33', bgBot: '#05070f', bar: '#1b2a52', cog: '#e8c35a', thread: '#c8417a', body: '#f1e6cf',
  text: '#f4f1e8', red: '#ff2d55', cyan: '#2de2ff', timecode: '#9fe8a8', wave: '#6fd3ff', noise: '#ffffff'
};

const TAPES = [
  {
    title: 'ORIENTATION 06-A', label: 'EMPLOYEE TRAINING ARCHIVE', presenter: 'portrait', people: ['host', 'host', 'item:pack', 'hand:ROSE', 'monster:seraph'], pitch: 330, voice: 'TAPE_HOST',
    lines: [
      'Welcome to Sector Six. Down here, nothing is ever thrown away.',
      'Broken toys, broken machines, broken ideas... we stitch them back together, good as new!',
      'This is your LIFELINE pack: two reaching hands on live cables. Teal on the left, rose on the right.',
      'Latch a hand onto a power node, carry the current around the relays, and close the circuit.',
      'And remember: if you hear clicking in the ducts, keep your footsteps soft.'
    ]
  },
  {
    title: 'VARGA LOG 19', label: 'AUDIO LOG - DR. I. VARGA', presenter: 'portrait', people: ['varga', 'monster', 'monster', 'varga'], pitch: 190, voice: 'VARGA',
    lines: [
      'Personal log, entry nineteen. Doctor Ilse Varga recording.',
      'Experiment 6-06 refuses to stay disassembled. We cut its threads; by morning it has sewn itself back together.',
      'It hunts by sound. It reads the tremor of footsteps through the grating. Walk. Do not run unless it has seen you.',
      'If you are hearing this, the freight lift past the Spool Foundry is the only way out. Seal the foundry behind you.'
    ]
  },
  {
    title: 'INCIDENT 6-06', label: 'FINAL TRANSMISSION', presenter: 'portrait', people: ['monster', 'varga', 'child2', 'harlan'], pitch: 300, voice: 'USHER',
    lines: [
      'The Epxirtype is still. For the first time in years, the Loom has stopped turning.',
      'Whatever we built down there only ever wanted one thing... to be finished.',
      'Somewhere below, the spools are still turning.',
      'Thank you for choosing Posie Playwright. END OF TAPE.'
    ]
  }
];

TAPES.push({
  title: 'VARGA LOG 23', label: 'AUDIO LOG - DR. I. VARGA', presenter: 'portrait', people: ['varga', 'varga', 'varga', 'monster'], pitch: 185, voice: 'VARGA',
  lines: [
    'Log twenty-three. The doll keeps turning up in places nobody carried her.',
    'Posie was our display model. Now she sits by the doors before they open, as if she knows.',
    'The bear in the foundry still has a working voice box. It asks the night shift for hugs. Nobody answers anymore.',
    'And 6-06... if it sees you climb into a locker, it will open that locker. Hide before it sees you. Never after.'
  ]
});

TAPES.push({
  title: 'FOUNDERS REEL 1961', label: 'MERRIWEATHER FAMILY FILM', presenter: 'portrait', people: ['augustus', 'varga', 'child', 'nora'], pitch: 210, voice: 'AUGUSTUS',
  lines: [
    'Augustus Merriweather here, standing in our brand-new freight yard. Every toy we make leaves from these rails.',
    'Doctor Varga tells me the new stitching lines will never stop. Toys that mend themselves! Imagine it.',
    'And the children from the Hollow Pines home will be our very first testers. They will love it here.',
    'Nora, keep the camera steady - wave to the children, everyone. Wave!'
  ],
  // Harlan Smithers cuts into the feed as it ends (his CRT is wired into every set in the building)
  hijack: [
    'Sentimental. The children never left, you know. They were simply... repurposed.',
    'Keep watching my tapes. I like an audience.'
  ]
});
// the Epxirtype's old workshop reel (on the workbench just inside the Heart)
TAPES.push({
  title: 'WORKSHOP REEL 6-06', label: 'R&D - DO NOT CIRCULATE', presenter: 'portrait', people: ['varga', 'monster', 'harlan', 'varga'], pitch: 190, voice: 'VARGA',
  lines: [
    'Doctor Varga, day forty. Subject 6-06 asked for a name today. Mr. Smithers said it does not need one.',
    'It sews in the loft at night. Little spools, little hands. It says it is making friends.',
    'Mr. Smithers wants it moved into the Heart, wired to the reactor. He says it will power the whole factory forever.',
    'I have hidden the override clamps. If anyone finds this - three clamps, and it all comes down. Forgive me.'
  ],
  hijack: [
    'Varga always did talk too much. The clamps are still there, of course. Go on. Pull them.',
    'Every one you pull brings it closer to the end I designed.'
  ]
});

// the GrabPack catalogue: Varga's R&D reel on the CONDUIT and the beacons it drinks from, and on the wrist
// socket every hand clicks into. Hand reels are bench footage of the hands alone - no faces - each one
// demonstrating how it works
TAPES.push({
  title: 'GRABPACK CATALOGUE', label: 'R&D - PROTOTYPE HANDS', presenter: 'portrait', voice: 'VARGA',
  people: ['hand:RACK2', 'hand:CONDUIT', 'hand:CONDUIT', 'hand:SOCKET'], pitch: 200,
  lines: [
    'Doctor Varga, R and D. The CONDUIT is the hand the floors are built around now. Grey plate, blank stare, until you feed it.',
    'Every floor has beacons: a flame, a green bolt, a snowflake. Never all three on one floor. Fire the CONDUIT into a beacon and it holds that element for twenty seconds.',
    'Fire burns the rope off a tied door. The bolt wakes a charge socket. Ice freezes the gel solid - and then the PRESSURE hand has to break it before it softens.',
    'It clicks onto the same wrist socket as every other hand. Use them in the right order.'
  ]
});

// EXPERIMENT 1104: Scythe-Hound Samuel, the party hound on scythe legs (found up on the station yard's high platform)
TAPES.push({
  title: 'EXPERIMENT 1104 - SCYTHE-HOUND SAMUEL', label: 'R&D - SUBJECT FILE', presenter: 'portrait', people: ['varga', 'monster:seraph', 'monster:seraph', 'harlan', 'monster:seraph'], pitch: 188,
  lines: [
    'Doctor Varga, subject file eleven-oh-four. Scythe-Hound Samuel. The staff just call him Sam. He was a parade mascot once: a party hound with a painted grin, built for the Christmas float.',
    'We gave him legs from the stamping line and a scythe blade from the cutting floor. He grew more legs. And wings, of a sort: moth wings, sewn on for the angel pageant. He folds himself up in the rafters to sleep.',
    'He sees well, and he hears better: there is a sensor grille in his chest that picks up footsteps, breathing, a hand going off three rooms away.',
    'He carries a pocket watch he took from a night-shift foreman. It runs backwards. When it ticks fast, he is awake.',
    'If he is hunting you: break his line of sight, then keep low and quiet. Do not run. Running is the loudest thing you can do.'
  ],
  hijack: [
    'He never hunts alone, Mr. Loveitz. Something small tells him where to cut.',
    'Tick, tock.'
  ]
});
// EXPERIMENT 1105: Cherubin Clara, the Guardian Angel doll (found in the Pressure Gallery). The hijack is
// her own crimson tape: audio only, a toy key winding, and her real voice
TAPES.push({
  title: 'EXPERIMENT 1105 - CHERUBIN CLARA', label: 'R&D - SUBJECT FILE', presenter: 'portrait', people: ['varga', 'monster:cherub', 'monster:cherub', 'varga', 'monster:seraph'], pitch: 186,
  lines: [
    'Doctor Varga, log entry, March the fourteenth. Experiment eleven-oh-five: Cherubin Clara. The Guardian Angel doll. Plush body, wooden hands, and a wind-up key for her little wings.',
    'Unlike the others, she shows no confusion at all. She knows exactly what she is. She remembers the procedure, and she is not angry about it. She calls it her upgrade.',
    'This morning a handler went in to adjust her gears. She did not flinch. She sat on her stool and sang a nursery rhyme. It was a distraction.',
    'While we watched her, eleven-oh-four came through the ceiling tiles and cut the power to the observation deck. When the backup lights came on, the handler was gone.',
    'They do not work like two animals. They work like a brain and a weapon. If she talks to you, do not listen. She is not trying to escape. She is hunting.'
  ],
  hijack: [
    '...they think because I am small, I am weak. They think because I smile, I am broken.',
    'Shh, shh. Good boy, Sam. The voice in the static says the factory is a church. And a church needs an offering.',
    'We will bring him everyone, Sam. Every single one.'
  ]
});
// the second catalogue reel: the line hands you carry from the start (Sorting Hub entry hall). Hands only
TAPES.push({
  title: 'GRABPACK CATALOGUE II', label: 'R&D - LINE HANDS', presenter: 'portrait', voice: 'VARGA',
  people: ['hand:RACK2', 'hand:ROSE', 'hand:CONDUIT', 'hand:SOCKET'], pitch: 200,
  lines: [
    'Doctor Varga, R and D, catalogue two. The line hands are painted by colour now, so even the night shift can tell them apart.',
    'The standard hand, red. Fire it and it flies out on its cable, grips whatever it hits, and reels back in. Latch it to a live node and it carries the power with it to a socket.',
    'The CONDUIT, maroon, with a circuit board on the back. Touch a live node and it drinks the current for twenty seconds. Spend it at a charge socket. A burner gives it fire. A coolant tank gives it ice.',
    'All hands come off the same wrist socket. Click them on, click them off. Do not put your fingers in the socket.'
  ]
});

// ---- the five tapes locked in the red-smoke cabinets (SMOKE_ROOMS in src/38_puzzles.js: ids 10 to 14, one on each
// floor from A Better Place down to Sunnyside Home). Each one tells a piece of how Oliver came to be what he is.
// 10: A Better Place, the lodge's back room. The founders' film of the village on the day it opened.
TAPES.push({
  title: 'A BETTER PLACE - OPENING DAY', label: 'MERRIWEATHER FAMILY FILM', presenter: 'portrait', people: ['augustus', 'nora', 'child', 'augustus', 'harlan'], pitch: 205,
  voices: ['AUGUSTUS', 'STAFF', 'CHILD', 'AUGUSTUS', 'USHER'],
  lines: [
    'Augustus Merriweather, opening day. Behind me, a whole little town. Houses, a square, a bandstand, a lodge with a fire in it.',
    '(Nora, off camera) It is lovely, Gus. But who is it for? There are no doors big enough for the children.',
    '(a boy, off camera) Is it for the toys? Do the good toys get to live here?',
    'That is right, young man. The toys that are good, and gentle, and do as they are asked, come here to rest. A better place.',
    '(a cold voice, close to the microphone) And the ones that are not good, Augustus? Where do those go?'
  ],
  hijack: [
    'The gate was only ever locked from the outside, Mr. Loveitz. Nobody told the toys that.',
    'Enjoy the village. It was built for company.'
  ]
});
// 11: the Production Floor, the dispatch racks. Dr. Varga on the red smoke, and on keeping Lovey and Hugsley apart.
TAPES.push({
  title: 'VARGA LOG 27', label: 'AUDIO LOG - DR. I. VARGA', presenter: 'portrait', people: ['varga', 'varga', 'monster', 'varga', 'varga'], pitch: 188,
  lines: [
    'Log twenty-seven. Dispatch is closed. The red smoke came up through the floor grates again overnight, and this time it did not go down.',
    'It is not a leak. Something in the dye vats is breathing it out. Masks are mandatory past the racks. I have had the shut-off valves painted red so even the night shift can find them.',
    'Six-oh-six was seen on the catwalks above dispatch at two in the morning. It stood there for an hour, watching the line. It did not take anyone. It only watched.',
    'Mr. Smithers has separated the two big plush again. Lovey on one line, Hugsley on the other. He says they work harder when they are missing each other.',
    'They do work harder. They also stop eating. I have put that in my report. I do not expect anyone to read it.'
  ]
});
// 12: the Lower Lab, the specimen store. The subject file on 1006 itself: the gel, and the compound that undoes it.
TAPES.push({
  title: 'EXPERIMENT 1006 - THE EPXIRTYPE', label: 'R&D - SUBJECT FILE', presenter: 'portrait', people: ['varga', 'monster', 'monster:epx', 'varga', 'monster', 'varga'], pitch: 184,
  lines: [
    'Doctor Varga, subject file ten-oh-six. The staff call it the Epxirtype. The children called it Oliver, because that was its name before it came here.',
    'Its frame is wire, cloth and parts from every line in the building. Whatever is broken, it takes apart, and whatever it takes apart, it keeps.',
    'The gel is what holds it together. A cut closes in minutes. A lost limb is sewn back on by morning, and not always with its own.',
    'We have one answer to the gel: the negation compound. One dose slows it. Two doses stop the healing. It takes three, delivered deep, to finish it.',
    'Mask. Chest. A joint. Close enough to see its eye move. I do not know anyone who could get that close and live.',
    'If you are one of the children... if you are Oliver, and you found this... I am sorry. We told you it would make you strong.'
  ],
  hijack: [
    'Three doses. She was very precise about that. She was less precise about who would hold the needle.',
    'I suppose that is you now, Mr. Loveitz. How exciting.'
  ]
});
// 13: the Core, the generator room. The Core's own safety reel, narrated by the training host, then taken over.
TAPES.push({
  title: 'CORE SAFETY - TRAINING', label: 'EMPLOYEE TRAINING ARCHIVE', presenter: 'portrait', people: ['host', 'host', 'item:pack', 'host', 'host'], pitch: 330,
  lines: [
    'Hello again, and welcome to the Core! This is where the whole factory gets its power. Isn\'t it bright?',
    'The green light in the middle is perfectly safe, as long as you never look straight at it, never touch the glass, and never, ever go up the east stair.',
    'If an alarm sounds, walk, do not run, to the nearest freight lift. The lift will take you down to Sunnyside Home, where the children will keep you company.',
    'Remember: the reactor is happy when it is fed. If the needle on your dial goes into the red, that means someone forgot to feed it.',
    'And if you ever hear somebody singing inside the reactor... that is just the pipes. Keep smiling!'
  ],
  hijack: [
    'The pipes do not sing, Mr. Loveitz. I checked.',
    'Something in there has been feeding the reactor for a very long time. Go and say hello.'
  ]
});
// 14: Sunnyside Home, the boiler room. Nora's own film of the orphans, with Posie and the music box.
TAPES.push({
  title: 'SUNNYSIDE - CHRISTMAS EVE', label: 'MERRIWEATHER FAMILY FILM', presenter: 'portrait', people: ['nora', 'child', 'child2', 'nora', 'child', 'nora'], pitch: 230,
  voices: ['STAFF', 'CHILD', 'CHILD', 'STAFF', 'CHILD', 'STAFF'],
  lines: [
    '(Nora, behind the camera) Christmas Eve at Sunnyside, everybody. Say hello to the camera. Say hello to Mr. Merriweather.',
    '(a boy, holding up a doll in a red cloak) This is Posie. She is mine. Well, she is everybody\'s, but she sleeps in my room.',
    '(a girl, laughing) He winds her music box every single night. Every night! We all have to listen to it.',
    'Oliver, tell everyone what you want for Christmas.',
    '(the boy, very serious) I want to go up and see the big green light. Mr. Smithers says the good children get to go.',
    '(Nora, quietly, the camera dipping) Oh, sweetheart. Not yet. Stay down here with us a little longer.'
  ],
  hijack: [
    'He did get to see the light, in the end. He was so very good.',
    'The doll kept the music box. She never found out who wound it after he was gone. I could tell her, if you like.'
  ]
});

// whose tape it is: the colour of its shell (in the world and on the inventory list), and whose faces a tape
// gives away once you have watched it to the end. Everyone's face on a tape is covered by a black square until
// you know who they are; yours (Rich's - the training host) never shows.
//   company tapes: plain black; Rich's own: purple (or orange - switch it in the VHS tab); Dr. Varga's: green;
//   the founders' family films: gold; Harlan's: black with grey accents; R&D subject files: a lighter black
const TAPE_SHELL = { company: [0.07, 0.07, 0.08], rich: [0.42, 0.16, 0.62], richAlt: [1.0, 0.42, 0.08], varga: [0.14, 0.48, 0.2], founders: [0.95, 0.74, 0.14], harlan: [0.06, 0.06, 0.07], rnd: [0.2, 0.2, 0.22] };
for (const tp of TAPES) {
  const L = tp.label || '';
  tp.owner = /VARGA|WORKSHOP/.test(L) ? 'varga' : /FAMILY/.test(L) ? 'founders' : /FINAL TRANSMISSION/.test(L) ? 'harlan' : /SUBJECT FILE/.test(L) ? 'rnd' : /TRAINING/.test(L) ? 'rich' : 'company';
  tp.reveals = tp.owner === 'varga' ? ['varga'] : tp.owner === 'founders' ? ['augustus', 'nora', 'child'] : tp.owner === 'harlan' ? ['harlan', 'child2'] : [];
  // who reads it aloud: Dr. Varga narrates her logs and the R&D files; the subject file on 1105 ends in her own
  // crimson tape - the doll herself, in her real, cold voice, on an audio-only screen
  if (!tp.voice) tp.voice = tp.owner === 'varga' || tp.owner === 'rnd' ? 'VARGA' : tp.owner === 'founders' ? 'AUGUSTUS' : tp.owner === 'harlan' ? 'USHER' : 'TAPE_HOST';
  if (!tp.hijackBy && /1105/.test(tp.title)) tp.hijackBy = 'CHERUB_COLD';
}
// whose name is written on the strip of masking tape across the top of each tape in the world
const TAPE_LABEL_NAMES = { company: 'POSIE PLAYWRIGHT', rich: 'RICH L.', varga: 'DR. VARGA', founders: 'AUGUSTUS M.', harlan: 'HARLAN S.', rnd: 'R&D FILES' };
const TapeFaces = {
  set: null,
  load() { if (!this.set) { let a = []; try { a = JSON.parse(localStorage.getItem('mw6.tapeFaces') || '[]'); } catch (e) { a = []; } this.set = new Set(a); } return this.set; },
  // a person whose face can show: anyone not in the cast list (monsters, hands) always; Rich never
  revealed(who) {
    if (!PORTRAIT_PEOPLE[who]) return true;
    if (who === 'host' || who === 'rich') return false;
    return this.load().has(who);
  },
  reveal(list) { const S = this.load(); let n = 0; for (const w of list) if (!S.has(w)) { S.add(w); n++; } if (n) { try { localStorage.setItem('mw6.tapeFaces', JSON.stringify([...S])); } catch (e) { /* private mode */ } } },
  richOrange() { try { return localStorage.getItem('mw6.richTape') === 'orange'; } catch (e) { return false; } },
  toggleRich() { try { localStorage.setItem('mw6.richTape', this.richOrange() ? 'purple' : 'orange'); } catch (e) { /* private mode */ } },
  shell(tp) { const o = tp && tp.owner || 'company'; return o === 'rich' ? (this.richOrange() ? TAPE_SHELL.richAlt : TAPE_SHELL.rich) : TAPE_SHELL[o] || TAPE_SHELL.company; }
};
// showcase footage on a tape: an item or a creature on the R&D bench; a hand reel is bench footage of the hand
// ALONE (no faces, no people), looping a demonstration of how it works
const SHOW_HANDS = {
  ROSE: [200, 40, 36], THUMPER: [150, 152, 158], CONDUIT: [150, 40, 44],
  ANCHOR: [140, 80, 60], SPRING: [104, 40, 196], MAGNET: [214, 214, 220], FLARE: [214, 84, 40]
};
const showRgb = (a, k) => 'rgb(' + (Math.min(255, a[0] * k) | 0) + ',' + (Math.min(255, a[1] * k) | 0) + ',' + (Math.min(255, a[2] * k) | 0) + ')';
// one GrabPack hand centred on its palm, fingers up (-y) and the cuff down (+y); grip 0..1 curls the fingers in
function drawHandArt(c, id, s, t, grip) {
  const col = SHOW_HANDS[id] || SHOW_HANDS.ROSE, rgb = showRgb, g = grip || 0;
  // cuff with black rubber rings
  c.fillStyle = rgb(col, 0.6); c.fillRect(-s * 0.42, s * 0.55, s * 0.84, s * 0.55);
  c.fillStyle = 'rgb(20,20,22)'; c.fillRect(-s * 0.46, s * 0.6, s * 0.92, s * 0.08); c.fillRect(-s * 0.46, s * 0.95, s * 0.92, s * 0.08);
  if (id === 'FLARE') {
    // the flare gun: a fat barrel over the knuckles, a grip, two fingers curled on the trigger
    c.fillStyle = rgb(col, 1); c.beginPath(); c.roundRect(-s * 0.5, -s * 0.25, s * 1.0, s * 0.85, s * 0.18); c.fill();
    c.fillStyle = rgb(col, 1.08); c.beginPath(); c.roundRect(-s * 0.32, -s * 1.35, s * 0.64, s * 1.2, s * 0.12); c.fill();
    c.fillStyle = 'rgb(18,16,16)'; c.beginPath(); c.ellipse(0, -s * 1.35, s * 0.24, s * 0.07, 0, 0, Math.PI * 2); c.fill();
    c.fillRect(-s * 0.36, -s * 1.25, s * 0.72, s * 0.06);
    c.strokeStyle = 'rgb(20,20,20)'; c.lineWidth = s * 0.06; c.beginPath(); c.arc(s * 0.5, s * 0.05, s * 0.28, -1.2, 1.4); c.stroke();
    c.fillStyle = rgb(col, 0.85); for (const dy of [-0.05, 0.2]) { c.beginPath(); c.ellipse(s * 0.56, s * dy, s * 0.17, s * 0.1, 0.3, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = rgb(col, 0.8); c.beginPath(); c.ellipse(-s * 0.55, -s * 0.15, s * 0.14, s * 0.32, 0.2, 0, Math.PI * 2); c.fill();
    return;
  }
  // padded palm and four thick fingers with black joints, the thumb out to the side
  c.fillStyle = rgb(col, 1); c.beginPath(); c.roundRect(-s * 0.5, -s * 0.15, s * 1.0, s * 0.78, s * 0.2); c.fill();
  for (let i = 0; i < 4; i++) {
    const fx = -s * 0.36 + i * s * 0.24, len = s * (i === 1 || i === 2 ? 0.8 : 0.66) * (1 - 0.5 * g);
    c.fillStyle = rgb(col, 0.95); c.beginPath(); c.roundRect(fx - s * 0.1, -s * 0.1 - len, s * 0.2, len, s * 0.09); c.fill();
    c.fillStyle = 'rgb(18,18,20)'; c.fillRect(fx - s * 0.1, -s * 0.1 - len * 0.45, s * 0.2, s * 0.05); c.fillRect(fx - s * 0.1, -s * 0.1 - len * 0.8, s * 0.2, s * 0.05);
    c.beginPath(); c.arc(fx, -s * 0.1 - len + s * 0.06, s * 0.085, Math.PI, 0); c.fill();
  }
  c.fillStyle = rgb(col, 0.9); c.beginPath(); c.ellipse(-s * 0.62, s * 0.1, s * 0.13, s * 0.3, 0.6 - g * 0.4, 0, Math.PI * 2); c.fill();
  // what makes each one different
  if (id === 'THUMPER') { c.fillStyle = 'rgb(90,92,98)'; c.beginPath(); c.arc(0, s * 0.22, s * 0.26, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgb(90,180,80)'; c.beginPath(); c.arc(0, s * 0.22, s * 0.19, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgb(20,20,20)'; c.lineWidth = s * 0.03; c.beginPath(); c.moveTo(0, s * 0.22); c.lineTo(s * 0.12 * Math.sin(t * 2), s * 0.22 - s * 0.14); c.stroke(); c.fillStyle = 'rgb(200,200,206)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-s * 0.36 + i * s * 0.24, -s * 0.2, s * 0.045, 0, Math.PI * 2); c.fill(); } }
  if (id === 'CONDUIT') { c.fillStyle = 'rgb(50,150,70)'; c.fillRect(-s * 0.38, -s * 0.05, s * 0.76, s * 0.5); c.strokeStyle = 'rgb(220,160,90)'; c.lineWidth = s * 0.025; for (const [a, b, cc, d] of [[-0.3, 0.05, 0.3, 0.05], [-0.3, 0.3, 0.1, 0.3], [0.1, 0.3, 0.1, 0.05], [-0.15, 0.05, -0.15, 0.4]]) { c.beginPath(); c.moveTo(a * s, b * s); c.lineTo(cc * s, d * s); c.stroke(); } c.fillStyle = 'rgb(30,30,30)'; c.fillRect(s * 0.12, s * 0.12, s * 0.14, s * 0.12); c.strokeStyle = 'rgb(210,150,80)'; c.lineWidth = s * 0.06; c.beginPath(); c.arc(0, s * 0.85, s * 0.18, 0, Math.PI * 2); c.stroke(); }
  if (id === 'NEGATION') { c.fillStyle = 'rgb(40,36,48)'; c.beginPath(); c.arc(0, s * 0.22, s * 0.3, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgb(150,70,230)'; c.beginPath(); c.arc(0, s * 0.22, s * 0.16, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgb(20,18,24)'; c.beginPath(); c.arc(0, s * 0.22, s * 0.06, 0, Math.PI * 2); c.fill(); }
  if (id === 'ANCHOR') { c.fillStyle = 'rgb(200,200,206)'; c.beginPath(); c.moveTo(-s * 0.12, -s * 0.2); c.lineTo(0, -s * 1.45); c.lineTo(s * 0.12, -s * 0.2); c.fill(); }
  if (id === 'SPRING') { c.strokeStyle = 'rgb(210,210,220)'; c.lineWidth = s * 0.05; c.beginPath(); for (let i = 0; i <= 20; i++) { const yy = s * 0.6 + i * s * 0.03, xx = Math.sin(i * 1.6) * s * 0.3; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
  if (id === 'MAGNET') { c.lineWidth = s * 0.14; c.strokeStyle = 'rgb(200,40,40)'; c.beginPath(); c.arc(0, s * 0.2, s * 0.26, Math.PI / 2, Math.PI); c.stroke(); c.strokeStyle = 'rgb(40,80,200)'; c.beginPath(); c.arc(0, s * 0.2, s * 0.26, 0, Math.PI / 2); c.stroke(); }
}
// what each hand reel's demonstration is showing, step by step (shown over the footage)
const HAND_DEMO_STEPS = {
  ROSE: ['FIRE', 'GRIP THE POWER NODE', 'CARRY THE POWER BACK', 'REEL IN'],
  THUMPER: ['FIRE AT THE GREEN PAD', 'HOLD: BUILD THE PRESSURE', 'LET GO: BLAST', 'REEL IN'],
  CONDUIT: ['TOUCH A SOURCE', 'DRINK IT IN  (20 S)', 'FIRE IT INTO A TARGET', 'REEL IN'],
  MAGNET: ['FIRE PAST IT', 'MAGNETISE', 'SNATCH IT BACK', 'LOCK ON A MAGNET PLATE', 'IT HAULS YOU UP'],
  SPRING: ['FIRE AT THE SPRING PAD', 'THE PAD COMPRESSES', 'IT THROWS YOU UP AND ACROSS', 'REEL IN'],
  FLARE: ['AIM', 'TWO FINGERS ON THE TRIGGER', 'WHATEVER IT HITS, BURNS', 'RELOAD: FIVE SHOTS'],
  SOCKET: ['SLIDE IT ON', 'TWIST', 'CLICK: LOCKED', 'POP IT OFF'],
  RACK: ['LOCKED AWAY: FIND THEM'], RACK2: ['PAINTED BY COLOUR']
};
function drawHandDemo(c, x, y, w, h, id, t) {
  const P = 4.2, n = Math.floor(t / P), a = (t % P) / P;
  const seg = (u, u0, u1) => clamp((u - u0) / (u1 - u0), 0, 1), ease = u => u * u * (3 - 2 * u);
  const s = h * 0.13, fy = y + h * 0.8;
  // the R&D test bay: a dark gridded wall, a floor with a hazard edge, a work lamp overhead
  c.fillStyle = 'rgb(28,32,38)'; c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(140,160,180,0.12)'; c.lineWidth = 1;
  for (let gx = x + 8; gx < x + w; gx += 16) { c.beginPath(); c.moveTo(gx, y); c.lineTo(gx, fy); c.stroke(); }
  for (let gy = y + 8; gy < fy; gy += 16) { c.beginPath(); c.moveTo(x, gy); c.lineTo(x + w, gy); c.stroke(); }
  c.fillStyle = 'rgb(46,44,42)'; c.fillRect(x, fy, w, y + h - fy);
  for (let k = 0; k * 12 < w; k++) { c.fillStyle = k % 2 ? 'rgb(20,20,20)' : 'rgb(200,160,40)'; c.fillRect(x + k * 12, fy, 12, 4); }
  const glowAt = (gx, gy, r, col) => { const g = c.createRadialGradient(gx, gy, 1, gx, gy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(gx - r, gy - r, r * 2, r * 2); };
  glowAt(x + w * 0.5, y, w * 0.6, 'rgba(255,236,200,0.16)');
  // the launcher on the bench: a clamp holding a copper wrist socket that fires to the right (hang: on a trolley)
  const rig = (mx, my, hang) => {
    c.fillStyle = 'rgb(50,52,56)';
    if (!hang) { c.fillRect(mx - 30, my + 9, 6, fy - my - 9); c.fillRect(mx - 14, my + 9, 6, fy - my - 9); } else c.fillRect(mx - 22, my - 22, 4, 13);
    c.fillStyle = 'rgb(70,72,78)'; c.fillRect(mx - 34, my - 9, 30, 18);
    c.fillStyle = 'rgb(176,120,60)'; c.beginPath(); c.ellipse(mx - 3, my, 5, 11, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(20,20,22)'; c.beginPath(); c.ellipse(mx - 2, my, 2.5, 7, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(200,200,206)'; for (const k of [-1, 1]) { c.beginPath(); c.arc(mx - 26, my + k * 5, 1.6, 0, Math.PI * 2); c.fill(); }
  };
  // the cable from the socket to the back of the cuff, sagging while slack; glow = current running back along it
  const cable = (mx, my, ex, ey, glow) => {
    const d = Math.hypot(ex - mx, ey - my), sag = Math.max(0, 24 - d * 0.1), qx = (mx + ex) / 2, qy = Math.max(my, ey) + sag;
    c.strokeStyle = 'rgb(16,16,18)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(mx, my); c.quadraticCurveTo(qx, qy, ex, ey); c.stroke();
    c.strokeStyle = 'rgba(160,160,170,0.35)'; c.lineWidth = 1; c.stroke();
    if (glow) {
      c.fillStyle = glow;
      for (let k = 0; k < 4; k++) { const u = 1 - ((t * 1.6 + k / 4) % 1), iu = 1 - u; c.beginPath(); c.arc(iu * iu * mx + 2 * iu * u * qx + u * u * ex, iu * iu * my + 2 * iu * u * qy + u * u * ey, 2.6, 0, Math.PI * 2); c.fill(); }
    }
  };
  // a hand at (hx, hy) pointing along ang, on its cable back to the socket at (mx, my)
  const hand = (hid, mx, my, hx, hy, ang, grip, glow) => {
    cable(mx, my, hx - Math.cos(ang) * s * 1.05, hy - Math.sin(ang) * s * 1.05, glow);
    c.save(); c.translate(hx, hy); c.rotate(ang + Math.PI / 2); drawHandArt(c, hid, s, t, grip); c.restore();
  };
  // out and back: the hand leaves the socket and flies to (tx, ty) as u goes 0 -> 1
  const fly = (mx, my, tx, ty, u) => { const e = ease(u), hx0 = mx + s * 1.1; return [hx0 + (tx - hx0) * e, my + (ty - my) * e, Math.atan2(ty - my, tx - hx0)]; };
  const zap = (x0, y0, x1, y1, col) => { c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0, y0); for (let k = 1; k < 6; k++) { const u = k / 6; c.lineTo(x0 + (x1 - x0) * u + (Math.random() - 0.5) * 9, y0 + (y1 - y0) * u + (Math.random() - 0.5) * 9); } c.lineTo(x1, y1); c.stroke(); };
  const node = (nx, ny, lit) => {
    c.fillStyle = 'rgb(84,86,92)'; c.fillRect(nx - 13, ny - 16, 26, 32);
    c.fillStyle = lit ? 'rgb(255,214,80)' : 'rgb(150,120,40)';
    c.beginPath(); c.moveTo(nx + 2, ny - 11); c.lineTo(nx - 6, ny + 2); c.lineTo(nx, ny + 2); c.lineTo(nx - 3, ny + 11); c.lineTo(nx + 6, ny - 2); c.lineTo(nx, ny - 2); c.closePath(); c.fill();
    if (lit) glowAt(nx, ny, 30, 'rgba(255,220,90,0.35)');
  };
  const flame = (fx, fyy, fh, wd) => { c.fillStyle = 'rgb(255,140,40)'; c.beginPath(); c.moveTo(fx - wd, fyy); c.lineTo(fx, fyy - fh); c.lineTo(fx + wd, fyy); c.fill(); c.fillStyle = 'rgb(255,220,90)'; c.beginPath(); c.moveTo(fx - wd * 0.5, fyy); c.lineTo(fx, fyy - fh * 0.55); c.lineTo(fx + wd * 0.5, fyy); c.fill(); };
  const steps = HAND_DEMO_STEPS[id] || HAND_DEMO_STEPS.ROSE;
  let step = 0, label = 'PROTOTYPE HAND: ' + (id === 'THUMPER' ? 'PRESSURE' : id);
  const mx = x + 40;
  if (id === 'THUMPER') {
    // PRESSURE: the palm goes flat on the green scanner pad, the gauge fills (clear, green, yellow, a little red),
    // the hand steams, and on release the blast shoves the crate away
    const my = fy - 26, slide = ease(seg(a, 0.68, 0.8)) * w * 0.18, bx = x + w * 0.58 + slide, by = fy - 50;
    c.fillStyle = 'rgb(122,86,52)'; c.fillRect(bx, by, 52, 50);
    c.strokeStyle = 'rgb(84,58,34)'; c.lineWidth = 2; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(bx, by + k * 12.5); c.lineTo(bx + 52, by + k * 12.5); c.stroke(); }
    c.strokeRect(bx + 1, by + 1, 50, 48);
    const pressed = a > 0.12 && a < 0.7, v = seg(a, 0.16, 0.62);
    c.fillStyle = pressed ? 'rgb(70,220,110)' : 'rgb(40,150,70)'; c.beginPath(); c.roundRect(bx - 4, by + 10, 9, 30, 3); c.fill();
    if (pressed) glowAt(bx, by + 25, 22, 'rgba(90,255,140,0.3)');
    const out = seg(a, 0, 0.12) - seg(a, 0.85, 0.96), recoil = Math.sin(seg(a, 0.68, 0.76) * Math.PI) * 9;
    const [hx, hy, ang] = fly(mx, my, x + w * 0.58 - s * 0.72, my, out);
    rig(mx, my); hand('THUMPER', mx, my, hx - recoil, hy, ang, 0);
    if (a > 0.14 && a < 0.7) {
      // the arc meter over the hand: starts clear and fills green -> yellow -> a little red
      const gx = hx - recoil, gy = hy - s * 1.5, col = v < 0.55 ? 'rgb(80,220,100)' : v < 0.86 ? 'rgb(240,210,60)' : 'rgb(240,60,50)';
      c.globalAlpha = Math.min(1, 0.25 + v * 3);
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 5; c.beginPath(); c.arc(gx, gy, 15, Math.PI, Math.PI * 2); c.stroke();
      c.strokeStyle = col; c.beginPath(); c.arc(gx, gy, 15, Math.PI, Math.PI + v * Math.PI); c.stroke();
      c.globalAlpha = 1;
    }
    if (a > 0.55 && a < 0.72) for (let k = 0; k < 5; k++) { const u = (t * 1.6 + k / 5) % 1; c.fillStyle = 'rgba(235,235,240,' + (0.5 * (1 - u)) + ')'; c.beginPath(); c.arc(hx - 6 + k * 3, hy - s * 0.6 - u * 26, 3 + u * 6, 0, Math.PI * 2); c.fill(); }
    if (a > 0.68 && a < 0.8) { const u = seg(a, 0.68, 0.8); c.strokeStyle = 'rgba(220,240,255,' + (1 - u) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(x + w * 0.58, my, 6 + u * 60, -1.2, 1.2); c.stroke(); }
    step = a < 0.12 ? 0 : a < 0.68 ? 1 : a < 0.85 ? 2 : 3;
  } else if (id === 'CONDUIT') {
    // ELECTRIC from a live node into a charge socket, FIRE from a burner into a wooden board, ICE from a coolant
    // tank into a steam vent - one per loop
    const mode = n % 3, my = y + h * 0.5;
    const mc = ['rgb(255,220,90)', 'rgb(255,140,40)', 'rgb(140,220,255)'][mode], mca = ['rgba(255,220,90,', 'rgba(255,140,40,', 'rgba(140,220,255,'][mode];
    const sx = x + w - 30, sy = y + h * 0.28, gx = x + w - 30, gy = y + h * 0.66, drink = a > 0.1 && a < 0.3, hit = a > 0.6;
    if (mode === 0) node(sx, sy, drink);
    else if (mode === 1) { c.fillStyle = 'rgb(70,72,78)'; c.fillRect(sx - 14, sy, 28, 16); for (let k = -1; k <= 1; k++) flame(sx + k * 8, sy, 10 + Math.sin(t * 14 + k) * 4, 5); }
    else { c.fillStyle = 'rgb(70,120,170)'; c.beginPath(); c.roundRect(sx - 12, sy - 18, 24, 36, 6); c.fill(); c.strokeStyle = 'rgb(230,245,255)'; c.lineWidth = 1.5; for (let k = 0; k < 3; k++) { const an = k * Math.PI / 3; c.beginPath(); c.moveTo(sx - Math.cos(an) * 7, sy - Math.sin(an) * 7); c.lineTo(sx + Math.cos(an) * 7, sy + Math.sin(an) * 7); c.stroke(); } }
    if (mode === 0) { c.fillStyle = 'rgb(40,40,44)'; c.fillRect(gx - 13, gy - 13, 26, 26); c.strokeStyle = hit ? 'rgb(90,240,120)' : 'rgb(176,120,60)'; c.lineWidth = 3; c.beginPath(); c.arc(gx, gy, 7, 0, Math.PI * 2); c.stroke(); if (hit) glowAt(gx, gy, 24, 'rgba(90,255,140,0.4)'); }
    else if (mode === 1) { const burn = seg(a, 0.6, 0.85); c.fillStyle = 'rgb(' + ((130 - 90 * burn) | 0) + ',' + ((92 - 70 * burn) | 0) + ',' + ((56 - 44 * burn) | 0) + ')'; c.fillRect(gx - 12, gy - 22, 24, 44); if (hit) for (let k = -1; k <= 1; k++) flame(gx + k * 7, gy - 4, 12 + Math.sin(t * 16 + k * 2) * 5, 6); }
    else { c.fillStyle = hit ? 'rgb(190,225,245)' : 'rgb(90,92,98)'; c.fillRect(gx - 14, gy - 8, 28, 16); if (!hit) for (let k = 0; k < 3; k++) { const u = (t * 1.3 + k / 3) % 1; c.fillStyle = 'rgba(235,235,240,' + (0.5 * (1 - u)) + ')'; c.beginPath(); c.arc(gx, gy - 10 - u * 28, 4 + u * 7, 0, Math.PI * 2); c.fill(); } }
    const out1 = seg(a, 0, 0.1) - seg(a, 0.3, 0.4), out2 = seg(a, 0.46, 0.56) - seg(a, 0.82, 0.94);
    const [hx, hy, ang] = a < 0.43 ? fly(mx, my, sx - 13 - s * 0.9, sy, out1) : fly(mx, my, gx - 13 - s * 0.9, gy, out2);
    const charge = a < 0.1 ? 0 : a < 0.3 ? seg(a, 0.1, 0.3) : a < 0.58 ? 1 : 1 - seg(a, 0.58, 0.76);
    rig(mx, my); hand('CONDUIT', mx, my, hx, hy, ang, drink ? 1 : 0);
    if (charge > 0) glowAt(hx, hy, 18, mca + (0.5 * charge) + ')');
    if (drink) zap(sx - 12, sy, hx, hy, mc);
    if (a > 0.58 && a < 0.76) zap(hx, hy, gx - 10, gy, mc);
    // the charge it holds, on the rig, and which element this loop shows
    c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(mx - 34, my - 30, 52, 7); c.fillStyle = mc; c.fillRect(mx - 33, my - 29, 50 * charge, 5);
    c.font = 'bold 9px monospace'; c.textBaseline = 'middle';
    ['ELECTRIC', 'FIRE', 'ICE'].forEach((m, k) => { c.fillStyle = k === mode ? mc : 'rgba(255,255,255,0.3)'; c.fillText(m, x + 12 + k * 62, y + 34); });
    step = a < 0.1 ? 0 : a < 0.43 ? 1 : a < 0.82 ? 2 : 3;
  } else if (id === 'MAGNET') {
    const field = (fx, fy2, amt) => { for (let k = 1; k <= 3; k++) { c.strokeStyle = (k % 2 ? 'rgba(220,60,60,' : 'rgba(70,110,230,') + (0.7 * amt) + ')'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(fx, fy2, 8 + k * 6 + Math.sin(t * 8 + k) * 2, 5 + k * 4, 0, 0, Math.PI * 2); c.stroke(); } };
    if (n % 2 === 0) {
      // snatch: fire it past a loose key on a ledge and it pulls the key back with it
      const my = y + h * 0.5, kx = x + w - 34, ky = y + h * 0.4, out = seg(a, 0, 0.15) - seg(a, 0.35, 0.6);
      c.fillStyle = 'rgb(84,86,92)'; c.fillRect(kx - 20, ky + 7, 40, 6);
      const [hx, hy, ang] = fly(mx, my, kx - s * 0.6, ky, out);
      rig(mx, my); hand('MAGNET', mx, my, hx, hy, ang, 0);
      if (a > 0.15 && a < 0.6) field(hx + s * 0.6, hy, a < 0.35 ? seg(a, 0.15, 0.22) : 1 - seg(a, 0.5, 0.6));
      const held = a > 0.35, kpx = a < 0.6 ? (held ? hx + s * 0.75 : kx + (a > 0.15 ? Math.sin(t * 50) * 1.5 : 0)) : mx - 18, kpy = a < 0.6 ? (held ? hy : ky) : my - 14;
      c.strokeStyle = 'rgb(220,180,80)'; c.lineWidth = 2.5; c.beginPath(); c.arc(kpx - 5, kpy, 4, 0, Math.PI * 2); c.stroke(); c.fillStyle = 'rgb(220,180,80)'; c.fillRect(kpx - 1, kpy - 1.2, 11, 2.4); c.fillRect(kpx + 6, kpy, 2, 4);
      step = a < 0.15 ? 0 : a < 0.35 ? 1 : 2;
    } else {
      // haul: lock onto a magnet plate high on the wall, and it drags the rig (you) up after it onto the ledge
      const px = x + w - 22, py = y + h * 0.22, up = ease(seg(a, 0.3, 0.65)), my0 = fy - 30;
      c.fillStyle = 'rgb(150,152,158)'; c.fillRect(px - 13, py - 13, 26, 26); c.fillStyle = 'rgb(200,40,40)'; c.fillRect(px - 13, py - 13, 13, 5); c.fillStyle = 'rgb(40,80,200)'; c.fillRect(px, py - 13, 13, 5);
      c.fillStyle = 'rgb(84,86,92)'; c.fillRect(x + w - 90, py + 26, 90, 5); c.fillStyle = 'rgb(60,62,66)'; for (let k = 0; k < 4; k++) c.fillRect(x + w - 86 + k * 24, py + 31, 3, 10);
      const rx = mx + (x + w - 74 - mx) * up, ry = my0 + (py + 14 - my0) * up;
      c.globalAlpha = 1 - seg(a, 0.92, 1);
      const [hx, hy, ang] = fly(rx, ry, px - 13 - s * 0.8, py, seg(a, 0, 0.15));
      rig(rx, ry, up > 0.02); hand('MAGNET', rx, ry, hx, hy, ang, 0);
      if (a > 0.15) field(px - 13, py, seg(a, 0.15, 0.22));
      c.globalAlpha = 1;
      step = a < 0.3 ? 3 : 4;
    }
  } else if (id === 'SPRING') {
    const my = fy - 30, px = x + w * 0.64, sq = seg(a, 0.12, 0.3) * (1 - seg(a, 0.3, 0.36)), ph = 12 - 7 * sq;
    // the spring pad: a coil under a square plate with the purple handprint on it
    c.strokeStyle = 'rgb(200,200,210)'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k <= 8; k++) { const yy = fy - k * ph / 8; k ? c.lineTo(px + (k % 2 ? 9 : -9), yy) : c.moveTo(px, yy); } c.stroke();
    c.fillStyle = 'rgb(84,86,92)'; c.fillRect(px - 20, fy - ph - 4, 40, 5);
    c.fillStyle = 'rgb(150,70,230)'; c.beginPath(); c.ellipse(px, fy - ph - 4, 7, 2, 0, 0, Math.PI * 2); c.fill();
    if (a > 0.3 && a < 0.42) { c.strokeStyle = 'rgba(255,255,255,' + (1 - seg(a, 0.3, 0.42)) + ')'; c.lineWidth = 1.5; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(px + k * 10, fy - ph - 10); c.lineTo(px + k * 16, fy - ph - 22); c.stroke(); } }
    const out = seg(a, 0, 0.12) - seg(a, 0.82, 0.94);
    const [hx, hy, ang] = fly(mx, my, px, fy - ph - 4 - s * 0.95, out);
    rig(mx, my); hand('SPRING', mx, my, hx, hy, ang, 0);
    // where it throws you: a dotted arc up and across, an arrow riding it
    if (a > 0.34 && a < 0.86) {
      const u = seg(a, 0.34, 0.8), ax0 = mx - 10, ay0 = my - 14, ax1 = x + w - 20, ay1 = y + h * 0.36, pk = y + h * 0.08;
      const pt = v => [ax0 + (ax1 - ax0) * v, (1 - v) * (1 - v) * ay0 + 2 * v * (1 - v) * pk + v * v * ay1];
      c.fillStyle = 'rgba(200,170,255,0.8)'; for (let k = 0; k <= 24 && k / 24 <= u; k++) { const [qx, qy] = pt(k / 24); c.fillRect(qx - 1, qy - 1, 2, 2); }
      const [ax, ay] = pt(u), [bx2, by2] = pt(Math.min(1, u + 0.02)), an = Math.atan2(by2 - ay, bx2 - ax);
      c.save(); c.translate(ax, ay); c.rotate(an); c.fillStyle = 'rgb(200,170,255)'; c.beginPath(); c.moveTo(8, 0); c.lineTo(-5, -5); c.lineTo(-5, 5); c.fill(); c.restore();
      c.font = 'bold 9px monospace'; c.textBaseline = 'middle'; c.fillText('YOU', ax - 8, ay - 10);
    }
    step = a < 0.12 ? 0 : a < 0.32 ? 1 : a < 0.82 ? 2 : 3;
  } else if (id === 'FLARE') {
    // a burst of five pellets at a wooden board, one after another; every hit sets it burning harder
    const my = y + h * 0.56, ang = -0.18, bx = x + w - 34, ht = [0.12, 0.26, 0.4, 0.54, 0.68];
    const hits = ht.filter(v => a > v + 0.1).length, fired = ht.filter(v => a > v).length;
    c.fillStyle = 'rgb(' + ((130 - 12 * hits) | 0) + ',' + ((92 - 10 * hits) | 0) + ',56)'; c.fillRect(bx - 10, y + h * 0.26, 20, fy - y - h * 0.26);
    c.fillStyle = 'rgb(60,62,66)'; c.fillRect(bx - 18, fy - 4, 36, 4);
    for (let k = 0; k < hits; k++) flame(bx - 2 + Math.sin(t * 9 + k) * 2, y + h * 0.36 + k * 13, 10 + Math.sin(t * 15 + k * 1.7) * 4, 8);
    if (hits) glowAt(bx, y + h * 0.5, 34 + hits * 4, 'rgba(255,140,40,0.25)');
    const hx = mx + s * 1.1 * Math.cos(ang), hy = my + s * 1.1 * Math.sin(ang);
    rig(mx, my); hand('FLARE', mx, my, hx, hy, ang, 0);
    const tipx = hx + Math.cos(ang) * s * 1.4, tipy = hy + Math.sin(ang) * s * 1.4;
    for (let k = 0; k < 5; k++) {
      const u = seg(a, ht[k], ht[k] + 0.1);
      if (u <= 0 || u >= 1) continue;
      const qx = tipx + (bx - 10 - tipx) * u, qy = tipy + (y + h * 0.36 + k * 13 - tipy) * u - Math.sin(u * Math.PI) * 14;
      glowAt(qx, qy, 10, 'rgba(255,170,60,0.7)'); c.fillStyle = 'rgb(255,230,150)'; c.beginPath(); c.arc(qx, qy, 2.5, 0, Math.PI * 2); c.fill();
      if (u < 0.15) glowAt(tipx, tipy, 18, 'rgba(255,220,140,0.8)');
    }
    // the shot counter on the hand
    const left = a > 0.95 ? 5 : 5 - fired;
    c.fillStyle = 'rgba(0,0,0,0.7)'; c.fillRect(hx - 9, hy - s * 1.25 - 16, 18, 13); c.fillStyle = left ? 'rgb(255,170,60)' : 'rgb(240,60,50)'; c.font = 'bold 11px monospace'; c.textBaseline = 'middle'; c.fillText(String(left), hx - 3.5, hy - s * 1.25 - 9);
    step = a < 0.12 ? 0 : a < 0.7 ? 1 : a < 0.88 ? 2 : 3;
  } else if (id === 'SOCKET') {
    // the wrist socket close up: each hand in turn slides on, twists, clicks home, and pops off for the next
    const order = ['ROSE', 'THUMPER', 'CONDUIT'], Q = 2.2;
    const hid = order[Math.floor(t / Q) % order.length], b = (t % Q) / Q, S = s * 1.35, sx = x + 74, sy = y + h * 0.48;
    c.fillStyle = 'rgb(70,72,78)'; c.fillRect(x, sy - 16, sx - x - 6, 32); c.fillStyle = 'rgb(20,20,22)'; for (let k = 0; k < 3; k++) c.fillRect(x + 10 + k * 18, sy - 16, 5, 32);
    c.fillStyle = 'rgb(176,120,60)'; c.beginPath(); c.ellipse(sx, sy, 10, 24, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(20,20,22)'; c.beginPath(); c.ellipse(sx + 1, sy, 5, 16, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(220,190,120)'; for (let k = -1; k <= 1; k++) c.fillRect(sx + 2, sy + k * 8 - 1.5, 6, 3);
    const inn = ease(seg(b, 0, 0.3)), off = ease(seg(b, 0.82, 1)), tw = Math.sin(seg(b, 0.3, 0.42) * Math.PI) * 0.35;
    const hx = sx + 8 + S * 1.1 + (1 - inn) * 90 + off * 90;
    c.save(); c.translate(hx, sy); c.rotate(Math.PI / 2 + tw); drawHandArt(c, hid, S, t, 0); c.restore();
    const ck = seg(b, 0.42, 0.45) * (1 - seg(b, 0.55, 0.7));
    if (ck > 0) { glowAt(sx + 6, sy, 30, 'rgba(255,240,200,' + (0.6 * ck) + ')'); c.globalAlpha = ck; c.fillStyle = 'rgb(255,236,170)'; c.font = 'bold 14px monospace'; c.textBaseline = 'middle'; c.fillText('CLICK', sx - 20, sy - 36); c.globalAlpha = 1; }
    label = 'WRIST SOCKET: ' + (hid === 'THUMPER' ? 'PRESSURE' : hid); step = b < 0.3 ? 0 : b < 0.42 ? 1 : b < 0.82 ? 2 : 3;
  } else if (id === 'RACK' || id === 'RACK2') {
    // the R&D pegboard: the hands side by side in their colours (the vault hands each under a padlock)
    const list = id === 'RACK' ? ['CONDUIT'] : ['ROSE', 'THUMPER', 'CONDUIT'];
    c.fillStyle = 'rgb(104,80,58)'; c.fillRect(x + 8, y + 30, w - 16, fy - y - 34);
    c.fillStyle = 'rgb(60,44,30)'; for (let gx = x + 16; gx < x + w - 10; gx += 12) for (let gy = y + 38; gy < fy - 6; gy += 12) c.fillRect(gx, gy, 2, 2);
    const S = s * (list.length > 3 ? 0.78 : 1);
    list.forEach((hid, i) => {
      const hx = x + w * (i + 0.5) / list.length, hy = y + h * 0.42 + Math.sin(t * 1.5 + i) * 1.5, nm = hid === 'THUMPER' ? 'PRESSURE' : hid;
      c.save(); c.translate(hx, hy); drawHandArt(c, hid, S, t, 0); c.restore();
      c.fillStyle = 'rgb(236,232,220)'; c.font = 'bold 8px monospace'; c.textBaseline = 'middle'; c.fillText(nm, hx - nm.length * 2.4, fy - 10);
      if (id === 'RACK') { c.strokeStyle = 'rgb(200,200,206)'; c.lineWidth = 2.5; c.beginPath(); c.arc(hx + S * 0.6, hy + S * 0.9, 4, Math.PI, 0); c.stroke(); c.fillStyle = 'rgb(200,160,60)'; c.fillRect(hx + S * 0.6 - 6, hy + S * 0.9, 12, 9); }
    });
    glowAt(x + w * (((t * 0.35) % 1.4) - 0.2), y + h * 0.45, 60, 'rgba(255,240,210,0.18)');
    label = id === 'RACK' ? 'THE VAULT HAND' : 'THE LINE HANDS';
  } else {
    // ROSE (and any other hand): fire, grip a live power node, carry the power back down the cable, reel in
    const my = y + h * 0.5, nx = x + w - 30, ny = y + h * 0.38, held = a > 0.12 && a < 0.85;
    node(nx, ny, held);
    const out = seg(a, 0, 0.12) - seg(a, 0.85, 0.96);
    const [hx, hy, ang] = fly(mx, my, nx - 13 - s * 0.85, ny, out);
    rig(mx, my); hand(SHOW_HANDS[id] ? id : 'ROSE', mx, my, hx, hy, ang, held ? 1 : 0, a > 0.3 && a < 0.85 ? 'rgba(255,220,90,0.95)' : null);
    c.fillStyle = a > 0.36 && a < 0.85 ? 'rgb(255,214,80)' : 'rgb(70,60,30)'; c.beginPath(); c.arc(mx - 19, my - 15, 3, 0, Math.PI * 2); c.fill();
    step = a < 0.12 ? 0 : a < 0.3 ? 1 : a < 0.85 ? 2 : 3;
  }
  // which step of the demonstration this is, over the footage
  c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(x + 8, y + 8, w - 16, 16);
  c.fillStyle = 'rgb(159,232,168)'; c.font = 'bold 10px monospace'; c.textBaseline = 'middle';
  c.fillText((steps.length > 1 ? (Math.min(step, steps.length - 1) + 1) + '/' + steps.length + '  ' : '') + steps[Math.min(step, steps.length - 1)], x + 14, y + 16);
  // caption plate
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(x + 8, y + h - 24, w - 16, 18);
  c.fillStyle = 'rgb(232,195,90)'; c.font = 'bold 11px monospace'; c.textBaseline = 'middle';
  c.fillText(label, x + 14, y + h - 15);
}
function drawShowcase(c, x, y, w, h, what, t) {
  const [kind, id] = what.split(':');
  if (kind === 'hand') { drawHandDemo(c, x, y, w, h, id, t); return; }
  const cx = x + w / 2, cy = y + h * 0.5, s = h * 0.3;
  // a turntable on the bench under a work lamp
  c.fillStyle = 'rgb(40,34,30)'; c.beginPath(); c.ellipse(cx, y + h * 0.86, w * 0.36, h * 0.07, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgb(70,62,54)'; c.beginPath(); c.ellipse(cx, y + h * 0.84, w * 0.33, h * 0.055, 0, 0, Math.PI * 2); c.fill();
  const g = c.createRadialGradient(cx, y + h * 0.2, 4, cx, y + h * 0.4, w * 0.5); g.addColorStop(0, 'rgba(255,236,200,0.28)'); g.addColorStop(1, 'rgba(255,236,200,0)');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  c.save(); c.translate(cx, cy); c.rotate(Math.sin(t * 0.8) * 0.12);
  if (kind === 'item' && id === 'pack') {
    c.fillStyle = 'rgb(70,64,58)'; c.beginPath(); c.roundRect(-s * 0.7, -s * 0.9, s * 1.4, s * 1.7, s * 0.2); c.fill();
    c.fillStyle = 'rgb(46,42,40)'; c.fillRect(-s * 0.5, -s * 0.6, s * 1.0, s * 0.5);
    c.fillStyle = 'rgba(90,220,255,' + (0.5 + 0.3 * Math.sin(t * 4)) + ')'; c.fillRect(-s * 0.4, -s * 0.5, s * 0.8 * (0.5 + 0.5 * Math.sin(t)), s * 0.12);
    c.lineWidth = s * 0.1;
    for (const [sx, cl] of [[-1, 'rgb(70,100,210)'], [1, 'rgb(214,120,132)']]) {
      c.strokeStyle = 'rgb(30,30,34)'; c.beginPath(); c.moveTo(sx * s * 0.6, -s * 0.2); c.quadraticCurveTo(sx * s * 1.4, -s * 0.4, sx * s * 1.25, -s * 1.15); c.stroke();
      c.fillStyle = cl; c.beginPath(); c.ellipse(sx * s * 1.25, -s * 1.3, s * 0.22, s * 0.28, 0, 0, Math.PI * 2); c.fill();
    }
  } else if (kind === 'item' && id === 'mask') {
    c.fillStyle = 'rgb(58,62,56)'; c.beginPath(); c.ellipse(0, 0, s * 0.85, s * 1.0, 0, 0, Math.PI * 2); c.fill();
    for (const sx of [-1, 1]) { c.fillStyle = 'rgb(200,160,70)'; c.beginPath(); c.arc(sx * s * 0.36, -s * 0.2, s * 0.3, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(140,200,210,0.8)'; c.beginPath(); c.arc(sx * s * 0.36, -s * 0.2, s * 0.22, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgb(190,150,60)'; c.fillRect(sx * s * 0.85 - s * 0.18, s * 0.1, s * 0.36, s * 0.6); }
    c.fillStyle = 'rgb(40,42,40)'; c.beginPath(); c.ellipse(0, s * 0.55, s * 0.3, s * 0.32, 0, 0, Math.PI * 2); c.fill();
  } else if (kind === 'item' && id === 'key') {
    c.strokeStyle = 'rgb(210,170,80)'; c.lineWidth = s * 0.16; c.beginPath(); c.arc(0, -s * 0.6, s * 0.32, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgb(210,170,80)'; c.fillRect(-s * 0.08, -s * 0.3, s * 0.16, s * 1.4); c.fillRect(0, s * 0.8, s * 0.36, s * 0.14); c.fillRect(0, s * 0.5, s * 0.26, s * 0.12);
  } else if (kind === 'monster' && id === 'seraph') {
    // Scythe-Hound Samuel: a tan spider-hound - a round striped abdomen on six long bandaged puppet legs ending in
    // black scythe blades, an upright brown torso with a grey chest sensor, pink-purple moth wings, a white ruff,
    // and the dog head: white mask, round black eyes, red cheeks, a big toothy grin, floppy ears, a party hat
    c.translate(-s * 0.35, s * 0.42); c.scale(0.8, 0.8);
    const bob = Math.sin(t * 3) * s * 0.03;
    // the abdomen, behind
    c.fillStyle = 'rgb(176,136,88)'; c.beginPath(); c.ellipse(s * 0.95, s * 0.35 + bob, s * 0.62, s * 0.46, 0.15, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgb(110,78,48)'; c.lineWidth = s * 0.07;
    for (const k of [0.65, 0.95, 1.25]) { c.beginPath(); c.ellipse(s * k, s * 0.35 + bob, s * 0.08, s * 0.4, 0.15, -Math.PI / 2, Math.PI / 2); c.stroke(); }
    // six legs: knee high, bandage wraps, a black curved blade to the floor
    const leg = (hx, hy, kx, ky, fx, fy, back) => {
      c.strokeStyle = 'rgb(196,150,92)'; c.lineWidth = s * 0.075; c.lineCap = 'round';
      c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.lineTo(fx, fy - s * 0.32); c.stroke();
      c.fillStyle = 'rgb(232,226,206)'; for (const [px, py] of [[kx, ky], [fx, fy - s * 0.32]]) { c.beginPath(); c.arc(px, py, s * 0.07, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = 'rgb(150,152,158)'; c.beginPath(); c.arc(kx, ky, s * 0.035, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgb(18,16,18)'; c.beginPath(); c.moveTo(fx - s * 0.04, fy - s * 0.34);
      c.quadraticCurveTo(fx + (back ? s * 0.22 : -s * 0.22), fy - s * 0.18, fx, fy); c.quadraticCurveTo(fx + (back ? s * 0.08 : -s * 0.08), fy - s * 0.2, fx + s * 0.05, fy - s * 0.32); c.fill();
    };
    leg(s * 1.1, s * 0.3, s * 1.6, -s * 0.35, s * 2.0, s * 1.15, true);
    leg(s * 0.75, s * 0.3, s * 1.15, -s * 0.45, s * 1.3, s * 1.2, true);
    leg(s * 0.35, s * 0.25, s * 0.55, -s * 0.5, s * 0.5, s * 1.2, false);
    leg(s * 0.1, s * 0.2, -s * 0.1, -s * 0.35, -s * 0.3, s * 1.18, false);
    // the moth wings behind the shoulders
    c.fillStyle = 'rgb(196,120,186)';
    for (const [ex, ey, rx, ry, rot] of [[s * 0.55, -s * 0.85, s * 0.5, s * 0.3, -0.6], [s * 0.45, -s * 0.45, s * 0.36, s * 0.22, 0.2]]) { c.beginPath(); c.ellipse(ex, ey + bob, rx, ry, rot, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = 'rgb(110,60,110)'; c.lineWidth = s * 0.02; c.beginPath(); c.ellipse(s * 0.55, -s * 0.85 + bob, s * 0.5, s * 0.3, -0.6, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgb(60,30,50)'; c.beginPath(); c.arc(s * 0.72, -s * 0.98 + bob, s * 0.08, 0, Math.PI * 2); c.fill();
    // the upright torso and its chest sensor
    c.fillStyle = 'rgb(150,104,62)'; c.beginPath(); c.ellipse(0, -s * 0.3 + bob, s * 0.36, s * 0.55, -0.1, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(150,154,160)'; c.beginPath(); c.arc(-s * 0.02, -s * 0.38 + bob, s * 0.17, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgb(210,212,216)'; c.lineWidth = s * 0.03; c.stroke();
    c.fillStyle = 'rgb(220,40,30)'; c.beginPath(); c.arc(-s * 0.02, -s * 0.38 + bob, s * 0.045, 0, Math.PI * 2); c.fill();
    // the front legs, raised like a mantis with the blades out
    for (const [kx, ky, bx2, by2] of [[-s * 0.55, -s * 0.85, -s * 0.85, -s * 0.2], [s * 0.3, -s * 1.0, -s * 0.2, -s * 0.15]]) {
      c.strokeStyle = 'rgb(196,150,92)'; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(0, -s * 0.6 + bob); c.lineTo(kx, ky + bob); c.lineTo(bx2, by2 - s * 0.3 + bob); c.stroke();
      c.fillStyle = 'rgb(18,16,18)'; c.beginPath(); c.moveTo(bx2 - s * 0.04, by2 - s * 0.32 + bob); c.quadraticCurveTo(bx2 - s * 0.3, by2 - s * 0.1 + bob, bx2 - s * 0.05, by2 + s * 0.12 + bob); c.quadraticCurveTo(bx2 - s * 0.12, by2 - s * 0.12 + bob, bx2 + s * 0.05, by2 - s * 0.3 + bob); c.fill();
    }
    // the ruff
    c.fillStyle = 'rgb(240,238,230)'; c.beginPath();
    for (let k = 0; k <= 14; k++) { const a = Math.PI + k / 14 * Math.PI, r = k % 2 ? s * 0.3 : s * 0.42; c.lineTo(Math.cos(a) * r, -s * 0.82 + bob - Math.sin(a) * r * 0.35); }
    c.fill();
    // floppy ears, the head behind the mask, the mask face
    const hy2 = -s * 1.12 + bob;
    c.fillStyle = 'rgb(128,82,48)'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * s * 0.42, hy2 + s * 0.2, s * 0.13, s * 0.34, sx * 0.25 + Math.sin(t * 2 + sx) * 0.1, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgb(140,96,58)'; c.beginPath(); c.arc(0, hy2, s * 0.42, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(240,236,226)'; c.beginPath(); c.ellipse(0, hy2 + s * 0.02, s * 0.36, s * 0.38, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(14,12,12)'; for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * s * 0.14, hy2 - s * 0.08, s * 0.085, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgb(200,50,50)'; for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * s * 0.24, hy2 + s * 0.06, s * 0.055, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgb(14,12,12)'; c.beginPath(); c.ellipse(0, hy2 + s * 0.02, s * 0.05, s * 0.035, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(-s * 0.26, hy2 + s * 0.1); c.quadraticCurveTo(0, hy2 + s * 0.42, s * 0.26, hy2 + s * 0.1); c.quadraticCurveTo(0, hy2 + s * 0.24, -s * 0.26, hy2 + s * 0.1); c.fill();
    c.fillStyle = 'rgb(244,242,232)'; for (let k = -3; k <= 3; k++) c.fillRect(k * s * 0.055 - s * 0.02, hy2 + s * 0.14 + Math.abs(k) * -s * 0.008, s * 0.035, s * 0.045);
    // the party hat: red with white stripes, a red pom-pom
    c.save(); c.translate(s * 0.05, hy2 - s * 0.32); c.rotate(0.2);
    c.fillStyle = 'rgb(206,40,40)'; c.beginPath(); c.moveTo(-s * 0.2, 0); c.lineTo(s * 0.2, 0); c.lineTo(0, -s * 0.62); c.fill();
    c.fillStyle = 'rgb(244,242,236)'; for (const f of [0.18, 0.44, 0.7]) { const w0 = s * 0.2 * (1 - f), w1 = s * 0.2 * (1 - f - 0.1), y0 = -s * 0.62 * f, y1 = -s * 0.62 * (f + 0.1); c.beginPath(); c.moveTo(-w0, y0); c.lineTo(w0, y0); c.lineTo(w1, y1); c.lineTo(-w1, y1); c.fill(); }
    c.fillStyle = 'rgb(214,36,36)'; c.beginPath(); c.arc(0, -s * 0.66, s * 0.09, 0, Math.PI * 2); c.fill();
    c.restore();
    // his pocket watch swinging off the ruff
    const ws = Math.sin(t * 2.4) * 0.5;
    c.strokeStyle = 'rgb(220,180,80)'; c.lineWidth = s * 0.02; c.beginPath(); c.moveTo(s * 0.1, -s * 0.72 + bob); c.lineTo(s * 0.1 + Math.sin(ws) * s * 0.3, -s * 0.72 + bob + Math.cos(ws) * s * 0.3); c.stroke();
    c.fillStyle = 'rgb(220,180,80)'; c.beginPath(); c.arc(s * 0.1 + Math.sin(ws) * s * 0.36, -s * 0.72 + bob + Math.cos(ws) * s * 0.36, s * 0.08, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(240,232,210)'; c.beginPath(); c.arc(s * 0.1 + Math.sin(ws) * s * 0.36, -s * 0.72 + bob + Math.cos(ws) * s * 0.36, s * 0.055, 0, Math.PI * 2); c.fill();
  } else if (kind === 'monster' && id === 'cherub') {
    // Cherubin Clara: a little Guardian Angel doll - blue bonnet with a red flower, blonde curls, a tan stitched face
    // with big hollow eyes and small red lips, a blue dress with a gold crest, white petticoat, grey wings
    const fl = Math.sin(t * 6) * 0.12;
    c.fillStyle = 'rgb(196,198,206)';
    for (const sx of [-1, 1]) for (let f = 0; f < 3; f++) { c.beginPath(); c.ellipse(sx * s * (0.5 + f * 0.12), s * (0.25 + f * 0.1), s * 0.3, s * 0.1, sx * (0.5 + f * 0.35 + fl), 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgb(236,232,224)'; c.beginPath(); c.moveTo(-s * 0.5, s * 1.05); c.lineTo(s * 0.5, s * 1.05); c.lineTo(s * 0.44, s * 1.15); c.lineTo(-s * 0.44, s * 1.15); c.fill();
    c.fillStyle = 'rgb(52,82,140)'; c.beginPath(); c.moveTo(-s * 0.22, s * 0.25); c.lineTo(s * 0.22, s * 0.25); c.lineTo(s * 0.48, s * 1.06); c.lineTo(-s * 0.48, s * 1.06); c.fill();
    c.fillStyle = 'rgb(222,186,70)'; c.beginPath(); c.moveTo(-s * 0.07, s * 0.42); c.lineTo(s * 0.07, s * 0.42); c.lineTo(0, s * 0.56); c.fill();
    c.strokeStyle = 'rgb(40,30,26)'; c.lineWidth = s * 0.04; c.beginPath(); c.moveTo(-s * 0.2, s * 0.28); c.lineTo(s * 0.26, s * 0.8); c.stroke();
    c.fillStyle = 'rgb(160,120,80)'; for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * s * 0.08, s * 0.62, s * 0.07, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgb(218,178,84)'; for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(sx * s * (0.34 + k * 0.03), -s * (0.2 - k * 0.14), s * 0.11, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgb(204,170,128)'; c.beginPath(); c.arc(0, -s * 0.22, s * 0.36, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(16,12,12)'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * s * 0.13, -s * 0.26, s * 0.08, s * 0.1, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgb(170,30,36)'; c.beginPath(); c.ellipse(0, -s * 0.04, s * 0.06, s * 0.035, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgb(70,50,40)'; c.lineWidth = s * 0.015; c.beginPath(); c.moveTo(s * 0.22, -s * 0.5); c.lineTo(s * 0.1, s * 0.02); c.stroke();
    for (let k = 0; k < 4; k++) { const y = -s * 0.44 + k * s * 0.13; c.beginPath(); c.moveTo(s * 0.13, y); c.lineTo(s * 0.22, y + s * 0.03); c.stroke(); }
    c.fillStyle = 'rgb(52,82,140)'; c.beginPath(); c.ellipse(0, -s * 0.5, s * 0.46, s * 0.26, 0, Math.PI, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(0, -s * 0.48, s * 0.48, s * 0.07, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(196,36,40)'; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; c.beginPath(); c.arc(Math.cos(a) * s * 0.07, -s * 0.72 + Math.sin(a) * s * 0.07, s * 0.06, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgb(60,20,20)'; c.beginPath(); c.arc(0, -s * 0.72, s * 0.035, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  // caption plate
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(x + 8, y + h - 24, w - 16, 18);
  c.fillStyle = 'rgb(232,195,90)'; c.font = 'bold 11px monospace'; c.textBaseline = 'middle';
  const subj = kind === 'monster' ? ({ seraph: 'SCYTHE-HOUND SAMUEL', cherub: 'CHERUBIN CLARA' }[id] || (id || '').toUpperCase()) : (id || '').toUpperCase();
  c.fillText((kind === 'item' ? 'EQUIPMENT: ' : 'SUBJECT: ') + subj, x + 14, y + h - 15);
}

// a painted, film-grain portrait of one of the founders, staff or orphans (or the creature itself) for the tapes
// and the missing-person posters. Original people: Augustus Merriweather (founder), Dr. Ilse Varga (R&D),
// Nora Merriweather, Harlan Smithers (Director), and the Hollow Pines children.
const PORTRAIT_PEOPLE = {
  augustus: { skin: [214, 176, 150], hair: [196, 196, 190], hairStyle: 'side', age: 0.8, beard: 'moustache', suit: [52, 44, 40], tie: [120, 30, 40], glasses: false, female: false },
  varga: { skin: [226, 192, 168], hair: [48, 36, 32], hairStyle: 'bun', age: 0.45, suit: [222, 222, 214], tie: null, glasses: true, female: true },
  nora: { skin: [232, 200, 176], hair: [150, 92, 52], hairStyle: 'curls', age: 0.3, suit: [70, 110, 120], tie: null, glasses: false, female: true },
  // the smiling training-film host from the employee orientation reels
  host: { skin: [230, 196, 170], hair: [212, 170, 96], hairStyle: 'curls', age: 0.25, suit: [168, 44, 60], tie: null, glasses: false, female: true },
  harlan: { skin: [206, 178, 160], hair: [30, 28, 28], hairStyle: 'slick', age: 0.6, suit: [36, 38, 44], tie: [30, 90, 96], glasses: false, female: false },
  child: { skin: [236, 206, 184], hair: [120, 70, 40], hairStyle: 'bob', age: 0.05, suit: [150, 150, 170], tie: null, glasses: false, female: false, child: true },
  child2: { skin: [216, 172, 140], hair: [36, 26, 22], hairStyle: 'pigtails', age: 0.05, suit: [170, 120, 140], tie: null, glasses: false, female: true, child: true },
  // more of the Hollow Pines children (the missing-person posters)
  child3: { skin: [196, 150, 118], hair: [24, 18, 16], hairStyle: 'curls', age: 0.05, suit: [90, 130, 90], tie: null, glasses: false, female: true, child: true },
  child4: { skin: [240, 214, 196], hair: [220, 180, 110], hairStyle: 'side', age: 0.05, suit: [120, 70, 60], tie: null, glasses: true, female: false, child: true },
  child5: { skin: [150, 104, 78], hair: [20, 16, 14], hairStyle: 'bob', age: 0.05, suit: [200, 170, 80], tie: null, glasses: false, female: false, child: true },
  child6: { skin: [232, 196, 170], hair: [170, 70, 40], hairStyle: 'pigtails', age: 0.05, suit: [80, 110, 170], tie: null, glasses: false, female: true, child: true },
  child7: { skin: [210, 170, 140], hair: [60, 44, 34], hairStyle: 'slick', age: 0.05, suit: [60, 60, 70], tie: [150, 40, 40], glasses: false, female: false, child: true },
  child8: { skin: [180, 132, 100], hair: [44, 30, 24], hairStyle: 'bun', age: 0.05, suit: [190, 110, 150], tie: null, glasses: true, female: true, child: true }
};
// the missing children on the posters: who, name, age, last seen
const MISSING_KIDS = [
  ['child', 'TOMMY ASHFORD', 8, 'THE PLAYROOM'], ['child2', 'MAE LINDQVIST', 7, 'THE DORMITORY'], ['child3', 'ROSA FAIRWEATHER', 9, 'THE TOY LINE'],
  ['child4', 'OLIVER PIKE', 10, 'THE FREIGHT YARD'], ['child5', 'SAMUEL ODUYA', 6, 'THE INFIRMARY'], ['child6', 'IVY CALLOWAY', 8, 'GAME STATION 3'],
  ['child7', 'HENRY VOSS', 11, 'THE CHAPEL'], ['child8', 'NELL BRANNIGAN', 9, 'THE TOYBOX']
];
function drawPortrait(c, x, y, w, h, who, t, talking, hideFace) {
  const P = PORTRAIT_PEOPLE[who];
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  const show = who.indexOf(':') > 0 && who !== 'monster:epx';
  if (who === 'monster:epx') who = 'monster';
  // backdrop: a dim office or workshop wall, vignetted
  let g = c.createRadialGradient(x + w / 2, y + h * 0.4, 10, x + w / 2, y + h / 2, w * 0.8);
  g.addColorStop(0, 'rgb(92,78,64)'); g.addColorStop(1, 'rgb(18,14,12)');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  if (show) drawShowcase(c, x, y, w, h, who, t);
  else if (who === 'monster') {
    // grainy, half-lit footage of the creature in its workshop days: the porcelain mask and grin in the dark
    const cx = x + w / 2, cy = y + h * 0.45, s = h * 0.32;
    c.fillStyle = 'rgb(30,70,80)'; c.beginPath(); c.moveTo(cx - s * 1.2, cy - s * 0.4); c.lineTo(cx, cy - s * 2.2); c.lineTo(cx + s * 1.2, cy - s * 0.4); c.fill();
    g = c.createRadialGradient(cx - s * 0.2, cy - s * 0.2, 2, cx, cy, s * 1.1); g.addColorStop(0, 'rgb(236,230,214)'); g.addColorStop(1, 'rgb(120,112,96)');
    c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, s * 0.95, s * 1.05, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(8,6,6)'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * s * 0.38, cy - s * 0.25, s * 0.26, s * 0.34, sx * -0.15, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgb(255,220,80)'; c.beginPath(); c.arc(cx + s * 0.38, cy - s * 0.22, s * 0.05, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(120,30,40)'; c.beginPath(); c.ellipse(cx, cy + s * 0.42, s * 0.7, s * 0.28, 0, 0, Math.PI); c.fill();
    c.fillStyle = 'rgb(232,226,206)'; for (let i = -5; i <= 5; i++) c.fillRect(cx + i * s * 0.11 - s * 0.045, cy + s * 0.4, s * 0.09, s * 0.16 - Math.abs(i) * 0.008 * s);
  } else {
    const cx = x + w / 2, kid = !!P.child, hs = h * (kid ? 0.25 : 0.29), cy = y + h * (kid ? 0.5 : 0.44);
    const sk = P.skin, col = (r, gg, b, a) => 'rgba(' + r + ',' + gg + ',' + b + ',' + (a === undefined ? 1 : a) + ')';
    const shade = (k, a) => col((sk[0] * k) | 0, (sk[1] * k) | 0, (sk[2] * k) | 0, a);
    // shoulders and clothes
    c.fillStyle = col(P.suit[0], P.suit[1], P.suit[2]);
    c.beginPath(); c.ellipse(cx, y + h + hs * 0.6, hs * 2.1, hs * 1.6, 0, 0, Math.PI * 2); c.fill();
    if (!P.female || who === 'varga') { c.fillStyle = 'rgb(232,228,218)'; c.beginPath(); c.moveTo(cx - hs * 0.45, cy + hs * 1.25); c.lineTo(cx, cy + hs * 1.9); c.lineTo(cx + hs * 0.45, cy + hs * 1.25); c.fill(); }
    if (P.tie) { c.fillStyle = col(P.tie[0], P.tie[1], P.tie[2]); c.beginPath(); c.moveTo(cx - hs * 0.1, cy + hs * 1.3); c.lineTo(cx + hs * 0.1, cy + hs * 1.3); c.lineTo(cx + hs * 0.14, cy + hs * 2.1); c.lineTo(cx, cy + hs * 2.3); c.lineTo(cx - hs * 0.14, cy + hs * 2.1); c.fill(); }
    // neck
    c.fillStyle = shade(0.8); c.fillRect(cx - hs * 0.3, cy + hs * 0.7, hs * 0.6, hs * 0.65);
    // hair behind the head
    c.fillStyle = col(P.hair[0], P.hair[1], P.hair[2]);
    if (P.hairStyle === 'curls') for (let k = 0; k < 14; k++) { const a = Math.PI * (0.9 + k / 13 * 1.2); c.beginPath(); c.arc(cx + Math.cos(a) * hs * 0.95, cy + Math.sin(a) * hs * 1.05 + hs * 0.1, hs * 0.32, 0, Math.PI * 2); c.fill(); }
    if (P.hairStyle === 'bob' || P.hairStyle === 'pigtails') { c.beginPath(); c.ellipse(cx, cy - hs * 0.05, hs * 1.08, hs * 1.12, 0, 0, Math.PI * 2); c.fill(); }
    if (P.hairStyle === 'pigtails') for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * hs * 1.1, cy + hs * 0.4, hs * 0.25, hs * 0.55, sx * 0.3, 0, Math.PI * 2); c.fill(); }
    // the face: an oval lit from the upper left with soft shadow on the far side
    g = c.createRadialGradient(cx - hs * 0.35, cy - hs * 0.35, hs * 0.1, cx, cy, hs * 1.15);
    g.addColorStop(0, shade(1.08)); g.addColorStop(0.6, shade(0.92)); g.addColorStop(1, shade(0.62));
    c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, hs * 0.82, hs * 1.02, 0, 0, Math.PI * 2); c.fill();
    // ears
    c.fillStyle = shade(0.85); for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * hs * 0.82, cy + hs * 0.05, hs * 0.12, hs * 0.2, 0, 0, Math.PI * 2); c.fill(); }
    // hair on top
    c.fillStyle = col(P.hair[0], P.hair[1], P.hair[2]);
    c.beginPath();
    if (P.hairStyle === 'side' || P.hairStyle === 'slick') { c.ellipse(cx + hs * 0.05, cy - hs * 0.7, hs * 0.86, hs * 0.48, -0.08, Math.PI, Math.PI * 2.05); }
    else if (P.hairStyle === 'bun') { c.ellipse(cx, cy - hs * 0.65, hs * 0.86, hs * 0.5, 0, Math.PI, Math.PI * 2); c.moveTo(cx + hs * 0.3, cy - hs * 1.15); c.arc(cx, cy - hs * 1.2, hs * 0.32, 0, Math.PI * 2); }
    else { c.ellipse(cx, cy - hs * 0.55, hs * 0.9, hs * 0.6, 0, Math.PI, Math.PI * 2); }
    c.fill();
    if (P.hairStyle === 'bob' || P.hairStyle === 'pigtails') { c.fillRect(cx - hs * 0.82, cy - hs * 0.6, hs * 1.64, hs * 0.3); }
    // eyes: whites, coloured iris, pupil, catchlight; brows; age lines
    for (const sx of [-1, 1]) {
      const ex = cx + sx * hs * 0.32, ey = cy - hs * 0.12;
      c.fillStyle = shade(0.75); c.beginPath(); c.ellipse(ex, ey + hs * 0.02, hs * 0.2, hs * 0.12, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgb(236,232,224)'; c.beginPath(); c.ellipse(ex, ey, hs * 0.16, hs * 0.075, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = who === 'nora' || who === 'child' ? 'rgb(70,110,130)' : 'rgb(80,60,40)'; c.beginPath(); c.arc(ex, ey, hs * 0.066, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgb(12,10,10)'; c.beginPath(); c.arc(ex, ey, hs * 0.032, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(ex - hs * 0.03, ey - hs * 0.04, hs * 0.025, hs * 0.025);
      c.strokeStyle = col(P.hair[0] * 0.8 | 0, P.hair[1] * 0.8 | 0, P.hair[2] * 0.8 | 0); c.lineWidth = hs * 0.06;
      c.beginPath(); c.moveTo(ex - hs * 0.18, ey - hs * 0.18 - (who === 'harlan' ? sx * -hs * 0.04 : 0)); c.lineTo(ex + hs * 0.18, ey - hs * 0.2); c.stroke();
      if (P.age > 0.5) { c.strokeStyle = shade(0.7, 0.7); c.lineWidth = 1; c.beginPath(); c.moveTo(ex + sx * hs * 0.2, ey + hs * 0.04); c.lineTo(ex + sx * hs * 0.3, ey + hs * 0.12); c.stroke(); }
      if (P.glasses) { c.strokeStyle = 'rgb(40,34,30)'; c.lineWidth = 2; c.beginPath(); c.arc(ex, ey, hs * 0.22, 0, Math.PI * 2); c.stroke(); }
    }
    // nose with a shadow on one side, a mouth that moves while they speak
    c.fillStyle = shade(0.72); c.beginPath(); c.moveTo(cx, cy - hs * 0.05); c.lineTo(cx + hs * 0.1, cy + hs * 0.3); c.lineTo(cx - hs * 0.06, cy + hs * 0.32); c.fill();
    const mo = talking ? Math.abs(Math.sin(t * 13)) * hs * 0.08 : 0;
    c.fillStyle = P.female ? 'rgb(170,70,80)' : shade(0.55); c.beginPath(); c.ellipse(cx, cy + hs * 0.55, hs * 0.24, hs * 0.05 + mo, 0, 0, Math.PI * 2); c.fill();
    if (mo > 1) { c.fillStyle = 'rgb(30,14,14)'; c.beginPath(); c.ellipse(cx, cy + hs * 0.56, hs * 0.18, mo * 0.7, 0, 0, Math.PI * 2); c.fill(); }
    if (P.beard === 'moustache') { c.fillStyle = col(P.hair[0], P.hair[1], P.hair[2]); c.beginPath(); c.ellipse(cx - hs * 0.13, cy + hs * 0.43, hs * 0.16, hs * 0.06, 0.2, 0, Math.PI * 2); c.ellipse(cx + hs * 0.13, cy + hs * 0.43, hs * 0.16, hs * 0.06, -0.2, 0, Math.PI * 2); c.fill(); }
    if (P.age > 0.5) { c.strokeStyle = shade(0.65, 0.6); c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx - hs * 0.32, cy + hs * 0.35); c.quadraticCurveTo(cx - hs * 0.36, cy + hs * 0.55, cx - hs * 0.3, cy + hs * 0.66); c.moveTo(cx + hs * 0.32, cy + hs * 0.35); c.quadraticCurveTo(cx + hs * 0.36, cy + hs * 0.55, cx + hs * 0.3, cy + hs * 0.66); c.stroke(); }
    // blush on the children
    if (kid) { c.fillStyle = 'rgba(220,100,100,0.25)'; for (const sx of [-1, 1]) { c.beginPath(); c.arc(cx + sx * hs * 0.45, cy + hs * 0.25, hs * 0.16, 0, Math.PI * 2); c.fill(); } }
    // not known yet: the face is blacked out with a square
    if (hideFace) { c.fillStyle = 'rgb(0,0,0)'; c.fillRect(cx - hs * 1.12, cy - hs * 1.18, hs * 2.24, hs * 2.2); }
  }
  // old film: sepia wash, grain and a vignette
  c.fillStyle = 'rgba(120,90,50,0.18)'; c.fillRect(x, y, w, h);
  for (let i = 0; i < 140; i++) { c.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '255,255,255' : '0,0,0') + ',' + (Math.random() * 0.12) + ')'; c.fillRect(x + Math.random() * w, y + Math.random() * h, 1.5, 1.5); }
  g = c.createRadialGradient(x + w / 2, y + h / 2, h * 0.3, x + w / 2, y + h / 2, w * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  c.restore();
}

const VHS = {
  canvas: null, ctx: null, tape: null, tapeId: -1, line: 0, chars: 0, charAcc: 0, time: 0, glitch: 0, done: null,
  lastChar: 0, roll: 0, tear: 0, holdAfterLine: 0,
  // the spoken voice of the line on screen: which line it was started for, whether it is being spoken, and how
  // long it has been quiet since
  voiceLine: -1, voiced: false, quiet: 0,
  init() {
    this.canvas = document.getElementById('vhsCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.bg = this.ctx.createLinearGradient(0, 0, 0, 360);
    this.bg.addColorStop(0, VHS_COLORS.bgTop); this.bg.addColorStop(1, VHS_COLORS.bgBot);
  },
  play(id, onDone) {
    this.tape = TAPES[id]; this.tapeId = id; this.line = 0; this.chars = 0; this.charAcc = 0; this.time = 0; this.glitch = 0.6;
    this.done = onDone; this.holdAfterLine = 0; this.voiceLine = -1; this.voiced = false; this.quiet = 0;
    sfx('tapeInsert');
    // the tape has the floor: whoever was talking stops, and nobody else speaks until it ends
    if (typeof Dialogue !== 'undefined') Dialogue.tapeStart();
  },
  // who is talking on a line: the tape's narrator, or a per-line override
  speakerFor(line) { const tp = this.tape; return (tp.voices && tp.voices[line]) || tp.voice || 'STAFF'; },
  // speak the line on screen in its speaker's voice, under a bed of old-tape hiss. A tape on an in-world TV is
  // quieter the further away you stand, and never talks over a character who is already speaking
  startLineVoice() {
    const tp = this.tape, who = this.speakerFor(this.line), text = tp.lines[this.line];
    this.voiceLine = this.line; this.voiced = false; this.quiet = 0;
    let vol = 1;
    const tv = typeof Game !== 'undefined' && Game.tv;
    if (tv && tv.tp && tv.tp.pos && typeof Player !== 'undefined') { const b = Player.body.pos; vol = clamp(1.2 - Math.hypot(b[0] - tv.tp.pos[0], b[2] - tv.tp.pos[2]) / 14, 0.25, 1); }
    // (the tape has the floor - Dialogue holds everyone else's lines while it plays - so this only guards a
    // voice that is still finishing a word)
    const busy = !!tv && typeof Dialogue !== 'undefined' && !!Dialogue.current && !Dialogue.current.cutAt;
    if (!busy && Voices.enabled()) { Voices.speak(who, text, { owner: 'vhs', vol }); this.voiced = Voices.owner === 'vhs' && Voices.startedAt > 0; }
    sfx('voiceBed', null, { who, dur: 1.2 + text.length * 0.065, tape: true, loud: LOUD_LINE.test(text) });
    if (SCREAM_LINE.test(text)) sfx('voiceScream', null, { who, dur: 1.3 });
  },
  stopVoice() { if (typeof Voices !== 'undefined') Voices.stopOwn('vhs'); this.voiced = false; },
  // pull the tape without its ending (a checkpoint load, a new game): silence it too
  halt() { this.stopVoice(); this.tape = null; this.done = null; if (typeof Dialogue !== 'undefined') Dialogue.tapeEnd(); },
  advance() {
    if (!this.tape) return;
    const text = this.tape.lines[this.line];
    if (this.chars < text.length) { this.chars = text.length; return; }
    this.stopVoice();
    this.line++; this.chars = 0; this.charAcc = 0; this.holdAfterLine = 0; this.glitch = Math.max(this.glitch, 0.35);
    sfx('tapeGlitch');
    if (this.line >= this.tape.lines.length) this.finish();
  },
  finish() {
    if (this.tape && this.tape.reveals) TapeFaces.reveal(this.tape.reveals);
    this.stopVoice();
    const cb = this.done;
    this.tape = null; this.done = null;
    if (cb) cb();
    // (lines held while it played come after anything that breaks into the screen as it ends)
    if (typeof Dialogue !== 'undefined') Dialogue.tapeEnd();
  },
  update(dt) {
    if (!this.tape) return;
    // (the admin panel's SKIP EVERY VHS TAPE: it ends the moment it starts, its ending still played out)
    if (typeof Admin !== 'undefined' && Admin.skipTapes) { this.finish(); return; }
    this.time += dt;
    const text = this.tape.lines[this.line];
    if (this.voiceLine !== this.line) this.startLineVoice();
    // a character starting a line over the tape cuts its voice off: the subtitle carries on with blips
    const speaking = this.voiced && Voices.active('vhs');
    if (this.voiced && !speaking && this.chars < text.length && Voices.active() && Voices.owner !== 'vhs') this.voiced = false;
    this.quiet = speaking ? 0 : this.quiet + dt;
    // typewriter: 30 chars/s with pauses on punctuation and voice blips per character; while the line is spoken
    // aloud the subtitle runs at the pace of the voice instead (about 15 chars/s) and the blips stay quiet
    if (this.chars < text.length) {
      this.charAcc += dt * (this.voiced ? 15 : 30);
      while (this.charAcc >= 1 && this.chars < text.length) {
        const ch = text[this.chars];
        this.chars++;
        this.charAcc -= ch === '.' || ch === ',' || ch === ':' ? 6 : 1;
        if (ch !== ' ' && ch !== '.' && ch !== ',' && !speaking) {
          const vowel = 'aeiouAEIOU'.indexOf(ch) >= 0 ? 1.18 : 1;
          const wob = 1 + 0.12 * Math.sin(this.chars * 1.7) + (this.glitch > 0.2 ? -0.25 : 0);
          sfx('voiceBlip', null, this.tape.pitch * vowel * wob);
        }
      }
    } else {
      this.holdAfterLine += dt;
    }
    // the next line waits for the voice to finish (then a short beat), or 3.2 s on a silent tape; capped in case
    // speech stalls
    const ready = this.voiced ? (this.quiet > 0.9 && this.holdAfterLine > 0.6) || this.holdAfterLine > 18 : this.holdAfterLine > 3.2;
    if (this.chars >= text.length && ready) { this.holdAfterLine = 0; this.advance(); }
    if (this.chars < text.length) this.holdAfterLine = 0;
    this.glitch = Math.max(0, this.glitch - dt * 0.8);
    if (gameRng() < dt * 0.35) { this.glitch = 0.5 + gameRng() * 0.4; sfx('tapeGlitch'); }
    this.draw();
  },
  // Harlan Smithers breaks into the set: his face from the office monitors, smeared with red static
  drawHijack(t, who) {
    const c = this.ctx, W = 640, H = 360;
    if (!c) return;
    if (who === 'CHERUB_COLD' || who === 'CHERUB') {
      c.fillStyle = 'rgb(26,4,8)'; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(160,10,20,0.35)'; c.fillRect(0, 0, W, H);
      const talking = Voices.active() || (typeof Dialogue !== 'undefined' && !!Dialogue.current);
      c.strokeStyle = 'rgb(255,59,46)'; c.lineWidth = 2; c.beginPath();
      for (let i = 0; i <= 560; i += 3) { const a = talking ? 0.3 + 0.7 * Math.abs(Math.sin(t * 6 + i * 0.013)) : 0.05, v = Math.sin(i * 0.13 + t * 18) * Math.sin(i * 0.027 + t * 2.5) * a * 60; i ? c.lineTo(40 + i, 190 + v) : c.moveTo(40 + i, 190 + v); }
      c.stroke();
      // the winding key, turning slowly
      c.save(); c.translate(W / 2, 92); c.rotate(t * 1.2); c.fillStyle = 'rgb(200,160,70)';
      for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 22, 0, 18, 11, 0, 0, Math.PI * 2); c.fill(); }
      c.fillRect(-4, -5, 8, 10); c.restore();
      for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(255,120,120,' + (Math.random() * 0.14) + ')'; c.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 30, 2); }
      c.fillStyle = 'rgba(255,59,46,0.9)'; c.font = 'bold 22px monospace'; c.textBaseline = 'top';
      if (Math.sin(t * 3) > -0.5) c.fillText('AUDIO ONLY // SUBJECT 1105', 20, 18);
      return;
    }
    if (Cast.screenCanvas) { Cast.drawScreen(t); c.imageSmoothingEnabled = false; c.drawImage(Cast.screenCanvas, 0, 0, W, H); c.imageSmoothingEnabled = true; }
    else { c.fillStyle = 'rgb(10,4,6)'; c.fillRect(0, 0, W, H); }
    c.fillStyle = 'rgba(160,10,20,0.22)'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 120; i++) { c.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.18) + ')'; c.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 40, 2); }
    const band = (t * 90) % H; c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(0, band, W, 18);
    c.fillStyle = 'rgba(255,70,60,0.9)'; c.font = 'bold 22px monospace'; c.textBaseline = 'top';
    if (Math.sin(t * 5) > -0.3) c.fillText('SIGNAL OVERRIDE // H.SMITHERS', 20, 18);
  },
  draw() {
    const c = this.ctx, W = 640, H = 360, t = this.time, tp = this.tape;
    if (!c || !tp) return;
    c.fillStyle = this.bg; c.fillRect(0, 0, W, H);
    // header bar with the original company mark (cog + spool)
    c.fillStyle = VHS_COLORS.bar; c.fillRect(0, 0, W, 44);
    this.drawLogo(c, 28, 22, 14, t);
    c.fillStyle = VHS_COLORS.text; c.font = 'bold 16px monospace'; c.textBaseline = 'middle';
    c.fillText('POSIE PLAYWRIGHT', 52, 16);
    c.font = '11px monospace'; c.fillStyle = VHS_COLORS.cog; c.fillText(tp.label + '  //  ' + tp.title, 52, 32);
    // presenter
    const talking = this.chars < tp.lines[this.line].length;
    if (tp.presenter === 'mascot') this.drawMascot(c, 470, 170, t, talking);
    else if (tp.presenter === 'portrait') { const who = tp.people[Math.min(this.line, tp.people.length - 1)]; drawPortrait(c, 360, 50, 250, 190, who, t, talking, !TapeFaces.revealed(who)); }
    else this.drawWave(c, 360, 90, 250, 140, t, talking);
    // subtitle box with chroma-fringed text
    c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(24, 250, W - 48, 86);
    const shown = tp.lines[this.line].slice(0, this.chars);
    this.wrapText(c, shown, 40, 272, W - 80, 18);
    // timecode
    const secs = Math.floor(t), frames = Math.floor((t % 1) * 30);
    c.font = '12px monospace'; c.fillStyle = VHS_COLORS.timecode;
    c.fillText('PLAY ▶ 00:' + String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0') + ':' + String(frames).padStart(2, '0'), 470, 236);
    c.fillText('TAPE ' + (this.tapeId + 1) + '/' + TAPES.length + '  LINE ' + (this.line + 1) + '/' + tp.lines.length, 40, 236);
    // tracking tear: shift horizontal slices of the frame
    const gl = this.glitch;
    if (gl > 0.05) {
      const n = 1 + Math.floor(gl * 6);
      for (let i = 0; i < n; i++) {
        const y = Math.floor(gameRng() * H), h = 2 + Math.floor(gameRng() * 14), dx = Math.floor((gameRng() - 0.5) * 60 * gl);
        c.drawImage(this.canvas, 0, y, W, h, dx, y, W, h);
      }
      c.globalAlpha = gl * 0.5; c.fillStyle = VHS_COLORS.noise;
      for (let i = 0; i < 40 * gl; i++) c.fillRect(gameRng() * W, gameRng() * H, 1 + gameRng() * 30, 1);
      c.globalAlpha = 1;
    }
    // rolling tracking bar
    const by = ((t * 40) % (H + 40)) - 20;
    c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(0, by, W, 10);
    // scanlines
    c.fillStyle = 'rgba(0,0,0,0.18)';
    for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
  },
  wrapText(c, text, x, y, maxW, lh) {
    c.font = 'bold 15px monospace';
    const words = text.split(' ');
    let line = '', yy = y;
    const flush = s => {
      c.fillStyle = VHS_COLORS.red; c.fillText(s, x - 1.5, yy);
      c.fillStyle = VHS_COLORS.cyan; c.fillText(s, x + 1.5, yy);
      c.fillStyle = VHS_COLORS.text; c.fillText(s, x, yy);
      yy += lh;
    };
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (c.measureText(test).width > maxW && line) { flush(line); line = w; } else line = test;
    }
    if (line) flush(line);
  },
  drawLogo(c, x, y, r, t) {
    c.save(); c.translate(x, y); c.rotate(t * 0.6);
    c.fillStyle = VHS_COLORS.cog;
    for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillRect(-2.5, -r - 3, 5, 6); }
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = VHS_COLORS.bar; c.beginPath(); c.arc(0, 0, r * 0.55, 0, Math.PI * 2); c.fill();
    c.fillStyle = VHS_COLORS.thread; c.fillRect(-r * 0.5, -2, r, 4);
    c.restore();
  },
  // "Bobbin", the original spool mascot of the tapes
  drawMascot(c, x, y, t, talking) {
    const bob = Math.sin(t * 2.4) * 4;
    c.save(); c.translate(x, y + bob);
    c.fillStyle = VHS_COLORS.body;
    c.fillRect(-58, -78, 116, 16); c.fillRect(-58, 50, 116, 16);
    c.fillStyle = VHS_COLORS.thread;
    for (let i = 0; i < 7; i++) c.fillRect(-46, -60 + i * 16, 92, 12);
    c.fillStyle = VHS_COLORS.body;
    c.beginPath(); c.arc(-18, -16, 12, 0, Math.PI * 2); c.arc(18, -16, 12, 0, Math.PI * 2); c.fill();
    c.fillStyle = VHS_COLORS.bgBot;
    const blink = (t % 3.3) < 0.12;
    if (!blink) { c.beginPath(); c.arc(-18, -16, 4, 0, Math.PI * 2); c.arc(18, -16, 4, 0, Math.PI * 2); c.fill(); }
    else { c.fillRect(-26, -17, 16, 2); c.fillRect(10, -17, 16, 2); }
    const mouth = talking ? 4 + Math.abs(Math.sin(t * 18)) * 10 : 3;
    c.fillRect(-16, 14, 32, mouth);
    c.strokeStyle = VHS_COLORS.body; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-58, 0); c.lineTo(-86, -26 + Math.sin(t * 3) * 10); c.moveTo(58, 0); c.lineTo(86, -30 + Math.cos(t * 3) * 10); c.stroke();
    c.restore();
  },
  drawWave(c, x, y, w, h, t, talking) {
    c.strokeStyle = VHS_COLORS.bar; c.lineWidth = 1;
    c.strokeRect(x, y, w, h);
    for (let gx = x; gx < x + w; gx += 25) { c.beginPath(); c.moveTo(gx, y); c.lineTo(gx, y + h); c.stroke(); }
    c.strokeStyle = VHS_COLORS.wave; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i <= w; i += 2) {
      const a = talking ? (0.4 + 0.6 * Math.abs(Math.sin(t * 7 + i * 0.01))) : 0.08;
      const v = Math.sin(i * 0.15 + t * 20) * Math.sin(i * 0.031 + t * 3) * a * h * 0.42;
      if (i === 0) c.moveTo(x + i, y + h / 2 + v); else c.lineTo(x + i, y + h / 2 + v);
    }
    c.stroke();
    c.fillStyle = VHS_COLORS.red; c.beginPath(); c.arc(x + 12, y + 12, 5, 0, Math.PI * 2); c.fill();
  }
};

// ---------- settings ----------
const pct = v => Math.round(v * 100) + '%';
// =====================================================================================
// THE START OF THE GAME, page by page, while the factory is built behind it (the pictures are css in shell.html):
//   1 the warning (waits for a key: that first press is also what lets the browser play sound)
//   2 MOTH ENTERTAINMENT   3 CLAUDE GAME STUDIO   4 how the game saves
// and then the main menu, straight away: its song starts there, and if the factory isn't quite finished the Loader
// carries on behind the menu's picture (Entering's black screen waits for it if you are quicker). A key turns the
// page. Automated test runs see none of it: they get the menu once everything is ready.
// =====================================================================================
const SPLASH_PAGES = [0, 0, 6.8, 5.2, 5.4], SPLASH_LEAVE = 0.42;
const Splash = {
  page: 0, t0: 0, tOut: -1,
  auto() { return /[?&](test=1|nosplash)/.test(location.search) || (typeof navigator !== 'undefined' && navigator.webdriver && !/[?&]splash/.test(location.search)); },
  start() {
    const el = this.el = document.getElementById('loading'); if (!el) return;
    this.tOut = -1;
    if (this.auto()) return;
    this.turn(1);
    const press = e => {
      if (this.tOut >= 0 || state !== STATE.BOOT_LOADING) { window.removeEventListener('keydown', press); window.removeEventListener('pointerdown', press); return; }
      if (e.repeat || this.age() < 0.25) return;
      Audio.init();
      this.turn(this.page + 1);
    };
    window.addEventListener('keydown', press); window.addEventListener('pointerdown', press);
  },
  age() { return (performance.now() - this.t0) / 1000; },
  turn(n) {
    if (n > 4) { this.leave(); return; }
    for (let k = 1; k <= 4; k++) this.el.classList.toggle('s' + k, k === n);
    this.page = n; this.t0 = performance.now();
    const sound = [null, null, 'bootMoth', 'bootClaude', 'tapeInsert'][n], A = typeof Audio !== 'undefined' ? Audio : null;
    if (sound && A && A.ctx) { if (A.ctx.state === 'running') sfx(sound); else A.ctx.resume().then(() => { if (this.page === n) sfx(sound); }, () => {}); }
  },
  // the last page fades and the main menu's picture is there behind it
  leave() {
    if (this.tOut >= 0) return;
    this.tOut = performance.now(); document.getElementById('facade').classList.add('on'); this.el.classList.add('leave');
  },
  // every frame of the pages: turns one when it has run its time and gets the menu's song ready; then the menu
  tick() {
    if (this.auto() || !this.el) { if (Loader.done) setState(STATE.MAIN_MENU); return; }
    if (this.tOut >= 0) { if ((performance.now() - this.tOut) / 1000 > SPLASH_LEAVE) setState(STATE.MAIN_MENU); return; }
    if (this.page > 1 && this.age() > SPLASH_PAGES[this.page]) this.turn(this.page + 1);
    if (typeof MenuTheme !== 'undefined' && Audio.ctx && Audio.ctx.state === 'running') MenuTheme.prepare();
  }
};
// wings in the dark, then something very large and low arriving under them
SFX.bootMoth = function (t) {
  const out = Audio.buses.ui, ctx = Audio.ctx;
  for (let i = 0; i < 34; i++) { const k = i / 34, v = 0.16 * Math.sin(Math.PI * Math.min(1, k * 1.15)) + 0.01; Audio.noise(t + 0.1 + i * 0.052 + Math.random() * 0.008, 0.045, v, 420 + 380 * Math.sin(k * 9) + Math.random() * 160, 'bandpass', out, 0.9); }
  Audio.tone(t + 0.5, 'sine', 41, 36, 5.2, 0.5, out, 2.2); Audio.tone(t + 0.5, 'triangle', 82.4, 81.6, 5.0, 0.1, out, 2.4);
  Audio.tone(t + 0.9, 'sine', 123.5, 122.4, 4.6, 0.07, out, 2.2); Audio.tone(t + 1.6, 'sine', 174.6, 172.8, 3.8, 0.05, out, 1.6);
  Audio.noise(t + 0.4, 5.0, 0.05, 180, 'lowpass', out);
  if (Audio.verbIn && ctx) Audio.tone(t + 2.6, 'sine', 698, 692, 2.6, 0.02, out, 0.5);
};
// three soft warm notes and a breath of air
SFX.bootClaude = function (t) {
  const out = Audio.buses.ui;
  [[0.15, 293.7], [0.42, 440], [0.7, 659.3], [1.02, 880]].forEach(([d, f], i) => { Audio.tone(t + d, 'sine', f, f * 0.999, 3.2 - d * 0.6, 0.12 - i * 0.018, out, 0.02); Audio.tone(t + d, 'triangle', f * 2, f * 1.998, 1.6, 0.018, out, 0.03); });
  Audio.tone(t + 0.1, 'sine', 146.8, 146.4, 3.8, 0.1, out, 0.6); Audio.noise(t, 1.6, 0.02, 5200, 'highpass', out);
};

const Settings = {
  values: Object.assign({}, SETTINGS_DEFAULT),
  binds: {}, capturing: null, tab: 'CONTROLS', row: 0, showBinds: false,
  tabs: ['CONTROLS', 'DISPLAY', 'GRAPHICS', 'AUDIO', 'VOICES', 'INTERFACE'],
  // one small line-art icon per tab (screen + mouse, monitor, gear, speaker, microphone, speech bubble)
  icons: {
    CONTROLS: '<svg viewBox="0 0 24 24"><rect x="2" y="4" width="13" height="10" rx="1"/><path d="M6 18h5M8.5 14v4"/><rect x="17" y="9" width="5" height="9" rx="2.5"/><path d="M19.5 9v3"/></svg>',
    DISPLAY: '<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="13" rx="1"/><path d="M8 21h8M12 16v5"/></svg>',
    GRAPHICS: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
    AUDIO: '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>',
    VOICES: '<svg viewBox="0 0 24 24"><rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
    INTERFACE: '<svg viewBox="0 0 24 24"><path d="M3 4h18v12H9l-5 4v-4H3z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="10" r="1"/><circle cx="16" cy="10" r="1"/></svg>'
  },
  schema: [
    { tab: 'CONTROLS', sub: 'MOUSE AND KEYBOARD', key: 'sensX', label: 'CAMERA SENSITIVITY', type: 'range', min: 0.2, max: 3, step: 0.05, fmt: v => Math.round(v / 3 * 100) + '%', desc: 'How fast the camera turns with the mouse or the right stick.' },
    { tab: 'CONTROLS', key: 'sensY', label: 'VERTICAL SENSITIVITY', type: 'range', min: 0.2, max: 3, step: 0.05, fmt: v => Math.round(v / 3 * 100) + '%', desc: 'Up and down look speed. Follows camera sensitivity until you set it yourself.' },
    { tab: 'CONTROLS', key: 'invertY', label: 'INVERT Y-AXIS', type: 'check', desc: 'Flip vertical aiming: push up to look down.' },
    { tab: 'CONTROLS', key: 'crouchToggle', label: 'TOGGLE CROUCH', type: 'check', desc: 'Press crouch once to stay low, press again to stand. Off: hold to crouch.' },
    { tab: 'CONTROLS', key: 'sprintToggle', label: 'TOGGLE SPRINT', type: 'check', desc: 'Press sprint once to keep running until you stop. Off: hold to sprint.' },
    { tab: 'CONTROLS', sub: 'CONTROLLER', key: 'buttonIcons', label: 'BUTTON ICON TYPE', type: 'select', options: ['TYPE A', 'TYPE B'], desc: 'TYPE A: lettered face buttons (A B X Y). TYPE B: shape face buttons (cross, circle, square, triangle). Changes the button names in menu prompts.' },
    { tab: 'CONTROLS', key: 'padLayout', label: 'CONTROLLER MAPPING', type: 'select', options: ['DEFAULT', 'SOUTHPAW'], desc: 'DEFAULT: move with the left stick, look with the right. SOUTHPAW: the sticks swap.' },
    { tab: 'CONTROLS', key: 'vibration', label: 'VIBRATION', type: 'range', min: 0, max: 1, step: 0.05, fmt: v => v > 0 ? pct(v) : 'OFF', desc: 'Controller rumble strength for hits, slams and jumpscares.' },
    { tab: 'DISPLAY', key: 'windowMode', label: 'WINDOW MODE', type: 'select', options: ['FULLSCREEN', 'BORDERLESS', 'WINDOWED'], names: { BORDERLESS: 'BORDERLESS WINDOWED' }, desc: 'Fullscreen takes the whole screen (the browser needs one click first). Borderless hides the browser bars. Windowed stays in the tab.' },
    { tab: 'DISPLAY', key: 'resolution', label: 'RESOLUTION', type: 'select', options: ['NATIVE', '2560x1440', '1920x1080', '1600x900', '1280x720', '960x540'], desc: 'The size the game renders at before it is scaled to your window. NATIVE matches your screen.' },
    { tab: 'DISPLAY', key: 'fpsLimit', label: 'FRAME RATE LIMIT', type: 'select', options: ['30', '60', '120', '144', 'UNLIMITED'], desc: 'The most frames per second the game will draw. A lower cap keeps laptops cool and quiet.' },
    { tab: 'DISPLAY', key: 'vsync', label: 'VERTICAL SYNC', type: 'check', desc: 'Lock frames to your display refresh to stop tearing.' },
    { tab: 'DISPLAY', key: 'fov', label: 'FIELD OF VIEW', type: 'range', min: 80, max: 120, step: 1, fmt: v => v + '°', desc: 'How wide you can see, from 80 to 120 degrees. Default 90.' },
    { tab: 'DISPLAY', key: 'brightness', label: 'GAMMA', type: 'range', min: 0.5, max: 1.6, step: 0.02, fmt: v => (2.2 * v).toFixed(1), desc: 'Overall brightness. 2.2 is the intended look: the logo should be barely visible in the dark.' },
    { tab: 'GRAPHICS', key: 'preset', label: 'SETTINGS PRESET', type: 'select', options: ['CUSTOM', 'MOBILE', 'LOW', 'MEDIUM', 'HIGH', 'EPIC', 'MY PRESET'], desc: 'Sets every graphics and display option at once. MOBILE is for phones and tablets: smooth and cool, no lag. MY PRESET loads the settings you saved below. Changing any option yourself makes it CUSTOM.' },
    { tab: 'GRAPHICS', key: 'savePreset', label: 'SAVE MY PRESET', type: 'button', text: 'SAVE CURRENT SETTINGS', action: () => Settings.saveMyPreset(), desc: 'Stores every setting you have now (graphics, display, audio, controls, interface) as MY PRESET, so you can switch back to it any time.' },
    { tab: 'GRAPHICS', key: 'quality', label: 'OVERALL QUALITY PRESET', type: 'select', options: QUALITY_ORDER, desc: 'Sets render scale, ambient occlusion, volumetric light, bloom and the number of lights together.' },
    { tab: 'GRAPHICS', key: 'resScale', label: 'RESOLUTION SCALE', type: 'range', min: 50, max: 100, step: 5, fmt: v => v + '%', desc: 'Renders fewer pixels and scales them up. The biggest speed-up on a slow GPU.' },
    { tab: 'GRAPHICS', key: 'antiAliasing', label: 'ANTI-ALIASING', type: 'select', options: ['OFF', 'FXAA'], desc: 'Smooths jagged edges. FXAA is a fast post filter (temporal TAA and TSR are not available in this renderer).' },
    { tab: 'GRAPHICS', key: 'textureQuality', label: 'TEXTURE QUALITY', type: 'select', options: ['LOW', 'MEDIUM', 'HIGH', 'EPIC'], desc: 'Texture sharpness and filtering. LOW saves video memory.' },
    { tab: 'GRAPHICS', key: 'shadowQuality', label: 'SHADOW QUALITY', type: 'select', options: ['OFF', 'LOW', 'MEDIUM', 'HIGH', 'EPIC'], desc: 'Flashlight shadow resolution and softness.' },
    { tab: 'GRAPHICS', key: 'vfxQuality', label: 'EFFECTS / VFX QUALITY', type: 'select', options: ['LOW', 'MEDIUM', 'HIGH', 'EPIC'], desc: 'Particles, sparks, steam, gel and how many small lights are drawn.' },
    { tab: 'GRAPHICS', key: 'postProcessing', label: 'POST-PROCESSING', type: 'select', options: ['LOW', 'MEDIUM', 'HIGH', 'EPIC'], desc: 'Ambient occlusion, bloom and light shafts in the haze.' },
    { tab: 'GRAPHICS', key: 'viewDistance', label: 'VIEW DISTANCE', type: 'select', options: ['LOW', 'MEDIUM', 'HIGH', 'EPIC'], desc: 'How far you can see through the factory haze before it swallows everything.' },
    { tab: 'GRAPHICS', key: 'fpsCounter', label: 'TOGGLE FPS COUNTER', type: 'check', desc: 'Shows the real frame rate in the top right corner.' },
    { tab: 'GRAPHICS', key: 'dynRes', label: 'DYNAMIC RESOLUTION', type: 'check', desc: 'Keeps the game smooth: when the frame rate drops, the 3D image is drawn a little smaller until it recovers.' },
    { tab: 'AUDIO', key: 'master', label: 'MASTER VOLUME', type: 'range', min: 0, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '', desc: 'Everything at once.' },
    { tab: 'AUDIO', key: 'music', label: 'MUSIC VOLUME', type: 'range', min: 0, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '', desc: 'The score and the chase music.' },
    { tab: 'AUDIO', key: 'sfx', label: 'SFX VOLUME', type: 'range', min: 0, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '', desc: 'Machines, footsteps, the GrabPack and everything that moves in the dark.' },
    { tab: 'AUDIO', key: 'dialogue', label: 'DIALOGUE VOLUME', type: 'range', min: 0, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '', desc: 'Characters, tapes and Harlan Smithers on the screens.' },
    { tab: 'AUDIO', key: 'voices', label: 'CHARACTER VOICES', type: 'check', desc: 'The characters say their lines out loud. Off: they chirp and murmur instead.' },
    { tab: 'VOICES', key: 'myVoices', label: 'USE MY VOICES', type: 'check', desc: 'Play the lines you recorded here. Off: the built-in voices, without losing your recordings.' },
    { tab: 'VOICES', key: 'lineGaps', label: 'LINES NOT RECORDED YET', type: 'select', options: ['builtin', 'text'], names: { text: 'SUBTITLES ONLY', builtin: 'BUILT-IN VOICE' }, desc: 'What a character you gave a voice does with a line you have not recorded yet: the built-in voice says it, so every line is heard, or only its subtitle shows, so nobody ever changes voice.' },
    { tab: 'VOICES', key: 'voiceFill', label: 'FINISH MISSING LINES WHILE I PLAY', type: 'check', desc: 'While your key is in, the game records the lines still missing from the voices you have started, in the background.' },
    { tab: 'VOICES', key: 'fishModel', label: 'FISH AUDIO MODEL', type: 'select', options: ['s3-pro-free', 's3-pro', 's2.1-pro'], names: { 's3-pro-free': 'S3 PRO (FREE)', 's3-pro': 'S3 PRO', 's2.1-pro': 'S2.1 PRO' }, desc: 'What records the lines. The free one is limited by Fish Audio and can be slower. The others use the credit on your Fish Audio account.' },
    { tab: 'INTERFACE', key: 'adminBtn', label: 'ADMIN BUTTON', type: 'button', text: () => typeof Admin !== 'undefined' && Admin.buttonShown() ? 'HIDE IT' : 'SHOW IT', action: () => { if (typeof Admin !== 'undefined') Admin.showButton(!Admin.buttonShown()); }, desc: "Shows or hides the ADMIN button in the top corner. On a keyboard the ' (apostrophe) key or F9 does the same at any time." },
    { tab: 'INTERFACE', key: 'language', label: 'LANGUAGE', type: 'select', options: ['ENGLISH'], desc: 'Text and subtitle language.' },
    { tab: 'INTERFACE', key: 'subtitles', label: 'SUBTITLES', type: 'check', desc: 'Show what everyone says, and hints, at the bottom of the screen.' },
    { tab: 'INTERFACE', key: 'subtitleSize', label: 'SUBTITLE SIZE', type: 'select', options: ['SMALL', 'MEDIUM', 'LARGE'], desc: 'How big subtitles are.' },
    { tab: 'INTERFACE', key: 'subtitleBg', label: 'SUBTITLE BACKGROUND OPACITY', type: 'range', min: 0, max: 1, step: 0.05, fmt: pct, desc: 'How dark the box behind subtitles is.' },
    { tab: 'INTERFACE', key: 'filmGrain', label: 'FILM GRAIN', type: 'flag', on: 0.5, desc: 'A fine moving grain over the picture.' },
    { tab: 'INTERFACE', key: 'motionBlur', label: 'MOTION BLUR', type: 'flag', on: 0.35, desc: 'Blur when the camera turns quickly.' },
    { tab: 'INTERFACE', key: 'vignette', label: 'VIGNETTE', type: 'check', desc: 'Darkened screen corners.' },
    { tab: 'INTERFACE', key: 'cameraShake', label: 'CAMERA / UI SHAKE', type: 'check', desc: 'Camera shake, head bob and screen jolts. Turn off if motion makes you uncomfortable.' }
  ],
  tabOf(s) { return s.tabAlias || s.tab; },
  load() {
    const saved = loadJSON('settings');
    if (saved) {
      for (const s of this.schema) {
        const v = saved[s.key];
        if (s.type === 'range' && typeof v === 'number' && Number.isFinite(v)) this.values[s.key] = clamp(v, s.min, s.max);
        else if (s.type === 'check' && typeof v === 'boolean') this.values[s.key] = v;
        else if (s.type === 'flag' && typeof v === 'number' && Number.isFinite(v)) this.values[s.key] = clamp(v, 0, 1);
        else if (s.type === 'select' && s.options.indexOf(v) >= 0) this.values[s.key] = v;
      }
      if (saved.binds && typeof saved.binds === 'object') for (const a of KEY_ACTIONS) if (typeof saved.binds[a[0]] === 'string') this.binds[a[0]] = saved.binds[a[0]];
    }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches && !saved) this.values.cameraShake = false;
    // first boot on a phone or tablet: start on the MOBILE preset
    if (!saved && this.isMobile()) { this.values.preset = 'MOBILE'; this.applyPreset('MOBILE'); }
    this.values.flashlightShadows = this.values.shadowQuality !== 'OFF';
    this.values.reduceMotion = !this.values.cameraShake;
    this.rebuildKeyMap();
  },
  save() { save('settings', JSON.stringify(Object.assign({ binds: this.binds }, this.values))); },
  isMobile() { const ua = (navigator.userAgent || ''); return /Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua)); },
  // the presets: every graphics and display option at once (MOBILE also turns the frame cap down and the
  // grain and blur off, so phones stay smooth and cool)
  PRESETS: {
    MOBILE: { quality: 'MOBILE', resScale: 60, antiAliasing: 'OFF', textureQuality: 'LOW', shadowQuality: 'OFF', vfxQuality: 'LOW', postProcessing: 'LOW', viewDistance: 'LOW', fpsLimit: '30', resolution: 'NATIVE', motionBlur: 0, filmGrain: 0 },
    LOW: { quality: 'LOW', resScale: 75, antiAliasing: 'OFF', textureQuality: 'LOW', shadowQuality: 'LOW', vfxQuality: 'LOW', postProcessing: 'LOW', viewDistance: 'LOW', fpsLimit: '60' },
    MEDIUM: { quality: 'MEDIUM', resScale: 90, antiAliasing: 'FXAA', textureQuality: 'MEDIUM', shadowQuality: 'MEDIUM', vfxQuality: 'MEDIUM', postProcessing: 'MEDIUM', viewDistance: 'MEDIUM', fpsLimit: '60' },
    HIGH: { quality: 'HIGH', resScale: 100, antiAliasing: 'FXAA', textureQuality: 'HIGH', shadowQuality: 'HIGH', vfxQuality: 'HIGH', postProcessing: 'HIGH', viewDistance: 'HIGH', fpsLimit: '60' },
    EPIC: { quality: 'EPIC', resScale: 100, antiAliasing: 'FXAA', textureQuality: 'EPIC', shadowQuality: 'EPIC', vfxQuality: 'EPIC', postProcessing: 'EPIC', viewDistance: 'EPIC', fpsLimit: '60' }
  },
  applyPreset(name) {
    let P = this.PRESETS[name];
    if (name === 'MY PRESET') { P = loadJSON('myPreset'); if (!P) { this.values.preset = 'CUSTOM'; if (typeof GrabPack !== 'undefined') GrabPack.showHint('NO PRESET SAVED YET - use SAVE MY PRESET first'); return; } }
    if (!P) return;
    this._applying = true;
    for (const k in P) if (k in SETTINGS_DEFAULT && k !== 'preset') this.values[k] = P[k];
    this.values.flashlightShadows = this.values.shadowQuality !== 'OFF';
    this._applying = false;
  },
  saveMyPreset() {
    const o = {}; for (const s of this.schema) if (s.type !== 'button' && s.key !== 'preset') o[s.key] = this.values[s.key];
    save('myPreset', JSON.stringify(o));
    this.values.preset = 'MY PRESET'; this.save();
    const el = document.getElementById('set_savePreset'); if (el) el.textContent = 'SAVED!';
  },
  set(key, value) {
    if (key === 'preset') { this.values.preset = value; this.applyPreset(value); this.apply(); this.applySubtitles(); this.save(); if (typeof this.buildUI === 'function' && document.getElementById('settingsRows')) this.buildUI(); return; }
    this.values[key] = value;
    if (!this._applying && this.schema.some(s => s.key === key && s.tab === 'GRAPHICS' || s.key === key && key === 'fpsLimit')) this.values.preset = 'CUSTOM';
    // the vertical slider follows the main sensitivity unless it was set on its own
    if (key === 'sensX' && Math.abs(this.values.sensY - (this._lastSens || 1)) < 1e-6) this.values.sensY = value;
    if (key === 'sensX') this._lastSens = value;
    if (key === 'shadowQuality') this.values.flashlightShadows = value !== 'OFF';
    if (key === 'cameraShake') this.values.reduceMotion = !value;
    if (key === 'reduceMotion') this.values.cameraShake = !value;
    if (key === 'subtitleSize' || key === 'subtitleBg') this.applySubtitles();
    if (key === 'windowMode') this.applyWindow();
    this.apply();
    this.save();
  },
  // the renderer's working preset: the chosen quality preset refined by the individual graphics options
  effectiveQuality(name) {
    const V = this.values, q = Object.assign({}, QUALITY[name] || QUALITY.HIGH);
    q.scale *= clamp(V.resScale || 100, 50, 100) / 100;
    const sh = V.shadowQuality;
    if (sh === 'OFF' || sh === 'LOW') { q.shadow = 512; q.pcf = 1; } else if (sh === 'MEDIUM') { q.shadow = 1024; q.pcf = Math.min(q.pcf, 2); } else if (sh === 'EPIC') { q.shadow = 2048; q.pcf = Math.max(q.pcf, 2); } else q.shadow = Math.max(q.shadow, 1024);
    if (V.postProcessing === 'LOW') { q.ssao = 0; q.aoSamples = 0; q.bloomPasses = 1; q.volSteps = 0; }
    else if (V.postProcessing === 'MEDIUM') { q.aoSamples = Math.min(q.aoSamples, 6); q.bloomPasses = Math.min(q.bloomPasses, 1); q.volSteps = Math.min(q.volSteps, 8); }
    if (V.vfxQuality === 'LOW') q.maxLights = Math.min(q.maxLights, 32); else if (V.vfxQuality === 'MEDIUM') q.maxLights = Math.min(q.maxLights, 64);
    q.vfx = V.vfxQuality === 'LOW' ? 0.4 : V.vfxQuality === 'MEDIUM' ? 0.7 : 1;
    if (name === 'MOBILE') { q.vfx = 0.3; q.maxLights = Math.min(q.maxLights, 12); }
    if (V.resolution && V.resolution !== 'NATIVE') q.targetH = parseInt(V.resolution.split('x')[1], 10) || 0;
    return q;
  },
  apply() {
    Renderer.setQuality(this.values.quality);
    Renderer.applyTextureQuality(this.values.textureQuality);
    Audio.applyVolumes();
    this.applySubtitles();
  },
  // subtitle size and the darkness of the box behind them
  applySubtitles() {
    const r = document.documentElement.style, V = this.values;
    r.setProperty('--subScale', V.subtitleSize === 'SMALL' ? '0.82' : V.subtitleSize === 'LARGE' ? '1.3' : '1');
    r.setProperty('--subBg', String(clamp(V.subtitleBg, 0, 1)));
  },
  // view distance thins or thickens the haze
  fogScale() { const v = this.values.viewDistance; return v === 'LOW' ? 1.7 : v === 'MEDIUM' ? 1.3 : v === 'HIGH' ? 1.0 : 0.82; },
  // reset every option on the current tab to its factory default
  resetTab() {
    for (const s of this.schema) if (this.tabOf(s) === this.tab) this.set(s.key, SETTINGS_DEFAULT[s.key]);
    if (this.tab === 'CONTROLS') { this.binds = {}; this.rebuildKeyMap(); this.save(); }
    sfx('uiBack'); this.buildUI();
  },
  visibleRows() { return this.schema.filter(s => this.tabOf(s) === this.tab); },
  // keyboard / pad: Q and E switch tabs, up/down pick a row, left/right change it, R resets the tab
  navUpdate() {
    if (this.capturing) return;
    const J = Input.justPressed, i = this.tabs.indexOf(this.tab), rows = this.visibleRows();
    if (J.has('KeyQ') || Input.padJust(4)) { this.tab = this.tabs[(i + this.tabs.length - 1) % this.tabs.length]; this.row = 0; this.buildUI(); sfx('uiHover'); return; }
    if (J.has('KeyE') || Input.padJust(5)) { this.tab = this.tabs[(i + 1) % this.tabs.length]; this.row = 0; this.buildUI(); sfx('uiHover'); return; }
    if (J.has('KeyR') || Input.padJust(3)) { this.resetTab(); return; }
    if (J.has('ArrowDown') || J.has('KeyS') || Input.padJust(13)) { this.row = (this.row + 1) % rows.length; this.highlight(); sfx('uiHover'); }
    if (J.has('ArrowUp') || J.has('KeyW') || Input.padJust(12)) { this.row = (this.row + rows.length - 1) % rows.length; this.highlight(); sfx('uiHover'); }
    const dir = (J.has('ArrowRight') || J.has('KeyD') || Input.padJust(15) ? 1 : 0) - (J.has('ArrowLeft') || J.has('KeyA') || Input.padJust(14) ? 1 : 0);
    if (dir && rows[this.row]) this.nudge(rows[this.row], dir);
  },
  nudge(s, dir) {
    const v = this.values[s.key];
    if (s.type === 'range') this.set(s.key, clamp(Math.round((v + dir * s.step * (s.max - s.min > 5 ? 1 : 2)) / s.step) * s.step, s.min, s.max));
    else if (s.type === 'check') this.set(s.key, !v);
    else if (s.type === 'flag') this.set(s.key, v > 0 ? 0 : s.on);
    else if (s.type === 'button') { s.action(); sfx('uiClick'); if (typeof s.text === 'function') this.buildUI(); return; }
    else { const k = s.options.indexOf(v); this.set(s.key, s.options[(k + dir + s.options.length) % s.options.length]); }
    sfx('uiClick'); this.buildUI();
  },
  highlight() {
    const rows = document.querySelectorAll('#settingsRows .row'), vis = this.visibleRows();
    let k = 0;
    for (const r of rows) { if (r.style.display === 'none') continue; r.classList.toggle('sel', k === this.row); if (k === this.row) r.scrollIntoView({ block: 'nearest' }); k++; }
    const s = vis[this.row];
    const t = document.getElementById('settingsDescT'), d = document.getElementById('settingsDescD');
    if (t && s) { t.textContent = s.label; d.textContent = s.desc || ''; }
  },
  padName(b) { const A = { a: 'A', b: 'B', x: 'X', y: 'Y' }, B = { a: '\u2715', b: '\u25cb', x: '\u25a1', y: '\u25b3' }; return (this.values.buttonIcons === 'TYPE B' ? B : A)[b]; },
  applyWindow() {
    const m = this.values.windowMode, d = document;
    try {
      if (m === 'WINDOWED') { if (d.fullscreenElement && d.exitFullscreen) d.exitFullscreen().catch(() => {}); }
      else if (!d.fullscreenElement && d.documentElement.requestFullscreen) d.documentElement.requestFullscreen({ navigationUI: m === 'BORDERLESS' ? 'hide' : 'auto' }).catch(() => {});
    } catch (e) { /* fullscreen needs a click; the option stays chosen */ }
  },
  // frame pacing: minimum milliseconds between rendered frames (0 = no cap)
  frameBudget() { const f = this.values.fpsLimit; return f === 'UNLIMITED' ? 0 : 1000 / parseInt(f, 10); },
  // key remapping: pressed code -> the default code the game logic reads ('' = blocked)
  keyMap: {},
  bindOf(id) { const a = KEY_ACTIONS.find(k => k[0] === id); return this.binds[id] || (a ? a[2] : ''); },
  rebuildKeyMap() {
    const m = {};
    for (const a of KEY_ACTIONS) { if (a[3]) continue; const b = this.binds[a[0]]; if (b && b !== a[2]) { if (!(a[2] in m)) m[a[2]] = ''; m[b] = a[2]; } }
    this.keyMap = m;
  },
  translate(code) { return code in this.keyMap ? this.keyMap[code] : code; },
  keyName(c) { return c.replace(/^Key/, '').replace(/^Digit/, '').replace(/Left$/, ' L').replace(/Right$/, ' R').toUpperCase(); },
  captureKey(code) {
    const id = this.capturing; this.capturing = null;
    if (code !== 'Escape') {
      // a key can only do one thing: whatever held it before takes this action's old key
      const old = this.bindOf(id);
      for (const a of KEY_ACTIONS) if (a[0] !== id && this.bindOf(a[0]) === code) this.binds[a[0]] = old;
      this.binds[id] = code;
      this.rebuildKeyMap(); this.save();
    }
    sfx('uiClick'); this.buildUI();
  },
  resetBinds() { this.binds = {}; this.rebuildKeyMap(); this.save(); this.buildUI(); },
  setTab(t) { this.tab = t; this.buildUI(); sfx('uiHover'); },
  buildUI() {
    UI.refreshAssetList();
    const tabs = document.getElementById('settingsTabs');
    if (tabs) {
      tabs.textContent = '';
      const q = document.createElement('span'); q.className = 'qe'; q.textContent = 'Q'; tabs.appendChild(q);
      for (const t of this.tabs) {
        const b = document.createElement('button'); b.className = 'stab' + (t === this.tab ? ' on' : ''); b.title = t; b.setAttribute('aria-label', t);
        b.innerHTML = this.icons[t];
        b.addEventListener('click', () => { this.row = 0; this.setTab(t); }); tabs.appendChild(b);
      }
      const e = document.createElement('span'); e.className = 'qe'; e.textContent = 'E'; tabs.appendChild(e);
    }
    const head = document.getElementById('settingsHead'); if (head) head.textContent = this.tab;
    const pads = navigator.getGamepads && Array.from(navigator.getGamepads() || []).some(g => g);
    const pr = document.getElementById('settingsPrompts');
    if (pr) UI.setPrompts(pr, pads ? [['(' + this.padName('y') + ') RESET TO DEFAULTS', 'KeyR'], ['(' + this.padName('b') + ') BACK', 'Escape']] : [[Input.isTouchDevice() ? 'RESET TO DEFAULTS' : '[R] RESET TO DEFAULTS', 'KeyR'], [Input.isTouchDevice() ? '< BACK' : '[ESC] BACK', 'Escape']]);
    const root = document.getElementById('settingsRows');
    root.textContent = '';
    let vis = 0;
    for (const s of this.schema) {
      const here = this.tabOf(s) === this.tab;
      if (s.sub && here) { const h = document.createElement('div'); h.className = 'ssub'; h.textContent = s.sub; root.appendChild(h); }
      const row = document.createElement('div'); row.className = 'row';
      if (!here) row.style.display = 'none';
      const idx = here ? vis++ : -1;
      const lab = document.createElement('label'); lab.textContent = s.label; lab.htmlFor = 'set_' + s.key;
      const val = document.createElement('span'); val.className = 'val';
      let input;
      if (s.type === 'range') {
        input = document.createElement('input'); input.type = 'range'; input.min = s.min; input.max = s.max; input.step = s.step;
        input.value = this.values[s.key]; val.textContent = s.fmt(this.values[s.key]);
        input.addEventListener('input', () => { const v = parseFloat(input.value); this.set(s.key, v); val.textContent = s.fmt(v); });
      } else if (s.type === 'check' || s.type === 'flag') {
        input = document.createElement('input'); input.type = 'checkbox'; input.checked = s.type === 'flag' ? this.values[s.key] > 0 : !!this.values[s.key];
        val.textContent = input.checked ? 'ON' : 'OFF';
        input.addEventListener('change', () => { this.set(s.key, s.type === 'flag' ? (input.checked ? s.on : 0) : input.checked); val.textContent = input.checked ? 'ON' : 'OFF'; sfx('uiClick'); });
      } else if (s.type === 'button') {
        input = document.createElement('button'); input.className = 'sbtn'; const txt = () => typeof s.text === 'function' ? s.text() : s.text; input.textContent = txt(); val.textContent = '';
        const btn = input; input.addEventListener('click', () => { s.action(); sfx('uiClick'); btn.textContent = txt(); });
      } else {
        input = document.createElement('select');
        for (const o of s.options) { const op = document.createElement('option'); op.value = o; op.textContent = (s.names && s.names[o]) || o; input.appendChild(op); }
        input.value = this.values[s.key]; val.textContent = '';
        input.addEventListener('change', () => { this.set(s.key, input.value); sfx('uiClick'); });
      }
      input.id = 'set_' + s.key;
      row.addEventListener('mouseenter', () => { if (idx >= 0) { this.row = idx; this.highlight(); } });
      row.appendChild(lab); row.appendChild(input); row.appendChild(val);
      root.appendChild(row);
    }
    // key bindings: CONTROLS > MOUSE AND KEYBOARD > CUSTOMIZE KEYBINDS opens the list
    const binds = document.getElementById('bindRows');
    if (binds) {
      binds.textContent = '';
      binds.style.display = this.tab === 'CONTROLS' ? '' : 'none';
      const open = document.createElement('button'); open.className = 'bkey reset'; open.textContent = this.showBinds ? 'HIDE KEYBINDS' : 'CUSTOMIZE KEYBINDS';
      open.addEventListener('click', () => { this.showBinds = !this.showBinds; this.buildUI(); }); binds.appendChild(open);
      if (this.showBinds) {
        const h = document.createElement('div'); h.className = 'bhead'; h.textContent = 'KEYBINDINGS  (click, then press a key - Esc cancels)'; binds.appendChild(h);
        for (const a of KEY_ACTIONS) {
          const r = document.createElement('div'); r.className = 'brow';
          const l = document.createElement('span'); l.textContent = a[1];
          const b = document.createElement('button'); b.className = 'bkey' + (this.capturing === a[0] ? ' wait' : '');
          b.textContent = this.capturing === a[0] ? 'PRESS A KEY...' : this.keyName(this.bindOf(a[0]));
          b.addEventListener('click', () => { this.capturing = a[0]; this.buildUI(); });
          r.appendChild(l); r.appendChild(b); binds.appendChild(r);
        }
        const rb = document.createElement('button'); rb.className = 'bkey reset'; rb.textContent = 'RESET KEYS';
        rb.addEventListener('click', () => this.resetBinds()); binds.appendChild(rb);
        const mb = document.createElement('div'); mb.className = 'bhead'; mb.textContent = 'MOUSE: LEFT / RIGHT BUTTON FIRE THE BLUE (LEFT) / RED (RIGHT) HAND'; binds.appendChild(mb);
      }
    }
    if (typeof VoiceLab !== 'undefined') VoiceLab.build();
    this.row = clamp(this.row, 0, Math.max(0, vis - 1));
    this.highlight();
  }
};

// ---------- screens & HUD ----------
const UI = {
  screens: ['loading', 'menu', 'settings', 'credits', 'pause', 'hud', 'fail', 'win', 'vhs'],
  el: {}, objective: '', objectiveTimer: 0, menuIndex: 1, lastHud: { l: -1, r: -1, cable: -1, prompt: '', sub: '', hot: false, obj: '' },
  init() {
    for (const s of this.screens) this.el[s] = document.getElementById(s);
    for (const id of ['hudObjText', 'hudObjective', 'hudPrompt', 'hudSub', 'hudHandL', 'hudHandR', 'hudCable', 'hudCableText', 'hudCableBar', 'hudCross', 'btnContinue', 'btnMute']) this.el[id] = document.getElementById(id);
    document.getElementById('ui').addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      Audio.init();
      sfx('uiClick');
      Game.uiAction(b.getAttribute('data-act'));
    });
    for (const b of document.querySelectorAll('#menu .mbtn')) b.addEventListener('pointerenter', () => { sfx('uiHover'); this.selectMenu(Array.prototype.indexOf.call(b.parentNode.children, b)); });
    for (const sel of ['#titlePage .mbtn', '#chapterPage .mbtn']) for (const b of document.querySelectorAll(sel)) b.addEventListener('pointerenter', () => { sfx('uiHover'); document.getElementById('titlePage').classList.remove('keys'); this.selectMenu(Array.prototype.indexOf.call(this.menuButtons(), b)); });
    for (const id of ['touchL', 'touchR', 'touchJ', 'touchE', 'touchS', 'touchP', 'touchC', 'touchW', 'touchX', 'touchZ', 'touchF', 'touchB', 'touchG']) {
      const el = document.getElementById(id);
      el.addEventListener('pointerdown', e => { e.preventDefault(); Input.touchButton(id, true); });
      el.addEventListener('pointerup', e => { e.preventDefault(); Input.touchButton(id, false); });
      el.addEventListener('pointercancel', () => Input.touchButton(id, false));
    }
    // on a touch screen the hand wheel's slots are buttons: tap a hand to fit it
    document.getElementById('handWheel').addEventListener('pointerdown', e => {
      const s = e.target.closest('.slot'); if (!s || !Gear.wheelOpen) return;
      e.preventDefault(); e.stopPropagation();
      const i = Array.prototype.indexOf.call(s.parentNode.querySelectorAll('.slot'), s);
      if (i >= 0 && Gear.owned[i]) { Gear.wheelSel = i; sfx('uiClick'); Gear.closeWheel(true); }
    });
    document.getElementById('fail').addEventListener('pointerdown', () => Game.uiAction('rewind'));
    document.getElementById('win').addEventListener('pointerdown', () => Game.uiAction('winDone'));
    document.getElementById('vhsCanvas').addEventListener('pointerdown', () => { Audio.init(); if (typeof Admin !== 'undefined' && Admin.skipScenes) VHS.advance(); });
    // apply palette from the contract (the stylesheet carries no literal colors)
    const root = document.documentElement.style;
    const P = PALETTE;
    root.setProperty('--void', P.void); root.setProperty('--titleText', P.titleText); root.setProperty('--descText', P.descText);
    root.setProperty('--ruleColor', P.ruleColor); root.setProperty('--ruleFade', 'transparent');
    root.setProperty('--btnFill', hexA(P.btnFill, 0.62)); root.setProperty('--btnHover', hexA(P.btnHover, 0.85)); root.setProperty('--btnActive', hexA(P.btnActive, 0.9));
    root.setProperty('--btnBorder', P.btnBorder); root.setProperty('--btnText', P.btnText); root.setProperty('--hudText', P.hudText);
    root.setProperty('--accent', P.accent); root.setProperty('--handL', P.handL); root.setProperty('--handR', P.handR);
    root.setProperty('--danger', P.danger); root.setProperty('--chromaA', P.chromaA); root.setProperty('--chromaB', P.chromaB);
    root.setProperty('--panelFill', hexA(P.panelFill, 0.82)); root.setProperty('--dimText', P.dimText); root.setProperty('--focusRing', P.focusRing);
    root.setProperty('--reportBg', hexA(P.reportBg, 0.94)); root.setProperty('--reportText', P.reportText); root.setProperty('--gridLine', hexA(P.gridLine, 0.25));
    root.setProperty('--live', P.live); root.setProperty('--textGlow', hexA(P.void, 0.9));
  },
  // key names in prompts and hints become the on-screen button names while the touch layout is up
  devText(s) {
    if (!s || !Input.touchActive) return s;
    return s.replace(/\[E\]/g, '[USE]').replace(/\[SPACE\]/gi, '[JUMP]').replace(/\[C\]/g, '[CROUCH]').replace(/\[TAB\]/gi, '[HANDS]').replace(/\[X\]/g, '[SWAP]')
      .replace(/\[F\]/g, '[LIGHT]').replace(/\[G\]/g, '[MASK]').replace(/\[B\]/g, '[UV]').replace(/\[(Q|LMB|LEFT CLICK)\]/gi, '[L]').replace(/\[(RMB|RIGHT CLICK)\]/gi, '[R]')
      .replace(/\[ESC\]/gi, '[II]').replace(/\bCLICK\b/g, 'TAP');
  },
  show(name) { const e = this.el[name]; if (e) e.classList.add('on'); },
  hide(name) { const e = this.el[name]; if (e) e.classList.remove('on'); },
  // the main menu has three pages: the factory title, the chapter select, and the Chapter 6 screen
  menuPage: 'title', menuBooted: false,
  // the corner prompts ("[ESC] BACK" ...): each part is its own tappable span that presses its key, so on a phone
  // (no Esc key) you tap BACK to go back
  setPrompts(el, parts) {
    el.textContent = '';
    parts.forEach(([text, key], i) => {
      if (i) el.appendChild(document.createTextNode('     '));
      const sp = document.createElement('span'); sp.textContent = text; sp.dataset.k = key; el.appendChild(sp);
    });
    if (!el.dataset.wired) {
      el.dataset.wired = '1';
      el.addEventListener('pointerdown', e => { const k = e.target && e.target.dataset ? e.target.dataset.k : null; if (k) { e.preventDefault(); sfx('uiClick'); Input.justPressed.add(k); } });
    }
  },
  menuButtons() { return document.querySelectorAll(this.menuPage === 'title' ? '#titlePage .mbtn' : this.menuPage === 'chapters' ? '#chapterPage .mbtn' : '#menu .mbtn'); },
  // the menus are still pictures: the factory on the title page, the cards, the chapter's own page - and the picture
  // stays, darkened, behind the settings and credits opened from it. True while one covers the whole screen.
  front() {
    if (state === STATE.BOOT_LOADING) return true;
    const menu = state === STATE.MAIN_MENU, up = menu || state === STATE.CREDITS || (state === STATE.SETTINGS_PANEL && Game.settingsReturn === STATE.MAIN_MENU);
    const on = up && this.menuPage === 'title', dim = on && !menu, quiet = up && !menu && this.menuPage === 'ch6', key = (up ? 1 : 0) + (on ? 2 : 0) + (dim ? 4 : 0) + (quiet ? 8 : 0);
    if (key !== this.frontKey) {
      this.frontKey = key;
      const c = document.getElementById('facade').classList; c.toggle('on', on); c.toggle('dim', dim);
      document.getElementById('menu').classList.toggle('quiet', quiet); document.body.classList.toggle('front', up); document.body.classList.toggle('still', up);
    }
    return up;
  },
  setMenuPage(p) {
    this.menuPage = p;
    document.getElementById('titlePage').classList.remove('keys');
    document.getElementById('titlePage').classList.toggle('on', p === 'title');
    document.getElementById('chapterPage').classList.toggle('on', p === 'chapters');
    document.getElementById('menu').classList.toggle('titleMode', p !== 'ch6');
    this.selectMenu(p === 'chapters' ? 5 : p === 'ch6' ? (Game.hasSave ? 0 : 1) : 0);
  },
  hideMenuPages() { document.getElementById('titlePage').classList.remove('on'); document.getElementById('chapterPage').classList.remove('on'); document.getElementById('menu').classList.remove('titleMode'); Game.scene.fogDensity = LIGHTING.fogDensity; Game.scene.atmos = null; },
  selectMenu(i) {
    const btns = this.menuButtons();
    this.menuIndex = clamp(i, 0, btns.length - 1);
    for (let k = 0; k < btns.length; k++) btns[k].classList.toggle('sel', k === this.menuIndex);
  },
  menuNav(dir) {
    const btns = this.menuButtons();
    let i = this.menuIndex;
    for (let k = 0; k < btns.length; k++) { i = (i + dir + btns.length) % btns.length; if (!btns[i].disabled) break; }
    document.getElementById('titlePage').classList.add('keys');
    this.selectMenu(i);
    sfx('uiHover');
  },
  menuActivate() {
    const btns = this.menuButtons();
    const b = btns[this.menuIndex];
    if (b && !b.disabled) { sfx('uiClick'); Game.uiAction(b.getAttribute('data-act')); }
  },
  setObjective(text) { this.objective = text; this.objectiveTimer = 9; },
  // the boot loader's progress
  // Change-driven HUD writes (no DOM writes when nothing changed)
  // a place name faded in over the middle of the screen for a few seconds (A BETTER PLACE)
  showAreaTitle(text) {
    let el = this.areaTitleEl;
    if (!el) { el = this.areaTitleEl = document.createElement('div'); el.id = 'hudArea'; (document.getElementById('hud') || document.body).appendChild(el); }
    el.textContent = text; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(this._areaT); this._areaT = setTimeout(() => el.classList.remove('on'), 4200);
  },
  updateHud(dt) {
    const H = this.lastHud, E = this.el;
    this.objectiveTimer -= dt;
    if (this.vhsT > 0) { this.vhsT -= dt; if (this.vhsT <= 0) { const v = document.getElementById('hudVhs'); if (v) v.classList.remove('on'); } }
    const objOn = this.objectiveTimer > 0 || Game.state === STATE.PAUSED;
    if (H.obj !== this.objective) { E.hudObjText.textContent = this.objective; H.obj = this.objective; }
    const op = objOn ? '1' : '0.25';
    if (E.hudObjective.style.opacity !== op) E.hudObjective.style.opacity = op;
    for (let s = 0; s < 2; s++) {
      const h = GrabPack.hands[s];
      const leftName = typeof LeftHand !== 'undefined' && LeftHand.cur ? LeftHand.cur : 'BLUE';
      const code = h.state * 2 + (h.tethered ? 1 : 0) + (s === 1 ? Gear.cur * 16 : leftName === 'BLUE' ? 0 : 16) + (Input.touchActive ? 1024 : 0);
      const key = s === 0 ? 'l' : 'r';
      if (H[key] !== code) {
        H[key] = code;
        const el = s === 0 ? E.hudHandL : E.hudHandR;
        const stateTxt = h.tethered ? 'LIVE' : h.state === HAND.DOCKED ? 'READY' : h.state === HAND.FLYING ? 'FIRED' : h.state === HAND.LATCHED ? 'GRIP' : 'RECALL';
        const HT = HAND_TYPES[Gear.cur], name = s === 0 ? leftName : (HT.name || HT.id);
        el.textContent = (s === 0 ? 'L · ' : 'R · ') + name + ' ' + stateTxt;
        el.classList.toggle('away', h.state !== HAND.DOCKED && !h.tethered);
        // the touch fire buttons carry the fitted hand's letter (B blue, R rose, P pressure, C conduit, F flare)
        // and its colour, so a phone player can see which hand each one fires
        const tb = document.getElementById(s === 0 ? 'touchL' : 'touchR');
        if (tb) {
          tb.textContent = name.charAt(0);
          const c = s === 0 ? (leftName === 'BLUE' ? [0.35, 0.5, 1] : [0.75, 0.75, 0.7]) : HT.tint, k = 1 / Math.max(0.35, c[0], c[1], c[2]);
          tb.style.color = 'rgb(' + Math.round(Math.min(1, c[0] * k) * 255) + ',' + Math.round(Math.min(1, c[1] * k) * 255) + ',' + Math.round(Math.min(1, c[2] * k) * 255) + ')';
        }
      }
    }
    const t = GrabPack.tetheredHand();
    const cableQ = t ? Math.round(t.cableLen / FEEL.cableMax * 100) : -1;
    if (H.cable !== cableQ) {
      H.cable = cableQ;
      E.hudCable.style.display = t ? 'block' : 'none';
      if (t) {
        let linked = 0, total = 0;
        for (const p of Level.pegs) if (p.relay && p.sector === Streaming.current) { total++; if (p.linked) linked++; }
        E.hudCableText.textContent = 'TETHER ' + t.cableLen.toFixed(1) + ' / ' + FEEL.cableMax + ' m  ·  RELAYS ' + linked + '/' + total;
        E.hudCableBar.style.width = Math.min(100, cableQ) + '%';
      }
    }
    const tape = Player.interactTarget;
    const pzp = Puzzles.prompt();
    const prompt = pzp ? pzp : Reactor.prompt ? Reactor.prompt : HarlanHost.prompt ? HarlanHost.prompt : Escape.prompt ? Escape.prompt : Ending.prompt ? Ending.prompt : Gel.prompt ? Gel.prompt : Player.hidden ? (Player.hidden.chum ? '[E] CLIMB OUT' : '[E] LEAVE LOCKER') : Player.lockerTarget ? (Player.lockerTarget.chum ? '[E] HIDE IN CHUMLEY' : '[E] HIDE') : tape ? (tape.kind ? Gear.promptFor(tape) : '[E] PLAY TAPE') : Chapter.prompt ? Chapter.prompt : LostPack.prompt ? LostPack.prompt : Ward.prompt ? Ward.prompt : Squeeze.prompt ? Squeeze.prompt : LowerLab.prompt;
    if (H.prompt !== prompt || H.touch !== Input.touchActive) { H.prompt = prompt; E.hudPrompt.textContent = this.devText(prompt); E.hudPrompt.style.display = prompt ? 'block' : 'none'; }
    const sub = Settings.values.subtitles && GrabPack.hintTimer > 0 ? GrabPack.hint : '';
    if (H.sub !== sub || H.touch !== Input.touchActive) { H.sub = sub; E.hudSub.textContent = this.devText(sub); }
    H.touch = Input.touchActive;
    Renderer.post.slats = Player.hidden && !Player.hidden.chum ? 1 : 0;
    const bossKey = Boss.active && Boss.mode !== 'DEFEATED' ? Boss.hp : -1;
    const bossLeft = bossKey, bossWant = Boss.maxHp, bossName = 'THE EPXIRTYPE';
    if (H.boss !== bossKey) {
      H.boss = bossKey;
      document.getElementById('hudBoss').style.display = bossKey >= 0 ? 'block' : 'none';
      const bt = document.querySelector('#hudBoss b'); if (bt && bt.textContent !== bossName) bt.textContent = bossName;
      // one segment per dose he still has to take
      const segBox = document.getElementById('hudBossSegs'), want = bossWant;
      while (segBox.children.length < want) segBox.appendChild(document.createElement('i'));
      while (segBox.children.length > want) segBox.removeChild(segBox.lastChild);
      const segs = segBox.children;
      for (let i = 0; i < segs.length; i++) segs[i].classList.toggle('gone', i >= bossLeft);
    }
    // the reticle steps aside while a cutscene or a screen holds the camera
    const scene = Game.cutsceneActive() || !!Game.talkLock || !!Game.tv || Gear.wheelOpen;
    if (H.scene !== scene) { H.scene = scene; E.hudCross.classList.toggle('scene', scene); }
    // the little dial beside the reticle: there while you look at something only the PRESSURE hand can shift (Game.aimHot).
    // The arc over it: there while you hold fire, filling green to half, yellow to 85 %, then red (and the hand steams)
    const pa = this.pressArc || (this.pressArc = document.getElementById('pressArc'));
    if (pa) {
      const on = (Gear.pressOn(0) || Gear.pressOn(1)) && !Gear.handsLost && Gear.pressureHeld, k = on ? Math.round(Gear.pressure * 100) : 0;
      if (H.pNeed !== Game.aimHot) { H.pNeed = Game.aimHot; document.getElementById('pressIcon').classList.toggle('on', H.pNeed); }
      if (H.pOn !== on) { H.pOn = on; pa.classList.toggle('on', on); H.pk = -1; }
      if (H.pk !== k) {
        H.pk = k;
        // three bands along one semicircle (pathLength 100): each draws from its start to the needle, or not at all
        const P = this.pressPaths || (this.pressPaths = [pa.querySelector('.pg'), pa.querySelector('.py'), pa.querySelector('.pr')]);
        [[0, 50], [50, 85], [85, 100]].forEach(([a, b], i) => {
          const len = Math.max(0, Math.min(k, b) - a), el = P[i];
          if (!el) return;
          el.style.strokeDasharray = len > 0 ? '0 ' + a + ' ' + len + ' 200' : '0 200';
        });
        pa.classList.toggle('red', k >= 85);
      }
    }
  },
  refreshAssetList() {
    const ul = document.getElementById('assetList');
    if (!ul) return;
    ul.textContent = '';
    const rows = Assets.loaded.map(a => a.name + '  \u2192  ' + a.slot + '  (' + a.tris + ' tris)').concat(Assets.errors.map(e => 'error: ' + e));
    if (!rows.length) rows.push('none loaded - the procedural models are in use');
    for (const r of rows) { const li = document.createElement('li'); li.textContent = r; ul.appendChild(li); }
  },
  // VHS cassette icon (top left, reels turning, flickering) while a checkpoint saves or loads
  vhsIcon(text) {
    const el = document.getElementById('hudVhs'), tx = document.getElementById('hudVhsText');
    if (!el) return;
    if (tx) tx.textContent = text;
    el.classList.add('on');
    // it goes off after 2.4 s of game time (updateHud counts it down); the wall-clock timer is only a backstop
    // for when the game is not updating (menus), so it never sticks on Starby's screen as "loading"
    this.vhsT = 2.4;
    clearTimeout(this.vhsTimer);
    this.vhsTimer = setTimeout(() => { this.vhsT = 0; el.classList.remove('on'); }, 8000);
  },
  setMuteLabel() { const b = this.el.btnMute; b.textContent = Game.muted ? 'SOUND OFF' : 'SOUND ON'; b.classList.toggle('off', Game.muted); b.setAttribute('aria-label', Game.muted ? 'Turn sound on' : 'Turn sound off'); }
};
function hexA(hex, a) { const c = hexToRgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

// ---------- going into the game: a black screen, the word and its dots, our Prototype running in white ----------
// The level is set up behind it (the heavy work, and the first frames with everything new in them), and the game's
// own clock stands still until it lifts, so nothing is said or happens under it.
const ENTER_MIN = 2.8;   // seconds it stays up at the least, so it reads as a screen and not a flicker
const Entering = {
  up: false, held: false, ran: false, fn: null, t0: 0, frames: 0, el: null,
  // fn sets the level up and changes the state; automated runs go straight in (?entering=1 shows it there too)
  go(fn) {
    if (Splash.auto() && !/[?&]entering=1/.test(location.search)) { fn(); return; }
    if (this.up) return;
    const el = this.el = this.el || document.getElementById('entering');
    this.up = this.held = true; this.ran = false; this.frames = 0; this.t0 = performance.now(); this.fn = fn;
    el.classList.remove('out'); el.classList.add('on'); void el.offsetWidth; el.classList.add('up'); document.body.classList.add('entering');
  },
  // every frame (boot's frame loop): true while the game is held
  hold() {
    if (!this.up || !this.held) return false;
    // (black by now, and the factory finished: set the level up)
    if (!this.ran && Loader.done && performance.now() - this.t0 > 260) { this.ran = true; const fn = this.fn; this.fn = null; try { fn(); } catch (err) { this.lift(); fatal(err); } return this.held; }
    // (and the cast of the first scenes is in: nobody plays to an empty stage. A model that never comes is not waited for)
    const up = performance.now() - this.t0;
    if (this.ran && ++this.frames > 8 && up > ENTER_MIN * 1000 && (Models.castIn() || up > 60000)) { this.lift(); return false; }
    return true;
  },
  lift() {
    this.held = false; const el = this.el;
    el.classList.add('out'); el.classList.remove('up'); document.body.classList.remove('entering');
    setTimeout(() => { el.classList.remove('on', 'out'); this.up = false; }, 460);
  }
};

// ---------- F1 debug overlay ----------
const DebugOverlay = {
  on: false, el: null, timer: 0,
  toggle() { this.on = !this.on; this.el = this.el || document.getElementById('debug'); this.el.style.display = this.on ? 'block' : 'none'; },
  update(dt) {
    if (!this.on) return;
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = 0.25;
    const p = Player.body.pos, S = Renderer.stats;
    this.el.textContent = 'STATE ' + Game.state + '\nframe ' + window.__TEST__.getFrameTime().toFixed(2) + ' ms  draws ' + S.draws + '  lights ' + S.lights + '  tris ' + Math.round(S.tris) +
      '\nquality ' + Renderer.qualityName + '  internal ' + Renderer.rw + 'x' + Renderer.rh + '  hdr ' + (Renderer.hdrFloat ? 'RGBA16F' : 'RGBA8') +
      '\nsector ' + Streaming.current + ' ' + SECTOR_NAMES[Streaming.current] + '  visible ' + Array.from(Streaming.visible.subarray(0, 5)).join('') +
      '\nplayer ' + p[0].toFixed(2) + ' ' + p[1].toFixed(2) + ' ' + p[2].toFixed(2) + '  hp ' + Player.health.toFixed(0) +
      '\nmonster ' + Monster.state + ' vent ' + Monster.inVent + ' sees ' + Monster.seesPlayer + '  threat ' + Game.threat.toFixed(2) +
      '\nparticles ' + Particles.count + '  last error ' + (lastError ? 'YES' : 'none');
  }
};

// ---------- F2 fidelity overlay ----------
const FidelityOverlay = {
  on: false, el: null, img: null, timer: 0,
  init() {
    this.el = document.getElementById('fid');
    const file = document.getElementById('fidFile'), op = document.getElementById('fidOpacity'), split = document.getElementById('fidSplit');
    file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        if (!this.img) { this.img = document.createElement('img'); this.el.insertBefore(this.img, this.el.firstChild); }
        this.img.src = r.result;
        this.img.style.opacity = op.value / 100;
      };
      r.readAsDataURL(f);
    });
    op.addEventListener('input', () => { if (this.img) this.img.style.opacity = op.value / 100; });
    split.addEventListener('change', () => { if (this.img) this.img.style.clipPath = split.checked ? 'inset(0 50% 0 0)' : 'none'; });
  },
  toggle() { this.on = !this.on; this.el.style.display = this.on ? 'block' : 'none'; },
  update(dt) {
    if (!this.on) return;
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = 0.5;
    let txt = 'ANCHORS (live)\n';
    for (const a of ANCHORS) {
      let v = NaN;
      if (!a.heavy) { try { v = a.measure(); } catch (err) { v = NaN; } }
      txt += a.id + '. ' + a.desc + '\n   target ' + a.target + ' ±' + a.tol + '  now ' + (Number.isFinite(v) ? v.toFixed(3) : 'n/a') + '\n';
    }
    document.getElementById('fidAnchors').textContent = txt;
  }
};
