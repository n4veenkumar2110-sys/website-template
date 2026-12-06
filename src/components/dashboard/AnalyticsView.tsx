import { useAtelier } from '../../context/AtelierContext';

export function AnalyticsView() {
  const { db } = useAtelier();

  const routeHits = db.analytics?.routeHits || {};
  const totalViews = Math.max(
    1,
    Object.values(routeHits).reduce((sum, n) => sum + n, 0)
  );
  const workClicks = Object.entries(routeHits)
    .filter(([k]) => k.startsWith('/work') || k === '/portfolio')
    .reduce((sum, [, n]) => sum + n, 0);
  const contactOpens = routeHits['/contact'] || 0;
  const leadsCount = db.leads.length;

  const funnel = [
    { stage: 'Total Tracked Page Views', count: totalViews, pct: 100 },
    {
      stage: 'Work & Case Study Views',
      count: workClicks,
      pct: Math.round((workClicks / totalViews) * 100),
    },
    {
      stage: 'Contact & Scope Opens',
      count: contactOpens,
      pct: Math.round((contactOpens / totalViews) * 100),
    },
    {
      stage: 'CRM Briefs Submitted',
      count: leadsCount,
      pct: Math.max(1, Math.round((leadsCount / totalViews) * 100)),
    },
  ];

  const sortedRoutes = Object.entries(routeHits)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono-label text-[var(--mute)] block mb-1">
          Live Tracked Telemetry · Real Route Views &amp; Conversion Events
        </span>
        <h1 className="font-display text-3xl sm:text-4xl">Analytics</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bento-card p-6 space-y-5">
          <h2 className="font-display text-2xl">Live Conversion Funnel</h2>
          <div className="space-y-4">
            {funnel.map((step) => (
              <div key={step.stage} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{step.stage}</span>
                  <span className="tabular-nums font-mono-label text-[var(--mute)]">
                    {step.count.toLocaleString()} ({step.pct}%)
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[var(--paper-2)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent)]"
                    style={{ width: `${Math.max(4, Math.min(100, step.pct))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bento-card p-6">
          <h2 className="font-display text-2xl mb-4">Recent Interaction Log</h2>
          <ul className="divide-y divide-[var(--rule)] border-y border-[var(--rule)] max-h-64 overflow-y-auto atelier-scroll">
            {(db.analytics?.events || []).slice(0, 8).map((ev) => (
              <li key={ev.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <span className="font-mono-label text-[var(--accent-display)] mr-2 uppercase">
                    {ev.type}
                  </span>
                  <span className="font-semibold truncate">{ev.label}</span>
                </div>
                <span className="font-mono-label text-[var(--mute)] shrink-0">
                  {new Date(ev.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bento-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--rule)] font-mono-label text-[var(--mute)]">
                <th className="py-3 px-4">Tracked Route</th>
                <th className="py-3 px-4 text-right">Recorded Views</th>
                <th className="py-3 px-4 text-right">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)] text-sm">
              {sortedRoutes.map(([routePath, hits]) => (
                <tr key={routePath}>
                  <td className="py-3 px-4 font-mono-label text-[var(--accent-display)]">
                    {routePath}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums font-bold">{hits}</td>
                  <td className="py-3 px-4 text-right tabular-nums text-[var(--mute)]">
                    {Math.round((hits / totalViews) * 100)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 bento-card p-6">
          <h2 className="font-display text-2xl mb-4">Domain Intake Summary</h2>
          <ul className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            {db.leads.slice(0, 6).map((lead) => (
              <li key={lead.id} className="py-3 flex items-center justify-between text-sm">
                <span className="font-mono-label text-[var(--accent-display)]">
                  {lead.domain || '(no domain supplied)'}
                </span>
                <span className="text-xs text-[var(--ink-soft)] tabular-nums">
                  {lead.topic} · {lead.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
