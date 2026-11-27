import { useRef } from 'react';
import gsap from 'gsap';

const DIGITS = '0123456789';
const ALPHANUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

interface ScrambleTextProps {
  text: string;
  className?: string;
}

/**
 * Smooth GSAP Number-to-Alphabet decode on hover (calm 45ms step cadence, no erratic symbols).
 */
export function ScrambleText({ text, className = '' }: ScrambleTextProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const handleEnter = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = spanRef.current;
    if (prefersReduced || !el) return;

    tweenRef.current?.kill();
    const state = { p: 0 };
    let lastTick = 0;

    tweenRef.current = gsap.to(state, {
      p: 1,
      duration: 0.72,
      ease: 'power2.inOut',
      onUpdate: () => {
        const now = performance.now();
        if (now - lastTick < 45 && state.p < 0.99) return;
        lastTick = now;

        const locked = Math.floor(state.p * text.length);
        el.textContent = text
          .split('')
          .map((ch, idx) => {
            if (ch === ' ') return ' ';
            if (idx < locked) return text[idx];
            if (state.p < 0.4) return DIGITS[Math.floor(Math.random() * DIGITS.length)];
            const char = ALPHANUM[Math.floor(Math.random() * ALPHANUM.length)];
            return ch === ch.toLowerCase() ? char.toLowerCase() : char;
          })
          .join('');
      },
      onComplete: () => {
        el.textContent = text;
      },
    });
  };

  return (
    <span ref={spanRef} onMouseEnter={handleEnter} className={className}>
      {text}
    </span>
  );
}
