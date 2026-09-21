import React, { useState, useEffect } from 'react';
import { ShieldCheck, ArrowLeft, RotateCcw, Check } from 'lucide-react';
import { CURRICULUM_TOPICS } from './data/curriculumData.ts';
import { Topic, VideoItem, TopicProgress } from './types.ts';
import { HomeGroupSelector } from './components/HomeGroupSelector.tsx';
import { TopicDetailView } from './components/TopicDetailView.tsx';
import { ItemModal } from './components/ItemModal.tsx';
import { FacilitatorLoginModal } from './components/FacilitatorLoginModal.tsx';
import {
  getTopicProgress,
  saveTopicProgress,
  resetTopicProgress,
  logYouTubeOpened,
  getFacilitatorAuthStatus,
  setFacilitatorAuthStatus,
} from './utils/progressStorage.ts';

export default function App() {
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [currentProgress, setCurrentProgress] = useState<TopicProgress>({
    topicNumber: 1,
    completedItemIds: [],
    readMaterialIds: [],
    lastOpenedAt: new Date().toISOString(),
  });
  const [activeModalItem, setActiveModalItem] = useState<VideoItem | null>(null);

  // Status Fasilitator
  const [isFacilitator, setIsFacilitator] = useState<boolean>(() => getFacilitatorAuthStatus());
  const [showFacilitatorModal, setShowFacilitatorModal] = useState<boolean>(false);

  // State Feedback Reset di Header
  const [resetFeedback, setResetFeedback] = useState(false);

  // Hash route listener
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash.startsWith('topik-')) {
        const found = CURRICULUM_TOPICS.find((t) => t.id === hash);
        if (found) {
          setSelectedTopic(found);
          setCurrentProgress(getTopicProgress(found.number));
        }
      } else if (!hash) {
        setSelectedTopic(null);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSelectTopic = (topic: Topic) => {
    setSelectedTopic(topic);
    setCurrentProgress(getTopicProgress(topic.number));
    window.location.hash = topic.id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToHome = () => {
    setSelectedTopic(null);
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayInPage = (item: VideoItem) => {
    setActiveModalItem(item);
  };

  const handleOpenInYouTube = (item: VideoItem) => {
    logYouTubeOpened(item.id);
    window.open(item.youtubeUrl, '_blank', 'noopener,noreferrer');
  };

  const handleToggleCompleteItem = (item: VideoItem) => {
    if (!selectedTopic) return;
    const isDone = currentProgress.completedItemIds.includes(item.id);
    const newCompleted = isDone
      ? currentProgress.completedItemIds.filter((id) => id !== item.id)
      : [...currentProgress.completedItemIds, item.id];

    const updated: TopicProgress = {
      ...currentProgress,
      completedItemIds: newCompleted,
    };
    saveTopicProgress(updated);
    setCurrentProgress(updated);
  };

  const handleToggleCompleteFromModal = (itemId: string) => {
    if (!selectedTopic) return;
    const isDone = currentProgress.completedItemIds.includes(itemId);
    const newCompleted = isDone
      ? currentProgress.completedItemIds.filter((id) => id !== itemId)
      : [...currentProgress.completedItemIds, itemId];

    const updated: TopicProgress = {
      ...currentProgress,
      completedItemIds: newCompleted,
    };
    saveTopicProgress(updated);
    setCurrentProgress(updated);
  };

  const handleResetProgress = () => {
    if (!selectedTopic) return;
    const allOrderedItems = selectedTopic.sections.flatMap((s) => s.items);
    const itemIds = allOrderedItems.map((i) => i.id);
    const fresh = resetTopicProgress(selectedTopic.number, itemIds);
    setCurrentProgress(fresh);
    setResetFeedback(true);
    setTimeout(() => setResetFeedback(false), 1800);
  };

  const handleFacilitatorLoginSuccess = () => {
    setIsFacilitator(true);
    setFacilitatorAuthStatus(true);
  };

  const handleFacilitatorLogout = () => {
    setIsFacilitator(false);
    setFacilitatorAuthStatus(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased">
      {/* Top Bar Bersih & Minimalis */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 py-2.5">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {/* Logo Kotak LN: Klik untuk ke Home */}
            <button
              type="button"
              id="brand-home-btn"
              onClick={handleBackToHome}
              className="w-7 h-7 rounded-lg bg-teal-600 text-white font-black flex items-center justify-center text-xs cursor-pointer shadow-2xs hover:bg-teal-700 transition"
              title="Ke Halaman Utama"
            >
              LN
            </button>

            <div className="leading-tight">
              {/* Judul: Klik untuk ke Home */}
              <button
                type="button"
                id="header-title-btn"
                onClick={handleBackToHome}
                className="text-left text-xs sm:text-sm font-extrabold text-slate-900 tracking-tight hover:text-teal-700 cursor-pointer transition block"
              >
                KONSEP LITERASI DAN NUMERASI
              </button>

              {/* Sub-baris: Edi Brata (Tombol Akses Fasilitator) + Nomor Telepon */}
              <div className="text-[10px] text-slate-500 flex items-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  id="facilitator-trigger-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowFacilitatorModal(true);
                  }}
                  className="font-semibold text-slate-800 hover:text-teal-700 hover:underline cursor-pointer transition-colors duration-150 inline-flex items-center gap-0.5 group active:scale-95"
                  title="Akses Fasilitator"
                >
                  <span className="group-hover:text-teal-700">Edi Brata</span>
                </button>
                <span className="text-slate-400 font-mono">(087773949015)</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Badge Mode Fasilitator */}
            {isFacilitator && (
              <button
                type="button"
                id="facilitator-status-badge-btn"
                onClick={() => setShowFacilitatorModal(true)}
                className="px-2.5 py-1 rounded-lg text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 border border-amber-300 flex items-center gap-1 cursor-pointer transition"
                title="Kelola Mode Fasilitator"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span className="hidden sm:inline">Mode Fasil Aktif</span>
              </button>
            )}

            {/* Kontrol saat Topik Aktif: Ikon Reset & Tombol Kembali Berdampingan */}
            {selectedTopic && (
              <>
                {/* Ikon Tombol Reset */}
                <div className="relative group">
                  <button
                    type="button"
                    id="header-btn-reset"
                    onClick={handleResetProgress}
                    className={`p-1.5 rounded-lg border transition cursor-pointer flex items-center justify-center ${
                      resetFeedback
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-600'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50'
                    }`}
                    aria-label="Reset progres kelompok ini"
                  >
                    {resetFeedback ? (
                      <Check className="w-4 h-4 text-emerald-600 animate-scale-in" />
                    ) : (
                      <RotateCcw className="w-4 h-4 transition-transform active:-rotate-90" />
                    )}
                  </button>

                  <div className="absolute right-0 top-full mt-2 hidden group-hover:block z-50 px-2.5 py-1 bg-slate-900 text-white text-[11px] font-medium rounded-md shadow-xl pointer-events-none whitespace-nowrap">
                    {resetFeedback ? 'Progres direset!' : 'Reset progres kelompok ini'}
                    <div className="absolute bottom-full right-2.5 border-4 border-transparent border-b-slate-900" />
                  </div>
                </div>

                {/* Tombol Kembali */}
                <div className="relative group">
                  <button
                    type="button"
                    id="header-back-to-home-btn"
                    onClick={handleBackToHome}
                    className="px-2.5 py-1 rounded-lg text-xs font-bold text-teal-700 hover:bg-teal-50 border border-teal-200 transition cursor-pointer flex items-center gap-1 active:scale-95 shadow-2xs"
                    aria-label="Kembali ke Daftar Kelompok"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-teal-700" />
                    <span>Kembali</span>
                  </button>
                  <div className="absolute right-0 top-full mt-2 hidden group-hover:block z-50 px-2.5 py-1 bg-slate-900 text-white text-[11px] font-medium rounded-md shadow-xl pointer-events-none whitespace-nowrap">
                    Kembali ke Daftar Kelompok
                    <div className="absolute bottom-full right-4 border-4 border-transparent border-b-slate-900" />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main View */}
      <main className="flex-1 pb-12">
        {selectedTopic ? (
          <TopicDetailView
            topic={selectedTopic}
            progress={currentProgress}
            isFacilitator={isFacilitator}
            onPlayInPage={handlePlayInPage}
            onOpenInYouTube={handleOpenInYouTube}
            onToggleComplete={handleToggleCompleteItem}
          />
        ) : (
          <HomeGroupSelector
            onSelectTopic={handleSelectTopic}
            onOpenFacilitatorLogin={() => setShowFacilitatorModal(true)}
          />
        )}
      </main>

      {/* Video Player Modal */}
      {activeModalItem && selectedTopic && (
        <ItemModal
          item={activeModalItem}
          topic={selectedTopic}
          isCompleted={currentProgress.completedItemIds.includes(activeModalItem.id)}
          isFacilitator={isFacilitator}
          onToggleComplete={handleToggleCompleteFromModal}
          onClose={() => setActiveModalItem(null)}
          onOpenYouTubeDirect={handleOpenInYouTube}
        />
      )}

      {/* Dialog Login Fasilitator */}
      <FacilitatorLoginModal
        isOpen={showFacilitatorModal}
        onClose={() => setShowFacilitatorModal(false)}
        onLoginSuccess={handleFacilitatorLoginSuccess}
        isLoggedIn={isFacilitator}
        onLogout={handleFacilitatorLogout}
      />
    </div>
  );
}
