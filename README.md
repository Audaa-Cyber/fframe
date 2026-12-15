# FFRAME

A mobile-only, scroll-scrubbed recreation of the supplied video using the **actual extracted video frames**. The page does not rebuild the scenes in 3D: scrolling selects and displays the corresponding original frame, and scrolling upward reverses through the sequence. The archive has 187 frames; playback intentionally stops at frame 170 because frames 171–187 contain the comment-link CTA the user asked to remove.

## Stack
- React + Vite
- GSAP + ScrollTrigger for pinned, scrubbed scrolling
- Canvas 2D for drawing one frame at a time
- WebP frames for a much smaller mobile download
- Sharp + fflate for offline frame import/optimization

Three.js and Anime.js are not used. The original frames already contain the statue, laptop, text, lighting and transitions, so reconstructing those elements would be unnecessary and visually inaccurate.

## 1. Install
```bash
npm install
```

## 2. Import the supplied frames
The uploaded archive is not committed to this repository. Put the ZIP somewhere on your computer and run:

```bash
npm run import:frames -- /absolute/path/to/From_Klickpin_com-_1029142952365661463-pin-id-1029142952365661463_frames.zip
```

On Windows PowerShell, use the actual path, for example:

```powershell
npm run import:frames -- "C:\Users\YOUR_USER\Downloads\From_Klickpin_com-_1029142952365661463-pin-id-1029142952365661463_frames.zip"
```

The importer converts the 187 JPEGs to WebP at quality 72 and writes:
`public/frames/frame_001.webp` through `public/frames/frame_187.webp`.

The source archive is about 53.5 MB. A local sample-based conversion estimate for all frames is about 4.43 MiB; the importer prints the exact resulting size when it runs.

## 3. Run
```bash
npm run dev
```

Open the local URL on a phone, or use mobile device emulation. Desktop displays a mobile-only prompt.

## Scroll behavior
- The stage is pinned while the user scrolls.
- ScrollTrigger progress maps linearly to playback frame indices 0–169 (source frames 1–170).
- Scrolling down advances through the source sequence; scrolling up reverses it.
- The canvas preserves the full 9:16 frame without cropping.
- Only a small neighborhood of images is decoded/cached at once; there are no per-frame React renders.

## Notes
- Keep `public/frames/` available when deploying. It is generated locally by the import command and should be committed or otherwise deployed with the app.
- The source frames are the visual source of truth. No new 3D scene or comment/link CTA is added.
- Check `journal.md` for the development log, decisions, and errors.
