import { useEffect, useState } from 'react';
import { Check, FileText, Globe, Sparkles, Wand2 } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { FaqItem, PricingTierItem, ServiceItem } from '../../types/atelier';

interface GeneratedClientKit {
  studioName: string;
  tagline: string;
  announcementText: string;
  heroEyebrow: string;
  heroHeading: string;
  heroSubheading: string;
  heroCtaLabel: string;
  siteTitle: string;
  metaDescription: string;
  services: {
    title: string;
    summary: string;
    startingPrice: string;
    timeline: string;
    deliverables: string[];
  }[];
  pricingTiers: {
    name: string;
    badge: string;
    priceAmount: number;
    priceSuffix: string;
    summary: string;
    features: string[];
  }[];
  faqs: {
    label: string;
    question: string;
    answer: string;
  }[];
}

interface GeneratedCopyResult {
  title?: string;
  subtitle?: string;
  category?: string;
  readTime?: string;
  siteTitle?: string;
  metaDescription?: string;
  ogTitle?: string;
  ogDescription?: string;
  paragraphs?: string[];
}

const STARTER_BRIEFS = [
  {
    label: 'SaaS Product Studio',
    businessName: 'Helios Systems',
    industry: 'B2B AI & Workflow Software Design',
    audience: 'Series A–C SaaS founders and product teams',
    location: 'San Francisco & Remote',
    tone: 'Sharp, technical, architectural',
  },
  {
    label: 'Architecture Practice',
    businessName: 'Alder & Stone',
    industry: 'Residential & Cultural Architecture',
    audience: 'Private landowners and civic trusts',
    location: 'London & Edinburgh',
    tone: 'Editorial, restrained, tactile',
  },
  {
    label: 'Commerce Flagship',
    businessName: 'Kora Goods',
    industry: 'DTC Headless Ecommerce & Brand Packaging',
    audience: 'Design-conscious retail founders',
    location: 'New York, NY',
    tone: 'Warm, confident, conversion-focused',
  },
];

