import { AnimatePresence, motion } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';

/**
 * Brief architectural cinema curtain overlay displayed when transitioning
 * from Authentication into the main Studio Landing experience.
 */
export function StudioEntranceOverlay() {
  const { entranceCurtain, db } = useAtelier();
  const brandName = db.brand?.studioName || 'Northfield';

  return (
    <AnimatePresence>
      {entranceCurtain && (
        <motion.div
          key="studio-entrance-curtain"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
          exit={{
            clipPath: 'inset(0% 0% 100% 0%)',
            transition: { duration: 0.58, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-[100] bg-[var(--monolith-bg)] text-[var(--monolith-ink)] flex flex-col items-center justify-center px-6 pointer-events-none select-none"
          aria-live="polite"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="text-center max-w-lg"
          >
            <div className="flex items-center justify-center gap-3 mb-5">
              <span className="w-8 h-[2px] bg-[var(--monolith-accent)]" />
              <span className="font-mono-label text-[var(--monolith-mute)]">
                {brandName} Studio · Session Active
              </span>
              <span className="w-8 h-[2px] bg-[var(--monolith-accent)]" />
            </div>

            <div className="font-display text-3xl sm:text-5xl leading-[1.04] tracking-tight mb-6">
              Welcome, {entranceCurtain.userName}.
            </div>

            <div className="w-56 h-[2px] bg-[var(--monolith-rule)] mx-auto overflow-hidden rounded-full">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full bg-[var(--monolith-accent)] origin-left"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
