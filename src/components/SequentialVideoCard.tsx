import React from 'react';
import { Play, Lock, CheckCircle2, FileText, Download, Clock } from 'lucide-react';
import { VideoItem, VideoStatus } from '../types.ts';

interface SequentialVideoCardProps {
  item: VideoItem;
  status: VideoStatus;
  isFacilitator?: boolean;
  previousItemNumber?: number;
  onPlayInPage: (item: VideoItem) => void;
  onOpenInYouTube: (item: VideoItem) => void;
  onToggleComplete: (item: VideoItem) => void;
}

export const SequentialVideoCard: React.FC<SequentialVideoCardProps> = ({
  item,
  status,
  isFacilitator = false,
  previousItemNumber,
  onPlayInPage,
}) => {
  const isLocked = !isFacilitator && status === 'locked';
  const isCompleted = status === 'completed';

  return (
    <div
      id={`video-card-${item.id}`}
      className={`rounded-xl border transition-all duration-200 p-3.5 sm:p-4 ${
        isLocked
          ? 'bg-slate-50/70 border-slate-200/80 text-slate-400'
          : isCompleted
          ? 'bg-white border-emerald-200/80 shadow-2xs hover:border-emerald-300'
          : 'bg-white border-slate-200 shadow-2xs hover:border-teal-400 hover:shadow-xs'
      }`}
    >
      {/* Tata Letak Utama: Kiri (Informasi Materi) & Kanan (Aksi Simetris) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Sisi Kiri: Nomor Urut, Durasi & Judul Materi */}
        <div className="flex items-start gap-3 min-w-0 flex-1">
          {/* Badge Nomor Urut */}
          <span
            className={`w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
              isCompleted
                ? 'bg-emerald-600 text-white shadow-2xs'
                : isLocked
                ? 'bg-slate-200 text-slate-500'
                : 'bg-slate-900 text-white shadow-2xs'
            }`}
          >
            {item.itemNumber}
          </span>

          {/* Metadata & Judul */}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md text-[11px]">
                <Clock className="w-3 h-3 text-slate-400" />
                {item.duration}
              </span>

              {isFacilitator && (
                <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  Akses Bebas Fasil
                </span>
              )}

              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Selesai</span>
                </span>
              )}
            </div>

            <h4
              className={`text-sm sm:text-base font-bold leading-snug tracking-tight transition-colors ${
                isLocked
                  ? 'text-slate-500'
                  : isCompleted
                  ? 'text-slate-800'
                  : 'text-slate-900'
              }`}
            >
              {item.title}
            </h4>
          </div>
        </div>

        {/* Sisi Kanan: Tombol Aksi Simetris & Presisi */}
        <div className="flex items-center justify-end gap-2 shrink-0 pt-1 sm:pt-0">
          <div className="relative group">
            <button
              type="button"
              id={`btn-play-video-${item.id}`}
              disabled={isLocked}
              onClick={() => onPlayInPage(item)}
              className={`min-w-[110px] sm:min-w-[124px] py-2 px-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-96 ${
                isLocked
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  : isCompleted
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 hover:border-slate-300'
                  : 'bg-teal-600 hover:bg-teal-700 text-white shadow-2xs hover:shadow-xs'
              }`}
            >
              {isLocked ? (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Terkunci</span>
                </>
              ) : isCompleted ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current text-slate-600" />
                  <span>Putar Ulang</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Putar Video</span>
                </>
              )}
            </button>

            {/* Tooltip Khusus Status Terkunci */}
            {isLocked && (
              <div className="absolute right-0 bottom-full mb-1.5 hidden group-hover:block z-30 w-52 p-2 bg-slate-900 text-white text-[11px] font-medium rounded-lg shadow-xl pointer-events-none text-center">
                Selesaikan Video {previousItemNumber || item.itemNumber - 1} terlebih dahulu
                <div className="absolute top-full right-4 -mt-1 border-4 border-transparent border-t-slate-900" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Baris Opsional: Bahan Bacaan PDF (Hanya Jika Ada) */}
      {item.hasReadingMaterial && item.readingMaterialUrl && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="flex items-center gap-1.5 text-slate-600 min-w-0 flex-1">
            <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="truncate font-medium">{item.readingMaterialTitle || 'Bahan Bacaan Pelengkap'}</span>
          </div>
          <a
            id={`btn-open-reading-${item.id}`}
            href={item.readingMaterialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
              isLocked
                ? 'bg-slate-100 text-slate-400 pointer-events-none'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
            }`}
          >
            <Download className="w-3 h-3" />
            <span>Unduh PDF</span>
          </a>
        </div>
      )}
    </div>
  );
};