export function AiToolsView() {
  const { db, updateDb, getAuthToken, pushToast, navigate } = useAtelier();
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);

  // Client Kit Generator State
  const [businessName, setBusinessName] = useState('');
  const [industry, setIndustry] = useState('');
  const [audience, setAudience] = useState('');
  const [location, setLocation] = useState('');
  const [tone, setTone] = useState('Editorial, assured, and conversion-ready');
  const [kitLoading, setKitLoading] = useState(false);
  const [kitError, setKitError] = useState('');
  const [generatedKit, setGeneratedKit] = useState<GeneratedClientKit | null>(null);

  // Copy & SEO Studio State
  const [copyMode, setCopyMode] = useState<'seo' | 'blog'>('seo');
  const [copyPrompt, setCopyPrompt] = useState('');
  const [copyLoading, setCopyLoading] = useState(false);
  const [copyError, setCopyError] = useState('');
  const [copyResult, setCopyResult] = useState<GeneratedCopyResult | null>(null);

  useEffect(() => {
    fetch('/api/ai/status')
      .then((r) => r.json())
      .then((d) => setAiAvailable(Boolean(d.available)))
      .catch(() => setAiAvailable(false));
  }, []);

  const handleGenerateKit = async (e: React.FormEvent) => {
    e.preventDefault();
    setKitError('');
    const token = getAuthToken();
    if (!token) {
      setKitError('Sign in to Studio Desk to run AI generation.');
      return;
    }
    setKitLoading(true);
    try {
      const res = await fetch('/api/ai/client-kit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ businessName, industry, audience, location, tone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setKitError(data.error || 'Unable to generate client kit.');
        return;
      }
      setGeneratedKit(data as GeneratedClientKit);
      pushToast('Client site kit drafted by Gemini', 'success');
    } catch {
      setKitError('Network error while contacting AI service.');
    } finally {
      setKitLoading(false);
    }
  };

  const applyGeneratedKit = () => {
    if (!generatedKit) return;
    const now = new Date().toISOString();
    updateDb((prev) => {
      const nextServices: ServiceItem[] =
        generatedKit.services?.length > 0
          ? generatedKit.services.slice(0, 4).map((s, idx) => ({
              id: `srv-ai-${Date.now()}-${idx}`,
              number: `0${idx + 1}`,
              title: s.title,
              summary: s.summary,
              deliverables: s.deliverables?.length ? s.deliverables : ['Discovery', 'Delivery'],
              startingPrice: s.startingPrice || '$5,000',
              timeline: s.timeline || '4 weeks',
              featured: idx === 1,
            }))
          : prev.services;

      const nextTiers: PricingTierItem[] =
        generatedKit.pricingTiers?.length > 0
          ? generatedKit.pricingTiers.slice(0, 3).map((t, idx) => ({
              id: `tier-ai-${idx}`,
              badge: t.badge || `0${idx + 1}`,
              name: t.name,
              priceAmount: Number(t.priceAmount) || (idx + 1) * 4500,
              priceSuffix: t.priceSuffix || '/ fixed scope',
              summary: t.summary || '',
              features: t.features || [],
              ctaLabel: `Book ${t.name}`,
              highlighted: idx === 1,
              prefillTopic: nextServices[idx]?.title || 'Website design',
            }))
          : prev.pricingTiers;

      const nextFaqs: FaqItem[] =
        generatedKit.faqs?.length > 0
          ? generatedKit.faqs.slice(0, 4).map((f, idx) => ({
              id: `faq-ai-${idx}`,
              label: f.label || 'Scope',
              question: f.question,
              answer: f.answer,
              order: idx + 1,
            }))
          : prev.faqs;

      const nextPages = prev.pages.map((page) => {
        if (page.id !== 'page-home') return page;
        return {
          ...page,
          updatedAt: now,
          blocks: page.blocks.map((block) =>
            block.type === 'hero'
              ? {
                  ...block,
                  eyebrow: generatedKit.heroEyebrow || block.eyebrow,
                  heading: generatedKit.heroHeading || block.heading,
                  subheading: generatedKit.heroSubheading || block.subheading,
                  ctaLabel: generatedKit.heroCtaLabel || block.ctaLabel,
                }
              : block
          ),
        };
      });

      return {
        ...prev,
        brand: {
          ...prev.brand,
          studioName: generatedKit.studioName || businessName || prev.brand.studioName,
          tagline: generatedKit.tagline || prev.brand.tagline,
          announcementText: generatedKit.announcementText || prev.brand.announcementText,
          location: location.trim() || prev.brand.location,
        },
        seo: {
          ...prev.seo,
          siteTitle: generatedKit.siteTitle || `${generatedKit.studioName} — Website`,
          metaDescription: generatedKit.metaDescription || prev.seo.metaDescription,
          ogTitle: generatedKit.siteTitle || prev.seo.ogTitle,
          ogDescription: generatedKit.metaDescription || prev.seo.ogDescription,
        },
        pages: nextPages,
        services: nextServices,
        pricingTiers: nextTiers,
        faqs: nextFaqs,
        activity: [
          {
            id: `act-ai-${Date.now()}`,
            action: 'AI Client Kit Applied',
            detail: `Rebranded template for ${generatedKit.studioName || businessName}`,
            actor: prev.auth?.currentUser?.name || 'AI Launchpad',
            timestamp: now,
          },
          ...prev.activity,
        ],
      };
    }, true);
    pushToast(`Applied complete site kit for "${generatedKit.studioName}"`, 'success');
  };

  const handleGenerateCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    setCopyError('');
    const token = getAuthToken();
    if (!token) {
      setCopyError('Sign in to Studio Desk to run AI generation.');
      return;
    }
    setCopyLoading(true);
    try {
      const res = await fetch('/api/ai/copy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mode: copyMode,
          topic: copyPrompt,
          brandName: db.brand?.studioName || 'Northfield',
          tagline: db.brand?.tagline || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCopyError(data.error || 'Unable to draft content.');
        return;
      }
      setCopyResult(data as GeneratedCopyResult);
      pushToast(copyMode === 'blog' ? 'Journal draft ready' : 'SEO metadata ready', 'success');
    } catch {
      setCopyError('Network error while contacting AI service.');
    } finally {
      setCopyLoading(false);
    }
  };

  const applyCopyResult = () => {
    if (!copyResult) return;
    if (copyMode === 'seo') {
      updateDb((prev) => ({
        ...prev,
        seo: {
          ...prev.seo,
          siteTitle: copyResult.siteTitle || copyResult.title || prev.seo.siteTitle,
          metaDescription:
            copyResult.metaDescription || copyResult.subtitle || prev.seo.metaDescription,
          ogTitle: copyResult.ogTitle || copyResult.siteTitle || prev.seo.ogTitle,
          ogDescription:
            copyResult.ogDescription || copyResult.metaDescription || prev.seo.ogDescription,
        },
      }));
      pushToast('SEO metadata saved to Site Head & SEO Manager', 'success');
    } else {
      const title = copyResult.title || 'Untitled Studio Essay';
      const category =
        copyResult.category === 'Web' || copyResult.category === 'Strategy'
          ? copyResult.category
          : 'Design';
      updateDb((prev) => ({
        ...prev,
        posts: [
          {
            id: `post-ai-${Date.now()}`,
            slug: `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
            title,
            category,
            publishedAt: new Date().toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
            readTime: copyResult.readTime || '4 min read',
            featured: false,
            image: '/src/assets/images/journal_editorial_feature_1796461042055.jpg',
            imageAlt: `${title} editorial feature`,
            excerpt: copyResult.subtitle || copyResult.paragraphs?.[0] || '',
            body: copyResult.paragraphs?.length
              ? copyResult.paragraphs
              : [copyResult.subtitle || 'Drafted inside ATELIER AI Launchpad.'],
            author: prev.auth?.currentUser?.name || db.brand?.greetingName || 'Studio Partner',
            published: true,
          },
          ...prev.posts,
        ],
      }));
      pushToast('Published article to Studio Journal', 'success');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono-label text-[var(--mute)] block mb-1">
            Server-Side Gemini 4 Hydrogen · Template Reusability Suite
          </span>
          <h1 className="font-display text-3xl sm:text-4xl">AI Launchpad</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate({ page: 'desk', tab: 'builder' })}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--rule)] bg-[var(--surface)] text-xs font-bold hover:border-[var(--accent-display)]"
          >
            <span>Open Visual Builder</span>
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--ink)] text-[var(--paper)] text-xs font-bold hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors"
          >
            <span>Preview Live Template</span>
          </button>
        </div>
      </div>

      {aiAvailable === false && (
        <div
          className="p-4 rounded-2xl border border-[var(--hot)]/40 bg-[var(--surface)] text-xs text-[var(--ink-soft)]"
          role="alert"
        >
          <span className="font-bold text-[var(--hot)] block mb-1">
            Gemini API Key Not Detected on Server
          </span>
          Add <code className="font-mono">GEMINI_API_KEY</code> in the AI Studio{' '}
          <strong>Settings &gt; Secrets</strong> panel (or <code className="font-mono">.env</code>)
          to run live generation across your template.
        </div>
      )}

      {/* 1. One-Click Client Brand & Site Kit Generator */}
      <div className="bento-card p-6 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--rule)] pb-5">
          <div>
            <div className="flex items-center gap-2 font-mono-label text-[var(--accent-display)] mb-1">
              <Wand2 className="w-3.5 h-3.5" />
              <span>Template Project Adapter</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl">
              Generate a Complete Client Brand Kit
            </h2>
            <p className="text-xs text-[var(--ink-soft)] mt-1 max-w-2xl">
              Repurpose this entire template for a new client or industry in seconds. Generates
              brand naming, hero copy, services, pricing packages, FAQs, and SEO metadata ready to
              apply in one click.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {STARTER_BRIEFS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setBusinessName(preset.businessName);
                  setIndustry(preset.industry);
                  setAudience(preset.audience);
                  setLocation(preset.location);
                  setTone(preset.tone);
                }}
                className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--rule)] bg-[var(--surface-soft)] hover:border-[var(--accent)] transition-colors"
              >
                Use {preset.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleGenerateKit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="ai-biz" className="font-mono-label text-[var(--mute)] block mb-1">
              Client / Studio Name *
            </label>
            <input
              id="ai-biz"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Helios Systems"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] text-sm"
            />
          </div>

          <div>
            <label htmlFor="ai-industry" className="font-mono-label text-[var(--mute)] block mb-1">
              Industry / Niche *
            </label>
            <input
              id="ai-industry"
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g. Fintech Product Design"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] text-sm"
            />
          </div>

          <div>
            <label htmlFor="ai-audience" className="font-mono-label text-[var(--mute)] block mb-1">
              Target Buyer
            </label>
            <input
              id="ai-audience"
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g. Seed–Series B Founders"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] text-sm"
            />
          </div>

          <div>
            <label htmlFor="ai-location" className="font-mono-label text-[var(--mute)] block mb-1">
              Location
            </label>
            <input
              id="ai-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Austin, TX"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] text-sm"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label htmlFor="ai-tone" className="font-mono-label text-[var(--mute)] block mb-1">
              Brand Voice Guidelines
            </label>
            <input
              id="ai-tone"
              type="text"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] text-sm"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={kitLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold hover:opacity-90 disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>{kitLoading ? 'Drafting Site Kit...' : 'Generate Client Kit'}</span>
            </button>
          </div>
        </form>

        {kitError && (
          <div className="p-3 rounded-xl bg-[var(--paper-2)] border border-[var(--hot)]/40 text-xs text-[var(--hot)]">
            {kitError}
          </div>
        )}

        {generatedKit && (
          <div className="p-5 rounded-2xl bg-[var(--surface-soft)] border border-[var(--rule-strong)] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--rule)]">
              <div>
                <div className="font-mono-label text-[var(--accent-display)]">
                  Preview Ready · {generatedKit.studioName}
                </div>
                <div className="font-display text-xl mt-0.5">{generatedKit.heroHeading}</div>
                <p className="text-xs text-[var(--ink-soft)] mt-1">
                  {generatedKit.heroSubheading}
                </p>
              </div>
              <button
                type="button"
                onClick={applyGeneratedKit}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] text-xs font-bold shrink-0"
              >
                <Check className="w-4 h-4" />
                <span>Apply Full Kit to Template</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--rule)] space-y-1.5">
                <div className="font-mono-label text-[var(--mute)]">Services ({generatedKit.services?.length || 0})</div>
                {generatedKit.services?.slice(0, 3).map((s) => (
                  <div key={s.title} className="font-semibold">
                    {s.title} <span className="text-[var(--mute)]">· {s.startingPrice}</span>
                  </div>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--rule)] space-y-1.5">
                <div className="font-mono-label text-[var(--mute)]">Pricing Tiers ({generatedKit.pricingTiers?.length || 0})</div>
                {generatedKit.pricingTiers?.slice(0, 3).map((t) => (
                  <div key={t.name} className="font-semibold tabular-nums">
                    {t.name}{' '}
                    <span className="text-[var(--accent-display)]">
                      · ${Number(t.priceAmount).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--rule)] space-y-1">
                <div className="font-mono-label text-[var(--mute)]">SEO &amp; Announcement</div>
                <div className="font-semibold truncate">{generatedKit.siteTitle}</div>
                <div className="text-[var(--ink-soft)] line-clamp-2">{generatedKit.announcementText}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. SEO Metadata & Journal Draft Generator */}
      <div className="bento-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-mono-label text-[var(--mute)]">Editorial &amp; Search Lab</div>
            <h2 className="font-display text-2xl mt-0.5">SEO &amp; Journal Copy Copilot</h2>
          </div>
          <div className="inline-flex p-1 rounded-full bg-[var(--paper-2)] border border-[var(--rule)]">
            <button
              type="button"
              onClick={() => {
                setCopyMode('seo');
                setCopyResult(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold ${
                copyMode === 'seo'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--ink-soft)]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>SEO Pack</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCopyMode('blog');
                setCopyResult(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold ${
                copyMode === 'blog'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--ink-soft)]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Journal Essay</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleGenerateCopy} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={copyPrompt}
            onChange={(e) => setCopyPrompt(e.target.value)}
            placeholder={
              copyMode === 'seo'
                ? 'Describe target keywords & audience (e.g. Fintech product studio London)'
                : 'Essay topic (e.g. Why reusable design tokens speed up client launches)'
            }
            className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] text-sm"
          />
          <button
            type="submit"
            disabled={copyLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] text-xs font-bold whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{copyLoading ? 'Generating...' : copyMode === 'seo' ? 'Optimize SEO' : 'Draft Essay'}</span>
          </button>
        </form>

        {copyError && (
          <div className="p-3 rounded-xl bg-[var(--paper-2)] border border-[var(--hot)]/40 text-xs text-[var(--hot)]">
            {copyError}
          </div>
        )}

        {copyResult && (
          <div className="p-5 rounded-2xl bg-[var(--surface-soft)] border border-[var(--rule)] space-y-4 text-sm">
            {copyMode === 'seo' ? (
              <>
                <div>
                  <div className="font-mono-label text-[var(--mute)]">Title Tag</div>
                  <div className="font-bold mt-0.5">{copyResult.siteTitle || copyResult.title}</div>
                </div>
                <div>
                  <div className="font-mono-label text-[var(--mute)]">Meta Description</div>
                  <p className="text-xs text-[var(--ink-soft)] mt-0.5">
                    {copyResult.metaDescription || copyResult.subtitle}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div>
                  <div className="font-mono-label text-[var(--accent-display)]">
                    {copyResult.category || 'Design'} · {copyResult.readTime || '4 min read'}
                  </div>
                  <h3 className="font-display text-2xl mt-1">{copyResult.title}</h3>
                  <p className="text-xs text-[var(--ink-soft)] mt-1">{copyResult.subtitle}</p>
                </div>
                <div className="space-y-2 text-xs text-[var(--ink-soft)] leading-relaxed">
                  {copyResult.paragraphs?.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </>
            )}

            <button
              type="button"
              onClick={applyCopyResult}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold"
            >
              <Check className="w-3.5 h-3.5" />
              <span>
                {copyMode === 'seo' ? 'Apply to SEO Manager' : 'Publish to Studio Journal'}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
