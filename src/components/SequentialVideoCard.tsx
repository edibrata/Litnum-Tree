import React from 'react';
import { Play, Lock, Check, FileText, Download, Clock } from 'lucide-react';
import { VideoItem, VideoStatus } from '../types.ts';
import { getLastPlayheadSeconds } from '../utils/progressStorage.ts';

interface SequentialVideoCardProps {
  item: VideoItem;
  status: VideoStatus;
  isLastInSection?: boolean;
  isFacilitator?: boolean;
  previousItemNumber?: number;
  onPlayInPage: (item: VideoItem) => void;
  onOpenInYouTube: (item: VideoItem) => void;
  onToggleComplete: (item: VideoItem) => void;
}

function formatShortTime(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const SequentialVideoCard: React.FC<SequentialVideoCardProps> = ({
  item,
  status,
  isLastInSection = false,
  isFacilitator = false,
  previousItemNumber,
  onPlayInPage,
}) => {
  const isLocked = !isFacilitator && status === 'locked';
  const isCompleted = status === 'completed';
  const lastPlayhead = !isLocked ? getLastPlayheadSeconds(item.id) : 0;
  const hasResumePoint = lastPlayhead > 3 && (!isCompleted || lastPlayhead < item.durationSeconds - 5);

  return (
    <div id={`video-card-${item.id}`} className="relative flex gap-3.5 sm:gap-4 group">
      {/* Kolom Kiri: Simpul Node Jalur Belajar & Garis Penghubung */}
      <div className="flex flex-col items-center shrink-0 pt-3">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono tabular-nums font-bold border transition-colors ${
            isCompleted
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : isLocked
              ? 'bg-stone-100 border-stone-300 text-stone-400'
              : 'bg-stone-900 border-stone-900 text-white ring-4 ring-teal-500/15'
          }`}
          aria-hidden="true"
        >
          {isCompleted ? (
            <Check className="w-4 h-4 stroke-[2.5]" />
          ) : isLocked ? (
            <Lock className="w-3.5 h-3.5" />
          ) : (
            <span>{item.itemNumber}</span>
          )}
        </div>

        {/* Garis Penghubung Vertikal ke Node Berikutnya */}
        {!isLastInSection && (
          <div
            aria-hidden="true"
            className={`w-px flex-1 my-1.5 ${
              isCompleted
                ? 'bg-emerald-400'
                : isLocked
                ? 'border-l border-dashed border-stone-300'
                : 'bg-stone-300'
            }`}
          />
        )}
      </div>

      {/* Kolom Kanan: Konten Kartu Node */}
      <div
        className={`flex-1 min-w-0 mb-3 rounded-xl border p-4 transition-all duration-200 ${
          isLocked
            ? 'bg-stone-50/80 border-stone-200/80 text-stone-400'
            : isCompleted
            ? 'bg-white border-emerald-300/80 hover:border-emerald-400'
            : 'bg-white border-stone-200/90 hover:border-teal-500 hover:shadow-xs'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Informasi Materi & Metadata Polos */}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="font-mono tabular-nums font-semibold text-stone-500">
                Video {item.itemNumber}
              </span>
              <span aria-hidden="true" className="text-stone-300">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-stone-500">
                <Clock className="w-3 h-3 text-stone-400" />
                {item.duration}
              </span>

              {isCompleted && (
                <>
                  <span aria-hidden="true" className="text-stone-300">·</span>
                  <span className="font-semibold text-emerald-700">Selesai</span>
                </>
              )}

              {!isCompleted && hasResumePoint && (
                <>
                  <span aria-hidden="true" className="text-stone-300">·</span>
                  <span className="font-mono tabular-nums font-semibold text-teal-700">
                    Terakhir {formatShortTime(lastPlayhead)}
                  </span>
                </>
              )}

              {isFacilitator && (
                <>
                  <span aria-hidden="true" className="text-stone-300">·</span>
                  <span className="font-semibold text-amber-800">Akses Fasil</span>
                </>
              )}
            </div>

            <h4
              className={`font-display text-sm sm:text-base font-bold leading-snug ${
                isLocked ? 'text-stone-500' : 'text-stone-900'
              }`}
            >
              {item.title}
            </h4>

            {isLocked && (
              <p className="text-xs text-stone-500 pt-0.5">
                Tonton dan selesaikan Video {previousItemNumber || item.itemNumber - 1} terlebih dahulu untuk membuka.
              </p>
            )}
          </div>

          {/* Tombol Aksi */}
          <div className="flex items-center justify-end shrink-0">
            <button
              type="button"
              id={`btn-play-video-${item.id}`}
              disabled={isLocked}
              onClick={() => onPlayInPage(item)}
              className={`min-h-[40px] min-w-[122px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 active:scale-98 ${
                isLocked
                  ? 'bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed'
                  : isCompleted
                  ? 'bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200'
                  : 'bg-teal-700 hover:bg-teal-800 text-white'
              }`}
            >
              {isLocked ? (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Terkunci</span>
                </>
              ) : isCompleted ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current text-stone-600" />
                  <span>Putar Ulang</span>
                </>
              ) : hasResumePoint ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Lanjutkan</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Putar Video</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Bahan Bacaan PDF (Hanya Jika Tersedia) */}
        {item.hasReadingMaterial && item.readingMaterialUrl && (
          <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between gap-3 flex-wrap text-xs">
            <div className="flex items-center gap-1.5 text-stone-600 min-w-0 flex-1">
              <FileText className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span className="truncate font-medium">
                {item.readingMaterialTitle || 'Bahan Bacaan Pelengkap'}
              </span>
            </div>
            <a
              id={`btn-open-reading-${item.id}`}
              href={item.readingMaterialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap shrink-0 ${
                isLocked
                  ? 'bg-stone-100 text-stone-400 pointer-events-none'
                  : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200/80'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh PDF</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
