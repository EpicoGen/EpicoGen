import { useState } from 'react';
import { CheckCircle2, Loader2, Server } from 'lucide-react';
import type { PageRoute } from '../types/epicogen';
import { fetchApiHealth } from '../lib/api';

interface HelpSupportPageProps {
  onNavigate: (route: PageRoute) => void;
}

const FAQS = [
  {
    q: 'Why does EPICOGEN block non-Minecraft concepts?',
    a: 'EPICOGEN is built strictly as a Minecraft thumbnail studio. Keeping requests inside Minecraft characters, mobs, biomes, builds, weapons, survival, and PvP preserves high-quality blocky 3D styling.',
  },
  {
    q: 'Can I host the entire website on InfinityFree?',
    a: 'The frontend builds into static HTML, CSS, and JavaScript that runs directly on InfinityFree (with the included .htaccess file). Because InfinityFree free hosting only supports PHP and static files—not Node.js servers—the AI API proxy must run on an external HTTPS Node.js or serverless host (such as Render, Railway, Cloud Run, or Vercel) with VITE_API_BASE_URL pointing to it.',
  },
  {
    q: 'Does EPICOGEN work on a strict ₹0 budget?',
    a: 'Yes. Concept analysis, creative questions, prompt engineering, and character reference analysis use only free-tier Gemini models (gemini-helium / gemini-3.5-flash-lite). Paid billing is never enabled. Because all Gemini API image-generation models require paid billing, image rendering is intentionally disabled with no fake or placeholder images returned.',
  },
  {
    q: 'What image formats work for character uploads?',
    a: 'PNG, JPG, JPEG, and WEBP up to 5 MB each, with up to 4 character reference images per generation request.',
  },
];

export function HelpSupportPage({ onNavigate }: HelpSupportPageProps) {
  const [checking, setChecking] = useState(false);
  const [healthResult, setHealthResult] = useState<{
    ok: boolean;
    budgetMode: string;
    geminiConfigured: boolean;
    firebaseAuthConfigured: boolean;
    textModel: string;
    availableFreeTextModels: string[];
    imageGenerationEnabled: boolean;
    imageModel: string;
    imageGenerationReason: string;
  } | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);

  const runHealthCheck = async () => {
    setChecking(true);
    setHealthError(null);
    setHealthResult(null);
    try {
      const data = await fetchApiHealth();
      setHealthResult(data);
    } catch {
      setHealthError(
        'Could not reach the backend API proxy. Confirm the Node server is running and VITE_API_BASE_URL is configured.',
      );
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12 space-y-12">
      <div>
        <p className="text-xs font-medium text-[#A78BFA] mb-2">
          Powered by EPICO · Created by EpicoPlaysYT
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F5F8]">
          Help &amp; Support
        </h1>
        <p className="text-sm sm:text-base text-[#9CA3B4] mt-2 leading-relaxed max-w-2xl">
          Setup guidance, hosting notes for InfinityFree, and live API connection checks for EPICOGEN.
        </p>
      </div>

      {/* Live Backend Check */}
      <section className="bg-[#11121A] border border-white/[0.08] rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Server className="w-5 h-5 text-[#60A5FA] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#F4F5F8]">
                Verify Backend Proxy Connection
              </h2>
              <p className="text-xs text-[#9CA3B4] mt-0.5">
                Tests whether the frontend can reach the secure server-side Gemini &amp; Firebase Auth verification proxy.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={checking}
            onClick={runHealthCheck}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white brand-gradient rounded-lg hover:opacity-95 disabled:opacity-60 whitespace-nowrap cursor-pointer shrink-0"
          >
            {checking && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
            Check Connection
          </button>
        </div>

        {healthError && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-xs text-red-200">
            {healthError}
          </div>
        )}

        {healthResult && (
          <div className="p-4 rounded-lg bg-[#09090D] border border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>API proxy reachable</span>
            </div>
            <div className="text-[#D1D5E0]">
              Firebase token verifier: {healthResult.firebaseAuthConfigured ? 'Configured' : 'Missing config'}
            </div>
            <div className="text-[#D1D5E0]">
              Budget mode: <span className="font-mono text-[#A78BFA]">{healthResult.budgetMode}</span>
            </div>
            <div className="text-[#D1D5E0]">
              Active free model: <span className="font-mono">{healthResult.textModel}</span>
            </div>
            <div className="text-[#9CA3B4] sm:col-span-2">
              Image generation: <span className="font-mono">{healthResult.imageModel}</span>
            </div>
          </div>
        )}
      </section>

      {/* InfinityFree Architecture Summary */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#F4F5F8]">
          InfinityFree Deployment Checklist
        </h2>
        <div className="bg-[#11121A] border border-white/[0.08] rounded-xl p-6 space-y-3 text-sm text-[#D1D5E0] leading-relaxed">
          <p>
            1. Host the secure <span className="font-mono text-xs text-[#A78BFA]">server.ts</span> proxy on a Node.js-compatible host (such as Cloud Run, Render, or Railway) with <span className="font-mono text-xs">GEMINI_API_KEY</span> and <span className="font-mono text-xs">ALLOWED_ORIGINS</span> set as environment variables.
          </p>
          <p>
            2. Set <span className="font-mono text-xs">VITE_API_BASE_URL</span> to your deployed HTTPS backend URL before running <span className="font-mono text-xs">npm run build</span>.
          </p>
          <p>
            3. Upload the generated <span className="font-mono text-xs">dist/</span> folder contents (including <span className="font-mono text-xs">.htaccess</span>) into your InfinityFree <span className="font-mono text-xs">htdocs/</span> directory via FTP or File Manager.
          </p>
          <p>
            4. Add your InfinityFree domain to Firebase Console under <strong>Authentication → Settings → Authorized domains</strong>, and enable <strong>Email/Password</strong> sign-in if you want email login alongside Google sign-in.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#F4F5F8]">Frequently Asked Questions</h2>
        <div className="divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
          {FAQS.map((item) => (
            <div key={item.q} className="py-5 space-y-2">
              <h3 className="font-display text-base font-bold text-[#F4F5F8]">{item.q}</h3>
              <p className="text-sm text-[#9CA3B4] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Creator Support Credit */}
      <section className="bg-[#11121A] border border-white/[0.08] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#F4F5F8]">Developer &amp; Creator Credit</h2>
          <p className="text-sm text-[#9CA3B4] mt-1">
            EPICOGEN is powered by EPICO and created/developed by EpicoPlaysYT.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/generator')}
          className="px-5 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 whitespace-nowrap cursor-pointer shrink-0"
        >
          Open Thumbnail Studio
        </button>
      </section>
    </div>
  );
}
