import { useEffect, useState } from 'react';
import { ArrowUpRight, Moon, Sun, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';
import { SiteRoute } from '../../types/atelier';

interface IndexItem {
  num: string;
  label: string;
  subtitle: string;
  image: string;
  route: SiteRoute;
}

const INDEX_ITEMS: IndexItem[] = [
  {
    num: '01',
    label: 'Studio Home',
    subtitle: 'Overview, selected work & fixed scopes',
    image: '/src/assets/images/hero_studio_atelier_1796461039515.jpg',
    route: { page: 'home' },
  },
  {
    num: '02',
    label: 'Disciplines & Pricing',
    subtitle: 'Brand systems, editorial web & product design',
    image: '/src/assets/images/work_lumen_interface_1796461041928.jpg',
    route: { page: 'services' },
  },
  {
    num: '03',
    label: 'Work Archive',
    subtitle: 'Sample case studies with measured outcomes',
    image: '/src/assets/images/work_northstar_identity_1796461040504.jpg',
    route: { page: 'portfolio' },
  },
  {
    num: '04',
    label: 'Practice & Partners',
    subtitle: 'East London studio manifesto and senior team',
    image: '/src/assets/images/work_commonground_editorial_1796461041785.jpg',
    route: { page: 'about' },
  },
  {
    num: '05',
    label: 'Studio Journal',
    subtitle: 'Essays on typography, systems & performance',
    image: '/src/assets/images/journal_editorial_feature_1796461042055.jpg',
    route: { page: 'blog' },
  },
  {
    num: '06',
    label: 'Start a Project',
    subtitle: 'Domain intake & project scoping form',
    image: '/src/assets/images/work_fieldwork_platform_1796461041535.jpg',
    route: { page: 'contact' },
  },
  {
    num: '07',
    label: 'Studio Desk CMS',
    subtitle: 'Visual page builder, Leads CRM & theme tokens',
    image: '/src/assets/images/work_lumen_interface_1796461041928.jpg',
    route: { page: 'desk', tab: 'builder' },
  },
  {
    num: '08',
    label: 'Sign In / Register',
    subtitle: 'Access or initialize your studio workspace',
    image: '/src/assets/images/hero_studio_atelier_1796461039515.jpg',
    route: { page: 'login' },
  },
];

export function IndexOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { db, navigate, toggleThemeMode } = useAtelier();
  const [hoveredIdx, setHoveredIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const activeItem = INDEX_ITEMS[hoveredIdx] || INDEX_ITEMS[0];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-[var(--monolith-bg)] text-[var(--monolith-ink)] flex flex-col overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Full Studio Index Navigation"
        >
          {/* Top Bar */}
          <div className="atelier-wrap w-full h-16 flex items-center justify-between border-b border-[var(--monolith-rule)] shrink-0">
            <span className="font-mono-label text-[var(--monolith-mute)]">
              {db.brand?.studioName || 'Northfield'} Studio · Navigation Index
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleThemeMode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[var(--monolith-rule)] hover:border-[var(--monolith-ink)] transition-colors"
              >
                {db.theme.mode === 'light' ? (
                  <>
                    <Moon className="w-3.5 h-3.5" />
                    <span>Obsidian Dark</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5" />
                    <span>Alabaster Light</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation index"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--monolith-ink)] text-[var(--monolith-bg)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors"
              >
                <span>Close</span>
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interactive Split Index Directory */}
          <div className="atelier-wrap flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 py-10 lg:py-14 items-center">
            <nav className="lg:col-span-7 divide-y divide-[var(--monolith-rule)] border-y border-[var(--monolith-rule)]">
              {INDEX_ITEMS.map((item, idx) => (
                <motion.button
                  key={item.num}
                  type="button"
                  initial={{ opacity: 0.5, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.03 }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onClick={() => {
                    navigate(item.route);
                    onClose();
                  }}
                  className="group w-full py-4 sm:py-5 flex items-baseline justify-between gap-4 text-left transition-colors hover:pl-2"
                >
                  <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                    <span className="font-mono-label text-[var(--monolith-mute)] tabular-nums shrink-0">
                      {item.num}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display text-2xl sm:text-4xl leading-tight group-hover:text-[var(--monolith-accent)] transition-colors truncate">
                        {item.label}
                      </div>
                      <div className="text-xs sm:text-sm text-[var(--monolith-ink-soft)] mt-0.5 truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-[var(--monolith-mute)] group-hover:text-[var(--monolith-accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </motion.button>
              ))}
            </nav>

            {/* Right Hover Preview Plate */}
            <div className="hidden lg:flex lg:col-span-5 flex-col gap-4">
              <div className="aspect-[4/3] w-full overflow-hidden border border-[var(--monolith-rule)] bg-[var(--monolith-surface)] relative">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeItem.num}
                    src={activeItem.image}
                    alt={activeItem.label}
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0.4, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.4 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>
              </div>
              <div className="flex items-center justify-between font-mono-label text-[var(--monolith-mute)]">
                <span>
                  {activeItem.num} · {activeItem.label}
                </span>
                <span>14 Field Lane · London E2</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
