import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
  Wand2,
} from 'lucide-react';
import type {
  AspectRatioOption,
  CreativeQuestion,
  PageRoute,
  ReferenceImageItem,
  RenderStyleOption,
} from '../types/epicogen';
import { useAuth } from '../context/AuthContext';
import { AuthGate } from '../components/AuthGate';
import {
  analyzeCharacterApi,
  analyzeConceptApi,
  buildPromptApi,
  generateThumbnailApi,
  StudioApiError,
} from '../lib/api';
import {
  createGenerationRecord,
  logGenerationRequest,
  uploadGeneratedImageToStorage,
} from '../lib/firestoreService';
import {
  checkConceptMinecraftRelevance,
  compileThumbnailPrompt,
  formatBytes,
  MAX_REFERENCE_FILES,
  RENDER_STYLE_LABELS,
  sanitizeDownloadFilename,
  validateReferenceFile,
} from '../utils/minecraftStudio';

interface GeneratorPageProps {
  onNavigate: (route: PageRoute) => void;
  onSelectGeneration: (id: string) => void;
}

const DEFAULT_GUIDED_QUESTIONS: CreativeQuestion[] = [
  {
    id: 'character_action',
    question: 'What should the main Minecraft character be doing?',
    placeholder: 'e.g., Lunging forward wielding an enchanted diamond sword',
    suggestions: ['Holding an enchanted sword', 'Blocking with a shield', 'Standing heroically on a cliff'],
  },
  {
    id: 'environment',
    question: 'Which Minecraft biome or environment should appear?',
    placeholder: 'e.g., Deep Dark Ancient City with glowing sculk veins',
    suggestions: ['Nether Fortress', 'Ancient City', 'Snowy mountain peaks'],
  },
  {
    id: 'other_characters',
    question: 'Should other Minecraft mobs or players be included?',
    placeholder: 'e.g., The Warden rising behind pillars in fog',
    suggestions: ['Warden boss silhouette', 'Ender Dragon overhead', 'Just my solo character'],
  },
  {
    id: 'camera_angle',
    question: 'What camera angle works best for this thumbnail?',
    placeholder: 'e.g., Low-angle heroic close-up with depth of field',
    suggestions: ['Low-angle heroic shot', 'Over-the-shoulder action', 'Sweeping aerial wide shot'],
  },
  {
    id: 'mood',
    question: 'What mood, lighting, and atmosphere should the scene have?',
    placeholder: 'e.g., Tense twilight violet sky with warm torch rim light',
    suggestions: ['Electric blue & violet dusk', 'Fiery orange & dark smoke', 'Bright heroic sunrise'],
  },
  {
    id: 'background',
    question: 'What key landmark or detail should appear in the background?',
    placeholder: 'e.g., Giant glowing Nether portal on obsidian cliffs',
    suggestions: ['Massive glowing portal', 'Medieval castle megabuild', 'Collapsing cavern pillars'],
  },
];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function GeneratorPage({ onNavigate, onSelectGeneration }: GeneratorPageProps) {
  const { user, settings, authReady, getIdToken } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const replaceTargetIdRef = useRef<string | null>(null);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [concept, setConcept] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatioOption>('16:9');
  const [renderStyle, setRenderStyle] = useState<RenderStyleOption>('cinematic-3d');
  const [includeTextPrompt, setIncludeTextPrompt] = useState(false);

  const [references, setReferences] = useState<ReferenceImageItem[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [detectedTheme, setDetectedTheme] = useState('');
  const [questions, setQuestions] = useState<CreativeQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const [compiledPrompt, setCompiledPrompt] = useState('');
  const [answersSummary, setAnswersSummary] = useState('');
  const [promptSource, setPromptSource] = useState<'ai' | 'structured' | null>(null);
  const [characterAnalysis, setCharacterAnalysis] = useState('');
  const [analyzingCharacter, setAnalyzingCharacter] = useState(false);

  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [generatedDataUrl, setGeneratedDataUrl] = useState<string | null>(null);
  const [generatedMimeType, setGeneratedMimeType] = useState<string>('image/png');
  const [savedGenerationId, setSavedGenerationId] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setAspectRatio(settings.defaultAspectRatio);
      setRenderStyle(settings.defaultRenderStyle);
      setIncludeTextPrompt(settings.includeTextPrompt);
    }
  }, [settings]);

  useEffect(() => {
    return () => {
      references.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    };
  }, [references]);

  if (!authReady) {
    return <div className="py-20 text-center text-sm text-[#9CA3B4]">Loading studio...</div>;
  }

  if (!user) {
    return (
      <AuthGate
        title="Sign in to create Minecraft thumbnails"
        description="EPICOGEN requires a free account to analyze your Minecraft concepts, bind character reference images, and save your thumbnail projects."
        onNavigate={onNavigate}
      />
    );
  }

  const handleAddFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!files.length) return;

    const remainingSlots = MAX_REFERENCE_FILES - references.length;
    if (remainingSlots <= 0) {
      setUploadError(`You can attach up to ${MAX_REFERENCE_FILES} character reference images.`);
      return;
    }

    const added: ReferenceImageItem[] = [];
    for (const file of files.slice(0, remainingSlots)) {
      const check = validateReferenceFile({
        name: file.name,
        type: file.type,
        size: file.size,
      });
      if (!check.valid) {
        setUploadError(check.error || 'Invalid file.');
        continue;
      }
      try {
        const base64 = await fileToBase64(file);
        added.push({
          id: makeId('ref'),
          file,
          name: file.name,
          mimeType: file.type || 'image/png',
          size: file.size,
          previewUrl: URL.createObjectURL(file),
          base64,
        });
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Could not read image.');
      }
    }

    if (added.length > 0) {
      setReferences((prev) => [...prev, ...added]);
    }
  };

  const handleReplaceFile = async (e: ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    const targetId = replaceTargetIdRef.current;
    e.target.value = '';
    replaceTargetIdRef.current = null;
    if (!file || !targetId) return;

    const check = validateReferenceFile({ name: file.name, type: file.type, size: file.size });
    if (!check.valid) {
      setUploadError(check.error || 'Invalid replacement file.');
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      const previewUrl = URL.createObjectURL(file);
      setReferences((prev) =>
        prev.map((item) => {
          if (item.id !== targetId) return item;
          URL.revokeObjectURL(item.previewUrl);
          return {
            id: item.id,
            file,
            name: file.name,
            mimeType: file.type || 'image/png',
            size: file.size,
            previewUrl,
            base64,
          };
        }),
      );
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not replace image.');
    }
  };

  const handleRemoveRef = (id: string) => {
    setReferences((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
    setCharacterAnalysis('');
  };

  const handleAnalyzeCharacter = async () => {
    if (references.length === 0) return;
    setErrorBanner(null);
    setStatusNotice(null);
    setAnalyzingCharacter(true);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Session expired. Please sign in again.');
      const res = await analyzeCharacterApi(token, {
        references: references.map((r) => ({ mimeType: r.mimeType, data: r.base64 })),
      });
      setCharacterAnalysis(res.analysis);
      setStatusNotice(`Character reference analyzed with free-tier ${res.model}. Details will be included in your prompt.`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not analyze character image.');
    } finally {
      setAnalyzingCharacter(false);
    }
  };

  const handleAnalyzeConcept = async () => {
    setErrorBanner(null);
    setStatusNotice(null);

    const relevance = checkConceptMinecraftRelevance(concept);
    if (concept.trim().length < 3) {
      setErrorBanner('Enter a Minecraft thumbnail concept before continuing.');
      return;
    }

    setBusyMessage('Analyzing your Minecraft concept with AI...');
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Session expired. Please sign in again.');

      const result = await analyzeConceptApi(token, {
        concept: concept.trim(),
        referenceCount: references.length,
      });

      if (!result.isMinecraft) {
        setErrorBanner(
          result.rejectionReason ||
            'EPICOGEN strictly specializes in Minecraft thumbnails. Describe a Minecraft character, mob, biome, build, or challenge.',
        );
        return;
      }

      setDetectedTheme(result.detectedTheme || 'Minecraft Thumbnail');
      const nextQuestions =
        result.questions.length > 0 ? result.questions : DEFAULT_GUIDED_QUESTIONS.slice(0, 4);
      setQuestions(nextQuestions);
      setStep(2);
    } catch (err) {
      if (!relevance.allowed) {
        setErrorBanner(relevance.reason || 'Please describe a Minecraft-related thumbnail idea.');
        return;
      }
      if (err instanceof StudioApiError && (err.code === 'GEMINI_KEY_MISSING' || err.status === 503)) {
        setStatusNotice(
          'Live AI question analysis is not active until GEMINI_API_KEY is configured on the server. Using standard Minecraft creative direction questions so you can finish preparing your prompt.',
        );
        setDetectedTheme('Minecraft Thumbnail (Standard Questionnaire)');
        setQuestions(DEFAULT_GUIDED_QUESTIONS);
        setStep(2);
      } else {
        setErrorBanner(err instanceof Error ? err.message : 'Could not analyze concept.');
      }
    } finally {
      setBusyMessage(null);
    }
  };

  const handlePreparePrompt = async () => {
    setErrorBanner(null);
    setStatusNotice(null);
    setBusyMessage('Preparing your detailed 3D Minecraft generation prompt...');

    const localCompiled = compileThumbnailPrompt({
      concept,
      style: renderStyle,
      aspectRatio,
      questions,
      answers,
      referenceCount: references.length,
      includeTextPrompt,
      characterAnalysis,
    });

    try {
      const token = await getIdToken();
      if (!token) throw new Error('Session expired. Please sign in again.');

      const result = await buildPromptApi(token, {
        concept: concept.trim(),
        style: renderStyle,
        aspectRatio,
        referenceCount: references.length,
        answersSummary: localCompiled.answersSummary,
        characterAnalysis,
        includeTextPrompt,
      });

      setCompiledPrompt(result.prompt);
      setAnswersSummary(localCompiled.answersSummary);
      setPromptSource('ai');
      setStep(3);
    } catch {
      setCompiledPrompt(localCompiled.prompt);
      setAnswersSummary(localCompiled.answersSummary);
      setPromptSource('structured');
      setStatusNotice(
        'Prompt compiled using the structured Minecraft template. You can edit any detail below before generating.',
      );
      setStep(3);
    } finally {
      setBusyMessage(null);
    }
  };

  const handleGenerateImage = async () => {
    setErrorBanner(null);
    setStatusNotice(null);
    setGeneratedDataUrl(null);
    setSavedGenerationId(null);

    if (compiledPrompt.trim().length < 10) {
      setErrorBanner('Your generation prompt must be at least 10 characters.');
      return;
    }

    setStep(4);
    setBusyMessage('Submitting authenticated request to Google Gemini image engine...');
    const generationId = makeId('gen');
    const requestId = makeId('req');

    try {
      const token = await getIdToken();
      if (!token) throw new Error('Session expired. Please sign in again.');

      const result = await generateThumbnailApi(token, {
        prompt: compiledPrompt.trim(),
        aspectRatio,
        references: references.map((r) => ({ mimeType: r.mimeType, data: r.base64 })),
      });

      const dataUrl = `data:${result.mimeType};base64,${result.imageData}`;
      setGeneratedDataUrl(dataUrl);
      setGeneratedMimeType(result.mimeType);

      let uploadedUrl = '';
      let storagePath = '';
      try {
        const uploaded = await uploadGeneratedImageToStorage({
          userId: user.uid,
          generationId,
          base64Data: result.imageData,
          mimeType: result.mimeType,
        });
        uploadedUrl = uploaded.imageUrl;
        storagePath = uploaded.storagePath;
      } catch {
        setStatusNotice(
          'Thumbnail generated successfully and ready to download below. Cloud Storage save skipped—enable Firebase Storage rules in Firebase Console if you want thumbnails synced across devices.',
        );
      }

      await createGenerationRecord({
        userId: user.uid,
        generationId,
        concept,
        prompt: compiledPrompt,
        answersSummary,
        style: renderStyle,
        aspectRatio,
        imageUrl: uploadedUrl,
        storagePath,
        mimeType: result.mimeType,
        status: uploadedUrl ? 'completed' : 'prompt_ready',
        errorMessage: '',
        referenceCount: references.length,
      });

      await logGenerationRequest({
        requestId,
        userId: user.uid,
        status: 'completed',
        model: result.model,
      });

      setSavedGenerationId(generationId);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Thumbnail generation failed.';
      const isFreeTierDisabled =
        err instanceof StudioApiError &&
        (err.code === 'FREE_IMAGE_GEN_UNAVAILABLE' ||
          err.code === 'QUOTA_OR_BILLING_REQUIRED' ||
          err.code === 'GEMINI_KEY_MISSING' ||
          err.code === 'API_KEY_INVALID');

      setErrorBanner(message);

      // Save the user's prepared prompt honestly in Firestore history (no fake image!)
      try {
        await createGenerationRecord({
          userId: user.uid,
          generationId,
          concept,
          prompt: compiledPrompt,
          answersSummary,
          style: renderStyle,
          aspectRatio,
          imageUrl: '',
          storagePath: '',
          mimeType: 'image/png',
          status: isFreeTierDisabled ? 'prompt_ready' : 'failed',
          errorMessage: message.slice(0, 480),
          referenceCount: references.length,
        });
        await logGenerationRequest({
          requestId,
          userId: user.uid,
          status: isFreeTierDisabled ? 'requires_billing' : 'failed',
          model: (err instanceof StudioApiError && err.model) || 'disabled',
        });
        setSavedGenerationId(generationId);
        setStatusNotice(
          'Your Minecraft concept and compiled prompt have been saved to Generation History so nothing is lost.',
        );
      } catch {
        // Ignore secondary logging error
      }
    } finally {
      setBusyMessage(null);
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(compiledPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorBanner('Could not copy to clipboard. Select the prompt text and copy manually.');
    }
  };

  const handleDownloadImage = () => {
    if (!generatedDataUrl) return;
    try {
      const a = document.createElement('a');
      a.href = generatedDataUrl;
      a.download = sanitizeDownloadFilename(concept, generatedMimeType);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      setErrorBanner('Download failed. Try right-clicking the thumbnail and saving manually.');
    }
  };

  const stepLabels = [
    { num: 1, title: 'Concept & Skin' },
    { num: 2, title: 'Creative Questions' },
    { num: 3, title: 'Prompt & Summary' },
    { num: 4, title: 'Generate Result' },
  ] as const;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-xs font-medium text-[#A78BFA] mb-1">
          Minecraft-Specialized Studio · Powered by EPICO
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F4F5F8]">
          AI Thumbnail Generator
        </h1>
        <p className="text-sm text-[#9CA3B4] mt-1.5 max-w-2xl">
          Follow the guided workflow to pair your Minecraft character references with cinematic 3D composition details.
        </p>
      </div>

      {/* Stepper */}
      <nav
        aria-label="Creation steps"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 border-b border-white/[0.08] pb-5"
      >
        {stepLabels.map((s) => {
          const active = step === s.num;
          const done = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              disabled={s.num > step && !compiledPrompt && s.num !== 1}
              onClick={() => {
                if (s.num < step) setStep(s.num);
              }}
              className={`text-left px-3 py-2 rounded-lg transition-colors flex items-center gap-2.5 ${
                active
                  ? 'bg-[#7C3AED]/18 text-[#F4F5F8] border border-[#7C3AED]/35'
                  : done
                    ? 'text-[#D1D5E0] hover:bg-white/[0.04] border border-transparent cursor-pointer'
                    : 'text-[#6B7280] border border-transparent cursor-default'
              }`}
            >
              <span className="font-mono text-xs tabular-nums shrink-0">
                {done ? '✓' : `0${s.num}`}
              </span>
              <span className="text-xs font-medium truncate">{s.title}</span>
            </button>
          );
        })}
      </nav>

      {/* Banners */}
      {errorBanner && (
        <div
          className="p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-sm text-red-200 flex items-start gap-3"
          role="alert"
        >
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="leading-relaxed">{errorBanner}</div>
        </div>
      )}

      {statusNotice && (
        <div
          className="p-4 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/25 text-sm text-[#BFDBFE] leading-relaxed"
          role="status"
        >
          {statusNotice}
        </div>
      )}

      {/* STEP 1: Concept & Character Reference Upload */}
      {step === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6 bg-[#11121A] border border-white/[0.08] rounded-xl p-6 sm:p-7">
            <div>
              <label htmlFor="mc-concept" className="block text-sm font-semibold text-[#F4F5F8] mb-2">
                1. Describe your Minecraft thumbnail concept
              </label>
              <textarea
                id="mc-concept"
                rows={4}
                maxLength={600}
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                placeholder="Example: 100 Days Hardcore survival finale — my player in enchanted netherite armor facing the Warden inside an Ancient City with glowing blue sculk veins."
                className="w-full px-4 py-3 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED] leading-relaxed"
              />
              <div className="mt-1.5 flex items-center justify-between text-xs text-[#6B7280]">
                <span>Minecraft players, mobs, biomes, builds, weapons, PvP &amp; survival only.</span>
                <span className="font-mono tabular-nums">{concept.length}/600</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="mc-style" className="block text-xs font-medium text-[#D1D5E0] mb-1.5">
                  Visual Style Direction
                </label>
                <select
                  id="mc-style"
                  value={renderStyle}
                  onChange={(e) => setRenderStyle(e.target.value as RenderStyleOption)}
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
                <label htmlFor="mc-aspect" className="block text-xs font-medium text-[#D1D5E0] mb-1.5">
                  Thumbnail Format
                </label>
                <select
                  id="mc-aspect"
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as AspectRatioOption)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] focus:outline-none focus:border-[#7C3AED]"
                >
                  <option value="16:9">16:9 YouTube Thumbnail (1280×720 target)</option>
                  <option value="4:3">4:3 Classic Frame</option>
                  <option value="1:1">1:1 Square Avatar / Post</option>
                </select>
              </div>
            </div>

            <label className="flex items-start gap-3 text-sm text-[#D1D5E0] cursor-pointer">
              <input
                type="checkbox"
                checked={includeTextPrompt}
                onChange={(e) => setIncludeTextPrompt(e.target.checked)}
                className="mt-0.5 rounded border-white/20 bg-[#09090D] accent-[#7C3AED]"
              />
              <span>
                Leave negative space or include optional thumbnail title text instructions in the generated prompt
              </span>
            </label>

            <div className="pt-2">
              <button
                type="button"
                disabled={Boolean(busyMessage)}
                onClick={handleAnalyzeConcept}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 transition-opacity disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                {busyMessage ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    {busyMessage}
                  </>
                ) : (
                  <>
                    Analyze Concept &amp; Continue
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Step 2 inline: Character Reference Upload */}
          <div className="lg:col-span-5 bg-[#11121A] border border-white/[0.08] rounded-xl p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#F4F5F8] mb-1">
                2. Character Skin &amp; References
              </h2>
              <p className="text-xs text-[#9CA3B4] leading-relaxed">
                Upload up to 4 PNG, JPG, JPEG, or WEBP reference images of your Minecraft skin or character pose. They stay attached to this generation request to guide appearance.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={handleAddFiles}
              className="hidden"
              aria-label="Upload Minecraft character reference images"
            />
            <input
              ref={replaceInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleReplaceFile}
              className="hidden"
              aria-label="Replace Minecraft character reference image"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={references.length >= MAX_REFERENCE_FILES}
              className="w-full py-7 px-4 rounded-xl border border-dashed border-white/[0.16] hover:border-[#7C3AED]/60 bg-[#09090D]/60 transition-colors flex flex-col items-center justify-center gap-2 text-center disabled:opacity-50 cursor-pointer"
            >
              <ImagePlus className="w-6 h-6 text-[#A78BFA]" aria-hidden="true" />
              <span className="text-sm font-medium text-[#F4F5F8]">
                {references.length >= MAX_REFERENCE_FILES
                  ? 'Maximum 4 references added'
                  : 'Click to upload character image'}
              </span>
              <span className="text-xs text-[#7D8597]">
                PNG, JPG, JPEG, or WEBP · Up to 5 MB each ({references.length}/{MAX_REFERENCE_FILES})
              </span>
            </button>

            {uploadError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-xs text-red-200" role="alert">
                {uploadError}
              </div>
            )}

            {references.length > 0 && (
              <div className="space-y-3">
                {references.map((refImg) => (
                  <div
                    key={refImg.id}
                    className="flex items-center gap-3 p-2.5 rounded-lg bg-[#09090D] border border-white/[0.08]"
                  >
                    <img
                      src={refImg.previewUrl}
                      alt={`Uploaded character reference ${refImg.name}`}
                      className="w-14 h-14 rounded-md object-cover bg-[#161824] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-[#F4F5F8] truncate">{refImg.name}</div>
                      <div className="text-[11px] text-[#7D8597] font-mono tabular-nums mt-0.5">
                        {formatBytes(refImg.size)} · {refImg.mimeType.replace('image/', '').toUpperCase()}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          replaceTargetIdRef.current = refImg.id;
                          replaceInputRef.current?.click();
                        }}
                        className="px-2 py-1.5 text-[11px] font-medium text-[#D1D5E0] hover:bg-white/[0.06] rounded cursor-pointer"
                        aria-label={`Replace ${refImg.name}`}
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveRef(refImg.id)}
                        className="p-1.5 text-[#9CA3B4] hover:text-red-300 rounded cursor-pointer"
                        aria-label={`Remove ${refImg.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  disabled={analyzingCharacter}
                  onClick={handleAnalyzeCharacter}
                  className="w-full py-2 px-3 text-xs font-medium text-[#C4B5FD] bg-[#7C3AED]/14 border border-[#7C3AED]/30 rounded-lg hover:bg-[#7C3AED]/22 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {analyzingCharacter && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  {analyzingCharacter ? 'Analyzing skin with gemini-helium...' : 'Analyze Character Skin (Free Tier)'}
                </button>

                {characterAnalysis && (
                  <div className="p-3 rounded-lg bg-[#09090D] border border-white/[0.08] space-y-1">
                    <div className="text-[11px] font-medium text-[#A78BFA]">
                      Extracted Character Identity Notes
                    </div>
                    <p className="text-xs text-[#D1D5E0] leading-relaxed">{characterAnalysis}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: Guided Creative Questions */}
      {step === 2 && (
        <div className="bg-[#11121A] border border-white/[0.08] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.07] pb-5">
            <div>
              <p className="text-xs font-medium text-[#60A5FA] mb-1">
                Detected theme: {detectedTheme || 'Minecraft Thumbnail'}
              </p>
              <h2 className="font-display text-2xl font-bold text-[#F4F5F8]">
                Answer creative direction questions
              </h2>
              <p className="text-sm text-[#9CA3B4] mt-1">
                Add only the details you want locked in—leave any question blank to let the composition stay flexible.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3B4] hover:text-white whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Edit Concept
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {questions.map((q, idx) => (
              <div key={q.id} className="space-y-2.5">
                <label htmlFor={`q-${q.id}`} className="block text-sm font-medium text-[#F4F5F8]">
                  <span className="font-mono text-xs text-[#60A5FA] mr-2 tabular-nums">
                    0{idx + 1}.
                  </span>
                  {q.question}
                </label>
                <input
                  id={`q-${q.id}`}
                  type="text"
                  value={answers[q.id] ?? ''}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder={q.placeholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED]"
                />
                {q.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {q.suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: suggestion }))}
                        className="px-2.5 py-1 text-[11px] font-medium text-[#C4B5FD] bg-[#7C3AED]/12 hover:bg-[#7C3AED]/25 border border-[#7C3AED]/25 rounded-md transition-colors cursor-pointer"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2.5 text-sm font-medium text-[#D1D5E0] hover:text-white cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              disabled={Boolean(busyMessage)}
              onClick={handlePreparePrompt}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {busyMessage ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  {busyMessage}
                </>
              ) : (
                <>
                  Prepare Prompt &amp; Summary
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Prompt Review & Generation Summary */}
      {step === 3 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-8 bg-[#11121A] border border-white/[0.08] rounded-xl p-6 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#A78BFA] mb-1">
                  {promptSource === 'ai'
                    ? 'Compiled by Gemini · Editable'
                    : 'Structured Minecraft Prompt · Editable'}
                </p>
                <h2 className="font-display text-2xl font-bold text-[#F4F5F8]">
                  Detailed Generation Prompt
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#D1D5E0] bg-white/[0.06] border border-white/[0.1] rounded-lg hover:bg-white/[0.1] cursor-pointer shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <textarea
              aria-label="Detailed Minecraft generation prompt"
              rows={9}
              maxLength={4000}
              value={compiledPrompt}
              onChange={(e) => setCompiledPrompt(e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] leading-relaxed focus:outline-none focus:border-[#7C3AED]"
            />

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9CA3B4] hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Refine Answers
              </button>

              <button
                type="button"
                disabled={Boolean(busyMessage)}
                onClick={handleGenerateImage}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                <Wand2 className="w-4 h-4" aria-hidden="true" />
                Generate Thumbnail
              </button>
            </div>
          </div>

          <aside className="lg:col-span-4 bg-[#11121A] border border-white/[0.08] rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#F4F5F8]">Generation Summary</h3>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#7D8597]">Concept</dt>
                <dd className="text-[#F4F5F8] mt-0.5">{concept}</dd>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/[0.06]">
                <div>
                  <dt className="text-xs text-[#7D8597]">Format</dt>
                  <dd className="font-mono text-[#F4F5F8] mt-0.5 tabular-nums">{aspectRatio}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7D8597]">References</dt>
                  <dd className="font-mono text-[#F4F5F8] mt-0.5 tabular-nums">{references.length} image(s)</dd>
                </div>
              </div>
              <div className="pt-2 border-t border-white/[0.06]">
                <dt className="text-xs text-[#7D8597]">Render Style</dt>
                <dd className="text-[#F4F5F8] mt-0.5">{RENDER_STYLE_LABELS[renderStyle]}</dd>
              </div>
              <div className="pt-2 border-t border-white/[0.06]">
                <dt className="text-xs text-[#7D8597]">Thumbnail Text Mode</dt>
                <dd className="text-[#F4F5F8] mt-0.5">
                  {includeTextPrompt ? 'Space/text allowed' : 'Clean art (no text)'}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      )}

      {/* STEP 4: Result / Honest Status */}
      {step === 4 && (
        <div className="bg-[#11121A] border border-white/[0.08] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#F4F5F8]">
                {busyMessage
                  ? 'Rendering your thumbnail...'
                  : generatedDataUrl
                    ? 'Your Minecraft thumbnail is ready'
                    : 'Image generation disabled in ₹0 free-tier mode'}
              </h2>
              <p className="text-sm text-[#9CA3B4] mt-1">
                {busyMessage
                  ? 'Checking server policy (strict free-tier-only mode).'
                  : generatedDataUrl
                    ? 'Download the full-quality file, refine your prompt, or regenerate another take.'
                    : 'No paid API call was made and no placeholder image is shown. Your prompt is saved so you can copy it for external tools or use free-tier analysis.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D1D5E0] hover:text-white whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Prompt
            </button>
          </div>

          {busyMessage ? (
            <div className="aspect-video w-full rounded-xl bg-[#09090D] border border-white/[0.08] flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 text-[#A78BFA] animate-spin" aria-hidden="true" />
              <span className="text-sm text-[#D1D5E0]">{busyMessage}</span>
            </div>
          ) : generatedDataUrl ? (
            <div className="space-y-5">
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-[#09090D] border border-white/[0.1]">
                <img
                  src={generatedDataUrl}
                  alt={`Generated Minecraft thumbnail for ${concept}`}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadImage}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Download Thumbnail
                </button>
                <button
                  type="button"
                  onClick={handleGenerateImage}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#F4F5F8] bg-white/[0.06] border border-white/[0.1] rounded-lg hover:bg-white/[0.1] cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  Regenerate
                </button>
                {savedGenerationId && (
                  <button
                    type="button"
                    onClick={() => onSelectGeneration(savedGenerationId)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#A78BFA] hover:text-[#C4B5FD] cursor-pointer"
                  >
                    Open Preview Record
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#09090D] border border-white/[0.08] p-6 space-y-4">
              <div className="text-xs font-medium text-[#A78BFA]">Ready-to-Use Compiled Prompt</div>
              <p className="text-sm text-[#D1D5E0] leading-relaxed whitespace-pre-wrap">
                {compiledPrompt}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Prompt Copied' : 'Copy Prompt'}
                </button>
                <button
                  type="button"
                  onClick={handleGenerateImage}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#F4F5F8] bg-white/[0.06] border border-white/[0.1] rounded-lg hover:bg-white/[0.1] cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  Retry Generation
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/history')}
                  className="px-4 py-2.5 text-sm font-medium text-[#9CA3B4] hover:text-white cursor-pointer"
                >
                  View History
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
