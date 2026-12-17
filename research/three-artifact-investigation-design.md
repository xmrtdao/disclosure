# Puzzle design: The Third Reply

**Status:** Design draft  
**Location:** UFO flight deck, centered on the three existing signal artifacts  
**Estimated play time:** 5–8 minutes for a first playthrough  
**Player promise:** Investigate the signal. Secure the anomaly fragment.  
**Primary verbs:** Look, approach, inspect, compare, activate, infer.

## Design intent

The player should learn one unsettling fact by investigating the flight deck: the signal is not a new transmission. It is an answer to a message the crew has not sent yet.

The puzzle turns the three glowing artifacts into three pieces of evidence rather than three identical collectibles. Each artifact shows a distinct stage of the same signal: **origin, reply, and return**. The player observes them, learns a simple rule, and enters a sequence at the central command station. Solving the sequence changes the ship’s display and reveals a crew record that complicates the mission briefing.

The puzzle should feel like a small investigation, not a code lock. Its clues come from the environment and are repeated across visual, readable, and audio channels. The player should never need outside religious, scientific, or musical knowledge.

## Narrative reveal

The official mission briefing calls the signal an unexplained anomaly and orders the crew to recover a fragment. The investigation establishes three facts:

1. The signal’s repeating pattern is present in the ship’s archive before the current observation begins.
2. The navigation system detects a reply from Earth before the flight deck sends a message.
3. A previously sealed crew memo says the vessel received this same reply on an earlier mission, then classified the event as sensor noise.

The finding does not settle whether the source is extraterrestrial, divine, human, or something else. It makes the crew’s confidence in the official account less secure and gives the player a reason to keep investigating.

## Existing scene fit

The current `World` creates three artifacts and records them in `coreSpots`: two side artifacts near the consoles at approximately `(-10.8, 1.25, -1.2)` and `(10.8, 1.25, -1.2)`, plus one central artifact near the command table at `(0, 1.65, -5.5)`. Player spawn is near `(0, 1.15, 4.5)`. The large Earth viewport sits beyond the command station.

Keep these three positions. Differentiate the artifacts with silhouette, pulse behavior, and a small base marking. The existing game currently treats the artifacts as pickups in a timed run. This design assumes a separate investigation interaction mode so that examining evidence does not consume lives or create a countdown. It can be implemented as a small state-driven scene interaction before or outside the current arcade-style run.

## Investigation flow

### 1. Notice the deck is not behaving normally

After entering the flight deck, the player hears a low repeating signal. A soft cyan pulse travels from the Earth viewport toward the center of the deck, then briefly appears to travel back toward Earth. The movement is visible even with audio muted. No pop-up explains it.

The left navigation console has an active amber indicator while the right console is dim. The central hologram is still rotating, but one of its rings moves against the others. These details give the player a first point of interest without making all three artifacts glow equally brightly.

A small optional hint appears only if the player has not approached any clue after a short idle interval: “The signal is repeating somewhere on this deck.” It points toward the investigation, not the solution.

### 2. Inspect Artifact One: Origin

The left artifact is the first likely approach because its amber-lit console is already visible. Activating it plays a three-part pulse: long, short, short. A simple display beside it visualizes that pattern as three bars. A nearby log describes it as an **outgoing pulse** and notes that the timestamp was imported from an archive record.

The log gives the player a usable observation: **Origin = long–short–short.** The artifact remains in place and is marked as scanned in the local journal. It is not removed from the scene.

### 3. Inspect Artifact Two: Reply

The right artifact produces a different pattern: short, long, short. Its nearby console labels this as an **incoming reply**. The screen also shows an Earth icon and a timestamp that is slightly earlier than the outgoing pulse recorded at the left console.

The timestamp discrepancy is the story clue. The player can see that a reply is logged before the event that should have caused it. The journal records: **Reply = short–long–short; reply timestamp precedes transmission.**

The exact timestamps should be separated by enough time to read clearly and should use the ship’s local time consistently. The puzzle must not rely on the player spotting a tiny digit; the display should explicitly highlight the reversed order after both side artifacts have been scanned, without stating its cause.

### 4. Inspect Artifact Three: Return

The central artifact gives the final pattern: long, long, short. When activated, it briefly projects the same three bars onto the central hologram. A crew annotation on the command station says: “If the return matches the archive, do not answer. Route it to containment.” The note indicates that the crew has seen a related event before, but does not yet explain why it was hidden.

The journal records: **Return = long–long–short; prior crew note warns against answering.** Scanning this artifact makes the central console interactive.

### 5. Solve the command-station sequence

The central console has three tactile-looking input pads and a plain prompt: **“Set the signal stages in order.”** Each pad can toggle one stage symbol: a rising pulse, a reply pulse, or a returning pulse. The markings on the artifacts and their consoles establish the three stage names and their order. The player enters:

**Origin → Reply → Return**

The puzzle uses the recovered evidence to identify a coherent causal sequence. It does not ask the player to copy the pulse rhythms into an unexplained keypad. The actual inference is that the reply appears before the origin event, while the ship’s archived classification still treats these records as separate.

The console provides immediate, low-friction feedback. A correct first selection lights its pad and preserves it. An incorrect selection emits a short muted click, clears only the current attempt, and repeats the instruction. It does not punish the player, remove clues, or reset scanned artifacts.

### 6. Reveal the third reply

When the sequence is accepted, the Earth viewport briefly displays the three pulses in order. The final pulse appears on the Earth side before the first pulse leaves the ship. Then the display stabilizes on a location marker over the eastern Mediterranean, matching the briefing’s initial signal region.

The central archive unlocks a short, readable memo:

