import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface PreloaderProps {
  onRevealStart: () => void;
  onComplete: () => void;
}

const LOADER_PHASES = [
  'LOADING FULL-STACK & AI SYSTEMS',
  'PREPARING LIVE ARCHITECTURE DEMOS',
  'READYING INTERACTIVE WORKSPACE',
];

const DIGITS = '0123456789';

export function Preloader({ onRevealStart, onComplete }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<SVGPathElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDone(true);
      onRevealStart();
      onComplete();
      return;
    }

    const phaseTimer = setInterval(() => {
      setPhaseIdx((p) => (p + 1 < LOADER_PHASES.length ? p + 1 : p));
    }, 420);

    const targetName = 'PALASH PATHARE';
    const progressObj = { v: 0 };
    let lastMorph = 0;

    const ctx = gsap.context(() => {
      const path = waveRef.current;
      if (path) {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          setDone(true);
          onComplete();
        },
      });

      if (path) {
        tl.to(path, {
          strokeDashoffset: 0,
          duration: 1.25,
          ease: 'power2.inOut',
        });
      }

      tl.to(
        barRef.current,
        {
          scaleX: 1,
          duration: 1.25,
          ease: 'power2.inOut',
        },
        0
      )
        .to(
          progressObj,
          {
            v: 1,
            duration: 1.25,
            ease: 'power2.inOut',
            onUpdate: () => {
              const p = progressObj.v;
              setPct(Math.round(p * 100));

              // Smooth 45ms number-to-alphabet decode across the title
              const now = performance.now();
              if (titleRef.current && (now - lastMorph > 45 || p >= 0.99)) {
                lastMorph = now;
                const locked = Math.floor(p * targetName.length);
                titleRef.current.textContent = targetName
                  .split('')
                  .map((ch, idx) => {
                    if (ch === ' ') return ' ';
                    if (idx < locked) return ch;
                    return DIGITS[Math.floor(Math.random() * DIGITS.length)];
                  })
                  .join('');
              }
            },
          },
          0
        )
        .to(centerRef.current, {
          opacity: 0,
          y: -12,
          duration: 0.25,
          ease: 'power2.in',
        })
        .call(onRevealStart)
        .to(
          topCurtainRef.current,
          {
            yPercent: -100,
            duration: 0.65,
            ease: 'expo.inOut',
          },
          '<'
        )
        .to(
          bottomCurtainRef.current,
          {
            yPercent: 100,
            duration: 0.65,
            ease: 'expo.inOut',
          },
          '<'
        );
    }, rootRef);

    return () => {
      clearInterval(phaseTimer);
      ctx.revert();
    };
  }, [onRevealStart, onComplete]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] overflow-hidden select-none pointer-events-none"
    >
      <div
        ref={topCurtainRef}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#09090b] border-b border-white/10 will-change-transform"
      />
      <div
        ref={bottomCurtainRef}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#09090b] will-change-transform"
      />

      <div
        ref={centerRef}
        className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-6 px-6"
      >
        <svg viewBox="0 0 360 44" className="w-72 sm:w-96 h-auto" fill="none">
          <path
            ref={waveRef}
            d="M4 22 Q 48 4, 92 22 T 180 22 T 268 22 T 356 22"
            stroke="#dc2626"
            strokeWidth="2"
          />
        </svg>

        <div className="w-72 sm:w-96 space-y-3">
          <div className="flex items-baseline justify-between">
            <div
              ref={titleRef}
              className="font-mono-tech text-sm sm:text-base font-bold tracking-[0.22em] text-[#f3f0e8]"
            >
              000000 0000000
            </div>
            <span className="font-mono-tech text-xs text-[#ef4444] font-bold tabular-nums">
              {String(pct).padStart(2, '0')}%
            </span>
          </div>

          <div className="h-[2px] w-full bg-white/10 overflow-hidden">
            <div ref={barRef} className="h-full w-full origin-left scale-x-0 bg-[#dc2626]" />
          </div>

          <div className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#928f88]">
            {LOADER_PHASES[phaseIdx]}
          </div>
        </div>
      </div>
    </div>
  );
}
