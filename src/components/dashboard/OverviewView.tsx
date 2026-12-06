import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Layers, Palette, Plus, UserCheck } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import {
  CircularProgressRing,
  CollaborateBoardSvg,
  CrextioDotBars,
  GiftSparkSvg,
  OrganizeCalendarSvg,
  SyncNotesSvg,
} from '../ui/BentoIllustrations';

export function OverviewView() {
  const { db, navigate, startCleanClientWorkspace } = useAtelier();
  const [range, setRange] = useState<'7D' | '30D'>('7D');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const greetingName = db.auth?.currentUser?.name || db.brand?.greetingName || 'Studio Partner';
  const brandName = db.brand?.studioName || 'Northfield';

  const daily = db.analytics?.dailyStats || [];
  const totalRouteViews = Object.values(db.analytics?.routeHits || {}).reduce((a, b) => a + b, 0);
  const chartData =
    range === '7D'
      ? daily.map((d) => ({ label: d.date, views: d.views, inquiries: d.inquiries }))
      : [
          { label: 'Views', views: totalRouteViews, inquiries: db.leads.length },
          {
            label: 'CTA Events',
            views: (db.analytics?.events || []).filter((e) => e.type !== 'pageview').length * 10,
            inquiries: db.leads.filter((l) => l.status !== 'Archived').length,
          },
          {
            label: 'Newsletter',
            views: db.newsletterSubscribers.length * 14,
            inquiries: db.newsletterSubscribers.length,
          },
          { label: 'CRM Leads', views: db.leads.length * 18, inquiries: db.leads.length },
        ];

  const maxViews = Math.max(1, ...chartData.map((d) => d.views));

  const publishedPagesCount = db.pages.filter((p) => p.status === 'published').length;
  const publishedPct = db.pages.length ? Math.round((publishedPagesCount / db.pages.length) * 100) : 100;
  const altPassed = db.media.filter((m) => m.alt.trim().length > 8).length;
  const altPct = db.media.length ? Math.round((altPassed / db.media.length) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* Row 1: Greeting Hero + 3 Illustrated Bento Action Cards */}
      <div className="bento-card p-6 sm:p-8 grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
        <div className="xl:col-span-5">
          <div className="font-mono-label text-[var(--accent-display)] mb-2">
            {brandName} Workspace · Server-Synced Studio Desk
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.06] mb-3">
            Welcome back, {greetingName}.
          </h1>
          <p className="text-sm text-[var(--ink-soft)] leading-relaxed max-w-md">
            Manage live sections with drag-and-drop, customize white-label brand tokens, and follow every incoming client enquiry.
          </p>
        </div>

        <div className="xl:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <button
            type="button"
            onClick={() => navigate({ page: 'desk', tab: 'builder' })}
            className="p-4 rounded-2xl border-2 border-dashed border-[var(--accent)]/40 bg-[var(--tint-lavender)] hover:border-[var(--accent)] flex flex-col items-center justify-center gap-2.5 text-center transition-colors"
          >
            <span className="w-10 h-10 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center shadow-sm">
              <Plus className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-[var(--ink)]">Edit Blocks</span>
          </button>

          <button
            type="button"
            onClick={() => navigate({ page: 'desk', tab: 'builder' })}
            className="bento-card p-4 text-left flex flex-col justify-between gap-3 hover:border-[var(--accent-display)] transition-colors"
            style={{ borderRadius: '18px' }}
          >
            <OrganizeCalendarSvg className="w-11 h-11" />
            <div>
              <div className="text-xs font-bold">Stay organized</div>
              <div className="text-[11px] text-[var(--mute)] mt-0.5">
                {db.pages.reduce((s, p) => s + p.blocks.length, 0)} live blocks
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate({ page: 'desk', tab: 'theme' })}
            className="bento-card p-4 text-left flex flex-col justify-between gap-3 hover:border-[var(--accent-display)] transition-colors"
            style={{ borderRadius: '18px' }}
          >
            <SyncNotesSvg className="w-11 h-11" />
            <div>
              <div className="text-xs font-bold">Brand &amp; tokens</div>
              <div className="text-[11px] text-[var(--mute)] mt-0.5">White-label kit</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate({ page: 'desk', tab: 'leads' })}
            className="bento-card p-4 text-left flex flex-col justify-between gap-3 hover:border-[var(--accent-display)] transition-colors"
            style={{ borderRadius: '18px' }}
          >
            <CollaborateBoardSvg className="w-11 h-11" />
            <div>
              <div className="text-xs font-bold">Leads pipeline</div>
              <div className="text-[11px] text-[var(--mute)] mt-0.5">
                {db.leads.length} enquiries
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Row 2: Activity Stream + Circular Health Rings + Mini Calendar & Crextio Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Notifications & Activity Bento Card */}
        <div className="lg:col-span-5 bento-card p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl">Recent Desk Activity</h2>
            <button
              type="button"
              onClick={() => navigate({ page: 'desk', tab: 'leads' })}
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-display)] hover:underline"
            >
              <span>Leads CRM</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {db.activity.slice(0, 3).map((act, idx) => (
              <div
                key={act.id}
                className="p-4 rounded-2xl border border-[var(--rule)] flex items-start justify-between gap-3"
                style={{
                  backgroundColor: idx === 0 ? 'var(--tint-lavender)' : 'var(--surface-soft)',
                }}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold flex items-center gap-2">
                    <span>{act.action}</span>
                    {idx === 0 && (
                      <span className="font-mono-label text-[10px] text-[var(--accent-display)] shrink-0">
                        · Latest
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--ink-soft)] mt-1 line-clamp-2">{act.detail}</p>
                </div>
                <span className="font-mono-label text-[11px] text-[var(--mute)] shrink-0">
                  {new Date(act.timestamp).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate({ page: 'desk', tab: 'leads' })}
            className="w-full py-2.5 px-4 rounded-xl bg-[var(--tint-lavender)] text-[var(--accent-display)] text-xs font-bold flex items-center justify-center gap-2 hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Review {db.leads.length} Enquiries</span>
          </button>
        </div>

        {/* Center Metrics: 2 Circular Progress Rings + Crextio Dot Chart */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="bento-card p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <CircularProgressRing percent={altPct} color="var(--ok)" size={52} />
                <div>
                  <div className="font-mono-label text-[10px] text-[var(--ok)]">WCAG MEDIA</div>
                  <div className="text-sm font-bold">Alt Audit</div>
                </div>
              </div>
              <p className="text-xs text-[var(--mute)]">
                {altPassed}/{db.media.length} assets verified
              </p>
            </div>

            <div className="bento-card p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <CircularProgressRing percent={publishedPct} color="var(--hot)" size={52} />
                <div>
                  <div className="font-mono-label text-[10px] text-[var(--hot)]">LIVE PAGES</div>
                  <div className="text-sm font-bold">Published</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'desk', tab: 'builder' })}
                className="text-xs font-bold text-left text-[var(--accent-display)] hover:underline"
              >
                Inspect pages →
              </button>
            </div>
          </div>

          <div className="bento-card p-5 flex-1 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold">Weekly Sprint Cadence</div>
                <div className="text-xs text-[var(--mute)]">Design &amp; QA Velocity</div>
              </div>
              <span className="font-display text-2xl tabular-nums">32h</span>
            </div>
            <CrextioDotBars />
          </div>
        </div>

        {/* Right: Mini Schedule Card (Pinterest Ref #1 Calendar) */}
        <div className="lg:col-span-3 bento-card p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl">Q1 Schedule</h2>
              <span className="font-mono-label text-[var(--accent-display)]">2027</span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-[var(--mute)] mb-2">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold tabular-nums">
              {[14, 15, 16, 17, 18, 19, 20].map((day) => (
                <span
                  key={day}
                  className={`py-1.5 rounded-full ${
                    day === 18
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold shadow-sm'
                      : 'text-[var(--ink-soft)]'
                  }`}
                >
                  {day}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[var(--rule)]">
            <div className="p-3 rounded-xl bg-[var(--tint-lavender)] text-xs">
              <div className="font-bold">Design system review</div>
              <div className="text-[var(--mute)] mt-0.5">11:00 AM · Partners</div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--tint-mint)] text-xs flex items-center justify-between">
              <div>
                <div className="font-bold">2 Studio slots open</div>
                <div className="text-[var(--mute)] mt-0.5">Fixed-scope Q1 intake</div>
              </div>
              <CheckCircle2 className="w-4 h-4 text-[var(--ok)] shrink-0" />
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Sample Site Traffic Chart + Reusable Template Promo Card (Pinterest Ref #1 "Go premium!") */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bento-card p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl">Studio Site Analytics</h2>
              <p className="text-xs text-[var(--mute)]">
                Live tracked route views &amp; CRM conversions · {totalRouteViews} total views
              </p>
            </div>
            <div className="flex p-1 rounded-full bg-[var(--paper)] border border-[var(--rule)]">
              {(['7D', '30D'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-3.5 py-1 rounded-full text-xs font-bold transition-colors ${
                    range === r
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--mute)]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="h-52 flex items-end gap-3 pt-6 border-b border-[var(--rule)] pb-2">
            {chartData.map((bar, i) => {
              const pct = Math.round((bar.views / maxViews) * 100);
              const isHover = hoveredIdx === i;
              return (
                <div
                  key={bar.label}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer relative"
                >
                  {isHover && (
                    <div className="absolute -top-2 px-2.5 py-1 rounded-lg bg-[var(--ink)] text-[var(--paper)] font-mono-label text-[11px] whitespace-nowrap z-10 shadow-md">
                      {bar.views} views · {bar.inquiries} leads
                    </div>
                  )}
                  <div
                    className="w-full max-w-[42px] rounded-t-xl transition-all duration-300"
                    style={{
                      height: `${Math.max(16, pct)}%`,
                      backgroundColor: isHover ? 'var(--accent)' : 'var(--accent-display)',
                      opacity: isHover ? 1 : 0.72,
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex gap-3 pt-2.5">
            {chartData.map((bar) => (
              <div key={bar.label} className="flex-1 text-center font-mono-label text-[var(--mute)]">
                {bar.label}
              </div>
            ))}
          </div>
        </div>

        {/* Reusable Template Starter Card (Pinterest Ref #1 "Go premium!") */}
        <div
          className="lg:col-span-4 bg-[var(--accent)] text-[var(--accent-ink)] p-7 flex flex-col justify-between gap-6 shadow-[var(--shadow-float)] relative overflow-hidden"
          style={{ borderRadius: '24px' }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-white/10"
          />
          <div className="flex items-start justify-between gap-3">
            <GiftSparkSvg className="w-14 h-14 shrink-0" />
            <span className="px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold">
              Reusable Kit
            </span>
          </div>

          <div>
            <h2 className="font-display text-2xl sm:text-3xl mb-2">Reuse for any project</h2>
            <p className="text-sm opacity-90 leading-relaxed">
              Rebrand studio name, location, email, color preset, and typography in one click — then export clean JSON or ZIP.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => navigate({ page: 'desk', tab: 'theme' })}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#17182c] text-white text-xs font-bold hover:bg-white hover:text-[#17182c] transition-colors"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Open Brand Kit</span>
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'desk', tab: 'builder' })}
              className="py-3 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Builder</span>
            </button>
            <button
              type="button"
              onClick={() => startCleanClientWorkspace()}
              className="w-full py-2.5 px-4 rounded-xl bg-white/12 hover:bg-white/22 text-xs font-semibold text-center transition-colors"
            >
              Start Clean Client Project
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
