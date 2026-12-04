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
1. **Hand showcase.** A yellow 3D test mannequin (a faceless training figure) demonstrates one GrabPack hand step by
   step. Which hand still needs confirming; default to the main new hand of this chapter. Narrated like an upbeat
   training film.
   - Look (from the user's reference, screenshot 280): a late-90s CGI product demo.
     - A flat purple backdrop with a lighter purple square grid.
     - Chunky, smooth-shaded, slightly low-poly models in bright toy colours.
     - The pack shown as an exploded view: two cables in pale yellow with teal and red collar bands, a grey reel
       housing with thin rings, a red hand and a blue hand. It turns slowly on a turntable.
     - A company logo badge in the top-left corner, and the product name as a faint watermark at the bottom
       centre.
   - Use OUR OWN branding: the Merriweather Works badge and our own product name for the pack. Never the real
     game's logo or wording.
   - Sequence: logo sting → the pack turns and the parts fly apart and back together → the yellow mannequin puts
     the pack on and demonstrates the hand (aim, fire, latch, the hand's special use) → a closing slogan card.
   - Under the VHS tape overlay: tracking lines, a timecode, slight colour bleed.
   - The mannequin (from the user's second reference, screenshot 281), on the same purple grid:
     - Mustard-yellow, built from simple chunky primitives: a ball head on a short neck, a boxy two-part torso,
       capsule and cylinder limb segments, mitten hands.
     - It wears the pack: the reel housing on its back with red and blue collar rings, the yellow cables running
       along its arms to the hands.
     - Big white rounded captions at the top of the screen for each step, in our own wording, e.g. "AIM WITH CARE",
       "LOCK ON TO A MAGNET PLATE".
     - Third reference (screenshot 282): the mannequin fires the hand along a thin black cable into a hand scanner
       beside a plain grey door frame. The scanner's screen shows the hand, then the doorway unlocks. The backdrop
       changes per segment, here a dark red with film grain instead of the purple grid. Narration runs as white
       rounded subtitles at the BOTTOM, e.g. "This hand opens high-clearance doors and equipment"; warnings stay at
       the top.
     - MAGNET segments: (a) fire into the scanner by a door frame and get the green accept (the same scanner look
       as the in-game rework); (b) lock onto a magnet plate across a gap and zip over; (c) pull a steel crate.
     - A comic safety beat: misuse it and the caption warns of injury, then a second mannequin lies sprawled on the
       floor with a red splat under it. Keep it cartoonish: flat primitives, no gore detail.
   - Colour rule: a hand's showcase uses that hand's own colour, e.g. LANTERN amber-yellow, STITCHER purple, SPRING
     violet, PRESSURE steel. The pack's hand and accents in the tape, and the cassette's label, are in that colour.
   - Chosen hand: **MAGNET**, silver-white with red and blue pole marks. It reads clearly against both the purple
     grid and the yellow mannequin, and zipping across gaps on magnet plates makes a strong demo.

### Tape labels (each cassette has its own coloured label and handwritten marker)
| Tape | Label colour | Marker writing on the label |
|---|---|---|
| 1. Hand showcase | silver-white, red and blue stripe | "MAGNET HAND - TRAINING" |
| 2. Containment | split label: Clara pink and Samuel tan | "EXP. 1104 SAMUEL / 1105 CLARA - CONTAINMENT - DO NOT AIR" |
| 3. The Prototype's session | Prototype red | "EXP. 6-06 - SESSION 1 - PRIVATE" |
- The same label and colour appear on the cassette in the world, on its pickup prompt, in the pause inventory list,
  and on the title card when it plays.
2. **Containment tape: analog horror.** Cherubin Clara (the doll cherub) and Scythe-Hound Samuel (the one seraph,
   the dog) are held in containment and talk to the doctors in the children's care wing. It's grainy, wrong and
   unsettling, and it hints at the night everything went wrong. Use our own original names, not the real game's
   (placeholders: the care wing is "the Merriweather Home", the disaster is "the Last Parade").
3. **The Prototype's session.** Filmed by his maker, his "father". For the first time he talks about his feelings,
   then snaps: his voice turns, he gets angry and he breaks out of the room. The tape ends in static.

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

## 4. Then
Fix cutscenes and bugs: run the built-in test harness and walk through every stage. Then improve puzzle quality and
general polish.

After each step: build, static check, a headless check of every stage, then commit, push and send index.html.
