import { useEffect, useRef } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, FileText } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE, PROJECTS, Project, SOCIAL_LINKS } from '../data/resume';
import { Magnetic } from './Magnetic';
import { ScrambleText } from './ScrambleText';

interface ContactFooterProps {
  copiedKey: string | null;
  onCopy: (label: string, value: string) => void;
  onScrollTop: () => void;
  onOpenProject: (project: Project) => void;
}

export function ContactFooter({
  copiedKey,
  onCopy,
  onScrollTop,
  onOpenProject,
}: ContactFooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !bannerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bannerRef.current,
        { xPercent: -4 },
        {
          xPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: 0.6,
          },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const networkLinks = SOCIAL_LINKS.filter((s) => s.external);

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative bg-[#09090b] text-[#f3f0e8] border-t border-white/15 pt-20 pb-24 px-5 sm:px-8 lg:px-12 overflow-hidden"
    >
      {/* Scrubbed Kinetic Background Banner */}
      <div
        ref={bannerRef}
        aria-hidden="true"
        className="pointer-events-none mb-12 whitespace-nowrap font-display text-[clamp(2.4rem,6vw,5.4rem)] font-extrabold uppercase tracking-tight text-white/[0.04] select-none will-change-transform"
      >
        VECTOR TOPOGRAPHY • CRYPTOGRAPHIC WEBHOOKS • AST INTELLIGENCE • VECTOR TOPOGRAPHY
      </div>

      <div className="mx-auto max-w-[1440px] space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end border-b border-white/15 pb-16">
          <div className="lg:col-span-9 space-y-5">
            <div className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#ef4444]">
              Let’s Build Something Real
            </div>
            <h2 className="font-display font-extrabold uppercase tracking-[-0.04em] leading-[0.94] text-[clamp(2.6rem,7vw,6.2rem)]">
              Shipping{' '}
              <span className="font-serif-italic font-normal lowercase text-[#ef4444]">
                intelligent
              </span>
              <br />
              software together.
            </h2>
          </div>

          <div className="lg:col-span-3 flex lg:justify-end">
            <Magnetic strength={0.32}>
              <a
                href={PROFILE.emailHref}
                data-cursor="EMAIL"
                className="group relative flex h-40 w-40 sm:h-48 sm:w-48 flex-col items-center justify-center rounded-full bg-[#dc2626] text-[#f3f0e8] hover:bg-[#f3f0e8] hover:text-[#09090b] transition-colors"
              >
                <svg
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full animate-spin-slow p-1.5 opacity-60"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="46"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.7"
                    strokeDasharray="4 4"
                  />
                </svg>
                <span className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wider">
                  <ScrambleText text="Get In Touch" />
                </span>
                <ArrowUpRight className="mt-1 h-5 w-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </a>
            </Magnetic>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 border-b border-white/15 pb-12 font-mono-tech text-xs">
          <div className="space-y-4">
            <div className="uppercase tracking-[0.2em] text-[#928f88]">Direct Contact</div>
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <a href={PROFILE.emailHref} className="hover:text-[#ef4444] transition-colors truncate pr-2">
                  {PROFILE.email}
                </a>
                <button
                  type="button"
                  onClick={() => onCopy('Email', PROFILE.email)}
                  aria-label="Copy email"
                  className="text-[#928f88] hover:text-[#ef4444]"
                >
                  {copiedKey === 'Email' ? <Check className="h-3.5 w-3.5 text-[#ef4444]" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>

              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <a href={PROFILE.phoneHref} className="hover:text-[#ef4444] transition-colors">
                  {PROFILE.phone}
                </a>
                <button
                  type="button"
                  onClick={() => onCopy('Phone', PROFILE.phone)}
                  aria-label="Copy phone"
                  className="text-[#928f88] hover:text-[#ef4444]"
                >
                  {copiedKey === 'Phone' ? <Check className="h-3.5 w-3.5 text-[#ef4444]" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>

              <a
                href={PROFILE.resumePath}
                download="Palash_Pathare_Resume.pdf"
                className="inline-flex items-center gap-2 pt-2 text-[#ef4444] hover:underline uppercase tracking-wider"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Download Resume PDF</span>
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <div className="uppercase tracking-[0.2em] text-[#928f88]">Verified Profiles</div>
            <div className="space-y-2.5">
              {networkLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="OPEN"
                  className="group flex items-center justify-between border-b border-white/10 pb-2 text-[#f3f0e8] hover:text-[#ef4444] transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#928f88] group-hover:text-[#ef4444]" />
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="uppercase tracking-[0.2em] text-[#928f88]">Featured Systems</div>
            <div className="space-y-2.5">
              {PROJECTS.map((project) => (
                <div
                  key={project.id}
                  className="flex items-center justify-between border-b border-white/10 pb-2"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProject(project)}
                    className="text-left hover:text-[#ef4444] transition-colors truncate pr-2"
                  >
                    {project.title}
                  </button>
                  <a
                    href={project.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${project.title}`}
                    data-cursor={project.link.kind === 'github' ? 'REPO' : 'DEMO'}
                    className="text-[#928f88] hover:text-[#ef4444]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-tech text-xs text-[#928f88]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[#f3f0e8]">© {new Date().getFullYear()} Palash Pathare</span>
            <span>/</span>
            <span>Full-Stack &amp; Generative AI</span>
          </div>

          <Magnetic strength={0.25}>
            <button
              type="button"
              onClick={onScrollTop}
              data-cursor="TOP"
              className="inline-flex items-center gap-2 border border-white/20 px-4 py-2 uppercase tracking-wider text-[#f3f0e8] hover:border-[#dc2626] hover:text-[#ef4444] transition-colors"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </Magnetic>
        </div>
      </div>
    </footer>
  );
}
