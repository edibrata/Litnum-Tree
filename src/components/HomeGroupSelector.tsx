import React from 'react';
import { ArrowRight, BookOpen, Calculator, CheckCircle2 } from 'lucide-react';
import { Topic } from '../types.ts';
import { FACILITATOR_INFO, CURRICULUM_TOPICS, MIND_MAP_GENERAL_STAGES } from '../data/curriculumData.ts';
import { getTopicProgress } from '../utils/progressStorage.ts';

interface HomeGroupSelectorProps {
  onSelectTopic: (topic: Topic) => void;
  onOpenFacilitatorLogin?: () => void;
}

export const HomeGroupSelector: React.FC<HomeGroupSelectorProps> = ({
  onSelectTopic,
  onOpenFacilitatorLogin,
}) => {
  const literasiTopics = CURRICULUM_TOPICS.filter((t) => t.category === 'literasi');
  const numerasiTopics = CURRICULUM_TOPICS.filter((t) => t.category === 'numerasi');

  // Hitung total progres keseluruhan 6 topik (57 video)
  const totalItems = CURRICULUM_TOPICS.reduce((acc, t) => acc + t.itemCount, 0);
  const totalCompleted = CURRICULUM_TOPICS.reduce((acc, t) => {
    const p = getTopicProgress(t.number);
    return acc + p.completedItemIds.length;
  }, 0);
  const overallPercent = totalItems > 0 ? Math.round((totalCompleted / totalItems) * 100) : 0;

  const renderBranchCard = (topic: Topic) => {
    const progress = getTopicProgress(topic.number);
    const completedCount = progress.completedItemIds.length;
    const pct = Math.round((completedCount / topic.itemCount) * 100);
    const isLiterasi = topic.category === 'literasi';
    const isFinished = completedCount >= topic.itemCount;

    return (
      <div
        key={topic.id}
        id={`group-card-${topic.number}`}
        className="relative pl-5 sm:pl-6 group"
      >
        {/* Simpul Cabang Pohon */}
        <span
          aria-hidden="true"
          className={`absolute left-0 top-6 w-5 sm:w-6 h-px transition-colors ${
            isFinished
              ? 'bg-emerald-500'
              : isLiterasi
              ? 'bg-blue-300 group-hover:bg-blue-500'
              : 'bg-teal-300 group-hover:bg-teal-500'
          }`}
        />
        <span
          aria-hidden="true"
          className={`absolute -left-[5px] top-[19px] w-2.5 h-2.5 rounded-full border-2 bg-[#F8F7F4] transition-transform duration-200 group-hover:scale-125 ${
            isFinished
              ? 'border-emerald-600 bg-emerald-600'
              : completedCount > 0
              ? isLiterasi
                ? 'border-blue-600 bg-blue-600'
                : 'border-teal-600 bg-teal-600'
              : isLiterasi
              ? 'border-blue-500'
              : 'border-teal-600'
          }`}
        />

        {/* Kartu Materi Cabang Compact & Rapi untuk Mobile, Tablet, dan Laptop */}
        <article
          className={`rounded-2xl bg-white border p-4 sm:p-5 transition-all duration-200 hover:shadow-sm ${
            isFinished
              ? 'border-emerald-300/90'
              : isLiterasi
              ? 'border-stone-200/90 hover:border-blue-400'
              : 'border-stone-200/90 hover:border-teal-500'
          }`}
        >
          {/* Metadata Polos */}
          <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs mb-1.5">
            <div className="flex items-center gap-1.5 text-stone-500 font-medium flex-wrap">
              <span className={`font-bold ${isLiterasi ? 'text-blue-700' : 'text-teal-700'}`}>
                Kelompok {topic.number}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{topic.itemCount} Video</span>
              <span aria-hidden="true">·</span>
              <span>{topic.durationText}</span>
            </div>

            {isFinished && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Tuntas</span>
              </span>
            )}
          </div>

          <h3 className="font-display text-sm sm:text-base font-bold text-stone-900 leading-snug mb-1.5">
            Topik {topic.number}: {topic.title}
          </h3>

          <p className="text-xs sm:text-[13px] text-stone-600 leading-relaxed line-clamp-2 mb-3.5">
            {topic.focus}
          </p>

          {/* Bar Progres Compact & Tombol Aksi */}
          <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-stone-500 font-medium">Progres</span>
                <span className="font-mono tabular-nums font-semibold text-stone-800">
                  {completedCount}/{topic.itemCount} ({pct}%)
                </span>
              </div>
              <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isFinished
                      ? 'bg-emerald-600'
                      : isLiterasi
                      ? 'bg-blue-600'
                      : 'bg-teal-600'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              id={`btn-open-group-${topic.number}`}
              onClick={() => onSelectTopic(topic)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl font-semibold text-xs inline-flex items-center gap-1.5 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 active:scale-98 ${
                isLiterasi
                  ? 'bg-blue-700 hover:bg-blue-800'
                  : 'bg-teal-700 hover:bg-teal-800'
              }`}
            >
              <span>Buka Materi</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </article>
      </div>
    );
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 lg:py-8 space-y-8 sm:space-y-10">
      {/* Hero Compact & Rapi */}
      <section className="max-w-3xl mx-auto text-center space-y-2.5 sm:space-y-3">
        <p className="text-xs sm:text-sm font-medium text-stone-500 tracking-wide">
          Direktori Pendalaman Kelompok · 4 Kelompok · {totalItems} Video
        </p>

        <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight leading-[1.15] text-balance">
          Pohon Konsep Literasi dan Numerasi
        </h1>

        <p className="text-xs sm:text-sm text-stone-600 max-w-2xl mx-auto leading-relaxed">
          Pilih cabang kelompok Anda untuk mempelajari video secara berurutan, mengunduh bahan bacaan, dan menyusun pemetaan konsep di kertas plano.
        </p>

        {/* Baris Fasilitator & Nomor Langsung Terhubung ke WhatsApp */}
        <div className="flex items-center justify-center gap-x-2.5 gap-y-1.5 text-xs text-stone-600 flex-wrap pt-0.5">
          <span>
            Fasilitator:{' '}
            <button
              type="button"
              id="home-facilitator-trigger-btn"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (onOpenFacilitatorLogin) onOpenFacilitatorLogin();
              }}
              className="font-bold text-stone-900 hover:text-teal-700 underline decoration-stone-300 underline-offset-4 cursor-pointer transition-colors"
              title="Masuk Mode Fasilitator"
            >
              {FACILITATOR_INFO.name}
            </button>
          </span>

          <span aria-hidden="true" className="text-stone-300">·</span>

          <a
            href={FACILITATOR_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            id="home-whatsapp-contact-link"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/90 font-mono tabular-nums font-semibold text-emerald-800 hover:text-emerald-900 transition-colors cursor-pointer whitespace-nowrap"
            title="Chat langsung via WhatsApp"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 shrink-0 text-emerald-600" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.888-.788-1.487-1.761-1.663-2.06-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            <span>{FACILITATOR_INFO.phone}</span>
          </a>
        </div>

        {/* Strip Progres Keseluruhan Compact */}
        <div className="max-w-sm sm:max-w-md mx-auto pt-2">
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-stone-600 mb-1">
            <span className="font-medium">Total Progres Seluruh Topik</span>
            <span className="font-mono tabular-nums font-semibold text-stone-900">
              {totalCompleted}/{totalItems} Video ({overallPercent}%)
            </span>
          </div>
          <div className="h-1.5 w-full bg-stone-200/80 rounded-full overflow-hidden">
            <div
              className="h-full bg-stone-900 rounded-full transition-all duration-500"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Pohon Pengetahuan Interaktif (Responsif Mobile 1 Kolom, Tablet & Laptop 2 Kolom) */}
      <section aria-label="Peta Cabang Materi Literasi dan Numerasi" className="relative">
        {/* Simpul Akar Tengah & Garis Percabangan SVG (Tampil di Tablet & Laptop) */}
        <div className="hidden md:flex flex-col items-center mb-1.5">
          <div className="px-4 py-2 rounded-xl bg-stone-900 text-white font-display font-bold text-xs lg:text-sm shadow-xs">
            Akar Konsep: Literasi &amp; Numerasi
          </div>
          <svg
            viewBox="0 0 800 44"
            className="w-full max-w-3xl lg:max-w-4xl h-11 overflow-visible"
            aria-hidden="true"
          >
            <path d="M400 0 L400 14" stroke="#D6D3D1" strokeWidth="2" fill="none" />
            <path d="M400 14 C400 32, 195 14, 195 44" stroke="#93C5FD" strokeWidth="2.5" fill="none" />
            <path d="M400 14 C400 32, 605 14, 605 44" stroke="#5EEAD4" strokeWidth="2.5" fill="none" />
            <circle cx="400" cy="14" r="3.5" fill="#1C1917" />
          </svg>
        </div>

        {/* Dua Kolom Cabang Utama */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 md:gap-6 lg:gap-10 items-start">
          {/* CABANG 1: JALUR LITERASI */}
          <div id="jalur-literasi" className="scroll-mt-16 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-stone-200">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-lg lg:text-xl font-bold text-stone-900 leading-tight">
                    Cabang Literasi
                  </h2>
                  <p className="text-[11px] sm:text-xs text-stone-500 truncate">
                    Kelompok 1–2 · Fondasi Teks, Dekoding &amp; Pemahaman
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono tabular-nums text-blue-700 font-semibold whitespace-nowrap shrink-0">
                2 Kelompok
              </span>
            </div>

            <div className="relative ml-2 border-l-2 border-blue-200 space-y-4 py-0.5">
              {literasiTopics.map(renderBranchCard)}
            </div>
          </div>

          {/* CABANG 2: JALUR NUMERASI */}
          <div id="jalur-numerasi" className="scroll-mt-16 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-stone-200">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
                  <Calculator className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-lg lg:text-xl font-bold text-stone-900 leading-tight">
                    Cabang Numerasi
                  </h2>
                  <p className="text-[11px] sm:text-xs text-stone-500 truncate">
                    Kelompok 3–4 · Konsep, Konteks &amp; Alat Numerasi
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono tabular-nums text-teal-700 font-semibold whitespace-nowrap shrink-0">
                2 Kelompok
              </span>
            </div>

            <div className="relative ml-2 border-l-2 border-teal-200 space-y-4 py-0.5">
              {numerasiTopics.map(renderBranchCard)}
            </div>
          </div>
        </div>
      </section>

      {/* Seksi Alur Kerja Kelompok: 6 Tahapan Penyusunan Mind Map Plano */}
      <section
        id="tahap-mind-map"
        className="scroll-mt-16 pt-6 border-t border-stone-200/90 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5">
          <div>
            <p className="text-xs font-semibold text-teal-700">
              Alur Kerja Pendalaman Kelompok
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900">
              Enam Langkah Menyusun Mind Map Plano
            </h2>
          </div>
          <p className="text-xs text-stone-500 max-w-sm">
            Gunakan alur ini setelah mempelajari seluruh video di cabang kelompok masing-masing.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {MIND_MAP_GENERAL_STAGES.map((stage) => (
            <div
              key={stage.step}
              className="rounded-xl bg-white border border-stone-200/90 p-3.5 sm:p-4 space-y-1"
            >
              <div className="flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-xs font-semibold text-teal-700">
                  0{stage.step}.
                </span>
                <h3 className="font-display text-sm font-bold text-stone-900">
                  {stage.stage}
                </h3>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                {stage.activity}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
