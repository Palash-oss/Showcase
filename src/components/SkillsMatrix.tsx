import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, Project, SKILL_GROUPS, SkillGroup } from '../data/resume';

interface SkillsMatrixProps {
  onOpenProject: (project: Project) => void;
}

type FilterId = 'all' | SkillGroup['id'];

const FILTER_TABS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'languages', label: 'Languages' },
  { id: 'genai', label: 'GenAI & ML' },
  { id: 'fullstack', label: 'Full-Stack' },
  { id: 'tools', label: 'Tools' },
];

const SKILL_TO_PROJECT: Record<string, Project['id'][]> = {
  Python: ['vidya'],
  JavaScript: ['vidya', 'github-bot', 'codebase-xray'],
  SQL: ['github-bot'],
  LangChain: ['vidya'],
  'Retrieval-Augmented Generation (RAG)': ['vidya'],
  'LLM APIs (Gemini, Groq)': ['vidya'],
  Pinecone: ['vidya'],
  'Vector Search': ['vidya'],
  React: ['vidya', 'codebase-xray'],
  'Next.js': ['github-bot'],
  'Node.js': ['codebase-xray'],
  Express: ['codebase-xray'],
  FastAPI: ['vidya'],
  'REST APIs': ['vidya', 'github-bot', 'codebase-xray'],
  PostgreSQL: ['github-bot'],
  Prisma: ['github-bot'],
  Firebase: ['vidya'],
  'GitHub Actions': ['codebase-xray'],
  'CI/CD': ['codebase-xray'],
  OAuth: ['github-bot'],
  Webhooks: ['github-bot'],
  Vercel: ['github-bot', 'codebase-xray'],
};

export function SkillsMatrix({ onOpenProject }: SkillsMatrixProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const ledgerRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<FilterId>('all');
  const [activeSkill, setActiveSkill] = useState<string>('Retrieval-Augmented Generation (RAG)');

  const totalSkills = SKILL_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
  const visibleGroups =
    filter === 'all' ? SKILL_GROUPS : SKILL_GROUPS.filter((g) => g.id === filter);

  const matchedProjects = (SKILL_TO_PROJECT[activeSkill] ?? [])
    .map((id) => PROJECTS.find((p) => p.id === id))
    .filter((p): p is Project => Boolean(p));

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.skill-row-reveal', {
        y: 20,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 86%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Crisp staggered chip wave when switching category filters
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !ledgerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.skill-chip-item',
        { y: 10, opacity: 0.4 },
        {
          y: 0,
          opacity: 1,
          duration: 0.36,
          stagger: 0.015,
          ease: 'power2.out',
        }
      );
    }, ledgerRef);

    return () => ctx.revert();
  }, [filter]);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative bg-[#ece8df] text-[#09090b] border-t border-[#09090b]/15 py-24 sm:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#09090b]/15 pb-6">
          <div>
            <div className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#b91c1c] font-bold">
              Technical Specification ({totalSkills} Technologies)
            </div>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[-0.03em]">
              Engineering <span className="font-serif-italic font-normal lowercase text-[#b91c1c]">Arsenal</span>
            </h2>
          </div>

          <div role="tablist" aria-label="Filter skills" className="flex flex-wrap gap-2">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={filter === tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`border px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-wider transition-colors ${
                  filter === tab.id
                    ? 'border-[#09090b] bg-[#09090b] text-[#f3f0e8] font-semibold'
                    : 'border-[#09090b]/20 text-[#09090b]/75 hover:border-[#09090b] hover:text-[#09090b]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#09090b]/15 py-4">
          <div className="font-mono-tech text-xs">
            <span className="text-[#09090b]/60 uppercase tracking-wider mr-2">Focus:</span>
            <span className="font-bold text-[#b91c1c]">{activeSkill}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {matchedProjects.length > 0 ? (
              matchedProjects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenProject(p)}
                  data-cursor="OPEN"
                  className="inline-flex items-center gap-1.5 border border-[#09090b]/25 px-3 py-1 font-mono-tech text-[11px] uppercase tracking-wider hover:bg-[#b91c1c] hover:border-[#b91c1c] hover:text-[#f3f0e8] transition-colors"
                >
                  <span>Shipped in {p.title}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              ))
            ) : (
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#09090b]/60">
                Core CS &amp; Development Foundation
              </span>
            )}
          </div>
        </div>

        <div ref={ledgerRef} className="divide-y divide-[#09090b]/15 border-b border-[#09090b]/15">
          {visibleGroups.map((group) => (
            <div
              key={group.id}
              className="skill-row-reveal grid grid-cols-1 lg:grid-cols-12 gap-6 py-10 items-start"
            >
              <div className="lg:col-span-4 space-y-2">
                <div className="font-mono-tech text-xs text-[#b91c1c] font-bold">
                  {group.tag}
                </div>
                <h3 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                  {group.label}
                </h3>
                <p className="text-sm text-[#09090b]/75 max-w-sm">{group.description}</p>
              </div>

              <div className="lg:col-span-8 flex flex-wrap gap-2.5">
                {group.items.map((item) => {
                  const isActive = activeSkill === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onMouseEnter={() => setActiveSkill(item)}
                      onClick={() => setActiveSkill(item)}
                      className={`skill-chip-item border px-4 py-2 font-mono-tech text-xs transition-all ${
                        isActive
                          ? 'border-[#b91c1c] bg-[#b91c1c] text-[#f3f0e8] font-bold'
                          : 'border-[#09090b]/20 bg-transparent text-[#09090b] hover:border-[#09090b] hover:bg-[#09090b] hover:text-[#f3f0e8]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
