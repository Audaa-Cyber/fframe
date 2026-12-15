import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ThreeStage from './components/ThreeStage.jsx';
import { scenes } from './sceneCopy.js';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function isMobile() {
  return window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
}

export default function App() {
  const root = useRef(null);
  const progressRef = useRef(0);
  const [mobile, setMobile] = useState(isMobile);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(max-width: 767px), (pointer: coarse)', () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: '.experience',
          start: 'top top',
          end: '+=7500',
          scrub: 1,
          pin: '.stage',
          anticipatePin: 1,
          invalidateOnRefresh: true
        },
        onUpdate: () => { progressRef.current = timeline.progress(); }
      });

      gsap.set('.scene-copy', { autoAlpha: 0, y: 28 });
      gsap.set('.scene-copy[data-scene="intro"]', { autoAlpha: 1, y: 0 });
      gsap.set('.scroll-hint', { autoAlpha: 1 });

      scenes.forEach((scene, index) => {
        const el = root.current.querySelector(`[data-scene="${scene.id}"]`);
        if (!el || index === 0) return;
        const previous = root.current.querySelector(`[data-scene="${scenes[index - 1].id}"]`);
        timeline.to(previous, { autoAlpha: 0, y: -24, duration: 0.28 }, index - 1);
        timeline.fromTo(el, { autoAlpha: 0, y: 35, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.42 }, index - 1 + 0.16);
      });
      timeline.to('.scroll-hint', { autoAlpha: 0, duration: 0.15 }, 0.5);
      timeline.to('.final-mark', { autoAlpha: 1, y: 0, duration: 0.3 }, 7.2);

      return () => { timeline.scrollTrigger?.kill(); timeline.kill(); };
    });
    return () => mm.revert();
  }, { scope: root });

  useGSAP(() => {
    const onResize = () => setMobile(isMobile());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, { scope: root });

  if (!mobile) {
    return <main className="desktop-gate"><div className="gate-orb" /><span className="eyebrow">FFRAME / MOBILE EXPERIENCE</span><h1>MADE FOR<br/><em>THE SCROLL.</em></h1><p>Open this experience on your phone to explore it.</p></main>;
  }

  return (
    <main className="app-shell" ref={root}>
      <section className="experience">
        <div className="stage">
          <ThreeStage progressRef={progressRef} />
          <div className="grain" />
          <div className="vignette" />
          <header className="topbar"><span className="brand">F<span>FRAME</span></span><span className="top-index">SCROLL TO EXPLORE <i>↘</i></span></header>
          <div className="scene-stack">
            {scenes.map((scene, index) => (
              <article className="scene-copy" data-scene={scene.id} key={scene.id}>
                <span className="eyebrow">{scene.eyebrow}</span>
                <h1>{scene.title}{scene.subtitle && <><br/><em>{scene.subtitle}</em></>}</h1>
                <p>{scene.kicker}</p>
                <span className="scene-number">0{index + 1} / 07</span>
              </article>
            ))}
          </div>
          <div className="scroll-hint"><span>SCROLL TO MOVE</span><div className="scroll-line"><i /></div></div>
          <div className="final-mark">FFRAME <span>— END OF EXPERIENCE</span></div>
        </div>
      </section>
      <div className="scroll-spacer" aria-hidden="true" />
    </main>
  );
}