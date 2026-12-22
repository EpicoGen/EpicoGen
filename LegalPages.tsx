import type { PageRoute } from '../types/epicogen';

interface LegalPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function PrivacyPolicyPage({ onNavigate }: LegalPageProps) {
  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12 space-y-8">
      <div>
        <p className="text-xs font-medium text-[#A78BFA] mb-2">EPICOGEN Legal</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F5F8]">
          Privacy Policy
        </h1>
        <p className="text-xs text-[#7D8597] mt-2">
          Last updated: {new Date().getFullYear()} · Powered by EPICO · Created by EpicoPlaysYT
        </p>
      </div>

      <div className="space-y-6 text-sm text-[#D1D5E0] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#F4F5F8]">1. Information We Collect</h2>
          <p className="text-[#9CA3B4]">
            When you create an account with Google Sign-In or Email/Password authentication, EPICOGEN stores your display name, email address, optional YouTube channel name, optional profile image URL, studio settings, and your saved Minecraft thumbnail prompts/records in Firebase.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#F4F5F8]">2. Character Reference Images</h2>
          <p className="text-[#9CA3B4]">
            Uploaded Minecraft character skins and reference images are transmitted over HTTPS exclusively to the authenticated EPICOGEN backend proxy for prompt compilation and image generation. They are not shared with other users or stored in public galleries.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#F4F5F8]">3. API Security &amp; Data Isolation</h2>
          <p className="text-[#9CA3B4]">
            Google Gemini API keys remain strictly on the server backend and are never exposed in public browser bundles. Every private database read and write requires Firebase Authentication scoped strictly to your user ID.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#F4F5F8]">4. Deleting Your Data</h2>
          <p className="text-[#9CA3B4]">
            You may delete individual generation history records at any time from the Generation History or Preview pages. Deleting a record also removes any associated cloud storage file belonging to your account.
          </p>
        </section>
      </div>

      <div className="pt-4 border-t border-white/[0.08]">
        <button
          type="button"
          onClick={() => onNavigate('/terms')}
          className="text-sm font-medium text-[#A78BFA] hover:text-[#C4B5FD] cursor-pointer"
        >
          Read Terms &amp; Conditions →
        </button>
      </div>
    </div>
  );
}

export function TermsPage({ onNavigate }: LegalPageProps) {
  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12 space-y-8">
      <div>
        <p className="text-xs font-medium text-[#A78BFA] mb-2">EPICOGEN Legal</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F5F8]">
          Terms &amp; Conditions
        </h1>
        <p className="text-xs text-[#7D8597] mt-2">
          Last updated: {new Date().getFullYear()} · Powered by EPICO · Created by EpicoPlaysYT
        </p>
      </div>

      <div className="space-y-6 text-sm text-[#D1D5E0] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#F4F5F8]">1. Intended Use</h2>
          <p className="text-[#9CA3B4]">
            EPICOGEN is strictly specialized for creating Minecraft-themed YouTube thumbnails and related creative prompts. Users agree not to upload harmful, illegal, or non-Minecraft content intended to bypass studio safeguards.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#F4F5F8]">2. AI Quotas &amp; Availability</h2>
          <p className="text-[#9CA3B4]">
            Image generation depends on configured Google Gemini API availability, billing status, and rate limits. EPICOGEN does not guarantee unlimited free image generation and reports upstream quota or billing limitations transparently.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#F4F5F8]">3. Uploaded Character Rights</h2>
          <p className="text-[#9CA3B4]">
            You confirm that you have permission to use any Minecraft skins, artwork, or reference images you upload to the platform.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#F4F5F8]">4. Trademark Disclaimer</h2>
          <p className="text-[#9CA3B4]">
            EPICOGEN is powered by EPICO and independently developed by EpicoPlaysYT. It is not an official Minecraft product and is not approved by or associated with Mojang AB or Microsoft Corporation.
          </p>
        </section>
      </div>

      <div className="pt-4 border-t border-white/[0.08]">
        <button
          type="button"
          onClick={() => onNavigate('/privacy')}
          className="text-sm font-medium text-[#A78BFA] hover:text-[#C4B5FD] cursor-pointer"
        >
          Read Privacy Policy →
        </button>
      </div>
    </div>
  );
}
