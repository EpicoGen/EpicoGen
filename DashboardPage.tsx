import { useEffect, useState } from 'react';
import { ArrowRight, History, Plus, Settings, User, Wand2 } from 'lucide-react';
import type { GenerationRecord, PageRoute } from '../types/epicogen';
import { useAuth } from '../context/AuthContext';
import { listUserGenerations } from '../lib/firestoreService';
import { AuthGate } from '../components/AuthGate';
import { SafeImage } from '../components/SafeImage';
import { RENDER_STYLE_LABELS, safeImageUrl } from '../utils/minecraftStudio';

interface DashboardPageProps {
  onNavigate: (route: PageRoute) => void;
  onSelectGeneration: (id: string) => void;
}

export function DashboardPage({ onNavigate, onSelectGeneration }: DashboardPageProps) {
  const { user, profile, authReady } = useAuth();
  const [items, setItems] = useState<GenerationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    setLoading(true);
    setError(null);
    listUserGenerations(user.uid, 6)
      .then((records) => {
        if (active) setItems(records);
      })
      .catch(() => {
        if (active) setError('Could not load your recent generations.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  if (!authReady) {
    return (
      <div className="py-20 text-center text-sm text-[#9CA3B4]">Loading workspace...</div>
    );
  }

  if (!user) {
    return (
      <AuthGate
        title="Sign in to access your Creator Dashboard"
        description="Your private Minecraft thumbnail history, saved prompts, and studio preferences are linked to your EPICOGEN account."
        onNavigate={onNavigate}
      />
    );
  }

  const displayName = profile?.displayName || user.displayName || 'Creator';
  const completedCount = items.filter((g) => g.status === 'completed').length;
  const promptReadyCount = items.filter((g) => g.status === 'prompt_ready').length;

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#A78BFA] mb-1.5">
            EPICOGEN Studio · Powered by EPICO
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#F4F5F8]">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-[#9CA3B4] mt-1.5">
            Upload your character skin, refine scene direction with guided AI questions, and manage your thumbnails.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/generator')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Create New Thumbnail
        </button>
      </div>

      {/* Real Account Stats Row (Zero fake data) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 border border-white/[0.08] rounded-xl bg-[#11121A] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
        <div className="p-5">
          <div className="text-xs text-[#9CA3B4] mb-1">Saved Projects (Recent View)</div>
          <div className="font-mono text-2xl font-medium text-[#F4F5F8] tabular-nums">{items.length}</div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[#9CA3B4] mb-1">Completed Renders</div>
          <div className="font-mono text-2xl font-medium text-[#F4F5F8] tabular-nums">{completedCount}</div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[#9CA3B4] mb-1">Prompts Ready to Render</div>
          <div className="font-mono text-2xl font-medium text-[#F4F5F8] tabular-nums">{promptReadyCount}</div>
        </div>
      </div>

      {/* Recent Generations */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#F4F5F8]">Recent Generations</h2>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('/history')}
              className="text-xs font-medium text-[#A78BFA] hover:text-[#C4B5FD] inline-flex items-center gap-1 cursor-pointer"
            >
              View full history
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {error && (
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/25 text-sm text-red-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((k) => (
              <div
                key={k}
                className="h-56 rounded-xl bg-[#11121A] border border-white/[0.06] animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-[#11121A] border border-dashed border-white/[0.14] rounded-xl py-16 px-6 text-center">
            <Wand2 className="w-9 h-9 text-[#A78BFA] mx-auto mb-3" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#F4F5F8] mb-1.5">
              No thumbnails created yet
            </h3>
            <p className="text-sm text-[#9CA3B4] max-w-md mx-auto mb-6">
              EPICOGEN never shows fake history entries. Launch the studio to describe your first Minecraft scene and upload your character skin.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/generator')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 cursor-pointer"
            >
              Launch Thumbnail Studio
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item) => (
              <button
                key={item.generationId}
                type="button"
                onClick={() => onSelectGeneration(item.generationId)}
                className="text-left group rounded-xl overflow-hidden bg-[#11121A] border border-white/[0.08] hover:border-[#7C3AED]/50 transition-colors flex flex-col cursor-pointer"
              >
                <div className="aspect-video w-full overflow-hidden bg-[#0D0E15]">
                  <SafeImage
                    src={safeImageUrl(item.imageUrl)}
                    alt={item.concept}
                    fallbackTitle={
                      item.status === 'prompt_ready'
                        ? 'Prompt Ready · Awaiting Billing Key'
                        : item.status === 'failed'
                          ? 'Generation Failed'
                          : 'Minecraft Thumbnail'
                    }
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <div className="text-xs text-[#9CA3B4] mb-1.5 flex items-center gap-1.5">
                    <span className="capitalize">{item.status.replace('_', ' ')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.aspectRatio}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{RENDER_STYLE_LABELS[item.style] || item.style}</span>
                  </div>
                  <div className="text-sm font-semibold text-[#F4F5F8] line-clamp-2">
                    {item.concept}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
        <button
          type="button"
          onClick={() => onNavigate('/history')}
          className="text-left p-5 rounded-xl bg-[#11121A] border border-white/[0.08] hover:border-white/[0.2] transition-colors cursor-pointer"
        >
          <History className="w-5 h-5 text-[#60A5FA] mb-3" aria-hidden="true" />
          <h3 className="font-display text-base font-bold text-[#F4F5F8] mb-1">Generation History</h3>
          <p className="text-xs text-[#9CA3B4] leading-relaxed">
            Browse, inspect, download, or delete your saved Minecraft thumbnail records.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/profile')}
          className="text-left p-5 rounded-xl bg-[#11121A] border border-white/[0.08] hover:border-white/[0.2] transition-colors cursor-pointer"
        >
          <User className="w-5 h-5 text-[#A78BFA] mb-3" aria-hidden="true" />
          <h3 className="font-display text-base font-bold text-[#F4F5F8] mb-1">Creator Profile</h3>
          <p className="text-xs text-[#9CA3B4] leading-relaxed">
            Update your display name, YouTube channel name, and profile avatar.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/settings')}
          className="text-left p-5 rounded-xl bg-[#11121A] border border-white/[0.08] hover:border-white/[0.2] transition-colors cursor-pointer"
        >
          <Settings className="w-5 h-5 text-[#60A5FA] mb-3" aria-hidden="true" />
          <h3 className="font-display text-base font-bold text-[#F4F5F8] mb-1">Studio Settings</h3>
          <p className="text-xs text-[#9CA3B4] leading-relaxed">
            Configure default aspect ratio, 3D render style, output format, and thumbnail text rules.
          </p>
        </button>
      </section>
    </div>
  );
}
