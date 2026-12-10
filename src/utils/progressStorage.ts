import { VideoItem, TopicProgress } from '../types.ts';

const STORAGE_PREFIX = 'literasi_numerasi_v4g_progress_topic_';
const WATCH_TIME_PREFIX = 'literasi_numerasi_watch_seconds_';
const PLAYHEAD_PREFIX = 'literasi_numerasi_playhead_seconds_';
const YT_OPEN_TIMESTAMP_PREFIX = 'literasi_numerasi_yt_open_';
const FACILITATOR_AUTH_KEY = 'literasi_numerasi_is_facilitator';
const NPSN_AUTH_KEY = 'literasi_numerasi_npsn_verified';

export function getTopicProgress(topicNumber: number): TopicProgress {
  const key = `${STORAGE_PREFIX}${topicNumber}`;
  const raw = localStorage.getItem(key);
  if (!raw) {
    return {
      topicNumber,
      completedItemIds: [],
      readMaterialIds: [],
      lastOpenedAt: new Date().toISOString(),
    };
  }
  try {
    return JSON.parse(raw);
  } catch {
    return {
      topicNumber,
      completedItemIds: [],
      readMaterialIds: [],
      lastOpenedAt: new Date().toISOString(),
    };
  }
}

export function saveTopicProgress(progress: TopicProgress): void {
  const key = `${STORAGE_PREFIX}${progress.topicNumber}`;
  progress.lastOpenedAt = new Date().toISOString();
  localStorage.setItem(key, JSON.stringify(progress));
}

export function resetTopicProgress(topicNumber: number, itemIds?: string[]): TopicProgress {
  const key = `${STORAGE_PREFIX}${topicNumber}`;
  const empty: TopicProgress = {
    topicNumber,
    completedItemIds: [],
    readMaterialIds: [],
    lastOpenedAt: new Date().toISOString(),
  };
  localStorage.setItem(key, JSON.stringify(empty));

  // Bersihkan juga riwayat waktu tonton, playhead, dan timestamp buka luar
  if (itemIds && itemIds.length > 0) {
    itemIds.forEach((id) => {
      localStorage.removeItem(`${WATCH_TIME_PREFIX}${id}`);
      localStorage.removeItem(`${PLAYHEAD_PREFIX}${id}`);
      localStorage.removeItem(`${YT_OPEN_TIMESTAMP_PREFIX}${id}`);
    });
  }

  return empty;
}

// Catat posisi playhead terakhir (detik berjalan)
export function getLastPlayheadSeconds(itemId: string): number {
  const raw = localStorage.getItem(`${PLAYHEAD_PREFIX}${itemId}`);
  if (!raw) return 0;
  const val = parseFloat(raw);
  return isNaN(val) ? 0 : Math.max(0, Math.floor(val));
}

export function saveLastPlayheadSeconds(itemId: string, seconds: number): void {
  if (seconds < 0) return;
  localStorage.setItem(`${PLAYHEAD_PREFIX}${itemId}`, Math.floor(seconds).toString());
}

export function clearLastPlayheadSeconds(itemId: string): void {
  localStorage.removeItem(`${PLAYHEAD_PREFIX}${itemId}`);
}

// Cek apakah NPSN sekolah sudah terverifikasi di perangkat ini
export function getNpsnAuthStatus(): boolean {
  return localStorage.getItem(NPSN_AUTH_KEY) === 'true';
}

export function setNpsnAuthStatus(verified: boolean): void {
  if (verified) {
    localStorage.setItem(NPSN_AUTH_KEY, 'true');
  } else {
    localStorage.removeItem(NPSN_AUTH_KEY);
  }
}

// Cek apakah mode fasilitator aktif
export function getFacilitatorAuthStatus(): boolean {
  return localStorage.getItem(FACILITATOR_AUTH_KEY) === 'true';
}

