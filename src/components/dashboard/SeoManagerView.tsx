import { useAtelier } from '../../context/AtelierContext';

export function SeoManagerView() {
  const { db, updateDb, pushToast } = useAtelier();

  const updateSeo = (patch: Partial<typeof db.seo>) => {
    updateDb((prev) => ({ ...prev, seo: { ...prev.seo, ...patch } }));
  };

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${db.pages
    .map((p) => `  <url>\n    <loc>${db.seo.canonicalDomain}${p.slug === '/' ? '' : p.slug}</loc>\n  </url>`)
    .join('\n')}\n</urlset>`;

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono-label text-[var(--mute)] block mb-1">
          Search & OpenGraph Metadata
        </span>
        <h1 className="font-display text-3xl sm:text-4xl">SEO & Sitemap</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 border border-[var(--rule)] bg-[var(--surface)] p-6 space-y-4">
          <div>
            <label className="font-mono-label text-[var(--mute)] block mb-1.5">
              HTML Document Title
            </label>
            <input
              type="text"
              value={db.seo.siteTitle}
              onChange={(e) => updateSeo({ siteTitle: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
            />
          </div>
          <div>
            <label className="font-mono-label text-[var(--mute)] block mb-1.5">
              Meta Description ({db.seo.metaDescription.length}/160)
            </label>
            <textarea
              rows={3}
              value={db.seo.metaDescription}
              onChange={(e) => updateSeo({ metaDescription: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-mono-label text-[var(--mute)] block mb-1.5">
                Canonical Domain
              </label>
              <input
                type="url"
                value={db.seo.canonicalDomain}
                onChange={(e) => updateSeo({ canonicalDomain: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
              />
            </div>
            <div>
              <label className="font-mono-label text-[var(--mute)] block mb-1.5">
                Robots Indexing
              </label>
              <select
                value={db.seo.robotsRule}
                onChange={(e) =>
                  updateSeo({ robotsRule: e.target.value as typeof db.seo.robotsRule })
                }
                className="w-full px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
              >
                <option value="index, follow">index, follow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </select>
            </div>
          </div>
          <button
            type="button"
            onClick={() => pushToast('SEO metadata synced to <head>', 'success')}
            className="px-4 py-2 text-xs font-bold bg-[var(--ink)] text-[var(--paper)]"
          >
            Sync Document Head
          </button>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="border border-[var(--rule)] bg-[var(--surface)] p-5 space-y-2">
            <div className="font-mono-label text-[var(--mute)]">Search Snippet Preview</div>
            <div className="text-xs text-[var(--ok)] truncate">{db.seo.canonicalDomain}</div>
            <div className="text-base font-bold text-[var(--accent)] leading-snug">
              {db.seo.siteTitle}
            </div>
            <p className="text-xs text-[var(--ink-soft)] leading-relaxed">
              {db.seo.metaDescription}
            </p>
          </div>

          <div className="border border-[var(--rule)] bg-[var(--surface)] p-5 space-y-2">
            <div className="font-mono-label text-[var(--mute)]">Generated sitemap.xml</div>
            <pre className="p-3 bg-[var(--paper)] border border-[var(--rule)] text-[11px] font-mono overflow-x-auto">
              {sitemapXml}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
