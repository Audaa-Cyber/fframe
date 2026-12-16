import { useCallback, useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import FrameSequence from './components/FrameSequence.jsx';

gsap.registerPlugin(ScrollTrigger, useGSAP);
const FRAME_COUNT = 170;
const CHAPTERS = [
  { at: 0, eyebrow: 'FRAME STUDY / 001', title: 'A study in motion.' },
  { at: 0.24, eyebrow: 'THE DETAILS', title: 'Look a little closer.' },
  { at: 0.49, eyebrow: 'IN BETWEEN', title: 'Every frame changes the story.' },
  { at: 0.74, eyebrow: 'THE EXPERIENCE', title: 'Stay with the moment.' },
  { at: 0.94, eyebrow: 'END OF SEQUENCE', title: 'That was FFRAME.' }
];
function isMobile() { return window.matchMedia('(max-width: 767px)').matches; }

export default function App() {
  const root = useRef(null);
  const stage = useRef(null);
  const frameController = useRef(null);
  const previousProgress = useRef(0);
  const chapterRef = useRef(0);
  const progressText = useRef(null);
  const [mobile, setMobile] = useState(isMobile);
  const [ready, setReady] = useState(false);
  const [frameError, setFrameError] = useState(false);
  const [chapter, setChapter] = useState(0);
  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => setFrameError(true), []);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const update = () => setMobile(media.matches);
    media.addEventListener?.('change', update);
    window.addEventListener('resize', update);
    return () => {
      media.removeEventListener?.('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useGSAP(() => {
    if (!mobile || !root.current || !stage.current) return;
    const updateExperience = (self) => {
      const progress = self.progress;
      const direction = progress >= previousProgress.current ? 'down' : 'up';
      previousProgress.current = progress;
      root.current?.style.setProperty('--progress', String(progress));
      if (stage.current) stage.current.dataset.direction = direction;
      frameController.current?.goTo(Math.round(progress * (FRAME_COUNT - 1)));
      let nextChapter = 0;
      for (let i = 0; i < CHAPTERS.length; i += 1) {
        if (progress >= CHAPTERS[i].at) nextChapter = i;
      }
      if (nextChapter !== chapterRef.current) {
        chapterRef.current = nextChapter;
        setChapter(nextChapter);
      }
      if (progressText.current) progressText.current.textContent = `${String(Math.round(progress * 100)).padStart(2, '0')}%`;
    };
    const trigger = ScrollTrigger.create({
      trigger: root.current,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * 5.6)}`,
      pin: stage.current,
      pinSpacing: true,
      scrub: 0.18,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: updateExperience,
      onRefresh: updateExperience
    });
    return () => trigger.kill();
  }, { scope: root, dependencies: [mobile], revertOnUpdate: true });

  if (!mobile) {
    return (
      <main className="desktop-gate">
        <span className="gate-eyebrow">FFRAME / MOBILE EXPERIENCE</span>
        <h1>MADE FOR<br /><em>THE SCROLL.</em></h1>
        <p>Open this experience on your phone to move through the original frames.</p>
        <span className="gate-index">A SCROLL-DRIVEN FRAME STUDY · 001—170</span>
      </main>
    );
  }

  return (
    <main className="app-shell" ref={root}>
      <section className="experience" aria-label="Scroll through the original video frames">
        <div className="stage" ref={stage}>
          <FrameSequence controllerRef={frameController} onReady={handleReady} onError={handleError} />
          <div className={`frame-status ${ready ? 'is-hidden' : ''}`} role="status">
            {frameError ? 'FRAMES NOT FOUND — RUN THE FRAME IMPORT SCRIPT' : (
              <><span className="loader-mark" /><span>PREPARING THE EXPERIENCE</span><span className="loading-sub">LOADING ORIGINAL FRAMES</span></>
            )}
          </div>
          <header className="interface-top">
            <a className="wordmark" href="#" aria-label="FFRAME home">FFRAME<span>®</span></a>
            <div className="top-meta"><span>SCROLL EXPERIENCE</span><span ref={progressText}>00%</span></div>
          </header>
          <div className="progress-track" aria-hidden="true"><span className="progress-fill" /></div>
          <div className="chapter-copy" aria-live="polite">
            <span className="chapter-eyebrow">{CHAPTERS[chapter].eyebrow}</span>
            <p key={chapter}>{CHAPTERS[chapter].title}</p>
          </div>
          <footer className="interface-bottom">
            <span className="sequence-count">170 FRAMES <i>·</i> ONE EXPERIENCE</span>
            <span className="scroll-cue"><span className="scroll-dot" /> SCROLL TO EXPLORE</span>
            <span className="sequence-index">FF / 001</span>
          </footer>
          <div className="end-mark" aria-hidden="true">END OF SEQUENCE <span>↗</span></div>
          <span className="sr-only">Scroll down to advance through the original frames. Scroll up to reverse.</span>
        </div>
      </section>
    </main>
  );
}
