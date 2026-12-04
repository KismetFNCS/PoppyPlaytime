# Work plan: resume after the usage reset (Wednesday 9 December)

Nothing below is started. Work runs in this order, with at most two helpers at a time so the usage limit lasts.

## Saved so far
- Branch `claude/upbeat-darwin-q390z1` is pushed. It has the Chapter 6 title "A Better Place", the restored VHS save
  cassette, the toy-era standees and the new dialogue system.
- Unfinished work, saved as patches in `docs/wip/`. Apply each with `git apply --3way docs/wip/<name>.patch`:
  - `belfry.patch`: Belfry and Samuel AI rewrite, part done.
  - `dialogue_vhs.patch`: sparse dialogue and VHS-only scenes, part done.
  - `title_scanners_starby.patch`: title factory texture fix, started.
  - The "A Better Place" level had not started, so it has no patch.
- Voice tools are in `tools/voices/`:
  - `extract.cjs` collects every spoken line.
  - `render.py` voices each line with Kokoro-82M (Apache-2.0) and the per-character effects.
  - `asr_check.py` checks that every voice is still clear.
- The game is now called **Posie Playwright**: the title, menus, signs, posters, badges and the dome logo (now a "P").
  The founding family keeps its surname (Augustus and Nora Merriweather), because they are people, not the company.
  The doll keeps her full name, Posie Playwright. The soundtrack is called **It's Playwright**, after its main theme.
- The soundtrack is in `tools/ost/`: `its_playwright.js` is the main theme and `render_ost.cjs` renders the OST.
  The tracklist and scenes are in `docs/OST.md`.
- Setup: the model downloads from huggingface.co. The personal "PoppyPlaytime" environment already allows it.

## 1. Voices (the user's top request)
1. **Starby never talks.** Remove every spoken Starby line. Starby reacts only with screen faces, beeps and chirps,
   and gets no voice clips.
2. **The Epxirtype steals voices.** He speaks phrase by phrase in the voices of victims (staff, a child, Dr. Varga)
   and of foes and allies (Posie, Morsel, Harlan, Samuel, Clara), switching mid-sentence. His own deep voice breaks
   through at the end. Render each phrase in the stolen voice with a corrupted, warped effect, and pick the voices to
   suit the line, e.g. Posie's voice to lure you, a staff voice to beg.
3. **Better pitch and tone per character:**
   - Tune each voice's pitch, formant, speed and blend.
   - Deliver by stage direction:
     - whisper: breathy and close;
     - roar: strained and distorted;
     - sing-song: lilting;
     - crying: shaky;
     - a cut-off ("—"): abrupt;
     - a trail-off ("..."): slower and fading.
   - Small take-to-take variation, so repeated lines don't sound copied.
   - Send the user a sample reel for approval before rendering everything.
4. Fix wrongly assigned lines: some old Samuel lines ("tick... tock", "You're LATE!") are tagged as Clara.
5. **Engine:** `Voices.speak` plays the clip for the speaker and line, keyed as in `render.py`. If a line has no clip,
   show the subtitle with the character's speech beeps; no robot voice. Clips are stored as Ogg Opus at about
   10 KB per line inside index.html. Volume and distance work as now.

## 2. VHS tapes that look like real tapes
### Only THREE tapes in the chapter (cut every other tape: don't spam them)
The user's screenshots 280-282 are loose references only. Keep what fits, drop the rest, and make tape 1 all about
the MAGNET hand.

