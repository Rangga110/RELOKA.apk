import React from 'react';
import { Truck, ShieldCheck, Sparkles, MapPin, Sun, Moon, LogIn } from 'lucide-react';

interface LoginScreenProps {
  onSignIn: () => Promise<void>;
  loading: boolean;
  error?: string;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onSignIn,
  loading,
  error,
  isDarkMode,
  onToggleDarkMode,
}) => {
  return (
    <div className="flex h-full flex-col justify-between px-5 py-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2563EB] text-white shadow-md shadow-blue-600/25">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-extrabold tracking-tight text-[#0F172A] dark:text-slate-100">
              RELOKA
            </p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Pindahan Cerdas Malang Raya
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label="Ubah tema"
          className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 shadow-xs"
        >
          {isDarkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      {/* Hero Section */}
      <div className="my-auto space-y-5">
        <div className="rounded-3xl bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#0F172A] p-6 text-white shadow-lg shadow-blue-600/20">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-2.5 py-1 text-[11px] font-bold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            Super-App Pindahan #1 Malang
          </span>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight">
            Pindahan Kost & Kontrakan Tanpa Ribet
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-blue-100">
            Scan barang kamarmu dengan RelokaAI, lacak armada real-time di Malang, dan lindungi transaksi dengan proteksi RelokaChain Escrow.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-xs">
              <MapPin className="h-4 w-4 text-amber-300" />
              <p className="mt-1.5 text-xs font-bold">Area Malang Raya</p>
              <p className="text-[10px] text-blue-100">UB, UM, UMM, Suhat, Sawojajar</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-xs">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              <p className="mt-1.5 text-xs font-bold">Tarif Transparan</p>
              <p className="text-[10px] text-blue-100">Diskon KTM s.d. 30%</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
          <div>
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">
              Masuk untuk Mulai Pindahan
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Simpan riwayat pesanan, saldo RelokaPay, alamat kost, dan manifest barang secara aman di akunmu.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={onSignIn}
            className="flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-[#2563EB] text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? 'Memproses...' : 'Masuk dengan Google'}
          </button>
        </div>
      </div>

      {/* Footer Note */}
      <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
        RELOKA Malang · Aman, Cepat & Terpercaya
      </p>
    </div>
  );
};
