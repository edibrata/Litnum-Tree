import React from 'react';
import { Clock, Map, ShieldCheck } from 'lucide-react';
import { Topic, VideoItem, VideoStatus, TopicProgress } from '../types.ts';
import { SequentialVideoCard } from './SequentialVideoCard.tsx';
import { isItemUnlocked } from '../utils/progressStorage.ts';

interface TopicDetailViewProps {
  topic: Topic;
  progress: TopicProgress;
  isFacilitator?: boolean;
  onPlayInPage: (item: VideoItem) => void;
  onOpenInYouTube: (item: VideoItem) => void;
  onToggleComplete: (item: VideoItem) => void;
}

export const TopicDetailView: React.FC<TopicDetailViewProps> = ({
  topic,
  progress,
  isFacilitator = false,
  onPlayInPage,
  onOpenInYouTube,
  onToggleComplete,
}) => {
  const allOrderedItems: VideoItem[] = topic.sections.flatMap((s) => s.items);
  const completedCount = progress.completedItemIds.length;
  const totalCount = topic.itemCount;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  const isLiterasi = topic.category === 'literasi';

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6 sm:space-y-7">
      {/* Header Topik Editorial (Zero-Pill, Hairline Border, Progres Jelas) */}
      <section className="rounded-2xl bg-white border border-stone-200/90 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mb-1.5">
          <span
            className={`font-bold ${isLiterasi ? 'text-blue-700' : 'text-teal-700'}`}
          >
            Kelompok {topic.number} · Jalur {isLiterasi ? 'Literasi' : 'Numerasi'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
            <Clock className="w-3.5 h-3.5 text-stone-400" />
            {topic.durationText}
          </span>
          {isFacilitator && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                <span>Akses Penuh Fasilitator</span>
              </span>
            </>
          )}
        </div>

        <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-extrabold text-stone-900 leading-snug text-balance">
          Topik {topic.number}: {topic.title}
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed max-w-4xl">
          {topic.focus}
        </p>

        {/* Bar Progres Topik */}
        <div className="mt-4 pt-3.5 border-t border-stone-100 flex items-center gap-4">
          <div className="flex-1 h-1.5 sm:h-2 bg-stone-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                progressPercent >= 100
                  ? 'bg-emerald-600'
                  : isLiterasi
                  ? 'bg-blue-700'
                  : 'bg-teal-700'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs font-mono tabular-nums font-semibold text-stone-800 whitespace-nowrap">
            {completedCount}/{totalCount} Video ({progressPercent}%)
          </span>
        </div>
      </section>

      {/* Split Workspace: Kiri Jalur Video Sekuensial + Kanan Panduan Mind Map Plano */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Jalur Video Sekuensial */}
        <section id="daftar-materi-topik" className="lg:col-span-8 space-y-6 sm:space-y-7 scroll-mt-16">
          {topic.sections.map((section) => (
            <div key={section.id} className="space-y-3.5">
              {/* Subjudul Bagian */}
              <div className="flex items-baseline gap-2.5 pb-2 border-b border-stone-200">
                <span
                  className={`font-mono text-xs font-bold ${
                    isLiterasi ? 'text-blue-700' : 'text-teal-700'
                  }`}
                >
                  Bagian {section.code}.
                </span>
                <h2 className="font-display text-base sm:text-lg font-bold text-stone-900">
                  {section.title}
                </h2>
              </div>

              {/* Simpul-simpul Video Terhubung */}
              <div>
                {section.items.map((item, idx) => {
                  const unlocked = isItemUnlocked(item, allOrderedItems, progress, isFacilitator);
                  const isCompleted = progress.completedItemIds.includes(item.id);

                  let status: VideoStatus = 'locked';
                  if (isCompleted) status = 'completed';
                  else if (unlocked || isFacilitator) status = 'unlocked';

                  return (
                    <SequentialVideoCard
                      key={item.id}
                      item={item}
                      status={status}
                      isLastInSection={idx === section.items.length - 1}
                      isFacilitator={isFacilitator}
                      previousItemNumber={item.itemNumber - 1}
                      onPlayInPage={onPlayInPage}
                      onOpenInYouTube={onOpenInYouTube}
                      onToggleComplete={onToggleComplete}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {/* Panel Kanan (Sticky di Desktop): Panduan Mind Map Kertas Plano */}
        <aside
          id="panduan-plano-topik"
          className="lg:col-span-4 lg:sticky lg:top-16 scroll-mt-16 rounded-2xl border border-stone-200/90 bg-white p-4 sm:p-5 space-y-3.5"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 ${
                isLiterasi ? 'bg-blue-700' : 'bg-teal-700'
              }`}
            >
              <Map className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-sm sm:text-base font-bold text-stone-900">
                Panduan Mind Map Plano
              </h2>
              <p className="text-xs text-stone-500">Kelompok {topic.number}</p>
            </div>
          </div>

          <div className="divide-y divide-stone-100 text-xs space-y-3">
            <div className="pb-3">
              <strong className="block font-semibold text-stone-900 mb-1">
                1. Konsep Utama
              </strong>
              <p className="text-stone-600 leading-relaxed">
                {topic.mindMapPrompt.mainConcept}
              </p>
            </div>

            <div className="pb-3">
              <strong className="block font-semibold text-stone-900 mb-1.5">
                2. Subkonsep &amp; Alur Cabang
              </strong>
              <ul className="space-y-1 text-stone-600 list-disc pl-4">
                {topic.mindMapPrompt.subConcepts.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="pb-3">
              <strong className="block font-semibold text-stone-900 mb-1.5">
                3. Kebutuhan Murid
              </strong>
              <ul className="space-y-1 text-stone-600 list-disc pl-4">
                {topic.mindMapPrompt.studentNeeds.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>

            <div className="pb-3">
              <strong className="block font-semibold text-stone-900 mb-1.5">
                4. Strategi Guru &amp; Contoh
              </strong>
              <ul className="space-y-1 text-stone-600 list-disc pl-4">
                {topic.mindMapPrompt.teacherStrategies.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="pt-1 text-stone-500 leading-relaxed">
              <strong className="text-stone-700">Tips Plano:</strong>{' '}
              {topic.mindMapPrompt.summaryHint}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
