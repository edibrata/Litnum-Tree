import React, { useState } from 'react';
import {
  TreeDeciduous,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Lock,
  School,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FACILITATOR_INFO } from '../data/curriculumData.ts';

interface NpsnAccessGateProps {
  onNpsnVerified: () => void;
  onFacilitatorVerified: () => void;
}

const VALID_NPSN = '20602669';

export const NpsnAccessGate: React.FC<NpsnAccessGateProps> = ({
  onNpsnVerified,
  onFacilitatorVerified,
}) => {
  const [mode, setMode] = useState<'npsn' | 'facilitator'>('npsn');
  const [npsnInput, setNpsnInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [shakeCount, setShakeCount] = useState(0);

  const triggerError = (message: string) => {
    setSuccessMsg('');
    setErrorMsg(message);
    setShakeCount((prev) => prev + 1);
  };

  const handleNpsnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 8);
    setNpsnInput(digitsOnly);
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmitNpsn = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = npsnInput.trim();

    if (!cleaned) {
      triggerError('Silakan masukkan 8 digit NPSN sekolah Anda terlebih dahulu.');
      return;
    }

    if (cleaned.length < 8) {
      triggerError(`NPSN harus terdiri dari 8 digit angka (saat ini ${cleaned.length} digit).`);
      return;
    }

    if (cleaned !== VALID_NPSN) {
      triggerError('NPSN tidak cocok. Pastikan 8 digit NPSN yang Anda masukkan sudah benar.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('NPSN terverifikasi. Membuka materi pelatihan...');
    setTimeout(() => {
      onNpsnVerified();
    }, 450);
  };

  const handleSubmitFacilitator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) {
      triggerError('Silakan masukkan kata sandi fasilitator.');
      return;
    }

    if (passwordInput !== 'EdiBrata#1') {
      triggerError('Kata sandi fasilitator salah. Periksa kembali lalu coba lagi.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('Akses Fasilitator aktif. Membuka direktori materi...');
    setTimeout(() => {
      onFacilitatorVerified();
    }, 450);
  };

  const handleSwitchMode = (nextMode: 'npsn' | 'facilitator') => {
    setMode(nextMode);
    setErrorMsg('');
    setSuccessMsg('');
  };

  return (
    <div className="min-h-screen bg-workshop-grid text-stone-900 flex flex-col justify-between p-4 sm:p-6 font-sans antialiased">
      {/* Header Ringkas */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between py-1">
        <div className="inline-flex items-center gap-2 font-display text-base sm:text-lg font-extrabold tracking-tight text-stone-900">
          <TreeDeciduous className="w-5 h-5 text-teal-700 shrink-0" aria-hidden="true" />
          <span>Litnum Tree</span>
        </div>
        <span className="text-xs font-medium text-stone-500">
          Verifikasi Akses
        </span>
      </header>

      {/* Kartu Gerbang Tengah */}
      <main className="flex-1 flex items-center justify-center py-6">
        <motion.div
          key={shakeCount}
          animate={shakeCount > 0 ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md bg-white rounded-2xl border border-stone-200/90 shadow-lg overflow-hidden"
        >
          <div className="p-5 sm:p-7 space-y-5">
            {/* Judul & Keterangan */}
            <div className="text-center space-y-2">
              <div
                className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center ${
                  mode === 'npsn'
                    ? 'bg-teal-50 text-teal-700 border border-teal-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                {mode === 'npsn' ? (
                  <School className="w-6 h-6" />
                ) : (
                  <ShieldCheck className="w-6 h-6" />
                )}
              </div>

              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">
                {mode === 'npsn' ? 'Masukkan NPSN Sekolah' : 'Masuk Mode Fasilitator'}
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {mode === 'npsn'
                  ? 'Akses Bahan Pendalaman Kelompok Literasi dan Numerasi cukup diverifikasi satu kali di perangkat ini.'
                  : 'Fasilitator dapat langsung membuka seluruh materi tanpa batasan urutan maupun input NPSN.'}
              </p>
            </div>

            {/* Pemilih Mode: Peserta (NPSN) vs Fasilitator */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-stone-100 rounded-xl text-xs font-semibold">
              <button
                type="button"
                id="gate-tab-npsn"
                onClick={() => handleSwitchMode('npsn')}
                className={`py-2 px-3 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'npsn'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Peserta (NPSN)
              </button>
              <button
                type="button"
                id="gate-tab-facilitator"
                onClick={() => handleSwitchMode('facilitator')}
                className={`py-2 px-3 rounded-lg transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
                  mode === 'facilitator'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                <span>Fasilitator</span>
              </button>
            </div>

            {/* Notifikasi Elegan (Error / Sukses) */}
            <AnimatePresence mode="wait">
              {errorMsg && (
                <motion.div
                  key="gate-error"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed font-medium">{errorMsg}</span>
                </motion.div>
              )}

              {successMsg && (
                <motion.div
                  key="gate-success"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  role="status"
                  className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-semibold">{successMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form Input NPSN atau Form Fasilitator */}
            {mode === 'npsn' ? (
              <form onSubmit={handleSubmitNpsn} className="space-y-4">
                <div>
                  <label
                    htmlFor="npsn-input-field"
                    className="block text-xs font-semibold text-stone-700 mb-1.5"
                  >
                    Nomor Pokok Sekolah Nasional (8 Digit)
                  </label>
                  <input
                    id="npsn-input-field"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={8}
                    autoComplete="off"
                    autoFocus
                    value={npsnInput}
                    onChange={handleNpsnChange}
                    placeholder="••••••••"
                    className={`w-full py-3 px-4 text-center font-mono tabular-nums text-lg sm:text-xl font-bold tracking-[0.25em] rounded-xl border bg-[#F8F7F4] transition-colors focus:outline-none focus:ring-2 ${
                      errorMsg
                        ? 'border-red-300 focus:ring-red-500 text-red-900'
                        : 'border-stone-300 focus:border-teal-700 focus:ring-teal-600/30 text-stone-900'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  id="npsn-submit-btn"
                  disabled={!!successMsg}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-70 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-99"
                >
                  <span>Buka Materi Pelatihan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmitFacilitator} className="space-y-4">
                <div>
                  <label
                    htmlFor="gate-facilitator-password"
                    className="block text-xs font-semibold text-stone-700 mb-1.5"
                  >
                    Kata Sandi Fasilitator
                  </label>
                  <div className="relative">
                    <input
                      id="gate-facilitator-password"
                      type="password"
                      autoFocus
                      value={passwordInput}
                      onChange={(e) => {
                        setPasswordInput(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="Masukkan kata sandi"
                      className={`w-full pl-10 pr-4 py-3 text-sm rounded-xl border bg-[#F8F7F4] font-mono transition-colors focus:outline-none focus:ring-2 ${
                        errorMsg
                          ? 'border-red-300 focus:ring-red-500 text-red-900'
                          : 'border-stone-300 focus:border-teal-700 focus:ring-teal-600/30 text-stone-900'
                      }`}
                    />
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <button
                  type="submit"
                  id="gate-facilitator-submit-btn"
                  disabled={!!successMsg}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-70 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-99"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Masuk sebagai Fasilitator</span>
                </button>
              </form>
            )}

            {/* Bantuan Kontak WhatsApp Fasilitator */}
            <div className="pt-3 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
              <span>Kendala akses? Hubungi fasilitator:</span>
              <a
                href={FACILITATOR_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono tabular-nums font-semibold text-emerald-700 hover:text-emerald-800 hover:underline underline-offset-4"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 shrink-0 text-emerald-600" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.888-.788-1.487-1.761-1.663-2.06-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                <span>{FACILITATOR_INFO.phone}</span>
              </a>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Footer Minimalis Gerbang */}
      <footer className="w-full max-w-6xl mx-auto text-center text-[11px] text-stone-500 py-1">
        Bahan Pendalaman Kelompok Literasi dan Numerasi
      </footer>
    </div>
  );
};
