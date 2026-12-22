import { ArrowRight, Check, Layers, Shield, Sliders, Upload } from 'lucide-react';
import type { PageRoute } from '../types/epicogen';
import { SafeImage } from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';

interface LandingPageProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

const STYLE_DIRECTIONS = [
  {
    id: 'survival',
    title: 'Hardcore Survival & Bastions',
    meta: '16:9 · Atmospheric Twilight · Style Reference',
    description: 'High-contrast torchlight against violet obsidian portals and dense spruce biomes built for 100 Days storytelling.',
    image: '/src/assets/images/style_hardcore_survival_1797868285996.jpg',
    span: 'lg:col-span-2',
  },
  {
    id: 'pvp',
    title: 'PvP Combat Arenas',
    meta: '16:9 · Low-Angle Action · Style Reference',
    description: 'Dynamic enchanted weapon trails, flying sparks, and clean foreground separation inside colosseum builds.',
    image: '/src/assets/images/style_pvp_arena_1797868287596.jpg',
    span: 'lg:col-span-1',
  },
  {
    id: 'boss',
    title: 'Ancient City Boss Encounters',
    meta: '16:9 · Deep Dark Mood · Style Reference',
    description: 'Sculk illumination and colossal mob silhouettes framing your player avatar with crisp depth and tension.',
    image: '/src/assets/images/style_mob_boss_1797868288935.jpg',
    span: 'lg:col-span-1',
  },
  {
    id: 'megabuild',
    title: 'Megabuild Aerial Reveals',
    meta: '16:9 · Wide Perspective · Style Reference',
    description: 'Sweeping mountain-peak castles glowing with warm lantern interiors above volumetric cloud seas.',
    image: '/src/assets/images/style_megabuild_citadel_1797868288640.jpg',
    span: 'lg:col-span-2',
  },
];

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Describe Your Minecraft Concept',
    detail: 'Start with a survival moment, PvP duel, boss battle, build showcase, or challenge video idea.',
  },
  {
    number: '02',
    title: 'Upload Your Character Skin or References',
    detail: 'Attach up to 4 PNG, JPG, JPEG, or WEBP images so your player identity, armor, and palette stay consistent.',
  },
  {
    number: '03',
    title: 'Answer Smart Creative Questions',
    detail: 'AI spots missing scene details—action, camera angle, biome, mood, background, or headline space—and skips what you already answered.',
  },
  {
    number: '04',
    title: 'Review Prompt, Generate & Download',
    detail: 'Inspect the compiled 3D scene summary, send it to the secure Gemini proxy, refine anytime, and download in YouTube 16:9 format.',
  },
];

const SUPPORTED_SUBJECTS = [
  'Player characters & custom skins',
  'Mobs, bosses & custom creatures',
  'Overworld, Nether, End & Deep Dark biomes',
  'Megabuilds, bases & redstone structures',
  'Enchanted weapons, armor & tools',
  'Survival, Hardcore & 100 Days scenes',
  'PvP, BedWars & SMP combat moments',
  'YouTube-ready 16:9 thumbnail framing',
];

