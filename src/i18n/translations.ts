export type Language = 'en' | 'ar';

export interface Translations {
  documentTitle: string;
  brandName: string;
  nav: {
    verses: string;
    reciters: string;
    preview: string;
    export: string;
    workspaceAria: string;
  };
  hero: {
    title: string;
    subtitle: string;
    languageLabel: string;
  };
  surahSelector: {
    heading: string;
    metaSummary: (maxBatch: number) => string;
    loadErrorTitle: string;
    retry: string;
    surahLabel: string;
    loadingSurahs: string;
    searchDialogAria: string;
    searchPlaceholder: string;
    clearSearchAria: string;
    surahOptionsAria: string;
    noMatch: (query: string) => string;
    versesShort: (count: number) => string;
    versesCount: (count: number) => string;
    fromAyah: string;
    toAyah: string;
    ayahItem: (num: number) => string;
    rangeSummary: (from: number, to: number, total: number) => string;
    presetFirst5: string;
    presetNext5: string;
    presetFullSurah: string;
    maxBatchDefaultNotice: (maxBatch: number) => string;
    adjustedToAyahNotice: (maxBatch: number, adjustedTo: number) => string;
    cappedToAyahNotice: (maxBatch: number, cappedTo: number) => string;
  };
  reciterSelector: {
    heading: string;
    voicesCount: (count: number) => string;
    radioGroupAria: string;
    stopSampleAria: (name: string) => string;
    playSampleAria: (name: string) => string;
    stopSampleTitle: string;
    playSampleTitle: string;
    origins: Record<string, string>;
  };
  versePreview: {
    showingRange: (from: number, to: number, total: number) => string;
    revelationTypes: Record<string, string>;
    translationToggleAria: string;
    arabicAndEnglish: string;
    arabicOnly: string;
    loadingAria: string;
    loadErrorTitle: string;
    tryAgain: string;
    emptyState: string;
    juzLabel: (juz: number) => string;
    pageLabel: (page: number) => string;
    pauseVerseAria: (ayah: number) => string;
    playVerseAria: (ayah: number) => string;
    playing: string;
    listen: string;
    verseAria: (ayah: number) => string;
  };
  audioExport: {
    heading: string;
    subtitle: string;
    gapLabel: string;
    gapAria: string;
    pauseSeamless: string;
    pauseHalf: string;
    pauseOne: string;
    generateAudio: string;
    generatingShort: string;
    generatingFull: string;
    cancel: string;
    cancelAria: string;
    generateVideo: string;
    comingSoonPhase2: string;
    videoTitle: string;
    errorTitle: string;
    retryMerge: string;
    staleWarning: string;
    bitrateMp3: (kbps: number) => string;
    downloadMp3: string;
  };
  errors: {
    surahListFallback: string;
    surahVersesFallback: string;
    streamAudioFailed: string;
    playbackBlocked: string;
    unexpectedMerge: string;
    noWebAudio: string;
    selectAtLeastOne: string;
    fetchNetwork: (surahName: string, ayah: number) => string;
    fetchHttp: (surahName: string, ayah: number, status: number) => string;
    emptyAudio: (surahName: string, ayah: number) => string;
    decodeFailed: (surahName: string, ayah: number) => string;
  };
  mergeProgress: {
    fetching: (index: number, total: number, ayah: number) => string;
    decoding: (index: number, total: number) => string;
    encodingStart: string;
    encodingPercent: (percent: number) => string;
    complete: string;
  };
  footer: {
    tagline: string;
    attribution: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    documentTitle: 'AyahStudio — Quranic Recitation & Audio Studio',
    brandName: 'AyahStudio',
    nav: {
      verses: 'Verses',
      reciters: 'Reciters',
      preview: 'Preview',
      export: 'Export',
      workspaceAria: 'Workspace sections',
    },
    hero: {
      title: 'Quranic Recitation Studio',
      subtitle:
        'Choose a Surah, verse range, and reciter to preview Uthmani script and export a single combined MP3 directly in your browser.',
      languageLabel: 'Interface language',
    },
    surahSelector: {
      heading: 'Surah & Verse Range',
      metaSummary: (maxBatch) => `114 Surahs · Max ${maxBatch} verses`,
      loadErrorTitle: 'Unable to load Surah list',
      retry: 'Retry',
      surahLabel: 'Surah',
      loadingSurahs: 'Loading Surahs…',
      searchDialogAria: 'Search Surahs',
      searchPlaceholder: 'Search by number, English, or Arabic name…',
      clearSearchAria: 'Clear search',
      surahOptionsAria: 'Surah options',
      noMatch: (query) => `No Surah matched "${query}"`,
      versesShort: (count) => `${count}v`,
      versesCount: (count) => `${count} ${count === 1 ? 'verse' : 'verses'}`,
      fromAyah: 'From Ayah',
      toAyah: 'To Ayah',
      ayahItem: (num) => `Ayah ${num}`,
      rangeSummary: (from, to, total) => `Ayah ${from}–${to} of ${total}`,
      presetFirst5: 'First 5',
      presetNext5: 'Next 5',
      presetFullSurah: 'Full Surah',
      maxBatchDefaultNotice: (maxBatch) =>
        `Maximum batch size reached (${maxBatch} verses). For longer passages, generate in consecutive batches to keep in-browser MP3 encoding fast.`,
      adjustedToAyahNotice: (maxBatch, adjustedTo) =>
        `Selections are capped at ${maxBatch} verses per batch — adjusted To Ayah to ${adjustedTo}.`,
      cappedToAyahNotice: (maxBatch, cappedTo) =>
        `Up to ${maxBatch} verses can be merged at once — capped To Ayah at ${cappedTo}.`,
    },
    reciterSelector: {
      heading: 'Reciter',
      voicesCount: (count) => `${count} Murattal voices`,
      radioGroupAria: 'Choose a Quran reciter',
      stopSampleAria: (name) => `Stop sample by ${name}`,
      playSampleAria: (name) => `Play sample by ${name}`,
      stopSampleTitle: 'Stop sample',
      playSampleTitle: 'Listen to sample',
      origins: {
        Kuwait: 'Kuwait',
        Egypt: 'Egypt',
        'Saudi Arabia': 'Saudi Arabia',
      },
    },
    versePreview: {
      showingRange: (from, to, total) => `Showing Ayah ${from}–${to} of ${total}`,
      revelationTypes: {
        Meccan: 'Meccan',
        Medinan: 'Medinan',
      },
      translationToggleAria: 'English translation display',
      arabicAndEnglish: 'Arabic & English',
      arabicOnly: 'Arabic Only',
      loadingAria: 'Loading verses',
      loadErrorTitle: 'Could not load verse text',
      tryAgain: 'Try again',
      emptyState: 'Select a Surah and verse range to preview the text.',
      juzLabel: (juz) => `Juz ${juz}`,
      pageLabel: (page) => `Page ${page}`,
      pauseVerseAria: (ayah) => `Pause Ayah ${ayah}`,
      playVerseAria: (ayah) => `Play Ayah ${ayah}`,
      playing: 'Playing',
      listen: 'Listen',
      verseAria: (ayah) => `Verse ${ayah}`,
    },
    audioExport: {
      heading: 'Audio Export',
      subtitle: 'In-browser MP3 merge',
      gapLabel: 'Gap between verses',
      gapAria: 'Gap between verses',
      pauseSeamless: 'Seamless',
      pauseHalf: '0.5s pause',
      pauseOne: '1.0s pause',
      generateAudio: 'Generate Audio',
      generatingShort: 'Generating…',
      generatingFull: 'Generating MP3…',
      cancel: 'Cancel',
      cancelAria: 'Cancel audio generation',
      generateVideo: 'Generate Video (MP4)',
      comingSoonPhase2: 'Coming soon · Phase 2',
      videoTitle: 'Video rendering with synchronized Arabic subtitles is planned for Phase 2',
      errorTitle: 'Audio generation interrupted',
      retryMerge: 'Retry merge',
      staleWarning:
        'Your selection changed since this file was created. Generate again to match the current verses.',
      bitrateMp3: (kbps) => `${kbps} kbps MP3`,
      downloadMp3: 'Download MP3',
    },
    errors: {
      surahListFallback: 'Unable to load the list of Surahs.',
      surahVersesFallback: 'Unable to load verses for this Surah.',
      streamAudioFailed:
        'Could not stream this audio file from EveryAyah.com. Please check your connection or try another reciter.',
      playbackBlocked: 'Audio playback was blocked or failed to start. Please try again.',
      unexpectedMerge: 'An unexpected error occurred while merging the audio files.',
      noWebAudio:
        'Your browser does not support Web Audio decoding required to merge MP3 files.',
      selectAtLeastOne: 'Please select at least one verse to merge.',
      fetchNetwork: (surahName, ayah) =>
        `Could not reach the audio server for ${surahName}, Ayah ${ayah}. This is usually caused by a brief network interruption or browser extension blocking EveryAyah.com.`,
      fetchHttp: (surahName, ayah, status) =>
        `Audio file for ${surahName}, Ayah ${ayah} could not be downloaded (HTTP ${status}).`,
      emptyAudio: (surahName, ayah) =>
        `Received an empty audio file for ${surahName}, Ayah ${ayah}.`,
      decodeFailed: (surahName, ayah) =>
        `Failed to decode the audio file for ${surahName}, Ayah ${ayah}. Try another reciter or retry.`,
    },
    mergeProgress: {
      fetching: (index, total, ayah) =>
        `Fetching verse ${index} of ${total} (Ayah ${ayah})…`,
      decoding: (index, total) => `Decoding verse ${index} of ${total}…`,
      encodingStart: 'Encoding combined MP3 audio…',
      encodingPercent: (percent) => `Encoding combined MP3 (${percent}%)…`,
      complete: 'Combined MP3 ready to play and download.',
    },
    footer: {
      tagline: 'AyahStudio · Client-side Quranic audio compiler',
      attribution:
        'Quranic text via AlQuran Cloud (Uthmani & Sahih International) · Recitations via EveryAyah.com',
    },
  },
  ar: {
    documentTitle: 'آية ستوديو — استوديو التلاوة القرآنية ودمج الصوت',
    brandName: 'آية ستوديو',
    nav: {
      verses: 'الآيات',
      reciters: 'القراء',
      preview: 'المعاينة',
      export: 'التصدير',
      workspaceAria: 'أقسام الاستوديو',
    },
    hero: {
      title: 'استوديو التلاوة القرآنية',
      subtitle:
        'اختر السورة ونطاق الآيات والقارئ لمعاينة النص بالرسم العثماني ودمج التلاوة في ملف MP3 واحد مباشرة في المتصفح.',
      languageLabel: 'لغة الواجهة',
    },
    surahSelector: {
      heading: 'السورة ونطاق الآيات',
      metaSummary: (maxBatch) => `114 سورة · بحد أقصى ${maxBatch} آية`,
      loadErrorTitle: 'تعذر تحميل قائمة السور',
      retry: 'إعادة المحاولة',
      surahLabel: 'السورة',
      loadingSurahs: 'جاري تحميل السور…',
      searchDialogAria: 'البحث عن سورة',
      searchPlaceholder: 'ابحث برقم السورة أو اسمها بالعربية أو الإنجليزية…',
      clearSearchAria: 'مسح البحث',
      surahOptionsAria: 'قائمة السور',
      noMatch: (query) => `لا توجد سورة تطابق "${query}"`,
      versesShort: (count) => `${count} آية`,
      versesCount: (count) => (count === 1 ? 'آية واحدة' : count === 2 ? 'آيتان' : count <= 10 ? `${count} آيات` : `${count} آية`),
      fromAyah: 'من الآية',
      toAyah: 'إلى الآية',
      ayahItem: (num) => `الآية ${num}`,
      rangeSummary: (from, to, total) => `الآيات ${from}–${to} من ${total}`,
      presetFirst5: 'أول 5 آيات',
      presetNext5: 'الـ 5 التالية',
      presetFullSurah: 'السورة كاملة',
      maxBatchDefaultNotice: (maxBatch) =>
        `تم الوصول إلى الحد الأقصى للدفعة الواحدة (${maxBatch} آية). للمقاطع الأطول، قم بإنشائها على دفعات متتالية للحفاظ على سرعة الدمج في المتصفح.`,
      adjustedToAyahNotice: (maxBatch, adjustedTo) =>
        `الحد الأقصى للدفعة الواحدة هو ${maxBatch} آية — تم تعديل "إلى الآية" تلقائياً إلى ${adjustedTo}.`,
      cappedToAyahNotice: (maxBatch, cappedTo) =>
        `يمكن دمج حتى ${maxBatch} آية في المرة الواحدة — تم ضبط "إلى الآية" عند ${cappedTo}.`,
    },
    reciterSelector: {
      heading: 'القارئ',
      voicesCount: (count) => `${count} قراء مرتّلين`,
      radioGroupAria: 'اختر قارئاً للقرآن الكريم',
      stopSampleAria: (name) => `إيقاف عينة القارئ ${name}`,
      playSampleAria: (name) => `الاستماع لعينة بصوت ${name}`,
      stopSampleTitle: 'إيقاف العينة',
      playSampleTitle: 'استماع لعينة',
      origins: {
        Kuwait: 'الكويت',
        Egypt: 'مصر',
        'Saudi Arabia': 'السعودية',
      },
    },
    versePreview: {
      showingRange: (from, to, total) => `عرض الآيات ${from}–${to} من ${total}`,
      revelationTypes: {
        Meccan: 'مكية',
        Medinan: 'مدنية',
      },
      translationToggleAria: 'عرض الترجمة الإنجليزية',
      arabicAndEnglish: 'العربية والإنجليزية',
      arabicOnly: 'العربية فقط',
      loadingAria: 'جاري تحميل الآيات',
      loadErrorTitle: 'تعذر تحميل نص الآيات',
      tryAgain: 'حاول مجدداً',
      emptyState: 'اختر سورة ونطاق آيات لمعاينة النص هنا.',
      juzLabel: (juz) => `الجزء ${juz}`,
      pageLabel: (page) => `الصفحة ${page}`,
      pauseVerseAria: (ayah) => `إيقاف الآية ${ayah}`,
      playVerseAria: (ayah) => `تشغيل الآية ${ayah}`,
      playing: 'قيد التشغيل',
      listen: 'استماع',
      verseAria: (ayah) => `الآية ${ayah}`,
    },
    audioExport: {
      heading: 'تصدير الصوت',
      subtitle: 'دمج MP3 داخل المتصفح',
      gapLabel: 'الفاصل بين الآيات',
      gapAria: 'الفاصل الزمني بين الآيات',
      pauseSeamless: 'متصل',
      pauseHalf: '0.5 ثانية',
      pauseOne: '1.0 ثانية',
      generateAudio: 'إنشاء الصوت',
      generatingShort: 'جاري الإنشاء…',
      generatingFull: 'جاري إنشاء MP3…',
      cancel: 'إلغاء',
      cancelAria: 'إلغاء إنشاء الصوت',
      generateVideo: 'إنشاء فيديو (MP4)',
      comingSoonPhase2: 'قريباً · المرحلة الثانية',
      videoTitle: 'ميزة إنشاء الفيديو مع مزامنة الآيات مخططة للمرحلة الثانية',
      errorTitle: 'توقفت عملية إنشاء الصوت',
      retryMerge: 'إعادة المحاولة',
      staleWarning:
        'تم تغيير اختيارك بعد إنشاء هذا الملف. اضغط "إنشاء الصوت" مجدداً لتحديثه حسب الآيات الحالية.',
      bitrateMp3: (kbps) => `${kbps} ك.بت/ث MP3`,
      downloadMp3: 'تحميل MP3',
    },
    errors: {
      surahListFallback: 'تعذر تحميل قائمة السور.',
      surahVersesFallback: 'تعذر تحميل آيات هذه السورة.',
      streamAudioFailed:
        'تعذر تشغيل ملف الصوت من EveryAyah.com. تحقق من اتصالك بالإنترنت أو جرّب قارئاً آخر.',
      playbackBlocked: 'تم حظر تشغيل الصوت أو تعذر بدؤه. يرجى المحاولة مرة أخرى.',
      unexpectedMerge: 'حدث خطأ غير متوقع أثناء دمج الملفات الصوتية.',
      noWebAudio: 'متصفحك لا يدعم واجهة Web Audio اللازمة لدمج ملفات MP3.',
      selectAtLeastOne: 'يرجى اختيار آية واحدة على الأقل للدمج.',
      fetchNetwork: (surahName, ayah) =>
        `تعذر الوصول إلى خادم الصوت لـ ${surahName}، الآية ${ayah}. قد يكون ذلك بسبب انقطاع مؤقت في الشبكة أو إضافة متصفح تمنع الاتصال بـ EveryAyah.com.`,
      fetchHttp: (surahName, ayah, status) =>
        `تعذر تنزيل ملف الصوت لـ ${surahName}، الآية ${ayah} (خطأ HTTP ${status}).`,
      emptyAudio: (surahName, ayah) =>
        `تم استلام ملف صوتي فارغ لـ ${surahName}، الآية ${ayah}.`,
      decodeFailed: (surahName, ayah) =>
        `تعذر فك تشفير ملف الصوت لـ ${surahName}، الآية ${ayah}. جرّب قارئاً آخر أو أعد المحاولة.`,
    },
    mergeProgress: {
      fetching: (index, total, ayah) =>
        `جاري جلب الآية ${index} من ${total} (الآية ${ayah})…`,
      decoding: (index, total) => `جاري معالجة الآية ${index} من ${total}…`,
      encodingStart: 'جاري ترميز ملف MP3 المدمج…',
      encodingPercent: (percent) => `جاري ترميز ملف MP3 (${percent}%)…`,
      complete: 'ملف MP3 المدمج جاهز للاستماع والتحميل.',
    },
    footer: {
      tagline: 'آية ستوديو · أداة دمج التلاوات القرآنية مباشرة في المتصفح',
      attribution:
        'النص القرآني عبر AlQuran Cloud (الرسم العثماني وترجمة صحيح إنترناشونال) · التلاوات عبر EveryAyah.com',
    },
  },
};

/**
 * Strips Arabic diacritics/tashkeel and unifies Alef/Ta-Marbuta/Ya forms
 * so searching e.g. "الفاتحة" or "البقرة" matches Uthmani Surah titles cleanly.
 */
export function normalizeArabicForSearch(input: string): string {
  return input
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}
