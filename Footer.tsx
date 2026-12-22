import type { PageRoute } from '../types/epicogen';

interface FooterProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/[0.07] bg-[#0B0C12] mt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2 space-y-3">
          <div className="font-display text-xl font-extrabold tracking-tight text-[#F4F5F8]">
            EPICOGEN
          </div>
          <p className="text-sm text-[#9CA3B4] max-w-md leading-relaxed">
            Create Beyond Imagination. A Minecraft-specialized AI thumbnail creation studio designed for creators who need cinematic 3D compositions that preserve their character identity.
          </p>
          <div className="pt-2 text-xs text-[#7D8597] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Powered by EPICO</span>
            <span aria-hidden="true">·</span>
            <span>Developed by EpicoPlaysYT</span>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#F4F5F8] mb-4">Platform</h3>
          <ul className="space-y-2.5 text-sm text-[#9CA3B4]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('/generator')}
                className="hover:text-[#F4F5F8] transition-colors cursor-pointer"
              >
                AI Thumbnail Studio
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('/dashboard')}
                className="hover:text-[#F4F5F8] transition-colors cursor-pointer"
              >
                Creator Dashboard
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('/history')}
                className="hover:text-[#F4F5F8] transition-colors cursor-pointer"
              >
                Generation History
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('/help')}
                className="hover:text-[#F4F5F8] transition-colors cursor-pointer"
              >
                Help &amp; Support
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#F4F5F8] mb-4">Legal &amp; Account</h3>
          <ul className="space-y-2.5 text-sm text-[#9CA3B4]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('/login')}
                className="hover:text-[#F4F5F8] transition-colors cursor-pointer"
              >
                Log In
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('/signup')}
                className="hover:text-[#F4F5F8] transition-colors cursor-pointer"
              >
                Create Account
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('/privacy')}
                className="hover:text-[#F4F5F8] transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('/terms')}
                className="hover:text-[#F4F5F8] transition-colors cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#7D8597]">
          <p>© {new Date().getFullYear()} EPICOGEN · Powered by EPICO · Created by EpicoPlaysYT</p>
          <p>Not affiliated with or endorsed by Mojang AB or Microsoft Corporation.</p>
        </div>
      </div>
    </footer>
  );
}
