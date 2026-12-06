import JSZip from 'jszip';
import { AtelierDatabase } from '../types/atelier';
import { SEED_DATABASE } from './seedData';

const STORAGE_KEY = 'atelier.v7.studio.db';

export interface AtelierDataAdapter {
  readonly driverName: 'localStorage' | 'express-json';
  load(): AtelierDatabase;
  save(db: AtelierDatabase): void;
  reset(): AtelierDatabase;
}

export function mergeWithSeed(parsed?: Partial<AtelierDatabase>): AtelierDatabase {
  const base = structuredClone(SEED_DATABASE);
  if (!parsed) return base;
  return {
    ...base,
    ...parsed,
    brand: { ...base.brand, ...(parsed.brand ?? {}) },
    theme: { ...base.theme, ...(parsed.theme ?? {}) },
    seo: { ...base.seo, ...(parsed.seo ?? {}) },
    flags: { ...base.flags, ...(parsed.flags ?? {}) },
    heroMetrics: {
      ...base.heroMetrics,
      ...(parsed.heroMetrics ?? {}),
      allocationItems:
        parsed.heroMetrics?.allocationItems?.length
          ? parsed.heroMetrics.allocationItems
          : base.heroMetrics.allocationItems,
    },
    pricingTiers: parsed.pricingTiers?.length ? parsed.pricingTiers : base.pricingTiers,
    estimatorAddons: parsed.estimatorAddons?.length ? parsed.estimatorAddons : base.estimatorAddons,
    analytics: {
      routeHits: parsed.analytics?.routeHits ?? base.analytics.routeHits,
      dailyStats: parsed.analytics?.dailyStats?.length
        ? parsed.analytics.dailyStats
        : base.analytics.dailyStats,
      events: parsed.analytics?.events ?? base.analytics.events,
    },
    auth: {
      currentUser: null,
      registeredUsers:
        parsed.auth?.registeredUsers ?? base.auth?.registeredUsers ?? [],
    },
  };
}

/**
 * Generates a neutral clean-slate white-label client starter while preserving
 * the selected layout structure, theme palette, and custom brand identity.
 */
export function createCleanClientDatabase(current: AtelierDatabase): AtelierDatabase {
  const brandName = current.brand?.studioName?.trim() || 'Studio Name';
  const brandEmail = current.brand?.email?.trim() || 'hello@yourstudio.com';
  const brandLocation = current.brand?.location?.trim() || 'Your City';

  const base = structuredClone(SEED_DATABASE);
  return {
    ...base,
    brand: {
      studioName: brandName,
      location: brandLocation,
      email: brandEmail,
      greetingName: current.brand?.greetingName || 'Studio Owner',
      tagline: 'Clear brand systems and bespoke digital products.',
      announcementText: `Now booking new client projects · ${brandEmail}`,
    },
    theme: structuredClone(current.theme),
    flags: structuredClone(current.flags),
    seo: {
      siteTitle: `${brandName} — Design & Digital Studio`,
      metaDescription: `${brandName} crafts distinct visual identities, websites, and digital products.`,
      ogTitle: `${brandName} — Design & Digital Studio`,
      ogDescription: `${brandName} crafts distinct visual identities, websites, and digital products.`,
      canonicalDomain: current.seo?.canonicalDomain || 'https://yourstudio.com',
      robotsRule: 'index, follow',
    },
    clients: [
      { id: 'cl-new-1', name: 'Client Partner 01', sector: 'Technology', year: '2026', isSamplePlaceholder: true },
      { id: 'cl-new-2', name: 'Client Partner 02', sector: 'Architecture', year: '2026', isSamplePlaceholder: true },
      { id: 'cl-new-3', name: 'Client Partner 03', sector: 'Commerce', year: '2025', isSamplePlaceholder: true },
      { id: 'cl-new-4', name: 'Client Partner 04', sector: 'Editorial', year: '2025', isSamplePlaceholder: true },
    ],
    caseStudies: base.caseStudies.slice(0, 2).map((cs, idx) => ({
      ...cs,
      id: `cs-starter-${idx + 1}`,
      slug: `project-${idx + 1}`,
      client: `Client ${idx + 1}`,
      title: `Featured Project 0${idx + 1} — Ready for case study copy.`,
      summary: 'Replace this starter summary inside Content Manager or Visual Builder with real project outcomes.',
      isSamplePlaceholder: true,
    })),
    testimonials: [
      {
        id: 'tst-clean-1',
        quoteLines: ['Clear thinking from day one', 'and an effortless launch'],
        highlightWord: 'throughout.',
        author: 'Client Partner',
        company: `${brandName} Client`,
        role: 'Founder',
        isSamplePlaceholder: true,
      },
    ],
    leads: [],
    newsletterSubscribers: [],
    notifications: [
      {
        id: `notif-clean-${Date.now()}`,
        title: 'Clean client workspace initialized',
        detail: `Sample commissions cleared for ${brandName}. Ready for your custom copy and photography.`,
        timestamp: new Date().toISOString(),
        read: false,
      },
    ],
    activity: [
      {
        id: `act-clean-${Date.now()}`,
        action: 'Clean starter applied',
        detail: `Initialized clean white-label starter for ${brandName}`,
        actor: current.auth?.currentUser?.name || 'Studio Owner',
        timestamp: new Date().toISOString(),
      },
    ],
    analytics: {
      routeHits: { '/': 1 },
      dailyStats: [
        { date: 'Day 1', views: 0, events: 0, inquiries: 0 },
        { date: 'Day 2', views: 0, events: 0, inquiries: 0 },
        { date: 'Day 3', views: 0, events: 0, inquiries: 0 },
        { date: 'Day 4', views: 0, events: 0, inquiries: 0 },
        { date: 'Day 5', views: 0, events: 0, inquiries: 0 },
        { date: 'Day 6', views: 0, events: 0, inquiries: 0 },
        { date: 'Today', views: 1, events: 0, inquiries: 0 },
      ],
      events: [],
    },
  };
}

