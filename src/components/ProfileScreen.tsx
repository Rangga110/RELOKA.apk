import React, { useState } from 'react';
import {
  GraduationCap,
  Award,
  MapPin,
  HelpCircle,
  ChevronRight,
  ChevronDown,
  Plus,
  Trash2,
  CheckCircle2,
  X,
  Pencil,
  Truck,
  Sun,
  Moon,
  Wallet,
  Coins,
  Link2,
  ShieldCheck,
  LogOut,
  Smartphone,
  Copy,
  Check,
} from 'lucide-react';
import { FLOOR_OPTIONS, MALANG_LOCATIONS } from '../data/relokaData';
import { apiFetch } from '../lib/apiClient';
import {
  BlockchainNetwork,
  FloorOption,
  SavedAddress,
  UserProfile,
  Web3WalletState,
} from '../types/reloka';

interface ProfileScreenProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onSwitchToDriverMode: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  relokaPoints: number;
  onRedeemPoints: (cost: number, rewardLabel: string) => void;
  web3Wallet: Web3WalletState;
  onConnectWallet: (provider: 'MetaMask' | 'WalletConnect') => void;
  onDisconnectWallet: () => void;
  onSwitchWeb3Network: (net: BlockchainNetwork) => void;
  onRedeemRlk: (cost: number) => void;
  savedAddresses: SavedAddress[];
  onAddAddress: (addr: SavedAddress) => void;
  onDeleteAddress: (id: string) => void;
  onBookFromAddress: (locationId: string) => void;
  onOpenSupportChat: () => void;
  onSignOut?: () => void;
}

const FAQ_ITEMS = [
  {
    q: 'Apakah tarif sudah termasuk bensin dan tol dalam kota?',
    a: 'Ya, tarif Reloka sudah transparan termasuk bensin di wilayah Malang Raya. Biaya parkir atau retribusi kompleks ditanggung sesuai kuitansi resmi.',
  },
  {
    q: 'Bagaimana cara pakai diskon Prioritas Mahasiswa UNMER?',
    a: 'Akun dengan Verifikasi KTM UNMER Aktif otomatis bisa memakai kode promo UNMERHEMAT untuk potongan Rp 20.000 & jemput kilat area Terusan Dieng–Bandulan (atau MABAMALANG Rp 15.000).',
  },
  {
    q: 'Apakah bisa pesan pindahan mendadak hari ini?',
    a: 'Bisa! Mitra armada Reloka siaga 24 jam dengan prioritas area Kampus Unmer (Terusan Dieng & Bandulan), Sukun, Klojen, Lowokwaru, dan Sawojajar rata-rata tiba <8 menit.',
  },
];

