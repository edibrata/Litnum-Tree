import React from 'react';
import { Phone, MessageCircle, ArrowRight, Clock, Video } from 'lucide-react';
import { Topic } from '../types.ts';
import { FACILITATOR_INFO, CURRICULUM_TOPICS } from '../data/curriculumData.ts';
import { getTopicProgress } from '../utils/progressStorage.ts';

interface HomeGroupSelectorProps {
  onSelectTopic: (topic: Topic) => void;
  onOpenFacilitatorLogin?: () => void;
}

export const HomeGroupSelector: React.FC<HomeGroupSelectorProps> = ({
  onSelectTopic,
  onOpenFacilitatorLogin,
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header Bersih & Ringkas */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          KONSEP LITERASI DAN NUMERASI
        </h1>

        {/* Sub Header dengan Teks Edi Brata yang Interaktif */}
        <div className="flex items-center justify-center gap-3 text-xs sm:text-sm text-slate-600 flex-wrap">
          <button
            type="button"
            id="home-facilitator-trigger-btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (onOpenFacilitatorLogin) onOpenFacilitatorLogin();
            }}
            className="font-bold text-slate-800 hover:text-teal-700 hover:underline cursor-pointer transition-all duration-150 px-1 py-0.5 rounded-sm active:scale-95"
            title="Akses Fasilitator"
          >
            {FACILITATOR_INFO.name}
          </button>

          <span className="text-slate-300">•</span>
          <a
            href={`tel:${FACILITATOR_INFO.phone}`}
            className="hover:text-teal-700 inline-flex items-center gap-1 font-mono text-slate-600"
          >
            <Phone className="w-3.5 h-3.5 text-slate-400" />
            <span>{FACILITATOR_INFO.phone}</span>
          </a>
          <a
            href={FACILITATOR_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-xs transition cursor-pointer"
          >
            <MessageCircle className="w-3 h-3" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Grid 6 Kartu Kelompok (3 Literasi warna Biru, 3 Numerasi warna Teal) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
        {CURRICULUM_TOPICS.map((topic) => {
          const progress = getTopicProgress(topic.number);
          const completedCount = progress.completedItemIds.length;
          const pct = Math.round((completedCount / topic.itemCount) * 100);
          const isLiterasi = topic.category === 'literasi';

          return (
            <div
              key={topic.id}
              id={`group-card-${topic.number}`}
              className={`rounded-2xl border bg-white p-5 shadow-xs flex flex-col justify-between transition-all duration-200 hover:shadow-md ${
                isLiterasi
                  ? 'border-blue-200 hover:border-blue-400'
                  : 'border-teal-200 hover:border-teal-400'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`text-xs font-black uppercase px-2.5 py-0.5 rounded-md ${
                      isLiterasi
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-teal-100 text-teal-800'
                    }`}
                  >
                    Kelompok {topic.number}
                  </span>

                  {completedCount > 0 && (
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {completedCount}/{topic.itemCount} Selesai ({pct}%)
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-slate-900 leading-snug mb-1.5">
                  Topik {topic.number}: {topic.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-4">
                  {topic.focus}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Video className="w-3.5 h-3.5 text-slate-400" />
                    <strong>{topic.itemCount}</strong> Video
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {topic.durationText}
                  </span>
                </div>

                <button
                  type="button"
                  id={`btn-open-group-${topic.number}`}
                  onClick={() => onSelectTopic(topic)}
                  className={`w-full py-2 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 text-white transition shadow-xs cursor-pointer active:scale-98 ${
                    isLiterasi
                      ? 'bg-blue-600 hover:bg-blue-700'
                      : 'bg-teal-600 hover:bg-teal-700'
                  }`}
                >
                  <span>Buka Materi Kelompok {topic.number}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
