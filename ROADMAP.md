# Pluvia roadmap

A paper boat carries something between people in every short. Keep the painted courtyards, EB Garamond titles, quiet controls, optional sound and reversible play. The boat is the recurring character. The world around it belongs to each story.

## Delivery order

Work from the first unchecked item. Give each change a focused commit, run the checks below and record what passed before moving on. Keep experiments parked until the team chooses to start them.

- [x] **14 · Organize the repo.** Follow the existing imports into films, objects, scene, audio and UI. Keep test assertions and old share links intact. All 13 tests, type checking and production build passed after the move.
- [x] **15 · Stage each script.** Night Shift uses the original glass cycle between the boots and the locker. The Duet uses a keyboard, metronome and answering boat. Moving Day uses a bear, cartons, steps and a folded handoff. Inspected all 18 stops in Chrome and tested the boat routes in reverse. A score test caught a rounding difference on the high E key, now corrected.
- [x] **16 · Score the action.** The metronome, keys and stereo parts share a score. Boots, paper, wings, the locker, tape, steps and water have timed effects. Softened the rain and smoothed the loop. Tested all three films with an accelerated clock in Chrome, checked silence before opt-in, switching and mute, and tested reverse and fast seeks. Listening on hardware is still due in 18.
- [x] **17 · Prepare the branch preview.** Link the [revamp build](https://revamp.pluvia-art.pages.dev/) and use its origin for share cards. Checked all 17 tests, desktop and narrow layouts, context recovery and rewinding while reduced motion changes. After each push, verify the [deployment run](https://github.com/rvyyv-n/pluvia/actions/workflows/check.yml?query=branch%3Arevamp) and the published assets. Keep `main` on its existing release.
- [ ] **18 · Listen and play on devices.** Once the preview is live, test touch, frame pacing, sound balance and reduced motion on physical phones and a second browser engine. Profile the entry bundle before changing loading or resolution budgets.

## Parked · Drive the boat

A separate, optional way to explore each story’s courtyard after the film. Keep the film controls and share format independent. These steps are proposals for a later pass.

1. Prototype steering and coasting on the Night Shift pool. Start with keyboard and touch, a wake, bounded water and a clear return to the ending. Verify the boat never slips behind the camera.
2. Give each courtyard its own places to visit. Try delivering paper notes to the boots, playing a melody by sailing through the keys and ferrying a small boat between the steps.
3. Test free sailing before deciding on goals, scoring or a timer. Leave the film accessible without playing. Recheck sound opt-in and reduced motion.

## Decision history

| Pass | What changed | What survives |
| --- | --- | --- |
| 1–7 · Glass garden | Five forms in three weather palettes shared one reflective pool. | The close camera, reversible flower and droplet transfers, glass and porcelain materials, adaptive resolution and optional sound. |
| 8–9 · Rain and travel | Streaks, impacts and rings began sharing a landing point. Continuous travel replaced wheel jumps. | Bounded input, a reversible playhead and a separate weather clock. |
| 10 · The Moon That Fell | A boat carried the moon home and taps drew a constellation. The stars felt disconnected from the water. | The old links restore a boat for each star. Screen-fixed stars and the moon plot were retired. |
| 11–13 · Courtyard shorts | Three original stories replaced the abstract prologue. Each gained a painted setting, paper stock, weather, music and ending. | Tap-to-sail and shareable water coordinates. New links open before the reveal. |
| 13.1 · Titles | Replaced brush lettering with locally bundled EB Garamond. | Live type for covers, DM Sans for controls and captions. |

The [earlier production notes](docs/history.md) preserve the original checks, past trade-offs and first three editions.

## Playback contract

The film selection owns the cast. One position drives camera, paper, props, captions and musical timing. The ambient clock may move rain and idle details independently. Repeat a position after reversing and the same objects must be there. Keep all geometry under the existing scene or glass roots so the mirror and context recovery work. Build meshes once. Use bounded instances for launches and leave serialization unchanged.

Check `npm test` and `npm run build` on each pass. Inspect a restored link, a narrow screen, a wide screen, mute and rewind, then the published build. If a preview fails, keep production untouched and use the previous successful preview while fixing the branch.
