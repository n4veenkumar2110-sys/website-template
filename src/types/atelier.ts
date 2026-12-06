export type SiteRoute =
  | { page: 'home' }
  | { page: 'about' }
  | { page: 'services' }
  | { page: 'portfolio' }
  | { page: 'case-study'; slug: string }
  | { page: 'blog' }
  | { page: 'blog-post'; slug: string }
  | { page: 'contact'; prefillTopic?: string; prefillBudget?: string }
  | { page: 'faq' }
  | { page: 'privacy' }
  | { page: 'terms' }
  | { page: 'thank-you'; leadName?: string }
  | { page: 'login' }
  | { page: 'register' }
  | { page: 'not-found' }
  | { page: 'desk'; tab: DeskTab };

export type DeskTab =
  | 'overview'
  | 'builder'
  | 'content'
  | 'media'
  | 'leads'
  | 'analytics'
  | 'theme'
  | 'seo'
  | 'team'
  | 'ai'
  | 'settings';

export type BlockType =
  | 'hero'
  | 'marquee'
  | 'service-spotlight'
  | 'services-columns'
  | 'work-gallery'
  | 'stats-band'
  | 'testimonials'
  | 'pricing'
  | 'faq'
  | 'about-split'
  | 'blog-preview'
  | 'newsletter'
  | 'contact-form';

export interface PageBlock {
  id: string;
  type: BlockType;
  label: string;
  visible: boolean;
  eyebrow?: string;
  heading: string;
  subheading?: string;
  ctaLabel?: string;
  imageUrl?: string;
  imageAlt?: string;
  accentStyle?: 'default' | 'dark' | 'accent';
  paddingY?: 'compact' | 'normal' | 'generous';
}

export interface StudioPage {
  id: string;
  slug: string;
  title: string;
  status: 'published' | 'draft';
  updatedAt: string;
  blocks: PageBlock[];
}

export interface PageVersion {
  id: string;
  pageId: string;
  label: string;
  createdAt: string;
  blocks: PageBlock[];
}

export interface SectionTemplate {
  id: string;
  name: string;
  description: string;
  block: Omit<PageBlock, 'id'>;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  deliverables: string[];
  startingPrice: string;
  timeline: string;
  featured?: boolean;
}

export interface PricingTierItem {
  id: string;
  badge: string;
  name: string;
  priceAmount: number;
  priceSuffix: string;
  summary: string;
  features: string[];
  ctaLabel: string;
  highlighted?: boolean;
  prefillTopic: string;
}

export interface EstimatorAddon {
  id: string;
  label: string;
  priceDelta: number;
  weeksDelta: number;
}

export interface HeroAllocationItem {
  id: string;
  label: string;
  pct: number;
  tone: 'dark' | 'accent' | 'hatched';
}

export interface HeroMetrics {
  launchesLabel: string;
  referralRate: number;
  referralLabel: string;
  slotsOpenLabel: string;
  allocationTitle: string;
  allocationItems: HeroAllocationItem[];
}

export interface CaseStudy {
  id: string;
  slug: string;
  client: string;
  title: string;
  discipline: 'Identity' | 'Web' | 'Product' | 'Strategy';
  tags: string[];
  year: string;
  featured: boolean;
  image: string;
  imageAlt: string;
  summary: string;
  challenge: string;
  approach: string;
  outcomeMetric: string;
  deliverables: string[];
  isSamplePlaceholder: boolean;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: 'Design' | 'Web' | 'Strategy';
  publishedAt: string;
  readTime: string;
  featured: boolean;
  image?: string;
  imageAlt?: string;
  excerpt: string;
  body: string[];
  author: string;
  published: boolean;
}

export interface FaqItem {
  id: string;
  label: string;
  question: string;
  answer: string;
  order: number;
}

export interface TestimonialItem {
  id: string;
  quoteLines: [string, string];
  highlightWord: string;
  author: string;
  company: string;
  role: string;
  isSamplePlaceholder: boolean;
}

export interface ClientItem {
  id: string;
  name: string;
  sector: string;
  year: string;
  isSamplePlaceholder: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  permissionRole: 'Principal' | 'Design Lead' | 'Developer' | 'Editor';
  bio: string;
  email: string;
  initials: string;
  accentHue: string;
  active: boolean;
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  alt: string;
  dimensions: string;
  license: string;
  category: 'Photography' | 'Editorial SVG' | 'Upload';
  uploadedAt: string;
}

export type LeadStatus = 'New' | 'Qualified' | 'Proposal Sent' | 'Won' | 'Archived';

export interface LeadItem {
  id: string;
  name: string;
  company: string;
  email: string;
  domain: string;
  topic: string;
  budget: string;
  message: string;
  status: LeadStatus;
  notes: string;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  action: string;
  detail: string;
  actor: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
}

export interface AnalyticsDailyBucket {
  date: string;
  views: number;
  events: number;
  inquiries: number;
}

export interface AnalyticsEventEntry {
  id: string;
  type: 'pageview' | 'cta' | 'estimator' | 'case-study' | 'lead';
  path: string;
  label: string;
  timestamp: string;
}

export interface AnalyticsTelemetry {
  routeHits: Record<string, number>;
  dailyStats: AnalyticsDailyBucket[];
  events: AnalyticsEventEntry[];
}

export type ThemePresetId =
  | 'atelier-indigo'
  | 'crextio-gold'
  | 'piship-parchment'
  | 'obsidian-noir';

export interface BrandConfig {
  studioName: string;
  location: string;
  email: string;
  greetingName: string;
  tagline: string;
  announcementText: string;
}

export interface ThemeSettings {
  mode: 'light' | 'dark';
  preset: ThemePresetId;
  fontMode: 'serif' | 'grotesk';
  radius: 'sharp' | 'architectural';
}

export interface SeoSettings {
  siteTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  canonicalDomain: string;
  robotsRule: 'index, follow' | 'noindex, nofollow';
}

export interface FeatureFlags {
  customCursor: boolean;
  chatbotDemo: boolean;
  newsletterPoster: boolean;
  keyboardShortcuts: boolean;
  maintenanceBanner: boolean;
  aiTools: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface AtelierDatabase {
  version: string;
  pages: StudioPage[];
  pageVersions: PageVersion[];
  sectionTemplates: SectionTemplate[];
  services: ServiceItem[];
  pricingTiers: PricingTierItem[];
  estimatorAddons: EstimatorAddon[];
  heroMetrics: HeroMetrics;
  caseStudies: CaseStudy[];
  posts: BlogPost[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  clients: ClientItem[];
  team: TeamMember[];
  media: MediaAsset[];
  leads: LeadItem[];
  activity: ActivityEntry[];
  notifications: NotificationItem[];
  analytics: AnalyticsTelemetry;
  brand: BrandConfig;
  theme: ThemeSettings;
  seo: SeoSettings;
  flags: FeatureFlags;
  newsletterSubscribers: string[];
  auth?: {
    currentUser: AuthUser | null;
    registeredUsers: AuthUser[];
  };
}
