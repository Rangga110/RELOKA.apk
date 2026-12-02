import React, { useState } from 'react';
import {
  MapPin,
  ChevronDown,
  Bell,
  Wallet,
  Plus,
  History,
  Search,
  Home as HomeIcon,
  Building2,
  Truck,
  PackageCheck,
  ArrowRight,
  Navigation,
  X,
  CheckCircle2,
  Ticket,
  Calculator,
  Sun,
  Moon,
  Sparkles,
  Camera,
} from 'lucide-react';
import {
  CORE_SERVICES,
  MALANG_LOCATIONS,
  POPULAR_ROUTES,
  PROMO_BANNERS,
  formatRupiah,
} from '../data/relokaData';
import {
  FleetId,
  MalangLocation,
  NotificationItem,
  OrderRecord,
  PopularRoute,
  ServiceId,
  WalletTransaction,
} from '../types/reloka';

interface HomeScreenProps {
  currentLocation: MalangLocation;
  onLocationChange: (loc: MalangLocation) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  walletBalance: number;
  walletHistory: WalletTransaction[];
  onTopUp: (amount: number) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  activeOrder: OrderRecord | null;
  onOpenTracking: () => void;
  onStartBooking: (preset?: {
    serviceId?: ServiceId;
    fleetId?: FleetId;
    pickupId?: string;
    dropoffId?: string;
    voucherCode?: string;
  }) => void;
  onOpenVolumeCalculator: () => void;
  onOpenAIScanner: () => void;
}

