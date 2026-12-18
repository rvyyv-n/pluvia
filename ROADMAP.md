# Pluvia · production notes

One local, full-screen short. Hold close to a single pool. Frame the sun through a dark fringe of hanging leaves, keep floating petals in several planes and repeat the shape of a drop in the cut glass. Leave long rests between gestures. Reference footage stays outside this repository.

## Rendering contract

- One timeline in chapter units wraps at five. All deformations and transfer paths are sampled from progress, so either direction can cross the seam. A separate clock drives rain, micro-motion and optional audio. No persistence or network services.
- World space uses Y up, water at zero. Mirror the camera across that plane. Render the sky, pool and opaque garden before sampling their image through glass. Keep sampled textures separate from active attachments. Use one display-referred palette throughout the custom shaders.
- One animation loop owns the renderer, seeded assets and resize path. Batch repeated geometry. Cap pixels, lower render cost under sustained load, pause hidden frames and release resources on teardown. Show a recovery message if the graphics context fails.
- Audio starts on request. Reduced motion starts at rest with direct access to every chapter. Keep controls outside the canvas with visible keyboard focus.

## Passes

Work in sequence with one lead and no delegates. Each step depends on the preceding visual check.

1. Pool and light. Check reflection alignment, rain rings and focus.
2. Boat. Check folds, flowers, glass highlights and water contact.
3. Boat review. Inspect wide and portrait frames and revise framing and light.
4. Transformation. Check five holds, intermediate silhouettes and both directions around the loop.
5. Weather. Check glass, porcelain, reflections and precipitation in each mood.
6. Interface and sound. Check touch, keys, wheel, mode changes, opt-in sound and motion preferences.
7. Finish. Inspect timed renders, check performance and cleanup, run tests, type check and production build.
