import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageRoute } from '../types/epicogen';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (route: PageRoute, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/[0.07]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLink('/')}
          className="font-display text-lg font-extrabold tracking-tight text-[#F4F5F8] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
          aria-label="EPICOGEN home"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path d="M12 2L21 7V17L12 22L3 17V7L12 2Z" fill="url(#epicogen-cube-top)" />
            <path d="M12 12L21 7V17L12 22V12Z" fill="#2563EB" fillOpacity="0.88" />
            <path d="M12 12L3 7V17L12 22V12Z" fill="#5B21B6" fillOpacity="0.92" />
            <path d="M12 2L21 7L12 12L3 7L12 2Z" fill="#A78BFA" fillOpacity="0.95" />
            <defs>
              <linearGradient id="epicogen-cube-top" x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7C3AED" />
                <stop offset="1" stopColor="#3B82F6" />
              </linearGradient>
            </defs>
          </svg>
          EPICOGEN
        </button>

        {/* Zone 2: 4 concise single-line text links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9CA3B4]" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => handleLink('/', 'workflow')}
            className="hover:text-[#F4F5F8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Workflow
          </button>
          <button
            type="button"
            onClick={() => handleLink('/', 'showcase')}
            className="hover:text-[#F4F5F8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Showcase
          </button>
          <button
            type="button"
            onClick={() => handleLink('/', 'about')}
            className="hover:text-[#F4F5F8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleLink('/help')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentRoute === '/help' ? 'text-[#F4F5F8]' : 'hover:text-[#F4F5F8]'
            }`}
          >
            Support
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              handleLink(
                user ? '/dashboard' : currentRoute === '/login' ? '/signup' : '/login',
              )
            }
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            {user ? 'Open Studio' : currentRoute === '/login' ? 'Sign Up' : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#D1D5E0] hover:bg-white/[0.06] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="md:hidden border-t border-white/[0.07] bg-[#0D0E14] px-5 py-4 flex flex-col gap-2"
          aria-label="Mobile navigation"
        >
          <button
            type="button"
            onClick={() => handleLink('/', 'workflow')}
            className="text-left py-2.5 px-3 text-sm font-medium text-[#D1D5E0] hover:bg-white/[0.05] rounded-lg cursor-pointer"
          >
            Workflow
          </button>
          <button
            type="button"
            onClick={() => handleLink('/', 'showcase')}
            className="text-left py-2.5 px-3 text-sm font-medium text-[#D1D5E0] hover:bg-white/[0.05] rounded-lg cursor-pointer"
          >
            Showcase
          </button>
          <button
            type="button"
            onClick={() => handleLink('/', 'about')}
            className="text-left py-2.5 px-3 text-sm font-medium text-[#D1D5E0] hover:bg-white/[0.05] rounded-lg cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleLink('/help')}
            className="text-left py-2.5 px-3 text-sm font-medium text-[#D1D5E0] hover:bg-white/[0.05] rounded-lg cursor-pointer"
          >
            Support
          </button>
          <div className="pt-2 mt-1 border-t border-white/[0.07]">
            <button
              type="button"
              onClick={() => handleLink(user ? '/dashboard' : '/login')}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white brand-gradient rounded-lg cursor-pointer"
            >
              {user ? 'Open Studio' : 'Sign In'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
