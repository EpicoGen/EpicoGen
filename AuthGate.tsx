import { Lock } from 'lucide-react';
import type { PageRoute } from '../types/epicogen';

interface AuthGateProps {
  title: string;
  description: string;
  onNavigate: (route: PageRoute) => void;
}

export function AuthGate({ title, description, onNavigate }: AuthGateProps) {
  return (
    <div className="max-w-lg mx-auto py-20 px-6 text-center">
      <div className="bg-[#11121A] border border-white/[0.08] rounded-xl p-10">
        <Lock className="w-9 h-9 text-[#A78BFA] mx-auto mb-5" aria-hidden="true" />
        <h1 className="text-2xl font-bold tracking-tight mb-3">{title}</h1>
        <p className="text-sm text-[#9CA3B4] leading-relaxed mb-8">{description}</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/signup')}
            className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-[#F4F5F8] bg-white/[0.06] border border-white/[0.1] rounded-lg hover:bg-white/[0.1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
}
