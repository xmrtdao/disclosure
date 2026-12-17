# Playable flight deck

Third-person investigation run on the black flight deck above Earth. This is the improved loop on top of the original prototype: a classified briefing, six named anomaly fragments, readable terminals, patrolling sentinels, dash, scan, score, and English / 中文.

## Play

- **Start** drops you on the deck. The briefing is on the title card.
- **WASD** moves relative to the camera. **A** strafes left, **D** strafes right. The suit turns toward the way you move.
- **Click** the deck to look. **Space** jumps, **Shift** sprints, **F** or left-click dashes, **Q** scans (slows sentinels), **E** reads a terminal, **Esc** pauses.
- Gamepad: left stick move, right stick look, **A** jump, **X** dash, **B** read, **Y** scan, bumpers sprint, **Start** pause.
- Touch: left stick moves, the right side looks, and the buttons jump, dash, scan, and sprint.
- Secure all six fragments before the clock or the sentinels end the run. Best score stays on this device.

## Source

| Path | Role |
| --- | --- |
| `src/game/sim.ts` | Movement, collision, drones, scoring, win/lose |
| `src/game/level.ts` | Deck bounds, fragments, terminals, patrols |
| `src/game/world.tsx` | Flight deck, Earth, tentacles, suit |
| `src/game/ui.tsx` | Briefing, HUD, evidence, touch controls |
| `src/game/i18n.ts` | English and Simplified Chinese |
| `src/components/disclosure-game.tsx` | Canvas shell and keyboard |

These modules are written for the React Three Fiber shell (`three`, `@react-three/fiber`). The Vite prototype in the repo root is unchanged.
