import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { ConfirmDialog } from '../ui/ConfirmDialog';

type ContentTab = 'blog' | 'faqs' | 'testimonials' | 'services' | 'pricing' | 'metrics' | 'clients';

export function ContentManagerView() {
  const { db, updateDb, pushToast } = useAtelier();
  const [tab, setTab] = useState<ContentTab>('blog');
  const [deleteTarget, setDeleteTarget] = useState<{ kind: ContentTab; id: string } | null>(null);

  // Quick Add states
  const [newTitle, setNewTitle] = useState('');
  const [newSub, setNewSub] = useState('');

  const addItem = () => {
    const title = newTitle.trim();
    if (!title) return;

    if (tab === 'blog') {
      updateDb((prev) => ({
        ...prev,
        posts: [
          {
            id: `post-${Date.now()}`,
            slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            title,
            category: 'Design',
            publishedAt: new Date().toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
            readTime: '4 min read',
            featured: false,
            excerpt: newSub.trim() || 'Studio field note authored in ATELIER v5 Content Manager.',
            body: [
              newSub.trim() || 'Studio field note authored in ATELIER v5 Content Manager.',
              'Edit this essay directly from the Content Manager.',
            ],
            author: 'Clara Vance',
            published: true,
          },
          ...prev.posts,
        ],
      }));
    } else if (tab === 'faqs') {
      updateDb((prev) => ({
        ...prev,
        faqs: [
          ...prev.faqs,
          {
            id: `faq-${Date.now()}`,
            label: 'Scope',
            question: title,
            answer: newSub.trim() || 'Agreed in writing prior to kickoff.',
            order: prev.faqs.length + 1,
          },
        ],
      }));
    } else if (tab === 'testimonials') {
      updateDb((prev) => ({
        ...prev,
        testimonials: [
          ...prev.testimonials,
          {
            id: `tst-${Date.now()}`,
            quoteLines: [title, 'and made our brand'],
            highlightWord: 'unmistakable.',
            author: newSub.trim() || 'Sample Client',
            company: 'Studio Partner (Sample)',
            role: 'Founder',
            isSamplePlaceholder: true,
          },
        ],
      }));
    } else if (tab === 'services') {
      updateDb((prev) => ({
        ...prev,
        services: [
          ...prev.services,
          {
            id: `srv-${Date.now()}`,
            number: `0${prev.services.length + 1}`,
            title,
            summary: newSub.trim() || 'Bespoke studio engagement.',
            deliverables: ['Discovery & audit', 'System delivery'],
            startingPrice: '$5,000',
            timeline: '4 weeks',
          },
        ],
      }));
    } else if (tab === 'clients') {
      updateDb((prev) => ({
        ...prev,
        clients: [
          ...prev.clients,
          {
            id: `cl-${Date.now()}`,
            name: title,
            sector: newSub.trim() || 'Design & Tech',
            year: '2026',
            isSamplePlaceholder: true,
          },
        ],
      }));
    }

    setNewTitle('');
    setNewSub('');
    pushToast('Content item created', 'success');
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    updateDb((prev) => {
      switch (deleteTarget.kind) {
        case 'blog':
          return { ...prev, posts: prev.posts.filter((p) => p.id !== deleteTarget.id) };
        case 'faqs':
          return { ...prev, faqs: prev.faqs.filter((f) => f.id !== deleteTarget.id) };
        case 'testimonials':
          return {
            ...prev,
            testimonials: prev.testimonials.filter((t) => t.id !== deleteTarget.id),
          };
        case 'services':
          return { ...prev, services: prev.services.filter((s) => s.id !== deleteTarget.id) };
        case 'clients':
          return { ...prev, clients: prev.clients.filter((c) => c.id !== deleteTarget.id) };
        default:
          return prev;
      }
    });
    setDeleteTarget(null);
    pushToast('Item deleted');
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono-label text-[var(--mute)] block mb-1">
          Structured Collections
        </span>
        <h1 className="font-display text-3xl sm:text-4xl">Content Manager</h1>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[var(--rule)] pb-4" role="tablist">
        {[
          { id: 'blog', label: `Journal (${db.posts.length})` },
          { id: 'faqs', label: `FAQs (${db.faqs.length})` },
          { id: 'testimonials', label: `Quotes (${db.testimonials.length})` },
          { id: 'services', label: `Services (${db.services.length})` },
          { id: 'pricing', label: `Pricing (${db.pricingTiers.length})` },
          { id: 'metrics', label: 'Hero KPIs' },
          { id: 'clients', label: `Clients (${db.clients.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id as ContentTab)}
            className={`px-4 py-2 text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
              tab === t.id
                ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                : 'bg-[var(--surface)] border-[var(--rule)] hover:border-[var(--ink)]'
            }`}
            style={{ borderRadius: 'var(--r-sm)' }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Add Bar (for list collections) */}
      {tab !== 'pricing' && tab !== 'metrics' && (
        <div className="p-4 border border-[var(--rule)] bg-[var(--surface)] grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder={
            tab === 'blog'
              ? 'New essay headline...'
              : tab === 'faqs'
                ? 'New question...'
                : tab === 'testimonials'
                  ? 'First line of quote...'
                  : tab === 'services'
                    ? 'New service discipline...'
                    : 'New client name...'
          }
          className="md:col-span-5 px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
        />
        <input
          type="text"
          value={newSub}
          onChange={(e) => setNewSub(e.target.value)}
          placeholder={
            tab === 'blog'
              ? 'Short excerpt...'
              : tab === 'faqs'
                ? 'Plain answer...'
                : tab === 'testimonials'
                  ? 'Author name...'
                  : tab === 'services'
                    ? 'Summary description...'
                    : 'Sector...'
          }
          className="md:col-span-5 px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
        />
        <button
          type="button"
          onClick={addItem}
          className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold bg-[var(--accent)] text-[var(--accent-ink)] whitespace-nowrap shrink-0"
          style={{ borderRadius: 'var(--r-sm)' }}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Entry</span>
        </button>
      </div>
      )}

      {/* Collection List */}
      <div className="border border-[var(--rule)] bg-[var(--surface)] divide-y divide-[var(--rule)]">
        {tab === 'blog' &&
          db.posts.map((post) => (
            <div key={post.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1 min-w-0 space-y-1">
                <input
                  type="text"
                  value={post.title}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      posts: prev.posts.map((p) =>
                        p.id === post.id ? { ...p, title: e.target.value } : p
                      ),
                    }))
                  }
                  aria-label="Edit post title"
                  className="w-full font-display text-xl bg-transparent border-b border-transparent focus:border-[var(--ink)] focus:outline-none"
                />
                <div className="font-mono-label text-[var(--mute)]">
                  {post.category} · {post.publishedAt} · {post.author}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    updateDb((prev) => ({
                      ...prev,
                      posts: prev.posts.map((p) =>
                        p.id === post.id ? { ...p, published: !p.published } : p
                      ),
                    }))
                  }
                  className={`px-3 py-1.5 text-xs font-bold border ${
                    post.published
                      ? 'border-[var(--ok)] text-[var(--ok)]'
                      : 'border-[var(--rule)] text-[var(--mute)]'
                  }`}
                >
                  {post.published ? 'Published' : 'Draft'}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget({ kind: 'blog', id: post.id })}
                  aria-label={`Delete ${post.title}`}
                  className="p-2 text-[var(--mute)] hover:text-[var(--hot)]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

        {tab === 'faqs' &&
          db.faqs.map((faq) => (
            <div key={faq.id} className="p-4 flex items-start justify-between gap-4">
              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      faqs: prev.faqs.map((f) =>
                        f.id === faq.id ? { ...f, question: e.target.value } : f
                      ),
                    }))
                  }
                  className="w-full font-display text-lg bg-transparent border-b border-[var(--rule)] pb-1"
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      faqs: prev.faqs.map((f) =>
                        f.id === faq.id ? { ...f, answer: e.target.value } : f
                      ),
                    }))
                  }
                  className="w-full text-sm text-[var(--ink-soft)] bg-transparent border border-[var(--rule)] p-2"
                />
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget({ kind: 'faqs', id: faq.id })}
                className="p-2 text-[var(--mute)] hover:text-[var(--hot)]"
                aria-label="Delete FAQ"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

        {tab === 'testimonials' &&
          db.testimonials.map((t) => (
            <div key={t.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex-1 space-y-1">
                <div className="font-display text-lg">
                  &ldquo;{t.quoteLines[0]} {t.quoteLines[1]} {t.highlightWord}&rdquo;
                </div>
                <div className="font-mono-label text-[var(--mute)]">
                  {t.author} · {t.company}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget({ kind: 'testimonials', id: t.id })}
                className="p-2 text-[var(--mute)] hover:text-[var(--hot)]"
                aria-label="Delete testimonial"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

        {tab === 'services' &&
          db.services.map((s) => (
            <div key={s.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-3">
                  <span className="font-mono-label text-[var(--mute)]">{s.number}</span>
                  <input
                    type="text"
                    value={s.title}
                    onChange={(e) =>
                      updateDb((prev) => ({
                        ...prev,
                        services: prev.services.map((sv) =>
                          sv.id === s.id ? { ...sv, title: e.target.value } : sv
                        ),
                      }))
                    }
                    className="font-display text-xl bg-transparent border-b border-transparent focus:border-[var(--ink)]"
                  />
                </div>
                <p className="text-xs text-[var(--ink-soft)]">{s.summary}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <input
                  type="text"
                  value={s.startingPrice}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      services: prev.services.map((sv) =>
                        sv.id === s.id ? { ...sv, startingPrice: e.target.value } : sv
                      ),
                    }))
                  }
                  aria-label="Starting price"
                  className="w-24 px-2 py-1 text-xs font-bold tabular-nums bg-[var(--paper)] border border-[var(--rule)]"
                />
                <button
                  type="button"
                  onClick={() => setDeleteTarget({ kind: 'services', id: s.id })}
                  className="p-2 text-[var(--mute)] hover:text-[var(--hot)]"
                  aria-label="Delete service"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

        {tab === 'clients' &&
          db.clients.map((c) => (
            <div key={c.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <div className="font-display text-xl">{c.name}</div>
                <div className="font-mono-label text-[var(--mute)]">
                  {c.sector} · {c.year} · Sample Roster
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget({ kind: 'clients', id: c.id })}
                className="p-2 text-[var(--mute)] hover:text-[var(--hot)]"
                aria-label="Delete client"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

        {tab === 'pricing' &&
          db.pricingTiers.map((tier) => (
            <div key={tier.id} className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-4 space-y-1.5">
                <input
                  type="text"
                  value={tier.badge}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      pricingTiers: prev.pricingTiers.map((t) =>
                        t.id === tier.id ? { ...t, badge: e.target.value } : t
                      ),
                    }))
                  }
                  aria-label="Tier badge"
                  className="font-mono-label text-[var(--accent-display)] bg-transparent border-b border-[var(--rule)] w-full"
                />
                <input
                  type="text"
                  value={tier.name}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      pricingTiers: prev.pricingTiers.map((t) =>
                        t.id === tier.id ? { ...t, name: e.target.value } : t
                      ),
                    }))
                  }
                  aria-label="Tier name"
                  className="font-display text-2xl bg-transparent border-b border-transparent focus:border-[var(--ink)] w-full"
                />
              </div>
              <div className="md:col-span-4 space-y-1.5">
                <label className="font-mono-label text-[var(--mute)] block">Price ($ USD)</label>
                <input
                  type="number"
                  value={tier.priceAmount}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      pricingTiers: prev.pricingTiers.map((t) =>
                        t.id === tier.id
                          ? { ...t, priceAmount: Math.max(0, Number(e.target.value) || 0) }
                          : t
                      ),
                    }))
                  }
                  className="w-36 px-3 py-1.5 text-sm font-bold tabular-nums bg-[var(--paper)] border border-[var(--rule)]"
                />
              </div>
              <div className="md:col-span-4 space-y-1.5">
                <label className="font-mono-label text-[var(--mute)] block">Button CTA</label>
                <input
                  type="text"
                  value={tier.ctaLabel}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      pricingTiers: prev.pricingTiers.map((t) =>
                        t.id === tier.id ? { ...t, ctaLabel: e.target.value } : t
                      ),
                    }))
                  }
                  className="w-full px-3 py-1.5 text-sm bg-[var(--paper)] border border-[var(--rule)]"
                />
              </div>
            </div>
          ))}

        {tab === 'metrics' && (
          <div className="p-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="font-mono-label text-[var(--mute)] block mb-1">Launches Caption</label>
                <input
                  type="text"
                  value={db.heroMetrics.launchesLabel}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      heroMetrics: { ...prev.heroMetrics, launchesLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
                />
              </div>
              <div>
                <label className="font-mono-label text-[var(--mute)] block mb-1">Referral Label</label>
                <input
                  type="text"
                  value={db.heroMetrics.referralLabel}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      heroMetrics: { ...prev.heroMetrics, referralLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
                />
              </div>
              <div>
                <label className="font-mono-label text-[var(--mute)] block mb-1">Referral %</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={db.heroMetrics.referralRate}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      heroMetrics: {
                        ...prev.heroMetrics,
                        referralRate: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm font-bold tabular-nums bg-[var(--paper)] border border-[var(--rule)]"
                />
              </div>
              <div>
                <label className="font-mono-label text-[var(--mute)] block mb-1">Open Slots Pill</label>
                <input
                  type="text"
                  value={db.heroMetrics.slotsOpenLabel}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      heroMetrics: { ...prev.heroMetrics, slotsOpenLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--rule)] grid grid-cols-1 sm:grid-cols-3 gap-4">
              {db.heroMetrics.allocationItems.map((item) => (
                <div key={item.id} className="p-3 bg-[var(--paper)] border border-[var(--rule)] space-y-2">
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) =>
                      updateDb((prev) => ({
                        ...prev,
                        heroMetrics: {
                          ...prev.heroMetrics,
                          allocationItems: prev.heroMetrics.allocationItems.map((al) =>
                            al.id === item.id ? { ...al, label: e.target.value } : al
                          ),
                        },
                      }))
                    }
                    className="w-full text-sm font-bold bg-transparent border-b border-[var(--rule)]"
                  />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={item.pct}
                    onChange={(e) =>
                      updateDb((prev) => ({
                        ...prev,
                        heroMetrics: {
                          ...prev.heroMetrics,
                          allocationItems: prev.heroMetrics.allocationItems.map((al) =>
                            al.id === item.id
                              ? { ...al, pct: Math.min(100, Math.max(0, Number(e.target.value) || 0)) }
                              : al
                          ),
                        },
                      }))
                    }
                    className="w-24 px-2 py-1 text-xs font-bold tabular-nums bg-[var(--surface)] border border-[var(--rule)]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete entry?"
        description="This immediately removes the item from both Studio Desk and the Live Site."
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
