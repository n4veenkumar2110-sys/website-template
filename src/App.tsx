import { Suspense, lazy } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AtelierProvider, useAtelier } from './context/AtelierContext';
import { BlockRenderer } from './components/site/BlockRenderer';
import { ChapterRail } from './components/site/ChapterRail';
import { SiteFooter } from './components/site/SiteFooter';
import { SiteHeader } from './components/site/SiteHeader';
import { ChatWidget } from './components/ui/ChatWidget';
import { CommandPalette } from './components/ui/CommandPalette';
import { CustomCursor } from './components/ui/CustomCursor';
import { IndexOverlay } from './components/ui/IndexOverlay';
import { KeyboardShortcutsModal } from './components/ui/KeyboardShortcutsModal';
import { OnboardingTour } from './components/ui/OnboardingTour';
import { StudioEntranceOverlay } from './components/ui/StudioEntranceOverlay';
import { ToastViewport } from './components/ui/Toast';
import { AuthPage } from './components/pages/AuthPage';

// Code-split secondary pages & Studio Desk dashboard
const PortfolioPage = lazy(() =>
  import('./components/pages/PortfolioPages').then((m) => ({ default: m.PortfolioPage }))
);
const CaseStudyPage = lazy(() =>
  import('./components/pages/PortfolioPages').then((m) => ({ default: m.CaseStudyPage }))
);
const AboutPage = lazy(() =>
  import('./components/pages/SitePages').then((m) => ({ default: m.AboutPage }))
);
const ServicesPage = lazy(() =>
  import('./components/pages/SitePages').then((m) => ({ default: m.ServicesPage }))
);
const BlogPage = lazy(() =>
  import('./components/pages/SitePages').then((m) => ({ default: m.BlogPage }))
);
const BlogPostPage = lazy(() =>
  import('./components/pages/SitePages').then((m) => ({ default: m.BlogPostPage }))
);
const ContactPage = lazy(() =>
  import('./components/pages/SitePages').then((m) => ({ default: m.ContactPage }))
);
const FaqPage = lazy(() =>
  import('./components/pages/SitePages').then((m) => ({ default: m.FaqPage }))
);
const LegalPage = lazy(() =>
  import('./components/pages/SitePages').then((m) => ({ default: m.LegalPage }))
);
const ThankYouPage = lazy(() =>
  import('./components/pages/SitePages').then((m) => ({ default: m.ThankYouPage }))
);
const NotFoundPage = lazy(() =>
  import('./components/pages/SitePages').then((m) => ({ default: m.NotFoundPage }))
);

const DeskLayout = lazy(() =>
  import('./components/dashboard/DeskLayout').then((m) => ({ default: m.DeskLayout }))
);
const OverviewView = lazy(() =>
  import('./components/dashboard/OverviewView').then((m) => ({ default: m.OverviewView }))
);
const VisualBuilderView = lazy(() =>
  import('./components/dashboard/VisualBuilderView').then((m) => ({
    default: m.VisualBuilderView,
  }))
);
const ContentManagerView = lazy(() =>
  import('./components/dashboard/ContentManagerView').then((m) => ({
    default: m.ContentManagerView,
  }))
);
const MediaLibraryView = lazy(() =>
  import('./components/dashboard/MediaLibraryView').then((m) => ({ default: m.MediaLibraryView }))
);
const LeadsCrmView = lazy(() =>
  import('./components/dashboard/LeadsCrmView').then((m) => ({ default: m.LeadsCrmView }))
);
const AnalyticsView = lazy(() =>
  import('./components/dashboard/AnalyticsView').then((m) => ({ default: m.AnalyticsView }))
);
const ThemeCustomiserView = lazy(() =>
  import('./components/dashboard/ThemeCustomiserView').then((m) => ({
    default: m.ThemeCustomiserView,
  }))
);
const SeoManagerView = lazy(() =>
  import('./components/dashboard/SeoManagerView').then((m) => ({ default: m.SeoManagerView }))
);
const TeamRolesView = lazy(() =>
  import('./components/dashboard/TeamRolesView').then((m) => ({ default: m.TeamRolesView }))
);
const AiToolsView = lazy(() =>
  import('./components/dashboard/AiToolsView').then((m) => ({ default: m.AiToolsView }))
);
const SettingsFlagsView = lazy(() =>
  import('./components/dashboard/SettingsFlagsView').then((m) => ({
    default: m.SettingsFlagsView,
  }))
);

