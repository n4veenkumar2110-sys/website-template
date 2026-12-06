import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';

const SHORTCUTS = [
  { keys: '⌘ / Ctrl + K', action: 'Open global command palette & search' },
  { keys: '?', action: 'Toggle keyboard shortcuts guide' },
  { keys: '⌘ / Ctrl + Z', action: 'Undo last Studio Desk edit' },
  { keys: '⌘ / Ctrl + Shift + Z', action: 'Redo Studio Desk edit' },
  { keys: 'Space + Arrows', action: 'Reorder blocks via keyboard in Page Builder' },
  { keys: 'Esc', action: 'Close open dialog, drawer, or chat panel' },
];

export function KeyboardShortcutsModal() {
  const { shortcutsOpen, setShortcutsOpen } = useAtelier();

  useEffect(() => {
    if (!shortcutsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShortcutsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shortcutsOpen, setShortcutsOpen]);

  if (!shortcutsOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      onClick={() => setShortcutsOpen(false)}
    >
      <div
        className="w-full max-w-lg bg-[var(--surface)] text-[var(--ink)] border border-[var(--rule-strong)] p-6 shadow-2xl"
        style={{ borderRadius: 'var(--r)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-3 mb-4">
          <h3 className="font-display text-2xl">Keyboard Shortcuts</h3>
          <button
            type="button"
            onClick={() => setShortcutsOpen(false)}
            className="p-1.5 text-[var(--mute)] hover:text-[var(--ink)]"
            aria-label="Close shortcuts guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ul className="divide-y divide-[var(--rule)]">
          {SHORTCUTS.map((item) => (
            <li key={item.keys} className="py-3 flex items-center justify-between gap-4">
              <span className="text-sm text-[var(--ink-soft)]">{item.action}</span>
              <kbd className="font-mono-label px-2.5 py-1 bg-[var(--paper-2)] border border-[var(--rule)] whitespace-nowrap shrink-0">
                {item.keys}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
