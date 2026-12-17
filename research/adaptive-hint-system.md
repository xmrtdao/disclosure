# Adaptive hint system: The Third Reply

**Status:** Design draft  
**Applies to:** The three-artifact flight-deck investigation  
**Design target:** Offer the smallest useful hint at the moment it can help, while letting curious players explore without interruption.

## Design principles

- **Treat behavior as evidence of getting stuck, not a diagnosis of emotion.** The game cannot know whether a player is frustrated, distracted, or simply exploring. Use a lightweight stuckness estimate and let the player control whether hints appear.
- **Never punish or shame.** Hints do not reduce score, block evidence, change story outcomes, or label the player as struggling.
- **Protect exploration.** Time alone is weak evidence. Do not escalate while a player is discovering new clues or deliberately examining the environment.
- **Reveal in steps.** Start by focusing attention, then suggest a comparison, then state the inference, and only then disclose the action sequence.
- **Respect accessibility and privacy.** Use only local gameplay events. Do not inspect device sensors, voice, gaze, or biometrics. Keep hint state in memory or existing local save data; no server is needed.

## Hint content ladder

Each tier adds one useful piece of help. The exact localized wording may change, but the function should remain consistent.

| Tier | Purpose | Example wording | What it does not reveal |
| --- | --- | --- | --- |
| 0 — Quiet | Let the player explore | No hint card. Keep existing environmental cues. | Nothing |
| 1 — Notice | Direct attention to the investigation area | “The signal is repeating somewhere on this deck. Check the navigation and signal stations.” | Which clue matters |
| 2 — Compare | Point to the useful evidence relationship | “Compare the timestamps on the outgoing and incoming records.” | Why the dates conflict |
| 3 — Infer | State the key deduction | “The reply is recorded before the origin pulse. The ship may have received an answer before it sent the message.” | The exact console input |
| 4 — Act | Give the full sequence | “Set the stages to Origin → Reply → Return.” | The later lore reveal |

Tier 4 is an optional solution hint, not a failure state. Show it only after a direct request for stronger help or sustained evidence that the player is stuck at the console.

## Stuckness estimate

Track `stuckness` as an integer from 0 to 8. It is an internal pacing signal, not a displayed rating. Score only events relevant to the current investigation phase. Cap repeated events so lingering in one place cannot cause runaway escalation.

### Events that increase stuckness

- **No investigation progress:** After the player has entered the investigation area, add 1 point after 40 seconds of active, visible play with no new clue scanned. Add at most one more point after each additional 40 seconds, up to 2 points total for this event.
- **Repeated console errors:** Add 2 points for the first wrong sequence and 2 more for the second. Do not count further identical retries above 4 total points.
- **Unproductive console dwell:** If the console has been opened and no stage has been selected for 45 seconds of active, visible play, add 1 point once. Do not repeat until the player leaves and reopens the console.
- **Repeated clue revisits:** If the player inspects the same already-understood evidence panel three times without scanning a new artifact, add 1 point once per investigation phase.
- **Direct hint request:** Do not use score thresholds. A button labelled “Need a hint” opens the next tier immediately. “Show me the answer” opens Tier 4 after a short confirmation-free choice in the hint panel.

### Events that reduce or clear stuckness

- Scanning a new artifact: reduce by 2, minimum 0.
- Making a correct console selection: reduce by 1, minimum 0.
- Solving the puzzle: clear the score and close the hint panel.
- Closing a hint: do not change the score. Dismissal means “not now,” not rejection or evidence of greater difficulty.
- Leaving the puzzle or hiding the app: pause active-time counters. Do not add points while the page is hidden, the game is paused, a settings panel is open, or the player is reading a clue panel.

The estimate is intentionally coarse. Do not store a long-term player profile or use it to change puzzle logic.

## Tier eligibility and presentation

### Tier 1: Help the player notice where to begin

Offer Tier 1 when the player has entered the flight deck but has scanned no artifact, and either asks for help or reaches 80 seconds of active play with no investigation progress. At 40 seconds, show only a small, non-blocking “Need a hint?” affordance near the objective. Do not automatically open a dialogue card.

If the player approaches a clue during that interval, cancel the prompt. Do not show Tier 1 once any artifact has been scanned.

### Tier 2: Help the player connect evidence

Offer Tier 2 only after both the Origin and Reply artifacts are scanned. If the player has not opened the command station’s comparison view after another 60 seconds of active play, show a quiet, dismissible hint affordance. A direct request opens the hint immediately.

Do not tell the player that the timestamp is “wrong” until Tier 3. Tier 2 should point toward comparison, preserving the discovery.

### Tier 3: Help the player make the inference

Offer Tier 3 after all three artifacts are scanned and either the player asks for another hint or has accumulated at least 4 stuckness points without a new clue. If the player has made two wrong console attempts, Tier 3 becomes available immediately.

