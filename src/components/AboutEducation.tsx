import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, FileText, Terminal } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE, PROJECTS, Project } from '../data/resume';

interface AboutEducationProps {
  onOpenProject: (project: Project) => void;
}

const ARCHITECTURE_PILLARS = [
  {
    title: 'Generative AI & RAG Meshes',
    projectId: 'vidya' as const,
    detail: 'Pinecone vector retrieval over 50K+ docs, Gemini ↔ Groq failover, COMPASS knowledge graphs & PaddleOCR.',
    badge: '50,000+ Docs',
  },
  {
    title: 'Event-Driven Automation',
    projectId: 'github-bot' as const,
    detail: 'GitHub OAuth repo hooks, HMAC signature checks, delivery-ID idempotency & automated retry sweeps.',
    badge: 'HMAC + ID Check',
  },
  {
    title: 'AST & Code Intelligence',
    projectId: 'codebase-xray' as const,
    detail: 'Static AST parsing, blast-radius simulation, 1-click env fixes, Mermaid export & circular-dep PR gates.',
    badge: 'AST Impact Graph',
  },
];

export function AboutEducation({ onOpenProject }: AboutEducationProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const floatPreviewRef = useRef<HTMLDivElement>(null);
  const floatTitleRef = useRef<HTMLDivElement>(null);
  const floatSubRef = useRef<HTMLDivElement>(null);
  const [cgpaDisplay, setCgpaDisplay] = useState<number>(PROFILE.education.cgpa);
  const [showJson, setShowJson] = useState(false);

  const leadWords = PROFILE.editorialLead.split(' ');
  const circumference = 2 * Math.PI * 38;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.summary-word',
        { opacity: 0.65 },
        {
          opacity: 1,
          stagger: 0.03,
          ease: 'none',
          scrollTrigger: {
            trigger: '.summary-scrub-block',
            start: 'top 85%',
            end: 'bottom 62%',
            scrub: 0.4,
          },
        }
      );

      gsap.from('.stone-rule', {
        scaleX: 0,
        duration: 0.8,
        ease: 'expo.out',
        stagger: 0.1,
        immediateRender: false,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 84%',
          once: true,
        },
      });

      const targetOffset = circumference * (1 - PROFILE.education.cgpa / PROFILE.education.cgpaScale);
      if (ringRef.current) {
        gsap.fromTo(
          ringRef.current,
          { strokeDashoffset: circumference },
          {
            strokeDashoffset: targetOffset,
            duration: 1.25,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: '.edu-spec-block',
              start: 'top 86%',
              once: true,
            },
          }
        );
      }

      const countObj = { val: 7.0 };
      gsap.to(countObj, {
        val: PROFILE.education.cgpa,
        duration: 1.0,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.edu-spec-block',
          start: 'top 86%',
          once: true,
        },
        onUpdate: () => setCgpaDisplay(Number(countObj.val.toFixed(1))),
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [circumference]);

  const handleRowMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = floatPreviewRef.current;
    if (!el) return;
    gsap.to(el, {
      x: e.clientX + 20,
      y: e.clientY - 56,
      duration: 0.25,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleRowEnter = (title: string, badge: string) => {
    const el = floatPreviewRef.current;
    if (!el || !floatTitleRef.current || !floatSubRef.current) return;
    floatTitleRef.current.textContent = title;
    floatSubRef.current.textContent = badge;
    gsap.to(el, { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out' });
  };

  const handleRowLeave = () => {
    const el = floatPreviewRef.current;
    if (!el) return;
    gsap.to(el, { opacity: 0, scale: 0.9, duration: 0.2, ease: 'power2.in' });
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative bg-[#ece8df] text-[#09090b] py-24 sm:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div
        ref={floatPreviewRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none fixed top-0 left-0 z-[75] hidden lg:block bg-[#09090b] text-[#f3f0e8] border border-[#dc2626] px-4 py-3 shadow-2xl will-change-transform"
      >
        <div ref={floatSubRef} className="font-mono-tech text-[10px] uppercase tracking-wider text-[#ef4444]" />
        <div ref={floatTitleRef} className="font-display text-sm font-bold mt-0.5" />
      </div>

      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 font-mono-tech text-xs uppercase tracking-[0.2em]">
          <span className="text-[#b91c1c] font-bold">Engineering Lens</span>
          <span className="text-[#09090b]/70">Philosophy &amp; Education</span>
        </div>
        <div className="stone-rule h-px w-full origin-left bg-[#09090b]/15" />

        <div className="summary-scrub-block py-14 sm:py-20">
          <p className="font-display text-3xl sm:text-5xl lg:text-[3.2rem] font-extrabold leading-[1.15] tracking-[-0.03em] max-w-6xl">
            {leadWords.map((word, i) => (
              <span key={`${word}-${i}`} className="summary-word inline-block mr-[0.26em]">
                {word}
              </span>
            ))}
          </p>
        </div>
        <div className="stone-rule h-px w-full origin-left bg-[#09090b]/15" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-14 items-start">
          <div className="edu-spec-block lg:col-span-5 space-y-6">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#09090b]/65">
              Academic Foundation
            </div>

            <div className="space-y-2">
              <div className="font-mono-tech text-xs text-[#b91c1c] font-bold">
                {PROFILE.education.period}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                {PROFILE.education.institution}
              </h3>
              <p className="text-base text-[#09090b]/80">{PROFILE.education.degree}</p>
            </div>

            {/* Animated SVG Ring + Counter */}
            <div className="flex items-center gap-6 border-t border-[#09090b]/15 pt-6">
              <div className="relative h-24 w-24 shrink-0">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 92 92">
                  <circle
                    cx="46"
                    cy="46"
                    r="38"
                    fill="none"
                    stroke="rgba(9,9,11,0.12)"
                    strokeWidth="6"
                  />
                  <circle
                    ref={ringRef}
                    cx="46"
                    cy="46"
                    r="38"
                    fill="none"
                    stroke="#b91c1c"
                    strokeWidth="6"
                    strokeLinecap="butt"
                    strokeDasharray={circumference}
                    strokeDashoffset={
                      circumference * (1 - PROFILE.education.cgpa / PROFILE.education.cgpaScale)
                    }
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-display text-2xl font-extrabold tabular-nums">
                  {cgpaDisplay.toFixed(1)}
                </div>
              </div>

              <div className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#09090b]/70">
                <div>/ {PROFILE.education.cgpaScale}.0 CGPA</div>
                <div className="text-[#b91c1c] font-bold mt-1">Computer Engineering</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href={PROFILE.resumePath}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="PDF"
                className="inline-flex items-center gap-2 bg-[#09090b] text-[#f3f0e8] px-5 py-3 font-mono-tech text-xs uppercase tracking-[0.14em] hover:bg-[#b91c1c] transition-colors"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Full Resume PDF</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setShowJson((p) => !p)}
                data-cursor="JSON"
                className="inline-flex items-center gap-2 border border-[#09090b]/25 px-4 py-3 font-mono-tech text-xs uppercase tracking-[0.14em] hover:border-[#b91c1c] transition-colors"
              >
                <Terminal className="h-3.5 w-3.5 text-[#b91c1c]" />
                <span>{showJson ? 'Hide Manifest' : 'Manifest JSON'}</span>
              </button>
            </div>

            {showJson && (
              <pre className="mt-4 bg-[#09090b] text-[#f3f0e8] p-5 font-mono-tech text-xs leading-relaxed overflow-x-auto">
{`{
  "builder": "Palash Pathare",
  "focus": ["RAG Systems", "AST Code Intelligence", "Webhook Engines"],
  "degree": "B.E. Computer Engineering (2023-2027)",
  "cgpa": "8.4 / 10"
}`}
              </pre>
            )}
          </div>

          <div className="lg:col-span-7 space-y-2">
            <div className="mb-4 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#09090b]/65">
              Core Domains (Hover / Click to Inspect Build)
            </div>

            <div
              onMouseMove={handleRowMove}
              onMouseLeave={handleRowLeave}
              className="divide-y divide-[#09090b]/15 border-y border-[#09090b]/15"
            >
              {ARCHITECTURE_PILLARS.map((pillar) => {
                const project = PROJECTS.find((p) => p.id === pillar.projectId);
                return (
                  <button
                    key={pillar.title}
                    type="button"
                    onMouseEnter={() => handleRowEnter(project?.title ?? pillar.title, pillar.badge)}
                    onClick={() => project && onOpenProject(project)}
                    data-cursor="INSPECT"
                    className="group flex w-full flex-col sm:flex-row sm:items-center justify-between gap-4 py-6 text-left transition-colors hover:bg-[#09090b]/[0.04] px-2 sm:px-4"
                  >
                    <div className="space-y-1.5 max-w-xl">
                      <div className="flex items-center gap-3">
                        <span className="h-2 w-2 rounded-full bg-[#b91c1c] transition-transform group-hover:scale-150" />
                        <h4 className="font-display text-xl sm:text-2xl font-bold group-hover:translate-x-2 transition-transform duration-300">
                          {pillar.title}
                        </h4>
                      </div>
                      <p className="text-sm leading-relaxed text-[#09090b]/80">{pillar.detail}</p>
                    </div>

                    <div className="inline-flex shrink-0 items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-[#09090b]/80 group-hover:text-[#b91c1c] font-semibold">
                      <span>{project?.title}</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
