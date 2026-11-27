import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Copy, FileText, Layers, Search, Sparkles, X } from 'lucide-react';
import gsap from 'gsap';
import { PROFILE, PROJECTS, Project, SOCIAL_LINKS } from '../data/resume';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (target: string) => void;
  onOpenProject: (project: Project) => void;
  onCopy: (label: string, value: string) => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onOpenProject,
  onCopy,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setTimeout(() => inputRef.current?.focus(), 40);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    const ctx = gsap.context(() => {
      gsap.fromTo(panelRef.current, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.24, ease: 'power3.out' });
    });

    return () => {
      window.removeEventListener('keydown', onKey);
      ctx.revert();
    };
  }, [open, onClose]);

  const items = useMemo(() => {
    const projectWidgets = PROJECTS.map((p) => ({
      id: `widget-${p.id}`,
      group: 'Case Studies',
      label: `Open ${p.title} Interactive Studio`,
      subtitle: p.subtitle,
      action: () => {
        onClose();
        onOpenProject(p);
      },
    }));

    const sections = [
      { id: 'nav-hero', group: 'Sections', label: 'Hero', subtitle: 'Featured front-load works', action: () => { onClose(); onNavigate('#hero'); } },
      { id: 'nav-projects', group: 'Sections', label: 'Selected Works', subtitle: 'Horizontal Exhibition', action: () => { onClose(); onNavigate('#projects'); } },
      { id: 'nav-about', group: 'Sections', label: 'Philosophy & Education', subtitle: 'Fr. CRCE • CGPA 8.4/10', action: () => { onClose(); onNavigate('#about'); } },
      { id: 'nav-skills', group: 'Sections', label: 'Technical Ledger', subtitle: '38 Skills across 4 domains', action: () => { onClose(); onNavigate('#skills'); } },
      { id: 'nav-creds', group: 'Sections', label: 'Certifications & Honors', subtitle: 'Hackathon & Cloud Badges', action: () => { onClose(); onNavigate('#credentials'); } },
    ];

    const quick = [
      {
        id: 'copy-email',
        group: 'Actions',
        label: 'Copy Email',
        subtitle: PROFILE.email,
        action: () => {
          onCopy('Email', PROFILE.email);
          onClose();
        },
      },
      {
        id: 'copy-phone',
        group: 'Actions',
        label: 'Copy Phone',
        subtitle: PROFILE.phone,
        action: () => {
          onCopy('Phone', PROFILE.phone);
          onClose();
        },
      },
      {
        id: 'open-resume',
        group: 'Actions',
        label: 'Open Resume PDF',
        subtitle: 'Palash_Pathare_Resume.pdf',
        action: () => {
          window.open(PROFILE.resumePath, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      ...SOCIAL_LINKS.filter((s) => s.external).map((s) => ({
        id: `ext-${s.id}`,
        group: 'Profiles',
        label: `Open ${s.label}`,
        subtitle: s.href,
        action: () => {
          window.open(s.href, '_blank', 'noopener,noreferrer');
          onClose();
        },
      })),
    ];

    return [...projectWidgets, ...sections, ...quick];
  }, [onClose, onCopy, onNavigate, onOpenProject]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.subtitle.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      data-lenis-prevent
      className="fixed inset-0 z-[92] flex items-start justify-center bg-black/75 backdrop-blur-sm pt-[12vh] px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="w-full max-w-2xl border border-white/20 bg-[#09090b] text-[#f3f0e8] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <Search className="h-4 w-4 text-[#ef4444]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search works, sections, copy email, or open resume..."
            className="w-full bg-transparent text-sm text-[#f3f0e8] placeholder-[#928f88] outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="border border-white/15 p-1.5 text-[#928f88] hover:text-[#f3f0e8]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[54vh] overflow-y-auto divide-y divide-white/[0.06]">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.action}
              className="group flex w-full items-center justify-between px-5 py-3.5 text-left hover:bg-[#dc2626] hover:text-[#f3f0e8] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="shrink-0 text-[#ef4444] group-hover:text-[#f3f0e8]">
                  {item.group === 'Case Studies' ? (
                    <Layers className="h-4 w-4" />
                  ) : item.id.startsWith('copy') ? (
                    <Copy className="h-4 w-4" />
                  ) : item.id === 'open-resume' ? (
                    <FileText className="h-4 w-4" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{item.label}</div>
                  <div className="font-mono-tech text-[11px] opacity-70 truncate">
                    {item.group} • {item.subtitle}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