1. **"MAGNET HAND - TRAINING"**: an upbeat late-90s CGI training film, about 60-75 s, narrated by the training
   tape host.
   - **Look:**
     - A flat purple backdrop with a lighter square grid; the safety segment switches to dark red with film grain.
     - Chunky, smooth-shaded, slightly low-poly models in bright toy colours.
     - The Posie Playwright badge in the top-left corner; "MAGNET HAND" as a faint watermark at the bottom.
     - Narration as white rounded subtitles at the bottom; warnings as big captions at the top.
     - The VHS overlay on top: tracking lines, a timecode, colour bleed.
   - **The hand on the turntable:** the MAGNET hand alone, slowly rotating.
     - A silver-white palm and fingers, red north pads on the fingertips and blue south pads on the palm.
     - A copper electro-coil wound around the wrist, a polarity ring with red and blue halves, a small indicator lamp
       and the cable socket.
     - Exploded view: coil, iron core, grip pads, polarity ring and socket fly apart, with pop-up labels on leader
       lines ("ELECTRO-COIL", "GRIP PADS", "POLARITY RING"), then click back together.
     - It switches on: stylised red and blue field lines arc around it, and iron filings on a tray snap into the
       field pattern.
   - **The mannequin:**
     - Mustard-yellow and built from chunky primitives: a ball head, a boxy two-part torso, capsule limb segments,
       mitten hands.
     - It wears the pack (the reel on its back with red and blue rings, cables along its arms), with the MAGNET
       hand on its right arm.
   - **Segments** (each with a bottom subtitle):
     1. LOCK ON: aim at a steel magnet plate marked with the red and blue M (the in-game plate design). Fire, the
        hand clamps on with a clunk, and the lamp turns green.
     2. ZIP ACROSS: a gap between two platforms. Lock onto a plate on the far wall, the cable reels in and the
        mannequin zips across and lands. "Hold to reel in. Let go to drop."
     3. PULL: lock onto a steel crate and drag it into place to make a step up to a ledge.
     4. Only if the in-game hand supports it, POLARITY: flip the ring, red attracts and blue repels, and a hanging
        steel ball swings away. Otherwise skip this segment.
     5. SAFETY GAG 1 (purple grid, from screenshot 283): the top caption reads "NEVER AIM AT A COWORKER!". The
        mannequin fires at a second mannequin wearing a steel hard hat. The magnet clamps the hat, the cable yanks
        the coworker off its feet and it slides across the floor. A buzzer sounds and a big red X stamps the screen.
     6. SAFETY GAG 2 (dark red backdrop): "KEEP LOOSE METAL CLEAR!". A wrench and a lunchbox fly onto the hand, and a
        second mannequin who got too close lies sprawled with a cartoon red splat under it. Flat primitives, no gore
        detail.
   - **Ending:** a slogan card ("THE MAGNET HAND: PULL YOUR WEIGHT AT POSIE PLAYWRIGHT!"), a jingle, then static.
   - Our own branding and wording only: never the real game's logo, product name or caption text.
2. **"EXP. 1104 / 1105 - CONTAINMENT": analog horror.** Cherubin Clara (the doll cherub) and Scythe-Hound Samuel
   (the one seraph, the dog) are held in containment and talk to the doctors in the children's care wing. It's
   grainy, wrong and unsettling, and it hints at the night everything went wrong. Use our own original names
   (placeholders: the care wing is "the Posie Playwright Home", the disaster is "the Last Parade").
3. **"EXP. 6-06 - SESSION 1": the Prototype's session.** Filmed by his maker, his "father". For the first time he
   talks about his feelings, then snaps: his voice turns, he gets angry and he breaks out of the room. The tape
   ends in static.

### Tape labels: each cassette's label is in its own colour, with handwritten marker
Colour rule for hand tapes: a hand's tape uses that hand's colour (e.g. LANTERN amber-yellow, STITCHER purple,
SPRING violet, PRESSURE steel). This chapter's only hand tape is MAGNET.

| Tape | Label colour | Marker writing on the label |
|---|---|---|
| 1. Hand showcase | silver-white, red and blue stripe | "MAGNET HAND - TRAINING" |
| 2. Containment | split label: Clara pink and Samuel tan | "EXP. 1104 SAMUEL / 1105 CLARA - CONTAINMENT - DO NOT AIR" |
| 3. The Prototype's session | Prototype red | "EXP. 6-06 - SESSION 1 - PRIVATE" |

The same label and colour appear on the cassette in the world, on its pickup prompt, in the pause inventory list
and on the title card when it plays.

### After tape 3: the massacre memory, then the final battle
- What happened to the children is IMPLIED, not shown. No realistic child models, and no gore on children.
  - Shadows on the wall, the lights failing, screams cut off by static, the camera falling over.
  - The aftermath: empty little shoes, dropped toys, a torn drawing.
- Posie watches and breaks down sobbing, held by Kissy and Giblet (Mr. Morsel).
- **Final battle:** everyone helps bring the Prototype down: Posie, Kissy, Giblet, and the toys he hurt or changed,
  who turn on him.

### Finding and playing them
- KEEP the existing VHS tape models (the user is happy with them). Everything else in this section still applies.
- Tapes are NOT next to the VCR. You find each tape hidden in a certain place in the level: on a shelf, in a
  locker, up a catwalk, behind a puzzle, in a vent. It goes into your inventory, and you carry it to a VCR and TV
  set to play it.
  - Place each tape deliberately, a little out of the way, so finding it is a reward. Give each a subtle hint (a
    glint, a note, a Starby beep nearby).
  - The pause inventory lists the tapes you've found and which ones you've watched; watched tapes can be replayed
    from there.
  - Spread the VCR stations out, about one per area. Any tape plays in any VCR.
- The VCR has a slot, LEDs and a clock display. You push the tape in (an insert animation and a clunk) and press play.
- Playback appears only on the in-world CRT TV:
  - Footage: rendered scenes and stills of the cast.
  - Overlays: scanlines, tracking noise, "PLAY ▶" and a timecode in the corner, colour bleed, a rolling bar.
- Watching up close is a camera move toward the TV, not the old full-screen panel layout, which is removed.
- Only the tape talks while it plays.