export function setFacilitatorAuthStatus(active: boolean): void {
  if (active) {
    localStorage.setItem(FACILITATOR_AUTH_KEY, 'true');
  } else {
    localStorage.removeItem(FACILITATOR_AUTH_KEY);
  }
}

export function isItemUnlocked(
  item: VideoItem,
  allOrderedItems: VideoItem[],
  progress: TopicProgress,
  isFacilitator = false
): boolean {
  // Jika fasilitator, semua video langsung terbuka tanpa syarat
  if (isFacilitator) {
    return true;
  }

  // Video 1 pada setiap topik selalu terbuka
  const itemIndex = allOrderedItems.findIndex((i) => i.id === item.id);
  if (itemIndex <= 0) {
    return true;
  }
  // Video berikutnya hanya terbuka jika video sebelumnya berstatus SELESAI
  const previousItem = allOrderedItems[itemIndex - 1];
  return progress.completedItemIds.includes(previousItem.id);
}

// Catat waktu putar aktual (dalam detik) di in-app player
export function getAccumulatedWatchSeconds(itemId: string): number {
  const raw = localStorage.getItem(`${WATCH_TIME_PREFIX}${itemId}`);
  if (!raw) return 0;
  const val = parseInt(raw, 10);
  return isNaN(val) ? 0 : val;
}

export function addAccumulatedWatchSeconds(itemId: string, additionalSeconds: number): number {
  const current = getAccumulatedWatchSeconds(itemId);
  const updated = current + additionalSeconds;
  localStorage.setItem(`${WATCH_TIME_PREFIX}${itemId}`, updated.toString());
  return updated;
}

// Catat waktu mulai buka di YouTube
export function logYouTubeOpened(itemId: string): number {
  const existing = localStorage.getItem(`${YT_OPEN_TIMESTAMP_PREFIX}${itemId}`);
  if (existing) {
    return parseInt(existing, 10);
  }
  const now = Date.now();
  localStorage.setItem(`${YT_OPEN_TIMESTAMP_PREFIX}${itemId}`, now.toString());
  return now;
}

export function getYouTubeOpenedTimestamp(itemId: string): number | null {
  const raw = localStorage.getItem(`${YT_OPEN_TIMESTAMP_PREFIX}${itemId}`);
  if (!raw) return null;
  const num = parseInt(raw, 10);
  return isNaN(num) ? null : num;
}

// Cek apakah video memenuhi syarat ketat 90% (atau bypass jika fasilitator)
export function hasMetWatchRequirement(
  item: VideoItem,
  isFacilitator = false
): {
  isEligible: boolean;
  remainingSeconds: number;
  progressPercent: number;
} {
  // Fasilitator bebas tanpa batasan waktu minimal
  if (isFacilitator) {
    return { isEligible: true, remainingSeconds: 0, progressPercent: 100 };
  }

  const requiredSeconds = Math.max(10, Math.round(item.durationSeconds * 0.9));

  // Cek jam terbang aktual di in-app player
  const inAppWatched = getAccumulatedWatchSeconds(item.id);
  if (inAppWatched >= requiredSeconds) {
    return { isEligible: true, remainingSeconds: 0, progressPercent: 100 };
  }

  // Cek selisih waktu jika dibuka lewat tab YouTube luar
  const openedTimestamp = getYouTubeOpenedTimestamp(item.id);
  let elapsedSinceOpen = 0;
  if (openedTimestamp) {
    elapsedSinceOpen = Math.floor((Date.now() - openedTimestamp) / 1000);
  }

  const effectiveWatched = Math.max(inAppWatched, elapsedSinceOpen);
  const remaining = Math.max(0, requiredSeconds - effectiveWatched);
  const pct = Math.min(100, Math.round((effectiveWatched / requiredSeconds) * 100));

  return {
    isEligible: effectiveWatched >= requiredSeconds,
    remainingSeconds: remaining,
    progressPercent: pct,
  };
}
