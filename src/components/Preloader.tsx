import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface PreloaderProps {
  onRevealStart: () => void;
  onComplete: () => void;
}

const LOADER_PHASES = [
  'MAPPING CRIMSON TOPOGRAPHY',
  'CALIBRATING VECTOR FIELD',
  'DECODING SYSTEM CIPHERS',
  'SYNCHRONIZING LIVE STAGES',
];

const HEX_GLYPHS = '0123456789ABCDEF#/%';

export function Preloader({ onRevealStart, onComplete }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const waveTopRef = useRef<SVGPathElement>(null);
  const waveBotRef = useRef<SVGPathElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [cipherTag, setCipherTag] = useState('0x4A9F // INIT');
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
      const randHex = Array.from({ length: 4 }, () => HEX_GLYPHS[Math.floor(Math.random() * 16)]).join('');
      setCipherTag(`0x${randHex} // FIELD SYNC`);
    }, 280);

    const counter = { v: 0 };
    const ctx = gsap.context(() => {
      [waveTopRef.current, waveBotRef.current].forEach((path) => {
        if (!path) return;
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      });

      const tl = gsap.timeline({
        onComplete: () => {
          setDone(true);
          onComplete();
        },
      });

      tl.to([waveTopRef.current, waveBotRef.current], {
        strokeDashoffset: 0,
        duration: 0.95,
        stagger: 0.1,
        ease: 'power2.inOut',
      })
        .to(
          barRef.current,
          {
            scaleX: 1,
            duration: 0.95,
            ease: 'power2.inOut',
          },
          0
        )
        .to(
          counter,
          {
            v: 100,
            duration: 0.95,
            ease: 'power2.inOut',
            onUpdate: () => setPct(Math.round(counter.v)),
          },
          0
        )
        .to(centerRef.current, {
          opacity: 0,
          scale: 0.96,
          duration: 0.2,
          ease: 'power2.in',
        })
        .call(onRevealStart)
        .to(
          topCurtainRef.current,
          {
            yPercent: -100,
            duration: 0.6,
            ease: 'expo.inOut',
          },
          '<'
        )
        .to(
          bottomCurtainRef.current,
          {
            yPercent: 100,
            duration: 0.6,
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
        {/* Topographic Contour Wave SVG matching the Hero WebGL Backdrop */}
        <svg viewBox="0 0 360 80" className="w-72 sm:w-96 h-auto" fill="none">
          <path
            ref={waveTopRef}
            d="M4 44 C 52 10, 108 72, 162 36 C 216 0, 268 70, 356 26"
            stroke="#dc2626"
            strokeWidth="2.2"
          />
          <path
            ref={waveBotRef}
            d="M4 58 C 68 28, 122 76, 184 48 C 246 20, 292 68, 356 44"
            stroke="#f3f0e8"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
        </svg>

        <div className="w-72 sm:w-96 space-y-3">
          <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.22em]">
            <span className="text-[#ef4444]">{cipherTag}</span>
            <span className="text-[#f3f0e8] font-bold tabular-nums">
              {String(pct).padStart(2, '0')}%
            </span>
          </div>

          <div className="h-[2px] w-full bg-white/10 overflow-hidden">
            <div ref={barRef} className="h-full w-full origin-left scale-x-0 bg-[#dc2626]" />
          </div>

          <div className="text-center font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[#b7b4ad]">
            {LOADER_PHASES[phaseIdx]}
          </div>
        </div>
      </div>
    </div>
  );
}