export function LandingPage({ onNavigate }: LandingPageProps) {
  const { user } = useAuth();

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-12 lg:pt-20 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-[#A78BFA] mb-4">
              Powered by EPICO · Created by EpicoPlaysYT
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.06] text-[#F4F5F8] mb-5">
              Create Beyond <span className="brand-gradient-text">Imagination.</span>
            </h1>
            <p className="text-base sm:text-[1.0625rem] text-[#9CA3B4] leading-relaxed mb-8 max-w-xl">
              EPICOGEN is a Minecraft-specialized AI thumbnail studio. Upload your character skin, answer guided creative questions, and compose cinematic 3D YouTube thumbnails built strictly for Minecraft creators.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate(user ? '/generator' : '/signup')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
              >
                {user ? 'Create New Thumbnail' : 'Start Creating'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/', 'workflow')}
                className="inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-[#D1D5E0] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                See Workflow
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 flex">
            <div className="relative w-full rounded-xl overflow-hidden border border-white/[0.09] bg-[#11121A] min-h-[260px] lg:min-h-[420px]">
              <SafeImage
                src="/src/assets/images/hero_minecraft_scene_1797868287935.jpg"
                alt="Cinematic 3D Minecraft style reference showing an armored player overlooking a glowing obsidian portal citadel"
                fallbackTitle="EPICOGEN Cinematic 3D Minecraft Style"
                className="w-full h-full object-cover lg:h-full"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 sm:p-6">
                <p className="text-[11px] sm:text-xs text-[#D1D5E0] font-medium">
                  Style Reference · 16:9 YouTube Composition
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width Studio Specs Row */}
        <div className="mt-12 pt-8 border-t border-white/[0.07] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="font-mono text-xl font-medium text-[#F4F5F8] tabular-nums">1280×720</div>
            <div className="text-xs text-[#9CA3B4] mt-1">Target YouTube 16:9 framing</div>
          </div>
          <div>
            <div className="font-mono text-xl font-medium text-[#F4F5F8] tabular-nums">Up to 4</div>
            <div className="text-xs text-[#9CA3B4] mt-1">Character skin references per scene</div>
          </div>
          <div>
            <div className="font-mono text-xl font-medium text-[#F4F5F8]">PNG · JPG · WEBP</div>
            <div className="text-xs text-[#9CA3B4] mt-1">Supported character uploads (max 5 MB)</div>
          </div>
          <div>
            <div className="font-mono text-xl font-medium text-[#F4F5F8]">Minecraft Only</div>
            <div className="text-xs text-[#9CA3B4] mt-1">Strictly focused creative direction</div>
          </div>
        </div>
      </section>

      {/* Guided Workflow Section */}
      <section id="workflow" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24 border-t border-white/[0.06]">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F5F8] mb-3">
            A guided thumbnail workflow, not a blank prompt box
          </h2>
          <p className="text-sm sm:text-base text-[#9CA3B4] leading-relaxed">
            Turn rough video titles into structured, character-faithful 3D Minecraft scenes in four focused stages.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {WORKFLOW_STEPS.map((step) => (
            <div key={step.number} className="border-t border-white/[0.12] pt-5 flex flex-col">
              <span className="font-mono text-xs text-[#60A5FA] tabular-nums mb-3">{step.number}</span>
              <h3 className="font-display text-lg font-bold text-[#F4F5F8] mb-2">{step.title}</h3>
              <p className="text-sm text-[#9CA3B4] leading-relaxed">{step.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-10 border-t border-white/[0.06] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <h3 className="font-display text-xl font-bold text-[#F4F5F8] mb-2">
              Strictly specialized for Minecraft
            </h3>
            <p className="text-sm text-[#9CA3B4] leading-relaxed">
              EPICOGEN rejects unrelated generic photography requests so prompts and generations stay authentic to blocky Minecraft visuals.
            </p>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
            {SUPPORTED_SUBJECTS.map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-sm text-[#D1D5E0]">
                <Check className="w-4 h-4 text-[#A78BFA] shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Style Direction Showcase */}
      <section id="showcase" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24 border-t border-white/[0.06]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F5F8] mb-3">
              Built for cinematic Minecraft visual direction
            </h2>
            <p className="text-sm sm:text-base text-[#9CA3B4] leading-relaxed">
              Reference aesthetics illustrating the lighting, depth, and block geometry EPICOGEN targets. These are curated studio style references, not user generation history.
            </p>
          </div>
          <span className="text-xs text-[#7D8597] whitespace-nowrap">
            Curated style references · Not mock history
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {STYLE_DIRECTIONS.map((item) => (
            <article
              key={item.id}
              className={`${item.span} group rounded-xl overflow-hidden bg-[#11121A] border border-white/[0.08] flex flex-col`}
            >
              <div className="aspect-video w-full overflow-hidden bg-[#0D0E15]">
                <SafeImage
                  src={item.image}
                  alt={`${item.title} Minecraft visual style reference`}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <p className="text-xs text-[#9CA3B4] mb-2">{item.meta}</p>
                <h3 className="font-display text-xl font-bold text-[#F4F5F8] mb-2">{item.title}</h3>
                <p className="text-sm text-[#9CA3B4] leading-relaxed">{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Architecture & Security Trust Strip */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 border-t border-white/[0.06]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2.5">
            <Upload className="w-5 h-5 text-[#60A5FA]" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#F4F5F8]">Character Reference Binding</h3>
            <p className="text-sm text-[#9CA3B4] leading-relaxed">
              Uploaded skins stay bound to each generation request with preview, replace, and remove controls before prompting.
            </p>
          </div>
          <div className="space-y-2.5">
            <Sliders className="w-5 h-5 text-[#A78BFA]" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#F4F5F8]">Real API-Powered Pipeline</h3>
            <p className="text-sm text-[#9CA3B4] leading-relaxed">
              Concept analysis and prompt compilation run live through Google Gemini on the server. When image quotas or billing are absent, EPICOGEN reports it honestly instead of showing fake results.
            </p>
          </div>
          <div className="space-y-2.5">
            <Shield className="w-5 h-5 text-[#60A5FA]" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#F4F5F8]">Private Firebase Accounts</h3>
            <p className="text-sm text-[#9CA3B4] leading-relaxed">
              Authentication isolates every profile, settings preference, and generation history item strictly to the owning account with verified backend tokens.
            </p>
          </div>
        </div>
      </section>

      {/* Creator Recognition / About Section */}
      <section id="about" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24 border-t border-white/[0.06]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium text-[#A78BFA]">About the Studio</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F5F8]">
              Crafted for Minecraft creators by EpicoPlaysYT
            </h2>
            <p className="text-sm sm:text-base text-[#9CA3B4] leading-relaxed max-w-2xl">
              EPICOGEN is independently created and engineered under the EPICO brand to give Minecraft YouTubers, SMP storytellers, and survival builders a dedicated workflow for cinematic thumbnails without fighting generic image generators.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#D1D5E0]">
              <Layers className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
              <span>Powered by EPICO</span>
              <span aria-hidden="true" className="text-[#52586A]">·</span>
              <span>Developed by EpicoPlaysYT</span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#11121A] border border-white/[0.08] rounded-xl p-7 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#F4F5F8]">
              Ready for InfinityFree Static Hosting
            </h3>
            <p className="text-sm text-[#9CA3B4] leading-relaxed">
              The EPICOGEN frontend compiles to static HTML, CSS, and JavaScript compatible with InfinityFree (including Apache routing via <span className="font-mono text-xs text-[#D1D5E0]">.htaccess</span>). Because InfinityFree free hosting runs PHP/static files only and not Node.js, AI API calls connect securely to an external HTTPS serverless backend proxy.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/help')}
              className="text-sm font-medium text-[#A78BFA] hover:text-[#C4B5FD] inline-flex items-center gap-1.5 cursor-pointer"
            >
              Read deployment guide
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Conversion Section */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-8">
        <div className="bg-[#11121A] border border-white/[0.08] rounded-xl px-6 py-12 sm:px-12 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F5F8] mb-3">
            Start crafting your next Minecraft thumbnail
          </h2>
          <p className="text-sm sm:text-base text-[#9CA3B4] max-w-xl mx-auto mb-7">
            Sign in with Google or create an account to upload character references, plan scenes with AI guidance, and track your thumbnail projects.
          </p>
          <button
            type="button"
            onClick={() => onNavigate(user ? '/generator' : '/signup')}
            className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            {user ? 'Open Thumbnail Studio' : 'Create Free Account'}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
