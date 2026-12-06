import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';
import { BlockRenderer } from '../site/BlockRenderer';
import { FaqAccordion } from '../site/ConversionBands';

export function ServicesPage() {
  const { db, navigate } = useAtelier();
  const servicesPage = db.pages.find((p) => p.id === 'page-services');

  return (
    <div>
      <section className="pt-12 pb-4">
        <div className="atelier-wrap">
          <span className="font-mono-label text-[var(--mute)] block mb-3">
            {db.brand?.studioName || 'Northfield'} Capabilities &amp; Fixed Scopes
          </span>
          <h1 className="font-display text-4xl sm:text-6xl leading-[0.96] max-w-3xl">
            Four disciplines.{' '}
            <em className="font-editorial-italic text-[var(--accent-display)]">Senior</em> delivery.
          </h1>
        </div>
      </section>

      {servicesPage?.blocks.map((block) => (
        <BlockRenderer key={block.id} block={block} />
      ))}

      <section className="py-10 lg:py-16">
        <div className="atelier-wrap grid grid-cols-1 gap-5">
          {db.services.map((svc) => (
            <div
              key={svc.id}
              className="bento-card p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start hover:border-[var(--accent-display)] transition-colors"
            >
              <div className="lg:col-span-4">
                <span className="font-mono-label text-[var(--mute)] block mb-2 tabular-nums">
                  {svc.number} · {svc.timeline}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl">{svc.title}</h2>
                <div className="font-display text-xl text-[var(--accent-display)] mt-2 tabular-nums">
                  from {svc.startingPrice}
                </div>
              </div>
              <div className="lg:col-span-5">
                <p className="text-base text-[var(--ink-soft)] leading-relaxed">{svc.summary}</p>
              </div>
              <div className="lg:col-span-3">
                <ul className="space-y-2 text-sm mb-5">
                  {svc.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <span className="font-mono-label text-[var(--accent-display)]">→</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'contact', prefillTopic: svc.title })}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-display)] hover:underline underline-offset-4"
                >
                  <span>Scope {svc.title}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function AboutPage() {
  const { db } = useAtelier();
  const brandName = db.brand?.studioName || 'Northfield';
  const brandLoc = db.brand?.location || 'London E2';
  const aboutPage = db.pages.find((p) => p.id === 'page-about');

  return (
    <div>
      <section className="py-12 lg:py-16">
        <div className="atelier-wrap">
          <div className="bento-card p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="font-mono-label text-[var(--mute)] mb-4">
                {brandName} Studio · Est. 2017 · {brandLoc}
              </div>
              <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl leading-[0.96] mb-6">
                Small by choice.{' '}
                <em className="font-editorial-italic text-[var(--accent-display)]">Senior</em> by craft.
              </h1>
              <p className="text-lg text-[var(--ink-soft)] leading-relaxed max-w-2xl">
                We founded {brandName} to replace bloated agency hand-offs with direct collaboration between founders, product leaders, and senior designers who write clean code and sharp prose.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div
                className="aspect-[16/10] overflow-hidden border border-[var(--rule)] bg-[var(--paper-2)]"
                style={{ borderRadius: 'var(--r)' }}
              >
                <img
                  src="/src/assets/images/hero_studio_atelier_1796461039515.jpg"
                  alt={`${brandName} Studio worktable`}
                  width={1408}
                  height={768}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {aboutPage?.blocks.map((block) => (
        <BlockRenderer key={block.id} block={block} />
      ))}
    </div>
  );
}

export function BlogPage() {
  const { db, navigate } = useAtelier();
  const [cat, setCat] = useState<'All' | 'Design' | 'Web' | 'Strategy'>('All');
  const published = db.posts.filter((p) => p.published);
  const filtered = cat === 'All' ? published : published.filter((p) => p.category === cat);

  return (
    <section className="py-12 lg:py-20">
      <div className="atelier-wrap">
        <div className="bento-card p-7 sm:p-10 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="font-mono-label text-[var(--mute)] mb-2">Studio Journal · Essays</div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[0.96]">
              Notes from <em className="font-editorial-italic text-[var(--accent-display)]">practice.</em>
            </h1>
          </div>
          <div
            className="flex flex-wrap gap-1 p-1 rounded-full bg-[var(--paper-2)] border border-[var(--rule)]"
            role="tablist"
            aria-label="Filter articles"
          >
            {(['All', 'Design', 'Web', 'Strategy'] as const).map((c) => {
              const active = cat === c;
              return (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCat(c)}
                  className={`relative px-3.5 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[var(--accent-ink)]'
                      : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="blog-cat-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{c}</span>
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bento-card p-10 text-center space-y-4">
            <div className="font-display text-2xl">No published essays in {cat}.</div>
            <button
              type="button"
              onClick={() => setCat('All')}
              className="px-5 py-2.5 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold"
            >
              Show all essays
            </button>
          </div>
        ) : (
          <div className="bento-card px-6 sm:px-9 divide-y divide-[var(--rule)]">
            {filtered.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => navigate({ page: 'blog-post', slug: post.slug })}
                className="w-full py-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-baseline text-left group transition-colors"
              >
                <div className="lg:col-span-3 font-mono-label text-[var(--mute)]">
                  {post.category} · {post.publishedAt}
                </div>
                <div className="lg:col-span-6">
                  <h2 className="font-display text-2xl sm:text-3xl mb-2 group-hover:text-[var(--accent-display)] transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[var(--ink-soft)]">{post.excerpt}</p>
                </div>
                <div className="lg:col-span-3 lg:text-right font-mono-label text-[var(--accent-display)]">
                  {post.readTime} →
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function BlogPostPage({ slug }: { slug: string }) {
  const { db, navigate } = useAtelier();
  const post = db.posts.find((p) => p.slug === slug) || db.posts[0];
  if (!post) return null;

  return (
    <article className="py-12 lg:py-20">
      <div className="atelier-wrap max-w-3xl">
        <button
          type="button"
          onClick={() => navigate({ page: 'blog' })}
          className="inline-flex items-center gap-2 font-mono-label text-[var(--mute)] hover:text-[var(--accent-display)] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All essays</span>
        </button>

        <div className="bento-card p-7 sm:p-10 lg:p-12">
          <div className="font-mono-label text-[var(--mute)] mb-4">
            {post.category} · {post.publishedAt} · {post.readTime} · By {post.author}
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.0] mb-8">
            {post.title}
          </h1>

          {post.image && (
            <div
              className="aspect-[16/10] overflow-hidden border border-[var(--rule)] mb-10 bg-[var(--paper-2)]"
              style={{ borderRadius: 'var(--r-md)' }}
            >
              <img
                src={post.image}
                alt={post.imageAlt || post.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="space-y-6 text-lg text-[var(--ink-soft)] leading-[1.72]">
            {post.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export function ContactPage({
  prefillTopic,
  prefillBudget,
}: {
  prefillTopic?: string;
  prefillBudget?: string;
}) {
  const { db } = useAtelier();
  const contactPage = db.pages.find((p) => p.id === 'page-contact');

  return (
    <div>
      {contactPage?.blocks.map((block) => (
        <BlockRenderer
          key={block.id}
          block={block}
          prefillTopic={prefillTopic}
          prefillBudget={prefillBudget}
        />
      ))}
    </div>
  );
}

export function FaqPage() {
  return (
    <FaqAccordion
      block={{
        id: 'faq-page',
        type: 'faq',
        label: 'FAQ',
        visible: true,
        eyebrow: 'Studio Policy & Scope',
        heading: 'Answered, plainly.',
      }}
    />
  );
}

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const { db } = useAtelier();
  const isPrivacy = kind === 'privacy';
  const brandName = db.brand?.studioName || 'Northfield';
  const brandEmail = db.brand?.email || 'hello@northfield.studio';

  return (
    <section className="py-12 lg:py-20">
      <div className="atelier-wrap max-w-3xl">
        <div className="bento-card p-8 sm:p-10 space-y-6">
          <div className="font-mono-label text-[var(--mute)]">
            {brandName} Studio · Legal Documentation
          </div>
          <h1 className="font-display text-4xl sm:text-5xl">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Engagement'}
          </h1>
          <p className="text-base text-[var(--ink-soft)] leading-relaxed">
            {isPrivacy
              ? 'ATELIER v5 stores your edited pages, leads, media metadata, and theme tokens locally inside your browser localStorage. No third-party ad trackers, behavioral cookies, or external analytics beacons are embedded.'
              : 'All studio engagements are quoted in writing with fixed milestone deliverables, explicit revision counts, and transparent hand-off ownership upon final invoice settlement.'}
          </p>
          <p className="text-base text-[var(--ink-soft)] leading-relaxed">
            {isPrivacy
              ? 'When you export a JSON or ZIP workspace backup, all data remains solely on your device unless you connect your own Supabase instance via the documented adapter in Studio Desk → Settings.'
              : `Questions regarding intellectual property transfer or ongoing Partner retainers can be directed to ${brandEmail}.`}
          </p>
        </div>
      </div>
    </section>
  );
}

export function ThankYouPage({ leadName }: { leadName?: string }) {
  const { navigate } = useAtelier();
  return (
    <section className="py-20 lg:py-28">
      <div className="atelier-wrap max-w-2xl">
        <div className="bento-card p-8 sm:p-12">
          <div className="inline-flex items-center gap-2 font-mono-label text-[var(--ok)] mb-4">
            <CheckCircle2 className="w-4 h-4" />
            <span>Brief logged in Studio Desk</span>
          </div>
          <h1 className="font-display text-4xl sm:text-6xl leading-[0.98] mb-6">
            Thank you{leadName ? `, ${leadName}` : ''}.
          </h1>
          <p className="text-lg text-[var(--ink-soft)] leading-relaxed mb-10">
            Your enquiry has been recorded in the Studio Desk Leads CRM. Our partners review every brief personally and reply within one working day.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'desk', tab: 'leads' })}
              className="px-6 py-3.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold rounded-xl"
            >
              Inspect Lead in Studio Desk
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="px-6 py-3.5 border border-[var(--rule-strong)] bg-[var(--surface-soft)] text-sm font-semibold rounded-xl hover:bg-[var(--paper-2)] transition-colors"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function NotFoundPage() {
  const { navigate } = useAtelier();
  return (
    <section className="py-20 lg:py-28">
      <div className="atelier-wrap max-w-2xl">
        <div className="bento-card p-8 sm:p-12">
          <div className="font-display-light text-8xl sm:text-9xl text-[var(--accent-display)] leading-none mb-4 tabular-nums">
            404
          </div>
          <h1 className="font-display text-4xl sm:text-5xl mb-4">Page not found in index.</h1>
          <p className="text-base text-[var(--ink-soft)] mb-8 leading-relaxed">
            The requested studio route does not exist or has moved. Return to the main showcase or jump into Studio Desk.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="px-6 py-3.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold rounded-xl"
            >
              Back to Home
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'desk', tab: 'overview' })}
              className="px-6 py-3.5 border border-[var(--rule-strong)] bg-[var(--surface-soft)] text-sm font-semibold rounded-xl"
            >
              Open Studio Desk
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
