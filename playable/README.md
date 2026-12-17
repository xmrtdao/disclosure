# Disclosure — Playable Flight Deck

This folder contains an independently runnable React Three Fiber version of Disclosure’s flight-deck investigation loop. It includes the classified briefing, six named anomaly fragments, readable terminals, patrolling sentinels, dash and scan abilities, score/ending flow, touch controls, and English / Simplified Chinese copy.

## Run locally

From the repository root:

```sh
pnpm --dir playable install
pnpm --dir playable dev
```

Open the local URL printed by Vite. Build the standalone playable app with:

```sh
pnpm --dir playable build
```

The root Vite prototype remains unchanged. The playable app has its own package manifest and lockfile so its React, React Three Fiber, and Tailwind dependencies do not leak into the original prototype.

## Controls

- **Start** begins the run from the title/briefing screen.
- **WASD** moves relative to the camera. **A** and **D** strafe; the suit turns toward movement.
- **Mouse click** looks around. **Space** jumps, **Shift** sprints, **F** or left-click dashes, **Q** scans (slows sentinels), **E** reads a terminal, and **Esc** pauses.
- Gamepad: left stick moves, right stick looks, **A** jumps, **X** dashes, **B** reads, **Y** scans, bumpers sprint, and **Start** pauses.
- Touch: left stick moves, the right side looks, and the buttons jump, dash, scan, and sprint.
- Secure all six fragments before the timer or sentinels end the run. Best score and settings stay on this device.

## Source map

| Path | Role |
| --- | --- |
| `src/game/sim.ts` | Movement, collision, drones, scoring, win/lose |
| `src/game/level.ts` | Deck bounds, fragments, terminals, patrols |
| `src/game/world.tsx` | Flight deck, Earth, tentacles, suit |
| `src/game/ui.tsx` | Briefing, HUD, evidence, touch controls |
| `src/game/i18n.ts` | English and Simplified Chinese |
| `src/components/disclosure-game.tsx` | Canvas shell and keyboard/mouse input |
| `src/main.tsx` | Standalone React entrypoint |
