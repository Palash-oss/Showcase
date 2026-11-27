import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Code2, ExternalLink, Layers, MonitorPlay, X } from 'lucide-react';
import gsap from 'gsap';
import { Project } from '../data/resume';
import { GitHubIcon } from './BrandIcons';
import { ProjectVisualizer } from './ProjectVisualizer';

interface ProjectDrawerModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectDrawerModal({ project, onClose }: ProjectDrawerModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<'sandbox' | 'live' | 'specs'>('sandbox');

  useEffect(() => {
    if (!project) return;
    setTab('sandbox');

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    const ctx = gsap.context(() => {
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'power2.out' });
      gsap.fromTo(
        panelRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.38, ease: 'expo.out' }
      );
    });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      ctx.revert();
    };
  }, [project, onClose]);

  if (!project) return null;
  const isLive = project.link.kind === 'live';

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} interactive case study`}
      data-lenis-prevent
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 p-3 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="relative w-full max-w-5xl border border-white/20 bg-[#09090b] text-[#f3f0e8] shadow-2xl my-auto"
      >
        <div className="h-1 w-full bg-[#dc2626]" />

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 sm:px-8 py-5">
          <div>
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#ef4444]">
              {project.category}
            </div>
            <h3 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold uppercase">
              {project.title}{' '}
              <span className="font-serif-italic font-normal lowercase text-[#ef4444]">
                — {project.subtitle}
              </span>
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={project.link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#dc2626] px-4 py-2.5 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#f3f0e8] hover:bg-[#ef4444] transition-colors"
            >
              {isLive ? <ExternalLink className="h-3.5 w-3.5" /> : <GitHubIcon className="h-3.5 w-3.5" />}
              <span>{project.link.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="inline-flex h-10 w-10 items-center justify-center border border-white/20 text-[#f3f0e8] hover:border-[#dc2626] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 sm:px-8 py-3 bg-[#0d0d11]">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'sandbox', label: 'Interactive Pipeline', icon: Layers },
              { id: 'live', label: isLive ? 'Live App Preview' : 'Architecture Blueprint', icon: MonitorPlay },
              { id: 'specs', label: 'Architecture Notes', icon: Code2 },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as typeof tab)}
                  className={`inline-flex items-center gap-2 border px-3.5 py-2 font-mono-tech text-xs uppercase tracking-wider transition-colors ${
                    tab === item.id
                      ? 'border-[#dc2626] bg-[#dc2626] text-[#f3f0e8] font-bold'
                      : 'border-white/15 text-[#928f88] hover:text-[#f3f0e8]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#928f88]">
            ESC TO CLOSE
          </span>
        </div>

        <div className="p-6 sm:p-8 max-h-[70vh] overflow-y-auto space-y-6">
          {tab === 'sandbox' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/10 border border-white/10">
                {project.metrics.map((m) => (
                  <div key={m.label} className="bg-[#09090b] p-4">
                    <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#928f88]">
                      {m.label}
                    </div>
                    <div className="mt-1 font-display text-lg font-bold">{m.value}</div>
                  </div>
                ))}
              </div>
              <ProjectVisualizer projectId={project.id} />
            </div>
          )}

          {tab === 'live' && (
            <div className="space-y-4">
              {isLive ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border border-white/10 px-4 py-2.5 font-mono-tech text-xs">
                    <span className="text-[#928f88] truncate">
                      Endpoint: <span className="text-[#f3f0e8]">{project.link.href}</span>
                    </span>
                    <a
                      href={project.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#ef4444] hover:underline"
                    >
                      Open External <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                  <div className="h-[420px] w-full border border-white/15 bg-[#0d0d11]">
                    <iframe
                      title={`${project.title} live preview`}
                      src={project.link.href}
                      className="h-full w-full border-0"
                      loading="lazy"
                    />
                  </div>
                </>
              ) : (
                <pre className="overflow-x-auto border border-white/15 bg-[#0d0d11] p-5 font-mono-tech text-xs leading-relaxed text-[#d2cfc7]">
{`flowchart LR
  User[Student / Parent React RBAC UI] -->|Query / Handwritten Image| API[FastAPI Server]
  API -->|OCR| Paddle[PaddleOCR Handwriting Engine]
  API -->|Vector Retrieval| Pine[(Pinecone 50,000+ CBSE Docs)]
  API -->|Primary LLM| Gemini[Gemini API]
  Gemini -.->|Auto-Failover| Groq[Groq API]
  API --> COMPASS[COMPASS Knowledge Graph Mastery Sequencing]`}
                </pre>
              )}
            </div>
          )}

          {tab === 'specs' && (
            <div className="space-y-6">
              <p className="text-base leading-relaxed text-[#d2cfc7]">{project.tagline}</p>
              <ul className="divide-y divide-white/10 border-y border-white/10">
                {project.highlights.map((bullet) => (
                  <li key={bullet} className="py-4 text-sm leading-relaxed text-[#f3f0e8]">
                    {bullet}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="border border-white/15 px-3 py-1.5 font-mono-tech text-xs uppercase text-[#f3f0e8]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
