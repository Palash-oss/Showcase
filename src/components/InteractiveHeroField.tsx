import { useEffect, useRef } from 'react';

export type FieldMode = 'attract' | 'repel' | 'orbit';

interface HeroBackgroundProps {
  mode: FieldMode;
  syncKey: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

/**
 * Clean, legible 60fps 3D undulating spatial wave matrix reacting smoothly to cursor & clicks.
 * Replaces blotchy contour blobs with crisp architectural depth behind typography.
 */
export function InteractiveHeroField({ mode, syncKey }: HeroBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<FieldMode>(mode);
  modeRef.current = mode;

  const ripplesRef = useRef<Ripple[]>([]);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    ripplesRef.current.push({
      x: canvas.clientWidth * 0.7,
      y: canvas.clientHeight * 0.5,
      r: 20,
      alpha: 0.7,
    });
  }, [syncKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let w = canvas.clientWidth;
    let h = canvas.clientHeight;

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const mouse = { x: w * 0.68, y: h * 0.5, active: false };
    const smoothMouse = { x: w * 0.68, y: h * 0.5 };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = e.clientY >= rect.top && e.clientY <= rect.bottom;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;
      ripplesRef.current.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        r: 10,
        alpha: 0.9,
      });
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
    let t = 0;

    const draw = () => {
      if (isVisible) {
        t += prefersReduced ? 0 : 0.018;
        smoothMouse.x += (mouse.x - smoothMouse.x) * 0.08;
        smoothMouse.y += (mouse.y - smoothMouse.y) * 0.08;

        ctx.clearRect(0, 0, w, h);

        // Subtle crimson atmospheric cursor glow (clean & never harsh)
        const grad = ctx.createRadialGradient(
          smoothMouse.x,
          smoothMouse.y,
          0,
          smoothMouse.x,
          smoothMouse.y,
          Math.max(w, h) * 0.36
        );
        grad.addColorStop(0, 'rgba(220, 38, 38, 0.14)');
        grad.addColorStop(0.5, 'rgba(220, 38, 38, 0.04)');
        grad.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Clean flowing 3D dot-wave lattice
        const gap = w < 640 ? 44 : 40;
        const cols = Math.ceil(w / gap) + 1;
        const rows = Math.ceil(h / gap) + 1;
        const curMode = modeRef.current;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const gx = c * gap;
            const gy = r * gap;

            // Smooth dual-sine spatial wave
            const waveZ =
              Math.sin(c * 0.32 + t) * 7 +
              Math.cos(r * 0.28 - t * 0.85) * 7;

            let dx = 0;
            let dy = waveZ;
            let boost = 0;

            if (mouse.active || curMode === 'orbit') {
              const mx = gx - smoothMouse.x;
              const my = gy - smoothMouse.y;
              const dist = Math.hypot(mx, my);
              if (dist < 220 && dist > 1) {
                const influence = 1 - dist / 220;
                boost = influence;
                if (curMode === 'attract') {
                  dx -= (mx / dist) * influence * 14;
                  dy -= (my / dist) * influence * 14;
                } else if (curMode === 'repel') {
                  dx += (mx / dist) * influence * 18;
                  dy += (my / dist) * influence * 18;
                } else {
                  dx += (-my / dist) * influence * 16;
                  dy += (mx / dist) * influence * 16;
                }
              }
            }

            // Add click ripple displacement
            for (const rip of ripplesRef.current) {
              const rx = gx - rip.x;
              const ry = gy - rip.y;
              const rd = Math.hypot(rx, ry);
              const band = Math.exp(-Math.abs(rd - rip.r) * 0.035) * rip.alpha;
              if (band > 0.02 && rd > 1) {
                dx += (rx / rd) * band * 16;
                dy += (ry / rd) * band * 16;
                boost = Math.max(boost, band);
              }
            }

            const px = gx + dx;
            const py = gy + dy;
            const radius = 1.15 + boost * 1.45;
            const alpha = 0.14 + ((waveZ + 14) / 28) * 0.14 + boost * 0.65;

            ctx.fillStyle =
              boost > 0.18
                ? `rgba(239, 68, 68, ${Math.min(1, alpha)})`
                : `rgba(243, 240, 232, ${Math.min(0.45, alpha)})`;
            ctx.beginPath();
            ctx.arc(px, py, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Subtle expanding click rings
        for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
          const rip = ripplesRef.current[i];
          rip.r += 5.5;
          rip.alpha -= 0.02;
          if (rip.alpha <= 0) {
            ripplesRef.current.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(239, 68, 68, ${rip.alpha * 0.55})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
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