## 3. Finish the paused work
1. **The Belfry:** apply `belfry.patch`, then finish it.
   - Only ONE seraph, Scythe-Hound Samuel (the dog). Clara is the doll cherub.
   - A proper set-piece fight: clear phases, telegraphed attacks, a hand puzzle to beat him.
   - Clara's story: the glass case, winding her key, the pressure-plate betrayal.
2. **Dialogue:** apply `dialogue_vhs.patch`, then finish it.
   - Nobody answers automatically after a line, and there's no idle banter.
   - Each scene keeps only a few deliberate lines.
   - No "Reclamation" anywhere. Seraph = dog, cherub = doll.
3. **Title, scanners, Harlan:** apply `title_scanners_starby.patch`, then finish:
   - **Title factory textures:** remove the grain, z-fighting and colour fringes.
   - **Hand scanners:**
     - A scan sweep animation.
     - Wrong hand: the light turns red, the hand on the screen turns red with an X, then it resets.
     - Right hand: a green smiley face and a solid green light (no glow texture).
     - Scanners stay in place after use.
   - **Harlan hacks Starby:** he sometimes talks through Starby's screen instead of a TV; remove those TVs.
4. **"A Better Place" level:** the Prototype's nest as its own level.
   - A scrap cathedral with landmarks and dramatic lighting.
   - 2 or 3 hand puzzles.
   - Ends with the existing rescue of Posie. Listed in LEVEL SELECT.

## 4. "It's Playwright" is the main OST and the game's signature tune
Its melody (the piano hook and the sax line) is the tune everyone remembers. Use it in these places, always built
from `tools/ost/its_playwright.js` so every version shares the same notes:
1. **The main song you play:**
   - The title screen and the chapter menus play the full theme, looping. They have no music today.
   - An old gramophone in the game (the abandoned lobby) plays it when you use it: the needle drops, it plays
     through the horn, and using it again stops the turntable.
2. **The MAGNET HAND training tape:** its music is a cheerful version of the same tune.
   - A bright, bouncy late-90s corporate arrangement in a major key, with no horror effects.
   - During the two safety gags, the tune warps and slows like a stretched tape, then snaps back.
   - The tape's ending jingle is the first bar of the hook.
3. **The Prototype hums it:**
   - Now and then, in his own deep voice, he hums a phrase of the hook with his mouth closed ("mm-mm-mm"). He does
     this while stalking, in his nest in "A Better Place", and once on the SESSION 1 tape just before he snaps.
   - It is a warning: when you hear the humming, he is close. The hum comes from where he stands and gets louder as
     he gets nearer.
   - Make the hum from his voice, tuned note by note to the melody, slow and a little off-key. It's his voice,
     never a stolen one.
   - Keep it rare, so it stays creepy.

## 5. Realistic music and sound effects
Today every sound and every note is synthesized live from oscillators and noise, so it all sounds artificial. Replace
it with realistic audio, rendered ahead of time and stored inside index.html as Ogg Opus.
1. **Music:**
   - Re-record every track in `docs/OST.md` with real-sounding instruments: upright piano, saxophone, strings,
     choir, brass, music box, percussion.
   - Keep each track's name, scene and melody. Do "It's Playwright" first.
   - Keep the adaptive score: each scene crossfades between looping layers that change on the bar.
2. **Sound effects:**
   - Footsteps for each surface; the GrabPack firing, clamping and reeling in.
   - Doors, vents, machinery, alarms, toys, creatures and impacts.
   - Several takes of each sound, so repeats never sound copied.
   - Room echo that matches each space.
3. **Sources:** openly licensed instrument samples and recordings (CC0 where possible), or an open audio model run
   offline.
   - Check that each license allows a free fan game before using it.
   - Credit every source in the README.
4. **Size:** about 7 MB for music and 2 MB for sound effects, on top of the voices. Check the load time on a phone.
5. Send a sample reel for approval before replacing everything.

## 6. The Prototype's fight sounds
During every fight with the Prototype he uses the factory's own sounds against you:
1. **He plays the alarms:** klaxons, the PA chime, the shift whistle, the fire bell and the conveyor start-up horn.
   - Each sound comes out of his body, from where he stands, warped and out of tune.
   - When he gets angry, they turn slow and pitched down.
2. **Every attack has its own sound just before it**, so you can hear it coming:
   - a klaxon before he charges;
   - the PA chime before he grabs;
   - a machine starting up before he throws scrap.
3. **Phase changes** set off the whole factory alarm, with red warning lights.
4. **Mimicry:** he also plays the GrabPack's own sounds, toy jingles and Starby's beeps to trick you. A fake GrabPack
   shot comes from where he is.
5. These sounds mix with his "It's Playwright" hum from section 4.

## 7. Then
Fix cutscenes and bugs: run the built-in test harness and walk through every stage. Then improve puzzle quality and
general polish.

After each step: build, static check, a headless check of every stage, then commit, push and send index.html.
