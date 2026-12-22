import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, Trash2 } from 'lucide-react';
import type { GenerationRecord, PageRoute } from '../types/epicogen';
import { useAuth } from '../context/AuthContext';
import { deleteGenerationRecord, getUserGeneration } from '../lib/firestoreService';
import { AuthGate } from '../components/AuthGate';
import { SafeImage } from '../components/SafeImage';
import {
  RENDER_STYLE_LABELS,
  safeImageUrl,
  sanitizeDownloadFilename,
} from '../utils/minecraftStudio';

interface PreviewPageProps {
  generationId: string | null;
  onNavigate: (route: PageRoute) => void;
}

export function PreviewPage({ generationId, onNavigate }: PreviewPageProps) {
  const { user, authReady } = useAuth();
  const [record, setRecord] = useState<GenerationRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!authReady || !user || !generationId) return;
    let active = true;
    setLoading(true);
    setError(null);
    getUserGeneration(user.uid, generationId)
      .then((item) => {
        if (active) setRecord(item);
      })
      .catch(() => {
        if (active) setError('Could not load this generation record.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user, generationId]);

  if (!authReady) {
    return <div className="py-20 text-center text-sm text-[#9CA3B4]">Loading preview...</div>;
  }

  if (!user) {
    return (
      <AuthGate
        title="Sign in to preview this thumbnail"
        description="Generation previews are private to the owning EPICOGEN account."
        onNavigate={onNavigate}
      />
    );
  }

  if (!generationId) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-sm text-[#9CA3B4]">No generation selected.</p>
        <button
          type="button"
          onClick={() => onNavigate('/history')}
          className="px-4 py-2 text-sm font-medium text-[#A78BFA] hover:underline cursor-pointer"
        >
          Back to History
        </button>
      </div>
    );
  }

  if (loading) {
    return <div className="py-20 text-center text-sm text-[#9CA3B4]">Loading record...</div>;
  }

  if (!record) {
    return (
      <div className="py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#F4F5F8]">Record not found</h1>
        <p className="text-sm text-[#9CA3B4]">{error || 'This thumbnail entry may have been deleted.'}</p>
        <button
          type="button"
          onClick={() => onNavigate('/history')}
          className="px-5 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg cursor-pointer"
        >
          Back to History
        </button>
      </div>
    );
  }

  const imgUrl = safeImageUrl(record.imageUrl);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(record.prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Could not copy prompt.');
    }
  };

  const handleDownload = async () => {
    if (!imgUrl) return;
    setError(null);
    try {
      const res = await fetch(imgUrl);
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = sanitizeDownloadFilename(record.concept, blob.type || record.mimeType);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objUrl);
    } catch {
      setError('Failed to download the image file.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteGenerationRecord(user.uid, record.generationId, record.storagePath);
      onNavigate('/history');
    } catch {
      setError('Could not delete record.');
    }
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => onNavigate('/history')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3B4] hover:text-white cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        Back to History
      </button>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/25 text-xs text-red-200" role="alert">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-[#11121A] border border-white/[0.08]">
            <SafeImage
              src={imgUrl}
              alt={record.concept}
              fallbackTitle={
                record.status === 'prompt_ready'
                  ? 'Prompt Saved · No Image Rendered Yet'
                  : 'Image Unavailable'
              }
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {imgUrl && (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download Thumbnail
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#F4F5F8] bg-white/[0.06] border border-white/[0.1] rounded-lg hover:bg-white/[0.1] cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Prompt Copied' : 'Copy Prompt'}
            </button>

            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg cursor-pointer"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 py-2.5 text-sm text-[#9CA3B4] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#9CA3B4] hover:text-red-300 hover:bg-red-500/10 rounded-lg cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                Delete
              </button>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 bg-[#11121A] border border-white/[0.08] rounded-xl p-6 space-y-4">
          <div className="text-xs text-[#9CA3B4]">
            <span className="capitalize text-[#A78BFA] font-medium">
              {record.status.replace('_', ' ')}
            </span>
            <span className="mx-1.5">·</span>
            <span className="font-mono tabular-nums">{record.aspectRatio}</span>
          </div>
          <h1 className="font-display text-xl font-bold text-[#F4F5F8]">{record.concept}</h1>
          <dl className="space-y-3 text-xs pt-3 border-t border-white/[0.07]">
            <div>
              <dt className="text-[#7D8597] mb-1">Style</dt>
              <dd className="text-[#D1D5E0]">{RENDER_STYLE_LABELS[record.style] || record.style}</dd>
            </div>
            <div>
              <dt className="text-[#7D8597] mb-1">Character References Attached</dt>
              <dd className="text-[#D1D5E0] font-mono tabular-nums">{record.referenceCount}</dd>
            </div>
            {record.errorMessage && (
              <div>
                <dt className="text-amber-300 mb-1">Status Note</dt>
                <dd className="text-amber-200/90 leading-relaxed">{record.errorMessage}</dd>
              </div>
            )}
            <div>
              <dt className="text-[#7D8597] mb-1">Compiled Prompt</dt>
              <dd className="text-[#D1D5E0] leading-relaxed whitespace-pre-wrap">
                {record.prompt}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
