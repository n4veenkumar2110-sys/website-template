import { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';

const STEPS = [
  {
    title: 'Visual Page Builder & Versions',
    tab: 'builder' as const,
    body: 'Reorder blocks via drag-and-drop or keyboard Space+Arrows, test Desktop/Tablet/Mobile viewports, undo/redo edits, and save restorable snapshots.',
  },
  {
    title: 'Unified Content Manager',
    tab: 'content' as const,
    body: 'Create or edit Blog Posts, FAQs, Client Logos, Services, and Team bios. Every change syncs immediately to the Live Site.',
  },
  {
    title: 'Leads CRM & CSV Export',
    tab: 'leads' as const,
    body: 'Every enquiry submitted on the public Contact form (including their Domain URL) lands in your pipeline with status filtering and one-click CSV export.',
  },
  {
    title: '4 Curated Theme Presets',
    tab: 'theme' as const,
    body: 'Switch between Atelier Editorial, Vermilion Press, Botanical Index, and Monograph Noir, plus Light/Dark mode and display font pairing.',
  },
  {
    title: 'Command Palette & Persistence',
    tab: 'settings' as const,
    body: 'Press Ctrl/Cmd+K anywhere to jump between the Live Site and Desk. Export full JSON/ZIP backups or plug in the documented Supabase adapter.',
  },
];

export function OnboardingTour() {
  const { tourOpen, setTourOpen, navigate } = useAtelier();
  const [step, setStep] = useState(0);

  if (!tourOpen) return null;

  const current = STEPS[step];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Studio Desk onboarding tour"
    >
      <div
        className="w-full max-w-md bg-[var(--surface)] text-[var(--ink)] border border-[var(--rule-strong)] p-6 shadow-2xl"
        style={{ borderRadius: 'var(--r)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono-label text-[var(--mute)]">
            Desk Guide · 0{step + 1} / 0{STEPS.length}
          </span>
          <button
            type="button"
            onClick={() => setTourOpen(false)}
            className="p-1 text-[var(--mute)] hover:text-[var(--ink)]"
            aria-label="Close tour"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3 className="font-display text-2xl mb-2">{current.title}</h3>
        <p className="text-sm text-[var(--ink-soft)] leading-relaxed mb-6">{current.body}</p>

        <div className="flex items-center justify-between pt-4 border-t border-[var(--rule)]">
          <button
            type="button"
            onClick={() => navigate({ page: 'desk', tab: current.tab })}
            className="text-xs font-semibold underline underline-offset-4 text-[var(--accent)]"
          >
            Open this view
          </button>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="px-3.5 py-2 text-xs font-semibold border border-[var(--rule)] hover:border-[var(--ink)]"
                style={{ borderRadius: 'var(--r-sm)' }}
              >
                Back
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  const nextStep = step + 1;
                  setStep(nextStep);
                  navigate({ page: 'desk', tab: STEPS[nextStep].tab });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--ink)] text-[var(--paper)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors"
                style={{ borderRadius: 'var(--r-sm)' }}
              >
                Next
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStep(0);
                  setTourOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--accent)] text-[var(--accent-ink)]"
                style={{ borderRadius: 'var(--r-sm)' }}
              >
                Finish
                <Check className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
