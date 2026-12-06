import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';
import { PageBlock } from '../../types/atelier';
import { DisciplineDeviceSvg } from '../ui/BentoIllustrations';
import { CinematicSection, MagneticWrap } from '../ui/MotionPrimitives';

const PASTEL_SURFACES = [
  { bg: 'var(--tint-lavender)', iconColor: '#4338ec' },
  { bg: 'var(--tint-blush)', iconColor: '#c94a8b' },
  { bg: 'var(--tint-mint)', iconColor: '#1d7a54' },
  { bg: 'var(--tint-butter)', iconColor: '#b56c10' },
];

export function ServiceSpotlight({ block }: { block: PageBlock }) {
  const { db, navigate } = useAtelier();
  const [activeIndex, setActiveIndex] = useState(0);
  const services = db.services;
  const activeService = services[activeIndex] || services[0];

  if (!activeService) return null;

  return (
    <section
      id="craft"
      className="py-14 lg:py-20 relative"
      style={{ containerType: 'inline-size' }}
    >
      <div className="atelier-wrap">
        <CinematicSection>
          <div
            className="bento-card p-3 sm:p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch"
            style={{ borderRadius: '28px' }}
          >
            {/* Left Solid Accent Curved Monolith Panel */}
            <div
              className="lg:col-span-5 bg-[var(--accent)] text-[var(--accent-ink)] p-7 sm:p-9 lg:p-10 flex flex-col justify-between gap-8 relative overflow-hidden"
              style={{ borderRadius: '22px' }}
            >
              {/* Slow Rotating Architectural Geometry Rings */}
              <motion.div
                aria-hidden="true"
                animate={{ rotate: 360 }}
                transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute -right-16 -top-16 w-60 h-60 rounded-full border border-dashed border-white/20"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-12 -bottom-16 w-48 h-48 rounded-full bg-white/10"
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-[1.5px] bg-white/75" aria-hidden="true" />
                    <span className="font-mono-label opacity-90">
                      {block.eyebrow || 'Studio Disciplines'}
                    </span>
                  </div>
                  <span className="font-mono-label opacity-85 tabular-nums">
                    {activeService.number} / 0{services.length}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeService.id}
                    initial={{ opacity: 0.25, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0.25, y: -12 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="font-display-light text-7xl sm:text-8xl leading-[0.86] tracking-tight tabular-nums opacity-95 mb-5">
                      {activeService.number}
                    </div>
                    <h2 className="font-display text-3xl sm:text-4xl leading-[1.04] mb-4">
                      {activeService.title}
                    </h2>
                    <p className="text-sm sm:text-base opacity-90 leading-relaxed mb-6">
                      {activeService.summary}
                    </p>
                    <ul className="space-y-2.5 text-sm opacity-95">
                      {activeService.deliverables.map((d, di) => (
                        <motion.li
                          key={d}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.25, delay: di * 0.04 }}
                          className="flex items-center gap-2.5"
                        >
                          <span className="font-mono-label opacity-80">→</span>
                          <span>{d}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="relative z-10 pt-6 border-t border-white/20 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-mono-label opacity-80">{activeService.timeline}</div>
                  <div className="font-display text-2xl sm:text-3xl mt-1 tabular-nums">
                    from {activeService.startingPrice}
                  </div>
                </div>
                <MagneticWrap strength={5}>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'contact', prefillTopic: activeService.title })}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold bg-[var(--monolith-bg)] text-[var(--monolith-ink)] hover:bg-white hover:text-[#0f1121] transition-colors whitespace-nowrap shrink-0 shadow-md"
                    style={{ borderRadius: 'var(--r-sm)' }}
                  >
                    <span>Scope this work</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </MagneticWrap>
              </div>
            </div>

            {/* Right Interactive Discipline Selector */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-3.5">
              {services.map((svc, idx) => {
                const selected = idx === activeIndex;
                const palette = PASTEL_SURFACES[idx % PASTEL_SURFACES.length];
                return (
                  <motion.button
                    key={svc.id}
                    type="button"
                    whileHover={{ x: 5 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                    aria-pressed={selected}
                    className={`relative w-full p-5 sm:p-6 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-5 transition-all border overflow-hidden ${
                      selected
                        ? 'border-[var(--accent)] ring-1 ring-[var(--accent)] shadow-md'
                        : 'border-[var(--rule)] hover:border-[var(--rule-strong)]'
                    }`}
                    style={{
                      borderRadius: '20px',
                      backgroundColor: palette.bg,
                    }}
                  >
                    <div className="flex items-center gap-5 min-w-0">
                      <div className="hidden sm:flex shrink-0 items-center justify-center">
                        <DisciplineDeviceSvg tintColor={palette.iconColor} className="w-24 h-16" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono-label text-[var(--mute)] tabular-nums mb-1">
                          {svc.number} · {svc.timeline} · from {svc.startingPrice}
                        </div>
                        <h3 className="font-display text-xl sm:text-2xl text-[var(--ink)] mb-1">
                          {svc.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[var(--ink-soft)] line-clamp-2 max-w-md">
                          {svc.summary}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        selected
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'bg-[var(--surface)] text-[var(--ink)] border border-[var(--rule)]'
                      }`}
                      aria-hidden="true"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </CinematicSection>
      </div>
    </section>
  );
}