class LocalStorageAdapter implements AtelierDataAdapter {
  readonly driverName = 'localStorage' as const;

  load(): AtelierDatabase {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const cloned = structuredClone(SEED_DATABASE);
        this.save(cloned);
        return cloned;
      }
      const parsed = JSON.parse(raw) as Partial<AtelierDatabase>;
      return mergeWithSeed(parsed);
    } catch {
      return structuredClone(SEED_DATABASE);
    }
  }

  save(db: AtelierDatabase): void {
    try {
      // Never persist sensitive auth session user object or private leads list into localStorage cache
      const sanitized: AtelierDatabase = {
        ...db,
        auth: {
          currentUser: null,
          registeredUsers: db.auth?.registeredUsers ?? [],
        },
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignore quota errors in private browsing
    }
  }

  reset(): AtelierDatabase {
    const fresh = structuredClone(SEED_DATABASE);
    this.save(fresh);
    return fresh;
  }
}

export const dataAdapter: AtelierDataAdapter = new LocalStorageAdapter();

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportLeadsToCsv(db: AtelierDatabase): void {
  const headers = ['ID', 'Name', 'Company', 'Email', 'Domain', 'Topic', 'Budget', 'Status', 'Created At', 'Message'];
  const escape = (val: string) => `"${(val ?? '').replace(/"/g, '""')}"`;
  const rows = db.leads.map((l) =>
    [l.id, l.name, l.company, l.email, l.domain, l.topic, l.budget, l.status, l.createdAt, l.message]
      .map(escape)
      .join(',')
  );
  downloadTextFile(
    `atelier-v5-leads-${new Date().toISOString().slice(0, 10)}.csv`,
    [headers.join(','), ...rows].join('\n'),
    'text/csv;charset=utf-8'
  );
}

export async function exportAtelierBundleZip(db: AtelierDatabase): Promise<void> {
  const zip = new JSZip();
  zip.file('atelier-v5-backup.json', JSON.stringify(db, null, 2));
  zip.file(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${db.pages
      .map((p) => `  <url><loc>${db.seo.canonicalDomain}${p.slug === '/' ? '' : p.slug}</loc></url>`)
      .join('\n')}\n</urlset>`
  );
  zip.file(
    'robots.txt',
    `User-agent: *\n${db.seo.robotsRule.includes('noindex') ? 'Disallow: /' : 'Allow: /'}\nSitemap: ${db.seo.canonicalDomain}/sitemap.xml\n`
  );
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `atelier-v5-workspace-${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