> “Observation log 04-17. The reply was timestamped before our outgoing pulse. The review board ordered us to classify it as instrument drift. We were instructed not to preserve the original waveform.”

A second, less prominent line shows a redacted author field and the status **“Archive sealed by command.”** The immediate reward is the decoded waveform saved as an evidence entry, plus a change in the command console from cyan to amber. Do not play a full cutscene; let the player remain in control and inspect the new entry.

## Clue map

| Clue | Location | What it tells the player | Redundancy |
| --- | --- | --- | --- |
| Traveling pulse reverses direction | Earth viewport and central deck lighting | The signal may be moving both ways | Visible motion plus directional sound |
| Long–short–short bars | Left navigation artifact | Identifies the Origin stage | Pulse animation, bar display, journal record |
| Incoming timestamp precedes outgoing timestamp | Right-side artifact console | Establishes the apparent causal contradiction | Explicit “reply before transmission” journal note |
| Long–long–short bars and “do not answer” annotation | Central artifact and command station | Identifies the Return stage and implies prior knowledge | Pulse animation, readable note, journal entry |
| Origin → Reply → Return instruction | Command console | Makes the required action clear | Text prompt plus three labeled pads |
| Earlier observation memo | Unlocked archive | Reveals that the anomaly was previously suppressed | Text record plus changed console and viewport |

## Audio and visual atmosphere

Use the same signal timbre for all three artifacts, but give each a distinct pulse rhythm, directional visual cue, and environmental response. Make each clue equally legible as audio, animation, caption, and journal evidence. See [Audio and visual atmosphere](three-artifact-atmosphere-design.md) for the detailed sound palette, artifact treatments, reveal sequence, accessibility requirements, and production constraints.

## Interaction and feedback rules

- Use one large interact button with a clear label such as **Inspect** or **Scan** when the player is within range. The exact control should follow the existing touch and keyboard input abstractions.
- Keep the current look/movement controls available. Require no precision jumping, dashing, or collision timing to reach the artifacts.
- Use separate scan and interact radii generous enough for mobile movement. A player who is close but slightly off-axis should still be able to inspect the object.
- An inspected object gets a restrained visual marker and a journal entry. Avoid a permanent floating quest icon over every object.
- Show interaction text in a legible panel with short lines. Do not encode essential clues in tiny terminal text.
- Provide optional captions for all signal audio. Display a short visual pulse pattern at the same time.
- Preserve partial progress if the player leaves and returns. Scanned artifacts and the current console attempt should not be lost.
- If the player wanders away, do not fail the puzzle. The console can be reactivated later, and the journal retains the evidence.

## Adaptive hint system

Use a phase-gated, frustration-responsive hint ladder rather than a timer that automatically reveals the answer. The game estimates stuckness from relevant behavior—such as repeated wrong console attempts or lack of investigation progress—and offers a non-blocking hint the player can choose to open. New discoveries lower the estimate; pausing, reading clues, or dismissing a hint never raises it. Hints have no score or story penalty.

The ladder progresses from attention, to comparing records, to the timestamp inference, and finally to the console sequence. Later tiers remain unavailable until their prerequisite clues are scanned. See [Adaptive hint system](adaptive-hint-system.md) for the detailed triggers, tier text, state model, accessibility rules, and acceptance tests.

## Mobile and accessibility requirements

- Every audio clue has an equivalent visual display and caption.
- Text can be enlarged without clipping the evidence panel or its action button.
- The console’s three options are large, separated tap targets. Do not require drag gestures or rapid taps.
- Keyboard controls include focused-button activation with Enter/Space. Gamepad confirmation uses the current focused menu item.
- Color is never the only way to distinguish pulse stages; use labels, shapes, and bar lengths.
- Respect reduced-motion settings. The traveling pulse can become a static directional arrow and state change.
- Do not use flashing light or sharp high-volume audio as a scare cue.

## Narrative tone and lore boundaries

The flight deck should feel like a working vessel, not a museum exhibit. Crew traces should imply routines disrupted by the anomaly: a chair turned toward the viewport, an unfinished checklist, a sealed archive, or an instruction that contradicts the mission briefing. Each detail should add evidence or establish a human consequence.

Keep the Christian end-times thread suggestive in this first investigation. The recovered memo can refer to an “older warning text” or an archive classification without quoting scripture as a puzzle password. Later story content can let characters disagree about whether the signal confirms prophecy, exploits religious expectation, or has a more ordinary explanation. The player should solve the device logic from in-game evidence and form the larger interpretation from accumulated story evidence.

## Scope for a first implementation

Build only what is needed to complete this one loop:

1. Three inspectable artifact states with distinct patterns and short clue records.
2. One reusable, localized evidence panel and a small local journal.
3. One three-choice console interaction with persistent state and clear feedback.
4. One completion response that updates the viewport/console and unlocks the memo.
5. English and Simplified Chinese strings, including accessible captions and hint text.
6. Tests for scan persistence, clue unlock order, correct sequence, incorrect sequence reset, and completion reward.

Do not add a large inventory, branching dialogue tree, save-server dependency, online leaderboard, combat encounter, or a free-roam map expansion for this slice. Keep the investigation playable offline.

## Acceptance criteria

- A new player can find all three artifacts from the spawn point using environmental cues and optional hints.
- The player can explain why the records are suspicious using at least two clues discovered in the world.
- The console’s expected sequence is either directly stated or inferable from labeled evidence; it is never a guess-only combination.
- Incorrect input does not consume a life, start a timer, or erase clue progress.
- The solved state changes something visible in the scene and adds the memo to the journal.
- The puzzle works with touch, keyboard, and gamepad input, and its essential clues work with sound off.
- The lore reveal raises a question about the crew’s prior knowledge without resolving the entire game’s central mystery.
