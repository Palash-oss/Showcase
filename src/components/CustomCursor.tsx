import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * Zero-React-re-render custom magnetic cursor: updates DOM directly via refs for 60fps smoothness.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const isFine = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFine || prefersReduced) return;

    document.body.classList.add('has-custom-cursor');

    const dot = dotRef.current;
    const ring = ringRef.current;
    const labelEl = labelRef.current;
    if (!dot || !ring || !labelEl) return;

    const xDot = gsap.quickTo(dot, 'x', { duration: 0.07, ease: 'power2.out' });
    const yDot = gsap.quickTo(dot, 'y', { duration: 0.07, ease: 'power2.out' });
    const xRing = gsap.quickTo(ring, 'x', { duration: 0.28, ease: 'power3.out' });
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.28, ease: 'power3.out' });

    let lastLabel = '';
    let isShown = false;

    const onMove = (e: MouseEvent) => {
      if (!isShown) {
        isShown = true;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }

      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);

      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-cursor], a, button'
      );
      const nextLabel = target ? (target.getAttribute('data-cursor') ?? '•') : '';

      if (nextLabel !== lastLabel) {
        lastLabel = nextLabel;
        if (nextLabel.length > 1) {
          dot.style.opacity = '0';
          ring.style.width = '54px';
          ring.style.height = '54px';
          ring.style.backgroundColor = '#dc2626';
          ring.style.borderColor = '#dc2626';
          labelEl.textContent = nextLabel;
        } else if (nextLabel.length === 1) {
          dot.style.opacity = '1';
          ring.style.width = '40px';
          ring.style.height = '40px';
          ring.style.backgroundColor = 'rgba(220, 38, 38, 0.12)';
          ring.style.borderColor = '#dc2626';
          labelEl.textContent = '';
        } else {
          dot.style.opacity = '1';
          ring.style.width = '28px';
          ring.style.height = '28px';
          ring.style.backgroundColor = 'transparent';
          ring.style.borderColor = 'rgba(243, 240, 232, 0.35)';
          labelEl.textContent = '';
        }
      }
    };

    const onLeave = () => {
      isShown = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none fixed top-0 left-0 z-[95] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ef4444] will-change-transform"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          width: '28px',
          height: '28px',
          borderColor: 'rgba(243, 240, 232, 0.35)',
        }}
        className="pointer-events-none fixed top-0 left-0 z-[94] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-200 will-change-transform"
      >
        <span
          ref={labelRef}
          className="font-mono-tech text-[9px] font-bold tracking-[0.12em] uppercase text-[#f3f0e8]"
        />
      </div>
    </>
  );
}
