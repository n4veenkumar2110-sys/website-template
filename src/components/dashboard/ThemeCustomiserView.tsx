import { Check, Download, Moon, Sparkles, Sun } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { downloadTextFile } from '../../data/storage';
import { BrandConfig, ThemePresetId } from '../../types/atelier';

const PRESETS: {
  id: ThemePresetId;
  name: string;
  description: string;
  swatches: [string, string, string];
}[] = [
  {
    id: 'atelier-indigo',
    name: 'Soft Indigo Studio',
    description: 'Lavender-mist canvas, crisp white bento cards, and Iris Indigo accents.',
    swatches: ['#eef0fa', '#17182c', '#5449e0'],
  },
  {
    id: 'crextio-gold',
    name: 'Crextio Sunlit Gold',
    description: 'Warm sunlit linen, hairline hatched progress tracks, and deep charcoal ink.',
    swatches: ['#f6f2e7', '#1c1c1e', '#f3c44e'],
  },
  {
    id: 'piship-parchment',
    name: 'Editorial Parchment',
    description: 'Clean warm oat paper with classic maritime navy ink and editorial serif option.',
    swatches: ['#eae5d9', '#16181d', '#1e3d6b'],
  },
  {
    id: 'obsidian-noir',
    name: 'Obsidian Midnight',
    description: 'Crisp monochrome architecture for stark technical clarity and contrast.',
    swatches: ['#f1f2f5', '#121318', '#44475a'],
  },
];

