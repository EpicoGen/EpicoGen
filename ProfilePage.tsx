import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, LogOut } from 'lucide-react';
import type { PageRoute } from '../types/epicogen';
import { useAuth } from '../context/AuthContext';
import { AuthGate } from '../components/AuthGate';

interface ProfilePageProps {
  onNavigate: (route: PageRoute) => void;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { user, profile, authReady, updateProfileData, logout } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [channelName, setChannelName] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setChannelName(profile.channelName || '');
      setPhotoURL(profile.photoURL || '');
    } else if (user) {
      setDisplayName(user.displayName || '');
      setPhotoURL(user.photoURL || '');
    }
  }, [profile, user]);

  if (!authReady) {
    return <div className="py-20 text-center text-sm text-[#9CA3B4]">Loading profile...</div>;
  }

  if (!user) {
    return (
      <AuthGate
        title="Sign in to view your Profile"
        description="Manage your EPICOGEN creator name, channel label, and account settings."
        onNavigate={onNavigate}
      />
    );
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    const trimmedName = displayName.trim();
    if (trimmedName.length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    const trimmedPhoto = photoURL.trim();
    if (trimmedPhoto && !trimmedPhoto.startsWith('https://')) {
      setError('Profile image URL must start with https://');
      return;
    }

    setSaving(true);
    try {
      await updateProfileData({
        displayName: trimmedName,
        channelName: channelName.trim(),
        photoURL: trimmedPhoto,
      });
      setSaved(true);
    } catch {
      setError('Could not save profile changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F4F5F8]">
          Creator Profile
        </h1>
        <p className="text-sm text-[#9CA3B4] mt-1">
          Your profile is private to your account and never exposed publicly.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-[#11121A] border border-white/[0.08] rounded-xl p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-4 pb-5 border-b border-white/[0.07]">
          {photoURL && photoURL.startsWith('https://') ? (
            <img
              src={photoURL}
              alt={displayName || 'Creator avatar'}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border border-white/[0.14]"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center font-display text-xl font-bold text-[#C4B5FD]">
              {(displayName || user.email || 'C').slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="font-semibold text-[#F4F5F8] truncate">
              {displayName || user.displayName || 'Minecraft Creator'}
            </div>
            <div className="text-xs text-[#9CA3B4] truncate">{user.email}</div>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-xs text-red-200" role="alert">
            {error}
          </div>
        )}
        {saved && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200 flex items-center gap-2" role="status">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Profile updated successfully.
          </div>
        )}

        <div>
          <label htmlFor="prof-name" className="block text-xs font-medium text-[#D1D5E0] mb-1.5">
            Display Name
          </label>
          <input
            id="prof-name"
            type="text"
            maxLength={80}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] focus:outline-none focus:border-[#7C3AED]"
          />
        </div>

        <div>
          <label htmlFor="prof-channel" className="block text-xs font-medium text-[#D1D5E0] mb-1.5">
            YouTube Channel Name (optional)
          </label>
          <input
            id="prof-channel"
            type="text"
            maxLength={80}
            value={channelName}
            onChange={(e) => setChannelName(e.target.value)}
            placeholder="e.g. EpicoPlaysYT"
            className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED]"
          />
        </div>

        <div>
          <label htmlFor="prof-photo" className="block text-xs font-medium text-[#D1D5E0] mb-1.5">
            Profile Image URL (HTTPS, optional)
          </label>
          <input
            id="prof-photo"
            type="url"
            maxLength={500}
            value={photoURL}
            onChange={(e) => setPhotoURL(e.target.value)}
            placeholder="https://..."
            className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/[0.07] text-xs">
          <div>
            <span className="text-[#7D8597]">Email Address</span>
            <p className="text-[#D1D5E0] mt-0.5 truncate">{user.email}</p>
          </div>
          <div>
            <span className="text-[#7D8597]">Account ID</span>
            <p className="text-[#D1D5E0] font-mono mt-0.5 truncate">{user.uid}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            Save Profile
          </button>

          <button
            type="button"
            onClick={async () => {
              await logout();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#9CA3B4] hover:text-red-300 hover:bg-red-500/10 rounded-lg cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Log Out
          </button>
        </div>
      </form>
    </div>
  );
}
