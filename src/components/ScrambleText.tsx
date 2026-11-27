import { useRef } from 'react';

const CIPHER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*';

interface ScrambleTextProps {
  text: string;
  className?: string;
}

/**
 * Crisp 220ms technical cipher decode effect on hover.
 */
export function ScrambleText({ text, className = '' }: ScrambleTextProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<number>(0);

  const handleEnter = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !spanRef.current) return;

    cancelAnimationFrame(frameRef.current);
    let iteration = 0;
    const total = text.length;

    const tick = () => {
      if (!spanRef.current) return;
      spanRef.current.textContent = text
        .split('')
        .map((char, idx) => {
          if (char === ' ') return ' ';
          if (idx < iteration) return text[idx];
          return CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
        })
        .join('');

      iteration += 0.55;
      if (iteration <= total) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        spanRef.current.textContent = text;
      }
    };

    frameRef.current = requestAnimationFrame(tick);
  };

  return (
    <span ref={spanRef} onMouseEnter={handleEnter} className={className}>
      {text}
    </span>
  );
}
