import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  FileText,
  Mic,
  MicOff,
  Pause,
  Phone,
  Play,
  Send,
  Square,
  Volume2,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  findServiceGuidance,
  SERVICE_GUIDES,
  type CategoryId,
  type Language,
  type ServiceGuide,
} from './data/servicesKnowledgeBase';
import { UI_COPY } from './data/uiTranslations';
import { useSpeechAssistant } from './hooks/useSpeechAssistant';
import { PictureEditorStudio } from './components/PictureEditorStudio';

const HERO_IMAGE_URL = '/src/assets/images/bolindia_hero_scene_1796054714860.jpg';

const CATEGORY_ORDER: CategoryId[] = [
  'all',
  'scholarships',
  'aadhaar',
  'ration',
  'government',
  'education',
];

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [queryInput, setQueryInput] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [exactMatch, setExactMatch] = useState(true);
  const [activeGuide, setActiveGuide] = useState<ServiceGuide>(SERVICE_GUIDES[0]);
  const [relatedGuides, setRelatedGuides] = useState<ServiceGuide[]>(
    SERVICE_GUIDES.slice(1, 4)
  );
  const [heroImageError, setHeroImageError] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  const guidanceSectionRef = useRef<HTMLElement | null>(null);
  const autoSpeakRef = useRef(autoSpeak);
  const languageRef = useRef(language);

  useEffect(() => {
    autoSpeakRef.current = autoSpeak;
  }, [autoSpeak]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean }) => {
        setGeminiConfigured(Boolean(data.geminiConfigured));
      })
      .catch(() => {
        setGeminiConfigured(false);
      });
  }, []);

  const copy = UI_COPY[language];
  const localizedActive = activeGuide[language];

  const handleResolvedQuery = useCallback((rawText: string, shouldSpeak: boolean) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    setSubmittedQuery(trimmed);
    setQueryInput(trimmed);

    const result = findServiceGuidance(trimmed);
    setExactMatch(result.matched);
    setActiveGuide(result.guide);
    setRelatedGuides(result.relatedGuides);

    if (shouldSpeak) {
      // Triggered via callback below once hook instance is ready
      pendingSpeakGuideRef.current = result.guide;
    }
  }, []);

  const pendingSpeakGuideRef = useRef<ServiceGuide | null>(null);

  const {
    voiceState,
    setVoiceState,
    errorReason,
    interimTranscript,
    isRecognitionSupported,
    isSynthesisSupported,
    isSpeaking,
    isPaused,
    activeSpokenStep,
    startListening,
    stopListening,
    speakGuidance,
    togglePauseSpeaking,
    stopSpeaking,
  } = useSpeechAssistant(language, (finalTranscript) => {
    handleResolvedQuery(finalTranscript, autoSpeakRef.current);
  });

  useEffect(() => {
    if (pendingSpeakGuideRef.current) {
      const guideToSpeak = pendingSpeakGuideRef.current;
      pendingSpeakGuideRef.current = null;
      speakGuidance(guideToSpeak[languageRef.current], languageRef.current);
    }
  }, [activeGuide, speakGuidance]);

  const handleLanguageChange = (nextLang: Language) => {
    if (nextLang === language) return;
    stopListening();
    stopSpeaking();
    setLanguage(nextLang);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim()) return;
    stopListening();
    setVoiceState('processing');
    setTimeout(() => {
      handleResolvedQuery(queryInput, autoSpeak);
      setVoiceState(isRecognitionSupported ? 'responding' : 'unsupported');
      guidanceSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 180);
  };

  const handleExampleSelect = (guide: ServiceGuide) => {
    stopListening();
    const prompt = guide[language].questionPrompt;
    setSubmittedQuery(prompt);
    setQueryInput(prompt);
    setExactMatch(true);
    setActiveGuide(guide);
    setRelatedGuides(SERVICE_GUIDES.filter((g) => g.id !== guide.id).slice(0, 3));
    setVoiceState(isRecognitionSupported ? 'responding' : 'unsupported');

    if (autoSpeak && isSynthesisSupported) {
      speakGuidance(guide[language], language);
    } else {
      stopSpeaking();
    }

    guidanceSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const filteredExamples = useMemo(() => {
    if (activeCategory === 'all') return SERVICE_GUIDES;
    return SERVICE_GUIDES.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const stateHeadline = (() => {
    switch (voiceState) {
      case 'listening':
        return copy.micLabelListening;
      case 'processing':
        return copy.micLabelProcessing;
      case 'responding':
        return copy.micLabelResponding;
      case 'unsupported':
        return copy.micLabelUnsupported;
      case 'error':
        return copy.micLabelError;
      default:
        return copy.micLabelIdle;
    }
  })();

  const errorBannerMessage = (() => {
    if (voiceState === 'unsupported' || errorReason === 'unsupported') {
      return copy.unsupportedVoiceHint;
    }
    if (errorReason === 'not-allowed') {
      return copy.permissionDeniedHint;
    }
    if (errorReason === 'no-speech') {
      return copy.noSpeechHint;
    }
    return null;
  })();

  return (
    <div className="min-h-screen bg-[#F9F7F2] text-[#141B29]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[#E7E0D0] bg-[#F9F7F2]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-[#141B29] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E0631E]"
          >
            BolIndia
          </a>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-[#4B5563] md:flex"
          >
            <a
              href="#voice-guide"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#141B29] hover:underline hover:underline-offset-4"
            >
              {copy.navVoice}
            </a>
            <a
              href="#services"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#141B29] hover:underline hover:underline-offset-4"
            >
              {copy.navServices}
            </a>
            <a
              href="#picture-studio"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#141B29] hover:underline hover:underline-offset-4"
            >
              {copy.navStudio}
            </a>
            <a
              href="#disclaimer"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#141B29] hover:underline hover:underline-offset-4"
            >
              {copy.navAbout}
            </a>
          </nav>

          {/* Zone 3: 1 primary language selector */}
          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex shrink-0 items-center rounded-lg border border-[#DDD4C2] bg-white p-1"
          >
            <button
              type="button"
              onClick={() => handleLanguageChange('en')}
              aria-pressed={language === 'en'}
              className={`min-h-[36px] whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0631E] ${
                language === 'en'
                  ? 'bg-[#141B29] text-white'
                  : 'text-[#4B5563] hover:text-[#141B29]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange('hi')}
              aria-pressed={language === 'hi'}
              className={`min-h-[36px] whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0631E] ${
                language === 'hi'
                  ? 'bg-[#141B29] text-white'
                  : 'text-[#4B5563] hover:text-[#141B29]'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6 lg:space-y-18 lg:px-8 lg:py-12">
        {/* Hero & Primary Voice Console */}
        <section
          id="voice-guide"
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch"
        >
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
            <div>
              <p className="text-sm font-semibold text-[#C24E12]">{copy.brandTagline}</p>
              <h1 className="mt-2.5 max-w-2xl text-3xl font-bold tracking-tight text-[#141B29] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
                {copy.heroHeadline}
              </h1>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[#4B5563]">
                {copy.heroSubtitle}
              </p>
            </div>

            {/* Interactive Microphone & Question Area */}
            <div className="mt-8 rounded-xl border border-[#ECE6D8] bg-[#FAF8F4] p-5 sm:p-6">
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
                <div className="relative flex shrink-0 items-center justify-center">
                  {voiceState === 'listening' && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ scale: 0.92, opacity: 0.6 }}
                      animate={{ scale: 1.24, opacity: 0 }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeOut' }}
                      className="absolute inset-0 rounded-full bg-[#E0631E]/30"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (voiceState === 'listening') {
                        stopListening();
                      } else {
                        startListening();
                      }
                    }}
                    disabled={!isRecognitionSupported}
                    aria-label={
                      voiceState === 'listening' ? copy.tapToStop : copy.tapToSpeak
                    }
                    className={`relative z-10 flex h-22 w-22 items-center justify-center rounded-full shadow-sm transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141B29] disabled:cursor-not-allowed disabled:bg-[#9CA3AF] ${
                      voiceState === 'listening'
                        ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                        : 'bg-[#E0631E] text-white hover:bg-[#C65213]'
                    }`}
                  >
                    {voiceState === 'listening' ? (
                      <MicOff className="h-9 w-9" aria-hidden="true" />
                    ) : (
                      <Mic className="h-9 w-9" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <p className="text-base font-bold text-[#141B29]">{stateHeadline}</p>
                  <p className="mt-1 text-sm text-[#4B5563]">
                    {voiceState === 'listening' ? copy.tapToStop : copy.tapToSpeak}
                    <span aria-hidden="true"> · </span>
                    <span>{language === 'hi' ? 'हिन्दी (hi-IN)' : 'English (en-IN)'}</span>
                  </p>

                  {interimTranscript && (
                    <p
                      aria-live="polite"
                      className="mt-2.5 rounded-lg border border-[#E5DEC9] bg-white px-3.5 py-2 text-sm font-medium text-[#141B29]"
                    >
                      “{interimTranscript}”
                    </p>
                  )}
                </div>
              </div>

              {errorBannerMessage && (
                <div
                  role="status"
                  className="mt-4 rounded-lg border border-[#F3D7B6] bg-[#FFF8EE] px-4 py-3 text-xs leading-relaxed text-[#7C3A0B]"
                >
                  {errorBannerMessage}
                </div>
              )}

              {/* Text Input Fallback / Direct Question Bar */}
              <form onSubmit={handleFormSubmit} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <label htmlFor="question-input" className="sr-only">
                  {copy.inputPlaceholder}
                </label>
                <input
                  id="question-input"
                  type="text"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder={copy.inputPlaceholder}
                  className="min-h-[46px] flex-1 rounded-lg border border-[#D8D0BE] bg-white px-4 py-2.5 text-sm text-[#141B29] placeholder:text-[#6B7280] focus:border-[#E0631E] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#141B29] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0631E]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {copy.askButton}
                </button>
              </form>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4B5563]">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={autoSpeak}
                    onChange={(e) => setAutoSpeak(e.target.checked)}
                    disabled={!isSynthesisSupported}
                    className="h-4 w-4 rounded border-[#D8D0BE] accent-[#E0631E]"
                  />
                  <span>{copy.autoSpeakLabel}</span>
                </label>

                {submittedQuery && (
                  <span className="truncate max-w-xs text-[#6B7280]">
                    “{submittedQuery}”
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right Column Editorial Photography */}
          <div className="overflow-hidden rounded-2xl border border-[#E5DEC9] bg-[#EAE3D2] lg:col-span-5">
            {!heroImageError ? (
              <div className="relative h-full min-h-[280px]">
                <img
                  src={HERO_IMAGE_URL}
                  alt={copy.heroPhotoCaption}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImageError(true)}
                  className="h-full w-full object-cover lg:h-full"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent p-6 pt-16 text-white">
                  <p className="text-sm font-medium leading-relaxed text-white/95">
                    {copy.heroPhotoCaption}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[280px] flex-col items-center justify-center p-8 text-center">
                <Volume2 className="h-10 w-10 text-[#C24E12]" aria-hidden="true" />
                <p className="mt-3 max-w-xs text-sm font-medium text-[#141B29]">
                  {copy.heroPhotoCaption}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Active Step-by-Step Guidance Card */}
        <section
          ref={guidanceSectionRef}
          aria-labelledby="guidance-title"
          className="rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-xs sm:p-8"
        >
          {!exactMatch && submittedQuery && (
            <div className="mb-6 rounded-xl border border-[#F3D7B6] bg-[#FFF8EE] px-4 py-3 text-sm text-[#7C3A0B]">
              {copy.noExactMatchNote}
            </div>
          )}

          <div className="flex flex-col gap-5 border-b border-[#EFE9D9] pb-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6B7280]">
                <span className="font-semibold text-[#C24E12]">
                  {localizedActive.categoryLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>{localizedActive.estimatedTime}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  {localizedActive.officialPortal}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Phone className="h-3 w-3" aria-hidden="true" />
                  {localizedActive.helpline}
                </span>
              </div>

              <h2
                id="guidance-title"
                className="mt-2 text-2xl font-bold tracking-tight text-[#141B29] sm:text-3xl"
              >
                {localizedActive.title}
              </h2>
              <p className="mt-2.5 text-base leading-relaxed text-[#4B5563]">
                {localizedActive.summary}
              </p>
            </div>

            {/* Spoken Answer Playback Controls */}
            {isSynthesisSupported && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!isSpeaking ? (
                  <button
                    type="button"
                    onClick={() => speakGuidance(localizedActive, language)}
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#138808] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0F6E06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141B29]"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    {copy.listenAloud}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={togglePauseSpeaking}
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-[#DDD4C2] bg-[#FAF8F4] px-4 py-2 text-sm font-semibold text-[#141B29] hover:bg-[#F1ECE0]"
                    >
                      {isPaused ? (
                        <>
                          <Play className="h-4 w-4" aria-hidden="true" />
                          {copy.resumeAudio}
                        </>
                      ) : (
                        <>
                          <Pause className="h-4 w-4" aria-hidden="true" />
                          {copy.pauseAudio}
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={stopSpeaking}
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#141B29] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E293B]"
                    >
                      <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.stopAudio}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Step-by-Step Guidance */}
            <div className="lg:col-span-8">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg font-bold text-[#141B29]">{copy.stepsTitle}</h3>
                {activeSpokenStep !== null && (
                  <span className="text-xs font-semibold text-[#138808] tabular-nums">
                    {copy.readingStepPrefix} {activeSpokenStep + 1} /{' '}
                    {localizedActive.steps.length}
                  </span>
                )}
              </div>

              <ol className="mt-4 space-y-4">
                {localizedActive.steps.map((step, index) => {
                  const isCurrentlySpoken = activeSpokenStep === index;
                  return (
                    <li
                      key={`${activeGuide.id}-step-${index}`}
                      className={`rounded-xl border p-5 transition-colors ${
                        isCurrentlySpoken
                          ? 'border-[#138808] bg-[#F3FAF2]'
                          : 'border-[#EAE3D2] bg-[#FAF8F4]'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold tabular-nums ${
                            isCurrentlySpoken
                              ? 'bg-[#138808] text-white'
                              : 'bg-[#141B29] text-white'
                          }`}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <h4 className="text-base font-bold text-[#141B29]">{step.title}</h4>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">
                            {step.detail}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Documents Needed & Portal Summary */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-xl border border-[#EAE3D2] bg-[#FAF8F4] p-5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#C24E12]" aria-hidden="true" />
                  <h3 className="text-base font-bold text-[#141B29]">{copy.documentsTitle}</h3>
                </div>
                <ul className="mt-4 space-y-3">
                  {localizedActive.documentsNeeded.map((doc, idx) => (
                    <li
                      key={`${activeGuide.id}-doc-${idx}`}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#374151]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#138808]"
                        aria-hidden="true"
                      />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-6 space-y-2.5 border-t border-[#E5DEC9] pt-4 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#6B7280]">{copy.officialPortalLabel}</dt>
                    <dd className="font-semibold text-[#141B29] text-right">
                      {localizedActive.officialPortal}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#6B7280]">{copy.helplineLabel}</dt>
                    <dd className="font-semibold text-[#141B29] tabular-nums text-right">
                      {localizedActive.helpline}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#6B7280]">{copy.estimatedTimeLabel}</dt>
                    <dd className="font-semibold text-[#141B29] text-right">
                      {localizedActive.estimatedTime}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-xl border border-[#EAE3D2] bg-white p-5">
                <h3 className="text-sm font-bold text-[#141B29]">
                  {copy.relatedQuestionsTitle}
                </h3>
                <div className="mt-3 divide-y divide-[#EFE9D9]">
                  {relatedGuides.map((guide) => (
                    <button
                      key={guide.id}
                      type="button"
                      onClick={() => handleExampleSelect(guide)}
                      className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm font-medium text-[#1F2937] transition-colors hover:text-[#C24E12] focus-visible:outline-2 focus-visible:outline-[#E0631E]"
                    >
                      <span>{guide[language].questionPrompt}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#9CA3AF]" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Example Questions & Services Directory */}
        <section id="services" aria-labelledby="examples-heading">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2
                id="examples-heading"
                className="text-2xl font-bold tracking-tight text-[#141B29] sm:text-3xl"
              >
                {copy.examplesHeading}
              </h2>
              <p className="mt-1.5 text-sm text-[#4B5563]">{copy.examplesSubheading}</p>
            </div>

            {/* Interactive Filter Tabs */}
            <div
              role="tablist"
              aria-label="Service categories"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E5DEC9] bg-white p-1"
            >
              {CATEGORY_ORDER.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`min-h-[38px] whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0631E] ${
                    activeCategory === cat
                      ? 'bg-[#141B29] text-white'
                      : 'text-[#4B5563] hover:bg-[#FAF8F4] hover:text-[#141B29]'
                  }`}
                >
                  {copy.categories[cat]}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredExamples.map((guide) => {
              const item = guide[language];
              const isSelected = activeGuide.id === guide.id;
              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => handleExampleSelect(guide)}
                  className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0631E] ${
                    isSelected
                      ? 'border-[#E0631E] bg-white shadow-xs'
                      : 'border-[#E5DEC9] bg-white hover:border-[#C7BDA8]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                      <span className="font-semibold text-[#C24E12]">
                        {item.categoryLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {item.steps.length} {language === 'hi' ? 'चरण' : 'steps'}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold leading-snug text-[#141B29]">
                      {item.questionPrompt}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4B5563] line-clamp-2">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#F1ECE0] pt-3 text-xs font-semibold text-[#141B29]">
                    <span>{item.officialPortal}</span>
                    <ChevronRight className="h-4 w-4 text-[#C24E12]" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Point & Speak Picture Studio (Live API + Nano Banana) */}
        <PictureEditorStudio language={language} geminiConfigured={geminiConfigured} />

        {/* Disclaimer & Footer */}
        <footer
          id="disclaimer"
          className="rounded-2xl border border-[#E5DEC9] bg-white p-6 sm:p-8"
        >
          <h2 className="text-base font-bold text-[#141B29]">{copy.disclaimerTitle}</h2>
          <p className="mt-2 max-w-4xl text-sm leading-relaxed text-[#4B5563]">
            {copy.disclaimerBody}
          </p>

          <div className="mt-6 flex flex-col gap-3 border-t border-[#EFE9D9] pt-5 text-xs text-[#6B7280] sm:flex-row sm:items-center sm:justify-between">
            <span>{copy.footerCredit}</span>
            <span>
              {language === 'hi'
                ? 'स्वतंत्र छात्र हैकाथॉन प्रोटोटाइप · आधिकारिक सरकारी सेवा नहीं'
                : 'Independent student hackathon prototype · Not an official government portal'}
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
}
