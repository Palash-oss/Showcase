import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Command, Menu, X } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE } from '../data/resume';
import { Magnetic } from './Magnetic';
import { ScrambleText } from './ScrambleText';

interface NavbarProps {
  onNavigate: (target: string) => void;
  onOpenCommand: () => void;
}

const NAV_ITEMS = [
  { label: 'Works', target: '#projects' },
  { label: 'About', target: '#about' },
  { label: 'Stack', target: '#skills' },
  { label: 'Honors', target: '#credentials' },
  { label: 'Contact', target: '#contact' },
];

export function Navbar({ onNavigate, onOpenCommand }: NavbarProps) {
  const progressRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.1,
          },
        });
      }
    });

    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      ctx.revert();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleLinkClick = (target: string) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <div className="h-[2px] w-full bg-white/[0.06]">
        <div
          ref={progressRef}
          className="h-full w-full origin-left scale-x-0 bg-[#dc2626]"
        />
      </div>

      <div
        className={`transition-colors duration-300 ${
          scrolled
            ? 'bg-[#09090b]/95 border-b border-white/[0.1]'
            : 'bg-transparent'
        }`}
      >
        <nav
          aria-label="Primary Navigation"
          className="mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12 py-4"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('#hero')}
            data-cursor="HOME"
            className="group flex items-center gap-2.5 text-left"
          >
            <span className="h-2 w-2 rounded-full bg-[#dc2626] transition-transform group-hover:scale-150" />
            <ScrambleText
              text="Palash Pathare"
              className="font-mono-tech text-xs tracking-[0.18em] uppercase text-[#f3f0e8]"
            />
          </button>

          <div className="hidden md:flex items-center gap-8">
            {NAV_ITEMS.map((item) => (
              <Magnetic key={item.target} strength={0.2}>
                <button
                  type="button"
                  onClick={() => handleLinkClick(item.target)}
                  data-cursor="GO"
                  className="relative font-mono-tech text-xs uppercase tracking-[0.16em] text-[#f3f0e8]/75 hover:text-[#f3f0e8] transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-[#dc2626] hover:after:w-full after:transition-all after:duration-300"
                >
                  <ScrambleText text={item.label} />
                </button>
              </Magnetic>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenCommand}
              data-cursor="CMD"
              className="hidden sm:inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-[0.14em] text-[#928f88] hover:text-[#f3f0e8] transition-colors"
            >
              <Command className="h-3.5 w-3.5 text-[#ef4444]" />
              <span>K</span>
            </button>

            <Magnetic strength={0.2}>
              <a
                href={PROFILE.resumePath}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="PDF"
                className="inline-flex items-center gap-1.5 border border-[#f3f0e8]/25 px-3.5 py-1.5 font-mono-tech text-xs uppercase tracking-[0.14em] text-[#f3f0e8] hover:bg-[#dc2626] hover:border-[#dc2626] transition-all"
              >
                <span>Resume</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </Magnetic>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileOpen((p) => !p)}
              className="inline-flex md:hidden text-[#f3f0e8]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#09090b] px-5 py-6 space-y-4">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => handleLinkClick(item.target)}
                className="flex w-full items-center justify-between border-b border-white/[0.08] pb-3 font-display text-2xl font-bold text-[#f3f0e8]"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="h-5 w-5 text-[#fb3758]" />
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
