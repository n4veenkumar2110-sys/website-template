import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';
import { SiteRoute } from '../../types/atelier';
import { ScrollProgressLine } from '../ui/MotionPrimitives';

export function SiteHeader() {
  const { db, route, navigate, toggleThemeMode, setIndexOpen } = useAtelier();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; target: SiteRoute; activePages: string[] }[] = [
    { label: 'Services', target: { page: 'services' }, activePages: ['services'] },
    { label: 'Work', target: { page: 'portfolio' }, activePages: ['portfolio', 'case-study'] },
    { label: 'About', target: { page: 'about' }, activePages: ['about'] },
    { label: 'Journal', target: { page: 'blog' }, activePages: ['blog', 'blog-post'] },
    { label: 'Studio Desk', target: { page: 'desk', tab: 'overview' }, activePages: ['desk'] },
  ];

  const handleNav = (target: SiteRoute) => {
    setMobileOpen(false);
    navigate(target);
  };

  const brandName = db.brand?.studioName || 'Northfield';

  return (
    <>
      <ScrollProgressLine />

      {db.flags.maintenanceBanner && (
        <div className="bg-[var(--monolith-bg)] text-[var(--monolith-ink)] py-2 px-4 text-center font-mono-label border-b border-[var(--monolith-rule)]">
          {db.brand?.announcementText || 'Booking Q1 2027 · 2 studio slots remaining'}
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[color-mix(in_oklab,var(--surface)_94%,transparent)] backdrop-blur-sm">
        <div className="atelier-wrap flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Crisp Rounded Brand Mark + Studio Name */}
          <button
            type="button"
            onClick={() => handleNav({ page: 'home' })}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <span
              className="w-8 h-8 rounded-[10px] bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center font-display text-sm shadow-sm transition-transform group-hover:scale-105"
              aria-hidden="true"
            >
              {brandName.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-display text-base tracking-[-0.02em] text-[var(--ink)] group-hover:text-[var(--accent-display)] transition-colors">
              {brandName}
            </span>
          </button>

          {/* Zone 2: 5 concise navigation links inside a soft Bento pill track */}
          <nav
            className="hidden md:flex items-center gap-1 p-1 rounded-full bg-[var(--paper-2)]/75 border border-[var(--rule)]"
            aria-label="Primary"
          >
            {navItems.map((item) => {
              const isActive = item.activePages.includes(route.page);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNav(item.target)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-4 py-1.5 text-sm font-semibold rounded-full whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[var(--ink)]'
                      : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="header-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[var(--surface)] shadow-sm border border-[var(--rule)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary CTA on desktop, menu button on <md */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav({ page: 'contact' })}
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[var(--ink)] text-[var(--paper)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] rounded-full transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <span>Start a project</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden w-11 h-11 flex items-center justify-center rounded-xl border border-[var(--rule)] bg-[var(--surface)]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden border-t border-[var(--rule)] bg-[var(--surface)] px-5 py-4 space-y-1 shadow-xl"
            >
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNav(item.target)}
                  className="w-full text-left py-3 px-2 rounded-xl text-base font-semibold hover:bg-[var(--paper)] flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-4 h-4 text-[var(--mute)]" />
                </button>
              ))}
              <div className="pt-3 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleNav({ page: 'contact' })}
                  className="flex-1 py-3 px-4 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)] rounded-xl text-center"
                >
                  Start a project
                </button>
                <button
                  type="button"
                  onClick={() => handleNav({ page: 'login' })}
                  className="py-3 px-4 text-sm font-semibold border border-[var(--rule)] bg-[var(--paper)] rounded-xl"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setIndexOpen(true);
                  }}
                  className="py-3 px-4 text-sm font-semibold border border-[var(--rule)] bg-[var(--paper)] rounded-xl"
                >
                  Index
                </button>
                <button
                  type="button"
                  onClick={toggleThemeMode}
                  className="py-3 px-4 text-sm font-semibold border border-[var(--rule)] bg-[var(--paper)] rounded-xl"
                >
                  {db.theme.mode === 'light' ? 'Dark' : 'Light'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
