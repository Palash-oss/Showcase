import { useEffect, useRef } from 'react';
import { ArrowUpRight, ExternalLink, Maximize2 } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, Project } from '../data/resume';
import { GitHubIcon } from './BrandIcons';
import { LiquidButton } from './LiquidButton';
import { ProjectVisualizer } from './ProjectVisualizer';
import { ScrambleText } from './ScrambleText';

interface ProjectsSectionProps {
  onOpenProject: (project: Project) => void;
}

export function ProjectsSection({ onOpenProject }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.project-spread-inner').forEach((card) => {
        gsap.fromTo(
          card,
          { rotateX: 6, scale: 0.96, y: 24 },
          {
            rotateX: 0,
            scale: 1,
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top 92%',
              end: 'top 42%',
              scrub: 0.45,
            },
          }
        );

        const stackChips = card.querySelectorAll('.stack-chip');
        gsap.from(stackChips, {
          y: 12,
          duration: 0.45,
          stagger: 0.04,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: card,
            start: 'top 78%',
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const jumpToProject = (id: string) => {
    const el = document.getElementById(`work-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative bg-[#09090b] text-[#f3f0e8] border-t border-white/10"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-20 pb-8 border-b border-white/10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#ef4444]">
              Selected Works
            </div>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.03em] text-[#f3f0e8]">
              Flagship <span className="font-serif-italic font-normal lowercase text-[#ef4444]">systems</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-mono-tech text-xs uppercase tracking-[0.16em]">
            {PROJECTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => jumpToProject(p.id)}
                data-cursor="JUMP"
                className="text-[#928f88] hover:text-[#ef4444] transition-colors"
              >
                <ScrambleText text={p.title} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="divide-y divide-white/10" style={{ perspective: '1200px' }}>
        {PROJECTS.map((project) => (
          <article
            id={`work-${project.id}`}
            key={project.id}
            className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24"
          >
            <div className="project-spread-inner grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center will-change-transform">
              <div className="lg:col-span-6 space-y-6">
                <div className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#ef4444]">
                  {project.category}
                </div>

                <div>
                  <h3 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.03em] leading-[1.04] text-[#f3f0e8]">
                    <ScrambleText text={project.title} />
                  </h3>
                  <div className="mt-2 font-serif-italic text-2xl sm:text-3xl text-[#ef4444]">
                    {project.subtitle}
                  </div>
                </div>

                <p className="text-sm sm:text-base leading-relaxed text-[#b7b4ad]">
                  {project.tagline}
                </p>

                <ul className="divide-y divide-white/10 border-y border-white/10">
                  {project.highlights.map((bullet) => (
                    <li
                      key={bullet}
                      className="py-3 text-xs sm:text-sm leading-relaxed text-[#dcd8cf]"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em]">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="stack-chip border border-white/15 bg-white/[0.03] px-2.5 py-1 text-[#f3f0e8] hover:border-[#dc2626] transition-colors"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <LiquidButton
                    onClick={() => onOpenProject(project)}
                    variant="outline"
                    cursorLabel="OPEN"
                  >
                    <Maximize2 className="h-3.5 w-3.5 text-[#ef4444]" />
                    <span>Open Interactive Case Study</span>
                  </LiquidButton>

                  <LiquidButton
                    href={project.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="crimson"
                    cursorLabel={project.link.kind === 'github' ? 'REPO' : 'LIVE'}
                  >
                    {project.link.kind === 'github' ? (
                      <GitHubIcon className="h-3.5 w-3.5" />
                    ) : (
                      <ExternalLink className="h-3.5 w-3.5" />
                    )}
                    <span>{project.link.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </LiquidButton>
                </div>
              </div>

              <div className="lg:col-span-6 relative p-1">
                {/* Animated Architectural Corner Brackets */}
                <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[#dc2626]" />
                <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[#dc2626]" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[#dc2626]" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[#dc2626]" />

                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-px bg-white/10 border border-white/10">
                    {project.metrics.map((metric) => (
                      <div key={metric.label} className="bg-[#09090b] p-3.5">
                        <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#928f88]">
                          {metric.label}
                        </div>
                        <div className="mt-1 font-display text-xs sm:text-sm font-bold text-[#f3f0e8]">
                          {metric.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <ProjectVisualizer projectId={project.id} />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
