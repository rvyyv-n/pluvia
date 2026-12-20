<p align="center">
  <img src="assets/pluvia.svg" width="74" height="74" alt="">
</p>
<h1 align="center">Pluvia</h1>
<p align="center">
  <a href="https://pluvia-art.pages.dev/"><strong>Experience Pluvia</strong></a> &nbsp;·&nbsp;
  <a href="#the-films">The films</a> &nbsp;·&nbsp;
  <a href="#controls">Controls</a> &nbsp;·&nbsp;
  <a href="#run-locally">Run locally</a> &nbsp;·&nbsp;
  <a href="#inside-the-scene">Inside the scene</a>
</p>

![Night Shift opens on a notebook boat and red boots outside a lit doorway.](docs/images/opening.jpg)

## The films

Three short pieces of fiction take place in the same flooded courtyard. Each lasts about a minute. Pick a film by title, press play or scroll at your own pace.

- **Night Shift** follows a child who leaves a folded account of each day inside a parent’s work boot.
- **The Duet** begins when a piano student hears someone else struggling with bar fourteen. Try it with headphones.
- **Moving Day** follows a departing tenant who recognises the step where the new kid is crying.

Each film starts with a different sheet of paper. In Night Shift, a notebook boat carries the child’s drawings into a world of glass fish, wings and flowers. In The Duet, two boats folded from sheet music trade places at a working keyboard. In Moving Day, a scrap of packing paper finds its way back to a familiar step. Tap the water to add a boat of your own.

![Two paper boats at a keyboard in The Duet.](docs/images/duet.jpg)

<details>
<summary>See the ending of Night Shift</summary>

![A fleet of paper boats around the boat with the red fish.](docs/images/ending.jpg)
</details>

<details>
<summary>Studies of the five forms and the three atmospheres from the first edition</summary>

![The boat in Drizzle](docs/images/boat.jpg)

<p align="center">
  <img src="docs/images/koi.jpg" width="49%" alt="The Koi with flowing rose glass fins">
  <img src="docs/images/pod.jpg" width="49%" alt="The Chrysalis glowing in a downpour">
  <br>
  <img src="docs/images/butterfly.jpg" width="49%" alt="Glasswing spreading its botanical wings in sunlight">
  <img src="docs/images/bloom.jpg" width="49%" alt="The Bloom settling on the water">
</p>

Each film uses one of the original atmospheres. **Drizzle** brings clear glass, sage light and warm sparks. **Downpour** turns the pool indigo and lights the sculptures from within. **Afterglow** brings a break in the rain, ivory porcelain and wet moss. The [woodland painting](docs/images/night.webp) comes from the second edition, *The Moon That Fell*.

<details>
<summary>See Afterglow and the portrait composition</summary>

<p align="center">
  <img src="docs/images/porcelain.jpg" width="73%" alt="A porcelain boat under lavender and gold light">
  <img src="docs/images/phone.jpg" width="21%" alt="Glasswing in Downpour on a narrow screen">
</p>
</details>

</details>

## Controls

| To | Use |
| --- | --- |
| Choose a film on the cover | Select a title or use the left and right arrow keys |
| Start or pause | Play, pause or Space outside a button |
| Move in either direction | Scroll, drag or swipe |
| Pause on a caption | Use the arrow keys during the film |
| Select a chapter | Select a dot below the captions or use Page Up and Page Down |
| Return to the cover | Home or the Pluvia wordmark |
| Go to the ending | End |
| Add a floating paper boat | Tap open water or select the boat button |
| Drive the boat around a courtyard | Select Sail on the cover or ending, click/drag the cover boat, or press WASD / Up—then switch courtyards or watch the film anytime |
| Hide or restore the interface | Corner icon or H, Escape to restore |
| Hear the rain, music and sound effects | Select the waveform |
| Adjust render quality, blur or film grain | Select the sliders button |
| Share this film and your boats | Copy link at the ending |

Sound starts off. A gesture takes over playback until you settle. Reduced motion skips the opening camera move, pointer parallax and tap effects, and slows the weather.

A shared link opens on the chosen cover. The fragment contains the film number and at most 16 pairs of water coordinates. No account or database is involved. Replay keeps the boats. Open the plain address to start fresh. Older constellation links open at the ending with a boat for each star.

## Run locally

Use Node.js 24 and a browser with WebGL 2 enabled.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. All geometry, textures, fonts and sound are local. No keys or backend are needed.

```sh
npm test
npm run build
npm run preview
```

The tests cover shared links, timeline boundaries, manual travel, playback and adaptive resolution. The production build type-checks the project and writes a static site to `dist/`. Set `SITE_ORIGIN` to the final HTTPS origin at build time for absolute social image URLs. The [share image](public/pluvia.jpg) also fits GitHub’s repository preview.

Every push runs the tests and build in GitHub Actions, then deploys to Cloudflare Pages. Pushes to `main` update [pluvia-art.pages.dev](https://pluvia-art.pages.dev/), and other branches get their own preview address. The workflow needs `CLOUDFLARE_API_TOKEN` (Account → Cloudflare Pages → Edit) and `CLOUDFLARE_ACCOUNT_ID` repository secrets.

## Inside the scene

See the [roadmap](ROADMAP.md) for the delivery order and parked ideas. Film scripts, direction and timing live in `src/films`. Models live in `src/objects`, rendering and shaders in `src/scene`, synthesized sound in `src/audio`, and controls, links and styles in `src/ui`. The three paintings live in `public/courtyards`.

- **Sculptures.** [Parametric surfaces](src/scene/model.ts) form the folds, petals and fins. The [butterfly](src/objects/glasswing.ts) uses a curved outline for each wing, with veins and flowers placed along the same surface.
- **Light and water.** A [mirrored camera](src/scene/stage.ts) captures the sculptures. A [shared rain event](src/scene/shaders/rain.glsl) places a falling drop, its splash and its waves. The [pool shader](src/scene/shaders/pool.glsl) uses the combined slopes to distort the reflection. The [glass shader](src/scene/shaders/glass.frag) refracts a separate copy of the scene.
- **Motion.** [One timeline](src/films/story.ts) drives the poses, camera and paths of the droplets. Rain, drifting petals and the pulse inside the chrysalis use a separate clock.
- **Sound.** [Web Audio](src/audio/sound.ts) layers rain, individual splashes and two synthesised pianos. The two sides of the courtyard answer each other in stereo. No recordings are streamed.

Built with TypeScript, Three.js, GLSL and Vite. The titles use EB Garamond. Captions and controls use DM Sans. Both fonts are bundled locally and the build includes the dependency licenses in `third-party.txt`.
