import {
  AlertTriangle,
  Download,
  Film,
  Loader2,
  Music,
  RefreshCw,
  X,
} from 'lucide-react';
import type { Reciter } from '../data/reciters';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import type { SurahSummary } from '../services/quranApi';
import {
  formatDuration,
  formatFileSize,
  type MergeProgress,
  type MergedAudioResult,
} from '../utils/audioMerger';

interface AudioExportPanelProps {
  language: Language;
  surah: SurahSummary | null;
  fromAyah: number;
  toAyah: number;
  reciter: Reciter;
  pauseSeconds: number;
  onChangePauseSeconds: (seconds: number) => void;
  isGenerating: boolean;
  progress: MergeProgress | null;
  error: string | null;
  result: MergedAudioResult | null;
  resultIsStale: boolean;
  onGenerate: () => void;
  onCancel: () => void;
  onDownload: () => void;
}

export function AudioExportPanel({
  language,
  surah,
  fromAyah,
  toAyah,
  reciter,
  pauseSeconds,
  onChangePauseSeconds,
  isGenerating,
  progress,
  error,
  result,
  resultIsStale,
  onGenerate,
  onCancel,
  onDownload,
}: AudioExportPanelProps) {
  const t = TRANSLATIONS[language].audioExport;
  const surahT = TRANSLATIONS[language].surahSelector;
  const isArabic = language === 'ar';

  const verseCount = surah ? Math.max(1, toAyah - fromAyah + 1) : 0;
  const reciterShortName = isArabic
    ? reciter.arabicName.split(' ')[0]
    : reciter.name.split(' ')[0];

  const pauseOptions = [
    { label: t.pauseSeamless, value: 0 },
    { label: t.pauseHalf, value: 0.5 },
    { label: t.pauseOne, value: 1.0 },
  ] as const;

  return (
    <section
      id="export"
      className="bg-white border border-slate-200/85 rounded-xl p-6 scroll-mt-24"
    >
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <h2 className="text-base font-semibold tracking-tight text-slate-900">
          {t.heading}
        </h2>
        <span className="text-xs text-slate-500 whitespace-nowrap">{t.subtitle}</span>
      </div>

      {/* Verse Transition Spacing Control */}
      <div className="mb-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-medium text-slate-600">{t.gapLabel}</span>
          <span className="text-xs text-slate-400 tabular-nums">
            {surahT.versesCount(verseCount)} · {reciterShortName}
          </span>
        </div>
        <div
          role="group"
          aria-label={t.gapAria}
          className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {pauseOptions.map((option) => {
            const active = pauseSeconds === option.value;
            return (
              <button
                key={option.value}
                type="button"
                disabled={isGenerating}
                onClick={() => onChangePauseSeconds(option.value)}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Action & Phase 2 Video Placeholder */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={!surah || isGenerating}
            onClick={onGenerate}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 rounded-lg transition-colors disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 focus-visible:outline-offset-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.generatingFull}</span>
              </>
            ) : (
              <>
                <Music className="w-4 h-4" />
                <span>{t.generateAudio}</span>
              </>
            )}
          </button>

          {isGenerating && (
            <button
              type="button"
              onClick={onCancel}
              aria-label={t.cancelAria}
              className="min-h-[44px] px-3.5 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.cancel}</span>
            </button>
          )}
        </div>

        {/* Phase 2 Disabled Video Render Button */}
        <button
          type="button"
          disabled
          aria-disabled="true"
          title={t.videoTitle}
          className="w-full min-h-[42px] inline-flex items-center justify-between gap-3 px-4 py-2 text-xs font-medium text-slate-400 bg-slate-50 border border-slate-200/80 rounded-lg cursor-not-allowed"
        >
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <Film className="w-3.5 h-3.5 text-slate-400" />
            <span>{t.generateVideo}</span>
          </span>
          <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap">
            {t.comingSoonPhase2}
          </span>
        </button>
      </div>

      {/* Live Progress Bar */}
      {isGenerating && progress && (
        <div className="mt-5 pt-4 border-t border-slate-100" aria-live="polite">
          <div className="flex items-center justify-between gap-2 text-xs mb-2">
            <span className="font-medium text-slate-700 truncate">{progress.message}</span>
            <span className="font-mono text-slate-500 tabular-nums shrink-0" dir="ltr">
              {progress.percent}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 w-full bg-slate-100 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-emerald-700 rounded-full transition-all duration-200 ease-out"
              style={{ width: `${Math.max(4, progress.percent)}%` }}
            />
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !isGenerating && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-200 bg-red-50/75 p-4 text-xs text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-red-950">{t.errorTitle}</p>
              <p className="mt-1 text-red-800/90 leading-relaxed">{error}</p>
              <button
                type="button"
                onClick={onGenerate}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-900 bg-white border border-red-200 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {t.retryMerge}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Combined Audio Player & Download */}
      {result && !isGenerating && (
        <div className="mt-5 pt-5 border-t border-slate-100 space-y-4">
          {resultIsStale && (
            <div className="rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
              {t.staleWarning}
            </div>
          )}

          <div>
            <p
              dir="ltr"
              className={`text-xs font-semibold text-slate-900 truncate ${
                isArabic ? 'text-right' : 'text-left'
              }`}
              title={result.fileName}
            >
              {result.fileName}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 tabular-nums">
              <span dir="ltr">{formatDuration(result.durationSeconds)}</span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span dir="ltr">{formatFileSize(result.byteSize)}</span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>{t.bitrateMp3(result.bitrateKbps)}</span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>{surahT.versesCount(result.verseCount)}</span>
            </div>
          </div>

          <audio
            key={result.objectUrl}
            controls
            preload="metadata"
            src={result.objectUrl}
            className="w-full h-10 accent-emerald-800"
          />

          <button
            type="button"
            onClick={onDownload}
            className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-emerald-950 bg-emerald-50 hover:bg-emerald-100/90 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 focus-visible:outline-offset-2"
          >
            <Download className="w-4 h-4 text-emerald-800" />
            <span>{t.downloadMp3}</span>
          </button>
        </div>
      )}
    </section>
  );
}
