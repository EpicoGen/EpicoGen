import { useEffect, useMemo, useState } from 'react';
import { Download, Eye, Search, Trash2, Wand2 } from 'lucide-react';
import type { GenerationRecord, GenerationStatus, PageRoute } from '../types/epicogen';
import { useAuth } from '../context/AuthContext';
import { deleteGenerationRecord, listUserGenerations } from '../lib/firestoreService';
import { AuthGate } from '../components/AuthGate';
import { SafeImage } from '../components/SafeImage';
import {
  RENDER_STYLE_LABELS,
  safeImageUrl,
  sanitizeDownloadFilename,
} from '../utils/minecraftStudio';

interface HistoryPageProps {
  onNavigate: (route: PageRoute) => void;
  onSelectGeneration: (id: string) => void;
}

const FILTER_OPTIONS: Array<{ value: 'all' | GenerationStatus; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'prompt_ready', label: 'Prompt Ready' },
  { value: 'failed', label: 'Failed' },
];

export function HistoryPage({ onNavigate, onSelectGeneration }: HistoryPageProps) {
  const { user, authReady } = useAuth();
  const [items, setItems] = useState<GenerationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | GenerationStatus>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    setLoading(true);
    setError(null);
    listUserGenerations(user.uid, 100)
      .then((records) => {
        if (active) setItems(records);
      })
      .catch(() => {
        if (active) setError('Could not load your generation history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesSearch =
        !q ||
        item.concept.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [items, searchQuery, statusFilter]);

  if (!authReady) {
    return <div className="py-20 text-center text-sm text-[#9CA3B4]">Loading history...</div>;
  }

  if (!user) {
    return (
      <AuthGate
        title="Sign in to view Generation History"
        description="Your Minecraft thumbnail prompts and generated images are strictly private to your EPICOGEN account."
        onNavigate={onNavigate}
      />
    );
  }

  const handleDownload = async (item: GenerationRecord) => {
    const url = safeImageUrl(item.imageUrl);
    if (!url) return;
    setError(null);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Image download failed.');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = sanitizeDownloadFilename(item.concept, blob.type || item.mimeType);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objectUrl);
    } catch {
      setError('Could not download this file. Open the preview to inspect or save it manually.');
    }
  };

  const handleDelete = async (item: GenerationRecord) => {
    setDeletingId(item.generationId);
    setError(null);
    try {
      await deleteGenerationRecord(user.uid, item.generationId, item.storagePath);
      setItems((prev) => prev.filter((g) => g.generationId !== item.generationId));
      setConfirmDeleteId(null);
    } catch {
      setError('Failed to delete history entry. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#F4F5F8]">
            Generation History
          </h1>
          <p className="text-sm text-[#9CA3B4] mt-1">
            Review saved prompts, download completed Minecraft thumbnails, or remove entries you no longer need.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/generator')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Wand2 className="w-4 h-4" aria-hidden="true" />
          New Thumbnail
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#11121A] border border-white/[0.08] rounded-lg w-fit overflow-x-auto">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === opt.value
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-[#9CA3B4] hover:text-[#F4F5F8]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search concepts or prompts..."
            aria-label="Search generation history"
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-[#11121A] border border-white/[0.1] rounded-lg text-[#F4F5F8] placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED]"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/25 text-sm text-red-200" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-24 rounded-xl bg-[#11121A] border border-white/[0.06] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#11121A] border border-dashed border-white/[0.14] rounded-xl py-16 px-6 text-center">
          <h2 className="font-display text-lg font-bold text-[#F4F5F8] mb-1.5">
            {items.length === 0 ? 'Your history is empty' : 'No matching records'}
          </h2>
          <p className="text-sm text-[#9CA3B4] max-w-md mx-auto mb-6">
            {items.length === 0
              ? 'Only real creations from your account appear here. Create a Minecraft thumbnail prompt to get started.'
              : 'Try clearing your search query or switching the status filter.'}
          </p>
          {items.length === 0 && (
            <button
              type="button"
              onClick={() => onNavigate('/generator')}
              className="px-5 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg cursor-pointer"
            >
              Open Thumbnail Studio
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const imgUrl = safeImageUrl(item.imageUrl);
            const dateStr = item.createdAt
              ? item.createdAt.toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : 'Saved';
            return (
              <article
                key={item.generationId}
                className="bg-[#11121A] border border-white/[0.08] rounded-xl p-4 flex flex-col sm:flex-row gap-4 sm:items-center"
              >
                <div className="w-full sm:w-44 aspect-video rounded-lg overflow-hidden bg-[#09090D] shrink-0">
                  <SafeImage
                    src={imgUrl}
                    alt={item.concept}
                    fallbackTitle={item.status === 'prompt_ready' ? 'Prompt Saved' : 'No Image'}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9CA3B4]">
                    <span className="capitalize font-medium text-[#D1D5E0]">
                      {item.status.replace('_', ' ')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.aspectRatio}</span>
                    <span aria-hidden="true">·</span>
                    <span>{RENDER_STYLE_LABELS[item.style] || item.style}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{dateStr}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#F4F5F8] truncate">
                    {item.concept}
                  </h3>
                  <p className="text-xs text-[#9CA3B4] line-clamp-2">{item.prompt}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectGeneration(item.generationId)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#F4F5F8] bg-white/[0.06] border border-white/[0.1] rounded-lg hover:bg-white/[0.1] cursor-pointer"
                    aria-label={`Open preview for ${item.concept}`}
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    View
                  </button>
                  {imgUrl && (
                    <button
                      type="button"
                      onClick={() => handleDownload(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#F4F5F8] bg-white/[0.06] border border-white/[0.1] rounded-lg hover:bg-white/[0.1] cursor-pointer"
                      aria-label={`Download ${item.concept}`}
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      Download
                    </button>
                  )}
                  {confirmDeleteId === item.generationId ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deletingId === item.generationId}
                        onClick={() => handleDelete(item)}
                        className="px-2.5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg cursor-pointer"
                      >
                        {deletingId === item.generationId ? 'Deleting...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-2 text-xs font-medium text-[#9CA3B4] hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.generationId)}
                      className="p-2 text-[#9CA3B4] hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                      aria-label={`Delete ${item.concept}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
