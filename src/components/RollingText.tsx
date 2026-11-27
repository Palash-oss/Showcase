import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const CRYPTIC_GLYPHS = '0123456789ABCDEF#/%∆∇λ';

interface RollingTextProps {
  words: string[];
  activeIndex: number;
  onCycle?: () => void;
  className?: string;
}

/**
 * Controlled GSAP vertical slot-machine roller combined with cryptographic glyph decode.
 * Stays in exact lockstep with the active Hero work & background field state.
 */
export function RollingText({
  words,
  activeIndex,
  onCycle,
  className = '',
}: RollingTextProps) {
  const wordRef = useRef<HTMLSpanElement>(null);
  const prevIdxRef = useRef(activeIndex);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const el = wordRef.current;
    if (!el) return;

    const targetText = words[activeIndex % words.length];
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      el.textContent = targetText;
      prevIdxRef.current = activeIndex;
      return;
    }

    if (prevIdxRef.current === activeIndex) {
      el.textContent = targetText;
      return;
    }
    prevIdxRef.current = activeIndex;

    cancelAnimationFrame(frameRef.current);

    // Vertical roll in + cryptographic glyph resolution
    gsap.fromTo(
      el,
      { yPercent: 105, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.45, ease: 'expo.out' }
    );

    let step = 0;
    const len = targetText.length;

    const decode = () => {
      if (!wordRef.current) return;
      wordRef.current.textContent = targetText
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < step) return targetText[idx];
          return CRYPTIC_GLYPHS[Math.floor(Math.random() * CRYPTIC_GLYPHS.length)];
        })
        .join('');

      step += 0.65;
      if (step <= len) {
        frameRef.current = requestAnimationFrame(decode);
      } else {
        wordRef.current.textContent = targetText;
      }
    };

    frameRef.current = requestAnimationFrame(decode);

    return () => cancelAnimationFrame(frameRef.current);
  }, [activeIndex, words]);

  return (
    <button
      type="button"
      onClick={onCycle}
      data-cursor="SYNC"
      aria-label="Cycle synchronized engineering work"
      className={`inline-flex overflow-hidden align-bottom text-left cursor-pointer ${className}`}
    >
      <span ref={wordRef} className="inline-block will-change-transform">
        {words[activeIndex % words.length]}
      </span>
    </button>
  );
}
