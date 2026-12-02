import React, { useState } from 'react';
import {
  Power,
  MapPin,
  Flag,
  Navigation,
  CheckCircle2,
  MessageCircle,
  Wallet,
  Star,
  ArrowUpRight,
  User,
  Pencil,
  ShieldCheck,
  Send,
  X,
  Package,
  Sun,
  Moon,
} from 'lucide-react';
import {
  ChatThread,
  DriverProfile,
  DriverTabId,
  OrderRecord,
  OrderStatus,
  UserProfile,
} from '../types/reloka';
import {
  FLEET_OPTIONS,
  MALANG_LOCATIONS,
  formatRupiah,
} from '../data/relokaData';
import { MalangRouteMap } from './MalangRouteMap';

interface DriverModeViewProps {
  driverTab: DriverTabId;
  driverProfile: DriverProfile;
  onUpdateDriverProfile: (profile: DriverProfile) => void;
  userProfile: UserProfile;
  orders: OrderRecord[];
  onAcceptOrCreateSampleOrder: (order: OrderRecord) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  driverBalance: number;
  driverTripsToday: number;
  onWithdrawEarnings: (amount: number, bank: string) => void;
  customerChatThread: ChatThread;
  onSendDriverMessage: (text: string) => void;
  onSwitchToUserMode: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

const DRIVER_QUICK_REPLIES = [
  'Saya sudah dekat titik jemput ya Mas',
  'Sudah parkir di depan gerbang kost',
  'Barang sudah aman terikat di bak',
  'Mohon dibantu bukakan pagar ya',
];

export const DriverModeView: React.FC<DriverModeViewProps> = ({
  driverTab,
  driverProfile,
  onUpdateDriverProfile,
  userProfile,
  orders,
  onAcceptOrCreateSampleOrder,
  onUpdateOrderStatus,
  driverBalance,
  driverTripsToday,
  onWithdrawEarnings,
  customerChatThread,
  onSendDriverMessage,
  onSwitchToUserMode,
  isDarkMode,
  onToggleDarkMode,
}) => {
  const [isOnline, setIsOnline] = useState(true);
  const [dismissedSample, setDismissedSample] = useState(false);
  const [chatDraft, setChatDraft] = useState('');
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawBank, setWithdrawBank] = useState('BCA · 8160-4421-90');
  const [showEditDriver, setShowEditDriver] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Edit driver draft
  const [editName, setEditName] = useState(driverProfile.name);
  const [editVehicle, setEditVehicle] = useState(driverProfile.vehicle);
  const [editPlate, setEditPlate] = useState(driverProfile.plate);
  const [editPhone, setEditPhone] = useState(driverProfile.phone);

  const activeOrder =
    orders.find(
      (o) =>
        o.status === 'searching' ||
        o.status === 'pickup' ||
        o.status === 'loading' ||
        o.status === 'transit'
    ) || null;

  const completedOrders = orders.filter((o) => o.status === 'completed');

  // Simulated incoming order request when user hasn't placed one yet
  const sampleIncomingOrder: OrderRecord = {
    id: `RLK-${Math.floor(26310 + completedOrders.length)}`,
    createdAt: 'Baru saja · 09:42',
    serviceId: 'apartemen',
    fleetId: 'pickup_bak',
    pickup: MALANG_LOCATIONS[0], // Kampus Unmer Malang (Bandulan / Dieng)
    dropoff: MALANG_LOCATIONS[7], // Sawojajar
    pickupFloor: 'Lantai 2 Tanpa Lift',
    dropoffFloor: 'Lantai 1 (Akses Mudah)',
    distanceKm: 7.1,
    durationMin: 22,
    helpersCount: 1,
    packingBundle: true,
    insurance: true,
    cargoItems: ['Kasur', 'Kulkas', 'Kardus Pakaian'],
    cargoPhotoAttached: true,
    driverNotes: 'Masuk gang depan Kampus Unmer Jl. Terusan Dieng, butuh bantuan angkut kulkas 1 pintu.',
    discountAmount: 15000,
    paymentMethod: 'relokapay',
    baseFare: 115000,
    distanceFare: 35100,
    addonsFare: 65000,
    totalPrice: 200100,
    status: 'pickup',
    driver: driverProfile,
  };

