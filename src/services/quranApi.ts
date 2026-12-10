export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan' | string;
}

export interface VersePair {
  numberInSurah: number;
  globalNumber: number;
  arabicText: string;
  englishText: string;
  juz: number;
  page: number;
}

export interface SurahEditionData {
  surah: SurahSummary;
  verses: VersePair[];
}

interface AlQuranApiResponse<T> {
  code: number;
  status: string;
  data: T;
}

interface RawAyah {
  number: number;
  numberInSurah: number;
  text: string;
  juz: number;
  page: number;
}

interface RawSurahEdition extends SurahSummary {
  ayahs: RawAyah[];
}

export const ALQURAN_API_BASE = 'https://api.alquran.cloud/v1';
export const BISMILLAH_UTHMANI = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

let cachedSurahs: SurahSummary[] | null = null;
const surahEditionsCache = new Map<number, SurahEditionData>();

function normalizeAyahArabicText(
  text: string,
  surahNumber: number,
  numberInSurah: number
): string {
  const trimmed = text.replace(/^\uFEFF/, '').trim();
  // Strip Bismillah prefix from verse 1 of every surah where AlQuran Cloud prepends it.
  if (surahNumber !== 9 && numberInSurah === 1) {
    if (trimmed.startsWith(BISMILLAH_UTHMANI)) {
      const stripped = trimmed.slice(BISMILLAH_UTHMANI.length).trim();
      if (stripped.length > 0) {
        return stripped;
      }
    }
  }
  return trimmed;
}

export async function fetchSurahs(signal?: AbortSignal): Promise<SurahSummary[]> {
  if (cachedSurahs) {
    return cachedSurahs;
  }

  const response = await fetch(`${ALQURAN_API_BASE}/surah`, { signal });
  if (!response.ok) {
    throw new Error(
      `Unable to load Surah directory (HTTP ${response.status}). Please check your connection and try again.`
    );
  }

  const payload = (await response.json()) as AlQuranApiResponse<SurahSummary[]>;
  if (!Array.isArray(payload.data) || payload.data.length === 0) {
    throw new Error('The Quran API returned an unexpected Surah list.');
  }

  // Exclude Bismillah from Al-Fatihah's verse count so Ayah 1 begins with Al-Hamd.
  cachedSurahs = payload.data.map((surah) =>
    surah.number === 1
      ? { ...surah, numberOfAyahs: Math.max(1, surah.numberOfAyahs - 1) }
      : surah
  );
  return cachedSurahs;
}

export async function fetchSurahVerses(
  surahNumber: number,
  signal?: AbortSignal
): Promise<SurahEditionData> {
  const cached = surahEditionsCache.get(surahNumber);
  if (cached) {
    return cached;
  }

  const url = `${ALQURAN_API_BASE}/surah/${surahNumber}/editions/quran-uthmani,en.sahih`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(
      `Unable to load verses for Surah ${surahNumber} (HTTP ${response.status}). Please try again.`
    );
  }

  const payload = (await response.json()) as AlQuranApiResponse<RawSurahEdition[]>;
  if (!Array.isArray(payload.data) || payload.data.length < 2) {
    throw new Error('The Quran API returned incomplete verse editions.');
  }

  const [arabicEdition, englishEdition] = payload.data;
  const englishByVerse = new Map<number, string>();
  for (const ayah of englishEdition.ayahs) {
    englishByVerse.set(ayah.numberInSurah, ayah.text.replace(/^\uFEFF/, '').trim());
  }

  // Exclude Bismillah (raw Ayah 1 of Surah Al-Fatihah) and shift remaining verses to 1..6.
  const filteredArabicAyahs =
    surahNumber === 1
      ? arabicEdition.ayahs.filter((ayah) => ayah.numberInSurah !== 1)
      : arabicEdition.ayahs;

  const verses: VersePair[] = filteredArabicAyahs.map((ayah) => {
    const displayNumber = surahNumber === 1 ? ayah.numberInSurah - 1 : ayah.numberInSurah;
    return {
      numberInSurah: displayNumber,
      globalNumber: ayah.number,
      arabicText: normalizeAyahArabicText(ayah.text, surahNumber, ayah.numberInSurah),
      englishText: englishByVerse.get(ayah.numberInSurah) ?? '',
      juz: ayah.juz,
      page: ayah.page,
    };
  });

  const result: SurahEditionData = {
    surah: {
      number: arabicEdition.number,
      name: arabicEdition.name,
      englishName: arabicEdition.englishName,
      englishNameTranslation: arabicEdition.englishNameTranslation,
      numberOfAyahs: verses.length,
      revelationType: arabicEdition.revelationType,
    },
    verses,
  };

  surahEditionsCache.set(surahNumber, result);
  return result;
}

export function toArabicIndicDigits(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((ch) => (ch >= '0' && ch <= '9' ? arabicDigits[Number(ch)] : ch))
    .join('');
}
