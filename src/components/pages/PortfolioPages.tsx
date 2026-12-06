import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';
import { BlockRenderer } from '../site/BlockRenderer';
import { InteractiveSpotlightCard, MaskReveal } from '../ui/MotionPrimitives';

export function PortfolioPage() {
  const { db, navigate, trackEvent } = useAtelier();
  const [filter, setFilter] = useState<'All' | 'Identity' | 'Web' | 'Product' | 'Strategy'>('All');
  const [yearFilter, setYearFilter] = useState<string>('All');

  const workPage = db.pages.find((p) => p.id === 'page-work');
  const galleryBlock = workPage?.blocks.find((b) => b.type === 'work-gallery');
  const extraBlocks = workPage?.blocks.filter((b) => b.type !== 'work-gallery') || [];

  const disciplines: ('All' | 'Identity' | 'Web' | 'Product' | 'Strategy')[] = [
    'All',
    'Identity',
    'Web',
    'Product',
    'Strategy',
  ];
  const years = ['All', ...Array.from(new Set(db.caseStudies.map((c) => c.year)))];

  const items = db.caseStudies.filter((c) => {
    const matchDisc = filter === 'All' || c.discipline === filter || c.tags.includes(filter);
    const matchYear = yearFilter === 'All' || c.year === yearFilter;
    return matchDisc && matchYear;
  });

  return (
    <div>
      {galleryBlock?.visible !== false && (
        <section className="py-12 lg:py-20">
          <div className="atelier-wrap">
            <MaskReveal className="bento-card p-7 sm:p-10 mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <div className="font-mono-label text-[var(--mute)] mb-2">
                  {galleryBlock?.eyebrow || 'Archive · Selected Studio Commissions'}
                </div>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[0.96]">
                  Selected <em className="font-editorial-italic text-[var(--accent-display)]">work.</em>
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-[var(--paper-2)] border border-[var(--rule)]"
                  role="tablist"
                  aria-label="Filter projects by discipline"
                >
                  {disciplines.map((d) => {
                    const active = filter === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setFilter(d)}
                        className={`relative px-3.5 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'text-[var(--accent-ink)]'
                            : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="portfolio-disc-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-[var(--accent)]"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{d}</span>
                      </button>
                    );
                  })}
                </div>

                <select
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  aria-label="Filter projects by year"
                  className="px-3.5 py-2 text-xs font-bold rounded-full bg-[var(--surface)] border border-[var(--rule)]"
                >
                  {years.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr === 'All' ? 'All Years' : yr}
                    </option>
                  ))}
                </select>
              </div>
            </MaskReveal>

            {items.length === 0 ? (
              <div className="bento-card p-10 text-center space-y-4">
                <div className="font-display text-2xl">
                  No case studies match {filter} in {yearFilter}.
                </div>
                <p className="text-sm text-[var(--ink-soft)]">
                  Reset one or both filters to browse all studio commissions.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilter('All');
                    setYearFilter('All');
                  }}
                  className="px-5 py-2.5 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <AnimatePresence mode="popLayout">
                  {items.map((cs, idx) => (
                    <motion.div
                      key={cs.id}
                      layout
                      initial={{ opacity: 0.25, y: 18, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.34, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <InteractiveSpotlightCard className="bento-card h-full hover:border-[var(--accent-display)] transition-colors">
                        <button
                          type="button"
                          onClick={() => {
                            trackEvent('case-study', `/work/${cs.slug}`, cs.title);
                            navigate({ page: 'case-study', slug: cs.slug });
                          }}
                          className="group w-full h-full text-left flex flex-col"
                        >
                          <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--paper-2)] border-b border-[var(--rule)]">
                            <img
                              src={cs.image}
                              alt={cs.imageAlt}
                              width={1408}
                              height={768}
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          </div>
                          <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-4">
                            <div>
                              <div className="font-mono-label text-[var(--mute)] mb-2">
                                {cs.client} · {cs.tags.join(' / ')} · {cs.year}
                              </div>
                              <h2 className="font-display text-2xl sm:text-3xl mb-3 group-hover:text-[var(--accent-display)] transition-colors">
                                {cs.title}
                              </h2>
                              <p className="text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed">
                                {cs.summary}
                              </p>
                            </div>
                            <div className="pt-4 border-t border-[var(--rule)] flex items-center justify-between text-xs font-bold">
                              <span className="text-[var(--mute)] font-normal">{cs.outcomeMetric}</span>
                              <span className="inline-flex items-center gap-1 text-[var(--accent-display)] shrink-0 ml-3">
                                <span>Case study</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </div>
                        </button>
                      </InteractiveSpotlightCard>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </section>
      )}

      {extraBlocks.map((blk) => (
        <BlockRenderer key={blk.id} block={blk} />
      ))}
    </div>
  );
}

export function CaseStudyPage({ slug }: { slug: string }) {
  const { db, navigate } = useAtelier();
  const idx = db.caseStudies.findIndex((c) => c.slug === slug);
  const cs = idx >= 0 ? db.caseStudies[idx] : db.caseStudies[0];
  const nextCs = db.caseStudies[(Math.max(0, idx) + 1) % db.caseStudies.length];

  if (!cs) return null;

  return (
    <article className="py-12 lg:py-20">
      <div className="atelier-wrap">
        <button
          type="button"
          onClick={() => navigate({ page: 'portfolio' })}
          className="inline-flex items-center gap-2 font-mono-label text-[var(--mute)] hover:text-[var(--accent-display)] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to archive</span>
        </button>

        <div className="bento-card p-7 sm:p-10 mb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <div className="font-mono-label text-[var(--mute)] mb-3">
              {cs.client} · {cs.tags.join(' · ')} · {cs.year}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[0.98]">{cs.title}</h1>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <span className="font-mono-label text-[var(--accent-display)] block mb-1">Outcome</span>
            <p className="text-sm font-semibold">{cs.outcomeMetric}</p>
          </div>
        </div>

        <div
          className="aspect-[16/9] max-h-[600px] w-full overflow-hidden border border-[var(--rule)] bg-[var(--paper-2)] mb-10 shadow-[var(--shadow-bento)]"
          style={{ borderRadius: '26px' }}
        >
          <img
            src={cs.image}
            alt={cs.imageAlt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12">
          <div className="lg:col-span-4 bento-card p-6 sm:p-7 space-y-6 h-fit">
            <div>
              <span className="font-mono-label text-[var(--mute)] block mb-3">Deliverables</span>
              <ul className="divide-y divide-[var(--rule)]">
                {cs.deliverables.map((d) => (
                  <li key={d} className="py-2.5 text-sm font-medium">
                    {d}
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'contact', prefillTopic: cs.discipline })}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold hover:opacity-90 transition-opacity rounded-xl"
            >
              <span>Start a similar project</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-8 bento-card p-7 sm:p-10 space-y-8">
            <div>
              <h2 className="font-display text-2xl mb-3">Overview</h2>
              <p className="text-lg text-[var(--ink-soft)] leading-relaxed">{cs.summary}</p>
            </div>
            <div>
              <h2 className="font-display text-2xl mb-3">The Challenge</h2>
              <p className="text-base text-[var(--ink-soft)] leading-relaxed">{cs.challenge}</p>
            </div>
            <div>
              <h2 className="font-display text-2xl mb-3">Studio Approach</h2>
              <p className="text-base text-[var(--ink-soft)] leading-relaxed">{cs.approach}</p>
            </div>
          </div>
        </div>

        {nextCs && nextCs.id !== cs.id && (
          <div className="bento-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="font-mono-label text-[var(--mute)] block mb-1">Next project</span>
              <div className="font-display text-2xl sm:text-3xl">{nextCs.title}</div>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'case-study', slug: nextCs.slug })}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--ink)] text-[var(--paper)] text-sm font-bold hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
