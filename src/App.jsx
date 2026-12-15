import { useCallback, useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import FrameSequence from './components/FrameSequence.jsx';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FRAME_COUNT = 187;

function isMobile() {
  return window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
}

export default function App() {
  const root = useRef(null);
  const stage = useRef(null);
  const frameController = useRef(null);
  const [mobile, setMobile] = useState(isMobile);
  const [ready, setReady] = useState(false);
  const [frameError, setFrameError] = useState(false);

  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => setFrameError(true), []);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px), (pointer: coarse)');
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

    const trigger = ScrollTrigger.create({
      trigger: root.current,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * 5.6)}`,
      pin: stage.current,
      pinSpacing: true,
      scrub: 0.18,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        frameController.current?.goTo(Math.round(self.progress * (FRAME_COUNT - 1)));
      },
      onRefresh: (self) => {
        frameController.current?.goTo(Math.round(self.progress * (FRAME_COUNT - 1)));
      }
    });

    return () => trigger.kill();
  }, { scope: root, dependencies: [mobile], revertOnUpdate: true });

  if (!mobile) {
    return (
      <main className="desktop-gate">
        <span className="gate-eyebrow">FFRAME / MOBILE EXPERIENCE</span>
        <h1>MADE FOR<br /><em>THE SCROLL.</em></h1>
        <p>Open this experience on your phone to move through the original frames.</p>
      </main>
    );
  }

  return (
    <main className="app-shell" ref={root}>
      <section className="experience" aria-label="Scroll through the original video frames">
        <div className="stage" ref={stage}>
          <FrameSequence
            controllerRef={frameController}
            onReady={handleReady}
            onError={handleError}
          />
          {!ready && (
            <div className="frame-status" role="status">
              {frameError ? 'FRAMES NOT FOUND — RUN THE FRAME IMPORT SCRIPT' : 'PREPARING ORIGINAL FRAMES'}
            </div>
          )}
          <span className="sr-only">Scroll down to advance through all 187 original video frames. Scroll up to reverse.</span>
        </div>
      </section>
    </main>
  );
}
