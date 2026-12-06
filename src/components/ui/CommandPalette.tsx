import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Moon,
  Palette,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';

interface PaletteAction {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  icon: 'page' | 'desk' | 'work' | 'post' | 'theme';
  run: () => void;
}

export function CommandPalette() {
  const { db, commandOpen, setCommandOpen, setIndexOpen, navigate, toggleThemeMode } = useAtelier();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandOpen]);

  const actions = useMemo<PaletteAction[]>(() => {
    const base: PaletteAction[] = [
      {
        id: 'nav-home',
        group: 'Live Site',
        title: 'Home — Studio Showcase',
        subtitle: 'Public studio landing experience',
        icon: 'page',
        run: () => navigate({ page: 'home' }),
      },
      {
        id: 'nav-index',
        group: 'Navigation',
        title: 'Open Full-Screen Studio Index',
        subtitle: 'Visual directory with route previews',
        icon: 'page',
        run: () => setIndexOpen(true),
      },
      {
        id: 'nav-work',
        group: 'Live Site',
        title: 'Portfolio Archive',
        subtitle: 'Filterable studio case studies',
        icon: 'work',
        run: () => navigate({ page: 'portfolio' }),
      },
      {
        id: 'nav-services',
        group: 'Live Site',
        title: 'Services & Fixed Pricing',
        subtitle: 'Identity, Web, Product & Strategy',
        icon: 'page',
        run: () => navigate({ page: 'services' }),
      },
      {
        id: 'nav-about',
        group: 'Live Site',
        title: `About ${db.brand?.studioName || 'Studio'}`,
        subtitle: 'Practice ethos and senior team',
        icon: 'page',
        run: () => navigate({ page: 'about' }),
      },
      {
        id: 'nav-blog',
        group: 'Live Site',
        title: 'Studio Journal',
        subtitle: 'Essays on design & systems',
        icon: 'post',
        run: () => navigate({ page: 'blog' }),
      },
      {
        id: 'nav-contact',
        group: 'Live Site',
        title: 'Start a Project / Contact',
        subtitle: 'Project brief and domain enquiry',
        icon: 'page',
        run: () => navigate({ page: 'contact' }),
      },
      {
        id: 'desk-overview',
        group: 'Studio Desk',
        title: 'Desk — Overview & KPIs',
        subtitle: 'Studio analytics & activity feed',
        icon: 'desk',
        run: () => navigate({ page: 'desk', tab: 'overview' }),
      },
      {
        id: 'desk-ai',
        group: 'Studio Desk',
        title: 'Desk — AI Launchpad & Client Kit',
        subtitle: 'Generate new client brand kits, SEO & copy with AI',
        icon: 'desk',
        run: () => navigate({ page: 'desk', tab: 'ai' }),
      },
      {
        id: 'desk-builder',
        group: 'Studio Desk',
        title: 'Desk — Visual Page Builder',
        subtitle: 'Drag blocks, edit properties & versions',
        icon: 'desk',
        run: () => navigate({ page: 'desk', tab: 'builder' }),
      },
      {
        id: 'desk-content',
        group: 'Studio Desk',
        title: 'Desk — Content Manager',
        subtitle: 'Blog, FAQs, Testimonials, Services & Team',
        icon: 'desk',
        run: () => navigate({ page: 'desk', tab: 'content' }),
      },
      {
        id: 'desk-leads',
        group: 'Studio Desk',
        title: 'Desk — Leads CRM',
        subtitle: 'Enquiries, status pipeline & CSV export',
        icon: 'desk',
        run: () => navigate({ page: 'desk', tab: 'leads' }),
      },
      {
        id: 'desk-theme',
        group: 'Studio Desk',
        title: 'Desk — Theme Customiser',
        subtitle: '4 curated presets, typography & radius',
        icon: 'theme',
        run: () => navigate({ page: 'desk', tab: 'theme' }),
      },
      {
        id: 'nav-login',
        group: 'Account',
        title: 'Sign In — Studio Desk Access',
        subtitle: 'Sign in with studio credentials or quick demo access',
        icon: 'desk',
        run: () => navigate({ page: 'login' }),
      },
      {
        id: 'nav-register',
        group: 'Account',
        title: 'Register — Create Studio Workspace',
        subtitle: 'Initialize your name and custom white-label brand',
        icon: 'desk',
        run: () => navigate({ page: 'register' }),
      },
      {
        id: 'action-theme',
        group: 'Appearance',
        title: `Switch to ${db.theme.mode === 'light' ? 'Dark' : 'Light'} Mode`,
        subtitle: 'Toggle paper / charcoal surface tokens',
        icon: 'theme',
        run: () => toggleThemeMode(),
      },
    ];

    const workActions: PaletteAction[] = db.caseStudies.map((cs) => ({
      id: `cs-${cs.id}`,
      group: 'Case Studies',
      title: cs.title,
      subtitle: `${cs.client} · ${cs.discipline}`,
      icon: 'work',
      run: () => navigate({ page: 'case-study', slug: cs.slug }),
    }));

    const postActions: PaletteAction[] = db.posts.map((post) => ({
      id: `post-${post.id}`,
      group: 'Journal',
      title: post.title,
      subtitle: `${post.category} · ${post.publishedAt}`,
      icon: 'post',
      run: () => navigate({ page: 'blog-post', slug: post.slug }),
    }));

    return [...base, ...workActions, ...postActions];
  }, [db.caseStudies, db.posts, db.theme.mode, navigate, toggleThemeMode]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 12);
    return actions.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!commandOpen) return null;

  const execute = (item: PaletteAction) => {
    item.run();
    setCommandOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Global command palette"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--rule-strong)] shadow-2xl overflow-hidden"
        style={{ borderRadius: 'var(--r)' }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setCommandOpen(false);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex((i) => Math.min(filtered.length - 1, i + 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex((i) => Math.max(0, i - 1));
          } else if (e.key === 'Enter' && filtered[selectedIndex]) {
            e.preventDefault();
            execute(filtered[selectedIndex]);
          }
        }}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--rule)]">
          <Search className="w-4 h-4 text-[var(--mute)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, case studies, desk tools, or actions..."
            aria-label="Command search"
            className="w-full bg-transparent text-sm focus:outline-none placeholder:text-[var(--mute)]"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            className="p-1 text-[var(--mute)] hover:text-[var(--ink)]"
            aria-label="Close command palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto atelier-scroll divide-y divide-[var(--rule)]">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-[var(--mute)]">
              No matching pages or studio commands found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => execute(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                    active ? 'bg-[var(--paper-2)]' : 'bg-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-[var(--mute)] shrink-0">
                      {item.icon === 'desk' && <LayoutDashboard className="w-4 h-4" />}
                      {item.icon === 'work' && <FolderKanban className="w-4 h-4" />}
                      {item.icon === 'post' && <FileText className="w-4 h-4" />}
                      {item.icon === 'page' && <ArrowRight className="w-4 h-4" />}
                      {item.icon === 'theme' &&
                        (db.theme.mode === 'light' ? (
                          <Moon className="w-4 h-4" />
                        ) : (
                          <Sun className="w-4 h-4" />
                        ))}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{item.title}</div>
                      <div className="text-xs text-[var(--mute)] truncate">{item.subtitle}</div>
                    </div>
                  </div>
                  <span className="font-mono-label text-[var(--mute)] shrink-0">{item.group}</span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--paper-2)] border-t border-[var(--rule)] font-mono-label text-[var(--mute)]">
          <span>↑↓ Navigate · Enter Select</span>
          <span className="flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5" />
            <span>Esc Close</span>
          </span>
        </div>
      </div>
    </div>
  );
}
