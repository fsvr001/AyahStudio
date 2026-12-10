export interface Reciter {
  id: string;
  name: string;
  arabicName: string;
  subfolder: string;
  style: string;
  bitrateLabel: string;
  bitrateKbps: number;
  origin: string;
}

export const EVERYAYAH_BASE_URL = 'https://everyayah.com/data';

export const RECITERS: readonly Reciter[] = [
  {
    id: 'alafasy',
    name: 'Mishary Rashid Alafasy',
    arabicName: 'مشاري راشد العفاسي',
    subfolder: 'Alafasy_128kbps',
    style: 'Murattal',
    bitrateLabel: '128 kbps',
    bitrateKbps: 128,
    origin: 'Kuwait',
  },
  {
    id: 'abdul-basit',
    name: 'Abdul Basit (Murattal)',
    arabicName: 'عبد الباسط عبد الصمد',
    subfolder: 'Abdul_Basit_Murattal_192kbps',
    style: 'Murattal',
    bitrateLabel: '192 kbps',
    bitrateKbps: 192,
    origin: 'Egypt',
  },
  {
    id: 'al-sudais',
    name: 'Abdul Rahman Al-Sudais',
    arabicName: 'عبد الرحمن السديس',
    subfolder: 'Abdurrahmaan_As-Sudais_192kbps',
    style: 'Murattal',
    bitrateLabel: '192 kbps',
    bitrateKbps: 192,
    origin: 'Saudi Arabia',
  },
  {
    id: 'al-shuraim',
    name: 'Saud Al-Shuraim',
    arabicName: 'سعود الشريم',
    subfolder: 'Saood_ash-Shuraym_128kbps',
    style: 'Murattal',
    bitrateLabel: '128 kbps',
    bitrateKbps: 128,
    origin: 'Saudi Arabia',
  },
  {
    id: 'al-muaiqly',
    name: 'Maher Al Muaiqly',
    arabicName: 'ماهر المعيقلي',
    subfolder: 'MaherAlMuaiqly128kbps',
    style: 'Murattal',
    bitrateLabel: '128 kbps',
    bitrateKbps: 128,
    origin: 'Saudi Arabia',
  },
  {
    id: 'al-ghamdi',
    name: 'Saad Al-Ghamdi',
    arabicName: 'سعد الغامدي',
    subfolder: 'Ghamadi_40kbps',
    style: 'Murattal',
    bitrateLabel: '40 kbps',
    bitrateKbps: 128,
    origin: 'Saudi Arabia',
  },
  {
    id: 'al-dosari',
    name: 'Yasser Al-Dosari',
    arabicName: 'ياسر الدوسري',
    subfolder: 'Yasser_Ad-Dussary_128kbps',
    style: 'Murattal',
    bitrateLabel: '128 kbps',
    bitrateKbps: 128,
    origin: 'Saudi Arabia',
  },
  {
    id: 'al-qatami',
    name: 'Nasser Al-Qatami',
    arabicName: 'ناصر القطامي',
    subfolder: 'Nasser_Alqatami_128kbps',
    style: 'Murattal',
    bitrateLabel: '128 kbps',
    bitrateKbps: 128,
    origin: 'Saudi Arabia',
  },
  {
    id: 'al-husary',
    name: 'Mahmoud Khalil Al-Husary',
    arabicName: 'محمود خليل الحصري',
    subfolder: 'Husary_128kbps',
    style: 'Murattal',
    bitrateLabel: '128 kbps',
    bitrateKbps: 128,
    origin: 'Egypt',
  },
  {
    id: 'el-minshawi',
    name: 'Mohamed Siddiq El-Minshawi (Murattal)',
    arabicName: 'محمد صديق المنشاوي',
    subfolder: 'Minshawy_Murattal_128kbps',
    style: 'Murattal',
    bitrateLabel: '128 kbps',
    bitrateKbps: 128,
    origin: 'Egypt',
  },
] as const;

export function padQuranNumber(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(3, '0');
}

/**
 * Maps a user-facing Ayah number to the EveryAyah audio file index.
 * Surah Al-Fatihah excludes Bismillah (001001.mp3), so Ayah 1 starts at 001002.mp3.
 */
export function resolveEveryAyahNumber(surahNumber: number, ayahNumber: number): number {
  return surahNumber === 1 ? ayahNumber + 1 : ayahNumber;
}

export function buildVerseAudioUrl(
  subfolder: string,
  surahNumber: number,
  ayahNumber: number
): string {
  const sss = padQuranNumber(surahNumber);
  const aaa = padQuranNumber(resolveEveryAyahNumber(surahNumber, ayahNumber));
  return `${EVERYAYAH_BASE_URL}/${subfolder}/${sss}${aaa}.mp3`;
}

export function buildExportFileName(
  surahEnglishName: string,
  fromAyah: number,
  toAyah: number,
  reciterName: string
): string {
  const cleanSegment = (input: string) =>
    input
      .replace(/[()]/g, '')
      .replace(/[^a-zA-Z0-9-]+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');

  const surahPart = cleanSegment(surahEnglishName) || 'Surah';
  const reciterPart = cleanSegment(reciterName) || 'Reciter';
  return `${surahPart}_Ayah_${fromAyah}-${toAyah}_${reciterPart}.mp3`;
}
