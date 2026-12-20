# Pluvia roadmap

A paper boat carries something between people in every short. Keep the painted courtyards, EB Garamond titles, quiet controls, optional sound and reversible play. The boat is the recurring character. The world around it belongs to each story.

## Delivery order

Work from the first unchecked item. Give each change a focused commit, run the checks below and record what passed before moving on. Keep experiments parked until the team chooses to start them.

- [x] **14 · Organize the repo.** Follow the existing imports into films, objects, scene, audio and UI. Keep test assertions and old share links intact. All 13 tests, type checking and production build passed after the move.
- [x] **15 · Stage each script.** Night Shift uses the original glass cycle between the boots and the locker. The Duet uses a keyboard, metronome and answering boat. Moving Day uses a bear, cartons, steps and a folded handoff. Inspected all 18 stops in Chrome and tested the boat routes in reverse. A score test caught a rounding difference on the high E key, now corrected.
- [x] **16 · Score the action.** The metronome, keys and stereo parts share a score. Boots, paper, wings, the locker, tape, steps and water have timed effects. Softened the rain and smoothed the loop. Tested all three films with an accelerated clock in Chrome, checked silence before opt-in, switching and mute, and tested reverse and fast seeks. Listening on hardware is due in 22.
- [x] **17 · Prepare the branch preview.** Link the [revamp build](https://revamp.pluvia-art.pages.dev/) and use its origin for share cards. Checked all 17 tests, desktop and narrow layouts, context recovery and rewinding while reduced motion changes. After each push, verify the [deployment run](https://github.com/rvyyv-n/pluvia/actions/workflows/check.yml?query=branch%3Arevamp) and the published assets. Keep `main` on its existing release.
- [x] **18 · Story review and writing.** Outlined and rewrote Moving Day, Night Shift and The Duet. Each has its own pace and caption gaps. Arrows pause on lines, Page Up/Down and dots travel by chapter. Replaced the shared cue-index assertions with every boundary and reverse order for each film, retaining the 4.5 second reading minimum. All 18 tests and build passed. Checked accelerated muted playback and rewind on a narrow restored link and stepped through all 34 captions in short landscape Chrome. Human read-aloud and hardware listening still due.
- [x] **19 · Stage and check each beat.** Checked Chrome frames forward and in reverse, including side views of the boot and locker (1.18–1.32, 5.32–5.83), piano crossing (3.11–3.53), carton and steps (0.46–1.34, 2.8, 3.5–3.8, 4.6–5.04). Separated the scarves, gave each fold a source, moved the keyboard back and held the fish drawing behind the door. Reviewed 1280×800, 844×390 and 390×844, reduced motion, repeated taps and restored 16-boat links. Repeated positions now fan out but launches can still overlap scenery. All 21 tests and build passed. The cover destination remains in 21.
- [x] **20 · Give each courtyard a score.** Added a low chord, piano room resonance and a plucked handoff theme. Kept the unanswered bar free of new notes. Checked full offline mixes in Chrome, counted one sustained chord, 84 piano notes and 10 plucks, and verified no extra attacks on a chapter rewind. Measured silence before opt-in, on mute and with simulated tab hiding. Tightened lines after a local speech timing check. All 34 captions now fit the synthetic reading and all 23 tests and the production build passed. Listen for clicks and check the mix on hardware in 22.
- [x] **21 · Rethink the film switcher.** Compared named arrows with a fixed row of all three titles. Kept the row for direct selection and a stable order. The current film is underlined, and the ending names the next film. Verified touch, keyboard focus, caption travel, reduced motion and restored links in Chrome and Firefox. Fixed a Firefox focus loss during the fade and a wrapped Play button in landscape. Checked seven cover sizes from 320×568 to 1440×900. All 23 tests and the build passed.
- [ ] **22 · Listen and play on devices.** Chrome and Firefox browser checks finished (including display settings, lazy painting loads and Sail mode). Physical phones and listening remain open. Check a full film and Sail session on iPhone Safari and Android Chrome, rotating during a handoff. Verify touch travel, frame pacing, live reduced motion, sound after backgrounding, and the balance of paper, rain and music on speakers and headphones.
- [x] **23 · Pre-release polish and loading.** First paint waits only for the active film’s courtyard painting and swaps fresh WebGL2 textures as the other two load in the background. Split Three.js into a cached vendor chunk (`three-*.js`, leaving the app entry around 94 kB / 39 kB gzipped with zero Vite chunk warnings). User-launched boats now drift gently clear of active props while preserving saved share coordinates. Updated README links for production and documented display settings and Sail controls.
- [x] **24 · Drive the boat.** Added optional Sail mode reachable directly from every cover (via the Sail button, clicking/dragging the floating cover boat, or pressing WASD / Up) as well as from each film’s ending, without altering film controls or share links. Built keyboard and tap/drag steering with coasting drag, wake ripples, soft pool edges, camera tracking well ahead of the lens, direct courtyard switching inside Sail mode, and a Watch film jump. Gave each courtyard its own open-ended interactions—carrying folded notes to Dad’s boots and locker 017 in Night Shift, sailing past the walnut piano keys with a stereo answering echo in The Duet, and ferrying the small boat from the kitchen box to the wet steps in Moving Day. Verified 34 automated tests, production build, and live Chrome and Firefox renders across desktop, portrait and short landscape viewports.

## Editorial brief for pass 18

| Film | Question to resolve before writing | What to look for in the cut |
| --- | --- | --- |
| Night Shift | How does the child leave notes in a boot Dad has already worn to work? Why would the child think he never read them? | Establish when the boots come home. Give the child a reason to stop writing. Let a detail from one note make the discovery in the locker unmistakably personal. |
| The Duet | How does the narrator recognise a stranger at the lesson after seeing only a waving hand? | Establish a distinctive mistake or rhythm that only these two players share. Let recognition happen before the age reveal. Give the boats a job in the exchange. |
| Moving Day | Whose bear is in the kitchen carton, whose hands are on the steps and which boat belongs to which child? | Distinguish moving out today from moving in years ago. Show why the narrator notices the child, where the scrap comes from and how the second boat is made. Reconcile “You don’t watch” with the last look. |

## Visual review for pass 19

1. Record the film, playhead, viewport and direction for each finding. Capture entry, closest approach and exit. Compare forward and reverse at the same position, allowing for rain and idle drift.
2. Check the boot opening, locker hinge and shelves, boats crossing under the keyboard, bear and carton flaps, paper on the step and the descent into water. Distinguish deliberate contact from penetration. Check waterline, shadows, reflections and wake placement. Inspect the silhouette from a second angle before diagnosing a collision from a single image.
3. Repeat with no extra boats, repeated taps in one place and a restored link at the 16-boat limit. Check cover, playback and ending on narrow portrait, short landscape and desktop screens. Keep captions clear of the action and controls. Record evidence and unresolved cases before publishing.

## Revamp preview review · 19 December 2026

Checked the [Moving Day preview](https://revamp.pluvia-art.pages.dev/#film=2) muted at 1280×800, 844×390 and 390×844. Used playback, pause, keyboard travel, Home and the cover switcher. Visited all three covers. Full film runs, audio, physical devices and geometry checks remain open.

- **Two bears read as one.** At the first stop the caption places a bear in a child’s arms downstairs while the camera stays on the bear in the carton. Try a cut from the packed bear’s red scarf to a different scarf trailing onto the wet step. Check whether a viewer can tell whose bear is whose with captions hidden.
- **The origin of the boat is easy to miss.** Arrow keys advance by whole chapters. In Moving Day the first boat’s arrival starts at 2.07 and the next caption at 2.64. Neither is a resting point between 2 and 3. Let a reader step through every caption in either direction and keep the dots for larger jumps. Test this against each revised script before adding more lines.
- **The boat and carton merge visually.** At the opening the boat overlaps the carton edge on screen. In short landscape its lower edge also nearly touches the caption. Check depth and clearance through the turn before moving anything. A thin strip of reflected light between hull and box may be enough if the geometry is clear.
- **The cover gives no destination.** On the portrait Duet cover, “or swipe” appears above the numbered arrows. The left arrow took me to Night Shift, but the title was only visible after switching. Test a small preview of the next film’s folded paper beside its name. Keep the gesture hint explicit about direction and outcome.

## Pass 22 · Browser checks

Tested the local production build on Windows with touch emulation. Chrome 159 and Firefox 162 restored a 16-boat link, paused on a live reduced-motion change, rotated from 390×844 to 844×390, jumped to a chapter, rewound and switched films. Measured the output after mute in each browser. Chrome also scrubbed with touch in both axes and recovered from simulated WebGL context loss.

- Fixed the first caption disappearing when paused near the opening. Kept an explicit zero after the audio fade and cleared space for the boats above the ending on small screens. All 24 tests and the production build passed.
- Sampled animation frame intervals for 6.5 seconds at the start of Moving Day with sound on, 16 boats and a 390×844 viewport at device scale 1. Chrome's 95th percentile was 16.9 ms. Firefox's was 40.8 ms and its drawing buffer stepped down to 324×701. These short desktop runs do not predict phone performance.
- The entry bundle is split into a ~94 kB app chunk (~39 kB compressed) and a cached ~538 kB Three.js vendor chunk (~133 kB compressed). First paint waits only for the active courtyard painting (~403–486 kB) while the remaining two load after initial render. Kept resolution budgets unchanged pending hardware measurements.

## Drive the boat · implemented in pass 24

Free sailing is live directly from each cover (button, cover boat click/drag, or WASD / Up) and from each ending as a quiet, open-ended exploration mode with direct courtyard switching and no timer or scoreboard. Film playback, sound opt-in, reduced motion and `#film=` / `#sky=` share links remain independent. Keep testing feel on physical phones in pass 22 before deciding whether to add any optional goals.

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
