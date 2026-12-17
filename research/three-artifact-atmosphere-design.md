# Audio and visual atmosphere: The Third Reply

**Status:** Design draft  
**Applies to:** The three-artifact flight-deck investigation  
**Purpose:** Make the player feel the anomaly before the game explains it, then let each artifact add a distinct piece of evidence.

## Direction

Treat atmosphere as information with emotional weight. The flight deck is a working ship that has been operating normally until a signal begins to contradict its records. Keep the baseline quiet and legible. Let sound, light, and object behavior become more specific as the player scans the three artifacts.

The sound should not announce “danger” with horror stingers. The visual design should not hide clues in darkness. The player should be able to notice the pattern with audio muted and understand the evidence with reduced motion enabled.

## Shared sensory language

### Baseline before the first scan

- **Sound:** A low, stable ship interior bed: quiet ventilation, subtle structural resonance, and a restrained electrical hum. Leave clear gaps so the anomalous pulse has room to be heard. Avoid a strong melody during investigation; it can compete with pattern recognition.
- **Visuals:** Preserve the current dark metal, cyan indicator lighting, and amber accents. Keep large scene forms readable against the Earth viewport. Use local light changes and emissive response sparingly rather than increasing global bloom.
- **Motion:** The Earth and exterior forms remain calm. One viewport pulse travels slowly inward and returns once, with a long pause. Do not loop it so frequently that it becomes ambient noise.
- **Crew traces:** Use a few purposeful signs of interrupted work—an unfinished checklist, a chair left facing the viewport, or a sealed panel with a recent status light. Each prop must support the story or direct attention; avoid generic clutter.

### Signal motif

Use one consistent timbre for the signal so differences in the three patterns are encoded by duration and spacing, not by pitch recognition. A low-soft tone paired with a small percussive edge is sufficient. Each pulse must also have a visible bar and a caption such as **“Signal: long, short, short.”**

Keep volume close to the ship ambience, with a gentle gain rise on scan. Avoid sudden peaks, sub-bass vibration, or sharp high-frequency alarms. Let the motif repeat on demand from the evidence panel; never require the player to memorize an unrepeatable sound.

### Visual motif

Give the three stages a shared symbol family: three simple bars with one stage-specific notch or frame shape. Use both a text label and a shape difference. Color may reinforce the stage but cannot be its only identifier.

- **Origin:** A bracket opens toward the viewport; bars read long–short–short.
- **Reply:** A bracket opens from the viewport toward the deck; bars read short–long–short.
- **Return:** The bracket closes back toward the ship; bars read long–long–short.

The changing direction and rhythm should teach the player how the evidence relates. Do not introduce unrelated glyphs that must be decoded separately.

## Artifact-by-artifact treatment

### Artifact One — Origin, left navigation station

**Narrative function:** Establish that the signal has an identifiable outgoing record and teach the player how the three-bar notation works.

**Visual:** The left artifact pulses amber rather than cyan. Its base has a subtle open bracket facing the Earth viewport. When approached, three narrow bars appear in sequence on the adjacent screen: long, short, short. On scan, the central hologram copies the pattern once, then returns to its baseline state. The nearby console status changes from **ARCHIVE** to **ORIGIN RECORD FOUND**.

**Sound:** Play the shared signal timbre as long–short–short from the left console. Use a soft confirmation click after the final pulse. Keep the pattern gaps consistent and allow replay from the evidence panel.

**Ambient clue:** A timestamp is attached to an “outgoing pulse” record. The vessel still treats it as a historical archive item, not an active transmission. This frames the artifact as evidence, not a magic collectible.

**Player takeaway:** There is a repeatable signal pattern and a recorded point of origin.

### Artifact Two — Reply, right-side station

**Narrative function:** Reveal the contradiction that the incoming reply appears earlier than the outgoing pulse.

**Visual:** The right artifact begins dimmer than the left, then illuminates cyan when the left record is scanned. Its base bracket faces inward from the viewport. Scanning shows short–long–short bars. The adjacent timeline first shows both timestamps separately; after the two relevant records are available, it draws a single clear comparison line and labels the reply as earlier. This avoids requiring tiny text or color-only inference.

**Sound:** Play the shared motif as short–long–short. For the reply, place the first pulse slightly before the expected visual marker on the timeline, making the temporal mismatch feel perceptible without turning the clue into a timing reflex. The caption and journal state the comparison plainly.

**Ambient clue:** A short waveform is stamped “INBOUND / EARTH” with a timestamp that precedes the outgoing record. The console has a routine diagnostic note, **“Clock synchronized. Offset: 0.”** This rules out a simple clock drift explanation without demanding technical knowledge.

