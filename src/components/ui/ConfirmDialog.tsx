import { useEffect } from 'react';
import { X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
    >
      <div
        className="w-full max-w-md bg-[var(--surface)] text-[var(--ink)] border border-[var(--rule-strong)] p-6 shadow-2xl"
        style={{ borderRadius: 'var(--r)' }}
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <h3 id="confirm-title" className="font-display text-2xl font-normal leading-tight">
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 text-[var(--mute)] hover:text-[var(--ink)] transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-[var(--ink-soft)] leading-relaxed mb-6">{description}</p>
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-semibold border border-[var(--rule)] hover:border-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            style={{ borderRadius: 'var(--r-sm)' }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            style={{
              borderRadius: 'var(--r-sm)',
              backgroundColor: destructive ? 'var(--hot)' : 'var(--accent)',
              color: destructive ? '#ffffff' : 'var(--accent-ink)',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
