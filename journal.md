# FFRAME Development Journal

This file records implementation decisions, repository inspections, commands/tool operations, test outcomes, and errors. Newest entries are appended at the bottom.

## 2026-12-16 — Correcting the animation approach

### User direction
- The experience must be mobile-only.
- The supplied 187 extracted frames (10 fps) are the actual visual source.
- Scrolling must scrub through those original frames in order, and reverse scrolling must move backward through them.
- Do not replace the video with newly modeled or procedurally reconstructed scenes.
- Remove the link/comment CTA from the ending.
- Keep this journal updated with work performed and errors encountered.

### Repository inspection
- Repository: `Audaa-Cyber/fframe`.
- Existing stack: React + Vite + GSAP + ScrollTrigger + Three.js.
- Existing `src/App.jsx` pinned a stage and animated text, while `src/components/ThreeStage.jsx` generated a procedural statue and laptop. This does not satisfy the user's frame-sequence requirement.
- Existing `scripts/import-frames.mjs` copied the archive into `public/reference-frames/`, treating the frames as references rather than runtime assets.
- Existing README explicitly described native 3D reconstruction as the intended production approach. That direction is being reversed.
- Existing scene copy included a product URL as copy, but no separate comments section/link UI was found in the inspected app. The final sequence will not add a comment/link CTA overlay; source frames themselves remain unchanged.

### Supplied frame archive inspection
- Archive: `From_Klickpin_com-_1029142952365661463-pin-id-1029142952365661463_frames.zip`.
- 187 JPEG frames, numbered `frame_001.jpg` through `frame_187.jpg`.
- ZIP size: 53,512,895 bytes.
- Uncompressed JPEG payload: 53,466,275 bytes.
- Sampled frame dimensions: 720 × 1280.
- Tested WebP conversion with Pillow at quality 72: three sample frames reduced from about 280–308 KB each to about 30 KB each.
- Full archive WebP estimate from a local conversion-size pass: 4,649,704 bytes (about 4.43 MiB), average about 24.3 KiB per frame. This is an estimate of converted output size, not yet a committed asset bundle.

### Work performed in this correction
- Replacing the procedural 3D scene with a canvas-based image sequence.
- Mapping ScrollTrigger progress to frame indices (0–186); the canvas displays the exact supplied frames and supports reverse scrubbing.
- Updating the import script to convert the JPEG archive into optimized WebP files under `public/frames/`.
- Removing Three.js from the application dependency plan; GSAP + ScrollTrigger remain the scroll animation controller.
- Keeping the frame images as the actual visuals, with no invented 3D replacement or added comment/link overlay.

### Errors and failed lookups
- Repository file lookups for `src/index.css`, `src/components/Experience.jsx`, `src/components/Scene.jsx`, `src/animations/timeline.js`, and `public/favicon.svg` returned GitHub 404 / NOT_FOUND because those paths do not exist in the current repository. The actual files were found at `src/styles.css`, `src/components/ThreeStage.jsx`, and `src/sceneCopy.js`.
- No production build or browser test has been run as part of this correction yet. Do not treat the corrected implementation as verified until those checks pass.


## 2026-12-16 — Frame-sequence implementation pass

### Changes committed
- Replaced the procedural Three.js scene and animated copy overlays with a single canvas displaying the original image sequence.
- Added `src/components/FrameSequence.jsx`: draws one active WebP frame at a time, preserves the full 9:16 composition, keeps a small 12-image cache, preloads nearby frames, and does not trigger React renders per scroll update.
- Updated `src/App.jsx`: GSAP ScrollTrigger pins the mobile stage and maps scroll progress to frame indices 0–186. Reverse scrolling selects earlier frames.
- Replaced the styles with a full-screen frame canvas and a desktop-only prompt.
- Updated the import script to convert source JPEG frames to WebP quality 72 under `public/frames/`.
- Removed Three.js from runtime dependencies; retained GSAP + ScrollTrigger. Added Sharp and fflate as development tooling for offline import.
- Updated README with import/run instructions and the frame-sequence architecture.
- No comments-section link or separate CTA overlay is rendered. The frames themselves remain untouched.

### Performance observations
- The original ZIP is about 53.5 MB. A full local conversion-size pass with Pillow/WebP quality 72 estimated about 4.43 MiB for all 187 images. The Sharp importer will report its actual output size when run.
- Frame images are not yet committed to the repository. The archive is attached to the conversation, not present as a repository asset; the user must run the documented import command locally and deploy/commit the generated `public/frames/` directory.
- The app intentionally uses Canvas 2D rather than Three.js; no 3D renderer or 3D model is needed for frame scrubbing.

### Code review correction
- Stabilized the App callbacks passed into the frame renderer so its image cache/controller does not reset after the initial loading state update.
- Fixed a prefetch race: a frame that was initially prefetched but became active before its load completed now draws as soon as it finishes.

### Verification status
- GitHub file writes succeeded for the app, styles, package manifest, import script, README, and frame renderer.
- No local `npm install`, `npm run import:frames`, `npm run build`, or mobile browser test has been executed in this environment. The current branch therefore remains unverified.


### Cleanup
- Deleted `src/components/ThreeStage.jsx` so the old procedural statue/laptop implementation is no longer part of the project.
- Deleted `src/sceneCopy.js` because text scene overlays are not used in a frame-for-frame recreation.
- The old Three.js implementation is now removed rather than merely left unused.
- Cleanup operations completed successfully through GitHub.

- Tightened the mobile-only gate to a phone-sized viewport (max-width 767px), rather than treating every coarse-pointer tablet or touch desktop as a phone.


### Source-frame visual inspection and CTA removal
- Generated and inspected a contact sheet from the supplied ZIP to locate the ending CTA.
- Frames 171–187 visibly contain the “Comment ‘LINK’” call-to-action.
- To remove that section without repainting or altering any source image, playback is capped at frame 170. All 187 source images remain available in the imported asset directory, but the scroll timeline ends on frame 170.
- This is a deliberate trim of the final 17 frames, not an image edit.

- Final documentation check found and corrected a stale README range (0–186); the active scroll range is 0–169, corresponding to source frames 1–170.
