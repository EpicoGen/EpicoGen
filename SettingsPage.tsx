import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import type {
  AspectRatioOption,
  ImageFormatOption,
  PageRoute,
  RenderStyleOption,
  ResolutionOption,
} from '../types/epicogen';
import { useAuth } from '../context/AuthContext';
import { AuthGate } from '../components/AuthGate';
import { RENDER_STYLE_LABELS } from '../utils/minecraftStudio';

interface SettingsPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function SettingsPage({ onNavigate }: SettingsPageProps) {
  const { user, settings, authReady, updateSettingsData } = useAuth();
  const [defaultAspectRatio, setDefaultAspectRatio] = useState<AspectRatioOption>('16:9');
  const [defaultRenderStyle, setDefaultRenderStyle] = useState<RenderStyleOption>('cinematic-3d');
  const [defaultResolution, setDefaultResolution] = useState<ResolutionOption>('1K');
  const [preferredFormat, setPreferredFormat] = useState<ImageFormatOption>('png');
  const [includeTextPrompt, setIncludeTextPrompt] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setDefaultAspectRatio(settings.defaultAspectRatio);
      setDefaultRenderStyle(settings.defaultRenderStyle);
      setDefaultResolution(settings.defaultResolution);
      setPreferredFormat(settings.preferredFormat);
      setIncludeTextPrompt(settings.includeTextPrompt);
    }
  }, [settings]);

  if (!authReady) {
    return <div className="py-20 text-center text-sm text-[#9CA3B4]">Loading settings...</div>;
  }

  if (!user) {
    return (
      <AuthGate
        title="Sign in to edit Studio Settings"
        description="Your default render style, aspect ratio, and format preferences sync privately with your account."
        onNavigate={onNavigate}
      />
    );
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await updateSettingsData({
        defaultAspectRatio,
        defaultRenderStyle,
        defaultResolution,
        preferredFormat,
        includeTextPrompt,
      });
      setSaved(true);
    } catch {
      setError('Could not save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F4F5F8]">
          Studio Settings
        </h1>
        <p className="text-sm text-[#9CA3B4] mt-1">
          Configure defaults applied each time you launch the AI Thumbnail Generator.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-[#11121A] border border-white/[0.08] rounded-xl p-6 sm:p-8 space-y-5"
      >
        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-xs text-red-200" role="alert">
            {error}
          </div>
        )}
        {saved && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200 flex items-center gap-2" role="status">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Preferences saved to your account.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="set-aspect" className="block text-xs font-medium text-[#D1D5E0] mb-1.5">
              Default Aspect Ratio
            </label>
            <select
              id="set-aspect"
              value={defaultAspectRatio}
              onChange={(e) => setDefaultAspectRatio(e.target.value as AspectRatioOption)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="16:9">16:9 YouTube Thumbnail</option>
              <option value="4:3">4:3 Classic</option>
              <option value="1:1">1:1 Square</option>
            </select>
          </div>

          <div>
            <label htmlFor="set-style" className="block text-xs font-medium text-[#D1D5E0] mb-1.5">
              Default Render Style
            </label>
            <select
              id="set-style"
              value={defaultRenderStyle}
              onChange={(e) => setDefaultRenderStyle(e.target.value as RenderStyleOption)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] focus:outline-none focus:border-[#7C3AED]"
            >
              {(Object.keys(RENDER_STYLE_LABELS) as RenderStyleOption[]).map((key) => (
                <option key={key} value={key}>
                  {RENDER_STYLE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="set-res" className="block text-xs font-medium text-[#D1D5E0] mb-1.5">
              Target Resolution Tier
            </label>
            <select
              id="set-res"
              value={defaultResolution}
              onChange={(e) => setDefaultResolution(e.target.value as ResolutionOption)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="1K">1K (Standard / 1280×720 friendly)</option>
              <option value="2K">2K (High detail when model supports it)</option>
            </select>
          </div>

          <div>
            <label htmlFor="set-fmt" className="block text-xs font-medium text-[#D1D5E0] mb-1.5">
              Preferred Download Format
            </label>
            <select
              id="set-fmt"
              value={preferredFormat}
              onChange={(e) => setPreferredFormat(e.target.value as ImageFormatOption)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="png">PNG (Lossless)</option>
              <option value="jpeg">JPEG (Compact)</option>
              <option value="webp">WEBP (Modern)</option>
            </select>
          </div>
        </div>

        <label className="flex items-start gap-3 text-sm text-[#D1D5E0] pt-2 cursor-pointer">
          <input
            type="checkbox"
            checked={includeTextPrompt}
            onChange={(e) => setIncludeTextPrompt(e.target.checked)}
            className="mt-0.5 rounded border-white/20 bg-[#09090D] accent-[#7C3AED]"
          />
          <span>Default to including negative space or headline text cues inside compiled prompts</span>
        </label>

        <div className="pt-4 border-t border-white/[0.07]">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
