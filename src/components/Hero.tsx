import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Copy, Maximize2 } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE, PROJECTS, Project, SOCIAL_LINKS } from '../data/resume';
import { FieldMode, InteractiveHeroField } from './InteractiveHeroField';
import { LiquidButton } from './LiquidButton';
import { ProjectVisualizer } from './ProjectVisualizer';
import { RollingText } from './RollingText';
import { ScrambleText } from './ScrambleText';

interface HeroProps {
  reveal: boolean;
  copiedKey: string | null;
  onCopy: (label: string, value: string) => void;
  onNavigate: (target: string) => void;
  onOpenProject: (project: Project) => void;
}

interface SyncState {
  rollingPhrase: string;
  specLine: string;
  statusTag: string;
}

const SYNC_STATES: SyncState[] = [
  {
    rollingPhrase: 'ai systems',
    specLine: 'RAG PIPELINES • 50,000+ DOCS • GEMINI & GROQ FAILOVER',
    statusTag: 'GENAI & RAG SYSTEMS',
  },
  {
    rollingPhrase: 'full-stack apps',
    specLine: 'NEXT.JS • GITHUB OAUTH • IDEMPOTENT WEBHOOK ENGINE',
    statusTag: 'FULL-STACK AUTOMATION',
  },
  {
    rollingPhrase: 'developer tools',
    specLine: 'AST STATIC ANALYSIS • BLAST RADIUS • PR CYCLE CHECKS',
    statusTag: 'SOFTWARE ARCHITECTURE',
  },
];

