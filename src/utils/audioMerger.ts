import { Mp3Encoder } from '@breezystack/lamejs';
import { buildExportFileName, buildVerseAudioUrl, type Reciter } from '../data/reciters';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import type { SurahSummary } from '../services/quranApi';

export type MergeStage = 'fetching' | 'decoding' | 'encoding' | 'complete';

export interface MergeProgress {
  stage: MergeStage;
  percent: number;
  currentVerseIndex: number;
  totalVerses: number;
  currentAyahNumber: number;
  message: string;
}

export interface MergedAudioResult {
  blob: Blob;
  objectUrl: string;
  fileName: string;
  durationSeconds: number;
  byteSize: number;
  verseCount: number;
  sampleRate: number;
  channels: number;
  bitrateKbps: number;
}

export interface MergeAudioOptions {
  surah: SurahSummary;
  fromAyah: number;
  toAyah: number;
  reciter: Reciter;
  pauseBetweenVersesSeconds?: number;
  language?: Language;
  onProgress?: (progress: MergeProgress) => void;
  signal?: AbortSignal;
}

export class AudioMergeError extends Error {
  public readonly ayahNumber?: number;
  public readonly url?: string;
  public readonly isCorsOrNetwork: boolean;

  constructor(
    message: string,
    options?: { ayahNumber?: number; url?: string; isCorsOrNetwork?: boolean }
  ) {
    super(message);
    this.name = 'AudioMergeError';
    this.ayahNumber = options?.ayahNumber;
    this.url = options?.url;
    this.isCorsOrNetwork = options?.isCorsOrNetwork ?? false;
  }
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException('Audio generation was cancelled.', 'AbortError');
  }
}

function createAudioContext(language: Language): AudioContext {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) {
    throw new AudioMergeError(TRANSLATIONS[language].errors.noWebAudio);
  }

  try {
    return new AudioCtx({ sampleRate: 44100 });
  } catch {
    return new AudioCtx();
  }
}

function floatToInt16Chunk(
  floatData: Float32Array,
  offset: number,
  length: number
): Int16Array {
  const output = new Int16Array(length);
  for (let i = 0; i < length; i++) {
    const sample = floatData[offset + i];
    const clamped = sample > 1 ? 1 : sample < -1 ? -1 : sample;
    output[i] = clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff);
  }
  return output;
}

async function yieldToMainThread(): Promise<void> {
  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, 0);
  });
}

