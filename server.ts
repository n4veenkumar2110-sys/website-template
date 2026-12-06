import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import express, { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { SEED_DATABASE } from './src/data/seedData';
import { createCleanClientDatabase, mergeWithSeed } from './src/data/storage';
import { AtelierDatabase, AuthUser, LeadItem } from './src/types/atelier';

class AiConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AiConfigError';
  }
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AiConfigError(
      'AI features require a GEMINI_API_KEY configured in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleAiError(res: Response, err: unknown): void {
  if (err instanceof AiConfigError) {
    res.status(503).json({ error: err.message, code: 'AI_NOT_CONFIGURED' });
    return;
  }
  const message = err instanceof Error ? err.message : 'AI request failed.';
  const statusMatch = /\b(400|403|404|429)\b/.exec(message);
  const status = statusMatch ? Number(statusMatch[1]) : 502;
  res.status(status).json({ error: message });
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral fallback if ATELIER_SESSION_SECRET is not provided in environment
const SESSION_SECRET =
  process.env.ATELIER_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const ENV_ADMIN_PASSCODE = process.env.ATELIER_ADMIN_PASSCODE?.trim() || '';
const LEAD_WEBHOOK_URL = process.env.ATELIER_LEAD_WEBHOOK_URL?.trim() || '';

// Confined server storage directory outside dist/ and public/
const DATA_DIR = path.resolve(process.cwd(), '.atelier-data');

function resolveSafeDataPath(filename: string): string {
  const safeBase = path.basename(filename);
  const resolved = path.resolve(DATA_DIR, safeBase);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  return resolved;
}

const DB_FILE = resolveSafeDataPath('db.json');
const USERS_FILE = resolveSafeDataPath('users.json');

interface StoredUser {
  id: string;
  name: string;
  email: string;
  role: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readDb(): AtelierDatabase {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const initial = structuredClone(SEED_DATABASE);
    writeDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return mergeWithSeed(JSON.parse(raw) as Partial<AtelierDatabase>);
  } catch {
    return structuredClone(SEED_DATABASE);
  }
}

function writeDb(db: AtelierDatabase): void {
  ensureDataDir();
  const sanitized: AtelierDatabase = {
    ...db,
    auth: {
      currentUser: null,
      registeredUsers: [],
    },
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(sanitized, null, 2), { encoding: 'utf8', mode: 0o600 });
}

function readUsers(): StoredUser[] {
  ensureDataDir();
  if (!fs.existsSync(USERS_FILE)) return [];
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]): void {
  ensureDataDir();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), { encoding: 'utf8', mode: 0o600 });
}

function toPublicUser(u: StoredUser): AuthUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt,
  };
}

function hashPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function verifyConstantString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
  exp: number;
}

function signSessionToken(user: AuthUser): string {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!verifyConstantString(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!payload.userId || !payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  sessionUser?: SessionPayload;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session.' });
    return;
  }
  req.sessionUser = payload;
  next();
}

