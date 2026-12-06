import { useEffect, useState } from 'react';
import { ArrowUp, Compass } from 'lucide-react';
import { motion } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';
import { ThemePresetId } from '../../types/atelier';

const CHAPTERS = [
  { id: 'hero', num: '01', label: 'Studio' },
  { id: 'clients', num: '02', label: 'Clients' },
  { id: 'craft', num: '03', label: 'Craft' },
  { id: 'work', num: '04', label: 'Work' },
  { id: 'stats', num: '05', label: 'Metrics' },
  { id: 'pricing', num: '06', label: 'Pricing' },
  { id: 'about', num: '07', label: 'Practice' },
  { id: 'contact', num: '08', label: 'Enquire' },
];

const QUICK_PALETTES: { id: ThemePresetId; name: string; color: string }[] = [
  { id: 'atelier-indigo', name: 'Cobalt Alabaster', color: '#4338ec' },
  { id: 'crextio-gold', name: 'Amber Studio', color: '#f3c44e' },
  { id: 'piship-parchment', name: 'Editorial Parchment', color: '#1e3d6b' },
  { id: 'obsidian-noir', name: 'Obsidian Noir', color: '#181920' },
];

export function ChapterRail({ onOpenIndex }: { onOpenIndex: () => void }) {
  const { db, setThemeSettings } = useAtelier();
  const [activeId, setActiveId] = useState('hero');
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const sections = CHAPTERS.map((c) => document.getElementById(c.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
          setShowTop(visible[0].target.id !== 'hero');
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="Page chapters and quick theme rail"
      className="hidden lg:flex fixed bottom-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
    >
      <div className="pointer-events-auto rounded-full border border-[var(--rule-strong)] bg-[var(--surface)] px-2.5 py-1.5 flex items-center gap-1 shadow-[var(--shadow-float)]">
        {CHAPTERS.map((ch) => {
          const active = activeId === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => jumpTo(ch.id)}
              aria-current={active ? 'location' : undefined}
              className={`relative px-3 py-1.5 rounded-full font-mono-label text-[12px] tabular-nums transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                active
                  ? 'text-[var(--accent-ink)]'
                  : 'text-[var(--mute)] hover:text-[var(--ink)] hover:bg-[var(--paper-2)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="chapter-active-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[var(--accent)]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{ch.num}</span>
              {active && <span className="relative z-10">{ch.label}</span>}
            </button>
          );
        })}

        <span className="h-4 w-px bg-[var(--rule)] mx-1.5" aria-hidden="true" />

        {/* Compact Studio Swatches */}
        <div className="flex items-center gap-1.5 px-1" role="group" aria-label="Studio color palette">
          {QUICK_PALETTES.map((p) => {
            const active = db.theme.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setThemeSettings({ preset: p.id })}
                title={p.name}
                aria-label={`Switch palette to ${p.name}`}
                aria-pressed={active}
                className={`w-4 h-4 rounded-full border border-[var(--rule-strong)] transition-transform ${
                  active ? 'scale-125 ring-2 ring-[var(--accent-display)] ring-offset-1 ring-offset-[var(--surface)]' : 'opacity-80 hover:opacity-100 hover:scale-110'
                }`}
                style={{ backgroundColor: p.color }}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() =>
            setThemeSettings({ fontMode: db.theme.fontMode === 'serif' ? 'grotesk' : 'serif' })
          }
          title={`Switch display font (${db.theme.fontMode === 'serif' ? 'Editorial Serif' : 'Grotesk Sans'})`}
          aria-label="Toggle display typography between Grotesk and Serif"
          aria-pressed={db.theme.fontMode === 'serif'}
          className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ml-1 ${
            db.theme.fontMode === 'serif'
              ? 'border-[var(--accent-display)] bg-[var(--accent-soft)] text-[var(--accent-display)] font-editorial-italic'
              : 'border-[var(--rule)] text-[var(--mute)] hover:text-[var(--ink)]'
          }`}
        >
          Aa
        </button>

        <span className="h-4 w-px bg-[var(--rule)] mx-1.5" aria-hidden="true" />

        <button
          type="button"
          onClick={onOpenIndex}
          aria-label="Open Studio Directory"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[var(--ink)] hover:text-[var(--accent-display)] transition-colors whitespace-nowrap shrink-0"
        >
          <Compass className="w-3.5 h-3.5" />
          <span className="font-mono-label text-[12px]">Index</span>
        </button>

        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Scroll back to top"
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-[var(--accent-display)] hover:bg-[var(--paper-2)] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span className="font-mono-label text-[12px]">Top</span>
          </button>
        )}
      </div>
    </nav>
  );
}
