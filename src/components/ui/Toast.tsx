import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';

export function ToastViewport() {
  const { toasts, dismissToast } = useAtelier();

  return (
    <div
      className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 w-[min(420px,calc(100vw-32px))] pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto w-full flex items-center justify-between gap-3 px-4 py-3 bg-[var(--monolith-bg)] text-[var(--monolith-ink)] border border-[var(--monolith-rule)] shadow-xl"
            style={{ borderRadius: 'var(--r-md)' }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="font-mono-label shrink-0"
                style={{
                  color:
                    t.tone === 'error'
                      ? 'var(--hot)'
                      : t.tone === 'success'
                        ? 'var(--ok)'
                        : 'var(--accent)',
                }}
              >
                {t.tone === 'error' ? 'ERR' : t.tone === 'success' ? 'OK' : 'NOTE'}
              </span>
              <span className="text-sm font-medium truncate">{t.text}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="p-1 opacity-70 hover:opacity-100 shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
