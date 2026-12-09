import React from 'react';
import { Phone, MessageCircle, ArrowRight, BookOpen, Calculator, CheckCircle2 } from 'lucide-react';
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
        className="relative pl-6 sm:pl-7 group"
      >
        {/* Simpul Cabang Pohon (Horizontal stem + Node Circle) */}
        <span
          aria-hidden="true"
          className={`absolute left-0 top-7 w-6 sm:w-7 h-px transition-colors ${
            isFinished
              ? 'bg-emerald-500'
              : isLiterasi
              ? 'bg-blue-300 group-hover:bg-blue-500'
              : 'bg-teal-300 group-hover:bg-teal-500'
          }`}
        />
        <span
          aria-hidden="true"
          className={`absolute -left-[5px] top-[23px] w-2.5 h-2.5 rounded-full border-2 bg-[#F8F7F4] transition-transform duration-200 group-hover:scale-125 ${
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

        {/* Kartu Materi Cabang (1-level elevation, clean hairline border, zero pill clutter) */}
        <article
          className={`rounded-2xl bg-white border p-5 transition-all duration-200 hover:shadow-sm ${
            isFinished
              ? 'border-emerald-300/90'
              : isLiterasi
              ? 'border-stone-200/90 hover:border-blue-400'
              : 'border-stone-200/90 hover:border-teal-500'
          }`}
        >
          {/* Baris Metadata Polos (Zero-Pill Discipline) */}
          <div className="flex items-center justify-between gap-3 text-xs mb-2">
            <div className="flex items-center gap-2 text-stone-500 font-medium flex-wrap">
              <span
                className={`font-bold ${
                  isLiterasi ? 'text-blue-700' : 'text-teal-700'
                }`}
              >
                Kelompok {topic.number}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{topic.itemCount} Video</span>
              <span aria-hidden="true">·</span>
              <span>{topic.durationText}</span>
            </div>

            {isFinished && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Tuntas</span>
              </span>
            )}
          </div>

          <h3 className="font-display text-base sm:text-lg font-bold text-stone-900 leading-snug mb-2">
            Topik {topic.number}: {topic.title}
          </h3>

          <p className="text-sm text-stone-600 leading-relaxed line-clamp-2 mb-4">
            {topic.focus}
          </p>

          {/* Bar Progres & Tombol Buka Materi */}
          <div className="pt-3.5 border-t border-stone-100 flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-stone-500 font-medium">Progres Kelompok</span>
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
              className={`min-h-[40px] px-4 py-2 rounded-xl font-semibold text-xs inline-flex items-center gap-1.5 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 active:scale-98 ${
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
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
      {/* Hero Editorial Workshop & Ringkasan Progres */}
      <section className="max-w-3xl mx-auto text-center space-y-4">
        <p className="text-xs sm:text-sm font-medium text-stone-500 tracking-wide">
          Direktori Pendalaman Kelompok · 6 Topik · {totalItems} Video Kurikulum
        </p>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-stone-900 tracking-tight leading-[1.12] text-balance">
          Pohon Konsep Literasi dan Numerasi
        </h1>

        <p className="text-sm sm:text-base text-stone-600 max-w-2xl mx-auto leading-relaxed">
          Pilih cabang kelompok Anda untuk mempelajari video secara berurutan, mengunduh bahan bacaan, dan menyusun pemetaan konsep di kertas plano.
        </p>

        {/* Baris Fasilitator & Kontak Polos (Tanpa Pill Berlebihan) */}
        <div className="flex items-center justify-center gap-x-3 gap-y-2 text-xs sm:text-sm text-stone-600 flex-wrap pt-1">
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
            href={`tel:${FACILITATOR_INFO.phone}`}
            className="inline-flex items-center gap-1.5 font-mono tabular-nums text-stone-700 hover:text-teal-700 transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-stone-400" />
            <span>{FACILITATOR_INFO.phone}</span>
          </a>

          <span aria-hidden="true" className="text-stone-300">·</span>

          <a
            href={FACILITATOR_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:text-emerald-800 hover:underline underline-offset-4 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Konsultasi WhatsApp</span>
          </a>
        </div>

        {/* Strip Progres Keseluruhan Pelatihan (6 Topik) */}
        <div className="max-w-md mx-auto pt-3">
          <div className="flex items-center justify-between text-xs text-stone-600 mb-1.5">
            <span className="font-medium">Total Progres Seluruh Topik</span>
            <span className="font-mono tabular-nums font-semibold text-stone-900">
              {totalCompleted}/{totalItems} Video ({overallPercent}%)
            </span>
          </div>
          <div className="h-2 w-full bg-stone-200/80 rounded-full overflow-hidden">
            <div
              className="h-full bg-stone-900 rounded-full transition-all duration-500"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Pohon Pengetahuan Interaktif (Akar -> 2 Cabang Utama -> 6 Ranting Topik) */}
      <section aria-label="Peta Cabang Materi Literasi dan Numerasi" className="relative">
        {/* Simpul Akar Tengah (Tampil sebagai penghubung cabang di Desktop) */}
        <div className="hidden lg:flex flex-col items-center mb-2">
          <div className="px-5 py-2.5 rounded-xl bg-stone-900 text-white font-display font-bold text-sm shadow-xs">
            Akar Konsep: Literasi &amp; Numerasi
          </div>
          {/* Garis Percabangan SVG Organik dari Akar ke Cabang Kiri (Literasi) & Kanan (Numerasi) */}
          <svg
            viewBox="0 0 800 56"
            className="w-full max-w-4xl h-14 overflow-visible"
            aria-hidden="true"
          >
            {/* Batang utama turun dari akar */}
            <path d="M400 0 L400 18" stroke="#D6D3D1" strokeWidth="2" fill="none" />
            {/* Cabang Kiri ke Literasi */}
            <path
              d="M400 18 C400 38, 195 18, 195 56"
              stroke="#93C5FD"
              strokeWidth="2.5"
              fill="none"
            />
            {/* Cabang Kanan ke Numerasi */}
            <path
              d="M400 18 C400 38, 605 18, 605 56"
              stroke="#5EEAD4"
              strokeWidth="2.5"
              fill="none"
            />
            <circle cx="400" cy="18" r="4" fill="#1C1917" />
          </svg>
        </div>

        {/* Dua Kolom Cabang Utama */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-start">
          {/* CABANG 1: JALUR LITERASI */}
          <div id="jalur-literasi" className="scroll-mt-20 space-y-5">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-stone-900">
                    Cabang Literasi
                  </h2>
                  <p className="text-xs text-stone-500">
                    Kelompok 1–3 · Fondasi Teks, Membaca, &amp; Asesmen
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono tabular-nums text-blue-700 font-semibold">
                3 Topik
              </span>
            </div>

            {/* Batang Vertikal Cabang Literasi */}
            <div className="relative ml-2.5 border-l-2 border-blue-200 space-y-5 py-1">
              {literasiTopics.map(renderBranchCard)}
            </div>
          </div>

          {/* CABANG 2: JALUR NUMERASI */}
          <div id="jalur-numerasi" className="scroll-mt-20 space-y-5">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-stone-900">
                    Cabang Numerasi
                  </h2>
                  <p className="text-xs text-stone-500">
                    Kelompok 4–6 · Konsep Matematika, Konteks, &amp; Praktik
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono tabular-nums text-teal-700 font-semibold">
                3 Topik
              </span>
            </div>

            {/* Batang Vertikal Cabang Numerasi */}
            <div className="relative ml-2.5 border-l-2 border-teal-200 space-y-5 py-1">
              {numerasiTopics.map(renderBranchCard)}
            </div>
          </div>
        </div>
      </section>

      {/* Seksi Alur Kerja Kelompok: 6 Tahapan Penyusunan Mind Map Plano */}
      <section
        id="tahap-mind-map"
        className="scroll-mt-20 pt-8 border-t border-stone-200/90 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-teal-700 mb-1">
              Alur Kerja Pendalaman Kelompok
            </p>
            <h2 className="font-display text-2xl font-bold text-stone-900">
              Enam Langkah Menyusun Mind Map Plano
            </h2>
          </div>
          <p className="text-xs text-stone-500 max-w-sm">
            Gunakan alur ini setelah mempelajari seluruh video di cabang kelompok masing-masing.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MIND_MAP_GENERAL_STAGES.map((stage) => (
            <div
              key={stage.step}
              className="rounded-xl bg-white border border-stone-200/90 p-4 space-y-1.5"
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