function buildPublicShowcasePayload(db: AtelierDatabase): Partial<AtelierDatabase> {
  return {
    version: db.version,
    pages: db.pages,
    services: db.services,
    pricingTiers: db.pricingTiers,
    estimatorAddons: db.estimatorAddons,
    heroMetrics: db.heroMetrics,
    caseStudies: db.caseStudies,
    posts: db.posts.filter((p) => p.published),
    faqs: db.faqs,
    testimonials: db.testimonials,
    clients: db.clients,
    team: db.team.filter((t) => t.active).map((t) => ({ ...t, email: '' })),
    media: db.media,
    brand: db.brand,
    theme: db.theme,
    seo: db.seo,
    flags: db.flags,
  };
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Ensure initial DB exists on boot
  readDb();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mode: IS_PROD ? 'production' : 'development' });
  });

  // Authentication status & first-run workspace claim status
  app.get('/api/auth/status', (_req, res) => {
    const users = readUsers();
    res.json({
      bootstrapRequired: users.length === 0 && !ENV_ADMIN_PASSCODE,
      envPasscodeActive: Boolean(ENV_ADMIN_PASSCODE),
    });
  });

  // One-time atomic admin setup when no accounts exist and ATELIER_ADMIN_PASSCODE is unset
  app.post('/api/auth/bootstrap', (req, res) => {
    const users = readUsers();
    if (users.length > 0 || ENV_ADMIN_PASSCODE) {
      res.status(409).json({ error: 'Workspace administrator has already been initialized.' });
      return;
    }
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const workspaceName = String(req.body?.workspaceName || '').trim();

    if (name.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid work email.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Choose an admin password of at least 6 characters.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const adminUser: StoredUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role: 'Principal Owner',
      salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    };
    writeUsers([adminUser]);

    const db = readDb();
    const updatedDb: AtelierDatabase = {
      ...db,
      brand: {
        ...db.brand,
        greetingName: name,
        studioName: workspaceName || db.brand.studioName,
      },
      activity: [
        {
          id: `act-${Date.now()}`,
          action: 'Admin initialized',
          detail: `${name} claimed studio administrator access`,
          actor: 'Workspace Setup',
          timestamp: new Date().toISOString(),
        },
        ...db.activity,
      ],
    };
    writeDb(updatedDb);

    const publicUser = toPublicUser(adminUser);
    res.status(201).json({ token: signSessionToken(publicUser), user: publicUser });
  });

  app.post('/api/auth/register', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const workspaceName = String(req.body?.workspaceName || '').trim();

    if (name.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid work email.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Choose a password of at least 6 characters.' });
      return;
    }

    const users = readUsers();
    if (users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const created: StoredUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role: users.length === 0 ? 'Principal Owner' : 'Studio Editor',
      salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    };
    writeUsers([...users, created]);

    const db = readDb();
    writeDb({
      ...db,
      brand: {
        ...db.brand,
        greetingName: name,
        studioName: workspaceName || db.brand.studioName,
      },
      activity: [
        {
          id: `act-${Date.now()}`,
          action: 'Account registered',
          detail: `${name} created a workspace account`,
          actor: 'Auth Service',
          timestamp: new Date().toISOString(),
        },
        ...db.activity,
      ],
    });

    const publicUser = toPublicUser(created);
    res.status(201).json({ token: signSessionToken(publicUser), user: publicUser });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!password) {
      res.status(400).json({ error: 'Please enter your password.' });
      return;
    }

    const users = readUsers();
    const matched = users.find((u) => u.email === email);

    let verifiedUser: AuthUser | null = null;
    if (matched && verifyPassword(password, matched.salt, matched.passwordHash)) {
      verifiedUser = toPublicUser(matched);
    } else if (ENV_ADMIN_PASSCODE && verifyConstantString(password, ENV_ADMIN_PASSCODE)) {
      verifiedUser = {
        id: 'usr-env-admin',
        name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        email,
        role: 'Workspace Administrator',
        createdAt: new Date().toISOString(),
      };
    }

    if (!verifiedUser) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const db = readDb();
    writeDb({
      ...db,
      brand: { ...db.brand, greetingName: verifiedUser.name },
      activity: [
        {
          id: `act-${Date.now()}`,
          action: 'Workspace sign-in',
          detail: `${verifiedUser.name} signed in to Studio Desk`,
          actor: 'Verified Session',
          timestamp: new Date().toISOString(),
        },
        ...db.activity,
      ],
    });

    res.json({ token: signSessionToken(verifiedUser), user: verifiedUser });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const s = req.sessionUser!;
    res.json({
      user: {
        id: s.userId,
        name: s.name,
        email: s.email,
        role: s.role,
        createdAt: new Date().toISOString(),
      },
    });
  });

  // Public site payload (sanitized: never leaks CRM leads, subscribers, or hashes)
  app.get('/api/public', (_req, res) => {
    const db = readDb();
    res.json(buildPublicShowcasePayload(db));
  });

  // Authenticated Studio Desk full database
  app.get('/api/desk', requireAuth, (req: AuthedRequest, res) => {
    const db = readDb();
    const users = readUsers().map(toPublicUser);
    res.json({
      ...db,
      auth: {
        currentUser: {
          id: req.sessionUser!.userId,
          name: req.sessionUser!.name,
          email: req.sessionUser!.email,
          role: req.sessionUser!.role,
          createdAt: new Date().toISOString(),
        },
        registeredUsers: users,
      },
    });
  });

  // Authenticated full CMS save
  app.put('/api/desk/state', requireAuth, (req: AuthedRequest, res) => {
    const incoming = req.body as Partial<AtelierDatabase>;
    if (!incoming || !Array.isArray(incoming.pages) || !incoming.theme) {
      res.status(400).json({ error: 'Invalid workspace payload.' });
      return;
    }
    const nextDb = mergeWithSeed(incoming);
    writeDb(nextDb);
    res.json({ ok: true, updatedAt: new Date().toISOString() });
  });

  app.post('/api/desk/reset', requireAuth, (_req, res) => {
    const fresh = structuredClone(SEED_DATABASE);
    writeDb(fresh);
    res.json(fresh);
  });

  app.post('/api/desk/clean-starter', requireAuth, (req: AuthedRequest, res) => {
    const current = readDb();
    const clean = createCleanClientDatabase({
      ...current,
      auth: {
        currentUser: {
          id: req.sessionUser!.userId,
          name: req.sessionUser!.name,
          email: req.sessionUser!.email,
          role: req.sessionUser!.role,
          createdAt: new Date().toISOString(),
        },
        registeredUsers: [],
      },
    });
    writeDb(clean);
    res.json(clean);
  });

  // Public inquiry intake (validated)
  app.post('/api/leads', async (req, res) => {
    const name = String(req.body?.name || '').trim();
    const company = String(req.body?.company || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const domain = String(req.body?.domain || '')
      .trim()
      .replace(/^https?:\/\//i, '')
      .split('/')[0];
    const topic = String(req.body?.topic || 'General Enquiry').trim();
    const budget = String(req.body?.budget || 'Custom').trim();
    const message = String(req.body?.message || '').trim();

    if (name.length < 2) {
      res.status(400).json({ error: 'Name is required (2+ characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Valid email is required.' });
      return;
    }
    if (domain && !/^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/.test(domain)) {
      res.status(400).json({ error: 'Invalid domain format.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Please include at least 10 characters in your message.' });
      return;
    }

    const created: LeadItem = {
      id: `ld-${Date.now()}`,
      name,
      company,
      email,
      domain,
      topic,
      budget,
      message,
      status: 'New',
      notes: '',
      createdAt: new Date().toISOString(),
    };

    const db = readDb();
    const dailyStats = [...db.analytics.dailyStats];
    if (dailyStats.length > 0) {
      const last = dailyStats[dailyStats.length - 1];
      dailyStats[dailyStats.length - 1] = {
        ...last,
        inquiries: last.inquiries + 1,
        events: last.events + 1,
      };
    }

    writeDb({
      ...db,
      leads: [created, ...db.leads],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: `New enquiry: ${created.domain || created.name}`,
          detail: `${created.name} submitted a ${created.topic} inquiry.`,
          timestamp: created.createdAt,
          read: false,
        },
        ...db.notifications,
      ],
      activity: [
        {
          id: `act-${Date.now()}`,
          action: 'Lead submitted',
          detail: `${created.name} (${created.domain || 'no domain'}) — ${created.topic}`,
          actor: 'Live Site Form',
          timestamp: created.createdAt,
        },
        ...db.activity,
      ],
      analytics: {
        ...db.analytics,
        dailyStats,
        events: [
          {
            id: `ev-${Date.now()}`,
            type: 'lead',
            path: '/contact',
            label: `${created.name} (${created.topic})`,
            timestamp: created.createdAt,
          },
          ...db.analytics.events.slice(0, 49),
        ],
      },
    });

    if (LEAD_WEBHOOK_URL && isSafeWebhookUrl(LEAD_WEBHOOK_URL)) {
      fetch(LEAD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(created),
      }).catch(() => {});
    }

    res.status(201).json({ ok: true, id: created.id });
  });

  app.post('/api/newsletter', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Valid email is required.' });
      return;
    }
    const db = readDb();
    if (!db.newsletterSubscribers.includes(email)) {
      writeDb({
        ...db,
        newsletterSubscribers: [email, ...db.newsletterSubscribers],
        activity: [
          {
            id: `act-${Date.now()}`,
            action: 'Newsletter signup',
            detail: `${email} subscribed to The Studio Note`,
            actor: 'Live Site Poster',
            timestamp: new Date().toISOString(),
          },
          ...db.activity,
        ],
      });
    }
    res.status(201).json({ ok: true });
  });

  app.post('/api/events', (req, res) => {
    const type = String(req.body?.type || 'pageview') as
      | 'pageview'
      | 'cta'
      | 'estimator'
      | 'case-study'
      | 'lead';
    const routePath = String(req.body?.path || '/').slice(0, 120);
    const label = String(req.body?.label || routePath).slice(0, 120);
    const allowed = new Set(['pageview', 'cta', 'estimator', 'case-study', 'lead']);
    if (!allowed.has(type)) {
      res.status(400).json({ error: 'Unsupported event type.' });
      return;
    }

    const db = readDb();
    const routeHits = { ...db.analytics.routeHits };
    if (type === 'pageview') {
      routeHits[routePath] = (routeHits[routePath] || 0) + 1;
    }

    const dailyStats = [...db.analytics.dailyStats];
    if (dailyStats.length > 0) {
      const last = dailyStats[dailyStats.length - 1];
      dailyStats[dailyStats.length - 1] = {
        ...last,
        views: type === 'pageview' ? last.views + 1 : last.views,
        events: type !== 'pageview' ? last.events + 1 : last.events,
      };
    }

    writeDb({
      ...db,
      analytics: {
        routeHits,
        dailyStats,
        events: [
          {
            id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            type,
            path: routePath,
            label,
            timestamp: new Date().toISOString(),
          },
          ...db.analytics.events.slice(0, 49),
        ],
      },
    });
    res.status(201).json({ ok: true });
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // Server-Side Gemini AI Toolkit Routes (@google/genai)
  // ─────────────────────────────────────────────────────────────────────────────

  app.get('/api/ai/status', (_req, res) => {
    res.json({ available: Boolean(process.env.GEMINI_API_KEY?.trim()) });
  });

  // 1. Authenticated Template Rebrand Kit Generator (creates full white-label site kit)
  app.post('/api/ai/client-kit', requireAuth, async (req: AuthedRequest, res) => {
    const businessName = String(req.body?.businessName || '').trim().slice(0, 80);
    const industry = String(req.body?.industry || '').trim().slice(0, 120);
    const audience = String(req.body?.audience || '').trim().slice(0, 160);
    const location = String(req.body?.location || '').trim().slice(0, 80);
    const tone = String(req.body?.tone || 'Editorial & assured').trim().slice(0, 80);

    if (businessName.length < 2 || industry.length < 2) {
      res.status(400).json({ error: 'Please enter a business name and industry.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const prompt = [
        `Create a cohesive, modern white-label website & agency starter kit for a new client project.`,
        `Business Name: ${businessName}`,
        `Industry / Niche: ${industry}`,
        `Target Audience: ${audience || 'Modern B2B and ambitious consumer buyers'}`,
        `Location: ${location || 'Remote / Global'}`,
        `Brand Voice: ${tone}`,
        `Keep copy concise, high-craft, specific to the industry, and avoid cliché buzzwords.`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a senior brand strategist and conversion copywriter creating clean, production-ready website copy for a modular agency & studio template. Return strict JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              studioName: { type: Type.STRING },
              tagline: { type: Type.STRING },
              announcementText: { type: Type.STRING },
              heroEyebrow: { type: Type.STRING },
              heroHeading: { type: Type.STRING },
              heroSubheading: { type: Type.STRING },
              heroCtaLabel: { type: Type.STRING },
              siteTitle: { type: Type.STRING },
              metaDescription: { type: Type.STRING },
              services: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    startingPrice: { type: Type.STRING },
                    timeline: { type: Type.STRING },
                    deliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                },
              },
              pricingTiers: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    badge: { type: Type.STRING },
                    priceAmount: { type: Type.INTEGER },
                    priceSuffix: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    features: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                },
              },
              faqs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    question: { type: Type.STRING },
                    answer: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 2. Authenticated Copy & SEO Generator (Journal essays, SEO metadata, announcements)
  app.post('/api/ai/copy', requireAuth, async (req: AuthedRequest, res) => {
    const mode = String(req.body?.mode || 'seo') as 'seo' | 'blog' | 'service';
    const topic = String(req.body?.topic || '').trim().slice(0, 300);
    const brandName = String(req.body?.brandName || 'Studio').trim().slice(0, 80);
    const currentTagline = String(req.body?.tagline || '').trim().slice(0, 160);

    if (topic.length < 3) {
      res.status(400).json({ error: 'Please provide a brief topic or focus prompt.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Mode: ${mode}\nBrand: ${brandName}\nTagline: ${currentTagline}\nPrompt: ${topic}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            mode === 'blog'
              ? 'Write a sharp, authoritative 3-paragraph journal essay (with title, excerpt, category Design|Web|Strategy, readTime, and 3 concise paragraphs) for a modern studio template.'
              : 'Generate crisp SEO metadata (siteTitle under 60 chars, metaDescription 135-155 chars, ogTitle, ogDescription) and a headline/subheading pair tailored to the prompt.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              category: { type: Type.STRING },
              readTime: { type: Type.STRING },
              siteTitle: { type: Type.STRING },
              metaDescription: { type: Type.STRING },
              ogTitle: { type: Type.STRING },
              ogDescription: { type: Type.STRING },
              paragraphs: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
        },
      });

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 3. Authenticated Lead Qualifier & Reply Drafter in Leads CRM
  app.post('/api/ai/lead-reply', requireAuth, async (req: AuthedRequest, res) => {
    const leadName = String(req.body?.name || '').trim().slice(0, 80);
    const company = String(req.body?.company || '').trim().slice(0, 80);
    const topic = String(req.body?.topic || '').trim().slice(0, 80);
    const budget = String(req.body?.budget || '').trim().slice(0, 60);
    const message = String(req.body?.message || '').trim().slice(0, 1200);
    const brandName = String(req.body?.brandName || 'Northfield').trim().slice(0, 80);

    if (!leadName || !message) {
      res.status(400).json({ error: 'Lead name and brief are required.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          `Sender studio: ${brandName}`,
          `Lead Name: ${leadName} (${company || 'Independent'})`,
          `Requested Scope: ${topic} | Stated Budget: ${budget}`,
          `Client Message: ${message}`,
        ].join('\n'),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a senior agency partner reviewing an inbound project inquiry. Summarize scope risk/complexity, suggest the best engagement tier and timeline, and write a warm, concise, plain-spoken discovery call reply email (no hype).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              qualificationSummary: { type: Type.STRING },
              suggestedTier: { type: Type.STRING },
              estimatedTimeline: { type: Type.STRING },
              emailSubject: { type: Type.STRING },
              emailDraft: { type: Type.STRING },
            },
          },
        },
      });

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 4. Public Brief Refiner on Contact Page
  app.post('/api/ai/polish-brief', async (req, res) => {
    const notes = String(req.body?.notes || '').trim().slice(0, 1000);
    const brandName = String(req.body?.brandName || 'Studio').trim().slice(0, 80);
    const db = readDb();
    if (!db.flags.aiTools) {
      res.status(403).json({ error: 'AI tools are disabled in workspace settings.' });
      return;
    }
    if (notes.length < 8) {
      res.status(400).json({ error: 'Enter at least 8 characters of rough notes to refine.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Target Agency: ${brandName}\nClient's rough notes: ${notes}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'Rewrite the client\'s rough notes into a clear, first-person 3-sentence project brief ("We are...", "We need...") addressed to the agency covering objective, deliverables, and timeline. Do not claim the agency itself is launching the project. Also pick the closest suggestedTopic from ["Brand identity", "Website design", "Product design", "Content strategy", "Studio ($12,000)"] and suggestedBudget from ["$4,500 (Starter)", "$6,000 – $10,000", "$12,000 (Studio)", "$15,000+", "$3,200 (Partner)"].',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              refinedBrief: { type: Type.STRING },
              suggestedTopic: { type: Type.STRING },
              suggestedBudget: { type: Type.STRING },
            },
          },
        },
      });

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 5. Public AI Studio Guide Concierge (strictly grounded in live CMS database)
  app.post('/api/ai/concierge', async (req, res) => {
    const message = String(req.body?.message || '').trim().slice(0, 500);
    const db = readDb();
    if (!db.flags.aiTools) {
      res.status(403).json({ error: 'AI concierge is disabled in workspace settings.' });
      return;
    }
    if (!message) {
      res.status(400).json({ error: 'Please enter a question.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const contextSnapshot = {
        studioName: db.brand.studioName,
        location: db.brand.location,
        email: db.brand.email,
        tagline: db.brand.tagline,
        announcement: db.brand.announcementText,
        services: db.services.map((s) => ({
          title: s.title,
          price: s.startingPrice,
          timeline: s.timeline,
          summary: s.summary,
        })),
        pricingTiers: db.pricingTiers.map((t) => ({
          name: t.name,
          price: `$${t.priceAmount} ${t.priceSuffix}`,
          summary: t.summary,
          features: t.features,
        })),
        faqs: db.faqs.map((f) => ({ q: f.question, a: f.answer })),
      };

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Workspace Knowledge:\n${JSON.stringify(contextSnapshot)}\n\nVisitor question: ${message}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are the concise Studio Partner Guide. Answer strictly using the provided Workspace Knowledge JSON in 2-4 crisp sentences. Never invent unavailable services or prices; invite the visitor to use the Contact page or Scope Estimator if custom.',
        },
      });

      res.json({ reply: (response.text ?? '').trim() });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ATELIER v5 server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