  const handleSaveDriverEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    onUpdateDriverProfile({
      ...driverProfile,
      name: editName.trim(),
      vehicle: editVehicle.trim() || driverProfile.vehicle,
      plate: editPlate.trim().toUpperCase() || driverProfile.plate,
      phone: editPhone.trim() || driverProfile.phone,
    });
    setShowEditDriver(false);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    onSendDriverMessage(chatDraft.trim());
    setChatDraft('');
  };

  const renderHeader = () => (
    <header className="bg-[#0F172A] px-4 pt-3 pb-4 text-white">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-blue-300">RELOKA MITRA DRIVER</p>
          <h1 className="truncate text-base font-extrabold">{driverProfile.name}</h1>
          <p className="font-mono-code text-[11px] text-slate-300">
            {driverProfile.vehicle} · {driverProfile.plate}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={isDarkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 active:scale-95"
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4 text-amber-300" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={onSwitchToUserMode}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 active:scale-95 whitespace-nowrap"
          >
            <User className="h-3.5 w-3.5" />
            Mode User
          </button>
        </div>
      </div>

      {/* Online / Offline Switch */}
      <div className="mt-3 flex items-center justify-between rounded-2xl bg-white/10 px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-xl ${
              isOnline ? 'bg-emerald-500 text-white' : 'bg-slate-600 text-slate-300'
            }`}
          >
            <Power className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-bold">
              {isOnline ? 'Status Online · Siap Terima Order' : 'Sedang Istirahat (Offline)'}
            </p>
            <p className="text-[11px] text-slate-300">Area Siaga: Lowokwaru, Malang</p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isOnline}
          onClick={() => setIsOnline(!isOnline)}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
            isOnline ? 'bg-emerald-500' : 'bg-slate-600'
          }`}
        >
          <span
            className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
              isOnline ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </header>
  );

  if (driverTab === 'jobs') {
    return (
      <div className="pb-6">
        {renderHeader()}

        <div className="px-4 pt-4 space-y-4">
          {!isOnline ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 text-center border border-slate-100 dark:border-slate-800 shadow-sm">
              <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Kamu sedang Offline</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Aktifkan status Online di atas untuk mulai menerima permintaan pindahan di Malang.
              </p>
            </div>
          ) : activeOrder ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">
                  {activeOrder.status === 'searching'
                    ? 'Permintaan Order Masuk'
                    : 'Pekerjaan Aktif Sekarang'}
                </h2>
                <span className="font-mono-code text-xs font-bold text-[#2563EB] dark:text-blue-400">
                  #{activeOrder.id}
                </span>
              </div>

              <MalangRouteMap
                pickup={activeOrder.pickup}
                dropoff={activeOrder.dropoff}
                distanceKm={activeOrder.distanceKm}
                durationMin={activeOrder.durationMin}
                trackingStatus={activeOrder.status}
                compact
              />

              <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium text-slate-400">Pelanggan</p>
                    <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">{userProfile.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-medium text-slate-400">Pendapatan Bersih</p>
                    <p className="text-base font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {formatRupiah(Math.round(activeOrder.totalPrice * 0.85))}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-blue-400" />
                    <div>
                      <p className="font-bold text-[#0F172A] dark:text-slate-100">
                        Jemput: {activeOrder.pickup.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {activeOrder.pickup.address} · {activeOrder.pickupFloor}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Flag className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                    <div>
                      <p className="font-bold text-[#0F172A] dark:text-slate-100">
                        Tujuan: {activeOrder.dropoff.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {activeOrder.dropoff.address} · {activeOrder.dropoffFloor}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Cargo Details */}
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3 text-xs space-y-1">
                  <p className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Package className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                    Muatan: {activeOrder.cargoItems.join(', ') || 'Barang Kost'}
                    {activeOrder.helpersCount > 0 ? ` · +${activeOrder.helpersCount} Helper` : ''}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Catatan: “{activeOrder.driverNotes}”
                  </p>
                </div>

                {/* Driver Step Control Buttons (Synced with User Live Tracking!) */}
                <div className="pt-1 space-y-2">
                  {activeOrder.status === 'searching' && (
                    <button
                      type="button"
                      onClick={() => onUpdateOrderStatus(activeOrder.id, 'pickup')}
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#2563EB] text-sm font-bold text-white shadow-md active:scale-[0.98]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Terima Order & Menuju Jemput
                    </button>
                  )}

                  {activeOrder.status === 'pickup' && (
                    <button
                      type="button"
                      onClick={() => onUpdateOrderStatus(activeOrder.id, 'loading')}
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#2563EB] text-sm font-bold text-white shadow-md active:scale-[0.98]"
                    >
                      <Navigation className="h-4 w-4" />
                      Tiba di Lokasi · Mulai Muat Barang
                    </button>
                  )}

                  {activeOrder.status === 'loading' && (
                    <button
                      type="button"
                      onClick={() => onUpdateOrderStatus(activeOrder.id, 'transit')}
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] text-sm font-bold text-white shadow-md active:scale-[0.98]"
                    >
                      <Navigation className="h-4 w-4" />
                      Muat Selesai · Berangkat ke Tujuan
                    </button>
                  )}

                  {activeOrder.status === 'transit' && (
                    <button
                      type="button"
                      onClick={() => onUpdateOrderStatus(activeOrder.id, 'completed')}
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-bold text-white shadow-md active:scale-[0.98]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Selesaikan Pengantaran
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : !dismissedSample ? (
            /* Incoming Simulated Order Card */
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-md border-2 border-[#2563EB] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#2563EB] dark:text-blue-400">
                  ORDER MASUK BARU · 1.4 km dari posisimu
                </span>
                <span className="font-mono-code text-xs font-bold text-slate-500 dark:text-slate-400">
                  #{sampleIncomingOrder.id}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-emerald-50 dark:bg-emerald-950/60 p-3">
                <div>
                  <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    Potensi Pendapatan Mitra
                  </p>
                  <p className="text-lg font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                    {formatRupiah(Math.round(sampleIncomingOrder.totalPrice * 0.85))}
                  </p>
                </div>
                <div className="text-right text-xs text-slate-600 dark:text-slate-300">
                  <p className="font-bold text-[#0F172A] dark:text-slate-100">
                    {FLEET_OPTIONS.find((f) => f.id === sampleIncomingOrder.fleetId)?.shortName}
                  </p>
                  <p className="tabular-nums">{sampleIncomingOrder.distanceKm} km · +1 Helper</p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <p className="font-semibold text-[#0F172A] dark:text-slate-100">
                  Jemput: {sampleIncomingOrder.pickup.name} ({sampleIncomingOrder.pickupFloor})
                </p>
                <p className="font-semibold text-[#0F172A] dark:text-slate-100">
                  Tujuan: {sampleIncomingOrder.dropoff.name} ({sampleIncomingOrder.dropoffFloor})
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Muatan: {sampleIncomingOrder.cargoItems.join(', ')}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDismissedSample(true)}
                  className="flex h-11 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  Lewati
                </button>
                <button
                  type="button"
                  onClick={() => onAcceptOrCreateSampleOrder(sampleIncomingOrder)}
                  className="col-span-2 flex h-11 items-center justify-center rounded-xl bg-[#2563EB] text-xs font-extrabold text-white shadow-sm active:scale-95"
                >
                  Terima Order Sekarang
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 text-center border border-slate-100 dark:border-slate-800 shadow-sm space-y-3">
              <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Menunggu Orderan Masuk...</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Orderan yang dibuat di Mode User akan otomatis muncul di sini secara real-time.
              </p>
              <button
                type="button"
                onClick={() => setDismissedSample(false)}
                className="rounded-xl bg-blue-50 dark:bg-blue-950/60 px-4 py-2 text-xs font-bold text-[#2563EB] dark:text-blue-400"
              >
                Simulasikan Order Masuk
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (driverTab === 'earnings') {
    return (
      <div className="pb-6">
        {renderHeader()}

        <div className="px-4 pt-4 space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1E40AF] p-4 text-white shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-blue-100">Saldo Dompet Mitra</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums">
                  {formatRupiah(driverBalance)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWithdrawModal(true)}
                className="flex items-center gap-1 rounded-xl bg-[#F59E0B] px-3.5 py-2.5 text-xs font-bold text-slate-950 active:scale-95"
              >
                <ArrowUpRight className="h-4 w-4" />
                Tarik Saldo
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-3.5 border border-slate-100 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-500 dark:text-slate-400">Pindahan Hari Ini</p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-[#0F172A] dark:text-slate-100">
                {driverTripsToday} Trip
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-3.5 border border-slate-100 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-500 dark:text-slate-400">Rating Mitra</p>
              <p className="mt-1 flex items-center gap-1 text-xl font-extrabold tabular-nums text-[#0F172A] dark:text-slate-100">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                {driverProfile.rating}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 border border-slate-100 dark:border-slate-800 shadow-xs">
            <h3 className="mb-3 text-sm font-bold text-[#0F172A] dark:text-slate-100">Riwayat Setoran Trip</h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {completedOrders.map((ord) => (
                <div key={ord.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <p className="font-bold text-[#0F172A] dark:text-slate-100">
                      #{ord.id} · {ord.pickup.name.split(' (')[0]} → {ord.dropoff.name.split(' (')[0]}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{ord.createdAt}</p>
                  </div>
                  <span className="font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                    +{formatRupiah(Math.round(ord.totalPrice * 0.85))}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Withdraw Modal */}
        {showWithdrawModal && (
          <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs">
            <div className="rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl space-y-3 border-t border-transparent dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">Tarik Saldo Mitra</h3>
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Saldo tersedia:{' '}
                <strong className="tabular-nums text-[#0F172A] dark:text-slate-100">
                  {formatRupiah(driverBalance)}
                </strong>
              </p>

              <select
                value={withdrawBank}
                onChange={(e) => setWithdrawBank(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-[#0F172A] dark:text-slate-100"
              >
                <option value="BCA · 8160-4421-90">BCA · 8160-4421-90 (a.n. Budi Santoso)</option>
                <option value="BRI · 0051-0192-883">BRI · 0051-0192-883 (a.n. Budi Santoso)</option>
                <option value="GoPay · 0812-3345-8890">GoPay · 0812-3345-8890</option>
              </select>

              <button
                type="button"
                disabled={driverBalance < 50000}
                onClick={() => {
                  const amt = Math.min(driverBalance, 200000);
                  onWithdrawEarnings(amt, withdrawBank);
                  setShowWithdrawModal(false);
                }}
                className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#2563EB] text-sm font-bold text-white disabled:opacity-50"
              >
                Tarik {formatRupiah(Math.min(driverBalance, 200000))} Sekarang
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (driverTab === 'chat') {
    return (
      <div className="flex h-full flex-col bg-[#F8FAFC] dark:bg-slate-950">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-[#0F172A] px-4 text-white">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="h-5 w-5 text-blue-400" />
            <div>
              <p className="text-sm font-bold">{userProfile.name} (Pelanggan)</p>
              <p className="text-[11px] text-slate-300">Tersinkronisasi langsung dengan Mode User</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchToUserMode}
            className="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white"
          >
            Mode User
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 no-scrollbar">
          {customerChatThread.messages.map((msg) => {
            if (msg.sender === 'system') {
              return (
                <div key={msg.id} className="text-center text-[11px] text-slate-400 dark:text-slate-500">
                  {msg.text}
                </div>
              );
            }
            const isDriver = msg.sender === 'driver';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isDriver ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                    isDriver
                      ? 'rounded-br-sm bg-[#0F172A] dark:bg-[#2563EB] text-white'
                      : 'rounded-bl-sm bg-white dark:bg-slate-800 text-[#0F172A] dark:text-slate-100 border border-slate-100 dark:border-slate-700'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="mt-1 text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
                  {isDriver ? 'Anda (Driver)' : userProfile.name} · {msg.timestamp}
                </span>
              </div>
            );
          })}
        </div>

        <div className="shrink-0 bg-white dark:bg-slate-900 px-3 pt-2 pb-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex gap-1.5 overflow-x-auto pb-2 no-scrollbar">
            {DRIVER_QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => onSendDriverMessage(qr)}
                className="shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                {qr}
              </button>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="flex items-center gap-2">
            <input
              type="text"
              value={chatDraft}
              onChange={(e) => setChatDraft(e.target.value)}
              placeholder="Balas pesan pelanggan..."
              className="h-11 flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#2563EB] focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!chatDraft.trim()}
              aria-label="Kirim pesan"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] dark:bg-[#2563EB] text-white disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Driver Profile Tab
  return (
    <div className="pb-6">
      {renderHeader()}

      <div className="px-4 pt-4 space-y-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex items-start gap-3.5">
            {!avatarFailed ? (
              <img
                src={driverProfile.avatarUrl}
                alt={driverProfile.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#0F172A] dark:bg-[#2563EB] text-lg font-extrabold text-white">
                BS
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h2 className="truncate text-base font-extrabold text-[#0F172A] dark:text-slate-100">
                  {driverProfile.name}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditName(driverProfile.name);
                    setEditVehicle(driverProfile.vehicle);
                    setEditPlate(driverProfile.plate);
                    setEditPhone(driverProfile.phone);
                    setShowEditDriver(true);
                  }}
                  className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  <Pencil className="h-3 w-3" />
                  Edit Profil
                </button>
              </div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{driverProfile.vehicle}</p>
              <p className="font-mono-code text-xs font-bold text-[#2563EB] dark:text-blue-400">
                {driverProfile.plate} · {driverProfile.phone}
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 px-3 py-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/60">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Armada Terverifikasi · STNK, SIM & Uji Kir Aktif
          </div>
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
                Sesuaikan kenyamanan layar aplikasi driver
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isDarkMode}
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

        <button
          type="button"
          onClick={onSwitchToUserMode}
          className="flex w-full items-center justify-between rounded-2xl bg-[#2563EB] p-4 text-left text-white shadow-md shadow-blue-600/20 active:scale-[0.99]"
        >
          <div>
            <p className="text-sm font-extrabold">Kembali ke Mode User (Pelanggan)</p>
            <p className="text-xs text-blue-100">
              Lihat tampilan pemesan dan pelacakan live di pihak user
            </p>
          </div>
          <User className="h-5 w-5 shrink-0" />
        </button>
      </div>

      {/* Edit Driver Profile Modal */}
      {showEditDriver && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs">
          <form onSubmit={handleSaveDriverEdit} className="rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl space-y-3 border-t border-transparent dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">Edit Profil Mitra Driver</h3>
              <button
                type="button"
                onClick={() => setShowEditDriver(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">Nama Mitra</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-[#0F172A] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">Armada / Kendaraan</label>
              <input
                type="text"
                required
                value={editVehicle}
                onChange={(e) => setEditVehicle(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-[#0F172A] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">Plat Nomor</label>
              <input
                type="text"
                required
                value={editPlate}
                onChange={(e) => setEditPlate(e.target.value)}
                className="font-mono-code h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold uppercase text-[#0F172A] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">No. HP Aktif</label>
              <input
                type="tel"
                required
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-[#0F172A] dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#0F172A] dark:bg-[#2563EB] text-sm font-bold text-white"
            >
              Simpan Profil Mitra
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
