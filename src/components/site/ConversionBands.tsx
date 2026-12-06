import { FormEvent, useEffect, useState } from 'react';
import { ArrowUpRight, Plus, Send, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';
import { PageBlock } from '../../types/atelier';
import { GiftSparkSvg } from '../ui/BentoIllustrations';
import {
  CinematicSection,
  InteractiveSpotlightCard,
  MagneticWrap,
  MaskReveal,
  ScrollTiltedStage,
} from '../ui/MotionPrimitives';

export function PricingBand({ block }: { block: PageBlock }) {
  const { db, navigate, trackEvent } = useAtelier();
  const tiers = db.pricingTiers || [];
  const addons = db.estimatorAddons || [];
  const [selectedTierId, setSelectedTierId] = useState<string>(
    tiers.find((t) => t.highlighted)?.id || tiers[0]?.id || 'tier-studio'
  );
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const selectedTier = tiers.find((t) => t.id === selectedTierId) || tiers[0];
  const addonTotal = addons
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.priceDelta, 0);
  const estimatedTotal = (selectedTier?.priceAmount || 12000) + addonTotal;
  const baseWeeks = selectedTier?.name === 'Starter' ? 4 : selectedTier?.name === 'Studio' ? 6 : 4;
  const weeksDelta = addons
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.weeksDelta, 0);
  const estimatedWeeks = Math.max(2, baseWeeks + weeksDelta);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section className="py-14 lg:py-20" id="pricing">
      <div className="atelier-wrap">
        <MaskReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-6 h-[2px] bg-[var(--accent-display)] inline-block" aria-hidden="true" />
              <span className="font-mono-label text-[var(--mute)]">
                {block.eyebrow || 'Transparent Pricing'}
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl leading-[0.98]">
              Fixed scopes.{' '}
              <em className="font-editorial-italic text-[var(--accent-display)]">No surprises.</em>
            </h2>
          </div>
          <p className="text-base sm:text-lg text-[var(--ink-soft)] max-w-lg leading-relaxed">
            {block.subheading ||
              'Every project is quoted in writing before kickoff. Real starting points, never teaser rates.'}
          </p>
        </MaskReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {tiers.map((tier, idx) => {
            const isHighlighted = Boolean(tier.highlighted);
            return (
              <CinematicSection key={tier.id} className="lg:col-span-4 flex" delay={idx * 0.08}>
                {isHighlighted ? (
                  <motion.div
                    whileHover={{ y: -5 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full relative p-7 sm:p-9 bg-[var(--accent)] text-[var(--accent-ink)] flex flex-col justify-between gap-6 shadow-[var(--shadow-float)] overflow-hidden"
                    style={{ borderRadius: '24px' }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -top-12 w-44 h-44 rounded-full bg-white/10"
                    />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="flex items-center gap-2.5">
                          <span className="w-5 h-[1.5px] bg-white/75" aria-hidden="true" />
                          <span className="font-mono-label text-white/90">{tier.badge}</span>
                        </div>
                        <GiftSparkSvg className="w-12 h-12 shrink-0" />
                      </div>

                      <h3 className="font-display text-3xl sm:text-4xl mb-2">{tier.name}</h3>
                      <div className="font-display-light text-4xl sm:text-5xl tabular-nums mb-6">
                        ${tier.priceAmount.toLocaleString()}{' '}
                        <span className="font-mono-label opacity-85">{tier.priceSuffix}</span>
                      </div>

                      <ul className="space-y-2.5 text-sm sm:text-base">
                        {tier.features.map((item) => (
                          <li key={item} className="flex items-center gap-2.5">
                            <span className="font-mono-label opacity-85">→</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <MagneticWrap strength={5}>
                      <button
                        type="button"
                        onClick={() => {
                          trackEvent('cta', '/pricing', `Tier: ${tier.name}`);
                          navigate({
                            page: 'contact',
                            prefillTopic: tier.prefillTopic,
                            prefillBudget: `$${tier.priceAmount.toLocaleString()} (${tier.name})`,
                          });
                        }}
                        className="relative z-10 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold bg-[var(--monolith-bg)] text-[var(--monolith-ink)] hover:bg-white hover:text-[#0f1121] transition-colors rounded-xl shadow-md"
                      >
                        <span>{block.ctaLabel || tier.ctaLabel}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </MagneticWrap>
                  </motion.div>
                ) : (
                  <InteractiveSpotlightCard className="bento-card p-7 sm:p-8 flex flex-col justify-between gap-6 w-full">
                    <div>
                      <div className="font-mono-label text-[var(--mute)] mb-2">{tier.badge}</div>
                      <h3 className="font-display text-3xl mb-3">{tier.name}</h3>
                      <div className="font-display-light text-4xl sm:text-5xl tabular-nums mb-5">
                        ${tier.priceAmount.toLocaleString()}{' '}
                        <span className="font-mono-label text-[var(--mute)]">
                          {tier.priceSuffix}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--ink-soft)] leading-relaxed mb-6">
                        {tier.summary}
                      </p>
                      <ul className="space-y-2.5 text-sm text-[var(--ink-soft)]">
                        {tier.features.map((item) => (
                          <li key={item} className="flex items-center gap-2">
                            <span className="text-[var(--accent-display)] font-bold">→</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        trackEvent('cta', '/pricing', `Tier: ${tier.name}`);
                        navigate({
                          page: 'contact',
                          prefillTopic: tier.prefillTopic,
                          prefillBudget: `$${tier.priceAmount.toLocaleString()} (${tier.name})`,
                        });
                      }}
                      className="w-full py-3.5 px-5 text-xs font-bold border border-[var(--rule-strong)] bg-[var(--surface-soft)] hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors rounded-xl"
                    >
                      {tier.ctaLabel}
                    </button>
                  </InteractiveSpotlightCard>
                )}
              </CinematicSection>
            );
          })}
        </div>

        {/* Interactive Project Scope & Timeline Estimator */}
        {selectedTier && (
          <CinematicSection className="mt-8" delay={0.12}>
            <div
              className="bento-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
              style={{ borderRadius: '24px' }}
            >
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono-label text-[var(--accent-display)]">
                      Interactive Scope Estimator
                    </div>
                    <h3 className="font-display text-2xl mt-0.5">
                      Customize modules &amp; delivery speed
                    </h3>
                  </div>

                  <div
                    className="inline-flex p-1 rounded-full bg-[var(--paper-2)] border border-[var(--rule)]"
                    role="group"
                    aria-label="Select base package"
                  >
                    {tiers.map((t) => {
                      const active = selectedTierId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedTierId(t.id)}
                          className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'text-[var(--accent-ink)]'
                              : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="estimator-tier-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-full bg-[var(--accent)]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{t.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {addons.map((addon) => {
                    const active = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleAddon(addon.id)}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--tint-lavender)] text-[var(--ink)] shadow-sm'
                            : 'border-[var(--rule)] bg-[var(--surface-soft)] hover:border-[var(--rule-strong)]'
                        }`}
                      >
                        <span className="text-xs font-semibold leading-snug">{addon.label}</span>
                        <span className="font-mono-label text-[var(--accent-display)] shrink-0 tabular-nums">
                          +${addon.priceDelta.toLocaleString()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-4 p-5 rounded-2xl bg-[var(--monolith-bg)] text-[var(--monolith-ink)] border border-[var(--monolith-rule)] flex flex-col justify-between gap-4">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <div className="font-mono-label text-[var(--monolith-mute)]">
                      Estimated Scope
                    </div>
                    <motion.div
                      key={estimatedTotal}
                      initial={{ opacity: 0.4, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="font-display-light text-4xl tabular-nums mt-1"
                    >
                      ${estimatedTotal.toLocaleString()}
                    </motion.div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-label text-[var(--monolith-mute)]">Timeline</div>
                    <div className="text-sm font-bold tabular-nums mt-1">
                      ~{estimatedWeeks} weeks
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    trackEvent(
                      'estimator',
                      '/pricing',
                      `${selectedTier.name} + ${selectedAddons.length} add-ons ($${estimatedTotal})`
                    );
                    navigate({
                      page: 'contact',
                      prefillTopic: selectedTier.prefillTopic,
                      prefillBudget:
                        estimatedTotal >= 15000
                          ? '$15,000+'
                          : estimatedTotal >= 12000
                            ? '$12,000 (Studio)'
                            : estimatedTotal >= 6000
                              ? '$6,000 – $10,000'
                              : '$4,500 (Starter)',
                    });
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold hover:opacity-90 transition-opacity"
                >
                  <span>Apply Estimate to Brief</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </CinematicSection>
        )}
      </div>
    </section>
  );
}

export function FaqAccordion({ block }: { block: PageBlock }) {
  const { db } = useAtelier();
  const [openId, setOpenId] = useState<string | null>(db.faqs[0]?.id || null);

  return (
    <section className="py-14 lg:py-20" id="faq">
      <div className="atelier-wrap">
        <MaskReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-6 h-[2px] bg-[var(--accent-display)] inline-block" aria-hidden="true" />
              <span className="font-mono-label text-[var(--mute)]">
                {block.eyebrow || 'Questions'}
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl leading-[0.98]">
              Answered,{' '}
              <em className="font-editorial-italic text-[var(--accent-display)]">plainly.</em>
            </h2>
          </div>
          <p className="text-base sm:text-lg text-[var(--ink-soft)] max-w-lg leading-relaxed">
            {block.subheading ||
              'No sales theatre. If your budget or timeline does not fit, we tell you upfront.'}
          </p>
        </MaskReveal>

        <CinematicSection>
          <div className="bento-card px-6 sm:px-9 divide-y divide-[var(--rule)]">
            {db.faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full py-6 sm:py-7 flex items-start justify-between gap-6 text-left group"
                  >
                    <h3 className="font-display text-xl sm:text-2xl lg:text-3xl leading-snug group-hover:text-[var(--accent-display)] transition-colors max-w-2xl">
                      {faq.question}
                    </h3>
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'bg-[var(--paper-2)] text-[var(--ink)]'
                      }`}
                    >
                      <Plus
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-45' : 'rotate-0'
                        }`}
                      />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="pb-7 grid grid-cols-1 md:grid-cols-12 gap-4"
                      >
                        <div className="md:col-span-3 font-mono-label text-[var(--accent-display)] pt-1">
                          {faq.label}
                        </div>
                        <p className="md:col-span-9 text-base text-[var(--ink-soft)] leading-relaxed max-w-2xl">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </CinematicSection>
      </div>
    </section>
  );
}

export function BlogPreview({ block }: { block: PageBlock }) {
  const { db, navigate } = useAtelier();
  const published = db.posts.filter((p) => p.published);
  const featured = published.find((p) => p.featured) || published[0];
  const side = published.filter((p) => p.id !== featured?.id).slice(0, 3);

  if (!featured) return null;

  return (
    <section className="py-14 lg:py-20" id="journal">
      <div className="atelier-wrap">
        <MaskReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-6 h-[2px] bg-[var(--accent-display)] inline-block" aria-hidden="true" />
              <span className="font-mono-label text-[var(--mute)]">
                {block.eyebrow || 'Journal · 2026'}
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl leading-[0.98]">
              From the{' '}
              <em className="font-editorial-italic text-[var(--accent-display)]">studio.</em>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'blog' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bento-card text-xs font-bold hover:border-[var(--accent-display)] hover:text-[var(--accent-display)] transition-colors whitespace-nowrap shrink-0"
          >
            <span>All articles ({published.length})</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </MaskReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <CinematicSection className="lg:col-span-7 flex">
            <InteractiveSpotlightCard className="bento-card w-full hover:border-[var(--accent-display)] transition-colors">
              <button
                type="button"
                onClick={() => navigate({ page: 'blog-post', slug: featured.slug })}
                className="w-full h-full text-left group flex flex-col"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--paper-2)] border-b border-[var(--rule)]">
                  <img
                    src={
                      featured.image ||
                      '/src/assets/images/journal_editorial_feature_1796461042055.jpg'
                    }
                    alt={featured.imageAlt || featured.title}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="font-mono-label text-[var(--mute)] mb-2">
                      {featured.category} · {featured.publishedAt} · {featured.readTime}
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl leading-snug group-hover:text-[var(--accent-display)] transition-colors mb-2">
                      {featured.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed">
                      {featured.excerpt}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[var(--accent-display)]">Read essay →</span>
                </div>
              </button>
            </InteractiveSpotlightCard>
          </CinematicSection>

          <div className="lg:col-span-5 flex flex-col gap-4 justify-between">
            {side.map((post, idx) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0.25, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.48, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 flex"
              >
                <InteractiveSpotlightCard className="bento-card w-full hover:border-[var(--accent-display)] transition-colors">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'blog-post', slug: post.slug })}
                    className="w-full h-full p-6 text-left group flex flex-col justify-between gap-2"
                  >
                    <span className="font-mono-label text-[var(--mute)]">
                      {post.category} · {post.publishedAt} · {post.readTime}
                    </span>
                    <h4 className="font-display text-xl sm:text-2xl group-hover:text-[var(--accent-display)] transition-colors">
                      {post.title}
                    </h4>
                    <span className="text-xs font-bold text-[var(--accent-display)]">Read essay →</span>
                  </button>
                </InteractiveSpotlightCard>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function NewsletterPoster({ block }: { block: PageBlock }) {
  const { db, subscribeNewsletter } = useAtelier();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  if (!db.flags.newsletterPoster) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    subscribeNewsletter(email.trim());
    setEmail('');
  };

  return (
    <section className="py-14 lg:py-20 overflow-hidden">
      <div className="atelier-wrap flex justify-center">
        <ScrollTiltedStage className="w-full max-w-4xl">
          <div
            className="w-full bg-[var(--accent)] text-[var(--accent-ink)] p-8 sm:p-12 lg:p-14 shadow-[var(--shadow-float)] relative overflow-hidden"
            style={{ borderRadius: '28px' }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-6">
              <div>
                <div className="font-mono-label opacity-85 mb-3">
                  {block.eyebrow || 'The studio note · monthly'}
                </div>
                <h2 className="font-display text-3xl sm:text-5xl leading-[0.98]">
                  One useful email <em className="font-editorial-italic">a month.</em>
                </h2>
              </div>
              <GiftSparkSvg className="w-16 h-16 shrink-0 hidden sm:block" />
            </div>

            <p className="text-base opacity-90 max-w-md mb-7">
              {block.subheading ||
                'Design and engineering notes from our desk. No spam, no course funnels. Unsubscribe anytime.'}
            </p>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                aria-label="Email address for monthly studio note"
                className="flex-1 px-4 py-3.5 bg-white/15 border border-white/30 rounded-xl text-sm placeholder:text-white/75 focus:outline-none focus:bg-white/20"
              />
              <button
                type="submit"
                className="px-6 py-3.5 text-sm font-bold bg-[var(--monolith-bg)] text-[var(--monolith-ink)] hover:bg-white hover:text-[#0f1121] transition-colors whitespace-nowrap shrink-0 rounded-xl"
              >
                {block.ctaLabel || 'Subscribe'}
              </button>
            </form>
            {error && (
              <p className="mt-2 font-mono-label bg-black/30 rounded px-2.5 py-1 inline-block" role="alert">
                {error}
              </p>
            )}
            <div className="mt-4 text-xs opacity-80">
              Joined by {db.newsletterSubscribers.length} studio readers.
            </div>
          </div>
        </ScrollTiltedStage>
      </div>
    </section>
  );
}

export function ContactSection({
  block,
  prefillTopic,
  prefillBudget,
}: {
  block: PageBlock;
  prefillTopic?: string;
  prefillBudget?: string;
}) {
  const { db, submitLead, navigate, pushToast } = useAtelier();
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [domain, setDomain] = useState('');
  const [topic, setTopic] = useState(prefillTopic || 'Brand identity');
  const [budget, setBudget] = useState(prefillBudget || '$12,000 (Studio)');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [aiPolishing, setAiPolishing] = useState(false);

  useEffect(() => {
    if (prefillTopic) setTopic(prefillTopic);
  }, [prefillTopic]);

  useEffect(() => {
    if (prefillBudget) setBudget(prefillBudget);
  }, [prefillBudget]);

  const handleRefineBrief = async () => {
    if (message.trim().length < 8) {
      setErrors((prev) => ({
        ...prev,
        message: 'Enter a few rough notes (8+ characters) for AI refinement.',
      }));
      return;
    }
    setAiPolishing(true);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.message;
      return next;
    });
    try {
      const res = await fetch('/api/ai/polish-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: message.trim(),
          brandName: db.brand?.studioName || 'Northfield',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error || 'AI brief refiner unavailable right now.', 'error');
        return;
      }
      if (data.refinedBrief) setMessage(data.refinedBrief);
      if (data.suggestedTopic) setTopic(data.suggestedTopic);
      if (data.suggestedBudget) setBudget(data.suggestedBudget);
      pushToast('Brief structured & scope suggested by AI', 'success');
    } catch {
      pushToast('Could not reach AI brief refiner.', 'error');
    } finally {
      setAiPolishing(false);
    }
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Please enter your name (2+ characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (
      domain.trim() &&
      !/^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/.test(
        domain.trim().replace(/^https?:\/\//, '').split('/')[0]
      )
    ) {
      next.domain = 'Enter a valid domain (e.g. yourcompany.com) or leave blank.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please share a brief overview (10+ characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (!validate()) return;

    const cleanDomain = domain.trim().replace(/^https?:\/\//, '').split('/')[0];
    submitLead({
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      domain: cleanDomain,
      topic,
      budget,
      message: message.trim(),
    });
    pushToast('Brief saved to Studio Desk Leads CRM.', 'success');
    navigate({ page: 'thank-you', leadName: name.trim() });
  };

  return (
    <section className="py-14 lg:py-20" id="contact">
      <div className="atelier-wrap">
        <CinematicSection>
          <div
            className="bento-card p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10"
            style={{ borderRadius: '28px' }}
          >
            <div className="lg:col-span-5 flex flex-col justify-between gap-8">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-6 h-[2px] bg-[var(--accent-display)] inline-block" aria-hidden="true" />
                  <span className="font-mono-label text-[var(--mute)]">
                    {block.eyebrow || 'New Enquiries'}
                  </span>
                </div>
                <h2 className="font-display text-4xl sm:text-5xl leading-[0.98] mb-5">
                  Have a project{' '}
                  <em className="font-editorial-italic text-[var(--accent-display)]">in mind?</em>
                </h2>
                <p className="text-base text-[var(--ink-soft)] leading-relaxed">
                  {block.subheading ||
                    'Tell us your domain, timeline, and problem. We reply within one working day.'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[var(--tint-lavender)] border border-[var(--rule)] space-y-2 text-xs">
                <div className="font-mono-label text-[var(--accent-display)]">Direct Partner Desk</div>
                <div className="font-bold text-sm">{db.brand?.email || 'hello@northfield.studio'}</div>
                <div className="text-[var(--ink-soft)]">{db.brand?.location || '14 Field Lane, London E2'}</div>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="lg:col-span-7 space-y-5">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="font-mono-label text-[var(--mute)] block mb-1.5">
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 bg-[var(--surface-soft)] border border-[var(--rule)] rounded-xl focus:border-[var(--accent)] focus:outline-none text-sm font-medium"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs font-semibold text-[var(--hot)]" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-company" className="font-mono-label text-[var(--mute)] block mb-1.5">
                    Company
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Studio or company (optional)"
                    className="w-full px-4 py-3 bg-[var(--surface-soft)] border border-[var(--rule)] rounded-xl focus:border-[var(--accent)] focus:outline-none text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-email" className="font-mono-label text-[var(--mute)] block mb-1.5">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    placeholder="you@company.com"
                    className="w-full px-4 py-3 bg-[var(--surface-soft)] border border-[var(--rule)] rounded-xl focus:border-[var(--accent)] focus:outline-none text-sm font-medium"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs font-semibold text-[var(--hot)]" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-domain" className="font-mono-label text-[var(--mute)] block mb-1.5">
                    Domain Name
                  </label>
                  <input
                    id="contact-domain"
                    type="text"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    aria-invalid={Boolean(errors.domain)}
                    placeholder="yourcompany.com"
                    className="w-full px-4 py-3 bg-[var(--surface-soft)] border border-[var(--rule)] rounded-xl focus:border-[var(--accent)] focus:outline-none text-sm font-medium"
                  />
                  {errors.domain && (
                    <p className="mt-1.5 text-xs font-semibold text-[var(--hot)]" role="alert">
                      {errors.domain}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-topic" className="font-mono-label text-[var(--mute)] block mb-1.5">
                    Discipline / Scope
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-4 py-3 bg-[var(--surface-soft)] border border-[var(--rule)] rounded-xl focus:border-[var(--accent)] focus:outline-none text-sm font-medium"
                  >
                    <option value="Brand identity">Brand identity</option>
                    <option value="Website design">Website design</option>
                    <option value="Product design">Product design</option>
                    <option value="Content strategy">Content strategy</option>
                    <option value="Studio ($12,000)">Studio ($12,000)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-budget" className="font-mono-label text-[var(--mute)] block mb-1.5">
                    Estimated Budget
                  </label>
                  <select
                    id="contact-budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full px-4 py-3 bg-[var(--surface-soft)] border border-[var(--rule)] rounded-xl focus:border-[var(--accent)] focus:outline-none text-sm font-medium"
                  >
                    <option value="$4,500 (Starter)">$4,500 (Starter)</option>
                    <option value="$6,000 – $10,000">$6,000 – $10,000</option>
                    <option value="$12,000 (Studio)">$12,000 (Studio)</option>
                    <option value="$15,000+">$15,000+</option>
                    <option value="$3,200 (Partner)">$3,200/mo (Partner)</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="contact-message" className="font-mono-label text-[var(--mute)]">
                    Project Brief *
                  </label>
                  {db.flags.aiTools && (
                    <button
                      type="button"
                      disabled={aiPolishing}
                      onClick={handleRefineBrief}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--rule)] bg-[var(--surface-soft)] hover:border-[var(--accent-display)] text-[11px] font-bold text-[var(--accent-display)] transition-colors disabled:opacity-60"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>{aiPolishing ? 'Refining...' : 'Refine Brief with AI'}</span>
                    </button>
                  )}
                </div>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  placeholder="Drop rough bullet points or timeline notes — use 'Refine Brief with AI' to structure automatically."
                  className="w-full px-4 py-3 bg-[var(--surface-soft)] border border-[var(--rule)] rounded-xl focus:border-[var(--accent)] focus:outline-none text-sm font-medium resize-y"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs font-semibold text-[var(--hot)]" role="alert">
                    {errors.message}
                  </p>
                )}
              </div>

              <MagneticWrap strength={5}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors rounded-xl shadow-md"
                >
                  <span>{block.ctaLabel || 'Send project brief'}</span>
                  <Send className="w-4 h-4" />
                </button>
              </MagneticWrap>
            </form>
          </div>
        </CinematicSection>
      </div>
    </section>
  );
}
