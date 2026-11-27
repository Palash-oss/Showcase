import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CERTIFICATIONS } from '../data/resume';
import { ScrambleText } from './ScrambleText';

export function CertificationsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.cert-ledger-row', {
        y: 22,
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

  return (
    <section
      id="credentials"
      ref={sectionRef}
      className="relative bg-[#09090b] text-[#f3f0e8] py-24 sm:py-32 px-5 sm:px-8 lg:px-12 border-t border-white/10"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-6">
          <div>
            <div className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#ef4444]">
              Honors &amp; Credentials
            </div>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[-0.03em]">
              Verified <span className="font-serif-italic font-normal lowercase text-[#ef4444]">recognition</span>
            </h2>
          </div>
          <p className="font-mono-tech text-xs text-[#928f88]">
            Cloud Architecture, Database Engineering, Backend &amp; Hackathon Milestones.
          </p>
        </div>

        <div className="divide-y divide-white/10 border-b border-white/10">
          {CERTIFICATIONS.map((cert) => (
            <div
              key={cert.id}
              className="cert-ledger-row group relative overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center gap-4 px-3 sm:px-5 py-7 transition-colors duration-300"
            >
              {/* Animated sliding crimson curtain sweep on hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-[101%] bg-[#dc2626] transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0"
              />

              <div className="relative z-10 md:col-span-2 font-mono-tech text-xs uppercase tracking-[0.16em] text-[#928f88] group-hover:text-[#f3f0e8] transition-colors">
                {cert.date}
              </div>

              <div className="relative z-10 md:col-span-6">
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight transition-transform duration-300 group-hover:translate-x-2">
                  <ScrambleText text={cert.title} />
                </h3>
              </div>

              <div className="relative z-10 md:col-span-3 font-mono-tech text-xs uppercase tracking-wider text-[#b7b4ad] group-hover:text-[#f3f0e8] transition-colors">
                {cert.issuer}
              </div>

              <div className="relative z-10 md:col-span-1 flex md:justify-end items-center gap-2 font-mono-tech text-[10px] uppercase tracking-widest">
                <span className="border border-white/20 px-2 py-0.5 group-hover:border-[#f3f0e8] transition-colors">
                  {cert.badge}
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity hidden md:inline" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
