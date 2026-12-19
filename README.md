<p align="center">
  <img src="assets/pluvia.svg" width="74" height="74" alt="">
</p>
<h1 align="center">Pluvia</h1>
<p align="center"><em>The Moon That Fell</em></p>
<p align="center">
  <a href="https://pluvia-art.pages.dev/"><strong>Experience Pluvia</strong></a> &nbsp;·&nbsp;
  <a href="#the-loop">The loop</a> &nbsp;·&nbsp;
  <a href="#controls">Controls</a> &nbsp;·&nbsp;
  <a href="#run-locally">Run locally</a> &nbsp;·&nbsp;
  <a href="#inside-the-scene">Inside the scene</a>
</p>

[![A crescent moon above a glass boat in a flooded woodland.](docs/images/opening.jpg)](https://pluvia-art.pages.dev/)

The moon has fallen into a pond. A little paper boat tries to carry it home. Play the short film, or scroll through it in either direction. Tap the water to send stars into the sky. At the end, the stars join up and you can send someone a link to the night you made.

## The loop

The boat becomes a koi, a chrysalis, a butterfly and a raft of blossoms. A petal folds back into the boat as the moon rises. The film rests there until you replay it or travel back.

<details>
<summary>See the ending</summary>

![The moon above a constellation of seven lights.](docs/images/ending.jpg)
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

Three atmospheres can take over at any point. **Drizzle** brings clear glass, sage light and warm sparks. **Downpour** turns the pool indigo and lights the sculptures from within. **Afterglow** brings a break in the rain, ivory porcelain and wet moss.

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
| Move in either direction | Scroll, drag, swipe or use the arrow keys |
| Go straight to a scene | Select a diamond below the story |
| Return to the opening | Home or the Pluvia wordmark |
| Go to the ending | End |
| Start or pause the film | Play, pause or Space outside a button |
| Change the weather | Select a swatch at the lower left |
| Send a star up | Tap the pool or select the star button |
| Hide or restore the interface | Corner icon or H, Escape to restore |
| Hear the rain and chimes | Select the waveform |
| Copy the ending | Share this sky |

The scene opens in Downpour with sound off. The film waits for you to start. During playback, a gesture takes over and the film resumes after you settle. Reduced motion skips the opening camera move, parallax and flying stars, and slows the weather.

A shared link opens at the ending. Its URL fragment contains only the selected atmosphere and the last 16 star positions. There is no account, database or saved history. Replay keeps the stars on screen. Open the plain address to start fresh.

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

- **Sculptures.** [Parametric surfaces](src/model.ts) form the folds, petals and fins. The [butterfly](src/glasswing.ts) uses a curved outline for each wing, with veins and flowers placed along the same surface.
- **Light and water.** A [mirrored camera](src/stage.ts) captures the sculptures. A [shared rain event](src/rain.glsl) places a falling drop, its splash and its waves. The [pool shader](src/pool.glsl) uses the combined slopes to distort the reflection. The [glass shader](src/glass.frag) refracts a separate copy of the scene.
- **Motion.** [One timeline](src/story.ts) drives the poses, camera and paths of the droplets. Rain, drifting petals and the pulse inside the chrysalis use a separate clock.
- **Sound.** [Web Audio](src/sound.ts) layers filtered stereo noise, individual drops and soft glass tones. No recordings are streamed.

Built with TypeScript, Three.js, GLSL and Vite. Cormorant Garamond and DM Sans are bundled locally through Fontsource. The build includes the dependency licenses in `third-party.txt`.
