import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface RollingTextProps {
  words: string[];
  intervalMs?: number;
  className?: string;
}

/**
 * GSAP vertical slot-machine rolling word ticker; click to advance manually anytime.
 */
export function RollingText({
  words,
  intervalMs = 2300,
  className = '',
}: RollingTextProps) {
  const [index, setIndex] = useState(0);
  const wordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || words.length <= 1) return;

    const timer = setInterval(() => {
      if (!wordRef.current) return;
      gsap.to(wordRef.current, {
        yPercent: -110,
        opacity: 0,
        duration: 0.34,
        ease: 'power2.in',
        onComplete: () => {
          setIndex((prev) => (prev + 1) % words.length);
          if (!wordRef.current) return;
          gsap.fromTo(
            wordRef.current,
            { yPercent: 110, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.46, ease: 'expo.out' }
          );
        },
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [words, intervalMs]);

  const handleCycle = () => {
    if (!wordRef.current) return;
    gsap.fromTo(
      wordRef.current,
      { yPercent: 90, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.35, ease: 'expo.out' }
    );
    setIndex((prev) => (prev + 1) % words.length);
  };

  return (
    <button
      type="button"
      onClick={handleCycle}
      data-cursor="ROLL"
      aria-label="Cycle engineering capability"
      className={`inline-flex overflow-hidden align-bottom text-left cursor-pointer ${className}`}
    >
      <span ref={wordRef} className="inline-block will-change-transform">
        {words[index]}
      </span>
    </button>
  );
}
