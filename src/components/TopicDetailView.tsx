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
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-5 space-y-5">
      {/* Header Kartu Topik */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 shadow-xs ${
          isLiterasi ? 'bg-blue-50/40 border-blue-200' : 'bg-teal-50/40 border-teal-200'
        }`}
      >
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span
            className={`text-xs font-black uppercase px-2.5 py-0.5 rounded-md ${
              isLiterasi ? 'bg-blue-600 text-white' : 'bg-teal-600 text-white'
            }`}
          >
            Kelompok {topic.number}
          </span>
          <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {topic.durationText}
          </span>
          {isFacilitator && (
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>Akses Penuh Fasil</span>
            </span>
          )}
        </div>

        <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug">
          Topik {topic.number}: {topic.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
          {topic.focus}
        </p>

        {/* Progress Bar Ringkas */}
        <div className="mt-3.5 pt-3 border-t border-slate-200/60 flex items-center gap-3">
          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isLiterasi ? 'bg-blue-600' : 'bg-teal-600'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs font-bold text-slate-700 whitespace-nowrap">
            {completedCount}/{totalCount} Video ({progressPercent}%)
          </span>
        </div>
      </div>

      {/* Daftar Video Sekuensial */}
      <div className="space-y-5">
        {topic.sections.map((section) => (
          <div key={section.id} className="space-y-2.5">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-200">
              <span className="w-5 h-5 rounded bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center">
                {section.code}
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-slate-800">
                {section.title}
              </h3>
            </div>

            <div className="space-y-2.5">
              {section.items.map((item) => {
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
      </div>

      {/* Panduan Mind Map Kertas Plano */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
        <div className="flex items-center gap-2">
          <Map className="w-4 h-4 text-teal-600" />
          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
            Panduan Mind Map Plano — Kelompok {topic.number}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
            <strong className="block text-slate-800">Konsep Utama:</strong>
            <span className="text-slate-600">{topic.mindMapPrompt.mainConcept}</span>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
            <strong className="block text-slate-800">Subkonsep / Alur:</strong>
            <span className="text-slate-600">{topic.mindMapPrompt.subConcepts.join(' • ')}</span>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
            <strong className="block text-slate-800">Kebutuhan Murid:</strong>
            <span className="text-slate-600">{topic.mindMapPrompt.studentNeeds.join(' • ')}</span>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
            <strong className="block text-slate-800">Strategi Guru & Contoh:</strong>
            <span className="text-slate-600">
              {topic.mindMapPrompt.teacherStrategies.join(' • ')}
            </span>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 italic">
          *Susun hubungan antarkonsep di kertas plano menggunakan kata kunci, cabang, dan warna.
        </p>
      </div>
    </div>
  );
};
