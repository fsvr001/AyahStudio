import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AudioExportPanel } from './components/AudioExportPanel';
import { ReciterSelector } from './components/ReciterSelector';
import { MAX_VERSES_PER_BATCH, SurahSelector } from './components/SurahSelector';
import { VersePreview } from './components/VersePreview';
import { buildVerseAudioUrl, RECITERS, type Reciter } from './data/reciters';
import { TRANSLATIONS, type Language } from './i18n/translations';
import {
  fetchSurahs,
  fetchSurahVerses,
  type SurahSummary,
  type VersePair,
} from './services/quranApi';
import {
  AudioMergeError,
  mergeVersesToMp3,
  type MergedAudioResult,
  type MergeProgress,
} from './utils/audioMerger';

type PreviewAudioTarget =
  | { kind: 'reciter'; reciterId: string }
  | { kind: 'verse'; ayahNumber: number }
  | null;

type BatchCapNoticeState =
  | { kind: 'adjusted'; targetAyah: number }
  | { kind: 'capped'; targetAyah: number }
  | null;

const LANGUAGE_STORAGE_KEY = 'ayahstudio.lang';

function readInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'ar' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
  return 'en';
}

export default function App() {
  // Language state (English / Arabic with automatic RTL/LTR sync)
  const [language, setLanguage] = useState<Language>(readInitialLanguage);
  const t = TRANSLATIONS[language];

  // Surah directory state
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [loadingSurahs, setLoadingSurahs] = useState(true);
  const [surahError, setSurahError] = useState<string | null>(null);
  const [surahFetchAttempt, setSurahFetchAttempt] = useState(0);

  // Selection state
  const [selectedSurah, setSelectedSurah] = useState<SurahSummary | null>(null);
  const [fromAyah, setFromAyah] = useState(1);
  const [toAyah, setToAyah] = useState(5);
  const [batchCapNoticeState, setBatchCapNoticeState] = useState<BatchCapNoticeState>(null);
  const [selectedReciter, setSelectedReciter] = useState<Reciter>(RECITERS[0]);
  const [showTranslation, setShowTranslation] = useState(true);
  const [pauseSeconds, setPauseSeconds] = useState(0);

  // Verse text preview state
  const [verses, setVerses] = useState<VersePair[]>([]);
  const [loadingVerses, setLoadingVerses] = useState(false);
  const [verseError, setVerseError] = useState<string | null>(null);
  const [verseFetchAttempt, setVerseFetchAttempt] = useState(0);

  // Single-verse / reciter voice preview audio state
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const [previewTarget, setPreviewTarget] = useState<PreviewAudioTarget>(null);
  const [sampleError, setSampleError] = useState<string | null>(null);
  const [verseAudioError, setVerseAudioError] = useState<string | null>(null);

  // MP3 merging state
  const mergeAbortRef = useRef<AbortController | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mergeProgress, setMergeProgress] = useState<MergeProgress | null>(null);
  const [mergeError, setMergeError] = useState<string | null>(null);
  const [mergedResult, setMergedResult] = useState<MergedAudioResult | null>(null);
  const [mergedSignature, setMergedSignature] = useState<string | null>(null);

  // Sync HTML lang, dir, document title, and persisted language preference
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.title = TRANSLATIONS[language].documentTitle;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage write errors
    }
  }, [language]);

  const currentSelectionSignature = useMemo(() => {
    if (!selectedSurah) return '';
    return `${selectedSurah.number}:${fromAyah}:${toAyah}:${selectedReciter.id}:${pauseSeconds}`;
  }, [selectedSurah, fromAyah, toAyah, selectedReciter.id, pauseSeconds]);

  const batchCapNotice = useMemo(() => {
    if (!batchCapNoticeState) return null;
    if (batchCapNoticeState.kind === 'adjusted') {
      return t.surahSelector.adjustedToAyahNotice(
        MAX_VERSES_PER_BATCH,
        batchCapNoticeState.targetAyah
      );
    }
    return t.surahSelector.cappedToAyahNotice(
      MAX_VERSES_PER_BATCH,
      batchCapNoticeState.targetAyah
    );
  }, [batchCapNoticeState, t]);

  const stopPreviewPlayback = useCallback(() => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.removeAttribute('src');
      previewAudioRef.current.load();
      previewAudioRef.current = null;
    }
    setPreviewTarget(null);
  }, []);

  // Load 114 Surahs on mount (and on retry)
  useEffect(() => {
    const controller = new AbortController();
    setLoadingSurahs(true);
    setSurahError(null);

    fetchSurahs(controller.signal)
      .then((list) => {
        setSurahs(list);
        setSelectedSurah((prev) => {
          if (prev) return prev;
          const first = list[0];
          if (first) {
            setFromAyah(1);
            setToAyah(Math.min(5, first.numberOfAyahs));
          }
          return first ?? null;
        });
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setSurahError(
          err instanceof Error ? err.message : TRANSLATIONS[language].errors.surahListFallback
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingSurahs(false);
        }
      });

    return () => controller.abort();
  }, [surahFetchAttempt]);

  // Load Arabic Uthmani & Sahih International verses whenever Surah changes
  useEffect(() => {
    if (!selectedSurah) return;

    const controller = new AbortController();
    setLoadingVerses(true);
    setVerseError(null);

    fetchSurahVerses(selectedSurah.number, controller.signal)
      .then((data) => {
        setVerses(data.verses);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setVerseError(
          err instanceof Error ? err.message : TRANSLATIONS[language].errors.surahVersesFallback
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingVerses(false);
        }
      });

    return () => controller.abort();
  }, [selectedSurah, verseFetchAttempt]);

  // Cleanup active playback and abort controllers on unmount
  useEffect(() => {
    return () => {
      mergeAbortRef.current?.abort();
      stopPreviewPlayback();
    };
  }, [stopPreviewPlayback]);

  useEffect(() => {
    const urlToRevoke = mergedResult?.objectUrl;
    return () => {
      if (urlToRevoke) {
        URL.revokeObjectURL(urlToRevoke);
      }
    };
  }, [mergedResult]);

  // Selection handlers with range validation & 20-verse batch cap
  const handleSelectSurah = (surah: SurahSummary) => {
    stopPreviewPlayback();
    setSampleError(null);
    setVerseAudioError(null);
    setSelectedSurah(surah);
    setFromAyah(1);
    setToAyah(Math.min(5, surah.numberOfAyahs));
    setBatchCapNoticeState(null);
    setMergeError(null);
  };

  const handleChangeFromAyah = (nextFrom: number) => {
    if (!selectedSurah) return;
    stopPreviewPlayback();
    const clampedFrom = Math.max(1, Math.min(nextFrom, selectedSurah.numberOfAyahs));
    let nextTo = Math.max(clampedFrom, toAyah);

    if (nextTo - clampedFrom + 1 > MAX_VERSES_PER_BATCH) {
      nextTo = Math.min(selectedSurah.numberOfAyahs, clampedFrom + MAX_VERSES_PER_BATCH - 1);
      setBatchCapNoticeState({ kind: 'adjusted', targetAyah: nextTo });
    } else {
      setBatchCapNoticeState(null);
    }

    setFromAyah(clampedFrom);
    setToAyah(nextTo);
    setMergeError(null);
  };

  const handleChangeToAyah = (nextToInput: number) => {
    if (!selectedSurah) return;
    stopPreviewPlayback();
    const clampedTo = Math.max(1, Math.min(nextToInput, selectedSurah.numberOfAyahs));

    if (clampedTo < fromAyah) {
      setFromAyah(clampedTo);
      setToAyah(clampedTo);
      setBatchCapNoticeState(null);
      setMergeError(null);
      return;
    }

    if (clampedTo - fromAyah + 1 > MAX_VERSES_PER_BATCH) {
      const cappedTo = Math.min(selectedSurah.numberOfAyahs, fromAyah + MAX_VERSES_PER_BATCH - 1);
      setToAyah(cappedTo);
      setBatchCapNoticeState({ kind: 'capped', targetAyah: cappedTo });
    } else {
      setToAyah(clampedTo);
      setBatchCapNoticeState(null);
    }
    setMergeError(null);
  };

  const handleApplyPreset = (nextFrom: number, nextTo: number) => {
    if (!selectedSurah) return;
    stopPreviewPlayback();
    const safeFrom = Math.max(1, Math.min(nextFrom, selectedSurah.numberOfAyahs));
    const safeTo = Math.min(
      selectedSurah.numberOfAyahs,
      Math.max(safeFrom, Math.min(nextTo, safeFrom + MAX_VERSES_PER_BATCH - 1))
    );
    setFromAyah(safeFrom);
    setToAyah(safeTo);
    setBatchCapNoticeState(null);
    setMergeError(null);
  };

  const playSingleAudioUrl = (
    url: string,
    target: Exclude<PreviewAudioTarget, null>,
    onErrorMessage: (message: string) => void
  ) => {
    stopPreviewPlayback();
    setSampleError(null);
    setVerseAudioError(null);

    const activeErrors = TRANSLATIONS[language].errors;
    const audio = new Audio(url);
    audio.crossOrigin = 'anonymous';
    previewAudioRef.current = audio;
    setPreviewTarget(target);

    audio.addEventListener('ended', () => {
      if (previewAudioRef.current === audio) {
        previewAudioRef.current = null;
        setPreviewTarget(null);
      }
    });

    audio.addEventListener('error', () => {
      if (previewAudioRef.current === audio) {
        previewAudioRef.current = null;
        setPreviewTarget(null);
        onErrorMessage(activeErrors.streamAudioFailed);
      }
    });

    audio.play().catch(() => {
      if (previewAudioRef.current === audio) {
        previewAudioRef.current = null;
        setPreviewTarget(null);
        onErrorMessage(activeErrors.playbackBlocked);
      }
    });
  };

  const handleToggleReciterSample = (reciter: Reciter) => {
    if (previewTarget?.kind === 'reciter' && previewTarget.reciterId === reciter.id) {
      stopPreviewPlayback();
      return;
    }
    const sampleSurah = selectedSurah?.number ?? 1;
    const sampleAyah = selectedSurah ? fromAyah : 1;
    const url = buildVerseAudioUrl(reciter.subfolder, sampleSurah, sampleAyah);
    playSingleAudioUrl(url, { kind: 'reciter', reciterId: reciter.id }, setSampleError);
  };

  const handleTogglePlayVerse = (ayahNumber: number) => {
    if (!selectedSurah) return;
    if (previewTarget?.kind === 'verse' && previewTarget.ayahNumber === ayahNumber) {
      stopPreviewPlayback();
      return;
    }
    const url = buildVerseAudioUrl(selectedReciter.subfolder, selectedSurah.number, ayahNumber);
    playSingleAudioUrl(url, { kind: 'verse', ayahNumber }, setVerseAudioError);
  };

  const handleGenerateAudio = async () => {
    if (!selectedSurah || isGenerating) return;

    stopPreviewPlayback();
    mergeAbortRef.current?.abort();
    const controller = new AbortController();
    mergeAbortRef.current = controller;

    const totalVerses = toAyah - fromAyah + 1;
    setIsGenerating(true);
    setMergeError(null);
    setMergeProgress({
      stage: 'fetching',
      percent: 2,
      currentVerseIndex: 1,
      totalVerses,
      currentAyahNumber: fromAyah,
      message: t.mergeProgress.fetching(1, totalVerses, fromAyah),
    });

    const targetSignature = currentSelectionSignature;

    try {
      const output = await mergeVersesToMp3({
        surah: selectedSurah,
        fromAyah,
        toAyah,
        reciter: selectedReciter,
        pauseBetweenVersesSeconds: pauseSeconds,
        language,
        onProgress: (progressUpdate) => {
          setMergeProgress(progressUpdate);
        },
        signal: controller.signal,
      });

      setMergedResult(output);
      setMergedSignature(targetSignature);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setMergeProgress(null);
        return;
      }
      if (err instanceof AudioMergeError) {
        setMergeError(err.message);
      } else {
        setMergeError(err instanceof Error ? err.message : t.errors.unexpectedMerge);
      }
    } finally {
      if (mergeAbortRef.current === controller) {
        mergeAbortRef.current = null;
      }
      setIsGenerating(false);
    }
  };

  const handleCancelMerge = () => {
    mergeAbortRef.current?.abort();
    setIsGenerating(false);
    setMergeProgress(null);
  };

  const handleDownloadMp3 = () => {
    if (!mergedResult) return;
    const link = document.createElement('a');
    link.href = mergedResult.objectUrl;
    link.download = mergedResult.fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleHeaderGenerateClick = () => {
    const exportSection = document.getElementById('export');
    exportSection?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    void handleGenerateAudio();
  };

  const resultIsStale =
    mergedResult !== null &&
    mergedSignature !== null &&
    mergedSignature !== currentSelectionSignature;

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col bg-[#F8F9F7] text-slate-900"
    >
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-20 bg-[#F8F9F7]/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-emerald-800 shrink-0"
            >
              <rect
                x="3.5"
                y="3.5"
                width="17"
                height="17"
                rx="4"
                stroke="currentColor"
                strokeWidth="1.75"
              />
              <path
                d="M12 7.25L16.75 12L12 16.75L7.25 12L12 7.25Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle cx="12" cy="12" r="1.5" fill="currentColor" />
            </svg>
            <span>{t.brandName}</span>
          </a>

          <nav
            aria-label={t.nav.workspaceAria}
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#select-verses"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.verses}
            </a>
            <a
              href="#reciters"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.reciters}
            </a>
            <a
              href="#preview"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.preview}
            </a>
            <a
              href="#export"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.export}
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              disabled={!selectedSurah || isGenerating}
              onClick={handleHeaderGenerateClick}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-55 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 focus-visible:outline-offset-2"
            >
              {isGenerating ? t.audioExport.generatingShort : t.audioExport.generateAudio}
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        {/* Serene Workspace Header + Language Switcher */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {t.hero.title}
            </h1>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {t.hero.subtitle}
            </p>
          </div>

          <div
            role="group"
            aria-label={t.hero.languageLabel}
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start sm:self-end shrink-0"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                language === 'en'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ar')}
              aria-pressed={language === 'ar'}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                language === 'ar'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              العربية
            </button>
          </div>
        </div>

        {/* 12-Column Responsive Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Studio Controls Column */}
          <div className="lg:col-span-5 space-y-6">
            <SurahSelector
              language={language}
              surahs={surahs}
              loadingSurahs={loadingSurahs}
              surahError={surahError}
              onRetrySurahs={() => setSurahFetchAttempt((n) => n + 1)}
              selectedSurah={selectedSurah}
              fromAyah={fromAyah}
              toAyah={toAyah}
              batchCapNotice={batchCapNotice}
              onSelectSurah={handleSelectSurah}
              onChangeFromAyah={handleChangeFromAyah}
              onChangeToAyah={handleChangeToAyah}
              onApplyPreset={handleApplyPreset}
            />

            <ReciterSelector
              language={language}
              selectedReciter={selectedReciter}
              onSelectReciter={(reciter) => {
                setSelectedReciter(reciter);
                setMergeError(null);
              }}
              previewingReciterId={
                previewTarget?.kind === 'reciter' ? previewTarget.reciterId : null
              }
              onToggleReciterSample={handleToggleReciterSample}
              sampleError={sampleError}
            />

            <AudioExportPanel
              language={language}
              surah={selectedSurah}
              fromAyah={fromAyah}
              toAyah={toAyah}
              reciter={selectedReciter}
              pauseSeconds={pauseSeconds}
              onChangePauseSeconds={setPauseSeconds}
              isGenerating={isGenerating}
              progress={mergeProgress}
              error={mergeError}
              result={mergedResult}
              resultIsStale={resultIsStale}
              onGenerate={() => {
                void handleGenerateAudio();
              }}
              onCancel={handleCancelMerge}
              onDownload={handleDownloadMp3}
            />
          </div>

          {/* Live Verse Preview Manuscript Column */}
          <div className="lg:col-span-7">
            <VersePreview
              language={language}
              surah={selectedSurah}
              verses={verses}
              fromAyah={fromAyah}
              toAyah={toAyah}
              loading={loadingSurahs || loadingVerses}
              error={verseError}
              onRetry={() => setVerseFetchAttempt((n) => n + 1)}
              showTranslation={showTranslation}
              onToggleTranslation={setShowTranslation}
              playingAyahNumber={
                previewTarget?.kind === 'verse' ? previewTarget.ayahNumber : null
              }
              onTogglePlayVerse={handleTogglePlayVerse}
              verseAudioError={verseAudioError}
            />
          </div>
        </div>
      </main>

      {/* Quiet Attribution Footer */}
      <footer className="border-t border-slate-200/80 bg-[#F8F9F7] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>{t.footer.tagline}</span>
          <span>{t.footer.attribution}</span>
        </div>
      </footer>
    </div>
  );
}
