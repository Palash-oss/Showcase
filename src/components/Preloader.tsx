import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface PreloaderProps {
  onRevealStart: () => void;
  onComplete: () => void;
}

export function Preloader({ onRevealStart, onComplete }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const strokeRef = useRef<SVGPathElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDone(true);
      onRevealStart();
      onComplete();
      return;
    }

    const counter = { v: 0 };
    const ctx = gsap.context(() => {
      const path = strokeRef.current;
      const len = path ? path.getTotalLength() : 160;
      if (path) {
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
          duration: 0.6,
          ease: 'power2.inOut',
        });
      }

      tl.to(
        counter,
        {
          v: 100,
          duration: 0.6,
          ease: 'power2.inOut',
          onUpdate: () => setPct(Math.round(counter.v)),
        },
        0
      )
        .to(centerRef.current, {
          opacity: 0,
          scale: 0.96,
          duration: 0.18,
          ease: 'power2.in',
        })
        .call(onRevealStart)
        .to(
          topCurtainRef.current,
          {
            yPercent: -100,
            duration: 0.55,
            ease: 'expo.inOut',
          },
          '<'
        )
        .to(
          bottomCurtainRef.current,
          {
            yPercent: 100,
            duration: 0.55,
            ease: 'expo.inOut',
          },
          '<'
        );
    }, rootRef);

    return () => ctx.revert();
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
        className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-5 px-6"
      >
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none">
          <path
            ref={strokeRef}
            d="M18 48V16H33C40.5 16 45 20.4 45 27C45 33.6 40.5 38 33 38H18"
            stroke="#dc2626"
            strokeWidth="3.5"
            strokeLinecap="square"
          />
          <circle cx="47" cy="46" r="3.5" fill="#f3f0e8" />
        </svg>

        <div className="flex items-center gap-4 font-mono-tech text-xs tracking-[0.26em] uppercase text-[#f3f0e8]">
          <span>Palash Pathare</span>
          <span className="text-[#ef4444] font-bold tabular-nums">
            {String(pct).padStart(2, '0')}%
          </span>
        </div>
      </div>
    </div>
  );
}
