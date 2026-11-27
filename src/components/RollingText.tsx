import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const DIGITS = '0123456789';
const LOWER_POOL = '0123456789abcdefghijklmnopqrstuvwxyz';

interface RollingTextProps {
  words: string[];
  activeIndex: number;
  onCycle?: () => void;
  className?: string;
}

/**
 * Calm, smooth GSAP Number-to-Alphabet slot-machine roller synchronized with the Hero showcase.
 */
export function RollingText({
  words,
  activeIndex,
  onCycle,
  className = '',
}: RollingTextProps) {
  const wordRef = useRef<HTMLSpanElement>(null);
  const prevIdxRef = useRef(activeIndex);

  useEffect(() => {
    const el = wordRef.current;
    if (!el) return;

    const targetText = words[activeIndex % words.length];
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || prevIdxRef.current === activeIndex) {
      el.textContent = targetText;
      prevIdxRef.current = activeIndex;
      return;
    }
    prevIdxRef.current = activeIndex;

    const state = { p: 0 };
    let lastTick = 0;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { yPercent: 85, opacity: 0.25 },
        { yPercent: 0, opacity: 1, duration: 0.65, ease: 'power3.out' }
      );

      gsap.to(state, {
        p: 1,
        duration: 1.15,
        ease: 'power2.inOut',
        onUpdate: () => {
          const now = performance.now();
          if (now - lastTick < 48 && state.p < 0.99) return;
          lastTick = now;

          const lockedCount = Math.floor(state.p * targetText.length);
          el.textContent = targetText
            .split('')
            .map((ch, idx) => {
              if (ch === ' ') return ' ';
              if (idx < lockedCount) return ch;
              // First half shows pure digits (number loading), second half blends numbers->letters
              if (state.p < 0.45) {
                return DIGITS[Math.floor(Math.random() * DIGITS.length)];
              }
              return LOWER_POOL[Math.floor(Math.random() * LOWER_POOL.length)];
            })
            .join('');
        },
        onComplete: () => {
          el.textContent = targetText;
        },
      });
    });

    return () => ctx.revert();
  }, [activeIndex, words]);

  return (
    <button
      type="button"
      onClick={onCycle}
      data-cursor="SYNC"
      aria-label="Cycle engineering focus"
      className={`inline-flex overflow-hidden align-bottom text-left cursor-pointer ${className}`}
    >
      <span ref={wordRef} className="inline-block will-change-transform">
        {words[activeIndex % words.length]}
      </span>
    </button>
  );
}