**Player takeaway:** The apparent reply is logged before its cause.

### Artifact Three — Return, central command station

**Narrative function:** Suggest that the crew has encountered the pattern before and has deliberately contained it.

**Visual:** The central artifact has the clearest geometry but the least active light before discovery. One ring on the hologram rotates against the others. On scan, that ring stops, then projects long–long–short bars over the command table. A clipped annotation is visible on the station: **“IF RETURN MATCHES ARCHIVE, DO NOT ANSWER.”** The action is a slow mechanical alignment, not a shock or jump scare.

**Sound:** Play long–long–short with the same signal timbre. After the final pulse, briefly duck the ship ambience and let a subdued relay click answer from the command station. Do not add a voice or a frightening impact. The small change in silence makes the response feel deliberate.

**Ambient clue:** A maintenance indicator beside the sealed archive is worn and has been manually covered, as if the crew wanted the alert to remain unnoticed. Keep this as corroboration, not a required puzzle input.

**Player takeaway:** Someone onboard recognized the return pattern and ordered the crew not to answer.

## Solving and payoff

When the player enters **Origin → Reply → Return**, the environment demonstrates why the sequence matters:

1. The left console sends the first visible pulse toward Earth.
2. Before it reaches the viewport, the right console’s reply pulse appears and travels back toward the ship.
3. The central ring turns inward and catches the final return pulse.
4. The Earth display resolves briefly into a location marker over the signal region.

The sound follows the same order, with each pulse centered or subtly associated with its station. On stereo headphones, mild panning can reinforce location. On a phone speaker or mono output, the visual direction and captions carry the same information.

After the last return, restore the ambience gradually but change one persistent cue: the central console stays amber, and the archive seal shows **ACCESS GRANTED / PRIOR OBSERVATION**. This makes success legible after the effect ends. The player can immediately inspect the memo; do not seize control for a cinematic.

## Mix, rhythm, and platform constraints

- Keep the signal quieter than dialogue or captions but distinct from the ventilation bed.
- Provide sliders through the existing music/SFX controls; the signal belongs on the effects bus, not the music bus.
- Play the investigation bed only while the investigation is active. Do not add a second always-on track on top of the existing ambient pad; fade or simplify the current pad in this mode if needed.
- Do not depend on automatic playback before a user gesture. The first interaction can unlock the browser audio context, then fade in the ship ambience.
- Every signal can be replayed from the evidence panel at the player’s pace.
- Use broad, comfortable pulse timing. Avoid very low frequencies that phone speakers cannot reproduce.
- No sudden loudness jumps, flashing lights, rapid strobing, or repeated camera shake.
- Respect mute, reduced motion, and quality settings. The low preset must not remove clues.

## Accessibility and alternate presentation

- Every audio pattern has three simultaneous equivalents: a visible bar sequence, a plain-language caption, and a journal entry.
- Do not make players distinguish close musical pitches. The patterns differ by long/short duration and have labels.
- Use directional stereo only as an enhancement. Mono playback must preserve clarity and timing.
- In reduced-motion mode, replace traveling light pulses with a static directional arrow and a sequential change in bar illumination.
- Use shape, label, and position alongside color. Ensure amber and cyan remain distinguishable against the dark deck for color-vision differences.
- Ensure subtitles and evidence panels can be read at large text size on narrow portrait screens. Keep the artifact itself visible while a panel is open.
- Do not use auditory-only proximity clues. The artifact’s visual response must be sufficient to locate and inspect it.

## Production approach

Use the current Web Audio synthesizer for early prototypes: gentle oscillators for the shared pulse, filtered noise or a quiet loop for ventilation, and a restrained relay click. Keep the implementation offline and avoid fetching remote sound files. If recorded cues are added later, bundle them with the game and retain synthesized or captioned fallbacks.

Keep scene lighting changes local to the artifact and its nearby console. The renderer’s high-quality preset includes bloom, while low and medium do not; all clue states must remain readable without bloom. Prefer material emissive changes, small indicator lights, and simple moving geometry over full-screen post-processing effects.

## Acceptance criteria

- Each artifact has a recognizable shared signal timbre and a distinct, replayable rhythm.
- The three patterns are also visible and described in text; audio is never required to solve the puzzle.
- The visual direction, timeline, and memo communicate the evidence chain without microtext.
- The solved sequence changes the viewport, central ring, and archive state in a way the player can notice.
- Sound and light remain restrained, with no startling peaks or flashing effects.
- The clue presentation remains legible at low graphics quality, with bloom disabled, in mono audio, with mute enabled, and with reduced motion enabled.
- All interaction and puzzle progress remain offline; no remote audio asset or server state is required.
