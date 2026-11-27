import { useCallback, useEffect, useRef, useState } from 'react';
import LocomotiveScroll from 'locomotive-scroll';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check } from 'lucide-react';
import { Project } from './data/resume';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MarqueeRibbon } from './components/MarqueeRibbon';
import { AboutEducation } from './components/AboutEducation';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsMatrix } from './components/SkillsMatrix';
import { CertificationsSection } from './components/CertificationsSection';
import { ContactFooter } from './components/ContactFooter';
import { ProjectDrawerModal } from './components/ProjectDrawerModal';
import { CommandPalette } from './components/CommandPalette';
import { FloatingDock } from './components/FloatingDock';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const scrollRef = useRef<LocomotiveScroll | null>(null);
  const [heroReveal, setHeroReveal] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const locomotive = new LocomotiveScroll({
      lenisOptions: {
        lerp: 0.1,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.4,
      },
      scrollCallback: () => {
        ScrollTrigger.update();
      },
    });

    scrollRef.current = locomotive;

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
        locomotive.resize();
      });
    }

    return () => {
      locomotive.destroy();
      scrollRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (activeProject || commandOpen) {
      scrollRef.current?.stop();
    } else {
      scrollRef.current?.start();
    }
  }, [activeProject, commandOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleRevealStart = useCallback(() => {
    setHeroReveal(true);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    ScrollTrigger.refresh();
  }, []);

  const handleNavigate = useCallback((target: string) => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo(target, {
        offset: -48,
        duration: 1.05,
      });
    } else {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleScrollTop = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleCopy = useCallback(async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      setToastMessage(`${label} copied: ${value}`);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === label ? null : prev));
        setToastMessage(null);
      }, 2400);
    } catch {
      setToastMessage(`Copy ${value}`);
      setTimeout(() => setToastMessage(null), 2400);
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-[#09090b] text-[#f3f0e8]">
      <Preloader
        onRevealStart={handleRevealStart}
        onComplete={handlePreloaderComplete}
      />
      <CustomCursor />
      <Navbar
        onNavigate={handleNavigate}
        onOpenCommand={() => setCommandOpen(true)}
      />

      <main>
        <Hero
          reveal={heroReveal}
          copiedKey={copiedKey}
          onCopy={handleCopy}
          onNavigate={handleNavigate}
          onOpenProject={setActiveProject}
        />
        <MarqueeRibbon />
        <ProjectsSection onOpenProject={setActiveProject} />
        <AboutEducation onOpenProject={setActiveProject} />
        <SkillsMatrix onOpenProject={setActiveProject} />
        <CertificationsSection />
      </main>

      <ContactFooter
        copiedKey={copiedKey}
        onCopy={handleCopy}
        onScrollTop={handleScrollTop}
        onOpenProject={setActiveProject}
      />

      <FloatingDock
        onOpenProject={setActiveProject}
        onOpenCommand={() => setCommandOpen(true)}
      />

      <ProjectDrawerModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={handleNavigate}
        onOpenProject={setActiveProject}
        onCopy={handleCopy}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-[95] flex items-center gap-2.5 border border-[#dc2626] bg-[#09090b] px-4 py-3 font-mono-tech text-xs text-[#f3f0e8] shadow-2xl"
        >
          <Check className="h-4 w-4 text-[#ef4444]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