const SERVICE_ICONS: Record<ServiceId, React.ComponentType<{ className?: string }>> = {
  kost: HomeIcon,
  apartemen: Building2,
  barang_besar: Truck,
  packing: PackageCheck,
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  currentLocation,
  onLocationChange,
  isDarkMode,
  onToggleDarkMode,
  walletBalance,
  walletHistory,
  onTopUp,
  notifications,
  onMarkAllRead,
  activeOrder,
  onOpenTracking,
  onStartBooking,
  onOpenVolumeCalculator,
  onOpenAIScanner,
}) => {
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showNotifSheet, setShowNotifSheet] = useState(false);
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedTopUp, setSelectedTopUp] = useState<number>(100000);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const unreadNotifCount = notifications.filter((n) => n.unread).length;

  const handleOpenNotif = () => {
    setShowNotifSheet(true);
    onMarkAllRead();
  };

  const handleConfirmTopUp = () => {
    onTopUp(selectedTopUp);
    setShowTopUpModal(false);
  };

  const handleSelectRoute = (route: PopularRoute) => {
    onStartBooking({
      pickupId: route.fromId,
      dropoffId: route.toId,
      fleetId: route.recommendedFleet,
      serviceId: route.recommendedFleet === 'pickup_bak' ? 'apartemen' : 'kost',
    });
  };

  return (
    <div className="pb-6">
      {/* Top Header */}
      <header className="px-4 pt-3 pb-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Halo, Sobat Reloka!
            </p>
            <button
              type="button"
              onClick={() => setShowLocationPicker(true)}
              className="mt-0.5 flex min-h-[36px] max-w-full items-center gap-1.5 text-left transition-opacity active:opacity-75"
            >
              <MapPin className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-blue-400" />
              <span className="truncate text-sm font-bold text-[#0F172A] dark:text-slate-100">
                {currentLocation.name.split(' (')[0]}, {currentLocation.area}
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={isDarkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 shadow-sm border border-slate-100 dark:border-slate-800 transition-transform active:scale-95"
            >
              {isDarkMode ? (
                <Sun className="h-5 w-5 text-amber-400" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleOpenNotif}
              aria-label="Notifikasi"
              className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 shadow-sm border border-slate-100 dark:border-slate-800 transition-transform active:scale-95"
            >
              <Bell className="h-5 w-5" />
              {unreadNotifCount > 0 && (
                <span className="absolute top-2 right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[9px] font-bold tabular-nums text-white">
                  {unreadNotifCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* RelokaPay Wallet Widget */}
        <div className="mt-3.5 rounded-2xl bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#1E40AF] p-4 text-white shadow-md shadow-blue-600/15">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-blue-100">
                <Wallet className="h-3.5 w-3.5" />
                <span className="text-xs font-semibold tracking-tight">RelokaPay</span>
              </div>
              <p className="mt-1 text-xl font-extrabold tabular-nums tracking-tight">
                {formatRupiah(walletBalance)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowTopUpModal(true)}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25 active:scale-95 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Isi Saldo
              </button>
              <button
                type="button"
                onClick={() => setShowHistoryModal(true)}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25 active:scale-95 whitespace-nowrap shrink-0"
              >
                <History className="h-3.5 w-3.5" />
                Riwayat
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="space-y-5 px-4">
        {/* Active Order Live Banner */}
        {activeOrder && activeOrder.status !== 'completed' && (
          <button
            type="button"
            onClick={onOpenTracking}
            className="flex w-full items-center justify-between gap-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 p-3.5 text-left border border-amber-200/80 dark:border-amber-800/60 shadow-sm transition-transform active:scale-[0.98]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] text-white">
                <Navigation className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
                  Pesanan Berlangsung · #{activeOrder.id}
                </p>
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {activeOrder.pickup.name.split(' (')[0]} → {activeOrder.dropoff.name.split(' (')[0]}
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-xl bg-[#0F172A] dark:bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-950">
              Lacak
            </span>
          </button>
        )}

        {/* Hero Search Card */}
        <button
          type="button"
          onClick={() => onStartBooking()}
          className="group flex w-full items-center justify-between gap-3 rounded-2xl bg-white dark:bg-slate-900 p-3.5 text-left shadow-sm border border-slate-100 dark:border-slate-800 transition-all hover:border-blue-200 dark:hover:border-blue-700 active:scale-[0.99]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-400">
              <Search className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">
                Mau pindahan ke mana hari ini?
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                Prioritas Mahasiswa UNMER · Tarif instan Malang Raya
              </p>
            </div>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] text-white shadow-sm transition-transform group-hover:translate-x-0.5">
            <ArrowRight className="h-4 w-4" />
          </div>
        </button>

        {/* RelokaAI Smart Room Scanner + Volume Calculator */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onOpenAIScanner}
            className="flex w-full items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#1E3A8A] p-3.5 text-left text-white shadow-md transition-transform active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/25 border border-blue-400/30 text-cyan-300">
                <Camera className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span className="text-[10px] font-bold tracking-wide text-amber-300">
                    RelokaAI · Powered by AI
                  </span>
                </div>
                <p className="mt-0.5 text-sm font-bold leading-snug">
                  Scan Barang Kamar via AI
                </p>
                <p className="truncate text-[11px] text-slate-300">
                  Foto kamar kost & dapatkan rekomendasi armada otomatis
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-xl bg-[#F59E0B] px-3 py-1.5 text-xs font-extrabold text-slate-950 whitespace-nowrap">
              Scan AI
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenVolumeCalculator}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-blue-200/80 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/35 px-3.5 py-2.5 text-left transition-colors hover:bg-blue-50 dark:hover:bg-blue-950/50 active:scale-[0.99]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                <Calculator className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
                  Kalkulator Volume Manual
                </p>
                <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">
                  Pilih jumlah barang untuk cek Blind Van vs Pickup
                </p>
              </div>
            </div>
            <span className="shrink-0 text-xs font-bold text-[#2563EB] dark:text-blue-400 whitespace-nowrap">
              Hitung →
            </span>
          </button>
        </div>

        {/* Core Services Grid (4 Items) */}
        <section aria-labelledby="layanan-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="layanan-heading" className="text-base font-bold text-[#0F172A] dark:text-slate-100">
              Layanan Pindahan
            </h2>
            <span className="text-xs font-medium text-[#2563EB] dark:text-blue-400">
              Prioritas UNMER · 24 jam
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {CORE_SERVICES.map((service) => {
              const Icon = SERVICE_ICONS[service.id];
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() =>
                    onStartBooking({
                      serviceId: service.id,
                      fleetId: service.defaultFleet,
                    })
                  }
                  className="flex flex-col items-start justify-between rounded-2xl bg-white dark:bg-slate-900 p-3.5 text-left shadow-sm border border-slate-100 dark:border-slate-800 transition-all hover:border-blue-200 dark:hover:border-blue-800 active:scale-[0.98]"
                >
                  <div className="flex w-full items-start justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${service.accentBg} dark:bg-slate-800 ${service.accentText} dark:text-blue-400`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-3">
                    <h3 className="text-sm font-bold leading-snug text-[#0F172A] dark:text-slate-100">
                      {service.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-snug text-slate-500 dark:text-slate-400">
                      {service.subtitle}
                    </p>
                    <p className="mt-2 text-[11px] font-semibold text-[#2563EB] dark:text-blue-400">
                      {service.vehicleLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Promo Carousel */}
        <section aria-labelledby="promo-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="promo-heading" className="text-base font-bold text-[#0F172A] dark:text-slate-100">
              Promo Spesial Malang
            </h2>
            <span className="text-xs font-medium text-[#2563EB] dark:text-blue-400">Pakai kode</span>
          </div>

          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 no-scrollbar">
            {PROMO_BANNERS.map((promo) => (
              <button
                key={promo.id}
                type="button"
                onClick={() => onStartBooking({ voucherCode: promo.voucherCode })}
                className="relative h-40 w-[306px] shrink-0 snap-start overflow-hidden rounded-2xl bg-slate-900 text-left shadow-sm active:scale-[0.99]"
              >
                {!imgErrors[promo.id] ? (
                  <img
                    src={promo.imageUrl}
                    alt={promo.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrors((prev) => ({ ...prev, [promo.id]: true }))}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-blue-700 to-slate-900" />
                )}
                <div
                  className={`absolute inset-0 bg-gradient-to-r ${promo.gradientClass}`}
                />
                <div className="absolute inset-0 flex flex-col justify-between p-4 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-wider text-amber-300">
                      {promo.kicker}
                    </span>
                    <span className="font-mono-code rounded-lg bg-white/20 px-2 py-0.5 text-[11px] font-semibold backdrop-blur-sm">
                      {promo.voucherCode}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold leading-snug text-balance">
                      {promo.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-200 line-clamp-2">
                      {promo.subtitle}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Popular Routes / Quick Re-order */}
        <section aria-labelledby="rute-populer-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="rute-populer-heading" className="text-base font-bold text-[#0F172A] dark:text-slate-100">
              Rute Populer di Malang
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Pesan cepat</span>
          </div>

          <div className="space-y-2.5">
            {POPULAR_ROUTES.map((route) => (
              <button
                key={route.id}
                type="button"
                onClick={() => handleSelectRoute(route)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white dark:bg-slate-900 p-3.5 text-left shadow-sm border border-slate-100 dark:border-slate-800 transition-colors hover:border-blue-200 dark:hover:border-blue-800 active:scale-[0.99]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#0F172A] dark:text-slate-100">
                    {route.fromLabel} → {route.toLabel}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="tabular-nums">{route.distanceKm} km</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">~{route.durationMin} mnt</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] font-medium text-slate-400">Mulai dari</p>
                  <p className="text-sm font-bold tabular-nums text-[#2563EB] dark:text-blue-400">
                    {formatRupiah(route.startingPrice)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Location Picker Sheet */}
      {showLocationPicker && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/60 backdrop-blur-xs">
          <div className="max-h-[75%] overflow-y-auto rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">
                  Pilih Titik Lokasi Anda
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Area layanan aktif Kota & Kab. Malang
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLocationPicker(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {MALANG_LOCATIONS.map((loc) => {
                const selected = loc.id === currentLocation.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      onLocationChange(loc);
                      setShowLocationPicker(false);
                    }}
                    className="flex w-full items-center justify-between gap-3 py-3.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">
                        {loc.name}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {loc.address}
                      </p>
                    </div>
                    {selected && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2563EB] dark:text-blue-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Notification Sheet */}
      {showNotifSheet && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/60 backdrop-blur-xs">
          <div className="max-h-[70%] overflow-y-auto rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">Notifikasi</h3>
              <button
                type="button"
                onClick={() => setShowNotifSheet(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">{n.title}</p>
                    <span className="shrink-0 text-[11px] text-slate-400">{n.time}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Top Up Modal */}
      {showTopUpModal && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/60 backdrop-blur-xs">
          <div className="rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">
                  Isi Saldo RelokaPay
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Saldo saat ini:{' '}
                  <span className="font-bold tabular-nums text-[#0F172A] dark:text-slate-100">
                    {formatRupiah(walletBalance)}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTopUpModal(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[50000, 100000, 250000, 500000].map((amount) => {
                const active = selectedTopUp === amount;
                return (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => setSelectedTopUp(amount)}
                    className={`min-h-[48px] rounded-2xl border px-3 py-3 text-sm font-bold tabular-nums transition-all ${
                      active
                        ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    {formatRupiah(amount)}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Metode instan via QRIS / Virtual Account BCA, BRI, & Mandiri bebas biaya admin.
            </p>

            <button
              type="button"
              onClick={handleConfirmTopUp}
              className="mt-4 flex h-12 w-full items-center justify-center rounded-2xl bg-[#2563EB] text-sm font-bold text-white shadow-md shadow-blue-600/20 active:scale-[0.98]"
            >
              Top Up {formatRupiah(selectedTopUp)} Sekarang
            </button>
          </div>
        </div>
      )}

      {/* Wallet History Modal */}
      {showHistoryModal && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/60 backdrop-blur-xs">
          <div className="max-h-[70%] overflow-y-auto rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">
                Riwayat RelokaPay
              </h3>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {walletHistory.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <Ticket className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                        {tx.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{tx.date}</p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold tabular-nums ${
                      tx.amount >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {tx.amount >= 0 ? `+${formatRupiah(tx.amount)}` : formatRupiah(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
