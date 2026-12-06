import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createCleanClientDatabase, dataAdapter, mergeWithSeed } from '../data/storage';
import {
  AnalyticsEventEntry,
  AtelierDatabase,
  AuthUser,
  DeskTab,
  LeadItem,
  PageBlock,
  SiteRoute,
  ThemeSettings,
} from '../types/atelier';

interface ToastMessage {
  id: string;
  text: string;
  tone?: 'default' | 'error' | 'success';
}

interface AuthResult {
  ok: boolean;
  error?: string;
  user?: AuthUser;
}

interface AtelierContextValue {
  db: AtelierDatabase;
  route: SiteRoute;
  navigate: (next: SiteRoute) => void;
  updateDb: (updater: (prev: AtelierDatabase) => AtelierDatabase, recordUndo?: boolean) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  resetAll: () => void;
  startCleanClientWorkspace: () => Promise<void>;
  toggleThemeMode: () => void;
  setThemeSettings: (patch: Partial<ThemeSettings>) => void;
  submitLead: (lead: Omit<LeadItem, 'id' | 'status' | 'notes' | 'createdAt'>) => LeadItem;
  subscribeNewsletter: (email: string) => void;
  savePageBlocks: (pageId: string, blocks: PageBlock[], label?: string) => void;
  trackEvent: (type: AnalyticsEventEntry['type'], routePath: string, label: string) => void;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: 'default' | 'error' | 'success') => void;
  dismissToast: (id: string) => void;
  commandOpen: boolean;
  setCommandOpen: React.Dispatch<React.SetStateAction<boolean>>;
  shortcutsOpen: boolean;
  setShortcutsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  tourOpen: boolean;
  setTourOpen: React.Dispatch<React.SetStateAction<boolean>>;
  indexOpen: boolean;
  setIndexOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isDeskAuthenticated: boolean;
  getAuthToken: () => string | null;
  authBootstrapRequired: boolean;
  envPasscodeActive: boolean;
  bootstrapAdmin: (
    name: string,
    email: string,
    password: string,
    workspaceName?: string
  ) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (
    name: string,
    email: string,
    password: string,
    workspaceName?: string
  ) => Promise<AuthResult>;
  logout: () => void;
  entranceCurtain: { userName: string } | null;
  arrivalUser: string | null;
  dismissArrivalBanner: () => void;
  enterShowcaseWithCurtain: (userName: string, target?: SiteRoute) => void;
}

const AtelierContext = createContext<AtelierContextValue | null>(null);

const DESK_TABS: DeskTab[] = [
  'overview',
  'builder',
  'content',
  'media',
  'leads',
  'analytics',
  'theme',
  'seo',
  'team',
  'ai',
  'settings',
];

