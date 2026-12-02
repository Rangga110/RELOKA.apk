import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  ArrowUpDown,
  MapPin,
  Flag,
  Check,
  ShieldCheck,
  Package,
  Users,
  Camera,
  Ticket,
  Wallet,
  QrCode,
  Smartphone,
  Landmark,
  Banknote,
  CalendarClock,
  Zap,
  Plus,
  Minus,
  X,
  Calculator,
  CheckCircle2,
  Sparkles,
  CloudRain,
  Lock,
  ScanLine,
} from 'lucide-react';
import {
  CARGO_CHIPS,
  CORE_SERVICES,
  ESCROW_CONTRACT_ADDRESS,
  FLEET_OPTIONS,
  FLOOR_OPTIONS,
  MALANG_LOCATIONS,
  PRIMARY_DRIVER,
  VOUCHERS,
  calculateRouteMetrics,
  computeOrderPricing,
  formatRupiah,
  generateTxHash,
} from '../data/relokaData';
import { apiFetch } from '../lib/apiClient';
import {
  AIRouteInsight,
  BlockchainNetwork,
  FleetId,
  FloorOption,
  MalangLocation,
  OrderRecord,
  PaymentMethodId,
  ServiceId,
} from '../types/reloka';
import { MalangRouteMap } from './MalangRouteMap';
import { FleetIllustration } from './FleetIllustration';
import { VolumeCalculatorModal } from './VolumeCalculatorModal';
import { RelokaAIScannerModal } from './RelokaAIScannerModal';

interface BookingFlowModalProps {
  initialPreset?: {
    serviceId?: ServiceId;
    fleetId?: FleetId;
    pickupId?: string;
    dropoffId?: string;
    voucherCode?: string;
    cargoItems?: string[];
    volumeQuantities?: Record<string, number>;
    recommendedByCalc?: boolean;
    recommendedByAI?: boolean;
    cargoPhotoAttached?: boolean;
  };
  walletBalance: number;
  onTopUpQuick: (amount: number) => void;
  onClose: () => void;
  onConfirmOrder: (order: OrderRecord) => void;
}

const PAYMENT_METHODS: {
  id: PaymentMethodId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'relokapay', label: 'RelokaPay', subtitle: 'Instan & bebas biaya admin', icon: Wallet },
  { id: 'qris', label: 'QRIS', subtitle: 'Scan dari semua aplikasi bank/e-wallet', icon: QrCode },
  { id: 'ewallet', label: 'GoPay / OVO / DANA', subtitle: 'Hubungkan dompet digital', icon: Smartphone },
  { id: 'va', label: 'Transfer Virtual Account', subtitle: 'BCA, Mandiri, BNI, BRI', icon: Landmark },
  { id: 'tunai', label: 'Tunai ke Driver', subtitle: 'Bayar langsung di titik tujuan', icon: Banknote },
];