async function fetchVerseArrayBuffer(
  url: string,
  surahName: string,
  ayahNumber: number,
  language: Language,
  signal?: AbortSignal
): Promise<ArrayBuffer> {
  const t = TRANSLATIONS[language];
  let response: Response;
  try {
    response = await fetch(url, {
      mode: 'cors',
      credentials: 'omit',
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new AudioMergeError(t.errors.fetchNetwork(surahName, ayahNumber), {
      ayahNumber,
      url,
      isCorsOrNetwork: true,
    });
  }

  if (!response.ok) {
    throw new AudioMergeError(t.errors.fetchHttp(surahName, ayahNumber, response.status), {
      ayahNumber,
      url,
      isCorsOrNetwork: false,
    });
  }

  const buffer = await response.arrayBuffer();
  if (buffer.byteLength === 0) {
    throw new AudioMergeError(t.errors.emptyAudio(surahName, ayahNumber), {
      ayahNumber,
      url,
      isCorsOrNetwork: false,
    });
  }

  return buffer;
}

export async function mergeVersesToMp3({
  surah,
  fromAyah,
  toAyah,
  reciter,
  pauseBetweenVersesSeconds = 0,
  language = 'en',
  onProgress,
  signal,
}: MergeAudioOptions): Promise<MergedAudioResult> {
  const t = TRANSLATIONS[language];
  const displaySurahName = language === 'ar' ? surah.name : surah.englishName;
  const totalVerses = toAyah - fromAyah + 1;

  if (totalVerses < 1) {
    throw new AudioMergeError(t.errors.selectAtLeastOne);
  }

  const rawBuffers: { ayahNumber: number; url: string; data: ArrayBuffer }[] = [];

  // 1. Fetch individual verse MP3 files in sequence
  for (let i = 0; i < totalVerses; i++) {
    throwIfAborted(signal);
    const ayahNumber = fromAyah + i;
    const url = buildVerseAudioUrl(reciter.subfolder, surah.number, ayahNumber);

    onProgress?.({
      stage: 'fetching',
      percent: Math.round((i / totalVerses) * 52),
      currentVerseIndex: i + 1,
      totalVerses,
      currentAyahNumber: ayahNumber,
      message: t.mergeProgress.fetching(i + 1, totalVerses, ayahNumber),
    });

    const data = await fetchVerseArrayBuffer(url, displaySurahName, ayahNumber, language, signal);
    rawBuffers.push({ ayahNumber, url, data });
  }

  throwIfAborted(signal);

  // 2. Decode all MP3 files into PCM AudioBuffers using Web Audio API
  const audioContext = createAudioContext(language);
  const decodedBuffers: AudioBuffer[] = [];

  try {
    for (let i = 0; i < rawBuffers.length; i++) {
      throwIfAborted(signal);
      const item = rawBuffers[i];
      onProgress?.({
        stage: 'decoding',
        percent: 52 + Math.round(((i + 1) / totalVerses) * 18),
        currentVerseIndex: i + 1,
        totalVerses,
        currentAyahNumber: item.ayahNumber,
        message: t.mergeProgress.decoding(i + 1, totalVerses),
      });

      try {
        // Slice creates a fresh transferable ArrayBuffer copy for decodeAudioData
        const decoded = await audioContext.decodeAudioData(item.data.slice(0));
        decodedBuffers.push(decoded);
      } catch {
        throw new AudioMergeError(t.errors.decodeFailed(displaySurahName, item.ayahNumber), {
          ayahNumber: item.ayahNumber,
          url: item.url,
        });
      }
    }
  } finally {
    await audioContext.close().catch(() => {
      // Ignore close errors if context was already closed
    });
  }

  throwIfAborted(signal);

  // 3. Concatenate decoded PCM channels with optional natural pause between verses
  const sampleRate = decodedBuffers[0].sampleRate;
  const outputChannels = decodedBuffers.some((buf) => buf.numberOfChannels > 1) ? 2 : 1;
  const pauseSamples = Math.max(0, Math.round(pauseBetweenVersesSeconds * sampleRate));

  let totalSamples = 0;
  for (let i = 0; i < decodedBuffers.length; i++) {
    totalSamples += decodedBuffers[i].length;
    if (i < decodedBuffers.length - 1) {
      totalSamples += pauseSamples;
    }
  }

  const leftChannel = new Float32Array(totalSamples);
  const rightChannel = outputChannels === 2 ? new Float32Array(totalSamples) : null;

  let writeOffset = 0;
  for (let i = 0; i < decodedBuffers.length; i++) {
    const buffer = decodedBuffers[i];
    const ch0 = buffer.getChannelData(0);
    leftChannel.set(ch0, writeOffset);

    if (rightChannel) {
      const ch1 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : ch0;
      rightChannel.set(ch1, writeOffset);
    }

    writeOffset += buffer.length;
    if (i < decodedBuffers.length - 1) {
      writeOffset += pauseSamples;
    }
  }

  // 4. Encode concatenated PCM into a single clean MP3 with accurate duration metadata
  const targetBitrate = reciter.bitrateKbps >= 192 ? 192 : 128;
  const encoder = new Mp3Encoder(outputChannels, sampleRate, targetBitrate);
  const blockSize = 1152;
  const mp3Chunks: BlobPart[] = [];
  let blocksSinceYield = 0;

  onProgress?.({
    stage: 'encoding',
    percent: 72,
    currentVerseIndex: totalVerses,
    totalVerses,
    currentAyahNumber: toAyah,
    message: t.mergeProgress.encodingStart,
  });

  for (let offset = 0; offset < totalSamples; offset += blockSize) {
    throwIfAborted(signal);

    const chunkLength = Math.min(blockSize, totalSamples - offset);
    const leftInt16 = floatToInt16Chunk(leftChannel, offset, chunkLength);
    const encoded = rightChannel
      ? encoder.encodeBuffer(leftInt16, floatToInt16Chunk(rightChannel, offset, chunkLength))
      : encoder.encodeBuffer(leftInt16);

    if (encoded.length > 0) {
      mp3Chunks.push(new Uint8Array(encoded));
    }

    blocksSinceYield++;
    if (blocksSinceYield >= 45) {
      blocksSinceYield = 0;
      const encodeFraction = Math.min(1, (offset + chunkLength) / totalSamples);
      onProgress?.({
        stage: 'encoding',
        percent: 72 + Math.round(encodeFraction * 26),
        currentVerseIndex: totalVerses,
        totalVerses,
        currentAyahNumber: toAyah,
        message: t.mergeProgress.encodingPercent(Math.round(encodeFraction * 100)),
      });
      await yieldToMainThread();
    }
  }

  const flushed = encoder.flush();
  if (flushed.length > 0) {
    mp3Chunks.push(new Uint8Array(flushed));
  }

  const blob = new Blob(mp3Chunks, { type: 'audio/mpeg' });
  const objectUrl = URL.createObjectURL(blob);
  const fileName = buildExportFileName(surah.englishName, fromAyah, toAyah, reciter.name);
  const durationSeconds = totalSamples / sampleRate;

  onProgress?.({
    stage: 'complete',
    percent: 100,
    currentVerseIndex: totalVerses,
    totalVerses,
    currentAyahNumber: toAyah,
    message: t.mergeProgress.complete,
  });

  return {
    blob,
    objectUrl,
    fileName,
    durationSeconds,
    byteSize: blob.size,
    verseCount: totalVerses,
    sampleRate,
    channels: outputChannels,
    bitrateKbps: targetBitrate,
  };
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const totalSec = Math.round(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
