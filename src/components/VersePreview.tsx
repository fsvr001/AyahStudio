import { AlertCircle, BookOpen, Pause, Play, RefreshCw } from 'lucide-react';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import {
  toArabicIndicDigits,
  type SurahSummary,
  type VersePair,
} from '../services/quranApi';

interface VersePreviewProps {
  language: Language;
  surah: SurahSummary | null;
  verses: VersePair[];
  fromAyah: number;
  toAyah: number;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  showTranslation: boolean;
  onToggleTranslation: (show: boolean) => void;
  playingAyahNumber: number | null;
  onTogglePlayVerse: (ayahNumber: number) => void;
  verseAudioError: string | null;
}

export function VersePreview({
  language,
  surah,
  verses,
  fromAyah,
  toAyah,
  loading,
  error,
  onRetry,
  showTranslation,
  onToggleTranslation,
  playingAyahNumber,
  onTogglePlayVerse,
  verseAudioError,
}: VersePreviewProps) {
  const t = TRANSLATIONS[language].versePreview;
  const isArabic = language === 'ar';

  const visibleVerses = verses.filter(
    (v) => v.numberInSurah >= fromAyah && v.numberInSurah <= toAyah
  );

  const revelationLabel = surah
    ? t.revelationTypes[surah.revelationType] ?? surah.revelationType
    : '';

  return (
    <section
      id="preview"
      className="bg-white border border-slate-200/85 rounded-xl overflow-hidden scroll-mt-24"
    >
      {/* Manuscript Header */}
      <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          {surah ? (
            <>
              <div className="flex items-baseline gap-3 flex-wrap">
                {isArabic ? (
                  <>
                    <h2 className="font-arabic text-2xl font-bold text-slate-900 leading-none">
                      {toArabicIndicDigits(surah.number)}. {surah.name}
                    </h2>
                    <span className="text-sm font-medium text-slate-500">
                      {surah.englishName}
                    </span>
                  </>
                ) : (
                  <>
                    <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                      {surah.number}. {surah.englishName}
                    </h2>
                    <span
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-2xl text-emerald-900 leading-none"
                    >
                      {surah.name}
                    </span>
                  </>
                )}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                {!isArabic && (
                  <>
                    <span>{surah.englishNameTranslation}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                  </>
                )}
                <span>{revelationLabel}</span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="tabular-nums">
                  {t.showingRange(fromAyah, toAyah, surah.numberOfAyahs)}
                </span>
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <div className="h-5 w-44 rounded bg-slate-100 animate-pulse" />
              <div className="h-3.5 w-64 rounded bg-slate-100 animate-pulse" />
            </div>
          )}
        </div>

        {/* Translation Visibility Segmented Control */}
        <div
          role="group"
          aria-label={t.translationToggleAria}
          className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg shrink-0"
        >
          <button
            type="button"
            onClick={() => onToggleTranslation(true)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              showTranslation
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.arabicAndEnglish}
          </button>
          <button
            type="button"
            onClick={() => onToggleTranslation(false)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              !showTranslation
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.arabicOnly}
          </button>
        </div>
      </div>

      {verseAudioError && (
        <div
          role="alert"
          className="mx-6 mt-4 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>{verseAudioError}</span>
        </div>
      )}

      {/* Body */}
      <div className="px-6 py-6 sm:px-8">
        {loading ? (
          <div className="space-y-7" aria-busy="true" aria-label={t.loadingAria}>
            {Array.from({ length: Math.min(5, Math.max(1, toAyah - fromAyah + 1)) }).map((_, i) => (
              <div key={i} className="pb-6 border-b border-slate-100 last:border-b-0 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-16 rounded bg-slate-100 animate-pulse" />
                  <div className="h-8 w-8 rounded-md bg-slate-100 animate-pulse" />
                </div>
                <div className="h-7 w-4/5 ms-auto rounded bg-slate-100 animate-pulse" />
                <div className="h-4 w-3/4 rounded bg-slate-100 animate-pulse" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="py-12 text-center max-w-md mx-auto">
            <AlertCircle className="w-8 h-8 text-red-600 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-slate-900">{t.loadErrorTitle}</h3>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t.tryAgain}
            </button>
          </div>
        ) : visibleVerses.length === 0 ? (
          <div className="py-16 text-center text-slate-500">
            <BookOpen className="w-7 h-7 mx-auto mb-2.5 text-slate-400" />
            <p className="text-sm">{t.emptyState}</p>
          </div>
        ) : (
          <div>
            <ol className="divide-y divide-slate-100">
              {visibleVerses.map((verse) => {
                const isPlaying = playingAyahNumber === verse.numberInSurah;
                return (
                  <li
                    key={verse.globalNumber}
                    className={`py-6 first:pt-1 last:pb-1 transition-colors rounded-lg ${
                      isPlaying ? 'bg-emerald-50/45 -mx-3 px-3' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                        <span className="font-mono font-medium text-emerald-900" dir="ltr">
                          {surah?.number}:{verse.numberInSurah}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span>{t.juzLabel(verse.juz)}</span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span>{t.pageLabel(verse.page)}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onTogglePlayVerse(verse.numberInSurah)}
                        aria-label={
                          isPlaying
                            ? t.pauseVerseAria(verse.numberInSurah)
                            : t.playVerseAria(verse.numberInSurah)
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                          isPlaying
                            ? 'bg-emerald-800 text-white'
                            : 'text-slate-600 hover:text-emerald-900 hover:bg-emerald-50/80'
                        }`}
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5 fill-current" />
                            <span>{t.playing}</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>{t.listen}</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Right-to-Left Uthmani Arabic Script */}
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-right text-[1.65rem] sm:text-[1.95rem] leading-[2.35] text-slate-900"
                    >
                      <span>{verse.arabicText}</span>
                      <span
                        aria-label={t.verseAria(verse.numberInSurah)}
                        className="inline-flex items-center justify-center mr-2.5 align-middle text-base sm:text-lg text-emerald-800 font-arabic select-none"
                      >
                        ﴿{toArabicIndicDigits(verse.numberInSurah)}﴾
                      </span>
                    </p>

                    {/* Sahih International Translation (always LTR) */}
                    {showTranslation && verse.englishText && (
                      <p
                        dir="ltr"
                        lang="en"
                        className="mt-4 text-left text-[15px] leading-relaxed text-slate-600 max-w-[68ch]"
                      >
                        {verse.englishText}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
