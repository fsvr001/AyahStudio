import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Info, Search, X } from 'lucide-react';
import {
  normalizeArabicForSearch,
  TRANSLATIONS,
  type Language,
} from '../i18n/translations';
import type { SurahSummary } from '../services/quranApi';

export const MAX_VERSES_PER_BATCH = 20;

interface SurahSelectorProps {
  language: Language;
  surahs: SurahSummary[];
  loadingSurahs: boolean;
  surahError: string | null;
  onRetrySurahs: () => void;
  selectedSurah: SurahSummary | null;
  fromAyah: number;
  toAyah: number;
  batchCapNotice: string | null;
  onSelectSurah: (surah: SurahSummary) => void;
  onChangeFromAyah: (value: number) => void;
  onChangeToAyah: (value: number) => void;
  onApplyPreset: (from: number, to: number) => void;
}

export function SurahSelector({
  language,
  surahs,
  loadingSurahs,
  surahError,
  onRetrySurahs,
  selectedSurah,
  fromAyah,
  toAyah,
  batchCapNotice,
  onSelectSurah,
  onChangeFromAyah,
  onChangeToAyah,
  onApplyPreset,
}: SurahSelectorProps) {
  const t = TRANSLATIONS[language].surahSelector;
  const isArabic = language === 'ar';

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredSurahs = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return surahs;

    const lower = trimmed.toLowerCase();
    const normalizedArabicQuery = normalizeArabicForSearch(trimmed);

    return surahs.filter((surah) => {
      const normalizedArabicName = normalizeArabicForSearch(surah.name);
      return (
        String(surah.number) === lower ||
        String(surah.number).startsWith(lower) ||
        surah.englishName.toLowerCase().includes(lower) ||
        surah.englishNameTranslation.toLowerCase().includes(lower) ||
        surah.name.includes(trimmed) ||
        (normalizedArabicQuery.length > 0 &&
          normalizedArabicName.includes(normalizedArabicQuery))
      );
    });
  }, [surahs, query]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, dropdownOpen]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (dropdownOpen) {
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    } else {
      setQuery('');
    }
  }, [dropdownOpen]);

  const totalAyahs = selectedSurah?.numberOfAyahs ?? 0;
  const selectedCount = totalAyahs > 0 ? Math.max(1, toAyah - fromAyah + 1) : 0;

  const ayahOptions = useMemo(() => {
    return Array.from({ length: totalAyahs }, (_, idx) => idx + 1);
  }, [totalAyahs]);

  const handleSelectOption = (surah: SurahSummary) => {
    onSelectSurah(surah);
    setDropdownOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, Math.max(0, filteredSurahs.length - 1)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (event.key === 'Enter' && filteredSurahs[highlightedIndex]) {
      event.preventDefault();
      handleSelectOption(filteredSurahs[highlightedIndex]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setDropdownOpen(false);
    }
  };

  const canShiftNextBatch = selectedSurah !== null && toAyah < selectedSurah.numberOfAyahs;
  const canSelectFullSurah =
    selectedSurah !== null && selectedSurah.numberOfAyahs <= MAX_VERSES_PER_BATCH;

  return (
    <section
      id="select-verses"
      className="bg-white border border-slate-200/85 rounded-xl p-6 scroll-mt-24"
    >
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <h2 className="text-base font-semibold tracking-tight text-slate-900">
          {t.heading}
        </h2>
        <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
          {t.metaSummary(MAX_VERSES_PER_BATCH)}
        </span>
      </div>

      {surahError ? (
        <div className="rounded-lg border border-red-200 bg-red-50/70 p-4 text-sm text-red-800">
          <p className="font-medium">{t.loadErrorTitle}</p>
          <p className="mt-1 text-red-700/90 text-xs leading-relaxed">{surahError}</p>
          <button
            type="button"
            onClick={onRetrySurahs}
            className="mt-3 inline-flex items-center px-3 py-1.5 text-xs font-medium text-red-900 bg-white border border-red-200 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
          >
            {t.retry}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Searchable Surah Combobox */}
          <div ref={containerRef} className="relative">
            <label
              htmlFor="surah-trigger"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              {t.surahLabel}
            </label>
            <button
              id="surah-trigger"
              type="button"
              disabled={loadingSurahs || surahs.length === 0}
              onClick={() => setDropdownOpen((open) => !open)}
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
              className="w-full min-h-[44px] flex items-center justify-between gap-3 px-3.5 py-2.5 text-start bg-white border border-slate-200 rounded-lg hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-emerald-700 focus-visible:outline-offset-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loadingSurahs || !selectedSurah ? (
                <span className="text-sm text-slate-400">{t.loadingSurahs}</span>
              ) : (
                <span className="flex items-center justify-between gap-3 w-full min-w-0">
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0 w-6">
                      {String(selectedSurah.number).padStart(2, '0')}
                    </span>
                    {isArabic ? (
                      <>
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-lg font-bold text-slate-900 leading-none truncate"
                        >
                          {selectedSurah.name}
                        </span>
                        <span className="text-xs text-slate-500 truncate hidden sm:inline">
                          {selectedSurah.englishName}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {selectedSurah.englishName}
                        </span>
                        <span className="text-xs text-slate-500 truncate hidden sm:inline">
                          {selectedSurah.englishNameTranslation}
                        </span>
                      </>
                    )}
                  </span>
                  <span className="flex items-center gap-2.5 shrink-0">
                    {!isArabic && (
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-base text-emerald-900 leading-none"
                      >
                        {selectedSurah.name}
                      </span>
                    )}
                    <span className="text-xs text-slate-400 tabular-nums whitespace-nowrap">
                      {t.versesShort(selectedSurah.numberOfAyahs)}
                    </span>
                  </span>
                </span>
              )}
              <ChevronDown
                className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div
                role="dialog"
                aria-label={t.searchDialogAria}
                className="absolute z-30 mt-1.5 w-full bg-white border border-slate-200 rounded-xl shadow-lg shadow-slate-900/8 overflow-hidden"
              >
                <div className="flex items-center gap-2 px-3 py-2.5 border-b border-slate-100 bg-slate-50/60">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={t.searchPlaceholder}
                    className="w-full text-sm text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label={t.clearSearchAria}
                      className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <ul
                  role="listbox"
                  aria-label={t.surahOptionsAria}
                  className="max-h-72 overflow-y-auto studio-scroll divide-y divide-slate-100/80"
                >
                  {filteredSurahs.length === 0 ? (
                    <li className="px-4 py-6 text-center text-sm text-slate-500">
                      {t.noMatch(query)}
                    </li>
                  ) : (
                    filteredSurahs.map((surah, idx) => {
                      const isSelected = selectedSurah?.number === surah.number;
                      const isHighlighted = idx === highlightedIndex;
                      return (
                        <li key={surah.number} role="option" aria-selected={isSelected}>
                          <button
                            type="button"
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            onClick={() => handleSelectOption(surah)}
                            className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-start transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-50/80 text-emerald-950'
                                : isHighlighted
                                ? 'bg-slate-50 text-slate-900'
                                : 'text-slate-800 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`font-mono text-xs tabular-nums w-6 shrink-0 ${
                                  isSelected ? 'text-emerald-700 font-semibold' : 'text-slate-400'
                                }`}
                              >
                                {String(surah.number).padStart(2, '0')}
                              </span>
                              <div className="min-w-0">
                                {isArabic ? (
                                  <>
                                    <div className="font-arabic text-base font-bold leading-snug truncate">
                                      {surah.name}
                                    </div>
                                    <div className="text-xs text-slate-500 truncate">
                                      {surah.englishName} · {t.versesCount(surah.numberOfAyahs)}
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    <div className="text-sm font-medium truncate">
                                      {surah.englishName}
                                    </div>
                                    <div className="text-xs text-slate-500 truncate">
                                      {surah.englishNameTranslation} ·{' '}
                                      {t.versesCount(surah.numberOfAyahs)}
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                            {!isArabic ? (
                              <span
                                dir="rtl"
                                lang="ar"
                                className="font-arabic text-lg text-slate-800 shrink-0 leading-none"
                              >
                                {surah.name}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400 tabular-nums shrink-0 whitespace-nowrap">
                                {t.versesShort(surah.numberOfAyahs)}
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>
            )}
          </div>

          {/* From Ayah & To Ayah dropdowns */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="from-ayah-select"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                {t.fromAyah}
              </label>
              <div className="relative">
                <select
                  id="from-ayah-select"
                  value={fromAyah}
                  disabled={!selectedSurah}
                  onChange={(e) => onChangeFromAyah(Number(e.target.value))}
                  className="w-full min-h-[42px] appearance-none bg-white border border-slate-200 rounded-lg ps-3.5 pe-9 py-2 text-sm font-medium text-slate-900 tabular-nums hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-emerald-700 focus-visible:outline-offset-2 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {ayahOptions.map((num) => (
                    <option key={num} value={num}>
                      {t.ayahItem(num)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div>
              <label
                htmlFor="to-ayah-select"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                {t.toAyah}
              </label>
              <div className="relative">
                <select
                  id="to-ayah-select"
                  value={toAyah}
                  disabled={!selectedSurah}
                  onChange={(e) => onChangeToAyah(Number(e.target.value))}
                  className="w-full min-h-[42px] appearance-none bg-white border border-slate-200 rounded-lg ps-3.5 pe-9 py-2 text-sm font-medium text-slate-900 tabular-nums hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-emerald-700 focus-visible:outline-offset-2 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {ayahOptions.map((num) => (
                    <option key={num} value={num}>
                      {t.ayahItem(num)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              </div>
            </div>
          </div>

          {/* Selection summary & subtle range quick-controls */}
          {selectedSurah && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <div className="text-xs text-slate-600 tabular-nums">
                <span className="font-semibold text-slate-900">
                  {t.versesCount(selectedCount)}
                </span>
                <span className="mx-1.5 text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span>{t.rangeSummary(fromAyah, toAyah, selectedSurah.numberOfAyahs)}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onApplyPreset(1, Math.min(5, selectedSurah.numberOfAyahs))}
                  className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/70 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t.presetFirst5}
                </button>
                {canShiftNextBatch && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextFrom = toAyah + 1;
                      const nextTo = Math.min(selectedSurah.numberOfAyahs, nextFrom + 4);
                      onApplyPreset(nextFrom, nextTo);
                    }}
                    className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/70 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {t.presetNext5}
                  </button>
                )}
                {canSelectFullSurah && (
                  <button
                    type="button"
                    onClick={() => onApplyPreset(1, selectedSurah.numberOfAyahs)}
                    className="px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-50 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {t.presetFullSurah}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Helpful notice when the 20-verse batch cap is reached or triggered */}
          {(batchCapNotice || selectedCount >= MAX_VERSES_PER_BATCH) && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 leading-relaxed"
            >
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                {batchCapNotice ?? t.maxBatchDefaultNotice(MAX_VERSES_PER_BATCH)}
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
