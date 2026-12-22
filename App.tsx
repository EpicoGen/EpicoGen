import { useCallback, useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WorkspaceShell } from './components/WorkspaceShell';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { GeneratorPage } from './pages/GeneratorPage';
import { HistoryPage } from './pages/HistoryPage';
import { PreviewPage } from './pages/PreviewPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpSupportPage } from './pages/HelpSupportPage';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages';
import type { PageRoute } from './types/epicogen';

const WORKSPACE_ROUTES = new Set<PageRoute>([
  '/dashboard',
  '/generator',
  '/history',
  '/preview',
  '/profile',
  '/settings',
]);

const ROUTE_BREADCRUMBS: Record<PageRoute, string> = {
  '/': 'Home',
  '/signup': 'Sign Up',
  '/login': 'Log In',
  '/dashboard': 'Dashboard',
  '/generator': 'AI Thumbnail Generator',
  '/history': 'Generation History',
  '/preview': 'Image Preview',
  '/profile': 'User Profile',
  '/settings': 'Settings',
  '/help': 'Help & Support',
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms & Conditions',
};

function parseHashRoute(): { route: PageRoute; generationId: string | null } {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  if (raw.startsWith('/preview/')) {
    const id = raw.slice('/preview/'.length).trim();
    return { route: '/preview', generationId: id || null };
  }
  const known: PageRoute[] = [
    '/',
    '/signup',
    '/login',
    '/dashboard',
    '/generator',
    '/history',
    '/preview',
    '/profile',
    '/settings',
    '/help',
    '/privacy',
    '/terms',
  ];
  if ((known as string[]).includes(raw)) {
    return { route: raw as PageRoute, generationId: null };
  }
  return { route: '/', generationId: null };
}

function AppRouter() {
  const [routeState, setRouteState] = useState<{ route: PageRoute; generationId: string | null }>(() =>
    parseHashRoute(),
  );

  useEffect(() => {
    const onHashChange = () => setRouteState(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((route: PageRoute, sectionId?: string) => {
    const nextHash = route === '/' ? '#/' : `#${route}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRouteState({ route, generationId: null });

    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const selectGeneration = useCallback((id: string) => {
    window.location.hash = `#/preview/${encodeURIComponent(id)}`;
    setRouteState({ route: '/preview', generationId: id });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const { route, generationId } = routeState;

  if (WORKSPACE_ROUTES.has(route)) {
    return (
      <WorkspaceShell
        currentRoute={route}
        breadcrumb={ROUTE_BREADCRUMBS[route]}
        onNavigate={navigate}
      >
        {route === '/dashboard' && (
          <DashboardPage onNavigate={navigate} onSelectGeneration={selectGeneration} />
        )}
        {route === '/generator' && (
          <GeneratorPage onNavigate={navigate} onSelectGeneration={selectGeneration} />
        )}
        {route === '/history' && (
          <HistoryPage onNavigate={navigate} onSelectGeneration={selectGeneration} />
        )}
        {route === '/preview' && (
          <PreviewPage generationId={generationId} onNavigate={navigate} />
        )}
        {route === '/profile' && <ProfilePage onNavigate={navigate} />}
        {route === '/settings' && <SettingsPage onNavigate={navigate} />}
      </WorkspaceShell>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#09090D] text-[#F4F5F8]">
      <Navbar currentRoute={route} onNavigate={navigate} />
      <main className="flex-1 w-full">
        {route === '/' && <LandingPage onNavigate={navigate} />}
        {route === '/login' && <AuthPage key="login" initialMode="login" onNavigate={navigate} />}
        {route === '/signup' && <AuthPage key="signup" initialMode="signup" onNavigate={navigate} />}
        {route === '/help' && <HelpSupportPage onNavigate={navigate} />}
        {route === '/privacy' && <PrivacyPolicyPage onNavigate={navigate} />}
        {route === '/terms' && <TermsPage onNavigate={navigate} />}
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ErrorBoundary>
  );
}
