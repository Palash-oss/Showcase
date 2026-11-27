import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  GitPullRequest,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { Project } from '../data/resume';

interface ProjectVisualizerProps {
  projectId: Project['id'];
}

export function ProjectVisualizer({ projectId }: ProjectVisualizerProps) {
  if (projectId === 'vidya') return <VidyaInteractiveCanvas />;
  if (projectId === 'github-bot') return <GithubBotLivePRStage />;
  return <CodebaseXrayPhysicsGraph />;
}

function useInViewport(ref: React.RefObject<HTMLDivElement | null>) {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return inView;
}

/* ============================================================================
   01 // VIDYA: 60FPS ANIMATED NEURAL VECTOR + FAILOVER STREAM CANVAS
   ============================================================================ */
function VidyaInteractiveCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inView = useInViewport(wrapRef);
  const [route, setRoute] = useState<'gemini' | 'groq' | 'ocr'>('gemini');
  const routeRef = useRef(route);
  routeRef.current = route;

  useEffect(() => {
    if (!inView) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const packets = Array.from({ length: 16 }, (_, i) => ({
      t: i / 16,
      lane: i % 3,
      speed: 0.0055 + (i % 4) * 0.0012,
    }));

    const vectors = Array.from({ length: 24 }, (_, i) => ({
      angle: (i / 24) * Math.PI * 2,
      rad: 14 + (i % 3) * 10,
      speed: 0.012 + (i % 2) * 0.006,
    }));

    let rafId = 0;
    let tick = 0;

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      tick += 0.025;
      const mode = routeRef.current;

      const xIn = w * 0.14;
      const xVec = w * 0.41;
      const xLlm = w * 0.69;
      const xOut = w * 0.9;
      const yMid = h * 0.5;
      const yGem = h * 0.3;
      const yGroq = h * 0.72;

      // Draw orbital Pinecone vector cloud
      for (const v of vectors) {
        if (!prefersReduced) v.angle += v.speed;
        const vx = xVec + Math.cos(v.angle) * v.rad;
        const vy = yMid + Math.sin(v.angle) * (v.rad * 0.72);
        ctx.fillStyle = mode === 'ocr' ? 'rgba(239, 68, 68, 0.75)' : 'rgba(243, 240, 232, 0.45)';
        ctx.beginPath();
        ctx.arc(vx, vy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Spline tracks
      const drawTrack = (x1: number, y1: number, x2: number, y2: number, active: boolean) => {
        ctx.strokeStyle = active ? 'rgba(220, 38, 38, 0.65)' : 'rgba(243, 240, 232, 0.12)';
        ctx.lineWidth = active ? 2 : 1.1;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.bezierCurveTo((x1 + x2) / 2, y1, (x1 + x2) / 2, y2, x2, y2);
        ctx.stroke();
      };

      drawTrack(xIn, yMid, xVec, yMid, true);
      drawTrack(xVec, yMid, xLlm, yGem, mode !== 'groq');
      drawTrack(xVec, yMid, xLlm, yGroq, mode === 'groq');
      drawTrack(xLlm, mode === 'groq' ? yGroq : yGem, xOut, yMid, true);

      // Animated data packets shooting along Bezier curves
      for (const p of packets) {
        if (!prefersReduced) {
          p.t = (p.t + p.speed) % 1;
        }
        let sx = xIn, sy = yMid, ex = xVec, ey = yMid;
        if (p.lane === 1) {
          sx = xVec;
          sy = yMid;
          ex = xLlm;
          ey = mode === 'groq' ? yGroq : yGem;
        } else if (p.lane === 2) {
          sx = xLlm;
          sy = mode === 'groq' ? yGroq : yGem;
          ex = xOut;
          ey = yMid;
        }

        const t = p.t;
        const cx1 = (sx + ex) / 2;
        const px = (1 - t) ** 3 * sx + 3 * (1 - t) ** 2 * t * cx1 + 3 * (1 - t) * t ** 2 * cx1 + t ** 3 * ex;
        const py = (1 - t) ** 3 * sy + 3 * (1 - t) ** 2 * t * sy + 3 * (1 - t) * t ** 2 * ey + t ** 3 * ey;

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(px, py, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw crisp architectural nodes
      const drawNode = (x: number, y: number, title: string, sub: string, active: boolean) => {
        const pulse = active ? 1 + Math.sin(tick * 2) * 0.08 : 1;
        ctx.fillStyle = '#09090b';
        ctx.strokeStyle = active ? '#dc2626' : 'rgba(243,240,232,0.28)';
        ctx.lineWidth = active ? 1.8 : 1;
        ctx.beginPath();
        ctx.rect(x - 42, y - 20, 84, 40);
        ctx.fill();
        ctx.stroke();

        if (active) {
          ctx.strokeStyle = 'rgba(220, 38, 38, 0.25)';
          ctx.strokeRect(x - 45 * pulse, y - 23 * pulse, 90 * pulse, 46 * pulse);
        }

        ctx.fillStyle = '#f3f0e8';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(title, x, y - 3);

        ctx.fillStyle = active ? '#ef4444' : '#928f88';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.fillText(sub, x, y + 11);
      };

      drawNode(xIn, yMid, mode === 'ocr' ? 'PaddleOCR' : 'CBSE Query', mode === 'ocr' ? 'Handwriting' : 'Stream In', true);
      drawNode(xVec, yMid, 'Pinecone', '50,000+ Docs', true);
      drawNode(xLlm, yGem, 'Gemini', mode === 'groq' ? 'Rate Limit' : 'Primary', mode !== 'groq');
      drawNode(xLlm, yGroq, 'Groq LLM', mode === 'groq' ? 'Failover On' : 'Standby', mode === 'groq');
      drawNode(xOut, yMid, 'COMPASS', 'RBAC View', true);

      if (!prefersReduced) rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [inView]);

  const statusText =
    route === 'groq'
      ? 'Auto-failover triggered -> Groq streaming CBSE vector context in 140ms'
      : route === 'ocr'
        ? 'PaddleOCR extracted handwritten solution -> COMPASS mastery graph updated'
        : 'Retrieving top-k chunks across 50,000+ CBSE docs via Gemini RAG pipeline';

  return (
    <div ref={wrapRef} className="border border-white/15 bg-[#0d0d11] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <span className="inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#ef4444]">
          <Sparkles className="h-3.5 w-3.5" />
          Live RAG Neural Stream
        </span>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'gemini', label: 'Gemini Stream' },
            { id: 'groq', label: 'Trigger Failover' },
            { id: 'ocr', label: 'Scan Handwriting' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setRoute(btn.id as typeof route)}
              className={`px-2.5 py-1 font-mono-tech text-[10px] uppercase border transition-colors ${
                route === btn.id
                  ? 'border-[#dc2626] bg-[#dc2626] text-[#f3f0e8] font-bold'
                  : 'border-white/15 text-[#928f88] hover:text-[#f3f0e8]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <canvas ref={canvasRef} className="h-[155px] w-full bg-[#09090b] border border-white/10" />

      <div className="font-mono-tech text-[11px] text-[#dcd8cf] bg-[#09090b] border border-white/10 px-3 py-2">
        <span className="text-[#ef4444] mr-2">●</span>
        {statusText}
      </div>
    </div>
  );
}

/* ============================================================================
   02 // GITHUB AUTOMATION BOT: ANIMATED LIVE PR & WEBHOOK PLAYGROUND
   ============================================================================ */
function GithubBotLivePRStage() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInViewport(wrapRef);
  const [scenario, setScenario] = useState<'new' | 'replay' | 'retry'>('new');
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView) return;
    setStep(0);
    const id = setInterval(() => {
      setStep((s) => (s + 1) % 4);
    }, 1050);
    return () => clearInterval(id);
  }, [scenario, inView]);

  return (
    <div ref={wrapRef} className="border border-white/15 bg-[#0d0d11] p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <span className="inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#ef4444]">
          <GitPullRequest className="h-3.5 w-3.5" />
          Live PR Automation Replay
        </span>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'new', label: 'New PR' },
            { id: 'replay', label: 'Replay Guard' },
            { id: 'retry', label: 'Retry Sweep' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setScenario(btn.id as typeof scenario)}
              className={`px-2.5 py-1 font-mono-tech text-[10px] uppercase border transition-colors ${
                scenario === btn.id
                  ? 'border-[#dc2626] bg-[#dc2626] text-[#f3f0e8] font-bold'
                  : 'border-white/15 text-[#928f88] hover:text-[#f3f0e8]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Animated Simulated GitHub PR Card */}
      <div className="border border-white/10 bg-[#09090b] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#f3f0e8]">
            <GitPullRequest className="h-4 w-4 text-[#ef4444]" />
            <span>feat(webhooks): verify signature &amp; triage</span>
          </div>
          <span className="font-mono-tech text-[10px] text-[#928f88]">#142</span>
        </div>

        {/* Step-by-step animated verification badges */}
        <div className="grid grid-cols-3 gap-2">
          <div
            className={`border p-2 font-mono-tech text-[10px] transition-all duration-300 ${
              step >= 1
                ? 'border-[#dc2626] bg-[#dc2626]/15 text-[#f3f0e8]'
                : 'border-white/10 text-[#928f88] opacity-55'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#ef4444] mb-1" />
            HMAC Verified
          </div>

          <div
            className={`border p-2 font-mono-tech text-[10px] transition-all duration-300 ${
              step >= 2
                ? scenario === 'replay'
                  ? 'border-[#ef4444] bg-[#ef4444]/20 text-[#f3f0e8]'
                  : 'border-[#dc2626] bg-[#dc2626]/15 text-[#f3f0e8]'
                : 'border-white/10 text-[#928f88] opacity-55'
            }`}
          >
            {scenario === 'replay' ? (
              <>
                <ShieldAlert className="h-3.5 w-3.5 text-[#ef4444] mb-1" />
                Duplicate Blocked
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-[#ef4444] mb-1" />
                ID Idempotent
              </>
            )}
          </div>

          <div
            className={`border p-2 font-mono-tech text-[10px] transition-all duration-300 ${
              step >= 3
                ? 'border-[#dc2626] bg-[#dc2626]/15 text-[#f3f0e8]'
                : 'border-white/10 text-[#928f88] opacity-55'
            }`}
          >
            {scenario === 'retry' ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 text-[#ef4444] mb-1" />
                Retry Recovered
              </>
            ) : (
              <>
                <MessageSquare className="h-3.5 w-3.5 text-[#ef4444] mb-1" />
                Slack + Labels
              </>
            )}
          </div>
        </div>

        {/* Animated flying labels + Slack notification bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
          <div className="flex flex-wrap gap-1.5">
            {['needs-review', 'security-checked'].map((tag, i) => (
              <span
                key={tag}
                className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono-tech text-[10px] transition-all duration-300 ${
                  step >= i + 2 && scenario !== 'replay'
                    ? 'border-[#dc2626]/70 bg-[#dc2626]/20 text-[#f3f0e8] translate-y-0 opacity-100'
                    : 'border-white/10 text-[#928f88] translate-y-1 opacity-40'
                }`}
              >
                <Tag className="h-2.5 w-2.5 text-[#ef4444]" />
                {tag}
              </span>
            ))}
          </div>

          <span className="font-mono-tech text-[10px] text-[#ef4444]">
            {scenario === 'replay'
              ? 'HTTP 200 • 0 duplicate actions'
              : scenario === 'retry'
                ? 'Dead-letter queue empty ✓'
                : step >= 3
                  ? 'Slack #eng-prs notified ✓'
                  : 'Processing webhook...'}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   03 // CODEBASE X-RAY: INTERACTIVE MOUSE-PHYSICS AST DEPENDENCY GRAPH CANVAS
   ============================================================================ */
interface AstNode {
  id: string;
  label: string;
  rx: number;
  ry: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  impacted: string[];
}

function CodebaseXrayPhysicsGraph() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inView = useInViewport(wrapRef);
  const [selected, setSelected] = useState('prisma.ts');
  const [cycle, setCycle] = useState(false);

  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  const cycleRef = useRef(cycle);
  cycleRef.current = cycle;

  useEffect(() => {
    if (!inView) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const nodes: AstNode[] = [
      { id: 'server.ts', label: 'server.ts', rx: 0.18, ry: 0.28, x: 0, y: 0, vx: 0, vy: 0, impacted: ['routes.ts', 'jwt.ts'] },
      { id: 'routes.ts', label: 'routes.ts', rx: 0.5, ry: 0.24, x: 0, y: 0, vx: 0, vy: 0, impacted: ['server.ts', 'env.ts'] },
      { id: 'jwt.ts', label: 'jwt.ts', rx: 0.22, ry: 0.72, x: 0, y: 0, vx: 0, vy: 0, impacted: ['routes.ts', 'rbac.ts'] },
      { id: 'prisma.ts', label: 'prisma.ts', rx: 0.54, ry: 0.72, x: 0, y: 0, vx: 0, vy: 0, impacted: ['jwt.ts', 'routes.ts', 'rbac.ts'] },
      { id: 'env.ts', label: 'env.ts', rx: 0.84, ry: 0.3, x: 0, y: 0, vx: 0, vy: 0, impacted: ['prisma.ts', 'jwt.ts'] },
      { id: 'rbac.ts', label: 'rbac.ts', rx: 0.84, ry: 0.74, x: 0, y: 0, vx: 0, vy: 0, impacted: ['routes.ts'] },
    ];

    const edges: [number, number][] = [
      [0, 1],
      [1, 3],
      [3, 2],
      [2, 0],
      [1, 4],
      [4, 3],
      [3, 5],
      [5, 1],
    ];

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const n of nodes) {
        n.x = canvas.clientWidth * n.rx;
        n.y = canvas.clientHeight * n.ry;
      }
    };
    resize();

    const mouse = { x: -999, y: -999 };
    let pulseT = 0;

    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };

    const onClick = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      const cx = e.clientX - r.left;
      const cy = e.clientY - r.top;
      for (const n of nodes) {
        if (Math.hypot(cx - n.x, cy - n.y) < 34) {
          setSelected(n.id);
          pulseT = 0;
          break;
        }
      }
    };

    const onLeave = () => {
      mouse.x = -999;
      mouse.y = -999;
    };

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('click', onClick);
    canvas.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', resize);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let packetPos = 0;

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      packetPos = (packetPos + 0.012) % 1;
      pulseT += 0.03;

      const selId = selectedRef.current;
      const hasCycle = cycleRef.current;
      const selNode = nodes.find((n) => n.id === selId) ?? nodes[3];

      // Spring-physics attraction/repulsion to cursor & home anchor
      if (!prefersReduced) {
        for (const n of nodes) {
          const homeX = w * n.rx;
          const homeY = h * n.ry;
          n.vx += (homeX - n.x) * 0.04;
          n.vy += (homeY - n.y) * 0.04;

          const dx = n.x - mouse.x;
          const dy = n.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110 && dist > 1) {
            n.vx += (dx / dist) * 1.1;
            n.vy += (dy / dist) * 1.1;
          }

          n.vx *= 0.84;
          n.vy *= 0.84;
          n.x += n.vx;
          n.y += n.vy;
        }
      }

      // Draw edges + animated flow dots
      for (const [ai, bi] of edges) {
        const a = nodes[ai];
        const b = nodes[bi];
        const isImpacted =
          hasCycle ||
          a.id === selId ||
          b.id === selId ||
          (selNode.impacted.includes(a.id) && selNode.impacted.includes(b.id));

        ctx.strokeStyle = isImpacted ? 'rgba(220, 38, 38, 0.72)' : 'rgba(243, 240, 232, 0.14)';
        ctx.lineWidth = isImpacted ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        if (isImpacted && !prefersReduced) {
          const px = a.x + (b.x - a.x) * packetPos;
          const py = a.y + (b.y - a.y) * packetPos;
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(px, py, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Expanding ripple ring on selected node
      const ringR = ((pulseT * 18) % 34) + 14;
      ctx.strokeStyle = `rgba(239, 68, 68, ${1 - ringR / 50})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(selNode.x, selNode.y, ringR, 0, Math.PI * 2);
      ctx.stroke();

      // Draw interactive module pills
      for (const n of nodes) {
        const isSel = n.id === selId;
        const isRipple = selNode.impacted.includes(n.id);
        ctx.fillStyle = isSel ? '#dc2626' : '#09090b';
        ctx.strokeStyle = isSel || isRipple || hasCycle ? '#dc2626' : 'rgba(243,240,232,0.32)';
        ctx.lineWidth = isSel ? 1.8 : 1;
        ctx.fillRect(n.x - 36, n.y - 13, 72, 26);
        ctx.strokeRect(n.x - 36, n.y - 13, 72, 26);

        ctx.fillStyle = '#f3f0e8';
        ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(n.label, n.x, n.y + 3);
      }

      if (!prefersReduced) rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', resize);
    };
  }, [inView]);

  const activeNode =
    [
      { id: 'server.ts', impacted: ['routes.ts', 'jwt.ts'] },
      { id: 'routes.ts', impacted: ['server.ts', 'env.ts'] },
      { id: 'jwt.ts', impacted: ['routes.ts', 'rbac.ts'] },
      { id: 'prisma.ts', impacted: ['jwt.ts', 'routes.ts', 'rbac.ts'] },
      { id: 'env.ts', impacted: ['prisma.ts', 'jwt.ts'] },
      { id: 'rbac.ts', impacted: ['routes.ts'] },
    ].find((n) => n.id === selected) ?? { id: 'prisma.ts', impacted: ['jwt.ts', 'routes.ts'] };

  return (
    <div ref={wrapRef} className="border border-white/15 bg-[#0d0d11] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#ef4444]">
          Interactive AST Physics Graph (Hover / Click Nodes)
        </span>

        <button
          type="button"
          onClick={() => setCycle((p) => !p)}
          className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono-tech text-[10px] uppercase transition-colors ${
            cycle
              ? 'border-[#dc2626] bg-[#dc2626] text-[#f3f0e8] font-bold'
              : 'border-white/20 text-[#f3f0e8] hover:border-[#dc2626]'
          }`}
        >
          <RefreshCw className="h-3 w-3" />
          {cycle ? 'Reset Cycle' : 'Simulate Cycle PR'}
        </button>
      </div>

      <canvas
        ref={canvasRef}
        className="h-[162px] w-full bg-[#09090b] border border-white/10 cursor-pointer"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#09090b] border border-white/10 px-3 py-2 font-mono-tech text-[11px]">
        <span className="text-[#dcd8cf]">
          Blast radius for <span className="text-[#ef4444] font-bold">{activeNode.id}</span>:{' '}
          {activeNode.impacted.join(', ')}
        </span>
        {cycle ? (
          <span className="inline-flex items-center gap-1 text-[#ef4444] font-bold">
            <AlertTriangle className="h-3 w-3" /> PR Blocked
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[#f3f0e8]">
            <CheckCircle2 className="h-3 w-3 text-[#ef4444]" /> Mermaid Ready
          </span>
        )}
      </div>
    </div>
  );
}
