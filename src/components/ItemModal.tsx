import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  FileText,
  Maximize,
  Minimize,
  RotateCcw,
} from 'lucide-react';
import { VideoItem, Topic } from '../types.ts';
import {
  addAccumulatedWatchSeconds,
  getAccumulatedWatchSeconds,
  hasMetWatchRequirement,
  getLastPlayheadSeconds,
  saveLastPlayheadSeconds,
} from '../utils/progressStorage.ts';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

interface ItemModalProps {
  item: VideoItem | null;
  topic: Topic | null;
  isCompleted: boolean;
  isFacilitator?: boolean;
  onToggleComplete: (itemId: string) => void;
  onClose: () => void;
  onOpenYouTubeDirect?: (item: VideoItem) => void;
}

export const ItemModal: React.FC<ItemModalProps> = ({
  item,
  topic,
  isCompleted,
  isFacilitator = false,
  onToggleComplete,
  onClose,
  onOpenYouTubeDirect,
}) => {
  const [copied, setCopied] = useState(false);
  const [watchSeconds, setWatchSeconds] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEligible, setIsEligible] = useState(isFacilitator);
  const [remainingSecs, setRemainingSecs] = useState(0);
  const [resumedAtTime, setResumedAtTime] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const playerRef = useRef<any>(null);
  const timerIntervalRef = useRef<any>(null);
  const videoWrapperRef = useRef<HTMLDivElement>(null);
  const containerId = useRef(`yt-player-container-${Math.random().toString(36).substring(2, 9)}`);

  // Target 90% durasi video
  const requiredSeconds = item ? Math.max(10, Math.round(item.durationSeconds * 0.9)) : 0;

  // Format detik ke MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Muat status awal saat item dibuka
  useEffect(() => {
    if (!item) return;
    const currentWatched = getAccumulatedWatchSeconds(item.id);
    setWatchSeconds(currentWatched);

    const check = hasMetWatchRequirement(item, isFacilitator);
    setIsEligible(check.isEligible || isCompleted || isFacilitator);
    setRemainingSecs(check.remainingSeconds);

    // Periksa titik waktu tonton terakhir
    const lastPos = getLastPlayheadSeconds(item.id);
    if (lastPos > 3 && (!isCompleted || lastPos < item.durationSeconds - 5)) {
      setResumedAtTime(lastPos);
    } else {
      setResumedAtTime(null);
    }
  }, [item, isCompleted, isFacilitator]);

  // Kelola Perubahan Fullscreen & Otomatis Kunci Orientasi Landscape
  useEffect(() => {
    const handleFullscreenChange = async () => {
      const doc = document as any;
      const fsElement =
        document.fullscreenElement ||
        doc.webkitFullscreenElement ||
        doc.mozFullScreenElement ||
        doc.msFullscreenElement;

      const isFs = !!fsElement;
      setIsFullscreen(isFs);

      if (isFs) {
        // Coba kunci orientasi layar ke Landscape (Smartphone/Tablet)
        try {
          const screenOrientation = (window.screen?.orientation || (window.screen as any)?.mozOrientation || (window.screen as any)?.msOrientation) as any;
          if (screenOrientation && typeof screenOrientation.lock === 'function') {
            await screenOrientation.lock('landscape');
          }
        } catch (e) {
          // Tidak didukung di beberapa desktop browser atau iOS Safari tanpa izin khusus
        }
      } else {
        // Kembalikan orientasi ke normal saat keluar fullscreen
        try {
          const screenOrientation = window.screen?.orientation as any;
          if (screenOrientation && typeof screenOrientation.unlock === 'function') {
            screenOrientation.unlock();
          }
        } catch (e) {
          // ignore
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      try {
        if (window.screen?.orientation && typeof window.screen.orientation.unlock === 'function') {
          window.screen.orientation.unlock();
        }
      } catch {
        // ignore
      }
    };
  }, []);

  // Inisialisasi YouTube IFrame API dengan Parameter Resume Playback
  useEffect(() => {
    if (!item || !item.youtubeId) return;

    const lastPos = getLastPlayheadSeconds(item.id);
    const startSeconds = lastPos > 3 && (!isCompleted || lastPos < item.durationSeconds - 5) ? Math.floor(lastPos) : 0;

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player) return;

      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (e) {
          // ignore
        }
      }

      playerRef.current = new window.YT.Player(containerId.current, {
        videoId: item.youtubeId,
        playerVars: {
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin,
          start: startSeconds,
        },
        events: {
          onReady: (event: any) => {
            if (startSeconds > 0 && event.target && typeof event.target.seekTo === 'function') {
              event.target.seekTo(startSeconds, true);
            }
          },
          onStateChange: (event: any) => {
            // 1 => PLAYING
            if (event.data === 1) {
              setIsPlaying(true);
            } else {
              setIsPlaying(false);
            }

            // 0 => ENDED (Video selesai diputar)
            if (event.data === 0) {
              // Simpan titik waktu ke 0 agar pemutaran selanjutnya dari awal
              saveLastPlayheadSeconds(item.id, 0);

              const check = hasMetWatchRequirement(item, isFacilitator);
              if ((check.isEligible || isFacilitator) && !isCompleted) {
                onToggleComplete(item.id);
              }
            }
          },
        },
      });
    };

    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      window.onYouTubeIframeAPIReady = initPlayer;
    } else {
      initPlayer();
    }

    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (e) {
          // ignore
        }
      }
    };
  }, [item, isFacilitator]);

  // Interval pencatat waktu putar & titik waktu aktual saat PLAYING
  useEffect(() => {
    if (!item) return;

    if (isPlaying) {
      timerIntervalRef.current = setInterval(() => {
        // Catat posisi playhead berjalan
        if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
          try {
            const currentPos = playerRef.current.getCurrentTime();
            if (currentPos > 0) {
              saveLastPlayheadSeconds(item.id, currentPos);
            }
          } catch {
            // ignore
          }
        }

        // Akumulasi jam tontonan
        setWatchSeconds((prev) => {
          const updated = prev + 1;
          addAccumulatedWatchSeconds(item.id, 1);

          const check = hasMetWatchRequirement(item, isFacilitator);
          setIsEligible(check.isEligible || isCompleted || isFacilitator);
          setRemainingSecs(check.remainingSeconds);

          if (check.isEligible && !isCompleted) {
            onToggleComplete(item.id);
          }

          return updated;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isPlaying, item, isCompleted, isFacilitator, onToggleComplete]);

  if (!item || !topic) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(item.youtubeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleManualToggle = () => {
    if (isCompleted || isFacilitator) {
      onToggleComplete(item.id);
      return;
    }

    const check = hasMetWatchRequirement(item, isFacilitator);
    if (check.isEligible) {
      onToggleComplete(item.id);
    }
  };

  const handleOpenLink = () => {
    if (onOpenYouTubeDirect) {
      onOpenYouTubeDirect(item);
    } else {
      window.open(item.youtubeUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // Toggle Fullscreen & Landscape Manual
  const handleToggleFullscreen = async () => {
    const elem = videoWrapperRef.current;
    if (!elem) return;

    const doc = document as any;
    if (!document.fullscreenElement && !doc.webkitFullscreenElement) {
      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      } else if ((elem as any).webkitRequestFullscreen) {
        await (elem as any).webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      }
    }
  };

  const handleRestartFromBeginning = () => {
    if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
      playerRef.current.seekTo(0, true);
      saveLastPlayheadSeconds(item.id, 0);
      setResumedAtTime(null);
    }
  };

  const pct = Math.min(100, Math.round((watchSeconds / (requiredSeconds || 1)) * 100));

  return (
    <div
      id="item-detail-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl p-4 sm:p-5 shadow-2xl border border-slate-200 overflow-hidden my-auto transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                Kelompok {topic.number}
              </span>
              <span className="text-[10px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                Durasi: {item.duration}
              </span>
              {isFacilitator && (
                <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-amber-600" />
                  <span>Akses Bebas Fasil</span>
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-1 leading-snug">
              #{item.itemNumber}. {item.title}
            </h3>
          </div>

          <button
            id="close-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition shrink-0 cursor-pointer"
            aria-label="Tutup pemutar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pemutar Video & Fitur Landscape / Resume */}
        <div className="py-3 space-y-3">
          {/* Wadah Video Responsif dengan Kontrol Layar Penuh */}
          <div
            ref={videoWrapperRef}
            className="relative w-full rounded-xl overflow-hidden bg-black aspect-video shadow-xs group"
          >
            <div id={containerId.current} className="w-full h-full" />

            {/* Tombol Khusus Fullscreen Landscape di Pojok Kanan Bawah Video */}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="absolute bottom-2.5 right-2.5 z-20 p-2 rounded-lg bg-black/60 hover:bg-black/85 text-white/90 hover:text-white backdrop-blur-xs transition cursor-pointer opacity-80 hover:opacity-100 shadow-md"
              title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh (Otomatis Landscape)'}
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>

            {/* Badge Notifikasi Resume Playback Halus */}
            {resumedAtTime !== null && resumedAtTime > 0 && (
              <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5 bg-slate-900/85 backdrop-blur-xs text-white text-[11px] font-medium px-2.5 py-1 rounded-lg border border-white/20 shadow-md animate-fade-in">
                <Clock className="w-3 h-3 text-teal-400" />
                <span>Melanjutkan dari {formatTime(resumedAtTime)}</span>
                <button
                  type="button"
                  onClick={handleRestartFromBeginning}
                  className="ml-1 text-slate-300 hover:text-white underline inline-flex items-center gap-0.5 cursor-pointer"
                  title="Ulangi dari menit awal"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Ulang</span>
                </button>
              </div>
            )}
          </div>

          {/* Baris Ringkas: Tautan Langsung ke YouTube + Tombol Salin */}
          <div className="p-2 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-2 text-xs">
            <a
              href={item.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleOpenLink}
              className="font-mono text-teal-700 hover:text-teal-900 hover:underline inline-flex items-center gap-1 truncate group"
              title="Buka langsung di tab YouTube"
            >
              <span className="truncate">{item.youtubeUrl}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-teal-500 group-hover:text-teal-800 shrink-0" />
            </a>

            <button
              type="button"
              onClick={handleCopyLink}
              className="shrink-0 text-slate-600 hover:text-slate-900 flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 bg-white border border-slate-200 rounded-lg transition cursor-pointer hover:bg-slate-100 active:scale-95 shadow-2xs"
              title="Salin Tautan"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>

          {/* Bahan Bacaan PDF (Hanya jika topik memiliki berkas) */}
          {item.hasReadingMaterial && item.readingMaterialUrl && (
            <a
              href={item.readingMaterialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-900 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <FileText className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="truncate">Bahan Bacaan: {item.readingMaterialTitle || 'Dokumen PDF'}</span>
              <ArrowUpRight className="w-3 h-3 text-amber-700 shrink-0" />
            </a>
          )}

          {/* Blok Aksi Terintegrasi (Progres Waktu & Tombol Selesai Menjadi Satu) */}
          <div className="relative rounded-xl overflow-hidden shadow-2xs border border-slate-200/80">
            {/* Latar Belakang Bilah Progres untuk Status Belum Memenuhi Syarat */}
            {!isCompleted && !isEligible && !isFacilitator && (
              <div
                className="absolute inset-y-0 left-0 bg-teal-100/60 transition-all duration-300 pointer-events-none"
                style={{ width: `${pct}%` }}
              />
            )}

            <button
              type="button"
              id="modal-toggle-complete-btn"
              disabled={!isEligible && !isCompleted && !isFacilitator}
              onClick={handleManualToggle}
              className={`relative z-10 w-full py-3 px-4 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer active:scale-98 ${
                isCompleted
                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                  : isEligible || isFacilitator
                  ? 'bg-teal-600 text-white hover:bg-teal-700'
                  : 'bg-transparent text-slate-600 cursor-not-allowed'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>Selesai Dipelajari (Klik untuk Batal)</span>
                </>
              ) : isFacilitator ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Tandai Selesai (Akses Bebas Fasil)</span>
                </>
              ) : isEligible ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Tandai Selesai & Buka Video Berikutnya</span>
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4 text-slate-500" />
                  <span>
                    Tonton min. 90% (Sisa {formatTime(remainingSecs)} • {pct}%)
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