const DIGITS = '0123456789';
const ALPHANUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function Hero({
  reveal,
  copiedKey,
  onCopy,
  onNavigate,
  onOpenProject,
}: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageTiltRef = useRef<HTMLDivElement>(null);
  const stageContentRef = useRef<HTMLDivElement>(null);
  const specRef = useRef<HTMLSpanElement>(null);
  const rowProgressRef = useRef<HTMLDivElement>(null);
  const hasPlayedIntroRef = useRef(false);
  const [activeWorkIdx, setActiveWorkIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [fieldMode, setFieldMode] = useState<FieldMode>('liquid');

  // Calm, smooth 6.2s synchronized cadence across headline, spec line, and live stage
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setActiveWorkIdx((prev) => (prev + 1) % PROJECTS.length);
    }, 6200);
    return () => clearInterval(id);
  }, [paused]);

  useEffect(() => {
    const bar = rowProgressRef.current;
    if (!bar) return;
    gsap.killTweensOf(bar);
    if (paused) {
      gsap.set(bar, { scaleX: 1 });
      return;
    }
    gsap.fromTo(
      bar,
      { scaleX: 0 },
      { scaleX: 1, duration: 6.15, ease: 'none' }
    );
  }, [activeWorkIdx, paused]);

  // Smooth Number-to-Alphabet GSAP decode on the spec strip synced with RollingText
  useEffect(() => {
    const el = specRef.current;
    if (!el) return;
    const target = SYNC_STATES[activeWorkIdx].specLine;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !hasPlayedIntroRef.current) {
      el.textContent = target;
      return;
    }

    const state = { p: 0 };
    let lastTick = 0;

    const tween = gsap.to(state, {
      p: 1,
      duration: 1.15,
      ease: 'power2.inOut',
      onUpdate: () => {
        const now = performance.now();
        if (now - lastTick < 48 && state.p < 0.99) return;
        lastTick = now;

        const locked = Math.floor(state.p * target.length);
        el.textContent = target
          .split('')
          .map((c, idx) => {
            if (c === ' ' || c === '•' || c === '.' || c === '&' || c === '+') return c;
            if (idx < locked) return target[idx];
            if (state.p < 0.45) return DIGITS[Math.floor(Math.random() * DIGITS.length)];
            return ALPHANUM[Math.floor(Math.random() * ALPHANUM.length)];
          })
          .join('');
      },
      onComplete: () => {
        el.textContent = target;
      },
    });

    return () => {
      tween.kill();
    };
  }, [activeWorkIdx]);

  useLayoutEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || hasPlayedIntroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.set(['.hero-meta', '.hero-title-line', '.hero-work-row', '.hero-footer-strip'], {
        y: 16,
        opacity: 0,
      });
      gsap.set(stageTiltRef.current, { y: 20, opacity: 0, scale: 0.97 });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!reveal || hasPlayedIntroRef.current) return;
    hasPlayedIntroRef.current = true;

    gsap.registerPlugin(ScrollTrigger);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      tl.to('.hero-meta', { y: 0, opacity: 1, duration: 0.6 })
        .to(
          '.hero-title-line',
          { y: 0, opacity: 1, duration: 0.85, stagger: 0.09 },
          '-=0.45'
        )
        .to(
          '.hero-work-row',
          { y: 0, opacity: 1, duration: 0.65, stagger: 0.07 },
          '-=0.6'
        )
        .to(
          stageTiltRef.current,
          { y: 0, opacity: 1, scale: 1, duration: 0.8 },
          '-=0.65'
        )
        .to(
          '.hero-footer-strip',
          { y: 0, opacity: 1, duration: 0.6 },
          '-=0.55'
        );

      gsap.to('.hero-parallax-wrap', {
        yPercent: -5,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reveal]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !stageContentRef.current || !hasPlayedIntroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stageContentRef.current,
        { opacity: 0.35, y: 10 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }
      );
    }, stageContentRef);

    return () => ctx.revert();
  }, [activeWorkIdx]);

  useEffect(() => {
    const el = stageTiltRef.current;
    if (!el) return;
    const isFine = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFine || prefersReduced) return;

    const rx = gsap.quickTo(el, 'rotateX', { duration: 0.45, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotateY', { duration: 0.45, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      rx(-py * 5);
      ry(px * 6);
    };

    const onLeave = () => {
      rx(0);
      ry(0);
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const externalProfiles = SOCIAL_LINKS.filter((s) => s.external);
  const featured = PROJECTS[activeWorkIdx];
  const syncState = SYNC_STATES[activeWorkIdx];

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[calc(100vh-76px)] flex flex-col justify-between pt-20 pb-6 sm:pt-24 sm:pb-8 overflow-hidden bg-[#09090b]"
    >
      {/* Clean 3D Spatial Wave Dot-Matrix Background */}
      <InteractiveHeroField mode={fieldMode} syncKey={activeWorkIdx} />

      <div className="hero-parallax-wrap relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 flex-1 flex flex-col justify-between gap-6 will-change-transform">
        {/* Top Metadata + Interactive Wave Mode Controls */}
        <div className="hero-meta flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#928f88]">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-[#dc2626] animate-pulse" />
            <span className="text-[#f3f0e8]">Palash Pathare — {syncState.statusTag}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden sm:inline text-[#928f88]">Liquid Silk:</span>
            {(['liquid', 'vortex', 'ripple'] as FieldMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setFieldMode(m)}
                data-cursor="MODE"
                className={`border px-2 py-0.5 text-[10px] uppercase transition-colors ${
                  fieldMode === m
                    ? 'border-[#dc2626] bg-[#dc2626] text-[#f3f0e8] font-bold'
                    : 'border-white/15 text-[#928f88] hover:text-[#f3f0e8]'
                }`}
              >
                {m}
              </button>
            ))}
            <span className="hidden md:inline text-white/25 pl-1">/</span>
            <span className="hidden md:inline text-[#ef4444]">Move or Click to Stir Silk</span>
          </div>
        </div>

        {/* Center Front-Load Composition with Smooth Number-to-Alphabet Rolling Headline */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center my-auto py-1">
          <div className="lg:col-span-6 space-y-5 min-w-0">
            <div>
              <h1 className="font-display font-extrabold uppercase tracking-[-0.03em] leading-[1.06] text-[#f3f0e8] text-[clamp(1.95rem,3.3vw,3.3rem)]">
                <span className="hero-title-line block">Engineering</span>
                <span className="hero-title-line block">
                  <RollingText
                    words={SYNC_STATES.map((s) => s.rollingPhrase)}
                    activeIndex={activeWorkIdx}
                    onCycle={() => {
                      setPaused(true);
                      setActiveWorkIdx((prev) => (prev + 1) % PROJECTS.length);
                    }}
                    className="font-serif-italic font-normal lowercase text-[#ef4444] text-[1.18em] leading-[1.05] pr-2"
                  />
                </span>
                <span className="hero-title-line block">built to ship.</span>
              </h1>

              {/* Synchronized Field Spec Strip */}
              <div className="hero-meta mt-3 flex items-center gap-2 border-l-2 border-[#dc2626] pl-3 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#ef4444]">
                <span ref={specRef}>{syncState.specLine}</span>
              </div>
            </div>

            {/* Interactive Best Works Selector with Calm Progress Bar */}
            <div
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              className="divide-y divide-white/10 border-y border-white/10"
            >
              {PROJECTS.map((project, idx) => {
                const isSelected = idx === activeWorkIdx;
                return (
                  <div
                    key={project.id}
                    className={`hero-work-row relative group flex items-center justify-between gap-4 py-3 px-2.5 transition-colors ${
                      isSelected ? 'bg-white/[0.06]' : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    {isSelected && (
                      <div
                        ref={rowProgressRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] origin-left bg-[#dc2626]"
                      />
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setPaused(true);
                        setActiveWorkIdx(idx);
                      }}
                      onMouseEnter={() => setActiveWorkIdx(idx)}
                      data-cursor="SYNC"
                      className="flex items-center gap-3.5 text-left flex-1 min-w-0"
                    >
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full transition-transform ${
                          isSelected ? 'bg-[#ef4444] scale-125' : 'bg-white/25'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="font-display text-lg font-bold tracking-tight text-[#f3f0e8] truncate">
                          <ScrambleText text={project.title} />
                        </div>
                        <div className="font-mono-tech text-[11px] text-[#928f88] truncate">
                          {project.subtitle} • {project.metrics[0].value}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenProject(project)}
                        data-cursor="LAB"
                        className="border border-white/15 px-2.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#f3f0e8] hover:border-[#dc2626] hover:text-[#ef4444] transition-colors"
                      >
                        Preview
                      </button>
                      <a
                        href={project.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor={project.link.kind === 'github' ? 'REPO' : 'LIVE'}
                        aria-label={`Open ${project.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center bg-[#dc2626] text-[#f3f0e8] hover:bg-[#ef4444] transition-colors"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <LiquidButton
                onClick={() => onNavigate('#projects')}
                variant="crimson"
                cursorLabel="SCROLL"
              >
                <span>Full Exhibition</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </LiquidButton>

              <LiquidButton
                href={PROFILE.resumePath}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline"
                cursorLabel="PDF"
              >
                <span>Resume PDF</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </LiquidButton>
            </div>
          </div>

          {/* Right Column: Live 3D Tilt Interactive Canvas Stage */}
          <div className="lg:col-span-6 min-w-0" style={{ perspective: '1100px' }}>
            <div
              ref={stageTiltRef}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              className="relative border border-white/15 bg-[#0b0b0f]/95 p-4 sm:p-5 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.95)] overflow-hidden will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="relative z-10 flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10">
                <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em]">
                  <span className="h-2 w-2 rounded-full bg-[#dc2626] animate-pulse" />
                  <span className="text-[#ef4444]">Synchronized Live Stage</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenProject(featured)}
                    data-cursor="EXPAND"
                    className="inline-flex items-center gap-1.5 border border-white/15 px-2.5 py-1 font-mono-tech text-[10px] uppercase text-[#f3f0e8] hover:border-[#dc2626] transition-colors"
                  >
                    <Maximize2 className="h-3 w-3 text-[#ef4444]" />
                    <span>Expand</span>
                  </button>
                  <a
                    href={featured.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="OPEN"
                    className="inline-flex items-center gap-1 bg-[#dc2626] px-2.5 py-1 font-mono-tech text-[10px] font-bold uppercase text-[#f3f0e8] hover:bg-[#ef4444]"
                  >
                    <span>{featured.link.kind === 'github' ? 'GitHub' : 'Live Demo'}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div ref={stageContentRef} className="relative z-10 space-y-3">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#f3f0e8]">
                  {featured.title}{' '}
                  <span className="font-serif-italic font-normal text-[#ef4444]">
                    — {featured.subtitle}
                  </span>
                </h2>

                <ProjectVisualizer projectId={featured.id} />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Verified Links Bar */}
        <div className="hero-footer-strip grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 border-t border-white/10 pt-4 font-mono-tech text-xs">
          {externalProfiles.map((link) => (
            <a
              key={link.id}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="OPEN"
              className="group flex items-center justify-between text-[#b7b4ad] hover:text-[#f3f0e8] transition-colors"
            >
              <span>{link.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#ef4444] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          ))}

          <button
            type="button"
            onClick={() => onCopy('Email', PROFILE.email)}
            data-cursor="COPY"
            className="group flex items-center justify-between text-left text-[#b7b4ad] hover:text-[#f3f0e8] transition-colors"
          >
            <span className="truncate pr-2">{PROFILE.email}</span>
            {copiedKey === 'Email' ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-[#ef4444]" />
            ) : (
              <Copy className="h-3.5 w-3.5 shrink-0 opacity-60 group-hover:opacity-100" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onCopy('Phone', PROFILE.phone)}
            data-cursor="COPY"
            className="group flex items-center justify-between text-left text-[#b7b4ad] hover:text-[#f3f0e8] transition-colors"
          >
            <span>{PROFILE.phone}</span>
            {copiedKey === 'Phone' ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-[#ef4444]" />
            ) : (
              <Copy className="h-3.5 w-3.5 shrink-0 opacity-60 group-hover:opacity-100" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
