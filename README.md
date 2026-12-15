# FFRAME

A mobile-first, scroll-driven recreation of the supplied 18.7-second motion-design reference.

## Stack
- React + Vite
- GSAP + ScrollTrigger for scrubbed scene timelines
- Three.js for the full 3D scene reconstruction
- CSS for typography, overlays and interface composition

Anime.js is intentionally not included: GSAP owns the animation timeline.

## Run locally
```bash
npm install
npm run dev
```

Open the local URL on a phone, or use your browser's mobile device emulation.

## Reference frames
The supplied archive contains 187 JPEG reference frames sampled at 10 fps. Keep the archive outside the app bundle and import it for analysis with:

```bash
npm run import:frames -- /absolute/path/to/frames.zip
```

The importer places the images in `public/reference-frames/`. These are visual references, not runtime animation frames. The production experience should render the scenes as native 3D geometry and HTML/CSS rather than shipping all 187 images to visitors.

## Current implementation
The first pass establishes the mobile-only pinned scroll stage, seven scrubbed copy beats, and a lightweight procedural Three.js statue/laptop scene. The 3D model is a blockout and must be refined against the supplied frame archive for closer fidelity. The link/comment CTA from the source ending is intentionally omitted.

## Performance notes
- Renderer pixel ratio is capped at 1.35.
- WebGL antialiasing is disabled.
- No per-frame React state updates.
- The Three.js scene uses procedural geometry and disposes resources on unmount.
- Only transforms and opacity are used for DOM animation.