The hint states that the recorded reply predates the outgoing pulse. It should not reveal the crew memo or claim whether the cause is supernatural, extraterrestrial, or human.

### Tier 4: Help the player finish the interaction

Offer Tier 4 after two wrong console attempts, after 90 seconds of active console interaction without a correct first selection, or by direct request. It states the sequence exactly. Keep the objective and controls visible so the player can act without closing and reopening menus.

After showing Tier 4, do not repeat the same hint automatically. Keep a persistent **Show hint again** control available for the current investigation.

## Interface behavior

- Hints appear in a small, high-contrast card that does not cover the artifact, puzzle controls, or key evidence.
- Auto-offers appear as a non-blocking chip: **Need a hint?** The chip can be ignored or dismissed with one tap.
- A hint card has **Next hint**, **Not now**, and **Close** actions. “Next hint” advances exactly one tier. Do not auto-advance text.
- For touch, use a minimum 44 px tap target with room between actions. For keyboard and gamepad, focus the hint actions predictably and support Enter/Space to activate and Escape/Back to dismiss.
- Read new hint text through the existing accessible live region. Do not continuously re-announce a hint when the player moves.
- Pair any audio cue with visible text. Hints must work with sound muted and reduced motion enabled.
- The player can reopen the last visible hint from the journal at any time. The journal may list discovered clues, but should not show future clues or locked memo content.

## State model

Keep hint progression separate from puzzle progression. Store the highest tier the player has seen and the current stuckness score. A suggested TypeScript state is:

```ts
type HintTier = 0 | 1 | 2 | 3 | 4

type HintState = {
  stuckness: number
  highestSeen: HintTier
  offerDismissedForPhase: number | null
  lastAutoOfferAt: number | null
  wrongConsoleAttempts: number
  noProgressActiveSeconds: number
  consoleOpenActiveSeconds: number
}
```

`phase` is one of `search`, `compare`, `infer`, `act`, or `solved`. Reset phase-specific timers and offer throttles when the player makes a meaningful transition. Preserve `highestSeen` for the investigation so the player can reopen prior hints. Do not persist timers across app restarts; if puzzle progress is saved, persist only the highest seen tier and relevant puzzle state.

### Suggested decision logic

1. If `phase === 'solved'`, show no hint offer.
2. If the player explicitly asks, show the next eligible tier immediately. A direct “show answer” request selects Tier 4.
3. Otherwise, determine the highest eligible tier from scanned clues and puzzle state.
4. If the tier is already seen or its offer was dismissed in the current phase, do not reopen it automatically.
5. If the stuckness threshold for that phase is reached, display the non-blocking hint chip once.
6. If the player gains new evidence, reduce stuckness and recalculate eligibility. Never show a lower tier than the player has already seen unless they choose **Review earlier hint**.

Suggested automatic thresholds: Tier 1 at 2 stuckness points with no scanned artifact; Tier 2 at 2 points after Origin and Reply are scanned; Tier 3 at 4 points after all three are scanned; Tier 4 after two wrong attempts or direct request. These thresholds are phase-gated, so the same score cannot reveal unrelated information early.

## Example playthroughs

### Curious explorer

The player scans the artifacts quickly. Each scan reduces stuckness. No hint card opens. The player compares the timestamp evidence and solves the sequence unaided.

### Player who does not notice the artifacts

After 40 seconds, a small hint affordance appears but no card covers the screen. At 80 seconds with no progress, Tier 1 can be opened from the affordance. Approaching an artifact cancels the automatic offer.

### Player who scans everything but misses the timestamp clue

The player scans all three artifacts but does not compare the records. After the phase threshold, the game offers Tier 2. If requested again, Tier 3 names the timestamp contradiction.

### Player repeatedly tries the console

After the first wrong sequence, stuckness rises and Tier 3 becomes available. After the second wrong sequence, Tier 4 becomes available. The player can use it or keep experimenting. No life, score, or clue is lost.

### Player who wants the answer immediately

The player opens the hint panel and chooses **Show me the answer**. The game gives the sequence directly. This choice has no score or story penalty.

## Acceptance tests

- Timer-driven hint offers pause while the app is hidden, the game is paused, or a clue panel is open.
- Exploring and scanning new clues reduces stuckness and suppresses irrelevant offers.
- Tier 1 never appears after the first artifact has been scanned.
- Tier 2 cannot appear before Origin and Reply are both scanned.
- Tier 3 cannot reveal the timestamp inference before all three artifacts are scanned.
- Tier 4 cannot appear before the console is available, except after an explicit direct request.
- Dismissing an offer prevents repeated unsolicited display during that phase but does not block manual hints.
- Wrong attempts unlock support but never remove evidence, cost a life, lower a score, or alter the story ending.
- All tiers are localizable and usable on touch, keyboard, and gamepad.
- Essential hint content is available visually and remains legible with sound off and reduced motion on.
