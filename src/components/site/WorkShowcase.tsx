import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';
import { PageBlock } from '../../types/atelier';
import {
  InteractiveSpotlightCard,
  IrisApertureFrame,
  MaskReveal,
  ParallaxFrame,
} from '../ui/MotionPrimitives';

export function WorkShowcase({ block }: { block: PageBlock }) {
  const { db, navigate } = useAtelier();
  const featured = db.caseStudies.find((c) => c.featured) || db.caseStudies[0];
  const secondary = db.caseStudies.filter((c) => c.id !== featured?.id).slice(0, 3);

  if (!featured) return null;

  return (
    <section className="py-14 lg:py-20" id="work">
      <div className="atelier-wrap">
        <MaskReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span
                className="w-6 h-[2px] bg-[var(--accent-display)] inline-block"
                aria-hidden="true"
              />
              <span className="font-mono-label text-[var(--mute)]">
                {block.eyebrow || 'Selected Work · 2025–2026'}
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[0.98]">
              {block.heading || 'Recent projects.'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate({ page: 'portfolio' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bento-card text-xs font-bold hover:border-[var(--accent-display)] hover:text-[var(--accent-display)] transition-colors whitespace-nowrap shrink-0"
          >
            <span>All case studies ({db.caseStudies.length})</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </MaskReveal>

        {/* Scroll-Driven Iris Aperture Featured Case Study Showcase */}
        <IrisApertureFrame className="mb-6">
          <button
            type="button"
            onClick={() => navigate({ page: 'case-study', slug: featured.slug })}
            className="group relative block w-full h-[54vh] min-h-[380px] max-h-[640px] overflow-hidden bg-[var(--monolith-bg)] text-[var(--monolith-ink)] text-left shadow-[var(--shadow-float)] border border-[var(--rule)]"
            style={{ borderRadius: '26px' }}
          >
            <ParallaxFrame className="w-full h-full" offset={28}>
              <img
                src={featured.image}
                alt={featured.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </ParallaxFrame>

            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex flex-col justify-end p-6 sm:p-10 lg:p-12">
              <div className="font-mono-label text-white/85 mb-2.5">
                {featured.client} · {featured.tags.join(' · ')} · {featured.year}
              </div>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-3xl sm:text-5xl lg:text-6xl leading-[0.98] max-w-3xl text-white">
                    {featured.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-white/80 font-medium">{featured.outcomeMetric}</p>
                </div>
                <span className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#0f1121] text-xs font-bold uppercase tracking-wider group-hover:bg-[var(--accent)] group-hover:text-white transition-colors whitespace-nowrap shrink-0 shadow-lg">
                  Read Case Study
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </div>
          </button>
        </IrisApertureFrame>

        {/* Staggered 3-Up Bento Case Study Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {secondary.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0.25, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -5 }}
            >
              <InteractiveSpotlightCard className="bento-card h-full hover:border-[var(--accent-display)] transition-colors">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'case-study', slug: item.slug })}
                  className="group w-full h-full text-left flex flex-col justify-between"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--paper-2)] border-b border-[var(--rule)] relative">
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      referrerPolicy="no-referrer"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="p-6 flex items-center justify-between gap-4 flex-1">
                    <div className="min-w-0">
                      <div className="font-mono-label text-[var(--mute)] mb-1">
                        {item.tags.join(' · ')} · {item.year}
                      </div>
                      <h4 className="font-display text-2xl group-hover:text-[var(--accent-display)] transition-colors">
                        {item.client}
                      </h4>
                      <p className="text-xs text-[var(--ink-soft)] mt-1 leading-snug">
                        {item.outcomeMetric}
                      </p>
                    </div>
                    <span className="w-10 h-10 rounded-full bg-[var(--paper-2)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)] flex items-center justify-center shrink-0 transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              </InteractiveSpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
