import { useEffect, useRef } from 'react';

export type FieldMode = 'attract' | 'repel' | 'orbit';

interface InteractiveHeroFieldProps {
  mode: FieldMode;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseX: number;
  baseY: number;
  size: number;
  crimson: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface RingWave {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

/**
 * 60fps interactive physics constellation + cursor tether + click spark bursts layered over the WebGL backdrop.
 */
export function InteractiveHeroField({ mode }: InteractiveHeroFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<FieldMode>(mode);
  modeRef.current = mode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let w = canvas.clientWidth;
    let h = canvas.clientHeight;
    const particles: Particle[] = [];
    const sparks: Spark[] = [];
    const rings: RingWave[] = [];

    const initParticles = () => {
      particles.length = 0;
      const count = w < 640 ? 28 : 48;
      for (let i = 0; i < count; i++) {
        const px = Math.random() * w;
        const py = Math.random() * h;
        particles.push({
          x: px,
          y: py,
          baseX: px,
          baseY: py,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          size: i % 4 === 0 ? 2.4 : 1.5,
          crimson: i % 3 === 0,
        });
      }
    };

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    resize();

    const mouse = { x: -9999, y: -9999, active: false };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = e.clientY >= rect.top && e.clientY <= rect.bottom;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;

      rings.push({ x: cx, y: cy, radius: 6, alpha: 0.9 });
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + Math.random() * 0.25;
        const spd = 2.2 + Math.random() * 3.4;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
        });
      }
      // Kick nearby particles outward
      for (const p of particles) {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const d = Math.hypot(dx, dy);
        if (d < 220 && d > 1) {
          p.vx += (dx / d) * 4.5;
          p.vy += (dy / d) * 4.5;
        }
      }
    };

    const onPointerLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    let rafId = 0;

    const draw = () => {
      if (isVisible) {
        ctx.clearRect(0, 0, w, h);
        const curMode = modeRef.current;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          if (!prefersReduced) {
            // Soft spring back toward home drift
            p.baseX += p.vx * 0.08;
            p.baseY += p.vy * 0.08;
            if (p.baseX < 10 || p.baseX > w - 10) p.baseX = Math.random() * w;
            if (p.baseY < 10 || p.baseY > h - 10) p.baseY = Math.random() * h;

            p.vx += (p.baseX - p.x) * 0.012;
            p.vy += (p.baseY - p.y) * 0.012;

            if (mouse.active) {
              const dx = mouse.x - p.x;
              const dy = mouse.y - p.y;
              const dist = Math.hypot(dx, dy);
              if (dist < 220 && dist > 1) {
                const force = (1 - dist / 220) * 0.55;
                if (curMode === 'attract') {
                  p.vx += (dx / dist) * force;
                  p.vy += (dy / dist) * force;
                } else if (curMode === 'repel') {
                  p.vx -= (dx / dist) * force * 1.4;
                  p.vy -= (dy / dist) * force * 1.4;
                } else {
                  // Orbital tangential swirl
                  p.vx += (-dy / dist) * force * 1.15 + (dx / dist) * force * 0.25;
                  p.vy += (dx / dist) * force * 1.15 + (dy / dist) * force * 0.25;
                }
              }
            }

            p.vx *= 0.91;
            p.vy *= 0.91;
            p.x += p.vx;
            p.y += p.vy;
          }

          // Constellation lines between close particles
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < 130) {
              ctx.strokeStyle =
                p.crimson || q.crimson
                  ? `rgba(220, 38, 38, ${(1 - dist / 130) * 0.25})`
                  : `rgba(243, 240, 232, ${(1 - dist / 130) * 0.12})`;
              ctx.lineWidth = 0.85;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }

          // Cursor tether lines
          if (mouse.active) {
            const mDist = Math.hypot(mouse.x - p.x, mouse.y - p.y);
            if (mDist < 175) {
              ctx.strokeStyle = `rgba(239, 68, 68, ${(1 - mDist / 175) * 0.42})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(mouse.x, mouse.y);
              ctx.stroke();
            }
          }

          ctx.fillStyle = p.crimson ? 'rgba(239, 68, 68, 0.85)' : 'rgba(243, 240, 232, 0.55)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        // Click sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.94;
          s.vy *= 0.94;
          s.life -= 0.032;
          if (s.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          ctx.fillStyle = `rgba(239, 68, 68, ${s.life})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 2.2 * s.life, 0, Math.PI * 2);
          ctx.fill();
        }

        // Click telemetry rings
        for (let i = rings.length - 1; i >= 0; i--) {
          const r = rings[i];
          r.radius += 4.2;
          r.alpha -= 0.024;
          if (r.alpha <= 0) {
            rings.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(239, 68, 68, ${r.alpha})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      if (!prefersReduced) rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
