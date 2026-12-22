import { useState, type ReactNode } from 'react';
import {
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  User,
  Wand2,
  X,
} from 'lucide-react';
import type { PageRoute } from '../types/epicogen';
import { useAuth } from '../context/AuthContext';

interface WorkspaceShellProps {
  currentRoute: PageRoute;
  breadcrumb: string;
  onNavigate: (route: PageRoute) => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ route: PageRoute; label: string; icon: typeof LayoutDashboard }> = [
  { route: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { route: '/generator', label: 'Thumbnail Studio', icon: Wand2 },
  { route: '/history', label: 'History', icon: History },
  { route: '/profile', label: 'Profile', icon: User },
  { route: '/settings', label: 'Settings', icon: Settings },
  { route: '/help', label: 'Help & Support', icon: HelpCircle },
];

export function WorkspaceShell({
  currentRoute,
  breadcrumb,
  onNavigate,
  children,
}: WorkspaceShellProps) {
  const { user, profile, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const displayName = profile?.displayName || user?.displayName || user?.email || 'Creator';
  const initials = displayName.slice(0, 2).toUpperCase();

  const handleNav = (route: PageRoute) => {
    setSidebarOpen(false);
    onNavigate(route);
  };

  const handleLogout = async () => {
    await logout();
    onNavigate('/');
  };

  return (
    <div className="min-h-screen bg-[#09090D] text-[#F4F5F8] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-60 shrink-0 bg-[#0D0E15] border-r border-white/[0.07] flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        aria-label="Workspace sidebar"
      >
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-white/[0.06]">
            <button
              type="button"
              onClick={() => handleNav('/')}
              className="font-display text-lg font-extrabold tracking-tight text-[#F4F5F8] flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2L21 7V17L12 22L3 17V7L12 2Z" fill="#7C3AED" />
                <path d="M12 12L21 7V17L12 22V12Z" fill="#2563EB" />
                <path d="M12 2L21 7L12 12L3 7L12 2Z" fill="#A78BFA" />
              </svg>
              EPICOGEN
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-[#9CA3B4] hover:text-white cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4">
            <button
              type="button"
              onClick={() => handleNav('/generator')}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 transition-opacity flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              New Thumbnail
            </button>
          </div>

          <nav className="px-3 space-y-1" aria-label="Studio navigation">
            {NAV_ITEMS.map(({ route, label, icon: Icon }) => {
              const active = currentRoute === route || (currentRoute === '/preview' && route === '/history');
              return (
                <button
                  key={route}
                  type="button"
                  onClick={() => handleNav(route)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#7C3AED]/18 text-[#F4F5F8] border border-[#7C3AED]/30'
                      : 'text-[#9CA3B4] hover:text-[#F4F5F8] hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/[0.06] space-y-3">
          {user && (
            <div className="flex items-center gap-3 px-2">
              {profile?.photoURL || user.photoURL ? (
                <img
                  src={profile?.photoURL || user.photoURL || ''}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-white/[0.12] shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#7C3AED]/25 border border-[#7C3AED]/40 flex items-center justify-center text-xs font-bold text-[#C4B5FD] shrink-0">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#F4F5F8] truncate">{displayName}</div>
                <div className="text-[11px] text-[#7D8597] truncate">{user.email}</div>
              </div>
            </div>
          )}

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#9CA3B4] hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              Log Out
            </button>
          )}

          <div className="px-2 pt-1 text-[11px] text-[#6B7280]">
            Powered by EPICO · EpicoPlaysYT
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 px-5 sm:px-8 border-b border-white/[0.07] glass-panel flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#D1D5E0] hover:bg-white/[0.06] rounded-lg cursor-pointer"
              aria-label="Open studio navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs sm:text-sm text-[#9CA3B4] truncate">
              EPICOGEN <span className="mx-1.5 text-[#52586A]">/</span>{' '}
              <span className="text-[#F4F5F8] font-medium">{breadcrumb}</span>
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('/generator')}
              className="px-3.5 py-2 text-xs font-semibold text-white brand-gradient rounded-lg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              Create New
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
