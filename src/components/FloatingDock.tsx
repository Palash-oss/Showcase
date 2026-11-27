import { useEffect, useState } from 'react';
import { Command, FileText } from 'lucide-react';
import { PROFILE, PROJECTS, Project } from '../data/resume';

interface FloatingDockProps {
  onOpenProject: (project: Project) => void;
  onOpenCommand: () => void;
}

export function FloatingDock({ onOpenProject, onOpenCommand }: FloatingDockProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      className={`fixed bottom-5 left-1/2 z-40 -translate-x-1/2 transition-all duration-300 ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-8 opacity-0 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-1 border border-white/20 bg-[#09090b]/95 px-2 py-1.5 shadow-2xl">
        {PROJECTS.map((project) => (
          <button
            key={project.id}
            type="button"
            onClick={() => onOpenProject(project)}
            data-cursor="CASE"
            className="px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[#f3f0e8] hover:bg-[#dc2626] transition-colors whitespace-nowrap"
          >
            {project.id === 'github-bot' ? 'GH Bot' : project.title}
          </button>
        ))}

        <div className="h-4 w-px bg-white/15 mx-1" />

        <button
          type="button"
          onClick={onOpenCommand}
          data-cursor="CMD"
          aria-label="Open command palette"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 font-mono-tech text-[11px] text-[#928f88] hover:text-[#f3f0e8]"
        >
          <Command className="h-3 w-3 text-[#ef4444]" />
          <span className="hidden sm:inline">K</span>
        </button>

        <a
          href={PROFILE.resumePath}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="PDF"
          className="inline-flex items-center gap-1 bg-[#dc2626] px-3 py-1.5 font-mono-tech text-[11px] font-bold uppercase text-[#f3f0e8] hover:bg-[#ef4444] transition-colors"
        >
          <FileText className="h-3 w-3" />
          <span className="hidden sm:inline">CV</span>
        </a>
      </div>
    </div>
  );
}
