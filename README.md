# Disclosure

**Disclosure** is an in-progress, mobile-friendly Three.js sci-fi investigation game. Its planned story blends a Christian end-times mystery with a secret-agency/alien-contact tone. The opening location is the flight deck of a black, octopus-like UFO high above Earth.

## Opening sequence

Each fresh load now opens with a three-part classified briefing: navigation detects an anomalous signal, the commander warns against contact, and mission control assigns the first investigation. Players get a clear objective—to investigate the signal and secure its anomaly fragment—before entering the flight-deck title menu. Dialogue and objective text are localized in English and Simplified Chinese. The briefing can be advanced by its on-screen button or Enter/Space; gamepad players can use the focused menu button.

The current scene work replaces the starter's floating-island environment with a dark flight deck, panoramic Earth viewport, exterior tentacle-like hull forms, consoles, and signal artifacts. The opening briefing establishes the premise, but exploration objectives, character conversations beyond the intro, evidence linking, and story progression remain early-prototype work. Online services are not enabled; play is currently offline.

## Run locally

```bash
pnpm install
pnpm dev       # Vite development server
pnpm build     # Typecheck, production build, and size checks
pnpm test      # Unit tests
pnpm smoke     # Headless gameplay smoke test (after build)
```

## Controls

Keyboard and mouse: **WASD** to move, click the game to capture the mouse and look around, **Space** to jump, **Shift** to sprint, **F** or left-click to dash, and **Esc** to pause. During the opening briefing, press **Enter** or **Space** (or activate the on-screen button) to advance.

Gamepad: left stick to move, right stick to look, **A** to jump, **X/RB** to dash, **LB** to sprint, and **Start** to pause. Use the focused briefing button to advance.

Touch: press and hold on the left half of the screen for the floating movement stick; drag on the right half to look; use the **Jump** and **Dash** buttons. The opening briefing uses a large touch-friendly continue button. Gyroscope look has not been implemented yet.

## Project structure

| Path | Responsibility |
| --- | --- |
| `src/game/world.ts` | Flight deck geometry, panoramic Earth view, exterior hull forms, ambient lighting, and signal artifacts |
| `src/game/game.ts` | Game scene lifecycle, player, camera, pickups, and game loop integration |
| `src/game/player.ts` | Character controller and movement feel |
| `src/engine/input.ts` | Unified keyboard, mouse, gamepad, and touch input |
| `src/ui/ui.ts` | Screens, opening briefing, menus, HUD, and results |
| `src/ui/touch.ts` | On-screen mobile movement/look controls |
| `src/engine/renderer.ts` | WebGL renderer, quality presets, shadows, and bloom |
| `src/game/config.ts` | Gameplay and camera defaults |
| `src/game/tuning.ts` | Development tuning catalog and preview parameter state |
| `src/i18n/` | Player-facing English and Simplified Chinese strings |

## Implementation notes

- The Three.js engine, fixed-step loop, and Rapier physics layer are inherited from the starter and should be adapted in place.
- Gameplay simulation belongs in fixed-step methods; visuals and animation belong in render/update methods.
- Keep player-facing strings in locale files and preserve matching keys across supported locales.
- The mobile layout must remain usable in portrait and landscape with safe-area padding.
- The current flight-deck environment uses lightweight scene geometry. No external 3D asset files are required to render it.
- The project does not currently provision a server or database, and does not process payments or submit online leaderboard scores.

## Preview tuning

`src/game/tuning.ts` owns the game's parameter manager. Keep its stable parameter IDs and development-only Vite bridge when extending preview tuning. Runtime “Apply” changes are preview-only; source defaults live in `src/game/config.ts`.

## Credits and licenses

- Three.js — MIT
- Rapier — Apache-2.0
- Bundled ManusCC0 fonts — CC0 1.0 (see `public/fonts/ManusCC0-LICENSE.txt`)
