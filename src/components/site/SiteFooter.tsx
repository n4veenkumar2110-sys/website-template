import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { SiteRoute } from '../../types/atelier';
import { MagneticWrap } from '../ui/MotionPrimitives';

export function SiteFooter() {
  const { db, navigate, toggleThemeMode } = useAtelier();

  const brandName = db.brand?.studioName || 'Northfield';
  const brandLocation = db.brand?.location || '14 Field Lane, London E2';
  const brandEmail = db.brand?.email || 'hello@northfield.studio';

  const links: { label: string; route: SiteRoute }[] = [
    { label: 'Services', route: { page: 'services' } },
    { label: 'Work Archive', route: { page: 'portfolio' } },
    { label: 'About Practice', route: { page: 'about' } },
    { label: 'Journal', route: { page: 'blog' } },
    { label: 'FAQ', route: { page: 'faq' } },
    { label: 'Contact', route: { page: 'contact' } },
    { label: 'Sign In / Register', route: { page: 'login' } },
    { label: 'Studio Desk (CMS)', route: { page: 'desk', tab: 'overview' } },
  ];

  const legalLinks: { label: string; route: SiteRoute }[] = [
    { label: 'Privacy', route: { page: 'privacy' } },
    { label: 'Terms', route: { page: 'terms' } },
    { label: 'FAQ', route: { page: 'faq' } },
  ];

  return (
    <footer className="mt-8 bg-[var(--monolith-bg)] text-[var(--monolith-ink)] pt-20 pb-24 lg:pb-12 rounded-t-[28px] border-t border-[var(--monolith-rule)]">
      <div className="atelier-wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-[var(--monolith-rule)]">
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <h2 className="font-display-light text-5xl sm:text-6xl lg:text-7xl leading-[0.96] tracking-tight">
              Let&apos;s make something{' '}
              <em className="font-editorial-italic text-[var(--monolith-accent)]">worth keeping.</em>
            </h2>
            <div className="flex flex-wrap items-center gap-4">
              <MagneticWrap strength={4}>
                <button
                  type="button"
                  onClick={toggleThemeMode}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--monolith-rule)] text-xs font-semibold uppercase tracking-wider hover:bg-[var(--monolith-ink)] hover:text-[var(--monolith-bg)] transition-colors whitespace-nowrap shrink-0"
                >
                  {db.theme.mode === 'light' ? (
                    <>
                      <Moon className="w-3.5 h-3.5" />
                      <span>Dark Mode</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3.5 h-3.5" />
                      <span>Light Mode</span>
                    </>
                  )}
                </button>
              </MagneticWrap>
              <span className="font-mono-label text-[var(--monolith-mute)]">
                {brandLocation} · {brandEmail}
              </span>
            </div>
          </div>

          <nav className="lg:col-span-5 flex flex-col" aria-label="Footer navigation">
            {links.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.route)}
                className="group flex items-center justify-between py-3.5 border-b border-[var(--monolith-rule)] text-left font-display text-xl hover:text-[var(--monolith-accent)] hover:pl-1.5 transition-all"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-4 h-4 opacity-55 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 lg:pr-18 font-mono-label text-[var(--monolith-mute)]">
          <span>© 2026 {brandName} Studio · Built on ATELIER v5</span>
          <div className="flex items-center gap-5">
            {legalLinks.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.route)}
                className="hover:text-[var(--monolith-ink)] transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
