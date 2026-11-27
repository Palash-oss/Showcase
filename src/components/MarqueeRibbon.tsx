import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const TRACK_TOP = [
  'VIDYA — 50,000+ DOC RAG TUTOR',
  'GITHUB AUTOMATION BOT — IDEMPOTENT WEBHOOKS',
  'CODEBASE X-RAY — AST BLAST RADIUS',
  'GEMINI ↔ GROQ AUTO-FAILOVER',
];

const TRACK_BOTTOM = [
  'retrieval-augmented generation',
  'static ast analysis',
  'webhook idempotency',
  'compass knowledge graphs',
  'circular-dep pr blockers',
];

export function MarqueeRibbon() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.to(topRef.current, {
        xPercent: -50,
        duration: 26,
        ease: 'none',
        repeat: -1,
      });

      gsap.fromTo(
        bottomRef.current,
        { xPercent: -50 },
        {
          xPercent: 0,
          duration: 30,
          ease: 'none',
          repeat: -1,
        }
      );

      // Scroll-scrubbed opposing horizontal drift
      gsap.to(wrapRef.current, {
        x: -36,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.5,
        },
      });
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      aria-hidden="true"
      className="border-y border-white/10 bg-[#09090b] py-4 overflow-hidden select-none"
    >
      <div ref={wrapRef} className="space-y-2 will-change-transform">
        <div ref={topRef} className="flex w-max whitespace-nowrap">
          {[...TRACK_TOP, ...TRACK_TOP].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-8 px-4 shrink-0">
              <span className="font-mono-tech text-xs font-medium tracking-[0.22em] uppercase text-[#f3f0e8]/90">
                {item}
              </span>
              <span className="font-serif-italic text-lg text-[#ef4444]">/</span>
            </span>
          ))}
        </div>

        <div ref={bottomRef} className="flex w-max whitespace-nowrap opacity-75">
          {[...TRACK_BOTTOM, ...TRACK_BOTTOM].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-8 px-4 shrink-0">
              <span className="font-serif-italic text-xl sm:text-2xl text-[#ef4444]">
                {item}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
