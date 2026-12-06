import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';
import { PageBlock } from '../../types/atelier';
import {
  CrextioDotBars,
  MiniAreaWaveSvg,
  MiniBarWaveSvg,
  MiniDonutSvg,
  MiniLineChartSvg,
} from '../ui/BentoIllustrations';
import {
  CinematicSection,
  CountUpMetric,
  InteractiveSpotlightCard,
  MaskReveal,
} from '../ui/MotionPrimitives';

export function MarqueeBand({ block }: { block: PageBlock }) {
  const { db } = useAtelier();
  const list = db.clients;
  const capabilities = [
    'Brand Architecture',
    'Design Systems',
    'Editorial Websites',
    'Product Interfaces',
    'Typography & Naming',
    'High-Frame-Rate Web Engineering',
    'Technical SEO',
  ];

  return (
    <section
      id="clients"
      className="py-4"
      aria-label={block.heading || 'Selected clients and disciplines'}
    >
      <div className="atelier-wrap">
        <CinematicSection>
          <div
            className="bento-card py-5 overflow-hidden relative marquee-pause space-y-3"
            style={{ borderRadius: 'var(--r)' }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-[var(--surface)] to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-[var(--surface)] to-transparent"
            />

            <div className="flex gap-14 w-max animate-marquee">
              {[...list, ...list].map((client, idx) => (
                <span
                  key={`${client.id}-${idx}`}
                  className="font-editorial-italic text-2xl sm:text-3xl tracking-tight text-[var(--ink)] opacity-80 hover:opacity-100 hover:text-[var(--accent-display)] transition-colors whitespace-nowrap"
                >
                  {client.name}
                </span>
              ))}
            </div>

            <div className="flex gap-10 w-max animate-marquee-reverse pt-2 border-t border-[var(--rule)]">
              {[...capabilities, ...capabilities].map((cap, idx) => (
                <span
                  key={`${cap}-${idx}`}
                  className="font-mono-label text-[var(--mute)] whitespace-nowrap inline-flex items-center gap-4 pt-1"
                >
                  <span>{cap}</span>
                  <span aria-hidden="true" className="text-[var(--accent-display)]">
                    ·
                  </span>
                </span>
              ))}
            </div>
          </div>
        </CinematicSection>
      </div>
    </section>
  );
}

export function ServicesColumns({ block }: { block: PageBlock }) {
  const { db, navigate } = useAtelier();
  const cols = db.services.filter((s) => !s.featured).slice(0, 3);
  const tints = ['var(--tint-lavender)', 'var(--tint-mint)', 'var(--tint-butter)'];

  return (
    <section className="py-14 lg:py-20" id="services">
      <div className="atelier-wrap">
        <MaskReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-6 h-[2px] bg-[var(--accent-display)] inline-block" aria-hidden="true" />
              <span className="font-mono-label text-[var(--mute)]">
                {block.eyebrow || 'Core Capabilities'}
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl leading-[0.98]">
              {block.heading || 'Three more disciplines.'}
            </h2>
          </div>
          <p className="text-base sm:text-lg text-[var(--ink-soft)] max-w-lg leading-relaxed">
            {block.subheading ||
              'One accountable team. The senior designers you meet on day one are the people who build the work.'}
          </p>
        </MaskReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cols.map((svc, idx) => (
            <motion.div
              key={svc.id}
              initial={{ opacity: 0.25, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <InteractiveSpotlightCard className="bento-card p-7 h-full flex flex-col justify-between gap-6 group hover:border-[var(--accent-display)] transition-colors">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-6">
                    <span
                      className="w-11 h-11 rounded-2xl flex items-center justify-center font-mono-label font-bold text-[var(--ink)]"
                      style={{ backgroundColor: tints[idx % tints.length] }}
                    >
                      {svc.number}
                    </span>
                    <span className="font-mono-label text-[var(--mute)] tabular-nums">
                      {svc.timeline}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl mb-3 group-hover:text-[var(--accent-display)] transition-colors">
                    {svc.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed">
                    {svc.summary}
                  </p>
                </div>
                <div className="pt-5 border-t border-[var(--rule)] flex items-center justify-between gap-4">
                  <div>
                    <span className="font-mono-label text-[var(--mute)] block">Typical scope</span>
                    <span className="font-display text-xl tabular-nums">from {svc.startingPrice}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'contact', prefillTopic: svc.title })}
                    className="w-10 h-10 rounded-full bg-[var(--paper-2)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)] flex items-center justify-center transition-colors shrink-0"
                    aria-label={`Enquire about ${svc.title}`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </InteractiveSpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StatsBand({ block }: { block: PageBlock }) {
  return (
    <section
      id="stats"
      className="py-14 lg:py-20"
      style={{ containerType: 'inline-size' }}
    >
      <div className="atelier-wrap">
        <MaskReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-6 h-[2px] bg-[var(--accent-display)] inline-block" aria-hidden="true" />
              <span className="font-mono-label text-[var(--mute)]">
                {block.eyebrow || 'Practice Benchmarks'}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl">
              {block.heading || 'Nine years in independent practice.'}
            </h2>
          </div>
          <span className="font-mono-label text-[var(--mute)]">
            Studio Ledger · 2017–2026
          </span>
        </MaskReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <CinematicSection delay={0}>
            <InteractiveSpotlightCard className="bento-card p-6 h-full flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-semibold text-[var(--mute)] mb-1">Shipped Systems</div>
                  <div className="font-display text-4xl tabular-nums inline-flex items-baseline">
                    <CountUpMetric target={120} />
                    <span className="text-[var(--accent-display)] ml-0.5">+</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-[var(--ok)]">Global</span>
              </div>
              <MiniAreaWaveSvg className="w-full h-16 -mb-2 rounded-b-xl" />
            </InteractiveSpotlightCard>
          </CinematicSection>

          <CinematicSection delay={0.06}>
            <InteractiveSpotlightCard className="bento-card p-6 h-full flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-semibold text-[var(--mute)] mb-1">Independent Years</div>
                  <div className="font-display text-4xl tabular-nums inline-flex items-baseline gap-1">
                    <CountUpMetric target={9} />
                    <span className="text-xl text-[var(--ink-soft)]">yrs</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-[var(--ok)]">4 continents</span>
              </div>
              <MiniLineChartSvg className="w-full h-16" />
            </InteractiveSpotlightCard>
          </CinematicSection>

          <CinematicSection delay={0.12}>
            <InteractiveSpotlightCard className="bento-card p-6 h-full flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-semibold text-[var(--mute)] mb-1">Open Booking Slots</div>
                  <div className="font-display text-4xl tabular-nums">2 Slots</div>
                </div>
                <span className="font-mono-label text-[var(--accent-display)]">Q1 2027</span>
              </div>
              <MiniBarWaveSvg className="w-full h-16" />
            </InteractiveSpotlightCard>
          </CinematicSection>

          <CinematicSection delay={0.18}>
            <InteractiveSpotlightCard className="bento-card p-6 h-full flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[var(--mute)] mb-1">Client Referrals</div>
                  <div className="font-display text-3xl tabular-nums inline-flex items-baseline">
                    <CountUpMetric target={94} />
                    <span>%</span>
                  </div>
                  <div className="text-[11px] text-[var(--mute)]">Repeat partners</div>
                </div>
                <MiniDonutSvg percent={94} className="w-16 h-16 shrink-0" />
              </div>
              <CrextioDotBars className="pt-2 border-t border-[var(--rule)]" />
            </InteractiveSpotlightCard>
          </CinematicSection>
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSlider({ block }: { block: PageBlock }) {
  const { db } = useAtelier();
  const [index, setIndex] = useState(0);
  const items = db.testimonials;

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % items.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [items.length]);

  const current = items[index] || items[0];
  if (!current) return null;

  const prev = () => setIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setIndex((i) => (i + 1) % items.length);

  return (
    <section className="py-14 lg:py-20 overflow-hidden">
      <div className="atelier-wrap">
        <CinematicSection>
          <div
            className="bento-card p-8 sm:p-12 lg:p-16 text-center"
            style={{ borderRadius: '28px' }}
          >
            <div className="font-mono-label text-[var(--mute)] mb-8 tabular-nums">
              {block.eyebrow || 'In their words'} · 0{index + 1} / 0{items.length}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0.2, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0.2, y: -16 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              >
                <blockquote className="font-display text-3xl sm:text-5xl lg:text-6xl leading-[1.08] max-w-4xl mx-auto mb-8">
                  <span className="block">{current.quoteLines[0]}</span>
                  <span className="block">
                    {current.quoteLines[1]}{' '}
                    <em className="font-editorial-italic text-[var(--accent-display)]">
                      {current.highlightWord}
                    </em>
                  </span>
                </blockquote>

                <div className="text-sm font-semibold text-[var(--ink-soft)]">
                  {current.author} <span className="text-[var(--mute)] mx-2">·</span> {current.role},{' '}
                  {current.company}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-center gap-4 mt-10">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous client testimonial"
                className="w-10 h-10 rounded-full border border-[var(--rule)] bg-[var(--paper)] hover:border-[var(--accent-display)] flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5" role="tablist" aria-label="Client quotes">
                {items.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-current={i === index ? 'true' : undefined}
                    aria-label={`View quote ${i + 1} from ${item.author}`}
                    className={`h-2 rounded-full transition-all ${
                      i === index
                        ? 'w-10 bg-[var(--accent)]'
                        : 'w-4 bg-[var(--rule-strong)] hover:bg-[var(--mute)]'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={next}
                aria-label="Next client testimonial"
                className="w-10 h-10 rounded-full border border-[var(--rule)] bg-[var(--paper)] hover:border-[var(--accent-display)] flex items-center justify-center transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </CinematicSection>
      </div>
    </section>
  );
}

const DELIVERY_PHASES = [
  {
    id: 'audit',
    step: '01',
    title: 'Audit & Positioning',
    window: 'Week 01',
    pct: 25,
    summary: 'Stakeholder interviews, competitive teardown, and written positioning architecture.',
    guarantees: ['Direct senior partner workshops', 'Fixed scope & milestone sign-off'],
  },
  {
    id: 'system',
    step: '02',
    title: 'Identity & UX Architecture',
    window: 'Weeks 02–03',
    pct: 50,
    summary: 'Art direction, typography hierarchy, component tokens, and interactive prototypes.',
    guarantees: ['Reusable token library', 'Two structured async review rounds'],
  },
  {
    id: 'build',
    step: '03',
    title: 'Production Engineering',
    window: 'Weeks 04–05',
    pct: 75,
    summary: 'Modular TypeScript implementation, motion choreography, CMS schema, and accessibility QA.',
    guarantees: ['Clean self-hosted codebase', 'Sub-second route transitions'],
  },
  {
    id: 'care',
    step: '04',
    title: 'Launch & Partner Care',
    window: 'Week 06+',
    pct: 100,
    summary: 'Production deployment, SEO index verification, team training, and 30-day warranty.',
    guarantees: ['30-day post-launch engineering care', 'Zero retainer lock-in'],
  },
];

export function AboutSplit({ block }: { block: PageBlock }) {
  const { db, navigate } = useAtelier();
  const brandName = db.brand?.studioName || 'Northfield';
  const [phaseIdx, setPhaseIdx] = useState(0);
  const currentPhase = DELIVERY_PHASES[phaseIdx] || DELIVERY_PHASES[0];

  return (
    <section className="py-14 lg:py-20" id="about">
      <div className="atelier-wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sticky Editorial Manifesto + Interactive Delivery Sprint Timeline */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <CinematicSection>
              <div className="bento-card p-7 sm:p-8">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-6 h-[2px] bg-[var(--accent-display)] inline-block" aria-hidden="true" />
                  <span className="font-mono-label text-[var(--mute)]">
                    {block.eyebrow || 'The Practice'}
                  </span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.0] mb-5">
                  {block.heading}
                </h2>
                <p className="text-base text-[var(--ink-soft)] leading-relaxed mb-7">
                  {block.subheading ||
                    `${brandName} was founded with one rule: no account layers, no template hand-offs, and direct access to the senior partners shaping the work.`}
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'about' })}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[var(--accent-display)] hover:underline underline-offset-4"
                >
                  <span>Read practice manifesto</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </CinematicSection>

            <CinematicSection delay={0.08}>
              <div
                className="bg-[var(--monolith-bg)] text-[var(--monolith-ink)] p-6 sm:p-7 shadow-[var(--shadow-float)] border border-[var(--monolith-rule)]"
                style={{ borderRadius: '22px' }}
              >
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-sm font-bold">How We Deliver</span>
                  <span className="font-mono-label text-[#f3c44e] tabular-nums">
                    {currentPhase.window}
                  </span>
                </div>

                {/* Phase Switcher Pills */}
                <div
                  className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-white/8 border border-white/10 mb-5"
                  role="tablist"
                  aria-label="Delivery sprint phases"
                >
                  {DELIVERY_PHASES.map((phase, idx) => {
                    const active = idx === phaseIdx;
                    return (
                      <button
                        key={phase.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setPhaseIdx(idx)}
                        className={`relative py-1.5 rounded-lg font-mono-label text-[11px] tabular-nums transition-colors ${
                          active
                            ? 'text-[#141729]'
                            : 'text-[var(--monolith-mute)] hover:text-[var(--monolith-ink)]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="practice-phase-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#f3c44e]"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{phase.step}</span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPhase.id}
                    initial={{ opacity: 0.25, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0.25, y: -6 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <div>
                      <div className="font-display text-xl">{currentPhase.title}</div>
                      <p className="text-xs text-[var(--monolith-ink-soft)] leading-relaxed mt-1">
                        {currentPhase.summary}
                      </p>
                    </div>
                    <ul className="space-y-2">
                      {currentPhase.guarantees.map((item) => (
                        <li
                          key={item}
                          className="flex items-center justify-between gap-3 text-xs text-[var(--monolith-ink)]"
                        >
                          <span>{item}</span>
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#f3c44e]" />
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-5 pt-4 border-t border-white/10">
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      animate={{ width: `${currentPhase.pct}%` }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-[#f3c44e]"
                    />
                  </div>
                </div>
              </div>
            </CinematicSection>
          </div>

          {/* Right Staggered Partner Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            {db.team.map((member, idx) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0.25, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              >
                <InteractiveSpotlightCard className="bento-card p-6 flex flex-col sm:flex-row sm:items-center gap-5">
                  <div
                    className="w-16 h-16 shrink-0 rounded-2xl border border-[var(--rule)] flex items-center justify-center relative overflow-hidden"
                    style={{ backgroundColor: `${member.accentHue}18` }}
                    aria-hidden="true"
                  >
                    <span
                      className="font-display text-2xl font-bold"
                      style={{ color: member.accentHue }}
                    >
                      {member.initials}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                      <h3 className="font-display text-2xl">{member.name}</h3>
                      <span className="font-mono-label text-[var(--accent-display)]">
                        {member.role}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed">
                      {member.bio}
                    </p>
                  </div>
                </InteractiveSpotlightCard>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