const CAMPUS_PRESETS = [
  'Universitas Merdeka Malang (Unmer)',
  'Universitas Brawijaya (UB)',
  'Universitas Negeri Malang (UM)',
  'Universitas Muhammadiyah Malang (UMM)',
  'Profesional Muda / Karyawan',
];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  userProfile,
  onUpdateProfile,
  onSwitchToDriverMode,
  isDarkMode,
  onToggleDarkMode,
  relokaPoints,
  onRedeemPoints,
  web3Wallet,
  onConnectWallet,
  onDisconnectWallet,
  onSwitchWeb3Network,
  onRedeemRlk,
  savedAddresses,
  onAddAddress,
  onDeleteAddress,
  onBookFromAddress,
  onOpenSupportChat,
  onSignOut,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [showKtmModal, setShowKtmModal] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [redeemToast, setRedeemToast] = useState<string>('');
  const [rlkToast, setRlkToast] = useState<string>('');

  // Edit Profile Draft State
  const [editName, setEditName] = useState(userProfile.name);
  const [editEmail, setEditEmail] = useState(userProfile.email);
  const [editPhone, setEditPhone] = useState(userProfile.phone);
  const [editCampus, setEditCampus] = useState(userProfile.campusOrJob);
  const [editNim, setEditNim] = useState(userProfile.nimOrId);
  const [editKtmVerified, setEditKtmVerified] = useState(userProfile.ktmVerified);

  // New Address Form
  const [newLabel, setNewLabel] = useState('');
  const [newLocationId, setNewLocationId] = useState('unmer');
  const [newDetail, setNewDetail] = useState('');
  const [newFloor, setNewFloor] = useState<FloorOption>('Lantai 1 (Akses Mudah)');
  const [androidCode, setAndroidCode] = useState<string>('');
  const [androidCodeLoading, setAndroidCodeLoading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const handleGenerateAndroidCode = async () => {
    setAndroidCodeLoading(true);
    try {
      const res = await apiFetch<{ code: string }>('/api/mobile/link-code', { method: 'POST' });
      setAndroidCode(res.code);
    } catch {
      setAndroidCode('');
    } finally {
      setAndroidCodeLoading(false);
    }
  };

  const openEditProfileModal = () => {
    setEditName(userProfile.name);
    setEditEmail(userProfile.email);
    setEditPhone(userProfile.phone);
    setEditCampus(userProfile.campusOrJob);
    setEditNim(userProfile.nimOrId);
    setEditKtmVerified(userProfile.ktmVerified);
    setShowEditProfile(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    onUpdateProfile({
      ...userProfile,
      name: editName.trim(),
      email: editEmail.trim() || userProfile.email,
      phone: editPhone.trim() || userProfile.phone,
      campusOrJob: editCampus,
      nimOrId: editNim.trim() || userProfile.nimOrId,
      ktmVerified: editKtmVerified,
    });
    setShowEditProfile(false);
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newDetail.trim()) return;
    onAddAddress({
      id: `addr-${Date.now()}`,
      label: newLabel.trim(),
      locationId: newLocationId,
      detail: newDetail.trim(),
      floor: newFloor,
    });
    setNewLabel('');
    setNewDetail('');
    setShowAddAddress(false);
  };

  const handleRedeem = (cost: number, label: string) => {
    if (relokaPoints < cost) {
      setRedeemToast('RelokaPoints belum mencukupi untuk penukaran ini.');
      setTimeout(() => setRedeemToast(''), 2400);
      return;
    }
    onRedeemPoints(cost, label);
    setRedeemToast(`${label} berhasil ditukar ke RelokaPay!`);
    setTimeout(() => setRedeemToast(''), 2600);
  };

  const initials = userProfile.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="px-4 pt-4 pb-6 space-y-4">
      {/* User Summary Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="flex items-start gap-3.5">
          {!avatarFailed ? (
            <img
              src={userProfile.avatarUrl}
              alt={userProfile.name}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="h-16 w-16 shrink-0 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#2563EB] text-lg font-extrabold text-white">
              {initials}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h1 className="truncate text-lg font-extrabold text-[#0F172A] dark:text-slate-100">
                {userProfile.name}
              </h1>
              <button
                type="button"
                onClick={openEditProfileModal}
                className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-95"
              >
                <Pencil className="h-3 w-3" />
                Edit Profil
              </button>
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{userProfile.email}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">{userProfile.phone}</p>
          </div>
        </div>

        {/* Student/Worker Verification Badge */}
        <button
          type="button"
          onClick={() => setShowKtmModal(true)}
          className="mt-3.5 flex w-full items-center justify-between rounded-xl bg-blue-50 dark:bg-blue-950/60 px-3.5 py-2.5 text-left border border-blue-100 dark:border-blue-900/60 transition-colors hover:bg-blue-100/70 dark:hover:bg-blue-900/50"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <GraduationCap className="h-5 w-5 shrink-0 text-[#2563EB] dark:text-blue-400" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#1E40AF] dark:text-blue-300">
                {userProfile.ktmVerified
                  ? userProfile.campusOrJob.includes('Unmer')
                    ? 'Prioritas KTM Mahasiswa UNMER – Aktif'
                    : 'Verifikasi KTM Mahasiswa Malang – Aktif'
                  : 'Akun Reguler · Aktifkan KTM Mahasiswa'}
              </p>
              <p className="truncate text-[11px] text-blue-700 dark:text-blue-400">
                {userProfile.campusOrJob} · Diskon s.d. 35% & jemput kilat
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-blue-400" />
        </button>
      </div>

      {/* Mode Tampilan (Terang / Gelap) */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              isDarkMode ? 'bg-slate-800 text-amber-400' : 'bg-amber-50 text-[#F59E0B]'
            }`}
          >
            {isDarkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">
              Mode Tampilan: {isDarkMode ? 'Gelap' : 'Terang'}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {isDarkMode ? 'Nyaman di mata saat malam hari' : 'Tampilan cerah & kontras tinggi'}
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isDarkMode}
          aria-label="Ubah mode gelap atau terang"
          onClick={onToggleDarkMode}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
            isDarkMode ? 'bg-[#2563EB]' : 'bg-slate-300'
          }`}
        >
          <span
            className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
              isDarkMode ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Mode Mitra Driver Switch Card */}
      <button
        type="button"
        onClick={onSwitchToDriverMode}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 text-left shadow-sm transition-all hover:border-[#2563EB] active:scale-[0.99]"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] dark:bg-slate-800 text-white">
            <Truck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Beralih ke Mode Mitra Driver</p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              Simulasi aplikasi driver untuk terima order & update rute
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-xl bg-[#F59E0B] px-3 py-1.5 text-xs font-bold text-white whitespace-nowrap">
          Buka
        </span>
      </button>

      {/* RelokaPoints Loyalty Tier */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-4 text-white shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#F59E0B]" />
            <div>
              <p className="text-xs font-semibold text-slate-300">RelokaPoints · Penjelajah Malang</p>
              <p className="text-lg font-extrabold tabular-nums text-white">
                {relokaPoints.toLocaleString('id-ID')} Poin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleRedeem(500, 'Saldo RelokaPay Rp 15.000')}
            className="rounded-xl bg-[#F59E0B] px-3 py-2 text-xs font-bold text-slate-950 active:scale-95 whitespace-nowrap"
          >
            Tukar 500 Poin
          </button>
        </div>

        <div className="mt-3">
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-[#F59E0B] transition-all"
              style={{ width: `${Math.min(100, Math.round((relokaPoints / 2000) * 100))}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-300">
            Kumpulkan {Math.max(0, 2000 - relokaPoints).toLocaleString('id-ID')} poin lagi untuk naik ke tier Juragan Kost
          </p>
        </div>

        {redeemToast && (
          <p className="mt-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-amber-300">
            {redeemToast}
          </p>
        )}
      </div>

      {/* Reloka Web3 Wallet & RLK Token Card */}
      <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/70 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <Coins className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                RelokaChain · Secured by Blockchain
              </p>
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">
                Reloka Web3 Wallet
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (web3Wallet.rlkBalance < 100) {
                setRlkToast('Minimal 100 RLK untuk ditukar menjadi diskon Rp 15.000.');
                setTimeout(() => setRlkToast(''), 2400);
                return;
              }
              onRedeemRlk(100);
              setRlkToast('100 RLK ditukar menjadi saldo RelokaPay Rp 15.000!');
              setTimeout(() => setRlkToast(''), 2600);
            }}
            className="shrink-0 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white active:scale-95"
          >
            Tukar 100 RLK
          </button>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2.5">
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Saldo RLK Token</p>
            <p className="text-lg font-extrabold tabular-nums text-[#0F172A] dark:text-slate-100">
              {web3Wallet.rlkBalance.toLocaleString('id-ID')} RLK
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Jaringan Aktif</p>
            <p className="font-mono-code text-xs font-bold text-[#2563EB] dark:text-blue-400">
              {web3Wallet.network}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#0F172A] dark:text-slate-100 truncate">
              {web3Wallet.connected
                ? `${web3Wallet.provider} · ${web3Wallet.address}`
                : 'Wallet Web3 Opsional (Belum Terhubung)'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {web3Wallet.connected
                ? 'Terhubung untuk klaim reward & tanda tangan manifest'
                : 'Tetap bisa pakai RelokaPay, QRIS, atau Tunai tanpa crypto'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowWalletModal(true)}
            className="shrink-0 flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-bold text-[#0F172A] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Link2 className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
            {web3Wallet.connected ? 'Kelola' : 'Hubungkan Wallet'}
          </button>
        </div>

        {rlkToast && (
          <p className="rounded-lg bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {rlkToast}
          </p>
        )}
      </div>

      {/* Saved Addresses */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Alamat Tersimpan</h2>
          <button
            type="button"
            onClick={() => setShowAddAddress(true)}
            className="flex items-center gap-1 text-xs font-bold text-[#2563EB] dark:text-blue-400"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah
          </button>
        </div>

        <div className="space-y-2.5">
          {savedAddresses.map((addr) => {
            const loc = MALANG_LOCATIONS.find((l) => l.id === addr.locationId);
            return (
              <div
                key={addr.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/70 p-3"
              >
                <button
                  type="button"
                  onClick={() => onBookFromAddress(addr.locationId)}
                  className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-blue-400" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">{addr.label}</p>
                    <p className="truncate text-[11px] text-slate-600 dark:text-slate-300">{addr.detail}</p>
                    <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                      {loc?.area} · {addr.floor}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteAddress(addr.id)}
                  aria-label={`Hapus ${addr.label}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-600 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Help Center */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Pusat Bantuan</h2>
          </div>
          <button
            type="button"
            onClick={onOpenSupportChat}
            className="text-xs font-bold text-[#2563EB] dark:text-blue-400"
          >
            Chat CS
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q} className="py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-2 text-left text-xs font-bold text-[#0F172A] dark:text-slate-100"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Connect Android Studio App */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
            <div>
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Hubungkan ke Android Studio</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Sinkronkan akun & database server ke aplikasi Kotlin Android
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleGenerateAndroidCode}
            disabled={androidCodeLoading}
            className="rounded-xl bg-[#2563EB] px-3 py-1.5 text-[11px] font-bold text-white disabled:opacity-60"
          >
            {androidCodeLoading ? 'Membuat...' : 'Buat Kode'}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3 py-2 text-[11px]">
          <span className="font-mono-code truncate text-slate-600 dark:text-slate-300">
            {typeof window !== 'undefined' ? window.location.origin : ''}
          </span>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined' && navigator.clipboard) {
                navigator.clipboard.writeText(window.location.origin).catch(() => {});
                setCopiedUrl(true);
                setTimeout(() => setCopiedUrl(false), 1500);
              }
            }}
            className="ml-2 flex items-center gap-1 font-bold text-[#2563EB] dark:text-blue-400 shrink-0"
          >
            {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            Salin URL
          </button>
        </div>

        {androidCode && (
          <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 p-3 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Kode Hubung 6-Digit (Berlaku 10 Menit)
            </p>
            <p className="font-mono-code mt-1 text-2xl font-extrabold tracking-[0.35em] text-[#2563EB] dark:text-blue-400">
              {androidCode}
            </p>
          </div>
        )}
      </section>

      {onSignOut && (
        <button
          type="button"
          onClick={onSignOut}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs font-bold text-rose-600 dark:text-rose-400 transition-colors hover:bg-rose-100 dark:hover:bg-rose-950/70 active:scale-[0.98]"
        >
          <LogOut className="h-4 w-4" />
          Keluar dari Akun Google
        </button>
      )}

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs">
          <form
            onSubmit={handleSaveProfile}
            className="max-h-[85%] overflow-y-auto rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl space-y-3.5 no-scrollbar border-t border-transparent dark:border-slate-800"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">Edit Profil Akun</h3>
              <button
                type="button"
                onClick={() => setShowEditProfile(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">Nama Lengkap</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-[#0F172A] dark:text-slate-100 focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">Email</label>
              <input
                type="email"
                required
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-[#0F172A] dark:text-slate-100 focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">Nomor WhatsApp / HP</label>
              <input
                type="tel"
                required
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold tabular-nums text-[#0F172A] dark:text-slate-100 focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Kampus / Pekerjaan di Malang
              </label>
              <select
                value={editCampus}
                onChange={(e) => setEditCampus(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-[#0F172A] dark:text-slate-100 focus:border-[#2563EB] focus:outline-none"
              >
                {CAMPUS_PRESETS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">Nomor KTM / ID</label>
              <input
                type="text"
                value={editNim}
                onChange={(e) => setEditNim(e.target.value)}
                className="font-mono-code h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-[#0F172A] dark:text-slate-100 focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5">
              <div>
                <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">Status Verifikasi KTM Aktif</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Diskon khusus mahasiswa Malang</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={editKtmVerified}
                onClick={() => setEditKtmVerified(!editKtmVerified)}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                  editKtmVerified ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                    editKtmVerified ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#2563EB] text-sm font-bold text-white shadow-md active:scale-[0.98]"
            >
              Simpan Perubahan Profil
            </button>
          </form>
        </div>
      )}

      {/* KTM Verification Modal */}
      {showKtmModal && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs">
          <div className="rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl border-t border-transparent dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">Kartu Mahasiswa Terverifikasi</h3>
              <button
                type="button"
                onClick={() => setShowKtmModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] p-4 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-200">RELOKA CAMPUS PASS</span>
                <span className="flex items-center gap-1 text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  {userProfile.ktmVerified ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>
              <p className="mt-3 text-base font-extrabold">{userProfile.name}</p>
              <p className="text-xs text-blue-100">{userProfile.campusOrJob}</p>
              <p className="font-mono-code mt-2 text-xs text-amber-300">
                ID: {userProfile.nimOrId}
              </p>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Keuntungan prioritas aktif hingga Desember 2027: potongan Rp 20.000 dengan kode{' '}
              <span className="font-mono-code font-bold text-[#2563EB] dark:text-blue-400">UNMERHEMAT</span>{' '}
              (atau <span className="font-mono-code font-bold text-[#2563EB] dark:text-blue-400">MABAMALANG</span>) dan prioritas penjemputan kilat area Terusan Dieng, Bandulan & kampus Malang.
            </p>
          </div>
        </div>
      )}

      {/* Add Address Modal */}
      {showAddAddress && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs">
          <form onSubmit={handleSaveNewAddress} className="rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl space-y-3 border-t border-transparent dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">Tambah Alamat Baru</h3>
              <button
                type="button"
                onClick={() => setShowAddAddress(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">Label Alamat</label>
              <input
                type="text"
                required
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Contoh: Kontrakan Dinoyo"
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-medium text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">Area Malang</label>
              <select
                value={newLocationId}
                onChange={(e) => setNewLocationId(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-medium text-[#0F172A] dark:text-slate-100 focus:border-[#2563EB] focus:outline-none"
              >
                {MALANG_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">Detail Gang / Nomor</label>
              <input
                type="text"
                required
                value={newDetail}
                onChange={(e) => setNewDetail(e.target.value)}
                placeholder="Contoh: Jl. MT Haryono Gg. 8 No. 4"
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-medium text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">Akses Lantai</label>
              <select
                value={newFloor}
                onChange={(e) => setNewFloor(e.target.value as FloorOption)}
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-medium text-[#0F172A] dark:text-slate-100 focus:border-[#2563EB] focus:outline-none"
              >
                {FLOOR_OPTIONS.map((fl) => (
                  <option key={fl} value={fl}>
                    {fl}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#2563EB] text-sm font-bold text-white shadow-md active:scale-[0.98]"
            >
              Simpan Alamat
            </button>
          </form>
        </div>
      )}

      {/* Web3 Wallet Connection Modal */}
      {showWalletModal && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/60 dark:bg-black/75 backdrop-blur-xs">
          <div className="rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl border-t border-transparent dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  RelokaChain Web3 Identity
                </p>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">
                  Hubungkan Wallet Web3
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowWalletModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Opsional: Hubungkan wallet untuk menyimpan RLK Token langsung ke alamat pribadimu. Pengguna non-crypto tetap bisa bertransaksi normal pakai RelokaPay, QRIS, maupun Tunai.
            </p>

            {/* Network Switcher */}
            <div>
              <p className="mb-1.5 text-xs font-bold text-[#0F172A] dark:text-slate-100">Pilih Jaringan</p>
              <div className="grid grid-cols-2 gap-2">
                {(['Polygon PoS', 'Base L2'] as BlockchainNetwork[]).map((net) => (
                  <button
                    key={net}
                    type="button"
                    onClick={() => onSwitchWeb3Network(net)}
                    className={`h-10 rounded-xl border text-xs font-bold transition-colors ${
                      web3Wallet.network === net
                        ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {net}
                  </button>
                ))}
              </div>
            </div>

            {web3Wallet.connected ? (
              <div className="space-y-3">
                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck className="h-4 w-4" />
                    Terhubung dengan {web3Wallet.provider}
                  </div>
                  <p className="font-mono-code mt-1 text-xs font-bold text-[#0F172A] dark:text-slate-100">
                    {web3Wallet.address}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDisconnectWallet();
                    setShowWalletModal(false);
                  }}
                  className="flex h-11 w-full items-center justify-center rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-xs font-bold text-rose-600 dark:text-rose-400"
                >
                  Putuskan Koneksi Wallet
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {(['MetaMask', 'WalletConnect'] as const).map((provider) => (
                  <button
                    key={provider}
                    type="button"
                    onClick={() => {
                      onConnectWallet(provider);
                      setShowWalletModal(false);
                    }}
                    className="flex w-full items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3.5 text-left hover:border-[#2563EB] active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/60 text-[#F59E0B]">
                        <Wallet className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">{provider}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {provider === 'MetaMask'
                            ? 'Ekstensi browser & aplikasi mobile'
                            : 'Scan QR dari Trust Wallet / Coinbase / Rainbow'}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#2563EB] dark:text-blue-400">Hubungkan</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
