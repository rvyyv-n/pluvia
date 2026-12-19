<p align="center">
  <img src="assets/pluvia.svg" width="74" height="74" alt="">
</p>
<h1 align="center">Pluvia</h1>
<p align="center"><em>Everything changes when it rains.</em></p>
<p align="center">
  <a href="https://pluvia-art.pages.dev/"><strong>Experience Pluvia</strong></a> &nbsp;·&nbsp;
  <a href="#the-loop">The loop</a> &nbsp;·&nbsp;
  <a href="#controls">Controls</a> &nbsp;·&nbsp;
  <a href="#run-locally">Run locally</a> &nbsp;·&nbsp;
  <a href="#inside-the-scene">Inside the scene</a>
</p>

[![The Boat in Drizzle. White and pink blossoms catch the light in the folds of a glass boat.](docs/images/boat.jpg)](https://pluvia-art.pages.dev/)

An interactive short set on a single rain-swept pool. Scroll through five transformations at your own pace, follow a petal backwards, or let the whole piece play in a fifty-second loop.

## The loop

A paper boat made of glass comes apart in the rain. The drops take the shape of a koi. It curls into a chrysalis, where a pulse of light opens a crack in the shell. A butterfly stretches its wings. The flowers inside them drift down to the pool, and one petal folds back into the boat.

<p align="center">
  <img src="docs/images/koi.jpg" width="49%" alt="The Koi with flowing rose glass fins">
  <img src="docs/images/pod.jpg" width="49%" alt="The Chrysalis glowing in a downpour">
  <br>
  <img src="docs/images/butterfly.jpg" width="49%" alt="Glasswing spreading its botanical wings in sunlight">
  <img src="docs/images/bloom.jpg" width="49%" alt="The Bloom settling on the water">
</p>

Three atmospheres can take over at any point. **Drizzle** brings clear glass, sage light and warm sparks. **Downpour** turns the pool indigo and lights the sculptures from within. **Afterglow** brings a break in the rain, ivory porcelain and wet moss.

<details>
<summary>See Afterglow and the portrait composition</summary>

<p align="center">
  <img src="docs/images/porcelain.jpg" width="73%" alt="A porcelain boat under lavender and gold light">
  <img src="docs/images/phone.jpg" width="21%" alt="Glasswing in Downpour on a narrow screen">
</p>
</details>

## Controls

| To | Use |
| --- | --- |
| Move in either direction | Scroll, drag, swipe or use the arrow keys |
| Go straight to a chapter | Select a segment below the chapter title |
| Return to the boat | Home |
| Start or pause the journey | Autoplay or Space |
| Change the weather | Select a swatch at the lower right |
| Disturb the water | Click or tap the pool |
| Hide or restore the interface | H, or Escape to restore |
| Hear the rain | Select the waveform |

Sound starts off. Autoplay starts on, and scrolling, swiping or the arrow keys move through the film without stopping it. With reduced motion enabled, autoplay starts off, the weather slows and the camera stops following the cursor, while chapter changes still animate.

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

The tests cover timeline boundaries, reverse travel and adaptive resolution. The production build type-checks the project and writes a static site to `dist/`. Set `SITE_ORIGIN` to the final HTTPS origin at build time for absolute social image URLs. The [share image](public/pluvia.jpg) also fits GitHub’s repository preview.

Every push runs the tests and build in GitHub Actions, then deploys to Cloudflare Pages. Pushes to `main` update [pluvia-art.pages.dev](https://pluvia-art.pages.dev/), and other branches get their own preview address. The workflow needs `CLOUDFLARE_API_TOKEN` (Account → Cloudflare Pages → Edit) and `CLOUDFLARE_ACCOUNT_ID` repository secrets.

## Inside the scene

- **Sculptures.** [Parametric surfaces](src/model.ts) form the folds, petals and fins. The [butterfly](src/glasswing.ts) uses a curved outline for each wing, with veins and flowers placed along the same surface.
- **Light and water.** A [mirrored camera](src/stage.ts) captures the sculptures. The [pool shader](src/pool.glsl) disturbs the reflection with waves and expanding rings. The [glass shader](src/glass.frag) refracts a separate copy of the scene.
- **Motion.** [One timeline](src/story.ts) drives the poses, camera and paths of the droplets. Rain, drifting petals and the pulse inside the chrysalis use a separate clock.
- **Sound.** [Web Audio](src/sound.ts) layers filtered stereo noise, individual drops and soft glass tones. No recordings are streamed.

Built with TypeScript, Three.js, GLSL and Vite. Cormorant Garamond and DM Sans are bundled locally through Fontsource. The build includes the dependency licenses in `third-party.txt`.