export function ThemeCustomiserView() {
  const { db, updateDb, setThemeSettings, pushToast } = useAtelier();

  const updateBrand = (patch: Partial<BrandConfig>) => {
    updateDb((prev) => ({
      ...prev,
      brand: {
        ...(prev.brand || {
          studioName: 'Northfield',
          location: '14 Field Lane, London E2',
          email: 'hello@northfield.studio',
          greetingName: 'Studio Partner',
          tagline:
            'Identity, editorial web, and product systems for companies that want to be taken seriously.',
          announcementText: 'Booking Q1 2027 · 2 studio slots remaining',
        }),
        ...patch,
      },
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono-label text-[var(--mute)] block mb-1">
            Live Design Tokens · Reusable White-Label Brand Kit
          </span>
          <h1 className="font-display text-3xl sm:text-4xl">Theme &amp; Brand Kit</h1>
        </div>

        <button
          type="button"
          onClick={() => {
            downloadTextFile(
              `${(db.brand?.studioName || 'atelier').toLowerCase().replace(/\s+/g, '-')}-starter-kit.json`,
              JSON.stringify(db, null, 2),
              'application/json'
            );
            pushToast('Exported reusable project JSON starter kit', 'success');
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Reusable Starter JSON</span>
        </button>
      </div>

      {/* Reusable White-Label Identity Editor */}
      <div className="bento-card p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono-label text-[var(--accent-display)] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>White-Label Project Config</span>
            </div>
            <h2 className="font-display text-2xl">Adapt this template for your next client or project</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="brand-name" className="font-mono-label text-[var(--mute)] block mb-1.5">
              Brand / Studio Name
            </label>
            <input
              id="brand-name"
              type="text"
              value={db.brand?.studioName || ''}
              onChange={(e) => updateBrand({ studioName: e.target.value })}
              placeholder="Northfield"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] focus:border-[var(--accent)] focus:outline-none text-sm font-semibold"
            />
          </div>

          <div>
            <label htmlFor="brand-greeting" className="font-mono-label text-[var(--mute)] block mb-1.5">
              Desk Greeting Name
            </label>
            <input
              id="brand-greeting"
              type="text"
              value={db.brand?.greetingName || ''}
              onChange={(e) => updateBrand({ greetingName: e.target.value })}
              placeholder="Studio Partner"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] focus:border-[var(--accent)] focus:outline-none text-sm font-semibold"
            />
          </div>

          <div>
            <label htmlFor="brand-location" className="font-mono-label text-[var(--mute)] block mb-1.5">
              Location Label
            </label>
            <input
              id="brand-location"
              type="text"
              value={db.brand?.location || ''}
              onChange={(e) => updateBrand({ location: e.target.value })}
              placeholder="14 Field Lane, London E2"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] focus:border-[var(--accent)] focus:outline-none text-sm font-semibold"
            />
          </div>

          <div>
            <label htmlFor="brand-email" className="font-mono-label text-[var(--mute)] block mb-1.5">
              Contact Email
            </label>
            <input
              id="brand-email"
              type="email"
              value={db.brand?.email || ''}
              onChange={(e) => updateBrand({ email: e.target.value })}
              placeholder="hello@northfield.studio"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] focus:border-[var(--accent)] focus:outline-none text-sm font-semibold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="brand-tagline" className="font-mono-label text-[var(--mute)] block mb-1.5">
              Default Studio Tagline
            </label>
            <input
              id="brand-tagline"
              type="text"
              value={db.brand?.tagline || ''}
              onChange={(e) => updateBrand({ tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] focus:border-[var(--accent)] focus:outline-none text-sm"
            />
          </div>

          <div>
            <label htmlFor="brand-announcement" className="font-mono-label text-[var(--mute)] block mb-1.5">
              Top Announcement Bar Copy
            </label>
            <input
              id="brand-announcement"
              type="text"
              value={db.brand?.announcementText || ''}
              onChange={(e) => updateBrand({ announcementText: e.target.value })}
              placeholder="Booking Q3–Q4 design & build commissions · Two slots open"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] focus:border-[var(--accent)] focus:outline-none text-sm"
            />
          </div>
        </div>
      </div>

      {/* 4 Complete Curated Pinterest Presets */}
      <div>
        <div className="font-mono-label text-[var(--mute)] mb-3">Curated Bento Color Presets</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRESETS.map((preset) => {
            const active = db.theme.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setThemeSettings({ preset: preset.id });
                  pushToast(`Applied "${preset.name}" tokens`);
                }}
                className={`p-6 border text-left transition-all ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--tint-lavender)] shadow-md'
                    : 'border-[var(--rule)] bg-[var(--surface)] hover:border-[var(--accent-display)]'
                }`}
                style={{ borderRadius: 'var(--r)' }}
              >
                <div className="flex items-center justify-between gap-4 mb-3">
                  <div className="flex items-center gap-2">
                    {preset.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-6 h-6 rounded-full border border-black/20"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {active && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-[11px] font-bold">
                      <Check className="w-3 h-3" />
                      Active
                    </span>
                  )}
                </div>
                <div className="font-display text-2xl mb-1">{preset.name}</div>
                <p className="text-xs text-[var(--ink-soft)]">{preset.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode, Typography & Geometry Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bento-card p-5 space-y-3">
          <div className="font-mono-label text-[var(--mute)]">Surface Mode</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setThemeSettings({ mode: 'light' })}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-2 ${
                db.theme.mode === 'light'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                  : 'border-[var(--rule)] bg-[var(--surface-soft)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light Studio</span>
            </button>
            <button
              type="button"
              onClick={() => setThemeSettings({ mode: 'dark' })}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-2 ${
                db.theme.mode === 'dark'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                  : 'border-[var(--rule)] bg-[var(--surface-soft)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark Slate</span>
            </button>
          </div>
        </div>

        <div className="bento-card p-5 space-y-3">
          <div className="font-mono-label text-[var(--mute)]">Display Typeface</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setThemeSettings({ fontMode: 'grotesk' })}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border ${
                db.theme.fontMode === 'grotesk'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                  : 'border-[var(--rule)] bg-[var(--surface-soft)]'
              }`}
            >
              Bricolage Grotesk
            </button>
            <button
              type="button"
              onClick={() => setThemeSettings({ fontMode: 'serif' })}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border ${
                db.theme.fontMode === 'serif'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                  : 'border-[var(--rule)] bg-[var(--surface-soft)]'
              }`}
            >
              Fraunces Serif
            </button>
          </div>
        </div>

        <div className="bento-card p-5 space-y-3">
          <div className="font-mono-label text-[var(--mute)]">Corner Geometry</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setThemeSettings({ radius: 'architectural' })}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border ${
                db.theme.radius === 'architectural'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                  : 'border-[var(--rule)] bg-[var(--surface-soft)]'
              }`}
            >
              Soft Bento (22px)
            </button>
            <button
              type="button"
              onClick={() => setThemeSettings({ radius: 'sharp' })}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border ${
                db.theme.radius === 'sharp'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                  : 'border-[var(--rule)] bg-[var(--surface-soft)]'
              }`}
            >
              Editorial (4px)
            </button>
          </div>
        </div>
      </div>

      {/* Live Specimen Card */}
      <div className="bento-card p-8">
        <span className="font-mono-label text-[var(--mute)] block mb-2">
          Live Token Preview · Contrast Verified
        </span>
        <h2 className="font-display text-3xl sm:text-4xl mb-3">
          Clarity is <em className="font-editorial-italic text-[var(--accent-display)]">engineered</em>, not decorated.
        </h2>
        <p className="text-sm text-[var(--ink-soft)] max-w-xl mb-5">
          All headlines render via self-hosted Bricolage Grotesque Variable &amp; Fraunces Variable with hardware subpixel smoothing.
        </p>
        <span className="inline-block px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--accent)] text-[var(--accent-ink)]">
          Primary Action Token
        </span>
      </div>
    </div>
  );
}
