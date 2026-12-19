# Pluvia · production notes

Three local, full-screen shorts set around one flooded courtyard. Let the first line introduce a person. Keep the camera close to the water and give each story its own paper, light and sound. Reference footage stays outside this repository.

## Rendering contract

- One timeline in chapter units wraps at five. All deformations and transfer paths are sampled from progress, so either direction can cross the seam. A separate clock drives rain, micro-motion and optional audio. No persistence or network services.
- World space uses Y up, water at zero. Mirror the camera across that plane. Render the sky, pool and opaque garden before sampling their image through glass. Keep sampled textures separate from active attachments. Use one display-referred palette throughout the custom shaders.
- One animation loop owns the renderer, seeded assets and resize path. Batch repeated geometry. Cap pixels, lower render cost under sustained load, pause hidden frames and release resources on teardown. Show a recovery message if the graphics context fails.
- Audio starts on request. Reduced motion starts at rest with direct access to every chapter. Keep controls outside the canvas with visible keyboard focus.

## Passes

Each pass builds on the preceding visual check.

1. Pool and light. Check reflection alignment, rain rings and focus.
2. Boat. Check folds, flowers, glass highlights and water contact.
3. Boat review. Inspect wide and portrait frames and revise framing and light.
4. Transformation. Check five holds, intermediate silhouettes and both directions around the loop.
5. Weather. Check glass, porcelain, reflections and precipitation in each mood.
6. Interface and sound. Check touch, keys, wheel, mode changes, opt-in sound and motion preferences.
7. Finish. Inspect timed renders, check performance and cleanup, run tests, type check and production build.

## Courtyard films

11. Reframe the pond as a flooded courtyard. Each story gets its own view, paper stock and light. Sample the same painted backdrop above and below the waterline. Keep one render loop and verify reflection contact, rain, scene changes and context recovery.
12. Let a water hit launch a real folded boat. Keep up to 16 launches in world coordinates. Include the selected story in new links and read the previous sky fragments. Check taps, drag cancellation, keyboard launch and link round trips.
13. Build three reversible shorts with independent endings. Check the hand-lettered covers, captions, final reveals and story selection on large and narrow screens, with and without sound.

### Courtyard verification

- The new camera, surface model, story controls and score share a playhead. Checked them together in the production build. The two players in The Duet have separate stereo parts and appear as pairs of koi and butterflies. Moving Day brings back the first tenant’s paper boat. Night Shift reveals a fleet.
- Checked all covers and endings, water hits, keyboard launches, drag cancellation, wheel reversal, reduced motion, opt-in audio, replay and simulated WebGL recovery. Verified that copied links reopen at the chosen cover with boats intact and that earlier links still reach the ending. Checked layouts from 320 × 568 through desktop, including 844 × 390 landscape.
- Watched a complete autoplay run of The Duet in Chrome. All ten lines appeared in order. The browser reported no script or shader errors. The shared preview sometimes stalled while drawing or resizing. Local Chrome rendered the opening and ending smoothly in short samples.
- Thirteen tests, type checking and production build passed. The entry bundle still triggers a size warning. Next check physical phones, audio balance on headphones and playback on browser engines beyond Chromium before further tuning.

## Second edition

8. Rain. Give each streak, rebound and ring one seeded landing time and point. Accumulate signed slopes in a bounded offscreen map before shading the pool. Reuse the weather clock, including during reverse travel. Check all three moods, context recovery and frame cost.
9. Travel. Keep unwrapped position and velocity in one simulation. Limit queued input, leave fractional progress intact and let the visitor override playback. Test wheel bursts, reversals, holds, keyboard and touch across the seam.
10. Experience. Give the boat a fallen moon to carry home. A painted prologue leads to the five forms, then the empty boat returns under the visitor's constellation. Keep only coordinates in share links. Check keyboard, touch, portrait layout, sound opt-in and reduced motion together after rain and travel.

The rain and motion design review called for stable impact points, independent additive channels and cancelling queued momentum on reversal. The spring tests cover fractional rests, direction changes, interrupted playback and bounded travel.

## Second edition verification

- Reproduced a single wheel tick advancing from the koi to the chrysalis in the first edition. The new player stayed on the koi and travelled back with the opposite input.
- Inspected the painted opening, the five forms and the return to the boat in the shared browser. Checked layouts at 1440 × 900, 1280 × 800, 844 × 390, 390 × 844 and 320 × 568. Reloaded a seven-star link and checked graphics recovery after simulated context loss.
- Nine tests and the production build passed. Vite still warns about the entry bundle size. Frame pacing varied in the shared preview. Profile on physical phones and integrated graphics before tuning the next quality pass.

## First edition verification

- Checked the Drizzle boat in wide and portrait frames. Corrected the reflection alpha, focus near the lens, rotating petals and composition on narrow displays.
- Inspected the five resting forms, a sequence of 25 transition frames and all three atmospheres. Revised the tail, shell split, wing opening and last petal. Captured the gallery from the local rendering.
- Ran the loop in desktop Chrome at 1440 × 900 through the return to the boat. Verified wheel, keyboard, chapter jumps, touch emulation, mode switching, audio opt-in and reduced motion. Checked control bounds at 320 × 568, 390 × 844, 844 × 390, 768 × 1024 and 1440 × 900.
- Compared still frames before and after simulated WebGL context loss. The captures matched byte for byte. The browser interaction check finished without warnings or errors.
- A clean install, timeline and resolution tests, type check and production build passed. Vite warns about the size of the single entry bundle. GitHub Actions, physical mobile hardware and other browser engines remain unverified.