function RouteSkeleton() {
  return (
    <div className="atelier-wrap py-20 space-y-6" aria-busy="true">
      <div className="h-4 w-40 bg-[var(--paper-2)] animate-pulse" />
      <div className="h-14 w-3/4 bg-[var(--paper-2)] animate-pulse" />
      <div className="h-64 w-full bg-[var(--paper-2)] animate-pulse" />
    </div>
  );
}

function AppShell() {
  const { db, route, indexOpen, setIndexOpen, isDeskAuthenticated } = useAtelier();
  const homePage = db.pages.find((p) => p.id === 'page-home') || db.pages[0];
  const routeKey =
    route.page === 'case-study' || route.page === 'blog-post'
      ? `${route.page}-${route.slug}`
      : route.page === 'desk'
        ? `desk-${route.tab}`
        : route.page;

  if (route.page === 'desk') {
    if (!isDeskAuthenticated) {
      return (
        <div className="min-h-screen flex flex-col text-[var(--ink)] relative">
          <div className="atelier-ambient-backdrop" aria-hidden="true" />
          <StudioEntranceOverlay />
          <CustomCursor />
          <SiteHeader />
          <main id="main-content" className="flex-1">
            <AuthPage initialMode="login" redirectToDesk />
          </main>
          <ToastViewport />
        </div>
      );
    }

    return (
      <>
        <div className="atelier-ambient-backdrop" aria-hidden="true" />
        <StudioEntranceOverlay />
        <CustomCursor />
        <Suspense fallback={<RouteSkeleton />}>
          <DeskLayout activeTab={route.tab}>
            <Suspense fallback={<RouteSkeleton />}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={routeKey}
                  initial={{ opacity: 0.4, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0.4, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  {route.tab === 'overview' && <OverviewView />}
                  {route.tab === 'builder' && <VisualBuilderView />}
                  {route.tab === 'content' && <ContentManagerView />}
                  {route.tab === 'media' && <MediaLibraryView />}
                  {route.tab === 'leads' && <LeadsCrmView />}
                  {route.tab === 'analytics' && <AnalyticsView />}
                  {route.tab === 'theme' && <ThemeCustomiserView />}
                  {route.tab === 'seo' && <SeoManagerView />}
                  {route.tab === 'team' && <TeamRolesView />}
                  {route.tab === 'ai' && <AiToolsView />}
                  {route.tab === 'settings' && <SettingsFlagsView />}
                </motion.div>
              </AnimatePresence>
            </Suspense>
          </DeskLayout>
        </Suspense>
        <IndexOverlay open={indexOpen} onClose={() => setIndexOpen(false)} />
        <CommandPalette />
        <KeyboardShortcutsModal />
        <OnboardingTour />
        <ToastViewport />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col text-[var(--ink)] relative">
      <div className="atelier-ambient-backdrop" aria-hidden="true" />
      <StudioEntranceOverlay />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <CustomCursor />
      <SiteHeader />

      {route.page === 'home' && <ChapterRail onOpenIndex={() => setIndexOpen(true)} />}

      <main id="main-content" className="flex-1">
        <Suspense fallback={<RouteSkeleton />}>
          <AnimatePresence mode="wait">
            <motion.div
              key={routeKey}
              initial={{ opacity: 0.3, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0.2, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {route.page === 'home' &&
                homePage?.blocks.map((block) => <BlockRenderer key={block.id} block={block} />)}
              {route.page === 'about' && <AboutPage />}
              {route.page === 'services' && <ServicesPage />}
              {route.page === 'portfolio' && <PortfolioPage />}
              {route.page === 'case-study' && <CaseStudyPage slug={route.slug} />}
              {route.page === 'blog' && <BlogPage />}
              {route.page === 'blog-post' && <BlogPostPage slug={route.slug} />}
              {route.page === 'contact' && (
                <ContactPage prefillTopic={route.prefillTopic} prefillBudget={route.prefillBudget} />
              )}
              {route.page === 'faq' && <FaqPage />}
              {route.page === 'privacy' && <LegalPage kind="privacy" />}
              {route.page === 'terms' && <LegalPage kind="terms" />}
              {route.page === 'thank-you' && <ThankYouPage leadName={route.leadName} />}
              {route.page === 'login' && <AuthPage initialMode="login" />}
              {route.page === 'register' && <AuthPage initialMode="register" />}
              {route.page === 'not-found' && <NotFoundPage />}
            </motion.div>
          </AnimatePresence>
        </Suspense>
      </main>

      <SiteFooter />
      <IndexOverlay open={indexOpen} onClose={() => setIndexOpen(false)} />
      <ChatWidget />
      <CommandPalette />
      <KeyboardShortcutsModal />
      <ToastViewport />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AtelierProvider>
        <AppShell />
      </AtelierProvider>
    </MotionConfig>
  );
}
