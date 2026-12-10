import { Check, Square, Volume2 } from 'lucide-react';
import { RECITERS, type Reciter } from '../data/reciters';
import { TRANSLATIONS, type Language } from '../i18n/translations';

interface ReciterSelectorProps {
  language: Language;
  selectedReciter: Reciter;
  onSelectReciter: (reciter: Reciter) => void;
  previewingReciterId: string | null;
  onToggleReciterSample: (reciter: Reciter) => void;
  sampleError: string | null;
}

export function ReciterSelector({
  language,
  selectedReciter,
  onSelectReciter,
  previewingReciterId,
  onToggleReciterSample,
  sampleError,
}: ReciterSelectorProps) {
  const t = TRANSLATIONS[language].reciterSelector;
  const isArabic = language === 'ar';

  return (
    <section
      id="reciters"
      className="bg-white border border-slate-200/85 rounded-xl p-6 scroll-mt-24"
    >
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2 className="text-base font-semibold tracking-tight text-slate-900">
          {t.heading}
        </h2>
        <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
          {t.voicesCount(RECITERS.length)}
        </span>
      </div>

      {sampleError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs text-amber-900"
        >
          {sampleError}
        </div>
      )}

      <div
        role="radiogroup"
        aria-label={t.radioGroupAria}
        className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto studio-scroll -mx-2 px-2"
      >
        {RECITERS.map((reciter) => {
          const isSelected = reciter.id === selectedReciter.id;
          const isPreviewing = previewingReciterId === reciter.id;
          const displayName = isArabic ? reciter.arabicName : reciter.name;
          const localizedOrigin = t.origins[reciter.origin] ?? reciter.origin;

          return (
            <div
              key={reciter.id}
              className={`flex items-center justify-between gap-3 py-2.5 px-2.5 rounded-lg transition-colors ${
                isSelected ? 'bg-emerald-50/70' : 'hover:bg-slate-50/80'
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectReciter(reciter)}
                className="flex items-center gap-3 min-w-0 flex-1 text-start focus-visible:outline-2 focus-visible:outline-emerald-700 focus-visible:outline-offset-2 rounded-md cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'border-emerald-800 bg-emerald-800 text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-sm truncate ${
                        isSelected ? 'font-semibold text-emerald-950' : 'font-medium text-slate-800'
                      }`}
                    >
                      {displayName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5 flex-wrap">
                    {!isArabic && (
                      <>
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-sm text-slate-600 leading-none"
                        >
                          {reciter.arabicName}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                      </>
                    )}
                    <span className="tabular-nums" dir="ltr">
                      {reciter.bitrateLabel}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span>{localizedOrigin}</span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onToggleReciterSample(reciter)}
                aria-label={
                  isPreviewing ? t.stopSampleAria(displayName) : t.playSampleAria(displayName)
                }
                title={isPreviewing ? t.stopSampleTitle : t.playSampleTitle}
                className={`min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md border text-xs transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                  isPreviewing
                    ? 'border-emerald-700 bg-emerald-800 text-white'
                    : 'border-slate-200 bg-white text-slate-500 hover:text-emerald-800 hover:border-emerald-300'
                }`}
              >
                {isPreviewing ? (
                  <Square className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
