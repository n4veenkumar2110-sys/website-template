import { useState } from 'react';
import {
  Activity,
  Bell,
  Compass,
  Download,
  ExternalLink,
  FileText,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Keyboard,
  LayoutDashboard,
  Layers,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Palette,
  Search,
  Settings,
  Sparkles,
  Sun,
  Users,
  UserCheck,
  X,
} from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { exportAtelierBundleZip } from '../../data/storage';
import { DeskTab } from '../../types/atelier';

const NAV_ITEMS: { id: DeskTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'builder', label: 'Visual Builder', icon: Layers },
  { id: 'content', label: 'Content Manager', icon: FileText },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'leads', label: 'Leads CRM', icon: UserCheck },
  { id: 'analytics', label: 'Analytics', icon: Activity },
  { id: 'theme', label: 'Theme & Brand Kit', icon: Palette },
  { id: 'seo', label: 'SEO & Sitemap', icon: Globe },
  { id: 'team', label: 'Team & Roles', icon: Users },
  { id: 'ai', label: 'AI Launchpad', icon: Sparkles },
  { id: 'settings', label: 'Settings & Sync', icon: Settings },
];

export function DeskLayout({
  activeTab,
  children,
}: {
  activeTab: DeskTab;
  children: React.ReactNode;
}) {
  const {
    db,
    navigate,
    updateDb,
    setThemeSettings,
    setCommandOpen,
    setShortcutsOpen,
    setTourOpen,
    pushToast,
    logout,
  } = useAtelier();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = db.notifications.filter((n) => !n.read).length;
  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];
  const brandName = db.brand?.studioName || 'Northfield';

  const markAllRead = () => {
    updateDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  return (
    <div className="min-h-screen flex bg-[var(--paper)] text-[var(--ink)] lg:p-4 lg:gap-5">
      {/* Desktop Curved Solid Accent Sidebar (Pinterest Ref #1 & #3) */}
      <aside
        className="hidden lg:flex w-64 shrink-0 flex-col bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-float)] sticky top-4 h-[calc(100vh-2rem)] overflow-hidden"
        style={{ borderRadius: '28px' }}
      >
        <div className="h-18 px-6 flex items-center justify-between border-b border-white/15">
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="flex items-center gap-2.5 text-left group"
          >
            <span className="w-8 h-8 rounded-xl bg-white text-[#17182c] font-display text-sm font-bold flex items-center justify-center shadow-sm">
              {brandName.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <div className="font-display text-base leading-none">{brandName}</div>
              <div className="text-[11px] opacity-80 mt-0.5">Atelier Desk</div>
            </div>
          </button>
          <span className="px-2 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">v5</span>
        </div>

        <nav
          className="flex-1 px-3.5 py-4 space-y-1 overflow-y-auto atelier-scroll"
          aria-label="Studio Desk navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeTab;
            const badge =
              item.id === 'leads'
                ? db.leads.filter((l) => l.status === 'New').length
                : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate({ page: 'desk', tab: item.id })}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-semibold rounded-2xl transition-all ${
                  active
                    ? 'bg-white text-[#17182c] shadow-md'
                    : 'text-white/85 hover:bg-white/12 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'bg-white/20 text-white'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/15 space-y-2">
          {db.auth?.currentUser ? (
            <div className="px-3.5 py-2.5 rounded-xl bg-white/12 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="font-bold truncate">{db.auth.currentUser.name}</div>
                <div className="text-[11px] opacity-80 truncate">{db.auth.currentUser.role}</div>
              </div>
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                title="Sign out"
                className="p-1.5 rounded-lg hover:bg-white/20 shrink-0 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate({ page: 'login' })}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In / Register</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setTourOpen(true)}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Guided Desk Tour</span>
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-bold rounded-xl bg-[#17182c] text-white hover:bg-white hover:text-[#17182c] transition-colors shadow-sm"
          >
            <span>Open Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-[var(--accent)] text-[var(--accent-ink)] flex flex-col z-10 shadow-2xl">
            <div className="h-16 px-5 border-b border-white/15 flex items-center justify-between">
              <span className="font-display text-base">{brandName} Desk</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close desk sidebar"
                className="p-2 rounded-xl hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      navigate({ page: 'desk', tab: item.id });
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-semibold rounded-xl ${
                      active ? 'bg-white text-[#17182c]' : 'text-white/90 hover:bg-white/15'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/15">
              <button
                type="button"
                onClick={() => navigate({ page: 'home' })}
                className="w-full py-2.5 px-4 text-xs font-bold rounded-xl bg-[#17182c] text-white flex items-center justify-between"
              >
                <span>Open Live Site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Bento Shell */}
      <div className="flex-1 min-w-0 flex flex-col gap-5 p-3 sm:p-4 lg:p-0">
        {/* Top Utility Bento Bar (Pinterest Ref #1) */}
        <header
          className="bento-card h-16 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 lg:top-4 z-30"
          style={{ borderRadius: '20px' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open Studio Desk menu"
              className="lg:hidden p-2 rounded-xl border border-[var(--rule)] bg-[var(--surface-soft)]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[var(--mute)] hidden sm:inline">Desk</span>
              <span className="text-[var(--mute)] hidden sm:inline">/</span>
              <span className="font-bold truncate">{currentNav.label}</span>
            </div>

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 ml-3 rounded-xl bg-[var(--paper)] border border-[var(--rule)] text-xs text-[var(--mute)] hover:border-[var(--accent-display)] transition-colors"
              aria-label="Search or type command (Cmd or Ctrl + K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search or type command</span>
              <span className="font-mono-label text-[11px] px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--rule)]">
                ⌘K
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0 relative">
            {/* Segmented Light / Dark Toggle Pill (Pinterest Ref #1) */}
            <div
              className="hidden sm:inline-flex items-center p-1 rounded-full bg-[var(--paper-2)] border border-[var(--rule)]"
              role="group"
              aria-label="Surface theme toggle"
            >
              <button
                type="button"
                onClick={() => setThemeSettings({ mode: 'light' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  db.theme.mode === 'light'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm'
                    : 'text-[var(--ink-soft)]'
                }`}
              >
                <Sun className="w-3 h-3" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => setThemeSettings({ mode: 'dark' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  db.theme.mode === 'dark'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm'
                    : 'text-[var(--ink-soft)]'
                }`}
              >
                <Moon className="w-3 h-3" />
                <span>Dark</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="hidden sm:inline-flex p-2 rounded-xl border border-[var(--rule)] bg-[var(--surface-soft)] hover:border-[var(--ink)]"
              aria-label="Keyboard shortcuts"
              title="Keyboard shortcuts (?)"
            >
              <Keyboard className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={async () => {
                await exportAtelierBundleZip(db);
                pushToast('Exported studio workspace ZIP bundle', 'success');
              }}
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--rule)] bg-[var(--surface-soft)] hover:border-[var(--accent-display)] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export ZIP</span>
            </button>

            {/* Notifications Centre */}
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative p-2 rounded-xl border border-[var(--rule)] bg-[var(--surface-soft)] hover:border-[var(--ink)]"
              aria-label="Notifications centre"
              aria-expanded={notifOpen}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setTourOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[var(--rule)]"
              aria-label="Guided tour"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {notifOpen && (
              <div
                className="absolute right-0 top-12 w-80 bg-[var(--surface)] border border-[var(--rule-strong)] shadow-2xl z-40 overflow-hidden"
                style={{ borderRadius: '20px' }}
                role="region"
                aria-label="Notifications"
              >
                <div className="px-4 py-3 border-b border-[var(--rule)] flex items-center justify-between">
                  <span className="font-mono-label">Notifications</span>
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs font-semibold text-[var(--accent-display)] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[var(--rule)]">
                  {db.notifications.length === 0 ? (
                    <div className="p-4 text-xs text-[var(--mute)]">No notifications.</div>
                  ) : (
                    db.notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3.5 text-xs ${n.read ? 'opacity-65' : 'bg-[var(--tint-lavender)]'}`}
                      >
                        <div className="font-bold mb-0.5">{n.title}</div>
                        <div className="text-[var(--ink-soft)]">{n.detail}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}