export const BookingFlowModal: React.FC<BookingFlowModalProps> = ({
  initialPreset,
  walletBalance,
  onTopUpQuick,
  onClose,
  onConfirmOrder,
}) => {
  const defaultService =
    CORE_SERVICES.find((s) => s.id === initialPreset?.serviceId) || CORE_SERVICES[0];

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [serviceId, setServiceId] = useState<ServiceId>(defaultService.id);

  // Step 1: Route & Schedule
  const [pickupId, setPickupId] = useState<string>(initialPreset?.pickupId || 'unmer');
  const [dropoffId, setDropoffId] = useState<string>(initialPreset?.dropoffId || 'klojen');
  const [pickupFloor, setPickupFloor] = useState<FloorOption>('Lantai 2 Tanpa Lift');
  const [dropoffFloor, setDropoffFloor] = useState<FloorOption>('Lantai 1 (Akses Mudah)');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledSlot, setScheduledSlot] = useState('Besok · 09:00 WIB');

  // Step 2: Fleet & Volume Calculator
  const [fleetId, setFleetId] = useState<FleetId>(
    initialPreset?.fleetId || defaultService.defaultFleet
  );
  const [showVolumeCalc, setShowVolumeCalc] = useState(false);
  const [showAIScanner, setShowAIScanner] = useState(false);
  const [volumeQuantities, setVolumeQuantities] = useState<Record<string, number> | undefined>(
    initialPreset?.volumeQuantities
  );
  const [recommendedByCalc, setRecommendedByCalc] = useState<boolean>(
    Boolean(initialPreset?.recommendedByCalc)
  );
  const [recommendedByAI, setRecommendedByAI] = useState<boolean>(
    Boolean(initialPreset?.recommendedByAI)
  );

  // Step 3: Add-ons & Cargo
  const [helpersCount, setHelpersCount] = useState<number>(defaultService.defaultHelpers);
  const [packingBundle, setPackingBundle] = useState<boolean>(defaultService.defaultPacking);
  const [insurance, setInsurance] = useState<boolean>(true);
  const [cargoItems, setCargoItems] = useState<string[]>(
    initialPreset?.cargoItems && initialPreset.cargoItems.length > 0
      ? initialPreset.cargoItems
      : ['Kasur', 'Kardus Pakaian']
  );
  const [cargoPhotoAttached, setCargoPhotoAttached] = useState<boolean>(
    Boolean(initialPreset?.cargoPhotoAttached)
  );
  const [driverNotes, setDriverNotes] = useState<string>('');

  // Step 4: Voucher, Payment & RelokaChain Escrow
  const [voucherInput, setVoucherInput] = useState<string>(initialPreset?.voucherCode || '');
  const [appliedVoucher, setAppliedVoucher] = useState<string>(initialPreset?.voucherCode || '');
  const [voucherFeedback, setVoucherFeedback] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('relokapay');
  const [escrowProtected, setEscrowProtected] = useState<boolean>(true);
  const [escrowNetwork, setEscrowNetwork] = useState<BlockchainNetwork>('Polygon PoS');
  const [aiAppliedFeedback, setAiAppliedFeedback] = useState<boolean>(false);

  const pickupLoc: MalangLocation =
    MALANG_LOCATIONS.find((l) => l.id === pickupId) || MALANG_LOCATIONS[0];
  const dropoffLoc: MalangLocation =
    MALANG_LOCATIONS.find((l) => l.id === dropoffId) || MALANG_LOCATIONS[1];

  const routeMetrics = useMemo(
    () => calculateRouteMetrics(pickupLoc, dropoffLoc),
    [pickupLoc, dropoffLoc]
  );

  const [aiInsight, setAiInsight] = useState<AIRouteInsight | null>(null);
  const [aiInsightLoading, setAiInsightLoading] = useState<boolean>(true);
  const [aiInsightError, setAiInsightError] = useState<string>('');

  useEffect(() => {
    let active = true;
    setAiInsightLoading(true);
    setAiInsightError('');

    apiFetch<AIRouteInsight>('/api/ai/route-insight', {
      method: 'POST',
      body: JSON.stringify({
        pickupName: pickupLoc.name,
        pickupArea: pickupLoc.area,
        dropoffName: dropoffLoc.name,
        dropoffArea: dropoffLoc.area,
        distanceKm: routeMetrics.distanceKm,
        durationMin: routeMetrics.durationMin,
      }),
    })
      .then((data) => {
        if (!active) return;
        setAiInsight(data);
        setAiInsightLoading(false);
      })
      .catch((err: any) => {
        if (!active) return;
        setAiInsightError(err?.message || 'Prediksi RelokaAI sedang tidak tersedia.');
        setAiInsightLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pickupLoc.id, dropoffLoc.id, pickupLoc.name, pickupLoc.area, dropoffLoc.name, dropoffLoc.area, routeMetrics.distanceKm, routeMetrics.durationMin]);

  const selectedFleet = FLEET_OPTIONS.find((f) => f.id === fleetId) || FLEET_OPTIONS[1];

  const pricing = useMemo(
    () =>
      computeOrderPricing({
        fleet: selectedFleet,
        distanceKm: routeMetrics.distanceKm,
        helpersCount,
        packingBundle,
        insurance,
        voucherCode: appliedVoucher,
      }),
    [selectedFleet, routeMetrics.distanceKm, helpersCount, packingBundle, insurance, appliedVoucher]
  );

  const handleSwapLocations = () => {
    setPickupId(dropoffId);
    setDropoffId(pickupId);
  };

  const toggleCargoItem = (item: string) => {
    setCargoItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleApplyVoucher = (codeOverride?: string) => {
    const code = (codeOverride ?? voucherInput).trim().toUpperCase();
    if (!code) {
      setAppliedVoucher('');
      setVoucherFeedback('');
      return;
    }
    const found = VOUCHERS.find((v) => v.code === code);
    if (!found) {
      setAppliedVoucher('');
      setVoucherFeedback('Kode promo tidak ditemukan. Coba UNMERHEMAT atau MABAMALANG.');
      return;
    }
    if (pricing.subtotal < found.minOrder) {
      setAppliedVoucher('');
      setVoucherFeedback(
        `Minimal transaksi ${formatRupiah(found.minOrder)} untuk kode ${found.code}.`
      );
      return;
    }
    setVoucherInput(found.code);
    setAppliedVoucher(found.code);
    setVoucherFeedback(`Kode ${found.code} berhasil diterapkan!`);
  };

  const insufficientRelokaPay =
    paymentMethod === 'relokapay' && walletBalance < pricing.totalPrice;

  const handleSubmitOrder = () => {
    if (insufficientRelokaPay) return;
    const orderId = `RLK-${Math.floor(26200 + Math.random() * 700)}`;
    const newOrder: OrderRecord = {
      id: orderId,
      createdAt: 'Baru saja · 09:42',
      scheduledFor: isScheduled ? scheduledSlot : undefined,
      serviceId,
      fleetId,
      pickup: pickupLoc,
      dropoff: dropoffLoc,
      pickupFloor,
      dropoffFloor,
      distanceKm: routeMetrics.distanceKm,
      durationMin: routeMetrics.durationMin,
      helpersCount,
      packingBundle,
      insurance,
      cargoItems,
      cargoPhotoAttached,
      driverNotes: driverNotes.trim() || 'Tolong kabari saat sudah mendekati titik jemput ya Mas.',
      voucherCode: pricing.matchedVoucher?.code,
      discountAmount: pricing.discountAmount,
      paymentMethod,
      baseFare: pricing.baseFare,
      distanceFare: pricing.distanceFare,
      addonsFare: pricing.addonsFare,
      totalPrice: pricing.totalPrice,
      status: isScheduled ? 'scheduled' : 'searching',
      driver: PRIMARY_DRIVER,
      escrowProtected,
      escrowStatus: escrowProtected ? 'LOCKED' : undefined,
      escrowTxHash: escrowProtected ? generateTxHash(`${orderId}-${Date.now()}`) : undefined,
      escrowContractAddress: escrowProtected ? ESCROW_CONTRACT_ADDRESS : undefined,
      escrowNetwork: escrowProtected ? escrowNetwork : undefined,
      escrowBlockNumber: escrowProtected ? 64819500 + Math.floor(Math.random() * 400) : undefined,
      escrowLockedAt: escrowProtected ? 'Baru saja · 09:42 WIB' : undefined,
      rlkEarned: fleetId === 'truk_engkel' ? 50 : fleetId === 'pickup_bak' ? 35 : 25,
    };
    onConfirmOrder(newOrder);
  };

  const stepTitles: Record<1 | 2 | 3 | 4, string> = {
    1: 'Tentukan Rute Pindahan',
    2: 'Pilih Armada Reloka',
    3: 'Layanan & Detail Barang',
    4: 'Ringkasan & Pembayaran',
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-[#F8FAFC] dark:bg-slate-950">
      {/* Top Bar */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4">
        <button
          type="button"
          onClick={() => (step > 1 ? setStep((step - 1) as 1 | 2 | 3 | 4) : onClose())}
          aria-label="Kembali"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div className="text-center">
          <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">{stepTitles[step]}</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Langkah {step} dari 4</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Progress Indicator */}
      <div className="grid grid-cols-4 gap-1 bg-white dark:bg-slate-900 px-4 pb-3 pt-1">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-full transition-colors ${
              idx <= step ? 'bg-[#2563EB]' : 'bg-slate-200 dark:bg-slate-800'
            }`}
          />
        ))}
      </div>

      {/* Scrollable Step Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 no-scrollbar">
        {step === 1 && (
          <>
            {/* Service Type Selector Strip */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {CORE_SERVICES.map((srv) => {
                const active = srv.id === serviceId;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => {
                      setServiceId(srv.id);
                      setFleetId(srv.defaultFleet);
                      setPackingBundle(srv.defaultPacking);
                      setHelpersCount(srv.defaultHelpers);
                    }}
                    className={`min-h-[38px] shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {srv.title}
                  </button>
                );
              })}
            </div>

            {/* Interactive Map Preview */}
            <MalangRouteMap
              pickup={pickupLoc}
              dropoff={dropoffLoc}
              distanceKm={routeMetrics.distanceKm}
              durationMin={routeMetrics.durationMin}
            />

            {/* RelokaAI Route & Weather/Traffic Predictor */}
            <div className="rounded-2xl border border-blue-200/80 dark:border-blue-900 bg-gradient-to-br from-blue-50/90 via-white to-amber-50/60 dark:from-blue-950/50 dark:via-slate-900 dark:to-slate-900 p-3.5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#2563EB] dark:text-blue-400">
                  <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>RelokaAI · Prediksi Rute & Cuaca</span>
                </div>
                {aiInsight && !aiInsightLoading && !aiInsightError && (
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    Lalu lintas: {aiInsight.riskLevel}
                  </span>
                )}
              </div>

              {aiInsightLoading ? (
                <div className="mt-2 flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" />
                  <span>Menganalisis rute & cuaca Malang dengan Gemini AI...</span>
                </div>
              ) : aiInsightError ? (
                <div className="mt-2 flex items-start gap-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{aiInsightError}</span>
                </div>
              ) : aiInsight ? (
                <>
                  <p className="mt-1.5 text-xs leading-relaxed font-medium text-[#0F172A] dark:text-slate-100">
                    {aiInsight.headline}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-blue-100/80 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                      <CloudRain className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400 shrink-0" />
                      <span>{aiInsight.weatherNote}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFleetId(aiInsight.recommendedFleet);
                        setIsScheduled(true);
                        setScheduledSlot(aiInsight.recommendedSchedule);
                        setAiAppliedFeedback(true);
                        setTimeout(() => setAiAppliedFeedback(false), 2200);
                      }}
                      className="shrink-0 rounded-lg bg-[#2563EB] px-2.5 py-1 text-[11px] font-bold text-white active:scale-95"
                    >
                      {aiAppliedFeedback ? 'Saran Diterapkan' : 'Terapkan Saran AI'}
                    </button>
                  </div>
                </>
              ) : null}
            </div>

            {/* Route Inputs Card */}
            <div className="relative rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800 space-y-3.5">
              {/* Pickup */}
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#2563EB] dark:text-blue-400">
                  <MapPin className="h-3.5 w-3.5" />
                  Titik Jemput (Malang)
                </label>
                <select
                  value={pickupId}
                  onChange={(e) => setPickupId(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm font-semibold text-[#0F172A] dark:text-slate-100 focus:border-[#2563EB] focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
                >
                  {MALANG_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{pickupLoc.address}</p>

                <select
                  value={pickupFloor}
                  onChange={(e) => setPickupFloor(e.target.value as FloorOption)}
                  aria-label="Akses lantai titik jemput"
                  className="mt-2 h-9 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-[#2563EB] focus:outline-none"
                >
                  {FLOOR_OPTIONS.map((fl) => (
                    <option key={fl} value={fl}>
                      Akses Jemput: {fl}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex items-center justify-center">
                <div className="h-px w-full bg-slate-100 dark:bg-slate-800" />
                <button
                  type="button"
                  onClick={handleSwapLocations}
                  aria-label="Tukar lokasi jemput dan tujuan"
                  className="absolute flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-xs hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-95"
                >
                  <ArrowUpDown className="h-4 w-4" />
                </button>
              </div>

              {/* Dropoff */}
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#F59E0B]">
                  <Flag className="h-3.5 w-3.5" />
                  Titik Tujuan
                </label>
                <select
                  value={dropoffId}
                  onChange={(e) => setDropoffId(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm font-semibold text-[#0F172A] dark:text-slate-100 focus:border-[#2563EB] focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
                >
                  {MALANG_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{dropoffLoc.address}</p>

                <select
                  value={dropoffFloor}
                  onChange={(e) => setDropoffFloor(e.target.value as FloorOption)}
                  aria-label="Akses lantai titik tujuan"
                  className="mt-2 h-9 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-[#2563EB] focus:outline-none"
                >
                  {FLOOR_OPTIONS.map((fl) => (
                    <option key={fl} value={fl}>
                      Akses Tujuan: {fl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Schedule Toggle */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <p className="mb-2.5 text-xs font-bold text-[#0F172A] dark:text-slate-100">Waktu Penjemputan</p>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                <button
                  type="button"
                  onClick={() => setIsScheduled(false)}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-all ${
                    !isScheduled ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Zap className="h-3.5 w-3.5" />
                  Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => setIsScheduled(true)}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-all ${
                    isScheduled ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <CalendarClock className="h-3.5 w-3.5" />
                  Jadwalkan
                </button>
              </div>

              {isScheduled && (
                <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
                  {[
                    'Hari Ini · 16:00 WIB',
                    'Besok · 09:00 WIB',
                    'Besok · 14:00 WIB',
                    'Sabtu · 08:30 WIB',
                  ].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setScheduledSlot(slot)}
                      className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-semibold whitespace-nowrap ${
                        scheduledSlot === slot
                          ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Rute {routeMetrics.distanceKm} km · Estimasi {routeMetrics.durationMin} mnt
              </p>
              <span className="text-xs font-bold text-[#2563EB] dark:text-blue-400">Tarif transparan</span>
            </div>

            {/* AI Room Scanner + Volume Calculator Triggers inside Step 2 */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowAIScanner(true)}
                className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] p-3 text-left text-white shadow-sm active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <ScanLine className="h-5 w-5 text-cyan-300" />
                  <span className="text-[10px] font-bold text-amber-300">AI Vision</span>
                </div>
                <div className="mt-2">
                  <p className="text-xs font-bold leading-snug">Scan Foto Kamar</p>
                  <p className="text-[10px] text-slate-300">Deteksi barang otomatis</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setShowVolumeCalc(true)}
                className="flex flex-col justify-between rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/75 dark:bg-blue-950/50 p-3 text-left transition-colors hover:bg-blue-50 dark:hover:bg-blue-950/70 active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <Calculator className="h-5 w-5 text-[#2563EB] dark:text-blue-400" />
                  <span className="text-[10px] font-bold text-[#2563EB] dark:text-blue-400">
                    {recommendedByCalc ? 'Aktif' : 'Manual'}
                  </span>
                </div>
                <div className="mt-2">
                  <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100 leading-snug">
                    Kalkulator Volume
                  </p>
                  <p className="text-[10px] text-slate-600 dark:text-slate-300">
                    Hitung unit per barang
                  </p>
                </div>
              </button>
            </div>

            {FLEET_OPTIONS.map((fleet) => {
              const selected = fleet.id === fleetId;
              const est = computeOrderPricing({
                fleet,
                distanceKm: routeMetrics.distanceKm,
                helpersCount: 0,
                packingBundle: false,
                insurance: false,
              });
              return (
                <button
                  key={fleet.id}
                  type="button"
                  onClick={() => setFleetId(fleet.id)}
                  className={`flex w-full items-center gap-3.5 rounded-2xl bg-white dark:bg-slate-900 p-3.5 text-left transition-all active:scale-[0.99] ${
                    selected
                      ? 'border-2 border-[#2563EB] shadow-md shadow-blue-600/10'
                      : 'border border-slate-200/80 dark:border-slate-800 shadow-xs'
                  }`}
                >
                  <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800">
                    <FleetIllustration fleetId={fleet.id} className="h-12 w-16" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">{fleet.name}</h3>
                        {(recommendedByCalc || recommendedByAI) && selected && (
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {recommendedByAI ? 'Rekomendasi RelokaAI' : 'Cocok sesuai kalkulator'}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-sm font-extrabold tabular-nums text-[#2563EB] dark:text-blue-400">
                        {formatRupiah(est.baseFare)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {fleet.maxWeight} · {fleet.dimensions} · ETA {fleet.etaMinutes} mnt
                    </p>
                    <p className="mt-1 text-xs leading-snug text-slate-600 dark:text-slate-300">
                      {fleet.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {step === 3 && (
          <>
            {/* Add-ons Section */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Layanan Tambahan</h3>

              {/* Extra Helper */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Tenaga Angkut (Helper)</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      +{formatRupiah(35000)}/orang · Bantu angkat naik-turun tangga
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setHelpersCount(Math.max(0, helpersCount - 1))}
                    aria-label="Kurangi helper"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 active:scale-95"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-5 text-center text-sm font-bold tabular-nums text-[#0F172A] dark:text-slate-100">
                    {helpersCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHelpersCount(Math.min(3, helpersCount + 1))}
                    aria-label="Tambah helper"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 active:scale-95"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="h-px bg-slate-100 dark:bg-slate-800" />

              {/* Packing Bundle Toggle */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/60 text-[#F59E0B]">
                    <Package className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Paket Kardus & Bubble Wrap</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      +{formatRupiah(25000)} · 5 kardus tebal, lakban & bubble wrap
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={packingBundle}
                  onClick={() => setPackingBundle(!packingBundle)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    packingBundle ? 'bg-[#2563EB]' : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                      packingBundle ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="h-px bg-slate-100 dark:bg-slate-800" />

              {/* Insurance Toggle */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Asuransi Perlindungan Barang</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      +{formatRupiah(5000)} · Proteksi barang elektronik & pecah belah
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={insurance}
                  onClick={() => setInsurance(!insurance)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    insurance ? 'bg-[#2563EB]' : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                      insurance ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Cargo Checklist */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Daftar Barang Muatan</h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Pilih barang agar driver menyiapkan tali pengikat & terpal
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CARGO_CHIPS.map((item) => {
                  const selected = cargoItems.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleCargoItem(item)}
                      className={`flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                      {item}
                    </button>
                  );
                })}
              </div>

              {/* Photo Attachment Simulation */}
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setCargoPhotoAttached(!cargoPhotoAttached)}
                  className={`flex w-full items-center justify-between rounded-xl border border-dashed p-3 text-left transition-colors ${
                    cargoPhotoAttached
                      ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/50'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        cargoPhotoAttached
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Camera className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
                        {cargoPhotoAttached
                          ? 'Foto Barang Terlampir (2 foto)'
                          : 'Unggah Foto Barang (Opsional)'}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {cargoPhotoAttached
                          ? 'Ketuk untuk menghapus lampiran foto'
                          : 'Bantu driver perkirakan ruang bak armada'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#2563EB] dark:text-blue-400">
                    {cargoPhotoAttached ? 'Hapus' : 'Pilih'}
                  </span>
                </button>
              </div>

              {/* Notes */}
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-bold text-[#0F172A] dark:text-slate-100">
                  Catatan untuk Driver
                </label>
                <textarea
                  rows={2}
                  value={driverNotes}
                  onChange={(e) => setDriverNotes(e.target.value)}
                  placeholder="Contoh: Masuk gang sempit depan warung, ada kulkas 1 pintu..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-xs text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#2563EB] focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            {/* Route & Fleet Summary */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2563EB] dark:text-blue-400">{selectedFleet.name}</span>
                <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                  {routeMetrics.distanceKm} km · ~{routeMetrics.durationMin} mnt
                </span>
              </div>
              <div className="mt-2.5 space-y-1.5">
                <p className="text-xs font-semibold text-[#0F172A] dark:text-slate-100">
                  Dari: {pickupLoc.name} ({pickupFloor})
                </p>
                <p className="text-xs font-semibold text-[#0F172A] dark:text-slate-100">
                  Ke: {dropoffLoc.name} ({dropoffFloor})
                </p>
                {isScheduled && (
                  <p className="text-xs font-bold text-[#F59E0B]">
                    Jadwal: {scheduledSlot}
                  </p>
                )}
              </div>
            </div>

            {/* Voucher Input */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A] dark:text-slate-100">
                <Ticket className="h-4 w-4 text-[#F59E0B]" />
                Kode Promo & Voucher
              </div>

              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  placeholder="Masukkan kode (cth: UNMERHEMAT)"
                  className="font-mono-code h-11 flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs font-semibold uppercase text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#2563EB] focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleApplyVoucher()}
                  className="h-11 shrink-0 rounded-xl bg-[#0F172A] dark:bg-[#2563EB] px-4 text-xs font-bold text-white active:scale-95"
                >
                  Pakai
                </button>
              </div>

              {voucherFeedback && (
                <p
                  className={`mt-2 text-xs font-medium ${
                    appliedVoucher ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {voucherFeedback}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-1.5">
                {VOUCHERS.map((v) => (
                  <button
                    key={v.code}
                    type="button"
                    onClick={() => handleApplyVoucher(v.code)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      appliedVoucher === v.code
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {v.code}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="mb-3 text-sm font-bold text-[#0F172A] dark:text-slate-100">Metode Pembayaran</h3>
              <div className="space-y-2">
                {PAYMENT_METHODS.map((pm) => {
                  const Icon = pm.icon;
                  const active = paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all ${
                        active
                          ? 'border-[#2563EB] bg-blue-50/70 dark:bg-blue-950/50'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                            active ? 'bg-[#2563EB] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">{pm.label}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {pm.id === 'relokapay'
                              ? `Saldo: ${formatRupiah(walletBalance)}`
                              : pm.subtitle}
                          </p>
                        </div>
                      </div>
                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          active ? 'border-[#2563EB] bg-[#2563EB]' : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {active && <Check className="h-3 w-3 text-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {insufficientRelokaPay && (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-amber-50 dark:bg-amber-950/60 p-3 border border-amber-200 dark:border-amber-800">
                  <p className="text-xs font-medium text-amber-900 dark:text-amber-200">
                    Saldo RelokaPay kurang {formatRupiah(pricing.totalPrice - walletBalance)}.
                  </p>
                  <button
                    type="button"
                    onClick={() => onTopUpQuick(100000)}
                    className="shrink-0 rounded-lg bg-[#F59E0B] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    +Rp 100rb
                  </button>
                </div>
              )}
            </div>

            {/* RelokaChain Smart Contract Escrow Protection */}
            <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/70 bg-emerald-50/60 dark:bg-emerald-950/30 p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                      RelokaChain · Secured by Blockchain
                    </p>
                    <h3 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">
                      Proteksi Smart Contract Escrow
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={escrowProtected}
                  aria-label="Aktifkan Proteksi Smart Contract Escrow"
                  onClick={() => setEscrowProtected(!escrowProtected)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    escrowProtected ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                      escrowProtected ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                Dana <span className="font-bold tabular-nums">{formatRupiah(pricing.totalPrice)}</span> dikunci di Smart Contract ({escrowNetwork}) dan otomatis cair ke Mitra Driver <span className="font-bold">HANYA</span> setelah barang dikonfirmasi tiba dengan aman oleh Anda.
              </p>

              {escrowProtected && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    {(['Polygon PoS', 'Base L2'] as BlockchainNetwork[]).map((net) => (
                      <button
                        key={net}
                        type="button"
                        onClick={() => setEscrowNetwork(net)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition-colors ${
                          escrowNetwork === net
                            ? 'border-emerald-600 bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300'
                            : 'border-emerald-200/70 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {net}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                    +{fleetId === 'truk_engkel' ? 50 : fleetId === 'pickup_bak' ? 35 : 25} RLK Token
                  </span>
                </div>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-slate-100 mb-2">Rincian Biaya Transparan</h3>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Tarif Dasar ({selectedFleet.shortName})</span>
                <span className="font-semibold tabular-nums">{formatRupiah(pricing.baseFare)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Biaya Jarak ({routeMetrics.distanceKm} km, 2 km pertama gratis)</span>
                <span className="font-semibold tabular-nums">{formatRupiah(pricing.distanceFare)}</span>
              </div>
              {helpersCount > 0 && (
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Tenaga Angkut ({helpersCount} orang)</span>
                  <span className="font-semibold tabular-nums">
                    {formatRupiah(helpersCount * 35000)}
                  </span>
                </div>
              )}
              {packingBundle && (
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Paket Kardus & Bubble Wrap</span>
                  <span className="font-semibold tabular-nums">{formatRupiah(25000)}</span>
                </div>
              )}
              {insurance && (
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Asuransi Perlindungan Barang</span>
                  <span className="font-semibold tabular-nums">{formatRupiah(5000)}</span>
                </div>
              )}
              {pricing.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Diskon Voucher ({appliedVoucher})</span>
                  <span className="tabular-nums">-{formatRupiah(pricing.discountAmount)}</span>
                </div>
              )}
              <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
              <div className="flex justify-between text-sm font-extrabold text-[#0F172A] dark:text-slate-100">
                <span>Total Pembayaran</span>
                <span className="tabular-nums text-[#2563EB] dark:text-blue-400">{formatRupiah(pricing.totalPrice)}</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Bottom Sticky CTA */}
      <div className="shrink-0 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-500 dark:text-slate-400">Estimasi Total ({selectedFleet.shortName})</span>
          <span className="text-base font-extrabold tabular-nums text-[#0F172A] dark:text-slate-100">
            {formatRupiah(pricing.totalPrice)}
          </span>
        </div>

        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep((step + 1) as 1 | 2 | 3 | 4)}
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#2563EB] text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-transform active:scale-[0.98]"
          >
            Lanjutkan
          </button>
        ) : (
          <button
            type="button"
            disabled={insufficientRelokaPay}
            onClick={handleSubmitOrder}
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#F59E0B] text-sm font-extrabold text-white shadow-md shadow-amber-500/25 transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Pesan Reloka Sekarang
          </button>
        )}
      </div>

      {showVolumeCalc && (
        <VolumeCalculatorModal
          initialQuantities={volumeQuantities}
          onClose={() => setShowVolumeCalc(false)}
          onApplyRecommendation={({ fleetId: recFleet, quantities, cargoChips }) => {
            setFleetId(recFleet);
            setVolumeQuantities(quantities);
            setRecommendedByCalc(true);
            setRecommendedByAI(false);
            if (cargoChips.length > 0) {
              setCargoItems(cargoChips);
            }
            setShowVolumeCalc(false);
          }}
        />
      )}

      {showAIScanner && (
        <RelokaAIScannerModal
          onClose={() => setShowAIScanner(false)}
          onApplyScanResult={({ fleetId: aiFleet, quantities, cargoChips }) => {
            setFleetId(aiFleet);
            setVolumeQuantities(quantities);
            setRecommendedByAI(true);
            setRecommendedByCalc(false);
            setCargoPhotoAttached(true);
            if (cargoChips.length > 0) {
              setCargoItems(cargoChips);
            }
            setShowAIScanner(false);
          }}
        />
      )}
    </div>
  );
};
