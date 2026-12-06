import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  LayoutDashboard,
  LogIn,
  Moon,
  Palette,
  Sparkles,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';
import { PageBlock } from '../../types/atelier';
import { CircularProgressRing } from '../ui/BentoIllustrations';
import { InteractiveSpotlightCard, MagneticWrap, ParallaxFrame } from '../ui/MotionPrimitives';

export function KineticHero({ block }: { block: PageBlock }) {
  const {
    db,
    route,
    navigate,
    toggleThemeMode,
    setIndexOpen,
    arrivalUser,
    dismissArrivalBanner,
    trackEvent,
  } = useAtelier();
  const heroRef = useRef<HTMLElement>(null);
  const [plateIndex, setPlateIndex] = useState(0);
  const isBuilderPreview = route.page === 'desk';

  const words = block.heading.trim().split(/\s+/);
  const splitIdx = Math.max(1, words.length - 2);
  const leadWords = words.slice(0, splitIdx).join(' ');
  const tailWords = words.slice(splitIdx).join(' ');
  const currentUser = db.auth?.currentUser;

  // Scroll-linked subtle depth scale on Hero departure
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const rawScale = useTransform(scrollYProgress, [0, 1], [1, 0.975]);
  const rawOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 0.94, 0.8]);
  const stageScale = useSpring(rawScale, { stiffness: 180, damping: 30 });

  // Zero-lag CSS variable ambient pointer spotlight inside RAF
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    let rafId = 0;
    let mx = 68;
    let my = 28;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      mx = ((e.clientX - rect.left) / rect.width) * 100;
      my = ((e.clientY - rect.top) / rect.height) * 100;
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          el.style.setProperty('--spot-x', `${mx.toFixed(1)}%`);
          el.style.setProperty('--spot-y', `${my.toFixed(1)}%`);
          rafId = 0;
        });
      }
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      el.removeEventListener('pointermove', onMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const locationLabel = db.brand?.location || 'London E2';
  const brandName = db.brand?.studioName || 'Northfield';
  const heroMetrics = db.heroMetrics;
  const heroImage = block.imageUrl || '/src/assets/images/hero_studio_atelier_1796461039515.jpg';
  const heroImageAlt =
    block.imageAlt || `${brandName} Studio architectural workspace with travertine table`;

  const showcaseSlides = [
    {
      id: 'studio-home',
      kind: 'studio' as const,
      image: heroImage,
      alt: heroImageAlt,
      title: heroMetrics.referralLabel,
      subtitle: `${locationLabel} · Q1 2027 Intake`,
      ctaLabel: 'Book a slot',
      slug: '',
    },
    ...db.caseStudies.slice(0, 2).map((cs) => ({
      id: cs.id,
      kind: 'case-study' as const,
      image: cs.image,
      alt: cs.imageAlt,
      title: cs.client,
      subtitle: cs.outcomeMetric,
      ctaLabel: 'View case study',
      slug: cs.slug,
    })),
  ];
  const currentSlide = showcaseSlides[plateIndex % showcaseSlides.length] || showcaseSlides[0];

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative overflow-hidden atelier-grid-bg pt-4 pb-12 lg:pt-5 lg:pb-16"
      style={{
        containerType: 'inline-size',
        ['--spot-x' as string]: '72%',
        ['--spot-y' as string]: '24%',
      }}
    >
      {/* Interactive architectural radial light beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(760px circle at var(--spot-x) var(--spot-y), color-mix(in oklab, var(--accent) 13%, transparent), transparent 68%)',
        }}
      />

      <motion.div
        style={
          isBuilderPreview
            ? undefined
            : { scale: stageScale, opacity: rawOpacity, transform: 'translateZ(0)' }
        }
        className="atelier-wrap relative z-10"
      >
        {/* Post-Login Animated Welcome Ribbon (appears on Live Site when returning from Sign In / Register) */}
        <AnimatePresence>
          {arrivalUser && !isBuilderPreview && (
            <motion.div
              initial={{ opacity: 0, y: -14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mb-3.5 px-4 py-2.5 rounded-2xl bg-[var(--monolith-bg)] text-[var(--monolith-ink)] border border-[var(--monolith-rule)] shadow-[var(--shadow-float)] flex flex-wrap items-center justify-between gap-3 relative overflow-hidden"
            >
              <motion.div
                aria-hidden="true"
                initial={{ x: '-100%' }}
                animate={{ x: '220%' }}
                transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12"
              />
              <div className="flex items-center gap-3 relative z-10">
                <Sparkles className="w-4 h-4 text-[var(--monolith-accent)] shrink-0" />
                <div className="text-xs sm:text-sm font-medium">
                  Welcome back, <strong className="font-bold">{arrivalUser}</strong> —{' '}
                  <span className="text-[var(--monolith-ink-soft)]">
                    {brandName} Studio showcase &amp; live builder synced.
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 relative z-10">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'desk', tab: 'overview' })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  <span>Open Studio Desk</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={dismissArrivalBanner}
                  aria-label="Dismiss welcome banner"
                  className="p-1.5 rounded-full text-[var(--monolith-mute)] hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quiet Single-Line Studio Meta Bar (replaces noisy 8-pill toolbar) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-[var(--rule)]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-6 h-[2px] bg-[var(--accent-display)] shrink-0" aria-hidden="true" />
            <span className="font-mono-label text-[var(--mute)] leading-snug">
              {block.eyebrow || `Independent Practice · ${locationLabel}`}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIndexOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--ink-soft)] hover:text-[var(--accent-display)] transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Directory</span>
            </button>

            <button
              type="button"
              onClick={toggleThemeMode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[var(--rule)] bg-[var(--surface)] hover:border-[var(--ink)] rounded-full transition-colors whitespace-nowrap shrink-0"
              aria-label={`Switch to ${db.theme.mode === 'light' ? 'dark' : 'light'} mode`}
            >
              {db.theme.mode === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Obsidian</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Alabaster</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                navigate(currentUser ? { page: 'desk', tab: 'overview' } : { page: 'login' })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold border border-[var(--rule-strong)] bg-[var(--surface)] hover:border-[var(--accent-display)] hover:text-[var(--accent-display)] rounded-full transition-colors whitespace-nowrap shrink-0"
            >
              {currentUser ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-[var(--ok)]" />
                  <span>{currentUser.name.split(' ')[0]} · Desk</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 text-[var(--accent-display)]" />
                  <span>Sign in</span>
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Main 12-Column Cinematic Architectural Split */}
        <div className="grid grid-cols-1 @[820px]:grid-cols-12 gap-6 lg:gap-7 items-stretch">
          {/* Left Focal Typography Stage */}
          <InteractiveSpotlightCard
            className="@[820px]:col-span-7 bento-card p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-9"
            style={{ borderRadius: '26px' }}
          >
            {/* Subtle entrance light-sweep shimmer when signed in */}
            {arrivalUser && (
              <motion.div
                aria-hidden="true"
                initial={{ x: '-120%', opacity: 0.65 }}
                animate={{ x: '220%', opacity: 0 }}
                transition={{ duration: 1.4, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[var(--accent)]/12 to-transparent -skew-x-12 z-0"
              />
            )}

            <div className="relative z-10">
              <h1 className="font-display text-[clamp(2.4rem,5.2cqw,4.95rem)] leading-[1.02] tracking-[-0.03em]">
                <span className="block overflow-hidden py-1">
                  <motion.span
                    className="inline-block"
                    initial={isBuilderPreview ? false : { y: '105%', opacity: 0.3 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {leadWords}
                  </motion.span>
                </span>
                {tailWords && (
                  <span className="block overflow-hidden pt-0.5 pb-1.5">
                    <motion.span
                      className="inline-block text-[var(--accent-display)]"
                      initial={isBuilderPreview ? false : { y: '105%', opacity: 0.3 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{ duration: 0.78, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {tailWords}
                    </motion.span>
                  </span>
                )}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6 text-base sm:text-lg text-[var(--ink-soft)] max-w-xl leading-relaxed"
              >
                {block.subheading ||
                  db.brand?.tagline ||
                  'Brand identity, editorial web systems, and custom software crafted directly by senior partners.'}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <MagneticWrap strength={5}>
                  <button
                    type="button"
                    onClick={() => {
                      trackEvent('cta', '/', 'Hero: Start a project');
                      navigate({ page: 'contact' });
                    }}
                    className="group inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors whitespace-nowrap shrink-0 shadow-[var(--shadow-float)]"
                    style={{ borderRadius: 'var(--r-sm)' }}
                  >
                    <span>{block.ctaLabel || 'Start a project'}</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </MagneticWrap>

                <button
                  type="button"
                  onClick={() => navigate({ page: 'portfolio' })}
                  className="px-5 py-3.5 text-sm font-semibold border border-[var(--rule-strong)] bg-[var(--surface-soft)] hover:bg-[var(--paper-2)] transition-colors whitespace-nowrap shrink-0"
                  style={{ borderRadius: 'var(--r-sm)' }}
                >
                  Explore selected work
                </button>

                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('craft')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="ml-auto hidden sm:inline-flex items-center gap-2 font-mono-label text-[var(--mute)] hover:text-[var(--accent-display)] transition-colors"
                >
                  <span>Disciplines</span>
                  <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                </button>
              </motion.div>
            </div>

            {/* Bottom Capacity & Practice Allocation Strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.34 }}
              className="relative z-10 pt-6 border-t border-[var(--rule)] space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono-label text-[var(--mute)]">
                  {heroMetrics.allocationTitle}
                </span>
                <span className="font-semibold text-[var(--ink-soft)] tabular-nums">
                  {heroMetrics.launchesLabel}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
                {heroMetrics.allocationItems.map((item, idx) => {
                  const spanCls =
                    idx === 0
                      ? 'sm:col-span-4'
                      : idx === 1
                        ? 'sm:col-span-5'
                        : 'sm:col-span-3';
                  const toneCls =
                    item.tone === 'dark'
                      ? 'bg-[var(--ink)] text-[var(--paper)] font-bold'
                      : item.tone === 'accent'
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                        : 'hatched-track border border-[var(--rule-strong)] font-semibold text-[var(--ink-soft)]';
                  return (
                    <div
                      key={item.id}
                      className={`${spanCls} ${toneCls} h-8 rounded-xl px-3 flex items-center justify-between gap-1 text-xs whitespace-nowrap`}
                      title={`${item.label} ${item.pct}%`}
                    >
                      <span>{item.label}</span>
                      <span className="tabular-nums opacity-85">{item.pct}%</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </InteractiveSpotlightCard>

          {/* Right Architectural Visual + Clean Studio Action Strip */}
          <div className="@[820px]:col-span-5 flex flex-col gap-4">
            {/* Hero Visual Plate with Interactive Showcase Switcher & Animated KPI Overlay */}
            <motion.figure
              initial={{ opacity: 0.3, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="bento-card overflow-hidden flex-1 flex flex-col justify-between relative"
              style={{ borderRadius: '26px' }}
            >
              <div className="relative flex-1 overflow-hidden">
                <ParallaxFrame className="aspect-[16/11] h-full w-full" offset={18}>
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentSlide.id}
                      src={currentSlide.image}
                      alt={currentSlide.alt}
                      width={1408}
                      height={768}
                      decoding="async"
                      fetchPriority="high"
                      referrerPolicy="no-referrer"
                      initial={{ opacity: 0.35, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.35 }}
                      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                </ParallaxFrame>

                {/* Crisp Bottom-Right Media Plate Switcher Overlay */}
                {showcaseSlides.length > 1 && (
                  <div className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1 p-1 rounded-full bg-black/55 text-white border border-white/20">
                    <button
                      type="button"
                      onClick={() =>
                        setPlateIndex((i) => (i - 1 + showcaseSlides.length) % showcaseSlides.length)
                      }
                      aria-label="Previous showcase plate"
                      className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono-label text-[11px] px-1.5 tabular-nums text-white">
                      0{(plateIndex % showcaseSlides.length) + 1}/0{showcaseSlides.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPlateIndex((i) => (i + 1) % showcaseSlides.length)}
                      aria-label="Next showcase plate"
                      className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <figcaption className="p-4 sm:p-5 flex items-center justify-between gap-4 bg-[var(--surface)] border-t border-[var(--rule)]">
                <div className="flex items-center gap-3.5 min-w-0">
                  {currentSlide.kind === 'studio' ? (
                    <CircularProgressRing percent={heroMetrics.referralRate} color="var(--ok)" size={50} />
                  ) : (
                    <span className="w-12 h-12 rounded-2xl bg-[var(--tint-lavender)] border border-[var(--rule)] flex items-center justify-center font-mono-label font-bold text-[var(--accent-display)] shrink-0 tabular-nums">
                      0{(plateIndex % showcaseSlides.length) + 1}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold leading-tight truncate">{currentSlide.title}</div>
                    <div className="text-xs text-[var(--mute)] mt-0.5 truncate">
                      {currentSlide.subtitle}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    currentSlide.kind === 'case-study'
                      ? navigate({ page: 'case-study', slug: currentSlide.slug })
                      : navigate({ page: 'contact' })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[var(--accent-soft)] text-[var(--accent-display)] rounded-xl hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>
                    {currentSlide.kind === 'studio' ? heroMetrics.slotsOpenLabel : currentSlide.ctaLabel}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </figcaption>
            </motion.figure>

            {/* Sleek Architectural Workspace Action Strip (3 clean functional cards) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-3 gap-3"
            >
              <button
                type="button"
                onClick={() => navigate({ page: 'desk', tab: 'builder' })}
                className="group bento-card p-4 text-left flex flex-col justify-between gap-2 hover:border-[var(--accent-display)] transition-all"
                style={{ borderRadius: '18px' }}
              >
                <div className="flex items-center justify-between">
                  <LayoutDashboard className="w-4 h-4 text-[var(--accent-display)]" />
                  <ArrowUpRight className="w-3.5 h-3.5 text-[var(--mute)] group-hover:text-[var(--accent-display)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
                <div>
                  <div className="text-xs font-bold leading-tight text-[var(--ink)]">
                    Visual Builder
                  </div>
                  <div className="text-[11px] text-[var(--mute)] mt-0.5">Reorder sections</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate({ page: 'desk', tab: 'theme' })}
                className="group bento-card p-4 text-left flex flex-col justify-between gap-2 hover:border-[var(--accent-display)] transition-all"
                style={{ borderRadius: '18px' }}
              >
                <div className="flex items-center justify-between">
                  <Palette className="w-4 h-4 text-[var(--accent-display)]" />
                  <ArrowUpRight className="w-3.5 h-3.5 text-[var(--mute)] group-hover:text-[var(--accent-display)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
                <div>
                  <div className="text-xs font-bold leading-tight text-[var(--ink)]">
                    Theme Studio
                  </div>
                  <div className="text-[11px] text-[var(--mute)] mt-0.5">4 color kits</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate(currentUser ? { page: 'desk', tab: 'overview' } : { page: 'register' })
                }
                className="group bento-card p-4 text-left flex flex-col justify-between gap-2 hover:border-[var(--accent-display)] transition-all"
                style={{ borderRadius: '18px' }}
              >
                <div className="flex items-center justify-between">
                  {currentUser ? (
                    <UserCheck className="w-4 h-4 text-[var(--ok)]" />
                  ) : (
                    <LogIn className="w-4 h-4 text-[var(--accent-display)]" />
                  )}
                  <ArrowUpRight className="w-3.5 h-3.5 text-[var(--mute)] group-hover:text-[var(--accent-display)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
                <div>
                  <div className="text-xs font-bold leading-tight text-[var(--ink)]">
                    {currentUser ? 'Studio Desk' : 'Create Studio'}
                  </div>
                  <div className="text-[11px] text-[var(--mute)] mt-0.5">
                    {currentUser ? 'Open workspace' : 'Sign in / setup'}
                  </div>
                </div>
              </button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