function parseLocationToRoute(): SiteRoute {
  const rawHash = window.location.hash.replace(/^#/, '');
  const rawPath = rawHash ? rawHash : window.location.pathname;
  const clean = rawPath.replace(/\/+$/, '') || '/';

  if (clean === '/' || clean === '') return { page: 'home' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/services') return { page: 'services' };
  if (clean === '/portfolio' || clean === '/work') return { page: 'portfolio' };
  if (clean.startsWith('/work/')) {
    return { page: 'case-study', slug: decodeURIComponent(clean.replace('/work/', '')) };
  }
  if (clean === '/journal' || clean === '/blog') return { page: 'blog' };
  if (clean.startsWith('/journal/')) {
    return { page: 'blog-post', slug: decodeURIComponent(clean.replace('/journal/', '')) };
  }
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/faq') return { page: 'faq' };
  if (clean === '/privacy') return { page: 'privacy' };
  if (clean === '/terms') return { page: 'terms' };
  if (clean === '/thank-you') return { page: 'thank-you' };
  if (clean === '/login') return { page: 'login' };
  if (clean === '/register') return { page: 'register' };
  if (clean.startsWith('/desk')) {
    const sub = (clean.replace('/desk/', '').replace('/desk', '') || 'overview') as DeskTab;
    return { page: 'desk', tab: DESK_TABS.includes(sub) ? sub : 'overview' };
  }
  return { page: 'not-found' };
}

export function routeToPath(r: SiteRoute): string {
  switch (r.page) {
    case 'home':
      return '/';
    case 'about':
      return '/about';
    case 'services':
      return '/services';
    case 'portfolio':
      return '/portfolio';
    case 'case-study':
      return `/work/${encodeURIComponent(r.slug)}`;
    case 'blog':
      return '/journal';
    case 'blog-post':
      return `/journal/${encodeURIComponent(r.slug)}`;
    case 'contact':
      return '/contact';
    case 'faq':
      return '/faq';
    case 'privacy':
      return '/privacy';
    case 'terms':
      return '/terms';
    case 'thank-you':
      return '/thank-you';
    case 'login':
      return '/login';
    case 'register':
      return '/register';
    case 'desk':
      return `/desk/${r.tab}`;
    default:
      return '/404';
  }
}

export function AtelierProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<AtelierDatabase>(() => dataAdapter.load());
  const [undoStack, setUndoStack] = useState<AtelierDatabase[]>([]);
  const [redoStack, setRedoStack] = useState<AtelierDatabase[]>([]);
  const [route, setRoute] = useState<SiteRoute>(() => parseLocationToRoute());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [commandOpen, setCommandOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [entranceCurtain, setEntranceCurtain] = useState<{ userName: string } | null>(null);
  const [arrivalUser, setArrivalUser] = useState<string | null>(null);

  // In-memory session Bearer token (never persisted in localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const authTokenRef = useRef<string | null>(null);
  authTokenRef.current = authToken;

  const [authBootstrapRequired, setAuthBootstrapRequired] = useState(false);
  const [envPasscodeActive, setEnvPasscodeActive] = useState(false);
  const syncTimerRef = useRef<number | null>(null);
  const lastTrackedPathRef = useRef<string>('');

  // Load initial public CMS payload & auth bootstrap status from Express backend
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [statusRes, publicRes] = await Promise.all([
          fetch('/api/auth/status'),
          fetch('/api/public'),
        ]);
        if (!active) return;
        if (statusRes.ok) {
          const status = (await statusRes.json()) as {
            bootstrapRequired: boolean;
            envPasscodeActive: boolean;
          };
          setAuthBootstrapRequired(Boolean(status.bootstrapRequired));
          setEnvPasscodeActive(Boolean(status.envPasscodeActive));
        }
        if (publicRes.ok) {
          const publicPayload = (await publicRes.json()) as Partial<AtelierDatabase>;
          setDb((prev) => mergeWithSeed({ ...prev, ...publicPayload, auth: prev.auth }));
        }
      } catch {
        // Offline / preview fallback silently keeps local cache
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Sync theme attributes to documentElement
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = db.theme.mode;
    root.dataset.preset = db.theme.preset;
    root.dataset.fontMode = db.theme.fontMode;
    root.dataset.radius = db.theme.radius;
    if (db.theme.mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [db.theme]);

  // Sync SEO title, meta description & OpenGraph tags dynamically
  useEffect(() => {
    document.title = db.seo.siteTitle;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', db.seo.metaDescription);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', db.seo.ogTitle);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', db.seo.ogDescription);
  }, [db.seo]);

  // Upgrade any incoming legacy #/route URL to clean history path cleanly
  useEffect(() => {
    if (window.location.hash.startsWith('#/')) {
      const cleanPath = routeToPath(parseLocationToRoute());
      window.history.replaceState(null, '', cleanPath);
    }
    const onPop = () => setRoute(parseLocationToRoute());
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (text: string, tone: 'default' | 'error' | 'success' = 'default') => {
      const id = `tst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
      window.setTimeout(() => dismissToast(id), 3400);
    },
    [dismissToast]
  );

  const scheduleServerSync = useCallback((nextDb: AtelierDatabase) => {
    const token = authTokenRef.current;
    if (!token) return;
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      fetch('/api/desk/state', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(nextDb),
      }).catch(() => {});
    }, 260);
  }, []);

  const updateDb = useCallback(
    (updater: (prev: AtelierDatabase) => AtelierDatabase, recordUndo = false) => {
      setDb((prev) => {
        const next = updater(prev);
        dataAdapter.save(next);
        scheduleServerSync(next);
        if (recordUndo) {
          setUndoStack((u) => [...u.slice(-19), prev]);
          setRedoStack([]);
        }
        return next;
      });
    },
    [scheduleServerSync]
  );

  const trackEvent = useCallback(
    (type: AnalyticsEventEntry['type'], routePath: string, label: string) => {
      const cleanPath = routePath.slice(0, 120);
      const now = new Date().toISOString();
      setDb((prev) => {
        const routeHits = { ...prev.analytics.routeHits };
        if (type === 'pageview') {
          routeHits[cleanPath] = (routeHits[cleanPath] || 0) + 1;
        }
        const dailyStats = [...prev.analytics.dailyStats];
        if (dailyStats.length > 0) {
          const last = dailyStats[dailyStats.length - 1];
          dailyStats[dailyStats.length - 1] = {
            ...last,
            views: type === 'pageview' ? last.views + 1 : last.views,
            events: type !== 'pageview' ? last.events + 1 : last.events,
          };
        }
        const next: AtelierDatabase = {
          ...prev,
          analytics: {
            routeHits,
            dailyStats,
            events: [
              {
                id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                type,
                path: cleanPath,
                label: label.slice(0, 120),
                timestamp: now,
              },
              ...prev.analytics.events.slice(0, 49),
            ],
          },
        };
        dataAdapter.save(next);
        return next;
      });

      fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, path: cleanPath, label }),
      }).catch(() => {});
    },
    []
  );

  // Automatic real pageview tracking on public route changes
  useEffect(() => {
    const p = routeToPath(route);
    if (p.startsWith('/desk') || p === '/login' || p === '/register') return;
    if (lastTrackedPathRef.current === p) return;
    lastTrackedPathRef.current = p;
    trackEvent('pageview', p, route.page === 'case-study' ? `Case study: ${route.slug}` : p);
  }, [route, trackEvent]);

  const navigate = useCallback((next: SiteRoute) => {
    setRoute(next);
    const targetPath = routeToPath(next);
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const undo = useCallback(() => {
    setUndoStack((u) => {
      if (u.length === 0) return u;
      const previous = u[u.length - 1];
      setDb((current) => {
        setRedoStack((r) => [...r, current]);
        dataAdapter.save(previous);
        scheduleServerSync(previous);
        return previous;
      });
      pushToast('Reverted last change');
      return u.slice(0, -1);
    });
  }, [pushToast, scheduleServerSync]);

  const redo = useCallback(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const next = r[r.length - 1];
      setDb((current) => {
        setUndoStack((u) => [...u, current]);
        dataAdapter.save(next);
        scheduleServerSync(next);
        return next;
      });
      pushToast('Restored change');
      return r.slice(0, -1);
    });
  }, [pushToast, scheduleServerSync]);

  const resetAll = useCallback(() => {
    const token = authTokenRef.current;
    if (token) {
      fetch('/api/desk/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    const fresh = dataAdapter.reset();
    setDb((prev) => ({
      ...fresh,
      auth: prev.auth,
    }));
    setUndoStack([]);
    setRedoStack([]);
    pushToast('Workspace restored to default studio data');
  }, [pushToast]);

  const startCleanClientWorkspace = useCallback(async () => {
    const token = authTokenRef.current;
    if (token) {
      try {
        const res = await fetch('/api/desk/clean-starter', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const clean = mergeWithSeed((await res.json()) as AtelierDatabase);
          setDb((prev) => ({ ...clean, auth: prev.auth }));
          setUndoStack([]);
          setRedoStack([]);
          pushToast('Clean white-label client starter ready', 'success');
          return;
        }
      } catch {
        // Fallback to local generation
      }
    }
    setDb((prev) => {
      const clean = createCleanClientDatabase(prev);
      const next = { ...clean, auth: prev.auth };
      dataAdapter.save(next);
      return next;
    });
    pushToast('Clean white-label client starter ready', 'success');
  }, [pushToast]);

  const toggleThemeMode = useCallback(() => {
    updateDb((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        mode: prev.theme.mode === 'light' ? 'dark' : 'light',
      },
    }));
  }, [updateDb]);

  const setThemeSettings = useCallback(
    (patch: Partial<ThemeSettings>) => {
      updateDb((prev) => ({
        ...prev,
        theme: { ...prev.theme, ...patch },
      }));
    },
    [updateDb]
  );

  const submitLead = useCallback(
    (leadInput: Omit<LeadItem, 'id' | 'status' | 'notes' | 'createdAt'>) => {
      const created: LeadItem = {
        ...leadInput,
        id: `ld-${Date.now()}`,
        status: 'New',
        notes: '',
        createdAt: new Date().toISOString(),
      };

      fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadInput),
      }).catch(() => {});

      setDb((prev) => {
        const dailyStats = [...prev.analytics.dailyStats];
        if (dailyStats.length > 0) {
          const last = dailyStats[dailyStats.length - 1];
          dailyStats[dailyStats.length - 1] = {
            ...last,
            inquiries: last.inquiries + 1,
            events: last.events + 1,
          };
        }
        const next: AtelierDatabase = {
          ...prev,
          leads: [created, ...prev.leads],
          notifications: [
            {
              id: `notif-${Date.now()}`,
              title: `New enquiry: ${created.domain || created.name}`,
              detail: `${created.name} submitted a ${created.topic} inquiry.`,
              timestamp: created.createdAt,
              read: false,
            },
            ...prev.notifications,
          ],
          activity: [
            {
              id: `act-${Date.now()}`,
              action: 'Lead submitted',
              detail: `${created.name} (${created.domain || 'no domain'}) — ${created.topic}`,
              actor: 'Live Site Form',
              timestamp: created.createdAt,
            },
            ...prev.activity,
          ],
          analytics: {
            ...prev.analytics,
            dailyStats,
            events: [
              {
                id: `ev-${Date.now()}`,
                type: 'lead',
                path: '/contact',
                label: `${created.name} (${created.topic})`,
                timestamp: created.createdAt,
              },
              ...prev.analytics.events.slice(0, 49),
            ],
          },
        };
        dataAdapter.save(next);
        return next;
      });
      return created;
    },
    []
  );

  const subscribeNewsletter = useCallback(
    (email: string) => {
      const cleanEmail = email.toLowerCase();
      fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      }).catch(() => {});

      updateDb((prev) => {
        if (prev.newsletterSubscribers.includes(cleanEmail)) {
          return prev;
        }
        return {
          ...prev,
          newsletterSubscribers: [cleanEmail, ...prev.newsletterSubscribers],
          activity: [
            {
              id: `act-${Date.now()}`,
              action: 'Newsletter signup',
              detail: `${cleanEmail} subscribed to The Studio Note`,
              actor: 'Live Site Poster',
              timestamp: new Date().toISOString(),
            },
            ...prev.activity,
          ],
        };
      });
      pushToast('Subscribed — the next Studio Note arrives monthly.', 'success');
    },
    [updateDb, pushToast]
  );

  const savePageBlocks = useCallback(
    (pageId: string, blocks: PageBlock[], label?: string) => {
      updateDb((prev) => {
        const now = new Date().toISOString();
        const nextPages = prev.pages.map((p) =>
          p.id === pageId ? { ...p, blocks, updatedAt: now } : p
        );
        const nextVersions = label
          ? [
              {
                id: `ver-${Date.now()}`,
                pageId,
                label,
                createdAt: now,
                blocks: structuredClone(blocks),
              },
              ...prev.pageVersions,
            ]
          : prev.pageVersions;
        return {
          ...prev,
          pages: nextPages,
          pageVersions: nextVersions,
          activity: label
            ? [
                {
                  id: `act-${Date.now()}`,
                  action: 'Version saved',
                  detail: `Snapshot "${label}" stored for ${pageId}`,
                  actor: prev.auth?.currentUser?.name || 'Studio Desk',
                  timestamp: now,
                },
                ...prev.activity,
              ]
            : prev.activity,
        };
      }, true);
    },
    [updateDb]
  );

  // Global keyboard shortcuts (Ctrl/Cmd+K, ?, Ctrl/Cmd+Z)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (
        db.flags.keyboardShortcuts &&
        e.key === '?' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName || '')
      ) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'z' &&
        route.page === 'desk' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName || '')
      ) {
        if (e.shiftKey) {
          e.preventDefault();
          redo();
        } else {
          e.preventDefault();
          undo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [db.flags.keyboardShortcuts, route.page, undo, redo]);

  const hydrateAuthenticatedDesk = useCallback(async (token: string, user: AuthUser) => {
    authTokenRef.current = token;
    setAuthToken(token);
    setAuthBootstrapRequired(false);
    try {
      const deskRes = await fetch('/api/desk', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (deskRes.ok) {
        const full = (await deskRes.json()) as AtelierDatabase;
        setDb(
          mergeWithSeed({
            ...full,
            brand: { ...full.brand, greetingName: user.name },
          })
        );
        setDb((prev) => ({
          ...prev,
          auth: {
            currentUser: user,
            registeredUsers: full.auth?.registeredUsers || [user],
          },
        }));
        return;
      }
    } catch {
      // Fallback below
    }
    setDb((prev) => ({
      ...prev,
      brand: { ...prev.brand, greetingName: user.name },
      auth: {
        currentUser: user,
        registeredUsers: prev.auth?.registeredUsers || [user],
      },
    }));
  }, []);

  const bootstrapAdmin = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      workspaceName?: string
    ): Promise<AuthResult> => {
      try {
        const res = await fetch('/api/auth/bootstrap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, workspaceName }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'Setup failed.' };
        await hydrateAuthenticatedDesk(data.token, data.user);
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'Network error communicating with Studio Server.' };
      }
    },
    [hydrateAuthenticatedDesk]
  );

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'Invalid credentials.' };
        await hydrateAuthenticatedDesk(data.token, data.user);
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'Network error communicating with Studio Server.' };
      }
    },
    [hydrateAuthenticatedDesk]
  );

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      workspaceName?: string
    ): Promise<AuthResult> => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, workspaceName }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'Unable to register.' };
        await hydrateAuthenticatedDesk(data.token, data.user);
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'Network error communicating with Studio Server.' };
      }
    },
    [hydrateAuthenticatedDesk]
  );

  const logout = useCallback(() => {
    authTokenRef.current = null;
    setAuthToken(null);
    setArrivalUser(null);
    setDb((prev) => ({
      ...prev,
      auth: {
        currentUser: null,
        registeredUsers: prev.auth?.registeredUsers || [],
      },
    }));
    navigate({ page: 'home' });
    pushToast('Signed out of Studio Desk');
  }, [navigate, pushToast]);

  const enterShowcaseWithCurtain = useCallback(
    (userName: string, target: SiteRoute = { page: 'home' }) => {
      setEntranceCurtain({ userName });
      setArrivalUser(userName);
      window.setTimeout(() => {
        navigate(target);
      }, 280);
      window.setTimeout(() => {
        setEntranceCurtain(null);
      }, 980);
    },
    [navigate]
  );

  const dismissArrivalBanner = useCallback(() => setArrivalUser(null), []);

  const isDeskAuthenticated = Boolean(authToken && db.auth?.currentUser);

  return (
    <AtelierContext.Provider
      value={{
        db,
        route,
        navigate,
        updateDb,
        undo,
        redo,
        canUndo: undoStack.length > 0,
        canRedo: redoStack.length > 0,
        resetAll,
        startCleanClientWorkspace,
        toggleThemeMode,
        setThemeSettings,
        submitLead,
        subscribeNewsletter,
        savePageBlocks,
        trackEvent,
        toasts,
        pushToast,
        dismissToast,
        commandOpen,
        setCommandOpen,
        shortcutsOpen,
        setShortcutsOpen,
        tourOpen,
        setTourOpen,
        indexOpen,
        setIndexOpen,
        isDeskAuthenticated,
        getAuthToken: () => authTokenRef.current,
        authBootstrapRequired,
        envPasscodeActive,
        bootstrapAdmin,
        login,
        register,
        logout,
        entranceCurtain,
        arrivalUser,
        dismissArrivalBanner,
        enterShowcaseWithCurtain,
      }}
    >
      {children}
    </AtelierContext.Provider>
  );
}

export function useAtelier() {
  const ctx = useContext(AtelierContext);
  if (!ctx) throw new Error('useAtelier must be used within AtelierProvider');
  return ctx;
}
