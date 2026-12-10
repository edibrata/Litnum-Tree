import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, ArrowLeft, RotateCcw, Check, TreeDeciduous, UserCheck } from 'lucide-react';
import { CURRICULUM_TOPICS } from './data/curriculumData.ts';
import { Topic, VideoItem, TopicProgress } from './types.ts';
import { HomeGroupSelector } from './components/HomeGroupSelector.tsx';
import { TopicDetailView } from './components/TopicDetailView.tsx';
import { ItemModal } from './components/ItemModal.tsx';
import { FacilitatorLoginModal } from './components/FacilitatorLoginModal.tsx';
import DeveloperProfileModal from './components/DeveloperProfileModal.tsx';
import { NpsnAccessGate } from './components/NpsnAccessGate.tsx';
import {
  getTopicProgress,
  saveTopicProgress,
  resetTopicProgress,
  logYouTubeOpened,
  getFacilitatorAuthStatus,
  setFacilitatorAuthStatus,
  getNpsnAuthStatus,
  setNpsnAuthStatus,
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

  // Status Verifikasi NPSN, Fasilitator & Profil Pengembang
  const [isNpsnVerified, setIsNpsnVerified] = useState<boolean>(() => getNpsnAuthStatus());
  const [isFacilitator, setIsFacilitator] = useState<boolean>(() => getFacilitatorAuthStatus());
  const [showFacilitatorModal, setShowFacilitatorModal] = useState<boolean>(false);
  const [isDevProfileOpen, setIsDevProfileOpen] = useState<boolean>(false);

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
      } else if (!hash || hash === 'jalur-literasi' || hash === 'jalur-numerasi' || hash === 'tahap-mind-map') {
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

  const handleJumpSection = (sectionId: string) => {
    if (selectedTopic) {
      setSelectedTopic(null);
      window.location.hash = '';
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePlayInPage = (item: VideoItem) => {
    setActiveModalItem(item);
  };

  const handleOpenInYouTube = (item: VideoItem) => {
    logYouTubeOpened(item.id);
    window.open(item.youtubeUrl, '_blank', 'noopener,noreferrer');
  };

  const handleToggleCompleteItem = useCallback((item: VideoItem) => {
    setCurrentProgress((prev) => {
      const isDone = prev.completedItemIds.includes(item.id);
      const newCompleted = isDone
        ? prev.completedItemIds.filter((id) => id !== item.id)
        : [...prev.completedItemIds, item.id];

      const updated: TopicProgress = {
        ...prev,
        completedItemIds: newCompleted,
      };
      saveTopicProgress(updated);
      return updated;
    });
  }, []);

  const handleToggleCompleteFromModal = useCallback((itemId: string) => {
    setCurrentProgress((prev) => {
      const isDone = prev.completedItemIds.includes(itemId);
      const newCompleted = isDone
        ? prev.completedItemIds.filter((id) => id !== itemId)
        : [...prev.completedItemIds, itemId];

      const updated: TopicProgress = {
        ...prev,
        completedItemIds: newCompleted,
      };
      saveTopicProgress(updated);
      return updated;
    });
  }, []);

  const handleResetProgress = () => {
    if (!selectedTopic) return;
    const allOrderedItems = selectedTopic.sections.flatMap((s) => s.items);
    const itemIds = allOrderedItems.map((i) => i.id);
    const fresh = resetTopicProgress(selectedTopic.number, itemIds);
    setCurrentProgress(fresh);
    setResetFeedback(true);
    setTimeout(() => setResetFeedback(false), 1800);
  };

  const handleNpsnVerified = () => {
    setIsNpsnVerified(true);
    setNpsnAuthStatus(true);
  };

  const handleFacilitatorLoginSuccess = () => {
    setIsFacilitator(true);
    setFacilitatorAuthStatus(true);
  };

  const handleFacilitatorLogout = () => {
    setIsFacilitator(false);
    setFacilitatorAuthStatus(false);
  };

  if (!isNpsnVerified && !isFacilitator) {
    return (
      <NpsnAccessGate
        onNpsnVerified={handleNpsnVerified}
        onFacilitatorVerified={handleFacilitatorLoginSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-workshop-grid text-stone-900 flex flex-col font-sans antialiased">
      {/* Top Bar: 3 Zona Bersih & Compact */}
      <header className="sticky top-0 z-30 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-stone-200/90 px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 sm:gap-8">
          {/* Zona 1: Brand Wordmark Satu Baris */}
          <button
            type="button"
            id="brand-home-btn"
            onClick={handleBackToHome}
            className="inline-flex items-center gap-2 text-left font-display text-base sm:text-lg font-extrabold tracking-tight text-stone-900 hover:text-teal-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Ke Peta Utama"
          >
            <TreeDeciduous className="w-5 h-5 text-teal-700 shrink-0" aria-hidden="true" />
            <span>Litnum Tree</span>
          </button>

          {/* Zona 2: Tautan Navigasi Ringkas Satu Baris */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
          >
            {selectedTopic ? (
              <>
                <button
                  type="button"
                  onClick={handleBackToHome}
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Peta 4 Kelompok
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('daftar-materi-topik')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Alur Video
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('panduan-plano-topik')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Panduan Plano
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleJumpSection('jalur-literasi')}
                  className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Jalur Literasi
                </button>
                <button
                  type="button"
                  onClick={() => handleJumpSection('jalur-numerasi')}
                  className="hover:text-teal-700 hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Jalur Numerasi
                </button>
                <button
                  type="button"
                  onClick={() => handleJumpSection('tahap-mind-map')}
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Tahap Mind Map
                </button>
              </>
            )}
          </nav>

          {/* Zona 3: Aksi Utama */}
          <div className="flex items-center gap-2 shrink-0">
            {selectedTopic ? (
              <>
                {isFacilitator && (
                  <button
                    type="button"
                    id="facilitator-status-badge-btn"
                    onClick={() => setShowFacilitatorModal(true)}
                    className="px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-900 bg-amber-100/90 hover:bg-amber-200 border border-amber-300/80 inline-flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap shrink-0"
                    title="Kelola Mode Fasilitator"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                    <span className="hidden sm:inline">Mode Fasil</span>
                  </button>
                )}

                <button
                  type="button"
                  id="header-btn-reset"
                  onClick={handleResetProgress}
                  className={`min-h-[36px] min-w-[36px] p-1.5 rounded-lg border transition cursor-pointer flex items-center justify-center ${
                    resetFeedback
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-white border-stone-200 text-stone-600 hover:text-red-700 hover:border-red-200 hover:bg-red-50'
                  }`}
                  aria-label="Reset progres kelompok ini"
                  title={resetFeedback ? 'Progres direset!' : 'Reset progres kelompok ini'}
                >
                  {resetFeedback ? (
                    <Check className="w-4 h-4 text-emerald-700" />
                  ) : (
                    <RotateCcw className="w-4 h-4 transition-transform active:-rotate-90" />
                  )}
                </button>

                <button
                  type="button"
                  id="header-back-to-home-btn"
                  onClick={handleBackToHome}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  aria-label="Kembali ke Peta Topik"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                id="facilitator-trigger-btn"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowFacilitatorModal(true);
                }}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  isFacilitator
                    ? 'bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200'
                    : 'bg-white text-stone-800 border border-stone-300 hover:border-stone-400 hover:bg-stone-100'
                }`}
                title="Akses Mode Fasilitator"
              >
                <ShieldCheck className={`w-3.5 h-3.5 ${isFacilitator ? 'text-amber-700' : 'text-teal-700'}`} />
                <span>{isFacilitator ? 'Mode Fasil Aktif' : 'Akses Fasilitator'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-6 sm:pb-8">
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

      {/* Sticky Footer: Selalu Muncul, Mobile Trigger Di Atas & Mencolok Rata Tengah */}
      <footer className="sticky bottom-0 z-20 border-t border-stone-200/90 bg-[#F8F7F4]/95 backdrop-blur-sm py-2 sm:py-2.5 px-4 sm:px-6 lg:px-8 print:hidden">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-4 text-center sm:text-left">
          {/* Trigger Profil Pengembang: Di atas & rata tengah pada HP, di kanan pada Tablet/Laptop */}
          <button
            type="button"
            id="developer-profile-trigger-btn"
            onClick={() => setIsDevProfileOpen(true)}
            className="order-1 sm:order-2 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-teal-700 via-teal-600 to-blue-700 hover:from-teal-800 hover:to-blue-800 text-white text-xs font-bold shadow-sm hover:shadow-md transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95 ring-1 ring-white/30"
            title="Lihat Profil Pengembang"
          >
            <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Dikembangkan oleh Edi Brata</span>
          </button>

          {/* Teks Keterangan Program */}
          <span className="order-2 sm:order-1 text-[11px] sm:text-xs font-medium text-stone-600 leading-tight">
            Bahan Pendalaman Kelompok Literasi dan Numerasi
          </span>
        </div>
      </footer>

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

      {/* Modal Profil Pengembang */}
      <DeveloperProfileModal
        isOpen={isDevProfileOpen}
        onClose={() => setIsDevProfileOpen(false)}
      />
    </div>
  );
}
